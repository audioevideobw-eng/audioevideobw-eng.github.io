# Estudo dos apps ArtCraft (Crafting Apps) — 08/12/2026

Pedido do dono: "quero só que aprenda as ferramentas e sistemas internos para melhorar nossas próprias
ferramentas e app". Li o código e a documentação interna de cinco apps da mesma equipe (storytold):
**FilmCraft** (vídeo), **PhotoCraft** (fotos), **EffectCraft** (motion), **SoundCraft** (som) e **PdfCraft** (PDF),
e olhei o **ArtCraft Launcher** aberto no PC do dono (FilmCraft, PhotoCraft, SoundCraft e VectorCraft instalados).

## Licença — o que podemos e o que não podemos

- Os cinco repositórios são **MIT ou Apache-2.0**. Diferente do CapCut e do Filmora (só o jeito), aqui
  **podemos portar fórmulas e trechos**, desde que o crédito entre num aviso de licença nosso (NOTICE).
- São escritos em Rust; o nosso site é JavaScript. Na prática: **portar as fórmulas e o desenho dos sistemas**
  para JS, ou compilar para o navegador (WebAssembly) só uma peça pequena quando valer (ex.: leitor de PSD).
  O app inteiro deles no navegador pesa ~24 MB — não entra no site.
- **Não usar**: nomes/marcas da Adobe, os ícones e a identidade deles, e o servidor de geração do ArtCraft
  (repositório `artcraft-services`, sem licença; a geração roda nos servidores deles com crédito pago).
- Modelos de IA citados por eles têm licença própria (ex.: SAM 2.1 Tiny, Apache-2.0, 156 MB): conferir no dia.

## 1. Editor de vídeo (do FilmCraft) — o que mais nos serve

