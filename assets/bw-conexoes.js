/* CONEXÕES (10/12/2026, pedido do dono) — ligar duas contas do ecossistema e compartilhar SÓ cartões enxutos.
   Etapa 1: tipo "equipe". Quem escala publica o cartão do evento (nome, datas, local, montagem, horário); quem recebe só vê e confirma.
   NUNCA sai daqui: valores, quem contratou, custos, lucro, cachê — o cartão é montado por cartaoDe(), que lista os campos um a um.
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
    var c = /(LIMITE_CONEXOES|LIMITE_CARTOES|CONVITE_INVALIDO|CONVITE_USADO|PROPRIO_CONVITE|JA_CONECTADO|SEM_LOGIN)/.exec(m); return c ? c[1] : (m || "ERRO"); }
  var MSG = { INATIVO: "As conexões ainda estão sendo ativadas.", LIMITE_CONEXOES: "Limite de 60 conexões por conta.", CONVITE_INVALIDO: "Este convite não existe mais.",
    CONVITE_USADO: "Este convite já foi usado ou venceu. Peça um novo.", PROPRIO_CONVITE: "Este convite é seu: mande o link para a outra pessoa.",
    JA_CONECTADO: "Vocês já estão conectados.", SEM_LOGIN: "Entre na sua conta para continuar." };
  function msg(c) { return MSG[c] || "Não deu certo agora. Tente de novo."; }

  /* o cartão que atravessa: SÓ estes campos (nada de valor, de quem contratou nem de custos) */
  function cartaoDe(e) {
    return { nome: txt(e.nome, 90), data: txt(e.data, 10), dataFim: e.dataFim && e.dataFim > e.data ? txt(e.dataFim, 10) : "", local: txt(e.local, 120),
      montagem: txt(e.montagem, 10), desmontagem: txt(e.desmontagem, 10), hora: txt(e.hora, 20), status: txt(e.status, 30) };
  }
  /* eventos em que o colaborador está escalado (pela equipe do evento); de 30 dias atrás em diante; cancelado sai */
  function eventosDoColab(colabId) {
    var eqs = ler("neg_equipe_equipes"), corte = hoje(Date.now() - 30 * 864e5), out = {};
    ler("neg_eventos").forEach(function (e) {
      if (!e || !e.id || !e.data || /cancel/i.test(e.status || "")) return;
      if ((e.dataFim && e.dataFim > e.data ? e.dataFim : e.data) < corte) return;
      var eq = eqs.filter(function (q) { return String(q.id) === String(e.equipeId || ""); })[0];
      if (!eq || (eq.membros || []).map(String).indexOf(String(colabId)) < 0) return;
      out[String(e.id)] = cartaoDe(e);
    });
    return out;
  }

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
    var r = await c.from("bw_conexoes").insert({ token: t, tipo: "equipe", nome_dono: txt(o.nomeDono, 80) || "Minha empresa", nome_convidado: txt(o.nome, 80), colab_id: txt(o.colabId, 60), mostra_valor: o.mostraValor !== false }).select();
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
      var quer = cx.colab_id ? eventosDoColab(cx.colab_id) : {};
      var tem = existentes.filter(function (x) { return x.conexao === cx.id && x.tipo === "evento" && x.dono === eu; });
      for (var j = 0; j < tem.length; j++) {
        var t = tem[j], q = quer[t.ref];
        if (!q) { await c.from("bw_compartilhados").delete().eq("id", t.id); n++; }
        else { if (JSON.stringify(q) !== JSON.stringify(cartaoDe(t.dados || {}))) { await c.from("bw_compartilhados").update({ dados: q }).eq("id", t.id); n++; } delete quer[t.ref]; }
      }
      var novos = Object.keys(quer).map(function (ref) { return { conexao: cx.id, tipo: "evento", ref: ref, dados: quer[ref] }; });
      if (novos.length) { var r = await c.from("bw_compartilhados").insert(novos); if (!r.error) n += novos.length; }
    }
    return { n: n };
  }

  /* o que chegou para mim → cache do aparelho (agenda e página leem daqui) */
  function montarCache(eu, comigo, todos) {
    var itens = [];
    comigo.filter(function (x) { return x.status === "ativa"; }).forEach(function (cx, i) {
      todos.filter(function (s) { return s.conexao === cx.id && s.dono !== eu; }).forEach(function (s) {
        itens.push({ id: s.id, conexao: cx.id, empresa: cx.nome_dono, cor: CORES[i % CORES.length], tipo: s.tipo, dados: s.dados || {}, resposta: s.resposta || "", atualizado: s.atualizado });
      });
    });
    var ant = lerUi(CACHE, null), vistos = (ant && ant.dono === eu && ant.vistos) || {};
    var cache = { dono: eu, t: Date.now(), itens: itens, vistos: vistos, pend: 0 };
    gravaUi(CACHE, cache); return cache;
  }
  function cache() { var c = lerUi(CACHE, null); return c && c.itens ? c : { itens: [], vistos: {} }; }
  function novos() { var c = cache(); return c.itens.filter(function (i) { return !c.vistos[i.id] && (i.dados.dataFim || i.dados.data || "") >= hoje(); }).length; }
  function marcarVistos() { var c = cache(); if (!c.dono) return; c.itens.forEach(function (i) { c.vistos[i.id] = 1; }); Object.keys(c.vistos).forEach(function (k) { if (!c.itens.some(function (i) { return i.id === k; })) delete c.vistos[k]; }); gravaUi(CACHE, c); }
  /* para a AGENDA: um item por dia do trabalho (camada à parte; desligável) */
  function agendaItens(ini, fim) {
    if (lerUi("ui_conexoes_agenda", 1) === 0) return [];
    var out = [];
    cache().itens.forEach(function (i) {
      if (i.tipo !== "evento" || !i.dados.data || i.resposta === "nao") return;
      var d = i.dados, a = new Date(d.data + "T12:00:00"), f = new Date((d.dataFim || d.data) + "T12:00:00"), total = Math.round((f - a) / 864e5) + 1;
      for (var k = 1; k <= total && k <= 31; k++, a.setDate(a.getDate() + 1)) { var s = hoje(a);
        if (s >= ini && s <= fim) out.push({ tipo: "evento", data: s, hora: d.hora || "", titulo: d.nome || "Trabalho", externo: 1, cor: i.cor,
          sub: i.empresa + " · escalado" + (total > 1 ? " · dia " + k + " de " + total : "") + (d.local ? " · " + d.local : ""), ico: "evento", onde: "conexoes.html#comigo", chave: "cx|" + i.id }); }
      if (d.montagem && d.montagem !== d.data && d.montagem >= ini && d.montagem <= fim) out.push({ tipo: "evento", data: d.montagem, titulo: "Montagem — " + (d.nome || "Trabalho"), externo: 1, cor: i.cor,
        sub: i.empresa + " · escalado" + (d.local ? " · " + d.local : ""), ico: "montagem", onde: "conexoes.html#comigo", chave: "cx|" + i.id + "|m" });
    });
    return out;
  }

  /* RODADA: lê as conexões, publica o que é meu, guarda o que é para mim. No máximo a cada 4 min (ou quando os eventos mudam). */
  var rodando = false;
  function assinatura() { try { return (localStorage.getItem("bw_neg_eventos_v1") || "").length + "|" + (localStorage.getItem("bw_neg_equipe_equipes_v1") || "").length + "|" + hashCurto(localStorage.getItem("bw_neg_eventos_v1") || "") + hashCurto(localStorage.getItem("bw_neg_equipe_equipes_v1") || ""); } catch (e) { return ""; } }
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
      var antes = novos(); l.cache = montarCache(eu, l.comigo, todos); l.cartoes = todos;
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
    publicar: publicar, rodada: rodada, cache: cache, novos: novos, marcarVistos: marcarVistos, agendaItens: agendaItens, msg: msg, cartaoDe: cartaoDe, eventosDoColab: eventosDoColab, CORES: CORES, _hoje: hoje };
})();
