/* EXPORTAR DO EDITOR DE FOTOS (26/12/2026, dono: "faça uma janela igual a do vídeo quando vai enviar para o render; ao apertar exportar a mídia vai automaticamente para a
   galeria, igual ao vídeo após o render"). Três passos, com o visual do editor de vídeo: (1) janela de opções, (2) barra com CANCELAR, (3) FOTO PRONTA, com salvar e compartilhar.
   Galeria: app Android = peça nativa BWGaleriaNativa versão 2 (Pictures/Brightway); Chrome do Android = baixa sozinho (a galeria mostra a pasta Download); iPhone = o sistema não
   deixa gravar em Fotos sem um toque, então a folha com "Salvar Imagem" já abre sozinha; computador = baixa como sempre. Nada sai do aparelho: aqui não há envio nenhum. */
(function () {
  "use strict";
  var UA = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), AND = /Android/i.test(UA), APP = /BW-Android/.test(UA);
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function mb(n) { return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB"; }
  var CSS = ".fex{position:fixed;inset:0;z-index:9500;background:rgba(4,6,10,.74);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;font-family:Inter,sans-serif}.fex *{box-sizing:border-box}" +
    ".fex-c{width:min(640px,100%);max-height:min(88vh,900px);display:flex;flex-direction:column;background:#0D1119;border:1px solid rgba(245,241,234,.16);border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.6);color:#F5F1EA;min-height:0}" +
    ".fex-t{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(245,241,234,.1);font:800 13px Inter,sans-serif;letter-spacing:.08em}.fex-corpo{overflow:auto;padding:14px;min-height:0;overscroll-behavior:contain}" +
    ".fex-b{min-height:42px;padding:0 14px;border-radius:12px;border:1px solid rgba(245,241,234,.16);background:rgba(255,255,255,.05);color:#F5F1EA;font:800 11.5px Inter,sans-serif;letter-spacing:.07em;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;touch-action:manipulation}" +
    ".fex-b.pri{background:#fff;border-color:#fff;color:#12151c}.fex-b.on{background:#7C5CFF;border-color:#7C5CFF;color:#fff}.fex-b.ic{width:42px;padding:0}.fex-b:focus-visible,.fex-card:focus-visible{outline:2px solid #5FD4FF;outline-offset:2px}" +
    ".fex-abas{display:flex;gap:6px;margin-bottom:12px}.fex-abas .fex-b{flex:1 1 auto;min-height:40px;font-size:10.5px;min-width:0;padding:0 8px}.fex-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}" +
    ".fex-card{text-align:left;padding:11px;border-radius:13px;border:1px solid rgba(245,241,234,.14);background:rgba(255,255,255,.04);color:#F5F1EA;cursor:pointer;min-width:0}.fex-card b{display:block;font:800 12px Inter,sans-serif;letter-spacing:.04em}.fex-card small{display:block;margin-top:3px;font:500 11px/1.4 Inter,sans-serif;color:rgba(245,241,234,.72)}" +
    ".fex-card.on{border-color:#7C5CFF;background:rgba(124,92,255,.18);box-shadow:0 0 0 2px rgba(124,92,255,.35) inset}.fex-card.xad{background-image:repeating-conic-gradient(rgba(255,255,255,.045) 0 25%,transparent 0 50%);background-size:16px 16px}" +
    ".fex-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:9px}.fex-grade label{display:flex;flex-direction:column;gap:4px;font:700 11px Inter,sans-serif;min-width:0}.fex-sel{min-height:42px;width:100%;border-radius:12px;border:1px solid rgba(245,241,234,.16);background:#12151c;color:#F5F1EA;font:700 16px Inter,sans-serif;padding:0 10px}.fex input[type=range]{width:100%;min-height:30px;accent-color:#7C5CFF}" +
    ".fex-px{display:flex;align-items:center;gap:8px;margin-top:10px;font:600 12.5px Inter,sans-serif;min-height:34px}.fex-px input{width:20px;height:20px;accent-color:#7C5CFF;flex:none}.fex-res{margin:12px 0;padding:10px;border-radius:12px;background:rgba(255,255,255,.04);font:500 12px/1.6 Inter,sans-serif}.fex-linha{display:flex;gap:8px;flex-wrap:wrap}.fex-linha .pri{flex:1 1 140px}.fex-tx{margin:12px 0 6px;font:800 10.5px Inter,sans-serif;letter-spacing:.1em;color:rgba(245,241,234,.7)}" +
    ".fex-oc{position:fixed;inset:0;z-index:9600;background:rgba(6,8,13,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#F5F1EA;font:700 15px/1.45 Inter,sans-serif;text-align:center;padding:24px;box-sizing:border-box}.fex-oc[hidden]{display:none}.fex-oc progress{width:min(360px,80vw);height:10px;accent-color:#7C5CFF}.fex-oc .fex-linha{justify-content:center}.fex-oc .fex-linha .pri{flex:none}" +
    ".fex-img{max-width:min(420px,84vw);max-height:46vh;border-radius:14px;background:repeating-conic-gradient(#2b2f3a 0 25%,#1b1e27 0 50%) 0 0/20px 20px;object-fit:contain}.fex-gal{color:#5fd39a}.fex-txt{max-width:min(460px,88vw);overflow-wrap:anywhere}" +
    "@media (max-width:560px){.fex{padding:0;align-items:flex-end}.fex-c{border-radius:18px 18px 0 0;max-height:90vh;max-height:90dvh}.fex-corpo{padding-bottom:calc(14px + env(safe-area-inset-bottom))}.fex-cards{grid-template-columns:1fr 1fr}}";
  function estilo() { if ($("bwFotoExpCss")) return; var s = document.createElement("style"); s.id = "bwFotoExpCss"; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- 1) OPÇÕES ---------- */
  var PRONTOS = [
    { id: "orig", nome: "★ QUALIDADE ORIGINAL", sub: "Tamanho da foto · JPG 100%", tam: "orig", fmt: "jpg", qual: 100 },
    { id: "transp", nome: "PNG FUNDO TRANSPARENTE", sub: "Tamanho da foto · sem perda", tam: "orig", fmt: "png", transp: 1 },
    { id: "png", nome: "PNG SEM PERDA", sub: "Tamanho da foto · sem perda", tam: "orig", fmt: "png" },
    { id: "alta", nome: "CLIENTE E SITE", sub: "2048 px · JPG 90%", tam: "alta", fmt: "jpg", qual: 90 },
    { id: "insta", nome: "INSTAGRAM", sub: "1080 px · JPG 95%", tam: "insta", fmt: "jpg", qual: 95 },
    { id: "whats", nome: "WHATSAPP / LEVE", sub: "1080 px · JPG 80%", tam: "insta", fmt: "jpg", qual: 80 }];
  var EXP = { aba: "prontos", pronto: "orig", quais: "uma", aparar: false }; try { Object.assign(EXP, JSON.parse(localStorage.getItem("ui_fotos_exportar") || "{}")); } catch (e) { }
  EXP.quais = "uma";   /* "todas" nunca vem ligado de outro dia */
  function fecharJ(j) { if (!j) return; document.removeEventListener("keydown", j._tecla, true); j.remove(); }
  function abrir(o) {
    estilo(); fecharJ($("fexJan")); var S = o.S; if (o.livre || !PRONTOS.some(function (p) { return p.id === EXP.pronto; })) EXP.aba = "perso"; if (o.n < 2) EXP.quais = "uma";
    var j = document.createElement("div"); j.className = "fex"; j.id = "fexJan"; j.setAttribute("role", "dialog"); j.setAttribute("aria-modal", "true"); j.setAttribute("aria-label", "Exportar a foto");
    j.innerHTML = '<div class="fex-c"><div class="fex-t"><b>EXPORTAR</b><button type="button" class="fex-b ic" data-fechar aria-label="Fechar">✕</button></div><div class="fex-corpo">' +
      '<div class="fex-abas" role="tablist"><button type="button" class="fex-b" role="tab" data-aba="prontos">PRONTOS</button><button type="button" class="fex-b" role="tab" data-aba="perso">PERSONALIZADO</button></div>' +
      '<div data-pn="prontos"><div class="fex-cards">' + PRONTOS.map(function (p) { return '<button type="button" class="fex-card' + (p.transp ? " xad" : "") + '" data-pronto="' + p.id + '"><b>' + p.nome + "</b><small>" + p.sub + "</small></button>"; }).join("") + "</div></div>" +
      '<div data-pn="perso"><div class="fex-grade"><label>Tamanho <select class="fex-sel" id="fexTam"><option value="orig">Original da foto</option><option value="max">Até 4096 px</option><option value="alta">2048 px</option><option value="insta">1080 px</option>' + (S.tam === "livre" ? '<option value="livre">Medida livre</option>' : "") + "</select></label>" +
      '<label>Arquivo <select class="fex-sel" id="fexFmt"><option value="jpg">JPG</option><option value="png">PNG</option><option value="transp">PNG com fundo transparente</option></select></label>' +
      '<label id="fexQL">Qualidade <input type="range" id="fexQ" min="50" max="100" step="1"></label></div></div>' +
      '<label class="fex-px" id="fexApL"><input type="checkbox" id="fexAp"> Cortar a parte vazia em volta</label>' +
      (o.n > 1 ? '<div class="fex-tx">QUAIS FOTOS</div><div class="fex-linha">' + [["uma", "ESTA"], ["zip", "TODAS (" + o.n + ")"], ["pacote", "PACOTE REDES"]].map(function (q) { return '<button type="button" class="fex-b" data-quais="' + q[0] + '">' + q[1] + "</button>"; }).join("") + "</div>" : "") +
      '<div class="fex-res" id="fexRes"></div><div class="fex-linha"><button type="button" class="fex-b pri" id="fexIr">⬇ EXPORTAR</button><button type="button" class="fex-b ic" id="fexMais" title="Nome, carrossel e medida livre" aria-label="Mais opções: nome, carrossel e medida livre">⚙</button><button type="button" class="fex-b" data-fechar>CANCELAR</button></div></div></div>';
    document.body.appendChild(j);
    function transp() { return EXP.aba === "prontos" ? EXP.pronto === "transp" : !!EXP.ptransp; }
    function att() {
      var p = EXP.aba === "prontos" ? PRONTOS.filter(function (x) { return x.id === EXP.pronto; })[0] : null, t = transp(); if (t && EXP.quais === "pacote") EXP.quais = "uma";
      if (p) { S.tam = p.tam; S.fmt = p.fmt; if (p.qual) S.qual = p.qual; } else if (t) S.fmt = "png";
      try { localStorage.setItem("ui_fotos_exportar", JSON.stringify(EXP)); } catch (e) { }
      o.mudou();
      j.querySelectorAll("[data-aba]").forEach(function (b) { var v = b.dataset.aba === EXP.aba; b.classList.toggle("on", v); b.setAttribute("aria-selected", v); });
      j.querySelectorAll("[data-pn]").forEach(function (b) { b.hidden = b.dataset.pn !== EXP.aba; });
      j.querySelectorAll("[data-pronto]").forEach(function (b) { var v = b.dataset.pronto === EXP.pronto; b.classList.toggle("on", v); b.setAttribute("aria-pressed", v); });
      j.querySelectorAll("[data-quais]").forEach(function (b) { var v = b.dataset.quais === EXP.quais; b.classList.toggle("on", v); b.setAttribute("aria-pressed", v); if (b.dataset.quais === "pacote") b.hidden = t; });
      $("fexTam").value = S.tam; $("fexFmt").value = t ? "transp" : S.fmt; $("fexQ").value = S.qual; $("fexQL").style.display = S.fmt === "png" ? "none" : ""; $("fexApL").style.display = t ? "" : "none"; $("fexAp").checked = !!EXP.aparar;
      var z = o.tamanho(), n = EXP.quais === "zip" ? o.n : EXP.quais === "pacote" ? o.n * 3 : 1, png = S.fmt === "png" || o.transp;
      $("fexRes").innerHTML = "<b>Sai:</b> " + (n > 1 ? n + " fotos · " : z.W + " × " + z.H + " px · ") + (png ? "PNG" + (t ? " com fundo transparente" : "") : "JPG " + S.qual + "%") + (o.partes > 1 ? " · " + o.partes + " partes" : "") +
        (z.teto ? "<br>⚠ É o maior tamanho que este aparelho consegue gerar." : "") + (t && !o.recorte(EXP.quais === "zip") ? "<br>O fundo é tirado aqui no aparelho antes de exportar (na 1ª vez baixa 25 MB)." : "") +
        "<br><b>Vai para:</b> " + (IOS ? "Fotos (toque em Salvar Imagem)" : AND ? (APP && !nativa() ? "a tela de salvar" : "Galeria") : "Downloads");
    }
    j._tecla = function (e) { if (e.key === "Escape") { e.stopImmediatePropagation(); fecharJ(j); } }; document.addEventListener("keydown", j._tecla, true);
    j.addEventListener("click", function (e) { var a = e.target.closest("[data-aba]"), p = e.target.closest("[data-pronto]"), q = e.target.closest("[data-quais]");
      if (e.target === j || e.target.closest("[data-fechar]")) return fecharJ(j);
      if (a) EXP.aba = a.dataset.aba; if (p) EXP.pronto = p.dataset.pronto; if (q) EXP.quais = q.dataset.quais; if (a || p || q) att(); });
    j.addEventListener("change", function (e) { if (e.target.id === "fexAp") EXP.aparar = e.target.checked; else { S.tam = $("fexTam").value; EXP.ptransp = $("fexFmt").value === "transp"; S.fmt = EXP.ptransp ? "png" : $("fexFmt").value; S.qual = +$("fexQ").value; } att(); });
    j.addEventListener("input", function (e) { if (e.target.id === "fexQ") { S.qual = +e.target.value; att(); } });
    $("fexMais").onclick = function () { fecharJ(j); o.mais(); };
    $("fexIr").onclick = function () { var t = transp(); fecharJ(j); o.exportar(EXP.quais, t ? { aparar: !!EXP.aparar } : null); };
    att(); try { $("fexIr").focus({ preventScroll: true }); } catch (e) { }
  }

  /* ---------- 2) BARRA ---------- */
  function oc() { var d = $("fexOc"); if (!d) { estilo(); d = document.createElement("div"); d.className = "fex-oc"; d.id = "fexOc"; d.hidden = true; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Exportação da foto"); document.body.appendChild(d); } return d; }
  var URLS = [];
  function limpar() { URLS.forEach(function (u) { URL.revokeObjectURL(u); }); URLS = []; }
  function fechar() { var d = oc(); d.hidden = true; d.innerHTML = ""; limpar(); }
  function comecar(cancelar) { var d = oc(); limpar(); d.innerHTML = '<span id="fexTxt" role="status">Gerando a foto…</span><progress id="fexProg" max="1" value="0.02"></progress><button type="button" class="fex-b" id="fexCanc">CANCELAR</button>'; d.hidden = false; $("fexCanc").onclick = function () { $("fexTxt").textContent = "Cancelando…"; cancelar(); }; }
  function progresso(t, v) { if ($("fexProg")) { $("fexTxt").textContent = t; $("fexProg").value = v; } }
  function erro(t) { var d = oc(); d.innerHTML = '<span class="fex-txt" role="alert">' + esc(t) + '</span><button type="button" class="fex-b" id="fexFechar">FECHAR</button>'; d.hidden = false; $("fexFechar").onclick = fechar; }

  /* ---------- 3) GALERIA E FOTO PRONTA ---------- */
  function nativa() { var N = window.BWGaleriaNativa; try { return N && N.novo && N.versao() >= 2 ? N : null; } catch (e) { return null; } }   /* a versão 1 só sabe gravar vídeo e áudio */
  async function naGaleria(N, a) {
    var id = N.novo(), PED = 3 * 1048576; if (!id) return "";
    for (var pos = 0; pos < a.blob.size; pos += PED) { var u8 = new Uint8Array(await a.blob.slice(pos, pos + PED).arrayBuffer()), s = ""; for (var i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
      if (!N.pedaco(id, btoa(s))) return ""; await new Promise(function (r) { setTimeout(r, 0); }); }
    var r = String(N.salvar(id, a.nome, a.blob.type) || ""); return r.indexOf("ok:") === 0 ? r.slice(3) : "";
  }
  /* devolve o que mostrar na tela; "" = não foi sozinho */
  async function guardar(arqs, baixar) {
    var N = nativa(), n = arqs.length;
    if (N) { var ok = 0, onde = ""; for (var i = 0; i < n; i++) { var r = await naGaleria(N, arqs[i]); if (r) { ok++; onde = r; } } return ok === n ? "✓ " + (n > 1 ? n + " fotos salvas" : "Salva") + " na galeria (" + onde + ")" : ok ? "⚠ " + ok + " de " + n + " foram para a galeria" : ""; }
    if (AND && !APP) { for (var k = 0; k < n; k++) { baixar(arqs[k].blob, arqs[k].nome); if (k < n - 1) await new Promise(function (r2) { setTimeout(r2, 450); }); } return "✓ " + (n > 1 ? n + " fotos baixadas" : "Baixada") + " (pasta Download, aparece na galeria)"; }
    return "";
  }
  function arquivos(arqs) { return arqs.map(function (a) { return new File([a.blob], a.nome, { type: a.blob.type }); }); }
  /* "ok" abriu a folha · "nao" o navegador não deixou (sem toque recente ou sem suporte) */
  async function folha(arqs, titulo) { var f = arquivos(arqs); if (!navigator.canShare || !navigator.canShare({ files: f })) return "nao"; try { await navigator.share({ files: f }); return "ok"; } catch (e) { return e && e.name === "AbortError" ? "ok" : "nao"; } }
  function pronto(arqs, o) {
    limpar(); var d = oc(), n = arqs.length, soma = arqs.reduce(function (s, a) { return s + a.blob.size; }, 0), u = URL.createObjectURL(arqs[0].blob); URLS.push(u);
    d.innerHTML = '<span class="fex-txt" id="fexTxt" role="status">' + (n > 1 ? n + " fotos prontas" : "Foto pronta") + " · " + mb(soma) + (n > 1 ? "" : " · " + esc(arqs[0].nome)) + '</span><img class="fex-img" id="fexImg" alt="Foto exportada" src="' + u + '"><span class="fex-txt fex-gal" id="fexGal"></span>' +
      (o.previa ? '<span class="fex-txt">⚠ A foto original não abriu de novo: saiu na qualidade da prévia.</span>' : "") +
      '<div class="fex-linha"><button type="button" class="fex-b pri" id="fexSalvar">⬇ ' + (n > 1 ? "SALVAR FOTOS" : "SALVAR FOTO") + '</button><button type="button" class="fex-b" id="fexComp">COMPARTILHAR</button><button type="button" class="fex-b" id="fexFechar">FECHAR</button></div>';
    d.hidden = false; var diz = function (t) { var g = $("fexGal"); if (g && d.dataset.vez === vez) g.textContent = t; }, vez = d.dataset.vez = String(Date.now()) + Math.random();
    $("fexFechar").onclick = fechar;
    $("fexComp").onclick = async function () { if (await folha(arqs, o.titulo) === "nao") diz("Este navegador não compartilha arquivos. Use SALVAR."); };
    $("fexSalvar").onclick = async function () {
      if (IOS || (APP && !nativa())) { if (await folha(arqs, o.titulo) === "ok") return; }
      if (nativa() || AND) { var r = await guardar(arqs, o.baixar); if (r) return diz(r); }
      if (n === 1) o.baixar(arqs[0].blob, arqs[0].nome); else o.baixar(await o.zip(), "fotos-brightway.zip"); diz("✓ Baixado"); };
    if (IOS) { diz("Toque em SALVAR e escolha Salvar Imagem"); folha(arqs, o.titulo); }
    else if (AND) guardar(arqs, o.baixar).then(function (r) { diz(r || "Toque em SALVAR para guardar no aparelho"); });
    else diz("✓ Baixado na pasta Downloads");
    window.__fotosPronta = { n: n, bytes: soma, nomes: arqs.map(function (a) { return a.nome; }), blobs: arqs.map(function (a) { return a.blob; }) };
  }
  window.BWFotoExp = { abrir: abrir, comecar: comecar, progresso: progresso, pronto: pronto, erro: erro, fechar: fechar, celular: function () { return IOS || AND; } };
})();
