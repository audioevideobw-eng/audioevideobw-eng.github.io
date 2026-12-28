# Fechar uma entrega e publicar (versões, sw.js, vigia, diário)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Toda mudança termina igual: versão nova nos links, cache do service worker, vigia verde, teste da área, diário e publicação. Esta é a tarefa que mais se repete; os erros aqui foram esquecer a versão (navegador com arquivo velho), publicar a partir de cópia velha e confiar que 'publicou = está no ar'.

**Arquivos principais:** sw.js, docs/vigia/vigia.py, AGENTS.md, todas as *.html (links ?v=)

## Regras e erros já vividos nesta área (68)

12. Mesma versão `?v=` de CSS/JS em todas as páginas + `CACHE` do sw.js subido (auto).
33. Dado novo do usuário (ex.: mkt_leads, mkt_modelos, mkt_redes, mkt_config) → entra em CHAVES do bw-sync E no vigia (7.8a).
    Editor de fotos (fotos.html) nunca envia fotos para a nuvem (vigia 7.8a).
40. Editor de fotos: kit MINHA MARCA só no IndexedDB do aparelho (exporta/importa .json); assets/fotos.js nunca usa fetch/upload/
    BWSync (vigia 7.8a confere fotos.html + assets/fotos.js).
41. Botões de ação de uma linha (✎ ALTERAR, ✕) ficam JUNTO DO NOME, nunca na última coluna de tabela larga (no celular ficavam escondidos
    à direita e "não dava para alterar"). Excluir sempre pede confirmação. Lista com muitos campos no celular = cartões (auto: vigia).
43. Relatório que "tem anexos" junta os ARQUIVOS de verdade no fim (assets/bw-anexos.js: pdfMake → getBuffer → pdf-lib, link temporário
    do bucket privado); arquivo que não abre não trava o PDF — entra na lista "não entrou" mostrada ao usuário (auto: vigia).
50. IA CRIATIVA (decisão do dono, 16/11): a ÚNICA saída do editor de fotos para a internet é assets/fotos-nuvem.js → Edge Function
    bw-ia-imagem (Cloudflare FLUX.2), só depois de confirm() da pessoa, cópia pequena (≤ 504 px), nada guardado, resultado vira foto NOVA
    ao lado da original; nudez/sexual recusado na função; 15 imagens/dia por conta, somando editor e CRIADOR IA (auto: vigia 7.8a).
53. Teste com Playwright e recurso externo (CDN, Edge Function): `service_workers="block"` — o sw.js busca direto na rede e a rota
    simulada do Playwright não vale (o QR "não aparecia" só no teste).
60. CERTIFICADO DIGITAL (assets/bw-assinar.js): o .pfx e a senha NUNCA saem do aparelho (sem fetch/upload/supabase/BWSync/localStorage no
    módulo — vigia); senha em type=password, limpa depois de cada tentativa e nunca guardada; "lembrar" guarda só o ARQUIVO no IndexedDB
    bw_cert (opt-in, ESQUECER apaga). Os A1 da ICP-Brasil vêm no formato ANTIGO (chave 3DES + certificados RC2-40): WebCrypto não abre,
    por isso node-forge. Teste SEMPRE com certificado de TESTE criado na hora (nunca o do dono) e valide com pdfsig ("Signature is Valid").
    O Claude não digita senha de certificado: o dono digita (auto: teste_assinatura.py).
64. LEITOR (assets/bw-leitor.js): PDF com texto → pdf.js (exato), foto → Tesseract + imagem tratada, códigos → ZXing; valor/vencimento do
    BOLETO saem do código (FEBRABAN, DVs conferidos; fator de vencimento com a nova base 22/02/2025, boleto antigo cai na base 1997) e vencem
    o texto; à IA vai só tapar(texto) (vigia). Código colado aceita pontos/traços/espaços. Campo `label` da página global é MAIÚSCULO:
    textos longos em label precisam de text-transform:none.
70. O site NUNCA fala com o PC do usuário por endereço local (vigia 7.2 recusa localhost/127.0.0.1): a ponte com programa instalado no
    computador é um ARQUIVO baixado (.bwreels.zip em Downloads) que o programa do PC vigia — nada de servidor local no código do site.
76. Vídeos de exemplo da galeria saem dos MESMOS roteiros dos modelos (assets/reels-modelos.js → motor/exemplos-web.mjs); teste confere
    que todo modelo tem .mp4 + .jpg. sw.js não guarda vídeo/áudio nem pedido com Range (o Safari não tocava o vídeo vindo do cache).
84. BW REELS PRO — projetos na CONTA (chave reels_projetos, em CHAVES + vigia): vai só o roteiro/textos; mídias, trilhas e personagens
    próprios continuam no IndexedDB do aparelho (avisar ao enviar para o PC). Junta por id com o `atualizado` mais novo; apagar em outro
    aparelho só apaga aqui o que tem `naConta` e nunca o reel aberto. Fila celular → PC = campo `paraPC` no próprio projeto (sem tabela nova).
    Função que depende de serviço ainda não aprovado (Google Drive/Dropbox) aparece DESLIGADA com "disponível em breve", nunca como botão que falha.