| # | Como eles fazem | O nosso hoje | O que aplicar |
|---|---|---|---|
| V1 | **Tempo em números inteiros** ("ticks": 254.016.000.000 por segundo, divide exato em todo fps e toda taxa de som). Cortes nunca "escorregam". | Segundos com vírgula e grade de 0,05 s — foi a causa dos buracos/sobras de 0,01 s nas emendas (regra 328). | Guardar posição e duração dos takes em inteiros (milésimos ou ticks) e converter só na tela. |
| V2 | **O som é o relógio**: o que a placa de som realmente tocou move a agulha; o vídeo segue. Na web: mistura 250 ms à frente e manda para um AudioWorklet, que conta os quadros tocados. | O relógio é o `<video>`/`<audio>` do take (pré-arranque, câmera lenta, etc. no celular). | É a "etapa B" do nosso motor: tocar pelo motor com o som misturado no WebAudio — acaba com a troca de player na emenda. |
| V3 | **Fila de quadros com prioridade**: 1º o quadro da tela, 2º os próximos do play, 3º miniaturas. A tela nunca decodifica; mostra o quadro guardado mais perto até o exato chegar. Pedido de quadro que a agulha já passou é cancelado. | Já temos parte (motor, mapa de quadros). Miniaturas e proxy ainda disputam. | Uma fila só no Worker com essas 3 prioridades e cancelamento. |
| V4 | **Quando o decodificador não dá conta**: pede só 3 quadros à frente (fila longa só aumenta o atraso), mostra o quadro mais novo que existe em vez de congelar, e **pula quadros que ninguém referencia** (H.264 `nal_ref_idc` 0 / HEVC não-referência) para alcançar a agulha. | Não pulamos; esperamos. | No Worker do motor: quando atrasado, não entregar à peça de vídeo as amostras não-referência. |
| V5 | **Memória com teto global**: no máximo 4 decodificadores vivos (o parado há 3 s é solto), 1 GiB de quadros guardados somando todos os takes, e os blocos de memória dos quadros são reaproveitados. Achado deles: 12 takes = 12 GB antes disso. | Motor com orçamento por px; no celular 2 mídias. | Mesmo desenho no PC: teto de decodificadores + soltar o ocioso + orçamento único. |
| V6 | **Trabalho de fundo abre o próprio decodificador** (export, proxy, prévias) — nunca reveza com a tela. | No render fechamos a prévia (regra 304). | Manter; aplicar ao proxy no PC. |
| V7 | **Leitura de arquivo em pedaços** (1 MiB, guarda 384 MiB, lê 3 pedaços à frente); o índice do arquivo é lido ao importar. Cópia no OPFS em segundo plano (até 4 GiB) para o arquivo continuar valendo ao reabrir. | Lemos o índice e os trechos (regra 188/298); no celular o arquivo vai para o IndexedDB. | Guardar em pedaços com leitura adiantada no motor; avaliar OPFS no lugar do IndexedDB para mídia. |
| V8 | **Recuperação**: salva um retrato do projeto a cada 5 s quando há mudança; na próxima visita reabre. Se o app quebra, aparece uma tela "parou de funcionar" com o motivo e RECARREGAR. | Salvamos o projeto; página que cai só é vista no 🩺. | Tela de "o editor parou" com motivo + recarregar + projeto recuperado. |
| V9 | **Exportar**: presets com **volume normalizado a −14 LUFS** para Reels/TikTok/Shorts (mede, aplica ganho, limita o pico real); **taxa adaptável por pixel** (0,2 / 0,1 / 0,05 bit por pixel) em vez de Mbps fixo; **fila** de exportações; legenda queimada ou arquivo .srt/.vtt ao lado. | Presets com Mbps fixo; sem normalizar; um render por vez. | Normalizar o som no export (já medimos no NORMALIZAR), taxa por pixel, fila. |
| V10 | **Som essencial**: marca o take como Fala / Música / Efeito / Ambiente → alvo de volume por tipo (−23 / −25 / −21 / −30 LUFS) e **abaixar a música sozinha quando alguém fala** (limiar −20 − 4·s dBFS em janela de 50 ms; trecho < 100 ms some, pausa < 250 ms é emendada; desce antes e sobe depois) gravado como pontos de volume. | Normalizar, reduzir ruído, realçar voz por take. | Botão "ABAIXAR A MÚSICA NA FALA" + tipo do take — fórmula pronta. |
| V11 | **Editar pelo texto**: transcrição com o tempo de cada palavra **no tempo da mídia** (vale mesmo aparando/movendo); selecionar palavras corta o vídeo; **tirar "éé", "né" e pausas longas num toque**; transcrição guardada por arquivo (não refaz). | Legenda automática com palavras (regra 342). | Mesma transcrição → "TIRAR PAUSAS" e "cortar pelo texto"; guardar por mídia. |
| V12 | **Legendas**: importar/exportar .srt e .vtt; estilo por trilha. | Só exportamos .srt. | Importar .srt/.vtt como legenda. |
| V13 | **Duas contas, uma confere a outra**: tudo tem a versão de CPU (referência) e a de placa; os testes comparam. Efeito que a placa não cobre é feito na CPU só para aquela camada. | Já fazemos na cor (regra 145). | Estender aos efeitos e transições. |
| V14 | **Medidor interno** (`perf.stats`): acerto do cache, quadros mostrados × perdidos, tempo de decodificar (p50/p95), decodificadores vivos, memória. | O nosso 🩺. | Acrescentar ao 🩺: mostrados × perdidos e p95 do quadro. |
| V15 | **Decodificação de rascunho** ao tocar em ½ ou ¼ (pula um filtro em quadros que ninguém referencia). | Prévia leve por tamanho. | Só no app do PC (FFmpeg `-skip_loop_filter`), se um dia tocarmos pelo FFmpeg. |
| V16 | **Placa**: no Windows usam Media Foundation com DXVA (decodificar) e NVENC (codificar), com volta para o software se a placa falhar no meio. | WebCodecs "prefer-hardware" com volta. | Igual ao que já fazemos — confirma o caminho. |

## 2. Editor de fotos (do PhotoCraft)

- **PSD de verdade**: peça separada que lê e grava PSD (mantém a imagem de 307 dos 309 arquivos de teste).
  → abrir PSD com camadas no nosso editor (compilar só essa peça para o navegador ou portar o leitor).
- **Ajustes que não destroem**: 16 camadas de ajuste (Curvas por canal, Níveis com histograma, Cor seletiva,
  Mixer de canais, Mapa de degradê, Filtro de foto, Sombras/Realces…). → levar as fórmulas para o editor de
  fotos e para a cor do vídeo; "ajuste" vira uma camada na nossa lista de camadas.
- **LUT**: leem .cube, .3dl e .look (nós só .cube).
- **Desfazer barato**: a imagem é guardada em ladrilhos de 256 px e só o ladrilho mexido é copiado. → o nosso
  desfazer guarda o estado; para pincel/máscara grande, guardar só a área mexida.
- **Tudo é comando** (500+): botão, linha de comando e agente chamam o mesmo comando; ações gravadas e
  repetidas em lote numa pasta. → ver item 6.

