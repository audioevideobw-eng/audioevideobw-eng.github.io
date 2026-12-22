# Personagens e Prompt IA (BW PERSONAGENS / BW PROMPT)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Biblioteca única de personagens (IndexedDB bw_reels), agente que monta a ficha e o prompt, personagens prontos em 5 ângulos; Prompt IA com biblioteca de trends (ADM) e análise de print com visão.

**Arquivos principais:** personagens.html, assets/personagens.js, bw-personagens.js, personagens-prontos.js, promptia.html, assets/promptia.js

## Regras e erros já vividos nesta área (4)

80. Personagens novos (prontos ou montados) passam pelo MESMO `svgPersonagem/animarPersonagem` dos 3 motores; teste conta os prontos (19)
    e anima o montado na prévia. Lista de cartões no celular: texto dos botões quebra linha (estourava).
94. Dado que várias ferramentas usam (personagens) tem UMA biblioteca num arquivo só (assets/bw-personagens.js), aberta com a MESMA versão e as
    mesmas lojas do IndexedDB de quem já usava (bw_reels v2) — versão diferente em outra página trava o banco. Tipo novo de registro ("ficha",
    sem imagem) é filtrado em quem não sabe desenhar (lista do Reels). Passar item entre páginas = link com ?id, aplicado e depois limpo do endereço.
102. PROMPT IA (promptia.html + assets/promptia.js): biblioteca em public.bw_trends (leitura pública, gravação só is_bw_admin, RLS —
     docs/sql/2026-11-19-prompt-ia.sql) + imagens no bucket público "trends" (só ADM envia); a análise manda a imagem para a bw-ia
     (campo "imagem", modelo com VISÃO da Groq) SÓ depois de confirm(), cópia ≤ 768 px JPEG, nada guardado; o promptia.js nunca grava na
     conta (vigia). Modelo de visão da Groq muda de nome: a função tenta uma LISTA (MODELOS_VISAO) e devolve {erro:"visao", detalhe}.
431. (22/12/2026) **FOTO COLAGEM: NATAL E ANO NOVO (`colagem-natal.js`) E PERSONAGENS VIVOS.** (a) Peça de época mora num arquivo próprio: ITENS f(x, t, r, cor), EFEITOS com
  `camada` e `est` (instante da imagem parada), FUNDOS e modelos(); entra no convite-anim só dentro da colagem. A `fabrica()` vai INTEIRA dentro do cartão
  interativo .html: nada nela pode usar variável de fora, rede ou armazenamento (vigia). (b) Fogos, confete e luzes ficam ATRÁS das fotos; só a neve passa na frente
  (fogo em cima do rosto estragava a foto). (c) Item `atras: true` (árvore, placa, guirlanda) nunca pode ganhar o toque da foto: só é escolhido fora dela.
  (d) Desenho denso (pinheiro) = carimbos prontos repetidos, não traço por traço (7 s → 2 s com o processador 4× mais lento). (e) Reação ao toque só anima enquanto dura.
  (f) Conferir os modelos na FOLHA com as LETRAS REAIS (@fontsource pelo npm): no teste as fontes são trocadas e a largura muda. Teste: `teste_colagem_natal.py`.

## Pendências abertas (4)