88. APLICATIVO BW REELS (Studio, motor/app.mjs): a janela abre também a plataforma, então a ponte com o PC (`bwNode`) confere QUEM chama —
    só as telas locais do app usam tudo; a plataforma só pode pedir `inicio`/`info`; qualquer outro site é recusado (teste com site "de fora").
    Login = a página de login da plataforma dentro da janela; o app guarda só id/e-mail/nome + validade de 7 dias, nunca senha nem token.
    Ação que navega a janela e mexe na conta (SAIR) desliga antes o vigia de "página carregou" — senão ele registrava a conta de novo.
90. USO SEM INTERNET no aplicativo (motor/offline.mjs): rede primeiro, cópia do disco quando faltar; guarda só GET da plataforma e das CDNs
    da lista; nunca Supabase, nunca POST. `serviceWorkers: 'block'` na janela (o sw.js passaria por fora da troca). A cópia que vai no
    instalador (site-offline.zip) é gerada do repositório a cada pacote — página nova do site = gerar o pacote de novo.
98. Tirar uma página: ANTES, listar tudo o que só ela fazia (Fluxo de caixa: lançar, FIXOS recorrentes, PDF do mês) e levar para a página nova
    no MESMO formato de dados (neg_fixos, ids fixo_<id>_<data>); o endereço antigo vira redirecionamento (e entra em SEM_MENU do vigia), e
    todo link, menu, sino, agenda, agente e manual que apontava para ela é trocado no mesmo commit.
102. PROMPT IA (promptia.html + assets/promptia.js): biblioteca em public.bw_trends (leitura pública, gravação só is_bw_admin, RLS —
     docs/sql/2026-11-19-prompt-ia.sql) + imagens no bucket público "trends" (só ADM envia); a análise manda a imagem para a bw-ia
     (campo "imagem", modelo com VISÃO da Groq) SÓ depois de confirm(), cópia ≤ 768 px JPEG, nada guardado; o promptia.js nunca grava na
     conta (vigia). Modelo de visão da Groq muda de nome: a função tenta uma LISTA (MODELOS_VISAO) e devolve {erro:"visao", detalhe}.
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
128. Recurso que depende da MÁQUINA do usuário (placa de vídeo): ler pelo WebGL (WEBGL_debug_renderer_info) dá o NOME, nunca a VRAM —
     a memória sai de uma tabela de modelos e o usuário CONFIRMA num seletor (ui_3d_maquina), que passa a mandar; a leitura fica no módulo
     (BW3DPlano.maquina), nunca uma cópia na tela, senão recarregar volta ao valor estimado. Veredito honesto: os geradores 3D abertos rodam
     em CUDA, então placa AMD/Intel/Apple com 24 GB NÃO "aguenta" — cai em nuvem; número de VRAM de modelo de IA leva a data da conferência
     (auto: teste_3d_plano.py, vigia 7.8e).
139. AMBIENTE ÚNICO (decisão do dono, 20/11): a LINHA DO TEMPO é o centro e as ferramentas criam para ela. Toda criação passa pela
     biblioteca ÚNICA (assets/bw-criacoes.js, IndexedDB bw_criacoes, nada sai do aparelho) e entra no editor de vídeo como a mídia
     "bc-<id da criação>", levando consigo a ferramenta de origem e o id do projeto: o ✎ reabre lá (?p=&voltar=video&criacao=) e o que
     voltar TROCA NO LUGAR — mesmo clipe, mesmos cortes, efeitos e volume (só encurta se o arquivo novo for mais curto). Botão novo numa
     ferramenta = `BWCriacoes.aoLado("<id do botão de baixar>", {…})`: nasce ao lado do que já existe, copiando a classe dele, sem mexer no
     HTML da página; a barra "⟵ linha do tempo" também se injeta sozinha (auto: vigia 7.8f, docs/testes/teste_criacoes.py).
