/* PDF — COMPRIMIR, PDF PESQUISÁVEL e TARJA CONFERIDA (08/12/2026, Claude; ideias do estudo ArtCraft/PdfCraft, feitas do nosso jeito).
   Tudo no aparelho: pdf.js (mostrar/ler), pdf-lib (montar) e Tesseract.js (ler página escaneada). Nada é enviado nem gravado na conta.
   - COMPRIMIR: cada página vira imagem JPEG no tamanho escolhido; o texto que o PDF tinha volta como camada invisível (continua pesquisável).
   - PESQUISÁVEL: página sem texto (escaneada) é lida no aparelho e ganha a camada invisível por cima da página ORIGINAL (a imagem não muda).
   - TARJA: a página tarjada é refeita como IMAGEM com a tarja queimada (o texto de baixo deixa de existir) e o resultado é CONFERIDO relendo o arquivo. */
(function () {
  "use strict";
  var F = window.__pdfFerr; if (!F) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"}[c]; }); };
  var TESS = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
  function semExt(n) { return String(n || "documento").replace(/\.[^.]+$/, ""); }
  function mb(b) { return b >= 1048576 ? String((b / 1048576).toFixed(1)).replace(".", ",") + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
  function script(src, pronto) { return new Promise(function (ok, erro) { if (pronto()) return ok(); var s = document.createElement("script"); s.src = src; s.crossOrigin = "anonymous"; s.onload = function () { ok(); }; s.onerror = function () { s.remove(); erro(new Error("sem internet para carregar o leitor")); }; document.head.appendChild(s); }); }
  function jpeg(cv, q) { return new Promise(function (ok) { cv.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }); }, "image/jpeg", q); }); }
  if (!$("pdfMaisCss")) { var st = document.createElement("style"); st.id = "pdfMaisCss"; st.textContent =
    ".pm-arq{position:relative;display:block;overflow:hidden}.pm-arq input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}" +
    ".pm-res{margin:10px 0;padding:10px 12px;border-radius:10px;border:1px solid var(--m-linha,rgba(255,255,255,.14));background:var(--m-cartao,rgba(255,255,255,.04));color:var(--m-texto,#E6ECF7);font-size:13px;line-height:1.5}.pm-res b{color:var(--up,#2FD08A)}.pm-res.ruim b{color:var(--dn,#FF6B6B)}" +
    ".pm-barra{height:6px;border-radius:99px;background:var(--m-linha,rgba(255,255,255,.14));overflow:hidden;margin:8px 0}.pm-barra i{display:block;height:100%;width:0;background:var(--m-dest,#E8B54A);transition:width .2s}" +
    ".pm-pgs{display:flex;flex-direction:column;gap:14px;margin:12px 0}.pm-pg{position:relative;align-self:center;max-width:100%;border:1px solid var(--m-linha,rgba(255,255,255,.14));border-radius:8px;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}" +
    ".pm-pg canvas{display:block;max-width:100%;height:auto}.pm-pg .pm-n{position:absolute;left:6px;top:6px;padding:2px 8px;border-radius:99px;background:rgba(0,0,0,.6);color:#fff;font:700 11px Inter,sans-serif;pointer-events:none}" +
    ".pm-pg.desenha{touch-action:none;cursor:crosshair}.pm-tj{position:absolute;background:rgba(0,0,0,.82);outline:1px solid #FF6B6B;cursor:pointer}.pm-tj.nova{background:rgba(255,90,90,.35)}.pm-cmp.mudou,.pm-cmp.soA,.pm-cmp.soB{border-color:var(--dn,#FF6B6B)}.pm-dif{padding:8px 10px;font-size:12.5px;line-height:1.45;color:var(--m-texto,#E6ECF7);background:var(--m-cartao,rgba(255,255,255,.04));max-width:720px;overflow-wrap:anywhere}.pm-dif p{margin:2px 0}.pm-dif .s{color:var(--dn,#FF6B6B)}.pm-dif .e{color:var(--up,#2FD08A)}.pm-tj:after{content:'✕';position:absolute;right:1px;top:-1px;color:#fff;font:700 10px Inter,sans-serif}";
    document.head.appendChild(st); }
  function arqHtml(id, txt) { return '<label class="tf-soltar pm-arq"><b>' + txt + '</b><input type="file" id="' + id + '" accept="application/pdf,.pdf"></label>'; }
  function barra(id, p, t) { var b = $(id); if (!b) return; b.hidden = p == null; if (p != null) b.firstChild.style.width = Math.round(p) + "%"; if (t != null && $(id + "T")) $(id + "T").textContent = t; }
  async function abrirJ(f) { var J = await F.pdfjs(); var dados = new Uint8Array(await f.arrayBuffer()); try { return {J: J, doc: await J.getDocument({data: dados.slice(), isEvalSupported: false}).promise, dados: dados}; } catch (e) { throw new Error(/password/i.test(String(e && e.name) + (e && e.message)) ? "este PDF tem senha — tire a senha antes" : "não consegui abrir " + f.name); } }
  /* texto da página com a caixa de cada pedaço, em pontos da página já "em pé" (y para baixo) */
  async function textoPg(J, pg) { var v1 = pg.getViewport({scale: 1}), tc = await pg.getTextContent(), out = [];
    tc.items.forEach(function (it) { if (!it.str || !it.str.trim()) return; var tx = J.Util.transform(v1.transform, it.transform), h = Math.hypot(tx[2], tx[3]) || it.height || 8;
      out.push({s: it.str, x: tx[4], y: tx[5], h: h, w: it.width || h * it.str.length * 0.5, rot: Math.abs(tx[1]) > 0.01}); });
    return {itens: out, W: v1.width, H: v1.height}; }
  function latin(s) { return String(s).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...").replace(/[^\x20-\x7E\xA0-\xFF]/g, ""); }
  /* camada invisível: escreve cada pedaço no lugar, com opacidade 0 (dá para procurar, selecionar e copiar; não aparece nem imprime) */
  function camada(page, fonte, itens, H, conv) { var n = 0; itens.forEach(function (it) { var s = latin(it.s); if (!s.trim()) return; var size = Math.max(2, Math.min(200, it.h));
      try { var w = fonte.widthOfTextAtSize(s, size); if (w > 0 && it.w > 0) { var k = it.w / w; if (k > 0.4 && k < 2.5) size = size * k; }
        var p = conv ? conv(it.x, it.y) : {x: it.x, y: H - it.y, r: 0}; var op = {x: p.x, y: p.y, size: size, font: fonte, opacity: 0}; if (p.r) op.rotate = window.PDFLib.degrees(p.r); page.drawText(s, op); n += s.length; } catch (e) { } });
    return n; }
  async function desenhar(pg, larguraPx, maxPx) { var v1 = pg.getViewport({scale: 1}), k = larguraPx / v1.width; if (maxPx && v1.width * k * v1.height * k > maxPx) k = Math.sqrt(maxPx / (v1.width * v1.height));
    var vp = pg.getViewport({scale: k}), cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(vp.width)); cv.height = Math.max(1, Math.round(vp.height));
    var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); await pg.render({canvasContext: cx, viewport: vp}).promise; return cv; }
  function limpaMeta(d) { try { d.setTitle(""); d.setAuthor(""); d.setSubject(""); d.setKeywords([]); d.setProducer("Brightway"); d.setCreator("Brightway"); } catch (e) { } }

  /* ============ COMPRIMIR ============ */
  var NIV = {leve: {dpi: 96, q: 0.58, n: "MENOR ARQUIVO", d: "para mandar por WhatsApp e e-mail"}, medio: {dpi: 135, q: 0.72, n: "EQUILIBRADO", d: "bom na tela e na impressão comum"}, alta: {dpi: 185, q: 0.84, n: "MAIS NÍTIDO", d: "para imprimir e dar zoom"}};
  async function comprimir(f, op, prog) { var a = await abrirJ(f), P = await F.lib(), out = await P.PDFDocument.create(), fonte = op.texto ? await out.embedFont(P.StandardFonts.Helvetica) : null, letras = 0, nv = NIV[op.nivel] || NIV.medio;
    for (var i = 1; i <= a.doc.numPages; i++) { if (prog) prog(i - 1, a.doc.numPages); var pg = await a.doc.getPage(i), v1 = pg.getViewport({scale: 1});
      var cv = await desenhar(pg, v1.width * nv.dpi / 72, 16e6);
      if (op.cinza) { var cx = cv.getContext("2d"), im = cx.getImageData(0, 0, cv.width, cv.height), d = im.data; for (var q = 0; q < d.length; q += 4) { var g = (d[q] * 0.299 + d[q + 1] * 0.587 + d[q + 2] * 0.114) | 0; d[q] = d[q + 1] = d[q + 2] = g; } cx.putImageData(im, 0, 0); }
      var img = await out.embedJpg(await jpeg(cv, nv.q)), page = out.addPage([v1.width, v1.height]); page.drawImage(img, {x: 0, y: 0, width: v1.width, height: v1.height}); cv.width = cv.height = 1;
      if (fonte) { var t = await textoPg(a.J, pg); letras += camada(page, fonte, t.itens, v1.height); } }
    limpaMeta(out); var bytes = await out.save({useObjectStreams: true}); if (prog) prog(a.doc.numPages, a.doc.numPages);
    return {bytes: bytes, antes: f.size, depois: bytes.length, paginas: a.doc.numPages, letras: letras}; }
  function montarComprimir(sec) { var arq = null, res = null;
    sec.innerHTML = arqHtml("zArq", "Escolha o PDF para deixar mais leve") + '<p class="tf-nota" id="zInfo"></p>'
      + '<div class="pf-linha" id="zNiv">' + Object.keys(NIV).map(function (k) { return '<button type="button" class="pf-chip' + (k === "medio" ? " on" : "") + '" data-z="' + k + '" title="' + NIV[k].d + '">' + NIV[k].n + "</button>"; }).join("") + '</div><p class="tf-nota" id="zDesc">' + NIV.medio.d + '</p>'
      + '<label class="tf-check"><input type="checkbox" id="zTexto" checked> manter o texto pesquisável (dá para procurar e copiar)</label><br><label class="tf-check"><input type="checkbox" id="zCinza"> tons de cinza (fica ainda menor)</label>'
      + '<div class="pm-barra" id="zBar" hidden><i></i></div><div id="zRes"></div>'
      + '<div class="tf-acoes"><button class="bw-btn bw-btn--primario" id="zGo" type="button">COMPRIMIR</button><button class="bw-btn bw-btn--vidro" id="zBaixar" type="button" hidden>⬇ BAIXAR O PDF LEVE</button></div>'
      + '<p class="tf-nota">As páginas viram imagem no tamanho escolhido. <b>Assinatura digital com certificado, campos de formulário e links não passam</b> para o arquivo leve — guarde o original.</p>';
    var nivel = "medio";
    $("zArq").onchange = function () { arq = this.files[0] || null; this.value = ""; res = null; $("zRes").innerHTML = ""; $("zBaixar").hidden = true; $("zInfo").textContent = arq ? arq.name + " · " + mb(arq.size) : ""; };
    $("zNiv").onclick = function (e) { var b = e.target.closest("[data-z]"); if (!b) return; nivel = b.dataset.z; [].forEach.call(this.children, function (x) { x.classList.toggle("on", x === b); }); $("zDesc").textContent = NIV[nivel].d; };
    $("zGo").onclick = async function () { if (!arq) return F.aviso("Escolha um PDF primeiro"); var bt = this; bt.disabled = true; $("zBaixar").hidden = true; $("zRes").innerHTML = ""; barra("zBar", 2);
      try { res = await comprimir(arq, {nivel: nivel, texto: $("zTexto").checked, cinza: $("zCinza").checked}, function (i, n) { barra("zBar", 4 + i / n * 94); });
        var pct = Math.round((1 - res.depois / res.antes) * 100), vale = res.depois < res.antes * 0.95;
        $("zRes").innerHTML = '<div class="pm-res' + (vale ? "" : " ruim") + '">' + (vale ? "De " + mb(res.antes) + " para <b>" + mb(res.depois) + "</b> (" + pct + "% menor) · " + res.paginas + (res.paginas > 1 ? " páginas" : " página") + (res.letras ? " · texto pesquisável mantido" : "")
          : "<b>Este PDF já está enxuto</b>: o arquivo leve ficaria com " + mb(res.depois) + " (o original tem " + mb(res.antes) + "). Fique com o original" + (nivel !== "leve" ? " ou tente MENOR ARQUIVO." : ".")) + "</div>";
        $("zBaixar").hidden = !vale; F.aviso(vale ? "✓ PDF " + pct + "% menor" : "Este PDF já está enxuto", vale);
      } catch (e) { F.aviso("Erro: " + e.message); } barra("zBar", null); bt.disabled = false; };
    $("zBaixar").onclick = function () { if (res) F.baixar(res.bytes, semExt(arq.name) + "-leve.pdf"); }; }

  /* ============ PDF PESQUISÁVEL (ler página escaneada) ============ */
  async function leitor() { await script(TESS, function () { return !!window.Tesseract; }); return window.Tesseract; }
  async function pesquisavel(f, prog) { var a = await abrirJ(f), P = await F.lib(), doc = await P.PDFDocument.load(a.dados), fonte = await doc.embedFont(P.StandardFonts.Helvetica), pgs = doc.getPages(), lidas = 0, jaTinha = 0, vazias = 0, texto = [], T = null, w = null;
    try { for (var i = 1; i <= a.doc.numPages; i++) { if (prog) prog(i - 1, a.doc.numPages, 0); var pg = await a.doc.getPage(i), t = await textoPg(a.J, pg), tem = t.itens.reduce(function (s, x) { return s + x.s.trim().length; }, 0);
        if (tem > 20) { jaTinha++; texto.push(t.itens.map(function (x) { return x.s; }).join(" ")); continue; }
        if (!T) { T = await leitor(); w = T.createWorker ? await T.createWorker("por") : null; }
        var v1 = pg.getViewport({scale: 1}), cv = await desenhar(pg, Math.min(2400, v1.width * 200 / 72), 9e6), k = v1.width / cv.width;
        var r = w ? await w.recognize(cv) : await T.recognize(cv, "por"), palavras = ((r && r.data && r.data.words) || []).filter(function (x) { return x.text && x.text.trim() && (x.confidence == null || x.confidence > 35); });
        cv.width = cv.height = 1; if (!palavras.length) { vazias++; texto.push(""); continue; }
        var itens = palavras.map(function (x) { var b = x.bbox; return {s: x.text, x: b.x0 * k, y: b.y1 * k - (b.y1 - b.y0) * k * 0.18, h: (b.y1 - b.y0) * k * 0.82, w: (b.x1 - b.x0) * k}; });
        var page = pgs[i - 1], rot = (pg.rotate || 0) % 360, vp1 = v1;
        camada(page, fonte, itens, v1.height, function (x, y) { var p = vp1.convertToPdfPoint(x, y); return {x: p[0], y: p[1], r: rot}; });
        lidas++; texto.push((r.data.text || palavras.map(function (x) { return x.text; }).join(" ")).trim()); }
    } finally { try { if (w) await w.terminate(); } catch (e) { } }
    var bytes = lidas ? await doc.save() : null; if (prog) prog(a.doc.numPages, a.doc.numPages, 0);
    return {bytes: bytes, lidas: lidas, jaTinha: jaTinha, vazias: vazias, paginas: a.doc.numPages, texto: texto}; }
  function montarPesquisavel(sec) { var arq = null, res = null;
    sec.innerHTML = arqHtml("oArq", "Escolha o PDF escaneado (foto de documento, contrato digitalizado…)") + '<p class="tf-nota" id="oInfo"></p>'
      + '<div class="pm-barra" id="oBar" hidden><i></i></div><p class="tf-nota" id="oBarT"></p><div id="oRes"></div>'
      + '<div class="tf-acoes"><button class="bw-btn bw-btn--primario" id="oGo" type="button">LER E DEIXAR PESQUISÁVEL</button><button class="bw-btn bw-btn--vidro" id="oBaixar" type="button" hidden>⬇ BAIXAR O PDF</button><button class="bw-btn bw-btn--vidro" id="oCopiar" type="button" hidden>⧉ COPIAR O TEXTO</button></div>'
      + '<p class="tf-nota">A leitura é feita <b>neste aparelho</b> (na primeira vez ele baixa o leitor de português, ~10 MB). A página continua igual — só ganha o texto por baixo, para você procurar com Ctrl+F e copiar. Letra de mão e foto tremida podem sair com erro: confira o que copiar.</p>';
    $("oArq").onchange = function () { arq = this.files[0] || null; this.value = ""; res = null; $("oRes").innerHTML = ""; $("oBaixar").hidden = $("oCopiar").hidden = true; $("oInfo").textContent = arq ? arq.name + " · " + mb(arq.size) : ""; };
    $("oGo").onclick = async function () { if (!arq) return F.aviso("Escolha um PDF primeiro"); var bt = this; bt.disabled = true; $("oBaixar").hidden = $("oCopiar").hidden = true; $("oRes").innerHTML = ""; barra("oBar", 2, "Abrindo…");
      try { res = await pesquisavel(arq, function (i, n) { barra("oBar", 3 + i / n * 95, i < n ? "Lendo a página " + (i + 1) + " de " + n + "…" : ""); });
        var partes = []; if (res.lidas) partes.push("<b>" + res.lidas + (res.lidas > 1 ? " páginas lidas" : " página lida") + "</b>"); if (res.jaTinha) partes.push(res.jaTinha + (res.jaTinha > 1 ? " já tinham texto" : " já tinha texto")); if (res.vazias) partes.push(res.vazias + " sem nada escrito");
        $("oRes").innerHTML = '<div class="pm-res">' + (res.lidas ? partes.join(" · ") + ". Agora dá para procurar e copiar." : "Este PDF <b>já é pesquisável</b> (" + partes.join(" · ") + ") — não precisa de leitura.") + "</div>";
        $("oBaixar").hidden = !res.lidas; $("oCopiar").hidden = !res.texto.join("").trim(); F.aviso(res.lidas ? "✓ PDF pesquisável pronto" : "Este PDF já é pesquisável", true);
      } catch (e) { F.aviso("Erro: " + e.message); } barra("oBar", null, ""); bt.disabled = false; };
    $("oBaixar").onclick = function () { if (res && res.bytes) F.baixar(res.bytes, semExt(arq.name) + "-pesquisavel.pdf"); };
    $("oCopiar").onclick = async function () { if (!res) return; var t = res.texto.map(function (x, i) { return "— Página " + (i + 1) + " —\n" + x; }).join("\n\n");
      try { await navigator.clipboard.writeText(t); F.aviso("✓ Texto copiado", true); } catch (e) { F.baixar(new TextEncoder().encode(t), semExt(arq.name) + ".txt", "text/plain"); } }; }

  /* ============ TARJA CONFERIDA ============ */
  var PADROES = {cpf: {n: "CPF", re: /\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g}, cnpj: {n: "CNPJ", re: /\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/g}, email: {n: "E-MAIL", re: /[\w.+-]+@[\w-]+(\.[\w-]+)+/g}, fone: {n: "TELEFONE", re: /(\(?\d{2}\)?\s?)?9?\d{4}[-\s]?\d{4}/g}, valor: {n: "VALORES R$", re: /R\$\s?[\d.]+(,\d{2})?/g}};
  /* acha as caixas (em fração da página) de cada ocorrência — pelo pedaço de texto do PDF, com o trecho estimado pela posição das letras */
  function acharEm(t, re) { var out = []; t.itens.forEach(function (it) { if (it.rot) { if (re.test(it.s)) out.push({x: 0, y: 0, w: 0, h: 0, s: it.s, rot: 1}); re.lastIndex = 0; return; } var m; re.lastIndex = 0;
      while ((m = re.exec(it.s))) { if (!m[0]) { re.lastIndex++; continue; } var n = it.s.length, a = m.index / n, b = (m.index + m[0].length) / n, fol = it.h * 0.18;
        out.push({x: (it.x + it.w * a - fol) / t.W, y: (it.y - it.h * 1.02) / t.H, w: (it.w * (b - a) + fol * 2) / t.W, h: it.h * 1.3 / t.H, s: m[0]}); } });
    return out; }
  async function tarjar(f, tarjas, prog) { var a = await abrirJ(f), P = await F.lib(), src = await P.PDFDocument.load(a.dados), out = await P.PDFDocument.create(), n = a.doc.numPages, feitas = [];
    for (var i = 1; i <= n; i++) { if (prog) prog(i - 1, n); var tj = (tarjas[i] || []).filter(function (r) { return r.w > 0.002 && r.h > 0.002; });
      if (!tj.length) { var cp = await out.copyPages(src, [i - 1]); out.addPage(cp[0]); continue; }
      var pg = await a.doc.getPage(i), v1 = pg.getViewport({scale: 1}), cv = await desenhar(pg, v1.width * 170 / 72, 16e6), cx = cv.getContext("2d"); cx.fillStyle = "#000";
      tj.forEach(function (r) { cx.fillRect(Math.floor(r.x * cv.width) - 1, Math.floor(r.y * cv.height) - 1, Math.ceil(r.w * cv.width) + 2, Math.ceil(r.h * cv.height) + 2); });
      var img = await out.embedJpg(await jpeg(cv, 0.86)), page = out.addPage([v1.width, v1.height]); page.drawImage(img, {x: 0, y: 0, width: v1.width, height: v1.height}); cv.width = cv.height = 1; feitas.push(i); }
    limpaMeta(out); var bytes = await out.save(); if (prog) prog(n, n);
    return {bytes: bytes, paginas: feitas, total: feitas.reduce(function (s, p) { return s + tarjas[p].length; }, 0)}; }
  /* CONFERÊNCIA: relê o arquivo pronto. Página tarjada não pode ter NENHUMA letra; e os trechos tarjados por busca não podem aparecer em página nenhuma. */
  async function conferir(bytes, paginas, termos) { var J = await F.pdfjs(), doc = await J.getDocument({data: bytes.slice(), isEvalSupported: false}).promise, sobrou = [], aparece = [];
    for (var i = 1; i <= doc.numPages; i++) { var pg = await doc.getPage(i), t = await textoPg(J, pg), s = t.itens.map(function (x) { return x.s; }).join(" ");
      if (paginas.indexOf(i) >= 0 && s.trim().length) sobrou.push(i);
      (termos || []).forEach(function (q) { if (q && s.indexOf(q) >= 0 && aparece.indexOf(i) < 0) aparece.push(i); }); }
    return {ok: !sobrou.length && !aparece.length, sobrou: sobrou, aparece: aparece}; }
  function montarTarja(sec) { var arq = null, A = null, T = {}, termos = [], res = null, MAXV = 30, desenhando = false;
    sec.innerHTML = arqHtml("tArq", "Escolha o PDF para cobrir dados (CPF, endereço, valores…)") + '<p class="tf-nota" id="tInfo"></p><div id="tFerr" hidden>'
      + '<div class="pf-linha"><button type="button" class="pf-chip" id="tDes">✎ DESENHAR TARJA</button>' + Object.keys(PADROES).map(function (k) { return '<button type="button" class="pf-chip" data-tp="' + k + '">TARJAR ' + PADROES[k].n + "</button>"; }).join("") + '</div>'
      + '<div class="pf-linha"><input id="tBusca" placeholder="Tarjar toda vez que aparece… (nome, número)" style="flex:1;min-width:0;font-size:16px"><button type="button" class="pf-acao" id="tBuscaIr">TARJAR</button><button type="button" class="pf-acao" id="tLimpar">✕ TIRAR TODAS</button></div>'
      + '<p class="tf-nota" id="tCont">Nenhuma tarja ainda. Toque em ✎ DESENHAR TARJA e arraste em cima do que quer cobrir, ou use os botões.</p></div>'
      + '<div class="pm-pgs" id="tPgs"></div><div class="pm-barra" id="tBar" hidden><i></i></div><div id="tRes"></div>'
      + '<div class="tf-acoes"><button class="bw-btn bw-btn--primario" id="tGo" type="button" hidden>APLICAR AS TARJAS E CONFERIR</button><button class="bw-btn bw-btn--vidro" id="tBaixar" type="button" hidden>⬇ BAIXAR O PDF TARJADO</button></div>'
      + '<p class="tf-nota">Tarja de verdade: a página tarjada é refeita como <b>imagem</b>, então o que estava embaixo <b>deixa de existir</b> no arquivo (não é um retângulo por cima). Depois o app relê o resultado para conferir. Guarde o original em lugar seguro.</p>';
    function conta() { var n = 0, p = 0; Object.keys(T).forEach(function (k) { if (T[k].length) { n += T[k].length; p++; } }); $("tCont").innerHTML = n ? "<b>" + n + (n > 1 ? " tarjas" : " tarja") + "</b> em " + p + (p > 1 ? " páginas" : " página") + ". Toque numa tarja para tirar." : "Nenhuma tarja ainda. Toque em ✎ DESENHAR TARJA e arraste em cima do que quer cobrir, ou use os botões."; $("tGo").hidden = !n; $("tBaixar").hidden = true; $("tRes").innerHTML = ""; res = null; return n; }
    function pinta(i) { var c = $("tPgs").querySelector('[data-pg="' + i + '"]'); if (!c) return; [].forEach.call(c.querySelectorAll(".pm-tj"), function (x) { x.remove(); });
      (T[i] || []).forEach(function (r, k) { var d = document.createElement("div"); d.className = "pm-tj"; d.dataset.k = k; d.style.cssText = "left:" + r.x * 100 + "%;top:" + r.y * 100 + "%;width:" + r.w * 100 + "%;height:" + r.h * 100 + "%"; c.appendChild(d); }); }
    function tudo() { for (var i = 1; i <= (A ? A.doc.numPages : 0); i++) pinta(i); conta(); }
    async function buscar(re, rot) { if (!A) return; var q = 0, girado = 0; F.aviso("Procurando…");
      for (var i = 1; i <= A.doc.numPages; i++) { var t = await textoPg(A.J, await A.doc.getPage(i)); acharEm(t, re).forEach(function (r) { if (r.rot) { girado++; return; } (T[i] = T[i] || []).push({x: Math.max(0, r.x), y: Math.max(0, r.y), w: r.w, h: r.h}); if (termos.indexOf(r.s) < 0) termos.push(r.s); q++; }); }
      tudo(); F.aviso(q ? "▮ " + q + (q > 1 ? " tarjas postas" : " tarja posta") + (rot ? " · " + rot : "") : girado ? "Achei, mas o texto está girado: desenhe a tarja à mão" : "Não achei" + (rot ? " " + rot : "") + " neste PDF", !!q); }
    $("tArq").onchange = async function () { arq = this.files[0] || null; this.value = ""; T = {}; termos = []; res = null; $("tPgs").innerHTML = ""; $("tFerr").hidden = true; $("tGo").hidden = $("tBaixar").hidden = true; $("tRes").innerHTML = ""; if (!arq) return;
      $("tInfo").textContent = arq.name + " · abrindo…"; try { A = await abrirJ(arq); } catch (e) { A = null; $("tInfo").textContent = ""; return F.aviso("Erro: " + e.message); }
      var n = A.doc.numPages; $("tInfo").textContent = arq.name + " · " + n + (n > 1 ? " páginas" : " página") + (n > MAXV ? " (mostro as " + MAXV + " primeiras; os botões TARJAR valem para todas)" : ""); $("tFerr").hidden = false;
      var larg = Math.min(760, Math.max(280, $("tPgs").clientWidth || 600)), meu = arq;
      for (var i = 1; i <= Math.min(n, MAXV); i++) { var cv = await desenhar(await A.doc.getPage(i), larg * Math.min(2, window.devicePixelRatio || 1), 3e6); if (meu !== arq) return; cv.style.width = larg + "px";
        var c = document.createElement("div"); c.className = "pm-pg" + (desenhando ? " desenha" : ""); c.dataset.pg = i; c.appendChild(cv); var s = document.createElement("span"); s.className = "pm-n"; s.textContent = i + " / " + n; c.appendChild(s); $("tPgs").appendChild(c); }
      conta(); };
    $("tDes").onclick = function () { desenhando = !desenhando; this.classList.toggle("on", desenhando); [].forEach.call($("tPgs").children, function (c) { c.classList.toggle("desenha", desenhando); }); if (desenhando) F.aviso("Arraste em cima do que quer cobrir"); };
    var D = null;
    $("tPgs").addEventListener("pointerdown", function (e) { var tj = e.target.closest(".pm-tj"), c = e.target.closest(".pm-pg"); if (!c) return; var i = +c.dataset.pg;
      if (tj && !D) { T[i].splice(+tj.dataset.k, 1); pinta(i); conta(); e.preventDefault(); return; }
      if (!desenhando) return; var b = c.getBoundingClientRect(), d = document.createElement("div"); d.className = "pm-tj nova"; c.appendChild(d); D = {c: c, i: i, b: b, x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height, el: d, id: e.pointerId}; try { c.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); });
    $("tPgs").addEventListener("pointermove", function (e) { if (!D || e.pointerId !== D.id) return; var x = Math.min(1, Math.max(0, (e.clientX - D.b.left) / D.b.width)), y = Math.min(1, Math.max(0, (e.clientY - D.b.top) / D.b.height));
      D.r = {x: Math.min(x, D.x), y: Math.min(y, D.y), w: Math.abs(x - D.x), h: Math.abs(y - D.y)}; D.el.style.cssText = "left:" + D.r.x * 100 + "%;top:" + D.r.y * 100 + "%;width:" + D.r.w * 100 + "%;height:" + D.r.h * 100 + "%"; });
    var fim = function (e) { if (!D || e.pointerId !== D.id) return; var d = D; D = null; d.el.remove(); if (d.r && d.r.w > 0.01 && d.r.h > 0.005) { (T[d.i] = T[d.i] || []).push(d.r); } pinta(d.i); conta(); };
    $("tPgs").addEventListener("pointerup", fim); $("tPgs").addEventListener("pointercancel", fim);
    sec.addEventListener("click", function (e) { var b = e.target.closest("[data-tp]"); if (b) buscar(new RegExp(PADROES[b.dataset.tp].re.source, "g"), PADROES[b.dataset.tp].n); });
    var bus = function () { var q = $("tBusca").value.trim(); if (q.length < 2) return F.aviso("Escreva o que tarjar (2 letras ou mais)"); buscar(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), ""); };
    $("tBuscaIr").onclick = bus; $("tBusca").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); bus(); } };
    $("tLimpar").onclick = function () { T = {}; termos = []; tudo(); };
    $("tGo").onclick = async function () { if (!arq || !conta()) return; var bt = this; bt.disabled = true; barra("tBar", 2);
      try { var r = await tarjar(arq, T, function (i, n) { barra("tBar", 3 + i / n * 80); }); barra("tBar", 88); var c = await conferir(r.bytes, r.paginas, termos); res = r; res.conf = c;
        $("tRes").innerHTML = '<div class="pm-res' + (c.ok ? "" : " ruim") + '">' + (c.ok ? "<b>✓ CONFERIDO</b>: " + r.total + (r.total > 1 ? " tarjas aplicadas" : " tarja aplicada") + " em " + r.paginas.length + (r.paginas.length > 1 ? " páginas" : " página") + ". Reli o arquivo pronto: nenhuma letra sobrou nas páginas tarjadas" + (termos.length ? " e os trechos procurados não aparecem mais em página nenhuma." : ".")
          : "<b>⚠ ATENÇÃO</b>: " + (c.sobrou.length ? "ainda há texto legível na(s) página(s) " + c.sobrou.join(", ") + ". " : "") + (c.aparece.length ? "Um trecho procurado ainda aparece na(s) página(s) " + c.aparece.join(", ") + " — ponha a tarja lá também e aplique de novo." : "")) + "</div>";
        $("tBaixar").hidden = !c.ok; F.aviso(c.ok ? "✓ Tarjas aplicadas e conferidas" : "Erro: sobrou texto — veja o aviso", c.ok);
      } catch (e) { F.aviso("Erro: " + e.message); } barra("tBar", null); bt.disabled = false; };
    $("tBaixar").onclick = function () { if (res && res.conf && res.conf.ok) F.baixar(res.bytes, semExt(arq.name) + "-tarjado.pdf"); }; }

  /* ============ COMPARAR DOIS PDFS (08/12) ============ texto palavra por palavra (o que saiu / o que entrou) + imagem com o que mudou em vermelho */
  function palavras(t) { return t.itens.map(function (i) { return i.s; }).join(" ").split(/\s+/).filter(Boolean); }
  function difTexto(a, b) { var n = a.length, m = b.length, saiu = [], entrou = [];
    if (n * m > 9e6) { var sb = {}, sa = {}; b.forEach(function (w) { sb[w] = 1; }); a.forEach(function (w) { sa[w] = 1; }); a.forEach(function (w) { if (!sb[w]) saiu.push(w); }); b.forEach(function (w) { if (!sa[w]) entrou.push(w); }); return {saiu: saiu, entrou: entrou, aprox: true}; }
    var L = new Uint16Array((n + 1) * (m + 1)), W = m + 1, i, j;
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i * W + j] = a[i] === b[j] ? L[(i + 1) * W + j + 1] + 1 : Math.max(L[(i + 1) * W + j], L[i * W + j + 1]);
    var cs = [], ce = []; var fecha = function () { if (cs.length) saiu.push(cs.join(" ")); if (ce.length) entrou.push(ce.join(" ")); cs = []; ce = []; };
    i = 0; j = 0; while (i < n || j < m) { if (i < n && j < m && a[i] === b[j]) { fecha(); i++; j++; } else if (j < m && (i >= n || L[i * W + j + 1] >= L[(i + 1) * W + j])) ce.push(b[j++]); else cs.push(a[i++]); } fecha();
    return {saiu: saiu, entrou: entrou}; }
  async function comparar(fa, fb, prog) { var A = await abrirJ(fa), B = await abrirJ(fb), n = Math.max(A.doc.numPages, B.doc.numPages), pags = [], LARG = 720;
    for (var i = 1; i <= n; i++) { if (prog) prog(i - 1, n); var r = {n: i, saiu: [], entrou: [], pix: 0, cv: null};
      var pa = i <= A.doc.numPages ? await A.doc.getPage(i) : null, pb = i <= B.doc.numPages ? await B.doc.getPage(i) : null;
      if (!pa || !pb) { r.estado = pa ? "soA" : "soB"; r.cv = await desenhar(pa || pb, LARG, 4e6); pags.push(r); continue; }
      var ta = await textoPg(A.J, pa), tb = await textoPg(B.J, pb), d = difTexto(palavras(ta), palavras(tb)); r.saiu = d.saiu; r.entrou = d.entrou; r.aprox = !!d.aprox;
      var ca = await desenhar(pa, LARG, 4e6), cb = await desenhar(pb, LARG, 4e6), w = Math.max(ca.width, cb.width), h = Math.max(ca.height, cb.height);
      var cv = document.createElement("canvas"); cv.width = w; cv.height = h; var cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, w, h); cx.drawImage(ca, 0, 0); var da = cx.getImageData(0, 0, w, h).data;
      cx.fillRect(0, 0, w, h); cx.drawImage(cb, 0, 0); var im = cx.getImageData(0, 0, w, h), db = im.data, dif = 0;
      for (var q = 0; q < db.length; q += 4) { var ga = (da[q] * 0.299 + da[q + 1] * 0.587 + da[q + 2] * 0.114), gb = (db[q] * 0.299 + db[q + 1] * 0.587 + db[q + 2] * 0.114);
        if (Math.abs(ga - gb) > 48) { dif++; db[q] = 235; db[q + 1] = 40; db[q + 2] = 40; } else { var c = 255 - (255 - gb) * 0.45; db[q] = db[q + 1] = db[q + 2] = c; } }
      cx.putImageData(im, 0, 0); ca.width = ca.height = cb.width = cb.height = 1; r.pix = dif / (w * h); r.cv = cv;
      r.estado = (r.saiu.length || r.entrou.length || r.pix > 0.0004) ? "mudou" : "igual"; pags.push(r); }
    if (prog) prog(n, n); var mud = pags.filter(function (p) { return p.estado !== "igual"; }).length;
    return {paginas: pags, total: n, mudaram: mud, iguais: n - mud, pa: A.doc.numPages, pb: B.doc.numPages}; }
  function relatorio(res, na, nb) { var l = ["COMPARAÇÃO DE PDFS — Brightway", "Antes: " + na + " (" + res.pa + " pág.)", "Depois: " + nb + " (" + res.pb + " pág.)", res.mudaram ? res.mudaram + " de " + res.total + " páginas com diferença" : "Nenhuma diferença encontrada", ""];
    res.paginas.forEach(function (p) { if (p.estado === "igual") return; l.push("— Página " + p.n + " —");
      if (p.estado === "soA") l.push("Só existe no arquivo de ANTES."); else if (p.estado === "soB") l.push("Só existe no arquivo de DEPOIS.");
      else { p.saiu.forEach(function (t) { l.push("  SAIU:   " + t); }); p.entrou.forEach(function (t) { l.push("  ENTROU: " + t); }); if (!p.saiu.length && !p.entrou.length) l.push("  O texto é igual; a imagem mudou (" + String((p.pix * 100).toFixed(1)).replace(".", ",") + "% da página)."); }
      l.push(""); }); return l.join("\n"); }
  function montarComparar(sec) { var fa = null, fb = null, res = null;
    sec.innerHTML = arqHtml("kpA", "1 · PDF de ANTES (a versão antiga)") + '<p class="tf-nota" id="kpAInfo"></p>' + arqHtml("kpB", "2 · PDF de DEPOIS (a versão nova)") + '<p class="tf-nota" id="kpBInfo"></p>'
      + '<div class="pm-barra" id="kpBar" hidden><i></i></div><p class="tf-nota" id="kpBarT"></p><div id="kpRes"></div>'
      + '<div class="tf-acoes"><button class="bw-btn bw-btn--primario" id="kpGo" type="button">COMPARAR</button><button class="bw-btn bw-btn--vidro" id="kpBaixar" type="button" hidden>⬇ BAIXAR O RELATÓRIO</button><button class="bw-btn bw-btn--vidro" id="kpSo" type="button" hidden>SÓ AS QUE MUDARAM</button></div>'
      + '<div class="pm-pgs" id="kpPgs"></div>'
      + '<p class="tf-nota">Serve para conferir o que mudou entre duas versões de um contrato ou orçamento. Compara <b>página 1 com página 1</b>, e assim por diante — se uma página inteira foi posta no meio, as seguintes aparecem como diferentes. Tudo neste aparelho.</p>';
    var info = function (id, f) { $(id).textContent = f ? f.name + " · " + mb(f.size) : ""; }, limpa = function () { res = null; $("kpRes").innerHTML = ""; $("kpPgs").innerHTML = ""; $("kpBaixar").hidden = $("kpSo").hidden = true; };
    $("kpA").onchange = function () { fa = this.files[0] || null; this.value = ""; info("kpAInfo", fa); limpa(); }; $("kpB").onchange = function () { fb = this.files[0] || null; this.value = ""; info("kpBInfo", fb); limpa(); };
    function desenha(so) { var box = $("kpPgs"); box.innerHTML = ""; res.paginas.forEach(function (p) { if (so && p.estado === "igual") return; var d = document.createElement("div"); d.className = "pm-pg pm-cmp " + p.estado; d.setAttribute("data-cp", p.n);
        var rot = {igual: "igual", mudou: "MUDOU", soA: "só no ANTES", soB: "só no DEPOIS"}[p.estado]; d.innerHTML = '<span class="pm-n">Página ' + p.n + " · " + rot + "</span>"; d.appendChild(p.cv);
        if (p.saiu.length || p.entrou.length) { var t = document.createElement("div"); t.className = "pm-dif"; t.innerHTML = p.saiu.slice(0, 40).map(function (x) { return '<p class="s">− ' + esc(x) + "</p>"; }).join("") + p.entrou.slice(0, 40).map(function (x) { return '<p class="e">+ ' + esc(x) + "</p>"; }).join("") + (p.saiu.length + p.entrou.length > 80 ? '<p>… e mais (veja o relatório)</p>' : ""); d.appendChild(t); }
        box.appendChild(d); }); }
    $("kpGo").onclick = async function () { if (!fa || !fb) return F.aviso("Escolha os dois PDFs primeiro"); var bt = this; bt.disabled = true; limpa(); barra("kpBar", 2, "Abrindo…");
      try { res = await comparar(fa, fb, function (i, n) { barra("kpBar", 3 + i / n * 95, i < n ? "Comparando a página " + (i + 1) + " de " + n + "…" : ""); });
        $("kpRes").innerHTML = '<div class="pm-res' + (res.mudaram ? " ruim" : "") + '">' + (res.mudaram ? "<b>" + res.mudaram + " de " + res.total + (res.total > 1 ? " páginas" : " página") + " com diferença</b> · " + res.iguais + " iguais. Em vermelho, o que mudou; embaixo de cada página, o texto que saiu (−) e o que entrou (+)." : "<b>Nenhuma diferença</b> nas " + res.total + " páginas — texto e imagem iguais.") + "</div>";
        desenha(false); $("kpBaixar").hidden = false; $("kpSo").hidden = !res.mudaram || !res.iguais; $("kpSo").textContent = "SÓ AS QUE MUDARAM"; F.aviso(res.mudaram ? "✓ " + res.mudaram + " com diferença" : "✓ Os dois PDFs são iguais", true);
      } catch (e) { F.aviso("Erro: " + e.message); } barra("kpBar", null, ""); bt.disabled = false; };
    $("kpSo").onclick = function () { var so = this.textContent.indexOf("SÓ") === 0; desenha(so); this.textContent = so ? "MOSTRAR TODAS" : "SÓ AS QUE MUDARAM"; };
    $("kpBaixar").onclick = function () { if (res) F.baixar(new TextEncoder().encode(relatorio(res, fa.name, fb.name)), "comparacao-" + semExt(fb.name) + ".txt", "text/plain"); }; }

  var s1 = document.querySelector('[data-painel="comprimir"]'), s2 = document.querySelector('[data-painel="pesquisavel"]'), s3 = document.querySelector('[data-painel="tarja"]');
  var s4 = document.querySelector('[data-painel="comparar"]'); if (s4) montarComparar(s4); if (s1) montarComprimir(s1); if (s2) montarPesquisavel(s2); if (s3) montarTarja(s3);
  (function () { var ir = function (n) { return function () { var b = document.querySelector('#abas [data-aba="' + n + '"]'); if (b) b.click(); }; };
    var lista = [["juntar", "Juntar PDFs", ["juntar pdf", "juntar pdfs", "unir pdf"]], ["separar", "Separar páginas", ["separar paginas", "separar pdf", "tirar paginas"]], ["assinar", "Assinar o PDF", ["assinar", "assinar pdf", "assinar o pdf"]], ["fotos", "Fotos em PDF", ["fotos em pdf", "foto em pdf", "transformar fotos em pdf", "escanear documento"]],
      ["marca", "Marca d'água", ["marca d agua", "por marca d agua", "marca dagua"]], ["comprimir", "Comprimir o PDF", ["comprimir", "comprimir pdf", "diminuir o pdf", "deixar o pdf leve", "reduzir o pdf"]], ["pesquisavel", "PDF pesquisável", ["pdf pesquisavel", "ler o pdf escaneado", "deixar pesquisavel", "ocr"]], ["comparar", "Comparar dois PDFs", ["comparar pdf", "comparar pdfs", "comparar dois pdfs", "o que mudou no pdf"]], ["tarja", "Tarjar dados", ["tarja", "tarjar", "cobrir dados", "esconder cpf", "censurar"]]]
      .map(function (x) { return {id: "pdf." + x[0], nome: x[1], frases: x[2], fn: ir(x[0])}; });
    window.__bwCmds = (window.__bwCmds || []).concat(lista); if (window.BWComandos) BWComandos.registrar(lista); })();
  window.__pdfMais = {comparar: comparar, difTexto: difTexto, relatorio: relatorio, comprimir: comprimir, pesquisavel: pesquisavel, tarjar: tarjar, conferir: conferir, acharEm: acharEm, textoPg: textoPg};
})();
