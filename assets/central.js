/* BW CENTRAL (29/11/2026): a "Creative Cloud" da Brightway. Mostra o BW APP (tudo em um) e cada app separado,
   com MEUS APPS / DISPONÍVEIS, explicação de cada um, ABRIR, CRIAR ÍCONE e DESINSTALAR.
   Instalar não baixa nada (o BW APP já tem tudo dentro) e desinstalar não apaga dado nenhum — só mostra/esconde.
   Ícone próprio: no app BW do PC, um atalho de verdade na Área de Trabalho (ponte appAtalho); no navegador, a página
   bwapp.html do app (manifesto próprio = ícone separado na tela). Este arquivo não fala com a internet. */
(function () {
  "use strict";
  var A = window.BWApps; if (!A) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var ponte = function () { return window.BW_APP && (window.bwNode || window.BWNode); };
  var aviso = function (t, erro) { try { if (window.BWAviso) (erro ? BWAviso.erro : BWAviso)(t); } catch (e) { } };

  /* o que cada app faz, em palavras simples (vai no cartão e no "como funciona") */
  var FAZ = {
    video: ["Linha do tempo em camadas, cortes, transições e efeitos", "Cor avançada, chroma key, som e legendas", "Proxy leve e exportação para redes e telão"],
    reels: ["Reels, Shorts e TikToks com gancho e roteiro pela IA", "Modelos com personagens, gráficos e motions", "Vídeo feito no celular ou no motor do PC"],
    fotos: ["Ajustes, filtros, bordas e a sua logo em todas as fotos", "Camadas, máscaras e efeitos", "Retoque e criação com IA"],
    colagem: ["Colagens prontas para post e impressão", "Carrossel contínuo para o Instagram", "A colagem montando aos poucos, em vídeo"],
    imagem: ["Convites, posts, flyers e cartões", "Biblioteca de modelos e convite animado", "PDF de impressão e vídeo MP4"],
    motion: ["Itens animados com efeitos prontos", "Keyframes e motion automático", "Vídeo com fundo de recorte ou transparente"],
    telas: ["Fotos e takes dentro de divisões de tela", "Transições geométricas no ritmo da música", "Montagem automática na batida"],
    "3d": ["Abrir e animar modelos 3D", "Logo em relevo 3D", "Maquete de palco e telão de LED com a resolução"],
    album: ["Álbuns de fotos em 3D que viram vídeo", "Fotolivros com páginas virando", "Efeitos 3D de tela cheia"],
    personagens: ["Criar personagens conversando com a IA", "Personagens prontos em 5 ângulos", "Usar no BW REELS e no Quadro de História"],
    prompt: ["Biblioteca de trends com o prompt pronto", "Mande um print e receba o prompt e onde fazer", "Imagem e vídeo de vários nichos"],
    presskit: ["Press kit pessoal em PDF e Word", "Modelos por profissão e texto falado", "Link para compartilhar e vídeo"],
    texto: ["Legendas de post, ideias e e-mails", "Resumir, revisar e traduzir", "IA da plataforma ou no próprio aparelho"],
    legendas: ["Transcrição de áudio e vídeo", "Legendas .srt e .vtt", "Gravar pelo microfone"],
    orcamento: ["Orçamento e recibo com a sua logo e Pix", "Serviços em botões e opções prontas", "Assinatura digital e calculadora de preço"],
    eventos: ["Eventos de um ou vários dias, dossiê e relatórios", "Equipe, cadastro e confirmação de presença", "Cachês e custos do evento"],
    crm: ["Funil de clientes com WhatsApp e e-mail", "Agente de vendas com a fila do dia", "Indicadores e redes sociais"],
    leitor: ["Lê contas, boletos e comprovantes", "PDF, foto e código de barras", "Lança no lugar certo"],
    pdf: ["Juntar, separar e girar PDFs", "Assinar com o dedo ou certificado digital", "Fotos em PDF e marca d'água"],
    invest: ["Painel de investimentos e câmbio", "Milhas, metas e rendimento", "Recomendações e notícias"]
  };
  var ABA = "meus";
  try { ABA = localStorage.getItem("ui_central_aba") || "meus"; } catch (e) { }

  function cartao(a, inst) {
    /* 29/11 (dono: "É COMO ÍCONES DE APP"): ícone de app como na tela do celular — quadrado arredondado na cor do app, desenho branco, nome embaixo */
    return '<button type="button" class="ct-app' + (inst ? " inst" : "") + '" data-app="' + a.id + '" style="--c:' + a.cor + ';--c2:' + (a.cor2 || a.cor) + '" title="' + esc(a.sub) + '">' +
      '<span class="ct-tile">' + A.glifo(a) + '<i class="ct-est">' + (inst ? "✓" : "＋") + '</i></span><b>' + esc(a.nome.replace(/^BW /, "")) + '</b></button>';
  }
  function desenhar() {
    var inst = A.instalados(), tot = A.APPS.length, n = inst.length;
    $("ctAppEst").innerHTML = A.completo() ? '<span class="ct-ok">✓ COMBO BW APP INSTALADO (TUDO)</span>' :
      '<span>' + n + ' de ' + tot + ' apps instalados</span>';
    $("ctAppBt").textContent = A.completo() ? "↗ CRIAR ÍCONE DO BW APP" : "＋ INSTALAR O COMBO BW APP";
    $("ctNMeus").textContent = n; $("ctNDisp").textContent = tot - n;
    [].forEach.call(document.querySelectorAll(".ct-abas button"), function (b) { b.classList.toggle("on", b.getAttribute("data-aba") === ABA); });
    var q = ($("ctBusca").value || "").trim().toLowerCase();
    var html = "";
    Object.keys(A.GRUPOS).forEach(function (g) {
      var lista = A.APPS.filter(function (a) {
        if (a.g !== g) return false;
        var ok = A.instalado(a.id);
        if (ABA === "meus" && !ok) return false;
        if (ABA === "disp" && ok) return false;
        if (q && (a.nome + " " + a.sub + " " + (FAZ[a.id] || []).join(" ")).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      if (!lista.length) return;
      html += '<section class="ct-grupo"><h2>' + esc(A.GRUPOS[g]) + ' <small>' + lista.length + '</small></h2><div class="ct-grade">' +
        lista.map(function (a) { return cartao(a, A.instalado(a.id)); }).join("") + '</div></section>';
    });
    if (!html) html = '<p class="ct-vazio">' + (ABA === "meus" ? "Nenhum app instalado ainda. Veja em DISPONÍVEIS ou instale o combo BW APP." :
      ABA === "disp" ? "Todos os apps já estão instalados. 🎉" : "Nada encontrado com essa busca.") + '</p>';
    $("ctLista").innerHTML = html;
  }

  /* ícone próprio: no PC (app BW) cria o atalho de verdade; no navegador abre a página do ícone do app */
  function criarIcone(id, silencioso) {
    var p = ponte();
    if (p) {
      return Promise.resolve(p("appAtalho", { id: id })).then(function (r) {
        var v = r && r.valor;
        if (r && r.ok && v && v.ok) { if (!silencioso) aviso("✓ Ícone criado na Área de Trabalho"); return true; }
        if (!silencioso) aviso((v && v.erro) || (r && r.erro) || "Não deu para criar o ícone", true); return false;
      }).catch(function (e) { if (!silencioso) aviso(String(e && e.message || e).slice(0, 80), true); return false; });
    }
    if (silencioso) return Promise.resolve(false);
    location.href = "bwapp.html?a=" + encodeURIComponent(id);
    return Promise.resolve(true);
  }
  function tirarIcone(id) { var p = ponte(); if (p) Promise.resolve(p("appAtalhoTirar", { id: id })).catch(function () { }); }

  function folha(a) {
    var inst = A.instalado(a.id), faz = FAZ[a.id] || [];
    var d = $("ctFolha");
    d.innerHTML = '<div class="ct-f-caixa" role="dialog" aria-label="' + esc(a.nome) + '" style="--c:' + a.cor + '">' +
      '<button type="button" class="ct-f-x" data-f="fechar" aria-label="Fechar">✕</button>' +
      '<div class="ct-f-cab">' + A.icone(a, 76) + '<div><b>' + esc(a.nome) + '</b><small>' + esc(a.sub) + '</small>' +
      '<span class="ct-est2">' + (inst ? "✓ INSTALADO" : "DISPONÍVEL") + '</span></div></div>' +
      '<h3>O QUE FAZ</h3><ul>' + faz.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + '</ul>' +
      '<h3>COMO FUNCIONA</h3><p>' + (inst ?
        "Já está no seu BW APP: aparece em MEUS APPS, no menu e nas galerias. O ícone próprio abre direto nele." :
        "Toque em INSTALAR: ele entra na hora em MEUS APPS, no menu e nas galerias, e ganha ícone próprio. Nada é baixado — o BW APP já traz tudo.") +
      ' Desinstalar só esconde o app; nenhum dado seu é apagado.</p>' +
      '<div class="ct-f-bts">' + (inst ?
        '<a class="bw-btn pri" href="app-inicio.html?app=' + a.id + '">▶ ABRIR</a><button type="button" class="bw-btn" data-f="icone">↗ CRIAR ÍCONE</button>' +
        '<button type="button" class="bw-btn" data-f="tirar">DESINSTALAR</button>' :
        '<button type="button" class="bw-btn pri" data-f="instalar">＋ INSTALAR ' + esc(a.nome) + '</button>') + '</div></div>';
    d.hidden = false; d.setAttribute("data-app", a.id);
  }
  function fechar() { $("ctFolha").hidden = true; $("ctFolha").innerHTML = ""; }

  function instalarApp(a) {
    A.instalar(a.id); desenhar();
    try { if (window.BWConcluir) BWConcluir.aviso("✓ " + a.nome + " instalado"); else aviso("✓ " + a.nome + " instalado"); } catch (e) { }
    if (ponte()) { criarIcone(a.id, true).then(function (ok) { if (ok) aviso("✓ " + a.nome + " instalado · ícone na Área de Trabalho"); }); fechar(); }
    else folha(A.porId(a.id));   // navegador: a folha já mostra ↗ CRIAR ÍCONE (precisa de um toque da pessoa)
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-app].ct-app, [data-f], .ct-abas button, #ctAppBt, #ctFolha");
    if (!t) return;
    if (t.id === "ctFolha" && e.target === t) { fechar(); return; }
    if (t.classList.contains("ct-app")) { folha(A.porId(t.getAttribute("data-app"))); return; }
    if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains("ct-abas")) {
      ABA = t.getAttribute("data-aba"); try { localStorage.setItem("ui_central_aba", ABA); } catch (er) { } desenhar(); return;
    }
    if (t.id === "ctAppBt") {
      if (A.completo()) { criarIcone("app"); return; }
      if (!confirm("Instalar o combo BW APP? Todos os " + A.APPS.length + " apps entram na hora (nada é baixado).")) return;
      A.instalarTudo(); ABA = "meus"; desenhar();
      try { if (window.BWConcluir) BWConcluir.festa(t, "✓ Combo BW APP instalado"); } catch (er) { }
      return;
    }
    var f = t.getAttribute("data-f"), id = $("ctFolha").getAttribute("data-app"), a = A.porId(id);
    if (f === "fechar") fechar();
    else if (f === "instalar" && a) instalarApp(a);
    else if (f === "icone" && a) criarIcone(a.id);
    else if (f === "tirar" && a) {
      if (!confirm("Desinstalar " + a.nome + "? Ele some do menu e das galerias. Seus projetos e dados continuam guardados.")) return;
      A.desinstalar(a.id); tirarIcone(a.id); fechar(); desenhar(); aviso(a.nome + " desinstalado");
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("ctFolha").hidden) fechar(); });
  $("ctBusca").addEventListener("input", desenhar);
  window.addEventListener("bw-apps", desenhar);
  window.addEventListener("storage", function (e) { if (e.key && e.key.indexOf("apps_inst") >= 0) desenhar(); });
  /* ?app=ID abre a folha daquele app (vindo de um link) */
  var q = /[?&]app=([\w-]+)/.exec(location.search); if (q && A.porId(q[1])) setTimeout(function () { folha(A.porId(q[1])); }, 50);
  desenhar();
  window.BWCentral = { desenhar: desenhar, folha: function (id) { if (A.porId(id)) folha(A.porId(id)); }, FAZ: FAZ };
})();
