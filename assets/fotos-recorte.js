/* BW FOTOS — MÁSCARA (modelo do editor de vídeo) e RECORTE POR COR (22/12/2026, dono: "coloque o sistema de máscara do vídeo nele e um recorte
   por cor, como o chroma-key"). Só conta de pixel, NO APARELHO: este arquivo não fala com a internet nem com a conta.
   MÁSCARA: m = {forma, cx, cy, w, h (% do quadro), rot (°), raio, borda (0–100), inv, modo: so|esconder|desfocar, forca, pts (mão livre, 0–1 na caixa)}
     trilha(m, a, b) → desenho em texto SVG (o mesmo para a máscara e para o contorno na tela) · mascara(m, w, h) → canvas · borrar(c, forca) → canvas
   RECORTE: ck = {cores: ["#rrggbb"…], pts: [[x, y]…] (onde tocou, 0–1), int, suave, limpa, sombra, junto (só o que encosta no toque)}
     cor(fonte, ck) → {j: canvas transparente, img: canvas opaco para receber os ajustes} · sugerir(fonte) → {cor, int} pela borda da foto.
   Diferenças para o chroma do vídeo (bw-chroma.js, limite de 1280 px): tamanho cheio; até 6 cores; branco, preto e cinza também saem (entra o brilho
   na conta quando a cor não tem matiz); limpar a borda só age perto da cor (não descolore o verde de um logo longe do fundo). */
