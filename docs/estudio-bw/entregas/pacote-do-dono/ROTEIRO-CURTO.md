# Pacote único para o Marcos testar · roteiro curto (10 passos)

**ATENÇÃO (26/12, 10h10): o pacote ainda NÃO cumpre "todas as provas em 0".** A prova das saídas de som (3.9b-2) falha de vez em quando em tempo real. Não vai para o PC do dono antes de o líder decidir (diário de 26/12, "Preciso do líder", item 4).

**Ainda não é para evento.** É teste em casa, fora de evento, com o vMix e o OBS fechados. O líder é quem entrega o pacote e diz a hora.

| | |
|---|---|
| Pacote | `bw-estudio-5f09323b-windows-x64.zip` (ramo `programa`, commit `5f09323bfd2de7dce5a5db6b5e400e52859a1658`) |
| SHA-256 | `aabfe121ef7364e5bb9d983e9e94f82eebfabbb99139c31847ff61998ce54b14` |
| Compilação | rodada 51940592048 do repositório bw-estudio |
| O que tem dentro | mesa (2.x), rotas de som (3.9b), Ajustar imagem (3.11a), Vídeos (3.6), PIP e Vinheta (3.7) |

Não instala nada: é só descompactar numa pasta nova. Não lê nem mexe nas cenas, perfis e chaves do OBS e do vMix. Não transmite nada (não há chave de transmissão no teste).

## Antes de começar
Uma câmera chegando ao notebook (placa de captura ou ATEM por USB), 2 vídeos seus com som, a sua vinheta (se tiver uma com transparência, melhor) e um fone.

## Os 10 passos
Em cada passo, a pergunta é só: **vi (ou ouvi) o que está escrito?** Se não, anote o número do passo e o que apareceu.

1. **Abrir.** Descompacte, entre em `bin\64bit` e abra `bw-estudio.exe`. *Vê:* a mesa do BW, em português, sem o nome do OBS.
2. **Câmera.** Toque em **Adicionar fonte** e escolha a câmera. *Vê:* a imagem da câmera num quadro da mesa, andando.
3. **Corte.** Toque no quadro da câmera (vai para a prévia) e em **Cortar**. *Vê:* a câmera no quadro "no ar".
4. **Vídeos.** Toque em **Vídeos**, **Adicionar vídeos**, escolha os 2. Toque no quadro "Vídeos" e em **Cortar**. *Vê e ouve:* o primeiro vídeo do começo, com som; quando acaba, entra o segundo **sem piscar preto**. Olhe uma boca falando: **som e imagem juntos?**
5. **Marcar o próximo.** Com um vídeo no ar, marque o outro na lista e toque em **Deixar pronto**. *Vê:* "← próximo" na lista, e **o que está no ar não muda**.
6. **PIP.** Corte para os Vídeos, toque em **PIP**, escolha a câmera. *Vê na telinha:* como vai ficar. Toque em **Pôr o PIP no ar**. *Vê:* a câmera pequena no canto, por cima do vídeo. *Ouve:* só o som do vídeo. Depois **Tirar o PIP do ar**.
7. **Vinheta.** Toque em **Vinheta**, **Escolher arquivo**. Ponha a câmera na prévia e toque em **TROCAR COM VINHETA**. *Vê:* a vinheta passa por cima de tudo e a câmera entra por baixo. Nada fica preso na tela depois.
8. **Ajustar imagem.** Com a câmera na prévia, toque em **Ajustar imagem**, dê zoom e toque em **Aplicar no ar**. *Vê:* o zoom no ar, **sem piscar**.
9. **Rotas.** Toque em **Rotas**, escolha o fone em "Fone" e ligue os Vídeos no Fone. *Ouve:* o vídeo no fone. Desligue e ligue umas 5 vezes: **estala?**
10. **Gravar.** Grave 1 minuto passando por câmera, vídeo, PIP e vinheta. Pare, feche o BW e abra o arquivo gravado. *Vê e ouve:* tudo o que passou, com som. O BW **fechou sozinho**, sem travar.

## O que mandar de volta
Os números dos passos que não saíram como escrito, uma frase sobre cada um e, se der, uma foto da tela. Para o passo 4, diga se a boca parecia adiantada, atrasada ou certa.

## O que este roteiro NÃO prova
Evento de verdade, horas seguidas, transmissão, 3 ou 4 câmeras ao mesmo tempo, telão. Os roteiros compridos (saídas de som por 1 hora com o cabo USB; Ajustar imagem com a câmera de Libras) vêm depois, com o líder.

## O que a bancada sabe e o dono precisa saber antes
- **Saídas Sala, Fone e Telão:** na máquina de prova o som dessas saídas furou em 4 de 7 rodadas de hoje. No passo 9, além de estalo, repare se o som some por um instante.
- **Som e imagem dos vídeos:** na máquina de prova o som sai até 49 ms antes da imagem, mesmo com a correção de 35 ms. O passo 4 é para ver isso no PC de verdade.
- **Vídeo de 60 quadros:** na máquina de prova (sem placa de vídeo) faltaram quadros tocando pela lista. Se algum vídeo seu parecer engasgado, anote qual.
- **Ao abrir de novo um evento salvo,** vai para o ar a fonte que estava na prévia ao fechar. Se for a de Vídeos, o vídeo começa a tocar sozinho. Conhecido, ainda não consertado.
