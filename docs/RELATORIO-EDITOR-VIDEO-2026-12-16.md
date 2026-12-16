# Relatório — Editor de vídeo, 15 e 16/12/2026

Versões publicadas: **120** (15/12 23:55), **121** (16/12 09:30*) e **122** (16/12 01:00).
(*hora do diário; as três saíram na mesma madrugada.)
Origem: teste do dono no app Android (.apk), com o 🩺 ligado, e os pedidos dele em seguida.

## 1. O que o dono relatou
- "Tive muitos problemas" editando no app Android; pediu para olhar se era falta de otimização.
- Pediu um diagnóstico melhor e um comparativo técnico com editores de código aberto, "sem apostas".
- "Faça idêntico" ao jeito do FilmCraft/ArtCraft no play.
- Áudio selecionado sem ajustes; faltavam os ajustes mais comuns na faixa de baixo; sem keyframe de áudio e opacidade.
- Novo projeto ia direto ao editor, sem nome; "Meus projetos" ficava vazio.

## 2. O que o relatório 🩺 mostrou (v119, 33 min, projeto de 14 s com 17 takes em 3 camadas)
| Medida | Valor |
|---|---|
| Players de vídeo abertos | até 26 (média 10) |
| Erros de decodificação | 53 (45 do "player de apoio") |
| Procuras lentas (~1,1 s) | 83 (65 na cópia leve 720p) |
| Emendas no play | certas (relógio esperou 0–1 ms) |

Causa: players demais para os poucos decodificadores do celular. Não era a emenda.

## 3. O que foi feito

### v120 — teto de players no celular
- Teto único de 5 players de vídeo esperando, janela mais curta.
- Sem "player de apoio" no celular; "parado em qualidade total" não abre mais os originais 4K.
- PC sem mudança.

### Diagnóstico (ve-diag v13/v14)
- PLACAR no alto do relatório: players (máximo, média, de vídeo), erros por origem, mediana e 95% do tempo de achar quadro por tipo de player, tela parada **em uso × app ocioso**, tarefas longas, memória e uma leitura automática.
- Reconhece o app .apk. Linha nova "Som como relógio".

### Estudo dos editores abertos
- Lidos OpenCut classic, WebAV, Omniclip, Mediabunny e a documentação do Media3.
- Em `docs/ESTUDO-EDITORES-ABERTOS-2026-12-15.md`, com o plano em etapas B–E.
- Padrão comum de quem roda bem: 1 decodificador por arquivo (ou por camada), som agendado no WebAudio separado do vídeo, pedido de pulo velho descartado, fila curta.

### v121 — som como relógio (etapa C)
- Parado, o editor mistura o som da linha do tempo inteira num buffer só (a mesma conta do arquivo exportado).
- No play esse buffer toca e **é o relógio**; os vídeos tocam mudos e só acompanham (ajuste fino de velocidade ±8%; pulo só acima de 0,3 s).
- Vale em PC, Android e iPhone.
- Volta sozinho ao modo antigo, sem parar o play, com: edição no meio do play, velocidade ≠ 1, projeto > 4 min no celular / 15 min no PC, AVCHD ou som que não deu para ler.
- Desliga com `ui_ve_somrel = "nao"` ou `?somrel=0` (ainda sem botão na tela).

Medido no teste lado a lado (aparelhos simulados):
| | Modo antigo | Som como relógio |
|---|---|---|
| Ritmo do play | 1,02× (Android), 1,06× (iPhone) | 1,00× |
| Som na emenda (RMS mínimo) | 0,00–0,004 (buraco) | 0,08 |
| Agulha voltando | — | nunca |
| Vídeo × som | — | até 34–95 ms |

### v122 — faixa em níveis no celular
- Take de vídeo/foto: Dividir · Volume · **Ajustar** · Opacidade · Tamanho e posição · Velocidade · Movimento · Efeitos…
- **Ajustar** abre 14 ajustes: exposição, contraste, realces, sombras, brancos, pretos, brilho, temperatura, matiz, saturação, vibração, nitidez, desbotar, vinheta.
- Take de áudio: Volume, Entrada suave, Saída suave, Mudo, Velocidade, Limpar e tratar.
- Cada ajuste abre uma **barra de uma régua só**, colada acima da faixa, com a prévia e a linha do tempo à vista (↺ zera, ✓ fecha).
- ◆ grava ponto na agulha para volume (novo: `c.kf.vol`), opacidade, tamanho, giro e posição. O volume por pontos vale no play, no som como relógio e no arquivo.

### v122 — configuração do novo projeto
- ＋ NOVO PROJETO abre a configuração: nome (já preenchido e selecionado), formato e, no PC, pasta do cache e dos vídeos prontos.
- O projeto é gravado na hora, mesmo vazio, e aparece em PROJETOS com o nome escolhido.
- Entrar por MÍDIA passa pela mesma tela.

## 4. Testes
- Novos: `teste_video_somrel.py` (novo × antigo, 3 aparelhos simulados) e `teste_video_rapido.py`.
- Bateria do editor (28 testes na v121; 10 na v122) com 0 falhas; vigia ✅.
- **Não provado em aparelho real.** O teste que decide é o 🩺 do dono na versão 122.

## 5. O que não foi feito
- Keyframe nos ajustes de cor (hoje é um valor por take).
- Pastas por projeto (as de cache e render valem para o computador inteiro).
- Controle pelo celular (segunda tela) sem a faixa nova.
- Botão na tela para desligar o som como relógio; preroll (esperar os primeiros quadros antes de começar).
- Etapas B, D e E do estudo (player por arquivo, prévia pelo motor na cópia leve, prévia nativa no app Android).
- Manual, tutorial, pacote do app do PC e .exe com as versões 120–122.

## 6. O que aprendi (regras 409–413 do PENTE FINO)
1. **Player aberto = decodificador ocupado.** No celular, toda peça que abre `<video>` entra num teto único. Projeto curto com muitos takes põe todos dentro da janela de segundos.
2. **Ler os agregados antes das emendas.** No 🩺, olhar primeiro "players com endereço" e os erros de decodificação. Contar à mão no texto cortado esconde a causa.
3. **Tela parada tem dois tipos.** Em uso é defeito; app ocioso sem toque não é. O relatório separa os dois.
4. **Um relógio só no play: o som.** Vídeo é escravo e mudo. Toda mistura pronta tem uma chave do projeto; mudou a chave no meio do play, volta ao modo antigo na hora, nunca toca som velho.
5. **Caminho novo de play sempre com interruptor** e teste lado a lado medindo o que SAI (frequência e RMS), não só "tocou".
6. **Ajuste de um número não abre folha.** No celular abre uma barra de uma régua colada na faixa; a faixa é um índice em níveis; a folha fica para o que tem vários campos.
7. **Uma API só para ajuste rápido** (`rapInfo/rapSet/rapKf`): a casca do app não escreve no take.
8. **Tudo que tem nome passa por uma tela curta de configuração** e é gravado na hora, senão a lista fica vazia.
9. **Mudou o fluxo de um botão, procurar todos os testes que clicam nele** (aqui: projetos e padrões).
10. **Estudar código aberto antes de apostar.** O estudo apontou as três causas em uma noite; os consertos às cegas das semanas anteriores não tinham chegado nelas.
