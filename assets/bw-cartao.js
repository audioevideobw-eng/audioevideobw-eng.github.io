/* COMPRA NO CARTÃO — as contas das parcelas num lugar só (22/12/2026, Claude). Usado pelos LANÇAMENTOS (lancamentos.js) e pelo assistente (bw-agente.js),
   para os dois lançarem EXATAMENTE igual. Só calcula e monta os registros; quem usa é que grava. Ver a regra "COMPRA NO CARTÃO" no PENTE-FINO. */
(function () {
  "use strict";
  if (window.BWCartao) return;
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function novoId(p) { return p + Date.now() + Math.random().toString(36).slice(2, 6); }
  function diaDo(ano, mes, dia) { var ult = new Date(ano, mes, 0).getDate(); return ano + "-" + p2(mes) + "-" + p2(Math.min(dia, ult)); }   /* mes 1–12; dia 31 em mês curto = último dia */
  function somaMes(ano, mes, k) { var d = new Date(ano, mes - 1 + k, 1); return [d.getFullYear(), d.getMonth() + 1]; }
  function fechaDe(f, v) { return f > 0 ? f : ((v - 7 - 1 + 30) % 30) + 1; }   /* sem o fechamento: 7 dias antes do vencimento, o mais comum */
  function primeira(compra, fecha, vence) {   /* compra até a véspera do fechamento entra na fatura deste mês; do dia do fechamento em diante, na próxima */
    var a = +compra.slice(0, 4), m = +compra.slice(5, 7), d = +compra.slice(8, 10), f = fechaDe(fecha, vence), ult = new Date(a, m, 0).getDate(), k = d < Math.min(f, ult) ? 0 : 1, q = somaMes(a, m, k + (vence > f ? 0 : 1));
    return diaDo(q[0], q[1], vence);
  }
  function partes(total, de) { var c = Math.round(total * 100), b = Math.floor(c / de), r = c - b * de, o = []; for (var i = 0; i < de; i++) o.push((b + (i < r ? 1 : 0)) / 100); return o; }   /* os centavos que sobram vão nas primeiras: a soma dá o total exato */
  function parcelas(f) { var pr = f.primeira, a = +pr.slice(0, 4), m = +pr.slice(5, 7), dia = f.vence || +pr.slice(8, 10), v = partes(f.total, f.de), o = []; for (var n = f.ini; n <= f.de; n++) { var q = somaMes(a, m, n - f.ini); o.push({n: n, valor: v[n - 1], data: n === f.ini ? pr : diaDo(q[0], q[1], dia)}); } return o; }
  /* registros prontos: dest = casa_gasto (casa_orcamento) | neg_saida (neg_fluxo) | ev_custo (gastos do evento). so = números das parcelas que existem */
  function montar(dest, f, id, so, origem) {
    var cid = id || novoId("cc_");
    return parcelas(f).filter(function (q) { return !so || so.indexOf(q.n) >= 0; }).map(function (q) {
      var nome = f.desc + (f.de > 1 ? " (" + q.n + "/" + f.de + ")" : ""), o = {id: novoId("lc_"), cc: {id: cid, n: q.n, de: f.de, total: f.total, compra: f.compra, desc: f.desc, cartao: f.cartao, fecha: f.fecha || 0, vence: f.vence, ini: f.ini}, origem: origem || "lancamentos"};
      return Object.assign(o, dest === "casa_gasto" ? {c0: nome, c1: f.cat || "Outros", c2: "Despesa", c3: String(q.valor), c4: q.data.slice(0, 7), data: q.data} : dest === "neg_saida" ? {c0: q.data, c1: "Saída", c2: String(q.valor), c3: nome} : {desc: nome, valor: q.valor, data: q.data});
    });
  }
  function cartoes(casa, ler) {   /* cartões já usados neste ambiente; vale o fechamento e o vencimento da compra lançada por último */
    var m = {}, ve = function (x) { var c = x && x.cc; if (!c || !c.cartao) return; var k = c.cartao.toLowerCase(), q = String(c.id); if (!m[k] || q >= m[k].q) m[k] = {nome: c.cartao, fecha: c.fecha || 0, vence: c.vence || 0, q: q}; };
    if (casa) ler("casa_orcamento").forEach(ve); else { ler("neg_fluxo").forEach(ve); ler("neg_eventos").forEach(function (e) { (e && e.gastos || []).forEach(ve); }); }
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.nome.localeCompare(b.nome); });
  }
  function apelido(t) { return String(t || "").replace(/\d[\d\s.\-]{5,}\d/g, "").trim().slice(0, 30); }   /* número de cartão nunca é guardado */
  window.BWCartao = {diaDo: diaDo, somaMes: somaMes, primeira: primeira, partes: partes, parcelas: parcelas, montar: montar, cartoes: cartoes, apelido: apelido};
})();