152. LAYOUT DE APP (assets/ve-app.js + ve-app.css, decisão do dono com prints do CapCut): no celular/tablet (≤ 900 px ou toque ≤ 1180 px) o editor
     vira app — topo fino, prévia grande, ▶ no meio, linha do tempo fina com a AGULHA PARADA NO MEIO (rolar = andar no vídeo; padding de meia
     largura no #veRolo, scrollLeft = T × PPS), FAIXA DE FERRAMENTAS que rola para o lado e muda com a seleção, FOLHA de baixo com UM grupo do
     AJUSTES (o grupo leva data-g; a folha esconde os outros). O ve-app.js NÃO desenha nada de novo: MOVE os pedaços que o video-editor.js já
     desenha (#veProp, #veMidia, #veCriar…) e clica nos MESMOS botões — mudança de função continua sendo feita no video-editor.js. Ele vem ANTES
     do video-editor.js (liga html.ve-app; vigia 7.8h). No app, dedo em take NÃO escolhido rola; toque (click) escolhe; segurar abre as opções.
     UM layout só no celular (dono, 22/11: "deixe um só") — ?layout=classico existe só para os testes de função antigos; o teste_video_app.py cobre o app.
171. ÁLBUM 3D (album3d.html + assets/album-motor.js + assets/album.js; dono: "modelos definidos, só substitui os arquivos; álbum; efeitos 3D com
     vídeo e imagem; celular e PC; biblioteca vasta"): modelo novo = UM mod({...}) com quadro(t) → peças + câmera (nunca código espalhado);
     fotos/vídeos/música só no IndexedDB bw_album (vigia). Projeção normalizada: dist muda só a perspectiva — aproximar/afastar é cam.zoom
     (A.fit). Sombra e transparência por CAMADA (source-atop + colar com a opacidade): triângulo a triângulo deixa listras nas emendas.
     Revisar TODO modelo numa folha de quadros antes de publicar (achou grade pequena, faixa bagunçada, filme sumindo). Entra também como
     botão-link nos modos do ESTÚDIO 3D (o laço de cliques dos modos só liga quem tem data-m) (auto: teste_album.py).
173. FOTO DE EVENTO É PRIVADA (22/11): bucket eventos-midia NÃO é público (docs/sql/2026-11-22-fotos-privadas.sql). O dono abre por link
     temporário (BWSync.urlSegura entende o endereço público antigo dos dois buckets — dado antigo continua valendo como "nome"); o cliente só
     pela Edge Function bw-galeria (token de bw_galerias → links de 1 h, só a pasta do evento, Verify JWT desligado). Pasta sem registro em
     bw_eventos não assina nem para o dono (bw_evento_meu): teste registra o evento com BWSync.registrarAgora e apaga a linha no SQL depois.
     Script comum (bw-sync.js) sempre com ?v= em TODAS as páginas: sem ele o navegador ficou com a versão velha 10 min depois de publicar (auto: vigia 7.7b).
177. Biblioteca de modelos = LISTA de combinações (modelo + estilo + cores + fontes + animação), nunca arte pronta: as miniaturas são desenhadas
     pelo MESMO render() com dados de exemplo (troca E por um instante e devolve no finally). Animação em canvas = cada quadro só de t
     (bichinhos e efeitos em assets/convite-anim.js, desenho próprio); o laço da prévia NÃO chama gravar() por quadro (o debounce nunca
     terminava) — gravar fica no agendar(). Fundo pronto vai para um cache por tamanho+estilo+cores (redesenhar a cada quadro travava).
     Modelo de fundo claro não usa o degradê escuro padrão (rodapé ficava "sujo"): tabela CAIXA_ESTILO (nenhum/vidro). Arrastar item na
     prévia só tira o toque da página (touch-action:none) quando há item para arrastar. Vídeo = BWReelsCelular.gerar com desenhar(t)
     (auto: teste_convites.py confere o MP4 no ffprobe e quadros diferentes; vigia 7.8j).
179. BIBLIOTECA INTEGRADA (assets/motion-biblio.js): o que existe nas outras ferramentas entra no motion como IMAGEM em data: (canvas no aparelho,
     crossOrigin "anonymous" para as do Supabase) — endereço https dentro do projeto não carrega no vídeo feito no aparelho (foreignObject, regra 82)
     nem no app do PC sem internet. O arquivo só LÊ (vigia 7.8k) e começa numa aba SEM rede (desenhos): abrir a página não pode buscar imagem de
     fora sozinha (o teste "nada sai do aparelho" pegou as 60 fotos dos personagens carregando no 1º desenho). Item novo do motor = DESENHO + VIVO
     (só de lt), conferido numa folha de quadros; motor do site e do app IGUAIS (copiar para motor/motion-motor.js na mesma entrega).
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
227. APP ANDROID — VOLTAR E ROLAGEM (dono, 24/11: "rolagem e navegação muito bugadas"): o Capacitor SEM o plugin App não trata o botão/gesto
     voltar — ele FECHAVA o app. MainActivity tem OnBackPressedCallback: 1) BWAndroid.voltar() (bw-android.js) manda Esc para a página e diz se algo
     aberto por cima (camada fixa ≥ 12% da tela, dialog, classe do <html>) mudou; 2) senão webView.goBack(); 3) na 1ª página, moveTaskToBack (não mata o
     app). WebView com setOverScrollMode(NEVER) (sem o "esticar" das pontas no Android 12+) e setTextZoom(100) (a letra grande do sistema estourava a
     largura). Mudança nativa só chega com o .apk novo (o workflow monta sozinho); a do bw-android.js chega pelo site (subir ?v= no modos.js).
     Teste: docs/testes/teste_android.py (menu e folha do editor fecham no voltar; sem nada aberto passa a vez).
229. MESMO ENDEREÇO, SITES DIFERENTES (25/11/2026, guia "100 pontos de segurança"): GitHub Pages não deixa mandar CABEÇALHOS (X-Frame-Options, HSTS,
     frame-ancestors) e o navegador IGNORA o frame-ancestors no <meta>. Contra clickjacking vale o bloco #bwAntiMoldura (seguranca-paginas.py, no <head>
     de TODA página e no molde dos ambientes — chaves dobradas porque o molde usa .format): a página nasce escondida e só aparece sozinha na aba ou num
     quadro do PRÓPRIO endereço (TESTES E SOLUÇÕES e prévias continuam); num site de fora ou quadro com sandbox fica em branco. Junto: <meta name=
     "referrer" content="strict-origin-when-cross-origin"> (link para fora não leva ?g=TOKEN/?t=). security.txt em .well-known (o Jekyll ignora pasta
     com ponto → _config.yml com include) com Expires de até 1 ano — o vigia avisa 30 dias antes de vencer. Brightway e BW Produções (/bw-producoes/)
     são a MESMA ORIGEM: dividem o armazenamento do navegador onde fica a sessão do login; script de fora numa delas roda com o mesmo acesso —
     por isso o Google Analytics da BW Produções SAIU (25/11, decisão do dono) e nenhuma das duas recebe script de terceiros (analytics, pixel, chat) (auto: vigia 7.10e,
     docs/testes/teste_moldura.py; BW Produções: scripts/seguranca_paginas.py).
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
234. TUTORIAL = TELAS DE VERDADE (dono, 25/11: "fiel às páginas, tudo como o real"): passo NA Brightway não é desenhado — é foto da página
     tirada por docs/tutoriais/capturar.py seguindo o caminho real (roteiro por passo, mesmo índice de assets/tutoriais.js); só site de
     terceiro é desenhado, com o selo TELA ILUSTRATIVA. Página que muda de botão/caminho = rodar o capturar de novo no mesmo commit e
     REVISAR a folha de contato (achou 3 bugs: botão invisível no PRETO E BRANCO, "tocar de novo para entrar" que não existe, COLAR sem
     permissão). A narração abre com "Olá, sou {quem}, e vou te ensinar a…" e só fala depois de um toque; o passo espera a fala acabar
     (auto: vigia 7.8n, teste_tutoriais.py).
