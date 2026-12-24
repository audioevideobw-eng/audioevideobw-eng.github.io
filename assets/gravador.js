/* GRAVADOR DE TELA (23/12/2026, dono: "um sistema que grava a tela e seu áudio interno ou externo pelo mic no dispositivo ou mic externo").
   No computador (Chrome, Edge e app BW): tela + som do computador + microfone (o do aparelho ou um externo, à escolha), misturados num arquivo só.
   No celular a página não consegue filmar a tela (o navegador não deixa): ali grava só o ÁUDIO do microfone e explica como filmar a tela pelo aparelho.
   Tudo no aparelho: nada é enviado nem guardado na conta. Cada gravação fica em MINHAS GRAVAÇÕES (gravador-projetos.js).
   ÁREA: a pessoa marca um pedaço da tela e só ele vai para o arquivo. Aviso de GRAVANDO (borda vermelha + REC pulsando) sem sair no vídeo:
   no app do PC é uma janela que a captura não enxerga (BWTelaPC); no site só aparece quando a página do BW não está sendo filmada. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var aviso = function (t, erro) { if (window.BWAviso) (erro ? BWAviso.erro : BWAviso)(t); };
  var TEM_TELA = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia), TEM_MIC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), TEM_REC = typeof MediaRecorder !== "undefined";
  var CEL = /Android|iPhone|iPad/.test(navigator.userAgent);
  var ITEM = null, CORTE = null, PC = window.BWTelaPC || null, REC = null, PARTES = [], BLOB = null, TIPO = "", fluxos = [], ctx = null, t0 = 0, pausado = 0, tPausa = 0, bytes = 0, iv = 0, anal = null, soAudio = false;

  /* App Android de teste (montagem "tela"): a tela é gravada pelo próprio Android (BwTela.java) e o vídeo vai direto para a galeria. */
  var NATIVA = null, natOn = false, natNome = ""; try { if (window.BWTelaNativa && BWTelaNativa.disponivel()) NATIVA = window.BWTelaNativa; } catch (e) { NATIVA = null; }
  var NATV = 0; try { NATV = NATIVA ? NATIVA.versao() : 0; } catch (e) {}
  function natTela(on) { natOn = on; tela(on); $("gvPausar").hidden = true; clearInterval(iv); iv = 0; window.__gravador.gravando = on;
    if (on) { t0 = performance.now(); pausado = 0; tPausa = 0; $("gvTam").textContent = ""; iv = setInterval(function () { $("gvTempo").textContent = hhmm(decorrido()); }, 500); } }
  addEventListener("bw-tela", function (e) { var d = (e && e.detail) || {};
    if (d.estado === "salvando") { aviso("Juntando a imagem com o som. Só um instante…"); return; }
    if (d.estado === "gravando") { natNome = d.nome || ""; natTela(true); aviso("Gravando a tela. Para terminar, toque em PARAR aqui ou no aviso."); }
    else if (d.estado === "pronto") { natTela(false); soltarBlob(); $("gvVer").hidden = $("gvOuvir").hidden = true; [].forEach.call(document.querySelectorAll("#gvFim .tf-acoes button"), function (b) { b.hidden = b.id !== "gvNova"; });
      $("gvInfo").textContent = "Vídeo salvo na galeria do aparelho, na pasta Movies/" + (NATV > 1 ? "Minhas Gravações" : "Brightway") + (d.nome ? " (" + d.nome + ")" : "") + "."; $("gvFim").hidden = false; window.__gravador.ultimo = {nativa: true, nome: d.nome || ""}; if (window.__gravacoes) __gravacoes.nativa(d.nome || "Gravação da tela"); aviso("Gravação salva na galeria."); }
    else if (d.estado === "negado") { natTela(false); aviso(d.motivo === "microfone" ? "Sem permissão do microfone: desmarque o microfone ou permita." : "Gravação cancelada: a permissão não foi dada.", true); }
    else if (d.estado === "erro") { natTela(false); aviso(d.motivo === "antigo" ? "Gravar a tela precisa do Android 10 ou mais novo." : d.motivo === "ocupado" ? "Ainda estou salvando a gravação anterior. Espere um instante." : "Não deu para gravar a tela neste aparelho." + (d.motivo ? " (" + d.motivo + ")" : ""), true); } });
  (function ligarTopo() { var v = $("btnVoltar"); if (v) v.onclick = function () { if (history.length > 1) history.back(); else location.href = "marketing.html"; }; })();
  function formato(audio, grande) { var l = audio ? ["audio/mp4;codecs=mp4a.40.2", "audio/webm;codecs=opus", "audio/webm", "audio/mp4"] : (grande ? ["video/mp4;codecs=avc1.640033,mp4a.40.2", "video/webm;codecs=vp9,opus"] : []).concat(["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"]);
    for (var i = 0; i < l.length; i++) if (MediaRecorder.isTypeSupported(l[i])) return l[i]; return ""; }
  function hhmm(s) { s = Math.max(0, Math.floor(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" : "") + String(m).padStart(2, "0") + ":" + String(x).padStart(2, "0"); }
  function mb(b) { return b >= 1073741824 ? String((b / 1073741824).toFixed(2)).replace(".", ",") + " GB" : String((b / 1048576).toFixed(1)).replace(".", ",") + " MB"; }
  function decorrido() { return (performance.now() - t0 - pausado - (tPausa ? performance.now() - tPausa : 0)) / 1000; }
  function nomeArq() { var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); }; return "gravacao-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + (/mp4/.test(TIPO) ? (soAudio ? ".m4a" : ".mp4") : (soAudio ? ".weba" : ".webm")); }

  async function microfones() { try { var ds = await navigator.mediaDevices.enumerateDevices(), s = $("gvMicQual"), atual = s.value; var ms = ds.filter(function (d) { return d.kind === "audioinput" && d.deviceId; });
      s.innerHTML = '<option value="">Microfone padrão</option>'; ms.forEach(function (d, i) { if (d.deviceId === "default" || d.deviceId === "communications") return; var o = document.createElement("option"); o.value = d.deviceId; o.textContent = d.label || "Microfone " + (i + 1); s.appendChild(o); }); s.value = atual; if (s.value !== atual) s.value = ""; } catch (e) {} }

  function limparFluxos() { fluxos.forEach(function (f) { f.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} }); }); fluxos = []; if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; } anal = null; clearInterval(iv); iv = 0; }
  function tela(gravando) { $("gvCaixa").classList.toggle("gv-on", gravando); $("gvGravar").hidden = gravando; $("gvPausar").hidden = $("gvParar").hidden = !gravando; [].forEach.call(document.querySelectorAll("#gvOp input,#gvOp select"), function (x) { x.disabled = gravando; }); if (!gravando) { $("gvNiv").style.width = "0"; $("gvPausar").textContent = "❚❚ PAUSAR"; } }

  var GUARDOU = false, TITULO = document.title, SELO = null;
  /* ---------- quadro da tela: medir, miniatura e imagem para escolher a área ---------- */
  function quadroDe(tr) { return new Promise(function (ok) { var v = document.createElement("video"), feito = false; v.muted = true; v.playsInline = true; v.srcObject = new MediaStream([tr]);
    function fim(c) { if (feito) return; feito = true; v.srcObject = null; ok(c); }
    v.onloadeddata = function () { setTimeout(function () { try { var c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d").drawImage(v, 0, 0); fim(c.width ? c : null); } catch (e) { fim(null); } }, 120); };
    v.play().catch(function () {}); setTimeout(function () { fim(null); }, 5000); }); }
  async function medir(tr) { var s = tr.getSettings(); if (s.width && s.height) return {w: s.width, h: s.height}; var c = await quadroDe(tr); return c ? {w: c.width, h: c.height} : {w: 1920, h: 1080}; }
  function areaDaFoto(r) { var c = document.createElement("canvas"); c.width = r.w; c.height = r.h; c.getContext("2d").drawImage($("gvImg"), -r.x, -r.y); return c; }
  async function miniatura(c) { try { if (!c) return ""; var k = Math.min(1, 320 / Math.max(c.width, c.height)), m = document.createElement("canvas"); m.width = Math.max(1, Math.round(c.width * k)); m.height = Math.max(1, Math.round(c.height * k)); m.getContext("2d").drawImage(c, 0, 0, m.width, m.height); return m.toDataURL("image/jpeg", 0.7); } catch (e) { return ""; } }

  /* ---------- escolher a área ---------- */
  var S = {x: 0.1, y: 0.1, w: 0.8, h: 0.8}, PROP = 0;
  function pinta() { var e = $("gvSel").style, c = $("gvImg"); e.left = S.x * 100 + "%"; e.top = S.y * 100 + "%"; e.width = S.w * 100 + "%"; e.height = S.h * 100 + "%"; $("gvMed").textContent = "Área: " + par(S.w * c.width) + " × " + par(S.h * c.height) + " pixels de " + c.width + " × " + c.height + "."; }
  function par(n) { n = Math.max(2, Math.round(n)); return n - n % 2; }
  function prende(ax, ay, bx, by) { var c = $("gvImg"), f = function (v) { return Math.min(1, Math.max(0, v)); }; bx = f(bx); by = f(by); var w = Math.abs(bx - ax), h = Math.abs(by - ay);
    if (PROP) { var q = PROP * c.height / c.width; if (w / q > h) h = w / q; else w = h * q; var mw = bx < ax ? ax : 1 - ax, mh = by < ay ? ay : 1 - ay, k = Math.min(1, mw / w, mh / h); w *= k; h *= k; }
    S = {x: bx < ax ? ax - w : ax, y: by < ay ? ay - h : ay, w: w, h: h}; }
  (function () { var q = $("gvQuadro"), de = null; function em(e) { var r = q.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
    q.addEventListener("pointerdown", function (e) { if (!CORTE) return; e.preventDefault(); try { q.setPointerCapture(e.pointerId); } catch (x) {} var p = em(e), c = e.target.dataset && e.target.dataset.c;
      if (c) de = {t: "canto", x: c.indexOf("w") > -1 ? S.x + S.w : S.x, y: c.charAt(0) === "n" ? S.y + S.h : S.y}; else if (e.target === $("gvSel")) de = {t: "move", x: p[0] - S.x, y: p[1] - S.y}; else de = {t: "novo", x: Math.min(1, Math.max(0, p[0])), y: Math.min(1, Math.max(0, p[1]))}; });
    q.addEventListener("pointermove", function (e) { if (!de) return; var p = em(e); if (de.t === "move") { S.x = Math.min(1 - S.w, Math.max(0, p[0] - de.x)); S.y = Math.min(1 - S.h, Math.max(0, p[1] - de.y)); } else prende(de.x, de.y, p[0], p[1]); pinta(); });
    function solta() { if (!de) return; de = null; if (S.w * $("gvImg").width < 64 || S.h * $("gvImg").height < 64) { S = {x: 0.1, y: 0.1, w: 0.8, h: 0.8}; if (PROP) prende(0.1, 0.1, 0.9, 0.9); pinta(); } }
    q.addEventListener("pointerup", solta); q.addEventListener("pointercancel", solta);
    $("gvProp").addEventListener("click", function (e) { var b = e.target.closest("[data-prop]"); if (!b) return; PROP = +b.dataset.prop || 0; marcaProp(); if (PROP) prende(S.x, S.y, S.x + S.w, S.y + S.h); pinta(); });
  })();
  function marcaProp() { [].forEach.call(document.querySelectorAll("#gvProp [data-prop]"), function (b) { b.classList.toggle("bw-btn--primario", (+b.dataset.prop || 0) === PROP); }); }
  async function fotoDaTela(tr, espera) { if (PC && PC.esconder) { try { await PC.esconder(1500); } catch (e) {} await new Promise(function (r) { setTimeout(r, 700); }); }   /* app do PC: a janela do BW sai da frente sozinha */
    else if (espera) for (var i = 5; i > 0 && CORTE; i--) { $("gvFoto").textContent = "↻ TROQUE DE JANELA… " + i; await new Promise(function (r) { setTimeout(r, 1000); }); }
    $("gvFoto").textContent = PC ? "↻ NOVA IMAGEM" : "↻ NOVA IMAGEM EM 5 s"; var c = await quadroDe(tr); if (c) { var d = $("gvImg"); d.width = c.width; d.height = c.height; d.getContext("2d").drawImage(c, 0, 0); } return !!c; }
  function escolherArea(tr) { return new Promise(function (ok) { var acabou = function (r) { if (!CORTE) return; CORTE = null; $("gvEsc").hidden = true; $("gvGravar").hidden = false; tr.removeEventListener("ended", cai); ok(r); }, cai = function () { acabou(null); };
      CORTE = {fim: acabou}; $("gvGravar").hidden = true; tr.addEventListener("ended", cai);
      fotoDaTela(tr, false).then(function (tem) { if (!CORTE) return; if (!tem) { aviso("Não consegui a imagem da tela para marcar a área.", true); acabou(null); return; } marcaProp(); $("gvEsc").hidden = false; pinta(); $("gvEsc").scrollIntoView({block: "nearest"}); });
      $("gvFoto").onclick = function () { fotoDaTela(tr, true).then(function () { if (CORTE) pinta(); }); };
      $("gvUsar").onclick = function () { var c = $("gvImg"), w = par(S.w * c.width), h = par(S.h * c.height), x = Math.round(S.x * c.width), y = Math.round(S.y * c.height); x -= x % 2; y -= y % 2; w = Math.min(w, c.width - x); h = Math.min(h, c.height - y); w -= w % 2; h -= h % 2; acabou({x: x, y: y, w: w, h: h, W: c.width, H: c.height}); };
      $("gvSair").onclick = function () { acabou(null); }; }); }
  /* só a área vai para o arquivo. Pelo fluxo de quadros (Chrome/Edge/app): não para quando a página fica escondida */
  function recortar(tr, r) {
    if (window.MediaStreamTrackProcessor && window.MediaStreamTrackGenerator && window.VideoFrame) {
      var pr = new MediaStreamTrackProcessor({track: tr}), ge = new MediaStreamTrackGenerator({kind: "video"});
      var ult = null, em = 0, ts = 0, ctl = null, bat = 0;   /* tela parada quase não manda quadros: repete o último para o vídeo não ficar com buraco */
      function manda(n) { try { ctl.enqueue(n.clone()); if (ult) ult.close(); ult = n; em = performance.now(); ts = n.timestamp; } catch (e) { try { n.close(); } catch (x) {} } }
      pr.readable.pipeThrough(new TransformStream({start: function (c) { ctl = c; bat = setInterval(function () { if (tr.readyState === "ended") { clearInterval(bat); if (ult) { ult.close(); ult = null; } return; } var d = performance.now() - em; if (ult && d > 400) manda(new VideoFrame(ult, {timestamp: Math.round(ts + d * 1000)})); }, 200); },
        transform: function (f) { var v = f.visibleRect, kx = v.width / r.W, ky = v.height / r.H, n = null; try { n = new VideoFrame(f, {timestamp: Math.max(f.timestamp, ts + 1), visibleRect: {x: v.x + pr2(r.x * kx), y: v.y + pr2(r.y * ky), width: Math.max(2, pr2(r.w * kx)), height: Math.max(2, pr2(r.h * ky))}, displayWidth: r.w, displayHeight: r.h}); } catch (e) {} f.close(); if (n) manda(n); }})).pipeTo(ge.writable).catch(function () {});
      return ge; }
    var v = document.createElement("video"), c = document.createElement("canvas"), x; v.muted = true; v.playsInline = true; v.srcObject = new MediaStream([tr]); v.play().catch(function () {}); c.width = r.w; c.height = r.h; x = c.getContext("2d");
    var s = c.captureStream(30), h = setInterval(function () { if (tr.readyState === "ended") { clearInterval(h); return; } if (v.videoWidth) x.drawImage(v, r.x * v.videoWidth / r.W, r.y * v.videoHeight / r.H, r.w * v.videoWidth / r.W, r.h * v.videoHeight / r.H, 0, 0, r.w, r.h); }, 33); fluxos.push(s); return s.getVideoTracks()[0]; }
  function pr2(n) { n = Math.round(n); return n - n % 2; }

  /* ---------- aviso de GRAVANDO: borda vermelha + REC pulsando, fora do arquivo ---------- */
  function vermelhos(c, r) { if (!c) return 0; var x = c.getContext("2d"), n = 0, t = 0, y0 = r ? r.y : 0, h = r ? r.h : c.height, x0 = r ? r.x : 0, w = r ? r.w : c.width; for (var i = 1; i < 40; i++) for (var d = 0; d < 6; d += 2) { var p = x.getImageData(Math.min(c.width - 1, Math.round(x0 + w * i / 40)), Math.min(c.height - 1, y0 + d), 1, 1).data; t++; if (p[0] > 170 && p[1] < 90 && p[2] < 90) n++; } return n / t; }
  async function mostrarRec(tr, r) { var s = tr.getSettings().displaySurface;
    if (PC && PC.borda) { try { var antes = vermelhos(await quadroDe(tr), r); await PC.borda(r ? {x: r.x / r.W, y: r.y / r.H, w: r.w / r.W, h: r.h / r.H} : {x: 0, y: 0, w: 1, h: 1}); await new Promise(function (k) { setTimeout(k, 500); });
        /* prova antes de começar: se a borda aparecer na captura (Windows antigo), ela sai — nunca vai para o arquivo */
        if (vermelhos(await quadroDe(tr), r) > antes + 0.3) { PC.tirar(); window.__gravador.borda = "tirada"; aviso("Neste Windows a borda sairia no vídeo: gravando sem ela."); } else window.__gravador.borda = "pc"; } catch (e) { try { PC.tirar(); } catch (x) {} } return; }
    if (s === "monitor" || !s) { window.__gravador.borda = "nenhuma"; return; }   /* tela inteira pelo site: a borda apareceria no vídeo */
    SELO = document.createElement("div"); SELO.innerHTML = '<div class="gv-borda"></div><div class="gv-selo"><i></i>REC</div>'; document.body.appendChild(SELO); window.__gravador.borda = "pagina"; }
  function tirarRec() { document.title = TITULO; if (SELO) { SELO.remove(); SELO = null; } if (PC && PC.tirar) { try { PC.tirar(); } catch (e) {} } }

  var OCUPADO = false;
  async function gravar() { if (OCUPADO) return; OCUPADO = true; try { await gravarJa(); } finally { OCUPADO = false; } }
  async function gravarJa() {
    if (NATIVA && $("gvTela").checked) { if (natOn) return; $("gvFim").hidden = true; try { if (NATV > 2) NATIVA.iniciarSom($("gvSom").checked ? 2 : $("gvMic").checked ? 1 : 0, {2160: 3840, 1080: 1920, 720: 1280}[$("gvQual").value] || 1920); else if (NATV > 1) NATIVA.iniciarCom(!!$("gvMic").checked, {2160: 3840, 1080: 1920, 720: 1280}[$("gvQual").value] || 1920); else NATIVA.iniciar(!!$("gvMic").checked); } catch (e) { aviso("Não deu para gravar a tela neste aparelho.", true); } return; }
    if (REC || CORTE) return; var querTela = TEM_TELA && !CEL && $("gvTela").checked, querSom = querTela && $("gvSom").checked, querMic = $("gvMic").checked || !querTela;
    if (!TEM_REC) { aviso("Este navegador não grava. Use o Chrome ou o Edge.", true); return; }
    soAudio = !querTela; var fTela = null, fMic = null; $("gvFim").hidden = true; soltarBlob();
    try {
      if (querTela) { var q = +$("gvQual").value, v = {frameRate: {ideal: 30, max: 30}}; if (q) { v.height = {ideal: q, max: q}; v.width = {ideal: Math.round(q * 16 / 9), max: Math.round(q * 16 / 9)}; }
        fTela = await navigator.mediaDevices.getDisplayMedia({video: v, audio: querSom ? {echoCancellation: false, noiseSuppression: false, autoGainControl: false} : false, systemAudio: querSom ? "include" : "exclude", selfBrowserSurface: "exclude"}); fluxos.push(fTela); }
      if (querMic) { if (!TEM_MIC) throw new Error("sem-mic"); var id = $("gvMicQual").value; try { fMic = await navigator.mediaDevices.getUserMedia({audio: {deviceId: id ? {exact: id} : undefined, echoCancellation: !querSom, noiseSuppression: true, autoGainControl: true}}); fluxos.push(fMic); microfones(); }
        catch (e) { if (!querTela) throw e; aviso("Não consegui usar o microfone: gravando sem ele.", true); fMic = null; } }
    } catch (e) { limparFluxos(); var n = e && e.name; aviso(n === "NotAllowedError" ? "Gravação cancelada: a permissão não foi dada." : n === "NotFoundError" || e.message === "sem-mic" ? "Não achei microfone neste aparelho." : "Não deu para começar a gravar aqui.", true); return; }
    /* ÁREA: a pessoa marca o pedaço da tela antes de começar */
    var cru = fTela ? fTela.getVideoTracks()[0] : null, rec = null, tam = cru ? await medir(cru) : null;
    if (cru && $("gvArea").value === "area") { rec = await escolherArea(cru); if (!rec) { limparFluxos(); return; } if (cru.readyState === "ended") { limparFluxos(); aviso("O compartilhamento da tela foi encerrado.", true); return; } }
    /* mistura o som do computador e o microfone numa trilha só */
    var trilhas = [], somTela = fTela ? fTela.getAudioTracks() : [], somMic = fMic ? fMic.getAudioTracks() : [];
    if (fTela) { var tv = cru; if (rec) { try { tv = recortar(cru, rec, tam); } catch (e) { limparFluxos(); aviso("Este navegador não grava só uma área. Use a tela toda.", true); return; } tam = {w: rec.w, h: rec.h}; } trilhas.push(tv); }
    if (somTela.length || somMic.length) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); var dest = ctx.createMediaStreamDestination(); anal = ctx.createAnalyser(); anal.fftSize = 512;
        if (somTela.length) ctx.createMediaStreamSource(new MediaStream(somTela)).connect(anal); if (somMic.length) ctx.createMediaStreamSource(new MediaStream(somMic)).connect(anal);
        anal.connect(dest); trilhas = trilhas.concat(dest.stream.getAudioTracks()); if (ctx.state === "suspended") ctx.resume(); } catch (e) { trilhas = trilhas.concat(somTela.length ? somTela : somMic); } }
    if (querSom && !somTela.length) aviso("Sem o som do computador: marque “Compartilhar áudio” ao escolher a tela.", true);
    if (!trilhas.length) { limparFluxos(); aviso("Nada para gravar: escolha a tela ou o microfone.", true); return; }
    var maior = tam ? Math.max(tam.w, tam.h) : 0, mini = cru ? await miniatura(rec ? areaDaFoto(rec) : await quadroDe(cru)) : ""; TIPO = formato(soAudio, maior > 1920); PARTES = []; bytes = 0; pausado = 0; tPausa = 0;
    try { REC = new MediaRecorder(new MediaStream(trilhas), TIPO ? {mimeType: TIPO, videoBitsPerSecond: soAudio ? undefined : maior > 2560 ? 35e6 : maior > 1920 ? 20e6 : maior > 1280 ? 12e6 : 7e6, audioBitsPerSecond: 192000} : undefined); } catch (e) { limparFluxos(); aviso("Este navegador não conseguiu gravar neste formato.", true); return; }
    TIPO = REC.mimeType || TIPO;
    ITEM = window.__gravacoes ? await __gravacoes.comecar({tipo: TIPO, soAudio: soAudio, w: tam ? tam.w : 0, h: tam ? tam.h : 0, mini: mini}) : null; var item = ITEM;
    REC.ondataavailable = function (e) { if (e.data && e.data.size) { PARTES.push(e.data); bytes += e.data.size; if (item) item.parte(e.data, decorrido()); } };
    if (cru) await mostrarRec(cru, rec);
    if (cru && cru.readyState === "ended") { REC = null; if (ITEM) ITEM.largar(); ITEM = null; limparFluxos(); tirarRec(); aviso("O compartilhamento da tela foi encerrado.", true); return; }
    REC.onstop = pronto; REC.onerror = function () { aviso("A gravação parou por um erro do navegador.", true); parar(); };
    if (fTela) fTela.getVideoTracks()[0].addEventListener("ended", parar);   /* a pessoa tocou em "Parar compartilhamento" na barra do navegador */
    REC.start(1000); t0 = performance.now(); tela(true);
    var buf = anal ? new Uint8Array(anal.fftSize) : null;
    iv = setInterval(function () { $("gvTempo").textContent = hhmm(decorrido()); document.title = "🔴 REC " + hhmm(decorrido()); $("gvTam").textContent = mb(bytes);
      if (buf) { anal.getByteTimeDomainData(buf); var pico = 0; for (var i = 0; i < buf.length; i++) pico = Math.max(pico, Math.abs(buf[i] - 128)); $("gvNiv").style.width = Math.min(100, Math.round(pico / 128 * 140)) + "%"; } }, 200);
    window.__gravador.gravando = true;
  }
  function pausar() { if (!REC) return; if (REC.state === "recording") { REC.pause(); tPausa = performance.now(); $("gvPausar").textContent = "▶ CONTINUAR"; } else if (REC.state === "paused") { REC.resume(); pausado += performance.now() - tPausa; tPausa = 0; $("gvPausar").textContent = "❚❚ PAUSAR"; } }
  function parar() { if (natOn) { try { NATIVA.parar(); } catch (e) {} return; } if (!REC) return; if (tPausa) { pausado += performance.now() - tPausa; tPausa = 0; } var r = REC; if (r.state !== "inactive") { try { r.stop(); } catch (e) { pronto(); } } }
  function soltarBlob() { GUARDOU = false; [$("gvVer"), $("gvOuvir")].forEach(function (m) { if (m.src) { URL.revokeObjectURL(m.src); m.removeAttribute("src"); m.load(); } }); BLOB = null; }
  function pronto() {
    if (!REC) return; var dur = decorrido(), it = ITEM; ITEM = null; REC = null; tirarRec(); limparFluxos(); tela(false); window.__gravador.gravando = false;
    if (!PARTES.length) { if (it) it.largar(); aviso("A gravação ficou vazia.", true); return; }
    BLOB = new Blob(PARTES, {type: TIPO.split(";")[0] || (soAudio ? "audio/webm" : "video/webm")}); PARTES = [];
    var m = soAudio ? $("gvOuvir") : $("gvVer"); $("gvVer").hidden = soAudio; $("gvOuvir").hidden = !soAudio; m.src = URL.createObjectURL(BLOB);
    $("gvInfo").textContent = (soAudio ? "Áudio" : "Vídeo") + " de " + hhmm(dur) + " · " + mb(BLOB.size) + " · " + (/mp4/.test(TIPO) ? "MP4" : "WebM") + ". Guardando em Minhas Gravações…"; $("gvFim").hidden = false; GUARDOU = false;
    (it ? it.fim(dur) : Promise.resolve(false)).then(function (ok) { GUARDOU = ok; $("gvInfo").textContent = $("gvInfo").textContent.replace("Guardando em Minhas Gravações…", ok ? "Guardada em Minhas Gravações, neste aparelho." : "Baixe para guardar: ao sair desta página a gravação some."); window.__gravador.guardou = ok; });
    window.__gravador.ultimo = {tipo: TIPO, tamanho: BLOB.size, segundos: dur, soAudio: soAudio};
  }
  function baixar() { if (!BLOB) return; var a = document.createElement("a"); a.href = URL.createObjectURL(BLOB); a.download = nomeArq(); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
  async function enviar() { if (!BLOB) return; try { var f = new File([BLOB], nomeArq(), {type: BLOB.type}); if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: "Gravação"}); return; } } catch (e) { if (e && e.name === "AbortError") return; } baixar(); }

  $("gvGravar").onclick = gravar; $("gvPausar").onclick = pausar; $("gvParar").onclick = parar; $("gvBaixar").onclick = baixar; $("gvEnviar").onclick = enviar;
  $("gvNova").onclick = function () { soltarBlob(); $("gvFim").hidden = true; [].forEach.call(document.querySelectorAll("#gvFim .tf-acoes button"), function (b) { b.hidden = false; }); };
  $("gvTela").onchange = function () { $("gvSom").disabled = !this.checked; if (!this.checked) $("gvMic").checked = true; if (NATIVA) $("gvGravar").textContent = this.checked ? "● GRAVAR TELA" : "● GRAVAR ÁUDIO"; };
  $("gvMicQual").onchange = function () { $("gvMic").checked = true; };
  addEventListener("beforeunload", function (e) { if (REC || (BLOB && !GUARDOU && !window.__gravador.semAviso)) { e.preventDefault(); e.returnValue = ""; } });
  if (!TEM_TELA || CEL) { /* celular: só áudio */
    $("gvTela").checked = false; $("gvTela").closest("label").hidden = true; $("gvSom").closest("label").hidden = true; $("gvQual").closest("label").hidden = NATV < 2; $("gvArea").closest("label").hidden = true; $("gvMic").checked = true; $("gvDica").hidden = true;
    $("gvSem").hidden = false; $("gvSem").innerHTML = "<b>No celular, a página não consegue filmar a tela</b> (o navegador não deixa). Quem grava a tela por aqui no Android é o app <b>REC BW (BETA)</b>, em teste. Sem ele, use o gravador do próprio aparelho: no Android, deslize o painel de cima e toque em <b>Gravador de tela</b>; no iPhone, abra a Central de Controle e toque em <b>Gravação de Tela</b>. Depois, edite o vídeo no BW.";
    $("gvGravar").textContent = "● GRAVAR ÁUDIO";
    if (!NATIVA) $("rcTela").classList.add("gv-soinfo");   /* a página não filma a tela: aqui fica só a explicação; o som tem a aba dele */
    if (NATIVA) { $("gvTela").closest("label").hidden = false; $("gvTela").checked = true; $("gvMic").checked = false; $("gvGravar").textContent = "● GRAVAR TELA";
      $("gvSem").innerHTML = "Este app grava a <b>tela do aparelho</b>: o Android pergunta se pode começar e o vídeo vai direto para a galeria (Movies/" + (NATV > 1 ? "Minhas Gravações" : "Brightway") + "). Marque o microfone para gravar também a sua voz. Depois de começar, <b>pode sair desta página e usar o app à vontade</b>: a gravação continua. Para terminar, toque em PARAR no aviso do Android ou volte aqui. Se o Android perguntar, escolha <b>tela inteira</b>. O sinal de gravando é o do próprio Android, no alto da tela. " + (NATV > 2 ? "<b>Som do aparelho</b> grava o que estiver tocando nele (um vídeo, uma música), <b>sem o microfone</b>; o Android pede a permissão de áudio mesmo assim. Alguns apps proíbem e saem em silêncio." : "O som interno do aparelho ainda não entra.");
      if (NATV > 2) { var ls = $("gvSom").closest("label"); ls.hidden = false; ls.lastChild.textContent = " 🔊 Som do aparelho (sem microfone)"; $("gvSom").checked = false; $("gvSom").addEventListener("change", function () { if (this.checked) $("gvMic").checked = false; }); $("gvMic").addEventListener("change", function () { if (this.checked) $("gvSom").checked = false; }); } } }
  else if (window.BW_APP) $("gvDica").innerHTML = (PC ? "Enquanto grava, uma <b>borda vermelha com REC</b> mostra o que está sendo gravado; ela não sai no vídeo. " : "") + "No app BW a gravação pega a <b>tela inteira</b> onde a janela do BW está, já com o <b>som do computador</b>.";
  if (!NATIVA && (!TEM_REC || !TEM_MIC)) { $("gvGravar").disabled = !TEM_REC; if (!TEM_REC) { $("gvSem").hidden = false; $("gvSem").textContent = "Este navegador não tem gravação. Abra pelo Chrome ou pelo Edge."; } }
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener("devicechange", microfones); microfones();
  window.__gravador = {gravando: false, ultimo: null, guardou: false, borda: "", area: function (a) { S = a; if (CORTE) pinta(); }, parar: parar, blob: function () { return BLOB; }, formato: formato};
  /* a pessoa saiu para usar o app e voltou com o Android ainda gravando: mostra o PARAR de novo (o tempo de antes não é conhecido) */
  try { if (NATIVA && NATIVA.gravando()) { natTela(true); clearInterval(iv); iv = 0; $("gvTempo").textContent = "gravando"; } } catch (e) {}
  try { if (window.BWDiag && BWDiag.estado) BWDiag.estado(function () { return "Gravador: " + (REC ? "gravando " + hhmm(decorrido()) + " · " + mb(bytes) : BLOB ? "gravação pronta de " + mb(BLOB.size) : "parado"); }); } catch (e) {}
})();