## 3. Estúdio de motion (do EffectCraft)

- **Lottie** (importar e exportar): formato aberto de animação que roda em site e app. → o nosso motion pode
  **exportar Lottie** (animação leve para sites dos clientes) e importar.
- **Recorte de objeto que segue no vídeo** com SAM 2.1 Tiny (Apache-2.0, 156 MB, opcional, instalado pela
  pessoa; confere tamanho e SHA-256; os quadros achados ficam salvos no projeto, então reabrir não precisa
  do modelo). → caminho para a nossa "máscara por objeto" no app do PC (mesma receita do gerador 3D).
- **Rastreio clássico** (KLT, plano, estabilizar, câmera): fórmulas para o nosso SEGUIR UM PONTO e para um
  futuro ESTABILIZAR.
- **Expressões** nos keyframes e importação de PSD/SVG/PDF como camadas.

## 4. Som (do SoundCraft)

- Filtros (biquad), medidores (pico real e LUFS), espectro, detector de tom, pan. → base para um medidor de
  volume de verdade (LUFS) no nosso editor e para o espectro na tela.
- Mixer com mandadas e automação de volume por faixa — referência para "volume por camada com pontos".

## 5. PDF (do PdfCraft)

- **OCR** (texto pesquisável em foto de documento) com dois motores e tratamento da imagem antes.
  → o nosso "MELHORAR O TEXTO" + Tesseract (já usamos no leitor) = **PDF pesquisável**.
- **Otimizar/comprimir** (reduz imagens, tira o que não é usado) → botão COMPRIMIR PDF.
- **Tarja de verdade** (redact): apaga o texto por baixo, limpa metadados e **confere depois** que o texto não
  ficou no arquivo → nossa tarja deve conferir do mesmo jeito.
- **Comparar dois PDFs**, formulários, assinatura, checagem antes de imprimir.

## 6. Sistema por trás de todos (vale para o ecossistema BW)

1. **Toda ação é um comando com nome** (`clip.split`, `filter.sharpen…`), e a tela, o atalho e o agente chamam
   o MESMO comando. No navegador eles expõem `window.filmcraft.execute(comando, parâmetros)`.
   → É o caminho para o **assistente da Brightway operar as ferramentas** ("corta as pausas", "aplica esse
   look em todas"). Já temos sementes: `BWMotionEditor`, `__video.botao`, `MENU_CLIP` (regra 295).
   Próximo passo: uma lista única de comandos por ferramenta (`BWComandos`).
2. **Teste que desenha de verdade**: as telas do manual deles são fotos tiradas pelo próprio app por comando;
   nós já fazemos nos tutoriais.
3. **Lista honesta do que falta** (`gaps.md`) e **medidas antes → depois** em cada melhoria (`performance.md`).
   → manter o nosso diário com números (já é regra 303).
4. **Central de apps** (Launcher): versão e data em cada app, instalados em cima, busca, lista/grade, menu ⋯,
   "verificado há N min". (O dono pediu só aprender; fica anotado para o BW Hub Pro.)

## Ordem sugerida para aplicar (maior ganho primeiro)

1. **V10 Abaixar a música na fala + V9 normalizar o som no export** — fórmulas prontas, risco baixo, o usuário ouve na hora.
2. **V11 Tirar pausas / cortar pelo texto** — reaproveita a legenda automática.
3. **V1 Tempo em inteiros** — tira de vez a classe de bug das emendas.
4. **V3–V5 Fila com prioridade, pular quadros atrasados e teto de memória** no motor (PC).
5. **V2 Som como relógio (AudioWorklet)** — o maior, é a etapa B do motor; resolve a emenda na raiz.
6. **PDF**: comprimir, PDF pesquisável e tarja conferida.
7. **Fotos**: Curvas/Níveis/Cor seletiva como camadas de ajuste; abrir PSD.
8. **Motion**: exportar Lottie.
9. **Comandos únicos** (`BWComandos`) para o assistente operar as ferramentas.

Nada foi alterado no site neste estudo. Fontes: github.com/storytold/{filmcraft, photocraft, effectcraft,
soundcraft, pdfcraft} (cópia de 08/12/2026) — `docs/architecture.md`, `docs/performance.md`, `docs/web.md`,
`docs/captions.md`, `docs/transcripts.md`, `docs/roto-brush-sam2.md` e as pastas `crates/`.
