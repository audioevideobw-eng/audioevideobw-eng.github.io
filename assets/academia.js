/* BW ACADEMIA IA — PLATAFORMA DE ENSINO (01/12/2026; plano de estudo, perfil, tarefas e ajuda em 13/12/2026, pedido do dono).
   Progresso na CONTA (chave acad_progresso em CHAVES do bw-sync, gravado com antesDeSalvar):
     { feitos:{aula:ts}, tarefas:{aula:ts}, quiz:{aula:1}, dias:["AAAA-MM-DD"], perfil:{foto, objetivo, tempo, cursos:[ids]}, t }
   Catálogo, cursos, tarefas e dúvidas vêm de assets/academia-aulas.js. A pergunta à IA mora em assets/academia-ajuda.js (este arquivo não chama IA).
   Endereços: academia.html (plano) · #c=CURSO · #t=TRILHA · #a=AULA · #perfil. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  var TR = window.BWAcademiaAulas || [], CURSOS = window.BWAcademiaCursos || [], OBJ = window.BWAcademiaObjetivos || [];
  var TAREFA = window.BWAcademiaTarefas || {}, DUV = window.BWAcademiaDuvidas || {};
  var AULA = {}, TRILHA_DE = {}, TRILHA = {}, CURSO_DE = {};
  TR.forEach(function (t) { TRILHA[t.id] = t; t.aulas.forEach(function (a, i) { AULA[a.id] = a; TRILHA_DE[a.id] = t; a.n = i + 1; }); });
  CURSOS.forEach(function (c) { c.trilhas.forEach(function (tid) { CURSO_DE[tid] = c; }); });
  var TOTAL = Object.keys(AULA).length;
  var CHAVE = "acad_progresso", LS = "bw_" + CHAVE + "_v1";
  var USER = null;
  var YT = "https://www.youtube.com/channel/UC18zm8sQxqiCTjPJpKrsbLg";

  /* ---------- progresso ---------- */
  function ler() {
    var v = null; try { v = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) { }
    if (!v || typeof v !== "object") v = {};
    v.feitos = v.feitos || {}; v.tarefas = v.tarefas || {}; v.quiz = v.quiz || {}; v.dias = Array.isArray(v.dias) ? v.dias : []; v.perfil = v.perfil || {};
    return v;
  }
  function gravar(v) {
    v.t = Date.now();
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(CHAVE, 1, v); } catch (e) { }
    try { localStorage.setItem(LS, JSON.stringify(v)); } catch (e) { if (window.BWAviso) BWAviso.erro("Sem espaço no aparelho para salvar"); }
  }
  function hoje() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function estudou(v) { var h = hoje(); if (v.dias.indexOf(h) < 0) { v.dias.push(h); v.dias = v.dias.slice(-120); } }
  function sequencia() {
    var d = ler().dias, set = {}; d.forEach(function (x) { set[x] = 1; });
    var dt = new Date(), n = 0;
    var dia = function (x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
    if (!set[dia(dt)]) dt.setDate(dt.getDate() - 1);   /* ainda vale se estudou ontem */
    while (set[dia(dt)]) { n++; dt.setDate(dt.getDate() - 1); }
    return n;
  }
  function feito(id) { return !!ler().feitos[id]; }
  function marcar(id, sim) { var v = ler(); if (sim) { v.feitos[id] = Date.now(); estudou(v); } else delete v.feitos[id]; gravar(v); }
  function feitosDa(t) { return t.aulas.filter(function (a) { return feito(a.id); }).length; }
  /* EM BREVE (18/12/2026, dono: "tarja de em breve nos cursos… deixe só as aulas bônus e curiosidades das redes sociais… indisponível"):
     só as trilhas em ABERTAS ficam abertas; as outras mostram a tarja EM BREVE, não abrem e somem do plano, da próxima aula e do certificado.
     Para reabrir um curso: pôr o id da trilha aqui. */
  var ABERTAS = { pratica: 1 };
  function aberta(tid) { return !!(ABERTAS[tid] || window.BW_AC_TODAS === true); } /* BW_AC_TODAS: só o teste usa, para provar os cursos fechados */
  function aulaAberta(a) { var t = a && TRILHA_DE[a.id]; return !!(t && aberta(t.id)); }
  function cursoAberto(c) { return c.trilhas.some(aberta); }
  function emBreve() {
    return '<button class="ac-voltar" type="button" data-ir="">‹ ' + (USER ? "MEU PLANO" : "TODOS OS CURSOS") + '</button>' +
      '<section class="ac-breve-pg"><span class="ac-tarja">EM BREVE</span><h1>Este curso chega em breve</h1>' +
      '<p>Estamos gravando as aulas. Enquanto isso, as aulas bônus e as curiosidades das nossas redes estão abertas.</p>' +
      '<a class="bw-btn pri" href="#t=pratica">▶ VER AS AULAS BÔNUS</a></section>';
  }
  function aulasDoCurso(c) { var l = []; c.trilhas.forEach(function (tid) { if (TRILHA[tid] && aberta(tid)) l = l.concat(TRILHA[tid].aulas); }); return l; }
  function feitosDoCurso(c) { return aulasDoCurso(c).filter(function (a) { return feito(a.id); }).length; }
  function totalFeitos() { return Object.keys(ler().feitos).filter(function (k) { return AULA[k]; }).length; }
  function meusCursos() {
    var p = ler().perfil, ids = Array.isArray(p.cursos) && p.cursos.length ? p.cursos : CURSOS.map(function (c) { return c.id; });
    return CURSOS.filter(function (c) { return ids.indexOf(c.id) >= 0; });
  }
  function perfilOk() { var p = ler().perfil; return !!(p.objetivo && p.tempo && Array.isArray(p.cursos) && p.cursos.length); }
  function proxima() {
    var cs = USER ? meusCursos() : CURSOS;
    for (var i = 0; i < cs.length; i++) { var l = aulasDoCurso(cs[i]); for (var j = 0; j < l.length; j++) if (!feito(l[j].id)) return l[j]; }
    return null;
  }

  /* ---------- tarefas (conferidas na conta quando dá) ---------- */
  function contar(k) {
    try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "null"); if (Array.isArray(v)) return v.length; if (v && typeof v === "object") return Object.keys(v).length; } catch (e) { }
    return 0;
  }
  function tarefaAuto(id) {
    var tf = TAREFA[id]; if (!tf) return false;
    if (tf.perfil) return perfilOk();
    return !!(tf.k && tf.k.some(function (k) { return contar(k) > 0; }));
  }
  function tarefaFeita(id) { return !TAREFA[id] || !!ler().tarefas[id] || tarefaAuto(id); }
  function tarefasFeitas() { return Object.keys(TAREFA).filter(function (id) { return !!ler().tarefas[id] || tarefaAuto(id); }).length; }
  function proximaTarefa() {
    var cs = USER ? meusCursos() : CURSOS;
    for (var i = 0; i < cs.length; i++) { var l = aulasDoCurso(cs[i]); for (var j = 0; j < l.length; j++) if (TAREFA[l[j].id] && !tarefaFeita(l[j].id)) return l[j]; }
    return null;
  }
  /* tarefa automática que acabou de ficar pronta: grava na hora (vale como estudo do dia) */
  function sincTarefas() {
    var v = ler(), mudou = false;
    Object.keys(TAREFA).forEach(function (id) { if (!v.tarefas[id] && tarefaAuto(id)) { v.tarefas[id] = Date.now(); mudou = true; } });
    if (mudou && USER) { estudou(v); gravar(v); }
  }

  /* ---------- medalhas ---------- */
  function medalhas() {
    var v = ler(), seq = sequencia(), f = totalFeitos(), tf = tarefasFeitas();
    var l = [
      { ic: "🙂", t: "Perfil completo", ok: perfilOk() },
      { ic: "▶", t: "Primeira aula", ok: f >= 1 },
      { ic: "✅", t: "Primeira tarefa", ok: tf >= 1 },
      { ic: "🔥", t: "3 dias seguidos", ok: seq >= 3 },
      { ic: "⚡", t: "7 dias seguidos", ok: seq >= 7 },
      { ic: "📚", t: "10 aulas", ok: f >= 10 }
    ];
    CURSOS.forEach(function (c) { var n = aulasDoCurso(c).length; l.push({ ic: c.ic, t: c.nome, ok: n > 0 && feitosDoCurso(c) === n }); });
    return l;
  }

  /* ---------- pedaços ---------- */
  function fluxo(fl, cor) {
    if (!fl || !fl.length) return "";
    return '<div class="ac-fluxo" style="--c:' + cor + '" aria-label="Ilustração do passo a passo">' + fl.map(function (f, i) {
      return (i ? '<i class="ac-seta" style="animation-delay:' + (i * .25) + 's" aria-hidden="true">›</i>' : "") +
        '<div class="ac-no" style="animation-delay:' + (i * .25) + 's"><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></div>';
    }).join("") + '</div>';
  }
  function barra(n, tot, cor) { var p = tot ? Math.round(n * 100 / tot) : 0; return '<div class="ac-barra" style="--c:' + cor + '"><i style="width:' + p + '%"></i></div>'; }
  function pct(n, t) { return t ? Math.round(n * 100 / t) : 0; }
  function avatar(p, nome) {
    return p.foto ? '<img class="ac-foto" src="' + esc(p.foto) + '" alt="">'
      : '<span class="ac-foto ac-foto-ini" aria-hidden="true">' + esc(((nome || "?").trim()[0] || "?").toUpperCase()) + '</span>';
  }
  function cartaoTrilha(t) {
    if (!aberta(t.id)) return '<div class="ac-tr ac-breve" aria-disabled="true" style="--c:' + t.cor + '"><span class="ac-tarja">EM BREVE</span><span class="ic">' + t.ic + '</span><b>' + esc(t.nome) + '</b>' +
      '<small>' + esc(t.f) + '</small><em>INDISPONÍVEL · ' + t.aulas.length + ' aulas</em></div>';
    var n = feitosDa(t);
    return '<a class="ac-tr" href="#t=' + t.id + '" style="--c:' + t.cor + '"><span class="ic">' + t.ic + '</span><b>' + esc(t.nome) + '</b>' +
      '<small>' + esc(t.f) + '</small>' + barra(n, t.aulas.length, t.cor) +
      '<em>' + (n === t.aulas.length ? "✓ CONCLUÍDA" : n + " de " + t.aulas.length + " aulas") + '</em></a>';
  }
  function blocoCurso(c) {
    var l = aulasDoCurso(c), n = feitosDoCurso(c);
    return '<section class="ac-curso" style="--c:' + c.cor + '"><div class="ac-curso-cab"><span class="ic">' + c.ic + '</span><div><small>CURSO</small>' +
      '<h2>' + esc(c.nome) + '</h2><p>' + esc(c.f) + '</p></div>' + (cursoAberto(c) ? '<b class="ac-pct">' + pct(n, l.length) + '%</b></div>' + barra(n, l.length, c.cor) : '<span class="ac-tarja">EM BREVE</span></div>') +
      '<div class="ac-trilhas">' + c.trilhas.map(function (tid) { return TRILHA[tid] ? cartaoTrilha(TRILHA[tid]) : ""; }).join("") + '</div>' + (cursoAberto(c) && c.trilhas.every(aberta) ? blocoCert(c) : "") + '</section>';
  }
  function certPronto(c) { var l = aulasDoCurso(c), v = ler(); return l.length > 0 && l.every(function (a) { return v.feitos[a.id] && (!a.q || v.quiz[a.id]); }); }
  function cargaHoras(c) { var min = aulasDoCurso(c).reduce(function (s, a) { return s + a.min * 2; }, 0); return Math.max(1, Math.round(min / 60)); }
  function blocoCert(c) {
    if (!USER) return "";
    var ok = certPronto(c), l = aulasDoCurso(c), v = ler(), faltaQ = l.filter(function (a) { return a.q && !v.quiz[a.id]; }).length;
    return '<div class="ac-cert' + (ok ? " on" : "") + '"><b>🏅 Certificado do curso</b><p>' +
      (ok ? "Parabéns! Curso livre com " + cargaHoras(c) + " h (aulas + tarefas)." : "Conclua as " + l.length + " aulas" + (faltaQ ? " e acerte os testes rápidos" : "") + " para liberar.") + '</p>' +
      (ok ? '<button class="bw-btn pri" type="button" data-cert="' + c.id + '">⬇ BAIXAR CERTIFICADO</button>' : "") + '</div>';
  }
  /* Certificado de CURSO LIVRE (13/12): emitido pela BRIGHTWAY, com a logo; sem "MEC" nem "diploma";
     carga horária = 2× o tempo das aulas (aula + tarefa). Desenhado no aparelho (canvas), A4 deitado. */
  function certificado(c) {
    var logo = new Image();
    logo.onload = function () { desenharCert(c, logo); };
    logo.onerror = function () { desenharCert(c, null); };
    logo.src = "icons/brightway-logo-web.png";
  }
  /* logo clara (letras creme) virada para fundo branco: letras pretas, estrada dourada como está */
  function logoEscura(logo) {
    var w = logo.naturalWidth, h = logo.naturalHeight, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    var x = cv.getContext("2d"); x.drawImage(logo, 0, 0);
    try {
      var d = x.getImageData(0, 0, w, h), p = d.data;
      for (var i = 0; i < p.length; i += 4) {
        var r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        if (mx - mn < 40) {
          var px = (i / 4) % w;
          if (px > w * .79 && px < w * .89) { p[i] = 232; p[i + 1] = 181; p[i + 2] = 74; }   /* brilho da estrela no "A" → dourado */
          else { p[i] = p[i + 1] = p[i + 2] = 17; }   /* letras creme → preto */
        }
      }
      x.putImageData(d, 0, 0);
    } catch (e) { }
    return cv;
  }
  function desenharCert(c, logo) {
    var W = 2000, H = 1414, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var x = cv.getContext("2d"), OURO = "#C9972E", OURO2 = "#E8B54A", PRETO = "#111111", CINZA = "#5B5B5B";
    var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#EEF2F7");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.globalAlpha = .06; x.strokeStyle = OURO; x.lineWidth = 1;
    for (var i = -H; i < W; i += 34) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); }
    x.restore();
    x.fillStyle = PRETO; x.fillRect(0, 0, W, 22); x.fillRect(0, H - 22, W, 22);
    x.strokeStyle = PRETO; x.lineWidth = 6; x.strokeRect(50, 50, W - 100, H - 100);
    x.strokeStyle = OURO; x.lineWidth = 2.5; x.strokeRect(72, 72, W - 144, H - 144);
    [[72, 72, 1, 1], [W - 72, 72, -1, 1], [72, H - 72, 1, -1], [W - 72, H - 72, -1, -1]].forEach(function (k) {
      x.save(); x.translate(k[0], k[1]); x.scale(k[2], k[3]); x.strokeStyle = OURO; x.lineWidth = 5;
      x.beginPath(); x.moveTo(0, 120); x.lineTo(0, 0); x.lineTo(120, 0); x.stroke();
      x.fillStyle = PRETO; x.beginPath(); x.moveTo(26, 10); x.lineTo(37, 26); x.lineTo(26, 42); x.lineTo(15, 26); x.closePath(); x.fill();
      x.restore();
    });
    x.textAlign = "center"; x.textBaseline = "alphabetic";
    if (logo) { var lg0 = logoEscura(logo), lw = 1080, lh = lw * logo.naturalHeight / logo.naturalWidth; x.drawImage(lg0, (W - lw) / 2, 150, lw, lh); }
    else { x.fillStyle = PRETO; x.font = "300 90px Inter, Arial, sans-serif"; x.fillText("B R I G H T W A Y", W / 2, 240); }
    var esp = function (t, y, font, cor, ls) { x.font = font; x.fillStyle = cor; if ("letterSpacing" in x) { x.letterSpacing = ls + "px"; x.fillText(t, W / 2 + ls / 2, y); x.letterSpacing = "0px"; } else x.fillText(t, W / 2, y); };
    esp("BW ACADEMIA IA", 330, "800 30px Inter, Arial, sans-serif", OURO, 12);
    esp("CERTIFICADO DE CONCLUSÃO", 435, "900 74px Inter, Arial, sans-serif", PRETO, 6);
    x.font = "500 34px Inter, Arial, sans-serif"; x.fillStyle = CINZA; x.fillText("Certificamos que", W / 2, 520);
    var nome = (USER && USER.nome) || "Aluno BW", fs = 104;
    x.font = "italic 700 " + fs + "px Georgia, 'Times New Roman', serif";
    while (x.measureText(nome).width > W - 420 && fs > 48) { fs -= 4; x.font = "italic 700 " + fs + "px Georgia, 'Times New Roman', serif"; }
    x.fillStyle = PRETO; x.fillText(nome, W / 2, 640);
    var lg = x.createLinearGradient(W / 2 - 440, 0, W / 2 + 440, 0); lg.addColorStop(0, "rgba(201,151,46,0)"); lg.addColorStop(.5, OURO); lg.addColorStop(1, "rgba(201,151,46,0)");
    x.fillStyle = lg; x.fillRect(W / 2 - 440, 670, 880, 3);
    x.font = "500 34px Inter, Arial, sans-serif"; x.fillStyle = CINZA; x.fillText("concluiu com aproveitamento o curso livre", W / 2, 745);
    esp(c.nome.toUpperCase(), 835, "900 64px Inter, Arial, sans-serif", OURO, 3);
    x.font = "500 30px Inter, Arial, sans-serif"; x.fillStyle = CINZA;
    x.fillText(aulasDoCurso(c).length + " aulas com tarefas práticas e testes · carga horária de " + cargaHoras(c) + (cargaHoras(c) === 1 ? " hora" : " horas"), W / 2, 900);
    var d = new Date(), dt = String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
    /* selo */
    var sx = W / 2, sy = 1085;
    x.save(); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 20; x.shadowOffsetY = 6;
    var sg = x.createRadialGradient(sx - 30, sy - 30, 10, sx, sy, 112); sg.addColorStop(0, "#F7D58A"); sg.addColorStop(1, "#B5822A");
    x.fillStyle = sg; x.beginPath(); x.arc(sx, sy, 108, 0, Math.PI * 2); x.fill(); x.restore();
    x.strokeStyle = PRETO; x.lineWidth = 3; x.beginPath(); x.arc(sx, sy, 90, 0, Math.PI * 2); x.stroke();
    x.fillStyle = PRETO; x.font = "900 19px Inter, Arial, sans-serif";
    var t1 = "BRIGHTWAY ★ CURSO LIVRE ★ ", passo = Math.PI * 2 / t1.length;   /* letras espalhadas na volta inteira */
    for (var q = 0; q < t1.length; q++) { x.save(); x.translate(sx, sy); x.rotate(q * passo); x.fillText(t1[q], 0, -65); x.restore(); }
    x.save(); x.translate(sx, sy); x.fillStyle = PRETO; x.beginPath();
    for (var k = 0; k < 8; k++) { var rr = k % 2 ? 9 : 30, an = k * Math.PI / 4 - Math.PI / 2; x.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    x.closePath(); x.fill(); x.restore();
    /* data e assinatura */
    x.strokeStyle = OURO; x.lineWidth = 2;
    x.beginPath(); x.moveTo(300, 1110); x.lineTo(720, 1110); x.moveTo(W - 720, 1110); x.lineTo(W - 300, 1110); x.stroke();
    x.textAlign = "center"; x.fillStyle = PRETO; x.font = "700 32px Inter, Arial, sans-serif";
    x.fillText(dt, 510, 1090); x.fillText("Brightway", W - 510, 1090);
    x.fillStyle = CINZA; x.font = "500 24px Inter, Arial, sans-serif";
    x.fillText("Data de emissão", 510, 1150); x.fillText("BW Academia IA", W - 510, 1150);
    x.fillStyle = "#7A7A7A"; x.font = "500 21px Inter, Arial, sans-serif";
    x.fillText("Curso livre, nos termos da Lei nº 9.394/1996 e do Decreto nº 5.154/2004. Não equivale a diploma de curso técnico ou superior.", W / 2, 1268);
    cv.toBlob(function (b) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "certificado-brightway-" + c.id + ".png";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      if (window.BWAviso) BWAviso("🏅 Certificado baixado");
    }, "image/png");
  }

  /* ---------- telas ---------- */
  function indice() {
    if (USER && !perfilOk()) return perfil(true);
    var px = proxima(), h = "";
    if (USER) {
      var p = ler().perfil, cs = meusCursos(), tot = 0, fe = 0;
      cs.forEach(function (c) { tot += aulasDoCurso(c).length; fe += feitosDoCurso(c); });
      var ob = OBJ.filter(function (o) { return o.id === p.objetivo; })[0], seq = sequencia(), md = medalhas(), mdOk = md.filter(function (m) { return m.ok; }).length;
      var pt = proximaTarefa();
      h += '<section class="ac-plano"><div class="ac-plano-eu">' + avatar(p, USER.nome) + '<div><small>MEU PLANO DE ESTUDO</small><h1>' + esc(USER.nome) + '</h1>' +
        '<p>' + (ob ? ob.ic + " " + esc(ob.t) : "") + (p.tempo ? " · " + esc(p.tempo) + " por semana" : "") + '</p>' +
        '<button class="ac-link" type="button" data-ir="perfil">✎ MEU PERFIL</button></div></div>' +
        '<div class="ac-plano-n"><div><b>' + pct(fe, tot) + '%</b><small>do plano</small></div><div><b>🔥 ' + seq + '</b><small>' + (seq === 1 ? "dia seguido" : "dias seguidos") + '</small></div>' +
        '<div><b>' + tarefasFeitas() + '</b><small>tarefas feitas</small></div><div><b>🏅 ' + mdOk + '</b><small>medalhas</small></div></div>' +
        barra(fe, tot, "#E8B54A") + '<em class="ac-plano-c">' + fe + ' de ' + tot + ' aulas dos seus cursos</em>' +
        '<div class="ac-plano-bt">' + (px ? '<a class="bw-btn pri ac-cont" href="#a=' + px.id + '">' + (fe ? "▶ CONTINUAR: " : "▶ COMEÇAR: ") + esc(px.t) + '</a>'
          : '<p class="ac-ok">🏅 Você concluiu todos os cursos do seu plano.</p>') +
        (pt ? '<a class="ac-prox-t" href="#a=' + pt.id + '"><small>PRÓXIMA TAREFA</small><span>' + esc(TAREFA[pt.id].t) + '</span></a>' : "") + '</div></section>';
      h += '<div class="ac-med">' + md.map(function (m) { return '<span class="ac-m' + (m.ok ? " ok" : "") + '" title="' + esc(m.t) + (m.ok ? "" : " — ainda não") + '"><i>' + m.ic + '</i>' + esc(m.t) + '</span>'; }).join("") + '</div>';
      h += faixaGuias();
      h += cs.map(blocoCurso).join("");
      var outros = CURSOS.filter(function (c) { return cs.indexOf(c) < 0; });
      if (outros.length) h += '<h2 class="ac-sub">OUTROS CURSOS</h2>' + outros.map(blocoCurso).join("");
    } else {
      h += '<section class="ac-hero"><div class="ac-hero-t"><small>CONTEÚDO ABERTO · SEM CADASTRO</small><h1>BW ACADEMIA IA</h1>' +
        '<p>Aprenda a usar IA no seu negócio, nas redes e nos vídeos com aulas curtas e uma tarefa prática em cada uma. <b>As aulas bônus e as curiosidades das nossas redes estão abertas; os cursos completos chegam em breve.</b> Criar conta é opcional.</p>' +
        '<a class="bw-btn pri ac-cont" href="#t=pratica">▶ VER AS AULAS BÔNUS</a>' +
        ' <a class="bw-btn ac-canal" href="' + YT + '" target="_blank" rel="noopener">▶ NOSSO CANAL NO YOUTUBE</a>' +
        ((MATS().length || GUIAS().length) ? ' <a class="bw-btn ac-mats" href="materiais.html?m=todos">📄 MATERIAIS E GUIAS</a>' : "") +
        '</div><div class="ac-hero-ic" aria-hidden="true">🎓</div></section>';
      h += faixaGuias();
      h += aviso();
      h += CURSOS.map(blocoCurso).join("");
    }
    h += '<p class="ac-mail">Dúvida ou sugestão de aula? <a href="mailto:brightwayhubpro@gmail.com">brightwayhubpro@gmail.com</a> · <a href="' + YT + '" target="_blank" rel="noopener">canal no YouTube</a></p>';
    return h;
  }
  /* Sem conta, TODO o material fica aberto (decisão do dono, 13/12). A conta é opcional e o convite diz claramente o que ela acrescenta. */
  function convite() {
    return '<div class="ac-login"><b>Quer guardar o seu progresso? (opcional)</b><p>As aulas abertas, os vídeos, os pedidos prontos e as dúvidas não pedem conta — você estuda sem cadastro. ' +
      'Com uma conta BW você ganha: plano de estudo com a sua evolução, tarefas marcadas, certificado ao concluir um curso e perguntas à IA da BW. E conhece o app inteiro: empresa, casa, marketing e ferramentas.</p>' +
      '<a class="bw-btn pri" href="login.html?app=academia&volta=' + encodeURIComponent("academia.html" + location.hash) + '">CRIAR CONTA OU ENTRAR</a> ' +
      '<a class="bw-btn" href="academia.html#a=co-1">COMO A BW FUNCIONA</a></div>';
  }
  function aviso() { return convite(); }
  /* PERFIL: foto, objetivo, tempo e cursos (primeira vez = boas-vindas) */
  var RASC = null;
  function perfil(primeira) {
    if (!USER) return aviso();
    var p = ler().perfil;
    if (!RASC) RASC = { foto: p.foto || "", objetivo: p.objetivo || "", tempo: p.tempo || "", cursos: Array.isArray(p.cursos) ? p.cursos.slice() : [] };
    var r = RASC;
    var h = (primeira ? "" : '<button class="ac-voltar" type="button" data-ir="">‹ MEU PLANO</button>') +
      '<section class="ac-perfil"><small>' + (primeira ? "BEM-VINDO À BW ACADEMIA IA" : "MEU PERFIL") + '</small><h1>' + (primeira ? "Vamos montar o seu plano de estudo" : "Ajuste o seu plano") + '</h1>' +
      '<div class="ac-pf-foto">' + avatar(r, USER.nome) + '<div><b>' + esc(USER.nome) + '</b>' +
      '<label class="bw-btn ac-up">📷 ' + (r.foto ? "TROCAR FOTO" : "COLOCAR FOTO") + '<input type="file" accept="image/*" id="acFoto"></label>' +
      (r.foto ? ' <button class="ac-link" type="button" data-pf-tirafoto="1">tirar foto</button>' : "") + '</div></div>' +
      '<h2>1 · Qual é o seu objetivo?</h2><div class="ac-opcoes">' + OBJ.map(function (o) {
        return '<button type="button" class="ac-opc' + (r.objetivo === o.id ? " sel" : "") + '" data-pf-obj="' + o.id + '"><i>' + o.ic + '</i>' + esc(o.t) + '</button>';
      }).join("") + '</div>' +
      '<h2>2 · Quanto tempo você tem por semana?</h2><div class="ac-opcoes">' + ["30 min", "1 hora", "2 horas ou mais"].map(function (t) {
        return '<button type="button" class="ac-opc' + (r.tempo === t ? " sel" : "") + '" data-pf-tempo="' + t + '"><i>⏱</i>' + t + '</button>';
      }).join("") + '</div>' +
      '<h2>3 · Quais cursos você quer fazer?</h2><div class="ac-opcoes">' + CURSOS.map(function (c) {
        var n = aulasDoCurso(c).length, min = aulasDoCurso(c).reduce(function (s, a) { return s + a.min; }, 0);
        return '<button type="button" class="ac-opc ac-opc-c' + (r.cursos.indexOf(c.id) >= 0 ? " sel" : "") + '" data-pf-curso="' + c.id + '" style="--c:' + c.cor + '"><i>' + c.ic + '</i><span><b>' + esc(c.nome) + '</b><small>' + n + ' aulas · ' + min + ' min · ' + esc(c.f) + '</small></span></button>';
      }).join("") + '</div>' +
      (r.tempo && r.cursos.length ? '<p class="ac-dica">' + previsao(r) + '</p>' : "") +
      '<button class="bw-btn pri" type="button" data-pf-salvar="1" data-bw-salvar="1"' + (r.objetivo && r.tempo && r.cursos.length ? "" : " disabled") + '>✓ ' + (primeira ? "MONTAR MEU PLANO" : "SALVAR") + '</button>' +
      '<p class="bw-msg" id="acPfMsg">' + (r.objetivo && r.tempo && r.cursos.length ? "" : "Escolha o objetivo, o tempo e pelo menos 1 curso.") + '</p></section>';
    return h;
  }
  function previsao(r) {
    var min = 0; CURSOS.forEach(function (c) { if (r.cursos.indexOf(c.id) >= 0) min += aulasDoCurso(c).reduce(function (s, a) { return s + a.min; }, 0); });
    var porSem = { "30 min": 30, "1 hora": 60, "2 horas ou mais": 120 }[r.tempo] || 60;
    var sem = Math.max(1, Math.ceil(min * 2 / porSem));   /* aula + tarefa ≈ 2× o tempo da aula */
    return "📅 Com " + r.tempo + " por semana, você termina em cerca de " + sem + (sem === 1 ? " semana" : " semanas") + " (aulas + tarefas).";
  }
  function fotoPequena(file) {
    return new Promise(function (res, rej) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var L = 192, s = Math.min(img.naturalWidth, img.naturalHeight), cv = document.createElement("canvas"); cv.width = cv.height = L;
        cv.getContext("2d").drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, L, L);
        URL.revokeObjectURL(url); var q = .82, d = cv.toDataURL("image/jpeg", q);
        while (d.length > 36000 && q > .4) { q -= .1; d = cv.toDataURL("image/jpeg", q); }
        res(d);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error("imagem")); };
      img.src = url;
    });
  }

  function curso(c) {
    return '<button class="ac-voltar" type="button" data-ir="">‹ ' + (USER ? "MEU PLANO" : "TODOS OS CURSOS") + '</button>' + blocoCurso(c);
  }
  function trilha(t) {
    var n = feitosDa(t), c = CURSO_DE[t.id];
    var h = '<button class="ac-voltar" type="button" data-ir="">‹ ' + (USER ? "MEU PLANO" : "TODOS OS CURSOS") + '</button>' +
      '<section class="ac-cab" style="--c:' + t.cor + '"><span class="ic">' + t.ic + '</span><div><small>' + (c ? "CURSO " + esc(c.nome.toUpperCase()) + " · " : "") + 'TRILHA</small><h1>' + esc(t.nome) + '</h1><p>' + esc(t.f) + '</p>' +
      barra(n, t.aulas.length, t.cor) + '<em>' + n + ' de ' + t.aulas.length + ' aulas concluídas</em></div></section>';
    /* trilha em que toda aula já tem capa: galeria (27/12, dono); as outras seguem em lista até ganharem as delas */
    if (t.aulas.every(function (a) { return window.BWCapas.capaDaAula(a); })) return h + window.BWCapas.grade(t.aulas.map(function (a) {
      return window.BWCapas.peca({ href: "#a=" + a.id, t: a.t, capa: window.BWCapas.capaDaAula(a), foco: window.BWCapas.focoDaAula(a), cor: t.cor, cls: "ac-li-capa", ok: feito(a.id), selo: "▶ AULA " + a.n + " · " + a.min + " MIN" });
    }));
    h += '<ol class="ac-aulas">' + t.aulas.map(function (a) {
      var tk = TAREFA[a.id];
      return '<li><a href="#a=' + a.id + '" class="ac-li' + (feito(a.id) ? " feito" : "") + '" style="--c:' + t.cor + '"><span class="n">' + (feito(a.id) ? "✓" : a.n) + '</span>' +
        '<span class="tx"><b>' + esc(a.t) + '</b><small>' + esc(a.r || "") + '</small>' + (tk ? '<small class="ac-li-t">' + (tarefaFeita(a.id) ? "✅" : "☐") + ' Tarefa: ' + esc(tk.t) + '</small>' : "") + '</span>' +
        '<span class="mt">' + (a.p ? "▶ PRINCIPAL · " : "") + a.min + ' min</span></a></li>';
    }).join("") + '</ol>';
    return h;
  }
  function ytId(u) {
    var m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u || "");
    return m ? m[1] : "";
  }
  function blocoTarefa(a, t) {
    var tk = TAREFA[a.id]; if (!tk) return "";
    if (!USER) return '<div class="ac-tarefa" style="--c:' + t.cor + '"><h2>✅ SUA TAREFA</h2><p>' + esc(tk.t) + '</p>' +
      (a.app ? '<a class="bw-btn" href="' + esc(a.app[1]) + '">' + esc(a.app[0].toUpperCase()) + ' ›</a>' : "") + '</div>';
    var ok = tarefaFeita(a.id), auto = tarefaAuto(a.id);
    return '<div class="ac-tarefa' + (ok ? " ok" : "") + '" style="--c:' + t.cor + '"><h2>✅ SUA TAREFA</h2><p>' + esc(tk.t) + '</p>' +
      (ok ? '<b class="ac-tok">✓ Tarefa feita' + (auto ? " — o app conferiu na sua conta" : "") + '</b>' +
            (!auto && ler().tarefas[a.id] ? ' <button class="ac-link" type="button" data-tdesf="' + a.id + '">desfazer</button>' : "")
          : (tk.k || tk.perfil ? '<small>O app confere sozinho quando aparecer na sua conta.</small> ' : "") +
            (tk.perfil ? '<button class="bw-btn pri" type="button" data-ir="perfil">✎ ABRIR MEU PERFIL</button>'
              : (a.app ? '<a class="bw-btn" href="' + esc(a.app[1]) + '">' + esc(a.app[0].toUpperCase()) + ' ›</a> ' : "") +
                (tk.k ? "" : '<button class="bw-btn pri" type="button" data-tfiz="' + a.id + '" data-bw-salvar="1">✓ FIZ A TAREFA</button>'))) + '</div>';
  }
  function blocoDuvidas(a, t) {
    var l = (DUV[t.id] || []).concat(DUV.geral || []); if (!l.length) return "";
    return '<div class="ac-duv" style="--c:' + t.cor + '"><h2>💬 TIRE SUA DÚVIDA</h2>' + l.map(function (d, i) {
      var pr = d.pr ? d.pr.replace(/\[AULA\]/g, a.t) : "";
      return '<details class="ac-dv"><summary>' + esc(d.p) + '</summary><p>' + esc(d.r) + '</p>' +
        (d.l && d.l[1] ? '<a class="ac-link" href="' + esc(d.l[1]) + '">' + esc(d.l[0]) + ' ›</a>' : "") +
        (pr ? '<div class="ac-dv-pr"><small>PEDIDO PRONTO PARA COLAR NA IA</small><p id="acDvPr' + i + '">' + esc(pr) + '</p><button class="bw-btn" type="button" data-copiar="acDvPr' + i + '">⧉ COPIAR</button></div>' : "") + '</details>';
    }).join("") +
      (!USER ? '<div class="ac-perg"><b>Não achou?</b><small>Com a conta BW você pode perguntar para a IA da BW aqui mesmo, ou escreva para brightwayhubpro@gmail.com.</small></div>' : "") +
      (!USER ? "" : '<div class="ac-perg"><b>Não achou? Pergunte para a IA da BW</b><small>Ela já sabe de qual aula você está falando. Usa o limite diário de IA da sua conta.</small>' +
      '<textarea id="acPerg" rows="3" maxlength="600" placeholder="Ex.: não entendi como colocar a fonte no pedido"></textarea>' +
      '<button class="bw-btn pri" type="button" data-perguntar="' + a.id + '">💬 PERGUNTAR</button><div class="ac-resp" id="acResp" aria-live="polite"></div></div>') + '</div>';
  }
  /* materiais em PDF da equipe de marketing (assets/academia-materiais.js); só caminhos materiais/*.pdf ou https …pdf */
  /* GUIAS E PROMPTS (13/12, pedido do marketing): material de post que não é aula — faixa própria no alto da Academia, fácil de achar. */
  var FMT = { "Guia": "🧭", "Prompts": "💬", "Checklist": "✅" };
  function GUIAS() { return (window.BWMateriais || []).filter(function (m) { return m && m.id && /^[a-z0-9-]{1,60}$/i.test(m.id) && !m.aula && FMT[m.formato]; }); }
  function faixaGuias() {
    /* 27/12 (dono): capas em pé com o título, como a galeria de Reels — guias primeiro, depois todos os materiais já publicados */
    var G = window.BWCapas, g = GUIAS(), ids = {}; g.forEach(function (m) { ids[m.id] = 1; });
    var todos = g.concat(MATS().filter(function (m) { return !ids[m.id]; })); if (!todos.length) return "";
    return '<section class="ac-guias"><div class="ac-guias-c"><h2>📚 MATERIAIS PARA BAIXAR</h2><a href="materiais.html?m=todos">Ver todos ›</a></div>' +
      '<p>Guias, prompts e PDFs. Toque na capa, abra e baixe, sem cadastro.</p>' + G.grade(todos.map(function (m) {
        var pronto = typeof m.pdf === "string" && /\.pdf$/i.test(m.pdf), t = m.aula && TRILHA_DE[m.aula];
        return G.peca({ href: "materiais.html?m=" + encodeURIComponent(m.id), t: m.t || m.id, capa: m.capa, foco: m.foco, ic: m.ic || (t ? t.ic : FMT[m.formato]), cor: t ? t.cor : "#E8B54A", cls: ids[m.id] ? "ac-guia" : "ac-matc",
          selo: pronto ? (m.kit ? "⬇ KIT + PDF" : "⬇ PDF" + (m.pags ? " · " + (+m.pags) + " pág." : "")) : "CHEGA EM BREVE" });
      }), true) + '</section>';
  }
  function MATS() { return (window.BWMateriais || []).filter(function (m) { return m && m.id && typeof m.pdf === "string" && (/^materiais\/[a-z0-9][a-z0-9._-]*\.pdf$/i.test(m.pdf) || /^https:\/\/[^\s"'<>]+\.pdf$/i.test(m.pdf)); }); }
  function aula(a) {
    var t = TRILHA_DE[a.id], i = t.aulas.indexOf(a), ant = t.aulas[i - 1], prox = t.aulas[i + 1];
    var h = '<button class="ac-voltar" type="button" data-ir="t=' + t.id + '">‹ ' + esc(t.nome.toUpperCase()) + '</button>' +
      '<section class="ac-cab ac-cab-aula" style="--c:' + t.cor + '"><span class="ic">' + t.ic + '</span><div><small>AULA ' + a.n + ' DE ' + t.aulas.length + (a.p ? " · PRINCIPAL" : "") + ' · ' + a.min + ' MIN</small>' +
      '<h1>' + esc(a.t) + '</h1><p>' + esc(a.r || "") + '</p></div></section>';
    if (a.v) {
      var yid = ytId(a.v);
      h += yid
        ? '<button type="button" class="ac-yplay" data-yt="' + yid + '" aria-label="Assistir a vídeo-aula"><img src="https://i.ytimg.com/vi/' + yid + '/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></button>' +
          '<a class="ac-ytl" href="https://www.youtube.com/watch?v=' + yid + '" target="_blank" rel="noopener">Abrir no YouTube ›</a>'
        : /^(https:\/\/|materiais\/[a-z0-9][a-z0-9._-]*\.mp4$)/i.test(a.v) ? '<video class="ac-video" controls playsinline preload="metadata" src="' + esc(a.v) + '"></video>' : "";
    }
    MATS().filter(function (m) { return m.aula === a.id; }).forEach(function (mt) {
      h += '<div class="ac-mat" style="--c:' + t.cor + '"><span>📄</span><div><b>' + esc(mt.t && mt.t !== a.t ? "PDF: " + mt.t.toUpperCase() : "MATERIAL DESTA AULA EM PDF") + '</b><small>' + esc(mt.d || "Guia para baixar, sem cadastro.") + '</small></div>' +
        '<a class="bw-btn pri" href="' + esc(mt.pdf) + '" download="brightway-' + esc(String(mt.id).replace(/[^a-z0-9-]/gi, "")) + '.pdf">⬇ BAIXAR</a></div>';
    });
    if (!a.v && (t.vid || a.vb)) h += '<div class="ac-vbreve">🎬 A vídeo-aula ' + (t.vid ? "desta ferramenta " : "") + 'chega em breve. Enquanto isso, veja o texto abaixo.</div>';
    h += fluxo(a.fl, t.cor);
    h += '<div class="ac-texto">' + (a.x || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div>';
    if (a.ex) h += '<div class="ac-ex"><div class="ruim"><small>✕ PEDIDO VAGO</small><p>' + esc(a.ex.ruim) + '</p></div><div class="bom"><small>✓ PEDIDO COM CONTEXTO</small><p>' + esc(a.ex.bom) + '</p></div></div>';
    if (a.pr) h += '<div class="ac-pr" style="--c:' + t.cor + '"><small>PEDIDO PRONTO — troque o que está entre [colchetes]</small><p id="acPr">' + esc(a.pr) + '</p><button class="bw-btn" type="button" data-copiar="acPr">⧉ COPIAR PEDIDO</button></div>';
    if (a.ps) h += '<div class="ac-faca" style="--c:' + t.cor + '"><h2>FAÇA AGORA NA BW</h2><ol>' + a.ps.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ol>' +
      (a.app ? '<a class="bw-btn pri" href="' + esc(a.app[1]) + '">' + esc(a.app[0].toUpperCase()) + ' ›</a>' : "") + '</div>';
    h += blocoTarefa(a, t);
    if (a.q) h += '<div class="ac-quiz" id="acQuiz" style="--c:' + t.cor + '"><h2>TESTE RÁPIDO</h2><p>' + esc(a.q.p) + '</p>' +
      a.q.o.map(function (o, k) { return '<button type="button" class="ac-op" data-op="' + k + '">' + esc(o) + '</button>'; }).join("") + '<p class="ac-res" id="acRes" aria-live="polite">' + (ler().quiz[a.id] ? "✓ Você já acertou este teste." : "") + '</p></div>';
    h += blocoDuvidas(a, t);
    var navA = '<div class="ac-nav">' + (ant ? '<a href="#a=' + ant.id + '">‹ ' + esc(ant.t) + '</a>' : "<span></span>") +
      (prox ? '<a href="#a=' + prox.id + '">' + esc(prox.t) + ' ›</a>' : '<a href="#t=' + t.id + '">Fim da trilha ›</a>') + '</div>';
    if (!USER) return h + '<div class="ac-fim">' + convite() + navA + '</div>';
    var podeConcluir = tarefaFeita(a.id);
    h += '<div class="ac-fim">' + (feito(a.id)
        ? '<button class="bw-btn" type="button" data-desfazer="' + a.id + '">✓ AULA CONCLUÍDA · desfazer</button>'
        : '<button class="bw-btn pri" type="button" data-concluir="' + a.id + '" data-bw-salvar="1"' + (podeConcluir ? "" : " disabled") + '>✓ CONCLUÍ ESTA AULA</button>' +
          (podeConcluir ? "" : '<p class="bw-msg">Faça a tarefa da aula para concluir.</p>')) +
      navA + '</div>';
    return h;
  }

  function desenhar() {
    var box = $("acTela"); if (!box) return;
    if (USER) sincTarefas();
    var m = /#(c|t|a)=([\w-]+)/.exec(location.hash), h;
    if (/^#perfil/.test(location.hash)) h = perfil(!perfilOk() && !ler().perfil.objetivo);
    else if (m && m[1] === "a" && AULA[m[2]]) h = aulaAberta(AULA[m[2]]) ? aula(AULA[m[2]]) : emBreve();
    else if (m && m[1] === "t" && TRILHA[m[2]]) h = aberta(m[2]) ? trilha(TRILHA[m[2]]) : emBreve();
    else if (m && m[1] === "c") { var c = CURSOS.filter(function (x) { return x.id === m[2]; })[0]; h = c ? curso(c) : indice(); }
    else h = indice();
    box.innerHTML = h;
    [].forEach.call(document.querySelectorAll(".bv-criar"), function (b) { b.hidden = !!USER; }); /* quem já tem conta não vê "criar" */
  }

  /* ---------- toques ---------- */
  document.addEventListener("change", function (e) {
    if (e.target.id !== "acFoto" || !e.target.files || !e.target.files[0]) return;
    var f = e.target.files[0];
    fotoPequena(f).then(function (d) { RASC.foto = d; desenhar(); }, function () { if (window.BWAviso) BWAviso.erro("Não deu para abrir essa foto"); });
  });
  document.addEventListener("click", function (e) {
    var y = e.target.closest("[data-yt]");
    if (y) {
      var yid = y.getAttribute("data-yt"); if (!/^[\w-]{11}$/.test(yid)) return;
      var f = document.createElement("iframe");
      f.className = "ac-yframe"; f.title = "Vídeo-aula";
      f.src = "https://www.youtube-nocookie.com/embed/" + yid + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      y.replaceWith(f); return;
    }
    var b = e.target.closest("[data-ir],[data-concluir],[data-desfazer],[data-op],[data-copiar],[data-tfiz],[data-tdesf],[data-cert],[data-perguntar],[data-pf-obj],[data-pf-tempo],[data-pf-curso],[data-pf-salvar],[data-pf-tirafoto]"); if (!b) return;
    if (b.hasAttribute("data-ir")) { var alvo = b.getAttribute("data-ir"); if (alvo === "perfil") RASC = null; location.hash = alvo; return; }
    if (b.dataset.pfObj) {
      RASC.objetivo = b.dataset.pfObj;
      if (!RASC.cursos.length) { var o = OBJ.filter(function (x) { return x.id === RASC.objetivo; })[0]; RASC.cursos = o ? o.cursos.slice() : []; }
      desenhar(); return;
    }
    if (b.dataset.pfTempo) { RASC.tempo = b.dataset.pfTempo; desenhar(); return; }
    if (b.dataset.pfCurso) { var id0 = b.dataset.pfCurso, k0 = RASC.cursos.indexOf(id0); if (k0 >= 0) RASC.cursos.splice(k0, 1); else RASC.cursos.push(id0); desenhar(); return; }
    if (b.dataset.pfTirafoto) { RASC.foto = ""; desenhar(); return; }
    if (b.dataset.pfSalvar) {
      var v = ler(), primeira = !v.perfil.objetivo;
      v.perfil = { foto: RASC.foto || "", objetivo: RASC.objetivo, tempo: RASC.tempo, cursos: CURSOS.map(function (c) { return c.id; }).filter(function (id) { return RASC.cursos.indexOf(id) >= 0; }) };
      estudou(v); gravar(v); RASC = null;
      if (window.BWAviso) BWAviso(primeira ? "✓ Plano montado" : "✓ Perfil salvo");
      location.hash = ""; desenhar(); window.scrollTo(0, 0); return;
    }
    if (b.dataset.tfiz) { var vv = ler(); vv.tarefas[b.dataset.tfiz] = Date.now(); estudou(vv); gravar(vv); desenhar(); if (window.BWAviso) BWAviso("✅ Tarefa feita"); return; }
    if (b.dataset.tdesf) { var vd = ler(); delete vd.tarefas[b.dataset.tdesf]; gravar(vd); desenhar(); return; }
    if (b.dataset.concluir) {
      var id = b.dataset.concluir, t = TRILHA_DE[id], c = CURSO_DE[t.id];
      if (!tarefaFeita(id)) { if (window.BWAviso) BWAviso.erro("Faça a tarefa da aula primeiro"); return; }
      marcar(id, true); desenhar();
      var fimC = c && feitosDoCurso(c) === aulasDoCurso(c).length;
      var msg = fimC ? "🏅 Curso concluído: " + c.nome : feitosDa(t) === t.aulas.length ? "🏅 Trilha concluída" : "✓ Aula concluída";
      if (window.BWConcluir && BWConcluir.festa) try { BWConcluir.festa(document.querySelector(".ac-fim"), msg); } catch (x) { }
      else if (window.BWAviso) BWAviso(msg);
      return;
    }
    if (b.dataset.cert) { var cc = CURSOS.filter(function (x) { return x.id === b.dataset.cert; })[0]; if (cc && certPronto(cc)) certificado(cc); return; }
    if (b.dataset.desfazer) { marcar(b.dataset.desfazer, false); desenhar(); return; }
    if (b.dataset.copiar) {
      var txt = ($(b.dataset.copiar) || {}).textContent || "";
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { if (window.BWAviso) BWAviso("⧉ Copiado"); },
        function () { if (window.BWAviso) BWAviso.erro("Não deu para copiar — selecione o texto"); });
      return;
    }
    if (b.dataset.perguntar) {
      var a0 = AULA[b.dataset.perguntar], q = (($("acPerg") || {}).value || "").trim(), out = $("acResp");
      if (!a0 || !out) return;
      if (q.length < 4) { out.textContent = "Escreva a sua dúvida."; return; }
      if (!window.BWAcademiaAjuda) { out.textContent = "A ajuda da IA não carregou. Recarregue a página."; return; }
      b.disabled = true; out.textContent = "⏳ Pensando…";
      BWAcademiaAjuda.perguntar(a0, TRILHA_DE[a0.id], q).then(function (r) {
        b.disabled = false; out.textContent = r.texto || r.erro || "Sem resposta agora.";
        out.classList.toggle("erro", !r.texto);
      });
      return;
    }
    if (b.hasAttribute("data-op")) {
      var m = /#a=([\w-]+)/.exec(location.hash), a = m && AULA[m[1]]; if (!a) return;
      var k = +b.dataset.op, certo = k === a.q.c;
      document.querySelectorAll("#acQuiz .ac-op").forEach(function (o, j) { o.classList.toggle("certo", j === a.q.c && certo); o.classList.toggle("errado", j === k && !certo); });
      $("acRes").textContent = certo ? "✓ Isso mesmo!" : "Quase — releia o texto acima e tente de novo.";
      if (certo && USER) { var vq = ler(); if (!vq.quiz[a.id]) { vq.quiz[a.id] = 1; gravar(vq); } }
    }
  });
  window.addEventListener("hashchange", function () { if (!/^#perfil/.test(location.hash)) RASC = null; desenhar(); window.scrollTo(0, 0); });
  window.addEventListener("bw-dados", function () { if (!/^#perfil/.test(location.hash)) desenhar(); });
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
  window.BWAcademia = { ler: ler, marcar: marcar, total: TOTAL, trilhas: TR, cursos: CURSOS, logado: function () { return !!USER; },
    tarefaFeita: tarefaFeita, sequencia: sequencia, medalhas: medalhas, totalFeitos: totalFeitos };
})();
