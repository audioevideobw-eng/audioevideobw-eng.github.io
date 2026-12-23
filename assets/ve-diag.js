/* 01/12/2026 · GRAVADOR DE DIAGNÓSTICO do editor de vídeo (dono: "ainda há travamentos e bugs no iPhone — vamos mudar de estratégia").
   A pessoa liga (⋯ → 🩺 Gravar diagnóstico, ou video.html?diag=1), usa o editor normal e, no fim, ■ PARAR E ENVIAR.
   Anota: aparelho, projeto (cada mídia: tipo, formato, tamanho, resolução, proxy), cada evento dos players de vídeo/som
   (play, esperando, travou, procura lenta, erro), tela parada (quadro > 150 ms), agulha que voltou, som do aparelho
   interrompido, erros de JavaScript e a página que caiu e recarregou sozinha (no iPhone = falta de memória).
   Nada sai do aparelho sem o toque em ENVIAR (vai para bw_feedback, como o TESTES E SOLUÇÕES); COPIAR e COMPARTILHAR levam o log inteiro.
   Precisa carregar ANTES do video-editor.js (pega os players desde o primeiro). */
(function () {
  "use strict";
  var CH = "ui_ve_diag", MAX = 2500;
  var D = null, t0 = 0, idN = 0, ids = new WeakMap(), vivos = new Set(), pill = null, ultRaf = 0, ultT = null, ctxs = [];

  function nVivos() { var n = 0; vivos.forEach(function (e) { if (e.getAttribute("src") || e.currentSrc) n++; else vivos.delete(e); }); return n; }
  /* 15/12 (dono: "melhorar o sistema de diagnóstico"): PLACAR — números prontos no alto do relatório (não se perdem quando o relatório é cortado):
     amostras de procura por tipo de player, erros por origem, players de vídeo ao longo do tempo, tela parada em uso × ociosa, tarefas longas e memória. */
  var ultToque = 0; ["pointerdown", "touchstart", "keydown", "wheel"].forEach(function (n) { addEventListener(n, function () { ultToque = performance.now(); }, {capture: true, passive: true}); });
  function amostra(k, v) { var a = D[k] = D[k] || []; if (a.length < 300) a.push(Math.round(v)); else a[Math.floor(Math.random() * 300)] = Math.round(v); }
  function pct(a, q) { if (!a || !a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(b.length * q))]; }
  function nVid() { var v = V(), n = 0; try { for (var k in v.EL) if (v.EL[k] && v.EL[k].e && v.EL[k].e.tagName === "VIDEO") n++; } catch (e) {} return n; }
  try { new PerformanceObserver(function (l) { if (!D) return; l.getEntries().forEach(function (x) { D.ltN = (D.ltN || 0) + 1; D.ltMs = (D.ltMs || 0) + x.duration; D.ltMax = Math.max(D.ltMax || 0, x.duration); }); }).observe({entryTypes: ["longtask"]}); } catch (e) {}
  function placar() {
    var L = ["PLACAR (o que pesa):"], E = D.err || {}, A = [];
    var pm = D.pvN ? Math.round(D.pvS / D.pvN * 10) / 10 : 0;
    L.push("  players abertos: máximo " + (D.vivosMax || 0) + " · média " + pm + " · de vídeo no máximo " + (D.vidMax || 0) + (D.motMax != null ? " · motores abertos no máximo " + D.motMax : ""));
    L.push("  erros de mídia: no take original " + (E.original || 0) + " · na cópia leve " + (E.copia || 0) + " · no player de apoio " + (E.apoio || 0) + " · (decodificação " + (E.dec || 0) + " · formato " + (E.fmt || 0) + ")");
    [["skP", "cópia leve"], ["skO", "original"], ["skA", "apoio"]].forEach(function (x) { var a = D[x[0]]; if (a && a.length) L.push("  achar quadro na " + x[1] + ": " + a.length + " amostras · mediana " + pct(a, 0.5) + " ms · 95% até " + pct(a, 0.95) + " ms · pior " + pct(a, 1) + " ms"); });
    L.push("  tela parada EM USO: " + (D.tpU || 0) + "× (" + Math.round((D.tpUms || 0) / 100) / 10 + " s) · com o app parado sem toque: " + (D.tpO || 0) + "× (" + Math.round((D.tpOms || 0) / 100) / 10 + " s — tela apagando/Android pausando, não conta como travada)");
    if (D.ltN) L.push("  tarefas longas do editor (> 50 ms): " + D.ltN + " · soma " + Math.round(D.ltMs / 100) / 10 + " s · maior " + Math.round(D.ltMax) + " ms");
    if (D.memMax) L.push("  memória do editor: máximo " + D.memMax + " MB" + (D.memLim ? " de " + D.memLim + " MB" : ""));
    var cel = /Android|iPhone|iPad/.test(navigator.userAgent);
    if (cel && (D.vidMax || 0) > 6) A.push("players de vídeo demais (" + D.vidMax + "; celular aguenta ~4–6 decodificadores)");
    if ((E.dec || 0) + (E.fmt || 0) > 5) A.push("erros de decodificação em série (" + ((E.dec || 0) + (E.fmt || 0)) + ")");
    if (pct(D.skP, 0.5) > 400) A.push("cópia leve lenta para achar quadro (mediana " + pct(D.skP, 0.5) + " ms; o normal é < 250) — sinal de fila no decodificador");
    if ((D.ltMax || 0) > 400) A.push("o próprio editor prendeu a tela por " + Math.round(D.ltMax) + " ms (tarefa longa)");
    if (D.memLim && D.memMax > D.memLim * 0.8) A.push("memória perto do limite");
    L.push(A.length ? "  ⚠ LEITURA AUTOMÁTICA: " + A.join(" · ") : "  ✓ LEITURA AUTOMÁTICA: nenhum sinal forte de sobrecarga");
    return L.join("\n");
  }
  function agora() { return (performance.now() - t0) / 1000; }
  function V() { return window.__video; }
  function f2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function ler() { try { return JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) { return null; } }
  function gravar() { if (!D) return; try { D.bat = Date.now(); localStorage.setItem(CH, JSON.stringify(D)); } catch (e) { if (D.ev.length > 400) { D.ev.splice(0, D.ev.length - 400); try { localStorage.setItem(CH, JSON.stringify(D)); } catch (x) {} } } }

  function estado() { var v = V(); if (!v) return ""; try { return " · T=" + f2(v.T()) + (v.tocando() ? " ▶" : " ⏸"); } catch (e) { return ""; } }
  function nota(tipo, txt, peso) {
    if (!D) return; D.n[tipo] = (D.n[tipo] || 0) + 1;
    if (D.ev.length >= MAX) D.ev.splice(0, 200);
    D.ev.push([+f2(agora() + (D.base || 0)), tipo, String(txt).slice(0, tipo === "render" ? 700 : 220) + estado(), peso || 0]);
    if (peso >= 2) atualizarPill();
  }

  /* qual take/mídia é este player? */
  function quem(e) {
    var v = V(); if (!v) return "#" + (ids.get(e) || "?");
    try { var EL = v.EL, P = v.P(), MID = v.MID;
      for (var k in EL) { var o = EL[k]; if (o && o.e === e) { var c = P.clips.filter(function (x) { return x.id === k; })[0]; var m = c && MID[c.mid]; return "#" + ids.get(e) + " " + (m ? (m.nome || m.id) : k) + (o.px ? " [proxy]" : ""); } }
    } catch (x) {}
    return "#" + (ids.get(e) || "?") + " (player de apoio)";
  }

  /* ganchos nos players: cada <video>/<audio> que ganha endereço passa a ser observado */
  function observar(e) {
    if (ids.has(e)) return; ids.set(e, ++idN);
    var seekIni = 0, espIni = 0;
    function on(n, fn) { e.addEventListener(n, function () { if (D) fn(); }); }
    /* 02/12: a espera só conta enquanto o player QUER tocar — player criado parado (reserva do iPhone) e tocado 60 s depois aparecia como "espera longa de 60 s" */
    on("pause", function () { espIni = 0; }); on("play", function () { if (e.readyState < 3) espIni = performance.now(); });
    on("waiting", function () { espIni = e.paused ? 0 : performance.now(); nota("esperando", quem(e) + " esperando dados (rs " + e.readyState + ")", 1); });
    on("playing", function () { if (espIni) { var ms = performance.now() - espIni; espIni = 0; nota(ms > 400 ? "espera_longa" : "voltou", quem(e) + " voltou a tocar depois de " + Math.round(ms) + " ms", ms > 400 ? 2 : 0); } });
    on("stalled", function () { nota("travou_rede", quem(e) + " parou de receber dados (stalled)", 1); });
    on("seeking", function () { seekIni = performance.now(); });
    on("seeked", function () { var ms = seekIni ? performance.now() - seekIni : 0; seekIni = 0; D.seeks = (D.seeks || 0) + 1; D.seekMs = (D.seekMs || 0) + ms; amostra(/\[proxy\]/.test(quem(e)) ? "skP" : /apoio/.test(quem(e)) ? "skA" : "skO", ms); if (ms > 350) nota("procura_lenta", quem(e) + " levou " + Math.round(ms) + " ms para achar o quadro", ms > 900 ? 2 : 1); });
    on("error", function () { var er = e.error; var q0 = quem(e), E = D.err = D.err || {}; var k0 = /apoio/.test(q0) ? "apoio" : /\[proxy\]/.test(q0) ? "copia" : "original"; E[k0] = (E[k0] || 0) + 1; if (er && /DECODE/.test(er.message || "")) E.dec = (E.dec || 0) + 1; else if (er && er.code === 4) E.fmt = (E.fmt || 0) + 1; nota("erro_midia", quem(e) + " ERRO " + (er ? er.code + " " + (er.message || "") : "?"), 3); });
    on("emptied", function () { vivos.delete(e); });
    on("ended", function () { nota("fim_arquivo", quem(e) + " chegou ao fim do arquivo", 0); });
  }
  var pS = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, "src");
  if (pS && pS.set) Object.defineProperty(HTMLMediaElement.prototype, "src", {configurable: true, enumerable: pS.enumerable, get: pS.get, set: function (v) { observar(this); if (v) vivos.add(this); else vivos.delete(this); return pS.set.call(this, v); }});
  var pPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { observar(this); var e = this, r = pPlay.apply(this, arguments);
    if (r && r.catch) r.catch(function (x) { if (D && x && x.name !== "AbortError") nota("play_recusado", quem(e) + " play recusado: " + x.name + " " + (x.message || ""), 2); });
    return r; };

  /* som do aparelho: no iPhone o AudioContext pode ficar "interrupted" (ligação, outro app, tela bloqueada) */
  ["AudioContext", "webkitAudioContext"].forEach(function (k) { var A = window[k]; if (!A) return;
    var N = function () { var c = new (Function.prototype.bind.apply(A, [null].concat([].slice.call(arguments))))(); ctxs.push(c);
      c.addEventListener("statechange", function () { if (D) nota(c.state === "running" ? "som_ok" : "som_estado", "AudioContext ficou \"" + c.state + "\"", c.state === "running" ? 0 : 2); }); return c; };
    N.prototype = A.prototype; try { window[k] = N; } catch (e) {} });

  /* erros */
  window.addEventListener("error", function (ev) { if (!D) return; var m = ev.message || (ev.target && ev.target.src ? "não carregou " + ev.target.src : "?"); nota("erro_js", m + (ev.filename ? " @" + ev.filename.split("/").pop() + ":" + ev.lineno : ""), 3); }, true);
  window.addEventListener("unhandledrejection", function (ev) { if (D) nota("erro_js", "promessa: " + ((ev.reason && (ev.reason.message || ev.reason.name)) || ev.reason), 2); });
  document.addEventListener("visibilitychange", function () { if (D) nota("tela", document.hidden ? "app foi para o fundo" : "app voltou", 1); });
  addEventListener("pagehide", function () { if (D) { D.limpo = 1; gravar(); } });
  addEventListener("pageshow", function () { if (D) { D.limpo = 0; gravar(); } });
  addEventListener("resize", function () { if (D) nota("tela", "tamanho da tela " + innerWidth + "×" + innerHeight, 0); });

  /* quadro a quadro: tela parada e agulha voltando */
  function laco(ts) {
    if (!D) return;
    if (ultRaf && !document.hidden) { var gap = ts - ultRaf; if (gap > 150) { var v = V(); D.travadas = (D.travadas || 0) + 1; D.travMs = (D.travMs || 0) + gap; var toc0 = false; try { toc0 = !!(v && v.tocando()); } catch (e) {} var ocio = !toc0 && gap > 3000 && ts - gap - ultToque > 4000; if (ocio) { D.tpO = (D.tpO || 0) + 1; D.tpOms = (D.tpOms || 0) + gap; } else { D.tpU = (D.tpU || 0) + 1; D.tpUms = (D.tpUms || 0) + gap; } nota("tela_parada", (ocio ? "(app parado, sem toque) " : "") + "tela parada " + Math.round(gap) + " ms · players com endereço: " + nVivos(), gap > 700 ? 3 : 2); }
      else if (gap > 60) { var vq = V(), tq = false; try { tq = !!(vq && vq.tocando()); } catch (e) {} if (tq) { D.soluco = (D.soluco || 0) + 1; D.solucoMs = Math.max(D.solucoMs || 0, gap); if ((D.n.soluco || 0) < 40) nota("soluco", "soluço no play: quadro de " + Math.round(gap) + " ms", 1); } } }
    ultRaf = ts;
    var v2 = V(); if (v2) { try { var T = v2.T(), toc = v2.tocando(); if (toc && ultT != null && T < ultT - 0.05) nota("agulha_voltou", "agulha voltou de " + f2(ultT) + " para " + f2(T), 2); ultT = toc ? T : null; } catch (e) {} }
    requestAnimationFrame(laco);
  }
  setInterval(function () { if (D) { var nv = nVivos(); D.vivosMax = Math.max(D.vivosMax || 0, nv); D.pvS = (D.pvS || 0) + nv; D.pvN = (D.pvN || 0) + 1; D.vidMax = Math.max(D.vidMax || 0, nVid()); try { var mv = V() && V().movel && V().movel(); if (mv) D.motMax = Math.max(D.motMax || 0, mv.motores || 0); } catch (e) {} try { if (performance.memory) { D.memMax = Math.max(D.memMax || 0, Math.round(performance.memory.usedJSHeapSize / 1048576)); D.memLim = Math.round(performance.memory.jsHeapSizeLimit / 1048576); } } catch (e) {} gravar(); } }, 2000);

  /* resumo do aparelho e do projeto */
  function aparelho() {
    var u = navigator.userAgent, ios = (u.match(/OS (\d+)_(\d+)/) || []).slice(1).join(".");
    return [
      "Aparelho: " + (/iPhone/.test(u) ? "iPhone" : /iPad|Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? "iPad" : /Android/.test(u) ? "Android" : "PC") + (ios ? " · iOS " + ios : ""),
      "Navegador: " + (/CriOS/.test(u) ? "Chrome iOS" : /FxiOS/.test(u) ? "Firefox iOS" : /Instagram|FBAN|FBAV/.test(u) ? "dentro do Instagram/Facebook" : /Safari/.test(u) && !/Chrome/.test(u) ? "Safari" : /Chrome/.test(u) ? "Chrome" : "?") +
        (/BW-Android/.test(u) ? " · APP BW ANDROID (.apk)" + (window.BWCopiaNativa ? " · cópia nativa sim" : " · cópia nativa NÃO") : (navigator.standalone || matchMedia("(display-mode: standalone)").matches) ? " · APP INSTALADO na tela de início" : " · no navegador"),
      "Tela: " + innerWidth + "×" + innerHeight + " @" + devicePixelRatio + "x · núcleos " + (navigator.hardwareConcurrency || "?") + (navigator.deviceMemory ? " · memória " + navigator.deviceMemory + " GB" : ""),
      "WebCodecs: " + ("VideoDecoder" in window ? "sim" : "não") + " · fastSeek: " + ("fastSeek" in HTMLMediaElement.prototype ? "sim" : "não") + " · versão " + ((document.querySelector('script[src*="video-editor.js"]') || {}).src || "").split("v=")[1]
    ].join("\n");
  }
  function projeto() {
    var v = V(); if (!v) return "Projeto: editor não carregou";
    try { var P = v.P(), MID = v.MID, L = [], cv = v.cv && v.cv();
      L.push("Projeto: " + P.fmt + " · " + P.clips.length + " takes na linha do tempo · " + f2(v.total()) + " s" + (cv ? " · prévia " + cv.width + "×" + cv.height : ""));
      try { if (v.salvo) { var sv = v.salvo(); L.push("Guardar o projeto: " + (sv.pronto ? "" : "projeto guardado AINDA ABRINDO · ") + (sv.t ? "último há " + Math.round((Date.now() - sv.t) / 1000) + " s" : "nenhuma gravação nesta sessão") + " · " + sv.n + " gravações" + (sv.erro ? " · ⚠ ERRO: " + sv.erro : "")); } } catch (e) {}
      try { var ee = window.__veEspaco; if (ee) L.push("Espaço do site no aparelho: " + Math.round(ee.usado / 1048576) + " MB usados · cabem mais " + Math.round((ee.cota - ee.usado) / 1048576) + " MB" + (ee.cota - ee.usado < 1.5e9 ? " · ⚠ POUCO ESPAÇO (aparelho cheio no render estraga o banco do editor)" : "")); } catch (e) {}
      try { var vv = window.__video, nOff = vv && vv.MID ? Object.keys(vv.MID).filter(function (k) { return vv.MID[k].off; }).length : 0; L.push("Cofre de mídias (fora do banco): " + (vv && vv.cofre ? vv.cofre() : "?") + (nOff ? " · ⚠ " + nOff + " mídia(s) SEM ARQUIVO (takes marcados para religar)" : "") + (window.__veRenderCaiu ? " · ⚠ o app caiu NO RENDER (etapa: " + window.__veRenderCaiu.etapa + ")" : "")); } catch (e) {}
      try { L.push("Armazenamento protegido: " + (window.__vePersist === true ? "sim" : window.__vePersist === false ? "NÃO (o aparelho pode apagar o banco do editor)" : "?") + (window.__veRecuperou ? " · ⚠ projeto recuperado da 2ª cópia ao abrir (" + window.__veRecuperou.n + " takes, mídias no banco " + window.__veRecuperou.midias + ")" : "")); } catch (e) {}
      Object.keys(MID).forEach(function (k) { var m = MID[k], usos = P.clips.filter(function (c) { return c.mid === k; }).length; if (!usos) return;
        var b = m.blob || m.b, mb = b && b.size ? (b.size / 1048576).toFixed(0) + " MB" : "";
        L.push("  · " + (m.nome || k) + " — " + m.tipo + (m.codec ? " " + m.codec : "") + (b && b.type ? " " + b.type : "") + (mb ? " · " + mb : "") + (m.w ? " · " + m.w + "×" + m.h : "") + (m.dur ? " · " + f2(m.dur) + " s" : "") + (v.PX && v.PX[k] ? " · COM proxy" : (m.tipo === "video" ? " · sem proxy" : "")) + (m.ruim ? " · ⚠ não abre" : "") + " (usado " + usos + "×)"); });
      /* 01/12: a ordem dos takes (camada, tempo e trecho do arquivo) — sem isso não dava para saber se um trecho preto era espaço vazio ou take que não carregou */
      P.clips.slice().sort(function (x, y) { return x.ini - y.ini; }).slice(0, 40).forEach(function (c) { var m = MID[c.mid];
        L.push("  take " + c.trilha + " · " + f2(c.ini) + "–" + f2(c.ini + c.dur) + " s · " + c.tipo + (m ? " " + String(m.nome || "").slice(0, 24) : "") + (c.tipo === "video" || c.tipo === "audio" ? " · arquivo " + f2(c.corte || 0) + "–" + f2((c.corte || 0) + c.dur * (c.vel || 1)) + (c.vel && c.vel !== 1 ? " · " + c.vel + "×" : "") : "") + (c.off ? " · desativado" : "") + (c.trans && c.trans.tipo ? " · TRANSIÇÃO " + c.trans.tipo + " " + f2(+c.trans.dur || 0.6) + " s" : "") + (c.efs && c.efs.length || c.efeito ? " · efeito" : "") + (c.ck ? " · chroma key" : "") + (c.nos && window.BWCorNos && BWCorNos.ativo(c.nos) ? " · cor avançada" : "") + (c.grade && window.BWCor && BWCor.ativo(c.grade) ? " · cor" : "") + (c.selm ? " · máscara" : "")); });   /* 23/12: o defeito da imagem virada só aparecia com cor e o relatório não dizia que o take tinha cor */
      try { if (window.__vePreArr || window.__veIosLat) L.push("Emendas (iPhone): próximo take pré-arrancado " + (window.__vePreArr || 0) + "× · continuou no mesmo player " + (window.__veCont || 0) + "× · demora medida do play " + (window.__veIosLat != null ? (+window.__veIosLat).toFixed(2) + " s" : "ainda não medida")); } catch (e) {}
      try { (window.__veEmendas || []).slice(-12).forEach(function (x) { L.push("  · " + x); }); } catch (e) {}
      try { if (window.__veEnc && window.__veEnc.length) { L.push("ÚLTIMO RENDER (registro):"); window.__veEnc.slice(-40).forEach(function (x) { L.push("  " + String(x).slice(0, 260)); }); } } catch (e) {}
      try { if (window.VEMotor) { var em = VEMotor.estat(); L.push("Motor fora da tela: " + (VEMotor.suporta() ? "ligado" : "este aparelho não tem") + " · " + em.midias + " mídias · fila " + em.fila + " quadros (" + em.mb + " de " + em.orcMb + " MB) · pedidos " + em.pedidos + " · pulos " + em.pulos + " · quadro em ~" + em.msMed + " ms · erros " + em.erros + (em.encolheu ? " · encolheu " + em.encolheu + "×" : "")); var mv = window.__video && __video.movel && __video.movel(); if (mv) L.push("Celular: " + (mv.cel ? "sim" : "não") + " · motor do original " + (mv.lento ? "DESLIGADO (pesado demais para o aparelho)" : "em uso") + " · motores abertos " + mv.motores + " · erros de decodificação " + mv.errDec + " · proxy: " + (mv.px ? "aparelho faz" : "aparelho NÃO faz") + (mv.fila ? " · fazendo agora" : "") + (mv.pend ? " · " + mv.pend + " na fila" : "") + (mv.auto ? "" : " · automático desligado")); var mp = window.__video && __video.mplay && __video.mplay(); if (mp) L.push("Play pelo motor: " + (mp.off ? "desligado" : mp.takes + " takes") + " · " + mp.q + " quadros desenhados · " + mp.falta + " sem quadro na hora" + (mp.q + mp.falta ? " (" + Math.round(mp.falta * 1000 / (mp.q + mp.falta)) / 10 + "%)" : ""));
        Object.keys(v.MOT || {}).forEach(function (k) { var i = VEMotor.info(k); if (i && !i.ok) L.push("  · motor não abriu " + k.slice(-2) + ": " + (i.motivo || "?")); }); } } catch (e) {}
      try { var sr = window.__veSrel; if (sr) L.push("Som como relógio: " + (sr.plays || 0) + " plays pelo som · " + (sr.antigo || 0) + " pelo modo antigo · caiu no meio " + (sr.caiu || 0) + "×" + (sr.porque ? " (" + sr.porque + ")" : "") + (sr.mixMs ? " · mistura em " + sr.mixMs + " ms" : "") + (sr.dMax != null ? " · vídeo mais longe do som " + sr.dMax + " ms" : "") + " · pulos de vídeo " + (sr.pulos || 0)); } catch (e) {}
      try { var bur = v.buracos ? v.buracos() : []; if (bur.length) L.push("  ⚠ espaço vazio (sai preto): " + bur.map(function (x) { return f2(x[0]) + "–" + f2(x[1]) + " s"; }).join(", ")); } catch (e) {}
      return L.join("\n");
    } catch (e) { return "Projeto: erro ao ler (" + e.message + ")"; }
  }
  function relatorio(curto) {
    if (!D) return "";
    var dur = agora() + (D.base || 0), n = D.n || {};
    var piores = D.ev.filter(function (x) { return x[3] >= 2; }).slice(-(curto ? 25 : 300));
    var linhas = ["🩺 DIAGNÓSTICO DO EDITOR DE VÍDEO · " + new Date(D.ini).toLocaleString("pt-BR") + " · gravado " + Math.round(dur) + " s",
      aparelho(), placar(), projeto(),
      "",
      "RESUMO: telas paradas " + (D.travadas || 0) + " (" + Math.round((D.travMs || 0) / 1000 * 10) / 10 + " s no total) · soluços no play (60–150 ms) " + (D.soluco || 0) + (D.soluco ? " (maior " + Math.round(D.solucoMs) + " ms)" : "") + " · esperas longas " + (n.espera_longa || 0) + " · procuras lentas " + (n.procura_lenta || 0) +
        " (média " + (D.seeks ? Math.round(D.seekMs / D.seeks) : 0) + " ms em " + (D.seeks || 0) + ") · agulha voltou " + (n.agulha_voltou || 0) + " · som interrompido " + (n.som_estado || 0) +
        " · erros " + ((n.erro_js || 0) + (n.erro_midia || 0)) + " · play recusado " + (n.play_recusado || 0) + " · página recarregou sozinha " + (D.quedas || 0) + " · players abertos no máximo " + (D.vivosMax || 0),
      "", "PIORES MOMENTOS (segundos desde o início):"];
    piores.forEach(function (x) { linhas.push(x[0] + "s  " + x[2]); });
    if (!curto) { linhas.push("", "LINHA DO TEMPO COMPLETA:"); D.ev.forEach(function (x) { linhas.push(x[0] + "s  [" + x[1] + "] " + x[2]); }); }
    return linhas.join("\n");
  }

  /* pílula na tela enquanto grava */
  function atualizarPill() {
    if (!pill) return; var n = D ? (D.travadas || 0) + (D.n.espera_longa || 0) + (D.n.erro_js || 0) + (D.n.erro_midia || 0) + (D.n.agulha_voltou || 0) : 0;
    pill.querySelector("b").textContent = "● GRAVANDO DIAGNÓSTICO · " + n + " problema" + (n === 1 ? "" : "s");
  }
  function mostrarPill() {
    if (pill) return; pill = document.createElement("div"); pill.id = "veDiagPill";
    pill.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 54px);z-index:99990;display:flex;gap:8px;align-items:center;padding:6px 8px 6px 12px;border-radius:999px;background:rgba(20,22,28,.92);color:#fff;font:600 12px/1.2 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.4);border:1px solid rgba(255,90,90,.6)";
    pill.innerHTML = '<b style="color:#ff8a8a;font-weight:700"></b><button type="button" style="font:700 12px system-ui;border:0;border-radius:999px;padding:6px 10px;background:#ff5a5a;color:#fff">■ PARAR E ENVIAR</button>';
    pill.querySelector("button").onclick = function (e) { e.stopPropagation(); parar(); };
    document.body.appendChild(pill); atualizarPill();
  }

  function iniciar(continuar) {
    var velho = continuar ? ler() : null;
    t0 = performance.now();
    if (velho && velho.ativo) { D = velho; D.base = (velho.ev.length ? velho.ev[velho.ev.length - 1][0] : 0) + 1;
      if (!velho.limpo) { D.quedas = (D.quedas || 0) + 1; nota("PAGINA_CAIU", "a página fechou/recarregou sozinha (no iPhone isso é falta de memória) — " + Math.round((Date.now() - (velho.bat || Date.now())) / 1000) + " s antes", 3); }
      else nota("recarregou", "página recarregada", 1);
      D.limpo = 0;
    } else { D = {ativo: 1, ini: Date.now(), ev: [], n: {}, limpo: 0}; nota("inicio", "gravação começou", 0); }
    gravar(); ultRaf = 0; requestAnimationFrame(laco); mostrarPill();
    if (!continuar && window.BWAviso) BWAviso("🩺 Gravando. Use o editor normal e toque em PARAR quando travar.");
  }

  function parar() {
    if (!D) return; nota("fim", "gravação parada", 0); D.limpo = 1; D.ativo = 0;
    var txt = relatorio(false), curto = relatorio(true); var dados = D; D = null; try { localStorage.removeItem(CH); } catch (e) {}
    if (pill) { pill.remove(); pill = null; }
    abrirJanela(curto, txt, dados);
  }

  function abrirJanela(curto, txt, dados) {
    var j = document.createElement("div"); j.id = "veDiagJan";
    j.style.cssText = "position:fixed;inset:0;z-index:99995;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center";
    j.innerHTML = '<div style="background:#15171d;color:#e9ecf3;width:min(640px,100%);max-height:88vh;border-radius:16px 16px 0 0;padding:14px;display:flex;flex-direction:column;gap:10px;font:13px/1.4 system-ui,sans-serif">' +
      '<b style="font-size:15px">🩺 Diagnóstico pronto</b><div style="opacity:.8">Toque em <b>ENVIAR PARA A EQUIPE</b>. Para mandar o registro completo, use também <b>COMPARTILHAR</b>.</div>' +
      '<textarea readonly style="flex:1;min-height:200px;max-height:46vh;background:#0c0e12;color:#cfd5e2;border:1px solid #2a2e38;border-radius:10px;padding:8px;font:11px/1.35 ui-monospace,monospace;resize:none"></textarea>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-a="env" class="ve-bt pri">📨 ENVIAR PARA A EQUIPE</button><button type="button" data-a="sh" class="ve-bt">⇪ COMPARTILHAR</button><button type="button" data-a="cp" class="ve-bt">⧉ COPIAR</button><button type="button" data-a="x" class="ve-bt">FECHAR</button></div><div data-msg class="bw-msg"></div></div>';
    j.querySelector("textarea").value = txt;
    var msg = j.querySelector("[data-msg]");
    j.addEventListener("click", async function (e) { var a = e.target.getAttribute && e.target.getAttribute("data-a"); if (e.target === j || a === "x") { j.remove(); return; }
      if (a === "cp") { try { await navigator.clipboard.writeText(txt); msg.textContent = "✓ Copiado."; } catch (x) { j.querySelector("textarea").select(); msg.textContent = "Selecionei o texto: toque em Copiar."; } }
      if (a === "sh") { try { var f = new File([txt], "diagnostico-editor-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".txt", {type: "text/plain"});
          if (navigator.canShare && navigator.canShare({files: [f]})) await navigator.share({files: [f], title: "Diagnóstico do editor"}); else await navigator.share({title: "Diagnóstico do editor", text: txt.slice(0, 60000)}); } catch (x) { if (x.name !== "AbortError") msg.textContent = "Não deu para compartilhar aqui: use COPIAR."; } }
      if (a === "env") { msg.textContent = "Enviando…"; var ok = await enviar(curto, txt); msg.textContent = ok === true ? "✓ Enviado. Obrigado!" : ok; } });
    document.body.appendChild(j);
  }

  async function enviar(curto, txt) {
    try { var c = window.BWSync && BWSync.cliente ? BWSync.cliente() : (window.BWSync && BWSync.supa) || null;
      if (!c && window.supabase && window.BW_SUPA) c = window.BW_SUPA;
      if (!c) return "Sem conexão com a conta: use COMPARTILHAR ou COPIAR.";
      var s = (await c.auth.getSession()).data.session; if (!s) return "Entre na sua conta para enviar (ou use COMPARTILHAR).";
      var ap = (navigator.userAgent || "").slice(0, 300);
      /* 17/12: o resumo passava de uma parte e o FIM dele (motor, som como relógio, espaços vazios, piores momentos) era cortado — agora o resumo vai inteiro, em quantas partes precisar */
      var partes = [], resto = txt.slice(curto.length), i;
      for (i = 0; i < curto.length; i += 3800) partes.push((partes.length ? "(continuação " + partes.length + ")\n" : "") + curto.slice(i, i + 3800));
      for (i = 0; i < resto.length && partes.length < 8; i += 3800) partes.push("(continuação " + partes.length + ")\n" + resto.slice(i, i + 3800));
      for (var k = 0; k < partes.length; k++) { var r = await c.from("bw_feedback").insert({dono: s.user.id, tipo: "Problema", texto: ("[DIAGNÓSTICO EDITOR]\n" + partes[k]).slice(0, 3990), pagina: "video.html", aparelho: ap}); if (r.error) return "Não enviou: " + r.error.message + " — use COMPARTILHAR."; }
      return true;
    } catch (e) { return "Não enviou (" + e.message + "): use COMPARTILHAR."; }
  }

  window.VEDiag = {nota: function (a, b, c) { nota(a, b, c); }, iniciar: function () { if (!D) iniciar(false); }, parar: parar, ativo: function () { return !!D; }, relatorio: function (c) { return relatorio(!!c); }, _D: function () { return D; }};

  function comecar() {
    var v = ler();
    if (v && v.ativo) iniciar(true);
    else if (/[?&]diag=1/.test(location.search)) iniciar(false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", comecar); else comecar();
})();
