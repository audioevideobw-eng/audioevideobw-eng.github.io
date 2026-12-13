/* assets/bw-solo.js — APP INDEPENDENTE (29/11/2026, dono: "separar as ferramentas e tornar cada uma independente, para ser baixada e
   usada de forma exclusiva… cada ferramenta precisa do login que servirá para todo o sistema, assim como a Adobe faz").
   Quando a página abre como app sozinho (?app=ID, ou o ícone próprio do app), a plataforma some: sem menu lateral, sem topo, sem abas,
   sem o robô. Fica a BARRA DO APP (ícone + nome + Conta BW) e a ferramenta. O LOGIN é a Conta BW de sempre (a mesma de todos os apps):
   sem conta, o app manda para o login com o nome dele e volta sozinho. Carregado pelo layout.js só quando é app sozinho. */
(function () {
  "use strict";
  var SOLO = window.__BWSOLO;
  if (!SOLO) return;
  /* nome, cor e páginas de cada app — a mesma lista do BW HUB PRO (bw-apps.js); aqui só o necessário para a barra nascer na hora */
  var APPS = {
    video: ["BW VÍDEO", "#7C5CFF", "Editor de vídeo"],
    reels: ["BW REELS", "#FF3D7F", "Reels com IA e motor"],
    fotos: ["BW FOTOS", "#2BB8FF", "Editor de fotos"],
    colagem: ["BW COLAGEM", "#FF9F1C", "Colagem e carrossel"],
    imagem: ["BW IMAGEM", "#F5C542", "Convites, posts e flyers"],
    motion: ["BW MOTION", "#B455FF", "Estúdio de motion"],
    telas: ["BW TELAS", "#00D1B2", "Telas em movimento"],
    "3d": ["BW 3D", "#4C8DFF", "Estúdio 3D e palco de LED"],
    album: ["BW ÁLBUM 3D", "#FF6B5B", "Álbuns e efeitos 3D"],
    personagens: ["BW PERSONAGENS", "#FF7AC6", "Personagens com IA"],
    prompt: ["BW PROMPT", "#8BE04E", "Prompt IA e trends"],
    presskit: ["BW PRESS KIT", "#E8B54A", "Apresentação pessoal"],
    texto: ["BW TEXTO", "#9FA8FF", "Assistente de texto"],
    legendas: ["BW LEGENDAS", "#5CE1E6", "Transcrição e legendas"],
    orcamento: ["BW ORÇAMENTO", "#2FD08A", "Orçamentos e recibos"],
    negocio: ["BW GESTÃO NEGÓCIO", "#5B7CFF", "Lançamentos PJ, painel e agenda da empresa"],
    casa: ["BW GESTÃO CASA", "#3DDC97", "Lançamentos PF, contas e reserva da casa"],
    eventos: ["BW EVENTOS", "#FFB547", "Eventos e equipe"],
    crm: ["BW CRM", "#FF5470", "Funil de clientes"],
    redes: ["BW REDES", "#8B5CFF", "Indicadores das redes sociais"],
    leitor: ["BW LEITOR", "#62D2A2", "Contas e comprovantes"],
    pdf: ["BW PDF", "#FF4D4D", "Juntar, assinar e converter"],
    invest: ["BW INVESTIMENTOS", "#36C2FF", "Investimentos e câmbio"]
  };
  /* 29/11 (dono): apps de GESTÃO — cada um é o seu ecossistema: página inicial, ambiente dos lançamentos/painel e as páginas que são dele.
     Assistente virtual e modos de aparência continuam valendo (o assistente não some e os modos vêm do modos.js de sempre). */
  var GESTAO = {
    negocio: { inicio: "negocio.html", amb: "pj", pags: ["negocio", "indicadores"] },
    casa: { inicio: "casa.html", amb: "pf", pags: ["casa", "contas", "orcamento", "reserva"] }
  };
  var G = GESTAO[SOLO.id] || null;
  var INICIO = G ? G.inicio : (location.pathname.split("/").pop() || "index.html");
  var HOME = "app-inicio.html?app=" + SOLO.id;   /* 29/11 (dono): cada app tem a sua página de abertura */
  var a = APPS[SOLO.id] || [SOLO.nome || ("BW " + SOLO.id.toUpperCase()), "#E8B54A", ""];
  var html = document.documentElement;
  html.classList.add("bw-solo");
  if (G) html.classList.add("bw-solo-gestao");
  html.style.setProperty("--solo-cor", a[1]);

  var css = document.createElement("style");
  css.id = "bwSoloCss";
  css.textContent =
    "html.bw-solo .bw-menu:not(.bw-menu-aberto),html.bw-solo .bw-topo,html.bw-solo .bw-abas,html.bw-solo .bw-foco-barra," +
    (SOLO.assistente || G ? "html.bw-solo .bw-fb-topo" : "html.bw-solo .bwg-fab,html.bw-solo .bwg-p,html.bw-solo .bw-fb-topo") + "{display:none!important}" +
    /* gestão: sem as abas do OUTRO ambiente (os dados de empresa e casa não se misturam) e sem o atalho para o início da plataforma */
    "html.bw-solo-gestao #lcAbas,html.bw-solo-gestao #fpAbas,html.bw-solo-gestao .hd-lado a[href='./']{display:none!important}" +
    ".bw-solo-nome a{color:inherit;text-decoration:none}" +
    "html.bw-solo .bw-pagina{max-width:none}" +
    "html.bw-solo body{padding-bottom:0}" +
    ".bw-solo-barra{position:sticky;top:0;z-index:70;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 8px) 14px 8px;" +
    "background:var(--bw-noite,#0B0E14);border-bottom:1px solid var(--m-linha,rgba(245,241,234,.08))}" +
    ".bw-solo-barra img{width:30px;height:30px;border-radius:8px;flex-shrink:0}" +
    ".bw-solo-nome{font:800 14px Inter,sans-serif;letter-spacing:.12em;color:var(--m-texto,#F5F1EA);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".bw-solo-nome small{display:block;font:500 11px Inter,sans-serif;letter-spacing:.02em;color:var(--m-texto3,#8d95a3);text-transform:none}" +
    ".bw-solo-conta{margin-left:auto;display:flex;align-items:center;gap:8px;max-width:58%;min-width:0;padding:5px 10px 5px 5px;border-radius:999px;" +
    "border:1px solid var(--m-linha,rgba(245,241,234,.14));background:transparent;color:var(--m-texto2,#cfd5de);font:600 12px Inter,sans-serif;cursor:pointer}" +
    ".bw-solo-conta:hover{border-color:rgba(245,241,234,.4)}" +
    ".bw-solo-conta i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:800 12px Inter,sans-serif;font-style:normal;flex-shrink:0;" +
    "background:var(--solo-cor);color:#06080D}" +
    ".bw-solo-conta span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "@media(max-width:560px){.bw-solo-conta span{display:none}.bw-solo-conta{padding:4px}}" +
    ".bw-solo-menu{position:fixed;z-index:9000;min-width:240px;max-width:calc(100vw - 24px);padding:8px;border-radius:14px;background:var(--m-cartao,#11141B);" +
    "border:1px solid rgba(245,241,234,.14);box-shadow:0 18px 50px rgba(0,0,0,.5);display:grid;gap:2px}" +
    ".bw-solo-menu .em{padding:8px 10px 10px;font:500 12px Inter,sans-serif;color:var(--m-texto3,#8d95a3);border-bottom:1px solid rgba(245,241,234,.08);margin-bottom:4px;word-break:break-all}" +
    ".bw-solo-menu .em b{display:block;font:700 11px Inter,sans-serif;letter-spacing:.14em;color:var(--m-texto,#F5F1EA);margin-bottom:2px}" +
    ".bw-solo-menu a,.bw-solo-menu button{display:block;text-align:left;padding:10px;border-radius:9px;border:0;background:transparent;color:var(--m-texto,#e6e9ef);" +
    "font:600 13px Inter,sans-serif;text-decoration:none;cursor:pointer}" +
    ".bw-solo-menu a:hover,.bw-solo-menu button:hover{background:rgba(245,241,234,.08)}" +
    ".bw-solo-porta{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;background:#06080D;color:#c9d2ea;font:600 14px Inter,sans-serif}" +
    ".bw-solo-porta div{display:grid;gap:12px;justify-items:center}.bw-solo-porta img{width:72px;height:72px;border-radius:18px}";
  document.head.appendChild(css);

  var ICONE = "icons/apps/" + SOLO.id + "/192.png";
  /* porta: cobre a tela até confirmar a Conta BW (sem ela o app não abre) */
  var porta = null;
  function abrirPorta() {
    porta = document.createElement("div"); porta.className = "bw-solo-porta"; porta.id = "bwSoloPorta";
    porta.innerHTML = '<div><img alt="" src="' + ICONE + '"><span>Abrindo ' + a[0] + '…</span></div>';
    document.body.appendChild(porta);
  }
  function fecharPorta() { if (porta) { porta.remove(); porta = null; } }

  function barra() {
    if (document.getElementById("bwSoloBarra")) return;
    var b = document.createElement("div"); b.className = "bw-solo-barra"; b.id = "bwSoloBarra";
    b.innerHTML = '<img alt="" src="' + ICONE + '"><div class="bw-solo-nome"><a href="' + HOME + '" title="Início do app">' + a[0] + (a[2] ? '<small>' + a[2] + '</small>' : '') + '</a></div>' +
      '<button type="button" class="bw-solo-conta" id="bwSoloConta" aria-haspopup="menu" title="Conta BW"><i>•</i><span>Conta BW</span></button>';
    var alvo = document.querySelector(".bw-conteudo") || document.body;
    alvo.insertBefore(b, alvo.firstChild);
    document.getElementById("bwSoloConta").onclick = menu;
  }

  var EMAIL = "";
  function menu(e) {
    e.stopPropagation();
    var velho = document.querySelector(".bw-solo-menu"); if (velho) { velho.remove(); return; }
    var m = document.createElement("div"); m.className = "bw-solo-menu"; m.setAttribute("role", "menu");
    m.innerHTML = '<div class="em"><b>CONTA BW</b>' + (EMAIL ? esc(EMAIL) : "não conectada") + '</div>' +
      '<a href="central.html" role="menuitem">▦ BW HUB PRO · meus apps</a>' +
      '<a href="index.html" role="menuitem">⌂ Abrir o BW APP (tudo junto)</a>' +
      '<a href="' + HOME + '" role="menuitem">⌂ Início do ' + esc(a[0]) + '</a>' + (G ? '<a href="' + comApp(INICIO) + '" role="menuitem">▤ ' + esc(a[2] || "Painel") + '</a>' : '') +
      '<a href="config.html" role="menuitem">🎨 Aparência e modos</a>' +
      '<a href="meu-assistente.html" role="menuitem">🤖 Meu assistente</a>' +
      '<a href="config.html" role="menuitem">⚙ Configurações</a>' +
      '<button type="button" role="menuitem" id="bwSoloSair">↩ Sair da conta</button>';
    document.body.appendChild(m);
    var r = e.currentTarget.getBoundingClientRect();
    m.style.top = (r.bottom + 8) + "px"; m.style.right = Math.max(12, innerWidth - r.right) + "px";
    m.querySelector("#bwSoloSair").onclick = sair;
    setTimeout(function () { document.addEventListener("click", function f(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener("click", f); } }); }, 0);
  }
  /* link para uma página do próprio app continua dentro do app (?app=ID); lançamentos e painel vão travados no ambiente do app */
  function comApp(href) {
    var m = /^([\w-]+)\.html(\?[^#]*)?(#.*)?$/.exec(String(href || "")); if (!m) return href;
    var pg = m[1], q = (m[2] || "").replace(/^\?/, "").split("&").filter(function (x) { return x && !/^(app|a)=/.test(x); }), h = m[3] || "";
    var meu = G ? (G.pags.indexOf(pg) >= 0 || pg === "lancamentos" || pg === "financeiro-painel") : pg === (INICIO || "").replace(/\.html.*$/, "");
    if (!meu) return href;
    if (G && (pg === "lancamentos" || pg === "financeiro-painel")) q.unshift("a=" + G.amb);
    q.push("app=" + SOLO.id);
    return pg + ".html?" + q.join("&") + h;
  }
  document.addEventListener("click", function (e) {
    var l = e.target && e.target.closest && e.target.closest("a[href]"); if (!l || l.target === "_blank") return;
    var h = l.getAttribute("href"), n = comApp(h); if (n !== h) l.setAttribute("href", n);
  }, true);
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function irLogin() {
    var volta = location.pathname.split("/").pop() + location.search;
    location.replace("login.html?app=" + encodeURIComponent(SOLO.id) + "&volta=" + encodeURIComponent(volta));
  }
  async function sair() {
    try { var c = window.BWSync && BWSync.cliente(); if (c) await c.auth.signOut(); } catch (e) {}
    irLogin();
  }

  async function conferirConta() {
    /* sem o cliente da conta (sem internet no app do PC, biblioteca fora do ar): o app abre e a conta confere depois */
    var c = null, tent = 0;
    while (!(c = window.BWSync && BWSync.cliente && BWSync.cliente()) && tent++ < 40) await new Promise(function (r) { setTimeout(r, 100); });
    if (!c) { fecharPorta(); return; }
    try {
      var r = await c.auth.getSession(), s = r && r.data && r.data.session;
      if (!s) { irLogin(); return; }
      EMAIL = (s.user && s.user.email) || "";
      var bt = document.getElementById("bwSoloConta");
      if (bt) { bt.querySelector("i").textContent = (EMAIL || "?").charAt(0).toUpperCase(); bt.querySelector("span").textContent = EMAIL || "Conta BW"; }
      fecharPorta();
    } catch (e) { fecharPorta(); }
  }

  function iniciar() {
    if (!window.__BWSOLO_SEM_PORTA) abrirPorta();
    barra();
    /* o layout.js monta o shell depois: a barra entra nele quando ele existir */
    var tent = 0, t = setInterval(function () {
      var cont = document.querySelector(".bw-conteudo"), b = document.getElementById("bwSoloBarra");
      if (cont && b && b.parentNode !== cont) cont.insertBefore(b, cont.firstChild);
      if ((cont && b && b.parentNode === cont) || ++tent > 50) clearInterval(t);
    }, 60);
    document.title = a[0];
    conferirConta();
  }
  window.BWSolo = { id: SOLO.id, nome: a[0], sair: sair, comApp: comApp, gestao: !!G };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
