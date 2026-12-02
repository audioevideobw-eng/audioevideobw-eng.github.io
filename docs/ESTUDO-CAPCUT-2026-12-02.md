# Estudo do CapCut (PC, 9.8.0) — o que ele faz para rodar leve · 02/12/2026

Pedido do dono: "analise o CapCut e descubra padrões com o nosso e concorrentes ou o jeito diferente de rodar tudo; faça o nosso motor funcionar
pegando o que há de bom neles". Lido só o que está no PC dele, em modo leitura: a lista de arquivos do programa e os arquivos de configuração
(`User Data/Config/vesdk.ini`, `ve_ab_conf.ini`, `ve_hw_check.ini`, `gpuSupport.ini`, `globalSetting`). Nada do programa foi copiado — só o jeito de trabalhar.

## Como ele é montado
- Tela em Qt 6 (QML) desenhada por Direct3D 11; o motor de vídeo é outra peça (VECreator / videoeditor), com FFmpeg por dentro (avcodec 61),
  decodificadores próprios (ByteVC1, dav1d, HEIF) e ANGLE para os efeitos.
- Processos separados: `VEDetector.exe` (testa a placa e os codecs ANTES de abrir o editor e grava o resultado), `VEHelper.exe`, `ttdaemon.exe`.
  Se o teste de placa trava, o editor não cai junto.
- Teste de capacidade por placa e por codec, com o tamanho máximo de cada um (`ve_hw_check.ini`): no PC do dono, NVIDIA (cuvid/NVENC) e Intel (QSV)
  aprovadas, H.264 até 4096, HEVC e AV1 até 8192. Ele sabe de antemão o que cada placa decodifica — nunca descobre no meio do play.

## O que as chaves de configuração mostram (e o padrão que se repete no Filmora e no Premiere)
| Chave do CapCut | O que significa | No Filmora | No nosso editor |
|---|---|---|---|
| `video_readermanager2_strategy_para=90:90:200:0` | fila de quadros prontos à frente (90) | fila de 90 quadros | fila do motor por orçamento de memória; tocando pede 0,6 s à frente |
| `decoder_pool`, `enable_reuse_hw_decoder`, `veabtest_enable_decoder_pool_min_size=16` | decodificadores ficam abertos e são reaproveitados | idem | um decodificador por mídia, aberto antes de precisar (NOVO: aquecimento dos takes dos próximos 12 s) |
| `ve_enable_find_clip_preload_opt`, `ve_enable_concurrent_preload` | o próximo take é carregado antes da emenda | idem | 20 quadros do próximo take prontos 2 s antes (NOVO no play) |
| `MaxDropFrameCount=2`, `ve_enable_drop_frame_opt`, `ve_max_tolerance_render_cost_time=10` | atrasou? mostra o quadro mais perto e segue; nunca para o som | medidor de quadros perdidos | NOVO: tocando, vale o quadro mais perto (até 0,35 s) e o 🩺 conta os que faltaram |
| `veabtest_decode_av_sync`, `veabtest_decode_audio_sync` | o som é o relógio; a imagem acompanha | idem | NOVO: player só de som é o relógio; a imagem vem do motor |
| `enable_covered_clip_opt` | take totalmente coberto por outro não é decodificado | — | ainda não (próximo passo) |
| `proxy_hw_accels`, `ve_enable_proxy_gpu_opt` | proxy feito pela placa | proxy | proxy no aparelho pela placa (já tínhamos) |
| `prerenderEnable`, `prerenderCacheThreshold=10` | trecho pesado (muitos efeitos) é renderizado em segundo plano e guardado | render de prévia | ainda não |
| `ve_seek_precision_opt`, `enable_seek_timestamp_opt`, `veabtest_preciseFramePickOpt` | pulo exato pelo índice do arquivo | índice de quadros-chave | índice do MP4/MOV no Worker (já tínhamos) |
| `limit_image_size=3840`, `upload_image_async` | foto grande é reduzida e enviada à placa fora da linha principal | — | fotos reduzidas na importação (parcial) |
| `nv_dual_mode`, `open_parellel_export`, `enable_video_memory_encode` | exportar com dois codificadores, quadro sem sair da placa | — | dois codificadores no PC (já tínhamos); quadro vai inteiro para a página |

## O padrão comum (CapCut, Filmora, Premiere)
1. Quem decodifica NÃO é quem desenha a tela.
2. A tela só mostra quadros que já estão prontos numa fila.
3. O som manda no relógio; a imagem corre atrás e, se atrasar, pula quadro em vez de parar.
4. O próximo take está sempre aberto e aquecido antes da emenda.
5. O programa sabe antes o que a placa aguenta e escolhe o caminho (placa, processador, proxy).

## O que mudou no nosso motor por causa disso (versão 71)
- PLAY PELO MOTOR: tocando, a imagem de cada take vem do motor (decodificada fora da página, no tamanho da prévia) e o som vem de um player só de som
  do mesmo arquivo, que é o relógio. O `<video>` não decodifica mais a imagem junto. Fora: iPhone (só depois de relatório real), gravação em tempo real
  e mídia que o motor não abre — nesses casos vale o caminho de antes. `?mplay=0` desliga.
- Achados no teste e corrigidos: (a) tocando, o motor jogava fora o que decodificava além do pedido e recomeçava do quadro-chave a cada 0,3 s
  (24 recomeços em 10 s → 5; 760 quadros decodificados → 342); (b) a fila tirava os quadros À FRENTE do take que toca quando chegava o próximo take —
  agora sai primeiro o que ficou para trás da agulha e o que ninguém pede há mais de 4 s.
- Teste: `docs/testes/teste_video_mplay.py` (com som e sem faixa de som: 4 takes pelo motor, nenhum `<video>` aberto, 0 quadros faltando, cor certa em
  todas as amostras, agulha sem voltar; `?mplay=0` volta ao antigo).

## Ainda não feito
Take coberto não decodificar; render de prévia em segundo plano para trecho pesado; teste de capacidade da placa por codec antes de abrir (hoje é na
hora); 60p tocando a 30 q/s ainda converte os 60 quadros; iPhone e AVCHD continuam no caminho antigo.

## Medido no app BW do dono (02/12 15:56, versão 71, RTX 3050, 12 takes Sony 4K 60p com proxy)
Play de 20,1 s a 57,1 s (37 s, 3 emendas) com o 🩺 ligado: 4 takes pelo motor, 5.096 quadros desenhados, 0 sem quadro na hora, 0 telas paradas,
0 esperas longas, 0 agulha voltando, 0 erros; 1 espera de 108 ms no início do play (o som começando). Fila do motor 276 de 280 MB.
