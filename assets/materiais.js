/* MATERIAIS DA BW ACADEMIA — página de visitantes vindos das redes (13/12/2026, pedido do dono).
   Ordem: o material (sem cadastro, um toque) → mais materiais → o app Brightway → convite para novos conteúdos.
   Lê só as listas (academia-aulas.js e academia-materiais.js). Não usa login, não grava nada, não chama a internet. */
(function () {
  "use strict";
  var TODOS = (window.BWMateriais || []).filter(function (m) { return m && m.id && /^[a-z0-9-]{1,60}$/i.test(m.id); });
  var MAT = TODOS.filter(function (m) { return okPdf(m.pdf); });
  /* GUIAS E PROMPTS: material que não é aula (formato, sem aula). Os que ainda não têm PDF aparecem como "em breve". */
  var FORMATOS = { "Guia": "🧭", "Prompts": "💬", "Checklist": "✅" };
  function ehGuia(m) { return !m.aula && !!FORMATOS[m.formato]; }
  var GUIAS = TODOS.filter(ehGuia);
  var AULAMAT = MAT.filter(function (m) { return !ehGuia(m); });
  var TRILHAS = window.BWAcademiaAulas || [], AULA = {}, TRI = {};
  TRILHAS.forEach(function (t) { (t.aulas || []).forEach(function (a) { AULA[a.id] = a; TRI[a.id] = t; }); });
  var CANAL = "https://www.youtube.com/channel/UC18zm8sQxqiCTjPJpKrsbLg";
  var INSTA = "https://www.instagram.com/bwhubpro/";

  function okPdf(p) { return typeof p === "string" && (/^materiais\/[a-z0-9][a-z0-9._-]*\.pdf$/i.test(p) || /^https:\/\/[^\s"'<>]+\.pdf$/i.test(p)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function titulo(m) { return m.t || (m.aula && AULA[m.aula] ? AULA[m.aula].t : m.id); }
  function cor(m) { var t = m.aula && TRI[m.aula]; return t ? t.cor : "#E8B54A"; }
  function ic(m) { var t = m.aula && TRI[m.aula]; return t ? t.ic : (FORMATOS[m.formato] || "📄"); }
  function okCapa(c) { return typeof c === "string" && /^materiais\/[a-z0-9][a-z0-9._-]*\.(jpe?g|png|webp)$/i.test(c); }
  function tag(m) { return ehGuia(m) ? '<span class="mt-tag">' + esc(m.formato.toUpperCase()) + '</span>' : ""; }
  function dopost(m) { return ehGuia(m) && m.post ? '<span class="mt-dopost">Do post: ' + esc(m.post) + '</span>' : ""; }
  function info(m) { return okPdf(m.pdf) ? "PDF" + (m.pags ? " · " + (+m.pags) + " pág." : "") + (m.em ? " · " + dataBr(m.em) : "") : "CHEGA EM BREVE"; }
  function capa(m) {
    return '<span class="mt-capa' + (okCapa(m.capa) ? " foto" : "") + '">' + (okCapa(m.capa) ? '<img src="' + esc(m.capa) + '" alt="" loading="lazy">' : '<b>' + ic(m) + '</b>') + tag(m) + '</span>';
  }
  function nomeArq(m) { return "brightway-" + String(m.id).replace(/[^a-z0-9-]/gi, "") + ".pdf"; }
  function dataBr(s) { var x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return x ? x[3] + "/" + x[2] + "/" + x[1] : ""; }

  function cartaoGuia(m) {
    return '<a class="mt-guia" href="materiais.html?m=' + encodeURIComponent(m.id) + '">' + capa(m) +
      '<div><b>' + esc(titulo(m)) + '</b>' + (m.d ? '<small>' + esc(m.d) + '</small>' : "") + dopost(m) + '<em>' + info(m) + '</em></div></a>';
  }
  function secaoGuias(titulo2) {
    if (!GUIAS.length) return "";
    return '<section class="mt-lista mt-guias" id="mtGuias"><h2>' + (titulo2 || "Guias e prompts") + '</h2>' +
      '<p class="mt-nota">Materiais extras dos nossos posts — guias, prompts e checklists. Não precisa ver aula: é só abrir e baixar.</p>' +
      '<div class="mt-guias-g">' + GUIAS.map(cartaoGuia).join("") + '</div></section>';
  }

  function cartao(m) {
    return '<a class="mt-card" href="materiais.html?m=' + encodeURIComponent(m.id) + '" style="--c:' + esc(cor(m)) + '">' +
      '<span class="ic">' + ic(m) + '</span><div><b>' + esc(titulo(m)) + '</b>' +
      (m.d ? '<small>' + esc(m.d) + '</small>' : "") + '<em>PDF' + (m.pags ? " · " + (+m.pags) + " pág." : "") + (m.em ? " · " + dataBr(m.em) : "") + '</em></div><i>›</i></a>';
  }

  function blocoGuiaEmBreve(m) {
    return '<section class="mt-hero"><div class="mt-hero-t"><small>' + esc(m.formato.toUpperCase()) + ' · SEM CADASTRO</small><h1>' + esc(titulo(m)) + '</h1>' +
      (m.post ? '<p class="mt-dopost">Do post: ' + esc(m.post) + '</p>' : "") + '<p>' + esc(m.d || "") + '</p>' +
      '<p class="mt-nota">📄 Este material está sendo preparado e chega em breve. Enquanto isso, veja os outros guias e as aulas abertas.</p>' +
      '<div class="mt-bts"><a class="mt-bt pri" href="materiais.html?m=todos">📚 VER TODOS OS MATERIAIS</a><a class="mt-bt" href="academia.html">▶ VER AS AULAS</a></div></div>' +
      '<div class="mt-pdf" aria-hidden="true"><span>' + esc(m.formato.toUpperCase()) + '</span><b>' + ic(m) + '</b><i></i><i></i><i></i></div></section>';
  }

  function blocoMaterial(m) {
    var a = m.aula && AULA[m.aula];
    return '<section class="mt-hero" style="--c:' + esc(cor(m)) + '"><div class="mt-hero-t">' +
      '<small>' + (ehGuia(m) ? esc(m.formato.toUpperCase()) + " · " : "SEU MATERIAL · ") + 'SEM CADASTRO</small><h1>' + esc(titulo(m)) + '</h1>' +
      (ehGuia(m) && m.post ? '<p class="mt-dopost">Do post: ' + esc(m.post) + '</p>' : "") +
      '<p>' + esc(m.d || (a && a.r) || "Material da BW Academia IA.") + '</p>' +
      '<div class="mt-bts"><a class="mt-bt pri" id="mtBaixar" href="' + esc(m.pdf) + '" download="' + nomeArq(m) + '">⬇ BAIXAR O PDF</a>' +
      '<a class="mt-bt" href="' + esc(m.pdf) + '" target="_blank" rel="noopener">ABRIR AQUI</a>' +
      (a ? '<a class="mt-bt" href="academia.html#a=' + encodeURIComponent(a.id) + '">▶ VER A AULA</a>' : "") + '</div>' +
      '<p class="mt-nota">É só baixar. Não precisa criar conta nem deixar e-mail.</p></div>' +
      (okCapa(m.capa) ? '<div class="mt-pdf foto" aria-hidden="true"><img src="' + esc(m.capa) + '" alt=""></div>' : '<div class="mt-pdf" aria-hidden="true"><span>' + (ehGuia(m) ? esc(m.formato.toUpperCase()) : "PDF") + '</span><b>' + ic(m) + '</b><i></i><i></i><i></i></div>') + '</section>';
  }

  function blocoEmBreve(id) {
    var a = AULA[id];
    if (!a) return '<section class="mt-hero"><div class="mt-hero-t"><small>BW ACADEMIA IA · CONTEÚDO ABERTO</small><h1>Materiais da BW Academia</h1>' +
      '<p>Não achamos esse material. Veja abaixo os que já estão prontos ou abra as aulas — tudo aberto, sem cadastro.</p>' +
      '<div class="mt-bts"><a class="mt-bt pri" href="academia.html">▶ VER AS AULAS</a></div></div></section>';
    return '<section class="mt-hero" style="--c:' + esc(TRI[id].cor) + '"><div class="mt-hero-t"><small>AULA ABERTA · SEM CADASTRO</small><h1>' + esc(a.t) + '</h1>' +
      '<p>' + esc(a.r || "") + '</p><div class="mt-bts"><a class="mt-bt pri" href="academia.html#a=' + encodeURIComponent(id) + '">▶ VER A AULA AGORA</a></div>' +
      '<p class="mt-nota">📄 O PDF desta aula está sendo preparado e chega em breve. A aula inteira já está aberta.</p></div></section>';
  }

  /* COMECE POR AQUI (link da bio): os 3 cursos na ordem; aulas da série já publicadas em destaque; o que não saiu = "em breve". */
  var CURSOS = window.BWAcademiaCursos || [];
  var ORIGEM = (function () { var o = (new URLSearchParams(location.search).get("o") || "").trim().toLowerCase(); return /^[a-z0-9-]{1,40}$/.test(o) ? o : ""; })();
  function blocoCursos() {
    var n = 0;
    return CURSOS.map(function (c) {
      var l = []; (c.trilhas || []).forEach(function (tid) { TRILHAS.forEach(function (t) { if (t.id === tid) (t.aulas || []).forEach(function (a) { if (a.dest) l.push(a); }); }); });
      n++;
      return '<section class="mt-lista"><h2>' + n + ' · ' + esc(c.nome) + '</h2>' + (l.length
        ? '<div class="mt-grade">' + l.map(function (a) {
            return '<a class="mt-card" href="academia.html#a=' + encodeURIComponent(a.id) + '" style="--c:' + esc(c.cor) + '"><span class="ic">' + esc(c.ic) + '</span><div><b>' + esc(a.t) + '</b><small>' + esc(a.r || "") + '</small><em>AULA · ' + (+a.min) + ' MIN</em></div><i>›</i></a>';
          }).join("") + '</div>'
        : '<p class="mt-nota">🎬 As primeiras aulas desta série chegam em breve.</p>') + '</section>';
    }).join("");
  }

  function blocoIndice() {
    return '<section class="mt-hero"><div class="mt-hero-t"><small>BW ACADEMIA IA · SEM CADASTRO</small><h1>Comece por aqui</h1>' +
      '<p>As aulas de IA da BW, na ordem, e os guias em PDF para baixar com um toque. ' + (MAT.length ? "Escolha abaixo." : "Os primeiros estão sendo preparados — enquanto isso, as aulas já estão abertas.") + '</p>' +
      '<div class="mt-bts">' + (MAT.length ? '<a class="mt-bt pri" href="#mtLista">↓ VER OS MATERIAIS</a>' : "") + '<a class="mt-bt" href="academia.html">▶ VER AS AULAS</a></div></div></section>';
  }

  /* TODOS OS MATERIAIS (?m=todos — link único das mensagens das redes): cada PDF com nome, o que tem dentro e BAIXAR na própria linha. */
  /* BOAS-VINDAS (25/12, pedido do dono): toca sozinho e mudo (legenda no próprio vídeo); o botão volta do começo com som. */
  function blocoVideo() {
    return '<section class="mt-video"><video id="mtVideo" src="materiais/boas-vindas.mp4" poster="materiais/boas-vindas.jpg" autoplay muted loop playsinline preload="auto" aria-label="Vídeo de boas-vindas da BW Academia IA"></video>' +
      '<div class="mt-bts"><button class="mt-bt pri" type="button" id="mtSom">🔊 Tocar com som</button><a class="mt-bt" href="downloads.html">⬇ Baixar o app da BW</a></div></section>';
  }
  function ligarVideo() {
    var v = document.getElementById("mtVideo"), b = document.getElementById("mtSom"); if (!v || !b) return;
    v.muted = true;
    var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; });
    b.addEventListener("click", function () {
      v.muted = false; v.loop = false; v.controls = true; v.currentTime = 0; b.hidden = true;
      var q = v.play(); if (q && q.catch) q.catch(function () {});
    });
  }
  function blocoTodos() {
    return '<section class="mt-hero"><div class="mt-hero-t"><small>BW ACADEMIA IA · SEM CADASTRO</small><h1>Todos os materiais</h1>' +
      '<p>Os guias, prompts e PDFs das nossas aulas, num lugar só. Toque no nome para abrir e baixar. Não precisa criar conta nem deixar e-mail.</p></div></section>' +
      secaoGuias() +
      '<section class="mt-lista" id="mtLista"><h2>Materiais das aulas · ' + AULAMAT.length + '</h2><div class="mt-todos">' +
      AULAMAT.map(function (m) {
        var a = m.aula && AULA[m.aula];
        return '<details class="mt-linha" style="--c:' + esc(cor(m)) + '"><summary><span class="ic">' + ic(m) + '</span><b>' + esc(titulo(m)) + '</b><i class="mt-seta">▸</i></summary>' +
          '<div class="mt-linha-c">' + (m.d ? '<small>' + esc(m.d) + '</small>' : "") + '<em>PDF' + (m.pags ? " · " + (+m.pags) + " pág." : "") + (m.em ? " · " + dataBr(m.em) : "") + '</em>' +
          '<div class="mt-linha-b"><a class="mt-bt pri" href="' + esc(m.pdf) + '" download="' + nomeArq(m) + '">⬇ BAIXAR</a>' +
          '<a class="mt-bt" href="' + esc(m.pdf) + '" target="_blank" rel="noopener">ABRIR</a>' +
          (a ? '<a class="mt-bt" href="academia.html#a=' + encodeURIComponent(a.id) + '">▶ AULA</a>' : "") + '</div></div></details>';
      }).join("") + '</div></section>';
  }

  var TELAS = [["tela-01", "Seu negócio num app só, com um assistente"], ["tela-03", "Painel da empresa e da casa"], ["tela-04", "Clientes e vendas organizados"],
    ["tela-05", "Carrossel e colagens para postar"], ["tela-06", "Vídeo com IA"], ["tela-07", "Fotos melhores em um toque"], ["tela-08", "Foto vira PDF"], ["tela-02", "Todos os apps num só lugar"]];

  function blocoApp() {
    return '<section class="mt-app"><div class="mt-app-t"><small>FEITO PELA BRIGHTWAY</small><h2>Seu negócio inteiro <b>num app só</b></h2>' +
      '<p>Gestão, criação e documentos com um assistente que entende o que você pede. Você confere e confirma cada lançamento.</p>' +
      '<ul><li>💼 Lançamentos, eventos, orçamentos e painel da empresa</li><li>🎬 Vídeo, fotos, colagens e Reels</li><li>📄 PDF, leitor de contas e assinatura</li><li>🎓 BW Academia: aulas abertas sobre IA</li></ul>' +
      '<div class="mt-bts"><a class="mt-bt pri" href="login.html?app=academia&amp;volta=academia.html">CRIAR MINHA CONTA</a><a class="mt-bt" href="downloads.html">BAIXAR O APP</a></div></div>' +
      '<div class="mt-telas" tabindex="0" aria-label="Telas reais do app">' + TELAS.map(function (t) {
        return '<figure><img src="assets/vitrine/' + t[0] + '.webp" alt="' + esc(t[1]) + '" loading="lazy" width="540" height="960"><figcaption>' + esc(t[1]) + '</figcaption></figure>';
      }).join("") + '</div></section>';
  }

  function blocoConvite() {
    return '<section class="mt-conv"><h2>Quer o próximo material?</h2>' +
      '<p>Toda semana sai conteúdo novo sobre IA para quem tem negócio. Nos nossos vídeos, comente <b>AULA</b> para receber o material da vez.</p>' +
      '<div class="mt-redes"><a class="mt-rede ig" href="' + INSTA + '" target="_blank" rel="noopener"><span>📸</span><b>Instagram</b><small>@bwhubpro</small></a>' +
      '<a class="mt-rede yt" href="' + CANAL + '" target="_blank" rel="noopener"><span>▶</span><b>YouTube</b><small>vídeo-aulas completas</small></a>' +
      '<a class="mt-rede ac" href="academia.html"><span>🎓</span><b>BW Academia</b><small>todas as aulas abertas</small></a></div></section>';
  }

  function montar() {
    var box = document.getElementById("mtPagina"); if (!box) return;
    var id = (new URLSearchParams(location.search).get("m") || "").trim();
    if (id === "muse-hoje") id = "muse-aula-2"; /* link antigo (25/12): o item foi unido ao material da aula */
    var m = id && (MAT.filter(function (x) { return x.id === id; })[0] || MAT.filter(function (x) { return x.aula === id; })[0]);
    var gb = !m && id && GUIAS.filter(function (x) { return x.id === id; })[0];
    var todos = id === "todos" && (MAT.length || GUIAS.length);
    var h = todos ? blocoTodos() : m ? blocoMaterial(m) : gb ? blocoGuiaEmBreve(gb) : id ? blocoEmBreve(id) : blocoIndice() + secaoGuias() + blocoCursos();
    var outros = AULAMAT.filter(function (x) { return !m || x.id !== m.id; });
    if (m && (MAT.length + GUIAS.length) > 1) h += '<p class="mt-vertodos"><a href="materiais.html?m=todos">📚 Ver todos os materiais ›</a></p>';
    if ((m || gb) && GUIAS.filter(function (x) { return x !== m && x !== gb; }).length) h += '<section class="mt-lista mt-guias"><h2>Guias e prompts</h2><div class="mt-guias-g">' + GUIAS.filter(function (x) { return x !== m && x !== gb; }).map(cartaoGuia).join("") + '</div></section>';
    if (outros.length && !todos) h += '<section class="mt-lista" id="mtLista"><h2>' + (m || gb ? "Materiais das aulas" : "Materiais prontos") + '</h2><div class="mt-grade">' + outros.map(cartao).join("") + '</div></section>';
    h += blocoApp() + blocoConvite();
    box.innerHTML = blocoVideo() + h; /* vídeo acima de qualquer conteúdo (25/12, pedido do dono) */
    ligarVideo();
    if (ORIGEM) [].forEach.call(box.querySelectorAll('a[href^="academia.html"]'), function (l) { l.setAttribute("href", l.getAttribute("href").replace(/^academia\.html/, "academia.html?o=" + ORIGEM)); });
    if (m || gb) document.title = titulo(m || gb) + " — material BW Academia";
    if (todos) document.title = "Todos os materiais — BW Academia";
  }
  window.BWMateriaisPagina = { montar: montar, ok: okPdf };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
})();
