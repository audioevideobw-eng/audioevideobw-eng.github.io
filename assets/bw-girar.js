/* GIRAR E VIRAR — um bloco só para todas as ferramentas (28/11/2026, pedido do dono: "insira no ajuste de imagens, em todas as ferramentas,
   a rotação e o virar verticalmente como espelho, rotação livre com os dedos no celular e opções de girar anti-horário e horário 90, 180…").
   O valor é sempre { r: graus (-180…180), h: espelho horizontal, v: virar vertical }; cada ferramenta guarda nos campos dela.
   - BWGirar.html(id, valor, opcoes)  → o bloco: ⟲ 90° · ⟳ 90° · ↻ 180° · ⇋ ESPELHAR · ⇅ VIRAR · barra GIRAR LIVRE (−180…180) · ↺ 0°
   - BWGirar.ao(id, { ler(): valor, mudar(valor, passo) })  → liga o bloco (vale também depois de a ferramenta redesenhar o painel)
   - BWGirar.dedos(alvo, { pode(), inicio(): graus, girar(graus), fim() })  → dois dedos girando = rotação livre (encaixa em 0/90/180 a ±4°)
   - BWGirar.aplicar(ctx, valor)  → ctx.rotate + espelhos (o desenho fica centrado na origem)
   Só desenha e mexe na tela: nada de rede nem conta. */
