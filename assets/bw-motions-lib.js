/* Biblioteca de MOTIONS DE TELA da BW (14/12/2026) — 109 efeitos em canvas 2D, desenho e código nossos (técnicas genéricas de motion). Usada no editor de vídeo (Elementos → Efeitos de tela) e na página MOTIONS COM PROMPT. Sem rede, sem conta. */
/* Biblioteca de motions da BW — desenho próprio em canvas 2D. Cada efeito: {id, nome, fam, frase, dur, f(c, w, h, t)}.
   t em segundos (laço de dur). Cor de destaque em AZ (azul neon). Nada copiado: técnicas de motion genéricas, código nosso. */
/* 14/12 (dono: "trocar as áreas por vídeos e fotos, como no Álbum 3D"): ÁREAS DE MÍDIA. Toda caixa grande de um motion (≥ 10% da largura e 12% da altura) é uma ÁREA: quando quem desenha
   põe em window.__bwMoA {m:[imagem|vídeo|canvas…], zoom, qtd, w, h, n:0, fix:null, vis:{}}, a mídia da vez entra recortada na caixa (as mídias se repetem em rodízio). Motion em que a caixa ANDA
   (carrossel, grade, rastro) fixa o número da área em A.fix — senão a foto trocaria de cartão a cada quadro. Sem __bwMoA nada muda. */
window.__bwMoArea = function (c, x, y, w, h, r, dest) { var A = window.__bwMoA; if (!A || w < A.w * .1 || h < A.h * .12) return false; var k = A.fix != null ? A.fix : A.n++; if (A.vis) A.vis[k] = 1;
  var L = A.m; if (!L || !L.length) return false; var s = L[((k % L.length) + L.length) % L.length]; if (!s) return false; var sw = s.videoWidth || s.naturalWidth || s.width, sh = s.videoHeight || s.naturalHeight || s.height; if (!sw || !sh) return false;
  var e = Math.max(w / sw, h / sh) * (A.zoom || 1), dw = sw * e, dh = sh * e, p = function () { var q = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); };
  c.save(); p(); c.clip(); try { c.drawImage(s, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); } catch (z) {} c.restore(); if (dest) { c.save(); c.lineWidth = Math.max(2, Math.min(w, h) * .03); c.strokeStyle = dest; p(); c.stroke(); c.restore(); } return true; };
