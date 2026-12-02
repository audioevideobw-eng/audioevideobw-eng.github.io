# Da importação ao render: o que os editores de mesa fazem, por quê, e como a Brightway faz

02/12/2026 · pedido do dono: "entenda o processo de cada passo e o porquê de cada ação do software, desde a importação até o render final;
faça funcionar como os concorrentes ou melhor; render rápido e sem nada rodando junto".

Fontes: o que foi visto no Premiere Pro 2026 e nos registros do Filmora 16 no PC do dono (estudos de 01/12 e 02/12), o comportamento
conhecido de Premiere, DaVinci Resolve, Filmora e CapCut, e as MEDIÇÕES feitas hoje no app BW do dono (RTX 3050 6 GB, takes Sony 4K 60p).
Nada dos programas foi copiado — só o jeito de trabalhar.

## 1. O caminho, etapa por etapa

| Etapa | O que os editores de mesa fazem | Por que fazem | Brightway hoje |
|---|---|---|---|
| **1. Importar** | Não copiam o arquivo: guardam o CAMINHO e leem só o cabeçalho/índice (duração, codec, tamanho, quadros-chave). | Copiar GB custa minutos e dobra o espaço. O índice é o que basta para mostrar o take. | Igual desde 01/12: no PC o vídeo fica no HD (atalho). ~1 s por take 4K. |
| **2. Arquivo partido (AVCHD, cartão de filmadora)** | Leem a estrutura do cartão (playlist + índice) e mostram o take inteiro como UM clipe, lendo os pedaços no lugar. | A câmera parte o take por causa do cartão (2 ou 4 GB), mas o fluxo de bytes é contínuo. | **Novo hoje:** os pedaços abrem como um take só, direto do cartão, sem juntar nem copiar (seção 3). |
| **3. Formato que o aparelho não toca** (HEVC, ProRes, HDR) | Têm decodificadores próprios; o que é pesado vira proxy. | O decodificador próprio não depende do sistema. | No aparelho quando ele decodifica; senão o app BW converte pelo FFmpeg (regra 246). |
| **4. Miniaturas e forma de onda** | Feitas em segundo plano, em processo separado, com prioridade baixa; ficam num cache em disco (.pek/.cfa no Premiere). | Não podem atrasar a edição; refazer a cada abertura seria desperdício. | Miniaturas em fila (param no play e no render). Forma de onda só até 200 MB; sem cache em disco ainda. |
| **5. Proxy** | Cópia leve (720p/1080p, quadro-chave curto) feita na importação ou sob pedido; edita-se nela e exporta-se do original. | 4K 60p com 100+ Mbps não toca liso com efeitos; quadro-chave curto deixa o arraste instantâneo. | Igual: proxy automático para take pesado; exportar usa sempre o original. |
| **6. Arrastar a agulha** | Pegam o quadro-chave mais perto, decodificam até o quadro pedido; o pedido mais novo cancela o antigo; mostram o quadro mais perto enquanto o exato vem. | A pessoa precisa VER enquanto arrasta; exatidão só quando para. | Motor fora da tela (Worker + placa) desde 01/12; hoje ele deixou de decodificar quadros B que ninguém usa antes do ponto pedido. |
| **7. Tocar (play)** | Um relógio só (o do som); os quadros ficam prontos ADIANTE numa fila (o Filmora guarda ~90); se atrasar, PULAM quadro em vez de travar o som; resolução de prévia reduzida. | O ouvido não perdoa som engasgado; o olho perdoa um quadro pulado. | O take que toca é o relógio, o próximo é preparado antes da emenda, prévia leve. Tocar pelo motor com fila à frente: ainda não (etapa B). |
| **8. Efeitos e cor** | Tudo na placa (shaders), em 16/32 bits; o que é pesado demais vira "render da prévia" (barra vermelha → verde). | CPU não dá conta de 4K em tempo real. | Cor e chroma em WebGL; efeitos em canvas 2D. Sem render de prévia. |
| **9. Som** | "Conformam" o som na importação (PCM num cache) e misturam em ponto flutuante; exportação mistura offline, mais rápido que o tempo real. | Decodificar som comprimido a cada play custa e desalinha. | Exportação mistura offline (sem tocar). Take de filmadora: PCM lido direto do trecho usado. |
| **10. Render / exportar** | Uma linha de montagem: LER → DECODIFICAR (placa) → COMPOR (placa) → CODIFICAR (placa: NVENC/QuickSync), cada etapa numa fila, todas trabalhando ao mesmo tempo; a prévia PARA; só decodificam o que a saída usa. | A velocidade é a da etapa mais lenta; se as etapas esperam uma pela outra, soma-se o tempo de todas. | **Refeito hoje com medição** (seção 2). |
| **11. Opções de saída** | Formato/codec, perfil e nível, taxa (VBR 1 ou 2 passadas, CBR), codificação por hardware, espaço de cor declarado (Rec. 709), profundidade máxima, qualidade máxima de escala, som AAC 320 kbps. | Cada destino (YouTube, Instagram, telão, master) pede um pacote diferente. | Prontos por destino + personalizado; H.264/VP9, AAC. Falta: declarar Rec. 709 no arquivo, HEVC/ProRes, 2 passadas (via FFmpeg no app BW). |

