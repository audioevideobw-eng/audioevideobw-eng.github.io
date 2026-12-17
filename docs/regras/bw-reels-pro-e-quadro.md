# BW Reels Pro, Quadro de História e Modo Diretor

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Editor de Reels com o motor gerado do Studio, modelos com vídeo de exemplo, render no aparelho (WebCodecs) ou no PC, Quadro de História com blocos ligados e Modo Diretor (roteiro → quadro → imagens → storyboard).

**Arquivos principais:** reels.html, assets/reels.js, reels-motor.js, reels-celular.js, reels-quadro.js, reels-diretor.js, reels-modelos.js

## Regras e erros já vividos nesta área (19)

72. Motor que existe no Studio e no site (assets/reels-motor.js) é GERADO do Studio (bw-reels-studio/motor/gerar-motor-web.py): mudança
    de animação/estilo é feita lá e o arquivo do site é gerado de novo — nunca editar só a cópia do site.
74. IA de roteiro (BW REELS PRO): número que o PRÓPRIO usuário digitou entra com fonte "dados próprios" sozinho (antes bloqueava o vídeo
    por falta de fonte); citação vinda da IA vira texto comum e o prompt proíbe atribuir frases (no ar a IA inventou "— Especialista em eventos"). Visto só no teste com a IA REAL (regra 65).
76. Vídeos de exemplo da galeria saem dos MESMOS roteiros dos modelos (assets/reels-modelos.js → motor/exemplos-web.mjs); teste confere
    que todo modelo tem .mp4 + .jpg. sw.js não guarda vídeo/áudio nem pedido com Range (o Safari não tocava o vídeo vindo do cache).
77. Balões e textos de personagem: medir na prévia em 390 px (dois personagens = balões em 40%/60% com 0,56 da largura); cenas seguidas
    no mesmo cenário cortam seco (fade entre elas "piscava").
79. Som do vídeo é sintetizado pelo motor (sons.mjs), IGUAL na prévia e no render; sem trilha de terceiros. Conferir sem ouvir: espectrograma
    (ffmpeg showspectrumpic) + nível RMS. "Eventos de som dispararam" não prova que o dono ouviu (regra 67).
81. Cena com texto de tamanho livre (logo, título longo) calcula a fonte pela PALAVRA mais longa (min(150, 1300/(letras+2))) — "SUA MARCA"
    passava da tela; enfeite animado que divide espaço com texto (anel da contagem) some antes do texto entrar. Gráfico sem fonte ou com
    item sem número BLOQUEIA o vídeo (validar.mjs + teste). Trocar o tipo da cena já preenche um exemplo e mostra só os campos daquele tipo.
82. Vídeo feito no navegador (assets/reels-celular.js): quadro = SVG foreignObject do HTML do motor → canvas → WebCodecs H.264 → MP4 montado
    no aparelho. Dentro do foreignObject NADA de fora carrega: fontes do Google embutidas em base64 (só latin, só as usadas), imagens blob
    viram data:, <script>/<link> removidos; imagem do quadro por data: (blob: "suja" o canvas). WebCodecs só existe em página segura
    (https ou localhost do teste; about:blank não tem). Som: AAC do codificador (sem description → 0x11 0x90) → AAC pelo MediaRecorder
    (iPhone; AudioContext nasce no toque) → Opus (avisar) → mudo (avisar); o aviso verde mostra qual caminho foi usado.
    Filmagem (<video>) não entra → mensagem mandando para o PC. Teste confere o MP4 com ffprobe + decodificação inteira + volume.
84. BW REELS PRO — projetos na CONTA (chave reels_projetos, em CHAVES + vigia): vai só o roteiro/textos; mídias, trilhas e personagens
    próprios continuam no IndexedDB do aparelho (avisar ao enviar para o PC). Junta por id com o `atualizado` mais novo; apagar em outro
    aparelho só apaga aqui o que tem `naConta` e nunca o reel aberto. Fila celular → PC = campo `paraPC` no próprio projeto (sem tabela nova).
    Função que depende de serviço ainda não aprovado (Google Drive/Dropbox) aparece DESLIGADA com "disponível em breve", nunca como botão que falha.