- [~] (29/11) DIVERSIDADE (regra 259): Foto colagem COMPLETA (todos os nichos com pessoas) e os 2 tutoriais dela refeitos. Personagens prontos: 6 de 12 refeitos (faltam futebol, pirata, palhaço, astronauta, surfista, bailarina); faltam os exemplos dos tutoriais diretor e foto com IA.
- [ ] (19/11) PROMPT IA: dono cadastrar as primeiras trends (＋ NOVA TREND, com a imagem de exemplo) e testar ANALISAR com um print real.
- [ ] (18/11) APLICATIVO 1.1: os arquivos novos foram para a pasta do PC; dono abrir pelo ícone BW Reels e conferir PERSONAGENS e EDITOR DE VÍDEO.
- [ ] (18/11 09:02–09:07, pedidos do dono na fila) EDITOR DE FOTOS: FEITO 10:10 (dono testar no celular: pintar máscara com o dedo e segurar para
      ver o antes) · ÁREA DE PERSONAGENS: FEITA 10:50 (dono testar logado com a IA real) · EDITOR DE VÍDEO: FEITO 11:30 (dono testar com vídeos reais do celular e exportar) · CARA NOVA: FEITA 12:10 nas galerias e no aplicativo (dono dizer se quer a cor também em menus/topo).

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
- 28/11/2026 17:10 · Claude (dono: "salve e implemente esse modelo de mexer nas imagens e eixos de forma livre, assim como as janelas, em todas as
  ferramentas — fluido e livre"): novo assets/bw-livre.js em 11 ferramentas (vídeo, fotos, motion, telas, 3D, álbum, criador, reels, orçamentos,
  personagens, Prompt IA). JANELAS: todas as folhas/janelas se arrastam pela barra ⠿ ou por qualquer área livre, mudam de tamanho pelo ◢ e lembram o
  lugar no aparelho. ALÇAS: Editor de fotos (camada de imagem) e Editor de vídeo (take na prévia, eixos ↔ X e ↕ Y novos) com 8 alças — livre, Shift
  proporcional, Alt do centro. teste_livre.py (novo, 0 falhas × 1280/390) + 21 testes das ferramentas 0 falhas (motion: só a falha antiga do render
  do PC); vigia ✅. Manual 79 → 80 p. ("Mexer livre", depois de Atalhos). fotos.js v26, video-editor v44, bw-livre v1, sw v264. PENTE FINO 253.
- 29/11/2026 15:40 · Claude: tarefa 17 do MAESTRO conferida (⏱ levou 76 min, 55 créditos) — 6 PERSONAGENS PRONTOS refeitos com diversidade (5 ângulos
  cada, -v2 no bucket): cinegrafista (jovem negro), DJ (asiática-brasileira), médica (indígena), chef (parda mais velha, corpo cheio), bombeiro (pardo
  ~50, barba grisalha), professora (parda); fichas e pedidos em inglês atualizados (VER no personagens-prontos.js). Editor de vídeo: amostras
  verde-v2 (apresentador negro no fundo verde) e cena-v2 (grupo diverso). teste_personagens e teste_video_vivo 0 falhas; vigia ✅.
  personagens-prontos v2, video-editor v47, sw v290.