235. O ROBÔ É O ASSISTENTE (dono, 25/11): nunca escrever "Tio Cláudio" numa página; texto fixo = "o assistente", fala do robô = BWAssistente.quem()
     (o nome que a pessoa deu em MEU ASSISTENTE). Preferência do assistente (nome, visual, cor, voz) é do APARELHO (ui_assistente), nunca da
     conta. Ferramenta ASSISTENTE DE TEXTO continua com o nome completo para não confundir (auto: vigia 7.8n).
238. PDF com pdfMake: fontes próprias só em TTF (WOFF trava) e o addVirtualFileSystem SUBSTITUI o vfs (juntar com window.vfs); a CAPA inteira vai no
     background(página 1) com largura fixa em cada pilha (texto posicionado no conteúdo escapava para a página 2); título de seção + 1º bloco num stack
     unbreakable, e rótulo de grupo (ex.: "TV e publicidade") junto com o 1º item — senão fica órfão no pé da página. Teste que procura o nome no PDF
     olha content + background(1) (o nome da capa não está no content). Ditado: reconhecimento do navegador → texto → bw-ia corrige SEM acrescentar
     nada, com ↺ COMO ESTAVA; sem reconhecimento (iPhone instalado) grava e transcreve na bw-ia (?lang=pt) (auto: teste_presskit.py, vigia 7.8o).
239. ESTILO AO VIVO e ENQUADRAR (press kit): escolha visual da pessoa fica em kit.est (capa, fundo, tit, cart, nome, texto, esp, maiusc, deco) e é aplicada
     POR CIMA do modelo dentro de modelo() — nunca copiar o modelo. Foto: IMGS.enq[chave] = {x, y, z, aj} e a janela desenha a prévia com o MESMO recortar()
     do PDF, na proporção do lugar onde a foto vai (corteCapa/corteFoto); luz e cor por pixel (sem ctx.filter); mover/tirar foto leva/limpa o ajuste.
     ARMADILHA: CSS da página colado dentro do <style id="bwAntiMoldura"> SOME ao abrir (o bloco é apagado) — o press kit ficou sem parte do visual
     desde a publicação anterior e o teste não viu (auto: vigia 7.10e). Teste de "desenhou" não procura texto em MAIÚSCULAS: cada capa escreve o nome de um jeito. Classe nova: procurar antes (.pk-mini já era a miniatura da lista e quebrou os cartões).
240. MODO DIRETOR (assets/reels-diretor.js; ideia do dono depois de analisar o "vibe directing" do OpenArt Director — só a ideia, nada da interface deles):
     módulo novo de uma ferramenta que já existe fala com ela por uma API exposta (window.BWQuadroDir: estado, trocar, historia, ia, tirarImagem,
     criarImagens, abrirMontar) — nunca reimplementa o quadro nem chama a IA por conta própria (vigia: sem fetch/https/BWSync no arquivo). Aprovar por
     etapa: roteiro editável ANTES de virar blocos; trocar o quadro atual pede confirm(). PEDIR MUDANÇA = a IA devolve só as cenas que mudam ({n,…});
     só elas ganham `mudou` e perdem a imagem "-ia" (CRIAR IMAGENS já pula quem tem imagem, então refaz só essas); editar o bloco à mão ou criar a
     imagem nova tira o selo. Sem conta ou IA fora: roteiro base pelas batidas do tipo de vídeo + o motivo na tela (regra 86). Teste da grade: conta o
     tamanho pelo código (3 × 360 + 4 × 6 = 1104), não de cabeça (auto: docs/testes/teste_diretor.py).