85. QUADRO DE HISTÓRIA (assets/reels-quadro.js): blocos e setas ficam só no aparelho (ui_reels_quadro + imagens no IndexedDB, projeto "__quadro");
    foto só sai pela fotos-nuvem.js (autorização marcada + confirm com a quantidade e o limite do dia); a fala que a pessoa escreveu nunca é
    trocada pela IA; IA devolveu número de cenas diferente → usa o texto do aparelho. Bloco que cresce (imagem criada) não pode cobrir o de
    baixo: referências nascem bem abaixo das cenas. Arrastar = pixels da tela ÷ zoom. Id "quadro" já é o iframe da prévia (usar prefixo qd).
87. PLANO DE PRODUÇÃO do Quadro (reels-quadro.js planoVideo): preço de IA de vídeo é REFERÊNCIA com data (VIDEO_IA.conferido) e muda sempre —
    conferir nas páginas oficiais antes de atualizar e nunca prometer valor; o aviso ao usuário sempre diz "confira no site da IA antes de pagar".
    AUTOMÁTICO só manda para IA paga a cena com movimento de verdade; fala parada e detalhe ficam no app. Nenhuma IA de vídeo é chamada pelo site.
89. IA DE VÍDEO CONECTADA (decisão do dono, 18/11: cada usuário conecta a própria IA): a chave fica SÓ no PC do usuário
    (~/.bw-reels/video-ias.json, aplicativo BW Reels) — nunca no site, nunca no Supabase, nunca de volta para a tela. O site só pede ao
    aplicativo `videoIA` (quais modelos) e `videoGerar`; antes de gerar, confirm() dizendo que a imagem da cena vai para a IA do usuário e o
    custo de referência. Fora do aplicativo o botão não existe (só o texto para copiar). Formato de API de terceiros é lido na página oficial
    no dia (Veo 3.1 preview saiu do ar em 22/10/2026 — a tabela de 17/11 já estava velha) e o teste com provedor simulado confere o corpo do pedido.
91. Janela aberta com `--app=URL` (aplicativo BW Reels): a primeira página NASCE com o navegador, antes de exposeBinding/addInitScript —
    o teste sem janela não pega (lá a página é criada depois). Sempre `goto` de novo depois de registrar a ponte, e a página espera a ponte
    alguns segundos antes de dar erro. Teste da corrida: carregar a página, só depois expor a ponte (18/11: 1ª abertura do dono deu "Não consegui começar").
103. IMAGEM DA IA RECUSADA ("filtro" / "flagged" da Cloudflare) acontece até com pedido inocente: em lote, se a imagem de FRENTE (a base) falhar, pare os
     ângulos desse personagem (sem a base eles saem como pessoas diferentes) e tente outra descrição. Upload no bucket "trends" com upsert:true dá
     "row-level security" (falta regra de update): use upsert:false.
123. Tema "de jogo/filme/marca famosa": nunca usar nome, letreiro, personagem, mapa ou logo de terceiros (nem "parecido"). Fazer tema ORIGINAL de
     gênero (corrida, tático, arcade, fantasia…) com nome próprio; dizer isso ao dono numa frase. Cenário de modo no Início = fx de CSS no
     .hub-palco (::before livre) com seletor mais forte que o do vidro+neon.
182. PROXY e EXPORTAR (assets/bw-proxy.js + video-editor.js): o proxy é feito NO APARELHO (requestVideoFrameCallback → VideoEncoder H.264 → MP4 pelo
     mesmo mux do reels-celular; som AAC, e Opus quando o navegador não tem AAC) e mora no IndexedDB (bw_video v2 "proxies") ou na pasta de cache
     escolhida no ⚙ (File System Access). Editar usa o proxy; EXPORTAR usa SEMPRE o original (usarOriginais) no tamanho do preset (SAIDA) e volta
     para o proxy no fim. Preset de rede social = resolução + fps + Mbps + AAC conferidos na página oficial do dia (YouTube 4K 45 Mbps, Full HD 12,
     Instagram 1080 a 10). Biblioteca de terceiros que só um botão usa (JSZip da sequência de imagens) vem de CÓPIA LOCAL e só quando o botão é
     tocado — CDN no <script> da página fez o teste "nada saiu para a internet" falhar. Atributo novo na janela: procurar antes (data-aba já era
     das abas da mídia → data-exaba). Teste confere o tamanho pela conta do projeto (tamReal), não por um número fixo (o "16:9" daqui é 1280×720).