(() => {
  let AZ = "#1FB6FF", FU = "#0E1116"; const AZ2 = "#7FD8FF", AZE = "#0B6FB8", BR = "#EEF3F8", CI = "#2A2E36", CI2 = "#3A404A";
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo = (x) => 1 - Math.pow(1 - x, 3);
  const eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const mola = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6 * x) * (Math.cos(9 * x) + .7 * Math.sin(9 * x)));
  const lerp = (a, b, p) => a + (b - a) * p;
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function caixa(c, x, y, w, h, cor, r, brilho) { c.save(); if (brilho) { c.shadowColor = AZ; c.shadowBlur = brilho; } c.fillStyle = cor; rr(c, x, y, w, h, r == null ? h * .18 : r); c.fill(); c.restore(); return window.__bwMoA ? window.__bwMoArea(c, x, y, w, h, r == null ? h * .18 : r, cor === AZ ? AZ : "") : false; }
  function pontos(c, w, h, dx = 0, dy = 0, a = .1, p = 12) { c.fillStyle = `rgba(255,255,255,${a})`; const ox = ((dx % p) + p) % p, oy = ((dy % p) + p) % p; for (let y = oy; y < h; y += p) for (let x = ox; x < w; x += p) c.fillRect(x, y, 1.2, 1.2); }
  function fundo(c, w, h) { if (!FU) return; c.fillStyle = FU; c.fillRect(0, 0, w, h); }
  const rnd = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const L = [];
  const def = (id, fam, nome, frase, dur, f) => L.push({ id, fam, nome, frase, dur, f });

  def("campo", "Partículas", "Campo de pontos que se abre", "Começa colado nos pontos, recua e desliza revelando um campo enorme.", 5.4, (c, w, h, t) => {
    fundo(c, w, h); const z = lerp(5, 1, eo(seg(t, 0, 2.2))), dx = -eio(seg(t, 2, 4.6)) * w * .6;
    const R = rnd(7); for (let i = 0; i < 520; i++) { const px = R() * w * 2.2 - w * .6, py = R() * h * 1.6 - h * .3, d = .4 + R() * .8; const x = w / 2 + (px - w / 2 + dx * d) / z * (1 + d * .2), y = h / 2 + (py - h / 2) / z; if (x < -4 || x > w + 4 || y < -4 || y > h + 4) continue; c.fillStyle = R() < .18 ? AZ : `rgba(220,235,255,${.25 + d * .3})`; const s = 1.6 * d / Math.sqrt(z) + .5; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
  });

  def("degraus", "Peso e gravidade", "Bola quicando nos degraus", "A bola desce os degraus em arco, deixa rastro e cada degrau acende na batida.", 4.4, (c, w, h, t) => {
    fundo(c, w, h); pontos(c, w, h); const n = 6, sw = w * .15, sh = h * .1, x0 = w * .06, y0 = h * .26;
    const pos = (tt) => { const k = Math.min(n - 2, Math.floor(tt / .62)), p = cl((tt - k * .62) / .62); const xa = x0 + k * sw + sw * .5, xb = xa + sw, ya = y0 + k * sh, yb = ya + sh; return [lerp(xa, xb, p), lerp(ya, yb, p) - Math.sin(p * Math.PI) * h * .16, k, p]; };
    const [, , kk, pp] = pos(t);
    for (let i = 0; i < n; i++) { const lit = i === kk + 1 && pp > .85 || i === kk && pp < .2; caixa(c, x0 + i * sw, y0 + i * sh + h * .06, sw - 3, h, lit ? AZ : CI, 4, lit ? 14 : 0); }
    for (let k = 6; k >= 0; k--) { const [x, y] = pos(Math.max(0, t - k * .035)); c.fillStyle = k ? `rgba(240,245,255,${.08 * (6 - k) / 6})` : BR; c.beginPath(); c.arc(x, y + h * .03, h * .055, 0, 7); c.fill(); }
  });

  def("pilha3d", "Parallax", "Pilha 3D em órbita", "Cartões em alturas diferentes; a câmera gira em volta e o do meio avança.", 5, (c, w, h, t) => {
    fundo(c, w, h); pontos(c, w, h, t * 6); const a = Math.sin(t / 5 * Math.PI * 2) * .45, av = eo(seg(t, 1.2, 2.2)) - eo(seg(t, 3.6, 4.6));
    [[-1, -.2, .7], [1, -.2, .7], [0, 0, 1]].forEach(([s, zz, k], i) => { const z = zz + (i === 2 ? av * .35 : 0), x = w / 2 + s * w * .27 * Math.cos(a) + Math.sin(a) * z * w * .5, sc = (1 + z * .5) * k, cw = w * .26 * sc, ch = h * .62 * sc;
      c.save(); c.translate(x, h / 2); c.transform(Math.cos(a * .5), 0, 0, 1, 0, 0); if (!caixa(c, -cw / 2, -ch / 2, cw, ch, i === 2 ? AZ : CI2, 10, i === 2 ? 20 : 0)) {   /* 14/12: com foto na área o enfeite não vai por cima */
      c.fillStyle = i === 2 ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.18)"; c.beginPath(); c.arc(0, -ch * .12, cw * .2, 0, 7); c.fill(); rr(c, -cw * .3, ch * .1, cw * .6, ch * .28, cw * .2); c.fill(); } c.restore(); });
  });

  def("overshoot", "Overshoot", "Bloco que passa do ponto", "Entra rápido, passa do lugar e volta com peso.", 2.4, (c, w, h, t) => {
    fundo(c, w, h); pontos(c, w, h); const p = mola(seg(t, .2, 1.6)), s = .2 + .8 * p; const bw = w * .52 * s, bh = h * .5 * s; caixa(c, w / 2 - bw / 2, h / 2 - bh / 2, bw, bh, AZ, 14, 22);
  });

  def("pilula", "Contorno aceso", "Pílula que se desenha", "A borda se desenha em volta e acende inteira no fim.", 2.6, (c, w, h, t) => {
    fundo(c, w, h); const p = eio(seg(t, .1, 1.5)), pw = w * .6, ph = h * .32, x = w / 2 - pw / 2, y = h / 2 - ph / 2, per = 2 * (pw - ph) + Math.PI * ph;
    c.save(); c.lineWidth = 3; c.strokeStyle = AZ; c.shadowColor = AZ; c.shadowBlur = 8 + 14 * seg(t, 1.5, 1.9); rr(c, x, y, pw, ph, ph / 2); c.setLineDash([per * p, per]); c.stroke(); c.restore();
  });

  def("ondas", "Fundos animados", "Relevo de ondas", "Listras onduladas viram um relevo em 3D que se mexe.", 5.6, (c, w, h, t) => {
    fundo(c, w, h); const inc = eio(seg(t, .3, 2.4)); c.strokeStyle = AZ; c.lineWidth = 1.1;
    for (let i = 0; i < 22; i++) { const v = i / 21; c.globalAlpha = .25 + .75 * v; c.beginPath(); for (let x = 0; x <= w; x += 4) { const u = x / w, z = Math.sin(u * 7 + t * 1.6 + i * .35) * Math.cos(u * 3 - t + i * .2); const y = lerp(v * h, h * .25 + v * v * h * .8, inc) - z * lerp(4, 14 + v * 10, inc); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.globalAlpha = 1;
  });

  def("eco", "Cascata", "Eco empilhado", "Duas cópias menores entram atrás, com atraso: profundidade com o mesmo desenho.", 2.8, (c, w, h, t) => {
    fundo(c, w, h); pontos(c, w, h); [[2, .8, CI], [1, .9, CI2], [0, 1, AZ]].forEach(([k, s, cor]) => { const p = back(seg(t, .15 + k * .14, .95 + k * .14)), bw = w * .4 * s, bh = h * .44 * s, y = h / 2 - bh / 2 + k * h * .07 + (1 - p) * h * .6; c.globalAlpha = cl(p * 2); caixa(c, w / 2 - bw / 2, y, bw, bh, cor, 12, k ? 0 : 18); }); c.globalAlpha = 1;
  });

  def("empilha", "Peso e gravidade", "Caixas empilhando", "As caixas caem uma em cima da outra e assentam.", 3, (c, w, h, t) => {
    fundo(c, w, h); c.fillStyle = CI; c.fillRect(0, h * .86, w, h * .14); const bh = h * .18;
    for (let i = 0; i < 4; i++) { const t0 = .2 + i * .5, p = seg(t, t0, t0 + .45), q = p < 1 ? p * p : 1, sq = p >= 1 ? 1 - .12 * Math.sin(seg(t, t0 + .45, t0 + .7) * Math.PI) : 1; const yf = h * .86 - (i + 1) * bh, y = lerp(-bh, yf, q), bw = w * .3 * (2 - sq); if (t < t0) continue;
      caixa(c, w / 2 - bw / 2 + (i % 2 ? 6 : -6), y + bh * (1 - sq), bw, bh * sq - 2, i === 3 ? AZ : CI2, 6, i === 3 ? 14 : 0); }
  });

  def("roleta", "Deslize e carrossel", "Roleta que sorteia", "Gira rápido, vai parando e o card escolhido acende e vem para perto.", 6.2, (c, w, h, t) => {
    fundo(c, w, h); const pos = 14 * eo(seg(t, 0, 4)), esc = eo(seg(t, 4, 4.7)), cw = w * .2;
    for (let i = -3; i <= 3; i++) { const f = i - (pos % 1), x = w / 2 + f * cw * 1.15, d = Math.abs(f), sel = Math.round(pos) % 9 === ((Math.round(pos) + i) % 9) && i === 0; if (window.__bwMoA) window.__bwMoA.fix = Math.floor(pos) + i; const s = (1 - d * .08) * (sel ? 1 + esc * .35 : 1 - esc * .2 * (d > 0)); const ww = cw * s, hh = h * .55 * s;
      c.globalAlpha = sel ? 1 : 1 - esc * .7; caixa(c, x - ww / 2, h / 2 - hh / 2, ww, hh, sel && esc > .2 ? AZ : CI2, 8, sel ? 20 * esc : 0); } if (window.__bwMoA) window.__bwMoA.fix = null;
    c.globalAlpha = 1; c.fillStyle = BR; c.beginPath(); c.moveTo(w / 2 - 7, h * .08); c.lineTo(w / 2 + 7, h * .08); c.lineTo(w / 2, h * .16); c.fill();
  });

  def("horizonte", "Glow", "Horizonte acendendo", "A linha acende da direita para a esquerda e a luz em volta cresce.", 4.6, (c, w, h, t) => {
    fundo(c, w, h); const p = eio(seg(t, .3, 2.6)), g = seg(t, 2.6, 3.4), y = h * .62; c.save(); c.shadowColor = AZ; c.shadowBlur = 10 + 30 * g; c.strokeStyle = AZ; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(w * .92, y); c.lineTo(lerp(w * .92, w * .08, p), y); c.stroke(); c.restore();
    const gr = c.createLinearGradient(0, y, 0, h * .2); gr.addColorStop(0, `rgba(31,182,255,${.28 * g})`); gr.addColorStop(1, "rgba(31,182,255,0)"); c.fillStyle = gr; c.fillRect(0, h * .2, w, y - h * .2);
  });

  def("vidro", "Vidro", "Cartão de vidro com borda acesa", "Borda brilha mais nas quinas e o fundo aparece entortado atrás.", 4, (c, w, h, t) => {
    fundo(c, w, h); for (let i = 0; i < 3; i++) { c.fillStyle = [AZE, "#123a5c", "#0d5a8a"][i]; c.beginPath(); c.arc(w * (.3 + i * .25) + Math.sin(t + i) * 12, h * (.4 + .2 * Math.cos(t * .8 + i)), h * .22, 0, 7); c.fill(); }
    const cw = w * .5, ch = h * .58, x = w / 2 - cw / 2, y = h / 2 - ch / 2; c.save(); c.fillStyle = "rgba(255,255,255,.08)"; rr(c, x, y, cw, ch, 14); c.fill(); const a = t / 4 * Math.PI * 2, gr = c.createLinearGradient(x + cw / 2 + Math.cos(a) * cw, y + ch / 2 + Math.sin(a) * ch, x + cw / 2 - Math.cos(a) * cw, y + ch / 2 - Math.sin(a) * ch);
    gr.addColorStop(0, AZ2); gr.addColorStop(.5, "rgba(127,216,255,.1)"); gr.addColorStop(1, AZ2); c.strokeStyle = gr; c.lineWidth = 1.6; c.stroke(); c.restore();
  });

  def("contornogira", "Contorno aceso", "Luz girando na borda", "Um feixe de luz dá voltas pela borda sem parar.", 2.4, (c, w, h, t) => {
    fundo(c, w, h); const cw = w * .5, ch = h * .5, x = w / 2 - cw / 2, y = h / 2 - ch / 2, per = 2 * (cw + ch); caixa(c, x, y, cw, ch, CI, 12);
    c.save(); c.strokeStyle = AZ; c.lineWidth = 2.6; c.shadowColor = AZ; c.shadowBlur = 12; rr(c, x, y, cw, ch, 12); c.setLineDash([per * .22, per * .78]); c.lineDashOffset = -per * (t / 2.4); c.stroke(); c.restore();
  });

  def("focofila", "Entrada de foco", "Fila desfocada e o bloco que acende", "As bordas respiram desfocadas e o bloco do meio pisca até ficar aceso.", 5, (c, w, h, t) => {
    fundo(c, w, h); for (let i = -2; i <= 2; i++) { if (!i) continue; c.save(); c.filter = `blur(${2 + Math.abs(i) * 1.5 + Math.sin(t * 2 + i) * 1}px)`; caixa(c, w / 2 + i * w * .17 - w * .06, h / 2 - h * .14, w * .12, h * .28, CI, 6); c.restore(); }
    const ac = t > 3.2 ? 1 : (Math.sin(t * t * 2.2) > .2 && t > .8 ? 1 : 0); caixa(c, w / 2 - w * .07, h / 2 - h * .15, w * .14, h * .3, ac ? AZ : CI2, 6, ac ? 18 : 0);
  });

  def("faiscas", "Grãos de luz", "Faíscas", "Faíscas saem de um ponto e caem com gravidade.", 2, (c, w, h, t) => {
    fundo(c, w, h); const R = rnd(11); for (let i = 0; i < 70; i++) { const t0 = R() * 2, vx = (R() - .5) * w * .7, vy = -h * (.4 + R() * .6), tt = ((t - t0) % 2 + 2) % 2; if (tt > 1.3) continue; const x = w / 2 + vx * tt, y = h * .7 + vy * tt + h * 1.1 * tt * tt; c.fillStyle = R() < .5 ? AZ : AZ2; c.globalAlpha = 1 - tt / 1.3; c.fillRect(x, y, 2, 2); } c.globalAlpha = 1;
  });

  def("faixas", "Transição", "Faixas cobrindo a tela", "Faixas atravessam em sequência e trocam a cena.", 2.6, (c, w, h, t) => {
    const p = seg(t, .3, 1.6); fundo(c, w, h); caixa(c, w * .3, h * .3, w * .4, h * .4, CI2, 10); const n = 6;
    for (let i = 0; i < n; i++) { const q = eio(cl(p * 1.6 - i * .12)), qq = eio(cl(seg(t, 1.4, 2.4) * 1.6 - i * .12)); c.fillStyle = i % 2 ? AZ : AZ2; c.fillRect(i * w / n, h * (1 - q) + qq * -h, w / n + 1, h); }
    if (t > 1.9) { c.globalAlpha = seg(t, 1.9, 2.3); caixa(c, w * .3, h * .3, w * .4, h * .4, AZ, 10, 16); c.globalAlpha = 1; }
  });

  def("raios", "Raios de luz", "Raios girando por trás", "Raios de luz giram atrás do objeto, como celebração.", 6, (c, w, h, t) => {
    fundo(c, w, h); c.save(); c.translate(w / 2, h * .62); c.rotate(t / 6 * Math.PI * 2 * .25); for (let i = 0; i < 18; i++) { c.rotate(Math.PI * 2 / 18); const gr = c.createLinearGradient(0, 0, 0, -w); gr.addColorStop(0, "rgba(31,182,255,.45)"); gr.addColorStop(1, "rgba(31,182,255,0)"); c.fillStyle = gr; c.beginPath(); c.moveTo(0, 0); c.lineTo(-w * .04, -w); c.lineTo(w * .04, -w); c.fill(); } c.restore();
    caixa(c, w / 2 - w * .1, h * .62 - h * .2, w * .2, h * .38, AZ, 12, 20);
  });

  def("grade3d", "Fundos animados", "Grade em perspectiva", "Uma grade em 3D balança como uma lona: o chão ganha vida.", 4, (c, w, h, t) => {
    fundo(c, w, h); c.strokeStyle = AZ; c.lineWidth = 1.2; const P = (u, v) => { const z = Math.sin(u * 3 + t * 1.6) * Math.cos(v * 2.5 + t) * .08; const sc = .6 + v * .5; return [w / 2 + (u - .5) * w * .62 * sc, h * .08 + v * h * .82 - z * h]; };
    for (let i = 0; i <= 6; i++) { c.beginPath(); for (let j = 0; j <= 20; j++) { const [x, y] = P(i / 6, j / 20); j ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (let j = 0; j <= 5; j++) { c.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = P(i / 20, j / 5); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  });

  def("pendulo", "Overshoot", "Pêndulo", "Pendurado pela ponta, balança e perde força.", 3.2, (c, w, h, t) => {
    fundo(c, w, h); const a = Math.cos(t * 4.2) * Math.exp(-t * .9) * .8, L2 = h * .5; c.save(); c.translate(w / 2, h * .04); c.rotate(a); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, L2); c.stroke(); caixa(c, -w * .07, L2, w * .14, h * .14, AZ, 6, 14); c.restore();
  });

  def("carregando", "Interface animada", "Barra carregando", "A barra enche, dá uma brilhada e vira um ✓.", 2.8, (c, w, h, t) => {
    fundo(c, w, h); const p = eio(seg(t, .2, 1.6)), m = eo(seg(t, 1.7, 2.1)), bw = lerp(w * .6, h * .3, m), x = w / 2 - bw / 2, y = h / 2 - h * .075 - m * h * .075, bh = lerp(h * .15, h * .3, m);
    caixa(c, x, y, bw, bh, CI, bh / 2); c.save(); c.beginPath(); rr(c, x, y, bw, bh, bh / 2); c.clip(); caixa(c, x, y, bw * (m ? 1 : p), bh, AZ, bh / 2, 16); c.restore();
    if (m > .5) { c.strokeStyle = FU; c.lineWidth = 3.5; c.lineCap = "round"; const k = seg(t, 2, 2.4); c.beginPath(); c.moveTo(w / 2 - bh * .22, h / 2); c.lineTo(w / 2 - bh * .22 + bh * .15 * cl(k * 2), h / 2 + bh * .15 * cl(k * 2)); if (k > .5) c.lineTo(w / 2 - bh * .07 + bh * .3 * (k - .5) * 2, h / 2 + bh * .15 - bh * .32 * (k - .5) * 2); c.stroke(); }
  });

  def("digitacao", "Movimento de câmera", "Pedido sendo digitado", "A câmera chega perto da barra enquanto o pedido é digitado e o botão é tocado.", 5, (c, w, h, t) => {
    fundo(c, w, h); pontos(c, w, h); const txt = "vídeo do meu evento", n = Math.floor(cl(seg(t, .6, 3.4)) * txt.length), z = lerp(1, 1.5, eio(seg(t, 0, 3.6)));
    c.save(); c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-w / 2 - (z - 1) * w * .12, -h / 2); const bw = w * .78, bh = h * .2, x = w / 2 - bw / 2, y = h / 2 - bh / 2;
    caixa(c, x, y, bw, bh, CI, bh / 2); c.strokeStyle = "rgba(31,182,255,.5)"; c.lineWidth = 1; rr(c, x, y, bw, bh, bh / 2); c.stroke(); c.fillStyle = BR; c.font = `600 ${bh * .38}px Inter, sans-serif`; c.textBaseline = "middle"; c.fillText(txt.slice(0, n) + (Math.floor(t * 3) % 2 ? "|" : ""), x + bh * .45, y + bh / 2);
    const cl2 = t > 3.8 && t < 4.1 ? .85 : 1; c.save(); c.translate(x + bw - bh * .55, y + bh / 2); c.scale(cl2, cl2); c.fillStyle = AZ; c.shadowColor = AZ; c.shadowBlur = 12; c.beginPath(); c.arc(0, 0, bh * .38, 0, 7); c.fill(); c.restore(); c.restore();
  });

  def("numero", "Números animados", "Número que estoura", "O número corre rápido e trava com um impacto de luz.", 3, (c, w, h, t) => {
    fundo(c, w, h); const p = eo(seg(t, .1, 1.6)), v = Math.round(p * 1500), imp = seg(t, 1.6, 2.2), s = 1 + .18 * Math.sin(imp * Math.PI);
    if (imp > 0 && imp < 1) { c.strokeStyle = `rgba(31,182,255,${1 - imp})`; c.lineWidth = 2; c.beginPath(); c.arc(w / 2, h / 2, h * (.2 + imp * .5), 0, 7); c.stroke(); }
    c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.fillStyle = p >= 1 ? AZ : BR; c.shadowColor = AZ; c.shadowBlur = p >= 1 ? 18 : 0; c.font = `800 ${h * .32}px Inter, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("+" + v.toLocaleString("pt-BR"), 0, 0); c.restore();
  });

  def("toggle", "Interface animada", "Liga e desliga", "A bolinha corre, o fundo muda de cor e ela estica no caminho.", 2.4, (c, w, h, t) => {
    fundo(c, w, h); const on = t < 1.2 ? eio(seg(t, .3, .8)) : 1 - eio(seg(t, 1.5, 2)), tw = w * .4, th = h * .3, x = w / 2 - tw / 2, y = h / 2 - th / 2;
    c.fillStyle = on > .5 ? AZ : CI2; c.save(); if (on > .5) { c.shadowColor = AZ; c.shadowBlur = 16; } rr(c, x, y, tw, th, th / 2); c.fill(); c.restore();
    const est = Math.sin(on * Math.PI) * th * .5, r = th * .4, cx = x + th / 2 + on * (tw - th); c.fillStyle = BR; rr(c, cx - r - est / 2, y + th / 2 - r, r * 2 + est, r * 2, r); c.fill();
  });

  def("holofote", "Holofote", "Holofote varrendo", "O holofote passa por todos e para no principal.", 3.2, (c, w, h, t) => {
    fundo(c, w, h); const xs = [.2, .4, .6, .8], p = seg(t, .2, 2.2), fx = lerp(w * .1, w * .6, eio(p)) + Math.sin(p * Math.PI * 2) * w * .1;
    xs.forEach((u, i) => caixa(c, w * u - w * .07, h * .52, w * .14, h * .26, i === 2 && p >= 1 ? AZ : CI2, 6, i === 2 && p >= 1 ? 16 : 0));
    const gr = c.createRadialGradient(fx, h * .65, 2, fx, h * .65, w * .2); gr.addColorStop(0, "rgba(127,216,255,.45)"); gr.addColorStop(1, "rgba(127,216,255,0)"); c.fillStyle = gr; c.beginPath(); c.moveTo(fx - w * .03, 0); c.lineTo(fx + w * .03, 0); c.lineTo(fx + w * .2, h); c.lineTo(fx - w * .2, h); c.fill();
  });

  def("estilhaco", "Estilhaçar", "Vidro estilhaçando", "O cartão trinca no impacto e os cacos caem girando.", 3, (c, w, h, t) => {
    fundo(c, w, h); const cw = w * .44, ch = h * .52, x0 = w / 2 - cw / 2, y0 = h / 2 - ch / 2, p = seg(t, .9, 2.8);
    if (p <= 0) { caixa(c, x0, y0, cw, ch, AZ, 6, 16); if (t > .7) { c.strokeStyle = FU; c.lineWidth = 1; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.cos(i) * cw * .6, h / 2 + Math.sin(i * 1.7) * ch * .6); c.stroke(); } } return; }
    const R = rnd(5); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = x0 + (i + .5) * cw / 4, cy = y0 + (j + .5) * ch / 4, vx = (cx - w / 2) * 1.8 + (R() - .5) * 40, rot = (R() - .5) * 8; c.save(); c.globalAlpha = 1 - p; c.translate(cx + vx * p, cy + h * 1.4 * p * p - 30 * p); c.rotate(rot * p); c.fillStyle = AZ; c.beginPath(); c.moveTo(-cw / 8, -ch / 8); c.lineTo(cw / 8 * R(), -ch / 8); c.lineTo(cw / 8, ch / 8 * R()); c.lineTo(-cw / 8 * R(), ch / 8); c.fill(); c.restore(); }
  });

  def("esqueleto", "Interface animada", "Esqueleto brilhando", "Blocos cinza com um brilho passando enquanto carrega.", 2, (c, w, h, t) => {
    fundo(c, w, h); const bx = w * .14, items = [[bx, h * .2, w * .14, w * .14, w * .07], [bx + w * .18, h * .22, w * .5, h * .07, 6], [bx + w * .18, h * .34, w * .34, h * .07, 6], [bx, h * .55, w * .72, h * .09, 6], [bx, h * .7, w * .6, h * .09, 6]];
    const sx = lerp(-w * .3, w * 1.3, (t % 2) / 2); items.forEach(([x, y, ww, hh, r]) => { c.save(); rr(c, x, y, ww, hh, r); c.clip(); c.fillStyle = CI; c.fillRect(x, y, ww, hh); const gr = c.createLinearGradient(sx - w * .15, 0, sx + w * .15, 0); gr.addColorStop(0, "rgba(31,182,255,0)"); gr.addColorStop(.5, "rgba(31,182,255,.55)"); gr.addColorStop(1, "rgba(31,182,255,0)"); c.fillStyle = gr; c.fillRect(x, y, ww, hh); c.restore(); });
  });

  def("aneis", "Onda de luz no clique", "Anéis no clique", "Três anéis de luz saem do botão, um atrás do outro.", 2.4, (c, w, h, t) => {
    fundo(c, w, h); for (let k = 0; k < 3; k++) { const p = seg(t, .3 + k * .25, 1.6 + k * .25); if (p <= 0 || p >= 1) continue; c.strokeStyle = `rgba(31,182,255,${1 - p})`; c.lineWidth = 3 * (1 - p) + .5; c.beginPath(); c.arc(w / 2, h / 2, h * (.12 + p * .6), 0, 7); c.stroke(); }
    const s = t > .2 && t < .45 ? .85 : 1; c.save(); c.translate(w / 2, h / 2); c.scale(s, s); c.fillStyle = AZ; c.shadowColor = AZ; c.shadowBlur = 16; rr(c, -w * .12, -h * .1, w * .24, h * .2, h * .1); c.fill(); c.restore();
  });

  def("ondagrade", "Cascata", "Onda passando pela grade", "A cascata não para: uma onda atravessa a grade de blocos.", 2.4, (c, w, h, t) => {
    fundo(c, w, h); const nx = 6, ny = 3, gw = w * .12, gh = h * .2;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const ph = (t / 2.4 * 2 - (i + j) / (nx + ny) * 1.6), on = Math.max(0, Math.sin(cl(ph) * Math.PI)); const x = w * .1 + i * gw * 1.15, y = h * .17 + j * gh * 1.15 - on * 6; c.globalAlpha = 1; caixa(c, x, y, gw, gh, on > .4 ? AZ : CI2, 6, on * 14); }
  });

  def("blurdiag", "Motion blur", "Rastro na diagonal", "Atravessa na diagonal com rastro de movimento: tira a cara de computador.", 2.4, (c, w, h, t) => {
    fundo(c, w, h); pontos(c, w, h); const p = eio(seg(t, .2, 1.4)); for (let k = 10; k >= 0; k--) { const q = eio(seg(t - k * .012, .2, 1.4)), x = lerp(-w * .2, w * .5, q), y = lerp(h * 1.1, h * .5, q); c.globalAlpha = k ? .1 : 1; caixa(c, x - w * .1, y - h * .14, w * .2, h * .28, AZ, 8, k ? 0 : 18); }
    c.globalAlpha = 1; if (p >= 1) { const s = mola(seg(t, 1.4, 2.2)); }
  });

  def("anel3d", "Deslize e carrossel", "Carrossel em anel 3D", "As fotos giram num anel em perspectiva: a da frente grande e nítida.", 6, (c, w, h, t) => {
    fundo(c, w, h); const MA = window.__bwMoA, n = (MA && MA.qtd) || 8, a0 = t / 6 * Math.PI * 2; const it = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; it.push([Math.sin(a), Math.cos(a), i]); } it.sort((p, q) => p[1] - q[1]);
    it.forEach(([s, co, i]) => { const sc = .55 + .45 * (co + 1) / 2, cw = w * .2 * sc, ch = h * .5 * sc, x = w / 2 + s * w * .34, y = h / 2 - ch / 2; c.globalAlpha = .35 + .65 * (co + 1) / 2; if (MA) MA.fix = i; caixa(c, x - cw / 2, y, cw, ch, co > .92 ? AZ : CI2, 8, co > .92 ? 16 : 0); }); if (MA) MA.fix = null; c.globalAlpha = 1;
  });

  def("aproxima", "Aproximação", "Câmera chegando no detalhe", "A câmera chega perto do que importa e o detalhe acende.", 3, (c, w, h, t) => {
    const z = lerp(1, 2.6, eio(seg(t, .3, 2))); c.save(); fundo(c, w, h); c.translate(w * .66, h * .4); c.scale(z, z); c.translate(-w * .66, -h * .4); pontos(c, w, h);
    caixa(c, w * .1, h * .15, w * .8, h * .1, CI, 5); caixa(c, w * .1, h * .32, w * .38, h * .5, CI, 8); caixa(c, w * .52, h * .32, w * .38, h * .22, AZ, 8, 10 + 10 * seg(t, 1.6, 2.2)); caixa(c, w * .52, h * .6, w * .38, h * .22, CI, 8); c.restore();
  });

  def("pulsa", "Glow", "Brilho pulsando", "O brilho cresce e diminui no ritmo.", 1.6, (c, w, h, t) => {
    fundo(c, w, h); const g = (Math.sin(t / 1.6 * Math.PI * 2) + 1) / 2; caixa(c, w / 2 - w * .1, h / 2 - w * .1, w * .2, w * .2, AZ, 12, 8 + 30 * g);
  });

  def("varredura", "Varredura de luz", "Linha de luz que acende", "Uma linha de luz passa por cima e acende o que toca.", 2.6, (c, w, h, t) => {
    fundo(c, w, h); const lx = lerp(-w * .05, w * 1.05, seg(t, .2, 1.8)); for (let i = 0; i < 4; i++) { const x = w * .12 + i * w * .2, on = lx > x + w * .07; caixa(c, x, h * .35, w * .15, h * .3, on ? AZ : CI2, 6, on ? 12 : 0); }
    c.save(); c.strokeStyle = AZ2; c.shadowColor = AZ; c.shadowBlur = 14; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, h * .12); c.lineTo(lx, h * .88); c.stroke(); c.restore();
  });

  def("gravidade", "Peso e gravidade", "Cai e tomba", "O bloco cai, bate de canto e deita.", 2.8, (c, w, h, t) => {
    fundo(c, w, h); c.fillStyle = CI; c.fillRect(0, h * .84, w, h * .16); const s = h * .26, p = seg(t, .2, .8), r = eo(seg(t, .8, 1.5)) * Math.PI / 2 * 1.04 - Math.sin(seg(t, 1.5, 1.9) * Math.PI) * .05;
    c.save(); if (p < 1) { c.translate(w / 2, lerp(-s, h * .84 - s * .7, p * p)); c.rotate(.5); caixa(c, -s / 2, -s / 2, s, s, AZ, 6, 14); } else { c.translate(w / 2 + s / 2, h * .84); c.rotate(.5 * (1 - eo(seg(t, .8, 1.5))) + (r - .5 * 0)); caixa(c, -s, -s, s, s, AZ, 6, 14); } c.restore();
  });

  window.BWMotionsVitrine = { lista: L, cor: AZ, qtd: { anel3d: [3, 14, 8], "cs-": [2, 7, 5] }, uma: { blurdiag: 1, "mb-eco": 1, "ov-followthrough": 1, "ov-blur": 1 }, sem: { degraus: 1, faixas: 1, carregando: 1, digitacao: 1 },   /* 14/12: barras e degraus não são lugar de foto */   /* motions em que todas as caixas são CÓPIAS do mesmo cartão: uma área só */ pintar(a, f) { AZ = a || "#1FB6FF"; FU = f == null ? "#0E1116" : f; if (window.BWMotionsVitrine2 && window.BWMotionsVitrine2.pintar) window.BWMotionsVitrine2.pintar(a, f); } };   /* 14/12: cor de destaque e fundo trocáveis (fundo "" = transparente) */
})();
/* Biblioteca de motions da BW — parte 2 (14/12/2026). Mesmo formato da parte 1: {id, fam, nome, frase, dur, f(c, w, h, t)}.
   Técnicas genéricas de motion (rastro, recuo de câmera, parallax, passar do ponto, luzes, cascata…), desenho e código nossos. */
(() => {
  let AZ = "#1FB6FF", FU = "#0E1116"; const AZ2 = "#7FD8FF", AZE = "#0B6FB8", BR = "#EEF3F8", CI = "#2A2E36", CI2 = "#3A404A";
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo = (x) => 1 - Math.pow(1 - x, 3);
  const ei = (x) => x * x * x;
  const eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const back = (x, c = 1.7) => 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
  const mola = (x, f = 9, d = 6) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-d * x) * (Math.cos(f * x) + .7 * Math.sin(f * x)));
  const lerp = (a, b, p) => a + (b - a) * p;
  const rnd = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function caixa(c, x, y, w, h, cor, r, brilho) { c.save(); if (brilho) { c.shadowColor = AZ; c.shadowBlur = brilho; } c.fillStyle = cor; rr(c, x, y, w, h, r == null ? h * .18 : r); c.fill(); c.restore(); return window.__bwMoA ? window.__bwMoArea(c, x, y, w, h, r == null ? h * .18 : r, cor === AZ ? AZ : "") : false; }
  function pontos(c, w, h, dx = 0, dy = 0, a = .1, p = 12) { c.fillStyle = `rgba(255,255,255,${a})`; const ox = ((dx % p) + p) % p, oy = ((dy % p) + p) % p; for (let y = oy; y < h; y += p) for (let x = ox; x < w; x += p) c.fillRect(x, y, 1.2, 1.2); }
  function fundo(c, w, h) { if (!FU) return; c.fillStyle = FU; c.fillRect(0, 0, w, h); }
  /* o "cartão" padrão: bloco azul com bolinha e linhas, centrado em (0,0) */
  function cartao(c, cw, ch, cor = AZ, brilho = 16, claro = true) { if (caixa(c, -cw / 2, -ch / 2, cw, ch, cor, Math.min(cw, ch) * .16, brilho)) return; c.fillStyle = claro ? "rgba(255,255,255,.8)" : "rgba(255,255,255,.2)"; c.beginPath(); c.arc(-cw * .26, -ch * .1, Math.min(cw, ch) * .15, 0, 7); c.fill(); rr(c, -cw * .04, -ch * .2, cw * .3, ch * .1, ch * .05); c.fill(); rr(c, -cw * .04, 0, cw * .22, ch * .08, ch * .04); c.fill(); rr(c, -cw * .36, ch * .2, cw * .66, ch * .1, ch * .05); c.fill(); }
  /* uma "tela" de app (fundo para os recuos de câmera) */
  function tela(c, w, h, t) { c.fillStyle = "#151922"; c.fillRect(0, 0, w, h); pontos(c, w, h, 0, 0, .06); caixa(c, w * .06, h * .08, w * .88, h * .1, CI, 6);
    for (let i = 0; i < 3; i++) { c.save(); c.translate(w * (.2 + i * .3), h * .5); cartao(c, w * .26, h * .44, i === 1 ? AZ : CI2, i === 1 ? 14 : 0, i === 1); c.restore(); }
    caixa(c, w * .06, h * .8, w * .5, h * .07, CI, 5); }
  const L = [];
  const def = (id, fam, nome, frase, dur, f) => L.push({ id, fam, nome, frase, dur, f });

  /* ---------- MOTION BLUR (rastro) ---------- */
  function rastro(c, n, amostra, desenha) { const MA = window.__bwMoA, meu = MA && MA.fix == null; if (meu) MA.fix = MA.n++; try { rastro0(c, n, amostra, desenha); } finally { if (meu) MA.fix = null; } }
  function rastro0(c, n, amostra, desenha) { for (let k = n; k >= 0; k--) { const s = amostra(k / n); c.save(); c.globalAlpha = k ? .5 * (1 - k / (n + 1)) / n * 3 : 1; desenha(s); c.restore(); } }
  const mb = (id, nome, frase, dur, pos, n = 9) => def("mb-" + id, "Motion blur", nome, frase, dur, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h); const lag = .06;
    rastro(c, n, (k) => pos(Math.max(0, t - k * lag), w, h), (s) => { c.translate(s.x, s.y); c.rotate(s.r || 0); c.scale(s.s || 1, s.s || 1); cartao(c, w * .22, h * .34, AZ, 12); }); });
  const vaiVolta = (t, d) => { const u = (t % d) / d; return u < .5 ? eio(u * 2) : 1 - eio((u - .5) * 2); };
  mb("classico", "Rastro clássico", "Tudo o que passa rápido deixa um rastro curto: some a cara de computador.", 2.4, (t, w, h) => ({ x: lerp(w * .18, w * .82, vaiVolta(t, 2.4)), y: h / 2 }));
  mb("vertical", "Rastro na queda", "Despenca de cima e o rastro acompanha na vertical.", 2, (t, w, h) => ({ x: w / 2, y: lerp(-h * .3, h * .52, ei(seg(t, .1, .7))) - Math.sin(seg(t, .7, 1.1) * Math.PI) * h * .06 }));
  mb("giro", "Rastro de giro", "Gira rápido e o rastro segue o arco.", 2.2, (t, w, h) => ({ x: w / 2, y: h / 2, r: eio(seg(t, .2, 1.4)) * Math.PI * 4 }), 12);
  mb("zoom", "Rastro de zoom", "Vem na direção da câmera e o rastro abre para fora.", 2, (t, w, h) => ({ x: w / 2, y: h / 2, s: lerp(.15, 1.5, ei(seg(t, .2, 1.1))) }));
  def("mb-eco", "Motion blur", "Rastro em cópias", "Cópias apagando atrás do objeto: rastro mais gráfico.", 2.4, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h);
    for (let k = 5; k >= 0; k--) { const u = vaiVolta(Math.max(0, t - k * .09), 2.4); c.save(); c.globalAlpha = k ? .14 * (6 - k) / 5 : 1; c.translate(lerp(w * .2, w * .8, u), h / 2); cartao(c, w * .2, h * .32, k ? AZE : AZ, k ? 0 : 12); c.restore(); } });
  def("mb-obturador", "Motion blur", "Rastro curto × longo", "Em cima o rastro curto do cinema; embaixo o longo, de sonho.", 2.4, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h); const u = vaiVolta(t, 2.4);
    [[h * .3, 4, .03], [h * .72, 12, .07]].forEach(([y, n, lag]) => rastro(c, n, (k) => lerp(w * .15, w * .85, vaiVolta(Math.max(0, t - k * lag), 2.4)), (x) => { c.translate(x, y); cartao(c, w * .14, h * .22, AZ, 8); })); });

  /* ---------- PULLBACK (recuo de câmera) ---------- */
  const pb = (id, nome, frase, dur, cam) => def("pb-" + id, "Recuo de câmera", nome, frase, dur, (c, w, h, t) => { fundo(c, w, h); const k = cam(t, w, h); c.save(); c.translate(w / 2 + (k.x || 0), h / 2 + (k.y || 0)); c.rotate(k.r || 0); if (k.inc) c.transform(1, 0, k.inc, 1 - Math.abs(k.inc) * .3, 0, 0); c.scale(k.z, k.z); c.translate(-w / 2, -h / 2);
    if (k.camadas != null) { c.fillStyle = "#151922"; c.fillRect(0, 0, w, h); pontos(c, w, h, 0, 0, .06); c.restore(); c.save(); c.translate(w / 2, h / 2); c.scale(lerp(k.z, 1, .35) * k.z, lerp(k.z, 1, .35) * k.z); c.translate(-w / 2, -h / 2); for (let i = 0; i < 3; i++) { c.save(); c.translate(w * (.2 + i * .3), h * .5); cartao(c, w * .26, h * .44, i === 1 ? AZ : CI2, i === 1 ? 14 : 0, i === 1); c.restore(); } }
    else tela(c, w, h, t); c.restore(); if (k.vel) { c.fillStyle = `rgba(14,17,22,${k.vel})`; c.fillRect(0, 0, w, h); } c.strokeStyle = "rgba(255,255,255,.08)"; c.strokeRect(.5, .5, w - 1, h - 1); });
  const Z = (t, a, b, z0 = 3.2, e = eio) => lerp(z0, 1, e(seg(t, a, b)));
  pb("classico", "Recuo clássico", "A câmera se afasta e o resto da cena aparece.", 3, (t) => ({ z: Z(t, .2, 2.2) }));
  pb("revela", "Do detalhe ao todo", "Começa colado no cartão aceso e abre até a tela inteira.", 3.4, (t) => ({ z: Z(t, .4, 2.8, 5), x: lerp(0, 0, 0) }));
  pb("relampago", "Recuo num estalo", "Afasta de uma vez, com rastro, e assenta.", 2.6, (t) => ({ z: lerp(4, 1, eo(seg(t, .3, .7))), vel: .5 * Math.max(0, 1 - Math.abs(seg(t, .3, .7) - .3) * 3) }));
  pb("giro", "Recuo girando", "Afasta girando e endireita no fim, como câmera solta.", 3, (t) => ({ z: Z(t, .2, 2.3), r: (1 - eio(seg(t, .2, 2.3))) * -.6 }));
  pb("tilt3d", "Recuo inclinado", "Afasta enquanto a tela deita e levanta em perspectiva.", 3, (t) => ({ z: Z(t, .2, 2.3), inc: (1 - eio(seg(t, .2, 2.3))) * .5 }));
  pb("degraus", "Recuo em degraus", "Três recuos curtos, um a cada batida.", 3, (t) => ({ z: 3.4 - 0.8 * (eo(seg(t, .2, .55)) + eo(seg(t, .9, 1.25)) + eo(seg(t, 1.6, 1.95))) }));
  pb("passa", "Recuo que passa do ponto", "Afasta além do quadro e volta para o lugar.", 3, (t) => ({ z: lerp(3, 1, back(seg(t, .3, 1.8), 2.2)) }));
  pb("deriva", "Deriva lenta", "Um recuo quase imperceptível que deixa a cena viva.", 6, (t) => ({ z: lerp(1.25, 1, t / 6) }));
  pb("foco", "Recua e o foco chega", "Abre a cena embaçada e o foco assenta junto com o recuo.", 3, (t) => ({ z: Z(t, .2, 2.2), vel: .6 * (1 - eo(seg(t, .2, 2.2))) }));
  pb("arco", "Recuo em arco", "Afasta fazendo curva, não em linha reta.", 3, (t, w, h) => { const p = eio(seg(t, .2, 2.4)); return { z: lerp(3, 1, p), x: Math.sin(p * Math.PI) * w * .18, y: -Math.sin(p * Math.PI) * h * .1 }; });
  pb("camadas", "Recuo com camadas", "O fundo recua menos que a frente: dá profundidade.", 3, (t) => ({ z: Z(t, .2, 2.3, 2.6), camadas: 1 }));
  def("pb-vertigo", "Recuo de câmera", "Vertigem (dolly zoom)", "A frente fica do mesmo tamanho e o fundo se estica para trás.", 3.4, (c, w, h, t) => { fundo(c, w, h); const p = eio(seg(t, .2, 2.8)), zf = lerp(1, 2.2, p);
    c.save(); c.translate(w / 2, h / 2); c.scale(zf, zf); for (let i = 0; i < 9; i++) { const x = (i - 4) * w * .14; c.fillStyle = i % 2 ? CI : CI2; c.fillRect(x - w * .05, -h * .5, w * .1, h); } c.restore(); c.save(); c.translate(w / 2, h / 2); cartao(c, w * .28, h * .44, AZ, 18); c.restore(); });
  def("pb-celular", "Recuo de câmera", "A tela vira celular", "A tela cheia recua e vira a tela de um celular na mão.", 3.4, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h); const p = eio(seg(t, .3, 2.4)), z = lerp(1, .32, p), ph = h * .92;
    c.save(); c.translate(w / 2, h / 2); c.scale(z, z); c.globalAlpha = 1; if (p > .05) { c.save(); c.globalAlpha = p; caixa(c, -w / 2 - 22, -ph / 2 - h * .9, w + 44, h * 2.8, "#1A1D24", 60); c.restore(); } c.translate(-w / 2, -h / 2); c.save(); rr(c, 0, 0, w, h, 30 * p); c.clip(); tela(c, w, h, t); c.restore(); c.restore(); });

  /* ---------- PARALLAX ---------- */
  function morros(c, w, h, y0, amp, cor, dx, ph) { c.fillStyle = cor; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 6) c.lineTo(x, y0 - Math.sin((x + dx) * .012 + ph) * amp - Math.sin((x + dx) * .031 + ph * 2) * amp * .4); c.lineTo(w, h); c.closePath(); c.fill(); }
  const px = (id, nome, frase, dur, f) => def("px-" + id, "Parallax", nome, frase, dur, f);
  px("classico", "Camadas em velocidades", "O fundo anda devagar, a frente rápido: nasce a profundidade.", 6, (c, w, h, t) => { fundo(c, w, h); const v = t * 40;
    morros(c, w, h, h * .45, h * .08, "#1A2030", v * .2, 0); morros(c, w, h, h * .62, h * .09, "#232B3D", v * .5, 2); morros(c, w, h, h * .8, h * .08, AZE, v, 4); c.save(); c.translate(w * .5, h * .72 - Math.abs(Math.sin(t * 5)) * h * .05); cartao(c, w * .16, h * .22, AZ, 14); c.restore(); });
  px("vertical", "Parallax subindo", "Subindo: o fundo anda devagar e a frente passa rápido.", 5, (c, w, h, t) => { fundo(c, w, h); const R = rnd(3);
    [[.25, 4, CI2], [.6, 4, AZE], [1.2, 3, AZ]].forEach(([vel, n, cor], j) => { for (let i = 0; i < n * 3; i++) { const x = R() * w, y = ((R() * h * 2 - t * 60 * vel) % (h * 1.4) + h * 1.4) % (h * 1.4) - h * .2, s = (4 + j * 4) * (1 + R() * .6); c.globalAlpha = .45 + j * .27; caixa(c, x - s, y - s * .7, s * 2, s * 1.4, cor, 4, j === 2 ? 8 : 0); } }); c.globalAlpha = 1; });
  px("profundidade", "Parallax na aproximação", "Na aproximação cada camada cresce no seu ritmo; a da frente explode.", 3.2, (c, w, h, t) => { fundo(c, w, h); const p = eio(seg(t, .2, 2.6));
    [[1, .25, CI], [1.6, .5, CI2], [3.5, 1, AZ]].forEach(([zf, k, cor], j) => { const z = 1 + p * (zf - 1); c.save(); c.translate(w / 2, h / 2); c.scale(z, z); for (let i = -1; i <= 1; i++) { if (j === 2 && i) continue; c.save(); c.translate(i * w * .32 * k + (j === 2 ? 0 : 0), (j - 1) * h * .12); cartao(c, w * .2 * (.6 + k * .4), h * .3 * (.6 + k * .4), cor, j === 2 ? 14 : 0, j === 2); c.restore(); } c.restore(); }); });
  px("oposto", "Frente e fundo opostos", "Frente e fundo andam para lados contrários: parece girar em volta.", 4, (c, w, h, t) => { fundo(c, w, h); const u = Math.sin(t / 4 * Math.PI * 2);
    for (let i = 0; i < 7; i++) caixa(c, w * (i * .17 - .05) - u * w * .08, h * .15, w * .12, h * .3, CI, 6); c.save(); c.translate(w / 2, h * .55); cartao(c, w * .26, h * .4, AZ, 16); c.restore(); for (let i = 0; i < 5; i++) caixa(c, w * (i * .26 - .1) + u * w * .16, h * .82, w * .18, h * .22, CI2, 8); });
  px("desfoque", "Parallax com foco", "O fundo, que anda devagar, também fica embaçado.", 6, (c, w, h, t) => { fundo(c, w, h); const v = t * 30;
    for (let k = 0; k < 4; k++) { c.globalAlpha = .22; morros(c, w, h, h * .5, h * .1, "#2B3448", v * .2 + k * 6 - 9, 1); } c.globalAlpha = 1; morros(c, w, h, h * .82, h * .06, AZE, v, 3); c.save(); c.translate(w * .5, h * .55); cartao(c, w * .22, h * .32, AZ, 14); c.restore(); });
  px("infinito", "Faixas sem fim", "Faixas que nunca acabam, cada uma na sua velocidade.", 4, (c, w, h, t) => { fundo(c, w, h);
    for (let j = 0; j < 4; j++) { const vel = (j % 2 ? -1 : 1) * (30 + j * 22), y = h * (.14 + j * .22), cw = w * .2; for (let i = -1; i < 7; i++) { const x = ((i * cw * 1.15 + t * vel) % (cw * 1.15 * 6) + cw * 1.15 * 6) % (cw * 1.15 * 6) - cw; if (window.__bwMoA) window.__bwMoA.fix = j * 6 + ((i % 6) + 6) % 6; caixa(c, x, y, cw, h * .16, (i + j) % 4 ? CI : AZ, 6, (i + j) % 4 ? 0 : 10); } } if (window.__bwMoA) window.__bwMoA.fix = null; });
  px("tilt3d", "Cartão inclinando", "O cartão inclina e as peças de dentro flutuam em alturas diferentes.", 4, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h); const a = Math.sin(t / 4 * Math.PI * 2), b = Math.cos(t / 4 * Math.PI * 2) * .6, cw = w * .5, ch = h * .66;
    c.save(); c.translate(w / 2, h / 2); c.transform(1 - Math.abs(a) * .12, b * .08, a * .12, 1 - Math.abs(b) * .1, 0, 0); caixa(c, -cw / 2, -ch / 2, cw, ch, "#1B2130", 16);
    [[0, AZ, 1], [1, BR, 2.2], [2, AZ2, 3.4]].forEach(([i, cor, z]) => { c.save(); c.translate(a * z * 6, b * z * 6); if (i === 0) caixa(c, -cw * .4, -ch * .38, cw * .8, ch * .34, cor, 10, 10); else if (i === 1) { c.fillStyle = cor; c.beginPath(); c.arc(-cw * .26, ch * .16, ch * .1, 0, 7); c.fill(); } else caixa(c, -cw * .1, ch * .1, cw * .46, ch * .1, cor, 6); c.restore(); }); c.restore(); });
  px("foto25d", "Foto 2.5D", "A pessoa recortada anda mais que o cenário: a foto parada vira cena.", 5, (c, w, h, t) => { fundo(c, w, h); const u = Math.sin(t / 5 * Math.PI * 2), z = 1 + (Math.sin(t / 5 * Math.PI) * .06);
    c.save(); c.translate(w / 2 - u * w * .02, h / 2); c.scale(z, z); c.translate(-w / 2, -h / 2); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1C2A44"); g.addColorStop(1, "#0D121C"); c.fillStyle = g; c.fillRect(-20, -20, w + 40, h + 40); morros(c, w, h, h * .7, h * .06, "#18223A", 0, 1); c.restore();
    c.save(); c.translate(w / 2 + u * w * .06, h * .2); c.fillStyle = AZ; c.shadowColor = AZ; c.shadowBlur = 14; c.beginPath(); c.arc(0, h * .14, h * .1, 0, 7); c.fill(); rr(c, -h * .16, h * .27, h * .32, h * .6, h * .14); c.fill(); c.restore(); });
  px("orbita", "Órbita", "Peças girando em volta: as de perto maiores e mais rápidas.", 6, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h); const it = [];
    for (let i = 0; i < 6; i++) { const a = t * .9 + i / 6 * Math.PI * 2, z = Math.sin(a); it.push({ x: w / 2 + Math.cos(a) * w * .34, y: h / 2 + z * h * .14, s: .6 + (z + 1) * .4, z }); } it.sort((p, q) => p.z - q.z);
    it.forEach((p, i) => { if (p.z > 0 && i === it.length - 1) { c.save(); c.translate(w / 2, h / 2); cartao(c, w * .14, h * .22, CI2, 0, false); c.restore(); } c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s); c.globalAlpha = .45 + .55 * (p.z + 1) / 2; caixa(c, -w * .05, -w * .05, w * .1, w * .1, AZ, 10, p.z > .5 ? 12 : 0); c.restore(); }); });
  px("subida", "Subida em escada", "As peças sobem em ritmos diferentes e se reacomodam.", 3.4, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h);
    for (let i = 0; i < 5; i++) { const p = eio(seg(t, .2 + i * .12, 1.6 + i * .08)), y = lerp(h * 1.3, h * (.68 - i * .1), p); caixa(c, w * (.1 + i * .17), y, w * .14, h * .6, i === 4 ? AZ : CI2, 8, i === 4 ? 14 : 0); } });

  /* ---------- OVERSHOOT (passa do ponto) ---------- */
  const ov = (id, nome, frase, dur, f) => def("ov-" + id, "Passa do ponto", nome, frase, dur, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h); f(c, w, h, t); });
  const entra = (c, w, h, p, extra) => { c.save(); c.translate(lerp(-w * .3, w / 2, p), h / 2); if (extra) extra(c); cartao(c, w * .26, h * .4, AZ, 16); c.restore(); };
  ov("back", "Passa uma vez", "Passa do lugar uma vez só e volta firme.", 2.2, (c, w, h, t) => entra(c, w, h, back(seg(t, .2, 1.1))));
  ov("elastico", "Mola elástica", "Balança três vezes antes de parar: leve e divertido.", 2.6, (c, w, h, t) => entra(c, w, h, mola(seg(t, .2, 1.8), 14, 4)));
  ov("micro", "Passa um tiquinho", "Passa só um pouco e assenta: acabamento fino.", 2, (c, w, h, t) => entra(c, w, h, back(seg(t, .2, 1), .5)));
  ov("quique", "Quica no chão", "Cai e quica no chão até parar.", 2.6, (c, w, h, t) => { c.fillStyle = CI; c.fillRect(0, h * .84, w, h * .16); const p = seg(t, .1, 2), b = Math.abs(Math.cos(p * Math.PI * 3.5)) * Math.pow(1 - p, 2); c.save(); c.translate(w / 2, h * .84 - h * .14 - b * h * .62); cartao(c, w * .2, h * .28, AZ, 14); c.restore(); });
  ov("squash", "Amassa e estica", "Estica na queda e amassa no chão: o objeto tem peso.", 2.2, (c, w, h, t) => { c.fillStyle = CI; c.fillRect(0, h * .84, w, h * .16); const u = (t % 1.1) / 1.1, y = Math.abs(Math.sin(u * Math.PI)), sq = y < .12 ? 1 - (.12 - y) * 3 : 1 + (1 - y) * .3 * (y > .2 ? 1 : 0);
    const r = h * .12; c.save(); c.translate(w / 2, h * .84 - r * sq - y * h * .5); c.scale(1 / sq, sq); c.fillStyle = AZ; c.shadowColor = AZ; c.shadowBlur = 14; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); });
  ov("followthrough", "Cauda atrasada", "A peça para e as partes de trás ainda chegam depois.", 2.4, (c, w, h, t) => { for (let k = 2; k >= 0; k--) { const p = back(seg(t, .2 + k * .12, 1.2 + k * .12), 1.4); c.save(); c.translate(lerp(-w * .3, w * (.5 - k * .03), p), h / 2 + k * h * .03); c.globalAlpha = k ? .5 : 1; cartao(c, w * .26 - k * 6, h * .4 - k * 6, k ? AZE : AZ, k ? 0 : 16); c.restore(); } });
  ov("gelatina", "Gelatina", "Ao chegar, treme e entorta como gelatina.", 2.4, (c, w, h, t) => { const p = eo(seg(t, .2, .7)), j = Math.exp(-5 * seg(t, .7, 2)) * Math.sin(seg(t, .7, 2) * 30) * (t > .7 ? 1 : 0); entra(c, w, h, p, (cc) => cc.transform(1 + j * .12, 0, j * .25, 1 - j * .12, 0, 0)); });
  ov("antecipa", "Recua antes de ir", "Puxa um pouco para trás, dispara e passa no fim.", 2.4, (c, w, h, t) => { const a = Math.sin(seg(t, .2, .6) * Math.PI) * -.12, p = t < .6 ? a : back(seg(t, .6, 1.4), 2); c.save(); c.translate(lerp(w * .25, w * .62, cl(p, -.3, 1.3)), h / 2); cartao(c, w * .24, h * .38, AZ, 16); c.restore(); });
  ov("rotacao", "Gira e passa", "Gira até o ângulo, passa e volta.", 2.2, (c, w, h, t) => { c.save(); c.translate(w / 2, h / 2); c.rotate(lerp(-Math.PI * .9, .2, back(seg(t, .2, 1.2), 2.4)) - .2 * 0); cartao(c, w * .26, h * .4, AZ, 16); c.restore(); });
  ov("flip3d", "Vira como carta", "Vira como carta de baralho e balança ao parar de frente.", 2.4, (c, w, h, t) => { const p = mola(seg(t, .2, 1.8), 10, 5), ang = (1 - p) * Math.PI, sx = Math.cos(ang); c.save(); c.translate(w / 2, h / 2); c.scale(Math.abs(sx) < .02 ? .02 : sx, 1); cartao(c, w * .26, h * .4, sx > 0 ? AZ : CI2, sx > 0 ? 16 : 0, sx > 0); c.restore(); });
  ov("estica", "Estica no caminho", "Estica na direção do movimento e encolhe ao chegar.", 2, (c, w, h, t) => { const u = seg(t, .2, 1), p = back(u, 1.4), v = Math.sin(u * Math.PI) * (u < 1 ? 1 : 0); entra(c, w, h, p, (cc) => cc.scale(1 + v * .6, 1 - v * .25)); });
  ov("ima", "Puxado pelo ímã", "Chega devagar e, perto do lugar, é puxado e trava com um tranco.", 2.6, (c, w, h, t) => { const u = seg(t, .2, 2), p = u < .7 ? u * .7 : .49 + .51 * back(seg(u, .7, 1), 2.5); caixa(c, w / 2 - w * .15, h / 2 - h * .22, w * .3, h * .44, "rgba(31,182,255,.12)", 14); entra(c, w, h, p); });
  ov("cascata", "Passa do ponto em fila", "Cada peça passa do ponto e volta, uma depois da outra.", 2.6, (c, w, h, t) => { for (let i = 0; i < 4; i++) { const p = back(seg(t, .2 + i * .14, .9 + i * .14), 2); c.save(); c.translate(w * (.2 + i * .2), lerp(h * 1.2, h / 2, p)); cartao(c, w * .16, h * .32, i === 3 ? AZ : CI2, i === 3 ? 12 : 0, i === 3); c.restore(); } });
  ov("blur", "Chega com rastro", "Entra rápido com rastro e balança limpo no final.", 2.4, (c, w, h, t) => { const pos = (tt) => back(seg(tt, .2, 1.1), 1.8); for (let k = 6; k >= 0; k--) { const tt = t - k * .03, u = seg(tt, .2, .7); if (k && (u <= 0 || u >= 1)) continue; c.save(); c.globalAlpha = k ? .1 : 1; c.translate(lerp(-w * .3, w / 2, pos(tt)), h / 2); cartao(c, w * .26, h * .4, AZ, k ? 0 : 16); c.restore(); } });

  /* ---------- LUZES ---------- */
  const lz = (id, fam, nome, frase, dur, f) => def(id, fam, nome, frase, dur, f);
  const centro = (c, w, h, cw = .34, ch = .5, br = 0) => { c.save(); c.translate(w / 2, h / 2); cartao(c, w * cw, h * ch, "#1E2533", br, false); c.restore(); };
  lz("grao", "Grão de filme", "Grão fino de filme", "Um grão miúdo, quase invisível, tira o plástico da imagem.", 1, (c, w, h, t) => { fundo(c, w, h); c.save(); c.translate(w / 2, h / 2); cartao(c, w * .34, h * .5, AZ, 14); c.restore(); const R = rnd(Math.floor(t * 24)); for (let i = 0; i < w * h / 60; i++) { c.fillStyle = R() > .5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.18)"; c.fillRect(R() * w, R() * h, 1.3, 1.3); } });
  lz("pisca", "Glow", "Acende com falha", "Pisca como lâmpada pegando e fica acesa.", 2.6, (c, w, h, t) => { fundo(c, w, h); const on = t > 1.4 || [.2, .35, .62, .7, 1.05].some((a) => t > a && t < a + .07) ? 1 : .12; c.save(); c.translate(w / 2, h / 2); c.globalAlpha = .3 + .7 * on; cartao(c, w * .34, h * .5, AZ, on > .5 ? 26 : 0, on > .5); c.restore(); });
  const borda = (c, w, h, cw, ch, cb) => { const x = w / 2 - w * cw / 2, y = h / 2 - h * ch / 2; c.save(); rr(c, x, y, w * cw, h * ch, h * ch * .16); cb(x, y, w * cw, h * ch); c.restore(); };
  lz("contorno", "Contorno aceso", "Luz correndo na borda", "Uma luz corre pela borda do cartão.", 2.4, (c, w, h, t) => { fundo(c, w, h); centro(c, w, h); borda(c, w, h, .34, .5, (x, y, ww, hh) => { const per = 2 * (ww + hh); c.lineWidth = 2.5; c.strokeStyle = AZ; c.shadowColor = AZ; c.shadowBlur = 10; c.setLineDash([per * .25, per]); c.lineDashOffset = -(t / 2.4) * per; c.stroke(); }); });
  lz("contorno-acende", "Contorno aceso", "Borda que acende inteira", "A borda toda acende de uma vez e apaga devagar.", 2.4, (c, w, h, t) => { fundo(c, w, h); centro(c, w, h); const a = t < .3 ? 0 : Math.exp(-2 * (t - .3)); borda(c, w, h, .34, .5, () => { c.lineWidth = 2.5; c.strokeStyle = `rgba(31,182,255,${.15 + .85 * a})`; c.shadowColor = AZ; c.shadowBlur = 24 * a; c.stroke(); }); });
  lz("contorno-quinas", "Contorno aceso", "Quinas que brilham", "As quinas brilham mais que os lados, como vidro.", 3, (c, w, h, t) => { fundo(c, w, h); centro(c, w, h); borda(c, w, h, .34, .5, (x, y, ww, hh) => { const g = c.createLinearGradient(x, y, x + ww, y + hh), s = (Math.sin(t * 2) + 1) / 2; g.addColorStop(0, AZ2); g.addColorStop(.3 + s * .1, "rgba(31,182,255,.08)"); g.addColorStop(.7 - s * .1, "rgba(31,182,255,.08)"); g.addColorStop(1, AZ2); c.lineWidth = 2.5; c.strokeStyle = g; c.stroke(); }); });
  const faixaLuz = (c, w, h, pos, larg, vert, a = .55) => { c.save(); c.translate(w / 2, h / 2); rr(c, -w * .17, -h * .25, w * .34, h * .5, h * .08); c.clip(); c.translate(-w / 2, -h / 2); c.rotate(vert ? 0 : -.35); const g = vert ? c.createLinearGradient(0, pos - larg, 0, pos + larg) : c.createLinearGradient(pos - larg, 0, pos + larg, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, `rgba(200,240,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(-w, -h, w * 3, h * 3); c.restore(); };
  lz("faixa", "Faixa de luz", "Brilho atravessando", "Uma faixa de luz atravessa o cartão.", 2.2, (c, w, h, t) => { fundo(c, w, h); c.save(); c.translate(w / 2, h / 2); cartao(c, w * .34, h * .5, AZ, 12); c.restore(); faixaLuz(c, w, h, lerp(-w * .1, w * 1.1, seg(t, .2, 1.2)), w * .06, false); });
  lz("faixa-dupla", "Faixa de luz", "Faixa dupla", "Uma faixa larga e outra fina passam em seguida.", 2.2, (c, w, h, t) => { fundo(c, w, h); c.save(); c.translate(w / 2, h / 2); cartao(c, w * .34, h * .5, AZ, 12); c.restore(); faixaLuz(c, w, h, lerp(-w * .1, w * 1.1, seg(t, .2, 1.1)), w * .07, false); faixaLuz(c, w, h, lerp(-w * .1, w * 1.1, seg(t, .45, 1.35)), w * .02, false, .8); });
  lz("faixa-lenta", "Faixa de luz", "Luz larga e lenta", "Uma luz larga e macia passa devagar: clima de luxo.", 4, (c, w, h, t) => { fundo(c, w, h); c.save(); c.translate(w / 2, h / 2); cartao(c, w * .34, h * .5, "#C9A55A", 0); c.restore(); faixaLuz(c, w, h, lerp(-w * .2, w * 1.2, eio(seg(t, .2, 3.4))), w * .18, false, .35); });
  lz("faixa-vertical", "Faixa de luz", "Faixa descendo", "A faixa de luz desce pelo cartão.", 2.2, (c, w, h, t) => { fundo(c, w, h); c.save(); c.translate(w / 2, h / 2); cartao(c, w * .34, h * .5, AZ, 12); c.restore(); faixaLuz(c, w, h, lerp(h * .1, h * .9, seg(t, .2, 1.3)), h * .06, true); });
  const foco = (c, w, h, x, y, r, a = .7) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(170,225,255,${a})`); g.addColorStop(1, "rgba(170,225,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  const tres = (c, w, h, ac) => { for (let i = 0; i < 3; i++) { c.save(); c.translate(w * (.22 + i * .28), h * .55); cartao(c, w * .2, h * .34, i === ac ? AZ : CI2, i === ac ? 12 : 0, i === ac); c.restore(); } };
  lz("holofote-varre", "Holofote", "Holofote que procura", "O holofote passa por todos e para no principal.", 3.4, (c, w, h, t) => { fundo(c, w, h); const x = t < 2 ? lerp(w * .1, w * .9, Math.sin(seg(t, 0, 2) * Math.PI)) : w * .5; c.fillStyle = "rgba(0,0,0,.45)"; tres(c, w, h, t > 2.1 ? 1 : -1); c.fillRect(0, 0, w, h); c.globalCompositeOperation = "lighter"; foco(c, w, h, x, h * .55, h * .4, .45); c.globalCompositeOperation = "source-over"; });
  lz("holofote-dois", "Holofote", "Dois focos se cruzando", "Dois holofotes se cruzam e se juntam no centro.", 3, (c, w, h, t) => { fundo(c, w, h); centro(c, w, h, .3, .46); const p = eio(seg(t, .2, 2.2)), o = Math.sin(p * Math.PI) * w * .25; c.globalCompositeOperation = "lighter"; foco(c, w, h, lerp(w * .1, w * .5, p) + o * .2, h * .5, h * .35, .35); foco(c, w, h, lerp(w * .9, w * .5, p) - o * .2, h * .5, h * .35, .35); c.globalCompositeOperation = "source-over"; });
  lz("ambiente", "Luz ambiente", "Luz passeando no fundo", "Uma luz suave anda no fundo e dá vida à cena parada.", 6, (c, w, h, t) => { fundo(c, w, h); foco(c, w, h, w / 2 + Math.cos(t * 1.05) * w * .35, h / 2 + Math.sin(t * 1.3) * h * .3, h * .7, .22); centro(c, w, h); });
  lz("ambiente-cantos", "Luz ambiente", "Luz nos cantos", "Luzes suaves respirando nos cantos da tela.", 4, (c, w, h, t) => { fundo(c, w, h); [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y], i) => foco(c, w, h, x, y, h * .7, .16 + .14 * Math.sin(t * 1.6 + i * 1.5))); centro(c, w, h); });
  const brilhos = (c, w, h, t, n, mov) => { const R = rnd(11); for (let i = 0; i < n; i++) { const p = mov(R, i, t), a = .3 + .7 * Math.abs(Math.sin(t * 1.5 + i)); c.fillStyle = `rgba(160,225,255,${a})`; c.shadowColor = AZ; c.shadowBlur = 6; c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); c.fill(); } c.shadowBlur = 0; };
  lz("graos-luz", "Grãos de luz", "Partículas de luz no ar", "Partículas de luz flutuando no ar.", 6, (c, w, h, t) => { fundo(c, w, h); centro(c, w, h); brilhos(c, w, h, t, 40, (R, i, tt) => { const x = R() * w, y = R() * h, s = .4 + R(); return [(x + Math.sin(tt * .5 + i) * 14) % w, ((y - tt * 8 * s) % h + h) % h, 1 + s * 1.6]; }); });
  lz("graos-poeira", "Grãos de luz", "Poeira girando", "Partículas girando devagar num redemoinho.", 8, (c, w, h, t) => { fundo(c, w, h); centro(c, w, h); brilhos(c, w, h, t, 50, (R, i, tt) => { const r = R() * h * .5 + 10, a = R() * 7 + tt * (.3 + 20 / r); return [w / 2 + Math.cos(a) * r * 1.4, h / 2 + Math.sin(a) * r * .7, 1 + R() * 1.5]; }); });
  const vinheta = (c, w, h, k) => { const g = c.createRadialGradient(w / 2, h / 2, h * (.2 + .4 * (1 - k)), w / 2, h / 2, h * (.8 + .4 * (1 - k))); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.92)"); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  lz("vinheta-respira", "Vinheta", "Vinheta respirando", "A borda escura fecha e abre devagar, puxando o olho.", 4, (c, w, h, t) => { fundo(c, w, h); tela(c, w, h, t); vinheta(c, w, h, (Math.sin(t / 4 * Math.PI * 2) + 1) / 2 * .6); });
  lz("vinheta-forte", "Vinheta", "Vinheta túnel", "Só o centro aceso: clima de suspense.", 3, (c, w, h, t) => { fundo(c, w, h); tela(c, w, h, t); vinheta(c, w, h, .7 + .3 * eio(seg(t, .2, 1.8))); vinheta(c, w, h, .9); });
  lz("reflexo", "Reflexo no chão", "Reflexo no piso", "O objeto se espelha num piso brilhante.", 4, (c, w, h, t) => { fundo(c, w, h); const y0 = h * .66, b = Math.sin(t * 1.6) * h * .03; c.fillStyle = "#151A22"; c.fillRect(0, y0, w, h - y0); c.save(); c.translate(w / 2, y0 - h * .22 + b); cartao(c, w * .26, h * .36, AZ, 16); c.restore();
    c.save(); c.translate(w / 2, y0 + h * .22 - b); c.scale(1, -1); c.globalAlpha = .25; cartao(c, w * .26, h * .36, AZ, 0); c.restore(); const g = c.createLinearGradient(0, y0, 0, h); g.addColorStop(0, "rgba(21,26,34,0)"); g.addColorStop(1, "rgba(21,26,34,1)"); c.fillStyle = g; c.fillRect(0, y0, w, h - y0); });
  lz("barril", "Lente grande-angular", "Lente que abaula", "O que está longe do centro curva para fora e ganha volume.", 4, (c, w, h, t) => { fundo(c, w, h); const k = .18 + .12 * Math.sin(t / 4 * Math.PI * 2), q = (x, y) => { const dx = (x - w / 2) / w, dy = (y - h / 2) / h, r = dx * dx + dy * dy; return [w / 2 + dx * w * (1 + k * r * 4), h / 2 + dy * h * (1 + k * r * 4)]; };
    c.strokeStyle = "rgba(31,182,255,.55)"; c.lineWidth = 1.2; for (let i = -6; i <= 6; i++) { c.beginPath(); for (let j = -10; j <= 10; j++) { const p = q(w / 2 + i * w * .09, h / 2 + j * h * .06); j === -10 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); } c.stroke(); c.beginPath(); for (let j = -10; j <= 10; j++) { const p = q(w / 2 + j * w * .06, h / 2 + i * h * .09); j === -10 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]); } c.stroke(); } c.save(); c.translate(w / 2, h / 2); cartao(c, w * .24, h * .34, AZ, 14); c.restore(); });
  lz("onda-clique", "Onda de clique", "Disco de luz no clique", "No clique, um disco de luz sai do botão e se desfaz em anéis.", 2.4, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h); const p = seg(t, .6, 1.8), bx = w / 2, by = h / 2, pr = t > .5 && t < .7 ? .92 : 1;
    if (p > 0 && p < 1) { c.fillStyle = `rgba(31,182,255,${.35 * (1 - p)})`; c.beginPath(); c.arc(bx, by, p * w * .5, 0, 7); c.fill(); c.strokeStyle = `rgba(127,216,255,${1 - p})`; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, p * w * .62, 0, 7); c.stroke(); }
    c.save(); c.translate(bx, by); c.scale(pr, pr); caixa(c, -w * .16, -h * .09, w * .32, h * .18, AZ, h * .09, 14); c.fillStyle = "#06121C"; c.font = `800 ${h * .07}px Inter, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("COMEÇAR", 0, 1); c.restore();
    const cx = lerp(w * .85, bx + w * .04, eo(seg(t, 0, .5))), cy = lerp(h * .9, by + h * .04, eo(seg(t, 0, .5))); c.fillStyle = BR; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 11, cy + 4); c.lineTo(cx + 4, cy + 11); c.closePath(); c.fill(); });

  /* ---------- CASCATA ---------- */
  const grade = (c, w, h, t, atraso, desenha, cols = 5, lins = 3) => { const MA = window.__bwMoA; if (MA && MA.qtd) cols = Math.max(2, Math.min(7, MA.qtd)); const cw = w * .8 / cols, ch = h * .7 / lins; for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) { const a = atraso(i, j, cols, lins); c.save(); c.translate(w * .1 + cw * (i + .5), h * .15 + ch * (j + .5)); if (MA) MA.fix = j * cols + i; desenha(seg(t, a, a + .6), i, j, cw * .84, ch * .8); c.restore(); } if (MA) MA.fix = null; };
  const peca = (c, p, cw, ch, k) => { if (p <= 0) return; c.globalAlpha = cl(p * 2); c.translate(0, (1 - eo(p)) * ch * .7); caixa(c, -cw / 2, -ch / 2, cw, ch, k ? AZ : CI2, 6, k ? 10 : 0); };
  const cs = (id, nome, frase, dur, atraso, des) => def("cs-" + id, "Cascata", nome, frase, dur, (c, w, h, t) => { fundo(c, w, h); grade(c, w, h, t, atraso, des || ((p, i, j, cw, ch) => peca(c, p, cw, ch, (i + j) % 4 === 0))); });
  cs("classico", "Cascata em fila", "O mesmo movimento em cada peça, com um atraso pequeno entre elas.", 3, (i, j, n) => .2 + (j * n + i) * .07);
  cs("centro", "Do centro para fora", "Começa no meio e abre em ondas.", 3, (i, j, n, m) => .2 + Math.hypot(i - (n - 1) / 2, j - (m - 1) / 2) * .22);
  cs("aleatoria", "Ordem sorteada", "Cada peça entra numa hora, sem padrão: fica orgânico.", 3, (i, j) => .2 + rnd(i * 7 + j * 13)() * 1.2);
  cs("diagonal", "Cascata em diagonal", "Do canto até o canto oposto, peça por peça.", 3, (i, j) => .2 + (i + j) * .14);
  cs("mola", "Cascata com mola", "Cada peça chega balançando um pouco.", 3, (i, j, n) => .2 + (j * n + i) * .07, null);
  L[L.length - 1].f = (c, w, h, t) => { fundo(c, w, h); grade(c, w, h, t, (i, j, n) => .2 + (j * n + i) * .07, (p, i, j, cw, ch) => { if (p <= 0) return; const s = mola(p, 12, 5); c.scale(s, s); caixa(c, -cw / 2, -ch / 2, cw, ch, (i + j) % 4 ? CI2 : AZ, 6, (i + j) % 4 ? 0 : 10); }); };
  def("cs-desfoque", "Cascata", "Cascata ganhando foco", "Entram embaçadas e ganham foco uma de cada vez.", 3, (c, w, h, t) => { fundo(c, w, h); grade(c, w, h, t, (i, j, n) => .2 + (j * n + i) * .07, (p, i, j, cw, ch) => { if (p <= 0) return; const b = (1 - eo(p)) * 6, k = (i + j) % 4 === 0; for (let q = 0; q < (b > .5 ? 4 : 1); q++) { c.save(); c.globalAlpha = (b > .5 ? .3 : 1) * cl(p * 2); c.translate((q % 2 ? 1 : -1) * b * (q > 1 ? 1 : .5), (q > 1 ? 1 : -1) * b * .5); caixa(c, -cw / 2, -ch / 2, cw, ch, k ? AZ : CI2, 6); c.restore(); } }); });
  def("cs-saida", "Cascata", "Entra e sai em cascata", "Entra em cascata e sai em cascata, na ordem contrária.", 3.6, (c, w, h, t) => { fundo(c, w, h); grade(c, w, h, t, (i, j, n) => .2 + (j * n + i) * .06, (p, i, j, cw, ch) => { const o = (2 - j) * 5 + (4 - i), s = 1 - seg(t, 2.1 + o * .05, 2.5 + o * .05); peca(c, p * s, cw, ch, (i + j) % 4 === 0); }); });

  /* ---------- INTERFACE E PESO ---------- */
  def("ui-arraste", "Interface", "Arrastar e soltar", "O cartão é pego, levanta, viaja e cai no lugar.", 3.2, (c, w, h, t) => { fundo(c, w, h); pontos(c, w, h); const a = [w * .25, h * .5], b = [w * .75, h * .5], up = seg(t, .4, .7) - seg(t, 1.8, 2.1), p = eio(seg(t, .7, 1.8));
    c.setLineDash([5, 5]); c.strokeStyle = "rgba(255,255,255,.2)"; [a, b].forEach((q) => { rr(c, q[0] - w * .13, q[1] - h * .2, w * .26, h * .4, 12); c.stroke(); }); c.setLineDash([]);
    const x = lerp(a[0], b[0], p), y = lerp(a[1], b[1], p) - up * h * .06 - Math.sin(p * Math.PI) * h * .1; c.save(); c.translate(x, y); c.rotate(up * .06 * (p < 1 ? 1 : 0)); c.scale(1 + up * .06, 1 + up * .06); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 6 + up * 20; c.shadowOffsetY = up * 14; cartao(c, w * .24, h * .38, AZ, 0); c.restore();
    c.fillStyle = BR; c.beginPath(); c.moveTo(x + 6, y + 6); c.lineTo(x + 18, y + 10); c.lineTo(x + 10, y + 18); c.closePath(); c.fill(); });
  def("peso-agua", "Peso e gravidade", "Mergulho na água", "O cartão cai, bate na água, respinga, afunda e volta boiando.", 3.6, (c, w, h, t) => { fundo(c, w, h); const ag = h * .6, u = seg(t, .1, .7), y = u < 1 ? lerp(-h * .3, ag, u * u) : ag + Math.sin(seg(t, .7, 3) * Math.PI * 2.5) * Math.exp(-2 * seg(t, .7, 3)) * h * .12;
    c.save(); c.translate(w / 2, y - h * .1); cartao(c, w * .24, h * .32, AZ, 14); c.restore(); const g = c.createLinearGradient(0, ag, 0, h); g.addColorStop(0, "rgba(11,111,184,.75)"); g.addColorStop(1, "rgba(6,18,28,.95)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 5) c.lineTo(x, ag + Math.sin(x * .04 + t * 3) * 2 + (t > .7 ? Math.sin(x * .05 - t * 8) * Math.exp(-2 * (t - .7)) * 6 * Math.exp(-Math.abs(x - w / 2) * .01) : 0)); c.lineTo(w, h); c.fill();
    if (t > .7 && t < 1.6) { const R = rnd(4), k = seg(t, .7, 1.6); for (let i = 0; i < 16; i++) { const vx = (R() - .5) * w * .5, vy = -(.4 + R()) * h * .5; c.fillStyle = `rgba(127,216,255,${1 - k})`; c.beginPath(); c.arc(w / 2 + vx * k, ag + vy * k + h * 1.1 * k * k, 2.5, 0, 7); c.fill(); } } });
  def("peso-pesado", "Peso e gravidade", "Leve × pesado", "Em cima o leve cai devagar e quica muito; embaixo o pesado cai seco.", 3, (c, w, h, t) => { fundo(c, w, h); c.fillStyle = CI; c.fillRect(0, h * .46, w, 3); c.fillRect(0, h * .92, w, 3);
    const leve = seg(t, .2, 2.6), bl = Math.abs(Math.cos(leve * Math.PI * 4)) * Math.pow(1 - leve, 1.2); c.save(); c.translate(w * .5, h * .46 - h * .08 - bl * h * .32); cartao(c, w * .14, h * .16, AZ2, 8); c.restore();
    const ps = seg(t, .2, .55), yp = ps < 1 ? lerp(h * .5, h * .92 - h * .1, ps * ps) : h * .92 - h * .1 + Math.sin(seg(t, .55, .8) * Math.PI) * 3; c.save(); c.translate(w * .5, yp); cartao(c, w * .2, h * .2, AZE, 0); c.restore(); });
  def("fundo-topo", "Fundos animados", "Curvas de nível", "Ondas fortes viram curvas de nível, como num mapa.", 6, (c, w, h, t) => { fundo(c, w, h); c.lineWidth = 1.1;
    for (let k = 0; k < 14; k++) { c.strokeStyle = k % 4 ? "rgba(31,182,255,.35)" : AZ; c.beginPath(); for (let a = 0; a <= 64; a++) { const an = a / 64 * Math.PI * 2, r = (14 + k * 13) * (1 + .25 * Math.sin(an * 3 + t * .6 + k * .2) + .12 * Math.sin(an * 5 - t * .4)); const x = w * .5 + Math.cos(an) * r * 1.5, y = h * .55 + Math.sin(an) * r; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.stroke(); } });

  window.BWMotionsVitrine2 = { lista: L, pintar(a, f) { AZ = a || "#1FB6FF"; FU = f == null ? "#0E1116" : f; } };
  if (window.BWMotionsVitrine) L.forEach((m) => window.BWMotionsVitrine.lista.push(m));
})();