251. EDITAR PELA PRÉVIA (press kit, 28/11): a prévia é o PDF desenhado pelo pdf.js — para saber o que está debaixo do dedo, cada foto vai com um
     LINK invisível só na prévia (m.previa → link "https://bw.foto/?k=<alvo>", lido por page.getAnnotations()); o mapa url→alvo nasce em modelo()
     (tg()) e o nó que repete a mesma imagem com outro papel leva _bw (tirado antes de ir ao pdfMake). Elementos livres (KIT.livres) entram no
     background da página (pdfMake não tem "na frente" com absolutePosition; o footer desloca) e a caixa de toque deles é calculada pelas medidas
     (elAlt). Ajuste aberto ao lado (.pk-modal.lado) com o PDF se refazendo ao vivo; fechar GUARDA (↺ COMO ESTAVA desfaz). Texto do pdf.js vem com
     espaços entre letras: teste compara sem espaços. FOTOS NA CONTA: assets/presskit-nuvem.js → balde privado presskit-fotos (<uid>/<kit>/<sha>),
     o press kit guarda o mapa das vagas + ajustes (kit.nuvem); quem mexeu por último ganha (_t); cópia de press kit não leva o mapa (vigia 7.8o).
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
257. NOMES DE ITENS SÃO UM ESPAÇO SÓ: na colagem, A() decide o tipo pelo nome e procura primeiro nos ícones do convite-anim — a figura nova "balao"
     virou o BALÃO DE FESTA e "nota" virou a NOTA MUSICAL (visto só na folha de quadros). Figura nova: nome que não existe em BWConviteAnim.ITENS
     (fala, bilhete, rasgo) e, nos modelos, B() força k:"fig" (auto: vigia 7.8u). Modelos de referência de terceiros (Canva): olhar os NICHOS e as
     MECÂNICAS (mosaico colado + cartões por cima, foto de fundo atravessando, faixas inclinadas, 1 produto por slide, frase + foto, retrato por slide,
     balões/bilhetes/adesivos com borda) e fazer com desenho, textos e fotos próprios — dizer isso ao dono numa frase.
263. BW CENTRAL (decisão do dono, 29/11: "como a Creative Cloud"): o BW APP é o COMBO com tudo e cada ferramenta é um app separado. Catálogo
     ÚNICO em assets/bw-apps.js (app novo = UMA linha em APPS: id, nome, o que faz, cor, páginas, ícone; ícones e manifestos por
     docs/automacoes/icones-apps.py). Instalar/desinstalar só mostra/esconde (menu, galerias, página com "＋ INSTALAR" na hora) — nada é baixado e
     NENHUM dado é apagado; a lista vai NA CONTA (apps_inst em CHAVES); sem lista salva = combo completo (ninguém perde ferramenta). Ícone próprio:
     no PC, atalho .lnk na Área de Trabalho e no menu Iniciar (pasta BW) pela ponte appAtalho (o site manda só o id; nome, ícone e página vêm da
     lista LOCAL app/apps/lista.json; valores ao PowerShell por variável de ambiente) abrindo BW.exe --bw-app=ID numa janela com o ícone do app;
     no navegador/celular, bwapp.html?a=ID com manifesto próprio (id e start_url próprios) — aberto pelo ícone vai direto ao app. Ponte do PC
     devolve {ok, valor}: o resultado da ação está em valor (a Central lia r.erro e perdia a mensagem). Janela com fundo próprio (folha da Central,
     portão) fixa a cor dos botões: no modo PRETO E BRANCO o .bw-btn.pri sumia sobre o fundo escuro (auto: vigia 7.8v, docs/testes/teste_central.py).
277. VARIÁVEL DE MODO QUE NÃO EXISTE = cor de reserva em TODOS os modos: o BWAviso usava --m-txt/--m-card (os nomes certos são --m-texto/--m-cartao/
     --m-linha) e no PRETO E BRANCO saía letra escura sobre caixa escura no ecossistema inteiro. Antes de usar uma --m-*, conferir o nome no modos.js;
     conferir com foto em pb, dark, suave e grafite (claro e escuro), não só no modo de sempre. Item ativo do menu lateral NUNCA com style="color:var(--gold)"
     (no pb o dourado é quase preto sobre o menu preto) → classe .ativo com a cor do modo. FOTOS E DOCUMENTOS → PDF (assets/pdf-fotos.js): cada mídia
     já aparece como PÁGINA (prévia e PDF saem do MESMO desenharPagina), a folha fotografada é achada e endireitada sozinha (Otsu + maior mancha +
     quatro cantos + perspectiva), MELHORAR O TEXTO (documento = dividir pelo fundo desfocado), várias mídias por página, NOVA PÁGINA com ADICIONAR MÍDIA;
     nada sai do aparelho (vigia 7.8w). <label> de seletor de arquivo com o input por cima precisa de position:relative (senão o input cobre os botões
     de baixo — o PRETO E BRANCO do editor "não clicava"). Id de <style> injetado por JS é ÚNICO entre arquivos (bw-apps.js e bw-assinar.js usavam
     "bwaCss" e a janela 🔏 ASSINAR abria sem estilo desde 29/11) (auto: teste_pdf_fotos.py, teste_assinatura.py, vigia 7.8x).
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
284. APP NOVO NO CATÁLOGO (bw-apps.js) entra instalado também para quem já salvou a lista de apps: campo `desde` (carimbo do lançamento) —
     instalados() acrescenta o app se a lista salva é mais antiga; desinstalar depois grava a lista nova e ele fica fora. Sem isso, a novidade
     só apareceria em DISPONÍVEIS no BW Hub Pro. BW ACADEMIA IA: aulas só como dados (assets/academia-aulas.js), progresso na conta
     (acad_progresso em CHAVES), certificado PNG feito no aparelho, nenhuma IA chamada (vigia 7.8y). Conteúdo novo de curso = conferido contra o que
     os apps fazem de verdade (o rascunho do MAESTRO dizia que mensagens "saem sozinhas", que o BW PROMPT melhora pedidos e que o assistente resume
     áudio — nada disso existe).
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
305. PUBLICOU ≠ ESTÁ NO AR: o GitHub Pages leva ~4 min e a automação do Android gera um 2º build (que pode falhar ou cancelar o 1º); o HTML fica até
     10 min no cache. Antes de medir no app: Ctrl+Shift+R e conferir "versão NN" no cabeçalho do 🩺 (em 02/12 medi duas vezes a versão velha).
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
369. BIBLIOTECA PESADA E OPCIONAL (LibRaw, 1,5 MB): cópia LOCAL sem alteração numa pasta própria com LICENCA.txt, carregada por import() só quando a
     pessoa toca no botão, selo SHA-256 de cada arquivo no vigia e crédito em docs/CREDITOS.md. A foto pronta continua abrindo na hora; revelar é escolha
     (no celular já vem em METADE). Teste com arquivo FEITO NA HORA (docs/testes/_dng.py: DNG Bayer sem compressão) — com e sem a foto pronta dentro e um
     arquivo que a biblioteca recusa. Variável `var` criada dentro de laço com await vale para a próxima volta: zerar no começo de cada volta.
376. CONEXÕES ENTRE CONTAS (10/12, ideia do dono): uma conta NUNCA lê user_data de outra. O que atravessa é uma CÓPIA ENXUTA em tabela própria
     (bw_conexoes = convite/ligação, bw_compartilhados = cartões), montada num lugar só (cartaoDe() em assets/bw-conexoes.js, campo a campo — vigia 7.8cx
     recusa valor, cliente e custos). Convite por link de uso único + ACEITE na conta de quem recebe (mostra nome e e-mail de quem convidou); qualquer lado
     desfaz e os cartões saem por cascata. No banco: RLS + permissão POR COLUNA (dono, convidado, situação e resposta só mudam por função definer que confere
     auth.uid()) — por isso nada de upsert (o ON CONFLICT exigiria UPDATE nas colunas travadas): ler, comparar e mandar só a diferença. Quem recebe guarda
     no APARELHO (ui_conexoes_cache, com o dono da sessão) e a agenda mostra como CAMADA À PARTE (externo, desligável; só na agenda da empresa);
     nada vira evento/lançamento dele. Tudo o que vem de outra conta entra na tela por esc(). Script que o layout.js carrega e depende do bw-sync.js
     espera o DOMContentLoaded (o bw-sync vem DEPOIS do layout na página). Texto colado por replace() em arquivo: conferir quantas vezes o alvo aparece
     (regra 109 de novo: o trecho da agenda entrou em duas funções e a segunda quebrou com "PJ is not defined").
388. PESO AO ABRIR (11/12, dono: "o app parece pesado e lento"): 20 páginas (inclusive a página principal) carregavam pdfmake + fontes + heic2any +
     tesseract (~3,5 MB) sem usar — quem precisa já carrega na hora (bw-leitor, bw-anexos). Biblioteca de fora só entra no <head> da página que A USA;
     o resto é carregado quando o botão é tocado. O sw.js baixava 42 arquivos (2,9 MB) a cada publicação: a instalação agora leva só o mínimo e cada
     página é guardada quando é visitada. Medir com performance.getEntriesByType("resource") na página no ar.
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
398. REDES SOCIAIS (redes.html + assets/redes.js núcleo + assets/redes-pagina.js tela; 13/12, dono: "PRO tem o assistente como base de gestão, o FREE acessa a página e alimenta
     manualmente"): dois dados na conta — mkt_redes (números do MÊS por rede, a mesma lista dos Indicadores do CRM; id rd_AAAA-MM_rede) e mkt_posts (um registro por post; em CHAVES
     + vigia). Rede nova = uma linha em REDES do redes.js. COLAR RELATÓRIO: a IA (bw-ia, nível inteligente) recebe SÓ o texto colado e devolve JSON; o aparelho confere cada número
     contra o texto (12500 ↔ "12.500", "12,5 mil", "12.5K" — o que não bate vem SUBLINHADO), mostra a prévia com NOVO/ATUALIZA e caixinha por item, e só grava no ✓ LANÇAR;
     relançar o mesmo relatório atualiza, nunca duplica (post = rede + link, ou rede + título + data). No assistente, relatório colado (texto longo + 3 palavras de redes + números)
     não passa pelo entendimento comum: PRO vai para a página com a prévia; FREE vê o cartão do PRO. A trava é UMA chave em cada arquivo (COLAR_SO_PRO no redes.js, REDES_SO_PRO no
     bw-agente.js). Caixa de pedido da página principal aceita 12 mil letras (era 1.500 e cortava o relatório calada). Conta pura testada no Node (/docs/testes/teste_redes.py + conta à mão).
