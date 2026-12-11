/* PRÓ-LABORE E LUCRO (10/12/2026) — SIMULAÇÃO + MINHA CONFIGURAÇÃO.
   Conta da conta: neg_prolabore (em CHAVES do bw-sync) = [{id:"cfg", valor:{...}}]. Nada sai do aparelho além da sincronia da conta.
   As contas ficam em calc(), PURA e testada à mão (docs/testes/teste_prolabore.py). Tabelas de imposto num lugar só (TAB), com o ano e a
   data da conferência: mudou a lei → trocar TAB e a data. É ESTIMATIVA: a tela sempre manda conferir com a contabilidade. */
(function () {
  "use strict";
  var TAB = {
    ano: 2026, conferido: "10/12/2026",
    sm: 1621, teto: 8475.55, inss: 0.11, patronal: 0.20,
    simplificado: 607.20, dependente: 189.59,
    faixas: [[2428.80, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]],
    redTotal: 5000, redFim: 7350, redMax: 312.89, redA: 978.62, redB: 0.133145,
    divLimite: 50000, divAliq: 0.10, fatorR: 0.28
  };
  var CH = "neg_prolabore";
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return window.__bwNum ? window.__bwNum(v) : (parseFloat(v) || 0); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  var brl = function (v) { return (v < 0 ? "−" : "") + "R$ " + Math.abs(v).toLocaleString("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2}); };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  function ler(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravar(k, v) {
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) { }
    try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function cfgSalva() { var c = ler(CH).filter(function (x) { return x && x.id === "cfg"; })[0]; return c ? c.valor : null; }

  /* ---------- as contas ---------- */
  function irrf(bruto, inss, dep) {
    var ded = Math.max(inss + (dep || 0) * TAB.dependente, TAB.simplificado), base = Math.max(0, bruto - ded), imp = 0;
    for (var i = 0; i < TAB.faixas.length; i++) { if (base <= TAB.faixas[i][0]) { imp = base * TAB.faixas[i][1] - TAB.faixas[i][2]; break; } }
    var red = bruto <= TAB.redTotal ? TAB.redMax : bruto <= TAB.redFim ? TAB.redA - TAB.redB * bruto : 0;
    return r2(Math.max(0, imp - Math.max(0, red)));
  }
  function valorDe(op, livre) { return op === "min" ? TAB.sm : op === "meio" ? TAB.sm * 2 : op === "teto" ? TAB.teto : Math.max(0, num(livre)); }
  /* E = {fs, fv, as, av, custos, dep, anexo4, fatorR}; devolve tudo o que a tela mostra para um valor de pró-labore */
  function calc(E, prol) {
    var fs = num(E.fs), fv = num(E.fv), fat = fs + fv, das = r2(fs * num(E.as) / 100 + fv * num(E.av) / 100);
    var inss = r2(Math.min(prol, TAB.teto) * TAB.inss), ir = irrf(prol, inss, num(E.dep)), liq = r2(prol - inss - ir);
    var patronal = E.anexo4 ? r2(prol * TAB.patronal) : 0;
    var lucro = r2(fat - das - num(E.custos) - prol - patronal), dist = Math.max(0, lucro);
    var irDiv = dist > TAB.divLimite ? r2(dist * TAB.divAliq) : 0;
    var bolso = r2(liq + dist - irDiv), pessoa = r2(inss + ir + irDiv + patronal);
    var frMin = r2(fs * TAB.fatorR), frOk = !E.fatorR || prol >= frMin - 0.005;
    return {prol: r2(prol), fat: fat, das: das, inss: inss, ir: ir, liq: liq, patronal: patronal, lucro: lucro, dist: dist, irDiv: irDiv, bolso: bolso,
      pessoa: pessoa, abaixoSM: prol < TAB.sm - 0.005, frMin: frMin, frOk: frOk, total: r2(das + pessoa), carga: fat ? (das + pessoa) / fat : 0};
  }
  window.BWProlabore = {calc: calc, irrf: irrf, TAB: TAB, valorDe: valorDe, salva: cfgSalva};

  /* ---------- o que cada escolha significa ---------- */
  var OPC = [
    {id: "min", t: "PAGAR MENOS IMPOSTO", s: "1 salário mínimo · o resto é lucro", c: "#22c55e",
      como: ["O pró-labore fica no menor valor aceito: 1 salário mínimo. O INSS (11%) é o menor possível e não há Imposto de Renda nessa faixa.",
        "Tudo o que sobrar na empresa depois do imposto e dos custos sai como distribuição de lucros, que é isenta quando está registrada na contabilidade.",
        "Ponto de atenção: a aposentadoria e os benefícios do INSS são calculados sobre o que você contribui. Com 1 salário mínimo, a aposentadoria fica no mínimo.",
        "Combina com quem prefere investir por conta própria o dinheiro que deixou de ir para o INSS."]},
    {id: "meio", t: "EQUILÍBRIO", s: "2 salários mínimos", c: "#38bdf8",
      como: ["Meio-termo: paga um pouco mais de INSS e melhora a média que conta para a aposentadoria e para os benefícios (auxílio-doença, salário-maternidade).",
        "Continua sem Imposto de Renda na fonte, porque fica abaixo de R$ 5.000 por mês.",
        "O restante do resultado segue saindo como lucro isento."]},
    {id: "teto", t: "APOSENTADORIA MAIOR", s: "no teto do INSS", c: "#a78bfa",
      como: ["Contribui sobre o teto do INSS: é o caminho para a maior aposentadoria pública possível.",
        "É a escolha mais cara em imposto: além do INSS cheio, o pró-labore passa da faixa isenta e paga Imposto de Renda na fonte.",
        "Contribuir acima do teto não aumenta o benefício. Vale comparar com investir a diferença por conta própria."]},
    {id: "livre", t: "VALOR LIVRE", s: "eu escolho o valor", c: "#FFB547",
      como: ["Você define o valor. O mínimo aceito é 1 salário mínimo e o INSS para de crescer no teto.",
        "Até R$ 5.000 por mês não há Imposto de Renda na fonte; de R$ 5.000,01 a R$ 7.350 há um desconto parcial; acima disso vale a tabela cheia.",
        "O ideal é escolher um valor e manter todo mês, sem retiradas avulsas."]}
  ];
  var LEIS = [
    ["Pró-labore é obrigatório", "Sócio que trabalha na empresa é contribuinte obrigatório do INSS e deve ter pró-labore (Lei 8.212/1991, art. 12; Solução de Consulta COSIT 120/2016)."],
    ["INSS de 11%", "A empresa desconta 11% do pró-labore, limitado ao teto do INSS (Lei 10.666/2003, art. 4º). No Simples, anexos I, II, III e V, não há os 20% patronais; no anexo IV há."],
    ["Imposto de Renda do pró-labore", "Tabela mensal de 2026 com isenção até R$ 5.000 e desconto parcial até R$ 7.350 (Lei 15.191/2025 e Lei 15.270/2025)."],
    ["Lucro distribuído", "No Simples, o lucro distribuído ao sócio é isento (LC 123/2006, art. 14), desde que apurado e registrado pela contabilidade."],
    ["Lucro acima de R$ 50 mil no mês", "Desde 2026, lucro pago pela mesma empresa ao mesmo sócio acima de R$ 50.000 no mês tem 10% retido sobre o valor todo (Lei 15.270/2025). A Receita aplica a regra também ao Simples; há discussão na Justiça."],
    ["Guia do Simples (DAS)", "O imposto da empresa é pago uma vez por mês na guia do Simples, sobre o faturamento. A alíquota muda conforme o faturamento dos últimos 12 meses: aqui ela é uma estimativa."]
  ];

  /* ---------- estado da simulação (só do aparelho até SALVAR) ---------- */
  var PADRAO = {fs: "", fv: "", as: "6", av: "4", custos: "", dep: "0", anexo4: false, fatorR: false, op: "min", livre: "", dia: "5"};
  var E, ABA = "sim";
  /* 11/12: a CONFIGURAÇÃO FISCAL (assets/fiscal.js, neg_fiscal) dá o ponto de partida: alíquota da guia, anexo, Fator R, pró-labore e dia */
  function padraoFiscal() {
    var P = {}; for (var k in PADRAO) P[k] = PADRAO[k];
    var F = window.BWFiscal, c = F && F.cfg && F.cfg(); if (!c) return P;
    c = F.comPadrao(c); var A = F.aliquota(c);
    if (A.anexo) { P.as = String(r2(A.ef * 100)).replace(".", ","); P.anexo4 = A.anexo === "IV"; }
    P.fatorR = !!c.fatorR;
    var v = num(c.prolabore);
    if (v > 0) { if (Math.abs(v - TAB.sm) < 0.01) P.op = "min"; else if (Math.abs(v - TAB.sm * 2) < 0.01) P.op = "meio"; else if (Math.abs(v - TAB.teto) < 0.01) P.op = "teto"; else { P.op = "livre"; P.livre = String(v).replace(".", ","); } }
    if (c.prolaboreDia) P.dia = String(c.prolaboreDia);
    return P;
  }
  function carregar() {
    var s = cfgSalva(), r = null, P = padraoFiscal(); try { r = JSON.parse(localStorage.getItem("ui_prolabore_rasc") || "null"); } catch (e) { }
    E = {}; for (var k in P) E[k] = (r && r[k] != null) ? r[k] : (s && s[k] != null) ? s[k] : P[k];
  }
  function rascunho() { try { localStorage.setItem("ui_prolabore_rasc", JSON.stringify(E)); } catch (e) { } }

  function campo(k, rot, dica, tipo) {
    return '<label class="pl-campo"><span>' + rot + '</span><input data-pl="' + k + '" inputmode="decimal" value="' + esc(E[k]) + '" placeholder="' + (tipo === "p" ? "0" : "0,00") + '">' + (dica ? '<small>' + dica + '</small>' : "") + '</label>';
  }
  function linha(a, b, cls) { return '<div class="pl-l' + (cls ? " " + cls : "") + '"><span>' + a + '</span><b>' + b + '</b></div>'; }
  function alertas(R) {
    var h = "";
    if (R.abaixoSM) h += '<p class="pl-al dn">Abaixo de 1 salário mínimo (' + brl(TAB.sm) + '): o pró-labore não pode ser menor que isso.</p>';
    if (R.lucro < 0) h += '<p class="pl-al dn">Com estes números a empresa fecha o mês no negativo: não há lucro para distribuir. Distribuir lucro que não existe é o que gera problema com o Fisco.</p>';
    if (!R.frOk) h += '<p class="pl-al mid">Fator R: para ficar na tabela mais barata, a folha (pró-labore + salários) precisa ser pelo menos 28% do faturamento de serviços — aqui, ' + brl(R.frMin) + ' por mês. Confirme com a contabilidade antes de baixar o pró-labore.</p>';
    if (R.irDiv > 0) h += '<p class="pl-al mid">Lucro acima de ' + brl(TAB.divLimite) + ' no mês: 10% retidos sobre o valor todo (' + brl(R.irDiv) + '). Dividir a retirada em meses diferentes pode evitar a retenção — fale com a contabilidade.</p>';
    return h;
  }
  function cartoes() {
    return OPC.map(function (o) {
      var R = calc(E, valorDe(o.id, E.livre));
      return '<button type="button" class="pl-op' + (E.op === o.id ? " sel" : "") + '" data-plop="' + o.id + '" style="--c:' + o.c + '"><small>' + o.t + '</small><b>' + brl(R.prol) + '</b><span>' + o.s + '</span>' +
        '<em>INSS + IR: <u>' + brl(R.inss + R.ir) + '</u></em><em>No seu bolso: <u>' + brl(R.bolso) + '</u></em></button>';
    }).join("");
  }
  function resultado() {
    var o = OPC.filter(function (x) { return x.id === E.op; })[0] || OPC[0], R = calc(E, valorDe(o.id, E.livre));
    return '<section class="pl-cx pl-res" style="--c:' + o.c + '"><h3>' + o.t + ' · COMO FICA O MÊS</h3>' + alertas(R) +
      '<div class="pl-duas"><div><h4>VOCÊ (PESSOA FÍSICA)</h4>' +
        linha("Pró-labore bruto", brl(R.prol)) + linha("INSS (11%)", "− " + brl(R.inss)) + linha("Imposto de Renda na fonte", R.ir ? "− " + brl(R.ir) : "isento") +
        linha("Pró-labore líquido", brl(R.liq), "tot") + linha("Lucro distribuído (isento)", brl(R.dist)) + (R.irDiv ? linha("IR retido do lucro (10%)", "− " + brl(R.irDiv)) : "") +
        linha("TOTAL NO SEU BOLSO", brl(R.bolso), "tot forte") + '</div>' +
      '<div><h4>A EMPRESA (PESSOA JURÍDICA)</h4>' +
        linha("Faturamento do mês", brl(R.fat)) + linha("Guia do Simples (estimativa)", "− " + brl(R.das)) + linha("Custos fixos e variáveis", "− " + brl(num(E.custos))) +
        linha("Pró-labore", "− " + brl(R.prol)) + (R.patronal ? linha("INSS patronal (20%, anexo IV)", "− " + brl(R.patronal)) : "") +
        linha("LUCRO DO MÊS", brl(R.lucro), "tot forte") + linha("Impostos somados (empresa + você)", brl(R.total) + " · " + (R.carga * 100).toFixed(1).replace(".", ",") + "% do faturamento") + '</div></div>' +
      '<p class="pl-form">Faturamento − guia do Simples − custos fixos e variáveis − pró-labore = <b>lucro</b></p>' +
      '<h4>COMO ESTA ESCOLHA SE COMPORTA</h4><ul class="pl-ul">' + o.como.map(function (t) { return "<li>" + t + "</li>"; }).join("") + '</ul>' +
      '<div class="pl-acoes"><button type="button" class="bw-btn pri" id="plSalvar" data-bw-salvar>✓ USAR COMO MINHA CONFIGURAÇÃO</button></div></section>';
  }
  function comparativo() {
    var L = OPC.map(function (o) { return [o, calc(E, valorDe(o.id, E.livre))]; });
    return '<section class="pl-cx"><h3 data-seta="pl_comp">COMPARAR AS QUATRO ESCOLHAS</h3><div class="pl-tab"><table><thead><tr><th>ESCOLHA</th><th>PRÓ-LABORE</th><th>INSS</th><th>IR</th><th>LUCRO</th><th>NO BOLSO</th><th>INSS + IR NO ANO</th></tr></thead><tbody>' +
      L.map(function (x) { var o = x[0], R = x[1]; return '<tr' + (E.op === o.id ? ' class="sel"' : "") + '><td><b style="color:' + o.c + '">' + o.t + '</b></td><td>' + brl(R.prol) + '</td><td>' + brl(R.inss) + '</td><td>' + (R.ir ? brl(R.ir) : "isento") + '</td><td>' + brl(R.lucro) + '</td><td>' + brl(R.bolso) + '</td><td>' + brl((R.inss + R.ir) * 12) + '</td></tr>'; }).join("") +
      '</tbody></table></div></section>';
  }
  function leis() {
    return '<section class="pl-cx"><h3 data-seta="pl_leis" data-seta-padrao="fechada">BASE LEGAL E REGRAS (' + TAB.ano + ')</h3><div><ul class="pl-ul">' + LEIS.map(function (l) { return "<li><b>" + l[0] + ".</b> " + l[1] + "</li>"; }).join("") +
      '</ul><p class="pl-nota">Valores de ' + TAB.ano + ': salário mínimo ' + brl(TAB.sm) + ', teto do INSS ' + brl(TAB.teto) + '. Conferidos em ' + TAB.conferido + '. Isto é uma estimativa para você decidir e conversar com a sua contabilidade — o valor exato de cada guia é calculado por ela todo mês.</p></div></section>';
  }
  function simulacao() {
    var fis = window.BWFiscal && BWFiscal.cfg && BWFiscal.cfg();
    return '<section class="pl-cx"><h3>1 · OS NÚMEROS DA EMPRESA (POR MÊS)</h3>' + (fis ? '<p class="pl-nota" style="margin:0 0 12px">Alíquota, anexo e Fator R começam pela sua <a href="fiscal.html" style="color:var(--m-dest,#FFB547);font-weight:800">CONFIGURAÇÃO FISCAL ›</a></p>' : "") + '<div class="pl-grade">' +
        campo("fs", "Faturamento de SERVIÇOS (R$)") + campo("fv", "Faturamento de VENDAS (R$)") + campo("as", "Simples sobre serviços (%)", "estimativa combinada com a contabilidade", "p") + campo("av", "Simples sobre vendas (%)", "", "p") +
        campo("custos", "Custos fixos e variáveis (R$)", "equipe, deslocamento, aluguel, contador…") + campo("dep", "Dependentes no IR", "", "p") + '</div>' +
      '<div class="pl-acoes"><button type="button" class="bw-btn" id="plPuxar">⇩ PUXAR DOS MEUS LANÇAMENTOS (MÉDIA DE 3 MESES)</button></div>' +
      '<label class="pl-ck"><input type="checkbox" data-plck="fatorR"' + (E.fatorR ? " checked" : "") + '> Minha atividade depende do Fator R (a contabilidade disse que o pró-labore muda a guia do Simples)</label>' +
      '<label class="pl-ck"><input type="checkbox" data-plck="anexo4"' + (E.anexo4 ? " checked" : "") + '> Minha empresa é do anexo IV do Simples (paga 20% de INSS patronal sobre o pró-labore)</label></section>' +
      '<section class="pl-cx"><h3>2 · QUAL É O SEU OBJETIVO?</h3><div class="pl-ops" id="plOps">' + cartoes() + '</div>' +
      '<div id="plLivreBox"' + (E.op === "livre" ? "" : " hidden") + '><div class="pl-grade">' + campo("livre", "Valor do pró-labore (R$)") + '</div></div></section>' +
      '<div id="plRes">' + resultado() + '</div><div id="plComp">' + comparativo() + '</div>' + leis();
  }
  function textoResumo(c, R) {
    var o = OPC.filter(function (x) { return x.id === c.op; })[0] || OPC[0];
    return "PRÓ-LABORE E LUCRO — minha configuração (estimativa " + TAB.ano + ")\n" +
      "Escolha: " + o.t + "\nPró-labore fixo: " + brl(R.prol) + " (todo dia " + (c.dia || "5") + ")\nINSS 11%: " + brl(R.inss) + "\nIR na fonte: " + (R.ir ? brl(R.ir) : "isento") + "\nPró-labore líquido: " + brl(R.liq) +
      "\n\nFaturamento do mês: " + brl(R.fat) + "\nGuia do Simples (estimativa " + c.as + "% serviços / " + c.av + "% vendas): " + brl(R.das) + "\nCustos fixos e variáveis: " + brl(num(c.custos)) +
      "\nLucro estimado para distribuir: " + brl(R.dist) + "\n\nFórmula: faturamento − guia do Simples − custos − pró-labore = lucro.\nPode conferir se está correto?";
  }
  function configuracao() {
    var c = cfgSalva();
    if (!c) return '<section class="pl-cx"><h3>MINHA CONFIGURAÇÃO</h3><p class="pl-nota">Você ainda não escolheu. Faça a simulação, toque na escolha que combina com você e em <b>✓ USAR COMO MINHA CONFIGURAÇÃO</b>.</p><div class="pl-acoes"><button type="button" class="bw-btn pri" data-plaba="sim">IR PARA A SIMULAÇÃO</button></div></section>';
    var o = OPC.filter(function (x) { return x.id === c.op; })[0] || OPC[0], R = calc(c, valorDe(c.op, c.livre));
    return '<section class="pl-cx pl-res" style="--c:' + o.c + '"><h3>MINHA CONFIGURAÇÃO · ' + o.t + '</h3>' + alertas(R) +
      '<div class="pl-hero"><div><small>PRÓ-LABORE FIXO</small><b>' + brl(R.prol) + '</b><span>todo dia <input class="pl-dia" data-pldia inputmode="numeric" value="' + esc(c.dia || "5") + '" aria-label="Dia do pagamento"> · líquido ' + brl(R.liq) + '</span></div>' +
        '<div><small>LUCRO ESTIMADO DO MÊS</small><b>' + brl(R.dist) + '</b><span>isento, registrado na contabilidade</span></div>' +
        '<div><small>INSS + IR DO MÊS</small><b>' + brl(R.inss + R.ir) + '</b><span>' + brl((R.inss + R.ir) * 12) + ' no ano</span></div></div>' +
      '<h4>TODO MÊS, NESTA ORDEM</h4><ol class="pl-ul">' +
        '<li>Transfira o <b>pró-labore</b> (' + brl(R.liq) + ' líquido) da conta da empresa para a sua conta pessoal, identificando como pró-labore. Sempre o mesmo valor.</li>' +
        '<li>Pague a <b>guia do INSS/pró-labore</b> e a <b>guia do Simples</b> que a contabilidade enviar.</li>' +
        '<li>O que sobrar de lucro pode ser transferido como <b>distribuição de lucros</b>, com data e valor. Informe à contabilidade quanto retirou.</li>' +
        '<li>Contas pessoais saem da sua conta de pessoa física — nunca da conta do CNPJ.</li>' +
        '<li>Na declaração de Imposto de Renda entram o pró-labore e os lucros registrados: é ela que comprova a sua renda para banco e crédito.</li></ol>' +
      '<p class="pl-form">Faturamento − guia do Simples − custos fixos e variáveis − pró-labore = <b>lucro</b></p>' +
      '<div class="pl-acoes"><button type="button" class="bw-btn" data-plaba="sim">✎ ALTERAR NA SIMULAÇÃO</button><button type="button" class="bw-btn" id="plCopiar">⧉ COPIAR RESUMO PARA A CONTABILIDADE</button>' +
        '<a class="bw-btn" href="lancamentos.html?a=pj">＋ LANÇAR NOS LANÇAMENTOS PJ</a><a class="bw-btn" href="indicadores.html">◔ INDICADORES</a></div>' +
      '<p class="pl-nota">Estimativa com os valores de ' + TAB.ano + ' (conferidos em ' + TAB.conferido + '). Mudou o faturamento ou os custos? Atualize na simulação e salve de novo.</p></section>' + leis();
  }
  function desenhar() {
    var box = $("plCorpo"); if (!box) return;
    $("plAbas").innerHTML = [["sim", "SIMULAÇÃO"], ["cfg", "MINHA CONFIGURAÇÃO"]].map(function (a) { return '<button type="button" class="bw-btn' + (ABA === a[0] ? " on" : "") + '" data-plaba="' + a[0] + '">' + a[1] + '</button>'; }).join("");
    box.innerHTML = ABA === "sim" ? simulacao() : configuracao();
    try { if (window.BWDobras && BWDobras.aplicar) BWDobras.aplicar(box); } catch (e) { }
  }
  function refazer() {   /* sem redesenhar os campos (o teclado não fecha) */
    if ($("plOps")) $("plOps").innerHTML = cartoes();
    if ($("plRes")) $("plRes").innerHTML = resultado();
    if ($("plComp")) { $("plComp").innerHTML = comparativo(); try { if (window.BWDobras && BWDobras.aplicar) BWDobras.aplicar($("plComp")); } catch (e) { } }
    if ($("plLivreBox")) $("plLivreBox").hidden = E.op !== "livre";
  }
  function aviso(t, erro) { try { if (window.BWAviso) { if (erro) BWAviso.erro(t); else BWAviso(t); } } catch (e) { } }
  function puxar() {
    if (!window.BWIndicadores) return aviso("Não consegui ler os lançamentos", 1);
    var D = {}; ["neg_eventos", "neg_equipe_pagamentos", "neg_fluxo", "neg_fixos", "neg_propostas"].forEach(function (k) { D[k] = ler(k); });
    if (!D.neg_eventos.length && !D.neg_fluxo.length) return aviso("Ainda não há lançamentos da empresa", 1);
    var R = BWIndicadores.calcular(D, "3m"), m = (R.per && R.per.meses) || 3;
    E.fs = String(Math.round((R.fatServ != null ? R.fatServ : R.fat || 0) / m)); E.fv = String(Math.round((R.fatProd || 0) / m));   /* 10/12: já vem separado pelo selo SERVIÇO × PRODUTO dos lançamentos */ E.custos = String(Math.round((R.cv || 0) / m + (R.cfMes || 0)));
    rascunho(); desenhar(); aviso(num(E.fv) > 0 ? "Média de 3 meses: serviços e produtos separados" : "Média dos últimos 3 meses carregada");
  }
  function salvar() {
    var R = calc(E, valorDe(E.op, E.livre));
    if (R.abaixoSM) return aviso("O pró-labore não pode ser menor que 1 salário mínimo", 1);
    var v = {}; for (var k in PADRAO) v[k] = E[k]; v.atualizado = new Date().toISOString();
    var l = ler(CH).filter(function (x) { return x && x.id !== "cfg"; }); l.push({id: "cfg", valor: v});
    if (!gravar(CH, l)) return aviso("Não deu para salvar neste aparelho", 1);
    try { localStorage.removeItem("ui_prolabore_rasc"); } catch (e) { }
    ABA = "cfg"; desenhar(); window.scrollTo(0, 0); aviso("✓ Configuração salva");
    try { window.dispatchEvent(new Event("bw-dados")); } catch (e) { }
  }

  /* ---------- resumo dentro dos INDICADORES ---------- */
  function resumoIndicadores() {
    var box = $("inProl"); if (!box) return;
    var c = cfgSalva();
    if (!c) { box.innerHTML = '<section class="in-cx"><h3>PRÓ-LABORE E LUCRO</h3><p class="in-ex" style="margin:0 0 10px">Defina quanto você tira como pró-labore e quanto sai como lucro, com o imposto de cada escolha.</p><a class="bw-btn pri" href="prolabore.html">◔ SIMULAR O MEU PRÓ-LABORE</a></section>'; return; }
    var o = OPC.filter(function (x) { return x.id === c.op; })[0] || OPC[0], R = calc(c, valorDe(c.op, c.livre));
    var k = function (cor, rot, v, sub) { return '<div class="in-kpi" style="--c:' + cor + '"><small><i></i>' + rot + '</small><b>' + v + '</b><span>' + sub + '</span></div>'; };
    box.innerHTML = '<section class="in-cx"><h3>PRÓ-LABORE E LUCRO · ' + o.t + '</h3><div class="in-kpis in-k4">' +
      k(o.c, "PRÓ-LABORE FIXO", brl(R.prol), "líquido " + brl(R.liq)) + k("#f97316", "INSS + IR DO MÊS", brl(R.inss + R.ir), brl((R.inss + R.ir) * 12) + " no ano") +
      k("#22c55e", "LUCRO ESTIMADO", brl(R.dist), "isento, se registrado") + k("#38bdf8", "NO SEU BOLSO", brl(R.bolso), "pró-labore líquido + lucro") +
      '</div><p class="in-ex">Estimativa da sua configuração. <a href="prolabore.html" style="color:var(--m-dest,#FFB547);font-weight:800">ABRIR PRÓ-LABORE E LUCRO ›</a></p></section>';
  }

  document.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest) return;
    var a = t.closest("[data-plaba]"); if (a) { ABA = a.getAttribute("data-plaba"); desenhar(); window.scrollTo(0, 0); return; }
    var o = t.closest("[data-plop]"); if (o) { E.op = o.getAttribute("data-plop"); rascunho(); refazer(); if (E.op === "livre") { var i = document.querySelector('[data-pl="livre"]'); if (i) i.focus(); } return; }
    if (t.closest("#plSalvar")) return salvar();
    if (t.closest("#plPuxar")) return puxar();
    if (t.closest("#plCopiar")) { var c = cfgSalva(); if (!c) return; var txt = textoResumo(c, calc(c, valorDe(c.op, c.livre)));
      try { navigator.clipboard.writeText(txt).then(function () { aviso("✓ Resumo copiado"); }, function () { aviso("Não deu para copiar", 1); }); } catch (x) { aviso("Não deu para copiar", 1); } }
  });
  document.addEventListener("input", function (e) {
    var t = e.target; if (!t.getAttribute) return;
    var k = t.getAttribute("data-pl"); if (k) { E[k] = t.value; rascunho(); refazer(); return; }
    if (t.hasAttribute("data-pldia")) { var c = cfgSalva(); if (!c) return; c.dia = String(Math.max(1, Math.min(31, parseInt(t.value, 10) || 5)));
      var l = ler(CH).filter(function (x) { return x && x.id !== "cfg"; }); l.push({id: "cfg", valor: c}); gravar(CH, l); }
  });
  document.addEventListener("change", function (e) {
    var k = e.target.getAttribute && e.target.getAttribute("data-plck"); if (!k) return; E[k] = !!e.target.checked; rascunho(); refazer();
  });
  function iniciar() {
    carregar();
    if ($("plCorpo")) { ABA = /[?&]aba=cfg/.test(location.search) || (cfgSalva() && !/[?&]aba=sim/.test(location.search)) ? "cfg" : "sim"; desenhar(); }
    resumoIndicadores();
  }
  window.addEventListener("bw-dados", function () { resumoIndicadores(); if ($("plCorpo") && ABA === "cfg") desenhar(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
