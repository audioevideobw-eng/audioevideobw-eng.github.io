/* REC BW — CÂMERA (23/12/2026, dono: "gravações com a câmera e sistema livre de ajustes e travamentos dos ajustes").
   Só mostra como ajustável o que o aparelho LIBERA de verdade (getCapabilities): obturador, ISO, Kelvin, foco, zoom, luz. A câmera abre em TELA CHEIA: imagem no aparelho todo, uma faixa fina de ajustes embaixo e uma régua que responde ao vivo. Mexeu num ajuste, ele vai
   para o MANUAL sozinho; AUTO volta, 🔒 trava. TRAVAR congela o que a câmera está usando agora. Guias, zebra e histograma ficam por cima da imagem e NÃO vão para o arquivo. Nada sai do aparelho. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, R = window.__rec, V = $("rcVer"), O = $("rcOver"), CH = "ui_rec_perfil";
  var aviso = function (t, e) { if (window.BWAviso) (e ? BWAviso.erro : BWAviso)(t); };
  var ESTO = 0, F = null, T = null, CAP = {}, SOM = null, G = null, iv = 0, an = 0, medir = R.medidor($("rcMede"));
  var OBT = [24, 25, 30, 48, 50, 60, 100, 120, 125, 180, 200, 250, 500, 1000, 2000, 4000];
  /* perfis prontos: pontos de partida; o que o aparelho não liberar é ignorado */
  var PERF = {palestra: {nome: "Palestra", obt: 60, k: 4300, ev: 0}, entrevista: {nome: "Entrevista", obt: 60, k: 5000, ev: 0}, led: {nome: "Palco com LED", obt: 60, k: 5600, ev: -1, dica: "Se o painel piscar ou tiver faixas, mexa no ajuste fino do obturador até sumir."}, reels: {nome: "Reels", obt: 60, ev: 0, guia: "9:16"}};
  var GR = [
    {id: "exp", nome: "Exposição", modo: "exposureMode", itens: [{c: "exposureTime", n: "Obturador"}, {c: "iso", n: "ISO"}], auto: [{c: "exposureCompensation", n: "Compensação"}]},
    {id: "wb", nome: "Balanço de branco", modo: "whiteBalanceMode", itens: [{c: "colorTemperature", n: "Kelvin"}], auto: []},
    {id: "foco", nome: "Foco", modo: "focusMode", itens: [{c: "focusDistance", n: "Distância"}], auto: []},
    {id: "zoom", nome: "Zoom", modo: "", itens: [{c: "zoom", n: "Zoom"}], auto: []}];
  var EST = {}, SEL = "";
  var CURTO = {exposureTime: "OBT", iso: "ISO", colorTemperature: "WB", focusDistance: "FOCO", zoom: "ZOOM", exposureCompensation: "EV"};
  var EST = {}, SEL = "";
  var CURTO = {exposureTime: "OBT", iso: "ISO", colorTemperature: "WB", focusDistance: "FOCO", zoom: "ZOOM", exposureCompensation: "EV"};
  function faixa(c) { var x = CAP[c]; return x && typeof x === "object" && x.max > x.min ? x : null; }
  function pode(g) { return g.itens.some(function (i) { return faixa(i.c); }) && (!g.modo || (CAP[g.modo] || []).indexOf("manual") > -1); }
  function txt(c, v) { if (v == null) return "–"; if (c === "exposureTime") { var s = v / 10000, d = 1 / s; return s >= 0.4 ? s.toFixed(1).replace(".", ",") + " s" : "1/" + (Math.abs(d - Math.round(d)) < 0.05 ? Math.round(d) : d.toFixed(1).replace(".", ",")); } if (c === "colorTemperature") return Math.round(v) + " K"; if (c === "focusDistance") return v > 50 ? "∞" : v.toFixed(2).replace(".", ",") + " m"; if (c === "zoom") return v.toFixed(1).replace(".", ",") + "×"; if (c === "exposureCompensation") return (v > 0 ? "+" : "") + v.toFixed(1).replace(".", ","); return String(Math.round(v)); }
  function log(c) { return c === "exposureTime" || c === "iso" || c === "focusDistance"; }
  function paraBarra(c, v) { var f = faixa(c), a = Math.max(f.min, 1e-3), b = f.max; if (c === "exposureTime") return 1000 - Math.log(Math.max(v, a) / a) / Math.log(b / a) * 1000; if (!log(c)) return (v - f.min) / (f.max - f.min) * 1000; return Math.log(Math.max(v, a) / a) / Math.log(b / a) * 1000; }
  function daBarra(c, p) { var f = faixa(c), a = Math.max(f.min, 1e-3); if (c === "exposureTime") p = 1000 - p; var v = log(c) ? a * Math.pow(f.max / a, p / 1000) : f.min + (f.max - f.min) * p / 1000; if (f.step && !log(c)) v = f.min + Math.round((v - f.min) / f.step) * f.step; return Math.min(f.max, Math.max(f.min, v)); }
  function grupoDe(c) { return GR.filter(function (g) { return g.itens.concat(g.auto).some(function (i) { return i.c === c; }); })[0]; }
  function ehAuto(g, c) { return g.auto.some(function (i) { return i.c === c; }); }
  function manual(g, s) { return g.modo ? (s || T.getSettings())[g.modo] === "manual" : true; }
  /* ---------- aplicar (um pedido por vez; o último vence — é o que deixa a régua responder ao vivo) ---------- */
  var PED = null, INDO = null, RUIM = 0;
  function aplicar(o) { PED = Object.assign(PED || {}, o); if (!INDO) INDO = (async function () { while (PED && T) { var x = PED; PED = null; try { await T.applyConstraints({advanced: [x]}); } catch (e) { if (Date.now() - RUIM > 4000) { RUIM = Date.now(); aviso("A câmera não aceitou este ajuste.", true); } } } INDO = null; mostrar(); })(); return INDO; }
  function manualDe(g, s) { var o = {}; if (g.modo) o[g.modo] = "manual"; g.itens.forEach(function (i) { if (faixa(i.c)) { var v = EST[i.c] != null ? EST[i.c] : s[i.c]; if (v == null || !(v > 0)) v = i.c === "exposureTime" ? 1e4 / 60 : i.c === "iso" ? 200 : i.c === "colorTemperature" ? 5000 : CAP[i.c].min; o[i.c] = Math.min(CAP[i.c].max, Math.max(CAP[i.c].min, v)); EST[i.c] = o[i.c]; } }); return o; }
  function autoDe(g) { var l = CAP[g.modo] || [], o = {}; o[g.modo] = l.indexOf("continuous") > -1 ? "continuous" : l[0]; return o; }
  /* põe um valor: mexeu num ajuste que estava no automático, o grupo dele passa para o MANUAL sozinho */
  function por(c, v) { var g = grupoDe(c); if (!g || !faixa(c) || EST["_" + g.id]) return; v = Math.min(CAP[c].max, Math.max(CAP[c].min, v)); var o = {};
    if (ehAuto(g, c)) { if (manual(g)) return; o[c] = v; } else { if (!pode(g)) return; EST[c] = v; o = manualDe(g, T.getSettings()); } VALOR[c] = v; pintaVal(); aplicar(o); }
  var VALOR = {};   /* o que a pessoa acabou de pedir (mostra na hora, sem esperar a câmera responder) */
  function valor(c, s) { return VALOR[c] != null ? VALOR[c] : (s || T.getSettings())[c]; }

  /* ---------- a faixa de ajustes e a régua ---------- */
  function lista() { var l = []; GR.forEach(function (g) { (pode(g) ? g.itens : []).concat(g.auto).forEach(function (i) { if (faixa(i.c)) l.push(i.c); }); }); return l; }
  var IRIS = ""; try { if (window.BWCameraNativa) { var cn = JSON.parse(BWCameraNativa.capacidades()).cameras || []; IRIS = cn.map(function (c) { return (c.aberturas || "").replace(/[\[\]]/g, "").split(",")[0].trim(); }); } } catch (e) { IRIS = ""; }
  function painel() { var l = lista(), s = T.getSettings(), fr = s.facingMode === "user", ir = IRIS && IRIS[fr ? 1 : 0];
    $("rcAj").innerHTML = '<button type="button" data-f="lente"><small>LENTE</small><span>' + (fr ? "Frontal" : "Traseira") + '</span></button><button type="button" data-f="qps"><small>QPS</small><span>' + Math.round(s.frameRate || +$("rcQps").value) + "</span></button>" +
      (ir ? '<button type="button" class="rp-fix" disabled><small>ÍRIS</small><span>f/' + ir.replace(".", ",") + "</span></button>" : "") +
      l.map(function (c) { return '<button type="button" data-c="' + c + '"><small>' + CURTO[c] + "</small><span></span></button>"; }).join("") + GR.filter(function (g) { return g.modo && !pode(g) && !g.auto.some(function (i) { return faixa(i.c); }); }).map(function (g) { return '<button type="button" class="rp-fix" disabled><small>' + CURTO[g.itens[0].c] + "</small><span>AUTO</span></button>"; }).join("");
    $("rcLuz").hidden = !CAP.torch; var pm = GR.some(function (g) { return g.modo && pode(g); }); $("rcTudo").hidden = !pm; $("rcExpA").hidden = !pode(GR[0]); if (l.indexOf(SEL) < 0) SEL = ""; regua(); mostrar(); }
  function regua() { var on = !!SEL && !!T; $("rcRegua").hidden = !on; if (!on) return; $("rcBarra").setAttribute("aria-label", CURTO[SEL]);
    $("rcPre").innerHTML = SEL === "exposureTime" ? semCint().filter(function (d) { var v = 1e4 / d; return v >= CAP.exposureTime.min && v <= CAP.exposureTime.max; }).map(function (d) { return '<button type="button" data-obt="' + d + '">1/' + String(d).replace(".", ",") + "</button>"; }).join("") : SEL === "colorTemperature" ? [3200, 4300, 5000, 5600, 6500].filter(function (k) { return k >= CAP.colorTemperature.min && k <= CAP.colorTemperature.max; }).map(function (k) { return '<button type="button" data-k="' + k + '">' + k + " K</button>"; }).join("") : SEL === "iso" ? [100, 200, 400, 800, 1600, 3200].filter(function (k) { return k >= CAP.iso.min && k <= CAP.iso.max; }).map(function (k) { return '<button type="button" data-v="' + k + '">' + k + "</button>"; }).join("") : SEL === "zoom" ? [1, 2, 3, 5].filter(function (k) { return k >= CAP.zoom.min && k <= CAP.zoom.max; }).map(function (k) { return '<button type="button" data-v="' + k + '">' + k + "×</button>"; }).join("") : ""; mostrar(); }
  /* velocidades que não cintilam com a luz da rede (60 Hz no Brasil): múltiplos de meio ciclo. Para painel de LED, o − e o + afinam em 0,1 */
  function semCint() { var hz = +$("rcHz").value; return (hz === 50 ? [25, 33.3, 50, 100, 200, 400] : [30, 40, 60, 120, 240, 480]).concat([1000, 2000]); }
  function pintaVal() { if (SEL && T) $("rcVal").textContent = txt(SEL, valor(SEL)); }
  function mostrar() { if (!T) return; var s = T.getSettings(); if (!INDO) VALOR = {};
    [].forEach.call($("rcAj").querySelectorAll("[data-c]"), function (b) { var c = b.dataset.c, g = grupoDe(c), m = manual(g, s), au = ehAuto(g, c); b.classList.toggle("rp-man", au ? false : m && !!g.modo); b.classList.toggle("rp-sel", c === SEL); b.lastChild.textContent = (EST["_" + g.id] ? "🔒" : "") + (g.modo && !m && !au ? "A " : "") + txt(c, valor(c, s)); });
    var hh = Math.min(s.width || V.videoWidth, s.height || V.videoHeight), ww = Math.max(s.width || V.videoWidth, s.height || V.videoHeight); $("rcFmt").textContent = (hh >= 2160 ? "4K" : hh >= 1080 ? "FHD" : hh >= 720 ? "HD" : hh + "p") + "\n" + (Math.abs(ww / hh - 16 / 9) < 0.03 ? "16:9" : Math.abs(ww / hh - 4 / 3) < 0.03 ? "4:3" : (ww / hh).toFixed(2));
    var tr = GR.some(function (g) { return EST["_" + g.id]; }); $("rcTudo").firstChild.nodeValue = tr ? "🔒" : "🔓"; $("rcTudo").lastChild.textContent = tr ? "TRAVADO" : "TRAVAR"; $("rcTudo").setAttribute("aria-pressed", tr); $("rcExpA").setAttribute("aria-pressed", !manual(GR[0], s)); $("rcExpA").firstChild.nodeValue = manual(GR[0], s) ? "M" : "A";
    if (!SEL) return; var g = grupoDe(SEL), tv = !!EST["_" + g.id], m = manual(g, s), au = ehAuto(g, SEL), v = valor(SEL, s), mudo = tv || (au && m && !!g.modo);
    $("rcBarra").disabled = $("rcMenos").disabled = $("rcMaisV").disabled = mudo; if (v != null && !ARRASTA) $("rcBarra").value = paraBarra(SEL, v); pintaVal();
    $("rcAuto").hidden = !g.modo || au; $("rcAuto").disabled = tv; $("rcAuto").setAttribute("aria-pressed", !m); $("rcTrava").textContent = tv ? "🔒" : "🔓"; $("rcTrava").setAttribute("aria-pressed", tv);
    [].forEach.call($("rcPre").children, function (b) { b.disabled = tv; b.classList.toggle("rp-sel", m && (b.dataset.obt ? Math.abs(1e4 / b.dataset.obt - v) < 1e4 / b.dataset.obt * 0.004 : b.dataset.k ? Math.abs(b.dataset.k - v) < 40 : Math.abs(b.dataset.v - v) < b.dataset.v * 0.02)); }); }
  function grupo(id) { return GR.filter(function (g) { return g.id === id; })[0]; }
  $("rcAj").addEventListener("click", function (e) { var f = e.target.closest("[data-f]"); if (f && T) { if (G) { aviso("Pare a gravação para trocar.", true); return; } var sl = f.dataset.f === "lente" ? $("rcLente") : $("rcQps"); if (f.dataset.f === "lente") sl.value = sl.value === "user" ? "environment" : "user"; else sl.selectedIndex = (sl.selectedIndex + 1) % sl.options.length; ligar(); return; }
    var b = e.target.closest("[data-c]"); if (!b || !T) return; SEL = SEL === b.dataset.c ? "" : b.dataset.c; regua(); });
  var ARRASTA = false;
  $("rcBarra").addEventListener("input", function () { if (!SEL || !T) return; ARRASTA = true; por(SEL, daBarra(SEL, +this.value)); });
  $("rcBarra").addEventListener("change", function () { ARRASTA = false; this.blur(); mostrar(); });
  /* − e +: passo fino. Obturador anda 0,1 no denominador (1/60 → 1/60,1): é o ajuste contra a cintilação do painel de LED. Segurar repete. */
  function passo(d) { if (!SEL || !T) return; var v = valor(SEL), f = faixa(SEL); if (v == null || !(v > 0) && SEL !== "exposureCompensation") v = manualDe(grupoDe(SEL), T.getSettings())[SEL] || f.min;
    if (SEL === "exposureTime") { var den = Math.round(1e5 / v) / 10 + d * (den0(v) >= 1000 ? 10 : 0.1); por(SEL, 1e4 / Math.max(1, den)); } else if (SEL === "iso") por(SEL, d > 0 ? Math.ceil(v * 1.05 + 1) : Math.floor(v / 1.05 - 1)); else if (SEL === "colorTemperature") por(SEL, Math.round(v / 50) * 50 + d * 50); else por(SEL, v + d * Math.max(f.step || 0, (f.max - f.min) / 200)); }
  function den0(v) { return 1e4 / v; }
  [["rcMenos", -1], ["rcMaisV", 1]].forEach(function (q) { var b = $(q[0]), h = 0, r = 0, foi = false; function solta() { clearTimeout(h); clearInterval(r); }
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); foi = true; passo(q[1]); solta(); h = setTimeout(function () { r = setInterval(function () { passo(q[1]); }, 70); }, 380); }); ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { b.addEventListener(n, solta); });
    b.addEventListener("click", function () { if (foi) { foi = false; return; } passo(q[1]); }); });
  $("rcPre").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || !T) return; if (b.dataset.obt) por("exposureTime", 1e4 / b.dataset.obt); else if (b.dataset.k) por("colorTemperature", +b.dataset.k); else por(SEL, +b.dataset.v); });
  $("rcHz").onchange = function () { regua(); };
  /* A/M da exposição num toque (o mesmo que o AUTO da régua) e a guia que troca sem abrir as configurações */
  $("rcExpA").onclick = function () { if (!T || EST._exp) return; var g = GR[0]; if (manual(g)) { g.itens.forEach(function (i) { delete EST[i.c]; }); aplicar(autoDe(g)); } else aplicar(manualDe(g, T.getSettings())); };
  $("rcGuiaB").onclick = function () { var s = $("rcGuia"); s.selectedIndex = (s.selectedIndex + 1) % s.options.length; aviso(s.options[s.selectedIndex].textContent); };
  $("rcHist").onchange = $("rcVu").onchange = function () { $("rcCxHist").hidden = !$("rcHist").checked; $("rcCxVu").hidden = !$("rcVu").checked; };
  $("rcAuto").onclick = function () { if (!SEL || !T) return; var g = grupoDe(SEL); if (manual(g)) { g.itens.forEach(function (i) { delete EST[i.c]; }); aplicar(autoDe(g)); } else aplicar(manualDe(g, T.getSettings())); };
  function travar(g, on) { EST["_" + g.id] = on; if (on && g.modo && pode(g) && !manual(g)) aplicar(manualDe(g, T.getSettings())); else mostrar(); }
  $("rcTrava").onclick = function () { if (!SEL || !T) return; var g = grupoDe(SEL); travar(g, !EST["_" + g.id]); };
  $("rcTudo").onclick = function () { if (!T) return; var on = !GR.some(function (g) { return EST["_" + g.id]; }), falta = []; GR.forEach(function (g) { if (g.modo && !pode(g)) { falta.push(g.nome); return; } travar(g, on); }); if (on) aviso(falta.length ? "Travado. Fica no automático: " + falta.join(", ").toLowerCase() + "." : "Tudo travado: a imagem não muda sozinha."); };
  $("rcLuz").onclick = function () { var on = !T.getSettings().torch; aplicar({torch: on}).then(function () { $("rcLuz").setAttribute("aria-pressed", !!(T && T.getSettings().torch)); }); };
  $("rcMais").onclick = function () { $("rcFolha").hidden = !$("rcFolha").hidden; }; $("rcFecharFolha").onclick = function (e) { e.stopPropagation(); $("rcFolha").hidden = true; if ($("rcLimpa").checked) limpa(true); };
  /* tocar na imagem fecha a régua (mais imagem livre) */
  /* SAÍDA LIMPA: para quem espelha o aparelho por cabo (USB-C/HDMI) ou captura a tela — só a imagem, nada por cima */
  function limpa(on) { $("rcLimpa").checked = on; $("rcPro").classList.toggle("rp-limpa", on); O.style.visibility = on ? "hidden" : ""; }
  $("rcLimpa").onchange = function () { limpa(this.checked); };
  $("rcPro").addEventListener("click", function (e) { if ($("rcLimpa").checked && $("rcFolha").hidden && !e.target.closest(".rp-folha")) { e.stopPropagation(); limpa(false); } }, true);
  O.parentNode.addEventListener("click", function (e) { if (e.target === V || e.target === $("rcPro")) { if (!$("rcFolha").hidden) $("rcFolha").hidden = true; else if (SEL) { SEL = ""; regua(); } } });

  /* ---------- perfis ---------- */
  function perfil(p) { if (!T) return; var s = T.getSettings(), o = {}; GR.forEach(function (g) { EST["_" + g.id] = false; }); $("rcFolha").hidden = true;
    if (p.obt && pode(GR[0])) { EST.exposureTime = 1e4 / p.obt; if (p.iso) EST.iso = p.iso; Object.assign(o, manualDe(GR[0], s)); } else if (p.ev != null && faixa("exposureCompensation")) o.exposureCompensation = Math.min(CAP.exposureCompensation.max, Math.max(CAP.exposureCompensation.min, p.ev));
    if (p.k && pode(GR[1])) { EST.colorTemperature = p.k; Object.assign(o, manualDe(GR[1], s)); } if (p.foco != null && pode(GR[2])) { EST.focusDistance = p.foco; Object.assign(o, manualDe(GR[2], s)); } if (p.guia != null) $("rcGuia").value = p.guia; if (Object.keys(o).length) aplicar(o); else mostrar(); aviso(p.dica || "Perfil " + p.nome + ": ajuste o ISO pela luz do lugar e trave."); }
  function meu() { try { return JSON.parse(localStorage.getItem(CH) || "null"); } catch (e) { return null; } }
  function perfis() { var m = meu(); $("rcPerf").innerHTML = '<option value="">Escolher…</option>' + Object.keys(PERF).map(function (k) { return '<option value="' + k + '">' + PERF[k].nome + "</option>"; }).join("") + (m ? '<option value="meu">Meu perfil</option>' : "") + '<option value="salvar">Salvar como meu perfil</option>'; }
  $("rcPerf").onchange = function () { var q = this.value; this.value = ""; if (!T || !q) { if (q) aviso("Ligue a câmera primeiro.", true); return; } if (q !== "salvar") { perfil(q === "meu" ? meu() : PERF[q]); return; }
    var s = T.getSettings(), p = {nome: "Meu perfil", guia: $("rcGuia").value}; if (s.exposureMode === "manual" && s.exposureTime) { p.obt = 1e4 / s.exposureTime; p.iso = s.iso; } if (s.exposureCompensation != null) p.ev = s.exposureCompensation; if (s.whiteBalanceMode === "manual") p.k = s.colorTemperature; if (s.focusMode === "manual") p.foco = s.focusDistance; try { localStorage.setItem(CH, JSON.stringify(p)); aviso("Perfil salvo neste aparelho."); } catch (e) { aviso("Não deu para salvar o perfil.", true); } perfis(); }; perfis();

  /* ---------- ligar e desligar ---------- */
  async function ligar() { desligar(); var q = +$("rcQual").value, id = $("rcLente").value, v = {width: {ideal: Math.round(q * 16 / 9)}, height: {ideal: q}, frameRate: {ideal: +$("rcQps").value}, zoom: true}; if (id && id !== "user" && id !== "environment") v.deviceId = {exact: id}; else v.facingMode = {ideal: id || "environment"};
    $("rcLigar").disabled = true; try { F = await navigator.mediaDevices.getUserMedia({video: v}); } catch (e) { $("rcLigar").disabled = false; var n = e && e.name; aviso(n === "NotAllowedError" ? "Libere a câmera para gravar." : n === "NotFoundError" ? "Não achei câmera neste aparelho." : "Não consegui abrir a câmera. Feche outros apps que a usam.", true); return; }
    $("rcLigar").disabled = false; T = F.getVideoTracks()[0]; T.addEventListener("ended", function () { if (G) parar(); desligar(); }); V.srcObject = F; V.classList.toggle("rc-esp", T.getSettings().facingMode === "user"); try { await V.play(); } catch (e) {}
    CAP = T.getCapabilities ? T.getCapabilities() : {}; EST = {}; VALOR = {}; abrirTela(); painel(); lentes(); livre();
    try { SOM = await R.cadeia({id: $("rcMic").value, canais: 2, ganho: +$("rcGan").value, medir: function (a, b) { medir(a, b); $("rcPro").classList.toggle("rp-est", Math.max(a, b) >= 0.999 ? (ESTO = Date.now(), true) : Date.now() - ESTO < 1500); }}); R.mics().then(function () { var o = $("rcMic").selectedOptions[0]; $("rcMicNome").textContent = (SOM && SOM.fluxo.getAudioTracks()[0].label) || (o && o.textContent) || "Microfone"; }); } catch (e) { SOM = null; aviso(R.erroMic(e) + " O vídeo sai sem som.", true); } cancelAnimationFrame(an); olhar(); }
  function desligar() { if (G) return; cancelAnimationFrame(an); if (F) F.getTracks().forEach(function (t) { t.stop(); }); if (SOM) SOM.fechar(); F = T = SOM = null; V.srcObject = null; SEL = ""; $("rcAj").innerHTML = ""; fecharTela(); }
  /* tela cheia de verdade: a imagem toma o aparelho e as ferramentas ficam por cima, numa faixa fina */
  var ABERTA = false;
  function abrirTela() { if (ABERTA) return; ABERTA = true; $("rcPro").hidden = false; document.documentElement.classList.add("rc-aberta"); $("rcFolha").hidden = true; try { history.pushState({rc: 1}, ""); } catch (e) {} var el = $("rcPro"); try { (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el, {navigationUI: "hide"}); } catch (e) {} R.acordado(true); }
  function fecharTela() { if (!ABERTA) return; ABERTA = false; $("rcPro").hidden = true; document.documentElement.classList.remove("rc-aberta"); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} try { if (history.state && history.state.rc) history.back(); } catch (e) {} if (!G) R.acordado(false); }
  addEventListener("popstate", function () { if (!ABERTA) return; if (G) { try { history.pushState({rc: 1}, ""); } catch (e) {} aviso("Pare a gravação antes de sair.", true); return; } desligar(); });
  async function lentes() { try { var ds = (await navigator.mediaDevices.enumerateDevices()).filter(function (d) { return d.kind === "videoinput" && d.deviceId; }), s = $("rcLente"), at = s.value; s.innerHTML = '<option value="environment">Traseira</option><option value="user">Frontal</option>' + ds.map(function (d, i) { return '<option value="' + d.deviceId + '"></option>'; }).join(""); ds.forEach(function (d, i) { s.options[i + 2].textContent = d.label || "Câmera " + (i + 1); }); s.value = at; } catch (e) {} }
  $("rcLigar").onclick = ligar; $("rcDesl").onclick = function () { if (G) { aviso("Pare a gravação antes de sair.", true); return; } desligar(); }; ["rcLente", "rcQual", "rcQps", "rcMic"].forEach(function (k) { $(k).onchange = function () { if (T && !G) ligar(); }; }); $("rcGan").oninput = function () { $("rcGanV").textContent = (this.value > 0 ? "+" : "") + this.value + " dB"; if (SOM) SOM.ganho(+this.value); };
  R.aoTrocar(function (q) { if (q !== "camera") desligar(); }); document.addEventListener("visibilitychange", function () { if (document.hidden && !G) desligar(); });

  /* ---------- por cima da imagem: guias, zebra e histograma (não vão para o arquivo) ---------- */
  var am = document.createElement("canvas"), ult = 0;
  function olhar(t) { an = requestAnimationFrame(olhar); if (!V.videoWidth || (t && t - ult < 120)) return; ult = t || 0; var w = O.width = O.clientWidth, h = O.height = O.clientHeight, x = O.getContext("2d"), k = Math.min(w / V.videoWidth, h / V.videoHeight), vw = V.videoWidth * k, vh = V.videoHeight * k, ox = (w - vw) / 2, oy = (h - vh) / 2, z = $("rcZebra").checked, hi = $("rcHist").checked, g = $("rcGuia").value;
    if (z || hi) { var aw = 160, ah = Math.max(1, Math.round(160 * V.videoHeight / V.videoWidth)), c = am.getContext("2d", {willReadFrequently: true}); am.width = aw; am.height = ah; c.drawImage(V, 0, 0, aw, ah); var d = c.getImageData(0, 0, aw, ah).data, H = new Array(64).fill(0), px = vw / aw, py = vh / ah, esp = V.classList.contains("rc-esp"); x.fillStyle = "rgba(255,40,40,.75)";
      for (var i = 0, n = 0; i < d.length; i += 4, n++) { var l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; H[l >> 2]++; if (z && l > 242) { var a = n % aw, b = n / aw | 0; if ((a + b + (ult / 120 | 0)) % 4 < 2) x.fillRect(ox + (esp ? aw - 1 - a : a) * px, oy + b * py, px + 0.5, py + 0.5); } }
      if (hi) { var m = Math.max.apply(null, H) || 1, hc = $("rcHistCv"), hx = hc.getContext("2d"); hx.clearRect(0, 0, 256, 64); H.forEach(function (v, i) { var q = Math.sqrt(v / m) * 62; hx.fillStyle = i > 60 ? "#ff5a5a" : i < 2 ? "#6aa8ff" : "#fff"; hx.fillRect(i * 4, 64 - q, 3, q); }); } }
    if (g) { x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 1.5; if (g === "3") for (var j = 1; j < 3; j++) { x.beginPath(); x.moveTo(ox + vw * j / 3, oy); x.lineTo(ox + vw * j / 3, oy + vh); x.moveTo(ox, oy + vh * j / 3); x.lineTo(ox + vw, oy + vh * j / 3); x.stroke(); }
      else { var p = g.split(":"), r = p[0] / p[1], gw = Math.min(vw, vh * r), gh = gw / r, gx = ox + (vw - gw) / 2, gy = oy + (vh - gh) / 2; x.fillStyle = "rgba(0,0,0,.45)"; x.fillRect(ox, oy, gx - ox, vh); x.fillRect(gx + gw, oy, gx - ox, vh); x.fillRect(gx, oy, gw, gy - oy); x.fillRect(gx, gy + gh, gw, gy - oy); x.strokeRect(gx, gy, gw, gh); } } }

  /* ---------- gravar ---------- */
  function tipo() { var l = ["video/mp4;codecs=avc1.640033,mp4a.40.2", "video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]; for (var i = 0; i < l.length; i++) if (MediaRecorder.isTypeSupported(l[i])) return l[i]; return ""; }
  function telaG(on) { $("rcPro").classList.toggle("rp-on", on); $("rcGravar").setAttribute("aria-label", on ? "Parar" : "Gravar"); [].forEach.call(document.querySelectorAll("#rcOp select,#rcWav"), function (x) { x.disabled = on; }); R.acordado(on); }
  async function gravar() { if (G || !T || !window.MediaRecorder) return; var tp = tipo(), w = V.videoWidth, h = V.videoHeight, m = Math.max(w, h), c = document.createElement("canvas"), k = 320 / m; G = {}; telaG(true); c.width = w * k; c.height = h * k; c.getContext("2d").drawImage(V, 0, 0, c.width, c.height);
    var pj = $("rcProj").value, it = window.__gravacoes ? await __gravacoes.comecar({tipo: tp, w: w, h: h, mini: c.toDataURL("image/jpeg", 0.7)}, pj) : null; if (!it) { G = null; telaG(false); aviso("Este navegador não deixou guardar a gravação.", true); return; }
    var fs = Math.round(T.getSettings().frameRate || 30), tr = [T]; if (SOM) tr.push(SOM.trilha); try { G.mr = new MediaRecorder(new MediaStream(tr), {mimeType: tp, videoBitsPerSecond: (m > 2560 ? 60e6 : m > 1300 ? 25e6 : 12e6) * (fs > 40 ? 1.4 : 1), audioBitsPerSecond: 256000}); } catch (e) { it.largar(); G = null; telaG(false); aviso("Este aparelho não gravou neste formato. Tente Full HD.", true); return; }
    G.it = it; G.mr.ondataavailable = function (e) { if (e.data.size) it.parte(e.data, seg()); }; G.mr.onerror = function () { parar(); }; G.t0 = performance.now(); G.mr.start(1000);
    if (SOM && $("rcWav").value) { var bits = +$("rcWav").value; G.wav = await __gravacoes.comecar({tipo: "audio/wav", soAudio: true, nome: it.item.nome + " (som)", wav: {bits: bits, ch: 2, sr: SOM.ctx.sampleRate}}, pj); if (G && G.wav) { var wv = G.wav; SOM.gravar(bits, function (b, s) { if (wv.item.bytes < 4e9) wv.parte(b, s); }); } }
    iv = setInterval(function () { $("rcTempo").textContent = tc(seg()); $("rcLivre").textContent = (it.item.bytes / 1048576).toFixed(0) + " MB"; }, 250); $("rcFolha").hidden = true;
    if ($("rcWbRec").checked && pode(GR[1]) && !EST._wb) { G.wb = true; travar(GR[1], true); } }
  function tc(s) { s = Math.floor(s); var p = function (n) { return String(n).padStart(2, "0"); }; return p(s / 3600 | 0) + ":" + p(s % 3600 / 60 | 0) + ":" + p(s % 60); }
  async function livre() { try { var u = await navigator.storage.estimate(); $("rcLivre").textContent = "livre " + ((u.quota - u.usage) / 1073741824).toFixed(1).replace(".", ",") + " GB"; } catch (e) {} }
  function seg() { return G ? (performance.now() - G.t0) / 1000 : 0; }
  async function parar() { var g = G; if (!g || !g.mr || g.parando) return; g.parando = true; var s = seg(); clearInterval(iv); if (g.mr.state !== "inactive") await new Promise(function (ok) { g.mr.onstop = ok; g.mr.stop(); }); if (g.wav) { await SOM.parar(); await g.wav.fim(SOM.frames / SOM.ctx.sampleRate); } var ok = await g.it.fim(s); G = null; telaG(false); $("rcTempo").textContent = "00:00:00"; livre(); if (g.wb && T) { EST._wb = false; GR[1].itens.forEach(function (i) { delete EST[i.c]; }); aplicar(autoDe(GR[1])); } aviso(ok ? "Vídeo guardado em Minhas Gravações." : "Não deu para guardar o vídeo.", !ok); if (!T || T.readyState === "ended") desligar(); }
  $("rcGravar").onclick = function () { if (G) parar(); else gravar(); };

  /* ---------- o que este aparelho libera (para decidir a parte nativa: log, 10 bits, som de 24/32 bits) ---------- */
  $("rcTeste").onclick = async function () { var l = ["REC BW — teste do aparelho", navigator.userAgent]; if (T) { l.push("Câmera pela página: " + JSON.stringify(CAP)); l.push("Usando agora: " + JSON.stringify(T.getSettings())); } else l.push("Câmera pela página: desligada (ligue antes para um teste completo)"); if (SOM) l.push("Som: " + JSON.stringify(SOM.info)); l = l.map(function (x) { return x.replace(/"(deviceId|groupId)":("[^"]*"|\{[^}]*\}),?/g, ""); });
    if (window.BWCameraNativa) try { l.push("Aparelho (nativo): " + BWCameraNativa.capacidades()); } catch (e) { l.push("Aparelho (nativo): erro"); } $("rcRel").value = l.join("\n\n"); $("rcRel").hidden = false; try { await navigator.clipboard.writeText($("rcRel").value); aviso("Teste copiado: cole na conversa."); } catch (e) { $("rcRel").select(); aviso("Selecione o texto e copie."); } };
  window.__recCam = {gravando: function () { return !!G; }, estado: function () { return {cap: CAP, s: T && T.getSettings(), est: EST, sel: SEL}; }, ligar: ligar, parar: parar, por: por};
})();
