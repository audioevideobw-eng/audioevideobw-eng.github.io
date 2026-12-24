# 1.8 Kit de medição (LÍDER) · 24/12/2026
Deixa pronto o trabalho da medição OBS oficial × nossa compilação. O passo a passo dos programas (modo portátil, cena, receptor local) continua em ../1.7-roteiro-de-medicao.md. **Só rodar no PC do dono com o "sim" dele.**

| Arquivo | O que faz |
|---|---|
| 1-gerar-midia.ps1 | cria os vídeos de teste em 30 ou 60 quadros |
| 2-medir.ps1 | anota processador, memória e placa de vídeo a cada 5 s |
| 3-relatorio.ps1 | lê tudo, monta a tabela e escreve PASSOU ou o motivo |

## Uso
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
- NÃO testado: Windows, PowerShell 5.1, e o `2-medir.ps1` funcionando (só a escrita foi conferida). Por isso o ensaio do passo 2 é obrigatório.
