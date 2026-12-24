# 1.8 Kit de medição (LÍDER) · 24/12/2026
Deixa pronto o trabalho da medição OBS oficial × nossa compilação. O passo a passo dos programas (modo portátil, cena, receptor local) continua em ../1.7-roteiro-de-medicao.md. **Só rodar no PC do dono com o "sim" dele.**

| Arquivo | O que faz |
|---|---|
| 1-gerar-midia.ps1 | cria os vídeos de teste em 30 ou 60 quadros |
| 2-medir.ps1 | anota processador, memória e placa de vídeo a cada 5 s |
| 3-relatorio.ps1 | lê tudo, monta a tabela e escreve PASSOU ou o motivo |

## Caminho automático (preferido)
`ENSAIO.bat` (2 rodadas de 1 min, confere se tudo funciona) e depois `MEDIR-TUDO.bat` (8 rodadas, cerca de 3h30, sem ninguém mexer). Os dois chamam `rodar.ps1`, que:
- confere tomada, disco e se OBS/vMix do dono estão fechados (não fecha nada dele);
- baixa o OBS oficial e o FFmpeg e confere os hashes; acha o nosso pacote em Downloads e confere com o hash do diário;
- compara os dois pacotes arquivo por arquivo em `resultados\comparacao.txt` (isto fecha a prova da 1.6);
- escreve a MESMA configuração portátil nos dois (cena, perfil, transmissão só para 127.0.0.1) e roda O1 N1 N2 O2 O3 N3 OL NL;
- para a gravação pelo controle embutido do OBS (senha sorteada na hora, só neste PC) e monta o relatório.
Pasta: `<base>\kit` (estes arquivos); o resto é criado ao lado. Andamento em `resultados\andamento-*.txt`.
Se o Windows perguntar sobre firewall: cancelar. A transmissão é só dentro do próprio PC.

## Uso manual (reserva)
Rodar com `powershell -ExecutionPolicy Bypass -File .\nome.ps1 ...`, que não muda ajuste do Windows. O ffmpeg em ZIP precisa estar no PATH só daquela janela: `$env:Path += ';C:\bw-medicao\ffmpeg\bin'`.
1. `.\1-gerar-midia.ps1 -Quadros 30`
2. ENSAIO de 1 min: `.\2-medir.ps1 -Rodada O9 -Minutos 1`. Conferir se as quatro colunas têm número; apagar o O9.
3. Cada rodada: `.\2-medir.ps1 -Rodada O1 -Minutos 11` (longas: `OL` e `NL`, 61 min). Guardar em `resultados` com o mesmo nome: `O1.csv`, `O1.txt` (registro do OBS), `O1.mkv` (gravação).
4. `.\3-relatorio.ps1 -Quadros 30`

Se der, repetir a série em 60 quadros em outra pasta (`-Pasta`). O dono usa os dois.
A folga mínima já está fixada no relatório, antes de medir: 1 ponto de CPU/GPU, 5% de memória, 5 ms. Não mexer depois de ver números.
Ajuste que pesa: a nossa compilação não tem a prioridade de placa de vídeo do oficial. Se perder só em renderização ou GPU, é o primeiro suspeito (CONFERENCIA, ponto 9).

## Testado e não testado
- Testado em Linux, PowerShell 7.7.1 e FFmpeg 6.1.1, com rodadas SIMULADAS: tudo igual dá PASSOU. Pegou perda de renderização, codificação e rede, som atrasado 80 ms (mediu 80), rodada sem registro e gravação cortada no meio.
- `rodar.ps1`: conferidos aqui a escrita, os arquivos de configuração gerados, a comparação de pastas e a senha do controle (bate com o exemplo da documentação do obs-websocket). NUNCA rodou com um OBS de verdade: o ENSAIO é o primeiro teste real.
- NÃO testado: Windows, PowerShell 5.1, e o `2-medir.ps1` funcionando (só a escrita foi conferida). Por isso o ensaio do passo 2 é obrigatório.
