/* REDES SOCIAIS — tela (13/12/2026, Claude). Só desenha e chama o núcleo (assets/redes.js → BWRedes).
   FREE: lança à mão (＋ POST, ＋ NÚMEROS DO MÊS). PRO: 📋 COLAR RELATÓRIO → a IA lê → prévia com caixinhas → ✓ LANÇAR (nada antes do toque).
   Tudo o que vem dos dados ou da IA entra na tela por esc(). */
(function () {
  "use strict";
  var R = window.BWRedes, $ = function (id) { return document.getElementById(id); };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* 13/12: AVISAR o mural das conexões direto do post (regra 400: o app só avisa; ninguém curte nem comenta por ninguém) */
  async function avisarMural(id) {
    var M = window.BWMural, p = (R.posts ? R.posts() : []).filter(function (x) { return String(x.id) === String(id); })[0];
    if (!p) return; if (!M) { aviso("Entre na conta para avisar as conexões", 1); return; }
    if (!M.linkOk(p.link)) { aviso("O link precisa ser de Instagram, YouTube, TikTok ou Facebook", 1); return; }
    if (!confirm("Avisar as suas conexões deste post?\n\nElas veem o link e o título no mural por 3 dias. Ninguém curte nem comenta sozinho.")) return;
    try { await M.criar("post", p.link, p.titulo || ""); aviso("✓ Conexões avisadas"); } catch (e) { aviso(M.msg(String((e && e.message) || "")), 1); }
  }
  function aviso(t, erro) { try { if (window.BWAviso) { erro ? BWAviso.erro(t) : BWAviso(t); return; } } catch (e) { } }
  function ui(k, p) { try { var v = localStorage.getItem("ui_redes_" + k); return v == null ? p : JSON.parse(v); } catch (e) { return p; } }
  function uiSet(k, v) { try { localStorage.setItem("ui_redes_" + k, JSON.stringify(v)); } catch (e) { } }
  var E = { rede: ui("rede", ""), per: ui("per", "90"), met: ui("met", "seguidores"), ord: ui("ord", "data"), todos: false };
  if (E.rede && R.NOMES.indexOf(E.rede) < 0) E.rede = "";
  var PER = [["mes", "ESTE MÊS"], ["30", "30 DIAS"], ["90", "90 DIAS"], ["ano", "ESTE ANO"], ["tudo", "TUDO"]];
  var MET = [["seguidores", "SEGUIDORES"], ["alcance", "ALCANCE"], ["views", "VISUALIZAÇÕES"], ["interacoes", "INTERAÇÕES"]];
  var ROT = { views: "VISUALIZ.", alcance: "ALCANCE", curtidas: "CURTIDAS", comentarios: "COMENT.", compart: "COMPART.", salvos: "SALVOS", seguidores: "SEGUIDORES", interacoes: "INTERAÇÕES" };
  var NOME = { views: "Visualizações", alcance: "Alcance", curtidas: "Curtidas", comentarios: "Comentários", compart: "Compartilhamentos", salvos: "Salvos", seguidores: "Seguidores", interacoes: "Interações" };
  function cor(rd) { var r = R.REDES.filter(function (x) { return x.id === rd; })[0]; return r ? r.cor : "#8794a8"; }
  function sig(rd) { var r = R.REDES.filter(function (x) { return x.id === rd; })[0]; return '<span class="rs-sig" style="--c:' + cor(rd) + '">' + (r ? r.sig : "?") + "</span>"; }
  function br(d) { return /^\d{4}-\d\d-\d\d$/.test(d || "") ? d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4) : ""; }
  function rotMes(m) { var n = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]; return /^\d{4}-\d\d$/.test(m || "") ? n[+m.slice(5) - 1] + "/" + m.slice(2, 4) : m; }
  function ehPro() { return R.podeColar(); }   /* quem pode colar o relatório (hoje: só PRO — chave COLAR_SO_PRO no redes.js) */

  function dados() { var d = { posts: R.posts(), meses: R.meses().filter(function (m) { return R.NOMES.indexOf(m.rede) > -1; }) }; d.exemplo = !d.posts.length && !d.meses.length; if (d.exemplo) { var x = R.exemplo(); d.posts = x.posts; d.meses = x.meses; } return d; }

  function chips() {
    $("rsRedes").innerHTML = '<button type="button" class="bw-btn' + (!E.rede ? " on" : "") + '" data-rede="">TODAS</button>' + R.REDES.map(function (r) { return '<button type="button" class="bw-btn' + (E.rede === r.id ? " on" : "") + '" data-rede="' + r.id + '" style="--c:' + r.cor + '"><i></i>' + r.id.toUpperCase() + "</button>"; }).join("");
    $("rsPer").innerHTML = PER.map(function (p) { return '<button type="button" class="bw-btn' + (E.per === p[0] ? " on" : "") + '" data-per="' + p[0] + '">' + p[1] + "</button>"; }).join("");
  }

  function grafico(c, D) {
    var ms = c.mesesSerie, redes = (E.rede ? [E.rede] : R.NOMES).filter(function (rd) { return c.meses.some(function (m) { return m.rede === rd && R.num(m[E.met]) > 0; }); });
    var h = '<div class="rs-chips" style="margin-bottom:8px">' + MET.map(function (m) { return '<button type="button" class="bw-btn' + (E.met === m[0] ? " on" : "") + '" data-met="' + m[0] + '">' + m[1] + "</button>"; }).join("") + "</div>";
    if (!ms.length || !redes.length) return h + '<div class="rs-vazio">Sem números do mês para mostrar aqui. Toque em <b>＋ NÚMEROS DO MÊS</b> e lance o mês passado — com 2 ou 3 meses a linha mostra a tendência.</div>';
    var W = 640, H = 230, L = 52, B = 26, T = 14, Rg = 16, vals = [];
    c.meses.forEach(function (m) { if (ms.indexOf(m.mes) > -1 && redes.indexOf(m.rede) > -1) vals.push(R.num(m[E.met])); });
    var max = Math.max.apply(null, vals.concat([1])), ordem = Math.pow(10, Math.floor(Math.log10(max))), topo = Math.ceil(max / ordem) * ordem;
    var x = function (i) { return ms.length === 1 ? (L + W - Rg) / 2 : L + (W - L - Rg) * i / (ms.length - 1); }, y = function (v) { return T + (H - T - B) * (1 - v / topo); };
    var s = '<div class="rs-leg">' + redes.map(function (rd) { return '<span><i style="background:' + cor(rd) + '"></i>' + rd + "</span>"; }).join("") + '</div><svg class="rs-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + NOME[E.met] + ' por mês">';
    for (var g = 0; g <= 4; g++) { var v = topo * g / 4, yy = y(v); s += '<line x1="' + L + '" x2="' + (W - Rg) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--m-linha,rgba(140,160,200,.2))"/><text x="' + (L - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + R.fmt(v) + "</text>"; }
    ms.forEach(function (m, i) { s += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + rotMes(m) + "</text>"; });
    redes.forEach(function (rd) {
      var pts = ms.map(function (m, i) { var r = c.meses.filter(function (k) { return k.mes === m && k.rede === rd; })[0]; return r && R.num(r[E.met]) > 0 ? [x(i), y(R.num(r[E.met])), R.num(r[E.met])] : null; });
      var d = "", ant = false; pts.forEach(function (pt) { if (!pt) { ant = false; return; } d += (ant ? "L" : "M") + pt[0].toFixed(1) + "," + pt[1].toFixed(1); ant = true; });
      s += '<path d="' + d + '" fill="none" stroke="' + cor(rd) + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
      pts.forEach(function (pt) { if (pt) s += '<circle cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="4" fill="' + cor(rd) + '"><title>' + rd + ": " + R.fmt(pt[2]) + "</title></circle>"; });
      var u = pts.filter(Boolean).pop(); if (u && redes.length === 1) s += '<text x="' + Math.min(u[0] + 7, W - 2).toFixed(1) + '" y="' + (u[1] - 8).toFixed(1) + '" text-anchor="' + (u[0] > W - 70 ? "end" : "start") + '" style="fill:var(--m-texto2,#C9D4E8)">' + R.fmt(u[2]) + "</text>";
    });
    return h + s + "</svg>";
  }

  function cartaoPost(p, ex) {
    var t = R.taxa(p), n = R.CAMPOS_POST.filter(function (k) { return p[k] !== "" && p[k] != null; }).slice(0, 8);
    return '<div class="rs-post" data-bw-card="' + esc(p.id) + '"><div class="rs-post-t">' + sig(p.rede) + "<div><b>" + esc(p.titulo) + "</b><small>" + esc(br(p.data)) + (p.formato ? " · " + esc(p.formato) : "") + " · " + esc(p.rede) + "</small></div>" +
      (p.link ? '<a class="rs-mini" href="' + esc(p.link) + '" target="_blank" rel="noopener" aria-label="Abrir o post">↗</a>' : "") +
      (ex || !p.link || !/^https:\/\//i.test(p.link) ? "" : '<button type="button" class="rs-mini" data-mural="' + esc(p.id) + '" aria-label="Avisar minhas conexões deste post" title="Avisar minhas conexões (mural)">📣</button>') +
      (ex ? "" : '<button type="button" class="rs-mini" data-ed="' + esc(p.id) + '" aria-label="Alterar">✎</button><button type="button" class="rs-mini" data-del="' + esc(p.id) + '" aria-label="Excluir">✕</button>') + "</div>" +
      '<div class="rs-nums">' + n.map(function (k) { return "<span><small>" + ROT[k] + "</small>" + R.fmt(p[k]) + "</span>"; }).join("") + "</div>" +
      '<div class="rs-tx">Interações: <b>' + R.fmt(R.engaj(p)) + "</b>" + (t != null ? " · Engajamento: <b>" + R.pct(t) + "</b>" : "") + "</div></div>";
  }

  function render() {
    chips();
    var D = dados(), per = R.periodo(E.per), c = R.calcular(D, { rede: E.rede, per: per });
    $("rsEx").hidden = !D.exemplo;
    var h = "";
    function k(rot, val, sub, cls, corK) { return '<div class="rs-kpi" style="--c:' + (corK || "var(--m-dest,#E8B54A)") + '"><small>' + rot + "</small><b>" + val + "</b><span" + (cls ? ' class="' + cls + '"' : "") + ">" + sub + "</span></div>"; }
    function fonte(x) { return x.v ? (x.fonte === "mes" ? "dos números do mês" : "somando os posts") : "sem dado no período"; }
    h += '<div class="rs-kpis">' +
      k("SEGUIDORES", c.seguidores == null ? "—" : R.fmt(c.seguidores), c.cresc == null ? (c.seguidores == null ? "lance os números do mês" : "último mês lançado") : (c.cresc >= 0 ? "▲ " : "▼ ") + R.pct(Math.abs(c.cresc)) + " no último mês", c.cresc == null ? "" : (c.cresc >= 0 ? "up" : "dn"), E.rede ? cor(E.rede) : "") +
      k("ALCANCE", c.alcance.v ? R.fmt(c.alcance.v) : "—", fonte(c.alcance)) + k("VISUALIZAÇÕES", c.views.v ? R.fmt(c.views.v) : "—", fonte(c.views)) + k("INTERAÇÕES", c.interacoes.v ? R.fmt(c.interacoes.v) : "—", fonte(c.interacoes)) +
      k("ENGAJAMENTO MÉDIO", R.pct(c.taxaMedia), c.taxaMedia == null ? "precisa de posts com alcance" : "interações ÷ quem viu, por post") + k("POSTS NO PERÍODO", String(c.n), c.n ? (c.n === 1 ? "1 post lançado" : c.n + " posts lançados") : "nenhum post no período") + "</div>";
    var ds = R.dicas(c);
    if (ds.length) h += '<div class="rs-cx"><h3>O QUE ESTÁ FUNCIONANDO</h3><div class="rs-dicas">' + ds.map(function (d) { return '<div class="rs-dica ' + d.cls + '"><b>' + esc(d.t) + "</b><p>" + esc(d.p) + "</p></div>"; }).join("") + "</div></div>";
    if (!E.rede) h += '<div class="rs-cx"><h3>CADA REDE</h3><div class="rs-redes">' + R.NOMES.map(function (rd) { var x = c.porRede[rd] || {};
      return '<button type="button" class="rs-rede" data-rede="' + rd + '" style="--c:' + cor(rd) + '"><strong>' + sig(rd) + rd.toUpperCase() + "</strong><b>" + (x.seguidores ? R.fmt(x.seguidores) : "—") + "</b><span>" + (x.seguidores ? "seguidores" + (x.cresc != null ? " · " + (x.cresc >= 0 ? "+" : "−") + R.pct(Math.abs(x.cresc)) : "") : "sem números do mês") + " · " + (x.posts || 0) + (x.posts === 1 ? " post" : " posts") + "</span></button>"; }).join("") + "</div></div>";
    var fm = c.porFormato.slice(0, 7), mx = fm.length ? fm[0].engMedio || 1 : 1;
    h += '<div class="rs-duas"><div class="rs-cx"><h3>MÊS A MÊS</h3><div id="rsGraf">' + grafico(c, D) + '</div></div><div class="rs-cx"><h3>POR FORMATO · MÉDIA DE INTERAÇÕES</h3>' +
      (fm.length ? '<div class="rs-fmt">' + fm.map(function (f) { return "<div><p><b>" + esc(f.k) + "</b><span>" + R.fmt(f.engMedio) + " · " + f.n + (f.n === 1 ? " post" : " posts") + '</span></p><u><i style="width:' + Math.max(3, Math.round(f.engMedio / mx * 100)) + '%"></i></u></div>'; }).join("") + "</div>" : '<div class="rs-vazio">Lance posts com o formato (Reels, Carrossel, Vídeo…) para comparar.</div>') + "</div></div>";
    var ps = c.posts.slice().sort(E.ord === "views" ? function (a, b) { return R.num(b.views) - R.num(a.views); } : E.ord === "eng" ? function (a, b) { return R.engaj(b) - R.engaj(a); } : function (a, b) { return b.data.localeCompare(a.data); });
    h += '<div class="rs-cx"><h3>POSTS (' + ps.length + ')</h3><div class="rs-chips">' + [["data", "MAIS RECENTES"], ["views", "MAIS VISTOS"], ["eng", "MAIS INTERAÇÕES"]].map(function (o) { return '<button type="button" class="bw-btn' + (E.ord === o[0] ? " on" : "") + '" data-ord="' + o[0] + '">' + o[1] + "</button>"; }).join("") + "</div>" +
      (ps.length ? '<div class="rs-posts">' + (E.todos ? ps : ps.slice(0, 12)).map(function (p) { return cartaoPost(p, D.exemplo); }).join("") + "</div>" + (ps.length > 12 && !E.todos ? '<p style="text-align:center;margin:12px 0 0"><button type="button" class="bw-btn" id="rsTodos">VER TODOS (' + ps.length + ")</button></p>" : "")
        : '<div class="rs-vazio">Nenhum post neste período' + (E.rede ? " em " + E.rede : "") + ". Toque em <b>＋ POST</b> ou troque o período.</div>") + "</div>";
    var ms = c.meses.slice().reverse();
    if (!D.exemplo) h += '<div class="rs-cx"><h3 data-seta="rs_meses" data-seta-padrao="fechada">NÚMEROS DO MÊS LANÇADOS (' + ms.length + ")</h3><div>" + (ms.length ? '<ul class="rs-lista">' + ms.map(function (m) {
        return "<li>" + sig(m.rede) + "<span><b>" + esc(rotMes(m.mes)) + " · " + esc(m.rede) + "</b><small>" + R.CAMPOS_MES.filter(function (k) { return R.num(m[k]) > 0; }).map(function (k) { return NOME[k] + " " + R.fmt(m[k]); }).join(" · ") + '</small></span><button type="button" class="rs-mini" data-med="' + esc(m.id) + '" aria-label="Alterar">✎</button><button type="button" class="rs-mini" data-mdel="' + esc(m.id) + '" aria-label="Excluir">✕</button></li>'; }).join("") + "</ul>"
        : '<div class="rs-vazio">Nenhum mês lançado ainda.</div>') + "</div></div>";
    h += '<p class="rs-nota">Os números ficam na sua conta. <b>＋ NÚMEROS DO MÊS</b> guarda o total da conta em cada rede (seguidores, alcance…); <b>＋ POST</b> guarda o resultado de cada publicação. No plano PRO, <b>COLAR RELATÓRIO</b> lê o texto do relatório e preenche tudo para você conferir.</p>';
    $("rsCorpo").innerHTML = h;
    try { if (window.BWDobras && BWDobras.aplicar) BWDobras.aplicar($("rsCorpo")); } catch (e) { }
  }

  /* ---------- folha ---------- */
  function abrir(titulo, corpo, pe) { $("rsFolhaT").textContent = titulo; $("rsFolhaC").innerHTML = corpo; $("rsFolhaP").innerHTML = pe; $("rsFundo").hidden = false; document.documentElement.style.overflow = "hidden"; }
  function fechar() { $("rsFundo").hidden = true; document.documentElement.style.overflow = ""; LIDO = null; }
  function botoes(nome, lista, atual) { return '<div class="rs-chips" data-grupo="' + nome + '" style="flex-wrap:wrap;overflow:visible">' + lista.map(function (v) { var c = R.NOMES.indexOf(v) > -1 ? ' style="--c:' + cor(v) + '"' : ""; return '<button type="button" class="bw-btn' + (v === atual ? " on" : "") + '" data-val="' + esc(v) + '"' + c + ">" + (c ? "<i></i>" : "") + esc(v.toUpperCase()) + "</button>"; }).join("") + "</div>"; }
  function valor(nome) { var b = $("rsFolhaC").querySelector('[data-grupo="' + nome + '"] .on'); return b ? b.getAttribute("data-val") : ""; }
  function campoNum(id, rot, v) { return "<div><label for=\"" + id + '">' + rot + '</label><input id="' + id + '" inputmode="numeric" autocomplete="off" value="' + esc(v === "" || v == null ? "" : v) + '"></div>'; }
  var EDIT = null, LIDO = null;

  function folhaPost(p) {
    EDIT = p ? p.id : null; p = p || { rede: E.rede || "Instagram", data: R.hoje(), formato: "" };
    var red = R.REDES.filter(function (x) { return x.id === p.rede; })[0] || R.REDES[0];
    abrir(EDIT ? "ALTERAR POST" : "NOVO POST", "<label>Rede</label>" + botoes("rede", R.NOMES, p.rede) + "<label>Formato</label><div id=\"rsFmtBox\">" + botoes("formato", red.formatos, p.formato) + "</div>" +
      '<label for="rsTit">Título ou começo da legenda</label><input id="rsTit" maxlength="140" value="' + esc(p.titulo || "") + '" placeholder="Ex.: Bastidores da montagem do telão">' +
      '<div class="rs-g2"><div><label for="rsData">Data do post</label><input id="rsData" type="date" value="' + esc(p.data || R.hoje()) + '"></div><div><label for="rsLink">Link (opcional)</label><input id="rsLink" inputmode="url" value="' + esc(p.link || "") + '" placeholder="https://"></div></div>' +
      '<div class="rs-g3">' + campoNum("rs_views", "Visualizações", p.views) + campoNum("rs_alcance", "Alcance (contas)", p.alcance) + campoNum("rs_curtidas", "Curtidas", p.curtidas) + campoNum("rs_comentarios", "Comentários", p.comentarios) + campoNum("rs_compart", "Compartilh.", p.compart) + campoNum("rs_salvos", "Salvos", p.salvos) + "</div>" +
      '<p class="rs-nota">Preencha o que a rede mostrar; o que não tiver, deixe em branco. Os números ficam nas estatísticas (insights) de cada post.</p>',
      '<span class="rs-msg" id="rsMsg"></span><button type="button" class="bw-btn pri" id="rsSalvarPost">SALVAR POST</button>');
  }
  function folhaMes(m) {
    var d = new Date(); d.setMonth(d.getMonth() - 1); var pad = d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1);
    m = m || { rede: E.rede || "Instagram", mes: pad };
    abrir("NÚMEROS DO MÊS", "<label>Rede</label>" + botoes("rede", R.NOMES, m.rede) + '<label for="rsMes">Mês</label><input id="rsMes" type="month" value="' + esc(m.mes) + '">' +
      '<div class="rs-g2">' + campoNum("rm_seguidores", "Seguidores (no fim do mês)", m.seguidores) + campoNum("rm_alcance", "Alcance do mês", m.alcance) + campoNum("rm_views", "Visualizações do mês", m.views) + campoNum("rm_interacoes", "Interações do mês", m.interacoes) + "</div>" +
      '<p class="rs-nota">No YouTube, seguidores = inscritos. Lançar o mesmo mês de novo atualiza os números (o que ficar em branco continua como estava).</p>',
      '<span class="rs-msg" id="rsMsg"></span><button type="button" class="bw-btn pri" id="rsSalvarMes">SALVAR MÊS</button>');
  }
  function folhaColar(texto) {
    LIDO = null;
    if (!ehPro()) { abrir("COLAR RELATÓRIO", '<div class="rs-trava"><b>🔒 RECURSO DO PLANO PRO</b><p class="rs-nota">No PRO você cola aqui (ou na caixa do assistente) o relatório das suas redes — o texto que a sua equipe ou outra IA preparou — e os números do mês e de cada post são preenchidos para você só conferir e lançar.</p><p class="rs-nota">No seu plano, a página funciona completa lançando à mão: <b>＋ NÚMEROS DO MÊS</b> e <b>＋ POST</b>.</p></div>',
      '<span class="rs-msg"></span><a class="bw-btn pri" href="pro.html">CONHECER O PRO</a>'); return; }
    abrir("COLAR RELATÓRIO", '<p class="rs-nota">Cole o texto do relatório das redes (Instagram, YouTube, TikTok, Facebook). A IA lê só esse texto, separa os números do mês e os posts, e mostra tudo para você conferir. Nada é lançado antes do seu toque.</p><textarea id="rsTexto" placeholder="Cole aqui o relatório…">' + esc(texto || "") + "</textarea>",
      '<span class="rs-msg" id="rsMsg"></span><button type="button" class="bw-btn pri" id="rsLer">✨ LER O RELATÓRIO</button>');
  }
  function linhaNum(it, campos) { return campos.filter(function (k) { return it[k] !== "" && it[k] != null; }).map(function (k) { var v = NOME[k] + " " + R.fmt(it[k]); return it.conf.indexOf(k) > -1 ? "<u title=\"Não achei este número escrito assim no texto — confira\">" + esc(v) + "</u>" : esc(v); }).join(" · "); }
  function folhaPrevia() {
    var p = LIDO, h = "";
    if (p.cortado) h += '<div class="rs-faixa">O relatório era muito longo: li só o começo (12 mil letras). Cole o resto depois, em outra vez.</div>';
    if (p.conferir) h += '<div class="rs-faixa">' + p.conferir + (p.conferir === 1 ? " número sublinhado" : " números sublinhados") + ": não achei escrito desse jeito no texto. Confira antes de lançar (desmarque o item se estiver errado).</div>";
    if (p.mensal.length) h += "<label>Números do mês (" + p.mensal.length + ")</label>" + p.mensal.map(function (m, i) { return '<div class="rs-pv"><input type="checkbox" checked data-pm="' + i + '" aria-label="Lançar este item"><div>' + sig(m.rede) + " <b>" + esc(m.rede) + " · " + esc(rotMes(m.mes)) + '</b><em class="' + (m.existe ? "at" : "novo") + '">' + (m.existe ? "ATUALIZA" : "NOVO") + "</em>" + (m.semMes ? ' <small>(mês não estava no texto: usei o atual)</small>' : "") + "<br>" + linhaNum(m, R.CAMPOS_MES) + "</div></div>"; }).join("");
    if (p.posts.length) h += "<label>Posts (" + p.posts.length + ")</label>" + p.posts.map(function (x, i) { return '<div class="rs-pv"><input type="checkbox" checked data-pp="' + i + '" aria-label="Lançar este item"><div>' + sig(x.rede) + " <b>" + esc(x.titulo) + '</b><em class="' + (x.existe ? "at" : "novo") + '">' + (x.existe ? "ATUALIZA" : "NOVO") + "</em><br><small>" + esc(x.rede) + (x.formato ? " · " + esc(x.formato) : "") + " · " + (x.semData ? "sem data no texto (fica hoje)" : esc(br(x.data))) + "</small><br>" + linhaNum(x, R.CAMPOS_POST) + "</div></div>"; }).join("");
    abrir("CONFIRA O QUE EU LI", h, '<button type="button" class="bw-btn" id="rsVoltarColar">↺ VOLTAR</button><span class="rs-msg" id="rsMsg">' + (p.modelo ? "Lido por " + esc(p.modelo) : "") + '</span><button type="button" class="bw-btn pri" id="rsLancar">✓ LANÇAR</button>');
  }

  document.addEventListener("click", async function (ev) {
    var t = ev.target.closest ? ev.target.closest("button,a") : null; if (!t) { if (ev.target === $("rsFundo")) fechar(); return; }
    var g = t.parentNode && t.parentNode.getAttribute && t.parentNode.getAttribute("data-grupo");
    if (g) { Array.prototype.forEach.call(t.parentNode.children, function (b) { b.classList.toggle("on", b === t && !(g === "formato" && b.classList.contains("on"))); });
      if (g === "rede" && $("rsFmtBox")) { var red = R.REDES.filter(function (x) { return x.id === valor("rede"); })[0]; $("rsFmtBox").innerHTML = botoes("formato", red.formatos, ""); } return; }
    if (t.hasAttribute("data-rede")) { E.rede = t.getAttribute("data-rede"); uiSet("rede", E.rede); E.todos = false; render(); if (t.classList.contains("rs-rede")) window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (t.hasAttribute("data-per")) { E.per = t.getAttribute("data-per"); uiSet("per", E.per); E.todos = false; render(); return; }
    if (t.hasAttribute("data-met")) { E.met = t.getAttribute("data-met"); uiSet("met", E.met); render(); return; }
    if (t.hasAttribute("data-ord")) { E.ord = t.getAttribute("data-ord"); uiSet("ord", E.ord); render(); return; }
    if (t.id === "rsTodos") { E.todos = true; render(); return; }
    if (t.id === "rsNovoPost") return folhaPost(null);
    if (t.id === "rsNovoMes") return folhaMes(null);
    if (t.id === "rsColar") return folhaColar("");
    if (t.id === "rsFechar") return fechar();
    if (t.hasAttribute("data-ed")) { var p = R.posts().filter(function (x) { return x.id === t.getAttribute("data-ed"); })[0]; if (p) folhaPost(p); return; }
    if (t.hasAttribute("data-mural")) { avisarMural(t.getAttribute("data-mural")); return; }
    if (t.hasAttribute("data-del")) { if (!confirm("Excluir este post da lista? Os números dele saem dos indicadores.")) return; R.apagarPost(t.getAttribute("data-del")); render(); aviso("Post excluído"); return; }
    if (t.hasAttribute("data-med")) { var m = R.meses().filter(function (x) { return x.id === t.getAttribute("data-med"); })[0]; if (m) folhaMes(m); return; }
    if (t.hasAttribute("data-mdel")) { if (!confirm("Excluir os números deste mês?")) return; R.apagarMes(t.getAttribute("data-mdel")); render(); aviso("Mês excluído"); return; }
    if (t.id === "rsSalvarPost") {
      var tit = $("rsTit").value.trim(); if (!tit) { $("rsMsg").textContent = "Escreva o título do post."; $("rsTit").focus(); return; }
      var o = { id: EDIT || undefined, rede: valor("rede") || "Instagram", formato: valor("formato"), titulo: tit, data: $("rsData").value, link: $("rsLink").value.trim() };
      R.CAMPOS_POST.forEach(function (k) { o[k] = $("rs_" + k).value.trim(); });
      if (!R.CAMPOS_POST.some(function (k) { return R.num(o[k]) > 0; })) { $("rsMsg").textContent = "Preencha pelo menos um número."; return; }
      var sv = R.salvarPost(o); fechar(); if (E.rede && E.rede !== sv.rede) { E.rede = ""; uiSet("rede", ""); } if (sv.data < R.periodo(E.per).ini) { E.per = "tudo"; uiSet("per", "tudo"); } render(); aviso("✓ Post salvo"); return; }
    if (t.id === "rsSalvarMes") {
      var mes = $("rsMes").value, om = { rede: valor("rede") || "Instagram", mes: mes };
      if (!/^\d{4}-\d\d$/.test(mes)) { $("rsMsg").textContent = "Escolha o mês."; return; }
      R.CAMPOS_MES.forEach(function (k) { om[k] = $("rm_" + k).value.trim(); });
      if (!R.CAMPOS_MES.some(function (k) { return R.num(om[k]) > 0; })) { $("rsMsg").textContent = "Preencha pelo menos um número."; return; }
      R.salvarMes(om); fechar(); render(); aviso("✓ " + om.rede + " · " + rotMes(mes) + " salvo"); return; }
    if (t.id === "rsLer") return lerAgora();
    if (t.id === "rsVoltarColar") { var tx = LIDO && LIDO._texto; folhaColar(tx || ""); return; }
    if (t.id === "rsLancar") {
      var sel = { mensal: LIDO.mensal.map(function (x, i) { var c = $("rsFolhaC").querySelector('[data-pm="' + i + '"]'); return Object.assign({}, x, { fora: !(c && c.checked) }); }), posts: LIDO.posts.map(function (x, i) { var c = $("rsFolhaC").querySelector('[data-pp="' + i + '"]'); return Object.assign({}, x, { fora: !(c && c.checked) }); }) };
      if (!sel.mensal.concat(sel.posts).some(function (x) { return !x.fora; })) { $("rsMsg").textContent = "Marque pelo menos um item."; return; }
      var r = R.aplicar(sel); fechar(); E.rede = ""; E.per = "tudo"; uiSet("rede", ""); uiSet("per", "tudo"); render();
      aviso("✓ Lançado: " + [r.meses ? r.meses + (r.meses === 1 ? " mês" : " meses") : "", r.novos ? r.novos + (r.novos === 1 ? " post novo" : " posts novos") : "", r.atualizados ? r.atualizados + " atualizado" + (r.atualizados === 1 ? "" : "s") : ""].filter(Boolean).join(", ")); return; }
  });
  async function lerAgora() {
    var tx = $("rsTexto").value.trim(); if (tx.length < 40) { $("rsMsg").textContent = "Cole o texto do relatório."; return; }
    if (!ehPro()) return folhaColar("");
    var b = $("rsLer"); b.disabled = true; $("rsMsg").textContent = "⏳ Lendo o relatório…";
    var res = await R.lerRelatorio(tx);
    if ($("rsFundo").hidden || !$("rsTexto")) return;   /* a pessoa fechou enquanto lia */
    if (res.erro) { b.disabled = false; $("rsMsg").textContent = res.msg; return; }
    LIDO = R.previa(res); LIDO._texto = tx; folhaPrevia();
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("rsFundo").hidden) fechar(); });
  window.addEventListener("bw-dados", function (e) { var k = e.detail && e.detail.chave; if ((k === "mkt_posts" || k === "mkt_redes") && $("rsFundo").hidden) render(); });
  window.addEventListener("storage", function (e) { if (/bw_mkt_(posts|redes)_v1/.test(e.key || "") && $("rsFundo").hidden) render(); });

  /* relatório vindo do assistente (ele guarda o texto e abre esta página) */
  function colado() { var tx = ""; try { tx = sessionStorage.getItem("bw_redes_colado") || ""; sessionStorage.removeItem("bw_redes_colado"); } catch (e) { } return tx; }
  function receber(tx) { folhaColar(tx); if (ehPro() && tx) lerAgora(); }
  window.BWRedesPagina = { colar: receber, render: render };
  if (!R.soPro) { var sp = document.querySelector("#rsColar .rs-pro"); if (sp) sp.remove(); }
  render();
  var pend = /[?&]colar=1/.test(location.search) ? colado() : "";
  if (/[?&]colar=1/.test(location.search)) { try { history.replaceState(null, "", location.pathname); } catch (e) { }
    if (pend) { if (window.__bwPlano) receber(pend); else { var feito = false, vai = function () { if (feito) return; feito = true; receber(pend); }; window.addEventListener("bw-plano", vai); setTimeout(vai, 4000); } } }
  if (/[?&]novo=post/.test(location.search)) folhaPost(null);
})();
