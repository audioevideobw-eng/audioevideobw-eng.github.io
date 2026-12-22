# Relatório de área — 2026-12-22 — BW Editor de vídeo — v139: take do iPhone virado no render

**Pedido do dono:** "O aviso de exportar em 1080, tire e deixe o usuário escolher do modo anterior. O render saiu, porém o arquivo que fiz no iPhone saiu invertido, observe se não é o codec."
**Commit:** o que traz este relatório · **Versões:** video-editor v139, sw v518

## O que foi medido (🩺 de 22/12, app Android, v138, render 2160×3840)
- `IMG_3694.MOV` (2160×3840, 7,9 s) entrou no render pela cópia 1080×1920 feita pelo Android. No arquivo final saiu **virado na vertical** (de cabeça para baixo e espelhado), não girado 180°.
- `VID_20261208_152140.mp4` passou pelo mesmo caminho de cópia e saiu certo; os outros dois não usaram cópia e também saíram certos.
- O 🩺 não tinha nenhuma linha "saía virado": a conferência de posição não achou o defeito e não avisou.
- O codec sozinho não vira a imagem: o render leu uma cópia H.264. O que o arquivo do iPhone tem de diferente (HEVC, 4K) pode ter atrapalhado a conferência. Qual das falhas abaixo aconteceu no aparelho **não foi medido**.

## O que mudou
- `assets/video-editor.js` — conferência de posição (`melhorGiro`, `conferirGiro`): comparação sem depender do brilho; resposta "não sei" separada de "está certo"; no render, provas em sequência
  (original em 3 instantes → capa da importação → a própria cópia); quadro conferido pelo mesmo tipo de canvas do render; resultado refeito quando o arquivo do take muda; resultado sempre no 🩺.
- `assets/video-editor.js` — tirada a pergunta "exportar em Full HD" no celular. O tamanho escolhido é o que sai. Cofre e RELIGAR da v138 ficam.
- `docs/testes/teste_video_virado_iphone.py` novo; `teste_video_queda.py` ajustado (4K no celular sai em 4K, sem pergunta).

## Testes
- `teste_video_virado_iphone` ✅ (defeito imitado: cena escura, original preto, original sem quadro, virada só no canvas grande, aparelho certo). Na v138 os quatro casos com defeito saem virados.
- `teste_video`, `_giro`, `_virado`, `_queda`, `_motor`, `_render_android`, `_render_ios` ✅; vigia ✅.
- `teste_video_render_wa` ✅, rodado antes do último ajuste (que só encurta a conferência na prévia).
- `teste_video_iphone` não rodou até o fim: depende da pasta do app do PC, que não existe neste ambiente.

## O que NÃO foi provado
- O arquivo `IMG_3694.MOV` de verdade no Android do dono (os testes usam takes gerados, H.264 com giro de 90°, não HEVC/HDR).
- iPhone real. Peso do render em 4K no celular sem a pergunta.

## Riscos / pontos para a plataforma olhar
- Sem a pergunta, um render em 4K volta a poder derrubar o app por memória (foi o motivo dela na v138).
- A conferência do render pode levar até ~9 s a mais num take em que nenhuma prova dá certeza.

## Regras novas no PENTE FINO
- 434 — conferência não pode desistir calada.

---
CONFERIDO PELA PLATAFORMA:
