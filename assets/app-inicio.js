/* INÍCIO DE CADA APP (29/11/2026, dono: "a página principal será reformulada para cada app e suas características… moderno e comercial,
   mantendo a pegada de assistente e scroll"). app-inicio.html?app=ID — o mesmo desenho para todos, com o conteúdo de cada app:
   vitrine (ícone, frase e COMEÇAR), a caixa do assistente com pedidos daquele app, "o que dá para fazer" numa faixa que rola para o lado,
   como funciona em 3 passos, atalhos e os outros apps do pacote. Os números só aparecem nos apps de gestão (lidos no aparelho pelo ambiente.js).
   App novo = UMA entrada em C (mais a linha dele no bw-apps.js). Este arquivo não grava nada e não fala com a internet. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  var SOZINHO = {pdf: 1, orcamento: 1, colagem: 1, negocio: 1, casa: 1, academia: 1, redes: 1};   /* apps que já abrem sem a plataforma (?app=) */
  /* h = frase grande · f = o que é · d = o que dá para fazer [ícone, título, texto] · p = como funciona · a = atalhos [nome, endereço] · q = pedidos ao assistente */
  var C = {
    video: {h: "Edite como profissional, direto no celular ou no PC.", f: "Linha do tempo com camadas, transições, cor, som, chroma e exportação para cada rede.",
      d: [["🎬", "Linha do tempo de verdade", "Camadas, cortes com a lâmina, aparar, encostar e duplicar."], ["🎨", "Cor de cinema", "Correção automática, looks, nós de cor e LUT da sua câmera."], ["🟩", "Chroma e máscara", "Tire o fundo verde e ponha texto atrás da pessoa."], ["🎵", "Som limpo", "Normalizar, reduzir ruído e trilhas da casa sem direitos."], ["🤖", "Decupagem com IA", "A IA aponta os melhores trechos dos seus takes."], ["📤", "Exportar certo", "YouTube, Reels, WhatsApp, telão de LED ou só o áudio."]],
      p: ["Importe os takes e fotos", "Arraste para a linha do tempo e ajuste", "Exporte no formato da rede"], a: [["Abrir o editor", "video.html"], ["Tutoriais de vídeo", "tutoriais.html"]],
      q: ["Como deixo a cor do meu take mais viva?", "Qual o melhor formato para o Reels?", "Me dá ideias de abertura para um aftermovie"]},
    reels: {h: "Reels que prendem a atenção nos 3 primeiros segundos.", f: "Roteiro com IA, ganchos, motions de texto, gráficos e personagens — vídeo pronto no aparelho.",
      d: [["⚡", "Ganchos com nota", "5 aberturas para escolher, com a mais forte marcada."], ["🧩", "Quadro de história", "Cenas ligadas por setas e o MODO DIRETOR."], ["📊", "Gráficos e números", "Contadores, rankings e checklists animados."], ["🧑‍🎤", "Personagens", "Prontos, montados ou a partir da sua foto."]],
      p: ["Diga o assunto", "Escolha o gancho e o estilo", "Gere o vídeo no celular ou no PC"], a: [["Criar um reel", "reels.html"], ["Quadro de história", "reels.html?quadro=1"]],
      q: ["Faça um roteiro de reel sobre transmissão de eventos", "Me dê 5 ganchos para vender meu serviço", "Que tipo de reel engaja mais?"]},
    fotos: {h: "Suas fotos com cara de estúdio, em segundos.", f: "Ajustes, filtros, camadas como no Photoshop, efeitos, molduras da marca e retoque com IA.",
      d: [["✦", "Auto em um toque", "Luz e cor corrigidas sozinhas, em uma ou em todas."], ["🧱", "Camadas e pastas", "Textos, logos, imagens e formas por cima, na ordem que quiser."], ["✨", "Retoque com IA", "Pele suave, cor do cabelo e da roupa, fundo desfocado."], ["🖼", "Minha marca", "Logo, bordas e presets prontos para todo evento."]],
      p: ["Abra as fotos", "Ajuste uma e copie para todas", "Salve em lote, carrossel ou pacote para redes"], a: [["Abrir o editor de fotos", "fotos.html"]],
      q: ["Como aplico minha logo em todas as fotos?", "Que filtro combina com evento corporativo?", "Me sugira um texto para foto de bastidor"]},
    colagem: {h: "Colagens e carrosséis que parecem feitos por designer.", f: "Modelos prontos por nicho, fotos reais de exemplo, animação montando aos poucos e trilhas sem direitos.",
      d: [["🧩", "Modelos por nicho", "Eventos, casamento, loja, academia, imóvel e muito mais."], ["📱", "Carrossel contínuo", "Fotos que atravessam os slides do Instagram."], ["🎞", "Colagem animada", "Montando aos poucos, com música da casa."], ["✂", "Partir para o feed", "3 posts ou grade 3×3 com um toque."]],
      p: ["Escolha o formato e o modelo", "Toque para pôr as fotos", "Baixe as imagens ou o vídeo"], a: [["Criar uma colagem", "colagem.html"], ["Tutorial do carrossel", "tutoriais.html"]],
      q: ["Que modelo de carrossel uso para um casamento?", "Escreva uma legenda para um carrossel de evento", "Quantos slides é o ideal?"]},
    imagem: {h: "Convites, posts e flyers prontos para enviar.", f: "Mais de 100 convites, objetos realistas, letras 3D, animação e vídeo — no seu tamanho de impressão.",
      d: [["💌", "Biblioteca de convites", "Casamento, aniversário, empresa, games, futebol, anime…"], ["🎞", "Convite animado", "Bichinhos, efeitos e música, em MP4 até 4K."], ["🖨", "Pronto para imprimir", "PDF em A4, A5 ou cartão de visita."], ["🔗", "QR code", "Confirmação no WhatsApp, local e redes."]],
      p: ["Escolha o tipo e o modelo", "Preencha os dados", "Baixe em PNG, PDF ou vídeo"], a: [["Abrir o criador", "criador.html"]],
      q: ["Crie o texto de um convite de 15 anos", "Que cores combinam com festa corporativa?", "Escreva a legenda para divulgar um workshop"]},
    motion: {h: "Animações de texto e gráficos sem saber After Effects.", f: "Biblioteca de itens, efeitos de entrada e saída, keyframes e motion automático.",
      d: [["✨", "Motion automático", "Dinâmico, suave ou impacto em um toque."], ["◆", "Keyframes", "Posição, tamanho, giro e opacidade no tempo."], ["📊", "Gráficos vivos", "Barras, rosca, números contando e legendas."], ["🟩", "Fundo para recorte", "Verde, azul ou transparente no app do PC."]],
      p: ["Escolha um modelo ou comece do zero", "Arraste itens e efeitos", "Gere o vídeo e use no editor"], a: [["Abrir o estúdio", "motion.html"]],
      q: ["Que animação uso para mostrar um número de resultado?", "Me ajude a criar uma vinheta de abertura", "Como faço texto aparecer palavra por palavra?"]},
    telas: {h: "Fotos e takes em telas que se mexem na batida.", f: "16 transições de tela, divisões, pacotes prontos e montagem automática no ritmo da música.",
      d: [["🎵", "Corte na batida", "A música manda: o app acha o ritmo sozinho."], ["▦", "Telas divididas", "2, 3, 4 telas, diagonal ou janela."], ["🌀", "Transições de tela", "Persiana, mosaico, cacos, túnel e mais."], ["📺", "Telão de LED", "Qualquer tamanho, até 4K e personalizado."]],
      p: ["Ponha as fotos, os takes e a música", "Toque em MONTAR SOZINHO", "Ajuste e gere o vídeo"], a: [["Abrir as telas", "telas.html"]],
      q: ["Que pacote de transição combina com evento de empresa?", "Quantas fotos para um vídeo de 30 segundos?", "Me sugira uma música animada da casa"]},
    "3d": {h: "Sua marca e o seu palco em 3D.", f: "Logo em relevo, maquete de palco e telão com medidas e resolução, modelos 3D e plano para a sua máquina.",
      d: [["🏅", "Logo 3D", "Ouro, prata, cromado — em vídeo ou PNG transparente."], ["🎤", "Palco e LED", "Painéis, pitch, treliça e a resolução em pixels."], ["📐", "Planta em PDF", "Ficha técnica e vistas para o fornecedor."], ["🧊", "Modelos 3D", "Abra GLB, OBJ e STL e ilumine."]],
      p: ["Diga o que vai fazer", "Monte a logo, o palco ou o modelo", "Gere o vídeo, o PNG ou a planta"], a: [["Abrir o estúdio 3D", "3d.html"]],
      q: ["Qual a resolução de um telão 10×5 P3.9?", "Como faço minha logo girar em 3D?", "Que pitch de LED uso para um auditório?"]},
    album: {h: "Álbuns em 3D que encantam o cliente.", f: "Modelos prontos: troque as fotos e o vídeo se monta — carrossel, livro, varal, fotolivro e efeitos.",
      d: [["📖", "Livro que vira a página", "Fotolivros com capa e várias fotos por página."], ["🎠", "3D em movimento", "Anel, carrossel, faixa curva, cascata e mais."], ["🎵", "Na batida", "Tempo por foto ou no ritmo da música."], ["⤢", "Qualquer tela", "Story, 16:9, 21:9 ou o tamanho do telão."]],
      p: ["Ponha as fotos", "Role os modelos e escolha", "Gere o vídeo e entregue"], a: [["Abrir o álbum 3D", "album3d.html"]],
      q: ["Que modelo de álbum uso para um casamento?", "Escreva a mensagem de entrega do álbum ao cliente", "Quantas fotos ficam bem num fotolivro?"]},
    personagens: {h: "Personagens que vivem nas suas histórias.", f: "Crie com o agente, use os prontos em 5 ângulos e leve para reels e quadros de história.",
      d: [["🗣", "Criar conversando", "Descreva e o agente monta a ficha e o prompt."], ["🧍", "Prontos em 5 ângulos", "Frente, perfil, costas, rosto e ação."], ["👗", "Variações", "Roupas e acessórios do mesmo personagem."], ["🔗", "Em todo lugar", "Reels, quadro de história e editor de vídeo."]],
      p: ["Descreva o personagem", "Gere a imagem ou use um pronto", "Use nas histórias"], a: [["Abrir personagens", "personagens.html"]],
      q: ["Crie um mascote para uma produtora de vídeo", "Que personagem combina com um tutorial?", "Me dê um nome para o meu mascote"]},
    prompt: {h: "O prompt certo para cada trend.", f: "Biblioteca de trends com prompt, onde fazer e como — e análise do print que você mandar.",
      d: [["🔥", "Trends prontas", "Boneco 3D, polaroid, miniatura, estúdio anos 80…"], ["📸", "Analise um print", "Mande a imagem e receba o prompt para refazer."], ["🎥", "Vídeo com IA", "Guias por nicho: produto, comida, imóvel, logo."], ["⧉", "Copiar e usar", "Prompt em inglês com [COLCHETES] para personalizar."]],
      p: ["Escolha a trend ou mande o print", "Copie o prompt", "Abra a IA indicada e gere"], a: [["Abrir a biblioteca", "promptia.html"]],
      q: ["Qual trend está em alta para empresas?", "Me ajude a adaptar um prompt para o meu negócio", "Que IA uso para vídeo de produto?"]},
    presskit: {h: "Sua apresentação profissional em um PDF que impressiona.", f: "Press kit para atores, freelancers, músicos, palestrantes e criadores — montado enquanto você fala.",
      d: [["🎙", "Conte sobre você", "Fale e o texto se monta corrigido."], ["🖼", "Fotos enquadradas", "Ajuste, efeitos e melhoria com IA sem mudar o rosto."], ["🌐", "Em 3 idiomas", "Português, inglês e espanhol."], ["🔗", "Link e vídeo", "Página para compartilhar e vídeo do kit."]],
      p: ["Escolha o modelo da sua profissão", "Preencha ou fale", "Baixe o PDF ou compartilhe o link"], a: [["Abrir o press kit", "presskit.html"]],
      q: ["Escreva minha bio de cinegrafista em 3 linhas", "O que não pode faltar num press kit?", "Traduza minha apresentação para o inglês"]},
    texto: {h: "Textos prontos para o seu negócio.", f: "Legendas, ideias, e-mails para clientes, resumos, revisão e tradução.",
      d: [["📣", "Legenda de post", "Com o tom da sua marca e chamada no fim."], ["💡", "Ideias", "Pautas de conteúdo para a semana."], ["✉", "E-mail ao cliente", "Proposta, cobrança gentil, agradecimento."], ["✔", "Revisar e traduzir", "Sem erro e em outros idiomas."]],
      p: ["Escolha o tipo de texto", "Diga o assunto", "Copie e use"], a: [["Abrir o assistente de texto", "assistente.html"]],
      q: ["Escreva uma legenda para divulgar minha agenda", "Faça um e-mail de cobrança educado", "Me dê 7 ideias de post para a semana"]},
    legendas: {h: "Transforme fala em texto e legenda.", f: "Transcrição de áudio e vídeo com legendas .srt e .vtt — na nuvem ou no aparelho.",
      d: [["🎧", "Transcrição rápida", "Minutos de áudio em segundos."], ["💬", "Legendas prontas", ".srt e .vtt para YouTube e editores."], ["🎙", "Gravar na hora", "Direto do microfone."], ["🔒", "Modo privado", "Transcrever sem o áudio sair do aparelho."]],
      p: ["Envie ou grave o áudio", "Espere a transcrição", "Baixe o texto ou a legenda"], a: [["Abrir a transcrição", "transcricao.html"]],
      q: ["Como ponho legenda no meu vídeo?", "Resuma uma transcrição em tópicos", "Qual o melhor formato de legenda para o Reels?"]},
    orcamento: {h: "Orçamentos que fecham negócio.", f: "Proposta e recibo com a sua marca em PDF e Word, Pix, assinatura digital — aprovado vira evento.",
      d: [["⚡", "Botões do que você faz", "Um toque soma o serviço com o texto pronto."], ["🧾", "PDF e Word", "Com logo, cores e QR do Pix com valor."], ["🔏", "Assinatura digital", "Certificado A1 sem sair do aparelho."], ["✅", "Aprovou, virou evento", "Cliente, evento e recibo criados sozinhos."]],
      p: ["Escolha o cliente e os serviços", "Confira o valor e a condição", "Envie e acompanhe a aprovação"], a: [["Novo orçamento", "propostas.html"], ["Calculadora de preço", "preco.html"]],
      q: ["Monte um orçamento de transmissão ao vivo", "Quanto cobrar por uma diária de videomaker?", "Escreva a condição de pagamento 50/50"]},
    negocio: {h: "A sua empresa organizada, com números que dizem o que fazer.", f: "Lançamentos PJ, agenda, painel financeiro e indicadores: ponto de equilíbrio, margens e serviços que mais dão lucro.",
      d: [["📊", "Indicadores", "Lucro, ponto de equilíbrio e no que apostar."], ["＋", "Lançamentos", "Entradas, saídas, cachês e fixos num lugar só."], ["🗓", "Agenda da empresa", "Eventos, contas e retornos de clientes."], ["▤", "Painel PJ", "Receita, clientes e planilha para o contador."]],
      p: ["Lance o que entra e sai", "Cadastre os eventos e os custos fixos", "Veja os indicadores e decida"], a: [["Minha empresa", "negocio.html"], ["Lançamentos PJ", "lancamentos.html?a=pj"], ["Indicadores", "indicadores.html"], ["Painel PJ", "financeiro-painel.html?a=pj"]],
      q: ["Como está o lucro da empresa este mês?", "Lança uma saída de 300 de anúncio", "Qual serviço me dá mais margem?"]},
    casa: {h: "O dinheiro da casa no controle, sem planilha.", f: "Lançamentos PF, contas a pagar, orçamento familiar e reserva — com lembretes e painel.",
      d: [["🏠", "Orçamento familiar", "Receitas e gastos por categoria."], ["🔔", "Contas a pagar", "Vencimentos na agenda e no sino."], ["🏦", "Reserva", "Quanto já guardou e quanto falta."], ["▤", "Painel PF", "Para onde foi o dinheiro da família."]],
      p: ["Lance os gastos e receitas", "Cadastre as contas fixas", "Acompanhe o painel"], a: [["Minha casa", "casa.html"], ["Lançamentos PF", "lancamentos.html?a=pf"], ["Contas a pagar", "contas.html"], ["Painel PF", "financeiro-painel.html?a=pf"]],
      q: ["Quanto gastei com mercado este mês?", "Lança a conta de luz de 180 dia 20", "Como monto uma reserva de emergência?"]},
    eventos: {h: "Cada evento com dossiê, equipe e resultado.", f: "Ficha completa, escala da equipe em PDF, presença por link, checklist, custos e fotos privadas.",
      d: [["📁", "Dossiê do evento", "Tudo do evento num lugar, em PDF."], ["👥", "Equipe e escala", "Quem vai, veículos e confirmação de presença."], ["💸", "Custos e cachês", "O resultado de cada evento na hora."], ["🖼", "Galeria do cliente", "Fotos privadas por link secreto."]],
      p: ["Crie o evento", "Monte a equipe e avise", "Lance os custos e feche o resultado"], a: [["Eventos", "eventos.html"], ["Gestão de pessoas", "equipe.html"]],
      q: ["Que eventos tenho esta semana?", "Lembra a equipe do evento de sábado", "Qual foi o resultado do último evento?"]},
    crm: {h: "Nenhum cliente esquecido.", f: "Funil de vendas, agente que diz quem chamar hoje, link de pedido de orçamento e indicadores.",
      d: [["🧲", "Funil", "Do primeiro contato ao fechado, arrastando."], ["🤖", "Agente de vendas", "A fila do dia com a mensagem pronta."], ["🔗", "Link de orçamento", "O cliente pede e cai no seu funil."], ["📈", "Resultados", "Conversão, motivos de perda e redes."]],
      p: ["Cadastre o contato", "Siga a fila do agente", "Feche e vire evento"], a: [["Painel do CRM", "crm.html"], ["Funil", "captacao.html"], ["Resultados", "resultados.html"]],
      q: ["Quem devo chamar hoje?", "Escreva uma mensagem de retorno para um cliente", "Por que estou perdendo orçamentos?"]},
    leitor: {h: "Fotografou, lançou.", f: "Lê boleto, conta, PIX e comprovante por foto ou PDF e lança no lugar certo.",
      d: [["📷", "Foto ou PDF", "Valor, vencimento e empresa lidos sozinhos."], ["🔢", "Código do boleto", "Conferido pelos dígitos do banco."], ["🧭", "Lugar certo", "Conta a pagar, casa, negócio ou evento."], ["⚠", "Conta repetida", "Avisa antes de lançar duas vezes."]],
      p: ["Tire a foto ou envie o PDF", "Confira o que foi lido", "Lance"], a: [["Ler uma conta", "leitor.html"]],
      q: ["Como leio um boleto pelo celular?", "Lança este comprovante no evento", "Quais contas vencem esta semana?"]},
    pdf: {h: "Tudo de PDF, sem mandar arquivo para ninguém.", f: "Juntar, separar, assinar, converter fotos e marca d'água — tudo no seu aparelho.",
      d: [["➕", "Juntar", "Vários PDFs em um, na ordem que quiser."], ["✂", "Separar", "Só as páginas que precisa."], ["✍", "Assinar", "Com o dedo ou com certificado digital."], ["🖼", "Fotos em PDF", "Vê na hora, a folha fica reta sozinha e o texto mais nítido."]],
      p: ["Escolha o que fazer", "Ponha os arquivos", "Baixe o PDF pronto"], a: [["Abrir o PDF", "pdf.html"]],
      q: ["Como assino um contrato em PDF?", "Junto vários recibos num PDF só?", "Como deixo o PDF mais leve?"]},
    invest: {h: "Seus investimentos e moedas num painel só.", f: "Carteira com cotações ao vivo, milhas, renda fixa, ações, câmbio e simuladores.",
      d: [["📈", "Carteira", "Aplicado, valor de hoje e resultado de cada um."], ["💱", "Câmbio ao vivo", "Cotação, comparador, conversor e alertas."], ["✈", "Milhas", "Quanto valem os seus pontos hoje."], ["🧮", "Simuladores", "Poupança × CDB × Tesouro."]],
      p: ["Lance aplicações e saldos", "Acompanhe o painel", "Simule antes de decidir"], a: [["Painel de investimentos", "investimentos-painel.html"], ["Câmbio", "cambio.html"], ["Milhas", "milhas.html"]],
      q: ["Quanto rende 10 mil no CDB?", "Quanto vale o dólar hoje?", "Lança 100 cotas a 10 reais cada"]},
    redes: {h: "Suas redes sociais em números, num lugar só.", f: "Instagram, YouTube, TikTok e Facebook lado a lado: seguidores, alcance, visualizações, engajamento e o resultado de cada post — para saber o que repetir.",
      d: [["📈", "Indicadores por rede", "Seguidores, alcance, visualizações e interações, mês a mês."], ["🏆", "O que está funcionando", "Formato que mais engaja, melhor dia e o post campeão."], ["🧾", "Cada post", "Lista com os números de cada post, para ordenar e comparar."], ["📋", "Colar relatório (PRO)", "Cole o relatório e o assistente preenche; você confere antes de lançar."]],
      p: ["Lance os números do mês ou um post", "Veja o que mais engaja", "Repita o que funciona"], a: [["Abrir Redes sociais", "redes.html"], ["Indicadores do CRM", "resultados.html"], ["Marketing", "marketing.html"]],
      q: ["Abre redes sociais", "Qual formato engaja mais?", "Como melhorar o alcance dos meus Reels?"]},
    academia: {h: "Aprenda IA do jeito que dá para usar amanhã.", f: "Trilhas curtas e grátis: IA do zero, negócios, redes sociais, automações, agentes de escritório e Reels — cada aula termina com FAÇA AGORA NA BW.",
      d: [["🧠", "IA do zero", "Como pedir bem, onde a IA erra e como cuidar dos seus dados."], ["💼", "IA nos negócios", "Orçamentos, contas sem digitar e os números que decidem."], ["📱", "Redes sociais", "Ideias, legendas, carrosséis, imagens e ser recomendado pelas IAs."], ["⚙️", "Automações", "Gatilho e ação, avisos e pedidos que entram sozinhos."], ["🗂", "Agentes de escritório", "Um assistente que faz e te mostra antes de gravar."], ["🎬", "Reels com IA", "Gancho, decupagem e vídeo com IA sem queimar dinheiro."]],
      p: ["Escolha uma trilha", "Leia a aula e faça o teste rápido", "Toque em FAÇA AGORA e use na hora"], a: [["Abrir a academia", "academia.html"], ["Tutoriais", "tutoriais.html"], ["Canal no YouTube", "https://www.youtube.com/channel/UC18zm8sQxqiCTjPJpKrsbLg"]],
      q: ["Por onde começo a usar IA no meu negócio?", "Como escrevo um bom pedido para a IA?", "Que tarefa da minha empresa dá para automatizar?"]},
  };
  var m = /[?&]app=([\w-]+)/.exec(location.search), ID = m && C[m[1]] ? m[1] : "", A = null;
  function app() { return window.BWApps && BWApps.porId ? BWApps.porId(ID) : null; }
  function comApp(h) { if (/^https?:/.test(h)) return h; return SOZINHO[ID] ? h + (h.indexOf("?") >= 0 ? "&" : "?") + "app=" + ID : h; }
  function desenhar() {
    var box = $("aiCorpo"); if (!box) return;
    if (!ID) { box.innerHTML = '<p class="ai-vazio">App não encontrado. <a href="central.html">Abrir o BW HUB PRO</a></p>'; return; }
    var c = C[ID]; A = app() || {nome: "BW " + ID.toUpperCase(), cor: "#E8B54A", cor2: "#8A5E0A", abrir: (c.a[0] || ["", "index.html"])[1], g: ""};
    var cor = A.cor, ico = "icons/apps/" + ID + "/192.png", inicio = comApp(c.a[0][1]);
    document.documentElement.style.setProperty("--ai-cor", cor); document.documentElement.style.setProperty("--ai-cor2", A.cor2 || cor);
    document.title = A.nome + " — Brightway";
    var irmaos = (window.BWApps && BWApps.APPS ? BWApps.APPS : []).filter(function (x) { return x.g === A.g && x.id !== ID && C[x.id]; });
    box.innerHTML =
      '<section class="ai-hero"><div class="ai-luz" aria-hidden="true"></div><div class="ai-ico"><img src="' + ico + '" alt=""></div>' +
        '<small class="ai-nome">' + esc(A.nome) + '</small><h1>' + esc(c.h) + '</h1><p>' + esc(c.f) + '</p>' +
        '<div class="ai-cta"><a class="bw-btn pri" id="aiComecar" href="' + esc(inicio) + '">▶ COMEÇAR AGORA</a><a class="bw-btn" href="bwapp.html?a=' + ID + '&ficar=1">↓ ÍCONE NA TELA</a></div></section>' +
      (ID === "negocio" || ID === "casa" ? '<section class="ai-sec"><h2>COMO ESTÁ ' + (ID === "negocio" ? "A EMPRESA" : "A CASA") + ' ESTE MÊS</h2><div class="amb-kpis" id="ambKpis" aria-live="polite"></div></section>' : "") +
      '<section class="ai-sec"><h2>PEÇA AO ASSISTENTE</h2><div class="bp-pede" id="bwPede" aria-label="Pedir ao assistente"></div>' +
        '<div class="ai-chips">' + c.q.map(function (q) { return '<button type="button" class="ai-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join("") + '</div></section>' +
      '<section class="ai-sec"><h2>O QUE DÁ PARA FAZER</h2><div class="ai-faixa" id="aiFaixa">' + c.d.map(function (d, i) {
        return '<article class="ai-card" style="--i:' + i + '"><i aria-hidden="true">' + d[0] + '</i><b>' + esc(d[1]) + '</b><p>' + esc(d[2]) + '</p></article>'; }).join("") + '</div></section>' +
      '<section class="ai-sec"><h2>COMO FUNCIONA</h2><ol class="ai-passos">' + c.p.map(function (p, i) { return '<li><em>' + (i + 1) + '</em><span>' + esc(p) + '</span></li>'; }).join("") + '</ol></section>' +
      '<section class="ai-sec"><h2>ATALHOS</h2><div class="ai-atalhos">' + c.a.map(function (x) { return '<a class="ai-at" href="' + esc(comApp(x[1])) + '"' + (/^https?:/.test(x[1]) ? ' target="_blank" rel="noopener"' : '') + '><span>' + esc(x[0]) + '</span><i aria-hidden="true">→</i></a>'; }).join("") +
        '<a class="ai-at" href="tutoriais.html"><span>Tutoriais passo a passo</span><i aria-hidden="true">→</i></a></div></section>' +
      (irmaos.length ? '<section class="ai-sec"><h2>' + esc(({criar: "PACOTE CRIAÇÃO", docs: "PACOTE DOCUMENTOS", gestao: "PACOTE GESTÃO"})[A.g] || "OUTROS APPS") + '</h2><div class="ai-faixa ai-apps">' + irmaos.map(function (x) {
        return '<a class="ai-app" href="app-inicio.html?app=' + x.id + '"><img src="icons/apps/' + x.id + '/192.png" alt=""><b>' + esc(x.nome.replace(/^BW /, "")) + '</b><small>' + esc(x.sub || "") + '</small></a>'; }).join("") + '</div></section>' : "") +
      '<p class="ai-rodape">' + esc(A.nome) + ' faz parte do BW APP · <a href="central.html">BW HUB PRO</a></p>';
    if (ID === "negocio" || ID === "casa") { document.documentElement.setAttribute("data-amb", ID === "negocio" ? "pj" : "pf"); var s = document.createElement("script"); s.src = "assets/ambiente.js?v=1"; document.body.appendChild(s); }
    var p = document.createElement("script"); p.src = "assets/bw-pede.js?v=8"; document.body.appendChild(p);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-q]"); if (!b) return;
    var tx = document.getElementById("bpTexto"); if (tx) { tx.value = b.getAttribute("data-q"); tx.dispatchEvent(new Event("input")); tx.focus(); }
  });
  window.BWAppInicio = {conteudo: C, desenhar: desenhar, id: function () { return ID; }};
  /* o catálogo (bw-apps.js) chega pelo layout.js — espera um pouco por ele para mostrar os apps do mesmo pacote */
  var n = 0; (function t() { if (window.BWApps || n++ > 20) return desenhar(); setTimeout(t, 60); })();
})();
