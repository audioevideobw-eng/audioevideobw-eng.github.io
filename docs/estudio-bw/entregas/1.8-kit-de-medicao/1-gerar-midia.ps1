# Cria os vídeos de teste. Uso: .\1-gerar-midia.ps1 -Quadros 30   (ou 60)
param([ValidateSet(30,60)][int]$Quadros=30, [string]$Pasta='C:\bw-medicao\midia', [int]$Segundos=4000)
$ErrorActionPreference='Continue'
if (!(Get-Command ffmpeg -ErrorAction SilentlyContinue)) { Write-Host 'Falta o ffmpeg nesta janela (ver LEIA).'; exit 1 }
New-Item $Pasta -ItemType Directory -Force | Out-Null
$f=Join-Path $Pasta "fundo$Quadros.mp4"; $s=Join-Path $Pasta "sincronia$Quadros.mp4"
& ffmpeg -v error -y -f lavfi -i "testsrc2=size=1920x1080:rate=${Quadros}:duration=60" -c:v libx264 -preset veryfast -crf 18 -g ($Quadros*2) -pix_fmt yuv420p $f
& ffmpeg -v error -y -f lavfi -i "color=black:size=320x180:rate=${Quadros}:duration=$Segundos,drawbox=color=white:t=fill:enable='lt(mod(t\,5)\,0.1)'" -f lavfi -i "aevalsrc='if(lt(mod(t,5),0.1),0.5*sin(2*PI*1000*t),0)':s=48000:d=$Segundos" -c:v libx264 -preset veryfast -pix_fmt yuv420p -g $Quadros -c:a aac -b:a 192k $s
if ((Test-Path $f) -and (Test-Path $s)) { Write-Host "Pronto: $f e $s" } else { Write-Host 'Não deu certo.'; exit 1 }
