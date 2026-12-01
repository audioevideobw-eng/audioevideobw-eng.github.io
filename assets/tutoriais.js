/* TUTORIAIS (25/11/2026, Claude — pedido do dono): "uma aba só com tutoriais, passo a passo, com vídeos de demonstração, explicações
   simples e objetivas e muito organizado". Catálogo em TUT (tutorial novo = um item na lista). Cada passo tem uma TELA desenhada
   e o PLAYER mostra a demonstração num CELULAR desenhado (iPhone ou Android): o dedo toca, abre a folha, arrasta a lista e digita.
   Item com `video` (MP4 nosso em assets/tutoriais/) mostra também a gravação de tela. Tutorial com `conectar` traz o painel de
   conexão de verdade (assets/minhas-ias.js) — dá para conectar ali mesmo, sem sair da página. Não lê nem grava dados da conta. */
(function () {
  "use strict";
  var CATS = [
    { id: "comecar", ic: "🚀", nome: "COMEÇAR", cor: "#4C8DFF" },
    { id: "ias", ic: "🔌", nome: "CONECTAR MINHAS IAS", cor: "#E8B54A" },
    { id: "video", ic: "🎬", nome: "EDITOR DE VÍDEO", cor: "#FF5C8A" },
    { id: "fotos", ic: "📸", nome: "FOTOS E ARTES", cor: "#B07CFF" },
    { id: "gestao", ic: "💼", nome: "GESTÃO", cor: "#2FD08A" },
    { id: "ferramentas", ic: "🧰", nome: "FERRAMENTAS", cor: "#FF9F43" }
  ];
  var BW = function (p) { return "Brightway · " + p; };
  /* Cada passo: t (título), d (explicação, também é o que a NARRAÇÃO lê) e, conforme o passo:
     • SEM `tela` = passo NA BRIGHTWAY: a demonstração usa as TELAS DE VERDADE fotografadas por docs/tutoriais/capturar.py
       (assets/tutoriais/*.webp + quadros.js, roteiro do passo com o MESMO índice). Mudou a página? Rode o capturar de novo.
     • COM `tela` = passo FORA da Brightway (site da Cloudflare/Google, aviso do Android, Safari): desenhado, com o selo "tela ilustrativa".
       app: "site" (navegador com endereço `url`) ou "sistema"; itens ("# TÍTULO" = seção, "* TEXTO" = botão principal), alvo = linha tocada;
       abre: "topo" + folha {titulo, itens, alvo} = folha que sobe; campo {rot, texto} = o dedo digita.
     `ensina` = o que a narração promete no começo: "Olá, sou o seu assistente virtual e vou te ensinar a <ensina>." */
  var TUT = [
    { id: "central", cat: "comecar", ic: "🧩", titulo: "Instalar e abrir apps no BW HUB PRO", ensina: "instalar e abrir os apps no BW HUB PRO", min: 3, nivel: "Fácil",
      resumo: "O BW HUB PRO mostra os apps que você usa e os que pode instalar. Instalar não baixa nada e não apaga dado nenhum.",
      link: ["central.html", "ABRIR O BW HUB PRO"],
      passos: [
        { t: "Abra o BW HUB PRO", d: "Na barra de baixo, toque em MAIS, arraste o menu para cima e toque em BW HUB PRO." },
        { t: "Veja os seus apps", d: "Em MEUS APPS ficam os apps que você já usa, separados em pacotes: criação, documentos e gestão. Cada um tem o ícone próprio." },
        { t: "Escolha um app novo", d: "Toque em DISPONÍVEIS e toque no app que quer conhecer. No exemplo, BW COLAGEM. A folha mostra o que ele faz e como funciona." },
        { t: "Toque em INSTALAR", d: "Na folha, toque em INSTALAR. O app entra na hora no menu e nas galerias. Desinstalar só esconde: seus projetos ficam guardados." },
        { t: "Abra o app", d: "Toque em ABRIR. Ele abre na página de começo dele, com o que dá para fazer, os passos e o assistente." },
        { t: "Crie o ícone na tela", d: "Na folha do app, toque em CRIAR ÍCONE. No celular, siga o passo a passo para pôr o ícone na tela de início. No computador, o ícone vai para a Área de Trabalho." },
        { t: "Quer tudo? O combo BW APP", d: "No alto do BW HUB PRO, toque em INSTALAR O COMBO BW APP e confirme: todos os apps entram de uma vez." }
      ] },
    { id: "instalar-app", cat: "comecar", ic: "📲", titulo: "Instalar o app BW", ensina: "instalar o app BW no seu aparelho", min: 3, nivel: "Fácil",
      resumo: "No computador, no Android ou no iPhone — cada um tem o seu jeito.",
      precisa: ["Internet", "Uns 3 minutos"],
      link: ["downloads.html", "ABRIR DOWNLOADS"],
      passos: [
        { t: "Abra o menu em MAIS", d: "Na barra de baixo, toque em MAIS. O menu sobe: arraste até DOWNLOADS e toque." },
        { t: "Android: toque em BAIXAR PARA ANDROID", d: "Na página de downloads, role até o App BW para Android e toque em BAIXAR PARA ANDROID." },
        { t: "Android: permita a instalação", d: "O Android pergunta se pode instalar apps desta fonte. Ligue a chave só para este arquivo e toque em INSTALAR.",
          tela: { app: "sistema", titulo: "Instalar apps desconhecidos", itens: ["Chrome", "Permitir desta fonte  ⏽", "* INSTALAR"], alvo: 2 } },
        { t: "iPhone: adicione à tela de início", d: "No iPhone, abra o site no Safari, toque em Compartilhar, arraste a lista e toque em Adicionar à Tela de Início.",
          tela: { app: "site", url: "audioevideobw-eng.github.io", titulo: "Brightway", topo: ["", "⬆"], itens: ["# BRIGHTWAY", "Seu software inteligente", "ENTRAR"],
            abre: "topo", folha: { titulo: "Compartilhar", itens: ["Copiar", "Adicionar à Lista de Leitura", "Adicionar aos Favoritos", "Buscar na Página", "Imprimir", "Adicionar à Tela de Início", "Editar Ações…"], alvo: 5 } } }
      ] },
    { id: "tela-inicial", cat: "comecar", ic: "🤖", titulo: "Conhecendo a tela inicial", ensina: "usar a tela inicial da Brightway", min: 2, nivel: "Fácil",
      resumo: "O robô, as quatro telas, a caixa de pedidos e o menu.",
      link: ["./", "IR PARA O INÍCIO"],
      passos: [
        { t: "Toque numa tela para entrar", d: "Em volta do robô ficam MEU NEGÓCIO, GESTÃO DE CASA, MARKETING e FERRAMENTAS. Passe o dedo para o lado para girar e toque numa delas para entrar." },
        { t: "Peça pela caixa do assistente", d: "Embaixo do robô fica a caixa de pedido: escreva ou fale e toque na seta. No exemplo, gastei 50 no almoço vira um cartão de gasto da casa, com o valor e a data: o assistente sempre mostra o cartão e só lança quando você toca em LANÇAR." },
        { t: "Menu e configurações", d: "Toque em MAIS, arraste o menu e entre em CONFIGURAÇÕES: os seus dados, a aparência e as suas IAs." }
      ] },
    { id: "meu-assistente", cat: "comecar", ic: "🧑‍💻", titulo: "Deixar o assistente do seu jeito", ensina: "deixar o assistente do seu jeito", min: 2, nivel: "Fácil",
      resumo: "Nome, visual, cor e voz do assistente que te ajuda em todas as páginas.",
      link: ["meu-assistente.html", "ABRIR MEU ASSISTENTE"],
      passos: [
        { t: "Abra MEU ASSISTENTE", d: "Toque em MAIS, entre em CONFIGURAÇÕES e toque em MEU ASSISTENTE." },
        { t: "Dê um nome", d: "Escreva o nome que quiser no campo NOME DO ASSISTENTE. Ele passa a se apresentar assim em todas as páginas." },
        { t: "Escolha o visual e a cor", d: "Toque no modelo, ROBÔ, ROBÔ REDONDO, ELA ou ELE, e depois numa cor. O botão do canto muda na hora." },
        { t: "Escolha a voz", d: "Em VOZ, escolha masculina ou feminina e toque em OUVIR A VOZ. Também dá para mudar o tom e a velocidade." }
      ] },

    { id: "limites-ias", cat: "ias", ic: "⚖️", titulo: "Usar com limite ou com a minha conta?", ensina: "escolher entre o limite da plataforma e a sua própria conta de IA", min: 2, nivel: "Leitura",
      resumo: "Entenda os limites do dia e quando vale conectar a sua própria conta.",
      texto: [
        "As IAs de IMAGEM e de DECUPAGEM já funcionam sem configurar nada, usando a conta da plataforma. Cada pessoa tem um limite por dia: 15 imagens e 200 análises de decupagem. Para a maioria, isso basta.",
        "Se você usa muito, pode CONECTAR A SUA CONTA (grátis) da Cloudflare (imagens) e do Google (decupagem). Aí o uso vai para a sua conta e não conta no limite da plataforma.",
        "Conectada, você escolhe a qualquer momento: USAR MINHA CONTA ou USAR A DA PLATAFORMA. Não precisa desconectar.",
        "A sua chave fica só no aparelho onde você conectou — não vai para a sua conta Brightway nem fica guardada em servidor. Em outro aparelho, conecte de novo (leva 1 minuto).",
        "O assistente e as IAs de texto continuam com a conta da plataforma (60 pedidos por dia para cada pessoa)."
      ],
      passos: [
        { t: "Vá às Configurações", d: "Toque em MAIS, arraste o menu e toque em CONFIGURAÇÕES." },
        { t: "Ache MINHAS IAS", d: "Role até MINHAS IAS. Para conectar, toque em ABRIR A CLOUDFLARE, para imagens, ou em ABRIR O GOOGLE AI STUDIO, para a decupagem." },
        { t: "Escolha qual usar", d: "Depois de conectar, toque em USAR MINHA CONTA ou em USAR A DA PLATAFORMA. Dá para trocar a qualquer hora." }
      ] },
    { id: "conectar-cloudflare", cat: "ias", ic: "🎨", titulo: "Imagens com IA: conectar a minha Cloudflare", ensina: "conectar a sua conta da Cloudflare para criar imagens", min: 3, nivel: "Fácil", conectar: "cf",
      resumo: "Crie um token grátis na Cloudflare e cole aqui. O app descobre o resto sozinho.",
      precisa: ["Uma conta grátis na Cloudflare (sem cartão)", "Uns 3 minutos"],
      passos: [
        { t: "Abra a Cloudflare pelo botão", d: "Em CONFIGURAÇÕES, em MINHAS IAS, ou no painel aqui embaixo, toque em ABRIR A CLOUDFLARE. Ela abre numa aba nova." },
        { t: "Entre ou crie a conta", d: "Se ainda não tem conta, toque em Sign up e crie uma grátis: é só e-mail e senha.",
          tela: { app: "site", url: "dash.cloudflare.com", titulo: "Cloudflare", itens: ["# Log in", "E-mail", "Senha", "* Log in", "Sign up"], alvo: 3 } },
        { t: "Toque em Use REST API", d: "O link já cai em Workers AI. Arraste até Use REST API e toque.",
          tela: { app: "site", url: "dash.cloudflare.com · Workers AI", titulo: "Workers AI", topo: ["☰", ""], itens: ["# Workers AI", "Overview", "Models", "Playground", "Usage", "AI Gateway", "Use REST API"], alvo: 6 } },
        { t: "Crie o token", d: "Toque em Create a Workers AI API Token, confira os dados e toque em Create API Token.",
          tela: { app: "site", url: "dash.cloudflare.com · REST API", titulo: "Use REST API", itens: ["# Get API token", "* Create a Workers AI API Token", "# Get Account ID", "Account ID"], alvo: 1 } },
        { t: "Copie o token", d: "Toque em Copy API Token. Guarde também num lugar seguro: a Cloudflare não mostra de novo inteiro.",
          tela: { app: "site", url: "dash.cloudflare.com · token criado", titulo: "Token criado", itens: ["# Your API token", "••••••••••••••••", "* Copy API Token", "Account ID"], alvo: 2 } },
        { t: "Volte e toque em COLAR", d: "Volte para a Brightway e toque em COLAR. A plataforma confere e conecta sozinha: aparece SUA CONTA CONECTADA." }
      ],
      duvidas: [
        ["Vou pagar alguma coisa?", "Não. A conta grátis da Cloudflare dá uma cota diária de IA sem cartão. Se acabar, a imagem avisa e volta a funcionar no dia seguinte (ou use a da plataforma)."],
        ["Apareceu \"não consegui descobrir o ID da sua conta\".", "Na mesma tela do token, em Get Account ID, copie o Account ID (32 letras e números) e cole no campo que apareceu."],
        ["Apaguei o token no site da Cloudflare.", "Aqui, toque em DESCONECTAR e conecte um token novo."]
      ] },
    { id: "conectar-gemini", cat: "ias", ic: "🎬", titulo: "Decupagem com IA: conectar o meu Google Gemini", ensina: "conectar a sua conta do Google Gemini para a decupagem", min: 2, nivel: "Fácil", conectar: "gemini",
      resumo: "Crie a chave grátis no Google AI Studio e cole aqui. Conecta sozinho.",
      precisa: ["Uma conta Google", "Uns 2 minutos"],
      passos: [
        { t: "Abra o Google AI Studio", d: "Em MINHAS IAS, ou no painel aqui embaixo, toque em ABRIR O GOOGLE AI STUDIO e entre com a sua conta Google." },
        { t: "Aceite os termos", d: "Na primeira vez o Google pede para aceitar os termos e já cria um projeto. É só aceitar.",
          tela: { app: "site", url: "aistudio.google.com/apikey", titulo: "Google AI Studio", itens: ["# Termos de Serviço", "Li e aceito", "* Aceitar"], alvo: 2 } },
        { t: "Create API key", d: "Na página API Keys, toque em Create API key.",
          tela: { app: "site", url: "aistudio.google.com/apikey", titulo: "API Keys", topo: ["☰", ""], itens: ["# API Keys", "* Create API key", "Projects"], alvo: 1 } },
        { t: "Copie a chave", d: "Toque no ícone de copiar ao lado da chave nova.",
          tela: { app: "site", url: "aistudio.google.com/apikey", titulo: "API Keys", itens: ["# Chave criada", "••••••••••••", "⧉ Copiar"], alvo: 2 } },
        { t: "Volte e toque em COLAR", d: "Volte para a Brightway e toque em COLAR. Ela confere com o Google e conecta sozinha." }
      ],
      duvidas: [
        ["É grátis?", "O Google tem um nível grátis com limite por minuto e por dia. No plano grátis ele pode usar o que você envia para melhorar os produtos dele; com faturamento ativo no projeto, não."],
        ["O botão Create API key está apagado.", "A sua conta não tem permissão naquele projeto (comum em contas de empresa). Use uma conta Google pessoal ou peça permissão ao administrador."],
        ["Quero voltar a usar a da plataforma.", "Toque em USAR A DA PLATAFORMA. A chave continua salva para quando quiser."]
      ] },

    { id: "motion", cat: "video", ic: "✨", titulo: "Animar textos no ESTÚDIO DE MOTION", ensina: "usar um modelo pronto do Estúdio de motion e mudar a animação", min: 3, nivel: "Fácil",
      resumo: "Escolha um modelo, veja tocando, troque a entrada de um item e exporte o vídeo.",
      link: ["motion.html", "ABRIR O ESTÚDIO DE MOTION"],
      passos: [
        { t: "Abra o ESTÚDIO DE MOTION", d: "Na barra de baixo, toque em MARKETING. Abra o bloco MOTION e toque em ESTÚDIO DE MOTION." },
        { t: "Escolha um modelo", d: "No alto, toque em MODELOS e escolha um. No exemplo, TÍTULO DE IMPACTO MAIS NÚMERO: o emoji, o título e o número contando já entram animados." },
        { t: "Veja tocando", d: "Toque no botão de tocar embaixo da tela. Cada barra da linha do tempo é um item, e a agulha mostra o momento do vídeo." },
        { t: "Troque a animação", d: "Toque na barra de um item para escolher. Na faixa de baixo, toque em ENTRADA e escolha outro jeito de entrar, como Elástico. A tela já mostra o novo movimento." },
        { t: "Exporte o vídeo", d: "Toque em EXPORTAR, escolha o fundo e a qualidade e toque em GERAR NESTE APARELHO. No computador, dá para gerar no app BW, até com fundo transparente." }
      ] },
    { id: "telas", cat: "video", ic: "🎞️", titulo: "Fotos e vídeos nas TELAS EM MOVIMENTO", ensina: "montar um vídeo com transições nas telas em movimento", min: 3, nivel: "Fácil",
      resumo: "Ponha as fotos e a música, escolha o estilo e o app monta o vídeo cortando na batida.",
      link: ["telas.html", "ABRIR AS TELAS EM MOVIMENTO"],
      passos: [
        { t: "Abra as TELAS EM MOVIMENTO", d: "Na barra de baixo, toque em MARKETING. Abra o bloco MOTION e toque em TELAS EM MOVIMENTO." },
        { t: "Ponha as fotos e os vídeos", d: "Em FOTOS E TAKES, toque em ESCOLHER e escolha os arquivos. A ordem deles é a ordem do vídeo; as setas embaixo de cada um mudam a ordem." },
        { t: "Escolha a música", d: "Em MÚSICA, toque em ESCOLHER MÚSICA. O app acha a batida sozinho, e as trocas de tela caem no ritmo." },
        { t: "Monte sozinho", d: "No alto, escolha o estilo das transições, como Suave, e toque em MONTAR SOZINHO. O vídeo já começa a tocar na tela." },
        { t: "Gere o vídeo", d: "Toque em GERAR VÍDEO, escolha a qualidade e toque em GERAR AGORA. Quando terminar, toque em SALVAR VÍDEO." }
      ] },
    { id: "diretor", cat: "video", ic: "🎬", titulo: "Modo diretor: do roteiro ao storyboard", ensina: "transformar uma ideia de vídeo em roteiro, imagens e storyboard com o modo diretor", min: 5, nivel: "Médio",
      resumo: "Conte a ideia do vídeo, a IA escreve o roteiro em cenas, monta o quadro e desenha cada cena. Peça mudanças por frase e baixe o storyboard 3×3.",
      link: ["reels.html?quadro=1", "ABRIR O QUADRO DE HISTÓRIA"],
      passos: [
        { t: "Abra o BW REELS PRO", d: "Na barra de baixo, toque em MARKETING, toque no bloco EDIÇÃO DE FOTO E VÍDEO para abrir e toque em BW REELS PRO." },
        { t: "Entre no modo diretor", d: "Toque em QUADRO DE HISTÓRIA e, na faixa de ferramentas à esquerda, toque em DIRETOR." },
        { t: "Conte a ideia", d: "Toque em Aftermovie de evento e escreva a ideia (ou toque em FALAR). No exemplo: a convenção anual de vendas de uma cooperativa, com 600 pessoas, palco com telão de LED, premiação e show. Escolha o tom Emocionante e 4 cenas." },
        { t: "Escreva o roteiro", d: "Toque em ESCREVER O ROTEIRO. A IA devolve o título, os lugares e as 4 cenas com as falas. Mude qualquer texto, suba, desça ou tire uma cena antes de seguir." },
        { t: "Monte o quadro", d: "Toque em MONTAR O QUADRO. As cenas viram blocos ligados em ordem, cada uma ligada ao lugar dela. Feche o painel para ver o quadro e mexer à mão." },
        { t: "Crie as imagens", d: "Toque em CRIAR IMAGENS e confirme. A IA desenha uma imagem para cada cena: o salão vazio, o público entrando, a premiação no palco e o encerramento." },
        { t: "Peça uma mudança", d: "Em PEDIR MUDANÇA, escreva o que mudar. No exemplo: a cena 2 acontece à noite, com o hall iluminado em azul. Toque em MUDAR SÓ O QUE PEDI e depois em CRIAR IMAGENS: só a cena 2 é desenhada de novo." },
        { t: "Baixe o storyboard", d: "Toque em STORYBOARD 3×3. Sai uma imagem com as cenas numeradas e o texto pronto para colar numa IA de vídeo. Para montar o reel aqui, toque em MONTAR O VÍDEO." }
      ] },

    { id: "decupar", cat: "video", ic: "🧠", titulo: "Decupar os takes com IA", ensina: "decupar os takes do seu evento com a inteligência artificial", min: 4, nivel: "Médio",
      resumo: "A IA assiste aos takes e devolve os melhores trechos com nota e a fala.",
      link: ["video.html", "ABRIR O EDITOR DE VÍDEO"],
      passos: [
        { t: "Importe os takes", d: "No Editor de vídeo, toque em Mídia, na faixa de baixo, e depois em IMPORTAR. Escolha os vídeos do evento." },
        { t: "Toque em DECUPAR COM IA", d: "Na mesma folha, toque em DECUPAR COM IA. Os takes já vêm marcados: diga que evento é, se quiser, e toque em DECUPAR. Confirme o aviso: só uma cópia leve vai para a IA." },
        { t: "Leia a lista", d: "Cada trecho vem com o tempo, a nota de uma a cinco estrelas, o que aparece nele e a fala, quando alguém fala. Os filtros no alto mostram só as melhores notas ou um tipo." },
        { t: "Monte o vídeo", d: "O botão de mais põe um trecho já aparado na linha do tempo. MONTAR COM OS MELHORES enfileira todos, sem os ruins." }
      ] },
    { id: "editor-celular", cat: "video", ic: "📱", titulo: "Editar no celular: cortar, tirar o som e excluir", ensina: "editar os seus takes no celular", min: 3, nivel: "Fácil",
      resumo: "Pôr os takes, cortar no ponto certo, tirar o som da camada e excluir o que não serve.",
      link: ["video.html", "ABRIR O EDITOR DE VÍDEO"],
      passos: [
        { t: "Ponha os takes na linha do tempo", d: "No Editor de vídeo, toque em Mídia, na faixa de baixo, e escolha os vídeos. Toque num take da lista e ele entra na linha do tempo, no ponto da agulha. O mais leva você de volta à lista para pôr o próximo." },
        { t: "Toque no take", d: "Toque num take da linha do tempo. A faixa de baixo muda e mostra só o que serve para ele: dividir, volume, velocidade, cor, efeitos e mais." },
        { t: "Divida no ponto da agulha", d: "Arraste a linha do tempo até a agulha do meio ficar no ponto do corte e toque em Dividir. O take vira dois." },
        { t: "Tire o som da camada", d: "À esquerda da linha do tempo fica o alto-falante da camada. Toque nele para deixar a camada sem som: o ícone fica vermelho. Toque de novo para o som voltar." },
        { t: "Exclua o que não serve", d: "Toque no take e depois em Excluir, que fica sempre à vista no canto direito da faixa de baixo." },
        { t: "Toque para ver", d: "Toque no botão de tocar, no meio da tela. Para procurar um ponto, arraste a linha do tempo: a imagem acompanha o dedo." }
      ] },
    { id: "exportar-redes", cat: "video", ic: "📤", titulo: "Editar leve e exportar para as redes", ensina: "editar sem travar e exportar o vídeo certinho para cada rede", min: 3, nivel: "Médio",
      resumo: "Proxy para o celular não sofrer e a exportação certa para cada rede.",
      link: ["video.html", "ABRIR O EDITOR DE VÍDEO"],
      passos: [
        { t: "Faça o proxy", d: "Em Mídia, toque em FAZER PROXY. O app cria cópias leves para editar sem travar; a exportação usa o original." },
        { t: "Marque um trecho, se quiser", d: "Na faixa de baixo, arraste para o lado até Marcar entrada e Marcar saída, com a agulha no ponto certo. Só esse trecho será exportado." },
        { t: "Toque em Exportar", d: "No canto de cima, Exportar abre os prontos: YouTube, Instagram Reels, WhatsApp, telão. Escolha um e toque em EXPORTAR. No fim, salve ou compartilhe." }
      ] },

    { id: "logo3d", cat: "fotos", ic: "🧊", titulo: "Transformar a sua logo em 3D", ensina: "transformar a logo da sua empresa num letreiro 3D animado", min: 3, nivel: "Fácil",
      resumo: "Envie a logo em PNG, escolha o acabamento e o movimento e salve a imagem ou o vídeo.",
      link: ["3d.html", "ABRIR O ESTÚDIO 3D"],
      passos: [
        { t: "Abra o ESTÚDIO 3D", d: "Na barra de baixo, toque em MARKETING. Abra o bloco 3D E ÁLBUNS 3D e toque em ESTÚDIO 3D." },
        { t: "Escolha LOGO 3D e envie a logo", d: "Toque em LOGO 3D e em ESCOLHER PNG DA LOGO. Logo com fundo transparente fica melhor. Se a logo já está em MINHA MARCA, é só tocar nesse botão." },
        { t: "Escolha o acabamento", d: "Em Acabamento, escolha dourado, prata, cromado, cobre ou uma cor. No exemplo, Dourado. Abaixo dá para mudar a espessura e o bisel, e a prévia mostra o relevo na hora." },
        { t: "Escolha o movimento", d: "Toque na aba CENA E CÂMERA. Em Movimento, VAI E VOLTA é o melhor para logo: ela balança sem mostrar a parte de trás." },
        { t: "Salve a imagem ou o vídeo", d: "Toque na aba EXPORTAR. SALVAR PNG baixa a imagem; GERAR VÍDEO NESTE APARELHO faz o vídeo; MANDAR PARA A LINHA DO TEMPO leva para o editor de vídeo." }
      ] },
    { id: "prompt", cat: "fotos", ic: "💡", titulo: "Usar uma trend do PROMPT IA", ensina: "copiar o prompt de uma trend e saber onde fazer", min: 2, nivel: "Fácil",
      resumo: "A biblioteca de trends traz o prompt pronto, o passo a passo e em qual IA fazer.",
      link: ["promptia.html", "ABRIR O PROMPT IA"],
      passos: [
        { t: "Abra o PROMPT IA", d: "Na barra de baixo, toque em MARKETING. Abra o bloco CRIAÇÃO COM IA e toque em PROMPT IA." },
        { t: "Passe pelas trends", d: "Toque num filtro do alto, como ILUSTRAÇÃO, para ver só aquele tipo de trend. Depois passe o dedo nos cartões para o lado." },
        { t: "Copie o prompt", d: "No cartão da trend, toque em COPIAR PROMPT. Troque o que está entre colchetes pelo que você quer, como a pose e a roupa." },
        { t: "Veja como e onde fazer", d: "Toque em COMO FAZER para o passo a passo e as dicas. Em ONDE FAZER, toque na IA indicada para abrir e cole o prompt lá." }
      ] },
    { id: "personagens", cat: "fotos", ic: "🤖", titulo: "Criar um personagem com o agente", ensina: "criar um personagem com o agente e guardar na sua biblioteca", min: 4, nivel: "Fácil",
      resumo: "Conte como é o personagem; o agente monta a ficha e o prompt, e a IA cria a imagem.",
      link: ["personagens.html", "ABRIR PERSONAGENS"],
      passos: [
        { t: "Abra PERSONAGENS", d: "Na barra de baixo, toque em MARKETING. Abra o bloco CRIAÇÃO COM IA e toque em PERSONAGENS." },
        { t: "Conte como ele é", d: "Toque em CRIAR COM O AGENTE e escreva, do seu jeito, como é o personagem. No exemplo, um mascote robô azul-marinho com detalhes dourados. Toque em ENVIAR: o agente monta a ficha." },
        { t: "Responda o agente", d: "O agente pergunta o que falta. No exemplo, o nome: Bitinho. A ficha se atualiza com nome, aparência, roupa, jeito, estilo e o prompt em inglês." },
        { t: "Crie a imagem", d: "Toque em CRIAR IMAGEM e confirme. A IA desenha o personagem pela ficha, e o fundo liso sai sozinho." },
        { t: "Guarde o personagem", d: "Gostou? Toque em SALVAR. Ele vai para MEUS PERSONAGENS e pode ser usado no Quadro de História e no BW Reels." }
      ] },
    { id: "foto-ia", cat: "fotos", ic: "✨", titulo: "Nova versão da foto com IA", ensina: "criar uma versão nova da sua foto com inteligência artificial", min: 2, nivel: "Fácil",
      resumo: "Peça uma mudança na foto (cabelo, roupa, fundo) e receba uma versão nova ao lado.",
      link: ["fotos.html", "ABRIR O EDITOR DE FOTOS"],
      passos: [
        { t: "Abra a foto", d: "No Editor de fotos, toque em ESCOLHER FOTOS e escolha a foto na galeria. No exemplo, uma moça de cabelo liso castanho." },
        { t: "Aba IA", d: "Na faixa de baixo, arraste até IA e toque." },
        { t: "Escreva e crie", d: "Escreva o que quer mudar, como cabelo cacheado ruivo, ou toque numa sugestão, e toque em CRIAR NOVA VERSÃO. Confirme: vai só uma cópia pequena. Em poucos segundos aparece a versão nova, com o cabelo cacheado ruivo, e a original continua guardada ao lado." },
        { t: "Compare e salve", d: "Nas miniaturas, toque na primeira para ver a original e na segunda para ver a versão nova. Gostou? Toque em SALVAR." }
      ] },
    { id: "convite-animado", cat: "fotos", ic: "💌", titulo: "Convite animado em vídeo", ensina: "fazer um convite animado em vídeo", min: 3, nivel: "Fácil",
      resumo: "Escolha um modelo da biblioteca, ligue a animação e baixe o MP4.",
      link: ["criador.html", "ABRIR O CRIADOR IA"],
      passos: [
        { t: "Escolha CONVITE", d: "No Criador IA, toque em CONVITE." },
        { t: "Escolha um modelo", d: "Na BIBLIOTECA DE CONVITES PRONTOS, passe o dedo para o lado: o modelo do meio já entra na tela. Toque num modelo para escolher na hora. Depois troque os textos pelos seus em DADOS." },
        { t: "Ligue o ANIMADO", d: "Role até o convite animado, toque em ANIMADO e escolha bichinhos e efeitos: toque para pôr e arraste na prévia." },
        { t: "Baixe o vídeo", d: "Em SALVAR E ENVIAR, toque em BAIXAR VÍDEO ANIMADO. O vídeo é feito no próprio celular." }
      ] },

    { id: "presskit", cat: "fotos", ic: "🎭", titulo: "Press kit de ator profissional", ensina: "montar o seu press kit de ator profissional", min: 4, nivel: "Fácil",
      resumo: "Escolha o modelo, ponha o seu nome, a profissão e a sua foto, tire o que não usa e baixe o PDF com os links clicáveis.",
      link: ["presskit.html", "ABRIR O PRESS KIT"],
      passos: [
        { t: "Abra o PRESS KIT", d: "Na barra de baixo, toque em MARKETING, toque no bloco FERRAMENTAS DE TEXTO para abrir e toque em PRESS KIT." },
        { t: "Escolha o modelo", d: "Toque em NOVA APRESENTAÇÃO, role e toque em ATOR E ATRIZ. O modelo já abre com um exemplo de pessoa inventada para você trocar." },
        { t: "Nome e profissão", d: "Em QUEM É VOCÊ, escreva o seu nome. No exemplo, Rafael Duarte. Embaixo de O que você faz, toque em OPÇÕES PRONTAS e escolha Ator profissional." },
        { t: "Ponha a sua foto", d: "Em FOTOS E MÍDIA, toque em ESCOLHER na FOTO DA CAPA e escolha a foto na galeria. Se cortar a cabeça, toque em ENQUADRAR E AJUSTAR." },
        { t: "Tire o que não usa", d: "Role até a parte que não quer, como a GALERIA, e toque em TIRAR ESTA PARTE. Se mudar de ideia, toque em DEVOLVER, lá em cima." },
        { t: "Confira e baixe o PDF", d: "Toque em PRÉVIA para ver as páginas e em BAIXAR PDF. Pronto: sai o press kit do Rafael Duarte com a foto na capa e os links clicáveis." }
      ] },

    { id: "album3d", cat: "fotos", ic: "📚", titulo: "Álbum 3D de casamento em vídeo", ensina: "fazer um álbum 3D em vídeo com as suas fotos", min: 5, nivel: "Fácil",
      resumo: "Escolha o formato e um modelo 3D, ponha as fotos e a música, ajuste tempo, cartão, moldura, fundo e título, veja tocando e gere o vídeo.",
      link: ["album3d.html", "ABRIR O ÁLBUM 3D"],
      passos: [
        { t: "Abra o ÁLBUM 3D", d: "Na barra de baixo, toque em MARKETING, toque no bloco 3D E ÁLBUNS 3D para abrir e toque em ÁLBUM 3D E EFEITOS." },
        { t: "Escolha o formato", d: "No alto, toque no formato e escolha 9:16 Reels. Há também YouTube, Feed, Quadrado, 4K, a tela do próprio aparelho e Personalizado, com a largura e a altura que você quiser." },
        { t: "Escolha o modelo", d: "Em MODELOS, toque em ÁLBUM DE FOTOS e passe o dedo para o lado até Livro de fotos: o modelo do meio já entra na tela. As miniaturas já se mexem; enquanto não há fotos, o modelo mostra os números 01, 02, 03 no lugar delas. O SURPRESA escolhe um modelo qualquer." },
        { t: "Ponha as fotos", d: "Toque em FOTOS E VÍDEOS e em ESCOLHER, e escolha as fotos do casamento. Elas entram no lugar dos números, nesta ordem. As setinhas embaixo de cada foto mudam a ordem." },
        { t: "Ponha a música", d: "Logo abaixo, em MÚSICA, toque em ESCOLHER MÚSICA e escolha a trilha. Ajuste o volume e em que segundo ela começa. Use só música que você pode usar." },
        { t: "Tempo de cada foto", d: "Toque em AJUSTES. Em Tempo por foto, arraste a barra, ou toque em NA BATIDA DA MÚSICA para as fotos trocarem no ritmo. Em Fotos neste modelo, diga quantas fotos o modelo mostra, ou deixe no automático." },
        { t: "Cartão, moldura e fundo", d: "Ainda em AJUSTES, escolha o formato do cartão, como 4 por 5, a moldura, como Branca, e o fundo, como Linho. Logo embaixo, os cantos, a sombra e o verso do cartão." },
        { t: "Escreva o título", d: "Toque em TÍTULO para abrir. Escreva o título, no exemplo Ana e Léo, e o subtítulo, 22 de novembro de 2026. Escolha quando ele aparece, onde e a cor." },
        { t: "Veja tocando", d: "Toque em TOCAR para assistir com a música, e de novo para parar. Com o vídeo parado, toque no álbum: aparecem as alças para esticar e mudar de lugar." },
        { t: "Gere o vídeo", d: "Toque em GERAR VÍDEO, escolha a qualidade e toque em GERAR AGORA. O vídeo é feito no próprio celular. Depois toque em SALVAR VÍDEO, ou em COMPARTILHAR." }
      ] },

    { id: "colagem-carrossel", cat: "fotos", ic: "🧩", titulo: "Carrossel contínuo para o Instagram", ensina: "montar um carrossel contínuo para o Instagram com a foto colagem", min: 6, nivel: "Fácil",
      resumo: "Escolha o carrossel, um modelo e as suas fotos; ajuste foto, estilo, fundo, textos, adesivos, movimento e música; baixe os slides e o vídeo.",
      link: ["colagem.html", "ABRIR A FOTO COLAGEM"],
      passos: [
        { t: "Abra a FOTO COLAGEM", d: "Na barra de baixo, toque em MARKETING. Toque no bloco EDIÇÃO DE FOTO E VÍDEO para abrir e toque em FOTO COLAGEM." },
        { t: "Escolha o carrossel", d: "No alto, toque no formato e escolha Carrossel contínuo 4:5. Ao lado, diga quantos slides: no exemplo, 5. A colagem vira uma faixa comprida que passa de um slide para o outro." },
        { t: "Escolha um modelo", d: "Em MODELOS, toque no assunto Carrossel contínuo e em ANIMADOS ou ESTÁTICOS para filtrar. Passe o dedo nos modelos para o lado: o do meio já entra na tela. No exemplo, Resumo do evento. Cada modelo mostra fotos de exemplo." },
        { t: "Ponha as suas fotos", d: "Toque em FOTOS e em PÔR FOTOS E VÍDEOS e escolha as fotos do evento. Elas entram nos lugares sozinhas. ENCHER OS VAZIOS completa o que faltar e EMBARALHAR troca a ordem." },
        { t: "Ajuste uma foto", d: "Toque numa foto da colagem. Abre o ajuste dela: zoom, brilho, contraste, girar e virar, e um filtro só nesta. Arraste a foto para enquadrar ou até outra para trocar de lugar. Toque em PRONTO." },
        { t: "Estilo, espaços e fundo", d: "Toque em AJUSTES. Em ESTILO E ESPAÇOS escolha o jeito das fotos, como Polaroid, e mexa no espaço entre elas, margem e cantos. Logo abaixo, em FUNDO, escolha a cor ou a textura." },
        { t: "Troque os textos", d: "Ainda em AJUSTES, em TEXTOS, toque no texto e escreva o seu. No exemplo, Convenção 2026. Escolha a letra, a cor, o tamanho e um fundo para o texto. Arraste na colagem para mudar de lugar." },
        { t: "Ícones e adesivos", d: "Em ÍCONES E ADESIVOS, toque num balão de conversa e escreva nele, ou num emoji e ligue ADESIVO COM BORDA. Arraste na colagem e estique pelas pontas." },
        { t: "Movimento, efeitos e música", d: "Toque em MOVIMENTO. Escolha como as fotos entram, como Montando aos poucos, um efeito como Confete caindo e uma trilha da casa em USAR. Toque em VER ANIMAÇÃO para assistir." },
        { t: "Baixe os slides e o vídeo", d: "Toque em BAIXAR. Em SLIDES, saem as imagens em ordem para postar no carrossel. Em GERAR VÍDEO, sai um vídeo por slide com a música continuando de um para o outro." }
      ] },

    { id: "flyer", cat: "fotos", ic: "📰", titulo: "Flyer de curso para imprimir e postar", ensina: "fazer um flyer de curso ou palestra com o Criador IA", min: 4, nivel: "Fácil",
      resumo: "Escolha FLYER e o modelo, preencha os dados, ponha a foto, escolha estilo e formato, crie a arte, ajuste o texto e o QR code e baixe o PDF.",
      link: ["criador.html", "ABRIR O CRIADOR IA"],
      passos: [
        { t: "Abra o CRIADOR IA", d: "Na barra de baixo, toque em MARKETING, toque no bloco CRIAÇÃO COM IA para abrir e toque em CRIADOR IA." },
        { t: "Escolha FLYER", d: "Em O que criar, toque em FLYER. Logo embaixo, em Modelo, toque em Curso ou palestra. Há também Evento ou show, Promoção e Serviço." },
        { t: "Preencha os dados", d: "Em DADOS, escreva o título, no exemplo Workshop de Transmissão ao Vivo, o texto de apoio, a data, o horário, o local e o preço, R$ 149. O que ficar vazio não aparece no flyer." },
        { t: "Ponha a foto", d: "Em FOTO, toque em ESCOLHER FOTO e escolha a foto da palestrante. Em Como a foto entra, toque em FOTO EM MOLDURA. Assim a foto não sai do celular." },
        { t: "Estilo e formato", d: "Em Estilo, toque em Corporativo. Em Cores, deixe Do estilo ou escolha outra. Em Formato, toque em A4 IMPRIMIR. Para postar, há Story, Post e Quadrado." },
        { t: "Crie a arte", d: "Toque em FUNDOS PRONTOS para ver opções de graça, sem internet. Logado, CRIAR 3 OPÇÕES COM IA faz artes novas. Toque numa das opções embaixo da prévia para trocar." },
        { t: "Ajuste o texto e o QR", d: "Em Ajustes do texto e da arte, escolha onde fica o texto e o fundo dele, como VIDRO. Toque em QR code e em WHATSAPP: quem ler o código já fala com você." },
        { t: "Baixe o flyer", d: "Em Salvar e enviar, toque em PDF para imprimir no tamanho A4. Para postar, BAIXAR PNG. Pronto: sai o flyer do workshop com a foto, os dados e o QR code." }
      ] },

    { id: "colagem-post", cat: "fotos", ic: "🖼️", titulo: "Colagem de fotos para post e impressão", ensina: "fazer uma colagem de fotos para post ou para imprimir com os modelos prontos", min: 4, nivel: "Fácil",
      resumo: "Escolha o formato e um modelo pronto, ponha as fotos, troque a grade e a forma, ajuste estilo, filtro, fundo e texto, e baixe em PNG, JPG ou PDF.",
      link: ["colagem.html", "ABRIR A FOTO COLAGEM"],
      passos: [
        { t: "Escolha o formato", d: "Na FOTO COLAGEM, toque no formato e escolha Feed 4:5. Há também Story, Quadrado, Paisagem, A4 e A3 para imprimir e Personalizado." },
        { t: "Escolha um modelo pronto", d: "Em MODELOS, toque no assunto Aniversário e passe o dedo nos modelos para o lado: o do meio já entra na tela. No exemplo, Festa de aniversário. O SURPRESA escolhe um modelo qualquer." },
        { t: "Ponha as suas fotos", d: "Toque em FOTOS, em PÔR FOTOS E VÍDEOS, e escolha as fotos da festa. Para trocar uma, toque nela na colagem e em TROCAR FOTO." },
        { t: "Troque a grade e a forma", d: "Em MODELOS, logo abaixo, em GRADES E FORMAS, passe para o lado e toque em outra montagem, como o mosaico de 5. Em AJUSTES, em Forma das fotos, escolha Arredondada, Círculo ou Coração." },
        { t: "Estilo, filtro e fundo", d: "Em AJUSTES, escolha o estilo, como Scrapbook com fita, um filtro para todas as fotos, como Quente, e o fundo, como Papel kraft." },
        { t: "Escreva o texto", d: "Em TEXTOS, toque em TEXTO e escreva. No exemplo, Feliz aniversário, Ana. Escolha a letra, a cor e o fundo do texto." },
        { t: "Baixe a colagem", d: "Toque em BAIXAR e escolha PNG ou JPG para postar, ou PDF para imprimir. A colagem fica guardada em MINHAS COLAGENS para abrir de novo depois." }
      ] },

    { id: "legendas", cat: "ferramentas", ic: "📝", titulo: "Transcrever um áudio e gerar legendas", ensina: "transcrever um áudio ou vídeo e baixar as legendas", min: 3, nivel: "Fácil",
      resumo: "Envie um áudio ou vídeo e receba o texto e as legendas prontas para o vídeo.",
      link: ["transcricao.html", "ABRIR A TRANSCRIÇÃO"],
      passos: [
        { t: "Abra a TRANSCRIÇÃO", d: "Na barra de baixo, toque em MARKETING. Abra o bloco FERRAMENTAS DE TEXTO e toque em TRANSCRIÇÃO E LEGENDAS." },
        { t: "Escolha como transcrever", d: "Em ONDE TRANSCREVER, a IA Brightway é a mais precisa. No aparelho é a mais privada: nada sai do celular. Em IDIOMA FALADO, escolha a língua da fala." },
        { t: "Envie o áudio", d: "Toque em Escolha um áudio ou vídeo e escolha o arquivo. No exemplo, um recado de 13 segundos. Em instantes o texto aparece em RESULTADO, já com o tempo de cada frase." },
        { t: "Baixe as legendas", d: "Toque em LEGENDA SRT para baixar as legendas do vídeo. Também dá para COPIAR o texto, baixar em TXT ou VTT, ou RESUMIR NO ASSISTENTE." }
      ] },
    { id: "fotos-pdf", cat: "ferramentas", ic: "📄", titulo: "Transformar fotos em PDF", ensina: "transformar fotos de recibos e documentos em um PDF", min: 4, nivel: "Fácil",
      resumo: "Cada foto vira uma página de verdade, no tamanho de folha que você escolher. Você mexe na foto dentro da folha, corta as bordas e deixa o texto nítido. Nada sai do seu aparelho.",
      link: ["pdf.html#fotos", "ABRIR AS FERRAMENTAS DE PDF"],
      passos: [
        { t: "Abra as ferramentas de PDF", d: "Em MINHA EMPRESA, role até FERRAMENTAS DA EMPRESA, toque no título para abrir e toque em PDF." },
        { t: "Ponha as fotos", d: "Toque na aba FOTOS E DOCUMENTOS PARA PDF e depois em ADICIONAR FOTOS OU PDF. No exemplo, três fotos de recibo: o almoço da equipe, o combustível e o aluguel de refletores. Cada foto já aparece como uma página, e a folha fotografada torta fica reta sozinha." },
        { t: "Escolha a folha", d: "Em Tamanho da página, escolha A4 em pé, A4 deitada, Carta ou do tamanho da foto. A folha fica sempre do tamanho escolhido: é a foto que se ajusta dentro dela." },
        { t: "Mexa na foto dentro da folha", d: "Toque na página para abrir o ajuste. Arraste a foto na prévia para mudar o lugar e use a barra ZOOM, a rodinha do mouse ou dois dedos para aumentar. CABER NA FOLHA mostra a foto inteira, PREENCHER A FOLHA ocupa tudo e CENTRALIZAR põe no meio." },
        { t: "Corte as bordas", d: "Em CORTAR AS BORDAS, puxe a barra do lado que sobrou, em cima, embaixo, na esquerda ou na direita, e a borda vai sendo cortada. SEM CORTE volta tudo." },
        { t: "Deixe o texto nítido", d: "Em MELHORAR O TEXTO, toque em DOCUMENTO para deixar o fundo branco e as letras nítidas. Brilho, contraste e nitidez fazem o ajuste fino. USAR EM TODAS AS PÁGINAS repete o mesmo nos outros recibos. Toque em PRONTO." },
        { t: "Junte mais coisas", d: "Cada página tem MÍDIA NESTA PÁGINA, para pôr duas fotos na mesma folha. E NOVA PÁGINA cria uma página vazia, onde você toca em ADICIONAR MÍDIA." },
        { t: "Gere o PDF", d: "Toque em GERAR PDF. Pronto: os recibos viram um PDF só, uma página A4 para cada um, já salvo no seu aparelho." }
      ] },
    { id: "juntar-pdf", cat: "ferramentas", ic: "📎", titulo: "Juntar vários PDFs em um", ensina: "juntar vários PDFs em um arquivo só", min: 2, nivel: "Fácil",
      resumo: "Orçamento, contrato e o que mais precisar viram um arquivo só, na ordem que você escolher, vendo as páginas antes.",
      link: ["pdf.html#juntar", "ABRIR AS FERRAMENTAS DE PDF"],
      passos: [
        { t: "Escolha os PDFs", d: "Nas ferramentas de PDF, toque na aba JUNTAR e em ESCOLHA OS PDFS. No exemplo, o orçamento e o contrato do mesmo cliente. As páginas aparecem embaixo, na ordem em que vão ficar, e as setinhas mudam a ordem." },
        { t: "Junte e baixe", d: "Toque em JUNTAR E BAIXAR. Pronto: sai um PDF só com três páginas, primeiro o orçamento e depois as duas páginas do contrato." }
      ] },
    { id: "separar-pdf", cat: "ferramentas", ic: "✂️", titulo: "Separar páginas de um PDF", ensina: "tirar só as páginas que você quer de um PDF", min: 2, nivel: "Fácil",
      resumo: "Veja as páginas do PDF, toque nas que você quer e baixe um arquivo só com elas, ou sem elas.",
      link: ["pdf.html#separar", "ABRIR AS FERRAMENTAS DE PDF"],
      passos: [
        { t: "Escolha o PDF", d: "Nas ferramentas de PDF, toque na aba SEPARAR e escolha o arquivo. No exemplo, o contrato da convenção, com duas páginas. As páginas aparecem embaixo para você ver." },
        { t: "Toque nas páginas", d: "Toque na página que você quer, no exemplo a página 2, a das assinaturas. Ela fica marcada e entra sozinha no campo Páginas. Tocar de novo tira. Em O que fazer, escolha gerar só com essas páginas ou sem elas." },
        { t: "Gere e baixe", d: "Toque em GERAR E BAIXAR. Pronto: sai um PDF só com a página das assinaturas." }
      ] },
    { id: "marca-pdf", cat: "ferramentas", ic: "💧", titulo: "Marca d'água no PDF", ensina: "pôr uma marca d'água pronta ou a sua logo em todas as páginas de um PDF", min: 3, nivel: "Fácil",
      resumo: "Escolha uma marca pronta, escreva a sua ou use a sua logo. Você vê como fica em cada página antes de baixar.",
      link: ["pdf.html#marca", "ABRIR AS FERRAMENTAS DE PDF"],
      passos: [
        { t: "Escolha o PDF", d: "Nas ferramentas de PDF, toque na aba MARCA D'ÁGUA e escolha o arquivo. No exemplo, o orçamento para o cliente. As páginas aparecem embaixo, já com a marca." },
        { t: "Use uma marca pronta", d: "Em TEXTO, toque numa marca pronta, como CONFIDENCIAL, CÓPIA, RASCUNHO ou PAGO, ou escreva a sua. Escolha onde ela fica, como diagonal no centro ou repetida pela folha, o tamanho, a transparência e a cor. A prévia muda na hora." },
        { t: "Ou ponha a sua logo", d: "Toque em LOGO OU IMAGEM e depois em CARREGAR LOGO OU IMAGEM. Uma logo em PNG com fundo transparente fica melhor. No exemplo, a logo da Produtora Exemplo, embaixo à direita, como um carimbo da empresa." },
        { t: "Aplique e baixe", d: "Toque em APLICAR E BAIXAR. Pronto: o PDF sai com a marca em todas as páginas, igual à prévia." }
      ] },
    { id: "assinar-pdf", cat: "ferramentas", ic: "✍️", titulo: "Assinar um PDF com o dedo", ensina: "assinar um contrato em PDF com o dedo", min: 2, nivel: "Fácil",
      resumo: "Desenhe a assinatura, toque onde ela fica e baixe o PDF assinado, com a data embaixo.",
      link: ["pdf.html#assinar", "ABRIR AS FERRAMENTAS DE PDF"],
      passos: [
        { t: "Escolha o PDF", d: "Nas ferramentas de PDF, toque na aba ASSINAR e escolha o arquivo. No exemplo, o contrato da convenção, que já abre na página das assinaturas." },
        { t: "Desenhe e escolha o lugar", d: "Desenhe a assinatura com o dedo no quadro branco. Depois toque na página, em cima da linha, onde ela deve ficar." },
        { t: "Assine e baixe", d: "Toque em ASSINAR E BAIXAR. Pronto: o contrato sai com a sua assinatura em cima da linha e a data de hoje embaixo." }
      ] },
    { id: "assistente-texto", cat: "ferramentas", ic: "✨", titulo: "Legenda de post com IA", ensina: "fazer uma legenda de post com a inteligência artificial", min: 2, nivel: "Fácil",
      resumo: "Conte sobre o que é o post e a IA escreve a legenda com emojis, hashtags e chamada para orçamento.",
      link: ["assistente.html#legenda", "ABRIR O ASSISTENTE DE TEXTO"],
      passos: [
        { t: "Abra o assistente de texto", d: "Em MINHA EMPRESA, toque no bloco MARKETING para abrir e toque em LEGENDA DE POST." },
        { t: "Conte o que aconteceu", d: "Escolha a rede e o tom e escreva sobre o que é o post. No exemplo: transmissão ao vivo da convenção de vendas em BH, com 800 pessoas, 3 câmeras e telão de LED. Toque em GERAR e a legenda aparece embaixo, com emojis, hashtags e o convite para pedir orçamento." },
        { t: "Copie e poste", d: "Toque em COPIAR e cole no Instagram. Se quiser outro jeito, mude o tom e toque em GERAR de novo." }
      ] },

    { id: "invest", cat: "gestao", ic: "📈", titulo: "Lançar um investimento", ensina: "lançar um investimento e ver o patrimônio", min: 3, nivel: "Fácil",
      resumo: "No Painel de investimentos: escolha o tipo, lance a aplicação e acompanhe o patrimônio.",
      link: ["investimentos-painel.html", "ABRIR OS INVESTIMENTOS"],
      passos: [
        { t: "Abra os INVESTIMENTOS", d: "Na barra de baixo, toque em MINHA CASA. Abra o bloco INVESTIMENTOS e toque em PAINEL DE INVESTIMENTOS." },
        { t: "Escolha o tipo", d: "Nas abas, toque no tipo de investimento. No exemplo, FIIs, os fundos imobiliários." },
        { t: "Preencha a aplicação", d: "Escreva o nome, a quantidade e o valor. Com quantidade, escolha Por unidade: a tela mostra a conta. No exemplo, 4 cotas de 98 reais e 50 centavos dão 394 reais." },
        { t: "Toque em SALVAR", d: "Toque em SALVAR. A aplicação aparece na lista de lançamentos, onde dá para alterar ou excluir." },
        { t: "Acompanhe o patrimônio", d: "No alto ficam o patrimônio, o aplicado e o ganho. O gráfico mostra quanto você tem em cada tipo." }
      ] },
    { id: "casa", cat: "gestao", ic: "🏡", titulo: "Organizar a casa em MINHA CASA", ensina: "acompanhar as contas e os números da casa", min: 2, nivel: "Fácil",
      resumo: "MINHA CASA junta os números do mês, os lançamentos PF, as ferramentas e a agenda da casa.",
      link: ["casa.html", "ABRIR MINHA CASA"],
      passos: [
        { t: "Abra MINHA CASA", d: "Na barra de baixo, toque em MINHA CASA." },
        { t: "Veja o mês", d: "No alto ficam os números do mês: entradas, saídas, o resultado, o que está a pagar e a reserva guardada. Os botões levam aos LANÇAMENTOS PF e ao PAINEL FINANCEIRO." },
        { t: "Abra um bloco", d: "Toque num bloco para abrir as ferramentas dele. No exemplo, GESTÃO DA CASA, com orçamento, contas e reserva." },
        { t: "Confira a agenda da casa", d: "Mais abaixo fica a agenda só da casa: contas e tarefas pessoais. A agenda da empresa fica em MINHA EMPRESA." }
      ] },
    { id: "lancamento", cat: "gestao", ic: "💸", titulo: "Lançar um gasto ou um recebimento", ensina: "lançar um gasto ou um recebimento", min: 2, nivel: "Fácil",
      resumo: "Em LANÇAMENTOS: o que é, de onde e quanto. Empresa e casa nunca se misturam.",
      link: ["lancamentos.html", "ABRIR LANÇAMENTOS"],
      passos: [
        { t: "Abra LANÇAMENTOS", d: "Em MINHA EMPRESA, toque em LANÇAMENTOS PJ. Em MINHA CASA é LANÇAMENTOS PF: empresa e casa nunca se misturam." },
        { t: "Toque em NOVO LANÇAMENTO", d: "Toque em NOVO LANÇAMENTO e responda: o que é, como GASTEI ou RECEBI, e de onde é, como do negócio ou de um evento." },
        { t: "Valor e LANÇAR", d: "Digite o valor e o que foi, confira a data e toque em LANÇAR. Ele aparece na lista na hora." },
        { t: "Alterar ou excluir", d: "Na lista, ALTERAR muda o valor, a data e para onde foi. O X exclui, e sempre pede confirmação." }
      ] },
    { id: "orcamento", cat: "gestao", ic: "🧾", titulo: "Gerar um orçamento", ensina: "montar um orçamento com a sua marca, mandar em PDF e transformar o aprovado em evento", min: 4, nivel: "Fácil",
      resumo: "Abra o Gerador de orçamento, escolha o serviço que você já faz, preencha cliente, datas e valor, baixe o PDF e marque APROVADO para virar evento.",
      link: ["propostas.html", "ABRIR O GERADOR DE ORÇAMENTO"],
      passos: [
        { t: "Abra o Gerador de orçamento", d: "Em Minha empresa, toque no bloco GESTÃO DA EMPRESA para abrir e toque em GERADOR DE ORÇAMENTO." },
        { t: "Comece um orçamento novo", d: "Toque em ＋ NOVO ORÇAMENTO. Abre o editor com a prévia do PDF; o número sai quando você salva a primeira informação." },
        { t: "Escolha o serviço que você já faz", d: "Em O que você vai fazer?, toque em TRANSMISSÃO PARA TELÃO DE LED. Ele já preenche o que será feito, a equipe, os equipamentos e sugere 8.500 reais." },
        { t: "Preencha o cliente", d: "Em Nome do contato escreva o nome e em Empresa o nome da empresa, no exemplo Cooperativa Exemplo. Depois o WhatsApp e o e-mail." },
        { t: "Ajuste as listas", d: "Em O que será feito, Equipe e Equipamentos ficam os itens do serviço. Para tirar um item, toque no xis ao lado dele; a setinha para cima sobe o item na lista." },
        { t: "Datas e local", d: "Em Datas e local, preencha a Data do evento, o Local (no exemplo, Expominas, Belo Horizonte), a Montagem e o Horário." },
        { t: "Valor e pagamento", d: "Confira o Valor total. Em Pagamento e validade, toque em Condição de pagamento, opções, escolha 50% na assinatura e 50% no dia do evento e ponha 15 em Validade da proposta." },
        { t: "Baixe o PDF", d: "Toque em PDF. O arquivo sai com a sua marca, o número e o campo de aceite, pronto para mandar ao cliente." },
        { t: "Marque como enviado", d: "Toque em MARCAR ENVIADO: o orçamento muda de Rascunho para Enviado e continua na aba Pendentes." },
        { t: "O cliente aprovou? Toque em APROVADO", d: "Com o orçamento enviado, toque em ✓ APROVADO. Ele vai para a aba Aprovados e abre a janela dos próximos passos." },
        { t: "Vire evento", d: "Na janela, toque em CRIAR O EVENTO EM EVENTOS. O evento nasce na agenda com a data, o local e o valor do orçamento." }
      ] },
    { id: "orcamento-cab", cat: "gestao", ic: "🏷️", titulo: "Pôr a sua logo e escolher o cabeçalho do orçamento", ensina: "pôr a sua logo no orçamento e escolher como o cabeçalho fica, com as opções prontas", min: 2, nivel: "Fácil",
      resumo: "No editor do orçamento, abra Cabeçalho e logo, envie a sua logo, toque numa opção pronta, ajuste posição, fundo e tamanho e use em todos os orçamentos.",
      link: ["propostas.html", "ABRIR O GERADOR DE ORÇAMENTO"],
      passos: [
        { t: "Abra o cartão Cabeçalho e logo", d: "No Gerador de orçamento, toque em ＋ NOVO ORÇAMENTO. Logo abaixo do número do orçamento fica o cartão Cabeçalho e logo." },
        { t: "Envie a sua logo", d: "Toque em ⇪ ENVIAR LOGO e escolha a imagem da sua marca. PNG sem fundo fica melhor; se a logo tiver fundo liso, o ✂ TIRAR FUNDO tira sozinho." },
        { t: "Toque numa opção pronta", d: "Em Opções prontas, cada quadrinho já mostra a sua logo. Toque em CLÁSSICO ESCURO: o cabeçalho escuro com a logo à esquerda entra na hora." },
        { t: "Ajuste do seu jeito", d: "Logo abaixo, escolha a Posição da logo, o Fundo do cabeçalho e o Tamanho da logo. No exemplo: LOGO NO CENTRO, fundo BRANCO e tamanho GRANDE." },
        { t: "Confira na prévia", d: "Toque em 👁 PRÉVIA. O cabeçalho aparece igual ao do PDF e do Word, com a logo e os dados da sua empresa." },
        { t: "Use em todos os orçamentos", d: "Gostou? Toque em ⇉ USAR EM TODOS OS ORÇAMENTOS. Os próximos orçamentos e recibos já nascem com esse cabeçalho." },
        { t: "Baixe o PDF", d: "Toque em ⇩ PDF. O arquivo sai com a sua logo e o cabeçalho que você escolheu, pronto para mandar ao cliente." }
      ] },
    { id: "evento", cat: "gestao", ic: "📅", titulo: "Criar um evento de vários dias e chamar a equipe", ensina: "cadastrar um evento de vários dias, ver o risco na agenda em todos os dias e chamar a equipe pelo sino", min: 4, nivel: "Fácil",
      link: ["eventos.html", "ABRIR EVENTOS"],
      passos: [
        { t: "Abra EVENTOS", d: "Em MINHA EMPRESA, toque no bloco GESTÃO DA EMPRESA para abrir e toque em EVENTOS. Abre a central de eventos, com a lista dos eventos e o formulário Novo evento logo abaixo." },
        { t: "Veja a agenda de eventos", d: "Na aba AGENDA DE EVENTOS ficam os que ainda vão acontecer; ao lado, EVENTOS REALIZADOS guarda os que já terminaram." },
        { t: "Dê o nome e o primeiro dia", d: "Em Novo evento, escreva o Nome do evento (no exemplo, Congresso Exemplo 2026) e, em Data (1º dia), escolha 3 de dezembro." },
        { t: "Diga até quando vai", d: "Em Tipo, escolha Corporativo. Em Termina em (último dia), escolha 5 de dezembro: a agenda passa a marcar os três dias." },
        { t: "Local e cliente", d: "Em Local, escreva Expominas, Belo Horizonte. O cliente você escolhe em Cliente (da lista) ou digita no campo de baixo; no exemplo, Cooperativa Exemplo." },
        { t: "Equipe e montagem", d: "Em Equipe (da Gestão de Equipe), escolha a equipe que vai trabalhar (no exemplo, Equipe Convenção). Em Montagem (data), ponha o dia anterior, 2 de dezembro." },
        { t: "Situação e valor", d: "Em Status, escolha Confirmado. Em Contratado, escreva 12.000 reais. O Recebido você preenche quando o pagamento entrar." },
        { t: "Cadastre o evento", d: "Toque em Cadastrar evento. O cartão do evento mostra o período: de 3 a 5 de dezembro, 3 dias." },
        { t: "Veja o risco na agenda", d: "Em MINHA EMPRESA, na agenda, avance para dezembro: o congresso aparece nos três dias, ligados por um risco âmbar. Concluir em um dia conclui o evento inteiro." },
        { t: "Abra os avisos pelo sino", d: "Toque no sino no topo da tela. Em EVENTOS NOS PRÓXIMOS 7 DIAS aparece o congresso com a data, a montagem, o local e o botão LEMBRAR EQUIPE." },
        { t: "Lembre a equipe", d: "Toque em LEMBRAR EQUIPE: aparece cada pessoa com a resposta (confirmou, não vai ou aguardando) e o botão WHATSAPP, com a mensagem pronta e o link de confirmação. MANDAR NO GRUPO manda uma mensagem só para todos." }
      ] },
    { id: "cache", cat: "gestao", ic: "👥", titulo: "Lançar o cachê da equipe e marcar como pago", ensina: "lançar o cachê de quem trabalhou no evento e marcar como pago quando o dinheiro sai", min: 3, nivel: "Fácil",
      link: ["lancamentos.html?a=pj", "ABRIR LANÇAMENTOS PJ"],
      passos: [
        { t: "Abra os LANÇAMENTOS PJ", d: "Em MINHA EMPRESA, toque em LANÇAMENTOS PJ. Abre a lista de lançamentos da empresa, com a aba LANÇAMENTOS PJ acesa." },
        { t: "Comece um lançamento", d: "Toque em ＋ NOVO LANÇAMENTO. Sobe a folha NOVO LANÇAMENTO, começando pela pergunta O QUE É." },
        { t: "Escolha CACHÊ DA EQUIPE", d: "Toque em CACHÊ DA EQUIPE, o cartão roxo escrito quem trabalhou no evento. Como o cachê tem um lugar só, a folha vai direto para QUANTO E QUANDO." },
        { t: "Diga quem recebe", d: "Em Quem recebe, escolha o nome da sua equipe ou digite (no exemplo, Carla Dias)." },
        { t: "Escolha o evento", d: "Em Qual evento, escolha o evento da lista (no exemplo, a Convenção Alfa). Sem evento não dá para lançar: aparece o aviso Escolha o evento." },
        { t: "Valor e data", d: "Em Valor, digite 450 reais. Em Data do pagamento, deixe o dia em que o dinheiro sai, ou a data prevista." },
        { t: "Diga se já foi pago", d: "Em Situação, deixe NÃO PAGO para quem ainda vai receber, ou escolha PAGO quando o dinheiro já saiu. Em Observação, se quiser, escreva algo curto, como diária de 1 dia." },
        { t: "Lance o cachê", d: "Toque em ✓ LANÇAR. A folha fecha, aparece o aviso de lançado em Equipe, Cachê, e o cachê entra na lista com a etiqueta NÃO PAGO." },
        { t: "Lance o resto da equipe", d: "Faltou alguém? Use ✓ LANÇAR E FAZER OUTRO: a folha continua aberta com o mesmo evento, e você só troca o nome e o valor." },
        { t: "Marque como pago", d: "Na lista, toque no botão NÃO PAGO do cachê: ele fica verde, escrito PAGO, e aparece o aviso Cachê pago. Tocar de novo volta para NÃO PAGO." },
        { t: "Corrija se precisar", d: "Toque em ALTERAR no cachê: abre ALTERAR LANÇAMENTO, onde dá para trocar valor, evento, situação ou observação e tocar em ✓ SALVAR, ou apagar com ✕ EXCLUIR." }
      ] },
    { id: "painel", cat: "gestao", ic: "📊", titulo: "Ver o Painel Financeiro PJ e PF e baixar a planilha", ensina: "ler os números do mês, trocar entre empresa e casa e levar tudo para o Excel", min: 4, nivel: "Fácil",
      resumo: "O PAINEL PJ e o PAINEL PF mostram os números do período; BAIXAR PLANILHA gera o Excel e ENVIAR PLANILHA devolve o que você editou, só depois de você conferir o resumo.",
      link: ["financeiro-painel.html?a=pj", "ABRIR O PAINEL PJ"],
      passos: [
        { t: "Abra o Painel PJ", d: "Em MINHA EMPRESA, toque em PAINEL FINANCEIRO. Abre o PAINEL PJ, montado sozinho com os seus lançamentos da plataforma." },
        { t: "Veja as duas abas", d: "Em cima ficam as abas PAINEL PJ (MINHA EMPRESA) e PAINEL PF (MINHA CASA). Cada uma mostra só os números do seu ambiente: nada da empresa aparece na casa, e nada da casa na empresa." },
        { t: "Leia os seis cartões", d: "Os seis cartões são Receita, Custos dos eventos, Despesas e contas, Lucro da empresa, Pró-labore e retiradas e Sobra no período. Embaixo de cada número, uma frase diz o que entra nele." },
        { t: "Escolha o período", d: "Em Período, escolha Tudo ou um mês. Os cartões, os anéis e os gráficos mudam juntos. O painel conta só o que já aconteceu: cachê não pago e conta futura ficam de fora até acontecerem." },
        { t: "Veja os anéis", d: "Os três anéis mostram a Margem de lucro, o Reinvestido em equipamento e a Dependência dos 2 maiores clientes, com a porcentagem no meio." },
        { t: "Veja os gráficos", d: "No gráfico de receita e saídas por mês, as linhas comparam o que entrou, o que saiu e o lucro de cada mês. Em Para onde foi o dinheiro, a rosca divide as saídas por destino, com o total no meio." },
        { t: "Veja quem pagou e o que mais pesou", d: "Em Maiores clientes aparece de onde veio a receita do período; em Maiores saídas por categoria, o que mais consumiu dinheiro." },
        { t: "Veja os pagamentos de eventos", d: "Em Pagamentos de eventos ficam a quantidade, o Total recebido e o Ticket médio. O botão VER OS PAGAMENTOS NOS LANÇAMENTOS leva à lista completa." },
        { t: "Troque para o Painel PF", d: "Toque na aba PAINEL PF: o título vira PAINEL PF · MINHA CASA e os cartões passam a falar de Receitas da casa, Contas pagas, Gastos do dia a dia, Sobrou no período, Guardado na reserva e Saldo livre." },
        { t: "Baixe a planilha", d: "Toque em ⬇ BAIXAR PLANILHA. No PJ sai a planilha de lançamentos da empresa, com as abas Lançamentos, Categorias e Como usar; no PF, a planilha da casa. Aparece ✓ Planilha baixada com o número de lançamentos." },
        { t: "Devolva a planilha editada", d: "Depois de editar no Excel, volte ao PAINEL PJ, toque em ⬆ ENVIAR PLANILHA e escolha o arquivo. Esse botão existe só na empresa. Antes de gravar aparece Conferir antes de gravar, com novos, alterados, apagados e automáticos ignorados; nada muda até você tocar em CONFIRMAR E GRAVAR." }
      ] },
    { id: "agenda", cat: "gestao", ic: "🗓️", titulo: "Usar a agenda: criar tarefa, lembrete e concluir", ensina: "lançar tarefa e compromisso pelo dia ou escrevendo, repetir toda semana e concluir com um toque", min: 4, nivel: "Fácil",
      resumo: "A AGENDA DA EMPRESA fica em MINHA EMPRESA: PENDENTES mostra o que atrasou, o calendário mostra o mês, e tocar num dia abre a folha para lançar tarefa, reunião, conta, entrada, saída ou evento.",
      link: ["negocio.html", "ABRIR MINHA EMPRESA"],
      passos: [
        { t: "Abra a agenda", d: "Na barra de baixo, toque em Minha empresa. No meio da página fica a AGENDA DA EMPRESA; embaixo do título aparece quantos itens estão pendentes." },
        { t: "Veja o que atrasou", d: "Na aba PENDENTES fica o que passou ou é de hoje e não foi concluído — no exemplo, Enviar fotos ao cliente, atrasado, em vermelho. Toque no nome da aba para abrir e fechar a lista." },
        { t: "Veja o que vem pela frente", d: "Na aba AGENDA fica o que vem nos próximos dias e o que já foi concluído, em verde — no exemplo, a Reunião com Cliente Alfa e a Convenção Alfa." },
        { t: "Mostre só o que interessa", d: "Nos chips Pagamentos, Eventos e Tarefas você mostra ou esconde cada tipo de item. O chip apagado é o que está escondido." },
        { t: "Troque entre calendário e lista", d: "Na barra de cima ficam as setas de mês, os campos de Mês e Ano, o botão HOJE e os dois botões de vista: o da grade mostra o calendário e o das linhas mostra a lista do mês." },
        { t: "Toque num dia", d: "Toque no número de um dia. Abre a folha do dia, com o que já está marcado nele e os cartões TAREFA, REUNIÃO, CONTA A PAGAR, ENTRADA, SAÍDA e EVENTO." },
        { t: "Escolha TAREFA", d: "Toque em TAREFA. O formulário pede o que precisa ser feito, a categoria, a hora e se a tarefa se repete." },
        { t: "Escreva e repita toda semana", d: "Escreva Conferir microfones, toque em Trabalho, ponha 9 horas na hora e em Repetir escolha Toda semana. Toque em ADICIONAR TAREFA: cai confete e a tarefa entra no dia com a marca toda semana." },
        { t: "Ou escreva do seu jeito", d: "Na BARRA MÁGICA, acima do calendário, escreva reunião com cliente sexta 15 horas. A linha de baixo mostra o que ela entendeu; toque na seta ou aperte Enter e o compromisso entra no dia certo." },
        { t: "Conclua com um toque", d: "No item, toque no botão do visto, o de concluir: cai confete, o item fica verde e sai dos pendentes. Tocar no mesmo botão de novo devolve o item para pendente." },
        { t: "Leve um dia para EVENTOS", d: "Na folha do dia, toque em EVENTO: abre a página EVENTOS com o formulário de novo evento já com a data daquele dia." }
      ] },
    { id: "crm", cat: "gestao", ic: "🎯", titulo: "Cadastrar um contato no funil e fechar o negócio", ensina: "colocar um contato no funil, conversar pelo WhatsApp com mensagem pronta e fechar virando cliente e evento", min: 5, nivel: "Fácil",
      resumo: "No Funil de clientes o contato anda pelas etapas até fechar; FECHAR NEGÓCIO cria o cliente e o evento Confirmado de uma vez, sem digitar duas vezes.",
      link: ["captacao.html", "ABRIR O FUNIL"],
      passos: [
        { t: "Abra o menu completo", d: "Na barra de baixo, toque em Mais. Abre o menu com todas as áreas da plataforma." },
        { t: "Entre no CRM", d: "Toque em CRM. Abre o painel do CRM, que mostra os números do mês, a fila do agente de vendas e os cartões das ferramentas." },
        { t: "Abra o funil", d: "Toque no cartão funil. As colunas são as etapas: novo contato, conversando, proposta enviada, negociando, fechado e perdido." },
        { t: "Comece um contato", d: "Toque em mais novo contato. Abre a ficha do contato. Se a pessoa te mandou mensagem, dá para colar a conversa em colar mensagem do cliente e a IA preenche para você." },
        { t: "Preencha os dados", d: "Escreva o nome, Juliana Rocha, e a empresa, Cooperativa Exemplo. Ponha o WhatsApp dela, escolha o serviço Transmissão ao vivo, a data e o local, 300 convidados, o valor e a origem Instagram." },
        { t: "Marque o próximo passo", d: "Mais abaixo, toque num atalho de data, como em 3 dias, e escreva o que fazer, por exemplo mandar a proposta. É isso que o agente e o sino vão te lembrar." },
        { t: "Cadastre", d: "Toque em cadastrar contato. O cartão de Juliana Rocha aparece na coluna novo contato, com o valor, o serviço, a data e a origem." },
        { t: "Abra a ficha do contato", d: "Toque no cartão. A ficha mostra a etapa, a temperatura do contato, frio, morno ou quente, com o motivo ao lado, os botões de contato e todos os dados para corrigir." },
        { t: "Mande a mensagem pronta", d: "Toque em WhatsApp e escolha primeiro contato. A mensagem já vem com o nome dela, o WhatsApp abre com o texto, a conversa fica no histórico e o contato vai para conversando." },
        { t: "Peça a sugestão da IA", d: "Toque em IA: o que fazer agora. Ela diz o próximo passo, o motivo e já escreve a mensagem, com os botões para mandar no WhatsApp, copiar e marcar o retorno." },
        { t: "Feche o negócio", d: "Toque em fechar negócio, confira o nome do evento, a data, o local e o valor fechado, e toque em confirmar fechamento. O cliente e o evento confirmado já ficam prontos. Se o cliente desistir, use marcar perdido." }
      ] },
    { id: "indicadores", cat: "gestao", ic: "📈", titulo: "Indicadores do CRM e redes sociais", ensina: "ler a taxa de fechamento, os motivos de perda e o crescimento de cada rede, e pedir a análise da IA", min: 5, nivel: "Fácil",
      resumo: "Em INDICADORES DE CLIENTES você vê quantos contatos entram, quantos fecham e de onde vêm; embaixo, lança os números das redes uma vez por mês e vê a curva.",
      link: ["resultados.html", "ABRIR OS INDICADORES"],
      passos: [
        { t: "Abra o menu completo", d: "Na barra de baixo, toque em Mais. Abre o menu com todas as áreas da plataforma." },
        { t: "Entre no CRM", d: "Toque em CRM. Abre o painel do CRM, com os números do mês, a fila do agente de vendas e os cartões das ferramentas." },
        { t: "Abra os indicadores", d: "Toque no cartão indicadores. Abre a página dos indicadores de clientes, com o seletor de período ao lado do título." },
        { t: "Escolha o período", d: "Toque no seletor, que vem em últimos 6 meses, e escolha este mês, 3 meses, 12 meses ou este ano. Tudo na página muda junto: os cartões, o funil, as tabelas e o gráfico." },
        { t: "Leia os seis cartões", d: "Em cima ficam contatos novos, propostas, fechados com o valor fechado embaixo, taxa de fechamento, ticket médio e o tempo até fechar, em dias." },
        { t: "Veja o funil e as perdas", d: "No funil do período, as barras mostram quantos contatos entraram, conversaram, receberam proposta e fecharam. Ao lado, por que não fechou mostra os motivos dos perdidos, do maior para o menor." },
        { t: "Veja o mês a mês", d: "O gráfico mês a mês compara, em cada mês, os contatos novos e os fechados. Toque numa coluna para ver os números exatos." },
        { t: "Veja de onde vêm os clientes", d: "As tabelas de onde vêm os clientes, por serviço e por campanha mostram os contatos, os fechados, a taxa e o valor fechado. A de campanha só enche quando o campo campanha é preenchido no contato." },
        { t: "Peça a análise da IA", d: "No cartão analista IA, toque em analisar meus números. Ela lê só os totais do período, sem nome de cliente, e devolve as descobertas e o que fazer esta semana." },
        { t: "Lance o mês das redes", d: "No fim da página, em redes sociais, preencha o mês, a rede, os seguidores, o alcance, as visualizações e as interações, que estão nas estatísticas do próprio aplicativo, e toque em salvar mês." },
        { t: "Veja a curva das redes", d: "Depois de salvar, o gráfico de linhas mostra cada rede mês a mês, e a tabela embaixo traz os seguidores, o crescimento, o alcance, os contatos e os clientes de cada mês." }
      ] },
    { id: "agente", cat: "gestao", ic: "🤖", titulo: "Agente de vendas: a fila do dia", ensina: "usar a fila que o agente monta sozinho, mandar as mensagens e espalhar o link de pedir orçamento", min: 5, nivel: "Fácil",
      resumo: "O AGENTE DE VENDAS revisa seus contatos e monta a fila do dia: cada ação traz o motivo, a mensagem pronta e os botões MANDAR, FEITO, ADIAR 2 DIAS e ABRIR.",
      link: ["captacao.html#agente", "ABRIR A FILA DO DIA"],
      passos: [
        { t: "Abra o menu completo", d: "Na barra de baixo, toque em Mais. Abre o menu com todas as áreas da plataforma." },
        { t: "Entre no CRM", d: "Toque em CRM. Abre o painel do CRM, com os números do mês no topo." },
        { t: "Veja quem precisa de você", d: "No cartão agente de vendas aparecem as primeiras ações, cada uma com o nome do contato e o motivo. Tocar numa delas já abre a ficha daquela pessoa." },
        { t: "Abra a fila do dia", d: "Toque em abrir a fila do dia. A página vai até o agente de vendas, com quantas ações há para hoje e um cartão para cada uma." },
        { t: "Entenda o que entrou na fila", d: "Cada cartão traz o motivo: um retorno combinado que venceu, o primeiro contato de quem chegou, uma proposta parada, a data do evento chegando, o pedido de depoimento ou de indicação depois do evento, ou um cliente antigo para chamar de novo." },
        { t: "Leia a mensagem pronta", d: "Abaixo do motivo vem o texto, já com o nome, o serviço e a data daquele contato." },
        { t: "Peça as mensagens à IA", d: "No alto da seção, toque em IA escrever as mensagens. Ela escreve de uma vez as mensagens de toda a fila, e cada cartão ganha o selo IA." },
        { t: "Mande pelo WhatsApp", d: "Em cada ação, toque em mandar. O WhatsApp abre com o texto pronto para aquele contato, e a conversa fica registrada no histórico da pessoa." },
        { t: "Resolva ou deixe para depois", d: "Resolveu? Toque em feito e a ação sai da fila. Se não é para hoje, toque em adiar 2 dias. Em abrir, você vai para a ficha do contato." },
        { t: "Crie o link de pedir orçamento", d: "Mais abaixo, no cartão link pedir orçamento, escreva o nome que aparece no link e, se quiser, o seu WhatsApp, e toque em gerar meu link." },
        { t: "Copie e compartilhe", d: "Com o link pronto, use copiar link, compartilhar, ver como o cliente vê ou mandar no WhatsApp. Todo pedido que chegar por ele entra no funil como novo contato." }
      ] },
    { id: "ler-conta", cat: "gestao", ic: "🧾", titulo: "Ler uma conta pela foto ou PDF", ensina: "lançar uma conta só com a foto, o PDF ou o código do boleto", min: 2, nivel: "Fácil",
      resumo: "O leitor acha valor, vencimento e código do boleto sozinho.",
      link: ["leitor.html", "ABRIR O LEITOR DE CONTAS"],
      passos: [
        { t: "Diga o que é e mande a conta", d: "No Leitor de contas, toque no que é, como CONTA A PAGAR. Depois tire a foto, escolha o PDF ou toque em COLAR CÓDIGO, cole o boleto e toque em LER O CÓDIGO." },
        { t: "Confira", d: "O valor do boleto sai do próprio código. Confira o vencimento e corrija o que precisar." },
        { t: "Lance", d: "Toque em LANÇAR EM CONTA A PAGAR. Pronto: a conta entra na lista, na agenda e nos avisos." }
      ] }
  ];

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var catDe = function (id) { return CATS.filter(function (c) { return c.id === id; })[0]; };
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var filtro = "", catSel = "";

  /* ---------- LISTA ---------- */
  function lista() {
    var q = filtro.toLowerCase(), h = "";
    $("tuChips").innerHTML = '<button type="button" class="' + (!catSel ? "on" : "") + '" data-cat="">TODOS</button>' +
      CATS.map(function (c) { return '<button type="button" class="' + (catSel === c.id ? "on" : "") + '" data-cat="' + c.id + '">' + c.ic + " " + esc(c.nome) + "</button>"; }).join("");
    CATS.forEach(function (c) {
      if (catSel && catSel !== c.id) return;
      var itens = TUT.filter(function (t) { return t.cat === c.id && (!q || (t.titulo + " " + t.resumo + " " + t.passos.map(function (p) { return p.t + " " + p.d; }).join(" ")).toLowerCase().indexOf(q) > -1); });
      if (!itens.length) return;
      h += '<section class="tu-cat" style="--c:' + c.cor + '"><h2><span>' + c.ic + "</span>" + esc(c.nome) + "<small>" + itens.length + (itens.length > 1 ? " tutoriais" : " tutorial") + "</small></h2><div class=\"tu-grade\">" +
        itens.map(function (t) { return '<a class="tu-card" href="?t=' + t.id + '" data-t="' + t.id + '"><span class="ic">' + t.ic + "</span><b>" + esc(t.titulo) + "</b><small>" + esc(t.resumo) + '</small><span class="meta">▶ ' + t.passos.length + " passos · " + t.min + " min · " + esc(t.nivel) + (t.conectar ? ' · <i>CONECTA AQUI</i>' : "") + "</span></a>"; }).join("") + "</div></section>";
    });
    $("tuLista").innerHTML = h || '<p class="tu-vazio">Nenhum tutorial com "' + esc(filtro) + '". Tente outra palavra.</p>';
  }

  /* ---------- PLAYER: o CELULAR da demonstração (25/11, dono: "simulando um iPhone ou Android, com a tela e o tamanho, como se fosse o
     usuário no celular: aperta os três pontos, abre a aba, passa o dedo e acha a opção") — tudo desenho próprio em HTML/CSS ---------- */
  var APAR = (function () { try { return localStorage.getItem("ui_tut_aparelho"); } catch (e) { return null; } })() || (/android/i.test(navigator.userAgent) ? "android" : "iphone");
  var P = null;
  var ABAS = ["⌂<br>INÍCIO", "▣<br>EMPRESA", "⌂<br>CASA", "✦<br>MARKETING", "☰<br>MAIS"];
  function linha(x, i) {
    x = String(x);
    if (x.indexOf("# ") === 0) return '<div class="tf-sec" data-i="' + i + '">' + esc(x.slice(2)) + "</div>";
    if (x.indexOf("* ") === 0) return '<div class="tf-li pri" data-i="' + i + '">' + esc(x.slice(2)) + "</div>";
    return '<div class="tf-li" data-i="' + i + '">' + esc(x) + "</div>";
  }
  var QD = window.BW_TUT_QUADROS || {};
  function quadros(t, i) { var q = QD[t.id] && QD[t.id][String(i)]; return q && q.length ? q : null; }
  function celularReal(q) {
    return '<div class="tf tf-' + APAR + (calmo ? " tf-calmo" : "") + '"><div class="tf-tela tf-real">' +
      '<div class="tf-status"><span>9:41</span>' + (APAR === "iphone" ? '<i class="tf-ilha"></i>' : '<i class="tf-furo"></i>') + '<span class="tf-ic">▂▄▆ ◔ ▭</span></div>' +
      '<div class="tf-foto"><img class="tf-img a" alt="" src="assets/tutoriais/' + esc(q[0].img) + '"><img class="tf-img b" alt="" hidden><span class="tf-onda"></span>' +
        '<div class="tf-digit" hidden><span></span><i class="tf-car">|</i></div></div>' +
      (APAR === "iphone" ? '<i class="tf-home"></i>' : '<div class="tf-nav"><i>◁</i><i>○</i><i>▢</i></div>') +
      '<div class="tf-teclado">' + teclado() + '</div><span class="tf-dedo"></span></div></div>';
  }
  function teclado() { return ["qwertyuiop", "asdfghjkl", "zxcvbnm"].map(function (r) { return '<div class="tf-tl">' + r.split("").map(function (k) { return "<i>" + k + "</i>"; }).join("") + "</div>"; }).join("") + '<div class="tf-tl"><i class="esp">espaço</i></div>'; }
  function celular(T) {
    var topo = T.topo || ["‹", ""], sis = T.app === "sistema";
    var tecl = ["qwertyuiop", "asdfghjkl", "zxcvbnm"].map(function (r) { return '<div class="tf-tl">' + r.split("").map(function (k) { return "<i>" + k + "</i>"; }).join("") + "</div>"; }).join("") +
      '<div class="tf-tl"><i class="esp">espaço</i></div>';
    return '<div class="tf tf-' + APAR + (calmo ? " tf-calmo" : "") + '"><div class="tf-tela' + (sis ? " tf-sis" : "") + '"><span class="tf-ilus">TELA ILUSTRATIVA</span>' +
      '<div class="tf-status"><span>9:41</span>' + (APAR === "iphone" ? '<i class="tf-ilha"></i>' : '<i class="tf-furo"></i>') + '<span class="tf-ic">▂▄▆ ◔ ▭</span></div>' +
      (T.app === "site" ? '<div class="tf-url">🔒 ' + esc(T.url || "") + "</div>" : "") +
      (sis ? "" : '<div class="tf-topo"><b data-k="esq">' + esc(topo[0] || "") + "</b><span>" + esc(T.titulo || "") + '</span><b data-k="dir">' + esc(topo[1] || "") + "</b></div>") +
      '<div class="tf-corpo"><div class="tf-rolo">' + (sis ? '<div class="tf-sistit">' + esc(T.titulo || "") + "</div>" : "") +
        (T.campo ? '<div class="tf-campo"><small>' + esc(T.campo.rot) + '</small><span><em class="tf-dig"></em><i class="tf-car">|</i></span></div>' : "") +
        (T.itens || []).map(linha).join("") + "</div></div>" +
      (T.app === "bw" && T.aba != null ? '<div class="tf-abas">' + ABAS.map(function (a, i) { return '<span data-aba="' + i + '" class="' + (i === T.aba ? "on" : "") + '">' + a + "</span>"; }).join("") + "</div>" : "") +
      (APAR === "iphone" ? '<i class="tf-home"></i>' : '<div class="tf-nav"><i>◁</i><i>○</i><i>▢</i></div>') +
      '<div class="tf-veu"></div>' +
      (T.folha ? '<div class="tf-folha"><i class="tf-pega"></i><b>' + esc(T.folha.titulo || "") + '</b><div class="tf-fcorpo"><div class="tf-rolo">' + T.folha.itens.map(linha).join("") + "</div></div></div>" : "") +
      (T.campo ? '<div class="tf-teclado">' + tecl + "</div>" : "") +
      '<span class="tf-dedo"></span></div></div>';
  }
  async function animar(T, run) {
    var pal = $("tuPalco"), tela = pal.querySelector(".tf-tela"), dedo = tela.querySelector(".tf-dedo");
    var vivo = function () { return P && P.run === run; };
    var w = function (ms) { return new Promise(function (r) { setTimeout(r, calmo ? 0 : ms); }); };
    var pos = function (el, fx, fy) { var a = el.getBoundingClientRect(), c = tela.getBoundingClientRect(); return { x: a.left - c.left + a.width * (fx || 0.55), y: a.top - c.top + a.height * (fy || 0.5) }; };
    async function tocar(el, campo) {
      if (!el || !vivo()) return; var q = pos(el);
      dedo.style.left = q.x + "px"; dedo.style.top = q.y + "px"; dedo.classList.add("ve"); await w(720); if (!vivo()) return;
      dedo.classList.add("aperta"); el.classList.add(campo ? "foco" : "toque"); await w(240); dedo.classList.remove("aperta"); await w(260);
    }
    async function rolarAte(corpo, el) {
      if (!el || !vivo()) return; var rolo = corpo.querySelector(".tf-rolo");
      var h = corpo.clientHeight, max = Math.max(0, rolo.scrollHeight - h + 14), dy = Math.min(max, Math.max(0, el.offsetTop - h * 0.42));
      if (dy < 10) return;
      var p0 = pos(corpo, 0.66, 0.8); dedo.style.left = p0.x + "px"; dedo.style.top = p0.y + "px"; dedo.classList.add("ve"); await w(700); if (!vivo()) return;
      dedo.classList.add("arrasta"); dedo.style.top = (p0.y - Math.min(dy, h * 0.6)) + "px"; rolo.style.transform = "translateY(" + (-dy) + "px)";
      await w(980); dedo.classList.remove("arrasta"); dedo.classList.remove("ve"); await w(260);
    }
    await w(380);
    if (T.campo && vivo()) {
      var f = tela.querySelector(".tf-campo"); await tocar(f, true); if (!vivo()) return;
      tela.classList.add("tecl"); await w(380); var dig = tela.querySelector(".tf-dig"), txt = String(T.campo.texto || "");
      for (var k = 1; k <= txt.length && vivo(); k++) { dig.textContent = txt.slice(0, k); await w(70); }
      await w(420); tela.classList.remove("tecl"); await w(360);
    }
    if (T.abre && T.folha && vivo()) {
      var gat = T.abre === "aba" ? tela.querySelector('[data-aba="4"]') : T.abre === "topo" ? tela.querySelector('[data-k="dir"]') : tela.querySelector('.tf-corpo [data-i="' + T.de + '"]');
      await tocar(gat); if (!vivo()) return; if (T.abre === "aba") { tela.querySelectorAll(".tf-abas span").forEach(function (s, i) { s.classList.toggle("on", i === 4); }); }
      dedo.classList.remove("ve"); tela.classList.add("folha"); await w(620);
      var fc = tela.querySelector(".tf-fcorpo"), alvoF = fc.querySelector('[data-i="' + T.folha.alvo + '"]');
      await rolarAte(fc, alvoF); await tocar(alvoF);
    } else if (T.alvo != null && vivo()) {
      var corpo = tela.querySelector(".tf-corpo"), alvo = corpo.querySelector('[data-i="' + T.alvo + '"]');
      await rolarAte(corpo, alvo); await tocar(alvo);
    }
    if (!vivo()) return;
    await w(300); dedo.classList.remove("ve"); terminou(run);
  }
  /* passo com as TELAS DE VERDADE: cada foto na ordem — toque (o dedo vai ao botão real), rolar (arrasta e a tela anda), digita (teclado + texto) */
  async function animarReal(q, run) {
    var pal = $("tuPalco"), tela = pal.querySelector(".tf-tela"), dedo = tela.querySelector(".tf-dedo"), caixa = tela.querySelector(".tf-foto");
    var A = caixa.querySelector(".tf-img.a"), B = caixa.querySelector(".tf-img.b"), onda = caixa.querySelector(".tf-onda"), dig = caixa.querySelector(".tf-digit");
    var vivo = function () { return P && P.run === run; };
    var w = function (ms) { return new Promise(function (r) { setTimeout(r, calmo ? 0 : ms); }); };
    var top0 = function () { return caixa.offsetTop; }, K = caixa.clientWidth / 390;
    var ponto = function (r) { return { x: (r[0] + r[2] / 2) * K, y: top0() + (r[1] + r[3] / 2) * K }; };
    function trocar(img) {   /* passa para a próxima foto com um fade curto */
      return new Promise(function (ok) {
        B.onload = B.onerror = function () { B.hidden = false; B.classList.add("ve"); setTimeout(function () { A.src = B.src; A.style.transform = ""; B.hidden = true; B.classList.remove("ve"); ok(); }, calmo ? 0 : 340); };
        B.src = "assets/tutoriais/" + img;
      });
    }
    await w(500);
    for (var k = 0; k < q.length && vivo(); k++) {
      var f = q[k];
      if (k > 0) await trocar(f.img); if (!vivo()) return;
      if (f.acao === "toque" && f.r) {
        var pt = ponto(f.r); dedo.style.left = pt.x + "px"; dedo.style.top = pt.y + "px"; dedo.classList.add("ve"); await w(760); if (!vivo()) return;
        dedo.classList.add("aperta"); onda.style.left = pt.x + "px"; onda.style.top = (pt.y - top0()) + "px"; onda.classList.remove("vai"); void onda.offsetWidth; onda.classList.add("vai");
        await w(260); dedo.classList.remove("aperta"); await w(380);
      } else if (f.acao === "rolar") {
        var h = caixa.clientHeight, x = caixa.clientWidth * 0.62, y0 = top0() + h * 0.78;
        dedo.style.left = x + "px"; dedo.style.top = y0 + "px"; dedo.classList.add("ve"); await w(650); if (!vivo()) return;
        dedo.classList.add("arrasta"); dedo.style.top = (y0 - h * 0.42) + "px"; A.style.transition = "transform .9s cubic-bezier(.3,.1,.2,1)"; A.style.transform = "translateY(-12%)";
        await w(900); dedo.classList.remove("arrasta"); dedo.classList.remove("ve"); A.style.transition = ""; await w(120);
      } else if (f.acao === "digita" && f.r) {
        var p2 = ponto(f.r); dedo.style.left = p2.x + "px"; dedo.style.top = p2.y + "px"; dedo.classList.add("ve"); await w(720); if (!vivo()) return;
        dedo.classList.add("aperta"); await w(220); dedo.classList.remove("aperta"); dedo.classList.remove("ve");
        dig.style.left = Math.max(4, f.r[0] * K) + "px"; dig.style.top = (f.r[1] * K) + "px"; dig.style.width = Math.max(80, f.r[2] * K - 8) + "px"; dig.style.minHeight = Math.max(22, f.r[3] * K) + "px";
        dig.hidden = false; tela.classList.add("tecl"); var sp = dig.querySelector("span"), tx = String(f.texto || ""); sp.textContent = ""; await w(380);
        for (var c = 1; c <= tx.length && vivo(); c++) { sp.textContent = tx.slice(0, c); await w(tx.length > 24 ? 28 : 75); }
        await w(450); tela.classList.remove("tecl"); dig.hidden = true; await w(250);
      } else await w(k === q.length - 1 ? 400 : 900);
    }
    if (!vivo()) return; dedo.classList.remove("ve"); terminou(run);
  }
  /* ---------- SOM: narração (a voz do aparelho, a mesma do assistente) + fundo musical baixinho feito na hora (WebAudio, sem arquivo de
     terceiros). 25/11, dono: "narração bem dinâmica, com fundo musical baixo… sempre dizer: Olá, sou seu assistente virtual, vou te ensinar a…".
     O navegador só deixa falar/tocar depois de um toque da pessoa: abrir o tutorial pela lista já conta; aberto pelo endereço, o botão 🔊 liga. */
  function prefSom() { try { var o = JSON.parse(localStorage.getItem("ui_tut_som") || "{}") || {}; return { narra: o.narra !== false, musica: o.musica !== false }; } catch (e) { return { narra: true, musica: true }; } }
  function gravarSom(o) { try { var a = JSON.parse(localStorage.getItem("ui_tut_som") || "{}") || {}; for (var k in o) a[k] = o[k]; localStorage.setItem("ui_tut_som", JSON.stringify(a)); } catch (e) { } }
  var podeSom = function () { try { return !navigator.userActivation || navigator.userActivation.hasBeenActive; } catch (e) { return true; } };
  function praFalar(x) {   /* tira emoji e símbolo, e escreve as palavras em MAIÚSCULAS normal (algumas vozes soletram) */
    return String(x).replace(/\p{Extended_Pictographic}|️|‍/gu, "").replace(/[＋+✓✕⧉·→↗↺▸▾⬇📋]/g, " ").replace(/\b([A-ZÀ-Ý]{4,})\b/g, function (m) { return m.charAt(0) + m.slice(1).toLowerCase(); }).replace(/\s+/g, " ").trim();
  }
  var LIGA = ["Agora, ", "Depois, ", "Em seguida, ", "Beleza! Agora, ", "Próximo passo: "];
  function textoNarrado(t, i) {
    var p = t.passos[i], d = praFalar(p.d), ult = i === t.passos.length - 1, quem = window.BWAssistente ? BWAssistente.quem() : "o seu assistente virtual";
    var abre = i === 0 ? "Olá, sou " + quem + ", e vou te ensinar a " + (t.ensina || t.titulo.toLowerCase()) + ". Primeiro: " : LIGA[(i - 1) % LIGA.length];
    if (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(d)) d = d.charAt(0).toLowerCase() + d.slice(1);
    return abre + d + (ult ? " E pronto! Viu como é fácil? Quando quiser, é só me chamar." : "");
  }
  /* 26/11, dono: "TROQUE TODAS AS NARRAÇÕES PELA MINHA VOZ" — cada passo tem um MP3 gravado com a voz clonada do dono no ElevenLabs
     ("MARCOS BONFÁ"), em trends/narracao/<tutorial>-<passo>-<conta>.mp3 (docs/tutoriais/narracao.py). A conta (h8) é do TEXTO falado:
     se o passo mudar de texto e o áudio não for refeito, toca a voz do aparelho (nunca um áudio que diz outra coisa). */
  var NARRA_URL = "https://zdtnetplvdonogmdvarx.supabase.co/storage/v1/object/public/trends/narracao/";
  /*NARRA-INI*/
  function h8(s) { var h = 5381; for (var ch of s) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0; return ("0000000" + h.toString(16)).slice(-8); }
  var SIGLAS = {BW: 1, IA: 1, LED: 1, PDF: 1, PJ: 1, PF: 1, API: 1, HD: 1, QR: 1, CPF: 1, CNH: 1, PIX: 1, UGC: 1, DJ: 1, AI: 1, BH: 1, USB: 1, GB: 1, MP4: 1, CDB: 1, PNG: 1, JPG: 1, A3: 1, A4: 1, CRM: 1};
  function limpaGravado(x) {   /* o texto que a voz gravada fala: sem símbolos, sem palavras em MAIÚSCULAS (a voz leria como sigla), siglas de verdade ficam */
    x = String(x).replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "").replace(/(\d)\s*[×:]\s*(\d)/g, "$1 por $2").replace(/R\$\s?(\d+)/g, "$1 reais").replace(/\b3D\b/gi, "3 dê").replace(/[＋+✓✕⧉·→↗↺▸▾⬇📋×⇪⇉⇩✂]/g, " ");
    x = x.replace(/(^|[^A-Za-zÀ-ÿ0-9])([A-ZÀ-Ý0-9]+(?: [A-ZÀ-Ý0-9]+)*)(?![A-Za-zÀ-ÿ0-9])/g, function (m0, antes, run) {
      var ws = run.split(" "); if (!ws.some(function (w) { return w.length > 1 && /[A-ZÀ-Ý]/.test(w); })) return m0;
      return antes + ws.map(function (w) { return SIGLAS[w] || /^\d+$/.test(w) ? w : w === "IAS" ? "IAs" : w.toLowerCase(); }).join(" ");
    });
    return x.replace(/\s+/g, " ").trim().replace(/([.!?]\s+)([a-zà-ÿ])/g, function (m0, a, b) { return a + b.toUpperCase(); }).replace(/(^|[^A-Za-z])BW(?![A-Za-z])/g, "$1bê dáblio").replace(/(^|[^A-Za-z])CRM(?![A-Za-z])/g, "$1cê erre eme");   /* a marca se fala "bê dáblio" */
  }
  function textoGravado(t, i) {
    var p = t.passos[i], d = limpaGravado(p.d), ult = i === t.passos.length - 1;
    var abre = i === 0 ? "Olá, eu sou o Marcos, da Brightway, e vou te ensinar a " + limpaGravado(t.ensina || t.titulo.toLowerCase()) + ". Primeiro: " : LIGA[(i - 1) % LIGA.length];
    if (i > 0 && /^(depois|agora|em seguida|próximo)\b/i.test(d)) abre = "Então, ";
    if (/^[A-ZÀ-Ý]([a-zà-ÿ]|\s)/.test(d)) d = d.charAt(0).toLowerCase() + d.slice(1);
    return abre + d + (ult ? (/\bpronto\b/i.test(d) ? " Viu como é fácil? Quando quiser, é só me chamar." : " E pronto! Viu como é fácil? Quando quiser, é só me chamar.") : "");
  }
  /*NARRA-FIM*/
  function audioGravado(t, i) { var m = window.BW_TUT_NARRA || {}, h = h8(textoGravado(t, i)); return m[t.id + "-" + i] === h ? NARRA_URL + t.id + "-" + i + "-" + h + ".mp3" : null; }
  var AUD = null;
  var MUS = null;
  function musica(liga) {
    if (!liga) { if (MUS) { var m0 = MUS; MUS = null; clearInterval(m0.tm); try { m0.g.gain.setTargetAtTime(0, m0.c.currentTime, 0.4); setTimeout(function () { try { m0.c.close(); } catch (e) { } }, 1600); } catch (e) { } } return; }
    if (MUS || calmo) return;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    var c = new AC(), g = c.createGain(); g.gain.value = 0; g.connect(c.destination); g.gain.setTargetAtTime(0.055, c.currentTime, 0.8);
    var BPM = 100, bt = 60 / BPM, hz = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
    var ACORDES = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]];   /* Dó, Sol, Lá menor, Fá — leve e alegre */
    function nota(n, t0, dur, tipo, vol, ataque) {
      var o = c.createOscillator(), v = c.createGain(); o.type = tipo; o.frequency.value = hz(n); v.gain.setValueAtTime(0, t0);
      v.gain.linearRampToValueAtTime(vol, t0 + (ataque || 0.01)); v.gain.exponentialRampToValueAtTime(0.0008, t0 + dur); o.connect(v); v.connect(g); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    function chimbal(t0) { var len = Math.floor(c.sampleRate * 0.04), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (var k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len);
      var s0 = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); f.type = "highpass"; f.frequency.value = 7000; v.gain.value = 0.06; s0.buffer = buf; s0.connect(f); f.connect(v); v.connect(g); s0.start(t0); }
    var prox = c.currentTime + 0.1, tempo = 0;
    function agenda() {
      while (prox < c.currentTime + 0.6) {
        var compasso = Math.floor(tempo / 8) % 4, ac = ACORDES[compasso], meio = tempo % 8;   /* 8 colcheias por compasso */
        if (meio === 0) { ac.forEach(function (n) { nota(n, prox, bt * 4.2, "triangle", 0.10, 0.35); }); nota(ac[0] - 24, prox, bt * 1.8, "sine", 0.30); }
        if (meio === 4) nota(ac[0] - 24, prox, bt * 1.6, "sine", 0.24);
        nota(ac[[0, 1, 2, 1, 2, 1, 0, 2][meio]] + 12, prox, bt * 0.9, "sine", 0.07);
        if (meio % 2 === 1) chimbal(prox);
        prox += bt / 2; tempo++;
      }
    }
    agenda(); MUS = { c: c, g: g, tm: setInterval(agenda, 180) };
  }
  function abaixar(sim) { if (MUS) try { MUS.g.gain.setTargetAtTime(sim ? 0.022 : 0.055, MUS.c.currentTime, 0.25); } catch (e) { } }
  function calar() { if (AUD) { try { AUD.onended = AUD.onerror = null; AUD.pause(); } catch (e) { } AUD = null; } try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) { } }
  function narrar(i, run) {
    var t = P.t, S = window.speechSynthesis;
    if (!P.som || !prefSom().narra) { P.falaOk = true; return; }
    var gravado = audioGravado(t, i);
    if (gravado) {   /* a voz do dono, gravada */
      var a = new Audio(gravado), fim = false; AUD = a; a.preload = "auto";
      var pronto = function () { if (fim || !P || P.run !== run) return; fim = true; AUD = null; abaixar(false); P.falaOk = true; seguir(run); };
      a.onended = pronto; a.onerror = function () { if (fim) return; fim = true; AUD = null; if (P && P.run === run) narrarAparelho(i, run); };
      abaixar(true); var tp = a.play(); if (tp && tp.catch) tp.catch(function () { if (fim) return; fim = true; AUD = null; if (P && P.run === run) narrarAparelho(i, run); });
      return;
    }
    narrarAparelho(i, run);
  }
  function narrarAparelho(i, run) {
    var t = P.t, S = window.speechSynthesis;
    if (!S) { P.falaOk = true; seguir(run); return; }
    var pedacos = (textoNarrado(t, i).match(/[^.!?:]+[.!?:]*\s*/g) || []).map(function (x) { return x.trim(); }).filter(Boolean), v = null, n = 0;
    try { v = window.BWAgente && BWAgente.voz && BWAgente.voz(); } catch (e) { }
    var acabou = function () { if (!P || P.run !== run) return; abaixar(false); P.falaOk = true; seguir(run); };
    var prox = function () {
      if (!P || P.run !== run) return; if (n >= pedacos.length) { acabou(); return; }
      var u = new SpeechSynthesisUtterance(pedacos[n++]); u.lang = "pt-BR"; u.rate = Math.min(1.35, ((v && v.velocidade) || 1.05) * 1.04); u.pitch = (v && v.tom) || 1.05;
      if (v && v.obj) { u.voice = v.obj; u.lang = v.obj.lang; }
      var foi = false, seg = setTimeout(function () { if (!foi) { foi = true; prox(); } }, 4000 + pedacos[n - 1].length * 140);   /* voz travada não prende o tutorial */
      u.onend = u.onerror = function () { if (foi) return; foi = true; clearTimeout(seg); prox(); };
      try { S.speak(u); } catch (e) { foi = true; clearTimeout(seg); acabou(); }
    };
    abaixar(true); setTimeout(prox, 140);
  }
  function terminou(run) { if (!P || P.run !== run) return; P.animOk = true; seguir(run); }
  function seguir(run) {
    if (!P || P.run !== run || !P.animOk || !P.falaOk || !P.tocando) return;
    P.tm = setTimeout(function () { if (!P || P.run !== run) return; if (P.i < P.t.passos.length - 1) mostrar(P.i + 1); else { P.tocando = false; musica(false); botao(); } }, calmo ? 4200 : P.som ? 700 : 1500);
  }
  function botaoSom() { var b = $("tuSom"); if (!b) return; var lig = P && P.som; b.textContent = lig ? "🔊 COM NARRAÇÃO" : "🔈 OUVIR NARRAÇÃO"; b.classList.toggle("on", !!lig); b.classList.toggle("chama", !lig && prefSom().narra); }
  function mostrar(i) {
    var t = P.t, p = t.passos[i]; P.i = i; clearTimeout(P.tm); P.run = (P.run || 0) + 1; P.animOk = false; P.falaOk = false; calar();
    var q = p.tela ? null : quadros(t, i);
    $("tuPalco").innerHTML = q ? celularReal(q) : celular(p.tela || { app: "bw", titulo: t.titulo, itens: [p.t] });
    $("tuLegenda").innerHTML = "<b>" + (i + 1) + " · " + esc(p.t) + "</b> " + esc(p.d);
    document.querySelectorAll(".tu-passo").forEach(function (el, k) { el.classList.toggle("on", k === i); el.classList.toggle("feito", k < i); });
    $("tuBarra").style.width = ((i + 1) / t.passos.length * 100) + "%";
    document.querySelectorAll("[data-ap]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-ap") === APAR); });
    if (P.som && P.tocando && prefSom().musica) musica(true);
    var run = P.run; narrar(i, run);
    if (q) animarReal(q, run); else animar(p.tela || {}, run);
    botaoSom();
  }
  function botao() { $("tuPlay").textContent = P.tocando ? "⏸ PAUSAR" : (P.i >= P.t.passos.length - 1 ? "↻ VER DE NOVO" : "▶ CONTINUAR"); }

  /* ---------- DETALHE ---------- */
  function abrir(id, empurrar) {
    var t = TUT.filter(function (x) { return x.id === id; })[0];
    if (!t) { voltar(false); return; }
    var c = catDe(t.cat);
    if (empurrar) history.pushState({ t: id }, "", "?t=" + id);
    $("tuIndice").hidden = true; var D = $("tuDet"); D.hidden = false; D.style.setProperty("--c", c.cor);
    D.innerHTML = '<button type="button" class="tu-voltar" id="tuVoltar">‹ TODOS OS TUTORIAIS</button>' +
      '<div class="tu-cab"><span class="ic">' + t.ic + '</span><div><small>' + c.ic + " " + esc(c.nome) + "</small><h1>" + esc(t.titulo) + "</h1><p>" + esc(t.resumo) + '</p><p class="meta">' + t.passos.length + " passos · " + t.min + " min · " + esc(t.nivel) + "</p></div></div>" +
      (t.precisa ? '<div class="tu-precisa"><b>VOCÊ VAI PRECISAR:</b> ' + t.precisa.map(esc).join(" · ") + "</div>" : "") +
      (t.texto ? '<div class="tu-texto">' + t.texto.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" : "") +
      '<div class="tu-player"><div class="tu-apar" role="group" aria-label="Aparelho da demonstração"><button type="button" data-ap="iphone">📱 iPhone</button><button type="button" data-ap="android">🤖 Android</button><button type="button" id="tuSom" class="tu-som"></button></div>' + (t.video ? '<video src="' + esc(t.video) + '" controls playsinline preload="metadata" class="tu-video"></video>' : "") +
      '<div class="tu-palco" id="tuPalco"></div><div class="tu-prog"><i id="tuBarra"></i></div><p class="tu-legenda" id="tuLegenda" aria-live="polite"></p>' +
      '<div class="tu-ctl"><button type="button" id="tuAnt" aria-label="Passo anterior">‹</button><button type="button" id="tuPlay" class="pri"></button><button type="button" id="tuProx" aria-label="Próximo passo">›</button></div></div>' +
      '<ol class="tu-passos">' + t.passos.map(function (p, i) { return '<li><button type="button" class="tu-passo" data-p="' + i + '"><span class="n">' + (i + 1) + "</span><span><b>" + esc(p.t) + "</b><small>" + esc(p.d) + "</small></span></button></li>"; }).join("") + "</ol>" +
      (t.conectar ? '<div class="tu-conectar"><h2>🔌 CONECTE AQUI MESMO</h2><p>Siga os passos acima com este painel aberto: abrir o site, copiar e colar. Ele confere e conecta sozinho.</p><div data-mia="' + t.conectar + '"></div></div>' : "") +
      (t.duvidas ? '<div class="tu-duvidas"><h2>DÚVIDAS COMUNS</h2>' + t.duvidas.map(function (d) { return "<details><summary>" + esc(d[0]) + "</summary><p>" + esc(d[1]) + "</p></details>"; }).join("") + "</div>" : "") +
      (t.link ? '<a class="tu-ir" href="' + esc(t.link[0]) + '">' + esc(t.link[1]) + " →</a>" : "") +
      '<div class="tu-mais"><b>Outros de ' + esc(c.nome) + ":</b> " + TUT.filter(function (x) { return x.cat === t.cat && x.id !== t.id; }).map(function (x) { return '<a href="?t=' + x.id + '" data-t="' + x.id + '">' + x.ic + " " + esc(x.titulo) + "</a>"; }).join("") + "</div>";
    P = { t: t, i: 0, tocando: !calmo, tm: 0, run: 0, som: podeSom() && prefSom().narra };
    $("tuVoltar").onclick = function () { voltar(true); };
    D.querySelectorAll("[data-ap]").forEach(function (b) { b.onclick = function () { APAR = b.getAttribute("data-ap"); try { localStorage.setItem("ui_tut_aparelho", APAR); } catch (e) { } mostrar(P.i); }; });
    $("tuSom").onclick = function () {
      if (P.som) { P.som = false; gravarSom({ narra: false }); calar(); musica(false); botaoSom(); P.falaOk = true; seguir(P.run); return; }
      P.som = true; gravarSom({ narra: true }); P.tocando = true; mostrar(P.i); botao();
    };
    $("tuPlay").onclick = function () { if (!P.som && prefSom().narra) P.som = true; if (P.i >= t.passos.length - 1 && !P.tocando) { P.tocando = true; mostrar(0); } else { P.tocando = !P.tocando; if (P.tocando) mostrar(P.i); else { clearTimeout(P.tm); calar(); musica(false); } } botao(); };
    $("tuAnt").onclick = function () { P.tocando = false; mostrar(Math.max(0, P.i - 1)); botao(); };
    $("tuProx").onclick = function () { P.tocando = false; mostrar(Math.min(t.passos.length - 1, P.i + 1)); botao(); };
    D.querySelectorAll(".tu-passo").forEach(function (b) { b.onclick = function () { P.tocando = false; mostrar(+b.getAttribute("data-p")); botao(); $("tuPalco").scrollIntoView({ block: "nearest", behavior: calmo ? "auto" : "smooth" }); }; });
    mostrar(0); botao();
    if (t.conectar && window.BWMinhasIAs) BWMinhasIAs.desenhar();
    document.title = t.titulo + " — Tutoriais — Brightway";
    window.scrollTo(0, 0);
  }
  function voltar(empurrar) {
    if (P) { clearTimeout(P.tm); P = null; } calar(); musica(false);
    if (empurrar) history.pushState({}, "", location.pathname);
    $("tuDet").hidden = true; $("tuIndice").hidden = false; document.title = "Tutoriais — Brightway"; lista();
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-t]"); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); abrir(a.getAttribute("data-t"), true); return; }
    var c = e.target.closest("[data-cat]"); if (c) { catSel = c.getAttribute("data-cat"); lista(); }
  });
  $("tuBusca").addEventListener("input", function () { filtro = this.value.trim(); lista(); });
  window.addEventListener("popstate", function () { var id = new URLSearchParams(location.search).get("t"); if (id) abrir(id, false); else voltar(false); });
  $("tuTotal").textContent = TUT.length + " tutoriais em " + CATS.length + " assuntos";
  var ini = new URLSearchParams(location.search).get("t");
  if (ini) abrir(ini, false); else lista();
  window.__tut = { TUT: TUT, CATS: CATS, abrir: abrir, textoNarrado: textoNarrado, textoGravado: textoGravado, audioGravado: audioGravado, quadros: quadros, P: function () { return P; } };
})();
