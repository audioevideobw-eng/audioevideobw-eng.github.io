# Relatório de área — 2026-12-22 — BW Editor de vídeo — Rosto e Mão na máscara, e o teste de rastreio

**Pedido do dono:** arrumar o teste antigo de rastreio e conferir a máscara nova no ar, em PC e celular ("sim").
**Commit:** o que traz este relatório · **Versões:** video-editor v136, bw-rastreio v3, sw v510

## O que a conferência achou
| Item | No ar (v135) | Depois do conserto |
|---|---|---|
| O que está dentro da máscara | funciona em 1280 e 390 px (roteiro completo do teste, 0 falhas) | igual |
| Mão | **nunca era achada** ("Não achei a mão neste take") — também no fogo/elemento que segue a mão | acha em 100% dos quadros; erro de tamanho até 8% |
| Rosto, duas pessoas na cena | seguia **a outra pessoa**, ou trocava no meio do take | segue a pessoa em que a máscara foi posta |
| Rosto, ombros cobertos | a máscara encolhia até 20–28% do tamanho | pior caso 64% |

## O que mudou
- `assets/bw-rastreio.js` — Mão: não filtra mais por `visibility` (o modelo de mão devolve 0 em tudo). Máscara: procura até 4 pessoas/mãos, começa na
  agulha pela mais perto da máscara e segue a mesma para a frente e para trás; se ela some, avisa que perdeu em vez de pular para outra. Tamanho do rosto
  medido por orelhas e olhos-boca (antes, ombros); distâncias corrigidas pela proporção do vídeo.
- `assets/video-editor.js` — a máscara informa onde está ao rastrear Rosto e Mão (uma linha).
- `docs/testes/teste_video_rastreio.py` — o defeito era do TESTE: depois de pôr um take a agulha vai para o fim dele (de propósito), e o fogo nascia depois
  do vídeo. O teste agora volta a agulha ao começo.
- `docs/testes/teste_video_mascara_rosto_mao.py` (novo) — detector falso no formato real, com duas pessoas. No código antigo dá 13 falhas; no novo, 0.

## Testes
- Com a IA de verdade (MediaPipe 0.10.14, modelos oficiais), 1280 e 390 px: rostos em 2 vídeos reais da coleção de testes do OpenCV (com posição
  conferida quadro a quadro), os dois lado a lado (duas pessoas), e uma foto real de mãos animada (anda, gira e cresce).
- Automáticos, 0 falhas: teste_video_rastreio, _mascara_rastreio, _mascara_rosto_mao, _mascara_export, _selecao, _reenquadrar. Vigia ✅ e teste_video, 0 falhas.

## O que NÃO foi provado
- iPhone e Android de verdade; vídeo real de evento.
- Mão em vídeo filmado de verdade (foi foto real animada); dedos apontando para a câmera.
- O conserto no ar: conferir depois de publicar.

## Riscos / pontos para a plataforma olhar
- Rosto e Mão na máscara ficaram mais demorados no PC de teste: rosto de cerca de 1,1 para até 2 s por segundo de take (procura várias pessoas).
- Duas pessoas que se cruzam bem coladas ainda podem confundir. Rosto que some e volta longe de onde sumiu fica como perdido: usar ↻ RASTREAR DE NOVO DAQUI.
- O centro do Rosto é o nariz (fica cerca de 20% da largura do rosto fora do centro da cabeça); arrastar a máscara corrige.
- Projeto já rastreado guarda o caminho antigo: rastrear de novo para ganhar o conserto.
- Reenquadrar sozinho usa o mesmo detector de corpo, sem mudança na escolha da pessoa.

## Regras novas no PENTE FINO
- 428 — Rosto e Mão no rastreio.

---
CONFERIDO PELA PLATAFORMA:
