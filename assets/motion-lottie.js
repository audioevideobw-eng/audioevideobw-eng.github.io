/* ESTÚDIO DE MOTION → LOTTIE (08/12/2026, Claude; ideia do estudo ArtCraft, feita do nosso jeito).
   Exporta o motion como arquivo Lottie (.json), o formato de animação leve que sites e apps tocam (lottie-web, LottieFiles, iOS/Android).
   Como funciona: o MESMO motor do motion roda escondido e, quadro a quadro, este arquivo lê onde cada item está (lugar, tamanho, giro e
   transparência) — então entrada, saída, "durante" e keyframes saem iguais. O DESENHO de cada item vai como o Lottie sabe desenhar:
   forma (retângulo, círculo, linha), foto (imagem embutida) e texto/emoji/etiqueta/selo (viram imagem com fundo transparente).
   NÃO entram (ficam listados para a pessoa): itens que mudam por dentro (número contando, gráfico, chat, lupa, piso…), desfoque e giro 3D
   dos efeitos, brilho neon, sombra e contorno dos textos. Nada sai do aparelho: este arquivo não fala com a internet. */
(function () {
  "use strict";
  var TEXTO = {texto: 1, chip: 1, selo: 1, emoji: 1}, NATIVO = {forma: 1, foto: 1};
  function cor(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim()) || (/^#?([0-9a-f]{3})$/i.exec(String(hex || "").trim()) ? [0, String(hex).replace("#", "").replace(/(.)/g, "$1$1")] : null); if (!m) return [1, 1, 1];
    var n = parseInt(m[1], 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map(function (v) { return Math.round(v * 1000) / 1000; }); }
  function ler(st) { var t = /translate\(\s*(-?[\d.]+)px\s*,\s*(-?[\d.]+)px\)/.exec(st.transform || ""), r = /rotate\(\s*(-?[\d.]+)deg\)/.exec(st.transform || ""), s = /scale\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\)/.exec(st.transform || "");
    return {x: t ? +t[1] : 0, y: t ? +t[2] : 0, r: r ? +r[1] : 0, sx: s ? +s[1] : 1, sy: s ? +s[2] : 1, o: st.opacity === "" ? 1 : +st.opacity}; }
  function prop(vals, n) { /* vals = [[quadro, v...]] → propriedade Lottie; parada se nunca muda, senão um keyframe "segura" por mudança */
    var muda = false; for (var i = 1; i < vals.length; i++) { for (var k = 1; k < vals[i].length; k++) if (Math.abs(vals[i][k] - vals[0][k]) > 0.005) { muda = true; break; } if (muda) break; }
    var um = function (v) { var a = v.slice(1); return n === 1 ? a[0] : a; };
    if (!muda || vals.length < 2) return {a: 0, k: vals.length ? um(vals[0]) : (n === 1 ? 0 : [0, 0, 0])};
    var ks = [], ant = null; vals.forEach(function (v) { var igual = ant && v.slice(1).every(function (x, q) { return Math.abs(x - ant[q + 1]) < 0.005; }); if (!igual) { ks.push({t: v[0], s: v.slice(1), h: 1}); ant = v; } }); return {a: 1, k: ks}; }
  function a3(v) { return Math.round(v * 100) / 100; }
  /* texto, etiqueta, selo e emoji viram IMAGEM (PNG com fundo transparente) desenhada aqui com a letra, a cor e o fundo que o motor mostra —
     assim tocam em qualquer player de Lottie, sem depender de a fonte estar instalada (texto "de verdade" no Lottie não toca no modo canvas). */
  function raster(c, it) { var p = it.props || {}, el = c.b.firstElementChild || c.b, cs = getComputedStyle(el), W = Math.ceil(c.w), H = Math.ceil(c.h); if (W < 2 || H < 2) return null;
    var txt = it.tipo === "emoji" ? String(p.emoji || "") : String(p.texto || ""); if (!txt.trim()) return null; if (cs.textTransform === "uppercase") txt = txt.toUpperCase();
    var k = Math.min(2, Math.sqrt(4e6 / (W * H))), cv = document.createElement("canvas"); cv.width = Math.max(2, Math.round(W * k)); cv.height = Math.max(2, Math.round(H * k)); var x = cv.getContext("2d"); x.scale(k, k);
    var bg = cs.backgroundColor, raio = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, H / 2, W / 2); if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") { x.fillStyle = bg; x.beginPath(); x.moveTo(raio, 0); x.arcTo(W, 0, W, H, raio); x.arcTo(W, H, 0, H, raio); x.arcTo(0, H, 0, 0, raio); x.arcTo(0, 0, W, 0, raio); x.closePath(); x.fill(); }
    var fs = parseFloat(cs.fontSize) || +p.tamanho || 60, lh = parseFloat(cs.lineHeight) || fs * 1.08, pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, maxW = Math.max(fs, W - pl - pr);
    x.font = (cs.fontStyle === "italic" ? "italic " : "") + (cs.fontWeight || "800") + " " + fs + "px " + (cs.fontFamily || "Inter,Arial,sans-serif"); x.textBaseline = "middle";
    var cor0 = it.tipo === "texto" ? (p.cor || cs.color) : cs.color, cor1 = p.destaque || cor0, forte = false, linhas = [[]], larg = [0], esp = x.measureText(" ").width;
    txt.split(/\n/).forEach(function (par, np) { if (np) { linhas.push([]); larg.push(0); } par.split(/\s+/).forEach(function (pal) { if (!pal) return; var pedacos = pal.split("*"), wp = 0, partes = [];
        pedacos.forEach(function (t, q) { if (q) forte = !forte; if (!t) return; var w = x.measureText(t).width; partes.push({t: t, w: w, f: forte}); wp += w; }); if (!partes.length) return;
        var n = linhas.length - 1; if (linhas[n].length && larg[n] + esp + wp > maxW) { linhas.push([]); larg.push(0); n++; } if (linhas[n].length) larg[n] += esp; linhas[n].push({partes: partes, w: wp}); larg[n] += wp; }); });
    var y0 = H / 2 - (linhas.length - 1) * lh / 2; linhas.forEach(function (ln, n) { var xx = (W - larg[n]) / 2; ln.forEach(function (pal, q) { if (q) xx += esp; pal.partes.forEach(function (pt) { x.fillStyle = pt.f ? cor1 : cor0; x.fillText(pt.t, xx, y0 + n * lh); xx += pt.w; }); }); });
    return {url: cv.toDataURL("image/png"), w: W, h: H}; }
  function exportar(P, M) { M = M || window.BWMotion; if (!M || !P) throw new Error("motion não carregado");
    var fps = P.fps || 30, total = Math.max(1, Math.round(P.dur * fps)), caixa = document.createElement("div"); caixa.style.cssText = "position:fixed;left:-99999px;top:0;width:" + P.w + "px;height:" + P.h + "px;visibility:hidden;pointer-events:none"; document.body.appendChild(caixa);
    var entrou = [], fora = [], camadas = [], assets = [];
    try { var m = M.montar(caixa, P, {}), tr = m.caixas.map(function () { return []; });
      for (var f = 0; f <= total; f++) { m.seek(Math.min(P.dur - 0.0001, f / fps)); m.caixas.forEach(function (c, i) { if (c.b.style.display === "none") return; var v = ler(c.b.style); tr[i].push([f, v.x + c.w / 2, v.y + c.h / 2, v.sx * 100, v.sy * 100, v.r, v.o * 100]); }); }
      m.caixas.forEach(function (c, i) { var it = c.it, p = it.props || {}, q = tr[i]; if (it.oculto || !q.length) return;
        if (!NATIVO[it.tipo] && !TEXTO[it.tipo]) { fora.push(it.nome || it.tipo); return; }
        if (it.tipo === "foto" && !/^data:image\//.test(p.src || "")) { fora.push((it.nome || "Foto") + " (sem imagem)"); return; }
        var ks = {o: prop(q.map(function (v) { return [v[0], a3(v[6])]; }), 1), r: prop(q.map(function (v) { return [v[0], a3(v[5])]; }), 1), p: prop(q.map(function (v) { return [v[0], a3(v[1]), a3(v[2]), 0]; }), 3), a: {a: 0, k: [0, 0, 0]}, s: prop(q.map(function (v) { return [v[0], a3(v[3]), a3(v[4]), 100]; }), 3)};
        var L = {ddd: 0, ind: camadas.length + 1, nm: String(it.nome || it.tipo).slice(0, 40), sr: 1, ks: ks, ao: 0, ip: Math.round(it.ini * fps), op: Math.min(total, Math.round(it.fim * fps)), st: 0, bm: 0};
        if (it.tipo === "forma") { var W = +p.larg || 300, H = +p.alt || 300, e = +p.espessura || 10, c0 = cor(p.cor).concat([1]), sh;
          if (p.forma === "linha" || p.forma === "seta") sh = {ty: "rc", d: 1, s: {a: 0, k: [W, e]}, p: {a: 0, k: [0, 0]}, r: {a: 0, k: e / 2}, nm: "linha"};
          else if (p.forma === "circulo") sh = {ty: "el", d: 1, s: {a: 0, k: [W, H]}, p: {a: 0, k: [0, 0]}, nm: "circulo"};
          else sh = {ty: "rc", d: 1, s: {a: 0, k: [W, H]}, p: {a: 0, k: [0, 0]}, r: {a: 0, k: Math.round(Math.min(W, H) * 0.12)}, nm: "retangulo"};
          var pinta = p.contorno && p.forma !== "linha" && p.forma !== "seta" ? {ty: "st", c: {a: 0, k: c0}, o: {a: 0, k: 100}, w: {a: 0, k: e}, lc: 2, lj: 2, nm: "contorno"} : {ty: "fl", c: {a: 0, k: c0}, o: {a: 0, k: 100}, r: 1, nm: "cor"};
          L.ty = 4; L.shapes = [{ty: "gr", nm: "forma", it: [sh, pinta, {ty: "tr", p: {a: 0, k: [0, 0]}, a: {a: 0, k: [0, 0]}, s: {a: 0, k: [100, 100]}, r: {a: 0, k: 0}, o: {a: 0, k: 100}}]}];
          if (p.forma === "seta") fora.push((it.nome || "Seta") + " (sai como linha, sem a ponta)"); }
        else if (it.tipo === "foto") { var id = "img_" + assets.length, w = +p.larg || 520, h = +p.alt || 680; assets.push({id: id, w: w, h: h, u: "", p: p.src, e: 1}); L.ty = 2; L.refId = id; L.ks.a = {a: 0, k: [w / 2, h / 2, 0]}; }
        else { var rt = raster(c, it); if (!rt) { fora.push(it.nome || it.tipo); return; } var idt = "img_" + assets.length; assets.push({id: idt, w: rt.w, h: rt.h, u: "", p: rt.url, e: 1}); L.ty = 2; L.refId = idt; L.ks.a = {a: 0, k: [rt.w / 2, rt.h / 2, 0]}; }
        camadas.push(L); entrou.push(it.nome || it.tipo); });
    } finally { caixa.remove(); }
    camadas.reverse(); camadas.forEach(function (l, i) { l.ind = i + 1; });   /* no Lottie a primeira camada é a de cima; no motion a última */
    var fd = P.fundo || {}, corFundo = fd.tipo === "transparente" || fd.tipo === "nenhum" ? null : (fd.cor1 || "#000000");
    if (corFundo) camadas.push({ddd: 0, ind: camadas.length + 1, ty: 1, nm: "Fundo", sr: 1, ks: {o: {a: 0, k: 100}, r: {a: 0, k: 0}, p: {a: 0, k: [P.w / 2, P.h / 2, 0]}, a: {a: 0, k: [P.w / 2, P.h / 2, 0]}, s: {a: 0, k: [100, 100, 100]}}, ao: 0, sw: P.w, sh: P.h, sc: corFundo, ip: 0, op: total, st: 0, bm: 0});
    var json = {v: "5.9.0", fr: fps, ip: 0, op: total, w: P.w, h: P.h, nm: String(P.nome || "Motion").slice(0, 60), ddd: 0, assets: assets, layers: camadas, markers: []};
    return {json: json, entrou: entrou, fora: fora, texto: JSON.stringify(json)}; }
  /* botão na folha EXPORTAR do Estúdio de motion (nasce ao lado do PROJETO .json, sem mexer no HTML da página) */
  function ligar() { var ref = document.getElementById("moExpJson"); if (!ref || document.getElementById("moExpLottie")) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "moExpLottie"; b.className = ref.className; b.textContent = "⬇ LOTTIE (.json)"; b.title = "Animação leve para site e app (formas, fotos e textos)"; ref.parentNode.insertBefore(b, ref.nextSibling);
    b.onclick = function () { var E = window.BWMotionEditor; if (!E || !E.projeto) return; var P = E.projeto(), r;
      try { r = exportar(P); } catch (e) { if (window.BWAviso) BWAviso.erro("Não deu para montar o Lottie"); return; }
      if (!r.entrou.length) { if (window.BWAviso) BWAviso.erro("Nenhum item deste motion cabe no Lottie (só forma, foto e texto)"); return; }
      if (r.fora.length && !confirm("O Lottie leva " + r.entrou.length + " item(ns): formas, fotos e textos.\n\nFICAM DE FORA (" + r.fora.length + "): " + r.fora.slice(0, 8).join(", ") + (r.fora.length > 8 ? "…" : "") + "\n\nBrilho neon, desfoque e giro 3D também não passam. Para o motion inteiro, use GERAR VÍDEO.\n\nBaixar mesmo assim?")) return;
      var nome = String(P.nome || "motion").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "motion", a = document.createElement("a"), u = URL.createObjectURL(new Blob([r.texto], {type: "application/json"}));
      a.href = u; a.download = nome + ".lottie.json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 3000);
      if (window.BWAviso) BWAviso("✓ Lottie baixado · " + r.entrou.length + " item(ns)" + (r.fora.length ? " · " + r.fora.length + " de fora" : "")); }; }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ligar); else ligar();
  window.BWMotionLottie = {exportar: exportar};
})();
