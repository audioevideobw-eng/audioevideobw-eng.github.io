/* CONFIGURAÇÃO FISCAL (11/12/2026, pedido do dono: "criar para outros usuários o cadastro correto e as configurações deste tipo").
   NÚCLEO sem rede e sem tela: campos, tabelas do Simples e as contas (PURAS, testadas em docs/testes/teste_fiscal.py).
   Quem usa: fiscal.html (o dono), contador.html (o formulário do link) e prolabore.js (alíquota, anexo e pró-labore da configuração).
   Dado da conta: neg_fiscal (em CHAVES do bw-sync) = [{id:"cfg", valor:{...campos}}]. É ESTIMATIVA: a tela manda conferir com a contabilidade. */
(function () {
  "use strict";
  var CH = "neg_fiscal";
  var num = function (v) { return window.__bwNum ? window.__bwNum(v) : (parseFloat(String(v == null ? "" : v).replace(/\./g, "").replace(",", ".")) || 0); };
  var r2 = function (v) { return Math.round(v * 100) / 100; };

  /* Simples Nacional — LC 123/2006, anexos com a redação da LC 155/2016 (vigentes desde 2018; conferido em 11/12/2026).
     Cada faixa: [teto da receita de 12 meses, alíquota nominal, parcela a deduzir, parte do ISS dentro da guia]. */
  var SIMPLES = {
    conferido: "11/12/2026",
    I:   [[180000, .04, 0, 0], [360000, .073, 5940, 0], [720000, .095, 13860, 0], [1800000, .107, 22500, 0], [3600000, .143, 87300, 0], [4800000, .19, 378000, 0]],
    II:  [[180000, .045, 0, 0], [360000, .078, 5940, 0], [720000, .10, 13860, 0], [1800000, .112, 22500, 0], [3600000, .147, 85500, 0], [4800000, .30, 720000, 0]],
    III: [[180000, .06, 0, .335], [360000, .112, 9360, .32], [720000, .135, 17640, .325], [1800000, .16, 35640, .325], [3600000, .21, 125640, .335], [4800000, .33, 648000, 0]],
    IV:  [[180000, .045, 0, .445], [360000, .09, 8100, .40], [720000, .102, 12420, .40], [1800000, .14, 39780, .40], [3600000, .22, 183780, .40], [4800000, .33, 828000, 0]],
    V:   [[180000, .155, 0, .14], [360000, .18, 4500, .17], [720000, .195, 9900, .19], [1800000, .205, 17100, .21], [3600000, .23, 62100, .235], [4800000, .305, 540000, 0]],
    fatorR: 0.28
  };

  /* os campos (a MESMA lista para a tela do dono, o formulário do contador e a lista branca do servidor — docs/sql/2026-12-11-config-fiscal.sql) */
  var CAMPOS = [
    {k: "razao", g: "empresa", r: "Razão social", t: "txt", max: 160},
    {k: "cnpj", g: "empresa", r: "CNPJ", t: "txt", max: 20, ph: "00.000.000/0001-00"},
    {k: "municipio", g: "empresa", r: "Município / UF", t: "txt", max: 80},
    {k: "regime", g: "imposto", r: "Regime tributário", t: "sel", o: [["simples", "Simples Nacional"], ["mei", "MEI"], ["presumido", "Lucro Presumido"], ["real", "Lucro Real"]]},
    {k: "anexo", g: "imposto", r: "Anexo do Simples", t: "sel", o: [["III", "Anexo III (serviços)"], ["V", "Anexo V (serviços)"], ["IV", "Anexo IV (serviços)"], ["I", "Anexo I (comércio)"], ["II", "Anexo II (indústria)"]], so: "simples"},
    {k: "fatorR", g: "imposto", r: "A atividade depende do Fator R (folha ÷ faturamento muda o anexo entre III e V)", t: "ck", so: "simples"},
    {k: "cnaes", g: "imposto", r: "CNAEs (um por linha: código — descrição)", t: "area", max: 2000, ph: "7420-0/04 — Filmagem de festas e eventos"},
    {k: "anexoVenda", g: "imposto", r: "Venda de produtos (quando a empresa também vende mercadoria)", t: "sel", o: [["I", "Anexo I (comércio)"], ["II", "Anexo II (indústria)"], ["nao", "Não vendo produtos"]], so: "simples"},
    {k: "aliqModo", g: "imposto", r: "Alíquota da guia", t: "sel", o: [["auto", "Calcular pela tabela (receita dos últimos 12 meses)"], ["fixa", "Usar a alíquota efetiva informada pela contabilidade"]], so: "simples"},
    {k: "aliqFixa", g: "imposto", r: "Alíquota efetiva (%)", t: "num", ph: "6", so: "fixa"},
    {k: "rbt12", g: "imposto", r: "Receita bruta dos últimos 12 meses (R$)", t: "num", so: "auto"},
    {k: "folha12", g: "imposto", r: "Folha dos últimos 12 meses, com pró-labore (R$)", t: "num", so: "fatorR"},
    {k: "prolabore", g: "prolabore", r: "Pró-labore mensal (R$)", t: "num", ph: "1.621,00"},
    {k: "inss", g: "prolabore", r: "INSS retido do pró-labore (%)", t: "num", ph: "11"},
    {k: "prolaboreDia", g: "prolabore", r: "Dia do pagamento", t: "num", ph: "5"},
    {k: "restoDistribuicao", g: "prolabore", r: "O resultado que sobra depois do pró-labore é distribuição de lucros", t: "ck"},
    {k: "apuracao", g: "regras", r: "Regime de apuração da receita", t: "sel", o: [["competencia", "Competência — a nota entra no mês em que foi emitida"], ["caixa", "Caixa — entra no mês em que o dinheiro cai"]]},
    {k: "issRetidoDeduz", g: "regras", r: "Quando o cliente retém o ISS na nota, a parte do ISS sai da guia do Simples", t: "ck"},
    {k: "issParcela", g: "regras", r: "Parte do ISS dentro da guia (%)", t: "num", ph: "automático pela faixa", so: "iss"},
    {k: "escritorio", g: "contabilidade", r: "Escritório de contabilidade", t: "txt", max: 120},
    {k: "responsavel", g: "contabilidade", r: "Responsável", t: "txt", max: 120},
    {k: "email", g: "contabilidade", r: "E-mail da contabilidade", t: "txt", max: 160},
    {k: "telefone", g: "contabilidade", r: "Telefone / WhatsApp", t: "txt", max: 30},
    {k: "honorarios", g: "contabilidade", r: "Honorários mensais (R$)", t: "num"},
    {k: "honorariosDia", g: "contabilidade", r: "Dia do vencimento dos honorários", t: "num"},
    {k: "obs", g: "contabilidade", r: "Observações da contabilidade", t: "area", max: 2000}
  ];
  var GRUPOS = [["empresa", "EMPRESA"], ["imposto", "REGIME E IMPOSTO"], ["prolabore", "PRÓ-LABORE E LUCRO"], ["regras", "REGRAS DOS CÁLCULOS"], ["contabilidade", "CONTABILIDADE"]];
  var PADRAO = {regime: "simples", anexo: "III", fatorR: false, aliqModo: "auto", anexoVenda: "I", inss: "11", prolaboreDia: "5", restoDistribuicao: true, apuracao: "competencia", issRetidoDeduz: true};

  /* limpa um objeto vindo de fora (formulário do contador, resposta do servidor): só os campos da lista, cada um no seu tipo */
  function limpar(o) {
    var v = {}; o = o || {};
    CAMPOS.forEach(function (c) {
      if (!(c.k in o) || o[c.k] == null) return;
      var x = o[c.k];
      if (c.t === "ck") v[c.k] = x === true || x === "true" || x === 1;
      else if (c.t === "sel") { var s = String(x); if (c.o.some(function (p) { return p[0] === s; })) v[c.k] = s; }
      else v[c.k] = String(x).slice(0, c.max || 40).trim();
    });
    return v;
  }
  function comPadrao(c) { var v = {}; for (var k in PADRAO) v[k] = PADRAO[k]; c = c || {}; for (var j in c) v[j] = c[j]; return v; }

  /* ---------- as contas ---------- */
  function anexoEfetivo(c) {
    c = comPadrao(c);
    if (c.regime !== "simples") return null;
    var a = SIMPLES[c.anexo] ? c.anexo : "III";
    if (c.fatorR && (a === "III" || a === "V")) {
      var rb = num(c.rbt12), fo = num(c.folha12);
      if (rb > 0) a = fo / rb >= SIMPLES.fatorR ? "III" : "V";
    }
    return a;
  }
  /* faixa e alíquota efetiva pela tabela: efetiva = (RBT12 × nominal − dedução) ÷ RBT12; sem RBT12 (empresa nova) = nominal da 1ª faixa */
  function faixa(anexo, rbt12) {
    var T = SIMPLES[anexo] || SIMPLES.III, rb = Math.max(0, num(rbt12)), i = 0;
    while (i < T.length - 1 && rb > T[i][0]) i++;
    var f = T[i], ef = rb > 0 ? (rb * f[1] - f[2]) / rb : f[1];
    return {anexo: anexo, faixa: i + 1, nominal: f[1], deducao: f[2], efetiva: Math.max(0, ef), iss: f[3], acimaDoTeto: rb > T[T.length - 1][0]};
  }
  /* devolve a alíquota efetiva (fração), a parte do ISS na guia (fração) e de onde vieram */
  function aliquota(c) {
    c = comPadrao(c);
    var a = anexoEfetivo(c);
    if (!a) return {ef: 0, iss: 0, anexo: null, faixa: 0, fonte: "fora do Simples"};
    var F = faixa(a, c.rbt12), ef = c.aliqModo === "fixa" && num(c.aliqFixa) > 0 ? num(c.aliqFixa) / 100 : F.efetiva;
    var iss = String(c.issParcela || "").trim() !== "" ? num(c.issParcela) / 100 : F.iss;
    return {ef: ef, iss: iss, anexo: a, faixa: F.faixa, nominal: F.nominal, fonte: c.aliqModo === "fixa" && num(c.aliqFixa) > 0 ? "informada pela contabilidade" : "tabela do anexo " + a + ", " + F.faixa + "ª faixa"};
  }
  /* guia do Simples do mês: receita × alíquota − (receita com ISS retido × alíquota × parte do ISS), quando a regra está ligada.
     Ex. BW (anexo III, 1ª faixa, 6%): nota de R$ 2.500 com ISS retido → 2.500 × 6% × 33,5% = R$ 50,25 a menos na guia. */
  /* 11/12 (dono: "separar serviço 6% e venda 4%"): a VENDA de produto vai pela tabela do anexo da venda (I = comércio), na mesma faixa
     da receita de 12 meses; a alíquota informada pela contabilidade (aliqFixa) vale só para o serviço. */
  function aliquotaVenda(c) {
    c = comPadrao(c);
    if (c.regime !== "simples" || c.anexoVenda === "nao") return null;
    var a = SIMPLES[c.anexoVenda] ? c.anexoVenda : "I", F = faixa(a, c.rbt12);
    return {ef: F.efetiva, anexo: a, faixa: F.faixa, fonte: "tabela do anexo " + a + ", " + F.faixa + "ª faixa"};
  }
  function das(c, receita, receitaIssRetido, receitaProduto) {
    c = comPadrao(c);
    var AV = aliquotaVenda(c), tot = Math.max(0, num(receita)), prod = AV ? Math.min(tot, Math.max(0, num(receitaProduto))) : 0;
    var S = dasServ(c, tot - prod, receitaIssRetido), gp = AV ? r2(prod * AV.ef) : 0;
    return {bruto: r2(S.bruto + gp), deducaoIss: S.deducaoIss, guia: r2(S.guia + gp), aliq: S.aliq, servico: r2(tot - prod), produto: r2(prod), guiaServico: S.guia, guiaProduto: gp, aliqVenda: AV};
  }
  function dasServ(c, receita, receitaIssRetido) {
    var A = aliquota(c), rec = Math.max(0, num(receita)), ret = Math.min(rec, Math.max(0, num(receitaIssRetido)));
    var bruto = rec * A.ef, ded = c.issRetidoDeduz ? ret * A.ef * A.iss : 0;
    return {bruto: r2(bruto), deducaoIss: r2(ded), guia: r2(bruto - ded), aliq: A};
  }
  function prolabore(c) {
    c = comPadrao(c);
    var v = num(c.prolabore), p = String(c.inss || "").trim() === "" ? 11 : num(c.inss);
    var teto = (window.BWProlabore && BWProlabore.TAB && BWProlabore.TAB.teto) || 8475.55;
    var inss = r2(Math.min(v, teto) * p / 100);
    return {bruto: r2(v), inss: inss, liquido: r2(v - inss), pct: p, dia: String(c.prolaboreDia || "5")};
  }

  /* ---------- a configuração da conta ---------- */
  function lerLista() { try { var v = JSON.parse(localStorage.getItem("bw_" + CH + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function cfg() { var c = lerLista().filter(function (x) { return x && x.id === "cfg"; })[0]; return c && c.valor ? c.valor : null; }
  function salvar(v) {
    var l = lerLista().filter(function (x) { return x && x.id !== "cfg"; }); l.push({id: "cfg", valor: v});
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(CH, 1, l); } catch (e) { }
    try { localStorage.setItem("bw_" + CH + "_v1", JSON.stringify(l)); return true; } catch (e) { return false; }
  }

  /* COMPETÊNCIA × CAIXA de um mês (AAAA-MM), só lendo os EVENTOS e o fluxo PJ (nada grava):
     faturado = notas do mês (data da nota quando existe; senão a data do evento), recebido no caixa = entradas do fluxo no mês,
     a receber = faturado − recebido das notas do mês (e o total em aberto de todos os meses). */
  function mes(evs, fluxo, pags, ym, hoje) {
    var N = num, semNota = 0, prod = 0, caixaProd = 0, fat = 0, recDasNotas = 0, lista = [], aberto = 0, retido = 0;
    (evs || []).forEach(function (e) {
      if (!e) return;
      var cont = N(e.contratado), rec = N(e.recebido), valor = cont > 0 ? cont : rec, d = String(e.dataNota || (e.nfe && e.nfe.data) || e.data || "");
      if (valor > 0 && rec < valor && d && d <= (hoje || "9999")) aberto += valor - rec;
      if (d.slice(0, 7) !== ym || !(valor > 0)) return;
      /* 11/12: SEM NOTA FISCAL (informal) — a contabilidade só declara o que tem nota: fica fora da guia, mas aparece na lista */
      if (e.semNota) { semNota += valor; lista.push({id: String(e.id), fonte: "ev", semNota: true, nome: e.nome || "Evento", cliente: e.cliente || "", data: d, valor: valor, recebido: rec, falta: Math.max(0, valor - rec), produto: 0}); return; }
      fat += valor; recDasNotas += Math.min(rec, valor);
      /* parte que é VENDA de produto: evento de venda (nat "p") inteiro; misto = a mesma proporção do recebido (como nos Indicadores) */
      var pr = e.nat === "p" && !(rec > 0) ? valor : (rec > 0 && N(e.recProd) > 0 ? valor * Math.min(N(e.recProd), rec) / rec : 0);
      prod += pr;
      if (e.issRetido || (e.nfe && e.nfe.issRetido)) retido += valor;
      lista.push({id: String(e.id), fonte: "ev", nome: e.nome || "Evento", cliente: e.cliente || "", data: d, valor: valor, recebido: rec, falta: Math.max(0, valor - rec), produto: r2(pr)});
    });
    /* 11/12: receita lançada direto nos Lançamentos (sem evento: mensalidade, recebimento fixo, venda avulsa) também é nota do mês,
       na data do lançamento; as cópias de evento (receita_/ev_) ficam de fora — o evento já conta acima. */
    (fluxo || []).forEach(function (o) {
      if (!o || !/^entrada/i.test(String(o.c1 || "")) || o.fonte === "pendente" || /^(receita_|ev_)/.test(String(o.id || ""))) return;
      var d = String(o.c0 || ""), v = N(o.c2); if (d.slice(0, 7) !== ym || !(v > 0)) return;
      if (o.semNota) { semNota += v; lista.push({id: String(o.id), fonte: "fl", semNota: true, nome: o.c3 || "Recebimento", cliente: "lançamento", data: d, valor: v, recebido: v, falta: 0, produto: 0}); return; }
      fat += v; recDasNotas += v; if (o.nat === "p") prod += v;
      lista.push({id: String(o.id), fonte: "fl", nome: o.c3 || "Recebimento", cliente: "lançamento", data: d, valor: v, recebido: v, falta: 0, produto: o.nat === "p" ? v : 0});
    });
    var fl = window.__bwFluxoPJ ? __bwFluxoPJ(fluxo || [], evs || [], pags || [], hoje) : (fluxo || []), caixa = 0;
    fl.forEach(function (o) { if (o && /^entrada/i.test(String(o.c1 || "")) && String(o.c0 || "").slice(0, 7) === ym && o.fonte !== "pendente") { caixa += N(o.c2); if (o.nat === "p") caixaProd += N(o.c2); } });
    lista.sort(function (a, b) { return a.data < b.data ? -1 : 1; });
    return {ym: ym, faturado: r2(fat), recebidoDasNotas: r2(recDasNotas), aReceber: r2(fat - recDasNotas), produto: r2(prod), caixaProduto: r2(caixaProd), caixa: r2(caixa), abertoTotal: r2(aberto), issRetido: r2(retido), semNota: r2(semNota), notas: lista};
  }

  /* 11/12: VALOR REAL DA GUIA (DAS) que a contabilidade mandou, por mês — registro "das" na mesma lista (o salvar() da configuração mantém) */
  function dasReal(ym, v) {
    var l = lerLista(), r = l.filter(function (x) { return x && x.id === "das"; })[0], m = r && r.valor && typeof r.valor === "object" ? r.valor : {};
    if (arguments.length < 2) return m[ym] > 0 ? m[ym] : 0;
    v = num(v); if (v > 0) m[ym] = r2(v); else delete m[ym];
    l = l.filter(function (x) { return x && x.id !== "das"; }); l.push({id: "das", valor: m});
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(CH, 1, l); } catch (e) { }
    try { localStorage.setItem("bw_" + CH + "_v1", JSON.stringify(l)); return true; } catch (e) { return false; }
  }

  window.BWFiscal = {dasReal: dasReal, CH: CH, CAMPOS: CAMPOS, GRUPOS: GRUPOS, PADRAO: PADRAO, SIMPLES: SIMPLES, limpar: limpar, comPadrao: comPadrao,
    anexoEfetivo: anexoEfetivo, faixa: faixa, aliquota: aliquota, aliquotaVenda: aliquotaVenda, das: das, prolabore: prolabore, cfg: cfg, salvar: salvar, mes: mes};
})();
