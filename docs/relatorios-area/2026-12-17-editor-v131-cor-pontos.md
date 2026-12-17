# Relatório de área — 2026-12-17 — BW Editor de vídeo — v131 ◆ na cor

**Pedido do dono:** "faça os recursos novos, na melhor ordem possível" (17/12); "sim" para publicar o ◆ na cor como v131 (último item da auditoria × concorrentes).

## O que mudou
- Cada ajuste fino da cor (campos de `BWCor.CAMPOS`: exposição, temperatura, saturação etc.) aceita pontos (◆) ao longo do take, como o Movimento. Chave `kf["g:<campo>"]`; `comKf` monta uma cópia de `grade` com os valores interpolados no tempo, então prévia e exportação usam o mesmo caminho.
- PC: ◆ ao lado de cada barra da cor; a barra mostra o valor do momento da agulha (`corAgulha()` no desenhar); botão "✕ TIRAR OS PONTOS DE COR" (ação `kfCorLimpar`).
- Celular: o ◆ da barra Ajustar (`#vaRapK`) passa a valer para a cor.
- Dividir mantém os pontos de cor nos dois pedaços; "Tirar o movimento" não apaga os pontos de cor.

**Arquivos:** assets/video-editor.js, docs/testes/teste_video_corkf.py (novo), docs/testes/teste_video_rapido.py (agora espera o ◆ visível para a cor).

## Versões
video-editor.js v131 · sw.js CACHE v498

## Testes
- teste_video_corkf (novo): 0 falhas — PC: brilho de um take cinza vai 69 → 131 → 238 na prévia e no arquivo exportado (ffmpeg); dividir mantém [2,2] pontos; kfLimpar mantém a cor; tirar os pontos deixa a cor fixa. Android (emulado): ◆ pela barra Ajustar.
- teste_video, teste_video_rapido: 0 falhas. Vigia ✅ (82 páginas).
- Antes do fechamento também: teste_video_keyframes, _auditoria, _app, _opcoes, _padroes — 0 falhas.

## O que NÃO foi provado
- iPhone real e Android real (só emulação no Chromium).
- Projeto muito longo com muitos pontos de cor (desempenho).
- Rodas de cor / curvas (só os campos de ajuste fino ganharam ◆).

## Riscos
- Projetos antigos não têm chaves `g:` — nada muda para eles.
- Takes com Movimento e cor juntos: `kfLimpar` agora preserva as chaves de cor (de propósito).

## Regras novas
Nenhuma.

## Commit
(ver git log: "Claude · EDITOR: v131 — ◆ na cor")

CONFERIDO PELA PLATAFORMA:
