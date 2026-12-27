# Login, segurança, privacidade e backup

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Login por e-mail e senha no Supabase (Google saindo aos poucos), RLS em todas as tabelas, CSP e selo de integridade nas páginas, proteção contra moldura, aceite de termos e maioridade, backup diário + externo + no aparelho. Erros reais: confirmação indo para localhost, client secret inválido, bibliotecas com falha conhecida, sessão perdida no app Android.

**Arquivos principais:** login.html, assets/bw-aceite.js, docs/automacoes/seguranca-paginas.py, docs/sql/, assets/bw-backup-local.js, seguranca.html, privacidade.html

## Regras e erros já vividos nesta área (116)

6. Nenhum `localhost` no código; cadastro com `emailRedirectTo`; volta do Google com `?google=1`; PKCE ligado (auto).
7. Nenhum segredo no site: só `sb_publishable_…`; nunca service_role, `sb_secret_`, `GOCSPX-` (auto).
8. Conferir no Supabase → Logs → Auth depois de mexer em login (ex.: "invalid_client", "Unable to exchange").
9. Supabase → URL Configuration = site real; Google Cloud → Público = "Em produção".
10. Tabela nova no Supabase → RLS ligado com regra por `auth.uid()` antes de usar.
11. Toda página nova carrega brightway.css + layout.js (menu lateral) — exceções: login, cadastro, baixar, privacidade, painel (auto).
21. PAINEL FINANCEIRO lê os lançamentos nativos (neg_fluxo + neg_eventos), conta só o realizado (data ≤ hoje, sem cachê "pendente");
    BAIXAR/ENVIAR PLANILHA (Excel) mostra resumo antes de gravar, ignora linhas automáticas (cache_/gasto_/receita_/fixo_/ev_) e grava com antesDeSalvar (auto).
    Tabelas fin_* têm coluna dono (RLS por auth.uid()); a planilha Google é SÓ DO ADM (decisão do dono, 14/11): fin_gerar_chave exige is_bw_admin()
    e o seletor PLATAFORMA/PLANILHA GOOGLE só aparece para o ADM. Usuários comuns usam só a plataforma + BAIXAR/ENVIAR PLANILHA.
20. login.html mantém "Baixar meus dados" e "Excluir minha conta" (LGPD) (auto). Nunca testar a exclusão na conta do dono.
25. FEEDBACK: botão ENVIAR FEEDBACK no menu e no topo (layout.js, todas as páginas) grava em public.bw_feedback (RLS: cada conta só o seu,
    não dá para enviar em nome de outro; ADM vê todos e muda status; gatilho põe o e-mail real da conta e limita 20/dia). Lista em configadm.html (so-admin).
35. Classe CSS de estado/variante nunca repete o nome de um bloco que já existe (a aba AGENDA com class="ag" herdou a moldura do
    contêiner .ag da agenda inteira) → prefixo próprio (ab-pend / ab-ag).
42. Toda função que redesenha uma lista colapsável chama ligarColapsaveis(box) no fim — senão, depois de salvar, a lista fecha e parece
    que não salvou. A sincronia ao abrir redesenha a página (~1 s): no teste, espere a página assentar antes de digitar.
44. Dados repetidos (mesma planilha importada 2x): avisar e oferecer JUNTAR (fica o mais recente + cópia ui_dd_backup); nunca apagar
    dado do usuário sem ele tocar no botão.
46. O topo LOGADO tem mais itens (selo + ATUALIZAR) que o topo do teste local sem login: a varredura (docs/testes/varredura.py) simula o
    selo e mede 1280/390/360 px. Excluir algo que outros itens apontam (equipe → eventos) limpa a referência na hora.
54. Texto sobre arte de IA: a IA desenha SÓ a arte (prompt "sem letras"), o app escreve os textos com fontes de verdade; a IA de textos
    nunca troca o que a pessoa digitou (nome, data, valor, título do evento) e a resposta dela perde a marcação (`**`, `#`).
60. CERTIFICADO DIGITAL (assets/bw-assinar.js): o .pfx e a senha NUNCA saem do aparelho (sem fetch/upload/supabase/BWSync/localStorage no
    módulo — vigia); senha em type=password, limpa depois de cada tentativa e nunca guardada; "lembrar" guarda só o ARQUIVO no IndexedDB
    bw_cert (opt-in, ESQUECER apaga). Os A1 da ICP-Brasil vêm no formato ANTIGO (chave 3DES + certificados RC2-40): WebCrypto não abre,
    por isso node-forge. Teste SEMPRE com certificado de TESTE criado na hora (nunca o do dono) e valide com pdfsig ("Signature is Valid").
    O Claude não digita senha de certificado: o dono digita (auto: teste_assinatura.py).
88. APLICATIVO BW REELS (Studio, motor/app.mjs): a janela abre também a plataforma, então a ponte com o PC (`bwNode`) confere QUEM chama —
    só as telas locais do app usam tudo; a plataforma só pode pedir `inicio`/`info`; qualquer outro site é recusado (teste com site "de fora").
    Login = a página de login da plataforma dentro da janela; o app guarda só id/e-mail/nome + validade de 7 dias, nunca senha nem token.
    Ação que navega a janela e mexe na conta (SAIR) desliga antes o vigia de "página carregou" — senão ele registrava a conta de novo.
94. Dado que várias ferramentas usam (personagens) tem UMA biblioteca num arquivo só (assets/bw-personagens.js), aberta com a MESMA versão e as
    mesmas lojas do IndexedDB de quem já usava (bw_reels v2) — versão diferente em outra página trava o banco. Tipo novo de registro ("ficha",
    sem imagem) é filtrado em quem não sabe desenhar (lista do Reels). Passar item entre páginas = link com ?id, aplicado e depois limpo do endereço.
106. BW SKILL (app BW, bw-skills/): skill que vai para usuários é uma VERSÃO PÚBLICA gerada da do dono — pastas, clientes, LUTs e presets dele viram
     {{CAMPOS}} preenchidos no instalador (o teste recusa VALE MINA/FIEMG/E:\\…/C:\\Users\\audio); o nome leva prefixo bw- (não colide com a skill
     do dono). As skills chegam DENTRO do pacote do app (atualizações) e a ponte só atende com login. Cartão que flutua (animação contínua) nunca fica
     "estável" para o Playwright: no teste, clique com force; para a pessoa, a animação pausa no hover.
110. Vídeo com FILMAGEM gerado no navegador: desenhar em CANVAS (BWReelsCelular.gerar com `desenhar(t, ctx)`), nunca foreignObject (ele não
     pega <video>). Antes de cada quadro, cada take é posto no ponto certo e espera o `seeked` (com prazo); a prévia tocando usa play() e só corrige
     quando o take se afasta > 0,3 s. Teste confere a COR de cada cena no MP4 no tempo certo (mídia certa na tela certa) + som com volumedetect
     sem `-v error` (ele esconde a medição). Desfazer grava antes o passo pendente (o histórico espera 0,3 s para juntar mudanças).
     Transição que traz a cena nova + painéis que deslizam = buracos pretos: com transição, a transição é a entrada.
102. PROMPT IA (promptia.html + assets/promptia.js): biblioteca em public.bw_trends (leitura pública, gravação só is_bw_admin, RLS —
     docs/sql/2026-11-19-prompt-ia.sql) + imagens no bucket público "trends" (só ADM envia); a análise manda a imagem para a bw-ia
     (campo "imagem", modelo com VISÃO da Groq) SÓ depois de confirm(), cópia ≤ 768 px JPEG, nada guardado; o promptia.js nunca grava na
     conta (vigia). Modelo de visão da Groq muda de nome: a função tenta uma LISTA (MODELOS_VISAO) e devolve {erro:"visao", detalhe}.
115. Efeito de cor em canvas que precisa valer no iPhone: modos de mistura (saturation, color, soft-light, overlay, multiply) numa camada
     fora da tela + destination-in com a própria mídia; desfoque por reduzir/ampliar. Transição entre clipes = o que sai fica no último
     quadro e o que entra é desenhado por cima com recorte/posição/opacidade; teste confere o PIXEL no meio da transição.
118. Página que desenha gráfico com biblioteca de fora (Chart.js) confere `window.Chart` antes: sem internet os números continuam e só o
     gráfico some (o PAINEL FINANCEIRO parava com "Chart is not defined"). inner_text no teste vem com o text-transform da tela (MAIÚSCULAS):
     comparar em minúsculas.
124. 3D no site é MOTOR PRÓPRIO em canvas 2D (assets/bw3d-motor.js — sem biblioteca de fora, sem WebGL: funciona sem internet, no iPhone e
     dentro do BWReelsCelular.gerar com `desenhar(t,ctx)`): projeta, ordena por profundidade (pintor) e pinta cada face com luz; face virada
     para o outro lado some quando a malha é fechada (`fechado`), senão a normal é invertida para iluminar os dois lados. Limite do método:
     uma face grande pode passar à frente de faces pequenas — modelo fechado e bem exportado resolve. Leitores: GLB (sem Draco/meshopt — o
     JSON do GLB pode vir terminado em \0, tirar antes do JSON.parse; baseColorFactor é LINEAR → converter para sRGB), OBJ e STL (texto e binário).
125. Logo/arte em relevo não se desenha fatia por fatia (dezenas de desenhos por quadro): "esfrega" a silhueta na direção da espessura
     DOBRANDO o passo (1, 2, 4, 8… em ~7 desenhos) e pinta a parede com `source-in` — sem degrau e rápido. Imagem dentro de um quadro 3D
     (arte no painel de LED, face de um objeto) entra por transformação afim com 3 cantos (ctx.transform, nunca setTransform: apaga o
     que já está na tela).
126. Prova de PIXEL com animação ligada é loteria: no teste, PARAR o giro e desenhar em t=0 antes de medir (uma conferência pegava o quadro
     em que a câmera estava atrás do painel). Medir cor CONTANDO os pixels da tela inteira, não pelas "4 cores mais comuns" de uma amostragem.
     Teste que mede se algo anima tem de durar mais que a pausa da animação (a prévia das transições fica ~0,5 s parada a cada 1,8 s → 4 fotos em 1,2 s).
130. IA PESADA NO PC DO USUÁRIO (app BW, motor/gerador3d.mjs): instalar é um CAMINHO de etapas gravadas em disco (estado.json), que
     RETOMA de onde parou e mostra o log real de cada comando — nunca um botão só que trava sem explicar. Tudo em ~/.bw-reels/3d (regra 104:
     a atualização do app não toca lá); nomes de repositório, modelo, subpasta e requisitos lidos na página oficial NO DIA (20/11: repo
     Tencent-Hunyuan/Hunyuan3D-2, modelo tencent/Hunyuan3D-2mini subpasta hunyuan3d-dit-v2-mini, mínimo 6 GB VRAM / 16 GB RAM / 20 GB disco,
     licença tencent-hunyuan-community que o autor NÃO libera na União Europeia — mostrar e pedir aceite ANTES de baixar). O julgamento da
     máquina é o MESMO no real e no simulado (uma função julgar()), senão o teste passa com aviso que o usuário nunca vê. Teste com os
     comandos SIMULADOS (BW3D_SIMULADO=1) conferindo o ROTEIRO gerado (modelo certo, cuda, sem rede) — o teste de verdade é no PC com placa.
