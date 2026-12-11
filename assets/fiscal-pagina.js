/* CONFIGURAÇÃO FISCAL — a tela do dono (fiscal.html). 11/12/2026.
   Aba MINHA CONFIGURAÇÃO: o cadastro (BWFiscal.CAMPOS) + o que ele dá (anexo, faixa, alíquota, ISS, pró-labore) + COMPETÊNCIA × CAIXA do mês.
   Aba LINK DO CONTADOR: gera o link (só depois de o servidor gravar — regra 26), lista os links (revogar) e as respostas PENDENTES:
   nada do contador vale sem ✓ APROVAR E APLICAR do dono (mostra campo a campo o que muda). Grava só neg_fiscal, com antesDeSalvar. */
(function () {
  "use strict";
  var F = window.BWFiscal; if (!F) return;
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return window.__bwNum ? window.__bwNum(v) : (parseFloat(v) || 0); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  var brl = function (v) { return (v < 0 ? "−" : "") + "R$ " + Math.abs(v).toLocaleString("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2}); };
  var pct = function (f) { return (Math.round(f * 10000) / 100).toLocaleString("pt-BR", {maximumFractionDigits: 2}) + "%"; };
  function aviso(t, erro) { try { if (window.BWAviso) { if (erro) BWAviso.erro(t); else BWAviso(t); } } catch (e) { } }
  function ler(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravar(k, l) { try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, l); } catch (e) { } try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(l)); return true; } catch (e) { return false; } }
  /* 11/12: tocar em 🧾 COM NOTA / SEM NOTA marca o evento (neg_eventos) ou o recebimento (neg_fluxo) — sem marca = com nota, como sempre */
  function trocarNota(alvo) {
    var p = String(alvo).split(":"), k = p[0] === "ev" ? "neg_eventos" : "neg_fluxo", id = p.slice(1).join(":"), l = ler(k), o = l.filter(function (x) { return x && String(x.id) === id; })[0];
    if (!o) return aviso("Não achei este lançamento", 1);
    if (o.semNota) delete o.semNota; else o.semNota = true;
    if (!gravar(k, l)) return aviso("Não deu para salvar neste aparelho", 1);
    var y = window.scrollY; desenhar(); window.scrollTo(0, y); aviso(o.semNota ? "Marcado SEM NOTA: fora da guia" : "Marcado COM NOTA: entra na guia");
  }
  function hoje() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }   /* data LOCAL (regra 29) */

  var ABA = /[?&]aba=link/.test(location.search) ? "link" : "cfg", E = null, MES = hoje().slice(0, 7);
  function carregar() { E = F.comPadrao(F.cfg() || {}); }

  /* ---------- campos ---------- */
  function visivel(c) {
    if (!c.so) return true;
    if (c.so === "simples") return E.regime === "simples";
    if (c.so === "fixa") return E.regime === "simples" && E.aliqModo === "fixa";
    if (c.so === "auto") return E.regime === "simples";
    if (c.so === "fatorR") return E.regime === "simples" && !!E.fatorR;
    if (c.so === "iss") return E.regime === "simples" && !!E.issRetidoDeduz;
    return true;
  }
  function campoHtml(c) {
    var v = E[c.k] == null ? "" : E[c.k], at = ' data-fs="' + c.k + '"';
    if (c.t === "ck") return '<label class="fs-ck"><input type="checkbox"' + at + (v ? " checked" : "") + '> ' + esc(c.r) + '</label>';
    var inp = c.t === "sel" ? '<select' + at + '>' + c.o.map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === o[0] ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select>'
      : c.t === "area" ? '<textarea' + at + ' rows="3" maxlength="' + (c.max || 2000) + '" placeholder="' + esc(c.ph || "") + '">' + esc(v) + '</textarea>'
      : '<input' + at + (c.t === "num" ? ' inputmode="decimal"' : "") + ' maxlength="' + (c.max || 40) + '" value="' + esc(v) + '" placeholder="' + esc(c.ph || "") + '">';
    return '<label class="fs-campo' + (c.t === "area" ? " larga" : "") + '"><span>' + esc(c.r) + '</span>' + inp + '</label>';
  }
  function grupos() {
    return F.GRUPOS.map(function (g) {
      var cs = F.CAMPOS.filter(function (c) { return c.g === g[0] && visivel(c); });
      var cks = cs.filter(function (c) { return c.t === "ck"; }), out = cs.filter(function (c) { return c.t !== "ck"; });
      var extra = g[0] === "prolabore" ? '<div class="fs-acoes"><button type="button" class="bw-btn" id="fsSM">1 SALÁRIO MÍNIMO (' + brl(salMin()) + ')</button></div>' : "";
      return '<section class="fs-cx"><h3 data-seta="fs_' + g[0] + '">' + g[1] + '</h3><div><div class="fs-grade">' + out.map(campoHtml).join("") + '</div>' + cks.map(campoHtml).join("") + extra + '</div></section>';
    }).join("");
  }
  function salMin() { return (window.BWProlabore && BWProlabore.TAB && BWProlabore.TAB.sm) || 1621; }

  /* ---------- o que a configuração dá ---------- */
  function resumo() {
    var A = F.aliquota(E), P = F.prolabore(E), ex = F.das(E, 2500, 2500), h = "";
    if (E.regime !== "simples") return '<section class="fs-cx fs-res"><h3>COMO O APP VAI CALCULAR</h3><p class="fs-nota">Os cálculos automáticos de imposto do app são para o <b>Simples Nacional</b>. No ' + esc((F.CAMPOS[3].o.filter(function (o) { return o[0] === E.regime; })[0] || ["", ""])[1]) + ', a guia vem da contabilidade: lance o valor pago nos LANÇAMENTOS PJ.</p></section>';
    if (E.fatorR && num(E.rbt12) > 0) h += '<p class="fs-al ' + (A.anexo === "III" ? "ok" : "mid") + '">Fator R: folha ÷ faturamento = ' + pct(num(E.folha12) / num(E.rbt12)) + ' → ' + (A.anexo === "III" ? "fica no anexo III (28% ou mais)." : "cai no anexo V (abaixo de 28%). Subir o pró-labore pode trazer de volta ao III — confira com a contabilidade.") + '</p>';
    if (E.fatorR && !(num(E.rbt12) > 0)) h += '<p class="fs-al mid">Fator R ligado: informe a receita e a folha dos últimos 12 meses para o app saber se é anexo III ou V.</p>';
    if (num(E.prolabore) > 0 && num(E.prolabore) < salMin() - 0.005) h += '<p class="fs-al dn">O pró-labore não pode ser menor que 1 salário mínimo (' + brl(salMin()) + ').</p>';
    return '<section class="fs-cx fs-res"><h3>COMO O APP VAI CALCULAR</h3>' + h + '<div class="fs-hero">' +
      '<div><small>ANEXO E FAIXA</small><b>' + esc(A.anexo) + ' · ' + A.faixa + 'ª</b><span>' + (E.fatorR ? "com Fator R" : "direto, sem Fator R") + '</span></div>' +
      '<div><small>ALÍQUOTA DA GUIA</small><b>' + pct(A.ef) + '</b><span>' + esc(A.fonte) + '</span></div>' +
      '<div><small>PRÓ-LABORE</small><b>' + brl(P.bruto) + '</b><span>INSS ' + P.pct.toLocaleString("pt-BR") + '% = ' + brl(P.inss) + ' · líquido ' + brl(P.liquido) + ' · dia ' + esc(P.dia) + '</span></div></div>' +
      '<ul class="fs-ul">' +
        '<li><b>Receita:</b> ' + (E.apuracao === "caixa" ? "entra no mês em que o dinheiro cai (regime de caixa)." : "entra no mês em que a nota foi emitida, mesmo que o dinheiro caia depois (regime de competência). O que ainda não caiu aparece em A RECEBER.") + '</li>' +
        '<li><b>ISS retido pelo cliente:</b> ' + (E.issRetidoDeduz ? "sai da guia. O ISS é " + pct(A.iss) + " da guia nesta faixa. Ex.: nota de R$ 2.500 com ISS retido → a guia cai " + brl(ex.deducaoIss) + "." : "não é descontado da guia.") + '</li>' +
        '<li><b>Lucro:</b> ' + (E.restoDistribuicao ? "o resultado que sobra depois do pró-labore é distribuição de lucros (isenta, registrada pela contabilidade)." : "não marcado como distribuição de lucros.") + '</li>' +
        (E.escritorio ? '<li><b>Contabilidade:</b> ' + esc(E.escritorio) + (E.responsavel ? " (" + esc(E.responsavel) + ")" : "") + (num(E.honorarios) ? " · honorários de " + brl(num(E.honorarios)) + (E.honorariosDia ? " todo dia " + esc(E.honorariosDia) : "") : "") + '.</li>' : "") +
      '</ul><p class="fs-nota">Tabelas do Simples (LC 123/2006, anexos atualizados pela LC 155/2016) conferidas em ' + F.SIMPLES.conferido + '. É uma estimativa: o valor exato de cada guia é o da contabilidade.</p>' +
      '<div class="fs-acoes"><button type="button" class="bw-btn pri" id="fsSalvar" data-bw-salvar>✓ SALVAR CONFIGURAÇÃO</button><a class="bw-btn" href="prolabore.html">◔ PRÓ-LABORE E LUCRO</a><button type="button" class="bw-btn" data-fsaba="link">✉ LINK DO CONTADOR</button></div></section>';
  }

  /* ---------- competência × caixa ---------- */
  function meses() { var l = [], d = new Date(); d.setDate(1); for (var i = 0; i < 12; i++) { l.push(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0")); d.setMonth(d.getMonth() - 1); } return l; }
  function nomeMes(ym) { var n = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"]; return n[+ym.slice(5) - 1] + " " + ym.slice(0, 4); }
  /* 11/12: CONFERIR COM A GUIA REAL — o dono digita o DAS que a contabilidade mandou; o app mostra a diferença e o que conferir */
  function conferirGuia(est) {
    var real = F.dasReal(MES), h = '<div class="fs-guia"><label class="fs-campo"><span>Valor da guia (DAS) que a contabilidade mandou para este mês</span><input id="fsDasReal" inputmode="decimal" maxlength="14" placeholder="0,00" value="' + (real ? esc(real.toLocaleString("pt-BR", {minimumFractionDigits: 2})) : "") + '"></label><button type="button" class="bw-btn" id="fsDasOk">CONFERIR</button></div>';
    if (!real) return h;
    var dif = Math.round((est - real) * 100) / 100;
    return h + (Math.abs(dif) < 1 ? '<p class="fs-form fs-bate">✓ A estimativa bate com a guia real (' + brl(real) + ').</p>'
      : '<p class="fs-form fs-difere">A estimativa (' + brl(est) + ') ficou ' + brl(Math.abs(dif)) + (dif > 0 ? " ACIMA" : " ABAIXO") + ' da guia real (' + brl(real) + ').</p><p class="fs-nota">' + (dif > 0
        ? "O mais comum: recebimento que não teve nota fiscal — marque SEM NOTA na lista abaixo. Confira também a DATA DA NOTA dos eventos (nota de outro mês) e se a venda de produto (📦) está marcada."
        : "O mais comum: nota emitida neste mês que não está aqui — preencha a DATA DA NOTA no evento ou lance o recebimento. Confira também a alíquota (receita dos últimos 12 meses).") + '</p>');
  }
  function competencia() {
    var M = F.mes(ler("neg_eventos"), ler("neg_fluxo"), ler("neg_equipe_pagamentos"), MES, hoje());
    var cx = E.apuracao === "caixa", base = cx ? M.caixa : M.faturado, D = F.das(E, base, M.issRetido, cx ? M.caixaProduto : M.produto);
    return '<section class="fs-cx"><h3 data-seta="fs_comp">COMPETÊNCIA × CAIXA</h3><div>' +
      '<div class="fs-acoes" style="margin:0 0 12px"><select id="fsMes" aria-label="Mês">' + meses().map(function (m) { return '<option value="' + m + '"' + (m === MES ? " selected" : "") + '>' + nomeMes(m) + '</option>'; }).join("") + '</select></div>' +
      '<div class="fs-hero">' +
        '<div style="--c:#4C8DFF"><small>NOTAS DO MÊS (COMPETÊNCIA)</small><b>' + brl(M.faturado) + '</b><span>' + M.notas.length + ' nota(s) / evento(s) do mês</span></div>' +
        '<div style="--c:#22c55e"><small>ENTROU NO CAIXA NO MÊS</small><b>' + brl(M.caixa) + '</b><span>entradas da conta PJ no mês</span></div>' +
        '<div style="--c:#f97316"><small>A RECEBER DAS NOTAS DO MÊS</small><b>' + brl(M.aReceber) + '</b><span>em aberto de todos os meses: ' + brl(M.abertoTotal) + '</span></div></div>' +
      (E.regime === "simples" ? '<p class="fs-form">Guia do Simples estimada do mês (' + (E.apuracao === "caixa" ? "pelo caixa" : "pelas notas emitidas") + '): <b>' + brl(D.guia) + '</b>' + (D.deducaoIss ? ' · já sem ' + brl(D.deducaoIss) + ' de ISS retido' : "") + '</p>' + (D.produto > 0 ? '<p class="fs-nota">Serviço ' + brl(D.servico) + ' × ' + pct(D.aliq.ef) + ' = ' + brl(D.guiaServico) + ' · venda de produto ' + brl(D.produto) + ' × ' + pct(D.aliqVenda.ef) + ' (anexo ' + esc(D.aliqVenda.anexo) + ') = ' + brl(D.guiaProduto) + '</p>' : "") : "") +
      (M.semNota > 0 ? '<p class="fs-nota">🧾 Sem nota fiscal neste mês: <b>' + brl(M.semNota) + '</b> — fica fora da guia estimada (a contabilidade só declara o que tem nota). Continua no caixa e nos indicadores.</p>' : "") +
      (E.regime === "simples" ? conferirGuia(D.guia) : "") +
      (M.notas.length ? '<div class="fs-tab"><table><thead><tr><th>DATA</th><th>EVENTO / RECEBIMENTO</th><th>NOTA FISCAL</th><th>VALOR</th><th>RECEBIDO</th><th>FALTA</th></tr></thead><tbody>' +
        M.notas.map(function (n) { return '<tr' + (n.semNota ? ' class="fs-semnota"' : "") + '><td>' + esc(n.data.split("-").reverse().join("/")) + '</td><td>' + esc(n.nome) + (n.cliente ? ' <small>· ' + esc(n.cliente) + '</small>' : "") + (n.produto > 0 ? ' <small>· 📦 produto ' + brl(n.produto) + '</small>' : "") + '</td><td><button type="button" class="bw-btn fs-nf' + (n.semNota ? " sem" : "") + '" data-fsnota="' + esc(n.fonte + ":" + n.id) + '" title="Tocar troca entre com nota e sem nota" aria-label="' + (n.semNota ? "Sem nota fiscal" : "Com nota fiscal") + ' — tocar para trocar">' + (n.semNota ? "SEM NOTA ⇄" : "🧾 COM NOTA ⇄") + '</button></td><td>' + brl(n.valor) + '</td><td>' + brl(n.recebido) + '</td><td' + (n.falta > 0 ? ' class="fs-falta"' : "") + '>' + (n.falta > 0 ? brl(n.falta) : "✓") + '</td></tr>'; }).join("") + '</tbody></table></div>'
        : '<p class="fs-nota">Nenhum evento com valor neste mês.</p>') +
      '<p class="fs-nota">Mês da nota = a DATA DA NOTA FISCAL preenchida no evento (✎ Editar em Eventos); sem ela, a data do evento. Recebimento lançado sem evento (mensalidade, fixo) entra na data do lançamento. Venda de produto (📦) vai pela tabela do anexo da venda. Recebimento sem nota fiscal: toque em 🧾 COM NOTA para marcar SEM NOTA (sai da guia). O caixa usa as entradas da conta PJ (as mesmas do Painel PJ).</p></div></section>';
  }

  /* ---------- link do contador ---------- */
  var LINKS = [], RESP = [], ERRO = "", NOVO = "";
  function cli() { try { return window.BWSync && BWSync.cliente ? BWSync.cliente() : null; } catch (e) { return null; } }
  async function uid() { var c = cli(); if (!c) return ""; try { var r = await c.auth.getUser(); return (r.data && r.data.user && r.data.user.id) || ""; } catch (e) { return ""; } }
  function token() { var a = new Uint8Array(24), s = "abcdefghijklmnopqrstuvwxyz0123456789", t = ""; crypto.getRandomValues(a); for (var i = 0; i < a.length; i++) t += s[a[i] % 36]; return t + Date.now().toString(36); }
  function linkDe(t) { return new URL("contador.html?t=" + encodeURIComponent(t), location.href).href; }
  function erroDe(e) { var m = String((e && (e.message || e.details)) || e || ""); return /LIMITE_LINKS/.test(m) ? "Limite de 10 links: apague um antigo" : /SEM_LOGIN|JWT|auth/i.test(m) ? "Entre na sua conta para usar o link" : /relation|does not exist|function/i.test(m) ? "O link do contador ainda não foi ativado no servidor" : "Não deu: " + m.slice(0, 60); }
  async function carregarLink() {
    var c = cli(); ERRO = "";
    if (!c || !(await uid())) { ERRO = "Entre na sua conta para gerar o link do contador."; return; }
    var a = await c.from("bw_fiscal_links").select("*").order("criado", {ascending: false});
    if (a.error) { ERRO = erroDe(a.error); return; }
    var b = await c.from("bw_fiscal_respostas").select("*").order("criado", {ascending: false});
    if (b.error) { ERRO = erroDe(b.error); return; }
    LINKS = a.data || []; RESP = b.data || [];
  }
  /* o que vai no link: SÓ os campos fiscais da configuração (nada de clientes, eventos ou valores lançados) */
  function fotoParaLink() { var c = F.limpar(F.comPadrao(F.cfg() || E)); return c; }
  async function gerar() {
    var c = cli(); if (!c || !(await uid())) return aviso("Entre na sua conta para gerar o link", 1);
    var t = token(), cfg = fotoParaLink();
    var r = await c.from("bw_fiscal_links").insert({token: t, empresa: String(cfg.razao || "Minha empresa").slice(0, 160), atual: cfg});
    if (r.error) return aviso(erroDe(r.error), 1);
    NOVO = linkDe(t); await carregarLink(); desenhar(); aviso("Link criado: envie para a contabilidade");
  }
  async function revogar(t) {
    if (!confirm("Desligar este link? Quem tiver o endereço não consegue mais enviar.")) return;
    var r = await cli().from("bw_fiscal_links").update({revogado: true}).eq("token", t);
    if (r.error) return aviso(erroDe(r.error), 1);
    await carregarLink(); desenhar(); aviso("Link desligado");
  }
  async function apagarLink(t) {
    if (!confirm("Apagar este link e as respostas dele?")) return;
    var r = await cli().from("bw_fiscal_links").delete().eq("token", t);
    if (r.error) return aviso(erroDe(r.error), 1);
    await carregarLink(); desenhar(); aviso("Link apagado");
  }
  function mostra(c, v) {
    if (v == null || v === "") return "—";
    if (c.t === "ck") return v ? "sim" : "não";
    if (c.t === "sel") return (c.o.filter(function (o) { return o[0] === String(v); })[0] || ["", String(v)])[1];
    return String(v);
  }
  function diferencas(dados) {
    var novo = F.limpar(dados), atual = F.comPadrao(F.cfg() || {});
    return F.CAMPOS.filter(function (c) { return c.k in novo && String(novo[c.k]) !== String(atual[c.k] == null ? "" : atual[c.k]); })
      .map(function (c) { return {c: c, de: atual[c.k], para: novo[c.k]}; });
  }
  async function decidir(id, aprovar) {
    var R = RESP.filter(function (x) { return x.id === id; })[0]; if (!R) return;
    if (aprovar) {
      var d = diferencas(R.dados); if (!confirm(d.length ? "Aplicar " + d.length + " mudança(s) enviadas pela contabilidade na sua configuração fiscal?" : "Nada muda. Marcar como aprovado?")) return;
      var v = F.comPadrao(F.cfg() || {}), novo = F.limpar(R.dados); for (var k in novo) v[k] = novo[k];
      v.atualizado = new Date().toISOString(); v.origem = "contador" + (R.quem ? ": " + String(R.quem).slice(0, 80) : "");
      if (!F.salvar(v)) return aviso("Não deu para salvar neste aparelho", 1);
    } else if (!confirm("Recusar esta resposta? Nada muda na sua configuração.")) return;
    var r = await cli().rpc("bw_fiscal_resposta_decidir", {p_id: id, p_status: aprovar ? "aprovado" : "recusado"});
    if (r.error) aviso(erroDe(r.error), 1);
    carregar(); await carregarLink(); desenhar(); aviso(aprovar ? "✓ Configuração atualizada" : "Resposta recusada");
  }
  function telaLink() {
    if (ERRO) return '<section class="fs-cx"><h3>LINK DO CONTADOR</h3><p class="fs-al mid">' + esc(ERRO) + '</p></section>';
    var pend = RESP.filter(function (x) { return x.status === "pendente"; }), velhas = RESP.filter(function (x) { return x.status !== "pendente"; });
    var agora = new Date().toISOString();
    return '<section class="fs-cx"><h3>LINK DO CONTADOR</h3><ol class="fs-ul">' +
        '<li>Gere o link e mande para o escritório de contabilidade (WhatsApp ou e-mail).</li>' +
        '<li>O contador abre o link, sem precisar de conta, e preenche só o formulário fiscal da sua empresa. Ele não vê seus lançamentos, clientes nem eventos.</li>' +
        '<li>A resposta chega aqui como <b>pendente</b>. Você confere campo a campo e toca em <b>✓ APROVAR E APLICAR</b>. Antes disso, nada muda.</li></ol>' +
      '<p class="fs-nota">O link vale 30 dias, aceita até 10 envios e pode ser desligado a qualquer hora.</p>' +
      '<div class="fs-acoes"><button type="button" class="bw-btn pri" id="fsGerar">＋ GERAR LINK PARA O CONTADOR</button></div>' +
      (NOVO ? '<div class="fs-novo"><input readonly value="' + esc(NOVO) + '" aria-label="Link do contador"><div class="fs-acoes"><button type="button" class="bw-btn" data-fscopiar="' + esc(NOVO) + '">⧉ COPIAR</button>' +
        '<a class="bw-btn" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("Olá! Pode preencher a configuração fiscal da empresa neste formulário? " + NOVO) + '">WHATSAPP</a>' +
        '<a class="bw-btn" href="mailto:' + esc(E.email || "") + '?subject=' + encodeURIComponent("Configuração fiscal da empresa") + '&body=' + encodeURIComponent("Olá! Pode preencher a configuração fiscal da empresa neste formulário?\n\n" + NOVO) + '">E-MAIL</a></div></div>' : "") +
      '</section>' +
      '<section class="fs-cx"><h3>RESPOSTAS PENDENTES' + (pend.length ? " (" + pend.length + ")" : "") + '</h3>' +
        (pend.length ? pend.map(function (R) {
          var d = diferencas(R.dados);
          return '<div class="fs-resp" data-bw-card="' + esc(R.id) + '"><p><b>' + esc(R.quem || "Contabilidade") + '</b> · ' + esc(new Date(R.criado).toLocaleString("pt-BR")) + '</p>' +
            (d.length ? '<div class="fs-tab"><table><thead><tr><th>CAMPO</th><th>HOJE</th><th>PROPOSTO</th></tr></thead><tbody>' + d.map(function (x) { return '<tr><td>' + esc(x.c.r) + '</td><td>' + esc(mostra(x.c, x.de)) + '</td><td><b>' + esc(mostra(x.c, x.para)) + '</b></td></tr>'; }).join("") + '</tbody></table></div>'
              : '<p class="fs-nota">Igual à sua configuração atual.</p>') +
            '<div class="fs-acoes"><button type="button" class="bw-btn pri" data-fsap="' + esc(R.id) + '" data-bw-status="ok" data-bw-msg="Aprovado" data-bw-id="' + esc(R.id) + '">✓ APROVAR E APLICAR</button><button type="button" class="bw-btn perigo" data-fsrec="' + esc(R.id) + '">✕ RECUSAR</button></div></div>';
        }).join("") : '<p class="fs-nota">Nenhuma resposta esperando você.</p>') +
        (velhas.length ? '<p class="fs-nota">Já decididas: ' + velhas.slice(0, 8).map(function (R) { return esc(new Date(R.criado).toLocaleDateString("pt-BR")) + " " + (R.status === "aprovado" ? "✓ aprovada" : "✕ recusada"); }).join(" · ") + '</p>' : "") +
      '</section>' +
      '<section class="fs-cx"><h3 data-seta="fs_links">MEUS LINKS</h3><div>' + (LINKS.length ? LINKS.map(function (l) {
          var vivo = !l.revogado && l.expira > agora && l.envios < 10;
          return '<div class="fs-link"><span><b>' + (vivo ? "ATIVO" : l.revogado ? "DESLIGADO" : "VENCIDO") + '</b> · criado ' + esc(new Date(l.criado).toLocaleDateString("pt-BR")) + ' · vale até ' + esc(new Date(l.expira).toLocaleDateString("pt-BR")) + ' · ' + l.envios + ' envio(s)</span>' +
            '<span class="fs-acoes">' + (vivo ? '<button type="button" class="bw-btn" data-fscopiar="' + esc(linkDe(l.token)) + '">⧉ COPIAR</button><button type="button" class="bw-btn" data-fsrev="' + esc(l.token) + '">DESLIGAR</button>' : "") +
            '<button type="button" class="bw-btn perigo" data-fsdel="' + esc(l.token) + '">✕</button></span></div>';
        }).join("") : '<p class="fs-nota">Nenhum link ainda.</p>') + '</div></section>';
  }

  /* ---------- tela ---------- */
  function desenhar() {
    var box = $("fsCorpo"); if (!box) return;
    var pend = RESP.filter(function (x) { return x.status === "pendente"; }).length;
    $("fsAbas").innerHTML = [["cfg", "MINHA CONFIGURAÇÃO"], ["link", "LINK DO CONTADOR" + (pend ? " (" + pend + ")" : "")]].map(function (a) { return '<button type="button" class="bw-btn' + (ABA === a[0] ? " on" : "") + '" data-fsaba="' + a[0] + '">' + a[1] + '</button>'; }).join("");
    box.innerHTML = ABA === "cfg" ? '<div id="fsRes">' + resumo() + '</div>' + grupos() + competencia() : telaLink();
    try { if (window.BWDobras && BWDobras.aplicar) BWDobras.aplicar(box); } catch (e) { }
  }
  function refazerResumo() { var r = $("fsRes"); if (r) r.innerHTML = resumo(); }
  function salvar() {
    var P = F.prolabore(E);
    if (P.bruto > 0 && P.bruto < salMin() - 0.005) return aviso("O pró-labore não pode ser menor que 1 salário mínimo", 1);
    var v = F.comPadrao(F.limpar(E)); v.atualizado = new Date().toISOString(); v.origem = "dono";
    if (!F.salvar(v)) return aviso("Não deu para salvar neste aparelho", 1);
    aviso("✓ Configuração fiscal salva");
  }

  document.addEventListener("input", function (e) {
    var k = e.target && e.target.getAttribute && e.target.getAttribute("data-fs"); if (!k) return;
    var c = F.CAMPOS.filter(function (x) { return x.k === k; })[0]; if (!c) return;
    E[k] = c.t === "ck" ? e.target.checked : e.target.value;
    if (c.t === "sel" || c.t === "ck") { var y = window.scrollY; desenhar(); window.scrollTo(0, y); } else refazerResumo();   /* texto: sem redesenhar (o teclado não fecha) */
  });
  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "fsMes") { MES = e.target.value; var y = window.scrollY; desenhar(); window.scrollTo(0, y); }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button,a"); if (!b) return;
    var a = b.getAttribute("data-fsaba");
    if (a) { ABA = a; if (a === "link") carregarLink().then(desenhar); desenhar(); return; }
    if (b.id === "fsSalvar") return salvar();
    if (b.id === "fsSM") { E.prolabore = salMin().toLocaleString("pt-BR", {minimumFractionDigits: 2}); var y = window.scrollY; desenhar(); window.scrollTo(0, y); return; }
    if (b.id === "fsGerar") return gerar();
    var nf = b.getAttribute("data-fsnota"); if (nf) return trocarNota(nf);
    if (b.id === "fsDasOk") { var c = $("fsDasReal"); if (!F.dasReal(MES, c ? c.value : "")) return aviso("Não deu para salvar neste aparelho", 1); var y2 = window.scrollY; desenhar(); window.scrollTo(0, y2); return aviso(F.dasReal(MES) ? "✓ Guia guardada" : "Guia apagada"); }
    var t;
    if ((t = b.getAttribute("data-fscopiar"))) { try { navigator.clipboard.writeText(t).then(function () { aviso("Link copiado"); }, function () { aviso("Não deu para copiar", 1); }); } catch (x) { aviso("Não deu para copiar", 1); } return; }
    if ((t = b.getAttribute("data-fsrev"))) return revogar(t);
    if ((t = b.getAttribute("data-fsdel"))) return apagarLink(t);
    if ((t = b.getAttribute("data-fsap"))) return decidir(t, true);
    if ((t = b.getAttribute("data-fsrec"))) return decidir(t, false);
  });
  /* a sincronia ao abrir pode trazer a configuração da nuvem: redesenha uma vez quando ela chega (regra 42) */
  window.addEventListener("storage", function (e) { if (e.key === "bw_" + F.CH + "_v1") { carregar(); desenhar(); } });

  carregar(); desenhar();
  carregarLink().then(function () { desenhar(); });
  setTimeout(function () { var c = F.cfg(); if (c && JSON.stringify(F.comPadrao(c)) !== JSON.stringify(E) && !document.activeElement.getAttribute("data-fs")) { carregar(); desenhar(); } }, 1500);
})();
