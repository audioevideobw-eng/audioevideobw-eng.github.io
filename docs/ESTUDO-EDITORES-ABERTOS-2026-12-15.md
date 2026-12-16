# Como os editores de código aberto tocam vídeo — e o que falta no nosso (15/12/2026)

Pedido do dono: "comparativo profundo e técnico… não precisamos ficar testando quando tem app com código livre para nos basearmos".
Código LIDO (clonado em 15/12): OpenCut classic (MIT), WebAV/av-cliper (MIT), Omniclip (MIT), Mediabunny (MPL-2.0, biblioteca que o OpenCut usa).
Android: documentação oficial do Media3 CompositionPlayer (Apache-2.0; experimental desde a 1.9). Nada foi copiado — só o jeito.
CapCut e Filmora (fechados) já estão em ESTUDO-CAPCUT e ESTUDO-FILMORA; batem com o que os abertos fazem.

## 1. O ponto fraco medido (🩺 Android, app .apk, v119, 33 min)
Projeto de 14 s, 17 takes de 12 arquivos em 3 camadas: até **26 players abertos** (média 10), **53 erros de decodificação**,
**83 procuras de ~1,1 s** (65 na cópia leve 720p). Emendas no play: relógio esperou 0–1 ms (essa parte está certa).

## 2. Lado a lado

| Ponto | Brightway (v119) | OpenCut classic | WebAV | Omniclip | Media3 CompositionPlayer |
|---|---|---|---|---|---|
| Quem decodifica na prévia | `<video>` por **take** (EL[c.id]) + motor WebCodecs só parado | WebCodecs (Mediabunny `CanvasSink`) | WebCodecs (`VideoDecoder` próprio) | `<video>` por take (igual ao nosso) | MediaCodec nativo |
| Quantos decodificadores | 1 por take perto da agulha (+ apoio + qualidade total): 26 | **1 por ARQUIVO** (`sinks: Map<mediaId>`) — take dividido ou repetido usa o mesmo | 1 por clipe, recriado no pulo | 1 por take | **1 player por sequência (camada)**; itens da camada passam pelo mesmo |
| Andar para a frente | play() nativo do `<video>` | iterador sequencial (`sink.canvases(t)`): pede o PRÓXIMO quadro, sem procurar | fila de até 10 quadros decodificados à frente | play() nativo | nativo |
| Pulo (seek) | `currentTime =` em cada player | recomeça o iterador; **pedido velho é descartado** (`seekGenerations`) e os pedidos entram em fila por arquivo (`frameChain`) | `#reset(time)`: fecha e reabre no quadro-chave | `currentTime =` | nativo |
| Pré-busca | pré-arranque do próximo take (play mudo em câmera lenta) | 1 quadro à frente (`nextFrame`) + reuso se o tempo cai dentro do quadro (`isFrameValid`) | < 10 quadros; fila do decodificador limitada | não tem | buffers do ExoPlayer |
| Limite de fila | não tem (cada player por si) | `MAX_QUEUE_SIZE = 4` no decodificador; pool de 3 canvases | para de alimentar com `decodeQueueSize > 600`; cache < 10 | — | LoadControl |
| Erro de decodificação | reabre o player 3× e converte | recria o iterador | **cai para decodificação por software** (`prefer-software`) e segue | — | Player.Listener |
| Som | sai do próprio `<video>` → WebAudio (por isso o player do take precisa existir e tocar) | **separado do vídeo**: `AudioBufferSink` decodifica e AGENDA no WebAudio 2 s à frente (a cada 0,5 s); o relógio do play é do áudio | AudioContext próprio | `<video>` | AudioGraph nativo, misturado |
| Relógio do play | o take que toca (MEST) | `performance.now()` + AudioContext | tick(time) de quem chama | — | o player |
| Prévia = export? | caminhos diferentes (players × motor) | mesmo `CanvasSink` nos dois | mesmo `tick` nos dois | diferentes (decode_worker só no export) | **a mesma Composition** vai para o Transformer |

## 3. Leitura
1. **Ninguém que funciona bem abre um decodificador por take.** OpenCut: por arquivo. Media3: por camada. O Omniclip faz como nós — e é o que tem as mesmas queixas.
2. **O som não depende do vídeo.** No OpenCut o áudio é decodificado e agendado à frente; emenda de som é só dois trechos agendados. O nosso som exige o `<video>` de cada take tocando — é por isso que precisamos de pré-arranque, câmera lenta, "muted" no iPhone etc.
3. **Pedido velho morre.** Arrastar a agulha gera dezenas de pulos; OpenCut só atende o último por arquivo. Nós mandamos `currentTime` a vários players.
4. **Fila curta e medida.** 4 quadros na fila do decodificador, 1–10 prontos à frente. Suficiente para 30 q/s e cabe no celular.
5. **Erro vira troca de caminho, não repetição.** WebAV muda para software na 1ª falha.

