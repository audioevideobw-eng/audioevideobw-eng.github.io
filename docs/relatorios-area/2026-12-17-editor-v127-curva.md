# Relatório de área — 2026-12-17 — BW Editor de vídeo — curva de velocidade (v127)

**Pedido do dono:** "faça os recursos novos na melhor ordem possível" e, ao ver a curva pronta, "sim" para publicar como v127.
**Commit:** "Claude · EDITOR: v127 — curva de velocidade" na main · **Versões:** video-editor v127, sw v494

## O que mudou
- assets/video-editor.js
  - Nova base `refazer(c, o)`: lê o trecho do take quadro a quadro, regrava (VideoEncoder + BWReelsCelular._mp4) com um mapa saída→fonte e o som transformado. O reverso (`inverter`) passou a usar essa base (mesmo resultado; teste_video_reverso 0 falhas).
  - `CURVAS` (Herói, Montagem, Bala, Acelerar, Frear) e `curvaVel(id)`: a velocidade varia dentro do take (pontos posição→velocidade, mudança gradual). O take é refeito com a curva; o som é reamostrado junto (muda de tom, como fita). Guarda o original em `c.curva = {id, mid, corte, vel, dur}`; os takes seguintes andam junto (`andarDepois`, mesma regra do mudarVel da v125). "Sem curva" volta tudo. Até 60 s por take. Com curva, o reverso pede para tirar a curva antes.
  - Painel VELOCIDADE: linha "CURVA — a velocidade muda dentro do take" com os 5 botões + "Sem curva" (no celular abre pelo mesmo painel, faixa › Velocidade). Exposto em `__video.curvaVel` / `__video.CURVAS`.
- docs/testes/teste_video_curva.py — teste novo (PC e Android).
- video.html, sw.js — só versões (fechar.py).

## Testes
- teste_video_curva — 0 falhas (take vermelho/verde 4 s + 2º take: duração 2,87 s, 2º take anda junto sem buraco, prévia vermelho→verde no tempo certo, som 188 Hz / 2965 Hz, arquivo exportado red-lime-red-lime 6,88 s sem preto, Sem curva volta 4 s).
- teste_video, teste_video_reverso, teste_video_auditoria, teste_video_app, teste_video_rapido, teste_video_opcoes — 0 falhas. Vigia ✅ (82 páginas).

## O que NÃO foi provado
- iPhone/Safari (VideoEncoder pode faltar → aviso de erro, take fica como estava) e app do PC.
- Tempo de processamento num celular fraco com take de 60 s.
- Curva personalizada (arrastar pontos) não existe ainda: só as 5 prontas.

## Riscos / pontos para a plataforma olhar
- Usa reels-celular.js e bw-proxy.js só por leitura (sem alterar).
- sw.js: só a linha CACHE.

## Regras novas no PENTE FINO
- nenhuma

---
CONFERIDO PELA PLATAFORMA:
