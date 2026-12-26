# Celular: iPhone, Android, toque, rolagem e tela cheia

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

O que quebra no celular e não aparece no PC: seletor de arquivo que só abre com o dedo direto, rolagem dentro de rolagem que prende o dedo, gesto de voltar pela borda, vidro do Safari embaçando o topo, modo silencioso deixando a voz muda, toque tremido perdendo o clique.

**Arquivos principais:** assets/bw-ferramentas.js (faixaFirme, travarBorda, toqueDuplo), assets/layout.js

## Regras e erros já vividos nesta área (137)

45. Tela cheia por cima da página (editor, folhas): no celular a página de trás precisa SUMIR e TRAVAR (html.ed-aberto: body fixo,
    .bw-shell/.bw-abas escondidos, touchmove e pinça bloqueados fora das áreas que rolam) — no iPhone o topo do editor ficava "travado".
    Campo de digitar com letra ≥ 16 px (menos que isso o iPhone amplia a tela sozinho ao tocar). Teste com toque: p.devices["iPhone 13"].
47. Arquivo escolhido no seletor (input file) é COPIADO para a memória na hora (Blob de arrayBuffer): o iPhone invalida o original depois
    e o salvar dava "decod". Se mesmo assim não abrir, salva com a prévia e avisa — nunca falha calado.
49. IA de imagem no aparelho (MediaPipe): segmentador com delegate "CPU" (no iPhone a GPU troca as categorias); efeitos por máscara com
    desfoque que funciona em qualquer navegador (reduzir/ampliar, não ctx.filter); teste local com MÁSCARAS FALSAS conferindo pixel
    (docs/testes/teste_ia_retoque.py) e teste no ar com o modelo real.
67. VOZ DO NAVEGADOR (speechSynthesis): a primeira fala precisa nascer DENTRO de um toque (iPhone/Android) → fala muda no toque do robô
    (destravar); nunca speak() logo depois de cancel() (o Chrome engole) → só cancela se estiver falando e espera 120 ms; se a fala não
    começar em 3 s, tenta a voz padrão e avisa na tela (volume de mídia / silencioso). Sem regex com lookbehind (Safari antigo quebra o arquivo todo).
    "Eventos dispararam" no teste NÃO prova que o dono ouviu — perguntar em qual aparelho/navegador.
68. iPhone: com o MICROFONE aberto (reconhecimento ou gravação) a fala do navegador sai MUDA, mesmo com onstart/onend normais → toda fala
    que não vem da escuta desliga o microfone antes (soltarMic) e a sessão volta para "playback". Android/Chrome não informa qual voz é
    masculina (só "português Brasil"): depende da voz padrão do sistema. Diagnóstico na tela (⚙ → 🔊 OUVIR A VOZ, linha vNN) antes de adivinhar.
69. iPhone "sem fala" com o diagnóstico dizendo que COMEÇOU a falar = MODO SILENCIOSO (a voz do navegador obedece à chave; o bip do
    AudioContext não) — perguntar isso PRIMEIRO, antes de mexer em código (16–17/11: 5 versões até descobrir).
71. Prévia presa no topo do celular que ocupa boa parte da tela: a página reserva a altura dela na rolagem (scrollPaddingTop calculado
    no JS) — sem isso o botão tocado fica escondido atrás da prévia (teste: clicar em botões no fim do painel em 390 px).
73. Safari do iPhone (fora do app instalado) põe um efeito de VIDRO fosco no alto da tela, por cima da página: barra de tela cheia
    encostada no topo fica "embaçada" (editor de fotos, 17/11). Tela cheia no Safari iOS → barra desce ~30 px abaixo da área segura
    (classe html.ed-safari) e o theme-color vira a cor da barra enquanto ela está aberta; no app instalado não muda nada.
76. Vídeos de exemplo da galeria saem dos MESMOS roteiros dos modelos (assets/reels-modelos.js → motor/exemplos-web.mjs); teste confere
    que todo modelo tem .mp4 + .jpg. sw.js não guarda vídeo/áudio nem pedido com Range (o Safari não tocava o vídeo vindo do cache).
82. Vídeo feito no navegador (assets/reels-celular.js): quadro = SVG foreignObject do HTML do motor → canvas → WebCodecs H.264 → MP4 montado
    no aparelho. Dentro do foreignObject NADA de fora carrega: fontes do Google embutidas em base64 (só latin, só as usadas), imagens blob
    viram data:, <script>/<link> removidos; imagem do quadro por data: (blob: "suja" o canvas). WebCodecs só existe em página segura
    (https ou localhost do teste; about:blank não tem). Som: AAC do codificador (sem description → 0x11 0x90) → AAC pelo MediaRecorder
    (iPhone; AudioContext nasce no toque) → Opus (avisar) → mudo (avisar); o aviso verde mostra qual caminho foi usado.
    Filmagem (<video>) não entra → mensagem mandando para o PC. Teste confere o MP4 com ffprobe + decodificação inteira + volume.
83. Prévia de animação no celular: nada de camada maior que a tela com blur ou mix-blend-mode, nem will-change em cada palavra — o
    iPhone (pior ainda no navegador de dentro do Instagram/WhatsApp) derruba a página por memória ("Um problema ocorreu repetidamente").
    A prévia do celular tira esses enfeites; o vídeo final continua com eles. "N blocos de som" no diagnóstico NÃO prova que há som:
    mostrar também o tamanho médio do bloco e os primeiros bytes.
92. Editor de blocos ligados (Quadro): ligar por ARRASTE da porta + modo de toque que CONTINUA ligado até ✓ PRONTO (um toque = uma ligação fazia
    parecer que "só liga uma por vez"); a ordem não pode depender de "uma saída por bloco" (ordem topológica + posição). Painel que cobre a tela
    fecha primeiro no Esc. Resposta de IA em texto livre é limpa (marcação, "Prompt:", aspas em volta) antes de ir para o campo.
