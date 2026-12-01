/* CONTROLE PELO CELULAR (21/11/2026) — o celular vira o controle remoto do editor de vídeo aberto no PC (tocar, pausar, andar, cortar,
   desfazer), por um CÓDIGO de 6 letras que vale só enquanto a janela de controle estiver ligada.
   Vai pela internet só o COMANDO e o TEMPO (ex.: {"c":"tocar"} e {"t":12.4,"total":30}) num canal de aviso do Supabase Realtime
   (broadcast — nada é gravado no banco). Vídeo, foto e som NUNCA saem do aparelho.
   01/12/2026 (dono: "faça um com a time line aparecendo completa, como se fosse no aparelho"; "a imagem do código fica atrapalhando, quando conectar,
   faça ele sumir"): quando a ferramenta oferece api.linha(), vai também o DESENHO da linha do tempo (camadas, nome curto e tempos de cada take — nunca a
   mídia) e o celular pode escolher um take, cortar o começo/fim, excluir e tirar o som da camada. O painel com o QR vira um selo pequeno ao conectar.
   01/12 19h (dono: "ele não deixa arrastar o take e quero todas as opções de ajustes e ferramentas"): comandos mover (arrastar o take), aj/ajv (os MESMOS
   ajustes do painel do editor, lidos e mexidos lá) e menu/menuf (as MESMAS opções do take). Continua indo só texto e número.
   Uso: no editor, BWControle.ligar(api) → {codigo, link} · BWControle.desligar() · na página controle.html, BWControle.celular(codigo, aoEstado). */
