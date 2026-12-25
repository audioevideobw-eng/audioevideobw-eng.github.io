# Prova das rotas de som (3.9a), parte 2: Zoom, YouTube no Chrome e microfone de verdade.
# Uso: ROTAS-ZOOM.bat (cerca de 6 minutos, com perguntas na tela). GRAVA A VOZ do microfone e do Zoom só neste PC.
# Não transmite, não grava a tela, não instala nada e não mexe no OBS nem no vMix instalados.
param([switch]$SoTeste, [string]$Base='')
$ErrorActionPreference='Stop'
if (!$Base) { $Base=Split-Path $PSScriptRoot -Parent }
$B0=$Base; $T0=[bool]$SoTeste
. (Join-Path $PSScriptRoot 'rotas.ps1') -SoFuncoes -Base $B0
$Res=Join-Path $B0 'resultados-rotas-zoom'

function Microfones {
  $n='{a45c254e-df1c-4efd-8020-67d146a850e0},2'; $d='{b3f8fa53-0004-438e-9003-51a46e139bfc},6'
  foreach ($k in @(Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\MMDevices\Audio\Capture' -ErrorAction SilentlyContinue)) {
    try { if ((Get-ItemProperty $k.PSPath).DeviceState -ne 1) { continue }; $p=Get-ItemProperty (Join-Path $k.PSPath 'Properties'); [pscustomobject]@{ Nome="$($p.$n) ($($p.$d))"; Id="{0.0.1.00000000}.$($k.PSChildName)" } } catch {}
  }
}
function Pico($arq,$faixa,$de,$ate) {
  $t=Roda 'ffmpeg' ([string]::Format($inv,'-hide_banner -nostats -ss {0:0.00} -to {1:0.00} -i "{2}" -map 0:a:{3} -af volumedetect -f null -',$de,$ate,$arq,($faixa-1)))
  $m=[regex]::Match($t,'max_volume:\s*(-?[\d.]+|-inf) dB'); if (!$m.Success) { throw "não li a faixa $faixa" }
  if ($m.Groups[1].Value -eq '-inf') { -120.0 } else { [double]::Parse($m.Groups[1].Value,$inv) }
}
function Escreve-Zoom($raiz,$senha,$mic) {
  Escreve-Rotas $raiz $senha
  $cfg=Join-Path $raiz 'config\obs-studio'
  $ini=Join-Path $cfg 'basic\profiles\ROTAS\basic.ini'; SemBom $ini ([IO.File]::ReadAllText($ini).Replace('RecTracks=15','RecTracks=31'))
  function App($nome,$janela,$mix) { @{ id='wasapi_process_output_capture'; versioned_id='wasapi_process_output_capture'; name=$nome; enabled=$true; mixers=$mix; volume=1.0; settings=@{ window=$janela; priority=2 } } }
  function It($id,$nome) { @{ id=$id; name=$nome; visible=$true; locked=$false; rot=0.0; align=5; bounds_type=0; pos=@{ x=0.0; y=0.0 }; scale=@{ x=1.0; y=1.0 } } }
  # faixas: 1 gravação (microfone + Zoom) · 2 só Zoom · 3 só Chrome · 4 PC inteiro · 5 só microfone
  $m=@{ id='wasapi_input_capture'; versioned_id='wasapi_input_capture'; name='microfone'; enabled=$true; mixers=17; volume=1.0; settings=@{ device_id=$mic } }
  $pc=@{ id='wasapi_output_capture'; versioned_id='wasapi_output_capture'; name='pc inteiro'; enabled=$true; mixers=8; volume=1.0; settings=@{ device_id='default' } }
  $cena=@{ id='scene'; versioned_id='scene'; name='rotas'; enabled=$true; mixers=0; settings=@{ id_counter=4; custom_size=$false; items=@((It 1 'reuniao'),(It 2 'youtube'),(It 3 'pc inteiro'),(It 4 'microfone')) } }
  $col=@{ name='rotas'; current_scene='rotas'; current_program_scene='rotas'; scene_order=@(@{ name='rotas' }); sources=@((App 'reuniao' 'Zoom:ConfMultiTabContentWndClass:Zoom.exe' 3),(App 'youtube' 'YouTube:Chrome_WidgetWin_1:chrome.exe' 4),$pc,$m,$cena); transitions=@(); groups=@(); quick_transitions=@(); saved_projectors=@(); modules=@{} }
  SemBom (Join-Path $cfg 'basic\scenes\rotas.json') ($col | ConvertTo-Json -Depth 12)
}
function Resumo-Zoom($arq,$marcas) {
  $casos=@(@('youtube','YouTube tocando no Chrome',3),@('volume0','YouTube com o notebook no volume zero',3),@('celular','Voz do celular pelo Zoom',2),@('microfone','Voz no microfone',5),@('desligado','Zoom ainda chega com a rota desligada',2),@('religado','Voz do celular voltou na gravação',1))
  $ruim=0; $o=@('# Rotas com Zoom de verdade: gravou certo?','','| Momento | Faixa | Pico (dB) | Resultado |','|---|---|---|---|')
  foreach ($c in $casos) { $m=$marcas | Where-Object { $_.fase -eq $c[0] }; $v=Pico $arq $c[2] ([double]$m.de+1) ([double]$m.ate-1); $ok=$v -gt -45; if (!$ok) { $ruim++ }; $o+=[string]::Format($inv,'| {0} | {1} | {2:0.0} | {3} |',$c[1],$c[2],$v,$(if ($ok) { 'chegou som' } else { 'SEM SOM' })) }
  $o+=''; $o+= if ($ruim) { "**$ruim momento(s) sem som.** Me avise mesmo assim." } else { '**Gravou tudo.** O veredito das rotas sai na conferência.' }
  $o
}
if ($T0) { return }

New-Item $Res,$Midia -ItemType Directory -Force | Out-Null
foreach ($x in 'FIM.txt','ERRO.txt','zoom.mkv','resumo.md','obs.txt','marcas.csv','respostas.txt') { $q=Join-Path $Res $x; if (Test-Path $q) { Remove-Item $q -Force } }
Start-Transcript (Join-Path $Res 'andamento.txt') | Out-Null
$obs=$null
try {
  if (@(Get-Process obs64,obs32,vMix64,vMix -ErrorAction SilentlyContinue).Count) { Para 'feche o OBS e o vMix antes. Eu não fecho programa seu.' }
  $raiz=Join-Path $Base 'oficial'; $bin=Join-Path $raiz 'bin\64bit'; if (!(Test-Path (Join-Path $bin 'obs64.exe'))) { Para 'não achei a cópia de teste do OBS em bw-medicao\oficial' }
  $ff=Get-ChildItem (Join-Path $Base 'ffmpeg') -Recurse -Filter ffmpeg.exe | Select-Object -First 1; if (!$ff) { Para 'não achei o FFmpeg em bw-medicao\ffmpeg' }
  $env:Path=(Split-Path $ff.FullName -Parent)+';'+$env:Path
  Write-Host ''; Write-Host 'ANTES DE COMEÇAR' -ForegroundColor Yellow
  Write-Host ' 1. Ligue o Comica no notebook.'
  Write-Host ' 2. Abra uma reunião no aplicativo do Zoom, neste notebook, com o Comica como microfone.'
  Write-Host ' 3. Entre na mesma reunião pelo celular, com FONE no celular.'
  Write-Host ' 4. Abra um vídeo no YouTube, no Chrome, e deixe tocando.'
  Write-Host ' Este teste GRAVA a sua voz, só neste notebook.'; Write-Host ''
  [void](Read-Host 'Tudo pronto? Aperte ENTER')
  while (!@(Get-Process Zoom -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }).Count) { [void](Read-Host 'Não vi o Zoom aberto. Abra a reunião no aplicativo e aperte ENTER') }
  while (!@(Get-Process chrome -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }).Count) { [void](Read-Host 'Não vi o Chrome aberto. Abra o YouTube nele e aperte ENTER') }
  $mics=@(Microfones); $mic='default'; $nome='padrão do Windows'
  if ($mics.Count) {
    Write-Host ''; Write-Host 'Microfones ligados:'; for ($i=0;$i -lt $mics.Count;$i++) { Write-Host "  $($i+1). $($mics[$i].Nome)" }
    do { $r=Read-Host 'Digite o NÚMERO do Comica e aperte ENTER'; $n=0 } until ([int]::TryParse($r,[ref]$n) -and $n -ge 1 -and $n -le $mics.Count)
    $mic=$mics[$n-1].Id; $nome=$mics[$n-1].Nome
  }
  Diz "Microfone: $nome"
  $senha=[Guid]::NewGuid().ToString('N'); Escreve-Zoom $raiz $senha $mic
  $cfg=Join-Path $raiz 'config\obs-studio'; foreach ($x in '.sentinel','safe_mode') { $q=Join-Path $cfg $x; if (Test-Path $q) { Remove-Item $q -Recurse -Force -ErrorAction SilentlyContinue } }
  Diz 'Abrindo o OBS de teste. Espere 15 segundos e depois volte para ESTA janela preta.'
  $obs=Start-Process (Join-Path $bin 'obs64.exe') -WorkingDirectory $bin -ArgumentList @('--portable','--multi','--disable-updater','--disable-missing-files-check','--profile','ROTAS','--collection','rotas','--scene','rotas') -WindowStyle Minimized -PassThru
  Start-Sleep 15; if ($obs.HasExited) { Para 'o OBS de teste fechou sozinho' }
  Liga-Controle $senha; [void](Pede 'StartRecord' $null); $t0=Get-Date; Diz 'Gravando.'; $script:marcas=@()
  function Fase($id,$texto) {
    Write-Host ''; Write-Host $texto -ForegroundColor Yellow; [void](Read-Host 'Aperte ENTER para começar')
    $de=((Get-Date)-$t0).TotalSeconds; for ($i=15;$i -gt 0;$i--) { Write-Host "`r  valendo: $i segundos  " -NoNewline; Start-Sleep 1 }; Write-Host "`r  pronto.               "
    $script:marcas+=[pscustomobject]@{ fase=$id; de=$de.ToString('0.00',$inv); ate=((Get-Date)-$t0).TotalSeconds.ToString('0.00',$inv) }
  }
  Fase 'youtube' '1 de 6. Deixe o YouTube tocando, volume normal. NÃO fale.'
  Fase 'volume0' '2 de 6. Abaixe o volume do NOTEBOOK até ZERO pelo teclado (sem apertar o mudo). YouTube continua tocando. NÃO fale.'
  Fase 'celular' '3 de 6. Continue no volume zero. FALE NO CELULAR, sem parar.'
  Fase 'microfone' '4 de 6. Deixe o celular no MUDO dentro do Zoom. FALE NO COMICA, sem parar.'
  Write-Host ''; Write-Host 'Tire o celular do mudo.' -ForegroundColor Yellow
  [void](Pede 'SetInputAudioTracks' @{ inputName='reuniao'; inputAudioTracks=@{ '1'=$false } })
  Fase 'desligado' '5 de 6. Desliguei o Zoom só na gravação. FALE NO CELULAR, sem parar.'
  [void](Pede 'SetInputAudioTracks' @{ inputName='reuniao'; inputAudioTracks=@{ '1'=$true } })
  Fase 'religado' '6 de 6. Zoom de volta na gravação. FALE NO CELULAR, sem parar.'
  [void](Pede 'StopRecord' $null); Start-Sleep 5; $script:ws.Dispose()
  $script:marcas | Export-Csv (Join-Path $Res 'marcas.csv') -NoTypeInformation -Encoding ASCII
  Write-Host ''; Write-Host 'Pode voltar o volume do notebook.' -ForegroundColor Yellow
  $e1=Read-Host 'Falando no celular, você ouviu a SUA PRÓPRIA voz de volta no fone? (s/n)'
  $e2=Read-Host 'No fone do celular, você ouviu o YouTube? (s/n)'
  $e3=Read-Host 'Falando no Comica, a voz chegou no fone do celular? (s/n)'
  SemBom (Join-Path $Res 'respostas.txt') "eco no celular: $e1`nyoutube no celular: $e2`ncomica no celular: $e3`nmicrofone: $nome"
  $mkv=Get-ChildItem (Join-Path $Res '*.mkv') | Sort-Object LastWriteTime | Select-Object -Last 1; if (!$mkv) { Para 'não achei a gravação' }
  Move-Item $mkv.FullName (Join-Path $Res 'zoom.mkv') -Force; Diz 'Conferindo a gravação...'
  $rel=Resumo-Zoom (Join-Path $Res 'zoom.mkv') $script:marcas
  [IO.File]::WriteAllLines((Join-Path $Res 'resumo.md'),[string[]]$rel,(New-Object Text.UTF8Encoding $true)); $rel | ForEach-Object { Write-Host $_ }
  SemBom (Join-Path $Res 'FIM.txt') 'ok'
} catch { Diz "ERRO: $($_.Exception.Message)"; SemBom (Join-Path $Res 'ERRO.txt') $_.Exception.Message
} finally {
  if ($obs -and !$obs.HasExited) { [void]$obs.CloseMainWindow(); if (!$obs.WaitForExit(30000)) { Stop-Process -Id $obs.Id -Force } }
  $log=Get-ChildItem (Join-Path $Base 'oficial\config\obs-studio\logs\*.txt') -ErrorAction SilentlyContinue | Sort-Object LastWriteTime | Select-Object -Last 1; if ($log) { Copy-Item $log.FullName (Join-Path $Res 'obs.txt') -Force }
  Stop-Transcript | Out-Null
}