93. Editor com camadas: a ORDEM é uma lista só para todos os tipos (chaves "a:id", "t:id", "logo") — ordem por tipo ("adesivos, depois textos,
    depois logo") impede pôr um item acima do outro. Máscara pintada guarda os TRAÇOS em fração do alvo (não um bitmap): serve para a prévia
    reduzida, o arquivo final e o desfazer. Botão de 2 estados que os testes/usuários já conhecem (ANTES) não vira de 3 estados: o modo novo
    (LADO A LADO) é um seletor que aparece quando ele está ligado. "Segurar para ver" cancela se o dedo andar (senão briga com o arrastar).
95. Editor de vídeo no navegador: som de cada <video>/<audio> passa por createMediaElementSource → ganho → (alto-falante + MediaStreamDestination)
    para a gravação pegar o MESMO som da prévia; o AudioContext nasce no toque de TOCAR/EXPORTAR. Teste de exportação confere o ARQUIVO (ffprobe:
    trilhas, quadros, volume), não só "o botão respondeu". Canvas de prévia leva max-height em vh no próprio canvas (max-height:100% dentro de
    flex deixou a prévia maior que a tela). Prévia presa no celular: scroll-padding calculado no JS com a altura real dela + a das abas de baixo.
107. Janela/painel com cabeçalho + conteúdo + rodapé fixo em GRADE ou FLEX: o item que rola precisa de min-height:0 (e a linha da grade minmax(0,1fr)),
     senão cresce com o conteúdo e empurra o rodapé (botões) para fora — no PC do dono, com zoom de 125%, o AVANÇAR sumia. Conteúdo longo: barra de
     rolagem visível + aviso "ROLE PARA VER MAIS". Testar com a tela do dono (1534×816 CSS = 1920×1020 a 125%) e conferir que o rodapé está na tela.
109. Do site para o PC (app BW) vão só DADOS: o Estúdio de motion baixa `nome.<fundo>.bwmotion.json` e o app monta o HTML com a cópia LOCAL do motor
     (motor/motion-motor.js, IGUAL ao assets/motion-motor.js — teste-app confere); nunca rodar HTML baixado no Chromium com acesso a arquivos.
     Motor de motion = cada quadro só de t (montar + seek), textos sempre por textContent (marcação no texto vira texto). Teste com mouse:
     elemento fora da tela não recebe clique (scroll_into_view antes) e ◆ por cima da barra pega o toque (escolher barra sem ◆). Inserir trecho
     por texto num arquivo: contar antes quantas vezes o texto aparece (o bloco entrou duas vezes no teste-app).
111. Arrastar-e-soltar próprio (pointer events, sem HTML5 drag): mouse começa depois de 5 px; toque só depois de segurar ~220 ms (senão é
     rolagem) e então touchmove com preventDefault (listener passive:false); rolagem na borda num laço de requestAnimationFrame (dedo PARADO
     na borda não gera pointermove); alvo por elementFromPoint com o fantasma em pointer-events:none; clique logo depois do soltar é engolido.
     Teste: mouse do Playwright e toque pelo CDP (Input.dispatchTouchEvent). Tamanho livre de vídeo: o nível do H.264 sobe com a área do quadro.
112. TELA FIXA (regra do dono, 20/11): em toda tela de edição a mídia editada fica SEMPRE à vista e os painéis/menus é que rolam —
     BWFerr.telaFixa (PC: editor na altura da janela, cada painel com rolagem própria; celular: prévia sticky como filha direta do contêiner
     alto — sticky dentro de uma grade solta quando a grade acaba). Editor novo = chamar telaFixa e medir a prévia pela altura do palco.
113. Ferramentas/atalhos comuns (assets/bw-ferramentas.js): tecla sozinha troca de ferramenta, nunca quando se digita num campo; atalho com
     Ctrl não rouba o Ctrl+Z do campo de texto; mensagem de aviso que troca a classe inteira (el.className = …) apaga classes postas por
     outro módulo → marcar com atributo data-*. Menu aberto por TOQUE ignora o clique dos primeiros 450 ms (o dedo que abriu não escolhe);
     Esc que fecha menu/ajuda usa stopImmediatePropagation (senão fechava também o editor).
115. Efeito de cor em canvas que precisa valer no iPhone: modos de mistura (saturation, color, soft-light, overlay, multiply) numa camada
     fora da tela + destination-in com a própria mídia; desfoque por reduzir/ampliar. Transição entre clipes = o que sai fica no último
     quadro e o que entra é desenhado por cima com recorte/posição/opacidade; teste confere o PIXEL no meio da transição.
124. 3D no site é MOTOR PRÓPRIO em canvas 2D (assets/bw3d-motor.js — sem biblioteca de fora, sem WebGL: funciona sem internet, no iPhone e
     dentro do BWReelsCelular.gerar com `desenhar(t,ctx)`): projeta, ordena por profundidade (pintor) e pinta cada face com luz; face virada
     para o outro lado some quando a malha é fechada (`fechado`), senão a normal é invertida para iluminar os dois lados. Limite do método:
     uma face grande pode passar à frente de faces pequenas — modelo fechado e bem exportado resolve. Leitores: GLB (sem Draco/meshopt — o
     JSON do GLB pode vir terminado em \0, tirar antes do JSON.parse; baseColorFactor é LINEAR → converter para sRGB), OBJ e STL (texto e binário).
150. Arrastar da biblioteca com pointer events: a miniatura <img> começava o arrastar NATIVO do navegador e engolia os pointermove (o fantasma
     ficava parado) → dragstart com preventDefault na biblioteca; pointercancel sempre encerra o arraste. No celular a biblioteca fica LONGE
     da linha do tempo: dedo parado perto da borda rola a PÁGINA (não só a linha do tempo). Teste: CDP touch com o dedo parado na borda.
152. LAYOUT DE APP (assets/ve-app.js + ve-app.css, decisão do dono com prints do CapCut): no celular/tablet (≤ 900 px ou toque ≤ 1180 px) o editor
     vira app — topo fino, prévia grande, ▶ no meio, linha do tempo fina com a AGULHA PARADA NO MEIO (rolar = andar no vídeo; padding de meia
     largura no #veRolo, scrollLeft = T × PPS), FAIXA DE FERRAMENTAS que rola para o lado e muda com a seleção, FOLHA de baixo com UM grupo do
     AJUSTES (o grupo leva data-g; a folha esconde os outros). O ve-app.js NÃO desenha nada de novo: MOVE os pedaços que o video-editor.js já
     desenha (#veProp, #veMidia, #veCriar…) e clica nos MESMOS botões — mudança de função continua sendo feita no video-editor.js. Ele vem ANTES
     do video-editor.js (liga html.ve-app; vigia 7.8h). No app, dedo em take NÃO escolhido rola; toque (click) escolhe; segurar abre as opções.
     UM layout só no celular (dono, 22/11: "deixe um só") — ?layout=classico existe só para os testes de função antigos; o teste_video_app.py cobre o app.
153. Botão fixo por cima da linha do tempo (＋) pega o toque de quem mira o MEIO de uma camada comprida: no teste, tocar na parte visível do take.
     Faixa que rola para o lado: o ‹ VOLTAR fica preso à esquerda (position:sticky), senão some quando a pessoa rola até o fim. Toque no "vazio" antes
     do tempo zero cai no PADDING do #veRolo, não no #veFaixas: ouvir o toque no contêiner que rola. Folha que reusa a biblioteca volta a aba certa
     (a aba de transições ficava aberta e o "trocar pelo meu take" mostrava a biblioteca vazia). Peça que outro módulo põe no layout antigo
     (#vmFaixa dos modelos) precisa ser trazida para o app.
154. APP BW = SOFTWARE, não site (dono, 22/11): a janela abre MAXIMIZADA (--start-maximized); a 1ª tela é a ABERTURA (app/index.html, núcleo em
     tela cheia + BRIGHTWAY · SEU SOFTWARE INTELIGENTE + ENTRAR no centro) e o ENTRAR leva à página do robô (index.html). As ferramentas do PC
     ficam em app/index.html#pc (link da abertura e botão ⌂ BW). Dentro do app as páginas da plataforma ganham html.bw-no-app (modos.js, quando
     window.BW_APP existe): menu lateral SEMPRE escondido (☰ abre por cima, toque fora fecha), sem abas de celular, largura total e tudo que tem a
     classe so-web some (APP DOWNLOAD, instalar no celular, BAIXAR O APP). Opção nova que só serve na web = classe so-web.
161. BOTÃO FLUTUANTE QUE SE ARRASTA (Tio Cláudio, 22/11): pegar só depois de SEGURAR ~350 ms parado (mexer antes = rolagem normal), touchmove com
     preventDefault só enquanto arrasta, lugar em FRAÇÃO da tela no aparelho (ui_agente_pos) e sempre acima das barras de baixo; o clique logo depois
     de soltar é engolido UMA vez (flag consumida), senão o clique seguinte do mouse também era ignorado. Menu de caixa que fica no pé da tela do
     celular abre PARA CIMA (mede o espaço acima × abaixo, descontando as abas) (auto: teste_agente_arrastar.py).
162. MÍDIA QUE NÃO ABRE (vídeo HEVC/H.265, foto HEIC do iPhone, codec raro) entrava calada com 5 s e tela preta: quem importa marca `m.ruim` (sem metadados /
     sem quadro / imagem que não carrega), mostra ⚠ NÃO ABRE AQUI na biblioteca e o aviso diz o que fazer (iPhone: Câmera → Formatos → Mais compatível).
     Vários arquivos: aviso "Trazendo N de M" e a biblioteca redesenhada a cada um. No celular, pôr um item (mídia ou som) FECHA a folha e avisa onde
     entrou — a folha aberta fazia parecer que nada tinha acontecido. AVISO por cima da prévia/linha do tempo = pointer-events:none (engolia toques).
164. TELA PARADA (dono: "ao rolar as ferramentas a tela anda junto como bloco"): páginas de edição (bw-foco) com overscroll-behavior none no html/body e
     overscroll-behavior-x none em tudo; faixas que rolam com touch-action pan-x. NUNCA overflow-x:hidden no BODY: vira área de rolagem própria e a
     prévia sticky some (no teste ela foi parar a −942 px) — use overflow-x:hidden só no html e overflow-x:clip no body. Ações de botão/tecla
     (aparar, dividir, duplicar, apagar, colar, pôr take) gravam o passo do desfazer NA HORA (antes duas ações em < 0,3 s viravam um passo só);
     ligações diretas (onclick = dividir) viram funções que chamam pelo nome, para valer a versão embrulhada (auto: teste_video_midia.py).
165. DESFAZER QUE PRECISA DE DOIS TOQUES: a foto do histórico não pode conter carimbo que o SALVAR muda sozinho (P.atualizado = Date.now()
     700 ms depois): o desfazer via "mudou" e gravava um passo igual com outro carimbo. Foto do histórico = JSON sem o carimbo (foto() no
     motion.js e no telas.js). Teste do desfazer = UM toque, esperando o salvar passar (> 0,8 s).
167. FAIXA QUE "DESCOLA PARA O LADO" no celular (dono, 22/11): é o ELÁSTICO da rolagem nativa do navegador nas pontas (iPhone principalmente) —
     overscroll-behavior só impede passar para a página, não tira o quique da própria faixa. Faixas e linha do tempo dos apps de edição usam
     BWFerr.faixaFirme (bw-ferramentas.js): overflow-x hidden + touch-action pan-y, o dedo move o scrollLeft preso entre 0 e o fim, com inércia;
     clique logo depois de arrastar é engolido; setinhas ‹ › discretas nas pontas (toque anda ~60%, segurar anda direto). Seta que some quando
     chega na ponta continua pegando o toque por 450 ms (.pressa) — senão o toque CAI no botão de baixo e abre outra ferramenta (achado no teste).
     Evento touchstart sintético (new Event) não tem touches: conferir antes de ler .length.
168. NO TOQUE, SEGURAR O DEDO NÃO ABRE MENU (dono, 22/11: "atrapalha o arraste"): BWFerr.contexto só abre com botão direito (contextmenu
     confiável vindo de mouse); as opções no celular ficam no ⋯ MAIS da faixa (contextmenu por código, isTrusted false). Segurar ~0,3 s PARADO
     num take/barra não escolhido PEGA e já arrasta (video-editor segurarPegar, motion SEGM); window.__bwSegurando faz a faixaFirme parar de rolar.
     Item redesenhado no meio do toque perde os eventos: setPointerCapture no contêiner ao pegar. Teste de arrastar: item com espaço para andar.
172. ARRASTAR NÃO DECIDE PELO USUÁRIO (dono, 22/11 10:05): aviso que mostra escolhas NUNCA aplica uma delas ao soltar. Editor de vídeo: take
     cobrindo ≥ 60% do outro (e o ponteiro em cima dele) → ao soltar abre a ESCOLHA (#veEscolha: TROCAR / SUBSTITUIR / PÔR POR CIMA / CANCELAR;
     Esc ou toque fora = cancelar, o take volta); menos que isso = ENCOSTAR no vizinho (sem trocar nem criar camada). Camada nova "na hora" durante
     o arraste acabou. Motion: barra levada a outra camada → escolha #moEscolha (trocar / por cima / por baixo / cancelar). TRANSIÇÃO vai na EMENDA
     da AGULHA (emendaNaAgulha, ◆ acende amarelo, tolerância 14 px); longe da emenda o toque só avisa — nunca aplica em take errado. Teste de
     arrastar usa take com espaço livre (encostar no vizinho agora não move) (auto: teste_video_arrastar.py, teste_motion_ferramentas.py).
177. Biblioteca de modelos = LISTA de combinações (modelo + estilo + cores + fontes + animação), nunca arte pronta: as miniaturas são desenhadas
     pelo MESMO render() com dados de exemplo (troca E por um instante e devolve no finally). Animação em canvas = cada quadro só de t
     (bichinhos e efeitos em assets/convite-anim.js, desenho próprio); o laço da prévia NÃO chama gravar() por quadro (o debounce nunca
     terminava) — gravar fica no agendar(). Fundo pronto vai para um cache por tamanho+estilo+cores (redesenhar a cada quadro travava).
     Modelo de fundo claro não usa o degradê escuro padrão (rodapé ficava "sujo"): tabela CAIXA_ESTILO (nenhum/vidro). Arrastar item na
     prévia só tira o toque da página (touch-action:none) quando há item para arrastar. Vídeo = BWReelsCelular.gerar com desenhar(t)
     (auto: teste_convites.py confere o MP4 no ffprobe e quadros diferentes; vigia 7.8j).
180. Todo <video>/<audio> criado só para LER (duração, miniatura) é SOLTO no fim — pause + removeAttribute("src") + load() — inclusive no erro e no
     prazo esgotado. O editor abria 2 por arquivo e nunca soltava: 36 takes = 74 players abertos, o limite do navegador; dali em diante tudo "não
     abria" e o aviso culpava HEVC (dono, 22/11: 26 takes da mesma câmera). Linha do tempo só mantém o <video> dos clipes perto da agulha (−3 s…+1 s;
     solta além de 8 s). "Não abre" só depois de 2 tentativas (15 s e 25 s, 4K pesado) e o motivo vem do ARQUIVO (hvc1/hev1 no começo/fim = HEVC).
     Arquivo grande fora do iPhone não é copiado para a memória (o File serve); IndexedDB sem espaço = fica só na sessão, sem quebrar. Capa e
     duração guardadas com a mídia (reabrir não abre 37 vídeos 4K de novo). Mesmo conserto em telas.js, album.js e bw-criacoes.js.
     Teste: contar os players vivos (gancho no setter de src) depois de importar 36 takes = 0 (docs/testes/teste_video_takes.py). Input dentro de
     flex precisa de min-width:0 (controle.html estourava 132 px no celular).
186. Segurar 0,5 s num objeto da prévia (Criador, objetos animados) abre as opções (maior, menor, virar, duplicar, frente/trás, apagar) pelo BWFerr.menu,
     o mesmo do botão direito; Delete apaga, Ctrl+D duplica, Esc solta. Menu aberto por toque ignora o clique dos primeiros 450 ms (teste espera).
187. EDITOR DE FOTOS — ENTRADA com BIBLIOTECA (assets/fotos-inicio.js): palco grande + BIBLIOTECA (RECENTES no IndexedDB bw_fotos_rec, até 40;
     CRIAÇÕES; ★ MARCA). Elemento que outro arquivo já ligou (input #arquivos, #solta) é MOVIDO, nunca recriado por innerHTML (perde o onchange).
     Foto reaberta da biblioteca não entra de novo nas recentes (flag durante o adicionar — o MutationObserver chega antes do fim). Safari do
     iPhone novo (vidro "Liquid Glass") desfoca uma faixa maior: barra do editor desce 48 px + bloco liso da mesma cor por trás.
189. iPhone: <input type=file> criado no JS e NÃO posto na página abre a galeria mas o change não dispara ("camadas não acrescenta a foto"). Todo
     seletor de arquivo vai DENTRO da página (escondido fora da tela) e sai depois do change. Teste clica no BOTÃO de verdade (expect_file_chooser),
     não só chama a função.
190. iPhone "TOPO EMBAÇADO" no app instalado (print do dono, 22/11): o meta apple-mobile-web-app-status-bar-style="black-translucent" põe a
     PÁGINA INTEIRA por baixo da barra de status, e o iOS novo embaça o que passa por baixo dela (‹ e título da página borrados ao rolar).
     Todas as páginas usam "black" (barra de status opaca, página começa abaixo dela) — o app lê isso da página de abertura, então o usuário
     precisa FECHAR e abrir o app de novo (ou tirar e pôr de novo na tela de início). Página com viewport-fit=cover desce env(safe-area-inset-top).
191. EDITOR DE FOTOS NO DEDO (dono, 22/11: "a foto está estática"): o toque mexe em TUDO em qualquer aba — um dedo arrasta o item que está POR CIMA
     (itensDe ao contrário, pulando os escondidos), dois dedos esticam (e giram, nas camadas) o item que o 1º dedo pegou ou dão zoom na foto, segurar
     0,5 s parado abre as OPÇÕES (frente, subir, descer, trás, maior, menor, espelhar, duplicar, esconder, editar, excluir; na foto: corte, antes e
     depois, substituir, desfazer). Ouvir o PALCO inteiro, não só o canvas: o 2º dedo cai fora da foto. O "segurar para ver o antes" saiu (fica no
     botão ANTES). Teste: toque pelo CDP com 1 e 2 dedos (teste_fotos.py, seção iPhone).
192. ROLAGEM DENTRO DE ROLAGEM (dono, 22/11: "entro no editor de vídeo e a tela fica travada, não rola"): lista com overflow:auto + overscroll-behavior:
     contain DENTRO de outra que rola prende o dedo/rodinha — a de dentro não tem para onde ir e a de fora não anda (biblioteca de efeitos/transições na
     folha do celular; corpo da linha do tempo do Motion na tela fixa, que escondia as últimas camadas). Dentro de folha/painel que rola, só UM rola:
     o de dentro fica overflow:visible (ou o de fora vira flex com overflow:hidden e o de dentro flex:1/min-height:0). Teste geral:
     docs/testes/teste_rolagem.py (todas as páginas × 1280 rodinha / 390 dedo: erro ao abrir, conteúdo fora da tela sem rolagem, rolagem aninhada com
     contain, caixa que não rola). Folha que só aparece depois de um toque não entra na varredura → teste da própria ferramenta (teste_video_app).
194. LAYOUT DE APP QUE DEPENDE DO "PRONTO" DO EDITOR (dono, print do iPhone 22/11: o editor de vídeo abria no layout ANTIGO e travado; no Android
     abria certo): o ve-app.js esperava window.__veProntoOk por 10 s e depois DESISTIA mostrando o layout do PC — e o "pronto" só chegava depois
     de reabrir TODAS as mídias/pastas/proxies guardadas (lento no iPhone; e um erro no caminho deixava o "pronto" sem vir nunca). Casca de app
     monta assim que o editor EXISTE (máx. 3 s esperando o pronto) e nunca cai no layout antigo no celular; o começo do editor fica em try/catch
     e o "pronto" chega sempre (auto: teste_video_app.py simula um editor que nunca avisa pronto). Print com a tela "errada" → comparar com o
     Android antes de culpar o cache.
195. EDITOR DE FOTOS — camadas (dono, 22/11): dois dedos ESTICAM LIVRE (largura e altura separadas, no eixo do item; `alt` = % da altura natural,
     100 = proporção original; dedos girando = modo girar), arrastar passa da foto até sumir (cx/cy −1…2), 🔒 CADEADO por camada e na foto
     (f.travados: o toque passa direto, controles somem), a camada ESCOLHIDA na lista é a que o dedo mexe (aba CAMADAS), segurar a foto ou a linha
     da lista abre o menu completo (filtro, ajustes, IA, duplicar, substituir, trancar, excluir…). Texto e logo continuam proporcionais (auto: teste_fotos.py).
196. TESTES E SOLUÇÕES (teste.html + assets/testes.js): roda NO APARELHO da pessoa (o Chrome de Linux daqui não vê o iPhone; o WebKit da
     Playwright é bloqueado pela rede daqui): aparelho, gravação de vídeo/som, HEVC, espaço, versão guardada × no ar, cada ferramenta aberta num
     iframe escondido (erros chegam pelo gancho do modos.js → window.parent.__bwDiag; mede vazia, estouro, cortado à direita, fora da tela,
     rolagem presa, app que não montou) + testes com a pessoa (dedo, segurar, bip, voz, topo). Cada problema traz a SOLUÇÃO; ↻ ATUALIZAR apaga só
     os caches de ARQUIVOS. Relatório → ENVIAR (bw_feedback, tipo Problema) ou COPIAR. Bug conhecido novo = SOLUÇÃO nova na tabela SOL (auto: teste_testes.py).
197. iPhone decide a rolagem nativa no PRIMEIRO touchmove: rolagem própria (faixaFirme) faz preventDefault desde o começo do gesto e, na vertical, rola
     por JS (opção `vertical`) — senão a tela inteira "quica" e o preventDefault depois já não vale (cancelable false). Página-app trava o resto
     (touchmove fora das folhas + gesturestart) para não ampliar com dois dedos. Segurar e arrastar take: touchmove com preventDefault enquanto pego,
     senão subir/descer vira rolagem e o navegador cancela o arraste (pointercancel).
199. Ação que precisa de "um take" (texto atrás da pessoa) usa takeAlvo(): escolhido → último escolhido → o da agulha → o primeiro — no celular abrir um submenu
     larga a seleção. Cópia do arquivo na memória no iPhone só até 300 MB e com try/catch (antes falhava calado como "não é vídeo").
200. MÁSCARA POR SELEÇÃO (c.selm {forma ret|elipse|livre, pts em fração do take, modo frente|so|esconder, borda, inv}): desenhada na prévia; "frente" redesenha a área
     por cima dos textos; borda suave por reduzir/ampliar (vale no iPhone). Teste confere o PIXEL (docs/testes/teste_video_selecao.py). Nome de função
     novo: procurar antes (uma `var visual` local escondia a função visual() e derrubou o editor).
202. FOLHA DO APP QUE "ABRE VAZIA" (dono, iPhone, 23/11: "não abre a área de importação de mídia"): seção com seta (data-seta) FECHADA no aparelho (ui_dobras) +
     título escondido dentro da folha = conteúdo some sem ter como abrir. Dentro da folha do app toda seta fica forçada aberta (data-seta-forcar). Seletor de arquivo
     nunca com `hidden`/display:none (iPhone): fora da tela com opacity 0. Casca de app espera o editor no máximo ~0,4 s; o TESTES E SOLUÇÕES espera a casca até 8 s
     antes de dizer "não montou" (o iPhone reabre as mídias guardadas devagar dentro do iframe).
203. iPhone: SELETOR DE ARQUIVOS só abre com o dedo DIRETO num <input type=file> (ou no <label> dele) — click() por código a partir de outro botão "não abre nada"
     (dono, 23/11, app instalado). Botão de importar = <label for> com o input transparente POR CIMA, do tamanho do botão (video.html .ve-imp); o teste confere com
     elementFromPoint que o toque cai no INPUT e abre o seletor com toque de verdade (docs/testes/teste_video_laco.py). Atalho que levava ao seletor por código
     (Importar som) abre a folha com o botão em vez de clicar por ele.
205. iPhone: <video> criado só para LER só entrega o 1º QUADRO depois de play() (mudo, playsinline) — sem isso loadeddata/seeked não chegam e o vídeo da
     própria câmera (.MOV) era marcado "não abre neste navegador". Regra: "não abre" = sem metadados/sem tamanho de imagem; faltar a MINIATURA não é "não abre".
     Opção que aceita função (nome da criação) é CHAMADA antes de virar texto (o take aparecia como "function () { return (E.campo…").
206. Rebote da página no iPhone (app instalado): corpo position:fixed + touch-action:none na casca do app (só as folhas que rolam ficam pan-y). Com a biblioteca
     vazia, o ＋ da linha do tempo é o próprio seletor de arquivos (input por cima; casca em <div role=button>, não <button>).
207. UM AVISO SÓ NO ECOSSISTEMA (dono, 23/11, com print do editor de vídeo: "esta notificação enorme que aparece como um tutorial…
     um escrito simples no meio da tela e some em seguida. Padronizar a partir de agora como regra. Cada elemento, aviso, botão novo
     segue o mesmo padrão… o ecossistema deve ser um só, assim o usuário tem familiaridade"): todo AVISO DE AÇÃO (salvou, não deu,
     andamento, onde entrou) passa pelo **BWAviso** do layout.js — `BWAviso(texto)`, `BWAviso.erro(t)`, `BWAviso(t, "", 0)` para ficar
     até trocar (o "⏳" também fica), `BWAviso.fechar()`. Ele desenha UMA caixa (#bwAviso + .bw-av no brightway.css) no MEIO da tela,
     com pointer-events:none, e some sozinho (1,9 s; erro 3,6 s). Ferramenta NUNCA desenha o seu próprio toast num canto: antes de hoje
     havia 8 (ve-aviso no topo; ag-toast/cr-toast/pr-toast/crm-toast/toast/d3-aviso/al-aviso embaixo à esquerda; mo-aviso no topo do app)
     e cada ferramenta parecia outro aplicativo. A função local `aviso()`/`toast()` da ferramenta continua existindo, mas só delega.
     O aviso é FRASE CURTA (até 85 letras): explicação vai na própria tela e no manual — texto comprido sai cortado na tela.
     MENSAGEM DE FORMULÁRIO (a que fica ao lado do campo e não some) é outro elemento: classe **.bw-msg** (brightway.css); campo novo usa
     ela, nunca uma classe nova. Botão de ferramenta: regra 185 (.bw-btn e as variantes). Elemento novo de qualquer tipo = procurar o
     padrão que já existe ANTES de criar classe/componente (auto: vigia 7.8g recusa toast próprio e aviso comprido;
     docs/testes/teste_aviso.py mede que fica no centro, não bloqueia o toque e some).
210. PARADO = QUALIDADE TOTAL (dono: "vi na Adobe"): ~0,5 s depois de parar, a prévia vai para o tamanho real (celular: até Full HD) e o take da agulha é
     lido do ORIGINAL por um player à parte (NIT.els, solto ao sair — regra 180); play, arraste da agulha, barra de ajuste ou toque na prévia voltam na hora
     para prévia leve + proxy. Teste com proxy FALSO de outra cor (docs/testes/teste_video_nitido.py). Variável usada dentro do desenhar() é declarada no
     TOPO do arquivo (var lá embaixo ainda é undefined no 1º desenho).
214. PAINEL QUE DIZ "PELA PLACA" PRECISA DIZER QUAL PLACA: com a Intel integrada trabalhando o painel ficava verde ("pela placa") e o dono
     achava que estava tudo certo. Cada linha diz o NOME de quem faz (ex.: "pela Intel UHD (integrada)") e, se o PC tem dedicada parada, nada
     fica verde. Ajuste que depende do sistema operacional: o app BW faz com 1 toque (registro do usuário, sem administrador, confirm antes) e o
     site manda direto para a tela certa (ms-settings:); depois de mudar a placa, o navegador precisa ser REABERTO (auto: teste_video_placa.py).
215. "CLICANDO MAIS FORTE A TELA VAI PARA O LADO" no iPhone (dono, 24/11) = gesto de VOLTAR/AVANÇAR do Safari, que nasce na BORDA da tela e leva a
     página inteira junto (o overscroll-behavior e o corpo fixo NÃO pegam esse gesto). BWFerr.travarBorda({so:"ve-app"|"mo-app"}) cancela o touchstart que
     começa a até 24 px da borda (capture, passive:false) e devolve o toque curto como clique COM a posição do dedo (MouseEvent com clientX/Y — quem confere
     "não andou" lia 0,0 do .click() vazio e o "tocar no vazio larga o take" quebrou no teste); campo de digitar e input de arquivo ficam de fora (regra 203);
     arrastar a partir da borda não vira clique; -webkit-touch-callout none (toque firme não abre lupa/menu de copiar). A barra de baixo do iPhone (tela de
     início) é do SISTEMA: página nenhuma trava — só o Acesso Guiado (Ajustes → Acessibilidade). Teste: docs/testes/teste_borda.py (toque CDP na borda).
216. TOQUE DUPLO = BOTÃO DIREITO no celular (dono, 24/11): BWFerr.toqueDuplo({so, pular}) — dois toques curtos (≤ 12 px, ≤ 350 ms) no mesmo lugar (≤ 30 px)
     em até 320 ms disparam contextmenu no ponto do 2º toque (30 ms depois do clique dele), o MESMO evento sintético do ⋯ MAIS: o menu ignora o clique
     dos primeiros 450 ms, então o dedo não escolhe item. O 1º toque continua sendo clique (escolhe o take). Fora: campos, menus, faixa de ferramentas
     e quem estiver segurando/arrastando. Ligado no layout de app do editor de vídeo e do Motion (teste_toque_duplo.py).
217. RÉGUA QUE ESTICA (editor de vídeo no celular, dono 24/11): arrastar a régua na VERTICAL muda a altura da linha do tempo (a prévia encolhe/cresce) e as
     camadas ENCAIXAM (__video.escalaAlt: só no layout de app, não grava no projeto; base = altura das faixas na tela ÷ escala). Nunca crescem ao diminuir
     a linha do tempo; encolhem só se não couberem (mín. 22 px). Na horizontal a régua anda no tempo. Dois toques na régua = tamanho padrão;
     altura em ui_ve_tl_alt. ARMADILHA: a régua é redesenhada a cada mudança de altura, e eventos de TOQUE presos a um nó removido não chegam a
     ninguém (nem ao document) — o arraste parava no 1º movimento. Arraste que redesenha o próprio alvo = pointer events + setPointerCapture num
     contêiner que não é redesenhado. "Na régua" = a faixa dos números pela altura do toque (a folga antes do zero é o #veRolo, não a #veRegua).
219. APP ANDROID (Capacitor, docs/app-android; decisão do dono 24/11 — iPhone fica como PWA): o app só ABRE o site no ar (server.url), nada do site é
     copiado para dentro dele; o .apk é montado pelo GitHub Actions (.github/workflows/android.yml → downloads/BW-Android.apk + android-versao.json),
     porque aqui a rede recusa o SDK do Android e o Gradle. Dentro do app (user agent "BW-Android") o modos.js carrega assets/bw-android.js:
     some .so-web e o login Google (o Google recusa login em WebView — no app é e-mail e senha) e <a download> com blob:/data: vira arquivo gravado
     em pedaços no cache + COMPARTILHAR do Android (o WebView não baixa blob sozinho). Sem os segredos BW_KEYSTORE_B64/BW_KEYSTORE_SENHA o .apk sai
     com a chave de teste de cada máquina: para atualizar é preciso desinstalar antes (auto: docs/testes/teste_android.py, Capacitor simulado).
     SEM INTERNET (24/11): o build roda docs/app-android/montar-offline.py (site + 18 bibliotecas de CDN em assets/offline, mapa cdn.json) e a
     BwClient.java entrega essa cópia SÓ quando o celular está sem rede (mesmo endereço → mesmos dados do aparelho; página recebe o código do
     Capacitor por reflexão do jsInjector; sw.js = 404). O app é refeito a cada mudança do site (*.html, assets/**, icons/**).
221. CAMADAS COMO NO PHOTOSHOP (fotos.html #camPainel): lista de CIMA para BAIXO, arrastar pelo ⠿ (pointer events + setPointerCapture, fantasma com
     pointer-events:none, alvo por elementFromPoint: metade de cima/baixo = acima/abaixo; meio da pasta = dentro). PASTAS: f.grupos + f.grupoDe e o
     marcador "g:id" em f.ordem; arvore()/gravarArvore() são a ÚNICA conta (quem reescreve f.ordem sem marcador não perde a pasta: ela renasce no lugar
     do 1º filho). 👁/🔒 da pasta valem para os de dentro (ocultoK/trancada). No celular o painel é GAVETA que cobre só a foto (bottom = altura do
     painel de controles) e fecha ao escolher a camada — senão cobria a foto e o dedo não mexia em nada. Mudar o lugar de uma lista que testes usam:
     atualizar os seletores dos testes no mesmo commit e não rodar a bateria enquanto edita o arquivo (a rodada pega metade velha, metade nova).
227. APP ANDROID — VOLTAR E ROLAGEM (dono, 24/11: "rolagem e navegação muito bugadas"): o Capacitor SEM o plugin App não trata o botão/gesto
     voltar — ele FECHAVA o app. MainActivity tem OnBackPressedCallback: 1) BWAndroid.voltar() (bw-android.js) manda Esc para a página e diz se algo
     aberto por cima (camada fixa ≥ 12% da tela, dialog, classe do <html>) mudou; 2) senão webView.goBack(); 3) na 1ª página, moveTaskToBack (não mata o
     app). WebView com setOverScrollMode(NEVER) (sem o "esticar" das pontas no Android 12+) e setTextZoom(100) (a letra grande do sistema estourava a
     largura). Mudança nativa só chega com o .apk novo (o workflow monta sozinho); a do bw-android.js chega pelo site (subir ?v= no modos.js).
     Teste: docs/testes/teste_android.py (menu e folha do editor fecham no voltar; sem nada aberto passa a vez).
228. PAINEL QUE NÃO ROLA NÃO PODE PRENDER O DEDO (dono, 24/11: "no álbum 3D difícil rolar para cima, só pelas laterais" + "difícil subir e descer pelo
     meio da tela no editor de vídeo"): no celular (telaFixa → .bwf-cel) os painéis viram parte da página, mas ficavam com overflow:auto + overscroll
     contain — mesmo SEM nada para rolar por dentro, o Chrome entregava o gesto ao painel e a página não andava (só pelas beiradas). Regra comum no
     bw-ferramentas.js: .bwf-cel .bwf-painel{overflow:visible; max-height:none; overscroll-behavior:auto} (Álbum, Telas, Motion, 3D, Criador). Rolagem
     vertical feita pelo JS (faixaFirme com o.vertical) precisa de EMBALO ao soltar, senão "trava"; a coluna dos nomes das camadas (#veRot) também rola.
     Teste com toque CDP para BAIXO e para CIMA (só para baixo passava): docs/testes/teste_rolagem_paineis.py e teste_video_rolagem.py.
234. TUTORIAL = TELAS DE VERDADE (dono, 25/11: "fiel às páginas, tudo como o real"): passo NA Brightway não é desenhado — é foto da página
     tirada por docs/tutoriais/capturar.py seguindo o caminho real (roteiro por passo, mesmo índice de assets/tutoriais.js); só site de
     terceiro é desenhado, com o selo TELA ILUSTRATIVA. Página que muda de botão/caminho = rodar o capturar de novo no mesmo commit e
     REVISAR a folha de contato (achou 3 bugs: botão invisível no PRETO E BRANCO, "tocar de novo para entrar" que não existe, COLAR sem
     permissão). A narração abre com "Olá, sou {quem}, e vou te ensinar a…" e só fala depois de um toque; o passo espera a fala acabar
     (auto: vigia 7.8n, teste_tutoriais.py).
238. PDF com pdfMake: fontes próprias só em TTF (WOFF trava) e o addVirtualFileSystem SUBSTITUI o vfs (juntar com window.vfs); a CAPA inteira vai no
     background(página 1) com largura fixa em cada pilha (texto posicionado no conteúdo escapava para a página 2); título de seção + 1º bloco num stack
     unbreakable, e rótulo de grupo (ex.: "TV e publicidade") junto com o 1º item — senão fica órfão no pé da página. Teste que procura o nome no PDF
     olha content + background(1) (o nome da capa não está no content). Ditado: reconhecimento do navegador → texto → bw-ia corrige SEM acrescentar
     nada, com ↺ COMO ESTAVA; sem reconhecimento (iPhone instalado) grava e transcreve na bw-ia (?lang=pt) (auto: teste_presskit.py, vigia 7.8o).
244. FOTO HEIC DO IPHONE fora do Safari (Chrome, Edge, app Android/WebView): assets/bw-heic.js (BWHeic) converte para JPEG NO APARELHO — só quando o
     navegador não abre sozinho (testa com <img>), com a biblioteca heic-to 1.6.7 (libheif 1.23.7, LGPL, sem alteração) baixada SÓ na 1ª foto HEIC, versão
     fixa + selo de integridade; o arquivo fica guardado já convertido (reabrir não converte de novo). Ferramenta nova que recebe foto = carregar bw-heic.js
     e chamar BWHeic.converterSePreciso (vídeo, fotos, Telas e Álbum já chamam). Teste com HEIC DE VERDADE feito por pillow-heif (bytes aleatórios
     com nome .heic só provam o "não abre") (auto: teste_heic_android.py).
245. APP ANDROID (WebView): (a) o WebView MOSTRA webkitSpeechRecognition mas não tem o serviço — usar derrubava a página; modos.js apaga
     SpeechRecognition/webkitSpeechRecognition no app ANTES de qualquer ferramenta olhar (todas caem na gravação + transcrição, o caminho do iPhone
     instalado). (b) Página que cai (falta de memória, recurso que o WebView não tem) FECHAVA O APP: o Capacitor devolve false em onRenderProcessGone →
     BwClient devolve true e recria a Activity. (c) O WebView não tem window.speechSynthesis: a voz do Android entra por BWFalaNativa (BwFala.java,
     TextToSpeech, com <queries> TTS_SERVICE no manifesto) e bw-android.js monta por cima um speechSynthesis igual ao do navegador (vozes com o nome do
     Android: x-ptd = masculina). addJavascriptInterface só vale na página carregada DEPOIS → a 1ª página é aberta de novo no load(). Mudança em Java só
     chega com o .apk novo — conferir o build do GitHub Actions (aqui não há SDK). Teste: navegador com speechSynthesis apagado + BWFalaNativa simulada.
247. PLAY DO EDITOR = o take que está tocando é o RELÓGIO (MEST): o tempo segue o vídeo, suavemente, e o vídeo só é puxado (seek) se se afastar
     mais de 1,5 s — puxar o vídeo para o relógio a cada pequena diferença era o engasgo. O próximo take é PREPARADO 2 s antes da emenda (fica no
     ponto do corte; no iPhone, play mudo + pausa para carregar o quadro) e, quando entra, só dá play (sem pular de novo). Arquivo que acaba um
     tiquinho antes do take segura o último quadro (antes reiniciava o take). No celular o play desenha a ~30 q/s numa prévia de até 960 px, as
     prévias vivas da biblioteca, as miniaturas e o proxy automático PARAM enquanto toca. IMPORTAR: o take entra pela duração/tamanho (metadados) e a
     miniatura vem depois numa fila (__veCapas); no iPhone o arquivo vai direto para o IndexedDB (sem ler 300 MB para a memória) e a meta fica em
     cfg "meta:<id>". O "Preparando…" do iPhone é o seletor de fotos convertendo (Formato: Automático) — a página não controla: dica "Opções →
     Formato: Atual" (#veDicaIos). Medir com CPU 4× mais lenta e contar os seek feitos DURANTE o play (docs/testes/teste_video_play.py).
250. Janela de ajuste de imagem = PRÉVIA FIXA em cima + ABAS com rolagem lateral (uma opção por vez, o corpo rola por dentro), nunca uma coluna comprida
     que leva a foto para fora da tela. Opção nova de layout do press kit = campo em kit.est aplicado dentro de modelo()/defPdf (t.pg, t.sob, t.lst,
     t.col, t.centro, t.quebra) com miniatura CSS; sub-opções das partes ganham seta pelo BWDobras.agrupar(".pk-grupo .pk-sub-t"). Teste que conta
     .pk-capa precisa filtrar data-c="capa" (as miniaturas novas usam a mesma classe).
251. EDITAR PELA PRÉVIA (press kit, 28/11): a prévia é o PDF desenhado pelo pdf.js — para saber o que está debaixo do dedo, cada foto vai com um
     LINK invisível só na prévia (m.previa → link "https://bw.foto/?k=<alvo>", lido por page.getAnnotations()); o mapa url→alvo nasce em modelo()
     (tg()) e o nó que repete a mesma imagem com outro papel leva _bw (tirado antes de ir ao pdfMake). Elementos livres (KIT.livres) entram no
     background da página (pdfMake não tem "na frente" com absolutePosition; o footer desloca) e a caixa de toque deles é calculada pelas medidas
     (elAlt). Ajuste aberto ao lado (.pk-modal.lado) com o PDF se refazendo ao vivo; fechar GUARDA (↺ COMO ESTAVA desfaz). Texto do pdf.js vem com
     espaços entre letras: teste compara sem espaços. FOTOS NA CONTA: assets/presskit-nuvem.js → balde privado presskit-fotos (<uid>/<kit>/<sha>),
     o press kit guarda o mapa das vagas + ajustes (kit.nuvem); quem mexeu por último ganha (_t); cópia de press kit não leva o mapa (vigia 7.8o).
252. REENQUADRAR ≠ AMPLIAR (dono, 28/11: "aumentar a moldura é mostrar o oculto da foto"): quando a moldura de uma foto recortada muda de tamanho, a foto fica
     na MESMA escala na página (s = cover × z constante → z novo = s / cover novo) e a janela revela o que estava fora, presa no lado/canto puxado
     (reenquadrar()); só quando a foto acaba ela começa a crescer. A moldura da janela mostra o tamanho REAL na mesma escala (altura fixa fazia o Y "mexer
     só na largura"). Alças/menu/janelas/desfazer do press kit: alças só em item escolhido (pointer-events:auto dentro do contorno sem eventos); captura de
     ponteiro manda o clique para o pai — o "toque fora fecha" da janela precisa ignorar o fim de um arraste; no celular o 1º toque espera ~340 ms para o
     2º (dois toques = opções) senão a folha abre por cima e engole o 2º toque; DESFAZER só grava passos que vêm de toque/tecla/input da pessoa (o que a tela
     ajeita sozinha depois de redesenhar apagava o REFAZER); atalhos ignoram só campos de DIGITAR (o foco num range/arquivo travava o Ctrl+Z).
253. MEXER LIVRE É O PADRÃO (dono, 28/11: "salve e implemente esse modelo de mexer nas imagens e eixos de forma livre, assim como as janelas, em
     todas as ferramentas — fluido e livre"): assets/bw-livre.js (BWLivre) em TODA ferramenta de criação, logo depois do layout.js.
     (a) JANELAS: toda folha/caixa de diálogo de ferramenta (lista FUNDOS: .ve-jan, .mo-folha, .tl-folha, .d3-folha, .al-folha, .rl-folha, .pg-folha,
     .pi-folha, .ed-folha, .pr-folha, .pr-modal, [data-janela-livre]) ganha sozinha a barra ⠿ e o canto ◢; arrasta pela barra (ou pela barra de título
     .ve-jan-t) e por QUALQUER área livre — nunca a partir de botão, campo, régua, canvas, [data-*] de ação; no dedo, área livre só arrasta onde nada
     rola por baixo. Lugar e tamanho em ui_janelas (por página + janela, "-cel" no celular), aplicados UMA vez por abertura (o observador roda até
     durante o arraste e desfazia o movimento); dois toques/clique duplo na barra = lugar de sempre; o clique que nasce do fim do arraste é engolido
     (muita janela fecha com toque no fundo). O ◢ é sticky no pé (como absoluto ele rolava junto com o conteúdo e sumia). Janela NOVA = usar uma
     dessas classes ou data-janela-livre; o press kit tem a versão própria (.pk-modal, regra 252).
     (b) ALÇAS: BWLivre.alcas({caixa, comecar, mudar(n, info), fim}) — 8 alças por cima do item escolhido; sem tecla LIVRE (X e Y soltos), Shift
     proporcional, Alt do centro, rótulo com % × %. A ferramenta guarda as medidas EM PROPORÇÃO da caixa da tela (info.ini), nunca em pixels do canvas
     (a prévia rápida muda o tamanho do canvas no meio do arraste — regra 48). Editor de fotos: camada de imagem/adesivo (tam + alt); Editor de vídeo:
     take de vídeo/foto na prévia (c.ex/c.ey novos, ↔/↕ no painel, Remover atributos zera); Motion: it.ex/it.ey no motor (scale(S·ex, S·ey) — motor do site e
     do app IGUAIS, regra 109) + ↔/↕ no painel, alças giram com o item (info.dcx/dcy = centro já de volta na direção da tela); Criador: it.ex/it.ey no
     convite-anim; Telas: c.enq[i] = {ex, ey, dx, dy} por tela, o motor guarda onde desenhou (BWTelas.REG) e tocar numa tela escolhe qual; Álbum 3D:
     o motor guarda a caixa projetada (canvas.__bwCaixa) e as alças mexem P.esc (sem tecla x/y soltos, Shift = tamanho t) — só com o vídeo PARADO
     (o álbum toca sozinho ao abrir). Item novo com tamanho = eixos X e Y separados desde o começo.
     Teste: docs/testes/teste_livre.py (janelas em 5 ferramentas × 1280/390 + alças nas fotos e no vídeo). Rodar a bateria UM POR VEZ: em paralelo os
     testes trombam de porta e de tempo e dão falha falsa.
254. FOTO COLAGEM (colagem.html + assets/colagem.js; dono: "formatos e sistemas de colagem como os do Canva, modelos prontos, visual realista, a
     colagem se montando aos poucos"): ferramenta própria em canvas 2D — modelo novo = UMA linha M(...) (grade + estilo + fundo + textos + ícones +
     overlays + entrada), grade nova = UMA linha L(...) em frações; nenhum modelo/arte/nome do Canva. Fotos e música só no IndexedDB bw_colagem (vigia
     7.8r); ícones e efeitos do convite-anim.js. Animação = cada quadro só de t (render(W,H,{t})); sem t = colagem pronta. Ponte com o editor de
     vídeo: PNG e MP4 pelo BWCriacoes.aoLado + atalho na caixa CRIAR (ordem em desenharFerramentas). Revisar a FOLHA DE QUADROS de todos os modelos
     (achou 8 textos com os argumentos trocados — y e tamanho — que saíam gigantes). Prévia sticky no celular ocupa no máximo ~1/3 da tela: o
     canvas tem touch-action:none e, maior que isso, o dedo no meio da tela não rolava a página (teste_rolagem). Teste: docs/testes/teste_colagem.py.
255. GIRAR E VIRAR EM TODA FERRAMENTA (dono, 28/11: "rotação, virar verticalmente como espelho, rotação livre com os dedos, girar anti-horário e
     horário 90 e 180"): bloco comum assets/bw-girar.js (BWGirar.html + BWGirar.ao: ⟲ 90° ⟳ 90° ↻ 180° ⇋ ⇅ ↺ 0° + barra −180…180; valor {r,h,v} que
     cada ferramenta guarda nos campos dela) e BWGirar.dedos (dois dedos giram, encaixa em 0/90/180 a ±4°; quem já tem pinça põe o giro DENTRO da
     pinça dela: fotos, vídeo, colagem). O registro é por id e o clique é delegado no document — vale depois de o painel ser redesenhado por innerHTML.
     Foto que precisa continuar COBRINDO o lugar: o giro vira 90°·n (troca largura/altura) + resto, e o resto aumenta o zoom por |cos|+|sin|·proporção
     (fotos f.rot+f.incl, colagem, telas). Alças (BWLivre) recebem giro() e o centro anda por info.dcx/dcy. Teste no PIXEL com foto metade vermelha/
     metade azul e faixa verde de lado (docs/testes/teste_girar.py; vigia 7.8s). Testes que contavam abas/botões antigos atualizados no mesmo commit.
256. CARROSSEL CONTÍNUO (FOTO COLAGEM, dono 28/11: "carrossel para Instagram, fotos contínuas e vídeos, áudio com músicas sem direitos autorais"): formatos
     car45/car11 + P.slides (2–10; > 10 estoura o canvas do iPhone). Grade que depende de N tem `gera(n)` e só se lê por layDe(p) (o vigia não pega:
     `LAY[...].cels` de uma grade gerada é [] e a colagem "fica vazia"). Saída por slide com render({janela}); animação por slide; música contínua
     entre os vídeos (início k·d). Vídeo num lugar: dimensões por videoWidth e seeked antes de cada quadro. TRILHAS DA CASA = assets/bw-trilhas.js,
     compostas no aparelho (vigia 7.8t: sem rede nem arquivo de música de fora); nunca pôr música de terceiros na biblioteca de todos (regra 178).
     Revisar a FOLHA de todos os modelos (títulos encostavam nas fotos da emenda) (auto: docs/testes/teste_colagem_carrossel.py).
261. FOTO DE IA COM DEFEITO (dono, 28/11: "cuidado com fotos com anomalias, verifique dedos das mãos e outras partes e contextos"): TODA imagem de
     IA (da plataforma, do MAESTRO ou de outro lugar) é conferida AMPLIADA antes de publicar: dedos (5 por mão, sem fundir), cada mão ligada a um
     braço e a uma pessoa, rostos, olhos, dentes, pés, objetos segurados (nada flutuando, duplicado ou derretido — a casamento-5 tinha taças sem
     mão), roupa e fundo com sentido, nenhuma letra falsa. Defeito = refazer; até a nova chegar, fica a anterior. O MAESTRO tem a mesma regra.
267. ROLETA DE MODELOS (dono, 29/11: "as opções abrem para baixo e você rola a tela para escolher — isso tira a visão… rolagem dos modelos para o lado e
     tela fixa… a cada rolagem já altera… adote como padrão nas ferramentas"): lista de MODELOS numa ferramenta visual = BWFerr.roleta(caixa, {escolher(el),
     atual()}) (bw-ferramentas.js). No celular/tablet (≤ 1100 px) vira faixa que rola para o LADO, em blocos (.rl-bloco por assunto), o cartão do meio
     acende e, quando a faixa para, é APLICADO na tela (que fica presa e inteira à vista; nada de rolar a página); tocar num cartão aplica e centraliza;
     no PC continua a grade com toque. Cartão = [data-rl]. A faixa usa a rolagem própria (faixaFirme): a nativa NÃO rolava com a folga lateral (padding
     para o 1º cartão ficar no meio) — descoberto no teste de dedo pelo CDP; dedo na vertical sobe/desce a página (o.vertical). Quem redesenha a lista
     NÃO refaz o HTML se nada mudou (só troca o .on), senão a rolagem volta ao começo; faixa escondida (outra aba) não mede nem escolhe (o teste do
     carrossel pegou a roleta escolhendo o 1º modelo sozinha ao trocar de aba); fileira de chips que rola para o lado NÃO leva touch-action:pan-x (prende
     a rolagem vertical da página — teste_rolagem). Aba MODELOS no celular: prévia um pouco menor (27% da altura; 24% em tela baixa) para a faixa caber
     Já usam: FOTO COLAGEM, CRIADOR IA (📚 BIBLIOTECA de convites) e ÁLBUM 3D. No PC a roleta devolve overflow/overscroll a quem está em volta (a rolagem
     própria deixava a caixa com overflow-y automático e overscroll "none" e a rodinha prendia nela — teste_rolagem pegou no Álbum 3D). TELAS não tem lista de
     modelos (efeitos são arrastados até a cena; estilos num seletor) (auto: docs/testes/teste_roleta.py e teste_roleta_ferr.py, 390/375/1280).
268. BOTÃO DAS FERRAMENTAS = VIDRO EM RELEVO, SEM FUNDO COLORIDO (dono, 29/11: "ao clicar ou passar o mouse ele ILUMINA… o botão de SALVAR fica VERDE ao salvar…
     estilo meio de vidro em relevo, elegante, sem o fundo de cor"): brightway.css (bloco 29/11, classes .bw-btn,.ve-bt,.mo-bt,.tl-bt,.d3-bt,.al-bt,.rl-bt,.pg-bt,
     .fc-bt,.pi-bt,.pr-bt,.ps-bt,.ed-b — botão novo de ferramenta usa uma delas): vidro claro com luz em cima e sombra embaixo; principal = letra âmbar,
     ligado = borda/letra âmbar com brilho, perigo = letra vermelha — nunca fundo colorido. Hover = luz âmbar em volta; toque/clique = luz mais forte
     (.bw-luz, posta pelo layout.js no pointerdown — no dedo o :active some rápido). SALVAR: botão com SALVAR/GUARDAR/LANÇAR/APLICAR/CONFIRMAR/PRONTO
     (ou data-bw-salvar) tocado + aviso de SUCESSO em até 6 s = .bw-salvo (verde 1,8 s); erro não fica verde; BWSalvo(botão) direto também vale.
     O verde tem especificidade maior que a luz do toque (senão ficava âmbar) (auto: docs/testes/teste_botoes.py).
275. TODA TELA QUE SOMA abre SOZINHA com os mesmos números: Minha empresa, Painel PJ e a agenda só viam recebido/gastos/cachês de evento DEPOIS de
     alguém abrir os LANÇAMENTOS (que gravam as cópias receita_/gasto_/cache_ no fluxo). Agora as três montam as cópias na hora pela ORIGEM com
     window.__bwFluxoPJ (modos.js, mesma regra de ids do espelharEventos) e ignoram cópia sem origem. Teste = abrir CADA tela com localStorage limpo
     + os dados semeados, nunca uma depois da outra (docs/testes/teste_conferencia_pj.py: conta feita à mão de TODOS os tipos de lançamento PJ).
     Sobras de parseFloat em valor gravado (o recebido "6.000" virava R$ 6,00 na lista; cachê "500" somado como texto no PDF/equipe; valor digitado na
     agenda) → __bwNum/num (regra 269). INDICADORES: custo fixo do período = linhas fixo_ que de fato venceram no período (antes "fixo × meses" contava
     6 aluguéis para um fixo criado no mês); o cartão do lucro diz o resultado NO CAIXA e de onde vem a diferença (a receber, cachês a pagar).
     INVESTIMENTOS (dono: "4 cotas e aparece um valor menor"): com quantidade, o padrão é POR UNIDADE (Milhas e Moedas continuam Total); lançamento grava
     modo + vu; coluna Preço médio; lançamento antigo sem modo e com quantidade > 1 → aviso com DOIS botões (por unidade / é o total) — nada muda sem o toque.
277. VARIÁVEL DE MODO QUE NÃO EXISTE = cor de reserva em TODOS os modos: o BWAviso usava --m-txt/--m-card (os nomes certos são --m-texto/--m-cartao/
     --m-linha) e no PRETO E BRANCO saía letra escura sobre caixa escura no ecossistema inteiro. Antes de usar uma --m-*, conferir o nome no modos.js;
     conferir com foto em pb, dark, suave e grafite (claro e escuro), não só no modo de sempre. Item ativo do menu lateral NUNCA com style="color:var(--gold)"
     (no pb o dourado é quase preto sobre o menu preto) → classe .ativo com a cor do modo. FOTOS E DOCUMENTOS → PDF (assets/pdf-fotos.js): cada mídia
     já aparece como PÁGINA (prévia e PDF saem do MESMO desenharPagina), a folha fotografada é achada e endireitada sozinha (Otsu + maior mancha +
     quatro cantos + perspectiva), MELHORAR O TEXTO (documento = dividir pelo fundo desfocado), várias mídias por página, NOVA PÁGINA com ADICIONAR MÍDIA;
     nada sai do aparelho (vigia 7.8w). <label> de seletor de arquivo com o input por cima precisa de position:relative (senão o input cobre os botões
     de baixo — o PRETO E BRANCO do editor "não clicava"). Id de <style> injetado por JS é ÚNICO entre arquivos (bw-apps.js e bw-assinar.js usavam
     "bwaCss" e a janela 🔏 ASSINAR abria sem estilo desde 29/11) (auto: teste_pdf_fotos.py, teste_assinatura.py, vigia 7.8x).
281. ALÇAS POR CIMA DE JANELA (30/11, achado na captura do tutorial das Telas: as 8 alças da tela escolhida ficavam por cima do GERAR VÍDEO): BWLivre.alcas
     esconde a caixa enquanto qualquer janela da lista FUNDOS está aberta (folhaAberta, conferida a cada 200 ms) — vale para todas as ferramentas.
     ITEM QUE MUDA DE TEXTO (Número contando do Motion): o motor mede a caixa UMA vez ao montar; texto que cresce depois ("+0" → "+1.000 eventos")
     saía da tela pela direita. Quem muda de conteúdo nasce já com o MAIOR texto (contador: o número final) — motor do site e do app iguais.
     CAPTURA DE TUTORIAL: botão cujo clique de mouse abre e fecha a folha na mesma hora (CRIAR COM O AGENTE) usa a ação "toquejs" (foto + clique por JS).
282. MODELO DE REFERÊNCIA DOS REELS (dono, 30/11: "estes são os modelos que mais me agradaram, salve como referência"): propaganda dos apps =
     docs/reels/vitrine.py — estúdio escuro com luz no chão, telas REAIS dos tutoriais flutuando em perspectiva com sombra e reflexo, o dedo tocando
     onde o tutorial toca, ícone do app ao lado, legenda palavra por palavra (palavra-chave em itálico com caixa), voz Marcio (ElevenLabs, eleven_v4,
     plASsyS7JE6GCAvx9uIc), trilha BAIXA (−14 dB sob a voz: a voz e os apps são o foco) e "LINK NA BIO" no fim. Um vídeo POR NICHO (gestão, criação,
     documentos), a fala mostrando o app dela, e a CONDUÇÃO muda entre os nichos para não repetir: gestão abre na máquina de apps e corta com soco
     de zoom; criação abre com as telas em leque e corta em chicote; documentos abre com a pilha de telas e corta subindo; o ecossistema é a cidade
     (gestão) ou o trio de telas (criação/documentos). Nada de logo de rede social ou de terceiros (desenho próprio).
285. PLAY COM VÁRIOS TAKES no celular: (a) o "preparar o próximo take" (play mudo + pausa no iPhone) termina DEPOIS, porque a promessa do play() do iPhone chega
     tarde — se o take já entrou na tela (o.ativo), o fim do preparo NÃO pausa nem volta ao corte (era o "áudio para e volta" de cada emenda); (b) logo depois
     do play o iPhone segura o currentTime parado: enquanto o take não ANDA de verdade (o.vivo), o relógio espera e ninguém puxa o take nem o faz mestre;
     (c) a agulha do play nunca anda para trás (corrigir o relógio só segurando, nunca voltando). ARRASTAR: vídeo procurando quadro não tem imagem —
     mostra o quadro guardado mais perto (MAPA DE QUADROS: 256 px a cada 0,2 s do arquivo, até 140, preenchido em volta da agulha com o editor parado
     por UM vídeo à parte que é solto depois) e, sem ele, o último quadro bom (BKP); Safari usa fastSeek ao arrastar. Teste: docs/testes/teste_video_emendas.py
     simula o celular no Chrome (play() lento, currentTime parado 0,7 s, procura de quadro 160 ms sem imagem) e mede agulha para trás, take puxado,
     tela preta e quadro certo logo no pulo — confere que o teste FALHA sem o conserto antes de confiar nele.
286. TUTORIAIS REFEITOS (01/12): os caminhos que passam por MINHA EMPRESA/MARKETING tocam ANTES no título do bloco (h3[data-seta=…], os blocos começam
     fechados desde 29–30/11) — o clique forçado num cartão escondido "funcionava" na captura e a foto mostrava o caminho errado. Roteiro com data fixa
     (evento 03/12) não pode tocar em "próximo mês" às cegas: só se o item não estiver na tela. Rever a FOLHA DE CONTATO pegou a ficha do CRM ilegível
     no modo claro (fundo escuro escrito na página) → regras .crm-caixa no modos.css. Lista com roleta no celular: o texto diz "passe o dedo para o lado".
287. BUG QUE SÓ ACONTECE NO APARELHO DO DONO (dono, 01/12: "ainda há travamentos e bugs no iPhone, vamos mudar de estratégia"): os testes daqui só
     IMITAM o Safari e passam — antes de mais um conserto às cegas, MEDIR no aparelho dele. assets/ve-diag.js (carregado ANTES do video-editor.js)
     grava, quando a pessoa liga (⋯ → 🩺 Gravar diagnóstico, ou ?diag=1): aparelho/navegador/app instalado, cada mídia do projeto (formato, MB,
     resolução, proxy), eventos dos players (esperando, procura lenta, erro, play recusado — gancho no setter de src e no play do protótipo), tela
     parada > 150 ms (laço de rAF), agulha voltando, AudioContext "interrupted", erros de JS e a PÁGINA QUE CAIU (log em localStorage a cada 2 s;
     reabrir sem pagehide limpo = "recarregou sozinha", no iPhone = falta de memória) — continua gravando depois do recarregamento. ■ PARAR E ENVIAR
     manda o resumo + linha do tempo em partes para bw_feedback (tipo Problema, "[DIAGNÓSTICO EDITOR]"); COMPARTILHAR leva o .txt inteiro.
     Nada sai sem o toque. Conserto novo do iPhone = só depois de ler um relatório real (auto: docs/testes/teste_video_diag.py).
288. iPhone: play COM SOM só vale no player liberado por um TOQUE (play chamado durante o toque). Player criado DEPOIS do toque é recusado
     (NotAllowedError) — medido no diagnóstico real do dono: 330 recusas em 62 s, takes parados e puxados quadro a quadro. O editor de vídeo usa
     uma RESERVA de players criada antes e liberada a cada toque (o caminho de som WebAudio fica preso ao player e é reaproveitado), escolhe
     primeiro um player já liberado e, se ainda assim recusar, não insiste a cada quadro: toca mudo e pede "toque no ▶ de novo". Teste:
     docs/testes/teste_video_ios_play.py imita a regra (sem o conserto: 326 recusas). Player "de apoio" (mapa de quadros) nunca em 4K/telão
     sem proxy e um preenchimento por vez (no PC levava 1–5 s por quadro e brigava com o take). Folha do app (.va-sheet/.ma-sheet) esconde as
     alças do BWLivre (pegavam o toque da biblioteca). Grade de layout com 1 coluna = grid-template-columns:minmax(0,1fr) (o topo de 400 px
     alargava a tela do app e cortava 11 px à direita no iPhone).
289. SALVAR VÍDEO NO IPHONE (dono, 01/12: "não dá opção de salvar o vídeo, só o texto"): a folha de compartilhar do iPhone só oferece "Salvar vídeo"
     quando o File tem tipo LIMPO ("video/mp4", nunca "video/mp4;codecs=…" que o MediaRecorder devolve) e extensão que bate com o tipo; e no app
     instalado o <a download> com blob não leva à galeria. No iPhone, SALVAR VÍDEO e COMPARTILHAR abrem a folha do sistema com o ARQUIVO
     (arquivoSaida/compartilharSaida); no PC o SALVAR continua baixando (auto: docs/testes/teste_video_salvar.py).
290. EXPORTAR NÃO GRAVA TELA PRETA (dono, 01/12, 3 vídeos exportados no PC e no iPhone com 4 s de imagem e o resto preto e mudo): a gravação é em tempo
     real e NÃO esperava o take carregar (original 4K/HEVC demora para dar o 1º quadro; na exportação valem os ORIGINAIS, não o proxy). Gravando, take sem
     quadro (readyState < 2 ou procurando) = relógio e MediaRecorder PAUSADOS (esperaGrav: mr.pause/resume; o gravador só começa no 1º quadro de verdade;
     até 12 s por trecho, depois segue e avisa "N trechos não carregaram"). Durante a espera quem já tem quadro fica pausado no lugar e o take que carrega
     espera PARADO no ponto (no iPhone toca mudo até o quadro chegar) — tocando ele corria 2,5 s na frente e o pulo de volta esfriava de novo (laço).
     Dentro da gravação só readyState/seeking marcam ESPERA (o "acabou de dar play" marcava em todo quadro e o gravador pausava/voltava sem parar). O próximo
     take é preparado 3 s antes da emenda também gravando. Prova = o ARQUIVO (blackdetect + cor de cada take na ordem + duração igual à da linha do
     tempo) com take lento simulado: docs/testes/teste_video_exportar_lento.py (sem o conserto: 3 trechos pretos).
291. RENDER SEM TOCAR (dono, 01/12: "no render ele fica tocando a mídia; tem como fazer o render sem a mídia tocar?" + iPhone ainda gravando 51 s de preto):
     exportar vídeo MP4 (e WAV) não grava mais a tela em tempo real — renderSemTocar() desenha quadro a quadro (T = quadro; cada take é posto no ponto exato,
     pulo com tolerância 0,004 s pela flag RENDER, e ESPERADO: até 8 s; 3 faltas seguidas = espera curta + aviso no fim) e codifica com o BWReelsCelular.gerar
     (desenhar(t,ctx)); o SOM é misturado à parte num OfflineAudioContext (somOffline: BWProxy._lerSom de cada mídia, corte/velocidade/volume/fades/ruído/voz iguais
     aos do play), sem alto-falante. Não depende de play() — no iPhone, play fora do toque é recusado/atrasado e era a causa do preto. No iPhone o 1º quadro de um
     take frio vem de um play MUDO (o.kick), que não precisa de toque. Sem VideoEncoder/H.264 ou formato WebM → cai na gravação em tempo real de antes
     (op.tempoReal; ui_ve_render = "tempo" força a antiga, "sem-tocar" força a nova nos testes). Velocidade ≠ 1 muda o tom no render (o play preserva) — conhecido.
     Prova = o ARQUIVO: cores na ordem, 0 preto, nº de quadros = duração × fps, som em cada take e ZERO play durante o render (docs/testes/teste_video_render.py).
295. ESPELHAR UMA FERRAMENTA EM OUTRO APARELHO (controle pelo celular, 01/12): não reescrever os ajustes — o editor LÊ o próprio painel (grupos .ve-g, campos e
     botões, com nome/faixa/valor) e manda só texto e número; o celular desenha por textContent e devolve {grupo, índice, valor}; o editor põe o valor no campo de
     verdade e dispara input/change (botão = click). O menu do take tem NOME (MENU_CLIP) para ser listado e chamado de fora; item que abre janela/seletor no editor
     ("…") não vai. Enquanto o dedo segura uma barra, o celular não redesenha a folha. RELATÓRIO DE DIAGNÓSTICO sem a ordem dos takes não distingue "espaço vazio"
     de "take que não carregou": todo relatório lista os takes e os buracos; e o editor avisa buraco ao exportar.
296. iPhone: readyState ≥ 2 e "seeked" NÃO garantem que o canvas recebe o quadro (2º relatório do dono, 01/12: vídeo com 1,27 s de preto no começo e
     imagem repetida 0,4 s; bugs conhecidos do WebKit 194986/236604/236755). No render, cada take ativo só vale quando (a) um drawImage num canvas de 8×8
     pinta algum pixel e (b) requestVideoFrameCallback avisou um quadro novo depois do pulo (ou o tempo do quadro bate com o pedido); sem aviso em 0,45 s
     segue, e 3 vezes seguidas desliga a conferência naquele take. Sem pixel = novo play mudo (até 3 por take); os primeiros quadros insistem antes de
     gravar preto. Folga < 0,12 s entre dois takes segura o quadro anterior. O render anota no 🩺 (quadros, sem carregar e onde, plays de aquecer).
     Teste que imita o Safari "cego": docs/testes/teste_video_render_cego.py (falha sem o conserto).
299. IMPORTAR POR REFERÊNCIA (01/12, teste real no app BW com 4 takes Sony 4K: 1,69 GB foram COPIADOS para dentro do navegador): no PC (Chrome, Edge,
     app BW) o vídeo fica ONDE ESTÁ no HD — o editor guarda só o atalho (FileSystemFileHandle no registro "midias": {ref, bytes}, sem blob) e lê de lá
     (showOpenFilePicker no ＋ IMPORTAR; arrastar = getAsFileSystemHandle chamado DENTRO do evento drop). Foto e áudio < 80 MB continuam copiados.
     Reabrir: queryPermission → requestPermission; sem acesso ou arquivo não achado = mídia de reserva (falta:true, Blob vazio — o CLIPE NUNCA sai do
     projeto), botão 🔓 LIBERAR na biblioteca (pede e recarrega) e exportar barrado. iPhone/Android: como antes. Proxy e convertido continuam guardados
     no aparelho. O backup no aparelho NÃO leva vídeo por referência (o arquivo está no HD). ui_ve_ref = "0" desliga. Teste com arquivo do OPFS e
     window.__veRefTeste = 1 (com navigator.webdriver o modo fica desligado para os testes que usam o seletor): docs/testes/teste_video_ref.py.
306. PLAY PELO MOTOR (02/12, estudo do CapCut em docs/ESTUDO-CAPCUT-2026-12-02.md — só o jeito, nada copiado): tocando, a IMAGEM vem do motor e o SOM de um
     player só de som (`<audio>` do mesmo arquivo; funciona também sem faixa de som), que é o relógio (playMotor/o.soSom). Fora: iPhone, gravação em tempo
     real, mídia que o motor não abre (3 s sem quadro = o take volta ao player comum); `?mplay=0` / ui_ve_mplay=0 desliga. Os takes dos próximos 12 s são
     abertos no motor antes (motorAquecer). Armadilhas medidas: (a) pedido de vários quadros fora do render — o Worker tem de ENTREGAR o que decodificou
     além do pedido (m.corre), senão fica um buraco e ele recomeça do quadro-chave a cada 0,3 s; (b) a fila nunca tira os quadros À FRENTE do take que
     toca por causa de outro take que chegou: sai primeiro o que ficou para trás da agulha e a mídia que ninguém pede há > 4 s. Medir sempre
     "recomeçou N×" e "decodificou × entregou" no teste (docs/testes/teste_video_mplay.py) e no 🩺 (linha "Play pelo motor").
307. CELULAR TEM POUCOS DECODIFICADORES (02/12, relatórios 🩺 reais do Android e do iPhone, versão 71: Android com 10 mídias abertas no motor + 5 players e 10
     "PIPELINE_ERROR_DECODE" em .MOV do iPhone, 44% do play sem quadro; motor levando 7–11 s por quadro no 4K HEVC nos dois; iPhone parando 0,8–0,9 s em cima
     das fotos .heic de 12 MP): no celular (CEL) o motor só trabalha PARADO/arrastando, com no máximo 2 mídias abertas, fecha tudo ao tocar (os decodificadores
     ficam para os players) e sai de cena para o original se ficar > 1,5 s por quadro ou der 3 erros (MOTLENTO; com proxy continua). O play pelo motor é só do PC.
     Erro de decodificação num player: solta os motores, abre o player de novo (3×) e depois converte o take no lugar. Foto grande: a prévia do celular usa cópia
     ≤ 1440 px (m.imgL); exportar usa a inteira. Novidade do motor testada só no PC NÃO vai para o celular sem relatório real (auto: teste_video_movel.py).
308. CORTE É MÁSCARA, GIRO É LIVRE (app PDF, dono 02/12: "girar livre e não só em 90, com círculo que você segura e gira; o corte precisa cortar e não
     redimensionar; a mídia fica parada e o corte vem; mexer num eixo não altera o outro"): o tamanho e o lugar da mídia saem do arquivo SEM o corte (dims,
     recortado) e o corte é só um recorte (clip) no espaço da mídia — antes a parte recortada era reencaixada e crescia. Giro livre = it.ang aplicado na hora
     de desenhar (rotate em volta do centro), além dos ±90° (it.rot, que mexe nos cantos). Na prévia: círculo de giro acima da área visível (embaixo se sair da
     folha), encaixe em 0/90/180/270 a ±4°, Shift de 15 em 15, dois dedos também giram; pílula no meio de cada lado puxa só aquela borda. Alças medidas em px
     da TELA (ED.px = px do desenho por px da tela), não do desenho. Teste: pixel antes/depois do corte só muda na faixa cortada (teste_pdf_fotos.py).
309. RENDER NO IPHONE (dono, 02/12: "render de 1 min dando quase uma hora"): procurar cada quadro do original HEVC 4K no <video> do iPhone leva ~1–2 s.
     O export no iPhone faz ANTES a cópia H.264 no tamanho da saída (BWProxy.fazer tocando o take, fica como o proxy do take) e o render lê a cópia pelo
     motor, sem esperar o <video> (RSERV: take servido pelo motor não conta em pendRender). O som continua do original. Teste: teste_video_render_ios.py
     (aparelho como iPhone, takes "lentos": antes 7,5 s de espera em 12 s; agora 0).
310. CÓPIA/RENDER NO IPHONE — CADA ETAPA COM PRAZO, MOTIVO E REGISTRO (02/12 23h, 2º relatório do iPhone v73: takes continuavam "sem proxy"): (a) <video> criado só
     para ler, no iPhone, NÃO avisa loadeddata/canplay antes de um play (regra 205 de novo) e fora da página pode não avisar os quadros — a cópia (BWProxy.fazer)
     abre pelos METADADOS, fica NA PÁGINA (2 px), toca mudo a 1×, tem relógio de 33 ms de reserva para ler os quadros, retoma se o aparelho pausar e cada etapa
     (abrir 20 s, som 25 s, codificador 20 s) tem prazo e diz onde parou; (b) antes da cópia e do render, TODOS os players e motores da prévia são fechados;
     (c) cópia que não dá NUNCA cai calada no caminho lento: confirm() com o motivo de cada take; (d) REGISTRO DO RENDER (encNota → window.__veEnc → 🩺
     "ÚLTIMO RENDER"): etapas 1 takes · 2 som · 3 imagem · 4 arquivo na tela, cada troca de take, quadro lento, fim/erro. Pesquisa do dia: Safari 16.4–18.7 só tem
     a parte de VÍDEO do WebCodecs e a decodificação HEVC por ele falha em vários casos — por isso no iPhone o caminho é cópia H.264 pelo <video> + motor lendo a cópia.
     O 🩺 marcava "espera longa" de player criado parado e tocado depois (não era travada): a espera só conta enquanto o player QUER tocar.
311. EMENDA NO IPHONE = PRÉ-ARRANQUE: o play() do iPhone leva ~0,3–0,6 s para o vídeo andar e o relógio esperava isso em toda emenda (relatório: ~0,5 s por emenda).
     O próximo take começa a tocar SEM SOM um pouco antes do corte (IOSLAT, medido a cada emenda, 0,12–0,8 s) e entra já andando; só iPhone, só play
     (auto: teste_video_emendas.py). No teste o "play lento" é só o tempo informado parado (o vídeo anda de verdade), então lá o relógio adianta — o número real é o do aparelho.
312. iPhone só deixa UM vídeo COM SOM andar por vez (relatório real v74, 02/12: 4 pré-arranques e o relógio ainda parou ~0,4 s por emenda, demora medida no teto):
     o take adiantado com som (ganho 0 no WebAudio NÃO conta como mudo) só começava quando o anterior parava. Pré-arranque = player com `muted` de verdade,
     som de volta quando o take entra; a demora do play fica guardada no aparelho (ui_ve_ioslat, até 1,5 s; entrou antes de andar = vale a medida na hora).
     Cada emenda vai para o 🩺 ("emenda em X s · pré-arranque · já andando ao entrar · adiantado · relógio esperou N ms") — o próximo conserto sai dessa linha.
     Teste imita a regra (play de vídeo não-mudo fica preso enquanto outro com som toca) e FALHA sem o conserto (teste_video_emendas.py).
313. TELA DE RENDER (dono, 02/12: "quando for executar o render, tudo para… só ele em execução"): ocup(1/0) é o ÚNICO jeito de mostrar/esconder o #veOcup — para o
     play, leva a tela para o <body>, opaca, e html.ve-render deixa o resto invisível (visibility, NUNCA display:none: o ResizeObserver do palco zeraria a prévia;
     <video>/<audio> soltos no body ficam de fora porque a cópia do iPhone precisa do vídeo "na página"). Fica na MESMA página: numa página nova o iPhone
     perderia os players liberados pelo toque e reabriria todas as mídias (auto: teste_video_render.py).
314. CODIFICADOR QUE CAI NO MEIO (03/12, print do iPhone: "O render parou: VideoEncoder is not configured"): no Safari essa frase quer dizer só "o codificador
     não está mais aberto" — ele caiu ANTES (o iPhone tira a peça de vídeo do app que sai da frente, falta de memória, erro da peça) e o motivo real ficava
     escondido. BWReelsCelular.gerar agora RETOMA: fecha o que caiu, abre outro e refaz a partir do último grupo de quadros inteiro (grupo = começa em
     quadro-chave; descarta o grupo em aberto); espera a página voltar para a frente; na 4ª queda troca para o codificador padrão e recomeça do zero
     (o cabeçalho pode mudar); 6 quedas = para e diz o motivo REAL. Cada queda vai para o registro do render (o.nota → encNota → 🩺). Saída de codificador
     velho nunca entra no arquivo (confere encs.indexOf). Teste derruba o codificador 2× de propósito e confere o ARQUIVO (teste_video_render_cai.py).
315. TAKE DIVIDIDO = MESMO PLAYER (relatório do iPhone v75): pedaços colados do MESMO arquivo (mesmo ponto, mesma velocidade, sem transição) não trocam de
     player no play — o que já toca passa para o pedaço seguinte (passar/contDe/sucDe em sincronizar); o take que acabou é visto ANTES do seguinte no laço,
     então a passagem acontece no lado de quem acabou (senão ele era pausado primeiro). 0 play, 0 pausa, 0 pulo na emenda (teste_video_continua.py).
316. iPhone: desenhar no canvas um <video> que ainda PROCURA o quadro (seeking) prende a página até ~1 s (relatório v75: toda "tela parada" de ~1,0 s vinha
     colada numa "procura lenta", parado numa emenda/aplicando transição). No iPhone, enquanto procura vale o quadro guardado mais perto ou o último quadro
     bom; o "seeked" redesenha. O relatório v75 também mostrou o pré-arranque funcionando (relógio esperou 0 ms em todas as emendas) com o take entrando
     ~0,08 s adiantado → o pré-arranque começa 0,08 s antes do corte. O 🩺 passou a contar "soluços no play" (quadro de 60–150 ms) para medir o que sobrar.
318. ALÇAS × MENU (print do dono, Android): as alças do BWLivre ficavam por cima do menu de opções (.bwf-menu) — menu aberto entra na lista do folhaAberta.
     TRANSIÇÃO SÓ PELA BIBLIOTECA (decisão do dono, 03/12): tocar na emenda SEM transição não abre mais a lista e, no dedo, arrastar a emenda vazia não cria
     Dissolver; emenda COM transição continua abrindo as opções dela (regra 225). No PC, arrastar o ◆ vazio com o mouse continua criando.
319. MESMO PADRÃO EM TODOS OS APARELHOS (regra do dono, 03/12: "sempre faça o mesmo padrão para os dispositivos, adequando a situação de cada ambiente"):
     conserto, função ou fluxo feito para um aparelho (iPhone, Android, PC, app BW) é levado na MESMA entrega aos outros, ajustado ao que cada ambiente
     pede — nunca fica "só no iPhone". Ex.: a cópia leve antes do render (iPhone: todo take; Android: só o take PESADO — HEVC, > Full HD, > 12 Mbps ou que
     já tem proxy; PC: não precisa, o motor lê o original pela placa); emenda vazia não cria transição ao arrastar em nenhum aparelho (nem com o mouse).
     Ao fechar a entrega, dizer numa linha o que valeu para cada aparelho e o que ficou diferente e por quê (auto: teste_video_render_android.py).
320. CÓPIA FEITA TEM DE SER USADA (relatórios reais v78 do Android e do iPhone, 03/12 noite): o preparo fazia as cópias H.264 e o render dizia "SEM cópias / pelos
     originais" — a conferência final exigia a opção "Editar com os proxies" LIGADA (PXCFG.usar), que é preferência de EDIÇÃO e não tem nada a ver com o render.
     Android: 150 s para 30 s de vídeo (120 s esperando quadro, 272 quadros sem carregar); iPhone: o codificador caiu 7× ("Encoding task failed") com o 4K HEVC
     abrindo junto. No render a cópia vale sempre (motorDe/urlDe: PXCFG.usar OU render com cópia) e o registro diz POR QUE uma cópia não foi usada. Preferência
     de edição nunca decide caminho de render. Pré-arranque do próximo take (mudo) vale também no Android (o "mute rápido" na emenda era o relógio esperando
     31–68 ms + rampa de som); a descida do som no fim do take caiu de 60 para 30 ms. Espera entre as quedas do codificador cresce (350 ms + 450 por queda).
345. ESCOLHER ANTES DE PÔR (dono, 06/12): item de biblioteca que tem prévia (som) separa as ações — 🔊/toque no cartão = OUVIR (não mexe na linha do tempo),
     ＋ = PÔR; arrastar continua pondo. A prévia para ao dar play, ao pôr o item e ao tocar em outro; o arquivo da prévia fica guardado e o ＋ não refaz.
     Teste que clicava no cartão para pôr passa a clicar no ＋ (data-somadd).
346. RECORTE LIVRE DO PDF (dono, 06/12): marcar os 4 cantos como a caneta da Adobe — o ponto entra ao SOLTAR (o dedo ajusta antes), a LUPA fica num canto
     da prévia com zoom 4× no ponto e foge para o outro lado quando o dedo está embaixo dela; o contorno é desenhado já ordenado (nunca cruza) e, no 4º ponto,
     os cantos viram TL·TR·BR·BL (ordenarCantos), a perspectiva endireita a página e giro/cortes/lugar zeram. Elemento com atributo hidden dentro de um
     contêiner cuja regra põe display:block precisa de regra própria [hidden]{display:none} (a lupa nunca sumia) (auto: teste_pdf_recorte.py).
358. AVISO DE UMA FERRAMENTA DE CLICAR NA IMAGEM nunca fica POR CIMA da imagem (PDF, recorte livre: a barra "Toque no 4º canto" cobria os cantos de baixo da página) —
     vai para a barra de título/fora da área de toque; o teste confere com elementFromPoint que os 4 cantos da imagem recebem o toque.
362. RETOQUE NA FOTO DE ORIGEM (manchas e ruído): feito antes do corte/zoom/cor e guardado em cache pela imagem + ajustes (WeakMap) — mexer em outra barra
     não refaz a conta; mancha em FRAÇÃO da foto (vale na prévia reduzida e no arquivo cheio); putImageData de um pedaço volta no MESMO lugar (x0, y0) —
     com (0, 0) o retoque "não acontecia". Campos novos da foto (man, ruido) entram no foto2() (desfazer) e nunca são mudados no lugar (objeto novo a cada mudança:
     a foto duplicada divide a referência). Ruído em foto grande = ladrilhos de 640 px com sobra (memória não cresce com a foto).
389. TOQUE TREMIDO NO IPHONE (11/12, "no Motion os botões de ajuste e inserir mídia ficam travados"): o dedo "parado" manda touchmove de 1–5 px; quem
     cancela o começo do gesto (faixaFirme, trava de quique) também cancela o CLIQUE no Safari. Toque curto que não andou 6 px vira clique por código no
     mesmo alvo (UM só: o clique de verdade, se vier, ganha) e botão fora das faixas não tem o movimento cancelado. Setinha ‹ não pode nascer por cima do
     1º botão (faixa começa em 0). Seletor de arquivo no iPhone = o dedo direto no <input type=file> (regra 203): o ESCOLHER IMAGEM do Motion virou o
     próprio seletor e o item de foto abre a folha EDITAR com ele à mão. Teste: docs/testes/teste_toque_tremido.py (tremor de 2–4 px pelo CDP).
406. ÁREAS DE MÍDIA DOS MOTIONS (14/12, dono: "trocar as áreas por vídeos e fotos, como no Álbum 3D"): toda caixa grande de um motion de tela (≥ 10% da largura e 12% da altura, desenhada por caixa()/cartao() do
     bw-motions-lib.js) é uma ÁREA que recebe a mídia da pessoa (c.mo.midias = ids da biblioteca, em rodízio; c.mo.azoom; c.mo.aqtd nos motions de BWMotionsVitrine.qtd). O editor passa as fontes por window.__bwMoM
     e a biblioteca por window.__bwMoA — nunca guardar elemento/imagem dentro de c.mo (vai para o projeto e para a chave do render). Motion em que a caixa ANDA ou é desenhada em CÓPIAS (carrossel, grade, rastro,
     eco) fixa o número da área (A.fix / lista `uma`) — senão a foto troca de cartão a cada quadro. Motion novo com caixas: conferir na FOLHA com mídias numeradas (/tmp/folha/gera.py: 6 cores com número, 2 tempos).
     Vídeo numa área = player mudo próprio (MAV), solto 8 s sem uso, no máximo 8; render e exportação esperam por ele (mavPend dentro do pendRender; elemSoloOk no render do item).
     Toque na biblioteca chama addClip(m, null, T): modo que desvia a mídia (áreas, "atrás do motion") é tratado NO CLIQUE — a condição `em == null` dentro do addClip nunca valia no toque.
408. MOVIMENTO E KEYFRAMES EM TODO ITEM (dono, 14/12: "aba de key frames para cada elemento inserido na time line… modelos prontos e o livre… pesquise como a Adobe faz e faça melhor"):
     os pontos c.kf valem para vídeo, foto, TEXTO e ELEMENTO/MOTION (texto: tamanho c.esc e giro em volta do centro; elemento: giro). Cada ponto pode ter `e` (como CHEGA nele: KFE suave,
     constante, acelera, freia, passa e volta, quica, salto) e `g` (veio de um pronto: e/m/s). Os PRONTOS são uma RECEITA em c.kfm {e, m, s, de, ds, vel, d}: kfRefazer troca só os pontos com g
     e nunca os livres; tudo() refaz quando a duração muda (a saída acompanha o fim); DIVIDIR vira tudo ponto livre. Pronto novo = UMA linha em KFIN/KFPRE/KFOUT (tempo 0…1). Ponto mexido
     pela pessoa (barra, arraste do ◆, velocidade) perde o g. Arrastar/pinçar na prévia com pontos naquele ajuste grava ponto na agulha (posPor). Da Adobe ficou a ideia (ponto por
     propriedade, interpolação por ponto, linha de pontos ao lado dos ajustes); nosso a mais: 3 passos prontos que se combinam, velocidade em palavras com a curva desenhada, sem menu
     escondido no botão direito. Faixa do celular e controle.html ganharam "Movimento" (regra 297) (auto: teste_video_movimento.py, teste_video_keyframes.py).
415. DADOS DE RECEBIMENTO (MEU CNPJ, 16/12): chave Pix e conta bancária ficam NA CONTA (neg_cnpj, em CHAVES), nunca no código nem em exemplo com dado real — teste e
     captura usam a "Produtora Exemplo" (CNPJ fictício 11.222.333/0001-81). Nada sai sozinho: a mensagem é montada no aparelho e vai pelo toque (wa.me / compartilhar / copiar).
     Documento digitado (CNPJ/CPF) é conferido pelos dígitos antes de virar chave Pix. Pix copia e cola = BR Code com CRC16 (caso conhecido "123456789" → 29B1).
     LEITOR DE DOCUMENTO EM GRADE (cartão CNPJ): rótulo em cima e valor embaixo NA MESMA COLUNA — parar só em rótulo da mesma coluna (|x| < 12), porque há rótulos soltos
     no meio da linha seguinte (o "COMPROVANTE…" ficava entre o rótulo e o número); normalizar o rótulo ANTES de tirar parênteses e barra; valor "********" = vazio.
416. LISTA COMPRIDA NO CELULAR (lançamentos, 16/12): item mostra só TÍTULO + VALOR e abre no toque; grupo (dia) abre/fecha; filtros atrás de uma seta que avisa "filtro ligado".
     O estado de aberto/fechado fica FORA do HTML (mapa por id) para sobreviver ao redesenho; a seta do item é ::after no CSS (não muda o texto que os testes leem).
     Mudou o padrão de uma tela que 15 testes usam: o servidor de teste (_sem_sri.py) liga o jeito antigo e UM teste novo (BW_TESTE_LC=1) cobre o jeito de verdade.
418. SÓ O TÍTULO (regra do dono, 16/12: "faça isso em tudo, varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem"): toda LISTA DE REGISTROS
     mostra só o título de cada item; a seta ▸ (ou o toque no título) abre o resto e ▾ ABRIR TODOS fica no aparelho (ui_so_titulo). Mecanismo ÚNICO no layout.js
     (BWSoTitulo): lista nova = UMA linha em LISTAS (página, item, título, o que fica à vista, seta = 1 quando o item é link ou campo de digitar) — nunca CSS/JS de
     colapso próprio na página. O helper só ESCONDE (classe bw-st-x) e redesenha sozinho depois de innerHTML (MutationObserver); o estado aberto/fechado fica FORA do
     HTML, por chave do item. Os testes antigos rodam com ele desligado (_sem_sri.py põe window.__bwSoTituloOff; só o teste_so_titulo liga com BW_TESTE_ST=1).
     Conteúdo dentro de <details> fechado tem getClientRects mas não recebe clique: no teste, abrir os details antes (auto: docs/testes/teste_so_titulo.py).
422. EDITOR DE FOTOS no celular (21/12, dono): sobra SÓ A FOTO E OS ÍCONES. Painel só existe com uma ferramenta escolhida; tocar de novo no ícone fecha
     (fechar é do TOQUE, nunca de irAba(): SALVAR e atalhos chamam irAba na ferramenta já aberta e fechariam o painel). Cada .c-tit vira um grupo que rola para
     o LADO (agrupar()), um por vez, nada para baixo. Teste que clica em botão de grupo fechado importa docs/testes/_grupos.py. Faixa do topo vazia em TODO iPhone.
424. LOGIN E SENHA (21/12): link de "esqueci a senha" NÃO pode usar PKCE — o e-mail abre em outro navegador (app do iPhone → Safari) e lá não existe o código
     guardado: a senha não salvava. O pedido vai direto em /auth/v1/recover (sem code_challenge), volta em login.html?recuperar=1 com a sessão no #, que é tirada do endereço
     antes de carregar as bibliotecas. PKCE continua ligado para Google e login. usuarioAtual() precisa devolver app_metadata/user_metadata (sem isso CRIAR SENHA do Google nunca
     aparecia). Supabase SEM SMTP próprio só manda e-mail para quem é da equipe do projeto. Teste: teste_login_senha (biblioteca real + servidor falso).
425. EDITOR DE FOTOS (22/12): BARRA DESLIZANTE nunca dentro de rolagem lateral — no Android o dedo muda o valor em vez de rolar. No celular os nomes dos ajustes
     ficam numa fila (.sl-fila) e aparece UMA barra por vez fora da rolagem (fatiar()); as escondidas continuam no painel (teste/atalho: __fotos.mostrarBarra(k)).
     A FOTO só anda/estica/gira com o dedo na ferramenta CORTE (fotoSolta()); texto, adesivo e logo arrastam em qualquer uma. Miniaturas dos filtros em lotes de 12 ms.
322. "muted" no pré-arranque só onde o aparelho exige (iPhone); onde dois vídeos com som andam juntos (Android), volume zero — tirar o mudo no meio do play estala. Receita que passou no relatório real vira a 1ª tentativa.
341. no iPhone, nada de ler o canvas de volta (getImageData) no meio do play — com vídeo 4K HEVC prende a página por mais de meio segundo; a mesma checagem que é grátis no Android custa caro no iPhone. Antes de copiar um conserto de um aparelho para o outro, conferir no 🩺 se a CAUSA é a mesma (Android: player entregando preto; iPhone: página parada).
350. corte automático nunca acontece sem prévia do resultado (quantos, quanto tempo) e toque de confirmação; o limiar de silêncio é relativo ao volume do próprio take.
383. recurso pago aparece para o FREE (apagado, com explicação do que dá e toque que leva aos planos), nunca escondido; o plano vem do servidor.
385. dado que existe nos DOIS lados (empresa paga, pessoa lança) nunca é sincronizado por cima: cada lado é dono do seu registro e a ligação é só um aviso + uma ação de um toque (atualizar, manter, tirar, ligar); o lado de quem paga só recebe a CONFIRMAÇÃO (recebi / não recebi), nunca o controle pessoal de quem recebe.
400. engajamento entre contas NUNCA é feito pelo app (curtir, comentar, seguir): o app avisa, sugere o texto e abre o post; o último toque é da pessoa dentro da rede, sem placar nem obrigação. Link vindo de outra conta só vira href depois de validado (https + domínio da rede) e sempre com rel=noopener; a IA recebe a legenda, nunca o nome de quem postou.
410. relatório de diagnóstico traz os AGREGADOS prontos no alto (máximos, medianas, contagem por origem) — contar à mão no texto cortado em partes esconde a causa; "tela parada" separa em uso × app ocioso sem toque.
431. (22/12/2026) **FOTO COLAGEM: NATAL E ANO NOVO (`colagem-natal.js`) E PERSONAGENS VIVOS.** (a) Peça de época mora num arquivo próprio: ITENS f(x, t, r, cor), EFEITOS com
  `camada` e `est` (instante da imagem parada), FUNDOS e modelos(); entra no convite-anim só dentro da colagem. A `fabrica()` vai INTEIRA dentro do cartão
  interativo .html: nada nela pode usar variável de fora, rede ou armazenamento (vigia). (b) Fogos, confete e luzes ficam ATRÁS das fotos; só a neve passa na frente
  (fogo em cima do rosto estragava a foto). (c) Item `atras: true` (árvore, placa, guirlanda) nunca pode ganhar o toque da foto: só é escolhido fora dela.
  (d) Desenho denso (pinheiro) = carimbos prontos repetidos, não traço por traço (7 s → 2 s com o processador 4× mais lento). (e) Reação ao toque só anima enquanto dura.
  (f) Conferir os modelos na FOLHA com as LETRAS REAIS (@fontsource pelo npm): no teste as fontes são trocadas e a largura muda. Teste: `teste_colagem_natal.py`.
434. (22/12/2026, 🩺 Android v138: IMG_3694.MOV do iPhone saiu virado na vertical só no arquivo, sem nada no registro) **CONFERÊNCIA NÃO PODE DESISTIR CALADA.** (a) Toda rede de
  segurança que compara imagens tem TRÊS respostas: certo, errado e "não sei"; "não sei" tenta outra prova e vai para o 🩺 (antes "não sei" virava "está certo"). (b) Comparar sem depender do
  brilho (tirar a média e dividir pela variação): HDR do iPhone × cópia comum e cena escura enganavam a régua fixa. (c) Conferir o quadro pelo MESMO caminho do render (canvas do tamanho real),
  não só pelo canvas pequeno de leitura. (d) O resultado vale por ARQUIVO: cópia nova do take confere de novo. (e) Provas do render: original em 3 instantes → capa da importação → a própria
  cópia. Pergunta de tamanho no 4K do celular foi TIRADA pelo dono: o tamanho escolhido é o que sai. Teste: `teste_video_virado_iphone.py`.
435. **EDITOR DE FOTOS no celular: gesto com folga, camada atrás da foto e faixa que muda (22/12, dono: "um toque leve e ela gira e ainda dá um zoom", "scroll travado", "use o mesmo
  princípio do editor de vídeo").** (a) Dois dedos passam por `BWFotoGesto` (assets/fotos-gesto.js, antes do fotos.js e do colagem-cel.js): arrastar, zoom e giro só começam depois da folga e contam
  dali; a FOTO não gira com os dedos (só em CORTE) e o giro nunca troca o formato. (b) Dedo que o iPhone não avisou que saiu vira "segundo dedo": limpar a lista de dedos quando chega um toque
  `isPrimary`. (c) A foto tem lugar na ordem das camadas ("foto" em `f.ordem`): dá para mandar atrás dela. (d) Todo menu que rola entra na lista que deixa o touchmove passar (`.bwf-menu`).
  (e) Dois dedos na camada aumentam sem deformar; deformar é só pelas alças (muda a 195). (f) A faixa de baixo muda com o item escolhido (`desenharAbas`), as abas fora da vez ficam `hidden`, não somem.
  (g) Nunca `padding` inteiro no `.ed-top`: apaga a área do relógio do iPhone; mexer só nos lados. (h) Um clique da faixa = UM ouvinte: conferir DUPLICAR fazendo uma cópia só.
  (i) Trocar de ferramenta avisa "resize", que fecha o menu: abrir o menu ~90 ms depois. Teste: teste_fotos_dedo.py.
439. **RESPOSTA DO ASSISTENTE EM PDF e OLHO × PREÇO PÚBLICO (22/12, dono: "faça uma pesquisa e gere um arquivo de texto pdf").** (a) `assets/bw-resposta-pdf.js` (pdfMake, carregado só na hora, tudo no
     aparelho): botão 📄 PDF, "… e gera um PDF" e "transforma em PDF" (a última resposta, sem pesquisar de novo). A palavra PDF sai do pedido antes da busca; "me lembra de mandar o pdf" continua tarefa.
     (b) iPhone: navigator.share depois de uma espera longa dá NotAllowedError → o arquivo fica guardado e o próximo toque compartilha na hora. (c) O olho de privacidade tapava os R$ da PESQUISA:
     conteúdo público leva a classe `bwg-pub` (layout.js não mexe). (d) O fechar.py NÃO sobe o ?v= de script carregado por outro .js (bw-agente no layout.js): conferir à mão. Teste: teste_agente_pesquisa_cartao.py.
440. (23/12/2026, dono no app Android: take do iPhone virava e desvirava na linha do tempo e saía de cabeça para baixo no arquivo, com o 🩺 dizendo "em pé") **WEBGL × ImageBitmap: O `UNPACK_FLIP_Y`
  É IGNORADO.** Quadro do motor (ImageBitmap) em `texImage2D` entra virado na vertical; `<video>`, foto e canvas entram certos — por isso o mesmo take vira parado e desvira tocando. (a) Todo
  `texImage2D` de fonte externa no editor passa por `semBitmap()` (bw-cor, bw-cor-nos, bw-chroma). (b) Imagem errada só num take: olhar primeiro o que ele TEM de diferente (cor, chroma, máscara),
  antes de culpar o arquivo, o codec ou o aparelho; o 🩺 agora escreve isso na linha do take. (c) Teste de cor, efeito ou máscara usa take SEM simetria e confere a posição parado, tocando e no
  ARQUIVO. A v139 (regra 434) mexeu na conferência do motor, que não era a causa. Teste: `teste_video_cor_virada.py`.
442. (23/12/2026, dono: "crie uma regra de testes com aplicações de efeitos, cor e etc nos takes e áudio para tentar identificar anomalias deste tipo") **EDITOR DE VÍDEO — MATRIZ DE FERRAMENTAS ×
  TAKES × ÁUDIO.** `docs/testes/teste_video_matriz.py` liga cada ferramenta num take sem simetria e compara o mesmo instante TOCANDO, PARADO e no ARQUIVO; no som, compara o play com o arquivo.
  (a) Toda entrega do editor que mexe em imagem ou som roda `--rapido`; mudou motor, cor, transição, som ou render = matriz inteira. Entra no fechamento junto com `teste_video.py`. (b) Ferramenta
  nova (efeito, cor, forma, transição, som) = caso novo na matriz NO MESMO DIA, sozinha e combinada com cor. (c) Vermelho não se resolve afrouxando a régua: primeiro ver o quadro dos três lugares; só
  é falso alarme com a causa escrita ao lado do ajuste. (d) Teste novo para um bug só vale depois de REPROVAR no código velho (`git worktree` da versão anterior + `RAIZ_TESTE=<pasta>`). (e) Ela não
  substitui celular de verdade nem cobre iPhone, HEVC, foto como take, tela dividida, transição entre camadas, recorte por IA, textos e motions: dizer isso no relatório. (f) Primeiro achado (v141): take que SAI na transição
  tem player só de som no PC e ficava PRETO com a agulha parada — quem desenha take fora da vez pede o quadro ao motor (`quadroSaida`), nunca só ao player.
443. REC BW AO VIVO / CONTROLE / MESA (23/12/2026, caça a erros pedida pelo dono: "faça seu próprio relatório e testes profissionais atrás de erros"; rec-ao-vivo.js, rec-ver.html, rec-mesa.js):
  (a) O que chega de OUTRO aparelho (estado da câmera pelo canal de dados, código digitado, nome de fonte) é texto de fora: NUNCA vira HTML. Só entram chaves de uma lista
  fixa daqui (`NOMES`, `GRUPOS`), o rótulo é o daqui, valor vai por `textContent`, número é preso na faixa. Achado: o painel de controle montava `data-k` e o rótulo com o que o
  celular mandava — quem soubesse o código injetava HTML na página de quem controla. (b) Comando remoto = lista curta e conferida no aparelho que obedece (chave existe em
  `lista()`, número finito, faixa), com a chave "Deixar o PC controlar"; comando desconhecido é ignorado em silêncio. (c) Quem recebe repete o "oi" até ligar: quem transmite não
  pode derrubar uma ligação que ainda está se formando (trava de 9 s por receptor) — sem isso, em rede lenta a ligação nunca fecha. (d) Teste com duas páginas: página em
  segundo plano não anda o vídeo nem aceita toque → `bring_to_front()` antes de medir; o canal de avisos é imitado (`__BWAoVivoCliente`), a ligação de vídeo é de verdade.
  (e) Mesa: tirar fonte acerta PGM/PIP/prévia; gravando, não tira a que está no ar nem fecha.
445. ABERTURA DAS FERRAMENTAS (23/12/2026 22h45, dono com vídeo do Xiaomi: "carrega bugado versões antigas e depois abre a versão nova"; assets/modos.js):
  o HTML de base de cada ferramenta aparecia cru por 2–3 s no celular (sem menu, com textos antigos) até o código da página reescrevê-lo — parecia "versão velha".
  (a) Cortina no `modos.js` (que toda página carrega no <head>): `html.bw-abrindo body{visibility:hidden}` até o DOMContentLoaded + 1 quadro, trava de 7 s, volta do
  histórico abre na hora. `opacity:0` + `pointer-events:none`, nunca `display` nem `visibility` (com `visibility:hidden` o navegador não baixa a fonte do texto escondido: ela chegava depois de a
  cortina abrir, a página redesenhava atrasada e um teste de toque passou a falhar 1 em 4 — achado na mesma noite). (b) HTML de base de página nova = só o que continua valendo depois do
  código; texto provisório não. (c) Régua: `docs/testes/medir_desempenho.py` (peso, tarefas longas e o que roda com a página parada/escondida) e `teste_abertura.py`.
  (d) Relógio ou laço de desenho só existe enquanto há o que mostrar: liga quando começa, desliga quando acaba e com a tela escondida (achados: roda da página principal a
  60 q/s parada; estado do ao vivo 4×/s sem transmitir).
446. REVISÃO DO CELULAR ANTES DA DIVULGAÇÃO (24/12/2026, dono no iPhone com o app na tela de início: "tá quebrando a parte de exportar", "ícones da parte superior cortando",
  "faça uma revisão completa… Safari e Google"; régua nova `docs/testes/varrer_celular.py`, 84 páginas × iPhone 390 e Android 360):
  (a) Regra de celular que muda TODA uma classe genérica (`html.fc-cel .fc-linha{flex-wrap:nowrap}`) pega também as janelas: a de BAIXAR da colagem rolava de lado e cortava os
  botões. Regra de faixa de ferramentas se escreve com o pai da faixa; janela tem `overflow-x:hidden` e linhas que quebram.
  (b) iPhone com o app instalado: a faixa fixa `#bwTopoIos` cobre a área do relógio + 12 px. Tela FIXA em tela cheia soma `var(--bw-ios-topo,0px)` ao `env(safe-area-inset-top)`
  (o `body{padding-top:12px}` não vale para `position:fixed`).
  (c) Fileira que rola de lado dentro de coluna flex precisa de largura presa (`width:100%;max-width:100%`): o ACESSO RÁPIDO ficava com 838 px numa tela de 390 e os atalhos
  de fora eram cortados sem rolar. (d) Tabela dentro de caixa com `overflow:hidden` corta no celular: `overflow-x:auto`. (e) Barra de cima de editor mede-se em 360 px, não só 390
  (o EXPORTAR do Motion saía da tela). (f) Aqui NÃO há Safari: o que só o WebKit faz (teclado, vídeo, tela cheia, área segura real) só o aparelho prova — dizer isso ao dono.
447. **Service worker: `e.waitUntil` se pede NA HORA, e todo caminho com cache cai para a rede se falhar (24/12/2026, iPhone do dono: Foto colagem abriu só com o HTML — tela preta,
  sem botões — depois da mudança "código do aparelho na hora").** O `sw.js` chamava `e.waitUntil(...)` de DENTRO da promessa do `respondWith`, quando já havia cópia guardada;
  se o navegador recusa essa chamada tardia, a resposta inteira falha e NENHUM `.js/.css` com `?v=` chega à página (só na 2ª abertura, quando existe cópia). Solução: pedir a espera
  de forma síncrona no começo do tratador (promessa que se solta depois), `try/catch` em volta, e `.catch(() => fetch(e.request))` no fim de todo `respondWith` que usa cache.
  A causa NÃO foi vista no Safari (aqui não há WebKit): é a leitura do código que bate com o sintoma; só o aparelho confirma. Área: fechamento/versões (sw.js).
448. **Conserto do service worker não pode depender do código que ele mesmo entrega (24/12/2026, iPhone do dono: no app INSTALADO a Foto colagem seguia preta horas depois da regra 447,
  enquanto no Safari abria).** O app instalado tem service worker e guarda-volumes PRÓPRIOS; se o que está lá derruba os `.js/.css`, o `register("sw.js")` (que vive nesses arquivos) nunca
  roda e o aparelho não sai do defeito. Solução: trecho `<script id="bwSocorro">` DENTRO de toda página (posto pelo `docs/automacoes/seguranca-paginas.py`, junto do CSP): pede a versão nova
  do sw.js a cada abertura e, se um `.js/.css` com `?v=` do próprio site falhar COM internet, tira o service worker e o guarda-volumes de código (`bw-ativos*`) e recarrega (máx. 2 por sessão).
  Teste: `teste_sw.py` registra um service worker estragado e a página tem de abrir sozinha (reprova sem o trecho). Continua sem Safari aqui: só o aparelho confirma. Área: fechamento/versões.
449. **Abertura de ferramenta: a TELA monta antes do que está guardado no aparelho; miniatura só da que aparece (24/12/2026, dono no iPhone e no Android: Foto colagem "fica na tela sem
  nada por pelo menos 10 segundos", "os modelos ficam pretos por um tempo considerável"; no Safari, sem fotos guardadas, abria na hora).** O `iniciar()` da colagem fazia `await abrirReg()`
  de CADA foto e vídeo do IndexedDB (decodificar + reduzir a 2400 px) e decodificava a música antes de montar abas e modelos; e as 169 miniaturas de modelo eram TODAS desenhadas, 3–4 vezes
  (fontes, escola, fotos). Solução: montar com o projeto e os ids; abrir as fotos depois (`abrirGuardadas`: primeiro as da colagem, cedendo a vez entre uma e outra; `window.__fcFotos` avisa o
  fim); lugar com foto por chegar NÃO conta como vago (`vaga()`); miniaturas por `IntersectionObserver`, uma por quadro, mantendo a anterior até a nova chegar. Medido: 18 fotos de 12 MP,
  processador 4× mais lento — a tela monta em 1,7 s (as fotos levavam 6,5 s na frente). Lição: lentidão só no app instalado e não no navegador = olhar o que o aparelho tem GUARDADO, antes de
  culpar o service worker (regras 447/448 foram palpite errado para este sintoma). Teste: `teste_colagem_abertura.py`. Área: foto colagem.
451. **Botão na cor de destaque: fundo `--m-dest` SEMPRE com letra `--m-tinta`; letra NA cor de destaque usa `--m-dest-txt` (25/12/2026, dono no iPhone: "texto não aparece" na página de conteúdos, modo
  PRETO E BRANCO).** O botão novo usava o destaque no fundo e `#111` fixo na letra: preto sobre preto. Medindo os 37 modos em 5 páginas apareceram 49 casos ilegíveis: o próprio modo escolhia letra
  branca sobre verde/laranja/rosa claros (agora `tintaDe` em modos.js exige 3:1), rótulo colorido pequeno sobre branco (usar `--ct`, que escurece no fundo claro), letra na cor do destaque sobre fundo
  claro (`--m-dest-txt`, 4,6:1), texto do menu na cor da 2ª marca (`--m-menu-dest`). Página fora dos painéis NÃO usa a classe `.hero` (os modos de vidro põem moldura nela). Página de visitante nova
  entra em `PAGS` do `docs/testes/teste_contraste_paginas_publicas.py`, que mede contraste, corte e quebra em todos os modos, 390 e 1280 px. Área: visual e modos.
452. EXPORTAR DO EDITOR DE FOTOS (26/12, dono: "faça uma janela igual a do vídeo"; "salvar dá a entender que vai salvar o projeto"): botão que gera ARQUIVO se chama EXPORTAR; SALVAR fica para projeto e preset. A janela, a barra e a tela FOTO PRONTA moram em assets/fotos-exportar.js (BWFotoExp), que só recebe o que precisa do editor e não envia nada. GALERIA: app Android só com BWGaleriaNativa.versao() >= 2 (a 1 gravaria foto com tipo de vídeo); no celular cada foto vai SOLTA, nunca em ZIP; iPhone não deixa gravar em Fotos sem toque: a folha do sistema abre sozinha logo depois do EXPORTAR e o botão SALVAR FOTO fica de reserva. "Sem perda" = tamanho ORIGINAL da foto (o antigo MÁXIMA parava em 4096 px), com o teto do aparelho escrito na janela. PNG FUNDO TRANSPARENTE vale só para o arquivo: troca o fundo na hora de gerar e devolve no finally. 👁 do celular fica embaixo, à direita, preso ao topo dos controles abertos (olhoEmbaixo) (auto: teste_fotos_exportar.py).

## Pendências abertas (53)

- [ ] (23/12 19h) REC BW (era Gravador de tela; página gravador.html) — 1ª etapa NO AR: abas CÂMERA · TELA · ÁUDIO; câmera pela página com ajustes só do que o aparelho libera (obturador com AJUSTE FINO quebrado p/ painel de LED, ISO, Kelvin, foco, zoom, luz), AUTO/MANUAL/🔒 e TRAVAR TUDO, perfis, guias, zebra, histograma; áudio WAV 32 bits float / 24 bits, estéreo ou mono, sem os filtros do celular, com interface externa na lista. FALTA (2ª etapa, NATIVA no app REC BW BETA, depois do teste do dono): LOG de verdade (curva própria pelo tonemap do Camera2 ou 10 bits HLG, conforme o aparelho), abertura em aparelho de lente variável, H.265/taxa alta, som 24/32 bits REAL da interface USB (pela página o Chrome entrega 16 bits dentro do arquivo de 32). PRECISO DO DONO: abrir o REC BW (BETA) novo → CÂMERA → ligar → "O QUE ESTE APARELHO LIBERA" e colar o texto na conversa. iPhone: controles manuais só com app nativo (não temos).
- [ ] (23/12) BW PDF → 📖 LER: dono abrir um PDF de verdade no celular e no PC (rolar, pinça, buscar uma palavra, tela cheia, PDF com senha) e dizer o que falta para virar o leitor do dia a dia.
- [ ] (15/12 23:55) Android: ↻ ATUALIZAR (versão 120), mesmo projeto, 🩺 ligado uns 3–5 min (play, parar, arrastar), PARAR E ENVIAR; dizer o que mais deu problema fora do editor de vídeo. As 5 paradas de 8–28 s do relatório: dizer o que estava fazendo (seletor de arquivos? outro app?).
- [ ] (14/12 15:10) iPhone: fechar e abrir o app (versão 117), 🩺 ligado, PLAY pelas emendas até ouvir o som errado, PARAR E ENVIAR (linhas "som na emenda…"); se der, mandar também uma gravação de tela COM SOM.
- [ ] (14/12) iPhone: fechar e abrir o app, testar Motion (Itens, Efeitos, Biblioteca, Motions prontos, Projeto). TRANSIÇÕES: dono dizer o que acontece (trava, pisca, som) e em qual transição; mandar novo 🩺 (agora lista a transição).
- [ ] (11/12) Dono: testar o assistente mexendo no que já existe ("apaga…", "já paguei…", "passa … para …") e no iPhone fechar e abrir o app e testar Motion (botões, ESCOLHER IMAGEM) e um lançamento pelo assistente com evento.
- [ ] (11/12) PAGAMENTO → PRO AUTOMÁTICO (decisão do dono: Mercado Pago = mensalidade do app/assistente PRO; Hotmart = cursos PRO em pacotes mensal/anual que já levam o acesso à plataforma): falta o dono criar as contas de vendedor, definir preços/pacotes; Claude faz os 2 webhooks (Edge Functions) que gravam em bw_planos com a data de validade.
- [ ] (04/12 10:15) iPhone: fechar e abrir o app (versão 96), abrir o projeto, tocar em ▶ — aceitar "Preparar agora" (deixar a tela aberta até terminar), depois PLAY pelas emendas com 🩺 e mandar o relatório (linhas "depois da emenda…").
- [ ] (04/12 12:10) GALERIA: instalar o .apk novo (Downloads) e exportar um vídeo — conferir "✓ salvo na galeria" e o arquivo em Galeria → Brightway (pasta Movies/Brightway). iPhone continua pelo Salvar vídeo.
- [ ] (04/12 11:30) iPhone: fechar e abrir o app (versão 94), 🩺 ligado, tocar pelas emendas, VOLTAR a agulha e tocar a mesma emenda de novo 2–3 vezes; mandar o relatório.
- [ ] (04/12 11:00) Android e iPhone: ↻ ATUALIZAR (versão 93). NOVO PROJETO deve abrir com a mídia zerada e sem preparo dos takes antigos; dar play parado bem perto de uma emenda e dizer se entrou liso. Decidir: quer um jeito de puxar mídia de outro projeto para o novo?
- [ ] (04/12 10:10) iPhone: fechar e abrir o app (versão 92) — os .MOV voltam a tocar com som; aparece PREPARANDO OS TAKES para refazer as cópias com som (pode PULAR). Depois PLAY pelas emendas com 🩺 para conferir o blackout.
- [ ] (04/12 09:40) Android: ↻ ATUALIZAR (versão 91), PLAY pelas emendas com 🩺 e mandar o relatório DO ANDROID (o último anexo era do iPhone). iPhone: fechar e abrir o app (versão 91), ⚡ refazer a cópia de 1–2 takes e conferir se saiu COM som.
- [ ] (04/12 09:10) Android e iPhone: ↻ ATUALIZAR (versão 90). Android: importar de novo os takes "não achados"; PLAY pelas emendas com 🩺 e mandar o relatório (procurar "quadro(s) PRETO(S)"). Testar a janela de entrada (Novo projeto, Projetos, Mídia). Claude: manual, tutorial e pacote do app do PC com a janela de projetos.
- [ ] (04/12 08:40) iPhone: fechar e abrir o app (versão 89), ⚡ refazer a cópia de 1–2 takes, PLAY pelas emendas com 🩺 e mandar o relatório (traz "cópia de …: SEM SOM — motivo" se ainda faltar som). Android: versão 89, conferir que as emendas seguem boas.
- [ ] (04/12 08:10) Android e iPhone: ↻ ATUALIZAR (versão 88), PLAY pelas emendas com 🩺 e dizer se o "blackout" rápido sumiu (linhas "emenda em…" devem dizer "já andando ao entrar sim").
- [ ] (04/12 07:40) Android e iPhone: ↻ ATUALIZAR (versão 87), abrir o MESMO projeto (as emendas se colam sozinhas), PLAY pelas emendas com 🩺 e dizer se o atraso e o som forte diminuíram. iPhone: o trecho preto em 1:32–1:36 do vídeo exportado é do arquivo de origem?
- [ ] (04/12 00:05, dono: "deixe anotado, amanhã continuamos") RETOMAR: (1) ler os 🩺 do app Android novo (cópia nativa: tempo por take, se o play engasga enquanto ela roda → se sim, fazer a cópia esperar o play) e do Safari/Chrome na v86 (tela PREPARANDO OS TAKES); (2) conferir se o apagão na emenda sumiu (v85); (3) iPhone: quadros de 60–100 ms o tempo todo no play (custo de desenho, ainda não investigado); (4) atrasados: manual, pacote do app do PC e .exe com as mudanças de 03–04/12.
- [ ] (04/12) APP ANDROID: instalar o .apk novo (Downloads), importar takes 4K/HEVC no editor de vídeo e ver o ícone ⚡ % no canto; dar play e mandar o 🩺 (as notas da cópia dizem "feita pelo Android em N s" ou o motivo). Safari/Chrome do celular (versão 86): importar e ver a tela PREPARANDO OS TAKES.
- [ ] (03/12 23:55) Android e iPhone: ↻ ATUALIZAR (versão 85), PLAY pelas emendas com 🩺 e dizer se o apagão sumiu. Cópia leve: só manual (⚡) no celular.
- [ ] (03/12 23:30) Android e iPhone: ↻ ATUALIZAR (versão 84), importar/abrir o projeto e continuar editando — o selo ⚡ da cópia aparece e os takes viram "COM proxy" sozinhos; depois PLAY pelas emendas com 🩺 e mandar o relatório.
- [ ] (03/12 23:05) Android e iPhone: ↻ ATUALIZAR (versão 83), 🩺 ligado, PLAY pelas emendas e mandar o relatório. Decidir: cópia leve automática dos takes pesados no celular ao importar (tira as travadas que sobram).
- [ ] (03/12 22:45) Android: ↻ ATUALIZAR (versão 82) e ouvir as emendas no play. iPhone: versão 82, exportar de novo (deve passar sem "codificador caiu") e mandar o 🩺.
- [ ] (03/12 22:35) iPhone: fechar e abrir o app (versão 81), EXPORTAR com 🩺 ligado e só depois PARAR E ENVIAR — o registro mostra "um quadro por vez" e em qual receita passou ou caiu.
- [ ] (03/12 22:15) Android e iPhone: ↻ ATUALIZAR (versão 80), play pelas emendas 2–3 vezes (a antecedência se ajusta a cada passagem) e mandar o 🩺; iPhone: EXPORTAR e só depois PARAR E ENVIAR.
- [ ] (03/12 22:00) iPhone e Android: ↻ ATUALIZAR (versão 79), 🩺 ligado, PLAY pelas emendas, EXPORTAR e só depois ■ PARAR E ENVIAR. Conferir no registro "pelas cópias (motor)".
- [ ] (03/12 09:10) Android: ↻ ATUALIZAR (versão 78), exportar o mesmo projeto com os .MOV do iPhone e dizer quanto levou (preparo + render); mandar o 🩺 depois do render.
- [ ] (03/12 08:10) iPhone: ↻ ATUALIZAR (versão 76), 🩺 ligado, PLAY pelas emendas, aplicar uma transição e tocar, EXPORTAR e SÓ DEPOIS do render tocar em ■ PARAR E ENVIAR (o relatório precisa trazer o "ÚLTIMO RENDER" com as linhas "codificador caiu…", se houver).
- [ ] (03/12 00:20) iPhone: ↻ ATUALIZAR (versão 75), 🩺 ligado, PLAY pelas emendas e mandar o relatório (linhas "emenda em…"); EXPORTAR e dizer se a tela de render ficou como queria.
- [ ] (02/12 23:40) iPhone: ↻ ATUALIZAR (versão 74), 🩺 ligado, dar PLAY pelas emendas e EXPORTAR; mandar o relatório (agora traz "Emendas (iPhone)" e "ÚLTIMO RENDER"). Dizer se o engasgo é no play do editor ou no vídeo pronto.
- [ ] (02/12 23:05) iPhone: ↻ ATUALIZAR (versão 73), exportar o mesmo projeto de 1 min e dizer quanto levou (cópia + render); depois dar play nas emendas (os takes já terão a cópia).
- [ ] (02/12 16:50) CELULAR: dono fazer ↻ ATUALIZAR no Android e no iPhone (versão 72), usar o MESMO projeto com 🩺 ligado e mandar os relatórios (linha "Celular: …"); dizer se o ⚡ proxy automático aparece nos takes .MOV.
- [ ] (01/12 22:50) MOTOR: dono fazer ↻ ATUALIZAR e testar no PC e no iPhone — arrastar a agulha, parar em vários pontos, emendas e EXPORTAR; mandar o 🩺 (traz a linha "Motor fora da tela"). Claude: etapa B (tocar pelo motor com som no WebAudio; miniaturas, forma de onda e proxy em fila no Worker; medidor de quadros perdidos), manual, pacote do app e .exe.
- [ ] (01/12 20:30) iPhone: ↻ ATUALIZAR, 🩺 ligado, exportar o MESMO projeto e mandar o vídeo + relatório (agora traz a linha "render: …"). Controle: abrir com o celular DEITADO e dizer o que falta.
- [ ] (01/12) BACKUP NO APARELHO: dono fazer um backup com senha no PC (pasta num HD/pen drive) e outro no iPhone; restaurar num navegador limpo para conferir.
- [ ] (01/12) RENDER SEM TOCAR: dono fazer ↻ ATUALIZAR no iPhone e exportar o mesmo projeto; dizer se saiu inteiro, com som, e quanto tempo levou.
- [ ] (01/12) EXPORTAR: dono exportar de novo o mesmo projeto no PC e no iPhone (depois de ↻ ATUALIZAR) e conferir se o vídeo saiu inteiro, sem preto; no iPhone, SALVAR VÍDEO → "Salvar vídeo".
- [ ] (01/12) iPhone: abrir o editor de vídeo, ⋯ → 🩺 Gravar diagnóstico, usar até travar (play com vários takes, arrastar, importar), ■ PARAR E ENVIAR. Claude lê o relatório em Configuração → FEEDBACK e corrige pela causa medida.
- [ ] (01/12) EDITOR DE VÍDEO: dono testar no iPhone e no Android — PLAY com vários takes (emendas) e arrastar a agulha; dizer se ainda engasga e onde.
- [ ] (28/11) PRESS KIT: testar 🎬 VÍDEO no iPhone, 🌐 INGLÊS logado (IA real) e os EFEITOS na capa.
- [ ] (28/11) iPhone: abrir o editor de vídeo, importar takes (testar Opções → Formato: Atual no seletor) e dar PLAY numa sequência; dizer se ainda engasga e onde (no meio do take ou nas emendas).
- [ ] (28/11) TAKES DO IPHONE: atualizar o BW para 1.9.58 e importar no editor de vídeo os .MOV do iPhone que davam ⚠ (HEVC/HDR/ProRes); conferir se
      ficaram em pé, com som e com a cor certa; no celular Android, importar um take HEVC.
- [ ] (25/11) TUTORIAIS + MEU ASSISTENTE: dono abrir um tutorial no celular (som ligado, iPhone sem o silencioso) e dizer se a narração e a música
      ficaram boas; dar um nome ao assistente em MEU ASSISTENTE e conferir o botão do canto e a voz.
- [ ] (23/11) iPhone: fechar e abrir o app, tocar em ＋ → ＋ IMPORTAR e dizer se a galeria abriu. PC: laço e avisos pequenos APROVADOS (24/11). iPhone (24/11): conferir se a tela parou de ir para o lado com toque firme (trava-borda).
- [ ] (23/11 00:37, dono: "depois terminamos, grave o que falta") FALTA: (a) dono testar no iPhone — ＋ IMPORTAR/＋ abrindo a galeria, .MOV da câmera sem ⚠
      (importar de novo), rebote (dizer em qual parte ainda quica), folha MÍDIA vazia, pinça na prévia, layout de app, rastreio com mão/corpo reais;
      (b) dono testar no PC — laço de vários takes e avisos pequenos; (c) Claude — manual do usuário (Testes e soluções, editor de fotos no dedo, máscara por
      seleção, rastreio/elementos, laço), METODOS.md, pacote do app BW (VERSAO, cópia sem internet, novidades, tutorial) e, depois, o dono gera o .exe;
      (d) rodar docs/testes/teste_testes.py e teste_video_app.py inteiros (não terminaram na última rodada).
- [ ] (22/11) iPhone: abrir o EDITOR DE FOTOS no Safari e dizer se o desfoque de cima sumiu; testar ⚡ FAZER PROXY e a JANELA DE EXPORTAR no PC com takes reais.
- [ ] (20/11) FERRAMENTAS/ATALHOS e TELA FIXA: dono testar no PC (V, C, H, Z, T, Delete, botão direito) e no celular (segurar o dedo; prévia presa no topo) nos 4 editores; dizer se quer a tela fixa também no BW Reels Pro/Criador (já têm prévia presa) com o mesmo jeito.
- [ ] (20/11) TELAS EM MOVIMENTO: dono abrir no ar com fotos e takes REAIS do celular + uma música, MONTAR SOZINHO e GERAR VÍDEO (no PC e no celular); dizer se os vídeos do iPhone abriram e quanto tempo levou.
- [ ] (18/11 09:02–09:07, pedidos do dono na fila) EDITOR DE FOTOS: FEITO 10:10 (dono testar no celular: pintar máscara com o dedo e segurar para
      ver o antes) · ÁREA DE PERSONAGENS: FEITA 10:50 (dono testar logado com a IA real) · EDITOR DE VÍDEO: FEITO 11:30 (dono testar com vídeos reais do celular e exportar) · CARA NOVA: FEITA 12:10 nas galerias e no aplicativo (dono dizer se quer a cor também em menus/topo).
- [ ] (17/11) BW REELS PRO › 🎬 MODELOS: dono testar a galeria e um modelo de personagem no iPhone (vídeos de exemplo tocando) e mandar opinião.
- [~] (16/11 22:29, dono: "testei … por foto e está funcionando") LEITOR DE CONTAS por FOTO — OK. Ainda faltam (quando o dono quiser):
      conta em PDF, código colado e o TIO CLÁUDIO por voz (conversa, "como está meu dia", "muda para…").
      17/11 00:10: SOM confirmado pelo dono em PC, Android e iPhone (no iPhone só com o silencioso desligado). Voz masculina nos celulares:
      depende da voz do aparelho (iPhone: baixar "Felipe"; Android: voz padrão) ou da voz neural (não feita, aguarda o dono).
- [x] (22/12) MÁSCARA DO VÍDEO no modelo CapCut: FEITA pela plataforma (liberação do dono); relatório docs/relatorios-area/2026-12-22-editor-mascara.md. Próximos passos em docs/ESTUDO-MASCARA-USABILIDADE-2026-12-22.md §5 (seguir objeto, alça da borda, opacidade, caneta). Estudo antigo: docs/ESTUDO-MASCARA-VIDEO-2026-12-22.md — o dono leva ao projeto BW Editor de Vídeo (bug: toque curto apaga a máscara).
- [ ] (22/12, Claude · EDITOR) LIMPEZA DE VOZ COM IA e RECORTE SEM AURÉOLA: provar em Android e iPhone de verdade e com fala e vídeo reais de evento (até aqui: PC, voz sintética e retrato público).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 24/12/2026 00:43 · Claude: Claude (dono no iPhone, com 4 telas: 'tá quebrando a parte de exportar no app foto colagem… revise e corrija'): FOTO COLAGEM — a janela BAIXAR A COLAGEM rolava de lado e cortava os botões (PNG/JPG/PDF/COMPARTILHAR, MANDAR PARA A LINHA DO TEMPO, ARQUIVO INTERATIVO) no celular: a regra que tira a quebra de linha das faixas de ferramentas pegava também a janela. Agora, dentro da janela, as linhas quebram e nada rola para o lado. Teste novo no teste_colagem_celular (reprova no código antigo). NÃO provado: iPhone de verdade (aqui não há Safari; só Chrome com tela de iPhone).
- 24/12/2026 00:58 · Claude: Claude (dono: 'faça uma revisão completa no app, estou divulgando hoje… teste as quebras no uso como app não nativo, Safari e Google'): VARREDURA do celular (varrer_celular.py novo: 84 páginas × iPhone 390 e Android 360 — nenhum erro de JavaScript e nenhuma página rolando de lado). Consertos: ACESSO RÁPIDO (atalhos de fora da tela eram cortados sem rolar, em todas as páginas de gestão); tabela do Evento no exterior cortava o valor e o × (agora rola de lado); EXPORTAR do Motion saía da tela em 360 px. Regra 446. Pedido ao projeto do Editor: mesma barra em 360 px. NÃO provado: Safari de verdade (aqui só o motor do Chrome com tela de iPhone).
- 24/12/2026 01:07 · Claude: Claude (dono no iPhone, com tela: Foto colagem preta e sem botões, 'confira se está atualizada'): o site ESTAVA atualizado; o defeito era do sw.js novo (código do aparelho na hora) — a espera era pedida tarde, de dentro da resposta, e no Safari isso pode derrubar todos os .js/.css com versão na 2ª abertura. Agora a espera é pedida na hora e qualquer falha do caminho com cache cai para a rede; guarda-volumes novo (bw-ativos-v2). Regra 447. App do PC 1.9.97 (pacote) publicado. NÃO provado: Safari de verdade (a causa veio da leitura do código).
- 24/12/2026 07:34 · Claude: Claude (dono no iPhone: 'no app ainda fica tela preta, ele abre no link como site'): SOCORRO dentro de toda página — o app instalado guarda service worker próprio e, com ele estragado, o código que pediria a versão nova nunca chegava. Agora a própria página pede o sw.js novo a cada abertura e, se um .js/.css com versão falhar com internet, tira o service worker e o guarda-volumes de código e recarrega sozinha (máx. 2). Posto pelo seguranca-paginas.py em todas as páginas. teste_sw.py: service worker estragado de propósito → a página abre sozinha (reprova sem o trecho). Regra 448. NÃO provado: Safari/iPhone de verdade (aqui não há WebKit).
- 24/12/2026 07:49 · Claude: Claude (dono no iPhone e no Android: Foto colagem 'fica na tela sem nada por pelo menos 10 segundos até carregar', 'os modelos ficam pretos', 'o problema está no carregamento inicial'): ACHADO — a colagem abria (decodificava e reduzia) TODAS as fotos e vídeos guardados no aparelho e a música ANTES de montar a tela, e desenhava as 169 miniaturas de modelo 3–4 vezes. Por isso no Safari (sem fotos guardadas) abria na hora e no app instalado não. Agora a tela monta primeiro, as fotos entram depois (as da colagem na frente) e só as miniaturas que aparecem são desenhadas. Medido com 18 fotos de 12 MP e processador 4× mais lento: tela em 1,7 s (antes as fotos seguravam 6,5 s a mais). teste_colagem_abertura.py novo. Regra 449 (e correção de rumo: o service worker das regras 447/448 não era a causa deste sintoma). NÃO provado: aparelhos do dono.
- 25/12/2026 20:35 · Claude: Claude (dono no iPhone, com tela: página de conteúdos com botão preto sem letra, 'conserte a parte preta', 'texto não aparece', 'revise os modelos e veja se os textos estão sem quebra e com o fundo correto'): BOTÕES 'Tocar com som' e 'CRIAR MINHA CONTA' com a letra na cor certa do modo. Revisão medida nos 37 modos × 5 páginas públicas (Academia, Materiais, Todos os materiais, Downloads, Baixar), 390 e 1280 px: 49 casos ilegíveis → 0; sem texto cortado nem botão quebrado. Correção na raiz (modos.js: letra sobre o destaque e letra na cor do destaque sempre legíveis), rótulos coloridos no fundo claro, menu do ÍNDIGO, moldura sobrando em Downloads. teste_contraste_paginas_publicas.py novo; teste_materiais.py estava velho e foi atualizado. Regra 451. NÃO provado: aparelho do dono; as outras páginas do app não foram medidas com o teste novo.
- 25/12/2026 21:12 · Claude: Claude (dono: 'sim' a subir o BAIXAR): em materiais.html?m=<material> a ordem agora é vídeo → material com BAIXAR O PDF → bloco do app → resto. Na 1ª tela do celular (y=460) e do PC (y=624) nos 11 materiais. Página inicial, ?m=todos e a Academia seguem vídeo → app → conteúdo. NÃO provado: iPhone do dono.
- 25/12/2026 21:22 · Claude: Claude (dono: 'pode fazer'): materiais.html?m=todos também com a lista de PDFs logo depois do vídeo; o bloco do app desceu para depois da lista. NÃO provado: iPhone do dono.
