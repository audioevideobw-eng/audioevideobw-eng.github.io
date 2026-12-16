/* ===== SÓ O TÍTULO (16/12/2026, regra do dono: "varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem") =====
   Um mecanismo só para toda lista de registros: o item mostra o TÍTULO (e o que estiver em `fica`); a seta ▸ ou o toque no título abre o resto.
   Lista nova = UMA linha em LISTAS (p = página, item = cada registro, tit = o título dentro dele, fica = o que continua à vista, seta = 1 quando
   o item é um link/campo e só a seta abre). Nada é guardado na conta; "ABRIR TODOS" fica no aparelho (ui_so_titulo). Regra 418. */
(function () {
  if (window.__bwSoTituloOff) { window.BWSoTitulo = { varrer: function () { } }; return; }
  var LISTAS = [
    { p: "lancamentos", k: "fixos", item: "#lcFixosLista .lc-item", tit: ".t b", fica: ".v" },
    { p: "equipe", k: "equipes", item: '[data-painel="equipes"] > .card', tit: "b", fica: "small" },
    { p: "captacao", k: "fila", item: "#fila .crm-acao", tit: "b" },
    { p: "captacao", k: "mdl", item: "#mdlLista .crm-mdl-ed", tit: ".mdlNome", seta: 1 },
    { p: "redes", k: "posts", item: ".rs-posts .rs-post", tit: ".rs-post-t b", fica: ".rs-sig" },
    { p: "noticias", k: "news", item: "#nList a.news", tit: "b", fica: "span", seta: 1 },
    { p: "milhas", k: "progs", item: "#mProgs .prog", tit: ".nm", fica: ".dot,.bar,.pr" },
    { p: "tutoriais", k: "tut", item: "a.tu-card", tit: "b", fica: ".ic", seta: 1 },
    { p: "academia", k: "trilhas", item: "a.ac-tr", tit: "b", fica: ".ic", seta: 1 },
    { p: "conexoes", k: "cx", item: ".cx-item", tit: "h4", fica: ".cx-dia" },
    { p: "dados", k: "regs", item: ".dd-reg:not(.dd-ed)", tit: ".dd-reg-top b" },
    /* tabelas viram cartões (linha = item; o cabeçalho vira o rótulo de cada campo quando abre) */
    { p: "equipe", k: "colabs", item: '[data-painel="colabs"] tbody tr', tit: "td:first-child > b" },
    { p: "equipe", k: "clientes", item: '[data-painel="clientes"] tbody tr', tit: "td:first-child > b" },
    { p: "eventos", k: "colabs", item: '[data-painel="colabs"] tbody tr', tit: "td:first-child > b" },
    { p: "eventos", k: "clientes", item: '[data-painel="clientes"] tbody tr', tit: "td:first-child > b" },
    { p: "contas", k: "contas", item: '[data-painel="lista_casa_contas"] tbody tr[data-bw-card]', tit: "td:first-child", fica: "td:nth-child(2),td:last-child" },
    { p: "orcamento", k: "orc", item: '[data-painel="lista_casa_orcamento"] tbody tr[data-bw-card]', tit: "td:first-child", fica: "td:nth-child(4)" },
    { p: "investimentos-painel", k: "posicoes", item: "#tPosicoes tr", tit: "td:first-child:not([colspan])", fica: "td:nth-child(6)" }
  ];
  (function () { if (document.getElementById("bwSoTituloCss")) return; var st = document.createElement("style"); st.id = "bwSoTituloCss"; st.textContent = ".bw-st{position:relative!important;padding-right:38px!important} .bw-st.bw-st-f .bw-st-x{display:none!important} .bw-st.bw-st-f{min-height:0!important;padding-top:10px!important;padding-bottom:10px!important} .bw-st:not(.bw-st-so-seta).bw-st-f{cursor:pointer} .bw-st>.bw-st-seta{position:absolute;right:4px;top:4px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:9px; font:700 14px/1 var(--bw-font-texto,system-ui);color:var(--m-texto2,#9AA7BD);cursor:pointer;user-select:none;-webkit-user-select:none;z-index:2} .bw-st>.bw-st-seta:hover,.bw-st>.bw-st-seta:focus-visible{color:var(--m-dest,#E8B54A);background:rgba(127,127,127,.14);outline:none} .bw-st-modo{display:block;margin:6px 0 8px auto;padding:5px 11px;border-radius:999px;border:1px solid var(--m-linha,rgba(245,241,234,.16));background:transparent; color:var(--m-texto2,#9AA7BD);font:700 10.5px/1.2 var(--bw-font-texto,system-ui);letter-spacing:.06em;cursor:pointer} /* tabela em cartões (linha = item): fechada mostra o título (e o que fica à vista) numa linha; aberta, um campo por linha com o nome da coluna */ table.bw-st-tab,table.bw-st-tab>tbody{display:block!important;width:100%!important;min-width:0!important} table.bw-st-tab>thead{display:none!important} table.bw-st-tab tr.bw-st{display:block;border-bottom:1px solid var(--m-linha,rgba(245,241,234,.12));padding-left:4px!important} table.bw-st-tab tr.bw-st>td{display:block;border:0!important;padding:2px 0!important;text-align:left!important;white-space:normal!important;background:none} table.bw-st-tab tr.bw-st>td[data-l]:not([data-l=\"\"]):not(:first-child)::before{content:attr(data-l) \" · \";color:var(--m-texto3,#7d8799);font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase} table.bw-st-tab tr.bw-st.bw-st-f{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px} table.bw-st-tab tr.bw-st.bw-st-f>td::before{display:none!important} table.bw-st-tab tr.bw-st.bw-st-f>td:first-child{flex:1 1 auto;min-width:0;font-weight:700} .bw-st-modo:hover{color:var(--m-dest,#E8B54A);border-color:var(--m-dest,#E8B54A)}"; (document.head || document.documentElement).appendChild(st); })();
  var pag = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, ""), MINHAS = LISTAS.filter(function (l) { return l.p === pag; });
  window.BWSoTitulo = { LISTAS: LISTAS, varrer: function () { } };
  if (!MINHAS.length) return;
  var EST = {}, TODOS = {}; try { TODOS = JSON.parse(localStorage.getItem("ui_so_titulo") || "{}") || {}; } catch (e) { TODOS = {}; }
  function chave(cfg, it, t) { return cfg.k + "|" + (it.getAttribute("data-bw-card") || it.getAttribute("data-fixo") || it.getAttribute("data-mid") || it.getAttribute("data-t") || it.getAttribute("href") || (t.value != null && t.tagName === "INPUT" ? t.value : t.textContent) || "").slice(0, 120); }
  function aberto(cfg, ch) { return EST[ch] == null ? TODOS[pag + ":" + cfg.k] === 1 : EST[ch]; }
  function marcar(no, t, fica) {   /* esconde os filhos que não são o título nem levam a ele; desce só pelo caminho do título */
    [].slice.call(no.children).forEach(function (f) {
      if (f.classList.contains("bw-st-seta")) return;
      if (f === t || (fica && f.matches(fica))) return;
      if (f.contains(t)) { marcar(f, t, fica); return; }
      f.classList.add("bw-st-x");
    });
  }
  function por(it, ab) { it.classList.toggle("bw-st-f", !ab); var s = it.querySelector(":scope > .bw-st-seta"); if (s) { s.setAttribute("aria-expanded", String(ab)); s.textContent = ab ? "▾" : "▸"; } }
  var mexendo = false;
  function varrer() {
    mexendo = true;
    try {
      MINHAS.forEach(function (cfg) {
        var its = [].slice.call(document.querySelectorAll(cfg.item)); if (!its.length) return;
        its.forEach(function (it) {
          var t = it.querySelector(cfg.tit); if (!t) return;
          if (it.__bwSt === t) return; it.__bwSt = t; it.__bwCfg = cfg;
          it.classList.add("bw-st"); if (cfg.seta) it.classList.add("bw-st-so-seta");
          if (it.tagName === "TR") {   /* linha de tabela: a tabela vira cartões e cada campo leva o nome da coluna */
            var tab = it.closest("table"), ths = tab ? [].slice.call(tab.querySelectorAll("thead th")) : [];
            if (tab) tab.classList.add("bw-st-tab");
            [].slice.call(it.children).forEach(function (td, i) { if (td.tagName === "TD" && !td.hasAttribute("data-l")) td.setAttribute("data-l", ths[i] ? ths[i].textContent.trim() : ""); });
          }
          [].slice.call(it.querySelectorAll(".bw-st-x")).forEach(function (x) { x.classList.remove("bw-st-x"); });
          marcar(it, t, cfg.fica);
          var s = it.querySelector(":scope > .bw-st-seta");
          if (!s) { s = document.createElement("span"); s.className = "bw-st-seta"; s.setAttribute("role", "button"); s.setAttribute("tabindex", "0"); s.setAttribute("aria-label", "Abrir ou fechar"); it.appendChild(s); }
          por(it, aberto(cfg, chave(cfg, it, t)));
        });
        var pai = its[0].parentElement; if (pai && pai.tagName === "TBODY") pai = pai.closest("table") || pai;
        var id = "bwStModo_" + cfg.k, b = document.getElementById(id);
        if (its.length > 1 && pai && pai.parentElement) {
          if (!b) { b = document.createElement("button"); b.type = "button"; b.id = id; b.className = "bw-st-modo"; b.setAttribute("data-st-k", cfg.k); }
          if (b.nextElementSibling !== pai) pai.parentElement.insertBefore(b, pai);
          b.textContent = TODOS[pag + ":" + cfg.k] === 1 ? "▸ SÓ OS TÍTULOS" : "▾ ABRIR TODOS";
        } else if (b) b.remove();
      });
    } catch (e) { }
    setTimeout(function () { mexendo = false; }, 0);
  }
  function alternar(it) { var cfg = it.__bwCfg, t = it.__bwSt; if (!cfg || !t) return; var ch = chave(cfg, it, t), ab = !aberto(cfg, ch); EST[ch] = ab; por(it, ab); }
  document.addEventListener("click", function (e) {
    var alvo = e.target; if (!alvo || !alvo.closest) return;
    var m = alvo.closest(".bw-st-modo");
    if (m) { var k = m.getAttribute("data-st-k"), kk = pag + ":" + k; if (TODOS[kk] === 1) delete TODOS[kk]; else TODOS[kk] = 1; try { localStorage.setItem("ui_so_titulo", JSON.stringify(TODOS)); } catch (x) { }
      Object.keys(EST).forEach(function (c) { if (c.indexOf(k + "|") === 0) delete EST[c]; });
      [].slice.call(document.querySelectorAll(".bw-st")).forEach(function (it) { if (it.__bwCfg && it.__bwCfg.k === k) por(it, TODOS[kk] === 1); }); varrer(); return; }
    var s = alvo.closest(".bw-st-seta");
    if (s) { e.preventDefault(); e.stopPropagation(); alternar(s.parentElement); return; }
    var it = alvo.closest(".bw-st"); if (!it || it.classList.contains("bw-st-so-seta")) return;
    if (alvo.closest("a,button,input,select,textarea,label,[role=button]:not(.t)")) return;
    if (!it.classList.contains("bw-st-f") && !alvo.closest(it.__bwCfg && it.__bwCfg.tit ? it.__bwCfg.tit : "b")) return;   /* aberto: só o título fecha (o resto é conteúdo para ler e copiar) */
    alternar(it);
  }, true);
  document.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("bw-st-seta")) { e.preventDefault(); alternar(e.target.parentElement); } });
  window.BWSoTitulo.varrer = varrer;
  var tm = 0; function agenda() { if (mexendo) return; clearTimeout(tm); tm = setTimeout(varrer, 120); }
  try { new MutationObserver(agenda).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", varrer); else varrer();
  window.addEventListener("load", agenda);
})();
