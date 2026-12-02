# Estudo — render do Premiere e takes AVCHD partidos (02/12/2026)

Pedido do dono: entender motor, modos de render, formatos e codecs (H.264, Rec. 709…) e descobrir como o Adobe junta os takes da
filmadora Sony que vêm em pedaços. Nada dos programas foi copiado — só o jeito de trabalhar. Premiere 2026 olhado no PC do dono
(projeto Untitled, sem exportar nada). O Filmora não abriu pela automação nesta sessão; os dados dele são os de 01/12.

## 1. O cartão AVCHD (medido no cartão do dono)

`PRIVATE/AVCHD/BDMV/` — `STREAM/00000…00016.MTS`, `PLAYLIST/00000.MPL`, `CLIPINF/NNNNN.CPI`, `INDEX.BDM`, `MOVIEOBJ.BDM`.

- Cada `.MTS` é MPEG-TS de pacotes de 192 bytes (4 de carimbo + 188). Vídeo H.264 High 4.0, 1920×1080, 29,97 q/s, ~24 Mbps,
  marcado como entrelaçado mas com imagem progressiva (30p dentro de 60i — o idet do ffmpeg deu 303 de 304 quadros progressivos; o
  Premiere também trata como Progressive). Som **PCM** 48 kHz 16 bits estéreo (1536 kbps). Há uma 3ª faixa (PGS) com data e hora.
- A câmera parte o take a cada ~2,12 GB. A `00000.MPL` lista 17 itens; cada um traz a **condição de ligação**:
  `1` = take novo, `5` = ligação limpa, `6` = **continuação do mesmo take**. No cartão: item 0 (00000, 14,5 s) é um take; itens 1–16
  (00001…00016) são UM take: o relógio de saída de um é o de entrada do seguinte (ex.: 31938361 → 31938361).
  Soma: 10 905,9 s = **3 h 01 min 45,9 s**. O Premiere, ao importar só o `00001.MTS`, mostrou 03:01:45;26 — o mesmo número.
- Ou seja: os pedaços são o mesmo fluxo de bytes cortado no limite de um pacote. Juntar = ler um atrás do outro.
- Os `.CPI` trazem o mapa de pontos de entrada (relógio → pacote), que serve para pular no tempo sem varrer o arquivo.

## 2. O que a Brightway faz agora (assets/bw-avchd.js)

- **Acha os pedaços**: pela playlist quando ela vem junto; sem ela (a pessoa escolheu só os .MTS), pelo relógio do vídeo — o 1º quadro
  de um arquivo vem logo depois do último do anterior.
- **Junta sem recodificar o vídeo**: tira o H.264 do MPEG-TS e grava num MP4 só. Prova: os 435 quadros do take real `00000.MTS`
  saíram idênticos (md5 quadro a quadro) e o som com o mesmo volume (−23,9 dB).
- Som PCM → AAC (Opus onde o aparelho não grava AAC). Som Dolby AC-3 (outras filmadoras): o take entra sem som e o aviso diz o motivo.
- Take pequeno entra sozinho; take grande vira botão **📼 … JUNTAR EM UM TAKE** na biblioteca: a pessoa escolhe onde salvar o MP4
  (precisa do mesmo espaço do original; o take de 3 h tem 33,9 GB) e ele entra por referência.
- Diferença para o Premiere: ele lê os pedaços no lugar, sem criar arquivo novo. Aqui ainda é criada uma cópia MP4. Ler direto, sem
  cópia, depende de o motor ler MPEG-TS (usar o mapa dos .CPI) e de tocar pelo motor (etapa B).
- NÃO testado: o take de 3 h inteiro no PC do dono (aqui só o `00000.MTS` real e pedaços de teste).

## 3. Exportação do Premiere (aba Export, formato H.264, preset Match Source – Adaptive High Bitrate)

- **Formatos**: AAC Audio, AIFF, Animated GIF, Apple ProRes MXF OP1a, AS-10, AS-11, AVI, AVI (Uncompressed), BMP, DNxHR/DNxHD MXF OP1a,
  DPX, GIF, H.264, H.264 Blu-ray, HEVC (H.265), JPEG, JPEG 2000 MXF OP1a, MPEG2 Blu-ray, MPEG2-DVD, MPEG4, MXF OP1a, OpenEXR, P2 Movie,
  PNG, QuickTime, Targa, TIFF, Waveform Audio, Windows Media, Wraptor DCP (e mais um ou dois entre JPEG 2000 e MPEG2 que não li).
- **Vídeo básico**: Frame Size, Frame Rate, Field Order (Progressive / campos), Aspect; cada um com "igual à origem".
  **Render at Maximum Depth** e **Use Maximum Render Quality** (mais lento, melhor ao mudar de tamanho).
- **Codificação**: Performance = **Hardware Encoding** (Nvidia) ou Software; Profile (Main/High…), Level (4.1…);
  **Export Color Space = Rec. 709**; branco de gráficos em HDR (203 nits); metadados HDR10 só para saída HDR.
- **Taxa**: CBR, **VBR 1 passada**, VBR 2 passadas (2 passadas só em software); Target Bitrate; distância de quadros-chave (72).
- **Som**: AAC 320 kbps 48 kHz estéreo. Mais: Multiplexer, Captions, Effects (LUT, sobreposições, limitador), Metadata, Content
  Credentials. Destinos: arquivo, redes (YouTube, TikTok…), FTP; fila no Media Encoder.
- Resumo que ele mostra antes de exportar: origem × saída (codec, tamanho, q/s, campos, cor, encoder, taxa, tamanho estimado).

## 4. Onde a Brightway está e o que falta

| Item | Premiere | Brightway hoje |
|---|---|---|
| H.264 pela placa | sim (Nvidia) | sim (WebCodecs, placa primeiro) |
| HEVC, ProRes, DNxHR, MXF | sim | não (o navegador não grava) — só pelo app BW com FFmpeg |
| Perfil / nível à escolha | sim | automático pelo tamanho |
| CBR / VBR 1 e 2 passadas | sim | uma taxa-alvo |
| Cor da saída declarada (Rec. 709) | sim | **não declara** — conferir que matriz o navegador usa antes de etiquetar |
| Entrelaçado na saída | sim | não (sempre progressivo) |
| Só áudio, sequência de imagens | sim | sim (WAV, M4A, Opus; JPG/PNG) |
| Resumo origem × saída | sim | parcial (janela de exportar) |
| AVCHD partido | lê no lugar | junta num MP4 (este trabalho) |

Próximos passos sugeridos, em ordem: (1) testar o take de 3 h no PC; (2) declarar Rec. 709 na saída depois de medir a cor;
(3) exportação "profissional" (HEVC/ProRes/DNxHR, 2 passadas) pelo FFmpeg do app BW; (4) ler AVCHD no lugar, sem cópia.