## 2. Render: o que a medição mostrou (mesmo trecho, 40,7 s, 12 takes Sony 4K 60p → Full HD 30p)

| Versão | Tempo | Onde o tempo ia |
|---|---|---|
| 01/12 (antes do motor no render) | 2 min 15 s | o `<video>` procurando quadro a quadro |
| 02/12 manhã (motor) | 48 s | não medido por etapa |
| 02/12 13:55 (v64, com medidor) | **43 s** | **39,2 s esperando quadro do decodificador**, 0,6 s desenhando, 0,3 s codificando |
| 02/12 14:10 (v65) | **26 s** | 2,9 s esperando quadro, **20,2 s na fila do codificador** |
| 02/12 (v67, dois codificadores) | 38 s | fila do codificador caiu para 1,5 s, mas o motor falhou 2 vezes (31 s esperando) |
| 02/12 (v68) | 31 s | 1 falha fixa em T=17,33 (59,94 → 30: motor e página discordavam do quadro) = 6 s parado |
| 02/12 15:13 (v69) | **25 s** | 0 falhas; 18,5 s esperando quadro, dos quais 10,9 s convertendo 4K → Full HD no motor |
| 02/12 15:15 (v70, quadro inteiro reduzido na página) | **24 s** | 3,6 s esperando quadro, 9,7 s reduzindo na página, 16,5 s de fila do codificador (as etapas se sobrepõem) |

Leitura final: 40,7 s de vídeo saem em 24 s (0,6× o tempo do vídeo; era 3,3×). O que sobra é o piso da máquina: decodificar 1.667 quadros 4K
(60p) e reduzir 1.244 deles (~8 ms cada, em qualquer lugar que se faça). Próximo ganho possível, não feito: desenhar o quadro do decodificador
direto no quadro final (um desenho em vez de dois) — arriscado, porque segurar quadros 4K prende a fila do decodificador.

O que estava errado, na ordem em que apareceu:

1. **O decodificador recomeçava do quadro-chave dezenas de vezes.** Três causas: (a) o tempo de cada quadro vem arredondado (1/60 s = 16 666,67 µs)
   e a conta "este quadro vale até quando?" errava por um quadro no 60p → 30p — a página achava que faltava um quadro e pedia de novo;
   (b) a página pedia um quadro que já tinha sido mandado e estava a caminho; (c) perto do fim do arquivo os últimos quadros eram descartados
   e pedidos outra vez. Cada recomeço decodifica de novo até 30 quadros 4K. Conserto: folga do arredondamento, a página diz quantos quadros
   recebeu (o que está a caminho não reinicia), fim do arquivo entrega tudo.
