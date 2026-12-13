/* REDES SOCIAIS — núcleo (13/12/2026, Claude; pedido do dono: página com os indicadores de Instagram, YouTube, TikTok e Facebook,
   banco de dados dos posts e o assistente preenchendo a partir do relatório colado).
   DADOS (na conta):
     mkt_redes — números do MÊS por rede (id "rd_AAAA-MM_rede"; a mesma lista que os Indicadores do CRM já usam): seguidores, alcance, views, interacoes
     mkt_posts — um registro por POST: rede, data, titulo, formato, link, views, alcance, curtidas, comentarios, compart, salvos
   PLANOS (dono, 13/12): FREE alimenta à mão na página; PRO cola o relatório e a IA preenche (lerRelatorio) — nada é gravado sem o ✓ LANÇAR.
   A IA recebe SÓ o texto colado; número que ela devolve e não está escrito no texto vem marcado "conferir". */
(function () {
  "use strict";
  var FN = "https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-ia", PUB = "sb_publishable_qJ2mIx1hcn_ZH75-yxJiDA_OI-EHyIU";
  var REDES = [
    { id: "Instagram", cor: "#E8508F", sig: "IG", formatos: ["Reels", "Carrossel", "Foto", "Story", "Live"] },
    { id: "YouTube", cor: "#FF5A4D", sig: "YT", formatos: ["Vídeo", "Short", "Live"] },
    { id: "TikTok", cor: "#2ED3C6", sig: "TK", formatos: ["Vídeo", "Fotos", "Live"] },
    { id: "Facebook", cor: "#4C8DFF", sig: "FB", formatos: ["Reels", "Vídeo", "Foto", "Texto", "Live"] }
  ];
  var COLAR_SO_PRO = true;   /* dono, 13/12: PRO cola o relatório e a IA preenche; FREE lança à mão. Liberar a todos = false aqui e REDES_SO_PRO no bw-agente.js */
  function podeColar() { return !COLAR_SO_PRO || window.__bwPlano === "pro"; }
  var NOMES = REDES.map(function (r) { return r.id; });
  var CAMPOS_POST = ["views", "alcance", "curtidas", "comentarios", "compart", "salvos"], CAMPOS_MES = ["seguidores", "alcance", "views", "interacoes"];

  function ler(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravar(k, v) {
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) { }
    try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); } catch (e) { return false; }
    try { window.dispatchEvent(new CustomEvent("bw-dados", { detail: { chave: k } })); } catch (e) { }
    return true;
  }
  function num(v) { if (typeof v === "number") return isFinite(v) ? v : 0; if (window.__bwNum) { var n = window.__bwNum(v); return isFinite(n) ? n : 0; }
    var s = String(v || "").replace(/[^\d,.-]/g, ""); if (s.indexOf(",") > -1) s = s.replace(/\./g, "").replace(",", "."); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ""); var x = parseFloat(s); return isFinite(x) ? x : 0; }
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }   /* data LOCAL (regra 29) */
  function hoje() { return ymd(new Date()); }
  function sa(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function redeDe(t) { var s = sa(t); if (/insta|\big\b|reels/.test(s)) return "Instagram"; if (/you ?tube|\byt\b|shorts?/.test(s)) return "YouTube"; if (/tik ?tok|\btk\b/.test(s)) return "TikTok"; if (/face|\bfb\b|meta\b/.test(s)) return "Facebook"; return ""; }
  function novoId() { return "ps_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function posts() { return ler("mkt_posts"); }
  function meses() { return ler("mkt_redes"); }
  function limparPost(p) {
    var o = { id: p.id || novoId(), rede: NOMES.indexOf(p.rede) > -1 ? p.rede : (redeDe(p.rede) || "Instagram"), data: /^\d{4}-\d\d-\d\d$/.test(p.data || "") ? p.data : hoje(),
      titulo: String(p.titulo || "").trim().slice(0, 140) || "Post sem título", formato: String(p.formato || "").trim().slice(0, 20), link: /^https?:\/\//i.test(p.link || "") ? String(p.link).trim().slice(0, 300) : "" };
    CAMPOS_POST.forEach(function (c) { var v = p[c]; o[c] = (v === "" || v == null) ? "" : Math.max(0, Math.round(num(v))); });
    return o;
  }
  function salvarPost(p) { var o = limparPost(p), l = posts().filter(function (x) { return x.id !== o.id; }); l.push(o); gravar("mkt_posts", l); return o; }
  function apagarPost(id) { gravar("mkt_posts", posts().filter(function (x) { return x.id !== id; })); }
  function idMes(mes, rede) { return "rd_" + mes + "_" + String(rede).toLowerCase(); }
  function salvarMes(m) {
    if (!/^\d{4}-\d\d$/.test(m.mes || "") || NOMES.indexOf(m.rede) < 0) return null;
    var id = idMes(m.mes, m.rede), l = meses(), ant = l.filter(function (x) { return x.id === id; })[0] || {};
    var o = { id: id, mes: m.mes, rede: m.rede };
    CAMPOS_MES.forEach(function (c) { var v = m[c]; o[c] = (v === "" || v == null) ? (ant[c] == null ? "" : ant[c]) : Math.max(0, Math.round(num(v))); });
    l = l.filter(function (x) { return x.id !== id; }); l.push(o); gravar("mkt_redes", l); return o;
  }
  function apagarMes(id) { gravar("mkt_redes", meses().filter(function (x) { return x.id !== id; })); }

  /* ---------- contas (puras: recebem os dados) ---------- */
  function engaj(p) { return num(p.curtidas) + num(p.comentarios) + num(p.compart) + num(p.salvos); }
  function base(p) { return num(p.alcance) || num(p.views); }
  function taxa(p) { var b = base(p); return b ? engaj(p) / b : null; }
  function periodo(qual, ref) {
    var f = ref ? new Date(ref + "T12:00:00") : new Date(), i = new Date(f);
    if (qual === "mes") i = new Date(f.getFullYear(), f.getMonth(), 1);
    else if (qual === "30") i.setDate(i.getDate() - 29);
    else if (qual === "90") i.setDate(i.getDate() - 89);
    else if (qual === "ano") i = new Date(f.getFullYear(), 0, 1);
    else return { ini: "0000-01-01", fim: "9999-12-31", qual: "tudo" };
    return { ini: ymd(i), fim: ymd(f), qual: qual };
  }
  function calcular(dados, op) {
    op = op || {}; var rede = op.rede || "", per = op.per || periodo("tudo");
    var ps = (dados.posts || []).filter(function (p) { return (!rede || p.rede === rede) && p.data >= per.ini && p.data <= per.fim; });
    var ms = (dados.meses || []).filter(function (m) { return (!rede || m.rede === rede) && NOMES.indexOf(m.rede) > -1; }).sort(function (a, b) { return a.mes.localeCompare(b.mes); });
    var mi = per.ini.slice(0, 7), mf = per.fim.slice(0, 7), msPer = ms.filter(function (m) { return m.mes >= mi && m.mes <= mf; });
    /* seguidores: último mês lançado de cada rede (até o fim do período) e o mês anterior dela */
    var seg = 0, segAnt = 0, temSeg = false, temAnt = false, porRede = {};
    NOMES.forEach(function (rd) {
      if (rede && rd !== rede) return;
      var dela = ms.filter(function (m) { return m.rede === rd && m.mes <= mf && num(m.seguidores) > 0; }), u = dela[dela.length - 1], a = dela[dela.length - 2];
      porRede[rd] = { seguidores: u ? num(u.seguidores) : 0, mes: u ? u.mes : "", cresc: (u && a && num(a.seguidores)) ? (num(u.seguidores) - num(a.seguidores)) / num(a.seguidores) : null,
        posts: ps.filter(function (p) { return p.rede === rd; }).length };
      if (u) { seg += num(u.seguidores); temSeg = true; if (a) { segAnt += num(a.seguidores); temAnt = true; } else segAnt += num(u.seguidores); }
    });
    function soma(l, c) { return l.reduce(function (s, x) { return s + num(x[c]); }, 0); }
    var doMes = { alcance: soma(msPer, "alcance"), views: soma(msPer, "views"), interacoes: soma(msPer, "interacoes") };
    var dosPosts = { alcance: soma(ps, "alcance"), views: soma(ps, "views"), interacoes: ps.reduce(function (s, p) { return s + engaj(p); }, 0) };
    function kpi(c) { return doMes[c] ? { v: doMes[c], fonte: "mes" } : { v: dosPosts[c], fonte: "posts" }; }
    var comTaxa = ps.filter(function (p) { return taxa(p) != null; });
    var taxaMedia = comTaxa.length ? comTaxa.reduce(function (s, p) { return s + taxa(p); }, 0) / comTaxa.length : null;
    /* por formato e por dia da semana */
    function grupo(chaveDe) { var g = {}; ps.forEach(function (p) { var k = chaveDe(p); if (!k) return; g[k] = g[k] || { k: k, n: 0, eng: 0, views: 0, tx: 0, ntx: 0 }; g[k].n++; g[k].eng += engaj(p); g[k].views += num(p.views) || num(p.alcance); var t = taxa(p); if (t != null) { g[k].tx += t; g[k].ntx++; } });
      return Object.keys(g).map(function (k) { var x = g[k]; x.engMedio = x.eng / x.n; x.viewsMedio = x.views / x.n; x.taxa = x.ntx ? x.tx / x.ntx : null; return x; }); }
    var DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
    var porFormato = grupo(function (p) { return p.formato ? (rede ? p.formato : p.rede + " · " + p.formato) : ""; }).sort(function (a, b) { return b.engMedio - a.engMedio; });
    var porDia = grupo(function (p) { return DIAS[new Date(p.data + "T12:00:00").getDay()]; }).sort(function (a, b) { return b.engMedio - a.engMedio; });
    var top = ps.slice().sort(function (a, b) { return (engaj(b) - engaj(a)) || (num(b.views) - num(a.views)); });
    /* série mensal (últimos 12 meses com dado) */
    var rotulos = []; ms.forEach(function (m) { if (rotulos.indexOf(m.mes) < 0) rotulos.push(m.mes); }); rotulos.sort(); rotulos = rotulos.slice(-12);
    return { posts: ps, n: ps.length, seguidores: temSeg ? seg : null, cresc: (temAnt && segAnt) ? (seg - segAnt) / segAnt : null, porRede: porRede,
      alcance: kpi("alcance"), views: kpi("views"), interacoes: kpi("interacoes"), taxaMedia: taxaMedia, porFormato: porFormato, porDia: porDia, top: top, mesesSerie: rotulos, meses: ms };
  }
  function fmt(n) { n = num(n); if (n >= 1e6) return (n / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mi"; if (n >= 1e4) return (n / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil"; return Math.round(n).toLocaleString("pt-BR"); }
  function pct(x, casas) { return x == null ? "—" : (x * 100).toLocaleString("pt-BR", { minimumFractionDigits: casas == null ? 1 : casas, maximumFractionDigits: casas == null ? 1 : casas }) + "%"; }
  function dicas(c) {
    var d = [];
    var f = c.porFormato.filter(function (x) { return x.n >= 2; });
    if (f.length >= 2) d.push({ cls: "up", t: "FORMATO QUE MAIS ENGAJA", p: f[0].k + " rende em média " + fmt(f[0].engMedio) + " interações por post — " + (f[f.length - 1].engMedio ? (f[0].engMedio / f[f.length - 1].engMedio).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " vezes" : "bem mais que") + " o " + f[f.length - 1].k + " (" + fmt(f[f.length - 1].engMedio) + "). Vale fazer mais desse." });
    var di = c.porDia.filter(function (x) { return x.n >= 2; });
    if (di.length >= 2) d.push({ cls: "azul", t: "MELHOR DIA PARA POSTAR", p: "Os posts de " + di[0].k + " tiveram em média " + fmt(di[0].engMedio) + " interações (" + di[0].n + " posts). O dia mais fraco foi " + di[di.length - 1].k + ", com " + fmt(di[di.length - 1].engMedio) + "." });
    if (c.top[0] && engaj(c.top[0])) d.push({ cls: "mid", t: "POST CAMPEÃO", p: "“" + c.top[0].titulo + "” (" + c.top[0].rede + (c.top[0].formato ? ", " + c.top[0].formato : "") + "): " + fmt(engaj(c.top[0])) + " interações" + (num(c.top[0].views) ? " e " + fmt(c.top[0].views) + " visualizações" : "") + ". Repita o tema ou o gancho." });
    var rs = Object.keys(c.porRede).filter(function (k) { return c.porRede[k].cresc != null; }).sort(function (a, b) { return c.porRede[b].cresc - c.porRede[a].cresc; });
    if (rs.length) { var b = c.porRede[rs[0]]; d.push({ cls: b.cresc >= 0 ? "up" : "dn", t: b.cresc >= 0 ? "REDE QUE MAIS CRESCEU" : "SEGUIDORES CAINDO", p: rs[0] + (b.cresc >= 0 ? " cresceu " : " caiu ") + pct(Math.abs(b.cresc)) + " em seguidores no último mês lançado (" + fmt(b.seguidores) + " hoje)." }); }
    if (c.taxaMedia != null && c.n >= 3) d.push({ cls: "cinza", t: "TAXA DE ENGAJAMENTO", p: "Em média, " + pct(c.taxaMedia) + " de quem viu interagiu (curtiu, comentou, compartilhou ou salvou). Use esse número para comparar um post com o outro." });
    return d;
  }

  /* ---------- exemplo (só na tela; nunca é gravado) ---------- */
  function exemplo() {
    var h = new Date(), ms = [], ps = [], base0 = { Instagram: 4200, YouTube: 860, TikTok: 2900, Facebook: 1500 }, cres = { Instagram: 1.06, YouTube: 1.09, TikTok: 1.12, Facebook: 1.01 };
    for (var i = 5; i >= 0; i--) { var d = new Date(h.getFullYear(), h.getMonth() - i, 1), mes = d.getFullYear() + "-" + dois(d.getMonth() + 1);
      NOMES.forEach(function (rd) { var s = Math.round(base0[rd] * Math.pow(cres[rd], 5 - i)); ms.push({ id: idMes(mes, rd), mes: mes, rede: rd, seguidores: s, alcance: Math.round(s * 4.2), views: Math.round(s * 6.5), interacoes: Math.round(s * 0.42) }); }); }
    var mod = [["Instagram", "Reels", "Bastidores da montagem do telão", 9800, 6400, 640, 48, 122, 210], ["Instagram", "Carrossel", "5 erros no som do seu evento", 5200, 4100, 380, 31, 64, 290], ["Instagram", "Foto", "Equipe pronta para a convenção", 2100, 1800, 160, 9, 6, 12],
      ["TikTok", "Vídeo", "Antes e depois do palco", 18400, 15200, 1300, 86, 240, 310], ["TikTok", "Vídeo", "Quanto tempo leva para montar?", 7600, 6100, 520, 40, 71, 95], ["YouTube", "Short", "Câmera lenta da abertura", 3900, 0, 210, 14, 22, 0],
      ["YouTube", "Vídeo", "Como é uma transmissão ao vivo por dentro", 1250, 0, 96, 21, 15, 0], ["Facebook", "Vídeo", "Resumo do evento da semana", 1600, 1300, 88, 12, 19, 0], ["Instagram", "Reels", "Teste de luz antes do show", 7300, 5200, 470, 22, 80, 130],
      ["Facebook", "Foto", "Obrigado, Cooperativa Exemplo!", 900, 760, 54, 8, 4, 0]];
    mod.forEach(function (m, k) { var d = new Date(h); d.setDate(d.getDate() - 2 - k * 3); ps.push({ id: "ex" + k, rede: m[0], formato: m[1], titulo: m[2], data: ymd(d), link: "", views: m[3], alcance: m[4] || "", curtidas: m[5], comentarios: m[6], compart: m[7], salvos: m[8] || "" }); });
    return { posts: ps, meses: ms };
  }

  /* ---------- relatório colado → IA (PRO) ---------- */
  function ehRelatorio(t) {
    t = String(t || ""); if (t.length < 160) return false;
    var s = sa(t), n = 0; ["seguidores", "alcance", "visualiza", "impress", "curtidas", "comentarios", "compartilh", "engajamento", "salvamentos", "inscritos", "views", "reels", "instagram", "tiktok", "youtube", "facebook"].forEach(function (k) { if (s.indexOf(k) > -1) n++; });
    return n >= 3 && (t.match(/\d/g) || []).length >= 6;
  }
  var SISTEMA = [
    "Você lê um relatório de redes sociais colado por uma pessoa e devolve SOMENTE um JSON, sem texto antes nem depois.",
    'Formato: {"mensal":[{"rede":"Instagram","mes":"AAAA-MM","seguidores":0,"alcance":0,"views":0,"interacoes":0}],"posts":[{"rede":"Instagram","data":"AAAA-MM-DD","titulo":"","formato":"","link":"","views":0,"alcance":0,"curtidas":0,"comentarios":0,"compart":0,"salvos":0}]}',
    "REGRAS:",
    "1. rede é exatamente Instagram, YouTube, TikTok ou Facebook. Ignore outras redes.",
    "2. Use SÓ números que estão escritos no relatório. Nunca calcule, estime nem invente. O que não estiver no texto fica null.",
    "3. Números inteiros, sem ponto nem vírgula: 12,5 mil = 12500; 1,2 mi = 1200000; 3.480 = 3480; 4.2K = 4200.",
    "4. mensal = totais da conta no período do relatório (um item por rede). mes = mês a que o relatório se refere; se não estiver escrito, null. Inscritos do YouTube = seguidores. Impressões contam como alcance só se não houver alcance. Interações = total de interações/engajamentos da conta, se estiver escrito.",
    "5. posts = cada post, vídeo, reels, short ou story citado com números. titulo = o título ou o começo da legenda, como está no relatório (até 100 letras). formato: Reels, Carrossel, Foto, Story, Vídeo, Short, Live, Fotos ou Texto. data null se não houver. link só se estiver escrito.",
    "6. Não repita o mesmo post. No máximo 25 posts (os primeiros do relatório).",
    'Exemplo de resposta: {"mensal":[{"rede":"Instagram","mes":"2026-11","seguidores":4820,"alcance":31200,"views":null,"interacoes":2140}],"posts":[{"rede":"Instagram","data":"2026-11-18","titulo":"Bastidores do telão","formato":"Reels","link":null,"views":9800,"alcance":6400,"curtidas":640,"comentarios":48,"compart":122,"salvos":210}]}'
  ].join("\n");
  function jsonDe(t) {   /* aceita JSON cortado no fim (regra 390) */
    t = String(t || "").replace(/```(json)?/g, ""); var a = t.indexOf("{"); if (a < 0) return null; t = t.slice(a);
    try { return JSON.parse(t.slice(0, t.lastIndexOf("}") + 1)); } catch (e) { }
    for (var fim = t.lastIndexOf("}"); fim > 0; fim = t.lastIndexOf("}", fim - 1)) {   /* corta no último item inteiro e fecha o que ficou aberto */
      var p = t.slice(0, fim + 1), pilha = [], dentro = false, esc = false;
      for (var i = 0; i < p.length; i++) { var ch = p[i]; if (esc) { esc = false; continue; } if (ch === "\\") { esc = true; continue; } if (ch === '"') { dentro = !dentro; continue; } if (dentro) continue;
        if (ch === "{" || ch === "[") pilha.push(ch); else if (ch === "}" || ch === "]") pilha.pop(); }
      if (dentro) continue;
      try { return JSON.parse(p + pilha.reverse().map(function (c) { return c === "{" ? "}" : "]"; }).join("")); } catch (e2) { }
    }
    return null;
  }
  /* o número devolvido está escrito no texto? (12500 ↔ "12.500", "12,5 mil", "12.5K") */
  function noTexto(n, texto) {
    n = Math.round(num(n)); if (!n) return true;
    var t = sa(texto).replace(/\s+/g, " "), c = [String(n), n.toLocaleString("pt-BR"), n.toLocaleString("en-US")];
    function curto(v, suf) { [1, 2, 0].forEach(function (cs) { var s = v.toFixed(cs); if (Math.abs(parseFloat(s) - v) > 1e-9) return; s = s.replace(/\.?0+$/, function (z) { return cs && s.indexOf(".") > -1 ? "" : z; }); suf.forEach(function (x) { c.push(s + x, s.replace(".", ",") + x, s + " " + x, s.replace(".", ",") + " " + x); }); }); }
    if (n >= 1000) curto(n / 1000, ["k", "mil"]);
    if (n >= 1e6) curto(n / 1e6, ["m", "mi", "milhao", "milhoes"]);
    return c.some(function (s) { var i = t.indexOf(s); while (i > -1) { var antes = t[i - 1] || " ", dep = t[i + s.length] || " "; if (!/[\d.,]/.test(antes) && !/\d/.test(dep) && !(/[.,]/.test(dep) && /\d/.test(t[i + s.length + 1] || ""))) return true; i = t.indexOf(s, i + 1); } return false; });
  }
  function normalizar(o, texto) {
    var res = { mensal: [], posts: [], conferir: 0 }, mesAtual = hoje().slice(0, 7), vistos = {};
    (Array.isArray(o && o.mensal) ? o.mensal : []).forEach(function (m) {
      var rede = redeDe(m && m.rede); if (!rede) return;
      var it = { rede: rede, mes: /^\d{4}-\d\d$/.test(m.mes || "") ? m.mes : mesAtual, semMes: !/^\d{4}-\d\d$/.test(m.mes || ""), conf: [] }, tem = false;
      CAMPOS_MES.forEach(function (c) { var v = m[c]; if (v == null || v === "" || !(num(v) > 0)) { it[c] = ""; return; } it[c] = Math.round(num(v)); tem = true; if (!noTexto(it[c], texto)) it.conf.push(c); });
      if (!tem || vistos["m" + rede + it.mes]) return; vistos["m" + rede + it.mes] = 1; res.conferir += it.conf.length; res.mensal.push(it);
    });
    (Array.isArray(o && o.posts) ? o.posts : []).slice(0, 25).forEach(function (p) {
      var rede = redeDe(p && p.rede); if (!rede) return;
      var it = { rede: rede, data: /^\d{4}-\d\d-\d\d$/.test(p.data || "") ? p.data : hoje(), semData: !/^\d{4}-\d\d-\d\d$/.test(p.data || ""), titulo: String(p.titulo || "").replace(/[<>]/g, "").trim().slice(0, 140),
        formato: String(p.formato || "").replace(/[<>]/g, "").trim().slice(0, 20), link: /^https?:\/\//i.test(p.link || "") ? String(p.link).slice(0, 300) : "", conf: [] }, tem = false;
      CAMPOS_POST.forEach(function (c) { var v = p[c]; if (v == null || v === "" || !(num(v) > 0)) { it[c] = ""; return; } it[c] = Math.round(num(v)); tem = true; if (!noTexto(it[c], texto)) it.conf.push(c); });
      var k = "p" + rede + sa(it.titulo) + it.data; if (!tem || !it.titulo || vistos[k]) return; vistos[k] = 1; res.conferir += it.conf.length; res.posts.push(it);
    });
    return res;
  }
  async function sessao() { try { var c = window.BWSync && BWSync.cliente && BWSync.cliente(); var s = c ? await c.auth.getSession() : null; return (s && s.data && s.data.session) || null; } catch (e) { return null; } }
  function motivo(e, det) { return { sem_login: "Entre na sua conta para usar a IA.", limite: "O limite de pedidos de hoje para a IA acabou. Amanhã libera de novo.", rede: "Sem internet agora.", vazio: "Não achei números de Instagram, YouTube, TikTok ou Facebook nesse texto.", json: "A IA respondeu fora do formato. Tente de novo." }[e] || ("A IA não respondeu agora (" + e + (det ? ": " + det : "") + ")."); }
  async function lerRelatorio(texto) {
    texto = String(texto || "").trim(); if (texto.length < 40) return { erro: "vazio", msg: motivo("vazio") };
    var s = await sessao(); if (!s) return { erro: "sem_login", msg: motivo("sem_login") };
    var cortado = texto.length > 12000, envio = texto.slice(0, 12000);
    try {
      var r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.access_token, "apikey": PUB },
        body: JSON.stringify({ sistema: SISTEMA, pedido: "HOJE: " + hoje() + "\nRELATÓRIO:\n" + envio, max: 1200, nivel: "inteligente" }) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok || !j.texto) { var e = j.erro || ("http_" + r.status); return { erro: e, msg: motivo(e, j.detalhe) }; }
      var o = jsonDe(j.texto); if (!o) return { erro: "json", msg: motivo("json") };
      var res = normalizar(o, envio); if (!res.mensal.length && !res.posts.length) return { erro: "vazio", msg: motivo("vazio") };
      res.cortado = cortado; res.modelo = j.modelo || ""; return res;
    } catch (e3) { return { erro: "rede", msg: motivo("rede") }; }
  }
  /* o que o relatório lido faria nos dados (sem gravar): novo / atualiza */
  function achar(l, it) { var t = sa(it.titulo); return l.filter(function (p) { return p.rede === it.rede && ((it.link && p.link === it.link) || (sa(p.titulo) === t && (p.data === it.data || it.semData))); })[0] || null; }
  function previa(res) {
    var ps = posts(), ms = meses();
    return { mensal: res.mensal.map(function (m) { return Object.assign({}, m, { existe: ms.some(function (x) { return x.id === idMes(m.mes, m.rede); }) }); }),
      posts: res.posts.map(function (p) { return Object.assign({}, p, { existe: !!achar(ps, p) }); }), conferir: res.conferir, cortado: res.cortado, modelo: res.modelo };
  }
  function aplicar(res) {
    var nm = 0, np = 0, at = 0;
    (res.mensal || []).forEach(function (m) { if (m.fora) return; if (salvarMes(m)) nm++; });
    (res.posts || []).forEach(function (p) {
      if (p.fora) return; var l = posts(), ja = achar(l, p);
      if (ja) { var o = Object.assign({}, ja); CAMPOS_POST.forEach(function (c) { if (p[c] !== "" && p[c] != null) o[c] = p[c]; }); if (p.formato) o.formato = p.formato; if (p.link) o.link = p.link; if (!p.semData) o.data = p.data; salvarPost(o); at++; }
      else { salvarPost(p); np++; }
    });
    return { meses: nm, novos: np, atualizados: at };
  }

  window.BWRedes = { podeColar: podeColar, soPro: COLAR_SO_PRO, REDES: REDES, NOMES: NOMES, CAMPOS_POST: CAMPOS_POST, CAMPOS_MES: CAMPOS_MES, posts: posts, meses: meses, salvarPost: salvarPost, apagarPost: apagarPost, salvarMes: salvarMes, apagarMes: apagarMes,
    engaj: engaj, taxa: taxa, periodo: periodo, calcular: calcular, dicas: dicas, exemplo: exemplo, fmt: fmt, pct: pct, num: num, hoje: hoje, redeDe: redeDe,
    ehRelatorio: ehRelatorio, lerRelatorio: lerRelatorio, previa: previa, aplicar: aplicar, _normalizar: normalizar, _noTexto: noTexto, _jsonDe: jsonDe };
})();
