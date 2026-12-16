/* assets/layout.js — Brightway: injeta o MENU LATERAL + TOPO em todas as páginas.
   Correções do dono (12/11): (1) o .bw-conteudo entra DENTRO do .bw-shell;
   (2) o menu usa data-slot e MOVE os originais (#menuSync, #userBox, #btnVoltar)
   — sem duplicar ids, os handlers presos aos ids continuam funcionando. */
/* 25/11 (dono): o robô que ajuda chama-se ASSISTENTE (antes "Assistente") e cada pessoa pode dar o nome que quiser na página MEU ASSISTENTE.
   Um lugar só para o nome: BWAssistente.nome() — guardado no aparelho (ui_assistente), como as outras preferências. */
window.BWAssistente = window.BWAssistente || {
  pref: function () { try { return JSON.parse(localStorage.getItem("ui_assistente") || "{}") || {}; } catch (e) { return {}; } },
  nome: function () { var n = String(this.pref().nome || "").trim(); return n ? n.slice(0, 24) : "Assistente"; },
  proprio: function () { return this.nome() !== "Assistente"; },
  /* como ele se apresenta: "o seu assistente virtual" ou "o Zé, o seu assistente virtual" */
  quem: function () { return this.proprio() ? this.nome() + ", o seu assistente virtual" : "o seu assistente virtual"; },
  /* visual: robô BW (a imagem de sempre), robô redondo, ELA e ELE (desenhos próprios em SVG) + a cor do destaque */
  CORES: [["azul", "#3B82F6"], ["ciano", "#06B6D4"], ["verde", "#22C55E"], ["dourado", "#E8B54A"], ["laranja", "#F97316"], ["vermelho", "#EF4444"], ["rosa", "#EC4899"], ["roxo", "#8B5CF6"]],
  VISUAIS: [["robo", "ROBÔ BW"], ["redondo", "ROBÔ REDONDO"], ["ela", "ELA"], ["ele", "ELE"]],
  cor: function () { var c = this.pref().cor; return /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#3B82F6"; },
  visual: function () { var v = this.pref().visual; return /^(robo|redondo|ela|ele)$/.test(v || "") ? v : "robo"; },
  avatar: function (tam, visual, cor) {
    tam = tam || 46; visual = visual || this.visual(); cor = cor || this.cor();
    if (visual === "robo") {   /* a imagem azul de sempre; outra cor = girar o tom (o azul da imagem fica perto de 215°) */
      var hx = parseInt(cor.slice(1), 16), r = (hx >> 16) / 255, g = (hx >> 8 & 255) / 255, b = (hx & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
      if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = Math.round(h * 60 + 360) % 360;
      var gira = Math.round(h - 217), f = Math.abs(gira) < 8 ? "" : "filter:hue-rotate(" + gira + "deg)" + (d < .25 ? " saturate(.35)" : "") + ";";
      return '<img class="bwg-robo" src="icons/robo-bw-128.png" alt="" width="' + tam + '" height="' + tam + '" decoding="async" style="' + f + '">';
    }
    var pele = visual === "ela" ? "#F2C3A0" : "#E0A97E", svg;
    if (visual === "redondo") svg = '<circle cx="32" cy="9" r="3.2" fill="' + cor + '"/><path d="M32 12v6" stroke="#cfd6e6" stroke-width="2.4"/><rect x="11" y="18" width="42" height="34" rx="17" fill="#eef2fa"/>' +
      '<rect x="16" y="25" width="32" height="18" rx="9" fill="#0b1224"/><circle cx="25" cy="34" r="4" fill="' + cor + '"/><circle cx="39" cy="34" r="4" fill="' + cor + '"/>' +
      '<path d="M27 46q5 3 10 0" stroke="' + cor + '" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="6" y="29" width="6" height="12" rx="3" fill="' + cor + '"/><rect x="52" y="29" width="6" height="12" rx="3" fill="' + cor + '"/>';
    else svg = (visual === "ela" ? '<path d="M13 40c-3-18 6-30 19-30s22 12 19 30c-2 9-4 14-4 14H17s-2-5-4-14z" fill="#3a2316"/>' : '') +
      '<path d="M14 62c2-10 9-14 18-14s16 4 18 14z" fill="' + cor + '"/><circle cx="32" cy="31" r="14" fill="' + pele + '"/>' +
      (visual === "ele" ? '<path d="M18 28c0-10 7-15 14-15s14 5 14 15c-3-4-8-6-14-6s-11 2-14 6z" fill="#2b1d14"/><path d="M22 38q10 9 20 0q-2 7-10 7t-10-7z" fill="#2b1d14"/>'
                        : '<path d="M18 30c1-11 7-16 14-16s13 5 14 16c-5-6-10-8-15-8-5 0-10 3-13 8z" fill="#3a2316"/>') +
      '<circle cx="27" cy="31" r="1.8" fill="#1b1b1b"/><circle cx="37" cy="31" r="1.8" fill="#1b1b1b"/><path d="M28 37q4 3 8 0" stroke="#7a3b2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M16 32a16 16 0 0 1 32 0" stroke="#e9edf5" stroke-width="2.6" fill="none"/><rect x="13" y="29" width="6" height="10" rx="3" fill="' + cor + '"/><rect x="45" y="29" width="6" height="10" rx="3" fill="' + cor + '"/>' +
      '<path d="M48 38q0 6-8 7" stroke="#e9edf5" stroke-width="2" fill="none"/><circle cx="39" cy="45" r="2.2" fill="' + cor + '"/>';
    return '<svg class="bwg-robo" viewBox="0 0 64 64" width="' + tam + '" height="' + tam + '" aria-hidden="true">' + svg + '</svg>';
  },
  gravar: function (p) { var a = this.pref(); for (var k in p) a[k] = p[k]; try { localStorage.setItem("ui_assistente", JSON.stringify(a)); } catch (e) { } try { window.dispatchEvent(new Event("bw-assistente")); } catch (e) { } }
};
(function(){
  /* 14/11 (Claude): itens só da administração BW (Painel Financeiro, Configuração) ficam
     escondidos para os demais usuários. Quem decide é o Supabase (is_bw_admin). */
  try { if (localStorage.getItem("ui_admin") === "1") document.documentElement.classList.add("bw-admin"); } catch (x) { }
  function conferirAdmin(){
    var S = window.BWSync, c = S && S.cliente && S.cliente();
    if (!c) return;
    c.auth.getSession().then(function(r){
      if (!r || !r.data || !r.data.session) { document.documentElement.classList.remove("bw-admin"); try { localStorage.removeItem("ui_admin"); } catch (x) { } return; }
      return c.rpc("is_bw_admin").then(function(a){
        var sim = !!(a && a.data === true);
        document.documentElement.classList.toggle("bw-admin", sim);
        try { sim ? localStorage.setItem("ui_admin", "1") : localStorage.removeItem("ui_admin"); } catch (x) { }
      });
    }).catch(function(){ });
  }
  if (document.readyState === "complete") setTimeout(conferirAdmin, 300); else window.addEventListener("load", function(){ setTimeout(conferirAdmin, 300); });
  /* 14/11 (Claude): instalação do app (PWA). Android/Chrome/Edge: usa o pedido nativo do navegador.
     iPhone/iPad: o iOS não deixa site instalar sozinho — mostramos o passo a passo do Safari. */
  window.addEventListener("beforeinstallprompt", function(e){ e.preventDefault(); window.__bwInstall = e; });
  window.addEventListener("appinstalled", function(){ window.__bwInstall = null; try { localStorage.setItem("ui_app_instalado", "1"); } catch (x) { } });
  try { if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function(){}); } catch (x) { }
  function instalado(){ return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function avisoApp(titulo, html){
    var v = document.getElementById("bwAppModal"); if (v) v.remove();
    v = document.createElement("div"); v.id = "bwAppModal"; v.className = "bw-app-modal";
    v.innerHTML = '<div class="caixa" role="dialog" aria-modal="true" aria-label="' + titulo + '"><img src="icons/app-192.png" alt="" width="64" height="64">' +
      '<h3>' + titulo + '</h3>' + html + '<button class="bw-btn bw-btn--primario" id="bwAppOk">Entendi</button></div>';
    v.onclick = function(e){ if (e.target === v || e.target.id === "bwAppOk") v.remove(); };
    document.body.appendChild(v);
  }
  window.bwInstalarApp = function(){
    var ua = navigator.userAgent || "";
    var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (instalado()) { avisoApp("App já instalado", "<p>Você já está usando o Brightway como aplicativo neste aparelho.</p>"); return; }
    /* 20/11 (dono): no COMPUTADOR o APP DOWNLOAD leva ao instalador do app BW (.exe) — a página baixar.html mostra o botão do .exe em destaque */
    var pc = !ios && !/Android/i.test(ua) && !(window.matchMedia && matchMedia("(max-width: 899px)").matches);
    if (pc) { location.href = "downloads.html"; return; }
    if (window.__bwInstall) {
      var ev = window.__bwInstall; window.__bwInstall = null;
      ev.prompt();
      ev.userChoice.then(function(r){ if (r && r.outcome === "accepted") avisoApp("Instalando…", "<p>O ícone do <b>Brightway</b> vai aparecer na tela inicial do aparelho.</p>"); });
      return;
    }
    /* iPhone, Android sem o pedido nativo e computador: página de instalação com o passo a passo certo */
    location.href = "downloads.html";
  };
  function init(){
  var PAGINA = (location.pathname.split("/").pop() || "index.html").replace(".html", "");
  if (PAGINA === "index" || PAGINA === "") PAGINA = "index";
  /* 29/11 (dono): APP INDEPENDENTE — ?app=ID abre a página como app sozinho (bw-solo.js): só a ferramenta + a Conta BW, sem a plataforma.
     Na janela do próprio app (ícone na tela / app do PC) o modo fica para as próximas aberturas desta página. App novo = uma linha aqui. */
  var SOLO_PAG = { pdf: "pdf", propostas: "orcamento", preco: "orcamento", colagem: "colagem", academia: "academia", redes: "redes",
    /* 29/11 (dono): BW GESTÃO NEGÓCIO e BW GESTÃO CASA — cada um com o seu ambiente; a página dos lançamentos é dos dois (abre travada no ambiente) */
    negocio: "negocio", indicadores: "negocio", prolabore: "negocio", fiscal: "negocio", cnpj: "negocio", casa: "casa", contas: "casa", orcamento: "casa", reserva: "casa", lancamentos: ["negocio", "casa"], "app-inicio": "*" };
  var SOLO_ASSIST = { negocio: 1, casa: 1, redes: 1 };   /* + a página de abertura de todo app (app-inicio) */   /* apps de gestão continuam com o assistente virtual */
  (function () {
    var m = /[?&]app=([\w-]+)/.exec(location.search), id = null, k = "bw_solo_" + PAGINA,
        janela = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone || window.BW_APP;
    try { if (m) { id = m[1]; sessionStorage.setItem(k, id); } else if (janela) id = sessionStorage.getItem(k); } catch (e) { if (m) id = m[1]; }
    var sp = SOLO_PAG[PAGINA];
    if (!id || !(sp === id || sp === "*" || (Array.isArray(sp) && sp.indexOf(id) >= 0))) return;
    /* app de gestão: a página dos lançamentos abre SEMPRE no ambiente do app (empresa = pj, casa = pf) */
    var AMB_APP = { negocio: "pj", casa: "pf" }[id];
    if (AMB_APP && PAGINA === "lancamentos" && !new RegExp("[?&]a=" + AMB_APP + "(&|$)").test(location.search)) {
      location.replace("lancamentos.html?a=" + AMB_APP + "&app=" + id + location.hash); return;
    }
    window.__BWSOLO = { id: id };
    document.documentElement.classList.add("bw-solo");
    var st = document.createElement("style");
    st.textContent = "html.bw-solo .bw-menu:not(.bw-menu-aberto),html.bw-solo .bw-topo,html.bw-solo .bw-abas,html.bw-solo .bw-foco-barra" + (SOLO_ASSIST[id] || PAGINA === "app-inicio" ? "" : ",html.bw-solo .bwg-fab") + "{display:none!important}";
    if (SOLO_ASSIST[id] || PAGINA === "app-inicio") window.__BWSOLO.assistente = true;
    document.head.appendChild(st);
    var s = document.createElement("script"); s.src = "assets/bw-solo.js?v=7"; document.head.appendChild(s);
  })();
  if (PAGINA === "login" || PAGINA === "cadastro") return;   // sem menu lateral

  var CATEGORIAS = [
    { id: "inicio",  nome: "Início",           href: "./", icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>' },
    { id: "central", nome: "BW Hub Pro",        href: "central.html", icon: '<rect x="3" y="3" width="8" height="8" rx="2.2"/><rect x="13" y="3" width="8" height="8" rx="2.2"/><rect x="3" y="13" width="8" height="8" rx="2.2"/><path d="M17 13v8M13 17h8"/>' },
    { id: "lanc",    nome: "Lançamentos",       href: "lancamentos.html", icon: '<path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="4"/>' },
    { id: "negocio", nome: "Minha empresa",     href: "negocio.html", icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>' },
    { id: "casa",    nome: "Minha casa",        href: "casa.html", icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>' },
    { id: "invest",  nome: "Investimentos",     href: "investimentos-painel.html", icon: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>' },
    { id: "crm",     nome: "CRM",               href: "crm.html", icon: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>' },
    { id: "mkt",     nome: "Marketing",         href: "marketing.html", icon: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>' },
    { id: "ferr",    nome: "Ferramentas",       href: "ferramentas.html", icon: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h2M12 10h2M16 10h.01M8 14h2M12 14h2M16 14h.01M8 18h2M12 18h2M16 18h.01"/>' },
    { id: "academia", nome: "Academia IA",      href: "academia.html", icon: '<path d="M2 9.5 12 5l10 4.5-10 4.5z"/><path d="M6 11.3v4.4c0 1.6 2.7 3.3 6 3.3s6-1.7 6-3.3v-4.4"/><path d="M22 9.5v5"/>' },
    { id: "conta",   nome: "Conta",             href: "login.html", icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>' }
  ];
  var SUBPAGINAS = {
    /* 20/11 (dono): dois ecossistemas — MINHA EMPRESA (PJ) e MINHA CASA (PF); o 3º item, quando existe, é o endereço completo */
    negocio: [["negocio","Minha empresa (PJ)"],["lancamentos-pj","Lançamentos PJ","lancamentos.html?a=pj"],["financeiro-painel-pj","Painel PJ","financeiro-painel.html?a=pj"],["indicadores","Indicadores da empresa"],["prolabore","Pró-labore e lucro"],["fiscal","Configuração fiscal"],["cnpj","Meu CNPJ"],["propostas","Gerador de orçamento"],["eventos","Eventos"],["equipe","Gestão de pessoas"],["conexoes","Conexões"],["leitor","Leitor de comprovantes"],["preco","Calculadora de preço"]],
    casa: [["casa","Minha casa (PF)"],["lancamentos-pf","Lançamentos PF","lancamentos.html?a=pf"],["financeiro-painel-pf","Painel PF","financeiro-painel.html?a=pf"],["orcamento","Orçamento familiar"],["contas","Contas a pagar"],["reserva","Reserva de emergência"]],
    invest: [["investimentos-painel","Painel de Investimentos"],["cambio","Câmbio"],["evento","Evento no exterior"],["milhas","Mercado de milhas"],["meta","Meta de milhas"],["recs","★ Recomendações"],["noticias","Notícias"]],
    crm: [["crm","Painel do CRM"],["captacao","Funil de clientes"],["resultados","Indicadores"],["redes","Redes sociais"]],
    mkt: [["marketing","Todas de marketing"],["redes","Redes sociais"],["promptia","Prompt IA"],["reels","BW Reels Pro"],["personagens","Personagens"],["video","Editor de vídeo"],["motion","Estúdio de motion"],["motions","Motions com prompt"],["telas","Telas em movimento"],["album3d","Álbum 3D e efeitos"],["3d","Estúdio 3D"],["criador","Criador IA"],["fotos","Editor de fotos"],["colagem","Foto colagem"],["presskit","Press kit"],["assistente","Assistente de texto"],["transcricao","Transcrição e legendas"]],
    ferr: [["ferramentas","Todas as ferramentas"],["pdf","PDF"],["dados","Meus dados"]],
    conta: [["tutoriais","Tutoriais"],["meu-assistente","Meu assistente"],["config","Configurações e aparência"],["seguranca","Segurança e seus dados"],["login","Acesso"],["configadm","Configuração (ADM)"]]
  };
  function categoriaDe(p){
    if (p === "index") return "inicio";
    if (p === "central") return "central";
    if (p === "lancamentos") return "lanc";
    if (["negocio","financeiro-painel","eventos","equipe","leitor","preco","fluxo","custos","indicadores","prolabore","fiscal","cnpj","conexoes"].indexOf(p) > -1) return "negocio";
    if (["orcamento","casa","contas","reserva"].indexOf(p) > -1) return "casa";
    if (["investimentos-painel","cambio","comparador","serie","calc","viagem","diario","alertas","evento","milhas","meta","invest","recs","noticias"].indexOf(p) > -1) return "invest";
    if (["crm","captacao","resultados"].indexOf(p) > -1) return "crm";
    if (["marketing","redes","assistente","transcricao","fotos","criador","reels","personagens","video","motion","motions","telas","album3d","promptia","3d","colagem"].indexOf(p) > -1) return "mkt";
    if (["ferramentas","pdf","dados"].indexOf(p) > -1) return "ferr";
    if (p === "academia") return "academia";
    return "conta";
  }
  var CAT = categoriaDe(PAGINA);
  var TITULOS = { index:"Início", academia:"BW Academia IA", central:"BW Hub Pro", seguranca:"Segurança e seus dados", ferramentas:"Ferramentas", negocio:"Minha empresa", eventos:"Eventos", evento:"Evento no exterior",
    equipe:"Gestão de pessoas", conexoes:"Conexões", prolabore:"Pró-labore e lucro", fiscal:"Configuração fiscal", cnpj:"Meu CNPJ", indicadores:"Indicadores da empresa", "financeiro-painel":"Painel Financeiro", financeiro:"Financeiro de eventos", preco:"Calculadora de preço",
    lancamentos:"Lançamentos", fluxo:"Fluxo de caixa", custos:"Cachês e custos", orcamento:"Orçamento familiar", casa:"Minha casa", contas:"Contas a pagar",
    reserva:"Reserva de emergência", milhas:"Mercado de milhas", meta:"Meta de milhas",
    comparador:"Comparador de moedas", alertas:"Alertas de preço", cambio:"Câmbio",
    invest:"Simulador de rendimento", "investimentos-painel":"Painel de Investimentos", serie:"Série histórica", diario:"Diário de câmbio", calc:"Calculadora",
    viagem:"Conversor de viagem", leitor:"Leitor de contas", recs:"Recomendações",
    noticias:"Notícias", dados:"Meus dados", app:"App & sincronização", login:"Acesso",
    configadm:"Configuração", config:"Configurações", teste:"Testes e soluções", tutoriais:"Tutoriais", "meu-assistente":"Meu assistente", marketing:"Marketing", assistente:"Assistente de texto", transcricao:"Transcrição e legendas", pdf:"Ferramentas de PDF",
    crm:"CRM", captacao:"Funil de clientes", resultados:"Indicadores", redes:"Redes sociais", fotos:"Editor de fotos", criador:"Criador IA", reels:"BW Reels Pro", personagens:"Personagens", promptia:"Prompt IA", video:"Editor de vídeo", motion:"Estúdio de motion", telas:"Telas em movimento", album3d:"Álbum 3D e efeitos", colagem:"Foto colagem", "3d":"Estúdio 3D", propostas:"Gerador de orçamento", presskit:"Press kit" };
  var NOMES_CAT = {}; CATEGORIAS.forEach(function(c){ NOMES_CAT[c.id] = c.nome; });

  var itens = CATEGORIAS.map(function(c){
    var ativo = c.id === CAT ? " ativo" : "";
    var html = '<a class="bw-item' + ativo + '" href="' + c.href + '">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">' + c.icon + '</svg>' +
      '<span>' + c.nome + '</span></a>';
    if (c.id === CAT && SUBPAGINAS[c.id]) {
      html += SUBPAGINAS[c.id].map(function(s){
        var a = s[0] === PAGINA ? ' aria-current="page"' : "";
        var adm = (s[0] === "configadm") ? " so-admin" : "";
        return '<a class="bw-sub' + adm + (s[0] === PAGINA ? " ativo" : "") + '" href="' + (s[2] || s[0] + ".html") + '"' + a + '>' + s[1] + '</a>';
      }).join("");
    }
    return html;
  }).join("");

  /* 23/11 (pedido do dono): ESCUDO de segurança ao lado do LOGADO (topo e menu) → seguranca.html. Mesmo desenho de icons/selo-seguranca.svg. */
  function bwEscudo(id) {
    return '<svg class="bw-escudo-svg" viewBox="0 0 240 250" width="24" height="25" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 'o" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE7A1"/><stop offset=".45" stop-color="#D9AE4E"/><stop offset="1" stop-color="#F3D27C"/></linearGradient>' +
      '<linearGradient id="' + id + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2FD08A"/><stop offset=".6" stop-color="#0E8F5F"/><stop offset="1" stop-color="#064E3B"/></linearGradient></defs>' +
      '<path d="M120 12C150 30 182 38 214 40C214 120 200 190 120 248C40 190 26 120 26 40C58 38 90 30 120 12Z" fill="url(#' + id + 'o)"/>' +
      '<path d="M120 30C147 45 175 53 199 55C197 123 184 178 120 228C56 178 43 123 41 55C65 53 93 45 120 30Z" fill="url(#' + id + 'v)"/>' +
      '<path d="M78 128L109 159L165 101" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  var ESCUDO_LINK = function (id, cls) { return '<a class="bw-escudo ' + cls + '" href="seguranca.html" title="Segurança e seus dados: onde ficam, o que pode ser compartilhado e os testes" aria-label="Segurança e seus dados">' + bwEscudo(id) + '</a>'; };
  /* 11/12 (pedido do dono): SELO PRO ao lado do escudo (topo e menu), só para conta PRO → Configurações › Meu plano. Lê o plano pela
     função bw_plano_meu do banco (nada guardado no aparelho); conta FREE ou visitante não vê nada. */
  function bwProSvg(id) {
    return '<svg class="bw-pro-svg" viewBox="0 0 48 40" width="20" height="17" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#FBE7A1"/><stop offset=".5" stop-color="#D9AE4E"/><stop offset="1" stop-color="#F3D27C"/></linearGradient></defs>' +
      '<path d="M12 3h24l10 11-22 24L2 14z" fill="url(#' + id + ')"/><path d="M2 14h44M12 3l6 11 6-11 6 11 6-11M18 14l6 24 6-24" fill="none" stroke="#7A5A16" stroke-width="1.6" stroke-linejoin="round" opacity=".55"/></svg>';
  }
  var PRO_LINK = function (id, cls) { return '<a class="bw-pro-selo ' + cls + '" href="config.html#cfgPlano" hidden title="Sua conta é BW SMART · PRO" aria-label="Plano PRO">' + bwProSvg(id) + '<span>PRO</span></a>'; };
  var menu = '<aside class="bw-menu" id="bwMenu">' +
    '<div class="logo"><a href="./" aria-label="Brightway, início"><div role="img" aria-label="BRIGHTWAY" style="font-family:Michroma,sans-serif;font-size:17px;line-height:1;letter-spacing:.16em;color:#F5F1EA;white-space:nowrap;margin-right:-.16em">BRIGHTW<svg viewBox="0 0 80 72" aria-hidden="true" style="width:.8em;height:.72em;vertical-align:baseline;overflow:visible;margin-right:.16em"><defs><linearGradient id="rdM" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFB547" stop-opacity=".04"/><stop offset="1" stop-color="#FFB547" stop-opacity=".55"/></linearGradient></defs><path d="M4 72 L37 8 L43 8 L76 72 Z" fill="url(#rdM)"/><path d="M4.5 70 L37.5 8 M75.5 70 L42.5 8" stroke="#FFB547" stroke-width="8" stroke-linecap="square" fill="none"/><path d="M40 68 L40 24" stroke="#FFF4DC" stroke-width="3" stroke-dasharray="8 6"/><path d="M40 -16 L42.8 -.8 L58 2 L42.8 4.8 L40 20 L37.2 4.8 L22 2 L37.2 -.8 Z" fill="#FFF8EA"/></svg>Y</div></a></div>' +
    itens +
    /* 24/11 (dono): APP DOWNLOAD saiu do menu — os apps ficam no item DOWNLOADS */
    '<button type="button" class="bw-fb-btn" onclick="window.bwFeedback()"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg><span>ENVIAR FEEDBACK</span></button>' +
    '<a class="bw-fb-btn bw-cfg" href="config.html" title="Meus dados e modos de aparência"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg><span>CONFIGURAÇÕES</span></a>' +
    /* 11/12 (pedido do dono): MINHAS CONEXÕES no menu, para fácil acesso (convidar equipe/parceiro/cliente e ver o que compartilharam comigo) */
    '<a class="bw-fb-btn bw-manual bw-conexoes" href="conexoes.html" title="Contas ligadas à sua: equipe, parceiros e clientes — convidar e ver o que compartilharam com você"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.6 10.6l6.8-3.2M8.6 13.4l6.8 3.2"/></svg><span>MINHAS CONEXÕES</span></a>' +
    /* 24/11 (pedido do dono): página só de DOWNLOADS — cada app com o seu arquivo e para que serve */
    '<a class="bw-fb-btn bw-manual bw-downloads so-web" href="downloads.html" title="App BW para Windows, Android, iPhone e os guias em PDF"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></svg><span>DOWNLOADS</span></a>' +
    /* 25/11 (pedido do dono): aba TUTORIAIS — passo a passo com demonstração de cada ferramenta e de cada conexão */
    '<a class="bw-fb-btn bw-manual bw-tutoriais" href="tutoriais.html" title="Passo a passo com demonstração: começar, conectar as suas IAs, editores e gestão"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg><span>TUTORIAIS</span></a>' +
    /* 15/11 (pedido do dono): baixar o Guia do usuário (PDF) direto do menu */
    '<a class="bw-fb-btn bw-manual" href="docs/Brightway-Guia-do-usuario.pdf" target="_blank" rel="noopener" download="Brightway-Guia-do-usuario.pdf" title="Guia do usuário em PDF"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M12 7v6M9.5 10.5 12 13l2.5-2.5"/></svg><span>MANUAL DO USUÁRIO</span></a>' +
    /* 23/11 (pedido do dono): página dedicada à SEGURANÇA — dados, compartilhamentos permitidos e testes */
    '<a class="bw-fb-btn bw-manual bw-seguranca" href="seguranca.html" title="Onde ficam os seus dados, o que pode ser compartilhado e como a plataforma é testada"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4.5 5.3v6.1c0 4.7 3.2 8.9 7.5 10.1 4.3-1.2 7.5-5.4 7.5-10.1V5.3z"/><path d="m8.6 12.2 2.4 2.4 4.6-4.8"/></svg><span>SEGURANÇA E DADOS</span></a>' +
    /* 23/11 (pedido do dono, junto da análise de segurança): POLÍTICA DE USO sempre à vista no menu */
    '<a class="bw-fb-btn bw-manual bw-politica" href="politica.html" title="Regras de uso e como protegemos os seus dados"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/></svg><span>POLÍTICA DE USO</span></a>' +
    '<div class="sync-card">' +
      '<div class="linha"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg><span data-slot="menuSync">Sincronizado</span></div>' +
      '<div class="info">Celular e PC atualizados — automático ao abrir e ao salvar.</div>' +
      '<a href="#" class="so-web" onclick="window.bwInstalarApp();return false">Instalar no celular</a>' +
    '</div>' +
    '<div class="bw-menu-conta"><div data-slot="userBox" style="font-size:11px;color:var(--txt2)"></div>' +
      ESCUDO_LINK("bwEscM", "bw-escudo--menu") + PRO_LINK("bwProM", "bw-pro-selo--menu") +
      '<button type="button" class="bw-atualizar" onclick="window.bwAtualizar(this)" title="Atualizar a página (sincroniza e recarrega)" aria-label="Atualizar"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg><span>ATUALIZAR</span></button></div>' +
    '</aside>';

  var topo = '<div class="bw-topo">' +
    /* 16/11 (pedido do dono): só o nome da página — a trilha "Categoria / Página" repetia a mesma informação */
    '<div><div class="bw-titulo-pagina">' + (CAT === "inicio" ? "Início" : (TITULOS[PAGINA] || PAGINA)) + '</div></div>' +
    '<div class="acoes">' +
      '<button class="bw-btn bw-btn--vidro" data-slot="btnVoltar" title="Voltar" aria-label="Voltar" style="min-height:44px;padding:0 16px">‹</button>' +
      /* 30/11 (dono: "botão de privacidade, olho, como nos apps de banco"): esconde os valores em R$ da tela (fica no aparelho, ui_ocultar) */
      '<button type="button" class="bw-olho-topo" id="bwOlho" onclick="window.bwOlho()" title="Esconder os valores" aria-label="Esconder os valores" aria-pressed="false"><span class="bw-icone" style="width:40px;height:40px"><svg width="20" height="20" viewBox="0 0 24 24"><path class="ab" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle class="ab" cx="12" cy="12" r="3"/><path class="fe" d="M3 3l18 18M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.8-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg></span></button>' +
      '<button type="button" class="bw-sino" id="bwSino" onclick="window.bwAvisos()" title="Avisos" aria-label="Avisos"><span class="bw-icone" style="width:40px;height:40px"><svg width="19" height="19" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg></span><b class="bw-sino-n" id="bwSinoN" hidden></b></button>' +
      '<button type="button" class="bw-fb-topo" onclick="window.bwFeedback()" title="Enviar feedback" aria-label="Enviar feedback"><span class="bw-icone" style="width:40px;height:40px"><svg width="19" height="19" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span></button>' +
      /* 20/11 (dono): engrenagem → CONFIGURAÇÕES (meus dados + modos de aparência) */
      '<a class="bw-cfg-topo" href="config.html" title="Configurações e aparência" aria-label="Configurações"><span class="bw-icone" style="width:40px;height:40px"><svg width="19" height="19" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></span></a>' +
      /* 16/11 (pedido do dono): botão MENU ao lado do feedback — no celular abre o menu completo; no computador mostra/esconde o menu lateral */
      '<button type="button" class="bw-menu-topo" id="bwMenuBtn" onclick="window.bwMenu()" title="Menu" aria-label="Abrir o menu" aria-controls="bwMenu"><span class="bw-icone" style="width:40px;height:40px"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span></button>' +
      '<a href="login.html" title="Conta" aria-label="Conta"><span class="bw-icone" style="width:40px;height:40px"><svg width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></span></a>' +
    '</div></div>';

  /* 22/11 (dono): LANÇAMENTOS saiu da barra de baixo (o assistente já lança por lá) e entrou MARKETING */
  var abas = ["inicio", "negocio", "casa", "mkt"].map(function(id){ return CATEGORIAS.filter(function(c){ return c.id === id; })[0]; }).concat([{id:"mais", nome:"Mais", href:"#", icon:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'}])
    .map(function(c){
      var ativo = c.id === CAT ? " ativo" : "";
      return '<a href="' + c.href + '" class="' + ativo.trim() + '" data-aba="' + c.id + '" aria-label="' + c.nome + '">' +
        '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">' + c.icon + '</svg><span>' + c.nome + '</span></a>';
    }).join("");

  var body = document.body;
  var header = body.querySelector("header");
  var wrap = body.querySelector(".wrap");
  var shell = document.createElement("div");
  shell.className = "bw-shell";
  shell.innerHTML = menu;
  var conteudo = document.createElement("div");
  conteudo.className = "bw-conteudo";
  conteudo.innerHTML = topo + '<div class="bw-pagina" id="bwPagina"></div>';
  if (wrap) conteudo.querySelector("#bwPagina").appendChild(wrap);
  if (header) { header.style.display = "none"; shell.appendChild(header); }
  /* CORREÇÃO 1 (dono): o conteúdo entra DENTRO do shell antes de inserir */
  shell.appendChild(conteudo);
  body.insertBefore(shell, body.firstChild);
  /* 21/11 (dono): MODO FOCO — nas ferramentas de edição e criação somem o menu lateral, o topo e as abas de baixo;
     fica só uma setinha discreta de voltar (e ☰ para trazer os menus de volta nesta visita). Página nova de edição = entrar na lista. */
  var FOCO = ["video", "motion", "telas", "album3d", "colagem", "3d", "fotos", "criador", "reels", "personagens"];
  if (FOCO.indexOf(PAGINA) >= 0) {
    document.documentElement.classList.add("bw-foco");
    var stF = document.createElement("style");
    stF.textContent = "html.bw-foco .bw-menu:not(.bw-menu-aberto),html.bw-foco .bw-topo,html.bw-foco .bw-abas{display:none!important}" +
      "html.bw-foco .bw-pagina{max-width:none;padding:6px 14px 10px}" +
      ".bw-foco-barra{display:none}html.bw-foco .bw-foco-barra{display:flex;align-items:center;gap:8px;height:30px;padding:4px 10px 0;font:700 11px Inter,sans-serif;letter-spacing:.12em;color:#8d95a3;text-transform:uppercase}" +
      ".bw-foco-barra button{width:30px;height:28px;border-radius:9px;border:1px solid rgba(245,241,234,.14);background:transparent;color:#cfd5de;font:800 15px Inter,sans-serif;cursor:pointer;padding:0;line-height:1}" +
      ".bw-foco-barra button:hover{border-color:rgba(245,241,234,.4);color:#fff}" +
      /* 22/11 (dono, print do iPhone): ao rolar, o título passava por baixo do relógio/vidro do Safari e ficava BORRADO. A barrinha fica PRESA
         no topo com fundo liso (e o espaço do relógio por cima): o que rola some atrás dela, e o vidro do iPhone só borra a cor lisa. */
      "html.bw-foco .bw-foco-barra{position:sticky;top:0;z-index:60;background:var(--bw-noite,#0B0E14);height:calc(30px + env(safe-area-inset-top));padding:calc(env(safe-area-inset-top) + 4px) 10px 0}" +
      "@media(max-width:899px){html.bw-foco .bw-pagina{padding:4px 10px 24px}}" +
      /* 22/11 (dono): ao rolar as faixas de ferramentas para o lado, a tela inteira andava junto "como bloco" (a rolagem vazava para a página e o
         navegador puxava a página para o lado, como o "puxar para atualizar"). Página de edição fica PARADA: nada vaza, nada anda para o lado. */
      "html.bw-foco,html.bw-foco body{overscroll-behavior:none}html.bw-foco{overflow-x:hidden}html.bw-foco body{overflow-x:clip}html.bw-foco *{overscroll-behavior-x:none}";
    document.head.appendChild(stF);
    var bf = document.createElement("div"); bf.className = "bw-foco-barra";
    bf.innerHTML = '<button type="button" id="bwFocoVoltar" title="Voltar" aria-label="Voltar">‹</button><span>' + (TITULOS[PAGINA] || PAGINA) + '</span><span style="flex:1"></span><button type="button" id="bwFocoMenu" title="Mostrar os menus" aria-label="Mostrar os menus">☰</button>';
    conteudo.insertBefore(bf, conteudo.firstChild);
    bf.querySelector("#bwFocoVoltar").onclick = function () { if (history.length > 1 && document.referrer && document.referrer.indexOf(location.host) >= 0) history.back(); else location.href = "marketing.html"; };
    bf.querySelector("#bwFocoMenu").onclick = function () { document.documentElement.classList.remove("bw-foco"); window.dispatchEvent(new Event("resize")); };
  }
  /* CORREÇÃO 2 (dono): MOVE os originais para os slots (sem duplicar ids) */
  ["menuSync", "userBox", "btnVoltar"].forEach(function(id){
    var slot = shell.querySelector('[data-slot="' + id + '"]');
    var orig = document.getElementById(id);
    if (slot && orig) { slot.removeAttribute("data-slot"); slot.id = id; if (id === "userBox" && orig.innerHTML.trim()) slot.innerHTML = orig.innerHTML; orig.remove(); }
  });
  /* 14/11 (Claude): CÂMBIO reúne as ferramentas de moeda em abas (antes eram 7 itens soltos no menu) */
  var CAMBIO = [["cambio","Cotação"],["comparador","Comparador"],["serie","Série histórica"],["calc","Calculadora"],["viagem","Conversor de viagem"],["diario","Diário"],["alertas","Alertas"]];
  if (CAMBIO.some(function(c){ return c[0] === PAGINA; })) {
    var tabs = document.createElement("nav");
    tabs.className = "bw-cambio-abas"; tabs.setAttribute("aria-label", "Ferramentas de câmbio");
    tabs.innerHTML = CAMBIO.map(function(c){ return '<a href="' + c[0] + '.html"' + (c[0] === PAGINA ? ' class="ativo" aria-current="page"' : "") + '>' + c[1] + '</a>'; }).join("");
    var pg = conteudo.querySelector("#bwPagina"); pg.insertBefore(tabs, pg.firstChild);
  }
  /* 14/11 (Claude): o simulador de rendimento é uma aba do PAINEL DE INVESTIMENTOS */
  if (PAGINA === "invest") {
    var ti = document.createElement("nav");
    ti.className = "bw-cambio-abas"; ti.setAttribute("aria-label", "Investimentos");
    ti.innerHTML = '<a href="investimentos-painel.html">Painel de Investimentos</a><a href="invest.html" class="ativo" aria-current="page">Simulador de rendimento</a>';
    var pgi = conteudo.querySelector("#bwPagina"); pgi.insertBefore(ti, pgi.firstChild);
  }
  /* 18/11 (dono): a página Fluxo de caixa saiu — os lançamentos ficam em LANÇAMENTOS; CACHÊS E CUSTOS virou página própria (sem abas) */
  /* abas do celular */
  var abasEl = document.createElement("nav");
  abasEl.className = "bw-abas";
  abasEl.innerHTML = abas;
  body.appendChild(abasEl);
  var mais = abasEl.querySelector('[data-aba="mais"]');
  /* menu completo no celular (aba "Mais" e botão MENU do topo) */
  function abrirMenuMovel() {
    var m = document.querySelector("#bwMenu"); if (!m || m.classList.contains("bw-menu-aberto")) return;
    m.classList.add("bw-menu-aberto"); document.body.style.overflow = "hidden";
    var x = document.createElement("button"); x.type = "button"; x.className = "bw-menu-fechar"; x.textContent = "✕ Fechar";
    x.onclick = function(){ m.classList.remove("bw-menu-aberto"); document.body.style.overflow = ""; x.remove(); };
    m.insertBefore(x, m.firstChild); x.focus();
  }
  var celular = function(){ return window.matchMedia("(max-width: 899px)").matches; };
  /* 22/11 (dono): no app BW do PC o menu fica SEMPRE escondido; o ☰ abre como gaveta por cima e fecha ao tocar fora */
  var noApp = document.documentElement.classList.contains("bw-no-app");
  window.bwMenu = function(){
    if (celular() || noApp) { var m = document.querySelector("#bwMenu"); if (m && m.classList.contains("bw-menu-aberto")) { var f = m.querySelector(".bw-menu-fechar"); if (f) f.click(); } else abrirMenuMovel(); return; }
    var rec = document.documentElement.classList.toggle("bw-menu-recolhido");
    try { localStorage.setItem("ui_menu_recolhido", rec ? "1" : "0"); } catch (e) { }
  };
  try { if (localStorage.getItem("ui_menu_recolhido") === "1") document.documentElement.classList.add("bw-menu-recolhido"); } catch (e) { }
  if (noApp) document.addEventListener("click", function(e){ var m = document.querySelector("#bwMenu.bw-menu-aberto"); if (!m || m.contains(e.target) || (e.target.closest && e.target.closest(".bw-menu-bt,[onclick*='bwMenu']"))) return; var f = m.querySelector(".bw-menu-fechar"); if (f) f.click(); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") { var f = document.querySelector("#bwMenu .bw-menu-fechar"); if (f) f.click(); } });
  if (mais) mais.onclick = function(e){ e.preventDefault(); abrirMenuMovel(); };
  /* 14/11 (Claude): selo LOGADO também no topo (no celular o menu lateral fica escondido) */
  var ub = document.getElementById("userBox"), acoes = document.querySelector(".bw-topo .acoes");
  if (ub && acoes) {
    var selo = document.createElement("span");
    selo.className = "bw-topo-logado";
    acoes.insertBefore(selo, acoes.firstChild);
    var copiar = function(){
      var l = ub.querySelector(".bw-logado");
      selo.innerHTML = l ? '<a href="login.html" class="bw-logado" title="' + (l.getAttribute("title") || "") + '"><i></i>LOGADO</a>' : "";
    };
    copiar();
    try { new MutationObserver(copiar).observe(ub, { childList: true, subtree: true }); } catch (e) { }
  }
  /* 15/11 (Claude, pedido do dono): botão ATUALIZAR ao lado do selo LOGADO — no iPhone (app instalado) não dá para puxar a tela */
  if (acoes) {
    var at = document.createElement("button");
    at.type = "button"; at.className = "bw-atualizar bw-atualizar--topo";
    at.title = "Atualizar a página (sincroniza e recarrega)"; at.setAttribute("aria-label", "Atualizar");
    at.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg><span>ATUALIZAR</span>';
    at.onclick = function(){ window.bwAtualizar(at); };
    var sl = acoes.querySelector(".bw-topo-logado");
    acoes.insertBefore(at, sl ? sl.nextSibling : acoes.firstChild);
    var esc0 = document.createElement("span"); esc0.innerHTML = ESCUDO_LINK("bwEscT", "bw-escudo--topo");
    acoes.insertBefore(esc0.firstChild, sl ? sl.nextSibling : acoes.firstChild);
    var pro0 = document.createElement("span"); pro0.innerHTML = PRO_LINK("bwProT", "bw-pro-selo--topo");
    var escT = acoes.querySelector(".bw-escudo--topo"); acoes.insertBefore(pro0.firstChild, escT ? escT.nextSibling : acoes.firstChild);
  }
  var vb = document.getElementById("btnVoltar");
  if (vb) vb.onclick = function(){ history.back(); };
  }
  /* ATUALIZAR: envia o que estiver pendente (até 5 s) e recarrega a página com a versão mais nova */
  window.bwAtualizar = function(btn){
    document.querySelectorAll(".bw-atualizar").forEach(function(b){ b.classList.add("girando"); b.disabled = true; });
    var fim = function(){ location.reload(); };
    try {
      var S = window.BWSync;
      if (S && S.sincronizar && S.CHAVES) {
        Promise.race([S.sincronizar(S.CHAVES), new Promise(function(r){ setTimeout(r, 5000); })]).then(fim, fim);
        return;
      }
    } catch (e) { }
    fim();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* ===== FEEDBACK (15/11, Claude): qualquer conta envia Problema / Sugestão / Elogio / Dúvida; o ADM lê em Configuração.
   Grava em public.bw_feedback (RLS: cada um só o seu; ADM vê todos). Sem login → convida a entrar. */
(function () {
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]; }); }
  window.bwFeedback = function () {
    var velho = document.getElementById("bwFb"); if (velho) velho.remove();
    var pag = (location.pathname.split("/").pop() || "index.html") + location.hash;
    var d = document.createElement("div"); d.id = "bwFb"; d.className = "bw-fb-fundo";
    d.innerHTML = '<div class="bw-fb-caixa" role="dialog" aria-modal="true" aria-labelledby="bwFbT">' +
      '<button type="button" class="bw-fb-x" aria-label="Fechar">×</button>' +
      '<h3 id="bwFbT">ENVIAR FEEDBACK</h3><p class="bw-fb-sub">Conte o que achou, o que deu errado ou o que falta. Vai direto para a equipe Brightway.</p>' +
      '<div class="bw-fb-tipos">' + ["Problema", "Sugestão", "Elogio", "Dúvida"].map(function (t, i) { return '<button type="button" data-t="' + t + '"' + (i === 1 ? ' class="ativo"' : "") + '>' + t + '</button>'; }).join("") + '</div>' +
      '<textarea id="bwFbTxt" maxlength="4000" placeholder="Ex.: na página de Eventos, ao tocar em salvar, nada acontece…"></textarea>' +
      '<div class="bw-fb-pag">Página: <b>' + esc(pag) + '</b></div>' +
      '<div class="bw-fb-acoes"><button type="button" class="bw-btn bw-btn--primario" id="bwFbEnviar">ENVIAR</button><span id="bwFbMsg"></span></div></div>';
    document.body.appendChild(d);
    var tipo = "Sugestão";
    function fechar() { d.remove(); document.removeEventListener("keydown", tecla); }
    function tecla(e) { if (e.key === "Escape") fechar(); }
    document.addEventListener("keydown", tecla);
    d.addEventListener("click", function (e) { if (e.target === d) fechar(); });
    d.querySelector(".bw-fb-x").onclick = fechar;
    [].forEach.call(d.querySelectorAll(".bw-fb-tipos button"), function (b) {
      b.onclick = function () { tipo = b.dataset.t; [].forEach.call(d.querySelectorAll(".bw-fb-tipos button"), function (x) { x.classList.toggle("ativo", x === b); }); };
    });
    setTimeout(function () { var t = document.getElementById("bwFbTxt"); if (t) t.focus(); }, 50);
    document.getElementById("bwFbEnviar").onclick = async function () {
      var msg = document.getElementById("bwFbMsg"), txt = document.getElementById("bwFbTxt").value.trim(), bt = this;
      if (txt.length < 3) { msg.textContent = "Escreva um pouco mais."; return; }
      var c = null, s = null;
      try { c = window.BWSync && BWSync.cliente(); s = c ? (await c.auth.getSession()).data.session : null; } catch (e) { }
      if (!c || !s) { msg.innerHTML = 'Entre na sua conta para enviar — <a href="login.html" style="color:#FFB547">entrar</a>.'; return; }
      bt.disabled = true; msg.textContent = "Enviando…";
      var ua = navigator.userAgent, ap = (/Android/i.test(ua) ? "Android" : /iPhone|iPad/i.test(ua) ? "iPhone/iPad" : /Windows/i.test(ua) ? "Windows" : /Mac/i.test(ua) ? "Mac" : "Outro") +
        (window.matchMedia && matchMedia("(display-mode: standalone)").matches ? " · app instalado" : " · navegador") + " · " + innerWidth + "px";
      var r = await c.from("bw_feedback").insert({ dono: s.user.id, tipo: tipo, texto: txt, pagina: pag, aparelho: ap });
      if (r.error) { bt.disabled = false; msg.textContent = /limite/.test(r.error.message) ? "Limite de envios de hoje atingido. Obrigado!" : "Não deu para enviar agora. Tente de novo."; return; }
      d.querySelector(".bw-fb-caixa").innerHTML = '<h3>OBRIGADO!</h3><p class="bw-fb-sub">Recebemos o seu feedback. Ele ajuda a deixar a Brightway melhor para todo mundo.</p><div class="bw-fb-acoes"><button type="button" class="bw-btn bw-btn--primario" id="bwFbOk">FECHAR</button></div>';
      document.getElementById("bwFbOk").onclick = fechar;
    };
  };
})();


/* ===== AVISOS (15/11, Claude): sino no topo com luz pulsando quando há
   - CONTAS a pagar vencidas ou que vencem em até 3 dias (Contas a pagar: casa_contas; fixos do negócio no Fluxo: fixo_*)
   - EVENTOS de hoje até 7 dias (com montagem), e o botão LEMBRAR EQUIPE: WhatsApp de cada pessoa, e-mail para todos,
     texto para o grupo — com data, local e link de CONFIRMAR PRESENÇA (registrado na conta antes de sair).
   Tudo grátis e no aparelho: lê os dados já sincronizados; nada é enviado sem a pessoa tocar. Aviso do aparelho (Notification)
   opcional, 1x por dia ao abrir o app. */
(function () {
  var DIA = 86400000;
  function ler(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]; }); }
  function hoje0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function dias(iso) { if (!/^\d{4}-\d\d-\d\d/.test(iso || "")) return null; var d = new Date(iso.slice(0, 10) + "T00:00"); return Math.round((d - hoje0()) / DIA); }
  function dataBR(iso) { if (!iso) return "—"; var d = new Date(iso.slice(0, 10) + "T12:00"); return d.toLocaleDateString("pt-BR", {weekday: "short", day: "2-digit", month: "2-digit"}).replace(".", ""); }
  function quando(n) { return n < 0 ? "venceu há " + (-n) + (n === -1 ? " dia" : " dias") : n === 0 ? "vence HOJE" : n === 1 ? "vence amanhã" : "vence em " + n + " dias"; }
  function quandoEv(n) { return n === 0 ? "HOJE" : n === 1 ? "amanhã" : "em " + n + " dias"; }
  function moeda(v) { var n = parseFloat(String(v || "").replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return isFinite(n) && n ? n.toLocaleString("pt-BR", {style: "currency", currency: "BRL"}) : ""; }
  function telWa(t) { var d = String(t || "").replace(/\D/g, ""); if (!d) return ""; return (d.length >= 12 && d.indexOf("55") === 0) ? d : "55" + d; }

  function coletar() {
    var contas = [], FEITOS = {};   /* 16/11: o que foi concluído na AGENDA não aparece mais como aviso */
    ler("agenda_feitos").forEach(function (f) { if (f && f.id) FEITOS[f.id] = 1; });
    ler("casa_contas").forEach(function (c) {
      if (String(c.c3 || "").toLowerCase() === "sim") return;
      var n = dias(c.c2); if (n === null || n > 3 || n < -60) return;
      contas.push({ nome: c.c0 || "Conta", valor: c.c1, venc: c.c2, n: n, onde: "contas.html" });
    });
    ler("neg_fluxo").forEach(function (f) {
      if (!/^fixo_/.test(String(f.id)) || f.c1 !== "Saída" || FEITOS["fx|" + f.id]) return;
      var n = dias(f.c0); if (n === null || n < 0 || n > 3) return;
      contas.push({ nome: String(f.c3 || "Custo fixo").replace(/ \(fixo\)$/, "") + " (negócio)", valor: f.c2, venc: f.c0, n: n, onde: "lancamentos.html?a=pj#lcFixos" });
    });
    contas.sort(function (a, b) { return a.n - b.n; });
    var vistos = {}, eventos = [];
    ler("neg_eventos").concat(ler("neg_equipe_eventos")).forEach(function (e) {
      if (!e || vistos[e.id]) return; vistos[e.id] = 1;
      if (/cancel/i.test(e.status || "")) return;
      var n = FEITOS["ev|" + e.id + "|dia"] ? null : dias(e.data); if (n !== null && n < 0 && e.dataFim && dias(e.dataFim) >= 0) n = 0;   /* evento de vários dias em andamento conta como "hoje" */
      var nm = FEITOS["ev|" + e.id + "|mont"] ? null : dias(e.montagem);
      var prox = [n, nm].filter(function (x) { return x !== null && x >= 0 && x <= 7; });
      if (!prox.length) return;
      eventos.push({ ev: e, n: n, nm: nm, min: Math.min.apply(null, prox) });
    });
    eventos.sort(function (a, b) { return a.min - b.min; });
    /* 15/11: CRM — retornos de clientes atrasados ou para hoje (mkt_leads, etapas em aberto) */
    var clientes = [];
    ler("mkt_leads").forEach(function (l) {
      if (!l || ["novo", "conversa", "proposta", "negociacao"].indexOf(l.etapa) < 0 || !l.prox || !l.prox.data || l.prox.feito) return;
      var n = dias(l.prox.data); if (n === null || n > 0 || n < -60) return;
      clientes.push({ id: l.id, nome: l.nome && l.empresa ? l.nome + " · " + l.empresa : (l.nome || l.empresa || "Contato"), oque: l.prox.oque || "Retornar contato", n: n });
    });
    clientes.sort(function (a, b) { return a.n - b.n; });
    return { contas: contas, eventos: eventos, clientes: clientes };
  }

  function atualizarSino() {
    var s = document.getElementById("bwSino"), b = document.getElementById("bwSinoN"); if (!s || !b) return;
    var a = coletar(), urg = a.contas.filter(function (c) { return c.n <= 1; }).length + a.eventos.filter(function (e) { return e.min <= 1; }).length + a.clientes.filter(function (c) { return c.n < 0; }).length;
    var cxN = window.BWConexoes ? BWConexoes.novos() : 0, muN = window.BWMural ? BWMural.novos() : 0;
    var tot = a.contas.length + a.eventos.length + a.clientes.length + cxN + muN;
    b.hidden = !tot; b.textContent = tot > 9 ? "9+" : String(tot);
    s.classList.toggle("tem", !!tot); s.classList.toggle("urgente", !!urg);
    s.title = tot ? tot + " aviso(s): contas a vencer e eventos próximos" : "Avisos — nada para os próximos dias";
    if (tot && a.clientes.length) s.title = tot + " aviso(s): contas, eventos e retornos de clientes";
    notificarDoAparelho(a);
  }

  function notificarDoAparelho(a) {
    try {
      if (!("Notification" in window) || Notification.permission !== "granted" || localStorage.getItem("ui_avisos_notif") !== "1") return;
      var d0 = new Date(), hj = d0.getFullYear() + "-" + String(d0.getMonth() + 1).padStart(2, "0") + "-" + String(d0.getDate()).padStart(2, "0"); if (localStorage.getItem("ui_avisos_ultimo") === hj) return;   /* data LOCAL (pente fino 29) */
      var linhas = a.contas.slice(0, 3).map(function (c) { return "💳 " + c.nome + " — " + quando(c.n); })
        .concat(a.eventos.slice(0, 3).map(function (e) { return "🎬 " + (e.ev.nome || "Evento") + " — " + quandoEv(e.min); }))
        .concat(a.clientes.slice(0, 3).map(function (c) { return "📞 Retornar " + c.nome + (c.n < 0 ? " (atrasado)" : " (hoje)"); }));
      if (!linhas.length) return;
      localStorage.setItem("ui_avisos_ultimo", hj);
      var t = "Brightway — " + linhas.length + " aviso(s)", o = { body: linhas.join("\n"), icon: "icons/app-192.png", tag: "bw-avisos" };
      if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function (r) { r.showNotification(t, o); }).catch(function () { new Notification(t, o); });
      else new Notification(t, o);
    } catch (e) { }
  }

  function membrosDe(e) {
    var eq = ler("neg_equipe_equipes").filter(function (q) { return String(q.id) === String(e.equipeId); })[0];
    var cs = ler("neg_equipe_colaboradores");
    return ((eq && eq.membros) || []).map(function (mid) { return cs.filter(function (c) { return String(c.id) === String(mid); })[0]; }).filter(Boolean);
  }

  async function lembrarEquipe(id, alvo) {
    var e = coletar().eventos.map(function (x) { return x.ev; }).filter(function (x) { return String(x.id) === String(id); })[0];
    if (!e || !alvo) return;
    alvo.innerHTML = '<div class="bw-av-sub">Preparando o lembrete…</div>';
    var link = "";
    try { if (window.BWSync && await BWSync.registrarAgora({ eventos: [String(e.id)] }))
      link = location.origin + location.pathname.replace(/[^/]*$/, "") + "cadastro.html?ev=" + encodeURIComponent(e.id) + "&nome=" + encodeURIComponent(e.nome || ""); } catch (x) { }
    var resp = {};
    try { var c = window.BWSync && BWSync.cliente(); if (c) { var r = await c.from("equipe_presenca").select("email,colaborador,resposta").eq("evento_id", String(e.id));
      (r.data || []).forEach(function (p) { resp[(p.email || p.colaborador || "").toLowerCase()] = p.resposta; }); } } catch (x) { }
    var ms = membrosDe(e);
    var msg = "Olá! Lembrete do evento *" + (e.nome || "") + "*\n📅 " + dataBR(e.data) + (e.montagem && e.montagem !== e.data ? "\n🔧 Montagem: " + dataBR(e.montagem) : "") +
      "\n📍 " + (e.local || "local a confirmar") + (link ? "\n\nConfirme sua presença aqui: " + link : "\n\nConfirme sua presença respondendo esta mensagem.") + "\n\nObrigado! — BW";
    var lista = ms.length ? ms.map(function (m) {
      var st = resp[(m.email || "").toLowerCase()] || resp[(m.nome || "").toLowerCase()];
      var selo = st === "sim" ? '<span class="bw-av-ok">✓ confirmou</span>' : st === "nao" ? '<span class="bw-av-no">✗ não vai</span>' : '<span class="bw-av-pend">aguardando</span>';
      var wa = telWa(m.tel);
      return '<div class="bw-av-membro"><span>' + esc(m.nome) + " " + selo + "</span>" +
        (wa ? '<a class="bw-av-bt" target="_blank" rel="noopener" href="https://wa.me/' + wa + "?text=" + encodeURIComponent(msg.replace("Olá!", "Olá, " + String(m.nome || "").split(" ")[0] + "!")) + '">WHATSAPP</a>' : '<span class="bw-av-sub">sem telefone</span>') + "</div>";
    }).join("") : '<div class="bw-av-sub">Nenhuma equipe ligada a este evento. Escolha a equipe em Eventos para lembrar cada pessoa — ou use o texto para o grupo.</div>';
    var emails = ms.map(function (m) { return m.email; }).filter(Boolean);
    alvo.innerHTML = lista + '<div class="bw-av-acoes">' +
      (emails.length ? '<a class="bw-av-bt" href="mailto:?bcc=' + encodeURIComponent(emails.join(",")) + "&subject=" + encodeURIComponent("Lembrete — " + (e.nome || "evento") + " " + dataBR(e.data)) + "&body=" + encodeURIComponent(msg.replace(/\*/g, "")) + '">E-MAIL PARA TODOS</a>' : "") +
      '<a class="bw-av-bt" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">MANDAR NO GRUPO</a></div>' +
      (link ? "" : '<div class="bw-av-sub">⚠ Sem internet/login agora: a mensagem saiu sem o link de confirmação.</div>');
  }

  window.bwAvisos = function () {
    var velho = document.getElementById("bwAv"); if (velho) { velho.remove(); return; }
    var a = coletar();
    var d = document.createElement("div"); d.id = "bwAv"; d.className = "bw-fb-fundo";
    var notifOk = "Notification" in window, ligado = notifOk && Notification.permission === "granted" && localStorage.getItem("ui_avisos_notif") === "1";
    var IC = {
      conta: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>',
      evento: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
      cliente: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1.3-3.6 4.2-5.4 7.5-5.4s6.2 1.8 7.5 5.4"/></svg>',
      auto: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
      ok: '<svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9"/></svg>'
    };
    function selo(n, ev) {
      if (n === null || n === undefined) return "";
      var cls = n < 0 ? "dn" : n === 0 ? "hj" : n <= (ev ? 2 : 1) ? "am" : "az";
      var t = n < 0 ? "ATRASADA " + (-n) + "D" : n === 0 ? "HOJE" : n === 1 ? "AMANHÃ" : "EM " + n + " DIAS";
      return '<i class="bw-av-selo ' + cls + '">' + t + "</i>";
    }
    function secao(tipo, tit, qtd) {
      return '<div class="bw-av-tit ' + tipo + '"><span class="bw-av-ic">' + IC[tipo] + "</span>" + tit + (qtd ? '<b class="bw-av-qt">' + qtd + "</b>" : "") + "</div>";
    }
    function vazio(t) { return '<div class="bw-av-vazio"><span>' + IC.ok + "</span>" + t + "</div>"; }
    var atras = a.contas.filter(function (c) { return c.n < 0; }).length + a.clientes.filter(function (c) { return c.n < 0; }).length;
    var hoje = a.contas.filter(function (c) { return c.n === 0; }).length + a.eventos.filter(function (x) { return x.n === 0; }).length + a.clientes.filter(function (c) { return c.n >= 0; }).length;
    var hj = new Date(), dHoje = hj.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }); dHoje = dHoje.charAt(0).toUpperCase() + dHoje.slice(1);
    var cxN = window.BWConexoes ? BWConexoes.novos() : 0, muN = window.BWMural ? BWMural.novos() : 0;
    var total = a.contas.length + a.eventos.length + a.clientes.length + cxN + muN;
    d.innerHTML = '<div class="bw-fb-caixa bw-av" role="dialog" aria-modal="true" aria-labelledby="bwAvT"><button type="button" class="bw-fb-x" aria-label="Fechar">×</button>' +
      '<div class="bw-av-cab"><span class="bw-av-sino">' + IC.auto + '</span><div><h3 id="bwAvT">AVISOS</h3><small>' + esc(dHoje) + "</small></div></div>" +
      '<div class="bw-av-resumo">' +
        '<div class="r dn"><b>' + atras + "</b><span>atrasados</span></div>" +
        '<div class="r hj"><b>' + hoje + "</b><span>para hoje</span></div>" +
        '<div class="r az"><b>' + a.eventos.length + "</b><span>eventos 7 dias</span></div>" +
        '<div class="r ok"><b>' + total + "</b><span>no total</span></div>" +
      "</div>" +
      '<div class="bw-av-corpo">' +
      secao("conta", "CONTAS A VENCER", a.contas.length) +
      (a.contas.length ? a.contas.map(function (c) {
        return '<a class="bw-av-item ' + (c.n < 0 ? "atraso" : c.n <= 1 ? "urg" : "") + '" href="' + c.onde + '"><span class="bw-av-tile conta">' + IC.conta + '</span><span class="bw-av-txt"><b>' + esc(c.nome) + "</b><small>" + esc(dataBR(c.venc)) + " · " + quando(c.n) + "</small></span><span class=\"bw-av-dir\"><em>" + esc(moeda(c.valor)) + "</em>" + selo(c.n) + "</span></a>";
      }).join("") : vazio("Nenhuma conta vencida ou vencendo nos próximos 3 dias.")) +
      secao("evento", "EVENTOS NOS PRÓXIMOS 7 DIAS", a.eventos.length) +
      (a.eventos.length ? a.eventos.map(function (x) {
        var e = x.ev;
        return '<div class="bw-av-ev ' + (x.min <= 1 ? "urg" : "") + '"><div class="bw-av-evtop"><span class="bw-av-tile evento">' + IC.evento + '</span><a href="eventos.html?ev=' + encodeURIComponent(e.id) + '"><b>' + esc(e.nome || "Evento") + "</b><small>" +
          esc(dataBR(e.data)) + (e.montagem && e.montagem !== e.data ? " · montagem " + esc(dataBR(e.montagem)) : "") + " · " + esc(e.local || "local a definir") + "</small></a>" + selo(x.n, true) +
          '</div><div class="bw-av-acoes"><button type="button" class="bw-av-bt" data-lembrar="' + esc(e.id) + '">LEMBRAR EQUIPE</button></div><div class="bw-av-equipe" id="bwAvEq_' + esc(e.id) + '"></div></div>';
      }).join("") : vazio("Nenhum evento nos próximos 7 dias.")) +
      (a.clientes.length ? secao("cliente", "RETORNOS DE CLIENTES", a.clientes.length) + a.clientes.map(function (c) {
        return '<a class="bw-av-item ' + (c.n < 0 ? "atraso" : "urg") + '" href="captacao.html?lead=' + encodeURIComponent(c.id) + '"><span class="bw-av-tile cliente">' + IC.cliente + '</span><span class="bw-av-txt"><b>' + esc(c.nome) + "</b><small>" + esc(c.oque) + "</small></span><span class=\"bw-av-dir\">" + selo(c.n < 0 ? c.n : 0) + "</span></a>";
      }).join("") : "") +
      (muN ? secao("cliente", "POSTS DAS CONEXÕES", muN) + '<a class="bw-av-item urg" href="conexoes.html#mural"><span class="bw-av-tile cliente">' + IC.cliente + '</span><span class="bw-av-txt"><b>' + muN + (muN === 1 ? " post para apoiar" : " posts para apoiar") + '</b><small>Abra o mural, curta e comente com a sua mão</small></span><span class="bw-av-dir">›</span></a>' : "") +
      (cxN ? secao("evento", "CONEXÕES", cxN) + '<div id="bwAvCx">' + BWConexoes.sinoHtml(esc) + "</div>" : "") +
      secao("auto", "AVISOS AUTOMÁTICOS (GRÁTIS)") +
      '<div class="bw-av-auto">' +
      (notifOk ? '<label class="bw-av-notif"><input type="checkbox" id="bwAvNotif"' + (ligado ? " checked" : "") + '><span class="bw-av-chave"></span><span>Avisar no aparelho <small>1 vez por dia, ao abrir o app</small></span></label>' : "") +
      '<label class="bw-av-notif"><input type="checkbox" id="bwAvMail" disabled><span class="bw-av-chave"></span><span>Resumo por e-mail <small>todo dia às 7h: contas e eventos</small></span></label>' +
      '<label class="bw-av-notif"><input type="checkbox" id="bwAvEquipe" disabled><span class="bw-av-chave"></span><span>Lembrar a equipe por e-mail <small>na véspera do evento, para quem tem e-mail</small></span></label>' +
      '<div class="bw-av-acoes"><button type="button" class="bw-av-bt" id="bwAvTeste">MANDAR TESTE PARA MEU E-MAIL</button></div><div class="bw-av-sub" id="bwAvMsg"></div>' +
      "</div></div></div>";
    document.body.appendChild(d);
    function fechar() { d.remove(); document.removeEventListener("keydown", tecla); }
    function tecla(ev) { if (ev.key === "Escape") fechar(); }
    document.addEventListener("keydown", tecla);
    d.addEventListener("click", function (ev) { if (ev.target === d) fechar(); });
    d.querySelector(".bw-fb-x").onclick = fechar;
    (function ligaCx() { var bx = d.querySelector("#bwAvCx"); if (!bx || !window.BWConexoes) return;
      BWConexoes.sinoLigar(bx, function () { if (!BWConexoes.novos()) { var t = bx.previousElementSibling; if (t) t.remove(); bx.remove(); } else { bx.innerHTML = BWConexoes.sinoHtml(esc); ligaCx(); } atualizarSino(); }); })();
    [].forEach.call(d.querySelectorAll("[data-lembrar]"), function (b) {
      b.onclick = function () { var al = document.getElementById("bwAvEq_" + b.dataset.lembrar); if (al && al.innerHTML) { al.innerHTML = ""; return; } lembrarEquipe(b.dataset.lembrar, al); };
    });
    /* e-mail automático (Edge Function bw-avisos + preferência em public.bw_avisos_pref) */
    (async function () {
      var msg = document.getElementById("bwAvMsg"), cm = document.getElementById("bwAvMail"), ce = document.getElementById("bwAvEquipe"), bt = document.getElementById("bwAvTeste");
      var c = null, s = null;
      try { c = window.BWSync && BWSync.cliente(); s = c ? (await c.auth.getSession()).data.session : null; } catch (x) { }
      if (!c || !s) { if (msg) msg.innerHTML = 'Entre na sua conta para ligar os e-mails — <a href="login.html" style="color:#FFB547">entrar</a>.'; if (bt) bt.disabled = true; return; }
      var r = await c.from("bw_avisos_pref").select("email_diario,equipe_vespera").eq("dono", s.user.id).maybeSingle();
      cm.checked = !!(r.data && r.data.email_diario); ce.checked = !!(r.data && r.data.equipe_vespera); cm.disabled = ce.disabled = false;
      async function gravar() {
        cm.disabled = ce.disabled = true; msg.textContent = "Salvando…";
        var g = await c.from("bw_avisos_pref").upsert({ dono: s.user.id, email_diario: cm.checked, equipe_vespera: ce.checked, atualizado: new Date().toISOString() });
        cm.disabled = ce.disabled = false;
        msg.textContent = g.error ? "Não deu para salvar agora. Tente de novo." : (cm.checked || ce.checked ? "✓ Ligado. O primeiro envio é amanhã às 7h." : "✓ E-mails automáticos desligados.");
      }
      cm.onchange = gravar; ce.onchange = gravar;
      bt.onclick = async function () {
        bt.disabled = true; msg.textContent = "Enviando o teste…";
        try {
          var resp = await fetch("https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-avisos", { method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + s.access_token }, body: JSON.stringify({ modo: "teste" }) });
          var j = await resp.json(), r0 = (j.relatorio || [])[0] || {};
          msg.textContent = r0.erro ? "Não deu para enviar: " + r0.erro : r0.resumo ? "✓ Teste enviado — confira sua caixa de entrada (e o spam). " + (r0.equipe ? "Equipe: " + r0.equipe + "." : "") : (j.erro || "Não deu para enviar agora.");
        } catch (x) { msg.textContent = "Sem conexão. Tente de novo."; }
        bt.disabled = false;
      };
    })();
    var cb = document.getElementById("bwAvNotif");
    if (cb) cb.onchange = async function () {
      if (cb.checked) {
        var p = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
        if (p !== "granted") { cb.checked = false; alert("O aparelho não liberou as notificações. Dá para liberar nas configurações do navegador."); return; }
        localStorage.setItem("ui_avisos_notif", "1"); localStorage.removeItem("ui_avisos_ultimo"); atualizarSino();
      } else localStorage.removeItem("ui_avisos_notif");
    };
  };

  function iniciar() { atualizarSino(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(iniciar, 300); }); else setTimeout(iniciar, 300);
  window.addEventListener("bw-sync-recebido", atualizarSino);
  window.addEventListener("bw-conexoes", atualizarSino);
  window.addEventListener("bw-mural", atualizarSino);
  window.addEventListener("storage", function (e) { if (e.key && /casa_contas|neg_eventos|neg_fluxo|mkt_leads|agenda_feitos/.test(e.key)) atualizarSino(); });
  window.bwAtualizarAvisos = atualizarSino;
})();

/* ===== CONCLUIR (16/11, pedido do dono): a mesma animação da AGENDA (confete + verde) em TODO botão que muda a condição
   de algo na plataforma — evento Finalizado, Marcar recebido, cachê PAGO, conta paga, orçamento APROVADO…
   Como funciona: um ouvinte único (fase de captura, antes do botão redesenhar a lista) reconhece o botão, guarda o lugar do toque,
   e depois do redesenho acende em verde o cartão/linha marcado com data-bw-card="ID". Voltar atrás (não pago, agendar, desfazer)
   = só um aviso discreto, sem confete. Botões novos: data-bw-status="ok|volta" + data-bw-msg="texto" + data-bw-id="ID". ===== */
(function () {
  var CORES = ["#FFB547", "#3FD0E0", "#5FE0A0", "#FFF8EA", "#C59BFF"];
  var calmo = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };
  function confete(x, y) {
    if (calmo()) return;
    for (var i = 0; i < 18; i++) {
      var p = document.createElement("i"); p.className = "ag-confete";
      p.style.left = x + "px"; p.style.top = y + "px"; p.style.background = CORES[i % CORES.length];
      var ang = Math.random() * Math.PI * 2, dist = 50 + Math.random() * 90;
      p.style.setProperty("--x", Math.cos(ang) * dist + "px"); p.style.setProperty("--y", (Math.sin(ang) * dist - 40) + "px");
      document.body.appendChild(p); (function (q) { setTimeout(function () { q.remove(); }, 950); })(p);
    }
  }
  function aviso(t, volta) { if (window.BWAviso) BWAviso(t, volta ? "erro" : "ok"); }   /* 23/11: o texto usa o aviso único; o confete e o cartão verde continuam */
  function acender(id, x, y, volta) {
    var cls = volta ? "bw-vira-volta" : "bw-vira-verde";
    /* espera o redesenho da lista (síncrono, mas algumas telas redesenham no próximo quadro) */
    setTimeout(function () {
      var alvo = null;
      if (id) { try { alvo = document.querySelector('[data-bw-card="' + String(id).replace(/["\\]/g, "") + '"]'); } catch (e) { } }
      if (!alvo && x != null) { var em = document.elementFromPoint(x, y); alvo = em && em.closest(".card,.bw-card,tr,.row,.pr-card,.ag-item"); }
      if (!alvo) return;
      alvo.classList.remove("bw-vira-verde", "bw-vira-volta"); void alvo.offsetWidth; alvo.classList.add(cls);
      setTimeout(function () { alvo.classList.remove(cls); }, 1500);
      var rb = alvo.getBoundingClientRect();
      if (!volta && (rb.bottom < 0 || rb.top > innerHeight)) {   /* mudou de aba (ex.: foi para REALIZADOS): mostra onde está */
        try { alvo.scrollIntoView({ block: "center", behavior: calmo() ? "auto" : "smooth" }); } catch (e) { }
      }
    }, 60);
  }
  /* reconhece o botão e diz o que aconteceu: [ok?, mensagem, id] — null = não é botão de condição */
  function ler(b) {
    var t = (b.textContent || "").replace(/\s+/g, " ").trim().toLowerCase(), d = b.dataset || {}, oc = b.getAttribute("onclick") || "";
    if (b.closest(".ag")) return null;                                   /* a AGENDA já faz a dela */
    if (d.bwStatus) return [d.bwStatus !== "volta", d.bwMsg || (d.bwStatus !== "volta" ? "✓ Feito!" : "Desfeito"), d.bwId];
    if (d.fin) return [true, "✓ Evento finalizado! Foi para EVENTOS REALIZADOS.", d.fin];
    if (d.agd) return [false, "Evento voltou para a AGENDA DE EVENTOS", d.agd];
    if (d.pago) return /não pago|nao pago/.test(t) ? [false, "Marcado como NÃO RECEBIDO", d.pago] : [true, "✓ Recebido!", d.pago];
    if (d.pg) return /^pago/.test(t) ? [false, "Cachê voltou para NÃO PAGO", d.pg] : [true, "✓ Cachê pago!", d.pg];
    if (/__togglePago\(/.test(oc)) { var m = oc.match(/__togglePago\('([^']*)'/); return /marcar pago/.test(t) ? [true, "✓ Conta paga!", m && m[1]] : [false, "Conta voltou para NÃO PAGA", m && m[1]]; }
    if ((d.a === "st" || d.a === "stEd") && d.v) {
      if (d.v === "aprovado") return [true, "✓ Orçamento APROVADO!", d.id];
      if (d.v === "enviado") return /reabrir/.test(t) ? [false, "Orçamento reaberto", d.id] : [true, "✓ Marcado como ENVIADO", d.id];
      if (d.v === "recusado") return [false, "Orçamento marcado como RECUSADO", d.id];
    }
    return null;
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest("button,a,[role=button]"); if (!b) return;
    var r = ler(b); if (!r) return;
    var x = ev.clientX, y = ev.clientY;
    if (!x && !y) { var bb = b.getBoundingClientRect(); x = bb.left + bb.width / 2; y = bb.top + bb.height / 2; }
    /* o clique do botão roda depois desta captura; o efeito vem logo em seguida, quando já se sabe que deu certo */
    setTimeout(function () {
      if (r[0]) confete(x, y);
      aviso(r[1], !r[0]); acender(r[2], x, y, !r[0]);
    }, 0);
  }, true);
  window.BWConcluir = {
    /* para fluxos com janela (ex.: FECHAR NEGÓCIO no CRM): BWConcluir.festa(elemento, "mensagem") */
    festa: function (el, msg) {
      var bb = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
      confete(bb.left + bb.width / 2, bb.top + Math.min(bb.height, 120) / 2); if (msg) aviso(msg);
    },
    aviso: aviso, acender: acender
  };
})();

/* ===== COMANDOS (08/12, estudo ArtCraft): UMA lista de comandos por página. Cada ferramenta registra o que sabe fazer
   ({id, nome, frases:[...], fn}) e o assistente (texto ou voz) executa pelo nome — a mesma função do botão, com o mesmo desfazer.
   Só AÇÃO DE TELA entra aqui (tocar, dividir, abrir janela…): nada que grave na conta, envie ou apague sem volta. ===== */
(function () {
  if (window.BWComandos) return;
  var L = [];
  function nz(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function registrar(lista) { (lista || []).forEach(function (c) { if (!c || !c.id || typeof c.fn !== "function") return; L = L.filter(function (x) { return x.id !== c.id; }); c._f = (c.frases || []).concat([c.nome]).map(nz).filter(Boolean); L.push(c); }); }
  function achar(frase) { var t = nz(frase); if (!t || !L.length || t.split(" ").length > 9) return null; var melhor = null, tam = 0;
    if (/^(comandos|quais comandos|o que da para fazer aqui|o que voce faz aqui|ajuda aqui)$/.test(t)) return {id: "__lista"};
    L.forEach(function (c) { c._f.forEach(function (f) { if (f.length <= tam) return; if (t === f || (" " + t + " ").indexOf(" " + f + " ") >= 0) { melhor = c; tam = f.length; } }); });
    return melhor && tam >= Math.min(6, nz(melhor.nome).length) ? melhor : null; }
  function executar(id, arg) { if (id === "__lista") return {ok: 1, nome: "Comandos", msg: "Aqui eu faço: " + L.map(function (c) { return c.nome; }).join(", ") + "."};
    var c = L.filter(function (x) { return x.id === id; })[0]; if (!c) return {erro: "comando desconhecido"};
    try { var r = c.fn(arg); return {ok: 1, nome: c.nome, msg: typeof r === "string" ? r : ""}; } catch (e) { return {erro: (e && e.message) || "não deu"}; } }
  window.BWComandos = {registrar: registrar, achar: achar, executar: executar, listar: function () { return L.map(function (c) { return {id: c.id, nome: c.nome, grupo: c.grupo || ""}; }); }};
  if (window.__bwCmds) registrar(window.__bwCmds);
})();

/* ===== BW HUB PRO (29/11): catálogo de apps instalados — esconde do menu/galerias o que não está instalado ===== */
(function () {
  if (window.BWApps || document.querySelector('script[src*="bw-apps.js"]')) return;
  var s = document.createElement("script"); s.src = "assets/bw-apps.js?v=13"; document.head.appendChild(s);
})();

/* ===== CONEXÕES (10/12): publica os cartões dos eventos e guarda no aparelho o que chegou (agenda, sino) ===== */
(function () {
  function ir() {   /* só depois da página inteira lida: o bw-sync.js costuma vir DEPOIS do layout.js */
    if (window.BWConexoes || document.querySelector('script[src*="bw-conexoes.js"]') || !document.querySelector('script[src*="bw-sync.js"]')) return;
    var s = document.createElement("script"); s.src = "assets/bw-conexoes.js?v=9"; document.head.appendChild(s);
    if (!window.BWMural && !document.querySelector('script[src*="bw-mural.js"]')) { var mu = document.createElement("script"); mu.src = "assets/bw-mural.js?v=1"; document.head.appendChild(mu); }
    if (!document.querySelector('script[src*="bw-conexoes-lancar.js"]')) { var l = document.createElement("script"); l.src = "assets/bw-conexoes-lancar.js?v=4"; document.head.appendChild(l); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ir); else ir();
})();

/* ===== AGENTE (16/11): o robô fica em todas as páginas — carregado aqui para não precisar mexer em cada página ===== */
(function () {
  if (window.BWLanca || document.querySelector('script[src*="bw-agente.js"]')) return;
  var s = document.createElement("script"); s.src = "assets/bw-agente.js?v=35"; s.defer = true; document.head.appendChild(s);
})();

/* 18/11: SETAS de abrir/fechar seções (data-seta). Fechada por padrão com data-seta-padrao="fechada"; a escolha fica em ui_dobras. */
(function () {
  function ler() { try { return JSON.parse(localStorage.getItem("ui_dobras") || "{}") || {}; } catch (e) { return {}; } }
  function aplicar(raiz) { var est = ler(); (raiz || document).querySelectorAll("[data-seta]:not(.colap-seta)").forEach(function (t) { var k = t.getAttribute("data-seta"), f = est[k] === 0 || (est[k] !== 1 && t.getAttribute("data-seta-padrao") === "fechada");
    if (t.getAttribute("data-seta-forcar") === "aberta") f = false; t.classList.toggle("fechada", f); t.setAttribute("role", "button"); t.setAttribute("tabindex", "0"); t.setAttribute("aria-expanded", String(!f)); }); }
  function alternar(t) { var f = !t.classList.contains("fechada"), est = ler(); est[t.getAttribute("data-seta")] = f ? 0 : 1; try { localStorage.setItem("ui_dobras", JSON.stringify(est)); } catch (e) {} t.classList.toggle("fechada", f); t.setAttribute("aria-expanded", String(!f)); }
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-seta]:not(.colap-seta)"); if (t && !e.target.closest("button,a,input,select,textarea")) alternar(t); });
  document.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[data-seta]:not(.colap-seta)")) { e.preventDefault(); alternar(e.target); } });
  var t0 = 0; try { new MutationObserver(function () { clearTimeout(t0); t0 = setTimeout(function () { aplicar(document); }, 30); }).observe(document.documentElement, {childList: true, subtree: true}); } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { aplicar(document); }); else aplicar(document);
  /* 22/11 (dono: "setas de omissão em QUALQUER ferramenta — os ícones e config ficam extensos demais"): agrupar(raiz, ".titulo", "pre_", ["slug"…])
     transforma cada título + o que vem depois dele (até o próximo título) numa seção com seta, sem mexer nos ids. fechadas = slugs que começam fechados. */
  function slug(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 28) || "sec"; }
  function agrupar(raiz, sel, pre, fechadas) { if (!raiz) return; fechadas = fechadas || [];
    [].slice.call(raiz.querySelectorAll(sel)).forEach(function (t) { if (t.hasAttribute("data-seta") || (t.parentNode.closest && t.parentNode.closest("[data-seta-livre]"))) return; var p = t.parentNode;
      if (!(p.classList && p.classList.contains("bw-sec") && p.firstElementChild === t)) { var w = document.createElement("div"); w.className = "bw-sec"; p.insertBefore(w, t); var n = t;
        while (n) { var prox = n.nextSibling; w.appendChild(n); n = prox; if (n && n.nodeType === 1 && n.matches(sel)) break; } }
      var k = slug(t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : t.textContent); t.setAttribute("data-seta", (pre || "s_") + k); if (fechadas.indexOf(k) >= 0) t.setAttribute("data-seta-padrao", "fechada"); });
    aplicar(raiz); }
  function todas(raiz, abrir) { var est = ler(); (raiz || document).querySelectorAll("[data-seta]:not(.colap-seta)").forEach(function (t) { est[t.getAttribute("data-seta")] = abrir ? 1 : 0; }); try { localStorage.setItem("ui_dobras", JSON.stringify(est)); } catch (e) {} aplicar(raiz); }
  window.BWDobras = {aplicar: aplicar, agrupar: agrupar, todas: todas, slug: slug};
})();

/* ============================================================================
   AVISO ÚNICO DO ECOSSISTEMA (23/11/2026 — regra do dono)
   Toda ferramenta avisa do MESMO jeito: um escrito simples no meio da tela,
   que aparece e some sozinho. Nada de toast próprio em cada canto.
   Uso:  BWAviso("✓ salvo")      BWAviso.erro("não deu para abrir")
         BWAviso("⏳ gerando…", "", 0)   (0 = fica até trocar)   BWAviso.fechar()
   ============================================================================ */
(function () {
  "use strict";
  var EL = null, CX = null, T = null, SAI = null;
  function montar() {
    if (EL) return EL;
    EL = document.createElement("div"); EL.id = "bwAviso"; EL.hidden = true;
    EL.setAttribute("aria-live", "polite");
    CX = document.createElement("div"); CX.className = "bw-av";
    EL.appendChild(CX); (document.body || document.documentElement).appendChild(EL);
    return EL;
  }
  function fechar() {
    clearTimeout(T); clearTimeout(SAI);
    if (!EL || EL.hidden) return;
    CX.classList.add("sai");
    SAI = setTimeout(function () { EL.hidden = true; CX.classList.remove("sai"); }, 220);
  }
  /* 29/11 (dono: "ao clicar ou passar o mouse o botão ILUMINA; o botão de SALVAR fica VERDE ao salvar"): o toque acende o botão (.bw-luz, ~0,4 s —
     no dedo o :active some rápido demais); botão de salvar tocado + aviso de sucesso em até 6 s = .bw-salvo (verde). Botão que salva sem a
     palavra no texto usa data-bw-salvar; quem quiser pode chamar BWSalvo(botão) direto. */
  var BOTAO = "button,[role=button],a.bw-btn,label.fc-bt,label.bw-btn", SALVA = null,
    SALVA_RE = /SALVAR|GUARDAR|LAN[ÇC]AR|APLICAR|CONFIRMAR|PRONTO|💾/i, OK_RE = /^✓|salv|guardad|lan[çc]ad|pronto|aplicad|confirmad|baixad|enviad|atualizad|criad|conectad/i;
  function salvo(el) {
    if (!el) return; if (!el.isConnected && el.id) el = document.getElementById(el.id) || el;
    el.classList.remove("bw-salvo", "bw-luz"); void el.offsetWidth; el.classList.add("bw-salvo");
    clearTimeout(el.__bwSalvo); el.__bwSalvo = setTimeout(function () { el.classList.remove("bw-salvo"); }, 1800);
  }
  window.BWSalvo = salvo;
  document.addEventListener("pointerdown", function (e) {
    var b = e.target && e.target.closest && e.target.closest(BOTAO); if (!b || b.disabled) return;
    b.classList.add("bw-luz"); clearTimeout(b.__bwLuz); b.__bwLuz = setTimeout(function () { b.classList.remove("bw-luz"); }, 420);
  }, true);
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest(BOTAO); if (!b) return;
    if (b.hasAttribute("data-bw-salvar") || SALVA_RE.test((b.textContent || "") + " " + (b.getAttribute("aria-label") || ""))) SALVA = { el: b, t: Date.now() };
  }, true);
  function mostrar(texto, tipo, ms) {
    if (!texto) return fechar();
    if (SALVA) { if (Date.now() - SALVA.t > 6000 || tipo === "erro") SALVA = null; else if (OK_RE.test(String(texto))) { salvo(SALVA.el); SALVA = null; } }
    montar(); clearTimeout(T); clearTimeout(SAI);
    CX.className = "bw-av" + (tipo ? " " + tipo : "");
    CX.textContent = String(texto);
    EL.hidden = false;
    /* reinicia a animação de entrada mesmo com o aviso já na tela */
    CX.style.animation = "none"; void CX.offsetWidth; CX.style.animation = "";
    var tempo = ms === undefined || ms === null ? (tipo === "erro" ? 3600 : 1900) : ms;
    if (tempo > 0 && !/^⏳/.test(texto)) T = setTimeout(fechar, tempo);
  }
  /* 24/11 (dono: "quando arrasto algo para aplicar, os textos ficam selecionando — trave as seleções no arrasto, em todas as ferramentas"):
     arrasto que começa num item que se arrasta (cartão, botão, take, mídia, canvas, imagem…) trava a seleção de texto da página inteira até soltar.
     Arrastar dentro de campo de digitar e selecionar texto comum continuam normais. */
  (function () { var ini = null, ITEM = "[data-arr],[data-mid],[data-som],[data-clip],[data-texto],[data-elem],[data-junta],[data-cena],[draggable=true],button,[role=button],canvas,img,video,.ve-item,.bwf-pega,.ve-pega";
    function limpar() { try { var s = window.getSelection(); if (s && s.rangeCount && !(document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))) s.removeAllRanges(); } catch (e) {} }
    function fim() { ini = null; if (document.documentElement.classList.contains("bw-arrastando")) { document.documentElement.classList.remove("bw-arrastando"); limpar(); } }
    document.addEventListener("pointerdown", function (e) { if (e.button > 0) return; var t = e.target; if (!t || !t.closest || t.closest("input,textarea,select,[contenteditable=true],[contenteditable='']")) { ini = null; return; }
      ini = t.closest(ITEM) ? {x: e.clientX, y: e.clientY} : null; }, true);
    document.addEventListener("pointermove", function (e) { if (!ini || !e.buttons) return; if (!document.documentElement.classList.contains("bw-arrastando") && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 3) { document.documentElement.classList.add("bw-arrastando"); limpar(); } }, true);
    document.addEventListener("selectstart", function (e) { if (document.documentElement.classList.contains("bw-arrastando") || (ini && !(e.target && e.target.closest && e.target.closest("input,textarea,[contenteditable]")))) e.preventDefault(); }, true);
    ["pointerup", "pointercancel", "dragend", "blur"].forEach(function (ev) { (ev === "blur" ? window : document).addEventListener(ev, fim, true); });
  })();
  window.BWAviso = mostrar;
  window.BWAviso.erro = function (t, ms) { mostrar(t, "erro", ms); };
  window.BWAviso.ok = function (t, ms) { mostrar(t, "ok", ms); };
  window.BWAviso.fechar = fechar;
})();

/* ===== 30/11 OLHO DE PRIVACIDADE (dono: "botão de privacidade, olho, como os apps de banco, para omitir quando não quiser mostrar") =====
   Liga/desliga em html.bw-oculto (escolha do APARELHO: ui_ocultar). Quando ligado, todo texto "R$ 1.234,56" da página vira "R$ •••••"
   (o número continua no DOM, só não aparece) e os gráficos das telas de dinheiro ficam desfocados. Desligado, não mexe em nada. */
(function () {
  var CH = "ui_ocultar", RE = /(R\$|US\$|€)\s?-?\s?[\d.,]+/;
  var FIN = /(lancamentos|financeiro-painel|indicadores|prolabore|fiscal|investimentos-painel|negocio|casa|orcamento|contas|reserva|fluxo|custos|equipe|eventos|invest|recs|resultados|crm|captacao|propostas)\.html/;
  function on() { try { return localStorage.getItem(CH) === "1"; } catch (e) { return false; } }
  var obs = null;
  function marcar(raiz) {
    if (!raiz || !document.documentElement.classList.contains("bw-oculto")) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), nos = [], n;
    while ((n = w.nextNode())) {
      var pai = n.parentNode; if (!pai || !RE.test(n.nodeValue)) continue;
      var tag = (pai.nodeName || "").toLowerCase();
      if (tag === "script" || tag === "style" || tag === "textarea" || tag === "option" || (pai.closest && pai.closest(".bw-din,[contenteditable]"))) continue;
      nos.push(n);
    }
    nos.forEach(function (n) {
      var pai = n.parentNode;
      if (pai.namespaceURI === "http://www.w3.org/2000/svg") { pai.classList.add("bw-din-svg"); return; }
      var t = n.nodeValue, f = document.createDocumentFragment(), m, re = new RegExp(RE.source, "g"), ult = 0;
      while ((m = re.exec(t))) {
        if (m.index > ult) f.appendChild(document.createTextNode(t.slice(ult, m.index)));
        var sp = document.createElement("span"); sp.className = "bw-din"; sp.textContent = m[0]; sp.setAttribute("data-moeda", m[1]);
        f.appendChild(sp); ult = m.index + m[0].length;
      }
      if (ult < t.length) f.appendChild(document.createTextNode(t.slice(ult)));
      pai.replaceChild(f, n);
    });
  }
  function aplicar() {
    var h = document.documentElement, v = on();
    h.classList.toggle("bw-oculto", v);
    if (FIN.test(location.pathname) || location.pathname.slice(-1) === "/") h.classList.add("bw-fin");
    var b = document.getElementById("bwOlho");
    if (b) { b.setAttribute("aria-pressed", v ? "true" : "false"); b.title = v ? "Mostrar os valores" : "Esconder os valores"; b.setAttribute("aria-label", b.title); }
    if (v) {
      marcar(document.body);
      if (!obs && window.MutationObserver) {
        var pend = false;
        obs = new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; obs.disconnect(); marcar(document.body); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }); });
        obs.observe(document.body, { childList: true, subtree: true, characterData: true });
      }
    } else if (obs) { obs.disconnect(); obs = null; }
  }
  window.bwOlho = function () {
    try { localStorage.setItem(CH, on() ? "0" : "1"); } catch (e) {}
    aplicar();
  };
  window.addEventListener("storage", function (e) { if (e.key === CH) aplicar(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", aplicar); else aplicar();
  setTimeout(aplicar, 400);
})();

/* ===== 10/12 (dono: "botões de acesso rápido a páginas do mesmo nicho… quando acabo de cadastrar uma equipe ou evento, um botão para as áreas do mesmo nicho")
   ACESSO RÁPIDO: uma faixa de atalhos no alto das páginas de gestão, só para as páginas do MESMO nicho, na ordem do que mais se usa a partir dali.
   Empresa (PJ) e casa (PF) não se misturam (regra 116): o link de lançamentos/painel leva o ?a= do ambiente. Página nova = uma linha em VIZ.
   Depois de salvar (equipe, evento) a página chama BWRel.html() e mostra os mesmos atalhos ao lado do "✓ salvo". ===== */
(function () {
  var P = {
    negocio: ["negocio.html", "MINHA EMPRESA", '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'],
    eventos: ["eventos.html", "EVENTOS", '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
    equipe: ["equipe.html", "GESTÃO DE PESSOAS", '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.6c3 .2 5.5 2 5.5 5.4"/>'],
    lancpj: ["lancamentos.html?a=pj", "LANÇAMENTOS PJ", '<path d="M4 8h13l-3-3M20 16H7l3 3"/>'],
    lancpf: ["lancamentos.html?a=pf", "LANÇAMENTOS PF", '<path d="M4 8h13l-3-3M20 16H7l3 3"/>'],
    painelpj: ["financeiro-painel.html?a=pj", "PAINEL PJ", '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'],
    painelpf: ["financeiro-painel.html?a=pf", "PAINEL PF", '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'],
    propostas: ["propostas.html", "ORÇAMENTOS", '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>'],
    captacao: ["captacao.html", "FUNIL CRM", '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>'],
    crm: ["crm.html", "CRM", '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'],
    resultados: ["resultados.html", "RESULTADOS CRM", '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'],
    redes: ["redes.html", "REDES SOCIAIS", '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>'],
    indicadores: ["indicadores.html", "INDICADORES", '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M14 3.3A9 9 0 0 1 20.7 10H14z"/>'],
    prolabore: ["prolabore.html", "PRÓ-LABORE", '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>'],
    fiscal: ["fiscal.html", "FISCAL", '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'],
    cnpj: ["cnpj.html", "MEU CNPJ", '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3M14 10h4.5M14 13.5h3"/>'],
    conexoes: ["conexoes.html", "CONEXÕES", '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.6 10.6l6.8-3.2M8.6 13.4l6.8 3.2"/>'],
    leitor: ["leitor.html", "LER CONTA", '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'],
    casa: ["casa.html", "MINHA CASA", '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>'],
    contas: ["contas.html", "CONTAS A PAGAR", '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'],
    orcamento: ["orcamento.html", "ORÇAMENTO FAMILIAR", '<path d="M12 3v18M17 7.5c-1-1.5-3-2-5-2-2.5 0-4.5 1.2-4.5 3.2 0 4.5 10 2.5 10 7 0 2-2.2 3.3-5 3.3-2.4 0-4.4-.8-5.5-2.5"/>'],
    reserva: ["reserva.html", "RESERVA", '<path d="M5 11a7 7 0 0 1 14 0v3a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M9 17v3M15 17v3M12 4V2"/>'],
    invest: ["investimentos-painel.html", "INVESTIMENTOS", '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>']
  };
  var VIZ = {
    eventos: ["equipe", "conexoes", "propostas", "lancpj", "captacao", "painelpj", "indicadores", "negocio"],
    conexoes: ["equipe", "eventos", "negocio"],
    equipe: ["eventos", "conexoes", "lancpj", "propostas", "indicadores", "painelpj", "negocio"],
    propostas: ["eventos", "cnpj", "captacao", "equipe", "lancpj", "negocio"],
    captacao: ["crm", "propostas", "eventos", "resultados", "negocio"],
    crm: ["captacao", "resultados", "redes", "propostas", "eventos", "negocio"],
    resultados: ["crm", "captacao", "redes", "indicadores", "negocio"],
    redes: ["resultados", "crm", "captacao", "negocio"],
    indicadores: ["prolabore", "painelpj", "lancpj", "eventos", "equipe", "negocio"],
    prolabore: ["fiscal", "cnpj", "indicadores", "painelpj", "lancpj", "negocio"],
    cnpj: ["propostas", "fiscal", "lancpj", "eventos", "negocio"],
    fiscal: ["prolabore", "cnpj", "indicadores", "painelpj", "lancpj", "negocio"],
    leitor: ["lancpj", "lancpf", "contas", "eventos"],
    lancpj: ["eventos", "equipe", "leitor", "painelpj", "indicadores", "negocio"],
    lancpf: ["contas", "orcamento", "reserva", "painelpf", "invest", "casa"],
    contas: ["lancpf", "orcamento", "reserva", "leitor", "painelpf", "casa"],
    orcamento: ["lancpf", "contas", "reserva", "painelpf", "casa"],
    reserva: ["lancpf", "orcamento", "contas", "invest", "casa"]
  };
  /* app sozinho (?app=): só as páginas do próprio app */
  var DO_APP = { negocio: ["negocio", "indicadores", "prolabore", "fiscal", "cnpj", "lancpj", "painelpj"], casa: ["casa", "contas", "orcamento", "reserva", "lancpf", "painelpf"] };
  function pagina() {
    var p = (location.pathname.split("/").pop() || "").replace(".html", "");
    if (p === "lancamentos") { var a = /[?&]a=(pf|pj)/.exec(location.search), amb = a ? a[1] : document.documentElement.getAttribute("data-amb"); return amb === "pf" ? "lancpf" : "lancpj"; }
    return p;
  }
  function lista() {
    var l = VIZ[pagina()]; if (!l) return [];
    var solo = window.__BWSOLO && window.__BWSOLO.id;
    if (solo) { var ok = DO_APP[solo]; if (!ok) return []; l = l.filter(function (k) { return ok.indexOf(k) >= 0; }); }
    return l.filter(function (k) { return P[k]; });
  }
  function html(rotulo) {
    var l = lista(); if (!l.length) return "";
    return '<nav class="bw-rel" aria-label="Acesso rápido"><span class="bw-rel-t">' + (rotulo || "ACESSO RÁPIDO") + '</span><div class="bw-rel-l">' +
      l.map(function (k) { var p = P[k]; return '<a class="bw-rel-a" href="' + p[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + p[2] + '</svg><span>' + p[1] + '</span></a>'; }).join("") + '</div></nav>';
  }
  function por() {
    if (document.getElementById("bwRel") || document.documentElement.classList.contains("bw-foco")) return;
    var w = document.querySelector(".bw-pagina .wrap") || document.querySelector(".wrap"); if (!w) return;
    var h = html(); if (!h) return;
    var d = document.createElement("div"); d.id = "bwRel"; d.innerHTML = h; w.insertBefore(d, w.firstChild);
  }
  window.BWRel = { html: html, lista: lista };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(por, 0); }); else setTimeout(por, 0);
})();

/* 16/12/2026 (dono, PC: "os botões mais nos cantos à direita ficam sem visão completa e não é possível rolar para o lado — crie a barra de
   movimento ou seta lateral"): SETAS LATERAIS nas fileiras de botões que rolam para o lado (abas das ferramentas, acesso rápido, chips).
   Só no PC (mouse). As setas são <span> presos (sticky) DENTRO da fileira, com largura zero — não mudam o layout nem entram em seletores
   de "button"; aparecem só do lado em que há mais coisa. Fileira nova entra sozinha se a classe tiver "abas"/"chips"/"tabs", ou com data-setas-lado. */
(function () {
  "use strict";
  if (window.BWSetasLado) return;
  var fino = false; try { fino = matchMedia("(hover:hover) and (pointer:fine)").matches; } catch (e) { }
  var SEL = '.tf-abas,.bw-rel-l,.bw-cambio-abas,[class*="-abas"],[class*="-chips"],[class*="-tabs"],[data-setas-lado]';
  function serve(el) {
    if (el.hasAttribute("data-sem-setas") || el.closest(".va-app,.ma-app,.bwf-faixa,[data-sem-setas]")) return false;
    var c = getComputedStyle(el); if (!/auto|scroll/.test(c.overflowX) || c.display === "none") return false;
    return el.clientHeight > 18 && el.clientHeight < 110;
  }
  function ver(el) {
    var e = el.__slE, d = el.__slD; if (!e || !d) return;
    var sobra = el.scrollWidth - el.clientWidth > 6;
    e.hidden = !(sobra && el.scrollLeft > 4); d.hidden = !(sobra && el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }
  function montar(el) {
    if (el.__slE && el.__slE.parentNode === el && el.__slD.parentNode === el && el.firstChild === el.__slE && el.lastChild === el.__slD) return ver(el);
    [el.__slE, el.__slD].forEach(function (x) { if (x && x.parentNode) x.parentNode.removeChild(x); });
    var gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    function seta(lado) {
      var s = document.createElement("span"); s.className = "bw-sl " + lado; s.hidden = true; s.setAttribute("aria-hidden", "true");
      s.style[lado === "e" ? "marginRight" : "marginLeft"] = (-gap) + "px";
      var i = document.createElement("i"); i.textContent = lado === "e" ? "‹" : "›"; i.title = lado === "e" ? "Ver os anteriores" : "Ver mais";
      i.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); el.scrollBy({ left: (lado === "e" ? -1 : 1) * Math.max(160, el.clientWidth * 0.7), behavior: "smooth" }); });
      s.appendChild(i); return s;
    }
    el.__slE = seta("e"); el.__slD = seta("d"); el.insertBefore(el.__slE, el.firstChild); el.appendChild(el.__slD);
    if (!el.__slOuve) { el.__slOuve = 1; el.addEventListener("scroll", function () { ver(el); }, { passive: true }); }
    ver(el);
  }
  var mexendo = false;
  function varrer() {
    if (!fino) return; mexendo = true;
    try { [].slice.call(document.querySelectorAll(SEL)).forEach(function (el) { if (serve(el)) montar(el); }); } catch (e) { }
    setTimeout(function () { mexendo = false; }, 0);
  }
  window.BWSetasLado = { varrer: varrer, ligar: function () { fino = true; varrer(); } };
  if (!fino) return;
  var t = 0; function agenda() { if (mexendo) return; clearTimeout(t); t = setTimeout(varrer, 250); }
  try { new MutationObserver(agenda).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  window.addEventListener("resize", agenda); window.addEventListener("load", agenda);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", varrer); else varrer();
})();

/* 11/12: mostra o SELO PRO quando a conta logada é PRO (bw_plano_meu). Tenta por alguns segundos até o bw-sync existir. */
(function () {
  var n = 0;
  async function ver() {
    var c = null, s = null;
    try { c = window.BWSync && BWSync.cliente && BWSync.cliente(); s = c ? (await c.auth.getSession()).data.session : null; } catch (e) { }
    if (!c) { if (++n < 20) setTimeout(ver, 500); return; }
    if (!s) return;
    try { var r = await c.rpc("bw_plano_meu"); if (r.error || !r.data) return;
      var pro = r.data.plano === "pro";
      window.__bwPlano = pro ? "pro" : "free";
      try { window.dispatchEvent(new CustomEvent("bw-plano", { detail: window.__bwPlano })); } catch (e) { }
      /* FREE (pedido do dono, 11/12): o selo aparece apagado com "Assine o PRO" e leva aos planos (pro.html) */
      document.querySelectorAll(".bw-pro-selo").forEach(function (a) {
        a.hidden = false; a.classList.toggle("bw-pro-selo--free", !pro);
        if (pro) { a.href = "config.html#cfgPlano"; a.title = r.data.ate ? "BW SMART · PRO até " + String(r.data.ate).slice(8, 10) + "/" + String(r.data.ate).slice(5, 7) + "/" + String(r.data.ate).slice(0, 4) : "Sua conta é BW SMART · PRO"; a.setAttribute("aria-label", "Plano PRO"); }
        else { a.href = "pro.html"; a.title = "Assine o PRO: IA mais forte e 300 pedidos por dia"; a.setAttribute("aria-label", "Assine o PRO"); }
      });
      presente(r.data);
    } catch (e) { }
  }
  /* 13/12 (dono: "aparece um presentinho, ele clica, o presente se abre com uma luz e efeitos, o assistente aparece e diz: agora você
     é PRO por 7 dias, aproveite" — sem voucher, "gera automaticamente e começa a correr o tempo"). O botão do presente fica ao lado do
     selo enquanto a conta não abriu (bw_plano_meu → presente: "novo"). Tocar mostra a caixa; tocar na caixa chama bw_presente_abrir
     (uma vez por conta, no servidor) e só então roda a animação. */
  var PRES = false;
  function dataBR(d) { var q = String(d || "").slice(0, 10).split("-"); return q.length === 3 ? q[2] + "/" + q[1] + "/" + q[0] : ""; }
  function presente(d) {
    PRES = !!(d && d.presente === "novo");
    document.documentElement.classList.toggle("bw-tem-presente", PRES);
    document.querySelectorAll(".bw-pro-selo").forEach(function (a) {
      var b = a.nextElementSibling && a.nextElementSibling.classList.contains("bw-presente") ? a.nextElementSibling : null;
      if (!PRES) { if (b) b.remove(); return; }
      if (b) return;
      b = document.createElement("button"); b.type = "button";
      b.className = "bw-presente" + (a.classList.contains("bw-pro-selo--topo") ? " bw-presente--topo" : "");
      b.title = "Você tem um presente: 7 dias de PRO"; b.setAttribute("aria-label", "Abrir meu presente: 7 dias de PRO");
      b.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13"/><path d="M12 7C10 3 6 3.5 7 6c.6 1.3 3 1 5 1zM12 7c2-4 6-3.5 5-1-.6 1.3-3 1-5 1z"/></svg>';
      b.onclick = function () { window.bwPresente(); };
      a.parentNode.insertBefore(b, a.nextSibling);
    });
    try { window.dispatchEvent(new CustomEvent("bw-presente", { detail: PRES })); } catch (e) { }
  }
  window.bwPresente = function () {
    var velho = document.getElementById("bwPres"); if (velho) velho.remove();
    var ass = window.BWAssistente, nome = "", robo = '<img src="icons/robo-bw-128.png" alt="" width="96" height="96" decoding="async">';
    try { if (ass && ass.avatar) robo = ass.avatar(96); if (ass && ass.nome) nome = ass.nome(); } catch (e) { }
    var d = document.createElement("div"); d.id = "bwPres"; d.className = "bw-pres";
    d.innerHTML = '<div class="bw-pres-palco" role="dialog" aria-modal="true" aria-labelledby="bwPresT">' +
      '<button type="button" class="bw-pres-x" aria-label="Fechar">×</button>' +
      '<div class="bw-pres-raios" aria-hidden="true"></div>' +
      '<button type="button" class="bw-pres-caixa" id="bwPresCaixa" aria-label="Abrir o presente"><i class="tampa"></i><i class="laco"></i><i class="corpo"></i><i class="brilho"></i></button>' +
      '<div class="bw-pres-robo" id="bwPresRobo" hidden>' + robo + '</div>' +
      '<h3 id="bwPresT">VOCÊ GANHOU UM PRESENTE</h3>' +
      '<p class="bw-pres-txt" id="bwPresTxt">Toque na caixa para abrir.</p>' +
      '<button type="button" class="bw-btn pri" id="bwPresOk" hidden>APROVEITAR</button></div>';
    document.body.appendChild(d);
    var $ = function (i) { return document.getElementById(i); }, ocupado = false, aberto = false;
    function fechar() { d.remove(); document.removeEventListener("keydown", tecla); try { if (aberto && window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } }
    function tecla(e) { if (e.key === "Escape") fechar(); }
    document.addEventListener("keydown", tecla);
    d.addEventListener("click", function (e) { if (e.target === d) fechar(); });
    d.querySelector(".bw-pres-x").onclick = fechar; $("bwPresOk").onclick = fechar;
    function faiscas() {
      var cx = $("bwPresCaixa").getBoundingClientRect(), x0 = cx.left + cx.width / 2, y0 = cx.top + cx.height / 2, cores = ["#FBE7A1", "#E8B54A", "#FFFFFF", "#7FD6FF", "#FF8FB1"];
      for (var i = 0; i < 46; i++) { var f = document.createElement("i"); f.className = "bw-pres-f"; var an = Math.random() * Math.PI * 2, r = 90 + Math.random() * 190;
        f.style.cssText = "left:" + x0 + "px;top:" + y0 + "px;background:" + cores[i % cores.length] + ";--dx:" + Math.round(Math.cos(an) * r) + "px;--dy:" + Math.round(Math.sin(an) * r - 60) + "px;animation-delay:" + (Math.random() * .18).toFixed(2) + "s";
        d.appendChild(f); (function (el) { setTimeout(function () { el.remove(); }, 1900); })(f); }
    }
    function falar(t) { try { if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return; var u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR"; speechSynthesis.speak(u); } catch (e) { } }
    var ERR = { JA_SEM_PRAZO: "Sua conta já é PRO sem prazo.", JA_ABERTO: "Esse presente já foi aberto nesta conta." };
    $("bwPresCaixa").onclick = async function () {
      if (ocupado || aberto) return; ocupado = true;
      var c = null; try { c = window.BWSync && BWSync.cliente && BWSync.cliente(); } catch (e) { }
      var txt = $("bwPresTxt");
      if (!c) { txt.textContent = "Sem conexão com a conta agora. Tente de novo."; ocupado = false; return; }
      d.classList.add("abrindo"); txt.textContent = "Abrindo…";
      try { var r = await c.rpc("bw_presente_abrir"); if (r.error) throw r.error;
        var x = r.data || {};
        if (!x.ok) { d.classList.remove("abrindo"); txt.textContent = ERR[x.erro] || "Não deu para abrir agora."; if (x.erro) presente({ presente: "aberto" }); ocupado = false; return; }
        aberto = true; d.classList.remove("abrindo"); d.classList.add("aberto"); faiscas();
        var fala = "Agora você é PRO por 7 dias. Aproveite!";
        setTimeout(function () { if (!document.body.contains(d)) return; $("bwPresRobo").hidden = false; $("bwPresT").textContent = (nome ? nome.toUpperCase() + " DIZ:" : "SEU ASSISTENTE DIZ:");
          txt.textContent = "“" + fala + "”" + (x.ate ? " Seu PRO vai até " + dataBR(x.ate) + "." : ""); $("bwPresOk").hidden = false; $("bwPresOk").focus(); falar(fala); }, 900);
        presente({ presente: "aberto" }); n = 0; ver(); if (window.BWPlano && BWPlano.mostrar) BWPlano.mostrar();
      } catch (e) { d.classList.remove("abrindo"); ocupado = false;
        txt.textContent = /bw_presente_abrir|schema cache|404/i.test((e && e.message) || "") ? "O presente ainda está sendo preparado. Tente mais tarde." : "Não deu para abrir agora. Confira a internet e toque de novo."; }
    };
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(ver, 300); }); else setTimeout(ver, 300);
})();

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
    { p: "dados", k: "regs", item: ".dd-reg:not(.dd-ed)", tit: ".dd-reg-top b" }
  ];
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
          [].slice.call(it.querySelectorAll(".bw-st-x")).forEach(function (x) { x.classList.remove("bw-st-x"); });
          marcar(it, t, cfg.fica);
          var s = it.querySelector(":scope > .bw-st-seta");
          if (!s) { s = document.createElement("span"); s.className = "bw-st-seta"; s.setAttribute("role", "button"); s.setAttribute("tabindex", "0"); s.setAttribute("aria-label", "Abrir ou fechar"); it.appendChild(s); }
          por(it, aberto(cfg, chave(cfg, it, t)));
        });
        var pai = its[0].parentElement, id = "bwStModo_" + cfg.k, b = document.getElementById(id);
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
