# Editor de vídeo — MÁSCARA nova (22/12/2026)

Feito pela sessão da **PLATAFORMA**, por liberação do dono só para esta tarefa ("faça você a parte de bug e construção da máscara e depois um relatório").

## O que o dono pediu
"A ferramenta de máscara está muito incompleta e bugada. Copie o sistema do CapCut e suas opções e funcionalidades. Pesquise também outros modelos
de código livre." Estudo: `docs/ESTUDO-MASCARA-VIDEO-2026-12-22.md` (CapCut, Kdenlive, Shotcut, Final Cut).

## O que mudou
| Antes | Agora |
|---|---|
| Toque curto no modo desenhar APAGAVA a máscara | toque curto não faz nada; só ✕ TIRAR apaga |
| Desenhar de canto a canto; para mudar, desenhar de novo | a forma NASCE PRONTA no meio; arrastar move, 8 bolinhas esticam largura e altura soltas, alça de giro gira (trava de 45 em 45°); dois dedos esticam e giram |
| Meia tela exigia desenhar | 4 atalhos MEIA TELA (em cima, embaixo, esquerda, direita), com borda suave = passagem gradual |
| 3 formas | 9: retângulo (com cantos), círculo, faixa, linha, coração, estrela, triângulo, losango, mão livre |
| Borda suave por reduzir/ampliar (quase nada no padrão, blocos no máximo) | desfoque de verdade, com margem para não vazar na beirada; aparelho sem desfoque de tela cai no método antigo, mais forte |
| Sem animação | ◆ em borda, cantos, giro, largura, altura e posição (pontos `m:<ajuste>` em `c.kf`); arrastar na prévia com pontos grava ponto na agulha |
| 3 modos | + DESFOCAR A ÁREA (rosto, placa, tela); padrão novo = "mostrar só a área" |
| Máscara sumia da prévia enquanto se desenhava | aparece ao vivo, com contorno tracejado e botão ✓ MÁSCARA PRONTA |
| Refazia a máscara a cada quadro | guardada enquanto nada muda (máx. 480 px) |

Projeto antigo (`pts` em fração do take) é convertido para o formato novo ao ser desenhado; modo antigo ("frente") continua valendo.

## Arquivos
- `assets/video-editor.js` — núcleo (`selConv`, `selTem`, `caminhoSel`, `selMascara`, `compSel`, `selGeo`, `selDesenharAlcas`), gestos na prévia, painel MÁSCARA, pontos `m:` em `comKf`/`kfBase`/`kfNome`, `__video.masc()` para teste.
- `assets/ve-app.js` — nome da folha: "MÁSCARA".
- `docs/testes/teste_video_selecao.py` (reescrito) e `docs/testes/teste_video_mascara_export.py` (novo).

## Testes (22/12)
- `teste_video_selecao` — PC 1280 e celular 390 com toque real: 0 falhas (projeto antigo, nascer pronta, toque curto, mover, esticar, girar, pinça,
  borda suave no pixel com e sem desfoque de tela, 9 formas, 4 modos, inverter, ◆ andando, ✓ pronta, mão livre).
- `teste_video_mascara_export` — ARQUIVO exportado (ffmpeg): máscara com ◆ começa à esquerda e termina à direita: 0 falhas.
- Sem regressão: `teste_video`, `_app`, `_keyframes`, `_movimento`, `_corkf`, `_controle_ajustes`, `_giro`, `_auditoria`, `_recorte`; vigia ok.
- `teste_video_rastreio` já falhava ANTES desta mudança (falta o arquivo `/tmp/teste_rastreio/move.webm` que o teste não cria) — não é desta entrega.

## O que NÃO foi provado
- Aparelho de verdade (iPhone/Android): só simulado. No iPhone a borda suave usa o caminho "sem desfoque de tela" se o Safari não tiver `ctx.filter`.
- DESFOCAR A ÁREA: conferido que não quebra o take; o borrão em si não foi medido (o vídeo de teste é de uma cor só).
- Giro com dois dedos: a pinça foi testada no tamanho; o giro por dois dedos não tem teste próprio.
- controle.html (controle remoto): abre o grupo Máscara, mas os gestos da prévia são do aparelho que edita.

## Riscos
- `video-editor.js` é do projeto BW Editor de Vídeo: a sessão do Editor deve dar `git pull` antes de continuar (mudança em ~12 trechos).
- Take girado + espelhado: a alça de giro usa uma conta simplificada; mover e esticar usam a matriz completa.

## Ficou para depois
Seguir objeto com a máscara (usar `c.rastro`), caneta com pontos editáveis, efeito de cor só na área, mais de uma máscara por take.

Estudo de usabilidade dos concorrentes (como e por quê de cada função): `docs/ESTUDO-MASCARA-USABILIDADE-2026-12-22.md`.