(function () {
  "use strict";
  var CANAL = null, SB = null, TIMER = 0, CODIGO = "", ULT = 0, LIN = "", LIN_T = 0;
  function sb() { if (SB) return SB; SB = window.__BWControleCliente || (window.BWSync && BWSync.cliente && BWSync.cliente()); return SB; }
  function gerar() { var L = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "", a = new Uint32Array(6); (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < 6; i++) s += L[a[i] % L.length]; return s; }
  function canal(cod) { var c = sb(); if (!c || !c.channel) return null; return c.channel("bwc-" + cod, {config: {broadcast: {self: false, ack: false}}}); }
  /* ---- no PC: recebe comandos, manda o tempo ---- */
  function ligar(api, aoMudar) {
    desligar(); CODIGO = gerar(); var ch = canal(CODIGO); if (!ch) return null; CANAL = ch;
    ch.on("broadcast", {event: "cmd"}, function (m) { var p = (m && m.payload) || {}, c = String(p.c || ""); ULT = Date.now(); if (aoMudar) aoMudar("conectado");
      if (c === "tocar") api.tocar(); else if (c === "pausar") api.parar(); else if (c === "alternar") (api.tocando() ? api.parar() : api.tocar());
      else if (c === "ir" && isFinite(+p.t)) api.irPara(+p.t); else if (c === "passo" && isFinite(+p.d)) api.irPara(api.T() + lim(+p.d, -30, 30));
      else if (c === "inicio") api.irPara(0); else if (c === "dividir") api.dividir(); else if (c === "desfazer") api.desfazer(); else if (c === "refazer") api.refazer();
      else if (c === "sel" && api.sel) api.sel(p.id ? String(p.id).slice(0, 60) : null); else if (c === "aparar" && api.aparar) api.aparar(p.lado === "ini" ? "ini" : "fim");
      else if (c === "mover" && api.mover && p.id && isFinite(+p.t)) api.mover(String(p.id).slice(0, 60), lim(+p.t, 0, 36000), p.tr == null ? null : lim(+p.tr | 0, 0, 60));
      else if (c === "texto" && api.addTexto) api.addTexto();
      else if (c === "bt" && api.botao) api.botao(String(p.n || "").slice(0, 20));
      else if (c === "aj" && api.ajustes) resp(api, "aj", p.g);
      else if (c === "ajv" && api.ajustar) { api.ajustar(String(p.g || "").slice(0, 30), lim(+p.i | 0, 0, 400), p.v); var gg = p.g; clearTimeout(TAJ); TAJ = setTimeout(function () { resp(api, "aj", gg); }, p.r ? 350 : 70); }
      else if (c === "menu" && api.menu) resp(api, "menu");
      else if (c === "menuf" && api.menuFazer) { api.menuFazer(lim(+p.i | 0, 0, 200), p.j == null ? null : lim(+p.j | 0, 0, 200)); var g2 = p.g; setTimeout(function () { resp(api, "menu"); if (g2) resp(api, "aj", g2); }, 80); }
      else if (c === "apagar" && api.apagar) api.apagar(); else if (c === "mutar" && api.mutarTr && p.tr) api.mutarTr(String(p.tr).slice(0, 12)); else if (c === "linha") LIN = "";
      enviar(api); linha(api); });
    ch.subscribe(function (st) { if (aoMudar) aoMudar(st === "SUBSCRIBED" ? "esperando" : st === "CHANNEL_ERROR" || st === "TIMED_OUT" ? "erro" : st); });
    TIMER = setInterval(function () { enviar(api); linha(api); if (aoMudar && ULT && Date.now() - ULT > 20000) aoMudar("esperando"); }, 500);
    var base = location.href.replace(/[^/]*([?#].*)?$/, ""); return {codigo: CODIGO, link: base + "controle.html?c=" + CODIGO};
  }
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /* 01/12: os AJUSTES e as OPÇÕES do take vão para o celular como lista de campos (nome, faixa, valor) — só texto e números, nunca mídia */
  var TAJ = 0; function resp(api, ev, g) { if (!CANAL) return; var d = null; try { d = ev === "aj" ? api.ajustes(g == null ? null : String(g).slice(0, 30)) : api.menu(); } catch (e) { d = null; }
    try { CANAL.send({type: "broadcast", event: ev, payload: d || {vazio: 1}}); } catch (e) {} }
  function enviar(api) { if (!CANAL) return; try { CANAL.send({type: "broadcast", event: "estado", payload: {t: Math.round(api.T() * 100) / 100, total: Math.round(api.total() * 100) / 100, tocando: !!api.tocando()}}); } catch (e) {} }
  /* o desenho da linha do tempo só vai quando MUDA (ou a cada 6 s, para um celular que entrou depois) e só com o celular ligado */
  function linha(api) { if (!CANAL || !api.linha || !ULT) return; var l; try { l = api.linha(); } catch (e) { return; } var j = JSON.stringify(l); if (j === LIN && Date.now() - LIN_T < 6000) return; LIN = j; LIN_T = Date.now();
    try { CANAL.send({type: "broadcast", event: "linha", payload: l}); } catch (e) {} }
  function desligar() { clearInterval(TIMER); TIMER = 0; ULT = 0; LIN = ""; if (CANAL) { try { CANAL.unsubscribe(); } catch (e) {} try { sb().removeChannel(CANAL); } catch (e) {} } CANAL = null; CODIGO = ""; }
  /* ---- no celular: manda comandos, recebe o tempo ---- */
  function celular(cod, aoEstado, aoMudar, aoLinha, aoExtra) { var temLinha = false; cod = String(cod || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6); if (cod.length !== 6) return null;
    var ch = canal(cod); if (!ch) return null; CANAL = ch; CODIGO = cod;
    ch.on("broadcast", {event: "estado"}, function (m) { ULT = Date.now(); if (aoEstado) aoEstado(m.payload || {}); if (aoMudar) aoMudar("conectado"); });
    ch.on("broadcast", {event: "linha"}, function (m) { temLinha = true; if (aoLinha) aoLinha(m.payload || {}); });
    ["aj", "menu"].forEach(function (ev) { ch.on("broadcast", {event: ev}, function (m) { if (aoExtra) aoExtra(ev, m.payload || {}); }); });
    var pedir = function () { try { ch.send({type: "broadcast", event: "cmd", payload: {c: "linha"}}); } catch (e) {} };
    ch.subscribe(function (st) { if (st === "SUBSCRIBED") { pedir(); var n = 0, tp = setInterval(function () { if (temLinha || ++n > 8 || CANAL !== ch) return clearInterval(tp); pedir(); }, 1500); }
      if (aoMudar) aoMudar(st === "SUBSCRIBED" ? "procurando" : st === "CHANNEL_ERROR" || st === "TIMED_OUT" ? "erro" : st); });
    var oi = 0; TIMER = setInterval(function () { if (aoMudar && ULT && Date.now() - ULT > 3000) aoMudar("procurando"); if (++oi % 8 === 0) try { ch.send({type: "broadcast", event: "cmd", payload: {c: "oi"}}); } catch (e) {} }, 1000);
    return {enviar: function (c, extra) { try { ch.send({type: "broadcast", event: "cmd", payload: Object.assign({c: c}, extra || {})}); } catch (e) {} }}; }
  /* ---- janela no PC: QR code + código + situação ---- */
  var QR = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js";
  function qr(txt) { return new Promise(function (ok) { var fazer = function () { try { var q = window.qrcode(0, "M"); q.addData(txt); q.make(); ok(q.createDataURL(6, 2)); } catch (e) { ok(null); } };
    if (window.qrcode) return fazer(); var sc = document.createElement("script"); sc.src = QR; sc.onload = fazer; sc.onerror = function () { ok(null); }; document.head.appendChild(sc); }); }
  function painel(api) {
    var f = document.getElementById("bwcPainel"); if (f) { f.remove(); desligar(); return; }
    f = document.createElement("div"); f.id = "bwcPainel"; f.setAttribute("role", "dialog"); f.setAttribute("aria-label", "Controle pelo celular");
    var CHEIO = "position:fixed;right:18px;bottom:18px;z-index:9400;width:min(330px,92vw);background:#10141c;border:1px solid #7C5CFF;border-radius:18px;padding:16px;color:#F5F1EA;font-family:Inter,system-ui,sans-serif;box-shadow:0 22px 60px rgba(0,0,0,.7)";
    var app = /\b(ve-app|mo-app)\b/.test(document.documentElement.className);
    var MINI = "position:fixed;z-index:9400;" + (app ? "left:8px;top:calc(env(safe-area-inset-top) + 58px)" : "right:14px;bottom:14px") + ";background:rgba(16,20,28,.92);border:1px solid rgba(124,92,255,.7);border-radius:999px;padding:3px 4px 3px 10px;color:#F5F1EA;font-family:Inter,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.5);display:flex;align-items:center;gap:4px";
    f.style.cssText = CHEIO; var ja = false, ultimo = "";
    /* ligou o celular → o painel com o QR some e fica só um selo; tocar no selo mostra o código de novo */
    function forma(mini) { var c = document.getElementById("bwcCheio"), m = document.getElementById("bwcMini"); if (!c || !m) return; f.dataset.mini = mini ? "1" : ""; f.style.cssText = mini ? MINI : CHEIO; c.hidden = !!mini; m.hidden = !mini; m.style.display = mini ? "flex" : "none"; }
    function mostrar(st) { ultimo = st; var txt = st === "conectado" ? "🟢 CELULAR LIGADO" : st === "esperando" ? "🟡 ESPERANDO O CELULAR…" : st === "erro" ? "🔴 SEM CONEXÃO (internet?)" : "…";
      var e = document.getElementById("bwcEstado"); if (e) e.textContent = txt; var p = document.getElementById("bwcPonto"); if (p) p.textContent = st === "conectado" ? "🟢" : st === "erro" ? "🔴" : "🟡";
      if (st === "conectado" && !ja) { ja = true; forma(true); } }
    var r = ligar(api, mostrar);
    if (!r) { f.innerHTML = '<b style="font:800 12px Inter;letter-spacing:.1em">📱 CONTROLE PELO CELULAR</b><p style="font-size:13px;color:#9aa3b2">Precisa de internet para ligar o celular ao editor.</p><button type="button" id="bwcFechar" style="min-height:36px;border-radius:10px;border:1px solid #444;background:transparent;color:#fff;font:800 11px Inter;padding:0 12px">FECHAR</button>';
      document.body.appendChild(f); document.getElementById("bwcFechar").onclick = function () { f.remove(); }; return; }
    var BT = "border:0;background:transparent;color:#fff;cursor:pointer;font:800 11px Inter,sans-serif";
    f.innerHTML = '<div id="bwcCheio"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><b style="font:800 12px Inter;letter-spacing:.1em;flex:1">📱 CONTROLE PELO CELULAR</b><button type="button" id="bwcEsconder" aria-label="Esconder o código" style="min-height:30px;border-radius:9px;border:1px solid #444;background:transparent;color:#fff;font:800 11px Inter;padding:0 10px">▾</button><button type="button" id="bwcFechar" aria-label="Desligar o controle" style="min-height:30px;border-radius:9px;border:1px solid #444;background:transparent;color:#fff;font:800 11px Inter;padding:0 10px">✕ DESLIGAR</button></div>' +
      '<div style="display:flex;gap:12px;align-items:center"><div id="bwcQr" style="width:132px;height:132px;flex:none;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;color:#333;font-size:11px">QR…</div>' +
      '<div><small style="color:#9aa3b2;font:700 10px Inter;letter-spacing:.1em">CÓDIGO</small><div id="bwcCodigo" style="font:800 26px Inter,monospace;letter-spacing:.2em">' + r.codigo + '</div><div id="bwcEstado" style="font:800 10.5px Inter;letter-spacing:.06em;margin-top:6px">🟡 ESPERANDO O CELULAR…</div></div></div>' +
      '<p style="font-size:12px;color:#9aa3b2;line-height:1.45;margin:10px 0 0">Aponte a câmera do celular para o QR (ou abra <b style="color:#fff">controle.html</b> no site e digite o código). Vai só o comando, o tempo e o desenho da linha do tempo; o vídeo não sai deste aparelho.</p></div>' +
      '<div id="bwcMini" hidden style="display:none"><button type="button" id="bwcAbrir" aria-label="Controle pelo celular ligado — mostrar o código" style="' + BT + ';min-height:30px;padding:0 4px;letter-spacing:.06em">📱 <span id="bwcPonto">🟢</span></button><button type="button" id="bwcFecharMini" aria-label="Desligar o controle" style="' + BT + ';width:30px;height:30px;border-radius:50%;color:#c9ccd3">✕</button></div>';
    document.body.appendChild(f); var fim = function () { f.remove(); desligar(); };
    document.getElementById("bwcFechar").onclick = fim; document.getElementById("bwcFecharMini").onclick = fim;
    document.getElementById("bwcAbrir").onclick = function () { forma(false); }; document.getElementById("bwcEsconder").onclick = function () { forma(true); };
    qr(r.link).then(function (u) { var q = document.getElementById("bwcQr"); if (q) q.innerHTML = u ? '<img alt="QR code do controle" src="' + u + '" style="width:124px;height:124px">' : '<span style="padding:8px;text-align:center">Sem QR (internet?) — use o código</span>'; });
    window.__bwcLink = r.link;
  }
  window.BWControle = {painel: painel, ligar: ligar, desligar: desligar, celular: celular, codigo: function () { return CODIGO; }};
})();