## 4. Plano (do mais barato ao mais fundo)
- **A — feito hoje (v120):** teto de 5 players de vídeo no celular, sem player de apoio, parado não abre os originais 4K.
- **B — um player por ARQUIVO no celular:** takes do mesmo arquivo na mesma camada dividem o player (hoje só os colados dividem). No projeto do relatório: 17 → 12, e com a janela curta 3–4 vivos.
- **C — som agendado (jeito OpenCut):** decodificar o som dos takes (já temos BWProxy._lerSom) e agendar no WebAudio 2 s à frente; o `<video>` fica mudo e deixa de ser relógio. Tira o pré-arranque, o estalo e o "só um vídeo com som" do iPhone. É a mudança que mais simplifica o play.
- **D — prévia do celular pelo motor em cima da CÓPIA LEVE:** o motor WebCodecs já existe (PC). No celular ele engasgou com o ORIGINAL 4K HEVC (7–11 s por quadro); com a cópia H.264 720p + iterador sequencial + 1 quadro à frente + pedido velho descartado, fica 1 decodificador leve por arquivo visível. Prévia e render passam a ser o MESMO caminho. Android primeiro (iPhone: WebCodecs do Safari é instável para HEVC, mas a cópia é H.264).
- **E — app Android nativo:** prévia pelo CompositionPlayer do Media3 (mesma Composition do Transformer que já usamos na cópia nativa). É o "igual ao CapCut" de verdade; só vale depois de D mostrar o limite do WebView.

Cada etapa sai com o PLACAR do 🩺 antes e depois (players de vídeo no máximo, erros por origem, mediana de procura na cópia leve).

## 5. O 🩺 novo (ve-diag v13)
PLACAR no alto do relatório: players (máximo, média, de vídeo, motores), erros por origem (original / cópia / apoio; decodificação / formato),
mediana e 95% do tempo de achar quadro por tipo, tela parada EM USO × app parado sem toque, tarefas longas do editor, memória, e uma
LEITURA AUTOMÁTICA com os sinais de sobrecarga. Reconhece o app BW Android (.apk) e diz se a cópia nativa existe.

## 6. FilmCraft (ArtCraft) — o ponto exato, lido no código e nos documentos deles (16/12)
Repositório storytold/filmcraft (MIT/Apache-2.0), `docs/architecture.md` §5–6, `docs/performance.md`, `docs/web.md`.
É o mais próximo de um editor de mesa profissional com código aberto e MEDE tudo antes/depois. Números deles:

### 6.1 Tocar (play e arrastar)
| O que fazem | Número/regra deles | Nós hoje | O que muda |
|---|---|---|---|
| Teto de decodificadores vivos | `MAX_LIVE_DECODERS = 4`; o parado há 3 s é solto; o que está EM USO (camada na tela, próximo take sendo preparado) nunca perde o dele | celular: teto 5 desde a v120; PC: motor 6 | manter; regra "em uso não perde" já vale |
| Memória de quadros | um orçamento só (`FRAME_BUDGET` 1 GiB) para todos os takes; solta primeiro o ocioso; blocos de memória reaproveitados (achado: 12 takes = 12 GB antes disso) | motor com orçamento por px | ok no PC; no celular a prévia pelo motor (etapa D) herda |
| Começo do play | **pré-rolagem**: espera os primeiros quadros (`PREROLL_FRAMES`, no máx. 0,5 s) e SÓ ENTÃO liga relógio e som | o relógio parte na hora e espera o take "andar" | play começa junto, sem soluço inicial |
| Fila do play | pede os próximos quadros a cada atualização; **cancela** o que a agulha já passou; quadro novo na tela substitui o pedido anterior | players nativos, sem cancelamento | etapa D |
| Decodificador não dá conta | pede só 3 à frente (`SOURCE_BOUND_AHEAD`), mostra o quadro MAIS NOVO que existe (nunca congela) e pula quadros que ninguém referencia para alcançar | esperamos (tela parada) | etapa D, no Worker do motor |
| Relógio | **o som é o relógio**: mistura 250 ms à frente em blocos de 2048 amostras → AudioWorklet, que conta o que realmente tocou; se faltar som, a agulha espera | o `<video>` do take é o relógio | etapa C (a raiz das emendas) |
| Erro de decodificação | no 1º erro aquela mídia troca de decodificador e segue (placa → software), contado e com o motivo | reabre 3× e converte | trocar na 1ª falha (cópia leve H.264 como plano B imediato) |
| Trabalho de fundo | export, proxy e miniatura abrem o PRÓPRIO decodificador; nunca revezam com a tela | no celular disputavam (tirado em 03/12 e 15/12) | manter |
| Web sem threads | trabalho em fatias: 24 ms por quadro tocando, 40 ms parado | sem orçamento por quadro | medir "tarefas longas" (🩺 novo) e fatiar o que passar |
| Medidor | `perf.stats`: quadros mostrados × perdidos, p50/p95 de decodificar, decodificadores vivos, MB de cache | 🩺 com PLACAR (v13) | acrescentar mostrados × perdidos no play |