131. Conteúdo que é a TELA PRINCIPAL de um modo não pode nascer dentro de uma seção dobrável compartilhada: o PLANO DO PROJETO era
     desenhado dentro da 1ª caixa do painel (data-seta="d3obj", título "O MODELO") e, para quem já tinha fechado essa seta em outro modo
     (ui_dobras), o modo abria com o painel VAZIO — o teste passava porque media só se o elemento EXISTIA. Teste de conteúdo principal
     usa is_visible(), e ainda com a seta do outro modo FECHADA de propósito antes de recarregar (auto: teste_3d_plano.py).
140. Função que ENTREGA algo para uma lista tem de redesenhar a lista: trazerCriacao punha o clipe na linha do tempo mas não chamava
     desenharLib(), e a criação "não aparecia" na biblioteca (tudo() redesenha a linha do tempo e a prévia, não a biblioteca). Faixa
     injetada em página com menu NUNCA entra na `.bw-shell` (é flex: vira uma coluna ao lado do menu e estoura a tela) — vai no `.wrap`.
     Teste que muda o projeto por JS e recarrega a página espera o guardar() (400 ms) antes do reload, senão lê o estado velho.
143. TUDO SE OMITE, ESTICA, DESCOLA E MOVE (dono, 21/11): editor com TELA FIXA ganha os PAINÉIS LIVRES do bw-ferramentas.js (barrinha ⠿ com
     ⇱ descolar e ✕ esconder; ＋ NOME traz de volta; a beirada da prévia estica a largura; a barrinha de baixo estica a altura). Esconder =
     NÃO ocupar lugar (o espaço vai para a prévia). bw-ferramentas.js não guarda nada: o editor passa painelLer/painelGravar (ui_<editor>_paineis).
     Painel redesenhado com innerHTML apaga a barrinha → o editor desenha num CORPO próprio dentro do painel (o 3D apagava a ⠿ ao trocar de modo).
     Mudou a altura/largura do palco por outro motivo (camada nova na linha do tempo, painel escondido) → ResizeObserver no palco refaz a medida
     da prévia (os botões de TOCAR ficavam cortados embaixo).
149. CAMADAS DINÂMICAS no editor de vídeo: id = família + número (v1, v2, v3… · tx, tx2… · a1, a2, a3…), lista calculada por trilhas() — nunca uma
     lista fixa de ids no código (desenhar, seleção na prévia, máscara e o seletor de camada usam fam()). Take solto em cima de outro da mesma
     camada → novaTrilha(); camada vazia some sozinha. Altura por camada em P.alt (Alt + rodinha, mínimo 22 px) — nome e faixa com a MESMA altura.