240. MODO DIRETOR (assets/reels-diretor.js; ideia do dono depois de analisar o "vibe directing" do OpenArt Director — só a ideia, nada da interface deles):
     módulo novo de uma ferramenta que já existe fala com ela por uma API exposta (window.BWQuadroDir: estado, trocar, historia, ia, tirarImagem,
     criarImagens, abrirMontar) — nunca reimplementa o quadro nem chama a IA por conta própria (vigia: sem fetch/https/BWSync no arquivo). Aprovar por
     etapa: roteiro editável ANTES de virar blocos; trocar o quadro atual pede confirm(). PEDIR MUDANÇA = a IA devolve só as cenas que mudam ({n,…});
     só elas ganham `mudou` e perdem a imagem "-ia" (CRIAR IMAGENS já pula quem tem imagem, então refaz só essas); editar o bloco à mão ou criar a
     imagem nova tira o selo. Sem conta ou IA fora: roteiro base pelas batidas do tipo de vídeo + o motivo na tela (regra 86). Teste da grade: conta o
     tamanho pelo código (3 × 360 + 4 × 6 = 1104), não de cabeça (auto: docs/testes/teste_diretor.py).
243. NARRAÇÃO GRAVADA (dono, 26/11: "troque todas as narrações pela minha voz"): os tutoriais tocam o MP3 da voz clonada do dono (ElevenLabs) quando o
     manifesto assets/tutoriais/narracao.js tem o passo com a MESMA conta (h8) do texto falado; senão, a voz do aparelho. Mudou passo de tutorial = gerar de novo
     o áudio daquele passo (node docs/tutoriais/narracao.mjs --falta) no mesmo commit. Texto para voz: sem palavras em MAIÚSCULAS (a voz soletra), "BW" = "bê dáblio".
     MODO DIRETOR no tutorial: respostas REAIS da IA gravadas no navegador do dono e repetidas na captura pela ordem (roteiro → textos → imagens → mudança); o aviso de
     CRIAR IMAGENS vai para #qdAviso (não #qdDirAviso) e o painel do diretor FECHA sozinho depois — reabrir com BWDiretor.abrir() (auto: teste_tutoriais.py).