### 6.2 Render (exportar)
| O que fazem | Medido por eles | Nós hoje |
|---|---|---|
| Desenhar o lote k+1 ENQUANTO codifica o lote k: tempo ≈ max(desenho, codificação), não a soma; no máx. 512 MiB em trânsito (16 quadros 1080p; 8 de 4K) | +6–16% (CPU) | já temos 2 codificadores revezando no PC (regra 304); falta desenhar à frente enquanto codifica no celular |
| Entregar o quadro RGBA direto à placa (ela converte): a conversão de cor na CPU era o gargalo | 20–27 ms → 0,3 ms por quadro; export 35,8 → 29,4 s | `new VideoFrame(canvas)` — já é assim; conferir que nenhum caminho lê pixel de volta (getImageData) no render |
| Cronômetro por etapa (desenho, conversão, codificação, ESPERA): espera grande = falta desenho; espera zero = falta codificador | — | temos (regra 303) |
| Compositor na placa com a MESMA conta da CPU; o que a placa não cobre é feito na CPU e entregue como imagem | export 22 → 18,7 s | canvas 2D + WebGL só na cor |
| Atalhos do compositor: camada de baixo opaca vira a tela (sem limpar nem misturar); camada com transparência só mistura no retângulo onde há imagem; imagens de trabalho recicladas | — | limpamos e desenhamos tudo sempre — ganho barato |
| Placa cai no meio → erro claro; codificador por software como reserva; arquivo idêntico entre execuções | — | retomada com receita (regras 314/321) |
| Som do export: −14 LUFS, taxa por pixel (0,2/0,1/0,05 bpp) | — | −14 LUFS feito (08/12); taxa ainda em Mbps fixo |

### 6.3 Ferramentas de ajuste
- Tudo em **luz linear, pré-multiplicado, 32 bits** e a conta da prévia = a do arquivo (testes comparando bit a bit CPU × placa). Nós: 8 bits no canvas, 16 bits nos nós de cor. Regra que já seguimos e devemos manter: UMA função por ajuste, usada na prévia e no export (regras 57, 145, 359).
- Efeitos comuns na placa (cor, níveis, desfoque, nitidez, recorte, vinheta…) com parâmetros avaliados NO tempo do quadro — keyframe em qualquer parâmetro sem custo extra.
- Som em grafo (mixer) com efeitos por take; máscaras e gerência de cor como etapas do mesmo plano de quadro.

### 6.4 Ordem recomendada (sem aposta: cada item tem medida deles)
1. **C · som como relógio** (mistura 250 ms à frente + AudioWorklet) + **pré-rolagem** — acaba com pré-arranque/estalo/atraso nas emendas em todos os aparelhos.
2. **D · prévia do celular pelo motor em cima da cópia leve**, com cancelamento do pedido velho, 3 à frente e "mostrar o mais novo".
3. **Render:** desenhar à frente enquanto codifica (celular) + atalhos do compositor (camada opaca, retângulo útil) + taxa por pixel.
4. **🩺:** quadros mostrados × perdidos no play (o número que eles usam para decidir).
5. **E · prévia nativa no app Android** (Media3), só se D bater no limite do WebView.


## 16/12 — etapa C feita (som como relógio)
No ar na versão 121 do editor: buffer único misturado parado, tocado pelo WebAudio como relógio; vídeos mudos acompanham. Medido no teste lado a lado (docs/testes/teste_video_somrel.py): ritmo 1,00× e som sem buraco nas emendas nos 3 aparelhos simulados. Falta da etapa C: preroll. Falta provar no aparelho real (🩺, linha "Som como relógio").
