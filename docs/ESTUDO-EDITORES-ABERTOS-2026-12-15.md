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
