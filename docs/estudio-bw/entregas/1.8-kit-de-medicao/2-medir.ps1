# Anota processador, memória e placa de vídeo do OBS a cada 5 s.
# Uso: .\2-medir.ps1 -Rodada O1 -Minutos 11     O = oficial, N = nossa; OL e NL = longas
param([Parameter(Mandatory=$true)][ValidatePattern('^(O|N)(\d+|L)$')][string]$Rodada, [double]$Minutos=11, [string]$Pasta='C:\bw-medicao\resultados')
$inv=[Globalization.CultureInfo]::InvariantCulture
New-Item $Pasta -ItemType Directory -Force | Out-Null
$saida=Join-Path $Pasta "$Rodada.csv"
if (Test-Path $saida) { Write-Host "Já existe $saida. Use outro nome ou guarde o antigo."; exit 1 }
$nucleos=(Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
'hora,cpu,memMB,gpu3d,gpuEnc' | Set-Content $saida -Encoding ASCII
$fim=(Get-Date).AddMinutes($Minutos); $n=0
while ((Get-Date) -lt $fim) {
  $p=@(Get-CimInstance Win32_PerfFormattedData_PerfProc_Process -Filter "Name LIKE 'obs%'")
  if ($p.Count -eq 0) { Write-Host 'OBS não está aberto.'; Start-Sleep 5; continue }
  $ids=$p | ForEach-Object { [int]$_.IDProcess }
  $g=@(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^pid_(\d+)_' -and $ids -contains [int]$Matches[1] })
  $cpu=($p | Measure-Object PercentProcessorTime -Sum).Sum/$nucleos
  $mem=($p | Measure-Object PrivateBytes -Sum).Sum/1MB
  $d3=[double]($g | Where-Object { $_.Name -like '*engtype_3D*' } | Measure-Object UtilizationPercentage -Sum).Sum
  $en=[double]($g | Where-Object { $_.Name -like '*engtype_VideoEncode*' } | Measure-Object UtilizationPercentage -Sum).Sum
  [string]::Format($inv,'{0:HH:mm:ss},{1:0.00},{2:0.0},{3:0.0},{4:0.0}',(Get-Date),$cpu,$mem,$d3,$en) | Add-Content $saida -Encoding ASCII
  $n++; Start-Sleep 5
}
Write-Host "Fim: $n medidas em $saida"
