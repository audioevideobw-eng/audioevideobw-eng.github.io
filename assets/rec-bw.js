/* REC BW (23/12/2026, dono: "um sistema que grava a tela e grava com a câmera, também grava só o áudio… 32 bits… 24 bits em 2 canais ou mono").
   Aqui: as abas CÂMERA · TELA · ÁUDIO e o gravador de ÁUDIO sem compressão (WAV 32 bits float, 24 bits) ou compacto. A TELA mora em gravador.js e a
   CÂMERA em rec-camera.js. Tudo no aparelho: cada gravação vai para MINHAS GRAVAÇÕES enquanto acontece. O som entra SEM os filtros do celular. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, CEL = /Android|iPhone|iPad/.test(navigator.userAgent), ABA = "", AVISAR = [];
  var aviso = function (t, e) { if (window.BWAviso) (e ? BWAviso.erro : BWAviso)(t); };
  function hhmm(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
  function ocupado() { return (window.__gravador && __gravador.gravando) || (A && A.gravando) || (window.__recCam && __recCam.gravando()); }
  function aba(q, forca) { if (q === ABA) return; if (!forca && ocupado()) { aviso("Pare a gravação antes de trocar.", true); return; } ABA = q;
    [].forEach.call(document.querySelectorAll("#rcAbas button"), function (b) { var on = b.dataset.aba === q; b.classList.toggle("bw-btn--primario", on); b.setAttribute("aria-pressed", on); });
    $("rcCam").hidden = q !== "camera"; $("rcTela").hidden = q !== "tela"; $("rcAud").hidden = q !== "audio"; if (q !== "audio") desligar(); try { history.replaceState(null, "", "#" + q); } catch (e) {} AVISAR.forEach(function (f) { f(q); }); }
  $("rcAbas").addEventListener("click", function (e) { var b = e.target.closest("[data-aba]"); if (b) aba(b.dataset.aba); });

  /* ---------- cadeia de som: microfone cru → ganho → medidor/WAV (e a trilha para o vídeo) ---------- */
  function erroMic(e) { var n = e && e.name; return n === "NotAllowedError" ? "Libere o microfone para gravar." : n === "NotFoundError" ? "Não achei microfone neste aparelho." : "Não consegui abrir o microfone."; }
  async function cadeia(o) {   /* o: {id, canais, ganho, retorno, medir(pE,pD), bits} */
    var f = o.fluxo || await navigator.mediaDevices.getUserMedia({audio: {deviceId: o.id ? {exact: o.id} : undefined, channelCount: {ideal: o.canais}, sampleRate: {ideal: 48000}, echoCancellation: false, noiseSuppression: false, autoGainControl: false}});
    var ctx = new (window.AudioContext || window.webkitAudioContext)({sampleRate: 48000}); if (ctx.state === "suspended") await ctx.resume();
    await ctx.audioWorklet.addModule("assets/rec-wav-worklet.js?v=1");
    var s = ctx.createMediaStreamSource(new MediaStream(f.getAudioTracks())), g = ctx.createGain(), w = new AudioWorkletNode(ctx, "bw-wav", {numberOfInputs: 1, numberOfOutputs: 1, processorOptions: {canais: o.canais}}), d = ctx.createMediaStreamDestination(), mudo = ctx.createGain(), ret = ctx.createGain();
    mudo.gain.value = 0; g.gain.value = Math.pow(10, (o.ganho || 0) / 20); ret.gain.value = o.retorno ? 1 : 0; s.connect(g); g.connect(w); w.connect(mudo); mudo.connect(ctx.destination); g.connect(d); g.connect(ret); ret.connect(ctx.destination);
    var X = {ctx: ctx, fluxo: f, trilha: d.stream.getAudioTracks()[0], info: f.getAudioTracks()[0].getSettings ? f.getAudioTracks()[0].getSettings() : {}, frames: 0,
      ganho: function (db) { g.gain.value = Math.pow(10, db / 20); }, retorno: function (on) { ret.gain.value = on ? 1 : 0; },
      gravar: function (bits, parte) { X.bits = bits; X.parte = parte; X.fila = []; X.acum = 0; X.frames = 0; w.port.postMessage("ligar"); }, pausar: function (sim) { w.port.postMessage(sim ? "pausar" : "ligar"); },
      parar: function () { return new Promise(function (ok) { var t = setTimeout(ok, 1500); X.fimOk = function () { clearTimeout(t); despeja(); X.parte = null; ok(); }; w.port.postMessage("fim"); }); },
      fechar: function () { f.getTracks().forEach(function (t) { t.stop(); }); try { ctx.close(); } catch (e) {} }};
    function despeja() { if (X.fila && X.fila.length && X.parte) X.parte(new Blob(X.fila), X.frames / ctx.sampleRate); X.fila = []; X.acum = 0; }
    w.port.onmessage = function (e) { var m = e.data; if (m.p && o.medir) o.medir(m.p[0], m.p[1]); if (m.f && X.parte) { X.frames += m.f.length / o.canais; X.fila.push(X.bits === 32 ? m.f.buffer : em24(m.f)); if (++X.acum >= 12) despeja(); } if (m.fim && X.fimOk) X.fimOk(); };
    return X; }
  function em24(f) { var u = new Uint8Array(f.length * 3); for (var i = 0, j = 0; i < f.length; i++) { var v = Math.round(Math.max(-1, Math.min(1, f[i])) * 8388607); u[j++] = v & 255; u[j++] = v >> 8 & 255; u[j++] = v >> 16 & 255; } return u.buffer; }

  /* ---------- medidor em dB (dois canais), com aviso de estouro ---------- */
  function medidor(cx) { cx.innerHTML = '<div class="rc-vu"><i></i></div><div class="rc-vu"><i></i></div><span class="rc-db">–∞ dB</span>'; var b = cx.querySelectorAll("i"), t = cx.querySelector("span"), est = 0, val = [0, 0];
    return function (e, d) { [e, d].forEach(function (p, k) { val[k] = Math.max(p, val[k] * 0.8); var db = 20 * Math.log10(val[k] || 1e-6); b[k].style.width = Math.max(0, Math.min(100, (db + 60) / 60 * 100)) + "%"; b[k].style.background = db > -3 ? "#ff3b3b" : db > -12 ? "#ffb020" : "#2FD08A"; });
      var m = Math.max(e, d), a = Date.now(); if (m >= 0.999) est = a; var dbm = 20 * Math.log10(Math.max(val[0], val[1]) || 1e-6); t.textContent = a - est < 1500 ? "ESTOUROU" : dbm < -60 ? "–∞ dB" : Math.round(dbm) + " dB"; t.style.color = a - est < 1500 ? "#ff3b3b" : ""; }; }

  /* ---------- aba ÁUDIO ---------- */
  var A = null, WL = null, medeA = medidor($("raMede")); async function acordado(on) { try { if (on && navigator.wakeLock) WL = await navigator.wakeLock.request("screen"); else if (WL) { WL.release(); WL = null; } } catch (e) {} }
  async function mics() { try { var ds = (await navigator.mediaDevices.enumerateDevices()).filter(function (d) { return d.kind === "audioinput" && d.deviceId && d.deviceId !== "default" && d.deviceId !== "communications"; }); [$("raMic"), $("rcMic")].forEach(function (s) { var at = s.value; s.innerHTML = '<option value="">Microfone padrão</option>'; ds.forEach(function (d, i) { var o = document.createElement("option"); o.value = d.deviceId; o.textContent = d.label || "Microfone " + (i + 1); s.appendChild(o); }); s.value = at; if (s.selectedIndex < 0) s.value = ""; }); } catch (e) {} }
  function desligar() { if (A && !A.gravando) { A.fechar(); A = null; $("raLigar").hidden = false; $("raGravar").hidden = true; $("raInfo").textContent = ""; } }
  async function ligar() { if (A) return A; try { A = await cadeia({id: $("raMic").value, canais: +$("raCan").value, ganho: +$("raGan").value, retorno: $("raRet").checked, medir: medeA}); } catch (e) { aviso(erroMic(e), true); return null; } mics(); $("raLigar").hidden = true; $("raGravar").hidden = false;
    var i = A.info, t = []; if (i.sampleSize) t.push("o microfone entrega " + i.sampleSize + " bits"); if (i.channelCount) t.push(i.channelCount > 1 ? "2 canais" : "1 canal" + ($("raCan").value === "2" ? " (os dois lados saem iguais)" : "")); $("raInfo").textContent = t.length ? "Neste aparelho " + t.join(", ") + "." : ""; return A; }
  var REL = 0, iv = 0, pausa = false;
  function telaA(on) { $("raGravar").hidden = on; $("raPausar").hidden = $("raParar").hidden = !on; $("rcAud").classList.toggle("gv-on", on); [].forEach.call(document.querySelectorAll("#raOp select"), function (x) { x.disabled = on; }); if (!on) { clearInterval(iv); $("raPausar").textContent = "❚❚ PAUSAR"; } acordado(on); }
  $("raLigar").onclick = ligar;
  $("raGravar").onclick = async function () { var a = await ligar(); if (!a || a.gravando) return; var fm = $("raFmt").value, canais = +$("raCan").value; a.gravando = true; pausa = false; telaA(true);
    var o = fm === "c" ? {soAudio: true, tipo: __gravador.formato(true)} : {soAudio: true, tipo: "audio/wav", wav: {bits: +fm, ch: canais, sr: a.ctx.sampleRate}}, it = window.__gravacoes ? await __gravacoes.comecar(o, $("raProj").value) : null;
    if (!it) { a.gravando = false; telaA(false); aviso("Este navegador não deixou guardar a gravação.", true); return; } a.it = it; a.t0 = performance.now(); a.par = 0; a.tp = 0;
    if (fm === "c") { a.mr = new MediaRecorder(new MediaStream([a.trilha]), {mimeType: o.tipo, audioBitsPerSecond: canais > 1 ? 256000 : 160000}); a.mr.ondataavailable = function (e) { if (e.data.size) it.parte(e.data, tempo()); }; a.mr.start(1000); }
    else a.gravar(+fm, function (b, s) { it.parte(b, s); if (it.item.bytes > 4e9) { aviso("O WAV chegou ao limite de 4 GB: gravação encerrada."); $("raParar").click(); } });
    $("raTam").textContent = ""; iv = setInterval(function () { $("raTempo").textContent = hhmm(tempo()); $("raTam").textContent = (it.item.bytes / 1048576).toFixed(1).replace(".", ",") + " MB"; }, 250); $("raTempo").textContent = "00:00"; };
  function tempo() { return A ? (performance.now() - A.t0 - A.par - (A.tp ? performance.now() - A.tp : 0)) / 1000 : 0; }
  $("raPausar").onclick = function () { if (!A || !A.gravando) return; pausa = !pausa; if (A.mr) pausa ? A.mr.pause() : A.mr.resume(); else A.pausar(pausa); if (pausa) A.tp = performance.now(); else { A.par += performance.now() - A.tp; A.tp = 0; } this.textContent = pausa ? "▶ CONTINUAR" : "❚❚ PAUSAR"; };
  $("raParar").onclick = async function () { var a = A; if (!a || !a.gravando || a.parando) return; a.parando = true; var s = tempo(); if (a.mr) await new Promise(function (ok) { a.mr.onstop = ok; a.mr.stop(); }); else { await a.parar(); s = a.frames / a.ctx.sampleRate; } a.mr = null; var ok = await a.it.fim(s); a.gravando = a.parando = false; telaA(false); aviso(ok ? "Áudio guardado em Minhas Gravações." : "Não deu para guardar o áudio.", !ok); };
  ["raMic", "raCan"].forEach(function (k) { $(k).onchange = function () { if (A && !A.gravando) { desligar(); ligar(); } }; });
  $("raGan").oninput = function () { $("raGanV").textContent = (this.value > 0 ? "+" : "") + this.value + " dB"; if (A) A.ganho(+this.value); }; $("raRet").onchange = function () { if (A) A.retorno(this.checked); };
  $("raTrava").onclick = function () { var t = !$("raGan").disabled; $("raGan").disabled = t; this.textContent = t ? "🔒" : "🔓"; this.setAttribute("aria-pressed", t); };
  addEventListener("beforeunload", function (e) { if ((A && A.gravando) || (window.__recCam && __recCam.gravando())) { e.preventDefault(); e.returnValue = ""; } });
  window.__rec = {aba: aba, qual: function () { return ABA; }, aoTrocar: function (f) { AVISAR.push(f); }, cadeia: cadeia, medidor: medidor, acordado: acordado, hhmm: hhmm, mics: mics, erroMic: erroMic, A: function () { return A; }};
  mics();
  /* interface de áudio ou microfone externo plugado (USB/P2): entra na lista na hora, com aviso */
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener("devicechange", function () { var n = $("raMic").options.length; mics().then(function () { if ($("raMic").options.length > n) aviso("Entrada de som nova: escolha na lista do microfone."); }); });
  addEventListener("load", function () { var h = location.hash.slice(1), nat = !!window.BWTelaNativa; aba(/^(camera|tela|audio)$/.test(h) ? h : CEL && !nat ? "camera" : "tela", true); });
})();
