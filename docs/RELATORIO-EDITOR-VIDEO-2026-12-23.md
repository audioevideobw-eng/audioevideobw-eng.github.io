# Editor de vídeo (BW VÍDEO): relatório geral de acertos, correções e soluções

Pedido do dono (23/12/2026): "faça um relatório com tudo que já fizemos de acertos e correções, soluções para bugs e etc."
Período: 18/11 a 23/12/2026, da criação até a v140, e a v141, publicada em 23/12 com o "sim" do dono.
Fontes: diário, regras do PENTE FINO, relatórios de área e relatórios 🩺 do dono. Os detalhes de como o editor funciona por dentro estão em
`RELATORIO-EDITOR-VIDEO-2026-12-04.md` (v1 a v96) e `RELATORIO-EDITOR-VIDEO-2026-12-16.md` (v120 a v122).

## 1. Problemas resolvidos, por assunto

"Regra" é o número no PENTE FINO. "Confirmado" só aparece quando o dono testou no aparelho dele e isso está registrado.

### Imagem virada, sumida ou preta
| Quando | O que acontecia | Causa | Solução | Regra |
|---|---|---|---|---|
| 01/12 | exportado saía com tela preta e muda | a gravação não esperava o take | render quadro a quadro, sem tocar | 290, 291 |
| 01/12 | 1,27 s preto no começo (iPhone) | o Safari dizia "pronto" antes da hora | conferir o pixel de verdade | 296 |
| 03 e 04/12 | apagão ao passar de um take para o outro | take entrava sem quadro | segurar o último quadro; largar o próximo take antes | 326, 329 |
| 13/12 (v111, v112) | vídeo saía girado no arquivo | o giro gravado no arquivo era ignorado | conferência de posição por arquivo | 395 |
| 17/12 (v124) | quadros virados pelo próprio aparelho; render recomeçando à toa | leitura do vídeo difere por aparelho | conferir e desvirar; não jogar fora quadro já lido (15 recomeços viraram 2) | 420, 421 |
| 22/12 (v139) | take do iPhone virado no arquivo | a conferência desistia sem avisar (era uma falha real, mas **não** a causa) | três respostas: certo, errado, "não sei"; tudo no 🩺 | 434 |
| 23/12 (v140) | mesmo take virava parado, desvirava no play e saía virado | Cor, Cor avançada e Chroma key viravam o quadro que vem do motor | o quadro passa por uma cópia que respeita a posição. **Confirmado no Android do dono** | 440 |
| 23/12 (v141) | no PC, parado no meio de uma transição, o take que sai ficava preto; no play ele não se mexia. O arquivo saía certo | esse take fica com o player só de som e a prévia não buscava a imagem no motor | o último quadro dele vem do motor e fica guardado | 442 |

### Travada, engasgo e emenda entre takes
| Quando | O que acontecia | Causa | Solução | Regra |
|---|---|---|---|---|
| 22/11 | 26 takes "não abre aqui" | 74 players abertos | soltar todo vídeo que já foi lido | 180 |
| 22/11 | PC exigido demais | prévia em 4K a cada quadro | prévia leve | 181 |
| 28/11 | play engasgando | o editor puxava o vídeo para o relógio | o take vira o relógio | 247 |
| 01/12 | iPhone recusava o play (330 vezes) | player criado depois do toque | reserva liberada no toque | 288 |
| 02/12 | Android sem quadro em 44% do play | motor e players disputando o decodificador | no celular o motor só trabalha parado | 307 |
| 02 e 03/12 | relógio parado na emenda | próximo take só começava na hora | pré-arranque mudo, já no ponto | 312, 323 |
| 04/12 | atraso e som forte na emenda | sobra de 0,01 a 0,02 s entre takes | emendas coladas | 328 |
| 15/12 (v120) | Android travando num projeto de 14 s | até 26 players abertos, 53 erros | teto único de players no celular | 409 |
| 16/12 (v121) | engasgo de som e imagem na emenda | cada take tinha o próprio relógio | som já misturado como relógio único | 411 |

### Som
| Quando | O que acontecia | Solução | Regra |
|---|---|---|---|
| 22/11 | cópia leve "sem áudio" | som lido pelo índice do arquivo | 188 |
| 03/12 | estalo e "som seco" na emenda | rampa de volume; volume zero em vez de mudo | 317, 322 |
| 04/12 | .MOV mudo no play do iPhone | cópia sem som não substitui o original | 336 |
| 22/12 (v137) | limpeza de voz | limpeza com IA no aparelho, com o atraso dela compensado no arquivo | 429 |

### Exportar
| Quando | O que acontecia | Solução | Regra |
|---|---|---|---|
| 02/12 | demorava 3,3× o tempo do vídeo | pedir mais quadros adiante e usar 2 codificadores | 300 |
| 02/12 | iPhone: "faltam 53 min" | cópia preparada antes do render | 309, 310, 320 |
| 03/12 | codificador caía no meio | retomar do último ponto bom | 314, 321 |
| 23/12 | medida atual no Android do dono (4K, 31,9 s de vídeo) | exportou em 40,5 s, sem erro | 440 |

