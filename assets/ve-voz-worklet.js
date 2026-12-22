/* BW · LIMPEZA DE VOZ COM IA (22/12/2026) — roda no fio de áudio, igual no play e no arquivo exportado. Nada sai do aparelho.
   Modelo: GTCRN (Rong Xiaobin, licença MIT, https://github.com/Xiaobin-Rong/gtcrn), compilado para WebAssembly por sapphi-red (gtcrn-wasm, MIT),
   com a FFT pffft (Julien Pommier, Hayati Ayguen, Dario Mambro — licença BSD de 3 cláusulas, UCAR). Textos completos das licenças no fim deste arquivo.
   O modelo limpa o MEIO (média dos dois canais); a diferença entre os canais acompanha o mesmo ganho, para o estéreo não se perder e a conta não dobrar.
   parâmetro "sobra" (0–1): quanto do som original fica junto (0 = só a voz limpa; 1 = som original). O original é atrasado junto, para não dar eco.
   O modelo trabalha a 48 kHz em blocos de 768; em aparelho com outra taxa (44,1 kHz) o som é convertido aqui dentro. Atraso total: ~35 ms.
   Com o som em silêncio digital por mais de 0,5 s a conta para (vários takes na linha do tempo não pesam à toa). */
(function () {
/* NA PÁGINA (<script> em video.html) este arquivo só entrega window.BWVoz: baixar() LÊ a peça ve-voz-gtcrn.wasm do próprio site — é o ÚNICO pedido, só leitura,
   nada é enviado; url = este mesmo arquivo, para o addModule. NO FIO DE ÁUDIO (addModule) ele registra o processador "bw-voz". */
if (typeof AudioWorkletProcessor === "undefined") {
  var EU = document.currentScript.src, PEDIDO = null;
  window.BWVoz = {url: EU, baixar: function () {
    return PEDIDO || (PEDIDO = fetch(new URL("ve-voz-gtcrn.wasm?v=1", EU).href).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.arrayBuffer(); }).catch(function (e) { PEDIDO = null; throw e; })); }};
  return;
}
var BL = 768, ATR = 890, TAM = 16384, MASC = TAM - 1;
/* conversor de taxa por interpolação cúbica (Catmull-Rom), com fila própria */
function Conv(passo) { this.p = passo; this.f = new Float32Array(TAM); this.e = 4; this.l = 1; }
Conv.prototype.por = function (v) { this.f[this.e & MASC] = v; this.e++; };
Conv.prototype.tem = function () { return Math.floor(this.l) + 2 < this.e; };
Conv.prototype.tirar = function () { var i = Math.floor(this.l), t = this.l - i, f = this.f, a = f[(i - 1) & MASC], b = f[i & MASC], c = f[(i + 1) & MASC], d = f[(i + 2) & MASC]; this.l += this.p;
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
class BWVoz extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{name: "sobra", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate"}]; }
  constructor(o) { super(); var eu = this, mem;
    var imp = {a: {a: function () { throw new Error("gtcrn"); }, b: function (n) { try { mem.grow(Math.ceil((n - mem.buffer.byteLength) / 65536)); return 1; } catch (e) { return 0; } }}};
    var x = new WebAssembly.Instance(new WebAssembly.Module(o.processorOptions.wasm), imp).exports; mem = x.c; x.d();
    eu.x = x; eu.mem = mem; eu.st = x.e(); eu.pi = x.k(BL * 4); eu.po = x.k(BL * 4);
    eu.im = new Float32Array(BL); eu.is = new Float32Array(BL); eu.n = 0; eu.dm = new Float32Array(ATR + BL); eu.ds = new Float32Array(ATR + BL);
    eu.oL = new Float32Array(BL); eu.oR = new Float32Array(BL); eu.g = 1; eu.sil = 0; eu.dorme = false; eu.sb = 0;
    eu.igual = Math.abs(sampleRate - 48000) < 1; if (!eu.igual) { eu.cm = new Conv(sampleRate / 48000); eu.cs = new Conv(sampleRate / 48000); eu.vL = new Conv(48000 / sampleRate); eu.vR = new Conv(48000 / sampleRate); eu.folga = 0; } }
  bloco() { var F = new Float32Array(this.mem.buffer), a = this.pi >> 2, b, i, dm = this.dm, ds = this.ds, im = this.im, is = this.is, sm = 0, sw = 0;
    F.set(im, a); this.x.j(this.st, this.pi, this.po); if (F.length === 0) F = new Float32Array(this.mem.buffer); b = this.po >> 2;
    dm.copyWithin(0, BL); dm.set(im, ATR); ds.copyWithin(0, BL); ds.set(is, ATR);   /* dm[0..BL) = original de ATR amostras atrás */
    for (i = 0; i < BL; i++) { sm += dm[i] * dm[i]; sw += F[b + i] * F[b + i]; }
    var alvo = sm > 1e-10 ? Math.min(1, Math.sqrt(sw / sm)) : 0, g0 = this.g, k = this.sb;
    for (i = 0; i < BL; i++) { var g = g0 + (alvo - g0) * i / BL, m = F[b + i] * (1 - k) + dm[i] * k, s = ds[i] * (g * (1 - k) + k); this.oL[i] = m + s; this.oR[i] = m - s; } this.g = alvo; }
  process(ent, sai, par) { var e = ent[0], o = sai[0], N = o[0].length, L = e && e[0], R = e && (e[1] || e[0]), i, z = true; this.sb = par.sobra[0];
    if (L) for (i = 0; i < N; i++) if (L[i] !== 0 || R[i] !== 0) { z = false; break; }
    if (z) { this.sil += N; if (this.sil > sampleRate * 0.5) { this.dorme = true; return true; } } else this.sil = 0;
    var o0 = o[0], o1 = o[1] || null, m, s;
    if (this.igual) { for (i = 0; i < N; i++) { m = L ? (L[i] + R[i]) * 0.5 : 0; s = L ? (L[i] - R[i]) * 0.5 : 0; o0[i] = this.oL[this.n]; if (o1) o1[i] = this.oR[this.n]; this.im[this.n] = m; this.is[this.n] = s; if (++this.n === BL) { this.bloco(); this.n = 0; } } return true; }
    for (i = 0; i < N; i++) { this.cm.por(L ? (L[i] + R[i]) * 0.5 : 0); this.cs.por(L ? (L[i] - R[i]) * 0.5 : 0); }
    while (this.cm.tem()) { this.vL.por(this.oL[this.n]); this.vR.por(this.oR[this.n]); this.im[this.n] = this.cm.tirar(); this.is[this.n] = this.cs.tirar(); if (++this.n === BL) { this.bloco(); this.n = 0; } }
    if (!this.folga) { if (this.vL.e - this.vL.l < 160) return true; this.folga = 1; }   /* folga pequena: a saída nunca fica sem amostra */
    for (i = 0; i < N; i++) if (this.vL.tem()) { o0[i] = this.vL.tirar(); m = this.vR.tirar(); if (o1) o1[i] = m; }
    return true; }
}
registerProcessor("bw-voz", BWVoz);
})();
/*
LIMPEZA DE VOZ DO EDITOR DE VÍDEO: ve-voz-gtcrn.wasm e ve-voz-worklet.js
O arquivo ve-voz-gtcrn.wasm vem do pacote npm @sapphi-red/web-noise-suppressor 0.4.2 (gtcrn-wasm) e não foi alterado.

GTCRN

MIT License

Copyright (c) 2024 Rong Xiaobin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
/

pffft

Copyright (c) 2020  Dario Mambro ( dario.mambro@gmail.com )
Copyright (c) 2019  Hayati Ayguen ( h_ayguen@web.de )
Copyright (c) 2013  Julien Pommier ( pommier@modartt.com )

Copyright (c) 2004 the University Corporation for Atmospheric
Research ("UCAR"). All rights reserved. Developed by NCAR's
Computational and Information Systems Laboratory, UCAR,
www.cisl.ucar.edu.

Redistribution and use of the Software in source and binary forms,
with or without modification, is permitted provided that the
following conditions are met:

- Neither the names of NCAR's Computational and Information Systems
Laboratory, the University Corporation for Atmospheric Research,
nor the names of its sponsors or contributors may be used to
endorse or promote products derived from this Software without
specific prior written permission.  

- Redistributions of source code must retain the above copyright
notices, this list of conditions, and the disclaimer below.

- Redistributions in binary form must reproduce the above copyright
notice, this list of conditions, and the disclaimer below in the
documentation and/or other materials provided with the
distribution.

THIS SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING, BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE CONTRIBUTORS OR COPYRIGHT
HOLDERS BE LIABLE FOR ANY CLAIM, INDIRECT, INCIDENTAL, SPECIAL,
--- web-noise-suppressor
MIT License

Copyright (c) 2022 翠 / green

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
