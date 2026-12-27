# App BW do PC (Electron, motor, atualização, BW-Setup.exe)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

O app do PC é um programa Electron (BW.exe) que abre a plataforma com login e faz o que o navegador não faz: render pelo FFmpeg, conversão de vídeo do iPhone, gerador 3D na placa, legendas offline, uso sem internet e atualização automática conferindo sha256. Pacote e instalador só no fim do dia; o Claude gera o .exe no PC do dono.

**Arquivos principais:** bw-reels-studio/ (motor/app.mjs, electron/main.mjs, app/index.html, instalador.iss, GERAR-INSTALADOR.bat), downloads/app-versao.json, docs/automacoes/publicar-app.py

## Regras e erros já vividos nesta área (31)

72. Motor que existe no Studio e no site (assets/reels-motor.js) é GERADO do Studio (bw-reels-studio/motor/gerar-motor-web.py): mudança
    de animação/estilo é feita lá e o arquivo do site é gerado de novo — nunca editar só a cópia do site.
75. Animação por código é DETERMINÍSTICA: cada quadro depende só de t (`__seek(t)`); conferir com `node motor/animar.mjs x.html --checar`
    (aquecer antes: a fonte de emoji carrega no 1º quadro) e revisar com `--folha`. Elemento que muda de opacidade leva will-change.
76. Vídeos de exemplo da galeria saem dos MESMOS roteiros dos modelos (assets/reels-modelos.js → motor/exemplos-web.mjs); teste confere
    que todo modelo tem .mp4 + .jpg. sw.js não guarda vídeo/áudio nem pedido com Range (o Safari não tocava o vídeo vindo do cache).
88. APLICATIVO BW REELS (Studio, motor/app.mjs): a janela abre também a plataforma, então a ponte com o PC (`bwNode`) confere QUEM chama —
    só as telas locais do app usam tudo; a plataforma só pode pedir `inicio`/`info`; qualquer outro site é recusado (teste com site "de fora").
    Login = a página de login da plataforma dentro da janela; o app guarda só id/e-mail/nome + validade de 7 dias, nunca senha nem token.
    Ação que navega a janela e mexe na conta (SAIR) desliga antes o vigia de "página carregou" — senão ele registrava a conta de novo.
90. USO SEM INTERNET no aplicativo (motor/offline.mjs): rede primeiro, cópia do disco quando faltar; guarda só GET da plataforma e das CDNs
    da lista; nunca Supabase, nunca POST. `serviceWorkers: 'block'` na janela (o sw.js passaria por fora da troca). A cópia que vai no
    instalador (site-offline.zip) é gerada do repositório a cada pacote — página nova do site = gerar o pacote de novo.
104. ATUALIZAÇÃO DO APP BW (PC): o app só instala o que vem do PRÓPRIO site (downloads/app-versao.json + pacote do mesmo endereço) e confere o
     sha256 antes de copiar; nunca mexe em projetos/, node_modules/ nem ~/.bw-reels; só instala quando a pessoa toca em ATUALIZAR (DEPOIS adia 24 h,
     o menu Atualizações fica marcado) e a tela O QUE MUDOU aparece uma vez na 1ª abertura da versão nova. Lançar versão = subir VERSAO em
     motor/app.mjs + `python3 docs/automacoes/publicar-app.py --pacote … --novidades …` (gera o zip e o json juntos). Teste do atualizador NUNCA
     aponta para a pasta de trabalho (BWREELS_RAIZ_ATU_TESTE): a cópia por cima apagaria o código.
105. App instalado não pode depender de um passo opcional do instalador: quem abre (BW-REELS.bat) confere o que precisa (Node, node_modules) e
     prepara sozinho. Todo .bat sai com CRLF (`file *.bat`): LF quebra goto/rótulos no cmd.
106. BW SKILL (app BW, bw-skills/): skill que vai para usuários é uma VERSÃO PÚBLICA gerada da do dono — pastas, clientes, LUTs e presets dele viram
     {{CAMPOS}} preenchidos no instalador (o teste recusa VALE MINA/FIEMG/E:\\…/C:\\Users\\audio); o nome leva prefixo bw- (não colide com a skill
     do dono). As skills chegam DENTRO do pacote do app (atualizações) e a ponte só atende com login. Cartão que flutua (animação contínua) nunca fica
     "estável" para o Playwright: no teste, clique com force; para a pessoa, a animação pausa no hover.
108. ANIMAÇÃO PARA RECORTE (motor/animar.mjs): `--alfa` (.mov ProRes 4444) e `--chroma verde|azul|magenta|#hex` (.mp4 H.264) escondem o fundo do HTML
     (body transparente + tudo com data-fundo some; classe html.bw-recorte para trocar sombra larga por contorno — sombra larga vira mancha no
     chroma key). O render confere se a animação usa a cor do fundo (lente azul do Bê some no fundo azul) e sugere outra. Teste de verdade =
     recortar com o chromakey do ffmpeg e conferir o pixel do fundo e do cartão (motor/teste-recorte.mjs), não só "o arquivo saiu".