259. DIVERSIDADE NAS PESSOAS DOS EXEMPLOS (regra do dono, 28/11: "inclua nos exemplos e deixe isso como regra: negros, pardos etc., não só pessoas
     brancas; vamos valorizar todos"): toda imagem com pessoas criada pela IA da plataforma para exemplo, tutorial, modelo, personagem ou press kit pede
     DIVERSIDADE no próprio texto do pedido — pessoas negras, pardas, brancas, asiáticas e indígenas, vários tons de pele, idades e tipos de corpo — e o
     conjunto de um nicho mistura (nunca um nicho só com pessoas brancas). A IA tende a fazer todo mundo branco se o pedido não diz: dizer SEMPRE
     (ex.: "Brazilian Black woman", "mixed-race Brazilian man", "group of diverse Brazilian friends of different skin tones"). Revisar a folha antes de
     publicar perguntando "aqui aparecem pessoas de vários tons de pele?". Pessoa protagonista de tutorial (exemplo da Produtora Exemplo) alterna entre
     os perfis de um tutorial para o outro.
335. o mesmo formato de saída de codificador (ADTS, esds inteiro, sem descrição) é tratado IGUAL em todo arquivo que monta MP4 (reels-celular e bw-proxy) — conserto num só fica faltando no outro.

## Pendências abertas (8)

- [ ] (25/11) MODO DIRETOR: dono testar logado (IA real) — um aftermovie de verdade, um PEDIR MUDANÇA e o STORYBOARD 3×3 numa IA de vídeo.
- [ ] (20/11) FERRAMENTAS/ATALHOS e TELA FIXA: dono testar no PC (V, C, H, Z, T, Delete, botão direito) e no celular (segurar o dedo; prévia presa no topo) nos 4 editores; dizer se quer a tela fixa também no BW Reels Pro/Criador (já têm prévia presa) com o mesmo jeito.
- [ ] (18/11) IA DE VÍDEO: dono criar a chave na Runway ou na fal.ai, conectar em IA DE VÍDEO e gerar 1 clipe (é o primeiro teste real; custa
      ~US$ 0,25–0,42). Para funcionar também no celular/navegador a chave teria de ficar guardada no servidor (tabela + função novas) — só com o "sim" do dono.
- [ ] (17/11) QUADRO DE HISTÓRIA: dono testar no ar, logado (EXEMPLO → foto → CRIAR IMAGENS → MONTAR O VÍDEO), no PC e no celular; decidir se
      vale ligar uma IA de vídeo paga (por chave do usuário) e mandar a imagem da referência junto (muda a função bw-ia-imagem).
- [ ] (17/11) BW REELS PRO: dono testar ENVIAR PARA O PC (celular logado → abrir o Reels no PC logado → "Chegou do celular").
- [ ] (17/11) BW REELS PRO › ANIMAR MEU PERSONAGEM: dono testar com a foto do avatar dele (recorte e cenas por IA, logado).
- [ ] (17/11) BW REELS PRO › 🎬 MODELOS: dono testar a galeria e um modelo de personagem no iPhone (vídeos de exemplo tocando) e mandar opinião.
- [ ] (17/11) BW REELS PRO: dono testar no ar — instalar o motor pelo ⚙ MOTOR NO PC, abrir o BW Reels Render e fazer um RENDERIZAR NO PC;
      conferir a IA real (ganchos/roteiro em JSON) logado.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 22/11/2026 01:20 · Claude (dono: "FAÇA ISSO / COMECE O TRABALHO", com "pode tudo"): BW SMART + CAIXA ÚNICA DO TIO CLÁUDIO. (1) Edge Function bw-ia
  republicada pelo painel (SHA 5ff8e4f2…, conferido antes e depois): níveis RÁPIDO e INTELIGENTE, cada um com reserva automática; testada no ar logado (rápido
  20b 3,5 s; inteligente 120b 1,6 s). (2) Página do robô: caixa de pedido abaixo das telas — ＋ anexar (leitor, fotos, Prompt IA, planilha), ⚡ atalhos (gerar
  arte/reel/orçamento/personagem, lançar gasto/recebi/conta/lembrete, como está meu dia), chip BW Smart / Rápido / Inteligente (no aparelho), ✨ varinha
  (melhora o pedido pelos 4Is, sem inventar, com ↺), 🎙 falar e ➤ (Enter) para o Tio Cláudio, que continua só lançando com ✓ LANÇAR. A linha embaixo diz qual
  modelo respondeu e quando foi a reserva. Tio Cláudio manda o nível em todo pedido. (3) EDITOR DE VÍDEO (pedido do dono no meio): take arrastado em cima de
  outro mostra ⇄ TROCAR DE LUGAR / ⬆ PARA CIMA; subir cria a camada na hora. (4) APP BW 1.9.20: a abertura VÍDEO saiu (ficam FOTO + MUNDO e MUNDO).
  Testes: teste_pede (novo, 0 falhas × 1280/390), teste_video_arrastar (+7), ambientes, modos, layout, agente_leitor, video, video_app, video_layout, lancamentos,
  agenda 0 falhas; vigia ✅; manual 57 p. brightway.css v34, layout.js v67, bw-agente v24, bw-pede v1, sw v171. PENTE FINO 158–159.
- 22/11/2026 14:45 · Claude (dono mandou 24 reels de referência — "tente fazer modelos assim" — e o link de um photobook do Motion Array "para os álbuns"):
  BW REELS PRO › 🎬 MODELOS ganhou REELS QUE ENSINAM (7 modelos com vídeo de exemplo): TOP 5 COM ÍCONES, TUTORIAL NO TERMINAL, CATÁLOGO NUMERADO,
  PAINEL DE NÚMEROS, MEDIDOR, IMPACTO PRETO E ROSA e PASSO A PASSO COM O ROBÔ. Motor (Studio → reels-motor.js v7): 6 tipos de cena novos — terminal
  (comando digitado letra a letra + linhas ✓), passo (número + emoji com feixe de luz, cor própria por cena), painel (número contando + linha do gráfico),
  medidor (ponteiro), catálogo (lista que acende + cartão colorido) e comenta (palavra + caixa de comentário digitando + resposta); estilos TECH e IMPACTO
  com trilhas próprias; painel/medidor sem fonte bloqueiam o vídeo; editor da aba CENA com o grupo "Reels que ensinam". Nada copiado das referências
  (desenho e textos próprios, ideias de evento). ÁLBUM 3D: 4 FOTOLIVROS (aberto, com capa, de cima, em close) — várias fotos por página com 5 diagramações,
  páginas virando, fundo LINHO; a página do Motion Array não abriu (pedido de acesso sem resposta) e o modelo é próprio. teste_reels (+16) e teste_album
  (+3) 0 falhas; teste-app 0; vigia ✅. App BW 1.9.27 publicado (cópia sem internet, tutorial, novidades) e arquivos no PC. Manual 59 → 60 p.
  reels.js v18, reels-modelos v4, album-motor v2, album.js v2, sw v182. PENTE FINO 174–175.
- 24/11/2026 18:20 · Claude (dono: "no álbum 3D, tamanho livre e proporcional, esticar em X, Y…" + "a quantidade de fotos por modelo"): ÁLBUM 3D → AJUSTES DO
  MODELO ganhou FOTOS NESTE MODELO (quantidade fixa por modelo, P.qtd[id], dentro do mínimo/máximo do modelo; com menos fotos elas se repetem; AUTOMÁTICO volta a
  1 espaço por foto), cartão ✎ LIVRE (largura × altura, vale a proporção) e TAMANHO DO MODELO (tamanho %, 🔒 proporcional; desligado = esticar X, Y e Z;
  mover X/Y; ↺ tamanho original — P.esc, aplicado no mundo antes da câmera, vale na prévia e no vídeo). Armadilha da regra 96 de novo: id "alQtd" já era o contador
  de modelos (→ alFotosN). Teste novo docs/testes/teste_album_tamanho.py + teste_album 0 falhas. album-motor v4, album.js v6, sw v229.
- 24/11/2026 18:50 · Claude (dono: "os textos animados e gráficos do BW REELS PRO no editor de vídeo… integrar tudo… leve, render rápido e otimizado"):
  EDITOR DE VÍDEO — nova aba ◆ MOTIONS com 27 motions em 5 grupos (textos animados, gráficos e números, eventos e marca, redes e chamadas, reels que ensinam),
  desenhados direto no canvas (assets/ve-motions.js: ~0,5–0,8 ms por quadro, sem HTML por quadro como no Reels) — tocar põe na agulha, arrastar põe no tempo,
  textos/números/cor em AJUSTES. Folha de quadros revisada (corrigidos "1.500" → "2", rótulos da linha do tempo cortados, faixa do cargo curta). Teste novo
  teste_video_motions.py + bateria do editor 0 falhas; vigia 7.x (ve-motions sem rede). Manual 72 → 73 p. (Telas, Motions e elementos). video-editor v37, sw v230. PENTE FINO 223.
- 25/11/2026 16:50 · Claude (dono mandou o OpenArt Director: "analise e veja o que dá para aprender e aplicar"; depois "pode fazer e testar o que seja
  mais viável"): BW REELS PRO › QUADRO DE HISTÓRIA ganhou 🎬 MODO DIRETOR (assets/reels-diretor.js). 9 INÍCIOS RÁPIDOS (anúncio de produto, depoimento,
  aftermovie, filme da marca, clipe, trailer, explicativo, microdrama, livre), ideia escrita ou 🎙 falada, tom e nº de cenas → ✨ ESCREVER O ROTEIRO
  (bw-ia, só texto) → roteiro editável (↑ ↓ ✕ ＋) → ✓ MONTAR O QUADRO (blocos ligados em ordem; cada lugar ligado às cenas dele) → ✎ PEDIR MUDANÇA
  (refaz só as cenas afetadas, selo ✎ MUDOU, só elas são desenhadas de novo) → ▦ STORYBOARD 3×3 (PNG numerado na cor da marca + texto para IA de
  vídeo) → 🎬 MONTAR O VÍDEO. Nada da interface do OpenArt foi copiado. teste_diretor.py (novo, 0 falhas × 1280/390), teste_quadro e teste_reels 0
  falhas, vigia ✅ (regra nova do diretor). Manual 77 → 78 p. reels-quadro.js v10, reels-diretor.js v1, sw v247. PENTE FINO 240. NÃO testado no ar
  com a IA real.
- 26/11/2026 10:40 · Claude (dono: "comece pelo tutorial do modo diretor… exemplos reais e lógicos, sem inventar" + "troque todas as narrações pela minha voz, tenho um
  clone no ElevenLabs — MARCOS BONFÁ"): (1) TUTORIAL MODO DIRETOR em Editor de vídeo (8 passos, 32 fotos das telas de verdade): aftermovie da convenção de vendas de uma
  cooperativa (600 pessoas, telão de LED, premiação) com o roteiro, as 4 imagens, a mudança "cena 2 à noite, hall em azul" e o storyboard 3×3 REAIS da IA da plataforma
  (gerados no navegador do dono e repetidos na captura). (2) NARRAÇÃO NA VOZ DO DONO: 72 passos dos 18 tutoriais gravados no ElevenLabs (voz clonada, ~12 mil
  caracteres do plano Starter), no bucket trends/narracao/ (SQL 2026-11-26-narracao-audio.sql rodado com o "pode" do dono: o bucket aceita MP3); abre com "Olá, eu sou o
  Marcos, da Brightway"; sem o áudio certo volta a voz do aparelho. Google Cloud conferido: o ElevenLabs lá é só por oferta privada (empresa) — assinatura direta é o caminho.
  Sobrou no bucket trends/narracao/teste-voz.mp3 (o bucket não tem regra de apagar). teste_tutoriais 0 falhas. Manual 78 p. tutoriais.js v8, quadros.js v5, sw v250. PENTE FINO 243.
- 01/12/2026 00:10 · Claude (dono: "vídeos de 60 s", "reutilizar as criações e locuções — RECICLAGEM", "skill BW REELS PRO"): docs/reels/reciclagem.py + banco com 52 falas (716 KB) das 6 locuções já pagas; vitrine.py gestao60/criacao60/documentos60 (60 s, só 3 falas novas, ~600 créditos); condução diferente por nicho (máquina/leque/pilha, soco/chicote/subida, cidade/trio). Regras 282–283. Skill BW REELS PRO proposta ao dono.
- 03/12/2026 22:35 · Claude (🩺 do iPhone na v79): o render foi PELAS CÓPIAS e o codificador caiu 7× do mesmo jeito (quadro 1–11, "Encoding task failed") — a
  hipótese "4K HEVC abrindo junto" (regra 320) estava ERRADA para o iPhone. A cópia leve usa a mesma configuração e funciona; a diferença é o ritmo de entrega.
  reels-celular v13: no iPhone o render entrega UM quadro por vez (espera a saída; desiste sozinho se o codificador segurar quadros) e cada queda MUDA a receita
  (2ª realtime, 4ª sem pedir a placa, 5ª taxa ≤ 4 Mbps); o registro diz a receita. HIPÓTESE, não provada: só o 🩺 da v81 diz. Emendas do iPhone v79: 0,04–0,17 s
  adiantado (o ajuste da v80 já cobre). render_cai, render, render_ios, reels_celular 0 falhas. video-editor v81, sw v372.
  PENTE FINO 321: retomada que repete a MESMA receita 6× não é plano — cada tentativa muda uma coisa (ritmo, modo, placa, taxa) e anota qual.