### Projeto e mídia perdidos
| Quando | O que acontecia | Solução | Regra |
|---|---|---|---|
| 01/12 | importar copiava 1,7 GB | no PC, só aponta para o arquivo | 299, 331 |
| 18/12 (v133) | app fechou no render e o projeto sumiu | grava só depois de abrir; cópias 🛟; segunda cópia fora do banco | 417 |
| 22/12 (v138) | Android apagou o banco inteiro de novo | cofre de vídeos separado; take marcado e botão 🔗 RELIGAR | 430 |
| 22/12 (v139) | pergunta de Full HD ao exportar em 4K | retirada a pedido do dono: sai no tamanho escolhido. Risco: em 4K o app ainda pode fechar por falta de memória | 434 |

### Toque, tela e jeito de usar
| Quando | O que acontecia | Solução | Regra |
|---|---|---|---|
| 23 e 24/11 | arraste travado, importação não abria, tela ia para o lado (iPhone) | toque firme na faixa, botão nativo, borda protegida | 197, 203, 215 |
| 16/12 (v122) | faltavam ajustes no celular | barra de uma régua só, com a prévia à vista | 412 |
| 17/12 (v125) | velocidade deixava buraco ou sobreposição; apagar deixava espaço | os takes seguintes andam junto | 415 |
| 17/12 (v125) | mesma ação em vários lugares e nomes | cada ação num lugar só, com um nome só | 416 |

### Máscara e recorte
| Quando | O que mudou | Regra |
|---|---|---|
| 22/12 (v134, v135) | máscara nova, que segue o objeto e avisa quando perde | 426, 427 |
| 22/12 (v136) | a Mão nunca era achada e o Rosto pulava para outra pessoa: corrigidos | 428 |
| 22/12 (v137) | recorte de pessoa sem auréola; aviso de placa de vídeo fraca | 429 |

## 2. O que foi criado no caminho
- **v97 a v110:** legendas automáticas, sons de plateia, volume padrão, baixar a música sob a voz, tirar pausas, cortar pelo texto, cor avançada, eco.
- **v114 a v119:** modelos de anúncio, motions leves, movimento e pontos ◆ em todo item.
- **v123 a v132:** volume por pontos, pastas por projeto, narração, recortar, reverso, curva de velocidade, batidas, reenquadrar, estabilizar, ◆ na cor, transição só com prévia.
- **v133 a v138:** cópias de segurança, máscara nova, limpeza de voz com IA, cofre de vídeos.

## 3. A matriz de testes (nova)
`docs/testes/teste_video_matriz.py` liga cada ferramenta num take de cantos coloridos diferentes e compara o mesmo instante em três lugares:
**tocando, parado e no arquivo exportado**. O som tem um tom em cada lado e trechos fortes e fracos. Ela reprova imagem virada ou espelhada, imagem
que não bate entre os três, ferramenta que não faz nada, ferramenta que vaza para o take vizinho, canal trocado, trecho mudo, volume errado, som fora do lugar.

- **Prova de que funciona:** rodada no código de antes da v140, acusou o take de cabeça para baixo. Na v140 o mesmo grupo passou.
- **Primeiro achado:** a transição com o take preto no PC, consertada na v141. O defeito já existia na v139.
- **Ajustes na régua:** durante a criação houve alarmes falsos (beirada de máscara, tom escuro, transição rápida comparada com até 3 quadros de folga). Cada ajuste tem o motivo escrito no teste, e depois deles ela continuou acusando os dois defeitos no código antigo.
- **Resultado com a v141:** 24 partes (PC e Android × cor, efeitos, formas, combinações, transições e áudio, com take deitado e em pé), 888 conferências, 0 falhas
- **Quando rodar:** regra 442.

## 4. O que aprendemos
1. **O defeito de um take só:** olhar primeiro o que ele tem de diferente (cor, máscara, velocidade), antes de culpar o aparelho ou o arquivo.
2. **Parado, tocando e exportado são três caminhos.** Estar certo em um não prova os outros.
3. **Medir antes de consertar.** A v139 corrigiu uma falha real que não era a causa. A v140 saiu quando o defeito foi repetido em teste.
4. **Conferência que desiste calada é pior do que nenhuma.** Toda conferência escreve no 🩺 o que achou.
5. **Teste com imagem igual dos dois lados não enxerga imagem virada.**

## 5. O que ainda não foi provado
- A matriz roda em navegador de teste, sem placa de vídeo, imitando PC e Android. **Não substitui celular de verdade**, e não imita iPhone nem vídeo HEVC.
- Fora da matriz por enquanto: foto como take, som com velocidade alterada, tela dividida, transições da linha do tempo entre camadas, recorte de pessoa por IA, textos e motions.
- iPhone real: as correções da v139 em diante. Android e iPhone reais: limpeza de voz e recorte da v137.
- Cofre de vídeos (v138): falta ver, num Android real, o vídeo voltar depois de uma queda.
- Microfone no app Android e no app do PC, e o motivo da queda do app: pedidos já feitos à plataforma.
