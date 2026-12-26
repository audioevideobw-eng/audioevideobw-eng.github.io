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
| 30 minutos seguidos sem picote nem ajuste de fila | linha final com "0 ajustes de fila" |

## Passos (uns 40 minutos, fora de evento)
1. Descompactar o pacote de teste numa pasta nova. Não instala nada e não toca no OBS nem no vMix.
2. Ligar três saídas de som diferentes (por exemplo: interface USB, fone do notebook, HDMI do telão).
3. Abrir o BW. No painel **Rotas**, escolher um aparelho para Sala, um para Fone e um para Telão.
4. Adicionar um vídeo com som e ligar ele na Sala, no Fone e no Telão. Conferir de ouvido os três.
5. Ligar e desligar a rota do Fone umas 10 vezes ouvindo no fone: estala?
6. **Tirar o cabo do aparelho do Fone.** Esperar 10 s. O programa travou? Sala e Telão continuam?
7. **Pôr o cabo de volta.** O som do Fone volta sozinho em poucos segundos?
8. Deixar tocando 30 minutos.
9. Fechar o BW e rodar `ler-saidas.ps1` (botão direito, "Executar com o PowerShell"). Ele só LÊ o registro do BW e cria `resultado-saidas.txt` na Área de Trabalho, com os nomes dos aparelhos trocados por "aparelho 1, 2, 3".
10. Mandar o `resultado-saidas.txt` e as respostas de ouvido (passos 4 a 7) para o líder.

## O que o roteiro NÃO mede
O atraso que o ouvido percebe na sala (do microfone até a caixa). Para isso precisa de um cabo ligando a saída de volta numa entrada; fica para a bancada com a interface.
