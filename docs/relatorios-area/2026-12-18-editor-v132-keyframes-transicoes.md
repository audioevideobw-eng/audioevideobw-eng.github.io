# Relatório de área — 2026-12-18 — BW Editor de vídeo — Keyframes separados e transição só com prévia

**Pedido do dono:** "Na transição há duas formas de abrir, uma com o preview e uma simples só com o nome: retire a forma simples e deixe a com preview exclusiva. Os pontos de keyframes estão dentro do pacote de movimento: faça uma ferramenta para keyframe separada e uma de movimento, só separe para ficar organizado."
**Commit:** (ver o commit deste relatório) · **Versões:** video-editor v132, ve-app v35, sw v500

## O que mudou
- `assets/video-editor.js`
  - Painel **TRANSIÇÃO DE ENTRADA** do take: a fila de botões só com nomes virou grade de cartões com a prévia viva (o mesmo desenho da biblioteca, `vv("tr:…")`), com "Corte seco" no começo e a barra de duração EM CIMA da grade (para não precisar rolar depois de escolher).
  - Menu do take (botão direito / ⋯ Mais): "Transição de entrada" não abre mais a sublista de nomes; vira "Transição de entrada (ver as prévias)" e abre o painel.
  - Menu da emenda com transição: "Trocar por outra" abre o painel com prévias (`transPrevia`); o item "Abrir os ajustes da transição" saiu (era o mesmo painel — uma ação num lugar só). Emenda sem transição também cai no painel, nunca na lista de nomes.
  - **➚ MOVIMENTO** (`movHtml`, grupo `mov`): os prontos de ENTRADA, DURANTE e SAÍDA + durações + novo "✕ TIRAR O MOVIMENTO PRONTO" (tira só os pontos do pronto; os livres ficam).
  - **◆ KEYFRAMES** (`kfHtml`, grupo `kf`): velocidade, pontos ◆ por ajuste, ◀ PONTO / PONTO EM TUDO / PONTO ▶ e "✕ TIRAR TODOS OS PONTOS" (o antigo "Tirar o movimento").
  - Os dados são os mesmos (`c.kfm` e `c.kf`): projeto antigo abre igual.
- `video.html` — CSS `.ve-trg` / `.ve-trc` (grade de cartões e cartão escolhido, cor por `--m-dest2`).
- `assets/ve-app.js` — faixa do celular: "Movimento" e "Keyframes" separados (vídeo, foto e texto); títulos das folhas; ícone novo `mov`.
- `controle.html` — controle pelo celular com Movimento e Keyframes separados (ícone `mov`).
- Testes: `teste_video_transicao_previa.py` (novo); `teste_video_movimento.py` e `teste_video_keyframes.py` ajustados às duas abas.

## Testes
- teste_video_transicao_previa — 0 falhas (PC 1280: 34 cartões com prévia desenhada, lista de nomes ausente, tocar aplica e marca, menu do take com "ver as prévias"; celular 390: faixa com Movimento/Keyframes/Transição, folha só com cartões, cartão de 117 px, sem estouro).
- teste_video_movimento — 0 falhas (inclui: prontos só em MOVIMENTO, pontos e velocidade só em KEYFRAMES).
- teste_video_keyframes — 0 falhas. teste_video — 0 falhas. Vigia ✅ (82 páginas).

## O que NÃO foi provado
- Nada testado em aparelho real (Android/iPhone/app do PC) — só Chromium de teste.
- Desempenho dos 34 cartões vivos dentro da folha no Android fraco (as prévias param no play e quando saem da tela, como na biblioteca).

## Riscos / pontos para a plataforma olhar
- Mexi no `CACHE` do sw.js (v500) pelo fechar.py. Nenhum arquivo comum foi tocado.
- Outra tarefa do editor (fechamento no render / backup) mexe nos mesmos arquivos ao mesmo tempo.

## Regras novas no PENTE FINO
- nenhuma

---
CONFERIDO PELA PLATAFORMA:
