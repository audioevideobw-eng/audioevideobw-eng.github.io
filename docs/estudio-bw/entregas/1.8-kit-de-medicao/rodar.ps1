# Faz a medição inteira sozinho: baixa, confere, compara, roda as rodadas e monta o relatório.
# Uso: ENSAIO.bat (2 rodadas de 1 minuto) e depois MEDIR-TUDO.bat (cerca de 3h30).
# Não instala nada, não muda ajuste do Windows e não mexe no OBS nem no vMix instalados.
param([ValidateSet('ensaio','completo','teste')][string]$Modo='ensaio', [ValidateSet(30,60)][int]$Quadros=30, [string]$Base='', [string]$PacoteNosso='')
$ErrorActionPreference='Stop'
if (!$Base) { $Base=Split-Path $PSScriptRoot -Parent }
$SHA_OFICIAL='4d6e40e3ab155f56b30de517380566a206d74b63cdf5ad49aa596924768f97e1'
$SHA_NOSSO='703a9d1cd7be7294fa0487765c1dec223c8c6ee214d3956424cd1bcfc5bfb370'
$URL_OFICIAL='https://github.com/obsproject/obs-studio/releases/download/32.2.2/OBS-Studio-32.2.2-Windows-x64.zip'
$URL_FFMPEG='https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-master-latest-win64-gpl.zip'
$URL_FFSHA='https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/checksums.sha256'
$Res=Join-Path $Base $(if ($Quadros -eq 60) { 'resultados-60' } else { 'resultados' }); $Bx=Join-Path $Base 'baixados'; $Midia=Join-Path $Base 'midia'
function Diz($t) { Write-Host ("[{0:HH:mm:ss}] {1}" -f (Get-Date),$t) }
function Para($t) { Diz "PAROU: $t"; throw $t }
function Hash($f) { (Get-FileHash $f -Algorithm SHA256).Hash.ToLower() }
function SemBom($f,$t) { $d=Split-Path $f -Parent; if (!(Test-Path $d)) { New-Item $d -ItemType Directory -Force | Out-Null }; [IO.File]::WriteAllText($f,$t,(New-Object Text.UTF8Encoding $false)) }

function Escreve-Config($raiz,$quadros,$res,$midia,$senha,$encoder) {
  $cfg=Join-Path $raiz 'config\obs-studio'
  SemBom (Join-Path $raiz 'portable_mode.txt') ''
  SemBom (Join-Path $raiz 'disable_updater.txt') ''
  SemBom (Join-Path $cfg 'global.ini') "[General]`nEnableAutoUpdates=false`n"
  SemBom (Join-Path $cfg 'user.ini') "[General]`nConfirmOnExit=false`nFirstRun=true`n`n[Basic]`nProfile=BW`nProfileDir=BW`nSceneCollection=medicao`nSceneCollectionFile=medicao`n"
  $ini="[General]`nName=BW`n`n[Video]`nBaseCX=1920`nBaseCY=1080`nOutputCX=1920`nOutputCY=1080`nFPSType=0`nFPSCommon=$quadros`nColorFormat=NV12`nColorSpace=709`nColorRange=Partial`n`n[Audio]`nSampleRate=48000`nChannelSetup=Stereo`n`n[Output]`nMode=Simple`n`n[SimpleOutput]`nFilePath=$($res.Replace('\','/'))`nRecFormat2=mkv`nVBitrate=6000`nABitrate=160`nStreamEncoder=$encoder`nRecQuality=Stream`nRecRB=false`n"
  SemBom (Join-Path $cfg 'basic\profiles\BW\basic.ini') $ini
  SemBom (Join-Path $cfg 'basic\profiles\BW\service.json') (@{ type='rtmp_custom'; settings=@{ server='rtmp://127.0.0.1:1935/live'; key='teste'; use_auth=$false } } | ConvertTo-Json -Depth 5)
  SemBom (Join-Path $cfg 'plugin_config\obs-websocket\config.json') (@{ alerts_enabled=$false; auth_required=$true; first_load=$false; server_enabled=$true; server_password=$senha; server_port=4455 } | ConvertTo-Json)
  $fundo=Join-Path $midia "fundo$quadros.mp4"; $sinc=Join-Path $midia "sincronia$quadros.mp4"
  function Midia($nome,$arq) { @{ id='ffmpeg_source'; versioned_id='ffmpeg_source'; name=$nome; enabled=$true; mixers=255; volume=1.0; settings=@{ local_file=$arq; is_local_file=$true; looping=$true; restart_on_activate=$false; close_when_inactive=$false; hw_decode=$false } } }
  function Item($id,$nome,$x,$y,$s) { @{ id=$id; name=$nome; visible=$true; locked=$false; rot=0.0; align=5; bounds_type=0; pos=@{ x=[double]$x; y=[double]$y }; scale=@{ x=[double]$s; y=[double]$s } } }
  $texto=@{ id='text_gdiplus'; versioned_id='text_gdiplus_v3'; name='texto'; enabled=$true; mixers=0; settings=@{ text='BW MEDICAO'; font=@{ face='Arial'; size=72; flags=0; style='Regular' } } }
  $cena=@{ id='scene'; versioned_id='scene'; name='medicao'; enabled=$true; mixers=0; settings=@{ id_counter=5; custom_size=$false; items=@((Item 1 'fundo1' 0 0 1),(Item 2 'fundo2' 0 720 0.3333),(Item 3 'fundo3' 1280 720 0.3333),(Item 4 'texto' 700 40 1),(Item 5 'sincronia' 0 0 1)) } }
  $col=@{ name='medicao'; current_scene='medicao'; current_program_scene='medicao'; scene_order=@(@{ name='medicao' }); sources=@((Midia 'fundo1' $fundo),(Midia 'fundo2' $fundo),(Midia 'fundo3' $fundo),(Midia 'sincronia' $sinc),$texto,$cena); transitions=@(); groups=@(); quick_transitions=@(); saved_projectors=@(); modules=@{} }
  SemBom (Join-Path $cfg 'basic\scenes\medicao.json') ($col | ConvertTo-Json -Depth 12)
}

function Compara($a,$b,$saida) {
  function Lista($p) { $r=(Resolve-Path $p).Path.TrimEnd('\','/'); $h=@{}; Get-ChildItem $r -Recurse -File | ForEach-Object { $h[$_.FullName.Substring($r.Length+1)]=$_.FullName }; $h }
  $x=Lista $a; $y=Lista $b; $o=@("arquivos: oficial=$($x.Count) nossa=$($y.Count)")
  $o+='--- só no oficial'; $o+=@($x.Keys | Where-Object { !$y.ContainsKey($_) } | Sort-Object)
  $o+='--- só na nossa'; $o+=@($y.Keys | Where-Object { !$x.ContainsKey($_) } | Sort-Object)
  $ig=0; $dif=@()
  foreach ($k in ($x.Keys | Where-Object { $y.ContainsKey($_) } | Sort-Object)) { if ((Hash $x[$k]) -eq (Hash $y[$k])) { $ig++ } else { $dif+=$k } }
  $o+="--- diferentes: $($dif.Count)"; $o+=$dif; $o+="iguais byte a byte: $ig"
  [IO.File]::WriteAllLines($saida,[string[]]$o,(New-Object Text.UTF8Encoding $true)); Diz "Comparação: iguais=$ig diferentes=$($dif.Count)"
}

function Resposta-Ws($senha,$salt,$desafio) {
  $s=[Security.Cryptography.SHA256]::Create(); $e=[Text.Encoding]::UTF8
  $seg=[Convert]::ToBase64String($s.ComputeHash($e.GetBytes($senha+$salt)))
  [Convert]::ToBase64String($s.ComputeHash($e.GetBytes($seg+$desafio)))
}
function Para-Saidas($senha) {
  # pede ao OBS para parar transmissão e gravação do jeito certo (controle embutido, só neste PC)
  $ws=New-Object Net.WebSockets.ClientWebSocket; $ct=[Threading.CancellationToken]::None
  function Envia($o) { $b=[Text.Encoding]::UTF8.GetBytes(($o | ConvertTo-Json -Depth 6 -Compress)); [void]$ws.SendAsync((New-Object 'ArraySegment[byte]' (,$b)),'Text',$true,$ct).Wait(5000) }
  function Recebe { $buf=New-Object byte[] 65536; $t=$ws.ReceiveAsync((New-Object 'ArraySegment[byte]' (,$buf)),$ct); if (!$t.Wait(5000)) { throw 'sem resposta' }; [Text.Encoding]::UTF8.GetString($buf,0,$t.Result.Count) | ConvertFrom-Json }
  if (!$ws.ConnectAsync([Uri]'ws://127.0.0.1:4455',$ct).Wait(5000)) { throw 'não conectou' }
  $ola=Recebe; $id=@{ rpcVersion=1; eventSubscriptions=0 }
  if ($ola.d.authentication) { $id.authentication=Resposta-Ws $senha $ola.d.authentication.salt $ola.d.authentication.challenge }
  Envia @{ op=1; d=$id }; $r=Recebe; if ($r.op -ne 2) { throw 'não aceitou a senha' }
  foreach ($p in 'StopStream','StopRecord') { Envia @{ op=6; d=@{ requestType=$p; requestId=$p } }; [void](Recebe) }
  $ws.Dispose()
}

function Rodada($nome,$raiz,$minutos,$senha) {
  Diz "Rodada $nome ($minutos min)"
  $cfg=Join-Path $raiz 'config\obs-studio'
  foreach ($x in '.sentinel','safe_mode') { $q=Join-Path $cfg $x; if (Test-Path $q) { Remove-Item $q -Recurse -Force -ErrorAction SilentlyContinue } }
  foreach ($x in 'csv','txt','mkv') { $q=Join-Path $Res "$nome.$x"; if (Test-Path $q) { Remove-Item $q -Force } }
  $flv=Join-Path $Res 'rede.flv'
  $rx=Start-Process ffmpeg -ArgumentList @('-v','error','-y','-listen','1','-i','rtmp://127.0.0.1:1935/live/teste','-c','copy','-f','flv',"`"$flv`"") -WindowStyle Hidden -PassThru
  Start-Sleep 2
  $bin=Join-Path $raiz 'bin\64bit'
  $obs=Start-Process (Join-Path $bin 'obs64.exe') -WorkingDirectory $bin -ArgumentList @('--portable','--multi','--disable-updater','--disable-missing-files-check','--profile','BW','--collection','medicao','--scene','medicao','--startstreaming','--startrecording') -PassThru
  Start-Sleep 15
  if ($obs.HasExited) { if (!$rx.HasExited) { Stop-Process -Id $rx.Id -Force }; Para "o OBS de $nome fechou sozinho ao abrir" }
  & (Join-Path $PSScriptRoot '2-medir.ps1') -Rodada $nome -Minutos $minutos -Pasta $Res
  try { Para-Saidas $senha; Diz 'Saídas paradas pelo controle.' } catch { Diz "Controle não respondeu ($($_.Exception.Message)); fechando a janela." }
  Start-Sleep 8
  [void]$obs.CloseMainWindow()
  if (!$obs.WaitForExit(30000)) { $obs.Refresh(); [void]$obs.CloseMainWindow() }
  if (!$obs.WaitForExit(60000)) { Diz "ATENÇÃO: o OBS de $nome não fechou em 90 s; encerrado à força (registro pode ficar incompleto)."; Stop-Process -Id $obs.Id -Force; Start-Sleep 3 }
  if (!$rx.HasExited) { Start-Sleep 3; if (!$rx.HasExited) { Stop-Process -Id $rx.Id -Force } }
  $log=Get-ChildItem (Join-Path $cfg 'logs\*.txt') -ErrorAction SilentlyContinue | Sort-Object LastWriteTime | Select-Object -Last 1
  if ($log) { Copy-Item $log.FullName (Join-Path $Res "$nome.txt") -Force }
  $mkv=Get-ChildItem (Join-Path $Res '*.mkv') | Where-Object { $_.BaseName -notmatch '^(O|N)(\d+|L)$' } | Sort-Object LastWriteTime | Select-Object -Last 1
  if ($mkv) { Move-Item $mkv.FullName (Join-Path $Res "$nome.mkv") -Force }
  $rede= if (Test-Path $flv) { (Get-Item $flv).Length } else { 0 }
  Diz "Rodada $nome terminou. Transmissão recebida: $([int]($rede/1MB)) MB."
  if (Test-Path $flv) { Remove-Item $flv -Force }
}

function Confere-Ensaio($nomes) {
  $prob=@()
  foreach ($k in $nomes) {
    $csv=Join-Path $Res "$k.csv"; $txt=Join-Path $Res "$k.txt"; $mkv=Join-Path $Res "$k.mkv"
    if (!(Test-Path $csv) -or @(Import-Csv $csv).Count -lt 6) { $prob+="${k}: medidor com menos de 6 linhas" } else { $u=@(Import-Csv $csv)[-1]; if ([double]$u.memMB -le 0) { $prob+="${k}: memória zerada" } }
    if (!(Test-Path $txt)) { $prob+="${k}: sem registro do OBS" } else {
      $t=[IO.File]::ReadAllText($txt)
      if ($t -notmatch 'Portable mode: true') { $prob+="${k}: não abriu em modo portátil" }
      if ($t -notmatch "Output '[^']*file_output[^']*': stopping") { $prob+="${k}: gravação não terminou direito no registro" }
      if ($t -notmatch "Output '[^']*stream[^']*': stopping") { $prob+="${k}: transmissão não terminou direito no registro" }
      $m=[regex]::Match($t,'(?m)^.*(Recording stopped because|Failed to (start|open|create) |Encoder .* not found|Starting stream failed|Connection .* failed).*$'); if ($m.Success) { $prob+="${k}: registro diz: $($m.Value.Trim())" }
    }
    if (!(Test-Path $mkv)) { $prob+="${k}: sem gravação" } else { $d=(& ffprobe -v error -show_entries format=duration -of csv=p=0 $mkv | Select-Object -First 1); if ([double]::Parse([string]$d,[Globalization.CultureInfo]::InvariantCulture) -lt 40) { $prob+="${k}: gravação curta ($d s)" } }
  }
  if ($prob.Count) { Diz 'ENSAIO COM PROBLEMA:'; $prob | ForEach-Object { Diz " - $_" } } else { Diz 'ENSAIO OK: pode rodar o MEDIR-TUDO.' }
}

if ($Modo -eq 'teste') { return }   # só carrega as funções (usado na conferência do kit)

New-Item $Res,$Bx,$Midia -ItemType Directory -Force | Out-Null
Start-Transcript (Join-Path $Res "andamento-$Modo.txt") -Append | Out-Null
try {
  Diz "BW Estúdio, medição ($Modo, $Quadros quadros)"
  try { Add-Type -Namespace BW -Name Acordado -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'; [void][BW.Acordado]::SetThreadExecutionState(2147483651) } catch { Diz 'Aviso: não consegui impedir o descanso do PC.' }
  $aberto=@(Get-Process obs64,obs32,vMix64,vMix -ErrorAction SilentlyContinue)
  if ($aberto.Count) { Para "feche antes: $(($aberto | ForEach-Object { $_.ProcessName } | Sort-Object -Unique) -join ', '). Eu não fecho programa seu." }
  $bat=@(Get-CimInstance Win32_Battery -ErrorAction SilentlyContinue)
  if ($bat.Count -and $bat[0].BatteryStatus -eq 1) { Para 'o notebook está na bateria. Ligue na tomada.' }
  $livre=(Get-PSDrive ((Resolve-Path $Base).Drive.Name)).Free/1GB; $precisa= if ($Modo -eq 'ensaio') { 6 } else { 30 }
  Diz ("Disco livre: {0:0} GB" -f $livre); if ($livre -lt $precisa) { Para "precisa de $precisa GB livres" }

  # 1. arquivos
  $zo=Join-Path $Bx 'OBS-Studio-32.2.2-Windows-x64.zip'
  if (!(Test-Path $zo)) { Diz 'Baixando o OBS oficial (179 MB)...'; & curl.exe -L --fail --silent --show-error -o $zo $URL_OFICIAL }
  if ((Hash $zo) -ne $SHA_OFICIAL) { Para 'o OBS oficial baixado não confere com o hash publicado' }
  $ff=Join-Path $Base 'ffmpeg'
  if (!(Get-ChildItem $ff -Recurse -Filter ffmpeg.exe -ErrorAction SilentlyContinue)) {
    $zf=Join-Path $Bx 'ffmpeg-master-latest-win64-gpl.zip'
    Diz 'Baixando o FFmpeg (197 MB)...'; & curl.exe -L --fail --silent --show-error -o $zf $URL_FFMPEG
    $lista=(& curl.exe -L --fail --silent $URL_FFSHA) -join "`n"
    if ($lista -notmatch ((Hash $zf)+'\s+\*?ffmpeg-master-latest-win64-gpl\.zip')) { Para 'o FFmpeg baixado não confere com a lista do próprio lançamento' }
    New-Item $ff -ItemType Directory -Force | Out-Null; & tar.exe -xf $zf -C $ff
  }
  $env:Path=(Split-Path (Get-ChildItem $ff -Recurse -Filter ffmpeg.exe | Select-Object -First 1).FullName -Parent)+';'+$env:Path
  # o nosso pacote: procura em Downloads e em baixados; vale o que bater com o hash do diário (por fora ou por dentro)
  $cand=@(); if ($PacoteNosso) { $cand=@(Get-Item $PacoteNosso) } else { $cand=@(Get-ChildItem $Bx,(Join-Path $env:USERPROFILE 'Downloads') -Filter '*.zip' -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^(base-obs-32\.2\.2-windows-x64|obs-studio-32\.2\.2-windows-x64)' -and $_.FullName -ne $zo } | Sort-Object LastWriteTime -Descending) }
  if (!$cand.Count) { Para 'não achei o nosso pacote (base-obs-32.2.2-windows-x64.zip) em Downloads nem em baixados' }
  $zn=$null
  foreach ($c in $cand) {
    $h=Hash $c.FullName; Diz "Candidato: $($c.Name) $($c.Length) bytes $h"
    if ($h -eq $SHA_NOSSO) { $zn=$c.FullName; break }
    if ($h -eq $SHA_OFICIAL) { continue }
    $tmp=Join-Path $Bx 'nosso-aberto'; if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }; New-Item $tmp -ItemType Directory | Out-Null
    & tar.exe -xf $c.FullName -C $tmp
    foreach ($i in @(Get-ChildItem $tmp -Recurse -Filter '*.zip')) { $hi=Hash $i.FullName; Diz "  dentro: $($i.Name) $($i.Length) bytes $hi"; if ($hi -eq $SHA_NOSSO) { $zn=$i.FullName } }
    if ($zn) { break }
  }
  if (!$zn) { Para 'nenhum pacote encontrado confere com o hash do diário' }
  Diz 'Os dois pacotes conferem com os hashes.'
  foreach ($p in @(@('oficial',$zo),@('nossa',$zn))) {
    $d=Join-Path $Base $p[0]
    if (!(Test-Path (Join-Path $d 'bin\64bit\obs64.exe'))) { Diz "Abrindo $($p[0])..."; New-Item $d -ItemType Directory -Force | Out-Null; & tar.exe -xf $p[1] -C $d }
    if (!(Test-Path (Join-Path $d 'bin\64bit\obs64.exe'))) { Para "o pacote $($p[0]) não tem bin\64bit\obs64.exe na raiz" }
  }
  if (!(Test-Path (Join-Path $Res 'comparacao.txt'))) { Diz 'Comparando arquivo por arquivo (alguns minutos)...'; Compara (Join-Path $Base 'oficial') (Join-Path $Base 'nossa') (Join-Path $Res 'comparacao.txt') }
  if (!(Test-Path (Join-Path $Midia "sincronia$Quadros.mp4"))) { Diz 'Criando os vídeos de teste...'; & (Join-Path $PSScriptRoot '1-gerar-midia.ps1') -Quadros $Quadros -Pasta $Midia }

  # 2. máquina e ajustes iguais nos dois
  $v=@(Get-CimInstance Win32_VideoController | ForEach-Object { "$($_.Name), driver $($_.DriverVersion)" })
  $so=Get-CimInstance Win32_OperatingSystem; $cpu=(Get-CimInstance Win32_Processor | Select-Object -First 1).Name
  [IO.File]::WriteAllLines((Join-Path $Res 'maquina.txt'),[string[]](@("Windows: $($so.Caption) $($so.Version)","Processador: $cpu","Memória: $([int]($so.TotalVisibleMemorySize/1MB)) GB","Disco livre: $([int]$livre) GB")+($v | ForEach-Object { "Vídeo: $_" })),(New-Object Text.UTF8Encoding $true))
  $encoder= if ($v -match 'NVIDIA') { 'nvenc' } else { 'x264' }
  Diz "Codificador: $encoder"
  $senha=[Guid]::NewGuid().ToString('N')
  foreach ($d in 'oficial','nossa') { Escreve-Config (Join-Path $Base $d) $Quadros $Res $Midia $senha $encoder }

  # 3. rodadas
  $O=Join-Path $Base 'oficial'; $N=Join-Path $Base 'nossa'
  if ($Modo -eq 'ensaio') {
    Rodada 'O9' $O 1.2 $senha; Rodada 'N9' $N 1.2 $senha; Confere-Ensaio @('O9','N9')
  } else {
    foreach ($x in 'O9','N9') { foreach ($e in 'csv','txt','mkv') { $q=Join-Path $Res "$x.$e"; if (Test-Path $q) { Remove-Item $q -Force } } }
    $plano=@(@('O1',$O,11),@('N1',$N,11),@('N2',$N,11),@('O2',$O,11),@('O3',$O,11),@('N3',$N,11),@('OL',$O,61),@('NL',$N,61))
    foreach ($r in $plano) { Rodada $r[0] $r[1] $r[2] $senha; Diz 'Descanso de 2 minutos.'; Start-Sleep 120 }
    & (Join-Path $PSScriptRoot '3-relatorio.ps1') -Pasta $Res -Quadros $Quadros
  }
  SemBom (Join-Path $Res "FIM-$Modo.txt") ("terminou em {0:yyyy-MM-dd HH:mm}" -f (Get-Date))
  Diz 'FIM.'
} catch { Diz "ERRO: $($_.Exception.Message)"; SemBom (Join-Path $Res "ERRO-$Modo.txt") $_.Exception.Message
} finally { try { [void][BW.Acordado]::SetThreadExecutionState(2147483648) } catch {}; Stop-Transcript | Out-Null }
