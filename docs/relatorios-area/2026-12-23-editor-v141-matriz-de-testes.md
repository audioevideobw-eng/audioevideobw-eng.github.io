# Relatório de área — 2026-12-23 — BW Editor de Vídeo — matriz de testes, relatório geral e v141

**Pedido do dono:** "faça um relatório com tudo que já fizemos de acertos e correções, soluções para bugs e etc. Deixe registrado e crie uma regra de testes com aplicações de efeitos, cor e etc nos takes e áudio para tentar identificar anomalias deste tipo"
**Commit:** o que traz este arquivo · **Versões:** video-editor v141, sw v529

## O que mudou
- `docs/RELATORIO-EDITOR-VIDEO-2026-12-23.md` (novo): relatório geral, de 18/11 a 23/12.
- `docs/testes/teste_video_matriz.py` (novo): cada ferramenta num take sem simetria, comparada tocando × parada × arquivo; som do play × arquivo.
- `docs/regras/PENTE-FINO.md`: regra 442.
- `assets/video-editor.js` (v141): defeito achado pela matriz. No PC, parado no meio de uma transição, o take que sai ficava preto, e no play ele não se mexia. O arquivo saía certo. `quadroSaida()` pega o último quadro dele no motor e guarda (até 4 takes).

## Testes
- Matriz inteira com a v141: 24 partes (PC e Android imitado), 888 conferências, 0 falhas. Partes com alarme falso foram repetidas depois do ajuste da régua; o `--rapido` final (cerca de 2 min) também passou inteiro.
- Matriz `--rapido` no código de antes da v140: acusou o take de cabeça para baixo (5 de 11) e a transição com o take preto (3 de 11).
- transicao_previa, motor, render, render_android, emendas, cor_virada, mplay, app, play: 0 falhas. `teste_video.py` e vigia: no fechamento.
- Depois de juntar com a main nova: `teste_video.py` e vigia ok. O `--rapido`, rodado junto com outro teste, acusou 1 caso (transição girar, no meio, tocando); sozinho passou 3 vezes seguidas. É atraso da tela do computador de teste; anotado no próprio teste.

## O que NÃO foi provado
- PC, Android e iPhone de verdade; vídeo HEVC; computador com placa de vídeo.
- Fora da matriz: foto como take, som com velocidade alterada, tela dividida, transição entre camadas ("tl:"), recorte por IA, textos e motions.

## Riscos / pontos para a plataforma olhar
- `quadroSaida()` guarda até 4 quadros em tamanho de prévia (memória pequena). Só age quando o player do take é só de som, que é o caso do PC.
- Observado e não mexido: preto e branco com máscara deixa cerca de 1 ponto de cor na beirada.

## Regras novas no PENTE FINO
- 442 — matriz de ferramentas × takes × áudio.

---
CONFERIDO PELA PLATAFORMA:
