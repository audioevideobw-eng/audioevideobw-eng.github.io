/* AGENTE BRIGHTWAY (16/11/2026, Claude) — fale ou escreva e ele lança: gasto da casa, gasto/entrada do negócio, conta a pagar,
   tarefa/lembrete, custo de evento; responde perguntas simples ("quanto gastei este mês com lanche?") e abre páginas.
   Botão do robô em todas as páginas (o layout.js carrega este arquivo); tocar = já começa a escutar.
   GRÁTIS E SEGURO:
   - Voz → texto: reconhecimento de voz do próprio navegador (Web Speech API). Quando o navegador oferece, usa o modo NO APARELHO
     (processLocally); senão o navegador usa o serviço dele (Google no Chrome, Apple no Safari). Sem suporte (ex.: Firefox): grava e
     transcreve pela IA Brightway (Edge Function bw-ia → Whisper), só logado.
   - Entender: IA Brightway (bw-ia, Groq) recebe SÓ a frase dita + data de hoje + nomes dos próximos eventos (para achar o evento certo).
     Sem login/sem internet: entendedor próprio, no aparelho (regras).
   - Perguntas ("quanto gastei…") são calculadas AQUI, com os dados do aparelho — nenhum valor vai para a IA.
   - Nada é gravado sem a pessoa confirmar (✓ LANÇAR), a não ser que ela ligue "lançar sem perguntar" nos ajustes.
   - Grava nos MESMOS lugares das páginas (casa_orcamento, casa_contas, neg_fluxo, agenda_tarefas, neg_eventos) com
     BWSync.antesDeSalvar → sobe para a conta sozinho.
   BWLanca (as gravações) também é usado pelo LEITOR de contas (assets/bw-leitor.js). */
