/* 10/12 (dono): TOUR DE PRIMEIRO ACESSO e NOVIDADES na página principal.
   - 1º acesso neste aparelho: tour passo a passo (acende o lugar na tela + balão), sempre com PULAR e CONTINUAR.
   - depois de uma atualização: no 1º acesso aparece O QUE HÁ DE NOVO (o que é e para que serve), com MOSTRAR ONDE FICA.
   - rever: Configurações → ▶ REVER O TOUR / ✨ NOVIDADES (index.html?tour=1 / ?novidades=1).
   Fica só no aparelho (ui_tour); não lê nem grava dados da conta; não fala com a internet.
   Passo novo = uma linha em PASSOS. Novidade nova = um item NO COMEÇO de NOVIDADES com `v` maior. */
(function () {
  "use strict";
  if (window.BWTour) return;
  var CHAVE = "ui_tour", V_TOUR = 1;
  var PASSOS = [
    { t: "BEM-VINDO À BRIGHTWAY", d: "Em 1 minuto eu mostro como andar pelo app e deixar tudo do seu jeito. Você pode pular quando quiser e rever depois em Configurações." },
    { a: [".hub-tela.na-frente", "#hubPalco"], t: "AS 4 TELAS", d: "Cada tela é um ecossistema: Meu negócio, Gestão de casa, Marketing e Ferramentas. Toque numa tela para entrar." },
    { a: ["#hubProx"], t: "TROCAR DE TELA", d: "Use as setas ‹ › ou passe o dedo para o lado para trazer outra tela para a frente. Veja: acabei de girar para você.", ao: function () { clicar("#hubProx"); } },
    { a: [".hat-fila"], t: "SEUS ATALHOS", d: "Estes lugares (4 aqui embaixo e 2 nos cantos de cima) são seus: apps e áreas que você mais usa ficam aqui, a um toque." },
    { a: [".hat-folha.on .hat-cx"], t: "ESCOLHER É ASSIM", d: "Abri a lista para você ver: toque num ＋, escolha um app ou uma área (agenda, novo lançamento, orçamentos…) e ele vira botão. Para trocar ou tirar, segure o dedo no atalho.", ao: function () { if (!clicar(".hat-app.hat-vazio")) { var x = document.querySelector(".hat-app"); if (x) x.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })); }; }, sai: function () { clicar(".hat-folha.on .hat-x"); } },
    { a: ["#bwPede"], t: "PEÇA AO ASSISTENTE", d: "Escreva ou fale: \"gastei 80 no mercado\", \"lembrar de ligar amanhã às 10\", \"como está meu dia\". Ele prepara e você confirma." },
    { a: [".bw-cfg-topo", ".bw-abas a:last-child", "#bwMenuBtn"], t: "MUDAR A APARÊNCIA", d: "Em Configurações → APARÊNCIA você troca o modo do app (claro, escuro, vidro, datas especiais) ou cria um com as cores da sua marca.", cel: "No celular: MAIS → Configurações → APARÊNCIA. Lá você troca o modo do app ou cria um com as cores da sua marca.", link: ["config.html#cfgAparencia", "ABRIR APARÊNCIA"] },
    { a: [".bw-abas", "#bwMenuBtn", ".bw-menu"], t: "O MENU", d: "Aqui ficam todas as áreas: Minha empresa, Minha casa, Marketing, BW Hub Pro (seus apps), Tutoriais e a sua conta." },
    { t: "PRONTO!", d: "É isso. Para rever este tour ou as novidades: Configurações → ▶ REVER O TOUR. Bom trabalho!" }
  ];
  /* mais nova primeiro; `v` só cresce (AAAAMMDDnn) */
  var NOVIDADES = [
    { v: 2026121601, data: "16/12/2026", itens: [
      { t: "MEU CNPJ", d: "Em Minha empresa: os dados da empresa num lugar só (dá para ler o cartão CNPJ em PDF), as suas chaves Pix e contas, e o botão ENVIAR — manda os dados para receber ou o cadastro da empresa pelo WhatsApp.", link: ["cnpj.html", "ABRIR MEU CNPJ"] } ] },
    { v: 2026121401, data: "14/12/2026", itens: [
      { t: "MOVIMENTO E KEYFRAMES EM TUDO", d: "No editor de vídeo, todo item (vídeo, foto, texto, elemento e motion) ganhou a aba Movimento: entradas, saídas e movimentos prontos, velocidade com a curva desenhada e os pontos ◆ livres para criar o seu.", link: ["video.html", "ABRIR O EDITOR DE VÍDEO"] } ] },
    { v: 2026121302, data: "13/12/2026", itens: [
      { t: "MURAL DAS CONEXÕES", d: "Postou algo? Avise as suas conexões pelo mural: elas veem o post e abrem para apoiar. No PRO, o assistente sugere um comentário do seu jeito; quem publica é sempre você, dentro da rede. Dá para convidar alguém só para isso (convite REDES).", link: ["conexoes.html", "ABRIR AS CONEXÕES"] },
      { t: "PRESENTE: 7 DIAS DE PRO", d: "Toda conta tem um presente ao lado do selo PRO. Abra quando quiser: os 7 dias começam a contar na hora." }] },
    { v: 2026121301, data: "13/12/2026", itens: [{ t: "REDES SOCIAIS", d: "Página nova com os indicadores de Instagram, YouTube, TikTok e Facebook: seguidores, alcance, visualizações e o resultado de cada post, com o que está funcionando. No PRO, cole o relatório das redes e o assistente preenche para você conferir.", link: ["redes.html", "ABRIR REDES SOCIAIS"] }] },
    { v: 2026121101, data: "11/12/2026", itens: [{ t: "FIXOS QUE SE RENOVAM SOZINHOS", d: "Conta fixa da casa e custo ou recebimento fixo da empresa agora têm sempre os 6 próximos meses lançados, sem você precisar renovar. O fixo anual volta todo ano.", link: ["contas.html", "ABRIR AS CONTAS"] }] },
    { v: 2026121006, data: "10/12/2026", itens: [{ t: "CONEXÕES: CACHÊS, HISTÓRICO, PARCEIRO E CLIENTE", d: "Quem é da sua equipe agora vê também os trabalhos que já fez e o próprio cachê (a receber e recebido). E dá para conectar parceiros (eventos que você marcar) e clientes (os eventos deles).", link: ["conexoes.html", "ABRIR AS CONEXÕES"] }] },
    { v: 2026121005, data: "10/12/2026", itens: [{ t: "CONEXÕES", d: "Ligue a sua conta à de quem trabalha com você: os eventos em que a pessoa está na equipe aparecem para ela (nome, datas e local) e ela confirma presença. Valores, cliente e custos nunca vão.", link: ["conexoes.html", "ABRIR AS CONEXÕES"] }] },
    { v: 2026121004, data: "10/12/2026", itens: [{ t: "SERVIÇO OU PRODUTO EM TUDO", d: "Agora também nos recebimentos FIXOS e na tela de EVENTOS: um selo SERVIÇO ⇄ PRODUTO que você toca para trocar. Continua vindo como serviço.", link: ["eventos.html", "ABRIR OS EVENTOS"] }] },
    { v: 2026121003, data: "10/12/2026", itens: [{ t: "SERVIÇO OU PRODUTO", d: "No RECEBI dos Lançamentos da empresa, diga se foi serviço ou venda de produto (já vem como serviço). O Pró-labore e lucro puxa os dois separados.", link: ["lancamentos.html?a=pj", "ABRIR OS LANÇAMENTOS"] }] },
    { v: 2026121002, data: "10/12/2026", itens: [
      { t: "PRÓ-LABORE E LUCRO", d: "Simule quanto tirar como pró-labore e quanto sai como lucro: cada escolha mostra o INSS, o Imposto de Renda e a regra da lei. Depois salve a sua configuração.", link: ["prolabore.html", "ABRIR A SIMULAÇÃO"] }
    ] },
    { v: 2026121001, data: "10/12/2026", itens: [
      { t: "ATALHOS NA PÁGINA PRINCIPAL", d: "6 lugares no quadro do robô (4 embaixo, 2 nos cantos de cima) para os apps e áreas que você mais usa. Toque no ＋ e escolha; segure para trocar ou tirar.", a: [".hat-fila"] },
      { t: "AGENDA COMO ATALHO", d: "As agendas da empresa e da casa agora são atalhos: escolha num dos lugares e veja os próximos 7 dias com um toque.", a: [".hat-fila"] },
      { t: "ACESSO RÁPIDO ENTRE PÁGINAS", d: "Em Eventos, Gestão de pessoas, Orçamentos e Lançamentos há uma faixa no alto que leva às páginas do mesmo assunto.", link: ["eventos.html", "VER EM EVENTOS"] }
    ] }
  ];
  /* dono: "mostrando na prática" — alguns passos fazem a ação na frente da pessoa (girar a tela, abrir a lista) e desfazem ao sair */
  function clicar(sel) { var el = document.querySelector(sel); if (el) try { el.click(); } catch (e) { } return !!el; }
  function ler() { try { var o = JSON.parse(localStorage.getItem(CHAVE) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  function gravar(o) { try { localStorage.setItem(CHAVE, JSON.stringify(o)); } catch (e) { } }
  function ultimaV() { return NOVIDADES.length ? NOVIDADES[0].v : 0; }
  function visivel(el) { if (!el || !el.getClientRects().length) return false; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4; }
  function alvo(lista) { for (var i = 0; lista && i < lista.length; i++) { var el = document.querySelector(lista[i]); if (visivel(el)) return el; } return null; }
  var cam, furo, bal, passos, k, aoFim, vigia;
  function montar() {
    if (cam) return;
    cam = document.createElement("div"); cam.className = "bwt-cam"; cam.setAttribute("role", "dialog"); cam.setAttribute("aria-modal", "true"); cam.setAttribute("aria-label", "Tour");
    furo = document.createElement("div"); furo.className = "bwt-furo"; bal = document.createElement("div"); bal.className = "bwt-bal";
    cam.appendChild(furo); cam.appendChild(bal); document.body.appendChild(cam);
    document.addEventListener("keydown", function (e) { if (!cam.classList.contains("on")) return;
      if (e.key === "Escape") { e.stopImmediatePropagation(); fim(true); } else if (e.key === "ArrowRight" || e.key === "Enter") ir(k + 1); else if (e.key === "ArrowLeft") ir(k - 1); }, true);
    addEventListener("resize", function () { if (cam.classList.contains("on")) por(); });
  }
  function por() {
    var p = passos[k], el = alvo(p.a), W = innerWidth, H = innerHeight;
    bal.style.left = bal.style.top = ""; bal.classList.toggle("meio", !el);
    if (!el) { furo.style.cssText = "left:50%;top:50%;width:0;height:0"; return; }
    var r = el.getBoundingClientRect(), m = 6, x = Math.max(4, r.left - m), y = Math.max(4, r.top - m), w = Math.min(W - 4, r.right + m) - x, h = Math.min(H - 4, r.bottom + m) - y;
    furo.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
    var bw = bal.offsetWidth, bh = bal.offsetHeight, bx = Math.min(Math.max(8, x + w / 2 - bw / 2), W - bw - 8);
    var by = (y + h + 12 + bh <= H - 8) ? y + h + 12 : (y - 12 - bh >= 8 ? y - 12 - bh : Math.max(8, H - bh - 8));
    bal.style.left = Math.round(bx) + "px"; bal.style.top = Math.round(by) + "px";
  }
  function ir(n) {
    if (n < 0) return; if (n >= passos.length) return fim(false);
    var ant = passos[k]; if (ant && ant.sai && k !== n) try { ant.sai(); } catch (e) { }
    k = n; var p = passos[k]; if (p.ao) { try { p.ao(); } catch (e) { } setTimeout(por, 350); }
    var el = alvo(p.a), cel = innerWidth <= 900, ult = k === passos.length - 1;
    bal.textContent = "";
    var h = document.createElement("b"); h.className = "bwt-t"; h.textContent = p.t; bal.appendChild(h);
    var d = document.createElement("p"); d.textContent = (cel && p.cel) || p.d; bal.appendChild(d);
    if (p.link) { var l = document.createElement("a"); l.className = "bwt-link"; l.href = p.link[0]; l.textContent = p.link[1] + " ›"; l.onclick = function () { fim(false); }; bal.appendChild(l); }
    var pe = document.createElement("div"); pe.className = "bwt-pe";
    var c = document.createElement("span"); c.className = "bwt-n"; c.textContent = (k + 1) + " de " + passos.length; pe.appendChild(c);
    function bt(txt, cls, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "bwt-bt " + cls; b.textContent = txt; b.onclick = fn; pe.appendChild(b); return b; }
    if (!ult) bt("PULAR", "pular", function () { fim(true); });
    if (k > 0 && !ult) bt("‹ VOLTAR", "", function () { ir(k - 1); });
    var av = bt(ult ? "✓ CONCLUIR" : (k === 0 ? "COMEÇAR ›" : "CONTINUAR ›"), "pri", function () { ir(k + 1); });
    bal.appendChild(pe);
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: "center", behavior: "instant" }); } catch (e) { el.scrollIntoView(); } }
    por(); setTimeout(por, 60); try { av.focus({ preventScroll: true }); } catch (e) { }
  }
  function fim(pulou) { var u = passos && passos[k]; if (u && u.sai) try { u.sai(); } catch (e) { }
    cam.classList.remove("on"); document.documentElement.classList.remove("bwt-aberto"); clearInterval(vigia); var f = aoFim; aoFim = null; if (f) f(pulou); }
  function rodar(lista, depois) {
    montar(); passos = lista; k = -1; aoFim = depois; cam.classList.add("on"); document.documentElement.classList.add("bwt-aberto");
    clearInterval(vigia); vigia = setInterval(function () { if (cam.classList.contains("on")) por(); }, 400);   /* a página se ajeita depois da sincronia */
    ir(0);
  }
  function tour() { rodar(PASSOS, function () { var o = ler(); o.tour = V_TOUR; o.nov = ultimaV(); gravar(o); }); }
  function novidades(todas) {
    var o = ler(), visto = todas ? 0 : (o.nov || 0), lotes = NOVIDADES.filter(function (n) { return n.v > visto; });
    function marcar() { var x = ler(); x.nov = ultimaV(); if (!x.tour) x.tour = 0; gravar(x); }
    if (!lotes.length) { if (todas) lotes = NOVIDADES.slice(0, 1); else return; }
    var itens = []; lotes.forEach(function (n) { n.itens.forEach(function (i) { itens.push(i); }); });
    var lista = [{ t: "✨ O QUE HÁ DE NOVO", d: "O app foi atualizado" + (lotes[0].data ? " em " + lotes[0].data : "") + ". São " + itens.length + " novidade" + (itens.length > 1 ? "s" : "") + " — eu mostro o que é e para que serve." }]
      .concat(itens.map(function (i) { return { a: i.a, t: i.t, d: i.d, link: i.link }; }));
    rodar(lista, marcar);
  }
  function livre() { return !document.getElementById("bwAceite") && !document.querySelector(".hat-folha.on,.hag-folha.on,.bw-menu-aberto"); }
  function comecar() {
    var q = ""; try { q = location.search; } catch (e) { }
    var pedeTour = /[?&]tour=1/.test(q), pedeNov = /[?&]novidades=1/.test(q);
    if (pedeTour || pedeNov) { try { history.replaceState(null, "", location.pathname); } catch (e) { } }
    if (!document.getElementById("hubPalco")) return;                       /* só na página principal */
    if (window.top !== window.self) return;                                  /* nunca dentro de quadro (TESTES E SOLUÇÕES, prévias) */
    if (/[?&]app=/.test(q)) return;                                          /* app aberto sozinho tem a própria abertura */
    var auto = !(navigator.webdriver && !window.__bwTourTeste);              /* testes automáticos e capturas não recebem o tour sozinho */
    var n = 0; (function esperar() {
      if (!livre() && n++ < 60) return setTimeout(esperar, 500);             /* espera o aceite dos termos e folhas abertas */
      var o = ler();
      if (pedeTour) return tour(); if (pedeNov) return novidades(true);
      if (!auto) return;
      if (o.tour == null) return tour();                                     /* 1º acesso neste aparelho */
      if ((o.nov || 0) < ultimaV()) novidades(false);                        /* 1º acesso depois de uma atualização */
    })();
  }
  window.BWTour = { tour: tour, novidades: function () { novidades(true); }, PASSOS: PASSOS, NOVIDADES: NOVIDADES, CHAVE: CHAVE };
  function ja() { setTimeout(comecar, 1200); }
  if (document.readyState === "complete") ja(); else addEventListener("load", ja);
})();