(function () {
  "use strict";
  var LIG = {}, css = false;
  function norm(r) { r = +r || 0; r = ((r % 360) + 540) % 360 - 180; return Math.round(r * 10) / 10; }
  function estilo() {
    if (css) return; css = true; var s = document.createElement("style");
    s.textContent = ".bwg{margin:6px 0 8px}.bwg .bwg-l{display:flex;flex-wrap:wrap;gap:5px}.bwg button{flex:1 1 auto;min-height:34px;min-width:44px;padding:0 9px;border-radius:10px;" +
      "border:1px solid rgba(245,241,234,.16);background:linear-gradient(180deg,#2a2f3a,#1b1f27);color:#F5F1EA;font:800 10.5px Inter,sans-serif;letter-spacing:.04em;cursor:pointer;" +
      "box-shadow:0 1px 0 rgba(255,255,255,.06) inset,0 2px 6px rgba(0,0,0,.35);touch-action:manipulation;white-space:nowrap}.bwg button.on{color:#FFB547;border-color:#FFB547}" +
      ".bwg .bwg-r{display:grid;grid-template-columns:auto minmax(0,1fr) 52px;gap:8px;align-items:center;margin-top:7px;font:600 11.5px Inter,sans-serif;color:#B9C0CC}" +
      ".bwg .bwg-r input{width:100%;min-width:0;accent-color:#FFB547}.bwg .bwg-r output{text-align:right;color:#F5F1EA;font-variant-numeric:tabular-nums}" +
      ".bwg .bwg-t{margin:0 0 5px;font:800 10px Inter,sans-serif;letter-spacing:.1em;color:#8d95a3;text-transform:uppercase}";
    document.head.appendChild(s);
  }
  function txt(r) { return String(Math.round(norm(r) * 10) / 10).replace(".", ",") + "°"; }
  function html(id, val, o) {
    estilo(); o = o || {}; val = val || {}; var e = String(id).replace(/[^\w-]/g, "");
    return '<div class="bwg" data-bwg="' + e + '">' + (o.titulo === false ? "" : '<p class="bwg-t">' + (o.titulo || "Girar e virar") + "</p>") +
      '<div class="bwg-l"><button type="button" data-g="ccw" title="Girar 90° no sentido anti-horário">⟲ 90°</button><button type="button" data-g="cw" title="Girar 90° no sentido horário">⟳ 90°</button>' +
      '<button type="button" data-g="180" title="Girar 180°">↻ 180°</button>' +
      (o.semEspelho ? "" : '<button type="button" data-g="h" class="' + (val.h ? "on" : "") + '" title="Espelhar (esquerda ↔ direita)">⇋ ESPELHAR</button><button type="button" data-g="v" class="' + (val.v ? "on" : "") + '" title="Virar de cabeça para baixo (espelho vertical)">⇅ VIRAR</button>') +
      '<button type="button" data-g="zero" title="Sem giro e sem espelho">↺ 0°</button></div>' +
      (o.semLivre ? "" : '<label class="bwg-r"><span>Girar livre</span><input type="range" data-g="r" min="-180" max="180" step="0.5" value="' + norm(val.r) + '" aria-label="Girar livre em graus"><output>' + txt(val.r) + "</output></label>") + "</div>";
  }
  function ao(id, f) { LIG[String(id).replace(/[^\w-]/g, "")] = f; }
  function caixa(el) { var b = el && el.closest && el.closest("[data-bwg]"); return b && LIG[b.getAttribute("data-bwg")] ? b : null; }
  function atualizar(b, v) {
    var r = b.querySelector('[data-g="r"]'), o = b.querySelector("output"); if (r && document.activeElement !== r) r.value = norm(v.r); if (o) o.textContent = txt(v.r);
    var h = b.querySelector('[data-g="h"]'), vv = b.querySelector('[data-g="v"]'); if (h) h.classList.toggle("on", !!v.h); if (vv) vv.classList.toggle("on", !!v.v);
  }
  document.addEventListener("click", function (e) {
    var bt = e.target.closest && e.target.closest("[data-g]"), b = caixa(bt); if (!b || bt.tagName !== "BUTTON") return;
    var f = LIG[b.getAttribute("data-bwg")], v = Object.assign({ r: 0, h: false, v: false }, f.ler() || {}), g = bt.getAttribute("data-g");
    if (g === "ccw") v.r = norm(Math.round(v.r / 90) * 90 - 90); else if (g === "cw") v.r = norm(Math.round(v.r / 90) * 90 + 90); else if (g === "180") v.r = norm(v.r + 180);
    else if (g === "h") v.h = !v.h; else if (g === "v") v.v = !v.v; else if (g === "zero") { v.r = 0; v.h = false; v.v = false; }
    f.mudar(v, true); atualizar(b, v);
  });
  document.addEventListener("input", function (e) {
    var el = e.target; if (!el.getAttribute || el.getAttribute("data-g") !== "r") return; var b = caixa(el); if (!b) return;
    var f = LIG[b.getAttribute("data-bwg")], v = Object.assign({ r: 0, h: false, v: false }, f.ler() || {}); v.r = norm(el.value); f.mudar(v, false); atualizar(b, v);
  });
  document.addEventListener("change", function (e) { var el = e.target; if (!el.getAttribute || el.getAttribute("data-g") !== "r") return; var b = caixa(el); if (!b) return; var f = LIG[b.getAttribute("data-bwg")]; if (f.fim) f.fim(); });
  /* dois dedos girando: cada ferramenta diz quando pode (pode) e o ângulo de partida (inicio) */
  function dedos(alvo, o) {
    var P = {}, G = null;
    function ang() { var k = Object.keys(P); if (k.length < 2) return null; var a = P[k[0]], b = P[k[1]]; return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }
    alvo.addEventListener("pointerdown", function (e) { if (e.pointerType !== "touch") return; P[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(P).length === 2 && (!o.pode || o.pode())) { var a = ang(); G = { a0: a, r0: +(o.inicio ? o.inicio() : 0) || 0, mexeu: false }; } }, true);
    alvo.addEventListener("pointermove", function (e) { if (!P[e.pointerId]) return; P[e.pointerId] = { x: e.clientX, y: e.clientY }; if (!G) return; var a = ang(); if (a == null) return;
      var d = a - G.a0; d = ((d % 360) + 540) % 360 - 180; if (!G.mexeu && Math.abs(d) < 3) return; G.mexeu = true;
      var r = norm(G.r0 + d), enc = Math.round(r / 90) * 90; if (Math.abs(r - enc) <= 4) r = norm(enc); o.girar(r); }, true);
    function solta(e) { delete P[e.pointerId]; if (G && Object.keys(P).length < 2) { var m = G.mexeu; G = null; if (m && o.fim) o.fim(); } }
    alvo.addEventListener("pointerup", solta, true); alvo.addEventListener("pointercancel", solta, true);
    return { girando: function () { return !!(G && G.mexeu); } };
  }
  function aplicar(ctx, v) { if (!v) return; if (v.r) ctx.rotate(v.r * Math.PI / 180); if (v.h || v.v) ctx.scale(v.h ? -1 : 1, v.v ? -1 : 1); }
  /* caixa que cabe um retângulo w×h girado em r graus (para alças e toques) */
  function caixaGirada(w, h, r) { var a = (r || 0) * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return { w: w * c + h * s, h: w * s + h * c }; }
  window.BWGirar = { html: html, ao: ao, dedos: dedos, aplicar: aplicar, norm: norm, caixaGirada: caixaGirada };
})();
