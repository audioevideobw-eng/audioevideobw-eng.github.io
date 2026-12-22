/* BW RASTREIO (22/11/2026, pedido do dono: "inserir um elemento — fogo em overlay — e rastrear na mão da pessoa; onde ela mexe a mão ele
   acompanha; rastreio automático com modelos, assim como nos textos").
   Acha UM PONTO em cada quadro de um take, NO APARELHO, e devolve o caminho dele (fração da imagem, quadro a quadro). Três jeitos:
     · MÃO   — MediaPipe Hand Landmarker (Google, Apache-2.0): palma, ponta do indicador, polegar, dedo médio ou pulso; esquerda/direita/qualquer.
     · CORPO — MediaPipe Pose Landmarker lite: cabeça (nariz), ombros, mãos (pulsos), quadril, pés.
     · PONTO ESCOLHIDO — rastreador de "modelo" (como o Point Tracker dos editores de mesa): a pessoa toca num ponto com contraste
       (um objeto, um logo, uma luz) e o app procura aquele pedacinho da imagem em cada quadro (correlação normalizada), para frente e para trás.
   Nada sai do aparelho: o vídeo não é enviado; só os MODELOS e a biblioteca do MediaPipe são baixados uma vez (como a máscara com IA).
   Quadro sem a mão/corpo → o caminho é preenchido entre os vizinhos; depois uma suavização leve tira o tremido.
   Uso: BWRastreio.analisar(midia, {modo: "mao"|"corpo"|"manual", ponto, mao, inicio: {t, x, y}, fps, aoAndar}) → {fps, fw, fh, pts: [[x, y, s, ok]]}
        BWRastreio.em(r, tempoNaMidia, suave) → {x, y, s} · BWRastreio.cancelar() · BWRastreio.PONTOS */
