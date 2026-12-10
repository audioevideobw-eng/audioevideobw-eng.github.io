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
  var folha = null, aberta = null;
  function fechar() { if (!folha) return; folha.classList.remove("on"); aberta = null; }
  function abrir(L, ancora) {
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
    folha.style.bottom = "";
    if (ancora) {   /* 10/12 (dono): a agenda virou atalho nos lugares do pé do quadro → a folha abre logo ACIMA do atalho tocado */
      var r = ancora.getBoundingClientRect(), w = Math.min(330, innerWidth * .86); folha.classList.add("hag-dentro");
      if (r.top < innerHeight * .45) { folha.style.top = Math.round(r.bottom + 10) + "px"; folha.style.bottom = "auto"; }   /* atalho nos cantos de cima: abre abaixo */
      else { folha.style.top = "auto"; folha.style.bottom = Math.max(8, Math.round(innerHeight - r.top + 10)) + "px"; }
      folha.style.left = Math.round(Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8)) + "px"; folha.style.right = "auto";
    }
    requestAnimationFrame(function () { folha.classList.add("on"); });
    aberta = L.amb;
  }
  function hoje(amb) { var l = itens(amb), h = ymd(new Date()); return l ? l.filter(function (i) { return i.data === h; }).length : 0; }
  function montar() {
    document.addEventListener("click", function (e) { if (aberta && folha && !folha.contains(e.target)) fechar(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && aberta) fechar(); });
    addEventListener("resize", fechar);
    addEventListener("scroll", function () { if (aberta) fechar(); }, { passive: true });
  }
  /* 10/12 (dono): saíram os ícones fixos; as agendas são atalhos que a pessoa põe nos lugares do pé do quadro (assets/home-apps.js) */
  window.BWHomeAgenda = { abrir: function (amb, ancora) { var L = LADOS.filter(function (x) { return x.amb === amb; })[0]; if (L) abrir(L, ancora); }, hoje: hoje, fechar: fechar };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