109. Do site para o PC (app BW) vão só DADOS: o Estúdio de motion baixa `nome.<fundo>.bwmotion.json` e o app monta o HTML com a cópia LOCAL do motor
     (motor/motion-motor.js, IGUAL ao assets/motion-motor.js — teste-app confere); nunca rodar HTML baixado no Chromium com acesso a arquivos.
     Motor de motion = cada quadro só de t (montar + seek), textos sempre por textContent (marcação no texto vira texto). Teste com mouse:
     elemento fora da tela não recebe clique (scroll_into_view antes) e ◆ por cima da barra pega o toque (escolher barra sem ◆). Inserir trecho
     por texto num arquivo: contar antes quantas vezes o texto aparece (o bloco entrou duas vezes no teste-app).
129. O navegador NÃO enxerga a placa dedicada de um notebook: o WebGL do Chrome no PC do dono (RTX 3050 6 GB Laptop) devolveu
     "Intel(R) UHD Graphics" — o Chrome roda no vídeo integrado para poupar bateria. Leitura de hardware pelo navegador é PALPITE:
     quando vier integrada (ou vazia), avisar que em notebook é normal e pedir MARCA + memória da placa de verdade (ui_3d_maquina
     guarda as duas); nunca cravar "esta máquina não tem placa". O número certo só vem do app BW (nvidia-smi/wmic no PC) (auto: teste_3d_plano.py).
130. IA PESADA NO PC DO USUÁRIO (app BW, motor/gerador3d.mjs): instalar é um CAMINHO de etapas gravadas em disco (estado.json), que
     RETOMA de onde parou e mostra o log real de cada comando — nunca um botão só que trava sem explicar. Tudo em ~/.bw-reels/3d (regra 104:
     a atualização do app não toca lá); nomes de repositório, modelo, subpasta e requisitos lidos na página oficial NO DIA (20/11: repo
     Tencent-Hunyuan/Hunyuan3D-2, modelo tencent/Hunyuan3D-2mini subpasta hunyuan3d-dit-v2-mini, mínimo 6 GB VRAM / 16 GB RAM / 20 GB disco,
     licença tencent-hunyuan-community que o autor NÃO libera na União Europeia — mostrar e pedir aceite ANTES de baixar). O julgamento da
     máquina é o MESMO no real e no simulado (uma função julgar()), senão o teste passa com aviso que o usuário nunca vê. Teste com os
     comandos SIMULADOS (BW3D_SIMULADO=1) conferindo o ROTEIRO gerado (modelo certo, cuda, sem rede) — o teste de verdade é no PC com placa.
132. PROGRAMA DE FORA QUE O NOSSO INSTALADOR PRECISA (Python, Git, FFmpeg): (a) a tela diz O QUE falta, (b) tem botão que instala sozinho
     pelo `winget` do Windows, e (c) o app ACHA o programa mesmo fora do PATH (procura em %LOCALAPPDATA%\Programs e Program Files, e usa o
     caminho inteiro) — a caixinha "Add python.exe to PATH" passa batido quase sempre. (d) VERSÃO TEM FAIXA, não só mínimo: o dono instalou
     o Python 3.15 e a receita ia quebrar na etapa do PyTorch (no Windows ainda não há roda de torch+torchvision com CUDA para ele) — faixa
     num lugar só (PY_FAIXA 3.10–3.13, indicado 3.12), a escolha pega a MAIS NOVA DENTRO da faixa (`py -3.13`, `py -3.12`…) e versão fora
     da faixa é recusada ANTES de baixar, dizendo que a nova pode ficar junto (ninguém precisa desinstalar). Conferir a faixa na página
     oficial do dia, nunca de memória (auto: teste-gerador3d.mjs, teste-app.mjs).