(function () {
  "use strict";
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function tela(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function n2(v) { return Math.round(v * 100) / 100; }
  /* ---------------- MÁSCARA ---------------- */
  function trilha(m, a, b) {
    var f = m.forma || "ret", G = (a + b) * 2 + 9000, p = function (l) { return "M" + l.map(function (q) { return n2(q[0]) + " " + n2(q[1]); }).join("L") + "Z"; }, i, l = [];
    if (f === "elipse") return "M" + n2(-a) + " 0A" + n2(a) + " " + n2(b) + " 0 1 0 " + n2(a) + " 0A" + n2(a) + " " + n2(b) + " 0 1 0 " + n2(-a) + " 0Z";
    if (f === "linha") return p([[-G, -G], [G, -G], [G, 0], [-G, 0]]);
    if (f === "espelho") return p([[-G, -b], [G, -b], [G, b], [-G, b]]);
    if (f === "tri") return p([[0, -b], [a, b], [-a, b]]);
    if (f === "losango") return p([[0, -b], [a, 0], [0, b], [-a, 0]]);
    if (f === "hex") { for (i = 0; i < 6; i++) l.push([Math.cos(Math.PI / 3 * i - Math.PI / 2) * a / 0.8660254, Math.sin(Math.PI / 3 * i - Math.PI / 2) * b]); return p(l); }
    if (f === "estrela") { for (i = 0; i < 10; i++) { var k = i % 2 ? 0.42 : 1, t = Math.PI / 5 * i - Math.PI / 2; l.push([Math.cos(t) * a * k, Math.sin(t) * b * k]); } return p(l); }
    if (f === "coracao") return "M0 " + n2(b) + "C" + [-a * 1.9, -b * 0.25, -a * 0.75, -b * 1.45, 0, -b * 0.45].map(n2).join(" ") + "C" + [a * 0.75, -b * 1.45, a * 1.9, -b * 0.25, 0, b].map(n2).join(" ") + "Z";
    if (f === "livre" && m.pts && m.pts.length > 2) return p(m.pts.map(function (q) { return [-a + q[0] * 2 * a, -b + q[1] * 2 * b]; }));
    var r = Math.min(a, b) * lim(m.raio || 0, 0, 100) / 100; if (r < 0.5) return p([[-a, -b], [a, -b], [a, b], [-a, b]]);
    var c = function (x, y) { return "A" + n2(r) + " " + n2(r) + " 0 0 1 " + n2(x) + " " + n2(y); };
    return "M" + n2(-a + r) + " " + n2(-b) + "H" + n2(a - r) + c(a, -b + r) + "V" + n2(b - r) + c(a - r, b) + "H" + n2(-a + r) + c(-a, b - r) + "V" + n2(-b + r) + c(-a + r, -b) + "Z";
  }
  /* desfoque próprio (3 passadas de caixa ≈ gaussiano): igual no Safari, que não tem ctx.filter. d = canais intercalados. */
  function caixa3(d, w, h, ch, sigma) {
    var r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2)), L = Math.max(w, h), lin = new Float32Array(L);
    for (var vez = 0; vez < 3; vez++) for (var eixo = 0; eixo < 2; eixo++) {
      var n = eixo ? h : w, outros = eixo ? w : h, passo = eixo ? w * ch : ch, salto = eixo ? ch : w * ch, dv = 1 / (2 * r + 1);
      for (var o = 0; o < outros; o++) for (var c = 0; c < ch; c++) { var b = o * salto + c, s = 0, i;
        for (i = 0; i < n; i++) lin[i] = d[b + i * passo];
        for (i = -r; i <= r; i++) s += lin[i < 0 ? 0 : i >= n ? n - 1 : i];
        for (i = 0; i < n; i++) { d[b + i * passo] = s * dv; var e = i + r + 1, q = i - r; s += lin[e >= n ? n - 1 : e] - lin[q < 0 ? 0 : q]; } } }
  }
  function mascara(m, w, h) {
    var bd = m.borda || 0, r = bd / 100 * 0.14 * Math.min(w, h), k = r < 0.5 ? 1 : Math.min(1, Math.max(6 / r, 420 / Math.max(w, h))), rs = r * k, pad = r < 0.5 ? 0 : Math.ceil(rs * 3) + 1;
    var mw = Math.max(2, Math.round(w * k)), mh = Math.max(2, Math.round(h * k)), a = tela(mw + pad * 2, mh + pad * 2), x = a.getContext("2d", {willReadFrequently: pad > 0});
    x.translate(pad + (m.cx == null ? 50 : m.cx) / 100 * mw, pad + (m.cy == null ? 50 : m.cy) / 100 * mh); if (m.rot) x.rotate(m.rot * Math.PI / 180);
    x.fillStyle = "#000"; x.fill(new Path2D(trilha(m, Math.max(0.5, (m.w || 0) / 200 * mw), Math.max(0.5, (m.h || 0) / 200 * mh))));
    if (!pad) return a;
    x.setTransform(1, 0, 0, 1, 0, 0); var im = x.getImageData(0, 0, a.width, a.height), d = im.data, n = a.width * a.height, al = new Float32Array(n), i;
    for (i = 0; i < n; i++) al[i] = d[i * 4 + 3]; caixa3(al, a.width, a.height, 1, rs); for (i = 0; i < n; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0; d[i * 4 + 3] = al[i] + 0.5; }
    x.putImageData(im, 0, 0); var o = tela(w, h), ox = o.getContext("2d"); ox.imageSmoothingQuality = "high"; ox.drawImage(a, pad, pad, mw, mh, 0, 0, w, h); a.width = a.height = 1; return o;
  }
  function borrar(c, forca) {
    var w = c.width, h = c.height, sg = lim(forca == null ? 50 : forca, 1, 100) / 100 * 0.05 * Math.min(w, h), k = Math.min(1, 4 / Math.max(1, sg), 900 / Math.max(w, h)), pw = Math.max(2, Math.round(w * k)), ph = Math.max(2, Math.round(h * k));
    var p = tela(pw, ph), x = p.getContext("2d", {willReadFrequently: true}); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, 0, pw, ph);
    var im = x.getImageData(0, 0, pw, ph), d = im.data, f = new Float32Array(d.length), i, q;
    for (i = 0; i < d.length; i += 4) { q = d[i + 3] / 255; f[i] = d[i] * q; f[i + 1] = d[i + 1] * q; f[i + 2] = d[i + 2] * q; f[i + 3] = d[i + 3]; }
    caixa3(f, pw, ph, 4, Math.max(0.6, sg * k)); for (i = 0; i < d.length; i += 4) { q = f[i + 3] > 0.5 ? 255 / f[i + 3] : 0; d[i] = f[i] * q; d[i + 1] = f[i + 1] * q; d[i + 2] = f[i + 2] * q; d[i + 3] = f[i + 3]; }
    x.putImageData(im, 0, 0); var o = tela(w, h), ox = o.getContext("2d"); ox.imageSmoothingQuality = "high"; ox.drawImage(p, 0, 0, w, h); p.width = p.height = 1; return o;
  }
  /* ---------------- RECORTE POR COR ---------------- */
  function rgb(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "")), n = parseInt(m ? m[1] : "00d000", 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hex(c) { return "#" + c.map(function (v) { return ("0" + lim(Math.round(v), 0, 255).toString(16)).slice(-2); }).join(""); }
  function chave(c) {   /* cor escolhida no plano de croma + quanto o brilho conta (só quando a cor quase não tem matiz: branco, preto, cinza) */
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, u = -0.168736 * r - 0.331264 * g + 0.5 * b, v = 0.5 * r - 0.418688 * g - 0.081312 * b, mx = Math.max(r, g, b), sat = Math.sqrt(u * u + v * v);
    return {u: u, v: v, y: 0.299 * r + 0.587 * g + 0.114 * b, p: lim(1 - sat / 0.13, 0, 1) * 0.75, canal: sat < 0.07 ? -1 : g >= mx - 0.001 ? 1 : b >= mx - 0.001 ? 2 : 0, r: r, g: g, b: b}; }
  function ativo(ck) { return !!(ck && ck.cores && ck.cores.length); }
  function calcular(fonte, w, h, ck) {
    var j = tela(w, h), x = j.getContext("2d", {willReadFrequently: true}); x.drawImage(fonte, 0, 0, w, h);
    var im = x.getImageData(0, 0, w, h), d = im.data, K = ck.cores.map(function (c) { return chave(rgb(c)); }), nk = K.length, n = w * h;
    var pc = function (v, p) { return lim(v == null ? p : +v, 0, 100) / 100; }, tol = 0.04 + 0.34 * pc(ck.int, 35), su = 0.015 + 0.25 * pc(ck.suave, 20), limpa = pc(ck.limpa, 60), somb = pc(ck.sombra, 0), longe = (tol + su) * 1.2 + 0.015;
    var fica = null, i, q;
    if (ck.junto) {   /* SÓ O QUE ENCOSTA: enche a partir de onde a pessoa tocou (ou da borda da foto) numa grade de até 512 */
      var gk = Math.min(1, 512 / Math.max(w, h)), gw = Math.max(2, Math.round(w * gk)), gh = Math.max(2, Math.round(h * gk)), g1 = new Uint8Array(gw * gh), pilha = [];
      for (var gy = 0; gy < gh; gy++) for (var gx = 0; gx < gw; gx++) { q = (Math.min(h - 1, Math.floor((gy + 0.5) / gh * h)) * w + Math.min(w - 1, Math.floor((gx + 0.5) / gw * w))) * 4; if (distancia(d, q, K, nk).d < tol + su * 0.5) g1[gy * gw + gx] = 1; }
      var poe = function (a, b) { if (a < 0 || b < 0 || a >= gw || b >= gh) return; var t = b * gw + a; if (g1[t] === 1) { g1[t] = 2; pilha.push(t); } };
      if (ck.pts && ck.pts.length) ck.pts.forEach(function (p) { var a = Math.floor(p[0] * gw), b = Math.floor(p[1] * gh); for (var yy = -2; yy <= 2; yy++) for (var xx = -2; xx <= 2; xx++) poe(a + xx, b + yy); });
      else { for (i = 0; i < gw; i++) { poe(i, 0); poe(i, gh - 1); } for (i = 0; i < gh; i++) { poe(0, i); poe(gw - 1, i); } }
      while (pilha.length) { var t = pilha.pop(), a0 = t % gw, b0 = (t - a0) / gw; poe(a0 - 1, b0); poe(a0 + 1, b0); poe(a0, b0 - 1); poe(a0, b0 + 1); }
      fica = new Uint8Array(gw * gh); for (var fy = 0; fy < gh; fy++) for (var fx = 0; fx < gw; fx++) if (g1[fy * gw + fx] === 2) for (var y2 = Math.max(0, fy - 2); y2 <= Math.min(gh - 1, fy + 2); y2++) for (var x2 = Math.max(0, fx - 2); x2 <= Math.min(gw - 1, fx + 2); x2++) fica[y2 * gw + x2] = 1;   /* 2 casas de folga: pega a borda suave */
    }
    /* 1) quanto fica de cada pixel (al8) e qual das cores escolhidas é a mais perto */
    var al8 = new Uint8Array(n), kq = nk > 1 ? new Uint8Array(n) : null, perto = new Uint8Array(n), algum = false; al8.fill(255);
    for (var y = 0, p1 = 0; y < h; y++) { var lg = fica ? Math.min(gh - 1, Math.floor(y / h * gh)) * gw : 0;
      for (var xx1 = 0; xx1 < w; xx1++, p1++) {
        if (fica && !fica[lg + Math.min(gw - 1, Math.floor(xx1 / w * gw))]) continue;
        var ds = distancia(d, p1 * 4, K, nk), D = ds.d; if (kq) kq[p1] = ds.k; if (D > longe) continue;
        var s = lim((D - tol) / su, 0, 1); s = s * s * (3 - 2 * s); al8[p1] = s * 255 + 0.5; perto[p1] = (s < 1 ? 1 : 1 - lim((D - tol - su) / Math.max(0.001, longe - tol - su), 0, 1)) * 255; if (s < 0.5) algum = true;
      } }
    /* 2) FIO DA BORDA: no contorno a câmera (e o JPG) mistura a cor do fundo com a da pessoa — ouro com verde vira amarelo-limão, longe da cor escolhida.
       Em cada pixel colado no que saiu: F = cor de dentro logo atrás dele; se o pixel é mesmo uma mistura de F com o fundo, a parte do fundo sai. */
    if (limpa > 0 && algum) { var R = lim(Math.round(Math.max(w, h) / 450), 3, 8), visto = new Uint8Array(n), fila = [], fonteP = [], fz = Math.min(1, limpa * 1.7), novo = [];
      for (y = 0; y < h; y++) for (i = 0; i < w; i++) { var t0 = y * w + i; if (al8[t0] >= 128) continue; visto[t0] = 1; if ((i > 0 && al8[t0 - 1] >= 128) || (i < w - 1 && al8[t0 + 1] >= 128) || (y > 0 && al8[t0 - w] >= 128) || (y < h - 1 && al8[t0 + w] >= 128)) { fila.push(t0); fonteP.push(t0); } }
      for (var niv = 1; niv <= R; niv++) { var f1 = [], s1 = [];
        for (i = 0; i < fila.length; i++) { var c0 = fila[i], o0 = fonteP[i], cx0 = c0 % w, cy0 = (c0 - cx0) / w;
          for (var v8 = 0; v8 < 8; v8++) { var nx = cx0 + V8X[v8], ny = cy0 + V8Y[v8]; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; var t1 = ny * w + nx; if (visto[t1]) continue; visto[t1] = 1; f1.push(t1); s1.push(o0);
            if (fica && !fica[Math.min(gh - 1, Math.floor(ny / h * gh)) * gw + Math.min(gw - 1, Math.floor(nx / w * gw))]) continue;
            var ox = o0 % w, oy = (o0 - ox) / w, vx = nx - ox, vy = ny - oy, ds1 = Math.sqrt(vx * vx + vy * vy) || 1, qx = Math.round(ox + vx / ds1 * (R + 2)), qy = Math.round(oy + vy / ds1 * (R + 2)); if (qx < 0 || qy < 0 || qx >= w || qy >= h) continue;
            var q1 = qy * w + qx; if (al8[q1] < 250) continue; var a4 = t1 * 4, b4 = q1 * 4, kc = K[kq ? kq[t1] : 0], KR = kc.r * 255, KG = kc.g * 255, KB = kc.b * 255, FR = d[b4] - KR, FG = d[b4 + 1] - KG, FB = d[b4 + 2] - KB, m2 = FR * FR + FG * FG + FB * FB; if (m2 < 3600) continue;
            var CR = d[a4] - KR, CG = d[a4 + 1] - KG, CB = d[a4 + 2] - KB, ae = lim((CR * FR + CG * FG + CB * FB) / m2, 0, 1); if (ae > 0.97) continue; var e1 = CR - ae * FR, e2 = CG - ae * FG, e3 = CB - ae * FB, er = Math.sqrt(e1 * e1 + e2 * e2 + e3 * e3) / 255, pz = lim((0.3 - er) / 0.14, 0, 1) * fz; if (pz <= 0) continue;
            novo.push(t1, ae * 255 * pz + al8[t1] * (1 - pz), q1); } }
        fila = f1; fonteP = s1; }
      for (i = 0; i < novo.length; i += 3) { var tn = novo[i], an = Math.min(al8[tn], novo[i + 1]); if (an < al8[tn] - 1) { al8[tn] = an; var c4 = tn * 4, d4 = novo[i + 2] * 4; for (var c3 = 0; c3 < 3; c3++) d[c4 + c3] += (d[d4 + c3] - d[c4 + c3]) * fz; perto[tn] = 0; } } }   /* a cor passa a ser a de dentro */
    /* 3) grava: transparência, cor da borda limpa e sombra */
    for (i = 0; i < n; i++) { var al = al8[i] / 255, pe = limpa * perto[i] / 255; if (al === 1 && !pe) continue; var p4 = i * 4, kk = K[kq ? kq[i] : 0], r = d[p4] / 255, g = d[p4 + 1] / 255, b = d[p4 + 2] / 255, lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (kk.canal === 1) g += (Math.min(g, Math.max(r, b)) - g) * pe; else if (kk.canal === 2) b += (Math.min(b, Math.max(r, g)) - b) * pe; else if (kk.canal === 0) r += (Math.min(r, Math.max(g, b)) - r) * pe;
        else if (al > 0.03 && al < 1) { r += (lim((r - (1 - al) * kk.r) / al, 0, 1) - r) * pe; g += (lim((g - (1 - al) * kk.g) / al, 0, 1) - g) * pe; b += (lim((b - (1 - al) * kk.b) / al, 0, 1) - b) * pe; }   /* sem matiz: desmistura a cor do fundo que ficou no fio da borda */
        var cob = al, k3 = 1; if (somb) { var ss = somb * lim(1 - lum / Math.max(kk.y, 0.05), 0, 1) * (1 - al); cob = al + ss * (1 - al); k3 = cob > 0 ? al / cob : 0; }
        d[p4] = r * k3 * 255; d[p4 + 1] = g * k3 * 255; d[p4 + 2] = b * k3 * 255; d[p4 + 3] = cob * d[p4 + 3]; }
    x.putImageData(im, 0, 0); return j;
  }
  var DS = {d: 0, k: 0}, V8X = [1, -1, 0, 0, 1, 1, -1, -1], V8Y = [0, 0, 1, -1, 1, -1, 1, -1];
  function distancia(d, i, K, nk) { var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, u = -0.168736 * r - 0.331264 * g + 0.5 * b, v = 0.5 * r - 0.418688 * g - 0.081312 * b, y = 0.299 * r + 0.587 * g + 0.114 * b, m = 9, q = 0;
    for (var k = 0; k < nk; k++) { var c = K[k], a = u - c.u, e = v - c.v, l = (y - c.y) * c.p, t = a * a + e * e + l * l; if (t < m) { m = t; q = k; } } DS.d = Math.sqrt(m); DS.k = q; return DS; }
  /* o que saiu é preenchido com a cor de quem está do lado (senão reduzir a foto traz o verde de volta para o fio da borda) */
  function encher(j) { var w = j.width, h = j.height, o = tela(w, h), x = o.getContext("2d"); x.imageSmoothingQuality = "high"; x.fillStyle = "#808080"; x.fillRect(0, 0, w, h);
    [96, 32, 10, 3].forEach(function (k) { var p = tela(Math.max(1, w / k), Math.max(1, h / k)), px = p.getContext("2d"); px.imageSmoothingQuality = "high"; px.drawImage(j, 0, 0, p.width, p.height); for (var v = 0; v < 3; v++) x.drawImage(p, 0, 0, w, h); p.width = p.height = 1; });
    x.drawImage(j, 0, 0); return o; }
  var MEMO = new WeakMap();
  /* rapido = arrastando a barra: a conta sai em até 520 px e a tela refaz inteira ao soltar (se o recorte inteiro já está pronto, usa ele) */
  function cor(fonte, ck, soJ, extra, rapido) { if (!ativo(ck) || !fonte) return null; var w = fonte.naturalWidth || fonte.width, h = fonte.naturalHeight || fonte.height; if (!w || !h) return null;
    var ch = JSON.stringify([ck.cores, ck.junto ? ck.pts || 1 : 0, ck.int, ck.suave, ck.limpa, ck.sombra, w, h, extra || 0]), m = MEMO.get(fonte);
    var qp = rapido ? Math.min(1, 520 / Math.max(w, h)) : 1;
    if (!m || m.ch !== ch || (m.pq && !rapido)) { if (m) soltar(fonte); var jj, im1 = null;
      if (qp < 0.8) { var jp = calcular(fonte, Math.max(1, Math.round(w * qp)), Math.max(1, Math.round(h * qp)), ck); jj = tela(w, h); jj.getContext("2d").drawImage(jp, 0, 0, w, h); if (!soJ) { var ep = encher(jp); im1 = tela(w, h); im1.getContext("2d").drawImage(ep, 0, 0, w, h); ep.width = ep.height = 1; } jp.width = jp.height = 1; } else jj = calcular(fonte, w, h, ck);
      m = {ch: ch, j: jj, img: im1, pq: qp < 0.8}; MEMO.set(fonte, m); }
    if (!soJ && !m.img) m.img = encher(m.j); return m; }
  function soltar(fonte) { var m = fonte && MEMO.get(fonte); if (!m) return; m.j.width = m.j.height = 1; if (m.img) m.img.width = m.img.height = 1; MEMO.delete(fonte); }
  function pequena(fonte, N) { var c = tela(N, N), x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(fonte, 0, 0, N, N); return x.getImageData(0, 0, N, N).data; }
  /* cor mais comum na borda da foto e a intensidade que cobre a variação dela (luz desigual, dobra do pano) */
  function sugerir(fonte) {
    var N = 72, d = pequena(fonte, N), G = {}, anel = [], y, x, i;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) if (y < 5 || x < 5 || x >= N - 5) anel.push((y * N + x) * 4);   /* embaixo fica de fora: costuma ser a pessoa */
    anel.forEach(function (p) { var k = (d[p] >> 5) + "," + (d[p + 1] >> 5) + "," + (d[p + 2] >> 5); (G[k] = G[k] || []).push(p); });
    var top = Object.keys(G).sort(function (a, b) { return G[b].length - G[a].length; })[0], s = [0, 0, 0]; G[top].forEach(function (p) { s[0] += d[p]; s[1] += d[p + 1]; s[2] += d[p + 2]; });
    var c = s.map(function (v) { return v / G[top].length; }), K = [chave(c)], ds = []; for (i = 0; i < 2; i++) { ds = []; var t = [0, 0, 0, 0]; anel.forEach(function (p) { var q = distancia(d, p, K, 1).d; if (q < 0.17) { ds.push(q); t[0] += d[p]; t[1] += d[p + 1]; t[2] += d[p + 2]; t[3]++; } }); if (t[3]) K = [chave([c[0] = t[0] / t[3], c[1] = t[1] / t[3], c[2] = t[2] / t[3]])]; }
    if (ds.length < anel.length * 0.3) return null; ds.sort(function (a, b) { return a - b; });
    var p92 = ds[Math.floor(ds.length * 0.92)] || 0; return {cor: hex(c), int: Math.round(lim((p92 * 1.35 + 0.02 - 0.04) / 0.34 * 100, 12, 55)), parte: ds.length / anel.length};
  }
  /* cor média em volta do toque (px, py em 0–1 da fonte) */
  function pegar(fonte, px, py) { var w = fonte.naturalWidth || fonte.width, h = fonte.naturalHeight || fonte.height, l = Math.max(3, Math.round(Math.max(w, h) / 160)), c = tela(5, 5), x = c.getContext("2d", {willReadFrequently: true});
    x.drawImage(fonte, lim(px * w - l / 2, 0, w - l), lim(py * h - l / 2, 0, h - l), l, l, 0, 0, 5, 5); var d = x.getImageData(0, 0, 5, 5).data, s = [0, 0, 0], n = 0; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; n++; } return n ? hex(s.map(function (v) { return v / n; })) : null; }
  /* tira o vazio em volta: {c: canvas, x, y, w, h (fração do original)} */
  function aparar(c) { var w = c.width, h = c.height, N = Math.min(1, 700 / Math.max(w, h)), pw = Math.max(1, Math.round(w * N)), ph = Math.max(1, Math.round(h * N)), p = tela(pw, ph), px = p.getContext("2d", {willReadFrequently: true}); px.drawImage(c, 0, 0, pw, ph);
    var d = px.getImageData(0, 0, pw, ph).data, x0 = pw, y0 = ph, x1 = -1, y1 = -1; for (var y = 0; y < ph; y++) for (var x = 0; x < pw; x++) if (d[(y * pw + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null; x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(pw, x1 + 2); y1 = Math.min(ph, y1 + 2);
    var sx = Math.floor(x0 / pw * w), sy = Math.floor(y0 / ph * h), sw = Math.min(w - sx, Math.ceil((x1 - x0) / pw * w)), sh = Math.min(h - sy, Math.ceil((y1 - y0) / ph * h)), o = tela(sw, sh); o.getContext("2d").drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh); return {c: o, x: sx / w, y: sy / h, w: sw / w, h: sh / h}; }
  window.BWFotoRecorte = {trilha: trilha, mascara: mascara, borrar: borrar, ativo: ativo, cor: cor, soltar: soltar, sugerir: sugerir, pegar: pegar, aparar: aparar};
})();
