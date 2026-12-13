/* BW ACADEMIA IA (01/12/2026): trilhas e aulas de IA, grátis com a conta BW.
   Progresso na CONTA (chave acad_progresso em CHAVES do bw-sync, gravado com antesDeSalvar). O catálogo vem de assets/academia-aulas.js.
   Endereços: academia.html (trilhas) · #t=TRILHA (uma trilha) · #a=AULA (uma aula). Este arquivo não chama nenhuma IA. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  var TR = window.BWAcademiaAulas || [], AULA = {}, TRILHA_DE = {};
  TR.forEach(function (t) { t.aulas.forEach(function (a, i) { AULA[a.id] = a; TRILHA_DE[a.id] = t; a.n = i + 1; }); });
  var TOTAL = Object.keys(AULA).length;
  var CHAVE = "acad_progresso", LS = "bw_" + CHAVE + "_v1";
  var USER = null;   // {id, nome, email} quando logado
  var YT = "https://www.youtube.com/channel/UC18zm8sQxqiCTjPJpKrsbLg";   /* canal do dono (01/12): tutoriais completos */

  /* ---------- progresso ---------- */
  function ler() { try { var v = JSON.parse(localStorage.getItem(LS) || "null"); if (v && v.feitos) return v; } catch (e) { } return { feitos: {}, t: 0 }; }
  function gravar(v) {
    v.t = Date.now();
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(CHAVE, 1, v); } catch (e) { }
    try { localStorage.setItem(LS, JSON.stringify(v)); } catch (e) { }
  }
  function feito(id) { return !!ler().feitos[id]; }
  function marcar(id, sim) { var v = ler(); if (sim) v.feitos[id] = Date.now(); else delete v.feitos[id]; gravar(v); }
  function feitosDa(t) { return t.aulas.filter(function (a) { return feito(a.id); }).length; }
  function totalFeitos() { return Object.keys(ler().feitos).filter(function (k) { return AULA[k]; }).length; }
  function proxima() { for (var i = 0; i < TR.length; i++) for (var j = 0; j < TR[i].aulas.length; j++) if (!feito(TR[i].aulas[j].id)) return TR[i].aulas[j]; return null; }

  /* ---------- pedaços ---------- */
  function fluxo(fl, cor) {
    if (!fl || !fl.length) return "";
    return '<div class="ac-fluxo" style="--c:' + cor + '" aria-label="Ilustração do passo a passo">' + fl.map(function (f, i) {
      return (i ? '<i class="ac-seta" style="animation-delay:' + (i * .25) + 's" aria-hidden="true">›</i>' : "") +
        '<div class="ac-no" style="animation-delay:' + (i * .25) + 's"><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>';
    }).join("") + '</div>';
  }
  function barra(n, tot, cor) { var p = tot ? Math.round(n * 100 / tot) : 0; return '<div class="ac-barra" style="--c:' + cor + '"><i style="width:' + p + '%"></i></div>'; }

  /* ---------- telas ---------- */
  function indice() {
    var f = totalFeitos(), px = proxima();
    var h = '<section class="ac-hero"><div class="ac-hero-t"><small>CURSOS GRÁTIS COM A SUA CONTA BW</small><h1>BW ACADEMIA IA</h1>' +
      '<p>Aprenda a usar IA no seu negócio, nas redes, nas automações e nos vídeos — com aulas curtas e o botão para fazer na hora, dentro da BW.</p>' +
      '<div class="ac-prog"><b>' + f + ' de ' + TOTAL + ' aulas</b>' + barra(f, TOTAL, "#E8B54A") + '</div>' +
      (px ? '<a class="bw-btn pri ac-cont" href="#a=' + px.id + '">' + (f ? "▶ CONTINUAR: " : "▶ COMEÇAR: ") + esc(px.t) + '</a>'
          : '<p class="ac-ok">🏅 Você concluiu todas as trilhas. Baixe os certificados em cada uma.</p>') +
      ' <a class="bw-btn ac-canal" href="' + YT + '" target="_blank" rel="noopener">▶ NOSSO CANAL NO YOUTUBE</a>' +
      '<p class="ac-mail">Dúvida ou sugestão de aula? <a href="mailto:brightwayhubpro@gmail.com">brightwayhubpro@gmail.com</a></p>' +
      '</div><div class="ac-hero-ic" aria-hidden="true">🎓</div></section>';
    h += '<div class="ac-trilhas">' + TR.map(function (t) {
      var n = feitosDa(t);
      return '<a class="ac-tr" href="#t=' + t.id + '" style="--c:' + t.cor + '"><span class="ic">' + t.ic + '</span><b>' + esc(t.nome) + '</b>' +
        '<small>' + esc(t.f) + '</small>' + barra(n, t.aulas.length, t.cor) +
        '<em>' + (n === t.aulas.length ? "✓ CONCLUÍDA" : n + " de " + t.aulas.length + " aulas") + '</em></a>';
    }).join("") + '</div>';
    if (!USER) h += aviso();
    return h;
  }
  function aviso() {
    return '<div class="ac-login"><b>🔒 Entre com a sua conta BW para fazer as aulas</b><p>É grátis. O seu progresso fica salvo na conta e aparece no celular e no computador.</p>' +
      '<a class="bw-btn pri" href="login.html?app=academia&volta=' + encodeURIComponent("academia.html" + location.hash) + '">ENTRAR OU CRIAR CONTA</a></div>';
  }
  function trilha(t) {
    var n = feitosDa(t), fim = n === t.aulas.length;
    var h = '<button class="ac-voltar" type="button" data-ir="">‹ TODAS AS TRILHAS</button>' +
      '<section class="ac-cab" style="--c:' + t.cor + '"><span class="ic">' + t.ic + '</span><div><small>TRILHA</small><h1>' + esc(t.nome) + '</h1><p>' + esc(t.f) + '</p>' +
      barra(n, t.aulas.length, t.cor) + '<em>' + n + ' de ' + t.aulas.length + ' aulas concluídas</em></div></section>';
    h += '<ol class="ac-aulas">' + t.aulas.map(function (a) {
      return '<li><a href="#a=' + a.id + '" class="ac-li' + (feito(a.id) ? " feito" : "") + '" style="--c:' + t.cor + '"><span class="n">' + (feito(a.id) ? "✓" : a.n) + '</span>' +
        '<span class="tx"><b>' + esc(a.t) + '</b><small>' + esc(a.r) + '</small></span><span class="mt">' + (a.p ? "▶ PRINCIPAL · " : "") + a.min + ' min</span></a></li>';
    }).join("") + '</ol>';
    h += '<div class="ac-cert' + (fim ? " on" : "") + '" style="--c:' + t.cor + '"><b>🏅 Certificado da trilha</b><p>' +
      (fim ? "Parabéns! Baixe o seu certificado." : "Conclua as " + t.aulas.length + " aulas para liberar o certificado.") + '</p>' +
      (fim ? '<button class="bw-btn pri" type="button" data-cert="' + t.id + '">⬇ BAIXAR CERTIFICADO</button>' : "") + '</div>';
    return h;
  }
  /* Vídeo do YouTube rodando DENTRO da plataforma (13/12): miniatura primeiro; o player (youtube-nocookie) só carrega no toque. */
  function ytId(u) {
    var m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u || "");
    return m ? m[1] : "";
  }
  function aula(a) {
    var t = TRILHA_DE[a.id], i = t.aulas.indexOf(a), ant = t.aulas[i - 1], prox = t.aulas[i + 1];
    var h = '<button class="ac-voltar" type="button" data-ir="t=' + t.id + '">‹ ' + esc(t.nome.toUpperCase()) + '</button>' +
      '<section class="ac-cab ac-cab-aula" style="--c:' + t.cor + '"><span class="ic">' + t.ic + '</span><div><small>AULA ' + a.n + ' DE ' + t.aulas.length + (a.p ? " · PRINCIPAL" : "") + ' · ' + a.min + ' MIN</small>' +
      '<h1>' + esc(a.t) + '</h1><p>' + esc(a.r) + '</p></div></section>';
    if (!USER) return h + aviso();
    if (a.v) {
      var yid = ytId(a.v);
      h += yid
        ? '<button type="button" class="ac-yplay" data-yt="' + yid + '" aria-label="Assistir a vídeo-aula"><img src="https://i.ytimg.com/vi/' + yid + '/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></button>' +
          '<a class="ac-ytl" href="https://www.youtube.com/watch?v=' + yid + '" target="_blank" rel="noopener">Abrir no YouTube ›</a>'
        : /^https:\/\//.test(a.v) ? '<video class="ac-video" controls playsinline preload="metadata" src="' + esc(a.v) + '"></video>' : "";
    }
    if (!a.v && t.vid) h += '<div class="ac-vbreve">🎬 A vídeo-aula desta ferramenta chega em breve. Enquanto isso, veja o texto abaixo.</div>';
    if (!a.v) h += '<a class="ac-ytl" href="' + YT + '" target="_blank" rel="noopener">▶ Tutoriais completos em vídeo no nosso canal do YouTube</a>';
    h += fluxo(a.fl, t.cor);
    h += '<div class="ac-texto">' + a.x.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div>';
    if (a.ex) h += '<div class="ac-ex"><div class="ruim"><small>✕ PEDIDO VAGO</small><p>' + esc(a.ex.ruim) + '</p></div><div class="bom"><small>✓ PEDIDO COM CONTEXTO</small><p>' + esc(a.ex.bom) + '</p></div></div>';
    if (a.pr) h += '<div class="ac-pr" style="--c:' + t.cor + '"><small>PEDIDO PRONTO — troque o que está entre [colchetes]</small><p id="acPr">' + esc(a.pr) + '</p><button class="bw-btn" type="button" data-copiar="1">⧉ COPIAR PEDIDO</button></div>';
    if (a.ps) h += '<div class="ac-faca" style="--c:' + t.cor + '"><h2>FAÇA AGORA NA BW</h2><ol>' + a.ps.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ol>' +
      (a.app ? '<a class="bw-btn pri" href="' + esc(a.app[1]) + '">' + esc(a.app[0].toUpperCase()) + ' ›</a>' : "") + '</div>';
    if (a.q) h += '<div class="ac-quiz" id="acQuiz" style="--c:' + t.cor + '"><h2>TESTE RÁPIDO</h2><p>' + esc(a.q.p) + '</p>' +
      a.q.o.map(function (o, k) { return '<button type="button" class="ac-op" data-op="' + k + '">' + esc(o) + '</button>'; }).join("") + '<p class="ac-res" id="acRes" aria-live="polite"></p></div>';
    h += '<div class="ac-fim">' + (feito(a.id)
        ? '<button class="bw-btn" type="button" data-desfazer="' + a.id + '">✓ AULA CONCLUÍDA · desfazer</button>'
        : '<button class="bw-btn pri" type="button" data-concluir="' + a.id + '" data-bw-salvar="1">✓ CONCLUÍ ESTA AULA</button>') +
      '<div class="ac-nav">' + (ant ? '<a href="#a=' + ant.id + '">‹ ' + esc(ant.t) + '</a>' : "<span></span>") +
      (prox ? '<a href="#a=' + prox.id + '">' + esc(prox.t) + ' ›</a>' : '<a href="#t=' + t.id + '">Fim da trilha ›</a>') + '</div></div>';
    return h;
  }

  function desenhar() {
    var box = $("acTela"); if (!box) return;
    var m = /#(t|a)=([\w-]+)/.exec(location.hash), h;
    if (m && m[1] === "a" && AULA[m[2]]) h = aula(AULA[m[2]]);
    else if (m && m[1] === "t") { var t = TR.filter(function (x) { return x.id === m[2]; })[0]; h = t ? trilha(t) : indice(); }
    else h = indice();
    box.innerHTML = h;
  }

  /* ---------- certificado (PNG feito no aparelho) ---------- */
  function certificado(t) {
    var W = 1600, H = 1130, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d"), g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0B1222"); g.addColorStop(1, "#142544"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#E8B54A"; c.lineWidth = 6; c.strokeRect(40, 40, W - 80, H - 80);
    c.strokeStyle = t.cor; c.lineWidth = 2; c.strokeRect(62, 62, W - 124, H - 124);
    c.textAlign = "center"; c.fillStyle = "#E8B54A"; c.font = "800 34px Inter, Arial, sans-serif"; c.fillText("BW ACADEMIA IA · BRIGHTWAY", W / 2, 170);
    c.fillStyle = "#F5F1EA"; c.font = "900 92px Inter, Arial, sans-serif"; c.fillText("CERTIFICADO", W / 2, 300);
    c.font = "500 34px Inter, Arial, sans-serif"; c.fillStyle = "#C9D3E6"; c.fillText("Certificamos que", W / 2, 400);
    var nome = (USER && USER.nome) || "Aluno BW";
    c.fillStyle = "#FFFFFF"; var fs = 80; c.font = "800 " + fs + "px Inter, Arial, sans-serif";
    while (c.measureText(nome).width > W - 300 && fs > 40) { fs -= 4; c.font = "800 " + fs + "px Inter, Arial, sans-serif"; }
    c.fillText(nome, W / 2, 510);
    c.fillStyle = "#C9D3E6"; c.font = "500 34px Inter, Arial, sans-serif"; c.fillText("concluiu a trilha", W / 2, 600);
    c.fillStyle = t.cor; c.font = "900 66px Inter, Arial, sans-serif"; c.fillText(t.ic + "  " + t.nome.toUpperCase(), W / 2, 700);
    c.fillStyle = "#C9D3E6"; c.font = "500 30px Inter, Arial, sans-serif";
    c.fillText(t.aulas.length + " aulas · " + t.aulas.reduce(function (s, a) { return s + a.min; }, 0) + " minutos de conteúdo", W / 2, 770);
    var d = new Date(), dt = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
    c.fillText("Emitido em " + dt, W / 2, 940);
    c.fillStyle = "#E8B54A"; c.font = "800 26px Inter, Arial, sans-serif"; c.fillText("audioevideobw-eng.github.io", W / 2, 1000);
    cv.toBlob(function (b) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "certificado-bw-" + t.id + ".png";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      if (window.BWAviso) BWAviso("🏅 Certificado baixado");
    }, "image/png");
  }

  /* ---------- toques ---------- */
  document.addEventListener("click", function (e) {
    var y = e.target.closest("[data-yt]");
    if (y) {
      var id = y.getAttribute("data-yt"); if (!/^[\w-]{11}$/.test(id)) return;
      var f = document.createElement("iframe");
      f.className = "ac-yframe"; f.title = "Vídeo-aula";
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      y.replaceWith(f); return;
    }
    var b = e.target.closest("[data-ir],[data-concluir],[data-desfazer],[data-op],[data-copiar],[data-cert]"); if (!b) return;
    if (b.hasAttribute("data-ir")) { location.hash = b.getAttribute("data-ir"); return; }
    if (b.dataset.concluir) {
      var id = b.dataset.concluir, t = TRILHA_DE[id]; marcar(id, true); desenhar();
      var fim = feitosDa(t) === t.aulas.length;
      var msg = fim ? "🏅 Trilha concluída! Certificado liberado" : "✓ Aula concluída";
      if (window.BWConcluir && BWConcluir.festa) try { BWConcluir.festa(document.querySelector(".ac-fim"), msg); } catch (x) { }
      else if (window.BWAviso) BWAviso(msg);
      return;
    }
    if (b.dataset.desfazer) { marcar(b.dataset.desfazer, false); desenhar(); return; }
    if (b.dataset.cert) { var tt = TR.filter(function (x) { return x.id === b.dataset.cert; })[0]; if (tt) certificado(tt); return; }
    if (b.dataset.copiar) {
      var txt = ($("acPr") || {}).textContent || "";
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { if (window.BWAviso) BWAviso("⧉ Pedido copiado"); },
        function () { if (window.BWAviso) BWAviso.erro("Não deu para copiar — selecione o texto"); });
      return;
    }
    if (b.hasAttribute("data-op")) {
      var m = /#a=([\w-]+)/.exec(location.hash), a = m && AULA[m[1]]; if (!a) return;
      var k = +b.dataset.op, certo = k === a.q.c;
      document.querySelectorAll("#acQuiz .ac-op").forEach(function (o, j) { o.classList.toggle("certo", j === a.q.c && certo); o.classList.toggle("errado", j === k && !certo); });
      $("acRes").textContent = certo ? "✓ Isso mesmo!" : "Quase — releia o texto acima e tente de novo.";
    }
  });
  window.addEventListener("hashchange", function () { desenhar(); window.scrollTo(0, 0); });
  window.addEventListener("bw-dados", desenhar);
  window.addEventListener("storage", function (e) { if (e.key === LS) desenhar(); });

  (async function () {
    try {
      var sb = window.BWSync && BWSync.cliente(); var s = sb ? await sb.auth.getSession() : null;
      var u = s && s.data && s.data.session && s.data.session.user;
      if (u) { var md = u.user_metadata || {}; USER = { id: u.id, email: u.email, nome: md.full_name || md.name || (u.email || "").split("@")[0] }; }
    } catch (e) { }
    desenhar();
  })();
  desenhar();
  window.BWAcademia = { ler: ler, marcar: marcar, total: TOTAL, trilhas: TR, logado: function () { return !!USER; } };
})();
