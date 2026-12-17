# Editor de vídeo (BW VÍDEO)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

A ferramenta mais trabalhada. Linha do tempo com camadas, cor avançada por nós, som tratado, legendas, máscara por IA, rastreio, motions, keyframes, render sem tocar (WebCodecs), motor de decodificação num worker, cópia leve/proxy, som como relógio, layout de app no celular e 🩺. Ler também docs/RELATORIO-EDITOR-VIDEO-2026-12-04.md, -2026-12-16.md e os estudos (Filmora, CapCut, editores abertos).

**Arquivos principais:** video.html, assets/video-editor.js, ve-app.js/css, ve-motor.js, ve-motor-worker.js, ve-diag.js, bw-proxy.js, bw-cor*.js, bw-chroma.js, bw-mascara.js, bw-rastreio.js, ve-motions.js, ve-modelos.js, ve-sons*.js, bw-legendas.js, bw-decupar.js, bw-avchd.js, bw-video-iphone.js

## Regras e erros já vividos nesta área (138)

21. PAINEL FINANCEIRO lê os lançamentos nativos (neg_fluxo + neg_eventos), conta só o realizado (data ≤ hoje, sem cachê "pendente");
    BAIXAR/ENVIAR PLANILHA (Excel) mostra resumo antes de gravar, ignora linhas automáticas (cache_/gasto_/receita_/fixo_/ev_) e grava com antesDeSalvar (auto).
    Tabelas fin_* têm coluna dono (RLS por auth.uid()); a planilha Google é SÓ DO ADM (decisão do dono, 14/11): fin_gerar_chave exige is_bw_admin()
    e o seletor PLATAFORMA/PLANILHA GOOGLE só aparece para o ADM. Usuários comuns usam só a plataforma + BAIXAR/ENVIAR PLANILHA.
82. Vídeo feito no navegador (assets/reels-celular.js): quadro = SVG foreignObject do HTML do motor → canvas → WebCodecs H.264 → MP4 montado
    no aparelho. Dentro do foreignObject NADA de fora carrega: fontes do Google embutidas em base64 (só latin, só as usadas), imagens blob
    viram data:, <script>/<link> removidos; imagem do quadro por data: (blob: "suja" o canvas). WebCodecs só existe em página segura
    (https ou localhost do teste; about:blank não tem). Som: AAC do codificador (sem description → 0x11 0x90) → AAC pelo MediaRecorder
    (iPhone; AudioContext nasce no toque) → Opus (avisar) → mudo (avisar); o aviso verde mostra qual caminho foi usado.
    Filmagem (<video>) não entra → mensagem mandando para o PC. Teste confere o MP4 com ffprobe + decodificação inteira + volume.
97. Página que junta dados de várias telas (LANÇAMENTOS) NÃO cria chave nova: lê e grava no formato de cada dona, com um mapa único de destinos
    (o mesmo para criar, mostrar e mudar de lugar). Mudar de lugar = criar no destino e SÓ ENTÃO apagar a origem. Dado derivado (linhas gasto_/
    receita_ do fluxo) é refeito pela mesma regra de quem deriva — nunca editado direto; linha automática de outra tela só ganha atalho.
108. ANIMAÇÃO PARA RECORTE (motor/animar.mjs): `--alfa` (.mov ProRes 4444) e `--chroma verde|azul|magenta|#hex` (.mp4 H.264) escondem o fundo do HTML
     (body transparente + tudo com data-fundo some; classe html.bw-recorte para trocar sombra larga por contorno — sombra larga vira mancha no
     chroma key). O render confere se a animação usa a cor do fundo (lente azul do Bê some no fundo azul) e sugere outra. Teste de verdade =
     recortar com o chromakey do ffmpeg e conferir o pixel do fundo e do cartão (motor/teste-recorte.mjs), não só "o arquivo saiu".
110. Vídeo com FILMAGEM gerado no navegador: desenhar em CANVAS (BWReelsCelular.gerar com `desenhar(t, ctx)`), nunca foreignObject (ele não
     pega <video>). Antes de cada quadro, cada take é posto no ponto certo e espera o `seeked` (com prazo); a prévia tocando usa play() e só corrige
     quando o take se afasta > 0,3 s. Teste confere a COR de cada cena no MP4 no tempo certo (mídia certa na tela certa) + som com volumedetect
     sem `-v error` (ele esconde a medição). Desfazer grava antes o passo pendente (o histórico espera 0,3 s para juntar mudanças).
     Transição que traz a cena nova + painéis que deslizam = buracos pretos: com transição, a transição é a entrada.
115. Efeito de cor em canvas que precisa valer no iPhone: modos de mistura (saturation, color, soft-light, overlay, multiply) numa camada
     fora da tela + destination-in com a própria mídia; desfoque por reduzir/ampliar. Transição entre clipes = o que sai fica no último
     quadro e o que entra é desenhado por cima com recorte/posição/opacidade; teste confere o PIXEL no meio da transição.
132. PROGRAMA DE FORA QUE O NOSSO INSTALADOR PRECISA (Python, Git, FFmpeg): (a) a tela diz O QUE falta, (b) tem botão que instala sozinho
     pelo `winget` do Windows, e (c) o app ACHA o programa mesmo fora do PATH (procura em %LOCALAPPDATA%\Programs e Program Files, e usa o
     caminho inteiro) — a caixinha "Add python.exe to PATH" passa batido quase sempre. (d) VERSÃO TEM FAIXA, não só mínimo: o dono instalou
     o Python 3.15 e a receita ia quebrar na etapa do PyTorch (no Windows ainda não há roda de torch+torchvision com CUDA para ele) — faixa
     num lugar só (PY_FAIXA 3.10–3.13, indicado 3.12), a escolha pega a MAIS NOVA DENTRO da faixa (`py -3.13`, `py -3.12`…) e versão fora
     da faixa é recusada ANTES de baixar, dizendo que a nova pode ficar junto (ninguém precisa desinstalar). Conferir a faixa na página
     oficial do dia, nunca de memória (auto: teste-gerador3d.mjs, teste-app.mjs).
139. AMBIENTE ÚNICO (decisão do dono, 20/11): a LINHA DO TEMPO é o centro e as ferramentas criam para ela. Toda criação passa pela
     biblioteca ÚNICA (assets/bw-criacoes.js, IndexedDB bw_criacoes, nada sai do aparelho) e entra no editor de vídeo como a mídia
     "bc-<id da criação>", levando consigo a ferramenta de origem e o id do projeto: o ✎ reabre lá (?p=&voltar=video&criacao=) e o que
     voltar TROCA NO LUGAR — mesmo clipe, mesmos cortes, efeitos e volume (só encurta se o arquivo novo for mais curto). Botão novo numa
     ferramenta = `BWCriacoes.aoLado("<id do botão de baixar>", {…})`: nasce ao lado do que já existe, copiando a classe dele, sem mexer no
     HTML da página; a barra "⟵ linha do tempo" também se injeta sozinha (auto: vigia 7.8f, docs/testes/teste_criacoes.py).
140. Função que ENTREGA algo para uma lista tem de redesenhar a lista: trazerCriacao punha o clipe na linha do tempo mas não chamava
     desenharLib(), e a criação "não aparecia" na biblioteca (tudo() redesenha a linha do tempo e a prévia, não a biblioteca). Faixa
     injetada em página com menu NUNCA entra na `.bw-shell` (é flex: vira uma coluna ao lado do menu e estoura a tela) — vai no `.wrap`.
     Teste que muda o projeto por JS e recarrega a página espera o guardar() (400 ms) antes do reload, senão lê o estado velho.
141. BIBLIOTECA DE FORA SEM VERSÃO FIXA é armadilha: o requirements.txt do Tencent não fixa nada, o pip trouxe transformers 5.x e o
     modelo não carregou (a 5 renomeou a atenção do DINOv2; o checkpoint guarda attention.attention.query/key/value) — 8 etapas passavam e
     só o teste final quebrava. Toda receita que instala código de terceiros tem uma lista PINOS (pacote + motivo + data) aplicada DEPOIS do
     `pip install -e .` (que também sobe versão), e a etapa onde os pinos moram entra na lista do que o TENTAR DE NOVO refaz (auto:
     teste-gerador3d.mjs confere que o pino roda e que roda depois do -e .). FIXAR UM PACOTE SÓ NÃO BASTA: rebaixar o transformers rebaixa o
     huggingface_hub e o diffusers novo para de importar (ImportError resolve_revision) — o grupo que depende um do outro vai NUM comando só
     (`transformers==4.46.3 diffusers==0.31.0`, a receita do Hunyuan3D), para o pip resolver o conjunto. E o DIAGNÓSTICO na tela não pode
     mentir: o regex de rede tinha a palavra solta `resolve` e anunciou um erro de versão como "a internet caiu" → regra própria para
     ImportError e padrões de rede específicos (ConnectionError, Max retries, Failed to resolve), com teste que prova a separação.
143. TUDO SE OMITE, ESTICA, DESCOLA E MOVE (dono, 21/11): editor com TELA FIXA ganha os PAINÉIS LIVRES do bw-ferramentas.js (barrinha ⠿ com
     ⇱ descolar e ✕ esconder; ＋ NOME traz de volta; a beirada da prévia estica a largura; a barrinha de baixo estica a altura). Esconder =
     NÃO ocupar lugar (o espaço vai para a prévia). bw-ferramentas.js não guarda nada: o editor passa painelLer/painelGravar (ui_<editor>_paineis).
     Painel redesenhado com innerHTML apaga a barrinha → o editor desenha num CORPO próprio dentro do painel (o 3D apagava a ⠿ ao trocar de modo).
     Mudou a altura/largura do palco por outro motivo (camada nova na linha do tempo, painel escondido) → ResizeObserver no palco refaz a medida
     da prévia (os botões de TOCAR ficavam cortados embaixo).
145. COR POR TAKE (assets/bw-cor.js): a MESMA conta no WebGL e no plano B em 2D (celular sem WebGL); o teste compara os dois pixel a pixel
     (diferença ≤ 6/255). getImageData devolve cor SEM pré-multiplicar — não dividir pelo alfa de novo. Ordem: chroma → cor → efeito.
     O texto já usa c.cor (cor da letra): ajuste de cor do take mora em c.grade. Predefinições = preferência do aparelho (ui_ve_cor_predef).
146. TRATAMENTO DE ÁUDIO: cada take passa por corta-grave → corta-agudo → presença → compressor → volume → MESTRE (o mesmo MESTRE que vai
     para a gravação), então prévia e arquivo exportado têm o MESMO som. Prova = medir o ARQUIVO exportado com ffmpeg (lowpass/highpass +
     volumedetect): zumbido 50 Hz caiu, tom subiu com o NORMALIZAR e o pico não passou de 0 dBFS. Medir som (normalizar, forma de onda)
     decodifica o arquivo inteiro no aparelho: só até 200 MB (arquivo maior = aviso, nunca travar o celular).
148. CHROMA não tem um padrão que sirva para todo projeto (dono, 21/11: luz, distância do fundo, roupa e pele mudam tudo): AUTOMÁTICO por
     NÍVEIS (cada nível sobe intensidade, suavidade da borda, limpeza e sombra juntos, e o app indica o nível pela variação do fundo nas
     bordas) + MANUAL com as 4 barras. Calibrar os níveis com filmagem REAL de verde, não só com fundo sintético.
149. CAMADAS DINÂMICAS no editor de vídeo: id = família + número (v1, v2, v3… · tx, tx2… · a1, a2, a3…), lista calculada por trilhas() — nunca uma
     lista fixa de ids no código (desenhar, seleção na prévia, máscara e o seletor de camada usam fam()). Take solto em cima de outro da mesma
     camada → novaTrilha(); camada vazia some sozinha. Altura por camada em P.alt (Alt + rodinha, mínimo 22 px) — nome e faixa com a MESMA altura.
150. Arrastar da biblioteca com pointer events: a miniatura <img> começava o arrastar NATIVO do navegador e engolia os pointermove (o fantasma
     ficava parado) → dragstart com preventDefault na biblioteca; pointercancel sempre encerra o arraste. No celular a biblioteca fica LONGE
     da linha do tempo: dedo parado perto da borda rola a PÁGINA (não só a linha do tempo). Teste: CDP touch com o dedo parado na borda.
151. Marcador sobre a emenda (◆) pega o clique de quem mira a ponta de um take curto: o teste do menu mira o MEIO do take; a emenda tem o
     próprio botão direito (lista de transições). Tocar/clicar na prévia abre o MENU só quando não houve arraste (> 5 px).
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
159. ARRASTAR TAKE EM CIMA DE OUTRO (dono, 22/11): aviso flutuante com as DUAS escolhas pela altura — metade de cima da camada = ⬆ PARA CIMA (camada nova criada NA
     HORA, ainda arrastando), resto = ⇄ TROCAR DE LUGAR (ao soltar; quem não couber sobe de camada). Depois de criar a camada, trava de 26 px na troca de faixa pelo
     ponteiro: sem ela a faixa de baixo puxava o take de volta e nascia uma camada a cada movimento (auto: teste_video_arrastar.py).
