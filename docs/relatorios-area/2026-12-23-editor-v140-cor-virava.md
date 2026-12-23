# Relatório de área — 2026-12-23 — BW Editor de vídeo — v140: take com cor virava de cabeça para baixo

**Pedido do dono:** "take criado pelo iPhone virando no Play da Time Line e desvirando. Só que após o render ele sai de cabeça para baixo. Faça uma análise e ache a solução"
**Commit:** o que traz este relatório · **Versões:** video-editor v140, bw-cor v3, bw-cor-nos v5, bw-chroma v2, ve-diag v18, sw v523

## Causa
- O 🩺 da v139 (Android) diz "IMG_3694.MOV posição conferida, em pé (original)": o quadro saía certo do motor e virava depois.
- O motor entrega o quadro como `ImageBitmap`. Em `texImage2D`, o WebGL ignora o `UNPACK_FLIP_Y` nesse tipo de fonte, então Cor, Cor avançada e Chroma key devolviam a imagem virada na vertical.
  No celular, tocando, o quadro vem do `<video>` e sai certo: por isso virava parado, desvirava no play e saía virado no arquivo.
- Repetido aqui na v139 com as três ferramentas; sem cor, saía certo. No PC virava também tocando. Não depende de iPhone, codec ou formato.
- O 🩺 do dono não registrava a cor do take. Que o IMG_3694 tem ajuste de cor é **dedução** pelo sintoma e pelos prints (painel de cor aberto).
- A v139 mexeu na conferência do motor, que não era a causa. As mudanças dela ficam: não atrapalham e foram o registro que mostrou onde procurar.

## O que mudou
- `assets/bw-cor.js`, `bw-cor-nos.js`, `bw-chroma.js` — quadro `ImageBitmap` passa por um canvas antes de ir para o WebGL (`semBitmap`).
- `assets/ve-diag.js` — a linha de cada take no 🩺 diz se ele tem cor, cor avançada, chroma key ou máscara.
- `video.html` — versões. `docs/testes/teste_video_cor_virada.py` novo.

## Testes
- `teste_video_cor_virada` ✅ (PC e Android imitado × sem cor, cor, cor avançada, chroma × parado, tocando e arquivo). Na v139 os 6 casos com ferramenta ligada viram.
- `teste_video`, `_render`, `_corkf`, `_mascara_export`, `_virado_iphone`, `_diag`, `teste_cor_nos`, `teste_cor_nos2` ✅; vigia ✅.
- `teste_cor` (predefinição salva) e `teste_chroma` (miniaturas da nuvem contam como saída de rede) falham igual sem esta mudança: já falhavam antes.

## O que NÃO foi provado
- O projeto real no Android do dono; iPhone real.

## Riscos / pontos para a plataforma olhar
- Uma cópia a mais por quadro nos takes com cor vindos do motor (na placa); peso em 4K no celular não medido.
- Vídeos já exportados com cor em versões anteriores podem ter saído virados: é só exportar de novo.

## Regras novas no PENTE FINO
- 440 — WebGL × ImageBitmap.

---
CONFERIDO PELA PLATAFORMA: ok (23/12). Causa confirmada no código (o WebGL ignora o UNPACK_FLIP_Y quando a fonte é ImageBitmap); só arquivos do editor mudaram; vigia, teste_video_cor_virada, _virado_iphone e _render ✅. Falta: Android real do dono, com o projeto real, e o peso em 4K no celular.
PROVADO NO ANDROID DO DONO (23/12, 01:58, "Problema resolvido"): o 🩺 mostrou o IMG_3694.MOV com cor; 4K, 957 quadros em 40,5 s (desenho 1,8 s; o resto é quase todo o codificador do aparelho). iPhone real continua sem prova.
