# Prova das rotas de som (3.9a), parte 1: dois programas tocando ao mesmo tempo, separados por processo, em misturas independentes.
# Uso: ROTAS.bat (cerca de 3 minutos). Usa a cópia de teste do OBS oficial que já está em bw-medicao.
# Não grava microfone, não transmite, não instala nada e não mexe no OBS nem no vMix instalados.
param([switch]$SoFuncoes, [string]$Base='')
$ErrorActionPreference='Stop'
if (!$Base) { $Base=Split-Path $PSScriptRoot -Parent }
. (Join-Path $PSScriptRoot 'rodar.ps1') -Modo teste -Base $Base
$Res=Join-Path $Base 'resultados-rotas'
$inv=[Globalization.CultureInfo]::InvariantCulture

function Roda($exe,$argumentos) {
  $i=New-Object Diagnostics.ProcessStartInfo $exe,$argumentos; $i.UseShellExecute=$false; $i.CreateNoWindow=$true; $i.RedirectStandardError=$true
  $p=[Diagnostics.Process]::Start($i); $t=$p.StandardError.ReadToEnd(); $p.WaitForExit(); $t
}
function Nivel($arq,$faixa,$hz,$de,$ate) {
  # volume médio, em dB, de um tom dentro de uma faixa de som e de um trecho
  $f="bandpass=f=${hz}:width_type=h:w=40,bandpass=f=${hz}:width_type=h:w=40,bandpass=f=${hz}:width_type=h:w=40,bandpass=f=${hz}:width_type=h:w=40,volumedetect"
  $t=Roda 'ffmpeg' "-hide_banner -nostats -ss $de -to $ate -i `"$arq`" -map 0:a:$($faixa-1) -af $f -f null -"
  $m=[regex]::Match($t,'mean_volume:\s*(-?[\d.]+|-inf) dB'); if (!$m.Success) { throw "não li a faixa $faixa" }
  if ($m.Groups[1].Value -eq '-inf') { -120.0 } else { [double]::Parse($m.Groups[1].Value,$inv) }
}
function Relatorio-Rotas($arq,$ini) {
  # A = tom da "reunião" (440 Hz); B = tom do "YouTube" (1000 Hz)
  $o=@('# Prova das rotas, parte 1',''); $ruim=0
  $casos=@(
    @('Controle: som do PC inteiro ouve a reunião',4,440,5,25,$true), @('Controle: som do PC inteiro ouve o YouTube',4,1000,5,25,$true),
    @('Gravação tem a reunião',1,440,5,25,$true), @('Gravação NÃO tem o YouTube',1,1000,5,25,$false),
    @('Fone tem o YouTube',3,1000,5,25,$true), @('Fone NÃO tem a reunião',3,440,5,25,$false),
    @('Reunião desligada só na gravação: sumiu dela',1,440,33,38,$false), @('... e continuou na transmissão',2,440,33,38,$true),
    @('Reunião religada na gravação: voltou',1,440,45,55,$true),
    @('Programa da reunião fechou e abriu de novo: som voltou',2,440,75,85,$true))
  $o+='| Prova | Faixa | Nível (dB) | Resultado |'; $o+='|---|---|---|---|'
  foreach ($c in $casos) {
    $v=Nivel $arq $c[1] $c[2] ($c[3]+$ini) ($c[4]+$ini); $ok= if ($c[5]) { $v -gt -55 } else { $v -lt -75 }
    if (!$ok) { $ruim++ }
    $o+=[string]::Format($inv,'| {0} | {1} | {2:0.0} | {3} |',$c[0],$c[1],$v,$(if ($ok) { 'ok' } else { 'NÃO PASSOU' }))
  }
  $o+=''; $o+= if ($ruim) { "**NÃO PASSOU: $ruim de $($casos.Count).**" } else { "**PASSOU: $($casos.Count) de $($casos.Count).**" }
  $o+=''; $o+='Tem som: acima de -55 dB. Não tem: abaixo de -75 dB. Não prova Zoom, Teams, navegador nem interface de verdade: isso é a parte 2.'
  $o
}
if ($SoFuncoes) { return }

function Escreve-Rotas($raiz,$senha) {
  Escreve-Config $raiz 30 $Res $Midia $senha 'x264'
  $cfg=Join-Path $raiz 'config\obs-studio'
  SemBom (Join-Path $cfg 'basic\profiles\ROTAS\basic.ini') "[General]`nName=ROTAS`n`n[Video]`nBaseCX=1280`nBaseCY=720`nOutputCX=1280`nOutputCY=720`nFPSType=0`nFPSCommon=30`n`n[Audio]`nSampleRate=48000`nChannelSetup=Stereo`n`n[Output]`nMode=Advanced`n`n[AdvOut]`nEncoder=obs_x264`nRecType=Standard`nRecFilePath=$($Res.Replace('\','/'))`nRecFormat2=mkv`nRecEncoder=none`nRecTracks=15`n"
  function App($nome,$titulo,$mix) { @{ id='wasapi_process_output_capture'; versioned_id='wasapi_process_output_capture'; name=$nome; enabled=$true; mixers=$mix; volume=1.0; settings=@{ window="${titulo}:SDL_app:ffplay.exe"; priority=1 } } }
  function It($id,$nome) { @{ id=$id; name=$nome; visible=$true; locked=$false; rot=0.0; align=5; bounds_type=0; pos=@{ x=0.0; y=0.0 }; scale=@{ x=1.0; y=1.0 } } }
  $pc=@{ id='wasapi_output_capture'; versioned_id='wasapi_output_capture'; name='pc inteiro'; enabled=$true; mixers=8; volume=1.0; settings=@{ device_id='default' } }
  $cena=@{ id='scene'; versioned_id='scene'; name='rotas'; enabled=$true; mixers=0; settings=@{ id_counter=3; custom_size=$false; items=@((It 1 'reuniao'),(It 2 'youtube'),(It 3 'pc inteiro')) } }
  $col=@{ name='rotas'; current_scene='rotas'; current_program_scene='rotas'; scene_order=@(@{ name='rotas' }); sources=@((App 'reuniao' 'BW SOM REUNIAO' 3),(App 'youtube' 'BW SOM YOUTUBE' 4),$pc,$cena); transitions=@(); groups=@(); quick_transitions=@(); saved_projectors=@(); modules=@{} }
  SemBom (Join-Path $cfg 'basic\scenes\rotas.json') ($col | ConvertTo-Json -Depth 12)
}
function Toca($titulo,$hz,$x) { Start-Process ffplay -ArgumentList "-loglevel quiet -f lavfi -i sine=frequency=${hz}:sample_rate=48000,volume=0.8 -showmode waves -x 320 -y 120 -left $x -top 80 -window_title `"$titulo`"" -PassThru }
$script:ws=$null; $ct=[Threading.CancellationToken]::None
function Envia($o) { $b=[Text.Encoding]::UTF8.GetBytes(($o | ConvertTo-Json -Depth 8 -Compress)); if (!$script:ws.SendAsync((New-Object 'ArraySegment[byte]' (,$b)),'Text',$true,$ct).Wait(5000)) { throw 'controle não enviou' } }
function Recebe { $buf=New-Object byte[] 65536; $t=$script:ws.ReceiveAsync((New-Object 'ArraySegment[byte]' (,$buf)),$ct); if (!$t.Wait(8000)) { throw 'controle sem resposta' }; [Text.Encoding]::UTF8.GetString($buf,0,$t.Result.Count) | ConvertFrom-Json }
function Pede($tipo,$dados) { $d=@{ requestType=$tipo; requestId=$tipo }; if ($dados) { $d.requestData=$dados }; Envia @{ op=6; d=$d }; $r=Recebe; if (!$r.d.requestStatus.result) { throw "$tipo recusado: $($r.d.requestStatus.comment)" }; $r.d.responseData }
function Liga-Controle($senha) {
  $script:ws=New-Object Net.WebSockets.ClientWebSocket
  if (!$script:ws.ConnectAsync([Uri]'ws://127.0.0.1:4455',$ct).Wait(5000)) { throw 'controle não conectou' }
  $ola=Recebe; $id=@{ rpcVersion=1; eventSubscriptions=0 }
  if ($ola.d.authentication) { $id.authentication=Resposta-Ws $senha $ola.d.authentication.salt $ola.d.authentication.challenge }
  Envia @{ op=1; d=$id }; $r=Recebe; if ($r.op -ne 2) { throw 'controle não aceitou a senha' }
}

New-Item $Res,$Midia -ItemType Directory -Force | Out-Null
foreach ($x in 'FIM.txt','ERRO.txt','rotas.mkv','relatorio-rotas.md','obs.txt') { $q=Join-Path $Res $x; if (Test-Path $q) { Remove-Item $q -Force } }
Start-Transcript (Join-Path $Res 'andamento.txt') | Out-Null
$obs=$null; $a=$null; $b=$null
try {
  if (@(Get-Process obs64,obs32,vMix64,vMix -ErrorAction SilentlyContinue).Count) { Para 'feche o OBS e o vMix antes. Eu não fecho programa seu.' }
  $raiz=Join-Path $Base 'oficial'; $bin=Join-Path $raiz 'bin\64bit'
  if (!(Test-Path (Join-Path $bin 'obs64.exe'))) { Para 'não achei a cópia de teste do OBS em bw-medicao\oficial' }
  $ff=Get-ChildItem (Join-Path $Base 'ffmpeg') -Recurse -Filter ffplay.exe | Select-Object -First 1; if (!$ff) { Para 'não achei o ffplay em bw-medicao\ffmpeg' }
  $env:Path=(Split-Path $ff.FullName -Parent)+';'+$env:Path
  $senha=[Guid]::NewGuid().ToString('N'); Escreve-Rotas $raiz $senha
  Diz 'Vão tocar dois tons por 2 minutos. Pode baixar o som da caixa, mas não deixe o Windows no mudo.'
  $a=Toca 'BW SOM REUNIAO' 440 80; $b=Toca 'BW SOM YOUTUBE' 1000 440; Start-Sleep 4
  if ($a.HasExited -or $b.HasExited) { Para 'o tocador de teste fechou sozinho (há alguma saída de som ligada?)' }
  $cfg=Join-Path $raiz 'config\obs-studio'; foreach ($x in '.sentinel','safe_mode') { $q=Join-Path $cfg $x; if (Test-Path $q) { Remove-Item $q -Recurse -Force -ErrorAction SilentlyContinue } }
  $obs=Start-Process (Join-Path $bin 'obs64.exe') -WorkingDirectory $bin -ArgumentList @('--portable','--multi','--disable-updater','--disable-missing-files-check','--profile','ROTAS','--collection','rotas','--scene','rotas') -PassThru
  Start-Sleep 15; if ($obs.HasExited) { Para 'o OBS de teste fechou sozinho' }
  Liga-Controle $senha; [void](Pede 'StartRecord' $null); $t0=Get-Date; Diz 'Gravando.'
  function Ate($s) { $f=$s-((Get-Date)-$t0).TotalSeconds; if ($f -gt 0) { Start-Sleep -Milliseconds ([int]($f*1000)) } }
  Ate 30; [void](Pede 'SetInputAudioTracks' @{ inputName='reuniao'; inputAudioTracks=@{ '1'=$false } }); Diz 'Reunião desligada só na gravação.'
  Ate 41; [void](Pede 'SetInputAudioTracks' @{ inputName='reuniao'; inputAudioTracks=@{ '1'=$true } }); Diz 'Reunião religada.'
  Ate 57; Stop-Process -Id $a.Id -Force; Diz 'Programa da reunião fechado.'
  Ate 62; $a=Toca 'BW SOM REUNIAO' 440 80; Diz 'Programa da reunião aberto de novo.'
  Ate 88; $r=Pede 'StopRecord' $null; Start-Sleep 5; $script:ws.Dispose()
  $mkv=Get-ChildItem (Join-Path $Res '*.mkv') | Sort-Object LastWriteTime | Select-Object -Last 1; if (!$mkv) { Para 'não achei a gravação' }
  Move-Item $mkv.FullName (Join-Path $Res 'rotas.mkv') -Force
  Diz 'Conferindo a gravação...'
  $rel=Relatorio-Rotas (Join-Path $Res 'rotas.mkv') 0
  [IO.File]::WriteAllLines((Join-Path $Res 'relatorio-rotas.md'),[string[]]$rel,(New-Object Text.UTF8Encoding $true)); $rel | ForEach-Object { Write-Host $_ }
  SemBom (Join-Path $Res 'FIM.txt') 'ok'
} catch { Diz "ERRO: $($_.Exception.Message)"; SemBom (Join-Path $Res 'ERRO.txt') $_.Exception.Message
} finally {
  foreach ($p in $a,$b) { if ($p -and !$p.HasExited) { Stop-Process -Id $p.Id -Force } }
  if ($obs -and !$obs.HasExited) { [void]$obs.CloseMainWindow(); if (!$obs.WaitForExit(30000)) { Stop-Process -Id $obs.Id -Force } }
  $log=Get-ChildItem (Join-Path $Base 'oficial\config\obs-studio\logs\*.txt') -ErrorAction SilentlyContinue | Sort-Object LastWriteTime | Select-Object -Last 1; if ($log) { Copy-Item $log.FullName (Join-Path $Res 'obs.txt') -Force }
  Stop-Transcript | Out-Null
}
