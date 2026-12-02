/* BW AVCHD — takes de filmadora (AVCHD: .MTS / .m2ts) que a câmera PARTE em pedaços de ~2 GB.
   02/12/2026 (dono: "um tipo de arquivo que se separa em vários pedaços e são unidos no Adobe de forma perfeita, descubra e faça igual").
   Como a câmera grava (conferido no cartão do dono, Sony, 17 arquivos):
     PRIVATE/AVCHD/BDMV/PLAYLIST/00000.MPL  = a lista de reprodução. Cada item aponta um STREAM/NNNNN.MTS e traz a "condição de ligação":
        1 = take novo · 5 = ligação limpa entre takes diferentes · 6 = CONTINUAÇÃO do mesmo take (o arquivo só foi partido por causa do
        limite de 4 GB do cartão; o relógio do vídeo continua de onde o anterior parou).
     Os pedaços com condição 6 são o MESMO fluxo de bytes cortado: juntar = ler um atrás do outro, sem perder nem repetir quadro.
   O que este arquivo faz, tudo NO APARELHO (nada sai dele):
     lerMpl / grupos   → lê a playlist e monta os takes (cada take = 1 ou mais pedaços);
     pontas / agrupar  → sem a playlist (a pessoa escolheu só os .MTS), descobre a continuação pelo relógio do vídeo: o 1º quadro de um
                         arquivo vem logo depois do último quadro do anterior;
     juntar            → lê os pedaços em sequência, tira o vídeo H.264 do MPEG-TS SEM recodificar (mesma qualidade, bit a bit) e grava
                         um MP4 só; o som PCM da câmera vira AAC (ou Opus). O MP4 abre em qualquer editor, inclusive o daqui. */
