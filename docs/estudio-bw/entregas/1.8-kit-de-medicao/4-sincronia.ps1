# Mede clarão x bipe do começo ao fim de cada gravação (uma linha a cada 5 s).
param([string]$Pasta='resultados')
$p=Split-Path $PSScriptRoot -Parent; $r=Join-Path $p $Pasta
$env:Path=(Join-Path $p 'ffmpeg\ffmpeg-master-latest-win64-gpl\bin')+';'+$env:Path
$ErrorActionPreference='Continue'
foreach ($k in 'O1','O2','O3','N1','N2','N3','OL','NL') {
  $o=& ffmpeg -hide_banner -nostats -threads 4 -i (Join-Path $r "$k.mkv") -vf 'crop=300:160:0:0,blackdetect=d=0.5:pix_th=0.10' -af 'silencedetect=noise=-30dB:d=0.5' -f null - 2>&1 | ForEach-Object { "$_" } | Where-Object { $_ -match 'black_|silence_|Error|error' }
  [IO.File]::WriteAllLines((Join-Path $r "sincronia-$k.txt"),[string[]]$o)
  Write-Host "$k pronto"
}
[IO.File]::WriteAllText((Join-Path $r 'sincronia-FIM.txt'),'fim')
