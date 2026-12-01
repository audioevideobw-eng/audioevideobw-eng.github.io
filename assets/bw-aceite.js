/* BW · ACEITE DOS TERMOS E MAIORIDADE (01/12/2026)
   Carregado pelo bw-sync.js em toda página com login.
   - A Brightway é só para MAIORES DE 18 ANOS (ferramenta de gestão de negócio e casa; não é feita nem atraente para crianças).
   - Quem está logado e ainda não aceitou a versão atual dos Termos/Políticas vê uma janela que trava a tela até aceitar ou sair.
   - O aceite fica na própria conta (user_metadata.aceite: versão, data e hora, origem) — é a prova do aceite (LGPD art. 8º §2º).
   - Termos mudaram de verdade → subir VERSAO: todo mundo aceita de novo no próximo acesso.
   Nada é enviado a terceiros; só fala com a própria conta (auth.updateUser). */
(function () {
  "use strict";
  var VERSAO = "2026-12-01";
  /* páginas que precisam abrir livres (ler os textos ou formulários públicos) */
  var LIVRES = /(termos|privacidade|politica|seguranca|pedido|kit|cadastro|baixar|downloads)\.html$/;

  function origem() {
    var ua = navigator.userAgent || "";
    return /BW-Android/.test(ua) ? "android" : (window.BW_APP ? "pc" : "web");
  }
  function registro(onde) {
    return { v: VERSAO, em: new Date().toISOString(), maior18: true, termos: true, privacidade: true, uso: true, app: origem(), onde: onde || location.pathname.split("/").pop() || "index.html" };
  }
  function aceitou(u) {
    var a = u && u.user_metadata && u.user_metadata.aceite;
    return !!(a && a.v === VERSAO && a.maior18 && a.termos);
  }
  function cli() { try { return window.BWSync && BWSync.cliente ? BWSync.cliente() : null; } catch (e) { return null; } }

  var aberta = false;
  async function gravar(c, onde) {
    var r = await c.auth.updateUser({ data: { aceite: registro(onde) } });
    if (r && r.error) throw r.error;
    try { await c.auth.refreshSession(); } catch (e) { }
  }

  function janela(c) {
    if (aberta || document.getElementById("bwAceite")) return;
    aberta = true;
    var d = document.createElement("div");
    d.id = "bwAceite";
    d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "bwAcT");
    d.innerHTML =
      '<style>#bwAceite{position:fixed;inset:0;z-index:2147483600;background:rgba(6,10,20,.86);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Inter,system-ui,sans-serif}' +
      '#bwAceite .ac{max-width:460px;width:100%;background:linear-gradient(180deg,#142544,#0B1222);border:1px solid rgba(232,181,74,.45);border-radius:18px;padding:24px 22px;color:#EAF0FA;box-shadow:0 30px 80px rgba(0,0,0,.5);max-height:92vh;overflow:auto}' +
      '#bwAceite h2{margin:0 0 6px;font:800 21px Inter,sans-serif;letter-spacing:.02em;color:#fff}' +
      '#bwAceite p{margin:0 0 14px;font:500 14px/1.5 Inter,sans-serif;color:#B8C3D6}' +
      '#bwAceite label{display:flex;gap:10px;align-items:flex-start;margin:10px 0;font:500 14.5px/1.45 Inter,sans-serif;color:#EAF0FA;cursor:pointer;text-transform:none;letter-spacing:0}' +
      '#bwAceite input{width:20px;height:20px;flex:0 0 20px;margin:1px 0 0;accent-color:#E8B54A}' +
      '#bwAceite a{color:#E8B54A}' +
      '#bwAceite .bt{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}' +
      '#bwAceite button{flex:1 1 160px;min-height:46px;border-radius:12px;font:700 14px Inter,sans-serif;letter-spacing:.04em;cursor:pointer;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#EAF0FA}' +
      '#bwAceite button.ok{background:#E8B54A;color:#1a1205;border-color:#E8B54A}' +
      '#bwAceite button:disabled{opacity:.45;cursor:not-allowed}' +
      '#bwAceite .ms{min-height:18px;margin-top:10px;font:600 13px Inter,sans-serif;color:#FF8A8A}' +
      '#bwAceite .mi{font-size:12.5px;color:#8E9BB3;margin:14px 0 0}</style>' +
      '<div class="ac"><h2 id="bwAcT">Antes de continuar</h2>' +
      '<p>A Brightway é feita para <b>adultos</b> que cuidam de um negócio ou da casa. Para usar, confirme as duas coisas abaixo.</p>' +
      '<label><input type="checkbox" id="bwAc18"> <span>Declaro que tenho <b>18 anos ou mais</b>.</span></label>' +
      '<label><input type="checkbox" id="bwAcT2"> <span>Li e aceito os <a href="termos.html" target="_blank" rel="noopener">Termos de Uso</a>, a <a href="privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a> e a <a href="politica.html" target="_blank" rel="noopener">Política de Uso</a>.</span></label>' +
      '<div class="bt"><button class="ok" id="bwAcOk" disabled>ACEITAR E CONTINUAR</button><button id="bwAcSair">SAIR DA CONTA</button></div>' +
      '<div class="ms" id="bwAcMs" aria-live="polite"></div>' +
      '<p class="mi">Se você tem menos de 18 anos, não use a plataforma: toque em SAIR DA CONTA. Para apagar a conta e os dados, escreva para brightwayhubpro@gmail.com.</p></div>';
    document.body.appendChild(d);
    var c18 = d.querySelector("#bwAc18"), cT = d.querySelector("#bwAcT2"), ok = d.querySelector("#bwAcOk"), ms = d.querySelector("#bwAcMs");
    function atual() { ok.disabled = !(c18.checked && cT.checked); }
    c18.onchange = cT.onchange = atual;
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); } }, true);
    ok.onclick = async function () {
      ok.disabled = true; ms.textContent = "";
      try { await gravar(c, "janela"); d.remove(); aberta = false; document.documentElement.classList.remove("bw-aceite-pendente"); }
      catch (e) { ms.textContent = "Não consegui registrar (sem internet?). Tente de novo."; atual(); }
    };
    d.querySelector("#bwAcSair").onclick = async function () {
      try { await c.auth.signOut(); } catch (e) { }
      location.href = "login.html";
    };
    setTimeout(function () { try { c18.focus(); } catch (e) { } }, 50);
  }

  async function verificar() {
    if (LIVRES.test(location.pathname)) return;
    if (window.__bwSemAceite && /^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return;   // só nos testes locais
    var c = cli(); if (!c || !c.auth) return;
    var s; try { s = await c.auth.getSession(); } catch (e) { return; }
    var u = s && s.data && s.data.session && s.data.session.user;
    if (!u || aceitou(u)) return;
    /* criou a conta pelo Google com as caixas marcadas → registra sem perguntar de novo */
    var pend = null; try { pend = sessionStorage.getItem("bw_aceite_pendente"); } catch (e) { }
    if (pend === VERSAO) {
      try { await gravar(c, "cadastro-google"); sessionStorage.removeItem("bw_aceite_pendente"); return; } catch (e) { }
    }
    if (document.body) janela(c); else document.addEventListener("DOMContentLoaded", function () { janela(c); });
  }

  window.BWAceite = { VERSAO: VERSAO, registro: registro, aceitou: aceitou, verificar: verificar };
  try {
    var c0 = cli();
    if (c0 && c0.auth && c0.auth.onAuthStateChange) c0.auth.onAuthStateChange(function (ev) {
      if (ev === "SIGNED_IN" || ev === "INITIAL_SESSION") setTimeout(verificar, 0);
    });
  } catch (e) { }
  setTimeout(verificar, 0);
})();