2. **Decodificava o que a saída não mostra.** No 60p → 30p metade dos quadros é jogada fora. Os que ninguém usa como referência
   (quadros B "soltos", `nal_ref_idc = 0`) agora nem entram no decodificador.
3. **Desenhava cada quadro 2 a 3 vezes.** Agora uma vez quando o motor já entregou tudo.
4. **Um codificador só.** Com o decodificador solto, 78% do tempo passou a ser a fila do codificador (~60 quadros/s em Full HD).
   Agora, no computador, dois codificadores revezam a cada meio segundo de vídeo (cada pedaço começa num quadro-chave — a recomendação do
   YouTube é justamente um quadro-chave a cada meio segundo) e os pedaços são emendados na ordem.
5. **Coisas rodando junto.** A fila de proxy continuava trabalhando durante o render; os decodificadores da prévia ficavam abertos.
   Agora o render fica sozinho: proxy espera, prévias e miniaturas param, decodificadores da prévia fecham, a tela não apaga.

O relatório 🩺 passou a trazer, a cada render: segundos em cada etapa (som, esperando quadro, desenhando, fila do codificador, fechando),
quantos quadros o motor decodificou, pulou e entregou, quantas vezes recomeçou e qual codificador de som foi usado. Sem isso o conserto
seria no escuro (regra 287).

## 3. AVCHD lido no lugar (como o Adobe)

- A câmera grava MPEG-TS de 192 bytes por pacote e parte o take a cada ~2 GB; os pedaços são o mesmo fluxo de bytes cortado.
- O Premiere acha o ponto de qualquer tempo pelo índice do cartão (CLIPINF). Quem escolhe só os `.MTS` não entrega o índice ao navegador,
  então a Brightway acha o ponto SEM índice: chuta o lugar pelo tamanho (bytes por segundo), lê o relógio do vídeo que está lá e corrige o
  chute — 2 ou 3 leituras de 2 MB. Cada quadro-chave achado fica guardado, e o pulo seguinte para perto dali já é direto.
- Tocar: o `<video>` é alimentado por um MediaSource com o H.264 do próprio arquivo, reembalado na hora em pedaços de MP4 — só uns 10 s
  à frente da agulha, e o que ficou para trás é solto. O som PCM da câmera vai sem perda (FLAC sem compressão).
- Exportar: o som do trecho usado é lido direto do PCM (exato); a imagem, por enquanto, pelo `<video>` (mais lento que o motor).
- Conferido: quadro exato em cada pulo (comparado com o FFmpeg, inclusive nas emendas dos pedaços), no take real `00000.MTS` do cartão
  partido em três. O take de 3 h (16 pedaços, 33,9 GB) abriu no app do dono em ~20 s, sem cópia; pulo e play em tempo real conferidos até ~10 min (som não ouvido por mim; pulos mais fundos e exportar não testados).

## 4. O que ainda separa a Brightway dos editores de mesa (em ordem de ganho)

1. **Motor para AVCHD/MPEG-TS** (hoje só MP4/MOV): render e arraste do take de filmadora na velocidade dos outros.
2. **Tocar pelo motor** (fila de quadros à frente + som no WebAudio como relógio): play liso em 4K sem proxy, pulando quadro em vez de travar.
3. **Compor na placa** (WebGL/WebGPU em vez de canvas 2D): hoje desenhar custa pouco em corte seco, mas pesa com efeitos e várias camadas.
4. **Cache em disco** de miniaturas, forma de onda e som conformado (pasta de cache já existe para o proxy).
5. **Saída profissional pelo app BW (FFmpeg)**: HEVC, ProRes, 2 passadas, espaço de cor declarado.
6. **Render da prévia** (trechos pesados pré-renderizados em segundo plano, com a barra vermelha/verde).
