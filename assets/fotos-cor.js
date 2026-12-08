/* EDITOR DE FOTOS — COR AVANÇADA (08/12/2026, Claude; ideias do estudo ArtCraft/PhotoCraft, contas próprias): CURVAS (luz, R, G, B), NÍVEIS,
   COR POR COR (8 faixas de matiz) e LUT 3D (.cube e .3dl). Tudo no aparelho, por pixel, sem ctx.filter (vale no iPhone). A cor fica em
   f.aj._cor (viaja junto com os ajustes: desfazer, duplicar, presets). As LUTs que a pessoa importa ficam só no IndexedDB bw_fotos_luts
   deste aparelho (regra 178: LUT comprada nunca vai para a biblioteca de todos). Este arquivo não fala com a internet. */
(function () {
  "use strict";
  var LUTS = {}, BANDAS = [["verm", "Vermelho", 0, "#ff4d4d"], ["lar", "Laranja", 30, "#ff9838"], ["ama", "Amarelo", 60, "#ffe14d"], ["verde", "Verde", 120, "#3ddc6a"], ["ciano", "Ciano", 180, "#35d6e0"], ["azul", "Azul", 225, "#4c7dff"], ["roxo", "Roxo", 275, "#9b5cff"], ["mag", "Magenta", 320, "#ff5cc8"]];
  var CANAIS = [["m", "LUZ", "#e6ecf7"], ["r", "R", "#ff5a5a"], ["g", "G", "#3ddc6a"], ["b", "B", "#5a8cff"]];
  var PRE = {s: ["CONTRASTE EM S", [[0, 0], [64, 48], [192, 208], [255, 255]]], clara: ["CLAREAR", [[0, 0], [118, 150], [255, 255]]], escura: ["ESCURECER", [[0, 0], [140, 112], [255, 255]]], matte: ["MATTE", [[0, 26], [70, 72], [255, 246]]], neg: ["NEGATIVO", [[0, 255], [255, 0]]]};
  var EST = {canal: "m", banda: "verm", pega: -1, faixa: "m"};
  /* 08/12 MAIS AJUSTES: equilíbrio de cores (sombras/meios/altas), preto e branco por canal, mapa de degradê, posterizar, limiar e inverter */
  var FAIXAS = [["s", "SOMBRAS"], ["m", "MEIOS-TONS"], ["a", "ALTAS LUZES"]];
  var GRADS = {sepia: ["SÉPIA", [30, 18, 8], [255, 236, 200]], azul: ["AZUL FRIO", [6, 14, 40], [220, 240, 255]], duo: ["ROXO E LARANJA", [44, 10, 90], [255, 170, 60]], verde: ["VERDE MATA", [8, 30, 22], [230, 250, 210]], rosa: ["ROSA E AZUL", [20, 30, 110], [255, 150, 190]], ouro: ["PRETO E OURO", [8, 8, 10], [232, 181, 74]]};
  function balOn(c) { var b = c && c.bal; if (!b) return false; for (var k in b) if (b[k] && (b[k].r || b[k].g || b[k].b)) return true; return false; }
  function maisOn(c) { return !!(c && (balOn(c) || (c.pb && c.pb.on) || (c.grad && c.grad.id && GRADS[c.grad.id] && c.grad.int !== 0) || c.post >= 2 || c.lim > 0 || c.inv)); }
  function maisDados(d, c) { var i, n = d.length;
    if (balOn(c)) { var B = c.bal, z = {r: 0, g: 0, b: 0}, S = B.s || z, M = B.m || z, A = B.a || z, TS = new Float32Array(256), TM = new Float32Array(256), TA = new Float32Array(256);
      for (i = 0; i < 256; i++) { var l = i / 255; TS[i] = Math.pow(1 - l, 2.2); TA[i] = Math.pow(l, 2.2); TM[i] = Math.max(0, 1 - TS[i] - TA[i]); }
      for (i = 0; i < n; i += 4) { var L = (d[i] * 54 + d[i + 1] * 183 + d[i + 2] * 19) >> 8, ws = TS[L], wm = TM[L], wa = TA[L], dr = ((S.r || 0) * ws + (M.r || 0) * wm + (A.r || 0) * wa) * 0.6, dg = ((S.g || 0) * ws + (M.g || 0) * wm + (A.g || 0) * wa) * 0.6, db = ((S.b || 0) * ws + (M.b || 0) * wm + (A.b || 0) * wa) * 0.6, md = (dr * 54 + dg * 183 + db * 19) / 256;
        d[i] += dr - md; d[i + 1] += dg - md; d[i + 2] += db - md; } }   /* tira a média: mexe na cor sem mudar a luz */
    if (c.pb && c.pb.on) { var pr = (c.pb.r == null ? 30 : c.pb.r) / 100, pg = (c.pb.g == null ? 59 : c.pb.g) / 100, pb = (c.pb.b == null ? 11 : c.pb.b) / 100; for (i = 0; i < n; i += 4) { var v = d[i] * pr + d[i + 1] * pg + d[i + 2] * pb; d[i] = d[i + 1] = d[i + 2] = v; } }
    var gr = c.grad && c.grad.id && GRADS[c.grad.id], gk = gr ? (c.grad.int == null ? 100 : c.grad.int) / 100 : 0;
    if (gr && gk > 0) { var a0 = gr[1], a1 = gr[2]; for (i = 0; i < n; i += 4) { var t = (d[i] * 54 + d[i + 1] * 183 + d[i + 2] * 19) / 65280; d[i] += (a0[0] + (a1[0] - a0[0]) * t - d[i]) * gk; d[i + 1] += (a0[1] + (a1[1] - a0[1]) * t - d[i + 1]) * gk; d[i + 2] += (a0[2] + (a1[2] - a0[2]) * t - d[i + 2]) * gk; } }
    if (c.post >= 2) { var np = Math.min(32, Math.round(c.post)), TP = new Uint8ClampedArray(256); for (i = 0; i < 256; i++) TP[i] = Math.round(Math.min(np - 1, Math.floor(i / 256 * np)) / (np - 1) * 255); for (i = 0; i < n; i += 4) { d[i] = TP[d[i]]; d[i + 1] = TP[d[i + 1]]; d[i + 2] = TP[d[i + 2]]; } }
    if (c.lim > 0) { var lm = c.lim; for (i = 0; i < n; i += 4) { var q = ((d[i] * 54 + d[i + 1] * 183 + d[i + 2] * 19) >> 8) >= lm ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = q; } }
    if (c.inv) for (i = 0; i < n; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; } }
  function reta(p) { return !p || (p.length === 2 && p[0][0] === 0 && p[0][1] === 0 && p[1][0] === 255 && p[1][1] === 255); }
  function ativo(c) { if (!c) return false; if (c.cv) for (var k in c.cv) if (!reta(c.cv[k])) return true; if (c.nv && (c.nv.p || c.nv.m || (c.nv.b != null && c.nv.b !== 255))) return true;
    if (c.sel) for (var q in c.sel) { var s = c.sel[q]; if (s && (s.h || s.s || s.l)) return true; } if (maisOn(c)) return true; return !!(c.lut && c.lut.id && LUTS[c.lut.id] && c.lut.int !== 0); }
  /* curva suave que não "dá a volta" (monotônica, Fritsch–Carlson) → tabela de 256 */
  function tabela(pts) { var T = new Uint8ClampedArray(256), i; if (reta(pts)) { for (i = 0; i < 256; i++) T[i] = i; return T; }
    var p = pts.slice().sort(function (a, b) { return a[0] - b[0]; }), n = p.length, x = [], y = [], d = [], m = [];
    for (i = 0; i < n; i++) { x.push(p[i][0]); y.push(p[i][1]); } if (n === 1) { for (i = 0; i < 256; i++) T[i] = y[0]; return T; }
    for (i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / Math.max(1e-6, x[i + 1] - x[i]));
    m[0] = d[0]; m[n - 1] = d[n - 2]; for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } var a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { var t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
    var k = 0; for (i = 0; i < 256; i++) { if (i <= x[0]) { T[i] = y[0]; continue; } if (i >= x[n - 1]) { T[i] = y[n - 1]; continue; } while (k < n - 2 && i > x[k + 1]) k++;
      var h = x[k + 1] - x[k], u = (i - x[k]) / h, u2 = u * u, u3 = u2 * u; T[i] = (2 * u3 - 3 * u2 + 1) * y[k] + (u3 - 2 * u2 + u) * h * m[k] + (-2 * u3 + 3 * u2) * y[k + 1] + (u3 - u2) * h * m[k + 1]; }
    return T; }
  function tabNiveis(nv) { var T = new Uint8ClampedArray(256), p = (nv && nv.p) || 0, b = nv && nv.b != null ? nv.b : 255, g = Math.pow(2, ((nv && nv.m) || 0) / 100 * 1.6); if (b - p < 4) b = p + 4;
    for (var i = 0; i < 256; i++) { var v = Math.max(0, Math.min(1, (i - p) / (b - p))); T[i] = Math.pow(v, 1 / g) * 255; } return T; }
  function aplicarDados(d, cor) { var c = cor || {}, cv = c.cv || {}, temNv = c.nv && (c.nv.p || c.nv.m || (c.nv.b != null && c.nv.b !== 255)), N = temNv ? tabNiveis(c.nv) : null, M = reta(cv.m) ? null : tabela(cv.m);
    var R = reta(cv.r) ? null : tabela(cv.r), G = reta(cv.g) ? null : tabela(cv.g), B = reta(cv.b) ? null : tabela(cv.b), i, n = d.length;
    if (N || M || R || G || B) { var TR = new Uint8ClampedArray(256), TG = new Uint8ClampedArray(256), TB = new Uint8ClampedArray(256);
      for (i = 0; i < 256; i++) { var v = N ? N[i] : i; if (M) v = M[v]; TR[i] = R ? R[v] : v; TG[i] = G ? G[v] : v; TB[i] = B ? B[v] : v; }
      for (i = 0; i < n; i += 4) { d[i] = TR[d[i]]; d[i + 1] = TG[d[i + 1]]; d[i + 2] = TB[d[i + 2]]; } }
    var sel = [], S = c.sel || {}; BANDAS.forEach(function (b, k) { var s = S[b[0]]; if (s && (s.h || s.s || s.l)) { var ant = BANDAS[(k + 7) % 8][2], prox = BANDAS[(k + 1) % 8][2]; sel.push({c: b[2], e: ((b[2] - ant + 360) % 360), di: ((prox - b[2] + 360) % 360), h: (s.h || 0) * 0.6, s: (s.s || 0) / 100, l: (s.l || 0) / 100 * 0.35}); } });
    if (sel.length) for (i = 0; i < n; i += 4) { var r = d[i] / 255, g = d[i + 1] / 255, b2 = d[i + 2] / 255, mx = Math.max(r, g, b2), mn = Math.min(r, g, b2), dl = mx - mn; if (dl < 0.03) continue;
      var L = (mx + mn) / 2, sat = dl / (1 - Math.abs(2 * L - 1) || 1e-6), H = mx === r ? ((g - b2) / dl) % 6 : mx === g ? (b2 - r) / dl + 2 : (r - g) / dl + 4; H *= 60; if (H < 0) H += 360;
      var dh = 0, ds = 0, dL = 0, peso = Math.min(1, (sat - 0.06) / 0.2); if (peso <= 0) continue;
      for (var q = 0; q < sel.length; q++) { var o = sel[q], df = ((H - o.c + 540) % 360) - 180, w = df < 0 ? 1 + df / o.e : 1 - df / o.di; if (w <= 0) continue; w = Math.min(1, w * 1.5) * peso;   /* topo chato: a cor perto do centro da faixa leva o ajuste inteiro */ dh += o.h * w; ds += o.s * w; dL += o.l * w; }
      if (!dh && !ds && !dL) continue; H = (H + dh + 360) % 360; sat = Math.max(0, Math.min(1, sat * (1 + ds))); L = Math.max(0, Math.min(1, L + dL * sat));
      var C = (1 - Math.abs(2 * L - 1)) * sat, hp = H / 60, X = C * (1 - Math.abs(hp % 2 - 1)), m0 = L - C / 2, r1 = 0, g1 = 0, b1 = 0;
      if (hp < 1) { r1 = C; g1 = X; } else if (hp < 2) { r1 = X; g1 = C; } else if (hp < 3) { g1 = C; b1 = X; } else if (hp < 4) { g1 = X; b1 = C; } else if (hp < 5) { r1 = X; b1 = C; } else { r1 = C; b1 = X; }
      d[i] = (r1 + m0) * 255; d[i + 1] = (g1 + m0) * 255; d[i + 2] = (b1 + m0) * 255; }
    var lu = c.lut && c.lut.id && LUTS[c.lut.id], k2 = lu ? (c.lut.int == null ? 100 : c.lut.int) / 100 : 0;
    if (lu && k2 > 0) { var Nn = lu.n, D = lu.dados, N1 = Nn - 1, N2 = Nn * Nn;
      for (i = 0; i < n; i += 4) { var fr = d[i] / 255 * N1, fg = d[i + 1] / 255 * N1, fb = d[i + 2] / 255 * N1, r0 = fr | 0, g0 = fg | 0, b0 = fb | 0, rA = r0 < N1 ? r0 + 1 : r0, gA = g0 < N1 ? g0 + 1 : g0, bA = b0 < N1 ? b0 + 1 : b0, tr = fr - r0, tg = fg - g0, tb = fb - b0;
        for (var ch = 0; ch < 3; ch++) { var c000 = D[(r0 + g0 * Nn + b0 * N2) * 3 + ch], c100 = D[(rA + g0 * Nn + b0 * N2) * 3 + ch], c010 = D[(r0 + gA * Nn + b0 * N2) * 3 + ch], c110 = D[(rA + gA * Nn + b0 * N2) * 3 + ch],
            c001 = D[(r0 + g0 * Nn + bA * N2) * 3 + ch], c101 = D[(rA + g0 * Nn + bA * N2) * 3 + ch], c011 = D[(r0 + gA * Nn + bA * N2) * 3 + ch], c111 = D[(rA + gA * Nn + bA * N2) * 3 + ch];
          var x0 = c000 + (c100 - c000) * tr, x1 = c010 + (c110 - c010) * tr, x2 = c001 + (c101 - c001) * tr, x3 = c011 + (c111 - c011) * tr, y0 = x0 + (x1 - x0) * tg, y1 = x2 + (x3 - x2) * tg, val = (y0 + (y1 - y0) * tb) * 255;
          d[i + ch] = d[i + ch] + (val - d[i + ch]) * k2; } } }
    if (maisOn(c)) maisDados(d, c);
    return d; }
  function aplicar(ctx, w, h, cor) { if (!ativo(cor)) return; var id = ctx.getImageData(0, 0, w, h); aplicarDados(id.data, cor); ctx.putImageData(id, 0, 0); }
  /* LUT 3D: .cube (r anda primeiro) e .3dl (b anda primeiro; valores inteiros). Guarda na ordem do .cube. */
  function lerLut(txt, nome) { var linhas = String(txt).split(/\r?\n/), n = 0, dados = [], min = [0, 0, 0], max = [1, 1, 1], ext = /\.3dl$/i.test(nome || "") ? "3dl" : "cube";
    if (ext === "cube") { for (var i = 0; i < linhas.length; i++) { var l = linhas[i].trim(); if (!l || l[0] === "#") continue; var m;
        if ((m = /^LUT_3D_SIZE\s+(\d+)/i.exec(l))) { n = +m[1]; continue; } if (/^LUT_1D_SIZE/i.test(l)) throw new Error("LUT 1D: aqui entram só LUTs 3D"); if ((m = /^DOMAIN_MIN\s+(\S+)\s+(\S+)\s+(\S+)/i.exec(l))) { min = [+m[1], +m[2], +m[3]]; continue; } if ((m = /^DOMAIN_MAX\s+(\S+)\s+(\S+)\s+(\S+)/i.exec(l))) { max = [+m[1], +m[2], +m[3]]; continue; }
        if (/^[A-Za-z_]/.test(l)) continue; var p = l.split(/\s+/); if (p.length >= 3) dados.push(+p[0], +p[1], +p[2]); }
      if (!n || n < 2 || n > 129 || dados.length !== n * n * n * 3) throw new Error("arquivo .cube incompleto ou não é LUT 3D");
      var out = new Float32Array(dados.length); for (var k = 0; k < dados.length; k++) { var c = k % 3; out[k] = Math.max(0, Math.min(1, (dados[k] - min[c]) / ((max[c] - min[c]) || 1))); } return {n: n, dados: out}; }
    var nums = [], malha = null; linhas.forEach(function (l0) { var l = l0.trim(); if (!l || l[0] === "#" || /^[<A-Za-z]/.test(l)) return; var p = l.split(/\s+/).map(Number); if (p.some(isNaN)) return; if (!malha && p.length > 3) { malha = p; return; } if (p.length >= 3) nums.push(p[0], p[1], p[2]); });
    var N = Math.round(Math.cbrt(nums.length / 3)); if (N < 2 || N * N * N * 3 !== nums.length) throw new Error("arquivo .3dl incompleto"); var mx = 0; for (var q = 0; q < nums.length; q++) if (nums[q] > mx) mx = nums[q];
    var esc = mx <= 1.001 ? 1 : mx <= 255 ? 255 : mx <= 1023 ? 1023 : mx <= 4095 ? 4095 : mx <= 16383 ? 16383 : 65535, o2 = new Float32Array(nums.length);
    for (var r = 0; r < N; r++) for (var g = 0; g < N; g++) for (var b = 0; b < N; b++) { var src = (r * N * N + g * N + b) * 3, dst = (r + g * N + b * N * N) * 3; o2[dst] = nums[src] / esc; o2[dst + 1] = nums[src + 1] / esc; o2[dst + 2] = nums[src + 2] / esc; }
    return {n: N, dados: o2}; }
  var BD = null; function bd() { if (BD) return BD; BD = new Promise(function (ok, no) { try { var r = indexedDB.open("bw_fotos_luts", 1); r.onupgradeneeded = function () { r.result.createObjectStore("luts", {keyPath: "id"}); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; } catch (e) { no(e); } }); return BD; }
  function guardar(nome, l) { var o = {id: "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: String(nome).slice(0, 60), n: l.n, dados: l.dados}; LUTS[o.id] = o;
    return bd().then(function (b) { return new Promise(function (ok) { var t = b.transaction("luts", "readwrite"); t.objectStore("luts").put(o); t.oncomplete = t.onerror = function () { ok(o); }; }); }).catch(function () { return o; }); }
  function apagar(id) { delete LUTS[id]; return bd().then(function (b) { b.transaction("luts", "readwrite").objectStore("luts").delete(id); }).catch(function () { }); }
  var pronto = bd().then(function (b) { return new Promise(function (ok) { var r = b.transaction("luts").objectStore("luts").getAll(); r.onsuccess = function () { (r.result || []).forEach(function (o) { LUTS[o.id] = o; }); ok(); }; r.onerror = function () { ok(); }; }); }).catch(function () { });

  /* ---------- tela (dentro da aba AJUSTES do editor) ---------- */
  function corDe(f, criar) { if (!f) return null; if (!f.aj._cor && criar) f.aj._cor = {}; return f.aj._cor || null; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]; }); }
  function html(f, sl) { var c = corDe(f) || {}, nv = c.nv || {}, s = (c.sel || {})[EST.banda] || {}, lst = Object.keys(LUTS).map(function (k) { return LUTS[k]; });
    var h = '<div class="c-tit">CURVAS</div><div class="c-linha">' + CANAIS.map(function (k) { return '<button type="button" class="chip' + (EST.canal === k[0] ? " on" : "") + '" data-k="cxCanal" data-v="' + k[0] + '">' + k[1] + (reta((c.cv || {})[k[0]]) ? "" : " •") + "</button>"; }).join("") + '<button type="button" class="chip" data-k="cxZeraCurva">ZERAR CURVA</button></div>'
      + '<canvas id="cxCurva" width="512" height="512" style="display:block;width:100%;max-width:280px;aspect-ratio:1;margin:6px auto;border-radius:10px;border:1px solid rgba(255,255,255,.14);touch-action:none;cursor:crosshair" aria-label="Curva: arraste para criar e mover pontos; dois toques num ponto tira"></canvas>'
      + '<p class="c-nota" style="margin:0 0 6px">Arraste na linha para criar e mover pontos. Dois toques num ponto tira.</p><div class="c-rolar">' + Object.keys(PRE).map(function (k) { return '<button type="button" class="chip" data-k="cxPre" data-v="' + k + '">' + PRE[k][0] + "</button>"; }).join("") + "</div>"
      + '<div class="c-tit">NÍVEIS</div>' + sl("cx:nv.p", "Preto", 0, 120, nv.p || 0) + sl("cx:nv.m", "Meio-tom", -100, 100, nv.m || 0) + sl("cx:nv.b", "Branco", 135, 255, nv.b == null ? 255 : nv.b)
      + '<div class="c-tit">COR POR COR</div><div class="c-linha">' + BANDAS.map(function (b) { var z = (c.sel || {})[b[0]]; return '<button type="button" class="chip' + (EST.banda === b[0] ? " on" : "") + '" data-k="cxBanda" data-v="' + b[0] + '" title="' + b[1] + '" aria-label="' + b[1] + '" style="min-width:34px;padding:0 6px"><i style="display:inline-block;width:16px;height:16px;border-radius:50%;background:' + b[3] + ';vertical-align:middle"></i>' + (z && (z.h || z.s || z.l) ? " •" : "") + "</button>"; }).join("") + "</div>"
      + sl("cx:sel.h", "Matiz", -100, 100, s.h || 0) + sl("cx:sel.s", "Saturação", -100, 100, s.s || 0) + sl("cx:sel.l", "Luz", -100, 100, s.l || 0)
      + '<div class="c-tit">LUT (.CUBE OU .3DL)</div><div class="c-linha"><label class="chip ok" style="position:relative;overflow:hidden;display:inline-flex;align-items:center">＋ IMPORTAR LUT<input type="file" id="cxLutArq" accept=".cube,.3dl,.CUBE,.3DL" multiple style="position:absolute;inset:0;opacity:0;cursor:pointer;font-size:16px"></label>' + (c.lut && c.lut.id ? '<button type="button" class="chip perigo" data-k="cxSemLut">SEM LUT</button>' : "") + "</div>"
      + (lst.length ? '<div class="c-rolar">' + lst.map(function (l) { return '<button type="button" class="chip' + (c.lut && c.lut.id === l.id ? " on" : "") + '" data-k="cxLut" data-v="' + l.id + '">▦ ' + esc(l.nome) + "</button>"; }).join("") + "</div>" + (c.lut && c.lut.id ? sl("cx:lut.int", "Força da LUT", 0, 100, c.lut.int == null ? 100 : c.lut.int, "%") + '<div class="c-linha"><button type="button" class="chip perigo" data-k="cxApagaLut">APAGAR ESTA LUT DO APARELHO</button></div>' : "")
        : '<p class="c-nota">LUT é uma tabela de cor pronta. Importe as suas (da câmera ou as que você comprou): elas ficam só neste aparelho.</p>')
      + '<div class="c-tit">EQUILÍBRIO DE CORES</div><div class="c-linha">' + FAIXAS.map(function (q) { var z = (c.bal || {})[q[0]]; return '<button type="button" class="chip' + (EST.faixa === q[0] ? " on" : "") + '" data-k="cxFaixa" data-v="' + q[0] + '">' + q[1] + (z && (z.r || z.g || z.b) ? " •" : "") + "</button>"; }).join("") + "</div>"
      + (function () { var z = (c.bal || {})[EST.faixa] || {}; return sl("cx:bal.r", "Ciano ↔ Vermelho", -100, 100, z.r || 0) + sl("cx:bal.g", "Magenta ↔ Verde", -100, 100, z.g || 0) + sl("cx:bal.b", "Amarelo ↔ Azul", -100, 100, z.b || 0); })()
      + '<div class="c-tit">PRETO E BRANCO POR COR</div><div class="c-linha"><button type="button" class="chip' + (c.pb && c.pb.on ? " on" : "") + '" data-k="cxPb">' + (c.pb && c.pb.on ? "✓ LIGADO" : "LIGAR") + '</button>' + (c.pb && c.pb.on ? '<button type="button" class="chip" data-k="cxPbPre" data-v="60,35,5">CÉU ESCURO</button><button type="button" class="chip" data-k="cxPbPre" data-v="20,70,10">PELE CLARA</button><button type="button" class="chip" data-k="cxPbPre" data-v="30,59,11">NORMAL</button>' : "") + "</div>"
      + (c.pb && c.pb.on ? sl("cx:pb.r", "Quanto do vermelho", -50, 150, c.pb.r == null ? 30 : c.pb.r, "%") + sl("cx:pb.g", "Quanto do verde", -50, 150, c.pb.g == null ? 59 : c.pb.g, "%") + sl("cx:pb.b", "Quanto do azul", -50, 150, c.pb.b == null ? 11 : c.pb.b, "%") : "")
      + '<div class="c-tit">MAPA DE DEGRADÊ (duas cores)</div><div class="c-rolar">' + Object.keys(GRADS).map(function (k) { var g = GRADS[k]; return '<button type="button" class="chip' + (c.grad && c.grad.id === k ? " on" : "") + '" data-k="cxGrad" data-v="' + k + '"><i style="display:inline-block;width:26px;height:12px;border-radius:4px;vertical-align:middle;margin-right:5px;background:linear-gradient(90deg,rgb(' + g[1] + "),rgb(" + g[2] + '))"></i>' + g[0] + "</button>"; }).join("") + "</div>"
      + (c.grad && c.grad.id ? sl("cx:grad.int", "Força do degradê", 0, 100, c.grad.int == null ? 100 : c.grad.int, "%") : "")
      + '<div class="c-tit">POSTERIZAR, LIMIAR E INVERTER</div>' + sl("cx:ex.post", "Posterizar (níveis de cor; 0 = desligado)", 0, 16, c.post || 0) + sl("cx:ex.lim", "Limiar preto/branco (0 = desligado)", 0, 254, c.lim || 0)
      + '<div class="c-linha"><button type="button" class="chip' + (c.inv ? " on" : "") + '" data-k="cxInv">' + (c.inv ? "✓ " : "") + 'INVERTER (NEGATIVO)</button></div>'
      + '<div class="c-linha" style="margin-top:8px"><button type="button" class="chip" data-k="cxTodas">⇉ USAR ESTA COR EM TODAS AS FOTOS</button><button type="button" class="chip" data-k="cxZerar">ZERAR A COR AVANÇADA</button></div>';
    return h; }
  function pts(f, criar) { var c = corDe(f, criar); if (!c) return [[0, 0], [255, 255]]; c.cv = c.cv || {}; if (!c.cv[EST.canal]) { if (!criar) return [[0, 0], [255, 255]]; c.cv[EST.canal] = [[0, 0], [255, 255]]; } return c.cv[EST.canal]; }
  function pintar(f) { var k = document.getElementById("cxCurva"); if (!k) return; var x = k.getContext("2d"), W = k.width, p = pts(f), T = tabela(p), cor = CANAIS.filter(function (q) { return q[0] === EST.canal; })[0][2];
    x.clearRect(0, 0, W, W); x.fillStyle = "rgba(10,14,22,.85)"; x.fillRect(0, 0, W, W); x.strokeStyle = "rgba(255,255,255,.1)"; x.lineWidth = 1; for (var g = 1; g < 4; g++) { x.beginPath(); x.moveTo(W * g / 4, 0); x.lineTo(W * g / 4, W); x.moveTo(0, W * g / 4); x.lineTo(W, W * g / 4); x.stroke(); }
    x.strokeStyle = "rgba(255,255,255,.22)"; x.beginPath(); x.moveTo(0, W); x.lineTo(W, 0); x.stroke(); x.strokeStyle = cor; x.lineWidth = 3; x.beginPath(); for (var i = 0; i < 256; i++) { var px = i / 255 * W, py = W - T[i] / 255 * W; if (i) x.lineTo(px, py); else x.moveTo(px, py); } x.stroke();
    p.forEach(function (q, n) { x.beginPath(); x.arc(q[0] / 255 * W, W - q[1] / 255 * W, n === EST.pega ? 13 : 9, 0, 7); x.fillStyle = n === EST.pega ? "#E8B54A" : "#fff"; x.fill(); x.strokeStyle = "#000"; x.lineWidth = 2; x.stroke(); }); }
  function definir(f, chave, v) { var c = corDe(f, true), p = chave.split("."); v = +v;
    if (p[0] === "nv") { c.nv = c.nv || {}; c.nv[p[1]] = v; } else if (p[0] === "sel") { c.sel = c.sel || {}; c.sel[EST.banda] = c.sel[EST.banda] || {}; c.sel[EST.banda][p[1]] = v; } else if (p[0] === "lut" && c.lut) c.lut.int = v;
    else if (p[0] === "bal") { c.bal = c.bal || {}; c.bal[EST.faixa] = c.bal[EST.faixa] || {}; c.bal[EST.faixa][p[1]] = v; } else if (p[0] === "pb" && c.pb) c.pb[p[1]] = v; else if (p[0] === "grad" && c.grad) c.grad.int = v; else if (p[0] === "ex") { c[p[1]] = p[1] === "post" && v < 2 ? 0 : v; } }
  /* liga a caixa de controles do editor: o.foto() = foto atual, o.fotos() = todas, o.mudou(rapido), o.painel(), o.aviso(t) */
  function ligar(caixa, o) { var ultToque = 0;
    function pos(e) { var k = document.getElementById("cxCurva"), b = k.getBoundingClientRect(); return [Math.max(0, Math.min(255, (e.clientX - b.left) / b.width * 255)), Math.max(0, Math.min(255, 255 - (e.clientY - b.top) / b.height * 255))]; }
    caixa.addEventListener("pointerdown", function (e) { if (e.target.id !== "cxCurva") return; var f = o.foto(); if (!f) return; e.preventDefault(); var q = pos(e), p = pts(f, true), perto = -1, dm = 18;
      p.forEach(function (z, n) { var d = Math.hypot(z[0] - q[0], z[1] - q[1]); if (d < dm) { dm = d; perto = n; } });
      var agora = Date.now(); if (perto >= 0 && agora - ultToque < 380 && p.length > 2 && perto > 0 && perto < p.length - 1) { p.splice(perto, 1); EST.pega = -1; ultToque = 0; pintar(f); o.mudou(false); return; } ultToque = agora;
      if (perto < 0) { if (p.length >= 12) return; p.push([Math.round(q[0]), Math.round(q[1])]); p.sort(function (a, b) { return a[0] - b[0]; }); perto = p.findIndex(function (z) { return z[0] === Math.round(q[0]) && z[1] === Math.round(q[1]); }); }
      EST.pega = perto; try { e.target.setPointerCapture(e.pointerId); } catch (x) { } pintar(f); o.mudou(true); });
    caixa.addEventListener("pointermove", function (e) { if (e.target.id !== "cxCurva" || EST.pega < 0 || !e.buttons && e.pointerType === "mouse") return; var f = o.foto(), p = pts(f, true), q = pos(e), n = EST.pega, ponta = n === 0 || n === p.length - 1;
      var x = ponta ? p[n][0] : Math.max(p[n - 1][0] + 2, Math.min(p[n + 1][0] - 2, Math.round(q[0]))); p[n] = [x, Math.round(q[1])]; pintar(f); o.mudou(true); });
    var solta = function (e) { if (e.target.id !== "cxCurva" || EST.pega < 0) return; EST.pega = -1; pintar(o.foto()); o.mudou(false); };
    caixa.addEventListener("pointerup", solta); caixa.addEventListener("pointercancel", solta);
    caixa.addEventListener("change", function (e) { if (e.target.id !== "cxLutArq") return; var arqs = [].slice.call(e.target.files || []); e.target.value = ""; if (!arqs.length) return; var f = o.foto(), erro = "", ult = null;
      Promise.all(arqs.map(function (a) { return a.text().then(function (t) { return guardar(a.name.replace(/\.(cube|3dl)$/i, ""), lerLut(t, a.name)); }).then(function (l) { ult = l; }).catch(function (x) { erro = (x && x.message) || "não consegui ler"; }); }))
        .then(function () { if (ult && f) { corDe(f, true).lut = {id: ult.id, int: 100}; } o.painel(); o.mudou(false); o.aviso(ult ? "▦ LUT aplicada: " + ult.nome.slice(0, 40) : "Não deu: " + erro.slice(0, 60), !ult); }); });
    new MutationObserver(function () { var k = document.getElementById("cxCurva"); if (k && !k.__ok) { k.__ok = 1; pintar(o.foto()); } }).observe(caixa, {childList: true, subtree: true}); }
  var ACOES = {
    cxCanal: function (v) { EST.canal = v; EST.pega = -1; return "painel"; }, cxBanda: function (v) { EST.banda = v; return "painel"; },
    cxZeraCurva: function (v, f) { var c = corDe(f); if (c && c.cv) delete c.cv[EST.canal]; return "painel"; },
    cxPre: function (v, f) { var c = corDe(f, true); c.cv = c.cv || {}; c.cv[EST.canal] = JSON.parse(JSON.stringify(PRE[v][1])); return "painel"; },
    cxLut: function (v, f) { var c = corDe(f, true); c.lut = {id: v, int: c.lut && c.lut.int != null ? c.lut.int : 100}; return "painel"; },
    cxSemLut: function (v, f) { var c = corDe(f); if (c) delete c.lut; return "painel"; },
    cxApagaLut: function (v, f, o) { var c = corDe(f); if (!c || !c.lut) return; if (!confirm("Apagar esta LUT deste aparelho? As fotos que usam ficam sem ela.")) return; var id = c.lut.id; apagar(id); (o.fotos() || []).forEach(function (z) { if (z.aj._cor && z.aj._cor.lut && z.aj._cor.lut.id === id) delete z.aj._cor.lut; }); return "painel"; },
    cxZerar: function (v, f) { delete f.aj._cor; return "painel"; },
    cxFaixa: function (v) { EST.faixa = v; return "painel"; },
    cxPb: function (v, f) { var c = corDe(f, true); c.pb = c.pb || {r: 30, g: 59, b: 11}; c.pb.on = !c.pb.on; return "painel"; },
    cxPbPre: function (v, f) { var c = corDe(f, true), q = v.split(","); c.pb = {on: true, r: +q[0], g: +q[1], b: +q[2]}; return "painel"; },
    cxGrad: function (v, f) { var c = corDe(f, true); if (c.grad && c.grad.id === v) delete c.grad; else c.grad = {id: v, int: c.grad && c.grad.int != null ? c.grad.int : 100}; return "painel"; },
    cxInv: function (v, f) { var c = corDe(f, true); c.inv = !c.inv; return "painel"; },
    cxTodas: function (v, f, o) { var c = corDe(f), n = 0; (o.fotos() || []).forEach(function (z) { if (z === f) return; if (c) z.aj._cor = JSON.parse(JSON.stringify(c)); else delete z.aj._cor; n++; }); o.aviso(n ? "⇉ Cor aplicada em " + n + " foto" + (n > 1 ? "s" : "") : "Só há esta foto aberta", !n); return "painel"; }
  };
  window.BWFotoCor = {aplicar: aplicar, aplicarDados: aplicarDados, ativo: ativo, tabela: tabela, lerLut: lerLut, guardar: guardar, LUTS: LUTS, pronto: pronto, html: html, ligar: ligar, definir: definir, ACOES: ACOES, pintar: pintar, EST: EST};
})();