(function () {
  "use strict";
  if (window.BWLanca) return;
  var FN = "https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-ia";
  var PUB = "sb_publishable_qJ2mIx1hcn_ZH75-yxJiDA_OI-EHyIU";

  /* ================= util ================= */
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }   /* data LOCAL (pente fino 29) */
  function hoje() { return ymd(new Date()); }
  function deYmd(s) { var p = String(s || "").split("-"); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
  function br(s) { var p = String(s || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : s; }
  function moeda(v) { return "R$ " + (Number(v) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function sa(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function num(x) {
    if (typeof x === "number") return x;
    var s = String(x || "").replace(/[^\d,.-]/g, ""); if (!s) return 0;
    if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    var n = parseFloat(s); return isNaN(n) ? 0 : Math.round(n * 100) / 100;
  }
  function cap(s) { s = String(s || "").trim(); return s ? s[0].toUpperCase() + s.slice(1) : s; }
  function ler(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravar(k, v) {
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) { }
    try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); } catch (e) { return false; }
    try { window.dispatchEvent(new CustomEvent("bw-dados", { detail: { chave: k } })); } catch (e) { }
    return true;
  }
  function novoId(p) { return p + Date.now() + Math.random().toString(36).slice(2, 6); }
  /* 25/11: o nome que a pessoa deu ao assistente, sem acento e só letras (para tirar do começo da frase: "Zé, gastei 50") */
  function nomeNorm() { try { var n = window.BWAssistente && BWAssistente.proprio() ? BWAssistente.nome() : ""; return n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").trim(); } catch (e) { return ""; } }
  function ui(k, padrao) { try { var v = localStorage.getItem("ui_agente_" + k); return v == null ? padrao : JSON.parse(v); } catch (e) { return padrao; } }
  function uiSet(k, v) { try { localStorage.setItem("ui_agente_" + k, JSON.stringify(v)); } catch (e) { } }
  /* 22/11 BW SMART (dono): a IA Brightway tem dois níveis — RÁPIDO (gpt-oss-20b) e INTELIGENTE (gpt-oss-120b), cada um com reserva no servidor.
     BW Smart (padrão) escolhe pelo pedido: papo e lançamento curto = rápido; texto longo, orçamento, roteiro, análise, plano = inteligente.
     A escolha da pessoa fica no aparelho (ui_agente_nivel). O último modelo usado aparece na caixa (BWIA.ultimo). */
  var NIVEIS = { smart: "BW Smart", rapido: "Rápido", inteligente: "Inteligente" };
  function nivelEscolhido() { var n = ui("nivel", "smart"); return NIVEIS[n] ? n : "smart"; }
  function nivelPara(texto, uso) {
    var n = nivelEscolhido(); if (n !== "smart") return n;
    if (uso === "papo") return "rapido";
    if (uso === "melhorar" || uso === "escrever") return "inteligente";
    var t = String(texto || "");
    return (t.length > 140 || /orçament|orcament|roteiro|analis|planej|estrat|relat|compar|explic|por ?que|como (eu )?fa[çz]|resum|proposta|campanha|legenda/i.test(t) || (t.match(/,| e /g) || []).length > 3) ? "inteligente" : "rapido";
  }
  var ULTIMO = { modelo: "", nivel: "", reserva: false };
  function anotar(j) { if (j && j.modelo) { ULTIMO = { modelo: j.modelo, nivel: j.nivel || "", reserva: !!j.reserva, plano: j.plano || "", motor: j.motor || "" }; try { window.dispatchEvent(new CustomEvent("bw-ia-modelo", { detail: ULTIMO })); } catch (e) { } } }
  window.BWIA = { niveis: NIVEIS, nivel: nivelEscolhido, escolher: function (n) { if (NIVEIS[n]) { uiSet("nivel", n); try { window.dispatchEvent(new CustomEvent("bw-ia-nivel", { detail: n })); } catch (e) { } } }, para: nivelPara, ultimo: function () { return ULTIMO; } };

  /* ================= PESQUISA (22/12, dono: "pesquisas científicas", "aumente a capacidade dele de obter informações", "libere tudo") =================
     A função bw-pesquisa procura em bases científicas ou na internet e devolve a resposta COM as fontes. Só a pergunta sai daqui (nada da agenda nem das contas).
     Vale para FREE e PRO (o limite por dia é da função). Sem fonte = o assistente diz que não achou, nunca inventa. */
  var FNP = FN.replace(/bw-ia$/, "bw-pesquisa");
  function pesquisaDe(texto) {   /* pedido claro de pesquisa: vai direto, sem gastar uma chamada da IA para entender */
    var t = " " + sa(texto).replace(/[!?;,.]/g, " ").replace(/\s+/g, " ").trim() + " "; if (/ lembr| tarefa| agend| me avis| tenho que | preciso /.test(t) || / as \d{1,2}(h|:| horas)/.test(t)) return null;
    var cie = /cientific|cientista|pubmed|artigos? academic| (a ciencia|os estudos|as pesquisas) (diz|dizem|mostra|mostram|fala|falam)|(tem|existe|existem|ha) (algum |alguns )?(estudos?|pesquisas?) (sobre|que|de|provando)|comprovad[oa] pela ciencia|evidencias? (de|que|sobre)/.test(t);
    var web = /^ (pesquis(a|e|ar)|faz uma pesquisa|faca uma pesquisa|da uma pesquisada) /.test(t) || /(procur|busc|pesquis|olh|ve|veja)[a-z]* .*(na|pela) (internet|web)|(no|pelo) google /.test(t) || /^ (quais (sao )?(as )?|me (conta|fala|diz) (as )?)?(ultimas )?noticias (de|do|da|dos|das|sobre) /.test(t);
    if (!cie && !web) return null;
    var q = String(texto).trim().replace(/^(por favor,? )?(pesquis(a|e|ar)|procur(a|e|ar)|busc(a|ar)|busque|fa(z|ça) uma pesquisa|dá uma pesquisada)( cient[ií]fica)?( aí| pra mim| para mim)?( na internet| na web| no google)?( sobre| se| por)?[ :,]+/i, "").trim();
    return { tipo: "pesquisar", modo: cie ? "ciencia" : "web", pergunta: q.length > 2 ? cap(q) : String(texto).trim() };
  }
  async function pesquisar(a) {
    var s = await sessao(); if (!s) { a.erro = "Entre na sua conta para eu pesquisar."; return a; }
    try {
      var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 75000);
      var r = await fetch(FNP, { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.access_token, "apikey": PUB }, body: JSON.stringify({ pergunta: String(a.pergunta || "").slice(0, 500), modo: a.modo === "ciencia" ? "ciencia" : "web" }) });
      clearTimeout(tm); var j = await r.json().catch(function () { return {}; });
      if (r.ok && j.texto) { a.texto = String(j.texto); a.fontes = (Array.isArray(j.fontes) ? j.fontes : []).filter(function (f) { return f && /^https?:\/\//i.test(f.url || ""); }); a.bases = j.bases || []; a.erro = ""; return a; }
      a.erro = j.erro === "limite" ? "Você já usou as pesquisas de hoje. Amanhã libera de novo." : r.status === 404 ? "A pesquisa ainda não está ligada na plataforma." : j.erro === "bases" ? "Os sites de pesquisa não responderam agora. Tente daqui a pouco." : "A pesquisa falhou agora. Tente de novo.";
    } catch (e) { a.erro = e && e.name === "AbortError" ? "A pesquisa demorou demais. Tente uma pergunta mais curta." : "Estou sem internet para pesquisar agora."; }
    return a;
  }
  function falaPesquisa(a) {   /* na voz: só o começo; o resto e as fontes ficam na tela */
    if (a.erro) return a.erro; var t = String(a.texto || "").replace(/ ?\[[\d, ]+\]/g, ""), fs = t.match(/[^.!?]+[.!?]+/g) || [t], o = ""; for (var i = 0; i < fs.length && (o + fs[i]).length < 320; i++) o += fs[i]; return (o || t.slice(0, 300)).trim() + (a.fontes && a.fontes.length ? " As fontes estão na tela." : "");
  }
  function htmlPesquisa(a, i) {
    var tit = a.modo === "ciencia" ? "🔬 ESTUDOS CIENTÍFICOS" : "🌐 PESQUISA NA INTERNET", outro = '<button type="button" class="bwg-b" data-g="pesq" data-i="' + i + '" data-m="' + (a.modo === "ciencia" ? "web" : "ciencia") + '">' + (a.modo === "ciencia" ? "🌐 NA INTERNET" : "🔬 NOS ESTUDOS") + "</button>";
    if (!a.texto && !a.erro) return '<div class="bwg-ac"><h4>' + tit + '</h4><div class="bwg-resp"><span class="bwg-onda"><i></i><i></i><i></i><i></i></span> Procurando: ' + esc(a.pergunta || "") + "</div></div>";
    if (a.erro) return '<div class="bwg-ac"><h4>' + tit + '</h4><div class="bwg-resp">' + esc(a.erro) + '</div><div class="bwg-acs"><button type="button" class="bwg-b ok" data-g="pesq" data-i="' + i + '" data-m="' + esc(a.modo) + '">↺ TENTAR DE NOVO</button></div></div>';
    var li = function (f) { return '<li><a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer"><b>' + esc(String(f.n)) + "</b><span>" + esc(f.titulo) + "<small>" + esc(f.info || "") + "</small></span></a></li>"; }, us = (a.fontes || []).filter(function (f) { return f.usada; }), re = (a.fontes || []).filter(function (f) { return !f.usada; });
    return '<div class="bwg-ac feito bwg-pub"><h4>' + tit + '</h4><div class="bwg-resp">' + esc(a.texto).replace(/\n+/g, "<br><br>").replace(/\[(\d+(?:, \d+)*)\]/g, '<sup class="bwg-n">$1</sup>') + "</div>" + (us.length ? '<ul class="bwg-fontes">' + us.map(li).join("") + "</ul>" : "") +
      (re.length ? '<details class="bwg-mais"><summary>' + (us.length ? "Outros achados (" : "O que apareceu na busca (") + re.length + ')</summary><ul class="bwg-fontes">' + re.map(li).join("") + "</ul></details>" : "") + (a.modo === "ciencia" ? '<div class="bwg-sub">Resumo feito por IA a partir dos resumos dos artigos. Antes de decidir algo importante, abra o estudo.</div>' : "") +
      '<div class="bwg-acs"><button type="button" class="bwg-b" data-g="copiarPesq" data-i="' + i + '">⧉ COPIAR</button>' + BT_PDF(i) + outro + "</div></div>";
  }
  /* ===== PDF (22/12, dono: "faça uma pesquisa e gere um arquivo de texto pdf"): botão na resposta e pedido falado ("… e gera um PDF", "transforma em PDF") ===== */
  var RE_PDF = /[ ,.;]*(?:(?:e|depois|aí|ai)[ ,]+)?(?:(?:me |já )?(?:ger[ae]r?|cri[ae]r?|faz|fa[çc]a|fazer|mont[ae]r?|mand[ae]r?|salv[ae]r?|coloc[ao]r?|coloque|transform[ae]r?|export[ae]r?|baix[ae]r?|entreg(?:a|ue|ar)|quero|pass[ae])[^.!?]{0,40}?\bpdf\b(?: (?:com|disso|para mim|pra mim|por favor)[^.!?]{0,30})?|em (?:um )?(?:arquivo )?(?:de texto )?(?:em )?pdf)[ .!?]*$/i;
  function querPdf(texto) { return /\bpdf\b/i.test(texto) && !/lembr|tarefa|agend|avis|tenho que/i.test(texto) && RE_PDF.test(texto); }
  function pdfAtual(i) { var a = i != null ? ESTADO.acoes[i] : (ESTADO.acoes || []).filter(function (x) { return x.texto && !x.erro && /^(pesquisar|responder)$/.test(x.tipo); }).slice(-1)[0]; return a || (i == null ? ESTADO.ultResp : null); }
  function abrirPdf(a) {
    if (!a || !a.texto) return Promise.resolve("Ainda não tenho resposta para pôr no PDF. Peça a pesquisa primeiro."); status("Montando o PDF…");
    var lib = window.BWRespostaPDF ? Promise.resolve() : new Promise(function (ok, erro) { var s = document.createElement("script"); s.src = "assets/bw-resposta-pdf.js?v=1"; s.onload = ok; s.onerror = function () { s.remove(); erro(new Error("Sem internet para montar o PDF.")); }; document.head.appendChild(s); });
    return lib.then(function () { return a._pdf || BWRespostaPDF.gerar({ titulo: a.pergunta || a.perg || "Resposta", texto: a.texto, fontes: a.fontes, modo: a.tipo === "pesquisar" ? a.modo : "", tipo: a.tipo === "pesquisar" ? (a.modo === "ciencia" ? "Pesquisa em estudos científicos" : "Pesquisa na internet") : "Resposta do assistente" }); })
      .then(function (r) { a._pdf = r; return BWRespostaPDF.entregar(r); }).then(function (m) { return m === "toque" ? "PDF pronto. Toque em 📄 PDF para guardar ou enviar." : m === "cancelado" ? "O PDF está pronto. Toque em 📄 PDF quando quiser." : "✓ PDF pronto."; }, function (e) { return e && e.message || "Não consegui montar o PDF agora."; });
  }
  var BT_PDF = function (i) { return '<button type="button" class="bwg-b" data-g="pdfResp" data-i="' + i + '">📄 PDF</button>'; };
  function textoPesquisa(a) { return a.pergunta + "\n\n" + a.texto + "\n\nFontes:\n" + (a.fontes || []).filter(function (f) { return f.usada; }).map(function (f) { return "[" + f.n + "] " + f.titulo + (f.info ? " (" + f.info + ")" : "") + " " + f.url; }).join("\n"); }

  /* ================= COMPRA NO CARTÃO (22/12): "comprei uma TV de 2 mil em 10x no Nubank" — as contas são as de bw-cartao.js, as mesmas dos LANÇAMENTOS ================= */
  function compraDe(texto) {   /* sem IA: devolve a ação ou null */
    var t = " " + extenso(sa(texto).replace(/(^| )uma?(?= (?!mil|reais|real))/g, "$1").replace(/(\d+(?:[.,]\d+)?) mil\b(?: e (\d+))?/g, function (m0, n, r) { return String(num(String(n).replace(".", ",")) * 1000 + (r ? +r * (+r < 10 ? 100 : 1) : 0)); })).replace(/[!?;]/g, " ").replace(/\s+/g, " ") + " ", m, de = 1, parc = 0, v = 0;
    if (/ fatura| vence | boleto| lembr| recebi/.test(t) || !/ (comprei|compra|compramos|gastei|paguei|passei|parcelei|lanc[a-z]*) /.test(t)) return null;
    var cart = /no cartao|no credito|cartao de credito|parcel|nubank|itaucard/.test(t);
    if ((m = t.match(/ (?:em |de |por )?(\d{1,2}) ?(?:x|vezes|parcelas)(?: iguais)?(?: de (?:r\$ ?)?([\d.]+(?:,\d{1,2})?))?/))) { de = +m[1]; parc = m[2] ? num(m[2]) : 0; } else if (!cart) return null;
    if (de < 1 || de > 48) return null;
    var semP = m ? t.replace(m[0], " ") : t, mv = semP.match(/r\$ ?([\d.]+(?:,\d{1,2})?)/) || semP.match(/ ([\d.]+(?:,\d{1,2})?) ?(?:reais|real|contos?|pila)/) || semP.match(/ (?:por|custou|valor|valendo) (?:r\$ ?)?([\d.]+(?:,\d{1,2})?)(?= )/) || semP.match(/ (?:de|gastei|paguei|passei) ([\d.]+(?:,\d{1,2})?)(?= )/) || semP.match(/ (\d[\d.]*(?:,\d{1,2})?)(?= )/); if (mv) v = num(mv[1]);
    var c = { tipo: "compra_cartao", valor: parc && !v ? parc : v, modo: parc && !v ? "parcela" : "total", parcelas: de, cartao: "", descricao: "", onde: /negocio|empresa|equipamento|cliente/.test(t) ? "negocio" : / evento /.test(t) ? "evento" : "casa", data: dataDe(t) || hoje() };
    var conh = cartoesTodos().filter(function (k) { return t.indexOf(" " + sa(k.nome) + " ") >= 0; })[0], mc = semP.match(/ (?:no|na|do|com o|pelo) (?:meu )?(?:cartao (?:de credito )?(?:do |da |de )?)?([a-z0-9]{2,}(?: (?:empresa|pj|pf|black|gold|platinum))?)(?= )/g);
    if (conh) c.cartao = conh.nome; else (mc || []).forEach(function (x) { var n = x.replace(/^ (no|na|do|com o|pelo) (meu )?(cartao (de credito )?(do |da |de )?)?/, "").trim(); if (n && !/^(com|para|pra|de|em|por|hoje|ontem|valor|cartao|credito|mercado|supermercado|posto|shopping|negocio|empresa|evento|dia|mes|loja|farmacia|restaurante|padaria|debito)/.test(n) && / cartao| credito|nubank|itau|inter|sicoob|sicredi|bradesco|santander|caixa|bb|c6|picpay|mercado pago|will|neon|next|xp|btg|visa|master|elo|amex/.test(x + (cart ? " cartao" : ""))) c.cartao = cap(acentos(n, texto)); });
    var evC = c.onde === "evento" ? Lanca.acharEvento(t) : null; if (evC) c.evento = evC.nome;
    var d = semP; [mv && mv[0], c.cartao && sa(c.cartao), evC && sa(evC.nome)].forEach(function (x) { if (x) d = d.replace(x, " "); });
    d = d.replace(/\b(comprei|compramos|compra|gastei|paguei|passei|parcelei|parcelad[oa]|parcelas?|lanc[a-z]*|uma?|uns|umas|o|a|os|as|de|do|da|no|na|em|por|para|pra|com|meu|minha|cartao|credito|reais|real|contos?|hoje|ontem|anteontem|casa|negocio|empresa|evento|total|r\$|e|dia \d{1,2})\b/g, " ").replace(/[\d.,$/]+/g, " ").replace(/\s+/g, " ").trim();
    c.descricao = cap(acentos(d, texto)); return c;
  }
  function cartoesTodos() { if (!window.BWCartao) return []; var l = BWCartao.cartoes(true, ler).map(function (c) { c.amb = "casa"; return c; }).concat(BWCartao.cartoes(false, ler).map(function (c) { c.amb = "negocio"; return c; })); return l; }
  function arrumarCompra(a) {   /* completa com o cartão já usado e calcula as parcelas para mostrar no cartão da tela */
    a.valor = num(a.valor); a.parcelas = Math.min(48, Math.max(1, parseInt(a.parcelas, 10) || 1)); a.modo = /parc/.test(sa(a.modo)) ? "parcela" : "total"; a.onde = /neg|emp/.test(sa(a.onde)) ? "negocio" : /even/.test(sa(a.onde)) ? "evento" : "casa"; if (!a.data) a.data = hoje();
    a.cartao = window.BWCartao ? BWCartao.apelido(a.cartao) : ""; a.descricao = cap(a.descricao || "Compra no cartão");
    if (a.onde === "casa" && CAT_CASA.indexOf(a.categoria) < 0) a.categoria = categoria(a.descricao + " " + (a.categoria || ""));
    if (a.onde === "evento" && !a.eventoId) { var ev = Lanca.acharEvento(a.evento); a.eventoId = ev ? String(ev.id) : ""; }
    if (a.cartao !== a._cart) { a._cart = a.cartao; var amb = a.onde === "casa" ? "casa" : "negocio", cs = cartoesTodos().filter(function (c) { return sa(c.nome) === sa(a.cartao); }), k = cs.filter(function (c) { return c.amb === amb; })[0]; if (k) { a.cartao = a._cart = k.nome; a.vence = k.vence; a.fecha = k.fecha; } }
    a.vence = Math.min(31, Math.max(0, parseInt(a.vence, 10) || 0)); a.fecha = Math.min(31, Math.max(0, parseInt(a.fecha, 10) || 0)); return a;
  }
  function dadosCompra(a) { return { desc: a.descricao, total: a.modo === "parcela" ? Math.round(num(a.valor) * a.parcelas * 100) / 100 : num(a.valor), de: a.parcelas, ini: 1, compra: a.data, cartao: a.cartao, vence: a.vence, fecha: a.fecha, cat: a.categoria, primeira: BWCartao.primeira(a.data, a.fecha, a.vence) }; }
  function resumoCompra(a) {
    if (!window.BWCartao || !(num(a.valor) > 0)) return ""; var tot = a.modo === "parcela" ? num(a.valor) * a.parcelas : num(a.valor), v = BWCartao.partes(tot, a.parcelas)[0];
    return (a.parcelas > 1 ? a.parcelas + "x de " + moeda(v) + ", total " + moeda(tot) : moeda(tot) + " à vista") + (a.vence ? (a.parcelas > 1 ? ". A primeira vence em " : ". Vence em ") + br(BWCartao.primeira(a.data, a.fecha, a.vence)) : "");
  }
  function lancarCompra(a) {
    if (!window.BWCartao) throw new Error("a página ainda está carregando, tente de novo"); arrumarCompra(a);
    if (!a.cartao) throw new Error("diga qual cartão"); if (!a.vence) throw new Error("diga o dia em que a fatura vence"); if (a.onde === "evento" && !a.eventoId) throw new Error("escolha o evento");
    var dest = a.onde === "casa" ? "casa_gasto" : a.onde === "evento" ? "ev_custo" : "neg_saida", ls = BWCartao.montar(dest, dadosCompra(a), "", null, "agente"), k = dest === "casa_gasto" ? "casa_orcamento" : dest === "neg_saida" ? "neg_fluxo" : "neg_eventos", l = ler(k);
    if (dest === "ev_custo") { var ev = l.filter(function (e) { return String(e.id) === String(a.eventoId); })[0]; if (!ev) throw new Error("evento não encontrado"); ev.gastos = (ev.gastos || []).concat(ls); } else l = l.concat(ls);
    gravar(k, l); if (dest === "ev_custo") try { var S = window.MOD && MOD["modules/sincronia"]; if (S && S.sincronizarTudo) S.sincronizarTudo(); } catch (e) { }
    return { id: ls[0].id, onde: "Cartão " + a.cartao + " · " + resumoCompra(a), link: "lancamentos.html?a=" + (a.onde === "casa" ? "pf" : "pj") };
  }

  /* ================= categorias ================= */
  var CAT_CASA = ["Alimentação", "Combustível", "Lazer", "Saúde", "Educação", "Moradia", "Transporte", "Vestuário", "Contas (luz/água/net)", "Assinaturas", "Outros"];
  var PISTAS = [
    ["Alimentação", "lanche|almoco|almocei|jantar|jantei|cafe|mercado|supermercado|padaria|comida|ifood|restaurante|pizza|acougue|hortifruti|feira|sorvete|marmita|delivery"],
    ["Combustível", "gasolina|combustivel|etanol|alcool|diesel|posto|abasteci|abastecer"],
    ["Transporte", "uber|taxi|onibus|metro|estacionamento|pedagio|passagem|99pop|corrida"],
    ["Saúde", "farmacia|remedio|medico|consulta|dentista|exame|hospital|academia|plano de saude"],
    ["Educação", "escola|curso|livro|faculdade|material escolar|mensalidade"],
    ["Moradia", "aluguel|condominio|iptu|reforma|material de construcao|moveis|movel"],
    ["Vestuário", "roupa|sapato|tenis|camisa|calca|vestido|blusa"],
    ["Contas (luz/água/net)", "luz|energia|agua|internet|telefone|celular|gas|cemig|copasa|claro|vivo|tim|oi"],
    ["Assinaturas", "netflix|spotify|assinatura|youtube|prime|icloud|disney|globoplay|max"],
    ["Lazer", "cinema|bar|show|passeio|viagem|festa|cerveja|ingresso|parque"]];
  function categoria(txt) { var t = " " + sa(txt) + " "; for (var i = 0; i < PISTAS.length; i++) if (new RegExp("(^|[^a-z])(" + PISTAS[i][1] + ")([^a-z]|$)").test(t)) return PISTAS[i][0]; return "Outros"; }
  var CONTA_NOMES = [["Energia", "luz|energia|cemig|enel|light|copel|celesc|coelba|cpfl|equatorial|neoenergia|energisa"], ["Água", "agua|copasa|sabesp|saneamento|cedae|sanepar|embasa|compesa"],
    ["Internet", "internet|net|banda larga|fibra|claro|vivo fibra|oi fibra|brisanet"], ["Telefone", "telefone|celular|tim|vivo|claro|oi"], ["Gás", "gas|comgas|gasmig|ultragaz|liquigas"],
    ["Aluguel", "aluguel"], ["Condomínio", "condominio"], ["Cartão de crédito", "cartao|fatura do cartao|nubank|itaucard"], ["IPTU", "iptu"], ["Escola", "escola|mensalidade"],
    ["Plano de saúde", "plano de saude|unimed|amil|hapvida|bradesco saude"], ["Financiamento", "financiamento|prestacao|parcela do carro|consorcio"]];
  function nomeConta(txt) { var t = " " + sa(txt) + " "; for (var i = 0; i < CONTA_NOMES.length; i++) if (new RegExp("(^|[^a-z])(" + CONTA_NOMES[i][1] + ")([^a-z]|$)").test(t)) return CONTA_NOMES[i][0]; return ""; }

  /* ================= gravações (o mesmo formato das páginas) ================= */
  var Lanca = {
    gastoCasa: function (o) {   /* orçamento familiar: c0 desc · c1 categoria · c2 tipo · c3 valor · c4 mês */
      var d = o.data || hoje(), l = ler("casa_orcamento"), it = { id: novoId("ag_"), c0: cap(o.descricao || o.categoria || "Gasto"), c1: o.categoria || categoria(o.descricao), c2: o.receita ? "Receita" : "Despesa", c3: String(num(o.valor)), c4: d.slice(0, 7), data: d, origem: o.origem || "agente" };
      l.push(it); gravar("casa_orcamento", l); return { id: it.id, onde: o.receita ? "Receitas da casa" : "Gastos da casa", link: "orcamento.html" };
    },
    contaPagar: function (o) {  /* contas a pagar: c0 nome · c1 valor · c2 vencimento · c3 pago */
      var l = ler("casa_contas"), it = { id: novoId("ag_"), c0: cap(o.descricao || nomeConta(o.descricao) || "Conta"), c1: String(num(o.valor)), c2: o.vencimento || hoje(), c3: o.pago ? "Sim" : "Não", origem: o.origem || "agente" };
      if (o.codigo) it.cod = String(o.codigo).replace(/\D/g, "");
      if (o.referencia) it.ref = o.referencia;
      l.push(it); gravar("casa_contas", l); return { id: it.id, onde: "Contas a pagar", link: "contas.html" };
    },
    fluxo: function (o) {       /* fluxo de caixa do negócio: c0 data · c1 Entrada/Saída · c2 valor · c3 descrição */
      var tipo = o.entrada ? "Entrada" : "Saída", l = ler("neg_fluxo"), it = { id: novoId("ag_"), c0: o.data || hoje(), c1: tipo, c2: String(num(o.valor)), c3: cap(o.descricao || tipo), origem: o.origem || "agente" };
      l.push(it); gravar("neg_fluxo", l); return { id: it.id, onde: "Lançamentos do negócio (" + tipo.toLowerCase() + ")", link: "lancamentos.html" };
    },
    tarefa: function (o) {
      var l = ler("agenda_tarefas"), it = { id: novoId("tf_"), titulo: cap(o.titulo || "Tarefa"), data: o.data || hoje(), hora: o.hora || "", cat: o.categoria || "tarefa", rep: "", nota: o.nota || "", feitos: [] };
      l.push(it); gravar("agenda_tarefas", l); return { id: it.id, onde: "Agenda", link: "index.html" };
    },
    custoEvento: function (o) {
      var l = ler("neg_eventos"), ev = l.filter(function (e) { return String(e.id) === String(o.eventoId); })[0];
      if (!ev) throw new Error("evento não encontrado");
      ev.gastos = ev.gastos || [];
      var g = { id: novoId("ct_"), desc: cap(o.descricao || "Custo"), valor: num(o.valor), data: o.data || hoje(), origem: o.origem || "agente" };
      if (o.caminho) g.caminho = o.caminho;
      ev.gastos.push(g); gravar("neg_eventos", l);
      try { var S = window.MOD && MOD["modules/sincronia"]; if (S && S.sincronizarTudo) S.sincronizarTudo(); } catch (e) { }
      return { id: g.id, onde: "Custos do evento " + (ev.nome || ""), link: "eventos.html?ev=" + encodeURIComponent(ev.id) };
    },
    eventos: function () {
      var h = hoje();
      return ler("neg_eventos").filter(function (e) { return e && e.nome; }).map(function (e) { return { id: e.id, nome: e.nome, data: e.data || "" }; })
        .sort(function (a, b) { var fa = (a.data || "") < h, fb = (b.data || "") < h; if (fa !== fb) return fa ? 1 : -1; return fa ? String(b.data).localeCompare(a.data) : String(a.data).localeCompare(b.data); });
    },
    acharEvento: function (nome) {
      var n = sa(nome).trim(); if (!n) return null;
      var evs = Lanca.eventos(), melhor = null, pts = 0;
      evs.forEach(function (e) { var en = sa(e.nome); var p = en === n ? 100 : en.indexOf(n) >= 0 || n.indexOf(en) >= 0 ? 60 : n.split(/\s+/).filter(function (w) { return w.length > 2 && en.indexOf(w) >= 0; }).length * 15; if (p > pts) { pts = p; melhor = e; } });
      return pts >= 15 ? melhor : null;
    },
    contaComCodigo: function (cod) { cod = String(cod || "").replace(/\D/g, ""); if (cod.length < 40) return null; return ler("casa_contas").filter(function (c) { return c.cod && c.cod === cod; })[0] || null; },
    categoria: categoria, nomeConta: nomeConta, CAT_CASA: CAT_CASA, num: num, hoje: hoje, ler: ler
  };
  window.BWLanca = Lanca;

  /* ================= consultas (calculadas no aparelho) ================= */
  function periodo(p) {
    var h = new Date(); h.setHours(0, 0, 0, 0);
    if (p === "hoje") return [ymd(h), ymd(h), "hoje"];
    if (p === "amanha") { var am = new Date(h); am.setDate(am.getDate() + 1); return [ymd(am), ymd(am), "amanhã"]; }
    if (p === "proxima_semana") { var ps = new Date(h); ps.setDate(ps.getDate() + 7 - ((ps.getDay() + 6) % 7)); var pf = new Date(ps); pf.setDate(pf.getDate() + 6); return [ymd(ps), ymd(pf), "na próxima semana"]; }
    if (p === "semana") { var a = new Date(h); a.setDate(a.getDate() - ((a.getDay() + 6) % 7)); return [ymd(a), ymd(h), "nesta semana"]; }
    if (p === "mes_passado") { var a2 = new Date(h.getFullYear(), h.getMonth() - 1, 1), b2 = new Date(h.getFullYear(), h.getMonth(), 0); return [ymd(a2), ymd(b2), "no mês passado"]; }
    if (p === "ano") return [h.getFullYear() + "-01-01", ymd(h), "neste ano"];
    return [ymd(new Date(h.getFullYear(), h.getMonth(), 1)), ymd(new Date(h.getFullYear(), h.getMonth() + 1, 0)), "neste mês"];
  }
  function itensAgenda(ini, fim) {   /* o mesmo cálculo da AGENDA da tela inicial; fora dela, uma versão simples */
    if (typeof window.BWAgendaItens === "function") { try { return window.BWAgendaItens(ini, fim); } catch (e) { } }
    var out = [], dentro = function (d) { return d && d >= ini && d <= fim; };
    ler("agenda_tarefas").forEach(function (t) {
      if (!t || !t.data) return;
      if (!t.rep) { if (dentro(t.data)) out.push({ tipo: "tarefa", data: t.data, hora: t.hora, titulo: t.titulo, feito: (t.feitos || []).indexOf(t.data) >= 0 }); return; }
      for (var d = deYmd(t.data), n = 0; ymd(d) <= fim && n < 400; n++) {
        var k = ymd(d); if (k >= ini) out.push({ tipo: "tarefa", data: k, hora: t.hora, titulo: t.titulo, feito: (t.feitos || []).indexOf(k) >= 0 });
        if (t.rep === "semanal") d.setDate(d.getDate() + 7); else if (t.rep === "mensal") d.setMonth(d.getMonth() + 1); else d.setDate(d.getDate() + 1);
      }
    });
    ler("casa_contas").forEach(function (c) { if (c && sa(c.c3) !== "sim" && dentro(c.c2)) out.push({ tipo: "pagamento", data: c.c2, titulo: c.c0, valor: num(c.c1) }); });
    ler("neg_eventos").forEach(function (e) { if (!e || /cancel/i.test(e.status || "")) return; if (dentro(e.data)) out.push({ tipo: "evento", data: e.data, titulo: e.nome });
      if (e.data && e.dataFim && e.dataFim > e.data) { var dd = new Date(e.data + "T12:00"), tot = Math.round((new Date(e.dataFim + "T12:00") - dd) / 86400000) + 1; for (var k = 2; k <= tot && k <= 62; k++) { dd.setDate(dd.getDate() + 1); var sd = dd.getFullYear() + "-" + ("0" + (dd.getMonth() + 1)).slice(-2) + "-" + ("0" + dd.getDate()).slice(-2); if (dentro(sd)) out.push({ tipo: "evento", data: sd, titulo: e.nome + " (dia " + k + " de " + tot + ")" }); } }
      if (e.montagem && e.montagem !== e.data && dentro(e.montagem)) out.push({ tipo: "evento", data: e.montagem, titulo: "Montagem — " + e.nome }); });
    return out;
  }
  var SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  function resumoDia(dia) {   /* "como está meu dia" — montado AQUI com os dados do aparelho; nada vai para a IA */
    var agora = new Date(), hh = agora.getHours(), d = new Date(agora); d.setHours(0, 0, 0, 0); if (dia === "amanha") d.setDate(d.getDate() + 1);
    var k = ymd(d), quando = dia === "amanha" ? "Amanhã" : "Hoje", nm = String(ui("nome", "") || ESTADO.nomeConta || "").trim(), nome = nm ? ", " + nm : "";
    var saud = dia === "amanha" ? "Beleza" + nome + "." : (hh < 12 ? "Bom dia" : hh < 18 ? "Boa tarde" : "Boa noite") + nome + "!";
    var its = itensAgenda(k, k).filter(function (i) { return !i.feito; }).sort(function (a, b) { return (a.hora || "99").localeCompare(b.hora || "99"); });
    var partes = [saud];
    if (its.length) partes.push(quando + " você tem " + its.length + " compromisso" + (its.length > 1 ? "s" : "") + ": " + its.slice(0, 5).map(function (i) { return (i.hora ? i.hora.replace(":00", "h").replace(":", "h") + ", " : "") + (i.titulo || "") + (i.tipo === "pagamento" ? " (pagar " + moeda(i.valor) + ")" : ""); }).join("; ") + (its.length > 5 ? "; e mais " + (its.length - 5) : "") + ".");
    else partes.push(quando + " a agenda está livre, uai.");
    var h0 = hoje(), lim = new Date(d); lim.setDate(lim.getDate() + 3);
    var abertas = ler("casa_contas").filter(function (c) { return c && sa(c.c3) !== "sim" && c.c2; });
    var venc = abertas.filter(function (c) { return c.c2 < h0; }), logo = abertas.filter(function (c) { return c.c2 >= h0 && c.c2 <= ymd(lim) && c.c2 !== k; });
    if (venc.length) partes.push("Atenção: " + venc.length + " conta" + (venc.length > 1 ? "s vencidas" : " vencida") + ", somando " + moeda(venc.reduce(function (t, c) { return t + num(c.c1); }, 0)) + ".");
    if (logo.length) partes.push(logo.length + " conta" + (logo.length > 1 ? "s vencem" : " vence") + " nos próximos dias" + (logo.length === 1 ? ": " + logo[0].c0 + ", dia " + br(logo[0].c2).slice(0, 5) : "") + ".");
    var ini = new Date(d); ini.setDate(ini.getDate() - 30); var ont = new Date(d); ont.setDate(ont.getDate() - 1);
    var atras = dia === "amanha" ? [] : itensAgenda(ymd(ini), ymd(ont)).filter(function (i) { return !i.feito && i.tipo === "tarefa"; });
    if (atras.length) partes.push("E tem " + atras.length + " tarefa" + (atras.length > 1 ? "s atrasadas" : " atrasada") + " esperando você.");
    var fimS = new Date(d); fimS.setDate(fimS.getDate() + 7);
    var prox = ler("neg_eventos").filter(function (e) { return e && e.nome && e.data > k && e.data <= ymd(fimS) && !/cancel/i.test(e.status || ""); }).sort(function (a, b) { return String(a.data).localeCompare(b.data); })[0];
    if (prox) partes.push("Próximo evento: " + prox.nome + ", " + SEMANA[deYmd(prox.data).getDay()] + " dia " + br(prox.data).slice(0, 5) + ".");
    partes.push(its.length || venc.length ? ["Bora pra cima!", "Conta comigo.", "Qualquer coisa é só me chamar."][Math.floor(Math.random() * 3)] : "Aproveita o respiro!");
    return partes.join(" ");
  }
  function consultar(q) {
    var per = periodo(q.periodo), ini = per[0], fim = per[1], f = sa(q.filtro || "").trim(), bate = function (txt) { return !f || sa(txt).indexOf(f) >= 0; };
    if (q._ini) { ini = fim = q._ini; var am0 = new Date(); am0.setDate(am0.getDate() + 1); per[2] = q._ini === hoje() ? "hoje" : q._ini === ymd(am0) ? "amanhã" : (deYmd(q._ini).getDay() % 6 ? "na " : "no ") + SEMANA[deYmd(q._ini).getDay()] + ", dia " + br(q._ini).slice(0, 5); }
    if (/^(lucro|cache|clientes|indicadores)$/.test(q.fonte || "")) return consultaPro(q, ini, fim, per[2]);
    if (q.fonte === "eventos") { var evs = ler("neg_eventos").filter(function (e) { return e && e.nome && String(e.dataFim || e.data || "") >= hoje() && !/cancel/i.test(e.status || ""); }).sort(function (x, y) { return String(x.data).localeCompare(String(y.data)); });
      if (!evs.length) return "Nenhum evento marcado daqui para frente.";
      return "Próximos eventos: " + evs.slice(0, 6).map(function (e) { return br(e.data).slice(0, 5) + " " + e.nome + (e.local ? " (" + e.local + ")" : ""); }).join("; ") + "."; }
    if (q.fonte === "agenda") {
      var its = itensAgenda(ini, fim).filter(function (i) { return !i.feito && bate(i.titulo); })
        .sort(function (a, b) { return (a.data + (a.hora || "99")).localeCompare(b.data + (b.hora || "99")); });
      if (!its.length) return "Nada na agenda " + per[2] + (f ? " com \"" + q.filtro + "\"" : "") + ". Agenda livre!";
      var um = ini === fim, txt = its.slice(0, 8).map(function (i) {
        return (um ? "" : br(i.data).slice(0, 5) + " ") + (i.hora ? i.hora.replace(":00", "h") + " " : "") + (i.titulo || "") + (i.tipo === "pagamento" ? " (pagar " + moeda(i.valor) + ")" : "");
      }).join("; ");
      return "Você tem " + its.length + " compromisso" + (its.length > 1 ? "s" : "") + " " + per[2] + ": " + txt + (its.length > 8 ? "; e mais " + (its.length - 8) + "." : ".");
    }
    if (q.fonte === "contas") {
      var abertas = ler("casa_contas").filter(function (c) { return sa(c.c3) !== "sim" && bate(c.c0); }).sort(function (a, b) { return String(a.c2).localeCompare(String(b.c2)); });
      var tot = abertas.reduce(function (s, c) { return s + num(c.c1); }, 0);
      if (!abertas.length) return "Nenhuma conta em aberto" + (f ? " com \"" + q.filtro + "\"" : "") + ". 🎉";
      var p = abertas[0];
      return "Você tem " + abertas.length + " conta" + (abertas.length > 1 ? "s" : "") + " em aberto, somando " + moeda(tot) + ". A próxima é " + p.c0 + ", " + moeda(num(p.c1)) + ", vence " + br(p.c2) + ".";
    }
    if (q.fonte === "negocio") {
      var ent = 0, sai = 0;
      ler("neg_fluxo").forEach(function (x) { var d = String(x.c0 || ""); if (d < ini || d > fim || !bate((x.c3 || "") + " " + (x.c1 || ""))) return; if (sa(x.c1).indexOf("entrada") === 0) ent += num(x.c2); else sai += num(x.c2); });
      return "Negócio " + per[2] + (f ? " (\"" + q.filtro + "\")" : "") + ": entradas " + moeda(ent) + ", saídas " + moeda(sai) + ", resultado " + moeda(ent - sai) + ".";
    }
    var gasto = 0, rec = 0, n = 0;
    ler("casa_orcamento").forEach(function (x) {
      var d = x.data || ((x.c4 || "") + "-01"); if (!x.data) { if ((x.c4 || "") < ini.slice(0, 7) || (x.c4 || "") > fim.slice(0, 7)) return; } else if (d < ini || d > fim) return;
      if (!bate((x.c0 || "") + " " + (x.c1 || ""))) return;
      if (sa(x.c2).indexOf("receita") === 0) rec += num(x.c3); else { gasto += num(x.c3); n++; }
    });
    return "Casa " + per[2] + (f ? " com \"" + q.filtro + "\"" : "") + ": " + moeda(gasto) + " em " + n + " gasto" + (n === 1 ? "" : "s") + (rec ? " · receitas " + moeda(rec) : "") + ".";
  }

  /* ================= páginas ================= */
  var PAGINAS = { inicio: ["index.html", "Início"], agenda: ["index.html", "Agenda"], contas: ["contas.html", "Contas a pagar"], orcamento: ["orcamento.html", "Orçamento da casa"],
    reserva: ["reserva.html", "Reserva"], fluxo: ["lancamentos.html", "Lançamentos"], custos: ["lancamentos.html", "Lançamentos"], eventos: ["eventos.html", "Eventos"],
    orcamentos: ["propostas.html", "Gerador de orçamento"], painel: ["financeiro-painel.html", "Painel financeiro"], equipe: ["equipe.html", "Gestão de pessoas"],
    crm: ["crm.html", "CRM"], funil: ["captacao.html", "Funil"], fotos: ["fotos.html", "Editor de fotos"], criador: ["criador.html", "Criador IA"],
    leitor: ["leitor.html", "Leitor de contas"], investimentos: ["investimentos-painel.html", "Investimentos"], pdf: ["pdf.html", "PDF"],
    transcricao: ["transcricao.html", "Transcrição"], assistente: ["assistente.html", "Assistente de texto"], ferramentas: ["ferramentas.html", "Ferramentas"],
    video: ["video.html", "Editor de vídeo"], motion: ["motion.html", "Estúdio de motion"], telas: ["telas.html", "Telas em movimento"], tresd: ["3d.html", "Estúdio 3D"],
    album: ["album3d.html", "Álbum 3D"], colagem: ["colagem.html", "Foto colagem"], redes: ["redes.html", "Redes sociais"], presskit: ["presskit.html", "Press kit"], personagens: ["personagens.html", "Personagens"],
    reels: ["reels.html", "BW Reels Pro"], promptia: ["promptia.html", "Prompt IA"], indicadores: ["indicadores.html", "Indicadores da empresa"], prolabore: ["prolabore.html", "Pró-labore e lucro"], cnpj: ["cnpj.html", "Meu CNPJ"],
    conexoes: ["conexoes.html", "Conexões"], hub: ["central.html", "BW Hub Pro"], academia: ["academia.html", "Academia IA"], tutoriais: ["tutoriais.html", "Tutoriais"],
    config: ["config.html", "Configurações"], marketing: ["marketing.html", "Marketing"], empresa: ["negocio.html", "Minha empresa"], casa: ["casa.html", "Minha casa"] };

  var PIADAS = ["Sabe por que o microfone foi ao médico? Porque estava com muita microfonia!",
    "O que a câmera disse para a foto tremida? Calma, respira, que eu te dou um foco!",
    "Por que o técnico de som não briga com ninguém? Porque ele sempre equaliza as coisas.",
    "Qual é o doce preferido do cinegrafista? Pé de moleque em câmera lenta!",
    "Mineiro não perde o evento, uai. No máximo chega na hora do pão de queijo.",
    "Por que a planilha foi à terapia? Tinha muitas células mal resolvidas.",
    "O cabo XLR disse para o P10: a gente até não combina, mas com um adaptador dá certo!",
    "Sabe qual é o cúmulo da organização? Agendar um lembrete para lembrar de olhar os lembretes. Ainda bem que isso eu faço por você!"];
  /* ================= entender: números por extenso ================= */
  var UN = { zero: 0, um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19,
    vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900 };
  function extenso(t) {   /* "trinta e cinco reais" → "35 reais"; "mil e duzentos" → "1200" */
    return t.replace(/((?:(?:zero|uma?|duas|dois|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|quatorze|catorze|quinze|dezesseis|dezessete|dezoito|dezenove|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|cem|cento|duzent[oa]s|trezentos|quatrocentos|quinhentos|seiscentos|setecentos|oitocentos|novecentos|mil)(?:\s+e\s+|\s+)?)+)/g, function (m) {
      var ws = m.trim().split(/\s+/).filter(function (w) { return w !== "e"; }), tot = 0, cur = 0, ok = false;
      ws.forEach(function (w) { if (w === "mil") { tot += (cur || 1) * 1000; cur = 0; ok = true; } else if (UN[w] != null) { cur += UN[w]; ok = true; } });
      return ok ? " " + (tot + cur) + " " : m;
    });
  }

  /* ================= entender: no aparelho (sem IA) ================= */
  var DIAS = [["domingo"], ["segunda"], ["terca"], ["quarta"], ["quinta"], ["sexta"], ["sabado"]];
  function dataDe(t) {
    var b = new Date(), m; b.setHours(0, 0, 0, 0);
    var mais = function (n) { var d = new Date(b); d.setDate(d.getDate() + n); return d; };
    if (/depois de amanha/.test(t)) return ymd(mais(2));
    if (/amanha/.test(t)) return ymd(mais(1));
    if (/anteontem/.test(t)) return ymd(mais(-2));
    if (/ontem/.test(t)) return ymd(mais(-1));
    if ((m = t.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/))) { var a = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : b.getFullYear(); return ymd(new Date(a, +m[2] - 1, +m[1])); }
    if ((m = t.match(/dia (\d{1,2})/))) { var dd = +m[1], d1 = new Date(b.getFullYear(), b.getMonth(), dd); if (d1 < b && /vence|vencimento|pagar|conta|boleto|lembr|tarefa|reuniao/.test(t)) d1 = new Date(b.getFullYear(), b.getMonth() + 1, dd); return ymd(d1); }
    for (var i = 0; i < 7; i++) if (new RegExp("(^|\\s)" + DIAS[i][0] + "(-feira)?(\\s|$)").test(t)) { var n = (i - b.getDay() + 7) % 7; if (n === 0) n = 7; return ymd(mais(n)); }
    return "";
  }
  function acentos(resto, original) {   /* devolve as palavras como foram ditas (com acento): "reuniao golden" → "reunião Golden" */
    var ws = String(original || "").split(/[\s,;!?]+/).filter(Boolean);
    return resto.split(" ").filter(Boolean).map(function (r) { var w = ws.filter(function (x) { return sa(x.replace(/[^\wÀ-ÿ]/g, "")) === r; })[0]; return w ? w.replace(/[^\wÀ-ÿ'-]/g, "") : r; }).join(" ");
  }
  function entenderLocal(texto) {
    var t = " " + extenso(sa(texto)).replace(/[!?;]/g, " ").replace(/\s+/g, " ") + " ", m, valor = 0;
    t = t.replace(/^ (ok |ei |oi |ola |e ai |fala )?(tio claudio|claudio|tio|agente|robo|assistente|brightway)[ ,]*/, " "); var nAss = nomeNorm(); if (nAss) t = t.replace(new RegExp("^ (ok |ei |oi |ola |e ai |fala )?" + nAss + "[ ,]*"), " ");
    var tt = t.trim();
    /* 11/12 (PRO × FREE): desfazer e perguntas do PRO também sem IA */
    var pq = pesquisaDe(texto); if (pq) return [pq];
    var cc0 = compraDe(texto); if (cc0) return [cc0];
    if (/^(desfaz|desfazer|desfaca|volta (o que (voce )?fez|isso|atras)|cancela o que (voce )?fez)( .*)?$/.test(tt)) return [{ tipo: "desfazer" }];
    if (/quanto (eu )?(lucrei|ganhei de lucro)|qual (foi |e )?(o )?(meu )?lucro|meu lucro/.test(tt)) return [{ tipo: "consulta", fonte: "lucro", periodo: /ano/.test(tt) ? "ano" : /passado/.test(tt) ? "mes_passado" : "mes" }];
    if (/caches? (a pagar|pendentes?|em aberto)|quanto devo (de cache|pra equipe|para a equipe)/.test(tt)) return [{ tipo: "consulta", fonte: "cache" }];
    if (/ponto de equilibrio|margem de contribuicao/.test(tt)) return [{ tipo: "consulta", fonte: "indicadores", periodo: "mes" }];
    if (/(maiores|melhores?) clientes?|quem (mais )?me paga mais/.test(tt)) return [{ tipo: "consulta", fonte: "clientes", periodo: /ano/.test(tt) ? "ano" : "ano" }];
    if (/proximos eventos|meus eventos|quais eventos (eu )?tenho/.test(tt)) return [{ tipo: "consulta", fonte: "eventos" }];
    /* 11/12: mexer no que já existe também sem IA — "apaga a reunião de quinta", "já paguei a conta de luz", "conclui o orçamento" */
    var mx = tt.match(/^(apaga|apague|apagar|tira|tire|tirar|remove|remova|remover|cancela|cancele|cancelar|exclui|exclua|excluir|deleta|desmarca|desmarque) (.+)$/) || null, ac = "apagar";
    if (!mx) { var mc = tt.match(/^(ja )?(paguei|conclui|concluir|terminei|fiz|marca como feit[oa]|marca como pag[oa]|da baixa n[ao]) (.+)$/);   /* com número é lançamento ("paguei 120 de uber"), não concluir */
      if (mc && !/\d/.test(mc[3])) { ac = "concluir"; mx = [mc[0], mc[2], mc[3]]; } }
    if (mx && !/\d+ ?(reais|real)/.test(mx[2])) { var dm = dataDe(" " + mx[2] + " "); return [{ tipo: "mexer", acao: ac, alvo: mx[2].replace(/\b(de |na |no |da |do )?(hoje|amanha|segunda|terca|quarta|quinta|sexta|sabado|domingo)( feira)?\b/g, " ").replace(/\s+/g, " ").trim(), data: dm || "" }]; }
    /* conversa (sem IA): despedida, agradecimento, saudação/resumo, piada, quem é você */
    if (/^(tchau|ate mais|ate logo|falou|so isso|e so isso|pode parar|chega|encerrar|desliga|para|pare)( (tio )?(claudio|obrigad[oa]|valeu|por hoje|de ouvir))*$/.test(tt) || /^(tchau|ate mais|ate logo|so isso)( |$)/.test(tt) || /^(obrigad[oa]|valeu)( .*)? (so isso|tchau)/.test(tt)) return [{ tipo: "fim" }];
    if (/^(obrigad[oa]|valeu|brigad[oa])/.test(tt) && tt.split(" ").length <= 4) return [{ tipo: "responder", texto: "Por nada! Tamo junto, é só me chamar." }];
    if (/como (esta|ta|vai|e) (o )?meu dia|resumo do (meu )?dia|o que tem (pra|para) hoje|^(bom dia|boa tarde|boa noite)( .*)?$/.test(tt)) return [{ tipo: "resumo_dia", dia: /amanha/.test(tt) ? "amanha" : "hoje" }];
    if (/piada|me faz rir|algo engracado/.test(tt)) return [{ tipo: "responder", texto: PIADAS[Math.floor(Math.random() * PIADAS.length)] }];
    if (/quem (e|eh) voce|qual (e )?(o )?seu nome|como (voce )?se chama/.test(tt)) return [{ tipo: "responder", texto: "Eu sou " + (window.BWAssistente ? BWAssistente.quem() : "o seu assistente virtual") + " aqui na Brightway. Lanço gastos, contas e tarefas, conto como está o seu dia e ainda solto umas piadas." }];
    if (/^(oi|ola|e ai|opa|fala)( tudo bem| beleza)?$/.test(tt) || /^tudo (bem|bom|certo)/.test(tt)) return [{ tipo: "responder", texto: "Opa, tudo bão por aqui! Em que posso ajudar? Pode pedir um lançamento, uma tarefa ou perguntar como está o seu dia." }];
    var mn = String(texto).match(/(?:me chama(?:r)? de|pode me chamar de|meu nome [eé]) ([A-Za-zÀ-ÿ]{2,20})/i);
    if (mn) { uiSet("nome", cap(mn[1])); return [{ tipo: "responder", texto: "Combinado, " + cap(mn[1]) + "! Vou te chamar assim." }]; }
    /* 11/12: "passa o dentista para sexta às 10" = mudar um item que JÁ EXISTE (com o nome do item antes do "para"); "muda para as 15h" segue sendo ajustar o último pedido */
    var mm2 = tt.match(/^(muda|mude|mudar|troca|troque|passa|passe|remarca|remarque|adia|adie|transfere|altera|altere|joga) (o |a |os |as )?(.+?) (para|pra|pro) (.+)$/);
    if (mm2 && !/^(as |a |\d)/.test(mm2[3]) && candidatos({ alvo: mm2[3], acao: "alterar" }).length) {
      var t2 = " " + mm2[5] + " ", nv = {}, mh2 = t2.match(/(?:as|a) (\d{1,2})(?:h| horas|:)?(\d{2})?(?=\s)/) || t2.match(/ (\d{1,2})h(\d{2})?(?=\s)/), dj2 = dataDe(t2), mv2 = t2.match(/(?:r\$ ?)?([\d.]+(?:,\d{1,2})?) reais/);
      if (mh2 && +mh2[1] < 24) nv.hora = dois(+mh2[1]) + ":" + dois(+(mh2[2] || 0)); if (dj2) nv.data = dj2; if (mv2) nv.valor = num(mv2[1]);
      return [{ tipo: "mexer", acao: "alterar", alvo: mm2[3], novo: nv }];
    }
    /* corrigir o último pedido: "muda para as 15h", "na verdade foi 50" */
    if (/^(muda|mude|mudar|troca|troque|trocar|altera|altere|alterar|passa|corrige|na verdade|melhor|nao,? )/.test(tt)) {
      var aj = { tipo: "ajustar" }, mh = t.match(/(?:as|a|para|pra) (\d{1,2})(?:h| horas|:)?(\d{2})?(?=\s)/) || t.match(/ (\d{1,2})h(\d{2})?(?=\s)/), dj = dataDe(t), mv = t.match(/(?:foi|era|e|valor|para|pra) (?:r\$ ?)?([\d.]+(?:,\d{1,2})?)(?: reais)?(?=\s)/);
      if (mh && +mh[1] < 24 && (!/reais|r\$/.test(t) || /h| horas|:/.test(mh[0]))) aj.hora = dois(+mh[1]) + ":" + dois(+(mh[2] || 0));
      else if (mv) aj.valor = num(mv[1]);
      if (dj) aj.data = dj;
      if (aj.hora || aj.data || aj.valor) return [aj];
    }
    if ((m = t.match(/r\$ ?([\d.]+(?:,\d{1,2})?)/)) || (m = t.match(/([\d.]+(?:,\d{1,2})?) ?(?:reais|real|conto|contos|pila|r\$)/)) || (m = t.match(/(?:de|valor|por|custou|paguei|gastei|recebi) ([\d.]+(?:,\d{1,2})?)(?=\s)/))) valor = num(m[1]);
    var semHora = t.replace(/(?:as|a) \d{1,2}(?:h\d{0,2}| horas|:\d{2})?(?=\s)/g, " ").replace(/ \d{1,2}h\d{0,2}(?=\s)/g, " ").replace(/dia \d{1,2}/g, " ").replace(/\d{1,2}\/\d{1,2}(\/\d{2,4})?/g, " ");
    var dinheiroDito = /r\$|reais|real|conto|pila|centavos/.test(t);
    if (!valor && (m = semHora.match(/ (\d+(?:[.,]\d{1,2})?) (?:e (\d{1,2}) centavos)?/)) && (dinheiroDito || !/lembr|tarefa|agend|reuniao|compromisso/.test(t))) valor = num(m[1]) + (m[2] ? +m[2] / 100 : 0);
    var data = dataDe(t), hora = /de manha|pela manha/.test(t) ? "09:00" : /a tarde|de tarde/.test(t) ? "14:00" : /a noite|de noite/.test(t) ? "19:00" : "";
    if ((m = t.match(/ as (\d{1,2})(?:h| horas|:)?(\d{2})?(?=\s)/)) || (m = t.match(/ (?:a|para|pra) (\d{1,2})(?:h| horas|:)(\d{2})?(?=\s)/)) || (m = t.match(/ (\d{1,2})h(\d{2})?(?=\s)/)) || (m = t.match(/ (\d{1,2}) horas(?=\s)/))) { var hh = +m[1], mm = +(m[2] || 0); if (hh < 24 && mm < 60) hora = dois(hh) + ":" + dois(mm); }
    /* perguntas sobre a agenda (o mesmo que a tela inicial mostra) */
    if (/(o que|oque|que) (eu )?(tenho|tem|vou fazer)|meus compromissos|minha agenda|como (esta|ta) (a )?(minha )?agenda|tenho (algum|algo|compromisso|reuniao|evento)|qual (e |o )?(meu )?proximo (compromisso|evento)|quais (sao )?(os )?(meus )?(compromissos|eventos|tarefas)/.test(t) && !/gast|pague|recebi|entrou|saiu|devo/.test(t)) {
      var pa = /depois de amanha/.test(t) ? null : /amanha/.test(t) ? "amanha" : /proxima semana|semana que vem/.test(t) ? "proxima_semana" : /semana/.test(t) ? "semana" : /mes/.test(t) ? "mes" : /proximo/.test(t) ? "mes" : "hoje";
      if (!pa) { var dd2 = dataDe(t); return [{ tipo: "consulta", fonte: "agenda", periodo: "hoje", filtro: "", _ini: dd2 }]; }
      return [{ tipo: "consulta", fonte: "agenda", periodo: pa, filtro: "" }];
    }
    /* perguntas */
    if (/quanto (eu )?(gastei|gasto|paguei|recebi|entrou|saiu|devo|tenho)|qual (o )?(total|saldo)|resumo|quais (as )?contas|o que (tenho|vence)/.test(t)) {
      var fonte = /conta|vence|devo|boleto/.test(t) ? "contas" : /negocio|empresa|caixa|bw|evento|recebi|entrou/.test(t) ? "negocio" : "casa";
      var per = /hoje/.test(t) ? "hoje" : /semana/.test(t) ? "semana" : /mes passado/.test(t) ? "mes_passado" : /ano/.test(t) ? "ano" : "mes";
      var fm = t.match(/(?:com|de|em) ([a-z]+)(?:\s|$)/), filtro = fm && !/(hoje|mes|semana|ano|contas?|negocio|casa|gasto|gastos|reais)/.test(fm[1]) ? fm[1] : "";
      return [{ tipo: "consulta", fonte: fonte, periodo: per, filtro: filtro }];
    }
    /* abrir página */
    if ((m = t.match(/(?:abr(?:e|ir|a)|mostr(?:a|ar|e)|ir para|vai para|entra(?:r)? (?:no|na|em)) (?:o |a |os |as |no |na |minha |meu )?(.+?) ?$/)) && !valor) {
      var alvo = sa(m[1]), chave = null;
      [["video", "editor de video|video"], ["motion", "motion"], ["telas", "telas"], ["tresd", "3d|tres d|estudio 3"], ["album", "album"], ["colagem", "colagem|carrossel"], ["redes", "redes sociais|indicadores das redes|rede social"],
        ["presskit", "press ?kit"], ["personagens", "personage"], ["reels", "reels?"], ["promptia", "prompt"], ["indicadores", "indicador"], ["prolabore", "pro.?labore"], ["cnpj", "meu cnpj|cnpj|chaves? pix"],
        ["conexoes", "conex"], ["hub", "hub|central|meus apps"], ["academia", "academia|curso"], ["tutoriais", "tutoria"], ["config", "configura|aparencia"], ["marketing", "marketing"], ["contas", "conta"], ["orcamento", "orcamento da casa|gastos da casa"], ["fluxo", "fluxo|caixa"], ["eventos", "evento"], ["orcamentos", "gerador|proposta|orcamentos"], ["painel", "painel|financeiro"],
        ["equipe", "equipe|pessoas"], ["funil", "funil"], ["crm", "crm|cliente"], ["fotos", "foto"], ["criador", "criador|convite|post"], ["leitor", "leitor|comprovante"], ["investimentos", "investimento"],
        ["agenda", "agenda"], ["inicio", "inicio|home"], ["reserva", "reserva"], ["custos", "custo|cache"], ["pdf", "pdf"], ["transcricao", "transcri"], ["ferramentas", "ferramenta"], ["empresa", "minha empresa|^empresa|^negocio"], ["casa", "minha casa|^casa"]]
        .some(function (p) { if (new RegExp(p[1]).test(alvo)) { chave = p[0]; return true; } return false; });
      if (chave) return [{ tipo: "abrir", pagina: chave }];
    }
    /* o que é */
    var tipo = "";
    var TAREFA = /lembr|tarefa|agend|reuniao|compromisso|tenho que|preciso|precisa|ir (ao|a|na|no|pra|para)|levar|buscar|pegar|ligar|visitar|consulta|marcar|me avis|nao esquecer|entregar|enviar|mandar|fazer|encontro|almoco com|jantar com|call|treino|academia|medico|dentista/;
    if (TAREFA.test(t) && !dinheiroDito && !valor) tipo = "tarefa";
    else if (/lembr|tarefa|agend|reuniao|compromisso/.test(t) && !dinheiroDito) tipo = "tarefa";
    else if (/recebi|receber|entrada|entrou|pagaram|me pagou|faturei/.test(t) && valor) tipo = /casa|salario|familia/.test(t) ? "receita_casa" : "entrada_negocio";
    else if (/conta de|boleto|fatura|vence|vencimento|conta a pagar|pra pagar|para pagar/.test(t) && valor) tipo = "conta_pagar";
    else if (/lembr|tarefa|agend|reuniao|compromisso|marca(r)? |anota/.test(t) && !valor) tipo = "tarefa";
    else if (valor) tipo = /evento|montagem|cache/.test(t) ? "custo_evento" : /negocio|empresa|bw |equipamento|cliente|trabalho/.test(t) ? "gasto_negocio" : "gasto_casa";
    else if (/lembr|tarefa|agend|reuniao/.test(t)) tipo = "tarefa";
    else if (!valor && (hora || dataDe(t)) && t.trim().split(" ").length >= 2) tipo = "tarefa";   /* "dentista sexta às 15h" */
    else if (/gastei|gasto|paguei|comprei|despesa/.test(t)) tipo = /negocio|empresa|evento/.test(t) ? "gasto_negocio" : "gasto_casa";   /* sem valor: mostra o cartão para completar */
    if (!tipo) return [{ tipo: "nada" }];
    /* descrição: o que sobra tirando as palavras de comando */
    var resto = t.replace(/r\$ ?[\d.,]+|[\d.,]+ ?(?:reais|real|contos?|pila)|\d+[.,]?\d* centavos/g, " ").replace(/\d{1,2}\/\d{1,2}(\/\d{2,4})?/g, " ").replace(/ (as|a) \d{1,2}(h|:\d{2}| horas)?(\d{2})?/g, " ").replace(/ \d{1,2} horas/g, " ").replace(/ \d+(h\d{0,2})? /g, " ")
      .replace(/\b(lanc(a|e|ar)|lance|lancar|registr(a|e|ar)|anot(a|e|ar)|coloc(a|e|ar)|cri(a|e|ar)|adicion(a|e|ar)|bot(a|e|ar)|me lembr(a|e|ar)( de)?|lembr(a|e|ete|ar)( de| que)?|tenho que|preciso( de)?|me avis(a|e|ar)( de| que)?|nao esquecer( de)?|de manha|a tarde|a noite|marc(a|e|ar)|agend(a|e|ar)|uma?|o|a|os|as|nos|nas|no|na|do|da|dos|das|de|em|para|pra|pro|por|com|como|que|eu|gastei|gasto|gastos|paguei|comprei|recebi|receber|entrada|valor|reais|conta a pagar|conta de|conta|boleto|fatura|vence|vencimento|dia|hoje|amanha|depois|ontem|anteontem|tarefa|lembrete|casa|negocio|empresa|evento|segunda|terca|quarta|quinta|sexta|sabado|domingo|feira|e)\b/g, " ")
      .replace(/ [\d.,]+(?= |$)/g, " ").replace(/\s+/g, " ").trim();
    var evAchado = tipo === "custo_evento" ? (Lanca.acharEvento(t) || null) : null;
    if (evAchado) { var tirar = sa(evAchado.nome).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 1; }); resto = resto.split(" ").filter(function (w) { return tirar.indexOf(w) < 0; }).join(" "); }
    resto = acentos(resto, texto);
    var o = { tipo: tipo, valor: valor };
    if (tipo === "tarefa") { o.titulo = cap(resto || "Tarefa"); o.data = data || hoje(); o.hora = hora; o.categoria = /reuniao|call/.test(t) ? "reuniao" : /medic|dentista|exame|academia/.test(t) ? "saude" : /cliente|orcamento|evento|edic|grava|transmiss/.test(t) ? "trabalho" : /mercado|faxina|lavar|limpar|casa/.test(t) ? "casa" : "tarefa"; }
    else if (tipo === "conta_pagar") { o.descricao = nomeConta(t) || cap(resto || "Conta"); o.vencimento = data || hoje(); }
    else if (tipo === "custo_evento") { o.evento = evAchado ? evAchado.nome : ""; o.descricao = cap(resto || "Custo"); o.data = data || hoje(); }
    else { o.descricao = cap(resto || (tipo.indexOf("entrada") >= 0 || tipo === "receita_casa" ? "Entrada" : "Gasto")); o.data = data || hoje(); if (tipo === "gasto_casa") o.categoria = categoria(t); }
    return [o];
  }

  /* ================= entender: IA Brightway ================= */
  async function sessao() { try { var c = window.BWSync && BWSync.cliente && BWSync.cliente(); var s = c ? await c.auth.getSession() : null; return (s && s.data && s.data.session) || null; } catch (e) { return null; } }
  /* 11/12 (dono: "dificuldade em lançar pelo assistente"): a resposta da IA às vezes chega CORTADA no meio do JSON (medido no ar: parou em
     …"data":"2026-12-11" sem fechar) — antes isso era jogado fora e o pedido caía no entendimento simples do aparelho, que erra mais.
     Agora o JSON cortado é FECHADO (aspas, chaves e colchetes que faltam) e aproveitado; campo cortado pela metade é descartado. */
  function fecharJson(t) {
    var pilha = [], str = false, esc = false, i, c, ultOk = -1;
    for (i = 0; i < t.length; i++) { c = t[i];
      if (str) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') str = false; continue; }
      if (c === '"') str = true; else if (c === "{" || c === "[") pilha.push(c); else if (c === "}" || c === "]") { pilha.pop(); if (!pilha.length) ultOk = i; } }
    if (!pilha.length && !str) return t;
    var r = t; if (str) r += '"';
    r = r.replace(/,\s*$/, "").replace(/,\s*"[^"]*"\s*:?\s*$/, "").replace(/:\s*$/, ': ""');   /* vírgula solta, chave sem valor */
    for (i = pilha.length - 1; i >= 0; i--) r += pilha[i] === "{" ? "}" : "]";
    return r;
  }
  function jsonDe(t) { t = String(t || "").replace(/```(json)?/g, ""); var a = t.indexOf("{"); if (a < 0) return null; var b = t.lastIndexOf("}");
    if (b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { } }
    try { var o = JSON.parse(fecharJson(t.slice(a))); if (o && typeof o === "object") { o.cortado = true; return o; } } catch (e2) { }
    return null; }
  var SISTEMA = 'Você é ' + (window.BWAssistente ? BWAssistente.nome() : "Assistente") + ', o assistente virtual de voz da Brightway (casa + produtora de eventos do Marcos, mineiro). Jeito descontraído e caloroso, um toque mineiro ("uai", "trem bão") com moderação.\n' +
    'Responda SÓ com JSON, CADA ação com "tipo": {"acoes":[{"tipo":"tarefa","titulo":"Ligar para o cliente","data":"2026-01-02","hora":"10:00","categoria":"trabalho"}],"resposta":""}\n' +
    'Tipos:\n- gasto_casa: descricao, valor, categoria, data\n- receita_casa / gasto_negocio / entrada_negocio: descricao, valor, data\n' +
    '- conta_pagar: descricao (Energia, Água…), valor, vencimento\n' +
    '- tarefa: titulo, data, hora ("HH:MM" ou ""), categoria (tarefa, trabalho, pessoal, casa, saude, reuniao) — lembretes, compromissos, "tenho que", "preciso"\n' +
    '- custo_evento: evento (nome EXATO da lista), descricao, valor, data\n' +
    '- compra_cartao: descricao, valor, modo (total|parcela: o valor dito é o total ou o de cada parcela), parcelas (1 = à vista), cartao (apelido, ex. "Nubank"), onde (casa|negocio|evento), evento, categoria, data (da compra) — compra no cartão de crédito ou parcelada: "comprei uma TV de 2 mil em 10x no Nubank"\n' +
    '- pesquisar: modo (ciencia|web), pergunta (completa, entendível sozinha) — ciencia: estudos, evidência, "faz mal?", "funciona?"; web: notícia, preço, lei, imposto, prazo, quem é, produto, regra, tudo que muda com o tempo ou de que você não tem certeza. Você CONSEGUE pesquisar\n' +
    '- consulta: fonte (agenda|casa|negocio|contas|lucro|cache|clientes|eventos|indicadores), periodo (hoje|amanha|semana|proxima_semana|mes|mes_passado|ano), data (AAAA-MM-DD se for UM dia, ex. "quinta"), filtro — perguntas sobre os DADOS dele\n' +
    '- resumo_dia: dia (hoje|amanha) — SÓ quando pede o resumo do dia/agenda: "como está meu dia", "bom dia", "o que tem pra hoje"\n' +
    '- ajustar: só os campos a mudar (hora, data, valor, titulo, descricao) — corrigir o ÚLTIMO pedido desta conversa: "muda para as 15h", "na verdade foi 50"\n' +
    '- evento: nome, data, dataFim (último dia, se for de vários dias), montagem, local, cliente, valor (contratado), equipe (nome da equipe), status (Orçamento|Confirmado) — criar um EVENTO de trabalho: "cria o evento da Arte Eventos dia 20 no Minascentro"\n' +
    '- cache: colab (nome da pessoa), evento (nome EXATO da lista), valor, pago (true|false) — cachê da equipe: "lança 300 de cachê pro Anderson no evento Sicoob"\n' +
    '- contato: nome, empresa, tel, servico, dataEvento, obs — novo cliente/contato no funil de vendas (CRM): "anota a Juliana da Cooperativa, quer transmissão em março"\n' +
    '- desfazer: — desfazer o que o assistente acabou de fazer: "desfaz", "volta o que você fez"\n' +
    '- mexer: acao (apagar|concluir|alterar), alvo (palavras que identificam o item, ex. "reunião com a Golden", "conta de luz", "dentista"), data (dia em que o item está, se a pessoa disse), novo {data, hora, titulo, valor} (só em alterar) — mexer em algo que JÁ EXISTE na agenda, nas contas, nos lançamentos ou nos eventos: "tira/apaga/cancela a reunião de quinta", "já paguei a luz", "concluí o orçamento da Golden", "passa o dentista para sexta às 10"\n' +
    '- responder: texto — conversa, desabafo, piada, conta rápida, ideia, explicação simples que não muda (1 a 3 frases faladas, sem emoji nem markdown)\n' +
    '- fim: despedida curta em "resposta" ("tchau", "só isso", "pode parar")\n- nada: peça em "resposta" o que falta\n' +
    'Regras: valor número com ponto; datas AAAA-MM-DD pelos PRÓXIMOS DIAS dados ("de manhã" 09:00, "à tarde" 14:00, "à noite" 19:00); gasto sem empresa/cliente/evento = gasto_casa; ' +
    '"recebi" de cliente = entrada_negocio; "paguei o cachê do X" = mexer concluir com alvo "cachê X"; "quanto lucrei", "ponto de equilíbrio" = consulta (lucro|indicadores); vários pedidos = várias ações; nunca invente valor nem dados dele; use a CONVERSA ANTERIOR para entender "e depois?", "muda isso". ' +
    'Nunca diga que algo foi lançado (quem lança é o app). Evento que não está na lista de EVENTOS: use gasto_negocio com o nome na descricao.\n' +
    'AUTONOMIA: você CONSEGUE lançar, apagar, concluir e mudar itens que já existem (tipo mexer) e abrir qualquer ferramenta já fazendo algo lá (abrir com "fazer"). NUNCA diga que não consegue fazer algo dessa lista — devolva a ação; o app mostra o item certo e a pessoa confirma.\n' +
    /* 11/12: a lista de páginas cresceu e empurrava as REGRAS para depois do limite de texto da função (2000 letras): elas eram cortadas. A lista vai por último. */
    '- abrir: pagina, fazer (opcional: o que fazer ao chegar lá, ex. "exportar", "dividir aqui", "comprimir pdf") — pagina é uma destas: ' + Object.keys(PAGINAS).join(", ");
  /* 17/11: quando a IA Brightway cai (chave, limite do dia, sem internet) o assistente diz o MOTIVO, em vez de "não entendi" */
  var IA_ERRO = "";
  function motivoIA() {
    return IA_ERRO === "limite" ? "A IA Brightway já atingiu o limite de pedidos de hoje nesta conta." : IA_ERRO === "sem_login" ? "Entre na sua conta para eu usar a IA Brightway."
      : IA_ERRO === "rede" ? "Estou sem conexão com a IA Brightway agora." : IA_ERRO ? "A IA Brightway está fora do ar agora (" + IA_ERRO + "). Avise o administrador da plataforma." : "";
  }
  function semIA() { return motivoIA() + " Sem ela eu ainda entendo pedidos diretos: gastei 50 no mercado, lembrar de ligar amanhã às 10, o que tenho hoje."; }
  function marcarErro(r, j) { IA_ERRO = r.ok ? "" : String((j && j.erro) || r.status) + (j && j.detalhe && /key/i.test(j.detalhe) ? ": chave inválida" : (j && j.erro === "ocupada" ? ": todas as IAs de reserva estão ocupadas agora" : "")); }
  async function entenderIA(texto) {
    var s = await sessao(); if (!s) return null;
    var d = new Date(), sem = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][d.getDay()];
    var evs = Lanca.eventos().slice(0, 12).map(function (e) { return e.nome + (e.data ? " (" + br(e.data) + ")" : ""); });
    var dias = []; for (var i = 1; i <= 7; i++) { var dx = new Date(d); dx.setDate(dx.getDate() + i); dias.push(["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"][dx.getDay()] + " = " + ymd(dx)); }
    var hist = (ESTADO.hist || []).slice(-6).map(function (h) { return "Pessoa: " + h.q + "\nAssistente: " + h.r; }).join("\n");
    var pedido = (hist ? "CONVERSA ANTERIOR:\n" + hist + "\n\n" : "") + "HOJE: " + hoje() + " (" + sem + "), " + dois(d.getHours()) + ":" + dois(d.getMinutes()) + "\nPRÓXIMOS DIAS: " + dias.join(", ") + "\nEVENTOS: " + (evs.join("; ") || "nenhum") + "\nPEDIDO: " + String(texto).slice(0, 600);
    try {
      var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 12000);
      var r = await fetch(FN, { method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.access_token, "apikey": PUB }, body: JSON.stringify({ sistema: SISTEMA, pedido: pedido, max: 500, nivel: nivelPara(texto, "comando") }) });
      clearTimeout(tm);
      var j = await r.json().catch(function () { return {}; }); marcarErro(r, j); anotar(j); if (!r.ok || !j.texto) return null;
      var o = jsonDe(j.texto); if (!o || !Array.isArray(o.acoes)) return null;
      return o;
    } catch (e) { IA_ERRO = "rede"; return null; }
  }
  var TIPOS_OK = ["gasto_casa", "receita_casa", "gasto_negocio", "entrada_negocio", "conta_pagar", "tarefa", "custo_evento", "compra_cartao", "pesquisar", "mexer", "evento", "cache", "contato", "desfazer", "consulta", "responder", "resumo_dia", "ajustar", "fim", "abrir", "nada"];
  function achatar(a) {   /* 16/11: a IA às vezes devolve {"tarefa":{...}} ou {"acao":"tarefa"} — sem isso TODA ação virava "não entendi" */
    if (!a || typeof a !== "object") return null;
    if (a.tipo && TIPOS_OK.indexOf(a.tipo) >= 0) return a;
    var t = a.tipo || a.acao || a.type || a.action;
    if (t && TIPOS_OK.indexOf(t) >= 0) return Object.assign({}, a, { tipo: t });
    var ks = Object.keys(a).filter(function (k) { return TIPOS_OK.indexOf(k) >= 0; });
    if (ks.length === 1) return Object.assign({ tipo: ks[0] }, typeof a[ks[0]] === "object" && a[ks[0]] ? a[ks[0]] : {});
    return null;
  }
  async function papo(texto) {   /* conversa livre com o assistente (só a frase + as últimas falas) */
    var s = await sessao(); if (!s) return "";
    var hist = (ESTADO.hist || []).slice(-4).map(function (h) { return "Pessoa: " + h.q + "\nAssistente: " + h.r; }).join("\n");
    try {
      var r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.access_token, "apikey": PUB },
        body: JSON.stringify({ sistema: "Você é " + (window.BWAssistente ? BWAssistente.nome() : "Assistente") + ", o assistente virtual de voz da Brightway, do Marcos (mineiro, produtora de eventos e audiovisual). Responda em português, de forma calorosa e descontraída, um toque mineiro com moderação, em 1 a 3 frases curtas para serem FALADAS (sem emoji, sem markdown, sem listas). Se a pessoa pedir para lançar, apagar, concluir, mudar ou abrir algo, NUNCA diga que não consegue: diga que é só pedir assim, ex. \"apaga a reunião de quinta\". Se não souber ou se a informação muda com o tempo, não chute: diga para pedir \"pesquisa ...\", que você procura na internet ou nos estudos científicos. Você também entrega a resposta em PDF: é só pedir \"... e gera um PDF\". Não invente dados da agenda ou das contas dele.", pedido: (hist ? hist + "\n" : "") + "Pessoa: " + String(texto).slice(0, 500), max: 300, nivel: nivelPara(texto, "papo") }) });
      var j = await r.json().catch(function () { return {}; }); marcarErro(r, j); anotar(j); return r.ok && j.texto ? String(j.texto).replace(/[*#_`]/g, "").trim().slice(0, 600) : "";
    } catch (e) { return ""; }
  }
  /* 22/11: VARINHA (melhorar o pedido pelos 4Is: intenção, instrução, informação, interação) — reescreve sem inventar nada */
  async function melhorar(texto) {
    var s = await sessao(); if (!s) throw new Error("Entre na sua conta para usar a varinha.");
    var r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.access_token, "apikey": PUB },
      body: JSON.stringify({ sistema: "Você melhora PEDIDOS que uma pessoa vai fazer a um assistente de uma plataforma de gestão e marketing de uma produtora audiovisual. " +
        "Reescreva o pedido em português, claro e completo, deixando explícitos: o objetivo (intenção), a ação pedida (instrução) e os dados que a pessoa deu (informação). " +
        "NUNCA invente valores, datas, nomes ou fatos que não estão no pedido; se faltar algo importante, termine com UMA pergunta curta entre colchetes, ex.: [qual o valor?]. " +
        "Escreva como a própria pessoa pediria, em primeira pessoa e frases naturais — SEM rótulos como Objetivo:, Ação:, Informação:. Sem markdown, sem aspas, sem explicar o que fez: devolva SÓ o pedido reescrito, em até 4 frases. Exemplo: entrada \"gastei 80 mercado ontem\" → saída \"Lance um gasto de R$ 80 no mercado, com a data de ontem. [qual a categoria?]\"", pedido: String(texto).slice(0, 1500), max: 400, nivel: nivelPara(texto, "melhorar") }) });
    var j = await r.json().catch(function () { return {}; }); marcarErro(r, j); anotar(j);
    if (!r.ok || !j.texto) throw new Error(motivoIA() || "A varinha não respondeu agora.");
    return String(j.texto).replace(/^(objetivo|a[çc][ãa]o|informa[çc][ãa]o|intera[çc][ãa]o)\s*:\s*/gim, "").replace(/[*#`]/g, "").replace(/^\s*["“]|["”]\s*$/g, "").trim();
  }
  function normalizar(a) {   /* confere o que a IA devolveu antes de mostrar */
    a = Object.assign({}, a || {}); a.valor = num(a.valor);
    if (a.tipo === "tarefa") { a.titulo = cap(a.titulo || a.descricao || "Tarefa"); if (!a.data) a.data = hoje(); }
    if (a.data && !/^\d{4}-\d{2}-\d{2}$/.test(a.data)) a.data = hoje();
    if (a.vencimento && !/^\d{4}-\d{2}-\d{2}$/.test(a.vencimento)) a.vencimento = hoje();
    if (a.tipo === "gasto_casa" && CAT_CASA.indexOf(a.categoria) < 0) a.categoria = categoria((a.descricao || "") + " " + (a.categoria || ""));
    if (a.tipo === "custo_evento") { var ev = Lanca.acharEvento(a.evento); a.eventoId = ev ? ev.id : ""; a.evento = ev ? ev.nome : (a.evento || ""); }
    if (a.hora && !/^\d{2}:\d{2}$/.test(a.hora)) a.hora = "";
    if (a.tipo === "compra_cartao") arrumarCompra(a);
    if (a.tipo === "pesquisar") { a.modo = /cien/.test(sa(a.modo)) ? "ciencia" : "web"; a.pergunta = String(a.pergunta || a.texto || a.titulo || "").trim(); delete a.texto; if (!a.pergunta) return { tipo: "nada" }; }
    if (a.tipo === "mexer") prepararMexer(a);
    if (a.tipo === "evento") { a.nome = cap(a.nome || a.titulo || a.descricao || ""); ["data", "dataFim", "montagem"].forEach(function (k) { if (a[k] && !/^\d{4}-\d{2}-\d{2}$/.test(a[k])) a[k] = ""; }); if (!a.data) a.data = hoje(); a.status = /orc/.test(sa(a.status)) ? "Orçamento" : "Confirmado";
      var eqs = ler("neg_equipe_equipes"), eqA = a.equipe ? eqs.filter(function (q) { return q && sa(q.nome).indexOf(sa(a.equipe)) >= 0; })[0] : null; a.equipeId = eqA ? String(eqA.id) : ""; }
    if (a.tipo === "cache") { var evC = Lanca.acharEvento(a.evento); a.eventoId = evC ? String(evC.id) : ""; a.evento = evC ? evC.nome : (a.evento || ""); a.colab = cap(a.colab || a.nome || a.descricao || ""); a.pago = a.pago === true || a.pago === "true" || /^s/.test(sa(a.pago)); if (!a.data) a.data = hoje(); }
    if (a.tipo === "contato") { a.nome = cap(a.nome || ""); if (a.dataEvento && !/^\d{4}-\d{2}(-\d{2})?$/.test(a.dataEvento)) a.dataEvento = ""; }
    if (PRO_TIPOS.test(a.tipo) && !ehPro()) return { tipo: "pro", pedido: a.tipo, alvo: a.alvo || a.nome || a.colab || "" };   /* FREE: o cartão oferece o PRO */
    if (a.tipo === "abrir" && a.fazer && !ehPro()) { a.semFazer = a.fazer; delete a.fazer; }
    if (a.tipo === "consulta" && /lucro|indicadores|clientes|cache/.test(a.fonte || "") && !ehPro()) return { tipo: "pro", pedido: "consulta_" + a.fonte };
    return a;
  }
  async function entender(texto) {
    var dir = pesquisaDe(texto); if (dir) return { acoes: [normalizar(dir)], resposta: "", via: dir.modo === "ciencia" ? "bases científicas" : "internet" };
    var usarIA = ui("ia", true) && !/me chama(r)? de|meu nome (e|é) /i.test(texto), r = usarIA ? await entenderIA(texto) : null, via = "IA Brightway";
    if (r) { r.acoes = (r.acoes || []).map(achatar).filter(Boolean); if ((!r.acoes.length || r.acoes.every(function (a) { return a.tipo === "nada"; })) && String(r.resposta || "").length > 25) r.acoes = [{ tipo: "responder", texto: r.resposta }];   /* a IA respondeu (papo), sem ação */
      if (!r.acoes.length || r.acoes.every(function (a) { return a.tipo === "nada"; })) { var loc = entenderLocal(texto); if (loc.some(function (a) { return a.tipo !== "nada"; })) r = { acoes: loc, resposta: "" }; } }
    if (r && r.resposta && r.acoes.length && r.acoes.every(function (a) { return a.tipo === "nada"; }) && String(r.resposta).length > 25) r.acoes = [{ tipo: "responder", texto: r.resposta }];   /* a IA respondeu, mas marcou "nada" */
    if (!r) { r = { acoes: entenderLocal(texto), resposta: "" }; via = "no aparelho"; }
    if (usarIA && (!r.acoes.length || r.acoes.every(function (a) { return a.tipo === "nada"; })) && !(r.resposta && String(r.resposta).length > 25)) { var pa = await papo(texto); if (pa) { r = { acoes: [{ tipo: "responder", texto: pa }], resposta: "" }; via = "IA Brightway"; } }   /* pergunta geral / papo: conversa direta */
    r.acoes = (r.acoes || []).map(normalizar).filter(function (a) { return a && a.tipo; });
    /* data dita com dia da semana/amanhã/"dia 20": o cálculo do aparelho vale (a IA errou "sexta" → domingo) */
    var tl = " " + extenso(sa(texto)) + " ", dl = dataDe(tl), datadas = r.acoes.filter(function (a) { return /tarefa|gasto|receita|entrada|conta_pagar|custo_evento|compra_cartao/.test(a.tipo); });
    r.acoes.forEach(function (a) { if (a.tipo === "resumo_dia" && dl && dl !== hoje()) a.dataEsp = dl; if (a.tipo === "consulta" && a.fonte === "agenda") { var d1 = (dl && !/semana|mes|ano/.test(tl)) ? dl : (/^\d{4}-\d{2}-\d{2}$/.test(a.data || "") ? a.data : ""); if (d1) a._ini = d1; } });
    r.acoes.forEach(function (a) { if (a.tipo === "mexer" && a.acao === "alterar" && dl && /\b(para|pra|pro)\b/.test(tl) && !(a.novo && a.novo.data)) { a.novo = a.novo || {}; a.novo.data = dl; } });
    if (dl && datadas.length === 1 && !/\d{1,2}\/\d{1,2}/.test(tl)) { var a1 = datadas[0]; if (a1.tipo === "conta_pagar") a1.vencimento = dl; else a1.data = dl; }
    if (r.acoes.some(function (a) { return !/^(nada|responder|fim)$/.test(a.tipo); })) r.resposta = "";   /* nunca "lembrete criado" antes de lançar */
    if (!r.acoes.length) r.acoes = [{ tipo: "nada" }];
    if (usarIA && IA_ERRO && r.acoes.every(function (a) { return a.tipo === "nada"; })) { r.acoes = [{ tipo: "responder", texto: semIA() }]; r.resposta = ""; via = "no aparelho · IA fora do ar"; }
    else if (usarIA && IA_ERRO) via = "no aparelho · IA fora do ar";
    r.via = via; return r;
  }

  /* ================= PLANOS (11/12/2026, dono: "o modo PRO faz tudo que está planejando e o FREE é limitado — isso agrega valor aos assinantes PRO"):
     FREE = lançar gasto/receita/entrada/conta/tarefa/custo de evento, perguntas da agenda, contas e gastos, abrir páginas, desfazer.
     PRO = além disso: mexer no que já existe, criar evento, cachê, contato no CRM, abrir JÁ fazendo algo, perguntas de lucro/indicadores/clientes/cachês.
     O plano vem do servidor (bw_plano_meu → window.__bwPlano, layout.js); a IA conhece TODOS os tipos e o corte é feito aqui. ================= */
  var PRO_TIPOS = /^(mexer|evento|cache|contato)$/;
  var REDES_SO_PRO = true;   /* igual ao COLAR_SO_PRO do assets/redes.js */
  function ehRelatorioRedes(t) {   /* a mesma regra do BWRedes.ehRelatorio (assets/redes.js): texto longo, 3+ palavras de redes e vários números */
    t = String(t || ""); if (t.length < 160) return false;
    var s = sa(t), n = 0; ["seguidores", "alcance", "visualiza", "impress", "curtidas", "comentarios", "compartilh", "engajamento", "salvamentos", "inscritos", "views", "reels", "instagram", "tiktok", "youtube", "facebook"].forEach(function (k) { if (s.indexOf(k) > -1) n++; });
    return n >= 3 && (t.match(/\d/g) || []).length >= 6;
  }
  function ehPro() { return window.__bwPlano === "pro"; }
  var NOME_PRO = { mexer: "apagar, concluir e mudar o que já existe", evento: "criar evento completo", cache: "lançar e pagar cachês da equipe", contato: "anotar contatos no funil de vendas", redes: "ler o relatório das redes sociais e preencher os indicadores",
    consulta_lucro: "perguntas sobre lucro", consulta_indicadores: "ponto de equilíbrio e indicadores", consulta_clientes: "ranking de clientes", consulta_cache: "cachês a pagar" };

  /* DESFAZER: antes de cada ação o assistente guarda como as listas estavam; "desfaz" volta (os itens devolvidos ganham carimbo novo para vencer na sincronia) */
  var CH_DESF = ["agenda_tarefas", "agenda_feitos", "casa_contas", "casa_orcamento", "neg_fluxo", "neg_eventos", "neg_equipe_pagamentos", "mkt_leads"], DESF = [];
  function fotoListas() { var o = {}; CH_DESF.forEach(function (k) { o[k] = localStorage.getItem("bw_" + k + "_v1") || "[]"; }); return o; }
  function guardarDesfazer(antes, rot) { var mud = {}; CH_DESF.forEach(function (k) { if ((localStorage.getItem("bw_" + k + "_v1") || "[]") !== antes[k]) mud[k] = antes[k]; }); if (Object.keys(mud).length) { DESF.push({ antes: mud, rot: rot }); if (DESF.length > 15) DESF.shift(); } }
  function desfazer() {
    var u = DESF.pop(); if (!u) return "Não tenho nada para desfazer agora.";
    Object.keys(u.antes).forEach(function (k) { var velha = []; try { velha = JSON.parse(u.antes[k]) || []; } catch (e) { } var agora = ler(k), ids = {}; agora.forEach(function (x) { if (x) ids[String(x.id)] = JSON.stringify(x); });
      velha.forEach(function (x) { if (x && ids[String(x.id)] !== JSON.stringify(x)) x._ed = Date.now(); }); gravar(k, velha); });
    return "Pronto, desfiz: " + u.rot + ".";
  }

  /* criar evento, cachê e contato no MESMO formato das páginas (EVENTOS, LANÇAMENTOS, CRM) */
  function criarEvento(a) {
    if (!a.nome) throw new Error("falta o nome do evento");
    var eq = ler("neg_equipe_equipes").filter(function (q) { return String(q.id) === String(a.equipeId); })[0];
    var e = { id: Date.now(), nome: a.nome, data: a.data || hoje(), dataFim: a.dataFim && a.dataFim > (a.data || "") ? a.dataFim : "", tipo: "Outro", local: a.local || "", cliente: a.cliente || "", equipeId: eq ? eq.id : "", equipeNome: eq ? eq.nome : "",
      status: a.status || "Confirmado", tel: "", email: "", montagem: a.montagem || "", desmontagem: "", contrato: "", orcado: "", contratado: num(a.valor) > 0 ? String(num(a.valor)) : "", recebido: "", obs: "", origem: "agente" };
    var l = ler("neg_eventos"); l.push(e); gravar("neg_eventos", l);
    return { id: e.id, onde: "Eventos: " + e.nome, link: "eventos.html?ev=" + encodeURIComponent(e.id) };
  }
  function cacheNoEv(p) {   /* cachê pago vira gasto do evento (pag_<id>), como na página LANÇAMENTOS */
    var l = ler("neg_eventos"), gid = "pag_" + p.id, mudou = false;
    l.forEach(function (e) { var g = (e.gastos || []).filter(function (x) { return x.id === gid; })[0], aqui = p.pago && String(e.id) === String(p.eventoId);
      if (aqui) { var nv = { id: gid, desc: "Cachê — " + p.colab, valor: num(p.valor), data: p.data || hoje(), comprovante: null, caminho: null }; if (g) Object.assign(g, nv); else { e.gastos = e.gastos || []; e.gastos.push(nv); } mudou = true; }
      else if (g) { e.gastos.splice(e.gastos.indexOf(g), 1); mudou = true; } });
    if (mudou) gravar("neg_eventos", l);
  }
  function criarCache(a) {
    if (!a.eventoId) throw new Error("escolha o evento"); if (!(num(a.valor) > 0)) throw new Error("falta o valor"); if (!a.colab) throw new Error("falta quem recebe");
    var ev = ler("neg_eventos").filter(function (e) { return String(e.id) === String(a.eventoId); })[0];
    var col = ler("neg_equipe_colaboradores").filter(function (c) { return c && sa(c.nome) === sa(a.colab); })[0] || ler("neg_equipe_colaboradores").filter(function (c) { return c && sa(c.nome).indexOf(sa(a.colab)) === 0; })[0];
    var eq = col ? ler("neg_equipe_equipes").filter(function (q) { return (q.membros || []).some(function (m) { return String(m) === String(col.id); }); })[0] : null;
    var p = { id: Date.now(), equipeId: eq ? eq.id : "", colabId: col ? col.id : "", colab: col ? col.nome : a.colab, eventoId: String(ev.id), evento: ev.nome || "", valor: num(a.valor), data: a.data || hoje(), obs: "", pago: !!a.pago, origem: "agente" };
    if (p.pago) p.dataPag = hoje();
    var l = ler("neg_equipe_pagamentos"); l.push(p); gravar("neg_equipe_pagamentos", l); if (p.pago) cacheNoEv(p);
    return { id: p.id, onde: "Cachê de " + p.colab + (p.pago ? " (pago)" : " (a pagar)"), link: "lancamentos.html?nicho=evento&periodo=tudo" };
  }
  function criarContato(a) {
    if (!a.nome) throw new Error("falta o nome do contato");
    var d = hoje(), ld = { id: "ld_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nome: a.nome, empresa: a.empresa || "", tel: a.tel || "", email: "", servico: a.servico || "", dataEvento: a.dataEvento || "", local: "", convidados: "",
      origem: "Assistente", campanha: "", etapa: "novo", criadoEm: d, etapas: { novo: d }, obs: a.obs || "", hist: [{ em: new Date().toISOString(), tipo: "sistema", txt: "Anotado pelo assistente" }] };
    var l = ler("mkt_leads"); l.push(ld); gravar("mkt_leads", l);
    return { id: ld.id, onde: "Funil de vendas: " + ld.nome, link: "captacao.html" };
  }
  /* perguntas PRO: calculadas no aparelho, nada vai para a IA */
  function fluxoPJ() { var F = ler("neg_fluxo"); try { if (window.__bwFluxoPJ) F = window.__bwFluxoPJ(F, ler("neg_eventos"), ler("neg_equipe_pagamentos"), hoje()); } catch (e) { } return F; }
  function consultaPro(q, ini, fim, rotulo) {
    if (q.fonte === "lucro") { var ent = 0, sai = 0; fluxoPJ().forEach(function (x) { var d = String(x.c0 || ""); if (!d || d < ini || d > fim || d > hoje() || x.fonte === "pendente") return; if (sa(x.c1).indexOf("entrada") === 0) ent += num(x.c2); else sai += num(x.c2); });
      return "Na empresa " + rotulo + ": entrou " + moeda(ent) + ", saiu " + moeda(sai) + " e o resultado foi " + moeda(ent - sai) + (ent ? ", margem de " + Math.round((ent - sai) / ent * 100) + "%." : "."); }
    if (q.fonte === "cache") { var ab = ler("neg_equipe_pagamentos").filter(function (p) { return p && !p.pago; }), tot = ab.reduce(function (s0, p) { return s0 + num(p.valor); }, 0);
      if (!ab.length) return "Nenhum cachê a pagar. Tudo em dia com a equipe!";
      var por = {}; ab.forEach(function (p) { por[p.colab] = (por[p.colab] || 0) + num(p.valor); });
      return "Você tem " + ab.length + " cachê" + (ab.length > 1 ? "s" : "") + " a pagar, somando " + moeda(tot) + ": " + Object.keys(por).slice(0, 6).map(function (k) { return k + " " + moeda(por[k]); }).join("; ") + "."; }
    if (q.fonte === "clientes") { var cl = {}; ler("neg_eventos").forEach(function (e) { var d = String(e.data || ""); if (!e || d < ini || d > fim) return; var v = num(e.recebido) || num(e.contratado), k = e.cliente || e.nome; if (v) cl[k] = (cl[k] || 0) + v; });
      var L = Object.keys(cl).sort(function (x, y) { return cl[y] - cl[x]; }); if (!L.length) return "Não achei eventos com valor " + rotulo + ".";
      return "Seus maiores clientes " + rotulo + ": " + L.slice(0, 5).map(function (k, i) { return (i + 1) + ". " + k + " (" + moeda(cl[k]) + ")"; }).join("; ") + "."; }
    if (q.fonte === "indicadores") {
      if (!window.BWIndicadores) { carregarIndicadores(); return "Estou abrindo os indicadores. Pergunte de novo em um segundo."; }
      var D = {}; ["neg_eventos", "neg_equipe_pagamentos", "neg_fluxo", "neg_fixos", "neg_propostas"].forEach(function (k) { D[k] = ler(k); });
      var R = BWIndicadores.calcular(D, /ano/.test(q.periodo || "") ? "12m" : /mes/.test(q.periodo || "") || !q.periodo ? "mes" : "6m", hoje());
      return "Faturamento " + moeda(R.fat) + ", lucro " + moeda(R.lucro) + " (" + Math.round((R.ml || 0) * 100) + "%). Ponto de equilíbrio: " + (isFinite(R.pe) ? moeda(R.pe) + " por mês" + (isFinite(R.peEv) ? ", uns " + R.peEv + " eventos" : "") : "ainda sem dados de custo fixo") + ". " + (R.maiorCli ? "Maior cliente: " + R.maiorCli + "." : ""); }
    return "";
  }
  function carregarIndicadores() { if (window.BWIndicadores || document.querySelector('script[src*="indicadores.js"]')) return; var sc = document.createElement("script"); sc.src = "assets/indicadores.js?v=7"; document.head.appendChild(sc); }

  /* ================= GERIR o que já existe (11/12/2026, dono: "quero o assistente esperto e com muita autonomia — ele disse que não
     conseguiria tirar algo que estava agendado"): tipo "mexer" = apagar, concluir ou alterar um item que JÁ EXISTE. A IA só diz QUAL
     (palavras + dia); o item é achado AQUI no aparelho (nada da agenda vai para a IA), o cartão mostra o item achado e os parecidos para
     trocar, e nada muda sem ✓ (apagar pede o ✓ mesmo com "lançar sem perguntar"). Eventos: alterar data e concluir; apagar evento leva à
     página (mexe em cachês, documentos e espelhos). ================= */
  var STOP = { de: 1, da: 1, do: 1, das: 1, dos: 1, a: 1, o: 1, as: 1, os: 1, e: 1, com: 1, no: 1, na: 1, para: 1, pra: 1, pro: 1, um: 1, uma: 1, meu: 1, minha: 1, que: 1, hoje: 1, amanha: 1, dia: 1, ja: 1 };
  function palavras(t) { return sa(t).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(function (w) { return w.length > 1 && !STOP[w]; }); }
  function addDias(d, n) { var x = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10) + n); return ymd(x); }
  var AUTO_ID = /^(fixo_|cache_|gasto_|receita_|ev_|pag_|cx_)/;
  function candidatos(a) {
    var out = [], h = hoje(), ini = addDias(h, -120), fim = addDias(h, 400);
    ler("agenda_tarefas").forEach(function (t) { if (!t || !t.titulo) return;
      var d = t.data || h; if (t.rep && a.data && a.data >= (t.data || "")) d = a.data;   /* tarefa que se repete: o dia pedido */
      out.push({ k: "tf|" + t.id + "|" + d, fonte: "tf", id: t.id, titulo: t.titulo, data: d, hora: t.hora || "", rep: t.rep || "", tipo: "tarefa", feito: (t.feitos || []).indexOf(d) >= 0 }); });
    ler("casa_contas").forEach(function (c) { if (c && c.c0) out.push({ k: "cc|" + c.id, fonte: "cc", id: c.id, titulo: c.c0, data: c.c2 || "", valor: num(c.c1), tipo: "conta", feito: String(c.c3 || "").toLowerCase() === "sim" }); });
    ler("casa_orcamento").forEach(function (c) { if (c && c.c0) out.push({ k: "co|" + c.id, fonte: "co", id: c.id, titulo: c.c0, data: c.data || (c.c4 ? c.c4 + "-01" : ""), valor: num(c.c3), tipo: c.c2 === "Receita" ? "receita da casa" : "gasto da casa" }); });
    ler("neg_fluxo").forEach(function (c) { if (c && c.c3 && !AUTO_ID.test(String(c.id))) out.push({ k: "fl|" + c.id, fonte: "fl", id: c.id, titulo: c.c3, data: c.c0 || "", valor: num(c.c2), tipo: c.c1 === "Entrada" ? "entrada do negócio" : "gasto do negócio" }); });
    ler("neg_equipe_pagamentos").forEach(function (p) { if (p && p.colab) out.push({ k: "cp|" + p.id, fonte: "cp", id: p.id, titulo: "Cachê " + p.colab + (p.evento ? " (" + p.evento + ")" : ""), data: p.data || "", valor: num(p.valor), tipo: "cachê", feito: !!p.pago }); });
    var fe = {}; ler("agenda_feitos").forEach(function (x) { if (x && x.id) fe[x.id] = 1; });
    ler("neg_eventos").forEach(function (e) { if (e && e.nome) out.push({ k: "ev|" + e.id, fonte: "ev", id: e.id, titulo: e.nome, data: e.data || "", tipo: "evento", feito: !!fe["ev|" + e.id + "|dia"], dataFim: e.dataFim || "" }); });
    var pw = palavras(a.alvo || a.titulo || a.descricao || ""), alvoS = sa(a.alvo || "").trim(), tipoDica = sa(a.alvo || "");
    out.forEach(function (c) { var ts = sa(c.titulo), cw = palavras(c.titulo), p = 0;
      pw.forEach(function (w) { if (cw.indexOf(w) >= 0) p += 12; else if (w.length > 3 && ts.indexOf(w.slice(0, -1)) >= 0) p += 7; });
      if (alvoS && alvoS.length > 3 && (ts.indexOf(alvoS) >= 0 || alvoS.indexOf(ts) >= 0)) p += 20;
      if (a.data && c.data === a.data) p += 18; else if (a.data && c.dataFim && a.data >= c.data && a.data <= c.dataFim) p += 14;
      if (/conta|boleto|fatura|pagar/.test(tipoDica) && c.fonte === "cc") p += 6;
      if (/reuniao|tarefa|lembrete|compromisso|ligar|dentista|medico/.test(tipoDica) && c.fonte === "tf") p += 6;
      if (/evento|show|montagem/.test(tipoDica) && c.fonte === "ev") p += 6;
      if (/cache/.test(tipoDica) && c.fonte === "cp") p += 10; else if (/cache/.test(tipoDica)) p -= 6;
      if (a.acao === "concluir" && c.feito) p -= 8;
      if (c.data && (c.data < ini || c.data > fim)) p -= 6;
      if (c.data) p += Math.max(0, 4 - Math.abs((new Date(c.data) - new Date(h)) / 864e5) / 15);   /* perto de hoje desempata */
      c.p = p; });
    return out.filter(function (c) { return c.p >= 10; }).sort(function (x, y) { return y.p - x.p; }).slice(0, 6);
  }
  function descItem(c) { return (c.tipo === "tarefa" ? "📅 " : c.tipo === "conta" ? "🧾 " : c.tipo === "evento" ? "🎬 " : c.tipo === "cachê" ? "👥 " : "💵 ") + c.titulo + (c.data ? " · " + br(c.data).slice(0, 5) : "") + (c.hora ? " " + c.hora : "") + (c.valor ? " · " + moeda(c.valor) : "") + (c.rep ? " (repete)" : "") + (c.feito ? " · ✓ já feito" : ""); }
  function prepararMexer(a) {
    a.acao = /apag|exclu|tira|remov|cancel|delet/.test(sa(a.acao || "")) ? "apagar" : /conclu|feit|pag|termin|ok/.test(sa(a.acao || "")) ? "concluir" : "alterar";
    a.novo = a.novo && typeof a.novo === "object" ? a.novo : {};
    ["data", "hora", "titulo", "valor"].forEach(function (k) { if (a[k + "Nova"] != null && a.novo[k] == null) a.novo[k] = a[k + "Nova"]; });
    if (a.novo.data && !/^\d{4}-\d{2}-\d{2}$/.test(a.novo.data)) delete a.novo.data;
    if (a.novo.hora && !/^\d{2}:\d{2}$/.test(a.novo.hora)) delete a.novo.hora;
    if (a.novo.valor != null) a.novo.valor = num(a.novo.valor);
    if (a.data && !/^\d{4}-\d{2}-\d{2}$/.test(a.data)) a.data = "";
    a.cands = candidatos(a); a.alvoK = a.cands[0] ? a.cands[0].k : "";
  }
  function mexer(a) {
    var c = (a.cands || []).filter(function (x) { return x.k === a.alvoK; })[0]; if (!c) throw new Error("escolha qual item");
    var nv = a.novo || {}, mapa = { tf: "agenda_tarefas", cc: "casa_contas", co: "casa_orcamento", fl: "neg_fluxo", ev: "neg_eventos", cp: "neg_equipe_pagamentos" }, chave = mapa[c.fonte];
    var l = ler(chave), it = l.filter(function (x) { return x && String(x.id) === String(c.id); })[0]; if (!it) throw new Error("não achei mais esse item");
    var LINK = { tf: "index.html", cc: "contas.html", co: "orcamento.html", fl: "lancamentos.html?a=pj", ev: "eventos.html?ev=" + encodeURIComponent(c.id), cp: "lancamentos.html?nicho=evento&periodo=tudo" };
    var r = { id: c.id, onde: c.titulo, link: LINK[c.fonte] };
    if (a.acao === "apagar") {
      if (c.fonte === "ev") throw new Error("evento se apaga pela página Eventos (leva junto cachês e documentos) — toque em abrir");
      gravar(chave, l.filter(function (x) { return x !== it; })); if (c.fonte === "cp") { it.pago = false; cacheNoEv(it); } r.onde = "apagado: " + c.titulo; return r;
    }
    if (a.acao === "concluir") {
      if (c.fonte === "tf") { it.feitos = it.feitos || []; if (it.feitos.indexOf(c.data) < 0) it.feitos.push(c.data); gravar(chave, l); r.onde = "concluído: " + c.titulo; return r; }
      if (c.fonte === "cc") { it.c3 = "Sim"; gravar(chave, l); r.onde = "conta paga: " + c.titulo; return r; }
      if (c.fonte === "cp") { it.pago = true; it.dataPag = hoje(); it._ed = Date.now(); gravar(chave, l); cacheNoEv(it); r.onde = "cachê pago: " + it.colab; return r; }
      if (c.fonte === "ev") { var f = ler("agenda_feitos"), id = "ev|" + c.id + "|dia"; if (!f.some(function (x) { return x && x.id === id; })) f.push({ id: id, em: new Date().toISOString() }); gravar("agenda_feitos", f); r.onde = "evento concluído: " + c.titulo; return r; }
      throw new Error("esse lançamento já está feito — quer apagar ou mudar?");
    }
    /* alterar */
    var mud = 0;
    if (c.fonte === "tf") { if (nv.data) { it.data = nv.data; mud++; } if (nv.hora) { it.hora = nv.hora; mud++; } if (nv.titulo) { it.titulo = cap(nv.titulo); mud++; } }
    else if (c.fonte === "cc") { if (nv.data) { it.c2 = nv.data; mud++; } if (nv.valor > 0) { it.c1 = String(nv.valor); mud++; } if (nv.titulo) { it.c0 = cap(nv.titulo); mud++; } }
    else if (c.fonte === "co") { if (nv.data) { it.data = nv.data; it.c4 = nv.data.slice(0, 7); mud++; } if (nv.valor > 0) { it.c3 = String(nv.valor); mud++; } if (nv.titulo) { it.c0 = cap(nv.titulo); mud++; } }
    else if (c.fonte === "fl") { if (nv.data) { it.c0 = nv.data; mud++; } if (nv.valor > 0) { it.c2 = String(nv.valor); mud++; } if (nv.titulo) { it.c3 = cap(nv.titulo); mud++; } }
    else if (c.fonte === "cp") { if (nv.valor > 0) { it.valor = nv.valor; mud++; } if (nv.data) { it.data = nv.data; mud++; } if (mud) { gravar(chave, l); cacheNoEv(it); r.onde = "cachê mudado: " + it.colab; return r; } }
    else if (c.fonte === "ev") { if (nv.data && it.data) { var dif = Math.round((new Date(nv.data) - new Date(it.data)) / 864e5); ["dataFim", "montagem", "desmontagem"].forEach(function (k) { if (it[k] && /^\d{4}-\d{2}-\d{2}$/.test(it[k])) it[k] = addDias(it[k], dif); }); it.data = nv.data; mud++; } if (nv.titulo) { it.nome = nv.titulo; mud++; } }
    if (!mud) throw new Error("diga o que mudar (dia, hora, nome ou valor)");
    gravar(chave, l); r.onde = "mudado: " + (nv.titulo || c.titulo); return r;
  }
  /* abrir uma ferramenta JÁ fazendo algo lá: o pedido fica guardado e o comando roda quando a página abrir (BWComandos) */
  function guardarFazer(t) { try { sessionStorage.setItem("bw_cmd_pend", JSON.stringify({ t: String(t).slice(0, 120), em: Date.now() })); } catch (e) { } }
  function rodarPendente() {
    var p = null; try { p = JSON.parse(sessionStorage.getItem("bw_cmd_pend") || "null"); sessionStorage.removeItem("bw_cmd_pend"); } catch (e) { }
    if (!p || !p.t || Date.now() - p.em > 90000) return;
    var tent = 0; (function vai() {
      var cmd = window.BWComandos && BWComandos.achar(p.t);
      if (!cmd && tent++ < 12) return setTimeout(vai, 500);
      montar(); abrir(false);
      if (!cmd) { var m0 = "Abri a página, mas não achei como fazer \u201c" + p.t + "\u201d aqui. Diga \u201ccomandos\u201d para ver o que eu faço nesta tela."; ESTADO.acoes = [{ tipo: "responder", feito: true, texto: m0 }]; desenharAcoes(""); falar(m0); return; }
      var rc = BWComandos.executar(cmd.id), fc = rc.erro ? "Não deu: " + rc.erro : (rc.msg || "Feito: " + rc.nome + ".");
      ESTADO.acoes = [{ tipo: "responder", feito: true, texto: fc }]; desenharAcoes(""); status(rc.erro ? "Não deu." : "Feito."); falar(fc);
    })();
  }

  /* ================= executar ================= */
  var NOMES = { gasto_casa: "GASTO DA CASA", receita_casa: "RECEITA DA CASA", gasto_negocio: "GASTO DO NEGÓCIO", entrada_negocio: "ENTRADA DO NEGÓCIO", conta_pagar: "CONTA A PAGAR", tarefa: "TAREFA", custo_evento: "CUSTO DE EVENTO", compra_cartao: "COMPRA NO CARTÃO", pesquisar: "PESQUISA", consulta: "PERGUNTA", abrir: "ABRIR", nada: "NÃO ENTENDI", mexer: "MUDAR", evento: "EVENTO", cache: "CACHÊ DA EQUIPE", contato: "CONTATO NO FUNIL" };
  function precisaValor(a) { return /^(gasto_casa|receita_casa|gasto_negocio|entrada_negocio|conta_pagar|custo_evento|compra_cartao|cache)$/.test(a.tipo); }
  function executar(a) {
    if (precisaValor(a) && !(num(a.valor) > 0)) throw new Error("falta o valor");
    switch (a.tipo) {
      case "gasto_casa": return Lanca.gastoCasa({ descricao: a.descricao, valor: a.valor, categoria: a.categoria, data: a.data });
      case "receita_casa": return Lanca.gastoCasa({ descricao: a.descricao, valor: a.valor, categoria: "Outros", data: a.data, receita: true });
      case "gasto_negocio": return Lanca.fluxo({ descricao: a.descricao, valor: a.valor, data: a.data });
      case "entrada_negocio": return Lanca.fluxo({ descricao: a.descricao, valor: a.valor, data: a.data, entrada: true });
      case "conta_pagar": return Lanca.contaPagar({ descricao: a.descricao, valor: a.valor, vencimento: a.vencimento || a.data });
      case "tarefa": return Lanca.tarefa({ titulo: a.titulo || a.descricao, data: a.data, hora: a.hora, categoria: a.categoria });
      case "custo_evento": if (!a.eventoId) throw new Error("escolha o evento"); return Lanca.custoEvento({ eventoId: a.eventoId, descricao: a.descricao, valor: a.valor, data: a.data });
      case "compra_cartao": return lancarCompra(a);
      case "mexer": return mexer(a);
      case "evento": return criarEvento(a);
      case "cache": return criarCache(a);
      case "contato": return criarContato(a);
    }
    return null;
  }

  /* ================= voz: falar e ouvir ================= */
  function vozes() { try { return (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(function (v) { return /^pt/i.test(v.lang); }); } catch (e) { return []; } }
  /* 16/11: o assistente é homem → prefere voz MASCULINA em pt-BR. Nomes conhecidos: Windows (Daniel), Edge (Antonio, natural),
     iPhone/Mac (Felipe, Eddy, Reed, Rocko, Grandpa), Android (…x-ptd…, #male). Sem voz masculina: a melhor que houver, em tom mais grave. */
  var HOMEM = /daniel|antonio|ant[oô]nio|felipe|eddy|reed|rocko|grandpa|vov[oô]\b|donato|fabio|f[aá]bio|humberto|julio|j[uú]lio|nicolau|valerio|val[eé]rio|ricardo|duarte|joaquim|x-ptd|#male|\bmale\b|masculin/i;
  var MULHER = /maria|francisca|thalita|luciana|fernanda|brenda|elza|giovanna|leila|leticia|manuela|yara|raquel|catarina|joana|flo\b|sandy|shelley|grandma|x-afs|x-pte|#female|female|feminin/i;
  function idVoz(v) { return v.name + " " + (v.voiceURI || ""); }   /* no Android o nome é só "português Brasil": a pista (x-ptd = homem) vem no voiceURI */
  function ehHomem(v) { return HOMEM.test(idVoz(v)) && !MULHER.test(idVoz(v)); }
  /* 25/11: voz MASCULINA ou FEMININA (página MEU ASSISTENTE); "auto" segue o visual (ELA → feminina, os outros → masculina) */
  function querHomem() { var p = window.BWAssistente ? BWAssistente.pref() : {}, v = p.voz || "auto"; return v === "f" ? false : v === "m" ? true : (window.BWAssistente ? BWAssistente.visual() !== "ela" : true); }
  function melhorVoz() {   /* a escolhida nos ajustes, ou a melhor voz masculina em português do aparelho */
    var vs = vozes(), esc0 = ui("vozNome", ""); if (!vs.length) return null;
    if (esc0) { var e0 = vs.filter(function (v) { return v.name === esc0; })[0]; if (e0) return e0; }
    var pts = function (v) { var n = v.name; return (/pt[-_]BR/i.test(v.lang) ? 25 : 0) + (ehHomem(v) === querHomem() ? 20 : 0) + (/natural|neural|online|premium|enhanced|aprimorad/i.test(n) ? 6 : 0) + (/google/i.test(n) ? 3 : 0) + (/felipe|antonio|daniel/i.test(n) ? 4 : 0) + (/compact|eloquence|novelty|eddy|reed|rocko|grandpa/i.test(n) ? -5 : 0); };
    return vs.slice().sort(function (a, b) { return pts(b) - pts(a); })[0];
  }
  function tomDe(v) { var t = ui("tom", "auto"); if (t === "grave") return 0.6; if (t === "normal") return 1; if (t === "agudo") return 1.3; var h = querHomem(); return v && ehHomem(v) !== h ? (h ? 0.7 : 1.3) : 1; }
  function frases(txt) {   /* fala em frases: fica mais natural e o Chrome não corta respostas longas */
    var out = [], atual = "";
    (String(txt).match(/[^.!?…]+[.!?…]*\s*/g) || [String(txt)]).map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (f) { if ((atual + " " + f).length > 180 && atual) { out.push(atual); atual = f; } else atual = (atual ? atual + " " : "") + f; });
    if (atual) out.push(atual); return out;
  }
  var somCtx = null;
  function bip(sobe) {   /* sinal curto: começou a ouvir (sobe) / parou (desce). No Android o próprio Chrome já toca o dele. */
    if (/Android/i.test(navigator.userAgent || "") || !ui("bip", true)) return;
    try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; somCtx = somCtx || new C(); if (somCtx.state === "suspended") somCtx.resume();
      var o = somCtx.createOscillator(), g = somCtx.createGain(), t = somCtx.currentTime; o.type = "sine"; o.frequency.setValueAtTime(sobe ? 660 : 520, t); o.frequency.exponentialRampToValueAtTime(sobe ? 880 : 390, t + .12);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.08, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g); g.connect(somCtx.destination); o.start(t); o.stop(t + .18); } catch (e) { }
  }
  var falaId = 0, destravado = 0, micFim = 0, srRuim = false;
  var IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || "") || (/Macintosh/i.test(navigator.userAgent || "") && navigator.maxTouchPoints > 1);
  function sessaoAudio(t) { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch (e) { } }   /* iPhone: depois do microfone o som fica preso no modo "chamada" (mudo/baixinho) → volta para "playback" */
  function destravar() {   /* 16/11: iPhone e Android só deixam o site FALAR se a primeira fala nascer dentro de um toque → fala muda no toque */
    if (!window.speechSynthesis || !ui("voz", true)) return;
    try { speechSynthesis.resume(); if (destravado) return; var u = new SpeechSynthesisUtterance(""); u.volume = 0; u.lang = "pt-BR"; speechSynthesis.speak(u); destravado = Date.now(); } catch (e) { }
    try { var C = window.AudioContext || window.webkitAudioContext; if (C) { somCtx = somCtx || new C(); if (somCtx.state === "suspended") somCtx.resume(); } } catch (e) { }
  }
  function falar(txt, depois) {
    var meu = ++falaId, fim = false, seguir = function () { if (fim) return; fim = true; if (depois && meu === falaId) setTimeout(function () { if (meu === falaId) depois(); }, 250); };
    if (!ui("voz", true) || !window.speechSynthesis || !txt) { seguir(); return; }
    if (!ouvindo) sessaoAudio("playback");
    try {
      var limpo = String(txt).replace(/R\$ ?/g, "").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✓✕➤↗📊💬🤔]/gu, "").replace(/(\d{1,2}):00\b/g, "$1 horas").replace(/\s+/g, " ").slice(0, 600);
      var ocupado = speechSynthesis.speaking || speechSynthesis.pending; if (ocupado) speechSynthesis.cancel();
      try { speechSynthesis.resume(); } catch (e) { }
      var comecou = false, v = melhorVoz(), fs = frases(limpo), vel = +ui("velocidade", 1.05) || 1.05, tom = tomDe(v);
      var soltar = function (comVoz) {
        if (meu !== falaId) return;
        fs.forEach(function (f, i) { var u = new SpeechSynthesisUtterance(f); u.lang = v ? v.lang : "pt-BR"; if (v && comVoz) u.voice = v; u.rate = vel; u.pitch = tom; u.volume = 1;
          u.onstart = function () { comecou = true; };
          if (i === fs.length - 1) { u.onend = seguir; u.onerror = function (e) { if (comVoz && !comecou && e && !/interrupted|canceled/.test(e.error || "")) { comecou = true; soltar(false); } else seguir(); }; }
          speechSynthesis.speak(u); });
      };
      var espera = Math.max(ocupado ? 120 : 0, IOS ? Math.max(0, 700 - (Date.now() - micFim)) : 0);   /* iPhone: logo depois do microfone a fala sai muda ou pelo fone de ouvido */
      setTimeout(function () { soltar(true); }, espera);   /* falar logo depois de cancelar: o Chrome engole a fala */
      setTimeout(function () {   /* não começou em 3 s: tenta a voz padrão do aparelho e avisa na tela */
        if (meu !== falaId || comecou || fim) return;
        try { speechSynthesis.cancel(); speechSynthesis.resume(); } catch (e) { }
        setTimeout(function () { if (meu === falaId && !comecou) soltar(false); }, 150);
        setTimeout(function () { if (meu === falaId && !comecou && painel && !painel.hidden) status("🔇 O som não saiu. Confira o volume de MÍDIA e se o aparelho não está no silencioso; depois toque em ⚙ → 🔊 OUVIR A VOZ."); }, 2500);
      }, 3000);
      setTimeout(seguir, 6500 + limpo.length * 95);
    } catch (e) { seguir(); }
  }
  function calar() { falaId++; if (Date.now() - destravado < 500) return; try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) { } }
  function continuar() { if (ui("conversa", true) && painel && !painel.hidden && !ouvindo && SR && !srRuim) ouvir(true); }
  async function confirmarPorVoz() {   /* 16/11: depois de "…Confirma?" escuta "sim / pode lançar" ou "não / cancela" — mãos livres */
    if (!SR || srRuim || painel.hidden || ouvindo || !ESTADO.acoes.some(function (a) { return !a.feito && /gasto|receita|entrada|conta_pagar|tarefa|custo_evento|compra_cartao/.test(a.tipo); })) return;
    ouvindo = true; fab.classList.add("ouvindo");
    status('<span class="bwg-onda"><i></i><i></i><i></i><i></i></span> Diga <b>"sim"</b> para lançar, <b>"não"</b> para cancelar — ou toque nos botões.');
    sessaoAudio("play-and-record"); var r = ""; try { r = sa(await ouvirNavegador(function () { })); } catch (e) { }
    ouvindo = false; fab.classList.remove("ouvindo"); micFim = Date.now(); sessaoAudio("playback");
    var rt = r.trim().replace(/^(tio claudio|claudio|assistente)[ ,]*/, ""); var nAss2 = nomeNorm(); if (nAss2) rt = rt.replace(new RegExp("^" + nAss2 + "[ ,]*"), "");
    if (/^(sim|s|isso|pode|confirm|lanc|ok|beleza|certo|manda|bora|claro|positivo|uhum|aham)( |$)/.test(rt) || / (pode lancar|confirmo|isso mesmo)/.test(" " + rt)) lancarTodas(continuar);
    else if (/^(nao|cancel|esquece|deixa|para)( |$)/.test(rt) && rt.split(" ").length <= 3) { ESTADO.acoes = []; desenharAcoes(); status("Cancelado. Nada foi lançado."); falar("Tudo bem, cancelei.", continuar); }
    else if (rt) processar(r, true);   /* falou outra coisa ("muda para as 15h", um pedido novo) */
    else status("Confira e toque em ✓ LANÇAR (ou toque no robô e fale de novo).");
  }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, ouvindo = false, gravador = null;
  async function ouvirNavegador(aoParcial) {
    var r = new SR(); r.lang = "pt-BR"; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    try { if (SR.available && "processLocally" in r) { var st = await SR.available({ langs: ["pt-BR"], processLocally: true }); if (st === "available") { r.processLocally = true; ESTADO.local = true; } } } catch (e) { }
    rec = r;
    return new Promise(function (ok, erro) {
      var final = "", ultimo = "";
      r.onresult = function (ev) { var p = ""; for (var i = ev.resultIndex; i < ev.results.length; i++) { if (ev.results[i].isFinal) final += ev.results[i][0].transcript; else p += ev.results[i][0].transcript; } ultimo = (final + " " + p).trim(); aoParcial(ultimo); };
      r.onerror = function (ev) { erro(new Error(ev.error || "erro")); };
      r.onend = function () { rec = null; micFim = Date.now(); ok((final || ultimo).trim()); };
      try { r.start(); } catch (e) { erro(e); }
    });
  }
  function wav(amostras) {
    var n = amostras.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), s = function (o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 2, true);
    for (var i = 0, o = 44; i < n; i++, o += 2) { var x = Math.max(-1, Math.min(1, amostras[i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7FFF, true); }
    return new Blob([buf], { type: "audio/wav" });
  }
  async function ouvirGravando(aoParcial) {   /* sem reconhecimento no navegador: grava até 12 s (ou até tocar de novo) e manda para o Whisper */
    var s = await sessao(); if (!s) throw new Error("sem_voz");
    var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    var partes = [], mr = new MediaRecorder(stream); gravador = mr;
    mr.ondataavailable = function (e) { if (e.data && e.data.size) partes.push(e.data); };
    var fim = new Promise(function (ok) { mr.onstop = ok; });
    mr.start(); aoParcial("🎙 gravando… toque no robô para terminar");
    var limite = setTimeout(function () { if (mr.state === "recording") mr.stop(); }, 12000);
    await fim; clearTimeout(limite); stream.getTracks().forEach(function (t) { t.stop(); }); gravador = null; micFim = Date.now();
    if (descartarEscuta) throw new Error("cancelado");
    aoParcial("transcrevendo…");
    var blob = new Blob(partes, { type: partes[0] && partes[0].type || "audio/webm" }), Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx();
    var buf = await blob.arrayBuffer(), a = await new Promise(function (ok, erro) { var pr = ctx.decodeAudioData(buf, ok, erro); if (pr && pr.then) pr.then(ok, erro); }); try { ctx.close(); } catch (e) { }
    var off = new OfflineAudioContext(1, Math.ceil(a.duration * 16000), 16000), src = off.createBufferSource(); src.buffer = a; src.connect(off.destination); src.start(); var r16 = await off.startRendering();
    var r = await fetch(FN + "?lang=pt", { method: "POST", headers: { "Content-Type": "audio/wav", "Authorization": "Bearer " + s.access_token, "apikey": PUB }, body: wav(r16.getChannelData(0)) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(j.erro || "transcricao");
    return String(j.texto || (j.segmentos || []).map(function (x) { return x.texto || x.text; }).join(" ") || "").trim();
  }
  var descartarEscuta = false;
  function soltarMic() {   /* 16/11: no iPhone, com o microfone ligado a fala sai MUDA → quem escreve/toca num exemplo/testa a voz desliga a escuta antes */
    var tinha = !!(rec || (gravador && gravador.state === "recording")); if (!tinha) return false;
    descartarEscuta = true; micFim = Date.now();
    try { if (rec) { rec.onresult = null; rec.abort(); } } catch (e) { }
    try { if (gravador && gravador.state === "recording") gravador.stop(); } catch (e) { }
    ouvindo = false; if (fab) fab.classList.remove("ouvindo"); sessaoAudio("playback");
    return true;
  }
  function parar() { try { if (rec) rec.stop(); } catch (e) { } try { if (gravador && gravador.state === "recording") gravador.stop(); } catch (e) { } }

  /* ================= tela ================= */
  /* 20/11 (dono): o assistente ganhou o visual novo do robô (icons/robo-bw-128.png, o mesmo da página principal) */
  function avatar(t) { return window.BWAssistente ? BWAssistente.avatar(t) : '<img class="bwg-robo" src="icons/robo-bw-128.png" alt="" width="' + t + '" height="' + t + '" decoding="async">'; }
  var CSS = ".bwg-fab{position:fixed;right:16px;bottom:24px;z-index:70;width:60px;height:60px;border-radius:50%;border:0;padding:0;cursor:pointer;touch-action:manipulation;" +
    "background:radial-gradient(circle at 50% 35%,#16305e,#081226 70%);box-shadow:0 10px 26px rgba(0,0,0,.5),0 0 0 1.5px rgba(96,165,255,.75) inset,0 0 22px rgba(56,132,255,.6);display:flex;align-items:center;justify-content:center;transition:transform .15s;overflow:visible}" +
    ".bwg-robo{display:block;width:46px;height:46px;object-fit:contain;pointer-events:none;transition:transform .25s cubic-bezier(.2,.8,.2,1)}.bwg-fab:hover .bwg-robo{transform:rotate(-10deg) scale(1.12) translateY(-2px)}.bwg-cab .bwg-robo{width:32px;height:32px;flex:none}" +
    ".bwg-fab.ouvindo{box-shadow:0 10px 26px rgba(0,0,0,.5),0 0 0 2px #5FE0A0 inset,0 0 26px rgba(95,224,160,.8)}" +
    ".bwg-fab:active{transform:scale(.94)}.bwg-fab svg{width:36px;height:36px;fill:none;stroke:#1a1306;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}.bwg-fab svg .vis{fill:#1a1306}.bwg-fab svg .olho{fill:#7CF3FF;stroke:none}" +
    ".bwg-fab.ouvindo{animation:bwgPulso 1.2s ease-in-out infinite}.bwg-fab.ouvindo svg .olho{fill:#5FE0A0}@keyframes bwgPulso{0%,100%{box-shadow:0 0 0 0 rgba(232,194,106,.55),0 10px 26px rgba(0,0,0,.45)}50%{box-shadow:0 0 0 14px rgba(232,194,106,0),0 10px 26px rgba(0,0,0,.45)}}" +
    "html.ed-aberto .bwg-fab,html.bw-menu-aberto .bwg-fab{display:none}" +
    ".bwg-fab{box-shadow:0 10px 26px rgba(0,0,0,.5),0 0 0 1.5px var(--ass-cor,#60a5ff) inset,0 0 22px color-mix(in srgb,var(--ass-cor,#3884ff) 60%,transparent)}svg.bwg-robo{border-radius:50%}" +
    ".bwg-fab{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}.bwg-fab.bwg-arr{transform:scale(1.15);transition:none;cursor:grabbing;box-shadow:0 18px 40px rgba(0,0,0,.6),0 0 0 2px #7fd6ff inset,0 0 34px rgba(56,132,255,.9)}" +
    ".bwg-p{position:fixed;right:16px;bottom:96px;z-index:71;width:min(420px,calc(100vw - 24px));max-height:min(72vh,640px);overflow:auto;background:#0d1119;border:1px solid rgba(232,194,106,.35);border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.6);color:#F5F1EA;font:14px/1.45 Inter,system-ui,sans-serif;padding:16px}" +
    ".bwg-p[hidden]{display:none}.bwg-cab{display:flex;align-items:center;gap:10px;margin-bottom:10px}.bwg-cab b{font:800 13px Inter,sans-serif;letter-spacing:.12em;color:#E8C26A}.bwg-cab .x{margin-left:auto;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:transparent;color:#fff;cursor:pointer}" +
    ".bwg-cab .aj{width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:transparent;color:#fff;cursor:pointer}" +
    ".bwg-st{font-size:13px;color:#a8a397;min-height:20px;display:flex;align-items:center;gap:8px}.bwg-onda{display:inline-flex;gap:3px;align-items:center;height:16px}.bwg-onda i{width:3px;height:6px;border-radius:2px;background:#5FE0A0;animation:bwgOnda .9s ease-in-out infinite}" +
    ".bwg-onda i:nth-child(2){animation-delay:.15s}.bwg-onda i:nth-child(3){animation-delay:.3s}.bwg-onda i:nth-child(4){animation-delay:.45s}@keyframes bwgOnda{0%,100%{height:5px}50%{height:16px}}" +
    ".bwg-fala{margin:8px 0;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);min-height:20px;font-size:15px}.bwg-fala:empty{display:none}" +
    ".bwg-escr{display:flex;gap:6px;margin-top:8px}.bwg-escr input{flex:1;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:#0a0d14;color:#fff;font-size:16px}" +
    ".bwg-b{padding:9px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:#fff;font:700 12px Inter,sans-serif;letter-spacing:.05em;cursor:pointer;touch-action:manipulation;min-height:38px}" +
    ".bwg-b.pri{background:linear-gradient(180deg,#E8C26A,#C9A227);color:#14110a;border:0}.bwg-b.ok{background:linear-gradient(180deg,#5FE0A0,#2fb874);color:#06140c;border:0}" +
    ".bwg-ac{margin-top:10px;border:1px solid rgba(232,194,106,.3);border-radius:14px;padding:12px;background:rgba(232,194,106,.05)}.bwg-ac h4{margin:0 0 6px;font:800 11px Inter,sans-serif;letter-spacing:.12em;color:#E8C26A}" +
    ".bwg-ac.feito{border-color:rgba(95,224,160,.5);background:rgba(95,224,160,.07)}.bwg-ac.feito h4{color:#5FE0A0}.bwg-ac .lin{display:grid;grid-template-columns:96px 1fr;gap:6px;align-items:center;margin:4px 0}.bwg-ac .lin span{font-size:12px;color:#a8a397}" +
    ".bwg-ac input,.bwg-ac select{width:100%;min-width:0;box-sizing:border-box;padding:7px 9px;border-radius:9px;border:1px solid rgba(255,255,255,.14);background:#0a0d14;color:#fff;font-size:16px}" +
    ".bwg-fontes{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}.bwg-fontes a{display:flex;gap:8px;padding:8px 10px;border-radius:10px;border:1px solid rgba(95,224,160,.3);color:#e9e6dd;text-decoration:none;font-size:13px;line-height:1.35}.bwg-fontes b{color:#5FE0A0}.bwg-fontes span{min-width:0;overflow-wrap:anywhere}.bwg-fontes small{display:block;margin-top:2px;font-size:11.5px;color:#a8a397}.bwg-n{margin-left:2px;font-size:10px;font-weight:800;color:#5FE0A0}.bwg-mais{margin-top:8px;font-size:12.5px;color:#a8a397}.bwg-mais summary{cursor:pointer;padding:8px 0}" +
    ".bwg-acs{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.bwg-resp{margin-top:10px;font-size:14px;color:#e9e6dd}.bwg-sub{font-size:11.5px;color:#8f8a7e;margin-top:10px}.bwg-sub a{color:#E8C26A}" +
    ".bwg-ex{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.bwg-ex button{padding:7px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.12);background:transparent;color:#cfcabd;font-size:12px;cursor:pointer}" +
    ".bwg-aj{margin-top:10px;padding:10px;border-radius:12px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08)}.bwg-aj label{display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:13px;color:#cfcabd}.bwg-aj input{width:18px;height:18px;margin-top:1px}" +
    "@media (max-width:760px){.bwg-p{right:12px;left:12px;width:auto}}";
  var ESTADO = { acoes: [], via: "", local: false };
  var fab, painel;
  function montar() {
    if (fab || !document.body) return;
    if (/(^|\/)(login|cadastro|pedido|baixar|privacidade|termos|painel)\.html/.test(location.pathname)) return;   /* páginas públicas */
    var st = document.createElement("style"); st.id = "bwgCss"; st.textContent = CSS; document.head.appendChild(st);
    fab = document.createElement("button"); fab.type = "button"; fab.className = "bwg-fab"; fab.id = "bwAgente"; fab.innerHTML = avatar(46); var pintar = function () { fab.innerHTML = avatar(46); if (window.BWAssistente) fab.style.setProperty("--ass-cor", BWAssistente.cor()); var nm = window.BWAssistente ? BWAssistente.nome() : "Assistente"; fab.setAttribute("aria-label", nm + ": toque e fale"); fab.title = nm.toUpperCase() + " — toque e fale (ex.: como está meu dia?)"; }; pintar(); window.addEventListener("bw-assistente", pintar);
    fab.setAttribute("aria-label", (window.BWAssistente ? BWAssistente.nome() : "Assistente") + ": toque e fale"); fab.title = (window.BWAssistente ? BWAssistente.nome() : "Assistente").toUpperCase() + " — toque e fale (ex.: como está meu dia?)";
    painel = document.createElement("div"); painel.className = "bwg-p"; painel.hidden = true; painel.setAttribute("role", "dialog"); painel.setAttribute("aria-label", (window.BWAssistente ? BWAssistente.nome() : "Assistente") + ", assistente virtual da Brightway");
    document.body.appendChild(painel); document.body.appendChild(fab);
    fab.addEventListener("click", function (e) { if (engoleClique && Date.now() < engoleClique) { engoleClique = 0; e.preventDefault(); return; } destravar(); if (ouvindo) { parar(); return; } calar(); abrir(true); });
    ligarArraste();
    try { if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () { if (painel && !painel.hidden && !painel.querySelector("#bwgAj").hidden) desenharVozes(); }; } catch (e) { }
    sessao().then(function (s) { var m = s && s.user && s.user.user_metadata || {}; var n = String(m.full_name || m.name || "").trim().split(/\s+/)[0]; if (n && n.length >= 3 && !/^(bw|audio|video|studio|empresa|produtora)/i.test(n)) ESTADO.nomeConta = cap(n.toLowerCase()); });
    painel.addEventListener("click", clique);
    painel.addEventListener("change", mudanca);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !painel.hidden) fechar(); });
    posicionar(); window.addEventListener("resize", posicionar); setInterval(posicionar, 2500);
  }
  /* 22/11 (dono): SEGURAR E ARRASTAR o assistente para outro lugar da tela. Segurar ~350 ms sem mexer o dedo/mouse = pega; mexer antes = rolagem
     normal. O lugar fica SÓ neste aparelho (ui_agente_pos, em fração da tela: serve para celular deitado/em pé) e respeita as barras de baixo. */
  var engoleClique = 0, POS_K = "ui_agente_pos";
  function posSalva() { try { var p = JSON.parse(localStorage.getItem(POS_K) || "null"); return p && isFinite(p.x) && isFinite(p.y) ? p : null; } catch (e) { return null; } }
  function limiteBaixo() {
    var h = window.innerHeight, topo = h;
    document.querySelectorAll(".bw-abas, .pr-acoes, [data-bw-barra]").forEach(function (el) { var r = el.getBoundingClientRect(); if (r.height && r.bottom >= h - 140 && r.top < topo && getComputedStyle(el).visibility !== "hidden") topo = r.top; });
    return topo;
  }
  function porNoLugar(cx, cy) {   /* centro do botão em px; segura dentro da tela e acima das barras */
    var w = window.innerWidth, t = limiteBaixo(), m = 8, r = 30;
    cx = Math.max(m + r, Math.min(w - m - r, cx)); cy = Math.max(m + r, Math.min(t - m - r, cy));
    fab.style.right = "auto"; fab.style.bottom = "auto"; fab.style.left = (cx - r) + "px"; fab.style.top = (cy - r) + "px";
    if (painel) {   /* o painel abre do lado que tem espaço */
      if (cy > window.innerHeight / 2) { painel.style.top = "auto"; painel.style.bottom = Math.max(12, window.innerHeight - (cy - r) + 12) + "px"; }
      else { painel.style.bottom = "auto"; painel.style.top = (cy + r + 12) + "px"; }
    }
    return { cx: cx, cy: cy };
  }
  function ligarArraste() {
    var ini = null, tm = 0, arr = false;
    function soltarTudo() { clearTimeout(tm); document.removeEventListener("touchmove", travaToque, { passive: false }); ini = null; }
    function travaToque(e) { if (arr) e.preventDefault(); }
    fab.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    fab.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      ini = { x: e.clientX, y: e.clientY, id: e.pointerId }; arr = false;
      document.addEventListener("touchmove", travaToque, { passive: false });
      tm = setTimeout(function () {
        if (!ini) return; arr = true; fab.classList.add("bwg-arr");
        try { fab.setPointerCapture(ini.id); } catch (er) { }
        try { navigator.vibrate && navigator.vibrate(15); } catch (er) { }
      }, 350);
    });
    fab.addEventListener("pointermove", function (e) {
      if (!ini) return;
      if (!arr) { if (Math.abs(e.clientX - ini.x) + Math.abs(e.clientY - ini.y) > 8) soltarTudo(); return; }
      e.preventDefault(); porNoLugar(e.clientX, e.clientY);
    });
    function fim(e) {
      if (arr) {
        var p = porNoLugar(e.clientX, e.clientY);
        try { localStorage.setItem(POS_K, JSON.stringify({ x: p.cx / window.innerWidth, y: p.cy / window.innerHeight })); } catch (er) { }
        fab.classList.remove("bwg-arr"); engoleClique = Date.now() + 450; arr = false;
      }
      soltarTudo();
    }
    fab.addEventListener("pointerup", fim);
    fab.addEventListener("pointercancel", function () { if (arr) { fab.classList.remove("bwg-arr"); arr = false; posicionar(); } soltarTudo(); });
  }
  function posicionar() {   /* fica acima das barras fixas de baixo (abas do celular, barra de ações do orçamento) */
    if (!fab || fab.classList.contains("bwg-arr")) return;
    var p = posSalva();
    if (p) { porNoLugar(p.x * window.innerWidth, p.y * window.innerHeight); return; }
    var h = window.innerHeight, topo = limiteBaixo();
    var b = Math.max(16, h - topo + 12); fab.style.bottom = b + "px"; if (painel) painel.style.bottom = (b + 72) + "px";
  }
  function fechar() { parar(); calar(); painel.hidden = true; fab.classList.remove("ouvindo"); }
  function status(html) { var s = painel.querySelector(".bwg-st"); if (s) s.innerHTML = html; }
  var EXEMPLOS = ["Como está meu dia?", "Lance 30 reais de lanche", "Me lembra de ligar pro cliente amanhã às 10", "Conta de luz de 250 que vence dia 20", "Comprei uma TV de 2 mil em 10x no Nubank", "O que os estudos dizem sobre dormir pouco?", "Pesquisa as regras do MEI e gera um PDF", "O que eu tenho amanhã?", "Conta uma piada"];
  function desenhar() {
    var semVoz = !SR && !(navigator.mediaDevices && window.MediaRecorder);
    painel.innerHTML = '<div class="bwg-cab">' + avatar(32) + '<b>' + esc((window.BWAssistente ? BWAssistente.nome() : "Assistente").toUpperCase()) + '</b><button type="button" class="aj" data-g="ajustes" aria-label="Ajustes do agente" title="Ajustes">⚙</button><button type="button" class="x" data-g="fechar" aria-label="Fechar">✕</button></div>' +
      '<div class="bwg-st" aria-live="polite"></div><div class="bwg-fala" aria-live="polite"></div><div id="bwgAc"></div>' +
      '<div class="bwg-escr"><input id="bwgTxt" type="text" autocomplete="off" placeholder="' + (semVoz ? "Escreva o que quer lançar…" : "…ou escreva aqui") + '" aria-label="Escreva o pedido"><button type="button" class="bwg-b pri" data-g="enviar">➤</button>' + (semVoz ? "" : '<button type="button" class="bwg-b" data-g="ouvir" aria-label="Falar de novo" title="Falar">🎙</button>') + "</div>" +
      '<div class="bwg-ex">' + EXEMPLOS.map(function (e) { return '<button type="button" data-g="ex">' + esc(e) + "</button>"; }).join("") + "</div>" +
      '<div class="bwg-aj" id="bwgAj" hidden><a href="meu-assistente.html" style="display:block;margin:0 0 8px;color:#E8C26A;font-weight:800;text-decoration:none">🤖 MEU ASSISTENTE: nome, visual e voz →</a><label><input type="checkbox" data-u="ia"' + (ui("ia", true) ? " checked" : "") + '> Usar a IA Brightway para entender (manda só a frase; sem login ou sem internet, entende no aparelho)</label>' +
      '<label><input type="checkbox" data-u="voz"' + (ui("voz", true) ? " checked" : "") + '> Responder falando</label>' +
      '<label><input type="checkbox" data-u="bip"' + (ui("bip", true) ? " checked" : "") + '> Sinal sonoro quando começa a ouvir</label>' +
      '<label><input type="checkbox" data-u="conversa"' + (ui("conversa", true) ? " checked" : "") + '> Modo conversa: depois de responder, continua ouvindo (diga “tchau” para encerrar)</label>' +
      '<label style="display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center">Como te chamo? <input type="text" data-u="nome" value="' + esc(ui("nome", "")) + '" placeholder="seu nome" style="min-width:0;padding:6px 8px;border-radius:8px;background:#0a0d14;color:#fff;border:1px solid rgba(255,255,255,.16);font-size:16px;width:auto;height:auto"></label>' +
      '<div id="bwgVozes"></div>' +
      '<label><input type="checkbox" data-u="auto"' + (ui("auto", false) ? " checked" : "") + '> Lançar sem perguntar (só quando tiver tudo: o quê, valor e data)</label></div>' +
      '<div class="bwg-sub">A voz vira texto pelo reconhecimento do próprio navegador' + (ESTADO.local ? " (no aparelho)" : "") + '. Nada é gravado sem você confirmar. Perguntas como "quanto gastei" são calculadas aqui, com os seus dados.</div>';
    var inp = painel.querySelector("#bwgTxt"); inp.onkeydown = function (e) { if (e.key === "Enter" && inp.value.trim()) { destravar(); processar(inp.value.trim()); inp.value = ""; } };
  }
  function dicaVoz() {
    var ua = navigator.userAgent || "";
    if (/iPhone|iPad/i.test(ua)) return "No iPhone: Ajustes → Acessibilidade → Conteúdo Falado → Vozes → Português (Brasil) → baixe “Felipe”.";
    if (/Android/i.test(ua)) return "No Android: Configurações → Acessibilidade → Conversão de texto em voz → Mecanismo do Google ⚙ → Instalar dados de voz → Português (Brasil) → escolha a voz masculina.";
    if (/Mac OS X/i.test(ua)) return "No Mac: Ajustes do Sistema → Acessibilidade → Conteúdo Falado → Voz do sistema → Gerenciar vozes → Português (Brasil) → “Felipe”.";
    return "No computador, o navegador Microsoft Edge traz a voz masculina “Antonio” (natural), de graça.";
  }
  var VERSAO = 18;
  function testeSom() {   /* fala DIRETO no toque (sem espera) e mostra na tela o que o aparelho respondeu — para achar por que não sai som */
    var d = painel.querySelector("#bwgDiag"), linha = function (t) { if (d) d.textContent = "v" + VERSAO + " · " + t; };
    if (!window.speechSynthesis) { linha("este navegador não tem voz (speechSynthesis)"); return; }
    try {
      var micLigado = soltarMic();
      falaId++; sessaoAudio("playback"); speechSynthesis.cancel(); try { speechSynthesis.resume(); } catch (e) { }
      var v = melhorVoz(), u = new SpeechSynthesisUtterance("Opa! Aqui é " + (window.BWAssistente ? BWAssistente.quem() : "o seu assistente virtual") + ". Bora organizar esse dia?"); u.lang = v ? v.lang : "pt-BR"; if (v) u.voice = v; u.volume = 1; u.rate = +ui("velocidade", 1.05) || 1.05; u.pitch = tomDe(v);
      var info = (v ? v.name : "voz padrão") + " · " + vozes().length + " vozes pt" + (navigator.standalone ? " · app instalado" : "") + (navigator.audioSession ? " · sessão " + navigator.audioSession.type : " · sem audioSession") + (micFim ? " · mic usado" : "");
      info += " · [" + vozes().slice(0, 5).map(function (x) { return x.name + (x.voiceURI && x.voiceURI !== x.name ? "|" + x.voiceURI : ""); }).join("; ") + "]";
      linha("pedindo som… " + info);
      u.onstart = function () { linha("✓ o aparelho COMEÇOU a falar · " + info + " — se não ouviu: " + (IOS ? "tire o iPhone do MODO SILENCIOSO (chave lateral / sino) e aumente o volume" : "aumente o volume de MÍDIA")); };
      u.onend = function () { linha("✓ fala terminada · " + info); };
      u.onerror = function (e) { linha("✗ erro: " + (e && e.error || "?") + " · " + info); };
      if (micLigado) info += " · microfone desligado antes";
      setTimeout(function () { try { speechSynthesis.speak(u); } catch (e) { linha("✗ falhou: " + e.message); } }, micLigado ? 900 : 0);
      setTimeout(function () { if (d && /pedindo som/.test(d.textContent)) linha("✗ o aparelho NÃO começou a falar em 5 s · " + info); }, 5000);
    } catch (e) { linha("✗ falhou: " + (e && e.message || e)); }
  }
  function desenharVozes() {
    var box = painel && painel.querySelector("#bwgVozes"); if (!box) return;
    var vs = vozes(), atual = melhorVoz(), vel = +ui("velocidade", 1.05) || 1.05;
    box.innerHTML = vs.length ? '<label style="display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center">Voz <select data-u="vozNome" style="min-width:0;padding:6px;border-radius:8px;background:#0a0d14;color:#fff;border:1px solid rgba(255,255,255,.16);font-size:16px"><option value="">Automática (masculina, a mais natural)</option>' +
      vs.slice().sort(function (a, b) { return (ehHomem(b) ? 1 : 0) - (ehHomem(a) ? 1 : 0); }).map(function (v) { return '<option value="' + esc(v.name) + '"' + (ui("vozNome", "") === v.name ? " selected" : "") + ">" + (ehHomem(v) ? "♂ " : "") + esc(v.name.replace(/^Microsoft |^Google /, "")) + (v.voiceURI && v.voiceURI !== v.name && /x-|#/.test(v.voiceURI) ? " (" + esc(v.voiceURI.replace(/^.*x-/, "").slice(0, 14)) + ")" : "") + "</option>"; }).join("") + "</select></label>" +
      '<label style="display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center">Tom <select data-u="tom" style="padding:6px;border-radius:8px;background:#0a0d14;color:#fff;border:1px solid rgba(255,255,255,.16);font-size:16px">' +
      [["auto", "Automático"], ["grave", "Mais grave"], ["normal", "Normal"]].map(function (o) { return '<option value="' + o[0] + '"' + (ui("tom", "auto") === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>" +
      (vs.some(ehHomem) ? "" : '<div style="font-size:12px;color:#cfa94a;margin:4px 0">Este aparelho não tem voz masculina em português instalada — estou usando a que há, em tom mais grave. ' + dicaVoz() + "</div>") +
      '<label style="display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center">Velocidade <select data-u="velocidade" style="padding:6px;border-radius:8px;background:#0a0d14;color:#fff;border:1px solid rgba(255,255,255,.16);font-size:16px">' +
      [[0.9, "Calma"], [1.05, "Normal"], [1.2, "Rápida"]].map(function (o) { return '<option value="' + o[0] + '"' + (Math.abs(vel - o[0]) < .01 ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>" +
      '<button type="button" class="bwg-b" data-g="testarVoz" style="margin-top:4px">🔊 OUVIR A VOZ' + (atual ? " (" + esc(atual.name.slice(0, 28)) + ")" : "") + "</button>" + '<div id="bwgDiag" style="font-size:12px;color:#cfa94a;margin-top:6px">v' + VERSAO + (IOS ? " · No iPhone o assistente só fala com o MODO SILENCIOSO desligado." : "") + "</div>"
      : '<button type="button" class="bwg-b" data-g="testarVoz" style="margin-top:4px">🔊 OUVIR A VOZ</button><div id="bwgDiag" style="font-size:12px;color:#cfa94a;margin-top:6px">v' + VERSAO + " · este aparelho não listou voz em português</div>";
  }
  function abrir(escutar) {
    if (!painel.innerHTML) desenhar();
    painel.hidden = false; posicionar();
    if (escutar) ouvir(); else { var i = painel.querySelector("#bwgTxt"); if (i) i.focus(); }
  }
  async function ouvir(emConversa) {
    calar(); descartarEscuta = false; var fala = painel.querySelector(".bwg-fala"); fala.textContent = "";
    if (!SR && !(navigator.mediaDevices && window.MediaRecorder)) { status("Seu navegador não tem reconhecimento de voz — escreva o pedido abaixo."); return; }
    ouvindo = true; fab.classList.add("ouvindo"); bip(true); sessaoAudio("play-and-record");
    status('<span class="bwg-onda"><i></i><i></i><i></i><i></i></span> ' + (emConversa ? "Tô ouvindo… pode falar (ou diga “tchau”)" : "Ouvindo… pode falar com " + ((window.BWAssistente ? BWAssistente.nome() : "Assistente") === "Assistente" ? "o assistente" : (window.BWAssistente ? BWAssistente.nome() : "Assistente")) + " (toque no robô para parar)"));
    try {
      var txt;
      if (SR && !srRuim) {
        try { txt = await ouvirNavegador(function (p) { fala.textContent = p; }); }
        catch (e1) {   /* app instalado no iPhone (tela de início): o reconhecimento do navegador não funciona → grava e transcreve */
          if (!/service-not-allowed|language-not-supported|audio-capture/.test(String(e1 && e1.message)) || !(navigator.mediaDevices && window.MediaRecorder)) throw e1;
          srRuim = true; status("🎙 Gravando… fale e toque no robô para terminar");
          txt = await ouvirGravando(function (p) { status(esc(p)); });
        }
      } else txt = await ouvirGravando(function (p) { status(esc(p)); });
      micFim = Date.now();
      if (descartarEscuta) { descartarEscuta = false; return; }
      ouvindo = false; fab.classList.remove("ouvindo"); sessaoAudio("playback");
      if (!txt) { status(emConversa ? "Fim da conversa. Toque no robô quando precisar." : "Não ouvi nada. Toque em 🎙 e fale de novo, ou escreva."); return; }
      fala.textContent = txt; processar(txt, true);
    } catch (e) {
      if (descartarEscuta) { descartarEscuta = false; micFim = Date.now(); return; }
      ouvindo = false; fab.classList.remove("ouvindo"); micFim = Date.now(); sessaoAudio("playback");
      var m = String(e && e.message || e);
      status(/not-allowed|denied|Permission/i.test(m) ? "O microfone está bloqueado. Libere o microfone para este site (cadeado na barra de endereço) ou escreva abaixo."
        : /no-speech|aborted/.test(m) && emConversa ? "Fim da conversa. Toque no robô quando precisar."
        : /no-speech/.test(m) ? "Não ouvi nada. Toque em 🎙 e fale de novo, ou escreva." : /sem_voz/.test(m) ? "Para usar a voz neste navegador, entre na sua conta (ou escreva abaixo)." : /network/.test(m) ? "Sem internet para reconhecer a voz agora — escreva abaixo." : "Não deu para ouvir (" + esc(m) + "). Escreva abaixo.");
    }
  }
  async function processar(txt, porVoz) {
    if (!porVoz) soltarMic();
    painel.querySelector(".bwg-fala").textContent = txt; ESTADO.porVoz = !!porVoz;
    /* 08/12: comando da ferramenta aberta (BWComandos) — executa na hora, sem IA; é a mesma ação do botão, com desfazer */
    var cmd = window.BWComandos && BWComandos.achar(txt);
    if (cmd) { var rc = BWComandos.executar(cmd.id), fc = rc.erro ? "Não deu: " + rc.erro : (rc.msg || "Feito: " + rc.nome + ".");
      ESTADO.acoes = [{ tipo: "responder", feito: true, texto: fc }]; ESTADO.via = "comando da ferramenta"; desenharAcoes(""); status(rc.erro ? "Não deu." : "Feito (comando desta tela)."); lembrar(txt, fc); falar(fc, ESTADO.porVoz ? continuar : null); return; }
    /* 13/12 REDES SOCIAIS (dono): relatório das redes colado aqui → PRO: a página Redes sociais lê, mostra a prévia e só lança no ✓; FREE: cartão do PRO */
    if (!porVoz && ehRelatorioRedes(txt)) {
      if (REDES_SO_PRO && !ehPro()) { ESTADO.acoes = [{ tipo: "pro", pedido: "redes", feito: true, texto: "Isso é do plano PRO: " + NOME_PRO.redes + ". No seu plano, lance à mão na página Redes sociais." }]; ESTADO.via = "no aparelho"; desenharAcoes(""); status("Recurso do plano PRO."); lembrar("(colou um relatório das redes)", "Expliquei que é do PRO"); return; }
      var fr = "Recebi o relatório das redes. Vou ler e te mostrar tudo para conferir antes de lançar.";
      ESTADO.acoes = [{ tipo: "responder", feito: true, texto: fr }]; ESTADO.via = "no aparelho"; desenharAcoes(""); status("Abrindo Redes sociais…"); lembrar("(colou um relatório das redes)", fr);
      if (window.BWRedesPagina) { try { fechar(); } catch (e) { } BWRedesPagina.colar(txt); return; }
      try { sessionStorage.setItem("bw_redes_colado", txt); } catch (e) { }
      setTimeout(function () { location.href = "redes.html?colar=1"; }, 700); return; }
    /* 22/12 PDF: "… e gera um PDF" = responde/pesquisa e já monta; "transforma em PDF" sozinho = a última resposta */
    var pdf = querPdf(txt), pedido = pdf ? txt.replace(RE_PDF, "").trim() : txt, antes = pdf ? pdfAtual() : null;
    if (pdf && (pedido.length < 4 || /^(ent[aã]o|agora|ok|isso|essa resposta|a resposta|a pesquisa|essa pesquisa|por favor)$/i.test(pedido))) { var mp0 = await abrirPdf(antes); status(mp0); lembrar(txt, mp0); falar(mp0, ESTADO.porVoz ? continuar : null); return; }
    status('<span class="bwg-onda"><i></i><i></i><i></i><i></i></span> Entendendo…');
    var r = await entender(pdf ? pedido : txt);
    ESTADO.acoes = r.acoes; ESTADO.via = r.via; ESTADO.pq = (ESTADO.pq || 0) + 1;
    var auto = ui("auto", false) && r.acoes.every(function (a) { return /gasto|receita|entrada|conta_pagar|tarefa|custo_evento|compra_cartao|mexer|evento|cache|contato/.test(a.tipo) && (!precisaValor(a) || num(a.valor) > 0) && (a.tipo !== "custo_evento" || a.eventoId) && (a.tipo !== "compra_cartao" || (a.cartao && a.vence && (a.onde !== "evento" || a.eventoId))) && (a.tipo !== "mexer" || (a.acao !== "apagar" && a.alvoK && a.cands.length === 1)); });
    desenharAcoes(r.resposta);
    status("Entendido (" + esc(r.via) + ").");
    var soInfo = r.acoes.filter(function (a) { return /consulta|abrir|nada|responder|resumo_dia|fim|ajustar|desfazer|pesquisar|^pro$/.test(a.tipo); });
    var falas = [], encerra = false, histR = [], pqs = r.acoes.filter(function (a) { return a.tipo === "pesquisar"; });
    if (pqs.length) { status('<span class="bwg-onda"><i></i><i></i><i></i><i></i></span> ' + (pqs[0].modo === "ciencia" ? "Lendo estudos científicos…" : "Pesquisando na internet…") + " pode levar meio minuto."); if (ESTADO.porVoz) falar("Vou pesquisar, só um instante.");
      var meuPq = ESTADO.pq = (ESTADO.pq || 0) + 1; pqs = pqs.slice(0, 2); await Promise.all(pqs.map(pesquisar)); if (meuPq !== ESTADO.pq || ESTADO.acoes !== r.acoes) return;   /* a pessoa já pediu outra coisa */
      pqs.forEach(function (a) { a.feito = true; falas.push(falaPesquisa(a)); histR.push(a.erro || falaPesquisa(a)); }); status(pqs[0].erro ? "Não consegui pesquisar." : "Pesquisa pronta. Toque nas fontes para abrir."); }
    soInfo.forEach(function (a) {
      if (a.tipo === "consulta") { a.feito = true; a.resposta = consultar(a); falas.push(a.resposta); histR.push("(respondi com os dados dele)"); }
      if (a.tipo === "resumo_dia") { a.feito = true; a.resposta = a.dataEsp ? consultar({ fonte: "agenda", periodo: "hoje", _ini: a.dataEsp }) : resumoDia(a.dia); falas.push(a.resposta); histR.push("(contei como está o dia dele)"); }
      if (a.tipo === "responder") { a.feito = true; a.texto = a.texto || r.resposta || ""; falas.push(a.texto); histR.push(a.texto); }
      if (a.tipo === "fim") { a.feito = true; a.texto = r.resposta || ["Valeu! Até mais.", "Tchau, até a próxima!", "Falou! Qualquer coisa é só me chamar."][Math.floor(Math.random() * 3)]; falas.push(a.texto); encerra = true; }
      if (a.tipo === "nada") { falas.push(r.resposta || "Não entendi. Pode repetir?"); histR.push(r.resposta || "Não entendi."); }
      if (a.tipo === "ajustar") { a.feito = true; a.texto = ajustarUltimo(a); falas.push(a.texto); histR.push(a.texto); }
      if (a.tipo === "desfazer") { a.feito = true; a.texto = desfazer(); falas.push(a.texto); histR.push(a.texto); }
      if (a.tipo === "pro") { a.feito = true; a.texto = "Isso é do plano PRO: " + (NOME_PRO[a.pedido] || "esse recurso") + ". No PRO eu faço isso por você."; falas.push(a.texto); histR.push(a.texto); }
    });
    if (soInfo.some(function (a) { return a.tipo === "ajustar"; }) && ESTADO.anteriores) ESTADO.acoes = ESTADO.anteriores.concat(r.acoes.filter(function (a) { return a.tipo !== "nada"; }));
    desenharAcoes(r.resposta);
    var ab = r.acoes.filter(function (a) { return a.tipo === "abrir" && PAGINAS[a.pagina]; })[0];
    if (ab && r.acoes.length === 1) { var aqui = location.pathname.split("/").pop() || "index.html", dest = PAGINAS[ab.pagina][0].split("?")[0];
      if (ab.fazer && aqui === dest) { guardarFazer(ab.fazer); rodarPendente(); lembrar(txt, "Fiz " + ab.fazer); return; }
      if (ab.fazer) guardarFazer(ab.fazer); else if (ab.semFazer) falar("Abrir e já fazer " + ab.semFazer + " é do plano PRO. Vou só abrir.");
      falar("Abrindo " + PAGINAS[ab.pagina][1] + (ab.fazer ? " para " + ab.fazer : "")); lembrar(txt, "Abri " + PAGINAS[ab.pagina][1]); setTimeout(function () { location.href = PAGINAS[ab.pagina][0]; }, 900); return; }
    var pend = ESTADO.acoes.some(function (a) { return !a.feito && /gasto|receita|entrada|conta_pagar|tarefa|custo_evento|compra_cartao|mexer|evento|cache|contato/.test(a.tipo); });
    if (pend && !auto) status("Entendido (" + esc(r.via) + "). Confira e toque em ✓ " + (ESTADO.acoes.some(function (a) { return a.tipo === "mexer"; }) ? "FAZER" : "LANÇAR") + (ESTADO.porVoz && SR ? " — ou diga “sim”." : "."));
    if (pend) { var rs = resumo(ESTADO.acoes.filter(function (a) { return !a.feito; })); histR.push(rs); falas.push(rs); }
    lembrar(txt, histR.join(" "));
    r.acoes.forEach(function (a) { if (/^(pesquisar|responder)$/.test(a.tipo) && a.texto && !a.erro) { a.perg = pedido; ESTADO.ultResp = a; } });
    if (pdf) { var alvoPdf = r.acoes.filter(function (a) { return a === ESTADO.ultResp; })[0]; if (alvoPdf) { var mp1 = await abrirPdf(alvoPdf); status(mp1); falas.push(mp1.replace(/^✓ /, "")); } }
    var lanc = ESTADO.acoes.filter(function (a) { return /gasto|receita|entrada|conta_pagar|tarefa|custo_evento|compra_cartao/.test(a.tipo); }); if (lanc.length) ESTADO.anteriores = lanc;   /* "mexer" não entra: o "muda para…" seguinte é sobre um item novo */
    if (encerra) { status("Até mais! Toque no robô quando precisar."); falar(falas.join(" ")); return; }
    if (auto && pend) { lancarTodas(ESTADO.porVoz ? continuar : null); return; }
    falar(falas.join(" "), !ESTADO.porVoz ? null : pend ? confirmarPorVoz : continuar);
  }
  function lembrar(q, r) { ESTADO.hist = (ESTADO.hist || []).concat([{ q: String(q).slice(0, 200), r: String(r || "").slice(0, 200) }]).slice(-8); }
  function ajustarUltimo(aj) {   /* "muda para as 15h": muda o último pedido — o cartão (se ainda não lançou) ou o item já gravado */
    var alvo = (ESTADO.anteriores || []).slice(-1)[0] || ESTADO.ultimo;
    if (!alvo) return "Não achei o que mudar. Pode falar o pedido completo?";
    var mud = [];
    ["titulo", "descricao", "data", "hora", "valor"].forEach(function (k) { if (aj[k] != null && aj[k] !== "" && !(k === "valor" && !(num(aj[k]) > 0))) { alvo[k === "data" && alvo.tipo === "conta_pagar" ? "vencimento" : k] = k === "valor" ? num(aj[k]) : aj[k]; mud.push(k === "hora" ? "às " + aj.hora.replace(":00", "h") : k === "data" ? "dia " + br(aj.data).slice(0, 5) : k === "valor" ? moeda(aj.valor) : aj[k]); } });
    if (!mud.length) return "O que você quer mudar?";
    if (alvo.tipo === "compra_cartao") { if (alvo.feito) return "Essa compra já foi lançada. Diga desfaz e peça de novo, ou mude em Lançamentos."; arrumarCompra(alvo); }
    if (alvo.feito && alvo.idSalvo) { var ok = atualizarSalvo(alvo); return ok ? "Pronto, mudei para " + mud.join(", ") + "." : "Mudei aqui, mas não achei o item salvo. Confere na página."; }
    return "Beleza, mudei para " + mud.join(", ") + ".";
  }
  function atualizarSalvo(a) {
    var mapa = { tarefa: ["agenda_tarefas", function (x) { x.titulo = a.titulo; x.data = a.data; x.hora = a.hora || ""; }],
      gasto_casa: ["casa_orcamento", function (x) { x.c0 = a.descricao; x.c3 = String(num(a.valor)); x.data = a.data; x.c4 = String(a.data || "").slice(0, 7); }],
      receita_casa: ["casa_orcamento", function (x) { x.c0 = a.descricao; x.c3 = String(num(a.valor)); x.data = a.data; x.c4 = String(a.data || "").slice(0, 7); }],
      conta_pagar: ["casa_contas", function (x) { x.c0 = a.descricao; x.c1 = String(num(a.valor)); x.c2 = a.vencimento; }],
      gasto_negocio: ["neg_fluxo", function (x) { x.c0 = a.data; x.c2 = String(num(a.valor)); x.c3 = a.descricao; }],
      entrada_negocio: ["neg_fluxo", function (x) { x.c0 = a.data; x.c2 = String(num(a.valor)); x.c3 = a.descricao; }] }[a.tipo];
    if (!mapa) return false;
    var l = ler(mapa[0]), it = l.filter(function (x) { return x && x.id === a.idSalvo; })[0]; if (!it) return false;
    mapa[1](it); gravar(mapa[0], l); desenharAcoes(); return true;
  }
  function resumo(acoes) {
    acoes = acoes.filter(function (a) { return /gasto|receita|entrada|conta_pagar|tarefa|custo_evento|compra_cartao|mexer|evento|cache|contato/.test(a.tipo); });
    return acoes.map(function (a) {
      if (a.tipo === "evento") return "Evento " + (a.nome || "") + (a.data ? ", dia " + br(a.data).slice(0, 5) : "") + (a.local ? ", em " + a.local : "") + ". Confirma?";
      if (a.tipo === "cache") return "Cachê de " + moeda(a.valor) + " para " + (a.colab || "") + (a.evento ? " no " + a.evento : "") + (a.pago ? ", já pago" : ", a pagar") + ". Confirma?";
      if (a.tipo === "contato") return "Contato " + (a.nome || "") + (a.empresa ? ", da " + a.empresa : "") + " no funil. Confirma?";
      if (a.tipo === "mexer") { var c0 = (a.cands || [])[0]; if (!c0) return "Não achei esse item. Fala de outro jeito ou com o dia."; return (a.acao === "apagar" ? "Apagar " : a.acao === "concluir" ? "Concluir " : "Mudar ") + c0.titulo + (c0.data ? ", de " + br(c0.data).slice(0, 5) : "") + ". Confirma?"; }
      if (a.tipo === "compra_cartao") return "Compra no cartão" + (a.cartao ? " " + a.cartao : "") + ": " + (a.descricao || "") + ", " + resumoCompra(a) + (a.cartao && a.vence ? "" : ". Falta dizer " + (a.cartao ? "o dia em que a fatura vence" : "qual cartão"));
      if (a.tipo === "tarefa") return "Tarefa: " + (a.titulo || "") + (a.data ? ", " + br(a.data) : "") + (a.hora ? " às " + a.hora : "");
      return (NOMES[a.tipo] || "").toLowerCase() + ": " + (a.descricao || "") + (a.valor ? ", " + moeda(a.valor) : "");
    }).join(". ") + (acoes.length ? ". Confirma?" : "");
  }
  function campo(i, k, rot, tipo, val, ops) {
    var inp = ops ? '<select data-i="' + i + '" data-k="' + k + '">' + ops.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(val) ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("") + "</select>"
      : '<input data-i="' + i + '" data-k="' + k + '" type="' + tipo + '"' + (tipo === "number" ? ' step="0.01" min="0" inputmode="decimal"' : "") + ' value="' + esc(val == null ? "" : val) + '">';
    return '<div class="lin"><span>' + rot + "</span>" + inp + "</div>";
  }
  var TIPOS_TROCA = [["gasto_casa", "Gasto da casa"], ["receita_casa", "Receita da casa"], ["gasto_negocio", "Gasto do negócio"], ["entrada_negocio", "Entrada do negócio"], ["conta_pagar", "Conta a pagar"], ["custo_evento", "Custo de evento"], ["compra_cartao", "Compra no cartão"], ["tarefa", "Tarefa"]];
  function desenharAcoes(resposta) {
    var box = painel.querySelector("#bwgAc"), pend = 0;
    box.innerHTML = ESTADO.acoes.map(function (a, i) {
      if (a.tipo === "resumo_dia") return '<div class="bwg-ac feito"><h4>☀️ SEU DIA</h4><div class="bwg-resp">' + esc(a.resposta || "") + "</div></div>";
      if (a.tipo === "fim" || a.tipo === "ajustar") return '<div class="bwg-ac feito"><h4>' + (a.tipo === "fim" ? "👋 ATÉ MAIS" : "✎ AJUSTADO") + '</h4><div class="bwg-resp">' + esc(a.texto || "") + "</div></div>";
      if (a.tipo === "responder") return '<div class="bwg-ac feito"><h4>💬 RESPOSTA</h4><div class="bwg-resp">' + esc(a.texto || resposta || "") + "</div>" + (String(a.texto || "").length > 120 ? '<div class="bwg-acs">' + BT_PDF(i) + "</div>" : "") + "</div>";
      if (a.tipo === "pesquisar") return htmlPesquisa(a, i);
      if (a.tipo === "consulta") return '<div class="bwg-ac feito"><h4>📊 RESPOSTA</h4><div class="bwg-resp">' + esc(a.resposta || "") + "</div></div>";
      if (a.tipo === "abrir") return '<div class="bwg-ac feito"><h4>↗ ABRIR</h4><div class="bwg-resp">' + (PAGINAS[a.pagina] ? '<a href="' + PAGINAS[a.pagina][0] + '" style="color:#E8C26A">' + esc(PAGINAS[a.pagina][1]) + "</a>" : "Página não encontrada.") + "</div></div>";
      if (a.tipo === "nada") return '<div class="bwg-ac"><h4>🤔 NÃO ENTENDI</h4><div class="bwg-resp">' + esc(resposta || 'Fale, por exemplo: "lance 30 reais de lanche" ou "conta de luz de 250 que vence dia 20".') + "</div></div>";
      if (a.tipo === "desfazer") return '<div class="bwg-ac feito"><h4>↶ DESFEITO</h4><div class="bwg-resp">' + esc(a.texto || "") + "</div></div>";
      if (a.tipo === "pro") return '<div class="bwg-ac feito"><h4>🔒 RECURSO PRO</h4><div class="bwg-resp">' + esc(a.texto || "") + ' <a href="pro.html" style="color:#E8C26A;font-weight:800">ASSINAR O PRO ›</a></div></div>';
      if (/^(evento|cache|contato)$/.test(a.tipo)) {
        if (a.feito) return '<div class="bwg-ac feito"><h4>✓ ' + esc(NOMES[a.tipo]) + ' FEITO</h4><div class="bwg-resp">' + esc(a.onde || "") + ' · <a href="' + esc(a.link || "#") + '" style="color:#E8C26A">abrir</a></div></div>';
        pend++;
        var hx = '<div class="bwg-ac" data-ac="' + i + '"><h4>' + esc(NOMES[a.tipo]) + "</h4>";
        if (a.tipo === "evento") hx += campo(i, "nome", "Nome", "text", a.nome) + campo(i, "data", "Dia", "date", a.data) + campo(i, "dataFim", "Até (vários dias)", "date", a.dataFim || "") + campo(i, "montagem", "Montagem", "date", a.montagem || "") + campo(i, "local", "Local", "text", a.local || "") + campo(i, "cliente", "Cliente", "text", a.cliente || "") + campo(i, "valor", "Valor (R$)", "number", a.valor || "") +
          campo(i, "equipeId", "Equipe", "", a.equipeId, [["", "— sem equipe —"]].concat(ler("neg_equipe_equipes").filter(function (q) { return q && q.nome; }).map(function (q) { return [String(q.id), q.nome]; }))) + campo(i, "status", "Situação", "", a.status, ["Confirmado", "Orçamento"]);
        if (a.tipo === "cache") hx += campo(i, "colab", "Quem recebe", "text", a.colab) + campo(i, "valor", "Valor (R$)", "number", a.valor || "") + campo(i, "eventoId", "Evento", "", a.eventoId, [["", "— escolha —"]].concat(Lanca.eventos().slice(0, 40).map(function (e) { return [String(e.id), e.nome + (e.data ? " · " + br(e.data) : "")]; }))) + campo(i, "pago", "Situação", "", a.pago ? "sim" : "nao", [["nao", "A pagar"], ["sim", "Já paguei"]]);
        if (a.tipo === "contato") hx += campo(i, "nome", "Nome", "text", a.nome) + campo(i, "empresa", "Empresa", "text", a.empresa || "") + campo(i, "tel", "WhatsApp", "text", a.tel || "") + campo(i, "servico", "Serviço", "text", a.servico || "") + campo(i, "obs", "Observação", "text", a.obs || "");
        return hx + '<div class="bwg-acs"><button type="button" class="bwg-b ok" data-g="lancar" data-i="' + i + '">✓ FAZER</button><button type="button" class="bwg-b" data-g="tirar" data-i="' + i + '">✕</button></div></div>';
      }
      if (a.tipo === "mexer") {
        var tt = a.acao === "apagar" ? "✕ APAGAR" : a.acao === "concluir" ? "✓ CONCLUIR" : "✎ MUDAR";
        if (a.feito) return '<div class="bwg-ac feito"><h4>' + tt + ' · FEITO</h4><div class="bwg-resp">' + esc(a.onde || "") + ' · <a href="' + esc(a.link || "#") + '" style="color:#E8C26A">abrir</a></div></div>';
        pend++;
        var hm = '<div class="bwg-ac" data-ac="' + i + '"><h4>' + tt + "</h4>" + campo(i, "acao", "O que fazer", "", a.acao, [["apagar", "Apagar"], ["concluir", "Concluir / marcar pago"], ["alterar", "Mudar"]]);
        if (!(a.cands || []).length) return hm + '<div class="bwg-resp">Não achei “' + esc(a.alvo || "") + '” na agenda, nas contas nem nos lançamentos. Fale de outro jeito, com o dia (ex.: “a reunião de quinta”).</div><div class="bwg-acs"><button type="button" class="bwg-b" data-g="tirar" data-i="' + i + '">✕</button></div></div>';
        hm += campo(i, "alvoK", "Qual", "", a.alvoK, a.cands.map(function (c) { return [c.k, descItem(c)]; }));
        if (a.acao === "alterar") { var nv = a.novo || {}; hm += campo(i, "novo.data", "Novo dia", "date", nv.data || "") + campo(i, "novo.hora", "Nova hora", "time", nv.hora || "") + campo(i, "novo.titulo", "Novo nome", "text", nv.titulo || "") + campo(i, "novo.valor", "Novo valor (R$)", "number", nv.valor || ""); }
        var cs = (a.cands || []).filter(function (c) { return c.k === a.alvoK; })[0];
        if (a.acao === "apagar" && cs && cs.rep) hm += '<div class="bwg-resp">Essa tarefa se repete: apagar tira todas as repetições. Para tirar só um dia, escolha “Concluir”.</div>';
        return hm + '<div class="bwg-acs"><button type="button" class="bwg-b ok" data-g="lancar" data-i="' + i + '">✓ FAZER</button><button type="button" class="bwg-b" data-g="tirar" data-i="' + i + '">✕</button></div></div>';
      }
      if (a.feito) return '<div class="bwg-ac feito"><h4>✓ ' + esc(NOMES[a.tipo]) + " LANÇADO</h4><div class=\"bwg-resp\">" + esc(a.titulo || a.descricao || "") + (a.valor ? " · " + moeda(a.valor) : "") + ' · <a href="' + esc(a.link || "#") + '" style="color:#E8C26A">' + esc(a.onde || "abrir") + "</a></div></div>";
      pend++;
      var h = '<div class="bwg-ac" data-ac="' + i + '"><h4>' + esc(NOMES[a.tipo]) + "</h4>" + campo(i, "tipo", "É um(a)", "", a.tipo, TIPOS_TROCA);
      if (a.tipo === "tarefa") h += campo(i, "titulo", "O quê", "text", a.titulo) + campo(i, "data", "Dia", "date", a.data) + campo(i, "hora", "Hora", "time", a.hora);
      else if (a.tipo === "compra_cartao") {
        var nomesC = cartoesTodos().filter(function (c) { return (c.amb === "casa") === (a.onde === "casa"); });
        h += campo(i, "descricao", "O que comprou", "text", a.descricao) + campo(i, "valor", "Valor (R$)", "number", a.valor || "") + campo(i, "modo", "Este valor é", "", a.modo, [["total", "Total da compra"], ["parcela", "De cada parcela"]]) + campo(i, "parcelas", "Parcelas", "", a.parcelas, Array.apply(null, { length: Math.max(24, a.parcelas) }).map(function (_x, n) { return [n + 1, n ? (n + 1) + "x" : "À vista"]; })) +
          campo(i, "data", "Data da compra", "date", a.data) + campo(i, "onde", "É de onde", "", a.onde, [["casa", "Da casa"], ["negocio", "Do negócio"], ["evento", "De um evento"]]);
        if (a.onde === "casa") h += campo(i, "categoria", "Categoria", "", a.categoria, CAT_CASA);
        if (a.onde === "evento") h += campo(i, "eventoId", "Evento", "", a.eventoId, [["", "— escolha —"]].concat(Lanca.eventos().slice(0, 40).map(function (e) { return [String(e.id), e.nome + (e.data ? " · " + br(e.data) : "")]; })));
        h += campo(i, "cartao", "Cartão", "text", a.cartao) + (nomesC.length ? '<div class="bwg-acs bwg-cc">' + nomesC.map(function (c) { return '<button type="button" class="bwg-b" data-g="cartao" data-i="' + i + '" data-c="' + esc(c.nome) + '">💳 ' + esc(c.nome) + "</button>"; }).join("") + "</div>" : "") + campo(i, "vence", "Fatura vence dia", "number", a.vence || "") + campo(i, "fecha", "Fecha dia", "number", a.fecha || "") + '<div class="bwg-resp" data-ccr="' + i + '">' + esc(resumoCompra(a)) + "</div>";
      }
      else {
        h += campo(i, "descricao", a.tipo === "conta_pagar" ? "Conta" : "Descrição", "text", a.descricao) + campo(i, "valor", "Valor (R$)", "number", a.valor || "");
        if (a.tipo === "conta_pagar") h += campo(i, "vencimento", "Vencimento", "date", a.vencimento || a.data);
        else h += campo(i, "data", "Data", "date", a.data);
        if (a.tipo === "gasto_casa") h += campo(i, "categoria", "Categoria", "", a.categoria, CAT_CASA);
        if (a.tipo === "custo_evento") h += campo(i, "eventoId", "Evento", "", a.eventoId, [["", "— escolha —"]].concat(Lanca.eventos().slice(0, 40).map(function (e) { return [e.id, e.nome + (e.data ? " · " + br(e.data) : "")]; })));
      }
      return h + '<div class="bwg-acs"><button type="button" class="bwg-b ok" data-g="lancar" data-i="' + i + '">✓ LANÇAR</button><button type="button" class="bwg-b" data-g="tirar" data-i="' + i + '">✕</button></div></div>';
    }).join("") + (pend > 1 ? '<div class="bwg-acs"><button type="button" class="bwg-b ok" data-g="todas">✓ LANÇAR TODOS (' + pend + ")</button></div>" : "");
  }
  function lancar(i, silencioso) {
    var a = ESTADO.acoes[i]; if (!a || a.feito) return true;
    try { var antes = fotoListas(), r = executar(a); guardarDesfazer(antes, resumo([a]).replace(/\. Confirma\?$/, "") || NOMES[a.tipo] || "a última ação"); a.feito = true; if (r) { a.onde = r.onde; a.link = r.link; a.idSalvo = r.id; } ESTADO.ultimo = a; return true; }
    catch (e) { if (!silencioso) { status("⚠️ " + esc(e.message || e) + " — complete o campo e toque em ✓ LANÇAR."); falar(e.message || ""); } return false; }
  }
  function lancarTodas(depois) {
    var ok = 0, falhou = 0; ESTADO.acoes.forEach(function (a, i) { if (a.feito || /consulta|abrir|nada|responder|resumo_dia|fim|ajustar|desfazer|pesquisar|^pro$/.test(a.tipo)) return; if (lancar(i, true)) ok++; else falhou++; });
    desenharAcoes(); if (ok) { comemorar(); status("✓ " + ok + " lançamento" + (ok > 1 ? "s" : "") + " feito" + (ok > 1 ? "s" : "") + (falhou ? " · " + falhou + " precisa(m) de ajuste" : "") + "."); falar(ok > 1 ? "Pronto, lancei " + ok + " itens." : "Pronto, lançado.", depois); }
    else if (falhou) status("Complete os campos marcados e toque em ✓ LANÇAR.");
  }
  function comemorar() { try { if (window.BWConcluir && BWConcluir.festa) BWConcluir.festa(fab); } catch (e) { } fab.animate && fab.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 420 }); }
  function clique(e) {
    var b = e.target.closest("[data-g]"); if (!b) return; var g = b.dataset.g, i = +b.dataset.i; destravar();
    if (g === "fechar") return fechar();
    if (g === "ajustes") { soltarMic(); status(""); var aj = painel.querySelector("#bwgAj"); aj.hidden = !aj.hidden; if (!aj.hidden) desenharVozes(); return; }
    if (g === "testarVoz") { testeSom(); return; }
    if (g === "ouvir") return ouvir();
    if (g === "enviar") { var inp = painel.querySelector("#bwgTxt"); if (inp.value.trim()) { processar(inp.value.trim()); inp.value = ""; } return; }
    if (g === "ex") return processar(b.textContent);
    if (g === "cartao") { var ac = ESTADO.acoes[i]; if (ac) { ac.cartao = b.dataset.c; ac._cart = null; arrumarCompra(ac); desenharAcoes(); } return; }
    if (g === "pesq") { var ap = ESTADO.acoes[i]; if (ap) { var np = { tipo: "pesquisar", modo: b.dataset.m, pergunta: ap.pergunta }; ESTADO.acoes = [np]; ESTADO.porVoz = false; var mp = ESTADO.pq = (ESTADO.pq || 0) + 1; desenharAcoes(); status(np.modo === "ciencia" ? "Lendo estudos científicos…" : "Pesquisando na internet…"); pesquisar(np).then(function () { if (mp !== ESTADO.pq) return; np.feito = true; desenharAcoes(); status(np.erro ? "Não consegui pesquisar." : "Pesquisa pronta. Toque nas fontes para abrir."); if (np.texto) ESTADO.ultResp = np; lembrar(np.pergunta, falaPesquisa(np)); }); } return; }
    if (g === "pdfResp") { abrirPdf(pdfAtual(i)).then(function (m) { status(m); }); return; }
    if (g === "copiarPesq") { var aq = ESTADO.acoes[i]; if (aq && navigator.clipboard) navigator.clipboard.writeText(textoPesquisa(aq)).then(function () { status("✓ Copiado, com as fontes."); }, function () { status("Não deu para copiar neste aparelho."); }); return; }
    if (g === "tirar") { ESTADO.acoes.splice(i, 1); desenharAcoes(); return; }
    if (g === "lancar") { if (lancar(i)) { desenharAcoes(); comemorar(); var a = ESTADO.acoes[i]; status(a.tipo === "mexer" ? "✓ Feito: " + esc(a.onde || "") + "." : "✓ Lançado em " + esc(a.onde || "") + "."); falar(a.tipo === "mexer" ? "Pronto, feito." : "Pronto, lançado."); } return; }
    if (g === "todas") return lancarTodas();
  }
  function mudanca(e) {
    var el = e.target;
    if (el.dataset.u) { uiSet(el.dataset.u, el.type === "checkbox" ? el.checked : el.dataset.u === "velocidade" ? +el.value : el.value); if (/vozNome|tom|velocidade/.test(el.dataset.u)) falar("Opa! Aqui é " + (window.BWAssistente ? BWAssistente.quem() : "o seu assistente virtual") + "."); return; }
    if (el.dataset.k == null) return;
    var a = ESTADO.acoes[+el.dataset.i]; if (!a) return;
    var v = el.value; if (/valor$/.test(el.dataset.k)) v = num(v);
    if (el.dataset.k === "pago") { a.pago = v === "sim"; return; }
    if (el.dataset.k.indexOf("novo.") === 0) { a.novo = a.novo || {}; a.novo[el.dataset.k.slice(5)] = v; return; }
    a[el.dataset.k] = v;
    if (a.tipo === "mexer" && /acao|alvoK/.test(el.dataset.k)) { if (el.dataset.k === "acao") a.cands = candidatos(a).length ? candidatos(a) : a.cands; desenharAcoes(); return; }
    if (a.tipo === "compra_cartao" && el.dataset.k !== "tipo") { arrumarCompra(a); if (/onde|cartao/.test(el.dataset.k)) desenharAcoes(); else { var rc = painel.querySelector('[data-ccr="' + (+el.dataset.i) + '"]'); if (rc) rc.textContent = resumoCompra(a); } return; }
    if (el.dataset.k === "tipo") { if (v === "compra_cartao") arrumarCompra(a); if (v === "tarefa" && !a.titulo) a.titulo = a.descricao; if (v === "conta_pagar" && !a.vencimento) a.vencimento = a.data || hoje(); if (v === "gasto_casa" && CAT_CASA.indexOf(a.categoria) < 0) a.categoria = categoria(a.descricao); if (!a.data) a.data = hoje(); desenharAcoes(); }
  }

  window.BWAgente = { melhorar: melhorar, abrir: function (escutar) { montar(); abrir(!!escutar); }, processar: function (t) { montar(); abrir(false); return processar(t); }, entenderLocal: entenderLocal, entender: entender, voz: function () { var v = melhorVoz(); return v ? { nome: v.name, homem: ehHomem(v), tom: tomDe(v), obj: v, velocidade: +ui("velocidade", 1.05) || 1.05 } : null; }, consultar: consultar, executar: executar, estado: ESTADO };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
  setTimeout(rodarPendente, 1200);
  setTimeout(function () { if (ehPro()) carregarIndicadores(); }, 4000);
})();
