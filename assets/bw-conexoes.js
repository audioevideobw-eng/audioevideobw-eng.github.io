/* CONEXÕES (10/12/2026, pedido do dono) — ligar duas contas do ecossistema e compartilhar SÓ cartões enxutos.
   Tipos: EQUIPE (eventos em que a pessoa está na equipe ou tem cachê lançado + os cachês DELA), PARCEIRO (eventos que o dono marca um a um)
   e CLIENTE (os eventos daquele cliente). Vai o histórico inteiro, não só o que vem pela frente.
   NUNCA sai daqui: valor do contrato, quem contratou, custos, lucro, cachê dos outros — o cartão do evento é montado por cartaoDe() e o do
   cachê por cartaoCache(), que listam os campos um a um (o valor do cachê só vai com "mostrar valor" ligado na conexão).
   Carregado pelo layout.js em toda página logada: publica os cartões quando os eventos mudam e guarda no APARELHO o que chegou
   (ui_conexoes_cache — é o que a agenda e a página Conexões leem). Banco: docs/sql/2026-12-10-conexoes.sql. */
(function () {
  "use strict";
  if (window.BWConexoes) return;
  var CACHE = "ui_conexoes_cache", ESTADO = "ui_conexoes_estado";
  var CORES = ["#4C8DFF", "#F59E0B", "#22C55E", "#EC4899", "#8B5CF6", "#14B8A6", "#EF4444", "#EAB308"];
  function ler(k) { try { var o = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "null"); var v = o && o.value !== undefined ? o.value : o; return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function lerUi(k, p) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? p : v; } catch (e) { return p; } }
  function gravaUi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function cli() { return window.BWSync && BWSync.cliente ? BWSync.cliente() : null; }
  async function uid() { var c = cli(); if (!c) return ""; try { var s = await c.auth.getSession(); return (s.data && s.data.session && s.data.session.user && s.data.session.user.id) || ""; } catch (e) { return ""; } }
  function hoje(d) { var x = d ? new Date(d) : new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  function token() { var a = new Uint8Array(20); crypto.getRandomValues(a); var s = ""; for (var i = 0; i < a.length; i++) s += (a[i] % 36).toString(36); return s + Date.now().toString(36); }
  function txt(v, n) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 120); }
  function erroDe(e) { var m = String((e && (e.message || e.code)) || e || "");
    if (/does not exist|schema cache|PGRST205|42P01|PGRST202/i.test(m)) return "INATIVO";
    if (/bw_conexoes_tipo_check/.test(m)) return "TIPO_INATIVO";
    var c = /(LIMITE_CONEXOES|LIMITE_CARTOES|CONVITE_INVALIDO|CONVITE_USADO|PROPRIO_CONVITE|JA_CONECTADO|SEM_LOGIN)/.exec(m); return c ? c[1] : (m || "ERRO"); }
  var MSG = { INATIVO: "As conexões ainda estão sendo ativadas.", LIMITE_CONEXOES: "Limite de 60 conexões por conta.", CONVITE_INVALIDO: "Este convite não existe mais.",
    CONVITE_USADO: "Este convite já foi usado ou venceu. Peça um novo.", PROPRIO_CONVITE: "Este convite é seu: mande o link para a outra pessoa.",
    JA_CONECTADO: "Vocês já estão conectados.", TIPO_INATIVO: "Este tipo de conexão ainda está sendo ativado.", SEM_LOGIN: "Entre na sua conta para continuar." };
  function msg(c) { return MSG[c] || "Não deu certo agora. Tente de novo."; }

  /* o cartão que atravessa: SÓ estes campos (nada de valor, de quem contratou nem de custos) */
  function cartaoDe(e) {
    return { nome: txt(e.nome, 90), data: txt(e.data, 10), dataFim: e.dataFim && e.dataFim > e.data ? txt(e.dataFim, 10) : "", local: txt(e.local, 120),
      montagem: txt(e.montagem, 10), desmontagem: txt(e.desmontagem, 10), hora: txt(e.hora, 20), status: txt(e.status, 30) };
  }
  function norm(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase(); }
  function num(v) { try { if (window.__bwNum) return +window.__bwNum(v) || 0; } catch (e) {} var n = parseFloat(v); return isFinite(n) ? n : 0; }
  /* o cartão do CACHÊ: só o da própria pessoa — evento, data, pago ou não e, se a conexão deixar, o valor */
  function cartaoCache(p, mostra, nomeEv) {
    return { evento: txt(nomeEv || p.evento, 90), evRef: txt(p.eventoId, 60), data: txt(p.data, 10), pago: !!p.pago, pagoEm: p.pago && /^\d{4}-\d\d-\d\d$/.test(p.dataPag || "") ? p.dataPag : "", valor: mostra ? Math.round(num(p.valor) * 100) / 100 : null };
  }
  function cachesDoColab(colabId) {
    var col = ler("neg_equipe_colaboradores").filter(function (c) { return c && String(c.id) === String(colabId); })[0], nome = norm(col && col.nome);
    return ler("neg_equipe_pagamentos").filter(function (p) { return p && p.id != null && (String(p.colabId || "") === String(colabId) || (!p.colabId && nome && norm(p.colab) === nome)); });
  }
  function fimEv(e) { return e.dataFim && e.dataFim > e.data ? e.dataFim : e.data; }
  function valeEv(e) { return e && e.id && e.data && !/cancel/i.test(e.status || ""); }
  /* O QUE CADA CONEXÃO DEVE VER (histórico inteiro; os mais recentes primeiro quando passa do limite) */
  function querDe(cx) {
    var evs = ler("neg_eventos").filter(valeEv), out = { evento: {}, cache: {} }, lista = [], tipo = cx.tipo || "equipe";
    if (tipo === "social") return out;   /* 13/12: conexão só de redes sociais — nenhum cartão de evento ou cachê */
    if (tipo === "parceiro") lista = evs.filter(function (e) { return (e.parceiros || []).map(String).indexOf(String(cx.id)) > -1; });
    else if (tipo === "cliente") { var alvo = norm(cx.colab_id); lista = alvo ? evs.filter(function (e) { return norm(e.cliente) === alvo; }) : []; }
    else if (cx.colab_id) {
      var eqs = ler("neg_equipe_equipes"), meus = cachesDoColab(cx.colab_id), comCache = {}, nomes = {};
      meus.forEach(function (p) { comCache[String(p.eventoId || "")] = 1; });
      ler("neg_eventos").forEach(function (e) { if (e && e.id) nomes[String(e.id)] = e.nome || ""; });
      lista = evs.filter(function (e) {
        if (comCache[String(e.id)]) return true;
        var eq = eqs.filter(function (q) { return String(q.id) === String(e.equipeId || ""); })[0];
        return !!eq && (eq.membros || []).map(String).indexOf(String(cx.colab_id)) > -1;
      });
      meus.sort(function (a, b) { return String(b.data || "").localeCompare(String(a.data || "")); }).slice(0, 140).forEach(function (p) {
        out.cache[String(p.id)] = cartaoCache(p, cx.mostra_valor !== false, nomes[String(p.eventoId)]); });
    }
    lista.sort(function (a, b) { return String(fimEv(b)).localeCompare(String(fimEv(a))); }).slice(0, 250).forEach(function (e) { out.evento[String(e.id)] = cartaoDe(e); });
    return out;
  }
  function eventosDoColab(colabId) { return querDe({ tipo: "equipe", colab_id: colabId }).evento; }
  function mesmo(a, b) { function o(x) { var r = {}; Object.keys(x || {}).sort().forEach(function (k) { r[k] = x[k]; }); return JSON.stringify(r); } return o(a) === o(b); }

  async function listar() {
    var c = cli(), eu = await uid(); if (!c || !eu) return { erro: "SEM_LOGIN", minhas: [], comigo: [], eu: "" };
    var r = await c.from("bw_conexoes").select("*").order("criado", { ascending: false });
    if (r.error) return { erro: erroDe(r.error), minhas: [], comigo: [], eu: eu };
    var l = r.data || [];
    return { eu: eu, minhas: l.filter(function (x) { return x.dono === eu; }), comigo: l.filter(function (x) { return x.convidado === eu; }) };
  }
  async function convidar(o) {
    var c = cli(); if (!c || !(await uid())) throw new Error("SEM_LOGIN");
    var t = token();
    var r = await c.from("bw_conexoes").insert({ token: t, tipo: /^(parceiro|cliente|social)$/.test(o.tipo || "") ? o.tipo : "equipe", nome_dono: txt(o.nomeDono, 80) || "Minha empresa", nome_convidado: txt(o.nome, 80), colab_id: txt(o.colabId, 60), mostra_valor: o.mostraValor !== false }).select();
    if (r.error) throw new Error(erroDe(r.error));
    return { token: t, link: link(t), linha: (r.data || [])[0] };
  }
  function link(t) { return new URL("conexoes.html?c=" + encodeURIComponent(t), location.href).href; }
  async function ver(t) { var c = cli(); if (!c) throw new Error("SEM_LOGIN"); var r = await c.rpc("bw_conexao_ver", { p_token: t }); if (r.error) throw new Error(erroDe(r.error)); return r.data; }
  async function aceitar(t) { var c = cli(); if (!c) throw new Error("SEM_LOGIN"); var r = await c.rpc("bw_conexao_aceitar", { p_token: t }); if (r.error) throw new Error(erroDe(r.error)); gravaUi(ESTADO, {}); return r.data; }
  async function desconectar(id) { var c = cli(); var r = await c.from("bw_conexoes").delete().eq("id", id); if (r.error) throw new Error(erroDe(r.error)); gravaUi(ESTADO, {}); return true; }
  async function mudar(id, campos) { var c = cli(), m = {};
    if ("mostraValor" in campos) m.mostra_valor = !!campos.mostraValor; if ("colabId" in campos) m.colab_id = txt(campos.colabId, 60); if ("nome" in campos) m.nome_convidado = txt(campos.nome, 80);
    var r = await c.from("bw_conexoes").update(m).eq("id", id); if (r.error) throw new Error(erroDe(r.error)); return true; }
  async function responder(id, resp) { var c = cli(); var r = await c.rpc("bw_compartilhado_responder", { p_id: id, p_resposta: resp }); if (r.error) throw new Error(erroDe(r.error)); return r.data; }
  async function cartoes() { var c = cli(); var r = await c.from("bw_compartilhados").select("*"); if (r.error) throw new Error(erroDe(r.error)); return r.data || []; }

  /* PUBLICAR: compara o que deveria estar lá com o que está e manda só a diferença (cria, muda, apaga) */
  async function publicar(lista, existentes) {
    var c = cli(), eu = await uid(); if (!c || !eu) return { n: 0 };
    lista = lista || (await listar()).minhas; existentes = existentes || await cartoes();
    var n = 0;
    for (var i = 0; i < lista.length; i++) {
      var cx = lista[i]; if (cx.status !== "ativa" || cx.dono !== eu) continue;
      var quer = querDe(cx), novos = [];
      var tem = existentes.filter(function (x) { return x.conexao === cx.id && x.dono === eu; });
      for (var j = 0; j < tem.length; j++) {
        var t = tem[j], grupo = quer[t.tipo] || {}, q = grupo[t.ref];
        if (!q) { await c.from("bw_compartilhados").delete().eq("id", t.id); n++; }
        else { if (!mesmo(q, t.dados)) { await c.from("bw_compartilhados").update({ dados: q }).eq("id", t.id); n++; } delete grupo[t.ref]; }
      }
      ["evento", "cache"].forEach(function (tp) { Object.keys(quer[tp]).forEach(function (ref) { novos.push({ conexao: cx.id, tipo: tp, ref: ref, dados: quer[tp][ref] }); }); });
      for (var k = 0; k < novos.length; k += 100) { var r = await c.from("bw_compartilhados").insert(novos.slice(k, k + 100)); if (!r.error) n += Math.min(100, novos.length - k); }
    }
    return { n: n };
  }

  /* o que chegou para mim → cache do aparelho (agenda e página leem daqui) */
  function montarCache(eu, comigo, todos, minhas) {
    var itens = [];
    comigo.filter(function (x) { return x.status === "ativa"; }).forEach(function (cx, i) {
      todos.filter(function (s) { return s.conexao === cx.id && s.dono !== eu; }).forEach(function (s) {
        itens.push({ id: s.id, conexao: cx.id, tipoCx: cx.tipo || "equipe", empresa: cx.nome_dono, cor: CORES[i % CORES.length], tipo: s.tipo, dados: s.dados || {}, resposta: s.resposta || "", atualizado: s.atualizado });
      });
    });
    var ant = lerUi(CACHE, null), meu = ant && ant.dono === eu, vistos = (meu && ant.vistos) || {};
    /* 11/12: cachê que vira PAGO depois que a conexão existe → aviso no sino (a 1ª leitura só guarda o estado, sem avisar o histórico) */
    var pagoAnt = (meu && ant.pago) || null, avPago = (meu && ant.avPago) || {}, avDesp = (meu && ant.avDesp) || {}, pago = {};
    itens.forEach(function (i) { if (i.tipo !== "cache") return; var p = !!i.dados.pago; pago[i.id] = p;
      if (pagoAnt && pagoAnt[i.id] !== true && p && !jaLancado(i.id)) avPago[i.id] = 1;
      if (!p) delete avPago[i.id];
      if (pagoAnt && pagoAnt[i.id] === true && !p && jaLancado(i.id)) avDesp[i.id] = 1;
      if (p) delete avDesp[i.id]; });
    Object.keys(avPago).concat(Object.keys(avDesp)).forEach(function (k) { if (!(k in pago)) { delete avPago[k]; delete avDesp[k]; } });
    /* cachê que a pessoa já lançou e sumiu da lista da empresa (excluiu o cachê ou o evento) → aviso, o lançamento dela fica */
    var avRem = (meu && ant.avRem) || {};
    ((meu && ant.itens) || []).forEach(function (o) { if (o.tipo === "cache" && !(o.id in pago) && jaLancado(o.id) && comigo.some(function (x) { return x.id === o.conexao && x.status === "ativa"; }))
      avRem[o.id] = { evento: txt(o.dados && o.dados.evento, 90), empresa: txt(o.empresa, 60) }; });
    Object.keys(avRem).forEach(function (k) { if (k in pago || !jaLancado(k)) delete avRem[k]; });
    /* LADO DA EMPRESA: quem disse "não recebi" num cachê marcado como pago */
    var nomes = {}; (minhas || []).forEach(function (x) { nomes[x.id] = x.nome_convidado || "A pessoa"; });
    var disp = todos.filter(function (s) { return s.dono === eu && s.tipo === "cache" && s.resposta === "nao" && s.dados && s.dados.pago; })
      .map(function (s) { return { id: s.id, quem: txt(nomes[s.conexao] || "A pessoa", 60), evento: txt(s.dados.evento, 90), data: txt(s.dados.data, 10) }; });
    var cache = { dono: eu, t: Date.now(), itens: itens, vistos: vistos, pend: 0, pago: pago, avPago: avPago, avDesp: avDesp, avRem: avRem, disputas: disp };
    gravaUi(CACHE, cache); return cache;
  }
  function cache() { var c = lerUi(CACHE, null); return c && c.itens ? c : { itens: [], vistos: {} }; }
  /* 11/12: trabalho novo espera a autorização da pessoa (✓ PÔR NA MINHA AGENDA / RECUSAR) — conta até ela responder */
  function aConfirmar() { var c = cache(); return c.itens.filter(function (i) { return i.tipo === "evento" && i.tipoCx !== "cliente" && !i.resposta && (i.dados.dataFim || i.dados.data || "") >= hoje(); })
    .sort(function (a, b) { return String(a.dados.data || "").localeCompare(String(b.dados.data || "")); }); }
  function pagosNovos() { var c = cache(), av = c.avPago || {}; return c.itens.filter(function (i) { return i.tipo === "cache" && av[i.id] && i.dados.pago && !jaLancado(i.id); }); }
  function despagos() { var c = cache(), av = c.avDesp || {}; return c.itens.filter(function (i) { return i.tipo === "cache" && av[i.id] && !i.dados.pago && jaLancado(i.id); }); }
  /* a empresa mudou o valor de um cachê já lançado (só quando ela mostra o valor) */
  function valorMudou() { var c = cache(), ign = lerUi("ui_conexoes_ignval", {}) || {};
    return c.itens.filter(function (i) { if (i.tipo !== "cache" || i.dados.valor == null || !jaLancado(i.id)) return false;
      var v = BWConexoesLancar.valor(i.id); return v != null && Math.abs(v - i.dados.valor) > 0.009 && ign[i.id] !== i.dados.valor; }); }
  function removidos() { var c = cache(), r = c.avRem || {}; return Object.keys(r).filter(jaLancado).map(function (k) { return { id: k, evento: r[k].evento, empresa: r[k].empresa }; }); }
  function disputas() { var c = cache(), ign = lerUi("ui_conexoes_igndisp", {}) || {}; return (c.disputas || []).filter(function (d) { return !ign[d.id]; }); }
  function novos() { return aConfirmar().length + pagosNovos().length + despagos().length + valorMudou().length + removidos().length + disputas().length; }
  /* LANÇAR O CACHÊ nas contas de quem trabalhou — só com o toque dele (o lançamento em si fica em bw-conexoes-lancar.js) */
  /* o lançamento nas contas de quem recebe mora em assets/bw-conexoes-lancar.js (só no aparelho; este arquivo não toca em dado financeiro) */
  function jaLancado(id) { return !!(window.BWConexoesLancar && BWConexoesLancar.ja(id)); }
  function ondeLancar(conexao) { var p = lerUi("ui_conexoes_lancar", {}); return (p && p[conexao]) || ""; }
  var PAREC = {};
  function itemCache(id) { var i = cache().itens.filter(function (x) { return x.id === id && x.tipo === "cache"; })[0]; if (!i) throw new Error("NAO_ACHEI"); if (!window.BWConexoesLancar) throw new Error("SEM_MODULO"); return i; }
  function avisar() { try { window.dispatchEvent(new Event("bw-conexoes")); } catch (e) {} }
  function guardaOnde(i, onde) { var p = lerUi("ui_conexoes_lancar", {}) || {}; p[i.conexao] = onde; gravaUi("ui_conexoes_lancar", p); }
  /* "recebi" / "não recebi" vai para a empresa como resposta do cartão (o que a pessoa lançou e onde nunca vai) */
  function confirmar(id, sim) { var c = cache(); c.itens.forEach(function (x) { if (x.id === id) x.resposta = sim ? "sim" : "nao"; }); gravaUi(CACHE, c);
    return responder(id, sim ? "sim" : "nao").catch(function () {}); }
  /* forcar = lançar mesmo que exista um lançamento parecido feito à mão */
  function lancarCache(id, onde, valorDigitado, forcar) {
    var c = cache(), i = itemCache(id), v = i.dados.valor != null ? +i.dados.valor : num(valorDigitado);
    if (!forcar && !BWConexoesLancar.ja(id) && v > 0) { var pa = BWConexoesLancar.parecido(i, v, hoje()); if (pa) { PAREC[id] = pa; return "parecido"; } }
    var r = BWConexoesLancar.lancar(i, onde, v, hoje());
    if (r === "ok") { guardaOnde(i, onde); if (i.dados.pago && i.resposta !== "sim") confirmar(id, true); }
    if (c.avPago) { delete c.avPago[id]; gravaUi(CACHE, c); }
    avisar(); return r;
  }
  function parecidoDe(id) { return PAREC[id] || null; }
  /* é o mesmo dinheiro: liga o lançamento feito à mão ao cachê (não duplica) */
  function ligarCache(id) { var c = cache(), i = itemCache(id), pa = PAREC[id]; if (!pa) throw new Error("NAO_ACHEI");
    var r = BWConexoesLancar.ligar(i, pa.onde, pa.id); delete PAREC[id];
    if (r === "ok") { guardaOnde(i, pa.onde); if (i.dados.pago && i.resposta !== "sim") confirmar(id, true); }
    if (c.avPago) { delete c.avPago[id]; gravaUi(CACHE, c); }
    avisar(); return r; }
  function atualizarLanc(id) { var i = itemCache(id), ok = i.dados.valor != null && BWConexoesLancar.atualizar(id, +i.dados.valor); avisar(); return ok; }
  function manterValor(id) { var i = itemCache(id), g = lerUi("ui_conexoes_ignval", {}) || {}; g[id] = i.dados.valor; gravaUi("ui_conexoes_ignval", g); avisar(); }
  function desfazerLanc(id) { var r = BWConexoesLancar.remover(id), c = cache(); if (c.avDesp) delete c.avDesp[id]; if (c.avRem) delete c.avRem[id]; gravaUi(CACHE, c); avisar(); return r; }
  function moverLanc(id, onde) { var ok = BWConexoesLancar.mover(id, onde); if (ok) { var i = cache().itens.filter(function (x) { return x.id === id; })[0]; if (i) guardaOnde(i, onde); } avisar(); return ok; }
  function verDisputa(id) { var g = lerUi("ui_conexoes_igndisp", {}) || {}; g[id] = 1; gravaUi("ui_conexoes_igndisp", g); avisar(); }
  function dispensar(id) { var c = cache(); if (c.avPago) delete c.avPago[id]; if (c.avDesp) delete c.avDesp[id]; if (c.avRem) delete c.avRem[id]; gravaUi(CACHE, c); try { window.dispatchEvent(new Event("bw-conexoes")); } catch (e) {} }
  async function autorizar(id, sim) { await responder(id, sim ? "sim" : "nao"); var c = cache(); c.itens.forEach(function (x) { if (x.id === id) x.resposta = sim ? "sim" : "nao"; }); gravaUi(CACHE, c);
    try { window.dispatchEvent(new Event("bw-conexoes")); window.dispatchEvent(new Event("bw-dados")); } catch (e) {} }
  /* bloco do SINO (layout.js): trabalhos a autorizar, cachês pagos para lançar, cachê que voltou a "a receber" */
  function sinoHtml(esc) {
    var a = aConfirmar(), pg = pagosNovos(), dp = despagos(), vm = valorMudou(), rm = removidos(), ds = disputas(), h = "", MESC = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
    function dt(d) { return d && d.length >= 10 ? d.slice(8, 10) + " " + MESC[+d.slice(5, 7) - 1] : "sem data"; }
    function rs(v) { return "R$ " + (+v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    a.forEach(function (i) { var d = i.dados;
      h += '<div class="bw-av-ev urg"><div class="bw-av-evtop"><span class="bw-av-tile evento">📅</span><a href="conexoes.html#comigo"><b>' + esc(d.nome || "Trabalho") + "</b><small>" + esc(i.empresa || "") + " te escalou · " + esc(dt(d.data)) + (d.dataFim && d.dataFim > d.data ? " a " + esc(dt(d.dataFim)) : "") + (d.local ? " · " + esc(d.local) : "") + "</small></a></div>" +
        '<div class="bw-av-acoes"><button type="button" class="bw-av-bt" data-cxsim="' + esc(i.id) + '">✓ PÔR NA MINHA AGENDA</button><button type="button" class="bw-av-bt" data-cxnao="' + esc(i.id) + '">RECUSAR</button></div></div>'; });
    pg.forEach(function (i) { var d = i.dados, on = ondeLancar(i.conexao);
      h += '<div class="bw-av-ev"><div class="bw-av-evtop"><span class="bw-av-tile conta">💰</span><a href="conexoes.html#comigo"><b>Cachê pago' + (d.valor != null ? " · " + esc(rs(d.valor)) : "") + "</b><small>" + esc(d.evento || "Trabalho") + " · " + esc(i.empresa || "") + "</small></a></div>" +
        '<div class="bw-av-acoes" data-cxbox="' + esc(i.id) + '">' + (d.valor == null ? '<input class="bw-av-val" inputmode="decimal" placeholder="Valor do cachê (R$)" data-cxval="' + esc(i.id) + '" style="max-width:170px;font-size:16px">' : "") +
        (on ? '<button type="button" class="bw-av-bt" data-cxlanc="' + esc(i.id) + '" data-onde="' + on + '">LANÇAR COMO RECEBIDO · ' + (on === "pj" ? "MINHA EMPRESA" : "MINHA CASA") + '</button><button type="button" class="bw-av-bt" data-cxtroca="' + esc(i.id) + '">TROCAR LUGAR</button>'
          : '<button type="button" class="bw-av-bt" data-cxlanc="' + esc(i.id) + '" data-onde="pj">LANÇAR NA MINHA EMPRESA</button><button type="button" class="bw-av-bt" data-cxlanc="' + esc(i.id) + '" data-onde="pf">LANÇAR NA MINHA CASA</button>') +
        '<button type="button" class="bw-av-bt" data-cxdisp="' + esc(i.id) + '">AGORA NÃO</button></div></div>'; });
    dp.forEach(function (i) { var d = i.dados;
      h += '<div class="bw-av-ev urg"><div class="bw-av-evtop"><span class="bw-av-tile conta">⚠</span><a href="lancamentos.html"><b>Cachê voltou para A RECEBER</b><small>' + esc(d.evento || "Trabalho") + " · " + esc(i.empresa || "") + " desmarcou o pagamento. Confira o lançamento que você fez.</small></a></div>" +
        '<div class="bw-av-acoes"><button type="button" class="bw-av-bt" data-cxdesf="' + esc(i.id) + '">TIRAR MEU LANÇAMENTO</button><button type="button" class="bw-av-bt" data-cxdisp="' + esc(i.id) + '">MANTER</button></div></div>'; });
    vm.forEach(function (i) { var d = i.dados;
      h += '<div class="bw-av-ev urg"><div class="bw-av-evtop"><span class="bw-av-tile conta">✎</span><a href="conexoes.html#comigo"><b>Valor do cachê mudou</b><small>' + esc(d.evento || "Trabalho") + " · " + esc(i.empresa || "") + ": você lançou " + esc(rs(BWConexoesLancar.valor(i.id))) + ", agora é " + esc(rs(d.valor)) + "</small></a></div>" +
        '<div class="bw-av-acoes"><button type="button" class="bw-av-bt" data-cxatu="' + esc(i.id) + '">ATUALIZAR MEU LANÇAMENTO</button><button type="button" class="bw-av-bt" data-cxmant="' + esc(i.id) + '">MANTER O MEU</button></div></div>'; });
    rm.forEach(function (i) {
      h += '<div class="bw-av-ev urg"><div class="bw-av-evtop"><span class="bw-av-tile conta">⚠</span><a href="lancamentos.html"><b>Cachê saiu da lista</b><small>' + esc(i.evento || "Trabalho") + " · " + esc(i.empresa || "") + " tirou este cachê. O seu lançamento continua nas suas contas.</small></a></div>" +
        '<div class="bw-av-acoes"><button type="button" class="bw-av-bt" data-cxdesf="' + esc(i.id) + '">TIRAR MEU LANÇAMENTO</button><button type="button" class="bw-av-bt" data-cxdisp="' + esc(i.id) + '">MANTER</button></div></div>'; });
    ds.forEach(function (i) {
      h += '<div class="bw-av-ev urg"><div class="bw-av-evtop"><span class="bw-av-tile conta">⚠</span><a href="conexoes.html#compartilho"><b>' + esc(i.quem) + ' diz que não recebeu</b><small>Cachê de ' + esc(i.evento || "trabalho") + (i.data ? " · " + esc(dt(i.data)) : "") + " está marcado como PAGO. Confira o pagamento.</small></a></div>" +
        '<div class="bw-av-acoes"><button type="button" class="bw-av-bt" data-cxvdisp="' + esc(i.id) + '">VOU CONFERIR</button></div></div>'; });
    return h;
  }
  function sinoLigar(box, refazer) {
    function q(sel) { return [].slice.call(box.querySelectorAll(sel)); }
    function diz(b, t) { var al = b.closest(".bw-av-ev"); if (al) al.querySelector(".bw-av-acoes").innerHTML = '<span class="bw-av-sub">' + t + "</span>"; }
    q("[data-cxsim],[data-cxnao]").forEach(function (b) { b.onclick = async function () { var sim = !!b.dataset.cxsim; b.disabled = true;
      try { await autorizar(b.dataset.cxsim || b.dataset.cxnao, sim); diz(b, sim ? "✓ Na sua agenda e presença confirmada" : "Avisamos que você não pode"); setTimeout(refazer, 1200); } catch (e) { b.disabled = false; diz(b, msg(e.message)); } }; });
    q("[data-cxlanc]").forEach(function (b) { b.onclick = function () { var id = b.dataset.cxlanc, inp = box.querySelector('[data-cxval="' + id + '"]');
      try { var r = lancarCache(id, b.dataset.onde, inp ? inp.value : null, !!b.dataset.forcar);
        if (r === "parecido") { var pa = parecidoDe(id), al = b.closest(".bw-av-ev"), MC = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
          if (al) al.querySelector(".bw-av-acoes").innerHTML = '<span class="bw-av-sub">Você já lançou "' + esc(pa.desc) + '" · ' + esc(rs(pa.valor)) + (pa.data && pa.data.length >= 10 ? " em " + esc(pa.data.slice(8, 10) + " " + MC[+pa.data.slice(5, 7) - 1]) : "") + ". É este cachê?</span>" +
            '<button type="button" class="bw-av-bt" data-cxligar="' + esc(id) + '">É ESTE, NÃO DUPLICAR</button><button type="button" class="bw-av-bt" data-cxlanc="' + esc(id) + '" data-onde="' + b.dataset.onde + '" data-forcar="1">NÃO, LANÇAR OUTRO</button>';
          sinoLigar(box, refazer); return; }
        diz(b, r === "ja" ? "Este cachê já estava lançado" : "✓ Lançado em " + (b.dataset.onde === "pj" ? "Minha empresa" : "Minha casa")); setTimeout(refazer, 1400); }
      catch (e) { if (e.message === "SEM_VALOR") { if (inp) { inp.focus(); inp.style.borderColor = "#EF4444"; } } else diz(b, "Não deu para lançar. Tente de novo."); } }; });
    q("[data-cxligar]").forEach(function (b) { b.onclick = function () { try { ligarCache(b.dataset.cxligar); diz(b, "✓ Ligado ao lançamento que você já tinha"); setTimeout(refazer, 1400); } catch (e) { diz(b, "Não deu certo. Tente pela página Conexões."); } }; });
    q("[data-cxatu]").forEach(function (b) { b.onclick = function () { atualizarLanc(b.dataset.cxatu); diz(b, "✓ Lançamento atualizado"); setTimeout(refazer, 1200); }; });
    q("[data-cxmant]").forEach(function (b) { b.onclick = function () { manterValor(b.dataset.cxmant); refazer(); }; });
    q("[data-cxdesf]").forEach(function (b) { b.onclick = function () { var r = desfazerLanc(b.dataset.cxdesf); diz(b, r === "desligado" ? "✓ Desligado (o lançamento que você fez à mão continua)" : "✓ Lançamento tirado"); setTimeout(refazer, 1300); }; });
    q("[data-cxvdisp]").forEach(function (b) { b.onclick = function () { verDisputa(b.dataset.cxvdisp); refazer(); }; });
    q("[data-cxtroca]").forEach(function (b) { b.onclick = function () { var id = b.dataset.cxtroca, p = lerUi("ui_conexoes_lancar", {}) || {}, i = cache().itens.filter(function (x) { return x.id === id; })[0]; if (i) { delete p[i.conexao]; gravaUi("ui_conexoes_lancar", p); } refazer(); }; });
    q("[data-cxdisp]").forEach(function (b) { b.onclick = function () { dispensar(b.dataset.cxdisp); refazer(); }; });
  }
  function marcarVistos() { var c = cache(); if (!c.dono) return; c.itens.forEach(function (i) { c.vistos[i.id] = 1; }); Object.keys(c.vistos).forEach(function (k) { if (!c.itens.some(function (i) { return i.id === k; })) delete c.vistos[k]; }); gravaUi(CACHE, c); }
  function ROTULO(i) { return i.tipoCx === "cliente" ? " · seu evento" : i.tipoCx === "parceiro" ? " · parceria" : " · escalado"; }
  /* para a AGENDA: um item por dia do trabalho (camada à parte; desligável) */
  function agendaItens(ini, fim) {
    if (lerUi("ui_conexoes_agenda", 1) === 0) return [];
    var out = [];
    cache().itens.forEach(function (i) {
      if (i.tipo !== "evento" || !i.dados.data || i.resposta === "nao") return;
      var pend = i.tipoCx !== "cliente" && !i.resposta ? 1 : 0, d = i.dados, a = new Date(d.data + "T12:00:00"), f = new Date((d.dataFim || d.data) + "T12:00:00"), total = Math.round((f - a) / 864e5) + 1;
      for (var k = 1; k <= total && k <= 31; k++, a.setDate(a.getDate() + 1)) { var s = hoje(a);
        if (s >= ini && s <= fim) out.push({ tipo: "evento", data: s, hora: d.hora || "", titulo: (pend ? "A confirmar — " : "") + (d.nome || "Trabalho"), externo: 1, cor: pend ? i.cor + "77" : i.cor, pend: pend,
          sub: (pend ? "A CONFIRMAR · " : "") + i.empresa + ROTULO(i) + (total > 1 ? " · dia " + k + " de " + total : "") + (d.local ? " · " + d.local : ""), ico: "evento", onde: "conexoes.html#comigo", chave: "cx|" + i.id }); }
      if (d.montagem && d.montagem !== d.data && d.montagem >= ini && d.montagem <= fim) out.push({ tipo: "evento", data: d.montagem, titulo: (pend ? "A confirmar — " : "") + "Montagem — " + (d.nome || "Trabalho"), externo: 1, cor: pend ? i.cor + "77" : i.cor, pend: pend,
        sub: i.empresa + ROTULO(i) + (d.local ? " · " + d.local : ""), ico: "montagem", onde: "conexoes.html#comigo", chave: "cx|" + i.id + "|m" });
    });
    return out;
  }

  /* RODADA: lê as conexões, publica o que é meu, guarda o que é para mim. No máximo a cada 4 min (ou quando os eventos mudam). */
  var rodando = false;
  function assinatura() { try { return ["neg_eventos", "neg_equipe_equipes", "neg_equipe_pagamentos", "neg_equipe_colaboradores"].map(function (k) { var s = localStorage.getItem("bw_" + k + "_v1") || ""; return s.length + hashCurto(s); }).join("|"); } catch (e) { return ""; } }
  function hashCurto(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h.toString(36); }
  async function rodada(forcar) {
    if (rodando) return null; var est = lerUi(ESTADO, {}), agora = Date.now(), ass = assinatura();
    if (!forcar) { if (est.inativo && agora - est.inativo < 36e5) return null; if (est.t && agora - est.t < 24e4 && est.ass === ass) return null; }
    rodando = true;
    try {
      var eu = await uid(); if (!eu) { var ch = lerUi(CACHE, null); if (ch && ch.dono) gravaUi(CACHE, { itens: [], vistos: {} }); return null; }
      var l = await listar();
      if (l.erro) { gravaUi(ESTADO, l.erro === "INATIVO" ? { inativo: agora } : { t: agora, ass: ass }); return l; }
      var todos = (l.minhas.length || l.comigo.length) ? await cartoes() : [];
      if (l.minhas.some(function (x) { return x.status === "ativa"; })) { var p = await publicar(l.minhas, todos); if (p.n) todos = await cartoes(); }
      var antes = novos(); l.cache = montarCache(eu, l.comigo, todos, l.minhas); l.cartoes = todos;
      gravaUi(ESTADO, { t: agora, ass: ass, tem: l.minhas.length + l.comigo.length });
      if (novos() !== antes) window.dispatchEvent(new Event("bw-dados"));
      window.dispatchEvent(new CustomEvent("bw-conexoes", { detail: l }));
      return l;
    } catch (e) { var cod = erroDe(e); if (cod === "INATIVO") gravaUi(ESTADO, { inativo: agora }); return { erro: cod, minhas: [], comigo: [] }; }
    finally { rodando = false; }
  }
  /* sozinho: ao abrir a página e quando os eventos/equipes mudarem neste aparelho (só para quem já tem conexão ou nunca conferiu) */
  if (!/conexoes\.html/.test(location.pathname)) setTimeout(function () { rodada(false); }, 3500);
  var ult = assinatura();
  setInterval(function () { if (document.hidden) return; var a = assinatura(); if (a !== ult) { ult = a; var est = lerUi(ESTADO, {}); if (est.tem) rodada(true); } }, 6000);

  window.BWConexoes = { listar: listar, convidar: convidar, link: link, ver: ver, aceitar: aceitar, desconectar: desconectar, mudar: mudar, responder: responder, cartoes: cartoes,
    publicar: publicar, rodada: rodada, cache: cache, novos: novos, marcarVistos: marcarVistos, aConfirmar: aConfirmar, pagosNovos: pagosNovos, despagos: despagos, jaLancado: jaLancado, lancarCache: lancarCache, dispensar: dispensar, autorizar: autorizar, valorMudou: valorMudou, removidos: removidos, disputas: disputas, parecidoDe: parecidoDe, ligarCache: ligarCache, atualizarLanc: atualizarLanc, manterValor: manterValor, desfazerLanc: desfazerLanc, moverLanc: moverLanc, verDisputa: verDisputa, confirmar: confirmar, ondeLancar: ondeLancar, sinoHtml: sinoHtml, sinoLigar: sinoLigar, agendaItens: agendaItens, msg: msg, cartaoDe: cartaoDe, cartaoCache: cartaoCache, querDe: querDe, eventosDoColab: eventosDoColab, CORES: CORES, _hoje: hoje };
})();
