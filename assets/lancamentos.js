/* LANÇAMENTOS (18/11/2026, Claude; 20/11: abas PJ | PF com dados separados) — lancamentos.html
   UMA página para lançar tudo (o que é → onde vai → valor) e UMA lista com tudo o que alimenta os indicadores, com alterar, mudar de lugar e
   excluir. Não cria dado novo: lê e grava nos MESMOS lugares das páginas (casa_orcamento c0–c4, casa_contas c0–c3, casa_reserva c0–c1,
   neg_fluxo c0–c3, neg_eventos[].gastos / .recebido, inv_lancamentos), sempre com BWSync.antesDeSalvar → sobe para a conta sozinho.
   Linhas automáticas do fluxo (cache_, fixo_) só aparecem com o atalho para a tela onde nascem; gasto_/receita_ são espelhadas aqui a partir
   do evento (mesma regra do modules/sincronia), para o Fluxo e o Painel ficarem certos na hora. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  function num(x) { if (typeof x === "number") return x; var s = String(x || "").replace(/[^\d,.-]/g, ""); if (!s) return 0; if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", "."); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); var n = parseFloat(s); return isNaN(n) ? 0 : Math.round(n * 100) / 100; }
  function brl(v) { return (v < 0 ? "−" : "") + "R$ " + Math.abs(v).toLocaleString("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2}).replace(/ /g, " "); }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function hoje() { var d = new Date(); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }   /* data LOCAL (regra 29) */
  function dataBR(d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ""); return m ? m[3] + "/" + m[2] + "/" + m[1] : "sem data"; }
  var MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function cap(s) { s = String(s || "").trim(); return s ? s[0].toUpperCase() + s.slice(1) : s; }
  function ler(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravar(k, v) {
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) { }
    try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); } catch (e) { return false; }
    try { window.dispatchEvent(new CustomEvent("bw-dados", {detail: {chave: k}})); } catch (e) { }
    return true;
  }
  function novoId(p) { return p + Date.now() + Math.random().toString(36).slice(2, 6); }
  function aviso(el, t, erro) { el.hidden = !t; el.className = "lc-aviso" + (erro ? " erro" : ""); el.textContent = t || ""; }

  var CAT_CASA = ["Alimentação", "Combustível", "Lazer", "Saúde", "Educação", "Moradia", "Transporte", "Vestuário", "Contas (luz/água/net)", "Assinaturas", "Outros"];
  var CLASSES = ["Poupança", "Renda fixa", "Tesouro Direto", "Fundos", "Ações e ETFs", "FIIs", "Previdência", "Cripto", "Moedas", "Milhas", "Outros"];
  var NICHOS = {casa: ["CASA", "#38bdf8"], negocio: ["NEGÓCIO", "#a78bfa"], evento: ["EVENTOS", "#FFB547"], conta: ["CONTAS A PAGAR", "#fb7185"], reserva: ["RESERVA", "#34d399"], invest: ["INVESTIMENTOS", "#facc15"]};
  /* DESTINOS: para onde um lançamento pode ir (o mesmo mapa serve para criar, mostrar e mudar de lugar) */
  var DEST = {
    casa_gasto: {rot: "Casa › Gasto", grupo: "s", nicho: "casa", alimenta: ["Orçamento familiar", "Painel PF"]},
    casa_receita: {rot: "Casa › Receita", grupo: "e", nicho: "casa", alimenta: ["Orçamento familiar", "Painel PF"]},
    neg_saida: {rot: "Negócio › Saída", grupo: "s", nicho: "negocio", alimenta: ["Painel PJ"]},
    neg_entrada: {rot: "Negócio › Entrada", grupo: "e", nicho: "negocio", alimenta: ["Painel PJ"]},
    ev_custo: {rot: "Evento › Custo", grupo: "s", nicho: "evento", evento: true, alimenta: ["Dossiê do evento", "Painel PJ"]},
    ev_receita: {rot: "Evento › Recebido", grupo: "e", nicho: "evento", evento: true, alimenta: ["Dossiê do evento", "Painel PJ"]},
    cache: {rot: "Equipe › Cachê", grupo: "c", nicho: "evento", evento: true, alimenta: ["Dossiê do evento", "Painel PJ", "Agenda e avisos"]},
    casa_conta: {rot: "Casa › Conta a pagar", grupo: "s", nicho: "conta", alimenta: ["Contas a pagar", "Painel PF", "Agenda e avisos"]},
    reserva: {rot: "Reserva de emergência", grupo: "r", nicho: "reserva", alimenta: ["Reserva de emergência", "Painel PF"]},
    invest: {rot: "Investimentos", grupo: "i", nicho: "invest", alimenta: ["Painel de Investimentos"]}
  };
  /* 20/11 (decisão do dono): PESSOA JURÍDICA e PESSOA FÍSICA NÃO SE MISTURAM. A página tem duas abas — LANÇAMENTOS PJ (MINHA EMPRESA: negócio,
     eventos, cachês, fixos) e LANÇAMENTOS PF (MINHA CASA: casa, contas a pagar, reserva, investimentos) — e cada aba só lê, mostra, soma, cria e
     muda de lugar DENTRO do seu ambiente. As chaves já eram separadas (neg_* = empresa; casa_* e inv_* = casa); agora a tela também é.
     O ambiente vem do endereço (?a=pj|pf), senão do nicho pedido (?nicho=), senão do último usado (ui_amb), senão PJ. */
  var NICHOS_AMB = {pj: {negocio: 1, evento: 1}, pf: {casa: 1, conta: 1, reserva: 1, invest: 1}};
  var AMB_NOME = {pj: "MINHA EMPRESA", pf: "MINHA CASA"};
  function ambDoNicho(n) { return NICHOS_AMB.pf[n] ? "pf" : NICHOS_AMB.pj[n] ? "pj" : ""; }
  var AMB = (function () { var a = "", q; try { q = new URLSearchParams(location.search); a = q.get("a") || ambDoNicho(q.get("nicho")); } catch (e) { }
    if (a !== "pj" && a !== "pf") { try { a = JSON.parse(localStorage.getItem("ui_amb") || '""'); } catch (e) { a = ""; } }
    return a === "pf" ? "pf" : "pj"; })();
  var CASA = AMB === "pf";
  Object.keys(DEST).forEach(function (k) { DEST[k].amb = ambDoNicho(DEST[k].nicho); });
  var LINKS = {"Orçamento familiar": "orcamento.html", "Painel PJ": "financeiro-painel.html?a=pj", "Painel PF": "financeiro-painel.html?a=pf", "Dossiê do evento": "eventos.html", "Contas a pagar": "contas.html", "Agenda e avisos": "negocio.html", "Reserva de emergência": "reserva.html", "Painel de Investimentos": "investimentos-painel.html"};
  function aplicarAmb() {   /* cor, abas, textos e blocos que só existem num dos ambientes */
    CASA = AMB === "pf"; document.documentElement.setAttribute("data-amb", AMB);
    try { localStorage.setItem("ui_amb", JSON.stringify(AMB)); } catch (e) { }
    [].forEach.call(document.querySelectorAll("#lcAbas [data-amb]"), function (b) { var on = b.getAttribute("data-amb") === AMB; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
    [].forEach.call(document.querySelectorAll("[data-so]"), function (el) { el.hidden = el.getAttribute("data-so") !== AMB; });
    var t = function (id, v) { var el = $(id); if (el) el.innerHTML = v; };
    t("lcTitulo", CASA ? "<b>LANÇAMENTOS PF</b> · minha casa" : "<b>LANÇAMENTOS PJ</b> · minha empresa");
    t("lcTitRosca", CASA ? "GASTOS DA CASA POR CATEGORIA" : "SAÍDAS DO MÊS POR NICHO");
    t("lcTitAli", CASA ? "O QUE ESTES LANÇAMENTOS ALIMENTAM NA CASA" : "O QUE ESTES LANÇAMENTOS ALIMENTAM NA EMPRESA");
    t("lcTitLista", CASA ? "LANÇAMENTOS DA CASA (PF)" : "LANÇAMENTOS DA EMPRESA (PJ)");
    var bq = $("lcBusca"); if (bq) bq.placeholder = CASA ? "Procurar (nome, categoria…)" : "Procurar (nome, evento, categoria…)";
    var vl = $("lcVoltaAmb"); if (vl) { vl.href = CASA ? "casa.html" : "negocio.html"; vl.textContent = CASA ? "‹ MINHA CASA" : "‹ MINHA EMPRESA"; }
    LINKS["Agenda e avisos"] = CASA ? "casa.html" : "negocio.html";
    QUE_USO = QUE.filter(function (q) { return ONDE_AMB[AMB][q[0]]; }); ONDE_USO = ONDE_AMB[AMB];
    try { var u = new URL(location.href); if (u.searchParams.get("a") !== AMB) { u.searchParams.set("a", AMB); history.replaceState(null, "", u.pathname + u.search + u.hash); } } catch (e) { }
  }
  function trocarAmb(a) { if (a !== "pj" && a !== "pf" || a === AMB) return; if (F) fecharFolha(); AMB = a; NICHO = ""; aplicarAmb(); aviso($("lcAviso"), ""); desenhar(); }

  /* ---------- espelho evento → fluxo (igual ao modules/sincronia, partes 2 e 3) ---------- */
  function espelharEventos() {
    var evs = ler("neg_eventos"), fluxo = ler("neg_fluxo"), mudou = false, idsG = {}, idsR = {};
    var garantir = function (id, item) { var ex = fluxo.filter(function (o) { return o.id === id; })[0]; if (ex) { var a = JSON.stringify(ex); Object.assign(ex, item); if (JSON.stringify(ex) !== a) mudou = true; } else { fluxo.push(Object.assign({id: id}, item)); mudou = true; } };
    evs.forEach(function (e) {
      (e.gastos || []).forEach(function (g) { var gid = g.id || ("gasto_" + e.id + "_" + (g.desc || "") + "_" + (g.data || "")), fid = "gasto_" + gid; idsG[fid] = 1; if (fid.indexOf("gasto_pag_") === 0) return;
        garantir(fid, {c0: g.data || hoje(), c1: "Saída", c2: String(g.valor || 0), c3: "Custos variáveis — " + g.desc + " (" + e.nome + ")", fonte: g.comprovante ? "comprovado" : "pago"}); });
      var rec = num(e.recebido), fr = "receita_" + e.id;
      if (rec > 0) { idsR[fr] = 1; garantir(fr, {c0: e.data || hoje(), c1: "Entrada", c2: String(rec), c3: "Receita de evento — " + e.nome, fonte: "recebido"}); }
    });
    /* cachês (parte 1 da sincronia): não pago = "A pagar — cachê de X (evento)" (pendente, não conta como gasto); pago = "Custos variáveis — cachê de X (evento)" */
    var idsC = {}; ler("neg_equipe_pagamentos").forEach(function (p) { if (!p || p.id == null) return; var fid = "cache_" + p.id, ev = evs.filter(function (e) { return String(e.id) === String(p.eventoId); })[0], nomeEv = ev ? ev.nome : (p.evento || "evento"); idsC[fid] = 1;
      garantir(fid, {c0: p.data || hoje(), c1: "Saída", c2: String(p.valor || 0), c3: (p.pago ? "Custos variáveis — cachê de " : "A pagar — cachê de ") + p.colab + " (" + nomeEv + ")", fonte: p.pago ? "pago" : "pendente"}); });
    var n0 = fluxo.length;
    fluxo = fluxo.filter(function (o) { var id = String(o.id); if (id.indexOf("cache_") === 0 && !idsC[id]) return false; if (id.indexOf("gasto_") === 0 && id.indexOf("gasto_pag_") !== 0 && !idsG[id]) return false; if (id.indexOf("receita_") === 0 && !idsR[id]) return false; return true; });
    if (mudou || fluxo.length !== n0) gravar("neg_fluxo", fluxo);
  }

  /* cachê pago entra como gasto do evento (id pag_<id>, igual ao modules/pagamento); não pago sai de lá */
  function cacheNoEvento(p, tirarDe) {
    var l = ler("neg_eventos"), gid = "pag_" + p.id, mudou = false;
    l.forEach(function (e) { var g = (e.gastos || []).filter(function (x) { return x.id === gid; })[0], aqui = !tirarDe && p.pago && String(e.id) === String(p.eventoId);
      if (aqui) { var novo = {id: gid, desc: "Cachê — " + p.colab, valor: p.valor, data: p.data || hoje(), comprovante: null, caminho: null}; if (g) Object.assign(g, novo); else { e.gastos = e.gastos || []; e.gastos.push(novo); } mudou = true; }
      else if (g) { e.gastos.splice(e.gastos.indexOf(g), 1); mudou = true; } });
    if (mudou) gravar("neg_eventos", l);
  }
  function colabs() { return ler("neg_equipe_colaboradores").filter(function (c) { return c && c.nome; }); }
  function dadosCache(p, f, d, v) {   /* preenche o registro no formato de neg_equipe_pagamentos */
    var nome = cap(f.desc), c = colabs().filter(function (x) { return String(x.nome).toLowerCase() === nome.toLowerCase(); })[0], ev = ler("neg_eventos").filter(function (e) { return String(e.id) === String(f.evId); })[0];
    if (!ev) throw new Error("Escolha o evento.");
    var eq = c ? ler("neg_equipe_equipes").filter(function (q) { return (q.membros || []).some(function (m) { return String(m) === String(c.id); }); })[0] : null;
    p.colab = c ? c.nome : nome; p.colabId = c ? c.id : (p.colabId && p.colab === nome ? p.colabId : ""); if (eq || p.equipeId == null) p.equipeId = eq ? eq.id : "";
    p.eventoId = String(ev.id); p.evento = ev.nome || ""; p.valor = v; p.data = d; p.obs = f.obs || ""; p.pago = f.pago === "sim" || f.pago === true; if (p.pago) p.dataPag = d && d <= hoje() ? d : hoje(); else delete p.dataPag; return p;
  }
  function pagarCache(id) {   /* PAGO ↔ NÃO PAGO */
    var l = ler("neg_equipe_pagamentos"), p = l.filter(function (x) { return String(x.id) === String(id); })[0]; if (!p) return;
    p.pago = !p.pago; if (p.pago) p.dataPag = hoje(); else delete p.dataPag; p._ed = Date.now(); p.data = p.data || hoje(); gravar("neg_equipe_pagamentos", l); cacheNoEvento(p); espelharEventos();
  }

  /* ---------- lista única ---------- */
  function itens() {
    var L = [], add = function (o) { o.uid = o.fonte + ":" + o.id; L.push(o); };
    ler("casa_orcamento").forEach(function (x) { if (!x || x.id == null) return; var rec = x.c2 === "Receita"; add({fonte: "orc", id: x.id, dest: rec ? "casa_receita" : "casa_gasto", data: x.data || (x.c4 ? x.c4 + "-01" : ""), desc: x.c0, cat: x.c1, cc: x.cc, valor: num(x.c3), sinal: rec ? "e" : "s"}); });
    ler("casa_contas").forEach(function (x) { if (!x || x.id == null) return; var pg = String(x.c3 || "").toLowerCase().indexOf("s") === 0; add({fonte: "conta", id: x.id, dest: "casa_conta", data: x.c2, desc: x.c0, valor: num(x.c1), sinal: "s", pago: pg, aberto: !pg}); });
    ler("casa_reserva").forEach(function (x) { if (!x || x.id == null) return; add({fonte: "reserva", id: x.id, dest: "reserva", data: /^\d{4}-\d{2}$/.test(x.c0 || "") ? x.c0 + "-01" : (x.c0 || ""), desc: "Guardado na reserva", valor: num(x.c1), sinal: "n"}); });
    ler("neg_fluxo").forEach(function (x) { if (!x || x.id == null) return; var id = String(x.id), ent = String(x.c1 || "").toLowerCase().indexOf("entrada") === 0;
      if (/^(gasto_|receita_)/.test(id)) return;   /* vêm do evento, logo abaixo (ev_ antigo aparece como linha comum, para poder excluir) */
      if (id.indexOf("cache_") === 0) return;   /* vem da lista de cachês, logo abaixo */
      if (id.indexOf("fixo_") === 0) { add({fonte: "auto", id: id, dest: "", nicho: "negocio", data: x.c0, desc: x.c3, valor: num(x.c2), sinal: ent ? "e" : "s", auto: ent ? "Recebimento fixo do negócio" : "Custo fixo do negócio", link: "#lcFixos", alimenta: ["Painel PJ"]}); return; }
      add({fonte: "fluxo", id: x.id, dest: ent ? "neg_entrada" : "neg_saida", data: x.c0, desc: x.c3, cc: x.cc, valor: num(x.c2), sinal: ent ? "e" : "s", nat: ent ? (x.nat === "p" ? "p" : "s") : "", nf: ent ? (x.semNota ? "nao" : "sim") : ""}); });
    ler("neg_eventos").forEach(function (e) { if (!e || e.id == null) return;
      (e.gastos || []).forEach(function (g, i) { if (String(g.id || "").indexOf("pag_") === 0) return; add({fonte: "evgasto", id: e.id + "|" + (g.id || "#" + i), dest: "ev_custo", evId: String(e.id), evNome: e.nome, gi: i, cc: g.cc, data: g.data || e.data, desc: g.desc, valor: num(g.valor), sinal: "s"}); });
      var rec = num(e.recebido), prod = Math.max(0, Math.min(num(e.recProd), rec)); if (rec > 0) add({fonte: "evrec", id: e.id, dest: "ev_receita", evId: String(e.id), evNome: e.nome, cliente: e.cliente || "", data: e.data, desc: "Pagamento do evento " + (e.nome || ""), valor: rec, sinal: "e", nat: prod <= 0 ? "s" : prod >= rec ? "p" : "m", prod: prod}); });
    var nomesEv = {}; ler("neg_eventos").forEach(function (e) { if (e && e.id != null) nomesEv[String(e.id)] = e.nome; });
    ler("neg_equipe_pagamentos").forEach(function (p) { if (!p || p.id == null) return; add({fonte: "cache", id: p.id, dest: "cache", evId: String(p.eventoId || ""), evNome: nomesEv[String(p.eventoId)] || p.evento || "", colab: p.colab || "", obs: p.obs || "", data: p.data || "", desc: "Cachê — " + (p.colab || "equipe"), valor: num(p.valor), sinal: "s", aberto: !p.pago, pago: !!p.pago}); });
    ler("inv_lancamentos").forEach(function (x) { if (!x || x.id == null || String(x.id).indexOf("ex") === 0) return; add({fonte: "inv", id: x.id, dest: "invest", data: x.c0, desc: x.ativo, cat: x.classe, op: x.op, valor: num(x.valor), sinal: "n"}); });
    var h = hoje();
    L = L.filter(function (o) { var n = DEST[o.dest] ? DEST[o.dest].nicho : o.nicho; return !!NICHOS_AMB[AMB][n]; });   /* só o que é deste ambiente */
    L.forEach(function (o) { var d = DEST[o.dest]; if (d) { o.nicho = d.nicho; o.alimenta = d.alimenta; } o.futuro = (o.data || "") > h; o.realizado = !o.futuro && !o.aberto && (o.sinal === "e" || o.sinal === "s"); });
    return L;
  }
  function onde(o) { if (o.auto) return o.auto; var d = DEST[o.dest] || {rot: ""}; return (o.cc ? o.cc.cartao + " · compra de " + dataBR(o.cc.compra) + (o.cc.de > 1 ? " · total " + brl(num(o.cc.total)) : "") + " · " : "") + d.rot + (o.evNome ? " · " + o.evNome : "") + (o.cliente ? " · cliente " + o.cliente : "") + (o.cat && o.fonte === "orc" ? " · " + o.cat : "") + (o.fonte === "inv" ? " · " + (o.cat || "") + " · " + (o.op || "") : ""); }

  /* ---------- gravar / apagar na origem ---------- */
  function eventosLista() { return ler("neg_eventos").filter(function (e) { return e && e.id != null; }).sort(function (a, b) { return String(b.data || "").localeCompare(String(a.data || "")); }); }
  function criar(dest, f) {
    if (!DEST[dest] || DEST[dest].amb !== AMB) throw new Error("Este lançamento é de " + AMB_NOME[AMB === "pj" ? "pf" : "pj"] + ". Troque de aba para lançar lá.");   /* trava: nada cruza de um ambiente para o outro */
    var d = f.data || hoje(), v = num(f.valor), l, e;
    if (dest === "casa_gasto" || dest === "casa_receita") { l = ler("casa_orcamento"); l.push({id: novoId("lc_"), c0: cap(f.desc), c1: f.cat || "Outros", c2: dest === "casa_receita" ? "Receita" : "Despesa", c3: String(v), c4: d.slice(0, 7), data: d, origem: "lancamentos"}); gravar("casa_orcamento", l); }
    else if (dest === "neg_saida" || dest === "neg_entrada") { l = ler("neg_fluxo"); l.push({id: novoId("lc_"), c0: d, c1: dest === "neg_entrada" ? "Entrada" : "Saída", c2: String(v), c3: cap(f.desc), origem: "lancamentos"}); if (dest === "neg_entrada" && f.nat === "p") l[l.length - 1].nat = "p"; if (dest === "neg_entrada" && f.nf === "nao") l[l.length - 1].semNota = true; gravar("neg_fluxo", l); }
    else if (dest === "casa_conta") { l = ler("casa_contas"); l.push({id: novoId("lc_"), c0: cap(f.desc), c1: String(v), c2: d, c3: f.pago ? "Sim" : "Não", origem: "lancamentos"}); gravar("casa_contas", l); }
    else if (dest === "reserva") { l = ler("casa_reserva"); l.push({id: novoId("lc_"), c0: d.slice(0, 7), c1: String(v)}); gravar("casa_reserva", l); }
    else if (dest === "invest") { l = ler("inv_lancamentos"); l.push({id: Date.now(), c0: d, classe: f.classe || "Outros", ativo: cap(f.desc) || f.classe || "Investimento", op: f.op || "Aplicação", qtd: 0, valor: v, obs: ""}); gravar("inv_lancamentos", l); }
    else if (dest === "ev_custo" || dest === "ev_receita") { l = ler("neg_eventos"); e = l.filter(function (x) { return String(x.id) === String(f.evId); })[0]; if (!e) throw new Error("Escolha o evento.");
      if (dest === "ev_custo") { e.gastos = e.gastos || []; e.gastos.push({id: novoId("ct_"), desc: cap(f.desc) || "Custo", valor: v, data: d, origem: "lancamentos"}); }
      else { e.recebido = Math.round(((num(e.recebido)) + v) * 100) / 100; var pr = f.nat === "p" ? v : f.nat === "m" ? Math.min(num(f.prod), v) : 0; if (pr > 0) e.recProd = Math.round((num(e.recProd) + pr) * 100) / 100; if (!(num(e.recProd) >= num(e.recebido))) delete e.nat; }
      gravar("neg_eventos", l); espelharEventos(); }
    else if (dest === "cache") { l = ler("neg_equipe_pagamentos"); var p = dadosCache({id: Date.now(), origem: "lancamentos"}, f, d, v); l.push(p); gravar("neg_equipe_pagamentos", l); cacheNoEvento(p); espelharEventos(); }
    else throw new Error("Destino desconhecido.");
  }
  function apagar(o) {
    var tirar = function (k) { gravar(k, ler(k).filter(function (x) { return String(x.id) !== String(o.id); })); };
    if (o.fonte === "orc") tirar("casa_orcamento"); else if (o.fonte === "conta") tirar("casa_contas"); else if (o.fonte === "reserva") tirar("casa_reserva"); else if (o.fonte === "fluxo") tirar("neg_fluxo"); else if (o.fonte === "inv") tirar("inv_lancamentos");
    else if (o.fonte === "cache") { tirar("neg_equipe_pagamentos"); cacheNoEvento({id: o.id}, true); espelharEventos(); }
    else if (o.fonte === "evgasto" || o.fonte === "evrec") { var l = ler("neg_eventos"), e = l.filter(function (x) { return String(x.id) === o.evId; })[0]; if (!e) return;
      if (o.fonte === "evrec") { e.recebido = 0; delete e.recProd; } else e.gastos = (e.gastos || []).filter(function (g, i) { return i !== o.gi; });
      gravar("neg_eventos", l); espelharEventos(); }
  }
  function alterarNoLugar(o, f) {
    var d = f.data || o.data || hoje(), v = num(f.valor), muda = function (k, fn) { var l = ler(k), x = l.filter(function (y) { return String(y.id) === String(o.id); })[0]; if (x) { fn(x); gravar(k, l); } };
    if (o.fonte === "orc") muda("casa_orcamento", function (x) { x.c0 = cap(f.desc); x.c1 = f.cat || x.c1; x.c3 = String(v); x.data = d; x.c4 = d.slice(0, 7); });
    else if (o.fonte === "conta") muda("casa_contas", function (x) { x.c0 = cap(f.desc); x.c1 = String(v); x.c2 = d; });
    else if (o.fonte === "reserva") muda("casa_reserva", function (x) { x.c0 = d.slice(0, 7); x.c1 = String(v); });
    else if (o.fonte === "fluxo") muda("neg_fluxo", function (x) { x.c0 = d; x.c2 = String(v); x.c3 = cap(f.desc); if (o.sinal === "e") { if (f.nat === "p") x.nat = "p"; else delete x.nat; if (f.nf === "nao") x.semNota = true; else if (f.nf === "sim") delete x.semNota; } });
    else if (o.fonte === "cache") { var lp = ler("neg_equipe_pagamentos"), pp = lp.filter(function (y) { return String(y.id) === String(o.id); })[0]; if (!pp) return; dadosCache(pp, f, d, v); pp._ed = Date.now(); gravar("neg_equipe_pagamentos", lp); cacheNoEvento(pp); espelharEventos(); }
    else if (o.fonte === "inv") muda("inv_lancamentos", function (x) { x.c0 = d; x.valor = v; if (x.modo === "u" && Number(x.qtd) > 0) x.vu = Math.round(v / Number(x.qtd) * 100) / 100; x.ativo = cap(f.desc) || x.ativo; if (f.classe) x.classe = f.classe; if (f.op) x.op = f.op; });
    else { var l = ler("neg_eventos"), e = l.filter(function (x) { return String(x.id) === o.evId; })[0]; if (!e) return;
      if (o.fonte === "evrec") { e.recebido = v; var pr = f.nat === "p" ? v : f.nat === "m" ? Math.max(0, Math.min(num(f.prod), v)) : 0; if (pr > 0) e.recProd = Math.round(pr * 100) / 100; else delete e.recProd; if (f.nat === "p") e.nat = "p"; else delete e.nat; } else { var g = (e.gastos || [])[o.gi]; if (g) { g.desc = cap(f.desc) || g.desc; g.valor = v; g.data = d; } }
      gravar("neg_eventos", l); espelharEventos(); }
  }

  /* ---------- COMPRA NO CARTÃO (22/12, dono: "um tipo de lançamento de compra com data, valor, divisão em parcelas") ----------
     Cada PARCELA é um lançamento comum no lugar de sempre (casa_orcamento, neg_fluxo ou gasto do evento) com a data em que a FATURA vence: o que ainda vem é "a pagar" e
     conta sozinho no dia. A compra inteira mora no campo cc de cada parcela {id, n, de, total, compra, desc, cartao, fecha, vence, ini}. Nenhuma chave nova: a lista de cartões
     (apelido, fechamento, vencimento) sai das próprias compras. Nunca pedir nem guardar o número do cartão. */
  function diaDo(ano, mes, dia) { var ult = new Date(ano, mes, 0).getDate(); return ano + "-" + p2(mes) + "-" + p2(Math.min(dia, ult)); }   /* mes 1–12; dia 31 em mês curto = último dia */
  function somaMes(ano, mes, k) { var d = new Date(ano, mes - 1 + k, 1); return [d.getFullYear(), d.getMonth() + 1]; }
  function ccFecha(f, v) { return f > 0 ? f : ((v - 7 - 1 + 30) % 30) + 1; }   /* sem o fechamento: 7 dias antes do vencimento, o mais comum */
  function ccPrimeira(compra, fecha, vence) {   /* compra até a véspera do fechamento entra na fatura deste mês; do dia do fechamento em diante, na próxima */
    var a = +compra.slice(0, 4), m = +compra.slice(5, 7), d = +compra.slice(8, 10), f = ccFecha(fecha, vence), ult = new Date(a, m, 0).getDate(), k = d < Math.min(f, ult) ? 0 : 1, q = somaMes(a, m, k + (vence > f ? 0 : 1));
    return diaDo(q[0], q[1], vence);
  }
  function ccPartes(total, de) { var c = Math.round(total * 100), b = Math.floor(c / de), r = c - b * de, o = []; for (var i = 0; i < de; i++) o.push((b + (i < r ? 1 : 0)) / 100); return o; }   /* os centavos que sobram vão nas primeiras: a soma dá o total exato */
  function ccParcelas(f) { var pr = f.primeira, a = +pr.slice(0, 4), m = +pr.slice(5, 7), dia = f.vence || +pr.slice(8, 10), v = ccPartes(f.total, f.de), o = []; for (var n = f.ini; n <= f.de; n++) { var q = somaMes(a, m, n - f.ini); o.push({n: n, valor: v[n - 1], data: n === f.ini ? pr : diaDo(q[0], q[1], dia)}); } return o; }
  function ccLinhas(id) {   /* todas as parcelas guardadas desta compra, com quem é a dona */
    var o = []; if (CASA) ler("casa_orcamento").forEach(function (x) { if (x && x.cc && x.cc.id === id) o.push({dest: "casa_gasto", x: x, data: x.data, valor: num(x.c3)}); });
    else { ler("neg_fluxo").forEach(function (x) { if (x && x.cc && x.cc.id === id && !/^gasto_/.test(String(x.id))) o.push({dest: "neg_saida", x: x, data: x.c0, valor: num(x.c2)}); });
      ler("neg_eventos").forEach(function (e) { (e && e.gastos || []).forEach(function (g) { if (g.cc && g.cc.id === id) o.push({dest: "ev_custo", x: g, evId: String(e.id), data: g.data, valor: num(g.valor)}); }); }); }
    return o.sort(function (a, b) { return a.x.cc.n - b.x.cc.n; });
  }
  function ccTirar(id, desde) {   /* tira a compra (ou da parcela "desde" em diante; "só" = {so: n}) */
    var fora = function (x) { return x && x.cc && x.cc.id === id && (desde && desde.so ? x.cc.n === desde.so : x.cc.n >= (desde || 0)); };
    if (CASA) { gravar("casa_orcamento", ler("casa_orcamento").filter(function (x) { return !fora(x); })); return; }
    var fl = ler("neg_fluxo"), r = fl.filter(function (x) { return !fora(x); }); if (r.length !== fl.length) gravar("neg_fluxo", r);
    var evs = ler("neg_eventos"), mud = false; evs.forEach(function (e) { if (!e || !e.gastos) return; var g = e.gastos.filter(function (x) { return !fora(x); }); if (g.length !== e.gastos.length) { e.gastos = g; mud = true; } }); if (mud) gravar("neg_eventos", evs);
    espelharEventos();
  }
  function ccCriar(dest, f, id, so) {   /* so = números das parcelas que existem (editar não traz de volta a que foi excluída) */
    if (!DEST[dest] || DEST[dest].amb !== AMB) throw new Error("Este lançamento é de " + AMB_NOME[AMB === "pj" ? "pf" : "pj"] + ".");
    var cid = id || novoId("cc_"), ps = ccParcelas(f).filter(function (q) { return !so || so.indexOf(q.n) >= 0; }), l, e;
    var linha = function (q) { return {id: novoId("lc_"), cc: {id: cid, n: q.n, de: f.de, total: f.total, compra: f.compra, desc: f.desc, cartao: f.cartao, fecha: f.fecha || 0, vence: f.vence, ini: f.ini}, origem: "lancamentos"}; }, nome = function (q) { return f.desc + (f.de > 1 ? " (" + q.n + "/" + f.de + ")" : ""); };
    if (dest === "casa_gasto") { l = ler("casa_orcamento"); ps.forEach(function (q) { l.push(Object.assign(linha(q), {c0: nome(q), c1: f.cat || "Outros", c2: "Despesa", c3: String(q.valor), c4: q.data.slice(0, 7), data: q.data})); }); gravar("casa_orcamento", l); }
    else if (dest === "neg_saida") { l = ler("neg_fluxo"); ps.forEach(function (q) { l.push(Object.assign(linha(q), {c0: q.data, c1: "Saída", c2: String(q.valor), c3: nome(q)})); }); gravar("neg_fluxo", l); }
    else if (dest === "ev_custo") { l = ler("neg_eventos"); e = l.filter(function (x) { return String(x.id) === String(f.evId); })[0]; if (!e) throw new Error("Escolha o evento."); e.gastos = e.gastos || []; ps.forEach(function (q) { e.gastos.push(Object.assign(linha(q), {desc: nome(q), valor: q.valor, data: q.data})); }); gravar("neg_eventos", l); espelharEventos(); }
    else throw new Error("Destino desconhecido.");
    return ps;
  }
  function ccCartoes() {   /* cartões já usados neste ambiente; vale o fechamento e o vencimento da compra lançada por último */
    var m = {}, ve = function (x) { var c = x && x.cc; if (!c || !c.cartao) return; var k = c.cartao.toLowerCase(), q = String(c.id); if (!m[k] || q >= m[k].q) m[k] = {nome: c.cartao, fecha: c.fecha || 0, vence: c.vence || 0, q: q}; };
    if (CASA) ler("casa_orcamento").forEach(ve); else { ler("neg_fluxo").forEach(ve); ler("neg_eventos").forEach(function (e) { (e && e.gastos || []).forEach(ve); }); }
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.nome.localeCompare(b.nome); });
  }
  function camposCartao(v) {
    v = v || {}; var evs = eventosLista(), cs = ccCartoes(), de = v.de || 1, op = function (n) { return '<option value="' + n + '"' + (n === de ? " selected" : "") + '>' + (n === 1 ? "À vista (1x)" : n + "x") + '</option>'; }, ns = []; for (var i = 1; i <= 24; i++) ns.push(i); [30, 36, 48].forEach(function (n) { ns.push(n); }); if (ns.indexOf(de) < 0) ns.push(de);
    var h = '<div class="lc-form dois"><label>Valor (R$)<input id="ccValor" inputmode="decimal" autocomplete="off" placeholder="0,00" value="' + esc(v.valorTxt || "") + '"></label>' +
      '<label>Este valor é<select id="ccModo"><option value="total">Total da compra</option><option value="parc"' + (v.modo === "parc" ? " selected" : "") + '>De cada parcela</option></select></label>' +
      '<label>Data da compra<input id="ccCompra" type="date" value="' + esc(v.compra || hoje()) + '"></label><label>Parcelas<select id="ccDe">' + ns.map(op).join("") + '</select></label>' +
      '<label class="cheio">O que comprou<input id="ccDesc" maxlength="80" autocomplete="off" placeholder="ex.: Notebook, mercado, passagem" value="' + esc(v.desc || "") + '"></label>';
    if (F.dest === "casa_gasto") h += '<label class="cheio">Categoria<select id="ccCat">' + CAT_CASA.concat(v.cat && CAT_CASA.indexOf(v.cat) < 0 ? [v.cat] : []).map(function (c) { return '<option' + (c === (v.cat || "Outros") ? " selected" : "") + '>' + esc(c) + '</option>'; }).join("") + '</select></label>';
    if (F.dest === "ev_custo") h += '<label class="cheio">Qual evento<select id="ccEv">' + (evs.length ? '<option value="">Escolha o evento…</option>' + evs.map(function (e) { return '<option value="' + esc(e.id) + '"' + (String(e.id) === String(v.evId) ? " selected" : "") + '>' + esc((e.data ? dataBR(e.data) + " · " : "") + (e.nome || "Evento")) + '</option>'; }).join("") : '<option value="">Você ainda não tem eventos cadastrados</option>') + '</select></label>';
    h += '</div><div class="lc-cc-cartao"><span class="lc-nat-t">Qual cartão</span>' + (cs.length ? '<div class="lc-chips" role="group" aria-label="Cartões já usados">' + cs.map(function (c) { return '<button type="button" class="lc-chip' + (v.cartao && c.nome.toLowerCase() === v.cartao.toLowerCase() ? " on" : "") + '" data-cc="' + esc(c.nome) + '" data-f="' + c.fecha + '" data-v="' + c.vence + '" style="--c:#22d3ee">💳 ' + esc(c.nome) + '</button>'; }).join("") + '</div>' : "") +
      '<div class="lc-form tres"><label class="cheio">Apelido do cartão<input id="ccCartao" maxlength="30" autocomplete="off" placeholder="ex.: Nubank, Sicoob empresa" value="' + esc(v.cartao || "") + '"></label>' +
      '<label>Fatura vence dia<input id="ccVence" type="number" inputmode="numeric" min="1" max="31" placeholder="ex.: 10" value="' + (v.vence || "") + '"></label><label>Fecha dia<input id="ccFecha" type="number" inputmode="numeric" min="1" max="31" placeholder="opcional" value="' + (v.fecha || "") + '"></label></div></div>' +
      '<div class="lc-form dois"><label id="ccPriBox">1ª parcela vence em<input id="ccPri" type="date" value="' + esc(v.primeira || "") + '"' + (v.primeira ? ' data-mao="1"' : "") + '></label><label id="ccIniBox">Começar na parcela<select id="ccIni" data-q="' + (v.ini || 1) + '"></select></label></div>' +
      '<div class="lc-resumo lc-cc-prev" id="ccPrev" aria-live="polite"></div>' +
      '<p class="lc-nota">Cada parcela entra no mês em que a fatura vence. Não lance também o pagamento da fatura inteira, senão conta duas vezes.</p>';
    return h;
  }
  function lerCartao() {
    var g = function (id) { var e = $(id); return e ? String(e.value).trim() : ""; }, de = +g("ccDe") || 1, v = num(g("ccValor")), modo = g("ccModo"), dia = function (id) { var n = parseInt(g(id), 10) || 0; return n >= 1 && n <= 31 ? n : 0; };
    return {valorTxt: g("ccValor"), modo: modo, total: modo === "parc" ? Math.round(v * de * 100) / 100 : v, compra: g("ccCompra"), de: de, desc: cap(g("ccDesc")), cat: g("ccCat"), evId: g("ccEv"), cartao: g("ccCartao").replace(/\d[\d\s.\-]{5,}\d/g, "").trim(), vence: dia("ccVence"), fecha: dia("ccFecha"), primeira: g("ccPri"), ini: Math.min(de, +g("ccIni") || 1)};
  }
  function ccAtualizar() {   /* refaz a data da 1ª parcela (se a pessoa não mexeu nela) e mostra as parcelas antes de lançar */
    var p = $("ccPrev"); if (!p) return; var f = lerCartao(), pri = $("ccPri"), ini = $("ccIni"), q = Math.min(f.de, +ini.getAttribute("data-q") || 1);
    if (ini.children.length !== f.de) { var o = ""; for (var i = 1; i <= f.de; i++) o += '<option value="' + i + '">' + (i === 1 ? "1 (nova)" : i + " (já paguei antes)") + '</option>'; ini.innerHTML = o; ini.value = q; f.ini = q; }
    $("ccIniBox").hidden = f.de < 2; $("ccPriBox").firstChild.nodeValue = f.de < 2 ? "Vence em" : "Parcela " + f.ini + " vence em";
    if (!pri.getAttribute("data-mao") && f.vence && /^\d{4}-\d{2}-\d{2}$/.test(f.compra)) { var d = ccPrimeira(f.compra, f.fecha, f.vence), k = somaMes(+d.slice(0, 4), +d.slice(5, 7), f.ini - 1); pri.value = f.primeira = diaDo(k[0], k[1], f.vence); }
    if (!(f.total > 0) || !f.primeira) { p.innerHTML = "Preencha o valor e o dia em que a fatura vence para ver as parcelas."; return; }
    if (!f.vence) f.vence = +f.primeira.slice(8, 10); var ps = ccParcelas(f), h = hoje(), pas = ps.filter(function (x) { return x.data <= h; }).length, ver = ps.length > 7 ? ps.slice(0, 5).concat([null], ps.slice(-1)) : ps;
    p.innerHTML = '<b>' + (f.de < 2 ? "À vista: " + brl(f.total) : f.de + "x de " + brl(ps[0].valor) + " · total " + brl(f.total)) + '</b><ul>' + ver.map(function (x) { return x ? '<li><span>' + (f.de < 2 ? "Fatura" : x.n + "/" + f.de) + '</span><span>' + dataBR(x.data) + '</span><b>' + brl(x.valor) + '</b></li>' : '<li class="etc"><span>…</span></li>'; }).join("") + '</ul>' + (pas ? '<small>' + pas + (pas > 1 ? " parcelas já venceram e contam" : " parcela já venceu e conta") + ' como paga' + (pas > 1 ? "s" : "") + '.</small>' : "");
  }
  function validarCartao(dest, f) { if (!(f.total > 0)) return "Digite o valor."; if (!/^\d{4}-\d{2}-\d{2}$/.test(f.compra)) return "Diga a data da compra."; if (dest === "ev_custo" && !f.evId) return "Escolha o evento."; if (!f.cartao) return "Dê um apelido para o cartão."; if (!f.primeira) return "Diga o dia em que a fatura vence."; if (f.primeira < f.compra && f.ini === 1) return "A fatura vence antes da compra. Confira as datas."; if (!f.vence) f.vence = +f.primeira.slice(8, 10); if (!f.desc) f.desc = "Compra no cartão"; return ""; }
  function lancarCartao(outro) {
    var f = lerCartao(), m = validarCartao(F.dest, f); if (m) { aviso($("lcFxAviso"), m, true); return; } var ps;
    try { ps = ccCriar(F.dest, f); } catch (e) { aviso($("lcFxAviso"), e.message || "Não consegui lançar.", true); return; }
    var txt = "✓ Lançado no " + f.cartao + ": " + (f.de < 2 ? brl(f.total) : f.de + "x, total " + brl(f.total)) + ". " + (ps.length > 1 ? "A primeira vence em " : "Vence em ") + dataBR(ps[0].data) + "."; MES = ps[0].data.slice(0, 7);
    if (outro) { F.guardado = {compra: f.compra, cartao: f.cartao, vence: f.vence, fecha: f.fecha, cat: f.cat, evId: f.evId, modo: f.modo}; desenhar(); desenharNovo(); aviso($("lcFxAviso"), txt + " Pode lançar a próxima."); var c = $("ccValor"); if (c) c.focus(); }
    else { fecharFolha(); desenhar(); aviso($("lcAviso"), txt); }
  }
  function abrirCompra(o) {   /* ✎ numa parcela abre a COMPRA inteira */
    var ls = ccLinhas(o.cc.id), c = o.cc, pr = ls[0]; if (!pr) return; var tot = num(c.total);
    F = {modo: "compra", que: "cartao", o: o, dest: o.dest, guardado: {valorTxt: String(tot).replace(".", ","), modo: "total", compra: c.compra, de: c.de, desc: c.desc, cat: pr.x.c1, evId: pr.evId, cartao: c.cartao, vence: c.vence, fecha: c.fecha, primeira: pr.data, ini: pr.x.cc.n}}; if (!CASA) delete F.guardado.cat; F.guardado0 = {de: c.de, ini: pr.x.cc.n};
    desenharCompra(); abrirFolha();
  }
  function desenharCompra() {
    var o = F.o, ls = ccLinhas(o.cc.id), n = o.cc.n, dep = ls.filter(function (q) { return q.x.cc.n >= n; }).length, ops = ONDE_USO.cartao;
    var h = (ops.length > 1 ? '<div class="lc-passo"><h4><em>↪</em>É DE ONDE?</h4><div class="lc-ops">' + ops.map(function (q) { return '<button type="button" class="lc-op' + (F.dest === q[0] ? " on" : "") + '" data-dest="' + q[0] + '" aria-pressed="' + (F.dest === q[0]) + '"><i>' + q[1] + '</i>' + q[2] + '<small>' + q[3] + '</small></button>'; }).join("") + '</div></div>' : "") +
      '<div class="lc-passo"><h4><em>💳</em>A COMPRA INTEIRA</h4>' + camposCartao(F.guardado) + '</div><div class="lc-linha"><button type="button" class="lc-bt pri" id="ccSalvar">✓ SALVAR A COMPRA</button></div>' +
      '<div class="lc-passo" style="margin-top:18px"><h4><em>✕</em>EXCLUIR</h4><div class="lc-linha" style="margin-top:0">' + (ls.length > 1 ? '<button type="button" class="lc-bt perigo" data-ccdel="so">SÓ A PARCELA ' + n + '/' + o.cc.de + '</button>' + (dep > 1 && dep < ls.length ? '<button type="button" class="lc-bt perigo" data-ccdel="dep">ESTA E AS ' + (dep - 1) + ' SEGUINTES</button>' : "") : "") + '<button type="button" class="lc-bt perigo" data-ccdel="tudo">A COMPRA INTEIRA</button></div></div>';
    $("lcFxTit").textContent = "ALTERAR COMPRA NO CARTÃO"; $("lcFxCorpo").innerHTML = h; ccAtualizar();
  }
  function salvarCompra() {
    var o = F.o, f = lerCartao(), m = validarCartao(F.dest, f); if (m) { aviso($("lcFxAviso"), m, true); return; }
    var chs = CASA ? ["casa_orcamento"] : ["neg_fluxo", "neg_eventos"], foto = chs.map(function (k) { return ler(k); }), g = F.guardado0, so = f.de === g.de && f.ini === g.ini ? ccLinhas(o.cc.id).map(function (q) { return q.x.cc.n; }) : null;
    try { ccTirar(o.cc.id); ccCriar(F.dest, f, o.cc.id, so); } catch (e) { chs.forEach(function (k, i) { gravar(k, foto[i]); }); if (!CASA) espelharEventos(); aviso($("lcFxAviso"), e.message || "Não consegui salvar.", true); return; }   /* deu errado no meio: volta tudo como estava */
    fecharFolha(); desenhar(); aviso($("lcAviso"), "✓ Compra alterada: " + (f.de < 2 ? "à vista" : f.de + "x") + ", total " + brl(f.total) + ".");
  }
  function excluirCompra(o, q) {
    var c = o.cc, txt = q === "so" ? "Excluir só a parcela " + c.n + "/" + c.de + "?" : q === "dep" ? "Excluir a parcela " + c.n + "/" + c.de + " e as seguintes?" : c.de > 1 ? "Excluir a compra inteira, com todas as parcelas?" : "Excluir esta compra?";
    if (!confirm(txt + "\n\n" + (c.desc || o.desc) + " · " + c.cartao + " · total " + brl(num(c.total)) + "\n\nSai também dos indicadores.")) return;
    ccTirar(c.id, q === "so" ? {so: c.n} : q === "dep" ? c.n : 0); if (F) fecharFolha(); desenhar(); aviso($("lcAviso"), q === "so" ? "Parcela excluída." : q === "dep" ? "Parcelas excluídas." : "Compra excluída.");
  }
  function desenharFaturas() {   /* 💳 as faturas do mês escolhido e o que já está comprometido para a frente */
    var cx = $("lcFaturas"), corpo = $("lcFatCorpo"); if (!cx || !corpo) return; var l = TODOS.filter(function (o) { return o.cc; }); cx.hidden = !l.length; if (!l.length) return;
    var m = {}, h = hoje(), fut = {}; l.forEach(function (o) { var k = o.cc.cartao, ym = String(o.data).slice(0, 7); m[k] = m[k] || {tot: 0, n: 0, venc: ""}; if (ym === MES) { m[k].tot += o.valor; m[k].n++; if (o.data > m[k].venc) m[k].venc = o.data; } if (ym > MES) fut[ym] = (fut[ym] || 0) + o.valor; });
    var ks = Object.keys(m).filter(function (k) { return m[k].n; }).sort(function (a, b) { return m[b].tot - m[a].tot; }), fs = Object.keys(fut).sort(), tf = fs.reduce(function (a, k) { return a + fut[k]; }, 0);
    corpo.innerHTML = '<div class="lc-lista">' + (ks.length ? ks.map(function (k) { var paga = m[k].venc <= h; return '<button type="button" class="lc-fat" data-fat="' + esc(k) + '"><span class="n">💳 ' + esc(k) + '<small>' + (paga ? "venceu em " : "vence em ") + dataBR(m[k].venc) + " · " + m[k].n + (m[k].n > 1 ? " compras" : " compra") + '</small></span><b>' + brl(m[k].tot) + '</b></button>'; }).join("") : '<div class="lc-vazio">Nenhuma fatura neste mês.</div>') + '</div>' +
      (fs.length ? '<div class="lc-fat-fut"><b>PRÓXIMOS MESES · ' + brl(tf) + '</b>' + fs.slice(0, 6).map(function (k) { return '<span>' + MESES[+k.slice(5) - 1] + "/" + k.slice(2, 4) + ' <b>' + brl(fut[k]) + '</b></span>'; }).join("") + (fs.length > 6 ? '<span>até ' + MESES[+fs[fs.length - 1].slice(5) - 1] + "/" + fs[fs.length - 1].slice(2, 4) + '</span>' : "") + '</div>' : "");
  }

  /* ---------- telas ---------- */
  var MES = hoje().slice(0, 7), NICHO = "", TODOS = [];
  function desenhar() {
    desenharFixos();
    TODOS = itens(); setTimeout(desenharFaturas, 0);
    /* meses do seletor: os que têm lançamento + o atual */
    var ms = {}; ms[hoje().slice(0, 7)] = 1; TODOS.forEach(function (o) { if (/^\d{4}-\d{2}/.test(o.data || "")) ms[o.data.slice(0, 7)] = 1; });
    var lista = Object.keys(ms).sort().reverse(); if (lista.indexOf(MES) < 0) MES = lista[0];
    $("lcMes").innerHTML = lista.map(function (m) { return '<option value="' + m + '"' + (m === MES ? " selected" : "") + '>' + MESES[+m.slice(5) - 1].toUpperCase() + " " + m.slice(0, 4) + '</option>'; }).join("");
    var doMes = TODOS.filter(function (o) { return (o.data || "").slice(0, 7) === MES; }), soma = function (l, fn) { return l.filter(fn).reduce(function (a, o) { return a + o.valor; }, 0); };
    var ent = soma(doMes, function (o) { return o.realizado && o.sinal === "e"; }), sai = soma(doMes, function (o) { return o.realizado && o.sinal === "s"; });
    var pend = soma(doMes, function (o) { return o.sinal === "s" && (o.aberto || o.futuro); }), guard = soma(doMes, function (o) { return o.sinal === "n" && o.op !== "Resgate" && o.op !== "Saldo atual"; });
    var k = function (c, ic, rot, v, sub) { return '<div class="lc-kpi" style="--c:' + c + '"><small><i>' + ic + '</i>' + rot + '</small><b>' + v + '</b><span>' + sub + '</span></div>'; };
    $("lcKpis").innerHTML = k("#22c55e", "↑", "ENTRADAS", brl(ent), "recebido no mês") + k("#ef4444", "↓", "SAÍDAS", brl(sai), "pago no mês") + k(ent - sai >= 0 ? "#38bdf8" : "#fb923c", "=", "RESULTADO", brl(ent - sai), "entradas − saídas") +
      k("#FFB547", "!", "A PAGAR", brl(pend), "em aberto ou com data futura") + (CASA ? k("#34d399", "🏦", "GUARDADO", brl(soma(doMes, function (o) { return o.fonte === "reserva"; })), "na reserva neste mês") : k("#a78bfa", "#", "LANÇAMENTOS", String(doMes.length), guard ? brl(guard) + " guardado/investido" : "no mês escolhido"));
    /* 6 meses */
    var seis = [], dm = new Date(+MES.slice(0, 4), +MES.slice(5) - 1, 1); for (var i = 5; i >= 0; i--) { var x = new Date(dm.getFullYear(), dm.getMonth() - i, 1); seis.push(x.getFullYear() + "-" + p2(x.getMonth() + 1)); }
    var val = seis.map(function (m) { var l = TODOS.filter(function (o) { return o.realizado && (o.data || "").slice(0, 7) === m; }); return [soma(l, function (o) { return o.sinal === "e"; }), soma(l, function (o) { return o.sinal === "s"; })]; }), mx = Math.max.apply(0, val.map(function (v) { return Math.max(v[0], v[1]); }).concat([1]));
    $("lcBarras").innerHTML = seis.map(function (m, i) { return '<div title="' + MESES[+m.slice(5) - 1] + ": entradas " + brl(val[i][0]) + ", saídas " + brl(val[i][1]) + '"><span class="par"><i class="e" style="height:' + Math.round(val[i][0] / mx * 100) + '%"></i><i class="s" style="height:' + Math.round(val[i][1] / mx * 100) + '%"></i></span><small>' + MESES[+m.slice(5) - 1] + '</small></div>'; }).join("");
    /* rosca das saídas por nicho (no painel da casa: por categoria) */
    var PAL = ["#38bdf8", "#fb7185", "#FFB547", "#34d399", "#a78bfa", "#facc15", "#f97316", "#22d3ee", "#e879f9", "#94a3b8", "#4ade80", "#f43f5e"];
    var corR = function (n) { return CASA ? PAL[ks.indexOf(n) % PAL.length] : NICHOS[n][1]; }, nomeR = function (n) { return CASA ? String(n).toUpperCase() : NICHOS[n][0]; };
    var por = {}; doMes.forEach(function (o) { if (!(o.realizado && o.sinal === "s")) return; var kr = CASA ? (o.fonte === "orc" ? (o.cat || "Outros") : "Contas a pagar") : o.nicho; por[kr] = (por[kr] || 0) + o.valor; });
    var ks = Object.keys(por).sort(function (a, b) { return por[b] - por[a]; }), tot = ks.reduce(function (a, n) { return a + por[n]; }, 0), ac = 0, R = 42, C = 2 * Math.PI * R;
    $("lcRosca").innerHTML = tot ? '<svg viewBox="0 0 112 112" role="img" aria-label="Saídas por nicho"><circle cx="56" cy="56" r="' + R + '" fill="none" stroke="rgba(120,160,255,.12)" stroke-width="16"/>' + ks.map(function (n) { var f = por[n] / tot, s = '<circle cx="56" cy="56" r="' + R + '" fill="none" stroke="' + corR(n) + '" stroke-width="16" stroke-dasharray="' + (f * C).toFixed(2) + " " + C.toFixed(2) + '" stroke-dashoffset="' + (-ac * C).toFixed(2) + '" transform="rotate(-90 56 56)"/>'; ac += f; return s; }).join("") + '</svg><ul>' + ks.map(function (n) { return '<li><i style="width:9px;height:9px;border-radius:50%;background:' + corR(n) + '"></i><span>' + nomeR(n) + '</span><b>' + Math.round(por[n] / tot * 100) + '%</b></li>'; }).join("") + '</ul>'
      : '<p class="lc-nota" style="margin:0">Sem saídas pagas neste mês.</p>';
    /* o que alimenta */
    var al = {}; doMes.forEach(function (o) { (o.alimenta || []).forEach(function (a) { al[a] = (al[a] || 0) + 1; }); });
    $("lcAlimenta").innerHTML = Object.keys(LINKS).filter(function (a) { return CASA ? /Orçamento|Contas a pagar|Agenda|Reserva|Painel PF|Investimentos/.test(a) : /Painel PJ|Dossiê|Agenda/.test(a); }).map(function (a) { return '<li><a href="' + LINKS[a] + '" style="color:inherit">' + a + ' ↗</a><b>' + (al[a] || 0) + '</b></li>'; }).join("");
    /* chips */
    $("lcNichos").innerHTML = '<button type="button" class="lc-chip' + (!NICHO ? " on" : "") + '" data-n="" aria-pressed="' + !NICHO + '">TODOS</button>' + Object.keys(NICHOS).filter(function (n) { return NICHOS_AMB[AMB][n]; }).map(function (n) { return '<button type="button" class="lc-chip' + (NICHO === n ? " on" : "") + '" data-n="' + n + '" style="--c:' + NICHOS[n][1] + '" aria-pressed="' + (NICHO === n) + '">' + NICHOS[n][0] + '</button>'; }).join("");
    desenharLista();
  }
  var IT_EST = {}, IT_TODOS = false, DIA_EST = {}, DIAS_F = false; try { IT_TODOS = localStorage.getItem("ui_lc_itens") === "abertos"; } catch (e) { }
  function itemAberto(uid) { return IT_EST[uid] == null ? IT_TODOS : IT_EST[uid]; }
  function diaFechado(d) { return DIA_EST[d] == null ? DIAS_F : DIA_EST[d]; }
  function modos() { var a = $("lcItensModo"), b = $("lcDiasModo"); if (a) a.textContent = IT_TODOS ? "▸ FECHAR TODOS" : "▾ ABRIR TODOS"; if (b) b.textContent = DIAS_F ? "▾ ABRIR OS DIAS" : "▸ FECHAR OS DIAS"; }
  function desenharLista() { modos();
    var q = $("lcBusca").value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""), per = $("lcPeriodo").value, tp = $("lcTipo").value, ord = $("lcOrdem").value;
    var l = TODOS.filter(function (o) { if (per === "mes" && (o.data || "").slice(0, 7) !== MES) return false; if (NICHO && o.nicho !== NICHO) return false; if (tp && o.sinal !== tp) return false;
      if (q && (o.desc + " " + onde(o) + " " + (o.cat || "")).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").indexOf(q) < 0) return false; return true; });
    l.sort(ord === "maior" ? function (a, b) { return b.valor - a.valor; } : function (a, b) { var c = String(a.data || "").localeCompare(String(b.data || "")); return ord === "velho" ? c : -c; });
    var h = "", dia = null, porDia = {}, fl = $("lcFiltroOn"); if (fl) fl.hidden = !(q || NICHO || tp || per !== "mes");
    l.forEach(function (o) { porDia[o.data] = (porDia[o.data] || 0) + 1; });
    l.forEach(function (o) { var cor = (NICHOS[o.nicho] || ["", "#94a3b8"])[1];
      /* 16/12 (dono): cada DIA abre e fecha, e cada lançamento mostra só o título (tocar abre os detalhes e os botões) */
      if (ord !== "maior" && o.data !== dia) { dia = o.data; var df = diaFechado(dia); h += '<button type="button" class="lc-dia" data-dia="' + esc(dia) + '" aria-expanded="' + !df + '"><span>' + dataBR(o.data) + '</span><small>' + porDia[dia] + (porDia[dia] > 1 ? " lançamentos" : " lançamento") + '</small><i aria-hidden="true">' + (df ? "▸" : "▾") + '</i></button>'; }
      if (ord !== "maior" && diaFechado(o.data)) return;
      var ab = itemAberto(o.uid);
      h += '<div class="lc-item' + (ab ? "" : " fech") + '" data-uid="' + esc(o.uid) + '" data-bw-card="' + esc(o.uid) + '" style="--c:' + cor + '"><div class="t" role="button" tabindex="0" aria-expanded="' + ab + '"><b>' + esc(o.desc || "Sem nome") + '</b><small>' + (ord === "maior" ? dataBR(o.data) + " · " : "") + esc(onde(o)) + ' — alimenta: ' + esc((o.alimenta || []).join(", ")) + '</small></div>' +
        '<div class="v ' + o.sinal + '">' + (o.sinal === "e" ? "+ " : o.sinal === "s" ? "− " : "") + brl(o.valor) + '</div><div class="a"><span class="lc-tag" style="--c:' + cor + '">' + (NICHOS[o.nicho] || ["?"])[0] + '</span>' +
        (o.nat ? '<span class="lc-tag" data-nat-selo="' + o.nat + '" style="--c:' + (o.nat === "s" ? "#38bdf8" : "#f59e0b") + '">' + (o.nat === "p" ? "PRODUTO" : o.nat === "m" ? "SERVIÇO + PRODUTO" : "SERVIÇO") + '</span>' : "") + (o.nf === "nao" ? '<span class="lc-tag" style="--c:#94a3b8">SEM NOTA</span>' : "") + (o.auto ? '<span class="lc-tag cz">AUTOMÁTICO</span>' : "") + (o.cc ? '<span class="lc-tag" style="--c:#22d3ee">💳 ' + esc(o.cc.cartao) + (o.cc.de > 1 ? " · " + o.cc.n + "/" + o.cc.de : "") + '</span>' : "") + (o.fonte === "cache" ? '<span class="lc-tag" style="--c:' + (o.pago ? "#22c55e" : "#ef4444") + '">' + (o.pago ? "PAGO" : "NÃO PAGO") + '</span>' : o.aberto ? '<span class="lc-tag" style="--c:#FFB547">EM ABERTO</span>' : o.futuro ? '<span class="lc-tag" style="--c:#FFB547">DATA FUTURA</span>' : o.fonte === "conta" ? '<span class="lc-tag" style="--c:#22c55e">PAGA</span>' : "") + '<span style="flex:1"></span>' +
        (o.fonte === "conta" ? '<button type="button" class="lc-bt peq" data-pg="' + esc(o.uid) + '" data-bw-status="' + (o.pago ? "volta" : "ok") + '" data-bw-msg="' + (o.pago ? "Conta voltou para em aberto" : "Conta paga!") + '" data-bw-id="' + esc(o.uid) + '">' + (o.pago ? "↺ NÃO PAGA" : "✓ MARCAR PAGA") + '</button>' : "") +
        (o.fonte === "cache" ? '<button type="button" class="lc-bt peq" data-cg="' + esc(o.uid) + '" style="' + (o.pago ? "background:#16a34a;border-color:#16a34a;color:#fff" : "color:#ff8a8a;border-color:#ef4444") + '" data-bw-status="' + (o.pago ? "volta" : "ok") + '" data-bw-msg="' + (o.pago ? "Cachê voltou para NÃO PAGO" : "Cachê pago!") + '" data-bw-id="' + esc(o.uid) + '" aria-label="' + (o.pago ? "Marcar como não pago: " : "Marcar como pago: ") + esc(o.desc) + '">' + (o.pago ? "PAGO ✓" : "NÃO PAGO") + '</button>' : "") +
        (o.auto ? '<a class="lc-bt peq" href="' + o.link + '">' + (o.link.charAt(0) === "#" ? "VER O FIXO ↓" : "ABRIR ONDE NASCEU ↗") + '</a>' : '<button type="button" class="lc-bt peq" data-ed="' + esc(o.uid) + '" aria-label="Alterar ' + esc(o.desc || "lançamento") + '">✎ ALTERAR</button><button type="button" class="lc-bt peq perigo" data-del="' + esc(o.uid) + '" aria-label="Excluir ' + esc(o.desc || "lançamento") + '">✕</button>') + '</div></div>'; });
    $("lcLista").innerHTML = h || '<div class="lc-vazio">' + (TODOS.length ? "Nenhum lançamento com esse filtro. Troque o mês, o nicho ou a busca." : "Ainda não há lançamentos " + (CASA ? "da casa" : "da empresa") + ". Toque em <b>＋ NOVO LANÇAMENTO</b> e responda o que é e para onde vai.") + '</div>';
  }
  /* ---------- FIXOS DO NEGÓCIO (vieram da antiga página Fluxo de caixa; mesmo formato: neg_fixos c0 nome · c1 valor · c2 mensal/anual · c3 dia · c4 mês inicial · c5 Saída/Entrada) ---------- */
  function expandirFixos() {   /* cada fixo gera os próximos lançamentos (mensal = 6 meses, anual = 1) com id fixo_<id>_<data> */
    if (typeof window.__bwFixosRenovar === "function") return window.__bwFixosRenovar().pj;   /* 11/12: regra única (bw-sync.js) */
    var fixos = ler("neg_fixos"); if (!fixos.length) return 0; var fluxo = ler("neg_fluxo"), h = hoje(), n = 0, mud = 0;
    fixos.forEach(function (f) { if (!f || f.id == null) return; var dia = Math.min(Math.max(parseInt(f.c3 || "1", 10) || 1, 1), 28), ini = /^\d{4}-\d{2}$/.test(f.c4 || "") ? f.c4 : h.slice(0, 7), ai = +ini.slice(0, 4), mi = +ini.slice(5);
      /* 29/11: conta só as datas que ainda vêm — um fixo de dia 28 criado no dia 29 gerava 5 (o mês que já passou contava como um dos 6) */
      var quer = f.c2 === "anual" ? 1 : 6, tem = 0, passo = f.c2 === "anual" ? 12 : 1;
      for (var k = 0; k < 40 && tem < quer; k++) { var ano = ai, mes = mi + k * passo; while (mes > 12) { mes -= 12; ano++; }
        var data = ano + "-" + p2(mes) + "-" + p2(dia), id = "fixo_" + f.id + "_" + data; if (data < h) continue; tem++;
        var prod = f.c5 === "Entrada" && f.nat === "p", ja = fluxo.filter(function (o) { return o.id === id; })[0];
        if (ja) { if (!!prod !== (ja.nat === "p")) { if (prod) ja.nat = "p"; else delete ja.nat; mud = 1; } continue; }   /* 10/12: trocar serviço ↔ produto no fixo acerta os lançamentos que ainda vêm */
        var novo = {id: id, c0: data, c1: f.c5 === "Entrada" ? "Entrada" : "Saída", c2: f.c1, c3: f.c0 + " (fixo)"}; if (prod) novo.nat = "p"; fluxo.push(novo); n++; } });
    if (n || mud) gravar("neg_fluxo", fluxo); return n;
  }
  function desenharFixos() {
    if (CASA) return;   /* os fixos são do negócio */
    var l = ler("neg_fixos").filter(function (f) { return f && f.id != null; }), box = $("lcFixosLista"); if (!box) return;
    box.innerHTML = l.length ? l.map(function (f) { var ent = f.c5 === "Entrada";
      return '<div class="lc-item" data-fixo="' + esc(f.id) + '" style="--c:#7C3AED"><div class="t"><b>' + esc(f.c0 || "Sem nome") + '</b><small>' + (f.c2 === "anual" ? "Uma vez por ano" : "Todo mês") + ", dia " + esc(f.c3 || "1") + " · desde " + esc(f.c4 || "") + ' — alimenta: Painel PJ, Agenda e avisos</small></div>' +
        '<div class="v ' + (ent ? "e" : "s") + '">' + (ent ? "+ " : "− ") + brl(num(f.c1)) + '</div><div class="a"><span class="lc-tag" style="--c:#7C3AED">' + (ent ? "RECEBIMENTO FIXO" : "CUSTO FIXO") + '</span>' + (ent ? '<button type="button" class="lc-bt peq" data-natfixo="' + esc(f.id) + '" data-nat-selo="' + (f.nat === "p" ? "p" : "s") + '" title="Tocar troca entre serviço e produto" aria-label="' + (f.nat === "p" ? "Produto" : "Serviço") + ' — tocar para trocar">' + (f.nat === "p" ? "📦 PRODUTO" : "🛠 SERVIÇO") + ' ⇄</button>' : "") + '<span style="flex:1"></span><button type="button" class="lc-bt peq perigo" data-delfixo="' + esc(f.id) + '" aria-label="Excluir o fixo ' + esc(f.c0 || "") + '">✕ EXCLUIR</button></div></div>'; }).join("")
      : '<div class="lc-vazio">Nenhum fixo ainda. Aluguel, internet, contador, mensalidade de cliente… cadastre uma vez e ele entra sozinho todo mês.</div>';
  }
  function criarFixo() {
    var nome = cap($("fzNome").value), v = num($("fzValor").value), av = $("lcFixoAviso");
    if (!nome || !(v > 0)) { aviso(av, "Preencha o nome e o valor do fixo.", true); return; }
    var l = ler("neg_fixos"); l.push({id: Date.now(), c0: nome, c1: String(v), c2: $("fzRec").value, c3: String(Math.min(Math.max(parseInt($("fzDia").value, 10) || 1, 1), 28)), c4: /^\d{4}-\d{2}$/.test($("fzMes").value) ? $("fzMes").value : hoje().slice(0, 7), c5: $("fzTipo").value});
    if ($("fzTipo").value === "Entrada" && $("fzNat") && $("fzNat").value === "p") l[l.length - 1].nat = "p";   /* 10/12: recebimento fixo de PRODUTO (padrão serviço) */
    gravar("neg_fixos", l); var n = expandirFixos(); $("fzNome").value = ""; $("fzValor").value = ""; desenhar();
    aviso(av, "✓ Fixo \u201c" + nome + "\u201d salvo — " + n + " lançamento(s) criado(s) para os próximos meses.");   /* depois do re-render (regra 2) */
  }
  function trocarNatFixo(id) {   /* 10/12: serviço ↔ produto no recebimento fixo; vale para os lançamentos de hoje em diante (o que já passou fica como estava) */
    var l = ler("neg_fixos"), f = l.filter(function (x) { return String(x.id) === String(id); })[0]; if (!f || f.c5 !== "Entrada") return;
    if (f.nat === "p") delete f.nat; else f.nat = "p"; gravar("neg_fixos", l); expandirFixos(); desenhar();
    aviso($("lcFixoAviso"), "✓ \u201c" + (f.c0 || "") + "\u201d agora conta como " + (f.nat === "p" ? "PRODUTO" : "SERVIÇO") + " daqui para a frente.");
  }
  function fixoNatVer() { var b = $("fzNatBox"); if (b) b.hidden = $("fzTipo").value !== "Entrada"; }
  function apagarFixo(id) {   /* apaga o fixo e os lançamentos FUTUROS que ele gerou; o que já passou fica no histórico (regra 3) */
    var f = ler("neg_fixos").filter(function (x) { return String(x.id) === String(id); })[0]; if (!f) return;
    if (!confirm("Excluir o fixo \u201c" + (f.c0 || "") + "\u201d? Os lançamentos futuros dele também saem; os que já passaram ficam.")) return;
    gravar("neg_fixos", ler("neg_fixos").filter(function (x) { return String(x.id) !== String(id); }));
    var h = hoje(), fl = ler("neg_fluxo"), r = fl.filter(function (o) { return !(String(o.id).indexOf("fixo_" + id + "_") === 0 && (o.c0 || "") >= h); }); if (r.length !== fl.length) gravar("neg_fluxo", r);
    desenhar(); aviso($("lcFixoAviso"), "Fixo excluído.");
  }
  /* ---------- PDF DO MÊS (era o "Exportar fluxo de caixa em PDF" da página que saiu): entradas e saídas do mês e do nicho escolhidos ---------- */
  function carregarPdf() {
    var um = function (u) { return new Promise(function (ok, erro) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = function () { erro(new Error("sem internet para carregar o gerador de PDF")); }; document.head.appendChild(s); }); };
    if (window.pdfMake && pdfMake.vfs) return Promise.resolve();
    return um("https://cdn.jsdelivr.net/npm/pdfmake@0.2.20/build/pdfmake.min.js").then(function () { return um("https://cdn.jsdelivr.net/npm/pdfmake@0.2.20/build/vfs_fonts.js"); });
  }
  function pdfMes() {
    var l = TODOS.filter(function (o) { return (o.data || "").slice(0, 7) === MES && (!NICHO || o.nicho === NICHO) && (o.sinal === "e" || o.sinal === "s"); }).sort(function (a, b) { return String(a.data || "").localeCompare(String(b.data || "")); });
    var feitos = l.filter(function (o) { return o.realizado; }), ent = feitos.filter(function (o) { return o.sinal === "e"; }).reduce(function (a, o) { return a + o.valor; }, 0), sai = feitos.filter(function (o) { return o.sinal === "s"; }).reduce(function (a, o) { return a + o.valor; }, 0);
    var tit = (CASA ? "Minha casa (PF) — lançamentos de " : "Minha empresa (PJ) — lançamentos de ") + MESES[+MES.slice(5) - 1] + "/" + MES.slice(0, 4) + (NICHO ? " · " + NICHOS[NICHO][0] : ""), limpo = function (v) { return brl(v).replace(/\u00a0/g, " "); };
    var def = {pageSize: "A4", pageMargins: [36, 40, 36, 40], defaultStyle: {fontSize: 9}, content: [
      {text: tit, fontSize: 16, bold: true}, {text: "Entradas " + limpo(ent) + "   ·   Saídas " + limpo(sai) + "   ·   Resultado " + limpo(ent - sai) + "   (só o que já aconteceu e foi pago)", margin: [0, 6, 0, 12]},
      {table: {headerRows: 1, widths: [52, "*", 150, 60, 70], body: [["Data", "O que foi", "Onde", "Situação", "Valor"].map(function (t) { return {text: t, bold: true, fillColor: "#eeeeee"}; })].concat(l.map(function (o) {
        return [dataBR(o.data), String(o.desc || "Sem nome"), onde(o), o.aberto ? "em aberto" : o.futuro ? "data futura" : "feito", {text: (o.sinal === "e" ? "+ " : "− ") + limpo(o.valor), alignment: "right"}]; })) }, layout: "lightHorizontalLines"},
      {text: l.length ? "" : "Nenhuma entrada ou saída neste mês.", margin: [0, 10, 0, 0]}]};
    return carregarPdf().then(function () { return new Promise(function (ok, erro) { try { pdfMake.createPdf(def).getBuffer(function (b) { ok({blob: new Blob([b], {type: "application/pdf"}), nome: "lancamentos-" + AMB + "-" + MES + ".pdf", linhas: l.length}); }); } catch (e) { erro(e); } }); });
  }
  function achar(uid) { return TODOS.filter(function (o) { return o.uid === uid; })[0]; }

  /* ---------- folha: novo e alterar ---------- */
  var F = null;   /* {modo:"novo"|"editar", que, dest, o} */
  var QUE = [["gasto", "💸", "GASTEI", "paguei alguma coisa", "#ef4444"], ["cartao", "💳", "COMPREI NO CARTÃO", "à vista ou parcelado", "#22d3ee"], ["entrada", "💰", "RECEBI", "entrou dinheiro", "#22c55e"], ["cache", "👥", "CACHÊ DA EQUIPE", "quem trabalhou no evento", "#a78bfa"], ["conta", "🧾", "CONTA A PAGAR", "tem vencimento", "#FFB547"], ["reserva", "🏦", "GUARDEI", "reserva de emergência", "#34d399"], ["invest", "📈", "INVESTI", "aplicação, resgate, rendimento", "#facc15"]];
  var ONDE = {gasto: [["casa_gasto", "🏠", "DA CASA", "família, mercado, lazer"], ["neg_saida", "💼", "DO NEGÓCIO", "despesa da empresa"], ["ev_custo", "🎬", "DE UM EVENTO", "custo daquele trabalho"]],
    entrada: [["casa_receita", "🏠", "DA CASA", "salário, renda da família"], ["neg_entrada", "💼", "DO NEGÓCIO", "venda, serviço avulso"], ["ev_receita", "🎬", "DE UM EVENTO", "cliente pagou o evento"]],
    conta: [["casa_conta", "🏠", "DA CASA", "luz, água, cartão…"], ["neg_saida", "💼", "DO NEGÓCIO", "sai do caixa na data"]], cache: [["cache", "", "", ""]], reserva: [["reserva", "", "", ""]], invest: [["invest", "", "", ""]]};
  /* cada ambiente só oferece os SEUS destinos: na empresa não existe "da casa" e na casa não existe "do negócio" */
  var ONDE_AMB = {pj: {gasto: [ONDE.gasto[1], ONDE.gasto[2]], cartao: [ONDE.gasto[1], ONDE.gasto[2]], entrada: [ONDE.entrada[1], ONDE.entrada[2]], cache: ONDE.cache, conta: [ONDE.conta[1]]},
    pf: {gasto: [ONDE.gasto[0]], cartao: [ONDE.gasto[0]], entrada: [ONDE.entrada[0]], conta: [ONDE.conta[0]], reserva: ONDE.reserva, invest: ONDE.invest}};
  var QUE_USO = QUE, ONDE_USO = ONDE_AMB[AMB];
  function abrirFolha() { $("lcFolha").hidden = false; document.documentElement.classList.add("lc-aberto"); aviso($("lcFxAviso"), ""); }
  function fecharFolha() { $("lcFolha").hidden = true; document.documentElement.classList.remove("lc-aberto"); F = null; }
  function campos(dest, v) {
    v = v || {}; var d = DEST[dest], evs = eventosLista(), rotData = dest === "casa_conta" || (F && F.que === "conta") ? "Vencimento" : dest === "reserva" ? "Mês" : dest === "cache" ? "Data do pagamento" : "Data";
    var h = '<div class="lc-form"><label>Valor (R$)<input id="fxValor" inputmode="decimal" autocomplete="off" placeholder="0,00" value="' + esc(v.valor != null ? String(v.valor).replace(".", ",") : "") + '"></label><label>' + rotData + '<input id="fxData" type="date" value="' + esc(v.data || hoje()) + '"></label>';
    if (dest === "cache") h += '<label class="cheio">Quem recebe<input id="fxDesc" maxlength="80" autocomplete="off" list="fxColabs" placeholder="Escolha da equipe ou digite o nome" value="' + esc(v.desc || "") + '"><datalist id="fxColabs">' + colabs().map(function (c) { return '<option value="' + esc(c.nome) + '">'; }).join("") + '</datalist></label>';
    else if (dest !== "reserva" && dest !== "ev_receita") h += '<label class="cheio">' + (dest === "invest" ? "Nome do investimento" : "O que foi") + '<input id="fxDesc" maxlength="80" autocomplete="off" placeholder="' + (dest === "invest" ? "ex.: CDB Banco X" : dest === "casa_conta" ? "ex.: Conta de luz" : "ex.: Almoço da equipe") + '" value="' + esc(v.desc || "") + '"></label>';
    if (dest === "casa_gasto" || dest === "casa_receita") h += '<label class="cheio">Categoria<select id="fxCat">' + (dest === "casa_receita" ? ["Salário", "Renda extra", "Outros"] : CAT_CASA).concat(v.cat && CAT_CASA.indexOf(v.cat) < 0 ? [v.cat] : []).filter(function (c, i, a) { return a.indexOf(c) === i; }).map(function (c) { return '<option' + (c === v.cat ? " selected" : "") + '>' + esc(c) + '</option>'; }).join("") + '</select></label>';
    if (d.evento) h += '<label class="cheio">Qual evento<select id="fxEv">' + (evs.length ? '<option value="">Escolha o evento…</option>' + evs.map(function (e) { return '<option value="' + esc(e.id) + '"' + (String(e.id) === String(v.evId) ? " selected" : "") + '>' + esc((e.data ? dataBR(e.data) + " · " : "") + (e.nome || "Evento")) + '</option>'; }).join("") : '<option value="">Você ainda não tem eventos cadastrados</option>') + '</select></label>';
    if (dest === "cache") h += '<label>Situação<select id="fxPago"><option value="nao"' + (v.pago ? "" : " selected") + '>NÃO PAGO (a pagar)</option><option value="sim"' + (v.pago ? " selected" : "") + '>PAGO ✓</option></select></label><label>Observação<input id="fxObs" maxlength="80" autocomplete="off" placeholder="opcional" value="' + esc(v.obs || "") + '"></label>';
    if (dest === "invest") h += '<label>Tipo<select id="fxClasse">' + CLASSES.map(function (c) { return '<option' + (c === v.classe ? " selected" : "") + '>' + c + '</option>'; }).join("") + '</select></label><label>Operação<select id="fxOp">' + ["Aplicação", "Resgate", "Rendimento", "Saldo atual"].map(function (c) { return '<option' + (c === v.op ? " selected" : "") + '>' + c + '</option>'; }).join("") + '</select></label>';
    if (dest === "neg_entrada" || dest === "ev_receita") {   /* 10/12: SERVIÇO × PRODUTO (padrão serviço) — o Simples cobra percentuais diferentes de serviço e de venda */
      var misto = dest === "ev_receita" && F && F.modo === "editar", nat = v.nat === "p" ? "p" : v.nat === "m" && misto ? "m" : "s";
      var ops = [["s", "🛠", "SERVIÇO", "trabalho prestado"], ["p", "📦", "PRODUTO", "venda de mercadoria"]].concat(misto ? [["m", "➕", "OS DOIS", "parte serviço, parte produto"]] : []);
      h += '<div class="cheio lc-nat"><span class="lc-nat-t">Este recebimento é de</span><div class="lc-ops" role="group" aria-label="Serviço ou produto">' + ops.map(function (q) { return '<button type="button" class="lc-op' + (nat === q[0] ? " on" : "") + '" data-nat="' + q[0] + '" aria-pressed="' + (nat === q[0]) + '"><i>' + q[1] + '</i>' + q[2] + '<small>' + q[3] + '</small></button>'; }).join("") + '</div><input type="hidden" id="fxNat" value="' + nat + '">' +
        '<label id="fxProdBox"' + (nat === "m" ? "" : " hidden") + '>Quanto deste valor é venda de produto (R$)<input id="fxProd" inputmode="decimal" autocomplete="off" placeholder="0,00" value="' + esc(v.prod ? String(v.prod).replace(".", ",") : "") + '"></label>' +
        '<p class="lc-nota">Já vem como SERVIÇO. Marque PRODUTO quando for venda de mercadoria: o imposto do Simples é diferente e o PRÓ-LABORE E LUCRO usa essa separação.</p>' +
        (dest === "neg_entrada" ? '<label class="lc-nf"><input type="checkbox" id="fxNf"' + (v.nf === "nao" ? "" : " checked") + '> Emiti nota fiscal deste recebimento</label><p class="lc-nota">Sem nota fiscal, o valor entra no caixa e nos indicadores, mas fica fora da guia de imposto estimada (Configuração fiscal).</p>' : "") + '</div>'; }
    return h + '</div><div class="lc-resumo" id="fxResumo">Vai para <b>' + d.rot + '</b> e alimenta: ' + d.alimenta.join(", ") + '.</div>';
  }
  function lerCampos() { var g = function (id) { var e = $(id); return e ? e.value.trim() : ""; }; return {valor: g("fxValor"), data: g("fxData"), desc: g("fxDesc"), cat: g("fxCat"), evId: g("fxEv"), classe: g("fxClasse"), op: g("fxOp"), obs: g("fxObs"), pago: g("fxPago"), nat: g("fxNat"), prod: g("fxProd"), nf: $("fxNf") ? ($("fxNf").checked ? "sim" : "nao") : ""}; }
  function guardarCampos(vai) {   /* troca de tipo ou de lugar sem perder o que já foi digitado */
    if (!F.dest) return F.guardado; var era = F.que === "cartao", g = era ? lerCartao() : lerCampos();
    if (era && !($("ccPri") && $("ccPri").getAttribute("data-mao"))) delete g.primeira;
    if (era === (vai === "cartao")) return g;
    return era ? {valor: g.total || "", data: g.compra, desc: g.desc, cat: g.cat, evId: g.evId} : {valorTxt: g.valor, compra: g.data, desc: g.desc, cat: g.cat, evId: g.evId};
  }
  function desenharNovo() {
    var h = '<div class="lc-passo"><h4><em>1</em>O QUE É?</h4><div class="lc-ops">' + QUE_USO.map(function (q) { return '<button type="button" class="lc-op' + (F.que === q[0] ? " on" : "") + '" data-que="' + q[0] + '" style="--c:' + q[4] + '" aria-pressed="' + (F.que === q[0]) + '"><i>' + q[1] + '</i>' + q[2] + '<small>' + q[3] + '</small></button>'; }).join("") + '</div></div>';
    var ops = F.que ? ONDE_USO[F.que] : null;
    if (ops && ops.length > 1) h += '<div class="lc-passo"><h4><em>2</em>' + (F.que === "entrada" ? "DE ONDE VEIO?" : "É DE ONDE?") + '</h4><div class="lc-ops">' + ops.map(function (q) { return '<button type="button" class="lc-op' + (F.dest === q[0] ? " on" : "") + '" data-dest="' + q[0] + '" aria-pressed="' + (F.dest === q[0]) + '"><i>' + q[1] + '</i>' + q[2] + '<small>' + q[3] + '</small></button>'; }).join("") + '</div></div>';
    if (F.dest) h += '<div class="lc-passo"><h4><em>' + (ops.length > 1 ? 3 : 2) + '</em>' + (F.que === "cartao" ? "A COMPRA" : "QUANTO E QUANDO?") + '</h4>' + (F.que === "cartao" ? camposCartao(F.guardado) : campos(F.dest, F.guardado)) + '</div><div class="lc-linha"><button type="button" class="lc-bt pri" id="fxLancar">✓ LANÇAR</button><button type="button" class="lc-bt" id="fxLancarOutro">✓ LANÇAR E FAZER OUTRO</button></div>';
    $("lcFxTit").textContent = CASA ? "NOVO LANÇAMENTO · MINHA CASA (PF)" : "NOVO LANÇAMENTO · MINHA EMPRESA (PJ)"; $("lcFxCorpo").innerHTML = h; ccAtualizar();
  }
  function desenharEditar() {
    var o = F.o, grupo = DEST[o.dest].grupo, podem = Object.keys(DEST).filter(function (k) { return DEST[k].grupo === grupo && DEST[k].amb === DEST[o.dest].amb; });   /* muda de lugar só DENTRO do ambiente */
    var h = '<div class="lc-passo"><h4><em>↪</em>PARA ONDE FOI</h4><div class="lc-form"><label class="cheio">Este lançamento está em<select id="fxDest"' + (podem.length < 2 ? " disabled" : "") + '>' + podem.map(function (k) { return '<option value="' + k + '"' + (k === F.dest ? " selected" : "") + '>' + DEST[k].rot + '</option>'; }).join("") + '</select></label></div>' + (podem.length > 1 ? '<p class="lc-nota">Trocar aqui tira o lançamento de onde está e põe no lugar novo, com o mesmo valor.</p>' : "") + '</div>' +
      '<div class="lc-passo"><h4><em>✎</em>VALOR E DADOS</h4>' + campos(F.dest, F.guardado) + '</div><div class="lc-linha"><button type="button" class="lc-bt pri" id="fxSalvar">✓ SALVAR</button><button type="button" class="lc-bt perigo" id="fxExcluir">✕ EXCLUIR</button></div>';
    $("lcFxTit").textContent = "ALTERAR LANÇAMENTO"; $("lcFxCorpo").innerHTML = h;
  }
  function validar(dest, f) { if (!(num(f.valor) > 0)) return "Digite o valor."; if (f.nat === "m" && !(num(f.prod) > 0 && num(f.prod) < num(f.valor))) return "Diga quanto é produto (menos que o total)."; if (DEST[dest].evento && !f.evId) return "Escolha o evento."; if (dest === "cache" && !f.desc) return "Diga quem recebe o cachê."; if (!f.desc && dest !== "reserva" && dest !== "ev_receita") f.desc = f.cat || DEST[dest].rot.split("› ").pop(); return ""; }
  function lancar(outro) { if (F.que === "cartao") { lancarCartao(outro); return; }
    var f = lerCampos(), m = validar(F.dest, f); if (m) { aviso($("lcFxAviso"), m, true); return; }
    try { criar(F.dest, f); } catch (e) { aviso($("lcFxAviso"), e.message || "Não consegui lançar.", true); return; }
    var txt = "✓ Lançado: " + brl(num(f.valor)) + " em " + DEST[F.dest].rot + ".";
    if ((f.data || "").slice(0, 7) && f.data.slice(0, 7) !== MES) MES = f.data.slice(0, 7);
    if (outro) { F.guardado = {data: f.data, evId: f.evId, cat: f.cat, pago: f.pago === "sim", nat: f.nat, nf: f.nf}; desenhar(); desenharNovo(); aviso($("lcFxAviso"), txt + " Pode lançar o próximo."); var c = $("fxValor"); if (c) c.focus(); }
    else { fecharFolha(); desenhar(); aviso($("lcAviso"), txt); }
  }
  function salvar() {
    var o = F.o, f = lerCampos(), m = validar(F.dest, f); if (m) { aviso($("lcFxAviso"), m, true); return; }
    try {
      if (F.dest === o.dest && (o.fonte === "cache" || !DEST[o.dest].evento || f.evId === o.evId)) alterarNoLugar(o, f);
      else { if (o.fonte === "conta") f.pago = o.pago; criar(F.dest, f); apagar(o); }   /* cria no lugar novo e só então tira do antigo */
    } catch (e) { aviso($("lcFxAviso"), e.message || "Não consegui salvar.", true); return; }
    var mudou = F.dest !== o.dest; fecharFolha(); desenhar(); aviso($("lcAviso"), mudou ? "✓ Mudou de lugar: agora está em " + DEST[mudou ? lerDest : o.dest].rot + "." : "✓ Alterado.");
  }
  var lerDest = "";
  function excluir(o) { if (!o) return; if (!confirm("Excluir este lançamento?\n\n" + (o.desc || "") + " · " + brl(o.valor) + "\n" + onde(o) + (o.fonte === "evrec" ? "\n\nO evento volta para NÃO RECEBIDO." : "") + "\n\nEle sai também dos indicadores.")) return; apagar(o); if (F) fecharFolha(); desenhar(); aviso($("lcAviso"), "Lançamento excluído."); }

  /* ---------- ligações ---------- */
  $("lcNovo").onclick = function () { F = {modo: "novo", que: null, dest: null, guardado: {}}; desenharNovo(); abrirFolha(); };
  $("lcFxFechar").onclick = fecharFolha;
  $("lcMes").onchange = function () { MES = this.value; desenhar(); };
  ["lcPeriodo", "lcTipo", "lcOrdem"].forEach(function (id) { $(id).onchange = desenharLista; }); $("lcBusca").oninput = desenharLista;
  $("lcNichos").addEventListener("click", function (e) { var b = e.target.closest("[data-n]"); if (!b) return; NICHO = b.dataset.n; desenhar(); });
  $("lcItensModo").onclick = function () { IT_TODOS = !IT_TODOS; IT_EST = {}; try { localStorage.setItem("ui_lc_itens", IT_TODOS ? "abertos" : "fechados"); } catch (e) { } desenharLista(); };
  $("lcDiasModo").onclick = function () { DIAS_F = !DIAS_F; DIA_EST = {}; desenharLista(); };
  function alternarItem(it) { if (!it) return; var uid = it.getAttribute("data-uid"), ab = !itemAberto(uid); IT_EST[uid] = ab; it.classList.toggle("fech", !ab); var t = it.querySelector(".t"); if (t) t.setAttribute("aria-expanded", String(ab)); }
  $("lcLista").addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".lc-item .t")) { e.preventDefault(); alternarItem(e.target.closest(".lc-item")); } });
  $("lcLista").addEventListener("click", function (e) {
    var dd = e.target.closest(".lc-dia"); if (dd) { var d0 = dd.getAttribute("data-dia"); DIA_EST[d0] = !diaFechado(d0); desenharLista(); return; }
    var b = e.target.closest("[data-ed],[data-del],[data-pg],[data-cg]");
    if (!b) { if (!e.target.closest("a,button")) alternarItem(e.target.closest(".lc-item")); return; }
    if (b.dataset.cg) { var cc = achar(b.dataset.cg); if (cc) pagarCache(cc.id); setTimeout(desenhar, 0); return; }
    if (b.dataset.del) { var od = achar(b.dataset.del); if (od && od.cc && od.cc.de > 1) abrirCompra(od); else if (od && od.cc) excluirCompra(od, "tudo"); else excluir(od); return; }
    if (b.dataset.pg) { var c = achar(b.dataset.pg); if (!c) return; var l = ler("casa_contas"), x = l.filter(function (y) { return String(y.id) === String(c.id); })[0]; if (x) { x.c3 = c.pago ? "Não" : "Sim"; gravar("casa_contas", l); } setTimeout(desenhar, 0); return; }
    var o = achar(b.dataset.ed); if (!o) return; if (o.cc) { abrirCompra(o); return; } F = {modo: "editar", o: o, dest: o.dest, guardado: {valor: o.valor, data: /^\d{4}-\d{2}-\d{2}/.test(o.data || "") ? o.data.slice(0, 10) : hoje(), desc: o.fonte === "evrec" || o.fonte === "reserva" ? "" : o.fonte === "cache" ? o.colab : o.desc, obs: o.obs, pago: o.pago, cat: o.cat, evId: o.evId, classe: o.cat, op: o.op, nat: o.nat, prod: o.prod, nf: o.nf}}; desenharEditar(); abrirFolha();
  });
  $("lcFxCorpo").addEventListener("click", function (e) {
    var b = e.target.closest("[data-nat],[data-que],[data-dest],[data-cc],[data-ccdel],#ccSalvar,#fxLancar,#fxLancarOutro,#fxSalvar,#fxExcluir"); if (!b || !F) return;
    if (b.dataset.cc) { $("ccCartao").value = b.dataset.cc; if (+b.dataset.v) $("ccVence").value = b.dataset.v; $("ccFecha").value = +b.dataset.f || ""; $("ccPri").removeAttribute("data-mao"); [].forEach.call(b.parentNode.children, function (x) { x.classList.toggle("on", x === b); }); ccAtualizar(); return; }
    if (b.dataset.ccdel) { excluirCompra(F.o, b.dataset.ccdel); return; }
    if (b.id === "ccSalvar") { salvarCompra(); return; }
    if (b.dataset.nat) { $("fxNat").value = b.dataset.nat; [].forEach.call(b.parentNode.children, function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); }); var pb = $("fxProdBox"); if (pb) { pb.hidden = b.dataset.nat !== "m"; if (!pb.hidden) $("fxProd").focus(); } return; }
    if (b.dataset.que) { var g = guardarCampos(b.dataset.que); F.que = b.dataset.que; F.dest = ONDE_USO[F.que].length === 1 ? ONDE_USO[F.que][0][0] : null; F.guardado = g; desenharNovo(); aviso($("lcFxAviso"), ""); return; }
    if (b.dataset.dest) { F.guardado = guardarCampos(F.que); F.dest = b.dataset.dest; if (F.modo === "compra") { desenharCompra(); return; } desenharNovo(); aviso($("lcFxAviso"), ""); var c = $("fxValor"); if (c && !c.value) c.focus(); return; }
    if (b.id === "fxLancar") lancar(false); else if (b.id === "fxLancarOutro") lancar(true); else if (b.id === "fxSalvar") { lerDest = F.dest; salvar(); } else excluir(F.o);
  });
  $("lcFxCorpo").addEventListener("input", function (e) { if (!/^cc/.test(e.target.id || "")) return; if (e.target.id === "ccPri") e.target.setAttribute("data-mao", "1"); else if (/^cc(Vence|Fecha|Compra|Ini)$/.test(e.target.id)) $("ccPri").removeAttribute("data-mao"); if (e.target.id === "ccIni") e.target.setAttribute("data-q", e.target.value); ccAtualizar(); });
  $("lcFatCorpo").addEventListener("click", function (e) { var b = e.target.closest("[data-fat]"); if (!b) return; $("lcBusca").value = $("lcBusca").value === b.dataset.fat ? "" : b.dataset.fat; NICHO = ""; desenhar(); var a = $("lcTitLista"); if ($("lcBusca").value && a) a.scrollIntoView({behavior: "smooth", block: "start"}); });
  $("lcFxCorpo").addEventListener("change", function (e) { if (e.target.id === "fxDest" && F && F.modo === "editar") { F.guardado = lerCampos(); F.dest = e.target.value; desenharEditar(); } });
  $("lcFxCorpo").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT" && F) { e.preventDefault(); if (F.modo === "compra") salvarCompra(); else if (F.modo === "novo") { if (F.dest) lancar(false); } else { lerDest = F.dest; salvar(); } } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("lcFolha").hidden) fecharFolha(); });
  window.addEventListener("bw-dados", function () { if ($("lcFolha").hidden) desenhar(); });   /* Assistente lançou algo → a lista atualiza */
  window.addEventListener("storage", function (e) { if (e.key && e.key.indexOf("bw_") === 0 && $("lcFolha").hidden) desenhar(); });
  var vb = $("btnVoltar"); if (vb) vb.onclick = function () { if (history.length > 1) history.back(); else location.href = "./"; };
  (async function () { var el = $("userBox"); if (!el) return; var u = null; try { var c = window.BWSync && BWSync.cliente && BWSync.cliente(), s = c ? await c.auth.getSession() : null; u = s && s.data && s.data.session && s.data.session.user; } catch (e) {}
    el.innerHTML = u ? '<a href="login.html" class="bw-logado" title="Conta: ' + esc(u.email) + '"><i></i>LOGADO</a>' : '<a href="login.html" class="bw-btn bw-btn--vidro" style="min-height:34px;padding:0 14px;font-size:12px">LOGIN</a>'; })();
  try { var pr = new URLSearchParams(location.search);   /* atalhos de outras telas: ?nicho=evento&tipo=e&periodo=tudo */
    if (NICHOS[pr.get("nicho")] && NICHOS_AMB[AMB][pr.get("nicho")]) NICHO = pr.get("nicho"); if (pr.get("tipo") === "e" || pr.get("tipo") === "s") $("lcTipo").value = pr.get("tipo"); if (pr.get("periodo") === "tudo") $("lcPeriodo").value = "tudo"; } catch (e) {}
  try { $("fzMes").value = hoje().slice(0, 7); $("fzAdd").onclick = criarFixo;
    $("lcFixosLista").addEventListener("click", function (e) { var b = e.target.closest("[data-delfixo]"); if (b) { apagarFixo(b.dataset.delfixo); return; } b = e.target.closest("[data-natfixo]"); if (b) trocarNatFixo(b.dataset.natfixo); });
    $("fzTipo").addEventListener("change", fixoNatVer); fixoNatVer();
    $("fzNatBox").addEventListener("click", function (e) { var b = e.target.closest("[data-fznat]"); if (!b) return; $("fzNat").value = b.dataset.fznat; [].forEach.call($("fzNatBox").querySelectorAll("[data-fznat]"), function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); }); } catch (e) {}
  $("lcPdf").onclick = function () { var b = this; b.disabled = true; pdfMes().then(function (r) { var a = document.createElement("a"); a.href = URL.createObjectURL(r.blob); a.download = r.nome; document.body.appendChild(a); a.click(); a.remove(); aviso($("lcAviso"), "✓ PDF do mês gerado (" + r.linhas + " lançamentos)."); })
    .catch(function (e) { aviso($("lcAviso"), "Não deu para gerar o PDF: " + (e && e.message || e), true); }).then(function () { b.disabled = false; }); };
  $("lcFalar").onclick = function () { if (window.BWAgente) BWAgente.abrir(false); else aviso($("lcAviso"), "O assistente ainda está carregando. Tente de novo em instantes.", true); };
  var abas = $("lcAbas"); if (abas) abas.addEventListener("click", function (e) { var b = e.target.closest("[data-amb]"); if (b) { e.preventDefault(); trocarAmb(b.getAttribute("data-amb")); } });
  aplicarAmb(); expandirFixos(); try { espelharEventos(); } catch (e) { }   /* 29/11: refaz os espelhos evento → fluxo ao abrir (um valor corrigido no evento deixava o fluxo com o antigo) */
  desenhar();
  try { if (/[?&]novo=1/.test(location.search)) $("lcNovo").click(); } catch (e) {}
  setTimeout(function () { expandirFixos(); desenhar(); }, 1500);   /* a sincronia ao abrir pode trazer dados da conta */
  window.__lanc = {ccPrimeira: ccPrimeira, ccPartes: ccPartes, ccParcelas: ccParcelas, ccCartoes: ccCartoes, pdfMes: pdfMes, expandirFixos: expandirFixos, itens: itens, desenhar: desenhar, criar: criar, DEST: DEST, espelhar: espelharEventos, amb: function () { return AMB; }, trocarAmb: trocarAmb};
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () { });
})();
