# Tarefas do BW Estúdio ao vivo
Quem faz o quê. Cada tarefa tem UM responsável. Só começa quando a coluna "Depende de" estiver pronta.
Situação: a fazer · fazendo · esperando · pronto (só vale com prova escrita) · conferido (só o líder).

## Papéis
| Quem | Faz | Não faz |
|---|---|---|
| **DONO (Marcos)** | decide o que entra e o que sai, dá o "sim", testa em equipamento real, aprova o visual | não precisa mexer em código nem em GitHub |
| **LÍDER (plataforma)** | define regras e ordem, confere cada entrega na fonte, libera etapa, cuida do site e do celular BW, publica | não escreve o motor |
| **CONSTRUTOR (BW STUDIO)** | compila, programa, testa, escreve o diário | não publica para o público, não muda o site, não pula etapa |

## Etapa 1: BASE (fechada em 25/12/2026)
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
| 1.9 | Escolher os recursos da primeira versão | DONO, com proposta do LÍDER | 1.1 | lista curta fechada no O-QUE-FICA | pronto ("sim" do dono em 25/12) |
| 1.10 | Fechar a etapa 1 e abrir a 2 | LÍDER | 1.8, 1.9 | ETAPAS atualizado | pronto (25/12) |

## Etapa 2: CARA BW (aberta em 25/12/2026; ordem em entregas/2.0-ordem-da-etapa-2.md)
| Nº | Tarefa | Responsável | Depende de | Situação |
|---|---|---|---|---|
| 2.1 | Desenho da tela | LÍDER | 1.1 | pronto |
| 2.2 | Nome, ícone, configuração e câmera virtual próprios | CONSTRUTOR | 1.8 | pronto (25/12: entregas/2.2-nome-pasta-e-camera-proprios.md, 0 falha em 29 conferências); CONFERIDA pelo líder: ok; 2.2b (cache próprio e versão na janela) em entregas/2.2b-cache-proprio-e-versao.md, CONFERIDA (25/12, 19h15), com ACHADO da captura de jogo para o líder |
| 2.3 | Tema: cores, letras, botões | CONSTRUTOR | 2.1 | pronto na bancada (25/12: entregas/2.3-tema.md, fotos ao lado do desenho em 1600x900, 1366x768 e 1920x1080); falta a foto na tela do notebook do dono; CONFERIDA (25/12, 19h15) |
| 2.4 | Tela com os formatos; esconder o que não entra | CONSTRUTOR | 2.2 | pronto na bancada, CONFERIDA (25/12, 19h15) (25/12: correções a) a g) em entregas/2.4-correcoes-a-a-g.md; Adicionar fonte e painel Som em entregas/2.4-adicionar-fonte-e-painel-som.md; 86 conferências, 0 falha). Câmera, placa e perda de quadros só no PC do dono. "Com reunião" e "Com telão" ficam para as etapas 4 e 5 |
| 2.5 | Pacote, créditos e licenças | CONSTRUTOR | 2.2 | pronto com pendências escritas (25/12: entregas/2.5-pacote-licencas-e-creditos.md, 22 conferências, 0 falha); CONFERIDA (25/12, 19h15) |
| 2.7 | Acertos da conferência de 25/12, 19h15 (itens 1 a 5 e 8) e pacote novo | CONSTRUTOR | 2.2b, 2.3, 2.4, 2.5 | pronto na bancada, esperando conferência (25/12 noite: entregas/2.7-acertos-do-lider-e-pacote-novo.md; pacote fbfee1fc, SHA-256 49e7c7dc…; provas 2.2, 2.3, 2.4 e 2.5 repetidas sem falha) |
| 2.8 | Troca de formato leve, arranque fora dos quadros perdidos, proposta do Firewall | CONSTRUTOR | 2.7 | entregue (26/12, 00h40: entregas/2.8-troca-de-formato-leve.md; pacote cda28253, SHA-256 acd761b0…; provas 2.2 a 2.5 sem falha). A melhora só se mede no PC do dono |
| 3.9b-1 | Motor das rotas de som: 6 chaves por fonte, rampa sem estalo, som do PC inteiro desligado por padrão, transmissão e gravação cada uma na sua mistura | CONSTRUTOR | 2.8 | entregue com as 4 correções do líder (26/12, 01h40: entregas/3.9b-1-motor-das-rotas.md; pacote 73d02990, SHA-256 12c3aa7b…; prova 76 de 76 e 2.2 a 2.5 sem falha). Sem prova em aparelho de som |
| 3.9b-2 | Sala, Fone e Telão, cada uma num aparelho de som; aparelho que some não derruba e volta sozinho; relógio do aparelho seguido | CONSTRUTOR | 3.9b-1 | entregue com a correção do relógio (26/12, 03h30: entregas/3.9b-2-cada-mistura-num-aparelho.md; pacote 1b833e50, SHA-256 ae89660d…; prova 65 de 65). Em `programa` desde 04h00. SEM prova em aparelho de verdade: roteiro pronto para o PC do dono, sem rodar **REABERTA em 26/12, 10h10: a parte de tempo real falhou em 4 de 7 rodadas de hoje, em pacotes diferentes (diário).** |
| 3.9b-3 | Painel Rotas (tabela som × saída, aparelho por saída) e travas Microfonia (com Liberar) e Daria eco | CONSTRUTOR | 3.9b-2 | entregue (26/12, 03h30: entregas/3.9b-3-painel-rotas.md; pacote d5fbc7f4, SHA-256 0521e8b3…; prova 42 de 42). Em `programa` desde 04h00 |
| 3.11a | Janela Ajustar imagem: corte, zoom, cor e recorte de fundo (verde ou azul); nada vai ao ar até Aplicar | CONSTRUTOR | 3.9b-3 | entregue com as correções da ronda 4 (26/12, 04h35: entregas/3.11a-janela-ajustar-imagem.md; pacote dec89967, SHA-256 91852723…; prova 33 de 33 a 60 quadros; 2.2, 2.3, 2.4 e 2.5 sem falha no mesmo pacote). JUNTADA em `programa` (26/12, merge b31f5249). Sem prova com câmera nem com placa de vídeo |
| 2.6 | Conferir a etapa 2 | LÍDER, com o DONO olhando a tela | 2.2 a 2.5 | bancada conferida; FECHADA (25/12, 23h25): passou em todos os limites no PC do dono; entregas/2.6-resultados |
| 2.8 | Troca de formato mais leve, contagem na abertura e proposta do Firewall | CONSTRUTOR | 2.7 | em andamento (CONFERENCIA de 25/12, 23h25) |
| 3.9b | Rotas de som: motor, aparelhos e painel (nesta ordem) | CONSTRUTOR | 2.8 | liberada na ORDEM DA NOITE (25/12, 23h55) |
| 3.11a | Janela Ajustar imagem | CONSTRUTOR | 3.9b | liberada na ORDEM DA NOITE |
| 3.6 | Vídeos e playlist | CONSTRUTOR | 3.11a | entregue (26/12, 08h40: entregas/3.6-videos-e-playlist.md; pacote c3f0d9e7, SHA-256 cb019c06…; 71 provas passaram, as 4 falhas são o alvo de sincronia de 30 ms). JUNTADA em `programa` (5f09323b) com a autorização da ronda 8. Abertos: clarões que faltam a 60 quadros pela lista; sincronia fora do alvo |
| 3.7 | PIP e vinheta animada | CONSTRUTOR | 3.6 | entregue (26/12, 08h20: entregas/3.7-pip-e-vinheta.md; pacote f394da80, SHA-256 37c1cec8…; 81 de 81). CONFERIDA (ronda 8) e JUNTADA em `programa` (5f09323b). Sem prova com câmera nem com vinheta de verdade |
| 3.2 | Nome e cargo, logo e cronômetro | CONSTRUTOR | 3.7 | liberada na ORDEM DA NOITE · **entregue em 26/12, 11h10** (entregas/3.2-nome-logo-cronometro.md; pacote 2aaabbbc; 38 de 38; faltam as provas antigas nesse pacote) |
| 3.8 | Stream Deck e atalhos | CONSTRUTOR | 3.2 | liberada na ORDEM DA NOITE · em prova (26/12, 12h00): 1ª rodada achou defeito de fechamento, corrigido; corte dos pedidos feito; falta a rodada em 0 |
| 3.12 | Mesa de uso: voltar sem se perder (a), arrastar, capa, botão direito e teclas (b), divisórias e botões menores (c) | CONSTRUTOR | 3.8 | pedida pelo dono no primeiro teste; liberada em 26/12, 11h20 (CONFERENCIA) |
| 3.13 | Tela "Montar cena" nossa, no lugar da montagem do OBS (3.13a: lista das telas que ainda são do OBS) | LÍDER desenha, DONO aprova, CONSTRUTOR programa | 3.12 e desenho aprovado | 3.13a liberada; 3.13b (a tela) liberada em 26/12, 14h45: desenho/MontarCena.dc.html |
| 3.14 | Som por saída: todas as saídas do Windows, volume por fonte e por saída, som direto da fonte (sem a reserva da mistura) | CONSTRUTOR (desenho aprovado em 26/12, 12h35) | nada | **prioridade**; defeitos A1, A2 e A4 na CONFERENCIA 26/12, 12h20 |
| 3.15 | Vídeos com prévia particular e regras de entrada e saída (B2); Ajustar imagem com aba Chroma-key (B3); janela REC (B4) | idem | desenho aprovado em 26/12, 12h35 | pedidas pelo dono em 26/12, 12h03 |
| 3.16 | GC: 8 números, lista de nomes e cargos, 4 modelos, arte própria | CONSTRUTOR | 3.13b | liberada em 26/12, 14h45: desenho/GC.dc.html |
| 3.17 | Saídas de vídeo: cada tela, saída de dock e câmera virtual escolhe o que mostra | LÍDER (desde 27/12, 03h47) | 3.16 | no candidato 3: 18/0 numa tela só; falta tela de verdade no PC do dono. Câmera virtual espera o "sim" dele |
| 3.18 | Projeto do evento: exportar, abrir em outro PC e ligar papéis a aparelhos | LÍDER (desde 27/12, 01h30) | 3.10 e 3.13b | liberada em 26/12, 14h45: desenho/Projeto.dc.html |
| B6 | Adicionar fonte em blocos: câmeras, telas, áudio e mídia | LÍDER (desde 27/12, 01h53) | 3.18 | ACEITA em 27/12: rodada 52063755408, 31/0 |
| B2 | Vídeos: lista do evento, conferência no fone e comportamento | LÍDER (desde 27/12, 02h37) | B6 | ACEITA em 27/12: rodada 52068411485, 0 falha |
| B4 | REC: qualidade, formato, pasta, nome e quanto cabe no disco | LÍDER (desde 27/12, 03h33) | B2 | **aceita** (52073244699, 0 falhas) |
| 3.19 | Controle da mídia na mesa: pausar, voltar, ir a um ponto, repetir; cortar sempre recomeça (D1 e D2 do 2º teste do dono) | CONSTRUTOR | 3.12c | **prioridade**, 27/12, 00h10: desenho/BarraMidia.html |
| 3.20 | Medidores MASTER e REC na mesa e escolha do som que o REC grava (D7) | CONSTRUTOR | 3.19 | pedido do dono em 27/12: desenho/MasterRec.html |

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
