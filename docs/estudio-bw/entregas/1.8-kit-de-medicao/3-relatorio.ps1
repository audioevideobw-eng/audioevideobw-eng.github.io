# Lê resultados\<rodada>.csv, .txt (registro do OBS) e .mkv, monta a tabela e diz se passou.
# Uso: .\3-relatorio.ps1 -Quadros 30
param([string]$Pasta='C:\bw-medicao\resultados', [int]$Quadros=30)
$ErrorActionPreference='Continue'
$inv=[Globalization.CultureInfo]::InvariantCulture
function N($t) { [double]::Parse([string]$t,$inv) }
function F($v,$c='0.00') { if ($null -eq $v) { 'sem dado' } else { ([double]$v).ToString($c,$inv) } }
function Media($l) { $l=@($l | Where-Object { $null -ne $_ }); if ($l.Count) { ($l | Measure-Object -Average).Average } else { $null } }
function Perda($txt,$frase,$saida) {
  $pior=0.0
  foreach ($m in [regex]::Matches($txt,"Output '($saida)': $frase[^\r\n]*?: (\d+) \(")) {
    $nome=[regex]::Escape($m.Groups[1].Value); $tot=0
    $linha= if ($frase -like '*lagged*') { "Output '$nome': Total drawn frames: (\d+)(?: \((\d+) attempted\))?" } else { "Output '$nome': Total frames output: (\d+)(?: \((\d+) attempted\))?" }
    $t=[regex]::Match($txt.Substring(0,$m.Index),$linha,'RightToLeft')
    if ($t.Success) { $tot= if ($t.Groups[2].Success) { [double]$t.Groups[2].Value } else { [double]$t.Groups[1].Value } }
    if ($tot -gt 0) { $x=100*[double]$m.Groups[2].Value/$tot; if ($x -gt $pior) { $pior=$x } }
  }
  $pior
}
function Sincronia($arq,[string[]]$corte) {
  $o=(& ffmpeg -hide_banner @corte -i $arq -copyts -vf 'crop=300:160:0:0,blackdetect=d=0.5:pix_th=0.10' -af 'silencedetect=noise=-30dB:d=0.5' -f null - 2>&1 | ForEach-Object { "$_" }) -join "`n"
  $v=@([regex]::Matches($o,'black_end:([\d.]+)') | ForEach-Object { N $_.Groups[1].Value })
  $a=@([regex]::Matches($o,'silence_end: ([\d.]+)') | ForEach-Object { N $_.Groups[1].Value })
  $d=@()
  # o clarão se repete a cada 5 s: o último par do trecho é o corte, não um clarão
  if ($v.Count -gt 1) { $v=$v[0..($v.Count-2)] }
  foreach ($x in $v) { $y=$a | Sort-Object { [math]::Abs($_-$x) } | Select-Object -First 1; if ($null -ne $y -and [math]::Abs($y-$x) -lt 1) { $d+=1000*($y-$x) } }
  if ($d.Count -lt 5) { $null } else { Media $d }
}
$R=@{}
foreach ($csv in Get-ChildItem (Join-Path $Pasta '*.csv')) {
  $k=$csv.BaseName; if ($k -notmatch '^(O|N)(\d+|L)$') { continue }
  Write-Host "Lendo $k..."
  $h=[ordered]@{ render=$null; codif=$null; rede=$null; cpu=$null; gpu=$null; enc=$null; mem1=$null; mem2=$null; sync1=$null; sync2=$null; dur=$null; qps=$null; arquivo='sem arquivo' }
  $L=@(Import-Csv $csv.FullName)
  if ($L.Count -ge 24) {
    $u=$L[12..($L.Count-1)]
    $h.cpu=Media ($u | ForEach-Object { N $_.cpu }); $h.gpu=Media ($u | ForEach-Object { N $_.gpu3d }); $h.enc=Media ($u | ForEach-Object { N $_.gpuEnc })
    $h.mem1=Media ($L[0..11] | ForEach-Object { N $_.memMB }); $h.mem2=Media ($L[($L.Count-12)..($L.Count-1)] | ForEach-Object { N $_.memMB })
  }
  $log=Join-Path $Pasta "$k.txt"
  if (Test-Path $log) {
    $t=[IO.File]::ReadAllText($log)
    if ($t -notmatch 'Portable mode: true') { Write-Host "ATENÇÃO ${k}: o registro não mostra modo portátil." }
    # sem a linha de perda vale 0, mas só se a gravação e a transmissão terminaram direito
    if ($t -match "Output '[^']*file_output[^']*': stopping" -and $t -match "Output '[^']*stream[^']*': stopping") {
      $h.render=Perda $t 'Number of lagged frames due to rendering lag/stalls' "[^']+"
      $h.rede=Perda $t 'Number of dropped frames due to insufficient bandwidth/connection stalls' "[^']*stream[^']*"
      $h.codif=0.0
      foreach ($m in [regex]::Matches($t,'number of skipped frames due to encoding lag: (\d+)/(\d+)')) { if ([double]$m.Groups[2].Value -gt 0) { $x=100*[double]$m.Groups[1].Value/[double]$m.Groups[2].Value; if ($x -gt $h.codif) { $h.codif=$x } } }
    }
    if ($t -match 'Max audio buffering reached') { Write-Host "ATENÇÃO ${k}: o som chegou ao limite de espera." }
  }
  $mkv=Join-Path $Pasta "$k.mkv"
  if (Test-Path $mkv) {
    $h.dur=N ((& ffprobe -v error -show_entries format=duration -of csv=p=0 $mkv) | Select-Object -First 1)
    $q=N (((& ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $mkv) | Select-Object -First 1).Trim(','))
    $h.qps=$q/$h.dur
    $e=@(& ffmpeg -v error -i $mkv -f null - 2>&1)
    $h.arquivo= if ($e.Count -eq 0) { 'sim' } else { 'COM ERRO' }
    $h.sync1=Sincronia $mkv @('-t','60'); $h.sync2=Sincronia $mkv @('-sseof','-60')
  }
  $R[$k]=$h
}
$C=@('O1','O2','O3','N1','N2','N3','OL','NL'); $motivos=@()
$nomes=[ordered]@{ render='Renderização perdidos %'; codif='Codificação perdidos %'; rede='Rede perdidos %'; cpu='CPU média %'; gpu='GPU 3D %'; enc='GPU codificador %'; mem1='Memória 1º min MB'; mem2='Memória último min MB'; sync1='Sincronia começo ms'; sync2='Sincronia fim ms'; dur='Duração s'; qps='Quadros por segundo'; arquivo='Arquivo abre sem erro' }
$md=@("# Medição em $Quadros quadros",'',('| Medida | '+($C -join ' | ')+' |'),('|---|'+('---|'*$C.Count)))
foreach ($m in $nomes.Keys) { $md+='| '+$nomes[$m]+' | '+(($C | ForEach-Object { if (!$R.ContainsKey($_)) { '' } elseif ($m -eq 'arquivo') { $R[$_][$m] } else { F $R[$_][$m] $(if ($m -in 'render','codif','rede') { '0.000' } else { '0.0' }) } }) -join ' | ')+' |' }
foreach ($k in $C) { if (!$R.ContainsKey($k)) { $motivos+="falta a rodada $k" } else { foreach ($m in $nomes.Keys) { if ($null -eq $R[$k][$m]) { $motivos+="${k}: sem dado de $($nomes[$m])" } } } }
if (!$motivos.Count) {
  foreach ($k in $C) {
    foreach ($m in 'render','codif','rede') { if ($R[$k][$m] -ge 0.1) { $motivos+= if ($k -like 'O*') { "$k (oficial) já perde 0,1% ou mais em $($nomes[$m]): corrigir o PC ou os ajustes e recomeçar" } else { "$k perde 0,1% ou mais em $($nomes[$m])" } } }
    if ($R[$k].arquivo -ne 'sim') { $motivos+="$k tem arquivo com erro" }
    if ([math]::Abs($R[$k].qps-$Quadros) -gt 0.1) { $motivos+="$k gravou $(F $R[$k].qps) quadros por segundo" }
    if ([math]::Abs($R[$k].sync2-$R[$k].sync1) -gt 1000/$Quadros) { $motivos+="$k perde sincronia ao longo do tempo" }
  }
  # folga mínima definida pelo líder antes de medir: 1 ponto de CPU/GPU, 5% de memória, 5 ms
  $folga={ param($m,$media) switch -Regex ($m) { '^(cpu|gpu|enc)$' { 1 } '^(mem2|cresce)$' { 0.05*(Media @($R.O1.mem2,$R.O2.mem2,$R.O3.mem2)) } '^sync' { 5 } default { 0.01 } } }
  $val={ param($k,$m) if ($m -eq 'cresce') { $R[$k].mem2-$R[$k].mem1 } else { $R[$k][$m] } }
  foreach ($m in 'render','codif','rede','cpu','gpu','enc','mem2','cresce','sync1','sync2') {
    $o=@('O1','O2','O3' | ForEach-Object { & $val $_ $m }); $n=@('N1','N2','N3' | ForEach-Object { & $val $_ $m })
    $s=$o | Measure-Object -Minimum -Maximum; $var=[math]::Max($s.Maximum-$s.Minimum,(& $folga $m))
    $rot= if ($m -eq 'cresce') { 'Crescimento da memória MB' } else { $nomes[$m] }
    if ($m -like 'sync*') { if ([math]::Abs((Media $n)-(Media $o)) -gt $var) { $motivos+="média nossa diferente da oficial em $rot" }; if ([math]::Abs((& $val 'NL' $m)-(& $val 'OL' $m)) -gt $var) { $motivos+="rodada longa diferente da oficial em $rot" } }
    else { if ((Media $n) -gt (Media $o)+$var) { $motivos+="média nossa pior que a oficial em ${rot}: $(F (Media $n)) contra $(F (Media $o)), folga $(F $var)" }; if ((& $val 'NL' $m) -gt (& $val 'OL' $m)+$var) { $motivos+="rodada longa pior que a oficial em $rot" } }
  }
}
$md+=''
if ($motivos.Count) { $md+='**NÃO PASSOU / INCOMPLETO**'; $md+=$motivos | ForEach-Object { "- $_" } } else { $md+='**PASSOU em tudo.**' }
$dest=Join-Path $Pasta "relatorio-$Quadros.md"
[IO.File]::WriteAllLines($dest,[string[]]$md,(New-Object Text.UTF8Encoding $true))
$md | ForEach-Object { Write-Host $_ }
Write-Host "Salvo em $dest"
