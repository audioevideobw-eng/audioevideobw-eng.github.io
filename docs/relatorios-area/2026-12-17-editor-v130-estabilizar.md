# Relatório de área — 2026-12-17 — BW Editor de vídeo — estabilizar (v130)

**Pedido do dono:** "faça os recursos novos na melhor ordem possível" e, ao ver o estabilizar pronto, "sim" para publicar como v130.
**Commit:** "Claude · EDITOR: v130 — estabilizar" na main · **Versões:** video-editor v130, ve-app v34, sw v497

## O que mudou
- assets/video-editor.js
  - `tremido()`: lê o trecho a 30 quadros/s em 160 px e acha o deslocamento da imagem entre quadros (busca ±12 px no miolo, 76% da área), acumulando o caminho da câmera.
  - `estabilizar("leve"|"media"|"forte"|"tirar")`: suaviza o caminho (±0,5 / 1 / 1,6 s), compensa a diferença com zoom 1,05 / 1,10 / 1,16 (correção presa à folga do zoom = borda nunca aparece) e refaz o take pela base `refazer()` (ganhou `o.desenhar`). Som copiado igual. `c.estab = {mid, corte, forca}`; tirar volta ao original. Até 60 s. Ordem: estabilizar antes de reverso/curva (avisos nos dois sentidos).
  - Painel: grupo "ESTABILIZAR" (Leve, Média, Forte, Sem estabilizar). Exposto em `__video.estabilizar`.
- assets/ve-app.js — faixa do take de vídeo: item "Estabilizar" (ícone novo); título "ESTABILIZAR".
- docs/testes/teste_video_estabilizar.py — teste novo (PC e Android).

## Testes
- teste_video_estabilizar — 0 falhas (vídeo que chacoalha ±12 px: tremido entre quadros medido por correlação de fase 2,40 → 0,76 px no PC e 0,72 no Android, −68%/−70%; beiradas sem preto; mesma duração; Sem estabilizar volta).
- teste_video, teste_video_reverso, teste_video_curva, teste_video_reenquadrar, teste_video_auditoria, teste_video_app, teste_video_rapido, teste_video_opcoes — 0 falhas. Vigia ✅ (82 páginas).

## O que NÃO foi provado
- Vídeo real feito na mão (só o simulado). Giro da câmera e "rolling shutter" não são corrigidos.
- Cena com muita coisa se mexendo pode confundir a medida (o miolo da imagem é que manda).
- Tempo num celular fraco com take de 60 s (1.800 quadros medidos + regravação).

## Riscos / pontos para a plataforma olhar
- `refazer()` ganhou um parâmetro opcional (`desenhar`); reverso e curva continuam 0 falhas.
- sw.js: só a linha CACHE.

## Regras novas no PENTE FINO
- nenhuma

---
CONFERIDO PELA PLATAFORMA:
