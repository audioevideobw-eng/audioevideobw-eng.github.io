/* MEDIÇÃO POR CÓDIGO DE ORIGEM (13/12/2026) — conta de onde vêm as visitas das redes (?o=codigo).
   Só contagem: nada de conta, e-mail ou identificador. Sem código de origem, nada é enviado.
   O código fica 7 dias no aparelho para contar a criação de conta. Banco: docs/sql/2026-12-13-origens.sql */
(function () {
  "use strict";
  var SB = "https://zdtnetplvdonogmdvarx.supabase.co", KEY = "sb_publishable_qJ2mIx1hcn_ZH75-yxJiDA_OI-EHyIU";
  var CH = "bworigem_v1", RE = /^[a-z0-9-]{1,40}$/, DIAS = 7;
  function ler() { try { var o = JSON.parse(localStorage.getItem(CH) || "null"); if (o && RE.test(o.c) && Date.now() - o.t < DIAS * 864e5) return o.c; } catch (e) {} return ""; }
  var m = /[?&]o=([^&#]+)/.exec(location.search), daUrl = m && RE.test(m[1]) ? m[1] : "";
  if (daUrl) { try { localStorage.setItem(CH, JSON.stringify({ c: daUrl, t: Date.now() })); } catch (e) {} }
  var COD = daUrl || ler();
  function alvoOk(a) { a = String(a || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60); return a; }
  function registrar(evento, alvo) {
    if (!COD || navigator.webdriver && !window.__bwOrigemTeste) return;
    try {
      fetch(SB + "/rest/v1/rpc/bw_origem_registrar", { method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY },
        body: JSON.stringify({ p_codigo: COD, p_evento: evento, p_alvo: alvoOk(alvo) }) }).catch(function () {});
    } catch (e) {}
  }
  function alvoDaPagina() {
    var a = /[#&]a=([a-z0-9-]+)/i.exec(location.hash) || /[?&]m=([a-z0-9-]+)/i.exec(location.search);
    return a ? a[1] : (/([a-z0-9-]+)\.html$/i.exec(location.pathname) || [0, "inicio"])[1];
  }
  window.BWOrigem = { codigo: function () { return COD; }, registrar: registrar };
  /* visita: só quando o link chegou com o código (uma vez por carregamento) */
  if (daUrl) registrar("visita", alvoDaPagina());
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var y = t.closest("[data-yt]"); if (y) { registrar("play", alvoDaPagina()); return; }
    var a = t.closest("a[href]"); if (!a) return;
    var h = a.getAttribute("href") || "", p = /(?:^|\/)materiais\/([a-z0-9][a-z0-9._-]*)\.pdf$/i.exec(h);
    if (p) registrar("pdf", p[1]);
    else if (/youtube\.com\/watch|youtu\.be\//.test(h) && a.classList.contains("ac-ytl")) registrar("play", alvoDaPagina());
  }, true);
  /* vídeo da aula hospedado no site: o 1º play conta como play */
  document.addEventListener("play", function (e) {
    var v = e.target; if (!v || !v.classList || !v.classList.contains("ac-video") || v.__bwPlay) return;
    v.__bwPlay = 1; registrar("play", alvoDaPagina());
  }, true);
})();
