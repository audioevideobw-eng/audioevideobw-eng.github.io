# Mapa de construção: tarefas individuais e modelo de cada uma
Pedido do dono (24/12/2026): dividir as etapas, usar IA mais forte ou mais leve conforme a tarefa e construir em separado o que der.

## Regra do modelo
| Força | Modelo | Quando |
|---|---|---|
| Leve | Haiku | registrar, organizar, conferir lista, textos curtos |
| Média | Sonnet | seguir passo claro: compilar, tela com desenho pronto, medir, pesquisar |
| Forte | Opus | tempo real, várias threads, som e imagem juntos, revisão de risco |
| Máxima | Fable | só com o "sim" do dono: defeito que o Opus não resolveu em 2 tentativas |

## Como uma tarefa anda sozinha
1. Um ramo próprio no repositório do programa: tarefa/<número>-<nome>.
2. Um módulo próprio (pasta própria). Não edita a pasta de outra tarefa.
3. Ficha antes de começar: o que recebe, o que entrega, como prova.
4. Pode ser desligada sem afetar o resto.
5. Só o construtor junta no ramo principal: uma por vez, compilando e medindo depois de cada uma.
Precisa mexer no núcleo (libobs) ou na janela principal? NÃO é individual: entra na fila, uma de cada vez.

## Mapa
"Grupo" = tarefas com a mesma letra podem ser construídas ao mesmo tempo (limites em FRENTES.md).

| Nº | Tarefa | Construção | Grupo | Modelo | Revisão | Depende de |
|---|---|---|---|---|---|---|
| **1** | **BASE** | | | | | |
| 1.4 | Repositório e marca da base | fila | | Sonnet | líder | "sim" do dono |
| 1.5 | Compilar sem mudar nada | fila | | Sonnet | líder | 1.4 |
| 1.7 | Roteiro de medição | individual | A | Sonnet | líder | 1.3 |
| 1.8 | Medir no PC | fila | | Sonnet | líder | 1.5, 1.7 |
| **2** | **CARA BW** | | | | | |
| 2.1 | Desenho da tela e identidade | individual | A | líder (Opus) | dono aprova | 1.1 |
| 2.2 | Nome, ícone, pasta de configuração e câmera virtual próprios | fila | | Opus | Opus | 1.8 |
| 2.3 | Tema: cores, letras, botões | individual | B | Sonnet | líder | 2.1 |
| 2.4 | Tela simples: esconder o que não usa | fila | | Sonnet | líder | 2.1, 2.2 |
| 2.5 | Instalador, créditos e licença | individual | B | Sonnet | líder | 2.2 |
| **3** | **O QUE TODO EVENTO USA** | | | | | |
| 3.1 | Corte com prévia e atalhos | fila | | Opus | Opus | 2.4 |
| 3.2 | GC e logo | individual | C | Sonnet | líder | 2.3 |
| 3.3 | Celular BW como câmera (código e QR) | individual | C | Opus | Opus | 2.2 |
| 3.4 | Controle da câmera do celular | individual | D | Sonnet | Opus (rede) | 3.3 |
| 3.6 | Vídeos e playlist | individual | C | Sonnet | líder | 2.2 |
| 3.7 | Vinheta animada na troca (stinger) | individual | D | Sonnet | líder | 3.1 |
| 3.8 | Stream Deck, atalhos e controle pelo celular (obs-websocket com senha) | individual | D | Sonnet | Opus (rede) | 3.1 |
| 3.11a | Janela Ajustar imagem com os filtros do OBS (chroma, cor, corte, zoom) | individual | D | Opus | Opus | 2.4, 3.1 |
| 3.11b | Ajustar na prévia e aplicar no ar; pontos livres, temperatura e sombras | fila | | Opus | Opus | 3.11a |
| 3.11c | Fundo sem verde: bancada e licença | individual | D | Opus | Opus | 3.11a |
| 3.10a | Vídeo USB que cai e volta sozinho, com aviso | individual | B | Opus | Opus | 1.8 |
| 3.10b | Papéis no modelo do evento e conferência de equipamento | fila | | Opus | líder | 2.4, 3.10a |
| 3.10c | Escolher os canais da interface | individual | C | Opus | Opus | 3.9a |
| 3.9a | Rotas de som: provar em bancada com o OBS oficial | individual | B | Sonnet | Opus | 1.8 |
| 3.9b | Rotas de som: cada mistura num aparelho, tela e travas | fila | | Opus | Opus | 3.9a, 2.4 |
| 3.9c | Rotas de imagem por saída | fila | | Opus | Opus | 3.9b, 4.3 |
| **4** | **BURACOS DO VMIX** | | | | | |
| 4.1 | Gravar cada fonte que chega sozinha ao PC (prioridade baixa: o ATEM entrega uma imagem só) | individual | E | Opus | Opus | 3.1 |
| 4.2 | Várias transmissões ao mesmo tempo | individual | E | Opus | Opus | 3.1 |
| 4.3 | Saídas: telão, retorno, DeckLink | individual | F | Opus | Opus | 3.1 |
| 4.4 | Vigia: disco, rede, quadros perdidos, aviso de queda | individual | F | Sonnet | Opus | 3.1 |
| **5** | **NDI E REUNIÃO** | | | | | |
| 5.0 | Termos do NDI e do Zoom | individual | A | Sonnet | líder | nada |
| 5.1 | Entrada NDI com lista e miniatura | individual | G | Opus | Opus | 5.0, 3.1 |
| 5.2 | Saída do programa em NDI | individual | H | Sonnet | Opus | 5.1 |
| 5.3 | Reunião Teams (participantes separados) | individual | H | Sonnet | Opus | 5.1 |
| 5.4 | Janela + som só do aplicativo (Zoom, Meet) | individual | G | Sonnet | Opus | 3.1 |
| 5.5 | Devolver para a reunião sem eco | fila | | Opus | Opus | 5.3 ou 5.4 |
| 5.6 | Zoom com participante separado: só o estudo | individual | A | Opus | líder | 5.0 |
| **6** | **VALIDAÇÃO** | | | | | |
| 6.1 | Bancada de 4 horas | fila | | Sonnet | líder | etapas 3 a 5 usadas |
| 6.2 | Sabotagem | fila | | Sonnet; análise Opus | líder | 6.1 |
| 6.3 | Sombra, troca e titular | fila | | dono + Sonnet lendo registros | líder | 6.2 |
| **7** | **ENTREGA** | | | | | |
| 7.1 | Pacote final e código | fila | | Sonnet | líder | 6.3 |
| 7.2 | Roteiro de emergência | individual | I | Sonnet | dono | 6.2 |
| Todo dia | Diário e situação | individual | | Haiku | líder | |

## Pode começar agora, em paralelo
- Construtor: perguntas 1.1 e 1.3; com o "sim", 1.4 e 1.5.
- Líder e agentes dele: 1.7, 2.1, 5.0 e 5.6.
- Dono: 1.1, 1.2 e 1.3.
Pesquisa e desenho podem adiantar. PROGRAMAR recurso só depois de a etapa 1 estar conferida.
Recurso que o dono disser que não usa sai do mapa: não se constrói.
