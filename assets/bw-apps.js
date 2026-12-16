/* BW APPS (29/11/2026, decisão do dono): a plataforma inteira é o BW APP e o BW HUB PRO funciona como a Creative Cloud —
   cada ferramenta é um app que a pessoa instala (aparece em MEUS APPS, no menu, nas galerias e ganha ícone próprio) ou
   desinstala (some de tudo; NENHUM dado é apagado). Instalar não baixa nada: o BW APP já traz tudo dentro.
   A lista instalada fica NA CONTA (chave apps_inst em CHAVES do bw-sync). Sem lista salva = BW APP completo (ninguém perde nada).
   App novo = UMA linha em APPS (id, nome, o que faz, cor, páginas, ícone). Este arquivo não fala com a internet. */
(function () {
  if (window.BWApps) return;
  var CHAVE = "apps_inst", LS = "bw_" + CHAVE + "_v1";

  /* g = grupo no Hub Pro; p = páginas do app (sem .html; a 1ª é a que abre); i = desenho do ícone (SVG 24×24, traço) */
  var APPS = [
    { id: "video",    nome: "BW VÍDEO",       sub: "Editor de vídeo",          g: "criar",   cor: "#7C5CFF", cor2: "#3B1FB8", p: ["video"],
      i: '<rect x="3" y="4" width="18" height="11" rx="2"/><path d="m10 7.5 4 2-4 2z"/><path d="M3 19h7M13 19h8M10 17.5v3"/>' },
    { id: "reels",    nome: "BW REELS",       sub: "Reels com IA e motor",     g: "criar",   cor: "#FF3D7F", cor2: "#A1124B", p: ["reels"],
      i: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10.5 9.5v5l4-2.5z"/><path d="M9 18.5h6"/>' },
    { id: "fotos",    nome: "BW FOTOS",       sub: "Editor de fotos",          g: "criar",   cor: "#2BB8FF", cor2: "#0B5FA8", p: ["fotos"],
      i: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-8 8"/>' },
    { id: "colagem",  nome: "BW COLAGEM",     sub: "Colagem e carrossel",      g: "criar",   cor: "#FF9F1C", cor2: "#B35A00", p: ["colagem"],
      i: '<rect x="3" y="3" width="10" height="11" rx="1.2"/><rect x="15" y="3" width="6" height="5" rx="1"/><rect x="15" y="10" width="6" height="4" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/><rect x="12" y="16" width="9" height="5" rx="1"/>' },
    { id: "imagem",   nome: "BW IMAGEM",      sub: "Convites, posts e flyers", g: "criar",   cor: "#F5C542", cor2: "#A87A00", p: ["criador"],
      i: '<path d="m12 3 1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4z"/><path d="M5 17l.8 2 2 .8-2 .8L5 22l-.8-1.4-2-.8 2-.8zM19 15l.6 1.5 1.4.5-1.4.5L19 19l-.6-1.5L17 17l1.4-.5z"/>' },
    { id: "motion",   nome: "BW MOTION",      sub: "Estúdio de motion",        g: "criar",   cor: "#B455FF", cor2: "#5E1A9E", p: ["motion", "motions"],
      i: '<path d="M4 18c3-9 6-12 9-12"/><circle cx="16" cy="6" r="2.5"/><path d="M4 18h16"/><path d="M8 14l2 2M14 10l2 2"/>' },
    { id: "telas",    nome: "BW TELAS",       sub: "Telas em movimento",       g: "criar",   cor: "#00D1B2", cor2: "#00735F", p: ["telas"],
      i: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M14 14l6 6M20 14l-6 6"/>' },
    { id: "3d",       nome: "BW 3D",          sub: "Estúdio 3D e palco de LED",g: "criar",   cor: "#4C8DFF", cor2: "#1B3F9E", p: ["3d"],
      i: '<path d="M12 2.6 20.5 7v10L12 21.4 3.5 17V7z"/><path d="M12 2.6V21.4M20.5 7 12 11.6 3.5 7"/>' },
    { id: "album",    nome: "BW ÁLBUM 3D",    sub: "Álbuns e efeitos 3D",      g: "criar",   cor: "#FF6B5B", cor2: "#A3271A", p: ["album3d"],
      i: '<path d="M3 6c3-1.5 6-1.5 9 0v14c-3-1.5-6-1.5-9 0zM21 6c-3-1.5-6-1.5-9 0v14c3-1.5 6-1.5 9 0z"/>' },
    { id: "personagens", nome: "BW PERSONAGENS", sub: "Personagens com IA",   g: "criar",   cor: "#FF7AC6", cor2: "#A1246B", p: ["personagens"],
      i: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>' },
    { id: "prompt",   nome: "BW PROMPT",      sub: "Prompt IA e trends",       g: "criar",   cor: "#8BE04E", cor2: "#3C7A0E", p: ["promptia"],
      i: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>' },
    { id: "presskit", nome: "BW PRESS KIT",   sub: "Apresentação pessoal",     g: "docs",   cor: "#E8B54A", cor2: "#8A5E0A", p: ["presskit"],
      i: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="9" r="2.6"/><path d="M8 17c.6-2 2-3 4-3s3.4 1 4 3"/>' },
    { id: "texto",    nome: "BW TEXTO",       sub: "Assistente de texto",      g: "docs",   cor: "#9FA8FF", cor2: "#3F4AB3", p: ["assistente"],
      i: '<path d="M4 6h16M4 10h16M4 14h10M4 18h7"/><path d="m17 15 3 3-3 3"/>' },
    { id: "legendas", nome: "BW LEGENDAS",    sub: "Transcrição e legendas",   g: "docs",   cor: "#5CE1E6", cor2: "#0B7F85", p: ["transcricao"],
      i: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 12h3M12 12h5M7 15.5h6M15 15.5h2"/>' },
    { id: "orcamento",nome: "BW ORÇAMENTO",   sub: "Orçamentos e recibos",     g: "docs", cor: "#2FD08A", cor2: "#0B6E46", p: ["propostas", "preco"],
      i: '<path d="M6 2h9l4 4v16H6z"/><path d="M15 2v4h4"/><path d="M9 11h7M9 14.5h7M9 18h4"/>' },
    /* 29/11 (dono): "crie e separe BW GESTÃO CASA e BW GESTÃO NEGÓCIO, ambos independentes — vários usuários não possuem negócios".
       Cada um é o seu ambiente (agenda, lançamentos e painel só dele); a página dos lançamentos e o painel são de todos e ficam fora de p. */
    { id: "negocio",  nome: "BW GESTÃO NEGÓCIO", sub: "Lançamentos PJ, painel e agenda da empresa", g: "gestao", cor: "#5B7CFF", cor2: "#2236A8", p: ["negocio", "indicadores", "prolabore", "fiscal", "cnpj"],
      i: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12.5h18"/><path d="M11 12.5v2h2v-2"/>' },
    { id: "casa",     nome: "BW GESTÃO CASA", sub: "Lançamentos PF, contas e reserva da casa", g: "gestao", cor: "#3DDC97", cor2: "#0E7A4E", p: ["casa", "contas", "orcamento", "reserva"],
      i: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-5.5h5V21"/>' },
    { id: "eventos",  nome: "BW EVENTOS",     sub: "Eventos e equipe",         g: "gestao", cor: "#FFB547", cor2: "#9E5B00", p: ["eventos", "equipe"],
      i: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>' },
    { id: "crm",      nome: "BW CRM",         sub: "Funil de clientes",        g: "gestao", cor: "#FF5470", cor2: "#9E1830", p: ["crm", "captacao", "resultados"],
      i: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>' },
    { id: "leitor",   nome: "BW LEITOR",      sub: "Contas e comprovantes",    g: "docs", cor: "#62D2A2", cor2: "#16714A", p: ["leitor"],
      i: '<path d="M4 7V4h3M17 4h3v3M20 17v3h-3M7 20H4v-3"/><path d="M7 9v6M10 9v6M13 9v6M16 9v6"/>' },
    { id: "pdf",      nome: "BW PDF",         sub: "Juntar, assinar e converter", g: "docs", cor: "#FF4D4D", cor2: "#9E1414", p: ["pdf"],
      i: '<path d="M6 2h9l4 4v16H6z"/><path d="M15 2v4h4"/><text x="12.5" y="16.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="5.6" fill="#fff" stroke="none">PDF</text>' },
    { id: "invest",   nome: "BW INVESTIMENTOS", sub: "Investimentos e câmbio", g: "gestao", cor: "#36C2FF", cor2: "#0A5E8A",
      p: ["investimentos-painel", "invest", "cambio", "comparador", "serie", "calc", "viagem", "diario", "alertas", "evento", "milhas", "meta", "recs", "noticias"],
      i: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>' },
    /* 13/12 (dono): BW REDES — indicadores das redes sociais como app separado */
    { id: "redes",    nome: "BW REDES",       sub: "Indicadores das redes sociais", g: "gestao", cor: "#8B5CFF", cor2: "#3A1F9E", p: ["redes"], desde: 1797192414000,
      i: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>' },
    /* 01/12 (dono): BW ACADEMIA IA — cursos grátis com a conta BW (aulas de texto + ilustração e vídeo-aulas nas principais) */
    { id: "academia", nome: "BW ACADEMIA IA", sub: "Cursos de IA para o seu negócio", g: "aprender", cor: "#4C8DFF", cor2: "#5E1A9E", p: ["academia"], desde: 1796122800000,
      i: '<path d="M2 9.5 12 5l10 4.5-10 4.5z"/><path d="M6 11.3v4.4c0 1.6 2.7 3.3 6 3.3s6-1.7 6-3.3v-4.4"/><path d="M22 9.5v5"/>' }
  ];
  /* 29/11 (dono): PACOTES, como na Adobe — instalar um pacote traz todos os apps dele */
  var GRUPOS = { criar: "Pacote Criação", docs: "Pacote Documentos", gestao: "Pacote Gestão", aprender: "Aprender" };
  var POR_ID = {}, DA_PAGINA = {};
  APPS.forEach(function (a) { POR_ID[a.id] = a; a.p.forEach(function (pg) { DA_PAGINA[pg] = a.id; }); a.abrir = a.p[0] + ".html"; });

  function ler() {
    try { var v = JSON.parse(localStorage.getItem(LS) || "null"); if (v && Array.isArray(v.lista)) return v; } catch (e) { }
    return null;   // nunca escolheu = BW APP completo
  }
  function gravar(lista) {
    var v = { lista: lista.filter(function (id) { return POR_ID[id]; }), t: Date.now() };
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(CHAVE, 1, v); } catch (e) { }
    try { localStorage.setItem(LS, JSON.stringify(v)); } catch (e) { }
    try { window.dispatchEvent(new CustomEvent("bw-apps", { detail: v })); } catch (e) { }
    aplicar();
    return v;
  }
  /* app lançado DEPOIS da lista salva (campo desde) entra instalado: ninguém precisa ir ao Hub para ver a novidade */
  function instalados() {
    var v = ler(); if (!v) return APPS.map(function (a) { return a.id; });
    var l = v.lista.filter(function (id) { return POR_ID[id]; });
    APPS.forEach(function (a) { if (a.desde && (v.t || 0) < a.desde && l.indexOf(a.id) < 0) l.push(a.id); });
    return l;
  }
  function instalado(id) { return !POR_ID[id] || instalados().indexOf(id) >= 0; }
  function completo() { return instalados().length === APPS.length; }
  function instalar(id) { var l = instalados(); if (POR_ID[id] && l.indexOf(id) < 0) l.push(id); return gravar(l); }
  function desinstalar(id) { return gravar(instalados().filter(function (x) { return x !== id; })); }
  function instalarTudo() { return gravar(APPS.map(function (a) { return a.id; })); }
  function paginaDe(href) {
    var m = /(?:^|\/)([\w-]+)\.html(?:[?#]|$)/.exec(String(href || "")); return m ? m[1] : null;
  }
  function appDaPagina(pg) { return DA_PAGINA[pg] ? POR_ID[DA_PAGINA[pg]] : null; }

  /* ícone do app: quadrado arredondado em degradê da cor do app + desenho em branco + "BW" pequeno embaixo (desenho próprio da marca) */
  function icone(a, tam) {
    tam = tam || 56; var g = "bwa" + a.id.replace(/\W/g, "") + tam;
    return '<svg class="bwa-ico" width="' + tam + '" height="' + tam + '" viewBox="0 0 64 64" aria-hidden="true"><defs>' +
      '<linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a.cor + '"/><stop offset="1" stop-color="' + a.cor2 + '"/></linearGradient></defs>' +
      '<rect x="2" y="2" width="60" height="60" rx="16" fill="url(#' + g + ')"/>' +
      '<rect x="2" y="2" width="60" height="30" rx="16" fill="#fff" opacity=".10"/>' +
      '<g transform="translate(14 9) scale(1.5)" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + a.i + '</g>' +
      '<text x="32" y="56" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="800" font-size="8.5" letter-spacing="1.2" fill="#fff" opacity=".92">BW</text></svg>';
  }

  /* 29/11 (dono: "elimine o quadrado e deixe só o ícone"): nos cartões coloridos vai só o desenho, em branco, sem o quadrado */
  function glifo(a) {
    return '<svg class="bwa-ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + a.i + '</g></svg>';
  }
  /* esconde do menu e das galerias o que não está instalado; na página de um app não instalado, oferece instalar na hora */
  function aplicar() {
    var nao = {}; APPS.forEach(function (a) { if (!instalado(a.id)) a.p.forEach(function (pg) { nao[pg] = 1; }); });
    var sel = "a.bw-sub, a.menu-card, a.bw-tool-card, a.bw-acao, a[data-app-link], a.bw-item, .bw-abas a";   /* 29/11: o menu e as abas de baixo também (Minha empresa / Minha casa) */
    var links = document.querySelectorAll(sel);
    for (var i = 0; i < links.length; i++) {
      var pg = paginaDe(links[i].getAttribute("href"));
      if (!pg || !DA_PAGINA[pg]) continue;
      if (nao[pg]) { links[i].setAttribute("data-bwa-oculto", "1"); links[i].style.display = "none"; }
      else if (links[i].getAttribute("data-bwa-oculto")) { links[i].removeAttribute("data-bwa-oculto"); links[i].style.display = ""; }
    }
    /* contadores dos blocos de galeria (ex.: "5 ferramentas") acompanham o que sobrou */
    var blocos = document.querySelectorAll("[data-bwa-conta]");
    for (var b = 0; b < blocos.length; b++) {
      var alvo = document.querySelector(blocos[b].getAttribute("data-bwa-conta"));
      if (!alvo) continue;
      var n = alvo.querySelectorAll("a.menu-card:not([data-bwa-oculto]), a.bw-tool-card:not([data-bwa-oculto])").length;
      blocos[b].textContent = n + (n === 1 ? " ferramenta" : " ferramentas");
    }
    trocarIcones(); arrumar();
    portao();
  }
  /* 29/11 (dono: "troque o designer atual pelos ícones criados agora"): os cartões das galerias que abrem um app usam o ícone dele */
  var PRIMEIRA = {}; APPS.forEach(function (a) { PRIMEIRA[a.p[0]] = a; });
  function trocarIcones() {
    var cs = document.querySelectorAll("a.menu-card, a.bw-tool-card, a.bw-acao");
    for (var i = 0; i < cs.length; i++) {
      var a = PRIMEIRA[paginaDe(cs[i].getAttribute("href"))], ic = cs[i].querySelector(".ico");
      if (!a || !ic || ic.getAttribute("data-bwa-ico") === a.id) continue;
      ic.innerHTML = glifo(a); ic.classList.add("bwa-ico-app"); ic.setAttribute("data-bwa-ico", a.id);
      cs[i].style.setProperty("--g1", a.cor); cs[i].style.setProperty("--g2", a.cor2); cs[i].style.setProperty("--gs", a.cor + "80");
    }
  }
  /* 29/11 (dono: "que eles possam trocar de lugar igual o Tio Cláudio"): segurar e arrastar troca de lugar (assets/bw-arrumar.js) */
  var carregandoArr = false;
  function arrumar() {
    if (!window.BWArrumar) {
      if (carregandoArr) return; carregandoArr = true;
      var sc = document.createElement("script"); sc.src = "assets/bw-arrumar.js?v=1"; sc.onload = arrumar;
      (document.head || document.documentElement).appendChild(sc); return;
    }
    var pg = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
    var cs = document.querySelectorAll("a.menu-card, a.bw-tool-card"), caixas = [];
    for (var i = 0; i < cs.length; i++) if (caixas.indexOf(cs[i].parentNode) < 0) caixas.push(cs[i].parentNode);
    caixas.forEach(function (cx, n) {
      if (cx.closest("#bwMenu, .bw-menu, nav")) return;
      window.BWArrumar.ligar({ caixa: cx, itens: "a.menu-card, a.bw-tool-card", chave: pg + ":" + n });
    });
  }
  function portao() {
    var pg = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
    var a = appDaPagina(pg), velho = document.getElementById("bwaPortao");
    if (!a || instalado(a.id)) { if (velho) { velho.remove(); document.documentElement.classList.remove("bwa-trava"); } return; }
    if (velho || !document.body) return;
    var d = document.createElement("div"); d.id = "bwaPortao"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", a.nome + " não está instalado");
    d.innerHTML = '<div class="bwa-pt-caixa" style="--c:' + a.cor + '">' + icone(a, 84) + '<b>' + a.nome + '</b><span>' + a.sub + '</span>' +
      '<p>Este app não está instalado no seu BW APP. Instalar é na hora — nada é baixado e nenhum dado se perde.</p>' +
      '<button type="button" class="bw-btn pri" id="bwaPtInst">＋ INSTALAR ' + a.nome + '</button>' +
      '<a class="bw-btn" href="central.html">‹ BW HUB PRO</a></div>';
    document.body.appendChild(d); document.documentElement.classList.add("bwa-trava");
    document.getElementById("bwaPtInst").onclick = function () {
      instalar(a.id);
      try { if (window.BWAviso) BWAviso("✓ " + a.nome + " instalado"); } catch (e) { }
    };
  }
  function estilo() {
    if (document.getElementById("bwaCss")) return;
    var s = document.createElement("style"); s.id = "bwaCss";
    s.textContent = "html.bwa-trava,html.bwa-trava body{overflow:hidden!important}" +
      ".bw-acao .ico.bwa-ico-app{width:58px;height:58px;padding:0;background:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}" +
      ".bw-acao .ico.bwa-ico-app svg.bwa-ico{filter:drop-shadow(0 4px 8px rgba(0,0,0,.3))}" +
      ".bw-acao .ico.bwa-ico-app svg.bwa-ico{width:34px!important;height:34px!important}" +
      "#bwaPortao{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:rgba(5,8,16,.94)}" +
      ".bwa-pt-caixa{max-width:380px;width:100%;text-align:center;display:grid;gap:10px;justify-items:center;background:#0f1729;border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:26px 22px;color:#eef2ff;font-family:inherit}" +
      ".bwa-pt-caixa b{font-size:20px;letter-spacing:.06em}.bwa-pt-caixa span{color:#9aa7c7;font-size:13px}.bwa-pt-caixa p{margin:4px 0 8px;color:#c9d2ea;font-size:14px;line-height:1.5}" +
      ".bwa-pt-caixa .bw-btn{width:100%;justify-content:center;text-align:center;text-decoration:none;background:rgba(255,255,255,.08)!important;color:#eef2ff!important;border:1px solid rgba(255,255,255,.18)!important;box-shadow:none!important}" +
      ".bwa-pt-caixa .bw-btn.pri{background:var(--c)!important;color:#fff!important;border-color:transparent!important;text-shadow:0 1px 2px rgba(0,0,0,.35)}";
    (document.head || document.documentElement).appendChild(s);
  }

  window.BWApps = { APPS: APPS, GRUPOS: GRUPOS, porId: function (id) { return POR_ID[id] || null; }, appDaPagina: appDaPagina,
    instalados: instalados, instalado: instalado, completo: completo, instalar: instalar, desinstalar: desinstalar,
    instalarTudo: instalarTudo, icone: icone, glifo: glifo, aplicar: aplicar, CHAVE: CHAVE };

  estilo();
  function iniciar() { aplicar(); setTimeout(aplicar, 400); setTimeout(aplicar, 1500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  /* a lista chegou de outro aparelho (sincronia) → refaz */
  window.addEventListener("storage", function (e) { if (e.key === LS) aplicar(); });
  window.addEventListener("bw-dados", aplicar);
})();
