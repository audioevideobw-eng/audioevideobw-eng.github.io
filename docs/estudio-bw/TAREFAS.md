# Tarefas do BW Estúdio ao vivo
Quem faz o quê. Cada tarefa tem UM responsável. Só começa quando a coluna "Depende de" estiver pronta.
Situação: a fazer · fazendo · esperando · pronto (só vale com prova escrita) · conferido (só o líder).

## Papéis
| Quem | Faz | Não faz |
|---|---|---|
| **DONO (Marcos)** | decide o que entra e o que sai, dá o "sim", testa em equipamento real, aprova o visual | não precisa mexer em código nem em GitHub |
| **LÍDER (plataforma)** | define regras e ordem, confere cada entrega na fonte, libera etapa, cuida do site e do celular BW, publica | não escreve o motor |
| **CONSTRUTOR (BW STUDIO)** | compila, programa, testa, escreve o diário | não publica para o público, não muda o site, não pula etapa |

## Etapa 1: BASE (aberta)
| Nº | Tarefa | Responsável | Depende de | Pronto quando | Situação |
|---|---|---|---|---|---|
| 1.1 | Responder o uso do vMix (O-QUE-FICA) | DONO | perguntas do construtor | todas as linhas preenchidas | pronto (24/12, O-QUE-FICA.md) |
| 1.2 | "Sim" para o repositório público do programa | DONO | nada | escrito na conversa do BW STUDIO | pronto (24/12) |
| 1.3 | Dizer PC de evento, placa de vídeo e placa de captura | DONO | nada | anotado no O-QUE-FICA | pronto: o dono usa equipamento diferente a cada evento; vale a entrega 3.10 |
| 1.4 | Criar o repositório e marcar a base original (32.2.2) | CONSTRUTOR | 1.2 | link e tag no diário | pronto, sem a tag: a marca é o ramo base-obs-32.2.2 (ver diário) |
| 1.5 | Compilar no GitHub sem mudar nada | CONSTRUTOR | 1.4 | pacote gerado, com registro e hash | pronto (24/12, rodada e hash no diário) |
| 1.6 | Conferir a compilação e a base | LÍDER | 1.5 | resposta no CONFERENCIA | pronto (24/12) |
| 1.7 | Montar o roteiro de medição (o que medir e como) | LÍDER | nada | entregas/1.7-roteiro-de-medicao.md | pronto |
| 1.8 | Medir OBS oficial × nossa compilação no PC | LÍDER, com o DONO no PC | 1.6, 1.7 | tabela com quadros perdidos, processador e som | pronto (25/12, 30 e 60 quadros, ver CONFERENCIA) |
| 1.9 | Escolher os recursos da primeira versão | DONO, com proposta do LÍDER | 1.1 | lista curta fechada no O-QUE-FICA | a fazer |
| 1.10 | Fechar a etapa 1 e abrir a 2 | LÍDER | 1.8, 1.9 | ETAPAS atualizado | a fazer |

## Etapas seguintes (dono de cada parte)
| Etapa | CONSTRUTOR | LÍDER | DONO |
|---|---|---|---|
| 2. Cara BW | aplica nome, cores e tela no programa | entrega a identidade visual e o desenho da tela | aprova o desenho ANTES de programar |
| 3. Corte, GC, logo, celular, vídeos e playlist (3.6), stinger (3.7), Stream Deck e controle pelo celular (3.8), rotas de som e imagem (3.9), ajustar imagem e chroma (3.11) | programa os botões | ajusta o celular BW (REC BW) no site, se precisar | testa com 2 celulares |
| 4. Câmeras separadas, transmissões, saídas | traz e testa um recurso por vez | confere licença e medição de cada um | testa com a placa e o telão dele |
| 5. NDI e reunião | programa NDI e reunião | confere termos do NDI e do Zoom | testa com uma reunião real, avisando os participantes |
| 6. Validação | bancada e sabotagem | confere números, libera cada degrau | leva para os eventos (sombra, troca, titular) |
| 7. Entrega | gera instalador e código | publica e escreve o roteiro de emergência | decide quando aposentar o vMix |

## Combinados
- Detalhe de cada tarefa, modelo de IA e o que anda em paralelo: MAPA-DE-CONSTRUCAO.md.
- Uma etapa de PROGRAMAÇÃO aberta por vez; pesquisa e desenho podem adiantar. No máximo 2 tarefas "fazendo" para o construtor.
- Construtor atualiza a situação aqui no mesmo commit do diário. "Conferido" só o líder escreve.
- Pedido novo do dono entra em "Ideias" abaixo; o líder encaixa na etapa certa. Não interrompe a tarefa atual.
- Travou por mais de um dia: vai para "Preciso do líder" no diário.

## Ideias (ainda sem etapa)
- Replay com câmera lenta.
