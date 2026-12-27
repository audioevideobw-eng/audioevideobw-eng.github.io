# Visual, layout, modos de aparência, botões, avisos e listas

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Padrões únicos do ecossistema: modos de aparência por variáveis, botões de vidro que acendem, um aviso só no meio da tela, setas de abrir/fechar, 'só o título' nas listas, galerias de ícones de app, acesso rápido. A regra mãe: antes de criar classe/atributo comum, procurar se já existe; e nunca cor escrita no código.

**Arquivos principais:** assets/layout.js, assets/brightway.css, assets/modos.js, assets/modos.css, assets/bw-so-titulo.js, assets/bw-tour.js

## Regras e erros já vividos nesta área (74)

2. Mensagem "✓ salvo" aparece DEPOIS do re-render, não antes (auto para fixos).
11. Toda página nova carrega brightway.css + layout.js (menu lateral) — exceções: login, cadastro, baixar, privacidade, painel (auto).
13. Nenhum estouro horizontal em 390 px (grades com `min-width:0`) (auto parcial — conferir no navegador).
14. Nenhum id repetido no HTML (auto). Selo LOGADO aparece no topo e no menu (auto: layout copia #userBox).
15. Botões de acesso = galeria com ícone + PALAVRA-CHAVE, sem texto pequeno (auto).
16. Ícones do app quadrados e do tamanho declarado no manifest; imagens binárias (auto).
27. AVISOS (layout.js): o sino lê só dados do aparelho (já sincronizados) e nunca envia nada sozinho; link de presença do LEMBRAR EQUIPE
    passa por BWSync.registrarAgora (regra 26).
25. FEEDBACK: botão ENVIAR FEEDBACK no menu e no topo (layout.js, todas as páginas) grava em public.bw_feedback (RLS: cada conta só o seu,
    não dá para enviar em nome de outro; ADM vê todos e muda status; gatilho põe o e-mail real da conta e limita 20/dia). Lista em configadm.html (so-admin).
58. Botão que muda a CONDIÇÃO de algo (finalizar, recebido, pago, aprovado…) usa a animação comum do layout.js (BWConcluir): o ouvinte
    reconhece data-fin/data-agd/data-pago/data-pg/__togglePago/data-a="st"; botão novo usa data-bw-status="ok|volta" + data-bw-msg + data-bw-id,
    e o cartão/linha leva data-bw-card="ID" (para acender em verde mesmo depois do redesenho/troca de aba). Voltar atrás = sem confete.
    Cores das condições em .tag: up verde (feito/recebido/pago), dn vermelho (não recebido/não pago), mid âmbar (andamento), azul
    (confirmado), cinza (orçamento). A AGENDA (.ag) faz a própria festa — o ouvinte ignora o que está dentro dela (auto: teste_concluir.py).
63. AGENTE (assets/bw-agente.js, carregado pelo layout.js em todas as páginas menos as públicas): nada é gravado sem ✓ LANÇAR (a não ser
    "lançar sem perguntar" ligado pela pessoa); grava pelos formatos das páginas (casa_orcamento c0–c4, casa_contas c0–c3, neg_fluxo c0–c3,
    agenda_tarefas, neg_eventos[].gastos) com antesDeSalvar; a IA recebe só a frase + data + nomes de eventos; "quanto gastei" é calculado
    no aparelho. Fala com número de hora ("às 10") NÃO é valor; sem valor dito = cartão para completar, nunca grava 0 (auto: teste_agente_leitor.py).
80. Personagens novos (prontos ou montados) passam pelo MESMO `svgPersonagem/animarPersonagem` dos 3 motores; teste conta os prontos (19)
    e anima o montado na prévia. Lista de cartões no celular: texto dos botões quebra linha (estourava).
96. Painel de ferramenta com muitas seções: cada seção tem SETA (título com data-seta="chave" — layout.js BWDobras; antes de criar atributo/classe "comum", procurar se o nome já existe: data-dobra já era do Início e o seletor novo quebrou as seções de lá no teste) e as pouco usadas começam
    fechadas (data-seta-padrao="fechada"); a seção se abre sozinha quando a pessoa acabou de criar algo nela. No teste, clique na seta antes
    de mexer no que está dentro (elemento escondido não recebe clique).
116. PJ E PF NÃO SE MISTURAM (decisão do dono, 20/11): empresa = chaves neg_* (+ mkt_*), casa = casa_* e inv_*. Toda tela que LISTA, SOMA ou CRIA
     lançamento trabalha num ambiente só (<html data-amb="pj|pf">, ?a=pj|pf, último usado em ui_amb): LANÇAMENTOS (abas PJ | PF; criar() recusa
     destino do outro ambiente; "para onde foi" só dentro do ambiente), PAINEL FINANCEIRO (PAINEL PJ | PAINEL PF), AGENDA (data-amb na caixa;
     tarefa nova leva `amb`; tarefa antiga vai pela categoria: Pessoal/Casa/Saúde = casa). Nenhuma chave nova. Link para LANÇAMENTOS/PAINEL
     sempre com ?a= do ambiente de quem chama. Cor: empresa azul #4C8DFF, casa verde #2FD08A (variáveis --amb no brightway.css).
     Teste de independência = FOTO DO TEXTO das chaves do outro ambiente antes e depois de lançar (docs/testes/teste_ambientes.py) (auto: vigia 7.8c).
120. MODOS (assets/modos.js + modos.css; decisão do dono, 20/11): modo novo = UM item na lista MODOS do modos.js (id, nome, grupo, base, cores, fx;
     modo de vidro em outra cor = uma linha vidro(...); a escolha é POR APARELHO, decisão do dono) —
     nunca regras de cor por modo espalhadas no CSS. As cores chegam às páginas pelas variáveis que elas já usam (--navy/--gold/--txt…,
     --bw-*) e pelas --m-*; cor nova em página nova = usar variável, não cor escrita. O modo DARK não põe data-modo (a página fica como sempre).
     Modo CLARO só clareia o miolo das páginas da lista CLARO_OK (ajustadas e conferidas no olho); nas outras e nos editores o miolo fica escuro.
     A escolha é só do aparelho (ui_modo, ui_modo_fx, ui_modos_meus) e a imagem da marca é lida no aparelho — nada vai para a conta (auto: vigia 7.8d).
     modos.js fica no <head> de TODA página (auto); página nova gerada por script → pôr no molde também.
121. Regra de modo com seletor mais forte que a regra do estado (.amb-aba no modo claro × .amb-aba.on) apaga o estado: escrever com :not(.on).
     Regra larga tipo ".wrap a{color}" pinta botões que são links (texto sumiu no botão principal). Animar background-position só no eixo X
     (keyframe com o Y explícito) — a linha de luz do topo subia para o meio do título. Efeito em tela = um canvas só, poucas partículas, parado
     com a aba escondida e com "reduzir movimento"; borda de luz por conic-gradient + @property (sem suporte, vira borda parada — aceitável).
122. Página SEM o menu (painéis: header + .hero + .card com cor escrita no próprio arquivo) não acompanha o modo só pelas variáveis: fundo de cartão
     em rgba/hex fixo fica escuro no modo claro. Regras do modo para essas páginas ficam num bloco só do modos.css (PAINÉIS) e o teste percorre
     TODOS os modos em cada painel (teste_modos.py). Gráfico em canvas lê a cor por window.__cv("--var", padrão), nunca cor escrita.
123. Tema "de jogo/filme/marca famosa": nunca usar nome, letreiro, personagem, mapa ou logo de terceiros (nem "parecido"). Fazer tema ORIGINAL de
     gênero (corrida, tático, arcade, fantasia…) com nome próprio; dizer isso ao dono numa frase. Cenário de modo no Início = fx de CSS no
     .hub-palco (::before livre) com seletor mais forte que o do vidro+neon.
140. Função que ENTREGA algo para uma lista tem de redesenhar a lista: trazerCriacao punha o clipe na linha do tempo mas não chamava
     desenharLib(), e a criação "não aparecia" na biblioteca (tudo() redesenha a linha do tempo e a prévia, não a biblioteca). Faixa
     injetada em página com menu NUNCA entra na `.bw-shell` (é flex: vira uma coluna ao lado do menu e estoura a tela) — vai no `.wrap`.
     Teste que muda o projeto por JS e recarrega a página espera o guardar() (400 ms) antes do reload, senão lê o estado velho.
142. MODO FOCO (decisão do dono, 21/11): página de EDIÇÃO ou CRIAÇÃO não mostra menu lateral, topo nem abas de baixo — só a setinha ‹ de voltar
     e um ☰ discreto (layout.js, lista FOCO). Editor novo = entrar na lista FOCO e conferir com is_visible que o topo sumiu.
144. Painel posto em display:none é invisível para offsetParent, e o mesmo vale para position:fixed (offsetParent = null mesmo VISÍVEL):
     para saber se um elemento está na tela use getClientRects().length (a janela solta "sumia" para o ResizeObserver e para o teste).
154. APP BW = SOFTWARE, não site (dono, 22/11): a janela abre MAXIMIZADA (--start-maximized); a 1ª tela é a ABERTURA (app/index.html, núcleo em
     tela cheia + BRIGHTWAY · SEU SOFTWARE INTELIGENTE + ENTRAR no centro) e o ENTRAR leva à página do robô (index.html). As ferramentas do PC
     ficam em app/index.html#pc (link da abertura e botão ⌂ BW). Dentro do app as páginas da plataforma ganham html.bw-no-app (modos.js, quando
     window.BW_APP existe): menu lateral SEMPRE escondido (☰ abre por cima, toque fora fecha), sem abas de celular, largura total e tudo que tem a
     classe so-web some (APP DOWNLOAD, instalar no celular, BAIXAR O APP). Opção nova que só serve na web = classe so-web.
157. MODO PADRÃO = PRETO E BRANCO (pb) para quem não escolheu (modos.js PADRAO); excluir o modo da marca volta para o padrão.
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
183. SETAS EM TODA FERRAMENTA (BWDobras.agrupar, layout.js): título + irmãos até o próximo título viram uma seção com seta; conteúdo redesenhado por
     innerHTML (ajustes do Criador) chama BWDobras.aplicar(caixa) no fim e marca a caixa com data-seta-livre para o agrupar de fora não mexer
     nela. Seção que tem os BOTÕES DE AÇÃO logo abaixo não começa fechada (o "Formato" fechado escondeu ✨ CRIAR e FUNDOS PRONTOS). ▸ FECHAR TUDO /
     ▾ ABRIR TUDO no topo; teste clica em ABRIR TUDO antes de mexer no que está dentro.
184. A TELA É O ASSUNTO (dono, 22/11): toda ferramenta de criação usa BWFerr.telaFixa + painéis livres (Criador entrou); a coluna de ajustes é
     estreita e a prévia é 1fr. Painel escondido vira BORDA fina no lugar dele (▸/◂/▴ + nome na vertical) — tocar na borda traz de volta; ⛶ SÓ A
     TELA (ou Tab) esconde todos de uma vez e lembra o que já estava escondido. Teste de "escondido" mede a LARGURA (≤ 20 px), não getClientRects.
185. BOTÃO DAS FERRAMENTAS = um só (brightway.css, html.bw-foco): grafite com relevo e sombra para .bw-btn e para ve-bt/mo-bt/tl-bt/d3-bt/al-bt/
     rl-bt/pg-bt; o principal (.pri) só ganha letra âmbar; estados (.on/.perigo) mantêm a cor. Botão novo de ferramenta usa uma dessas classes.
