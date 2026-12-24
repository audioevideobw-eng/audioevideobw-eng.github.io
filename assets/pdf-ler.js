/* PDF — LER (23/12/2026, dono: "passei raiva tentando abrir um PDF em um app; o nosso sistema consegue servir de leitor padrão?").
   Leitor simples e rápido, tudo no aparelho (pdf.js): rolar, zoom (botões, largura da tela e pinça), ir para a página, buscar no texto com as
   ocorrências marcadas, tela cheia, compartilhar/baixar, PDF com senha (a senha é usada na hora e nunca guardada) e voltar à página onde parou.
   Só desenha as páginas perto da tela e solta as distantes (PDF grande não derruba o celular). Nada é enviado nem gravado na conta; guarda só a
   página onde a pessoa parou (ui_pdf_ler, pela quantidade de páginas e tamanho do arquivo — sem o nome).
   Entrada de fora: window.__pdfLer.abrir(arquivo) — usada pelo "Abrir com" do app instalado, do app do PC e do app Android. */
(function () {
  "use strict";
  var F = window.__pdfFerr, S = document.querySelector('[data-painel="ler"]'); if (!F || !S) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]; }); };
  var CEL = /Android|iPhone|iPad/.test(navigator.userAgent), MAXPX = CEL ? 4.2e6 : 9e6;
  var DOC = null, ARQ = null, PGS = [], ZOOM = 1, BASE = 1, ATUAL = 1, OBS = null, TEXTO = null, ACH = [], ACHI = -1, TERMO = "", VEZ = 0;
  if (!$("pdfLerCss")) { var st = document.createElement("style"); st.id = "pdfLerCss"; st.textContent =
    ".pl-arq{position:relative;display:block;overflow:hidden}.pl-arq input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}" +
    ".pl-barra{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;margin:0 -4px 10px;border-radius:12px;border:1px solid var(--m-linha,rgba(255,255,255,.14));background:var(--m-fundo,#0B1222);color:var(--m-texto,#E6ECF7);font:600 13px Inter,sans-serif}" +
    ".pl-barra button{min-width:38px;height:38px;padding:0 10px;border-radius:10px;border:1px solid var(--m-linha,rgba(255,255,255,.18));background:var(--m-cartao,rgba(255,255,255,.05));color:var(--m-texto,#E6ECF7);font:700 14px Inter,sans-serif;cursor:pointer}" +
    ".pl-barra button:hover{border-color:var(--m-dest,#E8B54A)}.pl-barra input{height:38px;border-radius:10px;border:1px solid var(--m-linha,rgba(255,255,255,.18));background:var(--m-cartao,rgba(255,255,255,.05));color:var(--m-texto,#E6ECF7);font:600 16px Inter,sans-serif;padding:0 8px;min-width:0}" +
    ".pl-barra .pl-pg{width:58px;text-align:center}.pl-barra .pl-bs{flex:1 1 120px}.pl-barra .pl-gr{display:flex;align-items:center;gap:4px}.pl-cheia .pl-barra{margin:0 0 8px}.pl-barra .pl-nome{flex:1 1 100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.8;font-size:12px}" +
    ".pl-pgs{display:block;overflow-x:auto;touch-action:pan-x pan-y}.pl-p{position:relative;margin:0 auto 10px;background:#fff;border-radius:4px;box-shadow:0 2px 10px rgba(0,0,0,.35);overflow:hidden}" +
    ".pl-p canvas{display:block;width:100%;height:100%}.pl-p .pl-n{position:absolute;right:6px;bottom:6px;padding:2px 8px;border-radius:99px;background:rgba(0,0,0,.55);color:#fff;font:700 11px Inter,sans-serif;pointer-events:none}" +
    ".pl-m{position:absolute;background:rgba(255,196,0,.42);border-radius:2px;pointer-events:none}.pl-m.at{background:rgba(255,120,0,.55);outline:2px solid #ff7a00}" +
    "[data-painel=ler].pl-cheia{position:fixed;inset:0;z-index:9000;overflow:auto;margin:0;padding:calc(calc(env(safe-area-inset-top, 0px) + var(--bw-ios-topo, 0px)) + 6px) 8px calc(env(safe-area-inset-bottom,0px) + 12px);background:var(--m-fundo,#0B1222);-webkit-overflow-scrolling:touch}" +
    ".pl-senha{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.pl-senha input{flex:1 1 160px;height:44px;border-radius:10px;border:1px solid var(--m-linha,rgba(255,255,255,.18));background:var(--m-cartao,rgba(255,255,255,.05));color:var(--m-texto,#E6ECF7);font-size:16px;padding:0 10px}";
    document.head.appendChild(st); }
  S.innerHTML = '<label class="tf-soltar pl-arq" id="lSolta"><b>Escolha o PDF para ler</b><br>ou arraste para cá — abre na hora, sem enviar para lugar nenhum<input type="file" id="lArq" accept="application/pdf,.pdf"></label>' +
    '<div id="lSenha" class="pl-senha" hidden><span>Este PDF tem senha:</span><input type="password" id="lSenhaTxt" autocomplete="off" placeholder="Senha do PDF"><button type="button" class="bw-btn bw-btn--primario" id="lSenhaOk">ABRIR</button></div>' +
    '<div id="lLeitor" hidden><div class="pl-barra">' +
    '<span class="pl-nome" id="lNome"></span>' +
    '<span class="pl-gr"><button type="button" id="lMenos" aria-label="Diminuir">−</button><button type="button" id="lZoom" title="Ajustar à largura da tela">100%</button><button type="button" id="lMais" aria-label="Aumentar">+</button></span>' +
    '<span class="pl-gr"><input class="pl-pg" id="lPg" type="number" inputmode="numeric" min="1" aria-label="Página"><span id="lTot">de 1</span></span>' +
    '<input class="pl-bs" id="lBusca" type="search" placeholder="Buscar no texto" enterkeyhint="search" aria-label="Buscar no texto">' +
    '<span class="pl-gr"><button type="button" id="lAnt" aria-label="Ocorrência anterior">‹</button><span id="lAch"></span><button type="button" id="lProx" aria-label="Próxima ocorrência">›</button></span>' +
    '<span class="pl-gr"><button type="button" id="lCheia" title="Tela cheia">⛶</button><button type="button" id="lEnviar" title="Compartilhar ou baixar">⇪</button><button type="button" id="lFechar" title="Fechar este PDF">✕</button></span>' +
    '</div><div class="pl-pgs" id="lPgs"></div></div>';

  function chave() { return DOC && ARQ ? ARQ.size + ":" + DOC.numPages : ""; }
  function lembrar() { try { var m = JSON.parse(localStorage.getItem("ui_pdf_ler") || "{}"), k = chave(); if (!k) return; delete m[k]; m[k] = ATUAL; var ks = Object.keys(m); while (ks.length > 30) delete m[ks.shift()]; localStorage.setItem("ui_pdf_ler", JSON.stringify(m)); } catch (e) {} }
  function lembrada() { try { return +(JSON.parse(localStorage.getItem("ui_pdf_ler") || "{}")[chave()]) || 1; } catch (e) { return 1; } }
  function larguraUtil() { return Math.max(200, $("lPgs").clientWidth || S.clientWidth || innerWidth - 16); }
  function rolador() { return S.classList.contains("pl-cheia") ? S : (document.scrollingElement || document.documentElement); }

  function medir() { PGS.forEach(function (p) { p.el.style.width = Math.round(p.w * BASE * ZOOM) + "px"; p.el.style.height = Math.round(p.h * BASE * ZOOM) + "px"; }); $("lZoom").textContent = Math.round(ZOOM * 100) + "%"; }
  function soltar(p) { if (p.cv) { p.cv.width = p.cv.height = 0; p.cv.remove(); p.cv = null; } p.esc = 0; if (p.tarefa) { try { p.tarefa.cancel(); } catch (e) {} p.tarefa = null; } }
  async function desenhar(p) {
    var esc0 = BASE * ZOOM, dpr = Math.min(window.devicePixelRatio || 1, 2), k = esc0 * dpr, px = p.w * k * p.h * k; if (px > MAXPX) k *= Math.sqrt(MAXPX / px);
    if (p.cv && Math.abs(p.esc - k) < 0.01) return; if (p.tarefa) return; var vez = VEZ;
    try { var pg = p.pg || (p.pg = await DOC.getPage(p.n)); if (vez !== VEZ) return; var vp = pg.getViewport({scale: k}), cv = document.createElement("canvas"); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
      p.tarefa = pg.render({canvasContext: cv.getContext("2d"), viewport: vp}); await p.tarefa.promise; p.tarefa = null; if (vez !== VEZ) { cv.width = cv.height = 0; return; }
      if (p.cv) { p.cv.width = p.cv.height = 0; p.cv.remove(); } p.cv = cv; p.esc = k; p.el.insertBefore(cv, p.el.firstChild); marcar(p);
    } catch (e) { p.tarefa = null; }
  }
  function observar() {
    if (OBS) OBS.forEach(function (o) { o.disconnect(); });
    var perto = new IntersectionObserver(function (l) { l.forEach(function (x) { var p = PGS[+x.target.dataset.i]; if (!p) return; p.perto = x.isIntersecting; if (x.isIntersecting) desenhar(p); }); }, {rootMargin: "700px 0px"});
    var longe = new IntersectionObserver(function (l) { l.forEach(function (x) { var p = PGS[+x.target.dataset.i]; if (p && !x.isIntersecting) soltar(p); }); }, {rootMargin: "2600px 0px"});
    var vista = new IntersectionObserver(function (l) { l.forEach(function (x) { var p = PGS[+x.target.dataset.i]; if (p) p.vis = x.isIntersecting ? x.intersectionRatio : 0; });
      var m = null; PGS.forEach(function (p) { if (p.vis && (!m || p.vis > m.vis + 0.05)) m = p; }); if (m && m.n !== ATUAL) { ATUAL = m.n; if (document.activeElement !== $("lPg")) $("lPg").value = ATUAL; lembrar(); } }, {threshold: [0, 0.15, 0.3, 0.5, 0.75, 1]});
    PGS.forEach(function (p) { perto.observe(p.el); longe.observe(p.el); vista.observe(p.el); }); OBS = [perto, longe, vista];
  }
  function irPara(n, suave) { n = Math.max(1, Math.min(PGS.length, Math.round(n) || 1)); var p = PGS[n - 1]; if (!p) return; ATUAL = n; $("lPg").value = n; p.el.scrollIntoView({block: "start"}); rolador().scrollTop -= (S.querySelector(".pl-barra").offsetHeight || 60) + 8; lembrar(); }
  function zoom(z, manterCentro) {
    z = Math.max(0.5, Math.min(5, z)); if (Math.abs(z - ZOOM) < 0.005) return; var r = rolador(), antes = r.scrollHeight, topo = r.scrollTop, meio = innerHeight / 2;
    ZOOM = z; medir(); if (manterCentro !== false) r.scrollTop = (topo + meio) * (r.scrollHeight / Math.max(1, antes)) - meio;
    clearTimeout(zoom.t); zoom.t = setTimeout(function () { PGS.forEach(function (p) { if (p.perto) desenhar(p); else if (p.cv) soltar(p); }); }, 180);
  }
  function ajustar() { var w = larguraUtil(), ref = PGS[0].w; BASE = Math.min(w / ref, CEL ? 99 : 1.5); medir(); }   /* a largura da tela vale para a 1ª página; folha mais larga rola para o lado */

  /* ---------- busca ---------- */
  function limpo(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  async function lerTexto() { if (TEXTO) return TEXTO; var vez = VEZ, T = [];
    for (var i = 1; i <= DOC.numPages; i++) { if (i % 15 === 1) F.aviso("Lendo o texto… página " + i + " de " + DOC.numPages); var pg = PGS[i - 1].pg || (PGS[i - 1].pg = await DOC.getPage(i)); var tc = await pg.getTextContent(); if (vez !== VEZ) return null;
      T.push(tc.items.filter(function (it) { return it.str; }).map(function (it) { return {s: limpo(it.str), t: it.transform, w: it.width, h: it.height}; })); }
    F.aviso(""); return (TEXTO = T);
  }
  async function buscar(q) {
    TERMO = limpo(q.trim()); ACH = []; ACHI = -1; PGS.forEach(marcar); $("lAch").textContent = ""; if (TERMO.length < 2) return;
    var T = await lerTexto(); if (!T) return;
    T.forEach(function (its, i) { var junto = its.map(function (x) { return x.s; }).join(" "), d = junto.indexOf(TERMO), n = 0; while (d >= 0 && n < 200) { ACH.push({pg: i + 1, k: n++}); d = junto.indexOf(TERMO, d + TERMO.length); } });
    if (!ACH.length) { $("lAch").textContent = "0"; F.aviso(T.every(function (x) { return !x.length; }) ? "Não achei: este PDF é imagem. Use a aba PDF pesquisável." : "Não achei “" + q.trim().slice(0, 30) + "” neste PDF."); return; }
    var i0 = ACH.findIndex(function (a) { return a.pg >= ATUAL; }); irAchado(i0 < 0 ? 0 : i0);
  }
  function irAchado(i) { if (!ACH.length) return; ACHI = (i + ACH.length) % ACH.length; var a = ACH[ACHI]; $("lAch").textContent = (ACHI + 1) + "/" + ACH.length; PGS.forEach(marcar); irPara(a.pg, false); var vez = VEZ, n = 0, iv = setInterval(function () { var m = PGS[a.pg - 1] && PGS[a.pg - 1].el.querySelector(".pl-m.at"); if (vez !== VEZ || ++n > 25) return clearInterval(iv); if (m) { clearInterval(iv); m.scrollIntoView({block: "center"}); } }, 120); }
  function marcar(p) {
    [].forEach.call(p.el.querySelectorAll(".pl-m"), function (m) { m.remove(); }); if (!TERMO || !TEXTO || !p.cv || !p.pg) return; var its = TEXTO[p.n - 1] || [], vp = p.pg.getViewport({scale: 1}), k = 0, at = ACH[ACHI];
    its.forEach(function (it) { if (it.s.indexOf(TERMO) < 0) return; var x = it.t[4], y = it.t[5], h = it.h || Math.abs(it.t[3]) || 10, c1 = vp.convertToViewportPoint(x, y - h * 0.2), c2 = vp.convertToViewportPoint(x + it.w, y + h), r = [c1[0], c1[1], c2[0], c2[1]];
      var m = document.createElement("i"); m.className = "pl-m" + (at && at.pg === p.n && at.k === k ? " at" : ""); k++;
      m.style.left = Math.min(r[0], r[2]) / vp.width * 100 + "%"; m.style.top = Math.min(r[1], r[3]) / vp.height * 100 + "%"; m.style.width = Math.abs(r[2] - r[0]) / vp.width * 100 + "%"; m.style.height = Math.abs(r[3] - r[1]) / vp.height * 100 + "%"; p.el.appendChild(m); });
  }

  /* ---------- abrir e fechar ---------- */
  function fechar() { VEZ++; PGS.forEach(soltar); PGS = []; if (OBS) OBS.forEach(function (o) { o.disconnect(); }); OBS = null; if (DOC) { try { DOC.destroy(); } catch (e) {} } DOC = null; ARQ = null; TEXTO = null; ACH = []; TERMO = ""; ZOOM = 1;
    $("lPgs").innerHTML = ""; $("lLeitor").hidden = true; $("lSolta").hidden = false; $("lSenha").hidden = true; $("lBusca").value = ""; $("lAch").textContent = ""; S.classList.remove("pl-cheia"); document.documentElement.style.overflow = ""; $("lCheia").textContent = "⛶"; }
  async function abrir(arq, senha) {
    if (!arq) return false; if (!senha) fechar(); var vez = ++VEZ; F.aviso("Abrindo o PDF…");
    try { var J = await F.pdfjs(), dados = new Uint8Array(await arq.arrayBuffer()), doc;
      try { doc = await J.getDocument({data: dados, isEvalSupported: false, password: senha || undefined}).promise; }
      catch (e) { if (e && e.name === "PasswordException") { ARQ = arq; $("lSolta").hidden = true; $("lSenha").hidden = false; $("lSenhaTxt").value = ""; F.aviso(senha ? "Não abriu: a senha não confere." : ""); if (!CEL) $("lSenhaTxt").focus(); return false; } throw e; }
      if (vez !== VEZ) { doc.destroy(); return false; }
      DOC = doc; ARQ = arq; $("lSenha").hidden = true; $("lSenhaTxt").value = ""; $("lSolta").hidden = true; $("lLeitor").hidden = false; $("lNome").textContent = arq.name || "documento.pdf"; $("lTot").textContent = "de " + doc.numPages; $("lPg").max = doc.numPages;
      var p1 = await doc.getPage(1), v1 = p1.getViewport({scale: 1}), box = $("lPgs"), frag = document.createDocumentFragment();
      for (var i = 1; i <= doc.numPages; i++) { var el = document.createElement("div"); el.className = "pl-p"; el.dataset.i = i - 1; el.innerHTML = '<span class="pl-n">' + i + '</span>'; frag.appendChild(el); PGS.push({n: i, el: el, w: v1.width, h: v1.height, pg: i === 1 ? p1 : null}); }
      box.appendChild(frag); if (innerWidth < 700) { S.classList.add("pl-cheia"); document.documentElement.style.overflow = "hidden"; $("lCheia").textContent = "🗗"; }   /* no celular o leitor já abre ocupando a tela */
      ajustar(); observar(); F.aviso("");
      /* páginas de tamanho diferente: mede as outras em segundo plano (as 40 primeiras já bastam para a maioria) */
      (async function () { for (var j = 2; j <= Math.min(doc.numPages, 400); j++) { if (vez !== VEZ) return; try { var pj = await doc.getPage(j), vj = pj.getViewport({scale: 1}), P = PGS[j - 1]; P.pg = pj; if (Math.abs(vj.width - P.w) > 1 || Math.abs(vj.height - P.h) > 1) { P.w = vj.width; P.h = vj.height; P.el.style.width = Math.round(P.w * BASE * ZOOM) + "px"; P.el.style.height = Math.round(P.h * BASE * ZOOM) + "px"; } } catch (e) {} if (j % 20 === 0) await new Promise(function (ok) { setTimeout(ok, 0); }); } })();
      var volta = lembrada(); if (volta > 1 && volta <= doc.numPages) { irPara(volta, false); F.aviso("Voltei para a página " + volta + ", onde você parou.", true); } else { ATUAL = 1; $("lPg").value = 1; }
      return true;
    } catch (e) { if (vez === VEZ) { fechar(); F.aviso("Não consegui abrir este PDF" + (e && /Invalid PDF|Missing PDF/i.test(e.message || e.name || "") ? ": o arquivo não é um PDF válido." : ".")); } return false; }
  }
  function abrirDeFora(arq) { var b = document.querySelector('#abas [data-aba="ler"]'); if (b) b.click(); return abrir(arq); }

  /* ---------- botões ---------- */
  $("lArq").onchange = function () { var f = this.files && this.files[0]; this.value = ""; if (f) abrir(f); };
  var sol = $("lSolta"); ["dragenter", "dragover"].forEach(function (t) { sol.addEventListener(t, function (e) { e.preventDefault(); sol.classList.add("sobre"); }); }); ["dragleave", "drop"].forEach(function (t) { sol.addEventListener(t, function (e) { e.preventDefault(); sol.classList.remove("sobre"); }); });
  sol.addEventListener("drop", function (e) { var f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) abrir(f); });
  $("lSenhaOk").onclick = function () { var s = $("lSenhaTxt").value; $("lSenhaTxt").value = ""; if (s && ARQ) abrir(ARQ, s); }; $("lSenhaTxt").onkeydown = function (e) { if (e.key === "Enter") $("lSenhaOk").click(); };
  $("lMenos").onclick = function () { zoom(ZOOM / 1.25); }; $("lMais").onclick = function () { zoom(ZOOM * 1.25); }; $("lZoom").onclick = function () { zoom(1); };
  $("lPg").onchange = function () { irPara(+this.value, false); }; $("lPg").onkeydown = function (e) { if (e.key === "Enter") { irPara(+this.value, false); this.blur(); } };
  $("lBusca").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); if (limpo(this.value.trim()) === TERMO && ACH.length) irAchado(ACHI + (e.shiftKey ? -1 : 1)); else buscar(this.value); } };
  $("lBusca").addEventListener("search", function () { if (!this.value) buscar(""); });
  $("lAnt").onclick = function () { if (ACH.length) irAchado(ACHI - 1); else if ($("lBusca").value) buscar($("lBusca").value); }; $("lProx").onclick = function () { if (ACH.length) irAchado(ACHI + 1); else if ($("lBusca").value) buscar($("lBusca").value); };
  function cheia(on) { var p = ATUAL; S.classList.toggle("pl-cheia", on); document.documentElement.style.overflow = on ? "hidden" : ""; $("lCheia").textContent = on ? "🗗" : "⛶"; if (!PGS.length) return; ajustar(); observar(); PGS.forEach(function (x) { if (x.perto) desenhar(x); }); irPara(p, false); }
  $("lCheia").onclick = function () { cheia(!S.classList.contains("pl-cheia")); };
  $("lFechar").onclick = fechar;
  $("lEnviar").onclick = async function () { if (!ARQ) return; try { var f = ARQ instanceof File ? ARQ : new File([ARQ], ARQ.name || "documento.pdf", {type: "application/pdf"}); if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: f.name}); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    F.baixar(await ARQ.arrayBuffer(), ARQ.name || "documento.pdf"); };
  addEventListener("keydown", function (e) { if (!DOC || S.hidden || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ""))) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "f" || e.key === "F")) { e.preventDefault(); $("lBusca").focus(); $("lBusca").select(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === "+" || e.key === "=")) { e.preventDefault(); zoom(ZOOM * 1.25); } else if ((e.ctrlKey || e.metaKey) && e.key === "-") { e.preventDefault(); zoom(ZOOM / 1.25); }
    else if ((e.ctrlKey || e.metaKey) && e.key === "0") { e.preventDefault(); zoom(1); } else if (e.key === "Escape" && S.classList.contains("pl-cheia")) $("lCheia").click(); });
  var tLarg = 0, larg0 = innerWidth; addEventListener("resize", function () { if (!DOC || Math.abs(innerWidth - larg0) < 8) return; larg0 = innerWidth; clearTimeout(tLarg); tLarg = setTimeout(function () { var p = ATUAL; ajustar(); PGS.forEach(function (x) { if (x.perto) desenhar(x); }); irPara(p, false); }, 200); });
  /* pinça: dois dedos mudam o zoom (o tamanho acompanha os dedos e a página fica nítida ao soltar) */
  var pin = null, box = $("lPgs"); function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
  box.addEventListener("touchstart", function (e) { if (e.touches.length === 2) pin = {d: dist(e.touches), z: ZOOM}; }, {passive: true});
  box.addEventListener("touchmove", function (e) { if (pin && e.touches.length === 2) { e.preventDefault(); zoom(pin.z * dist(e.touches) / Math.max(20, pin.d)); } }, {passive: false});
  box.addEventListener("touchend", function (e) { if (e.touches.length < 2) pin = null; }, {passive: true});
  /* PDF que chega de fora: app instalado no computador ("Abrir com"), colado ou solto em qualquer lugar da página */
  try { if (window.launchQueue) launchQueue.setConsumer(async function (lp) { if (lp && lp.files && lp.files.length) { var f = await lp.files[0].getFile(); abrirDeFora(f); } }); } catch (e) {}
  /* APP ANDROID: PDF que chegou pelo "Abrir com" / "Compartilhar" (BwAbrir.java entrega em pedaços de 1 MB) */
  async function doAndroid() { var N = window.BWAbrirNativo; if (!N || !N.nome) return false; var nome = "", tam = 0; try { nome = N.nome(); tam = +N.tamanho() || 0; } catch (e) { return false; } if (!nome || tam < 5) return false;
    try { F.aviso("Abrindo o PDF…"); var partes = [], PED = 1048576; for (var o = 0; o < tam; o += PED) { var b = atob(N.pedaco(o, PED)); if (!b.length) throw new Error("vazio"); var u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); partes.push(u); if (o) await new Promise(function (ok) { setTimeout(ok, 0); }); }
      try { N.limpar(); } catch (e) {} return abrirDeFora(new File(partes, nome, {type: "application/pdf"})); } catch (e) { F.aviso("Não consegui abrir o PDF que chegou. Escolha o arquivo aqui."); return false; } }
  doAndroid();
  window.__pdfLer = {abrir: abrirDeFora, doAndroid: doAndroid, fechar: fechar, estado: function () { return {aberto: !!DOC, paginas: PGS.length, atual: ATUAL, zoom: ZOOM, achados: ACH.length, achado: ACHI, desenhadas: PGS.filter(function (p) { return !!p.cv; }).length, cheia: S.classList.contains("pl-cheia")}; }, ir: irPara, zoom: zoom, buscar: buscar};
  try { if (window.BWDiag && BWDiag.estado) BWDiag.estado(function () { return DOC ? "Leitor de PDF: " + PGS.length + " página(s) · na " + ATUAL + " · zoom " + Math.round(ZOOM * 100) + "% · desenhadas " + PGS.filter(function (p) { return !!p.cv; }).length : ""; }); } catch (e) {}
})();
