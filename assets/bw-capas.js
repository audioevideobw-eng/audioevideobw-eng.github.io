/* GALERIA DE CAPAS da BW Academia (27/12/2026, pedido do dono): cada material ou aula é um botão quadrado com a capa, com o título na imagem.
   As capas são as MESMAS dos posts do Instagram (dono: "não é para gerar novas capas"), em materiais/capas/. Só desenha: não lê conta, não grava, não chama a internet. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function okCapa(c) { return typeof c === "string" && /^materiais\/(capas\/)?[a-z0-9][a-z0-9._-]*\.(jpe?g|png|webp)$/i.test(c); }
  function foco(f) { return typeof f === "number" && f >= 0 && f <= 100 ? f : 25; }
  /* o: { href, t título, capa, foco, ic, cor, selo, cls, ok (concluída), baixar { href, nome } } */
  function peca(o) {
    return '<div class="bwcp-i' + (o.baixar ? " tem" : "") + '"><a class="bwcp-c ' + esc(o.cls || "") + '" href="' + esc(o.href) + '" title="' + esc(o.t) + '"' + (o.cor ? ' style="--c:' + esc(o.cor) + '"' : "") + '>' +
      (okCapa(o.capa) ? '<img src="' + esc(o.capa) + '" alt="' + esc(o.t) + '" width="720" height="1280" loading="lazy" style="object-position:50% ' + foco(o.foco) + '%">' : '<span class="bwcp-sem"><b>' + esc(o.t) + '</b><i aria-hidden="true">' + esc(o.ic || "📄") + '</i></span>') +
      (o.ok ? '<span class="bwcp-ok" aria-label="Concluída">✓</span>' : "") + '</a><div class="bwcp-pe">' + (o.selo ? '<span class="bwcp-selo">' + esc(o.selo) + '</span>' : "") +
      (o.baixar ? '<a class="bwcp-baixar" href="' + esc(o.baixar.href) + '" download="' + esc(o.baixar.nome) + '" aria-label="Baixar: ' + esc(o.t) + '" title="Baixar">⬇</a>' : "") + '</div></div>';
  }
  /* a capa de uma aula é a do material dela; com mais de um material, vale o de mesmo título */
  function matDaAula(a) {
    var l = (window.BWMateriais || []).filter(function (m) { return m && m.aula === a.id && okCapa(m.capa); });
    return (l.filter(function (m) { return m.t === a.t; })[0] || l[0] || {});
  }
  function capaDaAula(a) { return matDaAula(a).capa || ""; }
  function focoDaAula(a) { return matDaAula(a).foco; }
  window.BWCapas = { peca: peca, okCapa: okCapa, capaDaAula: capaDaAula, focoDaAula: focoDaAula, foco: foco, grade: function (l, fita) { return '<div class="bwcp' + (fita ? " fita" : "") + '">' + l.join("") + '</div>'; } };
})();
