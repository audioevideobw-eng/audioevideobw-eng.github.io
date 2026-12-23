/* MINHAS GRAVAÇÕES (23/12/2026, dono: "um sistema de projetos, com a mídia sendo salva em Minhas Gravações").
   Tudo NESTE aparelho (IndexedDB bw_gravacoes): projetos, gravações e os pedaços de cada uma. Os pedaços são guardados ENQUANTO grava: se a página
   ou o navegador fechar no meio, o que já foi gravado volta como "recuperada". Nada vai para a internet nem para a conta. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, BANCO = "bw_gravacoes", db = null, ITENS = [], PROJ = [], FILTRO = "", ABERTO = "", EDITA = "", MATAR = "", RENOMEIA = "", urls = {};
  var aviso = function (t, e) { if (window.BWAviso) (e ? BWAviso.erro : BWAviso)(t); };
  var uid = function (p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function abrir() { return db ? Promise.resolve(db) : new Promise(function (ok, er) { var r = indexedDB.open(BANCO, 1);
    r.onupgradeneeded = function () { var d = r.result; d.createObjectStore("projetos", {keyPath: "id"}); d.createObjectStore("itens", {keyPath: "id"}); d.createObjectStore("partes", {keyPath: ["id", "n"]}); };
    r.onsuccess = function () { db = r.result; db.onversionchange = function () { db.close(); db = null; }; ok(db); }; r.onerror = function () { er(r.error); }; }); }
  function op(lojas, modo, f) { return abrir().then(function (d) { return new Promise(function (ok, er) { var t = d.transaction(lojas, modo), r = f(t); t.oncomplete = function () { ok(r && "result" in r ? r.result : undefined); }; t.onerror = t.onabort = function () { er(t.error); }; }); }); }
  function faixa(id) { return IDBKeyRange.bound([id, -1], [id, Infinity]); }
  function salvar(x) { return op(["itens"], "readwrite", function (t) { return t.objectStore("itens").put(x); }); }
  function blobDe(x) { return op(["partes"], "readonly", function (t) { return t.objectStore("partes").getAll(faixa(x.id)); }).then(function (l) { var c = l.map(function (p) { return p.b; }); if (x.wav) c.unshift(cabeca(x.wav, c.reduce(function (s, b) { return s + b.size; }, 0))); return new Blob(c, {type: (x.tipo || "video/webm").split(";")[0]}); }); }
  /* cabeçalho do WAV montado na hora de abrir ou baixar (por isso uma gravação interrompida também abre) */
  function cabeca(w, n) { var f = w.bits === 32, b = w.bits / 8 * w.ch, d = new DataView(new ArrayBuffer(f ? 58 : 44)), p = 0; function s(t) { for (var i = 0; i < t.length; i++) d.setUint8(p++, t.charCodeAt(i)); } function u4(v) { d.setUint32(p, v, true); p += 4; } function u2(v) { d.setUint16(p, v, true); p += 2; }
    s("RIFF"); u4((f ? 50 : 36) + n + n % 2); s("WAVEfmt "); u4(f ? 18 : 16); u2(f ? 3 : 1); u2(w.ch); u4(w.sr); u4(w.sr * b); u2(b); u2(w.bits); if (f) { u2(0); s("fact"); u4(4); u4(n / b); } s("data"); u4(n); return d.buffer; }
  function ext(x) { return x.wav ? ".wav" : /mp4/.test(x.tipo) ? (x.soAudio ? ".m4a" : ".mp4") : (x.soAudio ? ".weba" : ".webm"); }
  function arquivo(x) { return (x.nome || "gravacao").replace(/[^\wÀ-ú .-]+/g, " ").trim() + ext(x); }
  function hh(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s % 60).padStart(2, "0"); }
  function mb(b) { return b >= 1073741824 ? (b / 1073741824).toFixed(2).replace(".", ",") + " GB" : (b / 1048576).toFixed(1).replace(".", ",") + " MB"; }
  function quando(ms) { var d = new Date(ms); return d.toLocaleDateString("pt-BR") + " " + d.toLocaleTimeString("pt-BR", {hour: "2-digit", minute: "2-digit"}); }

  /* ---------- enquanto grava ---------- */
  async function comecar(o, pj) { var x = Object.assign({id: uid("g"), nome: "Gravação " + quando(Date.now()).replace(/[/:]/g, "-"), proj: pj != null ? pj : $("gvProj").value || "", criado: Date.now(), vivo: Date.now(), estado: "gravando", bytes: 0, segundos: 0}, o), n = 0, fila = Promise.resolve(), ruim = false;
    try { await salvar(x); } catch (e) { return null; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    return {
      item: x,
      parte: function (b, seg) { var k = n++; x.bytes += b.size; x.segundos = seg; x.vivo = Date.now(); fila = fila.then(function () { return ruim ? null : op(["partes", "itens"], "readwrite", function (t) { t.objectStore("partes").put({id: x.id, n: k, b: b}); return t.objectStore("itens").put(x); }); }).catch(function () { if (!ruim) { ruim = true; aviso("Sem espaço para guardar: baixe a gravação ao terminar.", true); } }); },
      fim: async function (seg) { x.segundos = seg; x.estado = "pronto"; await fila; if (ruim) { await excluir(x.id); return false; } try { await salvar(x); } catch (e) { return false; } await carregar(); return true; },
      largar: async function () { await fila; await excluir(x.id); }
    }; }
  function nativa(nome) { return salvar({id: uid("g"), nome: nome.replace(/\.mp4$/, ""), proj: $("gvProj").value || "", criado: Date.now(), estado: "pronto", tipo: "video/mp4", nativa: true, bytes: 0, segundos: 0}).then(carregar).catch(function () {}); }
  function excluir(id) { return op(["partes", "itens"], "readwrite", function (t) { t.objectStore("partes").delete(faixa(id)); return t.objectStore("itens").delete(id); }); }

  /* ---------- lista ---------- */
  function soltar() { Object.keys(urls).forEach(function (k) { URL.revokeObjectURL(urls[k]); }); urls = {}; }
  async function carregar() {
    try { PROJ = await op(["projetos"], "readonly", function (t) { return t.objectStore("projetos").getAll(); }); ITENS = await op(["itens"], "readonly", function (t) { return t.objectStore("itens").getAll(); }); } catch (e) { $("gvEspaco").textContent = "Este navegador não deixou guardar gravações (janela anônima?). Baixe cada uma ao terminar."; desenhar(); return; }
    /* gravação que parou no meio (página fechada, aparelho sem bateria): recupera o que já estava guardado */
    for (var i = ITENS.length - 1; i >= 0; i--) { var x = ITENS[i]; if (x.estado === "gravando" && Date.now() - (x.vivo || 0) > 15000) { if (!x.bytes) { await excluir(x.id); ITENS.splice(i, 1); } else { x.estado = "pronto"; x.recuperada = true; await salvar(x); } } }
    PROJ.sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); }); ITENS.sort(function (a, b) { return b.criado - a.criado; }); desenhar();
    try { var u = await navigator.storage.estimate(); $("gvEspaco").textContent = "As gravações ficam só neste aparelho: " + mb(ITENS.reduce(function (s, y) { return s + (y.bytes || 0); }, 0)) + " guardados, " + mb(Math.max(0, u.quota - u.usage)) + " livres. Limpar os dados do navegador apaga tudo: baixe as importantes."; } catch (e) {} }
  function opcoes(sel, tudo) { return (tudo ? '<option value="">Todas as gravações</option><option value="-">Sem projeto</option>' : '<option value="">Sem projeto</option>') + PROJ.map(function (p) { return '<option value="' + p.id + '"' + (p.id === sel ? " selected" : "") + ">" + esc(p.nome) + "</option>"; }).join(""); }
  function desenhar() {
    [].forEach.call(document.querySelectorAll(".gv-projs"), function (pj) { var at = pj.value; pj.innerHTML = opcoes(at); if (!PROJ.some(function (p) { return p.id === at; })) pj.value = ""; });
    if (FILTRO && FILTRO !== "-" && !PROJ.some(function (p) { return p.id === FILTRO; })) FILTRO = ""; $("gvFiltro").innerHTML = opcoes(FILTRO, true); $("gvFiltro").value = FILTRO;
    var um = FILTRO && FILTRO !== "-"; $("gvRenProj").hidden = $("gvApProj").hidden = !um; $("gvApProj").textContent = MATAR === "p" + FILTRO ? "TOQUE DE NOVO" : "EXCLUIR PROJETO";
    var l = ITENS.filter(function (x) { return x.estado === "pronto" && (!FILTRO || (FILTRO === "-" ? !x.proj : x.proj === FILTRO)); });
    if (ABERTO && !l.some(function (x) { return x.id === ABERTO; })) ABERTO = "";
    $("gvLista").innerHTML = l.length ? l.map(function (x) { var p = PROJ.filter(function (q) { return q.id === x.proj; })[0];
      var ver = x.nativa ? '<div class="gv-mini" title="Na galeria do aparelho">📱</div>' : ABERTO === x.id && urls[x.id] ? (x.soAudio ? '<audio controls autoplay style="width:100%" src="' + urls[x.id] + '"></audio>' : '<video controls autoplay playsinline style="width:100%;border-radius:8px;background:#000" src="' + urls[x.id] + '"></video>') : '<button type="button" class="gv-mini" data-g="ver" title="Abrir"' + (x.mini ? ' style="background-image:url(' + x.mini + ')"' : "") + ">" + (x.soAudio ? "🎙" : "▶") + "</button>";
      return '<div class="gv-item" data-id="' + x.id + '">' + ver + "<b>" + esc(x.nome) + "</b><small>" + (x.nativa ? "Na galeria, em Movies/Minhas Gravações" : hh(x.segundos) + " · " + mb(x.bytes) + (x.w ? " · " + x.w + "×" + x.h : "") + (x.wav ? " · WAV " + x.wav.bits + " bits " + (x.wav.ch > 1 ? "estéreo" : "mono") : "")) + (p ? " · " + esc(p.nome) : "") + (x.recuperada ? " · recuperada" : "") + "</small>" +
        (EDITA === x.id ? '<div class="gv-edita"><input data-nome maxlength="80" aria-label="Nome da gravação" value="' + esc(x.nome) + '"><select data-proj aria-label="Projeto">' + opcoes(x.proj) + '</select><div class="gv-bts"><button type="button" class="bw-btn bw-btn--primario" data-g="ok">SALVAR</button><button type="button" class="bw-btn" data-g="nao">CANCELAR</button></div></div>'
          : '<div class="gv-bts">' + (x.nativa ? "" : '<button type="button" class="bw-btn" data-g="baixar">⬇ BAIXAR</button><button type="button" class="bw-btn" data-g="enviar">⇪ ENVIAR</button>') + '<button type="button" class="bw-btn" data-g="editar">✎ EDITAR</button><button type="button" class="bw-btn" data-g="excluir">' + (MATAR === x.id ? "TOQUE DE NOVO" : x.nativa ? "TIRAR DA LISTA" : "EXCLUIR") + "</button></div>") + "</div>"; }).join("") : '<p class="gv-nota">Nada aqui ainda. O que você gravar aparece neste lugar.</p>'; }
  function baixarBlob(b, nome) { var a = document.createElement("a"), u = URL.createObjectURL(b); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 60000); }
  $("gvLista").addEventListener("click", async function (e) { var bt = e.target.closest("[data-g]"), cx = e.target.closest(".gv-item"); if (!bt || !cx) return; var x = ITENS.filter(function (y) { return y.id === cx.dataset.id; })[0], q = bt.dataset.g; if (!x) return;
    if (q !== "excluir") MATAR = "";
    try {
      if (q === "ver") { soltar(); urls[x.id] = URL.createObjectURL(await blobDe(x)); ABERTO = x.id; desenhar(); }
      else if (q === "baixar") baixarBlob(await blobDe(x), arquivo(x));
      else if (q === "enviar") { var b = await blobDe(x), f = new File([b], arquivo(x), {type: b.type}); if (navigator.canShare && navigator.canShare({files: [f]})) { try { await navigator.share({files: [f], title: x.nome}); } catch (er) { if (!er || er.name !== "AbortError") baixarBlob(b, arquivo(x)); } } else baixarBlob(b, arquivo(x)); }
      else if (q === "editar") { EDITA = x.id; desenhar(); }
      else if (q === "nao") { EDITA = ""; desenhar(); }
      else if (q === "ok") { x.nome = cx.querySelector("[data-nome]").value.trim() || x.nome; x.proj = cx.querySelector("[data-proj]").value; EDITA = ""; await salvar(x); desenhar(); }
      else if (q === "excluir") { if (MATAR !== x.id) { MATAR = x.id; desenhar(); return; } MATAR = ""; await excluir(x.id); await carregar(); }
    } catch (er) { aviso("Não deu para abrir esta gravação.", true); } });
  $("gvFiltro").onchange = function () { FILTRO = this.value; MATAR = ""; ABERTO = ""; soltar(); desenhar(); };
  function caixa(ren) { RENOMEIA = ren ? FILTRO : ""; $("gvNomeProj").value = ren ? (PROJ.filter(function (p) { return p.id === FILTRO; })[0] || {}).nome || "" : ""; $("gvCxProj").hidden = false; $("gvNomeProj").focus(); }
  $("gvNovoProj").onclick = function () { caixa(false); }; $("gvRenProj").onclick = function () { caixa(true); }; $("gvNaoProj").onclick = function () { $("gvCxProj").hidden = true; };
  $("gvOkProj").onclick = async function () { var n = $("gvNomeProj").value.trim(); if (!n) { aviso("Escreva o nome do projeto.", true); return; } var p = PROJ.filter(function (y) { return y.id === RENOMEIA; })[0] || {id: uid("p"), criado: Date.now()}; p.nome = n;
    try { await op(["projetos"], "readwrite", function (t) { return t.objectStore("projetos").put(p); }); } catch (e) { aviso("Não deu para salvar o projeto neste aparelho.", true); return; } $("gvCxProj").hidden = true; FILTRO = p.id; await carregar(); if (!RENOMEIA) [].forEach.call(document.querySelectorAll(".gv-projs"), function (s) { s.value = p.id; }); };
  $("gvNomeProj").addEventListener("keydown", function (e) { if (e.key === "Enter") $("gvOkProj").click(); });
  $("gvApProj").onclick = async function () { if (MATAR !== "p" + FILTRO) { MATAR = "p" + FILTRO; desenhar(); return; } var id = FILTRO; MATAR = ""; /* as gravações ficam: só perdem o projeto */
    await op(["projetos", "itens"], "readwrite", function (t) { ITENS.forEach(function (x) { if (x.proj === id) { x.proj = ""; t.objectStore("itens").put(x); } }); return t.objectStore("projetos").delete(id); }); FILTRO = ""; await carregar(); aviso("Projeto excluído; as gravações dele ficaram em Sem projeto."); };
  window.__gravacoes = {comecar: comecar, nativa: nativa, carregar: carregar, itens: function () { return ITENS; }, projetos: function () { return PROJ; }, blob: blobDe};
  carregar();
})();