133. NÃO hospedar instalador de terceiros (python.exe, git.exe) no nosso site: envelhece, pesa e a licença é deles — instalar pelo winget.
     Pasta com arquivo baixado dentro da pasta do Studio entra no BW-Setup.exe pelo robocopy /E: o GERAR-INSTALADOR.bat ignora
     "IA ARQUIVOS EXE", downloads-externos e qualquer *.exe/*.msi solto.
154. APP BW = SOFTWARE, não site (dono, 22/11): a janela abre MAXIMIZADA (--start-maximized); a 1ª tela é a ABERTURA (app/index.html, núcleo em
     tela cheia + BRIGHTWAY · SEU SOFTWARE INTELIGENTE + ENTRAR no centro) e o ENTRAR leva à página do robô (index.html). As ferramentas do PC
     ficam em app/index.html#pc (link da abertura e botão ⌂ BW). Dentro do app as páginas da plataforma ganham html.bw-no-app (modos.js, quando
     window.BW_APP existe): menu lateral SEMPRE escondido (☰ abre por cima, toque fora fecha), sem abas de celular, largura total e tudo que tem a
     classe so-web some (APP DOWNLOAD, instalar no celular, BAIXAR O APP). Opção nova que só serve na web = classe so-web.
176. Receita que FUNCIONOU (RTX 3050 6 GB notebook, Windows, 22/11 15:49 — 9/9 etapas + teste de prova ✓): Python 3.12 do python.org (arquivo exato,
     nunca o da Microsoft Store nem o 3.15) → venv → PyTorch cu124 → git clone Tencent-Hunyuan/Hunyuan3D-2 → requirements → `pip install -e .` →
     PINOS num comando só `transformers==4.46.3 diffusers==0.31.0` → snapshot_download do tencent/Hunyuan3D-2mini com DiT + VAE + config.yaml →
     gerar.py → prova. As 6 tentativas até aqui, cada uma com a sua causa: (1) Python/Git "não achados" fora do PATH → procurar nas pastas
     padrão; (2) Python 3.15 sem roda do torch+CUDA → FAIXA 3.10–3.13; (3) Python da Store em WindowsApps → recusar pelo caminho real;
     (4) faltou o VAE (allow_patterns só do DiT) → baixar as pastas que o pipeline carrega; (5) transformers 5.x renomeou a atenção do DINOv2 →
     pino; (6) pino sozinho quebrou o diffusers (resolve_revision) e a tela disse "internet caiu" → pinar o GRUPO e separar erro de versão de
     erro de rede. O pip avisa "hy3dgen requires transformers>=4.48" e mesmo assim FUNCIONA (o aviso é do metadado; o código roda com 4.46.3) —
     não "consertar" esse aviso subindo a versão sem testar no PC. Lição geral: instalador de IA de terceiros = etapas que retomam, log real
     na tela, faixa de versão, pinos em grupo, e o teste de prova no fim é o que decide; testar só simulado aqui e o REAL no PC do dono.
     Log da instalação que deu certo: docs/gerador3d/log-acerto-2026-11-22.txt (pinos aplicados, 11 arquivos do modelo, prova OK).
179. BIBLIOTECA INTEGRADA (assets/motion-biblio.js): o que existe nas outras ferramentas entra no motion como IMAGEM em data: (canvas no aparelho,
     crossOrigin "anonymous" para as do Supabase) — endereço https dentro do projeto não carrega no vídeo feito no aparelho (foreignObject, regra 82)
     nem no app do PC sem internet. O arquivo só LÊ (vigia 7.8k) e começa numa aba SEM rede (desenhos): abrir a página não pode buscar imagem de
     fora sozinha (o teste "nada sai do aparelho" pegou as 60 fotos dos personagens carregando no 1º desenho). Item novo do motor = DESENHO + VIVO
     (só de lt), conferido numa folha de quadros; motor do site e do app IGUAIS (copiar para motor/motion-motor.js na mesma entrega).
212. PLACA DE VÍDEO no painel do projeto: o navegador diz qual placa ELE usa e se desenho, leitura (mediaCapabilities.powerEfficient) e gravação
     (VideoEncoder prefer-hardware) vão pela placa — verde/âmbar/vermelho; a % de uso o navegador não lê (a tela diz onde ver); placa de verdade só pelo app BW.
214. PAINEL QUE DIZ "PELA PLACA" PRECISA DIZER QUAL PLACA: com a Intel integrada trabalhando o painel ficava verde ("pela placa") e o dono
     achava que estava tudo certo. Cada linha diz o NOME de quem faz (ex.: "pela Intel UHD (integrada)") e, se o PC tem dedicada parada, nada
     fica verde. Ajuste que depende do sistema operacional: o app BW faz com 1 toque (registro do usuário, sem administrador, confirm antes) e o
     site manda direto para a tela certa (ms-settings:); depois de mudar a placa, o navegador precisa ser REABERTO (auto: teste_video_placa.py).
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
230. CONFERÊNCIA DO VÍDEO PRONTO (app BW, motor/conferir.mjs; ideia do "raea check", feita do nosso jeito — a raea tem licença FSL que proíbe
     produto concorrente): animar.mjs e render.mjs conferem no fim; texto é medido no HTML (Range do nó de texto: fora da tela, cortado por caixa
     com overflow, letra < 2,2% da largura, área dos botões em vídeo vertical) e o CONTRASTE por foto do quadro com as letras TRANSPARENTES
     (cor mediana atrás × cor da letra; texto com sombra/contorno fica de fora); o mesmo problema aparece UMA vez (chave = tipo + texto) e as letras
     pequenas viram uma linha só — senão o relatório vira ruído. Imagem parada e preto viram AVISO (cartela final é de propósito); só o vídeo
     inteiro parado/preto/mudo é ERRO. Teste com defeitos DE PROPÓSITO + um vídeo certo que tem de passar limpo (motor/teste-conferir.mjs).
246. TAKE DO IPHONE QUE NÃO ABRE (HEVC, HDR/Dolby Vision, espacial, câmera lenta, ProRes): assets/bw-video-iphone.js (BWVideoIphone) lê o índice do MOV
     (stsd/stts/ctts/stss/stsz/stsc/stco, giro pela matriz do tkhd, HDR pelo colr — no MOV o tipo é "nclc", não só "nclx") e converte para MP4 H.264:
     NO APARELHO (VideoDecoder com o hvcC → canvas girado → VideoEncoder; som pelo BWProxy._lerSom/_somAac) quando o aparelho decodifica, senão no APP BW
     (ações videoConv* em DO_SITE → motor/converter-video.mjs: FFmpeg com NVENC testado de verdade antes de usar, senão libx264; HLG/PQ → BT.709 por
     zscale+tonemap; o FFmpeg já gira o vertical; temporário em tmp/bw-conversao apagado no fim; id só hex). O arquivo convertido fica guardado NO LUGAR
     (reabrir não converte). Ferramenta nova que importa vídeo = carregar bw-proxy.js + bw-video-iphone.js e chamar converterSePreciso. Teste do giro =
     comparar com o quadro do FFmpeg (o quadradinho verde no mesmo canto), nos DOIS sentidos (±90). Chrome de teste abre HEVC no <video> mas não no
     WebCodecs: para testar o caminho "não abre", init script que faz o <video> falhar com blob video/quicktime (auto: teste_video_iphone.py, motor/teste-converter.mjs).
263. BW CENTRAL (decisão do dono, 29/11: "como a Creative Cloud"): o BW APP é o COMBO com tudo e cada ferramenta é um app separado. Catálogo
     ÚNICO em assets/bw-apps.js (app novo = UMA linha em APPS: id, nome, o que faz, cor, páginas, ícone; ícones e manifestos por
     docs/automacoes/icones-apps.py). Instalar/desinstalar só mostra/esconde (menu, galerias, página com "＋ INSTALAR" na hora) — nada é baixado e
     NENHUM dado é apagado; a lista vai NA CONTA (apps_inst em CHAVES); sem lista salva = combo completo (ninguém perde ferramenta). Ícone próprio:
     no PC, atalho .lnk na Área de Trabalho e no menu Iniciar (pasta BW) pela ponte appAtalho (o site manda só o id; nome, ícone e página vêm da
     lista LOCAL app/apps/lista.json; valores ao PowerShell por variável de ambiente) abrindo BW.exe --bw-app=ID numa janela com o ícone do app;
     no navegador/celular, bwapp.html?a=ID com manifesto próprio (id e start_url próprios) — aberto pelo ícone vai direto ao app. Ponte do PC
     devolve {ok, valor}: o resultado da ação está em valor (a Central lia r.erro e perdia a mensagem). Janela com fundo próprio (folha da Central,
     portão) fixa a cor dos botões: no modo PRETO E BRANCO o .bw-btn.pri sumia sobre o fundo escuro (auto: vigia 7.8v, docs/testes/teste_central.py).
264. ÍCONES DOS APPS E TROCAR DE LUGAR (dono, 29/11: "troque o designer atual pelos ícones criados agora" + "que eles possam trocar de lugar igual
     o Tio Cláudio"): os cartões de galeria que abrem um app (1ª página de cada app em BWApps) recebem o ícone do app pelo próprio bw-apps.js
     (trocarIcones, sem mexer no HTML); no app do PC, app/apps/ID.png (192 px). Segurar ~0,35 s e arrastar troca o cartão de lugar
     (assets/bw-arrumar.js, cópia igual em app/bw-arrumar.js): ordem no APARELHO (ui_apps_ordem, chave página:nº da galeria); o cartão pego
     leva animation:none (o .fer do PC tem animação com fill "both", que apagava o transform do arraste); clique depois de soltar é engolido uma vez
     (auto: docs/testes/teste_arrumar.py, motor/teste-app.mjs).
266. APP INDEPENDENTE (dono, 29/11): página de ferramenta com ?app=ID (lista SOLO_PAG no layout.js) vira o app sozinho — bw-solo.js esconde a plataforma,
     exige a Conta BW (login.html?app=&volta= valida volta por regex) e o nome guardado em sessionStorage só vale em janela instalada/app do PC. Regra de
     visual com display:…!important em cartão de galeria precisa da exceção a[data-bwa-oculto]{display:none!important} (app desinstalado reaparecia).
279. TUTORIAIS SÓ NO FIM (regra do dono, 30/11: "os tutoriais devem ser feitos só ao final do projeto com tudo revisado e aprovado; focar no
     desenvolvimento e ajustes"): mudar uma ferramenta NÃO puxa mais recaptura de telas nem narração nova no mesmo commit — o tutorial fica como está
     (a narração gravada que não bate mais o texto cai sozinha na voz do aparelho) e entra numa lista "tutoriais a refazer" nas Pendências; os tutoriais
     são refeitos de uma vez quando o dono aprovar a ferramenta. Visor das páginas (PDF): a prévia usa a MESMA conta de lugar do arquivo (mLugares
     para miniatura e pdf-lib); BWHeic.converterSePreciso devolve null quando não precisa converter (guardar o original nesse caso).
     REFORÇADA em 08/12 (dono: "deixe como regra os tutoriais quando eu testar e aprovar tudo"): nenhum tutorial (texto, captura de telas ou narração) é feito
     ou refeito por iniciativa do Claude, nem "no fim da leva" — só depois de o dono TESTAR e dizer que APROVOU a ferramenta. Até lá, o que muda vai para o
     manual do usuário e para a lista "tutoriais a refazer" das Pendências.
     MANUAIS TAMBÉM (dono, 10/12: "deixe os manuais de fora. Vamos fazer os manuais quando eu validar todo o app no futuro"): o MANUAL DO USUÁRIO
     (docs/manual, Brightway-Guia-do-usuario.pdf) e o tutorial em PDF do app BW não são mexidos a cada entrega — só quando o dono validar o app inteiro.
     Isso SUSPENDE a etapa 4 do FECHAMENTO e o item "manual" da etapa 5f até lá; o que muda vai para a lista "manual a refazer" das Pendências.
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
319. MESMO PADRÃO EM TODOS OS APARELHOS (regra do dono, 03/12: "sempre faça o mesmo padrão para os dispositivos, adequando a situação de cada ambiente"):
     conserto, função ou fluxo feito para um aparelho (iPhone, Android, PC, app BW) é levado na MESMA entrega aos outros, ajustado ao que cada ambiente
     pede — nunca fica "só no iPhone". Ex.: a cópia leve antes do render (iPhone: todo take; Android: só o take PESADO — HEVC, > Full HD, > 12 Mbps ou que
     já tem proxy; PC: não precisa, o motor lê o original pela placa); emenda vazia não cria transição ao arrastar em nenhum aparelho (nem com o mouse).
     Ao fechar a entrega, dizer numa linha o que valeu para cada aparelho e o que ficou diferente e por quê (auto: teste_video_render_android.py).
395. QUEM DECODIFICA DIFERENTE DA PRÉVIA TEM DE SER CONFERIDO (feedback 13/12: vídeo salvo de cabeça para baixo, prévia certa): toda imagem que chega por um
     caminho diferente do <video> da prévia (motor/WebCodecs, cópia nativa, conversão) é comparada uma vez com o quadro do ORIGINAL desenhado pelo navegador
     (32 px, cinza, giros 0/90/180/270 com a proporção certa; só corrige se o girado for bem melhor e a imagem não for lisa) — corrige sozinho e anota no 🩺.
     Recurso que carrega da internet só quando aparece (foto de objeto realista) precisa de "pronto" ANTES do vídeo final: o render não espera nada que não
     peça. Teste do defeito = simular o aparelho errado (quadro virado no VEMotor) e conferir o ARQUIVO (auto: teste_video_giro.py).
381. trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.

## Pendências abertas (39)

- [ ] (23/12) APP DO PC 1.9.95 — dono instalar pelo BW-Setup.exe novo e testar: botão direito num PDF → Abrir com → BW (abre no leitor); Marketing → GRAVADOR DE TELA dentro do app (tela + som do computador + microfone). O "Abrir com" só aparece para quem instalar pelo BW-Setup novo (quem só tocar em ATUALIZAR ganha o resto, não o registro no Windows).
- [ ] (23/12 noite) GRAVADOR: (1) app do PC 1.9.96 PUBLICADO (pacote + BW-Setup.exe) — dono instalar/atualizar e PROVAR no Windows dele que a borda vermelha não sai no vídeo (tela toda e área); (2) dono testar área, 4K/Full HD/HD e Minhas Gravações no Chrome; (3) BW Tela (BETA) nova no Android: qualidade e pasta Movies/Minhas Gravações; (4) área no Android ainda não existe (cortar depois no editor) e a borda também não (sairia no vídeo).
- [ ] (16/12 08:40) PC: dono testar o ◆ do volume no painel SOM e criar um projeto escolhendo a pasta dos vídeos prontos (exportar e conferir que caiu nela; abrir outro projeto e ver que não herdou). Entra no pacote do app do PC de hoje.
- [ ] (14/12) EDITOR: dono testar no PC — cadeado, olho, USAR NO EDITOR de um motion, ⚡ RENDERIZAR e se ficou mais leve. Decidir: item renderizado virar MP4 no projeto; letra/cor por campo do motion. Entra no app do PC de hoje.
- [ ] (13/12) MURAL DAS CONEXÕES no ar (SQL rodado 18:25): dono testar com uma conexão de verdade (avisar um post, apoiar, convite REDES). Falta: decidir se o aviso pode ir só para algumas conexões (hoje vai para todas as ativas; pede SQL novo) e o app do PC do fim do dia.
- [ ] (13/12) REDES SOCIAIS: dono (PRO) colar um relatório real da Muse em Marketing → Redes sociais → COLAR RELATÓRIO (ou na caixa do assistente) e dizer o que a IA errou. DECIDIDO 13/12 16:44 (dono: "pode ser só para os PRO"): o colar fica só no PRO. Etapas seguintes: YouTube e Instagram automáticos; depois Meta/TikTok (aprovação). Entra no app do PC do fim do dia.
- [ ] (11/12) DOMÍNIO bwhubpro.com.br — FASE 2 (virada): (a) Claude: app do PC 1.9.87 aceitando os dois endereços (pacote de hoje) e esperar 2–3 dias os apps se atualizarem; (b) criar o
      arquivo CNAME + ligar HTTPS no GitHub Pages (Settings → Pages; precisa do dono logado), trocar Site URL do Supabase, origem do Google OAuth, server.url do Android, SITE das funções
      (links de e-mail), security.txt, textos do site e manifestos; avisar os usuários (entrar de novo; o que é só do aparelho não acompanha → Backup no aparelho). Dono: ativar o token de
      2 etapas no Registro.br. BW Produções passa a bwhubpro.com.br/bw-producoes até ter domínio próprio.
- [ ] (10/12) CONEXÕES NO AR (SQL rodado 19:58): dono abrir Minha empresa → Conexões → ＋ CONVIDAR, mandar o link ao Anderson (ele precisa estar numa EQUIPE e o evento usar essa equipe) e dizer o que ajustar. Etapa 2 = cachês (a receber / recebido, com a chave "mostrar valor"). Depois: tipos Parceiro e Cliente. Entra no app do PC de hoje.
- [ ] (10/12) SERVIÇO × PRODUTO: dono lançar um RECEBI como PRODUTO, tocar no selo ⇄ de um fixo e de um evento, e conferir o ⇩ PUXAR do Pró-labore. Entra no app do PC de hoje.
- [ ] (10/12) PRÓ-LABORE E LUCRO: dono abrir Minha empresa → Indicadores → ◔ PRÓ-LABORE, pôr os números reais, salvar e mandar o resumo (⧉ COPIAR) para a contabilidade conferir; dizer o que ajustar. Entra no app do PC de hoje.
- [ ] (10/12) APP BW 1.9.86: dono instalar o BW-Setup.exe novo (ou ATUALIZAR no app) e testar Pró-labore, Serviço × Produto e os atalhos da página principal no PC.
- [ ] (08/12) LEVA "ESTUDO ARTCRAFT" PRONTA PARA TESTE DO DONO — vídeo: 🎚 ABAIXAR NA FALA, ⭐ MEUS PADRÕES, ✂ TIRAR PAUSAS, ✍ CORTAR PELO TEXTO (logado), comandos pelo assistente; PDF: Comprimir, PDF pesquisável (1ª vez baixa o leitor), ▮ Tarja; fotos: CURVAS/NÍVEIS/COR POR COR/LUT e abrir um .psd real; motion: ⬇ LOTTIE. Depois do OK: manual, tutoriais, pacote do app do PC e .exe.
- [ ] (05/12 17:45) LEGENDA AUTOMÁTICA: função bw-ia com ?palavras=1 PUBLICADA e testada no ar. Falta o dono testar com um vídeo real com fala (PC e celular) e dizer quais estilos/fontes faltam. Tutorial só no fim (regra 279). Pacote do app do PC/.exe: pendente.
- [ ] (04/12 10:40) Android: dizer se os 2 takes curtos do fim (IMG_3688 e IMG_3690) têm som no original — no vídeo exportado o último saiu mudo. Claude: pré-arranque quando o play começa a menos de 0,6 s da emenda; manual, tutorial e pacote do app do PC (03–04/12).
- [ ] (04/12 09:10) Android e iPhone: ↻ ATUALIZAR (versão 90). Android: importar de novo os takes "não achados"; PLAY pelas emendas com 🩺 e mandar o relatório (procurar "quadro(s) PRETO(S)"). Testar a janela de entrada (Novo projeto, Projetos, Mídia). Claude: manual, tutorial e pacote do app do PC com a janela de projetos.
- [ ] (04/12 00:05, dono: "deixe anotado, amanhã continuamos") RETOMAR: (1) ler os 🩺 do app Android novo (cópia nativa: tempo por take, se o play engasga enquanto ela roda → se sim, fazer a cópia esperar o play) e do Safari/Chrome na v86 (tela PREPARANDO OS TAKES); (2) conferir se o apagão na emenda sumiu (v85); (3) iPhone: quadros de 60–100 ms o tempo todo no play (custo de desenho, ainda não investigado); (4) atrasados: manual, pacote do app do PC e .exe com as mudanças de 03–04/12.
- [ ] (02/12 16:00) PLAY PELO MOTOR: dono fazer ↻ ATUALIZAR no app BW (versão 71), tocar um projeto real com 🩺 ligado e mandar o relatório (linha "Play pelo motor"). Claude: take coberto não decodificar, 60p→30 no play, render de prévia, motor para AVCHD, manual + pacote do app + .exe.
- [ ] (02/12 15:20) AVCHD NO LUGAR + RENDER: dono fazer ↻ ATUALIZAR no app BW, abrir o take "00001 (16 pedaços).MTS" (já está na biblioteca), conferir o SOM e pular para
      1 h e 2 h 30; exportar um projeto real e dizer o tempo. Claude: motor para MPEG-TS (exportar AVCHD rápido), som de projeto longo no render, tocar pelo motor
      (etapa B), marca de cor Rec. 709, manual + pacote do app + .exe.
- [ ] (02/12) AVCHD: dono fazer ↻ ATUALIZAR, ＋ IMPORTAR os 16 .MTS (00001–00016) do cartão, tocar em 📼 JUNTAR EM UM TAKE, escolher um HD com 34 GB livres e dizer o tempo e se o take de 3 h abriu com som. Claude: manual, pacote do app e .exe; ler AVCHD no lugar (sem cópia); declarar Rec. 709 na saída; export profissional pelo app BW.
- [ ] (01/12 23:35) IMPORTAR POR REFERÊNCIA: dono fechar e abrir o app BW e (conferido pelo Claude no app em 01/12 23:50: voltam sozinhos); takes já importados antes continuam como cópia (tirar e importar de novo para liberar o espaço).
- [ ] (01/12) BW ACADEMIA IA: gravar as 6 vídeo-aulas (docs/academia/roteiros-video.md) e as 12 pílulas (docs/academia/pilulas.md); mandar o link do canal do YouTube; Claude: pôr os links no campo v, manual do usuário e pacote do app do PC.
- [ ] (30/11) BW-Setup.exe 1.9.76: o gerador não abriu pelo clique remoto (arquivos já em Vídeos\\bw-reels-studio). Dono: dois cliques em "5 - GERAR INSTALADOR EXE" e avisar. Quem tem o BW atualiza sozinho.
- [ ] (29/11) BW CENTRAL: dono atualizar o BW do PC para 1.9.67, abrir BW CENTRAL, desinstalar e instalar um app (ex.: BW PDF) e conferir o ícone
      "BW PDF" na Área de Trabalho abrindo direto no PDF; no celular, ↗ CRIAR ÍCONE de um app. Decidir: conta nova começa com o combo inteiro
      (hoje) ou só com alguns apps? BW-Setup.exe 1.9.67 depende do PC do dono (quem tem o BW atualiza sozinho).
- [ ] (28/11) APP ANDROID: instalar o .apk novo (Downloads → App BW para Android), abrir o editor de vídeo com as fotos .HEIC e tocar no robô do
      assistente (deve pedir o microfone, gravar e responder FALANDO); dizer se ainda fecha.
- [ ] (23/11 00:37, dono: "depois terminamos, grave o que falta") FALTA: (a) dono testar no iPhone — ＋ IMPORTAR/＋ abrindo a galeria, .MOV da câmera sem ⚠
      (importar de novo), rebote (dizer em qual parte ainda quica), folha MÍDIA vazia, pinça na prévia, layout de app, rastreio com mão/corpo reais;
      (b) dono testar no PC — laço de vários takes e avisos pequenos; (c) Claude — manual do usuário (Testes e soluções, editor de fotos no dedo, máscara por
      seleção, rastreio/elementos, laço), METODOS.md, pacote do app BW (VERSAO, cópia sem internet, novidades, tutorial) e, depois, o dono gera o .exe;
      (d) rodar docs/testes/teste_testes.py e teste_video_app.py inteiros (não terminaram na última rodada).
- [ ] (22/11) TAKES: dono importar de novo os takes do evento (os 26 que "não abriam") no editor de vídeo e dizer se abriram; decidir sobre o PROXY no app BW (ler qualquer formato de câmera).
- [ ] (22/11) MOTION: dono abrir Marketing → Estúdio de motion, testar os itens novos e a BIBLIOTECA INTEGRADA (personagens, objetos, desenhos). BW-Setup.exe 1.9.30: publicado 17:10.
- [ ] (22/11) ÁLBUM 3D: dono abrir Marketing → Álbum 3D e efeitos no celular e no PC, pôr fotos de um evento real, trocar de modelos e gerar um vídeo; dizer quais modelos quer a mais (e o BW-Setup.exe 1.9.25: dois cliques em "5 - GERAR INSTALADOR EXE").
- [ ] (22/11) ABERTURA DO APP: dono atualizar para 1.9.17 e escolher VÍDEO, FOTO + MUNDO ou MUNDO (chave no alto); conferir o ENTRAR e o menu escondido. BW-Setup.exe 1.9.16 depende do PC (o do site atualiza sozinho).
- [ ] (22/11) EDITOR NO CELULAR: dono abrir o editor de vídeo no celular e dizer o que ainda falta para ficar como o CapCut (tempo do "segurar"
      hoje é ~0,5 s — pediu 2 s: confirmar se quer mesmo mais longo). BW-Setup.exe 1.9.14 depende do PC (o 1.9.12 do site atualiza sozinho).
- [ ] (22/11) BW-Setup.exe 1.9.13: os arquivos novos já estão em Vídeos\bw-reels-studio, mas o gerador não abriu pelo clique remoto (3 tentativas,
      nenhuma janela). Dono: dois cliques em "5 - GERAR INSTALADOR EXE" e avisar o Claude, que traz o .exe. Quem já tem o app atualiza sozinho para a 1.9.13.
- [ ] (20/11) BW-Setup.exe 1.9.3: o pacote e a atualização automática já estão no ar (quem tem o app a partir da 1.4 atualiza sozinho); só o
      instalador novo depende do PC do dono — dois cliques em "5 - GERAR INSTALADOR EXE" (Vídeos\\bw-reels-studio, com os arquivos da 1.9.3) e
      avisar o Claude, que traz o .exe e publica. Conferir no PC e no celular as letras novas dos modos de JOGOS.
- [ ] (20/11) APP BW 1.9: dono abrir o BW no PC, tocar em ATUALIZAR quando o aviso aparecer e conferir MINHA EMPRESA, MINHA CASA e APARÊNCIA; fechar as
      janelas pretas do gerador do instalador que ficaram abertas ("Pressione qualquer tecla").
- [ ] (20/11) AMBIENTES: dono conferir na conta dele se cada lançamento antigo caiu no lugar certo (LANÇAMENTOS PJ × PF) e se as tarefas antigas da
      agenda foram para a agenda certa (Pessoal/Casa/Saúde = casa; o resto = empresa). Decidir: INVESTIMENTOS fica em MINHA CASA? o sino de AVISOS
      deve separar empresa e casa? (Manual e pacote 1.9 do app BW: FEITOS 20/11 14:20.)
- [ ] (20/11) ESTÚDIO DE MOTION: dono abrir no ar (Marketing → Estúdio de motion), montar algo, testar ✨ CRIAR EFEITO logado e GERAR NESTE APARELHO no celular; no PC, atualizar o BW para 1.6 e testar GERAR NO APP BW com fundo transparente.
- [ ] (19/11) INSTALADOR 1.4: GERADO e publicado em 19/11 22:25 (com a preparação automática); dono instalar; a partir dela as atualizações chegam sozinhas. Antes: dono abrir Vídeos\\bw-reels-studio\\instalador\\BW-Setup.exe, avançar até o fim e abrir o ícone BW; dizer se instalou e abriu. Decidir sobre a licença comercial do Inno Setup.
- [ ] (17/12, Claude · EDITOR) NARRAÇÃO da v125: conferir o microfone no app Android (.apk: RECORD_AUDIO + liberar na WebView) e no app do PC (permissão de mídia do Electron) — é da PLATAFORMA. No navegador funciona.
- [ ] (26/12 16h24) .aab 1.0.349 ENVIADO ao teste fechado Alpha (lançamento 10, 100%, SHA-256 71a7a041…), "Alterações em revisão". APROVADA 26/12 16h49, no ar para os testadores. Falta, num Android de verdade: EXPORTAR no editor de fotos deve gravar em Pictures/Brightway. PC: pacote + BW-Setup.exe no fechamento do dia (editor de fotos com EXPORTAR).
- [ ] (25/12) APP DO PC 1.9.99 (pacote + BW-Setup.exe) publicado: dono atualizar e conferir a abertura.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 23/12/2026 08:36 · Claude: Claude (regra do dono: site, Android e PC juntos): APP BW 1.9.95 a partir do pacote PUBLICADO 1.9.94 — PDF pelo 'Abrir com' do Windows abre direto no leitor (ponte BWAbrirNativo no programa, igual à do Android; o instalador registra o BW no 'Abrir com' de .pdf sem virar padrão), GRAVADOR DE TELA funciona dentro do app (tela onde a janela está + som do computador), cópia sem internet com o site de hoje; teste-abrir-pdf novo (sha256 do arquivo igual na página) e teste-app ✓; BW-Setup.exe 1.9.95 gerado no PC do dono e publicado (52,3 MB, versão conferida dentro do .exe). NÃO provado: Windows de verdade ('Abrir com' e som do computador no app). teste-electron do pacote já falhava 1 conferência antes desta versão (BW CENTRAL abre app-inicio).
- 23/12/2026 17:29 · Claude: Claude (dono: 'gravar a própria tela do celular, eu utilizando nosso app'): GRAVADOR no app BW Tela (BETA) — quem começa a gravar e vai usar o app, ao voltar ao gravador vê o PARAR de novo (antes a página esquecia a gravação em andamento); o texto avisa que pode sair da página e que se escolhe 'tela inteira'. teste_gravador com o caso. NÃO provado: aparelho real.
- 23/12/2026 17:44 · Claude: Claude (dono, 23/12 tarde): GRAVADOR DE TELA — ícone próprio na frente do Marketing (estava escondido em Ferramentas de texto) e em Minha empresa; escolher a ÁREA (livre, 16:9, 9:16, 1:1), 4K/Full HD/HD, REC no título e borda vermelha fora do arquivo (no app do PC 1.9.96, ainda não publicado; no site só quando a tela inteira não está sendo filmada); MINHAS GRAVAÇÕES com projetos, guardadas no aparelho enquanto grava e recuperadas se a página fechar (gravador-projetos.js novo). BW Tela (BETA) ganhou qualidade e a pasta Movies/Minhas Gravações. FOTO COLAGEM: saiu a logo e o nome da Escolinha na TV; ficaram os 32 modelos como 🏫 Escola, com desenho no lugar da logo (a pessoa pode pôr a dela). NÃO provado: Windows, Chrome e Android reais.
- 23/12/2026 18:25 · Claude: Claude (dono: 'sim'): APP BW 1.9.96 a partir do 1.9.95 — GRAVADOR com borda vermelha + REC numa janela fora da captura (por fora da área; a página confere e tira se aparecer), janela do BW sai da frente na hora da foto da área, cópia sem internet com o site de hoje (área, 4K, Minhas Gravações, colagem sem logo de terceiros); teste-abrir-pdf (6 conferências novas do REC) e teste-app ✓; BW-Setup.exe 1.9.96 gerado no PC do dono e publicado (52,2 MB, versão conferida dentro do .exe). NÃO provado: Windows de verdade (a borda fora do vídeo).
- 24/12/2026 01:08 · Claude: Claude (fechamento do dia, regra site+Android+PC): BW-Setup.exe 1.9.97 gerado no PC do dono e publicado (versão conferida dentro do .exe). Google Play: produção travada pelo Google (12 testadores por 14 dias; hoje 10) — anotado nas pendências.
- 24/12/2026 18:41 · Claude: Claude (dono: 'faça o restante'): APP DO PC 1.9.98 (pacote + BW-Setup.exe) com as correções da manhã (Foto colagem e Álbum 3D abrindo rápido). Teste do app: tudo certo. Instalador conferido por dentro (site e motor novos; o tamanho menor é só compressão). Google Play: +1 testador na lista (30) e painel marcando 12 participando; contam agora os 14 dias. NÃO provado: instalação do .exe num PC limpo.
- 25/12/2026 23:39 · Claude: Claude: FECHAMENTO DO DIA (regra do dono: site, Android e PC juntos). ANDROID 1.0.348 enviado ao teste fechado Alpha, em revisão no Google. PC 1.9.99: pacote + BW-Setup.exe publicados; instalador aberto por dentro: site e motor 1.9.99 idênticos ao pacote, nenhuma chave dentro. NÃO provado: instalação num PC limpo e aparelho do dono.
- 26/12/2026 22:34 · Claude: Claude: FECHAMENTO DO DIA (regra do dono: site, Android e PC juntos). PC 2.0.0: pacote + BW-Setup.exe com o editor de fotos novo (janela EXPORTAR, PNG fundo transparente, olho embaixo); instalador aberto por dentro: site e motor idênticos ao pacote, nenhuma chave dentro. Android 1.0.349 já no ar para os testadores. NÃO provado: instalação num PC limpo e aparelho do dono.
