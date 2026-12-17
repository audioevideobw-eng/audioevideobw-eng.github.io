# Relatório de área — 2026-12-17 — BW Editor de vídeo — reverso (v126)

**Pedido do dono:** "faça os recursos novos na melhor ordem possível" e, ao ver o reverso pronto, "sim" para publicar como v126.
**Commit:** (ver abaixo) · **Versões:** video-editor v126, ve-app v31, sw v493

## O que mudou
- assets/video-editor.js — nova função `inverter()`: gera uma cópia do take tocando de trás para frente (quadro a quadro pelo `<video>` + VideoEncoder, até 1080 no lado menor, 30 qps, som invertido pelo BWProxy._lerSom/_somAac, montado pelo BWReelsCelular._mp4). O take passa a apontar para a mídia invertida e guarda a original em `c.inv = {mid, corte}`; tocar de novo tira o reverso e volta ao original. Limite de 60 s por take. Progresso pelo BWAviso ("⏳ Fazendo o reverso: N%"). Botão "⇄ TOCAR AO CONTRÁRIO / ⇄ TIRAR O REVERSO" no painel VELOCIDADE (PC) e item "Tocar ao contrário (reverso)" no menu do take. Exposto em `__video.inverter`.
- assets/ve-app.js — item "Reverso"/"Tirar o reverso" na faixa do take de vídeo no celular (depois de Velocidade), ícone novo.
- docs/testes/teste_video_reverso.py — teste novo (vídeo vermelho→verde com 300 Hz→1200 Hz): confere prévia, frequência do som, arquivo exportado e a volta ao original.
- video.html, sw.js — só versões (fechar.py).

## Testes
- teste_video_reverso — 0 falhas; teste_video — 0 falhas; teste_video_auditoria — 0 falhas; vigia ✅ (82 páginas).

## O que NÃO foi provado
- Não testado em iPhone/Android reais nem no app do PC (só Chromium; VideoEncoder no Safari pode faltar — aí aparece o aviso de erro e o take fica como estava).
- Tempo de processamento em takes longos (60 s) num celular fraco.

## Riscos / pontos para a plataforma olhar
- Usa funções de reels-celular.js e bw-proxy.js só por leitura (não alterei reels-celular.js).
- sw.js: só a linha CACHE.

## Regras novas no PENTE FINO
- nenhuma

---
CONFERIDO PELA PLATAFORMA:
