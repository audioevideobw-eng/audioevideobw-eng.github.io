/* INDICADORES DA EMPRESA (29/11, pedido do dono: "ponto de equilíbrio, lucro, custo fixo, custo variável… cruzar serviços, produtos, margens e
   importância… deixar bem claro no que a empresa deve apostar ou melhorar").
   Só LÊ os dados que já existem (nenhuma chave nova): neg_eventos (cada evento = um serviço vendido), neg_equipe_pagamentos (cachês),
   neg_fluxo (outras entradas e despesas gerais), neg_fixos (custos fixos), neg_propostas (orçamentos → conversão e nome do serviço).
   As contas ficam em calcular(dados, periodo, hoje) — pura, testada em docs/testes/teste_indicadores.py. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return window.__bwNum ? window.__bwNum(v) : (parseFloat(v) || 0); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  var brl = function (v) { return (v < 0 ? "−" : "") + "R$ " + Math.abs(v).toLocaleString("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2}); };
  var brl0 = function (v) { return (v < 0 ? "−" : "") + "R$ " + Math.abs(Math.round(v)).toLocaleString("pt-BR"); };
  var pc = function (v) { return isFinite(v) ? (Math.round(v * 1000) / 10).toLocaleString("pt-BR") + "%" : "—"; };
  var p2 = function (n) { return (n < 10 ? "0" : "") + n; };
  function hojeLocal() { var d = new Date(); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }   /* regra 29 */
  function ler(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }

  var PERIODOS = [{id: "mes", nome: "Este mês", meses: 1}, {id: "3m", nome: "Últimos 3 meses", meses: 3}, {id: "6m", nome: "Últimos 6 meses", meses: 6},
    {id: "12m", nome: "Últimos 12 meses", meses: 12}, {id: "ano", nome: "Este ano", meses: 0}];

  /* início do período (inclusive) e o período anterior de mesmo tamanho */
  function janela(per, h) {
    var y = +h.slice(0, 4), m = +h.slice(5, 7), p = PERIODOS.filter(function (x) { return x.id === per; })[0] || PERIODOS[0];
    var meses = p.meses || m, ini = new Date(y, m - meses, 1), antIni = new Date(y, m - 2 * meses, 1);
    var f = function (d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-01"; };
    return {ini: f(ini), fim: h, antIni: f(antIni), antFim: f(ini), meses: meses, nome: p.nome};
  }

  /* despesas gerais do fluxo por destino (pela categoria, se houver, ou pelas palavras da descrição) */
  var RE_MKT = /marketing|an[úu]ncio|tr[áa]fego|impulsion|meta ads|facebook ads|google ads|ads\b|instagram|tiktok|divulga|panflet|flyer|outdoor|brinde|publicidade|propaganda|site|dom[íi]nio|social media|influenc|patroc/i;
  var RE_SABER = /curso|treinamento|workshop|palestra|mentoria|capacita|certifica|aula|forma[çc][ãa]o|livro|congresso|semin[áa]rio|imers[ãa]o|faculdade|p[óo]s-gradua|escola|educa/i;
  /* 29/11: saída lançada à mão que só existe porque há serviço (combustível, alimentação, hospedagem, frete, imposto sobre a nota) é custo VARIÁVEL, não fixo */
  var RE_VAR = /combust|gasolina|etanol|diesel|\buber\b|t[áa]xi|ped[áa]gio|estacionamento|lanche|alimenta|refei[çc]|almo[çc]o|jantar|marmita|hospedag|hotel|passagem|frete|aluguel de equip|loca[çc][ãa]o de equip|imposto|\bdas\b|simples nacional|\biss\b|nota fiscal/i;
  function destinoGasto(o) { var t = (o.cat || "") + " " + (o.c3 || ""); return RE_SABER.test(t) ? "saber" : RE_MKT.test(t) ? "mkt" : "outros"; }

  function servicoDoEvento(e, props) {
    var pr = props.filter(function (d) { return d && String(d.eventoId || "") === String(e.id) && (d.botoes || []).length; })[0];
    if (pr) { var b = String(pr.botoes[0]); return b.charAt(0) + b.slice(1).toLowerCase(); }
    return e.tipo || "Sem tipo";
  }

  /* ---------- as contas ---------- */
  function calcular(D, per, h) {
    h = h || hojeLocal(); var J = janela(per, h), dentro = function (d, a, b) { d = String(d || "").slice(0, 10); return d && d >= a && d <= b && d <= h; };
    var eventos = (D.neg_eventos || []).filter(function (e) { return e && e.id != null && !/cancel|or[çc]amento/i.test(e.status || ""); });
    var pags = (D.neg_equipe_pagamentos || []).filter(function (p) { return p && p.id != null; });
    var idsEv = {}; (D.neg_eventos || []).forEach(function (e) { if (e && e.id != null) idsEv[String(e.id)] = 1; });
    var orfaos = pags.filter(function (p) { return !idsEv[String(p.eventoId)]; });   /* cachê de evento que foi excluído: o dinheiro saiu, continua custo */
    var props = D.neg_propostas || [];
    function custoEvento(e) {   /* custo VARIÁVEL do evento = tudo o que só existe porque o evento aconteceu */
      var g = (e.gastos || []).reduce(function (a, x) { return a + num(x.valor); }, 0), cache = 0;
      (e.gastos || []).forEach(function (x) { if (String(x.id || "").indexOf("pag_") === 0) cache += num(x.valor); });
      pags.forEach(function (p) { if (!p.pago && String(p.eventoId) === String(e.id)) { g += num(p.valor); cache += num(p.valor); } });   /* cachê ainda não pago também é custo */
      return {total: g, cache: cache};
    }
    function bloco(a, b) {
      var r = {fatProd: 0, rec: 0, naoPago: 0, fat: 0, fatEv: 0, outras: 0, cv: 0, cache: 0, gerais: 0, mkt: 0, saber: 0, n: 0, receber: 0, cvAvulso: 0, evs: [], porServ: {}, porCli: {}};
      eventos.forEach(function (e) { if (!dentro(e.dataFim || e.data, a, b)) return;
        var rec = num(e.recebido), cont = num(e.contratado), fat = cont > 0 ? cont : rec, c = custoEvento(e), serv = servicoDoEvento(e, props), cli = String(e.cliente || "").trim() || "Sem cliente";
        r.n++; r.fatEv += fat; if (rec > 0 && num(e.recProd) > 0) r.fatProd += fat * Math.min(num(e.recProd), rec) / rec;   /* parte do evento que é venda de produto */
        r.cv += c.total; r.rec += rec; pags.forEach(function (p) { if (!p.pago && String(p.eventoId) === String(e.id)) r.naoPago += num(p.valor); }); r.cache += c.cache; if (cont > rec) r.receber += cont - rec;
        var it = {id: e.id, nome: e.nome || "Evento", data: e.dataFim || e.data, serv: serv, cli: cli, fat: fat, cv: c.total, mc: fat - c.total, aReceber: Math.max(0, cont - rec)};
        r.evs.push(it);
        [[r.porServ, serv], [r.porCli, cli]].forEach(function (g) { var x = g[0][g[1]] = g[0][g[1]] || {nome: g[1], n: 0, fat: 0, cv: 0}; x.n++; x.fat += fat; x.cv += c.total; }); });
      (D.neg_fluxo || []).forEach(function (o) { if (!o || !dentro(o.c0, a, b) || o.fonte === "pendente") return; var id = String(o.id || ""), ent = /^entrada/i.test(o.c1 || ""), v = num(o.c2);
        if (/^(receita_|ev_|gasto_|cache_)/.test(id)) return;   /* espelhos dos eventos: já contados acima */
        if (ent) { r.outras += v; if (o.nat === "p") r.fatProd += v; } else if (id.indexOf("fixo_") !== 0 && RE_VAR.test((o.cat || "") + " " + (o.c3 || "")) && !RE_MKT.test(o.c3 || "") && !RE_SABER.test(o.c3 || "")) { r.cv += v; r.cvAvulso += v; }
        else if (id.indexOf("fixo_") !== 0) { r.gerais += v; var dg = destinoGasto(o); if (dg !== "outros") r[dg] += v; } });
      orfaos.forEach(function (p) { if (!dentro(p.data, a, b)) return; var v = num(p.valor); r.cv += v; r.cache += v; r.cvAvulso += v; });
      r.fat = r.fatEv + r.outras; return r;
    }
    var A = bloco(J.ini, J.fim), ANT = bloco(J.antIni, J.antFim);
    /* 30/11 (conferência geral): custo fixo do período = o que os FIXOS de fato lançaram no período (linhas fixo_<id>_<data> já vencidas,
       iguais às dos Lançamentos PJ e do Painel PJ). Antes era "valor do fixo × meses do período", o que contava meses anteriores à criação
       do fixo (um aluguel criado em novembro virava 6 aluguéis em "últimos 6 meses"). Fixo sem nenhuma linha lançada (dado antigo) conta a
       partir da criação (id = carimbo de hora) ou o período inteiro. */
    var FX = (D.neg_fixos || []).filter(function (f) { return f && f.c5 !== "Entrada"; });
    function fixoNoPeriodo(a, b) {
      return FX.reduce(function (s, f) {
        var pre = "fixo_" + f.id + "_", linhas = (D.neg_fluxo || []).filter(function (o) { return o && String(o.id || "").indexOf(pre) === 0; });
        if (linhas.length) return s + linhas.reduce(function (t, o) { return t + (dentro(o.c0, a, b) ? num(o.c2) : 0); }, 0);
        var v = num(f.c1), mes = f.c2 === "anual" ? v / 12 : v, ini = a;
        if (Number(f.id) > 1e12) { var d = new Date(Number(f.id)), c = d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-01"; if (c > ini) ini = c; }
        var fimR = b < h ? b : h; if (ini > fimR) return s;
        var n = (+fimR.slice(0, 4) - +ini.slice(0, 4)) * 12 + (+fimR.slice(5, 7) - +ini.slice(5, 7)) + 1;
        return s + mes * Math.max(0, n);
      }, 0);
    }
    var fixoMesSerie = (D.neg_fixos || []).reduce(function (s, f) { if (!f || f.c5 === "Entrada") return s; var v = num(f.c1); return s + (f.c2 === "anual" ? v / 12 : v); }, 0);
    var serie = []; for (var k = 5; k >= 0; k--) { var y = +h.slice(0, 4), mm = +h.slice(5, 7) - k; while (mm < 1) { mm += 12; y--; } var a0 = y + "-" + p2(mm) + "-01", nx = mm === 12 ? (y + 1) + "-01-01" : y + "-" + p2(mm + 1) + "-01";
      var fimM = nx < h ? (function () { var d = new Date(+nx.slice(0, 4), +nx.slice(5, 7) - 1, 0); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); })() : h;
      var b0 = bloco(a0, fimM); serie.push({mes: a0.slice(0, 7), fat: b0.fat, lucro: b0.fat - b0.cv - fixoNoPeriodo(a0, fimM) - b0.gerais, n: b0.n}); }
    var fixoMes = (D.neg_fixos || []).reduce(function (s, f) { if (!f || f.c5 === "Entrada") return s; var v = num(f.c1); return s + (f.c2 === "anual" ? v / 12 : v); }, 0);
    var cfFix = fixoNoPeriodo(J.ini, J.fim), cf = cfFix + A.gerais, cfMes = fixoMes + A.gerais / J.meses, mc = A.fat - A.cv, mcp = A.fat ? mc / A.fat : 0, lucro = mc - cf;
    var fatMes = A.fat / J.meses, pe = mcp > 0 ? cfMes / mcp : Infinity, ticket = A.n ? A.fatEv / A.n : 0, mcEv = A.n ? (A.fatEv - A.cv) / A.n : 0;
    var decididos = props.filter(function (d) { return d && d.tipo !== "recibo" && /aprovado|recusado|enviado/.test(d.status || "") && dentro(d.criado || (d.datas && d.datas.ini), J.ini, J.fim); });
    var aprov = decididos.filter(function (d) { return d.status === "aprovado"; }).length;
    function lista(g) {
      var L = Object.keys(g).map(function (k) { var x = g[k]; x.mc = x.fat - x.cv; x.mcp = x.fat ? x.mc / x.fat : 0; x.part = A.fatEv ? x.fat / A.fatEv : 0; x.ticket = x.n ? x.fat / x.n : 0; return x; })
        .sort(function (a, b) { return b.fat - a.fat; });
      var acum = 0; L.forEach(function (x) { acum += x.part; x.abc = acum - x.part < 0.8 ? "A" : acum - x.part < 0.95 ? "B" : "C"; });   /* curva ABC pela importância no faturamento */
      return L;
    }
    var serv = lista(A.porServ), cli = lista(A.porCli);
    serv.forEach(function (x) { x.veredito = veredito(x, mcp); });
    cli.forEach(function (x) { x.veredito = x.part > 0.4 ? {t: "CONCENTRAÇÃO", c: "mid", txt: "Mais de 40% do faturamento vem daqui: se esse cliente parar, a empresa sente. Busque outros do mesmo perfil."}
      : x.mcp >= mcp && x.abc === "A" ? {t: "CLIENTE-CHAVE", c: "up", txt: "Traz bastante e com boa margem: cuide da relação, peça indicação e depoimento."}
      : x.mcp < 0 ? {t: "PREJUÍZO", c: "dn", txt: "O que você gasta para atender passa do que ele paga: reveja o preço para ele."}
      : x.mcp < mcp * 0.7 ? {t: "MARGEM BAIXA", c: "mid", txt: "Paga menos do que custa em média: no próximo orçamento, ajuste o valor."}
      : {t: "SAUDÁVEL", c: "up", txt: "Margem dentro da média da empresa."}; });
    var R = {caixa: A.rec + A.outras - (A.cv - A.naoPago) - cf, naoPago: A.naoPago, cvAvulso: A.cvAvulso, semValor: A.evs.filter(function (x) { return !x.fat; }).map(function (x) { return x.nome; }), per: J, fat: A.fat, fatProd: A.fatProd, fatServ: A.fat - A.fatProd, fatEv: A.fatEv, outras: A.outras, cv: A.cv, cache: A.cache, mc: mc, mcp: mcp, cf: cf, cfMes: cfMes, fixoMes: fixoMes, gerais: A.gerais,
      lucro: lucro, ml: A.fat ? lucro / A.fat : 0, fatMes: fatMes, pe: pe, peEv: mcEv > 0 ? Math.ceil(cfMes / mcEv) : Infinity, evMes: A.n / J.meses,
      seg: isFinite(pe) && fatMes ? (fatMes - pe) / fatMes : -Infinity, ticket: ticket, mcEv: mcEv, n: A.n, receber: A.receber, cacheP: A.fat ? A.cache / A.fat : 0,
      conv: decididos.length ? aprov / decididos.length : null, propostas: decididos.length, aprovadas: aprov,
      conc: cli.length && A.fatEv ? cli[0].part : 0, maiorCli: cli[0] ? cli[0].nome : "", cresc: ANT.fat ? (A.fat - ANT.fat) / ANT.fat : null, fatAnt: ANT.fat,
      serv: serv, cli: cli, evs: A.evs, semFixos: !(D.neg_fixos || []).length,
      mkt: A.mkt, saber: A.saber, outrosGerais: A.gerais - A.mkt - A.saber, mktP: A.fat ? A.mkt / A.fat : 0, saberP: A.fat ? A.saber / A.fat : 0,
      custoAquis: A.n ? A.mkt / A.n : 0, serie: serie};
    R.nota = nota(R);
    R.dicas = dicas(R); return R;
  }
  function nota(R) {   /* SAÚDE DO NEGÓCIO de 0 a 100: cada parte com o seu peso (soma 100) */
    var f = function (v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }, P = [];
    P.push(["Lucro (margem líquida)", 25, f(R.ml, 0, 0.2)]); P.push(["Margem de contribuição", 20, f(R.mcp, 0.15, 0.45)]);
    P.push(["Folga sobre o ponto de equilíbrio", 15, isFinite(R.seg) ? f(R.seg, 0, 0.3) : 0]); P.push(["Recebimento em dia", 10, R.fat ? 1 - f(R.receber / R.fat, 0.02, 0.2) : 0]);
    P.push(["Clientes variados", 10, 1 - f(R.conc, 0.3, 0.7)]); P.push(["Conversão de orçamentos", 10, R.conv === null ? 0.5 : f(R.conv, 0.15, 0.45)]);
    P.push(["Investe em marketing e conhecimento", 10, f(R.mktP + R.saberP, 0, 0.05)]);
    return {total: Math.round(P.reduce(function (a, p) { return a + p[1] * p[2]; }, 0)), partes: P};
  }
  function veredito(x, mcp) {
    var alvo = Math.max(mcp, 0.3), custoMedio = x.n ? x.cv / x.n : 0, precoAlvo = custoMedio / (1 - alvo), sobe = x.ticket ? precoAlvo / x.ticket - 1 : 0;
    if (!x.fat) return {t: "SEM VALOR", c: "mid", txt: "Os eventos deste serviço estão sem valor contratado: preencha em EVENTOS para a margem ficar certa.", sobe: 0};
    if (x.mcp < 0) return {t: "PREJUÍZO", c: "dn", txt: "Cada venda custa mais do que rende. Suba o preço para pelo menos " + brl0(precoAlvo) + " ou reduza o custo — ou deixe de oferecer.", sobe: sobe};
    if (x.abc === "A" && x.mcp >= mcp) return {t: "APOSTAR", c: "up", txt: "Carro-chefe: vende bastante e com margem boa. Divulgue mais, use como vitrine e ofereça pacotes em volta dele."};
    if (x.abc === "A") return {t: "MELHORAR PREÇO", c: "mid", txt: "Vende bastante, mas a margem está abaixo da média. Subir o preço uns " + pc(Math.max(sobe, 0.05)) + " (≈ " + brl0(precoAlvo) + " por venda) ou cortar custo de equipe/deslocamento leva à margem da empresa.", sobe: sobe};
    if (x.mcp >= mcp) return {t: "CRESCER", c: "azul", txt: "Vende pouco, mas dá lucro. Vale divulgar mais: é margem boa esperando para crescer."};
    return {t: "REVER", c: "cinza", txt: "Vende pouco e com margem baixa. Reveja o preço ou ofereça só junto de outro serviço."};
  }
  function dicas(R) {   /* "no que apostar e o que melhorar", em ordem de importância */
    var L = [], add = function (c, ic, t, txt) { L.push({c: c, ic: ic, t: t, txt: txt}); };
    if (!R.n && !R.fat) { add("cinza", "ℹ", "AINDA SEM DADOS NO PERÍODO", "Cadastre os eventos com o valor contratado e os custos (equipe, deslocamento) para os indicadores aparecerem."); return L; }
    if (R.lucro < 0) add("dn", "⚠", "A EMPRESA ESTÁ NO PREJUÍZO", "No período, os custos passaram as vendas em " + brl0(-R.lucro) + ". " + (isFinite(R.peEv) ? "Para empatar, são precisos cerca de " + R.peEv + " eventos por mês com a margem de hoje (você faz " + (Math.round(R.evMes * 10) / 10).toLocaleString("pt-BR") + "), ou subir o preço médio." : "A margem de contribuição está negativa: o preço não cobre nem o custo de cada evento."));
    else add("up", "✓", "A EMPRESA DÁ LUCRO", "Sobraram " + brl0(R.lucro) + " (" + pc(R.ml) + " do faturamento) depois de pagar custos variáveis e fixos.");
    if (isFinite(R.pe)) { var ating = R.fatMes / R.pe;
      add(ating >= 1.2 ? "up" : ating >= 1 ? "mid" : "dn", "⚖", "PONTO DE EQUILÍBRIO: " + brl0(R.pe) + " POR MÊS", "É quanto a empresa precisa vender por mês para pagar tudo (≈ " + R.peEv + " eventos). Você vende " + brl0(R.fatMes) + " por mês — " + pc(ating) + " do necessário" + (ating >= 1 ? "; margem de segurança de " + pc(R.seg) + "." : "."));
    }
    var apostar = R.serv.filter(function (x) { return x.veredito.t === "APOSTAR"; })[0], crescer = R.serv.filter(function (x) { return x.veredito.t === "CRESCER"; })[0];
    if (apostar) add("up", "★", "APOSTE EM: " + apostar.nome.toUpperCase(), pc(apostar.part) + " do faturamento com margem de " + pc(apostar.mcp) + ". É o seu carro-chefe.");
    if (crescer) add("azul", "↗", "CRESCER: " + crescer.nome.toUpperCase(), "Margem de " + pc(crescer.mcp) + " (acima da média), mas só " + pc(crescer.part) + " das vendas. Divulgue mais.");
    R.serv.filter(function (x) { return x.veredito.t === "MELHORAR PREÇO" || x.veredito.t === "PREJUÍZO"; }).slice(0, 2).forEach(function (x) {
      add(x.veredito.c, "$", (x.veredito.t === "PREJUÍZO" ? "PREJUÍZO EM: " : "MELHORE O PREÇO DE: ") + x.nome.toUpperCase(), x.veredito.txt); });
    if (R.semValor && R.semValor.length) add("mid", "✎", R.semValor.length + (R.semValor.length > 1 ? " EVENTOS REALIZADOS SEM VALOR" : " EVENTO REALIZADO SEM VALOR"), "Sem o valor contratado, o custo dele conta e o faturamento não: " + R.semValor.slice(0, 3).join(", ") + ". Preencha em EVENTOS → Editar.");
    if (R.cacheP > 0.45) add("mid", "👥", "EQUIPE PESA " + pc(R.cacheP) + " DO FATURAMENTO", "Os cachês levam quase metade do que entra. Negocie diárias, monte equipes menores para eventos menores ou cobre a equipe à parte no orçamento.");
    if (R.receber > 0) add("mid", "⏳", "A RECEBER: " + brl0(R.receber), "Eventos já feitos com valor contratado ainda não recebido. Cobre: " + R.evs.filter(function (e) { return e.aReceber > 0; }).sort(function (a, b) { return b.aReceber - a.aReceber; }).slice(0, 3).map(function (e) { return e.nome + " (" + brl0(e.aReceber) + ")"; }).join(", ") + ".");
    if (R.conc > 0.4) add("mid", "◔", "DEPENDÊNCIA DE UM CLIENTE", pc(R.conc) + " do faturamento vem de " + R.maiorCli + ". Se ele parar, a empresa sente: busque clientes do mesmo perfil.");
    if (R.conv !== null && R.propostas >= 3) { if (R.conv < 0.3) add("mid", "✉", "POUCOS ORÇAMENTOS VIRAM VENDA (" + pc(R.conv) + ")", "Reveja o preço, a rapidez da resposta e o acompanhamento depois de enviar (o CRM ajuda).");
      else if (R.conv > 0.75) add("azul", "✉", "QUASE TODO ORÇAMENTO É APROVADO (" + pc(R.conv) + ")", "Sinal de que o preço pode estar baixo: teste subir um pouco nos próximos."); }
    if (R.cresc !== null) add(R.cresc >= 0 ? "up" : "dn", R.cresc >= 0 ? "▲" : "▼", "VENDAS " + (R.cresc >= 0 ? "CRESCERAM " : "CAÍRAM ") + pc(Math.abs(R.cresc)), "Comparado ao período anterior de mesmo tamanho (" + brl0(R.fatAnt) + ").");
    if (R.fat > 0) {
      if (!R.mkt) add("azul", "📣", "SEM INVESTIMENTO EM MARKETING", "Nenhuma saída de marketing no período (anúncio, tráfego, impulsionamento, site). Empresas de serviço costumam reservar 3% a 8% do faturamento — comece pequeno e meça os orçamentos que chegam.");
      else if (R.mktP > 0.12 && (R.cresc === null || R.cresc < 0.05)) add("mid", "📣", "MARKETING ALTO SEM CRESCIMENTO", pc(R.mktP) + " do faturamento foi para marketing e as vendas não subiram. Veja de onde vêm os contatos no CRM e corte o canal que não traz cliente.");
      else add("up", "📣", "MARKETING: " + brl0(R.mkt) + " (" + pc(R.mktP) + ")", "Cada evento fechado custou ≈ " + brl0(R.custoAquis) + " de marketing. Compare com a margem de um evento (" + brl0(R.mcEv) + ") para saber se o canal se paga.");
      if (!R.saber) add("azul", "🎓", "INVISTA EM CONHECIMENTO", "Nenhum curso, treinamento ou mentoria no período. Reservar 1% a 3% do faturamento para você e a equipe aprenderem melhora preço, qualidade e retenção.");
      else add("up", "🎓", "CONHECIMENTO: " + brl0(R.saber) + " (" + pc(R.saberP) + ")", "Investimento em cursos e treinamentos para você e a equipe — continue: é o que sustenta subir o preço com segurança.");
    }
    if (R.semFixos) add("cinza", "ℹ", "CADASTRE OS CUSTOS FIXOS", "Sem aluguel, internet, contador, pró-labore… o ponto de equilíbrio e o lucro ficam maiores do que a realidade. Lançamentos PJ → FIXOS DO NEGÓCIO.");
    return L;
  }

  /* ---------- exemplo (só na tela, nunca gravado) ---------- */
  function exemplo(h) {
    var m = function (k, d) { var x = new Date(+h.slice(0, 4), +h.slice(5, 7) - 1 - k, d); return x.getFullYear() + "-" + p2(x.getMonth() + 1) + "-" + p2(x.getDate()); };
    var E = [], i = 0, ev = function (k, d, nome, tipo, cli, cont, rec, custo) { E.push({id: "x" + (i++), nome: nome, tipo: tipo, cliente: cli, data: m(k, d), contratado: cont, recebido: rec, status: "Realizado", gastos: [{id: "pag_" + i, desc: "Cachês da equipe", valor: Math.round(custo * 0.6)}, {id: "g" + i, desc: "Deslocamento e alimentação", valor: custo - Math.round(custo * 0.6)}]}); };
    for (var k = 0; k < 6; k++) { ev(k, 5, "Convenção Alfa", "Transmissão ao vivo", "Cooperativa Exemplo", 9000, 9000, 4200); ev(k, 14, "Casamento", "Casamento", "Cliente " + k, 5500, k ? 5500 : 3000, 3600);
      if (k % 2) ev(k, 20, "Aftermovie", "Corporativo", "Agência Exemplo", 3500, 3500, 900); if (k % 3 === 0) ev(k, 25, "Formatura", "Formatura", "Escola Exemplo", 4000, 4000, 3700); }
    var F = []; for (var j = 0; j < 6; j++) { F.push({id: "m" + j, c0: m(j, 8), c1: "Saída", c2: "600", c3: "Anúncio no Instagram"}); if (j % 2 === 0) F.push({id: "s" + j, c0: m(j, 18), c1: "Saída", c2: "450", c3: "Curso de iluminação para a equipe"}); }
    return {neg_eventos: E, neg_equipe_pagamentos: [], neg_fluxo: F, neg_fixos: [{id: 1, c0: "Aluguel do estúdio", c1: "2500", c2: "mensal", c5: "Saída"}, {id: 2, c0: "Contador e sistemas", c1: "900", c2: "mensal", c5: "Saída"}, {id: 3, c0: "Pró-labore", c1: "4000", c2: "mensal", c5: "Saída"}],
      neg_propostas: [{status: "aprovado", criado: m(0, 2)}, {status: "aprovado", criado: m(1, 2)}, {status: "recusado", criado: m(0, 3)}, {status: "enviado", criado: m(0, 4)}]};
  }

  /* ---------- tela ---------- */
  var PER = (function () { try { return localStorage.getItem("ui_ind_per") || "6m"; } catch (e) { return "6m"; } })(), EX = false;
  function dados() { var D = {}; ["neg_eventos", "neg_equipe_pagamentos", "neg_fluxo", "neg_fixos", "neg_propostas"].forEach(function (k) { D[k] = ler(k); }); return D; }
  function kpi(cor, rot, v, sub, oque) { return '<div class="in-kpi" style="--c:' + cor + '"><small><i></i>' + rot + '</small><b>' + v + '</b><span>' + sub + '</span>' + (oque ? '<em>' + oque + '</em>' : "") + '</div>'; }
  function tabela(L, cli) {
    if (!L.length) return '<p class="in-vazio">Nada no período.</p>';
    return '<div class="in-tab"><table><thead><tr><th>' + (cli ? "CLIENTE" : "SERVIÇO") + '</th><th>VENDAS</th><th>FATURAMENTO</th><th>CUSTO VARIÁVEL</th><th>MARGEM</th><th>IMPORTÂNCIA</th><th>O QUE FAZER</th></tr></thead><tbody>' +
      L.map(function (x) { return '<tr><td><b>' + esc(x.nome) + '</b><small>ticket ' + brl0(x.ticket) + '</small></td><td>' + x.n + '</td><td>' + brl0(x.fat) + '</td><td>' + brl0(x.cv) + '</td>' +
        '<td class="' + (x.mcp < 0 ? "dn" : "") + '">' + brl0(x.mc) + '<small>' + pc(x.mcp) + '</small></td><td><span class="in-abc ' + x.abc + '">' + x.abc + '</span> ' + pc(x.part) + '<i class="in-bar"><i style="width:' + Math.max(2, Math.round(x.part * 100)) + '%"></i></i></td>' +
        '<td><span class="tag ' + x.veredito.c + '">' + x.veredito.t + '</span><small>' + esc(x.veredito.txt) + '</small></td></tr>'; }).join("") + '</tbody></table></div>';
  }
  /* ---------- gráficos (SVG próprio, cores por variável do modo) ---------- */
  function gNota(N) {
    var v = N.total, cor = v >= 70 ? "#22c55e" : v >= 45 ? "#FFB547" : "#ef4444", a = Math.PI * (1 - v / 100), x = 60 + 48 * Math.cos(a), y = 62 - 48 * Math.sin(a);
    return '<div class="in-nota"><svg viewBox="0 0 120 70" aria-label="Nota ' + v + ' de 100"><path d="M12 62 A48 48 0 0 1 108 62" fill="none" stroke="rgba(140,160,200,.22)" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M12 62 A48 48 0 0 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="' + cor + '" stroke-width="11" stroke-linecap="round"/><text x="60" y="58" text-anchor="middle" font-size="24" font-weight="800" fill="currentColor">' + v + '</text></svg>' +
      '<b style="color:' + cor + '">' + (v >= 70 ? "SAUDÁVEL" : v >= 45 ? "ATENÇÃO" : "CUIDADO") + '</b><ul>' + N.partes.map(function (p) { return '<li><span>' + p[0] + '</span><i class="in-bar"><i style="width:' + Math.round(p[2] * 100) + '%"></i></i><em>' + Math.round(p[1] * p[2]) + '/' + p[1] + '</em></li>'; }).join("") + '</ul></div>';
  }
  function gCascata(R) {   /* do faturamento ao lucro, degrau por degrau (29/11: rótulo em 2 linhas, barra com brilho, ligação entre degraus) */
    var passos = [["Faturamento", R.fat, "#22c55e", 1], ["Custo variável", -R.cv, "#f97316"], ["Custo fixo", -(R.cf - R.mkt - R.saber), "#a78bfa"], ["Marketing", -R.mkt, "#ec4899"], ["Conhecimento", -R.saber, "#38bdf8"], [R.lucro >= 0 ? "Lucro" : "Prejuízo", R.lucro, R.lucro >= 0 ? "#22c55e" : "#ef4444", 1]];
    var mx = Math.max(R.fat, 1), W = 520, H = 200, bw = 56, gap = (W - bw * passos.length) / (passos.length + 1), y0 = function (v) { return 26 + (1 - v / mx) * 128; }, acc = 0, out = "", ant = null;
    out += '<line x1="0" x2="' + W + '" y1="' + y0(0).toFixed(1) + '" y2="' + y0(0).toFixed(1) + '" stroke="currentColor" opacity=".15"/>';
    passos.forEach(function (p, i) { var x = gap + i * (bw + gap), top, bot, nivel; if (p[3]) { top = y0(Math.max(p[1], 0)); bot = y0(Math.min(p[1], 0)); acc = p[1]; nivel = top; } else { top = y0(acc); acc += p[1]; bot = y0(acc); nivel = bot; if (bot < top) { var t = top; top = bot; bot = t; } }
      if (ant) out += '<line x1="' + ant[0].toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + ant[1].toFixed(1) + '" y2="' + ant[1].toFixed(1) + '" stroke="currentColor" opacity=".25" stroke-dasharray="2 3"/>';
      ant = [x + bw, p[3] ? top : nivel];
      var pal = p[0].split(" "), rot = pal.length > 1 ? '<tspan x="' + (x + bw / 2).toFixed(1) + '" dy="0">' + pal[0] + '</tspan><tspan x="' + (x + bw / 2).toFixed(1) + '" dy="11">' + pal.slice(1).join(" ") + '</tspan>' : p[0];
      out += '<rect x="' + x.toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + bw + '" height="' + Math.max(3, bot - top).toFixed(1) + '" rx="9" fill="' + p[2] + '"/>' +
        '<rect x="' + x.toFixed(1) + '" y="' + top.toFixed(1) + '" width="' + bw + '" height="' + Math.max(3, Math.min(14, bot - top)).toFixed(1) + '" rx="9" fill="#fff" opacity=".18"/>' +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (top - 7).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">' + (p[3] ? "" : "−") + brl0(Math.abs(p[1])) + '</text>' +
        '<text x="' + (x + bw / 2).toFixed(1) + '" y="176" text-anchor="middle" font-size="9.5" font-weight="600" fill="currentColor" opacity=".7">' + rot + '</text>'; });
    return '<svg class="in-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Do faturamento ao lucro">' + out + '</svg>';
  }
  function gSerie(L) {
    var mx = Math.max.apply(0, L.map(function (x) { return Math.max(x.fat, Math.abs(x.lucro)); }).concat([1])), W = 420, H = 170, bw = 420 / L.length, base = 120, M = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
    var y = function (v) { return base - v / mx * 95; }, pts = [], out = '<line x1="0" x2="' + W + '" y1="' + base + '" y2="' + base + '" stroke="currentColor" opacity=".2"/>';
    L.forEach(function (x, i) { var cx = i * bw + bw / 2; out += '<rect x="' + (cx - 18) + '" y="' + y(x.fat).toFixed(1) + '" width="36" height="' + Math.max(1, base - y(x.fat)).toFixed(1) + '" rx="8" fill="#4C8DFF" opacity=".85"/>' +
      (x.fat ? '<text x="' + cx + '" y="' + (y(x.fat) - 5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor" opacity=".75">' + (x.fat >= 1000 ? Math.round(x.fat / 1000) + " mil" : Math.round(x.fat)) + '</text>' : "") +
      '<text x="' + cx + '" y="160" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor" opacity=".65">' + M[+x.mes.slice(5) - 1] + '</text>'; pts.push(cx.toFixed(1) + "," + y(x.lucro).toFixed(1)); });
    out += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="#22c55e" stroke-width="3" stroke-linejoin="round"/>' + pts.map(function (p, i) { var c = p.split(","); return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="4" fill="' + (L[i].lucro >= 0 ? "#22c55e" : "#ef4444") + '"/>'; }).join("");
    return '<svg class="in-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Faturamento e lucro dos últimos 6 meses">' + out + '</svg><div class="in-leg"><span><i style="background:#4C8DFF"></i>Faturamento</span><span><i style="background:#22c55e"></i>Lucro</span></div>';
  }
  function gMatriz(L, mcp) {   /* serviços: importância (x) × margem (y) — os 4 quadrantes viram as 4 decisões. 29/11: visual novo (bolhas numeradas + lista ao lado) */
    if (!L.length) return "";
    var W = 600, H = 340, X0 = 54, X1 = 584, Y0 = 18, Y1 = 300;
    var my = Math.max(0.6, Math.max.apply(0, L.map(function (x) { return x.mcp; })) + 0.1), mn = Math.min(0, Math.min.apply(0, L.map(function (x) { return x.mcp; })) - 0.05);
    var px = function (v) { return X0 + Math.max(0, Math.min(v, 1)) * (X1 - X0); }, py = function (v) { return Y0 + (my - v) / (my - mn) * (Y1 - Y0); };
    var As = L.filter(function (x) { return x.abc === "A"; }), Os = L.filter(function (x) { return x.abc !== "A"; });
    var cx = px(As.length && Os.length ? (As[As.length - 1].part + Os[0].part) / 2 : As.length ? Math.max(0, As[As.length - 1].part - 0.05) : 0.5), cy = Math.max(Y0 + 30, Math.min(Y1 - 30, py(mcp))), maxF = Math.max.apply(0, L.map(function (x) { return x.fat; })) || 1;
    var cores = {up: "#22c55e", mid: "#F59E0B", dn: "#ef4444", azul: "#38bdf8", cinza: "#94a3b8"};
    var Q = [[cx, Y0, X1 - cx, cy - Y0, "#22c55e", "APOSTAR", X1 - 10, Y0 + 18, "end"], [X0, Y0, cx - X0, cy - Y0, "#38bdf8", "CRESCER", X0 + 10, Y0 + 18, "start"],
      [cx, cy, X1 - cx, Y1 - cy, "#F59E0B", "MELHORAR PREÇO", X1 - 10, Y1 - 10, "end"], [X0, cy, cx - X0, Y1 - cy, "#94a3b8", "REVER", X0 + 10, Y1 - 10, "start"]];
    var out = '<defs><filter id="inSombra" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".25"/></filter></defs>' +
      '<rect x="' + X0 + '" y="' + Y0 + '" width="' + (X1 - X0) + '" height="' + (Y1 - Y0) + '" rx="14" fill="currentColor" opacity=".03"/>';
    Q.forEach(function (q) { if (q[2] <= 1 || q[3] <= 1) return; out += '<rect x="' + q[0].toFixed(1) + '" y="' + q[1].toFixed(1) + '" width="' + q[2].toFixed(1) + '" height="' + q[3].toFixed(1) + '" fill="' + q[4] + '" opacity=".08"/>' +
      '<text x="' + q[6].toFixed(1) + '" y="' + q[7].toFixed(1) + '" text-anchor="' + q[8] + '" font-size="9.5" font-weight="800" letter-spacing="1.2" fill="' + q[4] + '">' + q[5] + '</text>'; });
    out += '<line x1="' + cx.toFixed(1) + '" x2="' + cx.toFixed(1) + '" y1="' + Y0 + '" y2="' + Y1 + '" stroke="currentColor" opacity=".22" stroke-dasharray="3 4"/>' +
      '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + cy.toFixed(1) + '" y2="' + cy.toFixed(1) + '" stroke="currentColor" opacity=".22" stroke-dasharray="3 4"/>' +
      '<text x="' + (X0 - 6) + '" y="' + (cy + 3).toFixed(1) + '" text-anchor="end" font-size="8.5" fill="currentColor" opacity=".6">média</text>' +
      '<text x="' + (X0 - 6) + '" y="' + (cy + 13).toFixed(1) + '" text-anchor="end" font-size="8.5" font-weight="700" fill="currentColor" opacity=".75">' + Math.round(mcp * 100) + '%</text>';
    [0, 0.5, 1].forEach(function (t) { out += '<text x="' + px(t).toFixed(1) + '" y="' + (Y1 + 14) + '" text-anchor="middle" font-size="8.5" fill="currentColor" opacity=".55">' + Math.round(t * 100) + '%</text>'; });
    out += '<text x="' + ((X0 + X1) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing=".8" fill="currentColor" opacity=".6">PARTE DO FATURAMENTO →</text>' +
      '<text x="12" y="' + ((Y0 + Y1) / 2) + '" font-size="9.5" font-weight="700" letter-spacing=".8" fill="currentColor" opacity=".6" transform="rotate(-90 12 ' + ((Y0 + Y1) / 2) + ')" text-anchor="middle">MARGEM →</text>';
    L.forEach(function (x, i) { var r = 9 + 15 * Math.sqrt(x.fat / maxF), X = Math.max(X0 + r + 2, Math.min(X1 - r - 2, px(x.part))), Y = Math.max(Y0 + r + 24, Math.min(Y1 - r - 20, py(x.mcp))), c = cores[x.veredito.c] || "#94a3b8";
      var dir = X > X1 - 150 ? -1 : 1, nome = x.nome.length > 20 ? x.nome.slice(0, 19) + "…" : x.nome;
      out += '<circle cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="' + (r + 5).toFixed(1) + '" fill="' + c + '" opacity=".16"/>' +
        '<circle cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + c + '" filter="url(#inSombra)"/>' +
        '<text x="' + X.toFixed(1) + '" y="' + (Y + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">' + (i + 1) + '</text>' +
        '<text x="' + (X + dir * (r + 8)).toFixed(1) + '" y="' + (Y - 1).toFixed(1) + '" text-anchor="' + (dir > 0 ? "start" : "end") + '" font-size="10.5" font-weight="700" fill="currentColor">' + esc(nome) + '</text>' +
        '<text x="' + (X + dir * (r + 8)).toFixed(1) + '" y="' + (Y + 11).toFixed(1) + '" text-anchor="' + (dir > 0 ? "start" : "end") + '" font-size="9" fill="currentColor" opacity=".65">' + pc(x.part) + ' das vendas · margem ' + pc(x.mcp) + '</text>'; });
    var lista = '<ol class="in-mx-lista">' + L.map(function (x, i) { var c = cores[x.veredito.c] || "#94a3b8";
      return '<li style="--c:' + c + '"><i>' + (i + 1) + '</i><div><b>' + esc(x.nome) + '</b><small>' + pc(x.part) + ' das vendas · margem ' + pc(x.mcp) + ' · ' + x.n + (x.n === 1 ? " evento" : " eventos") + '</small></div><span class="in-mx-tag">' + esc(x.veredito.t) + '</span></li>'; }).join("") + '</ol>';
    return '<div class="in-mx"><svg class="in-svg in-mx-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Matriz dos serviços">' + out + '</svg>' + lista + '</div>';
  }
  function gRosca(R) {   /* para onde foi cada real vendido */
    var fat = Math.max(R.fat, 1), F = [["Custo variável", R.cv, "#f97316"], ["Custo fixo", Math.max(0, R.cf - R.mkt - R.saber), "#a78bfa"], ["Marketing", R.mkt, "#ec4899"], ["Conhecimento", R.saber, "#38bdf8"], ["Lucro", Math.max(0, R.lucro), "#22c55e"]].filter(function (x) { return x[1] > 0; });
    var tot = F.reduce(function (a, x) { return a + x[1]; }, 0) || 1, a0 = -Math.PI / 2, out = "";
    F.forEach(function (x) { var a1 = a0 + x[1] / tot * Math.PI * 2, g = a1 - a0 > Math.PI ? 1 : 0; if (F.length === 1) out += '<circle cx="60" cy="60" r="44" fill="none" stroke="' + x[2] + '" stroke-width="22"/>';
      else out += '<path d="M' + (60 + 44 * Math.cos(a0)).toFixed(2) + ' ' + (60 + 44 * Math.sin(a0)).toFixed(2) + ' A44 44 0 ' + g + ' 1 ' + (60 + 44 * Math.cos(a1)).toFixed(2) + ' ' + (60 + 44 * Math.sin(a1)).toFixed(2) + '" fill="none" stroke="' + x[2] + '" stroke-width="22"/>'; a0 = a1; });
    return '<div class="in-rosca"><svg viewBox="0 0 120 120" role="img" aria-label="Para onde foi o dinheiro">' + out + '</svg><ul>' + F.map(function (x) { return '<li><i style="background:' + x[2] + '"></i><span>' + x[0] + '</span><b>' + pc(x[1] / fat) + '</b></li>'; }).join("") + '</ul></div>';
  }
  function hero(R) {   /* 29/11: cartão de abertura — o resultado do período num olhar só */
    var luc = R.lucro >= 0, cor = luc ? "#22c55e" : "#ef4444", pts = R.serie.map(function (x) { return x.lucro; }), mx = Math.max.apply(0, pts.map(Math.abs).concat([1])), linha = "";
    pts.forEach(function (v, i) { linha += (i ? " L" : "M") + (i * 200 / Math.max(1, pts.length - 1)).toFixed(1) + " " + (30 - v / mx * 26).toFixed(1); });
    var st = function (r, v, sub) { return '<div><small>' + r + '</small><b>' + v + '</b>' + (sub ? '<span>' + sub + '</span>' : "") + '</div>'; };
    return '<section class="in-hero" style="--h:' + cor + '"><div class="in-hero-a"><small>' + (luc ? "LUCRO" : "PREJUÍZO") + ' · ' + esc(R.per.nome.toUpperCase()) + '</small><b>' + brl0(R.lucro) + '</b>' +
      '<span class="in-hero-chip">' + (luc ? "▲ " : "▼ ") + 'margem líquida ' + pc(R.ml) + '</span></div>' +
      '<svg class="in-hero-linha" viewBox="0 -2 200 62" preserveAspectRatio="none" aria-hidden="true"><path d="' + linha + ' L200 60 L0 60 Z" fill="currentColor" opacity=".08"/><path d="' + linha + '" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' +
      '<div class="in-hero-st">' + st("FATURAMENTO", brl0(R.fat), R.n + " eventos") + st("CUSTOS", brl0(R.cv + R.cf), pc(R.fat ? (R.cv + R.cf) / R.fat : 0) + " do faturamento") +
      st("PONTO DE EQUILÍBRIO", isFinite(R.pe) ? brl0(R.pe) : "—", "por mês") + '</div>' +
      (Math.abs(R.caixa - R.lucro) >= 1 ? '<p class="in-hero-nota">No caixa (o que já entrou e saiu, como no Painel PJ) o resultado é <b>' + brl0(R.caixa) + '</b>. A diferença vem de ' +
        [R.receber ? brl0(R.receber) + " ainda a receber" : "", R.naoPago ? brl0(R.naoPago) + " de cachês a pagar" : ""].filter(Boolean).join(" e ") + '.</p>' : "") + '</section>';
  }
  function desenhar() {
    var box = $("inCorpo"); if (!box) return;
    var D = dados(), h = hojeLocal(); EX = !(D.neg_eventos || []).length; if (EX) D = exemplo(h);
    var R = calcular(D, PER, h);
    $("inPer").innerHTML = PERIODOS.map(function (p) { return '<button type="button" class="bw-btn' + (p.id === PER ? " on" : "") + '" data-per="' + p.id + '">' + p.nome.toUpperCase() + '</button>'; }).join("");
    $("inEx").hidden = !EX;
    var ating = isFinite(R.pe) && R.pe > 0 ? Math.min(R.fatMes / R.pe, 2) : 0;
    box.innerHTML =
      '<div class="in-topo">' + hero(R) + '<section class="in-cx"><h3>SAÚDE DO NEGÓCIO</h3>' + gNota(R.nota) + '</section></div>' +
      '<div class="in-topo in-topo2"><section class="in-cx"><h3>DO FATURAMENTO AO LUCRO</h3>' + gCascata(R) + '</section><section class="in-cx"><h3>PARA ONDE FOI CADA REAL VENDIDO</h3>' + gRosca(R) + '</section></div>' +
      '<section class="in-cx"><h3>NO QUE APOSTAR E O QUE MELHORAR</h3><div class="in-dicas">' + R.dicas.map(function (d) { return '<div class="in-dica ' + d.c + '"><i>' + d.ic + '</i><div><b>' + esc(d.t) + '</b><p>' + esc(d.txt) + '</p></div></div>'; }).join("") + '</div></section>' +
      '<section class="in-cx"><h3>RESULTADO — ' + esc(R.per.nome.toUpperCase()) + '</h3><div class="in-kpis in-k5">' +
        kpi("#22c55e", "FATURAMENTO", brl0(R.fat), R.n + " eventos" + (R.outras ? " + " + brl0(R.outras) + " de outras entradas" : "") + (R.fatProd > 0 ? " · " + brl0(R.fatProd) + " em produtos" : ""), "Tudo o que a empresa vendeu (valor contratado dos eventos + outras entradas).") +
        kpi("#f97316", "CUSTO VARIÁVEL", brl0(R.cv), pc(R.fat ? R.cv / R.fat : 0) + " do faturamento" + (R.cvAvulso ? " · " + brl0(R.cvAvulso) + " fora dos eventos" : ""), "Gasto que só existe porque o evento aconteceu: cachês, deslocamento, alimentação, aluguel de equipamento.") +
        kpi("#38bdf8", "MARGEM DE CONTRIBUIÇÃO", brl0(R.mc), pc(R.mcp) + " de cada real vendido", "Faturamento − custo variável. É o que sobra de cada venda para pagar os custos fixos e dar lucro.") +
        kpi("#a78bfa", "CUSTO FIXO", brl0(R.cf), brl0(R.cfMes) + " por mês", "Existe mesmo sem evento: aluguel, internet, contador, pró-labore, sistemas (FIXOS DO NEGÓCIO + despesas gerais lançadas).") +
        kpi(R.lucro >= 0 ? "#22c55e" : "#ef4444", R.lucro >= 0 ? "LUCRO" : "PREJUÍZO", brl0(R.lucro), "margem líquida " + pc(R.ml), "Margem de contribuição − custo fixo. O que de fato sobrou para a empresa.") +
      '</div></section>' +
      '<div class="in-topo in-topo3"><section class="in-cx"><h3>PONTO DE EQUILÍBRIO</h3><div class="in-pe"><div class="in-pe-num"><b>' + (isFinite(R.pe) ? brl0(R.pe) : "—") + '</b><span>por mês para empatar' + (isFinite(R.peEv) ? " · ≈ " + R.peEv + " eventos" : "") + '</span>' +
        '<div class="in-medidor"><i style="width:' + Math.round(ating / 2 * 100) + '%" class="' + (ating >= 1.2 ? "up" : ating >= 1 ? "mid" : "dn") + '"></i><u style="left:50%"></u></div>' +
        '<small>Você vende <b>' + brl0(R.fatMes) + '</b> por mês (' + (Math.round(R.evMes * 10) / 10).toLocaleString("pt-BR") + ' eventos) · ' + (isFinite(R.pe) ? pc(R.fatMes / R.pe) + " do necessário" : "margem negativa") + '</small></div>' +
        '<p class="in-ex">Conta: custo fixo por mês (' + brl0(R.cfMes) + ') ÷ margem de contribuição (' + pc(R.mcp) + '). Abaixo dele a empresa paga para trabalhar; acima, cada real de margem vira lucro.' +
        (isFinite(R.seg) && R.seg > -Infinity ? ' Margem de segurança: <b>' + pc(R.seg) + '</b> (quanto as vendas podem cair antes do prejuízo).' : "") + '</p></div></section>' +
      '<section class="in-cx"><h3>ÚLTIMOS 6 MESES</h3>' + gSerie(R.serie) + '</section></div>' +
      '<section class="in-cx"><h3>INVESTIMENTO NO FUTURO DA EMPRESA</h3><div class="in-kpis in-k4">' +
        kpi("#ec4899", "MARKETING", brl0(R.mkt), pc(R.mktP) + " do faturamento", "Anúncio, tráfego pago, impulsionamento, site, brindes. Referência para serviços: 3% a 8%.") +
        kpi("#38bdf8", "CONHECIMENTO", brl0(R.saber), pc(R.saberP) + " do faturamento", "Cursos, treinamentos, mentorias, livros e eventos para você e a equipe. Referência: 1% a 3%.") +
        kpi("#FFB547", "CUSTO POR EVENTO FECHADO", R.n ? brl0(R.custoAquis) : "—", "marketing ÷ eventos do período", "Quanto de marketing foi gasto para cada venda. Precisa ser bem menor que a margem de um evento.") +
        kpi("#a78bfa", "OUTRAS DESPESAS GERAIS", brl0(R.outrosGerais), "lançadas nos Lançamentos PJ", "Saídas da empresa que não são de evento, de marketing nem de conhecimento.") +
      '</div><p class="in-ex">Marketing e conhecimento são lidos pelas saídas dos LANÇAMENTOS PJ: escreva na descrição palavras como <b>anúncio, tráfego, impulsionamento, site</b> ou <b>curso, treinamento, mentoria, workshop</b>.</p></section>' +
      '<section class="in-cx"><h3>INDICADORES DE GESTÃO</h3><div class="in-kpis in-k6">' +
        kpi("#FFB547", "TICKET MÉDIO", brl0(R.ticket), "por evento · margem " + brl0(R.mcEv), "Valor médio de cada venda.") +
        kpi(R.cacheP > 0.45 ? "#ef4444" : "#FFB547", "PESO DA EQUIPE", pc(R.cacheP), brl0(R.cache) + " em cachês", "Quanto do faturamento vai para cachês. Acima de ~45% aperta a margem.") +
        kpi(R.receber > 0 ? "#f97316" : "#22c55e", "A RECEBER", brl0(R.receber), "de eventos já feitos", "Contratado − recebido dos eventos do período.") +
        kpi("#38bdf8", "CONVERSÃO", R.conv === null ? "—" : pc(R.conv), R.propostas ? R.aprovadas + " de " + R.propostas + " orçamentos" : "sem orçamentos no período", "Orçamentos aprovados ÷ orçamentos enviados.") +
        kpi(R.conc > 0.4 ? "#f97316" : "#a78bfa", "MAIOR CLIENTE", pc(R.conc), esc(R.maiorCli || "—"), "Parte do faturamento que vem de um cliente só. Acima de 40% é risco.") +
        kpi(R.cresc === null ? "#8ea0bf" : R.cresc >= 0 ? "#22c55e" : "#ef4444", "CRESCIMENTO", R.cresc === null ? "—" : (R.cresc >= 0 ? "+" : "−") + pc(Math.abs(R.cresc)), "vs. período anterior", "Faturamento comparado ao período anterior de mesmo tamanho.") +
      '</div></section>' +
      '<section class="in-cx"><h3>SERVIÇOS: MARGEM E IMPORTÂNCIA</h3>' + gMatriz(R.serv, R.mcp) + '<p class="in-ex">Cada bolha é um serviço (tamanho = quanto vendeu). Importância = parte do faturamento (curva ABC: <b>A</b> = os que juntos fazem 80% das vendas, <b>B</b> os próximos 15%, <b>C</b> o resto). O serviço vem do botão do orçamento aprovado ou do tipo do evento.</p>' + tabela(R.serv) + '</section>' +
      '<section class="in-cx"><h3>CLIENTES: QUEM SUSTENTA A EMPRESA</h3>' + tabela(R.cli, true) + '</section>' +
      '<section class="in-cx"><h3 data-seta="ind_entenda" data-seta-padrao="fechada">ENTENDA OS NÚMEROS</h3><div class="in-ex"><ul>' +
        '<li><b>Custo fixo</b> não muda com o número de eventos (aluguel, contador, internet, pró-labore). <b>Custo variável</b> cresce com cada evento (cachês, deslocamento, alimentação, locação).</li>' +
        '<li><b>Margem de contribuição</b> = preço − custo variável. Se ela é negativa, vender mais aumenta o prejuízo.</li>' +
        '<li><b>Ponto de equilíbrio</b> = custo fixo ÷ margem de contribuição (%). É o faturamento mínimo do mês.</li>' +
        '<li><b>Lucro</b> = margem de contribuição − custo fixo. <b>Margem líquida</b> = lucro ÷ faturamento (serviços costumam mirar 15% a 25%).</li>' +
        '<li><b>Preço que cobre a margem</b> = custo variável ÷ (1 − margem desejada). Ex.: custo de R$ 3.000 com margem de 40% → R$ 5.000.</li>' +
        '<li>Pró-labore (o seu salário) entra como custo fixo: lucro é o que sobra <b>depois</b> dele.</li></ul></div></section>';
    try { if (window.BWDobras && BWDobras.aplicar) BWDobras.aplicar(box); } catch (e) { }
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-per]"); if (!b) return; PER = b.getAttribute("data-per"); try { localStorage.setItem("ui_ind_per", PER); } catch (x) { } desenhar(); });
  window.addEventListener("bw-dados", desenhar);
  window.addEventListener("storage", function (e) { if (e.key && e.key.indexOf("bw_neg_") === 0) desenhar(); });
  window.BWIndicadores = {calcular: calcular, exemplo: exemplo, desenhar: desenhar};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", desenhar); else desenhar();
  setTimeout(desenhar, 1500);   /* a sincronia ao abrir pode trazer dados da conta */
})();
