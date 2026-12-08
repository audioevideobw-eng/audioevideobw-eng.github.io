/* BW RUÍDO — redutor de ruído de imagem da Brightway (08/12/2026). Código próprio; nada de terceiros.
   Jeito de trabalhar (o mesmo dos redutores profissionais): 1) PERFIL — mede o ruído numa área LISA da imagem, por canal (brilho, cor)
   e por faixa de tamanho; 2) FILTRO — separa a imagem em faixas (do grão fino às manchas largas) e encolhe, em cada faixa, o que está
   abaixo do nível medido; o que está acima é detalhe e fica; 3) NITIDEZ pelo perfil e MISTURA com o original.
   Tudo no aparelho: este arquivo não fala com a internet, não grava na conta e não guarda nada (vigia). */
(function () {
  "use strict";
  var NIV = 4, lim = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  /* desfoque separável 1-4-6-4-1 com passo p (faixas "à trous"): src → dst, usando tmp */
  function borra(src, dst, tmp, w, h, p) { var x, y, i, a, b, c, d;
    for (y = 0; y < h; y++) { var o = y * w; for (x = 0; x < w; x++) { a = x - 2 * p; b = x - p; c = x + p; d = x + 2 * p; if (a < 0) a = 0; if (b < 0) b = 0; if (c >= w) c = w - 1; if (d >= w) d = w - 1; tmp[o + x] = (src[o + a] + src[o + d]) * 0.0625 + (src[o + b] + src[o + c]) * 0.25 + src[o + x] * 0.375; } }
    for (y = 0; y < h; y++) { a = y - 2 * p; b = y - p; c = y + p; d = y + 2 * p; if (a < 0) a = 0; if (b < 0) b = 0; if (c >= h) c = h - 1; if (d >= h) d = h - 1; var oa = a * w, ob = b * w, oc = c * w, od = d * w; i = y * w; for (x = 0; x < w; x++) dst[i + x] = (tmp[oa + x] + tmp[od + x]) * 0.0625 + (tmp[ob + x] + tmp[oc + x]) * 0.25 + tmp[i + x] * 0.375; } }
  function separar(d, n) { var Y = new Float32Array(n), B = new Float32Array(n), R = new Float32Array(n); for (var i = 0, j = 0; i < n; i++, j += 4) { var r = d[j], g = d[j + 1], b = d[j + 2]; Y[i] = 0.299 * r + 0.587 * g + 0.114 * b; B[i] = -0.168736 * r - 0.331264 * g + 0.5 * b; R[i] = 0.5 * r - 0.418688 * g - 0.081312 * b; } return [Y, B, R]; }
  function mediana(a) { if (!a.length) return 0; a = a.slice().sort(function (x, y) { return x - y; }); return a[a.length >> 1]; }
  /* desvio do ruído de cada faixa num pedaço liso: [canal][faixa] (0–255) */
  function medirPedaco(d, w, h) { var n = w * h, ch = separar(d, n), tmp = new Float32Array(n), out = [];
    for (var c = 0; c < 3; c++) { var at = ch[c], prox = new Float32Array(n), sg = []; for (var j = 0; j < NIV; j++) { var p = 1 << j; borra(at, prox, tmp, w, h, p); var m = Math.min(2 * p, Math.floor(Math.min(w, h) / 4)), s = 0, q = 0; for (var y = m; y < h - m; y++) for (var x = m; x < w - m; x++) { var v = at[y * w + x] - prox[y * w + x]; s += v * v; q++; } sg.push(q ? Math.sqrt(s / q) : 0); var t = at; at = prox; prox = (t === ch[c]) ? new Float32Array(n) : t; } out.push(sg); }
    return out; }
  /* PERFIL: acha os blocos mais lisos (sem preto/branco estourado) num mapa reduzido e mede o ruído neles na resolução de trabalho.
     area = [x, y, w, h] em fração (escolha da pessoa) → mede só ali. Devolve {s: [canal][faixa], q: qualidade 0–100, areas: [[x,y,w,h]…]} */
  function perfil(ctx, w, h, area) { var pedacos = [], q = 0, T = Math.max(48, Math.min(160, Math.round(Math.min(w, h) / 6)));
    if (area) { var ax = Math.round(lim(area[0], 0, 1) * w), ay = Math.round(lim(area[1], 0, 1) * h), aw = Math.round(lim(area[2], 0.01, 1) * w), ah = Math.round(lim(area[3], 0.01, 1) * h); if (aw > 256) { ax += (aw - 256) >> 1; aw = 256; } if (ah > 256) { ay += (ah - 256) >> 1; ah = 256; } aw = Math.max(24, Math.min(aw, w - ax)); ah = Math.max(24, Math.min(ah, h - ay)); pedacos.push([ax, ay, aw, ah]); q = 80; }
    else { var k = document.createElement("canvas"), kw = Math.min(256, w), kh = Math.max(8, Math.round(kw * h / w)); k.width = kw; k.height = kh; var kx = k.getContext("2d", {willReadFrequently: true}); kx.drawImage(ctx.canvas, 0, 0, w, h, 0, 0, kw, kh); var kd = kx.getImageData(0, 0, kw, kh).data, B = Math.max(6, Math.round(T * kw / w)), cand = [];
      for (var by = 0; by + B <= kh; by += B) for (var bx = 0; bx + B <= kw; bx += B) { var s = 0, s2 = 0, nn = 0; for (var y = by; y < by + B; y++) for (var x = bx; x < bx + B; x++) { var i = (y * kw + x) * 4, L = 0.299 * kd[i] + 0.587 * kd[i + 1] + 0.114 * kd[i + 2]; s += L; s2 += L * L; nn++; } var md = s / nn, vr = s2 / nn - md * md; if (md > 18 && md < 236) cand.push([vr, bx, by]); }
      cand.sort(function (a, b) { return a[0] - b[0]; }); var usa = cand.slice(0, Math.max(1, Math.min(6, Math.ceil(cand.length * 0.12))));
      usa.forEach(function (c) { var px = Math.round(c[1] * w / kw), py = Math.round(c[2] * h / kh); pedacos.push([Math.min(px, Math.max(0, w - T)), Math.min(py, Math.max(0, h - T)), Math.min(T, w), Math.min(T, h)]); });
      if (cand.length) { var liso = Math.sqrt(Math.max(0, usa[0][0])), meio = Math.sqrt(Math.max(0, cand[cand.length >> 1][0])); q = Math.round(lim(100 - liso * 6 + Math.min(20, (meio - liso) * 2), 5, 100)); } }
    var med = pedacos.map(function (p) { return medirPedaco(ctx.getImageData(p[0], p[1], p[2], p[3]).data, p[2], p[3]); }), S = [];
    for (var c = 0; c < 3; c++) { S.push([]); for (var j = 0; j < NIV; j++) S[c].push(mediana(med.map(function (m) { return m[c][j]; }))); }
    return {s: S, q: q, areas: pedacos.map(function (p) { return [p[0] / w, p[1] / h, p[2] / w, p[3] / h]; })}; }
  function ativo(o) { return !!(o && o.on && ((o.lum == null ? 40 : o.lum) > 0 || (o.cor == null ? 100 : o.cor) > 0)); }
  /* um ladrilho: encolhe as faixas pelo nível do perfil. d = pixels (RGBA), devolve no mesmo vetor */
  function limparDados(d, w, h, P, o) { var n = w * h, ch = separar(d, n), tmp = new Float32Array(n), kl = (o.lum == null ? 40 : o.lum) / 100, kc = (o.cor == null ? 100 : o.cor) / 100, det = (o.det == null ? 50 : o.det) / 100, nit = (o.nit || 0) / 100, mix = (o.mix || 0) / 100;
    var forca = [2.6 - det * 1.6, 3.2, 3.2];   /* quantas vezes o nível medido conta como ruído (DETALHE alto = corta menos no brilho) */
    for (var c = 0; c < 3; c++) { var k = c ? kc : kl; if (k <= 0) continue; var orig = ch[c], at = orig, prox = new Float32Array(n), soma = new Float32Array(n), fino = null;
      for (var j = 0; j < NIV; j++) { var p = 1 << j; borra(at, prox, tmp, w, h, p); var sg = (P.s[c][j] || 0) * forca[c], t2 = sg * sg; if (c && j > 1) t2 *= 1.6;
        for (var i = 0; i < n; i++) { var v = at[i] - prox[i], g = t2 > 0 ? 1 - t2 / (v * v + 1e-6) : 1; if (g < 0) g = 0; var v2 = v * (1 - k + k * g); soma[i] += v2; }
        if (c === 0 && j === 0 && nit > 0) { fino = new Float32Array(n); for (i = 0; i < n; i++) { var vv = at[i] - prox[i], gg = t2 > 0 ? 1 - t2 / (vv * vv + 1e-6) : 1; fino[i] = gg > 0 ? vv * gg : 0; } }
        var t = at; at = prox; prox = (t === orig) ? new Float32Array(n) : t; }
      for (i = 0; i < n; i++) { var r = at[i] + soma[i]; if (fino) r += fino[i] * nit * 1.5; orig[i] = mix > 0 ? r + (orig[i] - r) * mix : r; } }
    var Y = ch[0], Cb = ch[1], Cr = ch[2]; for (var q = 0, z = 0; q < n; q++, z += 4) { var y = Y[q], b = Cb[q], rr = Cr[q]; d[z] = y + 1.402 * rr; d[z + 1] = y - 0.344136 * b - 0.714136 * rr; d[z + 2] = y + 1.772 * b; } }
  /* limpa o canvas inteiro, em ladrilhos (a memória não cresce com o tamanho da foto). o = {on, lum, cor, det, nit, mix, area} */
  function aplicar(ctx, w, h, o, P) { if (!ativo(o)) return null; P = P || perfil(ctx, w, h, o.area); var L = 640, B = 36;
    if (w * h <= 900 * 900) { var id = ctx.getImageData(0, 0, w, h); limparDados(id.data, w, h, P, o); ctx.putImageData(id, 0, 0); return P; }
    var fonte = document.createElement("canvas"); fonte.width = w; fonte.height = h; var fx = fonte.getContext("2d", {willReadFrequently: true}); fx.drawImage(ctx.canvas, 0, 0);
    for (var y = 0; y < h; y += L) for (var x = 0; x < w; x += L) { var x0 = Math.max(0, x - B), y0 = Math.max(0, y - B), x1 = Math.min(w, x + L + B), y1 = Math.min(h, y + L + B), t = fx.getImageData(x0, y0, x1 - x0, y1 - y0); limparDados(t.data, x1 - x0, y1 - y0, P, o); ctx.putImageData(t, x0, y0, x - x0, y - y0, Math.min(L, w - x), Math.min(L, h - y)); }
    fonte.width = fonte.height = 1; return P; }
  /* cópia LIMPA de uma imagem/canvas, guardada enquanto a fonte e os ajustes forem os mesmos (mexer em outra barra não refaz a conta) */
  var MEMO = new WeakMap();
  function limpa(fonte, o) { if (!ativo(o) || !fonte) return fonte; var w = fonte.width || fonte.naturalWidth, h = fonte.height || fonte.naturalHeight; if (!w || !h) return fonte; var ch = JSON.stringify([o.lum, o.cor, o.det, o.nit, o.mix, o.area]), m = MEMO.get(fonte); if (m && m.ch === ch) return m.c;
    var c = (m && m.c) || document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(fonte, 0, 0, w, h); var P = aplicar(x, w, h, o); MEMO.set(fonte, {ch: ch, c: c, P: P}); return c; }
  function ultimoPerfil(fonte) { var m = fonte && MEMO.get(fonte); return m ? m.P : null; }
  window.BWRuido = {perfil: perfil, aplicar: aplicar, limpa: limpa, ativo: ativo, ultimoPerfil: ultimoPerfil, limparDados: limparDados, NIVEIS: NIV};
})();
