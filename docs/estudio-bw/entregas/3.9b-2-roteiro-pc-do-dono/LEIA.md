# 3.9b-2 · Roteiro para o PC do dono (PRONTO, AINDA NÃO RODADO)

Escrito pelo construtor em 26/12/2026. **Nada disto foi executado no PC do Marcos.** Só roda com o "sim" dele e depois de o líder conferir a 3.9b-2 e a 3.9b-3 (o painel Rotas, onde se escolhe o aparelho de cada saída).

## Para que serve
A máquina de prova do GitHub não tem placa de som. Lá ficou provado que o som certo chega a cada saída. **Não ficou provado nada que dependa de aparelho de verdade.** Este roteiro mede exatamente isso:

| O que falta provar | Como se vê |
|---|---|
| Sala, Fone e Telão tocam em três aparelhos diferentes ao mesmo tempo | ouvido + 3 linhas "tocando" no registro |
| Tirar o cabo de um aparelho não derruba o programa nem as outras saídas | o programa segue, as outras duas seguem tocando, linha "o aparelho sumiu" |
| O aparelho volta sozinho | pôr o cabo de volta: som volta sem tocar em nada, linha "aparelho de volta" |
| Atraso de cada saída | linha "atraso da saida N ms" (fila + aparelho) e "a mistura chega N ms depois" |
| Nada estala ao ligar e desligar uma rota | ouvido, no fone |
| **1 hora seguida** com Sala, Fone e Telão ao mesmo tempo, sem picote | linha final de cada saída com "0 ajustes de uma vez; 0 buracos" e "relogio do aparelho seguido" |
| O relógio de cada aparelho é seguido | na mesma linha: "reamostragem de X% a Y%" (o normal é ficar bem abaixo de 0,1%) e o atraso "de A a B ms" sem crescer |

## Passos (cerca de 1h20, fora de evento)
1. Descompactar o pacote de teste numa pasta nova. Não instala nada e não toca no OBS nem no vMix.
2. Ligar três saídas de som diferentes (por exemplo: interface USB, fone do notebook, HDMI do telão).
3. Abrir o BW. No painel **Rotas**, escolher um aparelho para Sala, um para Fone e um para Telão.
4. Adicionar um vídeo com som e ligar ele na Sala, no Fone e no Telão. Conferir de ouvido os três.
5. Ligar e desligar a rota do Fone umas 10 vezes ouvindo no fone: estala?
6. **Tirar o cabo USB da interface** (ou do aparelho que estiver no Fone). Esperar 10 s. O programa travou? As outras duas saídas continuam?
7. **Devolver o cabo USB.** O som volta sozinho em poucos segundos, sem tocar em nada?
8. Deixar **Sala, Fone e Telão tocando ao mesmo tempo por 1 hora** (pedido do líder, ronda 3). Perto do fim, repetir os passos 6 e 7 uma vez.
9. Fechar o BW e rodar `ler-saidas.ps1` (botão direito, "Executar com o PowerShell"). Ele só LÊ o registro do BW e cria `resultado-saidas.txt` na Área de Trabalho, com os nomes dos aparelhos trocados por "aparelho 1, 2, 3".
10. Mandar o `resultado-saidas.txt` e as respostas de ouvido (passos 4 a 7) para o líder.

## Atraso de verdade e alvo menor (pedido do líder, ronda 4)
Hoje o atraso fica perto de 100 ms na Sala: 60 ms na fila do BW mais uns 40 ms guardados no aparelho. Serve para começar. Para medir de verdade e tentar menos:
1. **Medir:** ligar um cabo da saída do Fone numa entrada da interface, tocar um vídeo com batidas (palmas, claquete) na Sala e no Fone, gravar no BW as duas trilhas (o vídeo e a entrada do cabo) e comparar a posição da mesma batida nas duas. A diferença é o atraso de verdade. O líder passa o roteiro de medida junto com este.
2. **Alvo menor:** com o BW fechado, abrir o arquivo de ajustes do BW (pasta do BW em Dados de Aplicativos, `user.ini`) e pôr, na parte `[BWEstudio]`, a linha `SaidasAlvoMs=40` (aceita de 30 a 200; de fábrica é 60). Abrir o BW e repetir os passos 4 a 8. Se a linha final de alguma saída mostrar buracos ou "subiu N vezes", o alvo estava baixo demais para este PC: voltar para 60.
Não mexe em nada do OBS nem do vMix.

## O que o roteiro NÃO mede
O atraso que o ouvido percebe na sala (do microfone até a caixa). Para isso precisa de um cabo ligando a saída de volta numa entrada; fica para a bancada com a interface.
