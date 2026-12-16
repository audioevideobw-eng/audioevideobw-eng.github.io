/* 10/12 (dono, print do iPhone): na página principal, 4 LUGARES DE APP no pé do quadro do robô. Cada lugar começa vazio (＋);
   a pessoa toca, escolhe o app e ele fica ali como botão de acesso rápido. Tocar no app abre; o lápis (ou segurar / botão direito) troca ou tira.
   A escolha é do APARELHO (ui_home_apps) — nada vai para a conta nem sai do aparelho. Só mostra apps instalados (BWApps). */
(function () {
  "use strict";
  if (window.__bwHomeApps) return; window.__bwHomeApps = 1;
  var CHAVE = "ui_home_apps", N = 6, palco, fila, topo, folha, alvo = -1;   /* 0–3 no pé do quadro; 4 e 5 nos cantos de cima (onde ficavam as agendas) */
  function ler() { try { var v = JSON.parse(localStorage.getItem(CHAVE) || "[]"); if (!Array.isArray(v)) v = []; while (v.length < N) v.push(""); return v.slice(0, N); } catch (e) { return ["", "", "", "", "", ""]; } }
  function gravar(v) { try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) { } }
  /* 10/12 (dono): além dos apps, cada ÁREA da plataforma pode virar atalho (agenda, novo lançamento, colaboradores, orçamentos…).
     Área nova = UMA linha aqui: id "a:…", nome, o que faz, grupo, página (ou ação) e o desenho. Empresa azul, casa verde (regra 116). */
  var PJ = ["#4C8DFF", "#1B3F9E"], PF = ["#2FD08A", "#0B6E46"], GE = ["#8A94AD", "#3A4560"];
  var CAL = '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>';
  var AREAS = [
    { id: "a:agpj", n: "AGENDA EMPRESA", s: "Próximos 7 dias da empresa", g: "pj", agenda: "pj", i: CAL },
    { id: "a:lancpjnovo", n: "NOVO LANÇ. PJ", s: "Lançar gasto, recebimento ou cachê da empresa", g: "pj", h: "lancamentos.html?a=pj&novo=1", i: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' },
    { id: "a:lancpj", n: "LANÇAMENTOS PJ", s: "Lista dos lançamentos da empresa", g: "pj", h: "lancamentos.html?a=pj", i: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>' },
    { id: "a:painelpj", n: "PAINEL PJ", s: "Painel financeiro da empresa", g: "pj", h: "financeiro-painel.html?a=pj", i: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>' },
    { id: "a:indicadores", n: "INDICADORES", s: "Lucro, margem e ponto de equilíbrio", g: "pj", h: "indicadores.html", i: '<path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l4-6"/><circle cx="12" cy="16" r="1.2"/>' },
    { id: "a:evnovo", n: "NOVO EVENTO", s: "Cadastrar um evento com a data de hoje", g: "pj", evento: 1, h: "eventos.html", i: CAL + '<path d="M12 13v5M9.5 15.5h5"/>' },
    { id: "a:eventos", n: "EVENTOS", s: "Lista e dossiê dos eventos", g: "pj", h: "eventos.html", i: '<path d="M12 3l2.6 5.6 6 .7-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.7z"/>' },
    { id: "a:colab", n: "COLABORADOR", s: "Cadastro de colaboradores", g: "pj", h: "equipe.html#eqColabBox", i: '<circle cx="10" cy="8" r="4"/><path d="M2 21a8 8 0 0 1 16 0M19 8v6M16 11h6"/>' },
    { id: "a:equipe", n: "GESTÃO PESSOAS", s: "Equipes de trabalho", g: "pj", h: "equipe.html", i: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 5 6"/>' },
    { id: "a:cnpj", n: "MEU CNPJ", s: "Dados da empresa, Pix e conta para enviar", g: "pj", h: "cnpj.html", i: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3M14 10h4.5M14 13.5h3"/>' },
    { id: "a:orcs", n: "ORÇAMENTOS", s: "Gerador de orçamento e recibos", g: "pj", h: "propostas.html", i: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>' },
    { id: "a:contato", n: "NOVO CONTATO", s: "Cadastrar um cliente no funil", g: "pj", h: "captacao.html?novo=1", i: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 6h5M17 10h5M17 14h3"/>' },
    { id: "a:funil", n: "FUNIL", s: "Funil de clientes", g: "pj", h: "captacao.html", i: '<path d="M3 4h18l-7 8v7l-4 2v-9z"/>' },
    { id: "a:leitor", n: "LER CONTA", s: "Ler conta ou comprovante pela foto", g: "pj", h: "leitor.html", i: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 9v6M10 9v6M13 9v6M16 9v6"/>' },
    { id: "a:agpf", n: "AGENDA CASA", s: "Próximos 7 dias da casa", g: "pf", agenda: "pf", i: CAL },
    { id: "a:lancpfnovo", n: "NOVO LANÇ. PF", s: "Lançar gasto, recebimento ou conta da casa", g: "pf", h: "lancamentos.html?a=pf&novo=1", i: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>' },
    { id: "a:lancpf", n: "LANÇAMENTOS PF", s: "Lista dos lançamentos da casa", g: "pf", h: "lancamentos.html?a=pf", i: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>' },
    { id: "a:painelpf", n: "PAINEL PF", s: "Painel financeiro da casa", g: "pf", h: "financeiro-painel.html?a=pf", i: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>' },
    { id: "a:contas", n: "CONTAS A PAGAR", s: "Contas da casa", g: "pf", h: "contas.html", i: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>' },
    { id: "a:orcfam", n: "ORÇ. FAMILIAR", s: "Orçamento da casa", g: "pf", h: "orcamento.html", i: '<path d="M3 11l9-7 9 7M5 10v10h14V10"/><path d="M12 13v5M10 15h4"/>' },
    { id: "a:reserva", n: "RESERVA", s: "Reserva de emergência", g: "pf", h: "reserva.html", i: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>' },
    { id: "a:invest", n: "INVESTIMENTOS", s: "Painel de investimentos", g: "pf", h: "investimentos-painel.html", i: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>' },
    { id: "a:hub", n: "BW HUB PRO", s: "Todos os apps", g: "ge", h: "central.html", i: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>' },
    { id: "a:tutoriais", n: "TUTORIAIS", s: "Passo a passo das ferramentas", g: "ge", h: "tutoriais.html", i: '<circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/>' },
    { id: "a:config", n: "CONFIGURAÇÕES", s: "Meus dados, aparência e assistente", g: "ge", h: "config.html", i: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>' }
  ];
  var GR = { pj: ["MINHA EMPRESA", PJ], pf: ["MINHA CASA", PF], ge: ["GERAL", GE] }, AREA = {}; AREAS.forEach(function (x) { AREA[x.id] = x; });
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function hojeLocal() { var d = new Date(); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }   /* data LOCAL (regra 29) */
  /* devolve o atalho pronto para desenhar: app do catálogo (id simples) ou área ("a:…"); null = não existe ou o app dele não está instalado */
  function app(id) {
    var A = window.BWApps; if (!A || !id) return null;
    if (id.indexOf("a:") === 0) {
      var x = AREA[id]; if (!x) return null;
      var pg = (x.h || "").split(/[.?#]/)[0], dono = pg && A.appDaPagina(pg); if (dono && !A.instalado(dono.id)) return null;
      var c = GR[x.g][1];
      return { id: id, nome: x.n, sub: x.s, cor: c[0], cor2: c[1], href: x.evento ? "eventos.html?novo=" + hojeLocal() : x.h, agenda: x.agenda || "",
        svg: '<svg class="bwa-ico" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + x.i + '</g></svg>' };
    }
    var a = A.porId(id); if (!a || !a.p || !a.p.length || !A.instalado(id)) return null;
    return { id: id, nome: a.nome, sub: a.sub, cor: a.cor, cor2: a.cor2, href: a.p[0] + ".html", agenda: "", svg: A.glifo(a) };
  }
  function curto(a) { return String(a.nome || "").replace(/^BW\s+(?!HUB)/, ""); }
  function tile(a) { return '<span class="hat-ico" style="background:linear-gradient(145deg,' + a.cor + ',' + a.cor2 + ')">' + a.svg + '</span>'; }
  function desenhar() {
    var v = ler(); fila.textContent = ""; topo.textContent = "";
    for (var i = 0; i < N; i++) (function (i) {
      var a = app(v[i]), el;
      if (a) {
        el = document.createElement("a"); el.className = "hat-app"; el.href = a.href || "#"; el.title = a.nome + " — " + a.sub + " (segure para trocar ou tirar)";
        el.innerHTML = tile(a) + '<span class="hat-n"></span>';   /* dono 10/12: sem lápis — SEGURAR (ou botão direito) troca ou tira */
        el.querySelector(".hat-n").textContent = curto(a);
        el.addEventListener("contextmenu", function (e) { e.preventDefault(); escolher(i); });
        var t = 0, seg = false;
        el.addEventListener("pointerdown", function () { seg = false; clearTimeout(t); t = setTimeout(function () { seg = true; escolher(i); }, 550); });
        ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { el.addEventListener(n, function () { clearTimeout(t); }); });
        el.addEventListener("click", function (e) {
          if (seg) { e.preventDefault(); seg = false; return; }
          if (a.agenda && window.BWHomeAgenda) { e.preventDefault(); e.stopPropagation(); window.BWHomeAgenda.abrir(a.agenda, el); }   /* agenda: abre a folha dos 7 dias acima do atalho */
        });
        if (a.agenda && window.BWHomeAgenda) { var n = window.BWHomeAgenda.hoje(a.agenda); if (n) { var bd = document.createElement("i"); bd.className = "hat-b"; bd.textContent = String(n); el.appendChild(bd); el.title += " — " + n + " para hoje"; } }
      } else {
        el = document.createElement("button"); el.type = "button"; el.className = "hat-app hat-vazio"; el.setAttribute("aria-label", "Escolher um atalho para este lugar");
        el.innerHTML = '<span class="hat-ico">＋</span>';   /* dono: vazio = só a área apagada */
        el.addEventListener("click", function (e) { e.stopPropagation(); escolher(i); });
      }
      el.setAttribute("data-hat", String(i));
      el.addEventListener("pointerdown", function (e) { e.stopPropagation(); });   /* não vira "passar para o lado" do palco */
      if (i >= 4) el.classList.add(i === 4 ? "hat-ce" : "hat-cd");
      (i < 4 ? fila : topo).appendChild(el);
    })(i);
  }
  function fechar() { if (folha) folha.classList.remove("on"); alvo = -1; }
  function escolher(i) {
    var A = window.BWApps; if (!A) return;
    if (!folha) {
      folha = document.createElement("div"); folha.className = "hat-folha"; folha.setAttribute("role", "dialog"); folha.setAttribute("aria-label", "Escolher atalho");
      folha.addEventListener("click", function (e) { if (e.target === folha) fechar(); });
      document.body.appendChild(folha);
    }
    alvo = i; var v = ler(), usados = {}; v.forEach(function (id, k) { if (id && k !== i) usados[id] = 1; });
    var cx = document.createElement("div"); cx.className = "hat-cx";
    cx.innerHTML = '<div class="hat-cab"><b>' + (v[i] ? 'TROCAR OU TIRAR' : 'ESCOLHA O ATALHO') + '</b><small>Um app ou uma área. Fica como botão na página principal (lugar ' + (i + 1) + ' de ' + N + ').</small><button type="button" class="hat-x" aria-label="Fechar">✕</button></div>' +
      (v[i] ? '<button type="button" class="hat-tirar">🗑 TIRAR ESTE ATALHO</button><div class="hat-sec">OU TROCAR POR OUTRO</div>' : "") + '<div class="hat-rola"></div>';
    var rola = cx.querySelector(".hat-rola");
    function secao(tit, ids) {
      var its = ids.map(app).filter(function (a) { return a && !usados[a.id]; }); if (!its.length) return;
      var h = document.createElement("div"); h.className = "hat-sec"; h.textContent = tit; rola.appendChild(h);
      var g = document.createElement("div"); g.className = "hat-grade"; rola.appendChild(g);
      its.forEach(function (a) {
        var b = document.createElement("button"); b.type = "button"; b.className = "hat-op" + (v[i] === a.id ? " sel" : ""); b.setAttribute("data-hat-id", a.id); b.title = a.sub;
        b.innerHTML = tile(a) + '<span class="hat-n"></span>'; b.querySelector(".hat-n").textContent = curto(a);
        b.onclick = function () { var w = ler(); w[alvo] = a.id; gravar(w); fechar(); desenhar(); };
        g.appendChild(b);
      });
    }
    ["pj", "pf", "ge"].forEach(function (g) { secao(GR[g][0], AREAS.filter(function (x) { return x.g === g; }).map(function (x) { return x.id; })); });
    secao("APPS", A.APPS.map(function (x) { return x.id; }));
    cx.querySelector(".hat-x").onclick = fechar;
    var t = cx.querySelector(".hat-tirar"); if (t) t.onclick = function () { var w = ler(); w[alvo] = ""; gravar(w); fechar(); desenhar(); };
    folha.textContent = ""; folha.appendChild(cx);
    requestAnimationFrame(function () { folha.classList.add("on"); });
  }
  function montar() {
    palco = document.getElementById("hubPalco"); if (!palco || !window.BWApps) return;
    fila = document.createElement("div"); fila.className = "hat-fila"; fila.setAttribute("aria-label", "Meus apps de acesso rápido");
    palco.appendChild(fila);
    topo = document.createElement("div"); topo.className = "hat-topo"; palco.appendChild(topo); palco.classList.add("hat-tem"); desenhar();
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && alvo >= 0) fechar(); });
    addEventListener("storage", function (e) { if (e.key === CHAVE || (window.BWApps && e.key === window.BWApps.CHAVE)) desenhar(); });
    addEventListener("bw-dados", desenhar); setTimeout(desenhar, 1700);   /* contagem da agenda depois da sincronia */
  }
  function esperar(n) { if (window.BWApps || n <= 0) return montar(); setTimeout(function () { esperar(n - 1); }, 150); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { esperar(30); }); else esperar(30);
})();
