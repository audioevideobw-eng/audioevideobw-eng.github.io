/* FOTO COLAGEM no celular (22/12, dono: "otimizar o espaço e deixar a tela de visualização maior… basicamente o que fizemos no app de fotos";
   "tire os textos de explicações"). Tela fixa: barra fina em cima, colagem grande no meio, UM painel baixo e as ferramentas só como ícone embaixo.
   Cada título do painel vira um GRUPO; só o grupo escolhido aparece, as opções rolam para o lado e os ajustes têm UMA barra por vez.
   Carrega ANTES do colagem.js, que chama BWColCel.grupos(caixa) depois de redesenhar cada painel. No PC nada disto muda a tela. */
(function () {
  "use strict";
  var MQ = window.matchMedia("(max-width:1100px)"), H = document.documentElement, AO_MUDAR = null, GR = {}, SL = {}, ROLX = {};
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ligado() { return MQ.matches; }
  var I = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>"; };
  var ABAS = [
    ["mod", "Modelos prontos", '<rect x="3" y="3" width="8" height="11" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="3" y="16" width="8" height="5" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/>'],
    ["fot", "Fotos", '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 3 3-2.5L20 17"/>'],
    ["lay", "Grades e formas", '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 3.5v17M12 12h8.5"/>'],
    ["fmt", "Formato e nome", '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M3 8v8M21 8v8"/>'],
    ["aju", "Estilo e espaços", '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'],
    ["fun", "Fundo", '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 15L15 3.5M9 20.5L20.5 9M3.8 20.2L20.2 3.8"/>'],
    ["txt", "Textos", '<path d="M5 7V4.5h14V7M12 4.5v15M9 19.5h6"/>'],
    ["ade", "Ícones e adesivos", '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1.8 2.3 5.2 2.3 7 0M9 9.5v.5M15 9.5v.5"/>'],
    ["mov", "Movimento, efeitos e música", '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M19 16v4M17 18h4"/>'],
    ["pro", "Minhas colagens", '<path d="M3.5 18.5v-12h6l2 2.5h9v9.5z"/>']];
  function abas() { $("fcAbas").innerHTML = ABAS.map(function (a) { return '<button type="button" data-aba="' + a[0] + '" title="' + a[1] + '" aria-label="' + a[1] + '">' + I(a[2]) + "</button>"; }).join(""); }

  /* ---- grupos ---- */
  function beiras(e) { var m = e.scrollWidth - e.clientWidth; e.classList.toggle("mais-d", m > 4 && e.scrollLeft < m - 4); e.classList.toggle("mais-e", m > 4 && e.scrollLeft > 4); }
  function rolar(e, ch) {
    if (!e.__gc) { e.__gc = ch; e.addEventListener("scroll", function () { if (e.clientWidth) ROLX[e.__gc] = e.scrollLeft; beiras(e); }, { passive: true }); }
    if (!e.clientWidth) return;
    if (ROLX[ch] != null) e.scrollLeft = ROLX[ch];
    else { var on = e.querySelector(".on"); if (on) { var r = e.getBoundingClientRect(), q = on.getBoundingClientRect(); if (q.right > r.right - 20 || q.left < r.left) e.scrollLeft += q.left - r.left - (r.width - q.width) / 2; } }
    beiras(e);
  }
  function rolagens() { [].forEach.call(document.querySelectorAll("html.fc-cel .gc-barra,html.fc-cel .gc-rol,html.fc-cel #fcCats,html.fc-cel #fcLayouts,html.fc-cel #fcLista,html.fc-cel #fcAbas"), function (e) { rolar(e, e.__gc || e.id || "x"); }); }
  function grupos(cx, abrir) {
    if (!cx || !ligado() || !cx.children.length) return; var id = cx.id || cx.getAttribute("data-gcid") || "cx", lista = [], cur = null;
    [].slice.call(cx.children).forEach(function (e) {
      if (e.classList.contains("fc-sub") || e.classList.contains("fc-gt")) { cur = { n: e.textContent.trim(), f: [] }; lista.push(cur); e.remove(); return; }
      if (!cur) { cur = { n: "", f: [] }; lista.push(cur); } cur.f.push(e); });
    lista = lista.filter(function (g) { return g.f.length; }); if (!lista.length) return;
    var esta = abrir || GR[id]; if (!lista.some(function (g) { return g.n === esta; })) esta = lista[0].n; GR[id] = esta;
    if (lista.length > 1) { var ba = document.createElement("div"); ba.className = "gc-barra";
      ba.innerHTML = lista.map(function (g) { return '<button type="button" class="' + (g.n === esta ? "on" : "") + '" data-gc="' + esc(g.n) + '">' + esc(g.n) + "</button>"; }).join(""); cx.appendChild(ba); rolar(ba, id + "|barra");
      ba.addEventListener("click", function (ev) { var b = ev.target.closest("[data-gc]"); if (!b) return; GR[id] = b.getAttribute("data-gc"); [].forEach.call(ba.children, function (x) { x.classList.toggle("on", x === b); }); lista.forEach(function (g) { g.el.classList.toggle("on", g.n === GR[id]); });
        var r = ba.getBoundingClientRect(), q = b.getBoundingClientRect(); ba.scrollBy({ left: q.left - r.left - (r.width - q.width) / 2, behavior: "smooth" }); rolagens(); }); }
    lista.forEach(function (g) {
      var el = g.el = document.createElement("div"), sls = [], comum = null; el.className = "gc" + (g.n === esta ? " on" : ""); cx.appendChild(el);
      g.f.forEach(function (e, k) {
        if (e.tagName === "LABEL" && e.querySelector("input[type=range]")) { sls.push(e); return; }
        if (e.matches(".fc-chips,.fc-icos,.fc-emo,.fc-trilhas")) { e.classList.add("gc-rol"); el.appendChild(e); rolar(e, id + "|" + g.n + "|" + k); return; }
        if (e.matches("textarea,.bwg,.fc-tx,.gc-inteiro")) { el.appendChild(e); return; }
        if (!comum) { comum = document.createElement("div"); comum.className = "gc-rol gc-comum"; el.appendChild(comum); } comum.appendChild(e); });
      if (comum) rolar(comum, id + "|" + g.n + "|c");
      if (!sls.length) return; var ch = id + "|" + g.n, nome = function (l) { return l.firstChild.textContent.replace(/\s*\(.*$/, "").trim(); }, sel = SL[ch]; if (!sls.some(function (l) { return nome(l) === sel; })) sel = nome(sls[0]);
      if (sls.length > 1) { var fi = document.createElement("div"); fi.className = "gc-rol gc-nomes"; fi.innerHTML = sls.map(function (l) { return '<button type="button" class="' + (nome(l) === sel ? "on" : "") + '" data-gsl="' + esc(nome(l)) + '">' + esc(nome(l)) + "</button>"; }).join(""); el.appendChild(fi); rolar(fi, ch + "|n");
        fi.addEventListener("click", function (ev) { var b = ev.target.closest("[data-gsl]"); if (!b) return; SL[ch] = b.getAttribute("data-gsl"); [].forEach.call(fi.children, function (x) { x.classList.toggle("on", x === b); }); sls.forEach(function (l) { l.hidden = nome(l) !== SL[ch]; }); }); }
      sls.forEach(function (l) { l.classList.add("gc-sl"); l.hidden = nome(l) !== sel; el.appendChild(l); }); });
  }

  /* ---- formato: ícones no lugar da lista ---- */
  var RAZ = { post: [16, 20], quadrado: [18, 18], story: [12, 21], paisagem: [24, 14], car45: [8, 10, 3], car11: [8, 8, 3], feed3: [8, 10, 3], grade9: [6, 6, 3, 3], a5: [14, 20], a4: [15, 21], a4h: [21, 15], a3: [16, 23], livre: [18, 18, 1, 1, 1] },
    CURTO = { post: "Feed 4:5", quadrado: "Quadrado", story: "Story 9:16", paisagem: "16:9", car45: "Carrossel 4:5", car11: "Carrossel 1:1", feed3: "3 do feed", grade9: "Grade 3×3", a5: "A5", a4: "A4", a4h: "A4 deitado", a3: "A3", livre: "Medida livre" };
  function formatos() {
    var cx = $("fcFmts"), s = $("fcFmt"); if (!cx || !ligado()) return;
    if (!cx.children.length) cx.innerHTML = [].map.call(s.options, function (o) { var r = RAZ[o.value] || [16, 16], q = ""; for (var i = 0; i < (r[2] || 1) * (r[3] || 1); i++) q += '<b style="width:' + r[0] + "px;height:" + r[1] + 'px"' + (r[4] ? ' class="tr"' : "") + "></b>"; return '<button type="button" data-fmt="' + o.value + '"><i style="grid-template-columns:repeat(' + (r[2] || 1) + ',auto)">' + q + "</i>" + esc(CURTO[o.value] || o.textContent) + "</button>"; }).join("");
    [].forEach.call(cx.children, function (b) { b.classList.toggle("on", b.getAttribute("data-fmt") === s.value); });
  }
  /* os campos de nome, slides e medida moram na barra de cima no PC e no painel FORMATO no celular (o mesmo campo, sem duplicar id) */
  function mudarCasa() { var c = ligado(), cx = $("fcFmtCampos"), an = $("fcDesfazer"); if (!cx || !an) return; ["fcNome", "fcCarBox", "fcLivre"].forEach(function (i) { var e = $(i); if (c) cx.appendChild(e); else if (i === "fcNome") $("fcFmt").before(e); else an.before(e); }); }

  /* iPhone, app instalado: a janela vem ~47 px menor que a tela e o que passa dela NÃO aparece (print do dono, 22/12: a barra de ícones ficou cortada quando a tela
     era esticada até a altura do aparelho). Então: nunca passar de innerHeight; quando sobra essa faixa, a barra dispensa a folga do risquinho de baixo. */
  function altura() { var f = navigator.standalone === true && innerHeight > innerWidth ? Math.max(screen.width, screen.height) - innerHeight : 0; H.classList.toggle("tela-curta", f >= 20 && f <= 70); }
  function aplicar() { H.classList.toggle("fc-cel", ligado()); mudarCasa(); altura(); }
  function ligar(o) {
    AO_MUDAR = o.aoMudar; abas(); aplicar();
    var bv = document.createElement("button"); bv.type = "button"; bv.className = "fc-bt so-cel"; bv.id = "fcSair"; bv.setAttribute("aria-label", "Voltar"); bv.textContent = "‹"; document.querySelector(".fc-topo").prepend(bv); bv.onclick = function () { var v = $("bwFocoVoltar"); if (v) v.click(); else history.back(); };
    $("fcFmts").addEventListener("click", function (e) { var b = e.target.closest("[data-fmt]"); if (!b) return; var s = $("fcFmt"); s.value = b.getAttribute("data-fmt"); s.dispatchEvent(new Event("change", { bubbles: true })); formatos(); });
    var era = ligado(); addEventListener("resize", function () { altura(); if (era !== ligado()) { era = ligado(); aplicar(); if (AO_MUDAR) AO_MUDAR(); } else if (era) requestAnimationFrame(rolagens); });
    if (window.ResizeObserver) new ResizeObserver(function () { o.aoMedir(); }).observe(document.querySelector(".fc-palco"));
  }
  aplicar();
  window.BWColCel = { ligado: ligado, ligar: ligar, grupos: grupos, formatos: formatos, rolagens: rolagens, abrirGrupo: function (id, n) { GR[id] = n; } };
})();
