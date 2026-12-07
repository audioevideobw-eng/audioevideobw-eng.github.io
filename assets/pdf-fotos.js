/* FOTOS → PDF (30/11/2026; dono: "ao inserir a foto não tem a visualização do documento… assim que adicionar a mídia ela já aparece,
   opções de recorte, reenquadramento automático da página, melhorar a qualidade do texto… adicionar páginas, cada página com o adicionar nova mídia").
   - PÁGINAS: cada página aparece na hora, desenhada pelo MESMO desenharPagina() que monta o PDF (a prévia é o arquivo).
     Uma página pode ter VÁRIAS mídias (ex.: RG frente e verso numa folha); página vazia mostra ＋ ADICIONAR MÍDIA.
   - RECORTE de 4 cantos com correção de perspectiva (folha fotografada torta vira retângulo); ✦ ENQUADRAR SOZINHO acha a folha na foto.
   - MELHORAR: automático, documento (tira a sombra e deixa o fundo branco), cinza, preto e branco; brilho, contraste e nitidez.
   - Entra foto (JPG, PNG, WEBP, HEIC do iPhone) e PDF (cada página vira uma página). Tudo no aparelho: nada é enviado.
   Seletor de arquivo = <label> com o <input> por cima (iPhone só abre com o dedo direto no input — regra 203). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var F = window.__pdfFerr || {};
  function aviso(t, ok) { if (F.aviso) F.aviso(t, ok); }
  var ACEITA = "image/*,application/pdf,.pdf,.heic,.heif";
  var MAXSRC = 2600, SAIDA = 2339;               /* lado maior da foto guardada / da página no PDF (A4 a ~200 dpi) */
  var PAG = { a4: [595.28, 841.89], a4p: [841.89, 595.28], carta: [612, 792], cartap: [792, 612] };
  var MARG = { sem: 0, peq: 16, normal: 34 };
  var MODOS = [["original", "ORIGINAL"], ["auto", "AUTOMÁTICO"], ["doc", "DOCUMENTO"], ["cinza", "CINZA"], ["pb", "PRETO E BRANCO"]];
  var paginas = [], seq = 0, ED = null;          /* ED = {pg, it, vista:"pagina"|"recorte"} */
  var cfg = { tam: "a4", marg: "peq", encaixe: "inteira", auto: true };
  try { var g = JSON.parse(localStorage.getItem("ui_pdf_fotos") || "{}"); for (var k in g) if (k in cfg) cfg[k] = g[k]; } catch (e) { }
  function gravarCfg() { try { localStorage.setItem("ui_pdf_fotos", JSON.stringify(cfg)); } catch (e) { } }

  /* ---------- carregar mídia ---------- */
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function reduzir(fonte, w, h, max) {
    var k = Math.min(1, max / Math.max(w, h)), c = canvas(w * k, h * k), x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(fonte, 0, 0, c.width, c.height); return c;
  }
  function abrirImagem(b) {
    return new Promise(function (ok, erro) {
      var u = URL.createObjectURL(b), im = new Image();
      im.onload = function () { var c = reduzir(im, im.naturalWidth, im.naturalHeight, MAXSRC); URL.revokeObjectURL(u); ok(c); };
      im.onerror = function () { URL.revokeObjectURL(u); erro(new Error("não abre")); };
      im.src = u;
    });
  }
  async function itensDoArquivo(f) {
    var nome = f.name || "foto";
    if (/pdf$/i.test(f.type) || /\.pdf$/i.test(nome)) {
      if (!F.pdfjs) throw new Error("leitor de PDF indisponível");
      var J = await F.pdfjs(), doc = await J.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise, out = [];
      for (var i = 1; i <= doc.numPages; i++) {
        var pg = await doc.getPage(i), v0 = pg.getViewport({ scale: 1 }), esc = Math.min(3, MAXSRC / Math.max(v0.width, v0.height)), v = pg.getViewport({ scale: esc });
        var c = canvas(v.width, v.height), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
        await pg.render({ canvasContext: x, viewport: v }).promise;
        out.push(novoItem(c, nome.replace(/\.pdf$/i, "") + " · p. " + i, false));
      }
      return out;
    }
    var b = f;
    if (window.BWHeic) { try { var j = await BWHeic.converterSePreciso(f, nome, function () { aviso("⏳ Convertendo a foto do iPhone…"); }); if (j) { b = j; nome = BWHeic.nomeJpg(nome); } } catch (e) { } }
    return [novoItem(await abrirImagem(b), nome, true)];
  }
  function novoItem(src, nome, foto) {
    var it = { id: ++seq, nome: nome, src: src, rot: 0, ang: 0, quad: [[0, 0], [1, 0], [1, 1], [0, 1]], lay: { x: 0, y: 0, z: 1 }, corte: { e: 0, d: 0, c: 0, b: 0 }, modo: "original", bri: 0, con: 0, nit: 0, v: 1, cache: {} };
    if (foto && cfg.auto) { var q = detectar(it); if (q) { it.quad = q; it.modo = "doc"; it.auto = true; } }
    return it;
  }
  async function adicionarArquivos(fs, pg) {   /* pg = página que recebe (null = cada mídia numa página nova) */
    fs = [].slice.call(fs || []).filter(function (f) { return /^image\//.test(f.type) || /pdf$/i.test(f.type) || /\.(pdf|heic|heif|jpe?g|png|webp)$/i.test(f.name || ""); });
    if (!fs.length) { aviso("Escolha fotos ou PDF."); return; }
    var n = 0, falhas = 0;
    for (var i = 0; i < fs.length; i++) {
      if (fs.length > 1) aviso("⏳ Trazendo " + (i + 1) + " de " + fs.length + "…");
      try {
        var its = await itensDoArquivo(fs[i]);
        its.forEach(function (it) {
          if (pg) pg.itens.push(it);
          else { var alvo = paginas.length && !paginas[paginas.length - 1].itens.length ? paginas[paginas.length - 1] : novaPagina(); alvo.itens.push(it); }
          n++;
        });
      } catch (e) { falhas++; }
      desenharLista();
    }
    if (falhas) aviso(falhas + " arquivo(s) não abriram aqui (use JPG, PNG ou PDF)."); else if (n) aviso("✓ " + n + (n > 1 ? " mídias" : " mídia") + " na prévia", true);
    if (ED) abrirEditor(ED.pg, ED.it);
  }
  function novaPagina() { var p = { id: ++seq, itens: [] }; paginas.push(p); return p; }

  /* ---------- girar / cantos ---------- */
  function fonteGirada(it) {
    if (it._gir && it._gir.rot === it.rot) return it._gir.c;
    var s = it.src, r = ((it.rot % 360) + 360) % 360, c = r % 180 ? canvas(s.height, s.width) : canvas(s.width, s.height), x = c.getContext("2d");
    x.translate(c.width / 2, c.height / 2); x.rotate(r * Math.PI / 180); x.drawImage(s, -s.width / 2, -s.height / 2);
    it._gir = { rot: it.rot, c: c }; return c;
  }
  function girar(it, sentido) {   /* +1 = horário; os cantos acompanham */
    it.rot = (it.rot + 90 * sentido + 360) % 360;
    var q = it.quad.map(function (p) { return sentido > 0 ? [1 - p[1], p[0]] : [p[1], 1 - p[0]]; });
    var ord = sentido > 0 ? [3, 0, 1, 2] : [1, 2, 3, 0];   /* TL TR BR BL continuam nos lugares certos */
    it.quad = ord.map(function (i) { return q[i]; }); mudou(it);
  }
  function mudou(it) { it.v++; it.cache = {}; }
  function retangular(q) { return Math.abs(q[0][1] - q[1][1]) < .004 && Math.abs(q[3][1] - q[2][1]) < .004 && Math.abs(q[0][0] - q[3][0]) < .004 && Math.abs(q[1][0] - q[2][0]) < .004; }

  /* ---------- achar a folha na foto (enquadrar sozinho) ---------- */
  function detectar(it) {
    var g = fonteGirada(it), k = 320 / Math.max(g.width, g.height), c = reduzir(g, g.width, g.height, 320), w = c.width, h = c.height;
    var d = c.getContext("2d").getImageData(0, 0, w, h).data, L = new Float32Array(w * h), hist = new Array(256).fill(0);
    for (var i = 0; i < w * h; i++) { var y = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; L[i] = y; }
    var B = new Float32Array(w * h);   /* suaviza 3x3 para as letras não picarem a folha */
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var s = 0, n = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = xx + dx, Y = yy + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) { s += L[Y * w + X]; n++; } } B[yy * w + xx] = s / n; hist[Math.min(255, Math.round(s / n))]++; }
    var tot = w * h, soma = 0; for (var t = 0; t < 256; t++) soma += t * hist[t];
    var sB = 0, wB = 0, melhor = 0, T = 128; for (t = 0; t < 256; t++) { wB += hist[t]; if (!wB) continue; var wF = tot - wB; if (!wF) break; sB += t * hist[t]; var mB = sB / wB, mF = (soma - sB) / wF, v = wB * wF * (mB - mF) * (mB - mF); if (v > melhor) { melhor = v; T = t; } }
    function maior(claro) {
      var vis = new Uint8Array(tot), fila = new Int32Array(tot), best = null;
      for (var p = 0; p < tot; p++) {
        if (vis[p] || ((B[p] > T) !== claro)) continue;
        var ini = 0, fim = 0, area = 0, tl = 1e9, br = -1e9, tr = -1e9, bl = 1e9, P = { tl: 0, br: 0, tr: 0, bl: 0 }, bordas = 0;
        fila[fim++] = p; vis[p] = 1;
        while (ini < fim) {
          var q = fila[ini++], x = q % w, y = (q / w) | 0; area++;
          if (x === 0 || y === 0 || x === w - 1 || y === h - 1) bordas++;
          if (x + y < tl) { tl = x + y; P.tl = q; } if (x + y > br) { br = x + y; P.br = q; } if (x - y > tr) { tr = x - y; P.tr = q; } if (x - y < bl) { bl = x - y; P.bl = q; }
          var viz = [x > 0 ? q - 1 : -1, x < w - 1 ? q + 1 : -1, y > 0 ? q - w : -1, y < h - 1 ? q + w : -1];
          for (var z = 0; z < 4; z++) { var r = viz[z]; if (r >= 0 && !vis[r] && ((B[r] > T) === claro)) { vis[r] = 1; fila[fim++] = r; } }
        }
        if (!best || area > best.area) best = { area: area, P: P, bordas: bordas };
      }
      return best;
    }
    function quadDe(b) {
      if (!b) return null;
      var fr = b.area / tot; if (fr < .12 || fr > .97) return null;
      var pts = ["tl", "tr", "br", "bl"].map(function (k) { var q = b.P[k]; return [(q % w + .5) / w, (((q / w) | 0) + .5) / h]; });
      for (var i = 0; i < 4; i++) {   /* cada canto com ângulo de "folha" (55°–125°) e lados de tamanho razoável */
        var a = pts[(i + 3) % 4], o = pts[i], c2 = pts[(i + 1) % 4], v1 = [(a[0] - o[0]) * w, (a[1] - o[1]) * h], v2 = [(c2[0] - o[0]) * w, (c2[1] - o[1]) * h];
        var l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]); if (l1 < w * .2 && l1 < h * .2) return null;
        var ang = Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2 || 1)))) * 180 / Math.PI; if (ang < 55 || ang > 125) return null;
      }
      var cheio = pts.every(function (p, i) { var alvo = [[0, 0], [1, 0], [1, 1], [0, 1]][i]; return Math.abs(p[0] - alvo[0]) < .03 && Math.abs(p[1] - alvo[1]) < .03; });
      return cheio ? null : pts;
    }
    return quadDe(maior(true)) || quadDe(maior(false));
  }

  /* ---------- recorte com perspectiva ---------- */
  function homografia(p) {   /* quadrado (u,v) → quadrilátero TL TR BR BL (Heckbert) */
    var x0 = p[0][0], y0 = p[0][1], x1 = p[1][0], y1 = p[1][1], x2 = p[2][0], y2 = p[2][1], x3 = p[3][0], y3 = p[3][1];
    var sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, a, b, c, d, e, f, gg = 0, hh = 0;
    if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) { a = x1 - x0; b = x3 - x0; c = x0; d = y1 - y0; e = y3 - y0; f = y0; }
    else { var dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, den = dx1 * dy2 - dx2 * dy1; gg = (sx * dy2 - sy * dx2) / den; hh = (dx1 * sy - dy1 * sx) / den;
      a = x1 - x0 + gg * x1; b = x3 - x0 + hh * x3; c = x0; d = y1 - y0 + gg * y1; e = y3 - y0 + hh * y3; f = y0; }
    return function (u, v) { var z = gg * u + hh * v + 1; return [(a * u + b * v + c) / z, (d * u + e * v + f) / z]; };
  }
  function corte(it) { var c = it.corte || (it.corte = { e: 0, d: 0, c: 0, b: 0 }); return c; }
  function recortado(it, M) {   /* devolve a mídia já recortada, endireitada, com os cortes dos lados e melhorada, lado maior ≤ M */
    /* 02/12: o corte das bordas virou MÁSCARA (a mídia fica parada; ver desenharPagina) — aqui só endireitar e melhorar */
    M = Math.min(MAXSRC, Math.ceil(M / 400) * 400); var ch = "r" + M; if (it.cache[ch]) return it.cache[ch];
    var base = geometria(it, M), kc = Math.min(1, M / Math.max(base.width, base.height));
    var out = canvas(base.width * kc, base.height * kc), o = out.getContext("2d"); o.imageSmoothingQuality = "high"; o.drawImage(base, 0, 0, out.width, out.height);
    melhorar(out, it);
    return (it.cache[ch] = out);
  }
  function geometria(it, M) {   /* só o recorte de 4 cantos + endireitar (sem cortes nem melhorar), guardado à parte */
    var ch = "g" + M; if (it.cache[ch]) return it.cache[ch];
    var g = fonteGirada(it), W = g.width, H = g.height, q = it.quad.map(function (p) { return [p[0] * W, p[1] * H]; }), out;
    if (retangular(it.quad)) {
      var x0 = Math.min(q[0][0], q[3][0]), y0 = Math.min(q[0][1], q[1][1]), x1 = Math.max(q[1][0], q[2][0]), y1 = Math.max(q[2][1], q[3][1]);
      var cw = Math.max(1, x1 - x0), chh = Math.max(1, y1 - y0), k = Math.min(1, M / Math.max(cw, chh));
      out = canvas(cw * k, chh * k); var ox = out.getContext("2d"); ox.imageSmoothingQuality = "high"; ox.drawImage(g, x0, y0, cw, chh, 0, 0, out.width, out.height);
    } else {
      var lw = Math.max(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1]));
      var lh = Math.max(Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]));
      var kk = Math.min(1, M / Math.max(lw, lh)), ow = Math.max(1, Math.round(lw * kk)), oh = Math.max(1, Math.round(lh * kk));
      var sd = g.getContext("2d").getImageData(0, 0, W, H).data; out = canvas(ow, oh); var ox2 = out.getContext("2d"), od = ox2.createImageData(ow, oh), D = od.data, mapa = homografia(q);
      for (var y = 0; y < oh; y++) for (var x = 0; x < ow; x++) {
        var s = mapa((x + .5) / ow, (y + .5) / oh), sx = Math.min(W - 1.001, Math.max(0, s[0] - .5)), sy = Math.min(H - 1.001, Math.max(0, s[1] - .5));
        var ix = sx | 0, iy = sy | 0, fx = sx - ix, fy = sy - iy, i00 = (iy * W + ix) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4, o = (y * ow + x) * 4;
        for (var cch = 0; cch < 3; cch++) D[o + cch] = (sd[i00 + cch] * (1 - fx) + sd[i10 + cch] * fx) * (1 - fy) + (sd[i01 + cch] * (1 - fx) + sd[i11 + cch] * fx) * fy;
        D[o + 3] = 255;
      }
      ox2.putImageData(od, 0, 0);
    }
    return (it.cache[ch] = out);
  }
  function borrado(c, f) {   /* desfoque largo que funciona em qualquer navegador: reduzir e ampliar */
    var p = canvas(Math.max(2, c.width / f), Math.max(2, c.height / f)), px = p.getContext("2d"); px.imageSmoothingQuality = "high"; px.drawImage(c, 0, 0, p.width, p.height);
    var g = canvas(c.width, c.height), gx = g.getContext("2d"); gx.imageSmoothingQuality = "high"; gx.drawImage(p, 0, 0, g.width, g.height);
    return gx.getImageData(0, 0, g.width, g.height).data;
  }
  function melhorar(c, it) {
    var m = it.modo || "original"; if (m === "original" && !it.bri && !it.con && !it.nit) return;
    var x = c.getContext("2d"), id = x.getImageData(0, 0, c.width, c.height), d = id.data, n = d.length, i;
    if (m === "auto") {
      var hist = new Uint32Array(256); for (i = 0; i < n; i += 4) hist[(.299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]) | 0]++;
      var tot = n / 4, acc = 0, lo = 0, hi = 255; for (i = 0; i < 256; i++) { acc += hist[i]; if (acc > tot * .01) { lo = i; break; } }
      acc = 0; for (i = 255; i >= 0; i--) { acc += hist[i]; if (acc > tot * .01) { hi = i; break; } }
      var esc = 255 / Math.max(30, hi - lo); for (i = 0; i < n; i += 4) for (var k = 0; k < 3; k++) d[i + k] = (d[i + k] - lo) * esc;
    } else if (m === "doc" || m === "cinza" || m === "pb") {
      var bg = borrado(c, 22);
      for (i = 0; i < n; i += 4) {
        if (m === "doc") for (var k2 = 0; k2 < 3; k2++) { var r = Math.min(1, d[i + k2] / Math.max(bg[i + k2], 24) * 1.06); d[i + k2] = 255 * r * r; }
        else {
          var l = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2], lb = .299 * bg[i] + .587 * bg[i + 1] + .114 * bg[i + 2], rr = Math.min(1, l / Math.max(lb, 24) * 1.06), v;
          if (m === "cinza") v = 255 * rr * rr; else { var t = Math.max(0, Math.min(1, (rr - .66) / .2)); v = 255 * t * t * (3 - 2 * t); }
          d[i] = d[i + 1] = d[i + 2] = v;
        }
      }
    }
    if (it.bri || it.con) { var kc = 1 + it.con / 100, kb = it.bri * 2.2; for (i = 0; i < n; i += 4) for (var k3 = 0; k3 < 3; k3++) d[i + k3] = (d[i + k3] - 128) * kc + 128 + kb; }
    x.putImageData(id, 0, 0);
    if (it.nit > 0) {
      var bl = borrado(c, 2.2), id2 = x.getImageData(0, 0, c.width, c.height), e = id2.data, ks = it.nit / 45;
      for (i = 0; i < n; i += 4) for (var k4 = 0; k4 < 3; k4++) e[i + k4] = e[i + k4] + ks * (e[i + k4] - bl[i + k4]);
      x.putImageData(id2, 0, 0);
    }
  }

  /* ---------- a página (prévia e PDF saem daqui) ---------- */
  function dims(it) {   /* largura x altura (px) da mídia já recortada e endireitada */
    var g = fonteGirada(it), q = it.quad, W = g.width, H = g.height;
    var w = Math.max(Math.hypot((q[1][0] - q[0][0]) * W, (q[1][1] - q[0][1]) * H), Math.hypot((q[2][0] - q[3][0]) * W, (q[2][1] - q[3][1]) * H));
    var h = Math.max(Math.hypot((q[3][0] - q[0][0]) * W, (q[3][1] - q[0][1]) * H), Math.hypot((q[2][0] - q[1][0]) * W, (q[2][1] - q[1][1]) * H));
    return [Math.max(1, w), Math.max(1, h)];   /* o corte não muda o tamanho: é máscara */
  }
  function tamanhoPagina(pg) {
    var um = pg.itens.length === 1 ? dims(pg.itens[0]) : null;
    if (cfg.tam === "foto" && um) { var ar = um[0] / um[1]; return ar >= 1 ? [841.89, 841.89 / ar] : [841.89 * ar, 841.89]; }
    return PAG[cfg.tam] || PAG.a4;   /* a folha escolhida não muda: a mídia é que se ajusta dentro dela */
  }
  function celulas(n, W, H) {   /* onde cada mídia fica na página */
    if (n <= 1) return [[0, 0, W, H]];
    var cols, rows; if (n === 2) { if (W > H) { cols = 2; rows = 1; } else { cols = 1; rows = 2; } } else if (n <= 4) { cols = 2; rows = 2; } else if (n <= 6) { cols = 2; rows = 3; } else { cols = 3; rows = Math.ceil(n / 3); }
    var gap = Math.min(W, H) * .025, cw = (W - gap * (cols - 1)) / cols, ch = (H - gap * (rows - 1)) / rows, out = [];
    for (var i = 0; i < n; i++) out.push([(i % cols) * (cw + gap), ((i / cols) | 0) * (ch + gap), cw, ch]);
    return out;
  }
  function lay(it) { if (!it.lay) it.lay = { x: 0, y: 0, z: 1 }; return it.lay; }
  function lugares(pg, W, H, k) {   /* onde cada mídia cai na folha (W×H em pontos × k): área (r) e a imagem (x,y,w,h) — tudo preso à folha */
    var m = (cfg.tam === "foto" ? 0 : MARG[cfg.marg] || 0) * k, cel = celulas(pg.itens.length, W - 2 * m, H - 2 * m);
    return pg.itens.map(function (it, i) {
      var c = cel[i], r = [m + c[0], m + c[1], c[2], c[3]], d = dims(it), L = lay(it);
      var base = cfg.encaixe === "preencher" && pg.itens.length === 1 ? Math.max(r[2] / d[0], r[3] / d[1]) : Math.min(r[2] / d[0], r[3] / d[1]);
      var s = base * L.z, w = d[0] * s, h = d[1] * s, cx = r[0] + r[2] / 2 + L.x * r[2], cy = r[1] + r[3] / 2 + L.y * r[3];
      return { it: it, r: r, x: cx - w / 2, y: cy - h / 2, w: w, h: h, base: base, d: d };
    });
  }
  function geo(L) {   /* centro, giro livre e a área visível (corte) no espaço da mídia */
    var it = L.it, C = corte(it);
    return { cx: L.x + L.w / 2, cy: L.y + L.h / 2, a: (it.ang || 0) * Math.PI / 180, w: L.w, h: L.h,
      x0: -L.w / 2 + L.w * C.e / 100, x1: L.w / 2 - L.w * C.d / 100, y0: -L.h / 2 + L.h * C.c / 100, y1: L.h / 2 - L.h * C.b / 100 };
  }
  function aPag(G, lx, ly) { var c = Math.cos(G.a), s = Math.sin(G.a); return [G.cx + lx * c - ly * s, G.cy + lx * s + ly * c]; }
  function aLocal(G, px, py) { var c = Math.cos(G.a), s = Math.sin(G.a), dx = px - G.cx, dy = py - G.cy; return [dx * c + dy * s, -dx * s + dy * c]; }
  function alcaGiro(G, off, W, H) {   /* círculo de giro: acima da área visível; se sair da folha, embaixo */
    var p = aPag(G, (G.x0 + G.x1) / 2, G.y0 - off), b = aPag(G, (G.x0 + G.x1) / 2, G.y0);
    if (p[0] < 0 || p[1] < 0 || p[0] > W || p[1] > H) { p = aPag(G, (G.x0 + G.x1) / 2, G.y1 + off); b = aPag(G, (G.x0 + G.x1) / 2, G.y1); }
    return { p: p, b: b };
  }
  function alcasCorte(G) {   /* meio de cada lado da área visível */
    var mx = (G.x0 + G.x1) / 2, my = (G.y0 + G.y1) / 2;
    return [["e", aPag(G, G.x0, my)], ["d", aPag(G, G.x1, my)], ["c", aPag(G, mx, G.y0)], ["b", aPag(G, mx, G.y1)]];
  }
  function desenharPagina(pg, longo, sem) {
    var t = tamanhoPagina(pg), k = longo / Math.max(t[0], t[1]), c = canvas(t[0] * k, t[1] * k), x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
    if (!pg.itens.length) return c;
    lugares(pg, c.width, c.height, k).forEach(function (L) {
      var img = recortado(L.it, Math.min(MAXSRC, Math.ceil(Math.max(L.w, L.h) * 1.05)));
      var G = geo(L);
      x.save(); x.beginPath(); x.rect(L.r[0], L.r[1], L.r[2], L.r[3]); x.clip(); x.imageSmoothingQuality = "high";
      x.translate(G.cx, G.cy); x.rotate(G.a); x.beginPath(); x.rect(G.x0, G.y0, G.x1 - G.x0, G.y1 - G.y0); x.clip();
      x.drawImage(img, -L.w / 2, -L.h / 2, L.w, L.h); x.restore();
      if (!sem && ED && ED.pg === pg) {
        x.save(); x.setLineDash([6 * longo / 1000, 5 * longo / 1000]); x.strokeStyle = "rgba(120,130,150,.55)"; x.lineWidth = Math.max(1, longo / 900); x.strokeRect(L.r[0] + .5, L.r[1] + .5, L.r[2] - 1, L.r[3] - 1); x.restore();
        if (ED.it === L.it) {
          var u = ED.px || longo / 700, cs = [aPag(G, G.x0, G.y0), aPag(G, G.x1, G.y0), aPag(G, G.x1, G.y1), aPag(G, G.x0, G.y1)];
          x.save(); x.strokeStyle = "#E8B54A"; x.lineWidth = 2 * u; x.beginPath(); x.moveTo(cs[0][0], cs[0][1]); for (var ci = 1; ci < 4; ci++) x.lineTo(cs[ci][0], cs[ci][1]); x.closePath(); x.stroke();
          alcasCorte(G).forEach(function (h) { var ang = G.a + (h[0] === "e" || h[0] === "d" ? Math.PI / 2 : 0);   /* pílula no meio de cada lado: puxa o corte */
            x.save(); x.translate(h[1][0], h[1][1]); x.rotate(ang); x.beginPath(); if (x.roundRect) x.roundRect(-13 * u, -4.5 * u, 26 * u, 9 * u, 4.5 * u); else x.rect(-13 * u, -4.5 * u, 26 * u, 9 * u);
            x.fillStyle = "#E8B54A"; x.fill(); x.lineWidth = 1.6 * u; x.strokeStyle = "#fff"; x.stroke(); x.restore(); });
          var R = alcaGiro(G, 30 * u, c.width, c.height);   /* círculo de giro: segura e gira */
          x.lineWidth = 1.6 * u; x.beginPath(); x.moveTo(R.b[0], R.b[1]); x.lineTo(R.p[0], R.p[1]); x.stroke();
          x.beginPath(); x.arc(R.p[0], R.p[1], 11 * u, 0, 7); x.fillStyle = "#fff"; x.fill(); x.lineWidth = 2.5 * u; x.stroke();
          x.beginPath(); x.arc(R.p[0], R.p[1], 5.5 * u, -2.4, 1.6); x.lineWidth = 1.8 * u; x.stroke();
          x.restore();
        }
      }
    });
    return c;
  }

  /* ---------- lista de páginas ---------- */
  function seletor(txt, cls, pg) {   /* label com o input por cima: o dedo toca direto no input (iPhone) */
    var l = document.createElement("label"); l.className = cls; l.innerHTML = txt; l.style.position = "relative"; l.style.overflow = "hidden";
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = ACEITA; inp.multiple = true; inp.className = "pf-arq";
    inp.onchange = function () { var fs = [].slice.call(this.files || []); this.value = ""; if (fs.length) adicionarArquivos(fs, pg); };
    l.appendChild(inp); return l;
  }
  function desenharLista() {
    var box = $("fLista"); if (!box) return; box.innerHTML = "";
    paginas.forEach(function (pg, i) {
      var card = document.createElement("div"); card.className = "pf-pg" + (pg.itens.length ? "" : " vazia"); card.dataset.pg = pg.id;
      var topo = document.createElement("div"); topo.className = "pf-pg-topo"; topo.innerHTML = "<b>" + (i + 1) + "</b><span>" + (pg.itens.length ? pg.itens.length + (pg.itens.length > 1 ? " mídias" : " mídia") : "vazia") + "</span>";
      [["↑", "Subir", -1], ["↓", "Descer", 1], ["✕", "Tirar a página", 0]].forEach(function (b) {
        var bt = document.createElement("button"); bt.type = "button"; bt.className = "pf-mini"; bt.textContent = b[0]; bt.title = b[1]; bt.setAttribute("aria-label", b[1] + " (página " + (i + 1) + ")");
        bt.onclick = function (e) { e.stopPropagation(); if (!b[2]) { if (pg.itens.length && !confirm("Tirar a página " + (i + 1) + "?")) return; paginas.splice(i, 1); } else { var j = i + b[2]; if (j < 0 || j >= paginas.length) return; paginas[i] = paginas[j]; paginas[j] = pg; } desenharLista(); };
        topo.appendChild(bt);
      });
      card.appendChild(topo);
      if (pg.itens.length) {
        var vis = document.createElement("button"); vis.type = "button"; vis.className = "pf-folha"; vis.title = "Ajustar a página " + (i + 1);
        var cv = desenharPagina(pg, 420, true); cv.className = "pf-cv"; vis.appendChild(cv);
        var aj = document.createElement("span"); aj.className = "pf-aj"; aj.textContent = "✎ AJUSTAR"; vis.appendChild(aj);
        vis.onclick = function () { abrirEditor(pg, pg.itens[0]); };
        card.appendChild(vis);
        if (pg.itens.some(function (it) { return it.auto; })) { var sel = document.createElement("small"); sel.className = "pf-selo"; sel.textContent = "✦ enquadrada sozinha"; card.appendChild(sel); }
        card.appendChild(seletor("＋ MÍDIA NESTA PÁGINA", "pf-mais pf-acao", pg));
      } else {
        card.appendChild(seletor("<b>＋</b><span>ADICIONAR MÍDIA</span><small>foto ou PDF</small>", "pf-vazia-alvo", pg));
      }
      box.appendChild(card);
    });
    var nova = document.createElement("button"); nova.type = "button"; nova.className = "pf-pg pf-nova"; nova.id = "pfNova";
    nova.innerHTML = "<b>＋</b><span>NOVA PÁGINA</span>"; nova.onclick = function () { novaPagina(); desenharLista(); };
    box.appendChild(nova);
    var com = paginas.filter(function (p) { return p.itens.length; }).length;
    var cont = $("pfConta"); if (cont) cont.textContent = com ? com + (com > 1 ? " páginas" : " página") + " no PDF" : "";
  }

  /* ---------- editor da página ---------- */
  function abrirEditor(pg, it) {
    if (!pg || !pg.itens.length) return;
    if (pg.itens.indexOf(it) < 0) it = pg.itens[0];
    ED = { pg: pg, it: it, vista: "pagina" };   /* 30/11: uma vista só — os cortes ficam nas barras */
    $("pfEd").classList.remove("pf-rec"); lupaEsconder();
    var j = $("pfEd"); j.hidden = false; document.documentElement.classList.add("pf-aberto");
    $("pfEdTit").textContent = "Página " + (paginas.indexOf(pg) + 1);
    var ch = $("pfItens"); ch.innerHTML = "";
    if (pg.itens.length > 1) pg.itens.forEach(function (x, i) {
      var b = document.createElement("button"); b.type = "button"; b.className = "pf-chip" + (x === it ? " on" : ""); b.textContent = "MÍDIA " + (i + 1);
      b.onclick = function () { abrirEditor(pg, x); }; ch.appendChild(b);
    });
    var lug = $("pfMaisEd"); lug.innerHTML = ""; lug.appendChild(seletor("＋ MÍDIA NESTA PÁGINA", "pf-acao pf-mais", pg));
    var tr = $("pfTroca"); tr.innerHTML = ""; var lt = seletor("↺ TROCAR ESTA MÍDIA", "pf-acao", null);
    lt.querySelector("input").multiple = false;
    lt.querySelector("input").onchange = async function () { var f = this.files && this.files[0]; this.value = ""; if (!f) return; try { var novo = (await itensDoArquivo(f))[0]; pg.itens[pg.itens.indexOf(ED.it)] = novo; abrirEditor(pg, novo); desenharLista(); aviso("✓ Mídia trocada", true); } catch (e) { aviso("Não consegui abrir esse arquivo."); } };
    tr.appendChild(lt);
    [].forEach.call(document.querySelectorAll("#pfModos [data-modo]"), function (b) { b.classList.toggle("on", b.dataset.modo === (it.modo || "original")); });
    $("pfAng").value = it.ang || 0; $("pfAngV").textContent = String(it.ang || 0).replace(".", ",") + "°";
    $("pfBri").value = it.bri; $("pfCon").value = it.con; $("pfNit").value = it.nit;
    var Cc = corte(it); [["pfCtE", "e"], ["pfCtD", "d"], ["pfCtC", "c"], ["pfCtB", "b"]].forEach(function (b) { $(b[0]).value = Cc[b[1]]; $(b[0] + "v").textContent = Cc[b[1]] + "%"; });
    [].forEach.call(document.querySelectorAll("#pfVistas [data-vista]"), function (b) { b.classList.toggle("on", b.dataset.vista === ED.vista); });
    $("pfTirar").hidden = pg.itens.length < 2;
    vista();
  }
  function fecharEditor() { ED = null; $("pfEd").hidden = true; document.documentElement.classList.remove("pf-aberto"); desenharLista(); }
  var VC = null;   /* geometria da vista de recorte */
  function vista() {
    if (!ED) return;
    var cv = $("pfVista"), caixa = cv.parentNode; cv.style.width = cv.style.height = "1px";
    var bw = Math.max(200, caixa.clientWidth - 24), bh = Math.max(200, caixa.clientHeight - 24);
    if (ED.vista === "recorte") {
      var PAD = 16, g = fonteGirada(ED.it), k = Math.min((bw - 2 * PAD) / g.width, (bh - 2 * PAD) / g.height), dpr = Math.min(2, window.devicePixelRatio || 1);
      var iw = Math.round(g.width * k * dpr), ih = Math.round(g.height * k * dpr), pd = PAD * dpr;   /* folga em volta: as alças da borda ficam inteiras */
      cv.width = iw + 2 * pd; cv.height = ih + 2 * pd; cv.style.width = g.width * k + 2 * PAD + "px"; cv.style.height = g.height * k + 2 * PAD + "px";
      var x = cv.getContext("2d"); x.drawImage(g, pd, pd, iw, ih);
      VC = { k: k, pad: PAD };
      if (ED.marca) { desenharMarca(x, pd, iw, ih, dpr); VC.marca = true; }
      else {
      var q = ED.it.quad.map(function (p) { return [pd + p[0] * iw, pd + p[1] * ih]; });
      x.save(); x.fillStyle = "rgba(6,8,13,.55)"; x.beginPath(); x.rect(pd, pd, iw, ih); x.moveTo(q[0][0], q[0][1]); for (var i = 1; i < 4; i++) x.lineTo(q[i][0], q[i][1]); x.closePath(); x.fill("evenodd"); x.restore();
      x.strokeStyle = "#E8B54A"; x.lineWidth = 2 * dpr; x.beginPath(); x.moveTo(q[0][0], q[0][1]); for (i = 1; i < 4; i++) x.lineTo(q[i][0], q[i][1]); x.closePath(); x.stroke();
      q.forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 9 * dpr, 0, 7); x.fillStyle = "#fff"; x.fill(); x.lineWidth = 3 * dpr; x.strokeStyle = "#E8B54A"; x.stroke(); });
      [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(function (l) {   /* alça no meio de cada lado: corta só aquela borda */
        var a = q[l[0]], b = q[l[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        x.save(); x.translate(mx, my); x.rotate(ang); x.beginPath(); if (x.roundRect) x.roundRect(-14 * dpr, -5 * dpr, 28 * dpr, 10 * dpr, 5 * dpr); else x.rect(-14 * dpr, -5 * dpr, 28 * dpr, 10 * dpr);
        x.fillStyle = "#E8B54A"; x.fill(); x.lineWidth = 2 * dpr; x.strokeStyle = "#fff"; x.stroke(); x.restore(); });
      }
    } else {
      var lg = Math.min(1600, Math.max(bw, bh) * Math.min(2, window.devicePixelRatio || 1)), tp = tamanhoPagina(ED.pg), mt = Math.max(tp[0], tp[1]);
      ED.px = 1 / Math.min(bw / (tp[0] * lg / mt), bh / (tp[1] * lg / mt));   /* px do desenho por px da tela: alças com o mesmo tamanho em qualquer tela */
      var pcv = desenharPagina(ED.pg, lg);
      var kk = Math.min(bw / pcv.width, bh / pcv.height);
      cv.width = pcv.width; cv.height = pcv.height; cv.style.width = pcv.width * kk + "px"; cv.style.height = pcv.height * kk + "px";
      cv.getContext("2d").drawImage(pcv, 0, 0); VC = null;
    }
    if (ED.vista === "recorte") lupaDesenhar();
    $("pfDica").textContent = ED.vista === "recorte" ? "" : ((ED.it.auto ? "✦ Folha achada e endireitada. " : "") + "Arraste a mídia na folha; rodinha ou dois dedos dão zoom. Segure o ◯ para girar; as pílulas cortam.");
    var Lz = lay(ED.it); if ($("pfZoom")) { $("pfZoom").value = Math.round(Lz.z * 100); $("pfZoomV").textContent = Math.round(Lz.z * 100) + "%"; }
  }
  /* ---------- 06/12: RECORTE LIVRE (dono) — marcar os 4 cantos como a caneta da Adobe, com lupa ao lado ---------- */
  var NOMES_PT = ["1º", "2º", "3º", "4º"];
  function desenharMarca(x, pd, iw, ih, dpr) {   /* pontos já marcados, linhas e a linha "elástica" até o dedo/mouse */
    var m = ED.marca, c = ED.cur, P = function (p) { return [pd + p[0] * iw, pd + p[1] * ih]; };
    x.save(); x.fillStyle = "rgba(6,8,13,.28)"; x.fillRect(pd, pd, iw, ih); x.restore();
    var todos = m.slice(); if (c && m.length < 4) todos.push(c);
    if (todos.length >= 3) {   /* 3 pontos ou mais: o contorno já fecha na ordem certa (nunca cruza, em qualquer ordem de clique) */
      var cx = 0, cy = 0; todos.forEach(function (p) { cx += p[0] / todos.length; cy += p[1] / todos.length; });
      var ord = todos.slice().sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); }).map(P);
      x.save(); x.fillStyle = "rgba(232,181,74,.16)"; x.beginPath(); ord.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); x.fill();
      x.lineWidth = 2 * dpr; x.strokeStyle = "#E8B54A"; if (c) x.setLineDash([8 * dpr, 6 * dpr]); x.stroke(); x.restore();
    } else if (todos.length === 2) { var a = P(todos[0]), b = P(todos[1]); x.save(); x.lineWidth = 2 * dpr; x.strokeStyle = "#E8B54A"; if (c) x.setLineDash([8 * dpr, 6 * dpr]); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.restore(); }
    m.map(P).forEach(function (p, i) { x.beginPath(); x.arc(p[0], p[1], 9 * dpr, 0, 7); x.fillStyle = "#E8B54A"; x.fill(); x.lineWidth = 2 * dpr; x.strokeStyle = "#fff"; x.stroke();
      x.fillStyle = "#1a1205"; x.font = "800 " + Math.round(10 * dpr) + "px Inter,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i + 1), p[0], p[1] + .5 * dpr); });
    if (c) { var q = P(c); x.save(); x.strokeStyle = "#fff"; x.lineWidth = 1.5 * dpr; x.beginPath(); x.arc(q[0], q[1], 7 * dpr, 0, 7); x.stroke(); x.restore(); }
  }
  function ordenarCantos(m) {   /* qualquer ordem de clique → TL, TR, BR, BL (a seleção nunca sai "torcida") */
    var cx = (m[0][0] + m[1][0] + m[2][0] + m[3][0]) / 4, cy = (m[0][1] + m[1][1] + m[2][1] + m[3][1]) / 4;
    var q = m.slice().sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); });   /* sentido horário na tela */
    var k = 0; q.forEach(function (p, i) { if (p[0] + p[1] < q[k][0] + q[k][1]) k = i; });
    return q.slice(k).concat(q.slice(0, k));
  }
  function areaQuad(q) { var a = 0; for (var i = 0; i < 4; i++) { var j = (i + 1) % 4; a += q[i][0] * q[j][1] - q[j][0] * q[i][1]; } return Math.abs(a) / 2; }
  function concluirMarca() {
    var q = ordenarCantos(ED.marca);
    if (areaQuad(q) < .004) { aviso("Os pontos ficaram muito juntos — marque de novo."); ED.marca = []; ED.cur = null; recBarra(); vista(); return; }
    var it = ED.it; it.quad = q.map(function (p) { return [Math.round(p[0] * 10000) / 10000, Math.round(p[1] * 10000) / 10000]; });
    it.auto = false; it.ang = 0; it.corte = { e: 0, d: 0, c: 0, b: 0 }; it.lay = { x: 0, y: 0, z: 1 };   /* a seleção manda: página endireitada e enquadrada na folha */
    mudou(it); sairRecorte(); aviso("✓ Página endireitada pela sua seleção", true);
  }
  function irRecorte(marcar) { if (!ED) return; ED.vista = "recorte"; ED.marca = marcar ? [] : null; ED.cur = null; $("pfEd").classList.add("pf-rec"); recBarra(); vista(); }
  function sairRecorte() { if (!ED) return; ED.marca = null; ED.cur = null; $("pfEd").classList.remove("pf-rec"); lupaEsconder(); abrirEditor(ED.pg, ED.it); }
  function recBarra() {
    var b = $("pfRecBar"); if (!b) return; var m = ED && ED.marca;
    b.querySelector(".pf-rec-txt").textContent = m ? (m.length < 4 ? "Toque no " + NOMES_PT[m.length] + " canto da página" + (m.length ? " (" + m.length + " de 4)" : "") : "") : "Arraste os cantos ou as pílulas para ajustar";
    $("pfRecDesf").hidden = !m || !m.length;
  }
  function lupaEsconder() { var l = $("pfLupa"); if (l) l.hidden = true; }
  function lupaDesenhar() {   /* tela menor ao lado com zoom onde está o mouse ou o dedo */
    var l = $("pfLupa"); if (!l) return; var c = ED && ED.vista === "recorte" && (ED.cur || (ED.lupa && ED.lupa.p));
    if (!c || !VC) { l.hidden = true; return; }
    var g = fonteGirada(ED.it), S = l.clientWidth || 160, dpr = Math.min(2, window.devicePixelRatio || 1), Z = 4, s = VC.k * Z;
    if (l.width !== Math.round(S * dpr)) { l.width = l.height = Math.round(S * dpr); }
    var x = l.getContext("2d"), X = c[0] * g.width, Y = c[1] * g.height, w = S / s;   /* largura da área mostrada, em px da foto */
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = "#0B1222"; x.fillRect(0, 0, S, S); x.imageSmoothingQuality = "high";
    x.drawImage(g, X - w / 2, Y - w / 2, w, w, 0, 0, S, S);
    var T = function (p) { return [(p[0] * g.width - X) * s + S / 2, (p[1] * g.height - Y) * s + S / 2]; };
    var pts = ED.marca ? ED.marca : ED.it.quad;
    x.strokeStyle = "#E8B54A"; x.lineWidth = 2; x.beginPath(); pts.map(T).forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); if (!ED.marca) x.closePath(); x.stroke();
    pts.map(T).forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 5, 0, 7); x.fillStyle = "#E8B54A"; x.fill(); });
    x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 1; x.beginPath(); x.moveTo(S / 2, S / 2 - 14); x.lineTo(S / 2, S / 2 - 4); x.moveTo(S / 2, S / 2 + 4); x.lineTo(S / 2, S / 2 + 14); x.moveTo(S / 2 - 14, S / 2); x.lineTo(S / 2 - 4, S / 2); x.moveTo(S / 2 + 4, S / 2); x.lineTo(S / 2 + 14, S / 2); x.stroke();
    x.strokeStyle = "rgba(0,0,0,.6)"; x.beginPath(); x.arc(S / 2, S / 2, 2.5, 0, 7); x.stroke();
    var esq = c[0] < .45 && c[1] < .45; l.classList.toggle("dir", esq); l.hidden = false;   /* foge do dedo: se o ponto está no canto de cima à esquerda, a lupa vai para a direita */
  }
  var arr = null, toques = {}, pinca = null, rafV = 0;
  function redesenhar() { if (rafV) return; rafV = requestAnimationFrame(function () { rafV = 0; vista(); }); }
  function pontoVista(e) {
    var r = $("pfVista").getBoundingClientRect(), pd = VC && VC.pad || 0, w = r.width - 2 * pd, h = r.height - 2 * pd;
    return [(e.clientX - r.left - pd) / w, (e.clientY - r.top - pd) / h, { width: w, height: h }];
  }
  function poeAngulo(g, passo) {   /* giro livre: encaixa em 0/90/180/270 a ±4°; Shift = de 15 em 15 */
    if (!ED) return; g = ((g % 360) + 540) % 360 - 180;
    if (passo) g = Math.round(g / 15) * 15; else { var r = Math.round(g / 90) * 90; if (Math.abs(g - r) <= 4) g = r; }
    g = Math.round((g === -180 ? 180 : g) * 10) / 10; ED.it.ang = g;
    if ($("pfAng")) { $("pfAng").value = g; $("pfAngV").textContent = String(g).replace(".", ",") + "°"; }
  }
  function zoomItem(it, z) { var L = lay(it); L.z = Math.max(.2, Math.min(5, z)); }
  function limitar(L) { L.x = Math.max(-1.5, Math.min(1.5, L.x)); L.y = Math.max(-1.5, Math.min(1.5, L.y)); }
  function noPapel(e) { var p = pontoVista(e), t = tamanhoPagina(ED.pg); return [p[0] * t[0], p[1] * t[1]]; }
  function ligarVista() {
    var cv = $("pfVista");
    cv.style.touchAction = "none";
    cv.addEventListener("pointerdown", function (e) {
      if (!ED) return;
      if (ED.vista !== "recorte") {
        toques[e.pointerId] = [e.clientX, e.clientY];
        var ids = Object.keys(toques);
        if (ids.length === 2) { var a = toques[ids[0]], b = toques[ids[1]]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: lay(ED.it).z, a: Math.atan2(b[1] - a[1], b[0] - a[0]), ang: ED.it.ang || 0 }; arr = null; return; }
        var P = noPapel(e), t = tamanhoPagina(ED.pg), Ls = lugares(ED.pg, t[0], t[1], 1);
        var Le = Ls.filter(function (L) { return L.it === ED.it; })[0], esc = pontoVista(e)[2].width / t[0];   /* px da tela por ponto da folha */
        if (Le) {
          var G = geo(Le), R = alcaGiro(G, 30 / esc, t[0], t[1]);
          if (Math.hypot(P[0] - R.p[0], P[1] - R.p[1]) * esc <= 24) { arr = { modo: "girar", G: G, a0: Math.atan2(P[1] - G.cy, P[0] - G.cx), ang: ED.it.ang || 0 }; try { cv.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); return; }
          var hc = alcasCorte(G).filter(function (h) { return Math.hypot(P[0] - h[1][0], P[1] - h[1][1]) * esc <= 20; })[0];
          if (hc) { arr = { modo: "corte", lado: hc[0], G: G }; try { cv.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); return; }
        }
        var alvo = Ls.filter(function (L) { return P[0] >= L.r[0] && P[0] <= L.r[0] + L.r[2] && P[1] >= L.r[1] && P[1] <= L.r[1] + L.r[3]; })[0];
        if (!alvo) return;
        if (alvo.it !== ED.it) { abrirEditor(ED.pg, alvo.it); }
        var L0 = lay(alvo.it); arr = { modo: "mover", p: P, x: L0.x, y: L0.y, r: alvo.r };
        try { cv.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); return;
      }
      if (ED.marca) { var pm = pontoVista(e); ED.cur = [Math.max(0, Math.min(1, pm[0])), Math.max(0, Math.min(1, pm[1]))]; arr = { marca: true }; try { cv.setPointerCapture(e.pointerId); } catch (er) { } e.preventDefault(); vista(); return; }
      var p = pontoVista(e), r = p[2], melhor = -1, dist = 1e9, q = ED.it.quad;
      q.forEach(function (c, i) { var d = Math.hypot((c[0] - p[0]) * r.width, (c[1] - p[1]) * r.height); if (d < dist) { dist = d; melhor = i; } });
      var lado = -1, dl = 1e9;
      [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(function (l, i) { var mx = (q[l[0]][0] + q[l[1]][0]) / 2, my = (q[l[0]][1] + q[l[1]][1]) / 2, d = Math.hypot((mx - p[0]) * r.width, (my - p[1]) * r.height); if (d < dl) { dl = d; lado = i; } });
      if (dl < dist && dl < 40) arr = { lado: lado, p: [p[0], p[1]], q: q.map(function (c) { return c.slice(); }) };
      else if (dist <= 44) arr = { i: melhor };
      else return;
      cv.setPointerCapture(e.pointerId); e.preventDefault();
    });
    cv.addEventListener("pointermove", function (e) {
      if (!ED) return;
      if (ED.vista !== "recorte") {
        if (toques[e.pointerId]) toques[e.pointerId] = [e.clientX, e.clientY];
        if (pinca) { var ids = Object.keys(toques); if (ids.length < 2) return; var a = toques[ids[0]], b = toques[ids[1]]; zoomItem(ED.it, pinca.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinca.d);
          poeAngulo(pinca.ang + (Math.atan2(b[1] - a[1], b[0] - a[0]) - pinca.a) * 180 / Math.PI, false); redesenhar(); return; }
        if (arr && arr.modo === "girar") { var Pg = noPapel(e); poeAngulo(arr.ang + (Math.atan2(Pg[1] - arr.G.cy, Pg[0] - arr.G.cx) - arr.a0) * 180 / Math.PI, e.shiftKey); redesenhar(); return; }
        if (arr && arr.modo === "corte") {   /* a mídia fica parada: só a borda escolhida anda */
          var Pc = noPapel(e), lc = aLocal(arr.G, Pc[0], Pc[1]), Cc = corte(ED.it), w2 = arr.G.w, h2 = arr.G.h, op = { e: "d", d: "e", c: "b", b: "c" }[arr.lado];
          var v = arr.lado === "e" ? (lc[0] + w2 / 2) / w2 : arr.lado === "d" ? (w2 / 2 - lc[0]) / w2 : arr.lado === "c" ? (lc[1] + h2 / 2) / h2 : (h2 / 2 - lc[1]) / h2;
          Cc[arr.lado] = Math.max(0, Math.min(45, 90 - Cc[op], Math.round(v * 100)));
          var sl = $({ e: "pfCtE", d: "pfCtD", c: "pfCtC", b: "pfCtB" }[arr.lado]); sl.value = Cc[arr.lado]; $(sl.id + "v").textContent = Cc[arr.lado] + "%";
          redesenhar(); return;
        }
        if (!arr || arr.modo !== "mover") return;
        var P = noPapel(e), L = lay(ED.it); L.x = arr.x + (P[0] - arr.p[0]) / arr.r[2]; L.y = arr.y + (P[1] - arr.p[1]) / arr.r[3];
        if (Math.abs(L.x) < .015) L.x = 0; if (Math.abs(L.y) < .015) L.y = 0;   /* encaixa no centro */
        limitar(L); redesenhar(); return;
      }
      var cl = function (v) { return Math.max(0, Math.min(1, v)); };
      if (ED.marca) { if (!arr && e.pointerType !== "mouse") return; var pm = pontoVista(e); ED.cur = [cl(pm[0]), cl(pm[1])]; redesenhar(); return; }   /* mouse: a lupa e a linha seguem sem clicar */
      if (!arr) { if (e.pointerType === "mouse") { var ph = pontoVista(e); ED.lupa = { p: [cl(ph[0]), cl(ph[1])] }; lupaDesenhar(); } return; }
      var p = pontoVista(e);
      if (arr.lado != null) {   /* corta a borda: move os 2 cantos daquele lado na direção de dentro/fora */
        var l = [[0, 1], [1, 2], [2, 3], [3, 0]][arr.lado], A = arr.q[l[0]], B = arr.q[l[1]], ex = B[0] - A[0], ey = B[1] - A[1], n = Math.hypot(ex, ey) || 1, nx = -ey / n, ny = ex / n;
        var dd = (p[0] - arr.p[0]) * nx + (p[1] - arr.p[1]) * ny;
        ED.it.quad[l[0]] = [cl(A[0] + nx * dd), cl(A[1] + ny * dd)]; ED.it.quad[l[1]] = [cl(B[0] + nx * dd), cl(B[1] + ny * dd)];
      } else ED.it.quad[arr.i] = [cl(p[0]), cl(p[1])];
      ED.lupa = { p: arr.lado != null ? [cl(p[0]), cl(p[1])] : ED.it.quad[arr.i].slice() };
      ED.it.auto = false; vista();
    });
    ["pointerup", "pointercancel"].forEach(function (t) { cv.addEventListener(t, function (e) {
      delete toques[e.pointerId]; if (Object.keys(toques).length < 2) pinca = null;
      if (arr && arr.marca) { arr = null; if (!ED || !ED.marca || t === "pointercancel") return; var pm = pontoVista(e), cl2 = function (v) { return Math.max(0, Math.min(1, v)); };
        ED.marca.push([cl2(pm[0]), cl2(pm[1])]); ED.cur = e.pointerType === "mouse" ? ED.marca[ED.marca.length - 1].slice() : null; if (e.pointerType !== "mouse") lupaEsconder();
        if (ED.marca.length >= 4) { concluirMarca(); return; } recBarra(); vista(); return; }
      if (!arr) return; var eraCorte = !arr.modo; arr = null; if (ED && eraCorte) mudou(ED.it); if (ED && ED.vista === "recorte" && e.pointerType !== "mouse") { ED.lupa = null; lupaEsconder(); } if (ED) vista(); }); });
    cv.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && ED && ED.vista === "recorte" && !arr) { ED.lupa = null; if (ED.marca) { ED.cur = null; vista(); } lupaEsconder(); } });
    cv.addEventListener("wheel", function (e) { if (!ED || ED.vista === "recorte") return; e.preventDefault(); zoomItem(ED.it, lay(ED.it).z * Math.exp(-e.deltaY * .0015)); redesenhar(); }, { passive: false });
  }

  /* ---------- montar ---------- */
  function montar() {
    var sec = document.querySelector('[data-painel="fotos"]'); if (!sec) return;
    sec.innerHTML =
      '<label class="tf-soltar pf-solta" id="pfSolta"><b>＋ Adicionar fotos ou PDF</b> (documentos, recibos, comprovantes)<br>ou arraste para cá — cada uma vira uma página que já aparece abaixo</label>' +
      '<div class="tf-grade pf-cfg">' +
        '<label class="tf-campo"><span>Tamanho da página</span><select id="fTam"><option value="a4">A4 em pé</option><option value="a4p">A4 deitada</option><option value="carta">Carta em pé</option><option value="cartap">Carta deitada</option><option value="foto">Do tamanho da foto</option></select></label>' +
        '<label class="tf-campo"><span>Margem</span><select id="pfMarg"><option value="sem">Sem margem</option><option value="peq">Pequena</option><option value="normal">Normal</option></select></label>' +
        '<label class="tf-campo"><span>Encaixe</span><select id="pfEnc"><option value="inteira">Mídia inteira na página</option><option value="preencher">Preencher a página</option></select></label>' +
        '<label class="tf-campo"><span>Melhorar o texto (todas)</span><select id="pfTodos"><option value="">— escolher —</option>' + MODOS.map(function (m) { return '<option value="' + m[0] + '">' + m[1].charAt(0) + m[1].slice(1).toLowerCase() + '</option>'; }).join("") + '</select></label>' +
      '</div>' +
      '<label class="pf-check"><input type="checkbox" id="pfAuto"> Achar a folha e endireitar sozinho ao adicionar</label>' +
      '<div class="pf-paginas" id="fLista"></div>' +
      '<div class="tf-acoes"><button class="bw-btn bw-btn--primario" id="fGo" type="button">GERAR PDF</button><span class="pf-conta" id="pfConta"></span></div>';
    $("pfSolta").appendChild((function () { var i = document.createElement("input"); i.type = "file"; i.id = "fArq"; i.accept = ACEITA; i.multiple = true; i.className = "pf-arq"; i.onchange = function () { var fs = [].slice.call(this.files || []); this.value = ""; if (fs.length) adicionarArquivos(fs, null); }; return i; })());
    var z = $("pfSolta");
    ["dragenter", "dragover"].forEach(function (t) { z.addEventListener(t, function (e) { e.preventDefault(); z.classList.add("sobre"); }); });
    ["dragleave", "drop"].forEach(function (t) { z.addEventListener(t, function (e) { e.preventDefault(); z.classList.remove("sobre"); }); });
    z.addEventListener("drop", function (e) { var fs = [].slice.call(e.dataTransfer.files || []); if (fs.length) adicionarArquivos(fs, null); });
    $("fTam").value = cfg.tam; $("pfMarg").value = cfg.marg; $("pfEnc").value = cfg.encaixe; $("pfAuto").checked = cfg.auto;
    $("fTam").onchange = function () { cfg.tam = this.value; gravarCfg(); desenharLista(); };
    $("pfMarg").onchange = function () { cfg.marg = this.value; gravarCfg(); desenharLista(); };
    $("pfEnc").onchange = function () { cfg.encaixe = this.value; gravarCfg(); desenharLista(); };
    $("pfAuto").onchange = function () { cfg.auto = this.checked; gravarCfg(); };
    $("pfTodos").onchange = function () { var m = this.value; if (!m) return; paginas.forEach(function (p) { p.itens.forEach(function (it) { it.modo = m; mudou(it); }); }); this.value = ""; desenharLista(); aviso("✓ Todas as páginas: " + m.replace("doc", "documento").replace("pb", "preto e branco"), true); };
    $("fGo").onclick = gerar;

    var ed = document.createElement("div"); ed.className = "pf-ed"; ed.id = "pfEd"; ed.hidden = true;
    ed.innerHTML =
      '<div class="pf-ed-caixa" role="dialog" aria-label="Ajustar a página">' +
        '<div class="pf-ed-topo"><b id="pfEdTit">Página</b><span class="pf-vistas"></span><button type="button" class="pf-x" id="pfFechar" aria-label="Fechar">✕</button></div>' +
        '<div class="pf-ed-corpo"><div class="pf-ed-vista"><canvas id="pfVista"></canvas><canvas id="pfLupa" class="pf-lupa" hidden aria-hidden="true"></canvas>' +
          '<div class="pf-recbar" id="pfRecBar"><span class="pf-rec-txt"></span><button type="button" class="pf-acao" id="pfRecDesf">↶ DESFAZER PONTO</button><button type="button" class="pf-acao" id="pfRecCanc">✕ SAIR</button></div></div>' +
        '<div class="pf-ed-lado">' +
          '<div class="pf-itens" id="pfItens"></div>' +
          '<p class="pf-dica" id="pfDica"></p>' +
          '<h4>RECORTE E POSIÇÃO</h4><div class="pf-linha">' +
            '<button type="button" class="pf-acao pf-rec-bt" id="pfRecLivre">✎ RECORTE LIVRE · MARCAR OS 4 CANTOS</button><button type="button" class="pf-acao" id="pfRecAjust">⌖ AJUSTAR OS CANTOS</button>' +
            '<button type="button" class="pf-acao" id="pfAchar">✦ ENQUADRAR SOZINHO</button><button type="button" class="pf-acao" id="pfInteira">⤢ MÍDIA INTEIRA</button>' +
            '<button type="button" class="pf-acao" id="pfGirE" aria-label="Girar para a esquerda">⟲ 90°</button><button type="button" class="pf-acao" id="pfGirD" aria-label="Girar para a direita">⟳ 90°</button><button type="button" class="pf-acao" id="pfAng0" aria-label="Sem giro livre">↺ 0°</button></div>' +
          '<label class="pf-barra"><span>⟳ Girar livre</span><input type="range" id="pfAng" min="-180" max="180" step="0.5" value="0"><b class="pf-zv" id="pfAngV">0°</b></label>' +
          '<h4>CORTAR AS BORDAS</h4>' +
          '<label class="pf-barra"><span>⇥ Esquerda</span><input type="range" id="pfCtE" min="0" max="45" value="0"><b class="pf-zv" id="pfCtEv">0%</b></label>' +
          '<label class="pf-barra"><span>⇤ Direita</span><input type="range" id="pfCtD" min="0" max="45" value="0"><b class="pf-zv" id="pfCtDv">0%</b></label>' +
          '<label class="pf-barra"><span>⤓ Em cima</span><input type="range" id="pfCtC" min="0" max="45" value="0"><b class="pf-zv" id="pfCtCv">0%</b></label>' +
          '<label class="pf-barra"><span>⤒ Embaixo</span><input type="range" id="pfCtB" min="0" max="45" value="0"><b class="pf-zv" id="pfCtBv">0%</b></label>' +
          '<div class="pf-linha"><button type="button" class="pf-acao" id="pfSemCorte">↺ SEM CORTE</button></div>' +
          '<h4>NA FOLHA (TAMANHO E LUGAR)</h4>' +
          '<label class="pf-barra"><span>Zoom</span><input type="range" id="pfZoom" min="20" max="400" value="100"><b id="pfZoomV" class="pf-zv">100%</b></label>' +
          '<div class="pf-linha"><button type="button" class="pf-acao" id="pfEncx">⊡ CABER NA FOLHA</button><button type="button" class="pf-acao" id="pfPreen">▣ PREENCHER A FOLHA</button><button type="button" class="pf-acao" id="pfCentro">⊕ CENTRALIZAR</button></div>' +
          '<h4>MELHORAR O TEXTO</h4><div class="pf-linha" id="pfModos">' + MODOS.map(function (m) { return '<button type="button" class="pf-chip" data-modo="' + m[0] + '">' + m[1] + '</button>'; }).join("") + '</div>' +
          '<label class="pf-barra"><span>Brilho</span><input type="range" id="pfBri" min="-50" max="50" value="0"></label>' +
          '<label class="pf-barra"><span>Contraste</span><input type="range" id="pfCon" min="-50" max="60" value="0"></label>' +
          '<label class="pf-barra"><span>Nitidez</span><input type="range" id="pfNit" min="0" max="100" value="0"></label>' +
          '<div class="pf-linha"><button type="button" class="pf-acao" id="pfTodas">⇉ USAR EM TODAS AS PÁGINAS</button></div>' +
          '<h4>MÍDIA</h4><div class="pf-linha"><span id="pfMaisEd"></span><span id="pfTroca"></span><button type="button" class="pf-acao perigo" id="pfTirar">✕ TIRAR DA PÁGINA</button></div>' +
          '<div class="pf-linha pf-fim"><button type="button" class="bw-btn bw-btn--primario" id="pfPronto">✓ PRONTO</button></div>' +
        '</div></div></div>';
    document.body.appendChild(ed);
    ed.addEventListener("click", function (e) { if (e.target === ed) fecharEditor(); });
    $("pfFechar").onclick = fecharEditor; $("pfPronto").onclick = fecharEditor;
    document.addEventListener("keydown", function (e) { if (!ED) return;
      if (ED.vista === "recorte" && ED.marca && ED.marca.length && (e.key === "Backspace" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z"))) { e.preventDefault(); ED.marca.pop(); recBarra(); vista(); return; }
      if (e.key === "Escape") { if (ED.vista === "recorte") sairRecorte(); else fecharEditor(); } });
    $("pfRecLivre").onclick = function () { irRecorte(true); };
    $("pfRecAjust").onclick = function () { irRecorte(false); };
    $("pfRecDesf").onclick = function () { if (ED && ED.marca && ED.marca.length) { ED.marca.pop(); recBarra(); vista(); } };
    $("pfRecCanc").onclick = sairRecorte;
    var tCt = null, CT = [["pfCtE", "e"], ["pfCtD", "d"], ["pfCtC", "c"], ["pfCtB", "b"]];
    CT.forEach(function (b) {
      $(b[0]).oninput = function () { if (!ED) return; var C = corte(ED.it), oposto = { e: "d", d: "e", c: "b", b: "c" }[b[1]];
        C[b[1]] = Math.min(+this.value, 90 - C[oposto]); this.value = C[b[1]]; $(b[0] + "v").textContent = C[b[1]] + "%";
        /* corte = máscara: nada para refazer, só redesenhar */
        clearTimeout(tCt); tCt = setTimeout(vista, 30); };
      $(b[0]).addEventListener("dblclick", function () { this.value = 0; this.oninput(); });
    });
    $("pfSemCorte").onclick = function () { if (!ED) return; ED.it.corte = { e: 0, d: 0, c: 0, b: 0 }; abrirEditor(ED.pg, ED.it); };
    [].forEach.call(ed.querySelectorAll("[data-modo]"), function (b) { b.onclick = function () { if (!ED) return; ED.it.modo = b.dataset.modo; mudou(ED.it); abrirEditor(ED.pg, ED.it); }; });
    $("pfAchar").onclick = function () { if (!ED) return; var q = detectar(ED.it); if (!q) { aviso("Não achei a borda da folha — use os cortes das bordas."); } else { ED.it.quad = q; ED.it.auto = true; mudou(ED.it); aviso("✓ Folha enquadrada", true); } abrirEditor(ED.pg, ED.it); };
    $("pfInteira").onclick = function () { if (!ED) return; ED.it.quad = [[0, 0], [1, 0], [1, 1], [0, 1]]; ED.it.auto = false; mudou(ED.it); abrirEditor(ED.pg, ED.it); };
    $("pfZoom").oninput = function () { if (!ED) return; if (ED.vista === "recorte") { ED.vista = "pagina"; abrirEditor(ED.pg, ED.it); } zoomItem(ED.it, this.value / 100); redesenhar(); };
    $("pfZoom").addEventListener("dblclick", function () { this.value = 100; this.oninput(); });
    function irPagina() { if (ED.vista === "recorte") ED.vista = "pagina"; }
    $("pfEncx").onclick = function () { if (!ED) return; irPagina(); ED.it.lay = { x: 0, y: 0, z: 1 }; abrirEditor(ED.pg, ED.it); };
    $("pfPreen").onclick = function () { if (!ED) return; irPagina(); var t = tamanhoPagina(ED.pg), L = lugares(ED.pg, t[0], t[1], 1).filter(function (x) { return x.it === ED.it; })[0];
      ED.it.lay = { x: 0, y: 0, z: Math.max(L.r[2] / L.d[0], L.r[3] / L.d[1]) / L.base }; abrirEditor(ED.pg, ED.it); };
    $("pfCentro").onclick = function () { if (!ED) return; irPagina(); var L = lay(ED.it); L.x = 0; L.y = 0; abrirEditor(ED.pg, ED.it); };
    $("pfAng").oninput = function () { if (!ED) return; poeAngulo(+this.value, false); redesenhar(); };
    $("pfAng").addEventListener("dblclick", function () { this.value = 0; this.oninput(); });
    $("pfAng0").onclick = function () { if (!ED) return; poeAngulo(0, false); vista(); };
    $("pfGirE").onclick = function () { if (ED) { girar(ED.it, -1); abrirEditor(ED.pg, ED.it); } };
    $("pfGirD").onclick = function () { if (ED) { girar(ED.it, 1); abrirEditor(ED.pg, ED.it); } };
    var tBar = null;
    [["pfBri", "bri"], ["pfCon", "con"], ["pfNit", "nit"]].forEach(function (b) { $(b[0]).oninput = function () { if (!ED) return; ED.it[b[1]] = +this.value; mudou(ED.it); clearTimeout(tBar); tBar = setTimeout(vista, 60); };
      $(b[0]).addEventListener("dblclick", function () { this.value = 0; this.oninput(); }); });
    $("pfTodas").onclick = function () { if (!ED) return; var it = ED.it, n = 0; paginas.forEach(function (p) { p.itens.forEach(function (x) { if (x !== it) { x.modo = it.modo; x.bri = it.bri; x.con = it.con; x.nit = it.nit; mudou(x); n++; } }); }); aviso("✓ Ajuste usado em " + (n + 1) + " mídia(s)", true); };
    $("pfTirar").onclick = function () { if (!ED) return; var pg = ED.pg; pg.itens.splice(pg.itens.indexOf(ED.it), 1); if (pg.itens.length) abrirEditor(pg, pg.itens[0]); else fecharEditor(); desenharLista(); };
    ligarVista();
    window.addEventListener("resize", function () { if (ED) vista(); });
    novaPagina(); desenharLista();
  }

  async function gerar() {
    var com = paginas.filter(function (p) { return p.itens.length; });
    if (!com.length) { aviso("Adicione pelo menos uma foto."); return; }
    var bt = $("fGo"); bt.disabled = true;
    try {
      var P = await F.lib(), d = await P.PDFDocument.create();
      for (var i = 0; i < com.length; i++) {
        aviso("⏳ Montando a página " + (i + 1) + " de " + com.length + "…");
        await new Promise(function (r) { setTimeout(r, 0); });
        var t = tamanhoPagina(com[i]), c = desenharPagina(com[i], SAIDA, true);
        var b = await new Promise(function (ok) { c.toBlob(ok, "image/jpeg", .9); }), img = await d.embedJpg(await b.arrayBuffer());
        d.addPage([t[0], t[1]]).drawImage(img, { x: 0, y: 0, width: t[0], height: t[1] });
      }
      var bytes = await d.save(); window.__pdfFotosUltimo = bytes;
      F.baixar(bytes, "documento-" + (F.hoje ? F.hoje() : "") + ".pdf"); aviso("✓ PDF com " + com.length + (com.length > 1 ? " páginas" : " página") + " baixado", true);
    } catch (e) { aviso("Não deu para gerar o PDF: " + e.message); }
    bt.disabled = false;
  }

  function alcasTela() {   /* para os testes: onde ficam o círculo de giro e as pílulas, em fração da prévia */
    if (!ED) return null; var t = tamanhoPagina(ED.pg), L = lugares(ED.pg, t[0], t[1], 1).filter(function (x) { return x.it === ED.it; })[0];
    var esc = $("pfVista").getBoundingClientRect().width / t[0], G = geo(L), R = alcaGiro(G, 30 / esc, t[0], t[1]), f = function (p) { return [p[0] / t[0], p[1] / t[1]]; };
    var o = { giro: f(R.p), centro: f([G.cx, G.cy]) }; alcasCorte(G).forEach(function (h) { o[h[0]] = f(h[1]); }); return o;
  }
  window.BWPdfFotos = { paginas: function () { return paginas; }, adicionar: adicionarArquivos, abrirEditor: abrirEditor, detectar: detectar, desenharPagina: desenharPagina, gerar: gerar, cfg: cfg, alcas: alcasTela, ordenarCantos: ordenarCantos, recorte: function (m) { irRecorte(m !== false); }, ed: function () { return ED; }, novaPagina: function () { var p = novaPagina(); desenharLista(); return p; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
