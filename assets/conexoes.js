/* CONEXÕES (10/12/2026) — a página: convidar, aceitar, ver o que chegou (todas as empresas ou uma) e conferir o que eu compartilho.
   Tudo o que vem de OUTRA conta entra na tela por esc() (regra 292). Os dados vêm do assets/bw-conexoes.js. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var L = null, ABA = "", FILTRO = "", TOKEN = new URLSearchParams(location.search).get("c") || "", CONVITE = null, FORM = false, FEITO = null;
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
  function desenharConvite() {
    var cx = $("cxConvite"); if (!TOKEN && !FORM && !FEITO) { cx.innerHTML = ""; return; }
    var h = "";
    if (TOKEN) {
      if (!CONVITE) h += '<div class="cx-cx"><h3>CONVITE</h3><p>Conferindo o convite…</p></div>';
      else if (CONVITE.erro === "SEM_LOGIN") h += '<div class="cx-cx"><h3>VOCÊ RECEBEU UM CONVITE</h3><p>Entre na sua Conta BW (ou crie uma, é grátis) para ver quem convidou e aceitar.</p><div class="cx-acoes"><a class="bw-btn pri" href="login.html?volta=' + encodeURIComponent("conexoes.html?c=" + TOKEN) + '">ENTRAR NA MINHA CONTA</a></div></div>';
      else if (CONVITE.erro) h += '<div class="cx-cx"><h3>CONVITE</h3><p>' + esc(BWConexoes.msg(CONVITE.erro)) + '</p><div class="cx-acoes"><button class="bw-btn" type="button" data-cx="fecharConvite">FECHAR</button></div></div>';
      else if (CONVITE.meu) h += '<div class="cx-cx"><h3>ESTE CONVITE É SEU</h3><p>Mande o link para a outra pessoa abrir na conta dela.</p><div class="cx-acoes"><button class="bw-btn" type="button" data-cx="fecharConvite">FECHAR</button></div></div>';
      else if (CONVITE.status !== "pendente" || CONVITE.vencido) h += '<div class="cx-cx"><h3>CONVITE</h3><p>' + esc(BWConexoes.msg("CONVITE_USADO")) + '</p><div class="cx-acoes"><button class="bw-btn" type="button" data-cx="fecharConvite">FECHAR</button></div></div>';
      else h += '<div class="cx-cx" style="border-color:var(--m-dest,#FFB547)"><h3>VOCÊ RECEBEU UM CONVITE</h3>' +
        '<p><b>' + esc(CONVITE.nome_dono) + '</b>' + (CONVITE.email_dono ? ' (' + esc(CONVITE.email_dono) + ')' : '') + ' quer conectar você como <b>EQUIPE</b>.</p>' +
        '<div class="cx-duas"><div class="cx-sim"><p><b>O que você passa a ver</b></p><ul class="cx-lista"><li>Os eventos em que te escalarem: nome, datas, local, montagem e horário</li><li>Depois: o seu cachê, a receber e recebido</li></ul></div>' +
        '<div class="cx-nao"><p><b>O que ninguém vê de você</b></p><ul class="cx-lista"><li>Nada da sua conta: lançamentos, clientes, agenda e eventos continuam só seus</li><li>Quem convidou vê o seu e-mail e se você confirmou presença</li></ul></div></div>' +
        '<div class="cx-acoes"><button class="bw-btn pri" type="button" data-cx="aceitar" data-bw-salvar>✓ ACEITAR A CONEXÃO</button><button class="bw-btn" type="button" data-cx="fecharConvite">AGORA NÃO</button></div></div>';
    }
    if (FORM) {
      var colabs = ler("neg_equipe_colaboradores").filter(function (c) { return c && c.nome; });
      h += '<div class="cx-cx" id="cxForm"><h3>CONVIDAR PARA A EQUIPE</h3>' +
        '<div class="cx-duas"><label class="cx-campo"><span>Quem é (da sua Gestão de pessoas)</span><select id="cxColab">' +
        colabs.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.nome) + '</option>'; }).join("") + '<option value="">Outra pessoa (digitar o nome)</option></select></label>' +
        '<label class="cx-campo" id="cxNomeCx"' + (colabs.length ? ' hidden' : '') + '><span>Nome da pessoa</span><input id="cxNome" maxlength="80" autocomplete="off"></label>' +
        '<label class="cx-campo"><span>Como você aparece para ela</span><input id="cxMeu" maxlength="80" autocomplete="off" value="' + esc(nomeMeu()) + '" placeholder="Nome da sua empresa"></label></div>' +
        '<p>Ela só vai ver os eventos em que estiver escalada (pela <b>equipe</b> do evento). Sem colaborador escolhido, a conexão fica pronta e você liga depois.</p>' +
        '<div class="cx-acoes"><button class="bw-btn pri" type="button" data-cx="gerar">GERAR O CONVITE</button><button class="bw-btn" type="button" data-cx="fecharForm">CANCELAR</button></div></div>';
    }
    if (FEITO) {
      h += '<div class="cx-cx" style="border-color:#22C55E"><h3>CONVITE PRONTO' + (FEITO.nome ? ' · ' + esc(FEITO.nome.toUpperCase()) : '') + '</h3><p>Mande este link para a pessoa. Ela abre, entra na conta dela e aceita. Vale por 30 dias e só pode ser usado uma vez.</p>' +
        '<div class="cx-link" id="cxLink">' + esc(FEITO.link) + '</div>' +
        '<div class="cx-acoes"><button class="bw-btn pri" type="button" data-cx="copiar" data-l="' + esc(FEITO.link) + '">⧉ COPIAR</button>' + (navigator.share ? '<button class="bw-btn" type="button" data-cx="enviar" data-l="' + esc(FEITO.link) + '">↗ COMPARTILHAR</button>' : '') +
        '<a class="bw-btn" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("Convite para a minha equipe na Brightway: " + FEITO.link) + '">WHATSAPP</a><button class="bw-btn" type="button" data-cx="fecharFeito">FECHAR</button></div></div>';
    }
    cx.innerHTML = h;
    var s = $("cxColab"); if (s) s.onchange = function () { $("cxNomeCx").hidden = !!s.value; };
  }

  /* ---------- abas ---------- */
  function abas() {
    var n = BWConexoes.novos(), pend = L ? L.minhas.filter(function (x) { return x.status === "pendente"; }).length : 0;
    var A = [["comigo", "COMPARTILHADO COMIGO", n], ["minhas", "MINHAS CONEXÕES", 0], ["envio", "O QUE EU COMPARTILHO", 0]];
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
    var resp = i.resposta === "sim" ? '<span class="cx-selo up">✓ VOCÊ CONFIRMOU</span>' : i.resposta === "nao" ? '<span class="cx-selo dn">VOCÊ NÃO PODE</span>' : (passou ? "" : '<span class="cx-selo mid">AGUARDA A SUA RESPOSTA</span>');
    return '<div class="cx-item" style="--c:' + esc(i.cor) + '" data-bw-card="' + esc(i.id) + '"><div class="cx-dia"><b>' + esc(dia) + "</b><span>" + mes + "</span></div><div style=\"min-width:0\">" +
      '<span class="cx-selo">' + esc(i.empresa) + "</span>" + resp + (conflito ? '<span class="cx-selo dn">⚠ ' + esc(conflito) + "</span>" : "") +
      "<h4>" + esc(d.nome || "Trabalho") + "</h4><small>" + linhas.join("<br>") + "</small>" +
      (passou ? "" : '<div class="cx-acoes">' + (i.resposta !== "sim" ? '<button class="bw-btn pri" type="button" data-resp="sim" data-id="' + esc(i.id) + '" data-bw-status="ok" data-bw-msg="Presença confirmada" data-bw-id="' + esc(i.id) + '">✓ CONFIRMO PRESENÇA</button>' : "") +
        (i.resposta !== "nao" ? '<button class="bw-btn" type="button" data-resp="nao" data-id="' + esc(i.id) + '">✕ NÃO POSSO</button>' : "") + "</div>") + "</div></div>";
  }
  function conflitoDe(i, todos) {
    var d = i.dados || {}; if (!d.data || i.resposta === "nao") return "";
    var outro = todos.filter(function (o) { return o.id !== i.id && o.conexao !== i.conexao && o.resposta !== "nao" && cruza(d, o.dados || {}); })[0];
    if (outro) return "mesmo dia de " + outro.empresa;
    var meu = ler("neg_eventos").filter(function (e) { return e && e.data && !/cancel/i.test(e.status || "") && cruza(d, e); })[0];
    return meu ? "mesmo dia de um evento seu" : "";
  }
  function comigo() {
    var c = BWConexoes.cache(), itens = c.itens.filter(function (i) { return i.tipo === "evento"; }), ativas = L.comigo.filter(function (x) { return x.status === "ativa"; });
    if (!ativas.length) return vazio("Ninguém conectou você ainda.<br>Quando uma empresa te convidar e você aceitar, os trabalhos em que te escalarem aparecem aqui.");
    if (FILTRO && !ativas.some(function (x) { return x.id === FILTRO; })) FILTRO = "";
    var h = '<div class="cx-chips"><button class="bw-btn' + (!FILTRO ? " sel" : "") + '" type="button" data-f="">TODAS (' + itens.length + ")</button>" +
      ativas.map(function (x, k) { var n = itens.filter(function (i) { return i.conexao === x.id; }).length; return '<button class="bw-btn' + (FILTRO === x.id ? " sel" : "") + '" style="--c:' + BWConexoes.CORES[k % 8] + '" type="button" data-f="' + esc(x.id) + '">' + esc(x.nome_dono) + " (" + n + ")</button>"; }).join("") + "</div>";
    var lista = itens.filter(function (i) { return !FILTRO || i.conexao === FILTRO; }).sort(function (a, b) { return String(a.dados.data).localeCompare(String(b.dados.data)); });
    var prox = lista.filter(function (i) { return fimDe(i.dados) >= hoje(); }), antes = lista.filter(function (i) { return fimDe(i.dados) < hoje(); }).reverse().slice(0, 8);
    h += '<div class="cx-cx"><h3>PRÓXIMOS TRABALHOS</h3>' + (prox.length ? prox.map(function (i) { return itemHtml(i, conflitoDe(i, itens)); }).join("") : '<div class="cx-vazio">Nenhum trabalho marcado por enquanto.</div>') +
      '<label class="cx-ck" style="margin-top:12px"><input type="checkbox" id="cxNaAgenda"' + (lerUi("ui_conexoes_agenda", 1) !== 0 ? " checked" : "") + '> Mostrar estes trabalhos na minha agenda (camada à parte; não mexe nos meus eventos nem nas minhas contas)</label></div>';
    if (antes.length) h += '<div class="cx-cx"><h3>JÁ PASSARAM</h3>' + antes.map(function (i) { return itemHtml(i, ""); }).join("") + "</div>";
    return h;
  }
  function minhas() {
    var colabs = ler("neg_equipe_colaboradores").filter(function (c) { return c && c.nome; }), h = "";
    if (L.minhas.length) h += '<div class="cx-cx"><h3>QUEM EU CONECTEI</h3>' + L.minhas.map(function (x) {
      var at = x.status === "ativa";
      return '<div class="cx-item" style="--c:' + (at ? "#22C55E" : "#F59E0B") + ';grid-template-columns:minmax(0,1fr)"><div style="min-width:0"><span class="cx-selo ' + (at ? "up" : "mid") + '">' + (at ? "CONECTADO" : "CONVITE ENVIADO") + '</span><span class="cx-selo cz">EQUIPE</span>' +
        "<h4>" + esc(x.nome_convidado || "Sem nome") + "</h4><small>" + (at ? "Aceito por " + esc(x.email_convidado || "conta BW") + " em " + br(String(x.aceito_em || "").slice(0, 10)) : "Aguardando a pessoa abrir o link e aceitar") + "</small>" +
        '<label class="cx-campo" style="margin:10px 0 0;max-width:340px"><span>Colaborador ligado (é por ele que o app sabe os eventos)</span><select data-colab="' + esc(x.id) + '"><option value="">Nenhum — não compartilha eventos</option>' +
        colabs.map(function (c) { return '<option value="' + esc(c.id) + '"' + (String(c.id) === String(x.colab_id) ? " selected" : "") + ">" + esc(c.nome) + "</option>"; }).join("") + "</select></label>" +
        '<div class="cx-acoes">' + (at ? "" : '<button class="bw-btn" type="button" data-cx="copiar" data-l="' + esc(BWConexoes.link(x.token)) + '">⧉ COPIAR O LINK</button>') +
        '<button class="bw-btn perigo" type="button" data-cx="desconectar" data-id="' + esc(x.id) + '" data-n="' + esc(x.nome_convidado) + '">' + (at ? "DESCONECTAR" : "CANCELAR O CONVITE") + "</button></div></div></div>";
    }).join("") + "</div>";
    if (L.comigo.length) h += '<div class="cx-cx"><h3>QUEM ME CONECTOU</h3>' + L.comigo.map(function (x) {
      return '<div class="cx-item" style="--c:#4C8DFF;grid-template-columns:minmax(0,1fr)"><div style="min-width:0"><span class="cx-selo up">CONECTADO</span><span class="cx-selo cz">VOCÊ É DA EQUIPE</span><h4>' + esc(x.nome_dono) + "</h4><small>" + esc(x.email_dono || "") + " · desde " + br(String(x.aceito_em || "").slice(0, 10)) + "</small>" +
        '<div class="cx-acoes"><button class="bw-btn perigo" type="button" data-cx="desconectar" data-id="' + esc(x.id) + '" data-n="' + esc(x.nome_dono) + '">SAIR DESTA CONEXÃO</button></div></div></div>'; }).join("") + "</div>";
    if (!h) h = vazio("Você ainda não tem conexões.<br>Toque em <b>＋ CONVIDAR</b> para ligar alguém da sua equipe à conta dele.");
    return h;
  }
  function envio() {
    var ativas = L.minhas.filter(function (x) { return x.status === "ativa"; });
    var h = '<div class="cx-cx"><div class="cx-duas"><div class="cx-sim"><p><b>O que vai para a pessoa</b></p><ul class="cx-lista"><li>Nome do evento, datas, local, montagem, desmontagem, horário e situação</li><li>Só dos eventos em que ela está na equipe</li></ul></div>' +
      '<div class="cx-nao"><p><b>O que nunca vai</b></p><ul class="cx-lista"><li>Valor do contrato e o que o cliente pagou</li><li>Nome e dados do cliente, custos, lucro, cachê dos outros</li><li>Lançamentos, orçamentos, CRM, documentos e fotos</li></ul></div></div></div>';
    if (!ativas.length) return h + vazio("Nada compartilhado: você ainda não tem conexão aceita.");
    var todos = (L.cartoes || []).filter(function (s) { return s.dono === L.eu; });
    return h + ativas.map(function (x) {
      var cs = todos.filter(function (s) { return s.conexao === x.id; }).sort(function (a, b) { return String((a.dados || {}).data).localeCompare(String((b.dados || {}).data)); });
      return '<div class="cx-cx"><h3>' + esc((x.nome_convidado || "Sem nome").toUpperCase()) + " VÊ " + cs.length + (cs.length === 1 ? " EVENTO" : " EVENTOS") + "</h3>" +
        (x.colab_id ? "" : "<p>Sem colaborador ligado: escolha em MINHAS CONEXÕES para começar a compartilhar.</p>") +
        (cs.length ? cs.map(function (s) { var d = s.dados || {};
          return '<div class="cx-item" style="--c:#4C8DFF"><div class="cx-dia"><b>' + esc(d.data ? d.data.slice(8, 10) : "–") + "</b><span>" + (d.data ? MES[+d.data.slice(5, 7) - 1] : "") + '</span></div><div style="min-width:0">' +
            (s.resposta === "sim" ? '<span class="cx-selo up">✓ CONFIRMOU PRESENÇA</span>' : s.resposta === "nao" ? '<span class="cx-selo dn">NÃO PODE</span>' : '<span class="cx-selo cz">AINDA NÃO RESPONDEU</span>') +
            "<h4>" + esc(d.nome || "Evento") + "</h4><small>" + quando(d) + (d.hora ? " · " + esc(d.hora) : "") + (d.local ? "<br>📍 " + esc(d.local) : "") + (d.montagem && d.montagem !== d.data ? "<br>Montagem: " + br(d.montagem) : "") + "</small></div></div>"; }).join("")
          : (x.colab_id ? '<div class="cx-vazio">Nenhum evento com esta pessoa na equipe (de 30 dias atrás em diante).<br>Em EVENTOS, escolha a equipe em que ela está.</div>' : "")) + "</div>";
    }).join("");
  }
  function desenhar() {
    desenharConvite();
    if (!L) return;
    if (L.erro === "SEM_LOGIN") { $("cxAbas").innerHTML = ""; $("cxCorpo").innerHTML = vazio('Entre na sua Conta BW para usar as conexões.<br><br><a class="bw-btn pri" href="login.html?volta=' + encodeURIComponent("conexoes.html" + (TOKEN ? "?c=" + TOKEN : "")) + '">ENTRAR</a>'); return; }
    if (L.erro) { $("cxAbas").innerHTML = ""; $("cxCorpo").innerHTML = vazio(esc(BWConexoes.msg(L.erro)) + (L.erro === "INATIVO" ? "<br>Volte daqui a pouco." : "")); return; }
    if (!ABA) ABA = location.hash === "#minhas" ? "minhas" : location.hash === "#envio" ? "envio" : (location.hash === "#comigo" || L.comigo.length || !L.minhas.length) ? "comigo" : "minhas";
    abas();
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
  function limparEndereco() { TOKEN = ""; CONVITE = null; try { history.replaceState(null, "", "conexoes.html"); } catch (e) {} }

  document.addEventListener("click", async function (ev) {
    var b = ev.target.closest("[data-aba],[data-f],[data-cx],[data-resp]"); if (!b) return;
    if (b.dataset.aba) { ABA = b.dataset.aba; desenhar(); return; }
    if ("f" in b.dataset) { FILTRO = b.dataset.f; desenhar(); return; }
    if (b.dataset.resp) { b.disabled = true;
      try { await BWConexoes.responder(b.dataset.id, b.dataset.resp); if (b.dataset.resp === "nao") aviso("Avisamos que você não pode"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); b.disabled = false; } return; }
    var a = b.dataset.cx;
    if (a === "fecharConvite") { limparEndereco(); desenhar(); }
    else if (a === "fecharForm") { FORM = false; desenhar(); }
    else if (a === "fecharFeito") { FEITO = null; desenhar(); }
    else if (a === "copiar") { try { await navigator.clipboard.writeText(b.dataset.l); aviso("✓ Link copiado"); } catch (e) { aviso("Segure o link para copiar", 1); } }
    else if (a === "enviar") { try { await navigator.share({ text: "Convite para a minha equipe na Brightway", url: b.dataset.l }); } catch (e) {} }
    else if (a === "aceitar") { b.disabled = true;
      try { await BWConexoes.aceitar(TOKEN); limparEndereco(); ABA = "comigo"; aviso("✓ Conexão aceita"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); CONVITE = { erro: e.message }; desenharConvite(); } }
    else if (a === "gerar") {
      var s = $("cxColab"), col = s && s.value ? ler("neg_equipe_colaboradores").filter(function (c) { return String(c.id) === s.value; })[0] : null;
      var nome = col ? col.nome : ($("cxNome").value || "").trim();
      if (!nome) { aviso("Escreva o nome da pessoa", 1); return; }
      if (!$("cxMeu").value.trim()) { aviso("Escreva como você aparece para ela", 1); return; }
      b.disabled = true;
      try { var r = await BWConexoes.convidar({ nome: nome, colabId: col ? col.id : "", nomeDono: $("cxMeu").value }); FORM = false; FEITO = { link: r.link, nome: nome }; ABA = "minhas"; await carregar(); }
      catch (e) { aviso(BWConexoes.msg(e.message), 1); b.disabled = false; }
    }
    else if (a === "desconectar") {
      if (!confirm("Desconectar de " + (b.dataset.n || "esta pessoa") + "?\n\nOs eventos compartilhados por esta conexão somem para os dois lados. Nada das contas é apagado.")) return;
      try { await BWConexoes.desconectar(b.dataset.id); aviso("Conexão desfeita"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); }
    }
  });
  document.addEventListener("change", async function (ev) {
    var t = ev.target;
    if (t.id === "cxNaAgenda") { try { localStorage.setItem("ui_conexoes_agenda", t.checked ? "1" : "0"); } catch (e) {} aviso(t.checked ? "Na sua agenda" : "Fora da sua agenda"); return; }
    if (t.dataset && t.dataset.colab) { try { await BWConexoes.mudar(t.dataset.colab, { colabId: t.value }); aviso("✓ Salvo"); await carregar(); } catch (e) { aviso(BWConexoes.msg(e.message), 1); } }
  });
  $("cxConvidar").onclick = function () { if (L && L.erro) { aviso(BWConexoes.msg(L.erro), 1); return; } FORM = true; FEITO = null; desenhar(); var f = $("cxForm"); if (f) f.scrollIntoView({ block: "nearest", behavior: "smooth" }); };

  function comecar() { if (!window.BWSync || !window.BWConexoes) { setTimeout(comecar, 150); return; } desenharConvite(); carregar().then(olharConvite); }
  comecar();
  window.BWConexoesPagina = { recarregar: carregar };
})();
