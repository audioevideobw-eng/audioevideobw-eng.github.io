/* BW · Editor de fotos — LIQUEFAZER e CAMADAS DE AJUSTE (08/12/2026). Tudo no aparelho: sem rede, sem conta.
   LIQUEFAZER: f.liq = [{t: "emp"|"inc"|"enc", x, y, r, dx, dy, f}] em FRAÇÃO da foto de origem (vale na prévia e no arquivo cheio).
     emp = empurrar (arrastar), inc = inchar, enc = encolher. A conta anda num mapa de deslocamento pequeno e a foto é refeita só na área mexida.
   CAMADAS DE AJUSTE: f.locais = [{id, nome, on, onde: "tudo"|"cor"|"ceu"|"cima"|"baixo"|"centro"|"bordas", cor: [r,g,b], tol, suave, inv, exp, cont, sat, temp, tinta, op}]
     — cada camada muda a luz e a cor só ONDE ela vale (uma cor tocada na foto, o céu achado sozinho, um degradê…), liga/desliga e nada é apagado.
     Valem sobre a FOTO (não sobre textos e adesivos). Conta própria da Brightway. */
(function () {
  "use strict";
  var EST = {liq: "", r: 12, f: 60, alvo: null}, MEMO = new WeakMap();
  function dims(f) { return [f.width || f.naturalWidth, f.height || f.naturalHeight]; }
  /* ---------- LIQUEFAZER ---------- */
  function mapa(liq, W, H) { var gw = W >= H ? 200 : Math.max(16, Math.round(200 * W / H)), gh = W >= H ? Math.max(16, Math.round(200 * H / W)) : 200, n = gw * gh, ox = new Float32Array(n), oy = new Float32Array(n), tx = new Float32Array(n), ty = new Float32Array(n);
    var amostra = function (a, x, y) { x = x < 0 ? 0 : x > gw - 1 ? gw - 1 : x; y = y < 0 ? 0 : y > gh - 1 ? gh - 1 : y; var x0 = x | 0, y0 = y | 0, x1 = x0 < gw - 1 ? x0 + 1 : x0, y1 = y0 < gh - 1 ? y0 + 1 : y0, fx = x - x0, fy = y - y0; return (a[y0 * gw + x0] * (1 - fx) + a[y0 * gw + x1] * fx) * (1 - fy) + (a[y1 * gw + x0] * (1 - fx) + a[y1 * gw + x1] * fx) * fy; };
    liq.forEach(function (s) { var cx = s.x * (gw - 1), cy = s.y * (gh - 1), r = Math.max(1.5, s.r * gw), fo = (s.f == null ? 60 : s.f) / 100, dx = (s.dx || 0) * gw, dy = (s.dy || 0) * gh;
      var x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(gw - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(gh - 1, Math.ceil(cy + r));
      tx.set(ox); ty.set(oy);
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var ddx = x - cx, ddy = y - cy, d = Math.sqrt(ddx * ddx + ddy * ddy); if (d >= r) continue; var w = 1 - d / r; w = w * w * (3 - 2 * w); var qx, qy;
        if (s.t === "emp") { qx = x - dx * w * fo; qy = y - dy * w * fo; } else { var k = (s.t === "inc" ? -0.55 : 0.75) * w * fo; qx = cx + ddx * (1 + k); qy = cy + ddy * (1 + k); }
        var i = y * gw + x; ox[i] = amostra(tx, qx, qy) + (qx - x); oy[i] = amostra(ty, qx, qy) + (qy - y); } });
    return {gw: gw, gh: gh, ox: ox, oy: oy, amostra: amostra}; }
  function liquefazer(img, liq, extra) { var wh = dims(img), W = wh[0], H = wh[1], ch = JSON.stringify(liq) + "|" + (extra || ""), m = MEMO.get(img); if (m && m.ch === ch) return m.c;
    var M = mapa(liq, W, H), c = (m && m.c) || document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(img, 0, 0, W, H);
    /* área mexida (com folga) */
    var bx0 = 1, by0 = 1, bx1 = 0, by1 = 0; liq.forEach(function (s) { var r = s.r * 1.2 + Math.abs(s.dx || 0), ry = s.r * W / H * 1.2 + Math.abs(s.dy || 0); bx0 = Math.min(bx0, s.x - r); bx1 = Math.max(bx1, s.x + r); by0 = Math.min(by0, s.y - ry); by1 = Math.max(by1, s.y + ry); });
    var X0 = Math.max(0, Math.floor(bx0 * W)), X1 = Math.min(W, Math.ceil(bx1 * W)), Y0 = Math.max(0, Math.floor(by0 * H)), Y1 = Math.min(H, Math.ceil(by1 * H)), w = X1 - X0, h = Y1 - Y0; if (w < 1 || h < 1) { MEMO.set(img, {ch: ch, c: c}); return c; }
    var src = x.getImageData(0, 0, W, H).data, out = x.createImageData(w, h), o = out.data, sx = (M.gw - 1) / (W - 1 || 1), sy = (M.gh - 1) / (H - 1 || 1), kx = W / M.gw, ky = H / M.gh;
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var px = X0 + xx, py = Y0 + yy, gx = px * sx, gy = py * sy, u = px + M.amostra(M.ox, gx, gy) * kx, v = py + M.amostra(M.oy, gx, gy) * ky;
      u = u < 0 ? 0 : u > W - 1 ? W - 1 : u; v = v < 0 ? 0 : v > H - 1 ? H - 1 : v; var u0 = u | 0, v0 = v | 0, u1 = u0 < W - 1 ? u0 + 1 : u0, v1 = v0 < H - 1 ? v0 + 1 : v0, fu = u - u0, fv = v - v0, a = (v0 * W + u0) * 4, b = (v0 * W + u1) * 4, cc = (v1 * W + u0) * 4, d = (v1 * W + u1) * 4, j = (yy * w + xx) * 4;
      for (var k = 0; k < 4; k++) o[j + k] = (src[a + k] * (1 - fu) + src[b + k] * fu) * (1 - fv) + (src[cc + k] * (1 - fu) + src[d + k] * fu) * fv; }
    x.putImageData(out, X0, Y0); MEMO.set(img, {ch: ch, c: c}); return c; }
  function fonte(img, f) { var l = f && f.liq; if (!l || !l.length) return img; var wh = dims(img); if (!wh[0] || !wh[1]) return img; return liquefazer(img, l, JSON.stringify([f.man || 0, f.ruido || 0])); }
  function traco(a, b) { var s = {t: EST.liq, x: a.x, y: a.y, r: +(EST.r / 100).toFixed(4), f: EST.f}; if (EST.liq === "emp") { if (!b) return null; s.dx = +(b.x - a.x).toFixed(5); s.dy = +(b.y - a.y).toFixed(5); if (Math.abs(s.dx) + Math.abs(s.dy) < 0.002) return null; } return s; }
  /* ---------- CAMADAS DE AJUSTE ---------- */
  var ONDE = [["tudo", "▣ A foto toda"], ["cor", "🎯 Uma cor (toque na foto)"], ["ceu", "☁ O céu"], ["cima", "⬒ De cima para baixo"], ["baixo", "⬓ De baixo para cima"], ["centro", "◉ O centro"], ["bordas", "◎ As bordas"]];
  var BAR = [["exp", "Exposição"], ["cont", "Contraste"], ["sat", "Saturação"], ["temp", "Temperatura (frio ↔ quente)"], ["tinta", "Matiz (verde ↔ magenta)"]];
  function nova(onde) { return {id: "lc" + Date.now().toString(36) + Math.floor(Math.random() * 99), nome: (ONDE.filter(function (o) { return o[0] === onde; })[0] || ONDE[0])[1].replace(/^\S+\s/, ""), on: 1, onde: onde || "tudo", cor: null, tol: 35, suave: 40, inv: 0, exp: 0, cont: 0, sat: 0, temp: 0, tinta: 0, op: 100}; }
  function ativa(l) { return l && l.on && l.op > 0 && (l.exp || l.cont || l.sat || l.temp || l.tinta || l.ver) && (l.onde !== "cor" || l.cor); }
  /* máscara 0–255 no tamanho w×h. Céu: achado numa cópia pequena (claro/azulado e liso, ligado ao alto da foto) e ampliado suave. */
  function mascara(d, w, h, l) { var n = w * h, m = new Uint8Array(n), i, x, y;
    if (l.onde === "tudo") m.fill(255);
    else if (l.onde === "cima" || l.onde === "baixo") { var su = 0.15 + l.suave / 100 * 0.7; for (y = 0; y < h; y++) { var t = l.onde === "cima" ? y / h : 1 - y / h, v = t <= 0.5 - su / 2 ? 1 : t >= 0.5 + su / 2 ? 0 : 1 - (t - (0.5 - su / 2)) / su; v = Math.round(v * 255); for (x = 0; x < w; x++) m[y * w + x] = v; } }
    else if (l.onde === "centro" || l.onde === "bordas") { var rr = 0.25 + l.tol / 100 * 0.5, s2 = 0.1 + l.suave / 100 * 0.5; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var dx = (x / w - 0.5) * 2, dy = (y / h - 0.5) * 2, q = Math.sqrt(dx * dx + dy * dy), vv = q <= rr ? 1 : q >= rr + s2 ? 0 : 1 - (q - rr) / s2; m[y * w + x] = Math.round((l.onde === "centro" ? vv : 1 - vv) * 255); } }
    else if (l.onde === "cor" && l.cor) { var c0 = l.cor, tol = 12 + l.tol * 1.6, sv = 6 + l.suave * 1.2, mx0 = Math.max(c0[0], c0[1], c0[2]), mn0 = Math.min(c0[0], c0[1], c0[2]), L0 = (mx0 + mn0) / 2;
      for (i = 0; i < n; i++) { var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], L = (Math.max(r, g, b) + Math.min(r, g, b)) / 2, kL = L0 > 8 ? L / L0 : 1; kL = kL < 0.4 ? 0.4 : kL > 2.5 ? 2.5 : kL;   /* compara a cor "descontando" o claro/escuro */
        var e1 = r - c0[0] * kL, e2 = g - c0[1] * kL, e3 = b - c0[2] * kL, dist = Math.sqrt(e1 * e1 + e2 * e2 + e3 * e3) + Math.abs(L - L0) * 0.35; m[i] = dist <= tol ? 255 : dist >= tol + sv ? 0 : Math.round(255 * (1 - (dist - tol) / sv)); } }
    else if (l.onde === "ceu") { var k = Math.max(1, Math.round(Math.max(w, h) / 220)), sw = Math.max(8, Math.round(w / k)), sh = Math.max(8, Math.round(h / k)), cand = new Uint8Array(sw * sh), lum = new Float32Array(sw * sh), lim = 40 + (100 - l.tol) * 1.2;
      for (y = 0; y < sh; y++) for (x = 0; x < sw; x++) { var p = (Math.min(h - 1, y * k) * w + Math.min(w - 1, x * k)) * 4, R = d[p], G = d[p + 1], B = d[p + 2], Lq = 0.3 * R + 0.59 * G + 0.11 * B; lum[y * sw + x] = Lq;
        var azul = B > R + 8 && B >= G - 6, claro = Lq > 150 && Math.max(R, G, B) - Math.min(R, G, B) < 45, por = R > 150 && B > 90 && Lq > 140; cand[y * sw + x] = (Lq > lim && (azul || claro || por)) ? 1 : 0; }
      for (y = 1; y < sh - 1; y++) for (x = 1; x < sw - 1; x++) { var j = y * sw + x; if (cand[j] && (Math.abs(lum[j] - lum[j - 1]) + Math.abs(lum[j] - lum[j - sw])) > 34) cand[j] = 0; }   /* textura (árvore, prédio) não é céu */
      var cheio = new Uint8Array(sw * sh), fila = [], linhas = Math.max(1, Math.round(sh * 0.04)); for (y = 0; y < linhas; y++) for (x = 0; x < sw; x++) if (cand[y * sw + x]) { cheio[y * sw + x] = 1; fila.push(y * sw + x); }
      while (fila.length) { var a = fila.pop(), ax = a % sw, ay = (a / sw) | 0, viz = [ax > 0 ? a - 1 : -1, ax < sw - 1 ? a + 1 : -1, ay > 0 ? a - sw : -1, ay < sh - 1 ? a + sw : -1]; for (var z = 0; z < 4; z++) { var b2 = viz[z]; if (b2 >= 0 && cand[b2] && !cheio[b2]) { cheio[b2] = 1; fila.push(b2); } } }
      var cs = document.createElement("canvas"); cs.width = sw; cs.height = sh; var xs = cs.getContext("2d"), ids = xs.createImageData(sw, sh); for (i = 0; i < sw * sh; i++) { ids.data[i * 4] = ids.data[i * 4 + 1] = ids.data[i * 4 + 2] = cheio[i] ? 255 : 0; ids.data[i * 4 + 3] = 255; } xs.putImageData(ids, 0, 0);
      var cg = document.createElement("canvas"); cg.width = w; cg.height = h; var xg = cg.getContext("2d", {willReadFrequently: true}); xg.imageSmoothingQuality = "high"; xg.drawImage(cs, 0, 0, w, h); var dg = xg.getImageData(0, 0, w, h).data; for (i = 0; i < n; i++) m[i] = dg[i * 4]; cs.width = cg.width = 1; }
    if (l.inv) for (i = 0; i < n; i++) m[i] = 255 - m[i];
    return m; }
  function aplicar(x, w, h, locais) { var L = (locais || []).filter(ativa); if (!L.length) return; var id = x.getImageData(0, 0, w, h), d = id.data, n = w * h;
    L.forEach(function (l) { var m = mascara(d, w, h, l), op = l.op / 100, ex = Math.pow(2, l.exp / 50), ct = 1 + l.cont / 100, st = 1 + l.sat / 100, tp = l.temp / 100 * 38, ti = l.tinta / 100 * 30;
      for (var i = 0; i < n; i++) { var a = m[i]; if (!a) continue; a = a / 255 * op; var p = i * 4, r = d[p], g = d[p + 1], b = d[p + 2];
        if (l.ver) { d[p] = r + (255 - r) * a * 0.75; d[p + 1] = g * (1 - a * 0.6); d[p + 2] = b * (1 - a * 0.6); continue; }
        var R = r * ex + tp + ti * 0.5, G = g * ex - ti, B = b * ex - tp + ti * 0.5; R = (R - 128) * ct + 128; G = (G - 128) * ct + 128; B = (B - 128) * ct + 128; var Y = 0.299 * R + 0.587 * G + 0.114 * B; R = Y + (R - Y) * st; G = Y + (G - Y) * st; B = Y + (B - Y) * st;
        d[p] = r + (R - r) * a; d[p + 1] = g + (G - g) * a; d[p + 2] = b + (B - b) * a; } });
    x.putImageData(id, 0, 0); }
  /* ---------- painel ---------- */
  function html(f, sl) { var nl = (f.liq || []).length, h = '<div class="c-tit">LIQUEFAZER (empurrar, inchar e encolher)</div><div class="c-linha">' + [["emp", "☞ EMPURRAR"], ["inc", "◉ INCHAR"], ["enc", "◎ ENCOLHER"]].map(function (q) { return '<button type="button" class="chip' + (EST.liq === q[0] ? " on" : "") + '" data-k="lqModo" data-v="' + q[0] + '">' + q[1] + "</button>"; }).join("") + (nl ? '<button type="button" class="chip" data-k="lqDesfaz">↶ ÚLTIMO</button><button type="button" class="chip perigo" data-k="lqLimpa">LIMPAR (' + nl + ")</button>" : "") + "</div>";
    if (EST.liq) h += sl("lq:r", "Tamanho do pincel", 3, 40, EST.r, "%") + sl("lq:f", "Força", 10, 100, EST.f, "%") + '<p class="c-nota" style="margin:0 0 6px">' + (EST.liq === "emp" ? "Arraste na foto: a área do pincel vai junto com o dedo." : "Toque na foto: cada toque " + (EST.liq === "inc" ? "aumenta" : "diminui") + " um pouco a área.") + " Vale no tamanho cheio ao salvar. Use com cuidado em rosto e corpo de outras pessoas.</p>";
    var L = f.locais || []; h += '<div class="c-tit">CAMADAS DE AJUSTE (luz e cor só numa parte da foto)</div><div class="c-linha"><button type="button" class="chip" data-k="lcNova" data-v="tudo">＋ FOTO TODA</button><button type="button" class="chip" data-k="lcNova" data-v="cor">＋ UMA COR</button><button type="button" class="chip" data-k="lcNova" data-v="ceu">＋ CÉU</button><button type="button" class="chip" data-k="lcNova" data-v="cima">＋ DEGRADÊ</button><button type="button" class="chip" data-k="lcNova" data-v="centro">＋ CENTRO</button></div>';
    L.forEach(function (l, i) { var ab = EST.alvo === l.id;
      h += '<div class="lc-cam' + (l.on ? "" : " off") + '"><div class="c-linha" style="margin:0"><button type="button" class="chip' + (l.on ? " on" : "") + '" data-k="lcOn" data-v="' + l.id + '" title="Ligar / desligar para comparar">' + (l.on ? "●" : "○") + '</button><button type="button" class="chip' + (ab ? " on" : "") + '" data-k="lcAbre" data-v="' + l.id + '" style="flex:1;text-align:left">' + (ab ? "▾ " : "▸ ") + String(l.nome).replace(/[<>&]/g, "") + '</button>' + (i ? '<button type="button" class="chip" data-k="lcSobe" data-v="' + l.id + '" title="Aplicar antes">▲</button>' : "") + '<button type="button" class="chip perigo" data-k="lcTira" data-v="' + l.id + '" title="Excluir a camada">✕</button></div>';
      if (ab) { h += '<label class="c-rot" style="display:block;margin:6px 0 2px">Onde vale</label><select data-k="lc:onde" style="width:100%;font-size:16px">' + ONDE.map(function (o) { return '<option value="' + o[0] + '"' + (l.onde === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
        if (l.onde === "cor") h += '<div class="c-linha" style="margin-top:6px"><button type="button" class="chip' + (EST.pega ? " on" : "") + '" data-k="lcPega">' + (EST.pega ? "✓ TOQUE NA COR DA FOTO" : "🎯 ESCOLHER A COR NA FOTO") + "</button>" + (l.cor ? '<i style="display:inline-block;width:22px;height:22px;border-radius:50%;border:2px solid #fff;background:rgb(' + l.cor.join(",") + ')"></i>' : '<span class="c-nota">nenhuma cor escolhida ainda</span>') + "</div>";
        if (l.onde !== "tudo") h += (l.onde === "cor" || l.onde === "ceu" || l.onde === "centro" || l.onde === "bordas" ? sl("lc:tol", l.onde === "cor" ? "Quanto de cores parecidas entra" : l.onde === "ceu" ? "Quanto de céu pega" : "Tamanho", 0, 100, l.tol, "%") : "") + sl("lc:suave", "Borda suave", 0, 100, l.suave, "%") + '<div class="c-linha"><button type="button" class="chip' + (l.inv ? " on" : "") + '" data-k="lcInv">⇄ INVERTER (o resto da foto)</button><button type="button" class="chip' + (l.ver ? " on" : "") + '" data-k="lcVer">👁 VER ONDE VALE</button></div>';
        h += '<div class="c-linha"><button type="button" class="chip' + (l.sobre ? " on" : "") + '" data-k="lcSobre">' + (l.sobre ? "✓ " : "") + 'POR CIMA DE TUDO (textos, adesivos, logo)</button></div>'; h += BAR.map(function (b) { return sl("lc:" + b[0], b[1], -100, 100, l[b[0]] || 0, ""); }).join("") + sl("lc:op", "Quanto da camada entra", 0, 100, l.op, "%"); }
      h += "</div>"; });
    if (L.length) h += '<p class="c-nota" style="margin:4px 0 6px">As camadas são aplicadas na ordem da lista, por cima dos ajustes da foto. Valem na foto; ligue POR CIMA DE TUDO na camada para ela pegar também os textos, adesivos e a logo.</p>';
    return h; }
  function alvo(f) { return (f.locais || []).filter(function (l) { return l.id === EST.alvo; })[0]; }
  function trocar(f, l, mud) { f.locais = (f.locais || []).map(function (q) { return q === l ? Object.assign({}, l, mud) : q; }); }
  function definir(f, k, v) { if (k === "r" || k === "f") return false; var l = alvo(f); if (!l) return false; var m = {}; m[k] = k === "onde" ? String(v) : +v; if (k === "onde") m.nome = (ONDE.filter(function (o) { return o[0] === v; })[0] || ONDE[0])[1].replace(/^\S+\s/, ""); trocar(f, l, m); return true; }
  function definirLiq(k, v) { EST[k] = +v; }
  var ACOES = {
    lqModo: function (v) { EST.liq = EST.liq === v ? "" : v; EST.pega = 0; return "painel"; },
    lqDesfaz: function (v, f) { if (f.liq && f.liq.length) f.liq = f.liq.slice(0, -1); return "painel"; },
    lqLimpa: function (v, f) { f.liq = []; return "painel"; },
    lcNova: function (v, f) { var l = nova(v); f.locais = (f.locais || []).concat([l]); EST.alvo = l.id; EST.pega = v === "cor" ? 1 : 0; EST.liq = ""; return "painel"; },
    lcOn: function (v, f) { f.locais = (f.locais || []).map(function (q) { return q.id === v ? Object.assign({}, q, {on: q.on ? 0 : 1}) : q; }); return "painel"; },
    lcAbre: function (v) { EST.alvo = EST.alvo === v ? null : v; EST.pega = 0; return "painel"; },
    lcSobe: function (v, f) { var L = (f.locais || []).slice(), i = L.findIndex(function (q) { return q.id === v; }); if (i > 0) { var t = L[i - 1]; L[i - 1] = L[i]; L[i] = t; f.locais = L; } return "painel"; },
    lcTira: function (v, f) { f.locais = (f.locais || []).filter(function (q) { return q.id !== v; }); return "painel"; },
    lcInv: function (v, f) { var l = alvo(f); if (l) trocar(f, l, {inv: l.inv ? 0 : 1}); return "painel"; },
    lcSobre: function (v, f) { var l = alvo(f); if (l) trocar(f, l, {sobre: l.sobre ? 0 : 1}); return "painel"; },
    lcVer: function (v, f) { var l = alvo(f); if (l) trocar(f, l, {ver: l.ver ? 0 : 1}); return "painel"; },
    lcPega: function () { EST.pega = EST.pega ? 0 : 1; EST.liq = ""; return "painel"; }
  };
  function pegarCor(f, rgb) { var l = alvo(f); if (!l) return false; trocar(f, l, {cor: [rgb[0], rgb[1], rgb[2]]}); EST.pega = 0; return true; }
  window.BWFotoLocal = {fonte: fonte, liquefazer: liquefazer, traco: traco, aplicar: aplicar, mascara: mascara, html: html, definir: definir, definirLiq: definirLiq, ACOES: ACOES, pegarCor: pegarCor,
    modoLiq: function () { return EST.liq; }, pegando: function () { return !!EST.pega; }, sair: function () { EST.liq = ""; EST.pega = 0; }, limparVer: function (L) { return (L || []).map(function (l) { return l.ver ? Object.assign({}, l, {ver: 0}) : l; }); }};
})();
