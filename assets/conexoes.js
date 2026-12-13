/* CONEXÕES (10/12/2026) — a página: convidar, aceitar, ver o que chegou (todas as empresas ou uma) e conferir o que eu compartilho.
   Tudo o que vem de OUTRA conta entra na tela por esc() (regra 292). Os dados vêm do assets/bw-conexoes.js. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var L = null, ABA = "", FILTRO = "", TOKEN = new URLSearchParams(location.search).get("c") || (function () { try { var g = JSON.parse(localStorage.getItem("ui_conexao_convite") || "null"); return g && g.t && Date.now() - g.em < 2592e6 ? g.t : ""; } catch (e) { return ""; } })(), CONVITE = null, FORM = false, FEITO = null, FTIPO = "equipe", EVS = "", MAIS = {}, ANO = "";
  var TIPOS = { equipe: ["EQUIPE", "VOCÊ É DA EQUIPE", "ESCALADO"], parceiro: ["PARCEIRO", "VOCÊS SÃO PARCEIROS", "PARCERIA"], cliente: ["CLIENTE", "VOCÊ É CLIENTE", "SEU EVENTO"],
    /* 13/12 (dono: "tem uma amiga de fora e ela quer montar uma conexão"): REDES = só o mural (posts e perfis); nenhum evento, cachê ou valor */
    social: ["REDES", "VOCÊS SE APOIAM NAS REDES", "REDES"] };
  function tp(x) { return TIPOS[x] ? x : "equipe"; }
  function gravar(k, v) { try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) {} try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); return true; } catch (e) { return false; } }
  function rs(v) { return "R$ " + (+v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function nomesClientes() { var m = {}; ler("neg_clientes").forEach(function (c) { if (c && c.nome) m[String(c.nome).trim()] = 1; }); ler("neg_eventos").forEach(function (e) { if (e && e.cliente) m[String(e.cliente).trim()] = 1; }); return Object.keys(m).filter(Boolean).sort(function (a, b) { return a.localeCompare(b); }); }
  var VEJO = { equipe: ["Os eventos em que te escalaram, inclusive os que já passaram: nome, datas, local, montagem e horário", "O seu cachê em cada trabalho: a receber e recebido"],
    parceiro: ["Os eventos que a empresa escolher dividir com você: nome, datas, local, montagem e horário"], cliente: ["Os seus eventos com a empresa: nome, datas, local, horário e a situação"],
    social: ["Os posts que a pessoa avisar no MURAL e os perfis dela nas redes", "Nenhum evento, cachê ou valor: esta conexão é só para as redes sociais"] };
  if (!/^[a-z0-9]{24,48}$/.test(TOKEN)) TOKEN = "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function aviso(t, erro) { try { if (window.BWAviso) { if (erro) BWAviso.erro(t); else BWAviso(t); } } catch (e) {} }
  function ler(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function lerUi(k, p) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? p : v; } catch (e) { return p; } }
  var MES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"], SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function br(d) { return d && d.length >= 10 ? d.slice(8, 10) + "/" + d.slice(5, 7) : ""; }
  function sem(d) { try { return SEM[new Date(d + "T12:00:00").getDay()]; } catch (e) { return ""; } }
  function quando(d) { if (!d.data) return "sem data"; return d.dataFim && d.dataFim > d.data ? br(d.data) + " a " + br(d.dataFim) + " (" + (Math.round((new Date(d.dataFim + "T12:00:00") - new Date(d.data + "T12:00:00")) / 864e5) + 1) + " dias)" : sem(d.data) + ", " + br(d.data) + "/" + d.data.slice(0, 4); }
  function hoje() { return BWConexoes._hoje(); }
  function fimDe(d) { return d.dataFim && d.dataFim > d.data ? d.dataFim : (d.data || ""); }
  function nomeMeu() { var c = ler("neg_prop_config").filter(function (x) { return x && x.id === "empresa"; })[0], e = (c && c.valor) || {}; return e.fantasia || e.razao || e.resp || ""; }
  function cruza(a, b) { return a.data && b.data && a.data <= fimDe(b) && b.data <= fimDe(a); }

  /* ---------- convite recebido (link ?c=TOKEN) ---------- */
  try { if (TOKEN) localStorage.setItem("ui_conexao_convite", JSON.stringify({ t: TOKEN, em: Date.now() })); } catch (e) {}
  function desenharConvite() {
    var cx = $("cxConvite"), bc = $("cxConvidar"); if (bc) bc.hidden = !!TOKEN;
    if (!TOKEN && !FORM && !FEITO) { cx.innerHTML = ""; return; }
    var h = "";
    if (TOKEN) {
      if (!CONVITE) h += '<div class="cx-cx"><h3>CONVITE</h3><p>Conferindo o convite…</p></div>';
      else if (CONVITE.erro === "SEM_LOGIN") h += '<div class="cx-cx"><h3>VOCÊ RECEBEU UM CONVITE</h3><p>Entre na sua Conta BW (ou crie uma, é grátis) para ver quem convidou e aceitar.</p><div class="cx-acoes"><a class="bw-btn pri" href="login.html?volta=' + encodeURIComponent("conexoes.html?c=" + TOKEN) + '">ENTRAR NA MINHA CONTA</a></div></div>';
      else if (CONVITE.erro) h += '<div class="cx-cx"><h3>CONVITE</h3><p>' + esc(BWConexoes.msg(CONVITE.erro)) + '</p><div class="cx-acoes"><button class="bw-btn" type="button" data-cx="fecharConvite">FECHAR</button></div></div>';
      else if (CONVITE.meu) h += '<div class="cx-cx"><h3>ESTE CONVITE É SEU</h3><p>Mande o link para a outra pessoa abrir na conta dela.</p><div class="cx-acoes"><button class="bw-btn" type="button" data-cx="fecharConvite">FECHAR</button></div></div>';
      else if (CONVITE.status !== "pendente" || CONVITE.vencido) h += '<div class="cx-cx"><h3>CONVITE</h3><p>' + esc(BWConexoes.msg("CONVITE_USADO")) + '</p><div class="cx-acoes"><button class="bw-btn" type="button" data-cx="fecharConvite">FECHAR</button></div></div>';
      else { var ct = tp(CONVITE.tipo);
        h += '<div class="cx-cx" style="border-color:var(--m-dest,#FFB547)"><h3>VOCÊ RECEBEU UM CONVITE</h3>' +
        '<p><b>' + esc(CONVITE.nome_dono) + '</b>' + (CONVITE.email_dono ? ' (' + esc(CONVITE.email_dono) + ')' : '') + ' quer conectar você como <b>' + TIPOS[ct][0] + '</b>.</p>' +
        '<div class="cx-duas"><div class="cx-sim"><p><b>O que você passa a ver</b></p><ul class="cx-lista">' + VEJO[ct].map(function (l) { return "<li>" + l + "</li>"; }).join("") + '</ul></div>' +
        '<div class="cx-nao"><p><b>O que ninguém vê de você</b></p><ul class="cx-lista"><li>Nada da sua conta: lançamentos, clientes, agenda e eventos continuam só seus</li><li>Quem convidou vê o seu e-mail' + (ct === "cliente" || ct === "social" ? "" : " e se você confirmou presença") + '</li></ul></div></div>' +
        '<div class="cx-acoes"><button class="bw-btn pri" type="button" data-cx="aceitar" data-bw-salvar>✓ CONFIRMAR</button><button class="bw-btn" type="button" data-cx="fecharConvite">AGORA NÃO</button></div></div>'; }
    }
    if (FORM && !TOKEN) {
      var colabs = ler("neg_equipe_colaboradores").filter(function (c) { return c && c.nome; }), clis = nomesClientes();
      var quem = FTIPO === "equipe" ? '<label class="cx-campo"><span>Quem é (da sua Gestão de pessoas)</span><select id="cxColab">' +
          colabs.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nome) + '</option>'; }).join("") + '<option value="">Outra pessoa (digitar o nome)</option></select></label>' +
          '<label class="cx-campo" id="cxNomeCx"' + (colabs.length ? ' hidden' : '') + '><span>Nome da pessoa</span><input id="cxNome" maxlength="80" autocomplete="off"></label>'
        : FTIPO === "cliente" ? '<label class="cx-campo"><span>Qual cliente (como está nos seus eventos)</span><select id="cxColab">' +
          clis.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c) + '</option>'; }).join("") + '<option value="">Outro (digitar o nome)</option></select></label>' +
          '<label class="cx-campo" id="cxNomeCx"' + (clis.length ? ' hidden' : '') + '><span>Nome do cliente</span><input id="cxNome" maxlength="60" autocomplete="off"></label>'
        : '<label class="cx-campo"><span>' + (FTIPO === "social" ? "Nome da pessoa (amiga, parceiro, cliente…)" : "Nome da empresa ou pessoa parceira") + '</span><input id="cxNome" maxlength="80" autocomplete="off"></label>';
      var expl = FTIPO === "equipe" ? "A pessoa vê os eventos em que está escalada (pela <b>equipe</b> do evento ou por cachê lançado), inclusive os que já passaram, e o <b>próprio cachê</b>: a receber e recebido."
        : FTIPO === "cliente" ? "O cliente vê só os <b>eventos dele</b> com você: nome, datas, local, horário e situação. Nenhum valor."
        : FTIPO === "social" ? "Conexão só para as <b>redes sociais</b>: vocês veem os posts que cada um avisar no MURAL e os perfis um do outro. Nenhum evento, cachê ou valor. Serve para qualquer pessoa, de dentro ou de fora do seu trabalho (ela só precisa de uma Conta BW, que é grátis)."
        : "O parceiro vê só os eventos que você <b>marcar um a um</b> depois, em MINHAS CONEXÕES. Nenhum valor.";
      h += '<div class="cx-cx" id="cxForm"><h3>CONVIDAR</h3><div class="cx-chips">' + ["equipe", "parceiro", "cliente", "social"].map(function (k) { return '<button class="bw-btn' + (FTIPO === k ? " sel" : "") + '" type="button" data-ftipo="' + k + '">' + TIPOS[k][0] + "</button>"; }).join("") + "</div>" +
        '<div class="cx-duas">' + quem +
        '<label class="cx-campo"><span>Como você aparece do outro lado</span><input id="cxMeu" maxlength="80" autocomplete="off" value="' + esc(nomeMeu()) + '" placeholder="Nome da sua empresa"></label></div>' +
        (FTIPO === "equipe" ? '<label class="cx-ck" style="margin-bottom:10px"><input type="checkbox" id="cxValor" checked> Mostrar o valor do cachê (desligado, a pessoa vê só PAGO ou A RECEBER)</label>' : "") +
        "<p>" + expl + "</p>" +
        '<div class="cx-acoes"><button class="bw-btn pri" type="button" data-cx="gerar">GERAR O CONVITE</button><button class="bw-btn" type="button" data-cx="fecharForm">CANCELAR</button></div></div>';
    }
    if (FEITO) {
      h += '<div class="cx-cx" style="border-color:#22C55E"><h3>CONVITE PRONTO' + (FEITO.nome ? ' · ' + esc(FEITO.nome.toUpperCase()) : '') + '</h3><p>Mande este link para a pessoa. Ela abre, entra na conta dela e aceita. Vale por 30 dias e só pode ser usado uma vez.</p>' +
        '<div class="cx-link" id="cxLink">' + esc(FEITO.link) + '</div>' +
        '<div class="cx-acoes"><button class="bw-btn pri" type="button" data-cx="copiar" data-l="' + esc(FEITO.link) + '">⧉ COPIAR</button>' + (navigator.share ? '<button class="bw-btn" type="button" data-cx="enviar" data-l="' + esc(FEITO.link) + '">↗ COMPARTILHAR</button>' : '') +
        '<a class="bw-btn" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("Convite para conectar com a minha conta na Brightway: " + FEITO.link) + '">WHATSAPP</a><button class="bw-btn" type="button" data-cx="fecharFeito">FECHAR</button></div></div>';
    }
    cx.innerHTML = h;
    var s = $("cxColab"); if (s) s.onchange = function () { var n = $("cxNomeCx"); if (n) n.hidden = !!s.value; };
  }

  /* ---------- abas ---------- */
  function abas() {
    var nd = BWConexoes.disputas ? BWConexoes.disputas().length : 0, n = BWConexoes.novos() - nd, pend = L ? L.minhas.filter(function (x) { return x.status === "pendente"; }).length : 0;
    var A = [["comigo", "COMPARTILHADO COMIGO", n], ["mural", "MURAL", window.BWMural ? BWMural.novos() : 0], ["minhas", "MINHAS CONEXÕES", 0], ["envio", "O QUE EU COMPARTILHO", nd]];
    $("cxAbas").innerHTML = A.map(function (a) { return '<button class="bw-btn' + (ABA === a[0] ? " sel" : "") + '" type="button" data-aba="' + a[0] + '">' + a[1] + (a[2] ? "<i>" + a[2] + "</i>" : "") + "</button>"; }).join("");
  }
  function vazio(t) { return '<div class="cx-cx cx-vazio">' + t + "</div>"; }

  function itemHtml(i, conflito) {
    var d = i.dados || {}, dia = d.data ? d.data.slice(8, 10) : "–", mes = d.data ? MES[+d.data.slice(5, 7) - 1] : "";
    var linhas = [quando(d) + (d.hora ? " · " + esc(d.hora) : "")];
    if (d.local) linhas.push("📍 " + esc(d.local));
    if (d.montagem && d.montagem !== d.data) linhas.push("Montagem: " + sem(d.montagem) + ", " + br(d.montagem));
    if (d.desmontagem && d.desmontagem !== d.data) linhas.push("Desmontagem: " + sem(d.desmontagem) + ", " + br(d.desmontagem));
    var passou = fimDe(d) < hoje();
    var cli = i.tipoCx === "cliente";
    var resp = cli ? (d.status ? '<span class="cx-selo cz">' + esc(String(d.status).toUpperCase()) + "</span>" : "") : i.resposta === "sim" ? '<span class="cx-selo up">✓ VOCÊ CONFIRMOU</span>' : i.resposta === "nao" ? '<span class="cx-selo dn">VOCÊ NÃO PODE</span>' : (passou ? "" : '<span class="cx-selo mid">AGUARDA A SUA RESPOSTA</span>');
    return '<div class="cx-item" style="--c:' + esc(i.cor) + '" data-bw-card="' + esc(i.id) + '"><div class="cx-dia"><b>' + esc(dia) + "</b><span>" + mes + "</span></div><div style=\"min-width:0\">" +
      '<span class="cx-selo">' + esc(i.empresa) + '</span><span class="cx-selo cz">' + TIPOS[tp(i.tipoCx)][2] + "</span>" + resp + (conflito ? '<span class="cx-selo dn">⚠ ' + esc(conflito) + "</span>" : "") +
      "<h4>" + esc(d.nome || "Trabalho") + "</h4><small>" + linhas.join("<br>") + "</small>" +
      (passou || cli ? "" : '<div class="cx-acoes">' + (i.resposta !== "sim" ? '<button class="bw-btn pri" type="button" data-resp="sim" data-id="' + esc(i.id) + '" data-bw-status="ok" data-bw-msg="Presença confirmada" data-bw-id="' + esc(i.id) + '">✓ CONFIRMO PRESENÇA</button>' : "") +
        (i.resposta !== "nao" ? '<button class="bw-btn" type="button" data-resp="nao" data-id="' + esc(i.id) + '">✕ NÃO POSSO</button>' : "") + "</div>") + "</div></div>";
  }
  function conflitoDe(i, todos) {
    var d = i.dados || {}; if (!d.data || i.resposta === "nao") return "";
    var outro = todos.filter(function (o) { return o.id !== i.id && o.conexao !== i.conexao && o.resposta !== "nao" && cruza(d, o.dados || {}); })[0];
    if (outro) return "mesmo dia de " + outro.empresa;
    var meu = ler("neg_eventos").filter(function (e) { return e && e.data && !/cancel/i.test(e.status || "") && cruza(d, e); })[0];
    return meu ? "mesmo dia de um evento seu" : "";
  }
  function cachesHtml(lista, meu, chave, n) {   /* lista de cachês: do lado de quem recebe (meu) e do lado de quem paga */
    var comValor = lista.filter(function (s) { return (s.dados || {}).valor != null; }), ab = 0, pg = 0;
    comValor.forEach(function (s) { if (s.dados.pago) pg += +s.dados.valor || 0; else ab += +s.dados.valor || 0; });
    var nAb = lista.filter(function (s) { return !(s.dados || {}).pago; }).length, h = "";
    h += '<div class="cx-nums"><div><small>' + (meu ? "A RECEBER" : "A PAGAR") + "</small><b style=\"color:#F59E0B\">" + (comValor.length ? rs(ab) : nAb + (nAb === 1 ? " cachê" : " cachês")) + "</b></div><div><small>" + (meu ? "JÁ RECEBIDO" : "JÁ PAGO") + '</small><b style="color:#22C55E">' + (comValor.length ? rs(pg) : (lista.length - nAb) + (lista.length - nAb === 1 ? " cachê" : " cachês")) + "</b></div></div>";
    return h + corta(lista, chave, n).map(function (s) { var d = s.dados || {};
      return '<div class="cx-item" style="--c:' + (d.pago ? "#22C55E" : "#F59E0B") + '"><div class="cx-dia"><b>' + esc(d.data ? d.data.slice(8, 10) : "–") + "</b><span>" + (d.data ? MES[+d.data.slice(5, 7) - 1] + " " + esc(d.data.slice(2, 4)) : "") + '</span></div><div style="min-width:0">' +
        (s.empresa ? '<span class="cx-selo">' + esc(s.empresa) + "</span>" : "") + '<span class="cx-selo ' + (d.pago ? "up" : "mid") + '">' + (d.pago ? (meu ? "✓ PAGO PELA EMPRESA" : "✓ PAGO") : (meu ? "A RECEBER" : "A PAGAR")) + "</span>" +
        (d.pago && s.resposta === "sim" ? '<span class="cx-selo up">' + (meu ? "VOCÊ CONFIRMOU" : "✓ CONFIRMOU O RECEBIMENTO") + "</span>" : d.pago && s.resposta === "nao" ? '<span class="cx-selo dn">' + (meu ? "VOCÊ AVISOU QUE NÃO RECEBEU" : "⚠ DIZ QUE NÃO RECEBEU") + "</span>" : "") +
        "<h4>" + esc(d.evento || "Evento") + "</h4><small>Cachê" + (d.valor != null ? " · <b>" + rs(d.valor) + "</b>" : "") + (d.pago && d.pagoEm ? " · pago em " + br(d.pagoEm) + "/" + esc(d.pagoEm.slice(2, 4)) : "") + "</small>" +
        (meu && d.pago && s.id ? (BWConexoes.jaLancado(s.id) ? lancadoHtml(s)
          : '<div class="cx-acoes" style="margin-top:6px">' + (d.valor == null ? '<input data-cxval="' + esc(s.id) + '" inputmode="decimal" placeholder="Valor (R$)" style="max-width:130px;font-size:16px">' : "") +
            '<button class="bw-btn" type="button" data-cxlanc="' + esc(s.id) + '" data-onde="pj">LANÇAR NA EMPRESA</button><button class="bw-btn" type="button" data-cxlanc="' + esc(s.id) + '" data-onde="pf">LANÇAR NA CASA</button>' + (s.resposta !== "nao" ? '<button class="bw-btn" type="button" data-cxrec="nao" data-id="' + esc(s.id) + '">NÃO RECEBI</button>' : '<button class="bw-btn" type="button" data-cxrec="sim" data-id="' + esc(s.id) + '">✓ RECEBI</button>') + "</div>") : "") +
        "</div></div>"; }).join("") + maisBt(lista, chave, n);
  }
  /* cachê já lançado: onde, quanto, mover entre empresa e casa, tirar (só o que foi feito pelo botão sai; o feito à mão só desliga) */
  function lancadoHtml(s) { var f = window.BWConexoesLancar ? BWConexoesLancar.info(s.id) : null; if (!f) return "";
    return '<small style="display:block;color:#22C55E">✓ Lançado em ' + (f.onde === "pj" ? "Minha empresa" : "Minha casa") + " · " + rs(f.valor) + (f.data && f.data.length >= 10 ? " · " + br(f.data) : "") + "</small>" +
      '<div class="cx-acoes" style="margin-top:6px">' + (f.botao ? '<button class="bw-btn" type="button" data-cxmov="' + esc(s.id) + '" data-onde="' + (f.onde === "pj" ? "pf" : "pj") + '">MOVER PARA ' + (f.onde === "pj" ? "A CASA" : "A EMPRESA") + "</button>" : "") +
      '<button class="bw-btn" type="button" data-cxdesf="' + esc(s.id) + '">' + (f.botao ? "TIRAR LANÇAMENTO" : "DESLIGAR") + "</button>" +
      (s.resposta === "nao" ? '<button class="bw-btn" type="button" data-cxrec="sim" data-id="' + esc(s.id) + '">✓ RECEBI</button>' : '<button class="bw-btn" type="button" data-cxrec="nao" data-id="' + esc(s.id) + '">NÃO RECEBI</button>') + "</div>"; }
  function corta(lista, chave, n) { return MAIS[chave] || lista.length <= n ? lista : lista.slice(0, n); }
  function maisBt(lista, chave, n) { return lista.length > n && !MAIS[chave] ? '<div class="cx-acoes"><button class="bw-btn" type="button" data-mais="' + chave + '">VER TODOS (' + lista.length + ")</button></div>" : ""; }
  /* MEUS RECEBIMENTOS: quanto recebeu por mês e por ano, e de quem (recebido = dia do pagamento lançado pela empresa; a receber = dia do trabalho) */
  function diaR(s) { var d = s.dados || {}; return String((d.pago && d.pagoEm) || d.data || ""); }
  function recebHtml(cs) {
    var ids = {}; cs.forEach(function (s) { ids[s.id] = 1; });
    if (window.BWConexoesLancar && BWConexoesLancar.lista) cs = cs.concat(BWConexoesLancar.lista().filter(function (x) { return !ids[x.ref]; })
      .map(function (x) { return { id: "", empresa: (x.empresa || "Conexão encerrada"), dados: { data: x.data, pago: true, valor: x.valor, evento: x.evento } }; }));
    var vl = function (s) { var d = s.dados || {}; if (d.valor != null) return +d.valor || 0; return d.pago && s.id && window.BWConexoesLancar ? BWConexoesLancar.valor(s.id) : null; };
    var anos = {}; cs.forEach(function (s) { var a = diaR(s).slice(0, 4); if (/^\d{4}$/.test(a)) anos[a] = 1; });
    var lst = Object.keys(anos).sort().reverse(); if (!lst.length) return "";
    if (!ANO || !anos[ANO]) ANO = anos[String(new Date().getFullYear())] ? String(new Date().getFullYear()) : lst[0];
    var doAno = cs.filter(function (s) { return diaR(s).slice(0, 4) === ANO; });
    var meses = {}, emp = {}, tot = { r: 0, a: 0, n: 0, sv: 0 };
    doAno.forEach(function (s) { var d = s.dados || {}, v = vl(s), m = +diaR(s).slice(5, 7), e = s.empresa || "Empresa";
      var M = meses[m] = meses[m] || { r: 0, a: 0, n: 0 }, E = emp[e] = emp[e] || { r: 0, a: 0, n: 0 };
      M.n++; E.n++; tot.n++;
      if (v == null) { tot.sv++; return; }
      if (d.pago && s.resposta !== "nao") { M.r += v; E.r += v; tot.r += v; } else { M.a += v; E.a += v; tot.a += v; } });
    var h = '<div class="cx-cx" id="cxReceb"><h3>MEUS RECEBIMENTOS</h3><div class="cx-chips">' + lst.map(function (a) { return '<button class="bw-btn' + (a === ANO ? " sel" : "") + '" type="button" data-ano="' + a + '">' + a + "</button>"; }).join("") + "</div>";
    h += '<div class="cx-nums"><div><small>RECEBIDO EM ' + ANO + '</small><b style="color:#22C55E">' + rs(tot.r) + '</b></div><div><small>A RECEBER DE ' + ANO + '</small><b style="color:#F59E0B">' + rs(tot.a) + "</b></div></div>";
    h += '<div class="cx-tab"><div class="cx-tl cx-th"><span>MÊS</span><span>RECEBIDO</span><span>A RECEBER</span><span>TRAB.</span></div>' +
      Object.keys(meses).map(Number).sort(function (a, b) { return a - b; }).map(function (m) { var M = meses[m];
        return '<div class="cx-tl"><span>' + MES[m - 1] + '</span><span style="color:#22C55E">' + rs(M.r) + '</span><span style="color:#F59E0B">' + (M.a ? rs(M.a) : "–") + "</span><span>" + M.n + "</span></div>"; }).join("") + "</div>";
    h += '<h3 style="margin-top:14px">DE QUEM EM ' + ANO + '</h3><div class="cx-tab"><div class="cx-tl cx-th"><span>EMPRESA</span><span>RECEBIDO</span><span>A RECEBER</span><span>TRAB.</span></div>' +
      Object.keys(emp).sort(function (a, b) { return emp[b].r - emp[a].r; }).map(function (e) { var E = emp[e];
        return '<div class="cx-tl"><span>' + esc(e) + '</span><span style="color:#22C55E">' + rs(E.r) + '</span><span style="color:#F59E0B">' + (E.a ? rs(E.a) : "–") + "</span><span>" + E.n + "</span></div>"; }).join("") + "</div>";
    if (tot.sv) h += '<p style="margin:10px 0 0">' + tot.sv + (tot.sv === 1 ? " cachê está" : " cachês estão") + " sem valor (a empresa não mostra o valor). Quando você lança o cachê pago nas suas contas, o valor que digitou entra aqui.</p>";
    return h + "<p style=\"margin:8px 0 0\">Contado pela data de cada trabalho.</p></div>";
  }
  function comigo() {
    var c = BWConexoes.cache(), ativas = L.comigo.filter(function (x) { return x.status === "ativa"; });
    if (!ativas.length) return vazio("Ninguém conectou você ainda.<br>Quando uma empresa te convidar e você aceitar, os trabalhos em que te escalarem aparecem aqui.");
    if (FILTRO && !ativas.some(function (x) { return x.id === FILTRO; })) FILTRO = "";
    var todosEv = c.itens.filter(function (i) { return i.tipo === "evento"; });
    var h = '<div class="cx-chips"><button class="bw-btn' + (!FILTRO ? " sel" : "") + '" type="button" data-f="">TODAS (' + todosEv.length + ")</button>" +
      ativas.map(function (x, k) { var n = todosEv.filter(function (i) { return i.conexao === x.id; }).length; return '<button class="bw-btn' + (FILTRO === x.id ? " sel" : "") + '" style="--c:' + BWConexoes.CORES[k % 8] + '" type="button" data-f="' + esc(x.id) + '">' + esc(x.nome_dono) + " (" + n + ")</button>"; }).join("") + "</div>";
    var lista = todosEv.filter(function (i) { return !FILTRO || i.conexao === FILTRO; }).sort(function (a, b) { return String(a.dados.data).localeCompare(String(b.dados.data)); });
    var prox = lista.filter(function (i) { return fimDe(i.dados) >= hoje(); }), antes = lista.filter(function (i) { return fimDe(i.dados) < hoje(); }).reverse();
    h += '<div class="cx-cx"><h3>PRÓXIMOS TRABALHOS</h3>' + (prox.length ? prox.map(function (i) { return itemHtml(i, conflitoDe(i, todosEv)); }).join("") : '<div class="cx-vazio">Nenhum trabalho marcado por enquanto.</div>') +
      '<label class="cx-ck" style="margin-top:12px"><input type="checkbox" id="cxNaAgenda"' + (lerUi("ui_conexoes_agenda", 1) !== 0 ? " checked" : "") + '> Mostrar estes trabalhos na minha agenda (camada à parte; não mexe nos meus eventos nem nas minhas contas)</label></div>';
    var cs = c.itens.filter(function (i) { return i.tipo === "cache" && (!FILTRO || i.conexao === FILTRO); }).sort(function (a, b) { return (a.dados.pago ? 1 : 0) - (b.dados.pago ? 1 : 0) || String(b.dados.data || "").localeCompare(String(a.dados.data || "")); });
    if (cs.length) h += recebHtml(c.itens.filter(function (i) { return i.tipo === "cache"; }));
    if (cs.length) h += '<div class="cx-cx" id="cxCaches"><h3>MEUS CACHÊS</h3>' + cachesHtml(cs, true, "cc", 10) +
      "<p style=\"margin:10px 0 0\">A empresa marca o que pagou. Você lança nas suas contas quando quiser, e pode avisar se ainda não recebeu.</p></div>";
    if (antes.length) h += '<div class="cx-cx" id="cxHist"><h3>JÁ FEITOS (' + antes.length + ")</h3>" + corta(antes, "hist", 8).map(function (i) { return itemHtml(i, ""); }).join("") + maisBt(antes, "hist", 8) + "</div>";
    return h;
  }
  function minhas() {
    var colabs = ler("neg_equipe_colaboradores").filter(function (c) { return c && c.nome; }), clis = nomesClientes(), h = "";
    if (L.minhas.length) h += '<div class="cx-cx"><h3>QUEM EU CONECTEI</h3>' + L.minhas.map(function (x) {
      var at = x.status === "ativa", k = tp(x.tipo), liga = "";
      if (k === "equipe") liga = '<label class="cx-campo" style="margin:10px 0 0;max-width:340px"><span>Colaborador ligado (é por ele que o app sabe os eventos e os cachês)</span><select data-colab="' + esc(x.id) + '"><option value="">Nenhum — não compartilha nada</option>' +
          colabs.map(function (c) { return '<option value="' + esc(c.id) + '"' + (String(c.id) === String(x.colab_id) ? " selected" : "") + ">" + esc(c.nome) + "</option>"; }).join("") + "</select></label>" +
          '<label class="cx-ck" style="margin-top:10px"><input type="checkbox" data-valor="' + esc(x.id) + '"' + (x.mostra_valor !== false ? " checked" : "") + "> Mostrar o valor do cachê (desligado, a pessoa vê só PAGO ou A RECEBER)</label>";
      else if (k === "cliente") { var tem = clis.indexOf(x.colab_id) > -1;
        liga = '<label class="cx-campo" style="margin:10px 0 0;max-width:340px"><span>Cliente ligado (como está nos seus eventos)</span><select data-colab="' + esc(x.id) + '"><option value="">Nenhum — não compartilha nada</option>' +
          (x.colab_id && !tem ? '<option selected value="' + esc(x.colab_id) + '">' + esc(x.colab_id) + "</option>" : "") +
          clis.map(function (c) { return '<option value="' + esc(c) + '"' + (c === x.colab_id ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select></label>"; }
      else if (k === "social") liga = "<small>Só redes sociais: vocês veem os avisos de post e os perfis um do outro no MURAL.</small>";
      else { var evs = ler("neg_eventos").filter(function (e) { return e && e.id && e.data && !/cancel/i.test(e.status || ""); }).sort(function (a, b) { return String(b.data).localeCompare(String(a.data)); });
        var marc = evs.filter(function (e) { return (e.parceiros || []).map(String).indexOf(String(x.id)) > -1; }).length;
        liga = "<small>" + marc + (marc === 1 ? " evento dividido" : " eventos divididos") + " com este parceiro</small>" +
          (EVS === x.id ? '<div class="cx-evs">' + (evs.length ? evs.slice(0, 80).map(function (e) { return '<label class="cx-ck"><input type="checkbox" data-parc="' + esc(x.id) + '" data-ev="' + esc(e.id) + '"' + ((e.parceiros || []).map(String).indexOf(String(x.id)) > -1 ? " checked" : "") + "> " + br(e.data) + "/" + esc(String(e.data).slice(2, 4)) + " · " + esc(e.nome || "Evento") + "</label>"; }).join("") : "Você ainda não tem eventos.") + "</div>" : ""); }
      return '<div class="cx-item" style="--c:' + (at ? "#22C55E" : "#F59E0B") + ';grid-template-columns:minmax(0,1fr)"><div style="min-width:0"><span class="cx-selo ' + (at ? "up" : "mid") + '">' + (at ? "CONECTADO" : "CONVITE ENVIADO") + '</span><span class="cx-selo cz">' + TIPOS[k][0] + "</span>" +
        "<h4>" + esc(x.nome_convidado || "Sem nome") + "</h4><small>" + (at ? "Aceito por " + esc(x.email_convidado || "conta BW") + " em " + br(String(x.aceito_em || "").slice(0, 10)) : "Aguardando a pessoa abrir o link e aceitar") + "</small>" + liga +
        '<div class="cx-acoes">' + (k === "parceiro" ? '<button class="bw-btn" type="button" data-cx="evs" data-id="' + esc(x.id) + '">' + (EVS === x.id ? "✓ PRONTO" : "ESCOLHER OS EVENTOS") + "</button>" : "") +
        (at ? "" : '<button class="bw-btn" type="button" data-cx="copiar" data-l="' + esc(BWConexoes.link(x.token)) + '">⧉ COPIAR O LINK</button>') +
        '<button class="bw-btn perigo" type="button" data-cx="desconectar" data-id="' + esc(x.id) + '" data-n="' + esc(x.nome_convidado) + '">' + (at ? "DESCONECTAR" : "CANCELAR O CONVITE") + "</button></div></div></div>";
    }).join("") + "</div>";
    if (L.comigo.length) h += '<div class="cx-cx"><h3>QUEM ME CONECTOU</h3>' + L.comigo.map(function (x) {
      return '<div class="cx-item" style="--c:#4C8DFF;grid-template-columns:minmax(0,1fr)"><div style="min-width:0"><span class="cx-selo up">CONECTADO</span><span class="cx-selo cz">' + TIPOS[tp(x.tipo)][1] + "</span><h4>" + esc(x.nome_dono) + "</h4><small>" + esc(x.email_dono || "") + " · desde " + br(String(x.aceito_em || "").slice(0, 10)) + "</small>" +
        '<div class="cx-acoes"><button class="bw-btn perigo" type="button" data-cx="desconectar" data-id="' + esc(x.id) + '" data-n="' + esc(x.nome_dono) + '">SAIR DESTA CONEXÃO</button></div></div></div>'; }).join("") + "</div>";
    if (!h) h = vazio("Você ainda não tem conexões.<br>Toque em <b>＋ CONVIDAR</b> para ligar a sua conta à de alguém da equipe, de um parceiro ou de um cliente.");
    return h;
  }
  function envio() {
    var ativas = L.minhas.filter(function (x) { return x.status === "ativa"; });
    var h = '<div class="cx-cx"><div class="cx-duas"><div class="cx-sim"><p><b>O que vai</b></p><ul class="cx-lista"><li>Nome do evento, datas, local, montagem, desmontagem, horário e situação</li><li><b>Equipe:</b> os eventos em que a pessoa está na equipe ou tem cachê lançado (inclusive os passados) e o próprio cachê</li><li><b>Parceiro:</b> só os eventos que você marcar · <b>Cliente:</b> só os eventos dele</li></ul></div>' +
      '<div class="cx-nao"><p><b>O que nunca vai</b></p><ul class="cx-lista"><li>Valor do contrato e o que o cliente pagou</li><li>Nome e dados do cliente, custos, lucro, cachê dos outros</li><li>Lançamentos, orçamentos, CRM, documentos e fotos</li></ul></div></div></div>';
    if (!ativas.length) return h + vazio("Nada compartilhado: você ainda não tem conexão aceita.");
    var todos = (L.cartoes || []).filter(function (s) { return s.dono === L.eu; });
    return h + ativas.map(function (x) {
      var k = tp(x.tipo), meus = todos.filter(function (s) { return s.conexao === x.id; });
      var cs = meus.filter(function (s) { return s.tipo === "evento"; }).sort(function (a, b) { return String((b.dados || {}).data).localeCompare(String((a.dados || {}).data)); });
      var ca = meus.filter(function (s) { return s.tipo === "cache"; }).sort(function (a, b) { return String((b.dados || {}).data || "").localeCompare(String((a.dados || {}).data || "")); });
      var falta = k === "parceiro" ? "" : x.colab_id ? "" : "<p>Sem " + (k === "cliente" ? "cliente" : "colaborador") + " ligado: escolha em MINHAS CONEXÕES para começar a compartilhar.</p>";
      return '<div class="cx-cx"><h3>' + esc((x.nome_convidado || "Sem nome").toUpperCase()) + " · " + TIPOS[k][0] + " · VÊ " + cs.length + (cs.length === 1 ? " EVENTO" : " EVENTOS") + (k === "equipe" ? " E " + ca.length + (ca.length === 1 ? " CACHÊ" : " CACHÊS") : "") + "</h3>" + falta +
        (cs.length ? corta(cs, "ev" + x.id, 6).map(function (s) { var d = s.dados || {};
          return '<div class="cx-item" style="--c:#4C8DFF"><div class="cx-dia"><b>' + esc(d.data ? d.data.slice(8, 10) : "–") + "</b><span>" + (d.data ? MES[+d.data.slice(5, 7) - 1] + " " + esc(d.data.slice(2, 4)) : "") + '</span></div><div style="min-width:0">' +
            (k === "cliente" || fimDe(d) < hoje() ? "" : s.resposta === "sim" ? '<span class="cx-selo up">✓ CONFIRMOU PRESENÇA</span>' : s.resposta === "nao" ? '<span class="cx-selo dn">NÃO PODE</span>' : '<span class="cx-selo cz">AINDA NÃO RESPONDEU</span>') +
            "<h4>" + esc(d.nome || "Evento") + "</h4><small>" + quando(d) + (d.hora ? " · " + esc(d.hora) : "") + (d.local ? "<br>📍 " + esc(d.local) : "") + (d.montagem && d.montagem !== d.data ? "<br>Montagem: " + br(d.montagem) : "") + "</small></div></div>"; }).join("") + maisBt(cs, "ev" + x.id, 6)
          : (falta ? "" : '<div class="cx-vazio">' + (k === "parceiro" ? "Nenhum evento marcado. Em MINHAS CONEXÕES, toque em ESCOLHER OS EVENTOS." : k === "cliente" ? "Nenhum evento com este cliente." : "Nenhum evento com esta pessoa na equipe.<br>Em EVENTOS, escolha a equipe em que ela está.") + "</div>")) +
        (ca.length ? '<p style="margin:12px 0 8px"><b>CACHÊS QUE A PESSOA VÊ</b>' + (x.mostra_valor !== false ? "" : " (sem o valor)") + "</p>" + cachesHtml(ca, false, "ca" + x.id, 5) : "") + "</div>";
    }).join("");
  }
  function desenhar() {
    desenharConvite();
    if (!L) return;
    if (L.erro === "SEM_LOGIN") { $("cxAbas").innerHTML = ""; $("cxCorpo").innerHTML = vazio('Entre na sua Conta BW para usar as conexões.<br><br><a class="bw-btn pri" href="login.html?volta=' + encodeURIComponent("conexoes.html" + (TOKEN ? "?c=" + TOKEN : "")) + '">ENTRAR</a>'); return; }
    if (L.erro) { $("cxAbas").innerHTML = ""; $("cxCorpo").innerHTML = vazio(esc(BWConexoes.msg(L.erro)) + (L.erro === "INATIVO" ? "<br>Volte daqui a pouco." : "")); return; }
    if (!ABA) ABA = location.hash === "#mural" ? "mural" : location.hash === "#minhas" ? "minhas" : location.hash === "#envio" ? "envio" : (location.hash === "#comigo" || L.comigo.length || !L.minhas.length) ? "comigo" : "minhas";
    abas();
    if (ABA === "mural") { var bx = $("cxCorpo"); if (!bx.firstElementChild || bx.firstElementChild.id !== "cxMural") { bx.innerHTML = '<div id="cxMural"><div class="cx-cx cx-vazio">Carregando o mural…</div></div>'; }
      var mb = $("cxMural"); if (window.BWMural) BWMural.rodada(true).then(function (r) { if (ABA === "mural" && $("cxMural") === mb) { BWMural.desenhar(mb, r); abas(); } }); else mb.innerHTML = vazio("O mural não carregou. Recarregue a página."); return; }
    $("cxCorpo").innerHTML = ABA === "minhas" ? minhas() : ABA === "envio" ? envio() : comigo();
    if (ABA === "comigo") { BWConexoes.marcarVistos(); }
  }
  async function carregar() { L = await BWConexoes.rodada(true) || L || { erro: "SEM_LOGIN", minhas: [], comigo: [] }; desenhar(); }
  async function olharConvite() {
    if (!TOKEN) return;
    try { var c = await BWConexoes.ver(TOKEN); CONVITE = c || { erro: "CONVITE_INVALIDO" }; }
    catch (e) { CONVITE = { erro: e.message === "SEM_LOGIN" ? "SEM_LOGIN" : e.message }; }
    if (L && L.erro === "SEM_LOGIN") CONVITE = { erro: "SEM_LOGIN" };
    desenharConvite();
  }
  function limparEndereco() { TOKEN = ""; CONVITE = null; try { localStorage.removeItem("ui_conexao_convite"); } catch (e) {} try { history.replaceState(null, "", "conexoes.html"); } catch (e) {} }

  /* 11/12: o sino autorizou trabalho ou lançou cachê → redesenha sem ir ao servidor */
  window.addEventListener("bw-conexoes", function (ev) { if (!ev.detail && L && !L.erro && ABA !== "mural") desenhar(); });
  window.addEventListener("bw-mural", function () { if (L && !L.erro) abas(); });
  document.addEventListener("click", async function (ev) {
    var lc = ev.target.closest("#cxCorpo [data-cxlanc]");
    if (lc) { var inp = document.querySelector('#cxCorpo [data-cxval="' + lc.dataset.cxlanc + '"]');
      try { var r = BWConexoes.lancarCache(lc.dataset.cxlanc, lc.dataset.onde, inp ? inp.value : null);
        if (r === "parecido") { var pa = BWConexoes.parecidoDe(lc.dataset.cxlanc);
          if (confirm('Você já lançou "' + pa.desc + '" · ' + rs(pa.valor) + (pa.data ? " em " + br(pa.data.slice(0, 10)) : "") + '.\n\nÉ este cachê? OK = ligar a este lançamento (não duplica). Cancelar = lançar outro.')) { BWConexoes.ligarCache(lc.dataset.cxlanc); aviso("✓ Ligado ao lançamento que você já tinha"); desenhar(); return; }
          r = BWConexoes.lancarCache(lc.dataset.cxlanc, lc.dataset.onde, inp ? inp.value : null, true); }
        aviso(r === "ja" ? "Já estava lançado" : "✓ Lançado em " + (lc.dataset.onde === "pj" ? "Minha empresa" : "Minha casa")); desenhar(); }
      catch (e) { if (e.message === "SEM_VALOR") { aviso("Digite o valor recebido", 1); if (inp) inp.focus(); } else aviso("Não deu para lançar", 1); } return; }
    var mv = ev.target.closest("#cxCorpo [data-cxmov]"); if (mv) { BWConexoes.moverLanc(mv.dataset.cxmov, mv.dataset.onde); aviso("✓ Movido para " + (mv.dataset.onde === "pj" ? "Minha empresa" : "Minha casa")); desenhar(); return; }
    var df = ev.target.closest("#cxCorpo [data-cxdesf]"); if (df) { if (!confirm("Tirar este cachê das suas contas?")) return; var rr = BWConexoes.desfazerLanc(df.dataset.cxdesf); aviso(rr === "desligado" ? "✓ Desligado (o seu lançamento continua)" : "✓ Lançamento tirado"); desenhar(); return; }
    var rc = ev.target.closest("#cxCorpo [data-cxrec]"); if (rc) { var sim = rc.dataset.cxrec === "sim";
      if (!sim && !confirm("Avisar a empresa que você ainda não recebeu este cachê?")) return;
      BWConexoes.confirmar(rc.dataset.id, sim).then(function () { aviso(sim ? "✓ A empresa vê que você recebeu" : "Avisamos a empresa"); desenhar(); }); return; }
    var b = ev.target.closest("[data-aba],[data-f],[data-cx],[data-resp],[data-mais],[data-ftipo],[data-ano]"); if (!b) return;
    if (b.dataset.mais) { MAIS[b.dataset.mais] = 1; desenhar(); return; }
    if (b.dataset.ano) { ANO = b.dataset.ano; desenhar(); return; }
    if (b.dataset.ftipo) { FTIPO = b.dataset.ftipo; desenharConvite(); return; }
    if (b.dataset.aba) { ABA = b.dataset.aba; desenhar(); return; }
    if ("f" in b.dataset) { FILTRO = b.dataset.f; desenhar(); return; }
    if (b.dataset.resp) { b.disabled = true;
      try { await BWConexoes.responder(b.dataset.id, b.dataset.resp); if (b.dataset.resp === "nao") aviso("Avisamos que você não pode"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); b.disabled = false; } return; }
    var a = b.dataset.cx;
    if (a === "fecharConvite") { limparEndereco(); desenhar(); }
    else if (a === "fecharForm") { FORM = false; desenhar(); }
    else if (a === "fecharFeito") { FEITO = null; desenhar(); }
    else if (a === "copiar") { try { await navigator.clipboard.writeText(b.dataset.l); aviso("✓ Link copiado"); } catch (e) { aviso("Segure o link para copiar", 1); } }
    else if (a === "enviar") { try { await navigator.share({ text: "Convite para conectar com a minha conta na Brightway", url: b.dataset.l }); } catch (e) {} }
    else if (a === "aceitar") { b.disabled = true;
      try { await BWConexoes.aceitar(TOKEN); limparEndereco(); ABA = "comigo"; aviso("✓ Conexão aceita"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); CONVITE = { erro: e.message }; desenharConvite(); } }
    else if (a === "evs") { EVS = EVS === b.dataset.id ? "" : b.dataset.id; desenhar(); }
    else if (a === "gerar") {
      var s = $("cxColab"), campo = $("cxNome"), col = null, nome = "", lig = "";
      if (FTIPO === "equipe") { col = s && s.value ? ler("neg_equipe_colaboradores").filter(function (c) { return String(c.id) === s.value; })[0] : null; nome = col ? col.nome : (campo.value || "").trim(); lig = col ? col.id : ""; }
      else if (FTIPO === "cliente") { nome = s && s.value ? s.value : (campo.value || "").trim(); lig = nome.slice(0, 60); }
      else nome = (campo.value || "").trim();
      if (!nome) { aviso("Escreva o nome", 1); return; }
      if (!$("cxMeu").value.trim()) { aviso("Escreva como você aparece", 1); return; }
      b.disabled = true;
      try { var r = await BWConexoes.convidar({ tipo: FTIPO, nome: nome, colabId: lig, nomeDono: $("cxMeu").value, mostraValor: !$("cxValor") || $("cxValor").checked }); FORM = false; FEITO = { link: r.link, nome: nome }; ABA = "minhas"; await carregar(); }
      catch (e) { aviso(BWConexoes.msg(e.message), 1); b.disabled = false; }
    }
    else if (a === "desconectar") {
      if (!confirm("Desconectar de " + (b.dataset.n || "esta pessoa") + "?\n\nOs eventos e cachês compartilhados por esta conexão somem para os dois lados. Nada das contas é apagado.")) return;
      try { await BWConexoes.desconectar(b.dataset.id); aviso("Conexão desfeita"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); }
    }
  });
  document.addEventListener("change", async function (ev) {
    var t = ev.target;
    if (t.id === "cxNaAgenda") { try { localStorage.setItem("ui_conexoes_agenda", t.checked ? "1" : "0"); } catch (e) {} aviso(t.checked ? "Na sua agenda" : "Fora da sua agenda"); return; }
    if (t.dataset && t.dataset.valor) { try { await BWConexoes.mudar(t.dataset.valor, { mostraValor: t.checked }); aviso(t.checked ? "✓ Mostra o valor" : "✓ Sem o valor"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); } return; }
    if (t.dataset && t.dataset.parc) {
      var l = ler("neg_eventos"), e = l.filter(function (y) { return y && String(y.id) === t.dataset.ev; })[0]; if (!e) return;
      var ps = (e.parceiros || []).map(String).filter(function (q) { return q !== t.dataset.parc; }); if (t.checked) ps.push(t.dataset.parc); e.parceiros = ps; e._ed = Date.now();
      gravar("neg_eventos", l); aviso(t.checked ? "✓ Dividido com o parceiro" : "Tirado do parceiro"); L = await BWConexoes.rodada(true) || L; abas(); return; }
    if (t.dataset && t.dataset.colab) { try { await BWConexoes.mudar(t.dataset.colab, { colabId: t.value }); aviso("✓ Salvo"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); } }
  });
  $("cxConvidar").onclick = function () { if (L && L.erro) { aviso(BWConexoes.msg(L.erro), 1); return; } FORM = true; FEITO = null; desenhar(); var f = $("cxForm"); if (f) f.scrollIntoView({ block: "nearest", behavior: "smooth" }); };

  function comecar() { if (!window.BWSync || !window.BWConexoes) { setTimeout(comecar, 150); return; } desenharConvite(); carregar().then(olharConvite); }
  comecar();
  window.BWConexoesPagina = { recarregar: carregar };
})();