(function () {
  "use strict";
  function asc(u, o, n) { var s = ""; for (var i = 0; i < n; i++) s += String.fromCharCode(u[o + i]); return s; }
  function r32(u, o) { return u[o] * 16777216 + (u[o + 1] << 16) + (u[o + 2] << 8) + u[o + 3]; }
  function r16(u, o) { return (u[o] << 8) | u[o + 1]; }

  /* ---------- playlist ---------- */
  function lerMpl(buf) {
    var u = buf instanceof Uint8Array ? buf : new Uint8Array(buf), itens = [];
    if (u.length < 70 || asc(u, 0, 4) !== "MPLS") return itens;
    var p = r32(u, 8), n = r16(u, p + 6), o = p + 10;
    for (var i = 0; i < n && o + 22 <= u.length; i++) { var l = r16(u, o);
      itens.push({clip: asc(u, o + 2, 5), cc: u[o + 12] & 15, de: r32(u, o + 14), ate: r32(u, o + 18), dur: (r32(u, o + 18) - r32(u, o + 14)) / 45000});
      o += 2 + l; }
    return itens;
  }
  function grupos(itens) { var g = [];
    itens.forEach(function (it) { if (it.cc === 6 && g.length) { var a = g[g.length - 1]; a.clips.push(it.clip); a.dur += it.dur; } else g.push({clips: [it.clip], dur: it.dur}); });
    return g; }

  /* ---------- MPEG-TS ---------- */
  function tamPacote(u) { if (u.length >= 192 * 3 && u[4] === 0x47 && u[196] === 0x47 && u[388] === 0x47) return {tam: 192, de: 4};
    if (u.length >= 188 * 3 && u[0] === 0x47 && u[188] === 0x47 && u[376] === 0x47) return {tam: 188, de: 0}; return null; }
  function lerPts(u, o) { return ((u[o] >> 1) & 7) * 1073741824 + u[o + 1] * 4194304 + (u[o + 2] >> 1) * 32768 + u[o + 3] * 128 + (u[o + 4] >> 1); }
  /* relógio do 1º e do último quadro de vídeo num trecho (para achar a continuação sem a playlist) */
  function relogios(u, pk) { var pri = -1, ult = -1, n = 0;
    for (var p = 0; p + pk.tam <= u.length; p += pk.tam) { var b = p + pk.de; if (u[b] !== 0x47 || !(u[b + 1] & 0x40)) continue;
      var afc = (u[b + 3] >> 4) & 3; if (!(afc & 1)) continue; var q = b + 4 + (afc & 2 ? 1 + u[b + 4] : 0);
      if (q + 14 > b + 188 || u[q] || u[q + 1] || u[q + 2] !== 1 || (u[q + 3] & 0xf0) !== 0xe0 || !(u[q + 7] & 0x80)) continue;
      var t = lerPts(u, q + 9); if (pri < 0 || (t < pri && n < 12)) pri = t; n++; if (t > ult) ult = t; }   /* pri = o menor dos primeiros (quadros B vêm fora de ordem) */
    return {pri: pri, ult: ult}; }
  async function pontas(f) { var N = 192 * 188 * 96, cab = new Uint8Array(await f.slice(0, Math.min(f.size, N)).arrayBuffer()), pk = tamPacote(cab); if (!pk) return null;
    var a = relogios(cab, pk), ini = Math.max(0, Math.floor((f.size - N) / pk.tam) * pk.tam), b = ini ? relogios(new Uint8Array(await f.slice(ini, f.size).arrayBuffer()), pk) : a;
    return {pri: a.pri, ult: b.ult, pk: pk.tam}; }
  function ehTs(f) { return /\.(mts|m2ts|m2t)$/i.test((f && f.name) || ""); }
  /* agrupar(arquivos, playlists?) → [{nome, arquivos:[File…], dur}] — pela playlist quando ela veio junto; senão pelo relógio do vídeo */
  async function agrupar(arqs, mpls) {
    arqs = [].slice.call(arqs).filter(ehTs).sort(function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });
    var por = {}, saida = [], usados = {};
    arqs.forEach(function (f) { por[f.name.replace(/\.[^.]+$/, "").toUpperCase()] = f; });
    (mpls || []).forEach(function (m) { grupos(lerMpl(m)).forEach(function (g) { var fs = g.clips.map(function (c) { return por[c.toUpperCase()]; });
      if (fs.some(function (x) { return !x; }) || fs.some(function (x) { return usados[x.name]; })) return;   /* falta um pedaço: fica para o relógio decidir */
      fs.forEach(function (x) { usados[x.name] = 1; }); saida.push({nome: fs[0].name, arquivos: fs, dur: g.dur, pela: "playlist"}); }); });
    var resto = arqs.filter(function (f) { return !usados[f.name]; }), ant = null, at = null;
    for (var i = 0; i < resto.length; i++) { var f = resto[i], p = null; try { p = await pontas(f); } catch (e) { }
      var segue = at && ant && p && p.pri >= 0 && ant.ult >= 0 && p.pri > ant.ult - 18000 && p.pri - ant.ult <= 9000;   /* o relógio continua: de 0,2 s antes (quadros fora de ordem na emenda) a 0,1 s depois do último quadro */
      if (segue) at.arquivos.push(f); else { at = {nome: f.name, arquivos: [f], dur: 0, pela: "relogio", t0: p ? p.pri : -1}; saida.push(at); }
      if (p && p.ult >= 0 && at.t0 >= 0) at.dur = (p.ult - at.t0) / 90000; ant = p; }
    saida.forEach(function (g) { g.bytes = g.arquivos.reduce(function (s, x) { return s + x.size; }, 0); });
    return saida;
  }

  /* ---------- H.264: tamanho da imagem pelo SPS ---------- */
  function spsInfo(sps) {
    var r = [], i, z = 0; for (i = 0; i < sps.length; i++) { if (z >= 2 && sps[i] === 3) { z = 0; continue; } r.push(sps[i]); z = sps[i] === 0 ? z + 1 : 0; }
    var pos = 8;   /* pula o cabeçalho da NAL */
    function bit() { var v = (r[pos >> 3] >> (7 - (pos & 7))) & 1; pos++; return v; }
    function bits(n) { var v = 0; while (n--) v = v * 2 + bit(); return v; }
    function ue() { var n = 0; while (!bit() && n < 32) n++; return (1 << n) - 1 + (n ? bits(n) : 0); }
    function se() { var v = ue(); return v & 1 ? (v + 1) >> 1 : -(v >> 1); }
    var perfil = bits(8); bits(16); ue(); var croma = 1;
    if ([100, 110, 122, 244, 44, 83, 86, 118, 128, 138, 139, 134].indexOf(perfil) >= 0) { croma = ue(); if (croma === 3) bit(); ue(); ue(); bit();
      if (bit()) for (i = 0; i < (croma !== 3 ? 8 : 12); i++) if (bit()) { var tam = i < 6 ? 16 : 64, ult = 8, prox = 8; for (var j = 0; j < tam; j++) { if (prox) prox = (ult + se() + 256) % 256; ult = prox || ult; } } }
    ue(); var poc = ue(); if (poc === 0) ue(); else if (poc === 1) { bit(); se(); se(); var nc = ue(); for (i = 0; i < nc; i++) se(); }
    ue(); bit(); var wm = ue() + 1, hm = ue() + 1, soQuadro = bit(); if (!soQuadro) bit(); bit();
    var ce = 0, cd = 0, cc = 0, cb = 0; if (bit()) { ce = ue(); cd = ue(); cc = ue(); cb = ue(); }
    var ux = croma === 0 || croma === 3 ? 1 : 2, uy = (croma === 1 ? 2 : 1) * (2 - soQuadro);
    return {w: wm * 16 - ux * (ce + cd), h: (2 - soQuadro) * hm * 16 - uy * (cc + cb), perfil: perfil, entrelacado: !soQuadro};
  }

  /* ---------- caixas do MP4 ---------- */
  var te = new TextEncoder();
  function u32(n) { return new Uint8Array([(n / 16777216) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255]); }
  function u16(n) { return new Uint8Array([(n >> 8) & 255, n & 255]); }
  function u64(n) { var a = Math.floor(n / 4294967296), b = n % 4294967296; return cat([u32(a), u32(b)]); }
  function z(n) { return new Uint8Array(n); }
  function cat(l) { var n = 0, i; for (i = 0; i < l.length; i++) n += l[i].length; var o = new Uint8Array(n), p = 0; for (i = 0; i < l.length; i++) { o.set(l[i], p); p += l[i].length; } return o; }
  function box(tipo) { var c = cat([].slice.call(arguments, 1)); return cat([u32(c.length + 8), te.encode(tipo), c]); }
  function full(tipo, v, fl) { return box.apply(null, [tipo, new Uint8Array([v, (fl >> 16) & 255, (fl >> 8) & 255, fl & 255])].concat([].slice.call(arguments, 3))); }
  var MATRIZ = cat([u32(0x10000), z(12), u32(0x10000), z(12), u32(0x40000000)]);
  function Lista(Tipo) { var a = new Tipo(4096), n = 0; return {por: function (v) { if (n === a.length) { var b = new Tipo(a.length * 2); b.set(a); a = b; } a[n++] = v; }, n: function () { return n; }, em: function (i) { return a[i]; }, ver: function () { return a.subarray(0, n); }}; }
  function tabela32(vals) { var o = new Uint8Array(vals.length * 4), dv = new DataView(o.buffer); for (var i = 0; i < vals.length; i++) dv.setUint32(i * 4, vals[i]); return o; }
  function tabela64(vals) { var o = new Uint8Array(vals.length * 8), dv = new DataView(o.buffer); for (var i = 0; i < vals.length; i++) { dv.setUint32(i * 8, Math.floor(vals[i] / 4294967296)); dv.setUint32(i * 8 + 4, vals[i] % 4294967296); } return o; }
  function corridas(durs) { var l = [], ant = -1, q = 0; for (var i = 0; i < durs.length; i++) { if (durs[i] === ant) q++; else { if (q) l.push(q, ant); ant = durs[i]; q = 1; } } if (q) l.push(q, ant); return l; }
  function trak(id, t, durMs) { var v = t.tipo === "v", n = t.tam.n(), durT = 0, d = t.dur.ver(), i; for (i = 0; i < n; i++) durT += d[i];
    var stts = corridas(d), filhos = [full("stsd", 0, 0, u32(1), t.stsd), full("stts", 0, 0, u32(stts.length / 2), tabela32(stts))];
    if (v) { var c = corridas(t.cts.ver()); if (c.length > 2 || c[1]) filhos.push(full("ctts", 0, 0, u32(c.length / 2), tabela32(c))); filhos.push(full("stss", 0, 0, u32(t.chave.n()), tabela32(t.chave.ver()))); }
    filhos.push(full("stsc", 0, 0, u32(1), u32(1), u32(1), u32(1)), full("stsz", 0, 0, u32(0), u32(n), tabela32(t.tam.ver())), full("co64", 0, 0, u32(n), tabela64(t.pos.ver())));
    return box("trak", full("tkhd", 0, 3, z(8), u32(id), z(4), u32(durMs), z(8), u16(0), u16(0), u16(v ? 0 : 0x100), u16(0), MATRIZ, u32((t.w || 0) * 65536), u32((t.h || 0) * 65536)),
      box("mdia", full("mdhd", 0, 0, z(8), u32(t.escala), u32(durT), u16(0x55c4), u16(0)), full("hdlr", 0, 0, z(4), te.encode(v ? "vide" : "soun"), z(12), te.encode(v ? "Video\0" : "Audio\0")),
        box("minf", v ? full("vmhd", 0, 1, z(8)) : full("smhd", 0, 0, z(4)), box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))), box.apply(null, ["stbl"].concat(filhos))))); }
  function stsdAudio(codec, sr, canais, desc) { var cab = cat([z(6), u16(1), z(8), u16(canais), u16(16), z(4), u32(sr * 65536)]);
    if (codec === "opus") { var d = desc ? new Uint8Array(desc) : null, pre = d && d.length > 11 ? d[10] | (d[11] << 8) : 312; return box("Opus", cab, box("dOps", new Uint8Array([0, canais]), u16(pre), u32(sr), u16(0), new Uint8Array([0]))); }
    var a = desc && desc.byteLength ? new Uint8Array(desc) : new Uint8Array(canais === 1 ? [0x11, 0x88] : [0x11, 0x90]), dsi = cat([new Uint8Array([5, a.length]), a]);
    var dcd = cat([new Uint8Array([4, 13 + dsi.length, 0x40, 0x15, 0, 0, 0]), u32(192000), u32(192000), dsi]);
    return box("mp4a", cab, full("esds", 0, 0, new Uint8Array([3, 3 + dcd.length + 3, 0, 0, 0]), dcd, new Uint8Array([6, 1, 2]))); }

  /* saída na memória (arquivo pequeno / teste). No PC a saída é o arquivo escolhido pela pessoa (FileSystemWritableFileStream). */
  function saidaMemoria() { var partes = [], emenda = null; return {write: function (d) { if (d && d.type === "write") { emenda = d; return; } partes.push(d); },
    blob: function () { if (emenda) { var p = 0; for (var i = 0; i < partes.length; i++) { var q = partes[i]; if (emenda.position >= p && emenda.position + emenda.data.length <= p + q.length) { q = partes[i] = q.slice(); q.set(emenda.data, emenda.position - p); break; } p += q.length; } } return new Blob(partes, {type: "video/mp4"}); }}; }

  /* ---------- juntar(arquivos, saida, op) ----------
     op.progresso(fração 0…1) · op.cancelar() → true para parar · op.som === false junta só o vídeo */
  async function juntar(arqs, saida, op) {
    op = op || {};
    var total = 0, lido = 0, i; for (i = 0; i < arqs.length; i++) total += arqs[i].size;
    var cab = new Uint8Array(await arqs[0].slice(0, 192 * 8).arrayBuffer()), pk = tamPacote(cab); if (!pk) throw new Error("nao-ts");
    var pmtPid = -1, vPid = -1, aPid = -1, aTipo = 0;
    var V = {tipo: "v", escala: 90000, tam: Lista(Uint32Array), dur: Lista(Uint32Array), cts: Lista(Uint32Array), pos: Lista(Float64Array), chave: Lista(Uint32Array), w: 0, h: 0, stsd: null};
    var A = {tipo: "a", escala: 48000, tam: Lista(Uint32Array), dur: Lista(Uint32Array), pos: Lista(Float64Array), stsd: null};
    var sps = null, pps = null, info = null, dtsAnt = -1, v0 = -1, aPts0 = -1, vUlt = 0, semSom = "";
    var fila = [], filaN = 0, pos = 0;
    async function gravar(d) { fila.push(d); filaN += d.length; pos += d.length; if (filaN >= 8388608) await descarregar(); }
    async function descarregar() { if (!filaN) return; var d = fila.length === 1 ? fila[0] : cat(fila); fila = []; filaN = 0; await saida.write(d); }
    var ftyp = box("ftyp", te.encode("isom"), u32(512), te.encode("isomiso2avc1mp41"));
    await gravar(ftyp); var mdatEm = pos; await gravar(cat([u32(1), te.encode("mdat"), z(8)]));

    /* --- som: PCM da câmera → AAC (ou Opus) pelo codificador do aparelho --- */
    var enc = null, encCodec = "", encDesc = null, somFora = [], somErro = null, amostrasSom = 0, sr = 48000, canais = 2;
    async function abrirSom() {
      if (op.som === false) { semSom = "desligado"; return; }
      if (typeof AudioEncoder !== "function" || typeof AudioData !== "function") { semSom = "o navegador não grava som"; return; }
      var tent = [{codec: "mp4a.40.2", sampleRate: sr, numberOfChannels: canais, bitrate: 192000}, {codec: "opus", sampleRate: sr, numberOfChannels: canais, bitrate: 160000}];
      for (var k = 0; k < tent.length && !enc; k++) { try { var s = await AudioEncoder.isConfigSupported(tent[k]); if (!s || !s.supported) continue;
        enc = new AudioEncoder({output: function (ch, meta) { var d = new Uint8Array(ch.byteLength); ch.copyTo(d); if (meta && meta.decoderConfig && meta.decoderConfig.description && !encDesc) encDesc = new Uint8Array(meta.decoderConfig.description.slice ? meta.decoderConfig.description.slice(0) : meta.decoderConfig.description); var dr = Math.round((ch.duration || 0) * sr / 1e6); somFora.push({d: d, dur: dr > 0 ? dr : (encCodec === "opus" ? 960 : 1024)}); }, error: function (e) { somErro = e; }});
        enc.configure(tent[k]); encCodec = tent[k].codec === "opus" ? "opus" : "aac"; } catch (e) { enc = null; } }
      if (!enc) semSom = "o aparelho não grava AAC nem Opus";
    }
    async function escoarSom() { while (somFora.length) { var s = somFora.shift(); A.tam.por(s.d.length); A.dur.por(s.dur); A.pos.por(pos); await gravar(s.d); } }
    async function pesSom(u, n) {
      if (n < 14 || u[0] || u[1] || u[2] !== 1) return; var cabT = 9 + u[8], ini = cabT;
      if (aTipo !== 0x80 || v0 < 0) return;   /* o som começa junto com o 1º quadro do vídeo */
      if (aPts0 < 0 && (u[7] & 0x80)) aPts0 = lerPts(u, 9);
      var ca = u[ini + 2] >> 4, fq = u[ini + 2] & 15, bt = u[ini + 3] >> 6, nc = ca === 1 ? 1 : ca === 3 ? 2 : 0, taxa = fq === 1 ? 48000 : fq === 4 ? 96000 : fq === 5 ? 192000 : 0, bytes = bt === 1 ? 2 : bt === 2 || bt === 3 ? 3 : 0;
      if (!nc || taxa !== 48000 || !bytes) { if (!semSom) semSom = "formato de som não previsto"; return; }
      if (!enc && !semSom) { canais = nc; await abrirSom(); } if (!enc) return;
      var gravados = 2, quadros = Math.floor((n - ini - 4) / (bytes * gravados)), pcm = new Int16Array(quadros * nc), p = ini + 4, k = 0;   /* mono vem gravado em 2 canais */
      for (var q = 0; q < quadros; q++) { for (var c = 0; c < gravados; c++) { if (c < nc) pcm[k++] = ((u[p] << 8) | u[p + 1]) << 16 >> 16; p += bytes; } }
      var ad = new AudioData({format: "s16", sampleRate: sr, numberOfFrames: quadros, numberOfChannels: nc, timestamp: Math.round(amostrasSom / sr * 1e6), data: pcm}); amostrasSom += quadros;
      enc.encode(ad); ad.close();
      if (enc.encodeQueueSize > 40) await new Promise(function (ok) { setTimeout(ok, 4); });
    }
    /* --- vídeo: um quadro por pacote PES; de "00 00 01" (Annex B) para tamanho + dados (MP4) --- */
    var naus = new Int32Array(512);
    async function pesVideo(u, n) {
      if (n < 14 || u[0] || u[1] || u[2] !== 1) return; var fl = u[7], ini = 9 + u[8], pts = fl & 0x80 ? lerPts(u, 9) : -1, dts = (fl & 0xc0) === 0xc0 ? lerPts(u, 14) : pts; if (pts < 0) return;
      var nn = 0, p = ini, fim = n - 3;
      while (p < fim) { if (u[p + 2] > 1) { p += 3; continue; } if (u[p] === 0 && u[p + 1] === 0 && u[p + 2] === 1) { if (nn + 2 > naus.length) { var b = new Int32Array(naus.length * 2); b.set(naus); naus = b; } naus[nn++] = p + 3; p += 3; } else p++; }
      if (!nn) return; var tam = 0, chave = 0, j, a, f, t, partes = [];
      for (j = 0; j < nn; j++) { a = naus[j]; f = j + 1 < nn ? naus[j + 1] - 3 : n; while (f > a && u[f - 1] === 0) f--; if (f <= a) continue; t = u[a] & 31;
        if (t === 7) { if (!sps) sps = u.slice(a, f); continue; } if (t === 8) { if (!pps) pps = u.slice(a, f); continue; } if (t === 9 || t === 12) continue;
        if (t === 5) chave = 1; partes.push(a, f); tam += 4 + f - a; }
      if (!tam || !sps || !pps) return;   /* antes do 1º quadro-chave completo não há como abrir */
      if (v0 < 0) { if (!chave) return; v0 = dts; }
      var d = new Uint8Array(tam), o = 0; for (j = 0; j < partes.length; j += 2) { var l = partes[j + 1] - partes[j]; d[o] = l >>> 24; d[o + 1] = (l >> 16) & 255; d[o + 2] = (l >> 8) & 255; d[o + 3] = l & 255; d.set(u.subarray(partes[j], partes[j + 1]), o + 4); o += 4 + l; }
      if (dtsAnt >= 0) { var dd = dts - dtsAnt; V.dur.por(dd > 0 && dd < 900000 ? dd : 3003); }
      dtsAnt = dts; V.tam.por(tam); V.cts.por(Math.max(0, pts - dts)); V.pos.por(pos); if (chave) V.chave.por(V.tam.n()); if (pts > vUlt) vUlt = pts;
      await gravar(d); if (somFora.length) await escoarSom();
    }
    /* --- pacotes --- */
    function Pes() { return {b: new Uint8Array(1 << 18), n: 0, on: false}; }
    var pv = Pes(), pa = Pes(), sobra = null;
    function por(P, u, a, f) { var l = f - a; if (P.n + l > P.b.length) { var nb = new Uint8Array(Math.max(P.b.length * 2, P.n + l)); nb.set(P.b.subarray(0, P.n)); P.b = nb; } P.b.set(u.subarray(a, f), P.n); P.n += l; }
    function tabela(u, q, fim) { q += u[q] + 1; return q + 8 < fim ? q : -1; }
    async function pacotes(u) {
      for (var p = 0; p + pk.tam <= u.length; p += pk.tam) { var b = p + pk.de; if (u[b] !== 0x47) continue;
        var pid = ((u[b + 1] & 31) << 8) | u[b + 2], ini = u[b + 1] & 0x40, afc = (u[b + 3] >> 4) & 3; if (!(afc & 1)) continue;
        var q = b + 4 + (afc & 2 ? 1 + u[b + 4] : 0), fim = b + 188; if (q >= fim) continue;
        if (pid === vPid) { if (ini) { if (pv.on && pv.n) await pesVideo(pv.b, pv.n); pv.n = 0; pv.on = true; } if (pv.on) por(pv, u, q, fim); }
        else if (pid === aPid) { if (ini) { if (pa.on && pa.n) await pesSom(pa.b, pa.n); pa.n = 0; pa.on = true; } if (pa.on) por(pa, u, q, fim); }
        else if (pid === 0 && ini && pmtPid < 0) { var t = tabela(u, q, fim); if (t >= 0) for (var e = t + 8; e + 4 <= fim - 4; e += 4) if (r16(u, e)) { pmtPid = r16(u, e + 2) & 0x1fff; break; } }
        else if (pid === pmtPid && ini && vPid < 0) { var s = tabela(u, q, fim); if (s < 0) continue; var sl = r16(u, s + 1) & 0xfff, sf = Math.min(fim, s + 3 + sl - 4), e2 = s + 12 + (r16(u, s + 10) & 0xfff);
          while (e2 + 5 <= sf) { var st = u[e2], ep = r16(u, e2 + 1) & 0x1fff; if (st === 0x1b && vPid < 0) vPid = ep; else if ((st === 0x80 || st === 0x81 || st === 0x0f || st === 0x03 || st === 0x04) && aPid < 0) { aPid = ep; aTipo = st; } e2 += 5 + (r16(u, e2 + 3) & 0xfff); }
          if (aPid >= 0 && aTipo !== 0x80) semSom = aTipo === 0x81 ? "som Dolby AC-3, que o navegador não lê" : "formato de som não previsto"; } }
    }
    var BLOCO = 192 * 188 * 512;   /* ~18 MB, múltiplo de 188 e de 192 */
    for (i = 0; i < arqs.length; i++) { var f = arqs[i];
      for (var o = 0; o < f.size; o += BLOCO) { if (op.cancelar && op.cancelar()) throw new Error("cancelado");
        var u = new Uint8Array(await f.slice(o, Math.min(f.size, o + BLOCO)).arrayBuffer());
        if (sobra && sobra.length) { u = cat([sobra, u]); sobra = null; }
        var cheio = Math.floor(u.length / pk.tam) * pk.tam; await pacotes(u.subarray(0, cheio)); if (cheio < u.length) sobra = u.slice(cheio);
        lido += Math.min(BLOCO, f.size - o); if (somErro) { semSom = "o codificador de som falhou"; enc = null; somErro = null; }
        if (op.progresso) op.progresso(lido / total); } }
    if (pv.on && pv.n) await pesVideo(pv.b, pv.n); if (pa.on && pa.n) await pesSom(pa.b, pa.n);
    if (!V.tam.n() || !sps) throw new Error(vPid < 0 ? "sem-video" : "sem-quadros");
    V.dur.por(V.dur.n() ? V.dur.em(V.dur.n() - 1) : 3003);
    if (enc) { try { await enc.flush(); enc.close(); } catch (e) { } await escoarSom(); }
    await descarregar();
    var fimMdat = pos; info = spsInfo(sps); V.w = info.w; V.h = info.h;
    var avcC = cat([new Uint8Array([1, sps[1], sps[2], sps[3], 0xff, 0xe1]), u16(sps.length), sps, new Uint8Array([1]), u16(pps.length), pps, sps[1] >= 100 ? new Uint8Array([0xfd, 0xf8, 0xf8, 0]) : z(0)]);
    V.stsd = box("avc1", z(6), u16(1), z(16), u16(V.w), u16(V.h), u32(0x480000), u32(0x480000), z(4), u16(1), z(32), u16(0x18), u16(0xffff), box("avcC", avcC));
    var dv = V.dur.ver(), durV = 0; for (i = 0; i < dv.length; i++) durV += dv[i];
    var durMs = Math.round(durV / 90), trilhas = [trak(1, V, durMs)], temSom = A.tam.n() > 0;
    if (temSom) { A.stsd = stsdAudio(encCodec, sr, canais, encDesc); trilhas.push(trak(2, A, durMs)); }
    var moov = box.apply(null, ["moov", full("mvhd", 0, 0, z(8), u32(1000), u32(durMs), u32(0x10000), u16(0x100), z(10), MATRIZ, z(24), u32(3))].concat(trilhas));
    await saida.write(moov); await saida.write({type: "write", position: mdatEm + 8, data: u64(fimMdat - mdatEm)});
    return {w: V.w, h: V.h, dur: durV / 90000, quadros: V.tam.n(), fps: V.tam.n() / (durV / 90000), som: temSom ? encCodec : "", semSom: temSom ? "" : (semSom || (aPid < 0 ? "o take não tem som" : "")), bytes: fimMdat + moov.length, entrelacado: info.entrelacado, pedacos: arqs.length};
  }

  window.BWAvchd = {lerMpl: lerMpl, grupos: grupos, pontas: pontas, agrupar: agrupar, juntar: juntar, ehTs: ehTs, saidaMemoria: saidaMemoria, _sps: spsInfo};
})();
