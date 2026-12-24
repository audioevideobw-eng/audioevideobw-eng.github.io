/* REC BW — AO VIVO (etapa 1 do "nosso OBS", 23/12/2026): o celular vira CÂMERA WI-FI.
   A imagem e o som vão DIRETO do celular para quem assiste (WebRTC, ponto a ponto, sem servidor de vídeo no meio e sem servidor de
   fora para achar o caminho: por isso funciona na MESMA rede Wi-Fi). Pelo canal de avisos (o mesmo do controle do editor) só passam os
   "apertos de mão" da ligação — texto curto; nenhuma imagem, nenhum som, nada fica guardado.
   CONTROLE REMOTO (etapa 2): junto com o vídeo vai um canal de dados direto entre os dois aparelhos — o celular conta o estado da câmera e quem
   recebe pode mandar comandos (só os que o celular aceitar; ele decide).
   Uso: BWAoVivo.enviar(function(){return MediaStream}, aoMudar, aoComando) → {codigo, trocar(track), estado(obj), parar(), quantos()}
        BWAoVivo.receber(codigo, aoFluxo, aoEstado, aoDados) → {manda(obj), parar()} */
(function () {
  "use strict";
  function cli() { return window.__BWAoVivoCliente || (window.BWSync && BWSync.cliente && BWSync.cliente()); }
  function gerar() { var L = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "", a = new Uint32Array(6); crypto.getRandomValues(a); for (var i = 0; i < 6; i++) s += L[a[i] % L.length]; return s; }
  function canal(cod) { var c = cli(); if (!c || !c.channel || !window.RTCPeerConnection) return null; return c.channel("bwr-" + cod, {config: {broadcast: {self: false, ack: false}}}); }
  function manda(ch, ev, d) { try { ch.send({type: "broadcast", event: ev, payload: d}); } catch (e) {} }
  function fecha(ch) { try { ch.unsubscribe(); } catch (e) {} try { cli().removeChannel(ch); } catch (e) {} }
  function limpo(cod) { return String(cod || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); }

  function enviar(fluxo, aoMudar, aoComando) { var cod = gerar(), ch = canal(cod), P = {}, D = {}, vivo = true; if (!ch) return null;
    function conta() { var n = 0; for (var k in P) if (P[k].connectionState === "connected") n++; return n; }
    function avisa() { if (aoMudar) aoMudar(conta()); }
    function tira(id) { if (P[id]) { try { P[id].close(); } catch (e) {} delete P[id]; delete D[id]; } avisa(); }
    async function novo(id) { var ja = P[id]; if (ja && (ja.connectionState === "connected" || ((ja.connectionState === "new" || ja.connectionState === "connecting") && Date.now() - ja.__t < 9000))) return; tira(id); var f = fluxo(); if (!f || !vivo) return; var pc = P[id] = new RTCPeerConnection({iceServers: []}); pc.__t = Date.now();
      f.getTracks().forEach(function (t) { pc.addTrack(t, f); });
      try { var dc = D[id] = pc.createDataChannel("ctl"); dc.onmessage = function (e) { if (!aoComando || typeof e.data !== "string" || e.data.length > 300) return; try { var o = JSON.parse(e.data); if (o && typeof o === "object" && !Array.isArray(o)) aoComando(o); } catch (x) {} }; } catch (e) {}
      pc.onicecandidate = function (e) { if (e.candidate) manda(ch, "gelo", {para: id, c: e.candidate.toJSON()}); };
      pc.onconnectionstatechange = function () { if (pc.connectionState === "failed" || pc.connectionState === "closed") { if (P[id] === pc) tira(id); } else avisa(); };
      try { await pc.setLocalDescription(await pc.createOffer());
        pc.getSenders().forEach(function (s) { if (s.track && s.track.kind === "video") { try { var p = s.getParameters(); if (!p.encodings || !p.encodings.length) p.encodings = [{}]; p.encodings[0].maxBitrate = 8e6; p.degradationPreference = "maintain-resolution"; s.setParameters(p).catch(function () {}); } catch (e) {} } });
        manda(ch, "oferta", {para: id, sdp: pc.localDescription.sdp}); } catch (e) { tira(id); } }
    ch.on("broadcast", {event: "oi"}, function (m) { var id = m.payload && m.payload.id; if (typeof id !== "string" || !/^[A-Z0-9]{6,12}$/.test(id)) return; if (P[id] || Object.keys(P).length < 4) novo(id); })
      .on("broadcast", {event: "resposta"}, function (m) { var d = m.payload || {}, pc = P[d.de]; if (pc && pc.signalingState === "have-local-offer") pc.setRemoteDescription({type: "answer", sdp: d.sdp}).catch(function () {}); })
      .on("broadcast", {event: "gelo"}, function (m) { var d = m.payload || {}, pc = P[d.de]; if (pc && d.c) pc.addIceCandidate(d.c).catch(function () {}); })
      .on("broadcast", {event: "tchau"}, function (m) { var d = m.payload || {}; if (d.de) tira(d.de); })
      .subscribe(function (st) { if (st === "SUBSCRIBED") manda(ch, "pronto", {}); });
    return {codigo: cod, quantos: conta, estado: function (o) { var j = JSON.stringify(o); for (var k in D) if (D[k].readyState === "open") { try { D[k].send(j); } catch (e) {} } },
      trocar: function (t) { for (var k in P) P[k].getSenders().forEach(function (s) { if (s.track && t && s.track.kind === t.kind || (!s.track && t && t.kind === "video")) s.replaceTrack(t).catch(function () {}); }); },
      parar: function () { vivo = false; manda(ch, "fim", {}); for (var k in P) tira(k); setTimeout(function () { fecha(ch); }, 300); }}; }

  function receber(cod, aoFluxo, aoEstado, aoDados) { cod = limpo(cod); var ch = cod.length === 6 ? canal(cod) : null; if (!ch) return null; var id = gerar() + gerar(), pc = null, dc = null, tp = 0, vivo = true;
    function est(e) { if (aoEstado && vivo) aoEstado(e); }
    function oi() { if (vivo && (!pc || pc.connectionState !== "connected")) manda(ch, "oi", {id: id}); }
    ch.on("broadcast", {event: "oferta"}, async function (m) { var d = m.payload || {}; if (d.para !== id) return; if (pc) { try { pc.close(); } catch (e) {} } var eu = pc = new RTCPeerConnection({iceServers: []}), fl = new MediaStream();
        eu.ontrack = function (e) { fl.addTrack(e.track); aoFluxo(fl); };
        eu.ondatachannel = function (e) { dc = e.channel; dc.onmessage = function (m) { if (!aoDados || pc !== eu) return; try { aoDados(JSON.parse(m.data)); } catch (x) {} }; };
        eu.onicecandidate = function (e) { if (e.candidate) manda(ch, "gelo", {de: id, c: e.candidate.toJSON()}); };
        eu.onconnectionstatechange = function () { if (pc !== eu) return; est(eu.connectionState === "connected" ? "ligado" : eu.connectionState === "failed" || eu.connectionState === "disconnected" ? "caiu" : "ligando"); };
        try { await eu.setRemoteDescription({type: "offer", sdp: d.sdp}); await eu.setLocalDescription(await eu.createAnswer()); manda(ch, "resposta", {de: id, sdp: eu.localDescription.sdp}); est("ligando"); } catch (e) { est("erro"); } })
      .on("broadcast", {event: "gelo"}, function (m) { var d = m.payload || {}; if (d.para === id && pc && d.c) pc.addIceCandidate(d.c).catch(function () {}); })
      .on("broadcast", {event: "pronto"}, oi)
      .on("broadcast", {event: "fim"}, function () { if (pc) { try { pc.close(); } catch (e) {} pc = null; } est("fim"); })
      .subscribe(function (st) { if (st === "SUBSCRIBED") { est("esperando"); oi(); clearInterval(tp); tp = setInterval(oi, 2500); } else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") est("erro"); });
    return {manda: function (o) { if (dc && dc.readyState === "open") { try { dc.send(JSON.stringify(o)); return true; } catch (e) {} } return false; }, parar: function () { manda(ch, "tchau", {de: id}); vivo = false; clearInterval(tp); if (pc) { try { pc.close(); } catch (e) {} } setTimeout(function () { fecha(ch); }, 300); }}; }

  /* QR code do link de receber/controlar (mesma biblioteca do controle do editor) */
  var QR = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
  function qr(txt) { return new Promise(function (ok) { var fazer = function () { try { var q = window.qrcode(0, "M"); q.addData(txt); q.make(); ok(q.createDataURL(6, 2)); } catch (e) { ok(null); } };
    if (window.qrcode) return fazer(); var sc = document.createElement("script"); sc.src = QR; sc.onload = fazer; sc.onerror = function () { ok(null); }; document.head.appendChild(sc); }); }
  function link(cod) { return location.href.replace(/[^\/]*([?#].*)?$/, "") + "rec-ver.html?ctl=1#" + cod; }
  window.BWAoVivo = {qr: qr, link: link, enviar: enviar, receber: receber, limpo: limpo, pode: function () { return !!(window.RTCPeerConnection && cli()); }};
})();