187. EDITOR DE FOTOS — ENTRADA com BIBLIOTECA (assets/fotos-inicio.js): palco grande + BIBLIOTECA (RECENTES no IndexedDB bw_fotos_rec, até 40;
     CRIAÇÕES; ★ MARCA). Elemento que outro arquivo já ligou (input #arquivos, #solta) é MOVIDO, nunca recriado por innerHTML (perde o onchange).
     Foto reaberta da biblioteca não entra de novo nas recentes (flag durante o adicionar — o MutationObserver chega antes do fim). Safari do
     iPhone novo (vidro "Liquid Glass") desfoca uma faixa maior: barra do editor desce 48 px + bloco liso da mesma cor por trás.
188. SOM DE TAKE DE CÂMERA (dono: "o proxy avisou que não teria áudio"): nunca decodeAudioData no ARQUIVO INTEIRO de vídeo — take de 1–2,5 GB
     estoura a memória ou é pulado. bw-proxy.js lê o ÍNDICE do MP4/MOV (moov → stsd/stsz/stsc/stco|co64 + elst) e só os pedaços de SOM por blob.slice:
     PCM de câmera (Sony XAVC = "twos" 16 bits big-endian; "sowt", "in24/in32" com caixa enda, "fl32", "ipcm" com pcmC, QuickTime v0 com stsz=1 por
     QUADRO) vira número direto; AAC vai pelo AudioDecoder com o ASC do esds; elst manda pular o aquecimento do AAC (~1024 amostras = 21 ms). Leitura
     em blocos que só juntam pedaços a < 64 KB um do outro (ffmpeg intercala som a cada quadro: com 4 MB de folga lia o arquivo todo). O aviso diz o
     MOTIVO (formato, sem índice, sem faixa). Prova: take REAL do dono (CASSIO7460.MP4, 200 MB) → leu 1 MB, amostras iguais às do ffmpeg, proxy com som
     no mesmo volume (−30,6 dB) (auto: docs/testes/teste_proxy_som.py com Google Chrome).
196. TESTES E SOLUÇÕES (teste.html + assets/testes.js): roda NO APARELHO da pessoa (o Chrome de Linux daqui não vê o iPhone; o WebKit da
     Playwright é bloqueado pela rede daqui): aparelho, gravação de vídeo/som, HEVC, espaço, versão guardada × no ar, cada ferramenta aberta num
     iframe escondido (erros chegam pelo gancho do modos.js → window.parent.__bwDiag; mede vazia, estouro, cortado à direita, fora da tela,
     rolagem presa, app que não montou) + testes com a pessoa (dedo, segurar, bip, voz, topo). Cada problema traz a SOLUÇÃO; ↻ ATUALIZAR apaga só
     os caches de ARQUIVOS. Relatório → ENVIAR (bw_feedback, tipo Problema) ou COPIAR. Bug conhecido novo = SOLUÇÃO nova na tabela SOL (auto: teste_testes.py).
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
213. ATALHOS: lista de teclas do BWFerr.atalhos é separada por vírgula → a própria vírgula e o ponto se escrevem "virgula" e "ponto". Alt + arrastar
     duplica (a cópia fica no lugar; clique sem arrastar desfaz a cópia). Velocidade do play (L 2×/4×/8×, J para trás) nunca vale na gravação (GRAV).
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
226. ARRASTAR NÃO SELECIONA TEXTO (dono 24/11, regra para todas as ferramentas): layout.js põe html.bw-arrastando quando o arrasto começa num item
     arrastável (data-arr/mid/clip, botão, canvas, img…) e passa de 3 px — user-select none na página toda + selectstart barrado + seleção limpa;
     campo de digitar e texto comum continuam selecionáveis (auto: teste_arrasto_selecao.py).
227. APP ANDROID — VOLTAR E ROLAGEM (dono, 24/11: "rolagem e navegação muito bugadas"): o Capacitor SEM o plugin App não trata o botão/gesto
     voltar — ele FECHAVA o app. MainActivity tem OnBackPressedCallback: 1) BWAndroid.voltar() (bw-android.js) manda Esc para a página e diz se algo
     aberto por cima (camada fixa ≥ 12% da tela, dialog, classe do <html>) mudou; 2) senão webView.goBack(); 3) na 1ª página, moveTaskToBack (não mata o
     app). WebView com setOverScrollMode(NEVER) (sem o "esticar" das pontas no Android 12+) e setTextZoom(100) (a letra grande do sistema estourava a
     largura). Mudança nativa só chega com o .apk novo (o workflow monta sozinho); a do bw-android.js chega pelo site (subir ?v= no modos.js).
     Teste: docs/testes/teste_android.py (menu e folha do editor fecham no voltar; sem nada aberto passa a vez).
234. TUTORIAL = TELAS DE VERDADE (dono, 25/11: "fiel às páginas, tudo como o real"): passo NA Brightway não é desenhado — é foto da página
     tirada por docs/tutoriais/capturar.py seguindo o caminho real (roteiro por passo, mesmo índice de assets/tutoriais.js); só site de
     terceiro é desenhado, com o selo TELA ILUSTRATIVA. Página que muda de botão/caminho = rodar o capturar de novo no mesmo commit e
     REVISAR a folha de contato (achou 3 bugs: botão invisível no PRETO E BRANCO, "tocar de novo para entrar" que não existe, COLAR sem
     permissão). A narração abre com "Olá, sou {quem}, e vou te ensinar a…" e só fala depois de um toque; o passo espera a fala acabar
     (auto: vigia 7.8n, teste_tutoriais.py).
245. APP ANDROID (WebView): (a) o WebView MOSTRA webkitSpeechRecognition mas não tem o serviço — usar derrubava a página; modos.js apaga
     SpeechRecognition/webkitSpeechRecognition no app ANTES de qualquer ferramenta olhar (todas caem na gravação + transcrição, o caminho do iPhone
     instalado). (b) Página que cai (falta de memória, recurso que o WebView não tem) FECHAVA O APP: o Capacitor devolve false em onRenderProcessGone →
     BwClient devolve true e recria a Activity. (c) O WebView não tem window.speechSynthesis: a voz do Android entra por BWFalaNativa (BwFala.java,
     TextToSpeech, com <queries> TTS_SERVICE no manifesto) e bw-android.js monta por cima um speechSynthesis igual ao do navegador (vozes com o nome do
     Android: x-ptd = masculina). addJavascriptInterface só vale na página carregada DEPOIS → a 1ª página é aberta de novo no load(). Mudança em Java só
     chega com o .apk novo — conferir o build do GitHub Actions (aqui não há SDK). Teste: navegador com speechSynthesis apagado + BWFalaNativa simulada.
250. Janela de ajuste de imagem = PRÉVIA FIXA em cima + ABAS com rolagem lateral (uma opção por vez, o corpo rola por dentro), nunca uma coluna comprida
     que leva a foto para fora da tela. Opção nova de layout do press kit = campo em kit.est aplicado dentro de modelo()/defPdf (t.pg, t.sob, t.lst,
     t.col, t.centro, t.quebra) com miniatura CSS; sub-opções das partes ganham seta pelo BWDobras.agrupar(".pk-grupo .pk-sub-t"). Teste que conta
     .pk-capa precisa filtrar data-c="capa" (as miniaturas novas usam a mesma classe).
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
261. FOTO DE IA COM DEFEITO (dono, 28/11: "cuidado com fotos com anomalias, verifique dedos das mãos e outras partes e contextos"): TODA imagem de
     IA (da plataforma, do MAESTRO ou de outro lugar) é conferida AMPLIADA antes de publicar: dedos (5 por mão, sem fundir), cada mão ligada a um
     braço e a uma pessoa, rostos, olhos, dentes, pés, objetos segurados (nada flutuando, duplicado ou derretido — a casamento-5 tinha taças sem
     mão), roupa e fundo com sentido, nenhuma letra falsa. Defeito = refazer; até a nova chegar, fica a anterior. O MAESTRO tem a mesma regra.
