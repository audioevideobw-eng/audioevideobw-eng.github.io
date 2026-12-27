# BW Estúdio, pacote de teste 2 (26/12/2026). LEIA ANTES DE ABRIR

**Só para testar em casa. Não usar em evento.** Não é instalador: é uma pasta. Descompacte numa pasta nova e abra o programa de dentro dela. Não toca no OBS nem no vMix que já estão no PC.

| | |
|---|---|
| Arquivo | `bw-estudio-0ccfec5b-windows-x64.zip` |
| Impressão digital (SHA-256) | `adeb9fbfd88b51f3eabed7eca2dc0d5a087d8058575852bcb0153f98d0f8a18c` |
| Código | repositório `bw-estudio`, commit `0ccfec5b9e7ebdf96090dc6f0a0ce2da21679f18` (ramo `pacote/dono-2-escolhido`) |
| Compilação | 51997145940 |

## O que mudou desde o pacote anterior
- **Som da Sala, do Fone e do Telão junto com a imagem.** Antes saía até 0,6 s depois (o defeito do segundo teste). Agora o som sai direto de cada fonte.
- **Janela de programa entra com som** (o YouTube que gravou mudo). É o som do programa inteiro, e a mesa avisa quando uma janela ficou sem som.
- **Gravação em 1080p**, sem seguir a taxa da transmissão.
- **Mesa:** o programa sempre abre na mesa; "Montar cenas" fica em "Mais", com o botão "Voltar para a mesa". Arrastar arquivo para a mesa cria fonte; capa no lugar do preto; botão direito, Delete, Ctrl+Z, F2, Ctrl+D; o que está no ar não sai.
- **Avisos na mesa:** saída de som sem aparelho, microfone aberto, disco acabando.
- **Abertura do evento** (2.9), **nome e logo por cima** (3.2) e **controle remoto só neste PC**, sem entregar a chave de transmissão (3.8).

## O que ainda NÃO está certo (conhecido)
1. **Duas fontes na mesma saída** (Sala, Fone ou Telão) podem sair até uns 5 ms uma da outra. Uma fonte só: exato. Causa por achar.
2. **Depois de um travamento longo do computador (uns 2 s) com vídeo tocando**, a imagem pode ficar meio segundo atrás do som até o vídeo recomeçar. Visto uma vez na máquina de prova; não consegui repetir de propósito. Em estudo.
3. **Microfone e interface de som por muito tempo: ainda não provado.** O teste longo foi com vídeos.
4. **Na gravação, na máquina de prova,** o som da lista de Vídeos fica de 30 a 60 ms antes da imagem. No PC do dono o líder mediu 0.
5. O botão TELA PRETA, o MOVER, o overlay de 1 a 8 e a mesa no desenho novo **não estão neste pacote**.
6. **Som da vinheta na gravação:** falhou no começo em 1 de 7 rodadas da prova neste pacote. Causa por achar.

## O que pedimos para olhar no teste
- Pôr um vídeo no ar com caixa de som ligada na saída Sala: a boca bate com o som? Depois de 10 minutos também?
- Abrir uma janela do navegador com vídeo, gravar 1 minuto e ouvir a gravação.
- Se algo estranhar, anotar a hora e o que estava fazendo; o registro do programa mostra o resto.