160. ESTÚDIO DE MOTION COM AS FERRAMENTAS DO EDITOR DE VÍDEO (dono, 22/11): cada item é uma camada — barra em cima de outra = ⬆ PARA CIMA na hora /
     ⇄ TROCAR (ao soltar); Alt + rodinha = altura (ui_motion_alt, --mo-alt no nome E na faixa); rodinha na prévia = zoom SÓ da vista (VZ; quem mede ponteiro
     divide por sc() = SC × zoom, a moldura divide pelo zoom); clique no vazio = opções; galeria EFEITOS arrastada (metade esquerda da barra = entrada,
     direita = saída); COR por item = filtro CSS no motor (corFiltro — motor do site e do app IGUAIS, regra 109); janela do 2º monitor desenhada pelo motor
     DESTA página dentro da janela (mesma origem) — script escrito por document.write na janela não carregou no teste; controle pelo celular = BWControle
     com a API do motion. AVISO de rodapé por cima da linha do tempo engolia o clique na barra: aviso com pointer-events:none. Teste de desfazer: passos
     a menos de 0,35 s se juntam num só (espere antes do próximo passo) (auto: teste_motion_ferramentas.py).
162. MÍDIA QUE NÃO ABRE (vídeo HEVC/H.265, foto HEIC do iPhone, codec raro) entrava calada com 5 s e tela preta: quem importa marca `m.ruim` (sem metadados /
     sem quadro / imagem que não carrega), mostra ⚠ NÃO ABRE AQUI na biblioteca e o aviso diz o que fazer (iPhone: Câmera → Formatos → Mais compatível).
     Vários arquivos: aviso "Trazendo N de M" e a biblioteca redesenhada a cada um. No celular, pôr um item (mídia ou som) FECHA a folha e avisa onde
     entrou — a folha aberta fazia parecer que nada tinha acontecido. AVISO por cima da prévia/linha do tempo = pointer-events:none (engolia toques).
163. Opções da prévia ficam nos ⋯ discretos no canto de cima (editor de vídeo #veOpcP, Motion #moOpcP); CLICAR na prévia não abre menu (dono: "não ficou
     bom"); o botão direito continua. Botão posto por cima de algo que muda de tamanho/zoom: posição recalculada (ResizeObserver).
164. TELA PARADA (dono: "ao rolar as ferramentas a tela anda junto como bloco"): páginas de edição (bw-foco) com overscroll-behavior none no html/body e
     overscroll-behavior-x none em tudo; faixas que rolam com touch-action pan-x. NUNCA overflow-x:hidden no BODY: vira área de rolagem própria e a
     prévia sticky some (no teste ela foi parar a −942 px) — use overflow-x:hidden só no html e overflow-x:clip no body. Ações de botão/tecla
     (aparar, dividir, duplicar, apagar, colar, pôr take) gravam o passo do desfazer NA HORA (antes duas ações em < 0,3 s viravam um passo só);
     ligações diretas (onclick = dividir) viram funções que chamam pelo nome, para valer a versão embrulhada (auto: teste_video_midia.py).
166. LAYOUT DE APP no celular (assets/mo-app.js, mesmo jeito do ve-app.js): só EMPRESTA os pedaços do editor e devolve ao lugar ao fechar a folha;
     o editor expõe uma API (BWMotionEditor.sel/tocar/pxs/cortar…) e avisa a troca de item por evento (bw-mo-sel). Linha do tempo com folga de meia
     tela: toda conta de ponteiro usa o começo do tempo zero (bx() = borda + padding), nunca a borda. Grade da casca com grid-template-columns
     minmax(0,1fr): no 16:9 a prévia alargava a coluna e a faixa saía da tela. Filtro de seção pega só as seções de cima (:scope > .mo-g) — a
     biblioteca tem .mo-g dentro e sumia. Testes antigos de função a 390 px abrem com ?layout=classico.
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
171. ÁLBUM 3D (album3d.html + assets/album-motor.js + assets/album.js; dono: "modelos definidos, só substitui os arquivos; álbum; efeitos 3D com
     vídeo e imagem; celular e PC; biblioteca vasta"): modelo novo = UM mod({...}) com quadro(t) → peças + câmera (nunca código espalhado);
     fotos/vídeos/música só no IndexedDB bw_album (vigia). Projeção normalizada: dist muda só a perspectiva — aproximar/afastar é cam.zoom
     (A.fit). Sombra e transparência por CAMADA (source-atop + colar com a opacidade): triângulo a triângulo deixa listras nas emendas.
     Revisar TODO modelo numa folha de quadros antes de publicar (achou grade pequena, faixa bagunçada, filme sumindo). Entra também como
     botão-link nos modos do ESTÚDIO 3D (o laço de cliques dos modos só liga quem tem data-m) (auto: teste_album.py).
172. ARRASTAR NÃO DECIDE PELO USUÁRIO (dono, 22/11 10:05): aviso que mostra escolhas NUNCA aplica uma delas ao soltar. Editor de vídeo: take
     cobrindo ≥ 60% do outro (e o ponteiro em cima dele) → ao soltar abre a ESCOLHA (#veEscolha: TROCAR / SUBSTITUIR / PÔR POR CIMA / CANCELAR;
     Esc ou toque fora = cancelar, o take volta); menos que isso = ENCOSTAR no vizinho (sem trocar nem criar camada). Camada nova "na hora" durante
     o arraste acabou. Motion: barra levada a outra camada → escolha #moEscolha (trocar / por cima / por baixo / cancelar). TRANSIÇÃO vai na EMENDA
     da AGULHA (emendaNaAgulha, ◆ acende amarelo, tolerância 14 px); longe da emenda o toque só avisa — nunca aplica em take errado. Teste de
     arrastar usa take com espaço livre (encostar no vizinho agora não move) (auto: teste_video_arrastar.py, teste_motion_ferramentas.py).
180. Todo <video>/<audio> criado só para LER (duração, miniatura) é SOLTO no fim — pause + removeAttribute("src") + load() — inclusive no erro e no
     prazo esgotado. O editor abria 2 por arquivo e nunca soltava: 36 takes = 74 players abertos, o limite do navegador; dali em diante tudo "não
     abria" e o aviso culpava HEVC (dono, 22/11: 26 takes da mesma câmera). Linha do tempo só mantém o <video> dos clipes perto da agulha (−3 s…+1 s;
     solta além de 8 s). "Não abre" só depois de 2 tentativas (15 s e 25 s, 4K pesado) e o motivo vem do ARQUIVO (hvc1/hev1 no começo/fim = HEVC).
     Arquivo grande fora do iPhone não é copiado para a memória (o File serve); IndexedDB sem espaço = fica só na sessão, sem quebrar. Capa e
     duração guardadas com a mídia (reabrir não abre 37 vídeos 4K de novo). Mesmo conserto em telas.js, album.js e bw-criacoes.js.
     Teste: contar os players vivos (gancho no setter de src) depois de importar 36 takes = 0 (docs/testes/teste_video_takes.py). Input dentro de
     flex precisa de min-width:0 (controle.html estourava 132 px no celular).
181. AVISO QUE OCUPA LUGAR NA PÁGINA empurra/tampa a linha do tempo: aviso de editor é FLUTUANTE (position:fixed, pointer-events:none) e SOME
     SOZINHO em todo aparelho (só o "⏳ andamento" fica até o próximo aviso). PRÉVIA LEVE (preview scaling): o canvas da prévia é desenhado em
     ≤ 1280 px no lado maior enquanto se edita; EXPORTAR e SALVAR QUADRO chamam tamanhoReal(true) antes e (false) depois. Quem precisa do tamanho
     do PROJETO usa tamReal(), nunca cv.width (o teste do telão 1450×2000 pegou isso) (auto: teste_video.py, teste_video_midia.py).
182. PROXY e EXPORTAR (assets/bw-proxy.js + video-editor.js): o proxy é feito NO APARELHO (requestVideoFrameCallback → VideoEncoder H.264 → MP4 pelo
     mesmo mux do reels-celular; som AAC, e Opus quando o navegador não tem AAC) e mora no IndexedDB (bw_video v2 "proxies") ou na pasta de cache
     escolhida no ⚙ (File System Access). Editar usa o proxy; EXPORTAR usa SEMPRE o original (usarOriginais) no tamanho do preset (SAIDA) e volta
     para o proxy no fim. Preset de rede social = resolução + fps + Mbps + AAC conferidos na página oficial do dia (YouTube 4K 45 Mbps, Full HD 12,
     Instagram 1080 a 10). Biblioteca de terceiros que só um botão usa (JSZip da sequência de imagens) vem de CÓPIA LOCAL e só quando o botão é
     tocado — CDN no <script> da página fez o teste "nada saiu para a internet" falhar. Atributo novo na janela: procurar antes (data-aba já era
     das abas da mídia → data-exaba). Teste confere o tamanho pela conta do projeto (tamReal), não por um número fixo (o "16:9" daqui é 1280×720).
188. SOM DE TAKE DE CÂMERA (dono: "o proxy avisou que não teria áudio"): nunca decodeAudioData no ARQUIVO INTEIRO de vídeo — take de 1–2,5 GB
     estoura a memória ou é pulado. bw-proxy.js lê o ÍNDICE do MP4/MOV (moov → stsd/stsz/stsc/stco|co64 + elst) e só os pedaços de SOM por blob.slice:
     PCM de câmera (Sony XAVC = "twos" 16 bits big-endian; "sowt", "in24/in32" com caixa enda, "fl32", "ipcm" com pcmC, QuickTime v0 com stsz=1 por
     QUADRO) vira número direto; AAC vai pelo AudioDecoder com o ASC do esds; elst manda pular o aquecimento do AAC (~1024 amostras = 21 ms). Leitura
     em blocos que só juntam pedaços a < 64 KB um do outro (ffmpeg intercala som a cada quadro: com 4 MB de folga lia o arquivo todo). O aviso diz o
     MOTIVO (formato, sem índice, sem faixa). Prova: take REAL do dono (CASSIO7460.MP4, 200 MB) → leu 1 MB, amostras iguais às do ffmpeg, proxy com som
     no mesmo volume (−30,6 dB) (auto: docs/testes/teste_proxy_som.py com Google Chrome).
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
197. iPhone decide a rolagem nativa no PRIMEIRO touchmove: rolagem própria (faixaFirme) faz preventDefault desde o começo do gesto e, na vertical, rola
     por JS (opção `vertical`) — senão a tela inteira "quica" e o preventDefault depois já não vale (cancelable false). Página-app trava o resto
     (touchmove fora das folhas + gesturestart) para não ampliar com dois dedos. Segurar e arrastar take: touchmove com preventDefault enquanto pego,
     senão subir/descer vira rolagem e o navegador cancela o arraste (pointercancel).
198. Take levado ACIMA ou ABAIXO das camadas da família (vídeo/foto, texto, som) = camada nova ao SOLTAR (vertNova/camadaNova); "abaixo de tudo" renumera
     a família e P.alt. Arraste só vertical também conta como mover. Área que arrasta o tempo (#veRolo) ocupa a altura toda da linha do tempo.
199. Ação que precisa de "um take" (texto atrás da pessoa) usa takeAlvo(): escolhido → último escolhido → o da agulha → o primeiro — no celular abrir um submenu
     larga a seleção. Cópia do arquivo na memória no iPhone só até 300 MB e com try/catch (antes falhava calado como "não é vídeo").
200. MÁSCARA POR SELEÇÃO (c.selm {forma ret|elipse|livre, pts em fração do take, modo frente|so|esconder, borda, inv}): desenhada na prévia; "frente" redesenha a área
     por cima dos textos; borda suave por reduzir/ampliar (vale no iPhone). Teste confere o PIXEL (docs/testes/teste_video_selecao.py). Nome de função
     novo: procurar antes (uma `var visual` local escondia a função visual() e derrubou o editor).
201. RASTREIO (assets/bw-rastreio.js; dono: "fogo seguindo a mão; automático com modelos"): MÃO = MediaPipe Hand Landmarker, CORPO = Pose Landmarker lite (CPU,
     modo VIDEO com carimbo sempre crescente), PONTO ESCOLHIDO = correlação normalizada em cinza com busca em volta e modelo que se atualiza devagar (para frente
     e para trás do quadro escolhido). Quadro perdido = reta entre vizinhos; suavização na hora de desenhar. c.rastro guarda o caminho em FRAÇÃO da imagem do
     take seguido; o item = ponto + c.x/c.y (arrastar ajusta o deslocamento); comRastro() embrulha o clipe com Object.create (desenharMidia, desenharTexto,
     elemento). Teste com vídeo sintético (quadradinho andando) + detector FALSO para a mão e o rastreador DE VERDADE no ponto escolhido
     (docs/testes/teste_video_rastreio.py); o modelo real só no aparelho (aqui não baixa). ELEMENTOS ANIMADOS (tipo "elemento": fogo, faíscas, brilho,
     fumaça, corações, raio, bolhas, estrelas) = desenho próprio, cada quadro só de t; grupos de take com c.mid não aparecem para eles.
203. iPhone: SELETOR DE ARQUIVOS só abre com o dedo DIRETO num <input type=file> (ou no <label> dele) — click() por código a partir de outro botão "não abre nada"
     (dono, 23/11, app instalado). Botão de importar = <label for> com o input transparente POR CIMA, do tamanho do botão (video.html .ve-imp); o teste confere com
     elementFromPoint que o toque cai no INPUT e abre o seletor com toque de verdade (docs/testes/teste_video_laco.py). Atalho que levava ao seletor por código
     (Importar som) abre a folha com o botão em vez de clicar por ele.
204. SELEÇÃO DE VÁRIOS (editor de vídeo, PC): arrastar a partir do VAZIO da linha do tempo = LAÇO (GRUPO de ids; SEL segue sendo o take dos AJUSTES); Ctrl/Shift +
     clique põe/tira; Ctrl+A todos; arrastar um do grupo move todos (trava no zero pelo mais à esquerda); Delete, Ctrl+C/V e duplicar valem para o grupo; clique simples
     no vazio solta. Toda função que redesenha os takes repõe a classe .multi. AVISO de editor = pílula pequena e neutra no alto (2 linhas no máximo, pontinho verde/
     vermelho), nunca caixa colorida grande.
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
209. PACOTE COMPRADO PELA PESSOA (dono, 23/11: "o pacote é meu, consegue pelo menos utilizar?"): entra pela aba ★ MINHA PASTA do editor de vídeo —
     showDirectoryPicker em modo "read", o atalho fica no IndexedDB do aparelho (cfg minhaPasta) e o navegador pede de novo a autorização a cada
     abertura (botão 🔓 ABRIR). Só lê, nunca copia para a plataforma nem envia (regra 178 continua: nada de terceiros na biblioteca de todos).
     Leve: lista só a pasta aberta (240 por vez), miniatura só da imagem que aparece (IntersectionObserver, ≤ 300 guardadas), vídeo sem prévia,
     arquivo de outro programa (.mogrt/.prproj/.aep/.cube) só contado. Fonte da pasta vira FontFace e fica guardada no aparelho (cfg fontes).
     Biblioteca da casa = só criação própria ou CC0; Pixabay NÃO (proíbe distribuir "standalone"). Teste com pasta de verdade do navegador (OPFS
     navigator.storage.getDirectory) no lugar do seletor (docs/testes/teste_video_pasta.py). Som sintetizado novo: medir o PICO de cada um (nenhum
     mudo, nenhum ≥ 1,0) antes de publicar.
210. PARADO = QUALIDADE TOTAL (dono: "vi na Adobe"): ~0,5 s depois de parar, a prévia vai para o tamanho real (celular: até Full HD) e o take da agulha é
     lido do ORIGINAL por um player à parte (NIT.els, solto ao sair — regra 180); play, arraste da agulha, barra de ajuste ou toque na prévia voltam na hora
     para prévia leve + proxy. Teste com proxy FALSO de outra cor (docs/testes/teste_video_nitido.py). Variável usada dentro do desenhar() é declarada no
     TOPO do arquivo (var lá embaixo ainda é undefined no 1º desenho).
211. COR AVANÇADA (assets/bw-cor-nos.js): c.nos = {nos, lig}; a imagem segue as ligações de "in" até "out" (uma entrada e uma saída por nó; nó fora do
     fluxo ou fluxo aberto NÃO entra). Um passe de WebGL por nó, textura de 16 bits quando a placa deixa (senão 8); sem WebGL a cor avançada não é
     aplicada e a tela avisa. Ordem no take: chroma → NÓS → cor simples → efeitos. LOG = fórmula publicada de cada fabricante + mapa de tons; a COR da gama
     é aproximada e a tela diz isso (cor exata = LUT oficial da marca). LUT .cube: só 3D, faixa N·N × N, fica no IndexedDB bw_luts do aparelho (regra 178:
     LUT comprada/da marca nunca vai para a biblioteca de todos). CRIAR LUT = passar a tabela neutra pelos mesmos nós (sem a nitidez) e ler de volta —
     readPixels vem de baixo para cima. Conta-gotas do branco lê a imagem ANTES do nó de balanço (op.ate). Teste confere a CONTA no pixel por nó
     (docs/testes/teste_cor_nos.py). Tecla Esc de tela cheia não rouba o Esc do menu aberto (.bwf-menu).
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
223. INTEGRAR NO EDITOR DE VÍDEO (dono, 24/11: "integrar tudo… leve, render rápido"): o que vem de outra ferramenta entra como DESENHO EM CANVAS no mesmo
     passo do quadro (tipo "elemento" + prefixo em `el`; transição = chave em TRANS) — nunca HTML/foreignObject por quadro. Motions do Reels refeitos em
     assets/ve-motions.js (um item em M = um motion; vigia: sem rede/conta). Número digitado: "1.500" (grupos de 3 após o ponto) é milhar mesmo sem vírgula —
     "1.500" virava "2" (a regra 174 só valia com vírgula). Teste mede o tempo por quadro e confere que todo motion desenha (teste_video_motions.py).
224. PRÉVIAS VIVAS (editor de vídeo, dono 24/11: "telas verdes rodando o efeito… em todas… mais realista e moderno"): cada cartão (biblioteca e
     ajustes) é um canvas desenhado pelo MESMO código do vídeo — vvMini troca cv/cx (e os buffers EF/EF2/TLB, senão o quadro principal realoca
     a cada frame) por um instante. Um laço só, só o que está na tela (IntersectionObserver), 24 q/s, 8 tocando, 0 exportando/aba escondida, parado
     com "reduzir movimento". Fotos de AMOSTRA da IA da plataforma (pessoas inventadas) em trends/amostras/<nome>-v1.webp (só leitura, crossOrigin);
     sem internet, desenhos de reserva. Prévia "estática" (texto parado) precisa mexer algo honesto (fundo andando), senão o teste "anima?" falha.
     Spec = data-vivo="tipo:chave"; tipo novo = um ramo em vvPintar (auto: teste_video_vivo.py).
225. Tocar num item JÁ APLICADO abre o que se faz com ELE (ver, tempo, trocar, usar em todas, excluir) — nunca a lista de escolher de novo; a lista
     é só para quando ainda não há nada (emenda ◇). ⟲ REMOVER ATRIBUTOS existe no editor de fotos E no de vídeo (botão direito do take).
228. PAINEL QUE NÃO ROLA NÃO PODE PRENDER O DEDO (dono, 24/11: "no álbum 3D difícil rolar para cima, só pelas laterais" + "difícil subir e descer pelo
     meio da tela no editor de vídeo"): no celular (telaFixa → .bwf-cel) os painéis viram parte da página, mas ficavam com overflow:auto + overscroll
     contain — mesmo SEM nada para rolar por dentro, o Chrome entregava o gesto ao painel e a página não andava (só pelas beiradas). Regra comum no
     bw-ferramentas.js: .bwf-cel .bwf-painel{overflow:visible; max-height:none; overscroll-behavior:auto} (Álbum, Telas, Motion, 3D, Criador). Rolagem
     vertical feita pelo JS (faixaFirme com o.vertical) precisa de EMBALO ao soltar, senão "trava"; a coluna dos nomes das camadas (#veRot) também rola.
     Teste com toque CDP para BAIXO e para CIMA (só para baixo passava): docs/testes/teste_rolagem_paineis.py e teste_video_rolagem.py.
231. DECUPAGEM COM IA (editor de vídeo; dono 25/11: "Gemini fazendo a decupagem"): a ÚNICA saída do editor para a internet é assets/bw-decupar.js →
     Edge Function bw-ia-video (Gemini, chave GEMINI_API_KEY só no Supabase, store:false, conta no bw_ia_contar 200/dia), e só depois do confirm()
     que diz para onde vai (vigia). Vai uma CÓPIA LEVE feita pelo BWProxy.fazer com op.qps=2 / op.kbps / op.somKbps (360p, ~12 KB/s; take longo
     baixa a imagem para caber em ~16 MB; > 40 min recusa) — o arquivo original nunca sai. Resultado no aparelho (ui_ve_decup por id da mídia);
     trecho vira clipe JÁ APARADO (corte = início). A API do Google muda: a função tenta uma LISTA de modelos e dois endereços (interactions →
     generateContent) e lê o texto da resposta nos dois formatos; ajudantes testados no Node 22 rodando o próprio .ts (--experimental-strip-types,
     sem tirar tipos na mão). Nota 0 da IA é nota 1, não "sem nota" (o teste pegou `+x || 3`). Variável que a biblioteca lê vai no TOPO (regra 210).
232. CHAVE DE IA DA PRÓPRIA PESSOA (decisão do dono, 25/11: "pode usar o modelo com limites sem conectar ou usar com conexão"; chave "só no aparelho"):
     IA com limite (imagens bw-ia-imagem, decupagem bw-ia-video) funciona sem configurar nada; conectar é OPCIONAL (assets/minhas-ias.js, painel
     `<div data-mia="cf|gemini">` em Configurações e nos tutoriais). A chave fica SÓ em localStorage ui_minhas_ias com o `dono` (outra conta no mesmo
     aparelho não usa), nunca na conta/Storage/código; vai no CABEÇALHO do pedido e a função usa, não grava, não registra e pula o limite. Conectada,
     a pessoa escolhe USAR MINHA CONTA / USAR A DA PLATAFORMA (`usar`). A tela nunca mostra a chave de volta (só os 4 últimos). Tio Cláudio/textos ficam
     de fora (decisão do dono). Publicar função pelo painel: clicar no "Deploy updates" do diálogo achado por find (por coordenada errou e nada subiu)
     e conferir o SHA-256 depois de recarregar (auto: vigia 7.8m, docs/testes/teste_tutoriais.py).
236. TUTORIAL MOSTRA O EFEITO REAL (dono, 25/11: "o exemplo fala de mudar cabelo e a imagem não tem relação"): todo passo que pede um resultado
     mostra ESSE resultado na tela — o texto do exemplo, a mídia e a resposta da IA simulada têm de bater. Foto de exemplo com pessoa INVENTADA e
     resposta REAL da IA da plataforma para o pedido do exemplo (docs/tutoriais/exemplos/, gerada uma vez na conta ADM); resposta simulada descreve
     o que a mídia mostra de verdade (decupagem por take, pela duração); o último quadro do passo mostra o efeito (cartão do assistente, versão nova,
     clipe na linha do tempo com a agulha no começo). Ping das funções responde "pronto" na captura (senão aparece "IA sendo ativada"). Revisar a
     folha de contato com o ÚLTIMO quadro de cada passo antes de publicar.
246. TAKE DO IPHONE QUE NÃO ABRE (HEVC, HDR/Dolby Vision, espacial, câmera lenta, ProRes): assets/bw-video-iphone.js (BWVideoIphone) lê o índice do MOV
     (stsd/stts/ctts/stss/stsz/stsc/stco, giro pela matriz do tkhd, HDR pelo colr — no MOV o tipo é "nclc", não só "nclx") e converte para MP4 H.264:
     NO APARELHO (VideoDecoder com o hvcC → canvas girado → VideoEncoder; som pelo BWProxy._lerSom/_somAac) quando o aparelho decodifica, senão no APP BW
     (ações videoConv* em DO_SITE → motor/converter-video.mjs: FFmpeg com NVENC testado de verdade antes de usar, senão libx264; HLG/PQ → BT.709 por
     zscale+tonemap; o FFmpeg já gira o vertical; temporário em tmp/bw-conversao apagado no fim; id só hex). O arquivo convertido fica guardado NO LUGAR
     (reabrir não converte). Ferramenta nova que importa vídeo = carregar bw-proxy.js + bw-video-iphone.js e chamar converterSePreciso. Teste do giro =
     comparar com o quadro do FFmpeg (o quadradinho verde no mesmo canto), nos DOIS sentidos (±90). Chrome de teste abre HEVC no <video> mas não no
     WebCodecs: para testar o caminho "não abre", init script que faz o <video> falhar com blob video/quicktime (auto: teste_video_iphone.py, motor/teste-converter.mjs).
247. PLAY DO EDITOR = o take que está tocando é o RELÓGIO (MEST): o tempo segue o vídeo, suavemente, e o vídeo só é puxado (seek) se se afastar
     mais de 1,5 s — puxar o vídeo para o relógio a cada pequena diferença era o engasgo. O próximo take é PREPARADO 2 s antes da emenda (fica no
     ponto do corte; no iPhone, play mudo + pausa para carregar o quadro) e, quando entra, só dá play (sem pular de novo). Arquivo que acaba um
     tiquinho antes do take segura o último quadro (antes reiniciava o take). No celular o play desenha a ~30 q/s numa prévia de até 960 px, as
     prévias vivas da biblioteca, as miniaturas e o proxy automático PARAM enquanto toca. IMPORTAR: o take entra pela duração/tamanho (metadados) e a
     miniatura vem depois numa fila (__veCapas); no iPhone o arquivo vai direto para o IndexedDB (sem ler 300 MB para a memória) e a meta fica em
     cfg "meta:<id>". O "Preparando…" do iPhone é o seletor de fotos convertendo (Formato: Automático) — a página não controla: dica "Opções →
     Formato: Atual" (#veDicaIos). Medir com CPU 4× mais lenta e contar os seek feitos DURANTE o play (docs/testes/teste_video_play.py).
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
256. CARROSSEL CONTÍNUO (FOTO COLAGEM, dono 28/11: "carrossel para Instagram, fotos contínuas e vídeos, áudio com músicas sem direitos autorais"): formatos
     car45/car11 + P.slides (2–10; > 10 estoura o canvas do iPhone). Grade que depende de N tem `gera(n)` e só se lê por layDe(p) (o vigia não pega:
     `LAY[...].cels` de uma grade gerada é [] e a colagem "fica vazia"). Saída por slide com render({janela}); animação por slide; música contínua
     entre os vídeos (início k·d). Vídeo num lugar: dimensões por videoWidth e seeked antes de cada quadro. TRILHAS DA CASA = assets/bw-trilhas.js,
     compostas no aparelho (vigia 7.8t: sem rede nem arquivo de música de fora); nunca pôr música de terceiros na biblioteca de todos (regra 178).
     Revisar a FOLHA de todos os modelos (títulos encostavam nas fotos da emenda) (auto: docs/testes/teste_colagem_carrossel.py).
271. INDICADORES DA EMPRESA (indicadores.html + assets/indicadores.js; dono, 29/11: "ponto de equilíbrio, lucro, custo fixo e variável… cruzar serviços,
     margens e importância… deixar claro no que apostar ou melhorar… marketing e cursos como investimento"): só LÊ o que já existe (nenhuma chave nova);
     as contas ficam em calcular(dados, período, hoje), PURA e testada contra conta feita à mão. Evento = serviço vendido (faturamento = contratado, ou o
     recebido se não houver); custo variável = gastos do evento + cachê ainda não pago; custo fixo = neg_fixos (anual ÷ 12) × meses + saídas manuais do fluxo;
     espelhos (receita_/gasto_/cache_/ev_) nunca contam duas vezes; marketing e conhecimento saem das saídas pela palavra da descrição (RE_MKT/RE_SABER).
     Importância = curva ABC; a MESMA régua (A) decide o veredito e a divisória da matriz (o gráfico e a tabela não podem discordar — achado na folha).
     Sem eventos = EXEMPLO só na tela. Texto de recomendação diz o número e a ação ("subir uns 21% ≈ R$ 6.675") (auto: docs/testes/teste_indicadores.py).
273. ESPELHO VELHO NO FLUXO (29/11, conferência com os dados do dono): COOP MIX e Bernoulli estavam com 3.600 e 2.500 no EVENTO, mas o espelho
     receita_ do fluxo continuava com 36.000 e 12.000 (valor digitado errado e corrigido depois no EDITAR do evento, que salvava sem refazer o espelho)
     → o Painel PJ mostrava R$ 75.100 em vez de R$ 29.150. Agora: salvarEventos sempre refaz o espelho, LANÇAMENTOS refaz ao abrir e o Painel usa o
     recebido do EVENTO para as linhas receita_. Quem soma receita de evento lê o EVENTO, nunca a cópia no fluxo. INDICADORES: saída manual de
     combustível/alimentação/hospedagem/frete/imposto é custo VARIÁVEL (RE_VAR); cachê de evento excluído continua custo; evento realizado sem
     valor contratado vira aviso e serviço "SEM VALOR" (não "prejuízo").
275. TODA TELA QUE SOMA abre SOZINHA com os mesmos números: Minha empresa, Painel PJ e a agenda só viam recebido/gastos/cachês de evento DEPOIS de
     alguém abrir os LANÇAMENTOS (que gravam as cópias receita_/gasto_/cache_ no fluxo). Agora as três montam as cópias na hora pela ORIGEM com
     window.__bwFluxoPJ (modos.js, mesma regra de ids do espelharEventos) e ignoram cópia sem origem. Teste = abrir CADA tela com localStorage limpo
     + os dados semeados, nunca uma depois da outra (docs/testes/teste_conferencia_pj.py: conta feita à mão de TODOS os tipos de lançamento PJ).
     Sobras de parseFloat em valor gravado (o recebido "6.000" virava R$ 6,00 na lista; cachê "500" somado como texto no PDF/equipe; valor digitado na
     agenda) → __bwNum/num (regra 269). INDICADORES: custo fixo do período = linhas fixo_ que de fato venceram no período (antes "fixo × meses" contava
     6 aluguéis para um fixo criado no mês); o cartão do lucro diz o resultado NO CAIXA e de onde vem a diferença (a receber, cachês a pagar).
     INVESTIMENTOS (dono: "4 cotas e aparece um valor menor"): com quantidade, o padrão é POR UNIDADE (Milhas e Moedas continuam Total); lançamento grava
     modo + vu; coluna Preço médio; lançamento antigo sem modo e com quantidade > 1 → aviso com DOIS botões (por unidade / é o total) — nada muda sem o toque.
285. PLAY COM VÁRIOS TAKES no celular: (a) o "preparar o próximo take" (play mudo + pausa no iPhone) termina DEPOIS, porque a promessa do play() do iPhone chega
     tarde — se o take já entrou na tela (o.ativo), o fim do preparo NÃO pausa nem volta ao corte (era o "áudio para e volta" de cada emenda); (b) logo depois
     do play o iPhone segura o currentTime parado: enquanto o take não ANDA de verdade (o.vivo), o relógio espera e ninguém puxa o take nem o faz mestre;
     (c) a agulha do play nunca anda para trás (corrigir o relógio só segurando, nunca voltando). ARRASTAR: vídeo procurando quadro não tem imagem —
     mostra o quadro guardado mais perto (MAPA DE QUADROS: 256 px a cada 0,2 s do arquivo, até 140, preenchido em volta da agulha com o editor parado
     por UM vídeo à parte que é solto depois) e, sem ele, o último quadro bom (BKP); Safari usa fastSeek ao arrastar. Teste: docs/testes/teste_video_emendas.py
     simula o celular no Chrome (play() lento, currentTime parado 0,7 s, procura de quadro 160 ms sem imagem) e mede agulha para trás, take puxado,
     tela preta e quadro certo logo no pulo — confere que o teste FALHA sem o conserto antes de confiar nele.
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
297. CONTROLE PELO CELULAR (dono, 01/12 19:44: "pensado no celular deitado e a imitação exata dos controles do dispositivo principal, só que sem a tela"):
     controle.html = topo fino (desfazer, refazer, tempo, ▶), ícones de corte AO LADO, linha do tempo no meio e a FAIXA DE FERRAMENTAS do editor embaixo
     (mesmos ícones e nomes do ve-app.js; muda com o take escolhido; grupos vêm do próprio painel do editor pelo "aj"); deitado, os ajustes abrem AO LADO e a
     linha do tempo continua à vista. Ferramenta nova na faixa do editor = pôr também em GRP/ORD do controle.html. Botões do editor por nome: cmd "bt" → __video.botao
     (lista fechada: marcaE, marcaS, duplicar).
298. MOTOR FORA DA TELA (01/12, dono: "analise um software e aprenda como ele faz para não travar" — estudo do Filmora em docs/ESTUDO-FILMORA-2026-12-01.md;
     nada do programa copiado, só o jeito): assets/ve-motor-worker.js lê o índice do MP4/MOV (quadros-chave, ordem de apresentação, giro), decodifica
     pela placa (WebCodecs VideoDecoder) num WORKER e manda quadros prontos (ImageBitmap no tamanho da prévia); assets/ve-motor.js guarda a FILA com
     orçamento de memória (26 M px no celular, 70 M no PC; os mais longe da agulha saem primeiro) — o pedido mais novo sempre ganha. No editor
     (motorDe/fonteDe): PARADO e ARRASTANDO a imagem vem do motor (o <video> só é posto no ponto quando o arraste acaba, sem fila de pulos);
     na EMENDA o 1º quadro do próximo take já está pronto; no RENDER cada quadro é o exato do motor (MOTFALTA → VEMotor.exato → desenha de novo),
     sem play e sem procurar no <video>. Onde o motor não abre (codec que o aparelho não decodifica, sem WebCodecs) vale o caminho de antes
     (?motor=0 ou ui_ve_motor=0 desliga). Armadilhas: depois de flush() o decodificador exige quadro-chave → só dar flush no fim do arquivo; a placa
     segura os últimos quadros → vigiar e dar mais alguns; "quadro certo" = ts ≤ t < início do próximo (o Worker manda o `ate`), nunca "o mais perto".
     Teste com vídeo em que cada quadro leva o NÚMERO em faixas claras/escuras (cor muda com a compressão): docs/testes/teste_motor.py e
     teste_video_motor.py (Google Chrome). FALTA (etapa B): tocar pelo motor com o som no WebAudio, miniaturas/forma de onda/proxy em fila no Worker.
299. IMPORTAR POR REFERÊNCIA (01/12, teste real no app BW com 4 takes Sony 4K: 1,69 GB foram COPIADOS para dentro do navegador): no PC (Chrome, Edge,
     app BW) o vídeo fica ONDE ESTÁ no HD — o editor guarda só o atalho (FileSystemFileHandle no registro "midias": {ref, bytes}, sem blob) e lê de lá
     (showOpenFilePicker no ＋ IMPORTAR; arrastar = getAsFileSystemHandle chamado DENTRO do evento drop). Foto e áudio < 80 MB continuam copiados.
     Reabrir: queryPermission → requestPermission; sem acesso ou arquivo não achado = mídia de reserva (falta:true, Blob vazio — o CLIPE NUNCA sai do
     projeto), botão 🔓 LIBERAR na biblioteca (pede e recarrega) e exportar barrado. iPhone/Android: como antes. Proxy e convertido continuam guardados
     no aparelho. O backup no aparelho NÃO leva vídeo por referência (o arquivo está no HD). ui_ve_ref = "0" desliga. Teste com arquivo do OPFS e
     window.__veRefTeste = 1 (com navigator.webdriver o modo fica desligado para os testes que usam o seletor): docs/testes/teste_video_ref.py.
300. RENDER NA VELOCIDADE DO FILME (02/12, teste real no app BW com 12 takes Sony 4K 60p, saída Full HD 30p de 40,7 s: 2 min 15 s → 48 s): (a) o motor só
     CONVERTE o quadro que a saída usa — o pedido leva a GRADE (passo = velocidade ÷ fps da saída, origem = o tempo pedido) e o Worker descarta os outros
     depois de decodificar (60p → 30p = metade das conversões); o quadro entregue vale até o próximo quadro da grade (`ate`), senão a fila "tem buraco";
     (b) quadro achado = já pede os 24 seguintes (a decodificação anda enquanto o quadro é gravado) — antes pedia 6 e parava a cada 0,1 s;
     (c) codificador pede a placa primeiro (hardwareAcceleration prefer-hardware, com volta para o padrão); (d) com o motor aberto NÃO existe "player de
     apoio" (mapa de quadros): ele dava procuras de 1,7–2,9 s. Medir sempre no app BW de verdade com o 🩺 — o teste daqui não tem placa.
301. AVCHD (filmadora; 02/12): o take partido em pedaços de ~2 GB é o MESMO fluxo de bytes cortado. A playlist (BDMV/PLAYLIST/*.MPL) diz quem continua
     quem pela condição de ligação (6 = continuação); sem ela, o relógio do vídeo (1º quadro de um arquivo logo depois do último do anterior; os
     primeiros quadros vêm fora de ordem por causa dos quadros B → usar o MENOR relógio dos primeiros). assets/bw-avchd.js junta sem recodificar
     (MPEG-TS → MP4, H.264 igual bit a bit; PCM → AAC/Opus) e grava em fluxo (mdat de 64 bits, índice no fim) — nunca montar 30 GB na memória.
     Prova = md5 quadro a quadro contra o original (docs/testes/teste_avchd.py, Google Chrome). Abrir outra VERSÃO de um programa do dono
     (Premiere 2027 em vez do 2026 aberto) dispara migração de perfil: conferir qual está aberta antes de pedir para abrir.
302. AVCHD NO LUGAR (02/12, dono: "faça igual" ao Premiere): os pedaços .MTS NÃO são copiados nem juntados — assets/bw-avchd.js lê o MPEG-TS direto do
     cartão/HD e entrega ao <video> por MediaSource (vídeo H.264 como está; som PCM → FLAC sem compressão), com endereço próprio "bwavchd:<id>"
     (gancho no src). Sem índice no arquivo: o pulo é por estimativa de bytes + correção pelo relógio, guardando os quadros-chave achados. A mídia
     guarda só os atalhos ({refs, avchd:1}); JUNTAR EM UM TAKE continua como opção (ui_ve_avchd = "juntar"). Quem lê o ARQUIVO (motor, proxy, decupagem,
     análise) pula a mídia avchd — exportar um take AVCHD ainda vai pelo <video> (caminho lento). Prova = quadro exato contra o ffmpeg + play com som
     (docs/testes/teste_avchd.py). No PC do dono: 16 pedaços (33,9 GB) abertos em ~20 s.
303. RENDER SE MEDE POR ETAPA, NUNCA NO PALPITE (02/12): o 🩺 anota quanto tempo foi em som, esperando quadro, desenhando, codificando, fila do
     codificador e fechando, mais o que o motor fez (decodificou, pulou, entregou, recomeçou e por quê). Cada conserto do dia veio de uma linha
     dessas: decodificador recomeçando por arredondamento da grade (folga de 2% do passo), quadro "em trânsito" pedido de novo, fim do arquivo,
     quadro decodificado além do pedido jogado fora, e 59,94 → 30 (motor e página discordando do quadro: o tempo vai ENCOSTADO no ponto da grade).
     Teste local não mede velocidade (aqui não há placa nem AAC): o número vale só no app do dono.
304. RENDER EXCLUSIVO (dono, 02/12: "que não haja nada rodando junto"): durante o render a fila de proxy pausa, os motores da prévia e o player de
     qualidade total fecham, a tela não dorme (wake lock) e o motor trabalha em LOTE (sem pressa de latência, 24 quadros à frente, pula quadro que a
     saída não usa e que ninguém referencia). No PC, DOIS codificadores se revezam por grupo de quadros (só se os dois derem o mesmo cabeçalho).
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
317. SOM SECO NA EMENDA (dono, Android, 03/12: "som de microfone desligando ao passar de um take para o outro"): cortar o som de um take de uma vez dá estalo.
     No play o volume do take anda em rampa curta (ganhoSuave: setTargetAtTime 12 ms; entra do zero e desce nos últimos 60 ms, menos quando o pedaço
     seguinte é a continuação do mesmo arquivo); no arquivo exportado (somOffline) cada pedaço de som leva 6 ms de subida e de descida. Quem usa rampa e
     depois escreve .value cancela a rampa antes (cancelScheduledValues).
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
342. LEGENDA = CLIPE DE TEXTO COM PALAVRAS (05/12): legenda automática do editor de vídeo é um clipe de texto com c.leg (palavras com tempo desde o começo do clipe),
     não um tipo novo — herda arrastar, aparar, camadas, dividir, desfazer e render. Tudo que corta/move um clipe de texto precisa levar as palavras junto
     (dividirEm reparte pelo MEIO de cada palavra; aparar à esquerda desloca). Saída para a IA só pelo assets/bw-legendas.js → bw-ia, só o SOM, depois do confirm() (vigia).
     Fonte nova no canvas: pedir pelo document.fonts.load e redesenhar quando chegar; peso real da fonte em PESO (auto: teste_video_legendas.py).
343. SOM NOVO DA CASA = CONTA PURA EM JS (assets/ve-sons.js, 05/12): risadas, plateia e ambiências são geradas amostra por amostra (voz = pulso + 3 formantes; palmas =
     estalos de ruído; burburinho = sílabas sem palavra ouvidas de longe), sem WebAudio — por isso dá para medir no Node (pico e RMS de cada um) antes de publicar.
     Semente pelo NOME (o mesmo som sai igual ao reabrir o projeto); som novo = uma linha em LISTA + uma função em F; o ve-sons.js vem ANTES do video-editor.js.
     Botão posto numa barra flex com nowrap ENCOLHE e quebra o texto (a barra da linha do tempo foi a 256 px): fileira própria com flex:0 0 auto e white-space:nowrap.
     Folha do app aberta por um nome novo ("aba:elem") precisa responder "midia" no VEApp.aberta(), senão não fecha depois de pôr o item.
345. ESCOLHER ANTES DE PÔR (dono, 06/12): item de biblioteca que tem prévia (som) separa as ações — 🔊/toque no cartão = OUVIR (não mexe na linha do tempo),
     ＋ = PÔR; arrastar continua pondo. A prévia para ao dar play, ao pôr o item e ao tocar em outro; o arquivo da prévia fica guardado e o ＋ não refaz.
     Teste que clicava no cartão para pôr passa a clicar no ＋ (data-somadd).
347. ABAIXAR NA FALA (c.duck = {pct, s, tr}): as regiões NÃO são gravadas — são calculadas pelo volume (RMS de 10 ms que a forma de onda já mede) dos
     outros takes com som, com cache por chave (posição/corte/volume dos takes); mexeu nos takes, refaz sozinho. A MESMA função (duckG) vale no play e no
     arquivo (curva de ganho no OfflineAudioContext). Teste mede o ARQUIVO por faixa de frequência — filtro frouxo deixava a "fala" de 1 kHz vazar na medida.
348. VOLUME PADRÃO NO EXPORT: medir pela norma BS.1770 (filtros K + portas −70/−10) e conferir com o caso conhecido (seno 1 kHz estéreo 0,1 = −20 LUFS);
     ganho limitado a +10 dB, som abaixo de −50 LUFS não é mexido; limitador por blocos de 10 ms usando o MENOR ganho entre o bloco e os vizinhos (pico ≤ −1 dBFS).
     Nos testes automáticos a normalização fica desligada (navigator.webdriver) salvo window.__veNormTeste, para as medidas antigas valerem.
349. MEUS PADRÕES (regra do dono, 08/12: "sempre que haja algo automático, ele respeita as configurações do usuário desta aba" + "ao iniciar um projeto,
     pergunta se quer o padrão do usuário ou começar do zero"): padrões do APARELHO em ui_ve_padroes (PAD; fábrica = PAD0). Todo automático lê pad() —
     nunca um número fixo: fonte/cor do texto novo, tempo da foto, volume da música ao entrar e na fala, alvo do NORMALIZAR, LUFS do export, cor/LUT do take
     novo, formato de exportação, formato do projeto. Projeto começado DO ZERO tem P.padrao = 0 (pad() devolve a fábrica). Vinhetas e logo são mídias da
     biblioteca (PAD.vinIni/vinFim/logo = {mid}); no projeto viram takes com c.pad e o padAjustar() (dentro do tudo()) mantém a vinheta do fim no fim e a
     logo cobrindo só o conteúdo; ao pôr take novo a vinheta do fim sai da frente. Automático novo em qualquer ferramenta = entra na aba de padrões dela.
351. CORTE PELO TEXTO: a transcrição é guardada em tempo de MÍDIA (por mídia + faixas já ouvidas), nunca em tempo do clipe — dividir/aparar não perde nem desalinha; o corte de uma
     palavra vai do fim da anterior (ou 0,04 s antes dela) até 0,04 s depois (ou o começo da seguinte), e palavras riscadas vizinhas viram UM corte. Só o som do take vai para a IA, depois do confirm().
357. TETO DE DECODIFICADORES no motor: fechar mídia parada avisa quem usa (VEMotor.aoFechar) para o editor não achar que ela continua aberta; nunca fechar a pedida nos últimos 4 s
     nem a que está abrindo. TEMPO EM INTEIROS: começo/duração/corte arredondados a milésimos num lugar só (colarEmendas, a cada edição e ao abrir).
359. CADEIA DE SOM NUM LUGAR SÓ: somCfg(c) decide os filtros (ruído, zumbido 50/60 Hz + 2 harmônicos, sibilância, EQ de voz, realce) e vale IGUAL no play
     (filtrosSom) e no arquivo (somOffline); filtro novo de som = entra em somCfg/somExtras, nunca só num dos dois. Prova = medir o ARQUIVO por faixa (60 Hz,
     1 kHz, > 5 kHz). A sibilância é um corte FIXO em 6,5 kHz (não é de-esser dinâmico) — dizer isso. Medidor LUFS ao vivo: caso conhecido 1 kHz estéreo 0,1 = −20 LUFS.
360. MOVIMENTO (keyframes) no take: c.kf = {x|y|esc|giro|op: [{t, v}]} com t desde o começo do take; comKf(c, t) devolve o take daquele instante
     (Object.create, como o comRastro) e só o DESENHO usa; barra mexida num ajuste que já tem pontos grava ponto na agulha (o valor fixo não muda);
     DIVIDIR reparte os pontos e cria um ponto igual dos dois lados da emenda (sem pulo); copiar/remover atributos levam "kf".
361. NÓ DE COR QUE PRECISA DE VÁRIOS PASSES (ruído: fino, médio, largo) é expandido na lista de passes dentro do aplicar() (Object.create(n) com `passo`),
     não vira três nós na tela. Nível de ruído medido numa largura (w0) é reescalado pela largura de trabalho (w / w0) — prévia e render têm tamanhos diferentes.
     Nó que tem de vir ANTES da cor entra por porNo(g, tipo, p, true) (logo depois da entrada).
363. FILTRO DE RUÍDO ENTRE QUADROS (vídeo): o nó "ruido" guarda UM quadro de histórico por take (op.chave = id do take, op.tempo = tempo da mídia) e só mistura
     quando o quadro é o seguinte de verdade (0 < dt ≤ 0,25 s) — pulo da agulha, outro take ou prévia de miniatura recomeçam o histórico (senão vira fantasma).
     Onde a imagem mudou (movimento) o histórico não entra. Reverberação = resposta sintetizada no aparelho (ruído que decai), a MESMA no play e no arquivo (regra 359).
     IGUALAR protege o tom de pele (peso menor na faixa de matiz da pele). Busca da linha do tempo só escolhe e leva a agulha, nunca muda nada.
364. CONTROLE DE AJUSTES (dono, 08/12: "uma aba com todas as alterações… ajustar a intensidade de cada ajuste… grupos… desligar e ligar para comparação"): ajuste NOVO de
     imagem ou som no editor de vídeo entra na lista CTLS (chave, família v/a, campos que ele usa, tem(), zera() e, se tiver dose, esc()) — é ela que alimenta o painel,
     os grupos e os PRESETS DE AJUSTES (ui_ve_ajpresets, do aparelho; cartão data-arr="j:id" na aba Ajustes; arrastar = ajpAplicar). Desligar/dosar NUNCA muda o valor
     guardado: o desenho e o som leem comCtl(c) (Object.create, cache por WeakMap); os painéis leem o take de verdade. Som: a dose entra em somCfg (contínuo), a mesma
     conta do play e do arquivo. Teste confere o PIXEL (desligado = original; 50% = meio) (auto: teste_video_controle_ajustes.py).
365. SOM QUE PRECISA "OUVIR" O SINAL (sibilância dinâmica, eco da sala) = AudioWorklet (assets/bw-som-worklet.js), carregado no AudioContext do play e no
     OfflineAudioContext do render (wkCarregar); sem ele vale o corte fixo. A conta é amostra a amostra, sem atraso, e é testada no Node com sinais feitos na hora
     (docs/testes/teste_som_worklet.py): o "sss" cai, a voz não muda, o rabo depois da palavra cai. O worklet entra DEPOIS de tirar o zumbido (senão o ronco domina
     e o detector não vê o sss) e antes da reverberação.
368. SOM POR JANELAS (FFT) no AudioWorklet: tabelas e funções dentro de uma função (IIFE), nunca `var` solto no arquivo — avaliado em outro escopo
     ficou 25× mais lento; estado que decai recebe um piso minúsculo (denormal trava o fio de áudio); fila por blocos (copiar uma vez por salto, não por
     amostra). O atraso é FIXO e medido no teste (1024 amostras) e só existe com o ajuste ligado. Prova = conta no Node + o ARQUIVO exportado.
392. ASSISTENTE PRO × FREE (11/12/2026, dono: "o modo PRO faz tudo, o FREE é limitado — agrega valor aos assinantes"): a IA conhece TODOS os tipos e o corte é feito
     no aparelho, em normalizar(), por window.__bwPlano (layout.js, bw_plano_meu): FREE = gasto/receita/entrada/conta/tarefa/custo de evento, agenda, contas, abrir página,
     desfazer; PRO = também mexer, evento, cachê, contato no CRM, abrir JÁ fazendo, perguntas de lucro/cachês/clientes/indicadores. Pedido PRO na conta FREE vira o cartão
     "🔒 RECURSO PRO" com ASSINAR (nunca some calado). Tipo novo do PRO = entra em PRO_TIPOS + NOME_PRO. DESFAZER: foto das listas antes de cada ação (CH_DESF, 15 passos);
     o que volta ganha _ed novo para vencer a sincronia. Teste PRO e FREE com window.__bwPlano fixo por defineProperty (teste_agente_mexer.py).
399. CONTRASTE (regra do dono, 14/12/2026: "o fundo tá azul e o letreiro azul também, isso atrapalha ao ver" + "cores claras para fundo escuro e vice-versa"): todo
     texto, ícone ou número em cima de uma cor escolhe a cor da letra pela LUZ dessa cor (ve-motions tinta(): preto ou branco) — nunca a cor escrita no código;
     palavra de destaque sobre o fundo só usa a cor escolhida se tiver ≥ 4,5:1 com o fundo (3:1 ainda deixou azul sobre azul), senão vai a cor de contraste (contraste(); o modelo passa a cor
     média do fundo em D.fundo — FUNDO_COR do ve-modelos). Fundo "neon" ficou azul ESCURO (letra clara passa); título solto pede ≥ 4,5:1.
     Modelo novo com fundo próprio = docs/testes/teste_contraste_modelos.py (sem navegador) + olhar os quadros antes de mandar ao dono.
401. RELATÓRIO DO DONO DE 14/12 (editor de vídeo no PC): (a) aviso de biblioteca (arquivos não achados) conta só a mídia DO PROJETO (noProj) — projeto novo não herda aviso; (b) item que vem de
     outra página por link (motions.html → video.html?motion=ID) já entra na linha do tempo, escolhido, com os ajustes abertos, e o endereço é limpo; (c) painel de CONTROLE mostra só o que está
     APLICADO no take (força, tempo, chaves) — a BIBLIOTECA mora na aba dela (efeitos que mudam no tempo = cartões "f:" na aba Efeitos); (d) motion de TELA CHEIA recebia W/s e a escala não fazia
     nada — motion com `tela` desenha no tamanho cheio e a escala encolhe o quadro; cor de destaque e fundo (cor ou SEM FUNDO) trocáveis (BWMotionsVitrine.pintar), letra do motion (_fonte) e
     🖼 PÔR MINHA MÍDIA ATRÁS (MOALVO); (e) pessoa de exemplo das prévias = o ASSISTENTE (icons/robo-bw.webp), animado, nunca pessoa nem boneco (auto: teste_video_trava_olho.py).
402. 🔒 CADEADO do take (c.trava) e 👁 OLHO da camada (P.ocultas): trancado não move, não corta, não apaga, não muda (ajustes mostram só DESTRANCAR; menu só Destrancar/Esconder; grupo() ignora os
     trancados); camada escondida = fora(c) em TODO lugar que antes olhava c.off (desenho, som, motor, render, buracos) — condição nova de "não conta" entra em fora(), nunca num lugar só.
404. RENDER DO ITEM COMO NO PREMIERE (14/12): (a) BARRA na régua (.ve-rb: vermelho = sem render e motions leves desligado, amarelo = sem render tocando leve, verde = renderizado ou substituído); (b) o render
     fica GUARDADO NO APARELHO num banco PRÓPRIO (bw_video_render, quadros WebP; nunca subir a versão do bw_video — regra 94), lido sozinho ao reabrir, apagado quando o item muda ou sai do projeto, e fica FORA
     do backup no aparelho (refaz-se); (c) exportar só usa o render se a pessoa marcar (sai na qualidade do render: ≤ 720 px, 24 q/s); (d) RENDERIZAR E SUBSTITUIR (PC): item vira vídeo no lugar, com o original em
     c.orig para RESTAURAR — opaco = MP4 quadro a quadro; com transparência = WebM gravado em tempo real e CONFERIDO no pixel (perdeu a transparência = não troca). Mídia "rsa-" (com transparência) nunca vira
     proxy nem vai pelo motor; "rs-" não entra na fila de cópia. Entrada/saída suave do item já conta como transparência (por isso quase todo motion sai em WebM). Enter (PC) renderiza o que falta.
405. Filtro que tira clipes "sem mídia" precisa listar TODO tipo que não tem mídia (texto E elemento): ao reabrir o editor, motions e elementos SUMIAM do projeto (filtro só com "texto" desde 23/11; abrir pela lista
     de projetos não tinha o defeito). Achado só porque o teste novo recarregou a página — teste de coisa que fica guardada sempre recarrega e confere.
408. MOVIMENTO E KEYFRAMES EM TODO ITEM (dono, 14/12: "aba de key frames para cada elemento inserido na time line… modelos prontos e o livre… pesquise como a Adobe faz e faça melhor"):
     os pontos c.kf valem para vídeo, foto, TEXTO e ELEMENTO/MOTION (texto: tamanho c.esc e giro em volta do centro; elemento: giro). Cada ponto pode ter `e` (como CHEGA nele: KFE suave,
     constante, acelera, freia, passa e volta, quica, salto) e `g` (veio de um pronto: e/m/s). Os PRONTOS são uma RECEITA em c.kfm {e, m, s, de, ds, vel, d}: kfRefazer troca só os pontos com g
     e nunca os livres; tudo() refaz quando a duração muda (a saída acompanha o fim); DIVIDIR vira tudo ponto livre. Pronto novo = UMA linha em KFIN/KFPRE/KFOUT (tempo 0…1). Ponto mexido
     pela pessoa (barra, arraste do ◆, velocidade) perde o g. Arrastar/pinçar na prévia com pontos naquele ajuste grava ponto na agulha (posPor). Da Adobe ficou a ideia (ponto por
     propriedade, interpolação por ponto, linha de pontos ao lado dos ajustes); nosso a mais: 3 passos prontos que se combinam, velocidade em palavras com a curva desenhada, sem menu
     escondido no botão direito. Faixa do celular e controle.html ganharam "Movimento" (regra 297) (auto: teste_video_movimento.py, teste_video_keyframes.py).
420. IMAGEM VIRADA PELO APARELHO (17/12, dono no app Android, com o vídeo exportado: takes do WhatsApp e da câmera saíam de CABEÇA PARA BAIXO e espelhados no render, e "viravam" parados
     na prévia): em alguns Android o quadro do decodificador da placa sai VIRADO NA VERTICAL ao ser convertido (createImageBitmap com redução / drawImage). Virada na vertical NÃO é giro de 180° —
     a conferência de 13/12 (regra 395) só testava giros e não via. Duas redes: (a) no motor (ve-motor-worker.js conferirVirado), o 1º quadro com imagem de cada mídia é comparado com os PIXELS
     LIDOS direto (VideoFrame.copyTo, plano Y) e cada jeito de converter que sair virado passa a ser desvirado (e o quadro deixa de ir inteiro para a página); (b) onde o aparelho não deixa ler os
     pixels, a conferência da página (quadro do motor × <video>) testa as 8 posições (4 giros × virado) e o girarQ desvira. Só age com prova; anota no 🩺. Quem compara imagem para achar
     orientação testa SEMPRE giro E espelho; imagem de teste sem simetria e com LUMA diferente em cada parte (vermelho e verde têm a mesma luma: o teste não via nada)
     (auto: docs/testes/teste_video_virado.py, com o defeito imitado dentro do Worker).
421. QUADRO DECODIFICADO NÃO SE JOGA FORA (17/12, 🩺 real: render de vídeo do WhatsApp "decodificou 30974, entregou 7696, recomeçou 153×", 54 s esperando quadro): o limite de entrega usava a
     folga de AGORA, que volta a 6 a cada pedido; quadros dados ao decodificador com a folga em 12–24 (aparelho lento) eram descartados, ficava um buraco e o decodificador recomeçava do
     quadro-chave — caro em vídeo de quadro-chave raro (WhatsApp). No render e tocando, o que foi DADO ao decodificador (ts ≤ fedUs) é entregue. Limite que decide "descartar" nunca depende de um
     valor que é reposto a cada pedido. Medir "recomeçou N×" e "decodificou × quadros do take" (auto: docs/testes/teste_video_render_wa.py: 15 → 2 recomeços, 2677 → 985 quadros).
     Junto: relatório 🩺 enviado vai com o RESUMO INTEIRO (antes o fim do resumo era cortado na 1ª parte); take maior que Full HD não passa pela conferência de pixel na emenda em nenhum
     aparelho (488 ms no Android com .MOV 4K, mesma causa da regra 341); takes da MESMA camada com pequena sobra (< 1 s) encostam (o render desenhava os dois).
321. retomada que repete a MESMA receita 6× não é plano — cada tentativa muda uma coisa (ritmo, modo, placa, taxa) e anota qual.
323. preparo e pré-arranque do próximo take usam o MESMO ponto do arquivo — duas procuras seguidas no celular custam 0,2–0,4 s na emenda.
324. tarefa de fundo (cópia, miniatura, análise) = UMA por vez, cede a vez a qualquer gesto da pessoa e à página escondida, ordena pelo que está na tela e confere espaço/bateria antes; preferência antiga que desliga um conserto novo é reposta UMA vez com um carimbo (r), nunca a cada abertura.
325. tarefa de fundo que usa o decodificador de vídeo NÃO roda sozinha no celular (o aparelho tem poucos e o play perde) — só por escolha da pessoa; andamento de tarefa de fundo = ícone pequeno no canto, nunca aviso que aparece e some.
326. no play, onde não há quadro novo (folga entre takes, take que acabou de entrar) a tela segura o último quadro — preto só quando a linha do tempo está vazia de verdade.
328. posição e duração de take na MESMA precisão (centésimos) — grade diferente para o começo cria buraco/sobra em toda emenda; relatório 🩺 cortado em 23 mil letras só cobre o começo da gravação: conferir a que momento os eventos pertencem (play × render) antes de concluir.
329. para o próximo take entrar "já rodando" sem pular o começo, adiantar o play em câmera lenta (playbackRate baixo, volume zero) e voltar ao normal na entrada — antecedência curta demais deixa o take sem quadro na entrada; antecedência longa em velocidade normal come o começo do take. Limiar de "andou" proporcional à velocidade.
330. "o codificador falhou" sem motivo não ajuda — toda recusa de codificador (isConfigSupported, erro, saída vazia) registra QUAL configuração foi tentada; e tenta-se mais de uma receita antes de desistir. Aviso de tarefa de fundo que se repete por item vai para o registro, não para a tela (regras 207/325).
331. recurso "só do PC" se decide por !CEL, nunca por "a função existe no navegador" (o Chrome do Android passou a ter showOpenFilePicker e o atalho não sobrevive lá).
333. relógio certo na emenda não prova imagem certa — "tem quadro" se confere no PIXEL e o resultado vai para o 🩺.
334. recuo do pré-arranque = antecedência × velocidade da câmera lenta (um número só; recuo fixo deixa o take adiantado quando a antecedência muda).
335. o mesmo formato de saída de codificador (ADTS, esds inteiro, sem descrição) é tratado IGUAL em todo arquivo que monta MP4 (reels-celular e bw-proxy) — conserto num só fica faltando no outro.
336. cópia leve/proxy só substitui o original no PLAY se tiver tudo o que o original tem (som) — cópia incompleta fica para o que ela serve (imagem do render) e é refeita; todo registro de cópia leva um carimbo de versão (sv) para as antigas com defeito serem refeitas UMA vez, sem laço.
337. "sem faixa de som" se prova lendo o ARQUIVO original, nunca pelo resultado de quem fez a cópia (nativa ou do navegador) — cópia que perdeu o som não pode se declarar "take sem som".
338. lista compartilhada entre projetos (mídia) é filtrada pelo projeto em TODO lugar que lista ou trabalha em cima dela (biblioteca, preparo, cópia, decupagem) — filtrar só a tela deixa o trabalho de fundo rodando na mídia dos outros. Trocar de projeto redesenha a biblioteca (regra 140).
339. preparo do próximo take é CONFERIDO enquanto ele espera (idempotente, com intervalo mínimo), nunca "uma vez só" com bandeira — a bandeira fica ligada mesmo quando o pulo foi pulado (player ocupado) e o take entra no ponto velho; ao ler o 🩺, separar as emendas do play corrido das de "voltar e tocar de novo".
350. corte automático nunca acontece sem prévia do resultado (quantos, quanto tempo) e toque de confirmação; o limiar de silêncio é relativo ao volume do próprio take.
409. no celular, player de vídeo aberto = decodificador ocupado — toda peça que abre <video> (janela de "perto", apoio, qualidade total, miniatura) entra num TETO único; projeto curto com muitos takes põe TODOS dentro da janela de segundos. No 🩺, olhar primeiro "players com endereço" e os erros de decodificação antes das emendas.
411. no play, UM relógio só — o som (AudioContext.currentTime de um buffer já misturado); vídeo é escravo e mudo. Toda mistura pronta tem CHAVE do projeto (clipes, mudas, ocultas): mudou a chave no meio do play = volta ao modo antigo na hora, nunca toca som velho. Caminho novo de play sempre com interruptor (ui_*) e teste lado a lado novo × antigo medindo o que SAI (frequência e RMS no mestre), não só "tocou".
412. no celular, ajuste de um número só (volume, exposição, opacidade…) NÃO abre folha: abre uma barra de UMA régua colada na faixa, com a prévia à vista; a faixa é um índice em níveis (raiz → grupo → ajuste) e a folha fica para o que tem vários campos. Ajuste novo do take entra na API única (rapInfo/rapSet/rapKf do video-editor) — a casca do app não escreve no take.
413. criar algo que tem NOME (projeto) sempre passa por uma tela de configuração curta com o nome já preenchido e selecionado; o item é gravado na hora (mesmo vazio), senão a lista fica vazia. Mudou o fluxo de um botão: procurar todos os testes que clicam nele (regra 193 — aqui projetos e padroes).

## Pendências abertas (67)

- [ ] (17/12) Android: fechar e abrir o app (versão 124), mesmo projeto, 🩺 ligado: parar em cima de um take do WhatsApp (ver se está em pé), EXPORTAR e mandar o relatório + o vídeo. (17/12 12:09, dono: o som fora do lugar e os takes sobrepostos foram movimento dele na linha do tempo — não é defeito.)
- [ ] (16/12 01:00) FAIXA NOVA e NOVO PROJETO: dono fechar e abrir o app (versão 122), tocar num take e num áudio — AJUSTAR, Volume com ◆, Opacidade — e criar um projeto pelo ＋ NOVO PROJETO; dizer o que falta no índice (e se quer ◆ também na cor).
- [ ] (16/12 09:30) SOM COMO RELÓGIO: dono fechar e abrir o app Android (versão 121), dar PLAY pelas emendas com 🩺 e mandar o relatório (linha "Som como relógio"); dizer se o som nas emendas ficou liso. Se piorar: ⋯ não tem botão ainda — avisar o Claude (desliga por ui_ve_somrel).
- [ ] (16/12) EDITOR NO CELULAR: dono escolher por onde seguir no plano do ESTUDO-EDITORES-ABERTOS (B player por arquivo · C som agendado · D prévia pelo motor na cópia leve · E prévia nativa no app Android); antes, mandar o 🩺 da v120 (agora com PLACAR).
- [ ] (15/12 23:55) Android: ↻ ATUALIZAR (versão 120), mesmo projeto, 🩺 ligado uns 3–5 min (play, parar, arrastar), PARAR E ENVIAR; dizer o que mais deu problema fora do editor de vídeo. As 5 paradas de 8–28 s do relatório: dizer o que estava fazendo (seletor de arquivos? outro app?).
- [ ] (14/12 15:10) iPhone: fechar e abrir o app (versão 117), 🩺 ligado, PLAY pelas emendas até ouvir o som errado, PARAR E ENVIAR (linhas "som na emenda…"); se der, mandar também uma gravação de tela COM SOM.
- [ ] TUTORIAIS A REFAZER (só depois de o dono testar e aprovar — regra 279): editor de vídeo (som, controle de ajustes, cor avançada), editor de fotos
      (ajustes, camadas de ajuste, RAW), PDF (recorte livre, comprimir, tarja, comparar).
- [ ] (08/12 19:40) TESTAR: CONTROLE DE AJUSTES num take com cor + som tratados (ligar/desligar, dosar, grupo, ★ e arrastar o preset para outro take); ECO DA SALA e
      sibilância num depoimento real; fotos: ＋ CÉU, ＋ UMA COR, LIQUEFAZER e abrir um RAW da câmera (mandar um .ARW/.CR2 se não abrir).
- [ ] (08/12 22:10) TESTAR COM MATERIAL REAL: take escuro de evento → COR → REDUZIR RUÍDO DA IMAGEM (comparar com o Neat Video); depoimento com zumbido/"sss" → SOM;
      foto com ISO alto → AJUSTES → REDUZIR RUÍDO e ✚ REMOVER MANCHA; MOVIMENTO (zoom lento numa foto); ⚖ IGUALAR dois takes de câmeras diferentes. Dizer o que ajustar.
      Depois: filtro temporal do ruído, manual, tutoriais, pacote do app e .exe.
- [ ] (08/12) REDUZIR RUÍDO (estudo Neat Video): dono dizer se começa pela fase 1 (fotos) ou direto no vídeo, e separar 2–3 takes/fotos com ruído de evento para o teste.
- [ ] (08/12) LEVA "ESTUDO ARTCRAFT" PRONTA PARA TESTE DO DONO — vídeo: 🎚 ABAIXAR NA FALA, ⭐ MEUS PADRÕES, ✂ TIRAR PAUSAS, ✍ CORTAR PELO TEXTO (logado), comandos pelo assistente; PDF: Comprimir, PDF pesquisável (1ª vez baixa o leitor), ▮ Tarja; fotos: CURVAS/NÍVEIS/COR POR COR/LUT e abrir um .psd real; motion: ⬇ LOTTIE. Depois do OK: manual, tutoriais, pacote do app do PC e .exe.
- [ ] (08/12) TIRAR PAUSAS: dono testar num depoimento real e dizer se o respiro padrão ficou natural. Faltam do estudo ArtCraft: cortar pelo texto, tempo em inteiros, fila/teto de memória do motor, som como relógio, PDF (comprimir, pesquisável, tarja), fotos (curvas/níveis, PSD), Lottie, comandos do assistente.
- [ ] (08/12) MEUS PADRÕES e ABAIXAR NA FALA: dono testar no PC e no celular (⋯ → ⭐ Meus padrões; pôr vinhetas e logo; música + depoimento → 🎚 ABAIXAR NA FALA) e dizer o que mais quer na aba.
- [ ] (06/12) Testar no celular e no PC: 🔊/＋ dos sons do editor de vídeo e o ✎ RECORTE LIVRE do PDF (foto torta de um documento); depois refazer o tutorial do PDF.
- [ ] (04/12 10:15) iPhone: fechar e abrir o app (versão 96), abrir o projeto, tocar em ▶ — aceitar "Preparar agora" (deixar a tela aberta até terminar), depois PLAY pelas emendas com 🩺 e mandar o relatório (linhas "depois da emenda…").
- [ ] (04/12 11:30) iPhone: fechar e abrir o app (versão 94), 🩺 ligado, tocar pelas emendas, VOLTAR a agulha e tocar a mesma emenda de novo 2–3 vezes; mandar o relatório.
- [ ] (04/12 11:00) Android e iPhone: ↻ ATUALIZAR (versão 93). NOVO PROJETO deve abrir com a mídia zerada e sem preparo dos takes antigos; dar play parado bem perto de uma emenda e dizer se entrou liso. Decidir: quer um jeito de puxar mídia de outro projeto para o novo?
- [ ] (04/12 10:40) Android: dizer se os 2 takes curtos do fim (IMG_3688 e IMG_3690) têm som no original — no vídeo exportado o último saiu mudo. Claude: pré-arranque quando o play começa a menos de 0,6 s da emenda; manual, tutorial e pacote do app do PC (03–04/12).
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
- [ ] (03/12 08:10) iPhone: ↻ ATUALIZAR (versão 76), 🩺 ligado, PLAY pelas emendas, aplicar uma transição e tocar, EXPORTAR e SÓ DEPOIS do render tocar em ■ PARAR E ENVIAR (o relatório precisa trazer o "ÚLTIMO RENDER" com as linhas "codificador caiu…", se houver).
- [ ] (03/12 00:20) iPhone: ↻ ATUALIZAR (versão 75), 🩺 ligado, PLAY pelas emendas e mandar o relatório (linhas "emenda em…"); EXPORTAR e dizer se a tela de render ficou como queria.
- [ ] (02/12 23:40) iPhone: ↻ ATUALIZAR (versão 74), 🩺 ligado, dar PLAY pelas emendas e EXPORTAR; mandar o relatório (agora traz "Emendas (iPhone)" e "ÚLTIMO RENDER"). Dizer se o engasgo é no play do editor ou no vídeo pronto.
- [ ] (02/12 23:05) iPhone: ↻ ATUALIZAR (versão 73), exportar o mesmo projeto de 1 min e dizer quanto levou (cópia + render); depois dar play nas emendas (os takes já terão a cópia).
- [ ] (02/12 16:50) CELULAR: dono fazer ↻ ATUALIZAR no Android e no iPhone (versão 72), usar o MESMO projeto com 🩺 ligado e mandar os relatórios (linha "Celular: …"); dizer se o ⚡ proxy automático aparece nos takes .MOV.
- [ ] (02/12 16:00) PLAY PELO MOTOR: dono fazer ↻ ATUALIZAR no app BW (versão 71), tocar um projeto real com 🩺 ligado e mandar o relatório (linha "Play pelo motor"). Claude: take coberto não decodificar, 60p→30 no play, render de prévia, motor para AVCHD, manual + pacote do app + .exe.
- [ ] (02/12 15:20) AVCHD NO LUGAR + RENDER: dono fazer ↻ ATUALIZAR no app BW, abrir o take "00001 (16 pedaços).MTS" (já está na biblioteca), conferir o SOM e pular para
      1 h e 2 h 30; exportar um projeto real e dizer o tempo. Claude: motor para MPEG-TS (exportar AVCHD rápido), som de projeto longo no render, tocar pelo motor
      (etapa B), marca de cor Rec. 709, manual + pacote do app + .exe.
- [ ] (02/12) AVCHD: dono fazer ↻ ATUALIZAR, ＋ IMPORTAR os 16 .MTS (00001–00016) do cartão, tocar em 📼 JUNTAR EM UM TAKE, escolher um HD com 34 GB livres e dizer o tempo e se o take de 3 h abriu com som. Claude: manual, pacote do app e .exe; ler AVCHD no lugar (sem cópia); declarar Rec. 709 na saída; export profissional pelo app BW.
- [ ] (01/12 23:35) IMPORTAR POR REFERÊNCIA: dono fechar e abrir o app BW e (conferido pelo Claude no app em 01/12 23:50: voltam sozinhos); takes já importados antes continuam como cópia (tirar e importar de novo para liberar o espaço).
- [ ] (01/12 22:50) MOTOR: dono fazer ↻ ATUALIZAR e testar no PC e no iPhone — arrastar a agulha, parar em vários pontos, emendas e EXPORTAR; mandar o 🩺 (traz a linha "Motor fora da tela"). Claude: etapa B (tocar pelo motor com som no WebAudio; miniaturas, forma de onda e proxy em fila no Worker; medidor de quadros perdidos), manual, pacote do app e .exe.
- [ ] (01/12) CONTROLE NOVO: dono testar com dois aparelhos — arrastar o take (segurar e arrastar), ⚙ AJUSTES e ⋯ OPÇÕES; dizer o que falta.
- [ ] (01/12) VÍDEO COM TRECHO PRETO (3,9–5,4 s): dono dizer se havia um espaço vazio ali na linha do tempo; se não, ↻ ATUALIZAR, exportar de novo com 🩺 ligado e mandar o relatório (agora lista os takes).
- [ ] (01/12) iPhone: abrir o editor de vídeo, ⋯ → 🩺 Gravar diagnóstico, usar até travar (play com vários takes, arrastar, importar), ■ PARAR E ENVIAR. Claude lê o relatório em Configuração → FEEDBACK e corrige pela causa medida.
- [ ] (01/12) EDITOR DE VÍDEO: dono testar no iPhone e no Android — PLAY com vários takes (emendas) e arrastar a agulha; dizer se ainda engasga e onde.
- [ ] (01/12) REELS 60 s: refazer os 3 com a fala a10b e acrescentar DECUPAGEM POR IA (criação) e INDICADORES DA EMPRESA (gestão) — quando o dono retomar a criação.
- [ ] (29/11) Decidir sobre BW VÍDEO CREATOR (Reels, Criador IA, Telas, Motion, 3D + linha do tempo, mídia única) e BW FOTO CREATOR (fotos, colagem, álbum 3D, criador).
- [ ] (28/11) Testar a FOTO COLAGEM
      no celular e no PC (modelos, arrastar para trocar, vídeo e ➜ linha do tempo).
- [ ] (28/11) iPhone: abrir o editor de vídeo, importar takes (testar Opções → Formato: Atual no seletor) e dar PLAY numa sequência; dizer se ainda engasga e onde (no meio do take ou nas emendas).
- [ ] (28/11) TAKES DO IPHONE: atualizar o BW para 1.9.58 e importar no editor de vídeo os .MOV do iPhone que davam ⚠ (HEVC/HDR/ProRes); conferir se
      ficaram em pé, com som e com a cor certa; no celular Android, importar um take HEVC.
- [ ] (28/11) APP ANDROID: instalar o .apk novo (Downloads → App BW para Android), abrir o editor de vídeo com as fotos .HEIC e tocar no robô do
      assistente (deve pedir o microfone, gravar e responder FALANDO); dizer se ainda fecha.
- [ ] (24/11) APP ANDROID: dono abrir audioevideobw-eng.github.io/baixar no Android, tocar em BAIXAR O APP ANDROID (.APK), permitir a instalação, entrar
      com e-mail e senha e testar: editor de vídeo (importar, exportar → compartilhar), câmera/microfone (Tio Cláudio), editor de fotos. Para as
      atualizações instalarem por cima sem desinstalar: cadastrar a chave de assinatura (Claude gera e explica — 2 segredos no GitHub).
- [ ] (23/11 00:37, dono: "depois terminamos, grave o que falta") FALTA: (a) dono testar no iPhone — ＋ IMPORTAR/＋ abrindo a galeria, .MOV da câmera sem ⚠
      (importar de novo), rebote (dizer em qual parte ainda quica), folha MÍDIA vazia, pinça na prévia, layout de app, rastreio com mão/corpo reais;
      (b) dono testar no PC — laço de vários takes e avisos pequenos; (c) Claude — manual do usuário (Testes e soluções, editor de fotos no dedo, máscara por
      seleção, rastreio/elementos, laço), METODOS.md, pacote do app BW (VERSAO, cópia sem internet, novidades, tutorial) e, depois, o dono gera o .exe;
      (d) rodar docs/testes/teste_testes.py e teste_video_app.py inteiros (não terminaram na última rodada).
- [ ] (22/11) iPhone: abrir o EDITOR DE FOTOS no Safari e dizer se o desfoque de cima sumiu; testar ⚡ FAZER PROXY e a JANELA DE EXPORTAR no PC com takes reais.
- [ ] (22/11) TAKES: dono importar de novo os takes do evento (os 26 que "não abriam") no editor de vídeo e dizer se abriram; decidir sobre o PROXY no app BW (ler qualquer formato de câmera).
- [ ] (22/11) ARRASTAR: dono testar no PC e no celular — encostar um take no outro, cobrir mais da metade e escolher, e aplicar transição com a agulha na emenda.
- [ ] (22/11) EDITOR NO CELULAR: dono abrir o editor de vídeo no celular e dizer o que ainda falta para ficar como o CapCut (tempo do "segurar"
      hoje é ~0,5 s — pediu 2 s: confirmar se quer mesmo mais longo). BW-Setup.exe 1.9.14 depende do PC (o 1.9.12 do site atualiza sozinho).
- [ ] (22/11) AJUSTES DO EDITOR: dono testar no PC — arrastar take em cima de outro, rodinha e clique na prévia, Alt + rodinha na camada e as abas
      ◧ TRANSIÇÕES / ✦ EFEITOS arrastando até a emenda ◆.
- [ ] (21/11) MÁSCARA E MODELOS: dono abrir o editor de vídeo no PC, pôr um take com uma pessoa, 🧠 ANALISAR e testar o texto atrás dela e o ANEL; abrir
      🎬 MODELOS, escolher um aftermovie e trocar os espaços pelos takes dele. DUAS TELAS: testar o 🖥 com o segundo monitor e o 📱 com o celular.
- [ ] (21/11) EDITOR DE VÍDEO NOVO: dono abrir no PC e no celular; testar o CHROMA com uma filmagem REAL de fundo verde (dizer em que nível
      ficou bom, para calibrar os níveis), a COR (um look + ajuste fino + APLICAR EM TODOS), o SOM (normalizar e reduzir ruído numa fala real),
      o botão direito no take, esconder/descolar os painéis e a 🖥 PRÉVIA EM OUTRA TELA no segundo monitor.
- [ ] (21/11) AMBIENTE ÚNICO: dono abrir o EDITOR DE VÍDEO (Marketing → Editor de vídeo), tocar num atalho da caixa CRIAR, fazer uma peça
      (ex.: um motion curto ou uma logo 3D), mandar para a linha do tempo, juntar com uma filmagem dele e exportar. Depois tocar no ✎ de uma
      criação, mudar algo na ferramenta e ver se trocou no lugar sem desfazer a edição. Dizer se falta alguma ferramenta nessa caixa.
- [ ] (20/11) TELAS EM MOVIMENTO: dono abrir no ar com fotos e takes REAIS do celular + uma música, MONTAR SOZINHO e GERAR VÍDEO (no PC e no celular); dizer se os vídeos do iPhone abriram e quanto tempo levou.
- [ ] (19/11) BW SKILL: dono atualizar o BW para a 1.5 (aviso no app), instalar o EDITOR DE VÍDEO pela BW SKILL apontando as pastas dele e dizer se ficou claro; validar a skill no Codex/Gemini quando quiser abrir para eles.
- [ ] (18/11) APLICATIVO 1.1: os arquivos novos foram para a pasta do PC; dono abrir pelo ícone BW Reels e conferir PERSONAGENS e EDITOR DE VÍDEO.
- [ ] (18/11 09:02–09:07, pedidos do dono na fila) EDITOR DE FOTOS: FEITO 10:10 (dono testar no celular: pintar máscara com o dedo e segurar para
      ver o antes) · ÁREA DE PERSONAGENS: FEITA 10:50 (dono testar logado com a IA real) · EDITOR DE VÍDEO: FEITO 11:30 (dono testar com vídeos reais do celular e exportar) · CARA NOVA: FEITA 12:10 nas galerias e no aplicativo (dono dizer se quer a cor também em menus/topo).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 16/12/2026 01:00 · Claude (dono, teste no app Android: "áudio selecionado sem opções de ajuste… faltam os ajustes mais comuns no menu abaixo da linha do tempo, nem keyframes para áudio, opacidade… take selecionado → índice de ajustes → exposição, nitidez, cor, e cada clique abre a ferramenta" + "novo projeto vai direto ao editor; quero uma aba de configurações: nome, formato e, no PC, onde salvar o cache e o render; Meus projetos fica vazio"): EDITOR DE VÍDEO no celular — (1) FAIXA EM NÍVEIS: take de vídeo/foto → Dividir · Volume · AJUSTAR (exposição, contraste, realces, sombras, brancos, pretos, brilho, temperatura, matiz, saturação, vibração, nitidez, desbotar, vinheta) · Opacidade · Tamanho e posição (tamanho, giro, ↔, ↕) · …; take de ÁUDIO → Volume, Entrada suave, Saída suave, Mudo, Velocidade, Limpar e tratar. Tocar num ajuste abre a BARRA DE UM AJUSTE logo acima da faixa (prévia e linha do tempo à vista): régua, valor, ↺ e ✓; ◆ grava ponto na agulha para VOLUME (novo: c.kf.vol, vale no play, no som como relógio e no arquivo), opacidade, tamanho, giro e posição. (2) ＋ NOVO PROJETO abre a CONFIGURAÇÃO: nome, formato e, no PC, pasta do cache e dos vídeos prontos; ✓ CRIAR PROJETO; projeto vazio já fica guardado e aparece em PROJETOS com o nome escolhido; MÍDIA também passa pela configuração. Testes: teste_video_rapido (novo), projetos, padroes, app (ajustados), video, mudo_excluir, keyframes, somrel, controle, layout 0 falhas; vigia ✅. NÃO feito: keyframe nos ajustes de cor; pastas são do computador (não por projeto); controle.html sem a faixa nova; nada provado em aparelho real. video-editor v122, ve-app v29 (css v18), sw v484.
  PENTE FINO 412: no celular, ajuste de um número só (volume, exposição, opacidade…) NÃO abre folha: abre uma barra de UMA régua colada na faixa, com a prévia à vista; a faixa é um índice em níveis (raiz → grupo → ajuste) e a folha fica para o que tem vários campos. Ajuste novo do take entra na API única (rapInfo/rapSet/rapKf do video-editor) — a casca do app não escreve no take. 413: criar algo que tem NOME (projeto) sempre passa por uma tela de configuração curta com o nome já preenchido e selecionado; o item é gravado na hora (mesmo vazio), senão a lista fica vazia. Mudou o fluxo de um botão: procurar todos os testes que clicam nele (regra 193 — aqui projetos e padroes).
- 16/12/2026 01:10 · Claude (dono: "salve como relatórios das mudanças e o que aprendeu"): docs/RELATORIO-EDITOR-VIDEO-2026-12-16.md (versões 120–122: o que o 🩺 mostrou, o que foi feito, medidas, o que falta e 10 lições) + receita em docs/METODOS.md; cópia no projeto para o time.
- 16/12/2026 08:40 · Claude (dono: "no app PC as mudanças são viáveis?" → "sim"): EDITOR DE VÍDEO no PC — (1) VOLUME POR PONTOS ◆ no painel SOM (◆ na agulha, barra "Volume aqui", linha dos pontos para arrastar, ✕ tirar; os MESMOS c.kf.vol da barra do celular — play, som como relógio e arquivo já obedeciam). (2) PASTAS POR PROJETO: a pasta do cache e a dos vídeos prontos escolhidas no ＋ NOVO PROJETO valem só para ele (cfg "pastas:<pid>"); sem escolher vale a do computador; ⚙ ONDE SALVAR ganhou DO COMPUTADOR / SÓ DESTE PROJETO / USAR A DO COMPUTADOR; excluir o projeto apaga o registro; cópia leve não achada na pasta do projeto é procurada na do computador. Teste novo teste_video_pc_pontos.py 0 falhas; vigia ✅. NÃO testado no PC do dono nem com pasta de verdade (aqui pasta simulada). video-editor v123, sw v485.
  PENTE FINO 414: preferência que pode ser do COMPUTADOR ou do PROJETO tem três peças — a global, a do projeto e a que VALE (projeto || global), recalculada num lugar só (pastasAplicar) a cada troca de projeto e no abrir do editor; quem lê usa só a que vale. Atalho de pasta (handle) nunca entra no JSON do projeto: fica num registro à parte com o id do projeto. Neste Chrome de teste, ler de volta do IndexedDB uma pasta do OPFS derruba o navegador — teste de "guardar pasta" usa pasta de mentira (só o nome).
- 17/12/2026 11:30 · Claude (dono testou o app Android v123 e mandou 2 diagnósticos 🩺 + o vídeo exportado: "arquivos invertidos — às vezes vai virando no play e volta; no render sai invertido"):
  (1) IMAGEM VIRADA: no vídeo, os takes do WhatsApp (480×864) e da câmera do Android saíram virados na vertical; o take de 784×1024 e os do iPhone, certos. O motor agora confere o 1º quadro de
  cada mídia contra os pixels lidos direto e desvira; a conferência da página passou a testar também as posições viradas. (2) RENDER LENTO: o decodificador recomeçava 153× por render (quadros já
  prontos jogados fora) — corrigido (no teste: 15 → 2 recomeços, 2677 → 985 quadros decodificados para 720). (3) 🩺 enviado com o resumo inteiro; (4) emenda para take 4K sem a conferência de pixel
  (488 ms); (5) takes da mesma camada sobrepostos por menos de 1 s encostam. Testes novos teste_video_virado e teste_video_render_wa. NÃO provado no aparelho: a causa da imagem virada é a hipótese
  que bate com o vídeo (só os takes decodificados pela placa e sem giro viraram); o 🩺 da v124 mostra "motor: … saía virado" se for isso. NÃO achado: por que o som separado (a1) ficou 0,45 s
  fora do take dele e como os takes se sobrepuseram (o dono precisa dizer o que fez antes). video-editor v124, ve-motor v10 (worker v8), ve-diag v15, sw v491. PENTE FINO 420–421.
- 11/12/2026 · Claude (dono: "cadastro correto e configurações fiscais para todos os usuários + link de ajustes para a contabilidade preencher"):
  CONFIGURAÇÃO FISCAL (fiscal.html + assets/fiscal.js núcleo + assets/fiscal-pagina.js): regime, anexo, Fator R, CNAEs, alíquota (tabela do Simples
  pela receita de 12 meses ou a efetiva da contabilidade), pró-labore + INSS, apuração COMPETÊNCIA × CAIXA, ISS retido saindo da guia (parte do ISS
  por faixa), contabilidade e honorários; chave neg_fiscal (CHAVES). Visão COMPETÊNCIA × CAIXA do mês (notas do mês, o que caiu, a receber).
  LINK DO CONTADOR: contador.html?t=TOKEN, público, fetch cru (regra 38) em bw_fiscal_link_ler/enviar (docs/sql/2026-12-11-config-fiscal.sql:
  RLS por auth.uid(), anon sem acesso direto, lista branca no servidor, 30 dias, 10 envios, revogável); a resposta fica PENDENTE e só vale com
  ✓ APROVAR E APLICAR do dono. PRÓ-LABORE começa pela configuração fiscal. layout v107, modos v19, bw-sync 20261211, bw-apps v10, sw +1.
  Teste novo docs/testes/teste_fiscal.py 0 falhas; vigia ✓.
- 11/12/2026 13:55 · Claude: COMPETÊNCIA × CAIXA contava só eventos; recebimento lançado sem evento (Escolinha R$ 1.200/semana + R$ 500, Melody R$ 600) ficava de
  fora — nov/2026 dava R$ 5.900 a menos que o relatório da contabilidade. Agora entra na data do lançamento (cópias receita_/ev_ não). fiscal.js v3, sw v422.
- 13/12/2026 09:40 · Claude (feedback de usuário pelo WhatsApp do dono, com o vídeo salvo: "veio de cabeça para baixo e os elementos que inseri (três camadas)
  não foram salvos"): vídeo conferido — imagem girada 180° e as legendas em pé (o defeito é só na imagem do take). No PC o render sai certo com giro 90/270/180;
  o que muda no celular é quem decodifica (cópia nativa do Android, leitura do giro pelo aparelho). Conserto: antes de usar o motor num take, o quadro dele é
  CONFERIDO com o original como o navegador mostra (o mesmo da prévia); se só bate girado (90/180/270), o motor gira aquele take e anota no 🩺.
  ELEMENTOS: objeto realista (cv:r-…) carrega a foto só quando aparece e o vídeo final começava antes dela chegar → o exportar espera as fotos (8 s; sem
  internet avisa) e a prévia redesenha quando a foto chega. Teste novo teste_video_giro (falha sem o conserto: objeto 0 px); motor, render, render_ios,
  render_android, render_cego, emendas, movel, mplay 0 falhas. NÃO testado no aparelho do usuário (não se sabe se é iPhone ou Android). video-editor v111, sw v450. PENTE FINO 395.
- 13/12/2026 09:35 · Claude (dono: o usuário do vídeo de cabeça para baixo usa o APP ANDROID): no app o render lê a CÓPIA LEVE NATIVA (BwCopia.java, Media3 Transformer, que grava o
  giro do jeito dele) pelo motor — é o caminho coberto pela conferência de giro de hoje (quadro do motor × original na prévia). Reforço: quando o Android não abre o ORIGINAL
  (.MOV HEVC), a conferência usa a cópia leve tocada pelo navegador (o que a prévia mostra). Conserto é do site (não precisa de .apk novo). NÃO provado no aparelho: o 🩺 do
  usuário diria "motor: … saía girado N°". video-editor v112, sw v451.