- 29/11/2026 15:45 · Claude (dono: "um tipo de Creative Cloud… App BW instalados, disponíveis… o que construímos se chama BW APP, com tudo dentro… BW CENTRAL
  disponibiliza as ferramentas separadas e também o BW APP, o combo com tudo"): BW CENTRAL (central.html + assets/bw-apps.js + assets/central.js), item no
  menu. 20 apps separados (BW VÍDEO, REELS, FOTOS, COLAGEM, IMAGEM, MOTION, TELAS, 3D, ÁLBUM 3D, PERSONAGENS, PROMPT, PRESS KIT, TEXTO, LEGENDAS, ORÇAMENTO,
  EVENTOS, CRM, LEITOR, PDF, INVESTIMENTOS) + o BW APP (combo): MEUS APPS / DISPONÍVEIS / TODOS, folha de cada app com o que faz e como funciona,
  ＋ INSTALAR, ▶ ABRIR, ↗ CRIAR ÍCONE, DESINSTALAR; ＋ INSTALAR O COMBO BW APP. Desinstalado some do menu e das galerias; abrir a página dele oferece
  instalar na hora. Lista na conta (apps_inst); sem lista = tudo instalado. Ícones próprios (21, desenho da marca): PC = atalho na Área de Trabalho e no
  menu Iniciar abrindo o BW direto no app (BW.exe --bw-app=ID); navegador/celular = bwapp.html com manifesto próprio. APP BW 1.9.67 (ponte appAtalho/
  appAtalhoTirar, cartão BW CENTRAL, --bw-app, cópia sem internet, tutorial, novidades). Testes: teste_central (novo, 0 falhas × 1280/390), teste-electron
  (+3: ícone pedido pela plataforma, id recusado, --bw-app abre o app), teste-app, layout, rolagem, ambientes 0 falhas; vigia ✅ (7.8v). Manual 82 → 83 p.
  layout.js v86, bw-sync.js ?v=20261129, sw v291. PENTE FINO 263. NÃO testado no Windows de verdade (o atalho .lnk) nem o ícone separado num celular.
- 29/11/2026 23:55 · Claude (dono, com 9 referências de painéis: "regra de layout — cada página do modelo escolhido segue o padrão; tá uma mistura;
  crie os modelos que enviei e some com os já criados"): (1) o modo escolhido agora vale em TODAS as páginas (antes o claro só clareava 11 e as outras
  ficavam escuras com o menu claro — a "mistura"); ficam escuros só os editores (vídeo, motion, telas, 3D, álbum, colagem, criador, reels, fotos, press kit,
  personagens, Prompt IA) e as páginas públicas. (2) Camada PADRÃO ÚNICO: abas, botões ligados, campos, notas, cartões, etiquetas e cores de situação
  iguais em todas; INDICADORES passou a usar as variáveis do modo. Auditoria de contraste: de ~600 textos ruins em 40 páginas para poucos (rótulos coloridos).
  (3) Grupo novo PAINÉIS MODERNOS com 9 modos: SUAVE, NUVEM, PETRÓLEO, ÍNDIGO, PETRÓLEO E MOSTARDA (claros, cartões macios) e NOITE ÍNDIGO, GRAFITE,
  GRAFITE E LIMA, OURO ESCURO (escuros, cartões grafite). modos.js v14 (modos.css v6), sw v307. PENTE FINO 274. Manual e pacote do app: pendentes.
- 30/11/2026 22:30 · Claude (dono: "faça para cada ferramenta e um geral sobre os app e ferramentas" → "os dois", só o visual): TUTORIAIS novos nas telas de
  verdade (sem narração, a voz do aparelho fala): BW CENTRAL (7 passos: abrir, meus apps, disponíveis, instalar, abrir, criar ícone, combo), Legendas
  (com a transcrição REAL da bw-ia de um áudio gravado do dono), Prompt IA, Personagens (o mascote Bitinho: ficha e imagem REAIS da IA da plataforma),
  Investimentos (4 cotas × R$ 98,50 = R$ 394), Minha casa, Telas em movimento, Logo 3D e Estúdio de motion — 32 tutoriais. REELS de divulgação
  (visual, 9:16, trilhas da casa) para 23 apps + BW CENTRAL em docs/reels (gerar.py lê quadros.js + apps.json). Achados no caminho: alças de tamanho
  por cima da folha GERAR VÍDEO (bw-livre v4) e número do modelo TÍTULO DE IMPACTO saindo da tela (motion-motor v7). App BW 1.9.76 (motor igual,
  cópia sem internet de hoje, tutorial, novidades; pacote 84,9 MB — perto do limite de 100 MB do GitHub). PENTE FINO 281.
- 22/11/2026 20:30 · Claude (dono, print do iPhone: "se for efeito, retire; em tudo que for ferramenta; deixe só no Início; se for bug, corrija"): saiu o fundo QUADRICULADO decorativo das ferramentas (entrada e palco do editor de fotos, Criador, Motion, Reels, Estúdio 3D) e o desfoque atrás das folhas (fotos, Prompt IA, captação) — ficam só os quadriculados que mostram TRANSPARÊNCIA de logo. Bug do título BORRADO ao rolar no iPhone: o conteúdo passava por baixo do vidro do Safari → a barrinha ‹ do modo foco fica PRESA no topo com fundo liso (+ espaço do relógio). layout.js v73, sw v196. App do PC/.exe: pendente (próxima entrega junta).
- 11/12/2026 11:35 · Claude (dono: "ele é capaz de abrir ferramentas por voz?"): o assistente abria por voz só ~20 páginas antigas; agora abre também
  editor de vídeo, motion, telas, 3D, álbum, colagem/carrossel, press kit, personagens, Reels, Prompt IA, indicadores, pró-labore, conexões, BW Hub Pro
  ("meus apps"), academia, tutoriais, configurações, marketing, Minha empresa e Minha casa ("abre o editor de vídeo"). Itens novos entram ANTES dos
  genéricos ("foto colagem" não pode cair em "fotos"; "painel do negócio" não pode cair em "Minha empresa"). teste_agente_leitor 0 falhas; vigia ✅.
  bw-agente v29, layout.js v108, sw v424. BW SMART PRO (Claude na bw-ia, plano FREE/PRO): em preparação, aguarda a chave e o "sim".
