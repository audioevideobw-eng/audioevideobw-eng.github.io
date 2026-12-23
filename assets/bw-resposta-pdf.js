/* RESPOSTA DO ASSISTENTE EM PDF (22/12/2026, Claude; dono: "existe a possibilidade das respostas virarem pdf?", "faça uma pesquisa e gere um arquivo de texto pdf").
   Tudo no aparelho (pdfMake, carregado só na hora). Serve para a PESQUISA (texto com [n] + fontes clicáveis) e para uma resposta comum.
   BWRespostaPDF.gerar({titulo, texto, fontes, tipo, modo}) → {blob, nome} · entregar(r, compartilhar) baixa ou abre o compartilhar do celular. */
(function () {
  "use strict";
  if (window.BWRespostaPDF) return;
  var LIBS = ["https://cdn.jsdelivr.net/npm/pdfmake@0.2.20/build/pdfmake.min.js", "https://cdn.jsdelivr.net/npm/pdfmake@0.2.20/build/vfs_fonts.js"];
  function um(u) { return new Promise(function (ok, erro) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = function () { s.remove(); erro(new Error("Sem internet para montar o PDF.")); }; document.head.appendChild(s); }); }
  function libs() { return window.pdfMake && pdfMake.vfs ? Promise.resolve() : (window.pdfMake ? Promise.resolve() : um(LIBS[0])).then(function () { return um(LIBS[1]); }); }
  function semDesenho(t) { return String(t == null ? "" : t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/[ \t]+/g, " ").trim(); }   /* a letra do PDF não tem emoji */
  function nomeArq(t) { var s = semDesenho(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50).replace(/-+$/, ""); return (s || "resposta") + ".pdf"; }
  function marcas(t) { return t.split(/( ?\[\d+(?:, \d+)*\])/).filter(Boolean).map(function (p) { var m = p.match(/\[(.+)\]/); return m && /^ ?\[/.test(p) ? { text: " " + m[1], fontSize: 7.5, bold: true, color: "#1f7a4d", sup: true } : { text: p }; }); }
  function definicao(o) {
    var d = new Date(), quando = d.toLocaleDateString("pt-BR") + " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }), fs = (o.fontes || []).filter(function (f) { return f && /^https?:\/\//i.test(f.url || ""); }), us = fs.filter(function (f) { return f.usada; }), re = fs.filter(function (f) { return !f.usada; });
    var lista = function (l) { return l.map(function (f) { return { columns: [{ width: 20, text: String(f.n), bold: true, color: "#1f7a4d" }, { width: "*", stack: [{ text: semDesenho(f.titulo), bold: true }, f.info ? { text: semDesenho(f.info), color: "#555555", fontSize: 9 } : "", { text: f.url, link: f.url, color: "#1a56b0", fontSize: 8.5 }] }], columnGap: 4, margin: [0, 0, 0, 8], unbreakable: true }; }); };
    var c = [{ text: semDesenho(o.tipo || "Resposta do assistente").toUpperCase(), fontSize: 9, bold: true, color: "#8a6a1f" }, { text: semDesenho(o.titulo || "Resposta"), fontSize: 18, bold: true, margin: [0, 4, 0, 4] }, { text: "Feito em " + quando, fontSize: 9, color: "#666666" },
      { canvas: [{ type: "line", x1: 0, y1: 0, x2: 495, y2: 0, lineWidth: 1, lineColor: "#d9c38a" }], margin: [0, 10, 0, 12] }];
    semDesenho(String(o.texto || "").replace(/\n/g, "\u0001")).split(/\s*\u0001+\s*/).filter(Boolean).forEach(function (p) { c.push({ text: marcas(p), margin: [0, 0, 0, 9] }); });
    if (us.length) c.push({ text: "Fontes", fontSize: 13, bold: true, margin: [0, 10, 0, 8] }, lista(us)); if (re.length) c.push({ text: us.length ? "Outros achados da busca" : "O que apareceu na busca", fontSize: 11, bold: true, margin: [0, 8, 0, 8] }, lista(re));
    if (o.modo) c.push({ text: o.modo === "ciencia" ? "Resumo feito por inteligência artificial a partir dos resumos dos artigos listados. Antes de decidir algo importante, leia o estudo original." : "Texto feito por inteligência artificial a partir das páginas listadas. Confira a fonte antes de decidir algo importante.", fontSize: 8.5, italics: true, color: "#666666", margin: [0, 8, 0, 0] });
    else c.push({ text: "Texto feito por inteligência artificial, sem pesquisa em fontes. Confira antes de usar.", fontSize: 8.5, italics: true, color: "#666666", margin: [0, 8, 0, 0] });
    return { pageSize: "A4", pageMargins: [50, 50, 50, 50], info: { title: semDesenho(o.titulo || "Resposta") }, defaultStyle: { fontSize: 11.5, lineHeight: 1.3 }, content: c, footer: function (p, n) { return { text: "Brightway · página " + p + " de " + n, alignment: "center", fontSize: 8, color: "#888888", margin: [0, 16, 0, 0] }; } };
  }
  function gerar(o) { return libs().then(function () { return new Promise(function (ok, erro) { try { pdfMake.createPdf(definicao(o)).getBuffer(function (b) { ok({ blob: new Blob([b], { type: "application/pdf" }), nome: nomeArq(o.titulo) }); }); } catch (e) { erro(e); } }); }); }
  async function entregar(r) {   /* celular: janela de compartilhar (guardar, WhatsApp, imprimir); PC: baixa */
    var f = null; try { f = new File([r.blob], r.nome, { type: "application/pdf" }); } catch (e) { }
    if (f && window.matchMedia && matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: r.nome }); return "compartilhado"; } catch (e) { if (e && e.name === "AbortError") return "cancelado"; if (e && e.name === "NotAllowedError") return "toque"; } }
    var u = URL.createObjectURL(r.blob), a = document.createElement("a"); a.href = u; a.download = r.nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 20000); return "baixado";
  }
  window.BWRespostaPDF = { gerar: gerar, entregar: entregar, nomeArq: nomeArq, definicao: definicao };
})();
