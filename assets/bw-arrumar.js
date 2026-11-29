/* BW ARRUMAR (29/11/2026, pedido do dono: "que eles possam trocar de lugar igual o Tio Cláudio")
   Segurar ~0,35 s parado num ícone de app → ele "solta" e acompanha o dedo/mouse; soltar em cima de outro troca de lugar.
   Mexer antes de 0,35 s = rolagem/clique normal. O clique logo depois de soltar é engolido UMA vez (regra 161).
   A ordem fica NO APARELHO (localStorage ui_apps_ordem, por galeria). Nada sai do aparelho.
   Uso: BWArrumar.ligar({ caixa: elemento, itens: "a.menu-card", chave: "marketing:0", idDe: function (el) { return el.getAttribute("href"); } }) */
(function () {
  "use strict";
  if (window.BWArrumar) return;
  var CHAVE = "ui_apps_ordem", SEGURAR = 350, TOLER = 8;
  function ler() { try { return JSON.parse(localStorage.getItem(CHAVE) || "{}") || {}; } catch (e) { return {}; } }
  function gravar(o) { try { localStorage.setItem(CHAVE, JSON.stringify(o)); } catch (e) { } }
  var engolir = false;
  document.addEventListener("click", function (e) {
    if (!engolir) return; engolir = false; e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  function estilo() {
    if (document.getElementById("bwArrCss")) return;
    var s = document.createElement("style"); s.id = "bwArrCss";
    s.textContent = ".bw-arr-item{-webkit-touch-callout:none;-webkit-user-drag:none}" +
      ".bw-arr-pego{position:relative;z-index:50;pointer-events:none;transition:none!important;animation:none!important;opacity:.92;" +
      "box-shadow:0 26px 44px -14px rgba(0,0,0,.65)!important;filter:brightness(1.08)}" +
      ".bw-arr-alvo{outline:2px dashed rgba(255,255,255,.8);outline-offset:3px}" +
      "html.bw-arr-ativo,html.bw-arr-ativo *{user-select:none!important;-webkit-user-select:none!important;cursor:grabbing!important}";
    (document.head || document.documentElement).appendChild(s);
  }

  function itensDe(o) { return Array.prototype.slice.call(o.caixa.querySelectorAll(":scope > " + o.itens)); }

  function aplicarOrdem(o) {
    var ordem = ler()[o.chave]; if (!ordem || !ordem.length) return;
    var its = itensDe(o); if (its.length < 2) return;
    var pos = {}; ordem.forEach(function (id, i) { pos[id] = i; });
    var orig = its.slice();
    var ord = its.slice().sort(function (a, b) {
      var pa = pos[o.idDe(a)], pb = pos[o.idDe(b)];
      if (pa == null && pb == null) return orig.indexOf(a) - orig.indexOf(b);
      if (pa == null) return 1; if (pb == null) return -1; return pa - pb;
    });
    var ref = document.createComment("bw-arr"); o.caixa.insertBefore(ref, its[0]);
    ord.forEach(function (el) { o.caixa.insertBefore(el, ref); });
    ref.remove();
  }
  function salvar(o) {
    var t = ler(); t[o.chave] = itensDe(o).map(o.idDe); gravar(t);
  }

  function ligar(o) {
    if (!o || !o.caixa) return;
    o.idDe = o.idDe || function (el) { return el.getAttribute("href") || el.getAttribute("data-f") || el.textContent.trim(); };
    if (o.caixa.__bwArr) return;   /* já ligada: a ordem já foi posta (reordenar de novo a cada aplicar() brigaria com o arraste) */
    o.caixa.__bwArr = 1;
    estilo(); aplicarOrdem(o);
    itensDe(o).forEach(function (el) { el.classList.add("bw-arr-item"); });
    var tim = 0, pego = null, x0 = 0, y0 = 0, dx = 0, dy = 0, alvo = null, idp = null, tocou = false;
    function limpar() {
      clearTimeout(tim); tim = 0;
      if (alvo) alvo.classList.remove("bw-arr-alvo"); alvo = null;
      if (pego) { pego.classList.remove("bw-arr-pego"); pego.style.transform = ""; }
      document.documentElement.classList.remove("bw-arr-ativo");
      window.__bwArrastando = false; pego = null; idp = null;
    }
    function seguir(x, y) {
      pego.style.transform = "none";
      var r = pego.getBoundingClientRect();
      pego.style.transform = "translate(" + (x - dx - r.left) + "px," + (y - dy - r.top) + "px) scale(1.06)";
    }
    o.caixa.addEventListener("dragstart", function (e) { if (e.target.closest && e.target.closest(o.itens)) e.preventDefault(); });
    o.caixa.addEventListener("contextmenu", function (e) { if (tocou || pego) e.preventDefault(); });
    o.caixa.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      var el = e.target.closest && e.target.closest(o.itens);
      if (!el || el.parentNode !== o.caixa) return;
      x0 = e.clientX; y0 = e.clientY; idp = e.pointerId; tocou = e.pointerType === "touch";
      clearTimeout(tim);
      tim = setTimeout(function () {
        tim = 0; pego = el; var r = el.getBoundingClientRect(); dx = x0 - r.left; dy = y0 - r.top;
        el.classList.add("bw-arr-pego"); document.documentElement.classList.add("bw-arr-ativo"); window.__bwArrastando = true;
        try { if (navigator.vibrate) navigator.vibrate(12); } catch (er) { }
        seguir(x0, y0);
      }, SEGURAR);
    });
    window.addEventListener("pointermove", function (e) {
      if (e.pointerId !== idp) return;
      if (tim && Math.hypot(e.clientX - x0, e.clientY - y0) > TOLER) { clearTimeout(tim); tim = 0; idp = null; return; }
      if (!pego) return;
      seguir(e.clientX, e.clientY);
      if (e.clientY < 60) window.scrollBy(0, -12); else if (e.clientY > innerHeight - 60) window.scrollBy(0, 12);
      var sob = document.elementFromPoint(e.clientX, e.clientY), t = sob && sob.closest && sob.closest(o.itens);
      if (alvo && alvo !== t) { alvo.classList.remove("bw-arr-alvo"); alvo = null; }
      if (t && t !== pego && t.parentNode === o.caixa) {
        var its = itensDe(o), ip = its.indexOf(pego), it = its.indexOf(t);
        o.caixa.insertBefore(pego, ip < it ? t.nextSibling : t);
        seguir(e.clientX, e.clientY);
      }
    }, { passive: true });
    function fim(e) {
      if (e.pointerId !== idp) return;
      if (pego) { engolir = true; setTimeout(function () { engolir = false; }, 600); salvar(o); try { if (o.mudou) o.mudou(); } catch (er) { } }
      limpar(); setTimeout(function () { tocou = false; }, 500);
    }
    window.addEventListener("pointerup", fim); window.addEventListener("pointercancel", fim);
    /* enquanto arrasta com o dedo, a página não rola */
    document.addEventListener("touchmove", function (e) { if (pego) e.preventDefault(); }, { passive: false });
  }
  function voltar(chave) { var t = ler(); delete t[chave]; gravar(t); }
  window.BWArrumar = { ligar: ligar, voltar: voltar, CHAVE: CHAVE };
})();
