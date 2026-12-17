# Relatório de área — 2026-12-17 — BW Editor de vídeo — batidas da música (v128)

**Pedido do dono:** "faça os recursos novos na melhor ordem possível" e, ao ver as batidas prontas, "sim" para publicar como v128.
**Commit:** "Claude · EDITOR: v128 — batidas da música" na main · **Versões:** video-editor v128, ve-app v32, sw v495

## O que mudou
- assets/video-editor.js
  - `acharBatidas()`: lê o som (BWProxy._lerSom), monta a curva de ataques (energia do grave + total, ~94 quadros/s), acha o andamento por autocorrelação (70–180 por minuto, preferência perto de 120), a fase e refina cada batida no pico mais próximo.
  - `batidas()`: liga/desliga; guarda `c.bat` (segundos DA FONTE) e `c.bpm` no take de áudio — as batidas andam junto com o take, cortes e velocidade (`batTL`).
  - Linha do tempo: pontinhos `.ve-bat` dentro da música.
  - Ímã: ao mover, esticar e encolher (borda esquerda e direita) um take, ele gruda na batida mais próxima a até 10 px (`grudaBat`; ignora as batidas do próprio take).
  - `encaixarBatidas(1|2|4)`: takes de vídeo/foto da camada principal (v1, sem trava) em sequência, cada um terminando a cada N batidas; o 1º fica onde está (sem tela preta no começo); centésimos arredondados juntos = sem fresta; take curto demais para o trecho mantém a própria duração.
  - Painel do áudio: grupo "BATIDAS DA MÚSICA" (marcar/tirar, contagem e andamento, "Trocar de take a cada 1/2/4 batidas", "ENCAIXAR OS TAKES NAS BATIDAS"). Exposto em `__video.batidas`, `encaixarBatidas`, `batTL`.
- assets/ve-app.js — faixa da música: item "Batidas" (ícone novo) abre o mesmo grupo; título da folha "BATIDAS DA MÚSICA".
- video.html — CSS do pontinho (cor `var(--m-dest2)`) + versões.
- docs/testes/teste_video_batidas.py — teste novo (PC e Android).

## Testes
- teste_video_batidas — 0 falhas (música sintética 120 bpm: achou 120, 24 batidas, erro máx 9 ms; pontinhos; ímã ao encolher o take (PC, mouse); encaixar a cada 2 sem buraco; arquivo exportado 12 s; tirar limpa).
- teste_video, teste_video_arrastar, teste_video_auditoria, teste_video_app, teste_video_rapido, teste_video_opcoes, teste_video_curva — 0 falhas. Vigia ✅ (82 páginas).

## O que NÃO foi provado
- Música de verdade (só a sintética). Músicas sem batida marcada (voz e violão, clássica) podem dar "não achei um ritmo firme" ou batidas fracas.
- Ímã no celular arrastando com o dedo (o código é o mesmo do mouse, mas o teste de arrastar foi no PC).
- iPhone real.

## Riscos / pontos para a plataforma olhar
- O ímã das batidas entra junto com as regras atuais de arrastar (encostar no vizinho continua igual; teste_video_arrastar 0 falhas).
- sw.js: só a linha CACHE.

## Regras novas no PENTE FINO
- nenhuma

---
CONFERIDO PELA PLATAFORMA:
