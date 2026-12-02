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

  /* =====================================================================================================================
     LER NO LUGAR (02/12/2026, dono: "faça igual" ao Adobe — sem juntar nem copiar).
     Os pedaços ficam onde estão no cartão/HD. O take inteiro vira UMA mídia:
       fonte(arquivos)  → abre o take: acha as faixas, o tamanho da imagem, o relógio do 1º e do último quadro (= duração);
       F.achar(t)       → acha, sem índice, o quadro-chave que vale no tempo t: chuta o lugar pelo tamanho (bytes por segundo), lê o
                          relógio que está lá e corrige o chute (2 ou 3 leituras pequenas); o que descobre fica guardado para o próximo pulo;
       tocar            → o <video> recebe "bwavchd:<id>" como endereço; por baixo, um MediaSource é alimentado com o vídeo H.264 do
                          próprio arquivo, reembalado na hora (MPEG-TS → MP4 em pedaços), só o trecho perto da agulha (uns 10 s à frente);
                          o som PCM da câmera vai sem perda (FLAC sem compressão);
       F.lerSom(a, b)   → o som PCM de um trecho, exato, para a exportação.
     Nada é gravado e nada sai do aparelho. */
  var FONTES = {}, NF = 0, K90 = 90000;
  function lugarOk() { try { return typeof MediaSource === "function" && MediaSource.isTypeSupported('video/mp4; codecs="avc1.640028"'); } catch (e) { return false; } }
  function flacOk() { try { return MediaSource.isTypeSupported('audio/mp4; codecs="flac"'); } catch (e) { return false; } }

  /* --- separador (MPEG-TS → quadros e som), síncrono --- */
  function Demux(F) {
    var pv = {b: new Uint8Array(1 << 18), n: 0, on: false}, pa = {b: new Uint8Array(1 << 16), n: 0, on: false}, sobra = null, V = [], A = [], naus = new Int32Array(512), eu = this;
    eu.sps = null; eu.pps = null; eu.som = null;
    function por(P, u, a, f) { var l = f - a; if (P.n + l > P.b.length) { var nb = new Uint8Array(Math.max(P.b.length * 2, P.n + l)); nb.set(P.b.subarray(0, P.n)); P.b = nb; } P.b.set(u.subarray(a, f), P.n); P.n += l; }
    function pesV(u, n) {
      if (n < 14 || u[0] || u[1] || u[2] !== 1) return; var fl = u[7], ini = 9 + u[8], pts = fl & 0x80 ? lerPts(u, 9) : -1, dts = (fl & 0xc0) === 0xc0 ? lerPts(u, 14) : pts; if (pts < 0) return;
      var nn = 0, p = ini, fim = n - 3;
      while (p < fim) { if (u[p + 2] > 1) { p += 3; continue; } if (u[p] === 0 && u[p + 1] === 0 && u[p + 2] === 1) { if (nn + 2 > naus.length) { var b = new Int32Array(naus.length * 2); b.set(naus); naus = b; } naus[nn++] = p + 3; p += 3; } else p++; }
      if (!nn) return; var tam = 0, chave = 0, j, a, f, t, partes = [];
      for (j = 0; j < nn; j++) { a = naus[j]; f = j + 1 < nn ? naus[j + 1] - 3 : n; while (f > a && u[f - 1] === 0) f--; if (f <= a) continue; t = u[a] & 31;
        if (t === 7) { if (!eu.sps) eu.sps = u.slice(a, f); chave = 1; continue; } if (t === 8) { if (!eu.pps) eu.pps = u.slice(a, f); continue; } if (t === 9 || t === 12) continue;
        if (t === 5) chave = 1; partes.push(a, f); tam += 4 + f - a; }
      if (!tam) return;
      var d = new Uint8Array(tam), o = 0; for (j = 0; j < partes.length; j += 2) { var l = partes[j + 1] - partes[j]; d[o] = l >>> 24; d[o + 1] = (l >> 16) & 255; d[o + 2] = (l >> 8) & 255; d[o + 3] = l & 255; d.set(u.subarray(partes[j], partes[j + 1]), o + 4); o += 4 + l; }
      V.push({d: d, pts: pts, dts: dts, chave: chave});
    }
    function pesA(u, n) {
      if (n < 14 || u[0] || u[1] || u[2] !== 1 || F.aTipo !== 0x80 || !(u[7] & 0x80)) return; var ini = 9 + u[8];
      var ca = u[ini + 2] >> 4, fq = u[ini + 2] & 15, bt = u[ini + 3] >> 6, bytes = bt === 1 ? 2 : bt === 2 || bt === 3 ? 3 : 0;
      if ((ca !== 1 && ca !== 3) || fq !== 1 || !bytes) { eu.som = eu.som || {erro: "formato de som não previsto"}; return; }
      eu.som = eu.som || {canais: ca === 1 ? 1 : 2, bytes: bytes};
      /* sai sempre em 16 bits, 2 canais, na ordem do arquivo (o mono vem gravado em 2 canais: repete o 1º) */
      var q = Math.floor((n - ini - 4) / (bytes * 2)), s = new Uint8Array(q * 4), p = ini + 4, o = 0;
      for (var i = 0; i < q; i++) { s[o] = u[p]; s[o + 1] = u[p + 1]; if (ca === 1) { s[o + 2] = u[p]; s[o + 3] = u[p + 1]; } else { s[o + 2] = u[p + bytes]; s[o + 3] = u[p + bytes + 1]; } o += 4; p += bytes * 2; }
      A.push({pts: lerPts(u, 9), d: s});
    }
    eu.reset = function () { pv.n = 0; pv.on = false; pa.n = 0; pa.on = false; sobra = null; };
    eu.alimentar = function (u) { V = []; A = []; if (sobra && sobra.length) { u = cat([sobra, u]); sobra = null; }
      var T = F.pk.tam, D = F.pk.de, cheio = Math.floor(u.length / T) * T;
      for (var p = 0; p < cheio; p += T) { var b = p + D; if (u[b] !== 0x47) continue;
        var pid = ((u[b + 1] & 31) << 8) | u[b + 2], ini = u[b + 1] & 0x40, afc = (u[b + 3] >> 4) & 3; if (!(afc & 1)) continue;
        var q = b + 4 + (afc & 2 ? 1 + u[b + 4] : 0), fim = b + 188; if (q >= fim) continue;
        if (pid === F.vPid) { if (ini) { if (pv.on && pv.n) pesV(pv.b, pv.n); pv.n = 0; pv.on = true; } if (pv.on) por(pv, u, q, fim); }
        else if (pid === F.aPid) { if (ini) { if (pa.on && pa.n) pesA(pa.b, pa.n); pa.n = 0; pa.on = true; } if (pa.on) por(pa, u, q, fim); } }
      if (cheio < u.length) sobra = u.slice(cheio);
      return {v: V, a: A}; };
    eu.fim = function () { V = []; A = []; if (pv.on && pv.n) pesV(pv.b, pv.n); if (pa.on && pa.n) pesA(pa.b, pa.n); eu.reset(); return {v: V, a: A}; };
  }
  /* começos de quadro num trecho: lugar, relógio e se é quadro-chave (olha só o 1º pacote de cada quadro) */
  function comecos(u, F, base) { var r = [], T = F.pk.tam, D = F.pk.de;
    for (var p = 0; p + T <= u.length; p += T) { var b = p + D; if (u[b] !== 0x47 || !(u[b + 1] & 0x40) || (((u[b + 1] & 31) << 8) | u[b + 2]) !== F.vPid) continue;
      var afc = (u[b + 3] >> 4) & 3; if (!(afc & 1)) continue; var rai = afc & 2 && u[b + 4] > 0 && (u[b + 5] & 0x40), q = b + 4 + (afc & 2 ? 1 + u[b + 4] : 0), fim = b + 188;
      if (q + 14 > fim || u[q] || u[q + 1] || u[q + 2] !== 1 || !(u[q + 7] & 0x80)) continue;
      var chave = rai ? 1 : 0; for (var x = q + 9 + u[q + 8]; !chave && x + 3 < fim; x++) if (u[x] === 0 && u[x + 1] === 0 && u[x + 2] === 1 && ((u[x + 3] & 31) === 7 || (u[x + 3] & 31) === 5)) chave = 1;
      r.push({pos: base + p, pts: lerPts(u, q + 9), chave: chave}); }
    return r; }

  async function fonte(arqs) {
    arqs = [].slice.call(arqs); var F = {arqs: arqs, off: [], total: 0, pontos: []};
    arqs.forEach(function (f) { F.off.push(F.total); F.total += f.size; });
    F.ler = async function (pos, n) { n = Math.min(n, F.total - pos); if (n <= 0) return new Uint8Array(0); var partes = [], i = 0; while (i + 1 < arqs.length && F.off[i + 1] <= pos) i++;
      while (n > 0 && i < arqs.length) { var a = pos - F.off[i], l = Math.min(n, arqs[i].size - a); partes.push(new Uint8Array(await arqs[i].slice(a, a + l).arrayBuffer())); pos += l; n -= l; i++; }
      return partes.length === 1 ? partes[0] : cat(partes); };
    var N = 192 * 188 * 96, cab = await F.ler(0, N); F.pk = tamPacote(cab); if (!F.pk) throw new Error("nao-ts");
    F.vPid = -1; F.aPid = -1; F.aTipo = 0; var pmt = -1, T = F.pk.tam;
    for (var p = 0; p + T <= cab.length && F.vPid < 0; p += T) { var b = p + F.pk.de; if (cab[b] !== 0x47 || !(cab[b + 1] & 0x40)) continue; var pid = ((cab[b + 1] & 31) << 8) | cab[b + 2], afc = (cab[b + 3] >> 4) & 3; if (!(afc & 1)) continue;
      var q = b + 4 + (afc & 2 ? 1 + cab[b + 4] : 0), fim = b + 188; q += cab[q] + 1; if (q + 8 >= fim) continue;
      if (pid === 0 && pmt < 0) { for (var e = q + 8; e + 4 <= fim - 4; e += 4) if (r16(cab, e)) { pmt = r16(cab, e + 2) & 0x1fff; break; } }
      else if (pid === pmt) { var sl = r16(cab, q + 1) & 0xfff, sf = Math.min(fim, q + 3 + sl - 4), e2 = q + 12 + (r16(cab, q + 10) & 0xfff);
        while (e2 + 5 <= sf) { var st = cab[e2], ep = r16(cab, e2 + 1) & 0x1fff; if (st === 0x1b && F.vPid < 0) F.vPid = ep; else if ((st === 0x80 || st === 0x81 || st === 0x0f || st === 0x03 || st === 0x04) && F.aPid < 0) { F.aPid = ep; F.aTipo = st; } e2 += 5 + (r16(cab, e2 + 3) & 0xfff); } } }
    if (F.vPid < 0) throw new Error("sem-video");
    var dm = new Demux(F), r0 = dm.alimentar(cab); if (!dm.sps || !dm.pps) throw new Error("sem-quadros");
    var pri = -1; for (var i = 0, vistos = 0; i < r0.v.length && vistos < 14; i++) { if (pri < 0 && !r0.v[i].chave) continue; vistos++; if (pri < 0 || r0.v[i].pts < pri) pri = r0.v[i].pts; }
    if (pri < 0) throw new Error("sem-quadros");
    var fimU = await F.ler(Math.max(0, Math.floor((F.total - N) / T) * T), N), cs = comecos(fimU, F, 0), ult = pri; cs.forEach(function (c) { if (c.pts > ult) ult = c.pts; });
    var info = spsInfo(dm.sps); F.sps = dm.sps; F.pps = dm.pps; F.w = info.w; F.h = info.h; F.entrelacado = info.entrelacado; F.t0 = pri;
    var durQ = r0.v.length > 3 ? Math.round((r0.v[r0.v.length - 1].dts - r0.v[0].dts) / (r0.v.length - 1)) : 3003; if (!(durQ > 500 && durQ < 9000)) durQ = 3003; F.durQ = durQ;
    F.dur = (ult - pri + durQ) / K90; F.fps = K90 / durQ; F.bpt = F.total / Math.max(1, ult - pri);   /* bytes por tique do relógio */
    F.codec = "avc1." + [dm.sps[1], dm.sps[2], dm.sps[3]].map(function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join("");
    F.som = F.aPid >= 0 && F.aTipo === 0x80 && dm.som && !dm.som.erro ? dm.som : null;
    F.semSom = F.som ? "" : F.aPid < 0 ? "o take não tem som" : F.aTipo === 0x81 ? "som Dolby AC-3, que o navegador não lê" : "formato de som não previsto";
    F.id = "a" + (++NF) + Date.now().toString(36); F.url = "bwavchd:" + F.id; FONTES[F.url] = F;
    /* achar(t): {pos, pts} do quadro-chave que vale em t (s) */
    F.achar = async function (t) { var alvo = F.t0 + Math.max(0, t) * K90, JAN = 192 * 188 * 60, REC = 192 * 188 * 34, melhor = null, prim = null;
      function al(x) { return Math.max(0, Math.min(Math.floor(x / T) * T, Math.max(0, Math.floor((F.total - T) / T) * T))); }
      var pos, base = null; for (var i = 0; i < F.pontos.length; i++) if (F.pontos[i].pts <= alvo && (!base || F.pontos[i].pts > base.pts)) base = F.pontos[i];
      if (base && alvo - base.pts < K90 * 0.45) return base;
      pos = base && alvo - base.pts < K90 * 30 ? al(base.pos + (alvo - base.pts) * F.bpt - REC) : al((alvo - F.t0) * F.bpt - REC); if (base && pos < base.pos) pos = base.pos;
      for (var n = 0; n < 12; n++) { var u = await F.ler(pos, JAN), cs = comecos(u, F, pos); if (!cs.length) { if (pos + JAN >= F.total) break; pos = al(pos + JAN); continue; }
        var p1 = cs[0].pts, pu = cs[0].pts, antes = null; cs.forEach(function (c) { if (c.pts > pu) pu = c.pts; if (c.chave) { F.guardar(c); if (!prim) prim = c; if (c.pts <= alvo && (!antes || c.pts > antes.pts)) antes = c; } });
        if (antes && (!melhor || antes.pts > melhor.pts)) melhor = antes;
        if (antes && (pu > alvo || pos + JAN >= F.total || alvo - antes.pts < K90 * 0.7)) return antes;
        if (!antes && pos === 0) break;
        if (p1 > alvo || !antes) pos = al(pos - Math.max(REC, (p1 - alvo) * F.bpt * 1.15 + REC));   /* caiu depois do alvo (ou sem quadro-chave antes): volta */
        else pos = al(antes.pos + (alvo - antes.pts) * F.bpt * 0.92 - REC / 2 > pos + T ? antes.pos + (alvo - antes.pts) * F.bpt * 0.92 - REC / 2 : pos + JAN - T * 40); }
      return melhor || prim || {pos: 0, pts: F.t0}; };
    F.guardar = function (c) { var L = F.pontos; if (L.length > 4000) L.splice(0, 2000); for (var i = L.length - 1; i >= 0 && i > L.length - 60; i--) if (L[i].pos === c.pos) return; L.push({pos: c.pos, pts: c.pts, chave: 1}); };
    F.guardar({pos: 0, pts: pri});
    /* lerSom(a, b): som PCM do trecho [a, b] em segundos → {L, R, sr} (ou null) */
    F.lerSom = async function (a, b, op) { if (!F.som) return null; a = Math.max(0, a); b = Math.min(F.dur, b); if (!(b > a)) return null;
      var n = Math.ceil((b - a) * 48000), L = new Float32Array(n), R = new Float32Array(n), k = await F.achar(Math.max(0, a - 0.6)), d2 = new Demux(F), pos = k.pos, BL = 192 * 188 * 256, rel = -1, fimPts = F.t0 + b * K90, acabou = false, teve = false;
      while (pos < F.total && !acabou) { if (op && op.cancelar && op.cancelar()) return null; var u = await F.ler(pos, BL); pos += u.length; var r = d2.alimentar(u); if (pos >= F.total) r.a = r.a.concat(d2.fim().a);
        for (var i = 0; i < r.a.length; i++) { var x = r.a[i]; if (rel < 0) rel = Math.round((x.pts - F.t0) / K90 * 48000 - a * 48000);   /* depois do 1º pacote, conta amostras (sem tremor do relógio) */
          var d = x.d, q = d.length >> 2; if (rel >= n) { acabou = true; break; }
          for (var s = Math.max(0, -rel); s < q && rel + s < n; s++) { var o = s * 4; L[rel + s] = (((d[o] << 8) | d[o + 1]) << 16 >> 16) / 32768; R[rel + s] = (((d[o + 2] << 8) | d[o + 3]) << 16 >> 16) / 32768; teve = true; }
          rel += q; if (x.pts > fimPts + K90) acabou = true; }
        if (r.v.length && r.v[r.v.length - 1].dts > fimPts + K90 * 2) acabou = true; }
      return teve ? {L: L, R: R, sr: 48000} : null; };
    return F;
  }

  /* --- MP4 em pedaços (para o MediaSource) --- */
  var VAZIAS = null;
  function iniMp4(F, video) { VAZIAS = VAZIAS || [full("stts", 0, 0, u32(0)), full("stsc", 0, 0, u32(0)), full("stsz", 0, 0, u32(0), u32(0)), full("stco", 0, 0, u32(0))];
    var stsd, id = video ? 1 : 2, esc = video ? K90 : 48000;
    if (video) { var sps = F.sps, pps = F.pps, avcC = cat([new Uint8Array([1, sps[1], sps[2], sps[3], 0xff, 0xe1]), u16(sps.length), sps, new Uint8Array([1]), u16(pps.length), pps, sps[1] >= 100 ? new Uint8Array([0xfd, 0xf8, 0xf8, 0]) : z(0)]);
      stsd = box("avc1", z(6), u16(1), z(16), u16(F.w), u16(F.h), u32(0x480000), u32(0x480000), z(4), u16(1), z(32), u16(0x18), u16(0xffff), box("avcC", avcC)); }
    else stsd = box("fLaC", z(6), u16(1), z(8), u16(2), u16(16), z(4), u32(48000 * 65536), full("dfLa", 0, 0, new Uint8Array([0x80, 0, 0, 34]), u16(4096), u16(4096), z(6), new Uint8Array([0x0b, 0xb8, 0x02, 0xf0]), z(4), z(16)));
    var trak = box("trak", full("tkhd", 0, 3, z(8), u32(id), z(4), u32(0), z(8), u16(0), u16(0), u16(video ? 0 : 0x100), u16(0), MATRIZ, u32(video ? F.w * 65536 : 0), u32(video ? F.h * 65536 : 0)),
      box("mdia", full("mdhd", 0, 0, z(8), u32(esc), u32(0), u16(0x55c4), u16(0)), full("hdlr", 0, 0, z(4), te.encode(video ? "vide" : "soun"), z(12), te.encode(video ? "Video\0" : "Audio\0")),
        box("minf", video ? full("vmhd", 0, 1, z(8)) : full("smhd", 0, 0, z(4)), box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))), box.apply(null, ["stbl", full("stsd", 0, 0, u32(1), stsd)].concat(VAZIAS)))));
    return cat([box("ftyp", te.encode("iso5"), u32(1), te.encode("iso5iso6mp41")), box("moov", full("mvhd", 0, 0, z(8), u32(1000), u32(0), u32(0x10000), u16(0x100), z(10), MATRIZ, z(24), u32(3)), trak, box("mvex", full("trex", 0, 0, u32(id), u32(1), u32(0), u32(0), u32(0))))]); }
  function pedaco(id, seq, base, am, video) { var n = am.length, tb = new Uint8Array(n * (video ? 16 : 8)), dv = new DataView(tb.buffer), tot = 0, i, o = 0;
    for (i = 0; i < n; i++) { dv.setUint32(o, am[i].dur); dv.setUint32(o + 4, am[i].d.length); o += 8; if (video) { dv.setUint32(o, am[i].chave ? 0x02000000 : 0x01010000); dv.setInt32(o + 4, am[i].cts); o += 8; } tot += am[i].d.length; }
    function moof(desl) { return box("moof", full("mfhd", 0, 0, u32(seq)), box("traf", full("tfhd", 0, 0x020000, u32(id)), full("tfdt", 1, 0, u64(base)), full("trun", 1, video ? 0xf01 : 0x301, u32(n), u32(desl), tb))); }
    var m = moof(moof(0).length + 8), partes = [m, u32(tot + 8), te.encode("mdat")]; for (i = 0; i < n; i++) partes.push(am[i].d); return cat(partes); }
  /* FLAC sem compressão: 4096 amostras, 2 canais, 16 bits, 48 kHz — o PCM da câmera entra como está */
  var C8 = null, C16 = null;
  function flac(pcm, num) { var i, j, c;
    if (!C8) { C8 = new Uint8Array(256); C16 = new Uint16Array(256); for (i = 0; i < 256; i++) { c = i; for (j = 0; j < 8; j++) c = c & 0x80 ? ((c << 1) ^ 0x07) & 255 : (c << 1) & 255; C8[i] = c; c = i << 8; for (j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x8005) & 0xffff : (c << 1) & 0xffff; C16[i] = c; } }
    var N = 4096, o = new Uint8Array(16 + N * 4 + 4), p = 0; o[p++] = 0xff; o[p++] = 0xf8; o[p++] = 0xca; o[p++] = 0x18;
    if (num < 0x80) o[p++] = num; else if (num < 0x800) { o[p++] = 0xc0 | (num >> 6); o[p++] = 0x80 | (num & 63); } else if (num < 0x10000) { o[p++] = 0xe0 | (num >> 12); o[p++] = 0x80 | ((num >> 6) & 63); o[p++] = 0x80 | (num & 63); }
    else { o[p++] = 0xf0 | ((num >> 18) & 7); o[p++] = 0x80 | ((num >> 12) & 63); o[p++] = 0x80 | ((num >> 6) & 63); o[p++] = 0x80 | (num & 63); }
    c = 0; for (i = 0; i < p; i++) c = C8[c ^ o[i]]; o[p++] = c;
    for (var ch = 0; ch < 2; ch++) { o[p++] = 0x02; for (i = 0, j = ch * 2; i < N; i++, j += 4) { o[p++] = pcm[j]; o[p++] = pcm[j + 1]; } }
    c = 0; for (i = 0; i < p; i++) c = ((c << 8) & 0xffff) ^ C16[(c >> 8) ^ o[i]]; o[p++] = c >> 8; o[p++] = c & 255; return o.subarray(0, p); }

  /* --- o tocador: um por <video>/<audio> que recebe o endereço "bwavchd:…" --- */
  var SRC = null, VIVOS = [];
  function ligar(el, F) {
    var ms = new MediaSource(), real = URL.createObjectURL(ms), C = {el: el, F: F, falsa: F.url, real: real, ms: ms, ger: 0, vivo: true, pos: 0, ini: -1, fim: -1, eof: false, seqV: 1, seqA: 1, dm: new Demux(F), pend: null, corte: -1, aRel: -1, aFila: [], aN: 0, nFlac: 0, rodando: false, erros: 0};
    el.__bwav = C; VIVOS.push(C); SRC.set.call(el, real);
    ms.addEventListener("sourceopen", function () { if (!C.vivo || C.sbv) return;
      try { ms.duration = F.dur; C.sbv = ms.addSourceBuffer('video/mp4; codecs="' + F.codec + '"'); C.sbv.timestampOffset = -1;
        if (F.som && flacOk()) { C.sba = ms.addSourceBuffer('audio/mp4; codecs="flac"'); C.sba.timestampOffset = -1; } } catch (e) { C.erro = String(e && e.message || e); return; }
      C.fila = anexar(C, C.sbv, iniMp4(F, true)).then(function () { return C.sba ? anexar(C, C.sba, iniMp4(F, false)) : 0; }).then(function () { C.pronto = true; bomba(C); }); });
    C.aoPular = function () { bomba(C); }; el.addEventListener("seeking", C.aoPular); el.addEventListener("play", C.aoPular);
    C.relogio = setInterval(function () { if (SRC.get.call(el) !== real) return desligar(el); bomba(C); }, 200);
  }
  function desligar(el) { var C = el.__bwav; if (!C) return; C.vivo = false; C.ger++; clearInterval(C.relogio); el.removeEventListener("seeking", C.aoPular); el.removeEventListener("play", C.aoPular);
    try { URL.revokeObjectURL(C.real); } catch (e) {} delete el.__bwav; var i = VIVOS.indexOf(C); if (i >= 0) VIVOS.splice(i, 1); }
  function esperar(sb) { return new Promise(function (ok) { if (!sb.updating) return ok(); var f = function () { sb.removeEventListener("updateend", f); ok(); }; sb.addEventListener("updateend", f); }); }
  async function anexar(C, sb, d) { for (var t = 0; t < 3 && C.vivo; t++) { await esperar(sb); if (!C.vivo || C.ms.readyState === "closed") return;
      try { sb.appendBuffer(d); await esperar(sb); return; } catch (e) { if (e && e.name === "QuotaExceededError") await limpar(C, true); else { C.erros++; C.erro = String(e && e.message || e); return; } } } }
  async function limpar(C, forte) { var ct = C.el.currentTime, a = ct - (forte ? 3 : 12), b = ct + (forte ? 8 : 40), sbs = [C.sbv, C.sba];
    for (var s = 0; s < 2; s++) { var sb = sbs[s]; if (!sb) continue; var faixas = []; try { for (var i = 0; i < sb.buffered.length; i++) faixas.push([sb.buffered.start(i), sb.buffered.end(i)]); } catch (e) { continue; }
      for (var j = 0; j < faixas.length && C.vivo; j++) { var f = faixas[j], cortes = []; if (f[1] <= a || f[0] >= b) cortes.push(f); else { if (f[0] < a - 1) cortes.push([f[0], a]); if (f[1] > b + 1) cortes.push([b, f[1]]); }
        for (var k = 0; k < cortes.length; k++) { await esperar(sb); try { sb.remove(cortes[k][0], cortes[k][1]); await esperar(sb); } catch (e) {} } } }
    if (forte || C.fim > b) { C.fim = Math.min(C.fim, b); } }
  function temBuffer(C, t, folga) { try { var bf = C.el.buffered; for (var i = 0; i < bf.length; i++) if (t >= bf.start(i) - 0.02 && t + folga <= bf.end(i)) return true; } catch (e) {} return false; }
  async function bomba(C) {
    if (C.rodando || !C.pronto || !C.vivo) return; C.rodando = true; var F = C.F, el = C.el;
    try { for (var volta = 0; volta < 40 && C.vivo; volta++) {
        var ct = Math.min(el.currentTime, Math.max(0, F.dur - 0.05)), dentro = C.ini >= 0 && ct >= C.ini - 0.05 && ct <= C.fim + 0.25;
        var guardado = !dentro && C.ini >= 0 && temBuffer(C, ct, el.paused ? 0.01 : 0.4); if (guardado) break;   /* está num trecho já carregado antes: nada a fazer */
        if (!dentro) {   /* a agulha saiu do que está carregado: acha o quadro-chave e recomeça dali */
          var ger = ++C.ger, k = await F.achar(ct); if (ger !== C.ger || !C.vivo) continue;
          await esperar(C.sbv); try { if (C.ms.readyState === "open") { C.sbv.abort(); if (C.sba) C.sba.abort(); } } catch (e) {}
          C.dm.reset(); C.pos = k.pos; C.ini = Math.max(0, (k.pts - F.t0) / K90); C.fim = C.ini; C.eof = false; C.pend = null; C.corte = k.pts; C.aRel = -1; C.aFila = []; C.aN = 0;
          if (el.buffered.length > 6) await limpar(C, false); }
        var frente = el.paused ? 1.2 : 10; if (C.eof || C.fim - ct > frente) break;
        var g2 = C.ger, u = await F.ler(C.pos, 192 * 188 * (el.paused ? 48 : 128)); if (g2 !== C.ger || !C.vivo) continue;
        C.pos += u.length; var r = C.dm.alimentar(u); if (C.pos >= F.total) { var rf = C.dm.fim(); r.v = r.v.concat(rf.v); r.a = r.a.concat(rf.a); C.eof = true; }
        /* vídeo: o último quadro fica esperando o próximo (para saber quanto dura); depois de um pulo, descarta o que vem antes do quadro-chave */
        var am = [], todos = (C.pend ? [C.pend] : []).concat(r.v), base = -1, i; C.pend = null;
        for (i = 0; i < todos.length; i++) { var q = todos[i]; if (C.corte >= 0) { if (!q.chave && (q.pts < C.corte || !am.length && base < 0 && C.fim === C.ini)) continue; }
          var prox = null; for (var j = i + 1; j < todos.length; j++) { if (C.corte >= 0 && todos[j].pts < C.corte && !todos[j].chave) continue; prox = todos[j]; break; }
          if (!prox && !C.eof) { C.pend = q; break; }
          var dd = prox ? prox.dts - q.dts : F.durQ; if (!(dd > 0 && dd < K90 * 10)) dd = F.durQ; var bt = q.dts - F.t0 + K90; if (bt < 0) continue;
          if (base < 0) base = bt; am.push({d: q.d, dur: dd, cts: q.pts - q.dts, chave: q.chave}); var tf = (q.pts - F.t0 + dd) / K90; if (tf > C.fim) C.fim = tf; }
        if (am.length) await anexar(C, C.sbv, pedaco(1, C.seqV++, base, am, true)); if (g2 !== C.ger) continue;
        /* som: blocos de 4096 amostras a partir do relógio do 1º pacote */
        if (C.sba && r.a.length) { var fa = [], ba = -1;
          for (i = 0; i < r.a.length; i++) { var x = r.a[i]; if (C.aRel < 0) { C.aRel = Math.round((x.pts - F.t0) / K90 * 48000); C.aFila = []; C.aN = 0; var i0 = Math.round(C.ini * 48000);
              if (C.aRel > i0 && C.aRel - i0 < 96000) { var sil = new Uint8Array((C.aRel - i0) * 4); C.aFila.push(sil); C.aN += sil.length; C.aRel = i0; } }   /* o som deste trecho começa um tiquinho depois do quadro-chave: silêncio até lá (sem isso o pulo não termina) */ C.aFila.push(x.d); C.aN += x.d.length; }
          while (C.aN >= 16384) { var bl = new Uint8Array(16384), o = 0; while (o < 16384) { var h = C.aFila[0], l = Math.min(h.length, 16384 - o); bl.set(h.subarray(0, l), o); o += l; if (l === h.length) C.aFila.shift(); else C.aFila[0] = h.subarray(l); } C.aN -= 16384;
            if (C.aRel + 48000 >= 0) { if (ba < 0) ba = C.aRel + 48000; fa.push({d: flac(bl, C.nFlac++ & 0x7fffff), dur: 4096}); } C.aRel += 4096; }
          if (fa.length) await anexar(C, C.sba, pedaco(2, C.seqA++, ba, fa, false)); }
        if (C.eof) { await esperar(C.sbv); if (C.sba) await esperar(C.sba); try { if (C.ms.readyState === "open" && g2 === C.ger) C.ms.endOfStream(); } catch (e) {} }
        if (el.buffered.length && ct - el.buffered.start(0) > 40) await limpar(C, false);
      } } catch (e) { C.erros++; C.erro = String(e && e.message || e); }
    C.rodando = false;
  }
  function instalar() { if (SRC || !lugarOk()) return !!SRC; var d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src"); if (!d || !d.set) return false; SRC = d;
    Object.defineProperty(HTMLMediaElement.prototype, "src", {configurable: true, enumerable: d.enumerable,
      get: function () { return this.__bwav ? this.__bwav.falsa : d.get.call(this); },
      set: function (v) { if (this.__bwav) desligar(this); var F = typeof v === "string" ? FONTES[v] : null; if (F) ligar(this, F); else d.set.call(this, v); }});
    return true; }
  async function abrirNoLugar(arqs) { if (!instalar()) throw new Error("sem-mse"); return await fonte(arqs); }
  function soltarFonte(F) { if (F && F.url) delete FONTES[F.url]; }

  window.BWAvchd = {lerMpl: lerMpl, grupos: grupos, pontas: pontas, agrupar: agrupar, juntar: juntar, ehTs: ehTs, saidaMemoria: saidaMemoria, _sps: spsInfo,
    noLugar: lugarOk, abrirNoLugar: abrirNoLugar, soltar: soltarFonte, _vivos: function () { return VIVOS; }, _fontes: FONTES};
})();
