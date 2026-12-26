# BW Estudio · 3.9b-2 · Le o ultimo registro do BW e separa as linhas das saidas de som.
# So LE. Nao abre, nao instala e nao altera nada. Nao toca em OBS nem em vMix.
# Resultado: resultado-saidas.txt na Area de Trabalho, com os nomes dos aparelhos trocados por numeros.
$ErrorActionPreference = 'Stop'
$pasta = Join-Path $env:APPDATA 'bw-estudio\obs-studio\logs'
if (-not (Test-Path $pasta)) { Write-Host 'Nao achei a pasta de registros do BW. O BW ja foi aberto neste PC?'; Read-Host 'Enter para sair'; exit 1 }
$ultimo = Get-ChildItem $pasta -Filter *.txt | Sort-Object LastWriteTime | Select-Object -Last 1
$linhas = Get-Content $ultimo.FullName -Encoding UTF8 | Where-Object { $_ -match '\[BW saidas\]|\[BW rotas\] motor ligado' }
$nomes = @{}
$saida = foreach ($l in $linhas) {
    if ($l -match "em '([^']*)' \(a ") {
        $n = $Matches[1]
        if (-not $nomes.ContainsKey($n)) { $nomes[$n] = "aparelho $($nomes.Count + 1)" }
        $l = $l.Replace("'$n'", "'$($nomes[$n])'")
    }
    $l
}
$destino = Join-Path ([Environment]::GetFolderPath('Desktop')) 'resultado-saidas.txt'
$cabecalho = @(
    "BW Estudio · saidas de som · registro de $($ultimo.LastWriteTime.ToString('dd/MM/yyyy HH:mm'))",
    "tocando: $(@($saida | Where-Object { $_ -match 'tocando em' }).Count) · sumiu: $(@($saida | Where-Object { $_ -match 'o aparelho sumiu' }).Count) · de volta: $(@($saida | Where-Object { $_ -match 'aparelho de volta' }).Count)",
    ''
)
($cabecalho + $saida) | Set-Content $destino -Encoding UTF8
Write-Host "Pronto: $destino"
Read-Host 'Enter para sair'
