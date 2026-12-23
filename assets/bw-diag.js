/* 23/12/2026 · 🩺 DIAGNÓSTICO GERAL (dono: "a tela não é gravada na edição de fotos, o que seria uma boa para identificar travamentos e bugs").
   Vale em QUALQUER página da plataforma (o editor de vídeo tem o dele, mais fundo: assets/ve-diag.js).
   A pessoa liga (ENVIAR FEEDBACK → 🩺 GRAVAR DIAGNÓSTICO DESTA TELA, ou pagina.html?diag=1), usa a ferramenta normal e toca em ■ PARAR E ENVIAR.
   É um FILME EM TEXTO da sessão: cada toque (o nome do botão), quanto a tela demorou para responder, botão que não mudou nada, tela parada,
   tarefas longas, erros, avisos que o app mostrou, página que caiu, memória e tamanho das telas de desenho (canvas).
   PRIVACIDADE: nunca grava imagem, foto, nome de arquivo nem o que foi DIGITADO — só nomes de botões e números. Nada sai do aparelho sem o toque
   em ENVIAR (vai para bw_feedback). A gravação continua se a pessoa trocar de página ou se a página recarregar. Guarda só neste aparelho (ui_bw_diag). */
(function () {
  "use strict";
  if (window.BWDiag || /(^|\/)video\.html$/.test(location.pathname)) return;   /* o editor de vídeo tem o diagnóstico dele (ve-diag.js) */
  var CH = "ui_bw_diag", MAX = 2500, D = null, t0 = 0, pill = null, ultRaf = 0, ultToque = 0, muta = 0, tGrava = 0, vivo = false;
  var PAG = (location.pathname.split("/").pop() || "index.html");

  function agora() { return (performance.now() - t0) / 1000 + (D && D.base || 0); }
  function f2(v) { return Math.round(v * 100) / 100; }
  function ler() { try { return JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) { return null; } }
  function gravar() { if (!D) return; try { D.base2 = agora(); localStorage.setItem(CH, JSON.stringify(D)); } catch (e) { try { D.ev = D.ev.slice(-800); localStorage.setItem(CH, JSON.stringify(D)); } catch (x) {} } }
  function nota(tipo, txt, grav) {
    if (!D) return; grav = grav || 0; D.n[tipo] = (D.n[tipo] || 0) + 1;
    if (D.ev.length >= MAX) { var i = 0; for (; i < D.ev.length; i++) if (D.ev[i][3] < 2) break; D.ev.splice(i < D.ev.length ? i : 0, 1); D.corte = (D.corte || 0) + 1; }
    D.ev.push([f2(agora()), tipo, String(txt).slice(0, 300), grav]);
    if (grav >= 2) atualizarPill();
    if (performance.now() - tGrava > 3000) { tGrava = performance.now(); gravar(); }
  }
  function amostra(k, v) { var a = D[k] = D[k] || []; if (a.length < 300) a.push(Math.round(v)); else a[Math.floor(Math.random() * 300)] = Math.round(v); }
  function pct(a, q) { if (!a || !a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(b.length * q))]; }

  /* nome de um elemento SEM dado da pessoa: texto do botão, rótulo ou id. Campo de digitar: só o nome do campo, nunca o valor. */
  function nome(el) {
    if (!el || !el.closest) return "?";
    if (el.closest("#bwDiagPill,#bwDiagJan")) return "";
    var c = el.closest("input,textarea,select,[contenteditable=true],[contenteditable='']");
    if (c) { var tp = (c.getAttribute("type") || c.tagName).toLowerCase(); return "campo " + tp + " " + (c.id || c.name || c.getAttribute("aria-label") || "").slice(0, 30); }
    var b = el.closest("button,a,[role=button],[role=tab],summary,label,[data-k],[data-a],[data-acao],[onclick]");
    if (b) { var t = (b.getAttribute("aria-label") || b.getAttribute("title") || b.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40);
      var id = b.id || b.getAttribute("data-k") || b.getAttribute("data-a") || b.getAttribute("data-acao") || "";
      return "botão “" + (t || "sem texto") + "”" + (id ? " (" + String(id).slice(0, 24) + ")" : ""); }
    if (el.tagName === "CANVAS") return "tela de desenho" + (el.id ? " (" + el.id + ")" : "");
    if (el.tagName === "IMG" || el.tagName === "VIDEO") return (el.tagName === "IMG" ? "imagem" : "vídeo") + (el.id ? " (" + el.id + ")" : "");
    var p = el.closest("[id]"); return "área" + (p ? " (" + p.id.slice(0, 24) + ")" : "");
  }
  function ehBotao(el) { return !!(el && el.closest && el.closest("button,a,[role=button],[role=tab],summary")); }

  /* ---------- o que é anotado ---------- */
  var down = null;
  function aoDescer(e) { if (!D) return; ultToque = performance.now(); if (e.isPrimary === false) { down = null; return; } down = {x: e.clientX, y: e.clientY, t: performance.now(), el: e.target, m: muta}; }
  function aoSubir(e) {
    if (!D || !down) return; var d = down; down = null; var n = nome(d.el); if (!n) return;
    var arr = Math.hypot(e.clientX - d.x, e.clientY - d.y), dur = performance.now() - d.t, tSub = performance.now();
    var gesto = arr > 12 ? "arrastou " + Math.round(arr) + " px em " : dur > 550 ? "segurou " + Math.round(dur) + " ms em " : "tocou em ";
    D.toques = (D.toques || 0) + 1; nota("toque", gesto + n + " · " + Math.round(d.x) + "," + Math.round(d.y), 0);
    /* a tela respondeu? (dois quadros depois do toque) */
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (!D) return; var ms = performance.now() - tSub; amostra("resp", ms);
      if (ms > 250) { D.lentos = (D.lentos || 0) + 1; nota("resposta_lenta", "a tela levou " + Math.round(ms) + " ms para responder ao toque em " + n, 2); } }); });
    /* botão que não mudou nada na página (pode ser normal quando só a imagem muda) */
    if (arr <= 12 && ehBotao(d.el)) setTimeout(function () { if (!D) return; if (muta === d.m && !document.querySelector("#bwDiagJan")) { D.semEfeito = (D.semEfeito || 0) + 1; nota("sem_efeito", "o toque em " + n + " não mudou nada na página em 0,7 s (pode ser normal se só a imagem mudou)", 1); } }, 700);
  }
  function quadro(t) {
    if (!vivo) return; if (D && ultRaf && !document.hidden) { var dt = t - ultRaf;
      if (dt > 150) { var uso = performance.now() - ultToque < 3000 + dt;
        if (uso) { D.travadas = (D.travadas || 0) + 1; D.travMs = (D.travMs || 0) + dt; D.travMax = Math.max(D.travMax || 0, dt); nota("tela_parada", "tela parada " + Math.round(dt) + " ms (em uso)", dt > 400 ? 3 : 2); }
        else { D.ociosa = (D.ociosa || 0) + 1; } } }
    ultRaf = t; requestAnimationFrame(quadro);
  }
  function erroJs(e) {
    if (!D) return; var alvo = e && e.target;
    if (alvo && alvo !== window && alvo.tagName) { var s = String(alvo.currentSrc || alvo.src || alvo.href || ""), ext = /^blob:|^data:/.test(s) ? s.slice(0, 5) : (s.split("?")[0].split("/").pop() || "").slice(-40);
      if (/^(IMG|VIDEO|AUDIO|SCRIPT|LINK)$/.test(alvo.tagName)) nota("erro_midia", alvo.tagName.toLowerCase() + " não carregou: " + ext, alvo.tagName === "SCRIPT" ? 3 : 2); return; }
    nota("erro_js", "erro: " + String(e.message || e).slice(0, 160) + (e.filename ? " · " + String(e.filename).split("/").pop().split("?")[0] + ":" + e.lineno : ""), 3);
  }
  function amostrar() {
    if (!D) return;
    try { var m = performance.memory; if (m) { D.memMax = Math.max(D.memMax || 0, Math.round(m.usedJSHeapSize / 1048576)); D.memLim = Math.round(m.jsHeapSizeLimit / 1048576); } } catch (e) {}
    try { var cs = document.getElementsByTagName("canvas"), tot = 0, mw = 0, mh = 0; for (var i = 0; i < cs.length; i++) { var a = cs[i].width * cs[i].height; tot += a; if (a > mw * mh) { mw = cs[i].width; mh = cs[i].height; } }
      var mb = Math.round(tot * 4 / 1048576); if (mb > (D.cvMb || 0)) { D.cvMb = mb; D.cvN = cs.length; D.cvMaior = mw + "×" + mh; } } catch (e) {}
    try { D.nos = Math.max(D.nos || 0, document.getElementsByTagName("*").length); } catch (e) {}
  }
  /* o que a FERRAMENTA diz de si (sem nomes de arquivo): cada ferramenta pode registrar BWDiag.estado(fn); fotos e colagem já vêm prontas */
  var ESTADOS = [];
  function estado() {
    var L = [];
    ESTADOS.forEach(function (fn) { try { var s = fn(); if (s) L.push("  " + String(s).slice(0, 400)); } catch (e) {} });
    try { var F = window.__fotos; if (F && F.FOTOS) { var h = F.hist ? F.hist() : null; L.push("  Editor de fotos: " + F.FOTOS.length + " foto(s)" + F.FOTOS.slice(0, 8).map(function (x) { return " · " + (x.w || "?") + "×" + (x.h || "?") + ((x.adesivos || []).length ? " com " + x.adesivos.length + " camada(s)" : ""); }).join("") + (h ? " · desfazer " + h.pos + " de " + h.n : "")); } } catch (e) {}
    try { var C = window.__colagem; if (C && C.vivo) { var v = C.vivo(); L.push("  Colagem: " + v.itens + " item(ns) vivos · tela " + (C.tela ? C.tela() : "?")); } } catch (e) {}
    return L.length ? "FERRAMENTA:\n" + L.join("\n") : "";
  }
  function aparelho() {
    var ua = navigator.userAgent, ap = /Android/i.test(ua) ? "Android" : /iPhone|iPad/i.test(ua) ? "iPhone/iPad" : /Windows/i.test(ua) ? "Windows" : /Mac/i.test(ua) ? "Mac" : "Outro";
    var inst = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone ? "app instalado" : "navegador";
    var c = navigator.connection, vs = [].map.call(document.querySelectorAll("script[src*='assets/']"), function (s) { var m = /assets\/([\w.-]+)\.js\?v=(\w+)/.exec(s.getAttribute("src") || ""); return m ? m[1] + " " + m[2] : ""; }).filter(Boolean).slice(-6).join(" · ");
    return "Aparelho: " + ap + " · " + inst + (window.Capacitor ? " · APP BW ANDROID" : "") + (window.bwApp ? " · APP BW PC" : "") +
      "\nTela: " + innerWidth + "×" + innerHeight + " @" + (window.devicePixelRatio || 1) + "x · núcleos " + (navigator.hardwareConcurrency || "?") + " · memória " + (navigator.deviceMemory || "?") + " GB" + (c && c.effectiveType ? " · rede " + c.effectiveType : "") + (navigator.onLine === false ? " · SEM INTERNET" : "") +
      "\nVersões: " + (vs || "?");
  }
  function placar() {
    var L = ["PLACAR (o que pesa):"], A = [], r = D.resp || [];
    L.push("  toques: " + (D.toques || 0) + (r.length ? " · resposta da tela: mediana " + pct(r, 0.5) + " ms · 95% até " + pct(r, 0.95) + " ms · pior " + pct(r, 1) + " ms · lentas (> 250 ms) " + (D.lentos || 0) : ""));
    L.push("  tela parada EM USO: " + (D.travadas || 0) + "× (" + Math.round((D.travMs || 0) / 100) / 10 + " s · maior " + Math.round(D.travMax || 0) + " ms) · parada sem toque: " + (D.ociosa || 0) + "× (não conta)");
    if (D.ltN) L.push("  tarefas longas (> 50 ms): " + D.ltN + " · soma " + Math.round(D.ltMs / 100) / 10 + " s · maior " + Math.round(D.ltMax) + " ms");
    if (D.memMax) L.push("  memória da página: máximo " + D.memMax + " MB" + (D.memLim ? " de " + D.memLim + " MB" : ""));
    if (D.cvN) L.push("  telas de desenho (canvas): " + D.cvN + " · maior " + D.cvMaior + " · juntas ~" + D.cvMb + " MB de imagem");
    if (D.nos) L.push("  tamanho da página: " + D.nos + " elementos");
    L.push("  botões que não mudaram nada: " + (D.semEfeito || 0) + " · erros de código " + (D.n.erro_js || 0) + " · arquivos que não carregaram " + (D.n.erro_midia || 0) + " · página recarregou sozinha " + (D.quedas || 0) + " · avisos de erro do app " + (D.n.aviso_erro || 0));
    var cel = /Android|iPhone|iPad/.test(navigator.userAgent);
    if (D.quedas) A.push("a página caiu e recarregou " + D.quedas + "× (no celular costuma ser falta de memória)");
    if (cel && (D.cvMb || 0) > 250) A.push("imagens abertas grandes demais para o celular (~" + D.cvMb + " MB em telas de desenho)");
    if (D.memLim && D.memMax > D.memLim * 0.8) A.push("memória perto do limite");
    if ((D.ltMax || 0) > 400) A.push("a própria ferramenta prendeu a tela por " + Math.round(D.ltMax) + " ms");
    if (r.length >= 5 && pct(r, 0.5) > 200) A.push("resposta ao toque lenta no geral (mediana " + pct(r, 0.5) + " ms; o bom é < 100)");
    if (D.n.erro_js) A.push(D.n.erro_js + " erro(s) de código");
    if ((D.semEfeito || 0) >= 3) A.push((D.semEfeito) + " toques em botão sem mudança na página (ver na linha do tempo se era para acontecer algo)");
    if (D.n.webgl_caiu) A.push("a placa de vídeo do aparelho derrubou a imagem (" + D.n.webgl_caiu + "×)");
    L.push(A.length ? "  ⚠ LEITURA AUTOMÁTICA: " + A.join(" · ") : "  ✓ LEITURA AUTOMÁTICA: nenhum sinal forte de problema");
    return L.join("\n");
  }
  function relatorio(curto) {
    if (!D) return ""; amostrar();
    var piores = D.ev.filter(function (x) { return x[3] >= 2; }).slice(-(curto ? 25 : 300));
    var L = ["🩺 DIAGNÓSTICO GERAL · " + (D.pags || [PAG]).join(" → ") + " · " + new Date(D.ini).toLocaleString("pt-BR") + " · gravado " + Math.round(agora()) + " s", aparelho(), placar()];
    var es = estado(); if (es) L.push(es);
    if (D.relato) L.push("O QUE A PESSOA CONTOU: " + D.relato);
    L.push("", "PIORES MOMENTOS (segundos desde o início):"); piores.forEach(function (x) { L.push(x[0] + "s  " + x[2]); }); if (!piores.length) L.push("(nenhum)");
    if (!curto) { L.push("", "LINHA DO TEMPO COMPLETA" + (D.corte ? " (" + D.corte + " toques antigos saíram para caber)" : "") + ":"); D.ev.forEach(function (x) { L.push(x[0] + "s  [" + x[1] + "] " + x[2]); }); }
    return L.join("\n");
  }

  /* ---------- pílula e janela ---------- */
  function atualizarPill() { if (!pill || !D) return; var n = (D.travadas || 0) + (D.lentos || 0) + (D.n.erro_js || 0) + (D.n.erro_midia || 0) + (D.quedas || 0) + (D.n.marca || 0); pill.querySelector("b").textContent = "● GRAVANDO · " + n; }
  function criarPill() {
    if (pill || !document.body) return; pill = document.createElement("div"); pill.id = "bwDiagPill";
    pill.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);z-index:99990;display:flex;gap:6px;align-items:center;padding:5px 6px 5px 11px;border-radius:999px;background:rgba(20,22,28,.94);color:#fff;font:700 11px system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.45);white-space:nowrap";
    pill.innerHTML = '<b style="color:#ff8a8a;font-weight:700"></b><button type="button" data-d="marca" title="Marcar o momento do problema" style="font:700 11px system-ui;border:0;border-radius:999px;padding:6px 9px;background:#2d3340;color:#fff">📌 MARCAR</button><button type="button" data-d="parar" style="font:700 11px system-ui;border:0;border-radius:999px;padding:6px 9px;background:#ff5a5a;color:#fff">■ PARAR E ENVIAR</button>';
    pill.addEventListener("click", function (e) { var a = e.target.getAttribute("data-d"); e.stopPropagation();
      if (a === "marca") { nota("marca", "📌 A PESSOA MARCOU: o problema aconteceu AQUI", 3); e.target.textContent = "📌 MARCADO"; setTimeout(function () { if (e.target) e.target.textContent = "📌 MARCAR"; }, 1200); }
      if (a === "parar") parar(); });
    document.body.appendChild(pill); atualizarPill();
  }
  function parar() {
    if (!D) return; nota("fim", "gravação parada", 0); amostrar();
    var dados = D; if (pill) { pill.remove(); pill = null; }
    abrirJanela(dados);
  }
  function abrirJanela() {
    var j = document.createElement("div"); j.id = "bwDiagJan";
    j.style.cssText = "position:fixed;inset:0;z-index:99995;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center";
    var bt = "font:700 12px system-ui;border:1px solid #3a4050;border-radius:10px;padding:10px 12px;background:#232733;color:#fff";
    j.innerHTML = '<div style="background:#15171d;color:#e9ecf3;width:min(640px,100%);max-height:90vh;border-radius:16px 16px 0 0;padding:14px;display:flex;flex-direction:column;gap:9px;font:13px/1.4 system-ui,sans-serif">' +
      '<b style="font-size:15px">🩺 Diagnóstico pronto</b><div style="opacity:.8">Só texto: nomes de botões e números. Nenhuma foto, arquivo ou texto digitado é enviado.</div>' +
      '<input type="text" maxlength="200" placeholder="Em uma frase: o que aconteceu? (opcional)" style="background:#0c0e12;color:#fff;border:1px solid #2a2e38;border-radius:10px;padding:10px;font:14px system-ui">' +
      '<textarea readonly style="flex:1;min-height:170px;max-height:40vh;background:#0c0e12;color:#cfd5e2;border:1px solid #2a2e38;border-radius:10px;padding:8px;font:11px/1.35 ui-monospace,monospace;resize:none"></textarea>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-a="env" style="' + bt + ';background:#e8a23a;border-color:#e8a23a;color:#1a1206">📨 ENVIAR PARA A EQUIPE</button><button type="button" data-a="sh" style="' + bt + '">⇪ COMPARTILHAR</button><button type="button" data-a="cp" style="' + bt + '">⧉ COPIAR</button><button type="button" data-a="volta" style="' + bt + '">CONTINUAR GRAVANDO</button><button type="button" data-a="x" style="' + bt + '">DESCARTAR</button></div><div data-msg style="min-height:18px;color:#ffd58a"></div></div>';
    var ta = j.querySelector("textarea"), inp = j.querySelector("input"), msg = j.querySelector("[data-msg]");
    function textos() { D.relato = inp.value.trim().slice(0, 200); return [relatorio(true), relatorio(false)]; }
    ta.value = relatorio(false); inp.addEventListener("input", function () { ta.value = textos()[1]; });
    function acabar() { D = null; try { localStorage.removeItem(CH); } catch (e) {} }
    j.addEventListener("click", async function (e) { var a = e.target.getAttribute && e.target.getAttribute("data-a"); if (!a) return; var t = D ? textos() : ["", ta.value];
      if (a === "x") { acabar(); j.remove(); return; }
      if (a === "volta") { if (D) { j.remove(); criarPill(); nota("inicio", "gravação continuou", 0); } return; }
      if (a === "cp") { try { await navigator.clipboard.writeText(t[1]); msg.textContent = "✓ Copiado."; } catch (x) { ta.select(); msg.textContent = "Selecionei o texto: toque em Copiar."; } }
      if (a === "sh") { try { var f = new File([t[1]], "diagnostico-" + PAG.replace(".html", "") + "-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-") + ".txt", {type: "text/plain"});
          if (navigator.canShare && navigator.canShare({files: [f]})) await navigator.share({files: [f], title: "Diagnóstico"}); else await navigator.share({title: "Diagnóstico", text: t[1].slice(0, 60000)}); } catch (x) { if (x.name !== "AbortError") msg.textContent = "Não deu para compartilhar aqui: use COPIAR."; } }
      if (a === "env") { if (!D) { msg.textContent = "✓ Já enviado."; return; } msg.textContent = "Enviando…"; var ok = await enviar(t[0], t[1]); if (ok === true) { msg.textContent = "✓ Enviado. Obrigado!"; acabar(); } else msg.textContent = ok; } });
    document.body.appendChild(j);
  }
  async function enviar(curto, txt) {
    try { var c = window.BWSync && BWSync.cliente ? BWSync.cliente() : null; if (!c) return "Sem conexão com a conta: use COMPARTILHAR ou COPIAR.";
      var s = (await c.auth.getSession()).data.session; if (!s) return "Entre na sua conta para enviar (ou use COMPARTILHAR).";
      var ap = (navigator.userAgent || "").slice(0, 300), partes = [], resto = txt.slice(curto.length), i;
      for (i = 0; i < curto.length; i += 3800) partes.push((partes.length ? "(continuação " + partes.length + ")\n" : "") + curto.slice(i, i + 3800));
      for (i = 0; i < resto.length && partes.length < 8; i += 3800) partes.push("(continuação " + partes.length + ")\n" + resto.slice(i, i + 3800));
      for (var k = 0; k < partes.length; k++) { var r = await c.from("bw_feedback").insert({dono: s.user.id, tipo: "Problema", texto: ("[DIAGNÓSTICO GERAL]\n" + partes[k]).slice(0, 3990), pagina: PAG, aparelho: ap}); if (r.error) return "Não enviou: " + r.error.message + " — use COMPARTILHAR."; }
      return true;
    } catch (e) { return "Não enviou (" + e.message + "): use COMPARTILHAR."; }
  }

  /* ---------- ligar ---------- */
  function ganchos() {
    if (vivo) return; vivo = true;
    addEventListener("pointerdown", aoDescer, {capture: true, passive: true}); addEventListener("pointerup", aoSubir, {capture: true, passive: true});
    addEventListener("pointercancel", function () { down = null; }, {capture: true, passive: true});
    addEventListener("keydown", function (e) { if (!D) return; ultToque = performance.now(); var k = e.key; if (k && k.length > 1 && !/^(Shift|Control|Alt|Meta|Process|Unidentified|Dead)$/.test(k)) nota("tecla", "tecla " + k, 0); }, {capture: true, passive: true});
    addEventListener("error", erroJs, true);
    addEventListener("unhandledrejection", function (e) { var r = e.reason; nota("erro_js", "promessa sem tratamento: " + String(r && (r.message || r.name) || r).slice(0, 160), 3); });
    addEventListener("webglcontextlost", function () { nota("webgl_caiu", "a placa de vídeo derrubou uma tela de desenho (contexto perdido)", 3); }, true);
    document.addEventListener("visibilitychange", function () { nota("visivel", document.hidden ? "a página foi para o fundo" : "a página voltou para a frente", 0); ultRaf = 0; if (document.hidden) gravar(); });
    addEventListener("pagehide", function () { if (D) { D.limpo = 1; gravar(); } }); addEventListener("pageshow", function () { if (D) { D.limpo = 0; gravar(); } });
    addEventListener("resize", function () { nota("tela", "a tela mudou para " + innerWidth + "×" + innerHeight, 0); }, {passive: true});
    addEventListener("online", function () { nota("rede", "a internet voltou", 1); }); addEventListener("offline", function () { nota("rede", "ficou SEM internet", 2); });
    addEventListener("hashchange", function () { nota("navegou", "mudou de tela dentro da página (" + location.hash.replace(/[^#\w=&-]/g, "").slice(0, 40) + ")", 0); });
    try { new MutationObserver(function (l) { muta += l.length; }).observe(document.documentElement, {subtree: true, childList: true, attributes: true, characterData: true}); } catch (e) {}
    try { new PerformanceObserver(function (l) { if (!D) return; l.getEntries().forEach(function (x) { D.ltN = (D.ltN || 0) + 1; D.ltMs = (D.ltMs || 0) + x.duration; D.ltMax = Math.max(D.ltMax || 0, x.duration); if (x.duration > 300) nota("tarefa_longa", "a ferramenta ocupou a tela por " + Math.round(x.duration) + " ms seguidos", 2); }); }).observe({entryTypes: ["longtask"]}); } catch (e) {}
    /* o que o app DISSE para a pessoa (avisos) */
    var prender = function () { var o = window.BWAviso; if (!o || o.__diag) return !!o; var n = function (t, tipo) { try { nota(tipo === "erro" ? "aviso_erro" : "aviso", "o app avisou: “" + String(t).slice(0, 120) + "”", tipo === "erro" ? 2 : 0); } catch (e) {} return o.apply(this, arguments); };
      for (var k in o) n[k] = o[k]; n.erro = function (t, ms) { return n(t, "erro", ms); }; n.__diag = 1; window.BWAviso = n; return true; };
    if (!prender()) { var tent = 0, iv = setInterval(function () { if (prender() || ++tent > 20) clearInterval(iv); }, 500); }
    var ce = console.error; console.error = function () { try { nota("console", "erro no registro: " + [].map.call(arguments, function (a) { return String(a && a.message || a); }).join(" ").slice(0, 160), 1); } catch (e) {} return ce.apply(console, arguments); };
    setInterval(amostrar, 5000); requestAnimationFrame(quadro);
  }
  function iniciar(retomando) {
    var v = retomando ? ler() : null; t0 = performance.now();
    if (v && v.ativo) { D = v; D.base = v.base2 || 0; if (!D.limpo) { D.quedas = (D.quedas || 0) + 1; nota("recarregou", "a página CAIU e recarregou sozinha (" + PAG + ")", 3); } else if (D.pags[D.pags.length - 1] !== PAG) nota("navegou", "foi para a página " + PAG, 0); else nota("recarregou", "página recarregada pela pessoa", 0);
      if (D.pags[D.pags.length - 1] !== PAG && D.pags.length < 12) D.pags.push(PAG); D.limpo = 0; }
    else { D = {ativo: 1, ini: Date.now(), ev: [], n: {}, pags: [PAG], base: 0, limpo: 0}; nota("inicio", "gravação começou em " + PAG, 0); }
    ganchos(); amostrar(); gravar();
    if (document.body) criarPill(); else document.addEventListener("DOMContentLoaded", criarPill);
  }
  window.BWDiag = {iniciar: function () { if (!D) iniciar(false); }, parar: parar, ativo: function () { return !!D; }, nota: function (a, b, c) { nota(a, b, c); }, estado: function (fn) { if (typeof fn === "function") ESTADOS.push(fn); }, relatorio: function (c) { return relatorio(!!c); }, _D: function () { return D; }};
  var v0 = ler(); if (v0 && v0.ativo) iniciar(true); else if (/[?&]diag=1/.test(location.search)) iniciar(false);
})();
