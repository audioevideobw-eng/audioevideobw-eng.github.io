# Mede a mesa do BW Estúdio no PC do dono (2.6). Uso: MEDIR-MESA.bat (cerca de 55 minutos, sozinho).
# B = nossa base sem a mesa · P = mesa parada · T = mesa trocando de formato e cortando a cada 10 s.
# Grava e transmite só para este PC. Não instala, não usa câmera nem microfone e não mexe no OBS nem no vMix instalados.
param([switch]$SoFuncoes, [string]$Base='', [double]$Minutos=6, [string]$Rodadas='B1,P1,T1,T2,P2,B2')
$ErrorActionPreference='Stop'
if (!$Base) { $Base=Split-Path $PSScriptRoot -Parent }
$B0=$Base; $SoF=[bool]$SoFuncoes; $Min0=$Minutos; $Quais=@($Rodadas.Split(',') | ForEach-Object { $_.Trim() })
. (Join-Path $PSScriptRoot 'rodar.ps1') -Modo teste -Quadros 60 -Base $B0
$Res=Join-Path $B0 'resultados-mesa'; $inv=[Globalization.CultureInfo]::InvariantCulture
$Cenas='Palco','Pulpito','Plateia','Celular','Slides','Reuniao','Abertura','Notebook'

function Escreve-Mesa($raiz,$senha,$encoder,[bool]$mesa) {
  Escreve-Config $raiz 60 $Res $Midia $senha $encoder
  $cfg=Join-Path $raiz 'config\obs-studio'
  SemBom (Join-Path $cfg 'user.ini') "[General]`nConfirmOnExit=false`nFirstRun=true`nLanguage=pt-BR`n`n[Basic]`nProfile=BW`nProfileDir=BW`nSceneCollection=mesa`nSceneCollectionFile=mesa`n`n[BWEstudio]`nMesa=$($mesa.ToString().ToLower())`nFormato=0`n"
  $f=Join-Path $Midia 'fundo60.mp4'; $s=Join-Path $Midia 'sincronia60.mp4'
  function Midia($nome,$arq) { @{ id='ffmpeg_source'; versioned_id='ffmpeg_source'; name=$nome; enabled=$true; mixers=255; volume=1.0; settings=@{ local_file=$arq; is_local_file=$true; looping=$true; restart_on_activate=$false; close_when_inactive=$false; hw_decode=$false } } }
  function Item($id,$nome,$x,$y,$e) { @{ id=$id; name=$nome; visible=$true; locked=$false; rot=0.0; align=5; bounds_type=0; pos=@{ x=[double]$x; y=[double]$y }; scale=@{ x=[double]$e; y=[double]$e } } }
  $fontes=@((Midia 'video1' $f),(Midia 'video2' $f),(Midia 'video3' $f),(Midia 'sincronia' $s)); $ordem=@(); $i=0
  foreach ($c in $Cenas) {
    $t="texto $c"; $fontes+=@{ id='text_gdiplus'; versioned_id='text_gdiplus_v3'; name=$t; enabled=$true; mixers=0; settings=@{ text=$c; font=@{ face='Arial'; size=120; flags=0; style='Regular' } } }
    $v="video$(($i % 3)+1)"; $v2="video$((($i+1) % 3)+1)"
    $itens=@((Item 1 $v 0 0 1),(Item 2 $v2 1280 720 0.3333),(Item 3 $t 700 400 1),(Item 4 'sincronia' 0 0 1))
    $fontes+=@{ id='scene'; versioned_id='scene'; name=$c; enabled=$true; mixers=0; settings=@{ id_counter=4; custom_size=$false; items=$itens } }
    $ordem+=@{ name=$c }; $i++
  }
  $col=@{ name='mesa'; current_scene=$Cenas[0]; current_program_scene=$Cenas[0]; scene_order=$ordem; sources=$fontes; transitions=@(); groups=@(); quick_transitions=@(); saved_projectors=@(); modules=@{} }
  SemBom (Join-Path $cfg 'basic\scenes\mesa.json') ($col | ConvertTo-Json -Depth 12)
}
function Perda-Reg($t,$frase) {
  $pior=0.0
  foreach ($m in [regex]::Matches($t,"$frase[^\r\n]*?: (\d+)(?:/(\d+))? \((\d+(?:[.,]\d+)?)%\)")) { $x=[double]::Parse($m.Groups[3].Value.Replace(',','.'),$inv); if ($m.Groups[2].Success -and [double]$m.Groups[2].Value -gt 0) { $x=100*[double]$m.Groups[1].Value/[double]$m.Groups[2].Value }; if ($x -gt $pior) { $pior=$x } }
  $pior
}
function Le-Rodada($k) {
  $h=[ordered]@{ render=$null; codif=$null; rede=$null; cpu=$null; gpu=$null; enc=$null; mem=$null; cresce=$null; arquivo='sem arquivo'; formatos=0; cortes=0 }
  $csv=Join-Path $Res "$k.csv"; $txt=Join-Path $Res "$k.txt"; $mkv=Join-Path $Res "$k.mkv"
  if (Test-Path $csv) { $l=@(Import-Csv $csv); if ($l.Count -ge 20) { $u=$l[10..($l.Count-1)]
    function M($x,$c) { ($x | ForEach-Object { [double]::Parse($_.$c,$inv) } | Measure-Object -Average).Average }
    $h.cpu=M $u 'cpu'; $h.gpu=M $u 'gpu3d'; $h.enc=M $u 'gpuEnc'; $a=M $l[4..9] 'memMB'; $h.mem=M $l[($l.Count-6)..($l.Count-1)] 'memMB'; $h.cresce=$h.mem-$a } }
  if (Test-Path $txt) { $t=[IO.File]::ReadAllText($txt)
    if ($t -match "Output '[^']*file_output[^']*': stopping" -and $t -match "Output '[^']*stream[^']*': stopping") { $h.render=0.0; $tot=[regex]::Match($t,'encoding lag: \d+/(\d+)'); foreach ($m in [regex]::Matches($t,'rendering lag/stalls: (\d+)')) { if ($tot.Success -and [double]$tot.Groups[1].Value -gt 0) { $x=100*[double]$m.Groups[1].Value/[double]$tot.Groups[1].Value; if ($x -gt $h.render) { $h.render=$x } } }; $h.codif=Perda-Reg $t 'number of skipped frames due to encoding lag'; $h.rede=Perda-Reg $t 'Number of dropped frames due to insufficient bandwidth/connection stalls' }
    $h.formatos=[regex]::Matches($t,'\[BW mesa\] formato \d').Count; $h.cortes=[regex]::Matches($t,"\[BW mesa\] no ar: '").Count }
  if (Test-Path $mkv) { $e=Roda 'ffmpeg' "-v error -i `"$mkv`" -f null -"; $h.arquivo= if ($e.Trim()) { 'COM ERRO' } else { 'sim' } }
  $h
}
function Roda($exe,$arg) { $i=New-Object Diagnostics.ProcessStartInfo $exe,$arg; $i.UseShellExecute=$false; $i.CreateNoWindow=$true; $i.RedirectStandardError=$true; $p=[Diagnostics.Process]::Start($i); $t=$p.StandardError.ReadToEnd(); $p.WaitForExit(); $t }
function Relatorio-Mesa($R) {
  # limites definidos pelo líder em 25/12/2026, ANTES de medir
  $K='B1','B2','P1','P2','T1','T2'; $ruim=@(); $nomes=[ordered]@{ render='Desenho perdidos %'; codif='Codificação perdidos %'; rede='Rede perdidos %'; cpu='Processador %'; gpu='Placa 3D %'; enc='Codificador da placa %'; mem='Memória no fim MB'; cresce='Memória que cresceu MB'; formatos='Trocas de formato'; cortes='Trocas no ar'; arquivo='Arquivo abre sem erro' }
  $o=@('# Mesa do BW Estúdio, 60 quadros','',('| Medida | '+($K -join ' | ')+' |'),('|---|'+('---|'*6)))
  foreach ($m in $nomes.Keys) { $o+='| '+$nomes[$m]+' | '+(($K | ForEach-Object { $v=$R[$_][$m]; if ($null -eq $v) { 'sem dado' } elseif ($v -is [string]) { $v } elseif ($m -in 'formatos','cortes') { "$v" } else { ([double]$v).ToString($(if ($m -in 'render','codif','rede') { '0.000' } else { '0.0' }),$inv) } }) -join ' | ')+' |' }
  foreach ($k in $K) {
    foreach ($m in 'render','codif','rede','cpu','gpu','enc','mem') { if ($null -eq $R[$k][$m]) { $ruim+="${k}: sem dado de $($nomes[$m])" } }
    foreach ($m in 'render','codif','rede') { if ($null -ne $R[$k][$m] -and $R[$k][$m] -ge 0.1) { $ruim+="${k}: perdeu 0,1% ou mais em $($nomes[$m])" } }
    if ($R[$k].arquivo -ne 'sim') { $ruim+="${k}: gravação com problema" }
    if ($k -like 'T*' -and ($R[$k].formatos -lt 10 -or $R[$k].cortes -lt 10)) { $ruim+="${k}: a mesa quase não trocou de formato ou não cortou; a rodada não vale" }
  }
  function Me($a,$b,$m) { if ($null -eq $R[$a][$m] -or $null -eq $R[$b][$m]) { $null } else { ([double]$R[$a][$m]+[double]$R[$b][$m])/2 } }
  foreach ($x in @('cpu',8),@('gpu',20)) { $b=Me 'B1' 'B2' $x[0]; foreach ($g in 'P','T') { $v=Me "${g}1" "${g}2" $x[0]; if ($null -ne $b -and $null -ne $v -and $v -gt $b+$x[1]) { $ruim+=[string]::Format($inv,'{0}: {1:0.0} contra {2:0.0} da base; o limite era {3} pontos a mais',$nomes[$x[0]],$v,$b,$x[1]) } } }
  $o+=''; if ($ruim.Count) { $o+='**NÃO PASSOU / INCOMPLETO**'; $o+=@($ruim | ForEach-Object { "- $_" }) } else { $o+='**PASSOU em tudo.**' }
  $o+=''; $o+='B = base sem a mesa · P = mesa parada · T = mesa cortando e trocando de formato. Vídeos no lugar de câmeras: câmera, NDI e Teams de verdade ficam para as etapas seguintes.'; $o
}
if ($SoF) { return }

Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
Add-Type -Namespace BW -Name Mouse -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); [DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f,uint x,uint y,uint d,UIntPtr e);'
[void][BW.Mouse]::SetProcessDPIAware()
function Aperta($idp,$nome) {
  $A=[System.Windows.Automation.AutomationElement]; $c=New-Object System.Windows.Automation.AndCondition((New-Object System.Windows.Automation.PropertyCondition($A::ProcessIdProperty,$idp)),(New-Object System.Windows.Automation.PropertyCondition($A::NameProperty,$nome)))
  $e=$A::RootElement.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$c); if (!$e) { return $false }
  $r=$e.Current.BoundingRectangle; if ($r.IsEmpty) { return $false }
  [void][BW.Mouse]::SetCursorPos([int]($r.X+$r.Width/2),[int]($r.Y+$r.Height/2)); Start-Sleep -Milliseconds 80; [BW.Mouse]::mouse_event(2,0,0,0,[UIntPtr]::Zero); [BW.Mouse]::mouse_event(4,0,0,0,[UIntPtr]::Zero); $true
}
$script:ws=$null; $ct=[Threading.CancellationToken]::None
function Envia($o) { $b=[Text.Encoding]::UTF8.GetBytes(($o | ConvertTo-Json -Depth 8 -Compress)); if (!$script:ws.SendAsync((New-Object 'ArraySegment[byte]' (,$b)),'Text',$true,$ct).Wait(5000)) { throw 'controle não enviou' } }
function Recebe { $buf=New-Object byte[] 65536; $t=$script:ws.ReceiveAsync((New-Object 'ArraySegment[byte]' (,$buf)),$ct); if (!$t.Wait(8000)) { throw 'controle sem resposta' }; [Text.Encoding]::UTF8.GetString($buf,0,$t.Result.Count) | ConvertFrom-Json }
function Pede($tipo,$dados) { $d=@{ requestType=$tipo; requestId=$tipo }; if ($dados) { $d.requestData=$dados }; Envia @{ op=6; d=$d }; $r=Recebe; if (!$r.d.requestStatus.result) { throw "$tipo recusado: $($r.d.requestStatus.comment)" } }
function Liga-Controle($senha) { $script:ws=New-Object Net.WebSockets.ClientWebSocket; if (!$script:ws.ConnectAsync([Uri]'ws://127.0.0.1:4455',$ct).Wait(5000)) { throw 'controle não conectou' }; $ola=Recebe; $id=@{ rpcVersion=1; eventSubscriptions=0 }; if ($ola.d.authentication) { $id.authentication=Resposta-Ws $senha $ola.d.authentication.salt $ola.d.authentication.challenge }; Envia @{ op=1; d=$id }; if ((Recebe).op -ne 2) { throw 'controle não aceitou a senha' } }
function Mede($k,$idp,$fim) {
  $p=Get-CimInstance Win32_PerfFormattedData_PerfProc_Process -Filter "IDProcess=$idp"; if (!$p) { throw "o programa da rodada $k fechou no meio" }
  $g=@(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -ErrorAction SilentlyContinue | Where-Object { $_.Name -like "pid_${idp}_*" })
  $d3=[double]($g | Where-Object { $_.Name -like '*engtype_3D*' } | Measure-Object UtilizationPercentage -Sum).Sum; $en=[double]($g | Where-Object { $_.Name -like '*engtype_VideoEncode*' } | Measure-Object UtilizationPercentage -Sum).Sum
  [string]::Format($inv,'{0:HH:mm:ss},{1:0.00},{2:0.0},{3:0.0},{4:0.0}',(Get-Date),$p.PercentProcessorTime/$script:nucleos,$p.PrivateBytes/1MB,$d3,$en) | Add-Content (Join-Path $Res "$k.csv") -Encoding ASCII
}
function Rodada-Mesa($k,$raiz,$exe,$minutos,$senha) {
  $tipo=$k.Substring(0,1); Diz "Rodada $k ($minutos min)"; $cfg=Join-Path $raiz 'config\obs-studio'; $bin=Join-Path $raiz 'bin\64bit'
  foreach ($x in '.sentinel','safe_mode') { $q=Join-Path $cfg $x; if (Test-Path $q) { Remove-Item $q -Recurse -Force -ErrorAction SilentlyContinue } }
  foreach ($x in 'csv','txt','mkv') { $q=Join-Path $Res "$k.$x"; if (Test-Path $q) { Remove-Item $q -Force } }
  $flv=Join-Path $Res 'rede.flv'; $rx=Start-Process ffmpeg -ArgumentList "-v error -y -listen 1 -i rtmp://127.0.0.1:1935/live/teste -c copy -f flv `"$flv`"" -WindowStyle Hidden -PassThru; Start-Sleep 2
  $p=Start-Process (Join-Path $bin $exe) -WorkingDirectory $bin -ArgumentList '--portable','--multi','--disable-updater','--disable-missing-files-check','--profile','BW','--collection','mesa' -WindowStyle Maximized -PassThru
  try {
    Start-Sleep 18; if ($p.HasExited) { throw "o programa da rodada $k fechou ao abrir" }
    Liga-Controle $senha; Pede 'SetStudioModeEnabled' @{ studioModeEnabled=$true }; Pede 'StartStream' $null; Start-Sleep 2; Pede 'StartRecord' $null; Start-Sleep 5
    'hora,cpu,memMB,gpu3d,gpuEnc' | Set-Content (Join-Path $Res "$k.csv") -Encoding ASCII
    $fim=(Get-Date).AddMinutes($minutos); $n=0; $falhas=0
    while ((Get-Date) -lt $fim) {
      $t=(Get-Date).AddSeconds(5); Mede $k $p.Id
      if ($n % 2 -eq 0) { Pede 'SetCurrentPreviewScene' @{ sceneName=$Cenas[(1+$n/2) % 8] }; if ($tipo -eq 'T') { if (!(Aperta $p.Id ('Programa grande','Mosaico','Corte direto','Lado a lado')[($n/2) % 4])) { $falhas++ } } } elseif ($tipo -ne 'P') { Pede 'TriggerStudioModeTransition' $null }
      $n++; $s=($t-(Get-Date)).TotalMilliseconds; if ($s -gt 0) { Start-Sleep -Milliseconds ([int]$s) }
    }
    if ($falhas) { Diz "Atenção: $falhas trocas de formato não acharam o botão." }
    Pede 'StopStream' $null; Pede 'StopRecord' $null; Start-Sleep 8
  } finally {
    if ($script:ws) { $script:ws.Dispose(); $script:ws=$null }
    if (!$p.HasExited) { [void]$p.CloseMainWindow(); if (!$p.WaitForExit(45000)) { Diz "O programa da rodada $k não fechou sozinho; encerrei."; Stop-Process -Id $p.Id -Force; Start-Sleep 2 } }
    if (!$rx.HasExited) { Stop-Process -Id $rx.Id -Force }; Start-Sleep 1; if (Test-Path $flv) { Remove-Item $flv -Force }
    $log=Get-ChildItem (Join-Path $cfg 'logs\*.txt') -ErrorAction SilentlyContinue | Sort-Object LastWriteTime | Select-Object -Last 1; if ($log) { Copy-Item $log.FullName (Join-Path $Res "$k.txt") -Force }
    $mkv=Get-ChildItem (Join-Path $Res '*.mkv') | Where-Object { $_.BaseName -notmatch '^[BPT][0-9]$' } | Sort-Object LastWriteTime | Select-Object -Last 1; if ($mkv) { Move-Item $mkv.FullName (Join-Path $Res "$k.mkv") -Force }
  }
}

New-Item $Res -ItemType Directory -Force | Out-Null
foreach ($x in 'FIM.txt','ERRO.txt') { $q=Join-Path $Res $x; if (Test-Path $q) { Remove-Item $q -Force } }
Start-Transcript (Join-Path $Res 'andamento.txt') | Out-Null
try {
  try { Add-Type -Namespace BW -Name Acordado -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'; [void][BW.Acordado]::SetThreadExecutionState(2147483651) } catch {}
  if (@(Get-Process obs64,obs32,vMix64,vMix,bw-estudio -ErrorAction SilentlyContinue).Count) { Para 'feche o OBS, o vMix e o BW Estúdio antes. Eu não fecho programa seu.' }
  $bat=@(Get-CimInstance Win32_Battery -ErrorAction SilentlyContinue); if ($bat.Count -and $bat[0].BatteryStatus -eq 1) { Para 'o notebook está na bateria. Ligue na tomada.' }
  $livre=(Get-PSDrive ((Resolve-Path $Base).Drive.Name)).Free/1GB; if ($livre -lt 15) { Para 'precisa de 15 GB livres' }
  $ff=Get-ChildItem (Join-Path $Base 'ffmpeg') -Recurse -Filter ffmpeg.exe | Select-Object -First 1; if (!$ff) { Para 'não achei o FFmpeg em bw-medicao\ffmpeg' }; $env:Path=(Split-Path $ff.FullName -Parent)+';'+$env:Path
  foreach ($x in 'fundo60.mp4','sincronia60.mp4') { if (!(Test-Path (Join-Path $Midia $x))) { Para "falta $x em bw-medicao\midia" } }
  # o pacote: só vale o que bater com o hash que o líder conferiu
  $sha=([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'pacote-bw.txt'))).Trim().ToLower(); if ($sha -notmatch '^[0-9a-f]{64}$') { Para 'o líder ainda não liberou o pacote para medir' }
  $bw=Join-Path $Base ('bw-'+$sha.Substring(0,8)); $exe=Join-Path $bw 'bin\64bit\bw-estudio.exe'
  if (!(Test-Path $exe)) {
    $zip=$null
    foreach ($c in @(Get-ChildItem $Bx,(Join-Path $env:USERPROFILE 'Downloads') -Filter '*bw-estudio*.zip' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending)) {
      if ((Hash $c.FullName) -eq $sha) { $zip=$c.FullName; break }
      $tmp=Join-Path $Bx 'bw-aberto'; if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }; New-Item $tmp -ItemType Directory | Out-Null; & tar.exe -xf $c.FullName -C $tmp
      foreach ($i in @(Get-ChildItem $tmp -Recurse -Filter '*.zip')) { if ((Hash $i.FullName) -eq $sha) { $zip=$i.FullName } }; if ($zip) { break }
    }
    if (!$zip) { Para 'não achei em Downloads o pacote bw-estudio que o líder conferiu' }
    New-Item $bw -ItemType Directory -Force | Out-Null; & tar.exe -xf $zip -C $bw; if (!(Test-Path $exe)) { Para 'o pacote não tem bw-estudio.exe em bin\64bit' }
  }
  $nossa=Join-Path $Base 'nossa'; if (!(Test-Path (Join-Path $nossa 'bin\64bit\obs64.exe'))) { Para 'não achei a base em bw-medicao\nossa' }
  $script:nucleos=(Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
  $encoder= if (@(Get-CimInstance Win32_VideoController | Where-Object { $_.Name -match 'NVIDIA' }).Count) { 'nvenc' } else { 'x264' }
  $senha=[Guid]::NewGuid().ToString('N'); Escreve-Mesa $nossa $senha $encoder $false; Escreve-Mesa $bw $senha $encoder $true
  Diz 'NÃO mexa no mouse nem no teclado até aparecer "Terminou". O teste clica sozinho na mesa.'; Start-Sleep 8
  foreach ($k in $Quais) { if ($k -like 'B*') { Rodada-Mesa $k $nossa 'obs64.exe' $Min0 $senha } else { Rodada-Mesa $k $bw 'bw-estudio.exe' $Min0 $senha }; Diz 'Descanso de 90 segundos.'; Start-Sleep 90 }
  Diz 'Montando o relatório...'; $R=@{}; foreach ($k in 'B1','B2','P1','P2','T1','T2') { $R[$k]=Le-Rodada $k }
  $rel=Relatorio-Mesa $R; [IO.File]::WriteAllLines((Join-Path $Res 'relatorio-mesa.md'),[string[]]$rel,(New-Object Text.UTF8Encoding $true)); $rel | ForEach-Object { Write-Host $_ }
  SemBom (Join-Path $Res 'FIM.txt') 'ok'
} catch { Diz "ERRO: $($_.Exception.Message)"; SemBom (Join-Path $Res 'ERRO.txt') $_.Exception.Message
} finally { try { [void][BW.Acordado]::SetThreadExecutionState(2147483648) } catch {}; Stop-Transcript | Out-Null }
