/* 10/12 (dono): na página principal, ACESSO RÁPIDO às duas agendas — EMPRESA na lateral esquerda e CASA na direita, presas na tela durante a rolagem.
   Tocar abre uma folha do mesmo lado com o que vem nos próximos 7 dias (lido do aparelho por BWAgendaItens — nada é gravado nem enviado)
   e o botão ABRIR A AGENDA, que leva à agenda da página do ambiente (negocio.html#bwAgenda / casa.html#bwAgenda). Empresa e casa não se misturam. */
(function () {
  "use strict";
  if (window.__bwHomeAg) return; window.__bwHomeAg = 1;
  var LADOS = [
    { amb: "pj", lado: "esq", nome: "AGENDA EMPRESA", curto: "EMPRESA", href: "negocio.html#bwAgenda" },
    { amb: "pf", lado: "dir", nome: "AGENDA CASA", curto: "CASA", href: "casa.html#bwAgenda" }
  ];
  var ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }   /* data LOCAL (regra 29) */
  function itens(amb) {
    if (typeof window.BWAgendaItens !== "function") return null;
    var h = new Date(), fim = new Date(h); fim.setDate(fim.getDate() + 7);
    try { return (window.BWAgendaItens(ymd(h), ymd(fim), amb) || []).filter(function (i) { return i && !i.feito; })
      .sort(function (a, b) { return (a.data + (a.hora || "99")).localeCompare(b.data + (b.hora || "99")); }); } catch (e) { return null; }
  }
  function quando(d) {
    var h = ymd(new Date()), am = new Date(); am.setDate(am.getDate() + 1);
    if (d === h) return "HOJE"; if (d === ymd(am)) return "AMANHÃ";
    var x = new Date(d + "T12:00:00"); return ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"][x.getDay()] + " " + d.slice(8, 10) + "/" + d.slice(5, 7);
  }
  var abas = {}, folha = null, aberta = null;
  function contar() {
    LADOS.forEach(function (L) {
      var l = itens(L.amb), b = abas[L.amb] && abas[L.amb].querySelector(".hag-n"); if (!b) return;
      var hoje = ymd(new Date()), n = l ? l.filter(function (i) { return i.data === hoje; }).length : 0;
      b.textContent = n ? String(n) : ""; b.hidden = !n; abas[L.amb].title = L.nome + (n ? " — " + n + " para hoje" : "");
    });
  }
  function fechar() { if (!folha) return; folha.classList.remove("on"); aberta = null; Object.keys(abas).forEach(function (k) { abas[k].setAttribute("aria-expanded", "false"); }); }
  function abrir(L) {
    if (aberta === L.amb) { fechar(); return; }
    if (!folha) { folha = document.createElement("aside"); folha.className = "hag-folha"; folha.setAttribute("aria-label", "Agenda"); document.body.appendChild(folha); }
    var l = itens(L.amb), html;
    if (l === null) html = '<p class="hag-vazio">A agenda ainda está carregando…</p>';
    else if (!l.length) html = '<p class="hag-vazio">Nada marcado para os próximos 7 dias. ✓</p>';
    else html = '<ul class="hag-lista">' + l.slice(0, 9).map(function (i) {
      return '<li><a href="' + esc(i.onde || L.href) + '"><span class="hag-q">' + quando(i.data) + (i.hora ? " · " + esc(i.hora) : "") + '</span>' +
        '<b>' + esc(i.titulo || "Compromisso") + '</b>' + (i.sub ? '<small>' + esc(i.sub) + '</small>' : "") + '</a></li>';
    }).join("") + '</ul>' + (l.length > 9 ? '<p class="hag-mais">+ ' + (l.length - 9) + ' na agenda</p>' : "");
    folha.setAttribute("data-amb-cor", L.amb); folha.className = "hag-folha hag-" + L.lado;
    folha.innerHTML = '<div class="hag-cab">' + ICO + '<span>' + L.nome + '</span><button type="button" class="hag-x" aria-label="Fechar">✕</button></div>' +
      '<small class="hag-sub">Próximos 7 dias</small>' + html + '<a class="hag-abrir" href="' + L.href + '">ABRIR A AGENDA ›</a>';
    folha.querySelector(".hag-x").onclick = fechar;
    folha.style.top = ""; folha.style.left = ""; folha.style.right = "";
    var palco = abas[L.amb].parentNode; if (palco && palco.id === "hubPalco") {   /* 10/12 (dono): aba no canto do quadro → a folha abre logo abaixo dela */
      var r = abas[L.amb].getBoundingClientRect(); folha.classList.add("hag-dentro");
      folha.style.top = Math.round(r.bottom + 8) + "px";
      if (L.lado === "esq") folha.style.left = Math.max(8, Math.round(r.left)) + "px"; else folha.style.right = Math.max(8, Math.round(innerWidth - r.right)) + "px";
    }
    requestAnimationFrame(function () { folha.classList.add("on"); });
    aberta = L.amb; Object.keys(abas).forEach(function (k) { abas[k].setAttribute("aria-expanded", String(k === L.amb)); });
  }
  /* as abas ficam na borda do CONTEÚDO (não por cima do menu lateral do computador) */
  function posicionar() {
    if (document.getElementById("hubPalco")) return;   /* dentro do quadro: o CSS cuida */
    var c = document.querySelector(".bw-pagina") || document.querySelector(".wrap"); if (!c) return;
    var r = c.getBoundingClientRect();
    if (abas.pj) abas.pj.style.left = Math.max(0, r.left) + "px";
    if (abas.pf) abas.pf.style.right = Math.max(0, innerWidth - r.right) + "px";
  }
  function montar() {
    LADOS.forEach(function (L) {
      var b = document.createElement("button"); b.type = "button"; b.className = "hag-aba hag-" + L.lado; b.setAttribute("data-amb-cor", L.amb);
      b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", L.nome);
      b.innerHTML = ICO + '<span class="hag-t">AGENDA <b>' + L.curto + '</b></span><i class="hag-n" hidden></i>';
      b.onclick = function (e) { e.stopPropagation(); abrir(L); };
      /* 10/12 (dono, print): dentro do quadro do robô, nos cantos de cima */
      var palco = document.getElementById("hubPalco");
      if (palco) { b.classList.add("hag-dentro"); b.addEventListener("pointerdown", function (e) { e.stopPropagation(); }); palco.appendChild(b); }
      else document.body.appendChild(b);
      abas[L.amb] = b;
    });
    document.addEventListener("click", function (e) { if (aberta && folha && !folha.contains(e.target)) fechar(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && aberta) fechar(); });
    addEventListener("resize", function () { posicionar(); fechar(); });
    addEventListener("scroll", function () { if (aberta && folha && folha.classList.contains("hag-dentro")) fechar(); }, { passive: true });
    try { new ResizeObserver(posicionar).observe(document.body); } catch (e) { }
    posicionar(); setTimeout(posicionar, 300); contar(); setTimeout(contar, 1600);
    addEventListener("bw-dados", contar);
    addEventListener("storage", function (e) { if (e.key && e.key.indexOf("bw_") === 0) contar(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