375. toda função nova é pensada para VÁRIOS USUÁRIOS com realidades diferentes de negócio (serviço, comércio, os dois; com e sem eventos; um dono ou sócios) — o caso do dono vira o PADRÃO, nunca a única opção: escolha em botões, editável depois, e dado antigo sem a marca cai no padrão sem quebrar.
382. lançamento RECORRENTE é renovado por janela que anda com a data de hoje ("os N próximos"), nunca "N a partir do mês inicial"; a regra mora num arquivo só, carregado em toda página logada, e as telas delegam a ela. Função que grava dado da conta NÃO vai no modos.js (o vigia 7.8d recusa): vai no bw-sync.js. Laço que anda mês a mês desde o início precisa pular direto para o mês de hoje (fixo antigo estourava o limite do laço e parava calado).
429. EDITOR DE VÍDEO — PEÇA DE IA QUE RODA NO APARELHO (22/12): (a) o arquivo da peça (.wasm) é lido SÓ pelo módulo dela (`ve-voz-worklet.js` →
  `BWVoz.baixar()`), com um pedido de leitura ao próprio site; `video-editor.js` continua sem `fetch` (vigia); (b) efeito com ATRASO próprio (a limpeza de
  voz atrasa 34,5 ms) adianta a fonte na mesma conta no arquivo exportado, e o teste mede o atraso no ARQUIVO; (c) nível novo não muda o número dos
  antigos: ruído 1–3 = filtro simples de sempre, 4–6 = IA, para projeto antigo soar igual; (d) recorte de pessoa usa a CONFIANÇA do modelo, não a
  categoria (categoria = borda dura e auréola); na placa, o 1º quadro é comparado com o processador e, se discordar, vale o processador; (e) formato novo
  guardado no aparelho sempre continua lendo o antigo. Testes: `teste_video_voz_ia.py`, `teste_video_recorte_placa.py`.
431. (22/12/2026) **FOTO COLAGEM: NATAL E ANO NOVO (`colagem-natal.js`) E PERSONAGENS VIVOS.** (a) Peça de época mora num arquivo próprio: ITENS f(x, t, r, cor), EFEITOS com
  `camada` e `est` (instante da imagem parada), FUNDOS e modelos(); entra no convite-anim só dentro da colagem. A `fabrica()` vai INTEIRA dentro do cartão
  interativo .html: nada nela pode usar variável de fora, rede ou armazenamento (vigia). (b) Fogos, confete e luzes ficam ATRÁS das fotos; só a neve passa na frente
  (fogo em cima do rosto estragava a foto). (c) Item `atras: true` (árvore, placa, guirlanda) nunca pode ganhar o toque da foto: só é escolhido fora dela.
  (d) Desenho denso (pinheiro) = carimbos prontos repetidos, não traço por traço (7 s → 2 s com o processador 4× mais lento). (e) Reação ao toque só anima enquanto dura.
  (f) Conferir os modelos na FOLHA com as LETRAS REAIS (@fontsource pelo npm): no teste as fontes são trocadas e a largura muda. Teste: `teste_colagem_natal.py`.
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
443. REC BW AO VIVO / CONTROLE / MESA (23/12/2026, caça a erros pedida pelo dono: "faça seu próprio relatório e testes profissionais atrás de erros"; rec-ao-vivo.js, rec-ver.html, rec-mesa.js):
  (a) O que chega de OUTRO aparelho (estado da câmera pelo canal de dados, código digitado, nome de fonte) é texto de fora: NUNCA vira HTML. Só entram chaves de uma lista
  fixa daqui (`NOMES`, `GRUPOS`), o rótulo é o daqui, valor vai por `textContent`, número é preso na faixa. Achado: o painel de controle montava `data-k` e o rótulo com o que o
  celular mandava — quem soubesse o código injetava HTML na página de quem controla. (b) Comando remoto = lista curta e conferida no aparelho que obedece (chave existe em
  `lista()`, número finito, faixa), com a chave "Deixar o PC controlar"; comando desconhecido é ignorado em silêncio. (c) Quem recebe repete o "oi" até ligar: quem transmite não
  pode derrubar uma ligação que ainda está se formando (trava de 9 s por receptor) — sem isso, em rede lenta a ligação nunca fecha. (d) Teste com duas páginas: página em
  segundo plano não anda o vídeo nem aceita toque → `bring_to_front()` antes de medir; o canal de avisos é imitado (`__BWAoVivoCliente`), a ligação de vídeo é de verdade.
  (e) Mesa: tirar fonte acerta PGM/PIP/prévia; gravando, não tira a que está no ar nem fecha.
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
457. **Teste que cria arquivo na pasta pública limpa com `atexit`, não na última linha (27/12/2026, aula Escudo).** O `teste_materiais.py` caiu no meio e deixou `materiais/co-1.pdf` e `materiais/guia-pedidos.pdf` falsos, que
  entraram no commit pelo `git add -A`; foram vistos no `git status` antes do push. Agora o teste apaga mesmo se cair, e o vigia recusa PDF/ZIP com menos de 2 KB e item da lista sem arquivo. Material com
  mais de um arquivo = campo `kit` (ZIP) na lista; o PDF solto continua em `pdf`. Área: Academia e materiais; testes.

## Pendências abertas (2)

- [ ] (11/12) DOMÍNIO bwhubpro.com.br — FASE 2 (virada): (a) Claude: app do PC 1.9.87 aceitando os dois endereços (pacote de hoje) e esperar 2–3 dias os apps se atualizarem; (b) criar o
      arquivo CNAME + ligar HTTPS no GitHub Pages (Settings → Pages; precisa do dono logado), trocar Site URL do Supabase, origem do Google OAuth, server.url do Android, SITE das funções
      (links de e-mail), security.txt, textos do site e manifestos; avisar os usuários (entrar de novo; o que é só do aparelho não acompanha → Backup no aparelho). Dono: ativar o token de
      2 etapas no Registro.br. BW Produções passa a bwhubpro.com.br/bw-producoes até ter domínio próprio.