152. LAYOUT DE APP (assets/ve-app.js + ve-app.css, decisão do dono com prints do CapCut): no celular/tablet (≤ 900 px ou toque ≤ 1180 px) o editor
     vira app — topo fino, prévia grande, ▶ no meio, linha do tempo fina com a AGULHA PARADA NO MEIO (rolar = andar no vídeo; padding de meia
     largura no #veRolo, scrollLeft = T × PPS), FAIXA DE FERRAMENTAS que rola para o lado e muda com a seleção, FOLHA de baixo com UM grupo do
     AJUSTES (o grupo leva data-g; a folha esconde os outros). O ve-app.js NÃO desenha nada de novo: MOVE os pedaços que o video-editor.js já
     desenha (#veProp, #veMidia, #veCriar…) e clica nos MESMOS botões — mudança de função continua sendo feita no video-editor.js. Ele vem ANTES
     do video-editor.js (liga html.ve-app; vigia 7.8h). No app, dedo em take NÃO escolhido rola; toque (click) escolhe; segurar abre as opções.
     UM layout só no celular (dono, 22/11: "deixe um só") — ?layout=classico existe só para os testes de função antigos; o teste_video_app.py cobre o app.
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
168. NO TOQUE, SEGURAR O DEDO NÃO ABRE MENU (dono, 22/11: "atrapalha o arraste"): BWFerr.contexto só abre com botão direito (contextmenu
     confiável vindo de mouse); as opções no celular ficam no ⋯ MAIS da faixa (contextmenu por código, isTrusted false). Segurar ~0,3 s PARADO
     num take/barra não escolhido PEGA e já arrasta (video-editor segurarPegar, motion SEGM); window.__bwSegurando faz a faixaFirme parar de rolar.
     Item redesenhado no meio do toque perde os eventos: setPointerCapture no contêiner ao pegar. Teste de arrastar: item com espaço para andar.
177. Biblioteca de modelos = LISTA de combinações (modelo + estilo + cores + fontes + animação), nunca arte pronta: as miniaturas são desenhadas
     pelo MESMO render() com dados de exemplo (troca E por um instante e devolve no finally). Animação em canvas = cada quadro só de t
     (bichinhos e efeitos em assets/convite-anim.js, desenho próprio); o laço da prévia NÃO chama gravar() por quadro (o debounce nunca
     terminava) — gravar fica no agendar(). Fundo pronto vai para um cache por tamanho+estilo+cores (redesenhar a cada quadro travava).
     Modelo de fundo claro não usa o degradê escuro padrão (rodapé ficava "sujo"): tabela CAIXA_ESTILO (nenhum/vidro). Arrastar item na
     prévia só tira o toque da página (touch-action:none) quando há item para arrastar. Vídeo = BWReelsCelular.gerar com desenhar(t)
     (auto: teste_convites.py confere o MP4 no ffprobe e quadros diferentes; vigia 7.8j).
181. AVISO QUE OCUPA LUGAR NA PÁGINA empurra/tampa a linha do tempo: aviso de editor é FLUTUANTE (position:fixed, pointer-events:none) e SOME
     SOZINHO em todo aparelho (só o "⏳ andamento" fica até o próximo aviso). PRÉVIA LEVE (preview scaling): o canvas da prévia é desenhado em
     ≤ 1280 px no lado maior enquanto se edita; EXPORTAR e SALVAR QUADRO chamam tamanhoReal(true) antes e (false) depois. Quem precisa do tamanho
     do PROJETO usa tamReal(), nunca cv.width (o teste do telão 1450×2000 pegou isso) (auto: teste_video.py, teste_video_midia.py).
183. SETAS EM TODA FERRAMENTA (BWDobras.agrupar, layout.js): título + irmãos até o próximo título viram uma seção com seta; conteúdo redesenhado por
     innerHTML (ajustes do Criador) chama BWDobras.aplicar(caixa) no fim e marca a caixa com data-seta-livre para o agrupar de fora não mexer
     nela. Seção que tem os BOTÕES DE AÇÃO logo abaixo não começa fechada (o "Formato" fechado escondeu ✨ CRIAR e FUNDOS PRONTOS). ▸ FECHAR TUDO /
     ▾ ABRIR TUDO no topo; teste clica em ABRIR TUDO antes de mexer no que está dentro.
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
204. SELEÇÃO DE VÁRIOS (editor de vídeo, PC): arrastar a partir do VAZIO da linha do tempo = LAÇO (GRUPO de ids; SEL segue sendo o take dos AJUSTES); Ctrl/Shift +
     clique põe/tira; Ctrl+A todos; arrastar um do grupo move todos (trava no zero pelo mais à esquerda); Delete, Ctrl+C/V e duplicar valem para o grupo; clique simples
     no vazio solta. Toda função que redesenha os takes repõe a classe .multi. AVISO de editor = pílula pequena e neutra no alto (2 linhas no máximo, pontinho verde/
     vermelho), nunca caixa colorida grande.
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
208. SEGURANÇA DAS PÁGINAS (docs/automacoes/seguranca-paginas.py, vigia 7.10): toda página tem a CSP em <meta> logo depois do charset (connect-src
     só com os serviços da lista ORIGENS_DADOS; script-src só self + jsDelivr + SheetJS; object-src none; base-uri self). Endereço NOVO que o site
     passe a buscar (API, CDN, modelo de IA) → entra em ORIGENS_DADOS e roda o script — senão a ferramenta para de buscar CALADA (só aparece
     "Refused to connect" no console). Biblioteca do CDN: versão EXATA (nunca @2/@latest — o vigia recusa) + integrity sha384 do arquivo do npm
     + crossorigin="anonymous"; conferir no navegador que o CDN entrega os MESMOS bytes (o jsDelivr GERA arquivos .min.js que não existem no
     pacote — o chart.umd.min.js do Chart.js 4.4.1 era gerado na hora e o selo nunca bateria: usar o arquivo que existe no pacote). Molde de
     página gerada (gerar-ambientes.py) recebe a CSP e o selo também. Teste local troca bibliotecas por simuladas: todo teste importa
     docs/testes/_sem_sri.py (tira o selo SÓ no servidor 127.0.0.1). Bibliotecas com falha conhecida (vigia): pdf.js < 4.2.67 (CVE-2024-4367: PDF
     malicioso roda código — e getDocument com isEvalSupported:false), node-forge < 1.3.2, xlsx 0.18 (o npm parou no 0.18.5; a versão boa vem
     de cdn.sheetjs.com). O gerar-ambientes.py tinha as versões ?v= VELHAS (36/75/1): conferir V_* com o index.html antes de gerar.
210. PARADO = QUALIDADE TOTAL (dono: "vi na Adobe"): ~0,5 s depois de parar, a prévia vai para o tamanho real (celular: até Full HD) e o take da agulha é
     lido do ORIGINAL por um player à parte (NIT.els, solto ao sair — regra 180); play, arraste da agulha, barra de ajuste ou toque na prévia voltam na hora
     para prévia leve + proxy. Teste com proxy FALSO de outra cor (docs/testes/teste_video_nitido.py). Variável usada dentro do desenhar() é declarada no
     TOPO do arquivo (var lá embaixo ainda é undefined no 1º desenho).
217. RÉGUA QUE ESTICA (editor de vídeo no celular, dono 24/11): arrastar a régua na VERTICAL muda a altura da linha do tempo (a prévia encolhe/cresce) e as
     camadas ENCAIXAM (__video.escalaAlt: só no layout de app, não grava no projeto; base = altura das faixas na tela ÷ escala). Nunca crescem ao diminuir
     a linha do tempo; encolhem só se não couberem (mín. 22 px). Na horizontal a régua anda no tempo. Dois toques na régua = tamanho padrão;
     altura em ui_ve_tl_alt. ARMADILHA: a régua é redesenhada a cada mudança de altura, e eventos de TOQUE presos a um nó removido não chegam a
     ninguém (nem ao document) — o arraste parava no 1º movimento. Arraste que redesenha o próprio alvo = pointer events + setPointerCapture num
     contêiner que não é redesenhado. "Na régua" = a faixa dos números pela altura do toque (a folga antes do zero é o #veRolo, não a #veRegua).
218. APP BW COMO PROGRAMA (Electron, decisão do dono 24/11: "o app aparece como Edge, como se fosse extensão do navegador"): o núcleo do app saiu do
     Playwright — motor/app.mjs criarNucleo({pastaCopia, rede, canal, fechar, paginas, relancar}) tem as ações da ponte, downloads, avisos e
     atualização, e as DUAS janelas usam o mesmo (Playwright: abrirApp; Electron: electron/main.mjs). Ponte no Electron = preload isolado
     (contextIsolation + sandbox) com bwNode → ipcMain.handle, conferindo ev.senderFrame (só o quadro principal, mesmo filtro DO_SITE/LIVRES);
     naPagina roda no mundo da página por webFrame.executeJavaScript e BW_APP sai por contextBridge ANTES dos scripts (modos.js lê no <head>).
     Download: o Electron exige o caminho NA HORA → vai para o temp e o saveAs() do adaptador copia quando o núcleo decidir. Sem internet:
     O.ligarElectron (protocol.handle https; sw.js = 404; corpo já descompactado → tirar content-encoding). Script do motor chamado com
     process.execPath dentro do BW.exe precisa de ELECTRON_RUN_AS_NODE=1 (motor/node-exe.mjs envNode) — senão abre OUTRA janela do programa.
     User agent sem "Electron" (o Google recusa login em navegador embutido). Programa = motor/preparar-bw.mjs (node_modules/electron/dist →
     programa/, electron.exe → BW.exe, rcedit com ícone e nome BW, resources/app/package.json apontando para electron/main.mjs, atalho
     "BW (novo)"); electron e rcedit são optionalDependencies (se o download falhar, o BW antigo continua). Perfil do programa é OUTRO
     (~/.bw-reels/app-electron): login de novo e o que é só do aparelho (IndexedDB) começa vazio. Teste: motor/teste-electron.mjs
     (Xvfb + Playwright _electron; BW_EXE=programa/bw testa o programa montado) + teste-app.mjs para a janela antiga.
219. APP ANDROID (Capacitor, docs/app-android; decisão do dono 24/11 — iPhone fica como PWA): o app só ABRE o site no ar (server.url), nada do site é
     copiado para dentro dele; o .apk é montado pelo GitHub Actions (.github/workflows/android.yml → downloads/BW-Android.apk + android-versao.json),
     porque aqui a rede recusa o SDK do Android e o Gradle. Dentro do app (user agent "BW-Android") o modos.js carrega assets/bw-android.js:
     some .so-web e o login Google (o Google recusa login em WebView — no app é e-mail e senha) e <a download> com blob:/data: vira arquivo gravado
     em pedaços no cache + COMPARTILHAR do Android (o WebView não baixa blob sozinho). Sem os segredos BW_KEYSTORE_B64/BW_KEYSTORE_SENHA o .apk sai
     com a chave de teste de cada máquina: para atualizar é preciso desinstalar antes (auto: docs/testes/teste_android.py, Capacitor simulado).
     SEM INTERNET (24/11): o build roda docs/app-android/montar-offline.py (site + 18 bibliotecas de CDN em assets/offline, mapa cdn.json) e a
     BwClient.java entrega essa cópia SÓ quando o celular está sem rede (mesmo endereço → mesmos dados do aparelho; página recebe o código do
     Capacitor por reflexão do jsInjector; sw.js = 404). O app é refeito a cada mudança do site (*.html, assets/**, icons/**).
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
229. MESMO ENDEREÇO, SITES DIFERENTES (25/11/2026, guia "100 pontos de segurança"): GitHub Pages não deixa mandar CABEÇALHOS (X-Frame-Options, HSTS,
     frame-ancestors) e o navegador IGNORA o frame-ancestors no <meta>. Contra clickjacking vale o bloco #bwAntiMoldura (seguranca-paginas.py, no <head>
     de TODA página e no molde dos ambientes — chaves dobradas porque o molde usa .format): a página nasce escondida e só aparece sozinha na aba ou num
     quadro do PRÓPRIO endereço (TESTES E SOLUÇÕES e prévias continuam); num site de fora ou quadro com sandbox fica em branco. Junto: <meta name=
     "referrer" content="strict-origin-when-cross-origin"> (link para fora não leva ?g=TOKEN/?t=). security.txt em .well-known (o Jekyll ignora pasta
     com ponto → _config.yml com include) com Expires de até 1 ano — o vigia avisa 30 dias antes de vencer. Brightway e BW Produções (/bw-producoes/)
     são a MESMA ORIGEM: dividem o armazenamento do navegador onde fica a sessão do login; script de fora numa delas roda com o mesmo acesso —
     por isso o Google Analytics da BW Produções SAIU (25/11, decisão do dono) e nenhuma das duas recebe script de terceiros (analytics, pixel, chat) (auto: vigia 7.10e,
     docs/testes/teste_moldura.py; BW Produções: scripts/seguranca_paginas.py).
233. TUTORIAIS (tutoriais.html + assets/tutoriais.js; dono: "aba só com tutoriais, passo a passo, vídeos de demonstração, simples e organizado"):
     funcionalidade nova ou que muda passos = atualizar o item no catálogo TUT no mesmo commit (passos com o texto EXATO do botão). Demonstração
     animada é desenho genérico (site de terceiros sem logo/cópia da interface); passos de serviço de fora conferidos na documentação oficial do dia.
     A demonstração é num CELULAR desenhado (dono 25/11: "como se fosse o usuário no seu celular") — o passo descreve o CAMINHO no celular
     (aba MAIS / ⋯ → folha → arrastar → opção) com o texto exato; campo tocado ganha borda (foco), não a cor de botão tocado (auto: teste_tutoriais.py).
234. TUTORIAL = TELAS DE VERDADE (dono, 25/11: "fiel às páginas, tudo como o real"): passo NA Brightway não é desenhado — é foto da página
     tirada por docs/tutoriais/capturar.py seguindo o caminho real (roteiro por passo, mesmo índice de assets/tutoriais.js); só site de
     terceiro é desenhado, com o selo TELA ILUSTRATIVA. Página que muda de botão/caminho = rodar o capturar de novo no mesmo commit e
     REVISAR a folha de contato (achou 3 bugs: botão invisível no PRETO E BRANCO, "tocar de novo para entrar" que não existe, COLAR sem
     permissão). A narração abre com "Olá, sou {quem}, e vou te ensinar a…" e só fala depois de um toque; o passo espera a fala acabar
     (auto: vigia 7.8n, teste_tutoriais.py).
237. VISUAL SEMPRE MODERNO E DA MARCA (dono, 25/11: "esse fundo marrom aí não tá legal, tem que ser sempre evidente"): todo material de exemplo, tela
     desenhada, quadro de resultado ou imagem que a plataforma mostra usa a paleta da Brightway — fundo azul-marinho escuro (#0B1222 → #142544), destaque
     âmbar (#E8B54A), texto claro — e o assunto bem NÍTIDO e contrastado no centro (sem desfoque, sem fundo "de mesa", sem brilho que suja a cor).
     Antes de publicar, olhar a folha de contato pensando "isso parece da nossa marca?". Exemplos dos tutoriais: docs/tutoriais/gerar_exemplos.py.
239. ESTILO AO VIVO e ENQUADRAR (press kit): escolha visual da pessoa fica em kit.est (capa, fundo, tit, cart, nome, texto, esp, maiusc, deco) e é aplicada
     POR CIMA do modelo dentro de modelo() — nunca copiar o modelo. Foto: IMGS.enq[chave] = {x, y, z, aj} e a janela desenha a prévia com o MESMO recortar()
     do PDF, na proporção do lugar onde a foto vai (corteCapa/corteFoto); luz e cor por pixel (sem ctx.filter); mover/tirar foto leva/limpa o ajuste.
     ARMADILHA: CSS da página colado dentro do <style id="bwAntiMoldura"> SOME ao abrir (o bloco é apagado) — o press kit ficou sem parte do visual
     desde a publicação anterior e o teste não viu (auto: vigia 7.10e). Teste de "desenhou" não procura texto em MAIÚSCULAS: cada capa escreve o nome de um jeito. Classe nova: procurar antes (.pk-mini já era a miniatura da lista e quebrou os cartões).
242. TUTORIAL DE FERRAMENTA COM EXEMPLO PRÓPRIO (press kit, 25/11): o exemplo do tutorial é montado por cima do modelo na captura (BWPressKit.atual() +
     um clique em trocarModelo para redesenhar), com pessoa INVENTADA criada pela IA da plataforma (docs/tutoriais/exemplos/) e TODA imagem de
     exemplo que sobraria do modelo (silhueta desenhada do retrato) tirada antes — no PDF final ela aparecia como um boneco amarelo. Passo que
     termina em arquivo de várias páginas mostra as PRIMEIRAS (quadro_arquivo com número negativo).
247. PLAY DO EDITOR = o take que está tocando é o RELÓGIO (MEST): o tempo segue o vídeo, suavemente, e o vídeo só é puxado (seek) se se afastar
     mais de 1,5 s — puxar o vídeo para o relógio a cada pequena diferença era o engasgo. O próximo take é PREPARADO 2 s antes da emenda (fica no
     ponto do corte; no iPhone, play mudo + pausa para carregar o quadro) e, quando entra, só dá play (sem pular de novo). Arquivo que acaba um
     tiquinho antes do take segura o último quadro (antes reiniciava o take). No celular o play desenha a ~30 q/s numa prévia de até 960 px, as
     prévias vivas da biblioteca, as miniaturas e o proxy automático PARAM enquanto toca. IMPORTAR: o take entra pela duração/tamanho (metadados) e a
     miniatura vem depois numa fila (__veCapas); no iPhone o arquivo vai direto para o IndexedDB (sem ler 300 MB para a memória) e a meta fica em
     cfg "meta:<id>". O "Preparando…" do iPhone é o seletor de fotos convertendo (Formato: Automático) — a página não controla: dica "Opções →
     Formato: Atual" (#veDicaIos). Medir com CPU 4× mais lenta e contar os seek feitos DURANTE o play (docs/testes/teste_video_play.py).
248. Variável LOCAL com o nome de uma função (`var rot = …` dentro do PDF, função `rot()` criada no mesmo dia) quebra a prévia inteira só
     quando aquele caminho roda (trabalho com link VER) — nome de função nova: procurar antes (regra 200). Módulo que mexe no item ABERTO
     (assets/presskit-mais.js) grava em BWPressKit.atual() e chama guardarAgora — gravar numa cópia de acharKit() some no próximo salvar.
     LINK PÚBLICO de algo do usuário (kit.html?k=TOKEN): tabela com RLS por auth.uid() + leitura por função security definer de UMA linha
     (nunca select público), arquivos num balde público SÓ dentro da pasta do token (regra de gravação pela tabela), versão nova numa
     subpasta nova e a antiga apagada depois de gravar; caixinha de autorização antes da 1ª publicação; página pública sem supabase-js,
     textos por textContent e links só http(s)/mailto (auto: docs/testes/teste_presskit_mais.py). Tradução por IA: só os campos de
     texto, chaves JSON iguais, conferência dos DÍGITOS (número mudou = fica o original) e numa CÓPIA (o original não muda).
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
266. APP INDEPENDENTE (dono, 29/11): página de ferramenta com ?app=ID (lista SOLO_PAG no layout.js) vira o app sozinho — bw-solo.js esconde a plataforma,
     exige a Conta BW (login.html?app=&volta= valida volta por regex) e o nome guardado em sessionStorage só vale em janela instalada/app do PC. Regra de
     visual com display:…!important em cartão de galeria precisa da exceção a[data-bwa-oculto]{display:none!important} (app desinstalado reaparecia).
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
276. OLHO DE PRIVACIDADE (dono, 30/11: "como os apps de banco, para omitir quando não quiser mostrar"): botão 👁 no topo (layout.js bwOlho), escolha do
     APARELHO (ui_ocultar). Ligado = html.bw-oculto e os textos "R$ 1.234" viram "R$ •••••" (span .bw-din com -webkit-text-fill-color transparente + ::after);
     texto dentro de SVG ganha desfoque (.bw-din-svg); gráficos em canvas das telas de dinheiro (html.bw-fin) desfocam. Desligado não mexe em nada.
     Valor novo em tela nova não precisa de nada: o observador marca sozinho. Blocos de galeria dos ambientes (negocio/casa) = .amb-secs lado a lado
     (regra 265; chaves de seta novas com "2" para começarem fechados) (auto: teste_layout.py).
277. VARIÁVEL DE MODO QUE NÃO EXISTE = cor de reserva em TODOS os modos: o BWAviso usava --m-txt/--m-card (os nomes certos são --m-texto/--m-cartao/
     --m-linha) e no PRETO E BRANCO saía letra escura sobre caixa escura no ecossistema inteiro. Antes de usar uma --m-*, conferir o nome no modos.js;
     conferir com foto em pb, dark, suave e grafite (claro e escuro), não só no modo de sempre. Item ativo do menu lateral NUNCA com style="color:var(--gold)"
     (no pb o dourado é quase preto sobre o menu preto) → classe .ativo com a cor do modo. FOTOS E DOCUMENTOS → PDF (assets/pdf-fotos.js): cada mídia
     já aparece como PÁGINA (prévia e PDF saem do MESMO desenharPagina), a folha fotografada é achada e endireitada sozinha (Otsu + maior mancha +
     quatro cantos + perspectiva), MELHORAR O TEXTO (documento = dividir pelo fundo desfocado), várias mídias por página, NOVA PÁGINA com ADICIONAR MÍDIA;
     nada sai do aparelho (vigia 7.8w). <label> de seletor de arquivo com o input por cima precisa de position:relative (senão o input cobre os botões
     de baixo — o PRETO E BRANCO do editor "não clicava"). Id de <style> injetado por JS é ÚNICO entre arquivos (bw-apps.js e bw-assinar.js usavam
     "bwaCss" e a janela 🔏 ASSINAR abria sem estilo desde 29/11) (auto: teste_pdf_fotos.py, teste_assinatura.py, vigia 7.8x).
291. RENDER SEM TOCAR (dono, 01/12: "no render ele fica tocando a mídia; tem como fazer o render sem a mídia tocar?" + iPhone ainda gravando 51 s de preto):
     exportar vídeo MP4 (e WAV) não grava mais a tela em tempo real — renderSemTocar() desenha quadro a quadro (T = quadro; cada take é posto no ponto exato,
     pulo com tolerância 0,004 s pela flag RENDER, e ESPERADO: até 8 s; 3 faltas seguidas = espera curta + aviso no fim) e codifica com o BWReelsCelular.gerar
     (desenhar(t,ctx)); o SOM é misturado à parte num OfflineAudioContext (somOffline: BWProxy._lerSom de cada mídia, corte/velocidade/volume/fades/ruído/voz iguais
     aos do play), sem alto-falante. Não depende de play() — no iPhone, play fora do toque é recusado/atrasado e era a causa do preto. No iPhone o 1º quadro de um
     take frio vem de um play MUDO (o.kick), que não precisa de toque. Sem VideoEncoder/H.264 ou formato WebM → cai na gravação em tempo real de antes
     (op.tempoReal; ui_ve_render = "tempo" força a antiga, "sem-tocar" força a nova nos testes). Velocidade ≠ 1 muda o tom no render (o play preserva) — conhecido.
     Prova = o ARQUIVO: cores na ordem, 0 preto, nº de quadros = duração × fps, som em cada take e ZERO play durante o render (docs/testes/teste_video_render.py).
292. VARREDURA DE SEGURANÇA (01/12, dono com 2 vídeos: "14 testes de invasão" e "20 requisitos mínimos" + CSS injection + backup): relatório em
     docs/SEGURANCA-AUDITORIA-2026-12-01.md. Teste permanente docs/testes/teste_seguranca_xss.py — texto malicioso (script, svg onload, <style>, atributo)
     em todo campo de texto dos dados × todas as páginas × 1280/390: nada pode executar nem virar estilo; rodar quando uma lista nova desenhar dado do
     usuário ou de visitante (cadastro, pedido, planilha). Texto de quem digita NUNCA entra por innerHTML sem escape, nem na própria tela dele.
     Consulta de auditoria do banco (só leitura; tabelas sem RLS, regras "true", baldes sem limite, funções definer sem search_path) em docs/METODOS.md.
     Achados do banco: eventos-docs/eventos-midia sem limite de tipo/tamanho; senha mínima 6; e-mail de confirmação 2/hora (SMTP padrão); sem backup no
     plano grátis. Teste de GRAVAÇÃO como invasor (PATCH/DELETE na conta de outro) é barrado pela trava da sessão do Claude: só com autorização expressa do dono.
293. BACKUP E RESTAURAÇÃO (01/12, dono: "backup automático"): tabela public.bw_backup (RLS sem regra; só funções definer) + cron bw-backup-diario
     (06:30 UTC; 30 dias + dia 1 de cada mês por 12 meses) + bw_backup_lista/bw_backup_restaurar (só os dados de auth.uid(); guarda a cópia "antes").
     ARMADILHA: a sincronia MESCLA listas por id e reaplica lápides — restaurar só a nuvem não adianta, os aparelhos juntam de volta. Por isso
     BWSync.restaurarBackup grava o carimbo `__restauro` (linha em user_data, fora de CHAVES) e todo aparelho que ainda não viu o carimbo
     (bwsync_restauro_v1 por conta) LARGA a cópia local das CHAVES + a meta antes de sincronizar. Backup só vale depois de RESTAURAR de verdade:
     teste no banco real num bloco `do $$ … raise exception 'TESTE_DESFEITO …' $$` (estraga, restaura, compara com jsonb e desfaz tudo sozinho).
     O editor SQL do Supabase pede confirmação ("destructive operations") → botão Run query. Limite de tipo nas pastas: teste de envio como
     visitante precisa mandar um tipo ACEITO (PNG), senão o "recusado" é só o filtro de tipo e não prova a RLS (auto: docs/testes/teste_backups.py).
294. BACKUP NO APARELHO (01/12, dono: "backup de vídeos, imagens e dados no dispositivo"): assets/bw-backup-local.js junta TODO banco IndexedDB das
     ferramentas (indexedDB.databases(); lista de reserva CONHECIDOS) + as preferências ui_* num arquivo .bwbackup (BWBK + cabeçalho JSON + manifesto + os
     Blobs por referência — vídeo de GB não é copiado para a memória sem senha). Fica FORA sempre: sessão do login (sb-*), bwsync_*, ui_minhas_ias e o banco
     bw_cert; dados da conta (bw_*_v1) não vão porque já têm o backup diário do servidor. Senha opcional = PBKDF2-SHA256 310 mil voltas → AES-GCM 256 em
     pedaços de 4 MB (IV = prefixo + nº do pedaço, nº também como dado autenticado; tamanho final conferido → arquivo cortado é recusado). Loja que fica de fora
     (proxies) vai VAZIA no manifesto — sem ela o banco nascia sem a loja e o editor quebrava na versão 2 (achado no teste). Restaurar cria o banco na MESMA
     versão; banco mais novo no aparelho = escreve nas lojas que existem (nunca sobe a versão: travaria a ferramenta, regra 94); sem "trocar" só entra o que falta.
     PC: showDirectoryPicker com o atalho no banco bw_backup_local (fica fora do backup); celular: compartilhar o arquivo. Restaurar = <label> com input por cima
     (regra 203). Vigia 7.8z; teste com vídeo de 5 MB, File/Blob/ArrayBuffer/Float32Array/Date/Map, senha errada, cortado, nada de rede (docs/testes/teste_backup_local.py).
295. ESPELHAR UMA FERRAMENTA EM OUTRO APARELHO (controle pelo celular, 01/12): não reescrever os ajustes — o editor LÊ o próprio painel (grupos .ve-g, campos e
     botões, com nome/faixa/valor) e manda só texto e número; o celular desenha por textContent e devolve {grupo, índice, valor}; o editor põe o valor no campo de
     verdade e dispara input/change (botão = click). O menu do take tem NOME (MENU_CLIP) para ser listado e chamado de fora; item que abre janela/seletor no editor
     ("…") não vai. Enquanto o dedo segura uma barra, o celular não redesenha a folha. RELATÓRIO DE DIAGNÓSTICO sem a ordem dos takes não distingue "espaço vazio"
     de "take que não carregou": todo relatório lista os takes e os buracos; e o editor avisa buraco ao exportar.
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
303. RENDER SE MEDE POR ETAPA, NUNCA NO PALPITE (02/12): o 🩺 anota quanto tempo foi em som, esperando quadro, desenhando, codificando, fila do
     codificador e fechando, mais o que o motor fez (decodificou, pulou, entregou, recomeçou e por quê). Cada conserto do dia veio de uma linha
     dessas: decodificador recomeçando por arredondamento da grade (folga de 2% do passo), quadro "em trânsito" pedido de novo, fim do arquivo,
     quadro decodificado além do pedido jogado fora, e 59,94 → 30 (motor e página discordando do quadro: o tempo vai ENCOSTADO no ponto da grade).
     Teste local não mede velocidade (aqui não há placa nem AAC): o número vale só no app do dono.
308. CORTE É MÁSCARA, GIRO É LIVRE (app PDF, dono 02/12: "girar livre e não só em 90, com círculo que você segura e gira; o corte precisa cortar e não
     redimensionar; a mídia fica parada e o corte vem; mexer num eixo não altera o outro"): o tamanho e o lugar da mídia saem do arquivo SEM o corte (dims,
     recortado) e o corte é só um recorte (clip) no espaço da mídia — antes a parte recortada era reencaixada e crescia. Giro livre = it.ang aplicado na hora
     de desenhar (rotate em volta do centro), além dos ±90° (it.rot, que mexe nos cantos). Na prévia: círculo de giro acima da área visível (embaixo se sair da
     folha), encaixe em 0/90/180/270 a ±4°, Shift de 15 em 15, dois dedos também giram; pílula no meio de cada lado puxa só aquela borda. Alças medidas em px
     da TELA (ED.px = px do desenho por px da tela), não do desenho. Teste: pixel antes/depois do corte só muda na faixa cortada (teste_pdf_fotos.py).
316. iPhone: desenhar no canvas um <video> que ainda PROCURA o quadro (seeking) prende a página até ~1 s (relatório v75: toda "tela parada" de ~1,0 s vinha
     colada numa "procura lenta", parado numa emenda/aplicando transição). No iPhone, enquanto procura vale o quadro guardado mais perto ou o último quadro
     bom; o "seeked" redesenha. O relatório v75 também mostrou o pré-arranque funcionando (relógio esperou 0 ms em todas as emendas) com o take entrando
     ~0,08 s adiantado → o pré-arranque começa 0,08 s antes do corte. O 🩺 passou a contar "soluços no play" (quadro de 60–150 ms) para medir o que sobrar.
342. LEGENDA = CLIPE DE TEXTO COM PALAVRAS (05/12): legenda automática do editor de vídeo é um clipe de texto com c.leg (palavras com tempo desde o começo do clipe),
     não um tipo novo — herda arrastar, aparar, camadas, dividir, desfazer e render. Tudo que corta/move um clipe de texto precisa levar as palavras junto
     (dividirEm reparte pelo MEIO de cada palavra; aparar à esquerda desloca). Saída para a IA só pelo assets/bw-legendas.js → bw-ia, só o SOM, depois do confirm() (vigia).
     Fonte nova no canvas: pedir pelo document.fonts.load e redesenhar quando chegar; peso real da fonte em PESO (auto: teste_video_legendas.py).
344. VOZ HUMANA NÃO SE SINTETIZA (dono, 05/12: "as risadas, todas bugadas… tudo que tem fala humana"): risada, plateia, burburinho e lugares com gente feitos por
     conta (pulso + formantes) soam robóticos e não há ajuste que salve. Esses sons são criados no ElevenLabs (conta paga da BW = uso comercial; nada de pacote de
     terceiros — a pasta E:\ADOBE ARQUIVOS do dono só deu as CATEGORIAS) e ficam em trends/sons/<id>-v1.mp3; assets/ve-sons-arquivos.js lista e baixa na 1ª vez
     (BWSonsArq.baixar, o único fetch do arquivo; vigia), o editor guarda no aparelho. ve-sons.js fica só com o que não tem voz (vigia recusa risada/plateia lá).
     Trazer arquivo do ElevenLabs: aqui a rede recusa elevenlabsusercontent e a CSP do site também → navegar a aba do navegador do dono para a URL do próprio
     arquivo com o token da sessão no #hash (location.href, sem passar pelo chat), baixar lá (mesma origem) e PUT no link assinado do Supabase. O bucket trends
     recusa arquivo grande (413, ~2 MB): música de 3 min é cortada em ~78 s numa fronteira de quadro do MP3 (0xFF Ex). Música do ElevenLabs sai com "Instrumental
     Off" por padrão — conferir se não veio cantada.
346. RECORTE LIVRE DO PDF (dono, 06/12): marcar os 4 cantos como a caneta da Adobe — o ponto entra ao SOLTAR (o dedo ajusta antes), a LUPA fica num canto
     da prévia com zoom 4× no ponto e foge para o outro lado quando o dedo está embaixo dela; o contorno é desenhado já ordenado (nunca cruza) e, no 4º ponto,
     os cantos viram TL·TR·BR·BL (ordenarCantos), a perspectiva endireita a página e giro/cortes/lugar zeram. Elemento com atributo hidden dentro de um
     contêiner cuja regra põe display:block precisa de regra própria [hidden]{display:none} (a lupa nunca sumia) (auto: teste_pdf_recorte.py).
355. LOTTIE: exportar só o que o formato desenha igual (forma, imagem) e ASSAR o movimento lendo o próprio motor quadro a quadro; texto vira imagem (camada de texto não toca no
     modo canvas do lottie-web); item que muda por dentro fica DE FORA e é listado antes de baixar. Conferir tocando no lottie-web de verdade, não só lendo o JSON.
367. CURVA QUE DÁ A VOLTA (matiz): os pontos são cíclicos (o fim liga no começo) e 0,5 = não mexe; nasce com 6 pontos no arco-íris (com 1 ponto só a
     linha inteira sobe). O efeito é pesado pela quantidade de cor do pixel (cinza fica de fora). Painel que serve a dois tipos de nó com "canal" (curvas
     y/r/g/b × matiz h/s/l) confere o canal ao desenhar (canalDe), senão o nó novo abre com o canal do outro e quebra.
370. Ajuste que vale "por cima de tudo" é aplicado no canvas FINAL, só dentro da área da foto e com o mesmo recorte da borda (cantos, papel rasgado) —
     fora dela é a moldura, que não se mexe.
376. CONEXÕES ENTRE CONTAS (10/12, ideia do dono): uma conta NUNCA lê user_data de outra. O que atravessa é uma CÓPIA ENXUTA em tabela própria
     (bw_conexoes = convite/ligação, bw_compartilhados = cartões), montada num lugar só (cartaoDe() em assets/bw-conexoes.js, campo a campo — vigia 7.8cx
     recusa valor, cliente e custos). Convite por link de uso único + ACEITE na conta de quem recebe (mostra nome e e-mail de quem convidou); qualquer lado
     desfaz e os cartões saem por cascata. No banco: RLS + permissão POR COLUNA (dono, convidado, situação e resposta só mudam por função definer que confere
     auth.uid()) — por isso nada de upsert (o ON CONFLICT exigiria UPDATE nas colunas travadas): ler, comparar e mandar só a diferença. Quem recebe guarda
     no APARELHO (ui_conexoes_cache, com o dono da sessão) e a agenda mostra como CAMADA À PARTE (externo, desligável; só na agenda da empresa);
     nada vira evento/lançamento dele. Tudo o que vem de outra conta entra na tela por esc(). Script que o layout.js carrega e depende do bw-sync.js
     espera o DOMContentLoaded (o bw-sync vem DEPOIS do layout na página). Texto colado por replace() em arquivo: conferir quantas vezes o alvo aparece
     (regra 109 de novo: o trecho da agenda entrou em duas funções e a segunda quebrou com "PJ is not defined").
386. APP ANDROID PEDIA LOGIN A CADA ATUALIZAÇÃO (dono, 11/12): o localStorage do WebView grava no disco com atraso e a atualização encerra o processo —
     a última chave de sessão (o Supabase troca o refresh token e recusa o velho) se perdia. Sessão do login no app vai também para o cofre nativo
     (BwCofre.java, SharedPreferences com commit(), só chaves "sb-", só com a janela no próprio site) pelo storage do createClient único (bw-sync.js
     cofreSessao: lê o cofre primeiro, grava nos dois, signOut apaga dos dois). Dado que não pode se perder num app que mata o processo não confia só no localStorage do WebView.
393. ACADEMIA COMO PLATAFORMA DE ENSINO (13/12/2026, pedido do dono + relatório do time de marketing): TODO o material é aberto sem conta (decisão do dono:
     "sem enrolação, fica a cargo do usuário prosseguir no login") — a conta é OPCIONAL e o convite diz claramente o que ela acrescenta (plano, tarefas marcadas,
     certificado, pergunta à IA). Logado: perfil (foto ≤ 36 KB em JPEG, objetivo, tempo, cursos), plano com %, sequência de dias e medalhas, tudo em acad_progresso.
     Tarefa = a experiência da aula; com k a tarefa é conferida na conta (1 item basta) e concluir a aula exige a tarefa. Dúvidas comuns com solução, link e pedido
     pronto (assets/academia-aulas.js, só dados); a pergunta à IA só por assets/academia-ajuda.js → bw-ia (vigia). CERTIFICADO de curso livre emitido pela
     BRIGHTWAY (sem CNPJ, decisão do dono), fundo branco, preto e dourado, logo da marca em evidência; base legal Lei 9.394/96 + Decreto 5.154/04, nunca "MEC"
     nem "diploma"; carga horária = 2× o tempo das aulas; só com todas as aulas e testes do curso.
394. MATERIAL PARA QUEM CHEGA DAS REDES (dono, 13/12: "sem enrolação"): o arquivo vem PRIMEIRO, com BAIXAR na 1ª tela e sem pedir conta/e-mail;
     propaganda e convite vêm DEPOIS. O link mandado nas redes (materiais.html?m=<id da aula>) já funciona antes do PDF existir (abre a aula aberta e avisa)
     e nunca precisa mudar. Página pública sem login segue o modo pelas variáveis --m-* (sem cor escrita: no PRETO E BRANCO as bordas brancas sumiam);
     CSS novo nunca dentro do <style id="bwAntiMoldura"> (regra 239 de novo — o primeiro "</style>" da página é o dele). Teste de download: PDF de
     verdade na pasta durante o teste (route.fulfill deixa o download do Playwright "canceled") (auto: teste_materiais.py, vigia).
395. QUEM DECODIFICA DIFERENTE DA PRÉVIA TEM DE SER CONFERIDO (feedback 13/12: vídeo salvo de cabeça para baixo, prévia certa): toda imagem que chega por um
     caminho diferente do <video> da prévia (motor/WebCodecs, cópia nativa, conversão) é comparada uma vez com o quadro do ORIGINAL desenhado pelo navegador
     (32 px, cinza, giros 0/90/180/270 com a proporção certa; só corrige se o girado for bem melhor e a imagem não for lisa) — corrige sozinho e anota no 🩺.
     Recurso que carrega da internet só quando aparece (foto de objeto realista) precisa de "pronto" ANTES do vídeo final: o render não espera nada que não
     peça. Teste do defeito = simular o aparelho errado (quadro virado no VEMotor) e conferir o ARQUIVO (auto: teste_video_giro.py).
401. RELATÓRIO DO DONO DE 14/12 (editor de vídeo no PC): (a) aviso de biblioteca (arquivos não achados) conta só a mídia DO PROJETO (noProj) — projeto novo não herda aviso; (b) item que vem de
     outra página por link (motions.html → video.html?motion=ID) já entra na linha do tempo, escolhido, com os ajustes abertos, e o endereço é limpo; (c) painel de CONTROLE mostra só o que está
     APLICADO no take (força, tempo, chaves) — a BIBLIOTECA mora na aba dela (efeitos que mudam no tempo = cartões "f:" na aba Efeitos); (d) motion de TELA CHEIA recebia W/s e a escala não fazia
     nada — motion com `tela` desenha no tamanho cheio e a escala encolhe o quadro; cor de destaque e fundo (cor ou SEM FUNDO) trocáveis (BWMotionsVitrine.pintar), letra do motion (_fonte) e
     🖼 PÔR MINHA MÍDIA ATRÁS (MOALVO); (e) pessoa de exemplo das prévias = o ASSISTENTE (icons/robo-bw.webp), animado, nunca pessoa nem boneco (auto: teste_video_trava_olho.py).
403. PESO DO EDITOR (medido com CDP, 14/12): abrir é leve (~1 s; 0,9% de script parado); o peso estava em coisas ANIMANDO sem ninguém olhar — prévias vivas da biblioteca (17% de script na aba Efeitos),
     janela MODELOS a 60 q/s, alças do BWLivre a 60 q/s, quadros de reserva das prévias recriados a cada chamada. Regra: animação de vitrine só roda enquanto o ponteiro anda por ela (PC: para 6 s
     depois), no máximo 20 q/s; nada de `return {novo canvas}` em função chamada por quadro. MOTION LEVE: tocando, cada elemento é desenhado em meia resolução a 15 q/s numa tela à parte (elemLeve);
     ⚡ RENDER DO ITEM guarda os quadros prontos na memória (ImageBitmap com transparência, teto 480 MB PC / 160 MB celular, chave = o item sem ini/trilha: mexeu, o render sai sozinho); o vídeo
     exportado desenha sempre de verdade (GRAV/RENDER). Medir antes de otimizar: Performance.getMetrics em janelas de 4 s por aba.
404. RENDER DO ITEM COMO NO PREMIERE (14/12): (a) BARRA na régua (.ve-rb: vermelho = sem render e motions leves desligado, amarelo = sem render tocando leve, verde = renderizado ou substituído); (b) o render
     fica GUARDADO NO APARELHO num banco PRÓPRIO (bw_video_render, quadros WebP; nunca subir a versão do bw_video — regra 94), lido sozinho ao reabrir, apagado quando o item muda ou sai do projeto, e fica FORA
     do backup no aparelho (refaz-se); (c) exportar só usa o render se a pessoa marcar (sai na qualidade do render: ≤ 720 px, 24 q/s); (d) RENDERIZAR E SUBSTITUIR (PC): item vira vídeo no lugar, com o original em
     c.orig para RESTAURAR — opaco = MP4 quadro a quadro; com transparência = WebM gravado em tempo real e CONFERIDO no pixel (perdeu a transparência = não troca). Mídia "rsa-" (com transparência) nunca vira
     proxy nem vai pelo motor; "rs-" não entra na fila de cópia. Entrada/saída suave do item já conta como transparência (por isso quase todo motion sai em WebM). Enter (PC) renderiza o que falta.
406. ÁREAS DE MÍDIA DOS MOTIONS (14/12, dono: "trocar as áreas por vídeos e fotos, como no Álbum 3D"): toda caixa grande de um motion de tela (≥ 10% da largura e 12% da altura, desenhada por caixa()/cartao() do
     bw-motions-lib.js) é uma ÁREA que recebe a mídia da pessoa (c.mo.midias = ids da biblioteca, em rodízio; c.mo.azoom; c.mo.aqtd nos motions de BWMotionsVitrine.qtd). O editor passa as fontes por window.__bwMoM
     e a biblioteca por window.__bwMoA — nunca guardar elemento/imagem dentro de c.mo (vai para o projeto e para a chave do render). Motion em que a caixa ANDA ou é desenhada em CÓPIAS (carrossel, grade, rastro,
     eco) fixa o número da área (A.fix / lista `uma`) — senão a foto troca de cartão a cada quadro. Motion novo com caixas: conferir na FOLHA com mídias numeradas (/tmp/folha/gera.py: 6 cores com número, 2 tempos).
     Vídeo numa área = player mudo próprio (MAV), solto 8 s sem uso, no máximo 8; render e exportação esperam por ele (mavPend dentro do pendRender; elemSoloOk no render do item).
     Toque na biblioteca chama addClip(m, null, T): modo que desvia a mídia (áreas, "atrás do motion") é tratado NO CLIQUE — a condição `em == null` dentro do addClip nunca valia no toque.
407. APP DA META PARA O DIRECT (14/12, docs/instagram-direct/RELATORIO-2026-12-14.md): app novo da Meta (2026) só tem o LOGIN UNIFICADO — exige portfólio
     empresarial (grátis, verificar depois), uma CONFIGURAÇÃO do Login do Facebook para Empresas (modelo da Meta: token de usuário do sistema, nunca expira) e a conta
     como Testador do Instagram ESCOLHIDA NA LISTA (digitar dá "Invalid id"; o convite se aceita em instagram.com/accounts/manage_access/). O token sai EAA… (Facebook,
     graph.facebook.com), não IGAA… (Instagram) — a mesma chamada em graph.instagram.com dá "Cannot parse access token". Função que recebe token colado: limpa espaços e
     detecta o tipo pelo prefixo (o dono diz só as 4 primeiras letras; nunca o token). Painel do app Claude não abre janelinha de login sozinho e corta tabela larga:
     passo com login/popup = no Chrome do dono.
408. MOVIMENTO E KEYFRAMES EM TODO ITEM (dono, 14/12: "aba de key frames para cada elemento inserido na time line… modelos prontos e o livre… pesquise como a Adobe faz e faça melhor"):
     os pontos c.kf valem para vídeo, foto, TEXTO e ELEMENTO/MOTION (texto: tamanho c.esc e giro em volta do centro; elemento: giro). Cada ponto pode ter `e` (como CHEGA nele: KFE suave,
     constante, acelera, freia, passa e volta, quica, salto) e `g` (veio de um pronto: e/m/s). Os PRONTOS são uma RECEITA em c.kfm {e, m, s, de, ds, vel, d}: kfRefazer troca só os pontos com g
     e nunca os livres; tudo() refaz quando a duração muda (a saída acompanha o fim); DIVIDIR vira tudo ponto livre. Pronto novo = UMA linha em KFIN/KFPRE/KFOUT (tempo 0…1). Ponto mexido
     pela pessoa (barra, arraste do ◆, velocidade) perde o g. Arrastar/pinçar na prévia com pontos naquele ajuste grava ponto na agulha (posPor). Da Adobe ficou a ideia (ponto por
     propriedade, interpolação por ponto, linha de pontos ao lado dos ajustes); nosso a mais: 3 passos prontos que se combinam, velocidade em palavras com a curva desenhada, sem menu
     escondido no botão direito. Faixa do celular e controle.html ganharam "Movimento" (regra 297) (auto: teste_video_movimento.py, teste_video_keyframes.py).
418. SÓ O TÍTULO (regra do dono, 16/12: "faça isso em tudo, varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem"): toda LISTA DE REGISTROS
     mostra só o título de cada item; a seta ▸ (ou o toque no título) abre o resto e ▾ ABRIR TODOS fica no aparelho (ui_so_titulo). Mecanismo ÚNICO no layout.js
     (BWSoTitulo): lista nova = UMA linha em LISTAS (página, item, título, o que fica à vista, seta = 1 quando o item é link ou campo de digitar) — nunca CSS/JS de
     colapso próprio na página. O helper só ESCONDE (classe bw-st-x) e redesenha sozinho depois de innerHTML (MutationObserver); o estado aberto/fechado fica FORA do
     HTML, por chave do item. Os testes antigos rodam com ele desligado (_sem_sri.py põe window.__bwSoTituloOff; só o teste_so_titulo liga com BW_TESTE_ST=1).
     Conteúdo dentro de <details> fechado tem getClientRects mas não recebe clique: no teste, abrir os details antes (auto: docs/testes/teste_so_titulo.py).
421. QUADRO DECODIFICADO NÃO SE JOGA FORA (17/12, 🩺 real: render de vídeo do WhatsApp "decodificou 30974, entregou 7696, recomeçou 153×", 54 s esperando quadro): o limite de entrega usava a
     folga de AGORA, que volta a 6 a cada pedido; quadros dados ao decodificador com a folga em 12–24 (aparelho lento) eram descartados, ficava um buraco e o decodificador recomeçava do
     quadro-chave — caro em vídeo de quadro-chave raro (WhatsApp). No render e tocando, o que foi DADO ao decodificador (ts ≤ fedUs) é entregue. Limite que decide "descartar" nunca depende de um
     valor que é reposto a cada pedido. Medir "recomeçou N×" e "decodificou × quadros do take" (auto: docs/testes/teste_video_render_wa.py: 15 → 2 recomeços, 2677 → 985 quadros).
     Junto: relatório 🩺 enviado vai com o RESUMO INTEIRO (antes o fim do resumo era cortado na 1ª parte); take maior que Full HD não passa pela conferência de pixel na emenda em nenhum
     aparelho (488 ms no Android com .MOV 4K, mesma causa da regra 341); takes da MESMA camada com pequena sobra (< 1 s) encostam (o render desenhava os dois).
423. EDITOR DE FOTOS SEM AMARELO (21/12, dono): destaque branco em qualquer modo. Causas de amarelo que sobra: --bw-ambar vem do modo, e a pele global dos botões
     (brightway.css, html.bw-foco) pinta por NOME de classe (.pr-bt, .ed-b, .pg-bt…) com !important: classe nova pode herdar moldura sem querer. Fundo branco pede
     letra ESCURA (branco no branco sumiu em PRONTO). CSS novo vai no ÚLTIMO <style> da página: o primeiro (bwAntiMoldura) é apagado ao abrir. teste_fotos_compacto mede.
424. LOGIN E SENHA (21/12): link de "esqueci a senha" NÃO pode usar PKCE — o e-mail abre em outro navegador (app do iPhone → Safari) e lá não existe o código
     guardado: a senha não salvava. O pedido vai direto em /auth/v1/recover (sem code_challenge), volta em login.html?recuperar=1 com a sessão no #, que é tirada do endereço
     antes de carregar as bibliotecas. PKCE continua ligado para Google e login. usuarioAtual() precisa devolver app_metadata/user_metadata (sem isso CRIAR SENHA do Google nunca
     aparecia). Supabase SEM SMTP próprio só manda e-mail para quem é da equipe do projeto. Teste: teste_login_senha (biblioteca real + servidor falso).
338. lista compartilhada entre projetos (mídia) é filtrada pelo projeto em TODO lugar que lista ou trabalha em cima dela (biblioteca, preparo, cópia, decupagem) — filtrar só a tela deixa o trabalho de fundo rodando na mídia dos outros. Trocar de projeto redesenha a biblioteca (regra 140).
380. antes de tirar um jeito de entrar, CONTAR no banco quem só entra por ele (auth.users → providers + senha vazia) e dar a ponte (entrar uma vez → criar senha).
381. trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
396. medição de visitante é SÓ contador agregado (upsert n+1 por dia/código/evento), por função definer com lista fechada de eventos, regex no código e teto diário — nunca linha por visita nem identificador; o arquivo que mede é separado do que desenha a página (materiais.js continua sem rede).
417. (EDITOR DE VÍDEO, 18/12, 🩺 Android: app fechou no render e o projeto não voltou) projeto guardado no aparelho só se grava DEPOIS de terminar de abrir o que estava guardado (um guardar() no começo grava o projeto vazio por cima). Gravação importante vai "strict" e na hora em visibilitychange/pagehide e antes do render; erro de gravação nunca fica calado (aviso + 🩺). Tudo que tira takes ao abrir (mídia sumida) guarda antes uma cópia de segurança. No celular, nenhum player da prévia fica aberto durante o render (teste_video_queda).
432. (22/12/2026, auditoria de segurança) **LOGIN, ROTINAS E PRIVACIDADE.** (a) Edge Function chamada pelo pg_cron só roda com chave que NASCE e FICA no Vault do banco
  (conferida por função só do service_role): ninguém digita segredo; sem chave = 401 antes de ler qualquer dado, e a resposta nunca traz e-mail nem conta.
  (b) Ligar "Confirm email" no Supabase só DEPOIS de a tela de login saber mostrar "abra o e-mail" e reenviar. (c) App Android: sessão e chaves (Local Storage do
  WebView) fora do backup do Google; projetos (IndexedDB) continuam. (d) Empresa nova que recebe dado de usuário = entra na privacidade.html na MESMA entrega
  (a Anthropic ficou 11 dias sem aparecer). Susto: `docs/PLANO-INCIDENTE.md`.
433. (22/12/2026, prints do dono) **FOTO COLAGEM NO CELULAR = molde do editor de fotos** (assets/colagem-cel.js, classe html.fc-cel até 1100 px). Tela fixa: barra fina,
  colagem no espaço que sobra (medir() lê o palco de verdade, nunca uma % da altura), UM painel baixo, ícones embaixo; painel redesenhado por innerHTML chama
  BWColCel.grupos(caixa) no fim. (a) O ＋ da foto é um input de arquivo de verdade por cima do desenho, REAPROVEITADO entre os redesenhos (apagar o input com a galeria
  aberta perde a foto). (b) Trocar foto: esvaziar o lugar ANTES de importar, senão a nova entra também no 1º vazio. (c) Medir ao redimensionar usa o desenho ANTERIOR
  (GEO) com a grade nova: conferir se a célula ainda é polígono. (d) Sem texto de explicação nos painéis (dono: "tire os textos"). Teste: teste_colagem_celular.py.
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
436. **FOTO COLAGEM: ESCOLINHA (`colagem-escolinha.js`, 22/12, dono: "crie um tipo chamado Escolinha", "use só as capas e logos, sem utilizar as pessoas").** (a) Cliente vira ASSUNTO da
  colagem num arquivo próprio (itens, fundos, modelos), só com a logo original como arquivo e o resto desenhado; nunca foto de elenco, nem marca de emissora ou patrocinador, nem dia e horário fixo
  (muda: fica "DIA E HORÁRIO"). (b) A logo é um ITEM trocável (`esclogo`), guardada em `ui_colagem_logo`, só no aparelho; toda arte com logo usa esse item. (c) Texto amarelo não vai sobre fundo
  amarelo; título não encosta em antena, pontinhos nem logo: conferir na FOLHA com letras reais. (d) Drive pelo conector: consultar UMA pasta por vez (`parentId = X`); duas com "or" ou `ancestors`
  voltam vazias. Teste: teste_colagem_escolinha.py.
439. **RESPOSTA DO ASSISTENTE EM PDF e OLHO × PREÇO PÚBLICO (22/12, dono: "faça uma pesquisa e gere um arquivo de texto pdf").** (a) `assets/bw-resposta-pdf.js` (pdfMake, carregado só na hora, tudo no
     aparelho): botão 📄 PDF, "… e gera um PDF" e "transforma em PDF" (a última resposta, sem pesquisar de novo). A palavra PDF sai do pedido antes da busca; "me lembra de mandar o pdf" continua tarefa.
     (b) iPhone: navigator.share depois de uma espera longa dá NotAllowedError → o arquivo fica guardado e o próximo toque compartilha na hora. (c) O olho de privacidade tapava os R$ da PESQUISA:
     conteúdo público leva a classe `bwg-pub` (layout.js não mexe). (d) O fechar.py NÃO sobe o ?v= de script carregado por outro .js (bw-agente no layout.js): conferir à mão. Teste: teste_agente_pesquisa_cartao.py.
441. LEITOR DE PDF (23/12, dono: "o nosso sistema consegue servir de leitor padrão?"; assets/pdf-ler.js, aba 📖 LER): (a) barra GRUDADA no topo cobre o que o
     scrollIntoView acabou de mostrar (a ocorrência da busca ficava escondida embaixo dela) — depois de rolar, descontar a altura da barra e, na busca,
     centralizar a MARCA, não a página; (b) pdf.js 4 não tem mais `convertToViewportRectangle` (usar `convertToViewportPoint` nos dois cantos) — o erro
     só aparecia ao buscar; (c) no celular o cartão da página deixa a folha com 70% da tela: leitor abre em TELA CHEIA quando a tela tem menos de 700 px;
     (d) PDF grande: desenhar só as páginas perto da tela e SOLTAR as distantes (canvas.width = 0), senão o celular derruba a página; (e) folha deitada no
     meio do documento: a largura da tela vale para a 1ª página e o quadro rola para o lado (com centro por flex a parte esquerda ficava inalcançável);
     (f) a senha do PDF é usada na hora e o campo é limpo — nunca guardar. PDF de fora entra por `__pdfLer.abrir(arquivo)` (auto: teste_pdf_ler.py, vigia 7.8y2).
442. (23/12/2026, dono: "crie uma regra de testes com aplicações de efeitos, cor e etc nos takes e áudio para tentar identificar anomalias deste tipo") **EDITOR DE VÍDEO — MATRIZ DE FERRAMENTAS ×
  TAKES × ÁUDIO.** `docs/testes/teste_video_matriz.py` liga cada ferramenta num take sem simetria e compara o mesmo instante TOCANDO, PARADO e no ARQUIVO; no som, compara o play com o arquivo.
  (a) Toda entrega do editor que mexe em imagem ou som roda `--rapido`; mudou motor, cor, transição, som ou render = matriz inteira. Entra no fechamento junto com `teste_video.py`. (b) Ferramenta
  nova (efeito, cor, forma, transição, som) = caso novo na matriz NO MESMO DIA, sozinha e combinada com cor. (c) Vermelho não se resolve afrouxando a régua: primeiro ver o quadro dos três lugares; só
  é falso alarme com a causa escrita ao lado do ajuste. (d) Teste novo para um bug só vale depois de REPROVAR no código velho (`git worktree` da versão anterior + `RAIZ_TESTE=<pasta>`). (e) Ela não
  substitui celular de verdade nem cobre iPhone, HEVC, foto como take, tela dividida, transição entre camadas, recorte por IA, textos e motions: dizer isso no relatório. (f) Primeiro achado (v141): take que SAI na transição
  tem player só de som no PC e ficava PRETO com a agulha parada — quem desenha take fora da vez pede o quadro ao motor (`quadroSaida`), nunca só ao player.
445. ABERTURA DAS FERRAMENTAS (23/12/2026 22h45, dono com vídeo do Xiaomi: "carrega bugado versões antigas e depois abre a versão nova"; assets/modos.js):
  o HTML de base de cada ferramenta aparecia cru por 2–3 s no celular (sem menu, com textos antigos) até o código da página reescrevê-lo — parecia "versão velha".
  (a) Cortina no `modos.js` (que toda página carrega no <head>): `html.bw-abrindo body{visibility:hidden}` até o DOMContentLoaded + 1 quadro, trava de 7 s, volta do
  histórico abre na hora. `opacity:0` + `pointer-events:none`, nunca `display` nem `visibility` (com `visibility:hidden` o navegador não baixa a fonte do texto escondido: ela chegava depois de a
  cortina abrir, a página redesenhava atrasada e um teste de toque passou a falhar 1 em 4 — achado na mesma noite). (b) HTML de base de página nova = só o que continua valendo depois do
  código; texto provisório não. (c) Régua: `docs/testes/medir_desempenho.py` (peso, tarefas longas e o que roda com a página parada/escondida) e `teste_abertura.py`.
  (d) Relógio ou laço de desenho só existe enquanto há o que mostrar: liga quando começa, desliga quando acaba e com a tela escondida (achados: roda da página principal a
  60 q/s parada; estado do ao vivo 4×/s sem transmitir).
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
450. **Foto grande guardada entra REDUZIDA e preparada fora da tela — `createImageBitmap(blob, {resizeWidth|resizeHeight})`, nunca do `<img>` (24/12/2026, medição pedida pelo dono depois da
  regra 449: Álbum 3D com 18 fotos de 12 MP abria em ~12 s; Telas em movimento só +0,6 s).** Desenhar a foto inteira no canvas faz o aparelho abri-la em tamanho cheio NO MEIO do desenho
  (aparecia como `restore` no medidor); `createImageBitmap(<img>, …)` abre do mesmo jeito, travando a tela — só a partir do ARQUIVO (blob) o trabalho sai da frente. Pedir UM lado só (a
  proporção vem da foto) e, se a imagem voltar deitada ao contrário do `<img>` (orientação da câmera ignorada), ficar com o `<img>`. Uma por vez (fila), `m.el` vazio até chegar, redesenho
  agrupado, e o GERAR VÍDEO espera a fila. Medidor: `docs/testes/medir_abertura_midia.py`; teste: `teste_album_abertura.py` (12 fotos de 12 MP: 2,4 s). NÃO medido: ferramentas que só leem a
  lista de projetos na abertura (motion, 3D, reels, criador, press kit, gravador). Área: álbum 3D.
451. **Botão na cor de destaque: fundo `--m-dest` SEMPRE com letra `--m-tinta`; letra NA cor de destaque usa `--m-dest-txt` (25/12/2026, dono no iPhone: "texto não aparece" na página de conteúdos, modo
  PRETO E BRANCO).** O botão novo usava o destaque no fundo e `#111` fixo na letra: preto sobre preto. Medindo os 37 modos em 5 páginas apareceram 49 casos ilegíveis: o próprio modo escolhia letra
  branca sobre verde/laranja/rosa claros (agora `tintaDe` em modos.js exige 3:1), rótulo colorido pequeno sobre branco (usar `--ct`, que escurece no fundo claro), letra na cor do destaque sobre fundo
  claro (`--m-dest-txt`, 4,6:1), texto do menu na cor da 2ª marca (`--m-menu-dest`). Página fora dos painéis NÃO usa a classe `.hero` (os modos de vidro põem moldura nela). Página de visitante nova
  entra em `PAGS` do `docs/testes/teste_contraste_paginas_publicas.py`, que mede contraste, corte e quebra em todos os modos, 390 e 1280 px. Área: visual e modos.
453. **Erro num `<link>` do nosso CSS nem sempre é defeito nosso; e "revoke … from public" não tira do visitante (27/12/2026, revisão de segurança pedida pelo dono: "corrija e sane tudo").** (a) O
  `brightway.css` tem `@import` de fonte do Google: com a fonte bloqueada (bloqueador de anúncio, rede de empresa) o Chrome dispara `error` no `<link>` inteiro, o `bwSocorro` (regra 448) recarregava a
  página 2 vezes e o link de ESQUECI A SENHA, que vive só na memória, se perdia ("o link venceu"). Agora o socorro ignora CSS que carregou (`a.sheet.cssRules.length`) e nunca recarrega com `__bwRec`.
  Quem achou foi o `teste_login_senha.py`: ele não estava na lista de testes da entrega que criou o socorro. Mudou algo que entra em TODA página → rodar também o teste de login. (b) No Supabase a
  permissão das funções é dada DIRETO ao `anon`: para fechar, escrever `from public, anon`. Vigia 7.11. Área: login e segurança; Supabase.
454. **Verificação em duas etapas (login, 27/12).** (a) O QR que o Supabase devolve é um SVG cru: um "#" de cor corta a imagem no `src`. Sempre recodificar com `encodeURIComponent` a partir do `<svg`. (b) Senha certa NÃO é login completo: todo caminho que entra (senha, volta do Google, link de nova senha, volta do app) passa por `auth.faltaCodigo()` antes de seguir, e o `bw-sync.js` não conta como logada a sessão que ainda espera o código. Caminho novo de entrada = mesma checagem. (c) Desistir na tela do código sai só deste aparelho (`scope: local`). Teste: `teste_duas_etapas.py`.
455. **Duas etapas valem no SERVIDOR, não só na tela (Supabase, 27/12).** Conta com aparelho cadastrado só passa com a sessão completa (aal2). (a) Tabela nova com dado da conta: além das regras de dono, `create policy "duas etapas" on public.X as restrictive for all to authenticated using ((select public.bw_sessao_forte())) with check ((select public.bw_sessao_forte()))`. (b) Função `security definer` que age pela conta: usar `public.bw_uid()`, nunca `auth.uid()`; sem o código ela devolve vazio e a função tem de recusar quando vier vazio. (c) Balde novo com arquivo privado: incluir na regra "duas etapas" de `storage.objects`. (d) SQL que mexe em permissão leva a prova dentro da mesma transação (contar antes, contar depois, `raise exception` se mudou): falhou, desfaz sozinho. Excluir conta e restaurar backup nunca são chamadas na prova. Vigia 7.12. SQL: `2026-12-27-duas-etapas.sql` e `-parte2.sql`.

## Pendências abertas (13)

- [ ] (23/12) BW PDF → 📖 LER: dono abrir um PDF de verdade no celular e no PC (rolar, pinça, buscar uma palavra, tela cheia, PDF com senha) e dizer o que falta para virar o leitor do dia a dia.
- [ ] (11/12) APP ANDROID: instalar o .apk novo (pode pedir login 1 vez) e, na próxima atualização, conferir que continua logado.
- [ ] (11/12) DOMÍNIO bwhubpro.com.br — FASE 2 (virada): (a) Claude: app do PC 1.9.87 aceitando os dois endereços (pacote de hoje) e esperar 2–3 dias os apps se atualizarem; (b) criar o
      arquivo CNAME + ligar HTTPS no GitHub Pages (Settings → Pages; precisa do dono logado), trocar Site URL do Supabase, origem do Google OAuth, server.url do Android, SITE das funções
      (links de e-mail), security.txt, textos do site e manifestos; avisar os usuários (entrar de novo; o que é só do aparelho não acompanha → Backup no aparelho). Dono: ativar o token de
      2 etapas no Registro.br. BW Produções passa a bwhubpro.com.br/bw-producoes até ter domínio próprio.
- [ ] (11/12 16:30) GOOGLE PLAY — configuração do app 11/11 CONCLUÍDA (ficha com as 10 imagens e marcação de IA, login do revisor, Público-alvo 18+ com bloqueio de menores, Segurança dos dados enviada). Conta de revisor brightwayhubpro+revisor@gmail.com criada pelo dono e deixada PRO sem prazo (bw_planos, obs 'revisor Google Play'). Faixa Testes fechados - Alpha com Brasil e lista Testadores BW (22); versão 1.0.219 (.aab) ENVIADA PARA REVISÃO em 11/12 16:45 (até 7 dias). 18/12 21:30: APROVADO e no ar para testadores desde 11/12 17:12 (Alpha, 1.0.219, Brasil, lista Testadores BW 22), mas 0 testadores participando — o Google não avisa ninguém. Falta: dono mandar o link de adesão (play.google.com/apps/testing/com.bwaudiovisual.bw) aos 22; 12 aceitarem e instalarem; 14 dias com eles; 23/12 00:15: .aab 1.0.309 (run 309) ENVIADO PARA REVISÃO no Alpha; 22/12 19:31: 1.0.306 APROVADO e no ar; lista com 27; 19/12 10:55: .aab 1.0.289 (run 289) ENVIADO PARA REVISÃO no Alpha, notas pt-BR (dono: 'faça isso'); lista agora com 24; depois Candidatar-se à produção.
- [ ] (11/12) LOGIN: 12 contas ainda entram só pelo Google — avisar esses usuários para entrar pelo link "Minha conta foi criada com o Google" e CRIAR SENHA; quando zerar, desligar o provedor Google no Supabase e tirar o link. (A conta de e-mail sem confirmar foi liberada por SQL em 11/12 12:22, com o "pode liberar" do dono.)
- [ ] (02/12 16:58, dono: "depois testamos") DEPURAÇÃO USB DO XIAOMI MI 11T PRO: o PC enxerga o aparelho em chrome://inspect mas fica "Offline — Pending authentication" (o celular não mostra a janela "Permitir depuração USB?", mesmo revogando autorizações e reconectando). Tentar depois: ligar "Depuração USB (Configurações de segurança)" com conta Mi logada e chip, modo USB "Só carregar". NÃO é necessário para o editor: o caminho é o 🩺 da versão 72. O Claude só OLHA o Chrome do PC (não clica) e chrome://inspect não abre pelas ferramentas de navegador — os cliques são do dono.
- [ ] (02/12) EXPORTAR MAIS RÁPIDO: dono fazer ↻ ATUALIZAR e exportar um projeto real; dizer o tempo. Para comparar o export com o Filmora, entrar na conta do Filmora (ele pede login para exportar) e exportar os mesmos 40 s em 1080p.
- [ ] (01/12) BACKUP NO APARELHO: dono fazer um backup com senha no PC (pasta num HD/pen drive) e outro no iPhone; restaurar num navegador limpo para conferir.
- [ ] (01/12) GOOGLE DRIVE/DROPBOX para o backup: só depois do domínio próprio (o Google pede página inicial e política no domínio verificado) + aprovação do app.
- [~] (01/12) PLANO DE RECUPERAÇÃO DO SISTEMA (docs/PLANO-RECUPERACAO.md): chave Android no Drive FEITO; dono pôr a senha dela no gerenciador de senhas e um pen drive, ligar 2 fatores nas contas e decidir a cópia do banco fora do Supabase.
- [ ] (01/12) SEGURANÇA — decidir: cópia do backup FORA do Supabase (repositório privado + 2 segredos, ou plano Pro), SMTP próprio (✓ FEITO 21/12: Gmail da BW, 30/hora, testado pelo dono; antes 2 e-mails de
      cadastro por hora), 2 fatores (MFA), plano Pro antes de vender. Dono: abrir Minha conta → Meus backups e conferir que a cópia de hoje aparece.
- [ ] (24/11) APP ANDROID: dono abrir audioevideobw-eng.github.io/baixar no Android, tocar em BAIXAR O APP ANDROID (.APK), permitir a instalação, entrar
      com e-mail e senha e testar: editor de vídeo (importar, exportar → compartilhar), câmera/microfone (Tio Cláudio), editor de fotos. Para as
      atualizações instalarem por cima sem desinstalar: cadastrar a chave de assinatura (Claude gera e explica — 2 segredos no GitHub).
- [ ] (18/11) APLICATIVO BW REELS: dono abrir o atalho "BW Reels" (rodar CRIAR-ATALHO.bat uma vez), ENTRAR com a conta, abrir o QUADRO,
      fazer um RENDERIZAR NO PC por dentro do app e testar LEGENDAS; dizer se o login pelo Google funcionou na janela.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 23/12/2026 21:38 · Claude: Claude (dono: 'termine esta parte… faça seu próprio relatório e testes profissionais atrás de erros… publiquem em seguida'): REC BW MESA fechada — PRÉVIA antes do corte (toque escolhe, CORTAR/Enter põe no ar), VOLUME por fonte, 4 CENAS (fonte, PIP, GC e logo). CAÇA A ERROS: (1) segurança — o painel de controle montava HTML com o que o outro aparelho mandava; agora só ajustes de lista fixa, por texto; (2) o celular derrubava a ligação que ainda se formava a cada 'oi' repetido (trava de 9 s); (3) comandos e identificadores conferidos por formato e faixa. teste_gravador: 115 conferências, 0 falhas (comandos tortos, estado malicioso, código repetido, 7ª fonte, tirar fonte no ar, religar celular). Regra 443. Relatório docs/relatorios-area/2026-12-23-plataforma-rec-bw-ao-vivo-controle-mesa.md. NÃO provado: aparelhos, OBS e canal de avisos reais.
- 23/12/2026 22:57 · Claude: Claude (dono, com vídeo do Xiaomi: 'carrega bugado versões antigas e depois abre a versão nova… teste de otimização do app'): ABERTURA — cortina no modos.js: o HTML de base das ferramentas não aparece mais cru (era a 'versão antiga' de 2–3 s); fica um sinal de carregando até o código da página rodar, com trava de 7 s. DESEMPENHO medido nas 84 páginas (medir_desempenho.py novo): roda da página principal parada deixa de desenhar a 60 q/s (20/s, zero escondida); relógio do ao vivo do REC BW só transmitindo. teste_abertura.py novo (10 páginas em rede lenta, 0 quadro cru). Regra 445. Relatório com achados e 3 propostas que esperam o 'sim' (sw.js cache primeiro para arquivo com ?v=, modelos da colagem sob demanda, assistente depois da abertura): docs/relatorios-area/2026-12-23-plataforma-desempenho-abertura.md. NÃO provado: aparelho do dono.
- 24/12/2026 00:07 · Claude: Claude (dono: 'sim' às 3 propostas de desempenho): (1) sw.js — código com versão (.js/.css com ?v=) sai do aparelho na hora e é conferido na rede por trás; páginas continuam rede primeiro; guarda-volumes próprio que não é apagado a cada publicação e joga fora as versões antigas do mesmo arquivo. No teste, com a rede a 0,6 s por arquivo a página principal monta em 0,1 s na 2ª abertura; arquivo mudado sem subir o ?v= aparece na abertura seguinte. (2) Foto colagem — a maior travada ao abrir era o 'grão' das 8 fotos de exemplo (um seno por ponto): virou conta de inteiros e cada foto só é desenhada quando usada (860 → 116 ms de código no celular imitado). (3) O assistente entra depois que a página abriu e o aparelho ficou livre. CORTINA corrigida: esconde com opacidade em vez de visibility (com visibility a fonte só baixava depois e a página redesenhava atrasada; um teste de toque falhava 1 em 4). teste_sw.py novo. NÃO provado: aparelho do dono.
- 24/12/2026 07:49 · Claude: Claude (dono no iPhone e no Android: Foto colagem 'fica na tela sem nada por pelo menos 10 segundos até carregar', 'os modelos ficam pretos', 'o problema está no carregamento inicial'): ACHADO — a colagem abria (decodificava e reduzia) TODAS as fotos e vídeos guardados no aparelho e a música ANTES de montar a tela, e desenhava as 169 miniaturas de modelo 3–4 vezes. Por isso no Safari (sem fotos guardadas) abria na hora e no app instalado não. Agora a tela monta primeiro, as fotos entram depois (as da colagem na frente) e só as miniaturas que aparecem são desenhadas. Medido com 18 fotos de 12 MP e processador 4× mais lento: tela em 1,7 s (antes as fotos seguravam 6,5 s a mais). teste_colagem_abertura.py novo. Regra 449 (e correção de rumo: o service worker das regras 447/448 não era a causa deste sintoma). NÃO provado: aparelhos do dono.
- 25/12/2026 20:35 · Claude: Claude (dono no iPhone, com tela: página de conteúdos com botão preto sem letra, 'conserte a parte preta', 'texto não aparece', 'revise os modelos e veja se os textos estão sem quebra e com o fundo correto'): BOTÕES 'Tocar com som' e 'CRIAR MINHA CONTA' com a letra na cor certa do modo. Revisão medida nos 37 modos × 5 páginas públicas (Academia, Materiais, Todos os materiais, Downloads, Baixar), 390 e 1280 px: 49 casos ilegíveis → 0; sem texto cortado nem botão quebrado. Correção na raiz (modos.js: letra sobre o destaque e letra na cor do destaque sempre legíveis), rótulos coloridos no fundo claro, menu do ÍNDIGO, moldura sobrando em Downloads. teste_contraste_paginas_publicas.py novo; teste_materiais.py estava velho e foi atualizado. Regra 451. NÃO provado: aparelho do dono; as outras páginas do app não foram medidas com o teste novo.
- 27/12/2026 10:10 · Claude: Claude (dono: 'Corrija e sane tudo'): REVISÃO DE SEGURANÇA. Achado e consertado: com a fonte do Google bloqueada, o socorro recarregava toda página 2 vezes e o link de ESQUECI A SENHA se perdia; agora só recarrega quando o arquivo é mesmo nosso e nunca com o link na mão. Vigia 7.11 e regra 453. NÃO provado: aparelho com bloqueador de verdade.
- 27/12/2026 10:38 · Claude: Claude (dono viu as telas e disse 'sim', 10h35): VERIFICAÇÃO EM DUAS ETAPAS na conta. Minha conta: ligar com QR ou chave, aparelho de reserva e desligar com código. Entrar por senha, Google ou link de nova senha pede os 6 números de quem ligou; quem não ligou entra como antes. Regra 454, teste_duas_etapas.py. NÃO provado: autenticador e conta de verdade.
- 27/12/2026 11:15 · Claude: Claude (dono: 'sim', 11h12): SUPABASE — duas etapas também no servidor (docs/sql/2026-12-27-duas-etapas.sql). Conta com aparelho cadastrado só lê e grava os dados sincronizados, e só é administradora, com o código. Provado na mesma transação: só a senha = 0 linhas; com o código = tudo; conta sem duas etapas = igual. Dono ligou na conta dele, com aparelho de reserva, e entrou com os dois.