263. BW CENTRAL (decisão do dono, 29/11: "como a Creative Cloud"): o BW APP é o COMBO com tudo e cada ferramenta é um app separado. Catálogo
     ÚNICO em assets/bw-apps.js (app novo = UMA linha em APPS: id, nome, o que faz, cor, páginas, ícone; ícones e manifestos por
     docs/automacoes/icones-apps.py). Instalar/desinstalar só mostra/esconde (menu, galerias, página com "＋ INSTALAR" na hora) — nada é baixado e
     NENHUM dado é apagado; a lista vai NA CONTA (apps_inst em CHAVES); sem lista salva = combo completo (ninguém perde ferramenta). Ícone próprio:
     no PC, atalho .lnk na Área de Trabalho e no menu Iniciar (pasta BW) pela ponte appAtalho (o site manda só o id; nome, ícone e página vêm da
     lista LOCAL app/apps/lista.json; valores ao PowerShell por variável de ambiente) abrindo BW.exe --bw-app=ID numa janela com o ícone do app;
     no navegador/celular, bwapp.html?a=ID com manifesto próprio (id e start_url próprios) — aberto pelo ícone vai direto ao app. Ponte do PC
     devolve {ok, valor}: o resultado da ação está em valor (a Central lia r.erro e perdia a mensagem). Janela com fundo próprio (folha da Central,
     portão) fixa a cor dos botões: no modo PRETO E BRANCO o .bw-btn.pri sumia sobre o fundo escuro (auto: vigia 7.8v, docs/testes/teste_central.py).
265. BLOCOS DE GALERIA COMPACTOS (dono, 29/11: "cada bloco resumido e um ao lado do outro… tire a redundância… uma cor por tipo, só no ícone"
     + "elimine o quadrado e deixe só o ícone"): Marketing e Ferramentas = grade de blocos neutros (.ferr-lista em grid), a cor do tipo só no
     desenho SVG do ícone (stroke var(--c)), começam fechados (data-seta-padrao="fechada", chaves novas mkt2_/ferr2_) e o bloco aberto ocupa a
     largura toda; abrir um fecha o outro. Saíram a fileira de atalhos e o ABRIR/FECHAR TUDO; cartão repetido (mesma página duas vezes, modos do
     assistente) vira UM cartão. Ícone de app nos cartões coloridos = só o desenho branco (BWApps glifo), sem o quadrado. Teste que mexe num cartão
     dentro de bloco abre o bloco antes (h3.fechada → click).
266. APP INDEPENDENTE (dono, 29/11): página de ferramenta com ?app=ID (lista SOLO_PAG no layout.js) vira o app sozinho — bw-solo.js esconde a plataforma,
     exige a Conta BW (login.html?app=&volta= valida volta por regex) e o nome guardado em sessionStorage só vale em janela instalada/app do PC. Regra de
     visual com display:…!important em cartão de galeria precisa da exceção a[data-bwa-oculto]{display:none!important} (app desinstalado reaparecia).
268. BOTÃO DAS FERRAMENTAS = VIDRO EM RELEVO, SEM FUNDO COLORIDO (dono, 29/11: "ao clicar ou passar o mouse ele ILUMINA… o botão de SALVAR fica VERDE ao salvar…
     estilo meio de vidro em relevo, elegante, sem o fundo de cor"): brightway.css (bloco 29/11, classes .bw-btn,.ve-bt,.mo-bt,.tl-bt,.d3-bt,.al-bt,.rl-bt,.pg-bt,
     .fc-bt,.pi-bt,.pr-bt,.ps-bt,.ed-b — botão novo de ferramenta usa uma delas): vidro claro com luz em cima e sombra embaixo; principal = letra âmbar,
     ligado = borda/letra âmbar com brilho, perigo = letra vermelha — nunca fundo colorido. Hover = luz âmbar em volta; toque/clique = luz mais forte
     (.bw-luz, posta pelo layout.js no pointerdown — no dedo o :active some rápido). SALVAR: botão com SALVAR/GUARDAR/LANÇAR/APLICAR/CONFIRMAR/PRONTO
     (ou data-bw-salvar) tocado + aviso de SUCESSO em até 6 s = .bw-salvo (verde 1,8 s); erro não fica verde; BWSalvo(botão) direto também vale.
     O verde tem especificidade maior que a luz do toque (senão ficava âmbar) (auto: docs/testes/teste_botoes.py).
269. UMA LEITURA DE NÚMERO (dono, 29/11: "números dos lançamentos errados"): toda tela de dinheiro lê valor por window.__bwNum (modos.js, no <head> de
     todas): "1.500,00" e "1.500" = 1500, "129.9" = 129,9. As páginas antigas faziam parseFloat(x.replace(",", ".")) e liam "1.500,00" como 1,5 — o mesmo
     lançamento dava um número em cada tela. Código novo NUNCA usa parseFloat direto em valor digitado/gravado. INVESTIMENTOS: "O valor é" Total ou Por unidade
     (× quantidade, com a conta na tela); ✎ altera no lugar; resgate com quantidade tira o CUSTO MÉDIO (lucro vira realizado) e aplicação depois do último
     "Saldo atual" entra no valor de hoje. FIXO novo gera os 6 PRÓXIMOS (o mês que já passou não conta) (auto: docs/testes/teste_numeros.py).
272. INÍCIO DE CADA APP (app-inicio.html?app=ID + assets/app-inicio.js; dono, 29/11: "a página principal será reformulada para cada app… moderno e
     comercial, mantendo a pegada de assistente e scroll"): UM desenho para todos os apps, conteúdo por app numa entrada de C (h frase, f o que é,
     d cartões, p 3 passos, a atalhos, q 3 pedidos ao assistente) — app novo = linha no bw-apps.js + entrada em C (o teste percorre TODOS os ids do
     catálogo). Abre como app sozinho (layout SOLO_PAG "app-inicio": "*", assistente sempre à vista), com a caixa do assistente (bw-pede.js) e os pedidos
     prontos, cartões numa faixa que rola para o lado, apps do mesmo pacote e, nos de gestão, os números do mês (ambiente.js). O nome do app na barra
     (bw-solo HOME) e o ícone próprio (bwapp.html) levam a ela; ▶ ABRIR da Central também. Modo PRETO E BRANCO continua o padrão e os modos continuam
     valendo (cores da página = cor do app em --ai-cor) (auto: docs/testes/teste_app_inicio.py).
