# Relatório de área — 2026-12-17 — BW Editor de vídeo — reenquadrar sozinho (v129)

**Pedido do dono:** "faça os recursos novos na melhor ordem possível" e, ao ver o reenquadrar pronto, "sim" para publicar como v129.
**Commit:** "Claude · EDITOR: v129 — reenquadrar sozinho" na main · **Versões:** video-editor v129, ve-app v33, sw v496

## O que mudou
- assets/video-editor.js
  - `reenquadrar("pessoa"|"movimento"|"tirar")`: calcula a folga do take no formato (`folgaReq`, mesma conta do desenharMidia); sem folga → avisa e não muda.
    PESSOA: `BWRastreio.analisar(m, {modo: "corpo", ponto: "cabeca", fps: 5})` (MediaPipe, no aparelho; exige ≥ 30% dos quadros com pessoa).
    MOVIMENTO: `caminhoMov()` lê o trecho a 6 quadros/s em 96 px, centro de massa da diferença entre quadros (sem download).
    Caminho suavizado (±0,5 s) → pontos de Movimento `c.kf.x` / `c.kf.y` a cada 0,5 s (curva "Constante"), presos à folga (nunca mostra borda).
    `c.reenq` guarda o Movimento e a posição de antes; TIRAR restaura. Até 3 min de take.
  - Painel: grupo "REENQUADRAR SOZINHO" (take de vídeo): 🙂 SEGUIR A PESSOA, ↔ SEGUIR O MOVIMENTO, ✕ TIRAR O REENQUADRE. Exposto em `__video.reenquadrar`.
- assets/ve-app.js — faixa do take de vídeo: item "Reenquadrar" (ícone novo) abre o mesmo grupo; título "REENQUADRAR SOZINHO".
- docs/testes/teste_video_reenquadrar.py — teste novo (PC e Android).

## Testes
- teste_video_reenquadrar — 0 falhas (16:9 com quadrado que atravessa, num 9:16: 9 pontos de Movimento de +108 a −101; quadrado no centro da prévia em 0,5/2/3,5 s e no ARQUIVO exportado em 0,5 e 3,5 s; TIRAR volta; take que já cabe não muda).
- teste_video, teste_video_keyframes, teste_video_auditoria, teste_video_app, teste_video_rapido, teste_video_opcoes, teste_video_batidas — 0 falhas. Vigia ✅ (82 páginas).

## O que NÃO foi provado
- SEGUIR A PESSOA: o modelo vem da internet (cdn.jsdelivr.net / storage.googleapis.com), que o ambiente de teste não alcança. O código usa o BWRastreio que já roda no "Seguir um ponto"; falha → aviso "Reenquadrar: …" e nada muda.
- Cenas com vários objetos se mexendo (o MOVIMENTO segue a média do que se mexe) e câmera tremida (tudo se mexe → tende ao centro).
- iPhone real.

## Riscos / pontos para a plataforma olhar
- Usa bw-rastreio.js só por chamada (sem alterar).
- sw.js: só a linha CACHE.

## Regras novas no PENTE FINO
- nenhuma

---
CONFERIDO PELA PLATAFORMA:
