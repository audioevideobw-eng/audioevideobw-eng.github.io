/* GRAVADOR DE TELA (23/12/2026, dono: "um sistema que grava a tela e seu áudio interno ou externo pelo mic no dispositivo ou mic externo").
   No computador (Chrome, Edge e app BW): tela + som do computador + microfone (o do aparelho ou um externo, à escolha), misturados num arquivo só.
   No celular a página não consegue filmar a tela (o navegador não deixa): ali grava só o ÁUDIO do microfone e explica como filmar a tela pelo aparelho.
   Tudo no aparelho: nada é enviado nem guardado na conta; o arquivo só existe na memória até a pessoa baixar. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var aviso = function (t, erro) { if (window.BWAviso) (erro ? BWAviso.erro : BWAviso)(t); };
  var TEM_TELA = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia), TEM_MIC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), TEM_REC = typeof MediaRecorder !== "undefined";
  var CEL = /Android|iPhone|iPad/.test(navigator.userAgent);
  var REC = null, PARTES = [], BLOB = null, TIPO = "", fluxos = [], ctx = null, t0 = 0, pausado = 0, tPausa = 0, bytes = 0, iv = 0, anal = null, soAudio = false;

  /* App Android de teste (montagem "tela"): a tela é gravada pelo próprio Android (BwTela.java) e o vídeo vai direto para a galeria. */
  var NATIVA = null, natOn = false; try { if (window.BWTelaNativa && BWTelaNativa.disponivel()) NATIVA = window.BWTelaNativa; } catch (e) { NATIVA = null; }
  function natTela(on) { natOn = on; tela(on); $("gvPausar").hidden = true; clearInterval(iv); iv = 0; window.__gravador.gravando = on;
    if (on) { t0 = performance.now(); pausado = 0; tPausa = 0; $("gvTam").textContent = ""; iv = setInterval(function () { $("gvTempo").textContent = hhmm(decorrido()); }, 500); } }
  addEventListener("bw-tela", function (e) { var d = (e && e.detail) || {};
    if (d.estado === "gravando") { natTela(true); aviso("Gravando a tela. Para terminar, toque em PARAR aqui ou no aviso."); }
    else if (d.estado === "pronto") { natTela(false); soltarBlob(); $("gvVer").hidden = $("gvOuvir").hidden = true; [].forEach.call(document.querySelectorAll("#gvFim .tf-acoes button"), function (b) { b.hidden = b.id !== "gvNova"; });
      $("gvInfo").textContent = "Vídeo salvo na galeria do aparelho, na pasta Movies/Brightway" + (d.nome ? " (" + d.nome + ")" : "") + "."; $("gvFim").hidden = false; window.__gravador.ultimo = {nativa: true, nome: d.nome || ""}; aviso("Gravação salva na galeria."); }
    else if (d.estado === "negado") { natTela(false); aviso(d.motivo === "microfone" ? "Sem permissão do microfone: desmarque o microfone ou permita." : "Gravação cancelada: a permissão não foi dada.", true); }
    else if (d.estado === "erro") { natTela(false); aviso(d.motivo === "antigo" ? "Gravar a tela precisa do Android 10 ou mais novo." : "Não deu para gravar a tela neste aparelho.", true); } });
  (function ligarTopo() { var v = $("btnVoltar"); if (v) v.onclick = function () { if (history.length > 1) history.back(); else location.href = "marketing.html"; }; })();
  function formato(audio) { var l = audio ? ["audio/mp4;codecs=mp4a.40.2", "audio/webm;codecs=opus", "audio/webm", "audio/mp4"] : ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
    for (var i = 0; i < l.length; i++) if (MediaRecorder.isTypeSupported(l[i])) return l[i]; return ""; }
  function hhmm(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0"); }
  function mb(b) { return b >= 1073741824 ? String((b / 1073741824).toFixed(2)).replace(".", ",") + " GB" : String((b / 1048576).toFixed(1)).replace(".", ",") + " MB"; }
  function decorrido() { return (performance.now() - t0 - pausado - (tPausa ? performance.now() - tPausa : 0)) / 1000; }
  function nomeArq() { var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); }; return "gravacao-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + (/mp4/.test(TIPO) ? (soAudio ? ".m4a" : ".mp4") : (soAudio ? ".weba" : ".webm")); }

  async function microfones() { try { var ds = await navigator.mediaDevices.enumerateDevices(), s = $("gvMicQual"), atual = s.value; var ms = ds.filter(function (d) { return d.kind === "audioinput" && d.deviceId; });
      s.innerHTML = '<option value="">Microfone padrão</option>'; ms.forEach(function (d, i) { if (d.deviceId === "default" || d.deviceId === "communications") return; var o = document.createElement("option"); o.value = d.deviceId; o.textContent = d.label || "Microfone " + (i + 1); s.appendChild(o); }); s.value = atual; if (s.value !== atual) s.value = ""; } catch (e) {} }

  function limparFluxos() { fluxos.forEach(function (f) { f.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} }); }); fluxos = []; if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } anal = null; clearInterval(iv); iv = 0; }
  function tela(gravando) { $("gvCaixa").classList.toggle("gv-on", gravando); $("gvGravar").hidden = gravando; $("gvPausar").hidden = $("gvParar").hidden = !gravando; [].forEach.call(document.querySelectorAll("#gvOp input,#gvOp select"), function (x) { x.disabled = gravando; }); if (!gravando) { $("gvNiv").style.width = "0"; $("gvPausar").textContent = "❚❚ PAUSAR"; } }

  async function gravar() {
    if (NATIVA && $("gvTela").checked) { if (natOn) return; $("gvFim").hidden = true; try { NATIVA.iniciar(!!$("gvMic").checked); } catch (e) { aviso("Não deu para gravar a tela neste aparelho.", true); } return; }
    if (REC) return; var querTela = TEM_TELA && !CEL && $("gvTela").checked, querSom = querTela && $("gvSom").checked, querMic = $("gvMic").checked || !querTela;
    if (!TEM_REC) { aviso("Este navegador não grava. Use o Chrome ou o Edge.", true); return; }
    soAudio = !querTela; var fTela = null, fMic = null; $("gvFim").hidden = true; soltarBlob();
    try {
      if (querTela) { var q = +$("gvQual").value, v = {frameRate: {ideal: 30, max: 30}}; if (q) { v.height = {ideal: q, max: q}; v.width = {ideal: Math.round(q * 16 / 9), max: Math.round(q * 16 / 9)}; }
        fTela = await navigator.mediaDevices.getDisplayMedia({video: v, audio: querSom ? {echoCancellation: false, noiseSuppression: false, autoGainControl: false} : false, systemAudio: querSom ? "include" : "exclude", selfBrowserSurface: "exclude"}); fluxos.push(fTela); }
      if (querMic) { if (!TEM_MIC) throw new Error("sem-mic"); var id = $("gvMicQual").value; try { fMic = await navigator.mediaDevices.getUserMedia({audio: {deviceId: id ? {exact: id} : undefined, echoCancellation: !querSom, noiseSuppression: true, autoGainControl: true}}); fluxos.push(fMic); microfones(); }
        catch (e) { if (!querTela) throw e; aviso("Não consegui usar o microfone: gravando sem ele.", true); fMic = null; } }
    } catch (e) { limparFluxos(); var n = e && e.name; aviso(n === "NotAllowedError" ? "Gravação cancelada: a permissão não foi dada." : n === "NotFoundError" || e.message === "sem-mic" ? "Não achei microfone neste aparelho." : "Não deu para começar a gravar aqui.", true); return; }
    /* mistura o som do computador e o microfone numa trilha só */
    var trilhas = [], somTela = fTela ? fTela.getAudioTracks() : [], somMic = fMic ? fMic.getAudioTracks() : [];
    if (fTela) trilhas = trilhas.concat(fTela.getVideoTracks());
    if (somTela.length || somMic.length) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); var dest = ctx.createMediaStreamDestination(); anal = ctx.createAnalyser(); anal.fftSize = 512;
        if (somTela.length) ctx.createMediaStreamSource(new MediaStream(somTela)).connect(anal); if (somMic.length) ctx.createMediaStreamSource(new MediaStream(somMic)).connect(anal);
        anal.connect(dest); trilhas = trilhas.concat(dest.stream.getAudioTracks()); if (ctx.state === "suspended") ctx.resume(); } catch (e) { trilhas = trilhas.concat(somTela.length ? somTela : somMic); } }
    if (querSom && !somTela.length) aviso("Sem o som do computador: marque “Compartilhar áudio” ao escolher a tela.", true);
    if (!trilhas.length) { limparFluxos(); aviso("Nada para gravar: escolha a tela ou o microfone.", true); return; }
    TIPO = formato(soAudio); PARTES = []; bytes = 0; pausado = 0; tPausa = 0;
    try { REC = new MediaRecorder(new MediaStream(trilhas), TIPO ? {mimeType: TIPO, videoBitsPerSecond: soAudio ? undefined : 8e6, audioBitsPerSecond: 192000} : undefined); } catch (e) { limparFluxos(); aviso("Este navegador não conseguiu gravar neste formato.", true); return; }
    TIPO = REC.mimeType || TIPO;
    REC.ondataavailable = function (e) { if (e.data && e.data.size) { PARTES.push(e.data); bytes += e.data.size; } };
    REC.onstop = pronto; REC.onerror = function () { aviso("A gravação parou por um erro do navegador.", true); parar(); };
    if (fTela) fTela.getVideoTracks()[0].addEventListener("ended", parar);   /* a pessoa tocou em "Parar compartilhamento" na barra do navegador */
    REC.start(1000); t0 = performance.now(); tela(true);
    var buf = anal ? new Uint8Array(anal.fftSize) : null;
    iv = setInterval(function () { $("gvTempo").textContent = hhmm(decorrido()); $("gvTam").textContent = mb(bytes);
      if (buf) { anal.getByteTimeDomainData(buf); var pico = 0; for (var i = 0; i < buf.length; i++) pico = Math.max(pico, Math.abs(buf[i] - 128)); $("gvNiv").style.width = Math.min(100, Math.round(pico / 128 * 140)) + "%"; } }, 200);
    window.__gravador.gravando = true;
  }
  function pausar() { if (!REC) return; if (REC.state === "recording") { REC.pause(); tPausa = performance.now(); $("gvPausar").textContent = "▶ CONTINUAR"; } else if (REC.state === "paused") { REC.resume(); pausado += performance.now() - tPausa; tPausa = 0; $("gvPausar").textContent = "❚❚ PAUSAR"; } }
  function parar() { if (natOn) { try { NATIVA.parar(); } catch (e) {} return; } if (!REC) return; if (tPausa) { pausado += performance.now() - tPausa; tPausa = 0; } var r = REC; if (r.state !== "inactive") { try { r.stop(); } catch (e) { pronto(); } } }
  function soltarBlob() { [$("gvVer"), $("gvOuvir")].forEach(function (m) { if (m.src) { URL.revokeObjectURL(m.src); m.removeAttribute("src"); m.load(); } }); BLOB = null; }
  function pronto() {
    if (!REC) return; var dur = decorrido(); REC = null; limparFluxos(); tela(false); window.__gravador.gravando = false;
    if (!PARTES.length) { aviso("A gravação ficou vazia.", true); return; }
    BLOB = new Blob(PARTES, {type: TIPO.split(";")[0] || (soAudio ? "audio/webm" : "video/webm")}); PARTES = [];
    var m = soAudio ? $("gvOuvir") : $("gvVer"); $("gvVer").hidden = soAudio; $("gvOuvir").hidden = !soAudio; m.src = URL.createObjectURL(BLOB);
    $("gvInfo").textContent = (soAudio ? "Áudio" : "Vídeo") + " de " + hhmm(dur) + " · " + mb(BLOB.size) + " · " + (/mp4/.test(TIPO) ? "MP4" : "WebM") + ". Baixe para guardar: ao sair desta página a gravação some."; $("gvFim").hidden = false;
    window.__gravador.ultimo = {tipo: TIPO, tamanho: BLOB.size, segundos: dur, soAudio: soAudio};
  }
  function baixar() { if (!BLOB) return; var a = document.createElement("a"); a.href = URL.createObjectURL(BLOB); a.download = nomeArq(); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  async function enviar() { if (!BLOB) return; try { var f = new File([BLOB], nomeArq(), {type: BLOB.type}); if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: "Gravação"}); return; } } catch (e) { if (e && e.name === "AbortError") return; } baixar(); }

  $("gvGravar").onclick = gravar; $("gvPausar").onclick = pausar; $("gvParar").onclick = parar; $("gvBaixar").onclick = baixar; $("gvEnviar").onclick = enviar;
  $("gvNova").onclick = function () { soltarBlob(); $("gvFim").hidden = true; [].forEach.call(document.querySelectorAll("#gvFim .tf-acoes button"), function (b) { b.hidden = false; }); };
  $("gvTela").onchange = function () { $("gvSom").disabled = !this.checked; if (!this.checked) $("gvMic").checked = true; if (NATIVA) $("gvGravar").textContent = this.checked ? "● GRAVAR TELA" : "● GRAVAR ÁUDIO"; };
  $("gvMicQual").onchange = function () { $("gvMic").checked = true; };
  addEventListener("beforeunload", function (e) { if (REC || (BLOB && !window.__gravador.semAviso)) { e.preventDefault(); e.returnValue = ""; } });
  if (!TEM_TELA || CEL) { /* celular: só áudio */
    $("gvTela").checked = false; $("gvTela").closest("label").hidden = true; $("gvSom").closest("label").hidden = true; $("gvQual").closest("label").hidden = true; $("gvMic").checked = true; $("gvDica").hidden = true;
    $("gvSem").hidden = false; $("gvSem").innerHTML = "<b>No celular, a página não consegue filmar a tela</b> (o navegador não deixa). Aqui você grava o <b>áudio do microfone</b>, do aparelho ou externo. Para filmar a tela, use o gravador do próprio aparelho: no Android, deslize o painel de cima e toque em <b>Gravador de tela</b>; no iPhone, abra a Central de Controle e toque em <b>Gravação de Tela</b>. Depois, edite o vídeo no BW.";
    $("gvGravar").textContent = "● GRAVAR ÁUDIO";
    if (NATIVA) { $("gvTela").closest("label").hidden = false; $("gvTela").checked = true; $("gvMic").checked = false; $("gvGravar").textContent = "● GRAVAR TELA";
      $("gvSem").innerHTML = "Este app grava a <b>tela do aparelho</b>: o Android pergunta se pode começar e o vídeo vai direto para a galeria (Movies/Brightway). Marque o microfone para gravar também a sua voz. Depois de começar, <b>pode sair desta página e usar o app à vontade</b>: a gravação continua. Para terminar, toque em PARAR no aviso do Android ou volte aqui. Se o Android perguntar, escolha <b>tela inteira</b>. O som interno do aparelho ainda não entra."; } }
  else if (window.BW_APP) $("gvDica").innerHTML = "No app BW a gravação pega a <b>tela inteira</b> onde a janela do BW está, já com o <b>som do computador</b>.";
  if (!NATIVA && (!TEM_REC || !TEM_MIC)) { $("gvGravar").disabled = !TEM_REC; if (!TEM_REC) { $("gvSem").hidden = false; $("gvSem").textContent = "Este navegador não tem gravação. Abra pelo Chrome ou pelo Edge."; } }
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener("devicechange", microfones); microfones();
  window.__gravador = {gravando: false, ultimo: null, parar: parar, blob: function () { return BLOB; }, formato: formato};
  /* a pessoa saiu para usar o app e voltou com o Android ainda gravando: mostra o PARAR de novo (o tempo de antes não é conhecido) */
  try { if (NATIVA && NATIVA.gravando()) { natTela(true); clearInterval(iv); iv = 0; $("gvTempo").textContent = "gravando"; } } catch (e) {}
  try { if (window.BWDiag && BWDiag.estado) BWDiag.estado(function () { return "Gravador: " + (REC ? "gravando " + hhmm(decorrido()) + " · " + mb(bytes) : BLOB ? "gravação pronta de " + mb(BLOB.size) : "parado"); }); } catch (e) {}
})();
