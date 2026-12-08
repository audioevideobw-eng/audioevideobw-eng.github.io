/* LEITOR DE PSD (08/12/2026, Claude) — abre arquivo do Photoshop no aparelho, sem biblioteca de fora e sem enviar nada.
   Lê o formato público do .psd (RGB ou tons de cinza, 8 bits): a imagem pronta (composta) e as camadas com pixels (nome, lugar, opacidade,
   visível). NÃO entram: camadas de ajuste, efeitos de camada, modos de mistura, máscaras, texto editável (o texto vem como imagem), PSB e 16/32 bits.
   BWPsd.ler(ArrayBuffer) → {w, h, composto: canvas|null, camadas: [{nome, x, y, w, h, op (0–100), vis, canvas}], aviso: [..]} */
(function () {
  "use strict";
  function packbits(src, p, fim, dst, o, n) { var lim = o + n; while (o < lim && p < fim) { var c = src[p++]; if (c > 128) { var q = 257 - c, v = src[p++]; while (q-- && o < lim) dst[o++] = v; } else if (c < 128) { var k = c + 1; while (k-- && o < lim && p < fim) dst[o++] = src[p++]; } } return p; }
  /* um canal de uma camada (ou da imagem composta): devolve Uint8Array w×h */
  function canal(u8, dv, p, w, h, comp, fim) { var out = new Uint8Array(w * h);
    if (comp === 0) { out.set(u8.subarray(p, Math.min(fim, p + w * h))); return out; }
    if (comp === 1) { var q = p + h * 2; for (var y = 0; y < h; y++) { var len = dv.getUint16(p + y * 2); packbits(u8, q, q + len, out, y * w, w); q += len; } return out; }
    throw new Error("este PSD usa uma compactação que o leitor não abre (salve de novo no Photoshop)"); }
  function tela(w, h, R, G, B, A) { var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"), id = x.createImageData(w, h), d = id.data, n = w * h;
    for (var i = 0; i < n; i++) { d[i * 4] = R[i]; d[i * 4 + 1] = G ? G[i] : R[i]; d[i * 4 + 2] = B ? B[i] : R[i]; d[i * 4 + 3] = A ? A[i] : 255; } x.putImageData(id, 0, 0); return c; }
  function ler(buf, op) { op = op || {}; var u8 = new Uint8Array(buf), dv = new DataView(buf), p = 0, aviso = [];
    if (u8.length < 30 || dv.getUint32(0) !== 0x38425053) throw new Error("não é um arquivo do Photoshop (.psd)");
    var ver = dv.getUint16(4); if (ver !== 1) throw new Error("arquivo .psb (documento grande) não abre aqui — salve como .psd");
    var nch = dv.getUint16(12), H = dv.getUint32(14), W = dv.getUint32(18), bits = dv.getUint16(22), modo = dv.getUint16(24);
    if (bits !== 8) throw new Error("este PSD é de " + bits + " bits por canal — no Photoshop: Imagem → Modo → 8 bits/canal");
    if (modo !== 3 && modo !== 1) throw new Error("este PSD não é RGB — no Photoshop: Imagem → Modo → Cores RGB");
    if (W * H > (op.maxPx || 64e6)) throw new Error("imagem grande demais para abrir no aparelho (" + W + " × " + H + ")");
    p = 26; p += 4 + dv.getUint32(p); p += 4 + dv.getUint32(p);   /* modo de cor e recursos */
    var lmLen = dv.getUint32(p), lmFim = p + 4 + lmLen, camadas = []; p += 4;
    if (lmLen > 8) { var liLen = dv.getUint32(p); p += 4;
      if (liLen > 2) { var n = Math.abs(dv.getInt16(p)); p += 2; var recs = [];
        for (var i = 0; i < n; i++) { var r = {top: dv.getInt32(p), left: dv.getInt32(p + 4), bot: dv.getInt32(p + 8), right: dv.getInt32(p + 12), ch: []}; p += 16; var nc = dv.getUint16(p); p += 2;
          for (var c = 0; c < nc; c++) { r.ch.push({id: dv.getInt16(p), len: dv.getUint32(p + 2)}); p += 6; }
          p += 4; r.modo = String.fromCharCode(u8[p], u8[p + 1], u8[p + 2], u8[p + 3]); p += 4; r.op = u8[p]; r.vis = !(u8[p + 2] & 2); p += 4;
          var exLen = dv.getUint32(p), exFim = p + 4 + exLen; p += 4; p += 4 + dv.getUint32(p); p += 4 + dv.getUint32(p);
          var nl = u8[p], nome = ""; for (var k = 0; k < nl; k++) nome += String.fromCharCode(u8[p + 1 + k]); p += Math.ceil((nl + 1) / 4) * 4;
          while (p + 12 <= exFim) { var chave = String.fromCharCode(u8[p + 4], u8[p + 5], u8[p + 6], u8[p + 7]), bl = dv.getUint32(p + 8), b0 = p + 12;
            if (chave === "luni") { var nu = dv.getUint32(b0), s = ""; for (var q = 0; q < nu; q++) { var cc = dv.getUint16(b0 + 4 + q * 2); if (cc) s += String.fromCharCode(cc); } if (s) nome = s; }
            else if (chave === "lsct" || chave === "lsdk") { if (dv.getUint32(b0) !== 0) r.grupo = 1; }
            p = b0 + bl + (bl % 2); }
          p = exFim; r.nome = nome || "Camada " + (i + 1); recs.push(r); }
        recs.forEach(function (r) { var w = r.right - r.left, h = r.bot - r.top, pl = {}, ok = w > 0 && h > 0 && !r.grupo && w * h <= 64e6;
          r.ch.forEach(function (c) { var fim = p + c.len; if (ok && c.id >= -1 && c.id <= 2 && c.len > 2) { try { pl[c.id] = canal(u8, dv, p + 2, w, h, dv.getUint16(p), fim); } catch (e) { ok = false; if (aviso.indexOf(e.message) < 0) aviso.push(e.message); } } p = fim; });
          if (!ok || !pl[0]) return; if (r.modo !== "norm" && r.modo !== "pass") { if (aviso.indexOf("modo") < 0) aviso.push("modo"); }
          camadas.push({nome: r.nome.slice(0, 40), x: r.left, y: r.top, w: w, h: h, op: Math.round(r.op / 255 * 100), vis: r.vis, canvas: tela(w, h, pl[0], pl[1], pl[2], pl[-1])}); }); } }
    p = lmFim; var composto = null;
    try { if (p + 2 <= u8.length) { var comp = dv.getUint16(p); p += 2; var plano = [], usados = Math.min(nch, modo === 3 ? 3 : 1);
        if (comp === 0) { for (var a = 0; a < usados; a++) plano.push(u8.subarray(p + a * W * H, p + (a + 1) * W * H)); }
        else if (comp === 1) { var tab = p, dados = p + nch * H * 2; for (var b = 0; b < nch; b++) { var out = b < usados ? new Uint8Array(W * H) : null; for (var y = 0; y < H; y++) { var len = dv.getUint16(tab + (b * H + y) * 2); if (out) packbits(u8, dados, dados + len, out, y * W, W); dados += len; } if (out) plano.push(out); } }
        if (plano.length === usados && plano[0].length === W * H) composto = tela(W, H, plano[0], plano[1], plano[2], null); } } catch (e) { composto = null; }
    return {w: W, h: H, composto: composto, camadas: camadas, aviso: aviso}; }
  /* monta a imagem pelas camadas (quando o PSD foi salvo sem a imagem pronta) */
  function montar(psd, so) { var c = document.createElement("canvas"); c.width = psd.w; c.height = psd.h; var x = c.getContext("2d"); (so || psd.camadas).forEach(function (l) { if (!l.vis) return; x.globalAlpha = l.op / 100; x.drawImage(l.canvas, l.x, l.y); }); x.globalAlpha = 1; return c; }
  window.BWPsd = {ler: ler, montar: montar};
})();
