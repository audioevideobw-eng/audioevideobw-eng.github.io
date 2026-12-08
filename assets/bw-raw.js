/* BW · abrir RAW de câmera (08/12/2026) — CR2, CR3, NEF, ARW, DNG, ORF, RW2, RAF, PEF, SRW…
   O que faz: acha a FOTO PRONTA (JPEG) que a própria câmera guarda dentro do arquivo RAW — quase sempre no tamanho cheio — e abre essa foto.
   O que NÃO faz: revelar o RAW (ler o sensor, 12/14 bits). Para puxar sombra e realce além do JPEG é preciso um revelador (Lightroom, Camera Raw, darktable).
   Tudo no aparelho: sem rede, sem conta. Conta própria da Brightway. */
(function () {
  "use strict";
  var EXT = /\.(cr2|cr3|nef|nrw|arw|srf|sr2|dng|orf|rw2|raf|pef|srw|3fr|erf|kdc|mrw|x3f|iiq)$/i;
  function eRaw(nome, tipo) { return EXT.test(nome || "") || /x-(canon|nikon|sony|adobe|olympus|panasonic|fuji|pentax)|image\/x-raw|dng/i.test(tipo || ""); }
  /* lê um JPEG a partir de i (FFD8): devolve {ini, fim, w, h, ori} ou null. Pula os blocos pelo tamanho (miniaturas dentro do EXIF não confundem). */
  function jpegEm(b, i) { var n = b.length, p = i + 2, w = 0, h = 0, ori = 0;
    while (p + 4 <= n) { if (b[p] !== 0xFF) return null; var m = b[p + 1]; if (m === 0xFF) { p++; continue; } if (m === 0xD8 || (m >= 0xD0 && m <= 0xD7) || m === 0x01) { p += 2; continue; }
      var L = (b[p + 2] << 8) | b[p + 3]; if (L < 2) return null;
      if ((m >= 0xC0 && m <= 0xC3) || (m >= 0xC5 && m <= 0xC7) || (m >= 0xC9 && m <= 0xCB) || (m >= 0xCD && m <= 0xCF)) { h = (b[p + 5] << 8) | b[p + 6]; w = (b[p + 7] << 8) | b[p + 8]; if (m !== 0xC0 && m !== 0xC1 && m !== 0xC2) return null; }   /* sem perdas (C3) = dado do sensor, o navegador não abre */
      if (m === 0xE1 && b[p + 4] === 0x45 && b[p + 5] === 0x78) ori = orientacao(b, p + 10) || ori;
      if (m === 0xDA) { if (!w || !h) return null; var q = p + 2 + L; while (q + 1 < n) { if (b[q] === 0xFF && b[q + 1] === 0xD9) return {ini: i, fim: q + 2, w: w, h: h, ori: ori}; q++; } return null; }
      p += 2 + L; }
    return null; }
  /* orientação (tag 0x0112) do 1º diretório de um bloco TIFF que começa em o */
  function orientacao(b, o) { if (o + 8 > b.length) return 0; var le = b[o] === 0x49 && b[o + 1] === 0x49, be = b[o] === 0x4D && b[o + 1] === 0x4D; if (!le && !be) return 0;
    var u16 = function (p) { return le ? b[p] | (b[p + 1] << 8) : (b[p] << 8) | b[p + 1]; }, u32 = function (p) { return le ? (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16) | (b[p + 3] << 24)) >>> 0 : ((b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]) >>> 0; };
    var d = o + u32(o + 4); if (d + 2 > b.length) return 0; var q = u16(d); for (var i = 0; i < q && d + 14 + i * 12 <= b.length; i++) { var e = d + 2 + i * 12; if (u16(e) === 0x0112) { var v = u16(e + 8); return v >= 1 && v <= 8 ? v : 0; } } return 0; }
  /* acha a maior foto pronta dentro do RAW */
  function achar(buf) { var b = buf instanceof Uint8Array ? buf : new Uint8Array(buf), n = b.length, melhor = null, i = 0, vistos = 0;
    while (i + 3 < n && vistos < 4000) { if (b[i] === 0xFF && b[i + 1] === 0xD8 && b[i + 2] === 0xFF) { vistos++; var j = jpegEm(b, i); if (j) { if (!melhor || j.w * j.h > melhor.w * melhor.h) melhor = j; i = j.fim; continue; } } i++; }
    if (!melhor) return null; if (!melhor.ori) melhor.oriRaw = orientacao(b, 0); return melhor; }
  /* devolve {blob (JPEG), w, h, pequena} — gira a foto quando só o RAW (e não o JPEG de dentro) diz a orientação */
  async function jpeg(arq) { var buf = arq instanceof ArrayBuffer ? arq : await arq.arrayBuffer(), b = new Uint8Array(buf), j = achar(b); if (!j) throw new Error("raw-sem-previa");
    var blob = new Blob([b.subarray(j.ini, j.fim)], {type: "image/jpeg"}), o = j.oriRaw || 0, w = j.w, h = j.h;
    if (o === 3 || o === 6 || o === 8) { var url = URL.createObjectURL(blob); try { var im = await new Promise(function (ok, er) { var x = new Image(); x.onload = function () { ok(x); }; x.onerror = function () { er(new Error("decod")); }; x.src = url; });
        var c = document.createElement("canvas"), vira = o !== 3; c.width = vira ? im.naturalHeight : im.naturalWidth; c.height = vira ? im.naturalWidth : im.naturalHeight; var x2 = c.getContext("2d"); x2.translate(c.width / 2, c.height / 2); x2.rotate(o === 3 ? Math.PI : o === 6 ? Math.PI / 2 : -Math.PI / 2); x2.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight / 2);
        blob = await new Promise(function (ok) { c.toBlob(function (q) { ok(q); }, "image/jpeg", 0.95); }); w = c.width; h = c.height; c.width = c.height = 1; } finally { URL.revokeObjectURL(url); } }
    return {blob: blob, w: w, h: h, pequena: Math.max(w, h) < 1600}; }
  /* REVELAR (08/12): o sensor é lido e revelado NO APARELHO pela LibRaw (cópia local em assets/libraw, só carregada quando a pessoa pede).
     op = {ev: −2…2, alta: 0 cortar | 2 misturar | 5 recuperar, wb: "cam" | "auto", ruido: 0–2, meio: 0|1}. Devolve um canvas no tamanho do sensor. */
  var MOD = null;
  async function revelar(arq, op) { op = op || {}; if (!MOD) MOD = import(new URL("assets/libraw/index.js?v=1.6.0", document.baseURI).href); var L = (await MOD).default, raw = new L();
    try { var buf = arq instanceof ArrayBuffer ? arq.slice(0) : await arq.arrayBuffer(), ev = +op.ev || 0;
      await raw.open(new Uint8Array(buf), {useCameraWb: op.wb !== "auto", useAutoWb: op.wb === "auto", highlight: +op.alta || 0, expCorrec: !!ev, expShift: Math.min(8, Math.max(0.25, Math.pow(2, ev))), expPreser: ev > 0 ? 0.6 : 0, fbddNoiserd: Math.min(2, +op.ruido || 0), halfSize: !!op.meio, outputBps: 8, outputColor: 1, userQual: 3});
      var im = await raw.imageData(); if (!im || !im.width || !im.data) throw new Error("raw-vazio"); var w = im.width, h = im.height, n = w * h, k = im.colors || 3, d = im.data;
      var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"), FX = 1024;
      for (var y0 = 0; y0 < h; y0 += FX) { var hh = Math.min(FX, h - y0), id = x.createImageData(w, hh), o = id.data, p = y0 * w * k; for (var i = 0, m = w * hh; i < m; i++, p += k) { o[i * 4] = d[p]; o[i * 4 + 1] = k > 1 ? d[p + 1] : d[p]; o[i * 4 + 2] = k > 2 ? d[p + 2] : d[p]; o[i * 4 + 3] = 255; } x.putImageData(id, 0, y0); }
      return {canvas: c, w: w, h: h}; }
    finally { try { raw.dispose(); } catch (e) {} } }
  window.BWRaw = {eRaw: eRaw, achar: achar, jpeg: jpeg, revelar: revelar, EXT: EXT};
})();