(function () {
  "use strict";
  var MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
  var MOD = {
    mao: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task",
    corpo: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task"
  };
  /* pontos de cada modelo (índices oficiais: mão 21 pontos, corpo 33). "s" = medida do tamanho, para o item crescer/encolher junto. */
  var PONTOS = {
    mao: {palma: {nome: "✋ Palma", i: [0, 5, 9, 13, 17]}, indicador: {nome: "☝ Ponta do indicador", i: [8]}, polegar: {nome: "👍 Ponta do polegar", i: [4]},
      medio: {nome: "🖐 Ponta do dedo médio", i: [12]}, pulso: {nome: "⌚ Pulso", i: [0]}},
    corpo: {cabeca: {nome: "🙂 Cabeça", i: [0]}, ombroE: {nome: "Ombro (esquerda da tela)", i: [12]}, ombroD: {nome: "Ombro (direita da tela)", i: [11]},
      maoE: {nome: "✋ Mão (esquerda da tela)", i: [16, 18, 20]}, maoD: {nome: "✋ Mão (direita da tela)", i: [15, 17, 19]}, peito: {nome: "Peito", i: [11, 12]},
      quadril: {nome: "Quadril", i: [23, 24]}, peE: {nome: "Pé (esquerda da tela)", i: [28, 32]}, peD: {nome: "Pé (direita da tela)", i: [27, 31]}}
  };
  var BASE = null, TAREFA = {}, TS = 1, CANCELAR = false, TMP = {};
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function tela(nome, w, h) { var c = TMP[nome]; if (!c) c = TMP[nome] = document.createElement("canvas"); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
  function esperar(el, ev, ms) { return new Promise(function (ok) { var feito = false, f = function () { if (feito) return; feito = true; el.removeEventListener(ev, f); ok(); }; el.addEventListener(ev, f); setTimeout(f, ms); }); }
  /* varios = a máscara escolheu UMA pessoa/mão entre várias: o modelo precisa enxergar todas (uma só = mais rápido, para textos e elementos) */
  function tarefa(modo, varios) {
    if (window.__BWRastreioTeste) return Promise.resolve({teste: true}); var ch = modo + (varios ? "+" : "");
    if (TAREFA[ch]) return Promise.resolve(TAREFA[ch]);
    if (!BASE) BASE = import(MP + "/vision_bundle.mjs").then(function (v) { return v.FilesetResolver.forVisionTasks(MP + "/wasm").then(function (fs) { return {v: v, fs: fs}; }); }).catch(function (e) { BASE = null; throw e; });
    return BASE.then(function (b) {
      var op = {baseOptions: {modelAssetPath: MOD[modo], delegate: "CPU"}, runningMode: "VIDEO"};   /* CPU: no iPhone a GPU dá resultado diferente (PENTE FINO 49) */
      return modo === "mao" ? b.v.HandLandmarker.createFromOptions(b.fs, Object.assign(op, {numHands: varios ? 4 : 2, minHandDetectionConfidence: 0.4, minTrackingConfidence: 0.4}))
        : b.v.PoseLandmarker.createFromOptions(b.fs, Object.assign(op, {numPoses: varios ? 4 : 1}));
    }).then(function (t) { TAREFA[ch] = t; return t; });
  }
  /* um quadro → o ponto pedido (fração da imagem) ou null */
  function detectar(t, modo, img, o, ant) {
    var lista;
    if (t.teste) lista = window.__BWRastreioTeste(img, modo) || [];
    else { var r = t.detectForVideo(img, TS); TS += 34; lista = modo === "mao" ? (r.landmarks || []).map(function (l, k) { var h = r.handedness && r.handedness[k] && r.handedness[k][0]; return {l: l, lado: h ? h.categoryName : ""}; }) : (r.landmarks || []).map(function (l) { return {l: l}; }); }
    if (!lista.length) return null;
    if (modo === "mao" && o.mao && o.mao !== "qq") {   /* "esquerda/direita" = lado da TELA (é o que a pessoa vê) */
      lista = lista.filter(function (h) { var cx = media(h.l, [0, 9]).x; return o.mao === "e" ? cx < 0.5 || lista.length === 1 : cx >= 0.5 || lista.length === 1; });
      if (lista.length > 1) lista.sort(function (a, b) { return o.mao === "e" ? media(a.l, [9]).x - media(b.l, [9]).x : media(b.l, [9]).x - media(a.l, [9]).x; });
    }
    var def = PONTOS[modo][o.ponto] || PONTOS[modo][modo === "mao" ? "palma" : "cabeca"], mao = modo === "mao", ra = img.width / img.height;
    var melhor = null, dist = Infinity;
    lista.forEach(function (h) { var p = media(h.l, def.i, mao); if (!p) return; var d = ant ? Math.hypot((p.x - ant[0]) * ra, p.y - ant[1]) : 0; if (d < dist) { dist = d; melhor = {p: p, l: h.l}; } });   /* várias mãos/pessoas: a mais perto da anterior (continuidade) */
    if (!melhor || (ant && ant[3] && dist > ant[3])) return null;   /* longe demais do último lugar = é OUTRA pessoa/mão: melhor dizer que perdeu do que pular para ela */
    return [melhor.p.x, melhor.p.y, tamanho(melhor.l, mao, def === PONTOS.corpo.cabeca, ra) || 0];
  }
  /* MÃO: o Hand Landmarker devolve visibility = 0 em TODOS os pontos (só o de corpo preenche) — filtrar por ela fazia a mão nunca ser achada (22/12) */
  function media(l, idx, semVis) { var x = 0, y = 0, n = 0; idx.forEach(function (i) { var q = l[i]; if (q && (semVis || q.visibility == null || q.visibility > 0.3)) { x += q.x; y += q.y; n++; } }); return n ? {x: x / n, y: y / n} : null; }
  function dist2(a, b, ra) { return a && b ? Math.hypot((a.x - b.x) * ra, a.y - b.y) : 0; }   /* ra = largura/altura: sem isso girar a mão num vídeo em pé mudava o "tamanho" */
  /* tamanho: mão = pulso → base do dedo médio; cabeça = o maior entre orelha a orelha e olhos → boca (de lado ou olhando para baixo um deles encurta, o
     outro não; os ombros somem atrás de um livro, de um púlpito ou fora do quadro e a máscara encolhia até 1/4); resto do corpo = ombros */
  function tamanho(l, mao, cabeca, ra) { if (mao) return dist2(l[0], l[9], ra); if (!cabeca || !l[7] || !l[8]) return dist2(l[11], l[12], ra);
    return Math.max(dist2(l[7], l[8], ra), 2.1 * dist2(media(l, [2, 5], true), media(l, [9, 10], true), ra)); }
  function quadro(fonte, fw, fh, lado) { var k = Math.min(1, (lado || 512) / Math.max(fw, fh)), c = tela("q" + (lado || 512), Math.max(8, Math.round(fw * k)), Math.max(8, Math.round(fh * k))); c.getContext("2d", {willReadFrequently: true}).drawImage(fonte, 0, 0, c.width, c.height); return c; }
  /* ---- rastreador de PONTO ESCOLHIDO: correlação normalizada em tons de cinza, com busca em volta da posição anterior ---- */
  function cinza(c) { var d = c.getContext("2d", {willReadFrequently: true}).getImageData(0, 0, c.width, c.height).data, g = new Float32Array(c.width * c.height); for (var i = 0; i < g.length; i++) g[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114; return {g: g, w: c.width, h: c.height}; }
  function recorte(im, cx, cy, r) { var n = 2 * r + 1, p = new Float32Array(n * n), s = 0, s2 = 0;
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) { var xx = lim(Math.round(cx) + x, 0, im.w - 1), yy = lim(Math.round(cy) + y, 0, im.h - 1), v = im.g[yy * im.w + xx]; p[(y + r) * n + x + r] = v; s += v; s2 += v * v; }
    var m = s / p.length, dp = Math.sqrt(Math.max(1e-6, s2 / p.length - m * m)); for (var k = 0; k < p.length; k++) p[k] = (p[k] - m) / dp; return p; }
  function procurar(im, mod, r, px, py, raio) { var melhor = -2, bx = px, by = py, n = 2 * r + 1, passo = raio > 20 ? 2 : 1;
    var busca = function (x0, y0, rr, pp) { for (var dy = -rr; dy <= rr; dy += pp) for (var dx = -rr; dx <= rr; dx += pp) { var cx = x0 + dx, cy = y0 + dy; if (cx < r || cy < r || cx >= im.w - r || cy >= im.h - r) continue;
      var s = 0, s2 = 0, sc = 0, base; for (var y = 0; y < n; y++) { base = (cy - r + y) * im.w + cx - r; for (var x = 0; x < n; x++) { var v = im.g[base + x]; s += v; s2 += v * v; sc += v * mod[y * n + x]; } }
      var N = n * n, m = s / N, dp = Math.sqrt(Math.max(1e-6, s2 / N - m * m)), ncc = (sc / N - m * somaMod(mod) / N) / dp;   /* o modelo já tem média 0 e desvio 1 */
      if (ncc > melhor) { melhor = ncc; bx = cx; by = cy; } } };
    busca(Math.round(px), Math.round(py), raio, passo); if (passo > 1) busca(bx, by, passo, 1);
    return {x: bx, y: by, nota: melhor}; }
  var SOMA = new WeakMap(); function somaMod(m) { var s = SOMA.get(m); if (s == null) { s = 0; for (var i = 0; i < m.length; i++) s += m[i]; SOMA.set(m, s); } return s; }
  /* ---- 22/12 RASTREIO DE ÁREA (dono: "o rastreio deve funcionar profissionalmente, use projetos validados como base") ----
     Método publicado e usado há anos, reescrito aqui em JS puro (nada baixado, nada enviado):
       · Lucas–Kanade em PIRÂMIDE (Bouguet 2000; é o calcOpticalFlowPyrLK do OpenCV): acha para onde cada pontinho da imagem foi, do grosso para o fino.
       · MEDIAN FLOW (Kalal, Mikolajczyk, Matas, ICPR 2010; TrackerMedianFlow do OpenCV): uma GRADE de pontos dentro da área; cada ponto vai e VOLTA
         (erro ida-e-volta); a metade pior é jogada fora; o movimento da área é a MEDIANA dos que sobraram, o tamanho é a mediana da razão das
         distâncias entre pares e o giro é a mediana da diferença de ângulo entre pares. Erro mediano alto ou poucos pontos = PERDEU (não inventa).
       · Perdeu (algo passou na frente, saiu do quadro): procura de novo pelo "retrato" da área (correlação normalizada) e retoma quando acha.
     É o mesmo desenho do rastreio de máscara dos editores de mesa: a máscara segue posição, tamanho e giro da ÁREA, não um ponto só. */
  function piramide(im, niveis) { var out = [im]; for (var L = 1; L < niveis; L++) { var a = out[L - 1], w = a.w >> 1, h = a.h >> 1; if (w < 16 || h < 16) break; var g = new Float32Array(w * h);
      for (var y = 0; y < h; y++) { var b0 = 2 * y * a.w, b1 = b0 + a.w; for (var x = 0; x < w; x++) g[y * w + x] = (a.g[b0 + 2 * x] + a.g[b0 + 2 * x + 1] + a.g[b1 + 2 * x] + a.g[b1 + 2 * x + 1]) * 0.25; }
      out.push({g: g, w: w, h: h}); } return out; }
  function amostra(im, x, y) { var w = im.w, h = im.h; if (x < 0) x = 0; else if (x > w - 1.001) x = w - 1.001; if (y < 0) y = 0; else if (y > h - 1.001) y = h - 1.001;
    var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * w + x0, g = im.g; return (g[i] * (1 - fx) + g[i + 1] * fx) * (1 - fy) + (g[i + w] * (1 - fx) + g[i + w + 1] * fx) * fy; }
  var LK_R = 5, LK_N = (2 * LK_R + 1) * (2 * LK_R + 1), LK_I = new Float32Array(LK_N), LK_X = new Float32Array(LK_N), LK_Y = new Float32Array(LK_N);
  /* um ponto de A para B: devolve [x, y, ok] (ok = 0 quando a janela não tem textura ou o ponto saiu da imagem) */
  function lkPonto(A, B, x, y) { var gx = 0, gy = 0, bom = 1;
    for (var L = A.length - 1; L >= 0; L--) { var a = A[L], b = B[L], k = 1 / (1 << L), px = x * k, py = y * k, n = 0, gxx = 0, gxy = 0, gyy = 0;
      for (var dy = -LK_R; dy <= LK_R; dy++) for (var dx = -LK_R; dx <= LK_R; dx++) { var ix = (amostra(a, px + dx + 1, py + dy) - amostra(a, px + dx - 1, py + dy)) * 0.5, iy = (amostra(a, px + dx, py + dy + 1) - amostra(a, px + dx, py + dy - 1)) * 0.5;
        LK_I[n] = amostra(a, px + dx, py + dy); LK_X[n] = ix; LK_Y[n] = iy; gxx += ix * ix; gxy += ix * iy; gyy += iy * iy; n++; }
      var det = gxx * gyy - gxy * gxy, eig = ((gxx + gyy) - Math.sqrt((gxx - gyy) * (gxx - gyy) + 4 * gxy * gxy)) / (2 * LK_N);
      if (eig < 0.4 || det < 1e-6) { if (L === 0) bom = 0; } else for (var it = 0; it < 12; it++) { var bx = 0, by = 0; n = 0;
        for (var dy2 = -LK_R; dy2 <= LK_R; dy2++) for (var dx2 = -LK_R; dx2 <= LK_R; dx2++) { var df = LK_I[n] - amostra(b, px + dx2 + gx, py + dy2 + gy); bx += df * LK_X[n]; by += df * LK_Y[n]; n++; }
        var vx = (gyy * bx - gxy * by) / det, vy = (gxx * by - gxy * bx) / det; gx += vx; gy += vy; if (vx * vx + vy * vy < 0.0009) break; }
      if (L > 0) { gx *= 2; gy *= 2; } }
    var nx = x + gx, ny = y + gy; if (!(nx >= 0 && ny >= 0 && nx <= A[0].w - 1 && ny <= A[0].h - 1)) bom = 0; return [nx, ny, bom]; }
  function mediana(v) { if (!v.length) return 0; var a = Array.prototype.slice.call(v).sort(function (p, q) { return p - q; }), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  /* um passo do Median Flow: a caixa {cx, cy, w, h} (px) do quadro A no quadro B → {dx, dy, s, a, fb, n} ou null (perdeu) */
  function passoArea(A, B, cx, cy, w, h) { var G = 12, P = [], W = A[0].w, H = A[0].h;
    for (var j = 0; j < G; j++) for (var i = 0; i < G; i++) { var x = cx + (i / (G - 1) - 0.5) * w * 0.9, y = cy + (j / (G - 1) - 0.5) * h * 0.9; if (x > 2 && y > 2 && x < W - 3 && y < H - 3) P.push([x, y]); }
    var bons = []; P.forEach(function (p) { var f = lkPonto(A, B, p[0], p[1]); if (!f[2]) return; var v = lkPonto(B, A, f[0], f[1]); if (!v[2]) return; bons.push({p: p, q: f, fb: Math.hypot(v[0] - p[0], v[1] - p[1])}); });
    if (bons.length < 8) return null; var fbM = mediana(bons.map(function (o) { return o.fb; })); if (fbM > Math.max(W, H) / 48) return null;   /* 10 px em 480: o limite do Median Flow */
    var fica = bons.filter(function (o) { return o.fb <= fbM + 1e-6; }); if (fica.length < 5) return null;
    var dx = mediana(fica.map(function (o) { return o.q[0] - o.p[0]; })), dy = mediana(fica.map(function (o) { return o.q[1] - o.p[1]; }));
    fica = fica.filter(function (o) { return Math.hypot(o.q[0] - o.p[0] - dx, o.q[1] - o.p[1] - dy) < Math.max(3, Math.max(w, h) * 0.15); });   /* quem andou muito diferente da mediana é fundo */
    if (fica.length < 5) return null; var rz = [], an = [], salto = Math.max(1, Math.floor(fica.length / 40));
    for (var a = 0; a < fica.length; a += salto) for (var b = a + salto; b < fica.length; b += salto) { var p0 = fica[a].p, p1 = fica[b].p, q0 = fica[a].q, q1 = fica[b].q, d0 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (d0 < 6) continue;
      rz.push(Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / d0); var da = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]) - Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; an.push(da); }
    return {dx: dx, dy: dy, s: rz.length > 3 ? lim(mediana(rz), 0.8, 1.25) : 1, a: an.length > 3 ? lim(mediana(an), -0.35, 0.35) : 0, fb: fbM, n: fica.length}; }
  /* RETRATO da área: o que está dentro da caixa (com o tamanho e o giro dela) reduzido a 16×16 e normalizado — é o "patch" de 15×15 com NCC do TLD
     (Kalal 2012). Serve para CONFERIR se a caixa ainda está em cima do mesmo objeto e para ACHAR o objeto de novo depois que algo passou na frente. */
  var RT = 16;
  function retrato(P, cx, cy, w, h, R) { var passo = Math.max(w, h) / RT, L = 0; while (L < P.length - 1 && passo > (2 << L)) L++; var im = P[L], k = 1 / (1 << L), c = Math.cos(R), s = Math.sin(R), o = new Float32Array(RT * RT), m = 0, v = 0, n = 0;
    for (var j = 0; j < RT; j++) for (var i = 0; i < RT; i++) { var u = ((i + 0.5) / RT - 0.5) * w, t = ((j + 0.5) / RT - 0.5) * h, g = amostra(im, (cx + u * c - t * s) * k, (cy + u * s + t * c) * k); o[n++] = g; m += g; v += g * g; }
    m /= n; var dp = Math.sqrt(Math.max(0, v / n - m * m)); if (dp < 2.5) return null; for (var q = 0; q < n; q++) o[q] = (o[q] - m) / dp; return o; }   /* área lisa demais = sem retrato (não dá para conferir) */
  function parecido(a, b) { if (!a || !b) return null; var s = 0; for (var i = 0; i < a.length; i++) s += a[i] * b[i]; return s / a.length; }
  async function rastrearArea(k) { var LADO = 480, n = k.n, pts = k.pts, ini = k.inicio, i0 = lim(Math.round((ini.t || 0) * k.fps), 0, n - 1), feitos = 1;
    await k.irQuadro(i0); var P0 = piramide(cinza(quadro(k.v, k.fw, k.fh, LADO)), 3), W = P0[0].w, H = P0[0].h, w0 = lim((ini.w || 0.2) * W, 14, W), h0 = lim((ini.h || 0.2) * H, 14, H);
    var mod0 = retrato(P0, ini.x * W, ini.y * H, w0, h0, 0); pts[i0] = [ini.x, ini.y, 1, 1, 0];
    for (var sent = 1; sent >= -1; sent -= 2) { var cx = ini.x * W, cy = ini.y * H, S = 1, R = 0, ant = P0, perdido = false, mod = mod0 && Float32Array.from(mod0), vx = 0, vy = 0, baixo = 0, hist = [], sumido = 0;
      for (var i = i0 + sent; i >= 0 && i < n; i += sent) { if (CANCELAR) throw new Error("cancelado");
        await k.irQuadro(i); var cur = piramide(cinza(quadro(k.v, k.fw, k.fh, LADO)), 3);
        if (!perdido) { var st = passoArea(ant, cur, cx, cy, w0 * S, h0 * S), nx = st && cx + st.dx, ny = st && cy + st.dy, fora = st && (nx < -w0 * S * 0.3 || ny < -h0 * S * 0.3 || nx > W + w0 * S * 0.3 || ny > H + h0 * S * 0.3);
          var nS = st && lim(S * st.s, 0.15, 6), nR = st && R + st.a, sem = st && !fora ? parecido(mod, retrato(cur, nx, ny, w0 * nS, h0 * nS, nR)) : null;
          baixo = sem != null && sem < 0.5 ? baixo + 1 : 0;
          if (st && !fora && !(sem != null && sem < 0.3) && baixo < 3) { if (!baixo) { hist.push([st.dx, st.dy]); if (hist.length > 12) hist.shift(); } cx = nx; cy = ny; S = nS; R = nR; pts[i] = [cx / W, cy / H, S, 1, R];
            if (mod && sem != null && sem > 0.8) { var novo = retrato(cur, cx, cy, w0 * S, h0 * S, R); if (novo) for (var q = 0; q < mod.length; q++) mod[q] = mod[q] * 0.92 + novo[q] * 0.08; } }   /* o retrato se atualiza devagar (luz e ângulo mudam), só quando a caixa está firme */
          else { perdido = true; sumido = 0; pts[i] = null; vx = mediana(hist.map(function (q) { return q[0]; })); vy = mediana(hist.map(function (q) { return q[1]; }));
            for (var z = 1; z <= baixo && z < 4; z++) { var iz = i - sent * z, pz = iz !== i0 && pts[iz]; if (pz) { cx -= 0; pts[iz] = null; } }   /* os quadros em que a caixa já vinha "desconfiada" não contam (ela estava sendo arrastada pelo que entrou na frente) */
            var ib = i - sent * (Math.min(baixo, 3) + 1), pb = pts[ib]; if (pb) { var nb = Math.min(baixo, 3) + 1; cx = pb[0] * W + vx * nb; cy = pb[1] * H + vy * nb; S = pb[2]; R = pb[4] || 0; } baixo = 0; } }
        if (perdido) { sumido++; cx = lim(cx + vx, 0, W); cy = lim(cy + vy, 0, H); vx *= 0.99; vy *= 0.99;   /* enquanto não vê: segue na velocidade que vinha (some atrás de algo e sai do outro lado) */
          if (mod) { var raio = Math.max(w0 * S * 0.9, 40), passo = Math.max(2, w0 * S / 10), melhor = 0.72, bx = 0, by = 0, bs = 1, achei = false, escs = sumido > 8 ? [1, 0.9, 1.1] : [1];
            for (var e = 0; e < escs.length; e++) for (var dy = -raio; dy <= raio; dy += passo) for (var dx = -raio; dx <= raio; dx += passo) { var pr = parecido(mod, retrato(cur, cx + dx, cy + dy, w0 * S * escs[e], h0 * S * escs[e], R)); if (pr != null && pr > melhor) { melhor = pr; bx = dx; by = dy; bs = escs[e]; achei = true; } }
            if (achei) { for (var d2 = -passo; d2 <= passo; d2 += 1) for (var d1 = -passo; d1 <= passo; d1 += 1) { var p2 = parecido(mod, retrato(cur, cx + bx + d1, cy + by + d2, w0 * S * bs, h0 * S * bs, R)); if (p2 != null && p2 > melhor) { melhor = p2; bx += d1; by += d2; d1 = d2 = -passo; } }
              cx += bx; cy += by; S = lim(S * bs, 0.15, 6); perdido = false; pts[i] = [cx / W, cy / H, S, 1, R]; } } }
        ant = cur; k.aoAndar(++feitos / n); if (feitos % 3 === 0) await new Promise(function (ok) { setTimeout(ok, 0); }); } } }
  /* ---- ANALISAR o take: um quadro a cada 1/fps segundos ---- */
  async function analisar(m, o) {
    o = o || {}; CANCELAR = false; var modo = o.modo || "mao", aoAndar = o.aoAndar || function () {};
    if (m.tipo === "imagem") {   /* foto: um ponto só, parado */
      var img = m.img || await new Promise(function (ok, erro) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = erro; i.src = m.url; });
      var p0 = modo === "manual" ? [o.inicio.x, o.inicio.y, 0] : detectar(await tarefa(modo), modo, quadro(img, img.naturalWidth, img.naturalHeight), o, null);
      if (!p0) throw new Error("nao_achei"); aoAndar(1); return {fps: 0, fw: img.naturalWidth, fh: img.naturalHeight, pts: [[r3(p0[0]), r3(p0[1]), r3(p0[2]), 1]], modo: modo};
    }
    var fps = o.fps || (modo === "area" ? (m.dur > 90 ? 15 : m.dur > 40 ? 20 : 30) : m.dur > 60 ? 10 : 15), v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.crossOrigin = "anonymous"; v.src = m.url;
    try {
      await esperar(v, "loadeddata", 15000); if (!v.videoWidth) throw new Error("nao_abriu");
      var dur = m.dur || v.duration || 1, n = Math.max(1, Math.ceil(dur * fps)), pts = new Array(n), fw = v.videoWidth, fh = v.videoHeight;
      var irQuadro = async function (i) { var t = Math.min(dur - 0.02, i / fps); if (Math.abs(v.currentTime - t) > 0.001) { v.currentTime = t; await esperar(v, "seeked", 4000); } };
      if (modo === "manual") {
        var LADO = 360, r = 9, i0 = lim(Math.round((o.inicio.t || 0) * fps), 0, n - 1);
        await irQuadro(i0); var q0 = cinza(quadro(v, fw, fh, LADO)), px = o.inicio.x * q0.w, py = o.inicio.y * q0.h, mod0 = recorte(q0, px, py, r); pts[i0] = [o.inicio.x, o.inicio.y, 0, 1];
        var feitos = 1;
        for (var sent = 1; sent >= -1; sent -= 2) { var mod = Float32Array.from(mod0), x = px, y = py;
          for (var i = i0 + sent; i >= 0 && i < n; i += sent) { if (CANCELAR) throw new Error("cancelado");
            await irQuadro(i); var im = cinza(quadro(v, fw, fh, LADO)), a = procurar(im, mod, r, x, y, 26);
            if (a.nota > 0.45) { x = a.x; y = a.y; pts[i] = [x / im.w, y / im.h, 0, 1];
              if (a.nota > 0.75) { var novo = recorte(im, x, y, r); for (var k = 0; k < mod.length; k++) mod[k] = mod[k] * 0.85 + novo[k] * 0.15; SOMA.delete(mod); } }   /* o modelo se atualiza devagar (luz e ângulo mudam) */
            else pts[i] = null;
            aoAndar(++feitos / n); if (feitos % 4 === 0) await new Promise(function (ok) { setTimeout(ok, 0); }); } }
      } else if (modo === "area") { await rastrearArea({v: v, fw: fw, fh: fh, n: n, fps: fps, pts: pts, inicio: o.inicio, irQuadro: irQuadro, aoAndar: aoAndar});
      } else {
        /* o.inicio (máscara): começa no quadro da agulha pela pessoa/mão mais PERTO da máscara e segue a mesma para a frente e para trás.
           Sem inicio (textos e elementos): do começo ao fim, como sempre foi. */
        var tf = await tarefa(modo, !!o.inicio), alvo = o.inicio && [o.inicio.x, o.inicio.y], j0 = alvo ? lim(Math.round((o.inicio.t || 0) * fps), 0, n - 1) : 0, prontos = 0, noInicio = null;
        for (var sen = 1; sen >= (alvo ? -1 : 1); sen -= 2) { var ant = sen < 0 && noInicio || alvo || null, sumiu = 0; TS += 1000;
          for (var j = sen > 0 ? j0 : j0 - 1; j >= 0 && j < n; j += sen) { if (CANCELAR) throw new Error("cancelado");
            await irQuadro(j); var p = detectar(tf, modo, quadro(v, fw, fh, 512), o, ant);
            if (p) { sumiu = 0; pts[j] = [p[0], p[1], p[2], 1]; ant = alvo ? [p[0], p[1], p[2], alcance(p[2], 0)] : p; if (!noInicio) noInicio = ant; }
            else { pts[j] = null; sumiu++; if (ant && ant[3]) ant[3] = alcance(ant[2], sumiu); }
            aoAndar(++prontos / n); if (prontos % 3 === 2) await new Promise(function (ok) { setTimeout(ok, 0); }); } }
      }
      var achados = pts.filter(Boolean).length; if (!achados) throw new Error("nao_achei");
      return {fps: fps, fw: fw, fh: fh, pts: preencher(pts), modo: modo, achou: achados / n};
    } finally { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} }   /* solta o player (PENTE FINO 180) */
  }
  /* até onde a mesma pessoa/mão pode ter ido desde o último quadro em que apareceu (em alturas da imagem) */
  function alcance(s, sumiu) { return Math.max(0.06, s * Math.min(2.2, 1.2 + sumiu * 0.08)); }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  /* buraco (quadro sem a mão) = reta entre os vizinhos; pontas = o mais perto */
  function preencher(pts) { var n = pts.length, out = new Array(n), ult = -1;
    for (var i = 0; i < n; i++) if (pts[i]) { if (ult < 0) for (var k = 0; k < i; k++) out[k] = [pts[i][0], pts[i][1], pts[i][2], 0, pts[i][4] || 0];
      else for (var k2 = ult + 1; k2 < i; k2++) { var f = (k2 - ult) / (i - ult); out[k2] = [pts[ult][0] + (pts[i][0] - pts[ult][0]) * f, pts[ult][1] + (pts[i][1] - pts[ult][1]) * f, pts[ult][2] + (pts[i][2] - pts[ult][2]) * f, 0, (pts[ult][4] || 0) + ((pts[i][4] || 0) - (pts[ult][4] || 0)) * f]; }
      out[i] = pts[i]; ult = i; }
    for (var j = ult + 1; j < n; j++) out[j] = [pts[ult][0], pts[ult][1], pts[ult][2], 0, pts[ult][4] || 0];
    return out.map(function (p) { var o = [r3(p[0]), r3(p[1]), r3(p[2]), p[3] ? 1 : 0]; if (p[4]) o.push(Math.round(p[4] * 1e4) / 1e4); return o; }); }
  /* posição no tempo da mídia, com suavização (0–100: média de até ±5 quadros) */
  function em(r, tm, suave) { if (!r || !r.pts || !r.pts.length) return null; if (!r.fps) return {x: r.pts[0][0], y: r.pts[0][1], s: r.pts[0][2], r: r.pts[0][4] || 0};
    var f = lim(tm * r.fps, 0, r.pts.length - 1), k = Math.round(lim(suave == null ? 30 : suave, 0, 100) / 20), i0 = Math.floor(f), a = f - i0;
    var at = function (i) { if (!k) { var z = r.pts[lim(i, 0, r.pts.length - 1)]; return [z[0], z[1], z[2], z[4] || 0]; } var x = 0, y = 0, s = 0, g = 0, w = 0; for (var d = -k; d <= k; d++) { var q = r.pts[lim(i + d, 0, r.pts.length - 1)], p = k + 1 - Math.abs(d); x += q[0] * p; y += q[1] * p; s += q[2] * p; g += (q[4] || 0) * p; w += p; } return [x / w, y / w, s / w, g / w]; };
    var A = at(i0), B = at(i0 + 1); return {x: A[0] + (B[0] - A[0]) * a, y: A[1] + (B[1] - A[1]) * a, s: A[2] + (B[2] - A[2]) * a, r: A[3] + (B[3] - A[3]) * a}; }
  window.BWRastreio = {analisar: analisar, em: em, PONTOS: PONTOS, cancelar: function () { CANCELAR = true; }};
})();
