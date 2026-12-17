/* Brightway — MOTOR DE VÍDEO (lado da página). 01/12/2026.
   Dono: "aprenda como ele faz para não travar" (estudo do Filmora, docs/ESTUDO-FILMORA-2026-12-01.md):
   o trabalho pesado (ler o arquivo, achar o quadro-chave, decodificar pela placa) sai da página e vai para um Worker;
   a página só guarda uma FILA de quadros prontos e desenha. Vigia a memória e encolhe a fila quando o aparelho aperta.
   Nada sai do aparelho. Sem rede, sem conta. */
(function () {
  "use strict";
  var W = null, MID = {}, SEQ = 0, ouv = [], morto = false, CVF = null, CXF = null;
  var CEL = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  var MAXD = CEL ? 2 : 6, API = null;   /* decodificadores abertos ao mesmo tempo (fora do render) */
  var ORC = (CEL ? 14 : 70) * 1e6;   /* orçamento de pixels guardados (todas as mídias): ~100 MB no celular, ~280 MB no PC */
  var EST = {pedidos: 0, quadros: 0, pulos: 0, acertos: 0, faltas: 0, erros: 0, msUlt: 0, msMed: 0, encolheu: 0};
  function suporta() { return !morto && typeof Worker !== "undefined" && typeof window.VideoDecoder !== "undefined" && typeof createImageBitmap === "function"; }
  function worker() { if (W || morto) return W; try { W = new Worker("assets/ve-motor-worker.js?v=8"); } catch (e) { morto = true; return null; }
    W.onmessage = function (ev) { var p = ev.data || {}, m = MID[p.id];
      if (p.a === "aberto") { if (!m) return; m.ok = !!p.ok; m.motivo = p.motivo || ""; if (p.ok) { m.w = p.w; m.h = p.h; m.dur = p.dur; m.fps = p.fps; m.dq = 1 / (p.fps || 30); m.chaves = p.chaves; m.codec = p.codec; m.fimTs = p.fimTs; } m.abrindo = false; (m.esp || []).forEach(function (f) { f(m.ok ? m : null); }); m.esp = null; return; }
      if (p.a === "q") { if (p.vf) {   /* render: o quadro veio inteiro; reduz aqui (placa) e solta o original na hora */
          var tv0 = performance.now(); try { var fw = p.vf.displayWidth, fh = p.vf.displayHeight, sc = Math.min(1, (m ? m.max : 1280) / Math.max(fw, fh)), cw = Math.max(2, Math.round(fw * sc)), chh = Math.max(2, Math.round(fh * sc));
            if (!CVF || CVF.width !== cw || CVF.height !== chh) { CVF = new OffscreenCanvas(cw, chh); CXF = CVF.getContext("2d", {alpha: false}); }
            CXF.drawImage(p.vf, 0, 0, cw, chh); p.bmp = CVF.transferToImageBitmap(); } catch (e) { p.bmp = null; }
          try { p.vf.close(); } catch (e) {} EST.convPagMs = (EST.convPagMs || 0) + performance.now() - tv0; if (!p.bmp) return; }
        if (p.st) { EST.lerMs = p.st[0]; EST.convMs = p.st[1]; EST.pulados = p.st[2]; EST.decod = p.st[3]; EST.entregues = p.st[4]; EST.reinicios = p.st[5]; window.__veMotMot = [p.st[6], p.st[7]]; } if (!m || !m.ok) { try { p.bmp.close(); } catch (e) {} return; } m.rec = (m.rec || 0) + 1; guardar(m, p.ts / 1e6, p.bmp, p.ate / 1e6);
        if (m.pedidoEm) { EST.msUlt = performance.now() - m.pedidoEm; EST.msMed = EST.msMed ? EST.msMed * 0.8 + EST.msUlt * 0.2 : EST.msUlt; m.pedidoEm = 0; }
        EST.quadros++; for (var i = 0; i < ouv.length; i++) try { ouv[i](p.id, p.ts / 1e6); } catch (e) {} return; }
      if (p.a === "virado") { EST.virados = (EST.virados || 0) + 1; try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("render", "motor: neste aparelho o quadro do decodificador saía virado (bitmap " + JSON.stringify(p.bitmap) + " · canvas " + JSON.stringify(p.canvas) + ") — o motor passou a desvirar", 2); } catch (e) {} return; }
      if (p.a === "erro") { EST.erros++; if (m && p.fatal) { m.ok = false; m.motivo = p.motivo; limpar(m); } } };
    W.onerror = function () { morto = true; Object.keys(MID).forEach(function (k) { MID[k].ok = false; limpar(MID[k]); }); };
    return W; }
  function limpar(m) { m.q.forEach(function (x) { try { x.bmp.close(); } catch (e) {} }); m.q = []; }
  function pixels() { var s = 0; Object.keys(MID).forEach(function (k) { MID[k].q.forEach(function (x) { s += x.px; }); }); return s; }
  function guardar(m, ts, bmp, ate) { var q = m.q, i = 0; while (i < q.length && q[i].ts < ts - 1e-4) i++;
    if (i < q.length && Math.abs(q[i].ts - ts) < 1e-4) { try { q[i].bmp.close(); } catch (e) {} q[i] = {ts: ts, ate: ate, bmp: bmp, px: bmp.width * bmp.height}; } else q.splice(i, 0, {ts: ts, ate: ate, bmp: bmp, px: bmp.width * bmp.height});
    aparar(m); }
  /* tira os quadros mais longe do ponto que a pessoa está vendo (primeiro os de trás) até caber no orçamento */
  function aparar(pref) { var tot = pixels(), voltas = 0, ag = performance.now(); while (tot > ORC && voltas++ < 400) { var pior = null, pd = -1;
      Object.keys(MID).forEach(function (k) { var m = MID[k]; if (!m.q.length) return; var par = ag - (m.ultEm || 0) > 4000 ? 50 : 0, a = m.q[0], b = m.q[m.q.length - 1], atr = m.ver - a.ate, da = (atr > 0.2 ? 5 + atr * 3 : atr > 0 ? atr * 3 : -1) + par, db = (b.ts - m.ver) + par;   /* 02/12: sai primeiro o que ficou para trás da agulha e o que ninguém pede há tempo — nunca os quadros à frente do take que toca só porque outro take chegou (o decodificador recomeçava a cada emenda) */
        if (m.q.length > 1 || m !== pref) { if (da > pd) { pd = da; pior = [m, 0]; } if (db > pd) { pd = db; pior = [m, m.q.length - 1]; } } });
      if (!pior) break; var x = pior[0].q.splice(pior[1], 1)[0]; tot -= x.px; try { x.bmp.close(); } catch (e) {} } }
  /* abre uma mídia (o arquivo é lido aos pedaços pelo Worker) */
  function abrir(id, blob, op) { var m = MID[id]; if (m && m.blob === blob) return m.abrindo ? new Promise(function (ok) { (m.esp = m.esp || []).push(ok); }) : Promise.resolve(m.ok ? m : null);
    if (m) fechar(id); if (!suporta() || !blob || !worker()) return Promise.resolve(null);
    /* 08/12 (estudo ArtCraft): teto de decodificadores abertos ao mesmo tempo fora do render — passou do teto, fecha a mídia que ninguém pede há mais tempo
       (nunca uma pedida nos últimos 4 s nem uma que ainda está abrindo). Quem usa o motor é avisado por API.aoFechar(id) para abrir de novo quando precisar. */
    if (!(op && op.lote)) { var vivos = Object.keys(MID).filter(function (k) { return !MID[k].lote; }), agA = performance.now();
      while (vivos.length >= MAXD) { var velho = null; vivos.forEach(function (k) { var x = MID[k]; if (x.abrindo || agA - (x.ultEm || x.nasc || 0) < 4000) return; if (!velho || (x.ultEm || x.nasc || 0) < (MID[velho].ultEm || MID[velho].nasc || 0)) velho = k; });
        if (!velho) break; fechar(velho); EST.tetoFechou = (EST.tetoFechou || 0) + 1; vivos.splice(vivos.indexOf(velho), 1); try { if (API.aoFechar) API.aoFechar(velho); } catch (e) {} } }
    m = MID[id] = {id: id, blob: blob, ok: false, abrindo: true, q: [], ver: 0, esp: [], max: (op && op.max) || (CEL ? 720 : 1280), ultPed: -1, ultN: 0, ultEm: 0, nasc: performance.now(), lote: !!(op && op.lote)};
    return new Promise(function (ok) { m.esp.push(ok); W.postMessage({a: "abrir", id: id, blob: blob, max: m.max, lote: op && op.lote ? (typeof OffscreenCanvas === "function" && !window.__veSemVf ? 2 : 1) : 0}); setTimeout(function () { if (m.abrindo) { m.abrindo = false; m.ok = false; m.motivo = "demorou para abrir"; (m.esp || []).forEach(function (f) { f(null); }); m.esp = null; } }, 15000); }); }
  function fechar(id) { var m = MID[id]; if (!m) return; limpar(m); delete MID[id]; if (W) W.postMessage({a: "fechar", id: id}); }
  function pronta(id) { var m = MID[id]; return !!(m && m.ok); }
  /* o quadro que vale no tempo t (o último com tempo ≤ t), se estiver na fila; tol = quanto pode estar longe (s) */
  function quadro(id, t, tol) { var m = MID[id]; if (!m || !m.ok || !m.q.length) return null; var q = m.q, a = 0, b = q.length - 1, e = 0.0005;
    if (t > m.fimTs) t = m.fimTs; if (t < 0) t = 0;
    if (q[0].ts > t + e) { if (tol != null && q[0].ts - t <= tol) return sai(m, q[0]); return null; }
    while (a < b) { var c = (a + b + 1) >> 1; if (q[c].ts <= t + e) a = c; else b = c - 1; }
    var x = q[a]; if (t >= x.ate - e) {   /* o quadro guardado já acabou antes de t: o certo ainda não chegou */
      if (tol == null) return null; var d = t - x.ts, d2 = a + 1 < q.length ? q[a + 1].ts - t : 1e9; if (Math.min(d, d2) > tol) return null; return sai(m, d2 < d ? q[a + 1] : x); }
    return sai(m, x); }
  function sai(m, x) { return {el: x.bmp, w: x.bmp.width, h: x.bmp.height, ts: x.ts, motor: true}; }
  /* há quadros prontos de t até t + seg? (devolve quantos segundos à frente estão prontos) */
  function frente(id, t) { var m = MID[id]; if (!m || !m.ok) return 0; var q = m.q, f = t, achou = false; for (var i = 0; i < q.length; i++) { if (q[i].ate <= t) continue; if (q[i].ts > f + 0.0005) break; f = q[i].ate; achou = true; } return achou ? f - t : 0; }
  /* pede ao Worker: "quero ver o tempo t e mais n quadros"; o pedido mais novo ganha. rapido = manda o quadro-chave primeiro (arraste) */
  function pedir(id, t, op) { var m = MID[id]; if (!m || !m.ok || !W) return false; op = op || {}; if (t > m.fimTs) t = m.fimTs; if (t < 0) t = 0; m.ver = t; var n = Math.max(1, op.n || 1), ag = performance.now();
    var de = t, pq = op.passo || m.dq; if (n > 1) { var fr = frente(id, t); if (fr >= n * pq * 0.6 && !op.forcar) return true; if (fr > 0) { de = t + fr; n = Math.max(2, n - Math.round(fr / pq)); } }
    else if (quadro(id, t)) { EST.acertos++; return true; }
    if (Math.abs(de - m.ultPed) < m.dq * 0.4 && n <= m.ultN && ag - m.ultEm < 400) return true;   /* o mesmo pedido de agora há pouco: já está a caminho */
    if (m.ultPed < 0 || de < m.ultPed - m.dq || de > m.ultPed + 2) EST.pulos++;
    m.ultPed = de; m.ultN = n; m.ultEm = ag; if (!m.pedidoEm) m.pedidoEm = ag; EST.pedidos++;
    W.postMessage({a: "ver", id: id, t: de, n: n, seq: ++SEQ, rapido: !!op.rapido, max: op.max || m.max, passo: op.passo || 0, g0: op.passo ? t : null, rec: m.rec || 0, ri: op.ri ? 1 : 0}); return true; }
  /* espera o quadro exato do tempo t (render): resolve com o quadro ou null depois de "ms" */
  function exato(id, t, ms, op) { var m = MID[id]; if (!m || !m.ok) return Promise.resolve(null); var q0 = quadro(id, t); if (q0) return Promise.resolve(q0);
    var ped = {n: (op && op.n) || 6, forcar: true, passo: op && op.passo}; pedir(id, t, ped); return new Promise(function (ok) { var t0 = performance.now(), re = 0; (function v() { var q = quadro(id, t); if (q) return ok(q); var d = performance.now() - t0; if (!MID[id] || !MID[id].ok || d > (ms || 4000)) return ok(null);
      if (d > 700 * (re + 1)) { re++; m.ultPed = -1; ped.ri = 1; pedir(id, t, ped); }   /* não veio: agora manda recomeçar de verdade */ setTimeout(v, 4); })(); }); }
  function parar(id) { if (W && MID[id]) W.postMessage({a: "parar", id: id}); }
  /* vigia de memória: quando o aparelho aperta, a fila encolhe (e volta a crescer devagar) */
  /* 02/12: no render a fila precisa caber o que o decodificador adianta (senão quadros já prontos são jogados fora e pedidos de novo) */
  var ORC0 = 0; function reservar(px) { if (px > 0) { if (!ORC0) ORC0 = ORC; ORC = Math.max(ORC, px); } else if (ORC0) { ORC = ORC0; ORC0 = 0; aparar(null); } }
  function apertar(f) { ORC = Math.max(6e6, ORC * (f || 0.5)); EST.encolheu++; aparar(null); }
  setInterval(function () { try { var pm = performance.memory; if (pm && pm.jsHeapSizeLimit && pm.usedJSHeapSize / pm.jsHeapSizeLimit > 0.8) apertar(0.6); } catch (e) {} }, 5000);
  document.addEventListener("visibilitychange", function () { if (document.hidden) Object.keys(MID).forEach(function (k) { var m = MID[k]; while (m.q.length > 2) { var x = m.q.pop(); try { x.bmp.close(); } catch (e) {} } }); });
  window.VEMotor = { suporta: suporta, abrir: abrir, fechar: fechar, pronta: pronta, quadro: quadro, frente: frente, pedir: pedir, exato: exato, parar: parar, apertar: apertar, reservar: reservar,
    aoQuadro: function (f) { ouv.push(f); }, info: function (id) { var m = MID[id]; return m ? {ok: m.ok, motivo: m.motivo, w: m.w, h: m.h, fps: m.fps, dur: m.dur, chaves: m.chaves, codec: m.codec, fila: m.q.length} : null; },
    estat: function () { var o = {}; Object.keys(EST).forEach(function (k) { o[k] = Math.round(EST[k] * 10) / 10; }); o.midias = Object.keys(MID).length; o.fila = Object.keys(MID).reduce(function (s, k) { return s + MID[k].q.length; }, 0); o.mb = Math.round(pixels() * 4 / 1e6); o.orcMb = Math.round(ORC * 4 / 1e6); return o; } };
  API = window.VEMotor;
})();