- [ ] (22/12, Claude · EDITOR → PLATAFORMA) vigia: incluir a guarda de `assets/ve-voz-worklet.js` (só pode LER `assets/ve-voz-gtcrn.wasm` do próprio site; sem conta, envio ou endereço de fora).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 17/12/2026 15:14 · Claude: Divisão de tarefas (dono: "autonomia para mexer só na parte referente ao editor de vídeo"): a sessão do projeto BW Editor de vídeo passa a alterar e publicar sozinha os arquivos do editor (lista no AGENTS.md); arquivos comuns, SQL, apps e outras páginas continuam com a plataforma; regras para conflito no sw.js e no diário.
- 23/12/2026 22:57 · Claude: Claude (dono, com vídeo do Xiaomi: 'carrega bugado versões antigas e depois abre a versão nova… teste de otimização do app'): ABERTURA — cortina no modos.js: o HTML de base das ferramentas não aparece mais cru (era a 'versão antiga' de 2–3 s); fica um sinal de carregando até o código da página rodar, com trava de 7 s. DESEMPENHO medido nas 84 páginas (medir_desempenho.py novo): roda da página principal parada deixa de desenhar a 60 q/s (20/s, zero escondida); relógio do ao vivo do REC BW só transmitindo. teste_abertura.py novo (10 páginas em rede lenta, 0 quadro cru). Regra 445. Relatório com achados e 3 propostas que esperam o 'sim' (sw.js cache primeiro para arquivo com ?v=, modelos da colagem sob demanda, assistente depois da abertura): docs/relatorios-area/2026-12-23-plataforma-desempenho-abertura.md. NÃO provado: aparelho do dono.
- 24/12/2026 00:07 · Claude: Claude (dono: 'sim' às 3 propostas de desempenho): (1) sw.js — código com versão (.js/.css com ?v=) sai do aparelho na hora e é conferido na rede por trás; páginas continuam rede primeiro; guarda-volumes próprio que não é apagado a cada publicação e joga fora as versões antigas do mesmo arquivo. No teste, com a rede a 0,6 s por arquivo a página principal monta em 0,1 s na 2ª abertura; arquivo mudado sem subir o ?v= aparece na abertura seguinte. (2) Foto colagem — a maior travada ao abrir era o 'grão' das 8 fotos de exemplo (um seno por ponto): virou conta de inteiros e cada foto só é desenhada quando usada (860 → 116 ms de código no celular imitado). (3) O assistente entra depois que a página abriu e o aparelho ficou livre. CORTINA corrigida: esconde com opacidade em vez de visibility (com visibility a fonte só baixava depois e a página redesenhava atrasada; um teste de toque falhava 1 em 4). teste_sw.py novo. NÃO provado: aparelho do dono.
- 24/12/2026 01:07 · Claude: Claude (dono no iPhone, com tela: Foto colagem preta e sem botões, 'confira se está atualizada'): o site ESTAVA atualizado; o defeito era do sw.js novo (código do aparelho na hora) — a espera era pedida tarde, de dentro da resposta, e no Safari isso pode derrubar todos os .js/.css com versão na 2ª abertura. Agora a espera é pedida na hora e qualquer falha do caminho com cache cai para a rede; guarda-volumes novo (bw-ativos-v2). Regra 447. App do PC 1.9.97 (pacote) publicado. NÃO provado: Safari de verdade (a causa veio da leitura do código).
- 24/12/2026 07:34 · Claude: Claude (dono no iPhone: 'no app ainda fica tela preta, ele abre no link como site'): SOCORRO dentro de toda página — o app instalado guarda service worker próprio e, com ele estragado, o código que pediria a versão nova nunca chegava. Agora a própria página pede o sw.js novo a cada abertura e, se um .js/.css com versão falhar com internet, tira o service worker e o guarda-volumes de código e recarrega sozinha (máx. 2). Posto pelo seguranca-paginas.py em todas as páginas. teste_sw.py: service worker estragado de propósito → a página abre sozinha (reprova sem o trecho). Regra 448. NÃO provado: Safari/iPhone de verdade (aqui não há WebKit).
- 25/12/2026 23:39 · Claude: Claude: FECHAMENTO DO DIA (regra do dono: site, Android e PC juntos). ANDROID 1.0.348 enviado ao teste fechado Alpha, em revisão no Google. PC 1.9.99: pacote + BW-Setup.exe publicados; instalador aberto por dentro: site e motor 1.9.99 idênticos ao pacote, nenhuma chave dentro. NÃO provado: instalação num PC limpo e aparelho do dono.
- 26/12/2026 22:34 · Claude: Claude: FECHAMENTO DO DIA (regra do dono: site, Android e PC juntos). PC 2.0.0: pacote + BW-Setup.exe com o editor de fotos novo (janela EXPORTAR, PNG fundo transparente, olho embaixo); instalador aberto por dentro: site e motor idênticos ao pacote, nenhuma chave dentro. Android 1.0.349 já no ar para os testadores. NÃO provado: instalação num PC limpo e aparelho do dono.
- 27/12/2026 12:27 · Claude: Claude (dono: 'sim', 12h25): SUPABASE — duas etapas no servidor, PARTE 2 (docs/sql/2026-12-27-duas-etapas-parte2.sql): 18 tabelas da conta, arquivos privados e 15 funções (inclui excluir conta e restaurar backup) só com o código, para quem ligou. Laboratório completo e prova na mesma transação: só a senha = 0 linhas nos 20 lugares; com o código e conta comum = iguais a antes. Regra 455, vigia 7.12. NÃO provado: uso do app pelo dono depois da mudança.