274. UM PADRÃO SÓ POR MODO (regra do dono, 29/11: "cada página do modelo escolhido segue o padrão — botões, paleta, estilo gráfico"): o modo claro
     vale em TODAS as páginas (modos.js FORA_CLARO = só os EDITORES, área de trabalho escura como todo editor, e as páginas PÚBLICAS de visitante).
     Página nova não escreve cor: usa --m-texto/--m-texto2/--m-texto3/--m-cartao/--m-linha/--m-dest/--m-tinta (com o valor do DARK de reserva:
     var(--m-texto,#E6ECF7)) e --up/--dn/--warn para situação. Botão/aba LIGADA = fundo --m-dest e letra --m-tinta (no PRETO E BRANCO o destaque é
     preto: "#1a1205" fixo sumia). Camada PADRÃO ÚNICO no fim do modos.css cobre abas, campos, notas, cartões e etiquetas das páginas antigas.
     Conferir com docs/testes/auditoria_contraste.py (lista letra com contraste < 3) e olhar a folha de fotos. Modos novos dos PAINÉIS MODERNOS
     (estilo "suave" nos claros, "grafite" nos escuros) vieram das referências do dono — paleta e jeito, nada copiado.
275. TODA TELA QUE SOMA abre SOZINHA com os mesmos números: Minha empresa, Painel PJ e a agenda só viam recebido/gastos/cachês de evento DEPOIS de
     alguém abrir os LANÇAMENTOS (que gravam as cópias receita_/gasto_/cache_ no fluxo). Agora as três montam as cópias na hora pela ORIGEM com
     window.__bwFluxoPJ (modos.js, mesma regra de ids do espelharEventos) e ignoram cópia sem origem. Teste = abrir CADA tela com localStorage limpo
     + os dados semeados, nunca uma depois da outra (docs/testes/teste_conferencia_pj.py: conta feita à mão de TODOS os tipos de lançamento PJ).
     Sobras de parseFloat em valor gravado (o recebido "6.000" virava R$ 6,00 na lista; cachê "500" somado como texto no PDF/equipe; valor digitado na
     agenda) → __bwNum/num (regra 269). INDICADORES: custo fixo do período = linhas fixo_ que de fato venceram no período (antes "fixo × meses" contava
     6 aluguéis para um fixo criado no mês); o cartão do lucro diz o resultado NO CAIXA e de onde vem a diferença (a receber, cachês a pagar).
     INVESTIMENTOS (dono: "4 cotas e aparece um valor menor"): com quantidade, o padrão é POR UNIDADE (Milhas e Moedas continuam Total); lançamento grava
     modo + vu; coluna Preço médio; lançamento antigo sem modo e com quantidade > 1 → aviso com DOIS botões (por unidade / é o total) — nada muda sem o toque.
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
280. Classe de estado genérica (.on) é repintada pela camada PADRÃO ÚNICO do modo: cartão escolhido dentro de uma ferramenta usa classe própria (.sel).
     Subtítulo dentro de cartão que já tem seta não usa a classe de título agrupada pelo BWDobras (.pr-tit) — vira seção nova com seta (usar .pr-cab-t).
286. TUTORIAIS REFEITOS (01/12): os caminhos que passam por MINHA EMPRESA/MARKETING tocam ANTES no título do bloco (h3[data-seta=…], os blocos começam
     fechados desde 29–30/11) — o clique forçado num cartão escondido "funcionava" na captura e a foto mostrava o caminho errado. Roteiro com data fixa
     (evento 03/12) não pode tocar em "próximo mês" às cegas: só se o item não estiver na tela. Rever a FOLHA DE CONTATO pegou a ficha do CRM ilegível
     no modo claro (fundo escuro escrito na página) → regras .crm-caixa no modos.css. Lista com roleta no celular: o texto diz "passe o dedo para o lado".
371. ATRIBUTO COMUM QUE COLIDE: `data-seta` era usado DESDE 14/11 pela setinha das listas colapsáveis (span.colap-seta) e o BWDobras (18/11) pegou o mesmo
     nome — toda lista colapsável mostrava duas setas (▼ e um ▾ pequeno, print do dono 10/12) e o clique na seta também marcava ui_dobras. O BWDobras e o CSS
     agora ignoram `.colap-seta` ([data-seta]:not(.colap-seta)). Regra 96 de novo: antes de criar atributo comum, procurar o nome no site inteiro.
372. ACESSO RÁPIDO (layout.js BWRel, dono 10/12): faixa de atalhos no alto das páginas de gestão, só para páginas do MESMO nicho (PJ e PF não se misturam:
     lançamentos/painel levam ?a=); depois de salvar (equipe, evento) a página põe BWRel.html("PRÓXIMO PASSO") junto do "✓". Página nova de gestão = uma linha
     em VIZ. Faixa injetada dentro de grade precisa de min-width:0 + overflow:hidden (no celular estourou 447–655 px). Campo com fundo escrito (#0b1220) e
     letra do modo some no modo claro: fundo/linha/letra sempre pelas --m-* (Observações dos eventos).
376. CONEXÕES ENTRE CONTAS (10/12, ideia do dono): uma conta NUNCA lê user_data de outra. O que atravessa é uma CÓPIA ENXUTA em tabela própria
     (bw_conexoes = convite/ligação, bw_compartilhados = cartões), montada num lugar só (cartaoDe() em assets/bw-conexoes.js, campo a campo — vigia 7.8cx
     recusa valor, cliente e custos). Convite por link de uso único + ACEITE na conta de quem recebe (mostra nome e e-mail de quem convidou); qualquer lado
     desfaz e os cartões saem por cascata. No banco: RLS + permissão POR COLUNA (dono, convidado, situação e resposta só mudam por função definer que confere
     auth.uid()) — por isso nada de upsert (o ON CONFLICT exigiria UPDATE nas colunas travadas): ler, comparar e mandar só a diferença. Quem recebe guarda
     no APARELHO (ui_conexoes_cache, com o dono da sessão) e a agenda mostra como CAMADA À PARTE (externo, desligável; só na agenda da empresa);
     nada vira evento/lançamento dele. Tudo o que vem de outra conta entra na tela por esc(). Script que o layout.js carrega e depende do bw-sync.js
     espera o DOMContentLoaded (o bw-sync vem DEPOIS do layout na página). Texto colado por replace() em arquivo: conferir quantas vezes o alvo aparece
     (regra 109 de novo: o trecho da agenda entrou em duas funções e a segunda quebrou com "PJ is not defined").
392. ASSISTENTE PRO × FREE (11/12/2026, dono: "o modo PRO faz tudo, o FREE é limitado — agrega valor aos assinantes"): a IA conhece TODOS os tipos e o corte é feito
     no aparelho, em normalizar(), por window.__bwPlano (layout.js, bw_plano_meu): FREE = gasto/receita/entrada/conta/tarefa/custo de evento, agenda, contas, abrir página,
     desfazer; PRO = também mexer, evento, cachê, contato no CRM, abrir JÁ fazendo, perguntas de lucro/cachês/clientes/indicadores. Pedido PRO na conta FREE vira o cartão
     "🔒 RECURSO PRO" com ASSINAR (nunca some calado). Tipo novo do PRO = entra em PRO_TIPOS + NOME_PRO. DESFAZER: foto das listas antes de cada ação (CH_DESF, 15 passos);
     o que volta ganha _ed novo para vencer a sincronia. Teste PRO e FREE com window.__bwPlano fixo por defineProperty (teste_agente_mexer.py).
394. MATERIAL PARA QUEM CHEGA DAS REDES (dono, 13/12: "sem enrolação"): o arquivo vem PRIMEIRO, com BAIXAR na 1ª tela e sem pedir conta/e-mail;
     propaganda e convite vêm DEPOIS. O link mandado nas redes (materiais.html?m=<id da aula>) já funciona antes do PDF existir (abre a aula aberta e avisa)
     e nunca precisa mudar. Página pública sem login segue o modo pelas variáveis --m-* (sem cor escrita: no PRETO E BRANCO as bordas brancas sumiam);
     CSS novo nunca dentro do <style id="bwAntiMoldura"> (regra 239 de novo — o primeiro "</style>" da página é o dele). Teste de download: PDF de
     verdade na pasta durante o teste (route.fulfill deixa o download do Playwright "canceled") (auto: teste_materiais.py, vigia).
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
417. FILEIRA DE BOTÕES QUE ROLA PARA O LADO com a barra escondida não tem como rolar com o mouse: no PC ganha SETAS LATERAIS (layout.js BWSetasLado) — <span> sticky de
     largura zero DENTRO da fileira (não muda layout nem entra em `button`), só do lado em que sobra; fileira nova = classe com "-abas"/"-chips"/"-tabs" ou data-setas-lado
     (data-sem-setas tira). Conferir também a janela ESTREITA do PC (601–1100 px com o menu ao lado): o topo passava 25 px da tela.
418. SÓ O TÍTULO (regra do dono, 16/12: "faça isso em tudo, varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem"): toda LISTA DE REGISTROS
     mostra só o título de cada item; a seta ▸ (ou o toque no título) abre o resto e ▾ ABRIR TODOS fica no aparelho (ui_so_titulo). Mecanismo ÚNICO no layout.js
     (BWSoTitulo): lista nova = UMA linha em LISTAS (página, item, título, o que fica à vista, seta = 1 quando o item é link ou campo de digitar) — nunca CSS/JS de
     colapso próprio na página. O helper só ESCONDE (classe bw-st-x) e redesenha sozinho depois de innerHTML (MutationObserver); o estado aberto/fechado fica FORA do
     HTML, por chave do item. Os testes antigos rodam com ele desligado (_sem_sri.py põe window.__bwSoTituloOff; só o teste_so_titulo liga com BW_TESTE_ST=1).
     Conteúdo dentro de <details> fechado tem getClientRects mas não recebe clique: no teste, abrir os details antes (auto: docs/testes/teste_so_titulo.py).
419. TABELA EM "SÓ O TÍTULO": linha de tabela (tr) na lista LISTAS vira cartão sozinha — a tabela ganha .bw-st-tab (cabeçalho some, cada campo leva o nome
     da coluna em data-l quando abre); `fica` com td:nth-child(n) deixa o valor ao lado do título fechado. O mecanismo mora em assets/bw-so-titulo.js
     (o layout.js o carrega; página sem o layout — PAINEL DE INVESTIMENTOS — põe a tag direto). Achado no caminho: contas/orçamento/reserva tinham um
     <td> a mais no começo de cada linha (`<tr><td>${cel}`) e as colunas ficavam uma casa para a direita do cabeçalho.
423. EDITOR DE FOTOS SEM AMARELO (21/12, dono): destaque branco em qualquer modo. Causas de amarelo que sobra: --bw-ambar vem do modo, e a pele global dos botões
     (brightway.css, html.bw-foco) pinta por NOME de classe (.pr-bt, .ed-b, .pg-bt…) com !important: classe nova pode herdar moldura sem querer. Fundo branco pede
     letra ESCURA (branco no branco sumiu em PRONTO). CSS novo vai no ÚLTIMO <style> da página: o primeiro (bwAntiMoldura) é apagado ao abrir. teste_fotos_compacto mede.
378. ao acrescentar `:not()`/classe a um seletor COMUM (ex.: [data-seta]) a força dele sobe e passa por cima de regras das páginas — usar `:where(...)` para não mudar a especificidade, e conferir no celular as páginas que usam o atributo (blocos de galeria) antes de publicar.
382. lançamento RECORRENTE é renovado por janela que anda com a data de hoje ("os N próximos"), nunca "N a partir do mês inicial"; a regra mora num arquivo só, carregado em toda página logada, e as telas delegam a ela. Função que grava dado da conta NÃO vai no modos.js (o vigia 7.8d recusa): vai no bw-sync.js. Laço que anda mês a mês desde o início precisa pular direto para o mês de hoje (fixo antigo estourava o limite do laço e parava calado).
428. EDITOR DE VÍDEO — ROSTO E MÃO NO RASTREIO (22/12): (a) o Hand Landmarker do MediaPipe devolve `visibility = 0` em TODOS os pontos (só o de corpo
  preenche) — filtrar a mão por visibilidade fazia ela NUNCA ser achada, e o teste não via porque o detector falso respondia 1; (b) detector falso de
  teste imita o FORMATO REAL da biblioteca (mesmos campos e valores) e traz sempre DUAS pessoas, a errada primeiro; (c) a máscara passa `inicio` e segue
  a pessoa/mão mais perto dela, da agulha para a frente e para trás; longe demais do último lugar = perdeu, não pula para outra pessoa; (d) tamanho do
  rosto não se mede pelos ombros (somem atrás de púlpito, livro ou fora do quadro): orelhas e olhos-boca; (e) distância entre pontos em fração da
  imagem sempre corrige largura/altura. Modelo novo de IA só é "provado" rodando o modelo de verdade. Teste: `teste_video_mascara_rosto_mao.py`.
439. **RESPOSTA DO ASSISTENTE EM PDF e OLHO × PREÇO PÚBLICO (22/12, dono: "faça uma pesquisa e gere um arquivo de texto pdf").** (a) `assets/bw-resposta-pdf.js` (pdfMake, carregado só na hora, tudo no
     aparelho): botão 📄 PDF, "… e gera um PDF" e "transforma em PDF" (a última resposta, sem pesquisar de novo). A palavra PDF sai do pedido antes da busca; "me lembra de mandar o pdf" continua tarefa.
     (b) iPhone: navigator.share depois de uma espera longa dá NotAllowedError → o arquivo fica guardado e o próximo toque compartilha na hora. (c) O olho de privacidade tapava os R$ da PESQUISA:
     conteúdo público leva a classe `bwg-pub` (layout.js não mexe). (d) O fechar.py NÃO sobe o ?v= de script carregado por outro .js (bw-agente no layout.js): conferir à mão. Teste: teste_agente_pesquisa_cartao.py.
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
451. **Botão na cor de destaque: fundo `--m-dest` SEMPRE com letra `--m-tinta`; letra NA cor de destaque usa `--m-dest-txt` (25/12/2026, dono no iPhone: "texto não aparece" na página de conteúdos, modo
  PRETO E BRANCO).** O botão novo usava o destaque no fundo e `#111` fixo na letra: preto sobre preto. Medindo os 37 modos em 5 páginas apareceram 49 casos ilegíveis: o próprio modo escolhia letra
  branca sobre verde/laranja/rosa claros (agora `tintaDe` em modos.js exige 3:1), rótulo colorido pequeno sobre branco (usar `--ct`, que escurece no fundo claro), letra na cor do destaque sobre fundo
  claro (`--m-dest-txt`, 4,6:1), texto do menu na cor da 2ª marca (`--m-menu-dest`). Página fora dos painéis NÃO usa a classe `.hero` (os modos de vidro põem moldura nela). Página de visitante nova
  entra em `PAGS` do `docs/testes/teste_contraste_paginas_publicas.py`, que mede contraste, corte e quebra em todos os modos, 390 e 1280 px. Área: visual e modos.
452. EXPORTAR DO EDITOR DE FOTOS (26/12, dono: "faça uma janela igual a do vídeo"; "salvar dá a entender que vai salvar o projeto"): botão que gera ARQUIVO se chama EXPORTAR; SALVAR fica para projeto e preset. A janela, a barra e a tela FOTO PRONTA moram em assets/fotos-exportar.js (BWFotoExp), que só recebe o que precisa do editor e não envia nada. GALERIA: app Android só com BWGaleriaNativa.versao() >= 2 (a 1 gravaria foto com tipo de vídeo); no celular cada foto vai SOLTA, nunca em ZIP; iPhone não deixa gravar em Fotos sem toque: a folha do sistema abre sozinha logo depois do EXPORTAR e o botão SALVAR FOTO fica de reserva. "Sem perda" = tamanho ORIGINAL da foto (o antigo MÁXIMA parava em 4096 px), com o teto do aparelho escrito na janela. PNG FUNDO TRANSPARENTE vale só para o arquivo: troca o fundo na hora de gerar e devolve no finally. 👁 do celular fica embaixo, à direita, preso ao topo dos controles abertos (olhoEmbaixo) (auto: teste_fotos_exportar.py).
453. **Erro num `<link>` do nosso CSS nem sempre é defeito nosso; e "revoke … from public" não tira do visitante (27/12/2026, revisão de segurança pedida pelo dono: "corrija e sane tudo").** (a) O
  `brightway.css` tem `@import` de fonte do Google: com a fonte bloqueada (bloqueador de anúncio, rede de empresa) o Chrome dispara `error` no `<link>` inteiro, o `bwSocorro` (regra 448) recarregava a
  página 2 vezes e o link de ESQUECI A SENHA, que vive só na memória, se perdia ("o link venceu"). Agora o socorro ignora CSS que carregou (`a.sheet.cssRules.length`) e nunca recarrega com `__bwRec`.
  Quem achou foi o `teste_login_senha.py`: ele não estava na lista de testes da entrega que criou o socorro. Mudou algo que entra em TODA página → rodar também o teste de login. (b) No Supabase a
  permissão das funções é dada DIRETO ao `anon`: para fechar, escrever `from public, anon`. Vigia 7.11. Área: login e segurança; Supabase.

## Pendências abertas (6)

- [ ] (16/12 13:20) SÓ O TÍTULO: dono conferir no celular (Funil → agente de vendas, Tutoriais, Notícias, Redes, Gestão de pessoas → equipes, Lançamentos → fixos) e dizer
      quais outras listas quer no mesmo padrão (tabelas de colaboradores/clientes/contas/investimentos ficaram como estavam).
- [ ] (14/12) EDITOR: dono testar no PC — cadeado, olho, USAR NO EDITOR de um motion, ⚡ RENDERIZAR e se ficou mais leve. Decidir: item renderizado virar MP4 no projeto; letra/cor por campo do motion. Entra no app do PC de hoje.
- [ ] (10/12) Testar no celular e no PC: ACESSO RÁPIDO (eventos ↔ gestão de pessoas), abas AGENDA na página principal, seta dos indicadores e dos eventos.
- [ ] (04/12 12:10) GALERIA: instalar o .apk novo (Downloads) e exportar um vídeo — conferir "✓ salvo na galeria" e o arquivo em Galeria → Brightway (pasta Movies/Brightway). iPhone continua pelo Salvar vídeo.
- [ ] (20/11) MODOS: dono testar no PC e no celular (engrenagem → APARÊNCIA), dizer quais modos ficam, o que ajustar em cada um e mandar a logo/manual
      da marca para o teste do MINHA MARCA. (Decidido 20/11: a escolha fica por aparelho, não vai para a conta.) Claude: clarear as demais
      ferramentas página por página, ler manual em PDF, pôr a logo da marca no menu.
- [ ] (20/11) FERRAMENTAS/ATALHOS e TELA FIXA: dono testar no PC (V, C, H, Z, T, Delete, botão direito) e no celular (segurar o dedo; prévia presa no topo) nos 4 editores; dizer se quer a tela fixa também no BW Reels Pro/Criador (já têm prévia presa) com o mesmo jeito.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 21/12/2026 23:08 · Claude: Claude (dono: 'SIM'): LOGIN — olho para ver a senha (entrar, criar, trocar); ESQUECI A SENHA agora funciona com o link aberto em outro navegador ou aparelho; TROCAR MINHA SENHA para quem está logado (confere a atual, opção de sair dos outros aparelhos); CRIAR SENHA volta a aparecer na conta só do Google; links Termos/Privacidade visíveis no escuro. teste_login_senha novo. Achado: SMTP próprio desligado no Supabase (e-mail de senha só chega à equipe do projeto).
- 22/12/2026 23:41 · Claude: Claude (dono: 'sim'): ASSISTENTE — resposta em PDF (botão 📄 PDF, 'faça uma pesquisa e gere um PDF', 'transforma em PDF'; A4 com fontes clicáveis; compartilhar no celular, baixar no PC), bw-resposta-pdf.js novo; o olho de privacidade não esconde mais o preço público achado na pesquisa. Pesquisa conferida no ar com perguntas reais (estudos e internet). NÃO provado: iPhone real.
- 23/12/2026 19:07 · Claude: Claude (dono: 'alterar a ferramenta Tela para REC BW… câmera, sistema livre de ajustes e travamentos… obturador quebrável… WAV 32 bits, 2 canais, interface externa'): REC BW (antes Gravador de tela) — abas CÂMERA · TELA · ÁUDIO. CÂMERA pela página com o que o aparelho libera: obturador com AJUSTE FINO quebrado (1/60,3) contra a cintilação de LED, ISO, Kelvin, foco, zoom e luz, AUTO/MANUAL/🔒 por grupo, TRAVAR TUDO, perfis (Palestra, Entrevista, Palco com LED, Reels, Meu perfil), guias, zebra e histograma fora do arquivo, som à parte em WAV. ÁUDIO: WAV 32 bits float (padrão) ou 24 bits, estéreo/mono, sem os filtros do celular, medidor em dB com aviso de estouro, ganho com trava, interface externa entra na lista ao plugar. Tudo cai em Minhas Gravações. App do Android vira 'REC BW (BETA)' e ganha o teste 'O QUE ESTE APARELHO LIBERA' (BwCameraInfo.java, só leitura). rec-bw.js, rec-camera.js, rec-wav-worklet.js novos. NÃO feito ainda: LOG, abertura e som 24/32 bits real da interface (precisam de parte nativa e do teste do aparelho do dono). NÃO provado: aparelhos reais.
- 23/12/2026 22:57 · Claude: Claude (dono, com vídeo do Xiaomi: 'carrega bugado versões antigas e depois abre a versão nova… teste de otimização do app'): ABERTURA — cortina no modos.js: o HTML de base das ferramentas não aparece mais cru (era a 'versão antiga' de 2–3 s); fica um sinal de carregando até o código da página rodar, com trava de 7 s. DESEMPENHO medido nas 84 páginas (medir_desempenho.py novo): roda da página principal parada deixa de desenhar a 60 q/s (20/s, zero escondida); relógio do ao vivo do REC BW só transmitindo. teste_abertura.py novo (10 páginas em rede lenta, 0 quadro cru). Regra 445. Relatório com achados e 3 propostas que esperam o 'sim' (sw.js cache primeiro para arquivo com ?v=, modelos da colagem sob demanda, assistente depois da abertura): docs/relatorios-area/2026-12-23-plataforma-desempenho-abertura.md. NÃO provado: aparelho do dono.
- 24/12/2026 00:58 · Claude: Claude (dono: 'faça uma revisão completa no app, estou divulgando hoje… teste as quebras no uso como app não nativo, Safari e Google'): VARREDURA do celular (varrer_celular.py novo: 84 páginas × iPhone 390 e Android 360 — nenhum erro de JavaScript e nenhuma página rolando de lado). Consertos: ACESSO RÁPIDO (atalhos de fora da tela eram cortados sem rolar, em todas as páginas de gestão); tabela do Evento no exterior cortava o valor e o × (agora rola de lado); EXPORTAR do Motion saía da tela em 360 px. Regra 446. Pedido ao projeto do Editor: mesma barra em 360 px. NÃO provado: Safari de verdade (aqui só o motor do Chrome com tela de iPhone).
- 25/12/2026 20:35 · Claude: Claude (dono no iPhone, com tela: página de conteúdos com botão preto sem letra, 'conserte a parte preta', 'texto não aparece', 'revise os modelos e veja se os textos estão sem quebra e com o fundo correto'): BOTÕES 'Tocar com som' e 'CRIAR MINHA CONTA' com a letra na cor certa do modo. Revisão medida nos 37 modos × 5 páginas públicas (Academia, Materiais, Todos os materiais, Downloads, Baixar), 390 e 1280 px: 49 casos ilegíveis → 0; sem texto cortado nem botão quebrado. Correção na raiz (modos.js: letra sobre o destaque e letra na cor do destaque sempre legíveis), rótulos coloridos no fundo claro, menu do ÍNDIGO, moldura sobrando em Downloads. teste_contraste_paginas_publicas.py novo; teste_materiais.py estava velho e foi atualizado. Regra 451. NÃO provado: aparelho do dono; as outras páginas do app não foram medidas com o teste novo.
- 26/12/2026 16:09 · Claude: Claude (dono: 'faça uma janela igual a do vídeo', foto direto na galeria, 'altere para Exportar', olho embaixo à direita, PNG fundo transparente sem perda; 'Sim' às 16h08): EDITOR DE FOTOS com janela EXPORTAR (opções, barra, FOTO PRONTA; assets/fotos-exportar.js novo), tamanho ORIGINAL, PNG FUNDO TRANSPARENTE com corte da parte vazia, 👁 no canto de baixo no celular. App Android: BwGaleria versão 2 grava foto em Pictures/Brightway (vale a partir do próximo app). Regra 452, teste_fotos_exportar.py. NÃO provado: aparelho do dono e a peça Java num Android de verdade.
- 26/12/2026 22:34 · Claude: Claude: FECHAMENTO DO DIA (regra do dono: site, Android e PC juntos). PC 2.0.0: pacote + BW-Setup.exe com o editor de fotos novo (janela EXPORTAR, PNG fundo transparente, olho embaixo); instalador aberto por dentro: site e motor idênticos ao pacote, nenhuma chave dentro. Android 1.0.349 já no ar para os testadores. NÃO provado: instalação num PC limpo e aparelho do dono.
