/* EDITOR DE VÍDEO (18/11/2026, Claude) — video.html
   Linha do tempo em camadas (2 de vídeo/imagem, texto, trilha e efeitos), cortes, textos, volume e fades, efeitos sonoros e trilhas
   sintetizados no aparelho, e exportação gravada pelo próprio navegador (canvas + áudio → MediaRecorder).
   NADA sai do aparelho: este arquivo não usa fetch, upload nem a conta. Mídias e projeto ficam no IndexedDB bw_video. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); };
  var uid = function (p) { return (p || "c") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  /* 25/11: decupagem com IA guardada no aparelho (por id da mídia) — no TOPO porque a biblioteca a lê no 1º desenho (regra 210) */
  var DEC = (function () { try { return JSON.parse(localStorage.getItem("ui_ve_decup") || "{}") || {}; } catch (e) { return {}; } })();
  /* CAMADAS (22/11): v1, v2, v3… (vídeo/imagem; número maior = mais em cima), tx, tx2… (texto), a1, a2, a3… (som). Camada nova nasce quando
     um take é solto EM CIMA de outro (fam + próximo número livre); camada vazia some sozinha. Altura de cada camada: P.alt[id] (Alt + rodinha). */
  var BASE_TR = {v1: ["VÍDEO", "#7C5CFF"], v2: ["SOBREPOSIÇÃO", "#B14DFF"], tx: ["TEXTO", "#22B8CF"], a1: ["TRILHA", "#12B76A"], a2: ["EFEITOS", "#F5A524"]};
  var COR_EXTRA = {v: ["#9B7BFF", "#D45CFF", "#6E8BFF", "#C266FF"], t: ["#3FD0E0", "#1E9FB5", "#5BE0C8"], a: ["#3DD68C", "#E8B53A", "#F07A5A", "#58C4F0"]};
  function fam(id) { id = String(id || ""); return id.charAt(0) === "v" ? "v" : id.charAt(0) === "t" ? "t" : "a"; }
  function numTr(id) { var n = parseInt(String(id).replace(/^\D+/, ""), 10); return isFinite(n) ? n : 1; }
  function infoTr(id) { if (BASE_TR[id]) return BASE_TR[id]; var f = fam(id), n = numTr(id), l = COR_EXTRA[f]; return [f === "v" ? "SOBREPOSIÇÃO " + (n - 1) : f === "t" ? "TEXTO " + n : "SOM " + n, l[n % l.length]]; }
  function corTr(id) { return infoTr(id)[1]; }
  function famDoClip(c) { return c.tipo === "texto" ? "t" : c.tipo === "audio" ? "a" : "v"; }
  function idTr(f, n) { return f === "t" ? (n <= 1 ? "tx" : "tx" + n) : f + n; }
  /* 23/11 (dono: "as camadas de mídia e textos devem ser criadas sempre ACIMA; só o áudio fica no lugar dele, embaixo — use o padrão da Adobe e do
     DaVinci"): vídeo/foto e texto formam UMA PILHA só (P.pilha, de baixo para cima). Camada nova = topo da pilha; o que está mais acima aparece por
     cima na prévia (antes os textos ficavam num bloco separado, abaixo dos vídeos na lista). Projeto antigo: vídeos (v1, v2…) e depois textos, que é
     a ordem em que já eram desenhados. O som continua embaixo, com o menor número em cima. */
  function pilha() { var tem = {v1: 1, v2: 1, tx: 1}; P.clips.forEach(function (c) { if (c.trilha && fam(c.trilha) !== "a") tem[c.trilha] = 1; }); (P.trExtra || []).forEach(function (t) { if (fam(t) !== "a") tem[t] = 1; });
    var l = (P.pilha || []).filter(function (t, i, a) { return tem[t] && a.indexOf(t) === i; }), falta = Object.keys(tem).filter(function (t) { return l.indexOf(t) < 0; });
    falta.sort(function (a, b) { var fa = fam(a), fb = fam(b); return fa !== fb ? (fa === "v" ? -1 : 1) : numTr(a) - numTr(b); });
    if (!P.pilha || !P.pilha.length) l = falta; else falta.forEach(function (t) { if (t === "v1") l.unshift(t); else l.push(t); });
    if (!P.pilha || P.pilha.join() !== l.join()) P.pilha = l; return l; }
  function trilhas() { var ids = {a1: 1, a2: 1}; P.clips.forEach(function (c) { if (c.trilha && fam(c.trilha) === "a") ids[c.trilha] = 1; }); (P.trExtra || []).forEach(function (t) { if (fam(t) === "a") ids[t] = 1; });
    var sons = Object.keys(ids).sort(function (a, b) { return numTr(a) - numTr(b); });
    return pilha().slice().reverse().concat(sons).map(function (id) { var i = infoTr(id); return [id, i[0], i[1]]; }); }
  function novaTrilha(f) { var n = 1; P.clips.forEach(function (c) { if (fam(c.trilha) === f) n = Math.max(n, numTr(c.trilha)); }); (P.trExtra || []).concat(P.pilha || []).forEach(function (t) { if (fam(t) === f) n = Math.max(n, numTr(t)); }); if (f !== "t") n = Math.max(n, 2); return idTr(f, n + 1); }
  /* 22/11 (dono): take levado PARA CIMA ou PARA BAIXO, além das camadas da família dele (vídeo/foto, texto ou som) = camada nova ao soltar.
     Visualmente: vídeo e texto têm o número MAIOR em cima; som tem o MENOR em cima. "Embaixo de tudo" renumera a família (e as alturas P.alt). */
  function vertNova(c, e) { var f = famDoClip(c), fx = $("veFaixas"); if (!fx) return null;
    var ls = [].slice.call(fx.querySelectorAll("[data-trilha]")).filter(function (x) { return (f === "a" ? fam(x.dataset.trilha) === "a" : fam(x.dataset.trilha) !== "a") && x.getClientRects().length && x.getBoundingClientRect().height > 2; });
    if (!ls.length) return null; var top = Infinity, bot = -Infinity; ls.forEach(function (x) { var r = x.getBoundingClientRect(); top = Math.min(top, r.top); bot = Math.max(bot, r.bottom); });
    var so = P.clips.filter(function (x) { return x !== c && x.trilha === c.trilha; }).length === 0, minha = c.trilha, nums = P.clips.filter(function (x) { return fam(x.trilha) === f; }).map(function (x) { return numTr(x.trilha); }),
      noTopo = f === "a" ? numTr(minha) <= Math.min.apply(null, nums) : numTr(minha) >= Math.max.apply(null, nums), noFundo = f === "a" ? numTr(minha) >= Math.max.apply(null, nums) : numTr(minha) <= Math.min.apply(null, nums);
    if (f !== "a") { var pl = pilha(); return e.clientY < top - 8 && !(so && pl[pl.length - 1] === minha) ? "cima" : null; }   /* vídeo/foto/texto: camada nova só ACIMA de tudo */
    if (e.clientY < top - 8) return so && noTopo ? null : "cima"; if (e.clientY > bot + 8) return so && noFundo ? null : "baixo"; return null; }
  function camadaNova(c, lado) { var f = famDoClip(c), cimaMaior = f !== "a", novoMaior = (lado === "cima") === cimaMaior;
    if (f !== "a") { c.trilha = "__x"; var idn = novaTrilha(f); P.pilha = pilha().filter(function (t) { return t !== idn; }).concat(idn); c.trilha = idn; return; }
    if (novoMaior) { c.trilha = "__x"; c.trilha = novaTrilha(f); return; }
    var alt = {}; P.clips.forEach(function (x) { if (x !== c && fam(x.trilha) === f) x.trilha = idTr(f, numTr(x.trilha) + 1); });
    if (P.alt) { Object.keys(P.alt).forEach(function (k) { alt[fam(k) === f ? idTr(f, numTr(k) + 1) : k] = P.alt[k]; }); P.alt = alt; }
    c.trilha = idTr(f, 1); }
  /* aviso flutuante do arrastar (22/11): as duas escolhas, a ativa acesa */
  function dicaArr(e, modo, txt) {
    var d = document.getElementById("veDicaArr");
    if (!e || (!modo && !txt)) { if (d) d.hidden = true; return; }
    if (!d) { d = document.createElement("div"); d.id = "veDicaArr"; d.className = "ve-dica-arr"; d.setAttribute("role", "status"); document.body.appendChild(d); }
    d.innerHTML = txt ? "<b class='on'>" + esc(txt) + "</b>" : "<b class='" + (modo === "trocar" ? "on" : "") + "'>⇄ TROCAR DE LUGAR <small>solte aqui</small></b><b class='" + (modo === "cima" ? "on" : "") + "'>⬆ PARA CIMA <small>suba o take: cria a camada na hora</small></b>";
    d.hidden = false; d.style.left = Math.min(innerWidth - 250, Math.max(8, e.clientX + 14)) + "px"; d.style.top = Math.max(8, e.clientY - 74) + "px";
  }
  /* TROCAR DE LUGAR: cada take vai para o lugar do outro (o que estava antes continua antes, pelas pontas); se não couber, o que veio sobe de camada */
  function trocarLugar(c, o, iniOrig, trOrig) {
    var oIni = o.ini, oTr = o.trilha, cFim = iniOrig + c.dur, oFim = oIni + o.dur;
    if (trOrig === oTr) { if (iniOrig <= oIni) { o.ini = iniOrig; c.ini = Math.max(0, oFim - c.dur); } else { c.ini = oIni; o.ini = Math.max(0, cFim - o.dur); } c.trilha = oTr; }
    else { c.ini = oIni; c.trilha = oTr; o.ini = iniOrig; o.trilha = trOrig; }
    c.ini = Math.round(c.ini * 20) / 20; o.ini = Math.round(o.ini * 20) / 20;
    var extra = "";
    if (!livreEm(o.trilha, o.ini, o.dur, o)) { o.trilha = novaTrilha(famDoClip(o)); extra = " (" + (o.nome || "o outro take") + " subiu de camada para caber)"; }
    if (!livreEm(c.trilha, c.ini, c.dur, c)) { c.trilha = novaTrilha(famDoClip(c)); extra = " (o take subiu de camada para caber)"; }
    aviso("⇄ Trocados de lugar" + extra + ". Ctrl + Z desfaz.");
  }
  /* ENCOSTAR: o take solto um pouco por cima do vizinho encosta nele (antes ou depois, o mais perto); sem lugar, volta para onde estava */
  function encostar(a) { var c = a.c, o = a.encosta, depois = Math.round((o.ini + o.dur) * 100) / 100, antes = Math.round((o.ini - c.dur) * 100) / 100, ops = [depois, antes].filter(function (v) { return v >= 0; })
      .sort(function (x, y) { return Math.abs(x - c.ini) - Math.abs(y - c.ini); });
    for (var i = 0; i < ops.length; i++) if (livreEm(c.trilha, ops[i], c.dur, c)) { c.ini = ops[i]; return; }
    c.ini = a.ini; c.trilha = a.trOrig; aviso("Não coube ali — o take voltou para onde estava.", true); }
  /* ESCOLHA ao soltar um take por cima de outro (≥ 60%): nada muda até o toque; tocar fora ou Esc = cancelar (o take volta) */
  var ESC_SOBRE = null;
  function escolherSobre(a, xy) { fecharEscolha(false); var c = a.c, o = a.troca, d = document.createElement("div"); d.id = "veEscolha"; d.className = "ve-escolha"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "O que fazer com o take");
    d.innerHTML = "<p>O take está em cima de <b>" + esc(o.nome || "outro take") + "</b>. O que você quer?</p>" +
      '<button type="button" data-esc="trocar">⇄ TROCAR DE LUGAR<small>os dois trocam de posição</small></button>' +
      '<button type="button" data-esc="subst">⟳ SUBSTITUIR<small>este entra no lugar do outro, que sai</small></button>' +
      '<button type="button" data-esc="cima">⬆ PÔR POR CIMA<small>camada nova, os dois ficam</small></button>' +
      '<button type="button" data-esc="cancelar" class="nao">↩ CANCELAR<small>o take volta para onde estava</small></button>';
    document.body.appendChild(d); var w = Math.min(260, innerWidth - 16); d.style.left = Math.max(8, Math.min(innerWidth - w - 8, (xy.x || innerWidth / 2) - w / 2)) + "px";
    var h = d.offsetHeight, y = (xy.y || innerHeight / 2) - h - 14; d.style.top = Math.max(8, y < 8 ? Math.min(innerHeight - h - 8, (xy.y || 0) + 14) : y) + "px";
    ESC_SOBRE = {a: a, el: d, desde: Date.now()};
    d.addEventListener("click", function (e) { var b = e.target.closest("[data-esc]"); if (b) escolher(b.dataset.esc); }); }
  function escolher(k) { if (!ESC_SOBRE) return; var a = ESC_SOBRE.a, c = a.c, o = a.troca; ESC_SOBRE.el.remove(); ESC_SOBRE = null;
    if (k === "trocar") trocarLugar(c, o, a.ini, a.trOrig);
    else if (k === "subst") { var oi = o.ini, ot = o.trilha; P.clips = P.clips.filter(function (x) { return x !== o; }); c.ini = oi; c.trilha = ot; if (!livreEm(c.trilha, c.ini, c.dur, c)) c.trilha = novaTrilha(famDoClip(c)); aviso("⟳ Substituído: " + (o.nome || "o take") + " saiu e este entrou no lugar. Ctrl + Z desfaz."); }
    else if (k === "cima") { c.trilha = novaTrilha(famDoClip(c)); aviso("⬆ Camada nova: " + infoTr(c.trilha)[0] + " — o take ficou por cima do outro."); }
    else { c.ini = a.ini; c.trilha = a.trOrig; aviso("↩ Cancelado — o take voltou para onde estava."); tudo(true); return; }
    SEL = c.id; tudo(); gravarHist(); }
  function fecharEscolha(cancelar) { if (!ESC_SOBRE) return; if (cancelar) escolher("cancelar"); else { ESC_SOBRE.el.remove(); ESC_SOBRE = null; } }
  document.addEventListener("pointerdown", function (e) { if (ESC_SOBRE && !e.target.closest("#veEscolha") && Date.now() - ESC_SOBRE.desde > 250) fecharEscolha(true); }, true);
  document.addEventListener("keydown", function (e) { if (ESC_SOBRE && e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); fecharEscolha(true); } }, true);
  function livreEm(tr, ini, dur, menos) { return !P.clips.some(function (x) { return x !== menos && x.trilha === tr && x.ini < ini + dur - 0.02 && x.ini + x.dur > ini + 0.02; }); }
  var APP = document.documentElement.classList.contains("ve-app");   /* 22/11: layout de app (celular/tablet, estilo CapCut) — assets/ve-app.js */
  /* 24/11 (dono: "ao puxar pela régua, a tela expande e retrai e as camadas diminuem sozinhas"): ESC_ALT multiplica a altura de TODAS as camadas
     no layout de app; quem muda é o ve-app.js (arrastar a régua na vertical), via __video.escalaAlt(x). Não grava no projeto (é a vista). */
  var ESC_ALT = 1;
  function altTr(id) { var a = P.alt && P.alt[id], b = a ? lim(a, ALT_MIN, 160) : APP ? (fam(id) === "v" ? 48 : 30) : 52;
    return APP && ESC_ALT !== 1 ? lim(Math.round(b * ESC_ALT), ALT_MIN, 160) : b; }
  var ALT_MIN = 22;
  var FMT = {"9:16": [720, 1280], "16:9": [1280, 720], "1:1": [1080, 1080], "4:5": [864, 1080], "4k-v": [2160, 3840], "4k-h": [3840, 2160]};
  /* 20/11 — transições entre clipes e efeitos (estilo CapCut), tudo desenhado no canvas (funciona em qualquer navegador) */
  /* 23/11 (dono: "CapCut e biblioteca à nossa maneira, mais leve e ao mesmo tempo visual"): a biblioteca é organizada por TIPO (abas com ícone) e,
     dentro do tipo, por FUNÇÃO (GRUPOS). Tudo é criação própria desenhada por código — nenhuma imagem/vídeo para baixar: as prévias são CSS e só
     animam com o mouse em cima (não pesa a memória). Item novo = uma linha em TRANS/EFEITOS/TEXTOS + o grupo dele. */
  var GRUPOS = {
    trans: [["Básicas", ["dissolver", "preto", "branco", "desfoque"]], ["Movimento", ["empurrar", "empurrar-d", "deslizar", "descer", "girar"]], ["Zoom", ["zoom", "zoom-saida", "zoom-giro"]], ["Formas", ["cortina", "cortina-v", "circulo", "losango", "barras", "relogio"]]],
    efe: [["Clássicos", ["pb", "sepia", "vintage", "desbotado"]], ["Cor", ["quente", "frio", "vivido", "contraste", "dourado", "azulado", "rosado"]], ["Cinema", ["cinema", "noite", "vinheta", "duotom"]], ["Textura", ["grao", "vhs", "desfoque"]]]};
  var TEXTOS = [["titulo", "Título", {txt: "SEU TÍTULO", tam: 9, fonte: "Montserrat", y: -10, anima: "zoom"}], ["sub", "Subtítulo", {txt: "Seu subtítulo aqui", tam: 5, y: 8}], ["legenda", "Legenda", {txt: "Legenda do vídeo", tam: 4.5, y: 36, fundo: "#000000"}],
    ["nome", "Nome e cargo", {txt: "Nome Sobrenome\nCargo ou empresa", tam: 4, x: -18, y: 34, fundo: "#111827"}], ["chamada", "Chamada", {txt: "SAIBA MAIS", tam: 6, y: 30, cor: "#111111", fundo: "#FFD23F", anima: "pulsar"}],
    ["sobe", "Sobe", {txt: "Texto que sobe", tam: 6, anima: "subir"}], ["maquina", "Máquina de escrever", {txt: "Digitando o texto...", tam: 5, anima: "maquina"}], ["letreiro", "Letreiro", {txt: "NOVIDADE · NOVIDADE · NOVIDADE", tam: 5, y: -36, anima: "letreiro"}], ["anel", "Anel na pessoa", {txt: "SEU NOME · SEU NOME ·", tam: 5, anima: "anel"}]];
  var TRANS = {"empurrar-d": "Empurrar →", descer: "Descer ↓", "zoom-giro": "Zoom com giro", "cortina-v": "Cortina ↓", losango: "Losango", barras: "Persiana", relogio: "Relógio", dissolver: "Dissolver", preto: "Passar pelo preto", branco: "Flash branco", empurrar: "Empurrar ←", deslizar: "Subir ↑", zoom: "Zoom", girar: "Girar", cortina: "Cortina", circulo: "Círculo", desfoque: "Desfoque", "zoom-saida": "Zoom de saída"};
  /* 24/11 (dono: "a ferramenta TELAS integrada ao editor de vídeo, ao lado dos elementos, arrastar e soltar no take"):
     as 16 transições das TELAS (as peças levam o take por dentro) entram como "tl:<id>"; divisões de tela por take em c.tela = {lay} */
  if (window.BWTelas) Object.keys(BWTelas.TRANS).forEach(function (k) { TRANS["tl:" + k] = "▦ " + BWTelas.TRANS[k].nome; });
  var EFEITOS = {desbotado: "Desbotado", dourado: "Dourado", azulado: "Azul e laranja", rosado: "Rosado", cinema: "Cinema", duotom: "Duotom", pb: "Preto e branco", sepia: "Sépia", vintage: "Vintage", quente: "Quente", frio: "Frio", vivido: "Vívido", contraste: "Contraste", noite: "Noite", vinheta: "Vinheta", grao: "Grão de filme", vhs: "VHS", desfoque: "Desfoque"};
  var TR_DESC = {dissolver: "B aparece aos poucos por cima de A", preto: "A escurece e B nasce do preto", branco: "Clarão branco entre os dois", desfoque: "A desfoca e B entra nítido", empurrar: "B empurra A para a esquerda", "empurrar-d": "B empurra A para a direita", deslizar: "B sobe por cima de A", descer: "B desce por cima de A", girar: "A gira e some, B gira e entra", zoom: "A cresce e some, B entra", "zoom-saida": "A encolhe e B aparece", "zoom-giro": "Zoom com giro entre os dois", cortina: "B abre como cortina da direita", "cortina-v": "B desce como cortina", circulo: "B abre num círculo do meio", losango: "B abre num losango do meio", barras: "B entra em listras (persiana)", relogio: "B entra girando como ponteiro"};
  var EF_DESC = {pb: "Tira a cor", sepia: "Tom de foto antiga", vintage: "Desbotado com vinheta", desbotado: "Cor fraca e suave", quente: "Puxa para o laranja", frio: "Puxa para o azul", vivido: "Cores mais fortes", contraste: "Escuros e claros mais fortes", dourado: "Luz de fim de tarde", azulado: "Azul nas sombras, laranja na pele", rosado: "Tom rosa", cinema: "Look de filme", noite: "Escurece e esfria", vinheta: "Escurece as bordas", duotom: "Duas cores", grao: "Grão de filme que se mexe", vhs: "Falha de fita VHS", desfoque: "Desfoca o take"};
  var VELS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3];
  /* 05/12/2026 (dono: "legenda automática com várias opções de fontes"): fontes do Google pedidas UMA vez, só quando o editor precisa delas
     (legenda, ou um texto que use uma delas). Sem internet, o desenho cai na fonte do sistema e continua. PESO = peso que a fonte tem de verdade
     (fonte de um peso só desenhada com 800 sai com "negrito falso", feio). */
  var FONTES = ["Montserrat", "Poppins", "Inter", "Anton", "Bebas Neue", "Oswald", "Archivo Black", "Rubik", "Nunito", "Roboto Condensed", "Russo One", "Bungee", "Titan One", "Luckiest Guy", "Bangers", "Fredoka", "Righteous", "Permanent Marker", "Caveat", "Lobster", "Pacifico", "Playfair Display", "Space Mono", "Georgia", "Impact", "Courier New", "Arial"];
  var PESO = {"Anton": 400, "Bebas Neue": 400, "Archivo Black": 400, "Russo One": 400, "Bungee": 400, "Titan One": 400, "Luckiest Guy": 400, "Bangers": 400, "Righteous": 400, "Permanent Marker": 400, "Lobster": 400, "Pacifico": 400, "Caveat": 700, "Oswald": 700, "Space Mono": 700, "Fredoka": 700, "Georgia": 700, "Impact": 400, "Courier New": 700, "Arial": 800, "Playfair Display": 800, "Roboto Condensed": 800};
  var FONTES_SIS = {"Georgia": 1, "Impact": 1, "Courier New": 1, "Arial": 1}, FONTE_ST = {}, FONTES_LINK = false;
  function pesoDe(f) { return PESO[f] || 800; }
  function fonteCss(f, px, ital) { return (ital ? "italic " : "") + pesoDe(f) + " " + px + "px \"" + (f || "Inter") + "\", Inter, system-ui, sans-serif"; }
  function pedirFontes() { if (FONTES_LINK) return; FONTES_LINK = true; try { var l = document.createElement("link"); l.rel = "stylesheet";
      l.href = "https://fonts.googleapis.com/css2?family=Montserrat:wght@800;900&family=Poppins:wght@800&family=Inter:wght@800&family=Anton&family=Bebas+Neue&family=Oswald:wght@700&family=Archivo+Black&family=Rubik:wght@800&family=Nunito:wght@800&family=Roboto+Condensed:wght@800&family=Russo+One&family=Bungee&family=Titan+One&family=Luckiest+Guy&family=Bangers&family=Fredoka:wght@700&family=Righteous&family=Permanent+Marker&family=Caveat:wght@700&family=Lobster&family=Pacifico&family=Playfair+Display:ital,wght@0,800;1,800&family=Space+Mono:wght@700&display=swap";
      document.head.appendChild(l); } catch (e) {} }
  /* a fonte já está pronta para o canvas? se não, pede e redesenha quando chegar (o canvas não espera a fonte sozinho) */
  function garantirFonte(f, ital) { if (!f || FONTES_SIS[f] || FONTE_ST[f] === 2 || FONTE_ST[f] === 3) return; if (FONTES.indexOf(f) < 0) return; pedirFontes();
    if (FONTE_ST[f] === 1 || !document.fonts || !document.fonts.load) return; FONTE_ST[f] = 1;
    document.fonts.load(fonteCss(f, 40, ital)).then(function (l) { FONTE_ST[f] = l && l.length ? 2 : 3; if (FONTE_ST[f] === 2 && !TOCANDO && !GRAV) desenhar(); }, function () { FONTE_ST[f] = 3; }); }
  /* ESTILOS DE LEGENDA — estilo novo = UMA linha aqui. modo: frase (parada) · karaoke (pinta o que já foi dito) · atual (só a palavra da vez) ·
     caixa (caixa colorida atrás da palavra da vez) · pop (as palavras aparecem conforme são ditas) · palavra (uma palavra por vez, grande) ·
     sublinha (barra embaixo da palavra da vez). linha = fundo atrás de cada linha; brilho = luz de neon; porLeg = palavras por legenda. */
  var LEG_EST = [
    ["classica", "Clássica", {fonte: "Montserrat", tam: 4.6, cor: "#ffffff", cor2: "#ffffff", modo: "frase", contorno: "#000000", porLeg: 5}],
    ["karaoke", "Karaokê", {fonte: "Montserrat", tam: 5, cor: "#ffffff", cor2: "#FFC83D", modo: "karaoke", contorno: "#000000", porLeg: 4, maius: true}],
    ["destaque", "Destaque", {fonte: "Anton", tam: 6.2, cor: "#ffffff", cor2: "#FFE600", modo: "atual", contorno: "#000000", porLeg: 3, maius: true, cresce: true}],
    ["caixa", "Caixa na palavra", {fonte: "Poppins", tam: 5, cor: "#ffffff", cor2: "#7C5CFF", modo: "caixa", contorno: "#000000", porLeg: 4, maius: true}],
    ["marca", "Marca-texto", {fonte: "Rubik", tam: 5, cor: "#ffffff", cor2: "#FFE14D", corCx: "#111111", modo: "caixa", contorno: "#000000", porLeg: 4}],
    ["palavra", "Uma palavra", {fonte: "Bebas Neue", tam: 9.5, cor: "#ffffff", cor2: "#ffffff", modo: "palavra", contorno: "#000000", porLeg: 1, maius: true}],
    ["pop", "Pop", {fonte: "Luckiest Guy", tam: 5.6, cor: "#ffffff", cor2: "#FF4FD8", modo: "pop", contorno: "#1b0f3a", porLeg: 4, maius: true}],
    ["quadrinho", "Quadrinho", {fonte: "Bangers", tam: 6, cor: "#FFE600", cor2: "#ffffff", modo: "pop", contorno: "#000000", porLeg: 3, maius: true}],
    ["neon", "Neon", {fonte: "Righteous", tam: 5, cor: "#C8FFE0", cor2: "#39FF14", modo: "atual", brilho: true, porLeg: 4}],
    ["sublinha", "Sublinhado", {fonte: "Poppins", tam: 4.8, cor: "#ffffff", cor2: "#FFB547", modo: "sublinha", contorno: "#000000", porLeg: 4}],
    ["fita", "Fita branca", {fonte: "Montserrat", tam: 4.4, cor: "#111111", cor2: "#7C5CFF", modo: "atual", linha: "#ffffff", porLeg: 5}],
    ["tv", "Jornal / TV", {fonte: "Roboto Condensed", tam: 4.2, cor: "#ffffff", cor2: "#ffffff", modo: "frase", linha: "rgba(0,0,0,.72)", porLeg: 7}],
    ["minimal", "Minimalista", {fonte: "Inter", tam: 3.8, cor: "#ffffff", cor2: "#ffffff", modo: "frase", porLeg: 6}],
    ["elegante", "Elegante", {fonte: "Playfair Display", tam: 4.6, cor: "#ffffff", cor2: "#F3D9A4", modo: "karaoke", ital: true, porLeg: 5}],
    ["mao", "Escrito à mão", {fonte: "Permanent Marker", tam: 5.2, cor: "#ffffff", cor2: "#FFB547", modo: "karaoke", contorno: "#000000", porLeg: 4}],
    ["maquina", "Máquina", {fonte: "Space Mono", tam: 4.2, cor: "#ffffff", cor2: "#39FF14", modo: "pop", linha: "rgba(0,0,0,.6)", porLeg: 5}]];
  function legEst(id) { return (LEG_EST.filter(function (e) { return e[0] === id; })[0] || LEG_EST[1]); }
  var RFRENTE = 24;
  var NIT = {on: false, T: -1, els: {}, tm: 0, dentro: false, n: 0}, NITCFG = true; try { NITCFG = localStorage.getItem("ui_ve_nitido") !== "nao"; } catch (e) {}
  var P = {fmt: "9:16", clips: []}, MID = {}, SEL = null, T = 0, TOCANDO = false, PPS = 60, ABA = "tudo", EL = {}, GRAV = null;
  var cv = $("veCv"), cx = cv.getContext("2d");

  /* ---------- banco do aparelho ---------- */
  var DB = null;
  function db() { return new Promise(function (ok, erro) { if (DB) return ok(DB); var r = indexedDB.open("bw_video", 2); r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains("midias")) d.createObjectStore("midias", {keyPath: "id"}); if (!d.objectStoreNames.contains("estado")) d.createObjectStore("estado", {keyPath: "id"}); if (!d.objectStoreNames.contains("proxies")) d.createObjectStore("proxies", {keyPath: "id"}); if (!d.objectStoreNames.contains("cfg")) d.createObjectStore("cfg", {keyPath: "id"}); };   /* v2 (22/11): proxies + pastas escolhidas */ r.onsuccess = function () { DB = r.result; ok(DB); }; r.onerror = function () { erro(r.error); }; }); }
  function tx(loja, modo, fn) { return db().then(function (d) { return new Promise(function (ok, erro) { var t = d.transaction(loja, modo), q = fn(t.objectStore(loja)); t.oncomplete = function () { ok(q && q.result); }; t.onerror = function () { erro(t.error); }; }); }).catch(function () { return null; }); }
  var tSalvar = 0;
  var HIST = [], FUT = [], tHist = 0;
  if (window.BWGirar) BWGirar.ao("veTake", { ler: function () { var c = sel(); return c ? { r: c.giro || 0, h: !!c.fh, v: !!c.fv } : null; },
    mudar: function (v, passo) { var c = sel(); if (!c) return; c.giro = BWGirar.norm(v.r) || 0; c.fh = !!v.h; c.fv = !!v.v; if (!c.giro) delete c.giro; if (!c.fh) delete c.fh; if (!c.fv) delete c.fv; desenhar(); guardar(); if (passo) gravarHist(); else marcarHist(); },
    fim: function () { gravarHist(); } });
  function marcarHist() { clearTimeout(tHist); tHist = setTimeout(gravarHist, 300); }
  function gravarHist() { clearTimeout(tHist); var s = JSON.stringify(P); if (HIST[HIST.length - 1] !== s) { HIST.push(s); if (HIST.length > 60) HIST.shift(); FUT = []; } }
  function desfazer() { gravarHist(); if (HIST.length < 2) { aviso("Nada para desfazer."); return; } FUT.push(HIST.pop()); P = JSON.parse(HIST[HIST.length - 1]); SEL = sel() ? SEL : null; tudo(true); aviso("↶ Desfeito."); }
  function refazer() { if (!FUT.length) { aviso("Nada para refazer."); return; } var s = FUT.pop(); HIST.push(s); P = JSON.parse(s); tudo(true); aviso("↷ Refeito."); }
  /* 18/12 (🩺 Android: o app fechou no render e o projeto não voltou): GUARDAR À PROVA DE QUEDA.
     (1) nada é gravado antes de o projeto guardado terminar de abrir (antes, um guardar() no começo gravava o projeto VAZIO por cima do "atual");
     (2) a gravação é "strict" (o aparelho confirma no disco) e vai junto, numa transação só: "atual" + "proj:<pid>";
     (3) salva NA HORA antes do render e quando o app sai da frente (outra tela, botão início, tela apagada) — sem esperar os 0,4 s;
     (4) erro ao gravar (ex.: armazenamento cheio) não fica mais calado: aviso + 🩺; (5) cópias de segurança automáticas (bkTalvez). */
  var PRONTO = false, SALVO = {t: 0, n: 0, erro: "", avisou: 0}, SALVAR_DEPOIS = false;
  function gravarRegs(regs, motivo) { return db().then(function (d) { return new Promise(function (ok, erro) { var t; try { t = d.transaction("estado", "readwrite", {durability: "strict"}); } catch (e) { t = d.transaction("estado", "readwrite"); }
      var st = t.objectStore("estado"); regs.forEach(function (r) { st.put(r); }); t.oncomplete = function () { SALVO.t = Date.now(); SALVO.n++; SALVO.erro = ""; ok(true); }; t.onerror = t.onabort = function () { erro(t.error || new Error("gravação abortada")); }; }); })
      .catch(function (e) { var m = (e && (e.name || e.message)) || String(e); SALVO.erro = m; try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("salvar", "NÃO consegui guardar o projeto (" + (motivo || "") + "): " + m, 3); } catch (x) {}
        if (Date.now() - SALVO.avisou > 60000) { SALVO.avisou = Date.now(); aviso(/quota/i.test(m) ? "Armazenamento cheio: o projeto não foi guardado. Libere espaço." : "O projeto não foi guardado agora (" + m.slice(0, 30) + ")", true); } return false; }); }
  function guardarAgora(motivo) { clearTimeout(tSalvar); if (!PRONTO) { SALVAR_DEPOIS = true; return Promise.resolve(false); } try { miAtualizar(); } catch (e) {} var regs = [{id: "atual", p: JSON.parse(JSON.stringify(P))}], pr = null; try { pr = projReg(); } catch (e) {} if (pr) regs.push(pr);
    try { var bk = bkReg(false, motivo); if (bk) regs.push(bk); } catch (e) {}
    seguroGravar(regs[0].p);
    return gravarRegs(regs, motivo).then(function (ok) { if (ok && regs.length > 2) bkLimpar(P.pid); return ok; }); }
  /* 18/12 (dono: depois da queda a lista de PROJETOS voltou VAZIA — o Android apagou/perdeu o banco do editor inteiro): 2ª CÓPIA do projeto
     aberto FORA do IndexedDB (localStorage, que é outro armazenamento e grava na hora). Só o projeto (sem mídia), até ~2,5 MB. */
  function seguroGravar(p) { if (!p || !p.clips || !p.clips.length || !p.pid) return; try { var mi = {}; p.clips.forEach(function (c) { var m = c.mid && MID[c.mid]; if (m && !mi[c.mid]) mi[c.mid] = [m.nome, m.blob ? m.blob.size : 0, m.tipo]; }); var s = JSON.stringify({t: Date.now(), pid: p.pid, nome: p.nome || "Projeto", p: p, mi: mi}); if (s.length < 2.5e6) localStorage.setItem("ui_ve_seguro", s); } catch (e) { try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("salvar", "2ª cópia (localStorage) não coube: " + (e && e.name || e), 1); } catch (x) {} } }
  function guardar() { try { mixAgendar(); } catch (e) {} clearTimeout(tSalvar); tSalvar = setTimeout(function () { guardarAgora("edição"); if (typeof copiaProjeto === "function") copiaProjeto(); }, 400); }
  /* cópias de segurança: "bk:<pid>:<hora>" na mesma loja; uma a cada 2 min de edição (só se mudou), uma antes de cada render, uma antes de abrir um
     projeto que perderia takes; ficam as 8 mais novas de cada projeto. Abrem pela janela PROJETOS (🛟) como um projeto NOVO — nunca por cima. */
  var BK = {t: 0, ult: ""};
  function bkReg(forcar, motivo) { if (!P || !P.pid || !P.clips || !P.clips.length) return null; var agora = Date.now(); if (!forcar && agora - BK.t < 120000) return null;
    var s = JSON.stringify(P); if (s === BK.ult) return null; BK.t = agora; BK.ult = s; return {id: "bk:" + P.pid + ":" + agora, bk: 1, pid: P.pid, nome: P.nome || "Projeto", mod: agora, dur: projFim(P), n: P.clips.length, motivo: motivo || "", p: JSON.parse(s)}; }
  function bkDe(p, motivo) { if (!p || !p.pid || !p.clips || !p.clips.length) return Promise.resolve(false); var agora = Date.now(); return gravarRegs([{id: "bk:" + p.pid + ":" + agora, bk: 1, pid: p.pid, nome: p.nome || "Projeto", mod: agora, dur: projFim(p), n: p.clips.length, motivo: motivo || "", p: JSON.parse(JSON.stringify(p))}], motivo).then(function (ok) { bkLimpar(p.pid); return ok; }); }
  function bkLimpar(pid) { if (!pid) return; tx("estado", "readonly", function (s) { return s.getAllKeys(); }).then(function (ks) { var meus = (ks || []).filter(function (k) { return String(k).indexOf("bk:" + pid + ":") === 0; }).sort(function (a, b) { return +String(b).split(":")[2] - +String(a).split(":")[2]; });
      if (meus.length > 8) tx("estado", "readwrite", function (s) { meus.slice(8).forEach(function (k) { s.delete(k); }); return null; }); }); }
  async function bkLista(pid) { var l = []; try { l = (await tx("estado", "readonly", function (s) { return s.getAll(); })) || []; } catch (e) {} return l.filter(function (x) { return x && x.bk && x.p && (!pid || x.pid === pid); }).sort(function (a, b) { return (b.mod || 0) - (a.mod || 0); }); }
  /* render em andamento: marca no localStorage (gravação na hora, sobrevive à queda). Se o app reabrir com a marca, foi queda NO render → 🩺 + aviso. */
  function renderMarca(etapa) { try { if (etapa === null) localStorage.removeItem("ui_ve_render_vivo"); else localStorage.setItem("ui_ve_render_vivo", JSON.stringify({t: Date.now(), pid: P.pid || "", nome: P.nome || "", etapa: etapa, n: P.clips.length, players: Object.keys(EL).length})); } catch (e) {} }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") guardarAgora("app saiu da frente"); });
  window.addEventListener("pagehide", function () { guardarAgora("página fechando"); });
  document.addEventListener("freeze", function () { guardarAgora("app congelado"); });
  var AVISO_T = 0;
  function aviso(t, erro) { if (window.BWAviso) BWAviso(t, erro ? "erro" : "", /^⏳/.test(t || "") ? 0 : undefined); }   /* 23/11: aviso único do ecossistema (layout.js BWAviso) */
  function fmtT(t) { t = Math.max(0, t); var m = Math.floor(t / 60), s = t - m * 60; return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1).replace(".", ","); }
  function total() { return P.clips.reduce(function (m, c) { return Math.max(m, c.ini + c.dur); }, 0); }

  /* ---------- mídia ---------- */
  function tipoDe(f) { var t = f.type || ""; if (/^video\//.test(t)) return "video"; if (/^audio\//.test(t)) return "audio"; if (/^image\//.test(t)) return "imagem"; var n = (f.name || "").toLowerCase(); return /\.(mp4|mov|webm|m4v|mts|m2ts)$/.test(n) ? "video" : /\.(mp3|wav|m4a|ogg|aac)$/.test(n) ? "audio" : /\.(png|jpe?g|webp|gif|heic|heif)$/.test(n) ? "imagem" : ""; }
  /* 22/11 (dono: "26 takes não abriram"): cada arquivo abria um <video> escondido para a duração e outro para a capa e NUNCA soltava —
     o navegador aguenta ~20–30 players ao mesmo tempo e, dali em diante, todo arquivo "não abria" (parecia HEVC sem ser). Agora: UM elemento
     por vez, solto no fim (soltarMidia), prazos maiores para 4K, nova tentativa antes de desistir e o motivo de verdade (HEVC só se o
     arquivo disser hvc1/hev1). */
  function soltarMidia(e) { try { e.onloadedmetadata = e.onloadeddata = e.onseeked = e.onerror = e.ontimeupdate = null; e.pause(); e.removeAttribute("src"); e.load(); } catch (x) {} }
  /* 02/12 (relatório do iPhone: tela parada 0,8–0,9 s em cima das fotos .heic): foto de 12 MP desenhada inteira a cada quadro trava o celular. No celular
     a prévia usa uma cópia reduzida (≤ 1440 px), feita uma vez; exportar e salvar quadro usam a foto inteira. */
  function imgLeve(m) { if (!CEL || !m.img) return; var im = m.img, w = im.naturalWidth, h = im.naturalHeight, mx = 1440; if (Math.max(w, h) <= mx) return;
    var faz = function () { try { var sc = mx / Math.max(w, h), c = document.createElement("canvas"); c.width = Math.round(w * sc); c.height = Math.round(h * sc); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); m.imgL = c; if (!TOCANDO) desenhar(); } catch (e) {} };
    if (im.decode) im.decode().then(faz, faz); else setTimeout(faz, 0); }
  function abrirVideo(m, querCapa, prazo) { return new Promise(function (ok) {
    if (m.tipo === "imagem") { var im = new Image(); im.onload = function () { m.img = im; imgLeve(m); ok({ ok: true, dur: 4 }); }; im.onerror = function () { ok({ ok: false, dur: 4 }); }; im.src = m.url; return; }
    var e = document.createElement(m.tipo === "video" ? "video" : "audio"), feito = false, dur = 0;
    e.muted = true; e.defaultMuted = true; e.playsInline = true; e.setAttribute("playsinline", ""); e.setAttribute("webkit-playsinline", ""); e.setAttribute("muted", ""); e.preload = querCapa ? "auto" : "metadata";
    /* 23/11 (dono, iPhone: IMG_1585.MOV da própria câmera dava "não abre neste navegador"): o iPhone só carrega o 1º QUADRO de um <video> depois de play() —
       loadeddata/seeked nunca chegavam, o prazo estourava e o arquivo era dado como ruim. Agora: metadados lidos → dá play() mudo para puxar o quadro; e, se o
       quadro não vier no prazo mas o vídeo tem duração e tamanho, o arquivo ABRE (só fica sem miniatura). */
    var puxou = false; function puxar() { if (puxou || feito || !querCapa || m.tipo !== "video") return; puxou = true; try { var pr = e.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (x) {}
      var ver = function () { if (feito) return; if (e.readyState >= 2 && e.videoWidth) { try { e.pause(); } catch (x) {} fim(true); } else setTimeout(ver, 120); }; setTimeout(ver, 200); }
    function fim(okk) { if (feito) return; feito = true; clearTimeout(tm); var r = { ok: okk, dur: isFinite(dur) && dur > 0 ? dur : 0, w: e.videoWidth || 0, h: e.videoHeight || 0 };
      if (okk && querCapa && m.tipo === "video" && e.videoWidth) { try { var c = document.createElement("canvas"); c.width = 160; c.height = Math.max(1, Math.round(160 * e.videoHeight / e.videoWidth)); c.getContext("2d").drawImage(e, 0, 0, c.width, c.height); r.capa = c.toDataURL("image/jpeg", 0.7); } catch (x) {} }
      soltarMidia(e); ok(r); }
    var tm = setTimeout(function () { fim(dur > 0 && (!querCapa || m.tipo !== "video" || e.videoWidth > 0)); }, prazo || 15000);
    e.onerror = function () { fim(false); };
    e.onloadedmetadata = function () { dur = e.duration; if (dur === Infinity) { e.currentTime = 1e7; e.ontimeupdate = function () { e.ontimeupdate = null; dur = e.duration; if (!querCapa || m.tipo !== "video") fim(true); else setTimeout(puxar, 700); }; return; } if (!querCapa || m.tipo !== "video") fim(true); else setTimeout(puxar, 700); };
    e.onloadeddata = function () { if (!querCapa) return; try { e.currentTime = Math.min(0.3, (e.duration || 1) / 2); } catch (x) { fim(true); } };
    e.onseeked = function () { fim(true); };
    e.src = m.url; }); }
  /* lê o começo e o fim do arquivo e procura o codec escrito nele (o "moov" pode estar no fim) */
  async function codecDe(blob) { try { var ler = async function (a, b) { return new TextDecoder("latin1").decode(new Uint8Array(await blob.slice(a, b).arrayBuffer())); };
    var t = (await ler(0, Math.min(blob.size, 4e6))) + (blob.size > 4e6 ? await ler(Math.max(0, blob.size - 4e6), blob.size) : "");
    return /hvc1|hev1/.test(t) ? "hevc" : /av01/.test(t) ? "av1" : /avc1/.test(t) ? "h264" : /apcn|apch|apcs|ap4h/.test(t) ? "prores" : ""; } catch (e) { return ""; } }
  function duracaoDe(url, tipo) { return abrirVideo({ url: url, tipo: tipo }, false, 12000).then(function (r) { duracaoDe.ok = r.ok; return r.ok && r.dur ? r.dur : 5; }); }
  async function capa(m) { var r = await abrirVideo(m, true, 15000); if (r.capa) m.capa = r.capa; if (!r.ok && m.tipo === "imagem") m.ruim = true; return r; }
  /* 28/11/2026 (dono, app Android: "IMG_3685.HEIC … não abre neste navegador"): HEIC do iPhone só abre no Safari. Fora dele, BWHeic (assets/bw-heic.js)
     converte para JPEG no aparelho e o arquivo fica guardado já convertido (reabrir não converte de novo). */
  async function heicJpeg(b, nome) { if (!window.BWHeic || !b) return null;
    try { return await BWHeic.converterSePreciso(b, nome, function () { aviso("⏳ Convertendo a foto HEIC " + String(nome || "").slice(0, 30) + "…"); }); }
    catch (e) { console.warn("heic", e); aviso(/sem_rede/.test(String(e && e.message)) ? "Sem internet para converter a foto HEIC agora" : "Não consegui converter a foto HEIC", true); return null; } }
  function trocarBlob(m, b) { try { URL.revokeObjectURL(m.url); } catch (e) { } m.blob = b; m.url = URL.createObjectURL(b); m.nome = String(BWHeic.nomeJpg(m.nome)).slice(0, 60); m.heic = true; }
  async function guardarConvertida(m) { try { await midiaPut({id: m.id, nome: m.nome, tipo: m.tipo, blob: m.blob, dur: m.dur, capa: m.capa || ""}); } catch (e) { } }
  /* 28/11/2026 (dono: "faça para takes de vídeo realizados de iPhone, todos os formatos"): take que não abre aqui (HEVC, HDR/Dolby Vision, espacial,
     câmera lenta, ProRes) vira MP4 H.264 + AAC pelo BWVideoIphone (assets/bw-video-iphone.js): no próprio aparelho quando ele decodifica,
     senão no app BW do PC (FFmpeg). O arquivo convertido fica guardado no lugar (reabrir não converte de novo). */
  var CONV_T = 0;
  async function videoIphone(m, b) { if (!window.BWVideoIphone || !b) return null;
    try { var i = await BWVideoIphone.info(b); if (!i.ok || i.codec === "h264") { if (i.ok) m.codec = i.codec; return null; } m.codec = i.codec;
      var nm = String(m.nome).slice(0, 22), d = BWVideoIphone.descricao(i), ult = -1;
      aviso("⏳ Convertendo " + nm + " (" + i.nomeCodec + ")…");
      var r = await BWVideoIphone.converter(b, { nome: m.nome, info: i, aoProgredir: function (p) { var pc = Math.floor(p.pct || 0); if (pc === ult || Date.now() - CONV_T < 700) return; ult = pc; CONV_T = Date.now(); aviso("⏳ Convertendo " + nm + " · " + pc + "%"); } });
      try { URL.revokeObjectURL(m.url); } catch (e) { } m.blob = r.blob; m.url = URL.createObjectURL(r.blob); m.nome = String(r.nome).slice(0, 60); m.convertido = { de: d, via: r.via }; delete m.motivoConv;
      aviso("✓ " + nm + " convertido " + (r.via === "pc" ? "no PC" : "no aparelho")); return r.blob;
    } catch (e) { console.warn("vídeo do iPhone", e); m.motivoConv = e.message || String(e); if (!/cancelado/.test(m.motivoConv)) aviso("⚠ " + nm0(m) + ": " + (e.semFfmpeg ? "falta o FFmpeg no PC" : e.semCaminho ? "abra no app BW do PC para converter" : "não consegui converter"), true); return null; } }
  function nm0(m) { return String(m.nome || "take").slice(0, 26); }
  /* 28/11 (dono: "na importação fica carregando os arquivos e depois vão para a galeria, muita demora"): o arquivo entra na biblioteca assim que os
     METADADOS chegam (duração e tamanho); a miniatura é feita depois, um arquivo por vez, numa fila que para enquanto o vídeo toca — como os editores
     de verdade. A duração/miniatura ficam guardadas à parte ("meta:<id>" no cfg) para reabrir sem abrir os vídeos de novo. */
  var CAPAS = [], CAPAS_ON = false, LIB_TM = 0;
  function libDepois() { clearTimeout(LIB_TM); LIB_TM = setTimeout(function () { try { desenharLib(); } catch (e) {} }, 150); }
  async function guardarMeta(m) { try { await tx("cfg", "readwrite", function (st) { return st.put({id: "meta:" + m.id, dur: m.dur, capa: m.capa || "", w: m.w || 0, h: m.h || 0}); }); } catch (e) {} }
  function filaCapa(m) { CAPAS.push(m); if (!CAPAS_ON) rodarCapas(); }
  async function rodarCapas() { CAPAS_ON = true;
    try { while (CAPAS.length) { while (TOCANDO || GRAV || window.__veRaspa) await new Promise(function (ok) { setTimeout(ok, 400); });
      var m = CAPAS.shift(); if (!MID[m.id] || m.capa) { delete m.semCapa; continue; }
      var r = await abrirVideo(m, true, 15000); if (r.capa) m.capa = r.capa; if (r.w && !m.w) { m.w = r.w; m.h = r.h; } delete m.semCapa; libDepois(); guardarMeta(m); } }
    finally { CAPAS_ON = false; } }
  window.__veCapas = function () { return CAPAS.length + (CAPAS_ON ? 1 : 0); };
  var RELIGAR = null;   /* 18/12: "nome|bytes" → id antigo da mídia (projeto recuperado da 2ª cópia depois de o banco ser apagado) */
  /* 22/12 (🩺 Android: o app caiu no render em 4K e, de novo, o banco do editor (IndexedDB) voltou VAZIO — mídias 0; o Android recusou o armazenamento
     protegido): COFRE — no celular Android os vídeos/fotos importados e as cópias leves vão para o armazenamento de ARQUIVOS do site (OPFS,
     navigator.storage.getDirectory), que fica fora do banco e não some quando ele é apagado. No banco fica só a ficha (sem o arquivo). Ao abrir,
     ficha sem arquivo lê do cofre; banco vazio → as fichas são refeitas a partir do cofre (cada arquivo tem um .json com nome, tipo e duração). */
  var COFRE = null, COFRE_VOLTOU = 0;
  async function cofreAbrir() { if (COFRE !== null) return COFRE; COFRE = false;
    try { if (((CEL && !IOS) || window.__veCofreTeste) && navigator.storage && navigator.storage.getDirectory && window.FileSystemFileHandle && typeof FileSystemFileHandle.prototype.createWritable === "function") { var r = await navigator.storage.getDirectory(); COFRE = await r.getDirectoryHandle("bw_video_cofre", {create: true}); } } catch (e) { COFRE = false; }
    return COFRE; }
  async function cofreGravar(nome, blob) { var d = await cofreAbrir(); if (!d || !blob) return null;
    try { var fh = await d.getFileHandle(nome, {create: true}), w = await fh.createWritable(); await w.write(blob); await w.close(); var g = await fh.getFile(); if (g.size === blob.size) return g; } catch (e) { try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("salvar", "cofre: não gravou " + nome + " (" + (e && (e.name || e.message)) + ")", 1); } catch (x) {} }
    try { await d.removeEntry(nome); } catch (e) {} return null; }
  async function cofreLer(nome) { var d = await cofreAbrir(); if (!d || !nome) return null; try { return await (await d.getFileHandle(nome)).getFile(); } catch (e) { return null; } }
  async function cofreApagar(nome) { var d = await cofreAbrir(); if (!d || !nome) return; try { await d.removeEntry(nome); } catch (e) {} try { await d.removeEntry(nome + ".json"); } catch (e) {} }
  async function cofreFichas() { var d = await cofreAbrir(), l = []; if (!d || !d.values) return l; try { for await (var h of d.values()) { if (h.kind === "file" && /^m_.+\.json$/.test(h.name)) { try { l.push(JSON.parse(await (await h.getFile()).text())); } catch (e) {} } } } catch (e) {} return l; }
  /* grava a mídia: no cofre (se der) + ficha no banco; senão, como antes (arquivo dentro do banco) */
  async function midiaPut(reg) { if (reg && reg.blob && reg.blob.size > 0 && await cofreAbrir()) { var nome = "m_" + reg.id, f = await cofreGravar(nome, reg.blob);
      if (f) { var ficha = {}; Object.keys(reg).forEach(function (k) { if (k !== "blob") ficha[k] = reg[k]; }); ficha.cofre = nome; ficha.bytes = reg.blob.size;
        await cofreGravar(nome + ".json", new Blob([JSON.stringify({id: reg.id, nome: reg.nome, tipo: reg.tipo, dur: reg.dur || 0, capa: String(reg.capa || "").length < 60000 ? reg.capa || "" : "", bytes: reg.blob.size, cr: reg.cr, crCriado: reg.crCriado, cofre: nome, t: Date.now()})], {type: "application/json"}));
        return tx("midias", "readwrite", function (s) { return s.put(ficha); }); } }
    return tx("midias", "readwrite", function (s) { return s.put(reg); }); }
  /* 22/12: TAKE SEM ARQUIVO NÃO SOME MAIS. Antes, ao abrir, o take cuja mídia não estava na biblioteca era TIRADO do projeto (e o projeto salvo sem ele) —
     foi assim que só a música sobrou. Agora fica um marcador "sem arquivo" (como o "Mídia offline" dos editores de PC) e o 🔗 RELIGAR da biblioteca
     põe o vídeo de volta: pelo nome (vários de uma vez) ou um por um. P.mi guarda nome, tamanho, tipo e duração de cada mídia usada. */
  function miAtualizar() { if (!P || !P.clips) return; var mi = {}, velho = P.mi || {}; P.clips.forEach(function (c) { if (!c.mid || mi[c.mid]) return; var m = MID[c.mid]; if (m && !m.off) mi[c.mid] = [m.nome, m.blob ? m.blob.size : (m.bytes || 0), m.tipo, Math.round((m.dur || 0) * 100) / 100]; else if (velho[c.mid]) mi[c.mid] = velho[c.mid]; }); P.mi = mi; }
  function offlineMarcar(p) { var n = 0, usa = {}; (p.clips || []).forEach(function (c) { if (c.mid) usa[c.mid] = 1; });
    Object.keys(MID).forEach(function (k) { if (MID[k].off && !usa[k]) delete MID[k]; });
    (p.clips || []).forEach(function (c) { if (!c.mid || c.tipo === "texto" || c.tipo === "elemento" || MID[c.mid]) return; var q = (p.mi || {})[c.mid] || [], prec = (c.corte || 0) + (c.dur || 0) * (c.vel || 1);
      MID[c.mid] = {id: c.mid, nome: q[0] || (c.tipo === "audio" ? "Áudio" : c.tipo === "imagem" ? "Foto" : "Vídeo") + " sem arquivo", tipo: c.tipo, blob: new Blob([]), url: "", dur: Math.max(q[3] || 0, prec, 1), bytes: q[1] || 0, capa: "", falta: true, ruim: true, off: 1}; n++; });
    return Object.keys(MID).filter(function (k) { return MID[k].off; }).length; }
  var ALVO_ID = null;   /* 22/12: o próximo arquivo importado entra com ESTE id (religar um take sem arquivo) */
  async function porMidia(blob, nome, tipo, id, durFixa, capaFixa, rapido) {
    var novaMidia = !id;   /* 22/12: id trocado abaixo (religar) continua sendo mídia NOVA, que precisa ser gravada (antes o religar não gravava) */
    if (!id && ALVO_ID) { id = ALVO_ID; ALVO_ID = null; if (MID[id] && MID[id].off) delete MID[id]; }
    if (!id && blob) { var nm1 = String(nome || "arquivo").slice(0, 60), alvo = Object.keys(MID).filter(function (k) { var q = MID[k]; return q.off && q.tipo === tipo && q.nome === nm1 && (!q.bytes || q.bytes === blob.size); })[0]; if (alvo) { id = alvo; delete MID[alvo]; } }   /* mesmo nome (e tamanho) de um take sem arquivo: volta para ele */
    if (!id && RELIGAR && blob) { var rk = String(nome || "arquivo").slice(0, 60) + "|" + blob.size; if (RELIGAR[rk] && !MID[RELIGAR[rk]]) { id = RELIGAR[rk]; delete RELIGAR[rk]; } }   /* 18/12: o mesmo arquivo importado de novo volta para os takes do projeto recuperado */
    var m = {id: id || uid("m"), nome: String(nome || "arquivo").slice(0, 60), tipo: tipo, blob: blob, url: URL.createObjectURL(blob)}; if (/^rsa?-/.test(m.id)) { m.rs = 1; if (/^rsa-/.test(m.id)) m.alfa = 1; }   /* 14/12: vídeo que nasceu de RENDERIZAR E SUBSTITUIR (rsa = com transparência: nunca vira proxy nem vai pelo motor) */
    if (capaFixa && durFixa && tipo === "video") { m.capa = capaFixa; m.dur = durFixa; MID[m.id] = m; return m; }   /* ao reabrir: capa guardada, nada de abrir 37 vídeos 4K de novo */
    var r = rapido && tipo === "video" ? await abrirVideo(m, false, 12000) : null;
    if (r && r.ok && r.w && r.dur) m.semCapa = true; else r = await abrirVideo(m, tipo === "video", 15000);
    if (r.w) { m.w = r.w; m.h = r.h; }
    if (!r.ok && tipo === "imagem") { var cv = await heicJpeg(blob, m.nome); if (cv) { blob = cv; trocarBlob(m, cv); r = await abrirVideo(m, false, 15000); if (r.w) { m.w = r.w; m.h = r.h; } if (id && r.ok) guardarConvertida(m); } }   /* 28/11: foto HEIC do iPhone no Android/PC vira JPEG aqui */
    if (!r.ok && tipo === "video") { var cvv = await videoIphone(m, blob); if (cvv) { blob = cvv; r = await abrirVideo(m, true, 25000); if (r.w) { m.w = r.w; m.h = r.h; } if (id && r.ok) guardarConvertida(m); } }   /* 28/11: HEVC/ProRes do iPhone fora do Safari */
    if (!r.ok && tipo !== "imagem" && !(tipo === "video" && /^(hevc|prores)$/.test(m.codec || ""))) { await new Promise(function (ok) { setTimeout(ok, 400); }); r = await abrirVideo(m, tipo === "video", 25000); }   /* 2ª tentativa, com mais prazo (4K pesado) */
    if (r.capa) m.capa = r.capa; m.dur = durFixa || r.dur || (tipo === "imagem" ? 4 : 5);
    if (!r.ok) { m.ruim = true; if (tipo === "video" && !m.codec) m.codec = await codecDe(blob); }
    MID[m.id] = m;
    if (novaMidia) try { await midiaPut({id: m.id, nome: m.nome, tipo: m.tipo, blob: blob, dur: m.dur, capa: m.ruim ? "" : (m.capa || "")}); } catch (e) { m.soAgora = true; }   /* sem espaço no aparelho: fica só nesta sessão */
    else if (rapido && tipo === "video" && !m.ruim) guardarMeta(m);
    if (m.semCapa) filaCapa(m);
    return m;
  }
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); var CEL = IOS || /Android/i.test(navigator.userAgent); try { if (IOS && document.getElementById("veDicaIos")) document.getElementById("veDicaIos").hidden = false; } catch (e) {}
  /* o iPhone invalida o arquivo escolhido depois (PENTE FINO 47): lá a cópia vai para a memória; no PC/Android o próprio arquivo serve —
     copiar 37 takes 4K inteiros para a memória é o que fazia a página travar */
  /* 22/11 23:11 (dono: "no iPhone um bug ao importar mídia"): copiar um vídeo GRANDE inteiro para a memória do iPhone falha (ou derruba a página) e o
     erro caía em "não é vídeo, imagem nem áudio". Agora: no iPhone copia até 300 MB; maior que isso, ou se a cópia falhar, usa o próprio arquivo. */
  async function copiaSegura(f) { if (!(IOS ? f.size < 300e6 : f.size < 80e6)) return f;
    try { return new Blob([await f.arrayBuffer()], { type: f.type || ({mov: "video/quicktime", mp4: "video/mp4", m4v: "video/mp4", heic: "image/heic"})[String(f.name).split(".").pop().toLowerCase()] || "" }); } catch (e) { return f; } }
  /* 28/11 (iPhone: importar demorava e às vezes falhava): em vez de ler o vídeo INTEIRO para a memória (até 300 MB) e depois gravar de novo,
     o arquivo vai direto para o armazenamento do aparelho (IndexedDB) assim que é escolhido — uma cópia só, de disco para disco — e o editor usa a
     cópia guardada (que o iPhone não invalida). Se não der (sem espaço), volta para o jeito antigo. */
  async function guardarPrimeiro(f, t) { if (!IOS) return null; var id = uid("m");
    try { await tx("midias", "readwrite", function (s) { return s.put({id: id, nome: String(f.name || "arquivo").slice(0, 60), tipo: t, blob: f, dur: 0, capa: ""}); });
      var r = await tx("midias", "readonly", function (s) { return s.get(id); }); if (r && r.blob && r.blob.size === f.size) return {id: id, blob: r.blob}; } catch (e) { }
    try { await tx("midias", "readwrite", function (s) { return s.delete(id); }); } catch (e) { } return null; }
  /* 01/12 (teste no app BW com os takes Sony 4K: 4 takes = 1,69 GB COPIADOS para dentro do navegador): IMPORTAR POR REFERÊNCIA, como os
     editores de mesa. No PC (Chrome/Edge/app BW) o vídeo fica ONDE ESTÁ no HD: o editor guarda só o ATALHO (FileSystemFileHandle) e lê o
     arquivo de lá. Foto e áudio pequenos continuam copiados (leves e não dependem do HD). iPhone/Android: como antes. ui_ve_ref = "0" desliga. */
  var REFP = []; var MOALVO = "", MOAREA = "", MAV = {}, MOAR = {}, MAVR = 0;   /* 14/12: motion esperando a mídia que vai atrás dele */
  function refOk() { try { return !CEL && typeof window.showOpenFilePicker === "function" && localStorage.getItem("ui_ve_ref") !== "0" && !(navigator.webdriver && !window.__veRefTeste); } catch (e) { return false; } }
  function refServe(f, t) { return t === "video" || f.size >= 80e6; }
  async function escolherRef() {
    try { var hs = await window.showOpenFilePicker({id: "bwvideo", multiple: true, types: [{description: "Vídeo, imagem e áudio", accept: {"video/*": [".mp4", ".mov", ".m4v", ".webm", ".mkv", ".mts", ".m2ts"], "image/*": [".jpg", ".jpeg", ".png", ".webp", ".heic", ".gif"], "audio/*": [".mp3", ".wav", ".m4a", ".aac", ".ogg"]}}]});
      var fs = [], hh = []; for (var i = 0; i < hs.length; i++) { try { fs.push(await hs[i].getFile()); hh.push(hs[i]); } catch (e) {} }
      if (fs.length) importar(fs, hh);
    } catch (e) { if (!e || e.name !== "AbortError") { console.warn("seletor por referência", e); try { $("veArq").click(); } catch (x) {} } } }
  function abrirImportar() { if (refOk()) escolherRef(); else $("veArq").click(); }
  async function guardarRef(m, h, f) { if (m.convertido || m.heic) return;   /* convertido: a cópia convertida já foi guardada */
    try { await tx("midias", "readwrite", function (s) { return s.put({id: m.id, nome: m.nome, tipo: m.tipo, ref: h, bytes: f.size, dur: m.dur, capa: m.ruim ? "" : (m.capa || "")}); }); m.ref = 1; } catch (e) { m.soAgora = true; } }
  async function abrirRef(reg) { var h = reg.ref; if (!h || typeof h.getFile !== "function") { REFP.push({id: reg.id, falta: 1}); return null; }
    try { var p = h.queryPermission ? await h.queryPermission({mode: "read"}) : "granted";
      if (p !== "granted" && h.requestPermission) { try { p = await h.requestPermission({mode: "read"}); } catch (e) {} }
      if (p !== "granted") { REFP.push({id: reg.id, ref: h}); return null; }
      return await h.getFile(); } catch (e) { REFP.push({id: reg.id, ref: h, falta: 1}); return null; } }
  function refBarra() { var b = $("veRefBarra"), lib = $("veLib"), RP = REFP.filter(function (r) { return noProj(r.id); });   /* 14/12: só a mídia DESTE projeto (projeto novo não herda o aviso) */
    if (!RP.length || !lib) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "veRefBarra"; b.className = "ve-bt pri"; b.style.cssText = "width:100%;margin:0 0 8px;white-space:normal;line-height:1.3;padding:8px 10px"; lib.parentNode.insertBefore(b, lib);
      b.onclick = async function () { b.disabled = true; for (var i = 0; i < REFP.length; i++) { var h = REFP[i].ref; if (h && h.requestPermission) { try { await h.requestPermission({mode: "read"}); } catch (e) {} } } location.reload(); }; }
    var nf = RP.filter(function (r) { return r.falta; }).length, np = RP.length - nf;
    b.textContent = np ? "🔓 LIBERAR " + np + " TAKE" + (np === 1 ? "" : "S") + " DO HD" + (nf ? " (+" + nf + " não achado" + (nf === 1 ? "" : "s") + ")" : "") : "⚠ " + nf + " ARQUIVO" + (nf === 1 ? "" : "S") + " NÃO ACHADO" + (nf === 1 ? "" : "S") + (CEL ? " — IMPORTE DE NOVO" : " NO HD — LIGUE O HD E TOQUE AQUI");
    b.title = "Os vídeos ficam no seu HD, sem cópia. Toque para o editor ler de novo."; }
  /* 22/12: 🔗 RELIGAR — takes que perderam o arquivo (banco do aparelho apagado, arquivo tirado da biblioteca…) */
  function offLista() { return Object.keys(MID).filter(function (k) { return MID[k].off && P.clips.some(function (c) { return c.mid === k; }); }).map(function (k) { return MID[k]; }); }
  function offBarra() { var b = $("veOffBarra"), lib = $("veLib"), L = offLista(); if (!L.length || !lib) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "veOffBarra"; b.className = "ve-bt pri"; b.style.cssText = "width:100%;margin:0 0 8px;white-space:normal;line-height:1.3;padding:8px 10px"; lib.parentNode.insertBefore(b, lib); b.onclick = function () { religarJanela(); }; }
    b.textContent = "🔗 RELIGAR " + L.length + " MÍDIA" + (L.length === 1 ? "" : "S") + " SEM ARQUIVO"; b.title = "Estes takes perderam o arquivo. Toque para escolher os vídeos de novo."; }
  async function religarUm(id, f) { var antes = {}; Object.keys(MID).forEach(function (k) { antes[k] = 1; }); ALVO_ID = id; try { await importar([f]); } finally { ALVO_ID = null; }
    if (MID[id] && !MID[id].off) return true;
    var novo = Object.keys(MID).filter(function (k) { return !antes[k] && !MID[k].off && !MID[k].ruim; })[0];   /* o aparelho guardou com outro id (iPhone): os takes passam para ele */
    if (!novo) return false; P.clips.forEach(function (c) { if (c.mid === id) c.mid = novo; }); if (MID[id] && MID[id].off) delete MID[id]; return true; }
  function religarJanela() { var j0 = $("veReligar"); if (j0) j0.remove(); var L = offLista(); if (!L.length) { desenharLib(); return; }
    var esc = function (x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (ch) { return "&#" + ch.charCodeAt(0) + ";"; }); }, ac = "video/*,image/*,audio/*,.mts,.m2ts,.heic";
    var h = '<div class="ve-jan-c ve-ent"><div class="ve-jan-t"><span>🔗 RELIGAR MÍDIAS</span><button class="ve-bt" type="button" data-rl="fechar" aria-label="Fechar">✕</button></div><div class="ve-jan-corpo">'
      + '<p class="ve-ent-v">Estes takes perderam o arquivo. Escolha de novo o vídeo de cada um (da galeria ou do computador): o take volta com os cortes e ajustes. Com o mesmo nome, vários voltam de uma vez.</p>'
      + '<label class="ve-bt pri" role="button" style="display:block;text-align:center;margin:0 0 8px">📂 ESCOLHER VÁRIOS (PELO NOME)<input type="file" multiple hidden data-rl="varios" accept="' + ac + '"></label><div class="ve-ent-l">';
    L.forEach(function (m) { var onde = P.clips.filter(function (c) { return c.mid === m.id; }).sort(function (a, b) { return a.ini - b.ini; }).map(function (c) { return fmtT(c.ini) + "–" + fmtT(c.ini + c.dur); });
      h += '<div class="ve-ent-p"><span class="ve-ent-sc">' + (m.tipo === "audio" ? "🎵" : m.tipo === "imagem" ? "🖼" : "🎬") + '</span><span class="ve-ent-n"><b>' + esc(m.nome) + '</b><small>na linha do tempo: ' + onde.slice(0, 3).join(", ") + (onde.length > 3 ? "…" : "") + (m.bytes ? " · " + avTam(m.bytes) : "") + '</small></span><label class="ve-bt" role="button">ESCOLHER<input type="file" hidden data-rl="um" data-id="' + esc(m.id) + '" accept="' + ac + '"></label></div>'; });
    var j = document.createElement("div"); j.className = "ve-jan"; j.id = "veReligar"; j.innerHTML = h + "</div></div></div>"; document.body.appendChild(j);
    j.onclick = function (e) { if (e.target === j || (e.target.closest && e.target.closest('[data-rl="fechar"]'))) j.remove(); };
    j.onchange = async function (e) { var inp = e.target, fs = [].slice.call(inp.files || []); if (!fs.length) return; var q = inp.getAttribute("data-rl"), n0 = offLista().length;
      aviso("⏳ Religando…", "", 0);
      if (q === "um") await religarUm(inp.getAttribute("data-id"), fs[0]); else await importar(fs);
      var vol = n0 - offLista().length; tudo(); try { desenharLib(); } catch (x) {} guardar();
      aviso(vol ? "🔗 " + vol + " mídia(s) religada(s)" + (offLista().length ? " · faltam " + offLista().length : "") : "Nenhum take reconheceu esse arquivo. Use ESCOLHER no take.", !vol);
      if (offLista().length) religarJanela(); else j.remove(); }; }
  window.__veReligar = {lista: function () { return offLista().map(function (m) { return {id: m.id, nome: m.nome, tipo: m.tipo}; }); }, janela: function () { religarJanela(); }, um: function (id, f) { return religarUm(id, f).then(function (r) { tudo(); guardar(); return r; }); }};
  window.__veRef = {ok: refOk, pend: function () { return REFP.slice(); }, importar: function (fs, hs) { return importar(fs, hs); }};
  /* 02/12 (dono: takes de filmadora AVCHD "se separam em vários pedaços e são unidos no Adobe de forma perfeita — faça igual"): .MTS/.m2ts não abre
     no navegador e a câmera parte o take a cada ~2 GB. BWAvchd acha os pedaços do MESMO take (relógio do vídeo contínuo) e junta num MP4 só, sem
     recodificar o vídeo. Take pequeno: junta na memória e entra sozinho. Take grande: botão na biblioteca → a pessoa escolhe onde salvar o MP4
     (fica no HD, por referência — regra 299). */
  var AVP = [];
  function avTam(b) { return b >= 1073741824 ? (b / 1073741824).toFixed(1).replace(".", ",") + " GB" : Math.max(1, Math.round(b / 1048576)) + " MB"; }
  function avDur(s) { s = Math.round(s || 0); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + " h " + (m < 10 ? "0" : "") + m + " min" : m ? m + " min " + (s % 60) + " s" : s + " s"; }
  function avNome(g) { return g.nome.replace(/\.[^.]+$/, "") + (g.arquivos.length > 1 ? "-" + g.arquivos.length + "partes" : "") + ".mp4"; }
  function avBarra() { var c = $("veAvchd"), lib = $("veLib"); if (!AVP.length) { if (c) c.remove(); return; }
    if (!c) { c = document.createElement("div"); c.id = "veAvchd"; c.style.cssText = "display:grid;gap:6px;margin:0 0 8px"; lib.parentNode.insertBefore(c, lib); }
    c.textContent = ""; AVP.forEach(function (g) { var b = document.createElement("button"); b.type = "button"; b.className = "ve-bt pri"; b.setAttribute("data-avchd", g.nome); b.style.cssText = "width:100%;white-space:normal;line-height:1.3;padding:8px 10px;text-align:left";
      b.textContent = "📼 " + g.nome + (g.arquivos.length > 1 ? " + " + (g.arquivos.length - 1) + " pedaço" + (g.arquivos.length > 2 ? "s" : "") : "") + " · " + avDur(g.dur) + " · " + avTam(g.bytes) + " — " + (g.arquivos.length > 1 ? "JUNTAR EM UM TAKE" : "CONVERTER PARA ABRIR");
      b.title = "Take de filmadora (AVCHD). O vídeo é copiado sem perder qualidade para um MP4 só. Escolha onde salvar: precisa de " + avTam(g.bytes) + " livres.";
      b.onclick = function () { avJuntar(g, b); }; c.appendChild(b); }); }
  async function avJuntar(g, bt) { if (g.rodando) return; var saida, h = null, mem = null;
    try { if (typeof window.showSaveFilePicker === "function" && !(navigator.webdriver && !window.__veRefTeste)) { h = await window.showSaveFilePicker({id: "bwavchd", suggestedName: avNome(g), types: [{description: "Vídeo MP4", accept: {"video/mp4": [".mp4"]}}]}); saida = await h.createWritable(); }
      else if (g.bytes <= 1500e6) saida = mem = BWAvchd.saidaMemoria();
      else { aviso("Take grande: use o Chrome, o Edge ou o app BW no computador.", true); return; } } catch (e) { if (!e || e.name !== "AbortError") aviso("Não consegui abrir o lugar para salvar.", true); return; }
    g.rodando = true; if (bt) bt.disabled = true; var ult = 0;
    try { var r = await BWAvchd.juntar(g.arquivos, saida, {progresso: function (f) { var t = Date.now(); if (t - ult > 400) { ult = t; aviso("⏳ Juntando " + g.nome + "… " + Math.floor(f * 100) + "%", "", 0); } }});
      var arq; if (h) { await saida.close(); arq = await h.getFile(); } else arq = new File([mem.blob()], avNome(g), {type: "video/mp4"});
      AVP = AVP.filter(function (x) { return x !== g; }); avBarra(); await importar([arq], h ? [h] : null);
      if (r.som) aviso(g.arquivos.length > 1 ? "✓ " + g.arquivos.length + " pedaços viraram um take de " + avDur(r.dur) + "." : "✓ Take convertido.");
      else aviso("Take sem som: " + (r.semSom || "não deu para ler") + ".", true);
    } catch (e) { console.warn("avchd", e); try { if (h && saida) await saida.abort(); } catch (x) {} g.rodando = false; if (bt) bt.disabled = false;
      aviso(e && e.name === "QuotaExceededError" ? "Faltou espaço no disco para salvar o take." : "Não consegui juntar este take (" + ((e && e.message) || "erro") + ").", true); } }
  /* 02/12 (dono: "faça igual" ao Adobe): LER NO LUGAR. Os pedaços ficam onde estão; o take inteiro vira UMA mídia (m.avchd = a fonte do BWAvchd).
     O <video> recebe o endereço "bwavchd:…" e o BWAvchd alimenta só o trecho perto da agulha. Guardado: os atalhos de TODOS os pedaços (refs).
     Sem motor fora da tela, sem proxy e sem medir o som inteiro (o arquivo não é MP4): tocar, arrastar, cortar e exportar funcionam direto. */
  function avNoLugar() { try { return !!(window.BWAvchd && BWAvchd.noLugar && BWAvchd.noLugar() && localStorage.getItem("ui_ve_avchd") !== "juntar"); } catch (e) { return false; } }
  async function porAvchd(arqs, nome, hs, id, durFixa, capaFixa) {
    var F = await BWAvchd.abrirNoLugar(arqs), m = {id: id || uid("m"), nome: String(nome || arqs[0].name).slice(0, 60), tipo: "video", blob: arqs[0], url: F.url, avchd: F, w: F.w, h: F.h, dur: F.dur, bytes: F.total, pedacos: arqs.length};
    if (capaFixa) m.capa = capaFixa; else { var r = await abrirVideo(m, true, 20000); if (r.capa) m.capa = r.capa; if (!r.ok) m.ruim = true; }
    MID[m.id] = m;
    if (hs && hs.length === arqs.length && hs.every(function (h) { return h && typeof h.getFile === "function"; })) {
      try { await tx("midias", "readwrite", function (s) { return s.put({id: m.id, nome: m.nome, tipo: "video", refs: hs, avchd: 1, bytes: F.total, dur: m.dur, capa: m.ruim ? "" : (m.capa || "")}); }); m.ref = 1; } catch (e) { m.soAgora = true; } }
    else m.soAgora = true;
    return m; }
  async function avReceber(ts, hs) { aviso("⏳ Lendo os takes da filmadora…", "", 0); var gr = [], porNome = {}, entrou = 0, semSom = "";
    if (hs) ts.forEach(function (f, k) { if (hs[k]) porNome[f.name] = hs[k]; });
    try { gr = await BWAvchd.agrupar(ts); } catch (e) { console.warn("avchd agrupar", e); }
    for (var i = 0; i < gr.length; i++) { var g = gr[i]; if (AVP.some(function (x) { return x.nome === g.nome && x.bytes === g.bytes; })) continue;
      if (avNoLugar()) { try { var np = g.arquivos.length, mm = await porAvchd(g.arquivos, g.nome.replace(/\.[^.]+$/, "") + (np > 1 ? " (" + np + " pedaços)" : "") + ".MTS", g.arquivos.map(function (f) { return porNome[f.name]; }));
          if (!mm.ruim) { entrou++; if (mm.avchd.semSom) semSom = mm.avchd.semSom; desenharLib(); continue; } delete MID[mm.id]; BWAvchd.soltar(mm.avchd); try { await tx("midias", "readwrite", function (s) { return s.delete(mm.id); }); } catch (e) {} } catch (e) { console.warn("avchd no lugar", e); } }
      if (g.bytes <= 300e6 && !refOk()) { await avJuntar(g, null); } else AVP.push(g); }
    if (entrou) { desenharLib(); aviso(semSom ? "📼 Take aberto, mas sem som na prévia: " + semSom + "." : "📼 " + entrou + " take" + (entrou > 1 ? "s" : "") + " de filmadora aberto" + (entrou > 1 ? "s" : "") + " direto do cartão, sem copiar.", !!semSom); }
     avBarra(); if (AVP.length) aviso("📼 " + AVP.length + " take" + (AVP.length > 1 ? "s" : "") + " de filmadora: toque no botão para juntar."); }
  window.__veAvchd = {pend: function () { return AVP.slice(); }, receber: avReceber};
  /* 04/12 (dono: "todo novo projeto deve ser zerado — a mídia do antigo vem junto e o iPhone ainda prepara ela"): cada projeto tem a SUA lista de mídia (P.lib).
     Aparece na biblioteca (e é preparada) só a mídia importada NESTE projeto ou usada num take dele. Projeto sem P.lib (antigo) mostra tudo, como antes. Os arquivos continuam guardados no aparelho. */
  function noProj(k) { if (!P.lib) return true; if (P.lib.indexOf(k) >= 0) return true; for (var i = 0; i < P.clips.length; i++) if (P.clips[i].mid === k) return true; return false; }
  async function importar(files, refs) { var an = {}; Object.keys(MID).forEach(function (k) { an[k] = 1; }); var pj = P;
    try { return await importar0(files, refs); } finally { if (pj.lib) { Object.keys(MID).forEach(function (k) { if (!an[k] && pj.lib.indexOf(k) < 0) pj.lib.push(k); }); if (pj === P) { try { desenharLib(); } catch (e) {} } } } }
  async function importar0(files, refs) {
    var n = 0, fora = 0, ruins = [], falhou = [], gs = [];
    files = [].slice.call(files || []);
    if (window.BWAvchd) { var tsA = files.filter(BWAvchd.ehTs); if (tsA.length) { var tsH = refs ? [].slice.call(refs).filter(function (x, k) { return BWAvchd.ehTs(files[k]); }) : null; if (refs) refs = [].slice.call(refs).filter(function (x, k) { return !BWAvchd.ehTs(files[k]); }); files = files.filter(function (x) { return !BWAvchd.ehTs(x); }); await avReceber(tsA, tsH); if (!files.length) return; } }
    if (IOS) for (var j = 0; j < files.length; j++) { var tj = tipoDe(files[j]); if (!tj) continue; if (files.length > 1) aviso("⏳ Guardando " + (j + 1) + " de " + files.length + "…"); gs[j] = await guardarPrimeiro(files[j], tj); }
    for (var i = 0; i < files.length; i++) { var f = files[i], t = tipoDe(f); if (!t) { fora++; continue; }
      if (files.length > 1) aviso("⏳ Trazendo " + (i + 1) + " de " + files.length + ": " + String(f.name).slice(0, 40) + "…");
      try { var hr = refs && refs[i] && refServe(f, t) ? refs[i] : null, mm;
        if (hr) { mm = await porMidia(f, f.name, t, uid("m"), 0, "", true); await guardarRef(mm, hr, f); }
        else mm = gs[i] ? await porMidia(gs[i].blob, f.name, t, gs[i].id, 0, "", true) : await porMidia(await copiaSegura(f), f.name, t, null, 0, "", true); n++; if (mm.ruim) ruins.push(mm.nome); desenharLib(); } catch (e) { console.warn("importar", f.name, e); falhou.push(String(f.name).slice(0, 30) + " (" + ((e && (e.name || e.message)) || "erro") + ")"); } }   /* cópia na memória na hora (o iPhone invalida o original); a biblioteca aparece arquivo a arquivo */
    desenharLib(); proxyAuto();
    /* 22/11 (dono: "bugs ao adicionar mídia"): arquivo que o navegador NÃO consegue abrir (vídeo HEVC/H.265 ou foto HEIC do iPhone, codec raro) entrava calado,
       com 5 s e tela preta. Agora fica marcado com ⚠ na biblioteca e o aviso diz o que fazer. */
    var hevc = ruins.filter(function (nm) { return Object.keys(MID).some(function (k) { return MID[k].nome === nm && MID[k].codec === "hevc"; }); }).length;
    if (ruins.length) aviso("⚠ " + ruins.length + " arquivo(s) não abriram (" + ruins.slice(0, 2).join(", ") + (ruins.length > 2 ? "…" : "") + "). " + (hevc ? hevc + " são HEVC/H.265. " : "") + "Vídeo HEVC ou foto HEIC do iPhone: Ajustes → Câmera → Formatos → MAIS COMPATÍVEL; no PC, o Chrome/Edge com a extensão HEVC do Windows abre. Toque em ↻ no arquivo para tentar de novo.", true);
    else if (falhou.length) aviso("⚠ " + falhou.length + " arquivo(s) não entraram: " + falhou.slice(0, 2).join(", ") + ". Tente de novo com menos arquivos de uma vez" + (IOS ? " (no iPhone, vídeos muito longos pesam na memória)." : "."), true);
    else aviso(n ? n + " arquivo(s) na biblioteca. Toque neles para pôr na linha do tempo." + (fora ? " " + fora + " não é vídeo, imagem nem áudio." : "") : "Esse arquivo não é vídeo, imagem nem áudio.", !n);
  }
  async function criacoes() {   /* imagens criadas no QUADRO DE HISTÓRIA e os personagens com imagem (mesmo aparelho) */
    var n = 0;
    try { var lista = await new Promise(function (ok) { var r = indexedDB.open("bw_reels"); r.onsuccess = function () { var d = r.result; if (!d.objectStoreNames.contains("midias")) { d.close(); return ok([]); } var q = d.transaction("midias").objectStore("midias").getAll(); q.onsuccess = function () { d.close(); ok(q.result || []); }; q.onerror = function () { d.close(); ok([]); }; }; r.onerror = function () { ok([]); }; });
      for (var i = 0; i < lista.length; i++) { var x = lista[i]; if (!x.blob || !(x.tipo === "imagem" || x.tipo === "video")) continue; var id = "cr-" + x.id; if (MID[id]) continue; var m = await porMidia(x.blob, x.projeto === "__quadro" ? "Quadro · " + (x.nome || "cena") : (x.nome || "Reels"), x.tipo === "video" ? "video" : "imagem", id); m.criacao = true; n++; } } catch (e) {}
    try { var ps = window.BWPersonagens ? await BWPersonagens.listar() : []; for (var k = 0; k < ps.length; k++) { var p = ps[k], idp = "pe-" + p.id; if (!p.blob || MID[idp]) continue; var mp = await porMidia(p.blob, "Personagem · " + (p.nome || ""), "imagem", idp); mp.criacao = true; n++; } } catch (e) {}
    try { var bl = window.BWCriacoes ? await BWCriacoes.listar() : []; for (var b = 0; b < bl.length; b++) { if (await trazerCriacao(bl[b].id, false)) n++; } } catch (e) {}
    ABA = "tudo"; desenharLib(); aviso(n ? n + " criação(ões) trazida(s) das ferramentas deste aparelho." : "Não achei criações novas neste aparelho. Crie em CRIAR PARA A LINHA DO TEMPO, ou traga de fora pelo ＋ IMPORTAR.", !n);
  }

  /* ---------- AMBIENTE ÚNICO (20/11): a linha do tempo é o centro; as ferramentas criam para ela ----------
     Cada criação guardada em assets/bw-criacoes.js entra aqui como a mídia "bc-<id da criação>". Quando a pessoa
     reabre a criação na ferramenta de origem (✎) e manda de volta, o blob é trocado NO LUGAR: os clipes continuam
     onde estavam, com os mesmos cortes, efeitos e volume. */
  async function trazerCriacao(id, porNaLinha) {
    if (!window.BWCriacoes) return null;
    var c = null; try { c = await BWCriacoes.pegar(id); } catch (e) {}
    if (!c || !c.blob || !(c.tipo === "imagem" || c.tipo === "video")) return null;
    var mid = "bc-" + c.id, antes = MID[mid], nova = !antes || antes.crCriado !== c.criado;
    if (!nova && !porNaLinha) return null;
    if (antes && antes.url) try { URL.revokeObjectURL(antes.url); } catch (e) {}
    var m = await porMidia(c.blob, c.nome, c.tipo, mid, c.tipo === "imagem" ? 0 : c.dur);
    m.criacao = true; m.crCriado = c.criado; m.cr = { id: c.id, ferramenta: c.ferramenta, projeto: c.projeto };
    await midiaPut({ id: mid, nome: m.nome, tipo: m.tipo, blob: c.blob, dur: m.dur, cr: m.cr, crCriado: c.criado });
    var usados = P.clips.filter(function (x) { return x.mid === mid; });
    usados.forEach(function (x) {   /* a nova versão pode ser mais curta: encurta o clipe em vez de mostrar quadro vazio */
      if (m.tipo === "imagem") return;
      x.corte = Math.max(0, Math.min(x.corte || 0, Math.max(0, m.dur - 0.2)));
      x.dur = Math.max(0.2, Math.min(x.dur, (m.dur - x.corte) / (x.vel || 1)));
    });
    if (porNaLinha && !usados.length) addClip(m);
    else if (usados.length) { guardar(); tudo(true); }
    desenharLib();   /* sem isto a criação entrava na linha do tempo mas não aparecia na biblioteca */
    return { m: m, trocou: usados.length > 0, nome: c.nome };
  }
  function editarNaOrigem(mid) {
    var m = MID[mid]; if (!m || !m.cr || !window.BWCriacoes) return;
    var f = BWCriacoes.FERR[m.cr.ferramenta]; if (!f) return aviso("Essa criação não tem ferramenta de origem — troque pelo ⋯ SUBSTITUIR MÍDIA.", true);
    guardar();
    location.href = BWCriacoes.url(m.cr.ferramenta, m.cr.projeto, { voltar: "video", criacao: m.cr.id });
  }
  function desenharFerramentas() {
    if (!window.BWCriacoes) return;
    var ordem = ["motion", "telas", "album", "colagem", "d3", "fotos", "criador", "reels", "quadro"];
    $("veCriarLista").innerHTML = ordem.map(function (k) {
      var f = BWCriacoes.FERR[k];
      return '<a href="' + BWCriacoes.url(k, "", { voltar: "video" }) + '" style="--cf:' + f.cor + '"><i aria-hidden="true">' + f.icone + "</i>" + esc(f.curto) + "</a>";
    }).join("");
  }
  async function chegouCriacao() {   /* video.html?criacao=ID — acabou de ser mandada por uma ferramenta */
    var id = ""; try { id = new URLSearchParams(location.search).get("criacao") || ""; } catch (e) {}
    if (!id) { try { id = localStorage.getItem("ui_criacao_nova") || ""; } catch (e) {} if (!id) return; }
    try { localStorage.removeItem("ui_criacao_nova"); } catch (e) {}
    var r = await trazerCriacao(id, true);
    if (r) aviso(r.trocou ? "✓ " + r.nome + " trocada no lugar — os cortes e os efeitos continuaram." : "✓ " + r.nome + " entrou na linha do tempo.");
    if (location.search.indexOf("criacao=") > -1) try { history.replaceState(null, "", location.pathname); } catch (e) {}
  }

  /* ---------- efeitos sonoros e trilhas (sintetizados aqui, sem arquivo de terceiros) ---------- */
  /* 23/11: sons da casa por FUNÇÃO (4º campo = grupo). Todos sintetizados no aparelho — nenhum arquivo para baixar e nenhuma licença de terceiros. */
  var SONS = [["sfx", "Whoosh", 0.7, "Transição"], ["sfx", "Whoosh rápido", 0.35, "Transição"], ["sfx", "Whoosh longo", 1.4, "Transição"], ["sfx", "Swish", 0.25, "Transição"], ["sfx", "Fita parando", 0.6, "Transição"],
    ["sfx", "Impacto", 0.9, "Impacto"], ["sfx", "Boom grave", 1.6, "Impacto"], ["sfx", "Batida", 0.3, "Impacto"], ["sfx", "Sub drop", 1.8, "Impacto"],
    ["sfx", "Subida", 1.6, "Subida e tensão"], ["sfx", "Descida", 1.4, "Subida e tensão"], ["sfx", "Suspense", 3, "Subida e tensão"], ["sfx", "Contagem", 0.35, "Subida e tensão"],
    ["sfx", "Pop", 0.25, "Interface"], ["sfx", "Clique", 0.12, "Interface"], ["sfx", "Tecla", 0.09, "Interface"], ["sfx", "Bolha", 0.22, "Interface"], ["sfx", "Ding", 1.4, "Interface"], ["sfx", "Notificação", 0.6, "Interface"], ["sfx", "Sucesso", 0.8, "Interface"], ["sfx", "Erro", 0.45, "Interface"],
    ["sfx", "Câmera", 0.22, "Diversos"], ["sfx", "Glitch", 0.4, "Diversos"], ["sfx", "Brilho", 1.1, "Diversos"]].concat(window.BWSonsArq ? BWSonsArq.LISTA.filter(function (x) { return x[0] === "sfx"; }) : []).concat(window.BWSonsVE ? BWSonsVE.LISTA : []).concat([
    ["trilha", "Base calma", 24, "Trilhas"], ["trilha", "Base animada", 24, "Trilhas"], ["trilha", "Base corporativa", 24, "Trilhas"], ["trilha", "Base lo-fi", 24, "Trilhas"], ["trilha", "Base épica", 24, "Trilhas"]]).concat(window.BWSonsArq ? BWSonsArq.LISTA.filter(function (x) { return x[0] === "trilha"; }) : []);
  function wav(canais, taxa) {
    var n = canais[0].length, nc = canais.length, buf = new ArrayBuffer(44 + n * nc * 2), v = new DataView(buf), s = function (o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    s(0, "RIFF"); v.setUint32(4, 36 + n * nc * 2, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nc, true); v.setUint32(24, taxa, true); v.setUint32(28, taxa * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * nc * 2, true);
    for (var i = 0, o = 44; i < n; i++) for (var c = 0; c < nc; c++, o += 2) { var x = Math.max(-1, Math.min(1, canais[c][i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7FFF, true); }
    return new Blob([buf], {type: "audio/wav"});
  }
  async function sintetizar(nome, dur) {
    /* risadas, plateia e ambiências: conta pura em JS (assets/ve-sons.js), nenhum arquivo de áudio */
    /* 05/12: risadas, plateia, lugares com gente, whooshes e trilhas criados no ElevenLabs (assets/ve-sons-arquivos.js) — baixados na 1ª vez */
    if (window.BWSonsArq && BWSonsArq.url(nome)) return await BWSonsArq.baixar(nome);
    if (window.BWSonsVE && BWSonsVE.tem(nome)) { await new Promise(function (r) { setTimeout(r, 30); }); return wav([BWSonsVE.gerar(nome, dur)], BWSonsVE.taxa); }
    var sr = 44100, O = window.OfflineAudioContext || window.webkitOfflineAudioContext, o = new O(1, Math.ceil(dur * sr), sr), g = o.createGain(); g.connect(o.destination);
    var ruido = function () { var b = o.createBuffer(1, Math.ceil(dur * sr), sr), d = b.getChannelData(0), a = 12345; for (var i = 0; i < d.length; i++) { a = (a * 1664525 + 1013904223) >>> 0; d[i] = a / 2147483648 - 1; } var s = o.createBufferSource(); s.buffer = b; return s; };
    var tom = function (tipo, f0, f1, t0, d, vol) { var os = o.createOscillator(), gg = o.createGain(); os.type = tipo; os.frequency.setValueAtTime(f0, t0); if (f1) os.frequency.exponentialRampToValueAtTime(f1, t0 + d); gg.gain.setValueAtTime(0.0001, t0); gg.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, d / 4)); gg.gain.exponentialRampToValueAtTime(0.0001, t0 + d); os.connect(gg); gg.connect(g); os.start(t0); os.stop(t0 + d + 0.02); };
    var chiado = function (tipo, f0, f1, t0, d, vol, q) { var r0 = ruido(), f0n = o.createBiquadFilter(), g0 = o.createGain(); f0n.type = tipo; f0n.Q.value = q || 1; f0n.frequency.setValueAtTime(f0, t0); if (f1) f0n.frequency.exponentialRampToValueAtTime(f1, t0 + d); g0.gain.setValueAtTime(0.0001, t0); g0.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(d * 0.4, 0.6)); g0.gain.exponentialRampToValueAtTime(0.0001, t0 + d); r0.connect(f0n); f0n.connect(g0); g0.connect(g); r0.start(t0); r0.stop(t0 + d + 0.02); };
    var NOVOS = {
      "Whoosh rápido": function () { chiado("bandpass", 500, 5000, 0, dur, 0.75, 1.4); },
      "Whoosh longo": function () { chiado("bandpass", 200, 3200, 0, dur * 0.6, 0.6, 0.9); chiado("bandpass", 3200, 250, dur * 0.4, dur * 0.6, 0.5, 0.9); },
      "Swish": function () { chiado("highpass", 2500, 7000, 0, dur, 0.55, 0.7); },
      "Fita parando": function () { tom("sawtooth", 440, 40, 0, dur, 0.3); chiado("lowpass", 3000, 200, 0, dur, 0.2); },
      "Boom grave": function () { tom("sine", 90, 28, 0, dur, 0.95); chiado("lowpass", 400, 80, 0, 0.5, 0.5); },
      "Batida": function () { tom("sine", 180, 60, 0, 0.25, 0.9); chiado("lowpass", 1800, 600, 0, 0.08, 0.5); },
      "Sub drop": function () { tom("sine", 160, 24, 0, dur, 0.9); },
      "Descida": function () { chiado("bandpass", 6000, 200, 0, dur, 0.6, 1.2); tom("sawtooth", 880, 110, 0, dur * 0.95, 0.13); },
      "Suspense": function () { tom("sawtooth", 55, 0, 0, dur, 0.22); tom("sawtooth", 58.3, 0, 0, dur, 0.18); chiado("bandpass", 300, 900, 0, dur, 0.12, 2); },
      "Contagem": function () { tom("square", 880, 0, 0, 0.3, 0.3); },
      "Tecla": function () { chiado("bandpass", 1800, 0, 0, 0.05, 0.7, 3); tom("sine", 240, 120, 0, 0.05, 0.3); },
      "Bolha": function () { tom("sine", 300, 900, 0, 0.18, 0.7); },
      "Notificação": function () { tom("sine", 880, 0, 0, 0.3, 0.45); tom("sine", 1318.5, 0, 0.14, 0.42, 0.45); },
      "Sucesso": function () { [523.3, 659.3, 784, 1046.5].forEach(function (fq, k) { tom("triangle", fq, 0, k * 0.09, 0.45, 0.35); }); },
      "Erro": function () { tom("square", 220, 0, 0, 0.18, 0.25); tom("square", 165, 0, 0.2, 0.22, 0.25); },
      "Câmera": function () { chiado("highpass", 3000, 0, 0, 0.04, 0.8); chiado("highpass", 2200, 0, 0.09, 0.07, 0.6); tom("sine", 900, 300, 0, 0.03, 0.3); },
      "Glitch": function () { for (var k = 0; k < 8; k++) tom("square", 200 + ((k * 7919) % 1900), 0, k * 0.045, 0.035, 0.22); chiado("highpass", 4000, 0, 0.1, 0.12, 0.3); },
      "Brilho": function () { [1568, 2093, 2637, 3136, 3951].forEach(function (fq, k) { tom("sine", fq, 0, k * 0.1, 0.6, 0.2); }); },
      "Base corporativa": function () { base(100, [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]], "pulso"); },
      "Base lo-fi": function () { base(72, [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 349.2], [164.8, 196, 246.9, 293.7]], "lofi"); },
      "Base épica": function () { base(90, [[146.8, 174.6, 220], [116.5, 146.8, 174.6], [174.6, 220, 261.6], [130.8, 164.8, 196]], "epica"); }};
    function base(bpm, acs, jeito) { var b = 60 / bpm; for (var t = 0, k = 0; t < dur - 0.1; t += b * 4, k++) { var ac = acs[k % 4], d4 = Math.min(b * 4, dur - t); ac.forEach(function (fq) { tom(jeito === "epica" ? "sawtooth" : "triangle", fq, 0, t, d4, jeito === "epica" ? 0.05 : 0.08); }); tom("sine", ac[0] / 2, 0, t, d4, 0.17);
        for (var q = 0; q < 4 && t + q * b < dur - 0.2; q++) { var tq = t + q * b;
          if (jeito === "pulso") { tom("triangle", ac[q % ac.length] * 2, 0, tq, 0.2, 0.07); tom("triangle", ac[(q + 1) % ac.length] * 2, 0, tq + b / 2, 0.2, 0.05); if (q % 2 === 0) tom("sine", 120, 45, tq, 0.2, 0.35); }
          else if (jeito === "lofi") { if (q % 2 === 0) tom("sine", 110, 42, tq, 0.25, 0.45); else chiado("highpass", 1800, 0, tq, 0.09, 0.16); tom("sine", ac[(q * 2 + k) % ac.length] * 2, 0, tq + b * 0.66, 0.3, 0.05); }
          else { tom("sine", 80, 36, tq, 0.4, q === 0 ? 0.7 : 0.35); if (q === 3) chiado("lowpass", 900, 300, tq + b / 2, 0.3, 0.2); } } } }
    if (NOVOS[nome]) NOVOS[nome]();
    else if (nome === "Whoosh" || nome === "Subida") { var r = ruido(), f = o.createBiquadFilter(), gg = o.createGain(); f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(nome === "Subida" ? 200 : 300, 0); f.frequency.exponentialRampToValueAtTime(nome === "Subida" ? 6000 : 4000, dur * (nome === "Subida" ? 0.95 : 0.5)); if (nome === "Whoosh") f.frequency.exponentialRampToValueAtTime(400, dur);
      gg.gain.setValueAtTime(0.0001, 0); gg.gain.exponentialRampToValueAtTime(0.7, dur * (nome === "Subida" ? 0.9 : 0.45)); gg.gain.exponentialRampToValueAtTime(0.0001, dur); r.connect(f); f.connect(gg); gg.connect(g); r.start(0); if (nome === "Subida") tom("sawtooth", 110, 880, 0, dur * 0.95, 0.15); }
    else if (nome === "Pop") tom("sine", 620, 150, 0, 0.16, 0.8);
    else if (nome === "Ding") { tom("sine", 1320, 0, 0, 1.3, 0.5); tom("sine", 1980, 0, 0, 0.9, 0.25); }
    else if (nome === "Impacto") { tom("sine", 130, 38, 0, 0.8, 0.95); var ri = ruido(), fi = o.createBiquadFilter(), gi = o.createGain(); fi.type = "lowpass"; fi.frequency.value = 900; gi.gain.setValueAtTime(0.6, 0); gi.gain.exponentialRampToValueAtTime(0.0001, 0.25); ri.connect(fi); fi.connect(gi); gi.connect(g); ri.start(0); }
    else if (nome === "Clique") { var rc = ruido(), fc = o.createBiquadFilter(), gc = o.createGain(); fc.type = "highpass"; fc.frequency.value = 2500; gc.gain.setValueAtTime(0.7, 0); gc.gain.exponentialRampToValueAtTime(0.0001, 0.05); rc.connect(fc); fc.connect(gc); gc.connect(g); rc.start(0); }
    else { var anim = nome === "Base animada", bpm = anim ? 112 : 76, b = 60 / bpm, acordes = anim ? [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 293.7]] : [[196, 246.9, 293.7], [164.8, 207.7, 246.9], [174.6, 220, 261.6], [146.8, 185, 220]];
      for (var t = 0, k = 0; t < dur - 0.1; t += b * 4, k++) { acordes[k % 4].forEach(function (fq) { tom("triangle", fq, 0, t, Math.min(b * 4, dur - t), 0.09); }); tom("sine", acordes[k % 4][0] / 2, 0, t, Math.min(b * 4, dur - t), 0.16);
        if (anim) for (var q = 0; q < 4 && t + q * b < dur - 0.2; q++) { tom("sine", 140, 45, t + q * b, 0.22, 0.5); tom("square", acordes[k % 4][(q + k) % 3] * 2, 0, t + q * b + b / 2, 0.12, 0.035); } } }
    var rb = await o.startRendering(); return wav([rb.getChannelData(0)], sr);
  }
  async function porSom(i) { var s = SONS[i], id = "som-" + s[1].toLowerCase().replace(/\s+/g, "-"); if (!MID[id]) { var m = await porMidia(await somBlob(i), s[1], "audio", id, s[2]); m.som = s[0]; } return MID[id]; }

  /* ---------- clipes ---------- */
  function fimDaTrilha(tr) { return P.clips.filter(function (c) { return c.trilha === tr; }).reduce(function (m, c) { return Math.max(m, c.ini + c.dur); }, 0); }
  function addClip(m, trilha, em) {
    if (MOAREA && !trilha && em == null) { var qa = P.clips.filter(function (q) { return q.id === MOAREA; })[0];   /* 14/12: motion recebendo fotos e vídeos nas ÁREAS dele (como no Álbum 3D) */
      if (qa && (m.tipo === "video" || m.tipo === "imagem")) { qa.mo = qa.mo || {}; qa.mo.midias = (qa.mo.midias || []).concat(m.id); padLib(m); SEL = qa.id; tudo(); aviso("Mídia " + qa.mo.midias.length + " nas áreas do motion"); return qa; } MOAREA = ""; }
    var vfp = P.clips.filter(function (c) { return c.pad === "vinFim"; })[0]; if (vfp) vfp.ini = 9e6;   /* a vinheta de fim sai da frente: o take novo entra antes dela (o tudo() põe a vinheta de volta no fim) */
    var moA = !trilha && em == null && MOALVO && (m.tipo === "video" || m.tipo === "imagem") ? P.clips.filter(function (q) { return q.id === MOALVO; })[0] : null; if (moA) { em = moA.ini; MOALVO = ""; }   /* 14/12: mídia escolhida para ficar ATRÁS de um motion */
    var tr = trilha || (m.tipo === "audio" ? (m.som === "sfx" ? "a2" : "a1") : "v1");
    var c = {id: uid(), trilha: tr, tipo: m.tipo, mid: m.id, ini: em != null ? Math.max(0, Math.round(em * 20) / 20) : tr === "a2" || tr === "v2" ? Math.round(T * 10) / 10 : fimDaTrilha(tr), dur: Math.round(Math.min(m.dur, m.tipo === "imagem" ? (pad().fotoDur || 4) : 43200) * 100) / 100   /* 02/12: take longo (filmadora, 3 h) entra inteiro; antes parava em 10 min */, corte: 0, vel: 1, vol: 100, op: 100, esc: 100, x: 0, y: 0, fin: 0, fout: 0, encaixe: m.id.indexOf("pe-") === 0 ? "caber" : "cobrir"};
    if (m.tipo === "audio" && m.som === "trilha" && window.BWSonsArq && m.id.indexOf("som-") === 0) { c.fin = 0.5; c.fout = 3; }   /* 05/12: trilha do ElevenLabs foi cortada em ~78 s — entra e sai suave */
    if (m.tipo === "audio" && (m.som === "trilha" || (!m.som && m.dur >= 30)) && pad().musVol && pad().musVol !== 100) c.vol = pad().musVol;   /* MEUS PADRÕES: volume da música ao entrar */
    if ((m.tipo === "video" || m.tipo === "imagem") && (pad().look || pad().lut)) try { padCor(c); } catch (e) {}
    if (!livreEm(c.trilha, c.ini, c.dur, null)) { if (fam(c.trilha) === "a") c.trilha = novaTrilha("a"); else c.trilha = trilhaTopo(fam(c.trilha), c.ini, c.dur); }   /* em cima de outro take = camada nova (vídeo/foto: acima de tudo) */
    if (moA) { if (m.tipo === "imagem") c.dur = moA.dur; var plh = pilha(); if (plh.indexOf(moA.trilha) <= plh.indexOf(c.trilha)) { var tn = novaTrilha("v"); P.pilha = pilha().filter(function (t) { return t !== tn; }).concat(tn); moA.trilha = tn; } P.clips.push(c); SEL = moA.id; tudo(); aviso("Mídia atrás do motion"); return c; }
    P.clips.push(c); SEL = c.id; tudo(); return c;
  }
  function trilhaTopo(f, ini, dur) { var l = pilha(), topo = l[l.length - 1]; if (fam(topo) === f && livreEm(topo, ini, dur, null)) return topo; var id = novaTrilha(f); P.pilha = l.concat(id); return id; }   /* a de cima se estiver livre ali; senão, camada nova ACIMA de tudo */
  function addTexto(em) { em = em || {}; var c = {id: uid(), trilha: "tx", tipo: "texto", ini: Math.round((em.t != null ? em.t : T) * 10) / 10, dur: 3, txt: "Seu texto", fonte: pad().fonte || "Montserrat", tam: 6, cor: pad().corTxt || "#ffffff", fundo: "", x: em.x != null ? em.x : 0, y: em.y != null ? em.y : 30, op: 100, fin: 0.3, fout: 0.3}; c.trilha = trilhaTopo("t", c.ini, c.dur); P.clips.push(c); SEL = c.id; tudo(); return c; }
  function sel() { return P.clips.filter(function (c) { return c.id === SEL; })[0] || null; }
  function vel(c) { return +c.vel > 0 ? +c.vel : 1; }
  // corta o clipe c no tempo t (devolve a 2ª parte); a lâmina (C), o Ctrl+K e o ✂ DIVIDIR usam esta
  /* 08/12 MOVIMENTO (keyframes) no take de vídeo/foto: c.kf = {x|y|esc|giro|op: [{t, v}]} com t em segundos desde o começo do take.
     Entre dois pontos o valor anda suave (entra e sai devagar). comKf(c, T) devolve o take com os valores daquele instante — o desenho usa só isso. */
  var KFP = ["esc", "x", "y", "giro", "op"], KFN = {esc: "Tamanho", x: "Posição ↔", y: "Posição ↕", giro: "Giro", op: "Opacidade"};
  function kfBase(c, k) { if (k.indexOf("m:") === 0) return selVal(c, k.slice(2)); if (k.indexOf("g:") === 0) return c.grade && +c.grade[k.slice(2)] || 0; return k === "esc" ? (c.esc || 100) : k === "op" ? (c.op == null ? 100 : c.op) : (c[k] || 0); }
  /* 14/12 (dono: "aba de keyframes para cada elemento… modelos de velocidade, entradas, opacidade… e o livre"): os pontos valem para VÍDEO, FOTO, TEXTO e ELEMENTO/MOTION.
     Cada ponto pode ter `e` = como o valor CHEGA nele (KFE) e `g` = de qual pronto ele veio (e entrada · m durante · s saída; sem g = ponto livre da pessoa).
     c.kfm = {e, m, s, de, ds, vel, d} é a receita dos prontos: kfRefazer(c) troca só os pontos com g e deixa os livres; tudo() refaz quando a duração muda. */
  var KFE = {suave: {n: "Suave", f: function (p) { return p * p * (3 - 2 * p); }}, linear: {n: "Constante", f: function (p) { return p; }}, acelera: {n: "Acelera", f: function (p) { return p * p * p; }},
    freia: {n: "Freia", f: function (p) { return 1 - Math.pow(1 - p, 3); }}, elastico: {n: "Passa e volta", f: function (p) { var a = 1.70158, q = p - 1; return 1 + (a + 1) * q * q * q + a * q * q; }},
    quique: {n: "Quica", f: function (p) { var n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) { p -= 1.5 / d; return n * p * p + 0.75; } if (p < 2.5 / d) { p -= 2.25 / d; return n * p * p + 0.9375; } p -= 2.625 / d; return n * p * p + 0.984375; }},
    salto: {n: "Salto", f: function (p) { return p < 1 ? 0 : 1; }}};
  var KFR = {esc: [5, 300, "%"], x: [-80, 80, "%"], y: [-80, 80, "%"], giro: [-360, 360, "°"], op: [0, 100, "%"]};
  function kfVal(a, rel) { if (rel <= a[0].t) return a[0].v; var n = a.length; if (rel >= a[n - 1].t) return a[n - 1].v; for (var i = 1; i < n; i++) if (rel <= a[i].t) { var p = (rel - a[i - 1].t) / Math.max(0.0001, a[i].t - a[i - 1].t); p = (KFE[a[i].e] || KFE.suave).f(p); return a[i - 1].v + (a[i].v - a[i - 1].v) * p; } return a[n - 1].v; }
  function comKf(c, t) { if (!c.kf) return c; var o = null, rel = t - c.ini; KFP.forEach(function (k) { var a = c.kf[k]; if (a && a.length) { o = o || Object.create(c); o[k] = kfVal(a, rel); } });
    /* 17/12 ◆ NA COR: pontos "g:<ajuste>" (exposição, temperatura…) — a cor muda ao longo do take; a cópia do grade não mexe no original */
    var gk = Object.keys(c.kf).filter(function (k) { return k.indexOf("g:") === 0 && c.kf[k] && c.kf[k].length; }); if (gk.length) { o = o || Object.create(c); var g2 = {}; Object.keys(c.grade || {}).forEach(function (k) { g2[k] = c.grade[k]; }); gk.forEach(function (k) { g2[k.slice(2)] = Math.round(kfVal(c.kf[k], rel) * 10) / 10; }); o.grade = g2; }
    /* 22/12 ◆ NA MÁSCARA: pontos "m:<ajuste>" (posição, tamanho, giro, borda, cantos) — a máscara anda/abre ao longo do take */
    var mk = c.selm ? Object.keys(c.kf).filter(function (k) { return k.indexOf("m:") === 0 && c.kf[k] && c.kf[k].length; }) : []; if (mk.length) { o = o || Object.create(c); var s2 = {}; Object.keys(c.selm).forEach(function (k) { s2[k] = c.selm[k]; }); mk.forEach(function (k) { s2[k.slice(2)] = Math.round(kfVal(c.kf[k], rel) * 100) / 100; }); o.selm = s2; }
    return o || c; }
  function kfCor(c) { return c.kf ? Object.keys(c.kf).filter(function (k) { return k.indexOf("g:") === 0 && c.kf[k] && c.kf[k].length; }) : []; }
  function kfNome(k) { if (KFN[k]) return KFN[k]; if (k.indexOf("m:") === 0) return SM_KF[k.slice(2)] || k; var f = window.BWCor && BWCor.CAMPOS.filter(function (x) { return "g:" + x[1] === k; })[0]; return f ? f[2] : k; }
  function kfTem(c, k, rel) { var a = c.kf && c.kf[k]; if (!a) return -1; for (var i = 0; i < a.length; i++) if (Math.abs(a[i].t - rel) < 0.045) return i; return -1; }
  function kfPor(c, k, rel, v) { c.kf = c.kf || {}; var a = c.kf[k] = c.kf[k] || [], i = kfTem(c, k, rel); rel = Math.round(lim(rel, 0, c.dur) * 100) / 100; if (i >= 0) { a[i].v = v; delete a[i].g; } else { a.push({t: rel, v: v}); a.sort(function (p, q) { return p.t - q.t; }); } }
  function kfTirar(c, k, rel) { var i = kfTem(c, k, rel); if (i < 0) return; c.kf[k].splice(i, 1); if (!c.kf[k].length) delete c.kf[k]; if (!Object.keys(c.kf).length) delete c.kf; }
  function kfConta(c) { var n = 0; if (c.kf) KFP.forEach(function (k) { n += (c.kf[k] || []).length; }); return n; }
  function posPor(c, k, v) { if (c.kf && c.kf[k] && c.kf[k].length) kfPor(c, k, lim(T - c.ini, 0, c.dur), v); else c[k] = v; }   /* arrastar/pinçar na prévia: com pontos naquele ajuste, grava ponto na agulha */
  /* PRONTOS. Entrada e saída recebem V(k) = o valor em que o item fica (ou de onde sai) e devolvem pontos em tempo 0…1 [tempo, valor, chegada]; o DURANTE recebe o item e B(k) = valor fixo */
  var KFIN = {surgir: {nome: "Surgir", f: function (V) { return {op: [[0, 0], [1, V("op")]]}; }},
    baixo: {nome: "De baixo ↑", f: function (V) { return {y: [[0, V("y") + 45], [1, V("y"), "freia"]], op: [[0, 0], [0.6, V("op")]]}; }},
    cima: {nome: "De cima ↓", f: function (V) { return {y: [[0, V("y") - 45], [1, V("y"), "freia"]], op: [[0, 0], [0.6, V("op")]]}; }},
    esq: {nome: "Da esquerda →", f: function (V) { return {x: [[0, V("x") - 70], [1, V("x"), "freia"]], op: [[0, 0], [0.5, V("op")]]}; }},
    dir: {nome: "Da direita ←", f: function (V) { return {x: [[0, V("x") + 70], [1, V("x"), "freia"]], op: [[0, 0], [0.5, V("op")]]}; }},
    crescer: {nome: "Crescendo", f: function (V) { return {esc: [[0, V("esc") * 0.55], [1, V("esc"), "freia"]], op: [[0, 0], [0.7, V("op")]]}; }},
    encolher: {nome: "Vindo de perto", f: function (V) { return {esc: [[0, V("esc") * 1.7], [1, V("esc"), "freia"]], op: [[0, 0], [0.6, V("op")]]}; }},
    pop: {nome: "Pop (passa e volta)", f: function (V) { return {esc: [[0, V("esc") * 0.3], [1, V("esc"), "elastico"]], op: [[0, 0], [0.3, V("op")]]}; }},
    cair: {nome: "Cai e quica", f: function (V) { return {y: [[0, V("y") - 70], [1, V("y"), "quique"]], op: [[0, 0], [0.15, V("op")]]}; }},
    girar: {nome: "Girando", f: function (V) { return {giro: [[0, V("giro") - 140], [1, V("giro"), "freia"]], esc: [[0, V("esc") * 0.6], [1, V("esc"), "freia"]], op: [[0, 0], [0.6, V("op")]]}; }}};
  var KFOUT = {sumir: {nome: "Sumir", f: function (V) { return {op: [[0, V("op")], [1, 0]]}; }},
    baixo: {nome: "Para baixo ↓", f: function (V) { return {y: [[0, V("y")], [1, V("y") + 45, "acelera"]], op: [[0.4, V("op")], [1, 0]]}; }},
    cima: {nome: "Para cima ↑", f: function (V) { return {y: [[0, V("y")], [1, V("y") - 45, "acelera"]], op: [[0.4, V("op")], [1, 0]]}; }},
    esq: {nome: "Para a esquerda ←", f: function (V) { return {x: [[0, V("x")], [1, V("x") - 70, "acelera"]], op: [[0.5, V("op")], [1, 0]]}; }},
    dir: {nome: "Para a direita →", f: function (V) { return {x: [[0, V("x")], [1, V("x") + 70, "acelera"]], op: [[0.5, V("op")], [1, 0]]}; }},
    encolher: {nome: "Encolhendo", f: function (V) { return {esc: [[0, V("esc")], [1, V("esc") * 0.5, "acelera"]], op: [[0.3, V("op")], [1, 0]]}; }},
    crescer: {nome: "Crescendo e sumindo", f: function (V) { return {esc: [[0, V("esc")], [1, V("esc") * 1.6, "acelera"]], op: [[0.2, V("op")], [1, 0]]}; }},
    girar: {nome: "Girando", f: function (V) { return {giro: [[0, V("giro")], [1, V("giro") + 140, "acelera"]], esc: [[0, V("esc")], [1, V("esc") * 0.6, "acelera"]], op: [[0.4, V("op")], [1, 0]]}; }}};
  function kfOnda(v0, amp, D, per) { var n = Math.max(2, Math.round(D / per) * 2), r = []; for (var i = 0; i <= n; i++) r.push([i / n, v0 + (i % 2 ? amp : (i === 0 || i === n ? 0 : -amp))]); return r; }
  var KFPRE = {zoomIn: {nome: "Zoom lento (aproxima)", f: function (c, B) { var e = B("esc"); return {esc: [[0, e], [1, Math.round(e * 1.18)]]}; }},
    zoomOut: {nome: "Zoom lento (afasta)", f: function (c, B) { var e = B("esc"); return {esc: [[0, Math.round(e * 1.18)], [1, e]]}; }},
    dir: {nome: "Deslizar →", f: function (c, B) { var e = B("esc"), tk = c.tipo === "video" || c.tipo === "imagem", r = {x: [[0, B("x") - 4], [1, B("x") + 4]]}; if (tk) r.esc = [[0, Math.max(e, 112)], [1, Math.max(e, 112)]]; return r; }},
    esq: {nome: "Deslizar ←", f: function (c, B) { var e = B("esc"), tk = c.tipo === "video" || c.tipo === "imagem", r = {x: [[0, B("x") + 4], [1, B("x") - 4]]}; if (tk) r.esc = [[0, Math.max(e, 112)], [1, Math.max(e, 112)]]; return r; }},
    sobe: {nome: "Subir devagar", f: function (c, B) { var e = B("esc"), tk = c.tipo === "video" || c.tipo === "imagem", r = {y: [[0, B("y") + 4], [1, B("y") - 4]]}; if (tk) r.esc = [[0, Math.max(e, 112)], [1, Math.max(e, 112)]]; return r; }},
    flutuar: {nome: "Flutuar", f: function (c, B, D) { return {y: kfOnda(B("y"), 2.2, D, 2.4)}; }},
    pulsar: {nome: "Pulsar", f: function (c, B, D) { return {esc: kfOnda(B("esc"), B("esc") * 0.05, D, 1.2)}; }},
    balancar: {nome: "Balançar", f: function (c, B, D) { return {giro: kfOnda(B("giro"), 5, D, 1.6)}; }},
    piscar: {nome: "Piscar", f: function (c, B, D) { return {op: kfOnda(B("op") * 0.7, B("op") * 0.3, D, 1)}; }},
    volta: {nome: "Dar uma volta", f: function (c, B) { return {giro: [[0, B("giro")], [1, B("giro") + 360, "linear"]]}; }}};
  var KFMOV = KFPRE;
  function kfRefazer(c) { var _vol = c.kf && c.kf.vol, _gc = {}; kfCor(c).forEach(function (k) { _gc[k] = c.kf[k]; }); var _pv = function () { if (_vol && _vol.length) { c.kf = c.kf || {}; c.kf.vol = _vol; } if (Object.keys(_gc).length) { c.kf = c.kf || {}; Object.keys(_gc).forEach(function (k) { c.kf[k] = _gc[k]; }); } }; var m = c.kfm, livres = {}, r1 = function (v) { return Math.round(v * 10) / 10; }; KFP.forEach(function (k) { var a = (c.kf && c.kf[k] || []).filter(function (p) { return !p.g; }); if (a.length) livres[k] = a; });
    if (!m || (!m.e && !m.s && !m.m)) { delete c.kfm; if (Object.keys(livres).length) c.kf = livres; else delete c.kf; _pv(); return; }
    var D = c.dur, de = m.e && KFIN[m.e] ? Math.min(m.de || 0.6, D * 0.45) : 0, ds = m.s && KFOUT[m.s] ? Math.min(m.ds || 0.6, D * 0.45) : 0, a0 = de, b0 = D - ds, G = {}, B = function (k) { return kfBase(c, k); };
    var poe = function (R, t0, td, g) { Object.keys(R).forEach(function (k) { if (KFP.indexOf(k) < 0) return; var l = R[k].map(function (p, i) { var o = {t: Math.round((t0 + p[0] * td) * 100) / 100, v: r1(p[1]), g: g}, e = i ? (m.vel || p[2]) : null; if (e && e !== "suave") o.e = e; return o; }); G[k] = g === "e" ? l.concat(G[k] || []) : (G[k] || []).concat(l); }); };
    if (m.m && KFMOV[m.m]) poe(KFMOV[m.m].f(c, B, Math.max(0.1, b0 - a0)), a0, b0 - a0, "m");
    var ini = {}, fim = {}; KFP.forEach(function (k) { ini[k] = G[k] ? G[k][0].v : B(k); fim[k] = G[k] ? G[k][G[k].length - 1].v : B(k); });
    if (de) poe(KFIN[m.e].f(function (k) { return ini[k]; }), 0, de, "e"); if (ds) poe(KFOUT[m.s].f(function (k) { return fim[k]; }), b0, ds, "s");
    var kf = {}; KFP.forEach(function (k) { var l = (livres[k] || []).concat(G[k] || []), r = []; l.forEach(function (p) { if (!r.some(function (q) { return Math.abs(q.t - p.t) < 0.011; })) r.push(p); }); r.sort(function (p, q) { return p.t - q.t; }); if (r.length) kf[k] = r; });
    if (Object.keys(kf).length) c.kf = kf; else delete c.kf; _pv(); m.d = D; }
  function kfAjustar() { P.clips.forEach(function (c) { if (c.kfm && c.kfm.d !== c.dur) kfRefazer(c); }); }
  function kfPreset(c, q) { c.kfm = c.kfm || {}; if (q && KFMOV[q]) c.kfm.m = q; else delete c.kfm.m; delete c.kfm.vel; kfRefazer(c); }
  function kfDividir(c, d, dl) { delete c.kfm; delete d.kfm; if (!c.kf) return; var antes = {}, depois = {}, limpo = function (p, t) { var o = {t: t, v: p.v}; if (p.e) o.e = p.e; return o; }; KFP.concat(["vol"]).concat(kfCor(c)).forEach(function (k) { var a = c.kf[k]; if (!a || !a.length) return; var vm = kfVal(a, dl), prox = a.filter(function (p) { return p.t > dl + 0.01; })[0], e = a.filter(function (p) { return p.t < dl - 0.01; }).map(function (p) { return limpo(p, p.t); }), f = a.filter(function (p) { return p.t > dl + 0.01; }).map(function (p) { return limpo(p, Math.round((p.t - dl) * 100) / 100); });
      var corte = {t: Math.round(dl * 100) / 100, v: vm}; if (prox && prox.e) corte.e = prox.e; e.push(corte); f.unshift({t: 0, v: vm}); antes[k] = e; depois[k] = f; }); c.kf = antes; d.kf = depois; }
  function dividirEm(c, t) { t = Math.round(t * 20) / 20; if (c && c.trava) return null; if (!c || t <= c.ini + 0.05 || t >= c.ini + c.dur - 0.05) return null;
    var d = JSON.parse(JSON.stringify(c)); d.id = uid(); d.ini = t; d.dur = Math.round((c.ini + c.dur - t) * 100) / 100; if (d.leg) { var dl = t - c.ini; d.leg.pal = d.leg.pal.map(function (w) { return {w: w.w, i: w.i - dl, f: w.f - dl}; }).filter(function (w) { return (w.i + w.f) / 2 >= 0; }); c.leg.pal = c.leg.pal.filter(function (w) { return (w.i + w.f) / 2 < dl; }); d.txt = d.leg.pal.map(function (w) { return w.w; }).join(" ") || d.txt; c.txt = c.leg.pal.map(function (w) { return w.w; }).join(" ") || c.txt; } if (c.tipo !== "texto" && c.tipo !== "imagem") d.corte = (c.corte || 0) + (t - c.ini) * vel(c); d.fin = 0; d.trans = null; kfDividir(c, d, t - c.ini); c.dur = Math.round((t - c.ini) * 100) / 100; c.fout = 0; P.clips.push(d); return d; }
  function dividir() { var c = sel(), alvos = c ? [c] : P.clips.filter(function (x) { return T > x.ini + 0.05 && T < x.ini + x.dur - 0.05; });
    var n = 0, ult = null; alvos.forEach(function (x) { var d = dividirEm(x, T); if (d) { n++; ult = d; } });
    if (!n) { aviso("Ponha a agulha em cima de um clipe para dividir", true); return; } if (ult) SEL = ult.id; tudo(); aviso("✂ Dividido" + (n > 1 ? " em " + n + " camadas" : "") + "."); }
  /* ATALHOS DE EDITOR DE MESA (23/11, dono mandou a lista): Ctrl+Shift+K, A / Shift+A, I / O, M, vírgula e ponto, G */
  function dividirTudo() { var n = 0; P.clips.filter(function (x) { return T > x.ini + 0.05 && T < x.ini + x.dur - 0.05; }).forEach(function (x) { if (dividirEm(x, T)) n++; }); if (!n) { aviso("Nenhum take embaixo da agulha", true); return; } tudo(); aviso("✂ Cortado em " + n + " camada" + (n > 1 ? "s" : "")); }
  function daAgulha(dir) { var l = P.clips.filter(function (x) { return dir > 0 ? x.ini + x.dur > T + 0.01 : x.ini < T - 0.01; }); if (!l.length) { aviso(dir > 0 ? "Nada depois da agulha" : "Nada antes da agulha", true); return; }
    GRUPO = l.map(function (x) { return x.id; }); SEL = GRUPO[0]; if (GRUPO.length < 2) GRUPO = []; desenharTL(); desenharProp(); aviso("▭ " + l.length + " take" + (l.length > 1 ? "s" : "") + (dir > 0 ? " da agulha para a frente" : " antes da agulha")); }
  /* TRECHO MARCADO (I / O): é o que TOCA em laço (quando ligado) e o que EXPORTA. Só uma ponta marcada = dali até o fim / do começo até ali. */
  function trecho() { var tt = total(), a = P.entra != null ? lim(P.entra, 0, tt) : 0, b = P.sai != null ? lim(P.sai, 0, tt) : tt; if ((P.entra == null && P.sai == null) || b - a < 0.1) return null; return [a, b]; }
  function limparES() { if (P.entra == null && P.sai == null) { aviso("Nenhum trecho marcado"); return; } delete P.entra; delete P.sai; tudo(); aviso("Trecho limpo: exporta o vídeo inteiro"); }
  function botoesES() { var tr = trecho(), e = $("veMarcaE"), sd = $("veMarcaS"), x = $("veMarcaX"), ex = $("veExportar"); if (e) e.classList.toggle("on", P.entra != null); if (sd) sd.classList.toggle("on", P.sai != null); if (x) x.hidden = P.entra == null && P.sai == null;
    if (ex) { if (!ex.dataset.rot) ex.dataset.rot = ex.textContent; ex.textContent = tr ? ex.dataset.rot + " · TRECHO " + fmtT(tr[1] - tr[0]) : ex.dataset.rot; ex.title = tr ? "Exporta só o trecho marcado: " + fmtT(tr[0]) + " → " + fmtT(tr[1]) : "Exporta o vídeo inteiro"; } }
  function marcarES(q) { var t = Math.round(T * 100) / 100; if (q === "e") { P.entra = t; if (P.sai != null && P.sai <= t) delete P.sai; } else { P.sai = t; if (P.entra != null && P.entra >= t) delete P.entra; } tudo(); aviso(q === "e" ? "⟦ Entrada em " + fmtT(t) : "⟧ Saída em " + fmtT(t)); }
  function marcador() { P.marcas = P.marcas || []; var t = Math.round(T * 100) / 100, i = -1; P.marcas.forEach(function (m, k) { if (Math.abs(m - t) < 0.06) i = k; }); if (i >= 0) { P.marcas.splice(i, 1); tudo(); aviso("Marcador tirado"); } else { P.marcas.push(t); P.marcas.sort(function (a, b) { return a - b; }); tudo(); aviso("◆ Marcador em " + fmtT(t)); } }
  function irMarcador(dir) { var l = (P.marcas || []).slice(); if (P.entra != null) l.push(P.entra); if (P.sai != null) l.push(P.sai); l.sort(function (a, b) { return a - b; }); var al = dir > 0 ? l.filter(function (m) { return m > T + 0.03; })[0] : l.filter(function (m) { return m < T - 0.03; }).pop(); if (al == null) { aviso("Sem marcador para esse lado", true); return; } irPara(al); }
  var ULTMID = null;
  /* vírgula = INSERIR (empurra o que vem depois na camada); ponto = SOBREPOR (cobre o que estiver embaixo) — com a última mídia usada da biblioteca */
  function porUltima(inserir) { var m = MID[ULTMID]; if (!m || m.ruim) { aviso("Toque numa mídia da biblioteca antes (ela vira a mídia da vez)", true); return; }
    var tr = m.tipo === "audio" ? "a1" : "v1", t = Math.round(T * 20) / 20, d = Math.min(m.tipo === "imagem" ? 4 : (m.dur || 4), P.entra != null && P.sai != null && P.sai > P.entra ? P.sai - P.entra : 1e9);
    P.clips.filter(function (x) { return x.trilha === tr; }).forEach(function (x) { dividirEm(x, t); });
    if (inserir) P.clips.forEach(function (x) { if (x.trilha === tr && x.ini >= t - 0.01) x.ini = Math.round((x.ini + d) * 100) / 100; });
    else { P.clips.filter(function (x) { return x.trilha === tr; }).forEach(function (x) { dividirEm(x, t + d); }); P.clips = P.clips.filter(function (x) { return !(x.trilha === tr && x.ini >= t - 0.01 && x.ini + x.dur <= t + d + 0.01); }); }
    var c = addClip(m, tr, t); if (c) { c.trilha = tr; c.ini = t; c.dur = Math.round(Math.min(c.dur, d) * 100) / 100; SEL = c.id; T = t + c.dur; } tudo(); aviso(inserir ? "⇥ Inserido na agulha" : "⤓ Sobreposto na agulha"); }
  function ganhoPedir() { var g = grupo(), l = (g.length ? g : [sel()]).filter(function (x) { return x && temSom(x); }); if (!l.length) { aviso("Escolha um take com som", true); return; }
    var at = l[0].vol == null ? 100 : l[0].vol, db = at > 0 ? Math.round(20 * Math.log10(at / 100) * 10) / 10 : -60, r = prompt("Ganho de áudio em dB (0 = original, −6 = metade, +6 = dobro):", String(db).replace(".", ",")); if (r == null) return;
    var v = parseFloat(String(r).replace(",", ".")); if (isNaN(v)) { aviso("Digite um número em dB", true); return; } v = lim(v, -60, 12); l.forEach(function (x) { x.vol = v <= -60 ? 0 : Math.round(Math.pow(10, v / 20) * 100); }); tudo(); aviso("🔊 Ganho " + (v > 0 ? "+" : "") + String(v).replace(".", ",") + " dB em " + l.length + " take" + (l.length > 1 ? "s" : "")); }
  function duplicar() { var g = grupo(); if (g.length) { var a0 = Math.min.apply(null, g.map(function (x) { return x.ini; })), a1 = Math.max.apply(null, g.map(function (x) { return x.ini + x.dur; })), nv = [];
      g.forEach(function (x) { var d = JSON.parse(JSON.stringify(x)); d.id = uid(); d.ini = Math.round((x.ini + a1 - a0) * 20) / 20; P.clips.push(d); nv.push(d.id); }); GRUPO = nv; SEL = nv[0]; tudo(); aviso("⧉ " + nv.length + " takes duplicados."); return; }
    var c = sel(); if (!c) return; var d = JSON.parse(JSON.stringify(c)); d.id = uid(); d.ini = c.ini + c.dur; P.clips.push(d); SEL = d.id; tudo(); aviso("⧉ Duplicado."); }
  function apagar(juntar) { var g = grupo(); if (g.length) { g.forEach(function (x) { soltarEl(x.id); }); P.clips = P.clips.filter(function (x) { return g.indexOf(x) < 0; }); GRUPO = []; SEL = null; tudo(); aviso("🗑 " + g.length + " takes apagados."); return; }
    var c = sel(); if (!c) return; if (c.trava) { avisoTrava(); return; } soltarEl(c.id); P.clips = P.clips.filter(function (x) { return x !== c; });
    if (juntar) P.clips.forEach(function (x) { if (x.trilha === c.trilha && x.ini >= c.ini + c.dur - 0.01) x.ini = Math.max(0, Math.round((x.ini - c.dur) * 100) / 100); });
    SEL = null; tudo(); aviso(juntar ? "🗑 Apagado e o espaço fechado." : "🗑 Apagado. O espaço ficou vazio, como você pediu."); }
  /* SELEÇÃO DE VÁRIOS TAKES (dono, 23/11): no PC, clicar no vazio da linha do tempo e arrastar abre o LAÇO; Ctrl/Shift + clique põe/tira um take.
     GRUPO = ids; SEL continua sendo "o take dos AJUSTES". Mover, apagar, duplicar e copiar valem para o grupo inteiro. */
  var GRUPO = [];
  function grupo() { GRUPO = GRUPO.filter(function (id) { return P.clips.some(function (x) { return x.id === id; }); }); return GRUPO.length > 1 ? P.clips.filter(function (x) { return GRUPO.indexOf(x.id) >= 0 && !x.trava; }) : []; }
  function limparGrupo() { if (!GRUPO.length) return; GRUPO = []; $("veFaixas").querySelectorAll(".ve-clip.multi").forEach(function (x) { x.classList.remove("multi"); }); }
  function marcarGrupo() { $("veFaixas").querySelectorAll(".ve-clip").forEach(function (x) { x.classList.toggle("multi", GRUPO.length > 1 && GRUPO.indexOf(x.dataset.clip) >= 0); }); }
  var COPIA = null;
  function copiar() { var g = grupo(); if (g.length) { COPIA = JSON.parse(JSON.stringify(g)); aviso(g.length + " takes copiados. Ctrl+V cola na agulha."); return; }
    var c = sel(); if (!c) return false; COPIA = JSON.parse(JSON.stringify(c)); aviso("Copiado. Ctrl+V cola na agulha."); }
  function colar() { if (!COPIA) { aviso("Nada copiado ainda (Ctrl+C num clipe).", true); return; } if (Array.isArray(COPIA)) { var b0 = Math.min.apply(null, COPIA.map(function (x) { return x.ini; })), nv = []; COPIA.forEach(function (x) { var k = JSON.parse(JSON.stringify(x)); k.id = uid(); k.ini = Math.round((T + x.ini - b0) * 20) / 20; P.clips.push(k); nv.push(k.id); }); GRUPO = nv; SEL = nv[0]; tudo(); aviso(nv.length + " takes colados na agulha."); return; }
    var d = JSON.parse(JSON.stringify(COPIA)); d.id = uid(); d.ini = Math.round(T * 20) / 20; P.clips.push(d); SEL = d.id; tudo(); aviso("Colado na agulha."); }
  /* COPIAR E COLAR AJUSTES (atributos) de um take em outro: cada grupo só entra onde faz sentido (som em quem tem som, imagem em quem tem imagem) */
  var ATRIB = null, AT_VIS = ["kf", "kfm", "mescla", "ia", "grade", "op", "esc", "x", "y", "encaixe", "efeito", "efInt", "efs", "nos", "ck", "ckCor", "ckModo", "ckNivel", "ckInt", "ckSuave", "ckLimpa", "ckSombra"], AT_TXT = ["fonte", "tam", "cor", "fundo", "op"], AT_SOM = ["vol", "normG", "ruido", "voz", "hum", "sib", "eco", "eq", "tsom", "rev"], AT_TEMPO = ["fin", "fout"];
  function temSom(c) { return c.tipo === "video" || c.tipo === "audio"; }
  function temImg(c) { return c.tipo === "video" || c.tipo === "imagem"; }
  /* ⟲ REMOVER ATRIBUTOS (24/11, dono: "no vídeo também, no menu do clique com o mouse"): o take volta ao original — sai cor, efeitos, chroma,
     pessoa e fundo, máscara, divisão de tela, transição, rastreio, posição/tamanho/opacidade, entradas suaves e tratamento de som.
     FICAM: o arquivo, o lugar na linha do tempo, os cortes, a velocidade, o texto escrito e o conteúdo do motion. Entra no desfazer. */
  var ATRIB_TIRAR = ["efeito", "efInt", "efs", "grade", "look", "corr", "nos", "ck", "ia", "selm", "tela", "trans", "rastro", "kf", "kfm", "giro", "mescla", "x", "y", "esc", "op", "encaixe", "fin", "fout", "vol", "normG", "ruido", "voz", "hum", "sib", "eco", "eq", "tsom", "rev", "ctl", "anima", "fundo", "cor", "frente", "raio", "velAnel", "fonte", "esp", "giro", "fh", "fv"];
  function temAtrib(c) { return ATRIB_TIRAR.some(function (k) { return c[k] != null && c[k] !== "" && !(k === "esc" && c[k] === 100) && !(k === "op" && c[k] === 100) && !((k === "x" || k === "y") && !c[k]) && !(k === "vol" && c[k] === 100); }); }
  function removerAtrib(lst) { lst = (lst || []).filter(Boolean); if (!lst.length) return; lst.forEach(function (c) { ATRIB_TIRAR.forEach(function (k) { delete c[k]; });
      if (c.tipo === "texto") { c.tam = c.tam || 6; } if (c.tipo === "elemento" || c.tipo === "imagem" || c.tipo === "video") { c.esc = 100; c.op = 100; c.x = 0; c.y = 0; delete c.ex; delete c.ey; } if (c.tipo === "elemento" && String(c.el).indexOf("mo:") === 0) c.cor = "#FFC24A"; });
    tudo(); lst.forEach(function (c) { marcar(c.id); }); aviso("⟲ Atributos removidos" + (lst.length > 1 ? " de " + lst.length + " takes" : "") + " (Ctrl+Z desfaz)"); }
  function copiarAtrib() { var c = sel(); if (!c) return false; ATRIB = JSON.parse(JSON.stringify(c)); aviso("Ajustes copiados. Escolha outro take e use COLAR AJUSTES (Ctrl+Shift+V)."); }
  function colarAtrib() { var c = sel(); if (!c) return false; if (!ATRIB) { aviso("Nenhum ajuste copiado ainda (botão direito no take › Copiar ajustes).", true); return; }
    var ks = AT_TEMPO.slice(), o = ATRIB, oq = [];
    if (temImg(c) && temImg(o)) { ks = ks.concat(AT_VIS); oq.push("imagem"); } if (c.tipo === "texto" && o.tipo === "texto") { ks = ks.concat(AT_TXT); oq.push("texto"); } if (temSom(c) && temSom(o)) { ks = ks.concat(AT_SOM); oq.push("som"); }
    ks.forEach(function (k) { if (o[k] === undefined) delete c[k]; else c[k] = JSON.parse(JSON.stringify(o[k])); }); oq.push("entrada/saída suave");
    tudo(); aviso("Ajustes colados: " + oq.join(", ") + "."); }
  function ligarDesligar() { var c = sel(); if (!c) return false; c.off = c.off ? 0 : 1; tudo(); aviso(c.off ? "🙈 Take escondido: fica na linha do tempo, mas não aparece nem toca." : "Take ativado de novo."); }
  /* APARAR ATÉ A AGULHA (Q = tira o começo, W = tira o fim), como no Premiere/CapCut; fechar = puxa o resto para cá */
  function aparar(lado) { var c = sel(), alvos = c ? [c] : P.clips.filter(function (x) { return T > x.ini + 0.05 && T < x.ini + x.dur - 0.05; }), n = 0;
    alvos.forEach(function (x) { var ini0 = x.ini, d = dividirEm(x, T); if (!d) return; n++; var fora = lado === "ini" ? x : d, fica = lado === "ini" ? d : x;
      if (lado === "ini") { fica.fin = x.fin || 0; fica.trans = x.trans || null; fica.ini = ini0; var corte = Math.round((T - ini0) * 100) / 100; P.clips.forEach(function (y) { if (y !== fica && y !== fora && y.trilha === fica.trilha && y.ini >= T - 0.01) y.ini = Math.max(0, Math.round((y.ini - corte) * 100) / 100); }); }
      soltarEl(fora.id); P.clips = P.clips.filter(function (y) { return y !== fora; }); if (SEL === fora.id || !SEL) SEL = fica.id; });
    if (!n) { aviso("Ponha a agulha no meio de um take para aparar.", true); return; } if (lado === "ini") irPara(alvos[0].ini); tudo(); aviso(lado === "ini" ? "⇤ Começo cortado até a agulha (o resto veio junto)." : "⇥ Fim cortado na agulha."); }
  function abrirSom() { abrirGrupo("ve-som"); }
  function abrirGrupo(chave) { var c = sel(); if (!c) return; if (window.__veVista && __veVista.mostrar) __veVista.mostrar("dir"); var h = document.querySelector('#vePropCorpo [data-seta="' + chave + '"]'); if (h) { var corpo = h.nextElementSibling; if (corpo && !corpo.offsetParent) h.click(); h.scrollIntoView({block: "nearest"}); } }
  /* 23/11 (dono): DURAÇÃO EM SEGUNDOS sem mudar a velocidade — corta o fim do take (ou estica foto/texto). Com vários escolhidos, eles viram uma
     SEQUÊNCIA colada, cada um com a mesma duração; o que vinha depois na mesma camada anda junto (não sobrepõe). Vídeo mais curto que o pedido = usa o que tem. */
  function duracaoTakes(lista, s) { if (!lista.length || !(s > 0)) return; gravarHist(); var curtos = 0, porTr = {};
    lista.forEach(function (c) { (porTr[c.trilha] = porTr[c.trilha] || []).push(c); });
    Object.keys(porTr).forEach(function (tr) { var l = porTr[tr].sort(function (a, b) { return a.ini - b.ini; }), ids = l.map(function (c) { return c.id; }), fimAntes = l[l.length - 1].ini + l[l.length - 1].dur, t0 = l[0].ini;
      l.forEach(function (c, i) { var d = Math.min(s, maxDur(c)); if (d < s - 0.01) curtos++; c.dur = Math.round(d * 100) / 100; if (l.length > 1) { c.ini = Math.round(t0 * 1000) / 1000; t0 += c.dur; } });
      var fimNovo = l.length > 1 ? t0 : l[0].ini + l[0].dur, dl = fimNovo - fimAntes;
      if (Math.abs(dl) > 0.001) P.clips.forEach(function (c) { if (c.trilha === tr && ids.indexOf(c.id) < 0 && c.ini >= fimAntes - 0.001) c.ini = Math.max(0, Math.round((c.ini + dl) * 1000) / 1000); }); });
    tudo(); aviso("⏱ " + (lista.length > 1 ? lista.length + " takes em sequência de " : "Take com ") + String(s).replace(".", ",") + " s" + (curtos ? " · " + curtos + " mais curto(s): usei o que tinha" : "")); }
  function pedirDuracao(lista) { var v = prompt("Duração de cada take, em segundos (a velocidade não muda):", "4"); if (v == null) return; var s = parseFloat(String(v).replace(",", ".")); if (s > 0) duracaoTakes(lista, Math.min(600, s)); else aviso("Escreva um número de segundos.", true); }
  /* 23/11 (dono): EXCLUIR A CAMADA pelo botão direito no vazio dela (com os takes, se houver, depois de confirmar); os números da família se fecham. */
  function excluirCamada(tr) { var f = fam(tr), n = numTr(tr), cs = P.clips.filter(function (c) { return c.trilha === tr; });
    if (cs.length && !confirm("Esta camada tem " + cs.length + " take(s). Excluir a camada com eles?")) return; gravarHist();
    cs.forEach(function (c) { soltarEl(c.id); }); P.clips = P.clips.filter(function (c) { return c.trilha !== tr; });
    if (P.trExtra) P.trExtra = P.trExtra.filter(function (t) { return t !== tr; }); if (P.pilha) P.pilha = P.pilha.filter(function (t) { return t !== tr; });
    if (P.mudas) delete P.mudas[tr]; if (P.alt) delete P.alt[tr]; renumFam(f, n + 1, -1); if (SEL && !P.clips.some(function (c) { return c.id === SEL; })) SEL = null;
    tudo(); aviso("🗑 Camada excluída"); }
  function maxDur(c) { var m = MID[c.mid]; return c.tipo === "video" || c.tipo === "audio" ? Math.max(0.2, ((m ? m.dur : c.dur) - (c.corte || 0)) / vel(c)) : 600; }
  /* 17/12 (auditoria, dono: "sim"): a velocidade muda a duração do take; os takes SEGUINTES da mesma camada andam junto (como no CONGELAR),
     senão 0,5× ficava por baixo do take seguinte e 2× deixava buraco preto. Take de vídeo/foto: anda tudo o que começa depois dele, em todas as camadas. */
  function mudarVel(c, v) { var a = vel(c), fim0 = c.ini + c.dur; c.vel = v; c.dur = Math.round(Math.min(c.dur * a / v, maxDur(c)) * 100) / 100;
    var d = Math.round((c.ini + c.dur - fim0) * 100) / 100, n = 0;
    var tudoJunto = fam(c.trilha) === "v";   /* dono 17/12: "empurra/puxa o resto da linha do tempo (sem sobrepor e sem buraco)"; take de som mexe só na camada dele */
    if (d) P.clips.forEach(function (x) { if (x !== c && (tudoJunto || x.trilha === c.trilha) && x.ini >= fim0 - 0.01) { x.ini = Math.max(0, Math.round((x.ini + d) * 100) / 100); n++; } });
    tudo(); aviso("Velocidade " + String(v).replace(".", ",") + "×" + (v < 1 ? " (câmera lenta)" : v > 1 ? " (acelerado)" : "") + (n ? ". Os takes seguintes andaram junto." : ".")); }
  /* 17/12 GRAVAR NARRAÇÃO (auditoria: CapCut, InShot, VN, Clipchamp e Premiere gravam a voz direto na linha do tempo; dono: "faça os recursos novos").
     Grava a partir da agulha com o vídeo tocando junto (mudo, a não ser que a pessoa ligue "ouvir"); o som vira um take de FALA numa camada de som livre. */
  var NARR = null;
  function narrFechar() { if (!NARR) return; try { NARR.st && NARR.st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} if (NARR.g0 != null && MESTRE) MESTRE.gain.value = NARR.g0; clearInterval(NARR.tm); clearInterval(NARR.cd); var d = $("veNarra"); if (d) d.remove(); NARR = null; }
  function narrar() { if (NARR) return; if (TOCANDO) parar();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { aviso("Este aparelho não deixa gravar o microfone aqui.", true); return; }
    var d = document.createElement("div"); d.id = "veNarra"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Gravar narração");
    d.style.cssText = "position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);transform:translateX(-50%);z-index:9000;width:min(360px,calc(100vw - 24px));padding:14px;border-radius:16px;background:var(--m-cartao,#161a22);color:var(--m-texto,#fff);border:1px solid var(--m-linha,#2a2f3a);box-shadow:0 10px 40px rgba(0,0,0,.5);font:14px/1.35 inherit";
    d.innerHTML = '<b style="letter-spacing:.06em">🎙 NARRAÇÃO</b><p style="margin:6px 0 10px;color:var(--m-texto2,#aab)">Grava a partir da agulha (' + fmtT(T) + '). O vídeo toca junto, sem som.</p>' +
      '<label style="display:flex;gap:8px;align-items:center;margin-bottom:12px"><input type="checkbox" id="veNarraOuvir"> Ouvir o vídeo enquanto grava (use fone)</label>' +
      '<div style="display:flex;gap:8px"><button type="button" class="ve-bt pri" id="veNarraBt" style="flex:1">● GRAVAR</button><button type="button" class="ve-bt" id="veNarraX">CANCELAR</button></div>';
    document.body.appendChild(d); NARR = {fase: "pronto"};
    $("veNarraX").onclick = function () { var era = NARR && NARR.fase === "gravando"; if (NARR && NARR.mr && NARR.mr.state !== "inactive") { NARR.descarta = 1; try { NARR.mr.stop(); } catch (e) {} } if (TOCANDO) parar(); narrFechar(); if (era) aviso("Narração cancelada."); };
    $("veNarraBt").onclick = async function () { var b = this; if (!NARR) return;
      if (NARR.fase === "gravando") { b.disabled = true; NARR.fase = "parando"; try { NARR.mr.stop(); } catch (e) { narrFechar(); } return; }
      if (NARR.fase !== "pronto") return; NARR.fase = "pedindo"; b.textContent = "Liberando o microfone…";
      try { NARR.st = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}}); }
      catch (e) { narrFechar(); aviso(e && e.name === "NotAllowedError" ? "Microfone bloqueado. Libere nas permissões do aparelho." : "Não achei um microfone neste aparelho.", true); return; }
      var mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"].filter(function (x) { try { return MediaRecorder.isTypeSupported(x); } catch (e) { return false; } })[0] || "";
      var n = 3; NARR.fase = "contando"; b.textContent = "Começa em " + n + "…";
      NARR.cd = setInterval(function () { if (!NARR) return; n--; if (n > 0) { b.textContent = "Começa em " + n + "…"; return; } clearInterval(NARR.cd);
        var ch = [], mr; try { mr = new MediaRecorder(NARR.st, mime ? {mimeType: mime} : undefined); } catch (e) { narrFechar(); aviso("Este aparelho não conseguiu gravar o som.", true); return; }
        NARR.mr = mr; NARR.t0 = T; mr.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
        mr.onstop = async function () { var nr = NARR; if (!nr) return; var dur = Math.round((performance.now() - nr.w0) / 10) / 100, t0 = nr.t0, desc = nr.descarta; if (TOCANDO) parar(); narrFechar();
          if (desc) return; if (dur < 0.4 || !ch.length) { aviso("Gravação curta demais — tente de novo.", true); return; }
          var blob = new Blob(ch, {type: (mr.mimeType || mime || "audio/webm").split(";")[0]}), k = P.clips.filter(function (x) { return x.narr; }).length + 1;
          var m = await porMidia(blob, "Narração " + k, "audio", null, dur); m.som = "fala";
          var c = addClip(m, "a1", t0); if (c) { c.narr = 1; c.tsom = "fala"; c.dur = dur; SEL = c.id; tudo(); } irPara(t0); aviso("🎙 Narração de " + fmtT(dur) + " na linha do tempo."); };
        mr.start(250); NARR.w0 = performance.now(); NARR.fase = "gravando"; b.textContent = "■ PARAR  0:00,0"; b.style.background = "var(--m-erro)"; tocar();
        if (!$("veNarraOuvir").checked) { audioCtx(); if (MESTRE) { NARR.g0 = MESTRE.gain.value; MESTRE.gain.value = 0; } }   /* depois do tocar(): ele pode criar/ajustar o volume geral */
        NARR.tm = setInterval(function () { if (!NARR || NARR.fase !== "gravando") return; var s2 = (performance.now() - NARR.w0) / 1000; b.textContent = "■ PARAR  " + fmtT(s2); if (s2 > 600) b.click(); }, 200); }, 1000); }; }
  /* 17/12 REVERSO (auditoria: CapCut, InShot, VN e Clipchamp tocam o take ao contrário; dono: "faça os recursos novos").
     Faz, no aparelho, uma cópia do TRECHO usado do take com os quadros de trás para a frente (e o som invertido) e troca a mídia do take por ela.
     De novo = volta ao original (c.inv guarda a mídia e o corte de antes). Até 60 s de trecho. */
  var INVF = false;
  /* REFAZER (17/12): base comum do reverso e da curva de velocidade. Lê o trecho [a,b] do take quadro a quadro, monta um MP4 novo
     (o.tFonte(seg) diz de que segundo da fonte vem cada instante da saída; o.som(L,sr,i0) devolve o som já transformado) e devolve a mídia nova. */
  async function refazer(c, o) { var m = MID[c.mid];
    if (!window.VideoEncoder || !window.VideoFrame || !window.BWReelsCelular || !BWReelsCelular._mp4 || !window.BWProxy) throw new Error("este navegador não faz (use o Chrome atualizado)");
    var a = o.a, b = o.b, dur = o.dur, id = c.id, v = document.createElement("video"), url = URL.createObjectURL(m.blob), fps = 30, N = Math.max(1, Math.round(dur * fps));
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.style.cssText = "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1"; document.body.appendChild(v); v.src = url;
    var fim = function () { try { v.removeAttribute("src"); v.load(); v.remove(); } catch (e) {} URL.revokeObjectURL(url); };
    var espera = function (ev, ms) { return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error("demorou")); }, ms); v.addEventListener(ev, function f() { v.removeEventListener(ev, f); clearTimeout(t); ok(); }); }); };
    try { aviso("⏳ Preparando " + o.rot + "…");
      if (!(v.readyState >= 1)) await espera("loadedmetadata", 20000); if (!v.videoWidth) throw new Error("o navegador não abriu o vídeo");
      var W0 = v.videoWidth, H0 = v.videoHeight, k = Math.min(1, 1080 / Math.min(W0, H0)), ow = Math.max(2, Math.round(W0 * k / 2) * 2), oh = Math.max(2, Math.round(H0 * k / 2) * 2);
      var cfg = await BWReelsCelular.configVideo(ow, oh, fps); if (!cfg) throw new Error("este aparelho não comprime " + ow + "×" + oh); cfg.bitrate = Math.round(Math.max(3e6, Math.min(14e6, 8e6 * ow * oh / (1920 * 1080))));
      var am = [], avcC = null, er = null, enc = new VideoEncoder({output: function (ch, meta) { if (meta && meta.decoderConfig && meta.decoderConfig.description) avcC = meta.decoderConfig.description; var d = new Uint8Array(ch.byteLength); ch.copyTo(d); am.push({dados: d, ts: ch.timestamp, chave: ch.type === "key"}); }, error: function (x) { er = x; }});
      enc.configure(cfg); var kc = document.createElement("canvas"); kc.width = ow; kc.height = oh; var kx = kc.getContext("2d"), ultP = -1, tAnt = -1;
      for (var j = 0; j < N; j++) { if (er) throw er; if (!P.clips.some(function (x) { return x.id === id; })) throw new Error("o take saiu da linha do tempo");
        var t = Math.min(b - 0.001, Math.max(a, o.tFonte((j + 0.5) / fps)));
        if (Math.abs(t - tAnt) > 0.004) { v.currentTime = t; await espera("seeked", 8000); tAnt = t; }
        if (o.desenhar) o.desenhar(kx, v, ow, oh, t); else kx.drawImage(v, 0, 0, ow, oh); var vf = new VideoFrame(kc, {timestamp: Math.round(j * 1e6 / fps)}); enc.encode(vf, {keyFrame: j % 15 === 0}); vf.close();
        while (enc.encodeQueueSize > 6) await new Promise(function (ok) { setTimeout(ok, 5); });
        var pc = Math.floor(j / N * 90); if (pc >= ultP + 5) { ultP = pc; aviso("⏳ Fazendo " + o.rot + ": " + pc + "%"); } }
      await enc.flush(); enc.close(); if (er) throw er; if (!avcC || !am.length) throw new Error("o navegador não entregou o vídeo");
      am.sort(function (x, y) { return x.ts - y.ts; }); am.forEach(function (x) { x.dur = Math.round(90000 / fps); });
      var trilhas = [{tipo: "v", escala: 90000, w: ow, h: oh, amostras: am, stsd: BWReelsCelular._stsdVideo(ow, oh, avcC)}];
      aviso("⏳ Fazendo " + o.rot + ": som");
      try { var so = await BWProxy._lerSom(m.blob, {}); if (so && so.L) { var i0 = Math.max(0, Math.floor(a * so.sr)), i1 = Math.min(so.L.length, Math.ceil(b * so.sr));
        var L = o.som(so.L.subarray(i0, i1), so.sr), R = o.som((so.R || so.L).subarray(i0, i1), so.sr);
        var ta = await BWProxy._somAac({L: L, R: R, sr: so.sr}); if (ta) trilhas.push(ta); } } catch (e) {}
      var saida = BWReelsCelular._mp4(trilhas, Math.round(dur * 1000)); fim();
      var nm = await porMidia(saida, String(m.nome || "take").replace(/\.[^.]+$/, "").slice(0, 40) + " (" + o.sufixo + ")", "video", null, dur);
      return {m: nm, som: trilhas.length > 1};
    } catch (e) { fim(); throw e; }
  }
  /* REVERSO (17/12, pedido do dono "faça os recursos novos"). De novo = volta ao original (c.inv guarda a mídia e o corte de antes). Até 60 s de trecho. */
  async function inverter() { var c = sel(); if (!c || c.tipo !== "video") { aviso("Escolha um take de VÍDEO para tocar ao contrário.", true); return; } if (c.trava) { avisoTrava(); return; }
    if (c.inv) { soltarEl(c.id); c.mid = c.inv.mid; c.corte = c.inv.corte; delete c.inv; tudo(); aviso("⇄ O take voltou a tocar para a frente."); return; }
    if (c.curva) { aviso("Tire a curva de velocidade antes de inverter o take.", true); return; }
    if (INVF) { aviso("Já estou refazendo um take — espere terminar.", true); return; }
    var m = MID[c.mid]; if (!m || !m.blob) { aviso("A mídia deste take ainda não está pronta.", true); return; }
    var a = c.corte || 0, b = Math.min(m.dur || 0, a + c.dur * vel(c)), dur = Math.round((b - a) * 1000) / 1000; if (!(dur > 0.1)) return;
    if (dur > 60) { aviso("Reverso: até 60 s. Divida o take e inverta o pedaço.", true); return; }
    if (TOCANDO) parar(); INVF = true; var id = c.id;
    try { var r = await refazer(c, {rot: "o reverso", sufixo: "reverso", a: a, b: b, dur: dur, tFonte: function (s) { return b - s; }, som: function (x) { return x.slice().reverse(); }});
      var c2 = P.clips.filter(function (x) { return x.id === id; })[0]; if (!c2) return;
      soltarEl(c2.id); c2.inv = {mid: c2.mid, corte: c2.corte || 0}; c2.mid = r.m.id; c2.corte = 0; SEL = c2.id; desenharLib(); tudo(); aviso("⇄ Pronto: o take toca ao contrário" + (r.som ? "." : " (sem som)."));
    } catch (e) { aviso("Não deu para fazer o reverso: " + String(e && e.message || e).slice(0, 40), true); } finally { INVF = false; }
  }
  /* CURVA DE VELOCIDADE (17/12, como a "curva" do CapCut e o speed ramp do Premiere): a velocidade muda DENTRO do take.
     Pontos [posição no trecho 0..1, velocidade]; entre eles a velocidade vai mudando aos poucos. O take é refeito no aparelho com a curva
     (imagem e som acompanham; o som muda de tom junto, como fita) e os takes seguintes andam junto. De novo em "Sem curva" = volta ao original. */
  var CURVAS = [
    {id: "heroi", rot: "Herói", dica: "normal, câmera lenta no meio, normal", p: [[0, 1], [0.35, 1], [0.45, 0.3], [0.6, 0.3], [0.7, 1], [1, 1]]},
    {id: "montagem", rot: "Montagem", dica: "rápido, lento no meio, rápido", p: [[0, 2.5], [0.3, 2.5], [0.42, 0.5], [0.58, 0.5], [0.7, 2.5], [1, 2.5]]},
    {id: "bala", rot: "Bala", dica: "lento, dispara no meio, lento", p: [[0, 0.4], [0.3, 0.6], [0.5, 4], [0.7, 0.6], [1, 0.4]]},
    {id: "acelerar", rot: "Acelerar", dica: "começa lento e termina rápido", p: [[0, 0.5], [1, 3]]},
    {id: "frear", rot: "Frear", dica: "começa rápido e termina lento", p: [[0, 3], [1, 0.4]]}
  ];
  function curvaV(p, u) { for (var i = 1; i < p.length; i++) if (u <= p[i][0]) { var q = p[i - 1], r = p[i], f = (u - q[0]) / Math.max(1e-6, r[0] - q[0]); return q[1] + (r[1] - q[1]) * f; } return p[p.length - 1][1]; }
  /* tabela: para cada pedacinho do trecho da fonte, quanto tempo de saída ele ocupa (L·du / v). Devolve a duração e a função saída→fonte. */
  function curvaTabela(p, L) { var n = 2000, tt = new Float64Array(n + 1); for (var i = 1; i <= n; i++) { var u = (i - 0.5) / n; tt[i] = tt[i - 1] + L / n / Math.max(0.05, curvaV(p, u)); }
    var D = tt[n]; return {dur: D, fonte: function (t) { if (t <= 0) return 0; if (t >= D) return L; var lo = 0, hi = n; while (hi - lo > 1) { var mi = (lo + hi) >> 1; if (tt[mi] <= t) lo = mi; else hi = mi; } return (lo + (t - tt[lo]) / Math.max(1e-9, tt[hi] - tt[lo])) / n * L; }}; }
  function andarDepois(c, fim0, d) { var n = 0, junto = fam(c.trilha) === "v"; if (d) P.clips.forEach(function (x) { if (x !== c && (junto || x.trilha === c.trilha) && x.ini >= fim0 - 0.01) { x.ini = Math.max(0, Math.round((x.ini + d) * 100) / 100); n++; } }); return n; }
  async function curvaVel(qual) { var c = sel(); if (!c || c.tipo !== "video") { aviso("Escolha um take de VÍDEO para a curva de velocidade.", true); return; } if (c.trava) { avisoTrava(); return; }
    var fim0, d;
    if (c.curva) { if (INVF) return; soltarEl(c.id); var k0 = c.curva; fim0 = c.ini + c.dur; c.mid = k0.mid; c.corte = k0.corte; c.vel = k0.vel; c.dur = k0.dur; delete c.curva;
      d = Math.round((c.ini + c.dur - fim0) * 100) / 100; andarDepois(c, fim0, d);
      if (!qual || qual === k0.id) { tudo(); aviso("A curva saiu: o take voltou à velocidade de antes."); return; } }
    if (!qual) { aviso("Este take não tem curva de velocidade."); return; }
    var cv = CURVAS.filter(function (x) { return x.id === qual; })[0]; if (!cv) return;
    if (INVF) { aviso("Já estou refazendo um take — espere terminar.", true); return; }
    var m = MID[c.mid]; if (!m || !m.blob) { aviso("A mídia deste take ainda não está pronta.", true); return; }
    var a = c.corte || 0, b = Math.min(m.dur || 0, a + c.dur * vel(c)), L = Math.round((b - a) * 1000) / 1000; if (!(L > 0.3)) { aviso("Take curto demais para a curva.", true); return; }
    if (L > 60) { aviso("Curva: até 60 s de take. Divida o take e aplique no pedaço.", true); return; }
    var tb = curvaTabela(cv.p, L), D = Math.round(tb.dur * 1000) / 1000;
    if (TOCANDO) parar(); INVF = true; var id = c.id;
    try { var r = await refazer(c, {rot: "a curva", sufixo: "curva " + cv.rot.toLowerCase(), a: a, b: b, dur: D, tFonte: function (s) { return a + tb.fonte(s); },
        som: function (x, sr) { var n = Math.max(1, Math.round(D * sr)), y = new Float32Array(n); for (var i = 0; i < n; i++) { var f = tb.fonte(i / sr) * sr, i0 = Math.floor(f), q = f - i0; y[i] = i0 + 1 < x.length ? x[i0] * (1 - q) + x[i0 + 1] * q : (x[x.length - 1] || 0); } return y; }});
      var c2 = P.clips.filter(function (x) { return x.id === id; })[0]; if (!c2) return;
      soltarEl(c2.id); fim0 = c2.ini + c2.dur; c2.curva = {id: cv.id, mid: c2.mid, corte: c2.corte || 0, vel: vel(c2), dur: c2.dur}; c2.mid = r.m.id; c2.corte = 0; c2.vel = 1; c2.dur = Math.round(D * 100) / 100;
      d = Math.round((c2.ini + c2.dur - fim0) * 100) / 100; var n = andarDepois(c2, fim0, d);
      SEL = c2.id; desenharLib(); tudo(); aviso("〰 Curva " + cv.rot + " pronta" + (n ? ". Os takes seguintes andaram junto." : "."));
    } catch (e) { tudo(); aviso("Não deu para fazer a curva: " + String(e && e.message || e).slice(0, 40), true); } finally { INVF = false; }
  }
  /* BATIDAS DA MÚSICA (17/12, como o "Beat" do CapCut e os marcadores de batida do Premiere): ouve a música no aparelho e marca as batidas
     (pontinhos na música, na linha do tempo). Os takes GRUDAM nas batidas ao arrastar e ao esticar, e ENCAIXAR corta os takes da camada
     principal para trocar a cada 1, 2 ou 4 batidas. c.bat = segundos DA FONTE (andam junto com o take, cortes e velocidade). */
  function acharBatidas(L, R, sr, a, b) { var hop = Math.round(sr / 93.75), i0 = Math.max(0, Math.floor(a * sr)), i1 = Math.min(L.length, Math.floor(b * sr)), n = Math.floor((i1 - i0) / hop);
    if (n < 200) return null; var eB = new Float32Array(n), eT = new Float32Array(n), lp = 0, kB = 1 - Math.exp(-2 * Math.PI * 180 / sr);
    for (var f = 0; f < n; f++) { var sB = 0, sT = 0, o = i0 + f * hop; for (var i = 0; i < hop; i++) { var x = (L[o + i] + R[o + i]) * 0.5; lp += kB * (x - lp); sB += lp * lp; sT += x * x; } eB[f] = Math.log(1e-7 + sB); eT[f] = Math.log(1e-7 + sT); }
    var on = new Float32Array(n); for (f = 1; f < n; f++) on[f] = Math.max(0, eB[f] - eB[f - 1]) * 1.4 + Math.max(0, eT[f] - eT[f - 1]);
    var m = 0; for (f = 0; f < n; f++) m += on[f]; m /= n; for (f = 0; f < n; f++) on[f] = Math.max(0, on[f] - m);
    var fps = sr / hop, lo = Math.floor(fps * 60 / 180), hi = Math.ceil(fps * 60 / 70), melhor = -1, lag = 0, ac = [];
    for (var l = lo; l <= hi; l++) { var sm = 0; for (f = l; f < n; f++) sm += on[f] * on[f - l]; var bpm = 60 * fps / l, w = Math.exp(-0.5 * Math.pow(Math.log2(bpm / 120) / 0.9, 2)); ac[l] = sm; if (sm * w > melhor) { melhor = sm * w; lag = l; } }
    if (!(melhor > 0)) return null; var y0 = ac[lag - 1] || ac[lag], y2 = ac[lag + 1] || ac[lag], den = y0 - 2 * ac[lag] + y2, per = lag + (den < 0 ? 0.5 * (y0 - y2) / den : 0);
    var fase = 0, mf = -1; for (var ph = 0; ph < per; ph += 0.5) { var sc = 0; for (var t = ph; t < n; t += per) sc += on[Math.round(t)] || 0; if (sc > mf) { mf = sc; fase = ph; } }
    var out = []; for (t = fase; t < n; t += per) { var c0 = Math.round(t), bm = c0, bv = -1; for (var d = -2; d <= 2; d++) { var v2 = on[c0 + d] || 0; if (v2 > bv) { bv = v2; bm = c0 + d; } } out.push(Math.round((a + bm / fps) * 1000) / 1000); }
    return {bat: out, bpm: Math.round(60 * fps / per)}; }
  function batTL(c) { var v = vel(c), k = c.corte || 0, f = c.ini + c.dur; return (c.bat || []).map(function (x) { return Math.round((c.ini + (x - k) / v) * 1000) / 1000; }).filter(function (t) { return t >= c.ini - 0.001 && t <= f + 0.001; }); }
  function todasBat(menos) { var l = []; P.clips.forEach(function (c) { if (c.bat && c !== menos) l = l.concat(batTL(c)); }); return l.sort(function (a, b) { return a - b; }); }
  function grudaBat(t, menos) { var l = todasBat(menos), lim0 = 10 / Math.max(1, PPS), best = t, bd = lim0; l.forEach(function (x) { var d = Math.abs(x - t); if (d < bd) { bd = d; best = x; } }); return best; }
  var BATF = false;
  async function batidas() { var c = sel(); if (!c || c.tipo !== "audio") { aviso("Escolha a MÚSICA (um take de áudio) para marcar as batidas.", true); return; }
    if (c.bat) { delete c.bat; delete c.bpm; tudo(); aviso("Batidas tiradas desta música."); return; }
    var m = MID[c.mid]; if (!m || !m.blob || !window.BWProxy) { aviso("A música ainda não está pronta.", true); return; } if (BATF) return;
    BATF = true; var id = c.id; aviso("♪ Ouvindo a música para achar as batidas…");
    try { var so = await BWProxy._lerSom(m.blob, {}); if (!so || !so.L) throw new Error("não consegui ler o som");
      var r = acharBatidas(so.L, so.R || so.L, so.sr, 0, so.L.length / so.sr); if (!r || r.bat.length < 4) throw new Error("não achei um ritmo firme");
      var c2 = P.clips.filter(function (x) { return x.id === id; })[0]; if (!c2) return; c2.bat = r.bat; c2.bpm = r.bpm; SEL = c2.id; tudo();
      aviso("♪ " + batTL(c2).length + " batidas marcadas (" + r.bpm + " por minuto). Os takes grudam nelas.");
    } catch (e) { aviso("Batidas: " + String(e && e.message || e).slice(0, 60), true); } finally { BATF = false; } }
  function encaixarBatidas(cada) { var c = sel(); if (!c || !c.bat) { aviso("Marque as batidas da música primeiro.", true); return; } cada = cada || c.batN || 2; c.batN = cada;
    var B = batTL(c); if (B.length < 2) { aviso("Poucas batidas nesta parte da música.", true); return; }
    var lista = P.clips.filter(function (x) { return x.trilha === "v1" && (x.tipo === "video" || x.tipo === "imagem") && !x.trava; }).sort(function (a, b) { return a.ini - b.ini; });
    if (!lista.length) { aviso("Não há takes na camada principal para encaixar.", true); return; }
    var cur = lista[0].ini, i = 0, n = 0; while (i < B.length && B[i] < cur - 0.05) i++;   /* o 1º take fica onde está (sem tela preta no começo) e termina numa batida */
    var G = []; for (var j = i; j < B.length; j += cada) G.push(B[j]);
    var r2 = function (v) { return Math.round(v * 100) / 100; };   /* a linha do tempo guarda centésimos: início e fim arredondados juntos = sem fresta */
    lista.forEach(function (x) { x.ini = r2(cur); var mx = maxDur(x), fim = G.filter(function (g) { return g > cur + 0.35 && g <= cur + mx + 0.001; })[0];
      if (fim != null) { x.dur = r2(r2(fim) - x.ini); n++; } else x.dur = r2(Math.min(x.dur, mx)); cur = r2(x.ini + x.dur); });
    tudo(); aviso("♪ " + n + " take" + (n === 1 ? "" : "s") + " encaixado" + (n === 1 ? "" : "s") + " nas batidas (troca a cada " + cada + ")."); }
  /* REENQUADRAR SOZINHO (17/12, como o "Auto reframe" do Premiere e o "Reenquadrar" do CapCut): take mais largo (ou mais alto) que o formato
     do vídeo — ex.: 16:9 num Reels 9:16 — ganha pontos de MOVIMENTO (c.kf.x / c.kf.y, editáveis em Movimento) que mantêm no centro:
       · PESSOA: a cabeça, pelo modelo de corpo do MediaPipe (BWRastreio, no aparelho; baixa o modelo uma vez);
       · MOVIMENTO: o que mais se mexe na cena (diferença entre quadros, sem baixar nada) — serve para objeto, carro, bola, animal.
     O caminho é suavizado (~1 s) para a câmera não tremer. c.reenq guarda o Movimento e a posição de antes: TIRAR volta tudo. */
  var REQF = false;
  function folgaReq(c, fw, fh) { var W = cv.width, H = cv.height, s = (c.encaixe === "caber" ? Math.min : Math.max)(W / fw, H / fh) * (c.esc || 100) / 100, w = fw * s * (c.ex || 100) / 100, h = fh * s * (c.ey || 100) / 100;
    return {w: w, h: h, W: W, H: H, fx: Math.max(0, (w - W) / 2 / W * 100), fy: Math.max(0, (h - H) / 2 / H * 100)}; }
  async function caminhoMov(m, a, b, aoAndar) { var v = document.createElement("video"), url = URL.createObjectURL(m.blob), passo = 1 / 6, out = [];
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.style.cssText = "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1"; document.body.appendChild(v); v.src = url;
    var espera = function (ev, ms) { return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error("demorou")); }, ms); v.addEventListener(ev, function f() { v.removeEventListener(ev, f); clearTimeout(t); ok(); }); }); };
    try { if (!(v.readyState >= 1)) await espera("loadedmetadata", 20000); if (!v.videoWidth) throw new Error("o navegador não abriu o vídeo");
      var fw = v.videoWidth, fh = v.videoHeight, kw = 96, kh = Math.max(8, Math.round(96 * fh / fw)), k = document.createElement("canvas"); k.width = kw; k.height = kh; var kx = k.getContext("2d", {willReadFrequently: true}), ant = null, n = Math.max(2, Math.ceil((b - a) / passo));
      for (var i = 0; i <= n; i++) { var t = Math.min(b - 0.02, a + i * passo); v.currentTime = t; await espera("seeked", 8000); kx.drawImage(v, 0, 0, kw, kh);
        var d = kx.getImageData(0, 0, kw, kh).data, g = new Float32Array(kw * kh); for (var j = 0; j < g.length; j++) g[j] = d[j * 4] * 0.3 + d[j * 4 + 1] * 0.59 + d[j * 4 + 2] * 0.11;
        if (ant) { var sx = 0, sy = 0, sw = 0; for (var y = 0; y < kh; y++) for (var x = 0; x < kw; x++) { var q = Math.abs(g[y * kw + x] - ant[y * kw + x]); if (q > 16) { sx += x * q; sy += y * q; sw += q; } }
          out.push(sw > 400 ? {tm: t, fx: (sx / sw + 0.5) / kw, fy: (sy / sw + 0.5) / kh} : {tm: t}); } else out.push({tm: t});
        ant = g; if (aoAndar) aoAndar(i / n); }
      return {fw: fw, fh: fh, pts: out};
    } finally { try { v.removeAttribute("src"); v.load(); v.remove(); } catch (e) {} URL.revokeObjectURL(url); } }
  async function reenquadrar(modo) { var c = sel(); if (!c || c.tipo !== "video") { aviso("Escolha um take de VÍDEO para reenquadrar.", true); return; } if (c.trava) { avisoTrava(); return; }
    if (modo === "tirar") { if (!c.reenq) { aviso("Este take não foi reenquadrado."); return; } var o = c.reenq; c.kf = o.kf ? JSON.parse(o.kf) : undefined; if (!c.kf) delete c.kf; c.x = o.x; c.y = o.y; delete c.reenq; tudo(); aviso("O reenquadre saiu: o take voltou como estava."); return; }
    if (REQF) { aviso("Já estou reenquadrando — espere terminar.", true); return; }
    var m = MID[c.mid]; if (!m || !m.blob) { aviso("A mídia deste take ainda não está pronta.", true); return; }
    var a = c.corte || 0, b = Math.min(m.dur || 0, a + c.dur * vel(c)); if (!(b - a > 0.3)) return; if (b - a > 180) { aviso("Reenquadrar: até 3 min de take. Divida o take e faça por partes.", true); return; }
    if (TOCANDO) parar(); REQF = true; var id = c.id, pts = null, fw = 0, fh = 0, usou = modo;
    try {
      if (modo === "pessoa") { if (!window.BWRastreio) throw new Error("o seguidor de pessoa não carregou"); aviso("⏳ Procurando a pessoa no take…");
        var r = await BWRastreio.analisar(m, {modo: "corpo", ponto: "cabeca", fps: 5, aoAndar: function (p) { aviso("⏳ Reenquadrando: " + Math.round(p * 100) + "%"); }});
        var bons = (r.pts || []).filter(function (q) { return q && q[3]; }).length; if (!r.pts || bons < r.pts.length * 0.3) throw new Error("não achei uma pessoa na maior parte do take");
        fw = r.fw; fh = r.fh; pts = []; for (var t = a; t <= b + 0.001; t += 1 / 6) { var e = BWRastreio.em(r, t, true); pts.push(e ? {tm: t, fx: e.x, fy: Math.min(1, e.y + 0.15)} : {tm: t}); } }
      else { usou = "movimento"; aviso("⏳ Procurando o que se mexe no take…"); var rm = await caminhoMov(m, a, b, function (p) { aviso("⏳ Reenquadrando: " + Math.round(p * 100) + "%"); }); fw = rm.fw; fh = rm.fh; pts = rm.pts; }
      var bons2 = pts.filter(function (q) { return q.fx != null; }); if (!bons2.length) throw new Error(usou === "movimento" ? "nada se mexe neste take" : "não achei a pessoa");
      var ult = bons2[0]; pts.forEach(function (q) { if (q.fx == null) { q.fx = ult.fx; q.fy = ult.fy; } else ult = q; });   /* quadro sem nada = fica onde estava */
      var c2 = P.clips.filter(function (x) { return x.id === id; })[0]; if (!c2) return; var fg = folgaReq(c2, fw, fh);
      if (fg.fx < 0.5 && fg.fy < 0.5) { aviso("O take já cabe inteiro neste formato — não há o que reenquadrar.", true); return; }
      var raio = 3, lx = [], ly = []; pts.forEach(function (q, i) { var sx = 0, sy = 0, n2 = 0; for (var j = Math.max(0, i - raio); j <= Math.min(pts.length - 1, i + raio); j++) { sx += pts[j].fx; sy += pts[j].fy; n2++; } lx.push(sx / n2); ly.push(sy / n2); });
      var kfx = [], kfy = [], v0 = vel(c2), passoK = 0.5;
      for (var rel = 0; rel <= c2.dur + 0.001; rel += passoK) { var tm = a + Math.min(rel, c2.dur) * v0, ii = lim(Math.round((tm - pts[0].tm) * 6), 0, pts.length - 1), rr = Math.round(Math.min(rel, c2.dur) * 100) / 100;
        if (fg.fx >= 0.5) kfx.push({t: rr, v: Math.round(lim(fg.w * (0.5 - lx[ii]) / fg.W * 100, -fg.fx, fg.fx) * 10) / 10, e: "linear"});
        if (fg.fy >= 0.5) kfy.push({t: rr, v: Math.round(lim(fg.h * (0.5 - ly[ii]) / fg.H * 100, -fg.fy, fg.fy) * 10) / 10, e: "linear"}); }
      if (!c2.reenq) c2.reenq = {kf: c2.kf ? JSON.stringify(c2.kf) : null, x: c2.x || 0, y: c2.y || 0}; c2.reenq.modo = usou;
      c2.kf = c2.kf || {}; if (kfx.length) c2.kf.x = kfx; if (kfy.length) c2.kf.y = kfy; c2.x = 0; c2.y = 0; SEL = c2.id; tudo();
      aviso("🎯 Reenquadrado: " + (usou === "pessoa" ? "a pessoa" : "o movimento") + " fica no centro. Ajuste em Movimento.");
    } catch (e2) { aviso("Reenquadrar: " + String(e2 && e2.message || e2).slice(0, 60), true); } finally { REQF = false; } }
  /* ESTABILIZAR (17/12, como o "Estabilizador de distorção" do Premiere e o "Estabilizar" do CapCut): mede o TREMIDO da câmera entre os quadros
     (deslocamento da imagem inteira, 30 quadros/s, procura em 160 px), suaviza o caminho (~1 s) e refaz o take compensando a diferença, com um zoom leve
     para a borda nunca aparecer (Leve 5%, Média 10%, Forte 16%). Só deslocamento (não corrige giro). De novo = volta ao original (c.estab). */
  var ESTAB = {leve: {rot: "Leve", z: 1.05, j: 0.5}, media: {rot: "Média", z: 1.1, j: 1}, forte: {rot: "Forte", z: 1.16, j: 1.6}};
  async function tremido(m, a, b, aoAndar) { var v = document.createElement("video"), url = URL.createObjectURL(m.blob), fps = 30, out = [];
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.style.cssText = "position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1"; document.body.appendChild(v); v.src = url;
    var espera = function (ev, ms) { return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error("demorou")); }, ms); v.addEventListener(ev, function f() { v.removeEventListener(ev, f); clearTimeout(t); ok(); }); }); };
    try { if (!(v.readyState >= 1)) await espera("loadedmetadata", 20000); if (!v.videoWidth) throw new Error("o navegador não abriu o vídeo");
      var kw = 160, kh = Math.max(16, Math.round(160 * v.videoHeight / v.videoWidth)), k = document.createElement("canvas"); k.width = kw; k.height = kh; var kx = k.getContext("2d", {willReadFrequently: true});
      var R = 12, ant = null, X = 0, Y = 0, n = Math.max(2, Math.ceil((b - a) * fps)), x0 = Math.round(kw * 0.12), x1 = kw - x0, y0 = Math.round(kh * 0.12), y1 = kh - y0;
      for (var i = 0; i <= n; i++) { var t = Math.min(b - 0.02, a + i / fps); v.currentTime = t; await espera("seeked", 8000); kx.drawImage(v, 0, 0, kw, kh);
        var d = kx.getImageData(0, 0, kw, kh).data, g = new Float32Array(kw * kh); for (var j = 0; j < g.length; j++) g[j] = d[j * 4] * 0.3 + d[j * 4 + 1] * 0.59 + d[j * 4 + 2] * 0.11;
        if (ant) { var bd = Infinity, bx = 0, by = 0;
          for (var dy = -R; dy <= R; dy++) for (var dx = -R; dx <= R; dx++) { var sm = 0, q = 0; for (var y = y0; y < y1; y += 2) { var yy = y + dy; if (yy < 0 || yy >= kh) continue; for (var x = x0; x < x1; x += 2) { var xx = x + dx; if (xx < 0 || xx >= kw) continue; sm += Math.abs(g[yy * kw + xx] - ant[y * kw + x]); q++; } }
            var e = q ? sm / q + 0.02 * (dx * dx + dy * dy) : Infinity; if (e < bd) { bd = e; bx = dx; by = dy; } }
          X += bx / kw; Y += by / kh; }
        out.push({t: t, x: X, y: Y}); ant = g; if (aoAndar) aoAndar(i / n); if (i % 3 === 0) await new Promise(function (ok) { setTimeout(ok, 0); }); }
      return out;
    } finally { try { v.removeAttribute("src"); v.load(); v.remove(); } catch (e) {} URL.revokeObjectURL(url); } }
  async function estabilizar(forca) { var c = sel(); if (!c || c.tipo !== "video") { aviso("Escolha um take de VÍDEO para estabilizar.", true); return; } if (c.trava) { avisoTrava(); return; }
    if (c.estab) { if (c.inv || c.curva) { aviso("Tire o reverso e a curva antes de tirar a estabilização.", true); return; } soltarEl(c.id); c.mid = c.estab.mid; c.corte = c.estab.corte; delete c.estab; tudo(); if (!forca || forca === "tirar") { aviso("A estabilização saiu: o take voltou ao original."); return; } c = sel(); }
    if (forca === "tirar") return; var cf = ESTAB[forca] || ESTAB.media;
    if (c.inv || c.curva) { aviso("Estabilize antes de pôr reverso ou curva (tire-os e tente de novo).", true); return; }
    if (INVF) { aviso("Já estou refazendo um take — espere terminar.", true); return; }
    var m = MID[c.mid]; if (!m || !m.blob) { aviso("A mídia deste take ainda não está pronta.", true); return; }
    var a = c.corte || 0, b = Math.min(m.dur || 0, a + c.dur * vel(c)), dur = Math.round((b - a) * 1000) / 1000; if (!(dur > 0.5)) { aviso("Take curto demais para estabilizar.", true); return; }
    if (dur > 60) { aviso("Estabilizar: até 60 s de take. Divida o take e faça por partes.", true); return; }
    if (TOCANDO) parar(); INVF = true; var id = c.id;
    try { aviso("⏳ Medindo o tremido da câmera…");
      var tr = await tremido(m, a, b, function (p) { aviso("⏳ Medindo o tremido: " + Math.round(p * 100) + "%"); });
      var W2 = Math.round(30 * cf.j), lim0 = (cf.z - 1) / (2 * cf.z), cor = tr.map(function (p, i) { var sx = 0, sy = 0, q = 0; for (var j = Math.max(0, i - W2); j <= Math.min(tr.length - 1, i + W2); j++) { sx += tr[j].x; sy += tr[j].y; q++; } return {t: p.t, x: lim(sx / q - p.x, -lim0, lim0), y: lim(sy / q - p.y, -lim0, lim0)}; });
      var em = function (t) { var f = (t - a) * 30, i = Math.floor(f), q = f - i, p0 = cor[lim(i, 0, cor.length - 1)], p1 = cor[lim(i + 1, 0, cor.length - 1)]; return {x: p0.x + (p1.x - p0.x) * q, y: p0.y + (p1.y - p0.y) * q}; };
      var r = await refazer(c, {rot: "a estabilização", sufixo: "estável", a: a, b: b, dur: dur, tFonte: function (s2) { return a + s2; }, som: function (x) { return x.slice(); },
        desenhar: function (kx, v, ow, oh, t) { var e = em(t); kx.save(); kx.translate(ow / 2, oh / 2); kx.scale(cf.z, cf.z); kx.translate(-ow / 2 + e.x * ow, -oh / 2 + e.y * oh); kx.drawImage(v, 0, 0, ow, oh); kx.restore(); }});
      var c2 = P.clips.filter(function (x) { return x.id === id; })[0]; if (!c2) return;
      soltarEl(c2.id); c2.estab = {mid: c2.mid, corte: c2.corte || 0, forca: forca in ESTAB ? forca : "media"}; c2.mid = r.m.id; c2.corte = 0; SEL = c2.id; desenharLib(); tudo(); aviso("🎥 Take estabilizado (" + cf.rot + ").");
    } catch (e) { aviso("Não deu para estabilizar: " + String(e && e.message || e).slice(0, 40), true); } finally { INVF = false; } }
  // CONGELAR QUADRO (CapCut): a imagem do quadro da agulha vira um clipe parado de 2 s e o resto do clipe vem depois
  async function congelar() { var c = sel(); if (!c || c.tipo !== "video") { aviso("Escolha um clipe de VÍDEO e ponha a agulha no ponto que quer congelar.", true); return; }
    if (T < c.ini || T > c.ini + c.dur) irPara(c.ini + 0.05); var o = elDe(c); if (!o || o.e.readyState < 2) { aviso("O vídeo ainda está carregando — tente de novo.", true); return; }
    var k = document.createElement("canvas"); k.width = o.e.videoWidth; k.height = o.e.videoHeight; k.getContext("2d").drawImage(o.e, 0, 0);
    var blob = await new Promise(function (ok) { k.toBlob(ok, "image/jpeg", 0.92); }); if (!blob) return;
    var m = await porMidia(blob, "Quadro congelado " + fmtT(T), "imagem"), t = T, d = dividirEm(c, t), dur = 2;
    P.clips.forEach(function (x) { if (x.trilha === c.trilha && x.ini >= t - 0.01 && x !== c) x.ini = Math.round((x.ini + dur) * 100) / 100; });
    var f = {id: uid(), trilha: c.trilha, tipo: "imagem", mid: m.id, ini: t, dur: dur, corte: 0, vel: 1, vol: 100, op: c.op, esc: c.esc, x: c.x, y: c.y, fin: 0, fout: 0, encaixe: c.encaixe || "cobrir"};
    P.clips.push(f); SEL = f.id; desenharLib(); tudo(); aviso("❄ Quadro congelado por 2 s" + (d ? " (o vídeo continua depois)" : "") + "."); }
  // SUBSTITUIR a mídia do clipe (mantém o lugar, o tempo e os ajustes)
  var TROCAR = null;
  function substituir(c) { if (!c || c.tipo === "texto") return; TROCAR = c.id; var i = $("veArqTroca"); i.accept = c.tipo === "audio" ? "audio/*" : "video/*,image/*"; i.click(); }
  async function substituirCom(f) { var c = P.clips.filter(function (x) { return x.id === TROCAR; })[0]; TROCAR = null; if (!c || !f) return; var t = tipoDe(f);
    if (!t || (c.tipo === "audio") !== (t === "audio")) { aviso("Esse arquivo não serve para este clipe (" + (c.tipo === "audio" ? "precisa ser um som" : "precisa ser vídeo ou imagem") + ").", true); return; }
    var m = await porMidia(new Blob([await f.arrayBuffer()], {type: f.type}), f.name, t); soltarEl(c.id); c.mid = m.id; c.tipo = t; c.corte = 0; c.dur = Math.min(c.dur, maxDur(c)); desenharLib(); tudo(); aviso("Mídia trocada — o clipe ficou no mesmo lugar."); }

  /* ---------- prévia ---------- */
  var ACTX = null, MESTRE = null, DEST = null;
  function audioCtx() { if (ACTX) return ACTX; var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ACTX = new C(); MESTRE = ACTX.createGain(); MESTRE.connect(ACTX.destination); DEST = ACTX.createMediaStreamDestination(); MESTRE.connect(DEST); try { medidorLigar(); } catch (e) {} wkCarregar(ACTX); Object.keys(EL).forEach(function (k) { ligarSom(EL[k]); }); return ACTX; }
  /* 08/12 MEDIDOR DE VOLUME AO VIVO (LUFS): o som do MESTRE passa pelos dois filtros "K" da norma BS.1770 (aproximados por biquads do
     navegador) e é medido por canal na janela de ~0,34 s (momentâneo). Só mede — não muda o som. O número exato do arquivo é o do export. */
  var MED = null;
  function medidorLigar() { if (MED || !ACTX || !document.getElementById("veLufs")) return; var k1 = ACTX.createBiquadFilter(), k2 = ACTX.createBiquadFilter(), sp = ACTX.createChannelSplitter(2), aL = ACTX.createAnalyser(), aR = ACTX.createAnalyser(), aP = ACTX.createAnalyser();
    k1.type = "highshelf"; k1.frequency.value = 1500; k1.gain.value = 4; k2.type = "highpass"; k2.frequency.value = 38; k2.Q.value = 0.5; aL.fftSize = aR.fftSize = 16384; aP.fftSize = 2048;
    MESTRE.connect(k1); k1.connect(k2); k2.connect(sp); sp.connect(aL, 0); sp.connect(aR, 1); MESTRE.connect(aP);
    MED = {aL: aL, aR: aR, aP: aP, bL: new Float32Array(16384), bR: new Float32Array(16384), bP: new Float32Array(2048), hist: [], pico: -99, el: document.getElementById("veLufs")};
    setInterval(medidorPasso, 160); }
  function medidorPasso() { var m = MED; if (!m || !m.el) return; if (!TOCANDO || GRAV) { if (m.on) { m.on = 0; m.hist = []; m.pico = -99; m.el.classList.remove("alto", "bom"); m.el.querySelector("b").textContent = "— LUFS"; m.el.querySelector("i").style.width = "0"; } return; } m.on = 1;
    m.aL.getFloatTimeDomainData(m.bL); m.aR.getFloatTimeDomainData(m.bR); m.aP.getFloatTimeDomainData(m.bP); var q = 0, i, n = m.bL.length; for (i = 0; i < n; i++) q += m.bL[i] * m.bL[i] + m.bR[i] * m.bR[i]; q /= n;
    var pk = 0; for (i = 0; i < m.bP.length; i++) { var v = Math.abs(m.bP[i]); if (v > pk) pk = v; } var pdb = pk > 0 ? 20 * Math.log10(pk) : -99; m.pico = Math.max(pdb, m.pico - 0.6);
    m.hist.push(q); if (m.hist.length > 19) m.hist.shift(); var md = 0; m.hist.forEach(function (x) { md += x; }); md /= m.hist.length; var lu = md > 1e-9 ? -0.691 + 10 * Math.log10(md) : -70;
    window.__veLufsVivo = {curto: lu, mom: q > 1e-9 ? -0.691 + 10 * Math.log10(q) : -70, pico: m.pico}; var alvo = (pad().lufs || -14);
    m.el.querySelector("b").textContent = (lu <= -69 ? "silêncio" : lu.toFixed(1).replace(".", ",") + " LUFS") + (m.pico > -1 ? " · pico alto" : ""); m.el.querySelector("i").style.width = lim((lu + 50) / 50 * 100, 0, 100) + "%";
    m.el.classList.toggle("alto", lu > alvo + 3 || m.pico > -1); m.el.classList.toggle("bom", lu <= alvo + 3 && lu >= alvo - 4 && m.pico <= -1); }
  /* cada take com som passa por: corta-grave (zumbido) → corta-agudo (chiado) → presença da voz → compressor → volume → mestre.
     Desligado, cada filtro fica neutro. A exportação grava o MESMO som (MESTRE → DEST), então o que se ouve é o que sai. */
  function ligarSom(o) { if (!ACTX || o.g || !o.e || o.semSom) return; if (o.e.__som) { var k = o.e.__som; o.hp = k.hp; o.lp = k.lp; o.pk = k.pk; o.cp = k.cp; o.g = k.g; o.ex = k.ex; o.fx = ""; return; } try { var s = ACTX.createMediaElementSource(o.e);
      o.hp = ACTX.createBiquadFilter(); o.hp.type = "highpass"; o.hp.frequency.value = 10; o.lp = ACTX.createBiquadFilter(); o.lp.type = "lowpass"; o.lp.frequency.value = 20000;
      o.pk = ACTX.createBiquadFilter(); o.pk.type = "peaking"; o.pk.frequency.value = 3000; o.pk.Q.value = 0.9; o.pk.gain.value = 0;
      o.cp = ACTX.createDynamicsCompressor(); o.cp.threshold.value = 0; o.cp.ratio.value = 1; o.cp.attack.value = 0.005; o.cp.release.value = 0.2; o.cp.knee.value = 6;
      o.ex = somExtras(ACTX);
      o.g = ACTX.createGain(); s.connect(o.hp); o.hp.connect(o.lp); o.lp.connect(o.ex.ent); o.ex.sai.connect(o.pk); o.pk.connect(o.cp); o.cp.connect(o.g); o.g.connect(MESTRE); o.fx = "";  o.e.__som = {hp: o.hp, lp: o.lp, pk: o.pk, cp: o.cp, g: o.g, ex: o.ex}; } catch (e) { o.semSom = true; } }
  var RUIDO = {0: [10, 20000], 1: [80, 14000], 2: [120, 10000], 3: [170, 7000], 4: [30, 20000], 5: [30, 20000], 6: [30, 20000]};
  /* 22/12 LIMPEZA DE VOZ COM IA (c.ruido 4 leve · 5 média · 6 forte): modelo GTCRN num AudioWorklet (assets/ve-voz-worklet.js), igual no play e no arquivo.
     RUIDOIA = quanto do som original fica junto. 1–3 continuam sendo o filtro simples (projeto antigo soa igual). Sem a peça (1ª vez sem internet), vale o filtro do mesmo nível. */
  var RUIDOIA = {4: 0.25, 5: 0.08, 6: 0}, RUIDON = ["", "leve", "média", "forte", "leve", "média", "forte"], VOZ_ATR = 0.0345, VOZB = null, VOZP = null;
  function vozIA(c) { return (c.ruido || 0) > 3; }
  function vozBaixar() { if (VOZP) return VOZP; if (!window.BWVoz || !window.WebAssembly || !window.AudioWorkletNode) return (VOZP = Promise.resolve(false));
    return (VOZP = window.BWVoz.baixar().then(function (b) { VOZB = b; return true; }).catch(function () { VOZP = null; return false; })); }
  function vozCarregar(ctx) { if (ctx.__bwVozP) return ctx.__bwVozP; if (!window.BWVoz || !ctx.audioWorklet || !window.AudioWorkletNode) return Promise.resolve(false);
    return (ctx.__bwVozP = Promise.all([vozBaixar(), ctx.audioWorklet.addModule(window.BWVoz.url)]).then(function (r) { if (r[0]) ctx.__bwVoz = 1; else ctx.__bwVozP = null; return !!r[0]; }).catch(function () { ctx.__bwVozP = null; return false; })); }
  /* 08/12 LIMPAR A FALA: zumbido da rede (50/60 Hz + 2 harmônicos), sibilância (corte fixo em 6,5 kHz) e equalizador de voz.
     somCfg(c) é a ÚNICA conta: vale no play (filtrosSom) e no arquivo (somOffline). Desligado = tudo neutro. */
  var EQV = {"": {nome: "Sem equalizador", ls: 0, pk: 0, hs: 0}, equil: {nome: "Voz equilibrada", ls: -3, pk: 2, hs: 2}, grave: {nome: "Voz encorpada", ls: 4, pk: 1, hs: 0}, clara: {nome: "Voz clara", ls: -5, pk: 3, hs: 4}, tel: {nome: "Telefone", ls: 0, pk: 3, hs: 0, hp: 300, lp: 3400}};
  var TSOM = {fala: {nome: "Fala", ic: "🗣", p: {voz: 1, eq: "equil", ruido: 1, sib: 1}}, musica: {nome: "Música", ic: "🎵", p: {voz: 0, eq: "", ruido: 0, sib: 0}}, efeito: {nome: "Efeito", ic: "💥", p: {voz: 0, eq: "", ruido: 0, sib: 0}}, amb: {nome: "Ambiente", ic: "🌳", p: {voz: 0, eq: "", ruido: 0, sib: 0}}};
  /* ===== CONTROLE DE AJUSTES (dono, 08/12) =====
     Tudo o que foi mexido no take (som e imagem) aparece numa lista só: liga/desliga (comparar) e INTENSIDADE 0–100% de cada ajuste, GRUPOS (pastas) que
     ligam/desligam juntos, e ★ SALVAR como PRESET DE AJUSTES (biblioteca → aba Ajustes; arrastar até um take aplica).
     Nada é apagado: c.ctl = {off: {chave: 1}, int: {chave: 0–100}, grupos: [{id, nome, off, itens: [chaves]}], tudo: 1 = ver sem nada}.
     comCtl(c) devolve o take "como está valendo" (Object.create) — o desenho e o som usam só ele; os painéis continuam mostrando o valor guardado. */
  var CTLM = new WeakMap(), numEsc = function (g, t) { var o = {}; Object.keys(g || {}).forEach(function (k) { o[k] = typeof g[k] === "number" ? g[k] * t : g[k]; }); return o; };
  var CTLS = [
    {k: "cor", f: "v", ic: "🎨", nome: "Cor (correção, estilo e ajuste fino)", campos: ["grade", "look", "corr"], tem: function (c) { return !!(c.grade && window.BWCor && BWCor.ativo(c.grade)); }, zera: function (o) { o.grade = null; }, esc: function (o, c, t) { o.grade = numEsc(c.grade, t); }},
    {k: "nos", f: "v", ic: "🎛", nome: "Cor avançada (nós, LUT, ruído da imagem)", campos: ["nos"], tem: function (c) { return !!(c.nos && window.BWCorNos && BWCorNos.ativo(c.nos)); }, zera: function (o) { o.nos = null; }, esc: function (o, c, t) { o.nos = {nos: c.nos.nos.map(function (n) { var q = Object.create(n); q.k = (n.k == null ? 100 : n.k) * t; return q; }), lig: c.nos.lig}; }},
    {k: "efe", f: "v", ic: "✦", nome: "Efeitos", campos: ["efeito", "efInt", "efs"], tem: function (c) { return !!(c.efeito && EFEITOS[c.efeito]); }, zera: function (o) { o.efeito = ""; o.efs = null; }, esc: function (o, c, t) { o.efInt = (c.efInt == null ? 85 : c.efInt) * t; if (c.efs) o.efs = c.efs.map(function (x, i) { if (!i || !x) return x; var q = Object.assign({}, x); q.int = (x.int == null ? 85 : x.int) * t; return q; }); }},
    {k: "ck", f: "v", ic: "🟩", nome: "Chroma key (tirar o fundo)", campos: ["ck", "ckCor", "ckModo", "ckNivel", "ckInt", "ckSuave", "ckLimpa", "ckSombra"], tem: function (c) { return !!c.ck; }, zera: function (o) { o.ck = false; }},
    {k: "ia", f: "v", ic: "🧍", nome: "Pessoa e fundo (IA)", campos: ["ia"], tem: function (c) { return !!(c.ia && (c.ia.fundo || c.ia.frente || c.ia.contorno)); }, zera: function (o) { o.ia = null; }},
    {k: "mescla", f: "v", ic: "◑", nome: "Mistura com o que está embaixo", campos: ["mescla"], tem: function (c) { return !!c.mescla; }, zera: function (o) { o.mescla = ""; }},
    {k: "kf", f: "v", ic: "◆", nome: "Movimento (pontos)", campos: ["kf"], tem: function (c) { return !!(c.kf && Object.keys(c.kf).some(function (q) { return q !== "vol" && c.kf[q] && c.kf[q].length; })); }, zera: function (o) { o.kf = null; }},
    {k: "selm", f: "v", ic: "▭", nome: "Máscara", campos: ["selm"], tem: function (c) { return !!c.selm; }, zera: function (o) { o.selm = null; }},
    {k: "tela", f: "v", ic: "▦", nome: "Divisão de tela", campos: ["tela"], tem: function (c) { return !!c.tela; }, zera: function (o) { o.tela = null; }},
    {k: "op", f: "v", ic: "◌", nome: "Opacidade", campos: ["op"], tem: function (c) { return c.op != null && c.op < 100; }, zera: function (o) { o.op = 100; }, esc: function (o, c, t) { o.op = 100 - (100 - c.op) * t; }},
    {k: "ruido", f: "a", ic: "🔇", nome: "Reduzir ruído do som", campos: ["ruido"], tem: function (c) { return !!c.ruido; }, zera: function (o) { o.ruido = 0; }, som: 1},
    {k: "hum", f: "a", ic: "⚡", nome: "Zumbido da rede", campos: ["hum"], tem: function (c) { return !!+c.hum; }, zera: function (o) { o.hum = 0; }, som: 1},
    {k: "sib", f: "a", ic: "〰", nome: "Sibilância", campos: ["sib"], tem: function (c) { return !!c.sib; }, zera: function (o) { o.sib = 0; }, som: 1},
    {k: "eco", f: "a", ic: "🏠", nome: "Eco da sala", campos: ["eco"], tem: function (c) { return !!c.eco; }, zera: function (o) { o.eco = 0; }, som: 1},
    {k: "voz", f: "a", ic: "🗣", nome: "Realçar voz", campos: ["voz"], tem: function (c) { return !!c.voz; }, zera: function (o) { o.voz = 0; }, som: 1},
    {k: "eq", f: "a", ic: "🎚", nome: "Equalizador de voz", campos: ["eq"], tem: function (c) { return !!c.eq; }, zera: function (o) { o.eq = ""; }, som: 1},
    {k: "rev", f: "a", ic: "🏛", nome: "Reverberação", campos: ["rev"], tem: function (c) { return !!+c.rev; }, zera: function (o) { o.rev = 0; }, som: 1},
    {k: "normG", f: "a", ic: "🔊", nome: "Normalizar o volume", campos: ["normG"], tem: function (c) { return +c.normG > 0 && Math.abs(+c.normG - 1) > 0.01; }, zera: function (o) { o.normG = 0; }, som: 1},
    {k: "duck", f: "a", ic: "⤵", nome: "Abaixar na fala", campos: ["duck"], tem: function (c) { return !!c.duck; }, zera: function () {}, som: 1}
  ];
  function ctlFam(c) { return c.tipo === "audio" ? "a" : c.tipo === "video" ? "va" : c.tipo === "imagem" ? "v" : ""; }
  function ctlItens(c) { var fm = ctlFam(c); return CTLS.filter(function (d) { return fm.indexOf(d.f) >= 0 && d.tem(c); }); }
  function ctlOff(c, k) { var q = c.ctl; if (!q) return false; if (q.tudo || (q.off && q.off[k])) return true; return (q.grupos || []).some(function (g) { return g.off && g.itens.indexOf(k) >= 0; }); }
  function ctlInt(c, k) { var q = c.ctl; if (!q) return 1; if (ctlOff(c, k)) return 0; var v = q.int && q.int[k]; return v == null ? 1 : lim(v, 0, 100) / 100; }
  function comCtl(c) { var q = c.ctl; if (!q) return c; var ch = JSON.stringify([q, c.grade, c.efInt, c.efs, c.op]) + (c.nos ? JSON.stringify(c.nos.nos) : ""), m = CTLM.get(c); if (m && m.ch === ch) return m.o;
    var o = null, I = {}; ctlItens(c).forEach(function (d) { var t = ctlInt(c, d.k); if (t >= 1) return; o = o || Object.create(c); if (t <= 0) d.zera(o); else if (d.esc) d.esc(o, c, t); if (d.som) I[d.k] = t; });
    if (o) o._i = I; o = o || c; CTLM.set(c, {ch: ch, o: o}); return o; }
  function ctlHtml(c) { var its = ctlItens(c); if (!its.length) return ""; var q = c.ctl || {}, gs = q.grupos || [], emG = {}; gs.forEach(function (g) { g.itens.forEach(function (k) { emG[k] = g.id; }); });
    var linha = function (d) { var off = !!(q.off && q.off[d.k]), v = q.int && q.int[d.k] != null ? q.int[d.k] : 100, temI = !!(d.esc || d.som) && d.k !== "duck";
      return '<div class="ve-ctl' + (ctlOff(c, d.k) ? " off" : "") + '" data-ctlk="' + d.k + '"><button type="button" class="ve-ctl-on" data-ctl="on" aria-pressed="' + !off + '" title="Ligar / desligar para comparar">' + (off ? "○" : "●") + '</button><span class="ve-ctl-n">' + d.ic + " " + d.nome + '</span>' +
        (temI ? '<input type="range" data-ctlint="' + d.k + '" min="0" max="100" value="' + v + '" aria-label="Intensidade de ' + d.nome + '"><output>' + v + '%</output>' : '<i class="ve-ctl-s">liga / desliga</i>') +
        '<select data-ctlgrp="' + d.k + '" aria-label="Grupo de ' + d.nome + '"><option value="">sem grupo</option>' + gs.map(function (g) { return '<option value="' + g.id + '"' + (emG[d.k] === g.id ? " selected" : "") + '>📁 ' + esc(g.nome) + '</option>'; }).join("") + '<option value="+">＋ grupo novo…</option></select>' +
        '<button type="button" class="ve-ctl-b" data-ctl="salvar" title="Guardar este ajuste na biblioteca de presets">★</button></div>'; };
    var h = '<div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt' + (q.tudo ? " on" : "") + '" type="button" data-ctl="tudo">' + (q.tudo ? "◐ VENDO SEM NENHUM AJUSTE" : "◐ VER SEM OS AJUSTES") + '</button><button class="ve-bt" type="button" data-ctl="grupo">📁 NOVO GRUPO</button><button class="ve-bt" type="button" data-ctl="salvarTudo">★ SALVAR TUDO COMO PRESET</button></div>';
    gs.forEach(function (g) { var dentro = its.filter(function (d) { return emG[d.k] === g.id; });
      h += '<div class="ve-ctl-g' + (g.off ? " off" : "") + '" data-ctlg="' + g.id + '"><div class="ve-ctl-gt"><button type="button" class="ve-ctl-on" data-ctl="gon" aria-pressed="' + !g.off + '" title="Ligar / desligar o grupo inteiro">' + (g.off ? "○" : "●") + '</button><b>📁 ' + esc(g.nome) + '</b><span>' + dentro.length + '</span><button type="button" class="ve-ctl-b" data-ctl="gsalvar" title="Guardar o grupo na biblioteca de presets">★</button><button type="button" class="ve-ctl-b" data-ctl="gnome" title="Mudar o nome">✎</button><button type="button" class="ve-ctl-b" data-ctl="gtira" title="Desfazer o grupo (os ajustes ficam)">✕</button></div>' + (dentro.length ? dentro.map(linha).join("") : '<p class="ve-nota" style="margin:2px 0 4px">Vazio — escolha este grupo na caixinha de um ajuste.</p>') + '</div>'; });
    h += its.filter(function (d) { return !emG[d.k]; }).map(linha).join("");
    return h + '<p class="ve-nota" style="margin:6px 0 0">● liga e desliga para comparar · a barra dosa quanto do ajuste entra · ★ guarda na biblioteca (aba <b>Ajustes</b>) para arrastar em outros takes e projetos. Nada é apagado: os valores continuam nos painéis de cada ajuste.</p>'; }
  /* PRESETS DE AJUSTES — preferência do aparelho (ui_ve_ajpresets): {id, nome, f: "v"|"a"|"va", ic, campos: {…}} */
  var AJP = []; try { AJP = JSON.parse(localStorage.getItem("ui_ve_ajpresets") || "[]") || []; } catch (e) { AJP = []; }
  function ajpGravar() { try { localStorage.setItem("ui_ve_ajpresets", JSON.stringify(AJP)); } catch (e) {} if (ABA === "aj") desenharLib(); }
  function ajpSalvar(c, defs, nomeSug) { if (!defs.length) return; var nome = prompt("Nome do preset de ajustes:", nomeSug); if (nome == null) return; nome = nome.trim().slice(0, 40) || nomeSug; var campos = {}, f = ""; defs.forEach(function (d) { if (f.indexOf(d.f) < 0) f += d.f; d.campos.forEach(function (k) { if (c[k] != null) campos[k] = JSON.parse(JSON.stringify(c[k])); }); var t = c.ctl && c.ctl.int && c.ctl.int[d.k]; if (t != null && t < 100) { campos._int = campos._int || {}; campos._int[d.k] = t; } });
    AJP.unshift({id: "aj" + Date.now().toString(36), nome: nome, f: f.indexOf("v") >= 0 && f.indexOf("a") >= 0 ? "va" : f, ic: defs.length === 1 ? defs[0].ic : "📁", n: defs.length, campos: campos}); if (AJP.length > 80) AJP.length = 80; ajpGravar(); aviso("★ Preset “" + nome + "” guardado na aba Ajustes."); }
  function ajpAplicar(c, id) { var p = AJP.filter(function (x) { return x.id === id; })[0]; if (!p) return false; if (!c) { aviso("Escolha um take (ou arraste o preset até ele).", true); return false; }
    var fm = ctlFam(c), n = 0, defs = CTLS.filter(function (d) { return fm.indexOf(d.f) >= 0 && d.campos.some(function (k) { return p.campos[k] != null; }); }); if (!defs.length) { aviso(p.f === "a" ? "Este preset é de som: solte num take com som." : "Este preset é de imagem: solte num vídeo ou foto.", true); return false; }
    gravarHist(); defs.forEach(function (d) { d.campos.forEach(function (k) { if (p.campos[k] != null) { c[k] = JSON.parse(JSON.stringify(p.campos[k])); n++; } }); var t = p.campos._int && p.campos._int[d.k]; if (c.ctl) { if (c.ctl.off) delete c.ctl.off[d.k]; if (c.ctl.int) delete c.ctl.int[d.k]; } if (t != null) { c.ctl = c.ctl || {}; c.ctl.int = c.ctl.int || {}; c.ctl.int[d.k] = t; } });
    SEL = c.id; tudo(); marcar(c.id); aviso("★ “" + p.nome + "” aplicado no take."); return true; }
  function desenharAjLib(lib, tit) { var h = '<p class="ve-nota" style="grid-column:1/-1;margin:0 0 4px">Seus <b>presets de ajustes</b>. Arraste até um take (ou toque, com o take escolhido). Para guardar: no take, abra <b>🎚 CONTROLE DE AJUSTES</b> e toque em ★.</p>';
    if (!AJP.length) h += '<p class="ve-nota" style="grid-column:1/-1;margin:0">Nenhum preset ainda.</p>';
    [["v", "Imagem"], ["a", "Som"], ["va", "Imagem e som"]].forEach(function (g) { var l = AJP.filter(function (p) { return p.f === g[0]; }); if (!l.length) return; h += tit(g[1]) + l.map(function (p) { return '<div class="ve-item ve-ajp" role="button" tabindex="0" data-arr="j:' + esc(p.id) + '" aria-label="Aplicar o preset ' + esc(p.nome) + '"><span class="mini" aria-hidden="true">' + p.ic + '</span><span>' + esc(p.nome) + '</span><button type="button" class="ve-ajp-x" data-ajpx="' + esc(p.id) + '" title="Apagar este preset" aria-label="Apagar o preset ' + esc(p.nome) + '">✕</button></div>'; }).join(""); });
    lib.innerHTML = h; }
  var SIB = [0, -5, -10];
  function somCfg(c0, ctx) { var c = comCtl(c0), ia = vozIA(c), temIA = ia && ctx && ctx.__bwVoz, I = c._i || {}, f = function (k) { return I[k] == null ? 1 : I[k]; }, r0 = RUIDO[0], r = RUIDO[ia && !temIA ? c.ruido - 3 : c.ruido || 0] || r0, e = EQV[c.eq || ""] || EQV[""], h = +c.hum || 0, tr = f("ruido"), te = f("eq"), tv = c.voz ? f("voz") : 0;
    return {ia: temIA ? 1 : 0, iaS: temIA ? 1 - (1 - RUIDOIA[c.ruido]) * tr : 1, hp: Math.max(r0[0] + (r[0] - r0[0]) * tr, (e.hp || 0) * te), lp: Math.min(r0[1] + (r[1] - r0[1]) * tr, 20000 + ((e.lp || 20000) - 20000) * te), hum: h, humT: f("hum"), sib: (SIB[c.sib || 0] || 0) * f("sib"), sibN: +c.sib || 0, sibA: ([0, 0.5, 1][c.sib || 0] || 0) * f("sib"), eco: +c.eco || 0, ecoA: ([0, 0.45, 0.8, 1][c.eco || 0] || 0) * f("eco"), rev: +c.rev || 0, revM: f("rev"), ls: (e.ls || 0) * te, hs: (e.hs || 0) * te, pk: 4 * tv + (e.pk || 0) * te, thr: -24 * tv, ratio: 1 + 2 * tv}; }
  function somLigado(c) { c = comCtl(c); return !!(c.ruido || c.voz || c.hum || c.sib || c.eq || c.rev || c.eco); }
  /* 08/12: sibilância DINÂMICA e reduzir eco rodam num AudioWorklet (assets/bw-som-worklet.js), igual no play e no arquivo; sem ele, vale o corte fixo */
  var WK_URL = "assets/bw-som-worklet.js?v=2";
  function wkCarregar(ctx) { if (ctx.__bwWkP) return ctx.__bwWkP; if (!ctx.audioWorklet || !window.AudioWorkletNode) return (ctx.__bwWkP = Promise.resolve(false)); return (ctx.__bwWkP = ctx.audioWorklet.addModule(WK_URL).then(function () { ctx.__bwWk = 1; return true; }).catch(function () { return false; })); }
  /* REVERBERAÇÃO (sala): resposta de sala feita por conta (ruído que some, igual a cada vez) — sem arquivo de terceiros */
  var REVS = [null, {nome: "Sala pequena", s: 0.5, m: 0.16}, {nome: "Salão", s: 1.4, m: 0.24}, {nome: "Igreja", s: 3.2, m: 0.32}];
  function revIR(ctx, seg) { var sr = ctx.sampleRate, n = Math.round(sr * seg), b = ctx.createBuffer(2, n, sr), a = 987654321; for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < n; i++) { a = (a * 1664525 + 1013904223) >>> 0; var t = i / n; d[i] = (a / 2147483648 - 1) * Math.pow(1 - t, 2.6) * (i < sr * 0.004 ? i / (sr * 0.004) : 1); } } return b; }
  function somExtras(ctx) { var n = [], bq = function (tipo, f, q) { var b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; if (q) b.Q.value = q; b.gain.value = 0; n.push(b); return b; };
    var x = {h1: bq("peaking", 60, 30), h2: bq("peaking", 120, 30), h3: bq("peaking", 180, 30), ds: bq("peaking", 6500, 1.4), ls: bq("lowshelf", 140), hs: bq("highshelf", 8000)};
    for (var i = 1; i < n.length; i++) n[i - 1].connect(n[i]); x.ent = ctx.createGain(); x.ent.connect(n[0]); x.n0 = n[0]; x.nU = n[n.length - 1]; x.sai = ctx.createGain(); n[n.length - 1].connect(x.sai);
    x.cv = ctx.createConvolver(); x.wet = ctx.createGain(); x.wet.gain.value = 0; x.rev = 0; x.ctx = ctx; n[n.length - 1].connect(x.cv); x.cv.connect(x.wet); x.wet.connect(x.sai); return x; }
  function somExtrasAplicar(x, k, t) { var p = function (a, v) { if (t == null) a.value = v; else a.setTargetAtTime(v, t, 0.02); }, f = k.hum || 60, gh = k.hum ? -34 * k.humT : 0;
    if (k.ia && !x.vz) { try { x.vz = new AudioWorkletNode(x.ctx, "bw-voz", {numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: "explicit", processorOptions: {wasm: VOZB}}); x.ent.disconnect(); x.ent.connect(x.vz); x.vz.connect(x.n0); } catch (e) { x.vz = null; } }
    else if (!k.ia && x.vz) { try { x.ent.disconnect(); x.vz.disconnect(); } catch (e) {} x.vz = null; x.ent.connect(x.n0); }
    if (x.vz) p(x.vz.parameters.get("sobra"), k.iaS);
    p(x.h1.frequency, f); p(x.h2.frequency, f * 2); p(x.h3.frequency, f * 3); p(x.h1.gain, gh); p(x.h2.gain, gh ? -26 * k.humT : 0); p(x.h3.gain, gh ? -20 * k.humT : 0); if ((k.sibN || k.eco) && x.ctx.__bwWk && !x.wk) { try { x.wk = new AudioWorkletNode(x.ctx, "bw-som", {numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [2], channelCount: 2, channelCountMode: "explicit"}); x.nU.disconnect(); x.nU.connect(x.wk); x.wk.connect(x.sai); x.wk.connect(x.cv);   /* depois de tirar o zumbido, antes da sala */ } catch (e) { x.wk = null; } }
    if (x.wk) { p(x.wk.parameters.get("sib"), k.sibA); p(x.wk.parameters.get("eco"), k.ecoA); }
    p(x.ds.gain, x.wk ? 0 : k.sib); p(x.ls.gain, k.ls); p(x.hs.gain, k.hs);
    var rv = REVS[k.rev || 0]; if (rv && x.rev !== k.rev) { try { x.cv.buffer = revIR(x.ctx, rv.s); } catch (e) {} x.rev = k.rev; } p(x.wet.gain, rv ? rv.m * k.revM : 0); }
  function filtrosSom(o, c) { var chave = (c.ruido || 0) + "|" + (c.voz ? 1 : 0) + "|" + (c.hum || 0) + "|" + (c.sib || 0) + "|" + (c.eq || "") + "|" + (c.rev || 0) + "|" + (c.eco || 0) + "|" + (ACTX.__bwWk ? 1 : 0) + (ACTX.__bwVoz ? 1 : 0) + (c.ctl ? JSON.stringify(c.ctl) : ""); if (!o.hp || o.fx === chave) return; o.fx = chave; if (vozIA(c) && !ACTX.__bwVoz) vozCarregar(ACTX); var k = somCfg(c, ACTX), t = ACTX.currentTime;
    o.hp.frequency.setTargetAtTime(k.hp, t, 0.02); o.lp.frequency.setTargetAtTime(k.lp, t, 0.02); o.pk.gain.setTargetAtTime(k.pk, t, 0.02);
    o.cp.threshold.setTargetAtTime(k.thr, t, 0.02); o.cp.ratio.setTargetAtTime(k.ratio, t, 0.02); if (o.ex) somExtrasAplicar(o.ex, k, t); }
  var ONDA = {}, ONDA_MAX = 200 * 1048576;
  function analisar(m) { if (!m || !m.blob || m.avchd || (m.tipo !== "audio" && m.tipo !== "video")) return Promise.resolve(null); if (ONDA[m.id]) return ONDA[m.id];
    if (m.blob.size > ONDA_MAX) { ONDA[m.id] = Promise.resolve(null); return ONDA[m.id]; }
    ONDA[m.id] = m.blob.arrayBuffer().then(function (ab) { var C = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!C) return null; var oc = new C(1, 1, 44100);
      return new Promise(function (ok) { var feito = false, fim = function (b) { if (!feito) { feito = true; ok(b || null); } }; try { var pr = oc.decodeAudioData(ab, fim, function () { fim(null); }); if (pr && pr.then) pr.then(fim, function () { fim(null); }); } catch (e) { fim(null); } }); })
      .then(function (buf) { if (!buf || !buf.length) return null; var n = buf.numberOfChannels, L = buf.length, sr = buf.sampleRate, canais = []; for (var k = 0; k < n; k++) canais.push(buf.getChannelData(k));
        var por = Math.max(1, Math.floor(sr / 100)), N = Math.ceil(L / por), pico = new Float32Array(N), rms = new Float32Array(N);
        for (var i = 0; i < N; i++) { var a = i * por, b = Math.min(L, a + por), mx = 0, sq = 0; for (var j = a; j < b; j++) { var v = 0; for (var q = 0; q < n; q++) v += canais[q][j]; v /= n; var av = v < 0 ? -v : v; if (av > mx) mx = av; sq += v * v; } pico[i] = mx; rms[i] = Math.sqrt(sq / Math.max(1, b - a)); }
        var res = {pico: pico, rms: rms, passo: por / sr, dur: L / sr}; res.img = imagemOnda(res); return res; }, function () { return null; });
    return ONDA[m.id]; }
  function imagemOnda(o) { try { var W = Math.min(4000, Math.max(200, Math.round(o.dur * 40))), H = 40, k = document.createElement("canvas"); k.width = W; k.height = H; var x = k.getContext("2d"); x.fillStyle = "rgba(255,255,255,.55)";
      var por = o.pico.length / W; for (var i = 0; i < W; i++) { var a = Math.floor(i * por), b = Math.max(a + 1, Math.floor((i + 1) * por)), mx = 0; for (var j = a; j < b && j < o.pico.length; j++) if (o.pico[j] > mx) mx = o.pico[j]; var h = Math.max(1, Math.min(1, mx) * (H - 2)); x.fillRect(i, (H - h) / 2, 1, h); }
      return k.toDataURL("image/png"); } catch (e) { return ""; } }
  /* NORMALIZAR: leva o trecho usado do take a um volume médio padrão (≈ −16 dBFS RMS) sem deixar o pico passar de −1 dBFS */
  function normalizar(c) { var m = MID[c.mid]; if (!m) return; aviso("Medindo o som do take…");
    analisar(m).then(function (o) { if (!o) { aviso("Não consegui ler o som deste arquivo" + (m.blob && m.blob.size > ONDA_MAX ? " (arquivo muito grande para medir no aparelho)" : "") + ".", true); return; }
      var a = Math.floor((c.corte || 0) / o.passo), b = Math.min(o.rms.length, Math.ceil(((c.corte || 0) + c.dur * vel(c)) / o.passo)), sq = 0, n = 0, pk = 0;
      for (var i = a; i < b; i++) { if (o.rms[i] > 0.003) { sq += o.rms[i] * o.rms[i]; n++; } if (o.pico[i] > pk) pk = o.pico[i]; }
      if (!n || pk < 1e-4) { aviso("Este trecho está em silêncio — nada para normalizar.", true); return; }
      var rms = Math.sqrt(sq / n), alvo = Math.pow(10, (pad().normAlvo || -16) / 20), gg = alvo / rms, teto = Math.pow(10, -1 / 20) / pk; gg = lim(Math.min(gg, teto), 0.1, 8);
      c.normG = Math.round(gg * 1000) / 1000; tudo(); aviso("🔊 Normalizado: " + (gg >= 1 ? "+" : "") + (20 * Math.log10(gg)).toFixed(1).replace(".", ",") + " dB neste take" + (gg === teto ? " (limitado para não estourar)" : "") + "."); }); }
  function dbDe(c) { var v = c.vol == null ? 100 : c.vol; return v <= 0 ? -40 : Math.round(20 * Math.log10(v / 100) * 2) / 2; }
  /* ---------- 08/12 (estudo ArtCraft, V10): ABAIXAR NA FALA — este take (a música) desce sozinho quando outro take com som "fala" por cima.
     c.duck = {db: quanto desce, s: sensibilidade 1–10}. As regiões são calculadas na hora pelo volume (RMS a cada 10 ms, que o editor já mede para a
     forma de onda) dos OUTROS takes com som que cruzam este: limiar −20 − 4·s dBFS em janela de 50 ms, trecho < 0,1 s some, pausa < 0,5 s é emendada;
     desce 0,3 s antes e volta 0,5 s depois. Vale igual na prévia e no arquivo exportado. Nada é gravado além de c.duck (mexeu nos takes, refaz sozinho). */
  var ONDAR = {}, DUCKR = {};
  /* MEUS PADRÕES (dono, 08/12: "o usuário escolhe o volume padrão sempre que haja fala… didático e ajustável… uma aba de configurações de preset e padrões"):
     preferências do APARELHO (ui_ve_padroes). pct = volume da música durante a fala; s = quanto de voz já conta; tr = rapidez da descida/volta;
     lufsOn/lufs = volume padrão do vídeo exportado; normAlvo = alvo do NORMALIZAR de cada take. */
  var PAD0 = {pct: 25, s: 5, tr: "normal", musVol: 100, lufsOn: 1, lufs: -14, normAlvo: -16, pausaMin: 0.7, pausaFolga: 0.15, pausaNiv: 0.07, fonte: "Montserrat", corTxt: "#ffffff", vinIni: null, vinFim: null, logo: null, logoOp: 70, logoPos: "sd", logoTam: 16, look: "", lut: "", exp: "", fmt: "", fotoDur: 4};
  var PAD = JSON.parse(JSON.stringify(PAD0));
  try { Object.assign(PAD, JSON.parse(localStorage.getItem("ui_ve_padroes") || "{}")); } catch (e) {}
  /* REGRA (dono, 08/12): tudo o que o editor faz SOZINHO respeita os padrões desta aba — menos no projeto que a pessoa começou "do zero" (P.padrao === 0). */
  function pad() { return P && P.padrao === 0 ? PAD0 : PAD; }
  function padGravar() { try { localStorage.setItem("ui_ve_padroes", JSON.stringify(PAD)); } catch (e) {} }
  var DUCK_TR = {rapida: {nome: "Rápida", d: 0.12, u: 0.25, j: 0.3}, normal: {nome: "Normal", d: 0.3, u: 0.5, j: 0.5}, suave: {nome: "Suave", d: 0.7, u: 1.2, j: 0.9}};
  var DUCK_NIV = [["Só um fundo", 12], ["Equilibrado", 25], ["Música presente", 45]], DUCK_S = [["Só voz forte", 3], ["Normal", 5], ["Até voz baixa", 8]];
  function duckTr(c) { return DUCK_TR[c.duck && c.duck.tr] || DUCK_TR.normal; }
  function duckPct(c) { var d = c.duck || {}; return d.pct != null ? d.pct : d.db != null ? Math.round(100 * Math.pow(10, -d.db / 20)) : pad().pct; }
  function duckGat(c) { return P.clips.filter(function (x) { return x.id !== c.id && temSom(x) && !fora(x) && !x.duck && x.trilha !== c.trilha && !trMuda(x.trilha) && ganhoTake(x) > 0 && MID[x.mid] && x.ini < c.ini + c.dur && x.ini + x.dur > c.ini; }); }
  function duckRegs(c) { if (!c.duck) return [];
    var gs = duckGat(c), chave = c.ini + "|" + c.dur + "|" + (c.duck.s || 5) + "|" + (c.duck.tr || "") + "|" + gs.map(function (x) { return [x.id, x.mid, x.ini, x.dur, x.corte || 0, vel(x), ganhoTake(x), ONDAR[x.mid] ? 1 : 0].join(","); }).join(";"), k = DUCKR[c.id];
    if (k && k.chave === chave) return k.reg;
    var falta = gs.filter(function (x) { return ONDAR[x.mid] === undefined; });
    falta.forEach(function (x) { var m = MID[x.mid]; ONDAR[x.mid] = null; analisar(m).then(function (o) { ONDAR[x.mid] = o || false; delete DUCKR[c.id]; try { desenharProp(); desenhar(); } catch (e) {} }); });
    var passo = 0.01, N = Math.max(1, Math.ceil(c.dur / passo)), niv = new Float32Array(N);
    gs.forEach(function (x) { var o = ONDAR[x.mid]; if (!o) return; var G = ganhoTake(x), v = vel(x), a = Math.max(0, Math.floor((x.ini - c.ini) / passo)), b = Math.min(N, Math.ceil((x.ini + x.dur - c.ini) / passo));
      for (var i = a; i < b; i++) { var t = c.ini + i * passo, q = Math.floor(((x.corte || 0) + (t - x.ini) * v) / o.passo); if (q >= 0 && q < o.rms.length) niv[i] += o.rms[q] * G * fade(x, t); } });
    var thr = Math.pow(10, (-20 - 4 * (c.duck.s || 5)) / 20), reg = [], ini = -1;
    for (var i = 0; i <= N; i++) { var on = false; if (i < N) for (var j = Math.max(0, i - 2); j <= Math.min(N - 1, i + 2); j++) if (niv[j] > thr) { on = true; break; }
      if (on && ini < 0) ini = i; else if (!on && ini >= 0) { reg.push([c.ini + ini * passo, c.ini + i * passo]); ini = -1; } }
    var jun = []; reg.forEach(function (r) { var u = jun[jun.length - 1]; if (u && r[0] - u[1] < duckTr(c).j) u[1] = r[1]; else jun.push(r); });
    jun = jun.filter(function (r) { return r[1] - r[0] >= 0.1; });
    DUCKR[c.id] = {chave: chave, reg: jun}; return jun; }
  function duckG(c, t) { if (!c.duck || (c.ctl && ctlOff(c, "duck"))) return 1; var rg = duckRegs(c), k = 0, tr = duckTr(c);
    for (var i = 0; i < rg.length; i++) { var r = rg[i], q = t < r[0] ? 1 - (r[0] - t) / tr.d : t > r[1] ? 1 - (t - r[1]) / tr.u : 1; if (q > k) k = q; if (r[0] - tr.d > t) break; }
    return k <= 0 ? 1 : Math.pow(Math.max(0.01, duckPct(c) / 100), Math.min(1, k)); }
  /* desenho didático: a faixa do take com os trechos de fala marcados e a linha do volume da música descendo e voltando */
  function duckGrafico() { var k = $("veDuckCv"), c = sel(); if (!k || !c || !c.duck) return; var W = k.width = Math.max(200, k.clientWidth * 2), H = k.height = 96, x = k.getContext("2d"), rg = duckRegs(c);
    x.clearRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.05)"; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(95,212,255,.28)"; rg.forEach(function (r) { x.fillRect((r[0] - c.ini) / c.dur * W, 0, Math.max(2, (r[1] - r[0]) / c.dur * W), H); });
    x.strokeStyle = "#E8B54A"; x.lineWidth = 3; x.beginPath(); for (var i = 0; i <= W; i += 2) { var g = duckG(c, c.ini + c.dur * i / W), y = H - 8 - g * (H - 16); if (i) x.lineTo(i, y); else x.moveTo(i, y); } x.stroke();
    var px = (T - c.ini) / c.dur * W; if (px >= 0 && px <= W) { x.fillStyle = "#fff"; x.fillRect(px - 1, 0, 2, H); } }
  function duckOuvir(c) { var rg = duckRegs(c); if (!rg.length) { aviso("Ainda não achei fala por cima deste take", true); return; } var r = rg.filter(function (q) { return q[0] > T + 0.2; })[0] || rg[0]; parar(); T = Math.max(c.ini, r[0] - 1.5); tudo(true); setTimeout(function () { tocar(); }, 60); }
  /* ----- o que os padrões fazem no projeto: vinheta de abertura e de fim, logo como marca-d'água, cor dos takes ----- */
  var LOGO_POS = {se: [-1, -1, "↖ em cima à esquerda"], sd: [1, -1, "↗ em cima à direita"], ie: [-1, 1, "↙ embaixo à esquerda"], id: [1, 1, "↘ embaixo à direita"], c: [0, 0, "● no centro"]};
  function padMid(o) { return o && o.mid && MID[o.mid] && !MID[o.mid].ruim ? MID[o.mid] : null; }
  function padLib(m) { if (P.lib && P.lib.indexOf(m.id) < 0) P.lib.push(m.id); }
  function padLogoGeo(c) { var q = LOGO_POS[PAD.logoPos] || LOGO_POS.sd, tm = lim(+PAD.logoTam || 16, 4, 60); c.esc = tm; c.x = Math.round(q[0] * (50 - tm / 2 - 3)); c.y = Math.round(q[1] * (50 - tm * 0.3 - 4)); c.op = lim(+PAD.logoOp || 70, 5, 100); c.encaixe = "caber"; }
  /* vinheta do fim e logo acompanham o tamanho do vídeo sozinhas (c.pad); quem tirar a marca do take (apagar) fica livre */
  function padAjustar() { var ps = P.clips.filter(function (c) { return c.pad; }); if (!ps.length) return;
    var vi = ps.filter(function (c) { return c.pad === "vinIni"; })[0], vf = ps.filter(function (c) { return c.pad === "vinFim"; })[0], lg = ps.filter(function (c) { return c.pad === "logo"; })[0];
    var ini = vi ? vi.ini + vi.dur : 0, fim = ini; P.clips.forEach(function (c) { if (!c.pad && c.tipo !== "audio" && !fora(c)) fim = Math.max(fim, c.ini + c.dur); }); fim = Math.round(fim * 100) / 100;
    if (vf) vf.ini = fim; if (lg) { lg.ini = ini; lg.dur = Math.max(0.5, Math.round((fim - ini) * 100) / 100); } }
  function padAplicar(oque) { var fez = [], q = oque || {vin: 1, logo: 1, cor: 1};
    if (q.vin) { var mi = padMid(PAD.vinIni), mf = padMid(PAD.vinFim);
      if (mi && !P.clips.some(function (c) { return c.pad === "vinIni"; })) { var d = Math.round(Math.min(mi.dur, 60) * 100) / 100; P.clips.forEach(function (c) { c.ini = Math.round((c.ini + d) * 100) / 100; }); padLib(mi);
        P.clips.push({id: uid(), trilha: "v1", tipo: mi.tipo, mid: mi.id, ini: 0, dur: d, corte: 0, vel: 1, vol: 100, op: 100, esc: 100, x: 0, y: 0, fin: 0, fout: 0, encaixe: "cobrir", pad: "vinIni"}); fez.push("vinheta de abertura"); }
      if (mf && !P.clips.some(function (c) { return c.pad === "vinFim"; })) { padLib(mf); P.clips.push({id: uid(), trilha: "v1", tipo: mf.tipo, mid: mf.id, ini: 0, dur: Math.round(Math.min(mf.dur, 60) * 100) / 100, corte: 0, vel: 1, vol: 100, op: 100, esc: 100, x: 0, y: 0, fin: 0, fout: 0, encaixe: "cobrir", pad: "vinFim"}); fez.push("vinheta de fim"); } }
    if (q.logo) { var ml = padMid(PAD.logo), lg = P.clips.filter(function (c) { return c.pad === "logo"; })[0];
      if (ml && !lg) { padLib(ml); lg = {id: uid(), trilha: "v1", tipo: "imagem", mid: ml.id, ini: 0, dur: 1, corte: 0, vel: 1, vol: 100, op: 100, esc: 100, x: 0, y: 0, fin: 0, fout: 0, pad: "logo"}; padLogoGeo(lg); padAjustar.call(null); lg.trilha = novaTrilha("v"); P.pilha = pilha().concat(lg.trilha); P.clips.push(lg); fez.push("logo"); }
      else if (ml && lg) { lg.mid = ml.id; padLogoGeo(lg); } }
    if (q.cor && (PAD.look || PAD.lut)) { var n = 0; P.clips.forEach(function (c) { if (!c.pad && (c.tipo === "video" || c.tipo === "imagem")) { padCor(c); n++; } }); if (n) fez.push("cor em " + n + (n > 1 ? " takes" : " take")); }
    padAjustar(); return fez; }
  function padCor(c) { var pd = pad(); if (pd.look && window.BWCor) { var g = pd.look.charAt(0) === "p" && pd.look.length < 4 ? (predefCor()[+pd.look.slice(1)] || {}).g : (BWCor.LOOKS[pd.look] || {}).g; if (g) { c.grade = comCorr(c, g); c.look = pd.look; } }
    if (pd.lut && window.BWCorNos) { var L = (BWCorNos.luts() || []).filter(function (x) { return x.id === pd.lut; })[0]; if (L && !c.nos) c.nos = BWCorNos.linha([["lut", {lut: L.id, nome: L.nome}]]); } }
  function padResumo() { var l = []; if (PAD.fmt) l.push("formato " + PAD.fmt); if (padMid(PAD.vinIni)) l.push("vinheta de abertura"); if (padMid(PAD.vinFim)) l.push("vinheta de fim"); if (padMid(PAD.logo)) l.push("sua logo no canto"); l.push("letra " + PAD.fonte);
    if (PAD.look || PAD.lut) l.push("sua cor nos takes"); l.push("música a " + PAD.pct + "% na fala"); if (PAD.exp) l.push("exportação " + ((PRONTOS.filter(function (x) { return x.id === PAD.exp; })[0] || {}).nome || "").toLowerCase()); return l; }
  /* ao começar um projeto: MEU PADRÃO ou DO ZERO (dono, 08/12) */
  function padPerguntar() { if (navigator.webdriver && !window.__vePadTeste) return Promise.resolve(null);
    return new Promise(function (ok) { var j = janela("veJanIni", "COMO VOCÊ QUER COMEÇAR?", '<div class="ve-ini"><button type="button" class="ve-bt ve-ini-b pri" data-ini="pad"><i>⭐</i><b>COM O MEU PADRÃO</b><small>' + esc(padResumo().join(" · ")) + '</small></button>'
        + '<button type="button" class="ve-bt ve-ini-b" data-ini="zero"><i>▢</i><b>DO ZERO</b><small>Projeto limpo, com os ajustes de fábrica</small></button></div><div class="ve-linha"><button class="ve-bt" type="button" data-ini="ver">⚙ VER E MUDAR MEUS PADRÕES</button></div>');
      var feito = false, fim = function (v) { if (feito) return; feito = true; ok(v); };
      j.addEventListener("click", function (e) { var b = e.target.closest("[data-ini]"); if (!b) { if (e.target.closest("[data-fechar]")) fim(null); return; } var a = b.dataset.ini; if (a === "ver") { abrirPadroes(); return; }
        if (a === "zero") { P.padrao = 0; aviso("Projeto do zero"); } else { P.padrao = 1; if (PAD.fmt && (FMT[PAD.fmt]) && !P.cfgOk) { P.fmt = PAD.fmt; try { $("veFmt").value = P.fmt; formato(); } catch (x) {} } var fz = padAplicar({vin: 1, logo: 1}); aviso("⭐ Meu padrão" + (fz.length ? ": " + fz.join(", ") : " ligado neste projeto")); }
        fecharJan(j); tudo(); fim(a); }); }); }
  var PADABA = "som", EXPPAD = "";
  function abrirPadroes() {
    var chips = function (id, lista, v) { return '<div class="ve-chips" id="' + id + '">' + lista.map(function (o) { return '<button type="button" data-v="' + o[1] + '"' + (String(o[1]) === String(v) ? ' class="on"' : "") + ">" + o[0] + "</button>"; }).join("") + "</div>"; };
    var arq = function (k, rot, aceita, dica) { return '<div class="ve-pd-arq" data-arq="' + k + '"><b>' + rot + '</b><span class="ve-pd-nome"></span><label class="ve-bt ve-imp" role="button">ESCOLHER<input type="file" accept="' + aceita + '" data-pdarq="' + k + '"></label><button class="ve-bt" type="button" data-pdtira="' + k + '" aria-label="Tirar">✕</button><small>' + dica + '</small></div>'; };
    var looks = [["Sem cor pronta", ""]].concat(window.BWCor ? Object.keys(BWCor.LOOKS).map(function (k) { return [BWCor.LOOKS[k].nome || k, k]; }) : []).concat(predefCor().map(function (q, i) { return ["★ " + q.nome, "p" + i]; }));
    var luts = [["Sem LUT", ""]].concat(window.BWCorNos ? (BWCorNos.luts() || []).map(function (x) { return [x.nome, x.id]; }) : []);
    var selO = function (id, lista, v) { return '<select class="ve-sel" id="' + id + '">' + lista.map(function (o) { return '<option value="' + esc(String(o[1])) + '"' + (String(o[1]) === String(v) ? " selected" : "") + ">" + esc(String(o[0])) + "</option>"; }).join("") + "</select>"; };
    var legE = "karaoke"; try { legE = localStorage.getItem("ui_ve_leg_est") || legE; } catch (e) {}
    var j = janela("veJanPad", "⭐ MEUS PADRÕES", '<p class="ve-nota">Escolha uma vez o seu jeito. Tudo o que o editor faz sozinho passa a seguir estes padrões — e você ainda muda em cada take. Fica guardado neste aparelho.</p>'
      + '<div class="ve-exp-abas" role="tablist">' + [["som", "🔊 SOM"], ["texto", "Aa TEXTO"], ["marca", "★ MARCA"], ["cor", "🎨 COR"], ["exp", "⬇ EXPORTAR"], ["proj", "▦ PROJETO"]].map(function (a) { return '<button type="button" class="ve-bt" role="tab" data-pdaba="' + a[0] + '">' + a[1] + "</button>"; }).join("") + "</div>"
      + '<div data-pdpn="som"><p class="ve-sub">🎚 MÚSICA QUANDO HÁ FALA OU DEPOIMENTO</p><label><span>Volume da música na fala</span><input type="range" id="vePdPct" min="5" max="80" step="1"><output id="vePdPctO"></output></label>' + chips("vePdNiv", DUCK_NIV, PAD.pct)
      + '<p class="ve-nota" style="margin:0 0 4px">O que já conta como fala</p>' + chips("vePdS", DUCK_S, PAD.s) + '<p class="ve-nota" style="margin:0 0 4px">Descer e voltar</p>' + chips("vePdTr", Object.keys(DUCK_TR).map(function (q) { return [DUCK_TR[q].nome, q]; }), PAD.tr)
      + '<p class="ve-sub">🎵 VOLUME DA MÚSICA AO ENTRAR</p>' + chips("vePdMus", [["100%", 100], ["70%", 70], ["50%", 50], ["35%", 35]], PAD.musVol)
      + '<p class="ve-sub">🔊 VOLUME DO VÍDEO PRONTO</p><label class="ve-px"><input type="checkbox" id="vePdLu"> Deixar o vídeo exportado no volume padrão, sem estourar</label>' + chips("vePdLufs", [["Redes sociais (−14)", -14], ["Podcast e fala (−16)", -16], ["TV e cinema (−23)", -23]], PAD.lufs)
      + '<p class="ve-sub">🔊 BOTÃO NORMALIZAR DE CADA TAKE</p>' + chips("vePdNorm", [["Mais baixo", -20], ["Padrão", -16], ["Mais alto", -12]], PAD.normAlvo) + "</div>"
      + '<div data-pdpn="texto"><p class="ve-sub">Aa LETRA DOS TEXTOS NOVOS</p><label class="um"><span>Fonte</span>' + selO("vePdFonte", FONTES.map(function (f) { return [f, f]; }), PAD.fonte) + '</label><label class="um"><span>Cor</span><input type="color" id="vePdCorT"></label><p class="ve-pd-amostra" id="vePdAm">Seu texto aqui</p>'
      + '<p class="ve-sub">📝 ESTILO DA LEGENDA AUTOMÁTICA</p><label class="um"><span>Estilo</span>' + selO("vePdLeg", LEG_EST.map(function (q) { return [q[1], q[0]]; }), legE) + "</label></div>"
      + '<div data-pdpn="marca"><p class="ve-sub">🎬 VINHETAS</p>' + arq("vinIni", "Abertura", "video/*,image/*", "Entra no começo do vídeo") + arq("vinFim", "Encerramento", "video/*,image/*", "Fica sempre no fim, mesmo quando o vídeo cresce")
      + '<p class="ve-sub">◈ LOGO COMO MARCA-D’ÁGUA</p>' + arq("logo", "Logo", "image/*", "PNG com fundo transparente fica melhor") + '<p class="ve-nota" style="margin:0 0 4px">Onde fica</p>' + chips("vePdPos", Object.keys(LOGO_POS).map(function (k) { return [LOGO_POS[k][2], k]; }), PAD.logoPos)
      + '<label><span>Transparência</span><input type="range" id="vePdOp" min="10" max="100" step="5"><output id="vePdOpO"></output></label><label><span>Tamanho</span><input type="range" id="vePdTam" min="6" max="40" step="1"><output id="vePdTamO"></output></label>'
      + '<div class="ve-pd-tela" id="vePdTela" aria-label="Onde a logo aparece"><i id="vePdTelaL"></i></div></div>'
      + '<div data-pdpn="cor"><p class="ve-sub">🎨 COR DOS TAKES NOVOS</p><label class="um"><span>Cor pronta ou sua predefinição</span>' + selO("vePdLook", looks, PAD.look) + '</label><label class="um"><span>LUT (as que você importou na COR AVANÇADA)</span>' + selO("vePdLut", luts, PAD.lut) + '</label><p class="ve-nota">Cada vídeo ou foto que entrar no projeto já chega com essa cor. Para guardar uma cor sua, ajuste um take e use ★ SALVAR PREDEFINIÇÃO; para LUT, importe o .cube na COR AVANÇADA.</p></div>'
      + '<div data-pdpn="exp"><p class="ve-sub">⬇ FORMATO QUE JÁ VEM ESCOLHIDO AO EXPORTAR</p>' + selO("vePdExp", [["O último que usei", ""]].concat(PRONTOS.map(function (q) { return [q.nome + " — " + q.sub, q.id]; })), PAD.exp)
      + '<p class="ve-sub">📁 PASTA DE ENVIO</p><p class="ve-nota" id="vePdPasta"></p><div class="ve-linha"><button class="ve-bt" type="button" id="vePdPastaB">' + (TEM_PASTA ? "ESCOLHER A PASTA" : "NESTE APARELHO VAI PARA DOWNLOADS") + "</button></div></div>"
      + '<div data-pdpn="proj"><p class="ve-sub">▦ FORMATO DO PROJETO NOVO</p>' + chips("vePdFmt", [["O que estiver aberto", ""], ["9:16 em pé", "9:16"], ["16:9 deitado", "16:9"], ["1:1 quadrado", "1:1"], ["4:5 feed", "4:5"]], PAD.fmt)
      + '<p class="ve-sub">🖼 QUANTO TEMPO CADA FOTO FICA</p>' + chips("vePdFoto", [["2 s", 2], ["3 s", 3], ["4 s", 4], ["5 s", 5], ["8 s", 8]], PAD.fotoDur) + "</div>"
      + '<div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt pri" type="button" data-fechar>PRONTO</button><button class="ve-bt" type="button" id="vePdUsar">＋ USAR NESTE PROJETO AGORA</button><button class="ve-bt" type="button" id="vePdZerar">↺ VOLTAR AO ORIGINAL</button></div>');
    var g = function (id) { return $(id); };
    var pinta = function () { g("vePdPctO").textContent = PAD.pct + "%"; g("vePdPct").value = PAD.pct; g("vePdOp").value = PAD.logoOp; g("vePdOpO").textContent = PAD.logoOp + "%"; g("vePdTam").value = PAD.logoTam; g("vePdTamO").textContent = PAD.logoTam + "%"; g("vePdCorT").value = PAD.corTxt; g("vePdFonte").value = PAD.fonte; g("vePdLook").value = PAD.look; g("vePdLut").value = PAD.lut; g("vePdExp").value = PAD.exp;
      [["vePdNiv", PAD.pct], ["vePdS", PAD.s], ["vePdTr", PAD.tr], ["vePdMus", PAD.musVol], ["vePdLufs", PAD.lufs], ["vePdNorm", PAD.normAlvo], ["vePdPos", PAD.logoPos], ["vePdFmt", PAD.fmt], ["vePdFoto", PAD.fotoDur]].forEach(function (q) { g(q[0]).querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === String(q[1])); }); });
      g("vePdLu").checked = !!PAD.lufsOn; j.querySelectorAll("[data-pdaba]").forEach(function (b) { b.classList.toggle("on", b.dataset.pdaba === PADABA); }); j.querySelectorAll("[data-pdpn]").forEach(function (x) { x.hidden = x.dataset.pdpn !== PADABA; });
      j.querySelectorAll("[data-arq]").forEach(function (x) { var m = padMid(PAD[x.dataset.arq]); x.querySelector(".ve-pd-nome").textContent = m ? "✓ " + m.nome : "nenhum arquivo"; x.classList.toggle("tem", !!m); });
      var am = g("vePdAm"); am.style.fontFamily = "'" + PAD.fonte + "',sans-serif"; am.style.color = PAD.corTxt; try { garantirFonte(PAD.fonte); } catch (e) {}
      var q = LOGO_POS[PAD.logoPos] || LOGO_POS.sd, tl = g("vePdTelaL"), ml = padMid(PAD.logo); tl.style.width = PAD.logoTam * 1.6 + "%"; tl.style.opacity = PAD.logoOp / 100; tl.style.left = q[0] < 0 ? "5%" : q[0] > 0 ? "auto" : "50%"; tl.style.right = q[0] > 0 ? "5%" : "auto"; tl.style.top = q[1] < 0 ? "6%" : q[1] > 0 ? "auto" : "50%"; tl.style.bottom = q[1] > 0 ? "6%" : "auto"; tl.style.transform = "translate(" + (q[0] ? 0 : -50) + "%," + (q[1] ? 0 : -50) + "%)"; tl.style.backgroundImage = ml ? "url(" + ml.url + ")" : ""; tl.textContent = ml ? "" : "LOGO";
      g("vePdPasta").textContent = PASTAS.export ? "📁 " + PASTAS.export.name : "Os vídeos prontos vão para Downloads.";
      padGravar(); };
    g("vePdPct").oninput = function () { PAD.pct = +this.value; pinta(); }; g("vePdOp").oninput = function () { PAD.logoOp = +this.value; pinta(); }; g("vePdTam").oninput = function () { PAD.logoTam = +this.value; pinta(); };
    g("vePdLu").onchange = function () { PAD.lufsOn = this.checked ? 1 : 0; pinta(); }; g("vePdCorT").oninput = function () { PAD.corTxt = this.value; pinta(); };
    g("vePdFonte").onchange = function () { PAD.fonte = this.value; pinta(); }; g("vePdLook").onchange = function () { PAD.look = this.value; pinta(); }; g("vePdLut").onchange = function () { PAD.lut = this.value; pinta(); }; g("vePdExp").onchange = function () { PAD.exp = this.value; pinta(); };
    g("vePdLeg").onchange = function () { try { localStorage.setItem("ui_ve_leg_est", this.value); } catch (e) {} };
    g("vePdPastaB").onclick = function () { if (TEM_PASTA) abrirCfg(); };
    j.addEventListener("change", async function (e) { var k = e.target.dataset && e.target.dataset.pdarq; if (!k) return; var f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return; var t = tipoDe(f); if (t !== "video" && t !== "imagem") { aviso("Escolha um vídeo ou uma imagem", true); return; }
      aviso("⏳ Guardando…"); try { var m = await porMidia(await copiaSegura(f), f.name, t, null, 0, "", false); if (m.ruim) { aviso("Este arquivo não abre aqui", true); return; } PAD[k] = {mid: m.id, nome: m.nome}; aviso("✓ Guardado nos seus padrões"); pinta(); } catch (x) { aviso("Não consegui guardar o arquivo", true); } });
    j.addEventListener("click", function (e) { var ab = e.target.closest("[data-pdaba]"), tr = e.target.closest("[data-pdtira]"), b = e.target.closest(".ve-chips button");
      if (ab) { PADABA = ab.dataset.pdaba; pinta(); return; } if (tr) { PAD[tr.dataset.pdtira] = null; pinta(); return; } if (!b) return; var id = b.parentNode.id, v = b.dataset.v;
      if (id === "vePdNiv") PAD.pct = +v; else if (id === "vePdS") PAD.s = +v; else if (id === "vePdTr") PAD.tr = v; else if (id === "vePdMus") PAD.musVol = +v; else if (id === "vePdLufs") PAD.lufs = +v; else if (id === "vePdNorm") PAD.normAlvo = +v; else if (id === "vePdPos") PAD.logoPos = v; else if (id === "vePdFmt") PAD.fmt = v; else if (id === "vePdFoto") PAD.fotoDur = +v; pinta(); });
    g("vePdUsar").onclick = function () { gravarHist(); P.padrao = 1; var fz = padAplicar(); tudo(); aviso(fz.length ? "⭐ No projeto: " + fz.join(", ") : "Padrões ligados neste projeto"); };
    g("vePdZerar").onclick = function () { if (!confirm("Voltar todos os padrões ao original? Suas vinhetas e a logo saem dos padrões (os arquivos continuam no aparelho).")) return; PAD = JSON.parse(JSON.stringify(PAD0)); pinta(); };
    pinta(); }
  function duckTxt(c) { var gs = duckGat(c), n = duckRegs(c).length; return !gs.length ? "Ponha um take com fala (vídeo ou narração) em outra camada, por cima deste." : gs.some(function (x) { return ONDAR[x.mid] == null; }) ? "Ouvindo os outros takes…" : gs.every(function (x) { return ONDAR[x.mid] === false; }) ? "Não consegui medir o som dos outros takes (arquivo grande demais)." : n ? "Abaixa em " + n + (n > 1 ? " trechos" : " trecho") + " de fala — vale na prévia e no vídeo." : "Não achei fala por cima deste take — aumente a sensibilidade."; }
  async function duckPreparar() { var ms = {}; P.clips.forEach(function (c) { if (c.duck) duckGat(c).forEach(function (x) { ms[x.mid] = 1; }); });
    for (var id in ms) { if (!ONDAR[id]) { try { ONDAR[id] = (await analisar(MID[id])) || false; } catch (e) { ONDAR[id] = false; } } } DUCKR = {}; }
  /* ---------- 08/12 (estudo ArtCraft, V11): TIRAR PAUSAS — acha os silêncios do take pelo volume (o mesmo RMS de 10 ms da forma de onda), mostra quantos são e
     quanto tempo sai, e só corta quando a pessoa confirma. O take vira pedaços colados e o que vem depois na MESMA camada anda para trás.
     Silêncio = volume abaixo de uma fração do volume normal do próprio take (assim vale para gravação baixa ou alta). */
  function pausasDe(c, o, op) { var v = vel(c), a = Math.max(0, Math.floor((c.corte || 0) / o.passo)), b = Math.min(o.rms.length, Math.ceil(((c.corte || 0) + c.dur * v) / o.passo)); if (b - a < 20) return {fica: [[0, c.dur]], n: 0, sai: 0};
    var ord = Array.prototype.slice.call(o.rms.subarray(a, b)).sort(function (x, y) { return x - y; }), ref = ord[Math.floor(ord.length * 0.9)] || 0; if (ref < 0.002) return {fica: [[0, c.dur]], n: 0, sai: 0, mudo: 1};
    var thr = ref * op.niv, minP = Math.max(2, Math.round(op.min * v / o.passo)), fol = op.folga * v / o.passo, cortes = [], ini = -1;
    for (var i = a; i <= b; i++) { var q = i < b && o.rms[i] < thr; if (q && ini < 0) ini = i; else if (!q && ini >= 0) { if (i - ini >= minP) { var x0 = ini === a ? ini : ini + fol, x1 = i === b ? i : i - fol; if (x1 - x0 > 5) cortes.push([x0, x1]); } ini = -1; } }
    var fica = [], p = a; cortes.forEach(function (k) { if (k[0] - p > 3) fica.push([p, k[0]]); p = k[1]; }); if (b - p > 3) fica.push([p, b]);
    var seg = fica.map(function (k) { return [Math.round((k[0] * o.passo - (c.corte || 0)) / v * 100) / 100, Math.round((k[1] * o.passo - (c.corte || 0)) / v * 100) / 100]; }).filter(function (k) { return k[1] - k[0] >= 0.08; });
    var dur = seg.reduce(function (t, k) { return t + k[1] - k[0]; }, 0); return {fica: seg, n: cortes.length, sai: Math.max(0, Math.round((c.dur - dur) * 100) / 100)}; }
  function pausasCortar(c, r) { if (!r.n || !r.fica.length) return 0; gravarHist(); var t = c.ini, novos = [], fimAnt = c.ini + c.dur;
    r.fica.forEach(function (k, i) { var n = JSON.parse(JSON.stringify(c)); n.id = i ? uid() : c.id; n.corte = Math.round(((c.corte || 0) + k[0] * vel(c)) * 100) / 100; n.dur = Math.round((k[1] - k[0]) * 100) / 100; n.ini = Math.round(t * 100) / 100; if (i) { n.fin = 0; delete n.trans; } if (i < r.fica.length - 1) n.fout = 0; t += n.dur; novos.push(n); });
    var sai = fimAnt - t; P.clips = P.clips.filter(function (x) { return x.id !== c.id; }); P.clips.forEach(function (x) { if (x.trilha === c.trilha && x.ini >= fimAnt - 0.02) x.ini = Math.round((x.ini - sai) * 100) / 100; });
    P.clips = P.clips.concat(novos); SEL = novos[0].id; tudo(); return novos.length; }
  function abrirPausas(c) { var m = MID[c.mid]; if (!m) return; var chips = function (id, lista, v) { return '<div class="ve-chips" id="' + id + '">' + lista.map(function (o) { return '<button type="button" data-v="' + o[1] + '"' + (String(o[1]) === String(v) ? ' class="on"' : "") + ">" + o[0] + "</button>"; }).join("") + "</div>"; };
    var j = janela("veJanPausa", "✂ TIRAR PAUSAS", '<p class="ve-nota">O editor acha os silêncios deste take e tira de uma vez. Nada é cortado até você tocar em CORTAR — e o desfazer traz tudo de volta.</p><canvas id="vePsCv" class="ve-duck-cv" style="height:56px"></canvas><p class="ve-nota" id="vePsTxt" style="margin:4px 0 8px">Ouvindo o take…</p>'
      + '<p class="ve-nota" style="margin:0 0 4px">Pausa a partir de</p>' + chips("vePsMin", [["0,4 s", 0.4], ["0,7 s", 0.7], ["1 s", 1], ["1,5 s", 1.5], ["2 s", 2]], PAD.pausaMin)
      + '<p class="ve-nota" style="margin:0 0 4px">Respiro que fica antes e depois da fala</p>' + chips("vePsFol", [["Curto", 0.08], ["Normal", 0.15], ["Largo", 0.3]], PAD.pausaFolga)
      + '<p class="ve-nota" style="margin:0 0 4px">O que é silêncio</p>' + chips("vePsNiv", [["Só silêncio total", 0.03], ["Normal", 0.07], ["Até respiração", 0.14]], PAD.pausaNiv)
      + '<div class="ve-linha"><button class="ve-bt pri" type="button" id="vePsIr" disabled>✂ CORTAR</button><button class="ve-bt" type="button" data-fechar>CANCELAR</button></div>');
    var o = null, r = null, calc = function () { if (!o) return; r = pausasDe(c, o, {min: PAD.pausaMin, folga: PAD.pausaFolga, niv: PAD.pausaNiv}); padGravar();
        [["vePsMin", PAD.pausaMin], ["vePsFol", PAD.pausaFolga], ["vePsNiv", PAD.pausaNiv]].forEach(function (q) { $(q[0]).querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === String(q[1])); }); });
        $("vePsTxt").innerHTML = r.mudo ? "Este take está em silêncio." : r.n ? "Achei <b>" + r.n + (r.n > 1 ? " pausas" : " pausa") + "</b> · saem <b>" + String(r.sai.toFixed(1)).replace(".", ",") + " s</b> · o take vai de " + fmtT(c.dur) + " para <b>" + fmtT(c.dur - r.sai) + "</b>" : "Não achei pausa com esses ajustes."; $("vePsIr").disabled = !r.n;
        var k = $("vePsCv"), W = k.width = Math.max(200, k.clientWidth * 2), H = k.height = 112, x = k.getContext("2d"), v = vel(c), a = (c.corte || 0) / o.passo, n = c.dur * v / o.passo; x.clearRect(0, 0, W, H); x.fillStyle = "rgba(255,90,90,.22)"; x.fillRect(0, 0, W, H);
        x.fillStyle = "rgba(47,208,138,.25)"; r.fica.forEach(function (q) { x.fillRect(q[0] / c.dur * W, 0, (q[1] - q[0]) / c.dur * W, H); }); x.fillStyle = "rgba(255,255,255,.8)"; var mx = 0.001; for (var i = 0; i < n; i++) if (o.pico[Math.floor(a + i)] > mx) mx = o.pico[Math.floor(a + i)];
        for (var px = 0; px < W; px += 2) { var pk = o.pico[Math.floor(a + px / W * n)] || 0, h = Math.max(1, pk / mx * (H - 6)); x.fillRect(px, (H - h) / 2, 1.5, h); } };
    analisar(m).then(function (res) { if (!$("veJanPausa")) return; if (!res) { $("vePsTxt").textContent = "Não consegui ler o som deste take" + (m.blob && m.blob.size > ONDA_MAX ? " (arquivo grande demais para medir no aparelho)." : "."); return; } o = res; calc(); });
    j.addEventListener("click", function (e) { var b = e.target.closest(".ve-chips button"); if (!b) return; var id = b.parentNode.id, vv = +b.dataset.v; if (id === "vePsMin") PAD.pausaMin = vv; else if (id === "vePsFol") PAD.pausaFolga = vv; else PAD.pausaNiv = vv; calc(); });
    $("vePsIr").onclick = function () { if (!r || !r.n) return; var n = pausasCortar(c, r); fecharJan(j); aviso("✂ " + r.n + (r.n > 1 ? " pausas tiradas" : " pausa tirada") + " · −" + String(r.sai.toFixed(1)).replace(".", ",") + " s"); }; }
  /* ---------- 08/12 (V10): CORTAR PELO TEXTO — o take é transcrito (só o SOM dele vai para a IA Brightway, depois do confirm), as palavras aparecem para
     tocar e riscar, e o CORTAR tira os trechos riscados (mesmo corte do TIRAR PAUSAS: pedaços colados, o resto da camada anda, desfazer devolve).
     As palavras ficam guardadas em tempo de MÍDIA (TXC por mídia), então dividir/aparar o take não perde a transcrição. */
  var TXC = {}, TX_VICIO = /^(é{2,}|e{3,}|ã+h*|hã+|ahn+|ah+|eh+|ih+|uh+|hum+|hm+|hmm+|uhum|aham|né|tá)$/i;
  function txLimpa(w) { return String(w || "").toLowerCase().replace(/[.,!?;:…"“”()\-–—]/g, "").trim(); }
  function txPal(c) { var t = TXC[c.mid]; if (!t) return null; var a = c.corte || 0, b = a + c.dur * vel(c); return t.pal.filter(function (w) { return (w.i + w.f) / 2 >= a && (w.i + w.f) / 2 <= b; }); }
  function txCoberto(c) { var t = TXC[c.mid]; if (!t) return false; var a = c.corte || 0, b = a + c.dur * vel(c); return t.faixas.some(function (f) { return f[0] <= a + 0.05 && f[1] >= b - 0.05; }); }
  /* palavras riscadas → pedaços que FICAM (tempo do clipe). Cada corte vai do fim da palavra anterior (ou 0,04 s antes) até o começo da seguinte. */
  function txFica(c, pal, fora) { var v = vel(c), a = c.corte || 0, cortes = [], i = 0, n = pal.length;
    while (i < n) { if (!fora[i]) { i++; continue; } var j = i; while (j + 1 < n && fora[j + 1]) j++;
      var x0 = i === 0 ? Math.min(pal[i].i, a + 0.0) : Math.max(pal[i - 1].f, pal[i].i - 0.04), x1 = j === n - 1 ? a + c.dur * v : Math.min(pal[j + 1].i, pal[j].f + 0.04);
      if (i === 0) x0 = a; if (x1 - x0 > 0.03) cortes.push([x0, x1]); i = j + 1; }
    var fica = [], p = a; cortes.forEach(function (k) { if (k[0] - p > 0.05) fica.push([p, k[0]]); p = k[1]; }); if (a + c.dur * v - p > 0.05) fica.push([p, a + c.dur * v]);
    var seg = fica.map(function (k) { return [Math.round((k[0] - a) / v * 100) / 100, Math.round((k[1] - a) / v * 100) / 100]; }).filter(function (k) { return k[1] - k[0] >= 0.08; });
    var dur = seg.reduce(function (t, k) { return t + k[1] - k[0]; }, 0); return {fica: seg, n: cortes.length, sai: Math.max(0, Math.round((c.dur - dur) * 100) / 100)}; }
  async function txOuvir(c, prog, parou) { var m = MID[c.mid]; if (!m || !m.blob || !window.BWLegendas) return {erro: "sem"};
    var a = c.corte || 0, b = a + c.dur * vel(c), s = null;
    try { s = m.avchd ? await m.avchd.lerSom(Math.max(0, a - 0.05), b + 0.05) : await BWProxy._lerSom(m.blob, {}); } catch (e) { s = null; }
    if (!s || !s.L || !s.L.length) return {erro: "semsom"};
    var sr = s.sr || 48000, o0 = m.avchd ? Math.max(0, a - 0.05) : 0, ia = Math.max(0, Math.floor((a - o0) * sr)), ib = Math.min(s.L.length, Math.ceil((b - o0) * sr)); if (ib - ia < sr * 0.3) return {erro: "semsom"};
    var r = await BWLegendas.transcrever({L: s.L.subarray(ia, ib), R: (s.R || s.L).subarray(ia, ib), sr: sr}, {lang: "pt", cancelar: parou, aoProgredir: prog});
    if (r.erro) return r;
    var t = TXC[c.mid] = TXC[c.mid] || {pal: [], faixas: []}; t.pal = t.pal.filter(function (w) { return (w.i + w.f) / 2 < a || (w.i + w.f) / 2 > b; })
      .concat((r.palavras || []).map(function (w) { return {w: w.w, i: a + w.i, f: a + w.f}; })).sort(function (x, y) { return x.i - y.i; }); t.faixas.push([a, b]); t.exato = r.exato !== false;
    return {ok: 1}; }
  function abrirTexto(c) { var m = c && MID[c.mid]; if (!m || !temSom(c)) { aviso("Escolha um take com fala", true); return; }
    var j = janela("veJanTx", "✍ CORTAR PELO TEXTO", '<p class="ve-nota">O editor escreve o que foi dito neste take. Toque nas palavras que quer tirar (elas ficam riscadas) e depois em CORTAR. O desfazer traz tudo de volta.</p><div id="veTxCorpo"></div>');
    var pal = null, fora = [], ult = -1, faixa = 0, r = null;
    function res() { r = txFica(c, pal, fora); var q = fora.filter(Boolean).length; $("veTxRes").innerHTML = q ? "Saem <b>" + q + (q > 1 ? " palavras" : " palavra") + "</b> · <b>" + String(r.sai.toFixed(1)).replace(".", ",") + " s</b> · o take vai de " + fmtT(c.dur) + " para <b>" + fmtT(c.dur - r.sai) + "</b>" : "Nenhuma palavra riscada."; $("veTxIr").disabled = !q || !r.fica.length;
      $("veTxLista").querySelectorAll("button").forEach(function (b) { b.classList.toggle("fora", !!fora[+b.dataset.i]); }); }
    function marca(fn) { var q = 0; pal.forEach(function (w, i) { if (!fora[i] && fn(w, i)) { fora[i] = 1; q++; } }); res(); aviso(q ? "✍ " + q + (q > 1 ? " palavras riscadas" : " palavra riscada") : "Não achei nada para riscar", !q); }
    function lista() { pal = txPal(c) || []; fora = pal.map(function () { return 0; });
      if (!pal.length) { $("veTxCorpo").innerHTML = '<p class="ve-nota">Não achei fala neste take.</p><div class="ve-linha"><button class="ve-bt" type="button" data-fechar>FECHAR</button></div>'; return; }
      $("veTxCorpo").innerHTML = (TXC[c.mid].exato ? "" : '<p class="ve-nota" style="color:#FFB547">O tempo de cada palavra é aproximado nesta transcrição — confira o corte ouvindo.</p>')
        + '<div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt" type="button" id="veTxVic" title="éé, hum, ãh, né…">RISCAR VÍCIOS (éé, hum, né)</button><button class="ve-bt" type="button" id="veTxRep" title="Palavra dita duas vezes seguidas">RISCAR REPETIDAS</button><button class="ve-bt" type="button" id="veTxFx" title="Toque na primeira e na última palavra do trecho">↔ RISCAR UM TRECHO</button><button class="ve-bt" type="button" id="veTxLimpa">LIMPAR</button></div>'
        + '<div class="ve-linha"><input type="text" id="veTxBusca" placeholder="Riscar toda vez que aparece… (ex.: tipo)" style="flex:1;min-width:0;font-size:16px"><button class="ve-bt" type="button" id="veTxBuscaIr">RISCAR</button></div>'
        + '<div id="veTxLista" class="ve-tx-lista">' + pal.map(function (w, i) { return '<button type="button" data-i="' + i + '">' + esc(w.w) + "</button>"; }).join("") + '</div><p class="ve-nota" id="veTxRes" style="margin:6px 0 8px"></p>'
        + '<div class="ve-linha"><button class="ve-bt pri" type="button" id="veTxIr" disabled>✂ CORTAR</button><button class="ve-bt" type="button" id="veTxOuvir">▶ OUVIR A PALAVRA</button><button class="ve-bt" type="button" data-fechar>CANCELAR</button></div>';
      $("veTxLista").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var i = +b.dataset.i;
        if (faixa === 1) { ult = i; faixa = 2; aviso("Agora toque na última palavra do trecho"); return; }
        if (faixa === 2 || (e.shiftKey && ult >= 0)) { var x = Math.min(ult, i), y = Math.max(ult, i); for (var k = x; k <= y; k++) fora[k] = 1; faixa = 0; $("veTxFx").classList.remove("on"); ult = i; res(); return; }
        fora[i] = fora[i] ? 0 : 1; ult = i; res(); };
      $("veTxVic").onclick = function () { marca(function (w) { return TX_VICIO.test(txLimpa(w.w)); }); };
      $("veTxRep").onclick = function () { marca(function (w, i) { return i > 0 && txLimpa(w.w) && txLimpa(w.w) === txLimpa(pal[i - 1].w); }); };
      $("veTxFx").onclick = function () { faixa = faixa ? 0 : 1; this.classList.toggle("on", !!faixa); if (faixa) aviso("Toque na primeira palavra do trecho"); };
      $("veTxLimpa").onclick = function () { fora = pal.map(function () { return 0; }); res(); };
      var busca = function () { var q = txLimpa($("veTxBusca").value); if (!q) return; var qs = q.split(/\s+/); marca(function (w, i) { for (var k = 0; k < qs.length; k++) { var o = pal[i - k]; if (o && qs.every(function (x, n) { return pal[i - k + n] && txLimpa(pal[i - k + n].w) === x; })) return true; } return false; }); };
      $("veTxBuscaIr").onclick = busca; $("veTxBusca").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); busca(); } };
      $("veTxOuvir").onclick = function () { if (ult < 0) { aviso("Toque numa palavra primeiro", true); return; } var t = c.ini + (pal[ult].i - (c.corte || 0)) / vel(c); irPara(Math.max(c.ini, t - 0.3)); if (!TOCANDO) tocar(); setTimeout(function () { if (TOCANDO) parar(); }, 1400); };
      $("veTxIr").onclick = function () { if (!r || !r.fica.length) return; var q = fora.filter(Boolean).length, sai = r.sai; pausasCortar(c, {n: r.n, fica: r.fica}); fecharJan(j); aviso("✍ " + q + (q > 1 ? " palavras tiradas" : " palavra tirada") + " · −" + String(sai.toFixed(1)).replace(".", ",") + " s"); };
      res(); }
    if (txCoberto(c)) { lista(); return; }
    $("veTxCorpo").innerHTML = '<p class="ve-nota">Para escrever a fala, o <b>som deste take</b> (só o som, ' + fmtT(c.dur) + ') vai para a IA Brightway. Nada fica guardado lá. Precisa estar com a conta aberta.</p><div class="ve-barra" hidden id="veTxBar"><i id="veTxBarI" style="width:0%"></i></div><p class="ve-nota" id="veTxEt"></p><div class="ve-linha"><button class="ve-bt pri" type="button" id="veTxComeca">✍ ESCREVER A FALA</button><button class="ve-bt" type="button" data-fechar>CANCELAR</button></div>';
    $("veTxComeca").onclick = async function () { if (!confirm("O som deste take vai para a IA Brightway para ser escrito. Continuar?")) return; var parou = false; this.disabled = true; $("veTxBar").hidden = false; $("veTxEt").textContent = "Lendo o som do take…";
      var x = await txOuvir(c, function (p) { if ($("veTxBarI")) { $("veTxBarI").style.width = Math.round(10 + p.pct * 0.9) + "%"; $("veTxEt").textContent = "A IA está ouvindo… parte " + p.parte + " de " + p.de; } }, function () { return parou || !$("veJanTx"); });
      if (!$("veJanTx")) return; if (x.erro) { $("veTxEt").textContent = x.erro === "semsom" ? "Não consegui ler o som deste take." : x.erro === "sem" ? "A transcrição não está disponível aqui." : BWLegendas.msg(x.erro); this.disabled = false; return; }
      lista(); }; }
  /* ---------- 08/12 (V9): VOLUME PADRÃO NO EXPORT — mede o som pronto pela norma ITU-R BS.1770 (LUFS, com os dois filtros "K" e as portas de −70 e −10),
     leva a −14 LUFS (o padrão de Reels, TikTok, Shorts e YouTube) e segura os picos em −1 dBFS com um limitador por blocos de 10 ms. */
  function lufsDe(L, R, sr) { var chs = [L, R || L], N = L.length, bl = Math.round(0.4 * sr), st = Math.round(0.1 * sr); if (N < bl) return -Infinity;
    var k = sr / 48000, nb = Math.floor((N - bl) / st) + 1, en = new Float64Array(nb), B1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], A1 = [-1.69065929318241, 0.73248077421585], A2 = [-1.99004745483398, 0.99007225036621];
    if (Math.abs(k - 1) > 0.01) { /* outra taxa: os mesmos filtros recalculados (prateleira de agudos 1681,97 Hz +4 dB e passa-alta 38,13 Hz) */
      var f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196, K = Math.tan(Math.PI * f0 / sr), Vh = Math.pow(10, G / 20), Vb = Math.pow(Vh, 0.4996667741545416), a0 = 1 + K / Q + K * K;
      B1 = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]; A1 = [2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0];
      var f2 = 38.13547087602444, Q2 = 0.5003270373238773, K2 = Math.tan(Math.PI * f2 / sr), a02 = 1 + K2 / Q2 + K2 * K2; A2 = [2 * (K2 * K2 - 1) / a02, (1 - K2 / Q2 + K2 * K2) / a02]; }
    for (var c = 0; c < 2; c++) { var x = chs[c], x1 = 0, x2 = 0, y1 = 0, y2 = 0, u1 = 0, u2 = 0, z1 = 0, z2 = 0, ac = new Float64Array(Math.ceil(N / st));
      for (var i = 0; i < N; i++) { var v = x[i], y = B1[0] * v + B1[1] * x1 + B1[2] * x2 - A1[0] * y1 - A1[1] * y2; x2 = x1; x1 = v; y2 = y1; y1 = y;
        var z = y - 2 * u1 + u2 - A2[0] * z1 - A2[1] * z2; u2 = u1; u1 = y; z2 = z1; z1 = z; ac[(i / st) | 0] += z * z; }
      for (var b = 0; b < nb; b++) en[b] += (ac[b] + ac[b + 1] + ac[b + 2] + ac[b + 3]) / bl; }
    var lk = function (e) { return -0.691 + 10 * Math.log10(e); }, s1 = 0, n1 = 0; for (var b2 = 0; b2 < nb; b2++) if (en[b2] > 0 && lk(en[b2]) > -70) { s1 += en[b2]; n1++; }
    if (!n1) return -Infinity; var rel = lk(s1 / n1) - 10, s2 = 0, n2 = 0; for (var b3 = 0; b3 < nb; b3++) if (en[b3] > 0 && lk(en[b3]) > -70 && lk(en[b3]) > rel) { s2 += en[b3]; n2++; }
    return n2 ? lk(s2 / n2) : -Infinity; }
  function normalizarSaida(som, alvo) { var L = som.L, R = som.R || som.L, N = L.length, sr = 48000, lu = lufsDe(L, R, sr); if (!isFinite(lu) || lu < -50) return {lufs: lu, ganho: 0, limitou: 0};
    var gdb = lim(alvo - lu, -20, 10), g = Math.pow(10, gdb / 20), teto = Math.pow(10, -1 / 20), bl = Math.round(0.01 * sr), nb = Math.ceil(N / bl), bg = new Float32Array(nb), limitou = 0;
    for (var b = 0; b < nb; b++) { var a = b * bl, e = Math.min(N, a + bl), pk = 0; for (var i = a; i < e; i++) { var v = L[i] < 0 ? -L[i] : L[i], w = R[i] < 0 ? -R[i] : R[i]; if (v > pk) pk = v; if (w > pk) pk = w; } pk *= g; bg[b] = pk > teto ? teto / pk : 1; if (pk > teto) limitou++; }
    if (limitou) { var m = new Float32Array(nb); for (var b1 = 0; b1 < nb; b1++) m[b1] = Math.min(bg[Math.max(0, b1 - 1)], bg[b1], bg[Math.min(nb - 1, b1 + 1)]); for (var b2 = 1; b2 < nb; b2++) m[b2] = Math.min(m[b2], m[b2 - 1] + 0.08); bg = m; }
    for (var b3 = 0; b3 < nb; b3++) { var a3 = b3 * bl, e3 = Math.min(N, a3 + bl), g0 = bg[b3], gA = bg[Math.max(0, b3 - 1)], gB = bg[Math.min(nb - 1, b3 + 1)], h = bl / 2;
      for (var i3 = a3; i3 < e3; i3++) { var q = i3 - a3, gg = limitou ? (q < h ? gA + (g0 - gA) * (q + h) / bl : g0 + (gB - g0) * (q - h) / bl) : 1, f = g * gg; L[i3] *= f; if (R !== L) R[i3] *= f; } }
    return {lufs: lu, ganho: gdb, limitou: limitou}; }
  /* EXTRAIR ÁUDIO: o som do vídeo vira um take próprio na camada TRILHA (mesmo trecho) e o vídeo fica mudo */
  function extrairAudio(c) { if (!c || c.tipo !== "video") return; var trilha = P.clips.some(function (x) { return x.trilha === "a1" && x.ini < c.ini + c.dur - 0.01 && x.ini + x.dur > c.ini + 0.01; }) ? "a2" : "a1";
    var a = {id: uid(), trilha: trilha, tipo: "audio", mid: c.mid, ini: c.ini, dur: c.dur, corte: c.corte || 0, vel: vel(c), vol: c.vol == null ? 100 : c.vol, fin: c.fin || 0, fout: c.fout || 0, ruido: c.ruido || 0, voz: c.voz || 0, hum: c.hum || 0, sib: c.sib || 0, eq: c.eq || "", tsom: c.tsom || "", rev: c.rev || 0, normG: c.normG};
    c.vol = 0; P.clips.push(a); SEL = a.id; tudo(); aviso("🎵 Áudio extraído para a camada " + (trilha === "a1" ? "TRILHA" : "EFEITOS") + " — o vídeo ficou mudo."); }
  /* ---------- MODELOS (21/11): espaços para trocar pelo take do usuário ---------- */
  function melhorCorte(m, dur, k) { if (m.tipo !== "video") return 0; var md = m.dur || 0; if (md >= dur + 8) return Math.min(md - dur, 4 + (k || 0) * dur); return Math.max(0, (md - dur) / 2); }
  function trocarEspaco(c, m, k, semAviso) { soltarEl(c.id); c.mid = m.id; c.tipo = m.tipo; c.corte = Math.round(melhorCorte(m, c.dur, k) * 100) / 100;
    if (m.tipo === "video" && (m.dur || 0) < c.dur) c.vel = Math.max(0.5, Math.round((m.dur / c.dur) * 100) / 100); else c.vel = c.velModelo || 1;
    if (c.vol == null || c.vol === 100) c.vol = c.volModelo == null ? 0 : c.volModelo; delete c.ph;
    var prox = P.clips.filter(function (x) { return x.ph; }).sort(function (a, b) { return a.ini - b.ini; })[0]; SEL = prox ? prox.id : c.id;
    tudo(); if (!semAviso) aviso(prox ? "✓ Take colocado. Agora o espaço " + prox.ph + " (" + (prox.rot || "") + ") — toque em outro vídeo ou foto." : "✓ Todos os espaços do modelo preenchidos!"); if (window.VEModelos) VEModelos.faixa(); }
  function preencherSozinho() { var vazios = P.clips.filter(function (x) { return x.ph; }).sort(function (a, b) { return a.ini - b.ini; });
    var meus = Object.keys(MID).map(function (k) { return MID[k]; }).filter(function (m) { return (m.tipo === "video" || m.tipo === "imagem") && !m.ph && m.id.indexOf("ph-") !== 0 && noProj(m.id); });
    if (!vazios.length) { aviso("Não há espaços vazios no projeto."); return 0; } if (!meus.length) { aviso("Importe seus vídeos e fotos primeiro (＋ IMPORTAR)", true); return 0; }
    var uso = {}; vazios.forEach(function (c, i) { var m = meus[i % meus.length]; uso[m.id] = (uso[m.id] || 0); trocarEspaco(c, m, uso[m.id]++, true); });
    SEL = null; tudo(); aviso("⚡ " + vazios.length + " espaços preenchidos com " + meus.length + " arquivo(s). Toque num take para trocar por outro."); if (window.VEModelos) VEModelos.faixa(); return vazios.length; }
  var ANALISANDO = {};
  /* ANALISAR PESSOA: roda a IA no take inteiro (no aparelho) e guarda as máscaras; a tela continua usável enquanto isso */
  async function analisarPessoa(c) { var m = MID[c.mid]; if (!m || !window.BWMascara) return; if (ANALISANDO[m.id] != null) return;
    ANALISANDO[m.id] = 0; desenharProp(); aviso("🧠 Analisando a pessoa no take (no aparelho)…");
    try { await BWMascara.analisar(m, {aoAndar: function (p) { ANALISANDO[m.id] = p; var e = $("veIaProg"); if (e) e.textContent = Math.round(p * 100) + "%"; }});
      delete ANALISANDO[m.id]; c.ia = c.ia || {}; if (c.ia.frente == null) c.ia.frente = true; tudo(); aviso("✓ Pessoa encontrada — já pode pôr texto atrás dela"); }
    catch (e) { delete ANALISANDO[m.id]; desenharProp(); aviso(/cancel/.test(String(e && e.message)) ? "Análise cancelada." : "Não consegui analisar este take" + (navigator.onLine ? "" : " (sem internet: a 1ª vez precisa baixar o modelo)") + ".", true); } }
  /* 23/11 (dono): 🔊 em cada camada com som — mutar a camada inteira e voltar. Guardado no projeto (P.mudas), vale na prévia e na exportação. */
  function trMuda(tr) { return !!(P.mudas && P.mudas[tr]); }
  /* 14/12 (dono): 👁 OLHO da camada (some da tela e do som sem apagar nada) e 🔒 CADEADO do take (não move, não corta, não apaga, não muda) */
  function trOculta(tr) { return !!(P.ocultas && P.ocultas[tr]); }
  function fora(c) { return !!(c.off || trOculta(c.trilha)); }
  function ocultarTr(tr) { P.ocultas = P.ocultas || {}; if (P.ocultas[tr]) delete P.ocultas[tr]; else P.ocultas[tr] = 1; tudo(); aviso(P.ocultas[tr] ? "🙈 Camada escondida (não sai no vídeo)" : "👁 Camada de volta"); }
  function travado(c) { return !!(c && c.trava); }
  function travar() { var g = GRUPO.length > 1 ? P.clips.filter(function (x) { return GRUPO.indexOf(x.id) >= 0; }) : [sel()].filter(Boolean); if (!g.length) { aviso("Escolha um take para trancar", true); return false; } var v = g.some(function (x) { return !x.trava; }); g.forEach(function (x) { if (v) x.trava = 1; else delete x.trava; }); tudo(); aviso(v ? "🔒 Take trancado: não move nem muda" : "🔓 Take destrancado"); }
  function avisoTrava() { aviso("🔒 Take trancado — toque no cadeado para destrancar", true); }
  function mutarTr(tr) { P.mudas = P.mudas || {}; if (P.mudas[tr]) delete P.mudas[tr]; else P.mudas[tr] = 1; tudo(); aviso(P.mudas[tr] ? "🔇 Camada sem som" : "🔊 Som da camada de volta"); }
  function ganhoTake(c) { var tn = c.ctl ? ctlInt(c, "normG") : 1; return (c.vol == null ? 100 : c.vol) / 100 * (+c.normG > 0 ? Math.pow(+c.normG, tn) : 1); }
  /* 01/12 (diagnóstico do iPhone do dono: "play recusado: NotAllowedError" 330 vezes, take parado e puxado quadro a quadro): no iPhone só pode tocar COM SOM
     o player que já existia quando a pessoa tocou na tela (o 1º toque libera todos os players da página daquele momento). Os players dos takes eram criados
     na hora (perto da agulha) — os que nasciam depois do toque eram recusados. Agora o iPhone usa uma RESERVA de players criada antes, liberada a cada toque,
     e devolvida (sem o arquivo) quando o take sai de perto da agulha. O caminho do som (WebAudio) fica preso ao player e é reaproveitado. */
  var RESERVA = {video: [], audio: []}, avisouMudo = 0;
  function novoPlayer(tipo) { var e = document.createElement(tipo); e.preload = "auto"; e.playsInline = true; e.setAttribute("playsinline", ""); e.crossOrigin = "anonymous";
    e.addEventListener("seeked", function () { if (!TOCANDO) desenhar(); }); e.addEventListener("loadeddata", function () { if (!TOCANDO) desenhar(); });
    /* 01/12 (2º relatório do iPhone: vídeo com 1,27 s de preto no começo e imagem repetida): o Safari diz "pronto" (readyState/seeked) ANTES de ter o quadro
       para o canvas. requestVideoFrameCallback avisa quando um quadro novo foi de fato apresentado — o render confere por ele e pelo pixel. */
    e.addEventListener("error", function () { var er = e.error; if (er && er.code >= 3) playerErro(e); });
    if (tipo === "video" && e.requestVideoFrameCallback) { var vf = function (agora, md) { e.__vfT = md ? md.mediaTime : NaN; e.__vfN = (e.__vfN || 0) + 1; try { e.requestVideoFrameCallback(vf); } catch (x) {} }; try { e.requestVideoFrameCallback(vf); } catch (x) {} }
    return e; }
  /* 02/12 (relatório do Android: 10 "PIPELINE_ERROR_DECODE" em takes .MOV do iPhone, com 10 mídias abertas no motor): o celular tem POUCOS decodificadores
     de vídeo; motor + players disputavam e o take ficava sem imagem. Erro de decodificação: solta os motores, abre o player de novo (até 3×) e, se
     insistir, converte o take no lugar (H.264). */
  var ERRDEC = 0;
  function playerErro(e) { var k = Object.keys(EL).filter(function (x) { return EL[x].e === e; })[0]; if (!k) return; var c = P.clips.filter(function (x) { return x.id === k; })[0], m = c && MID[c.mid]; if (!m || m.tipo !== "video") return;
    ERRDEC++; m.errDec = (m.errDec || 0) + 1; if (CEL) { motorFechar(); MOTLENTO = MOTLENTO || ERRDEC >= 2; }
    if (m.errDec <= 3) { setTimeout(function () { if (EL[k] && EL[k].e === e) { soltarEl(k); if (!TOCANDO) desenhar(); } }, 300); return; }
    if (m.convTentou || PX[m.id]) return; m.convTentou = 1; soltarEl(k);
    videoIphone(m, m.blob).then(function (b) { if (b) { m.errDec = 0; motorFechar(m.id); recarregarEls(m.id); if (!m.ref) guardarConvertida(m); desenharLib(); } else if (!m.motivoConv) aviso("⚠ " + nm0(m) + ": o aparelho não decodificou — faça o ⚡ proxy", true); }); }
  function encherReserva() { if (!IOS) return; while (RESERVA.video.length < 8) RESERVA.video.push(novoPlayer("video")); while (RESERVA.audio.length < 4) RESERVA.audio.push(novoPlayer("audio")); }
  function liberarPlayers() { if (!IOS) return; encherReserva();
    RESERVA.video.concat(RESERVA.audio).forEach(function (e) { if (e.__liberado) return; try { var pr = e.play(); if (pr && pr.catch) pr.catch(function () {}); e.pause(); e.__liberado = 1; } catch (x) {} });
    Object.keys(EL).forEach(function (k) { var o = EL[k], e = o && o.e; if (!e || (e.__liberado && !o.mudo)) return; try { if (o.mudo) { e.muted = false; o.mudo = 0; o.negado = 0; }
      var pr = e.play(); if (pr && pr.catch) pr.catch(function () {}); if (!(TOCANDO && o.ativo)) e.pause(); e.__liberado = 1; } catch (x) {} }); }
  if (IOS) { encherReserva(); ["touchend", "pointerup", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, liberarPlayers, true); }); }
  function elDe(c) { var o = EL[c.id]; if (o) return o; var m = MID[c.mid]; if (!m) return null; var soSom = c.tipo === "video" && playMotor(c), tipo = c.tipo === "video" && !soSom ? "video" : "audio";
    var lr = RESERVA[tipo], ix = -1; if (IOS) { for (var q = 0; q < lr.length; q++) if (lr[q].__liberado) { ix = q; break; } if (ix < 0 && lr.length) ix = 0; } var e = ix >= 0 ? lr.splice(ix, 1)[0] : novoPlayer(tipo); e.muted = false; e.src = urlDe(m); e.__vfN = 0;
    o = EL[c.id] = {e: e, g: null, px: e.src !== m.url, soSom: soSom ? 1 : 0}; ligarSom(o); if (IOS) encherReserva(); return o; }
  function soltarEl(id) { rcSoltar(id); delete LV[id]; var o = EL[id]; if (!o) return; try { o.e.pause(); o.e.removeAttribute("src"); o.e.load(); } catch (e) {} delete EL[id];
    if (IOS && o.e) { var tipo = o.e.tagName === "VIDEO" ? "video" : "audio"; if (o.g) o.g.gain.value = 0; if (RESERVA[tipo].length < 12) RESERVA[tipo].push(o.e); } }
  /* 16/12 VOLUME POR PONTOS (c.kf.vol = [{t, v}] em % — vale no lugar do volume fixo; a mesma conta no play e no arquivo) */
  function volK(c, t) { var a = c.kf && c.kf.vol; if (!a || !a.length) return 1; var cv = c.vol == null ? 100 : c.vol; return cv > 0 ? Math.max(0, kfVal(a, t - c.ini)) / cv : 0; }
  function fade(c, t) { if (c.off || trOculta(c.trilha)) return 0; if (c.tipo === "texto" && c.id === SEL && !TOCANDO && !RENDER) return 1;   /* 17/12: texto escolhido e parado aparece inteiro (senão nascia invisível na agulha) */
    var a = 1, r = t - c.ini, f = c.ini + c.dur - t; if (c.fin > 0 && r < c.fin) a = Math.min(a, r / c.fin); if (c.fout > 0 && f < c.fout) a = Math.min(a, f / c.fout); return lim(a, 0, 1); }
  var IOSLAT = IOS ? 0.35 : 0.15, PREARR = 0, EMLOG = []; try { var il0 = +localStorage.getItem("ui_ve_ioslat"); if (il0 >= 0.04 && il0 <= 1.5) IOSLAT = il0; } catch (e) {}
  /* a demora do play() do aparelho: se o take entrou ANTES de andar, vale a demora medida + folga (na hora, sem média); se andou cedo, encurta devagar. Fica guardada no aparelho. */
  /* 04/12 (relatório do Android v87: 7 de 12 emendas "já andando ao entrar NÃO · adiantado 0,03 s" — o take tinha acabado de dar play e o aparelho ainda não
     entregava quadro = o "apagão rápido" que o dono viu): o pré-arranque começa MAIS CEDO (PRELEAD) e o take adiantado anda em CÂMERA LENTA (PRERATE) até entrar —
     o decodificador já está rodando e o começo do take não é pulado (0,25 s adiantado a 0,1× = 0,02 s de imagem). Ao entrar, a velocidade volta ao normal. */
  var PRERATE = IOS ? 0.25 : 0.1;   /* 04/12 v91 (dono, Android: "pode adiantar um pouco mais"; iPhone v89: adiantado 0,06–0,09 s): começa mais cedo e o recuo é o que o take anda em câmera lenta até entrar */
  function preRec() { return preLead() * PRERATE; }
  function preLead() { return IOS ? Math.max(0.4, IOSLAT + 0.25) : Math.max(0.6, IOSLAT + 0.3);   /* iPhone v87: demora do play 0,16–0,26 s e ainda entrava sem andar */ }
  function iosLat(seg, tarde) { IOSLAT = lim(tarde ? Math.max(IOSLAT, seg + 0.03) : IOSLAT * 0.7 + seg * 0.3, 0.04, 1.5); window.__veIosLat = IOSLAT; try { localStorage.setItem("ui_ve_ioslat", IOSLAT.toFixed(2)); } catch (e) {} }
  function emendaNota(o, c, agora) { if (!o.emN) return; var esp = Math.round(agora - o.emN), s = "emenda em " + c.ini.toFixed(2) + " s · pré-arranque " + (o.emPre ? "sim" : "não") + " · já andando ao entrar " + (o.emAnd ? "sim" : "não") + " · adiantado " + (o.emAd || 0).toFixed(2) + " s · relógio esperou " + esp + " ms";
    o.emN = 0; o.emOk = 1; EMLOG.push(s); if (EMLOG.length > 30) EMLOG.shift(); window.__veEmendas = EMLOG; try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("emenda", s); } catch (x) {} }
  /* 03/12 (relatório do iPhone v75: emendas com o relógio esperando 0 ms, mas o take DIVIDIDO — mesmo arquivo, corte colado — trocava de player à toa e
     uma entrou 0,57 s atrasada): quando o take seguinte é a CONTINUAÇÃO do anterior (mesmo arquivo, mesmo ponto, mesma velocidade, sem transição), o
     player que já está tocando passa para ele — não há pausa, pulo nem troca de som. O take que cedeu não reabre player enquanto o play segue. */
  var CEDIDO = {}, CEDN = 0, CONTN = 0;
  function contDe(c) { if (c.tipo !== "video" || fora(c) || transDe(c)) return null; var vc = vel(c), k0 = c.corte || 0;
    for (var i = 0; i < P.clips.length; i++) { var x = P.clips[i]; if (x !== c && x.mid === c.mid && x.trilha === c.trilha && x.tipo === "video" && !fora(x) && Math.abs(x.ini + x.dur - c.ini) < 0.04 && Math.abs(vel(x) - vc) < 0.001 && Math.abs((x.corte || 0) + x.dur * vc - k0) < 0.04) return x; }
    return null; }
  function ganhoSuave(o, v, rampa) { var p = o.g.gain; try { if (rampa && ACTX) { p.setTargetAtTime(v, ACTX.currentTime, 0.012); o.gAuto = 1; } else { if (o.gAuto) { p.cancelScheduledValues(0); o.gAuto = 0; } p.value = v; } } catch (x) { p.value = v; } }
  function sucDe(a, t) { for (var i = 0; i < P.clips.length; i++) { var x = P.clips[i]; if (x !== a && x.mid === a.mid && x.trilha === a.trilha && t >= x.ini && t < x.ini + x.dur && contDe(x) === a) return x; } return null; }
  function passar(ca, c, t) { var oa = EL[ca.id]; if (!oa || oa.e.paused || oa.e.ended || !!oa.soSom !== !!playMotor(c)) return false;
    if (Math.abs(oa.e.currentTime - ((c.corte || 0) + (t - c.ini) * vel(c))) > 0.35) return false;
    if (EL[c.id]) soltarEl(c.id); EL[c.id] = oa; delete EL[ca.id]; CEDIDO[ca.id] = 1; CEDN++; CONTN++; window.__veCont = CONTN;
    oa.emOk = 1; oa.emN = 0; oa.pre = 0; oa.adiant = 0; oa.adMed = 0; oa.ativo = true; if (MEST && MEST.id === ca.id) MEST.id = c.id;
    var sC = "emenda em " + c.ini.toFixed(2) + " s · mesmo arquivo: o player continuou (sem troca)"; EMLOG.push(sC); if (EMLOG.length > 30) EMLOG.shift(); window.__veEmendas = EMLOG; try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("emenda", sC); } catch (x) {} return true; }
  function sincronizar(c, t, ativo) {
    if (!TOCANDO && CEDN) { CEDIDO = {}; CEDN = 0; }
    if (TOCANDO && !GRAV && !RENDER && c.tipo === "video") {
      if (!ativo && CEDIDO[c.id] && !EL[c.id] && t >= c.ini + c.dur) return null;
      if (!ativo && t >= c.ini + c.dur && t < c.ini + c.dur + 0.5 && EL[c.id] && !EL[c.id].e.paused) { var su = sucDe(c, t); if (su && passar(c, su, t)) return null; }   /* o take que acabou é visto antes do seguinte: passa o player em vez de pausar */
      var ca = (!ativo && t < c.ini) || (ativo && t - c.ini < 0.5 && !(EL[c.id] && EL[c.id].ativo)) ? contDe(c) : null, oa = ca && EL[ca.id];
      if (oa && !oa.e.paused && !oa.e.ended && !!oa.soSom === !!playMotor(c)) { if (!ativo) return EL[c.id] || null;   /* ainda vai entrar: nada a preparar, o player do take anterior segue direto */
        passar(ca, c, t); } }
    if (SREL && c.tipo === "audio") { if (EL[c.id]) soltarEl(c.id); return null; }   /* som como relógio: o som dos takes de áudio já está na mistura */
    var o = elDe(c); if (!o) return null;
    if (c.tipo === "video" && o.soSom && !playMotor(c)) { soltarEl(c.id); o = elDe(c); if (!o) return null; }
    var e = o.e; o.ativo = !!ativo; srMudo(o, e, c);
    if (!ativo && TOCANDO && c.tipo === "video" && !o.soSom && e.paused && playMotor(c)) { soltarEl(c.id); o = elDe(c); if (!o) return null; e = o.e; o.ativo = false; }   /* o motor ficou pronto: o take que ainda vai entrar troca para o player só de som */
    if (!ativo) { o.emOk = 0; o.emN = 0; o.emAj = 0;
      /* 02/12 23h (relatório do iPhone v73 + dono: "entre os takes ele engasga e continua"): o play() do iPhone leva ~0,3–0,6 s para o vídeo ANDAR, e o
         relógio esperava esse tempo em TODA emenda. PRÉ-ARRANQUE: o próximo take começa a tocar (sem som) um pouco antes do corte — o tempo que o aparelho
         mostrou precisar (medido a cada emenda) — e, quando entra na tela, já está andando. Só no iPhone, só no play. */
      if (o.adiant && (!TOCANDO || GRAV || t >= c.ini + 0.05 || c.ini - t > preLead() + 0.6)) { o.adiant = 0; o.adMed = 0; o.adLento = 0; if (o.adMu) { try { e.pause(); e.muted = false; } catch (x) {} o.adMu = 0; } }
      if (o.adiant && !o.adMed && o.ct0 != null && Math.abs(e.currentTime - o.ct0) > 0.03 * PRERATE) { o.adMed = 1; iosLat((performance.now() - o.adiant) / 1000, false); }
      if (!e.paused && !o.aq && !o.adiant) e.pause(); if (e.paused) { o.vivo = 0; if (o.g && TOCANDO && !GRAV) ganhoSuave(o, 0, false); }
      /* 03/12 noite (dono, Android v78: "um mute rápido no play ao passar de take diferente"; relatório: relógio esperou 31–68 ms em toda emenda, sem pré-arranque): o mesmo pré-arranque do iPhone vale no Android (regra 319), com demora inicial menor. */
      if (CEL && TOCANDO && !GRAV && RITMO > 0 && c.tipo === "video" && !o.soSom && !o.adiant && !o.aq && e.paused && e.readyState >= (IOS ? 1 : 2) && !e.seeking && t < c.ini && c.ini - t <= preLead() && !(o.negado && performance.now() - o.negado < 1200)) {
        var aA = Math.max(0, (c.corte || 0) - preRec()); if (Math.abs(e.currentTime - aA) > 0.05) { try { e.currentTime = aA; } catch (x) {} }
        if (o.g) o.g.gain.value = 0; else e.volume = 0; o.adiant = performance.now(); o.adMed = 0; o.vivo = 0; o.come = o.adiant; o.ct0 = e.currentTime; PREARR++; window.__vePreArr = PREARR;
        /* 03/12 (relatório do iPhone v74: 4 pré-arranques e o relógio AINDA parou ~0,4 s por emenda, demora medida no teto de 0,8 s): o take adiantado
           não andava enquanto o anterior tocava — o iPhone só deixa UM vídeo com som andar por vez. O pré-arranque agora é com o player MUDO de verdade
           (muted), que o iPhone deixa andar junto; o som volta quando o take entra na tela. Cada emenda é anotada no 🩺. */
        /* 03/12 22h30 (dono, Android v80: "som de transição muito forte entre os takes"): no Android TIRAR o mudo com o vídeo andando dá um estalo (a trilha de som
           do player religa). Lá o take adiantado anda só com o volume em zero (o Android deixa dois vídeos com som andarem juntos); o "muted" fica só no iPhone. */
        if (IOS) { e.muted = true; o.adMu = 1; }
        try { e.playbackRate = PRERATE; } catch (x) {} o.adLento = 1;
        var pA = e.play(); if (pA && pA.catch) pA.catch(function () { o.adiant = 0; if (o.adMu) { e.muted = false; o.adMu = 0; } }); return o; }
      /* 28/11 (dono, iPhone: "o PLAY fica engasgando"): o take seguinte é PREPARADO antes da emenda (como os editores de verdade, que deixam o
         decodificador quente): já fica no ponto do corte e, no iPhone (que só carrega o quadro depois de um play), dá um play mudo e pausa. */
      /* 04/12 (🩺 Android v91: play começando a ~0,5 s da emenda → 2 de 5 vezes "já andando não"): com a agulha PARADA perto da emenda (celular, sem arrastar) o próximo take já fica no ponto — ao dar play o pré-arranque acha o take pronto. */
      var prePar = !TOCANDO && CEL && !GRAV && !RENDER && !window.__veRaspa && c.ini - t < 1.2;
      if ((TOCANDO || prePar) && c.tipo === "video" && t < c.ini && c.ini - t < (GRAV ? 3 : 2.2) && !o.pre) { o.pre = 1; var a0 = c.corte || 0, aP = CEL && !GRAV ? Math.max(0, a0 - preRec()) : a0;   /* 03/12 23h (relatórios v82: toda emenda com take que começa no MEIO do arquivo dava "adiantado -0,08 s · relógio esperou 230–380 ms"): o preparo deixava o take no corte e o pré-arranque pedia OUTRA procura 0,08 s atrás, em cima da hora. O preparo já deixa no ponto do pré-arranque. */
        if (!GRAV) { var mkp = motorDe(c, true); if (mkp) VEMotor.pedir(mkp, a0, {n: playMotor(c) ? 20 : 8, forcar: true}); }   /* 01/12: o motor já deixa pronto o 1º quadro do próximo take */
        if (TOCANDO && IOS && e.readyState < 2) { o.aq = 1; var mu = e.muted; e.muted = true; try { e.currentTime = aP; } catch (x) {} var pq = e.play(); var vol = function () { if (!o.ativo) { try { e.pause(); e.currentTime = aP; } catch (x) {} } e.muted = mu; o.aq = 0; };   /* 01/12: no iPhone o play() responde devagar — se o take já entrou na tela, NÃO pausa nem volta ao corte (era o "áudio para e volta" de cada emenda) */
          if (pq && pq.then) pq.then(function () { setTimeout(vol, 60); }, vol); else vol(); }
        else if (Math.abs(e.currentTime - aP) > 0.05 && !e.seeking) { try { e.currentTime = aP; o.preT = performance.now(); } catch (x) {} } }
      /* 04/12 (🩺 iPhone v92: 6 emendas "pré-arranque não · adiantado 0,30–1,99 s · relógio esperou 250–416 ms" — sempre voltando a agulha e tocando de novo):
         o próximo take tinha ficado PARADO no ponto da passada anterior; o preparo era de UMA vez só (o.pre) e pulava se o player ainda procurava, e o
         pré-arranque exigia quadro carregado (no iPhone, parado, não carrega). O preparo agora CONFERE o ponto enquanto o take espera (no máximo a cada 0,4 s). */
      if ((TOCANDO || prePar) && CEL && !GRAV && !RENDER && c.tipo === "video" && !o.soSom && t < c.ini && c.ini - t < 2.2 && e.paused && !o.adiant && !o.aq && !e.seeking && performance.now() - (o.preT || 0) > 400) {
        var aQ = Math.max(0, (c.corte || 0) - preRec()); if (Math.abs(e.currentTime - aQ) > 0.08) { try { e.currentTime = aQ; } catch (x) {} o.preT = performance.now(); } }
      return o; }
    o.pre = 0; if (TOCANDO && !GRAV && c.tipo === "video" && !o.emN && !o.emOk && t - c.ini < 0.4 && c.ini > 0.05) { o.emN = performance.now(); o.emPre = o.adiant ? 1 : 0; o.emAnd = o.adMed ? 1 : 0; o.emAd = e.currentTime - (c.corte || 0); }
    /* 03/12 22h (relatórios v78 iPhone e v79 Android: relógio esperou 0 ms, mas o take entrava 0,09–0,30 s ADIANTADO = pulava o começo do take, com som):
       a antecedência do pré-arranque encolhe com o que sobrou de adiantamento em cada emenda (e cresce de novo pelo iosLat(…, true) se o relógio tiver de esperar). */
    if (o.emN && o.emPre && o.emAnd && o.emAd > 0.04 && !o.emAj) { o.emAj = 1; IOSLAT = lim(IOSLAT - o.emAd * 0.5, 0.04, 1.5); window.__veIosLat = IOSLAT; try { localStorage.setItem("ui_ve_ioslat", IOSLAT.toFixed(2)); } catch (x) {} }
    if (o.adMu) { e.muted = false; o.adMu = 0; o.somEm = performance.now() + 90; }
    if (o.adiant) o.entT = performance.now();
    if (o.emN && !o.sp && window.VEDiag && VEDiag.ativo && VEDiag.ativo()) o.sp = {t0: performance.now(), em: c.ini, ct: [], db: [], ac: c.corte || 0};
    if (o.adiant) { o.adT0 = o.adMed ? 0 : o.adiant; } o.adiant = 0; o.adMed = 0;
    srMudo(o, e, c);
    var alvo = (c.corte || 0) + (t - c.ini) * vel(c), v = SREL || trMuda(c.trilha) ? 0 : lim(ganhoTake(c) * fade(c, t) * duckG(c, t) * volK(c, t), 0, 4);
    /* 03/12 (dono, Android: "ao passar de um take para o outro tem um som seco, de microfone desligando"): o som do take era cortado de uma vez (estalo).
       No play o volume agora sobe e desce em rampa curta: entra em ~30 ms e sai nos últimos 60 ms do take (menos quando o pedaço seguinte é a continuação). */
    if (o.g) { var gv = v; var rst = c.ini + c.dur - t; if (e.duration > 0 && isFinite(e.duration)) rst = Math.min(rst, (e.duration - e.currentTime) / (vel(c) || 1)); if (TOCANDO && !GRAV && rst < 0.09 && !sucDe(c, c.ini + c.dur + 0.002)) gv = 0; if (o.somEm) { if (performance.now() < o.somEm) gv = 0; else o.somEm = 0; }   /* 04/12 iPhone: tirar o mudo com o vídeo andando dá um estalo — o volume só sobe 90 ms depois */ ganhoSuave(o, gv, TOCANDO && !GRAV); e.volume = 1; filtrosSom(o, c); } else e.volume = Math.min(1, v);
    /* gravando e esperando um take carregar: quem já tem quadro fica PARADO no lugar; o take que carrega também espera parado no ponto certo
       (no iPhone ele precisa de play para dar o 1º quadro, então toca mudo até o quadro chegar) — senão ele corria na frente durante a espera */
    if (GRAV && GRAV.esperando && TOCANDO) { var pronto = !(c.tipo === "video" && (e.seeking || e.readyState < 2)), alvoE = (c.corte || 0) + (t - c.ini) * vel(c);
      if (!pronto) ESPERA = true;
      if (pronto || !IOS) { if (!e.paused) { try { e.pause(); } catch (x) {} } if (!pronto && !e.seeking && Math.abs(e.currentTime - alvoE) > 0.06) { try { e.currentTime = alvoE; } catch (x) {} } o.vivo = 0; return o; } }
    var rt = GRAV ? 1 : RITMO, pb = lim(vel(c) * Math.max(rt, 0.25), 0.1, 16);
    if (SREL && TOCANDO && c.tipo === "video" && !e.paused && o.vivo) { var dS = e.currentTime - alvo; if (dS > 0.045) pb *= 0.92; else if (dS < -0.045) pb *= 1.08; SRST.dMax = Math.max(SRST.dMax || 0, Math.round(Math.abs(dS) * 1000)); }   /* o vídeo segue o som pela velocidade (sem pulo) */
    if (Math.abs(e.playbackRate - pb) > 0.001) { try { e.playbackRate = pb; e.preservesPitch = true; } catch (x) {} }
    if (TOCANDO && rt < 0) { if (!e.paused) e.pause(); if (Math.abs(e.currentTime - alvo) > 0.08 && !e.seeking) { try { e.currentTime = alvo; } catch (x) {} } return o; }
    if (TOCANDO) { if (c.tipo === "video" && (e.seeking || e.readyState < (GRAV ? 2 : 3))) ESPERA = true;
      var fimArq = isFinite(e.duration) && e.duration > 0 ? e.duration : 1e9;
      if (e.ended || (e.paused && alvo >= fimArq - 0.08)) return o;   /* 28/11: o arquivo acabou um tiquinho antes do take — segura o último quadro (antes reiniciava o take = engasgo em toda emenda) */
      if (e.paused) { if (Math.abs(e.currentTime - alvo) > 0.06) { try { e.currentTime = alvo; } catch (x) {} } if (o.negado && performance.now() - o.negado < 1200) return o; var pr = e.play(); if (pr && pr.catch) pr.catch(function (er) { if (er && er.name === "NotAllowedError") { o.negado = performance.now();
          if (!e.muted && c.tipo === "video") { e.muted = true; o.mudo = 1; var p2 = e.play(); if (p2 && p2.catch) p2.catch(function () {}); if (!avisouMudo) { avisouMudo = 1; aviso("🔇 Toque no ▶ de novo para liberar o som."); } } } }); o.vivo = 0; o.come = performance.now(); o.ct0 = e.currentTime; if (c.tipo === "video" && !GRAV) ESPERA = true; }
      else {   /* 28/11: o take que está tocando é o RELÓGIO do play (mestre) — o tempo segue o vídeo, e não o vídeo é puxado para o tempo (cada puxão = um engasgo) */
        var tv = c.ini + (e.currentTime - (c.corte || 0)) / vel(c), agoraS = performance.now();
        /* 01/12 (dono, iPhone: "em cada emenda o áudio para, volta alguns segundos, a tela trava"): logo depois do play o iPhone ainda não andou o vídeo
           (currentTime parado). Enquanto o take não ANDA de verdade, o relógio espera e ninguém mexe nele (nem puxa, nem vira mestre). */
        if (o.vivo && o.emN) emendaNota(o, c, agoraS);
        if (!o.vivo) { if (o.ct0 == null || Math.abs(e.currentTime - o.ct0) > (o.adLento ? 0.03 * PRERATE : 0.03) || agoraS - (o.come || 0) > 1500) { o.vivo = 1; o.adLento = 0; emendaNota(o, c, agoraS); if (o.adT0) { iosLat((agoraS - o.adT0) / 1000, true); o.adT0 = 0; } } else { if (c.tipo === "video" && !GRAV) ESPERA = true; return o; } }
        if (!GRAV && rt > 0 && !e.seeking && e.readyState >= 3 && (!MEST || MEST.id === c.id || agoraS - MEST.at > 250)) MEST = {id: c.id, tv: tv, at: agoraS, rt: rt};
        if (SREL) { if (Math.abs(e.currentTime - alvo) > 0.3 * vel(c) && !e.seeking && agoraS - (o.srSk || 0) > 1200) { o.srSk = agoraS; SRST.pulos = (SRST.pulos || 0) + 1; try { e.currentTime = alvo + 0.05; } catch (x) {} } if (o.sp) somEmenda(o, e); return o; }
        var lim0 = (MEST && MEST.id === c.id && !GRAV) || (o.entT && agoraS - o.entT < 1500) ? 1.5 : (IOS ? 0.6 : 0.35) * Math.max(1, rt);
        if (Math.abs(e.currentTime - alvo) > lim0 * vel(c) && !(GRAV && GRAV.esperando)) { try { e.currentTime = alvo; } catch (x) {} } } }
    else { if (!e.paused && !o.kick) e.pause(); if (Math.abs(e.currentTime - alvo) > (RENDER ? 0.004 : 0.04)) { if (MOTSEG === 1 || (MOTSEG === 2 && e.seeking)) return o;   /* 01/12: a imagem vem do motor — o <video> só é posto no ponto quando o arraste acaba (sem fila de pulos) */
      if (window.__veRaspa && e.seeking) return o; if (window.__veRaspa && typeof e.fastSeek === "function") { try { e.fastSeek(alvo); return o; } catch (x) {} } if (RENDER) { o.vfAntes = e.__vfN || 0; o.pulo = performance.now(); }   /* 01/12: no iPhone, arrastando, pula para o quadro-chave mais perto (rápido); ao soltar vem o quadro exato */   /* 23/11 (iPhone travando ao arrastar a linha do tempo): não empilhar pulos — o "seeked" redesenha e pede o ponto mais novo */ try { e.currentTime = alvo; } catch (x) {} } }
    if (o.sp && TOCANDO) somEmenda(o, e);
    return o;
  }
  /* 14/12: 🩺 SOM NA EMENDA — com o diagnóstico ligado, mede por 0,8 s depois de cada emenda o volume que sai (analisador no mestre) e se o tempo do
     arquivo que entrou ANDOU PARA TRÁS. Resposta do relatório: silêncio, estouro, volta do arquivo — prova do "som voltando e travando". */
  var ANAD = null, ANBUF = null;
  function somEmenda(o, e) { var sp = o.sp, ag = performance.now();
    try { if (!ANAD && ACTX && MESTRE) { ANAD = ACTX.createAnalyser(); ANAD.fftSize = 1024; MESTRE.connect(ANAD); ANBUF = new Float32Array(ANAD.fftSize); } } catch (x) {}
    var db = -99; if (ANAD) { try { ANAD.getFloatTimeDomainData(ANBUF); var q = 0; for (var i = 0; i < ANBUF.length; i++) q += ANBUF[i] * ANBUF[i]; db = 10 * Math.log10(q / ANBUF.length + 1e-12); } catch (x) {} }
    sp.ct.push([ag - sp.t0, e.currentTime]); sp.db.push(db);
    if (ag - sp.t0 < 800) return; o.sp = null;
    var volta = 0, quando = 0, sil = 0, silMax = 0, pico = -99, para = 0;
    for (var k = 1; k < sp.ct.length; k++) { var d = sp.ct[k][1] - sp.ct[k - 1][1]; if (d < -0.02 && -d > volta) { volta = -d; quando = sp.ct[k][0]; } if (Math.abs(d) < 0.001) para++; }
    for (var j = 0; j < sp.db.length; j++) { pico = Math.max(pico, sp.db[j]); if (sp.db[j] < -55) { sil += j ? sp.ct[j][0] - sp.ct[j - 1][0] : 0; silMax = Math.max(silMax, sil); } else sil = 0; }
    var s = "som na emenda em " + sp.em.toFixed(2) + " s · arquivo entrou em " + ((sp.ct[0] ? sp.ct[0][1] : 0) - sp.ac).toFixed(2) + " s · " + (volta ? "ARQUIVO VOLTOU " + volta.toFixed(2) + " s aos " + Math.round(quando) + " ms" : "arquivo não voltou") + " · maior silêncio " + Math.round(silMax) + " ms · pico " + pico.toFixed(0) + " dB · quadros parados " + para + " de " + sp.ct.length;
    try { VEDiag.nota("emenda", s); } catch (x) {} }
  /* camada de efeito (fora da tela): a mídia é desenhada aqui, recebe o efeito por modos de mistura e volta por cima com a intensidade escolhida */
  var EF = null, EF2 = null, GRAO = null, SEM_CK = false, PEGAR_CK = false;
  function tela2(k, W, H) { if (!k) k = document.createElement("canvas"); if (k.width !== W || k.height !== H) { k.width = W; k.height = H; } return k; }
  /* 23/11 (dono): CONTROLE DE EFEITOS — cada take pode ter VÁRIAS camadas de efeito, cada uma com a intensidade que MUDA no tempo.
     Camada 0 = c.efeito/c.efInt (o que o resto do editor já conhece) + c.efs[0] (modo, duração, chaves); camadas extras em c.efs[1..].
     Modos: fixo · entrar (0→força) · sair (força→0) · entrar e sair · subir (0→força no take todo) · descer · pulsar (vai e volta a cada "dur" s) ·
     chaves (◆ keyframes {t: segundos desde o começo do take, v: 0–100}). A conta é só de t: prévia e vídeo exportado iguais. */
  var FX_MODOS = [["fixo", "Fixo"], ["entrar", "Entra aos poucos"], ["sair", "Sai aos poucos"], ["entsai", "Entra e sai"], ["subir", "Cresce no take todo"], ["descer", "Diminui no take todo"], ["pulsar", "Pulsa"], ["chaves", "◆ Chaves (keyframes)"]];
  var FX_MODELOS = [
    {n: "Cor nascendo", d: "Começa sem cor e a cor vai chegando", L: [{k: "pb", int: 100, modo: "descer"}]},
    {n: "Do P&B ao vivo", d: "Sem cor → cor → cor intensa", L: [{k: "pb", int: 100, modo: "chaves", chaves: [{f: 0, v: 100}, {f: 0.4, v: 0}]}, {k: "vivido", int: 100, modo: "chaves", chaves: [{f: 0.35, v: 0}, {f: 1, v: 100}]}]},
    {n: "Cor ganhando força", d: "A cor fica cada vez mais viva", L: [{k: "vivido", int: 100, modo: "subir"}]},
    {n: "Desbota no fim", d: "Termina como lembrança", L: [{k: "desbotado", int: 100, modo: "chaves", chaves: [{f: 0.55, v: 0}, {f: 1, v: 100}]}]},
    {n: "Glitch de entrada", d: "Entra com falha de VHS e limpa", L: [{k: "vhs", int: 100, modo: "chaves", chaves: [{f: 0, v: 100}, {f: 0.08, v: 30}, {f: 0.12, v: 90}, {f: 0.25, v: 0}]}]},
    {n: "Pulsar na batida", d: "A cor pulsa o tempo todo", L: [{k: "vivido", int: 80, modo: "pulsar", dur: 0.5}]},
    {n: "Esquenta aos poucos", d: "Fica dourado com o tempo", L: [{k: "dourado", int: 90, modo: "subir"}]},
    {n: "Esfria aos poucos", d: "Fica azulado com o tempo", L: [{k: "frio", int: 90, modo: "subir"}]},
    {n: "Memória", d: "Sépia com grão de filme", L: [{k: "sepia", int: 70, modo: "fixo"}, {k: "grao", int: 60, modo: "fixo"}, {k: "vinheta", int: 60, modo: "entrar", dur: 1}]},
    {n: "Noite chegando", d: "Escurece e esfria no fim", L: [{k: "noite", int: 100, modo: "subir"}]},
    {n: "Cinema que entra", d: "Look de cinema em 1 s", L: [{k: "cinema", int: 100, modo: "entrar", dur: 1}]},
    {n: "Foco que abre", d: "Começa desfocado e abre", L: [{k: "desfoque", int: 100, modo: "sair", dur: 1.2}]},
    {n: "Sonho", d: "Desbotado com desfoque que respira", L: [{k: "desbotado", int: 60, modo: "fixo"}, {k: "desfoque", int: 35, modo: "pulsar", dur: 2}]},
    {n: "Retrô que vai e vem", d: "Vintage entra e sai", L: [{k: "vintage", int: 90, modo: "entsai", dur: 0.8}]}];
  function camadasFx(c) { var L = [], b = (c.efs && c.efs[0]) || {}; if (c.efeito && EFEITOS[c.efeito]) L.push({k: c.efeito, int: c.efInt == null ? 85 : c.efInt, modo: b.modo || "fixo", dur: b.dur, chaves: b.chaves});
    (c.efs || []).slice(1).forEach(function (x) { if (x && EFEITOS[x.k]) L.push(x); }); return L; }
  function intFx(L, r, D) { var F = L.int == null ? 85 : L.int, d = Math.max(0.05, Math.min(L.dur || 0.8, D)), p = D > 0 ? lim(r / D, 0, 1) : 0, sv = function (x) { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
    switch (L.modo) {
      case "entrar": return F * sv(r / d);
      case "sair": return F * sv((D - r) / d);
      case "entsai": return F * Math.min(sv(r / d), sv((D - r) / d));
      case "subir": return F * sv(p);
      case "descer": return F * sv(1 - p);
      case "pulsar": return F * (0.5 - 0.5 * Math.cos(2 * Math.PI * r / Math.max(0.1, L.dur || 0.8)));
      case "chaves": var ch = (L.chaves || []).slice().sort(function (a, b) { return a.t - b.t; }); if (!ch.length) return F; if (r <= ch[0].t) return ch[0].v; if (r >= ch[ch.length - 1].t) return ch[ch.length - 1].v;
        for (var i = 1; i < ch.length; i++) if (r <= ch[i].t) { var a = ch[i - 1], z = ch[i]; return a.v + (z.v - a.v) * sv((r - a.t) / Math.max(0.001, z.t - a.t)); } return F;
      default: return F; } }
  function comEfeito(fonte, x, y, w, h, c, t) {
    var W = cv.width, H = cv.height; EF = tela2(EF, W, H); var o = EF.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, W, H); o.drawImage(fonte, x, y, w, h);
    var mix = function (op, cor, a) { o.globalCompositeOperation = op; o.globalAlpha = a == null ? 1 : a; o.fillStyle = cor; o.fillRect(0, 0, W, H); o.globalAlpha = 1; };
    var copia = function () { EF2 = tela2(EF2, W, H); var q = EF2.getContext("2d"); q.globalCompositeOperation = "copy"; q.drawImage(EF, 0, 0); return EF2; };
    var vinheta = function (f) { var g = o.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.hypot(W, H) * 0.55); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0," + f + ")"); o.globalCompositeOperation = "source-atop"; o.fillStyle = g; o.fillRect(0, 0, W, H); };
    switch (c.efeito) {
      case "pb": mix("saturation", "#808080"); mix("overlay", "#808080", 0); break;
      case "sepia": mix("saturation", "#808080"); mix("color", "#a8743c", 0.85); break;
      case "vintage": mix("saturation", "#808080", 0.55); mix("color", "#b07d4a", 0.45); mix("multiply", "#f3e2c3", 0.6); vinheta(0.55); break;
      case "quente": mix("soft-light", "#ff8a2a", 0.85); break;
      case "desbotado": mix("saturation", "#808080", 0.45); mix("screen", "#2a2a30", 0.5); break;
      case "dourado": mix("soft-light", "#ffb84a", 0.9); mix("multiply", "#fff0d0", 0.5); break;
      case "azulado": mix("soft-light", "#1f8fa8", 0.7); mix("overlay", "#ff9a4a", 0.22); break;
      case "rosado": mix("soft-light", "#ff6fa5", 0.7); break;
      case "cinema": mix("soft-light", "#16808f", 0.55); mix("overlay", "#ff8f3a", 0.18); o.globalCompositeOperation = "overlay"; o.globalAlpha = 0.3; o.drawImage(copia(), 0, 0); vinheta(0.45); break;
      case "duotom": mix("saturation", "#808080"); mix("multiply", "#ff5fa2", 0.9); mix("screen", "#2b2f9a", 0.8); break;
      case "frio": mix("soft-light", "#2a8aff", 0.85); break;
      case "vivido": mix("saturation", "#ff0000", 0.35); o.globalCompositeOperation = "overlay"; o.globalAlpha = 0.35; o.drawImage(copia(), 0, 0); break;
      case "contraste": o.globalCompositeOperation = "overlay"; o.globalAlpha = 0.75; o.drawImage(copia(), 0, 0); break;
      case "noite": mix("saturation", "#808080", 0.5); mix("multiply", "#2b3a8a", 0.75); vinheta(0.5); break;
      case "vinheta": vinheta(0.75); break;
      case "grao": if (!GRAO) { GRAO = document.createElement("canvas"); GRAO.width = GRAO.height = 128; var gx = GRAO.getContext("2d"), im = gx.createImageData(128, 128), sd = 7; for (var i = 0; i < im.data.length; i += 4) { sd = (sd * 16807) % 2147483647; var v = 128 + ((sd % 120) - 60); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } gx.putImageData(im, 0, 0); }
        o.globalCompositeOperation = "overlay"; o.globalAlpha = 0.55; var pat = o.createPattern(GRAO, "repeat"), dx = Math.floor(t * 30) * 37 % 128; o.translate(-dx, -dx * 0.7); o.fillStyle = pat; o.fillRect(dx, dx * 0.7, W, H); o.setTransform(1, 0, 0, 1, 0, 0); vinheta(0.3); break;
      case "vhs": var q2 = copia(), qx = q2.getContext("2d"); qx.globalCompositeOperation = "multiply"; qx.fillStyle = "#ff2a2a"; qx.fillRect(0, 0, W, H);
        o.globalCompositeOperation = "screen"; o.globalAlpha = 0.5; o.drawImage(q2, W * 0.008, 0); o.globalAlpha = 0.18; o.globalCompositeOperation = "source-atop"; o.fillStyle = "#000"; for (var yy = Math.floor(t * 60) % 4; yy < H; yy += 4) o.fillRect(0, yy, W, 1); break;
      case "desfoque": var pq = tela2(null, Math.max(8, Math.round(W / 12)), Math.max(8, Math.round(H / 12))), px2 = pq.getContext("2d"); px2.imageSmoothingQuality = "high"; px2.drawImage(EF, 0, 0, pq.width, pq.height);
        o.globalCompositeOperation = "source-atop"; o.imageSmoothingQuality = "high"; o.drawImage(pq, 0, 0, W, H); break;
    }
    o.globalAlpha = 1; o.globalCompositeOperation = "destination-in"; o.drawImage(fonte, x, y, w, h); o.globalCompositeOperation = "source-over";   /* só onde há mídia */
    return EF;
  }
  // mod (transições): a = opacidade extra, dx/dy (fração da tela), k = escala, r = giro, recorte(ctx, W, H)
  /* 22/11 23:30 (dono: "inserir um elemento — fogo — e rastrear na mão da pessoa; onde ela mexe ele acompanha; automático com modelos"):
     c.rastro = {alvo: id do take seguido, modo, ponto, mao, fps, fw, fh, pts, suave, tam (acompanhar o tamanho), s0}. A posição do item passa a ser
     o PONTO do take seguido + o deslocamento c.x/c.y (arrastar o item na prévia ajusta esse deslocamento). Tudo em fração: vale na prévia leve e no arquivo. */
  function rastroEm(c, t) { var r = c.rastro; if (!r || !r.pts || !r.pts.length || !window.BWRastreio) return null; var a = P.clips.filter(function (x) { return x.id === r.alvo; })[0]; if (!a) return null;
    var tm = a.tipo === "video" ? (a.corte || 0) + lim(t - a.ini, 0, a.dur) * vel(a) : 0, p = BWRastreio.em(r, tm, r.suave); if (!p) return null;
    var W = cv.width, H = cv.height, fw = r.fw || 1, fh = r.fh || 1, s = (a.encaixe === "caber" ? Math.min : Math.max)(W / fw, H / fh) * (a.esc || 100) / 100, w = fw * s, h = fh * s;
    var ax = (W - w) / 2 + (a.x || 0) / 100 * W, ay = (H - h) / 2 + (a.y || 0) / 100 * H;
    return {x: (ax + p.x * w - W / 2) / W * 100, y: (ay + p.y * h - H / 2) / H * 100, k: r.tam && r.s0 > 0 && p.s > 0 ? lim(p.s / r.s0, 0.25, 4) : 1}; }
  function comRastro(c, t, campoTam) { var rr = rastroEm(c, t); if (!rr) return c; var o = Object.create(c); o.x = rr.x + (c.x || 0); o.y = rr.y + (c.y || 0);
    if (campoTam === "tam") o.tam = (c.tam || 6) * rr.k; else o.esc = (c.esc || 100) * rr.k; return o; }
  /* ELEMENTOS ANIMADOS (desenho próprio, cada quadro só de t): fogo, faíscas, brilho, fumaça, coração, raio — bons para seguir a mão */
  var ELEMENTOS = {fogo: "🔥 Fogo", faiscas: "✨ Faíscas", brilho: "🌟 Brilho", fumaca: "💨 Fumaça", coracoes: "💖 Corações", raio: "⚡ Raio", bolhas: "🫧 Bolhas", estrelas: "⭐ Estrelas girando"};
  /* 24/11 (dono: "todo elemento do CRIADOR IA no editor de vídeo — overlays, emojis e etc."): "cv:<id>" = desenho/objeto do Criador
     (BWConviteAnim.ITENS), "cvfx:<id>" = efeito de tela inteira (overlay), "emo:<emoji>" = emoji animado. Cada quadro só de t. */
  var EMOJIS = "😀 😂 😍 🥰 😎 🤩 🥳 😮 😢 😡 👍 👏 🙌 🙏 💪 🤝 👀 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 💯 🔥 ✨ ⭐ 🌟 💥 💫 🎉 🎊 🎈 🎁 🎂 🍾 🥂 🍻 🎵 🎶 🎤 🎧 🎸 🥁 🎬 📸 🎥 📢 💡 ✅ ❌ ⚠️ ❓ ❗ 💰 💸 🏆 🥇 🎯 🚀 ⏰ 📅 📍 🌈 ☀️ 🌙 ⚡ 💧 🌸 🌹 🍀 🐶 🐱 🦋 👑 💍 💎".split(" ");
  function nomeEl(k) { k = k || "fogo"; if (ELEMENTOS[k]) return ELEMENTOS[k]; var C = window.BWConviteAnim;
    if (k.indexOf("cvfx:") === 0) return "✨ " + (C && C.EFEITOS[k.slice(5)] ? C.EFEITOS[k.slice(5)].nome : "Efeito de tela");
    if (k.indexOf("cv:") === 0) return "🎨 " + (C && C.ITENS[k.slice(3)] ? C.ITENS[k.slice(3)].nome : "Desenho");
    if (k.indexOf("emo:") === 0) return k.slice(4) + " Emoji";
    if (k.indexOf("mo:") === 0) { var MV = window.BWMotionsVE && BWMotionsVE.POR[k.slice(3)]; return "◆ " + (MV ? MV.nome : "Motion"); } return k; }
  function sem(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  /* 14/12 (dono: "os motions gráficos puxam memória e processador… rodar leve durante o uso… render individual na linha do tempo"):
     (1) MOTION LEVE: tocando, cada motion/elemento é desenhado numa tela à parte com metade do tamanho e 15 quadros por segundo, e só copiado para a prévia;
     (2) RENDER DO ITEM: o item é desenhado UMA vez, quadro a quadro, e guardado na memória (com transparência); no play o editor só cola a imagem pronta.
     Mexeu no item = o render é jogado fora sozinho. O vídeo EXPORTADO desenha sempre de verdade, no tamanho real. */
  var RC = {}, LV = {}, MOLEVE = true, USARPREV = false, RCT = {}, RCDB = null, RCLIMPO = {}; try { MOLEVE = localStorage.getItem("ui_ve_moleve") !== "0"; } catch (e) {}
  /* 14/12 (dono: "o adobe tem um processo de render assim"): o render do item fica GUARDADO NO APARELHO (banco próprio bw_video_render, quadros em WebP) — fechar e abrir não perde. */
  function rcDb() { return new Promise(function (ok) { if (RCDB) return ok(RCDB); try { var r = indexedDB.open("bw_video_render", 1); r.onupgradeneeded = function () { r.result.createObjectStore("r", {keyPath: "id"}); }; r.onsuccess = function () { RCDB = r.result; ok(RCDB); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } }); }
  function rcTx(modo, fn) { return rcDb().then(function (d) { if (!d) return null; return new Promise(function (ok) { try { var t = d.transaction("r", modo), q = fn(t.objectStore("r")); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { ok(null); }; } catch (e) { ok(null); } }); }); }
  function rcId(id) { return (P.pid || "atual") + ":" + id; }
  function rcUsado() { return Object.keys(RC).reduce(function (s2, q) { return s2 + RC[q].bytes; }, 0); }
  function rcTeto() { return (CEL ? 160 : 480) * 1048576; }
  async function rcLer(c) { var reg = await rcTx("readonly", function (s) { return s.get(rcId(c.id)); }); if (!reg && P.pid) reg = await rcTx("readonly", function (s) { return s.get("atual:" + c.id); }); rcLimpar();
    if (!reg || !reg.q || !reg.q.length) return; if (reg.chave !== rcChave(c)) { rcTx("readwrite", function (s) { return s.delete(reg.id); }); return; }
    var bytes = reg.q.length * reg.w * reg.h * 4; if (bytes + rcUsado() > rcTeto()) return;
    var q = [], fora2 = function () { q.forEach(function (b) { try { b.close(); } catch (e) {} }); };
    try { for (var i = 0; i < reg.q.length; i++) q.push(await createImageBitmap(reg.q[i])); } catch (e) { fora2(); return; }
    if (RC[c.id] || rcChave(c) !== reg.chave || !P.clips.some(function (x) { return x.id === c.id; })) { fora2(); return; }
    RC[c.id] = {chave: reg.chave, fps: reg.fps, q: q, bytes: bytes, w: reg.w, h: reg.h, disco: 1}; try { desenharTL(); desenharProp(); desenhar(); } catch (e) {} }
  function rcLimpar() { var pid = P.pid || "atual"; if (RCLIMPO[pid]) return; RCLIMPO[pid] = 1;   /* render de item que já foi apagado do projeto sai do aparelho */
    setTimeout(function () { rcTx("readonly", function (s) { return s.getAllKeys(); }).then(function (ks) { if (!ks || (P.pid || "atual") !== pid) return; var vivos = {}; P.clips.forEach(function (c) { vivos[pid + ":" + c.id] = 1; });
      var mortos = ks.filter(function (k) { return String(k).indexOf(pid + ":") === 0 && !vivos[k]; }); if (mortos.length) rcTx("readwrite", function (s) { mortos.forEach(function (k) { s.delete(k); }); }); }); }, 8000); }
  function rcChave(c) { var o = {}; for (var k in c) if (k !== "ini" && k !== "trilha" && k !== "id" && k !== "trava") o[k] = c[k]; return JSON.stringify(o) + "|" + P.fmt + "|" + (P.w || 0) + "x" + (P.h || 0); }
  function rcSoltar(id) { var r = RC[id]; if (!r) return; r.q.forEach(function (b) { try { if (b && b.close) b.close(); } catch (e) {} }); delete RC[id]; rcTx("readwrite", function (s) { s.delete(rcId(id)); s.delete("atual:" + id); }); }
  function rcTem(c) { var r = RC[c.id]; if (!r) { if (!RCT[c.id]) { RCT[c.id] = 1; rcLer(c); } return null; } if (r.chave !== rcChave(c)) { rcSoltar(c.id); setTimeout(function () { try { desenharTL(); } catch (e) {} }, 0); return null; } return r; }
  function elemSolo(canvas, c, t) { var a = cv, b = cx; cv = canvas; cx = canvas.getContext("2d"); try { cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; cx.clearRect(0, 0, canvas.width, canvas.height); desenharElemento(c, t); } catch (e) {} finally { cv = a; cx = b; } }
  function elemLeve(c, t) { if (GRAV || RENDER) { var rr = USARPREV ? rcTem(c) : null, br = rr && rr.q[Math.max(0, Math.min(rr.q.length - 1, Math.floor((t - c.ini) * rr.fps)))];   /* "usar os itens renderizados" na exportação (como o Use Previews) */
      if (br) cx.drawImage(br, 0, 0, cv.width, cv.height); else desenharElemento(c, t); return; }
    var r = rcTem(c), W = cv.width, H = cv.height; if (r) { var i = Math.max(0, Math.min(r.q.length - 1, Math.floor((t - c.ini) * r.fps))), bm = r.q[i]; if (bm) { cx.drawImage(bm, 0, 0, W, H); return; } }
    if (!MOLEVE || !TOCANDO) { desenharElemento(c, t); return; }
    var o = LV[c.id] || (LV[c.id] = {}), w = Math.max(64, Math.round(W / 2)), h = Math.max(64, Math.round(H / 2));
    if (!o.c || o.c.width !== w || o.c.height !== h || Math.abs(t - o.t) >= 1 / 15) { o.c = tela2(o.c, w, h); elemSolo(o.c, c, t); o.t = t; }
    cx.drawImage(o.c, 0, 0, W, H); }
  var RCFAZ = false;
  async function rcFazer(lista) { if (RCFAZ) return; lista = (lista || []).filter(function (c) { return c && c.tipo === "elemento" && !rcTem(c); }); if (!lista.length) { aviso("Escolha um motion ou elemento para renderizar", true); return; }
    if (TOCANDO) parar(); RCFAZ = true; var feitos = 0, semMem = 0;
    try { for (var n = 0; n < lista.length; n++) { var c = lista[n], fps = CEL ? 20 : 24, lado = CEL ? 480 : 720, k = Math.min(1, lado / Math.max(cv.width, cv.height)), w = Math.max(64, Math.round(cv.width * k)), h = Math.max(64, Math.round(cv.height * k)), dur = Math.min(c.dur, 30), nq = Math.max(1, Math.ceil(dur * fps));
        var usado = rcUsado(), teto = rcTeto(); while (nq * w * h * 4 + usado > teto && w > 200) { w = Math.round(w * 0.8); h = Math.round(h * 0.8); }
        if (nq * w * h * 4 + usado > teto) { semMem++; continue; }
        var off = document.createElement("canvas"); off.width = w; off.height = h; var q = [], bl = [], chave = rcChave(c);
        for (var i = 0; i < nq; i++) { await elemSoloOk(off, c, c.ini + Math.min(c.dur - 0.001, (i + 0.5) / fps)); q.push(await createImageBitmap(off)); if (bl) { var wb = await new Promise(function (ok) { try { off.toBlob(ok, "image/webp", 0.9); } catch (e) { ok(null); } }); if (wb) bl.push(wb); else bl = null; } if (i % 8 === 0) aviso("⏳ Renderizando " + nomeEl(c.el) + " · " + Math.round((i + 1) / nq * 100) + "%" + (lista.length > 1 ? " (" + (n + 1) + " de " + lista.length + ")" : ""), "", 0); }
        if (rcChave(c) !== chave || !P.clips.some(function (x) { return x.id === c.id; })) { q.forEach(function (b) { try { b.close(); } catch (e) {} }); continue; }
        rcSoltar(c.id); RC[c.id] = {chave: chave, fps: fps, q: q, bytes: nq * w * h * 4, w: w, h: h}; RCT[c.id] = 1; feitos++;
        if (bl && bl.length === nq) (function (reg) { rcTx("readwrite", function (s) { return s.put(reg); }); })({id: rcId(c.id), chave: chave, fps: fps, w: w, h: h, q: bl, mod: Date.now()}); } }
    catch (e) { aviso("Não deu para renderizar: " + (e && e.message || e), true); RCFAZ = false; return; }
    RCFAZ = false; desenharTL(); desenharProp(); desenhar();
    aviso(feitos ? "⚡ " + (feitos > 1 ? feitos + " itens renderizados" : "Item renderizado") + " — o play fica leve" + (semMem ? " (" + semMem + " sem memória)" : "") : "Sem memória livre para renderizar — tire o render de outro item", !feitos); }
  /* 14/12 (dono: "para o PC, crie a função igual o adobe"): RENDERIZAR E SUBSTITUIR — o item vira um arquivo de vídeo no tamanho do projeto e entra no lugar dele; o original fica guardado no take (c.orig)
     para RESTAURAR. Item sem transparência = MP4 (quadro a quadro, sem tocar); com transparência = WebM com fundo vazado (gravado em tempo real) e CONFERIDO: se o navegador perdeu a transparência, nada é trocado. */
  function rcOpaco(c) { var o = document.createElement("canvas"); o.width = 96; o.height = Math.max(16, Math.round(96 * cv.height / cv.width)); var x = o.getContext("2d", {willReadFrequently: true});
    for (var i = 0; i < 10; i++) { elemSolo(o, c, c.ini + Math.min(c.dur - 0.01, Math.max(0.01, c.dur * i / 9))); var d = x.getImageData(0, 0, o.width, o.height).data; for (var p = 3; p < d.length; p += 4) if (d[p] < 250) return false; } return true; }
  function rsTipo() { var l = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]; for (var i = 0; i < l.length; i++) try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(l[i])) return l[i]; } catch (e) {} return ""; }
  async function rsWebm(off, c, dur, fps, prog) { var mime = rsTipo(); if (!mime || !off.captureStream) throw new Error("este navegador não grava vídeo com transparência");
    var st = off.captureStream(0), tr = st.getVideoTracks()[0], pedacos = [], mr = new MediaRecorder(st, {mimeType: mime, videoBitsPerSecond: 16e6}); mr.ondataavailable = function (e) { if (e.data && e.data.size) pedacos.push(e.data); };
    var fim = new Promise(function (ok, no) { mr.onstop = ok; mr.onerror = function (e) { no(e.error || new Error("gravação falhou")); }; });
    elemSolo(off, c, c.ini + 0.001); mr.start(); var t0 = performance.now(), ult = 0;
    while (true) { var t = (performance.now() - t0) / 1000; if (t >= dur) break; elemSolo(off, c, c.ini + Math.min(dur - 0.001, t)); if (tr.requestFrame) tr.requestFrame(); if (t - ult > 0.3) { ult = t; prog(t / dur); } await new Promise(function (r) { setTimeout(r, 1000 / fps); }); }
    elemSolo(off, c, c.ini + dur - 0.001); if (tr.requestFrame) tr.requestFrame(); await new Promise(function (r) { setTimeout(r, 120); }); mr.stop(); await fim; try { tr.stop(); } catch (e) {}
    return new Blob(pedacos, {type: "video/webm"}); }
  async function rsConfere(blob, off, c, dur) {   /* a transparência chegou ao arquivo? compara o fundo vazado do quadro do meio com o que o navegador devolve */
    var tm = dur / 2, pq = document.createElement("canvas"); pq.width = 64; pq.height = Math.max(8, Math.round(64 * off.height / off.width)); var px = pq.getContext("2d", {willReadFrequently: true});
    elemSolo(off, c, c.ini + tm); px.clearRect(0, 0, pq.width, pq.height); px.drawImage(off, 0, 0, pq.width, pq.height); var a = px.getImageData(0, 0, pq.width, pq.height).data, vaz = []; for (var p = 0; p < a.length; p += 4) if (a[p + 3] < 8) vaz.push(p); if (vaz.length < 8) return true;
    var v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; var url = URL.createObjectURL(blob);
    try { await new Promise(function (ok, no) { v.onloadeddata = ok; v.onerror = function () { no(new Error("o arquivo gravado não abriu")); }; v.src = url; setTimeout(function () { no(new Error("o arquivo gravado demorou a abrir")); }, 15000); });
      await new Promise(function (ok) { var f = function () { v.removeEventListener("seeked", f); ok(); }; v.addEventListener("seeked", f); try { v.currentTime = tm; } catch (e) { ok(); } setTimeout(ok, 6000); });
      px.clearRect(0, 0, pq.width, pq.height); px.drawImage(v, 0, 0, pq.width, pq.height); var b = px.getImageData(0, 0, pq.width, pq.height).data, ok2 = 0; vaz.forEach(function (p) { if (b[p + 3] < 60) ok2++; }); return ok2 >= vaz.length * 0.85; }
    finally { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} URL.revokeObjectURL(url); } }
  var RSFAZ = false;
  async function rcSubstituir(c) { if (RSFAZ || RCFAZ || !c || c.tipo !== "elemento") return; if (travado(c)) { avisoTrava(); return; } if (c.dur > 120) { aviso("Item longo demais para substituir (até 2 min)", true); return; }
    if (TOCANDO) parar(); RSFAZ = true; var tam = tamReal(), k = Math.min(1, 1920 / Math.max(tam[0], tam[1])), W = Math.round(tam[0] * k / 2) * 2, H = Math.round(tam[1] * k / 2) * 2, fps = 30, dur = c.dur, nomeA = nomeEl(c.el), opaco = rcOpaco(c), blob = null, alfa = false;
    var off = document.createElement("canvas"); off.width = W; off.height = H; var prog = function (p) { aviso("⏳ Renderizando " + nomeA + " · " + Math.round(Math.max(0, Math.min(1, p)) * 100) + "%", "", 0); }; prog(0);
    try { if (opaco && window.BWReelsCelular && BWReelsCelular.suporta && BWReelsCelular.suporta()) { try { var res = await BWReelsCelular.gerar({largura: W, altura: H, fps: fps, duracao: dur, som: null, alturaSaida: H, vbps: 10e6, aoProgredir: function (a, b) { prog(b ? a / b : a); },
            desenhar: async function (t, ctx, ow, oh) { await elemSoloOk(off, c, c.ini + Math.min(dur - 0.001, t)); ctx.drawImage(off, 0, 0, ow, oh); }}); blob = res && res.blob; } catch (e) { blob = null; } }
      if (!blob) { blob = await rsWebm(off, c, dur, fps, prog); alfa = true; if (!opaco && !(await rsConfere(blob, off, c, dur))) throw new Error("este navegador não guardou a transparência — o item continua como estava"); }
      if (!blob || blob.size < 500) throw new Error("o arquivo saiu vazio");
      if (!P.clips.some(function (x) { return x.id === c.id; })) throw new Error("o item saiu do projeto");
      elemSolo(off, c, c.ini + dur / 2); var mc = document.createElement("canvas"); mc.width = 160; mc.height = Math.round(160 * H / W); var mx = mc.getContext("2d"); mx.fillStyle = "#101826"; mx.fillRect(0, 0, mc.width, mc.height); mx.drawImage(off, 0, 0, mc.width, mc.height);
      var m = await porMidia(blob, "⚡ " + nomeA, "video", (alfa ? "rsa" : "rs") + uid("-"), dur, mc.toDataURL("image/jpeg", 0.7)); m.w = W; m.h = H;
      try { await midiaPut({id: m.id, nome: m.nome, tipo: "video", blob: blob, dur: dur, capa: m.capa || ""}); } catch (e) { m.soAgora = true; }
      padLib(m); var orig = JSON.parse(JSON.stringify(c)), i = P.clips.indexOf(c); rcSoltar(c.id);
      var novo = {id: uid(), trilha: c.trilha, tipo: "video", mid: m.id, ini: c.ini, dur: dur, corte: 0, vel: 1, vol: 100, op: 100, esc: 100, x: 0, y: 0, fin: 0, fout: 0, encaixe: "cobrir", orig: orig};
      if (i >= 0) P.clips[i] = novo; else P.clips.push(novo); SEL = novo.id; GRUPO = []; RSFAZ = false; desenharLib(); tudo();
      aviso("⚡ Item virou vídeo" + (alfa && !opaco ? " com transparência" : "") + " — botão direito restaura"); }
    catch (e) { RSFAZ = false; aviso("Não deu para substituir: " + (e && e.message || e), true); } }
  function rcRestaurar(c) { if (!c || !c.orig) return; if (travado(c)) { avisoTrava(); return; } var o = JSON.parse(JSON.stringify(c.orig)), i = P.clips.indexOf(c); o.id = uid(); o.ini = c.ini; o.trilha = c.trilha; if (i >= 0) P.clips[i] = o; SEL = o.id; GRUPO = []; tudo(); aviso("↺ Item original de volta — editável de novo"); }
  /* Enter (PC), como no Premiere: renderiza o que ainda não tem render (dentro do trecho marcado, se houver) */
  document.addEventListener("keydown", function (e) { if (e.key !== "Enter" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || CEL || RCFAZ || RSFAZ) return; var a = document.activeElement; if (a && a !== document.body && a !== document.documentElement) return;
    if (document.querySelector(".ve-jan,.bwf-menu,dialog[open]")) return; var tc = trecho(), l = P.clips.filter(function (c) { return c.tipo === "elemento" && !fora(c) && !RC[c.id] && (!tc || (c.ini < tc[1] && c.ini + c.dur > tc[0])); });
    if (!l.length) return; e.preventDefault(); rcFazer(l); });
  function rcAlternar(c) { if (!c) return; if (rcTem(c)) { rcSoltar(c.id); tudo(); aviso("↺ Item de volta ao vivo"); } else rcFazer([c]); }
  function rcTodos() { rcFazer(P.clips.filter(function (c) { return c.tipo === "elemento" && !fora(c); })); }
  /* ÁREAS DE MÍDIA do motion: c.mo.midias = ids da biblioteca, na ordem das áreas (em rodízio). Foto = a imagem; vídeo = um player mudo só dele, posto no tempo do item (laço). */
  function mavPend() { var a = performance.now(); return Object.keys(MAV).some(function (k) { var o = MAV[k], e = o.e; return a - o.uso < 600 && (e.seeking || e.readyState < 2 || Math.abs(e.currentTime - o.alvo) > 0.05); }); }
  function mavVarrer() { var a = performance.now(); Object.keys(MAV).forEach(function (k) { var o = MAV[k]; if (a - o.uso > 8000) { try { o.e.pause(); o.e.removeAttribute("src"); o.e.load(); } catch (e) {} delete MAV[k]; } }); }
  function mavRedesenha() { if (TOCANDO || RENDER || RCFAZ || RSFAZ) return; cancelAnimationFrame(MAVR); MAVR = requestAnimationFrame(function () { try { desenhar(); } catch (e) {} }); }
  function moFontes(c, t) { var l = c.mo && c.mo.midias, r = []; if (!l || !l.length) return r; if (Math.random() < 0.02) mavVarrer();
    l.forEach(function (mid, i) { var m = MID[mid]; if (!m || m.ruim) return; if (m.tipo === "imagem") { r.push(m.imgL && !RENDER && !GRAV ? m.imgL : m.img || null); return; } if (m.tipo !== "video") return;
      var k = c.id + ":" + i + ":" + mid, o = MAV[k]; if (!o) { if (Object.keys(MAV).length >= 8) { r.push(null); return; } var e0 = document.createElement("video"); e0.muted = true; e0.playsInline = true; e0.preload = "auto"; e0.addEventListener("seeked", mavRedesenha); e0.addEventListener("loadeddata", mavRedesenha); e0.src = m.url; o = MAV[k] = {e: e0, alvo: 0, uso: 0}; }
      var e = o.e, d = Math.max(0.2, (m.dur || e.duration || 1) - 0.08), alvo = (((t - c.ini) % d) + d) % d; o.uso = performance.now();
      if (TOCANDO && !RENDER) { if (e.paused) { try { e.currentTime = alvo; } catch (z) {} var pp = e.play(); if (pp && pp.catch) pp.catch(function () {}); } else if (Math.abs(e.currentTime - alvo) > 0.5) { try { e.currentTime = alvo; } catch (z) {} } o.alvo = e.currentTime; }
      else { o.alvo = alvo; if (!e.paused) e.pause(); if (Math.abs(e.currentTime - alvo) > 0.03 && !e.seeking) { try { e.currentTime = alvo; } catch (z) {} } }
      r.push(e.readyState >= 2 ? e : null); });
    return r; }
  async function elemSoloOk(off, c, t) { elemSolo(off, c, t); for (var i = 0; i < 4 && mavPend(); i++) { await new Promise(function (ok) { var t0 = performance.now(); (function v() { if (!mavPend() || performance.now() - t0 > 2500) ok(); else setTimeout(v, 8); })(); }); elemSolo(off, c, t); } }
  function moQtd(c) { var id = String(c.el || "").slice(6), Q = window.BWMotionsVitrine && BWMotionsVitrine.qtd; if (!Q) return null; return Q[id] || (id.indexOf("cs-") === 0 ? Q["cs-"] : null); }
  function moAreasHtml(c) { if (String(c.el || "").indexOf("mo:vt-") !== 0) return ""; var VS = window.BWMotionsVitrine && BWMotionsVitrine.sem; if (VS && VS[String(c.el).slice(6)]) return "";   /* 14/12: barras e degraus não recebem foto */ var l = (c.mo && c.mo.midias) || [], ar = MOAR[c.id] || 0, q = moQtd(c), lig = MOAREA === c.id;
    var h = '<div class="ve-moar-t">🖼 FOTOS E VÍDEOS NAS ÁREAS' + (ar ? ' <span>· ' + ar + (ar > 1 ? " áreas" : " área") + '</span>' : "") + '</div><p class="ve-nota" style="margin:0 0 6px">As caixas do motion recebem as suas mídias, na ordem da lista. Com menos mídias que áreas, elas se repetem.</p>';
    l.forEach(function (mid, i) { var m = MID[mid]; h += '<div class="ve-moar">' + (m && m.capa ? '<img alt="" src="' + esc(m.capa) + '">' : m && m.tipo === "imagem" ? '<img alt="" src="' + esc(m.url) + '">' : '<i></i>') + '<span>' + (i + 1) + " · " + esc(m ? m.nome : "mídia que saiu da biblioteca") + '</span><button type="button" class="ve-bt ic" data-moar="up" data-i="' + i + '" aria-label="Subir na ordem"' + (i ? "" : " disabled") + '>↑</button><button type="button" class="ve-bt ic" data-moar="dn" data-i="' + i + '" aria-label="Descer na ordem"' + (i < l.length - 1 ? "" : " disabled") + '>↓</button><button type="button" class="ve-bt ic" data-moar="del" data-i="' + i + '" aria-label="Tirar das áreas">✕</button></div>'; });
    h += '<div class="ve-linha"><button class="ve-bt' + (lig ? " on" : " pri") + '" type="button" data-acao="moArea">' + (lig ? "✓ PRONTO (TOQUE NAS MÍDIAS DA BIBLIOTECA)" : "＋ PÔR FOTOS E VÍDEOS NAS ÁREAS") + '</button>' + (l.length ? '<button class="ve-bt" type="button" data-acao="moAreaZero">TIRAR TODAS</button>' : "") + '</div>';
    if (l.length) h += '<label class="um"><span>Zoom da mídia na área</span><input type="range" min="100" max="300" step="5" data-mon="azoom" value="' + (+((c.mo || {}).azoom) || 100) + '" aria-label="Zoom da mídia na área"></label>';
    if (q) h += '<label class="um"><span>Quantidade de áreas (' + q[0] + ' a ' + q[1] + ')</span><input type="number" min="' + q[0] + '" max="' + q[1] + '" step="1" data-mon="aqtd" value="' + (+((c.mo || {}).aqtd) || q[2]) + '" aria-label="Quantidade de áreas"></label>';
    return h; }
  function desenharElemento(c0, t) { var c = comRastro(comKf(c0, t), t), W = cv.width, H = cv.height, a = (c.op == null ? 100 : c.op) / 100 * fade(c0, t); if (a <= 0.001) return;
    var X = W / 2 + (c.x || 0) / 100 * W, Y = H / 2 + (c.y || 0) / 100 * H, R = Math.min(W, H) * 0.12 * (c.esc || 100) / 100, k = c0.el || "fogo", rel = t - c0.ini, cor = c0.cor || "";
    cx.save(); cx.globalAlpha = a; if (c.giro) { cx.translate(X, Y); cx.rotate(c.giro * Math.PI / 180); cx.translate(-X, -Y); }   /* 14/12: giro (pontos de movimento) */
    if (k.indexOf("cvfx:") === 0) { var CE = window.BWConviteAnim && BWConviteAnim.EFEITOS[k.slice(5)]; if (CE) { try { CE.f(cx, W, H, rel, c0.cores || [cor || "#141826", "#2b2346", cor || "#ffd23f"]); } catch (x) {} } cx.restore(); return; }
    /* MOTIONS do BW Reels (textos animados, gráficos, eventos…): desenho direto no canvas, leve, igual na prévia e no vídeo final */
    if (k.indexOf("mo:") === 0) { if (c0.mo && c0.mo._fonte) garantirFonte(c0.mo._fonte); var vtm = k.indexOf("mo:vt-") === 0; if (vtm) window.__bwMoM = {m: moFontes(c0, t), zoom: Math.max(1, Math.min(3, (c0.mo && +c0.mo.azoom || 100) / 100)), qtd: c0.mo && +c0.mo.aqtd || 0};
      try { if (window.BWMotionsVE) BWMotionsVE.desenhar(cx, k.slice(3), W, H, X, Y, (c.esc || 100) / 100, rel, c0.dur, c0.mo, c0.cor || "", ""); } finally { if (vtm) { MOAR[c0.id] = Math.max(MOAR[c0.id] || 0, window.__bwMoM.areas || 0); window.__bwMoM = null; } } cx.restore(); return; }
    if (k.indexOf("cv:") === 0) { if (window.BWConviteAnim) BWConviteAnim.desenharItem(cx, {id: k.slice(3), x: X / W, y: Y / H, s: 0.3 * (c.esc || 100) / 100, esp: c0.esp}, W, H, rel); cx.restore(); return; }
    if (k.indexOf("emo:") === 0) { var em = k.slice(4), bob = Math.sin(rel * 3) * R * 0.08, gi = Math.sin(rel * 2) * 0.08, pul = 1 + 0.06 * Math.max(0, Math.sin(rel * 5));
      cx.translate(X, Y + bob); cx.rotate(gi); cx.scale(pul, pul); cx.font = Math.round(R * 1.7) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; cx.textAlign = "center"; cx.textBaseline = "middle";
      cx.shadowColor = "rgba(0,0,0,.35)"; cx.shadowBlur = R * 0.12; cx.shadowOffsetY = R * 0.04; cx.fillText(em, 0, R * 0.06); cx.restore(); return; }
    if (k === "fogo") { cx.globalCompositeOperation = "lighter"; for (var i = 0; i < 46; i++) { var per = 0.55 + sem(i) * 0.5, ph = ((rel / per) + sem(i + 9)) % 1, sx = (sem(i + 3) - 0.5) * R * 0.9 * (1 - ph * 0.6) + Math.sin(rel * 6 + i) * R * 0.08,
        sy = -ph * R * (1.6 + sem(i + 5)), rr = R * (0.42 - ph * 0.34) * (0.6 + sem(i + 7) * 0.6); if (rr <= 0) continue; var g = cx.createRadialGradient(X + sx, Y + sy, 0, X + sx, Y + sy, rr), q = 1 - ph;
        g.addColorStop(0, "rgba(255," + Math.round(240 - ph * 120) + "," + Math.round(160 - ph * 150) + "," + (0.55 * q) + ")"); g.addColorStop(0.5, "rgba(255," + Math.round(120 - ph * 80) + ",20," + (0.35 * q) + ")"); g.addColorStop(1, "rgba(200,30,0,0)");
        cx.fillStyle = g; cx.beginPath(); cx.arc(X + sx, Y + sy, rr, 0, 6.2832); cx.fill(); } }
    else if (k === "faiscas" || k === "estrelas") { cx.globalCompositeOperation = "lighter"; for (var j = 0; j < 36; j++) { var pj = 0.7 + sem(j) * 0.8, f = ((rel / pj) + sem(j + 2)) % 1, ang = sem(j + 4) * 6.2832 + (k === "estrelas" ? rel * 1.5 : 0), d = (k === "estrelas" ? R * (0.6 + sem(j) * 0.6) : f * R * 1.8), px = X + Math.cos(ang) * d, py = Y + Math.sin(ang) * d + (k === "faiscas" ? f * f * R * 0.8 : 0), sz = R * 0.07 * (k === "estrelas" ? 1.4 : (1 - f));
        cx.fillStyle = cor || (k === "estrelas" ? "#FFE680" : "rgba(255," + Math.round(220 - f * 100) + ",120," + (1 - f) + ")"); estrela(px, py, sz * (k === "estrelas" ? 1 + 0.4 * Math.sin(rel * 6 + j) : 1)); } }
    else if (k === "brilho") { cx.globalCompositeOperation = "lighter"; var pul = 0.8 + 0.2 * Math.sin(rel * 5), gb = cx.createRadialGradient(X, Y, 0, X, Y, R * 1.4 * pul); gb.addColorStop(0, cor || "rgba(255,250,220,0.95)"); gb.addColorStop(0.3, "rgba(255,220,120,0.45)"); gb.addColorStop(1, "rgba(255,200,80,0)");
      cx.fillStyle = gb; cx.beginPath(); cx.arc(X, Y, R * 1.4 * pul, 0, 6.2832); cx.fill(); cx.fillStyle = "rgba(255,255,255,0.9)"; cx.save(); cx.translate(X, Y); cx.rotate(rel * 0.6); estrela(0, 0, R * 0.9 * pul, true); cx.restore(); }
    else if (k === "fumaca") { for (var m = 0; m < 22; m++) { var pm = 1.6 + sem(m) * 1.2, fm = ((rel / pm) + sem(m + 1)) % 1, mx = X + (sem(m + 6) - 0.5) * R * 0.8 + Math.sin(rel + m) * R * 0.2 * fm, my = Y - fm * R * 2.4, mr = R * (0.25 + fm * 0.7);
        var gm = cx.createRadialGradient(mx, my, 0, mx, my, mr); gm.addColorStop(0, cor ? cor : "rgba(220,220,225," + (0.35 * (1 - fm)) + ")"); gm.addColorStop(1, "rgba(220,220,225,0)"); cx.fillStyle = gm; cx.beginPath(); cx.arc(mx, my, mr, 0, 6.2832); cx.fill(); } }
    else if (k === "coracoes" || k === "bolhas") { for (var h = 0; h < 14; h++) { var ph2 = 1.4 + sem(h) * 1, f2 = ((rel / ph2) + sem(h + 3)) % 1, hx = X + (sem(h + 8) - 0.5) * R * 1.4 + Math.sin(rel * 2 + h) * R * 0.15, hy = Y - f2 * R * 2.2, hs = R * (0.12 + sem(h + 2) * 0.1) * (0.6 + f2 * 0.6);
        cx.globalAlpha = a * (1 - f2) ; if (k === "coracoes") { cx.fillStyle = cor || "#FF4D8D"; coracao(hx, hy, hs); } else { cx.strokeStyle = cor || "rgba(200,235,255,0.9)"; cx.lineWidth = Math.max(1, hs * 0.12); cx.beginPath(); cx.arc(hx, hy, hs, 0, 6.2832); cx.stroke(); cx.fillStyle = "rgba(255,255,255,0.5)"; cx.beginPath(); cx.arc(hx - hs * 0.35, hy - hs * 0.35, hs * 0.2, 0, 6.2832); cx.fill(); } } }
    else if (k === "raio") { cx.globalCompositeOperation = "lighter"; cx.strokeStyle = cor || "#9FD7FF"; cx.shadowColor = cor || "#4DB2FF"; cx.shadowBlur = R * 0.3; cx.lineCap = "round"; var qd = Math.floor(rel * 14);
      for (var rz = 0; rz < 3; rz++) { cx.lineWidth = Math.max(1.5, R * (0.05 - rz * 0.012)); cx.beginPath(); var a0 = sem(qd * 7 + rz) * 6.2832, xx = X, yy = Y; cx.moveTo(xx, yy); for (var sg = 0; sg < 7; sg++) { a0 += (sem(qd * 13 + rz * 5 + sg) - 0.5) * 1.4; xx += Math.cos(a0) * R * 0.25; yy += Math.sin(a0) * R * 0.25; cx.lineTo(xx, yy); } cx.stroke(); } }
    cx.restore(); }
  /* TELAS no editor: buffers de quadro inteiro (desenharMidia pinta no "cx" — trocamos o cx por um momento) */
  var TLB = [];
  function tlBuf(i, W, H) { var b = TLB[i] || (TLB[i] = document.createElement("canvas")); if (b.width !== W || b.height !== H) { b.width = W; b.height = H; } return b; }
  /* DIVISÃO DE TELA no take (2, 3, 4 telas, diagonal, janela): o mesmo take em vários painéis que entram deslizando, como na ferramenta TELAS */
  function desenharTela(f, c, t) {
    var W = cv.width, H = cv.height, b = tlBuf(2, W, H), cx0 = cx; cx = b.getContext("2d"); cx.clearRect(0, 0, W, H); desenharMidia(f.el, f.w, f.h, c, t); cx = cx0;
    var lay = c.tela.lay, ps = BWTelas.paineis(lay, W, H, Math.round(W * 0.012)), rel = t - c.ini, sai = function (x) { return 1 - Math.pow(1 - x, 3); };
    ps.forEach(function (pn, i) {
      var e = sai(lim((rel - i * 0.12) / 0.55, 0, 1)); if (c.tela.parado) e = 1; if (e <= 0) return;
      cx.save();
      if (ps.length > 1 && e < 1) { var ccx = pn.x + pn.w / 2 - W / 2, ccy = pn.y + pn.h / 2 - H / 2, d = Math.hypot(ccx, ccy) || 1;
        if (lay === "janela") { cx.globalAlpha = e; if (i === 1) { cx.translate(W / 2, pn.y + pn.h / 2); cx.scale(0.6 + 0.4 * e, 0.6 + 0.4 * e); cx.translate(-W / 2, -(pn.y + pn.h / 2)); } }
        else cx.translate(ccx / d * (1 - e) * W * 0.7, ccy / d * (1 - e) * H * 0.5); }
      cx.beginPath(); pn.pts.forEach(function (q, j) { if (j) cx.lineTo(q[0], q[1]); else cx.moveTo(q[0], q[1]); }); cx.closePath(); cx.clip();
      var k = Math.max(pn.w / W, pn.h / H), sw = pn.w / k, sh = pn.h / k, ox = (i % 2 ? 0.08 : -0.08) * (W - sw) / 2;
      cx.drawImage(b, lim((W - sw) / 2 + ox, 0, W - sw), (H - sh) / 2, sw, sh, pn.x, pn.y, pn.w, pn.h);
      if (lay === "janela" && i === 0) { cx.fillStyle = "rgba(0,0,0,.45)"; cx.fillRect(0, 0, W, H); }
      cx.restore();
      if (c.tela.linha && ps.length > 1) { cx.save(); cx.globalAlpha = e; cx.strokeStyle = c.tela.linha; cx.lineWidth = Math.max(2, W * 0.004); cx.beginPath(); pn.pts.forEach(function (q, j) { if (j) cx.lineTo(q[0], q[1]); else cx.moveTo(q[0], q[1]); }); cx.closePath(); cx.stroke(); cx.restore(); }
    });
  }
  function estrela(x, y, r, quatro) { var n = quatro ? 4 : 5; cx.beginPath(); for (var i = 0; i < n * 2; i++) { var rr = i % 2 ? r * (quatro ? 0.16 : 0.45) : r, an = i * Math.PI / n - Math.PI / 2; cx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } cx.closePath(); cx.fill(); }
  function coracao(x, y, s) { cx.beginPath(); cx.moveTo(x, y + s * 0.6); cx.bezierCurveTo(x - s * 1.2, y - s * 0.2, x - s * 0.5, y - s * 1.1, x, y - s * 0.4); cx.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s * 1.2, y - s * 0.2, x, y + s * 0.6); cx.fill(); }
  function addElemento(k, ini) { var c = {id: uid(), trilha: novaTrilha("v"), tipo: "elemento", el: k || "fogo", nome: nomeEl(k), ini: Math.round((ini == null ? T : ini) * 10) / 10, dur: 4, x: 0, y: 0, esc: 100, op: 100, fin: 0.2, fout: 0.3};
    var livre = trilhas().map(function (x) { return x[0]; }).filter(function (id) { return fam(id) === "v" && livreEm(id, c.ini, c.dur, null) && numTr(id) > 1; })[0]; if (livre) c.trilha = livre;
    if (c.el.indexOf("mo:") === 0 && window.BWMotionsVE) { var mv = BWMotionsVE.POR[c.el.slice(3)]; if (mv) { c.dur = mv.dur; c.y = (mv.y || 0) * 50; c.mo = BWMotionsVE.padrao(mv.id); c.fin = 0.05; c.fout = 0.25; c.cor = "#FFC24A"; } }
    P.clips.push(c); SEL = c.id; tudo(); if (window.BWConviteAnim && c.el.indexOf("cv:r-") === 0) BWConviteAnim.pronto([c.el.slice(3)]).then(function () { desenhar(); });
    aviso(nomeEl(c.el) + " na linha do tempo"); return c; }
  var RASTREANDO = null, ESCOLHENDO_PT = null;
  async function rastrear(c, inicio) { var rs = c.rastro || {}, sAlvo = document.querySelector("[data-rsalvo]"), alvoId = (sAlvo && sAlvo.value) || rs.alvo;
    var a = P.clips.filter(function (x) { return x.id === alvoId; })[0] || P.clips.filter(function (x) { return x !== c && (x.tipo === "video" || x.tipo === "imagem") && x.ini < c.ini + c.dur && x.ini + x.dur > c.ini; })[0];
    if (!a || !window.BWRastreio) { aviso("Ponha o item por cima de um take para rastrear.", true); return; } var m = MID[a.mid]; if (!m) { aviso("O arquivo do take não está neste aparelho.", true); return; }
    RASTREANDO = {p: 0}; desenharProp(); var modo = rs.modo || "mao"; aviso(modo === "manual" ? "⌖ Acompanhando o ponto escolhido…" : "⌖ Procurando " + (modo === "mao" ? "a mão" : "o corpo") + " em cada quadro (no aparelho)…");
    try { var r = await BWRastreio.analisar(m, {modo: modo, ponto: rs.ponto, mao: rs.mao, inicio: inicio, aoAndar: function (p) { RASTREANDO.p = p; var e = $("veRsProg"); if (e) e.textContent = Math.round(p * 100) + "%"; }});
      RASTREANDO = null; c.rastro = Object.assign({}, rs, r, {alvo: a.id, suave: rs.suave == null ? 30 : rs.suave}); c.x = 0; c.y = 0;
      if (c.rastro.tam) { var p0 = BWRastreio.em(c.rastro, a.tipo === "video" ? (a.corte || 0) + lim(T - a.ini, 0, a.dur) * vel(a) : 0, c.rastro.suave); c.rastro.s0 = p0 && p0.s || 0; }
      tudo(); aviso("✓ Pronto: o item segue " + (modo === "manual" ? "o ponto" : modo === "mao" ? "a mão" : "o corpo") + (r.achou != null && r.achou < 0.6 ? " (achado em só " + Math.round(r.achou * 100) + "% dos quadros — confira)" : "") + ". Toque em ▶ para ver."); }
    catch (e) { RASTREANDO = null; desenharProp(); var msg = String(e && e.message || e);
      aviso(/cancel/.test(msg) ? "Rastreio cancelado." : /nao_achei/.test(msg) ? "Não achei " + (modo === "mao" ? "nenhuma mão" : modo === "corpo" ? "a pessoa" : "o ponto") + " neste take. Tente outro ponto ou o 🎯 Ponto que eu escolho." : "Não consegui rastrear" + (navigator.onLine ? "" : " (sem internet: a 1ª vez precisa baixar o modelo)") + ".", true); } }
  /* 22/12 MÁSCARA NOVA (dono: "copie o sistema do CapCut"; estudo em docs/ESTUDO-MASCARA-VIDEO-2026-12-22.md). A máscara é um OBJETO sobre o take:
     c.selm = {forma, cx, cy, w, h (em % do take), rot (graus), raio, borda, inv, modo so|esconder|desfocar|frente, pts (só mão livre, de 0 a 1 dentro da caixa)}.
     Nasce pronta no meio; na prévia arrasta, estica pelas bolinhas e gira; anima por ◆ (pontos "m:<ajuste>" em c.kf). Projeto antigo (pts em fração do take) é convertido ao abrir. */
  var SELDES = null, SMC = {};
  var SM_FORMAS = [["ret", "▭ Retângulo"], ["elipse", "◯ Círculo"], ["espelho", "▬ Faixa"], ["linha", "◐ Linha"], ["coracao", "♥ Coração"], ["estrela", "★ Estrela"], ["tri", "▲ Triângulo"], ["losango", "◆ Losango"], ["livre", "✎ Mão livre"]];
  var SM_KF = {cx: "Máscara ↔", cy: "Máscara ↕", w: "Largura da máscara", h: "Altura da máscara", rot: "Giro da máscara", borda: "Borda suave", raio: "Cantos"};
  function selConv(s) { var p = s.pts, livre = s.forma === "livre", xs = (livre ? p : [p[0], p[p.length - 1]]).map(function (q) { return q[0]; }), ys = (livre ? p : [p[0], p[p.length - 1]]).map(function (q) { return q[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), dw = Math.max(0.001, x1 - x0), dh = Math.max(0.001, y1 - y0);
    s.cx = Math.round((x0 + x1) * 500) / 10; s.cy = Math.round((y0 + y1) * 500) / 10; s.w = Math.round(dw * 1000) / 10; s.h = Math.round(dh * 1000) / 10; s.rot = 0;
    if (livre) s.pts = p.map(function (q) { return [Math.round((q[0] - x0) / dw * 1000) / 1000, Math.round((q[1] - y0) / dh * 1000) / 1000]; }); else delete s.pts; }
  function selTem(c) { var s = c && c.selm; if (!s) return false; if (s.cx == null) { if (!s.pts || s.pts.length < 2) return false; selConv(s); } return s.forma !== "livre" || !!(s.pts && s.pts.length > 2); }
  function selVal(c, k) { var s = c.selm || {}; return k === "borda" ? (s.borda == null ? 20 : s.borda) : (s[k] || 0); }
  function selPor(c, k, v) { v = Math.round(v * 10) / 10; if (c.kf && c.kf["m:" + k] && c.kf["m:" + k].length) kfPor(c, "m:" + k, lim(T - c.ini, 0, c.dur), v); else c.selm[k] = v; }
  /* 22/12 MÁSCARA SEGUE O OBJETO (estudo de usabilidade §5: a maior diferença para Premiere/Resolve). c.selm.rastro = caminho do BWRastreio no PRÓPRIO take
     (ponto escolhido = o que está no meio da máscara; rosto; mão) + x0/y0 = onde o ponto estava ao ligar. A máscara anda o quanto o ponto andou, então
     arrastar a máscara depois só muda a distância dela até o ponto. Vale na prévia e no arquivo (a conta é só de t). */
  function tempoMidia(c, t) { return c.tipo === "video" ? (c.corte || 0) + lim(t - c.ini, 0, c.dur) * vel(c) : 0; }
  function comSelRastro(c, t) { var s = c.selm, r = s && s.rastro; if (!r || !r.pts || !r.pts.length || !window.BWRastreio) return c; var p = BWRastreio.em(r, tempoMidia(c, t), r.suave); if (!p) return c;
    var o = Object.create(c), s2 = {}, usa = r.usa || "pt"; Object.keys(s).forEach(function (k) { s2[k] = s[k]; }); s2.cx = (s.cx == null ? 50 : s.cx) + (p.x - r.x0) * 100; s2.cy = (s.cy == null ? 50 : s.cy) + (p.y - r.y0) * 100;
    if (usa !== "p" && r.s0 > 0 && p.s > 0) { var k = lim(p.s / r.s0, 0.2, 5); s2.w = (s.w || 0) * k; s2.h = (s.h || 0) * k; }
    if (usa === "ptg") s2.rot = (s.rot || 0) + ((p.r || 0) - (r.r0 || 0)) * 180 / Math.PI; o.selm = s2; return o; }
  /* antes de um gesto na prévia: o que se vê vira a base e o rastreio passa a contar a partir de AGORA (senão o tamanho/giro do rastreio entrava duas vezes) */
  function selRebase(c) { var r = c.selm && c.selm.rastro; if (!r || !window.BWRastreio) return; var p = BWRastreio.em(r, tempoMidia(c, T), r.suave); if (!p) return; var v = comSelRastro(comKf(c, T), T).selm, usa = r.usa || "pt";
    ["cx", "cy"].concat(usa !== "p" ? ["w", "h"] : [], usa === "ptg" ? ["rot"] : []).forEach(function (k) { selPor(c, k, v[k] || 0); }); r.x0 = p.x; r.y0 = p.y; if (p.s > 0) r.s0 = p.s; r.r0 = p.r || 0; }
  var SM_SEG = {area: "o que está dentro da máscara", corpo: "o rosto", mao: "a mão"};
  async function selRastrear(c, modo, ponto) { var m = MID[c.mid]; if (!window.BWRastreio || !m) { aviso("O arquivo do take não está neste aparelho.", true); return; } if (!selTem(c)) return;
    var cK = comKf(c, T), tm = tempoMidia(c, T), nome = SM_SEG[modo] || SM_SEG.area, sK = cK.selm || c.selm;
    RASTREANDO = {p: 0}; desenharProp(); aviso("⌖ Acompanhando " + nome + " quadro a quadro (no aparelho)…");
    try { var r = await BWRastreio.analisar(m, {modo: modo, ponto: ponto, mao: "qq", inicio: modo === "area" ? {t: tm, x: lim((sK.cx == null ? 50 : sK.cx) / 100, 0.03, 0.97), y: lim((sK.cy == null ? 50 : sK.cy) / 100, 0.03, 0.97), w: lim((sK.w || 30) / 100, 0.04, 1), h: lim((sK.h || 30) / 100, 0.04, 1)} : {t: tm, x: (sK.cx == null ? 50 : sK.cx) / 100, y: (sK.cy == null ? 50 : sK.cy) / 100}, aoAndar: function (q) { RASTREANDO.p = q; var e = $("veRsProg"); if (e) e.textContent = Math.round(q * 100) + "%"; }});
      RASTREANDO = null; var sv = modo === "area" ? 20 : 30, p0 = BWRastreio.em(r, tm, sv) || {x: 0.5, y: 0.5, s: 0, r: 0};
      if (c.kf) { ["m:cx", "m:cy", "m:w", "m:h", "m:rot"].forEach(function (q) { if (c.kf[q]) { c.selm[q.slice(2)] = Math.round((sK[q.slice(2)] || 0) * 10) / 10; delete c.kf[q]; } }); if (!Object.keys(c.kf).length) delete c.kf; }   /* o rastreio assume o lugar dos pontos ◆ de posição/tamanho/giro (ficam no valor da agulha) */
      if (modo !== "area") { c.selm.cx = Math.round(p0.x * 1000) / 10; c.selm.cy = Math.round(p0.y * 1000) / 10; }   /* rosto/mão: a máscara vai até lá */
      c.selm.rastro = Object.assign({usa: "pt", suave: sv}, r, {modo: modo, ponto: ponto, x0: p0.x, y0: p0.y, s0: p0.s || 0, r0: p0.r || 0}); tudo();
      aviso("✓ A máscara segue " + nome + (r.achou != null && r.achou < 0.9 ? " (perdido em " + Math.round((1 - r.achou) * 100) + "% dos quadros, confira)" : "") + ". Toque em ▶ para ver."); }
    catch (e) { RASTREANDO = null; desenharProp(); var msg = String(e && e.message || e);
      aviso(/cancel/.test(msg) ? "Rastreio cancelado." : /nao_achei/.test(msg) ? "Não achei " + nome + " neste take." : "Não consegui rastrear" + (modo !== "area" && !navigator.onLine ? " (sem internet: a 1ª vez precisa baixar o modelo)" : "") + ".", true); } }
  /* o contorno da máscara numa tela onde (0,0)–(W,H) é o take */
  function caminhoSel(x, sm, W, H) {
    var a = Math.max(1, (sm.w || 0) / 200 * W), b = Math.max(1, (sm.h || 0) / 200 * H), f = sm.forma || "ret", G = (W + H) * 4, i;
    x.save(); x.translate((sm.cx == null ? 50 : sm.cx) / 100 * W, (sm.cy == null ? 50 : sm.cy) / 100 * H); if (sm.rot) x.rotate(sm.rot * Math.PI / 180); x.beginPath();
    if (f === "elipse") x.ellipse(0, 0, a, b, 0, 0, Math.PI * 2);
    else if (f === "linha") x.rect(-G, -G, G * 2, G);
    else if (f === "espelho") x.rect(-G, -b, G * 2, b * 2);
    else if (f === "tri") { x.moveTo(0, -b); x.lineTo(a, b); x.lineTo(-a, b); x.closePath(); }
    else if (f === "losango") { x.moveTo(0, -b); x.lineTo(a, 0); x.lineTo(0, b); x.lineTo(-a, 0); x.closePath(); }
    else if (f === "estrela") { for (i = 0; i < 10; i++) { var rr = i % 2 ? 0.42 : 1, an = -Math.PI / 2 + i * Math.PI / 5; x[i ? "lineTo" : "moveTo"](Math.cos(an) * a * rr, Math.sin(an) * b * rr); } x.closePath(); }
    else if (f === "coracao") { x.moveTo(0, b); x.bezierCurveTo(-a * 1.9, -b * 0.25, -a * 0.75, -b * 1.45, 0, -b * 0.45); x.bezierCurveTo(a * 0.75, -b * 1.45, a * 1.9, -b * 0.25, 0, b); x.closePath(); }
    else if (f === "livre" && sm.pts && sm.pts.length > 1) { sm.pts.forEach(function (q, n) { x[n ? "lineTo" : "moveTo"](-a + q[0] * 2 * a, -b + q[1] * 2 * b); }); x.closePath(); }
    else { var r = Math.min(a, b) * lim(sm.raio || 0, 0, 100) / 100; if (r > 0.5 && x.roundRect) x.roundRect(-a, -b, a * 2, b * 2, r); else x.rect(-a, -b, a * 2, b * 2); }
    x.restore();
  }
  function smTela(n, w, h) { var c = SMC[n] || (SMC[n] = document.createElement("canvas")); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
  var SM_FILTRO = null;
  function smFiltro() { if (SM_FILTRO == null) { var t = document.createElement("canvas").getContext("2d"); SM_FILTRO = typeof t.filter === "string"; } return SM_FILTRO && !window.__veSemFiltro; }
  /* a máscara pronta (branco = área), com a borda suave de verdade (desfoque) e margem para a borda não "vazar" na beirada do take.
     Guardada enquanto nada muda: com a máscara parada não custa nada por quadro. */
  function selMascara(sm, w, h) {
    var k = Math.min(1, 480 / Math.max(w, h)), mw = Math.max(2, Math.round(w * k)), mh = Math.max(2, Math.round(h * k)), bd = sm.borda == null ? 20 : sm.borda, r = bd / 100 * 0.14 * Math.min(mw, mh), pad = Math.ceil(r * 2.5);
    var chave = [sm.forma, sm.cx, sm.cy, sm.w, sm.h, sm.rot, sm.raio, bd, sm.inv ? 1 : 0, mw, mh, sm.pts ? sm.pts.length + ":" + sm.pts[0] + ":" + sm.pts[sm.pts.length - 1] : "", smFiltro() ? 1 : 0].join("|");
    if (SMC.chave === chave && SMC.m) return {c: SMC.m, pad: pad, w: mw, h: mh};
    var a = smTela("a", mw + pad * 2, mh + pad * 2), ax = a.getContext("2d"); ax.clearRect(0, 0, a.width, a.height); ax.save(); ax.translate(pad, pad); ax.fillStyle = "#fff"; caminhoSel(ax, sm, mw, mh); ax.fill(); ax.restore();
    var m = smTela("m", a.width, a.height), mx = m.getContext("2d"); mx.globalCompositeOperation = "source-over"; mx.clearRect(0, 0, m.width, m.height);
    if (r < 0.4) mx.drawImage(a, 0, 0);
    else if (smFiltro()) { mx.filter = "blur(" + r.toFixed(2) + "px)"; mx.drawImage(a, 0, 0); mx.filter = "none"; }
    else { var red = 1 + r * 2, t = smTela("t", Math.max(2, Math.round(a.width / red)), Math.max(2, Math.round(a.height / red))), tx = t.getContext("2d"); tx.clearRect(0, 0, t.width, t.height); tx.imageSmoothingEnabled = true; tx.imageSmoothingQuality = "high"; tx.drawImage(a, 0, 0, t.width, t.height);
      mx.imageSmoothingEnabled = true; mx.imageSmoothingQuality = "high"; mx.drawImage(t, 0, 0, m.width, m.height); }   /* aparelho sem desfoque na tela: reduzir e ampliar */
    if (sm.inv) { mx.globalCompositeOperation = "xor"; mx.fillStyle = "#fff"; mx.fillRect(0, 0, m.width, m.height); mx.globalCompositeOperation = "source-over"; }
    SMC.chave = chave; return {c: m, pad: pad, w: mw, h: mh};
  }
  function compSel(fonte, fw, fh, sm, modo) { var k = Math.min(1, 1280 / Math.max(fw, fh)), w = Math.max(2, Math.round(fw * k)), h = Math.max(2, Math.round(fh * k)), M = selMascara(sm, w, h);
    var oc = smTela("o" + modo, w, h), ox = oc.getContext("2d"); ox.globalCompositeOperation = "source-over"; ox.clearRect(0, 0, w, h); ox.imageSmoothingEnabled = true;
    if (modo === "desfocar") {   /* DESFOCAR A ÁREA (rosto, placa, tela): o take inteiro + uma cópia borrada só dentro da máscara */
      var bw = Math.max(2, Math.round(w / 4)), bh = Math.max(2, Math.round(h / 4)), bc = smTela("b", bw, bh), bx2 = bc.getContext("2d"); bx2.clearRect(0, 0, bw, bh);
      if (smFiltro()) { bx2.filter = "blur(" + (Math.max(bw, bh) / 38).toFixed(1) + "px)"; bx2.drawImage(fonte, 0, 0, bw, bh); bx2.filter = "none"; }
      else { var tc = smTela("b2", Math.max(2, Math.round(bw / 8)), Math.max(2, Math.round(bh / 8))), tx2 = tc.getContext("2d"); tx2.imageSmoothingEnabled = true; tx2.drawImage(fonte, 0, 0, tc.width, tc.height); bx2.imageSmoothingEnabled = true; bx2.drawImage(tc, 0, 0, bw, bh); }
      var dc = smTela("d", w, h), dx = dc.getContext("2d"); dx.globalCompositeOperation = "source-over"; dx.clearRect(0, 0, w, h); dx.imageSmoothingEnabled = true; dx.drawImage(bc, 0, 0, w, h);
      dx.globalCompositeOperation = "destination-in"; dx.drawImage(M.c, M.pad, M.pad, M.w, M.h, 0, 0, w, h); dx.globalCompositeOperation = "source-over";
      ox.drawImage(fonte, 0, 0, w, h); ox.drawImage(dc, 0, 0); return oc; }
    ox.drawImage(fonte, 0, 0, w, h);
    ox.globalCompositeOperation = modo === "esconder" ? "destination-out" : "destination-in"; ox.drawImage(M.c, M.pad, M.pad, M.w, M.h, 0, 0, w, h); ox.globalCompositeOperation = "source-over"; return oc; }
  /* a máscara na tela da prévia: matriz do take (posição, giro, espelho) e da própria máscara, para desenhar as alças e ler o dedo */
  function selGeo(c0) { var c = comSelRastro(comRastro(comKf(comCtl(c0), T), T), T), bx = caixaTake(c); if (!bx || !c.selm) return null; var s = c.selm;
    var Mt = new DOMMatrix().translate(bx.x + bx.w / 2, bx.y + bx.h / 2).rotate(c.giro || 0).scale(c.fh ? -1 : 1, c.fv ? -1 : 1).translate(-bx.w / 2, -bx.h / 2);
    var Mm = Mt.translate((s.cx == null ? 50 : s.cx) / 100 * bx.w, (s.cy == null ? 50 : s.cy) / 100 * bx.h).rotate(s.rot || 0);
    var u = cv.width / Math.max(1, cv.getBoundingClientRect().width), a = Math.max(1, (s.w || 0) / 200 * bx.w), b = Math.max(1, (s.h || 0) / 200 * bx.h), f = s.forma || "ret";
    var als = f === "linha" ? [] : f === "espelho" ? [["n", 0, -b], ["s", 0, b]] : [["nw", -a, -b], ["n", 0, -b], ["ne", a, -b], ["e", a, 0], ["se", a, b], ["s", 0, b], ["sw", -a, b], ["w", -a, 0]];
    /* alça de giro em cima; se ela cair fora da prévia (ou debaixo do botão ✓), vai para baixo */
    var topo = f === "linha" ? 0 : b, lado = -1, pg = Mm.transformPoint({x: 0, y: -topo - 34 * u}); if (pg.y < 52 * u || pg.x < 0 || pg.x > cv.width || pg.y > cv.height) { var pb = Mm.transformPoint({x: 0, y: topo + 34 * u}); if (pb.y > 0 && pb.y < cv.height && pb.x > 0 && pb.x < cv.width) lado = 1; }
    als.push(["giro", 0, lado * (topo + 34 * u)]);
    return {c: c, base: comKf(c0, T), s: s, bx: bx, Mt: Mt, Mm: Mm, u: u, a: a, b: b, topo: topo * -lado, lado: lado, als: als.map(function (q) { var p = Mm.transformPoint({x: q[1], y: q[2]}); return {h: q[0], x: p.x, y: p.y}; })}; }
  function selDesenharAlcas(cs) { var g = selGeo(cs); if (!g) return; var u = g.u, s = g.s;
    cx.save(); cx.setTransform(g.Mt); cx.lineWidth = 2 * u; cx.setLineDash([7 * u, 5 * u]);
    if (selTem(g.c)) { caminhoSel(cx, s, g.bx.w, g.bx.h); cx.strokeStyle = "rgba(0,0,0,.55)"; cx.lineWidth = 4 * u; cx.stroke(); cx.strokeStyle = "#fff"; cx.lineWidth = 2 * u; cx.stroke(); }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.setLineDash([]);
    if (selTem(g.c)) { var gi = g.als[g.als.length - 1], tp = g.Mm.transformPoint({x: 0, y: -g.topo});   /* g.topo já vem com o lado da alça */ cx.beginPath(); cx.moveTo(tp.x, tp.y); cx.lineTo(gi.x, gi.y); cx.strokeStyle = "#fff"; cx.lineWidth = 1.5 * u; cx.stroke();
      g.als.forEach(function (q) { cx.beginPath(); cx.arc(q.x, q.y, (q.h === "giro" ? 9 : 7) * u, 0, Math.PI * 2); cx.fillStyle = q.h === "giro" ? "#111" : "#fff"; cx.fill(); cx.lineWidth = 2 * u; cx.strokeStyle = q.h === "giro" ? "#fff" : "#111"; cx.stroke();
        if (q.h === "giro") { cx.beginPath(); cx.arc(q.x, q.y, 4 * u, -2.2, 1.4); cx.strokeStyle = "#fff"; cx.lineWidth = 1.5 * u; cx.stroke(); } }); }
    cx.restore(); }

  /* onde o take está na tela (para desenhar a seleção na prévia) */
  /* 28/11 (dono: "mexer nas imagens e eixos de forma livre em todas as ferramentas"): ALÇAS nas pontas do take escolhido na prévia —
     sem tecla estica LIVRE (largura X e altura Y soltas: c.ex / c.ey), Shift mantém a proporção, Alt estica do centro (BWLivre). */
  var ALCV = null;
  function alcasVideo() {
    if (!window.BWLivre || window.__veAlcas) return;
    window.__veAlcas = BWLivre.alcas({
      caixa: function () {
        if (TOCANDO || GRAV || !SEL || SELDES || !cv || !cv.getClientRects().length) return null; var c = P.clips.filter(function (x) { return x.id === SEL; })[0];
        if (!c || c.trava || fam(c.trilha) !== "v" || !(c.tipo === "video" || c.tipo === "imagem") || !(T >= c.ini && T < c.ini + c.dur)) return null;
        var b = caixaTake(c); if (!b) return null; var r = cv.getBoundingClientRect(), sx = r.width / cv.width, sy = r.height / cv.height;
        return { x: r.left + b.x * sx, y: r.top + b.y * sy, w: b.w * sx, h: b.h * sy };
      },
      giro: function () { var c = P.clips.filter(function (x) { return x.id === SEL; })[0]; return c ? c.giro || 0 : 0; },
      comecar: function () { var c = P.clips.filter(function (x) { return x.id === SEL; })[0], b = c && caixaTake(c); ALCV = c && b ? { c: c, b: b, ex: c.ex || 100, ey: c.ey || 100 } : null; },
      mudar: function (n, i) {
        if (!ALCV) return; var r = cv.getBoundingClientRect(), sx = r.width / cv.width, sy = r.height / cv.height, W = cv.width, H = cv.height, c = ALCV.c;
        var ccx = i && i.ini && i.dcx != null ? i.ini.x + i.ini.w / 2 + i.dcx : n.x + n.w / 2, ccy = i && i.ini && i.dcy != null ? i.ini.y + i.ini.h / 2 + i.dcy : n.y + n.h / 2;
        var nw = n.w / sx, nh = n.h / sy, nx = (ccx - r.left) / sx - nw / 2, ny = (ccy - r.top) / sy - nh / 2;
        c.ex = Math.round(Math.max(5, Math.min(800, ALCV.ex * nw / ALCV.b.w)) * 10) / 10; c.ey = Math.round(Math.max(5, Math.min(800, ALCV.ey * nh / ALCV.b.h)) * 10) / 10;
        c.x = Math.round((nx - (W - nw) / 2) / W * 1000) / 10; c.y = Math.round((ny - (H - nh) / 2) / H * 1000) / 10; desenhar();
      },
      fim: function () { ALCV = null; tudo(); }
    });
  }
  function caixaTake(c) { var f = fonteDe(c, T, true); if (!f || !f.w) return null; var W = cv.width, H = cv.height, s = (c.encaixe === "caber" ? Math.min : Math.max)(W / f.w, H / f.h) * (c.esc || 100) / 100, w = f.w * s * (c.ex || 100) / 100, h = f.h * s * (c.ey || 100) / 100;
    return {x: (W - w) / 2 + (c.x || 0) / 100 * W, y: (H - h) / 2 + (c.y || 0) / 100 * H, w: w, h: h}; }
  /* 28/11 (dono: girar, virar como espelho, 90/180 e livre com os dedos): giro do take em volta do próprio centro (c.giro em graus, c.fh/c.fv espelhos) */
  var MESCLAS = {"": "Normal", screen: "Clarear (tela)", lighten: "Só o mais claro", multiply: "Multiplicar (escurece)", darken: "Só o mais escuro", overlay: "Sobrepor (contraste)", "soft-light": "Luz suave", difference: "Diferença"};
  function girarTake(c, x, y, w, h) { if (!c.giro && !c.fh && !c.fv) return; cx.translate(x + w / 2, y + h / 2); if (c.giro) cx.rotate(c.giro * Math.PI / 180); if (c.fh || c.fv) cx.scale(c.fh ? -1 : 1, c.fv ? -1 : 1); cx.translate(-(x + w / 2), -(y + h / 2)); }
  function rrPath(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function desenharMidia(fonte, fw, fh, c, t, mod) {
    c = comSelRastro(comRastro(comKf(comCtl(c), t), t), t);
    if (!fw || !fh) return; mod = mod || {}; if (c.ck && !SEM_CK && window.BWChroma) { var semFundo = BWChroma.aplicar(fonte, fw, fh, c); if (semFundo) fonte = semFundo; }   /* chroma key: o fundo some antes de tudo */
    if (c.nos && !SEM_CK && window.BWCorNos && BWCorNos.ativo(c.nos)) { var comNos = BWCorNos.aplicar(fonte, fw, fh, c.nos, {max: Math.max(1280, cv.width, cv.height), chave: c.tipo === "video" ? c.id : null, tempo: c.tipo === "video" ? (c.corte || 0) + (t - c.ini) * vel(c) : null}); if (comNos) fonte = comNos; }   /* COR AVANÇADA (nós): antes da cor simples */
    if (c.grade && !SEM_CK && window.BWCor && BWCor.ativo(c.grade)) { var comCor = BWCor.aplicar(fonte, fw, fh, c.grade); if (comCor) fonte = comCor; }   /* cor do take (BWCor), depois do recorte */
    if (c.ia && window.BWMascara && BWMascara.tem(c.mid) && (mod.soPessoa || (c.ia.fundo || ""))) { var mk = BWMascara.mascara(c.mid, c.tipo === "video" ? (c.corte || 0) + (t - c.ini) * vel(c) : 0);
      if (mk) fonte = BWMascara.compor(fonte, fw, fh, mk, c.ia, !!mod.soPessoa, Math.max(cv.width, cv.height)); }   /* pessoa e fundo (IA, no aparelho) */
    if (selTem(c) && (mod.soSel || (c.selm.modo && c.selm.modo !== "frente"))) fonte = compSel(fonte, fw, fh, c.selm, mod.soSel ? "so" : c.selm.modo);
    var W = cv.width, H = cv.height, s = (c.encaixe === "caber" ? Math.min : Math.max)(W / fw, H / fh) * (c.esc || 100) / 100, w = fw * s * (c.ex || 100) / 100, h = fh * s * (c.ey || 100) / 100;
    var a = (c.op == null ? 100 : c.op) / 100 * fade(c, t) * (mod.a == null ? 1 : mod.a); if (a <= 0.001) return;
    var x = (W - w) / 2 + (c.x || 0) / 100 * W, y = (H - h) / 2 + (c.y || 0) / 100 * H;
    cx.save(); if (mod.recorte) { cx.beginPath(); mod.recorte(cx, W, H); cx.clip(); } if (c.mescla && MESCLAS[c.mescla]) cx.globalCompositeOperation = c.mescla;
    if (mod.dx || mod.dy || (mod.k && mod.k !== 1) || mod.r) { cx.translate(W / 2 + (mod.dx || 0) * W, H / 2 + (mod.dy || 0) * H); if (mod.r) cx.rotate(mod.r); if (mod.k) cx.scale(mod.k, mod.k); cx.translate(-W / 2, -H / 2); }
    girarTake(c, x, y, w, h);
    /* 17/12 RECORTAR (auditoria: todos os concorrentes têm): tira uma faixa de cada lado do take (crE/crD/crC/crB em % do take); o que sai mostra a camada de baixo */
    if (c.crE || c.crD || c.crC || c.crB) { var qe = lim(+c.crE || 0, 0, 45) / 100, qd = lim(+c.crD || 0, 0, 45) / 100, qc = lim(+c.crC || 0, 0, 45) / 100, qb = lim(+c.crB || 0, 0, 45) / 100;
      cx.beginPath(); cx.rect(x + w * qe, y + h * qc, w * (1 - qe - qd), h * (1 - qc - qb)); cx.clip(); }
    var fonteFinal = fonte;
    if (mod.borrar) { var pq = tela2(null, Math.max(8, Math.round(W / (2 + mod.borrar))), Math.max(8, Math.round(H / (2 + mod.borrar)))), q = pq.getContext("2d"); q.drawImage(fonte, x * pq.width / W, y * pq.height / H, w * pq.width / W, h * pq.height / H); cx.globalAlpha = a; cx.drawImage(pq, 0, 0, W, H); cx.restore(); return; }
    if (c.canto > 0) { var rc = Math.min(w, h) * Math.min(50, c.canto) / 100;   /* cartão: cantos arredondados + sombra (modelos de anúncio, 14/12) */
      cx.save(); cx.globalAlpha = a * 0.55; cx.shadowColor = "rgba(0,0,0,.55)"; cx.shadowBlur = Math.min(W, H) * 0.05; cx.shadowOffsetY = Math.min(W, H) * 0.015; cx.fillStyle = "#000"; rrPath(cx, x, y, w, h, rc); cx.fill(); cx.restore();
      rrPath(cx, x, y, w, h, rc); cx.clip(); }
    cx.globalAlpha = a; cx.drawImage(fonteFinal, x, y, w, h);
    camadasFx(c).forEach(function (L) { var k = lim(intFx(L, t - c.ini, c.dur) / 100, 0, 1); if (k > 0.004) { var cc = Object.create(c); cc.efeito = L.k; var e = comEfeito(fonte, x, y, w, h, cc, t); cx.setTransform(1, 0, 0, 1, 0, 0); if (mod.recorte) { cx.restore(); cx.save(); cx.beginPath(); mod.recorte(cx, W, H); cx.clip(); } if (mod.dx || mod.dy || (mod.k && mod.k !== 1) || mod.r) { cx.translate(W / 2 + (mod.dx || 0) * W, H / 2 + (mod.dy || 0) * H); if (mod.r) cx.rotate(mod.r); if (mod.k) cx.scale(mod.k, mod.k); cx.translate(-W / 2, -H / 2); } girarTake(c, x, y, w, h); cx.globalAlpha = a * k; cx.drawImage(e, 0, 0); cx.setTransform(1, 0, 0, 1, 0, 0); } });
    cx.restore(); cx.globalAlpha = 1;
  }
  // como cada transição mexe no clipe que SAI (A) e no que ENTRA (B), p de 0 a 1
  var suave = function (p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  function modsTrans(tipo, p) {
    var e = suave(p), W2 = 0;
    switch (tipo) {
      case "preto": case "branco": return {A: {a: p < 0.5 ? 1 : 0}, B: {a: p < 0.5 ? 0 : 1}, cor: tipo === "preto" ? "#000" : "#fff", corA: 1 - Math.abs(p - 0.5) * 2};
      case "empurrar": return {A: {dx: -e}, B: {dx: 1 - e}};
      case "empurrar-d": return {A: {dx: e}, B: {dx: e - 1}};
      case "descer": return {A: {}, B: {dy: e - 1}};
      case "zoom-giro": return {A: {k: 1 + 0.5 * e, r: e * 0.35, a: 1 - e}, B: {k: 1.5 - 0.5 * e, r: -(1 - e) * 0.35, a: e}};
      case "cortina-v": return {A: {}, B: {recorte: function (x, W, H) { x.rect(0, 0, W, H * e + 1); }}};
      case "losango": return {A: {}, B: {recorte: function (x, W, H) { var d = (W + H) * 0.5 * e + 1; x.moveTo(W / 2, H / 2 - d); x.lineTo(W / 2 + d, H / 2); x.lineTo(W / 2, H / 2 + d); x.lineTo(W / 2 - d, H / 2); x.closePath(); }}};
      case "barras": return {A: {}, B: {recorte: function (x, W, H) { var n = 8, h = H / n; for (var i = 0; i < n; i++) x.rect(0, i * h, W, h * e + 1); }}};
      case "relogio": return {A: {}, B: {recorte: function (x, W, H) { x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, Math.hypot(W, H), -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * e + 0.001); x.closePath(); }}};
      case "deslizar": return {A: {}, B: {dy: 1 - e}};
      case "zoom": return {A: {k: 1 + 0.35 * e, a: 1 - e}, B: {k: 1.35 - 0.35 * e, a: e}};
      case "zoom-saida": return {A: {k: 1 - 0.3 * e, a: 1 - e}, B: {k: 1.25 - 0.25 * e, a: e}};
      case "girar": return {A: {r: e * 0.5, k: 1 - 0.3 * e, a: 1 - e}, B: {r: -(1 - e) * 0.6, k: 0.6 + 0.4 * e, a: e}};
      case "cortina": return {A: {}, B: {recorte: function (x, W, H) { x.rect(W * (1 - e), 0, W * e + 1, H); }}};
      case "circulo": return {A: {}, B: {recorte: function (x, W, H) { x.arc(W / 2, H / 2, Math.hypot(W, H) / 2 * e + 1, 0, Math.PI * 2); }}};
      case "desfoque": return {A: {borrar: Math.round(e * 10), a: 1}, B: {borrar: Math.round((1 - e) * 10), a: e}};
      default: return {A: {}, B: {a: e}};   /* dissolver */
    }
  }
  function anteriorDe(c) { return P.clips.filter(function (x) { return x !== c && x.trilha === c.trilha && x.tipo !== "texto" && x.tipo !== "audio" && Math.abs(x.ini + x.dur - c.ini) < 0.08; })[0] || null; }
  function transDe(c) { return c.trans && TRANS[c.trans.tipo] ? Math.min(+c.trans.dur || 0.6, c.dur * 0.9) : 0; }
  var ease = function (p) { p = lim(p, 0, 1); return 1 - Math.pow(1 - p, 3); };
  /* ANEL: o texto dá a volta na pessoa; a metade de trás (parte "tras") sai antes dela, a da frente depois */
  function textoAnel(c, t, parte) {
    var W = cv.width, H = cv.height, px = Math.max(10, H * (c.tam || 6) / 100), rx = W * (c.raio || 38) / 100, ry = rx * 0.26, cxm = W / 2 + (c.x || 0) / 100 * W, cym = H / 2 + (c.y || 0) / 100 * H;
    cx.save(); cx.font = fonteCss(c.fonte, px); cx.textAlign = "center"; cx.textBaseline = "middle";
    var base = String(c.txt || "TEXTO").replace(/\n/g, " ").trim() + "  •  ", wb = cx.measureText(base).width, circ = Math.PI * (rx + ry) * 1.1, rep = Math.max(1, Math.round(circ / Math.max(1, wb))), txt = new Array(rep + 1).join(base), n = txt.length;
    var giro = (t - c.ini) * (c.velAnel == null ? 0.7 : c.velAnel), a0 = (c.op == null ? 100 : c.op) / 100 * fade(c, t);
    cx.fillStyle = c.cor || "#fff";
    for (var i = 0; i < n; i++) { var th = Math.PI / 2 + giro - i * (Math.PI * 2 / n), sn = Math.sin(th); if (parte === "tras" ? sn > 0 : sn <= 0) continue;
      var x = cxm + rx * Math.cos(th), y = cym + ry * sn, k = 0.82 + 0.28 * (sn + 1) / 2, sx = Math.max(0.18, Math.abs(sn)) * (sn < 0 ? -1 : 1);
      cx.save(); cx.globalAlpha = a0 * (sn < 0 ? 0.7 : 1); cx.translate(x, y); cx.scale(sx * k, k); cx.fillText(txt[i], 0, 0); cx.restore(); }
    cx.restore();
  }
  /* LEGENDA (05/12/2026): um clipe de texto com c.leg = {pal:[{w,i,f}] (tempo em s desde o começo do clipe), est, modo, cor2…}. Desenha em qualquer
     canvas (prévia, render, miniaturas da galeria de estilos) — g/W/H vêm de quem chama. Só canvas 2D: vale igual no PC, Android e iPhone. */
  function legPal(c) { var L = (c.leg && c.leg.pal) || []; return L.filter(function (w) { return w.f > -0.01 && w.i < c.dur + 0.01; }); }
  function desenharLegenda(c, t, g, W, H) {
    var L = c.leg, pal = legPal(c); if (!pal.length) return; var rel = t - c.ini, modo = L.modo || "frase", maius = !!L.maius, f = c.fonte || "Montserrat";
    garantirFonte(f, L.ital);
    var at = -1; for (var i = 0; i < pal.length; i++) if (pal[i].i <= rel + 0.02) at = i; if (at < 0 && modo !== "pop") at = modo === "palavra" ? 0 : -1;
    var vis = modo === "palavra" ? (at >= 0 ? [at] : []) : modo === "pop" ? pal.map(function (w, k) { return k; }).filter(function (k) { return k <= at; }) : pal.map(function (w, k) { return k; });
    if (!vis.length) return;
    var px = Math.max(8, H * (c.tam || 5) / 100), maxW = W * 0.86; g.font = fonteCss(f, px, L.ital); g.textAlign = "left"; g.textBaseline = "middle";
    var txt = function (k) { var w = pal[k].w; return maius ? w.toLocaleUpperCase("pt-BR") : w; }, esp = g.measureText(" ").width;
    var med = vis.map(function (k) { return g.measureText(txt(k)).width; }), tot = med.reduce(function (s, x) { return s + x; }, 0) + esp * (vis.length - 1);
    if (modo === "palavra" && tot > maxW) { px = px * maxW / tot; g.font = fonteCss(f, px, L.ital); esp = g.measureText(" ").width; med = vis.map(function (k) { return g.measureText(txt(k)).width; }); }
    var linhas = [], cur = null; vis.forEach(function (k, n) { if (!cur || (cur.w + esp + med[n] > maxW && cur.it.length)) { cur = {it: [], w: 0}; linhas.push(cur); } cur.w += (cur.it.length ? esp : 0) + med[n]; cur.it.push({k: k, w: med[n]}); });
    var lh = px * 1.22, cxm = W / 2 + (c.x || 0) / 100 * W, cym = H / 2 + (c.y || 0) / 100 * H, y0 = cym - (linhas.length - 1) * lh / 2;
    var ent = Math.min(1, Math.max(0, rel / 0.12)), escE = modo === "palavra" ? 1 : 0.9 + 0.1 * ease(ent);
    g.save(); g.translate(cxm, cym); g.scale(escE, escE); g.translate(-cxm, -cym); g.lineJoin = "round";
    linhas.forEach(function (ln, li) { var y = y0 + li * lh, x = cxm - ln.w / 2;
      if (L.linha) { var pd = px * 0.32; g.fillStyle = L.linha; g.beginPath(); if (g.roundRect) g.roundRect(x - pd, y - lh / 2 + px * 0.06, ln.w + pd * 2, lh - px * 0.04, px * 0.2); else g.rect(x - pd, y - lh / 2, ln.w + pd * 2, lh); g.fill(); }
      ln.it.forEach(function (it) { var k = it.k, w = pal[k], vez = k === at, dito = k <= at, cor = c.cor || "#fff", s1 = 1;
        if (modo === "karaoke" && dito) cor = L.cor2; else if ((modo === "atual" || modo === "sublinha") && vez) cor = L.cor2;
        if (vez && (modo === "pop" || modo === "palavra" || L.cresce)) { var q = Math.min(1, Math.max(0, (rel - w.i) / 0.14)); s1 = (modo === "palavra" ? 1.18 : 1.12) - (modo === "palavra" ? 0.18 : 0.12) * ease(q); if (L.cresce && modo === "atual") s1 = Math.max(s1, 1.08); }
        var mx = x + it.w / 2;
        g.save(); if (s1 !== 1) { g.translate(mx, y); g.scale(s1, s1); g.translate(-mx, -y); }
        if (modo === "caixa" && vez) { var pd2 = px * 0.16; g.fillStyle = L.cor2; g.beginPath(); if (g.roundRect) g.roundRect(x - pd2, y - px * 0.58, it.w + pd2 * 2, px * 1.12, px * 0.18); else g.rect(x - pd2, y - px * 0.58, it.w + pd2 * 2, px * 1.12); g.fill(); if (L.corCx) cor = L.corCx; }
        if (modo === "sublinha" && vez) { g.fillStyle = L.cor2; g.fillRect(x, y + px * 0.46, it.w, Math.max(2, px * 0.1)); }
        if (L.brilho) { g.shadowColor = vez ? L.cor2 : cor; g.shadowBlur = px * (vez ? 0.7 : 0.35); }
        else if (!L.contorno && !L.linha) { g.shadowColor = "rgba(0,0,0,.65)"; g.shadowBlur = px * 0.2; g.shadowOffsetY = px * 0.05; }
        if (L.contorno && !(modo === "caixa" && vez && L.corCx)) { g.strokeStyle = L.contorno; g.lineWidth = Math.max(2, px * 0.17); g.strokeText(txt(k), x, y); }
        g.fillStyle = cor; g.fillText(txt(k), x, y); g.restore();
        x += it.w + esp; }); });
    g.restore();
  }
  /* 14/12: MOVIMENTO no texto — posição e opacidade pelos pontos; tamanho (c.esc) e giro em volta do centro do texto */
  function desenharTexto(c, t, parte) { var k = comKf(c, t), e = (k.esc || 100) / 100, g = k.giro || 0; if (e === 1 && !g) return desenharTexto0(k, t, parte);
    var q = comRastro(k, t, "tam"), X = cv.width / 2 + (q.x || 0) / 100 * cv.width, Y = cv.height / 2 + (q.y || 0) / 100 * cv.height; cx.save(); cx.translate(X, Y); if (g) cx.rotate(g * Math.PI / 180); cx.scale(e, e); cx.translate(-X, -Y); try { desenharTexto0(k, t, parte); } finally { cx.restore(); } }
  function desenharTexto0(c, t, parte) {
    c = comRastro(c, t, "tam");
    if (c.leg) { cx.save(); cx.globalAlpha = (c.op == null ? 100 : c.op) / 100 * fade(c, t); desenharLegenda(c, t, cx, cv.width, cv.height); cx.restore(); return; }
    if (c.anima === "anel") { textoAnel(c, t, parte || "tudo"); return; }
    garantirFonte(c.fonte);
    var W = cv.width, H = cv.height, px = Math.max(10, H * (c.tam || 6) / 100), linhas = String(c.txt || "").split("\n"), lh = px * 1.18, rel = t - c.ini, dy = 0, dx = 0, esc2 = 1;
    if (c.anima === "maquina") { var nch = Math.floor(rel * 22), conta = 0; linhas = linhas.map(function (l) { var r = l.slice(0, Math.max(0, nch - conta)); conta += l.length; return r; }); }
    cx.save(); cx.globalAlpha = (c.op == null ? 100 : c.op) / 100 * fade(c, t); cx.font = fonteCss(c.fonte, px); cx.textAlign = "center"; cx.textBaseline = "middle";
    var cxm = W / 2 + (c.x || 0) / 100 * W, cym = H / 2 + (c.y || 0) / 100 * H, larg = Math.max.apply(0, linhas.map(function (l) { return cx.measureText(l).width; }).concat([0]));
    if (c.anima === "subir") dy = (1 - ease(rel / 0.9)) * H * 0.32; else if (c.anima === "descer") dy = -(1 - ease(rel / 0.9)) * H * 0.32;
    else if (c.anima === "zoom") esc2 = 0.55 + 0.45 * ease(rel / 0.7) + 0.02 * rel; else if (c.anima === "pulsar") esc2 = 1 + 0.06 * Math.sin(rel * 6.5);
    else if (c.anima === "letreiro") { var lx = Math.max(larg, W * 0.5); dx = (W / 2 + lx / 2) - (W + lx) * lim(rel / Math.max(0.5, c.dur), 0, 1); dx = dx - (cxm - W / 2); }
    if (dx || dy || esc2 !== 1) { cx.translate(cxm + dx, cym + dy); cx.scale(esc2, esc2); cx.translate(-cxm, -cym); }
    if (larg > W * 0.92 && c.anima !== "letreiro") { px = px * W * 0.92 / larg; lh = px * 1.18; cx.font = fonteCss(c.fonte, px); larg = W * 0.92; }   /* texto longo encolhe para caber na tela */
    if (c.fundo) { cx.fillStyle = c.fundo; var pd = px * 0.35; cx.beginPath(); if (cx.roundRect) cx.roundRect(cxm - larg / 2 - pd, cym - lh * linhas.length / 2 - pd * 0.6, larg + pd * 2, lh * linhas.length + pd * 1.2, px * 0.25); else cx.rect(cxm - larg / 2 - pd, cym - lh * linhas.length / 2 - pd * 0.6, larg + pd * 2, lh * linhas.length + pd * 1.2); cx.fill(); }
    else { cx.shadowColor = "rgba(0,0,0,.6)"; cx.shadowBlur = px * 0.18; cx.shadowOffsetY = px * 0.05; }
    cx.fillStyle = c.cor || "#fff"; linhas.forEach(function (l, i) { cx.fillText(l, cxm, cym + (i - (linhas.length - 1) / 2) * lh); }); cx.restore();
  }
  /* 01/12 (dono: "aprenda com o Filmora como ele faz para não travar"): MOTOR FORA DA TELA (assets/ve-motor.js). O arquivo é lido e decodificado pela placa
     num Worker; a página só desenha quadros prontos. Usado: parado e arrastando (quadro exato sem esperar o <video> procurar), na emenda (o 1º quadro do
     próximo take já está pronto) e no RENDER (quadro exato de cada instante, sem depender de play). Onde o motor não abre o arquivo, vale o caminho de antes. */
  var MOTLENTO = false, MOTVEZ = {}, motVisto = 0, RFPS = 30, MOT = {}, MOTUSO = 0, MOTSEG = 0, MOTFALTA = [], MOTFORA = {}, MOTOFF = /[?&]motor=0/.test(location.search) || (function () { try { return localStorage.getItem("ui_ve_motor") === "0"; } catch (e) { return false; } })();
  function motorDe(c, soPronto) { if (MOTOFF || !window.VEMotor || !VEMotor.suporta()) return null; var m = MID[c.mid]; if (!m || m.tipo !== "video" || m.ruim || m.ph || m.avchd || m.alfa) return null;
    var x = PX[m.id], usaPx = !!(x && x.blob && (PXCFG.usar || (RENDER && window.__veRenderCopia)) && !ORIGINAL), bl = usaPx ? x.blob : m.blob; if (!bl) return null; var k = m.id + (RENDER ? "#r" : usaPx ? "#p" : "#o");
    if (CEL && !RENDER) {   /* 02/12 (relatórios do Android e do iPhone: motor levando 7–11 s por quadro no 4K HEVC, erros de decodificação): no celular o motor só trabalha PARADO/arrastando, com no máximo 2 mídias abertas, e sai de cena se o original for pesado demais para o aparelho */
      if (TOCANDO || (MOTLENTO && !usaPx)) return null; var agm = performance.now(); if (!usaPx && agm - motVisto > 1000) { motVisto = agm; var es = VEMotor.estat(); if ((es.quadros >= 3 && es.msMed > 1500) || es.erros >= 3) { MOTLENTO = true; motorFechar(null, "#o"); return null; } }
      MOTVEZ[k] = agm; var abertos = Object.keys(MOT).filter(function (x) { return x !== k && x.slice(-2) !== "#r"; }); if (abertos.length > 1) { abertos.sort(function (a, b) { return (MOTVEZ[b] || 0) - (MOTVEZ[a] || 0); }).slice(1).forEach(function (x) { try { VEMotor.fechar(x); } catch (e) {} delete MOT[x]; }); } }
    if (!MOT[k]) { MOT[k] = 1; VEMotor.abrir(k, bl, RENDER ? {max: Math.max(cv.width, cv.height), lote: 1} : null).then(function (i) { if (!i) { MOT[k] = 3; return; }
      /* 13/12 (feedback de usuário: vídeo salvo de CABEÇA PARA BAIXO, prévia certa): antes de valer, o quadro do motor é conferido com o ORIGINAL como o
         navegador mostra (o mesmo que a pessoa viu na prévia); se só bate girado, o motor passa a girar aquele take (cópia nativa / leitura do giro do aparelho). */
      conferirGiro(k, m, bl).then(function () { if (MOT[k] === 1) MOT[k] = 2; if (!TOCANDO && !GRAV) desenhar(); }); }); }
    return MOT[k] === 2 ? k : (soPronto ? null : MOT[k] === 1 ? "?" + k : null); }
  /* 02/12 (dono: "o principal é deixar ele rodando bem com o motor funcionando do jeito certo"): PLAY PELO MOTOR. Tocando, a IMAGEM do take vem do motor
     (decodificada fora da página, já no tamanho da prévia) e o SOM vem de um player só de som do mesmo arquivo, que é o relógio. O <video> não decodifica
     a imagem junto (era trabalho dobrado e o engasgo do 4K). Fora: iPhone (só depois de relatório real), gravação em tempo real e mídia que o motor não abre. */
  var MPOFF = /[?&]mplay=0/.test(location.search) || (function () { try { return localStorage.getItem("ui_ve_mplay") === "0"; } catch (e) { return false; } })(), MPST = {q: 0, falta: 0, takes: 0, ids: {}};
  function playMotor(c) { if (MPOFF || CEL || GRAV || RENDER || c.tipo !== "video") return false; var m = MID[c.mid]; if (!m || MOTFORA["mp:" + m.id]) return false; return !!motorDe(c, true); }
  /* CapCut (ve_enable_find_clip_preload_opt / concurrent_preload): os takes que vêm logo à frente já ficam abertos no motor antes de precisar deles */
  var aqEm = 0; function motorAquecer(forcar) { var ag = performance.now(); if (!forcar && ag - aqEm < 700) return; aqEm = ag; if (MOTOFF || CEL || GRAV || RENDER) return;
    P.clips.forEach(function (c) { if (c.tipo === "video" && !fora(c) && c.ini < T + 12 && c.ini + c.dur > T - 0.5) motorDe(c, true); }); }
  if (window.VEMotor) VEMotor.aoFechar = function (k) { delete MOT[k]; };   /* 08/12: o motor fechou uma mídia parada (teto de decodificadores) — abre de novo quando precisar */
  function motorFechar(mid, suf) { Object.keys(MOT).forEach(function (k) { if ((!mid || k.indexOf(mid + "#") === 0) && (!suf || k.slice(-2) === suf)) { try { VEMotor.fechar(k); } catch (e) {} delete MOT[k]; } }); }
  if (window.VEMotor) { var motRaf = 0; VEMotor.aoQuadro(function () { if (TOCANDO || GRAV || motRaf) return; motRaf = requestAnimationFrame(function () { motRaf = 0; if (!TOCANDO && !GRAV) desenhar(); }); }); }
  window.addEventListener("bw-conv-img", function () { if (!TOCANDO && !GRAV && !RENDER) desenhar(); });   /* 13/12: foto de objeto realista chegou — a prévia mostra na hora */
  /* ---- conferência de ORIENTAÇÃO do motor (13/12) ---- */
  var GIRO = {}, GIROBL = {}, GIROCV = {};
  function dormir(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function quadroVideo(blob, t) { return new Promise(function (ok) { var v = document.createElement("video"), url = URL.createObjectURL(blob), fim = false;
    function sair(r) { if (fim) return; fim = true; try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} try { URL.revokeObjectURL(url); } catch (e) {} try { v.remove(); } catch (e) {} ok(r); }
    v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.style.cssText = "position:fixed;left:-9px;top:0;width:2px;height:2px;opacity:0;pointer-events:none";
    document.body.appendChild(v); setTimeout(function () { sair(null); }, 6000);
    v.onerror = function () { sair(null); };
    v.onloadedmetadata = function () { var ir = function () { v.onseeked = function () { setTimeout(function () { var w = v.videoWidth, h = v.videoHeight; if (!w || !h) return sair(null);
          var L = 32, cw = w >= h ? L : Math.max(4, Math.round(L * w / h)), ch = w >= h ? Math.max(4, Math.round(L * h / w)) : L, c2 = document.createElement("canvas"); c2.width = cw; c2.height = ch;
          try { c2.getContext("2d").drawImage(v, 0, 0, cw, ch); sair(c2); } catch (e) { sair(null); } }, IOS ? 120 : 30); }; try { v.currentTime = t; } catch (e) { sair(null); } };
      if (IOS) { var pp = v.play(); if (pp && pp.then) pp.then(function () { v.pause(); ir(); }, ir); else ir(); } else ir(); };
    v.src = url; }); }
  function cinzas(img, iw, ih, rot, w, h, fv) { var c2 = document.createElement("canvas"); c2.width = w; c2.height = h; var g = c2.getContext("2d"); g.save(); g.translate(w / 2, h / 2); g.rotate(rot * Math.PI / 180); if (fv) g.scale(1, -1);
    var dw = (rot === 90 || rot === 270) ? h : w, dh = (rot === 90 || rot === 270) ? w : h; g.drawImage(img, -dw / 2, -dh / 2, dw, dh); g.restore();
    var d = g.getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (var i = 0; i < o.length; i++) o[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; return o; }
  /* 22/12 (🩺 Android v138: IMG_3694.MOV do iPhone saiu de CABEÇA PARA BAIXO e espelhado só no arquivo, e NADA no registro): a conferência desistia calada.
     Agora (a) a comparação não depende do brilho (HDR × cópia SDR, cena escura) e diz "não sei" quando a referência vem preta/lisa ou não bate com nada;
     (b) o quadro é lido depois de passar por um canvas do tamanho real, como no render — o canvas pequeno de leitura não usa o mesmo caminho da placa. */
  function semBrilho(a) { var n = a.length, m = 0, d = 0, i; for (i = 0; i < n; i++) m += a[i]; m /= n; for (i = 0; i < n; i++) d += Math.abs(a[i] - m); d /= n; if (d < 1.5) return null; var o = new Float32Array(n); for (i = 0; i < n; i++) o[i] = (a[i] - m) / d; return o; }
  function comoNoRender(q) { var c2 = document.createElement("canvas"); c2.width = q.w; c2.height = q.h; c2.getContext("2d").drawImage(q.el, 0, 0, q.w, q.h); return c2; }
  /* em que posição o quadro bate com a referência: {giro, fv, res} ou null = não dá para saber. "v" = virado na vertical (17/12: não é giro de 180°) */
  function melhorGiro(img, iw, ih, ref) { var w = ref.width, h = ref.height, R = semBrilho(cinzas(ref, w, h, 0, w, h)), arRef = w / h, arM = iw / ih, res = {}; if (!R) return null;
    [0, 90, 180, 270].forEach(function (r) { var ar = (r === 90 || r === 270) ? 1 / arM : arM; if (Math.abs(ar - arRef) / arRef > 0.12) return; [0, 1].forEach(function (fv) { var M = semBrilho(cinzas(img, iw, ih, r, w, h, fv)), e = 0; if (!M) return; for (var i = 0; i < R.length; i++) e += Math.abs(M[i] - R[i]); res[r + (fv ? "v" : "")] = Math.round(e / R.length * 100) / 100; }); });
    var ks = Object.keys(res); if (!ks.length) return null; ks.sort(function (a, b) { return res[a] - res[b]; }); var b = ks[0], e0 = res["0"];
    if (res[b] > 0.75) return null;   /* nenhuma posição parece com a referência: é outra imagem (o quadro certo ainda não chegou) */
    if (b === "0" || (e0 != null && res[b] > e0 * 0.6)) return e0 < 0.5 ? {giro: 0, fv: 0, res: res} : null;   /* já bate como veio, ou a diferença é pequena: não mexe */
    return {giro: parseInt(b, 10) || 0, fv: /v$/.test(b) ? 1 : 0, res: res}; }
  function capaRef(m) { return new Promise(function (ok) { if (!m.capa) return ok(null); var im = new Image(); im.onerror = function () { ok(null); };
    im.onload = function () { var w = im.naturalWidth, h = im.naturalHeight, L = 32, c2 = document.createElement("canvas"); c2.width = w >= h ? L : Math.max(4, Math.round(L * w / h)); c2.height = w >= h ? Math.max(4, Math.round(L * h / w)) : L; try { c2.getContext("2d").drawImage(im, 0, 0, c2.width, c2.height); ok(c2); } catch (e) { ok(null); } }; im.src = m.capa; }); }
  /* referências, da mais forte para a mais fraca: o ORIGINAL como o navegador mostra (até 3 instantes) → a CAPA tirada na importação → a própria cópia tocada
     pelo navegador (.MOV HEVC que o aparelho não abre). O resultado, até o "não deu para conferir", vai para o 🩺. Vale por ARQUIVO: cópia nova confere de novo. */
  async function conferirGiro(k, m, bl) { if (GIRO[k] != null && GIROBL[k] === bl) return; GIRO[k] = 0; GIROBL[k] = bl; var t0 = performance.now(), r = null, por = "", viu = [];
    var nota = function (s, p) { try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("render", "motor: " + (m && m.nome || k) + " " + s, p); } catch (e) {} };
    try { if (!m || !m.blob || !m.blob.size) return; var d = m.dur || 1, no = function (f) { return Math.max(0, Math.min(Math.max(0.2, d * f), d - 0.2)); }, tC = Math.min(0.3, d / 2);
      var provas = [["original", m.blob, no(0.35)], ["original", m.blob, no(0.7)], ["original", m.blob, no(0.1)], ["capa", null, tC]], cop = bl && bl !== m.blob ? bl : (PX[m.id] && PX[m.id].blob && k.slice(-2) !== "#o" ? PX[m.id].blob : null); if (cop) provas.push(["cópia", cop, no(0.35)], ["cópia", cop, no(0.7)]);
      var morta = {}; for (var i = 0; i < provas.length && !r && performance.now() - t0 < 9000; i++) { var pv = provas[i]; if (morta[pv[0]]) continue;
        var q = await Promise.race([VEMotor.exato(k, pv[2], 4000), dormir(4500)]); if (!q || !q.el) { viu.push(pv[0] + ": sem quadro do motor"); continue; }
        var tela = comoNoRender(q), ref = pv[1] ? await quadroVideo(pv[1], (q.ts != null ? q.ts : pv[2]) + 0.001) : await capaRef(m); if (!ref) { morta[pv[0]] = 1; viu.push(pv[0] + ": não abriu"); continue; }
        r = melhorGiro(tela, tela.width, tela.height, ref); tela.width = tela.height = 0; if (r) por = pv[0]; else { viu.push(pv[0] + ": sem certeza"); if (!RENDER) break; } }   /* na prévia, uma prova só: a imagem não pode esperar (no render confere até ter certeza) */
      if (GIROBL[k] !== bl) return;
      if (!r) { if (RENDER) nota("sem conferir a posição (" + viu.join("; ") + ")", 2); }
      else if (r.giro || r.fv) { GIRO[k] = {g: r.giro, fv: r.fv}; nota("saía " + (r.fv ? "VIRADO na vertical" + (r.giro ? " e girado " + r.giro + "°" : "") : "girado " + r.giro + "°") + " em relação à prévia — corrigido (" + por + " " + JSON.stringify(r.res) + ")", 2); }
      else if (RENDER) nota("posição conferida, em pé (" + por + ")", 0);
    } catch (e) { nota("conferência de posição falhou: " + (e && e.message || e), 2); } }
  function girarQ(k, q) { var G = GIRO[k]; if (!G || !q || !q.el) return q; var g = G.g || 0, dt = g === 90 || g === 270, w = dt ? q.h : q.w, h = dt ? q.w : q.h, c2 = GIROCV[k] || (GIROCV[k] = document.createElement("canvas"));
    if (c2.width !== w || c2.height !== h) { c2.width = w; c2.height = h; } var g2 = c2.getContext("2d"); g2.save(); g2.clearRect(0, 0, w, h); g2.translate(w / 2, h / 2); g2.rotate(g * Math.PI / 180); if (G.fv) g2.scale(1, -1); g2.drawImage(q.el, -q.w / 2, -q.h / 2, q.w, q.h); g2.restore();
    return {el: c2, w: w, h: h, ts: q.ts, motor: true}; }
  /* 23/12 (achado pela matriz de testes, regra 442): no PC o take que SAI numa transição, depois de ter tocado pelo motor, fica com o player só de som e não tinha
     imagem — parado no meio da transição a prévia mostrava PRETO no lugar dele, e no play ele não se mexia (empurrar, zoom, girar); o arquivo saía certo. Agora o
     último quadro dele vem do motor e fica guardado (uma cópia por take), sem pedir de novo a cada quadro da tela. */
  var QSAI = {};
  function quadroSaida(c, alvo) { var ch = c.mid + "|" + Math.round(alvo * 1000), g = QSAI[c.id]; if (g && g.ch === ch) return g.q;
    var mk = motorDe(c, true); if (!mk || mk.charAt(0) === "?") return null; if (!TOCANDO) VEMotor.pedir(mk, alvo, {n: 1});
    var q = VEMotor.quadro(mk, alvo), certo = !!q; if (!q) q = VEMotor.quadro(mk, alvo, 0.35); if (!q) return null; q = girarQ(mk, q); if (!certo && !TOCANDO) return q;
    try { var cp = document.createElement("canvas"); cp.width = q.w; cp.height = q.h; cp.getContext("2d").drawImage(q.el, 0, 0, q.w, q.h); var ks = Object.keys(QSAI); if (ks.length > 3) delete QSAI[ks[0]]; QSAI[c.id] = {ch: ch, q: {el: cp, w: q.w, h: q.h}}; return QSAI[c.id].q; } catch (e) { return q; } }
  function fonteDe(c, t, ativo) { if (c.tipo === "imagem") { var m = MID[c.mid]; if (m && m.imgL && !RENDER && !GRAV && !ORIGINAL) return {el: m.imgL, w: m.imgL.width, h: m.imgL.height}; return m && m.img ? {el: m.img, w: m.img.naturalWidth, h: m.img.naturalHeight} : null; }
    var alvoM = (c.corte || 0) + (t - c.ini) * vel(c), mk = c.tipo === "video" && ativo ? motorDe(c) : null;
    if (mk && RENDER) {   /* render: o quadro exato vem do motor; se ainda não chegou, o laço do render espera por ele e desenha de novo */
      if (mk.charAt(0) === "?") { MOTFALTA.push({k: mk.slice(1), abrir: 1}); FALTOU = 1; return null; }
      var rp = vel(c) / (RFPS || 30), qr = VEMotor.quadro(mk, alvoM);
      if (qr) { MOTUSO++; RSERV[c.id] = 1; VEMotor.pedir(mk, alvoM, {n: RFRENTE, passo: rp}); return girarQ(mk, qr); }   /* 02/12: já pede os próximos enquanto este quadro é gravado (como a fila de 90 do Filmora) */
      var chF = mk + "|" + Math.round(alvoM * 1000);
      if (!MOTFORA[chF] && !MOTFORA[mk]) { MOTFALTA.push({k: mk, t: alvoM, ch: chF, passo: rp}); FALTOU = 1; return null; } }
    if (mk && mk.charAt(0) === "?") mk = null;
    var rasp = !!window.__veRaspa; MOTSEG = mk && !TOCANDO && !GRAV ? (rasp ? 1 : 2) : 0;
    var ts0 = performance.now(); var o = sincronizar(c, t, ativo); if (TOCANDO && !GRAV && ativo && c.tipo === "video" && c.ini > 0.05 && t - c.ini < 0.6) { if (!EMD || EMD.id !== c.id) EMD = {id: c.id, ini: c.ini, mid: c.mid, sinc: 0, px: 0, des: 0, gap: 0}; EMD.sinc = Math.max(EMD.sinc, performance.now() - ts0); } MOTSEG = 0; var hq = NIT.on && NIT.els[c.id]; if (hq && c.tipo === "video" && hq.readyState >= 2 && hq.videoWidth) return {el: hq, w: hq.videoWidth, h: hq.videoHeight};
    if (mk && !GRAV) {
      if (!TOCANDO) { VEMotor.pedir(mk, alvoM, {n: 1, rapido: rasp}); var qm = VEMotor.quadro(mk, alvoM, rasp ? 1.5 : null); if (qm) return girarQ(mk, qm); }   /* parado ou arrastando: quadro do motor (exato; arrastando, o mais perto enquanto o exato vem) */
      else if (o && o.soSom) {   /* tocando pelo motor: pede os próximos e desenha o quadro do instante (o mais perto enquanto o exato chega) */
        var dqm = (VEMotor.info(mk) || {}).fps || 30; VEMotor.pedir(mk, alvoM, {n: RITMO < 0 ? 1 : Math.round(dqm * 0.6 * Math.min(2, Math.max(1, vel(c) * RITMO)))});
        var qp = VEMotor.quadro(mk, alvoM, 0.35); if (qp) { MPST.q++; o.mpF = 0; if (!MPST.ids[c.id]) { MPST.ids[c.id] = 1; MPST.takes++; } return girarQ(mk, qp); }
        MPST.falta++; o.mpF = (o.mpF || 0) + 1; if (o.mpF > 90) { MOTFORA["mp:" + c.mid] = 1; }   /* ~3 s sem quadro: este take volta para o player comum */
        FALTOU = 2; return null; }
      else if (o && (o.e.seeking || o.e.readyState < 2 || !o.vivo || !o.e.videoWidth)) { var qe = VEMotor.quadro(mk, alvoM, 0.6); if (qe) return girarQ(mk, qe); } }   /* tocando: enquanto o take ainda não anda (emenda), a tela mostra o quadro já pronto */
    if (o && c.tipo === "video" && !TOCANDO && ativo && (o.e.seeking || o.e.readyState < 2)) { var qq = qPerto(c.mid, (c.corte || 0) + (t - c.ini) * vel(c)); if (qq) return qq; }   /* 01/12: arrastando, mostra o quadro guardado mais perto do ponto (tempo real) */
    if (o && o.soSom && !ativo && c.tipo === "video") { var qa = quadroSaida(c, alvoM); if (qa) return qa; }
    if (o && o.soSom) { if (ativo) FALTOU = 2; return null; }
    /* 03/12 (relatório do iPhone v75: telas paradas de ~1,0 s sempre junto de uma procura de quadro, parado numa emenda): no iPhone, desenhar um <video>
       que ainda PROCURA o quadro prende a página até 1 s. Enquanto procura, vale o quadro guardado mais perto ou o último quadro bom; o "seeked" redesenha. */
    if (IOS && !RENDER && o && c.tipo === "video" && o.e.seeking) { var qs = qPerto(c.mid, alvoM); if (qs) return qs; if (ativo) FALTOU = 2; return null; }
    /* 04/12 (🩺 iPhone v94: relógio certo nas 10 emendas, mas a página PARAVA 0,58–0,69 s logo que entrava um .mov 4K sem cópia leve; nas emendas para .mp4, nada):
       no iPhone a conferência de pixel (ler o canvas de volta) saiu — ler um quadro 4K HEVC de volta prende a página. Lá, fica o quadro anterior só enquanto o take
       ainda não andou (o.vivo), que não custa nada. HIPÓTESE: o 🩺 agora mede a troca, o desenho e a maior parada de cada emenda. */
    /* 17/12 (🩺 Android v123: "conferência de pixel 488 ms" ao entrar um .MOV 4K original — a mesma causa do iPhone): take maior que Full HD segue a regra do iPhone em qualquer aparelho */
    var pxGr = IOS || !!(o && o.e.videoWidth * o.e.videoHeight > 2.4e6);
    if (pxGr && o && c.tipo === "video" && ativo && TOCANDO && !GRAV && !o.vivo && t - c.ini < 0.45 && c.ini > 0.05 && BKP && BKP.__ok) { FALTOU = 2; return null; }
    if (!pxGr && o && c.tipo === "video" && ativo && TOCANDO && !GRAV && o.e.readyState >= 2 && o.e.videoWidth && t - c.ini < 0.45 && c.ini > 0.05 && BKP && BKP.__ok && !(o.pxOk && performance.now() - o.pxOk < 700)) {
      /* 04/12 (Android v88: emendas "já andando · relógio 0 ms" e o dono ainda vê um apagão): o player diz que tem quadro mas entrega PRETO ao canvas nos
         primeiros instantes. Confere o pixel (8×8); enquanto vier preto, fica o quadro anterior. Os quadros pretos segurados vão para o 🩺. */
      var pv = PXP || (PXP = document.createElement("canvas")); if (pv.width !== 8) { pv.width = 8; pv.height = 8; } var claro = 0;
      var tp0 = performance.now(); try { var pc = PXC || (PXC = pv.getContext("2d", {willReadFrequently: true})); pc.clearRect(0, 0, 8, 8); pc.drawImage(o.e, 0, 0, 8, 8); var pd = pc.getImageData(0, 0, 8, 8).data; for (var pi = 0; pi < pd.length; pi += 4) if (pd[pi + 3] > 8 && (pd[pi] > 14 || pd[pi + 1] > 14 || pd[pi + 2] > 14)) { claro = 1; break; } } catch (x) { claro = 1; } if (EMD) EMD.px = Math.max(EMD.px, performance.now() - tp0);
      if (claro) { if (o.pxN) { try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("emenda", "emenda em " + c.ini.toFixed(2) + " s · o aparelho entregou " + o.pxN + " quadro(s) PRETO(S) por " + Math.round(performance.now() - o.pxD) + " ms — ficou o quadro anterior"); } catch (x) {} PXTOT += o.pxN; window.__vePretos = PXTOT; } o.pxN = 0; o.pxOk = performance.now(); }
      else { if (!o.pxN) o.pxD = performance.now(); o.pxN = (o.pxN || 0) + 1; FALTOU = 2; return null; } }
    else if (o && o.pxOk && TOCANDO && t - c.ini < 0.45) o.pxOk = performance.now();
    if (o && c.tipo === "video" && o.e.readyState >= 2 && o.e.videoWidth) { if (!o.e.seeking) qGuardar(c.mid, o.e); return {el: o.e, w: o.e.videoWidth, h: o.e.videoHeight}; }
    if (o && c.tipo === "video" && ativo && !(MID[c.mid] && MID[c.mid].ruim)) FALTOU = FALTOU === 2 || o.e.seeking || window.__veRaspa ? 2 : 1; return null; }
  /* 01/12 (dono, Android: "rolando o take a tela fica preta até eu parar"): enquanto o vídeo procura o quadro ele não tem imagem — a tela mostra o
     ÚLTIMO quadro bom (BKP) em vez de preto, como os editores de mesa. No máximo 1,5 s seguidos (mídia que não abre continua avisando). */
  var EMD = null, EMDLOG = [];
  function emdNota() { var d = EMD; EMD = null; if (!d) return; var m = MID[d.mid], px = m && PX[d.mid] && urlDe(m) === PX[d.mid].url;
    var s = "depois da emenda em " + d.ini.toFixed(2) + " s · maior parada " + Math.round(d.gap) + " ms · desenho " + Math.round(d.des) + " ms · troca de take " + Math.round(d.sinc) + " ms" + (d.px ? " · conferência de pixel " + Math.round(d.px) + " ms" : "") + " · take: " + (px ? "cópia leve " + (PX[d.mid].w || "?") + "×" + (PX[d.mid].h || "?") : "ORIGINAL " + ((m && m.w) || "?") + "×" + ((m && m.h) || "?") + (m && m.codec ? " " + m.codec : ""));
    EMDLOG.push(s); if (EMDLOG.length > 30) EMDLOG.shift(); window.__veEmendasD = EMDLOG; try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("emenda", s); } catch (x) {} }
  var FALTOU = false, BKP = null, bkpEm = 0, faltaDesde = 0, PXP = null, PXC = null, PXTOT = 0;
  /* 01/12 (dono: "tem como rolar em tempo real?"): MAPA DE QUADROS — cópias pequenas (256 px) de quadros de cada mídia, a cada 0,2 s do arquivo.
     Arrastando a agulha, enquanto o vídeo ainda procura o quadro, a tela mostra o quadro guardado mais perto do ponto (como a "tira" dos editores de mesa).
     Guardados quando aparecem na tela e, com o editor parado, preenchidos em volta da agulha por um vídeo à parte (um só, solto depois). Até 140 quadros (~20 MB). */
  var QM = {}, QN = 0, QPASSO = 0.2, QMAX = 140, QULT = 0;
  function qGuardar(mid, el) { if (!mid || !el.videoWidth) return; var k = Math.round(el.currentTime / QPASSO), m = QM[mid] || (QM[mid] = {}); if (m[k]) return;
    var ag = performance.now(); if (TOCANDO && ag - QULT < 150) return; QULT = ag;
    try { var w = 256, h = Math.max(1, Math.round(256 * el.videoHeight / el.videoWidth)), q = document.createElement("canvas"); q.width = w; q.height = h; q.getContext("2d").drawImage(el, 0, 0, w, h); q.__vw = el.videoWidth; q.__vh = el.videoHeight; m[k] = q; QN++; } catch (x) { return; }
    if (QN > QMAX) { var fora = Object.keys(QM).filter(function (x) { return x !== mid; })[0] || mid, mm = QM[fora], ks = Object.keys(mm); if (ks.length) { var kk = fora === mid ? ks.sort(function (a, b) { return Math.abs(b - k) - Math.abs(a - k); })[0] : ks[0]; delete mm[kk]; QN--; } if (!Object.keys(mm).length) delete QM[fora]; } }
  function qPerto(mid, ts) { var m = QM[mid]; if (!m) return null; var k = Math.round(ts / QPASSO); for (var d = 0; d <= 4; d++) { var q = m[k - d] || m[k + d]; if (q) return {el: q, w: q.__vw, h: q.__vh}; } return null; }
  var QPRE = null, qpreTm = 0;
  function qPreencher() { clearTimeout(qpreTm); qpreTm = setTimeout(function () {
      if (CEL) return;   /* 15/12 (🩺 Android v119: 45 erros "Format error" do player de apoio e ele ainda ocupava um decodificador): no celular não há player de apoio — parado vale o último quadro bom */
      if (TOCANDO || GRAV || window.__veRaspa || document.hidden) return; var c = P.clips.filter(function (x) { return x.tipo === "video" && T >= x.ini && T < x.ini + x.dur; })[0], m = c && MID[c.mid]; if (!m || m.ruim) return;
      /* 01/12 (diagnóstico do PC do dono: o "player de apoio" levava 1–5 s por quadro num 4K de 896 MB sem proxy e brigava com o take na tela):
         o mapa só é feito de arquivo leve — 4K/telão sem proxy fica sem mapa (o proxy resolve). E um preenchimento por vez: um novo cancela o anterior. */
      if (Math.max(m.w || 0, m.h || 0) > 1920 && urlDe(m) === m.url) return;
      if (motorDe(c, true)) return;   /* 02/12 (teste com 12 takes 4K): com o motor aberto o arraste já vem dele — o "player de apoio" só atrapalhava (procuras de 1,7–2,9 s) */
      if (QPRE && QPRE.ocupado) return;
      var base = (c.corte || 0) + (T - c.ini) * vel(c), lista = []; for (var d = 0; d <= 6; d += 0.4) { [base + d, base - d].forEach(function (x) { if (x >= (c.corte || 0) && x < (c.corte || 0) + c.dur * vel(c) && !(QM[c.mid] || {})[Math.round(x / QPASSO)]) lista.push(x); }); }
      if (!lista.length) return; var e = QPRE && QPRE.mid === c.mid ? QPRE.e : null;
      if (!e) { if (QPRE) soltarQpre(); e = document.createElement("video"); e.muted = true; e.playsInline = true; e.preload = "auto"; e.crossOrigin = "anonymous"; e.src = urlDe(m); QPRE = {e: e, mid: c.mid}; }
      var i = 0; QPRE.ocupado = 1; function prox() { if (!QPRE || QPRE.e !== e || TOCANDO || GRAV || window.__veRaspa || i >= lista.length) { if (QPRE && QPRE.e === e) QPRE.ocupado = 0; if (i >= lista.length) setTimeout(soltarQpre, 4000); return; }
        var x = lista[i++], tmo = 0, ok = function () { clearTimeout(tmo); e.removeEventListener("seeked", ok); qGuardar(c.mid, e); setTimeout(prox, 30); }; tmo = setTimeout(ok, 6000); e.addEventListener("seeked", ok); try { e.currentTime = x; } catch (y) { e.removeEventListener("seeked", ok); } }
      if (e.readyState >= 1) prox(); else e.addEventListener("loadedmetadata", prox, {once: true}); }, 1200); }
  var CELMAX = 5; function nVidEl() { var n = 0; for (var k in EL) if (EL[k] && EL[k].e && EL[k].e.tagName === "VIDEO") n++; return n; }
  function soltarQpre() { if (!QPRE) return; try { QPRE.e.pause(); QPRE.e.removeAttribute("src"); QPRE.e.load(); } catch (x) {} QPRE = null; }
  /* play: 1 = folga curta sem take (segura o quadro) · 2 = um take acabou de entrar colado no anterior (quadro anterior por baixo) · 0 = nada */
  function emendaPlay(t) { var vis = P.clips.filter(function (c) { return !fora(c) && (c.tipo === "video" || c.tipo === "imagem"); });
    var at = vis.filter(function (c) { return t >= c.ini && t < c.ini + c.dur; });
    if (!at.length) return emendaVazia(t) ? 1 : 0;
    if (at.length > 1) return 0;
    var c = at[0]; if (c.tipo !== "video" || t - c.ini > 0.3 || c.ini < 0.05) return 0;
    return vis.some(function (x) { var f = x.ini + x.dur; return x !== c && f <= c.ini + 0.02 && f > c.ini - 0.12; }) ? 2 : 0; }
  function fimPerto(t) { return P.clips.some(function (c) { if (fora(c) || (c.tipo !== "video" && c.tipo !== "imagem")) return false; var r = c.ini + c.dur - t; return r > 0 && r < 0.15; }); }
  function emendaVazia(t) { var vis = P.clips.filter(function (c) { return !fora(c) && (c.tipo === "video" || c.tipo === "imagem"); });
    if (vis.some(function (c) { return t >= c.ini && t < c.ini + c.dur; })) return false;
    var antes = -1e9, depois = 1e9; vis.forEach(function (c) { var f = c.ini + c.dur; if (f <= t + 1e-6 && f > antes) antes = f; if (c.ini > t && c.ini < depois) depois = c.ini; });
    return depois - antes < 0.12; }
  function guardarQuadro() { var W = cv.width, H = cv.height; if (!W || !H) return; if (!BKP) BKP = document.createElement("canvas"); if (BKP.width !== W || BKP.height !== H) { BKP.width = W; BKP.height = H; BKP.__ok = 0; }
    try { BKP.getContext("2d").drawImage(cv, 0, 0); BKP.__ok = 1; bkpEm = performance.now(); } catch (x) {} }
  function desenhar() { if (!window.__veAlcas) alcasVideo(); kfAgulha(); volAgulha(); corAgulha();
    nitChecar(); FALTOU = false;
    var t = T, W = cv.width, H = cv.height, frente = []; cx.fillStyle = "#000"; cx.fillRect(0, 0, W, H);
    /* 03/12 (dono, Android e iPhone v83: "leve apagão na transição entre takes no play"): tocando, na folga de centésimos entre dois takes e nos primeiros
       instantes do take que entra (o aparelho ainda não entregou o quadro dele ao canvas), o fundo é o ÚLTIMO quadro bom em vez de preto. */
    var EMV = 0; if (TOCANDO && !GRAV && BKP && BKP.__ok) { EMV = emendaPlay(t); if (EMV) cx.drawImage(BKP, 0, 0, W, H); }
    var ordemDes = pilha().slice();   /* de baixo para cima: a camada de cima é desenhada por último */
    ordemDes.concat(trilhas().map(function (x) { return x[0]; }).filter(function (id) { return fam(id) === "a"; })).forEach(function (tr) { var pintados = {};
      P.clips.forEach(function (c) { if (c.trilha !== tr) return; var ativo = t >= c.ini && t < c.ini + c.dur;
        if (c.tipo === "texto") { if (ativo) { if (c.anima === "anel") { desenharTexto(c, t, "tras"); frente.push(c); } else if (c.frente) frente.push(c); else desenharTexto(c, t); } return; }
        if (c.tipo === "elemento") { if (ativo) elemLeve(c, t); return; }
        if (c.tipo === "audio") { if (ativo || (t > c.ini - 3 && t < c.ini + c.dur + 1)) sincronizar(c, t, ativo); else if (EL[c.id] && (t < c.ini - 8 || t > c.ini + c.dur + 4)) soltarEl(c.id); return; }
        /* 15/12 (🩺 do Android v119: projeto de 14 s com 17 takes em 3 camadas chegou a 26 players abertos — média 10 —, 53 erros de decodificação e ~1,1 s para
           achar quadro até na cópia leve 720p): o celular tem poucos decodificadores. No celular a janela de "perto" é curta, o que passou é solto logo e há um
           TETO de players de vídeo esperando (o take que entra em menos de 1 s sempre pode abrir). PC como estava. */
        if (!ativo) { if (c.tipo === "video" && !pintados[c.id]) { var perto = CEL && !GRAV ? t > c.ini - 2.6 && t < c.ini + c.dur + 0.4 : t > c.ini - 3 && t < c.ini + c.dur + 1;
            if (perto) { if (!CEL || GRAV || EL[c.id] || (c.ini > t && c.ini - t < 1) || nVidEl() < CELMAX) sincronizar(c, t, false); }
            else if (EL[c.id] && (CEL && !GRAV ? (t < c.ini - 3.4 || t > c.ini + c.dur + 1) : (t < c.ini - 8 || t > c.ini + c.dur + 4))) soltarEl(c.id); } return; }
        var td = transDe(c), ant = td ? anteriorDe(c) : null, p = td ? (t - c.ini) / td : 1;
        if (ant && p < 1 && String(c.trans.tipo).indexOf("tl:") === 0 && window.BWTelas && BWTelas.TRANS[c.trans.tipo.slice(3)]) {   /* transição das TELAS */
          var fa2 = fonteDe(ant, ant.ini + ant.dur - 0.04, false), fb2 = fonteDe(c, t, true), bA = tlBuf(0, W, H), bB = tlBuf(1, W, H), cx0 = cx; pintados[ant.id] = 1;
          cx = bA.getContext("2d"); cx.clearRect(0, 0, W, H); if (fa2) desenharMidia(fa2.el, fa2.w, fa2.h, ant, ant.ini + ant.dur - 0.04);
          cx = bB.getContext("2d"); cx.clearRect(0, 0, W, H); if (fb2) desenharMidia(fb2.el, fb2.w, fb2.h, c, t); cx = cx0;
          var sm = 0, hs = String(c.id); for (var hi = 0; hi < hs.length; hi++) sm = (sm * 31 + hs.charCodeAt(hi)) >>> 0;
          var rnd = function () { sm = (sm * 1664525 + 1013904223) >>> 0; return sm / 4294967296; };
          cx.save(); BWTelas.TRANS[c.trans.tipo.slice(3)].f(cx, lim(p, 0, 1), W, H, function () { cx.drawImage(bA, 0, 0); }, function () { cx.drawImage(bB, 0, 0); }, rnd, c.trans.linha || null); cx.restore();
          return; }
        if (ant && p < 1) {   /* transição: o clipe que sai fica no último quadro e o novo entra por cima */
          var mt = modsTrans(c.trans.tipo, lim(p, 0, 1)), fa = fonteDe(ant, ant.ini + ant.dur - 0.04, false); pintados[ant.id] = 1;
          if (ant.tipo === "video") { var oa = elDe(ant), alvoA = (ant.corte || 0) + (ant.dur - 0.04) * vel(ant); if (oa && !TOCANDO && Math.abs(oa.e.currentTime - alvoA) > 0.08) { try { oa.e.currentTime = alvoA; } catch (x) {} } }
          if (fa) desenharMidia(fa.el, fa.w, fa.h, ant, ant.ini + ant.dur - 0.04, mt.A);
          var fb = fonteDe(c, t, true); if (fb) desenharMidia(fb.el, fb.w, fb.h, c, t, mt.B);
          if (mt.cor && mt.corA > 0) { cx.globalAlpha = lim(mt.corA, 0, 1); cx.fillStyle = mt.cor; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
          return; }
        var f = fonteDe(c, t, true); if (f) { if (c.tela && c.tela.lay && c.tela.lay !== "cheia" && window.BWTelas) desenharTela(f, c, t); else desenharMidia(f.el, f.w, f.h, c, t); } }); });
    /* PESSOA NA FRENTE: o take com a pessoa é desenhado de novo, só a pessoa, por cima de tudo o que ficou "atrás dela" */
    if (window.BWMascara) P.clips.forEach(function (c) { if (fam(c.trilha) !== "v" || !c.ia || !c.ia.frente || !(t >= c.ini && t < c.ini + c.dur) || !BWMascara.tem(c.mid)) return;
      var f = fonteDe(c, t, true); if (f) desenharMidia(f.el, f.w, f.h, c, t, {soPessoa: true}); });
    /* OBJETO NA FRENTE (máscara por seleção): a área do take é desenhada de novo por cima dos textos */
    var frenteSel = P.clips.filter(function (c) { return fam(c.trilha) === "v" && selTem(c) && (c.selm.modo || "frente") === "frente" && t >= c.ini && t < c.ini + c.dur; });
    frente.forEach(function (c) { desenharTexto(c, t, c.anima === "anel" ? "frente" : ""); });
    frenteSel.forEach(function (c) { var f = fonteDe(c, t, true); if (f) desenharMidia(f.el, f.w, f.h, c, t, {soSel: true}); });
    if (GRAV && GRAV.render && !FALTOU && emendaVazia(t)) FALTOU = 1;   /* folga de centésimos entre dois takes: segura o quadro (saía 1 quadro preto) */
    if (GRAV && GRAV.render) { if (FALTOU) { if (BKP && BKP.__ok && BKP.width === W && BKP.height === H) cx.drawImage(BKP, 0, 0); } else guardarQuadro(); }   /* 01/12: no render, take que não carregou segura o último quadro (antes saía preto) */
    if (!GRAV) { var agB = performance.now(); if (FALTOU) { if (!faltaDesde || FALTOU === 2) faltaDesde = agB; if (BKP && BKP.__ok && agB - faltaDesde < 1500) cx.drawImage(BKP, 0, 0, W, H); }   /* 03/12: a prévia muda de tamanho ao dar play no celular — o quadro guardado vale esticado (saía 1 quadro preto) */   /* procurando quadro (arrastar) = sem prazo */
      else { faltaDesde = 0; if (EMV !== 1 && (!TOCANDO || agB - bkpEm > (fimPerto(t) ? 45 : 200))) guardarQuadro(); } if (!TOCANDO && !window.__veRaspa) qPreencher(); }
    if (SELDES && !GRAV) { var cs = P.clips.filter(function (x) { return x.id === SELDES; })[0]; if (!cs || !cs.selm || SEL !== SELDES) selSair(); else if (!TOCANDO && T >= cs.ini && T < cs.ini + cs.dur) selDesenharAlcas(cs); }
    var vt = $("veTempo"), tt = fmtT(T) + " / " + fmtT(total()); if (vt.textContent !== tt) vt.textContent = tt; var ag = $("veAgulha"); if (ag) ag.style.left = (T * PPS) + "px"; if (!TOCANDO) marcarEmenda();
  }
  /* 23/11 (dono, iPhone: "o vídeo fica bugado ao dar play na linha do tempo"): o relógio do play andava sozinho enquanto o iPhone ainda estava
     carregando/pulando o take (começo do play, troca de take) → o take ficava para trás, o editor mandava pular de novo, e o vídeo "engasgava" em laço.
     Agora o relógio ESPERA o take da tela ficar pronto (ESPERA, marcada no sincronizar) — como o play dos editores de verdade, que seguram o tempo
     até o quadro chegar. Na gravação (exportar) o relógio não espera. */
  var MENU_CLIP = null; var RENDER = false; var t0 = 0, p0 = 0, raf = 0, ESPERA = false, ultP = 0, espDesde = 0, MEST = null, ultDes = 0;
  /* 01/12 (dono mandou 3 vídeos exportados — PC e iPhone — com 4 s de imagem e depois tela PRETA e muda): a gravação era em tempo real e não esperava
     o take carregar (original 4K/HEVC demora para dar o 1º quadro). Agora, gravando, take sem quadro = relógio e gravador PAUSADOS até o quadro chegar
     (até 12 s por trecho; depois segue e conta como "trecho que não carregou"). O gravador só começa quando o 1º quadro de verdade está na tela. */
  function esperaGrav(agora) { var G = GRAV; if (!G || !G.pausar || !ultP) return false;
    if (!ESPERA) G.desistiu = 0;
    if (ESPERA && !G.desistiu) { if (!G.espDesde) { G.espDesde = agora; G.esperando = 1; G.pausar(); }
      if (agora - G.espDesde < 12000) { p0 += agora - ultP; return true; } G.desistiu = 1; G.faltas = (G.faltas || 0) + 1; }
    if (G.espDesde) { G.espDesde = 0; G.esperando = 0; G.retomar(); } else if (!G.iniciou) G.retomar();
    return false; }
  function passo() { if (!TOCANDO) return; var agora = performance.now(); motorAquecer(); if (GRAV && esperaGrav(agora)) { ultP = agora; ESPERA = false; desenhar(); raf = requestAnimationFrame(passo); return; } if (ESPERA && !GRAV && ultP && !SREL) { if (!espDesde) espDesde = agora; if (agora - espDesde < 1500) p0 += Math.min(250, agora - ultP); } else espDesde = 0; ultP = agora; ESPERA = false;
    if (SREL && ACTX.state !== "running") { SREL.par = SREL.par || agora; if (agora - SREL.par > 1200) srelCair("o som do aparelho parou (" + ACTX.state + ")"); } else if (SREL) SREL.par = 0;
    if (SREL) { var Ts = SREL.T0 + Math.max(0, ACTX.currentTime - SREL.ini); p0 = agora - (Ts - t0) * 1000; MEST = null; }   /* o som é o relógio: a agulha segue o que a placa de som tocou */
    if (MEST && !GRAV && RITMO > 0 && MEST.rt === RITMO && agora - MEST.at < 250) { var prev = MEST.tv + (agora - MEST.at) / 1000 * RITMO, dif = t0 + (agora - p0) / 1000 * RITMO - prev; if (Math.abs(dif) > 0.015 && Math.abs(dif) < 1.4) p0 += dif * 1000 / RITMO * 0.35; }   /* relógio preso ao take que toca (suave) */
    var Tant = T; T = t0 + (agora - p0) / 1000 * (GRAV ? 1 : RITMO); if (!GRAV && RITMO > 0 && T < Tant) { p0 = agora - (Tant - t0) * 1000 / RITMO; T = Tant; }   /* 01/12: a agulha do play nunca volta para trás */
    if (T <= 0 && RITMO < 0 && !GRAV) { T = 0; desenhar(); parar(); return; } var fim = GRAV && GRAV.ate != null ? GRAV.ate : total(); if (T >= fim) { T = fim; desenhar(); parar(); if (GRAV) GRAV.fim(); return; }
    if (!GRAV && LEVE() && agora - (ultDes || 0) < 30) { raf = requestAnimationFrame(passo); return; }   /* 28/11: no celular o play desenha a ~30 q/s (o vídeo tem 30) — metade do trabalho */
    if (EMD && ultDes) EMD.gap = Math.max(EMD.gap, agora - ultDes); ultDes = agora; desenhar(); if (EMD) { EMD.des = Math.max(EMD.des, performance.now() - agora); if (T - EMD.ini >= 0.6 || T < EMD.ini) emdNota(); } if (GRAV) GRAV.prog((T - (GRAV.de || 0)) / Math.max(0.01, fim - (GRAV.de || 0))); var ag = $("veAgulha"), ro = $("veRolo"); if (ag && !GRAV && (T * PPS > ro.scrollLeft + ro.clientWidth - 40)) ro.scrollLeft = T * PPS - 60; raf = requestAnimationFrame(passo); }
  var PERGPREP = 0;
  function tocar() { if (TOCANDO) return; if (!P.clips.length) { aviso("Coloque um vídeo, imagem ou som na linha do tempo para tocar.", true); return; }
    /* 04/12 (🩺 iPhone v94: os 5 .mov 4K do projeto tocavam pelo ORIGINAL — a diferença para o Android, que toca cópias 720p): no navegador do celular, na 1ª vez
       que toca um projeto com take pesado sem cópia leve, a pessoa escolhe preparar agora (tela de espera) ou tocar assim mesmo. Nunca sozinho (regra 325). */
    if (CEL && !NATIVO && !GRAV && !FILA && !PERGPREP && window.BWProxy && BWProxy.suporta()) { var sc = semCopiaNaLinha(); if (sc.length) { PERGPREP = 1; var seg = sc.reduce(function (a, k) { return a + (MID[k].dur || 1); }, 0);
      if (confirm(sc.length + " take" + (sc.length === 1 ? "" : "s") + " pesado" + (sc.length === 1 ? "" : "s") + " (4K) ainda sem cópia leve — por isso o play trava nas emendas.\n\nPreparar agora? Leva uns " + tempoTxt(seg * 1.5) + " com esta tela aberta; depois o play fica leve.\n\nCancelar = tocar assim mesmo.")) { prepararImport(sc); return; } } } var a = audioCtx(); if (a && a.state === "suspended") a.resume(); if (T >= total() - 0.05 && RITMO > 0) T = 0; if (CEL) motorFechar(); motorAquecer(1); P.clips.forEach(function (c) { var o = EL[c.id]; if (c.tipo === "video" && o && !o.soSom && playMotor(c)) soltarEl(c.id); });
    try { spCalar(); } catch (e) {} TOCANDO = true; t0 = T; p0 = performance.now(); ultP = 0; ESPERA = false; MEST = null; ultDes = 0; if (!GRAV) srelLigar(); if (LEVE()) nitTam(); $("vePlay").textContent = "⏸ PAUSAR"; raf = requestAnimationFrame(passo); }
  /* 16/12 (dono: "faça idêntico" ao estudo dos editores abertos — FilmCraft/OpenCut): O SOM É O RELÓGIO DO PLAY. O som da linha do tempo é misturado
     ANTES (a MESMA conta do arquivo exportado: somOffline) e fica pronto enquanto o editor está parado; no play toca UM som só, pelo WebAudio, e a agulha
     anda pelo que a placa de som tocou. Os <video> tocam MUDOS e seguem a agulha (ajuste fino pela velocidade, pulo só acima de 0,3 s) — emenda de som não
     depende mais de trocar de player. Sem mistura pronta, velocidade ≠ 1×, gravação em tempo real ou som que não deu para ler: vale o play de antes.
     ?somrel=0 ou ui_ve_somrel = "nao" desliga. */
  var SREL = null, MIXS = {buf: null, chave: "", vez: 0, tm: 0, fazendo: 0, ms: 0}, SRST = {plays: 0, antigo: 0, caiu: 0, porque: ""}; window.__veSrel = SRST;
  var SRCFG = true; try { SRCFG = localStorage.getItem("ui_ve_somrel") !== "nao" && !/[?&]somrel=0/.test(location.search); } catch (e) {}
  function mixChave() { try { return JSON.stringify([P.clips.filter(function (c) { return c.tipo === "video" || c.tipo === "audio"; }), P.mudas || 0, P.ocultas || 0, Math.round(total() * 1000)]); } catch (e) { return ""; } }
  function mixPode() { var tt = total(); if (!SRCFG || !tt || tt > (CEL ? 240 : 900)) return "projeto longo demais para misturar antes"; if (P.clips.some(function (c) { return temSom(c) && !fora(c) && Math.abs(vel(c) - 1) > 0.001; })) return "take com velocidade diferente de 1×"; if (P.clips.some(function (c) { return temSom(c) && !fora(c) && MID[c.mid] && (MID[c.mid].avchd || !MID[c.mid].blob); })) return "mídia que o misturador não lê"; return ""; }
  function mixAgendar() { clearTimeout(MIXS.tm); if (!SRCFG) return; if (SREL && mixChave() !== MIXS.chave) srelCair("edição durante o play");
    MIXS.tm = setTimeout(async function () { if (TOCANDO || GRAV || RENDER || MIXS.fazendo || document.hidden) { if (!MIXS.fazendo) mixAgendar(); return; } var ch = mixChave(); if (ch === MIXS.chave && MIXS.buf) return; if (mixPode()) { MIXS.buf = null; MIXS.chave = ""; return; }
      MIXS.fazendo = 1; var vez = ++MIXS.vez, t0m = performance.now();
      try { var r = await somOffline(0, total()); if (vez === MIXS.vez && r && !r.semLer && mixChave() === ch) { MIXS.buf = {L: r.L, R: r.R}; MIXS.ab = null; MIXS.chave = ch; MIXS.ms = Math.round(performance.now() - t0m); SRST.mixMs = MIXS.ms; } else if (r && r.semLer) { MIXS.buf = null; MIXS.chave = ""; SRST.porque = "som de " + r.semLer + " take(s) não deu para ler"; } } catch (e) { SRST.porque = "mistura falhou: " + (e && e.message); }
      MIXS.fazendo = 0; if (mixChave() !== ch) mixAgendar(); }, 700); }
  function srelLigar() { if (!SRCFG || GRAV || RENDER || RITMO !== 1) return false; var a = ACTX; if (!a || !MESTRE || !MIXS.buf) { SRST.antigo++; SRST.porque = SRST.porque || mixPode() || "mistura ainda não ficou pronta"; return false; } if (MIXS.chave !== mixChave()) { SRST.antigo++; SRST.porque = "mistura desatualizada"; mixAgendar(); return false; }
    try { var src = a.createBufferSource(), g = a.createGain(); if (!MIXS.ab) { MIXS.ab = a.createBuffer(2, MIXS.buf.L.length, 48000); MIXS.ab.copyToChannel(MIXS.buf.L, 0); MIXS.ab.copyToChannel(MIXS.buf.R, 1); } src.buffer = MIXS.ab; src.connect(g); g.connect(MESTRE); var ini = a.currentTime + 0.06; g.gain.setValueAtTime(0, ini); g.gain.linearRampToValueAtTime(1, ini + 0.012); src.start(ini, Math.max(0, T)); SREL = {src: src, g: g, ini: ini, T0: T}; SRST.plays++; SRST.porque = "";
      Object.keys(EL).forEach(function (k) { var o = EL[k]; if (o && o.e && o.e.tagName === "AUDIO" && !o.soSom) soltarEl(k); }); return true; } catch (e) { SREL = null; SRST.antigo++; SRST.porque = "WebAudio: " + (e && e.message); return false; } }
  function srelParar() { var s0 = SREL; if (!s0) return; SREL = null; try { var a = ACTX, n = a.currentTime; s0.g.gain.cancelScheduledValues(n); s0.g.gain.setValueAtTime(s0.g.gain.value, n); s0.g.gain.linearRampToValueAtTime(0, n + 0.015); s0.src.stop(n + 0.03); } catch (e) {} }
  function srelCair(pq) { if (!SREL) return; srelParar(); SRST.caiu++; SRST.porque = pq || ""; t0 = T; p0 = performance.now(); MEST = null; }
  function srMudo(o, e, c) { if (c.tipo !== "video") return; if (SREL) { if (!e.muted) { e.muted = true; o.srm = 1; } } else if (o.srm) { o.srm = 0; if (!o.mudo && !o.adMu) e.muted = false; } }
  var RITMO = 1;   /* L repetido: 1× → 2× → 4× → 8×; J: para trás */
  function ritmo(r) { if (GRAV) return; if (SREL && r !== 1) srelCair("velocidade do play"); if (!TOCANDO) { RITMO = r; if (r < 0 && T <= 0) return; tocarRitmo(); } else { t0 = T; p0 = performance.now(); RITMO = r; } aviso(r === 1 ? "▶ 1×" : r > 0 ? "▶▶ " + r + "×" : "◀◀ " + (-r) + "×"); }
  function tocarRitmo() { var r = RITMO; tocar(); RITMO = r; }
  function parar() { srelParar(); RITMO = 1; TOCANDO = false; MEST = null; cancelAnimationFrame(raf); if (LEVE()) nitTam(); $("vePlay").textContent = "▶ TOCAR"; Object.keys(EL).forEach(function (k) { try { EL[k].e.pause(); } catch (e) {} }); desenhar(); }
  function irPara(t) { var era = TOCANDO; if (era) parar(); T = lim(t, 0, Math.max(total(), 0)); desenhar(); }

  /* ---------- telas ---------- */
  var CATS = [["tudo", "▣", "Mídia"], ["audio", "♪", "Áudio"], ["texto", "T", "Texto"], ["motion", "◆", "Motions"], ["elem", "✺", "Elementos"], ["telas", "▦", "Telas"], ["efe", "✦", "Efeitos"], ["trans", "⋈", "Transições"], ["aj", "🎚", "Ajustes"]];
  function desenharLib() { try { refBarra(); } catch (e) {} try { offBarra(); } catch (e) {}
    var cat = ABA === "video" || ABA === "imagem" || ABA === "pasta" ? "tudo" : ABA, lib = $("veLib");
    $("veAbas").innerHTML = '<div class="ve-cats" role="tablist">' + CATS.map(function (a) { return '<button type="button" role="tab" data-aba="' + a[0] + '" class="' + (cat === a[0] ? "on" : "") + '" aria-selected="' + (cat === a[0]) + '" aria-pressed="' + (cat === a[0]) + '"><i aria-hidden="true">' + a[1] + '</i><span>' + a[2] + '</span></button>'; }).join("") + '</div>' +
      (cat === "tudo" ? '<div class="ve-subs">' + [["tudo", "Tudo"], ["video", "Vídeo"], ["imagem", "Imagem"]].concat(typeof window.showDirectoryPicker === "function" ? [["pasta", "★ Minha pasta"]] : []).map(function (a) { return '<button type="button" data-aba="' + a[0] + '" class="' + (ABA === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") + '</div>' : "");
    lib.setAttribute("data-cat", cat);
    var tit = function (t) { return '<p class="ve-gt">' + t + '</p>'; };
    if (ABA === "trans" || ABA === "efe") { var L = ABA === "trans" ? TRANS : EFEITOS, pre = ABA === "trans" ? "t:" : "e:", cartao = function (k) { return '<div class="ve-item ve-fx ' + (ABA === "trans" ? "tr-" : "ef-") + esc(k) + '" role="button" tabindex="0" data-arr="' + pre + esc(k) + '" aria-label="' + (ABA === "trans" ? "Transição " : "Efeito ") + esc(L[k]) + ' — arraste até um take" title="' + esc((ABA === "trans" ? TR_DESC : EF_DESC)[k] || L[k]) + '">' + vv((ABA === "trans" ? "tr:" : "ef:") + k) + '<span>' + esc(L[k]) + '</span></div>'; };
      var usados = {}, h = '<p class="ve-nota ve-legenda" style="grid-column:1/-1;margin:0 0 4px">' + (ABA === "trans" ? '<i class="lg a">A</i> take que sai · <i class="lg b">B</i> take que entra. Arraste até a <b>emenda</b> entre dois takes, ou toque para aplicar no escolhido.' : 'Cada cartão mostra <b>ANTES</b> e <b>DEPOIS</b>. Arraste até um <b>take</b>, ou toque para aplicar no escolhido.') + '</p>';
      GRUPOS[ABA].forEach(function (g) { var ks = g[1].filter(function (k) { return L[k]; }); if (!ks.length) return; h += tit(g[0]) + ks.map(function (k) { usados[k] = 1; return cartao(k); }).join(""); });
      var resto = Object.keys(L).filter(function (k) { return !usados[k] && k.indexOf("tl:") !== 0; }); if (resto.length) h += tit("Mais") + resto.map(cartao).join("");
      if (ABA === "efe") h += tit("Efeitos que mudam no tempo") + FX_MODELOS.map(function (m, i) { return '<div class="ve-item ve-fx" role="button" tabindex="0" data-arr="f:' + i + '" aria-label="Efeito ' + esc(m.n) + ' — arraste até um take" title="' + esc(m.d) + '">' + vv("fm:" + i) + '<span>' + esc(m.n) + '</span></div>'; }).join("");   /* 14/12 (dono): a biblioteca fica na aba Efeitos; o CONTROLE DE EFEITOS só ajusta o que está aplicado */
      lib.innerHTML = h; return; }
    if (ABA === "aj") { desenharAjLib(lib, tit); return; }
    if (ABA === "pasta") { desenharPasta(); return; }
    if (ABA === "texto") { lib.innerHTML = '<button type="button" class="ve-legcta" id="veLegLib" style="grid-column:1/-1"><b>📝 LEGENDA AUTOMÁTICA</b><span>A IA ouve a fala e escreve as legendas no tempo certo · 16 estilos e ' + FONTES.length + ' fontes</span></button><p class="ve-nota" style="grid-column:1/-1;margin:0 0 4px">Cada cartão mostra o texto se mexendo. Toque para pôr na agulha; depois troque as palavras em AJUSTES. 🧠 = fica atrás da pessoa quando o take tem PESSOA E FUNDO (IA).</p>' + tit("Textos prontos") + TEXTOS.map(function (t) { return '<div class="ve-item ve-tx" role="button" tabindex="0" data-texto="' + t[0] + '" aria-label="Pôr texto ' + esc(t[1]) + '">' + vv("tx:" + t[0]) + '<span>' + esc(t[1]) + '</span></div>'; }).join(""); return; }
    if (ABA === "telas") { desenharTelasLib(lib, tit); return; }
    if (ABA === "motion") { desenharMotionLib(lib, tit); return; }
    if (ABA === "elem" && ELSUB !== "anim") { desenharElemLib(lib, tit); return; }
    if (ABA === "elem") { lib.innerHTML = subsElem() + tit("Elementos animados") + Object.keys(ELEMENTOS).map(function (k) { var p = ELEMENTOS[k].split(" "); return '<div class="ve-item ve-el" role="button" tabindex="0" data-elem="' + esc(k) + '" aria-label="Pôr ' + esc(ELEMENTOS[k]) + '">' + vv("el:" + k, 120, 120, "sq") + '<span>' + esc(p.slice(1).join(" ")) + '</span></div>'; }).join(""); return; }
    var sonsCasa = ""; if (ABA === "audio") { var gs = []; SONS.forEach(function (x) { if (gs.indexOf(x[3]) < 0) gs.push(x[3]); }); sonsCasa = gs.map(function (gn) { return tit(gn) + SONS.map(function (x, i) { return x[3] === gn ? somCartao(x, i) : ""; }).join(""); }).join("") + tit("Meus sons"); }
    var l = Object.keys(MID).map(function (k) { return MID[k]; }).filter(function (m) { return !m.ph && noProj(m.id) && (ABA === "tudo" || m.tipo === ABA); });   /* espaços de modelo não aparecem na biblioteca */
    lib.innerHTML = sonsCasa + (l.length ? l.map(function (m) { var mini = m.tipo === "imagem" ? '<img alt="" src="' + m.url + '">' : m.capa ? '<img alt="" src="' + m.capa + '">' : '<span class="mini" aria-hidden="true">' + (m.tipo === "audio" ? "🎵" : "🎬") + '</span>';
      var f = m.cr && window.BWCriacoes ? BWCriacoes.FERR[m.cr.ferramenta] : null;
      return '<div class="ve-item' + (m.ruim ? " ruim" : "") + '" role="button" tabindex="0" data-mid="' + esc(m.id) + '" aria-label="Pôr ' + esc(m.nome) + ' na linha do tempo"' + (m.ruim ? ' title="' + esc(m.motivoConv ? "Não abre aqui: " + m.motivoConv : "Este arquivo não abre neste navegador") + '"' : "") + (f ? ' style="--cf:' + f.cor + '"' : "") + '>' + mini + (PX[m.id] ? '<b class="selo px" title="Tem proxy: edita leve, exporta com o original">⚡ PROXY ' + PX[m.id].curto + 'p</b>' : "") + (DEC[m.id] ? '<b class="selo dc" title="Decupado pela IA">🎬 ' + DEC[m.id].trechos.length + '</b>' : "") + (m.ruim ? '<b class="selo ruim">⚠ ' + (m.codec === "hevc" ? "HEVC · NÃO ABRE AQUI" : m.codec === "prores" ? "PRORES · ABRA NO APP BW" : "NÃO ABRE AQUI") + '</b><button type="button" class="ve-retry" data-retry="' + esc(m.id) + '" title="Tentar abrir de novo" aria-label="Tentar abrir de novo">↻</button>' : "") + (f ? '<b class="selo">' + f.icone + " " + esc(f.curto) + "</b>" : "") + '<span>' + esc(m.nome) + '</span>' + (f ? '<button type="button" class="ed" data-editar="' + esc(m.id) + '" title="Abrir no ' + esc(f.nome) + ' e trocar aqui" aria-label="Editar no ' + esc(f.nome) + '">✎</button>' : "") + '<button type="button" class="x" data-del="' + esc(m.id) + '" aria-label="Tirar ' + esc(m.nome) + ' da biblioteca">✕</button></div>'; }).join("")
      : '<p class="ve-nota" style="grid-column:1/-1;margin:0">' + (ABA === "audio" ? "Seus sons importados aparecem aqui." : "Nada aqui ainda. Toque em ＋ IMPORTAR ou em ✨ MINHAS CRIAÇÕES.") + '</p>');
  }
  var ELSUB = "anim", MINI_CV = {};
  function subsElem() { return '<div class="ve-subs" style="grid-column:1/-1">' + [["anim", "✺ Animados"], ["over", "✨ Overlays"], ["des", "🎨 Desenhos"], ["real", "📸 Realistas"], ["emo", "😀 Emojis"]].map(function (a) { return '<button type="button" data-elsub="' + a[0] + '" class="' + (ELSUB === a[0] ? "on" : "") + '">' + a[1] + '</button>'; }).join("") + '</div>'; }
  function cartaoEl(k, mini, nome) { return '<div class="ve-item ve-el" role="button" tabindex="0" data-arr="l:' + esc(k) + '" aria-label="Pôr ' + esc(nome) + ' na linha do tempo">' + mini + '<span>' + esc(nome) + '</span></div>'; }
  function desenharElemLib(lib, tit) {
    var C = window.BWConviteAnim, h = subsElem() + '<p class="ve-nota" style="grid-column:1/-1;margin:0 0 4px">Toque para pôr na agulha, ou arraste até a linha do tempo. Vêm do CRIADOR IA — o mesmo desenho, animado.</p>';
    if (ELSUB === "emo") h += tit("Emojis animados") + EMOJIS.map(function (e) { return cartaoEl("emo:" + e, vv("el:emo:" + e, 120, 120, "sq"), "Emoji " + e); }).join("");
    else if (!C) h += '<p class="ve-nota" style="grid-column:1/-1">Os desenhos do Criador ainda estão carregando…</p>';
    else if (ELSUB === "over") h += tit("Efeitos de tela (overlays)") + Object.keys(C.EFEITOS).map(function (k) { return cartaoEl("cvfx:" + k, vv("el:cvfx:" + k, 120, 120, "sq"), C.EFEITOS[k].nome); }).join("");
    else { var cats = {}, ord = ELSUB === "real" ? ["real"] : ["bicho", "objeto", "adulto", "heroi", "anime"], nomes = {bicho: "Bichinhos", objeto: "Objetos", adulto: "Festa e adulto", heroi: "Super-herói", anime: "Anime", real: "Objetos realistas"};
      Object.keys(C.ITENS).forEach(function (k) { var it = C.ITENS[k], ct = it.foto ? "real" : (it.cat || "objeto"); (cats[ct] = cats[ct] || []).push(k); });
      Object.keys(cats).forEach(function (ct) { if (ord.indexOf(ct) < 0 && ELSUB !== "real" && ct !== "real") ord.push(ct); });
      ord.forEach(function (ct) { if (!cats[ct]) return; h += tit(nomes[ct] || ct) + cats[ct].map(function (k) { return cartaoEl("cv:" + k, vv("el:cv:" + k, 120, 120, "sq"), C.ITENS[k].nome); }).join(""); }); }
    lib.innerHTML = h;
  }
  /* MOTIONS do BW REELS PRO no editor (24/11): mesmas categorias do Reels, desenho próprio em canvas (assets/ve-motions.js) — miniatura feita uma vez */
  function desenharMotionLib(lib, tit) { var MV = window.BWMotionsVE; if (!MV) { lib.innerHTML = '<p class="ve-nota" style="grid-column:1/-1">Os motions ainda estão carregando…</p>'; return; }
    var h = '<p class="ve-nota" style="grid-column:1/-1;margin:0 0 4px">Os textos animados e gráficos do BW REELS PRO. Toque para pôr na agulha ou arraste até a linha do tempo; os textos e a cor mudam em AJUSTES.</p>';
    MV.CATS.forEach(function (ct) { var ls = MV.LISTA.filter(function (m) { return m.cat === ct[0]; }); if (!ls.length) return;
      h += tit(ct[1]) + ls.map(function (m) { return cartaoEl("mo:" + m.id, vv("mo:" + m.id), m.nome); }).join(""); });
    lib.innerHTML = h; }
  var TL_DESC = {cheia: "▢", dupla: "◫", tripla: "▥", quatro: "⊞", diagonal: "◩", janela: "▣"};
  /* miniatura da transição de tela: o motor das TELAS desenha a peça no meio do caminho (azul = take que sai, âmbar = take que entra) */
  function miniTela(k) { if (MINI_CV["tl" + k]) return MINI_CV["tl" + k]; var c = document.createElement("canvas"); c.width = c.height = 72; var x = c.getContext("2d"), sm = 7;
    var A = function () { var g = x.createLinearGradient(0, 0, 72, 72); g.addColorStop(0, "#1d3a6b"); g.addColorStop(1, "#4C8DFF"); x.fillStyle = g; x.fillRect(0, 0, 72, 72); };
    var B = function () { var g = x.createLinearGradient(0, 72, 72, 0); g.addColorStop(0, "#c2410c"); g.addColorStop(1, "#FFB547"); x.fillStyle = g; x.fillRect(0, 0, 72, 72); x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.arc(36, 30, 9, 0, 6.3); x.fill(); x.fillRect(22, 42, 28, 16); };
    try { BWTelas.TRANS[k].f(x, 0.55, 72, 72, A, B, function () { sm = (sm * 16807) % 2147483647; return sm / 2147483647; }, "#ffffff"); } catch (e) { A(); }
    return (MINI_CV["tl" + k] = c.toDataURL()); }
  function desenharTelasLib(lib, tit) {
    var B = window.BWTelas; if (!B) { lib.innerHTML = '<p class="ve-nota" style="grid-column:1/-1">As telas ainda estão carregando…</p>'; return; }
    var h = '<p class="ve-nota ve-legenda" style="grid-column:1/-1;margin:0 0 4px">A ferramenta TELAS EM MOVIMENTO, aqui dentro. <i class="lg a">A</i> take que sai · <i class="lg b">B</i> take que entra. Arraste até a <b>emenda</b> (transição) ou até um <b>take</b> (divisão), ou toque para aplicar no escolhido.</p>';
    h += tit("Transições de tela — as peças levam o take por dentro") + Object.keys(B.TRANS).filter(function (k) { return k !== "corte"; }).map(function (k) { return '<div class="ve-item ve-fx ve-tl" role="button" tabindex="0" data-arr="t:tl:' + esc(k) + '" aria-label="Transição de tela ' + esc(B.TRANS[k].nome) + ' — arraste até a emenda">' + vv("tl:" + k, 120, 120, "tl-mini sq") + '<span>' + esc(B.TRANS[k].nome) + '</span></div>'; }).join("");
    h += tit("Divisões de tela — arraste até o take") + Object.keys(B.LAYOUTS).map(function (k) { return '<div class="ve-item ve-fx ve-tl" role="button" tabindex="0" data-arr="d:' + esc(k) + '" aria-label="Divisão ' + esc(B.LAYOUTS[k].nome) + ' — arraste até um take">' + vv("dv:" + k, 120, 120, "sq") + '<span>' + esc(B.LAYOUTS[k].nome) + '</span></div>'; }).join("");
    h += tit("Pacotes — todas as emendas da camada de uma vez") + Object.keys(B.PACOTES).map(function (k) { return '<div class="ve-item ve-fx ve-tl" role="button" tabindex="0" data-arr="k:' + esc(k) + '" aria-label="Pacote ' + esc(B.PACOTES[k].nome) + ' — arraste até um take da camada">' + vv("pk:" + k, 120, 120, "sq") + '<span>' + esc(B.PACOTES[k].nome) + '</span></div>'; }).join("");
    lib.innerHTML = h;
  }
  /* ===== PRÉVIAS VIVAS (24/11, dono: "com as telas verdes e rodando o efeito fica bem melhor… faça isso em todas… dê vida…
     também com os efeitos IA de textos com pessoas… melhore o jeito de entender"):
     cada cartão mostra o efeito RODANDO, desenhado pelo MESMO código do vídeo — o cv/cx do editor é trocado por um canvas pequeno por um instante.
     A = take que SAI (escuro) · B = take que ENTRA (verde, como na ferramenta TELAS). Leve: um laço só, só os cartões que estão na tela
     (IntersectionObserver), 24 quadros/s (8 com o vídeo tocando, 0 exportando ou com a aba escondida), parado com "reduzir movimento". */
  var VV = {set: [], io: null, raf: 0, last: 0, t0: performance.now(), buf: {}, F: null, calmo: false};
  try { VV.calmo = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function vvSil(x, px, base, h, cor, sway) {   /* silhueta de pessoa (cabeça + ombros), base = pé da tela */
    var hr = h * 0.17, hy = base - h * 0.74, sw = h * 0.42; px += sway || 0;
    x.fillStyle = cor; x.beginPath(); x.moveTo(px - sw, base + 2); x.quadraticCurveTo(px - sw, base - h * 0.42, px - h * 0.16, base - h * 0.47);
    x.lineTo(px - h * 0.07, base - h * 0.55); x.lineTo(px + h * 0.07, base - h * 0.55); x.lineTo(px + h * 0.16, base - h * 0.47); x.quadraticCurveTo(px + sw, base - h * 0.42, px + sw, base + 2); x.closePath(); x.fill();
    x.beginPath(); x.arc(px, hy, hr, 0, 6.2832); x.fill(); }
  function vvQuadro(c1, c2, letra, corSil) { var c = document.createElement("canvas"); c.width = 192; c.height = 120; var x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 192, 120);
    g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 192, 120); vvSil(x, 96, 120, 92, corSil);
    x.font = "900 22px Inter,system-ui,sans-serif"; x.textBaseline = "top"; x.fillStyle = "rgba(255,255,255,.92)"; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 4; x.fillText(letra, 8, 6); return c; }
  function vvCena() { var c = document.createElement("canvas"); c.width = 192; c.height = 120; var x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 120);
    g.addColorStop(0, "#3a7bd5"); g.addColorStop(0.55, "#ffb36b"); g.addColorStop(1, "#ff7a59"); x.fillStyle = g; x.fillRect(0, 0, 192, 120);
    x.fillStyle = "#ffe07a"; x.beginPath(); x.arc(138, 52, 15, 0, 6.2832); x.fill();
    x.fillStyle = "#2f9e5b"; x.beginPath(); x.moveTo(0, 92); x.quadraticCurveTo(60, 62, 120, 90); x.quadraticCurveTo(160, 74, 192, 86); x.lineTo(192, 120); x.lineTo(0, 120); x.fill();
    x.fillStyle = "#1f6e45"; x.beginPath(); x.moveTo(0, 104); x.quadraticCurveTo(90, 86, 192, 108); x.lineTo(192, 120); x.lineTo(0, 120); x.fill();
    [["#ff4d8d", 30, 104], ["#ffd23f", 44, 108], ["#7c5cff", 160, 110], ["#21d4e4", 174, 104]].forEach(function (f) { x.fillStyle = f[0]; x.beginPath(); x.arc(f[1], f[2], 4, 0, 6.2832); x.fill(); });
    vvSil(x, 70, 120, 70, "#1b1530"); return c; }
  /* 24/11 (dono: "quero mais realista e moderno"): fotos de AMOSTRA criadas pela IA da plataforma (pessoas inventadas, sem marca), no bucket público
     "trends/amostras": PALCO (take que sai), APRESENTADOR NO FUNDO VERDE (take que entra — as "telas verdes"; recortado no aparelho para as
     demonstrações de IA) e FESTA AO PÔR DO SOL (efeitos). Sem internet, ficam os desenhos de reserva. Só LÊ — nada é enviado. */
  var AMOSTRA = "https://zdtnetplvdonogmdvarx.supabase.co/storage/v1/object/public/trends/amostras/";
  function vvCarregar() { if (VV.ini) return; VV.ini = 1; VV.img = {}; ["palco", "verde", "cena"].forEach(function (k) { var im = new Image(); if (k !== "verde") im.crossOrigin = "anonymous"; im.decoding = "async";
    im.onload = function () { VV.img[k] = im; if (VV.img.palco && VV.img.verde && VV.img.cena) { VV.F = null; VV.real = true; [].forEach.call(document.querySelectorAll("canvas[data-vivo]"), function (c) { if (c.getClientRects().length) vvPintar(c, VV.calmo ? 1.2 : (performance.now() - VV.t0) / 1000); }); } };
    im.src = k === "verde" ? "icons/robo-bw.webp" : AMOSTRA + k + "-v" + ({ cena: 2 }[k] || 1) + ".webp"; }); }   /* 14/12 (dono): no lugar da pessoa de exemplo entra o ASSISTENTE (o robô da casa), no fundo verde e se mexendo */
  /* o assistente de exemplo: com fundo verde (B · ENTRA) ou recortado (P); balança, flutua e pisca a luz — redesenhado no máximo a cada 50 ms */
  function vvRobo(c, verde, t) { var x = c.getContext("2d"), W = c.width, H = c.height, im = VV.img.verde, ih = H * 0.86, iw = ih * im.naturalWidth / im.naturalHeight, bob = Math.sin(t * 2.2) * H * 0.025, gi = Math.sin(t * 1.3) * 0.045;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    if (verde) { var g = x.createRadialGradient(W / 2, H * 0.45, 4, W / 2, H * 0.45, W * 0.7); g.addColorStop(0, "#2BE25C"); g.addColorStop(1, "#12A83B"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(0,60,20,.28)"; x.beginPath(); x.ellipse(W / 2, H * 0.95, iw * 0.3 * (1 - bob / H * 4), H * 0.03, 0, 0, 7); x.fill(); }
    x.save(); x.translate(W / 2, H * 0.53 + bob); x.rotate(gi); x.drawImage(im, -iw / 2, -ih / 2, iw, ih); x.restore();
    if (verde) vvPilula(x, "B · ENTRA", 8, 8, "#3BFF6A"); return c; }
  function vvRoboNovo(verde) { var c = document.createElement("canvas"); c.width = 384; c.height = 240; return vvRobo(c, verde, 0); }
  function vvCobrir(x, im, W, H, z, dx) { var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(W / iw, H / ih) * (z || 1), w = iw * k, h = ih * k; x.drawImage(im, (W - w) / 2 + (dx || 0), (H - h) / 2, w, h); }
  function vvPilula(x, txt, X, Y, cor, dir) { x.save(); x.font = "800 " + Math.round(Math.max(9, x.canvas.height * 0.085)) + "px Inter,system-ui,sans-serif"; x.textBaseline = "middle"; var w = x.measureText(txt).width + 12, h = Math.round(Math.max(13, x.canvas.height * 0.13)), X0 = dir === "right" ? X - w : X;
    x.fillStyle = cor || "rgba(8,10,16,.62)"; x.beginPath(); if (x.roundRect) x.roundRect(X0, Y, w, h, h / 2); else x.rect(X0, Y, w, h); x.fill(); x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = 1; x.stroke();
    x.fillStyle = cor && /3BFF6A/.test(cor) ? "#06210f" : "#fff"; x.fillText(txt, X0 + 6, Y + h / 2 + 0.5); x.restore(); }
  function vvRecorte(im) { var c = document.createElement("canvas"); c.width = 384; c.height = 240; var x = c.getContext("2d"); vvCobrir(x, im, 384, 240); var d = x.getImageData(0, 0, 384, 240), a = d.data;
    for (var i = 0; i < a.length; i += 4) { var r = a[i], g = a[i + 1], b = a[i + 2], m = Math.max(r, b), k = g - m, al = k <= 22 ? 1 : k >= 70 ? 0 : 1 - (k - 22) / 48; if (g > m) a[i + 1] = Math.min(g, m + 6); a[i + 3] = Math.round(al * 255); }
    x.putImageData(d, 0, 0); return c; }
  function vvReal(im, letra, cor) { var c = document.createElement("canvas"); c.width = 384; c.height = 240; var x = c.getContext("2d"); vvCobrir(x, im, 384, 240); if (letra) vvPilula(x, letra, 8, 8, cor); return c; }
  function vvFontes() { vvCarregar(); if (VV.F) { if (VV.real && !VV.calmo) { var agR = performance.now(); if (agR - (VV.rbT || 0) > 50) { VV.rbT = agR; var tR = (agR - VV.t0) / 1000; vvRobo(VV.F.B, true, tR); vvRobo(VV.F.P, false, tR); } } return VV.F; }
    if (VV.real) return (VV.F = {A: vvReal(VV.img.palco, "A · SAI"), B: vvRoboNovo(true), C: vvReal(VV.img.cena), Pal: vvReal(VV.img.palco), P: vvRoboNovo(false)});
    if (VV.Fb && VV.FbR === !!VV.img.verde) { if (VV.FbR && !VV.calmo) { var agF = performance.now(); if (agF - (VV.rbT || 0) > 50) { VV.rbT = agF; vvRobo(VV.Fb.B, true, (agF - VV.t0) / 1000); } } return VV.Fb; }   /* 14/12: os quadros de reserva eram refeitos a cada chamada (um canvas novo por cartão, por quadro) */
    VV.FbR = !!VV.img.verde; return (VV.Fb = {A: vvQuadro("#2a3346", "#080b12", "A", "rgba(255,255,255,.28)"), B: VV.FbR ? vvRoboNovo(true) : vvQuadro("#3BFF6A", "#0d8a33", "B", "rgba(255,255,255,.55)"), C: vvCena()}); }
  function vvMini(canvas, fn) { var a = cv, b = cx, e1 = EF, e2 = EF2, tb = TLB; cv = canvas; cx = canvas.getContext("2d"); EF = VV.buf.ef || null; EF2 = VV.buf.ef2 || null; TLB = VV.buf.tlb || (VV.buf.tlb = []);
    try { cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; cx.filter = "none"; fn(canvas.width, canvas.height); } catch (er) {}
    finally { VV.buf.ef = EF; VV.buf.ef2 = EF2; cv = a; cx = b; EF = e1; EF2 = e2; TLB = tb; } }
  function vvFundo(x, W, H, c1, c2) { var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, c1 || "#1b2231"); g.addColorStop(1, c2 || "#2b2346"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  function vvCiclo(t, L, ini, dur) { var r = t % L; return lim((r - ini) / dur, 0, 1); }
  function vvRotulo(x, txt, X, Y, alinhar) { var h = Math.round(Math.max(13, x.canvas.height * 0.13)); vvPilula(x, txt, X, Y < 0 || Y > x.canvas.height / 2 ? x.canvas.height - h - 5 : Y, null, alinhar); }
  /* cena da PESSOA (demonstração das ferramentas de IA): fundo com luzes, pessoa, texto que passa atrás ou na frente, contorno de luz */
  function vvPessoa(W, H, t, o) { var x = cx, sway = Math.sin(t * 1.3) * W * 0.015, bg = VV.buf.pbg = tela2(VV.buf.pbg, W, H), b = bg.getContext("2d"), F = vvFontes();
    b.globalCompositeOperation = "source-over"; b.globalAlpha = 1;
    if (VV.real) return vvPessoaReal(W, H, t, o, F, bg, b);
    vvFundo(b, W, H, "#2a1f4d", "#0e2a44"); b.fillStyle = "rgba(255,210,120,.22)"; b.fillRect(W * 0.08, H * 0.12, W * 0.2, H * 0.5);
    for (var i = 0; i < 9; i++) { var bx = ((sem(i) * W + t * 9 * (0.6 + sem(i + 2))) % (W + 30)) - 15, by = H * (0.12 + sem(i + 5) * 0.55), br = 5 + sem(i + 7) * 10;
      b.globalAlpha = 0.55; b.fillStyle = ["#ff6fa5", "#ffd23f", "#21d4e4", "#7c5cff"][i % 4]; b.beginPath(); b.arc(bx, by, br, 0, 6.2832); b.fill(); } b.globalAlpha = 1;
    var fd = o.fundo || "";
    if (fd === "desfoque") { var sm = VV.buf.psm = tela2(VV.buf.psm, Math.max(4, Math.round(W / 8)), Math.max(4, Math.round(H / 8))); sm.getContext("2d").drawImage(bg, 0, 0, sm.width, sm.height); b.imageSmoothingEnabled = true; b.drawImage(sm, 0, 0, W, H); }
    else if (fd === "pb") { b.globalCompositeOperation = "saturation"; b.fillStyle = "#808080"; b.fillRect(0, 0, W, H); b.globalCompositeOperation = "source-over"; }
    else if (fd === "escuro") { b.fillStyle = "rgba(0,0,0,.62)"; b.fillRect(0, 0, W, H); } else if (fd === "claro") { b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(0, 0, W, H); }
    else if (fd === "cor") { b.fillStyle = o.fundoCor || "#111318"; b.fillRect(0, 0, W, H); }
    else if (fd === "sem") { var q = Math.max(6, Math.round(H / 10)); for (var yy = 0; yy < H; yy += q) for (var xx = 0; xx < W; xx += q) { b.fillStyle = ((xx + yy) / q) % 2 ? "#cfd3da" : "#f2f3f6"; b.fillRect(xx, yy, q, q); } }
    x.drawImage(bg, 0, 0);
    var texto = function () { if (!o.texto) return; x.save(); var px = Math.round(H * 0.22); x.font = "900 " + px + "px Montserrat,Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillStyle = "#FFD23F"; x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 4; x.fillText(o.texto, W / 2 + Math.sin(t * 0.9) * W * 0.22, H * 0.4); x.restore(); };
    if (o.anel) { o.anel.ini = 0; o.anel.dur = 99; desenharTexto(o.anel, t, "tras"); }
    if (o.frente && !o.textoNaFrente) texto();
    var px0 = W / 2, base = H, alt = H * (o.anel ? 0.82 : 0.86);
    if (o.subir != null) { var c2 = o.subir; desenharTexto(c2, t); }
    if (o.contorno) { x.save(); x.shadowColor = o.corCont || "#7C5CFF"; x.shadowBlur = Math.max(6, H * 0.08); vvSil(x, px0, base, alt, o.corCont || "#7C5CFF", sway); vvSil(x, px0, base, alt, o.corCont || "#7C5CFF", sway); x.restore(); }
    x.save(); var gp = x.createLinearGradient(0, H * 0.3, 0, H); gp.addColorStop(0, "#3d5aa8"); gp.addColorStop(1, "#1d2b57"); vvSil(x, px0, base, alt, gp, sway);
    x.fillStyle = "#e2b48d"; x.beginPath(); x.arc(px0 + sway, base - alt * 0.74, alt * 0.155, 0, 6.2832); x.fill();
    x.fillStyle = "#2a1a12"; x.beginPath(); x.arc(px0 + sway, base - alt * 0.77, alt * 0.162, Math.PI * 1.02, Math.PI * 1.98); x.fill(); x.restore();
    if (o.anel) desenharTexto(o.anel, t, "frente");
    if (!o.frente || o.textoNaFrente) texto(); }
  /* versão realista: palco de evento atrás + apresentador recortado do fundo verde (o mesmo recorte que o app faz com a pessoa do take) */
  function vvPessoaReal(W, H, t, o, F, bg, b) { var x = cx, z = 1.06 + 0.03 * Math.sin(t * 0.5);
    vvCobrir(b, F.Pal, W, H, z, Math.sin(t * 0.4) * W * 0.02); var fd = o.fundo || "";
    if (fd === "desfoque") { var sm = VV.buf.psm = tela2(VV.buf.psm, Math.max(4, Math.round(W / 9)), Math.max(4, Math.round(H / 9))); sm.getContext("2d").drawImage(bg, 0, 0, sm.width, sm.height); b.imageSmoothingEnabled = true; b.drawImage(sm, 0, 0, W, H); }
    else if (fd === "pb") { b.globalCompositeOperation = "saturation"; b.fillStyle = "#808080"; b.fillRect(0, 0, W, H); b.globalCompositeOperation = "source-over"; }
    else if (fd === "escuro") { b.fillStyle = "rgba(0,0,0,.62)"; b.fillRect(0, 0, W, H); } else if (fd === "claro") { b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(0, 0, W, H); }
    else if (fd === "cor") { b.fillStyle = o.fundoCor || "#111318"; b.fillRect(0, 0, W, H); }
    else if (fd === "sem") { var q = Math.max(6, Math.round(H / 10)); for (var yy = 0; yy < H; yy += q) for (var xx = 0; xx < W; xx += q) { b.fillStyle = ((xx + yy) / q) % 2 ? "#cfd3da" : "#f2f3f6"; b.fillRect(xx, yy, q, q); } }
    x.drawImage(bg, 0, 0);
    var texto = function () { if (!o.texto) return; x.save(); var px = Math.round(H * 0.24); x.font = "900 " + px + "px Montserrat,Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
      var g = x.createLinearGradient(0, H * 0.3, 0, H * 0.5); g.addColorStop(0, "#FFE27A"); g.addColorStop(1, "#FFB547"); x.fillStyle = g; x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = px * 0.25; x.shadowOffsetY = px * 0.06;
      x.fillText(o.texto, W / 2 + Math.sin(t * 0.9) * W * 0.24, H * 0.42); x.restore(); };
    if (o.anel) { o.anel.ini = 0; o.anel.dur = 99; desenharTexto(o.anel, t, "tras"); }
    if (o.frente && !o.textoNaFrente) texto();
    if (o.subir != null) desenharTexto(o.subir, t);
    var zz = 1 + 0.012 * Math.sin(t * 1.6), pessoa = function () { x.save(); x.translate(W / 2, H); x.scale(zz, zz); x.translate(-W / 2, -H); vvCobrir(x, F.P, W, H, 1, Math.sin(t * 1.3) * W * 0.01); x.restore(); };
    if (o.contorno) { x.save(); x.shadowColor = o.corCont || "#7C5CFF"; x.shadowBlur = Math.max(8, H * 0.09); pessoa(); pessoa(); x.restore(); }
    pessoa();
    if (o.anel) desenharTexto(o.anel, t, "frente");
    if (!o.frente || o.textoNaFrente) texto(); }
  /* um quadro de cada tipo de prévia: spec = "tipo:chave" */
  function vvPintar(canvas, t) { var spec = canvas.getAttribute("data-vivo") || "", i = spec.indexOf(":"), tp = spec.slice(0, i), k = spec.slice(i + 1), F = vvFontes();
    vvMini(canvas, function (W, H) { var x = cx; x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
      var A = function () { x.drawImage(F.A, 0, 0, W, H); }, B = function () { x.drawImage(F.B, 0, 0, W, H); }, rs = 7, rnd = function () { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
      if (tp === "tl" || (tp === "tr" && k.indexOf("tl:") === 0)) { var kk = tp === "tl" ? k : k.slice(3), p = vvCiclo(t, 2.2, 0.45, 1.2); if (p <= 0) { A(); if (!VV.real) vvRotulo(x, "SAI", 4, H - 16); return; } if (p >= 1) { B(); if (!VV.real) vvRotulo(x, "ENTRA", 4, H - 16); return; }
        x.save(); BWTelas.TRANS[kk].f(x, p, W, H, A, B, rnd, null); x.restore(); return; }
      if (tp === "tr") { var p2 = vvCiclo(t, 2.2, 0.45, 1.1), mt = modsTrans(k, p2), cA = {ini: 0, dur: 99}, cB = {ini: 0, dur: 99};
        if (p2 <= 0) { A(); if (!VV.real) vvRotulo(x, "SAI", 4, H - 16); return; } if (p2 >= 1) { B(); if (!VV.real) vvRotulo(x, "ENTRA", 4, H - 16); return; }
        desenharMidia(F.A, 192, 120, cA, 1, mt.A); desenharMidia(F.B, 192, 120, cB, 1, mt.B);
        if (mt.cor && mt.corA > 0) { x.globalAlpha = lim(mt.corA, 0, 1); x.fillStyle = mt.cor; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } return; }
      if (tp === "dv") { var r = t % 2.8, c = {ini: 0, dur: 99, tela: {lay: k}}; if (k === "cheia" || !window.BWTelas) { var z = 1 + 0.06 * Math.sin(t * 1.4); x.save(); x.translate(W / 2, H / 2); x.scale(z, z); x.translate(-W / 2, -H / 2); B(); x.restore(); return; }
        desenharTela({el: F.B, w: 192, h: 120}, c, r); return; }
      if (tp === "pk") { var pac = window.BWTelas && BWTelas.PACOTES[k]; if (!pac) return; var seg = 1.5, n = pac.lista.length, j = Math.floor(t / seg) % n, pp = lim(((t % seg) - 0.3) / 0.9, 0, 1), tk = BWTelas.TRANS[pac.lista[j]];
        var ida = j % 2 === 0; if (!tk) return; x.save(); tk.f(x, pp, W, H, ida ? A : B, ida ? B : A, rnd, null); x.restore(); vvRotulo(x, (j + 1) + "/" + n + " " + tk.nome, 4, H - 16); return; }
      if (tp === "ef" || tp === "fm") { var pan = Math.sin(t * 0.6) * 4, base0 = {ini: 0, dur: 99, x: pan, esc: 108};
        if (tp === "fm") { var D = 3, rr = t % (D + 0.6), cm = {ini: 0, dur: D, x: pan, esc: 108}; fxModelo(cm, FX_MODELOS[+k]); desenharMidia(F.C, 192, 120, cm, Math.min(rr, D));
          x.fillStyle = "rgba(0,0,0,.5)"; x.fillRect(0, H - 4, W, 4); x.fillStyle = "#21D4E4"; x.fillRect(0, H - 4, W * Math.min(1, rr / D), 4); return; }
        var s = 0.5 + 0.36 * Math.sin(t * 1.3); desenharMidia(F.C, 192, 120, base0, t);
        desenharMidia(F.C, 192, 120, {ini: 0, dur: 99, x: pan, esc: 108, efeito: k, efInt: 100}, t, {recorte: function (q, w, h) { q.rect(w * s, 0, w * (1 - s) + 1, h); }});
        x.fillStyle = "#fff"; x.fillRect(Math.round(W * s) - 1, 0, 2, H); vvRotulo(x, "ANTES", 3, 3); vvRotulo(x, "DEPOIS", W - 3, 3, "right"); return; }
      if (tp === "tx" || tp === "an") { var pre = tp === "tx" ? (TEXTOS.filter(function (q) { return q[0] === k; })[0] || [0, 0, {}])[2] : {txt: k === "letreiro" ? "NOVIDADE · NOVIDADE ·" : k === "maquina" ? "Digitando…" : k === "anel" ? "SEU NOME · SEU NOME ·" : "TEXTO", tam: 9, anima: k, cor: "#FFD23F"},
          L2 = 3.4, ct = Object.assign({ini: 0, dur: L2 - 0.2, fin: 0.35, fout: 0.3}, pre); ct.txt = String(pre.txt || "Texto").replace(/\\n/g, "\n"); if (tp === "an") ct.tam = k === "anel" ? 8 : 12; if (ct.anima === "anel") { ct.y = 16; ct.raio = 34; } var tt = t % L2;
        if (ct.anima === "anel" || (tp === "an" && ct.anima === "subir")) { vvPessoa(W, H, tt, ct.anima === "anel" ? {anel: ct} : {subir: ct}); vvRotulo(x, "🧠 COM A PESSOA", 3, 3); return; }
        if (VV.real) { vvCobrir(x, F.C, W, H, 1.08, Math.sin(t * 0.5) * W * 0.03); x.fillStyle = "rgba(6,8,14,.42)"; x.fillRect(0, 0, W, H); } else { vvFundo(x, W, H, "#1d2740", "#3a2a4a"); x.globalAlpha = 0.35; x.drawImage(F.C, -10 + Math.sin(t * 0.8) * 10, 0, W + 20, H); x.globalAlpha = 1; } desenharTexto(ct, tt); return; }
      if (tp === "mo") { var mv = window.BWMotionsVE && BWMotionsVE.POR[k]; if (!mv) return; if (VV.real) { vvCobrir(x, F.Pal, W, H, 1.1, Math.sin(t * 0.4) * W * 0.03); x.fillStyle = "rgba(6,8,14,.66)"; x.fillRect(0, 0, W, H); } else vvFundo(x, W, H); var Lm = mv.dur + 0.8, cmv = {el: "mo:" + k, ini: 0, dur: mv.dur, x: 0, y: (mv.y || 0) * 50, esc: 82, mo: BWMotionsVE.padrao(k), cor: "#FFC24A"};
        desenharElemento(cmv, Math.min(t % Lm, mv.dur - 0.01)); return; }
      if (tp === "el") { if (VV.real && k.indexOf("cvfx:") !== 0) { vvCobrir(x, F.Pal, W, H, 1.15, Math.sin(t * 0.4) * W * 0.03); x.fillStyle = "rgba(6,8,14,.6)"; x.fillRect(0, 0, W, H); } else { var g = x.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, Math.max(W, H) * 0.7); g.addColorStop(0, "#2b2346"); g.addColorStop(1, "#0c0f18"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
        var sobe = /^(fogo|fumaca|coracoes|bolhas)$/.test(k), ce = {el: k, ini: 0, dur: 999, x: 0, y: sobe ? 26 : 0, esc: k.indexOf("cv:") === 0 ? 230 : k.indexOf("emo:") === 0 ? 260 : 240};
        desenharElemento(ce, t % 60); return; }
      if (tp === "ia") { var c0 = sel(), ia = (c0 && c0.ia) || {}, o;
        if (k === "atual") o = {fundo: ia.fundo, frente: !!ia.frente, contorno: !!ia.contorno, corCont: ia.contornoCor, fundoCor: ia.fundoCor, texto: "SEU TEXTO"};
        else if (k === "demo") { var fase = Math.floor(t / 3) % 3; o = fase === 0 ? {frente: true, texto: "SEU TEXTO"} : fase === 1 ? {anel: {txt: "SEU NOME · SEU NOME ·", tam: 8, y: 16, raio: 34, cor: "#FFD23F", anima: "anel"}} : {fundo: "desfoque", contorno: true}; }
        else if (k.indexOf("f=") === 0) o = {fundo: k.slice(2), fundoCor: ia.fundoCor};
        else if (k.indexOf("p=") === 0) o = {frente: k.slice(2) === "1", texto: "TEXTO"};
        else if (k.indexOf("c=") === 0) o = {contorno: k.slice(2) === "1", corCont: ia.contornoCor, fundo: "escuro"};
        else if (k.indexOf("t=") === 0) o = {frente: true, textoNaFrente: k.slice(2) === "1", texto: "TEXTO"};
        vvPessoa(W, H, t, o || {}); return; }
    }); }
  function vvLaco(agora) { VV.raf = 0; VV.set = VV.set.filter(function (c) { return c.isConnected; }); if (!VV.set.length) return; VV.raf = requestAnimationFrame(vvLaco);
    if (document.hidden || GRAV || TOCANDO) return; if (!CEL && agora - (VV.perto || 0) > 6000) return;   /* 14/12 (dono: "achei um pouco pesado"): no PC as prévias só animam enquanto o mouse anda pela biblioteca/ajustes; editando a linha do tempo elas param */ var fps = 20;   /* 28/11: no play as prévias da biblioteca param (o play é o assunto) */ if (agora - VV.last < 1000 / fps) return; VV.last = agora; var t = (agora - VV.t0) / 1000;
    VV.set.forEach(function (c) { vvPintar(c, t + (+c.getAttribute("data-fase") || 0)); }); }
  function ligarVivos(raiz) { if (!raiz) return; var cs = raiz.querySelectorAll("canvas[data-vivo]:not([data-ligado])"); if (!cs.length) return;
    if (!VV.io && "IntersectionObserver" in window) VV.io = new IntersectionObserver(function (es) { es.forEach(function (e) { var c = e.target, i = VV.set.indexOf(c);
      if (e.isIntersecting) { vvPintar(c, VV.calmo ? 1.2 : (performance.now() - VV.t0) / 1000); if (!VV.calmo && i < 0) { VV.set.push(c); if (!VV.raf) VV.raf = requestAnimationFrame(vvLaco); } } else if (i >= 0) VV.set.splice(i, 1); }); }, {rootMargin: "60px"});
    [].forEach.call(cs, function (c, n) { c.setAttribute("data-ligado", "1"); if (!c.hasAttribute("data-fase")) c.setAttribute("data-fase", String((n % 4) * 0.55 + (n % 3) * 0.17)); if (VV.io) VV.io.observe(c); else vvPintar(c, 1.2); }); }
  function vv(spec, w, h, cls) { return '<canvas class="vv' + (cls ? " " + cls : "") + '" data-vivo="' + esc(spec) + '" width="' + (w || 192) + '" height="' + (h || 120) + '" aria-hidden="true"></canvas>'; }
  var _dLib = desenharLib; desenharLib = function () { _dLib.apply(this, arguments); ligarVivos($("veLib")); };
  var _dProp = desenharProp; desenharProp = function () { _dProp.apply(this, arguments); ligarVivos($("vePropCorpo")); };
  VV.perto = performance.now(); ["pointermove", "pointerdown", "wheel", "keydown", "focusin"].forEach(function (ev) { document.addEventListener(ev, function (e) { var a = e.target; if (a && a.closest && a.closest("#veMidia,#veProp,#vePropCorpo,.ve-jan,#vaSheet")) VV.perto = performance.now(); }, {passive: true, capture: true}); });
  window.__veVivo = {pintar: vvPintar, ligar: ligarVivos, ativos: function () { return VV.set.length; }};
  function somCartao(x, i) { var on = (SP || {}).i === i; return '<div class="ve-item ve-sm' + (on ? " ouvindo" : "") + '" role="button" tabindex="0" data-som="' + i + '" aria-label="Ouvir ' + x[1] + '"><span class="mini eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><button type="button" class="ve-so ouvir' + (on ? " on" : "") + '" data-somouvir="' + i + '" title="Ouvir antes" aria-label="Ouvir ' + x[1] + '">' + (on ? "■" : "🔊") + '</button><button type="button" class="ve-so add" data-somadd="' + i + '" title="Pôr na linha do tempo" aria-label="Pôr ' + x[1] + ' na linha do tempo">＋</button><span>' + (x[0] === "sfx" ? "" : "🎼 ") + x[1] + '</span></div>'; }
  /* 06/12: prévia do som na biblioteca — toca sem pôr na linha do tempo; o arquivo fica guardado para o ＋ não refazer */
  var SP = {a: null, u: null, b: null, i: -1, cache: {}, vez: 0};
  function spCalar() { SP.vez++; if (SP.a) { try { SP.a.pause(); } catch (e) {} } if (SP.u) { try { URL.revokeObjectURL(SP.u); } catch (e) {} } document.querySelectorAll(".ve-sm.ouvindo").forEach(function (c) { c.classList.remove("ouvindo"); var b = c.querySelector("[data-somouvir]"); if (b) { b.textContent = "🔊"; b.classList.remove("on"); } }); SP.a = null; SP.u = null; SP.b = null; SP.i = -1; }
  async function somBlob(i) { var s = SONS[i]; if (!SP.cache[i]) SP.cache[i] = await sintetizar(s[1], s[2]); return SP.cache[i]; }
  async function somOuvir(i, b) { var era = SP.i === i; spCalar(); if (era) return; var vez = SP.vez, card = b.closest(".ve-sm"); SP.i = i; SP.b = b; b.classList.add("on"); b.textContent = "…"; if (card) card.classList.add("ouvindo");
    try { if (TOCANDO) parar(); } catch (e) {}
    var bl; try { bl = await somBlob(i); } catch (er) { if (vez === SP.vez) { spCalar(); aviso("✕ Sem internet para baixar o som", 1); } return; }
    if (vez !== SP.vez) return; SP.u = URL.createObjectURL(bl); SP.a = new Audio(SP.u); SP.a.onended = function () { if (vez === SP.vez) spCalar(); }; b.textContent = "■";
    try { await SP.a.play(); } catch (er) { if (vez === SP.vez) { spCalar(); aviso("Não consegui tocar este som.", true); } } }
  function porTextoPronto(k) { var t = TEXTOS.filter(function (x) { return x[0] === k; })[0]; if (!t) return; var c = addTexto({}); Object.keys(t[2]).forEach(function (p) { c[p] = t[2][p]; }); c.txt = String(t[2].txt).replace(/\\n/g, "\n"); tudo(); aviso("✓ Texto “" + t[1] + "” na agulha"); return c; }
  function desenharTL() { botoesES();
    var fim = Math.max(total() + 8, 20), larg = Math.ceil(fim * PPS), passoR = PPS >= 90 ? 1 : PPS >= 40 ? 2 : 5, h = '<div class="ve-regua" id="veRegua" style="width:' + larg + 'px">';
    for (var s = 0; s <= fim; s += passoR) h += '<i style="left:' + (s * PPS) + 'px">' + (s >= 60 ? Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60 : s + "s") + '</i>';
    (P.marcas || []).forEach(function (m) { h += '<b class="ve-marca" style="left:' + (m * PPS) + 'px" title="Marcador (M tira)">◆</b>'; });
    if (P.entra != null) h += '<b class="ve-es" style="left:' + (P.entra * PPS) + 'px" title="Entrada (I)">⟦</b>'; if (P.sai != null) h += '<b class="ve-es" style="left:' + (P.sai * PPS) + 'px" title="Saída (O)">⟧</b>';
    if (P.entra != null && P.sai != null && P.sai > P.entra) h += '<u class="ve-faixa-es" style="left:' + (P.entra * PPS) + 'px;width:' + ((P.sai - P.entra) * PPS) + 'px"></u>';
    P.clips.forEach(function (c) { var el = c.tipo === "elemento"; if ((!el && !c.orig) || fora(c)) return; var k = !el || RC[c.id] ? "g" : MOLEVE ? "y" : "r";   /* 14/12: barra de render, como no Premiere */
      h += '<s class="ve-rb ' + k + '" style="left:' + (c.ini * PPS) + 'px;width:' + Math.max(3, c.dur * PPS) + 'px" title="' + (k === "g" ? "Renderizado: toca leve" : k === "y" ? "Sem render: toca em qualidade leve" : "Sem render: pode pesar no play") + '"></s>'; });
    h += "</div>";
    var TRILHAS = trilhas(); TRILHAS.forEach(function (tr) { var at = altTr(tr[0]); h += '<div class="ve-faixa' + (vaziaTr(tr[0]) ? " vazia" : "") + (trMuda(tr[0]) ? " muda" : "") + (trOculta(tr[0]) ? " oculta" : "") + (at < 34 ? " baixa" : "") + '" data-trilha="' + tr[0] + '" style="width:' + larg + 'px;height:' + at + 'px">' + P.clips.filter(function (c) { return c.trilha === tr[0]; }).map(function (c) { var m = MID[c.mid], nome = c.tipo === "texto" ? String(c.txt || "Texto").split("\n")[0] : c.tipo === "elemento" ? (ELEMENTOS[c.el] || "Elemento") + (c.rastro ? " · ⌖" : "") : m ? m.nome : "arquivo que falta", mini = m && (m.tipo === "imagem" ? m.url : m.capa);
        return '<div class="ve-clip' + (c.id === SEL ? " on" : "") + (GRUPO.length > 1 && GRUPO.indexOf(c.id) >= 0 ? " multi" : "") + '" data-clip="' + c.id + '" style="--c:' + tr[2] + (fora(c) ? ";opacity:.35;filter:grayscale(1)" : "") + (mini && c.tipo !== "audio" ? ";--mini:url(" + mini + ")" : "") + ';left:' + (c.ini * PPS) + 'px;width:' + Math.max(18, c.dur * PPS) + 'px" title="' + esc(nome) + '"><i class="al e" data-al="e"></i>' + (mini ? '<img alt="" src="' + mini + '">' : "") + '<span>' + (c.trava ? "🔒 " : "") + (c.tipo === "texto" ? "T · " : c.tipo === "audio" ? "♪ " : "") + esc(nome) + '</span>' + (vel(c) !== 1 ? '<b class="bd">' + String(vel(c)).replace(".", ",") + '×</b>' : "") + (c.efeito && EFEITOS[c.efeito] ? '<b class="bd" title="Efeito: ' + esc(EFEITOS[c.efeito]) + '">✦ ' + esc(EFEITOS[c.efeito]) + '</b>' : "") + (c.grade && window.BWCor && BWCor.ativo(c.grade) ? '<b class="bd" title="Cor ajustada">🎨</b>' : "") + (c.ia && window.BWMascara && BWMascara.tem(c.mid) ? '<b class="bd" title="Pessoa analisada (IA)">🧠</b>' : "") + (c.anima ? '<b class="bd" title="Texto com movimento">✦</b>' : "") + (c.tipo === "elemento" && RC[c.id] ? '<b class="bd" title="Renderizado: o play só cola a imagem pronta">⚡ pronto</b>' : "") + (c.orig ? '<b class="bd" title="Item renderizado e substituído por vídeo — botão direito restaura o original">⚡ vídeo</b>' : "") + ondaHtml(c, m) + (c.bat ? batTL(c).map(function (t) { return '<i class="ve-bat" style="left:' + Math.round((t - c.ini) * PPS) + 'px"></i>'; }).join("") : "") + '<i class="al d" data-al="d"></i>' + (transDe(c) && anteriorDe(c) ? '<i class="tr" title="Transição: ' + esc(TRANS[c.trans.tipo]) + " · " + String(Math.round(transDe(c) * 10) / 10).replace(".", ",") + ' s" style="width:' + Math.max(10, transDe(c) * PPS) + 'px"><i class="trp" data-trp="' + c.id + '" title="Arraste para mudar o tempo da transição"></i></i>' : "") + '</div>'; }).join("") + juntas(tr[0]) + "</div>"; });
    h += '<div class="ve-agulha" id="veAgulha" style="left:' + (T * PPS) + 'px"></div><i class="ve-lamina" id="veLamina" hidden></i>';
    $("veFaixas").innerHTML = h; $("veFaixas").style.width = larg + "px";
    $("veRot").innerHTML = "<div>TEMPO</div>" + TRILHAS.map(function (tr) { return '<div' + (vaziaTr(tr[0]) ? ' class="vazia"' : "") + ' data-rot="' + tr[0] + '" style="--c:' + tr[2] + ';height:' + altTr(tr[0]) + 'px" title="Alt + rodinha do mouse em cima da camada: mais alta ou mais baixa"><span>' + tr[1] + '</span>' + (fam(tr[0]) !== "t" ? '<button type="button" class="ve-mute' + (trMuda(tr[0]) ? " on" : "") + '" data-mute="' + tr[0] + '" aria-pressed="' + trMuda(tr[0]) + '" title="' + (trMuda(tr[0]) ? "Camada sem som — toque para voltar o som" : "Tirar o som desta camada") + '" aria-label="' + (trMuda(tr[0]) ? "Voltar o som da camada " : "Tirar o som da camada ") + tr[1] + '">' + (trMuda(tr[0]) ? "🔇" : "🔊") + "</button>" : "") + '<button type="button" class="ve-mute ve-olho' + (trOculta(tr[0]) ? " on" : "") + '" data-olho="' + tr[0] + '" aria-pressed="' + trOculta(tr[0]) + '" title="' + (trOculta(tr[0]) ? "Camada escondida — toque para mostrar" : "Esconder esta camada (não sai no vídeo)") + '" aria-label="' + (trOculta(tr[0]) ? "Mostrar a camada " : "Esconder a camada ") + tr[1] + '">' + (trOculta(tr[0]) ? "🙈" : "👁") + "</button></div>"; }).join("");
  }
  /* EMENDAS: ◆ entre dois takes encostados na mesma camada. Com transição = ◆ cheio com o nome (arrastar muda o tempo, tocar troca);
     sem transição = ◇ discreto (tocar escolhe uma; soltar uma transição aqui aplica). */
  function juntas(tr) { if (fam(tr) !== "v") return ""; return P.clips.filter(function (c) { return c.trilha === tr && anteriorDe(c); }).map(function (c) { var td = transDe(c);
    return '<i class="ve-junta' + (td ? " com" : "") + '" data-junta="' + c.id + '" style="left:' + (c.ini * PPS) + 'px' + (td ? ";--jw:" + Math.max(28, Math.round(td * PPS)) + "px" : "") + '" role="button" tabindex="0" aria-label="' + (td ? "Transição " + esc(TRANS[c.trans.tipo]) + " — arraste para mudar o tempo" : "Emenda sem transição") + '" title="' + (td ? esc(TRANS[c.trans.tipo]) + " · " + String(Math.round(td * 10) / 10).replace(".", ",") + " s — arraste para os lados para mudar o tempo; toque para trocar" : "Emenda — toque para escolher uma transição ou solte uma aqui") + '">' + (td ? "<b>" + esc(TRANS[c.trans.tipo]) + "</b>" : "") + '</i>'; }).join(""); }
  /* 22/11 10:05 (dono): a transição vai na EMENDA onde está a agulha (entre dois takes). Tolerância: ~14 px da tela ou 0,12 s */
  function emendaNaAgulha() { var tol = Math.max(0.12, 14 / PPS), m = null, md = 1e9; P.clips.forEach(function (c) { if (famDoClip(c) !== "v" || c.tipo === "texto" || c.tipo === "audio" || !anteriorDe(c)) return; var d = Math.abs(T - c.ini) + (c.trilha === "v1" ? 0 : 0.001); if (d <= tol && d < md) { md = d; m = c; } }); return m; }
  function marcarEmenda() { var fx = $("veFaixas"); if (!fx) return; var e = emendaNaAgulha(), id = e ? e.id : ""; fx.querySelectorAll(".ve-junta").forEach(function (j) { j.classList.toggle("agulha", j.dataset.junta === id); }); document.documentElement.classList.toggle("ve-na-emenda", !!e); }
  function aplicarFx(c, kind, k, semAviso) { if (kind === "j") return ajpAplicar(c, k); if (!c) { aviso("Escolha um take na linha do tempo (ou arraste até ele).", true); return false; }
    if (kind === "d") { if (c.tipo !== "video" && c.tipo !== "imagem") { aviso("Divisão de tela é para vídeo e imagem.", true); return false; }
      c.tela = k === "cheia" ? null : Object.assign({}, c.tela || {}, {lay: k}); SEL = c.id; tudo(); marcar(c.id); if (!semAviso) aviso(k === "cheia" ? "▢ Tela cheia de novo" : "▦ " + BWTelas.LAYOUTS[k].nome + " no take"); return true; }
    if (kind === "k") { var pac = window.BWTelas && BWTelas.PACOTES[k]; if (!pac) return false; var lst = P.clips.filter(function (x) { return x.trilha === c.trilha && (x.tipo === "video" || x.tipo === "imagem") && anteriorDe(x); }).sort(function (a, b) { return a.ini - b.ini; });
      if (!lst.length) { aviso("Encoste os takes um no fim do outro (mesma camada) para ter emendas.", true); return false; }
      lst.forEach(function (x, i) { x.trans = {tipo: "tl:" + pac.lista[i % pac.lista.length], dur: (x.trans && x.trans.dur) || 0.6}; }); SEL = c.id; tudo(); marcar(c.id); aviso("🎞 Pacote “" + pac.nome + "” em " + lst.length + " emenda(s)"); return true; }
    if (kind === "f") { var fmx = FX_MODELOS[+k]; if (!fmx) return false; if (c.tipo !== "video" && c.tipo !== "imagem") { aviso("Efeito é para vídeo e imagem.", true); return false; } fxModelo(c, fmx); SEL = c.id; tudo(); marcar(c.id); if (!semAviso) aviso("✦ " + fmx.n + " no take"); setTimeout(function () { abrirGrupo("ve-efeito"); }, 60); return true; }
    if (kind === "t") { if (c.tipo === "texto" || c.tipo === "audio") { aviso("Transição é para vídeo e imagem.", true); return false; } c.trans = {tipo: k, dur: (c.trans && c.trans.dur) || 0.6}; }
    else { if (c.tipo !== "video" && c.tipo !== "imagem") { aviso("Efeito é para vídeo e imagem.", true); return false; } c.efeito = k; if (c.efInt == null) c.efInt = 85; }
    SEL = c.id; tudo(); marcar(c.id); if (!semAviso) aviso(kind === "t" ? "◧ Transição “" + TRANS[k] + "”" + (anteriorDe(c) ? " na emenda — arraste o ◆ para mudar o tempo." : " — encoste este take no fim de outro para ela aparecer.") : "✦ Efeito “" + EFEITOS[k] + "” no take."); return true; }
  function marcar(id) { var el = $("veFaixas").querySelector('[data-clip="' + id + '"]'); if (!el) return; el.classList.remove("marcado"); void el.offsetWidth; el.classList.add("marcado"); setTimeout(function () { el.classList.remove("marcado"); }, 1300); }
  /* 24/11 (dono): tocar numa transição JÁ APLICADA não abre a lista de transições — abre o que se faz com ELA (ver, tempo, trocar, usar em todas, excluir).
     Emenda sem transição (◇) continua abrindo a lista para escolher. */
  function transPrevia(c) { if (!c) return; SEL = c.id; tudo(); marcar(c.id); if (window.VEApp && VEApp.ligado) { VEApp.abrir("g:trans"); return; } abrirGrupo("ve-trans"); }
  function menuTrans(c, x, y) { if (!window.BWFerr) return;
    /* 18/12 (dono: "retire a forma simples e deixa a com preview exclusiva"): trocar/escolher abre sempre as transições COM PRÉVIA, nunca a lista só de nomes */
    if (!c.trans || !TRANS[c.trans.tipo]) { transPrevia(c); return; }
    var d = +c.trans.dur || 0.6, f = function (v) { return String(Math.round(v * 10) / 10).replace(".", ","); }, poe = function (v) { c.trans.dur = lim(Math.round(v * 10) / 10, 0.1, 5); tudo(); marcar(c.id); aviso("⏱ Transição com " + f(c.trans.dur) + " s"); };
    BWFerr.menu(x, y, [
      {icone: "▶", rot: "Ver a transição", fn: function () { verTransicao(c); }},
      {icone: "⏱", rot: "Tempo (" + f(d) + " s)", sub: [0.2, 0.3, 0.5, 0.6, 0.8, 1, 1.5, 2].map(function (v) { return {rot: f(v) + " s" + (Math.abs(d - v) < 0.01 ? "  ✓" : ""), fn: function () { poe(v); }}; })
        .concat([{rot: "Outro tempo…", fn: function () { var r = prompt("Tempo da transição em segundos:", f(d)); if (r == null) return; var v = parseFloat(String(r).replace(",", ".")); if (v > 0) poe(v); }}])},
      {icone: "−", rot: "Mais rápida (−0,1 s)", off: d <= 0.15, fn: function () { poe(d - 0.1); }}, {icone: "+", rot: "Mais lenta (+0,1 s)", fn: function () { poe(d + 0.1); }},
      {icone: "↔", rot: "Trocar por outra (ver as prévias)", fn: function () { transPrevia(c); }},
      {icone: "⇉", rot: "Usar esta em todas as emendas da camada", fn: function () { var n = 0; P.clips.forEach(function (x2) { if (x2 !== c && x2.trilha === c.trilha && x2.tipo !== "texto" && x2.tipo !== "audio" && anteriorDe(x2)) { x2.trans = {tipo: c.trans.tipo, dur: d}; n++; } }); tudo(); aviso("⇉ “" + TRANS[c.trans.tipo] + "” em " + (n + 1) + " emenda(s)"); }},
      "-",
      {icone: "🗑", rot: "Excluir a transição", perigo: true, fn: function () { c.trans = null; tudo(); marcar(c.id); aviso("🗑 Transição excluída — corte seco"); }}
    ], "◧ " + String(TRANS[c.trans.tipo]).toUpperCase() + " · " + f(d) + " S"); }
  function ondaHtml(c, m) { if (!m || (c.tipo !== "audio" && c.tipo !== "video")) return "";
    var o = ONDA[m.id]; if (!o) { analisar(m).then(function (r) { if (r && r.img) desenharTL(); }); return ""; }
    if (!o._r) { o.then(function (r) { o._r = r || {}; }); return ""; } var r = o._r; if (!r.img) return "";
    var larg = r.dur / vel(c) * PPS, desl = (c.corte || 0) / vel(c) * PPS, gv = lim(ganhoTake(c), 0, 4);
    return '<i class="onda' + (c.tipo === "video" ? " v" : "") + '" style="background-image:url(' + r.img + ');background-size:' + larg.toFixed(1) + 'px 100%;background-position:' + (-desl).toFixed(1) + 'px 0;transform:scaleY(' + Math.max(0.15, Math.min(1.6, gv)).toFixed(2) + ')"></i>'; }
  function vaziaTr(id) { return id !== "v1" && !(P.trExtra && P.trExtra.indexOf(id) >= 0) && !P.clips.some(function (c) { return c.trilha === id; }); }
  /* 23/11 (dono, PC): BOTÃO DIREITO NO VAZIO da linha do tempo → (1) puxar o take seguinte para ENCOSTAR no anterior (fechar o espaço), também
     puxando tudo o que vem depois na camada; (2) NOVA CAMADA ABAIXO da clicada. A camada nova fica em P.trExtra (vazia mas visível) até receber um
     take; os números da família são refeitos (vídeo e texto: número maior em cima; som: menor em cima) junto com as alturas P.alt. */
  function renumFam(f, desde, d) { var nv = function (t) { return fam(t) === f && numTr(t) >= desde ? idTr(f, numTr(t) + d) : t; };
    P.clips.forEach(function (c) { if (c.trilha) c.trilha = nv(c.trilha); }); if (P.trExtra) P.trExtra = P.trExtra.map(nv); if (P.pilha) P.pilha = P.pilha.map(nv); if (P.mudas) { var mu = {}; Object.keys(P.mudas).forEach(function (k) { mu[nv(k)] = 1; }); P.mudas = mu; }
    if (P.alt) { var a = {}; Object.keys(P.alt).forEach(function (k) { a[nv(k)] = P.alt[k]; }); P.alt = a; } }
  function camadaAbaixo(tr) { var f = fam(tr), n = numTr(tr), id; gravarHist();
    if (f === "a") { renumFam(f, n + 1, 1); id = idTr(f, n + 1); }   /* som: abaixo da clicada */
    else { id = novaTrilha(f); P.pilha = pilha().concat(id); }          /* vídeo/foto/texto: sempre ACIMA de tudo (padrão Premiere/DaVinci) */
    P.trExtra = (P.trExtra || []).filter(function (t) { return t !== id; }).concat(id); tudo(true); gravarHist();
    aviso(f === "a" ? "Camada de som nova abaixo — arraste um som para ela" : "Camada nova acima de tudo — arraste um take para ela"); return id; }
  function vaoEm(tr, t) { var cs = P.clips.filter(function (c) { return c.trilha === tr; }).sort(function (a, b) { return a.ini - b.ini; }), ant = null, prox = null;
    cs.forEach(function (c) { if (c.ini + c.dur <= t + 1e-6) ant = c; else if (!prox && c.ini >= t - 1e-6) prox = c; });
    var ini = ant ? ant.ini + ant.dur : 0; return prox && prox.ini - ini > 0.01 ? {prox: prox, ini: ini, d: prox.ini - ini, todos: cs.filter(function (c) { return c.ini >= prox.ini - 1e-6; })} : null; }
  function fecharVao(tr, t, todos) { var v = vaoEm(tr, t); if (!v) return false; gravarHist(); var d = Math.round(v.d * 1000) / 1000;
    (todos ? v.todos : [v.prox]).forEach(function (c) { c.ini = Math.max(0, Math.round((c.ini - d) * 1000) / 1000); }); SEL = v.prox.id; tudo(true); gravarHist(); marcar(v.prox.id);
    aviso(todos ? "Espaço fechado — os takes seguintes vieram juntos" : "Take encostado no anterior"); return true; }
  function fxCurva(c, L) { var n = 48, D = Math.max(0.1, c.dur), pts = []; for (var i = 0; i <= n; i++) { var r = D * i / n; pts.push((i / n * 100).toFixed(1) + "," + (30 - intFx(L, r, D) / 100 * 28).toFixed(1)); }
    var ag = lim((T - c.ini) / D, 0, 1) * 100, ch = L.modo === "chaves" ? (L.chaves || []).map(function (q, j) { return '<circle cx="' + (lim(q.t / D, 0, 1) * 100).toFixed(1) + '" cy="' + (30 - q.v / 100 * 28).toFixed(1) + '" r="2.4" data-fxch="' + j + '"></circle>'; }).join("") : "";
    return '<svg class="ve-fxc" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts.join(" ") + '"></polyline>' + ch + '<line x1="' + ag.toFixed(1) + '" x2="' + ag.toFixed(1) + '" y1="0" y2="32"></line></svg>'; }
  function fxPainel(c) { var L = camadasFx(c), h = '<p class="ve-gt2">EFEITOS APLICADOS NESTE TAKE' + (L.length ? " (" + L.length + ")" : "") + '</p>';
    if (!L.length) h += '<p class="ve-nota" style="margin:0 0 6px">Nenhum efeito neste take. Escolha na biblioteca: aqui você ajusta a força, o tempo e as chaves de cada um.</p>';
    h += '<div class="ve-linha" style="flex-wrap:wrap;margin:0 0 8px"><button type="button" class="ve-bt pri" data-fxa="lib">✦ ABRIR A BIBLIOTECA DE EFEITOS</button><button type="button" class="ve-bt" data-fxa="ctl">🎚 COR, SOM E OUTROS AJUSTES</button></div>';
    L.forEach(function (x, i) { var opts = Object.keys(EFEITOS).map(function (k) { return '<option value="' + k + '"' + (k === x.k ? " selected" : "") + '>' + EFEITOS[k] + '</option>'; }).join("");
      h += '<div class="ve-fxl" data-fxi="' + i + '"><div class="ve-linha" style="margin:0 0 4px"><select data-fxp="k" aria-label="Efeito da camada ' + (i + 1) + '">' + opts + '</select><button type="button" class="ve-bt" data-fxa="tirar" title="Tirar esta camada" aria-label="Tirar a camada ' + (i + 1) + '">✕</button></div>' +
        '<label><span>Força</span><input type="range" data-fxp="int" min="0" max="100" value="' + Math.round(x.int == null ? 85 : x.int) + '"><output>' + Math.round(x.int == null ? 85 : x.int) + '%</output></label>' +
        '<label class="um"><span>Movimento</span><select data-fxp="modo" aria-label="Como a força muda">' + FX_MODOS.map(function (m) { return '<option value="' + m[0] + '"' + ((x.modo || "fixo") === m[0] ? " selected" : "") + '>' + m[1] + '</option>'; }).join("") + '</select></label>' +
        (/^(entrar|sair|entsai|pulsar)$/.test(x.modo || "") ? '<label><span>' + (x.modo === "pulsar" ? "Ritmo" : "Duração") + '</span><input type="range" data-fxp="dur" min="0.1" max="4" step="0.1" value="' + (x.dur || 0.8) + '"><output>' + String(x.dur || 0.8).replace(".", ",") + ' s</output></label>' : "") +
        fxCurva(c, x) +
        (x.modo === "chaves" ? '<div class="ve-linha" style="flex-wrap:wrap;margin:4px 0 0"><button type="button" class="ve-bt" data-fxa="chave">◆ CHAVE NA AGULHA (' + Math.round(x.int == null ? 85 : x.int) + '%)</button>' + ((x.chaves || []).length ? '<button type="button" class="ve-bt" data-fxa="limpar">Limpar chaves</button>' : "") + '</div>' +
          ((x.chaves || []).length ? '<div class="ve-fxk">' + x.chaves.slice().sort(function (a, b) { return a.t - b.t; }).map(function (q) { var j = x.chaves.indexOf(q); return '<span>◆ ' + String(Math.round(q.t * 10) / 10).replace(".", ",") + ' s · <input type="number" min="0" max="100" data-fxk="' + j + '" value="' + Math.round(q.v) + '" aria-label="Força da chave">%<button type="button" data-fxa="tirarch" data-j="' + j + '" aria-label="Tirar a chave">✕</button></span>'; }).join("") + '</div>' : '<p class="ve-nota" style="margin:4px 0 0">Ponha a agulha num ponto do take, ajuste a Força e toque em ◆. Repita em outro ponto.</p>') : "") + '</div>'; });
    h += '<div class="ve-linha" style="flex-wrap:wrap"><button type="button" class="ve-bt" data-fxa="somar">＋ SOMAR UM EFEITO</button><button type="button" class="ve-bt" data-fxa="sorte">🎲 SURPRESA</button>' + (L.length ? '<button type="button" class="ve-bt" data-fxa="todos">⇉ EM TODOS OS TAKES</button><button type="button" class="ve-bt" data-fxa="nenhum">LIMPAR</button>' : "") + '</div>';
    return h; }
  /* camadas → campos do take (camada 0 vai também em c.efeito/c.efInt, que o resto do editor lê) */
  function fxGravar(c, L) { L = L.filter(function (x) { return x && EFEITOS[x.k]; }); if (!L.length) { c.efeito = ""; delete c.efs; return; }
    c.efeito = L[0].k; c.efInt = L[0].int == null ? 85 : L[0].int; c.efs = L.map(function (x, i) { var o = {modo: x.modo || "fixo"}; if (x.dur) o.dur = x.dur; if (x.chaves) o.chaves = x.chaves.map(function (q) { return {t: q.t, v: q.v}; }); if (i) { o.k = x.k; o.int = x.int; } return o; }); }
  function fxModelo(c, m) { fxGravar(c, m.L.map(function (x) { var o = JSON.parse(JSON.stringify(x)); if (o.chaves) o.chaves = o.chaves.map(function (q) { return {t: Math.round(q.f * c.dur * 100) / 100, v: q.v}; }); return o; })); }
  /* 14/12: a ABA DE MOVIMENTO de todo item visual (vídeo, foto, texto, elemento, motion): prontos em 3 passos, velocidade com desenho da curva e o LIVRE (linha do tempo dos pontos) */
  var KFT_T = -1;
  function kfCurva(q) { var f = KFE[q].f, d = ""; for (var i = 0; i <= 14; i++) { var p = i / 14; d += (i ? "L" : "M") + (2 + 24 * p).toFixed(1) + " " + (15 - 12 * Math.max(-0.15, Math.min(1.2, f(p)))).toFixed(1); } return d; }
  /* 18/12 (dono: "faça uma ferramenta para keyframe separada e uma de movimento, só separe para ficar organizado"): MOVIMENTO = os prontos (entrada,
     durante, saída); ◆ KEYFRAMES = velocidade e os pontos livres. Mesmos dados (c.kfm e c.kf), só a casa mudou. */
  function movHtml(c) { var m = c.kfm || {};
    var chips = function (Lst, attr, at) { return '<div class="ve-chips"><button type="button" ' + attr + '=""' + (!at ? ' class="on"' : "") + '>Nenhum</button>' + Object.keys(Lst).map(function (q) { return '<button type="button" ' + attr + '="' + q + '"' + (at === q ? ' class="on"' : "") + '>' + Lst[q].nome + '</button>'; }).join("") + '</div>'; };
    var durs = function (lado, v) { return '<div class="ve-chips ve-kfd"><em>Duração</em>' + [0.3, 0.6, 1, 1.6].map(function (d) { return '<button type="button" data-kfdur="' + lado + ":" + d + '"' + (Math.abs((v || 0.6) - d) < 0.01 ? ' class="on"' : "") + '>' + String(d).replace(".", ",") + ' s</button>'; }).join("") + '</div>'; };
    var h = '<p class="ve-nota" style="margin:0 0 6px">Escolha um pronto em cada passo e toque em ▶ para ver. Pontos do seu jeito ficam em ◆ KEYFRAMES.</p>' +
      '<p class="ve-sub">1 · ENTRADA (como aparece)</p>' + chips(KFIN, "data-kfin", m.e) + (m.e ? durs("e", m.de) : "") +
      '<p class="ve-sub">2 · DURANTE (enquanto está na tela)</p>' + chips(KFMOV, "data-kfpre", m.m) +
      '<p class="ve-sub">3 · SAÍDA (como some)</p>' + chips(KFOUT, "data-kfout", m.s) + (m.s ? durs("s", m.ds) : "") +
      (m.e || m.m || m.s ? '<div class="ve-linha"><button class="ve-bt perigo" type="button" data-acao="movLimpar">✕ TIRAR O MOVIMENTO PRONTO</button></div>' : '');
    return h; }
  function kfHtml(c) { var rel = lim(T - c.ini, 0, c.dur), ck = comKf(c, T), m = c.kfm || {}, D = Math.max(0.01, c.dur);
    var naAg = null, tot = 0; KFP.forEach(function (k) { (c.kf && c.kf[k] || []).forEach(function (p) { tot++; if (Math.abs(p.t - rel) < 0.045 && naAg == null) naAg = p.e || "suave"; }); }); var ezAt = naAg || m.vel || "";
    var h = '<p class="ve-nota" style="margin:0 0 6px">Leve a agulha a um momento, acerte a barra e toque no ◆. Faça o mesmo em outro momento: o item anda de um ponto ao outro. Arraste um ◆ da linha para mudar o tempo dele.</p>' +
      '<p class="ve-sub">VELOCIDADE (o jeito de andar entre os pontos)</p><div class="ve-chips ve-kfe">' + Object.keys(KFE).map(function (q) { return '<button type="button" data-kfe="' + q + '"' + (ezAt === q ? ' class="on"' : "") + '><svg viewBox="0 0 28 18" aria-hidden="true"><path d="' + kfCurva(q) + '"/></svg>' + KFE[q].n + '</button>'; }).join("") + '</div>' +
      '<p class="ve-nota" style="margin:0 0 6px">Com a agulha em cima de um ponto ◆, muda só a chegada naquele ponto. Fora de um ponto, muda o movimento todo.</p>' +
      '<p class="ve-sub">PONTOS ◆ POR AJUSTE</p><div class="ve-kft" id="veKft">';
    KFP.forEach(function (k) { var R = KFR[k], v = Math.round(kfBase(ck, k)), a = c.kf && c.kf[k] || [];
      h += '<div class="ve-kfl" data-k="' + k + '"><button type="button" class="ve-kfb' + (kfTem(c, k, rel) >= 0 ? " on" : "") + '" data-kf="' + k + '" aria-label="Ponto de ' + KFN[k] + ' na agulha" title="Pôr ou tirar um ponto aqui">◆</button><label><span>' + KFN[k] + (a.length ? " · " + a.length : "") + '</span><input type="range" data-p="' + k + '" min="' + R[0] + '" max="' + R[1] + '" step="1" value="' + v + '" aria-label="' + KFN[k] + '"><output>' + v + R[2] + '</output></label>' +
        '<div class="ve-kftr" data-kftr="' + k + '">' + a.map(function (p, i) { return '<i data-kfp="' + k + ":" + i + '"' + (p.g ? ' class="g"' : "") + ' style="left:' + (p.t / D * 100).toFixed(2) + '%"></i>'; }).join("") + '<b style="left:' + (rel / D * 100).toFixed(2) + '%"></b></div></div>'; });
    h += '</div><div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt" type="button" data-acao="kfAnt">◀ PONTO</button><button class="ve-bt" type="button" data-acao="kfTudo" title="Marca um ponto de todos os ajustes neste momento">◆ PONTO EM TUDO</button><button class="ve-bt" type="button" data-acao="kfProx">PONTO ▶</button>' + (tot || c.kfm ? '<button class="ve-bt perigo" type="button" data-acao="kfLimpar">✕ TIRAR TODOS OS PONTOS</button>' : "") + '</div>';
    KFT_T = T; return h; }
  /* 16/12 VOLUME POR PONTOS no painel SOM do PC (os MESMOS c.kf.vol da barra do celular) */
  var VKT = -1;
  function volPtHtml(c) { var a = c.kf && c.kf.vol || [], D = Math.max(0.01, c.dur), rel = lim(T - c.ini, 0, c.dur), v = Math.round(a.length ? kfVal(a, rel) : (c.vol == null ? 100 : c.vol)); VKT = T;
    var h = '<p class="ve-sub">VOLUME POR PONTOS ◆' + (a.length ? " · " + a.length : "") + '</p><div class="ve-kfl" id="veVolKf" data-k="vol"><button type="button" class="ve-kfb' + (kfTem(c, "vol", rel) >= 0 ? " on" : "") + '" data-acao="volKf" aria-label="Ponto de volume na agulha" title="Pôr ou tirar um ponto de volume aqui">◆</button>';
    if (!a.length) return h + '<p class="ve-nota" style="margin:0">Leve a agulha a um momento e toque no ◆. Marque outro ponto adiante com outro volume: o som sobe ou desce de um ao outro.</p></div>';
    return h + '<label><span>Volume aqui</span><input type="range" data-p="volPt" min="0" max="200" step="1" value="' + v + '" aria-label="Volume neste ponto"><output>' + v + '%</output></label><div class="ve-kftr" data-kftr="vol">' + a.map(function (p, i) { return '<i data-kfp="vol:' + i + '" style="left:' + (p.t / D * 100).toFixed(2) + '%"></i>'; }).join("") + '<b style="left:' + (rel / D * 100).toFixed(2) + '%"></b></div></div><div class="ve-linha"><button class="ve-bt perigo" type="button" data-acao="volKfLimpar">✕ TIRAR OS PONTOS DE VOLUME</button></div>'; }
  function volAgulha() { if (VKT === T) return; var l = document.getElementById("veVolKf"); if (!l) return; var c = sel(); if (!c) return; VKT = T; var rel = lim(T - c.ini, 0, c.dur), a = c.kf && c.kf.vol || [], b = l.querySelector(".ve-kftr b"), bt = l.querySelector(".ve-kfb"), inp = l.querySelector("input"), out = l.querySelector("output");
    if (b) b.style.left = (rel / Math.max(0.01, c.dur) * 100).toFixed(2) + "%"; if (bt) bt.classList.toggle("on", kfTem(c, "vol", rel) >= 0);
    if (inp && document.activeElement !== inp && a.length) { var v = Math.round(kfVal(a, rel)); if (+inp.value !== v) { inp.value = v; if (out) out.textContent = v + "%"; } } }
  var CORA_T = -1;   /* 17/12 ◆ NA COR: com a agulha andando, as barras de cor com pontos mostram o valor daquele momento e o ◆ acende no ponto */
  function corAgulha() { if (CORA_T === T) return; CORA_T = T; var ls = document.querySelectorAll("#vePropCorpo .ve-kfcor"); if (!ls.length) return; var c = sel(); if (!c || !c.kf) return; var rel = lim(T - c.ini, 0, c.dur);
    ls.forEach(function (l) { var bt = l.querySelector("[data-kf]"), k = bt && bt.dataset.kf, inp = l.querySelector("input"), out = l.querySelector("output"); if (!k) return; bt.classList.toggle("on", kfTem(c, k, rel) >= 0);
      var a = c.kf[k]; if (a && a.length && inp && document.activeElement !== inp) { var v = Math.round(kfVal(a, rel)); if (+inp.value !== v) { inp.value = v; if (out) out.textContent = v; } } }); }
  function kfAgulha() { if (KFT_T === T) return; var box = document.getElementById("veKft"); if (!box) return; var c = sel(); if (!c) return; KFT_T = T; var rel = lim(T - c.ini, 0, c.dur), ck = comKf(c, T), pc = (rel / Math.max(0.01, c.dur) * 100).toFixed(2) + "%";
    box.querySelectorAll(".ve-kfl").forEach(function (l) { var k = l.dataset.k, b = l.querySelector("b"), bt = l.querySelector("[data-kf]"), inp = l.querySelector("input"), out = l.querySelector("output"); if (b) b.style.left = pc; if (bt) bt.classList.toggle("on", kfTem(c, k, rel) >= 0);
      if (inp && document.activeElement !== inp && c.kf && c.kf[k]) { var v = Math.round(kfBase(ck, k)); if (+inp.value !== v) { inp.value = v; if (out) out.textContent = v + KFR[k][2]; } } }); }
  document.addEventListener("pointerdown", function (e) { var tr = e.target.closest && e.target.closest("[data-kftr]"); if (!tr) return; var c = sel(); if (!c || c.trava) return; var d = e.target.closest("[data-kfp]"), r = tr.getBoundingClientRect(), tDe = function (ev) { return Math.round(lim((ev.clientX - r.left) / Math.max(1, r.width), 0, 1) * c.dur * 100) / 100; };
    if (!d) { irPara(c.ini + tDe(e)); return; } var q = d.dataset.kfp.split(":"), a = c.kf && c.kf[q[0]], p = a && a[+q[1]]; if (!p) return; e.preventDefault(); var x0 = e.clientX, mov = false;
    var mv = function (ev) { if (!mov && Math.abs(ev.clientX - x0) < 4) return; mov = true; p.t = tDe(ev); delete p.g; d.style.left = (p.t / Math.max(0.01, c.dur) * 100).toFixed(2) + "%"; desenhar(); };
    var up = function () { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); if (mov) { a.sort(function (m, n) { return m.t - n.t; }); tudo(); } else irPara(c.ini + p.t); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); });
  function faixaR(k, rot, min, max, v, suf, passo) { return '<label><span>' + rot + '</span><input type="range" data-p="' + k + '" min="' + min + '" max="' + max + '" step="' + (passo || 1) + '" value="' + v + '"><output>' + v + (suf || "") + '</output></label>'; }
  var ANIMAS = [["", "Parado"], ["subir", "Sobe (por trás dos ombros)"], ["descer", "Desce"], ["zoom", "Zoom de entrada"], ["pulsar", "Pulsar"], ["letreiro", "Letreiro passando"], ["maquina", "Máquina de escrever"], ["anel", "Anel girando em volta"]];
  var ULT_SEL = null;
  /* 22/11 (dono): "texto atrás da pessoa" pedia o take mesmo com ele escolhido — no celular, abrir o submenu de texto LARGA a seleção.
     takeAlvo = o take escolhido; senão o último take de vídeo/foto escolhido; senão o que está na agulha; senão o primeiro. */
  var ULTV = null;
  function ehVisual(c) { return c && (c.tipo === "video" || c.tipo === "imagem"); }
  function takeAlvo() { var c = sel(); if (ehVisual(c)) return c;
    c = P.clips.filter(function (x) { return x.id === ULTV && ehVisual(x); })[0]; if (c) return c;
    var naAg = P.clips.filter(function (x) { return ehVisual(x) && !fora(x) && x.ini <= T + 0.001 && x.ini + x.dur > T; }).sort(function (x, y) { return numTr(y.trilha) - numTr(x.trilha); })[0]; if (naAg) return naAg;
    return P.clips.filter(ehVisual).sort(function (x, y) { return x.ini - y.ini; })[0] || null; }
  function desenharProp() { if (MOAREA && MOAREA !== SEL) MOAREA = "";
    if (ehVisual(sel())) ULTV = SEL;
    var c = sel(), b = $("vePropCorpo"); if (!c) { var nC = P.clips.length, f0 = FMT[P.fmt] || [P.w || cv.width, P.h || cv.height];
      b.innerHTML = '<div class="ve-g"><h4>O PROJETO</h4><p class="ve-nota" style="margin:0 0 4px">Tamanho: <b>' + tamReal()[0] + " × " + tamReal()[1] + ' px</b>' + (escalaPrev() < 1 ? '<br><span style="opacity:.75">Prévia leve: ' + cv.width + ' × ' + cv.height + ' (o vídeo sai no tamanho real)</span>' : '') + '<br><label style="display:flex;gap:6px;align-items:center;margin-top:4px;text-transform:none"><input type="checkbox" id="veMoLeve"' + (MOLEVE ? ' checked' : '') + '> Motions leves no play (o vídeo final sai inteiro)</label><label style="display:flex;gap:6px;align-items:center;margin-top:4px;text-transform:none"><input type="checkbox" id="vePreviaCheia"' + (CHEIA ? ' checked' : '') + '> Prévia em tamanho cheio (mais pesado)</label><label style="display:flex;gap:6px;align-items:center;margin-top:4px;text-transform:none"><input type="checkbox" id="veNitido"' + (NITCFG ? ' checked' : '') + '> Parado em qualidade total (no play volta a leve)</label><br>Duração: <b>' + fmtT(total()) + '</b><br>Clipes: <b>' + nC + '</b></p></div>' + gpuPainel() + '<p class="ve-nota" style="margin:0">Toque num clipe da linha do tempo: este painel mostra os ajustes daquele tipo de clipe (vídeo e foto, som ou texto).</p>'; return; }
    if (c.id !== ULT_SEL) { ULT_SEL = c.id; if (window.__veVista) window.__veVista.aoSelecionar(); }
    if (c.trava) { b.innerHTML = '<div class="ve-g"><h4>🔒 TAKE TRANCADO</h4><p class="ve-nota" style="margin:0 0 8px">Este take não se move, não é cortado, apagado nem alterado. Destranque para mexer.</p><button class="ve-bt pri" type="button" id="veDestrancar">🔓 DESTRANCAR</button></div>'; $("veDestrancar").onclick = travar; return; }
    var visual = c.tipo !== "audio", g = function (k, t, corpo, fechada) { return corpo ? '<div class="ve-g" data-g="' + k + '"><h4 data-seta="ve-' + k + '"' + (fechada ? ' data-seta-padrao="fechada"' : "") + '>' + t + '</h4><div>' + corpo + '</div></div>' : ""; }, h = "";
    h += g("ctl", "🎚 CONTROLE DE AJUSTES", ctlHtml(c));
    if (c.tipo === "texto" && c.leg) h += g("legenda", "📝 LEGENDA", legPainel(c));
    else if (c.tipo === "texto") h += g("texto", "TEXTO", '<label class="um"><span>Texto</span><textarea data-p="txt" rows="3" maxlength="200" aria-label="Texto do clipe">' + esc(c.txt) + '</textarea></label><label class="um"><span>Fonte</span><select data-p="fonte" aria-label="Fonte">' + FONTES.map(function (f) { return '<option' + (f === c.fonte ? " selected" : "") + '>' + f + '</option>'; }).join("") + '</select></label>' + faixaR("tam", "Tamanho", 2, 20, c.tam, "%", 0.5) +
      '<label class="um"><span>Cor</span><input type="color" data-p="cor" value="' + esc(c.cor || "#ffffff") + '" aria-label="Cor do texto"></label><label class="um"><span>Fundo</span><select data-p="fundo" aria-label="Fundo do texto"><option value=""' + (!c.fundo ? " selected" : "") + '>Sem fundo (sombra)</option><option value="#000000"' + (c.fundo === "#000000" ? " selected" : "") + '>Caixa preta</option><option value="#ffffff"' + (c.fundo === "#ffffff" ? " selected" : "") + '>Caixa branca</option><option value="#7C5CFF"' + (c.fundo === "#7C5CFF" ? " selected" : "") + '>Caixa roxa</option><option value="#FFB547"' + (c.fundo === "#FFB547" ? " selected" : "") + '>Caixa âmbar</option></select></label>' +
      '<label class="um"><span>Movimento</span><select data-p="anima" aria-label="Movimento do texto">' + ANIMAS.map(function (a) { return '<option value="' + a[0] + '"' + ((c.anima || "") === a[0] ? " selected" : "") + '>' + a[1] + '</option>'; }).join("") + '</select></label><div class="ve-vchips" role="group" aria-label="Movimento do texto">' + ANIMAS.map(function (a) { return '<button type="button" data-animapick="' + a[0] + '"' + ((c.anima || "") === a[0] ? ' class="on"' : "") + ' title="' + esc(a[1]) + '">' + vv("an:" + a[0], 160, 100) + '<span>' + esc(a[1].replace(/ \(.*\)/, "")) + '</span></button>'; }).join("") + '</div>' +
      (c.anima === "anel" ? faixaR("raio", "Tamanho do anel", 15, 60, c.raio || 38, "%") + faixaR("velAnel", "Velocidade do giro", -2, 2, c.velAnel == null ? 0.7 : c.velAnel, "", 0.1) : "") +
      '<p class="ve-sub">EM RELAÇÃO À PESSOA</p><div class="ve-vchips"><button type="button" data-frente="0"' + (!c.frente ? ' class="on"' : "") + '>' + vv("ia:t=0", 160, 100) + '<span>Atrás da pessoa</span></button><button type="button" data-frente="1"' + (c.frente ? ' class="on"' : "") + '>' + vv("ia:t=1", 160, 100) + '<span>Na frente</span></button></div>' +
      '<p class="ve-nota" style="margin:4px 0 0">"Atrás da pessoa" funciona quando o take tem PESSOA E FUNDO (IA) analisado com "pessoa na frente" ligado.</p>');
    var ck = comKf(c, T); if (visual) h += g("pos", "TAMANHO E POSIÇÃO", (c.tipo !== "texto" ? '<label class="um"><span>Encaixe</span><select data-p="encaixe" aria-label="Encaixe na tela"><option value="cobrir"' + (c.encaixe !== "caber" ? " selected" : "") + '>Encher a tela</option><option value="caber"' + (c.encaixe === "caber" ? " selected" : "") + '>Mostrar inteiro</option></select></label>' + faixaR("esc", "Tamanho", 10, 300, Math.round(ck.esc || 100), "%") + faixaR("ex", "↔ Largura (X)", 10, 400, c.ex || 100, "%") + faixaR("ey", "↕ Altura (Y)", 10, 400, c.ey || 100, "%") + ((c.tipo === "video" || c.tipo === "imagem") && window.BWGirar ? BWGirar.html("veTake", { r: c.giro || 0, h: !!c.fh, v: !!c.fv }) : "") : "") +
      (c.tipo !== "texto" ? '<label class="um"><span>Mistura com o que está embaixo</span><select data-p="mescla" aria-label="Modo de mistura">' + Object.keys(MESCLAS).map(function (q) { return '<option value="' + q + '"' + ((c.mescla || "") === q ? " selected" : "") + '>' + MESCLAS[q] + '</option>'; }).join("") + '</select></label>' : "") +
      faixaR("x", "Posição ↔", -60, 60, Math.round(ck.x || 0), "%") + faixaR("y", "Posição ↕", -60, 60, Math.round(ck.y || 0), "%") + faixaR("op", "Opacidade", 0, 100, Math.round(ck.op == null ? 100 : ck.op), "%") + ((c.tipo === "video" || c.tipo === "imagem") ? faixaR("canto", "Cantos arredondados (cartão)", 0, 50, Math.round(c.canto || 0), "%") : "") +
      ((c.tipo === "video" || c.tipo === "imagem") ? '<p class="ve-nota" style="margin:10px 0 2px"><b>RECORTAR</b> — tira um pedaço de cada lado</p>' + faixaR("crE", "Recortar esquerda", 0, 45, Math.round(c.crE || 0), "%") + faixaR("crD", "Recortar direita", 0, 45, Math.round(c.crD || 0), "%") + faixaR("crC", "Recortar em cima", 0, 45, Math.round(c.crC || 0), "%") + faixaR("crB", "Recortar embaixo", 0, 45, Math.round(c.crB || 0), "%") : "") +
      "");
    if (visual && !c.leg) h += g("mov", "➚ MOVIMENTO", movHtml(c)) + g("kf", "◆ KEYFRAMES", kfHtml(c));
    if (c.tipo === "video" || c.tipo === "audio") h += g("som", "SOM", '<label><span>Volume</span><input type="range" data-p="volDb" min="-40" max="12" step="0.5" value="' + dbDe(c) + '" aria-label="Volume em dB"><output>' + (dbDe(c) <= -40 ? "mudo" : String(dbDe(c)).replace(".", ",") + " dB") + '</output></label>' + volPtHtml(c) +
      '<div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt" type="button" data-acao="mudo">' + (c.vol === 0 ? "🔈 DEVOLVER O SOM" : "🔇 MUDO") + '</button><button class="ve-bt' + (c.normG ? " on" : "") + '" type="button" data-acao="normalizar" title="Deixa o volume deste take no padrão, sem estourar">🔊 NORMALIZAR' + (c.normG ? " ✓" : "") + '</button>' + (c.normG ? '<button class="ve-bt" type="button" data-acao="desnormalizar">✕</button>' : "") + (c.tipo === "video" ? '<button class="ve-bt" type="button" data-acao="extrair">🎵 EXTRAIR ÁUDIO</button>' : "") + '<button class="ve-bt" type="button" data-acao="pausas" title="Acha os silêncios deste take e corta de uma vez">✂ TIRAR PAUSAS</button><button class="ve-bt" type="button" data-acao="texto" title="Escreve o que foi dito e você corta riscando as palavras">✍ CORTAR PELO TEXTO</button><button class="ve-bt' + (c.duck ? " on" : "") + '" type="button" data-acao="duck" title="Este take (a música) abaixa sozinho quando outro take com som fala por cima">🎚 ABAIXAR NA FALA' + (c.duck ? " ✓" : "") + '</button></div>' +
      (c.duck ? '<div class="ve-duck"><p class="ve-nota" style="margin:0 0 4px"><b>Como funciona:</b> quando alguém fala em outra camada, esta música desce para o volume que você escolher e volta sozinha depois.</p><canvas id="veDuckCv" class="ve-duck-cv" aria-label="Desenho: faixas azuis são a fala; a linha amarela é o volume da música"></canvas><p class="ve-nota" style="margin:2px 0 6px"><span style="color:#5FD4FF">▮ fala</span> · <span style="color:#E8B54A">▬ volume da música</span> · <span id="veDuckN">' + duckTxt(c) + '</span></p>' +
        '<label><span>Volume da música na fala</span><input type="range" data-p="duckPct" min="5" max="80" step="1" value="' + duckPct(c) + '" aria-label="Volume da música durante a fala"><output>' + duckPct(c) + '%</output></label>' +
        '<div class="ve-chips">' + DUCK_NIV.map(function (o) { return '<button type="button" data-duckpct="' + o[1] + '"' + (duckPct(c) === o[1] ? ' class="on"' : "") + '>' + o[0] + '</button>'; }).join("") + '</div>' +
        '<p class="ve-nota" style="margin:0 0 4px">O que já conta como fala</p><div class="ve-chips">' + DUCK_S.map(function (o) { return '<button type="button" data-ducks="' + o[1] + '"' + ((c.duck.s || 5) === o[1] ? ' class="on"' : "") + '>' + o[0] + '</button>'; }).join("") + '</div>' +
        '<p class="ve-nota" style="margin:0 0 4px">Descer e voltar</p><div class="ve-chips">' + Object.keys(DUCK_TR).map(function (q) { return '<button type="button" data-ducktr="' + q + '"' + ((c.duck.tr || "normal") === q ? ' class="on"' : "") + '>' + DUCK_TR[q].nome + '</button>'; }).join("") + '</div>' +
        '<div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt" type="button" data-acao="duckOuvir">▶ OUVIR UM TRECHO</button><button class="ve-bt" type="button" data-acao="duckPad">⭐ USAR SEMPRE ASSIM</button><button class="ve-bt" type="button" data-acao="duckTodos">⇉ NAS OUTRAS MÚSICAS</button></div></div>' : "") +
      '<div class="ve-linha"><button class="ve-bt" type="button" data-acao="padroes">⭐ MEUS PADRÕES</button></div>' +
      '<p class="ve-sub">O QUE É ESTE SOM? (já deixa os ajustes no ponto de partida)</p><div class="ve-chips">' + Object.keys(TSOM).map(function (q) { return '<button type="button" data-tsom="' + q + '"' + (c.tsom === q ? ' class="on"' : "") + '>' + TSOM[q].ic + " " + TSOM[q].nome + '</button>'; }).join("") + '</div>' +
      '<p class="ve-sub">LIMPAR A VOZ COM IA (tira chiado, zumbido e ruído de fundo)</p><div class="ve-chips">' + [[0, "Desligado"], [4, "Leve"], [5, "Médio"], [6, "Forte"]].map(function (o) { return '<button type="button" data-ruido="' + o[0] + '"' + ((c.ruido || 0) === o[0] ? ' class="on"' : "") + '>' + o[1] + '</button>'; }).join("") + '</div><p class="ve-nota" style="margin:0 0 4px">Feita para fala: em música, use o filtro simples.</p>' +
      '<p class="ve-sub">FILTRO SIMPLES (só corta grave e agudo)</p><div class="ve-chips">' + ["Leve", "Médio", "Forte"].map(function (n, i) { i++; return '<button type="button" data-ruido="' + i + '"' + ((c.ruido || 0) === i ? ' class="on"' : "") + '>' + n + '</button>'; }).join("") + '</div>' +
      '<p class="ve-sub">REALÇAR VOZ (mais presença e volume por igual)</p><div class="ve-chips"><button type="button" data-voz="0"' + (!c.voz ? ' class="on"' : "") + '>Desligado</button><button type="button" data-voz="1"' + (c.voz ? ' class="on"' : "") + '>Ligado</button></div>' +
      '<p class="ve-sub">ZUMBIDO DA REDE ELÉTRICA (ronco fixo de tomada, cabo ou luz)</p><div class="ve-chips">' + [[0, "Desligado"], [60, "60 Hz (Brasil)"], [50, "50 Hz"]].map(function (o) { return '<button type="button" data-hum="' + o[0] + '"' + ((+c.hum || 0) === o[0] ? ' class="on"' : "") + '>' + o[1] + '</button>'; }).join("") + '</div>' +
      '<p class="ve-sub">SIBILÂNCIA (o "sss" que machuca o ouvido)</p><div class="ve-chips">' + ["Desligado", "Suave", "Forte"].map(function (n, i) { return '<button type="button" data-sib="' + i + '"' + ((c.sib || 0) === i ? ' class="on"' : "") + '>' + n + '</button>'; }).join("") + '</div>' +
      '<p class="ve-sub">ECO DA SALA (tira o eco de dentro da fala e o que sobra depois de cada palavra)</p><div class="ve-chips">' + ["Desligado", "Leve", "Médio", "Forte"].map(function (n, i) { return '<button type="button" data-eco="' + i + '"' + ((+c.eco || 0) === i ? ' class="on"' : "") + '>' + n + '</button>'; }).join("") + '</div>' +
      '<p class="ve-sub">EQUALIZADOR DE VOZ</p><div class="ve-chips">' + Object.keys(EQV).map(function (q) { return '<button type="button" data-eqv="' + q + '"' + ((c.eq || "") === q ? ' class="on"' : "") + '>' + EQV[q].nome + '</button>'; }).join("") + '</div>' +
      '<p class="ve-sub">REVERBERAÇÃO (som de sala)</p><div class="ve-chips">' + REVS.map(function (r, i) { return '<button type="button" data-rev="' + i + '"' + ((+c.rev || 0) === i ? ' class="on"' : "") + '>' + (r ? r.nome : "Desligado") + '</button>'; }).join("") + '</div>' +
      '<div class="ve-linha"><button class="ve-bt" type="button" data-acao="somTodos">⇉ USAR ESTA LIMPEZA NOS OUTROS TAKES DE FALA</button></div>' +
      '<p class="ve-nota" style="margin:6px 0 0">Entrada e saída suave do som ficam em TEMPO E CAMADA. Tudo é feito neste aparelho; o que você ouve é o que sai no vídeo.</p>');
    if (c.tipo === "video") h += g("estab", "ESTABILIZAR", '<p class="ve-nota" style="margin:0 0 6px">Tira o tremido da câmera na mão. Quanto mais forte, mais suave e mais zoom.</p><div class="ve-chips">' + Object.keys(ESTAB).map(function (k) { return '<button type="button" data-estab="' + k + '"' + (c.estab && c.estab.forca === k ? ' class="on"' : "") + '>' + ESTAB[k].rot + '</button>'; }).join("") + (c.estab ? '<button type="button" data-estab="tirar">Sem estabilizar</button>' : "") + '</div>', true);
    if (c.tipo === "video") h += g("req", "REENQUADRAR SOZINHO", '<p class="ve-nota" style="margin:0 0 6px">Para take mais largo que o vídeo (ex.: deitado num Reels): a câmera acompanha o assunto sozinha.</p><div class="ve-linha"><button class="ve-bt' + (c.reenq && c.reenq.modo === "pessoa" ? ' on' : '') + '" type="button" data-acao="reqPessoa">🙂 SEGUIR A PESSOA</button><button class="ve-bt' + (c.reenq && c.reenq.modo === "movimento" ? ' on' : '') + '" type="button" data-acao="reqMov">↔ SEGUIR O MOVIMENTO</button></div>' + (c.reenq ? '<div class="ve-linha"><button class="ve-bt" type="button" data-acao="reqTirar">✕ TIRAR O REENQUADRE</button></div>' : ""), true);
    if (c.tipo === "video" || c.tipo === "audio") h += g("vel", "VELOCIDADE", '<div class="ve-chips">' + VELS.map(function (v) { return '<button type="button" data-vel="' + v + '"' + (vel(c) === v ? ' class="on"' : "") + '>' + String(v).replace(".", ",") + '×</button>'; }).join("") + '</div>' + (c.tipo === "video" ? '<div class="ve-linha"><button class="ve-bt" type="button" data-acao="congelar">❄ CONGELAR QUADRO</button><button class="ve-bt' + (c.inv ? ' on' : '') + '" type="button" data-acao="inverter">⇄ ' + (c.inv ? 'TIRAR O REVERSO' : 'TOCAR AO CONTRÁRIO') + '</button></div>'
      + '<div class="ve-nota">CURVA — a velocidade muda dentro do take</div><div class="ve-chips">' + CURVAS.map(function (k) { return '<button type="button" data-curva="' + k.id + '" title="' + k.dica + '"' + (c.curva && c.curva.id === k.id ? ' class="on"' : "") + '>' + k.rot + '</button>'; }).join("")
      + '<button type="button" data-curva=""' + (c.curva ? "" : ' class="on"') + '>Sem curva</button></div>' : ""), true);
    if (c.tipo === "audio") h += g("bat", "BATIDAS DA MÚSICA", '<div class="ve-linha"><button class="ve-bt' + (c.bat ? ' on' : '') + '" type="button" data-acao="batidas">♪ ' + (c.bat ? 'TIRAR AS BATIDAS' : 'MARCAR AS BATIDAS') + '</button></div>'
      + (c.bat ? '<p class="ve-nota" style="margin:6px 0">' + batTL(c).length + ' batidas · ' + (c.bpm || "?") + ' por minuto. Os takes grudam nelas ao arrastar.</p><div class="ve-nota">TROCAR DE TAKE A CADA</div><div class="ve-chips">'
        + [1, 2, 4].map(function (k) { return '<button type="button" data-batn="' + k + '"' + ((c.batN || 2) === k ? ' class="on"' : "") + '>' + k + ' batida' + (k > 1 ? "s" : "") + '</button>'; }).join("")
        + '</div><div class="ve-linha"><button class="ve-bt" type="button" data-acao="encaixarBat">✂ ENCAIXAR OS TAKES NAS BATIDAS</button></div>' : '<p class="ve-nota" style="margin:6px 0 0">Acha o ritmo da música e marca cada batida, para cortar no tempo certo.</p>'), true);
    if (visual && c.tipo !== "texto" && c.tipo !== "elemento") { var tt = c.trans && c.trans.tipo || "";
      h += g("trans", "TRANSIÇÃO DE ENTRADA", (anteriorDe(c) ? "" : '<p class="ve-nota" style="margin:0 0 6px">Encoste este clipe no fim de outro (mesma camada) para a transição aparecer.</p>') + (tt ? faixaR("transDur", "Duração", 0.2, 2, (c.trans.dur || 0.6), " s", 0.1) : "") + '<div class="ve-trg">' + '<button type="button" class="ve-item ve-trc' + (!tt ? ' on' : '') + '" data-trans="" aria-label="Corte seco, sem transição"><i class="ve-trc0" aria-hidden="true">|</i><span>Corte seco</span></button>' + Object.keys(TRANS).map(function (k) { return '<button type="button" class="ve-item ve-fx ve-trc tr-' + esc(k) + (tt === k ? ' on' : '') + '" data-trans="' + k + '" aria-label="Transição ' + esc(TRANS[k]) + '" title="' + esc(TR_DESC[k] || TRANS[k]) + '">' + vv("tr:" + k) + '<span>' + esc(TRANS[k]) + '</span></button>'; }).join("") + '</div>', true);
      if (window.BWTelas) { var tl = c.tela && c.tela.lay || "cheia"; h += g("tela", "▦ DIVISÃO DE TELA", '<div class="ve-chips">' + Object.keys(BWTelas.LAYOUTS).map(function (k) { return '<button type="button" data-tela="' + k + '"' + (tl === k ? ' class="on"' : "") + '>' + (TL_DESC[k] || "") + " " + BWTelas.LAYOUTS[k].nome + '</button>'; }).join("") + '</div>' +
        (tl !== "cheia" ? '<div class="ve-chips"><button type="button" data-tela-p="1"' + (c.tela.parado ? ' class="on"' : "") + '>Sem entrada deslizando</button>' + ["", "#ffffff", "#FFB547", "#00e5ff"].map(function (cr) { return '<button type="button" data-tela-l="' + cr + '"' + ((c.tela.linha || "") === cr ? ' class="on"' : "") + '>' + (cr ? '<i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:' + cr + ';vertical-align:-2px"></i> linha' : "Sem linha") + '</button>'; }).join("") + '</div>' : "") +
        '<p class="ve-nota" style="margin:6px 0 0">O mesmo take em várias telas, como na ferramenta TELAS. Também dá para arrastar da aba ▦ TELAS da biblioteca.</p>', true); }
      h += g("efeito", "✦ CONTROLE DE EFEITOS", fxPainel(c)); }
    if (visual && c.tipo !== "texto" && c.tipo !== "elemento" && window.BWCor) { var gd = c.grade || {}, grupoAnt = "", pre = predefCor();
      /* 23/11 (dono: cor "parecida com o DaVinci, clicou mudou, sem cara de filtro"): ordem do colorista — 1 CORREÇÃO · 2 REALCE · 3 ESTILO · 4 AJUSTE FINO */
      var vibA = Math.round(+gd.vib || 0), nivR = BWCor.REALCE.map(function (x) { return x[1]; }).indexOf(vibA);
      h += g("cor", "COR (AJUSTE)", '<p class="ve-sub">1 · CORREÇÃO</p><div class="ve-linha"><button class="ve-bt pri" type="button" data-acao="corAuto" title="Lê o quadro da agulha e acerta o balanço de branco, a exposição e os pontos de preto e branco deste take">✦ CORREÇÃO AUTOMÁTICA</button></div>' +
        '<p class="ve-sub">2 · REALCE DE COR</p><div class="ve-chips">' + BWCor.REALCE.map(function (x, i) { return '<button type="button" data-realce="' + i + '"' + (nivR === i ? ' class="on"' : "") + '>' + x[0] + '</button>'; }).join("") + '</div>' +
        '<p class="ve-sub">3 · ESTILO (OPCIONAL)</p><div class="ve-chips"><button type="button" data-look=""' + (!BWCor.ativo(gd) ? ' class="on"' : "") + '>Original</button>' + Object.keys(BWCor.LOOKS).map(function (k) { return '<button type="button" data-look="' + k + '"' + (c.look === k && BWCor.ativo(gd) ? ' class="on"' : "") + '>' + BWCor.LOOKS[k].nome + '</button>'; }).join("") +
        pre.map(function (p, i) { return '<button type="button" class="pre' + (c.look === "p" + i && BWCor.ativo(gd) ? " on" : "") + '" data-predef="' + i + '" title="Predefinição sua">★ ' + esc(p.nome) + '<i data-predel="' + i + '" title="Apagar esta predefinição" aria-label="Apagar a predefinição ' + esc(p.nome) + '">✕</i></button>'; }).join("") + '</div>' +
        BWCor.CAMPOS.map(function (f) { var t = (f[0] !== grupoAnt ? '<p class="ve-sub">' + (grupoAnt ? "" : "4 · AJUSTE FINO — ") + f[0] + '</p>' : ""); grupoAnt = f[0]; var kg = "g:" + f[1], ag = c.kf && c.kf[kg] || [], rl0 = lim(T - c.ini, 0, c.dur), vg = Math.round(ag.length ? kfVal(ag, rl0) : +gd[f[1]] || 0);
          return t + '<div class="ve-kfl ve-kfcor"><button type="button" class="ve-kfb' + (kfTem(c, kg, rl0) >= 0 ? " on" : "") + '" data-kf="' + kg + '" aria-label="Ponto de ' + f[2] + ' na agulha" title="◆ Ponto de cor aqui: a cor muda de um ponto ao outro ao longo do take">◆</button>' + faixaR(kg, f[2] + (ag.length ? " · " + ag.length : ""), -100, 100, vg, "") + '</div>'; }).join("") +
        (kfCor(c).length ? '<div class="ve-linha"><button class="ve-bt perigo" type="button" data-acao="kfCorLimpar">✕ TIRAR OS PONTOS DE COR</button></div>' : '<p class="ve-nota" style="margin:4px 0 0">◆ ao lado de cada ajuste: marque um ponto num momento e outro mais adiante — a cor muda aos poucos entre eles.</p>') +
        '<p class="ve-sub">REDUZIR RUÍDO DA IMAGEM (grão de lugar escuro)</p><div class="ve-chips">' + ["Desligado", "Leve", "Médio", "Forte"].map(function (n, i) { return '<button type="button" data-ruimg="' + i + '"' + (ruImgNivel(c) === i ? ' class="on"' : "") + '>' + n + '</button>'; }).join("") + '</div>' +
        '<p class="ve-sub">IGUALAR A COR DE DOIS TAKES (câmeras diferentes)</p><div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt" type="button" data-acao="igRef" title="Com a agulha no take que está com a cor CERTA, guarda a luz e a cor dele">⚖ 1 · ESTE É A REFERÊNCIA</button><button class="ve-bt" type="button" data-acao="igAplicar" title="Com a agulha neste take, aproxima a luz e a cor dele às da referência">⚖ 2 · IGUALAR ESTE À REFERÊNCIA' + (IGREF ? " (" + IGREF.nome + ")" : "") + '</button></div>' +
        '<div class="ve-linha" style="flex-wrap:wrap;margin-top:8px"><button class="ve-bt pri" type="button" data-acao="corNos" title="Nós de cor ligados, rodas, curvas, LUTs, LOG e escopos">🎛 COR AVANÇADA' + (window.BWCorNos && c.nos && BWCorNos.cadeia(c.nos).length ? " · " + BWCorNos.cadeia(c.nos).length + " nó(s)" : "") + '</button></div>' +
        '<div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt" type="button" data-acao="corZerar">↺ ZERAR</button><button class="ve-bt" type="button" data-acao="corTodos" title="Põe esta mesma cor em todos os takes de vídeo e foto">⇉ APLICAR EM TODOS</button><button class="ve-bt" type="button" data-acao="corSalvar">★ SALVAR PREDEFINIÇÃO</button></div>' +
        '<p class="ve-nota" style="margin:6px 0 0">Dois toques numa barra volta ela a zero. Tudo é feito neste aparelho' + (BWCor.motor() === "2d" ? " (modo econômico: este navegador não tem WebGL, a prévia pode ficar mais lenta)" : "") + '.</p>', true); }
    if (visual && c.tipo !== "texto" && c.tipo !== "elemento" && window.BWMascara) { var ia = c.ia || {}, tem = BWMascara.tem(c.mid), fundos = [["", "Original"], ["desfoque", "Desfocado"], ["pb", "Cor só na pessoa"], ["escuro", "Escurecido"], ["claro", "Clareado"], ["cor", "Cor lisa"], ["sem", "Sem fundo"]];
      h += g("ia", "PESSOA E FUNDO (IA)", (ANALISANDO[c.mid] != null ? '<p class="ve-nota" style="margin:0 0 6px">🧠 Analisando a pessoa… <b id="veIaProg">' + Math.round(ANALISANDO[c.mid] * 100) + '%</b></p><div class="ve-linha"><button class="ve-bt" type="button" data-acao="iaCancelar">CANCELAR</button></div>'
        : !tem ? vv("ia:demo", 320, 180, "grande") + '<p class="ve-nota" style="margin:0 0 6px">Exemplo acima. O app acha a pessoa em cada quadro deste take (no próprio aparelho). Depois dá para pôr texto e logo ATRÁS dela, um anel de texto em volta, desfocar ou trocar o fundo e acender um contorno de luz.</p><div class="ve-linha"><button class="ve-bt pri" type="button" data-acao="iaAnalisar">🧠 ANALISAR PESSOA NO TAKE</button></div><p class="ve-nota" style="margin:6px 0 0">Na primeira vez baixa o modelo (~16 MB). Leva mais ou menos o tempo do take no computador; no celular, um pouco mais.</p>'
        : vv("ia:atual", 320, 180, "grande") + '<p class="ve-sub">TEXTOS E A PESSOA</p><div class="ve-vchips"><button type="button" data-iafrente="1"' + (ia.frente ? ' class="on"' : "") + '>' + vv("ia:p=1", 160, 100) + '<span>Pessoa na frente dos textos</span></button><button type="button" data-iafrente="0"' + (!ia.frente ? ' class="on"' : "") + '>' + vv("ia:p=0", 160, 100) + '<span>Normal</span></button></div>' +
          '<p class="ve-sub">FUNDO</p><div class="ve-vchips">' + fundos.map(function (f) { return '<button type="button" data-iafundo="' + f[0] + '"' + ((ia.fundo || "") === f[0] ? ' class="on"' : "") + '>' + vv("ia:f=" + f[0], 160, 100) + '<span>' + f[1] + '</span></button>'; }).join("") + '</div>' +
          (ia.fundo === "cor" ? '<label class="um"><span>Cor do fundo</span><input type="color" data-p="ia:fundoCor" value="' + esc(ia.fundoCor || "#111318") + '" aria-label="Cor do fundo"></label>' : "") +
          '<p class="ve-sub">CONTORNO DE LUZ NA PESSOA</p><div class="ve-vchips"><button type="button" data-iacont="0"' + (!ia.contorno ? ' class="on"' : "") + '>' + vv("ia:c=0", 160, 100) + '<span>Sem</span></button><button type="button" data-iacont="1"' + (ia.contorno ? ' class="on"' : "") + '>' + vv("ia:c=1", 160, 100) + '<span>Ligado</span></button></div>' +
          (ia.contorno ? '<label class="um"><span>Cor do contorno</span><input type="color" data-p="ia:contornoCor" value="' + esc(ia.contornoCor || "#7C5CFF") + '" aria-label="Cor do contorno"></label>' : "") +
          faixaR("ia:suave", "Borda suave", 0, 100, ia.suave == null ? 30 : ia.suave, "%") +
          '<div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt" type="button" data-acao="iaModelos">✨ MODELOS COM A PESSOA</button><button class="ve-bt" type="button" data-acao="iaAnalisar">↺ ANALISAR DE NOVO</button></div>' +
          '<p class="ve-nota" style="margin:6px 0 0">' + (function () { var i2 = BWMascara.info(c.mid); return i2 ? (i2.fps ? i2.quadros + " quadros analisados (" + i2.fps + " por segundo)" : "foto analisada") + (i2.velha ? ". <b>Análise antiga: toque em ANALISAR DE NOVO para o recorte sem auréola</b>" : "") : ""; })() + '. Cabelo solto e mão na frente do rosto podem deixar a borda imperfeita.</p>'), !tem); }
    if (c.tipo === "elemento" && String(c.el).indexOf("mo:") === 0 && window.BWMotionsVE) { var mvd = BWMotionsVE.POR[c.el.slice(3)], dd = c.mo || {};
      h += g("elem", "◆ MOTION — " + esc(mvd ? mvd.nome.toUpperCase() : "TEXTO"), (mvd ? mvd.campos.map(function (cp) { var v = dd[cp[0]] == null ? cp[2] : dd[cp[0]], longo = /\n/.test(cp[2]) || /um por linha|uma por linha/.test(cp[1]);
          return '<label class="um ve-mo-campo"><span>' + esc(cp[1]) + '</span>' + (longo ? '<textarea data-mo="' + cp[0] + '" rows="3" aria-label="' + esc(cp[1]) + '">' + esc(v) + '</textarea>' : '<input type="text" data-mo="' + cp[0] + '" value="' + esc(v) + '" aria-label="' + esc(cp[1]) + '">') + '</label>'; }).join("") : "") +
        '<label class="um"><span>Cor de destaque</span><input type="color" data-p="cor" value="' + esc(c.cor || (mvd && mvd.tela ? "#1FB6FF" : "#FFC24A")) + '" aria-label="Cor de destaque"></label>' +
        (mvd && mvd.tela ? '<label class="um"><span>Cor do fundo</span><input type="color" data-mo="fundo" value="' + esc(/^#[0-9a-f]{6}$/i.test(dd.fundo || "") ? dd.fundo : "#0E1116") + '" aria-label="Cor do fundo do motion"></label><div class="ve-chips"><button type="button" data-mofundo="sem"' + (dd.fundo === "sem" ? ' class="on"' : "") + '>SEM FUNDO (aparece a sua mídia de baixo)</button><button type="button" data-mofundo="">FUNDO ORIGINAL</button></div>' + moAreasHtml(c)
          : '<label class="um"><span>Letra</span><select data-mo="_fonte" aria-label="Letra do motion"><option value="">A do modelo</option>' + FONTES.map(function (f) { return '<option' + (dd._fonte === f ? " selected" : "") + '>' + esc(f) + '</option>'; }).join("") + '</select></label>' +
            (mvd && mvd.campos.some(function (cp) { return cp[0] === "tema"; }) ? '<label class="um"><span>Cor do texto</span><input type="color" data-mo="_tx" value="' + esc(dd._tx || "#FFFFFF") + '" aria-label="Cor do texto do motion"></label>' : "")) +
        '<div class="ve-linha"><button class="ve-bt" type="button" data-acao="moMidia">🖼 PÔR MINHA MÍDIA ATRÁS</button><button class="ve-bt" type="button" data-acao="moZero">↺ COMO VEIO</button><button class="ve-bt' + (RC[c.id] ? " on" : "") + '" type="button" data-acao="rcItem" title="Desenha o motion uma vez e guarda pronto: o play fica leve. Mexeu no motion, o render sai sozinho.">' + (RC[c.id] ? "⚡ RENDERIZADO — TIRAR" : "⚡ RENDERIZAR (PLAY LEVE)") + '</button>' + (CEL ? "" : '<button class="ve-bt" type="button" data-acao="rcSubst" title="Vira um arquivo de vídeo no lugar do item. O original fica guardado: botão direito → Restaurar.">⇄ RENDERIZAR E SUBSTITUIR</button>') + '</div>' +
        '<p class="ve-nota" style="margin:4px 0 0">Tamanho e lugar: em TAMANHO E POSIÇÃO, pelas alças ou arrastando na prévia.</p>'); }
    else if (c.tipo === "elemento") h += g("elem", "ELEMENTO ANIMADO", '<div class="ve-chips">' + Object.keys(ELEMENTOS).map(function (k) { return '<button type="button" data-elk="' + k + '"' + (c.el === k ? ' class="on"' : "") + '>' + ELEMENTOS[k] + '</button>'; }).join("") + '</div>' +
      '<label class="um"><span>Cor (vazio = a do elemento)</span><input type="color" data-p="cor" value="' + esc(c.cor || "#ffb02e") + '" aria-label="Cor do elemento"></label><div class="ve-linha"><button class="ve-bt" type="button" data-acao="elCorZero">Cor original</button><button class="ve-bt' + (RC[c.id] ? " on" : "") + '" type="button" data-acao="rcItem">' + (RC[c.id] ? "⚡ RENDERIZADO — TIRAR" : "⚡ RENDERIZAR (PLAY LEVE)") + '</button>' + (CEL ? "" : '<button class="ve-bt" type="button" data-acao="rcSubst" title="Vira um arquivo de vídeo no lugar do item. O original fica guardado: botão direito → Restaurar.">⇄ RENDERIZAR E SUBSTITUIR</button>') + '</div>');
    /* SEGUIR UM PONTO (rastreio): qualquer item por cima (elemento, foto, vídeo, texto) acompanha a mão, a cabeça, o corpo ou um ponto escolhido de outro take */
    if (visual) { var rs = c.rastro || {}, alvos = P.clips.filter(function (x) { return x !== c && (x.tipo === "video" || x.tipo === "imagem") && x.ini < c.ini + c.dur && x.ini + x.dur > c.ini; }),
        PT = window.BWRastreio ? BWRastreio.PONTOS : {mao: {}, corpo: {}}, modoR = rs.modo || "mao", ptR = rs.ponto || (modoR === "mao" ? "palma" : "cabeca");
      h += g("rastro", "SEGUIR UM PONTO (RASTREAR)", !alvos.length ? '<p class="ve-nota" style="margin:0">Ponha este item POR CIMA de um take (na mesma hora) para ele poder seguir a mão, a cabeça ou um objeto daquele take.</p>' :
        (RASTREANDO ? '<p class="ve-nota" style="margin:0 0 6px">⌖ Rastreando… <b id="veRsProg">' + Math.round(RASTREANDO.p * 100) + '%</b></p><div class="ve-linha"><button class="ve-bt" type="button" data-acao="rsCancelar">CANCELAR</button></div>' :
        '<label class="um"><span>Seguir o take</span><select data-rsalvo>' + alvos.map(function (x) { return '<option value="' + x.id + '"' + ((rs.alvo || alvos[0].id) === x.id ? " selected" : "") + '>' + esc((MID[x.mid] || {}).nome || "take") + '</option>'; }).join("") + '</select></label>' +
        '<p class="ve-sub">O QUE SEGUIR</p><div class="ve-chips"><button type="button" data-rsmodo="mao"' + (modoR === "mao" ? ' class="on"' : "") + '>✋ Mão (IA)</button><button type="button" data-rsmodo="corpo"' + (modoR === "corpo" ? ' class="on"' : "") + '>🧍 Corpo e cabeça (IA)</button><button type="button" data-rsmodo="manual"' + (modoR === "manual" ? ' class="on"' : "") + '>🎯 Ponto que eu escolho</button></div>' +
        (modoR === "manual" ? '<p class="ve-nota" style="margin:4px 0">Toque em ESCOLHER e depois num ponto com contraste do take (um objeto, uma luz, um logo). O app acompanha esse ponto quadro a quadro.</p>' :
          '<div class="ve-chips">' + Object.keys(PT[modoR] || {}).map(function (k) { return '<button type="button" data-rsponto="' + k + '"' + (ptR === k ? ' class="on"' : "") + '>' + PT[modoR][k].nome + '</button>'; }).join("") + '</div>' +
          (modoR === "mao" ? '<div class="ve-chips"><button type="button" data-rsmao="qq"' + ((rs.mao || "qq") === "qq" ? ' class="on"' : "") + '>Qualquer mão</button><button type="button" data-rsmao="e"' + (rs.mao === "e" ? ' class="on"' : "") + '>Mão da esquerda da tela</button><button type="button" data-rsmao="d"' + (rs.mao === "d" ? ' class="on"' : "") + '>Mão da direita da tela</button></div>' : "")) +
        '<div class="ve-linha"><button class="ve-bt pri" type="button" data-acao="rsRastrear">' + (modoR === "manual" ? (ESCOLHENDO_PT === c.id ? "👆 TOQUE NO PONTO NA PRÉVIA…" : "🎯 ESCOLHER O PONTO E RASTREAR") : "⌖ RASTREAR") + '</button></div>' +
        (rs.pts ? '<p class="ve-sub">DEPOIS DE RASTREAR</p><p class="ve-nota" style="margin:0 0 4px">✓ Seguindo' + (rs.achou != null ? " (achado em " + Math.round(rs.achou * 100) + "% dos quadros; o resto foi completado)" : "") + '. Arraste o item na prévia para ajustar onde ele fica em relação ao ponto.</p>' +
          faixaR("rs:suave", "Suavizar o movimento", 0, 100, rs.suave == null ? 30 : rs.suave, "%") + '<div class="ve-chips"><button type="button" data-rstam="1"' + (rs.tam ? ' class="on"' : "") + '>Acompanhar o tamanho (perto/longe)</button><button type="button" data-acao="rsCentro">⊙ Centralizar no ponto</button></div>' +
          '<div class="ve-linha"><button class="ve-bt" type="button" data-acao="rsParar">✕ PARAR DE SEGUIR</button></div>' : "")), !rs.pts); }
    /* 22/11 23:23 (dono: "máscara por SELEÇÃO, não só o automático nas pessoas — às vezes queremos mascarar objetos"): a pessoa desenha a área
       na prévia (retângulo, elipse ou à mão livre) e escolhe: objeto NA FRENTE dos textos, mostrar SÓ a área ou ESCONDER a área. Pontos guardados em
       fração do take (acompanham tamanho e posição dele). */
    if (visual && c.tipo !== "texto" && c.tipo !== "elemento") { var temSm = selTem(c), sm = c.selm || {}, cK = comKf(c, T), relM = lim(T - c.ini, 0, c.dur), ajust = SELDES === c.id,
        modos = [["so", "Mostrar só a área"], ["esconder", "Esconder a área"], ["desfocar", "Desfocar a área"], ["frente", "Na frente dos textos"]],
        lin = function (k, rot, min, max, suf) { return '<div class="ve-kfl ve-kfcor"><button type="button" class="ve-kfb' + (kfTem(c, "m:" + k, relM) >= 0 ? " on" : "") + '" data-kf="m:' + k + '" aria-label="Ponto de ' + rot + ' na agulha" title="◆ Ponto aqui: a máscara muda de um ponto ao outro ao longo do take">◆</button>' + faixaR("sm:" + k, rot, min, max, Math.round(selVal(cK, k)), suf) + '</div>'; };
      h += g("selm", "MÁSCARA", '<p class="ve-nota" style="margin:0 0 6px">Escolha a forma: ela aparece no meio do take. Na prévia, arraste para mover, puxe as bolinhas para esticar e a de cima para girar.</p>' +
        '<div class="ve-chips ve-smf">' + SM_FORMAS.map(function (f) { return '<button type="button" data-smforma="' + f[0] + '"' + (c.selm && (sm.forma || "ret") === f[0] ? ' class="on"' : "") + '>' + f[1] + '</button>'; }).join("") + '</div>' +
        '<p class="ve-sub">MEIA TELA (com a Borda suave vira passagem gradual)</p><div class="ve-chips">' + [["cima", "⬒ Em cima", 0], ["baixo", "⬓ Embaixo", 180], ["esq", "◧ Esquerda", -90], ["dir", "◨ Direita", 90]].map(function (m) { return '<button type="button" data-smmeia="' + m[2] + '"' + (c.selm && sm.forma === "linha" && (sm.rot || 0) === m[2] && sm.cx === 50 && sm.cy === 50 ? ' class="on"' : "") + '>' + m[1] + '</button>'; }).join("") + '</div>' +
        (c.selm ? '<div class="ve-linha" style="flex-wrap:wrap"><button class="ve-bt' + (ajust ? " on" : " pri") + '" type="button" data-acao="smDesenhar">' + (ajust ? "✓ PRONTO" : "✥ AJUSTAR NA PRÉVIA") + '</button>' + (sm.forma === "livre" && temSm ? '<button class="ve-bt" type="button" data-acao="smRedesenhar">✎ DESENHAR DE NOVO</button>' : "") + '<button class="ve-bt" type="button" data-acao="smLimpar">✕ TIRAR</button></div>' : "") +
        (temSm ? '<p class="ve-sub">O QUE FAZER COM A ÁREA</p><div class="ve-chips">' + modos.map(function (m) { return '<button type="button" data-smmodo="' + m[0] + '"' + ((sm.modo || "frente") === m[0] ? ' class="on"' : "") + '>' + m[1] + '</button>'; }).join("") + '</div>' +
          '<div class="ve-chips"><button type="button" data-sminv="1"' + (sm.inv ? ' class="on"' : "") + '>⇄ Inverter a área</button></div>' +
          '<p class="ve-sub">AJUSTES (◆ marca um ponto na agulha para animar)</p><div class="ve-kft">' + lin("borda", "Borda suave", 0, 100, "%") + ((sm.forma || "ret") === "ret" ? lin("raio", "Cantos", 0, 100, "%") : "") + lin("rot", "Giro", -180, 180, "°") +
          (sm.forma === "linha" ? "" : (sm.forma === "espelho" ? "" : lin("w", "Largura", 3, 300, "%")) + lin("h", "Altura", 3, 300, "%")) + lin("cx", "Posição ↔", -30, 130, "%") + lin("cy", "Posição ↕", -30, 130, "%") + '</div>' +
          (c.tipo === "video" ? '<p class="ve-sub">SEGUIR O OBJETO</p>' + (RASTREANDO ? '<p class="ve-nota" style="margin:0 0 6px">⌖ Rastreando… <b id="veRsProg">' + Math.round(RASTREANDO.p * 100) + '%</b></p><div class="ve-linha"><button class="ve-bt" type="button" data-acao="rsCancelar">CANCELAR</button></div>' :
            sm.rastro ? '<p class="ve-nota" style="margin:0 0 6px">✓ A máscara segue ' + (SM_SEG[sm.rastro.modo] || SM_SEG.area) + (sm.rastro.achou != null && sm.rastro.achou < 0.9 ? ' (perdido em ' + Math.round((1 - sm.rastro.achou) * 100) + '% dos quadros)' : '') + '. Arrastar ou esticar na prévia continua valendo.</p>' +
              '<div class="ve-chips">' + [["p", "Só posição"], ["pt", "Posição e tamanho"], ["ptg", "Posição, tamanho e giro"]].map(function (q) { return '<button type="button" data-smsegusa="' + q[0] + '"' + ((sm.rastro.usa || "pt") === q[0] ? ' class="on"' : "") + '>' + q[1] + '</button>'; }).join("") + '</div>' +
              faixaR("smr:suave", "Suavizar o caminho", 0, 100, sm.rastro.suave == null ? 30 : sm.rastro.suave, "%") + '<div class="ve-linha"><button class="ve-bt" type="button" data-smseg="' + (SM_SEG[sm.rastro.modo] ? sm.rastro.modo : "area") + '">↻ RASTREAR DE NOVO DAQUI</button><button class="ve-bt" type="button" data-acao="smSegParar">✕ PARAR DE SEGUIR</button></div>' :
            '<p class="ve-nota" style="margin:0 0 6px">Pare a agulha onde o objeto aparece bem, ponha a máscara em cima dele e escolha o que ela segue:</p><div class="ve-chips"><button type="button" data-smseg="area">🎯 O que está dentro da máscara</button><button type="button" data-smseg="corpo">🙂 Rosto</button><button type="button" data-smseg="mao">✋ Mão</button></div>') : "") : ""), !c.selm && !ajust); }
    if (visual && c.tipo !== "texto" && c.tipo !== "elemento") h += g("chroma", "CHROMA KEY (TIRAR FUNDO VERDE)", '<div class="ve-chips"><button type="button" data-ck="0"' + (!c.ck ? ' class="on"' : "") + '>Desligado</button><button type="button" data-ck="1"' + (c.ck ? ' class="on"' : "") + '>Ligado</button></div>' +
      (c.ck ? '<div class="ve-chips"><button type="button" data-ckmodo="auto"' + (c.ckModo !== "manual" ? ' class="on"' : "") + '>⚡ Automático</button><button type="button" data-ckmodo="manual"' + (c.ckModo === "manual" ? ' class="on"' : "") + '>🎚 Manual</button></div>' +
        '<label class="um"><span>Cor do fundo</span><input type="color" data-p="ckCor" value="' + esc(c.ckCor || "#00d000") + '" aria-label="Cor do fundo a tirar"></label><div class="ve-linha"><button class="ve-bt" type="button" data-acao="ckPegar">🎯 ESCOLHER NA TELA</button><button class="ve-bt" type="button" data-acao="ckAuto">✦ ACHAR SOZINHO</button></div>' +
        (c.ckModo !== "manual" ? '<p class="ve-nota" style="margin:6px 0 4px">NÍVEL — cada nível tira mais fundo, suaviza mais a borda e guarda mais sombra. Suba um de cada vez até o fundo sumir.</p><div class="ve-chips">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-cknivel="' + n + '"' + ((c.ckNivel || 3) === n ? ' class="on"' : "") + ' aria-label="Nível ' + n + '">' + n + (n === 1 ? " leve" : n === 5 ? " forte" : "") + '</button>'; }).join("") + '</div><p class="ve-nota" style="margin:0 0 4px">Não chegou no ponto? Toque em 🎚 Manual: os controles já abrem nos valores deste nível.</p>'
          : faixaR("ckInt", "Intensidade", 0, 100, c.ckInt == null ? 35 : c.ckInt, "%") + faixaR("ckSuave", "Suavizar borda", 0, 100, c.ckSuave == null ? 20 : c.ckSuave, "%") + faixaR("ckLimpa", "Limpar borda", 0, 100, c.ckLimpa == null ? 60 : c.ckLimpa, "%") + faixaR("ckSombra", "Sombra", 0, 100, c.ckSombra || 0, "%")) +
        '<p class="ve-nota" style="margin:6px 0 0">Ponha este clipe na camada SOBREPOSIÇÃO e o fundo novo na camada VÍDEO, no mesmo trecho. Tudo é feito neste aparelho.</p>' : '<p class="ve-nota" style="margin:0">Para vídeo ou foto gravados com fundo verde ou azul liso.</p>'), true);
    h += g("tempo", "TEMPO E CAMADA", faixaR("fin", "Entra suave", 0, 3, c.fin || 0, " s", 0.1) + faixaR("fout", "Sai suave", 0, 3, c.fout || 0, " s", 0.1) + faixaR("dur", "Duração", 0.2, Math.min(120, Math.round(maxDur(c) * 10) / 10), Math.round(c.dur * 10) / 10, " s", 0.1) +
      (visual ? '<label class="um"><span>Camada</span><select data-p="trilha" aria-label="Camada do clipe">' + trilhas().filter(function (x) { return fam(x[0]) === famDoClip(c); }).map(function (x) { return '<option value="' + x[0] + '"' + (c.trilha === x[0] ? " selected" : "") + '>' + x[1].charAt(0) + x[1].slice(1).toLowerCase() + (x[0] === "v1" ? " (embaixo)" : "") + '</option>'; }).join("") + '<option value="+">＋ Camada nova (em cima)</option>' + '</select></label>' : ""), c.tipo === "texto");
    b.innerHTML = h; if (c.leg) legMinis(b);
  }
  /* ---------- LEGENDA AUTOMÁTICA (05/12/2026) ---------- */
  var LEGTODAS = true; try { LEGTODAS = localStorage.getItem("ui_ve_leg_todas") !== "0"; } catch (e) {}
  var LEG_AMOSTRA = [{w: "Sua", i: 0, f: 0.4}, {w: "legenda", i: 0.4, f: 0.9}, {w: "fica", i: 0.9, f: 1.3}, {w: "assim", i: 1.3, f: 1.9}];
  function legGrupo(c) { var gid = c && c.leg && c.leg.g; return gid ? P.clips.filter(function (x) { return x.leg && x.leg.g === gid; }) : (c ? [c] : []); }
  function legAlvos(c) { return LEGTODAS ? legGrupo(c) : [c]; }
  function legMini(cvs, est, extra) { var e = legEst(est)[2], W = cvs.width, H = cvs.height, gg = cvs.getContext("2d"), t = (performance.now() / 1000) % 2.4;
    var fake = {ini: 0, dur: 2.4, fonte: (extra && extra.fonte) || e.fonte, tam: e.tam * 3.1, cor: e.cor, x: 0, y: 0, leg: Object.assign({pal: LEG_AMOSTRA}, e)};
    if (e.modo === "palavra") fake.tam = e.tam * 2.6;
    gg.clearRect(0, 0, W, H); var gr = gg.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#2a3550"); gr.addColorStop(1, "#11182a"); gg.fillStyle = gr; gg.fillRect(0, 0, W, H);
    desenharLegenda(fake, Math.min(2.2, t), gg, W, H); }
  var LEGRAF = 0;
  function legMinis(box) { var l = box.querySelectorAll("canvas[data-legmini]"); if (!l.length) return; pedirFontes(); LEG_EST.forEach(function (e) { garantirFonte(e[2].fonte, e[2].ital); });
    cancelAnimationFrame(LEGRAF); var ult = 0;
    (function laco(ts) { if (!box.isConnected || !box.querySelector("canvas[data-legmini]")) return; if (ts - ult > 66 && !TOCANDO && !GRAV && !document.hidden) { ult = ts; box.querySelectorAll("canvas[data-legmini]").forEach(function (cv2) { var r = cv2.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight) legMini(cv2, cv2.dataset.legmini); }); }
      LEGRAF = requestAnimationFrame(laco); })(0); }
  function legCartoes(atual, attr) { return '<div class="ve-legest">' + LEG_EST.map(function (e) { return '<button type="button" ' + attr + '="' + e[0] + '"' + (atual === e[0] ? ' class="on"' : "") + ' title="' + esc(e[1]) + '"><canvas data-legmini="' + e[0] + '" width="180" height="96" aria-hidden="true"></canvas><span>' + esc(e[1]) + '</span></button>'; }).join("") + '</div>'; }
  function legPainel(c) { var L = c.leg, n = legGrupo(c).length, cont = L.contorno || "", lin = L.linha || "";
    return '<label class="um"><span>Texto desta legenda</span><textarea data-p="txt" rows="2" maxlength="200" aria-label="Texto desta legenda">' + esc(c.txt) + '</textarea></label>'
      + '<label class="ve-px" style="margin:2px 0 6px"><input type="checkbox" id="veLegTodas"' + (LEGTODAS ? " checked" : "") + '> Mudar todas as ' + n + ' legendas juntas</label>'
      + '<p class="ve-sub">ESTILO</p>' + legCartoes(L.est, "data-legest")
      + '<label class="um"><span>Fonte</span><select data-p="fonte" aria-label="Fonte da legenda">' + FONTES.map(function (f) { return '<option' + (f === c.fonte ? " selected" : "") + '>' + f + '</option>'; }).join("") + '</select></label>'
      + faixaR("tam", "Tamanho", 2, 14, c.tam, "%", 0.2)
      + '<label class="um"><span>Cor</span><input type="color" data-p="cor" value="' + esc(c.cor || "#ffffff") + '" aria-label="Cor da letra"></label>'
      + '<label class="um"><span>Destaque</span><input type="color" data-lp="cor2" value="' + esc(L.cor2 || "#FFC83D") + '" aria-label="Cor do destaque"></label>'
      + '<p class="ve-sub">CONTORNO</p><div class="ve-chips">' + [["", "Sem"], ["#000000", "Preto"], ["#ffffff", "Branco"]].map(function (o) { return '<button type="button" data-legcont="' + o[0] + '"' + (cont === o[0] ? ' class="on"' : "") + '>' + o[1] + '</button>'; }).join("") + '</div>'
      + '<p class="ve-sub">FUNDO DA LINHA</p><div class="ve-chips">' + [["", "Sem"], ["rgba(0,0,0,.72)", "Preto"], ["#ffffff", "Branco"], ["rgba(124,92,255,.85)", "Roxo"], ["rgba(255,181,71,.92)", "Âmbar"]].map(function (o) { return '<button type="button" data-leglin="' + o[0] + '"' + (lin === o[0] ? ' class="on"' : "") + '>' + o[1] + '</button>'; }).join("") + '</div>'
      + '<p class="ve-sub">POSIÇÃO</p><div class="ve-chips">' + [[-32, "Em cima"], [0, "No meio"], [30, "Embaixo"]].map(function (o) { return '<button type="button" data-legy="' + o[0] + '"' + (Math.abs((c.y || 0) - o[0]) < 4 ? ' class="on"' : "") + '>' + o[1] + '</button>'; }).join("") + '</div>'
      + '<div class="ve-chips"><button type="button" data-legmaius="1"' + (L.maius ? ' class="on"' : "") + '>MAIÚSCULAS</button><button type="button" data-legmaius="0"' + (!L.maius ? ' class="on"' : "") + '>Normal</button></div>'
      + '<p class="ve-sub">PALAVRAS POR LEGENDA (reorganiza todas, sem gastar IA)</p><div class="ve-chips">' + [1, 2, 3, 4, 5, 7].map(function (k) { return '<button type="button" data-legpor="' + k + '"' + ((L.porLeg || 4) === k ? ' class="on"' : "") + '>' + k + '</button>'; }).join("") + '</div>'
      + '<div class="ve-linha" style="flex-wrap:wrap;margin-top:8px"><button class="ve-bt" type="button" data-legacao="srt">⬇ BAIXAR .SRT</button><button class="ve-bt" type="button" data-legacao="nova">✨ GERAR DE NOVO</button><button class="ve-bt perigo" type="button" data-legacao="apagar">🗑 APAGAR TODAS</button></div>'
      + '<p class="ve-nota" style="margin:6px 0 0">Errou uma palavra? Corrija no texto acima. Para mudar o tempo, arraste ou apare a legenda na linha do tempo, como um texto.</p>'; }
  function legAplicarEst(lst, id) { var e = legEst(id)[2]; lst.forEach(function (x) { x.fonte = e.fonte; x.tam = e.tam; x.cor = e.cor; x.fundo = "";
      var pal = x.leg.pal, g0 = x.leg.g, por = x.leg.porLeg; x.leg = Object.assign({}, e, {pal: pal, g: g0, est: id, porLeg: por || e.porLeg}); delete x.leg.fonte; delete x.leg.tam; delete x.leg.cor; }); }
  /* reorganiza as palavras de todas as legendas do grupo em N palavras por legenda (sem chamar a IA de novo) */
  function legReorg(c, por) { var G = legGrupo(c).sort(function (a, b) { return a.ini - b.ini; }); if (!G.length) return; var base = G[0], pal = [];
    G.forEach(function (x) { legPal(x).forEach(function (w) { pal.push({w: w.w, i: x.ini + Math.max(0, w.i), f: x.ini + Math.min(x.dur, w.f)}); }); });
    var tr = base.trilha, sel0 = SEL; P.clips = P.clips.filter(function (x) { return !(x.leg && x.leg.g === base.leg.g); }); var novos = legCriar(pal, 0, {modelo: base, por: por, trilha: tr}); if (novos.length) SEL = sel0 && novos.some(function (x) { return x.id === sel0; }) ? sel0 : novos[0].id; return novos; }
  /* cria os clipes de legenda a partir das palavras (tempos do projeto, + desl) */
  function legCriar(pal, desl, op) { var m = op.modelo, por = op.por || (m && m.leg.porLeg) || 4, gid = (m && m.leg.g) || "lg" + uid(), grp = BWLegendas.agrupar(pal, {porLegenda: por, letras: por === 1 ? 40 : 34}), out = [];
    var tr = op.trilha || novaTrilha("t");
    grp.forEach(function (q, i) { var ini = desl + q.ini, prox = grp[i + 1] ? desl + grp[i + 1].ini : ini + 99, fim = desl + q.fim + 0.25; if (prox - fim < 0.35) fim = prox; fim = Math.min(fim, prox);
      var ini2 = Math.round(ini * 100) / 100, dur = Math.max(0.3, Math.round((fim - ini2) * 100) / 100);
      var c = {id: uid(), trilha: tr, tipo: "texto", ini: ini2, dur: dur, txt: q.pal.map(function (w) { return w.w; }).join(" "), fonte: m ? m.fonte : "Montserrat", tam: m ? m.tam : 5, cor: m ? m.cor : "#ffffff", fundo: "", x: m ? (m.x || 0) : 0, y: m ? (m.y == null ? 30 : m.y) : (op.y == null ? 30 : op.y), op: 100, fin: 0, fout: 0,
        leg: Object.assign({}, m ? m.leg : {}, {g: gid, porLeg: por, pal: q.pal.map(function (w) { return {w: w.w, i: Math.round((desl + w.i - ini2) * 1000) / 1000, f: Math.round((desl + w.f - ini2) * 1000) / 1000}; })})};
      if (!m) { var e = legEst(op.est || "karaoke")[2]; c.fonte = op.fonte || e.fonte; c.tam = e.tam; c.cor = e.cor; Object.assign(c.leg, e, {est: op.est || "karaoke"}); delete c.leg.fonte; delete c.leg.tam; delete c.leg.cor; if (op.maius != null) c.leg.maius = op.maius; c.leg.porLeg = por; }
      P.clips.push(c); out.push(c); });
    return out; }
  /* texto da legenda corrigido à mão: as palavras novas ocupam o tempo das antigas, pelo tamanho de cada uma */
  function legRefazTexto(c) { var p0 = legPal(c), a = p0.length ? Math.max(0, p0[0].i) : 0, b = p0.length ? Math.min(c.dur, p0[p0.length - 1].f) : c.dur; c.leg.pal = BWLegendas.espalhar({t: c.txt, i: a, f: Math.max(a + 0.2, b)}); }
  function legSrt(c) { var G = legGrupo(c).sort(function (a, b) { return a.ini - b.ini; }); if (!G.length || !window.BWLegendas) return;
    var txt = BWLegendas.srt(G.map(function (x) { return {ini: x.ini, fim: x.ini + x.dur, txt: x.txt}; })), bl = new Blob([txt], {type: "text/plain"}), a = document.createElement("a");
    a.href = URL.createObjectURL(bl); a.download = (P.nome || "legendas").replace(/[^\wÀ-ú -]+/g, "").trim().slice(0, 40) + ".srt"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); aviso("⬇ Legendas baixadas (.srt)"); }
  function abrirLegendas() {
    if (!window.BWLegendas) { aviso("A legenda automática não carregou. Recarregue a página.", true); return; }
    var c = sel(), tr = trecho(), temSomLinha = P.clips.some(function (x) { return temSom(x) && !fora(x); });
    if (!temSomLinha) { aviso("Ponha na linha do tempo um vídeo com fala (ou um áudio) antes", true); return; }
    var est = "karaoke", origem = tr ? "trecho" : "tudo", pos = 30, por = 0, maius = null, lang = "pt"; try { est = localStorage.getItem("ui_ve_leg_est") || est; lang = localStorage.getItem("ui_ve_leg_lang") || lang; } catch (e) {}
    var takeOk = c && (c.tipo === "video" || c.tipo === "audio");
    var j = janela("veJanLeg", "LEGENDA AUTOMÁTICA", '<p class="ve-nota" style="margin:0 0 8px">A IA ouve a fala do vídeo e escreve as legendas na linha do tempo, palavra por palavra no tempo certo. Depois dá para trocar o estilo, a fonte, as cores e corrigir qualquer palavra.</p>'
      + '<p class="ve-sub">DE ONDE</p><div class="ve-chips" id="veLgOrig"><button type="button" data-o="tudo">Vídeo inteiro</button>' + (takeOk ? '<button type="button" data-o="take">Só o take escolhido</button>' : "") + (tr ? '<button type="button" data-o="trecho">Trecho marcado</button>' : "") + '</div>'
      + '<p class="ve-sub">ESTILO</p>' + legCartoes(est, "data-lgest")
      + '<p class="ve-sub">FONTE</p><select class="ve-sel" id="veLgFonte" style="width:100%"><option value="">A do estilo</option>' + FONTES.map(function (f) { return '<option>' + f + '</option>'; }).join("") + '</select>'
      + '<p class="ve-sub">ONDE FICA</p><div class="ve-chips" id="veLgPos"><button type="button" data-y="-32">Em cima</button><button type="button" data-y="0">No meio</button><button type="button" data-y="30">Embaixo</button></div>'
      + '<p class="ve-sub">PALAVRAS POR LEGENDA</p><div class="ve-chips" id="veLgPor"><button type="button" data-p="0">Do estilo</button>' + [1, 2, 3, 5, 7].map(function (k) { return '<button type="button" data-p="' + k + '">' + k + '</button>'; }).join("") + '</div>'
      + '<p class="ve-sub">IDIOMA DA FALA</p><select class="ve-sel" id="veLgLang"><option value="pt">Português</option><option value="en">Inglês</option><option value="es">Espanhol</option><option value="">Descobrir sozinho</option></select>'
      + '<p class="ve-nota" id="veLgInfo" style="margin:10px 0 4px"></p><div class="ve-linha"><button class="ve-bt pri" type="button" id="veLgIr">✨ GERAR LEGENDAS</button><button class="ve-bt" type="button" data-fechar>CANCELAR</button></div>');
    function marca() { j.querySelectorAll("#veLgOrig [data-o]").forEach(function (b) { b.classList.toggle("on", b.dataset.o === origem); }); j.querySelectorAll("[data-lgest]").forEach(function (b) { b.classList.toggle("on", b.dataset.lgest === est); });
      j.querySelectorAll("#veLgPos [data-y]").forEach(function (b) { b.classList.toggle("on", +b.dataset.y === pos); }); j.querySelectorAll("#veLgPor [data-p]").forEach(function (b) { b.classList.toggle("on", +b.dataset.p === por); });
      var r = faixa(); $("veLgInfo").textContent = "Vai ouvir " + fmtT(r[1] - r[0]) + " de som · o áudio vai para a IA Brightway transcrever e não fica guardado"; }
    function faixa() { if (origem === "take" && takeOk) return [c.ini, c.ini + c.dur]; if (origem === "trecho" && tr) return [tr[0], tr[1]]; return [0, total()]; }
    $("veLgLang").value = lang; marca(); legMinis(j);
    j.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.o) origem = b.dataset.o; else if (b.dataset.lgest) est = b.dataset.lgest; else if (b.dataset.y != null) pos = +b.dataset.y; else if (b.dataset.p != null && b.closest("#veLgPor")) por = +b.dataset.p; else return; marca(); });
    $("veLgIr").onclick = function () { var r = faixa(), fonte = $("veLgFonte").value, lg = $("veLgLang").value;
      try { localStorage.setItem("ui_ve_leg_est", est); localStorage.setItem("ui_ve_leg_lang", lg); } catch (e) {}
      var velhas = P.clips.filter(function (x) { return x.leg && x.ini < r[1] && x.ini + x.dur > r[0]; });
      if (!confirm("Vou mandar só o SOM de " + fmtT(r[1] - r[0]) + " do vídeo para a IA Brightway (Whisper, na Groq) escrever as legendas.\n\nO som não fica guardado na Brightway.\n\n" + (velhas.length ? "As " + velhas.length + " legendas que já existem nesse trecho serão trocadas.\n\n" : "") + "Continuar?")) return;
      fecharJan(j); rodarLegendas(r[0], r[1], {est: est, fonte: fonte, y: pos, por: por || 0, lang: lg, velhas: velhas}); };
  }
  var LG_RODANDO = false;
  async function rodarLegendas(de, ate, op) {
    if (LG_RODANDO) { aviso("Já tem uma legenda sendo gerada", true); return; } LG_RODANDO = true; var parar = false;
    if (TOCANDO) parar();
    var j = janela("veJanLegRun", "GERANDO A LEGENDA", '<div class="ve-barra"><i id="veLgBarra" style="width:0%"></i></div><p class="ve-nota" id="veLgEtapa">Juntando o som do vídeo…</p><div class="ve-linha"><button class="ve-bt" type="button" id="veLgParar">CANCELAR</button></div>');
    $("veLgParar").onclick = function () { parar = true; $("veLgEtapa").textContent = "Cancelando…"; };
    var bar = function (p, t) { var b = $("veLgBarra"), e = $("veLgEtapa"); if (b) b.style.width = Math.round(p) + "%"; if (e && t && !parar) e.textContent = t; };
    try {
      var som = await somOffline(de, ate, function (p) { bar(p * 30, "Juntando o som do vídeo…"); });
      if (parar) return; if (!som || !som.n) { aviso(som && som.semLer ? "Não consegui ler o som destes arquivos" : "Não achei som no trecho", true); return; }
      var r = await BWLegendas.transcrever({L: som.L, R: som.R, sr: 48000}, {lang: op.lang, cancelar: function () { return parar; }, aoProgredir: function (x) { bar(30 + x.pct * 0.65, "A IA está ouvindo… parte " + x.parte + " de " + x.de); }});
      if (r.erro) { if (r.erro !== "cancelado") aviso(BWLegendas.msg(r.erro).slice(0, 85), true); return; }
      bar(98, "Escrevendo as legendas…");
      var tr = op.velhas.length ? op.velhas[0].trilha : null; P.clips = P.clips.filter(function (x) { return op.velhas.indexOf(x) < 0; });
      var e = legEst(op.est)[2], novos = legCriar(r.palavras, de, {est: op.est, fonte: op.fonte, y: op.y, por: op.por || e.porLeg, trilha: tr});
      if (!novos.length) { aviso("Não achei fala no som do vídeo", true); return; }
      SEL = novos[0].id; tudo();
      aviso("📝 " + novos.length + " legendas prontas" + (r.exato ? "" : " (tempo aproximado)"));
    } catch (err) { aviso("A legenda não deu: " + String(err && err.message || err).slice(0, 60), true); }
    finally { LG_RODANDO = false; fecharJan(j); }
  }
  /* 04/12 (relatórios 🩺 v86 do Android e do iPhone: takes em 7.94→7.95, 20.02×20.00, 32.43→32.45 — o começo do take ia para a grade de 0,05 s e a
     duração fica em centésimos, então toda emenda tinha um BURACO ou uma SOBRA de 0,01–0,02 s: quadro sem take, dois sons juntos por um instante ("som
     forte") e engasgo na passagem): takes vizinhos da mesma camada a menos de 0,055 s um do outro ficam COLADOS no fim exato do anterior. */
  /* 08/12 (estudo ArtCraft): TEMPO EM INTEIROS na fronteira — começo, duração e corte de todo take ficam em milésimos exatos (inteiro de ms ÷ 1000),
     então conta com vírgula que "sobra" (7,940000000001) não se acumula de edição em edição nem cria buraco/sobra de frações na emenda. */
  function ms(x) { return Math.round((+x || 0) * 1000) / 1000; }
  function colarEmendas() { var por = {}, n = 0; P.clips.forEach(function (c) { c.ini = Math.max(0, ms(c.ini)); c.dur = Math.max(0.02, ms(c.dur)); if (c.corte != null) c.corte = Math.max(0, ms(c.corte)); (por[c.trilha] = por[c.trilha] || []).push(c); });
    Object.keys(por).forEach(function (k) { var l = por[k].sort(function (x, y) { return x.ini - y.ini; });
      for (var i = 1; i < l.length; i++) { var fim = Math.round((l[i - 1].ini + l[i - 1].dur) * 100) / 100, d = l[i].ini - fim; if (d !== 0 && Math.abs(d) < 0.055) { l[i].ini = fim; n++; }
        /* 17/12 (🩺 Android: dois takes da MESMA camada um por cima do outro 0,27 s — o render desenhava os dois): pequena sobra na mesma camada não existe; o de trás encosta no fim do anterior (os seguintes se acertam em cadeia) */
        else if (d < 0 && -d < 1 && -d < l[i].dur / 2 && -d < l[i - 1].dur / 2) { l[i].ini = fim; n++; } } });
    return n; }
  function tudo(semHist) { try { padAjustar(); } catch (e) {} colarEmendas(); try { kfAjustar(); } catch (e) {} if (P.trExtra && P.trExtra.length) P.trExtra = P.trExtra.filter(function (t) { return !P.clips.some(function (c) { return c.trilha === t; }); }); desenharTL(); desenharProp(); desenhar(); guardar(); if (!semHist) marcarHist(); }
  function verTransicao(c) { if (!transDe(c) || !anteriorDe(c)) return; parar(); irPara(Math.max(0, c.ini - 0.4)); tocar(); var fim = c.ini + transDe(c) + 0.5, olha = function () { if (!TOCANDO) return; if (T >= fim) parar(); else setTimeout(olha, 60); }; olha(); }
  /* PRÉVIA LEVE (22/11, dono: "o computador é bem exigido"): enquanto se edita, a prévia é desenhada em no máximo 1280 px no lado maior
     (o mesmo "preview scaling" dos editores de mesa); exportar e salvar quadro voltam ao tamanho real. Tudo é medido em % de W/H, então só a nitidez muda. */
  var CHEIA = false; try { CHEIA = localStorage.getItem("ui_ve_previa") === "cheia"; } catch (e) {}
  var FORCAR_REAL = false;
  function tamReal() { return P.fmt === "livre" && P.w && P.h ? [P.w, P.h] : FMT[P.fmt] || FMT["9:16"]; }
  function LEVE() { return IOS || document.documentElement.classList.contains("ve-app"); }
  function escalaPrev() { var f = tamReal(); if (TOCANDO && !GRAV && !CHEIA && !FORCAR_REAL && LEVE()) return Math.min(1, 960 / Math.max(f[0], f[1]));   /* 28/11: no celular, enquanto toca, a prévia é desenhada em até 960 px (parado volta ao tamanho de antes) */ if (NIT.on && !CHEIA && !FORCAR_REAL && !GRAV && document.documentElement.classList.contains("ve-app")) return Math.min(1, 1920 / Math.max(f[0], f[1]));   /* celular: parado vai até Full HD (4K inteiro derruba a memória) */
    return (CHEIA || FORCAR_REAL || GRAV || NIT.on) ? 1 : Math.min(1, 1280 / Math.max(f[0], f[1])); }
  var SAIDA = null;   /* tamanho de saída escolhido na janela de EXPORTAR (ex.: YouTube 4K a partir de um projeto 1080p) */
  function tamanhoReal(sim, saida) { FORCAR_REAL = !!sim; SAIDA = sim && saida ? saida : null; formato(); }
  document.addEventListener("change", function (e) { if (e.target && e.target.id === "veMoLeve") { MOLEVE = e.target.checked; try { localStorage.setItem("ui_ve_moleve", MOLEVE ? "1" : "0"); } catch (x) {} try { desenharTL(); } catch (x) {} aviso(MOLEVE ? "Motions leves no play" : "Motions em qualidade total no play (mais pesado)"); } });
  document.addEventListener("change", function (e) { if (e.target && e.target.id === "vePreviaCheia") { CHEIA = e.target.checked; try { localStorage.setItem("ui_ve_previa", CHEIA ? "cheia" : "leve"); } catch (x) {} formato(); desenharProp(); aviso(CHEIA ? "Prévia em tamanho cheio (mais pesada)." : "Prévia leve ligada: edição mais solta; o vídeo sai no tamanho real."); } });
  function formato() { var f = tamReal(), k = escalaPrev(), par = function (v) { v = Math.round(v * k); return v - v % 2; }; var fw = SAIDA ? SAIDA[0] : par(f[0]), fh = SAIDA ? SAIDA[1] : par(f[1]); if (cv.width !== fw || cv.height !== fh) { cv.width = fw; cv.height = fh; } $("veFmt").value = P.fmt; var l = $("veLivre"); if (l) { l.hidden = P.fmt !== "livre"; $("veLargura").value = f[0]; $("veAltura").value = f[1]; } desenhar(); }

  /* ---------- exportar (gravado pelo navegador, no tempo do vídeo) ---------- */
  function tipoGravacao() { var ts = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]; for (var i = 0; i < ts.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported(ts[i])) return ts[i]; return ""; }
  /* EXPORTAR (22/11, dono: "janela de exportação com ultra qualidade, YouTube 4K, Full HD, Instagram, só o áudio, sequência de imagens,
     outro codec"). op = {mime, ext, vbps, abps, fps, saida:[w,h], nome, audio:"wav"|"m4a"|"opus"}. Grava no tempo do vídeo (MediaRecorder),
     com os ARQUIVOS ORIGINAIS (nunca o proxy) e no tamanho de saída; no fim volta para a prévia leve e para os proxies. */
  function exportar(op) { if (P.clips.some(function (c) { return c.mid && MID[c.mid] && MID[c.mid].falta; })) { aviso(Object.keys(MID).some(function (k) { return MID[k].off; }) ? "Há takes sem o arquivo. Toque em 🔗 RELIGAR na biblioteca." : "Há takes do HD sem acesso. Toque em 🔓 LIBERAR na biblioteca.", true); return; }
    op = op || {};
    if (!P.clips.length) { aviso("A linha do tempo está vazia.", true); return; }
    /* 13/12 (feedback: "os elementos que inseri não foram salvos"): objetos realistas dos elementos (cv:r-…) carregam a foto da internet só quando
       aparecem; o vídeo final não pode começar antes de as fotos estarem prontas (prazo de 8 s; sem internet, segue e avisa). */
    if (!op.__elsOk && window.BWConviteAnim && BWConviteAnim.pronto) { var rr = P.clips.filter(function (c) { return !fora(c) && c.tipo === "elemento" && String(c.el || "").indexOf("cv:r-") === 0; }).map(function (c) { return c.el.slice(3); });
      if (rr.length) { var opE = Object.assign({}, op, {__elsOk: 1}), segue = false, vai = function (ok) { if (segue) return; segue = true; if (!ok) aviso("Alguns objetos realistas não carregaram (sem internet?)", true); exportar(opE); };
        aviso("⏳ Preparando os elementos…", "", 0); Promise.race([BWConviteAnim.pronto(rr).then(function () { return true; }, function () { return false; }), dormir(8000).then(function () { return false; })]).then(vai); return; } }
    var soAudio = !!op.audio, tipo = op.mime || (soAudio ? "" : tipoGravacao());
    if (!soAudio && (!tipo || !cv.captureStream)) { aviso("Este navegador não grava vídeo — use o Chrome ou o app BW", true); return; }
    parar(); var a = audioCtx(); if (a && a.state === "suspended") a.resume();
    /* 18/12 (🩺 Android: o app fechou no render e o projeto não voltou): ANTES de começar, o projeto é gravado na hora + cópia de segurança, e fica a
       marca "render em andamento" (se o app cair, ao reabrir o editor avisa e o 🩺 mostra a etapa). */
    if (!op.copiasFeitas && !op.__elsOk2) { op.__elsOk2 = 1; guardarAgora("antes do render"); try { var bkR = bkReg(true, "antes do render"); if (bkR) gravarRegs([bkR], "cópia antes do render").then(function () { bkLimpar(P.pid); }); } catch (e) {} }
    renderMarca("começo");
    /* 22/12: espaço do aparelho no começo do render vai para o 🩺 (aparelho cheio no meio da gravação é o que estraga o banco do editor) */
    if (!op.copiasFeitas) try { if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { window.__veEspaco = {usado: e.usage || 0, cota: e.quota || 0, t: Date.now()}; try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("render", "render começou · espaço do site: " + Math.round((e.usage || 0) / 1048576) + " MB usados · cabem mais " + Math.round(((e.quota || 0) - (e.usage || 0)) / 1048576) + " MB · " + P.clips.length + " takes · saída " + (op.saida || tamReal()).join("×"), 2); } catch (x) {} }); } catch (e) {}
    /* 02/12 (dono, iPhone: "render de 1 min dando quase uma hora"): no iPhone cada quadro do original (HEVC 4K) era procurado no <video> (~1,7 s por quadro).
       Agora o render usa uma CÓPIA H.264 no tamanho da saída, feita antes tocando o take (rápido) e guardada como o proxy do take — o motor lê ela quadro a quadro. */
    /* 03/12 (regra 319, dono: "mesmo padrão para os dispositivos, adequando a cada ambiente"): no ANDROID vale o mesmo preparo, só para o take PESADO
       (HEVC, acima de Full HD, > 12 Mbps ou que já tem proxy) — o relatório real mostrou 74 s de 105 s esperando quadro dos .MOV HEVC. Take leve segue pelo original. */
    var precisaCopia = function (m) { if (IOS) return true; var mb = m.blob && m.dur ? m.blob.size * 8 / m.dur / 1e6 : 0; return !!PX[m.id] || m.codec === "hevc" || (m.w || 0) * (m.h || 0) > 1920 * 1088 || mb > 12 || !!m.erroDec; };
    var iosCopia = CEL && !soAudio && !op.tempoReal && window.BWProxy && BWProxy.suporta() && window.VideoEncoder;
    if (iosCopia) { var sa = op.saida || tamReal(), cur = Math.min(sa[0], sa[1]), trI = trecho(), dI = trI ? trI[0] : 0, aI = trI ? trI[1] : total(), falt = [], usados = {};
      P.clips.forEach(function (c) { var m = MID[c.mid]; if (fora(c) || c.tipo !== "video" || !m || m.ruim || m.ph || m.avchd || m.rs || m.falta || c.ini >= aI || c.ini + c.dur <= dI || !precisaCopia(m)) return; usados[m.id] = 1;
        var px = PX[m.id], prec = Math.min(cur, Math.min(m.w || cur, m.h || cur)); if ((!px || !px.blob || (px.curto || 0) < prec - 2) && falt.indexOf(m.id) < 0 && !(op.semCopia || {})[m.id]) falt.push(m.id); });
      if (falt.length && !op.copiasFeitas) { if (FILA) { aviso("⏳ Esperando a cópia leve terminar…", "", 0); var esp = setInterval(function () { if (!FILA) { clearInterval(esp); exportar(op); } }, 500); return; }
        /* 02/12 23h: a cópia fica SOZINHA — todos os players e motores da prévia são fechados antes (o iPhone tem poucos decodificadores; com 4 players
           abertos o take da cópia não recebia dados) e cada take diz no registro se deu, quanto levou ou por que não deu. */
        encZerar(); $("veProg").value = 0; ocup(1); $("veOcupTxt").textContent = "Preparando os takes para o render (" + falt.length + ")… deixe esta tela aberta"; encEtapa(1, "indo", falt.length + " take(s)");
        encNota("início · saída " + sa[0] + "×" + sa[1] + " · " + falt.length + " take(s) sem cópia de " + cur + " px · players abertos " + Object.keys(EL).length);
        try { Object.keys(EL).forEach(soltarEl); motorFechar(); if (NIT && NIT.els) Object.keys(NIT.els).forEach(function (q) { try { soltarMidia(NIT.els[q]); } catch (e) {} delete NIT.els[q]; }); } catch (e) {}
        filaProxy(falt, cur).then(function () { var sem = {}, fimC = window.__veCopiaFim || {}; falt.forEach(function (k) { if (!PX[k] || (PX[k].curto || 0) < Math.min(cur, Math.min(MID[k].w || cur, MID[k].h || cur)) - 2) sem[k] = 1; });
          var nSem = Object.keys(sem).length; ocup(0);
          if (fimC.cancelado) { encNota("preparo cancelado"); aviso("Exportação cancelada."); return; }
          if (nSem) { encEtapa(1, "erro", nSem + " sem cópia"); encNota(nSem + " take(s) ficaram sem cópia: " + (fimC.falhas || []).join("; ").slice(0, 300));
            var segL = Math.round(((trI ? trI[1] - trI[0] : total()) * (op.fps || 30)) * 1.7 / 60);
            if (!confirm("Não consegui preparar " + nSem + " take(s) para o render rápido:\n" + ((fimC.falhas || []).slice(0, 3).join("\n") || "sem motivo informado") + "\n\nContinuar pelo caminho lento (pode levar perto de " + segL + " min)?\nCANCELAR = parar e mandar o 🩺 diagnóstico.")) { aviso("Render parado. Mande o 🩺 — ele diz o motivo de cada take.", true); return; } }
          exportar(Object.assign({}, op, {copiasFeitas: 1, semCopia: sem})); }); return; }
      iosCopia = (IOS || Object.keys(usados).length > 0) && Object.keys(usados).every(function (k) { return PX[k] && PX[k].blob; });
      if (!iosCopia && Object.keys(usados).length) encNota("cópias NÃO usadas: " + Object.keys(usados).filter(function (k) { return !(PX[k] && PX[k].blob); }).map(function (k) { return (MID[k].nome || k) + (PX[k] ? " sem arquivo da cópia" : " sem cópia"); }).join("; ").slice(0, 200)); }
    window.__veRenderCopia = !!iosCopia;
    usarOriginais(!iosCopia); if (!soAudio) tamanhoReal(true, op.saida);   /* tamanho de saída, nunca o da prévia leve */
    var fps = op.fps || 30, fluxo = null, mr = null, partes = [], wav = null, cancelado = false;
    function voltar() { GRAV = null; tamanhoReal(false); usarOriginais(false); ocup(0); if (fluxo) fluxo.getVideoTracks().forEach(function (t) { t.stop(); }); }
    function entregar(blob, nome) {
      window.__veSaida = {blob: blob, tipo: blob.type, bytes: blob.size, nome: nome, op: op};
      var url = URL.createObjectURL(blob), vd = $("veVideoPronto"); vd.hidden = soAudio && op.audio !== "m4a" && op.audio !== "opus" ? true : false; vd.src = url;
      $("veBaixar").href = url; $("veBaixar").download = nome;
      $("veSaidaTxt").textContent = (soAudio ? "Áudio pronto · " : "Vídeo pronto · ") + (blob.size / 1048576).toFixed(1).replace(".", ",") + " MB · " + nome + (!soAudio && !/mp4/.test(blob.type) ? " · WebM" : "");
      $("veSaida").hidden = false; $("veSaida")._blob = blob; $("veSaida")._nome = nome;
      salvarNaPasta("export", nome, blob).then(function (ok) { if (ok) $("veSaidaTxt").textContent += " · salvo na pasta " + ok; });
      paraGaleria(blob).then(function (onde) { if (onde && $("veSaida")._blob === blob) $("veSaidaTxt").textContent += " · " + onde; });
    }
    /* 04/12 (dono, Android: "ao finalizar o render, o arquivo ir direto para a galeria, mantendo a página de compartilhamento"): no app Android o arquivo é
       gravado na galeria pelo lado nativo (BWGaleriaNativa → Movies/Brightway); no Chrome do Android é baixado sozinho (pasta Download, que a galeria mostra).
       iPhone: o navegador não deixa gravar em Fotos sem o toque em "Salvar vídeo" — continua pela folha de compartilhar. PC: como estava (pasta de exportações). */
    async function paraGaleria(blob) { if (IOS || !/Android/i.test(navigator.userAgent)) return "";
      var f = arquivoSaida(), N = window.BWGaleriaNativa;
      try { if (N && N.novo) { var id = N.novo(); if (!id) return ""; var PED = 3 * 1048576;
          for (var pos = 0; pos < blob.size; pos += PED) { var u8 = new Uint8Array(await blob.slice(pos, pos + PED).arrayBuffer()), s = ""; for (var i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
            if (!N.pedaco(id, btoa(s))) return ""; await new Promise(function (r) { setTimeout(r, 0); }); }
          var r = String(N.salvar(id, f.name, f.type) || ""); encNota("galeria: " + r); return r.indexOf("ok:") === 0 ? "✓ salvo na galeria (" + r.slice(3) + ")" : ""; }
        if (/BW-Android/.test(navigator.userAgent)) return "";   /* app antigo, sem a peça nativa: o link de baixar abriria o compartilhar sozinho */
        var a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 120000);
        encNota("galeria: baixado pelo navegador"); return "✓ baixado no aparelho (pasta Download, aparece na galeria)"; } catch (e) { encNota("galeria: não deu — " + (e && e.message)); return ""; } }
    var base = (op.nome || (P.nome || "video-brightway")).replace(/[^\w\-]+/g, "-");
    /* 01/12 (dono: "no render ele fica tocando a mídia; tem como fazer o render sem a mídia tocar?" + iPhone gravando preto): RENDER SEM TOCAR —
       o vídeo é desenhado quadro a quadro (cada take é posto no ponto exato e ESPERADO) e codificado no aparelho; o som é misturado à parte, sem alto-falante.
       Não depende de play (o iPhone recusa/atrasa play fora do toque). Só cai na gravação em tempo real se o aparelho não tiver o codificador. */
    var modoR = ""; try { modoR = localStorage.getItem("ui_ve_render") || ""; } catch (e) {}
    if (!op.tempoReal && modoR !== "tempo" && (op.audio === "wav" || (!soAudio && window.BWReelsCelular && window.VideoEncoder && (/mp4/.test(tipo) || modoR === "sem-tocar")))) {
      renderSemTocar(op, {entregar: entregar, voltar: voltar, base: base}); return; }
    if (op.audio === "wav") {
      if (!ACTX || !MESTRE) { voltar(); aviso("O som não ligou neste navegador.", true); return; }
      var L = [], R = [], proc = ACTX.createScriptProcessor(4096, 2, 2); proc.onaudioprocess = function (ev) { if (!GRAV || !TOCANDO || GRAV.esperando || !GRAV.iniciou) return; L.push(new Float32Array(ev.inputBuffer.getChannelData(0))); R.push(new Float32Array(ev.inputBuffer.getChannelData(1))); };
      MESTRE.connect(proc); proc.connect(ACTX.destination);
      wav = {fim: function () { try { MESTRE.disconnect(proc); proc.disconnect(); } catch (e) {} if (cancelado) return; entregar(wavDe(L, R, ACTX.sampleRate, op.bits || 24), base + ".wav"); }};
    } else {
      fluxo = soAudio ? new MediaStream() : cv.captureStream(fps); if (DEST) DEST.stream.getAudioTracks().forEach(function (t) { fluxo.addTrack(t); });
      var cfgR = {mimeType: tipo}; if (!soAudio) cfgR.videoBitsPerSecond = Math.round(op.vbps || lim(6e6 * cv.width * cv.height / (720 * 1280), 4e6, 40e6)); cfgR.audioBitsPerSecond = op.abps || 192000;
      try { mr = new MediaRecorder(fluxo, cfgR); } catch (e) { voltar(); aviso("Este navegador não grava nesse formato (" + tipo + "). Escolha outro na janela de exportar.", true); return; }
      mr.ondataavailable = function (e) { if (e.data && e.data.size) partes.push(e.data); };
      mr.onstop = function () { var tp = (tipo.split(";")[0]) || (soAudio ? "audio/webm" : "video/webm"); voltar(); if (cancelado) { aviso("Exportação cancelada."); return; }
        var ext = op.ext || (/mp4/.test(tp) ? (soAudio ? "m4a" : "mp4") : soAudio ? "webm" : "webm");
        entregar(new Blob(partes, {type: tp}), base + "." + ext); };
    }
    var trE = trecho(), tDe = trE ? trE[0] : 0, tAte = trE ? trE[1] : total(), tDur = tAte - tDe;
    GRAV = {de: tDe, ate: tAte, prog: function (p) { $("veProg").value = p; $("veOcupTxt").textContent = (soAudio ? "Gravando o áudio" : "Gravando o vídeo") + " · " + Math.round(p * 100) + "% · faltam " + fmtT(tDur * (1 - p)) + " — deixe esta tela aberta"; },
      pausar: function () { if (mr && mr.state === "recording") { try { mr.pause(); } catch (e) {} } $("veOcupTxt").textContent = "⏳ Esperando o take carregar… a gravação continua sozinha"; },
      retomar: function () { GRAV.iniciou = 1; if (mr) { try { if (mr.state === "inactive") mr.start(500); else if (mr.state === "paused") mr.resume(); } catch (e) {} } },
      fim: function () { var nf = GRAV && GRAV.faltas; setTimeout(function () { if (mr) { try { if (mr.state === "inactive") mr.start(); mr.stop(); } catch (e) {} } else { var w = wav; voltar(); if (w) w.fim(); } if (nf) setTimeout(function () { aviso("⚠ " + nf + " trecho(s) não carregaram a tempo — faça o ⚡ PROXY desses takes e exporte de novo.", true); }, 400); }, 180); },
      cancelar: function () { cancelado = true; parar(); if (mr) { try { mr.stop(); } catch (e) {} } else { voltar(); aviso("Exportação cancelada."); } }};
    $("veOcupTxt").textContent = (soAudio ? "Gravando o áudio… " : "Gravando o vídeo… ") + "deixe esta tela aberta (" + fmtT(tDur) + (trE ? " · só o trecho marcado" : "") + ")"; $("veProg").value = 0; ocup(1);
    T = tDe; desenhar(); setTimeout(function () { tocar(); }, 450);   /* o gravador começa no 1º quadro de verdade (esperaGrav → retomar) */
  }
  /* ---------- RENDER SEM TOCAR (01/12) ---------- */
  async function somOffline(de, ate, prog) {
    var O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O || !window.BWProxy || !BWProxy._lerSom) return null;
    try { await duckPreparar(); } catch (e) {}
    var SR = 48000, N = Math.max(1, Math.ceil((ate - de) * SR)), oc = new O(2, N, SR);
    if (P.clips.some(function (c) { return c.sib || c.eco; })) await wkCarregar(oc);
    if (P.clips.some(vozIA)) await vozCarregar(oc);
    var cl = P.clips.filter(function (c) { return temSom(c) && !fora(c) && !trMuda(c.trilha) && ganhoTake(c) > 0 && c.ini < ate && c.ini + c.dur > de && MID[c.mid] && MID[c.mid].blob; });
    var porMid = {}; cl.forEach(function (c) { (porMid[c.mid] = porMid[c.mid] || []).push(c); });
    var ids = Object.keys(porMid), usados = 0, semLer = 0;
    for (var i = 0; i < ids.length; i++) { if (prog) prog(i / ids.length);
      var s = null, o0 = 0, mA = MID[ids[i]];
      try { if (mA.avchd) {   /* take de filmadora lido no lugar: só o trecho que os clipes usam */
          var a0 = Infinity, b0 = 0; porMid[ids[i]].forEach(function (c) { var v0 = vel(c), x0 = (c.corte || 0) + (Math.max(c.ini, de) - c.ini) * v0, x1 = (c.corte || 0) + (Math.min(c.ini + c.dur, ate) - c.ini) * v0; if (x0 < a0) a0 = x0; if (x1 > b0) b0 = x1; });
          o0 = Math.max(0, a0 - 0.05); s = await mA.avchd.lerSom(o0, b0 + 0.05); }
        else s = await BWProxy._lerSom(mA.blob, {}); } catch (e) { s = null; }
      if (!s || !s.L || !s.L.length) { if (MID[ids[i]].tipo === "audio") semLer++; continue; }
      var sr = s.sr || SR;
      porMid[ids[i]].forEach(function (c) {
        var v = vel(c), ta = Math.max(c.ini, de), tb = Math.min(c.ini + c.dur, ate), a = (c.corte || 0) + (ta - c.ini) * v - o0, b = (c.corte || 0) + (tb - c.ini) * v - o0;
        var ia = Math.max(0, Math.floor(a * sr)), ib = Math.min(s.L.length, Math.ceil(b * sr)); if (ib - ia < 2) return;
        var buf = oc.createBuffer(2, ib - ia, sr); buf.getChannelData(0).set(s.L.subarray(ia, ib)); buf.getChannelData(1).set((s.R || s.L).subarray(ia, ib));
        /* 03/12: sem estalo na emenda do arquivo exportado — 6 ms de subida e de descida nas pontas de cada pedaço de som */
        var nfd = Math.min(Math.round(0.006 * sr), (ib - ia) >> 1); for (var chd = 0; chd < 2; chd++) { var dd = buf.getChannelData(chd), nn = dd.length; for (var qd = 0; qd < nfd; qd++) { var kd = qd / nfd; dd[qd] *= kd; dd[nn - 1 - qd] *= kd; } }
        var src = oc.createBufferSource(), ult = src; src.buffer = buf; src.playbackRate.value = v;
        var adi = 0; if (somLigado(c)) { var kc = somCfg(c, oc), hp = oc.createBiquadFilter(), lp = oc.createBiquadFilter(), pk = oc.createBiquadFilter(), cp = oc.createDynamicsCompressor(), xs = somExtras(oc);
          hp.type = "highpass"; hp.frequency.value = kc.hp; lp.type = "lowpass"; lp.frequency.value = kc.lp; pk.type = "peaking"; pk.frequency.value = 3000; pk.Q.value = 0.9; pk.gain.value = kc.pk;
          cp.threshold.value = kc.thr; cp.ratio.value = kc.ratio; cp.attack.value = 0.005; cp.release.value = 0.2; cp.knee.value = 6; somExtrasAplicar(xs, kc, null);
          src.connect(hp); hp.connect(lp); lp.connect(xs.ent); xs.sai.connect(pk); pk.connect(cp); ult = cp; if (xs.vz) adi = VOZ_ATR; }   /* a limpeza atrasa 34,5 ms: o som sai adiantado isso, e a boca bate */
        var tocarSrc = function () { var q = ta - de - adi; if (q >= 0) src.start(q); else src.start(0, Math.min(-q * v, buf.duration)); };
        var g = oc.createGain(), G = ganhoTake(c), val = function (t) { return lim(G * fade(c, t), 0, 4); }; ult.connect(g); g.connect(oc.destination);
        if ((c.duck && duckRegs(c).length || c.kf && c.kf.vol && c.kf.vol.length) && tb - ta > 0.05) { var nc = Math.max(2, Math.ceil((tb - ta) / 0.02) + 1), cur = new Float32Array(nc); for (var qc = 0; qc < nc; qc++) { var tq = ta + (tb - ta) * qc / (nc - 1); cur[qc] = lim(G * fade(c, tq) * duckG(c, tq) * volK(c, tq), 0, 4); } g.gain.setValueCurveAtTime(cur, ta - de, tb - ta); tocarSrc(); usados++; return; }
        g.gain.setValueAtTime(val(ta), ta - de);
        if (c.fin > 0 && c.ini + c.fin > ta) { var tf = Math.min(c.ini + c.fin, tb); g.gain.linearRampToValueAtTime(val(tf), tf - de); }
        var fo = c.ini + c.dur - (c.fout || 0); if (c.fout > 0 && fo < tb) { if (fo > ta) g.gain.setValueAtTime(val(fo), fo - de); g.gain.linearRampToValueAtTime(val(tb - 0.0005), tb - de); }
        tocarSrc(); usados++; });
      s = null; }
    if (!usados) return {L: new Float32Array(N), R: new Float32Array(N), n: 0, semLer: semLer};
    var ab = await oc.startRendering(); return {L: ab.getChannelData(0), R: ab.getChannelData(1), n: usados, semLer: semLer};
  }
  /* 01/12: trechos sem nenhuma imagem (nem vídeo, foto, texto ou elemento) dentro do que vai ser exportado — saem pretos; o editor avisa */
  function buracos(de, ate) { var l = P.clips.filter(function (c) { return !fora(c) && c.tipo !== "audio" && c.ini < ate && c.ini + c.dur > de; }).map(function (c) { return [Math.max(de, c.ini), Math.min(ate, c.ini + c.dur)]; }).sort(function (a, b) { return a[0] - b[0]; }), r = [], t = de;
    l.forEach(function (x) { if (x[0] - t >= 0.12) r.push([Math.round(t * 100) / 100, Math.round(x[0] * 100) / 100]); t = Math.max(t, x[1]); }); if (ate - t >= 0.12) r.push([Math.round(t * 100) / 100, Math.round(ate * 100) / 100]); return r; }
  var PRB = null;
  function temPixel(e) { try { if (!PRB) { PRB = document.createElement("canvas"); PRB.width = PRB.height = 8; PRB.x = PRB.getContext("2d", {willReadFrequently: true}); } PRB.x.clearRect(0, 0, 8, 8); PRB.x.drawImage(e, 0, 0, 8, 8);
      var d = PRB.x.getImageData(0, 0, 8, 8).data; for (var i = 3; i < d.length; i += 4) if (d[i]) return true; return false; } catch (x) { return true; } }
  /* o take está de fato com o quadro pedido? (só no render) — pixel no canvas + quadro novo apresentado depois do pulo (ou o tempo do quadro bate) */
  function quadroPend(o) { var e = o.e; if (!o.ativo) return false; if (!temPixel(e)) return true;
    if (o.vfOff || !e.requestVideoFrameCallback) return false;
    if (!e.__vfN) { if (!o.vf0) o.vf0 = performance.now(); if (performance.now() - o.vf0 > 1500) { o.vfOff = 1; return false; } return true; }   /* nenhum quadro apresentado ainda neste take: espera (no máx. 1,5 s) */
    if (o.vfAntes == null) return false;
    if ((e.__vfN || 0) > o.vfAntes || Math.abs((e.__vfT || 0) - e.currentTime) <= 0.06) { o.vfFalha = 0; return false; }
    if (performance.now() - (o.pulo || 0) > 450) { o.vfFalha = (o.vfFalha || 0) + 1; if (o.vfFalha >= 3) o.vfOff = 1; o.vfAntes = null; return false; }   /* o navegador não avisou: segue (3 vezes seguidas = desliga a conferência nesse take) */
    return true; }
  var RSERV = {};   /* 02/12: takes cujo quadro deste instante veio do motor no render (o <video> deles não precisa estar pronto) */
  function pendRender() { return mavPend() || Object.keys(EL).some(function (k) { var o = EL[k], e = o.e; if (RENDER && window.__veRenderCopia && (RSERV[k] || !o.ativo)) return false; return e.tagName === "VIDEO" && e.getAttribute("src") && (e.seeking || e.readyState < 2 || (RENDER && quadroPend(o))); }); }
  function esperaRender(ms) { return new Promise(function (ok) { var t0 = performance.now(); (function v() { if (!pendRender()) ok(true); else if (performance.now() - t0 > ms) ok(false); else setTimeout(v, 8); })(); }); }
  async function renderSemTocar(op, x) {
    var soAudio = !!op.audio, trE = trecho(), tDe = trE ? trE[0] : 0, tAte = trE ? trE[1] : total(), tDur = tAte - tDe, cancel = false, fps = op.fps || 30, ini = performance.now(), motFal = 0, faltas = 0, seguidas = 0, chutes = 0, faltaEm = [], feitos = 0, erro = null, saida = null;
    var txt = function (s) { $("veOcupTxt").textContent = s; };
    $("veProg").value = 0; ocup(1); txt("Preparando o som… a mídia não toca durante o render"); if (!op.copiasFeitas) encZerar(); encEtapa(2, "indo");
    encNota("render " + cv.width + "×" + cv.height + " · " + tDur.toFixed(1) + " s · " + (window.__veRenderCopia ? "pelas cópias (motor)" : IOS ? "iPhone SEM cópias (caminho lento)" : CEL ? "celular pelos originais (sem take pesado ou sem cópia)" : "pelo motor/originais"));
    if (CEL) try { Object.keys(EL).forEach(soltarEl); } catch (e) {}   /* celular: nenhum player da prévia fica aberto disputando o decodificador — 18/12 (🩺 Android: 11 players abertos e 11 erros de decodificação quando o app caiu no render) vale também para o Android */
    GRAV = {render: 1, prog: function () {}, fim: function () {}, cancelar: function () { cancel = true; }}; RENDER = true; RFPS = fps; MOTFORA = {}; MOTFALTA = []; MOTUSO = 0; if (BKP) BKP.__ok = 0; Object.keys(EL).forEach(function (q) { EL[q].chutes = 0; EL[q].vfOff = 0; EL[q].vfFalha = 0; EL[q].vfAntes = null; EL[q].vf0 = 0; });
    /* 02/12 (dono: "render rápido e que não haja nada rodando junto"): o render fica SOZINHO — proxy na fila espera, as prévias da biblioteca e as
       miniaturas já param com GRAV, os decodificadores da prévia são fechados (a placa fica só para o render) e a tela não apaga. */
    var travaTela = null; try { if (navigator.wakeLock) travaTela = await navigator.wakeLock.request("screen"); } catch (e) {}
    try { motorFechar(null, "#o"); motorFechar(null, "#p"); if (NIT && NIT.els) Object.keys(NIT.els).forEach(function (q) { try { soltarMidia(NIT.els[q]); } catch (e) {} delete NIT.els[q]; }); } catch (e) {}
    RFRENTE = cv.width * cv.height > 4.5e6 ? 10 : 24; try { if (window.VEMotor && VEMotor.reservar) VEMotor.reservar(cv.width * cv.height * (RFRENTE + 30)); } catch (e) {}   /* quantos quadros o motor adianta (menos em 4K) e lugar na fila para eles */
    var desenhos = 0, TR = {som: 0, motor: 0, desenho: 0, espera: 0}, tr0 = performance.now(), em0 = window.VEMotor ? VEMotor.estat() : {};
    try {
      var som = null; try { som = await somOffline(tDe, tAte, function (p) { $("veProg").value = p * 0.04; }); } catch (e) { som = null; } TR.som = performance.now() - tr0;
      if (cancel) throw new Error("cancelado");
      if (som && som.n && pad().lufsOn && (!navigator.webdriver || window.__veNormTeste)) { try { var nz = normalizarSaida(som, pad().lufs || -14); window.__veNorm = nz; if (nz.ganho || nz.limitou) encNota("volume padrão: estava em " + nz.lufs.toFixed(1) + " LUFS → " + (pad().lufs || -14) + " (" + (nz.ganho >= 0 ? "+" : "") + nz.ganho.toFixed(1) + " dB" + (nz.limitou ? ", picos segurados em −1 dB" : "") + ")"); } catch (e) {} }
      encNota("som " + (som && som.n ? "pronto" : "sem som") + " em " + (TR.som / 1000).toFixed(1) + " s" + (som && som.semLer ? " · não li " + som.semLer + " arquivo(s)" : "")); encEtapa(3, "indo"); var encT = 0, encUlt = performance.now();
      if (soAudio) { if (!som) throw new Error("sem-codificador"); saida = {blob: wavDe([som.L], [som.R], 48000, op.bits || 24), nome: x.base + ".wav"}; }
      else {
        var res = await BWReelsCelular.gerar({largura: cv.width, altura: cv.height, fps: fps, duracao: tDur, som: som && som.n ? som : null, audioCtx: ACTX, alturaSaida: cv.height, vbps: op.vbps, nota: encNota, cancelar: function () { return cancel; },
          desenhar: async function (t, ctx, ow, oh) {
            T = Math.min(tAte, tDe + t); var mu0 = MOTUSO; RSERV = {};
            var ativosR = P.clips.filter(function (c) { return c.tipo === "video" && !fora(c) && T >= c.ini && T < c.ini + c.dur; }).map(function (c) { return c.id; }).join("+");   /* registro: cada troca de take e cada quadro demorado */
            if (ativosR !== encT) { encNota("T=" + T.toFixed(2) + " · take " + (P.clips.filter(function (c) { return ativosR.split("+").indexOf(c.id) >= 0; }).map(function (c) { return (MID[c.mid] || {}).nome || c.id; }).join(" + ") || "nenhum") + " · quadro " + feitos); encT = ativosR; }
            var encQ0 = performance.now();
            for (var pm = 0; pm < 3; pm++) { MOTFALTA = []; tr0 = performance.now(); desenhar(); TR.desenho += performance.now() - tr0; desenhos++; if (!MOTFALTA.length) break; var lf = MOTFALTA; MOTFALTA = []; tr0 = performance.now();   /* 01/12: quadro exato pelo motor (sem play, sem procurar no <video>) */
              var rs = await Promise.all(lf.map(function (f) { return f.abrir ? new Promise(function (ok) { var t0 = performance.now(); (function v() { if (MOT[f.k] !== 1 || performance.now() - t0 > 15000) ok(MOT[f.k] === 2); else setTimeout(v, 20); })(); }) : VEMotor.exato(f.k, f.t, 6000, {n: RFRENTE, passo: f.passo}); }));
              TR.motor += performance.now() - tr0;
              rs.forEach(function (r, i) { if (!r && !lf[i].abrir) { MOTFORA[lf[i].ch] = 1; motFal++; if (motFal > 6) MOTFORA[lf[i].k] = 1; } }); }
            var jaVale = (!IOS || (window.__veRenderCopia && MOTUSO > mu0)) && !MOTFALTA.length && !pendRender();   /* 02/12: tudo veio pronto do motor (ou de imagem/texto) — o quadro desenhado acima já é o certo; antes era desenhado mais 2 vezes */
            for (var k = jaVale ? 4 : 0; k < 4; k++) { desenhar(); desenhos++; if (k && !pendRender()) break;
              if (IOS) Object.keys(EL).forEach(function (q) { var o = EL[q], e = o.e; if (e.tagName !== "VIDEO" || o.kick || !e.getAttribute("src") || (e.readyState >= 2 && (!o.ativo || o.chutes >= 3 || temPixel(e)))) return; o.chutes = (o.chutes || 0) + 1; chutes++;   /* iPhone: o 1º quadro só vem depois de um play (mudo, não precisa de toque) */
                o.kick = 1; var mu = e.muted; e.muted = true; var fimK = function () { try { e.pause(); } catch (z) {} e.muted = mu; o.kick = 0; }, pr; try { pr = e.play(); } catch (z) {} if (pr && pr.then) pr.then(function () { setTimeout(fimK, 60); }, fimK); else setTimeout(fimK, 60); });
              tr0 = performance.now(); var okQ = await esperaRender(seguidas >= 3 ? 250 : (BKP && BKP.__ok ? 8000 : 4000)); TR.espera += performance.now() - tr0;
              if (!okQ) { if (!(BKP && BKP.__ok) && k < 3) continue;   /* ainda não há nenhum quadro bom: insiste (novo play mudo) antes de gravar preto */
                faltas++; seguidas++; if (faltaEm.length < 12) faltaEm.push(+T.toFixed(2)); break; } else seguidas = 0; }
            if (IOS && !jaVale) { var frio = false; Object.keys(EL).forEach(function (q) { var o = EL[q]; if (o.e.tagName === "VIDEO" && o.e.readyState >= 2 && !o.q1) { o.q1 = 1; frio = true; } });   /* 01/12 (vídeo do dono com 1 quadro preto na emenda): 1º quadro de um player novo — espera o quadro chegar ao canvas */
              if (frio) { await new Promise(function (r) { setTimeout(r, 140); }); desenhar(); await esperaRender(2000); desenhar(); } }
            ctx.drawImage(cv, 0, 0, ow, oh); feitos++;
            var encDq = performance.now() - encQ0; if (encDq > 1500 && performance.now() - encUlt > 3000) { encUlt = performance.now(); encNota("quadro lento em T=" + T.toFixed(2) + ": " + Math.round(encDq) + " ms · motor " + (MOTUSO > mu0 ? "sim" : "não") + " · faltas " + faltas); }
            var p = Math.min(1, (t + 1 / fps) / tDur), gasto = (performance.now() - ini) / 1000; $("veProg").value = 0.04 + p * 0.9;
            txt("Renderizando o vídeo · " + Math.round(p * 100) + "% · faltam " + tempoTxt(p > 0.02 ? gasto * (1 - p) / p : null) + " — a mídia não toca; deixe esta tela aberta"); },
          aoProgredir: function (e) { if (e && e.pct >= 93) { txt(e.etapa + "…"); encEtapa(4, "indo"); } }});
        saida = {blob: res.blob.type ? res.blob : new Blob([res.blob], {type: "video/mp4"}), nome: x.base + ".mp4", res: res};
      }
    } catch (e) { erro = e; }
    RENDER = false; MOTFALTA = []; motorFechar(null, "#r"); try { if (window.VEMotor && VEMotor.reservar) VEMotor.reservar(0); } catch (e) {} T = cancel || erro ? tDe : tAte; x.voltar(); try { if (travaTela) travaTela.release(); } catch (e) {}
    encNota(cancel ? "cancelado em T=" + T.toFixed(2) : erro ? "PAROU: " + (erro && erro.message || erro) + " · quadros " + feitos : "pronto · " + feitos + " quadros em " + ((performance.now() - ini) / 1000).toFixed(1) + " s · sem carregar " + faltas); if (!cancel && !erro) encEtapa(4, "ok");
    if (cancel) { aviso("Exportação cancelada."); return; }
    if (erro) { if (!feitos && !soAudio || /sem-codificador/.test(String(erro && erro.message))) { exportar(Object.assign({}, op, {tempoReal: 1})); return; }   /* o aparelho não tem o codificador: grava em tempo real, como antes */
      aviso("O render parou: " + (erro && erro.message || erro), true); return; }
    x.entregar(saida.blob, saida.nome); var tpG = (saida.res && saida.res.tempos) || {}, seg1 = function (x) { return Math.round((x || 0) / 100) / 10; };
    window.__veRender = {tempos: {som: seg1(TR.som), motor: seg1(TR.motor), desenho: seg1(TR.desenho), espera: seg1(TR.espera), codificar: seg1(tpG.quadro), filaCod: seg1(tpG.fila), fim: seg1(tpG.fim), somFim: seg1(tpG.som), cods: tpG.cods || 1}, motorSt: (function () { var e = window.VEMotor ? VEMotor.estat() : {}, d = function (k) { return Math.round((e[k] || 0) - (em0[k] || 0)); }; return {lerMs: d("lerMs"), convMs: d("convMs"), decod: d("decod"), pulados: d("pulados"), entregues: d("entregues"), reinicios: d("reinicios"), convPagMs: d("convPagMs")}; })(), quadros: feitos, desenhos: desenhos, faltas: faltas, som: som ? som.n : -1, somInfo: saida.res && saida.res.somInfo, seg: (performance.now() - ini) / 1000, chutes: chutes, motor: MOTUSO, motorFalhou: motFal, faltaEm: faltaEm, vfOff: Object.keys(EL).filter(function (q) { return EL[q].vfOff; }).length, vf: !!(window.HTMLVideoElement && HTMLVideoElement.prototype.requestVideoFrameCallback)};
    if (window.VEDiag && VEDiag.nota) VEDiag.nota("render", "render: " + feitos + " quadros em " + Math.round(window.__veRender.seg) + " s · sem carregar " + faltas + (faltaEm.length ? " (em " + faltaEm.join(", ") + " s)" : "") +  " · tempos (s): som " + window.__veRender.tempos.som + ", esperando quadro " + window.__veRender.tempos.motor + " + " + window.__veRender.tempos.espera + ", desenhando " + window.__veRender.tempos.desenho + " (" + desenhos + "×), codificando " + window.__veRender.tempos.codificar + " + fila " + window.__veRender.tempos.filaCod + " (" + window.__veRender.tempos.cods + " codificador" + (window.__veRender.tempos.cods > 1 ? "es" : "") + ")" + ", fechando " + window.__veRender.tempos.fim + ", som e arquivo " + window.__veRender.tempos.somFim + " [" + ((saida.res && saida.res.somInfo) || "").slice(0, 40) + "]" + " · motor " + MOTUSO + (motFal ? " (falhou " + motFal + ")" : "") + " (decodificou " + window.__veRender.motorSt.decod + ", pulou " + window.__veRender.motorSt.pulados + ", entregou " + window.__veRender.motorSt.entregues + ", recomeçou " + window.__veRender.motorSt.reinicios + "×" + "; lendo " + seg1(window.__veRender.motorSt.lerMs) + " s, convertendo " + seg1(window.__veRender.motorSt.convMs) + " s + " + seg1(window.__veRender.motorSt.convPagMs || 0) + " s na página)" + " · plays de aquecer " + chutes + " · aviso de quadro " + (window.__veRender.vf ? "sim" : "não") + (window.__veRender.vfOff ? " (desligado em " + window.__veRender.vfOff + ")" : ""), faltas ? 3 : 1);
    var bur = buracos(tDe, tAte); window.__veRender.buracos = bur;
    if (!faltas && !soAudio && bur.length) setTimeout(function () { aviso("⚠ Há " + (bur.length > 1 ? bur.length + " espaços vazios" : "um espaço vazio") + " na linha do tempo (em " + fmtT(bur[0][0]) + ") — sai preto no vídeo.", true); }, 400);
    else if (faltas) setTimeout(function () { aviso("⚠ " + faltas + " quadro(s) não carregaram — faça o ⚡ PROXY desses takes e exporte de novo.", true); }, 400);
    else if (som && som.semLer) setTimeout(function () { aviso("⚠ Não consegui ler o som de " + som.semLer + " arquivo(s).", true); }, 400);
  }
  function wavDe(L, R, sr, bits) {
    var n = L.reduce(function (t, x) { return t + x.length; }, 0), by = bits === 16 ? 2 : 3, buf = new ArrayBuffer(44 + n * 2 * by), v = new DataView(buf), p = 0;
    function txt(t) { for (var i = 0; i < t.length; i++) v.setUint8(p++, t.charCodeAt(i)); } function u32(x) { v.setUint32(p, x, true); p += 4; } function u16(x) { v.setUint16(p, x, true); p += 2; }
    txt("RIFF"); u32(36 + n * 2 * by); txt("WAVE"); txt("fmt "); u32(16); u16(1); u16(2); u32(sr); u32(sr * 2 * by); u16(2 * by); u16(bits === 16 ? 16 : 24); txt("data"); u32(n * 2 * by);
    var max = bits === 16 ? 32767 : 8388607;
    for (var b = 0; b < L.length; b++) for (var i = 0; i < L[b].length; i++) for (var c = 0; c < 2; c++) { var s = Math.max(-1, Math.min(1, (c ? R : L)[b][i])), x = Math.round(s * max);
      if (by === 2) { v.setInt16(p, x, true); p += 2; } else { v.setUint8(p++, x & 255); v.setUint8(p++, (x >> 8) & 255); v.setUint8(p++, (x >> 16) & 255); } }
    return new Blob([buf], {type: "audio/wav"});
  }

  /* ---------- ligações ---------- */
  /* 23/11 (dono, iPhone: "clica e não abre nada"): no iPhone o seletor só abre com toque DIRETO num <input file> ou no <label> dele — o click() por
     código não abria. O ＋ IMPORTAR é um <label for="veArq"> (video.html) e o input mora dentro dele; aqui fica só o caminho do teclado. */
  $("veImportar").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); abrirImportar(); } });
  $("veImportar").addEventListener("click", function (e) { if (!refOk()) return; e.preventDefault(); escolherRef(); }, true);   /* PC: seletor por referência (o vídeo não é copiado) */
  $("veArq").onchange = function () { var fs = [].slice.call(this.files || []); this.value = ""; if (fs.length) importar(fs); };
  $("veCriacoes").onclick = criacoes;
  $("veArqTroca").onchange = function () { var f = (this.files || [])[0]; this.value = ""; substituirCom(f); };
  $("veTexto").onclick = function () { return addTexto.apply(this, arguments); };
  function menuElementos(x, y) { var itens = Object.keys(ELEMENTOS).map(function (k) { return {rot: ELEMENTOS[k], fn: function () { addElemento(k); }}; });
    if (window.BWFerr && BWFerr.menu) BWFerr.menu(x, y, itens, "ELEMENTO ANIMADO", true); else addElemento("fogo"); }
  if ($("veElem")) $("veElem").onclick = function (e) { var r = this.getBoundingClientRect(); menuElementos(r.left, r.bottom + 4); };
  $("veSons").onclick = function () { ABA = "audio"; desenharLib(); }; $("veNarrar").onclick = function () { narrar(); };
  /* 23/11 (dono: "um botão à esquerda que abre a biblioteca de transições e efeitos; pegar, arrastar e soltar no local"): no PC abre o painel MÍDIA
     na aba de transições (a de efeitos fica ao lado); no celular abre a folha. O arrastar-e-soltar das abas já existia (take ou emenda). */
  function abrirBib(aba) { aba = /^(audio|texto|motion|elem|telas|efe|trans|aj)$/.test(aba) ? aba : "trans"; if (window.VEApp && VEApp.ligado) { VEApp.abrir(aba === "efe" || aba === "trans" ? aba : "aba:" + aba); return; } if (window.__veVista && __veVista.mostrar) __veVista.mostrar("esq"); ABA = aba; desenharLib();
    var l = $("veLib"); if (l) { try { l.scrollIntoView({block: "nearest"}); } catch (e) {} l.classList.remove("pisca"); void l.offsetWidth; l.classList.add("pisca"); setTimeout(function () { l.classList.remove("pisca"); }, 1200); }
    aviso(ABA === "trans" || ABA === "efe" || ABA === "telas" ? "Pegue, arraste e solte no take" + (ABA === "efe" ? "" : " ou na emenda entre dois") : "Toque para pôr na agulha, ou arraste até a linha do tempo"); }
  if ($("veBib")) $("veBib").onclick = function () { abrirBib("trans"); };
  [].forEach.call(document.querySelectorAll("[data-bib]"), function (b) { b.onclick = function () { abrirBib(b.dataset.bib); }; });
  $("veAbas").addEventListener("click", function (e) { var b = e.target.closest("[data-aba]"); if (b) { ABA = b.dataset.aba; desenharLib(); } });
  $("veLib").addEventListener("click", async function (e) {
    if (Date.now() - LD_FIM < 400) return;   /* o clique que vem depois de arrastar não conta */
    var esb = e.target.closest("[data-elsub]"); if (esb) { ELSUB = esb.dataset.elsub; desenharLib(); return; }
    if (e.target.closest("[data-pf],[data-pfa],[data-pfd],[data-pfouvir]")) { cliquePasta(e); return; }
    var ajx = e.target.closest("[data-ajpx]"); if (ajx) { e.stopPropagation(); if (confirm("Apagar este preset de ajustes?")) { AJP = AJP.filter(function (p) { return p.id !== ajx.dataset.ajpx; }); ajpGravar(); } return; }
    var fxb = e.target.closest("[data-arr]"); if (fxb) { var kk = fxb.dataset.arr;
      if (kk.charAt(0) === "t") { var em = emendaNaAgulha(); if (em) { aplicarFx(em, "t", kk.slice(2), true); aviso("◧ Transição “" + TRANS[kk.slice(2)] + "” na emenda da agulha — arraste o ◆ para mudar o tempo."); verTransicao(em); return; }
        var s0 = sel(); if (s0 && anteriorDe(s0)) { aplicarFx(s0, "t", kk.slice(2)); return; }
        aviso("Ponha a agulha na emenda entre dois takes (o ◆ acende)", true); return; }
      if (kk.charAt(0) === "l") { addElemento(kk.slice(2)); if (window.VEApp && VEApp.aberta && VEApp.aberta()) VEApp.fechar(); return; }
      aplicarFx(sel(), kk.charAt(0), kk.slice(2)); return; }
    var rt = e.target.closest("[data-retry]"); if (rt) { e.stopPropagation(); var mr = MID[rt.dataset.retry]; if (!mr) return; aviso("⏳ Tentando abrir " + mr.nome + " de novo…");
      if (mr.tipo === "imagem") { var cv2 = await heicJpeg(mr.blob, mr.nome); if (cv2) { trocarBlob(mr, cv2); } }
      if (mr.tipo === "video") { var cv3 = await videoIphone(mr, mr.blob); if (cv3) mr.heic = true; }   /* 28/11: o ↻ também converte o take do iPhone */
      var r2 = await abrirVideo(mr, mr.tipo === "video", 30000); if (r2.ok && mr.heic) guardarConvertida(mr); if (r2.ok && (mr.tipo !== "video" || r2.capa)) { mr.ruim = false; mr.capa = r2.capa || mr.capa; if (r2.dur) mr.dur = r2.dur; aviso("✓ " + mr.nome + " abriu."); } else aviso("⚠ " + mr.nome + " continua sem abrir neste navegador" + (mr.codec === "hevc" ? " (é HEVC/H.265)." : "."), true); desenharLib(); tudo(); return; }
    var d = e.target.closest("[data-del]"); if (d) { e.stopPropagation(); var id = d.dataset.del; if (P.clips.some(function (c) { return c.mid === id; }) && !confirm("Este arquivo está na linha do tempo. Tirar da biblioteca apaga os clipes dele. Continuar?")) return; P.clips.filter(function (c) { return c.mid === id; }).forEach(function (c) { soltarEl(c.id); }); P.clips = P.clips.filter(function (c) { return c.mid !== id; }); if (MID[id]) URL.revokeObjectURL(MID[id].url); delete MID[id]; if (window.BWMascara) BWMascara.apagar(id); await tx("midias", "readwrite", function (s) { return s.delete(id); }); cofreApagar("m_" + id); desenharLib(); tudo(); return; }
    var tp = e.target.closest("[data-texto]"); if (tp) { porTextoPronto(tp.dataset.texto); if (window.VEApp && VEApp.aberta && VEApp.aberta()) VEApp.fechar(); return; }
    var ep = e.target.closest("[data-elem]"); if (ep) { addElemento(ep.dataset.elem); if (window.VEApp && VEApp.aberta && VEApp.aberta()) VEApp.fechar(); return; }
    var so = e.target.closest("[data-somouvir]"); if (so) { somOuvir(+so.dataset.somouvir, so); return; }   /* 06/12: 🔊 ouve antes, ＋ põe na linha do tempo (dono) */
    var sc = e.target.closest("[data-som]"); if (sc && !e.target.closest("[data-somadd]")) { var bo = sc.querySelector("[data-somouvir]"); if (bo) somOuvir(+bo.dataset.somouvir, bo); return; }
    var s = e.target.closest("[data-somadd]"); if (s) { spCalar(); s = {dataset: {som: s.dataset.somadd}}; if ((SONS[+s.dataset.som][2] >= 10 || (window.BWSonsArq && BWSonsArq.url(SONS[+s.dataset.som][1]))) && !MID["som-" + SONS[+s.dataset.som][1].toLowerCase().replace(/\s+/g, "-")]) aviso("⏳ Preparando o som…", "", 0); var ms; try { ms = await porSom(+s.dataset.som); } catch (er) { aviso("✕ Sem internet para baixar o som", 1); return; } addClip(ms, null, T); if (window.VEApp && VEApp.aberta && VEApp.aberta() === "midia") VEApp.fechar(); aviso("✓ " + SONS[+s.dataset.som][1] + " na linha do tempo (" + (ms.som === "sfx" ? "EFEITOS, na posição da agulha" : "TRILHA") + ")."); return; }
    var ed = e.target.closest("[data-editar]"); if (ed) { e.stopPropagation(); editarNaOrigem(ed.dataset.editar); return; }
    var m = e.target.closest("[data-mid]"); if (!m || !MID[m.dataset.mid]) return; var mm = MID[m.dataset.mid], cs = sel();
    if (cs && cs.ph && mm.tipo !== "audio" && cs.tipo !== "audio") { trocarEspaco(cs, mm); return; }
    if (cs && cs.phMusica && mm.tipo === "audio") { cs.mid = mm.id; cs.corte = 0; delete cs.phMusica; soltarEl(cs.id); cs.dur = Math.min(cs.dur, mm.dur || cs.dur); tudo(); aviso("🎵 Música do modelo trocada."); return; }
    ULTMID = mm.id; var praMotion = (MOAREA || MOALVO) && mm.tipo !== "audio", nc = addClip(mm, null, praMotion ? null : T); if (praMotion && nc && nc.tipo === "elemento") return;   /* 23/11 (dono): o que se toca na biblioteca entra ONDE A AGULHA ESTÁ (padrão CapCut/Premiere) */
    if (nc && mm.tipo !== "audio") { T = nc.ini + nc.dur; desenhar(); desenharTL(); }   /* a agulha vai para o fim do take: tocar em vários forma uma sequência */
    if (window.VEApp && VEApp.aberta && VEApp.aberta() === "midia") VEApp.fechar();   /* no celular a folha fechava só no ✕ e parecia que nada tinha entrado */
    aviso((mm.ruim ? "⚠ " : "✓ ") + mm.nome + " na linha do tempo (" + infoTr(nc.trilha)[0] + ", em " + fmtT(nc.ini) + ")" + (mm.ruim ? " — mas este arquivo não abre neste navegador." : "."), !!mm.ruim);
  });
  $("veLib").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.matches(".ve-item")) { e.preventDefault(); e.target.click(); } });
  /* 01/12 (dono, PC: "importo algo, ele fica selecionado e o ESPAÇO duplica o vídeo e vai importando"): o item/botão tocado ficava com o FOCO e o
     espaço "clicava" nele de novo. No editor o ESPAÇO é sempre TOCAR/PAUSAR: fora de campo de digitar, o foco sai do botão antes da tecla valer. */
  document.addEventListener("keydown", function (e) { if (e.key !== " " || e.ctrlKey || e.metaKey || e.altKey) return; var a = document.activeElement; if (!a || a === document.body) return;
    if (a.isContentEditable || /^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === "INPUT" && !/^(file|button|checkbox|radio|range|color|submit)$/.test(a.type))) return;
    if (a.closest && a.closest(".bwf-menu,.ve-jan,dialog")) return; e.preventDefault(); try { a.blur(); } catch (x) {} }, true);
  $("vePlay").onclick = function () { if (TOCANDO) parar(); else tocar(); };
  $("veInicio").onclick = function () { irPara(0); $("veRolo").scrollLeft = 0; };
  $("veMarcaE").onclick = function () { marcarES("e"); }; $("veMarcaS").onclick = function () { marcarES("s"); }; $("veMarcaX").onclick = function () { limparES(); };
  $("veDesf").onclick = desfazer; $("veRef").onclick = refazer; $("veTrava").onclick = function () { travar(); }; $("veApIni").onclick = function () { aparar("ini"); }; $("veApFim").onclick = function () { aparar("fim"); }; $("veCortar").onclick = function () { return dividir.apply(this, arguments); }; $("veDuplicar").onclick = function () { return duplicar.apply(this, arguments); }; $("veApagar").onclick = function () { return apagar.apply(this, arguments); };
  $("veZoomMais").onclick = function () { PPS = Math.min(200, Math.round(PPS * 1.4)); desenharTL(); }; $("veZoomMenos").onclick = function () { PPS = Math.max(12, Math.round(PPS / 1.4)); desenharTL(); };
  $("veFmt").onchange = function () { var tr = tamReal(); P.fmt = this.value; if (P.fmt === "livre" && !P.w) { P.w = tr[0]; P.h = tr[1]; } formato(); guardar(); };
  ["veLargura", "veAltura"].forEach(function (id) { $(id).onchange = function () { if (P.fmt !== "livre") return; var par = function (v) { v = Math.round(Number(v) || 0); return lim(v - v % 2, 240, 4096); }; P.w = par($("veLargura").value); P.h = par($("veAltura").value); formato(); guardar(); aviso("Tamanho " + P.w + " × " + P.h + " px."); }; });
  $("veNovo").onclick = function () { if (navigator.webdriver && !window.__veEntradaTeste) { if (P.clips.length && !confirm("Começar um vídeo novo? A linha do tempo atual é apagada (a biblioteca de mídia continua).")) return; projNovo(); aviso(""); return; } entrada(); };
  /* ---------- 04/12 (dono: "quando entra vai direto para o projeto… crie uma janela com Novo Projeto, Projetos, Mídia") ----------
     Cada projeto fica guardado no aparelho (loja "estado", id "proj:<pid>"); a biblioteca de mídia é uma só para todos. */
  function projNome() { var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; }; return "Projeto " + z(d.getDate()) + "/" + z(d.getMonth() + 1) + " " + z(d.getHours()) + ":" + z(d.getMinutes()); }
  function projFim(p) { var f = 0; (p.clips || []).forEach(function (c) { if (c.ini + c.dur > f) f = c.ini + c.dur; }); return f; }
  function projGuardar() { if (!PRONTO) return; var r = projReg(); if (r) gravarRegs([r], "projeto"); }
  function projReg() { if (!P || !P.clips || (!P.clips.length && !P.cfgOk)) return null; if (!P.pid) { P.pid = uid("pj"); P.nome = P.nome || projNome(); }
    var capa = ""; P.clips.slice().sort(function (a, b) { return a.ini - b.ini; }).some(function (c) { var m = MID[c.mid]; if (m && m.capa && (c.tipo === "video" || c.tipo === "imagem")) { capa = m.capa; return true; } return false; });
    return {id: "proj:" + P.pid, nome: P.nome || "Projeto", mod: Date.now(), dur: projFim(P), n: P.clips.length, capa: capa, p: JSON.parse(JSON.stringify(P))}; }   /* a foto é tirada AGORA: a gravação é depois, e o P já pode ser outro projeto */
  async function projLista() { var l = []; try { l = (await tx("estado", "readonly", function (s) { return s.getAll(); })) || []; } catch (e) {} return l.filter(function (x) { return x && String(x.id).indexOf("proj:") === 0 && x.p; }).sort(function (a, b) { return (b.mod || 0) - (a.mod || 0); }); }
  function projTrocar(p, pas) { parar(); Object.keys(EL).forEach(soltarEl); P = p; SEL = null; T = 0; HIST = []; FUT = []; tudo(); try { desenharLib(); } catch (e) {} if (pas && (pas.cache || pas.export)) { PASTAP = {cache: pas.cache || null, export: pas.export || null}; pastasAplicar(); try { gravarPastas(); } catch (e) {} } else pastasProjLer(); }
  function projNovo(o) { clearTimeout(tSalvar); try { projGuardar(); } catch (e) {} var p = {fmt: o && o.fmt || P.fmt, clips: [], lib: [], pid: uid("pj"), nome: o && o.nome || projNome()}; if (o) p.cfgOk = 1; projTrocar(p, o && o.pastas); try { $("veFmt").value = P.fmt; formato(); } catch (e) {} if (o) { try { projGuardar(); } catch (e) {} } }
  async function projAbrir(reg) { clearTimeout(tSalvar); try { projGuardar(); } catch (e) {} var p = JSON.parse(JSON.stringify(reg.p)); p.pid = p.pid || String(reg.id).slice(5); p.nome = reg.nome || p.nome; if (!p.lib) p.lib = [];
    for (var k = 0; k < p.clips.length; k++) { var c = p.clips[k]; if (c.mid && !MID[c.mid] && c.mid.indexOf("som-") === 0) { var ix = SONS.map(function (s) { return "som-" + s[1].toLowerCase().replace(/\s+/g, "-"); }).indexOf(c.mid); if (ix >= 0) try { await porSom(ix); } catch (e) {} } }
    var nOff = offlineMarcar(p); projTrocar(p); if (nOff) aviso("🔗 " + nOff + " mídia(s) sem arquivo. Toque em RELIGAR na biblioteca.", true); }   /* 22/12: take sem arquivo fica (marcado), não é mais tirado */
  function entradaFechar() { var j = $("veEntrada"); if (j) j.remove(); }
  var ENTPEND = null, ENTPAS = {};   /* 16/12: mídia escolhida em MÍDIA, esperando a tela CONFIGURAR O PROJETO */
  async function entrada(vista) { entradaFechar(); if (vista !== "form") { ENTPEND = null; ENTPAS = {}; } var l = await projLista(), bks = vista === "lista" || vista === "copias" ? await bkLista() : [], j = document.createElement("div"); j.className = "ve-jan"; j.id = "veEntrada";
    var esc = function (x) { return String(x == null ? "" : x).replace(/[&<>"']/g, function (ch) { return "&#" + ch.charCodeAt(0) + ";"; }); };
    var dt = function (ms) { var d = new Date(ms || Date.now()), z = function (n) { return (n < 10 ? "0" : "") + n; }; return z(d.getDate()) + "/" + z(d.getMonth() + 1) + " " + z(d.getHours()) + ":" + z(d.getMinutes()); };
    var h = '<div class="ve-jan-c ve-ent"><div class="ve-jan-t"><span>' + (vista === "lista" ? "📁 PROJETOS" : vista === "copias" ? "🛟 CÓPIAS DE SEGURANÇA" : vista === "form" ? "＋ NOVO PROJETO" : "🎬 EDITOR DE VÍDEO") + '</span><button class="ve-bt" type="button" data-ent="fechar" aria-label="Fechar">✕</button></div><div class="ve-jan-corpo">';
    if (vista === "copias") { h += '<button class="ve-bt" type="button" data-ent="lista">‹ VOLTAR</button><p class="ve-ent-v">O editor guarda sozinho uma cópia a cada 2 min de edição e antes de cada render. Abrir uma cópia cria um projeto NOVO — o original não muda.</p><div class="ve-ent-l">';
      if (!bks.length) h += '<p class="ve-ent-v">Nenhuma cópia ainda. Elas aparecem depois de alguns minutos editando.</p>';
      bks.forEach(function (x, i) { h += '<div class="ve-ent-p" data-ent="bkabrir" data-b="' + i + '" role="button" tabindex="0"><span class="ve-ent-sc">🛟</span><span class="ve-ent-n"><b>' + esc(x.nome || "Projeto") + '</b><small>' + dt(x.mod) + " · " + fmtT(x.dur || 0) + " · " + (x.n || 0) + " take" + (x.n === 1 ? "" : "s") + (x.motivo ? " · " + esc(x.motivo) : "") + '</small></span></div>'; });
      h += "</div>"; }
    else if (vista === "lista") { h += '<button class="ve-bt" type="button" data-ent="voltar">‹ VOLTAR</button>' + (bks.length ? ' <button class="ve-bt" type="button" data-ent="copias">🛟 CÓPIAS DE SEGURANÇA (' + bks.length + ')</button>' : "") + '<div class="ve-ent-l">';
      if (!l.length) h += '<p class="ve-ent-v">Nenhum projeto guardado ainda. Toque em ‹ VOLTAR e em ＋ NOVO PROJETO para criar o primeiro.</p>';
      l.forEach(function (x, i) { h += '<div class="ve-ent-p' + (P.pid && x.id === "proj:" + P.pid ? " atual" : "") + '" data-ent="abrir" data-i="' + i + '" role="button" tabindex="0">' + (x.capa ? '<img alt="" src="' + esc(x.capa) + '">' : '<span class="ve-ent-sc">🎬</span>') + '<span class="ve-ent-n"><b>' + esc(x.nome || "Projeto") + '</b><small>' + fmtT(x.dur || 0) + " · " + (x.n || 0) + " take" + (x.n === 1 ? "" : "s") + " · " + dt(x.mod) + '</small></span><button class="ve-bt" type="button" data-ent="nome" data-i="' + i + '" aria-label="Renomear">✎</button><button class="ve-bt perigo" type="button" data-ent="apagar" data-i="' + i + '" aria-label="Excluir projeto">✕</button></div>'; });
      h += "</div>"; }
    else if (vista === "form") { var pcP = TEM_PASTA && !CEL, fmIni = PAD.fmt && FMT[PAD.fmt] ? PAD.fmt : (FMT[P.fmt] ? P.fmt : "9:16"), fo = [].slice.call($("veFmt").options).filter(function (o) { return o.value !== "livre"; });
      h += '<button class="ve-bt" type="button" data-ent="voltar">‹ VOLTAR</button><div class="ve-ent-f">'
        + '<label class="ve-ent-r"><b>Nome do projeto</b><input class="ve-sel" id="veEntNome" type="text" maxlength="60" autocomplete="off" placeholder="Ex.: Aftermovie Convenção" value=""></label>'
        + '<div class="ve-ent-r"><b>Formato</b><div class="ve-ent-fm" id="veEntFmt">' + fo.map(function (o) { var q = FMT[o.value] || [9, 16], k = 26 / Math.max(q[0], q[1]); return '<button type="button" class="ve-bt' + (o.value === fmIni ? " on" : "") + '" data-fm="' + esc(o.value) + '"><i style="width:' + Math.max(8, Math.round(q[0] * k)) + "px;height:" + Math.max(8, Math.round(q[1] * k)) + 'px"></i>' + esc(o.textContent) + "</button>"; }).join("") + '</div><small>Dá para trocar depois, no editor.</small></div>'
        + (pcP ? '<div class="ve-ent-r"><b>Onde guardar (neste computador)</b>'
          + '<div class="ve-ent-pa"><span>Cache (cópias leves)<em id="veEntP-cache">' + (ENTPAS.cache ? "📁 " + esc(ENTPAS.cache.name) : PASTAG.cache ? "📁 " + esc(PASTAG.cache.name) + " (a do computador)" : "Neste navegador (padrão)") + '</em></span><button class="ve-bt" type="button" data-ent="pasta" data-q="cache">ESCOLHER PASTA</button></div>'
          + '<div class="ve-ent-pa"><span>Vídeos prontos (render)<em id="veEntP-export">' + (ENTPAS.export ? "📁 " + esc(ENTPAS.export.name) : PASTAG.export ? "📁 " + esc(PASTAG.export.name) + " (a do computador)" : "Downloads (padrão)") + '</em></span><button class="ve-bt" type="button" data-ent="pasta" data-q="export">ESCOLHER PASTA</button></div>'
          + '<small>A pasta escolhida aqui vale só para este projeto. Sem escolher, vale a do computador (⚙).</small></div>' : "")
        + (ENTPEND ? '<p class="ve-ent-v">' + ENTPEND.fs.length + " arquivo" + (ENTPEND.fs.length === 1 ? "" : "s") + " escolhido" + (ENTPEND.fs.length === 1 ? "" : "s") + " — entram na linha do tempo ao criar.</p>" : "")
        + '<button class="ve-bt pri ve-ent-ok" type="button" data-ent="criar">✓ CRIAR PROJETO</button></div>'; }
    else { h += '<div class="ve-ent-g">';
      if (P.clips.length) h += '<button class="ve-bt pri ve-ent-b" type="button" data-ent="fechar"><i>▶</i><b>CONTINUAR</b><small>' + esc(P.nome || "Projeto atual") + " · " + fmtT(projFim(P)) + '</small></button>';
      h += '<button class="ve-bt ve-ent-b" type="button" data-ent="novo"><i>＋</i><b>NOVO PROJETO</b><small>Nome, formato e pastas</small></button>'
        + '<button class="ve-bt ve-ent-b" type="button" data-ent="lista"><i>📁</i><b>PROJETOS</b><small>' + (l.length ? l.length + " guardado" + (l.length === 1 ? "" : "s") + " neste aparelho" : "Nenhum guardado ainda") + '</small></button>'
        + '<label class="ve-bt ve-ent-b ve-imp" role="button"><i>🎞</i><b>MÍDIA</b><small>Escolha vídeos e fotos: vira um projeto novo</small><input type="file" id="veEntArq" multiple accept="video/*,image/*,audio/*,.mts,.m2ts,.heic"></label></div>'
        + '<p class="ve-ent-v">Os projetos ficam guardados neste aparelho. A biblioteca de mídia é a mesma para todos.</p>'; }
    j.innerHTML = h + "</div></div>"; document.body.appendChild(j);
    var nmI = $("veEntNome"); if (nmI) { nmI.value = projNome(); if (!CEL) setTimeout(function () { try { nmI.focus(); nmI.select(); } catch (e) {} }, 60); nmI.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); var bc = j.querySelector('[data-ent="criar"]'); if (bc) bc.click(); } }; }
    var cfgForm = function () { var n = $("veEntNome"), f = j.querySelector("#veEntFmt .on"); return {nome: (n && n.value.trim().slice(0, 60)) || projNome(), fmt: f ? f.getAttribute("data-fm") : P.fmt}; };
    var midia = async function (fs, hh, cfg) { if (!fs.length) return; if (!cfg) { ENTPEND = {fs: fs, hh: hh}; entrada("form"); return; } projNovo(cfg); entradaFechar(); var comoIni = await padPerguntar(); var antes = {}; Object.keys(MID).forEach(function (k) { antes[k] = 1; }); await importar(fs, hh);
      Object.keys(MID).filter(function (k) { return !antes[k] && !MID[k].ruim && !MID[k].falta; }).forEach(function (k) { try { addClip(MID[k]); } catch (e) {} }); if (comoIni === "pad") { P.clips = P.clips.filter(function (c) { return !c.pad; }); padAplicar({vin: 1, logo: 1}); } T = 0; tudo(); };
    var inp = $("veEntArq"); if (inp) { inp.onchange = function () { var fs = [].slice.call(inp.files || []); inp.value = ""; midia(fs); };
      if (refOk()) inp.onclick = function (e) { e.preventDefault(); (async function () { try { var hs = await window.showOpenFilePicker({id: "bwvideo", multiple: true}), fs = [], hh = []; for (var i = 0; i < hs.length; i++) { try { fs.push(await hs[i].getFile()); hh.push(hs[i]); } catch (x) {} } midia(fs, hh); } catch (x) {} })(); }; }
    j.onclick = async function (e) { if (e.target === j) { entradaFechar(); return; } var b = e.target.closest("[data-ent],[data-fm]"); if (!b) return; var a = b.getAttribute("data-ent"), x = l[+b.getAttribute("data-i")];
      if (a === "fechar") entradaFechar(); else if (a === "novo") entrada("form");
      else if (b.hasAttribute("data-fm")) { j.querySelectorAll("#veEntFmt .ve-bt").forEach(function (q) { q.classList.toggle("on", q === b); }); }
      else if (a === "pasta") { try { var qq = b.getAttribute("data-q"), hp = await window.showDirectoryPicker({id: "bw-ve-" + qq, mode: "readwrite"}); ENTPAS[qq] = hp; var em = $("veEntP-" + qq); if (em) em.textContent = "📁 " + hp.name; } catch (x) {} }
      else if (a === "criar") { var cf = cfgForm(), pe = ENTPEND; ENTPEND = null; if (ENTPAS.cache || ENTPAS.export) cf.pastas = ENTPAS; ENTPAS = {}; if (pe) await midia(pe.fs, pe.hh, cf); else { projNovo(cf); entradaFechar(); aviso("✓ Projeto “" + P.nome.slice(0, 40) + "” criado"); padPerguntar(); } } else if (a === "lista") entrada("lista"); else if (a === "voltar") entrada();
      else if (a === "nome" && x) { e.stopPropagation(); var nn = prompt("Nome do projeto:", x.nome || ""); if (nn && nn.trim()) { x.nome = nn.trim().slice(0, 60); x.p.nome = x.nome; if (P.pid && x.id === "proj:" + P.pid) P.nome = x.nome; await tx("estado", "readwrite", function (s) { return s.put(x); }); entrada("lista"); } }
      else if (a === "apagar" && x) { e.stopPropagation(); if (!confirm("Excluir o projeto “" + (x.nome || "Projeto") + "”? As mídias continuam guardadas no aparelho.")) return; await tx("estado", "readwrite", function (s) { return s.delete(x.id); }); try { var sg0 = JSON.parse(localStorage.getItem("ui_ve_seguro") || "null"); if (sg0 && "proj:" + sg0.pid === x.id) localStorage.removeItem("ui_ve_seguro"); } catch (e2) {} try { await tx("cfg", "readwrite", function (s) { return s.delete("pastas:" + String(x.id).slice(5)); }); } catch (e2) {} if (P.pid && x.id === "proj:" + P.pid) { clearTimeout(tSalvar); P = {fmt: P.fmt, clips: [], pid: uid("pj"), nome: projNome()}; projTrocar(P); } entrada("lista"); }
      else if (a === "abrir" && x) { await projAbrir(x); entradaFechar(); }
      else if (a === "copias") entrada("copias");
      else if (a === "bkabrir") { var bx = bks[+b.getAttribute("data-b")]; if (!bx) return; var np = JSON.parse(JSON.stringify(bx.p)), nid = uid("pj"); delete np.pid; np.nome = ((bx.nome || "Projeto") + " (cópia " + dt(bx.mod) + ")").slice(0, 60);
        await projAbrir({id: "proj:" + nid, nome: np.nome, p: np}); projGuardar(); guardar(); entradaFechar(); aviso("🛟 Cópia aberta como “" + P.nome.slice(0, 40) + "”"); } }; }
  window.__veEntrada = entrada;
  $("veExportar").onclick = function () { abrirExportar(); }; $("veCancelar").onclick = function () { if (GRAV) GRAV.cancelar(); else if (FILA) { FILA.cancelado = true; $("veOcupTxt").textContent = "Cancelando…"; } };
  $("veFecharSaida").onclick = function () { $("veSaida").hidden = true; try { $("veVideoPronto").pause(); } catch (e) {} };
  /* 01/12 (dono, iPhone: "não dá opção de salvar o vídeo, só o texto"): o iPhone só mostra SALVAR VÍDEO na folha de compartilhar quando o arquivo vem com
     tipo LIMPO ("video/mp4", sem ";codecs=…" do gravador) e com a extensão certa; e, no app instalado, o link de baixar não leva para a galeria.
     No iPhone os dois botões abrem a folha do sistema com o ARQUIVO (lá tem "Salvar vídeo" → Fotos, e "Salvar em Arquivos"). */
  function arquivoSaida() { var s = $("veSaida"), t = String((s._blob && s._blob.type) || "").split(";")[0].trim() || "video/mp4", nome = s._nome || "video-brightway.mp4";
    var ext = /mp4/.test(t) ? "mp4" : /webm/.test(t) ? "webm" : /quicktime/.test(t) ? "mov" : /wav/.test(t) ? "wav" : /mpeg|aac|m4a/.test(t) ? "m4a" : /ogg|opus/.test(t) ? "ogg" : "";
    if (ext === "m4a" && t === "audio/mp4") ext = "m4a"; if (ext && !new RegExp("\\." + ext + "$", "i").test(nome)) nome = nome.replace(/\.[a-z0-9]{2,5}$/i, "") + "." + ext;
    return new File([s._blob], nome, {type: t}); }
  async function compartilharSaida(cair) { var f = arquivoSaida(); try { if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f]}); return true; } } catch (e) { if (e && e.name === "AbortError") return true; }
    if (cair) { var a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); } return false; }
  $("veCompartilhar").onclick = function () { compartilharSaida(true); };
  $("veBaixar").addEventListener("click", function (ev) { if (!IOS) return; ev.preventDefault(); compartilharSaida(true); });
  $("vePropCorpo").addEventListener("click", function (e) { var bf = e.target.closest && e.target.closest("[data-mofundo]"), cm = sel(); if (!bf || !cm) return; cm.mo = cm.mo || {}; if (bf.dataset.mofundo) cm.mo.fundo = "sem"; else delete cm.mo.fundo; tudo(); marcarHist(); });
  $("vePropCorpo").addEventListener("click", function (e) { var bm = e.target.closest && e.target.closest("[data-moar]"), cm = sel(); if (!bm || !cm || !cm.mo || !cm.mo.midias) return; var l = cm.mo.midias.slice(), i = +bm.dataset.i, a = bm.dataset.moar;
    if (a === "del") l.splice(i, 1); else { var j = a === "up" ? i - 1 : i + 1; if (j < 0 || j >= l.length) return; var x = l[i]; l[i] = l[j]; l[j] = x; } if (l.length) cm.mo.midias = l; else delete cm.mo.midias; tudo(); });
  $("vePropCorpo").addEventListener("input", function (e) { var mn = e.target.dataset && e.target.dataset.mon, cn = sel(); if (!mn || !cn) return; cn.mo = cn.mo || {}; var v = Math.round(+e.target.value); if (!isFinite(v)) return; if (mn === "aqtd") { var q = moQtd(cn); if (!q) return; v = Math.max(q[0], Math.min(q[1], v)); } cn.mo[mn] = v; desenhar(); guardar(); marcarHist(); });
  $("vePropCorpo").addEventListener("input", function (e) { var mk = e.target.dataset && e.target.dataset.mo, cm = sel(); if (mk && cm) { cm.mo = cm.mo || {}; cm.mo[mk] = e.target.value; desenhar(); guardar(); marcarHist(); } });
  $("vePropCorpo").addEventListener("input", function (e) { var el = e.target, k = el.dataset.p, c = sel(); if (!k || !c) return;
    if (k.indexOf("rs:") === 0) { c.rastro = c.rastro || {}; c.rastro[k.slice(3)] = +el.value; var o4 = el.nextElementSibling; if (o4) o4.textContent = el.value + "%"; desenhar(); guardar(); marcarHist(); return; }
    if (k === "smr:suave") { if (!c.selm || !c.selm.rastro) return; c.selm.rastro.suave = +el.value; var o5 = el.nextElementSibling; if (o5) o5.textContent = el.value + "%"; desenhar(); guardar(); marcarHist(); return; }
    if (k.indexOf("sm:") === 0) { if (!c.selm) return; var km = k.slice(3); selPor(c, km, +el.value); var o3 = el.nextElementSibling; if (o3) o3.textContent = el.value + (km === "rot" ? "°" : "%"); desenhar(); guardar(); marcarHist(); return; }
    if (k.indexOf("ia:") === 0) { c.ia = c.ia || {}; c.ia[k.slice(3)] = el.type === "range" ? +el.value : el.value; if (el.type === "range") { var o2 = el.nextElementSibling; if (o2) o2.textContent = el.value + "%"; } desenhar(); guardar(); marcarHist(); return; }
    if (k === "duckPct" && c.duck) { c.duck.pct = +el.value; delete c.duck.db; var od = el.nextElementSibling; if (od) od.textContent = el.value + "%"; duckGrafico(); desenhar(); guardar(); marcarHist(); return; }
    if (k === "volPt") { rapSet("vol", +el.value); var ov = el.nextElementSibling; if (ov) ov.textContent = Math.round(+el.value) + "%"; var lv = el.closest(".ve-kfl"), bv = lv && lv.querySelector(".ve-kfb"); if (bv) bv.classList.add("on"); return; }
    if (k === "volDb") { var db = +el.value; c.vol = db <= -40 ? 0 : Math.round(100 * Math.pow(10, db / 20)); var oo = el.nextElementSibling; if (oo) oo.textContent = db <= -40 ? "mudo" : String(db).replace(".", ",") + " dB"; desenharTL(); desenhar(); guardar(); marcarHist(); return; }
    if (k.indexOf("g:") === 0) { if (c.kf && c.kf[k] && c.kf[k].length) kfPor(c, k, lim(T - c.ini, 0, c.dur), +el.value); else { c.grade = c.grade || {}; c.grade[k.slice(2)] = +el.value; } c.look = ""; var o0 = el.nextElementSibling; if (o0) o0.textContent = el.value; desenhar(); guardar(); marcarHist(); return; } var v = el.type === "range" ? +el.value : el.value;
    if (k === "trilha" && v === "+") { v = novaTrilha(famDoClip(c)); c.trilha = v; desenharTL(); desenharProp(); desenhar(); guardar(); marcarHist(); aviso("＋ Camada nova: " + infoTr(v)[0] + "."); return; }
    if (k === "dur") v = lim(v, 0.2, maxDur(c)); if (k === "transDur") { if (c.trans) c.trans.dur = v; } else if (c.kf && c.kf[k] && KFP.indexOf(k) >= 0) kfPor(c, k, T - c.ini, v); else c[k] = v;
    if (c.leg) { if (k === "txt") legRefazTexto(c); else if (LEGTODAS && /^(fonte|tam|cor|x|y|op)$/.test(k)) legGrupo(c).forEach(function (x) { x[k] = v; }); if (k === "fonte") garantirFonte(v, c.leg.ital); } if (el.type === "range") { var o = el.nextElementSibling; if (o) o.textContent = String(v).replace(".", ",") + (o.textContent.replace(/^[\d.,\-]+/, "")); }
    if (k === "anima") desenharProp();
    if (k === "trilha" || k === "dur" || k === "txt" || k === "transDur" || k === "anima") desenharTL(); desenhar(); guardar(); marcarHist(); });
  /* legenda: estilo, contorno, fundo da linha, posição, maiúsculas, palavras por legenda e ações (valem para todas as legendas do grupo, se marcado) */
  $("vePropCorpo").addEventListener("change", function (e) { if (e.target.id === "veLegTodas") { LEGTODAS = e.target.checked; try { localStorage.setItem("ui_ve_leg_todas", LEGTODAS ? "1" : "0"); } catch (x) {} } });
  $("vePropCorpo").addEventListener("input", function (e) { var k = e.target.dataset && e.target.dataset.lp, c = sel(); if (!k || !c || !c.leg) return; legAlvos(c).forEach(function (x) { x.leg[k] = e.target.value; }); desenhar(); guardar(); marcarHist(); });
  $("vePropCorpo").addEventListener("click", function (e) { var b = e.target.closest("button"), c = sel(); if (!b || !c || !c.leg) return; var d = b.dataset, A = legAlvos(c);
    if (d.legest) { legAplicarEst(A, d.legest); garantirFonte(c.fonte, c.leg.ital); try { localStorage.setItem("ui_ve_leg_est", d.legest); } catch (x) {} tudo(); aviso("Estilo “" + legEst(d.legest)[1] + "”" + (A.length > 1 ? " em " + A.length + " legendas" : "")); }
    else if (d.legcont != null) { A.forEach(function (x) { x.leg.contorno = d.legcont; }); tudo(); }
    else if (d.leglin != null) { A.forEach(function (x) { x.leg.linha = d.leglin; }); tudo(); }
    else if (d.legy != null) { A.forEach(function (x) { x.y = +d.legy; }); tudo(); }
    else if (d.legmaius != null) { A.forEach(function (x) { x.leg.maius = d.legmaius === "1"; }); tudo(); }
    else if (d.legpor) { var nv = legReorg(c, +d.legpor); tudo(); if (nv) aviso("Agora " + nv.length + " legendas com até " + d.legpor + " palavra" + (+d.legpor > 1 ? "s" : "")); }
    else if (d.legacao === "srt") legSrt(c);
    else if (d.legacao === "nova") abrirLegendas();
    else if (d.legacao === "apagar") { var G = legGrupo(c); if (!confirm("Apagar as " + G.length + " legendas?")) return; P.clips = P.clips.filter(function (x) { return G.indexOf(x) < 0; }); SEL = null; tudo(); aviso("Legendas apagadas (Ctrl+Z desfaz)"); }
    else return; e.stopImmediatePropagation(); }, true);
  $("vePropCorpo").addEventListener("click", function (e) { var b = e.target.closest("button"), c = sel(); if (!b || !c) return;
    if (b.hasAttribute("data-vel")) mudarVel(c, +b.dataset.vel);
    else if (b.hasAttribute("data-trans")) { var k = b.dataset.trans; c.trans = k ? {tipo: k, dur: (c.trans && c.trans.dur) || 0.6} : null; tudo(); if (k) { verTransicao(c); aviso("Transição “" + TRANS[k] + "”" + (anteriorDe(c) ? "." : " — encoste o clipe no fim de outro para ela aparecer.")); } }
    else if (b.hasAttribute("data-tela")) aplicarFx(c, "d", b.dataset.tela, true);
    else if (b.hasAttribute("data-tela-p")) { if (c.tela) { c.tela.parado = !c.tela.parado; tudo(); } }
    else if (b.hasAttribute("data-tela-l")) { if (c.tela) { c.tela.linha = b.dataset.telaL || ""; tudo(); } }
    else if (b.hasAttribute("data-efeito")) { c.efeito = b.dataset.efeito || ""; if (c.efeito && c.efInt == null) c.efInt = 85; tudo(); }
    else if (b.hasAttribute("data-ck")) { c.ck = b.dataset.ck === "1"; if (c.ck && !c.ckCor) { c.ckCor = corDoFundo(c) || "#00d000"; c.ckModo = "auto"; porNivel(c, nivelDoFundo(c)); } tudo(); if (c.ck) aviso("Chroma key ligado — fundo " + c.ckCor + (c.ckModo !== "manual" ? ", nível " + (c.ckNivel || 3) + ". Sobrou fundo? Suba o nível." : ".")); }
    else if (b.hasAttribute("data-ckmodo")) { c.ckModo = b.dataset.ckmodo; if (c.ckModo === "auto") porNivel(c, c.ckNivel || 3); tudo(); }
    else if (b.hasAttribute("data-cknivel")) { porNivel(c, +b.dataset.cknivel); tudo(); aviso("Nível " + c.ckNivel + " de 5."); }
    else if (b.dataset.acao === "ckAuto") { var ach = corDoFundo(c); if (ach) { c.ckCor = ach; if (c.ckModo !== "manual") porNivel(c, nivelDoFundo(c)); tudo(); aviso("Fundo encontrado: " + ach + (c.ckModo !== "manual" ? " — nível " + c.ckNivel + " indicado para esta imagem." : ".")); } else aviso("Não achei um fundo verde ou azul nas bordas — use ESCOLHER NA TELA.", true); }
    else if (b.dataset.acao === "ckPegar") { PEGAR_CK = true; cv.style.cursor = "crosshair"; aviso("🎯 Toque no FUNDO do vídeo, na prévia, para escolher a cor."); }
    else if (b.dataset.acao === "congelar") congelar(); else if (b.dataset.acao === "inverter") inverter(); else if (b.dataset.curva != null) curvaVel(b.dataset.curva); else if (b.dataset.acao === "batidas") batidas(); else if (b.hasAttribute("data-estab")) estabilizar(b.dataset.estab); else if (b.dataset.acao === "reqPessoa") reenquadrar("pessoa"); else if (b.dataset.acao === "reqMov") reenquadrar("movimento"); else if (b.dataset.acao === "reqTirar") reenquadrar("tirar"); else if (b.dataset.acao === "encaixarBat") encaixarBatidas(); else if (b.hasAttribute("data-batn")) { c.batN = +b.dataset.batn; tudo(); }
    else if (b.hasAttribute("data-kfpre")) { var qm = b.dataset.kfpre; kfPreset(c, qm); tudo(); aviso(qm ? "◆ " + KFPRE[qm].nome + " — toque em ▶ para ver." : "Movimento do meio tirado."); }
    else if (b.hasAttribute("data-kfin") || b.hasAttribute("data-kfout")) { var ent = b.hasAttribute("data-kfin"), qv = ent ? b.dataset.kfin : b.dataset.kfout; c.kfm = c.kfm || {}; if (qv) c.kfm[ent ? "e" : "s"] = qv; else delete c.kfm[ent ? "e" : "s"]; delete c.kfm.vel; kfRefazer(c); tudo(); aviso(qv ? "◆ " + (ent ? "Entrada: " + KFIN[qv].nome : "Saída: " + KFOUT[qv].nome) + " — toque em ▶ para ver." : (ent ? "Entrada tirada." : "Saída tirada.")); }
    else if (b.hasAttribute("data-kfdur")) { var qd = b.dataset.kfdur.split(":"); c.kfm = c.kfm || {}; c.kfm[qd[0] === "e" ? "de" : "ds"] = +qd[1]; kfRefazer(c); tudo(); }
    else if (b.hasAttribute("data-kfe")) { var ez = b.dataset.kfe, rz = lim(T - c.ini, 0, c.dur), nz = 0, tz = 0; KFP.forEach(function (q) { (c.kf && c.kf[q] || []).forEach(function (p) { tz++; if (Math.abs(p.t - rz) < 0.045) { p.e = ez; delete p.g; nz++; } }); });
      if (!tz) aviso("Escolha um pronto ou marque pontos ◆ primeiro.", true); else { if (!nz) { KFP.forEach(function (q) { (c.kf && c.kf[q] || []).forEach(function (p) { p.e = ez; }); }); if (c.kfm) c.kfm.vel = ez; } tudo(); aviso("Velocidade " + KFE[ez].n.toLowerCase() + (nz ? " na chegada deste ponto." : " no movimento todo.")); } }
    else if (b.dataset.acao === "kfTudo") { var rt = lim(T - c.ini, 0, c.dur), ct = comKf(c, T); KFP.forEach(function (q) { kfPor(c, q, rt, Math.round(kfBase(ct, q))); }); tudo(); aviso("◆ Ponto de tudo marcado aqui."); }
    else if (b.hasAttribute("data-kf")) { var kk = b.dataset.kf, rl = lim(T - c.ini, 0, c.dur); if (kfTem(c, kk, rl) >= 0) { kfTirar(c, kk, rl); aviso("Ponto tirado."); } else { kfPor(c, kk, rl, kfBase(comKf(c, T), kk)); aviso("◆ Ponto de " + kfNome(kk).toLowerCase() + " marcado aqui."); } tudo(); }
    else if (b.dataset.acao === "volKf") { var tinha = kfTem(c, "vol", lim(T - c.ini, 0, c.dur)) >= 0; if (rapKf("vol")) { desenharProp(); aviso(tinha ? "Ponto de volume tirado." : "◆ Ponto de volume marcado aqui."); } }
    else if (b.dataset.acao === "volKfLimpar") { if (c.kf) { delete c.kf.vol; if (!Object.keys(c.kf).length) delete c.kf; } tudo(); desenharProp(); aviso("Pontos de volume tirados."); }
    else if (b.dataset.acao === "kfCorLimpar") { kfCor(c).forEach(function (k) { delete c.kf[k]; }); if (c.kf && !Object.keys(c.kf).length) delete c.kf; tudo(); aviso("Pontos de cor tirados: a cor fica parada de novo."); }
    else if (b.dataset.acao === "movLimpar") { c.kfm = {}; kfRefazer(c); delete c.kfm; tudo(); aviso("Movimento pronto tirado. Os pontos livres ficaram."); }
    else if (b.dataset.acao === "kfLimpar") { var _kv = c.kf && c.kf.vol, _kc = {}; kfCor(c).forEach(function (k) { _kc[k] = c.kf[k]; }); delete c.kf; delete c.kfm; if (_kv) _kc.vol = _kv; if (Object.keys(_kc).length) c.kf = _kc; tudo(); aviso("Todos os pontos tirados."); }
    else if (b.dataset.acao === "kfAnt" || b.dataset.acao === "kfProx") { var ts = []; KFP.forEach(function (q) { (c.kf && c.kf[q] || []).forEach(function (p) { ts.push(c.ini + p.t); }); }); ts.sort(function (a, b2) { return a - b2; }); var alvo = b.dataset.acao === "kfProx" ? ts.filter(function (x) { return x > T + 0.03; })[0] : ts.filter(function (x) { return x < T - 0.03; }).pop(); if (alvo != null) { irPara(alvo); desenharProp(); } else aviso("Não há outro ponto para esse lado.", true); }
    else if (e.target.closest("[data-predel]")) { var ip = +e.target.closest("[data-predel]").dataset.predel, lp = predefCor(); if (lp[ip] && confirm("Apagar a predefinição “" + lp[ip].nome + "”?")) { lp.splice(ip, 1); predefCor(lp); desenharProp(); aviso("Predefinição apagada."); } }
    else if (b.hasAttribute("data-realce")) { var rl = BWCor.REALCE[+b.dataset.realce]; if (rl) { c.grade = c.grade || {}; if (rl[1]) c.grade.vib = rl[1]; else delete c.grade.vib; tudo(); aviso(rl[1] ? "Realce de cor: " + rl[0] : "Realce de cor desligado"); } }
    else if (b.hasAttribute("data-look")) { var lk = BWCor.LOOKS[b.dataset.look]; c.grade = lk ? comCorr(c, lk.g) : {}; if (!lk) delete c.corr; c.look = b.dataset.look; tudo(); aviso(lk ? "Cor “" + lk.nome + "” — ajuste as barras à vontade." : "Cor original."); }
    else if (b.hasAttribute("data-predef")) { var pr = predefCor()[+b.dataset.predef]; if (pr) { c.grade = comCorr(c, pr.g); c.look = "p" + b.dataset.predef; tudo(); aviso("Predefinição “" + pr.nome + "” aplicada."); } }
    else if (b.dataset.acao === "corNos") { corAvancada(c); }
    else if (b.hasAttribute("data-ruimg")) { ruImg(c, +b.dataset.ruimg); }
    else if (b.dataset.acao === "igRef") { var er = igMedir(); if (!er) { aviso("Não consegui ler a imagem aqui.", true); return; } IGREF = er; IGREF.nome = (c.nome || (MID[c.mid] && MID[c.mid].nome) || "take").slice(0, 14); IGREF.id = c.id; desenharProp(); aviso("⚖ Referência guardada. Agora vá ao outro take e toque em 2."); }
    else if (b.dataset.acao === "igAplicar") { if (!IGREF) { aviso("Primeiro marque o take de referência (botão 1).", true); return; } if (IGREF.id === c.id) { aviso("Este é o próprio take de referência.", true); return; } if (!window.BWCorNos || !BWCorNos.suporta()) { aviso("Este aparelho não tem a cor avançada.", true); return; }
      c.nos = BWCorNos.porNo(c.nos, "igual", {g: [1, 1, 1], o: [0, 0, 0]}); desenhar(); var ea = igMedir(); if (!ea) { aviso("Não consegui ler a imagem aqui.", true); return; }
      var gi = lim(IGREF.s / Math.max(0.01, ea.s), 0.6, 1.7); c.nos = BWCorNos.porNo(c.nos, "igual", {g: [gi, gi, gi], o: [0, 1, 2].map(function (q) { return lim(IGREF.m[q] - ea.m[q] * gi, -0.5, 0.5); })}); tudo(); aviso("⚖ Cor aproximada à do take " + IGREF.nome + ". Dose pela barra do nó em COR AVANÇADA."); }
    else if (b.dataset.acao === "corZerar") { delete c.grade; delete c.corr; c.look = ""; tudo(); aviso("Cor zerada (original)."); }
    else if (b.dataset.acao === "corTodos") corEmTodos(c);
    else if (b.dataset.acao === "iaAnalisar") analisarPessoa(c);
    else if (b.dataset.acao === "iaCancelar") { BWMascara.cancelar(); }
    else if (b.dataset.acao === "iaModelos") { if (window.VEModelos) VEModelos.abrir("mascara"); }
    else if (b.hasAttribute("data-elk")) { c.el = b.dataset.elk; tudo(); }
    else if (b.dataset.acao === "elCorZero") { delete c.cor; tudo(); }
    else if (b.dataset.acao === "rcItem") { rcAlternar(c); }
    else if (b.dataset.acao === "rcSubst") { rcSubstituir(c); }
    else if (b.dataset.acao === "moArea") { if (MOAREA === c.id) { MOAREA = ""; desenharProp(); } else { MOAREA = c.id; MOALVO = ""; ABA = "tudo"; desenharLib(); desenharProp(); if (window.VEApp && VEApp.abrir) { try { VEApp.abrir("midia"); } catch (e) {} } aviso("Toque nas mídias da biblioteca: elas entram nas áreas"); } }
    else if (b.dataset.acao === "moAreaZero") { if (c.mo) delete c.mo.midias; tudo(); }
    else if (b.dataset.acao === "rcRest") { rcRestaurar(c); }
    else if (b.dataset.acao === "moZero") { delete c.mo; if (window.BWMotionsVE) c.mo = BWMotionsVE.padrao(String(c.el).slice(3)); delete c.cor; c.esc = 100; c.x = 0; tudo(); }
    else if (b.dataset.acao === "moMidia") { c.mo = c.mo || {}; var mvx = window.BWMotionsVE && BWMotionsVE.POR[String(c.el).slice(3)]; if (mvx && mvx.tela) c.mo.fundo = "sem"; MOALVO = c.id; ABA = "tudo"; desenharLib(); if (window.VEApp && VEApp.abrir) { try { VEApp.abrir("midia"); } catch (e) {} } aviso("Toque numa mídia (ou importe): ela entra atrás do motion"); guardar(); desenhar(); desenharProp(); }
    else if (b.hasAttribute("data-rsmodo")) { c.rastro = Object.assign({}, c.rastro || {}, {modo: b.dataset.rsmodo, ponto: null}); if (c.rastro.pts && c.rastro.modoFeito !== b.dataset.rsmodo) {} desenharProp(); }
    else if (b.hasAttribute("data-rsponto")) { c.rastro = Object.assign({}, c.rastro || {}, {ponto: b.dataset.rsponto}); desenharProp(); }
    else if (b.hasAttribute("data-rsmao")) { c.rastro = Object.assign({}, c.rastro || {}, {mao: b.dataset.rsmao}); desenharProp(); }
    else if (b.dataset.acao === "rsRastrear") { var rr0 = c.rastro || {}; if ((rr0.modo || "mao") === "manual") { ESCOLHENDO_PT = ESCOLHENDO_PT === c.id ? null : c.id; if (ESCOLHENDO_PT && APP) { var fe3 = $("vaSheetOk"); if (fe3) fe3.click(); } desenharProp(); if (ESCOLHENDO_PT) aviso("👆 Toque no ponto que o item vai seguir (no take de baixo)."); } else rastrear(c); }
    else if (b.dataset.acao === "rsCancelar") { if (window.BWRastreio) BWRastreio.cancelar(); }
    else if (b.dataset.acao === "rsParar") { var pos = rastroEm(c, T); if (pos) { c.x = Math.round(pos.x + (c.x || 0)); c.y = Math.round(pos.y + (c.y || 0)); } delete c.rastro; tudo(); aviso("O item parou de seguir (ficou onde estava)."); }
    else if (b.dataset.acao === "rsCentro") { c.x = 0; c.y = 0; tudo(); }
    else if (b.hasAttribute("data-rstam")) { c.rastro.tam = !c.rastro.tam; if (c.rastro.tam) { var a2 = P.clips.filter(function (x) { return x.id === c.rastro.alvo; })[0], p2 = a2 && BWRastreio.em(c.rastro, a2.tipo === "video" ? (a2.corte || 0) + lim(T - a2.ini, 0, a2.dur) * vel(a2) : 0, c.rastro.suave); c.rastro.s0 = p2 && p2.s || 0; if (!c.rastro.s0) aviso("Este rastreio não mede tamanho (só mão e corpo medem).", true); } tudo(); }
    else if (b.hasAttribute("data-smforma")) { var fm = b.dataset.smforma, novo = !c.selm || (c.selm.cx == null && !selTem(c)), s9 = c.selm = c.selm || {};
      if (novo) { var bq = caixaTake(c), pr = bq ? bq.w / bq.h : 16 / 9, hh = 60 * pr; s9.cx = 50; s9.cy = 50; s9.w = hh > 80 ? Math.round(60 * 80 / hh) : 60; s9.h = Math.round(Math.min(80, hh)); s9.rot = 0; s9.raio = 0; s9.borda = 0; s9.modo = "so"; }
      if (fm === "espelho" && novo) s9.h = 34; if (fm === "ret" && novo) { s9.w = 60; s9.h = 60; }
      if (fm !== s9.forma) delete s9.pts; s9.forma = fm; selEntrar(c);
      aviso(fm === "livre" && !selTem(c) ? "✎ Contorne o objeto na prévia com o dedo." : "Arraste para mover · bolinhas esticam · a de cima gira"); tudo(); }
    else if (b.hasAttribute("data-smmeia")) {   /* MEIA TELA pronta: a Linha no meio, virada para o lado escolhido; a borda suave e o modo que já estavam continuam */
      var s8 = c.selm = c.selm || {}, nv8 = s8.cx == null && !selTem(c); if (nv8) { s8.w = 60; s8.h = 60; s8.raio = 0; s8.borda = 0; s8.modo = "so"; }
      delete s8.pts; s8.forma = "linha"; s8.cx = 50; s8.cy = 50; s8.rot = +b.dataset.smmeia; if (c.kf) ["m:cx", "m:cy", "m:rot"].forEach(function (q) { delete c.kf[q]; });
      selEntrar(c); aviso("Meia tela pronta. Arraste para mudar a divisão; a Borda suave faz a passagem."); tudo(); }
    else if (b.hasAttribute("data-smseg")) { var ms = b.dataset.smseg; if (c.selm.rastro) { var cA = comSelRastro(comKf(c, T), T).selm; ["cx", "cy", "w", "h", "rot"].forEach(function (q) { c.selm[q] = Math.round((cA[q] || 0) * 10) / 10; }); delete c.selm.rastro; }   /* de novo: parte de onde a máscara está AGORA */
      selRastrear(c, ms, ms === "corpo" ? "cabeca" : ms === "mao" ? "palma" : undefined); }
    else if (b.hasAttribute("data-smsegusa")) { if (c.selm && c.selm.rastro) { c.selm.rastro.usa = b.dataset.smsegusa; tudo(); } }
    else if (b.dataset.acao === "smSegParar") { var cP = comSelRastro(comKf(c, T), T).selm; ["cx", "cy", "w", "h", "rot"].forEach(function (q) { c.selm[q] = Math.round((cP[q] || 0) * 10) / 10; }); delete c.selm.rastro; tudo(); aviso("A máscara parou de seguir (ficou onde estava)."); }
    else if (b.dataset.acao === "smDesenhar") { if (SELDES === c.id) selSair(); else selEntrar(c); tudo(); }
    else if (b.dataset.acao === "smRedesenhar") { delete c.selm.pts; selEntrar(c); aviso("✎ Contorne o objeto na prévia com o dedo."); tudo(); }
    else if (b.dataset.acao === "smLimpar") { delete c.selm; if (c.kf) { Object.keys(c.kf).forEach(function (q) { if (q.indexOf("m:") === 0) delete c.kf[q]; }); if (!Object.keys(c.kf).length) delete c.kf; } selSair(); tudo(); aviso("Máscara tirada."); }
    else if (b.hasAttribute("data-smmodo")) { c.selm.modo = b.dataset.smmodo; tudo(); }
    else if (b.hasAttribute("data-sminv")) { c.selm.inv = !c.selm.inv; tudo(); }
    else if (b.hasAttribute("data-iafrente")) { c.ia = c.ia || {}; c.ia.frente = b.dataset.iafrente === "1"; tudo(); }
    else if (b.hasAttribute("data-iafundo")) { c.ia = c.ia || {}; c.ia.fundo = b.dataset.iafundo; tudo(); }
    else if (b.hasAttribute("data-iacont")) { c.ia = c.ia || {}; c.ia.contorno = b.dataset.iacont === "1"; tudo(); }
    else if (b.hasAttribute("data-frente")) { c.frente = b.dataset.frente === "1"; tudo(); }
    else if (b.hasAttribute("data-animapick")) { c.anima = b.dataset.animapick; tudo(); }
    else if (b.hasAttribute("data-ruido")) { c.ruido = +b.dataset.ruido; tudo(); if (vozIA(c)) { aviso("Limpeza de voz " + RUIDON[c.ruido] + ": preparando o som…"); vozBaixar().then(function (k) { if (!k) aviso("A limpeza com IA não carregou. Por ora, vale o filtro simples.", true); }); } else aviso(c.ruido ? "Filtro simples " + ["", "leve", "médio", "forte"][c.ruido] + " (corta grave e agudo)." : "Redução de ruído desligada."); }
    else if (b.hasAttribute("data-voz")) { c.voz = +b.dataset.voz; tudo(); }
    else if (b.hasAttribute("data-hum")) { c.hum = +b.dataset.hum; tudo(); aviso(c.hum ? "Zumbido de " + c.hum + " Hz tirado." : "Zumbido: desligado."); }
    else if (b.hasAttribute("data-sib")) { c.sib = +b.dataset.sib; tudo(); }
    else if (b.hasAttribute("data-eco")) { c.eco = +b.dataset.eco; tudo(); }
    else if (b.hasAttribute("data-rev")) { c.rev = +b.dataset.rev; tudo(); }
    else if (b.hasAttribute("data-eqv")) { c.eq = b.dataset.eqv; tudo(); }
    else if (b.hasAttribute("data-tsom")) { var tq = b.dataset.tsom; if (c.tsom === tq) c.tsom = ""; else { c.tsom = tq; var pp = TSOM[tq].p; Object.keys(pp).forEach(function (q) { c[q] = pp[q]; }); aviso(TSOM[tq].ic + " " + TSOM[tq].nome + ": ajustes no ponto de partida."); } tudo(); }
    else if (b.dataset.acao === "mudo") { c.vol = c.vol === 0 ? 100 : 0; tudo(); }
    else if (b.dataset.acao === "normalizar") normalizar(c);
    else if (b.dataset.acao === "desnormalizar") { delete c.normG; tudo(); aviso("Normalização tirada."); }
    else if (b.dataset.acao === "extrair") extrairAudio(c);
    else if (b.hasAttribute("data-duckpct")) { c.duck.pct = +b.dataset.duckpct; delete c.duck.db; tudo(); }
    else if (b.hasAttribute("data-ducks")) { c.duck.s = +b.dataset.ducks; tudo(); }
    else if (b.hasAttribute("data-ducktr")) { c.duck.tr = b.dataset.ducktr; tudo(); }
    else if (b.dataset.acao === "duckOuvir") duckOuvir(c);
    else if (b.dataset.acao === "pausas") abrirPausas(c);
    else if (b.dataset.acao === "texto") abrirTexto(c);
    else if (b.dataset.acao === "padroes") abrirPadroes();
    else if (b.dataset.acao === "duckPad") { PAD.pct = duckPct(c); PAD.s = c.duck.s || 5; PAD.tr = c.duck.tr || "normal"; padGravar(); aviso("⭐ Guardado como o seu padrão"); }
    else if (b.dataset.acao === "somTodos") { var ns = 0; P.clips.forEach(function (x) { if (x.id === c.id || (x.tipo !== "video" && x.tipo !== "audio")) return; if (x.tsom ? x.tsom !== "fala" : x.tipo === "audio") return; ["ruido", "voz", "hum", "sib", "eq", "rev", "eco"].forEach(function (q) { x[q] = c[q] || (q === "eq" ? "" : 0); }); x.tsom = "fala"; ns++; }); tudo(); aviso(ns ? "⇉ Limpeza aplicada em mais " + ns + (ns > 1 ? " takes" : " take") : "Não há outro take de fala", !ns); }
    else if (b.dataset.acao === "duckTodos") { var nd = 0; P.clips.forEach(function (x) { if (x.id !== c.id && x.tipo === "audio" && x.dur >= 15) { x.duck = {pct: duckPct(c), s: c.duck.s || 5, tr: c.duck.tr || "normal"}; nd++; } }); tudo(); aviso(nd ? "⇉ Aplicado em mais " + nd + (nd > 1 ? " músicas" : " música") : "Não há outra música na linha do tempo", !nd); }
    else if (b.dataset.acao === "duck") { if (c.duck) { delete c.duck; delete DUCKR[c.id]; aviso("Volume deste take volta a ficar fixo."); } else { c.duck = {pct: pad().pct, s: pad().s, tr: pad().tr}; aviso("🎚 Este take abaixa quando houver fala por cima"); } tudo(); }
    else if (b.dataset.acao === "corAuto") { corAuto(c); }
    else if (b.dataset.acao === "corSalvar") { if (!BWCor.ativo(c.grade)) { aviso("Mexa em alguma barra de cor antes de salvar.", true); return; } var lst = predefCor(), nm = (prompt("Nome da predefinição:", "Minha cor " + (lst.length + 1)) || "").trim().slice(0, 28); if (!nm) return; lst.push({nome: nm, g: JSON.parse(JSON.stringify(c.grade))}); predefCor(lst); c.look = "p" + (lst.length - 1); desenharProp(); aviso("★ “" + nm + "” salva neste aparelho: aparece em todo take e em todo projeto."); } });
  function fxRefazer(c, L, semPainel) { fxGravar(c, L); if (semPainel) { desenhar(); guardar(); marcarHist(); var bx = $("vePropCorpo").querySelectorAll(".ve-fxl"); L.forEach(function (x, i) { var sv = bx[i] && bx[i].querySelector(".ve-fxc"); if (sv) sv.outerHTML = fxCurva(c, x); }); } else tudo(); }
  $("vePropCorpo").addEventListener("click", function (e) { var c = sel(), b = e.target.closest("[data-fxmod],[data-fxa]"); if (!b || !c) return; e.stopPropagation(); var L = camadasFx(c).map(function (x) { return JSON.parse(JSON.stringify(x)); });
    if (b.dataset.fxmod != null) { var m = FX_MODELOS[+b.dataset.fxmod]; fxModelo(c, m); tudo(); aviso("✦ " + m.n); return; }
    var a = b.dataset.fxa, li = b.closest("[data-fxi]"), i = li ? +li.dataset.fxi : -1, x = L[i];
    if (a === "lib") { ABA = "efe"; desenharLib(); if (window.VEApp && VEApp.abrir) { try { VEApp.abrir("efe"); } catch (x) {} } else { var lb = $("veLib"); if (lb) lb.scrollIntoView({block: "nearest"}); } aviso("Toque num efeito para aplicar no take escolhido"); return; }
    if (a === "ctl") { abrirGrupo("ve-ctl"); return; }
    if (a === "somar") { var usados = L.map(function (q) { return q.k; }), k = Object.keys(EFEITOS).filter(function (q) { return usados.indexOf(q) < 0; })[0] || "vivido"; L.push({k: k, int: 70, modo: "fixo"}); fxRefazer(c, L); }
    else if (a === "sorte") { var mm = FX_MODELOS[Math.floor(Math.random() * FX_MODELOS.length)]; fxModelo(c, mm); tudo(); aviso("🎲 " + mm.n); }
    else if (a === "nenhum") { fxGravar(c, []); tudo(); }
    else if (a === "todos") { var cp = JSON.stringify({e: c.efeito, i: c.efInt, s: c.efs || null}), n = 0, D0 = c.dur; P.clips.forEach(function (o) { if (o === c || (o.tipo !== "video" && o.tipo !== "imagem")) return; var q = JSON.parse(cp); o.efeito = q.e; o.efInt = q.i; if (q.s) { o.efs = q.s; o.efs.forEach(function (z) { if (z.chaves) z.chaves = z.chaves.map(function (h) { return {t: Math.round(h.t / D0 * o.dur * 100) / 100, v: h.v}; }); }); } else delete o.efs; n++; }); tudo(); aviso("⇉ Efeitos em " + n + " take(s)"); }
    else if (a === "tirar" && x) { L.splice(i, 1); fxRefazer(c, L); }
    else if (a === "chave" && x) { var r = lim(T - c.ini, 0, c.dur), v = x.int == null ? 85 : x.int; x.chaves = (x.chaves || []).filter(function (q) { return Math.abs(q.t - r) > 0.04; }).concat({t: Math.round(r * 100) / 100, v: v}); fxRefazer(c, L); aviso("◆ Chave em " + String(Math.round(r * 10) / 10).replace(".", ",") + " s: " + Math.round(v) + "%"); }
    else if (a === "limpar" && x) { x.chaves = []; fxRefazer(c, L); }
    else if (a === "tirarch" && x) { x.chaves.splice(+b.dataset.j, 1); fxRefazer(c, L); } }, true);
  function fxEntrada(e, final) { var c = sel(), el = e.target, p = el.dataset.fxp, kj = el.dataset.fxk; if (!c || (p == null && kj == null)) return; var li = el.closest("[data-fxi]"); if (!li) return; e.stopPropagation();
    var L = camadasFx(c).map(function (x) { return JSON.parse(JSON.stringify(x)); }), x = L[+li.dataset.fxi]; if (!x) return;
    if (kj != null) { if (x.chaves && x.chaves[+kj]) x.chaves[+kj].v = lim(+el.value || 0, 0, 100); fxRefazer(c, L, !final); return; }
    if (p === "k") x.k = el.value; else if (p === "modo") { x.modo = el.value; if (x.modo === "chaves" && !(x.chaves || []).length) x.chaves = [{t: 0, v: 0}, {t: Math.round(c.dur * 100) / 100, v: x.int == null ? 85 : x.int}]; }
    else { x[p] = +el.value; var o = el.nextElementSibling; if (o) o.textContent = p === "dur" ? String(el.value).replace(".", ",") + " s" : el.value + "%"; }
    fxRefazer(c, L, !final && (p === "int" || p === "dur")); }
  $("vePropCorpo").addEventListener("input", function (e) { fxEntrada(e, false); }, true);
  $("vePropCorpo").addEventListener("change", function (e) { fxEntrada(e, true); }, true);
  $("vePropCorpo").addEventListener("input", function (e) { var k = e.target.dataset && e.target.dataset.ctlint, c = sel(); if (!k || !c) return; c.ctl = c.ctl || {}; c.ctl.int = c.ctl.int || {}; c.ctl.int[k] = +e.target.value; var o = e.target.nextElementSibling; if (o) o.textContent = e.target.value + "%"; Object.keys(EL).forEach(function (q) { if (EL[q]) EL[q].fx = ""; }); desenhar(); guardar(); marcarHist(); });
  $("vePropCorpo").addEventListener("change", function (e) { var k = e.target.dataset && e.target.dataset.ctlgrp, c = sel(); if (!k || !c) return; var v = e.target.value; c.ctl = c.ctl || {}; var gs = c.ctl.grupos = c.ctl.grupos || [];
    if (v === "+") { var nm = prompt("Nome do grupo (ex.: Ruído do som):", "Grupo " + (gs.length + 1)); if (nm == null) { desenharProp(); return; } v = "g" + Date.now().toString(36); gs.push({id: v, nome: nm.trim().slice(0, 30) || "Grupo", itens: []}); }
    gs.forEach(function (g) { g.itens = g.itens.filter(function (x) { return x !== k; }); if (g.id === v) g.itens.push(k); }); tudo(); });
  $("vePropCorpo").addEventListener("click", function (e) { var b = e.target.closest("[data-ctl]"), c = sel(); if (!b || !c) return; e.stopPropagation(); var a = b.dataset.ctl, li = b.closest("[data-ctlk]"), k = li && li.dataset.ctlk, gg = b.closest("[data-ctlg]"), q = c.ctl = c.ctl || {}, gs = q.grupos = q.grupos || [], g = gg && gs.filter(function (x) { return x.id === gg.dataset.ctlg; })[0], def = function (kk) { return CTLS.filter(function (d) { return d.k === kk; })[0]; };
    if (a === "on" && k) { q.off = q.off || {}; if (q.off[k]) delete q.off[k]; else q.off[k] = 1; }
    else if (a === "tudo") { if (q.tudo) delete q.tudo; else q.tudo = 1; }
    else if (a === "grupo") { var nm = prompt("Nome do grupo (ex.: Ruído do som):", "Grupo " + (gs.length + 1)); if (nm == null) return; gs.push({id: "g" + Date.now().toString(36), nome: nm.trim().slice(0, 30) || "Grupo", itens: []}); }
    else if (a === "gon" && g) { g.off = g.off ? 0 : 1; }
    else if (a === "gnome" && g) { var n2 = prompt("Nome do grupo:", g.nome); if (n2 == null) return; g.nome = n2.trim().slice(0, 30) || g.nome; }
    else if (a === "gtira" && g) { q.grupos = gs.filter(function (x) { return x !== g; }); }
    else if (a === "salvar" && k) { ajpSalvar(c, [def(k)], def(k).nome); return; }
    else if (a === "gsalvar" && g) { ajpSalvar(c, ctlItens(c).filter(function (d) { return g.itens.indexOf(d.k) >= 0; }), g.nome); return; }
    else if (a === "salvarTudo") { ajpSalvar(c, ctlItens(c), "Meu tratamento"); return; }
    Object.keys(EL).forEach(function (z) { if (EL[z]) EL[z].fx = ""; }); tudo(); }, true);
  $("vePropCorpo").addEventListener("dblclick", function (e) { var el = e.target.closest('input[type="range"][data-p^="g:"]'), c = sel(); if (!el || !c) return; el.value = 0; el.dispatchEvent(new Event("input", {bubbles: true})); });
  /* CORREÇÃO AUTOMÁTICA (23/11): lê o quadro do take na agulha (se a agulha está fora do take, vai ao meio dele antes) e troca SÓ os campos de
     correção (BWCor.CORRECAO) — realce, estilo e o resto do ajuste ficam como estavam. Um passo no desfazer. */
  function comCorr(c, g0) { var g = JSON.parse(JSON.stringify(g0 || {})), k = c.corr || {}; Object.keys(k).forEach(function (x) { g[x] = lim(Math.round((+g[x] || 0) + (+k[x] || 0)), -100, 100); }); return g; }
  function corAuto(c, tent) { tent = tent || 0; var dentro = T >= c.ini && T < c.ini + c.dur; if (!dentro) { irPara(c.ini + Math.min(c.dur / 2, 1)); }
    var f = fonteDe(c, T, true); if (!f || !f.w) { if (tent < 12) { setTimeout(function () { corAuto(c, tent + 1); }, 150); } else aviso("Não consegui ler o quadro deste take", true); return; }
    var gA = BWCor.auto(f.el, f.w, f.h); if (!gA) { aviso("Não consegui ler o quadro deste take", true); return; }
    gravarHist(); c.grade = c.grade || {}; var ant = c.corr || {}; BWCor.CORRECAO.forEach(function (k) { var v = (+c.grade[k] || 0) - (+ant[k] || 0) + (+gA[k] || 0); if (Math.abs(v) < 1) delete c.grade[k]; else c.grade[k] = lim(Math.round(v), -100, 100); }); c.corr = gA; tudo(true); gravarHist();   /* a correção fica guardada à parte (c.corr): trocar de ESTILO não apaga ela — como os nós separados do DaVinci */
    aviso(Object.keys(gA).length ? "✦ Correção aplicada — ajuste fino nas barras, se quiser" : "Este take já está equilibrado — nada a corrigir"); }
  /* predefinições de cor: preferência só deste aparelho (ui_ve_cor_predef) — servem para todos os projetos */
  function predefCor(lista) { try { if (lista) { localStorage.setItem("ui_ve_cor_predef", JSON.stringify(lista.slice(0, 24))); return lista; } var l = JSON.parse(localStorage.getItem("ui_ve_cor_predef") || "[]"); return Array.isArray(l) ? l.filter(function (x) { return x && x.nome && x.g; }) : []; } catch (er) { return lista || []; } }
  /* COR AVANÇADA (assets/bw-cor-nos.js): área própria em tela cheia; os nós ficam em c.nos e valem na prévia e na exportação */
  /* 08/12 BUSCA na linha do tempo: acha o take pelo nome da mídia ou pelo texto; Enter vai ao próximo */
  (function () { var el = $("veBusca"); if (!el) return; var ult = -1, nomeDe = function (c) { return ((c.nome || "") + " " + ((MID[c.mid] && MID[c.mid].nome) || "") + " " + (c.txt || "") + " " + (c.el || "")).toLowerCase(); };
    var ir = function (prox) { var q = el.value.trim().toLowerCase(); if (!q) { ult = -1; return; } var a = P.clips.filter(function (c) { return nomeDe(c).indexOf(q) >= 0; }).sort(function (x, y) { return x.ini - y.ini; }); if (!a.length) { aviso("Nenhum take com “" + q.slice(0, 20) + "”", true); return; }
      ult = prox ? (ult + 1) % a.length : 0; var c = a[ult]; SEL = c.id; irPara(c.ini + 0.01); tudo(); aviso("🔍 " + (ult + 1) + " de " + a.length); };
    el.addEventListener("input", function () { clearTimeout(el.__t); el.__t = setTimeout(function () { ir(false); }, 350); });
    el.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); clearTimeout(el.__t); ir(true); } else if (e.key === "Escape") { el.value = ""; el.blur(); } }); })();
  /* 08/12 IGUALAR DOIS TAKES: mede a prévia (média de R, G, B e a variação da luz) num quadro reduzido; o nó "igual" leva ganho + deslocamento.
     É uma aproximação de luz e cor geral — não separa pele; por isso tem a barra de mistura do nó. */
  /* 08/12 REDUZIR RUÍDO DA IMAGEM: mede o grão numa área lisa do quadro da agulha (BWRuido.perfil) e põe o nó "ruido" como PRIMEIRO da cor avançada.
     Limpa quadro a quadro (espacial); a comparação entre quadros vizinhos (temporal) ainda não existe. */
  var RUIMG = [null, {lum: 30, cor: 80, tmp: 45}, {lum: 50, cor: 100, tmp: 65}, {lum: 80, cor: 100, tmp: 85}];
  function ruImgNo(c) { return c.nos && c.nos.nos ? c.nos.nos.filter(function (n) { return n.tipo === "ruido"; })[0] : null; }
  function ruImgNivel(c) { var n = ruImgNo(c); if (!n || n.off || (!n.p.lum && !n.p.cor && !n.p.tmp)) return 0; return n.p.lum <= 35 ? 1 : n.p.lum <= 60 ? 2 : 3; }
  function ruImg(c, nv) { if (!window.BWCorNos || !BWCorNos.suporta() || !window.BWRuido) { aviso("Este aparelho não tem a redução de ruído de imagem.", true); return; }
    if (!nv) { if (ruImgNo(c)) c.nos = BWCorNos.porNo(c.nos, "ruido", {lum: 0, cor: 0, tmp: 0}, true); tudo(); aviso("Redução de ruído da imagem: desligada."); return; }
    c.nos = BWCorNos.porNo(c.nos, "ruido", {lum: 0, cor: 0, tmp: 0}, true); desenhar(); var P = null; try { P = BWRuido.perfil(cx, cv.width, cv.height); } catch (e) {}
    var sy = 6, sc = 6; if (P && P.s) { sy = lim(P.s[0][0] * 1.3, 1, 40); sc = lim(Math.sqrt(P.s[1][0] * P.s[1][0] + P.s[1][1] * P.s[1][1] + P.s[2][0] * P.s[2][0] + P.s[2][1] * P.s[2][1]) * 1.1, 1, 40); }
    c.nos = BWCorNos.porNo(c.nos, "ruido", {lum: RUIMG[nv].lum, cor: RUIMG[nv].cor, tmp: RUIMG[nv].tmp, sy: Math.round(sy * 10) / 10, sc: Math.round(sc * 10) / 10, w0: cv.width}, true); tudo();
    aviso("✺ Ruído medido e reduzido" + (P && P.q < 40 ? " (não achei área lisa: confira)" : "") + ". Ajuste fino em COR AVANÇADA."); }
  var IGREF = null;
  function igMedir() { try { var k = document.createElement("canvas"); k.width = 64; k.height = Math.max(8, Math.round(64 * cv.height / cv.width)); var x = k.getContext("2d"); x.drawImage(cv, 0, 0, k.width, k.height); var d = x.getImageData(0, 0, k.width, k.height).data, n = d.length / 4, m = [0, 0, 0], sl = 0, sl2 = 0;
      for (var i = 0; i < d.length; i += 4) { var r = d[i] / 255, g2 = d[i + 1] / 255, b2 = d[i + 2] / 255, L = 0.2126 * r + 0.7152 * g2 + 0.0722 * b2; m[0] += r; m[1] += g2; m[2] += b2; sl += L; sl2 += L * L; }
      m = m.map(function (q) { return q / n; }); sl /= n; return {m: m, s: Math.sqrt(Math.max(0, sl2 / n - sl * sl))}; } catch (e) { return null; } }
  function corAvancada(c) {
    if (!window.BWCorNos || !c || (c.tipo !== "video" && c.tipo !== "imagem")) { aviso("Escolha um take de vídeo ou foto", true); return; }
    if (T < c.ini || T >= c.ini + c.dur) irPara(c.ini + Math.min(c.dur / 2, 0.5)); var tg = 0;
    BWCorNos.abrir({clip: c, aviso: aviso, passo: function () { gravarHist(); },
      quadro: function () { return fonteDe(c, lim(T, c.ini, c.ini + c.dur - 0.01), true); },
      mudou: function () { clearTimeout(tg); tg = setTimeout(function () { guardar(); }, 400); },
      tempo: function () { return T; }, tocando: function () { return TOCANDO; }, tocar: function () { if (TOCANDO) parar(); else { if (T < c.ini || T >= c.ini + c.dur - 0.05) irPara(c.ini); tocar(); } }, irPara: function (t) { irPara(t); },
      todos: function (g) { var n = 0; gravarHist(); P.clips.forEach(function (x) { if (x !== c && (x.tipo === "video" || x.tipo === "imagem")) { x.nos = JSON.parse(JSON.stringify(g)); n++; } }); guardar(); return n; },
      aoFechar: function () { if (c.nos && !c.nos.nos.length) delete c.nos; guardar(); tudo(); }});
  }
  function corEmTodos(c) { var n = 0; P.clips.forEach(function (x) { if (x !== c && (x.tipo === "video" || x.tipo === "imagem")) { if (c.grade) x.grade = JSON.parse(JSON.stringify(c.grade)); else delete x.grade; x.look = c.look || ""; n++; } }); tudo(); aviso(n ? "⇉ Mesma cor em mais " + n + " take" + (n > 1 ? "s" : "") + "." : "Não há outros takes de vídeo ou foto.", !n); }
  function porNivel(c, n) { n = lim(Math.round(n) || 3, 1, 5); var v = window.BWChroma && BWChroma.NIVEIS[n]; c.ckNivel = n; if (v) { c.ckInt = v.ckInt; c.ckSuave = v.ckSuave; c.ckLimpa = v.ckLimpa; c.ckSombra = v.ckSombra; } }
  function nivelDoFundo(c) { var f = fonteDe(c, lim(T, c.ini, c.ini + c.dur - 0.02), true); return f && window.BWChroma && c.ckCor ? BWChroma.nivelPara(f.el, f.w, f.h, c.ckCor) : 3; }
  function corDoFundo(c) { var f = fonteDe(c, lim(T, c.ini, c.ini + c.dur - 0.02), true); return f && window.BWChroma ? BWChroma.detectar(f.el, f.w, f.h) : null; }
  function pegarCor(fx, fy) { var c = sel(); PEGAR_CK = false; cv.style.cursor = ""; if (!c) return;
    SEM_CK = true; desenhar(); var x = lim(Math.round(fx * cv.width) - 2, 0, cv.width - 5), y = lim(Math.round(fy * cv.height) - 2, 0, cv.height - 5), d = null; try { d = cx.getImageData(x, y, 5, 5).data; } catch (e) {} SEM_CK = false;
    if (!d) { desenhar(); aviso("Não consegui ler a cor aqui — use a caixinha de cor.", true); return; }
    var r = 0, g = 0, b = 0, n = d.length / 4; for (var i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    c.ckCor = "#" + [r / n, g / n, b / n].map(function (v) { v = Math.round(v).toString(16); return v.length < 2 ? "0" + v : v; }).join(""); c.ck = true; if (c.ckModo !== "manual") porNivel(c, nivelDoFundo(c)); tudo(); aviso("Cor escolhida: " + c.ckCor + (c.ckModo !== "manual" ? " — nível " + c.ckNivel + "." : ". Ajuste a INTENSIDADE até o fundo sumir.")); }
  /* arrastar na linha do tempo: mover, aparar pelas alças, agulha na régua */
  var arr = null;
  function zoomEm(fator, clientX) { var ro = $("veRolo"), r = ro.getBoundingClientRect(), x = clientX == null ? ro.clientWidth / 2 : clientX - r.left, tt = (ro.scrollLeft + x) / PPS;
    PPS = lim(Math.round(PPS * fator), 8, 320); desenharTL(); ro.scrollLeft = Math.max(0, tt * PPS - x); }
  function encaixarTudo() { var ro = $("veRolo"); PPS = lim(Math.floor((ro.clientWidth - 30) / Math.max(5, total() + 1)), 8, 320); desenharTL(); ro.scrollLeft = 0; }
  $("veFaixas").addEventListener("pointerdown", function (e) {
    if (e.button === 2) return;
    var ro = $("veRolo"), xDe = function (ev) { return ev.clientX - $("veFaixas").getBoundingClientRect().left; }, F = window.BWFerr ? BWFerr.atual() : "v";
    if (F === "h") { arr = {tipo: "mao", x0: e.clientX, sl: ro.scrollLeft}; if (window.BWFerr) BWFerr.preso(true); e.preventDefault(); return; }
    if (F === "z") { zoomEm(e.altKey ? 1 / 1.5 : 1.5, e.clientX); e.preventDefault(); return; }
    var toqueApp = APP && e.pointerType !== "mouse";
    if (e.target.closest("#veRegua")) { if (toqueApp) return; arr = {tipo: "agulha", xDe: xDe}; irPara(xDe(e) / PPS); e.preventDefault(); return; }
    if (F === "t") { addTexto({t: Math.max(0, xDe(e) / PPS)}); BWFerr.trocar("v"); aviso("T Texto criado — escreva em AJUSTES."); e.preventDefault(); return; }
    if (F === "c") { var ec = e.target.closest("[data-clip]"); if (!ec) return; var tc = Math.max(0, xDe(e) / PPS), alvos = e.shiftKey ? P.clips.filter(function (x) { return tc > x.ini + 0.05 && tc < x.ini + x.dur - 0.05; }) : P.clips.filter(function (x) { return x.id === ec.dataset.clip; }), ult = null;
      alvos.forEach(function (x) { var d = dividirEm(x, tc); if (d) ult = d; }); if (ult) { SEL = ult.id; tudo(); aviso("✂ Cortado em " + fmtT(tc) + (e.shiftKey ? " (todas as camadas)" : "") + ". Shift + clique corta todas as camadas."); } e.preventDefault(); return; }
    var jt = e.target.closest("[data-junta],[data-trp]"); if (jt) { var cj = P.clips.filter(function (x) { return x.id === (jt.dataset.junta || jt.dataset.trp); })[0]; if (!cj) return;
      if (SEL !== cj.id) { SEL = cj.id; desenharProp(); } arr = {tipo: "trans", c: cj, x0: e.clientX, y0: e.clientY, dur0: transDe(cj) || 0.6, tinha: !!cj.trans, moveu: false}; e.preventDefault(); return; }
    var el = e.target.closest("[data-clip]"); if (!el) { if (toqueApp) return; if (e.pointerType === "mouse" && e.button === 0 && e.target.closest("[data-trilha],#veFaixas") && !e.target.closest("button")) { arr = {tipo: "laco", x0: e.clientX, y0: e.clientY, soma: e.shiftKey || e.ctrlKey || e.metaKey, antes: GRUPO.slice(), moveu: false}; e.preventDefault(); return; }
      limparGrupo(); if (SEL) { SEL = null; desenharTL(); desenharProp(); } return; }
    var c = P.clips.filter(function (x) { return x.id === el.dataset.clip; })[0]; if (!c) return; var al = e.target.dataset.al || "";
    if (c.trava && !(e.ctrlKey || e.metaKey || e.shiftKey)) { if (SEL !== c.id) { limparGrupo(); SEL = c.id; desenharTL(); desenharProp(); } return; }
    if ((e.ctrlKey || e.metaKey || e.shiftKey) && e.pointerType === "mouse" && !al) { if (!GRUPO.length && SEL) GRUPO = [SEL]; var ig = GRUPO.indexOf(c.id); if (ig >= 0) GRUPO.splice(ig, 1); else GRUPO.push(c.id);
      SEL = GRUPO.length ? GRUPO[GRUPO.length - 1] : null; desenharTL(); desenharProp(); if (GRUPO.length > 1) aviso(GRUPO.length + " takes escolhidos — arraste um deles para mover todos; Delete apaga, Ctrl+C copia."); e.preventDefault(); return; }
    var altDup = e.altKey && e.pointerType === "mouse" && e.button === 0 && !al && !toqueApp, dupIds = null;   /* 23/11 (dono): segurar Alt e arrastar DUPLICA — a cópia fica no lugar e o take anda */
    if (altDup) { gravarHist(); dupIds = (GRUPO.length > 1 && GRUPO.indexOf(c.id) >= 0 ? grupo() : [c]).map(function (x) { var k = JSON.parse(JSON.stringify(x)); k.id = uid(); P.clips.push(k); return k.id; }); desenharTL(); el = $("veFaixas").querySelector('[data-clip="' + c.id + '"]') || el; }
    if (GRUPO.length > 1 && GRUPO.indexOf(c.id) >= 0 && !al && !toqueApp) { var gs = grupo(); SEL = c.id; $("veFaixas").querySelectorAll(".ve-clip").forEach(function (x) { x.classList.toggle("on", x === el); }); desenharProp();
      arr = {tipo: "grupo", c: c, x0: e.clientX, y0: e.clientY, itens: gs.map(function (x) { return {c: x, ini: x.ini, el: $("veFaixas").querySelector('[data-clip="' + x.id + '"]')}; }), min: Math.min.apply(null, gs.map(function (x) { return x.ini; })), moveu: false, dup: dupIds}; e.preventDefault(); return; }
    limparGrupo();
    /* no app, dedo em take NÃO escolhido rola a linha do tempo e o toque (click) escolhe — ve-app.js. 22/11 (dono): SEGURAR o dedo parado ~0,3 s
       PEGA o take e já arrasta (antes segurar abria o menu e atrapalhava o arraste; o menu ficou no ⋯ MAIS) */
    if (toqueApp && SEL !== c.id) { segurarPegar(e, el, c, al); return; }
    if (SEL !== c.id) { SEL = c.id; $("veFaixas").querySelectorAll(".ve-clip").forEach(function (x) { x.classList.toggle("on", x === el); }); desenharProp(); }
    arr = {tipo: al ? "al" + al : "mover", c: c, el: el, x0: e.clientX, y0: e.clientY, ini: c.ini, dur: c.dur, corte: c.corte || 0, legPal: c.leg ? JSON.parse(JSON.stringify(c.leg.pal)) : null, trOrig: c.trilha, moveu: false, dup: dupIds}; e.preventDefault();
  });
  window.addEventListener("pointermove", function (e) {
    if (!arr) { lamina(e); return; }
    if (arr.tipo === "mao") { $("veRolo").scrollLeft = arr.sl - (e.clientX - arr.x0); return; }
    if (arr.tipo === "pan") { ZP.x = arr.zx + (e.clientX - arr.x0); ZP.y = arr.zy + (e.clientY - arr.y0); limitarZP(); aplicarZP(); return; }
    if (arr.tipo === "palco") { if (!arr.moveu && Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 5) return; if (!arr.c) { arr.moveu = true; return; } var cr = cv.getBoundingClientRect(), pc = arr.c; posPor(pc, "x", Math.round(lim(arr.px + (e.clientX - arr.x0) / cr.width * 100, -100, 100))); posPor(pc, "y", Math.round(lim(arr.py + (e.clientY - arr.y0) / cr.height * 100, -100, 100))); arr.moveu = true; desenhar(); return; }
    if (arr.tipo === "agulha") { irPara(arr.xDe(e) / PPS); return; }
    if (arr.tipo === "laco") { if (!arr.moveu && Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 5) return; arr.moveu = true;
      if (!arr.caixa) { arr.caixa = document.createElement("div"); arr.caixa.className = "ve-laco"; document.body.appendChild(arr.caixa); if (window.BWFerr) BWFerr.preso(true); }
      var lx = Math.min(arr.x0, e.clientX), ly = Math.min(arr.y0, e.clientY), lw = Math.abs(e.clientX - arr.x0), lh = Math.abs(e.clientY - arr.y0); arr.caixa.style.cssText = "left:" + lx + "px;top:" + ly + "px;width:" + lw + "px;height:" + lh + "px";
      var ids = arr.soma ? arr.antes.slice() : []; $("veFaixas").querySelectorAll(".ve-clip").forEach(function (x) { var q = x.getBoundingClientRect(); if (q.right > lx && q.left < lx + lw && q.bottom > ly && q.top < ly + lh && ids.indexOf(x.dataset.clip) < 0) ids.push(x.dataset.clip); });
      arr.ids = ids; $("veFaixas").querySelectorAll(".ve-clip").forEach(function (x) { x.classList.toggle("multi", ids.indexOf(x.dataset.clip) >= 0); x.classList.remove("on"); });
      var rr = $("veRolo").getBoundingClientRect(); if (e.clientX > rr.right - 30) { $("veRolo").scrollLeft += 12; arr.x0 -= 12; } else if (e.clientX < rr.left + 30 && $("veRolo").scrollLeft > 0) { $("veRolo").scrollLeft -= 12; arr.x0 += 12; } return; }
    if (arr.tipo === "grupo") { if (!arr.moveu && Math.abs(e.clientX - arr.x0) < 4) return; arr.moveu = true; var dg = Math.max(-arr.min, (e.clientX - arr.x0) / PPS);
      arr.itens.forEach(function (i) { i.c.ini = Math.max(0, Math.round((i.ini + dg) * 20) / 20); if (i.el) i.el.style.left = (i.c.ini * PPS) + "px"; }); if (!TOCANDO) desenhar(); return; }
    if (arr.tipo === "trans") { if (!arr.moveu && Math.abs(e.clientX - arr.x0) < 4) return; arr.moveu = true; var ct = arr.c, ant = anteriorDe(ct); if (!ct.trans) { arr = null; return; }   /* 03/12: emenda vazia não cria transição ao arrastar, nem com o mouse — só pela biblioteca */
      ct.trans.dur = Math.round(lim(arr.dur0 + (e.clientX - arr.x0) / PPS, 0.1, Math.min(ct.dur, ant ? ant.dur : ct.dur) * 0.9) * 10) / 10;
      var fx2 = $("veFaixas").querySelector('[data-clip="' + ct.id + '"] .tr'); if (fx2) fx2.style.width = Math.max(10, ct.trans.dur * PPS) + "px"; var jj = $("veFaixas").querySelector('[data-junta="' + ct.id + '"]'); if (jj) { jj.classList.add("com"); jj.style.setProperty("--jw", Math.max(28, Math.round(ct.trans.dur * PPS)) + "px"); jj.innerHTML = "<b>" + esc(TRANS[ct.trans.tipo]) + " · " + String(ct.trans.dur).replace(".", ",") + " s</b>"; }
      if (!TOCANDO) { irPara(ct.ini + ct.trans.dur / 2); } return; }
    var c = arr.c, d = (e.clientX - arr.x0) / PPS; if (Math.abs(e.clientX - arr.x0) > 3 || (arr.tipo === "mover" && Math.abs(e.clientY - arr.y0) > 6)) arr.moveu = true; if (!arr.moveu) return;
    var temFonte = c.tipo === "video" || c.tipo === "audio", r = function (v) { return Math.round(v * 20) / 20; };
    if (arr.tipo === "mover") { c.ini = Math.max(0, r(arr.ini + d)); var gb1 = grudaBat(c.ini, c), gb2 = grudaBat(c.ini + c.dur, c); if (gb1 !== c.ini) c.ini = gb1; else if (gb2 !== c.ini + c.dur) c.ini = Math.max(0, Math.round((gb2 - c.dur) * 1000) / 1000); var fx = document.elementFromPoint(e.clientX, e.clientY), fa = fx && fx.closest && fx.closest("[data-trilha]"); if (fa) { var tr = fa.dataset.trilha; if (fam(tr) === famDoClip(c) && tr !== c.trilha) { c.trilha = tr; fa.appendChild(arr.el); arr.el.style.setProperty("--c", corTr(tr)); } }
      /* 22/11 10:05 (dono): só é "em cima" quando o take cobre ao menos 60% do outro (e o dedo/mouse está sobre ele) — aí, ao soltar, aparece
         a ESCOLHA (trocar, substituir, pôr por cima ou cancelar) e nada muda até o toque. Menos que isso = ENCOSTAR: ao soltar ele encosta no vizinho. */
      var alvo = !livreEm(c.trilha, c.ini, c.dur, c) ? P.clips.filter(function (x) { return x !== c && x.trilha === c.trilha && x.ini < c.ini + c.dur - 0.02 && x.ini + x.dur > c.ini + 0.02; })
        .sort(function (x, y) { return Math.abs(x.ini + x.dur / 2 - c.ini - c.dur / 2) - Math.abs(y.ini + y.dur / 2 - c.ini - c.dur / 2); })[0] : null;
      arr.troca = null; arr.encosta = null; arr.vert = vertNova(c, e);
      if (arr.vert) { dicaArr(e, "", arr.vert === "cima" ? "⬆ SOLTE: CAMADA NOVA ACIMA" : "⬇ SOLTE: CAMADA NOVA ABAIXO"); arr.el.classList.add("nova"); arr.el.setAttribute("data-dica", arr.vert === "cima" ? "⬆ CAMADA NOVA" : "⬇ CAMADA NOVA"); }
      else {
      if (alvo) { var ov = Math.min(c.ini + c.dur, alvo.ini + alvo.dur) - Math.max(c.ini, alvo.ini), tp = (e.clientX - $("veFaixas").getBoundingClientRect().left) / PPS, dentro = tp >= alvo.ini && tp <= alvo.ini + alvo.dur;
        if (ov / Math.min(c.dur, alvo.dur) >= 0.6 && dentro) { arr.troca = alvo; dicaArr(e, "", "Solte para escolher: trocar, substituir ou pôr por cima"); }
        else { arr.encosta = alvo; dicaArr(e, "", "⇤ ENCOSTAR no take ao lado (solte)"); } }
      else dicaArr(null);
      arr.el.classList.toggle("nova", !!arr.troca); if (arr.troca) arr.el.setAttribute("data-dica", "SOLTE E ESCOLHA"); } }
    else if (arr.tipo === "ale") { var dd = lim(d, temFonte ? -arr.corte / vel(c) : -arr.ini, arr.dur - 0.2); dd = Math.max(dd, -arr.ini); var gb4 = grudaBat(arr.ini + dd, c) - arr.ini; if (gb4 !== dd && gb4 >= (temFonte ? -arr.corte / vel(c) : -arr.ini) && gb4 <= arr.dur - 0.2 && gb4 >= -arr.ini) dd = gb4; c.ini = r(arr.ini + dd); c.dur = r(arr.dur - dd); if (temFonte) c.corte = Math.max(0, arr.corte + dd * vel(c)); if (c.leg && arr.legPal) { var dd2 = c.ini - arr.ini; c.leg.pal = arr.legPal.map(function (w) { return {w: w.w, i: w.i - dd2, f: w.f - dd2}; }); } }
    else { c.dur = r(lim(arr.dur + d, 0.2, temFonte ? maxDur(c) : 600)); var gb3 = grudaBat(c.ini + c.dur, c) - c.ini; if (gb3 >= 0.2 && gb3 <= (temFonte ? maxDur(c) : 600)) c.dur = Math.round(gb3 * 1000) / 1000; }
    arr.el.style.left = (c.ini * PPS) + "px"; arr.el.style.width = Math.max(18, c.dur * PPS) + "px"; if (!TOCANDO) desenhar();
  });
  var SEG = null;
  function segurarPegar(e, el, c, al) { soltarSeg(); SEG = {x: e.clientX, y: e.clientY, x1: e.clientX, y1: e.clientY, t: setTimeout(function () { if (!SEG) return; var s0 = SEG;
      window.__bwSegurando = true; SEL = c.id; $("veFaixas").querySelectorAll(".ve-clip").forEach(function (x) { x.classList.toggle("on", x.dataset.clip === c.id); }); desenharProp();
      arr = {tipo: al ? "al" + al : "mover", c: c, el: el, x0: s0.x1, y0: s0.y1 || s0.y, ini: c.ini, dur: c.dur, corte: c.corte || 0, legPal: c.leg ? JSON.parse(JSON.stringify(c.leg.pal)) : null, trOrig: c.trilha, moveu: false, segurou: true};
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (x) {} aviso("✋ Take pego — arraste para o lugar e solte."); }, 320)}; }
  /* 22/11 (dono: "jogo o take para cima/baixo e nada acontece"): depois de PEGAR o take segurando, o dedo que sobe/desce não pode virar rolagem
     da linha do tempo (o navegador cancelava o arraste) — touchmove com preventDefault só enquanto o take está pego */
  document.addEventListener("touchmove", function (e) { if ((arr && arr.c) || window.__bwSegurando) { if (e.cancelable) e.preventDefault(); } }, {passive: false, capture: true});
  function soltarSeg() { if (SEG) clearTimeout(SEG.t); SEG = null; window.__bwSegurando = false; }
  window.addEventListener("pointermove", function (e) { if (!SEG || arr) return; SEG.x1 = e.clientX; SEG.y1 = e.clientY; if (Math.hypot(e.clientX - SEG.x, e.clientY - SEG.y) > 8) soltarSeg(); }, true);
  window.addEventListener("pointercancel", function () { if (SEG && !arr) soltarSeg(); }, true);
  window.addEventListener("pointerup", function () { if (SEG && !arr) soltarSeg(); }, true);
  var ultimoXY = {x: 0, y: 0}; window.addEventListener("pointerup", function (e) { ultimoXY = {x: e.clientX, y: e.clientY}; }, true);
  window.addEventListener("pointerup", function () { if (SEG) { SEG = null; setTimeout(function () { window.__bwSegurando = false; }, 0); } if (!arr) return; var a = arr; arr = null; if (window.BWFerr) BWFerr.preso(false);
    if (a.dup) { if (!a.moveu) { P.clips = P.clips.filter(function (x) { return a.dup.indexOf(x.id) < 0; }); desenharTL(); } else setTimeout(function () { aviso("⧉ Duplicado (Alt + arrastar)"); }, 30); }
    dicaArr(null);
    if (a.tipo === "laco") { if (a.caixa) a.caixa.remove(); if (!a.moveu) { limparGrupo(); if (SEL) { SEL = null; desenharTL(); desenharProp(); } return; }
      GRUPO = a.ids || []; SEL = GRUPO.length ? GRUPO[0] : null; if (GRUPO.length < 2) GRUPO = []; desenharTL(); desenharProp();
      if (GRUPO.length > 1) aviso("▭ " + GRUPO.length + " takes escolhidos"); return; }
    if (a.tipo === "grupo") { if (a.moveu) { tudo(); marcarGrupo(); aviso("↔ " + a.itens.length + " takes movidos juntos."); } return; }
    if (a.tipo === "mover" && a.moveu && a.vert) { camadaNova(a.c, a.vert); tudo(); marcar(a.c.id); aviso((a.vert === "cima" ? "⬆" : "⬇") + " Camada nova: " + infoTr(a.c.trilha)[0] + "."); return; }
    if (a.tipo === "mover" && a.moveu && a.troca) { tudo(true); escolherSobre(a, ultimoXY); return; }
    if (a.tipo === "mover" && a.moveu && a.encosta) encostar(a);
    if (a.tipo === "trans") { if (!a.moveu) { if (a.c.trans) menuTrans(a.c, a.x0, a.y0); return; }   /* 03/12 (dono): tocar na emenda SEM transição não abre mais a lista — transição entra pela biblioteca (arrastar, ou agulha na emenda + tocar) */ tudo(); marcar(a.c.id); aviso("◧ Transição “" + TRANS[a.c.trans.tipo] + "” com " + String(a.c.trans.dur).replace(".", ",") + " s" + (a.tinha ? "." : " (Dissolver — toque no ◆ para trocar).")); return; }
    if (a.tipo !== "agulha" && a.tipo !== "mao" && (a.moveu || a.tipo === "trans")) tudo(); });
  /* ARRASTAR DA BIBLIOTECA (22/11): mídia, som, transição e efeito vão por arrasto até a linha do tempo (rato depois de 5 px; dedo depois de segurar
     ~0,22 s, senão é rolagem — regra 111). Mídia solta em cima de outro take = camada nova; transição solta num take/emenda; efeito solto num take. */
  var LD = null, LD_FIM = 0, LD_RAF = 0;
  function ldAlvo(x, y) { if (LD.fantasma) LD.fantasma.style.display = "none"; var el = document.elementFromPoint(x, y); if (LD.fantasma) LD.fantasma.style.display = "";
    if (!el || !el.closest) return null; var fx = $("veFaixas"), r = fx.getBoundingClientRect(), t = Math.max(0, (x - r.left) / PPS);
    var jt = el.closest("[data-junta]"), cl = el.closest("[data-clip]"), fa = el.closest("[data-trilha]");
    if (!fa && !cl && !jt) return null; return {clip: jt ? jt.dataset.junta : cl ? cl.dataset.clip : null, trilha: fa ? fa.dataset.trilha : null, t: t, el: jt || cl || fa}; }
  function ldMarca(a) { $("veFaixas").querySelectorAll(".ld-alvo").forEach(function (x) { x.classList.remove("ld-alvo"); }); if (a && a.el) a.el.classList.add("ld-alvo"); }
  function ldComecar() { var it = LD.it, r = it.getBoundingClientRect(), g = document.createElement("div"); g.className = "ve-fantasma"; g.textContent = (it.querySelector("span:not(.mini)") || it).textContent.trim().slice(0, 40); document.body.appendChild(g); LD.fantasma = g; LD.ativo = true; it.classList.add("arrastando");
    if (window.BWFerr) BWFerr.preso(true); ldMover(LD.x, LD.y);
    var laco = function () { if (!LD || !LD.ativo) return; var ro = $("veRolo"), rr = ro.getBoundingClientRect(); if (LD.y > rr.top - 30 && LD.y < rr.bottom + 30) { if (LD.x > rr.right - 40) ro.scrollLeft += 14; else if (LD.x < rr.left + 40 && LD.x > rr.left - 10) ro.scrollLeft -= 14; }
      /* página que rola (celular): dedo perto da borda de baixo/cima rola a página até a linha do tempo */
      var se = document.scrollingElement || document.documentElement; if (se.scrollHeight > innerHeight + 4) { var bx = innerHeight - LD.y, tp = LD.y; if (bx < 70) window.scrollBy(0, Math.round(8 + (70 - Math.max(0, bx)) * 0.45)); else if (tp < 70) window.scrollBy(0, -Math.round(8 + (70 - Math.max(0, tp)) * 0.45)); else { LD_RAF = requestAnimationFrame(laco); return; } ldMover(LD.x, LD.y); } LD_RAF = requestAnimationFrame(laco); }; LD_RAF = requestAnimationFrame(laco); }
  function ldMover(x, y) { LD.x = x; LD.y = y; if (!LD.ativo) return; LD.fantasma.style.left = (x + 12) + "px"; LD.fantasma.style.top = (y + 10) + "px"; var a = ldAlvo(x, y); LD.alvo = a; ldMarca(a);
    var k = LD.kind, txt = !a ? "solte na linha do tempo" : k === "t" ? (a.clip ? "◧ transição neste take" : "solte num take") : k === "e" ? (a.clip ? "✦ efeito neste take" : "solte num take") : k === "j" ? (a.clip ? "★ ajustes neste take" : "solte num take") : k === "d" ? (a.clip ? "▦ dividir este take" : "solte num take") : k === "k" ? (a.clip ? "🎞 pacote nesta camada" : "solte num take") : k === "l" ? "pôr aqui · " + fmtT(a.t) : (a.clip ? "＋ camada nova por cima" : "pôr aqui · " + fmtT(a.t));
    LD.fantasma.setAttribute("data-dica", txt); }
  async function ldSoltar() { var a = LD.alvo, k = LD.kind, key = LD.key; if (!a) return;
    if (k === "l") { var ne = addElemento(key, a.t); if (ne) marcar(ne.id); return; }
    if (k === "j") { var cj = a.clip ? P.clips.filter(function (x) { return x.id === a.clip; })[0] : null; if (!cj) { aviso("Solte o preset em cima de um take.", true); return; } ajpAplicar(cj, key); return; }
    if (k === "t" || k === "e" || k === "d" || k === "k" || k === "f") { var c = a.clip ? P.clips.filter(function (x) { return x.id === a.clip; })[0] : P.clips.filter(function (x) { return x.trilha === a.trilha && famDoClip(x) === "v"; }).sort(function (p, q) { return Math.abs(p.ini - a.t) - Math.abs(q.ini - a.t); })[0]; aplicarFx(c, k, key); return; }
    var m = k === "s" ? await porSom(+key) : MID[key]; if (!m) return; var f = m.tipo === "audio" ? "a" : "v", tr = a.trilha && fam(a.trilha) === f ? a.trilha : (f === "a" ? (m.som === "sfx" ? "a2" : "a1") : "v1");
    if (a.clip) { var sob = P.clips.filter(function (x) { return x.id === a.clip; })[0]; if (sob && fam(sob.trilha) === f) tr = sob.trilha; }
    var nova = addClip(m, tr, a.t); marcar(nova.id); aviso((nova.trilha !== tr ? "＋ Camada nova (" + infoTr(nova.trilha)[0] + "): " : "") + m.nome + " em " + fmtT(nova.ini) + "."); }
  function ldFim() { if (!LD) return; clearTimeout(LD.timer); cancelAnimationFrame(LD_RAF); if (LD.fantasma) LD.fantasma.remove(); LD.it.classList.remove("arrastando"); ldMarca(null); if (LD.ativo) { LD_FIM = Date.now(); if (window.BWFerr) BWFerr.preso(false); } LD = null; }
  $("veLib").addEventListener("pointerdown", function (e) { if (e.button > 0 || e.target.closest("button")) return; var it = e.target.closest("[data-mid],[data-arr],[data-som]"); if (!it) return;
    var kind = it.dataset.arr ? it.dataset.arr.charAt(0) : it.dataset.som != null ? "s" : "m", key = it.dataset.arr ? it.dataset.arr.slice(2) : it.dataset.som != null ? it.dataset.som : it.dataset.mid;
    LD = {it: it, kind: kind, key: key, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, ativo: false, toque: e.pointerType !== "mouse"};
    if (LD.toque) LD.timer = setTimeout(function () { if (LD && !LD.ativo) { ldComecar(); if (navigator.vibrate) navigator.vibrate(12); } }, 220); });
  window.addEventListener("pointermove", function (e) { if (!LD) return; if (!LD.ativo) { var dd = Math.hypot(e.clientX - LD.x0, e.clientY - LD.y0); if (LD.toque) { if (dd > 10) ldFim(); return; } if (dd > 5) { LD.x = e.clientX; LD.y = e.clientY; ldComecar(); } return; } ldMover(e.clientX, e.clientY); });
  document.addEventListener("touchmove", function (e) { if (LD && LD.ativo) e.preventDefault(); }, {passive: false});
  window.addEventListener("pointerup", function () { if (!LD) return; var vai = LD.ativo; if (vai) ldSoltar().catch(function (x) { console.warn("ldSoltar", x); }); ldFim(); });
  window.addEventListener("pointercancel", function () { if (LD) ldFim(); });
  $("veFaixas").addEventListener("contextmenu", function (e) { if (e.target.closest("[data-clip],[data-junta]") || !window.BWFerr) return; var fa = e.target.closest("[data-trilha]"); if (!fa) return; e.preventDefault();
    if (e.isTrusted && e.pointerType && e.pointerType !== "mouse") return;
    var tr = fa.dataset.trilha, t = Math.max(0, (e.clientX - $("veFaixas").getBoundingClientRect().left) / PPS), v = vaoEm(tr, t), nome = infoTr(tr)[0];
    BWFerr.menu(e.clientX, e.clientY, [
      {icone: trMuda(tr) ? "🔊" : "🔇", rot: trMuda(tr) ? "Voltar o som desta camada" : "Tirar o som desta camada", off: fam(tr) === "t", fn: function () { mutarTr(tr); }},
      {icone: trOculta(tr) ? "👁" : "🙈", rot: trOculta(tr) ? "Mostrar esta camada" : "Esconder esta camada", fn: function () { ocultarTr(tr); }},
      {icone: "⇤", rot: "Puxar o take para encostar no anterior", off: !v, fn: function () { fecharVao(tr, t, false); }},
      {icone: "⇇", rot: "Fechar o espaço e puxar todos os seguintes", off: !v || v.todos.length < 2, fn: function () { fecharVao(tr, t, true); }},
      {icone: "＋", rot: fam(tr) === "a" ? "Nova camada de som abaixo desta" : fam(tr) === "t" ? "Nova camada de texto (acima de tudo)" : "Nova camada de vídeo (acima de tudo)", fn: function () { camadaAbaixo(tr); }},
      {icone: "📋", rot: "Colar aqui", off: !COPIA, fn: function () { T = t; colar(); }}, "-",
      {icone: "🗑", rot: "Excluir esta camada", perigo: true, off: tr === "v1" && !trilhas().some(function (x) { return fam(x[0]) === "v" && x[0] !== "v1"; }), fn: function () { excluirCamada(tr); }}], String(nome || "CAMADA").toUpperCase()); });
  $("veFaixas").addEventListener("contextmenu", function (e) { var j = e.target.closest("[data-junta]"); if (!j) return; e.preventDefault(); e.stopPropagation(); var c = P.clips.filter(function (x) { return x.id === j.dataset.junta; })[0]; if (c) menuTrans(c, e.clientX, e.clientY); });
  $("veLib").addEventListener("dragstart", function (e) { e.preventDefault(); });   /* a miniatura (img) começava o arrastar NATIVO do navegador e engolia o nosso */
  // LÂMINA (C): uma linha mostra onde o corte vai cair
  function lamina(e) { var l = $("veLamina"); if (!l) return; var F = window.BWFerr ? BWFerr.atual() : "v", ec = e.target && e.target.closest && e.target.closest("[data-clip]");
    if (F !== "c" || !ec) { l.hidden = true; return; } var fx = $("veFaixas").getBoundingClientRect(), r = ec.getBoundingClientRect(); l.hidden = false; l.style.left = (e.clientX - fx.left) + "px"; l.style.top = (r.top - fx.top) + "px"; l.style.height = r.height + "px"; }
  /* Ctrl + rodinha = mais/menos tempo na tela (horizontal). Alt + rodinha EM CIMA DE UMA CAMADA = camada mais alta/mais baixa (até o mínimo) */
  function alturaDe(id, delta) { P.alt = P.alt || {}; var a = lim(Math.round(altTr(id) + delta), ALT_MIN, 160); if (a === altTr(id)) return; P.alt[id] = a; desenharTL(); guardar(); }
  function trilhaSob(e) { var el = document.elementFromPoint(e.clientX, e.clientY), f = el && el.closest && (el.closest("[data-trilha]") || el.closest("[data-rot]")); return f ? f.dataset.trilha || f.dataset.rot : null; }
  $("veRot").addEventListener("click", function (e) { var b = e.target.closest("[data-mute]"); if (b) { e.stopPropagation(); mutarTr(b.dataset.mute); return; } var o = e.target.closest("[data-olho]"); if (o) { e.stopPropagation(); ocultarTr(o.dataset.olho); } });
  [$("veRolo"), $("veRot")].forEach(function (alvo) { if (!alvo) return; alvo.addEventListener("wheel", function (e) {
    if (e.altKey && !e.ctrlKey) { var id = trilhaSob(e); if (!id) return; e.preventDefault(); alturaDe(id, e.deltaY < 0 ? 8 : -8); return; }
    if (e.ctrlKey) { e.preventDefault(); zoomEm(e.deltaY < 0 ? 1.25 : 0.8, e.clientX); } }, {passive: false}); });
  // PRÉVIA: V arrasta o clipe escolhido (ou o de cima) direto na tela; T cria um texto onde tocou; Z aproxima a linha do tempo
  /* 22/11 23:23 (dono: "alterar a proporção do take com os dedos: o APLICATIVO vem e vai, não só o take"): DOIS DEDOS na prévia = esticar/encolher e
     mover SÓ o take escolhido (texto: o tamanho da letra). A página não amplia (touch-action:none + gesture* no iPhone). */
  cv.addEventListener("pointerdown", function (e) { if (!ESCOLHENDO_PT) return; var c = P.clips.filter(function (x) { return x.id === ESCOLHENDO_PT; })[0]; if (!c) { ESCOLHENDO_PT = null; return; }
    e.stopImmediatePropagation(); e.preventDefault(); var sAlvo = document.querySelector("[data-rsalvo]"), alvo = P.clips.filter(function (x) { return x.id === ((sAlvo && sAlvo.value) || (c.rastro || {}).alvo); })[0] ||
      P.clips.filter(function (x) { return x !== c && (x.tipo === "video" || x.tipo === "imagem") && T >= x.ini && T < x.ini + x.dur; })[0], bx = alvo && caixaTake(alvo); ESCOLHENDO_PT = null;
    if (!bx) { aviso("Leve a agulha até um momento em que o take aparece e escolha de novo.", true); desenharProp(); return; }
    var cr = cv.getBoundingClientRect(), px = (e.clientX - cr.left) / cr.width * cv.width, py = (e.clientY - cr.top) / cr.height * cv.height, fx = (px - bx.x) / bx.w, fy = (py - bx.y) / bx.h;
    if (fx < 0 || fy < 0 || fx > 1 || fy > 1) { aviso("Toque DENTRO do take que o item vai seguir.", true); desenharProp(); return; }
    c.rastro = Object.assign({}, c.rastro || {}, {alvo: alvo.id, modo: "manual"}); rastrear(c, {t: alvo.tipo === "video" ? (alvo.corte || 0) + (T - alvo.ini) * vel(alvo) : 0, x: fx, y: fy}); }, true);
  /* 22/12 MÁSCARA NA PRÉVIA: um dedo/mouse move (ou puxa uma bolinha, ou gira pela de cima); dois dedos esticam e giram; mão livre sem contorno = desenhar.
     Toque curto NUNCA apaga a máscara (antes apagava: delete c.selm.pts). O botão ✓ MÁSCARA PRONTA sai do ajuste. */
  var SELG = null, SELPT = {};
  function selBotao() { var b = $("veSelOk"); if (!SELDES) { if (b) b.hidden = true; return; }
    if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "veSelOk"; b.className = "ve-bt pri"; b.textContent = "✓ MÁSCARA PRONTA"; b.style.cssText = "position:absolute;right:8px;top:8px;z-index:6;padding:8px 12px;border-radius:999px;background:#fff;color:#111;border:0;font-weight:800;box-shadow:0 4px 16px rgba(0,0,0,.45)";
      var pai = cv.parentNode; if (getComputedStyle(pai).position === "static") pai.style.position = "relative"; pai.appendChild(b); b.addEventListener("click", function (e) { e.stopPropagation(); selSair(); tudo(); }); }
    b.hidden = false; }
  function selEntrar(c) { SELDES = c.id; SELG = null; SELPT = {}; selBotao(); if (APP) { var fe = $("vaSheetOk"); if (fe) fe.click(); } }
  function selSair() { if (!SELDES) return; SELDES = null; SELG = null; SELPT = {}; selBotao(); }
  function selPonto(e) { var cr = cv.getBoundingClientRect(); return {x: (e.clientX - cr.left) / cr.width * cv.width, y: (e.clientY - cr.top) / cr.height * cv.height}; }
  cv.addEventListener("pointerdown", function (e) { if (!SELDES) return; var c = P.clips.filter(function (x) { return x.id === SELDES; })[0], g = c && !c.trava && (Object.keys(SELPT).length || selRebase(c), selGeo(c)); if (!g) return;
    e.stopImmediatePropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    var p = selPonto(e), s = c.selm; SELPT[e.pointerId] = p; var ids = Object.keys(SELPT);
    if (ids.length === 2 && selTem(c)) { var q1 = SELPT[ids[0]], q2 = SELPT[ids[1]]; SELG = {tipo: "pinca", c: c, d0: Math.max(8, Math.hypot(q2.x - q1.x, q2.y - q1.y)), a0: Math.atan2(q2.y - q1.y, q2.x - q1.x), w0: selVal(g.c, "w"), h0: selVal(g.c, "h"), r0: selVal(g.c, "rot")}; return; }
    if (ids.length > 1) return;
    if (s.forma === "livre" && !selTem(c)) { var tk = g.Mt.inverse().transformPoint(p); SELG = {tipo: "desenho", c: c, id: e.pointerId, pts: [[tk.x / g.bx.w, tk.y / g.bx.h]], Mi: g.Mt.inverse(), bx: g.bx}; return; }
    var raio = (e.pointerType === "mouse" ? 14 : 26) * g.u, al = null, dmin = raio; g.als.forEach(function (q) { var d = Math.hypot(q.x - p.x, q.y - p.y); if (d < dmin) { dmin = d; al = q.h; } });
    var ctr = g.Mm.transformPoint({x: 0, y: 0});
    if (al === "giro") SELG = {tipo: "giro", c: c, ctr: ctr, base: (g.c.giro || 0) * (g.c.fh !== g.c.fv ? -1 : 1), vira: g.c.fh !== g.c.fv ? -1 : 1, lado: g.lado};
    else if (al) SELG = {tipo: "alca", c: c, h: al, Mi: g.Mm.inverse(), bx: g.bx};
    else SELG = {tipo: "mover", c: c, Mi: g.Mt.inverse(), p0: g.Mt.inverse().transformPoint(p), cx0: selVal(g.base, "cx"), cy0: selVal(g.base, "cy"), bx: g.bx, andou: false};   /* base = sem o rastreio (senão o caminho do ponto era somado duas vezes) */
  }, true);
  window.addEventListener("pointermove", function (e) { if (!SELG || !SELPT[e.pointerId]) return; e.stopImmediatePropagation(); var p = selPonto(e), G = SELG, c = G.c; SELPT[e.pointerId] = p;
    if (G.tipo === "pinca") { var ids = Object.keys(SELPT); if (ids.length < 2) return; var q1 = SELPT[ids[0]], q2 = SELPT[ids[1]], k = Math.hypot(q2.x - q1.x, q2.y - q1.y) / G.d0, da = (Math.atan2(q2.y - q1.y, q2.x - q1.x) - G.a0) * 180 / Math.PI;
      selPor(c, "w", lim(G.w0 * k, 3, 300)); selPor(c, "h", lim(G.h0 * k, 3, 300)); if (Math.abs(da) > 4 || G.girou) { G.girou = true; selPor(c, "rot", selAng(G.r0 + da)); } }
    else if (G.tipo === "desenho") { var tk = G.Mi.transformPoint(p), q = [lim(tk.x / G.bx.w, -0.2, 1.2), lim(tk.y / G.bx.h, -0.2, 1.2)], u = G.pts[G.pts.length - 1]; if (Math.hypot(q[0] - u[0], q[1] - u[1]) > 0.006) G.pts.push(q);
      if (G.pts.length > 2) { c.selm.pts = G.pts.map(function (z) { return z.slice(); }); delete c.selm.cx; selConv(c.selm); } }
    else if (G.tipo === "mover") { var t2 = G.Mi.transformPoint(p), ddx = (t2.x - G.p0.x) / G.bx.w * 100, ddy = (t2.y - G.p0.y) / G.bx.h * 100; if (!G.andou && Math.hypot(t2.x - G.p0.x, t2.y - G.p0.y) < 3) return; G.andou = true;
      selPor(c, "cx", lim(G.cx0 + ddx, -30, 130)); selPor(c, "cy", lim(G.cy0 + ddy, -30, 130)); }
    else if (G.tipo === "alca") { var l = G.Mi.transformPoint(p); if (/e|w/.test(G.h) && c.selm.forma !== "espelho") selPor(c, "w", lim(Math.abs(l.x) * 2 / G.bx.w * 100, 3, 300)); if (/n|s/.test(G.h)) selPor(c, "h", lim(Math.abs(l.y) * 2 / G.bx.h * 100, 3, 300)); }
    else if (G.tipo === "giro") { var an = (Math.atan2(p.y - G.ctr.y, p.x - G.ctr.x) * 180 / Math.PI - 90 * G.lado) * G.vira - G.base; selPor(c, "rot", selAng(an)); }
    desenhar(); }, true);
  function selAng(a) { a = ((a + 180) % 360 + 360) % 360 - 180; var m = Math.round(a / 45) * 45; return Math.abs(a - m) < 3 ? (m === -180 ? 180 : m) : Math.round(a); }
  function selSoltar(e) { if (!SELPT[e.pointerId]) return; delete SELPT[e.pointerId]; var G = SELG; if (!G) return; e.stopImmediatePropagation();
    if (G.tipo === "desenho") { SELG = null; if (G.pts.length < 8 || !selTem(G.c)) { delete G.c.selm.pts; delete G.c.selm.cx; desenhar(); aviso("Contorne o objeto arrastando o dedo em volta dele.", true); return; } G.c.selm.modo = G.c.selm.modo || "so"; tudo(); aviso("✓ Área marcada. Arraste para mover ou toque em ✓ MÁSCARA PRONTA."); return; }
    if (Object.keys(SELPT).length) { if (G.tipo === "pinca") SELG = {tipo: "nada", c: G.c}; return; }
    SELG = null; if (G.tipo === "mover" && !G.andou) return; if (G.tipo !== "nada" || true) tudo(); }
  window.addEventListener("pointerup", selSoltar, true); window.addEventListener("pointercancel", selSoltar, true);
  var DEDOS = {}; cv.style.touchAction = "none";
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (ev) { cv.addEventListener(ev, function (e) { e.preventDefault(); }, {passive: false}); });
  function pinca() { var ids = Object.keys(DEDOS); if (ids.length < 2) return null; var a = DEDOS[ids[0]], b = DEDOS[ids[1]]; return {d: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, an: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI}; }
  cv.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") return; if (travado(sel())) return; DEDOS[e.pointerId] = {x: e.clientX, y: e.clientY};
    if (Object.keys(DEDOS).length !== 2) return; e.stopImmediatePropagation(); e.preventDefault();
    var c = (arr && arr.c) || sel(); if (!c || c.tipo === "audio") { arr = null; return; } var pz = pinca();
    if (arr && arr.tipo === "palco" && arr.moveu) { posPor(c, "x", arr.px); posPor(c, "y", arr.py); } var ckz = comKf(c, T);
    arr = {tipo: "pinca", c: c, d0: pz.d, mx: pz.mx, my: pz.my, esc0: ckz.esc || 100, tam0: c.tam || 8, px: ckz.x || 0, py: ckz.y || 0, an0: pz.an, g0: c.giro || 0, girando: false, moveu: false}; }, true);
  window.addEventListener("pointermove", function (e) { if (!DEDOS[e.pointerId]) return; DEDOS[e.pointerId] = {x: e.clientX, y: e.clientY};
    if (!arr || arr.tipo !== "pinca") return; e.stopImmediatePropagation(); var pz = pinca(); if (!pz) return; var k = pz.d / arr.d0, c = arr.c, cr = cv.getBoundingClientRect(); arr.moveu = true;
    if (c.tipo === "texto") c.tam = Math.round(lim(arr.tam0 * k, 1, 60) * 10) / 10; else posPor(c, "esc", Math.round(lim(arr.esc0 * k, 5, 800)));
    posPor(c, "x", Math.round(lim(arr.px + (pz.mx - arr.mx) / cr.width * 100, -150, 150))); posPor(c, "y", Math.round(lim(arr.py + (pz.my - arr.my) / cr.height * 100, -150, 150)));
    /* 28/11: girar com os dois dedos (só vídeo e foto; encaixa em 0/90/180 a ±4°) */
    if ((c.tipo === "video" || c.tipo === "imagem") && window.BWGirar) { var dA = pz.an - arr.an0; dA = ((dA % 360) + 540) % 360 - 180; if (!arr.girando && Math.abs(dA) > 8) arr.girando = true;
      if (arr.girando) { var rg = BWGirar.norm(arr.g0 + dA), qg = Math.round(rg / 90) * 90; if (Math.abs(rg - qg) <= 4) rg = BWGirar.norm(qg); c.giro = rg; } }
    if (!TOCANDO) desenhar(); }, true);
  function fimDedo(e) { if (!DEDOS[e.pointerId]) return; delete DEDOS[e.pointerId]; if (arr && arr.tipo === "pinca") { var a = arr; arr = null; if (a.moveu) { tudo(); aviso(a.c.tipo === "texto" ? "Tamanho do texto: " + a.c.tam : "Tamanho do take: " + a.c.esc + "%" + (a.girando ? " · giro " + String(a.c.giro || 0).replace(".", ",") + "°" : "")); desenharProp(); } } }
  window.addEventListener("pointerup", fimDedo, true); window.addEventListener("pointercancel", fimDedo, true);
  cv.addEventListener("pointerdown", function (e) { if (e.button === 2) return; if (travado(sel())) { avisoTrava(); return; } var F = window.BWFerr ? BWFerr.atual() : "v", cr = cv.getBoundingClientRect(), fx = (e.clientX - cr.left) / cr.width, fy = (e.clientY - cr.top) / cr.height;
    if (PEGAR_CK) { e.preventDefault(); pegarCor(fx, fy); return; }
    if ((F === "h" || e.button === 1) && ZP.z !== 1) { arr = {tipo: "pan", x0: e.clientX, y0: e.clientY, zx: ZP.x, zy: ZP.y}; e.preventDefault(); return; }
    if (F === "t") { addTexto({x: Math.round((fx - 0.5) * 100), y: Math.round((fy - 0.5) * 100)}); BWFerr.trocar("v"); aviso("T Texto criado onde você tocou — escreva em AJUSTES."); return; }
    if (F !== "v") return;
    var ativos = P.clips.filter(function (c) { return c.tipo !== "audio" && T >= c.ini && T < c.ini + c.dur; }), pesoTr = function (id) { return (fam(id) === "t" ? 1000 : 0) + numTr(id); };
    var c = sel(); if (!c || ativos.indexOf(c) < 0) { c = ativos.sort(function (a, b) { return pesoTr(b.trilha) - pesoTr(a.trilha); })[0]; if (c) { SEL = c.id; desenharTL(); desenharProp(); } }
    var ckp = c ? comKf(c, T) : null; arr = {tipo: "palco", c: c || null, x0: e.clientX, y0: e.clientY, px: ckp ? ckp.x || 0 : 0, py: ckp ? ckp.y || 0 : 0, moveu: false}; e.preventDefault(); });
  /* 22/11 (dono): clicar na prévia NÃO abre mais o menu — as opções ficam nos ⋯ discretos no alto da prévia (o botão direito continua) */
  (function () { var tela = cv.parentElement; if (!tela || $("veOpcP")) return; var b = document.createElement("button"); b.type = "button"; b.id = "veOpcP"; b.className = "ve-opcp"; b.title = "Opções da prévia"; b.setAttribute("aria-label", "Opções da prévia"); b.textContent = "⋯";
    b.addEventListener("pointerdown", function (e) { e.stopPropagation(); }); b.onclick = function (e) { e.stopPropagation(); var r = b.getBoundingClientRect(); BWFerr._acabouSegurar = 0; menuPrevia(Math.max(8, r.right - 250), r.bottom + 6); }; tela.appendChild(b); })();
  cv.addEventListener("contextmenu", function (e) { e.preventDefault(); menuPrevia(e.clientX, e.clientY); });

  /* ZOOM DA PRÉVIA (22/11): rodinha em cima da prévia aproxima/afasta no ponto do mouse; com zoom, a mão (H, Espaço ou botão do meio) arrasta;
     só muda a VISTA (o vídeo exportado não muda). Duplo clique no selo volta a 100%. */
  var ZP = {z: 1, x: 0, y: 0};
  function aplicarZP() { if (ZP.z === 1) { ZP.x = ZP.y = 0; cv.style.transform = ""; } else { cv.style.transformOrigin = "0 0"; cv.style.transform = "translate(" + ZP.x.toFixed(1) + "px," + ZP.y.toFixed(1) + "px) scale(" + ZP.z + ")"; }
    var b = $("veZoomP"); if (!b) { var tela = cv.parentElement; if (!tela) return; b = document.createElement("button"); b.type = "button"; b.id = "veZoomP"; b.className = "ve-zoomp"; b.title = "Zoom da prévia — toque para voltar a 100%"; b.setAttribute("aria-label", "Voltar o zoom da prévia a 100%"); b.onclick = function () { zoomPrevia(0); }; tela.appendChild(b); }
    b.textContent = "🔍 " + Math.round(ZP.z * 100) + "%  ✕"; b.hidden = ZP.z === 1; }
  function limitarZP() { var r = cv.getBoundingClientRect(), w = r.width / ZP.z, h = r.height / ZP.z;
    if (ZP.z < 1) { ZP.x = w * (1 - ZP.z) / 2; ZP.y = h * (1 - ZP.z) / 2; } else { ZP.x = lim(ZP.x, w * (1 - ZP.z), 0); ZP.y = lim(ZP.y, h * (1 - ZP.z), 0); } }
  function zoomPrevia(novo, cxp, cyp) { var r = cv.getBoundingClientRect(), L = r.left - ZP.x, Tp = r.top - ZP.y, w = r.width / ZP.z, h = r.height / ZP.z;
    novo = novo ? lim(novo, 0.5, 8) : 1; if (cxp == null) { cxp = L + w / 2; cyp = Tp + h / 2; }
    var px = cxp - L, py = cyp - Tp, ux = (px - ZP.x) / ZP.z, uy = (py - ZP.y) / ZP.z; ZP.x = px - ux * novo; ZP.y = py - uy * novo; ZP.z = Math.round(novo * 100) / 100; limitarZP(); aplicarZP(); }
  (cv.parentElement || cv).addEventListener("wheel", function (e) { if (e.ctrlKey || e.altKey) return; e.preventDefault(); zoomPrevia(ZP.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, {passive: false});
  addEventListener("resize", function () { if (ZP.z !== 1) { limitarZP(); aplicarZP(); } });
  function salvarQuadro() { tamanhoReal(true); cv.toBlob(function (bl) { tamanhoReal(false); if (!bl) return; var a = document.createElement("a"), u = URL.createObjectURL(bl); a.href = u; a.download = (P.nome || "video").replace(/[^\w\-]+/g, "-") + "-quadro-" + fmtT(T).replace(/[^\d]/g, "") + ".png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); aviso("🖼 Quadro salvo como imagem (PNG)."); }, "image/png"); }
  function menuPrevia(x, y) { if (!window.BWFerr) return; if (Date.now() - (BWFerr._acabouSegurar || 0) < 900) return; var c = sel(), vis = c && c.tipo !== "audio" && T >= c.ini && T < c.ini + c.dur;
    var it = [{tit: "VISTA (não muda o vídeo)"}, {icone: "＋", rot: "Aproximar", tecla: "Rodinha ↑", fn: function () { zoomPrevia(ZP.z * 1.5); }}, {icone: "－", rot: "Afastar", tecla: "Rodinha ↓", fn: function () { zoomPrevia(ZP.z / 1.5); }},
      {icone: "⤢", rot: "Ajustar à tela (100%)", off: ZP.z === 1, fn: function () { zoomPrevia(0); }}, {icone: "🔍", rot: "Zoom", sub: [2, 4, 8].map(function (z) { return {rot: z * 100 + "%" + (ZP.z === z ? "  ✓" : ""), fn: function () { zoomPrevia(z); }}; })}, "-",
      {icone: TOCANDO ? "⏸" : "▶", rot: TOCANDO ? "Pausar" : "Tocar", tecla: "Espaço", fn: function () { $("vePlay").click(); }}, {icone: "🖼", rot: "Salvar este quadro como imagem", fn: salvarQuadro}, "-",
      {icone: "⭐", rot: "Meus padrões (som e export)", fn: function () { abrirPadroes(); }},
      {icone: "🩺", rot: window.VEDiag && VEDiag.ativo() ? "Parar diagnóstico e enviar" : "Gravar diagnóstico (travou?)", fn: function () { if (!window.VEDiag) return; if (VEDiag.ativo()) VEDiag.parar(); else VEDiag.iniciar(); }}, "-",
      {tit: "TELA"}, {icone: "⛶", rot: "Tela grande (esconde os painéis)", fn: function () { $("veCheia").click(); }},
      {icone: "🗗", rot: "Desafixar: prévia numa janela solta", fn: function () { $("veSegunda").click(); }}, {icone: "🖥", rot: "Prévia no segundo monitor", fn: function () { $("veSegunda").click(); }},
      {icone: "⛶", rot: "Tela cheia (monitor inteiro)", fn: function () { var el = cv.parentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (el && el.requestFullscreen) el.requestFullscreen().catch(function () {}); }},
      {icone: "📱", rot: "Controle pelo celular", fn: function () { var b = $("veCelular"); if (b) b.click(); }}];
    if (vis) it = it.concat(["-", {tit: "TAKE ESCOLHIDO"}, {icone: "⊕", rot: "Centralizar", fn: function () { c.x = 0; c.y = 0; tudo(); }}, {icone: "▣", rot: "Tamanho original (100%)", fn: function () { c.esc = 100; c.x = 0; c.y = 0; tudo(); }}]);
    BWFerr.menu(x, y, it, "PRÉVIA"); }

  /* ---------- FERRAMENTAS E ATALHOS (estilo Premiere/CapCut) ---------- */
  if (window.BWFerr) {
    var I = BWFerr.ICONES;
    BWFerr.barra({ el: $("veFerr"), alvos: [$("veRolo"), cv], atual: "v", ferramentas: [
      {id: "v", tecla: "V", nome: "Seleção", icone: I.v, dica: "move, apara e escolhe clipes; na prévia arrasta o clipe"},
      {id: "c", tecla: "C", nome: "Lâmina", icone: I.c, dica: "clique no clipe para cortar ali (Shift = todas as camadas)"},
      {id: "h", tecla: "H", nome: "Mão", icone: I.h, dica: "arrasta a linha do tempo"},
      {id: "z", tecla: "Z", nome: "Zoom", icone: I.z, dica: "clique aproxima, Alt + clique afasta"},
      {id: "t", tecla: "T", nome: "Texto", icone: I.t, dica: "clique na prévia ou na linha do tempo para criar um texto"}],
      aoTrocar: function (id) { var l = $("veLamina"); if (l && id !== "c") l.hidden = true; } });
    var passoQ = 1 / 30;
    BWFerr.atalhos({
      "espaco, k": function () { $("vePlay").click(); }, "l": function () { ritmo(!TOCANDO || RITMO < 0 ? 1 : Math.min(8, RITMO * 2)); }, "j": function () { ritmo(TOCANDO && RITMO < 0 ? Math.max(-8, RITMO * 2) : -1); },
      "ctrl+shift+k": function () { return dividirTudo(); }, "a": function () { return daAgulha(1); }, "shift+a": function () { return daAgulha(-1); },
      "i": function () { return marcarES("e"); }, "o": function () { return marcarES("s"); }, "shift+i": function () { if (P.entra == null) return false; irPara(P.entra); }, "shift+o": function () { if (P.sai == null) return false; irPara(P.sai); }, "ctrl+shift+x": function () { limparES(); },
      "m": function () { return marcador(); }, "shift+m": function () { return irMarcador(1); }, "ctrl+shift+m": function () { return irMarcador(-1); },
      "virgula": function () { return porUltima(true); }, "ponto": function () { return porUltima(false); },
      "ctrl+l": function () { var c = sel(); if (!c || c.tipo !== "video") { aviso("Escolha um take de vídeo para separar o som", true); return; } extrairAudio(c); },
      "g": function () { return ganhoPedir(); }, "ctrl+alt+v": function () { return colarAtrib.apply(this, arguments); },
      "arrowleft": function () { irPara(T - passoQ); }, "arrowright": function () { irPara(T + passoQ); }, "shift+arrowleft": function () { irPara(T - 1); }, "shift+arrowright": function () { irPara(T + 1); },
      "home": function () { irPara(0); $("veRolo").scrollLeft = 0; }, "end": function () { irPara(total()); },
      "delete": function () { if (!SEL && !GRUPO.length) return false; apagar(true); }, "shift+delete": function () { if (!SEL) return false; apagar(false); },   /* 17/12 dono: apagar fecha o espaço em todos os aparelhos; Shift+Delete mantém */
      "ctrl+k": function () { return dividir.apply(this, arguments); }, "ctrl+z": desfazer, "ctrl+shift+z, ctrl+y": refazer, "ctrl+c": function () { return copiar(); }, "ctrl+v": function () { return colar.apply(this, arguments); }, "ctrl+shift+c": function () { return copiarAtrib(); }, "ctrl+shift+v": function () { return colarAtrib(); },
      "q": function () { aparar("ini"); }, "w": function () { aparar("fim"); }, "shift+e": function () { return ligarDesligar(); }, "ctrl+shift+l": function () { return travar(); },
      "ctrl+shift+/, ctrl+shift+d": function () { return duplicar.apply(this, arguments); }, "ctrl+d": function () { var c = sel(); if (!c || c.tipo === "audio" || c.tipo === "texto") return false; c.trans = {tipo: "dissolver", dur: 0.6}; tudo(); aviso("Ctrl+D: transição Dissolver no início do clipe" + (anteriorDe(c) ? "." : " (encoste-o no fim de outro clipe).")); },
      "=, shift+=, ctrl+=": function () { zoomEm(1.4); }, "-, ctrl+-": function () { zoomEm(1 / 1.4); }, "\\": encaixarTudo,
      "ctrl+s": function () { guardar(); aviso("✓ Salvo neste aparelho (o editor também salva sozinho)."); }, "ctrl+m, ctrl+e": exportar, "ctrl+i": function () { abrirImportar(); },
      "ctrl+a": function () { if (!P.clips.length) return false; GRUPO = P.clips.map(function (x) { return x.id; }); SEL = GRUPO[0]; if (GRUPO.length < 2) GRUPO = []; desenharTL(); desenharProp(); aviso("▭ Todos os takes escolhidos (" + P.clips.length + ")."); },
      "escape": function () { if (!SEL && !GRUPO.length) return false; limparGrupo(); SEL = null; desenharTL(); desenharProp(); }
    });
    BWFerr.ajuda("ATALHOS DO EDITOR DE VÍDEO", [["#", "TOCAR E NAVEGAR"], ["Espaço / K", "tocar / pausar"], ["L", "tocar — de novo: 2×, 4×, 8×"], ["J", "tocar para trás"], ["I / O", "marcar entrada / saída — EXPORTAR grava só esse trecho (Ctrl+Shift+X limpa)"], ["M", "marcador na agulha (Shift+M próximo)"], ["← / →", "um quadro para trás / frente"], ["Shift+← / Shift+→", "1 segundo"], ["Home / End", "início / fim"],
      ["#", "EDITAR"], ["Ctrl+K", "cortar na agulha (o clipe escolhido, ou tudo o que está na agulha)"], ["Delete", "apagar o clipe e fechar o espaço"], ["Shift+Delete", "apagar e manter o espaço vazio"], ["Ctrl+C / Ctrl+V", "copiar / colar na agulha"], ["Ctrl+Shift+C / Ctrl+Shift+V", "copiar os AJUSTES de um take / colar em outro"], ["Ctrl+Shift+K", "cortar TODAS as camadas na agulha"], ["A / Shift+A", "escolher tudo da agulha para a frente / para trás"], ["Alt + arrastar", "duplicar o take (vídeo, foto, texto, som)"], [", / .", "inserir / sobrepor a última mídia na agulha"], ["G", "ganho de áudio em dB"], ["Ctrl+L", "separar o som do vídeo"], ["Ctrl+Alt+V", "colar ajustes"], ["Q / W", "cortar o começo / o fim do take até a agulha"], ["Shift+E", "desativar / ativar o take"],
      ["Ctrl+Shift+D", "duplicar"], ["Ctrl+D", "transição Dissolver no clipe"], ["Ctrl+Z", "desfazer"], ["Ctrl+Shift+Z / Ctrl+Y", "refazer"], ["Botão direito", "opções do clipe (no celular: ⋯ MAIS)"],
      ["#", "LINHA DO TEMPO E ARQUIVO"], ["= / -", "aproximar / afastar"], ["\\", "caber o vídeo inteiro"], ["Ctrl+roda do mouse", "zoom onde está o mouse"], ["Ctrl+I", "importar mídia"], ["Ctrl+S", "salvar"], ["Ctrl+M", "exportar o vídeo"], ["?", "esta lista"]]);
    // MENU DO CLIPE (botão direito / segurar o dedo)
    MENU_CLIP = function (el) { var c = P.clips.filter(function (x) { return x.id === el.dataset.clip; })[0]; if (!c) return [];
      if (SEL !== c.id) { SEL = c.id; desenharTL(); desenharProp(); }
      if (c.trava) return {titulo: "🔒 TAKE TRANCADO", itens: [{icone: "🔓", rot: "Destrancar o take", fn: travar}, {icone: c.off ? "👁" : "🙈", rot: c.off ? "Mostrar o take" : "Esconder o take", tecla: "Shift+E", fn: function () { c.off = c.off ? 0 : 1; tudo(); }}]};
      var gr = grupo(), alvoD = gr.indexOf(c) >= 0 ? gr : [c], durAtual = String(Math.round(c.dur * 10) / 10).replace(".", ",");
      var vis = c.tipo !== "audio" && c.tipo !== "texto", itens = [
        {icone: "✂", rot: "Dividir na agulha", tecla: "Ctrl+K", off: !(T > c.ini + 0.05 && T < c.ini + c.dur - 0.05), fn: function () { return dividir.apply(this, arguments); }},
        {icone: "⧉", rot: "Duplicar", tecla: "Ctrl+Shift+D", fn: function () { return duplicar.apply(this, arguments); }}, {icone: "⎘", rot: "Copiar", tecla: "Ctrl+C", fn: copiar}, {icone: "📋", rot: "Colar na agulha", tecla: "Ctrl+V", off: !COPIA, fn: function () { return colar.apply(this, arguments); }}];
      if (c.tipo === "video" || c.tipo === "imagem") { var gV = function (fn) { return function () { alvoD.filter(function (q) { return q.tipo === "video" || q.tipo === "imagem"; }).forEach(fn); desenhar(); guardar(); gravarHist(); desenharProp(); }; };
        itens.push({icone: "⟳", rot: "Girar", sub: [{rot: "⟳ 90° horário", fn: gV(function (q) { q.giro = BWGirar.norm(Math.round((q.giro || 0) / 90) * 90 + 90); })}, {rot: "⟲ 90° anti-horário", fn: gV(function (q) { q.giro = BWGirar.norm(Math.round((q.giro || 0) / 90) * 90 - 90); })},
          {rot: "↻ 180°", fn: gV(function (q) { q.giro = BWGirar.norm((q.giro || 0) + 180); })}, {rot: "⇋ Espelhar", fn: gV(function (q) { q.fh = !q.fh; })}, {rot: "⇅ Virar de cabeça para baixo", fn: gV(function (q) { q.fv = !q.fv; })},
          {rot: "↺ Sem giro", fn: gV(function (q) { delete q.giro; delete q.fh; delete q.fv; })}]}); }
      if (c.tipo === "video" && temSom(c)) itens.push({icone: "🎵", rot: "Extrair o áudio", fn: function () { extrairAudio(c); }});
      itens.push({icone: "⏱", rot: (alvoD.length > 1 ? "Duração de cada um (" + alvoD.length + " takes)" : "Duração (" + durAtual + " s)"), sub: [1, 2, 3, 4, 5, 8].map(function (sg) { return {rot: sg + " s" + (alvoD.length > 1 ? " — em sequência" : "") + (alvoD.length === 1 && Math.abs(c.dur - sg) < 0.05 ? "  ✓" : ""), fn: function () { duracaoTakes(alvoD, sg); }}; }).concat([{rot: "Outra duração…", fn: function () { pedirDuracao(alvoD); }}])});
      itens.push({icone: "⇤", rot: "Cortar o começo até a agulha", tecla: "Q", off: !(T > c.ini + 0.05 && T < c.ini + c.dur - 0.05), fn: function () { aparar("ini"); }}, {icone: "⇥", rot: "Cortar o fim na agulha", tecla: "W", off: !(T > c.ini + 0.05 && T < c.ini + c.dur - 0.05), fn: function () { aparar("fim"); }},
        "-", {icone: "🎚", rot: "Copiar ajustes", tecla: "Ctrl+Shift+C", fn: copiarAtrib}, {icone: "🖌", rot: "Colar ajustes", tecla: "Ctrl+Shift+V", off: !ATRIB || ATRIB.id === c.id, fn: function () { return colarAtrib.apply(this, arguments); }},
        {icone: c.off ? "👁" : "🙈", rot: c.off ? "Mostrar o take" : "Esconder o take", tecla: "Shift+E", fn: ligarDesligar}, {icone: "🔒", rot: "Trancar o take", tecla: "Ctrl+Shift+L", fn: travar},
        {icone: "⟲", rot: "Remover atributos" + (alvoD.length > 1 ? " (" + alvoD.length + " takes)" : ""), off: !alvoD.some(temAtrib), fn: function () { removerAtrib(alvoD); }});
      if (temImg(c) && window.BWCor) itens.push({icone: "🎨", rot: "Cor", sub: [{rot: "Original" + (!BWCor.ativo(c.grade) ? "  ✓" : ""), fn: function () { delete c.grade; c.look = ""; tudo(); }}].concat(Object.keys(BWCor.LOOKS).map(function (k) { return {rot: BWCor.LOOKS[k].nome + (c.look === k && BWCor.ativo(c.grade) ? "  ✓" : ""), fn: function () { c.grade = JSON.parse(JSON.stringify(BWCor.LOOKS[k].g)); c.look = k; tudo(); }}; }))
        .concat([{rot: "⇉ Aplicar esta cor em todos os takes", off: !BWCor.ativo(c.grade), fn: function () { corEmTodos(c); }}, {rot: "Abrir os ajustes de cor…", fn: function () { abrirGrupo("ve-cor"); }}])});
      if (temSom(c)) { var vv = c.vol == null ? 100 : c.vol; itens.push({icone: "🔊", rot: "Som do take", sub: [
        {rot: vv === 0 ? "Devolver o som (100%)" : "Silenciar", fn: function () { c.vol = vv === 0 ? 100 : 0; tudo(); }},
        {rot: "Volume 50%" + (vv === 50 ? "  ✓" : ""), fn: function () { c.vol = 50; tudo(); }}, {rot: "Volume 100%" + (vv === 100 ? "  ✓" : ""), fn: function () { c.vol = 100; tudo(); }}, {rot: "Volume 150%" + (vv === 150 ? "  ✓" : ""), fn: function () { c.vol = 150; tudo(); }},
        {rot: "Entrada suave 0,5 s" + (c.fin >= 0.5 ? "  ✓" : ""), fn: function () { c.fin = c.fin >= 0.5 ? 0 : 0.5; tudo(); }}, {rot: "Saída suave 0,5 s" + (c.fout >= 0.5 ? "  ✓" : ""), fn: function () { c.fout = c.fout >= 0.5 ? 0 : 0.5; tudo(); }},
        {rot: "🔊 Normalizar volume" + (c.normG ? "  ✓" : ""), fn: function () { normalizar(c); }}, {rot: "✂ Tirar pausas…", fn: function () { abrirPausas(c); }}, {rot: "✍ Cortar pelo texto…", fn: function () { abrirTexto(c); }}, {rot: "Reduzir ruído" + (c.ruido ? "  ✓" : ""), fn: function () { c.ruido = c.ruido ? 0 : 5; tudo(); }}, {rot: "Realçar voz" + (c.voz ? "  ✓" : ""), fn: function () { c.voz = c.voz ? 0 : 1; tudo(); }}]
        .concat(c.tipo === "video" ? [{rot: "🎵 Extrair áudio", fn: function () { extrairAudio(c); }}] : []).concat([{rot: "Abrir os ajustes de som…", fn: abrirSom}])}); }
      if (c.tipo === "elemento") itens.push({icone: "⚡", rot: RC[c.id] ? "Tirar o render (voltar ao vivo)" : "Renderizar este item (play leve)", fn: function () { rcAlternar(c); }}, {icone: "⚡", rot: "Renderizar todos os motions e elementos", fn: rcTodos}); if (c.tipo === "elemento" && !CEL) itens.push({icone: "⇄", rot: "Renderizar e substituir por vídeo", fn: function () { rcSubstituir(c); }});
      if (c.orig) itens.push({icone: "↺", rot: "Restaurar o item original (editável)", fn: function () { rcRestaurar(c); }});
      itens.push("-");
      if (c.tipo !== "texto") itens.push({icone: "⇄", rot: "Substituir mídia…", fn: function () { substituir(c); }});
      if (c.tipo === "video" || c.tipo === "audio") itens.push({icone: "⏩", rot: "Velocidade (" + String(vel(c)).replace(".", ",") + "×)", sub: VELS.map(function (v) { return {rot: String(v).replace(".", ",") + "×" + (v === vel(c) ? "  ✓" : ""), fn: function () { mudarVel(c, v); }}; })});
      if (c.tipo === "video") itens.push({icone: "❄", rot: "Congelar quadro na agulha", fn: congelar}, {icone: "⇄", rot: c.inv ? "Tirar o reverso" : "Tocar ao contrário (reverso)", fn: inverter});
      if (vis) { itens.push({icone: "◧", rot: "Transição de entrada (ver as prévias)", fn: function () { transPrevia(c); }});
        itens.push({icone: "✦", rot: "Efeito", sub: [{rot: "Nenhum", fn: function () { c.efeito = ""; tudo(); }}].concat(Object.keys(EFEITOS).map(function (k) { return {rot: EFEITOS[k] + (c.efeito === k ? "  ✓" : ""), fn: function () { c.efeito = k; if (c.efInt == null) c.efInt = 85; tudo(); }}; }))});
        if (c.trilha === "v1" || c.trilha === "v2") itens.push({icone: c.trilha === "v1" ? "⬆" : "⬇", rot: c.trilha === "v1" ? "Levar para SOBREPOSIÇÃO" : "Levar para VÍDEO", fn: function () { c.trilha = c.trilha === "v1" ? "v2" : "v1"; tudo(); }}); }
      itens.push("-", {icone: "🗑", rot: "Apagar", tecla: "Delete", perigo: true, fn: function () { apagar(true); }}, {icone: "▭", rot: "Apagar e manter o espaço", tecla: "Shift+Delete", perigo: true, fn: function () { apagar(false); }});
      /* 17/12 dono: "no celular, cada ação aparece num lugar só, com um nome só" — o que já está na barra ao lado da prévia ou na faixa sai deste menu */
      if (CEL) { var fora = ["Dividir na agulha", "Duplicar", "Cortar o começo até a agulha", "Cortar o fim na agulha", "Trancar o take", "Destrancar o take", "Apagar"];
        itens = itens.filter(function (x) { return x === "-" || fora.indexOf(x.rot) < 0; }).filter(function (x, i, a) { return x !== "-" || (i > 0 && a[i - 1] !== "-" && i < a.length - 1); }); }
      return {itens: itens, titulo: (c.tipo === "texto" ? "TEXTO" : c.tipo === "audio" ? "SOM" : c.tipo === "imagem" ? "IMAGEM" : "VÍDEO").toUpperCase()}; };
    BWFerr.contexto($("veFaixas"), "[data-clip]", MENU_CLIP);
    // MENU DA MÍDIA (biblioteca)
    BWFerr.contexto($("veLib"), "[data-mid]", function (el) { var m = MID[el.dataset.mid]; if (!m) return []; var c = sel();
      return {titulo: m.nome.slice(0, 30).toUpperCase(), itens: [
        {icone: "＋", rot: "Pôr na linha do tempo", fn: function () { addClip(m); }},
        {icone: "⤓", rot: m.tipo === "audio" ? "Pôr na agulha (EFEITOS)" : "Pôr na agulha (SOBREPOSIÇÃO)", fn: function () { addClip(m, m.tipo === "audio" ? "a2" : "v2"); }},
        {icone: "⇄", rot: "Trocar o clipe escolhido por esta", off: !c || c.tipo === "texto" || (c.tipo === "audio") !== (m.tipo === "audio"), fn: function () { soltarEl(c.id); c.mid = m.id; c.tipo = m.tipo; c.corte = 0; c.dur = Math.min(c.dur, maxDur(c)); tudo(); aviso("Clipe trocado por " + m.nome + "."); }},
        "-", {icone: "🗑", rot: "Tirar da biblioteca", perigo: true, fn: function () { var x = el.querySelector("[data-del]"); if (x) x.click(); }}]}; });
  }
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("drop", function (e) { e.preventDefault(); var dt = e.dataTransfer, fs = [].slice.call((dt && dt.files) || []); if (!fs.length) return;
    var its = refOk() && dt.items ? [].slice.call(dt.items).filter(function (i) { return i.kind === "file" && i.getAsFileSystemHandle; }) : [];
    if (its.length === fs.length) Promise.all(its.map(function (i) { return i.getAsFileSystemHandle().catch(function () { return null; }); })).then(function (hs) { importar(fs, hs.map(function (h) { return h && h.kind === "file" ? h : null; })); });
    else importar(fs); });
  var vb = $("btnVoltar"); if (vb) vb.onclick = function () { if (history.length > 1) history.back(); else location.href = "marketing.html"; };
  (async function () { var el = $("userBox"); if (!el) return; var u = null; try { var c = window.BWSync && BWSync.cliente && BWSync.cliente(), s = c ? await c.auth.getSession() : null; u = s && s.data && s.data.session && s.data.session.user; } catch (e) {}
    el.innerHTML = u ? '<a href="login.html" class="bw-logado" title="Conta: ' + esc(u.email) + '"><i></i>LOGADO</a>' : '<a href="login.html" class="bw-btn bw-btn--vidro" style="min-height:34px;padding:0 14px;font-size:12px">LOGIN</a>'; })();

  /* celular: a prévia fica presa no topo — a página reserva a altura dela (e a das abas de baixo) ao rolar até um botão (regras 52 e 71) */
  if (window.BWFerr && !APP) BWFerr.telaFixa({wrap: document.querySelector(".wrap"), grade: document.querySelector(".ve-grade"), palco: document.querySelector(".ve-palco"), rola: [document.querySelector(".ve-tl")], soltos: [document.querySelector(".ve-tl")], painelLer: function () { return JSON.parse(localStorage.getItem("ui_ve_paineis") || "{}"); }, painelGravar: function (S) { localStorage.setItem("ui_ve_paineis", JSON.stringify(S)); }, alturaPropria: true, some: [document.querySelector(".wrap > .ve-nota")],
    aviso: $("veAviso"), aoMedir: function (cel) { var pal = document.querySelector(".ve-palco"); cv.style.maxHeight = cel ? "" : Math.max(140, pal.clientHeight - 84) + "px"; }});
  /* ---------- 21/11 — layout: painéis que recolhem, tela grande, divisa arrastável, camadas só com conteúdo ---------- */
  (function () {
    var grade = $("veGrade"), wrap = document.querySelector(".wrap"), tl = $("veTl"), div = $("veDiv"), V = {esq: true, dir: true, tl: 0, todas: false, we: 0, wd: 0, min: false, solto: {}}, grande = false, PAINEL = {esq: "veEsq", dir: "veProp"};
    try { var g0 = JSON.parse(localStorage.getItem("ui_ve_vista") || "null"); if (g0) { V.esq = g0.esq !== false; V.dir = g0.dir !== false; V.tl = +g0.tl || 0; V.todas = !!g0.todas; V.we = +g0.we || 0; V.wd = +g0.wd || 0; V.min = !!g0.min; V.solto = g0.solto && typeof g0.solto === "object" ? g0.solto : {}; } } catch (e) {}
    function lembrar() { try { localStorage.setItem("ui_ve_vista", JSON.stringify(V)); } catch (e) {} }
    function aplicar() {
      var e = V.esq && !grande, d = V.dir && !grande; grade.classList.toggle("sem-esq", !e || !!V.solto.esq); grade.classList.toggle("sem-dir", !d || !!V.solto.dir);
      ["esq", "dir"].forEach(function (k) { var el = $(PAINEL[k]), so = V.solto[k], ver = k === "esq" ? e : d; el.classList.toggle("ve-solto", !!so); el.classList.toggle("ve-oculto", !!so && !ver);
        if (so) { var w = lim(so.w || 320, 200, innerWidth - 20), hh = lim(so.h || 420, 150, innerHeight - 20); el.style.width = w + "px"; el.style.height = hh + "px"; el.style.left = lim(so.x, 0, Math.max(0, innerWidth - 80)) + "px"; el.style.top = lim(so.y, 0, Math.max(0, innerHeight - 40)) + "px"; }
        else { el.style.width = el.style.height = el.style.left = el.style.top = ""; }
        var bs = el.querySelector("[data-solta]"); if (bs) bs.textContent = so ? "⇲" : "⇱"; }); wrap.classList.toggle("ve-grande", grande); tl.classList.toggle("todas", V.todas);
      wrap.style.setProperty("--ve-tl-h", V.tl ? V.tl + "px" : "auto"); if (V.we) wrap.style.setProperty("--ve-esq", V.we + "px"); else wrap.style.removeProperty("--ve-esq"); if (V.wd) wrap.style.setProperty("--ve-dir", V.wd + "px"); else wrap.style.removeProperty("--ve-dir");
      tl.classList.toggle("min", V.min && !grande); $("veTlMin").setAttribute("aria-pressed", V.min); $("veTlMin").textContent = (V.min ? "▸" : "▾") + " LINHA DO TEMPO"; wrap.style.setProperty("--ve-tl-max", V.tl ? "70vh" : "36vh");
      $("veTogEsq").setAttribute("aria-pressed", e); $("veTogDir").setAttribute("aria-pressed", d); $("veCheia").setAttribute("aria-pressed", grande); $("veTodas").setAttribute("aria-pressed", V.todas); $("veTodas").classList.toggle("on", V.todas);
      window.dispatchEvent(new Event("resize")); desenhar();
    }
    $("veTogEsq").addEventListener("click", function () { if (grande) { grande = false; V.esq = true; } else V.esq = !V.esq; lembrar(); aplicar(); });
    $("veTogDir").addEventListener("click", function () { if (grande) { grande = false; V.dir = true; } else V.dir = !V.dir; lembrar(); aplicar(); });
    $("veCheia").addEventListener("click", function () { grande = !grande; aplicar(); if (grande) aviso("TELA GRANDE — toque em ⛶ ou aperte Esc para voltar."); });
    $("veTodas").addEventListener("click", function () { V.todas = !V.todas; lembrar(); aplicar(); });
    /* DESCOLAR: o painel vira uma janela solta — arrasta pela barrinha ⠿, estica pelo canto, ⇲ encaixa de novo */
    grade.addEventListener("click", function (e) { var b = e.target.closest("[data-solta],[data-some]"); if (!b) return; var k = b.dataset.solta || b.dataset.some;
      if (b.dataset.some) { V[k] = false; lembrar(); aplicar(); return; }
      if (V.solto[k]) delete V.solto[k]; else { var r = $(PAINEL[k]).getBoundingClientRect(); V.solto[k] = {x: Math.round(r.left + (k === "esq" ? 24 : -24)), y: Math.round(r.top + 24), w: Math.round(Math.max(260, r.width)), h: Math.round(Math.min(r.height, innerHeight * 0.7))}; }
      lembrar(); aplicar(); });
    var mv = null;
    grade.addEventListener("pointerdown", function (e) { var pg = e.target.closest(".ve-pega"); if (!pg || e.target.closest("button")) return; var k = pg.dataset.pega; if (!V.solto[k]) return; mv = {k: k, x: e.clientX, y: e.clientY, x0: V.solto[k].x, y0: V.solto[k].y}; try { pg.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    grade.addEventListener("pointermove", function (e) { if (!mv) return; var so = V.solto[mv.k], el = $(PAINEL[mv.k]); so.x = Math.round(lim(mv.x0 + e.clientX - mv.x, 0, innerWidth - 80)); so.y = Math.round(lim(mv.y0 + e.clientY - mv.y, 0, innerHeight - 40)); el.style.left = so.x + "px"; el.style.top = so.y + "px"; });
    var fimMv = function () { if (!mv) return; mv = null; lembrar(); }; grade.addEventListener("pointerup", fimMv); grade.addEventListener("pointercancel", fimMv);
    grade.addEventListener("dblclick", function (e) { var pg = e.target.closest(".ve-pega"); if (!pg || e.target.closest("button")) return; var k = pg.dataset.pega; if (V.solto[k]) { delete V.solto[k]; lembrar(); aplicar(); } });
    /* a prévia acompanha o palco: camada nova na linha do tempo, coluna arrastada, painel escondido — tudo muda a altura dele */
    if (window.ResizeObserver) { var palcoEl = document.querySelector(".ve-palco"); new ResizeObserver(function () { if (wrap.classList.contains("bwf-fixo") && !wrap.classList.contains("bwf-cel")) cv.style.maxHeight = Math.max(140, palcoEl.clientHeight - 84) + "px"; }).observe(palcoEl); }
    if (window.ResizeObserver) { var ro = new ResizeObserver(function (l) { l.forEach(function (x) { var k = x.target.id === "veEsq" ? "esq" : "dir", so = V.solto[k]; if (!so || !x.target.getClientRects().length) return; var r = x.target.getBoundingClientRect(); if (Math.abs(r.width - so.w) > 2 || Math.abs(r.height - so.h) > 2) { so.w = Math.round(r.width); so.h = Math.round(r.height); lembrar(); } }); }); ro.observe($("veEsq")); ro.observe($("veProp")); }
    /* CRIAR: no PC a caixa não ocupa lugar — abre pelo botão ✦ CRIAR da MÍDIA e fecha de novo */
    $("veCriarBt").addEventListener("click", function () { var ab = $("veEsq").classList.toggle("criar"); this.setAttribute("aria-expanded", ab); this.classList.toggle("on", ab); if (ab) { var c = $("veCriar"), d0 = c.querySelector("[data-seta]"); if (d0 && c.querySelector(".ve-ferr") && !c.querySelector(".ve-ferr").offsetParent) d0.click(); c.scrollIntoView({block: "nearest"}); } });
    $("veTlMin").addEventListener("click", function () { V.min = !V.min; lembrar(); aplicar(); });
    /* largura das colunas: arrastar a beirada da prévia; puxar até o fim esconde o painel */
    [["vePuxaE", "esq", "we", "veEsq", 1], ["vePuxaD", "dir", "wd", "veProp", -1]].forEach(function (q) {
      var p = $(q[0]), a2 = null;
      p.addEventListener("pointerdown", function (e) { var alvo = $(q[3]); a2 = {x: e.clientX, w: V[q[1]] ? alvo.getBoundingClientRect().width : 0}; if (!V[q[1]]) { V[q[1]] = true; V[q[2]] = 140; } p.classList.add("on"); try { p.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
      p.addEventListener("pointermove", function (e) { if (!a2) return; var w = Math.round(a2.w + (e.clientX - a2.x) * q[4]); if (w < 130) { V[q[1]] = false; } else { V[q[1]] = true; V[q[2]] = Math.min(w, Math.round(grade.clientWidth * 0.45)); } aplicar(); });
      var fim = function () { if (!a2) return; a2 = null; p.classList.remove("on"); lembrar(); };
      p.addEventListener("pointerup", fim); p.addEventListener("pointercancel", fim);
      p.addEventListener("dblclick", function () { V[q[2]] = 0; V[q[1]] = true; lembrar(); aplicar(); });
    });
    /* PRÉVIA EM OUTRA TELA: janela só com a prévia (a mesma imagem, ao vivo) para arrastar ao segundo monitor e pôr em tela cheia */
    var JAN = null;
    /* 2º monitor: com a permissão "gerenciar janelas" (Chrome/Edge e o app BW) a janela já nasce do tamanho do OUTRO monitor */
    async function outraTela() { try { if (!window.getScreenDetails) return null; var sd = await window.getScreenDetails(), at = sd.currentScreen, outra = sd.screens.filter(function (x) { return x !== at && !(x.left === at.left && x.top === at.top); })[0]; return outra || null; } catch (e) { return null; } }
    $("veSegunda").addEventListener("click", async function () {
      if (JAN && !JAN.closed) { JAN.close(); JAN = null; $("veSegunda").setAttribute("aria-pressed", "false"); return; }
      if (!cv.captureStream) { aviso("Este navegador não abre a prévia em outra janela.", true); return; }
      var tela2 = await outraTela(), pos = tela2 ? "popup=1,left=" + tela2.availLeft + ",top=" + tela2.availTop + ",width=" + tela2.availWidth + ",height=" + tela2.availHeight : "popup=1,width=960,height=600";
      JAN = window.open("", "bwPrevia", pos); if (!JAN) { aviso("O navegador bloqueou a janela — libere pop-ups para este site e toque de novo.", true); return; }
      var d = JAN.document; d.title = "Prévia — Brightway"; d.body.style.cssText = "margin:0;background:#000;height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden";
      var v = d.createElement("video"); v.muted = true; v.autoplay = true; v.playsInline = true; v.style.cssText = "max-width:100vw;max-height:100vh;width:100%;height:100%;object-fit:contain"; d.body.appendChild(v);
      var b2 = d.createElement("button"); b2.textContent = "⛶ TELA CHEIA (ou duplo clique)"; b2.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);padding:10px 16px;border-radius:12px;border:1px solid #555;background:#12151c;color:#fff;font:700 13px sans-serif;cursor:pointer"; d.body.appendChild(b2);
      var cheia = function () { var el = d.documentElement; if (d.fullscreenElement) d.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(function () {}); };
      b2.onclick = cheia; v.ondblclick = cheia; d.addEventListener("fullscreenchange", function () { b2.style.display = d.fullscreenElement ? "none" : ""; });
      try { v.srcObject = cv.captureStream(30); v.play().catch(function () {}); } catch (e) { aviso("Não consegui mandar a prévia para a outra janela.", true); }
      /* teclas na janela da prévia comandam o editor: Espaço toca/pausa, ← → anda, Home volta ao início */
      d.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "k") { e.preventDefault(); $("vePlay").click(); } else if (e.key === "ArrowLeft") irPara(T - (e.shiftKey ? 1 : 1 / 30)); else if (e.key === "ArrowRight") irPara(T + (e.shiftKey ? 1 : 1 / 30)); else if (e.key === "Home") irPara(0); else if (e.key === "f") cheia(); });
      $("veSegunda").setAttribute("aria-pressed", "true"); desenhar(); aviso(tela2 ? "🖥 Prévia aberta no outro monitor — toque em TELA CHEIA lá (Espaço toca e pausa)." : "🖥 Prévia aberta em outra janela — arraste para o segundo monitor e toque em TELA CHEIA lá (Espaço toca e pausa).");
      var vigia = setInterval(function () { if (!JAN || JAN.closed) { clearInterval(vigia); JAN = null; $("veSegunda").setAttribute("aria-pressed", "false"); } }, 800);
    });
    window.addEventListener("pagehide", function () { if (JAN && !JAN.closed) JAN.close(); });
    var bc = $("veCelular"); if (bc) bc.addEventListener("click", function () { if (window.BWControle) BWControle.painel(window.__video); else aviso("O controle pelo celular não carregou (sem internet?).", true); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && grande && !document.querySelector(".bwf-menu,.bwf-ajuda")) { grande = false; aplicar(); } });
    var arr = null;
    div.addEventListener("pointerdown", function (e) { arr = {y: e.clientY, h: tl.getBoundingClientRect().height}; div.classList.add("on"); try { div.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    div.addEventListener("pointermove", function (e) { if (!arr) return; V.tl = Math.round(lim(arr.h + (arr.y - e.clientY), 96, innerHeight * 0.7)); aplicar(); });
    function soltar() { if (!arr) return; arr = null; div.classList.remove("on"); lembrar(); }
    div.addEventListener("pointerup", soltar); div.addEventListener("pointercancel", soltar);
    div.addEventListener("dblclick", function () { V.tl = 0; lembrar(); aplicar(); });
    window.__veVista = {mostrar: function (k) { if (!V[k]) { V[k] = true; lembrar(); aplicar(); } }, estado: function () { return {esq: V.esq, dir: V.dir, tl: V.tl, todas: V.todas, grande: grande, we: V.we, wd: V.wd, min: V.min, solto: JSON.parse(JSON.stringify(V.solto))}; }, aoSelecionar: function () { if (!V.dir && !grande) { V.dir = true; aplicar(); } }};
    aplicar();
  })();
  function reservar() { var m = window.matchMedia("(max-width:1100px)").matches, h = document.documentElement.style; h.scrollPaddingTop = m ? (document.querySelector(".ve-palco").offsetHeight + 10) + "px" : ""; h.scrollPaddingBottom = m ? "90px" : ""; }
  window.addEventListener("resize", reservar); reservar();
  /* ================= PROXY, CACHE, PASTAS E JANELA DE EXPORTAR (22/11/2026) =================
     Dono: "FAZER PROXY abaixo da mídia, com a barra se enchendo e o tempo que falta; LIMPAR CACHE; mostrar o tamanho em GB e a memória;
     engrenagem para escolher onde o projeto e o cache são salvos e exportados; janela de exportação com ultra qualidade, YouTube 4K,
     Full HD, Instagram, só o áudio, sequência de JPEG/PNG e outros codecs". Proxy = cópia 720p feita no aparelho (assets/bw-proxy.js);
     a edição usa o proxy, a exportação usa SEMPRE o original. Nada sai do aparelho. */
  var PX = {}, ORIGINAL = false, PASTAS = {projeto: null, cache: null, export: null}, PXCFG = {usar: true, curto: 720, auto: true};
  try { var pc0 = JSON.parse(localStorage.getItem("ui_ve_proxy") || "{}"); if (pc0.usar === false) PXCFG.usar = false; if (pc0.curto) PXCFG.curto = pc0.curto; if (pc0.auto === false) PXCFG.auto = false;
    /* 03/12 23h (dono: "ele vai fazendo a cópia enquanto o usuário edita… ninguém quer esperar"; relatórios v82: "automático desligado" nos dois celulares e
       as travadas que sobravam vinham dos originais sem cópia): a cópia leve automática volta a valer para todos UMA vez (r = 1); quem desligar depois fica desligado. */
    /* 03/12 23:30 (dono, depois de testar a v84 nos dois celulares: "não foi uma boa experiência… melhor abortar o automático"): no celular a cópia leve
       automática fica DESLIGADA; quem quiser liga em ⚡ (ou faz na hora, pelo botão). No PC continua como estava. */
    if ((pc0.r || 0) < 2 && CEL) PXCFG.auto = false;
    /* 03/12 23:50 (dono: "criar o novo sistema estilo CapCut para o app APK Android… ao mesmo tempo, a solução nova para Safari e Google"): a opção volta
       ligada UMA vez, com outro jeito em cada ambiente — APP ANDROID: cópia feita pelo próprio Android, fora da página (BWCopiaNativa), em silêncio;
       NAVEGADOR DO CELULAR: os takes pesados são preparados NA IMPORTAÇÃO, numa tela de espera com PULAR (nada roda durante a edição); PC: como sempre. */
    if ((pc0.r || 0) < 3) PXCFG.auto = true; PXCFG.r = 3; } catch (e) {}
  function gravarPxCfg() { try { localStorage.setItem("ui_ve_proxy", JSON.stringify(PXCFG)); } catch (e) {} }
  /* 04/12: cópia SEM SOM de take que tem som nunca toca no lugar do original (o play ficava mudo); no render ela vale (o som do render vem do original). */
  function pxMuda(x) { return x && x.comSom === false && !x.semFaixa; }
  function urlDe(m) { var x = PX[m.id]; return x && x.url && (RENDER ? (PXCFG.usar || window.__veRenderCopia) : (PXCFG.usar && !pxMuda(x))) && !ORIGINAL && m.tipo === "video" ? x.url : m.url; }
  function recarregarEls(mid) { motorFechar(mid, "#p"); Object.keys(EL).forEach(function (k) { var c = P.clips.filter(function (x) { return x.id === k; })[0]; if (!mid || (c && c.mid === mid)) soltarEl(k); }); if (!TOCANDO) desenhar(); }
  function usarOriginais(sim) { if (ORIGINAL === !!sim) return; ORIGINAL = !!sim; if (Object.keys(PX).length) recarregarEls(); }

  /* PARADO = QUALIDADE TOTAL (23/11, dono: "vi isso na Adobe: só fica com qualidade total parado, e no play volta a baixa para rodar liso"):
     meio segundo depois de parar, a prévia passa para o tamanho REAL do projeto e os takes da agulha são lidos do arquivo ORIGINAL (não do proxy).
     Qualquer play, arraste da agulha ou gravação volta na hora para a prévia leve + proxy. Os players do original são soltos ao sair (regra 180). */
  function nitTam() { var f = tamReal(), k = escalaPrev(), par = function (v) { v = Math.round(v * k); return v - v % 2; }; var w = par(f[0]), h = par(f[1]); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function nitSoltar(els) { Object.keys(els).forEach(function (k) { try { els[k].pause(); els[k].removeAttribute("src"); els[k].load(); } catch (e) {} }); }
  function nitSelo() { var tela = cv.parentElement, b = $("veNit"); if (!tela) return; if (!b) { b = document.createElement("span"); b.id = "veNit"; b.className = "ve-nit"; b.textContent = "● QUALIDADE TOTAL"; b.title = "Parado, a prévia mostra o arquivo original no tamanho real. No play volta para a prévia leve."; tela.appendChild(b); } b.hidden = !NIT.on; }
  function nitSair() { if (!NIT.on) return; NIT.on = false; nitSoltar(NIT.els); NIT.els = {}; if (!SAIDA) nitTam(); nitSelo(); }
  function nitChecar() {
    if (TOCANDO && !GRAV) { var ag = performance.now(); GPU.q.push(ag); while (GPU.q.length && ag - GPU.q[0] > 1000) GPU.q.shift(); if (GPU.q.length > 5) GPU.fps = GPU.q.length; }
    if (NIT.dentro) return;
    if (NIT.on) { if (TOCANDO || GRAV || FORCAR_REAL || !NITCFG || Math.abs(T - NIT.T) > 1e-4) nitSair(); else return; }
    clearTimeout(NIT.tm); NIT.n++;
    if (TOCANDO || GRAV || FORCAR_REAL || !NITCFG || window.__veRaspa || window.__bwSegurando) return;
    NIT.tm = setTimeout(nitEntrar, 480);
  }
  function nitEntrar() {
    if (TOCANDO || GRAV || FORCAR_REAL || NIT.on || !NITCFG) return;
    var Tn = T, vez = NIT.n, lista = P.clips.filter(function (c) { var o = EL[c.id]; return c.tipo === "video" && !fora(c) && Tn >= c.ini && Tn < c.ini + c.dur && o && o.px && MID[c.mid] && !MID[c.mid].ruim; }).slice(0, 4);
    if (CEL) lista = [];   /* 15/12 (🩺 Android v119): no celular o "parado em qualidade total" NÃO abre os originais 4K (até 4 decodificadores HEVC a cada parada — erros de decodificação em série); só a prévia sobe de tamanho */
    if (!lista.length && escalaPrev() >= 1) return;
    var els = {}, falta = lista.length, feito = false;
    function pronto() { if (feito) return; feito = true; if (vez !== NIT.n || TOCANDO || GRAV || Math.abs(T - Tn) > 1e-4) { nitSoltar(els); return; }
      NIT.on = true; NIT.T = Tn; NIT.els = els; nitTam(); nitSelo(); NIT.dentro = true; try { desenhar(); } finally { NIT.dentro = false; } }
    if (!falta) { pronto(); return; }
    lista.forEach(function (c) { var e = document.createElement("video"); e.muted = true; e.preload = "auto"; e.playsInline = true; e.crossOrigin = "anonymous"; var ok = false, um = function () { if (ok || e.readyState < 2) return; ok = true; if (--falta <= 0) pronto(); };
      e.addEventListener("loadedmetadata", function () { try { e.currentTime = lim((c.corte || 0) + (Tn - c.ini) * vel(c), 0, Math.max(0, (e.duration || 1e9) - 0.03)); } catch (x) {} });
      e.addEventListener("seeked", um); e.addEventListener("loadeddata", function () { if (Math.abs(e.currentTime - ((c.corte || 0) + (Tn - c.ini) * vel(c))) < 0.08) um(); }); e.addEventListener("error", function () { if (!ok) { ok = true; delete els[c.id]; if (--falta <= 0) pronto(); } });
      els[c.id] = e; e.src = MID[c.mid].url; });
    setTimeout(pronto, 5000);   /* original pesado demais: segue com o que chegou (o resto fica no proxy) */
  }
  /* mexendo num controle ou arrastando na prévia: volta para a leve (o desenho seguinte reagenda a qualidade total) */
  document.addEventListener("input", function (e) { if (NIT.on && e.target && e.target.type === "range") nitSair(); }, true);
  cv.addEventListener("pointerdown", function () { if (NIT.on) { nitSair(); desenhar(); } }, true);
  document.addEventListener("change", function (e) { if (e.target && e.target.id === "veNitido") { NITCFG = e.target.checked; try { localStorage.setItem("ui_ve_nitido", NITCFG ? "sim" : "nao"); } catch (x) {} desenhar(); aviso(NITCFG ? "Parado, a prévia fica em qualidade total." : "Prévia sempre leve, mesmo parada."); } });

  /* PLACA DE VÍDEO (23/11, dono: "identifica a placa de vídeo e informa a sua utilização, sinal verde se tiver tudo OK"): o navegador diz QUAL placa ele
     está usando (regra 129: em notebook costuma ser a integrada), se a prévia é desenhada pela placa, se a LEITURA e a GRAVAÇÃO de vídeo são pela placa.
     A % de uso da placa o navegador não deixa ler — a tela diz onde ver. Dentro do app BW vem também a placa de verdade do PC. Só leitura. */
  var GPU = {q: [], fps: 0, r: null, lendo: false};
  async function gpuLer() {
    if (GPU.r || GPU.lendo) return GPU.r; GPU.lendo = true;
    var r = {nome: "", soft: false, integ: false, webgl: false, dec: null, hevc: null, k4: null, enc: null, app: null};
    try { var c = document.createElement("canvas"), gl = c.getContext("webgl2") || c.getContext("webgl"); if (gl) { r.webgl = true; var x = gl.getExtension("WEBGL_debug_renderer_info"); r.nome = String((x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || ""); var l = gl.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); } } catch (e) {}
    var limpo = r.nome.replace(/^ANGLE \(([^,]*),\s*/, "").replace(/\s*(Direct3D|OpenGL|Vulkan|Metal).*$/i, "").replace(/\(0x[0-9a-f]+\)/ig, "").replace(/\)\s*$/, "").trim(); r.curto = limpo || r.nome || "não deu para ler";
    r.soft = !r.webgl || /swiftshader|llvmpipe|software|basic render|softpipe/i.test(r.nome);
    r.integ = /intel|uhd|iris|hd graphics|radeon\(tm\) graphics|vega \d|adreno|mali|powervr/i.test(r.nome) && !/rtx|gtx|arc\b|radeon rx|quadro/i.test(r.nome);
    async function dec(tipo, w, h) { try { if (!navigator.mediaCapabilities) return null; var d = await navigator.mediaCapabilities.decodingInfo({type: "file", video: {contentType: tipo, width: w, height: h, bitrate: w > 2000 ? 40e6 : 10e6, framerate: 30}}); return !d.supported ? "nao" : d.powerEfficient ? "placa" : "cpu"; } catch (e) { return null; } }
    r.dec = await dec('video/mp4; codecs="avc1.640028"', 1920, 1080); r.k4 = await dec('video/mp4; codecs="avc1.640033"', 3840, 2160); r.hevc = await dec('video/mp4; codecs="hvc1.1.6.L153.B0"', 3840, 2160);
    try { if (window.VideoEncoder) { var h = await VideoEncoder.isConfigSupported({codec: "avc1.640028", width: 1920, height: 1080, bitrate: 8e6, framerate: 30, hardwareAcceleration: "prefer-hardware"}); r.enc = h && h.supported ? "placa" : "cpu"; } else r.enc = "nao"; } catch (e) { r.enc = "cpu"; }
    try { var p = window.bwNode || window.BWNode; if (typeof p === "function") { var a = await p("maquina"); if (a && a.ok && a.valor && a.valor.nome) r.app = a.valor; var g = await p("gpuPref"); if (g && g.ok && g.valor) r.pref = g.valor; } } catch (e) {}
    GPU.r = r; GPU.lendo = false; return r;
  }
  function gpuHtml() {
    var r = GPU.r; if (!r) return '<p class="ve-nota" style="margin:0">Lendo a placa de vídeo…</p>';
    var dedApp = r.app && !/intel|uhd|iris/i.test(r.app.nome), outra = dedApp && r.integ, noApp = typeof (window.bwNode || window.BWNode) === "function";
    var nivel = r.soft ? "ruim" : (r.dec === "cpu" || r.dec === "nao" || outra) ? "meio" : "ok";
    var titulo = nivel === "ok" ? "TUDO OK — a placa está sendo usada" : nivel === "meio" ? (outra ? "DÁ PARA FICAR MAIS RÁPIDO" : "FUNCIONA, MAS DÁ PARA MELHORAR") : "SEM ACELERAÇÃO — tudo está no processador";
    var li = function (bom, t) { return '<li class="' + (bom === true ? "ok" : bom === false ? "nao" : "meio") + '">' + t + '</li>'; };
    /* quem faz o trabalho: com a integrada no lugar da dedicada, "pela placa" enganava (era a Intel) → diz o nome e fica âmbar */
    var marca = r.integ ? (r.curto.replace(/\(R\)|\(TM\)|Graphics/ig, "").replace(/\s+/g, " ").trim() || "integrada") + " (integrada)" : "placa", bomPl = outra ? null : true;
    var q = {placa: "pela " + marca, cpu: "pelo processador (mais pesado)", nao: "este navegador não abre"};
    var h = '<div class="ve-gpu ' + nivel + '"><span class="ve-gpu-luz"></span><b>' + titulo + '</b></div>';
    h += '<p class="ve-nota" style="margin:6px 0 4px">O navegador está usando: <b>' + esc(r.curto) + '</b>' + (r.app ? '<br>Este PC tem: <b>' + esc(r.app.nome) + (r.app.vram ? " · " + r.app.vram + " GB" : "") + '</b>' : '') + '</p><ul class="ve-gpu-l">';
    h += li(r.soft ? false : bomPl, "Prévia e efeitos: " + (r.soft ? "pelo processador" : "pela " + marca));
    if (r.dec) h += li(r.dec === "placa" ? bomPl : false, "Vídeo Full HD: " + q[r.dec]);
    if (r.k4) h += li(r.k4 === "placa" ? bomPl : r.k4 === "cpu" ? null : false, "Vídeo 4K: " + q[r.k4]);
    if (r.hevc) h += li(r.hevc === "placa" ? bomPl : null, "Vídeo do iPhone/câmera (HEVC): " + (r.hevc === "nao" ? "o navegador não abre — o proxy converte sozinho" : q[r.hevc]));
    if (r.enc) h += li(r.enc === "placa" ? bomPl : null, "Exportar e proxy: " + (r.enc === "nao" ? "gravação simples do navegador" : q[r.enc]));
    if (GPU.fps) h += li(GPU.fps >= 24 ? true : GPU.fps >= 15 ? null : false, "Última reprodução: " + GPU.fps + " quadros por segundo");
    h += '</ul>';
    var win = /Windows/i.test(navigator.userAgent), pref = r.pref, jaPedi = pref && pref.todosAlta;
    if (r.soft) h += '<p class="ve-nota" style="margin:4px 0 0">Ligue a aceleração: Chrome → Configurações → Sistema → "Usar aceleração gráfica quando disponível" e reabra o navegador.</p>';
    else if (outra && noApp && pref && pref.suportado) {
      h += '<p class="ve-nota" style="margin:4px 0 0">' + (jaPedi ? 'O Windows já está marcado para usar a <b>' + esc(r.app.nome) + '</b> no navegador. <b>Feche o app BW e abra de novo</b> para valer.' : 'O app BW pode pedir ao Windows a placa <b>' + esc(r.app.nome) + '</b> para o navegador. É a mesma opção de Configurações → Elementos gráficos, desfeita por lá quando quiser.') + '</p>';
      h += '<div class="ve-linha" style="margin-top:6px"><button class="ve-bt pri" id="veGpuAlta">' + (jaPedi ? "↻ MARCAR DE NOVO" : "⚡ USAR A " + esc((r.app.nome.match(/nvidia|amd|radeon/i) || ["PLACA"])[0].toUpperCase()) + " (1 TOQUE)") + '</button></div>';
    }
    else if (r.integ) {
      h += '<p class="ve-nota" style="margin:4px 0 0">' + (outra ? "O PC tem placa dedicada, mas o navegador está na integrada. " : "O navegador está no vídeo integrado (em notebook é o normal). Se o PC tem placa dedicada: ") + 'Windows → Configurações → Sistema → Tela → Elementos gráficos → escolha o navegador → <b>Alto desempenho</b>, e reabra o navegador.' + (noApp ? "" : " No app BW isso é um botão só.") + '</p>';
      if (win) h += '<div class="ve-linha" style="margin-top:6px"><a class="ve-bt pri" id="veGpuAbrir" href="ms-settings:display-advancedgraphics" style="text-decoration:none">⚙ ABRIR ESSA TELA DO WINDOWS</a></div>';
    }
    h += '<p class="ve-nota" style="margin:4px 0 0;opacity:.75">A % de uso da placa o navegador não mostra: veja em Ctrl+Shift+Esc → Desempenho → GPU enquanto o vídeo toca.</p>';
    return h;
  }
  document.addEventListener("click", async function (e) {
    var b = e.target && e.target.closest && e.target.closest("#veGpuAlta,[data-gpualta]"); if (!b) return;
    var p = window.bwNode || window.BWNode, r = GPU.r; if (typeof p !== "function" || !r) return;
    if (!confirm("Pedir ao Windows a placa " + (r.app ? r.app.nome : "dedicada") + " para o Edge e o Chrome deste PC?\n\nDepois feche o app BW e abra de novo.")) return;
    b.disabled = true; aviso("⏳ Pedindo a placa ao Windows…");
    try { var a = await p("gpuAlta"); if (a && a.ok && a.valor && a.valor.todosAlta) { r.pref = a.valor; aviso("✓ Pronto. Feche o app BW e abra de novo."); } else { aviso("Não deu. Use Configurações → Elementos gráficos.", true); if (a && a.valor) r.pref = a.valor; } }
    catch (x) { aviso("Não deu. Use Configurações → Elementos gráficos.", true); }
    var box = $("veGpu"); if (box) box.innerHTML = gpuHtml(); gpuNoExportar();
  });
  /* 22/12 AVISO DE PLACA FRACA AO EXPORTAR: medido num notebook com duas placas, o mesmo vídeo saiu em 40 s na integrada e 18 s na NVIDIA. Só no Windows
     (no celular e no Mac não há o que escolher) e só quando dá para melhorar: o app sabe se há placa dedicada; o navegador não sabe, então pergunta. */
  function gpuFraca() { var r = GPU.r; if (!r || !/Windows/i.test(navigator.userAgent)) return ""; if (r.soft) return "soft"; if (!r.integ) return ""; if (r.app) return /intel|uhd|iris/i.test(r.app.nome) ? "" : "tem"; return "talvez"; }
  function gpuNoExportar() { var box = $("veExGpu"), f = gpuFraca(), r = GPU.r; if (!box) return; try { if (localStorage.getItem("ui_ve_gpuaviso") === "nao" && f !== "soft") f = ""; } catch (e) {} if (!f) { box.innerHTML = ""; return; }
    var noApp = typeof (window.bwNode || window.BWNode) === "function", um = f === "tem" && noApp && r.pref && r.pref.suportado, ja = um && r.pref.todosAlta;
    box.innerHTML = '<div class="ve-gpu ' + (f === "soft" ? "ruim" : "meio") + '" style="margin-top:8px"><span class="ve-gpu-luz"></span><b>' + (f === "soft" ? "EXPORTAÇÃO LENTA: sem placa de vídeo" : "DÁ PARA EXPORTAR MAIS RÁPIDO") + '</b></div><p class="ve-nota" style="margin:4px 0">'
      + (f === "soft" ? 'O navegador está sem aceleração. No Chrome: Configurações → Sistema → "Usar aceleração gráfica quando disponível", e reabra.'
        : ja ? 'O Windows já está marcado para usar a <b>' + esc(r.app.nome) + '</b>. Feche o app BW e abra de novo para valer.'
        : 'O navegador está na placa integrada (' + esc(r.curto) + '). ' + (f === "tem" ? 'Este PC tem a <b>' + esc(r.app.nome) + '</b>.' : 'Se este PC tem NVIDIA ou AMD, o vídeo pode sair em metade do tempo.') + (um ? '' : ' No Windows: Elementos gráficos → escolha o navegador → <b>Alto desempenho</b>, e reabra.')) + '</p>'
      + (f === "soft" ? "" : '<div class="ve-linha" style="flex-wrap:wrap">' + (um ? (ja ? "" : '<button class="ve-bt" type="button" data-gpualta>⚡ USAR A PLACA FORTE</button>') : '<a class="ve-bt" href="ms-settings:display-advancedgraphics" style="text-decoration:none">⚙ ABRIR ESSA TELA</a>') + '<button class="ve-bt" type="button" data-gpunao>NÃO AVISAR MAIS</button></div>'); }
  document.addEventListener("click", function (e) { if (!e.target || !e.target.closest || !e.target.closest("[data-gpunao]")) return; try { localStorage.setItem("ui_ve_gpuaviso", "nao"); } catch (x) {} gpuNoExportar(); aviso("Certo, não aviso mais. A placa fica em PLACA DE VÍDEO."); });
  function gpuPainel() { if (!GPU.r) gpuLer().then(function () { var b = $("veGpu"); if (b) b.innerHTML = gpuHtml(); }); return '<div class="ve-g"><h4>PLACA DE VÍDEO</h4><div id="veGpu">' + gpuHtml() + '</div></div>'; }
  function mb(b) { return b >= 1073741824 ? (b / 1073741824).toFixed(2).replace(".", ",") + " GB" : (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace(".", ",") + " MB"; }
  function tempoTxt(s) { if (s == null || !isFinite(s)) return "calculando…"; s = Math.max(1, Math.round(s)); return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + (s % 60 < 10 ? "0" : "") + s % 60 + " s"; }

  /* ---------- pastas (File System Access: Chrome/Edge do computador) ---------- */

  /* 23/11 (dono: "o pacote é meu, consegue pelo menos utilizar?"): ★ MINHA PASTA — a biblioteca que a pessoa JÁ TEM no computador (efeitos sonoros, trilhas,
     overlays, fontes) aparece dentro do editor, pelas subpastas dela. Só LEITURA e só neste aparelho: nada é copiado para a plataforma nem enviado
     (pacote comprado tem licença de quem comprou — regra 178). Leve: lista só a pasta aberta, miniatura só do que está à vista, vídeo sem prévia. */
  var PF = {raiz: null, pilha: [], lista: null, busca: "", max: 240, mini: {}, som: null, obs: null};
  var PF_EXT = {video: /\.(mp4|mov|webm|m4v)$/i, imagem: /\.(png|jpe?g|webp|gif)$/i, audio: /\.(mp3|wav|m4a|ogg|aac|flac)$/i, fonte: /\.(ttf|otf|woff2?)$/i};
  function pfTipo(n) { for (var k in PF_EXT) if (PF_EXT[k].test(n)) return k; return ""; }
  async function pfPerm(pedir) { var h = PF.raiz; if (!h) return false; try { var o = {mode: "read"}; if ((await h.queryPermission(o)) === "granted") return true; return pedir ? (await h.requestPermission(o)) === "granted" : false; } catch (e) { return false; } }
  async function pfCarregar() { try { var r = await tx("cfg", "readonly", function (st) { return st.get("minhaPasta"); }); if (r && r.h) PF.raiz = r.h; } catch (e) {} try { var fo = await tx("cfg", "readonly", function (st) { return st.get("fontes"); }); for (var i = 0; fo && i < (fo.lista || []).length; i++) await pfFonte(fo.lista[i].blob, fo.lista[i].nome, true); } catch (e) {} }
  function pfAtual() { return PF.pilha.length ? PF.pilha[PF.pilha.length - 1] : PF.raiz; }
  async function pfListar() { var d = pfAtual(), L = [], fora = 0; for await (var en of d.values()) { if (en.name.charAt(0) === "." || en.name.charAt(0) === "_") continue; if (en.kind === "directory") L.push({n: en.name, h: en, t: "pasta"}); else { var t = pfTipo(en.name); if (t) L.push({n: en.name, h: en, t: t}); else fora++; } }
    L.sort(function (a, b) { return (a.t === "pasta" ? 0 : 1) - (b.t === "pasta" ? 0 : 1) || a.n.localeCompare(b.n, "pt", {numeric: true}); }); PF.lista = L; PF.fora = fora; }
  async function desenharPasta() { var lib = $("veLib");
    if (!PF.raiz) { lib.innerHTML = '<p class="ve-nota" style="grid-column:1/-1;margin:0 0 6px">Mostre aqui a biblioteca que você já tem no computador: sons, trilhas, overlays, imagens e fontes. Só este aparelho lê a pasta — nada é enviado.</p><button class="ve-bt pri" type="button" data-pfa="escolher" style="grid-column:1/-1">📁 ESCOLHER MINHA PASTA</button>'; return; }
    if (!(await pfPerm(false))) { lib.innerHTML = '<p class="ve-nota" style="grid-column:1/-1;margin:0 0 6px">O navegador pede a sua autorização de novo a cada vez que o editor abre.</p><button class="ve-bt pri" type="button" data-pfa="liberar" style="grid-column:1/-1">🔓 ABRIR “' + esc(PF.raiz.name) + '”</button><button class="ve-bt" type="button" data-pfa="escolher" style="grid-column:1/-1">Escolher outra pasta</button>'; return; }
    if (ABA !== "pasta") return;
    if (!PF.lista) { lib.innerHTML = '<p class="ve-nota" style="grid-column:1/-1;margin:0">Lendo a pasta…</p>'; try { await pfListar(); } catch (e) { lib.innerHTML = '<p class="ve-nota" style="grid-column:1/-1;margin:0 0 6px">Não consegui ler esta pasta.</p><button class="ve-bt" type="button" data-pfa="escolher" style="grid-column:1/-1">Escolher outra pasta</button>'; return; } if (ABA !== "pasta") return; }
    var caminho = [PF.raiz.name].concat(PF.pilha.map(function (h) { return h.name; }));
    lib.innerHTML = '<div class="ve-pfh">' + (PF.pilha.length ? '<button class="ve-bt" type="button" data-pfa="voltar" aria-label="Voltar uma pasta">‹</button>' : "") + '<b title="' + esc(caminho.join(" › ")) + '">📁 ' + esc(caminho[caminho.length - 1]) + '</b><button class="ve-bt" type="button" data-pfa="escolher" title="Escolher outra pasta" aria-label="Escolher outra pasta">⇄</button></div>' +
      '<input class="ve-pfb" id="vePfBusca" type="search" placeholder="Procurar nesta pasta" aria-label="Procurar nesta pasta" value="' + esc(PF.busca) + '"><div id="vePfGrade" style="display:contents"></div>';
    pfGrade(); }
  function pfGrade() { var g = $("vePfGrade"); if (!g) return; var q = PF.busca.trim().toLowerCase(), L = PF.lista.map(function (x, i) { return {x: x, i: i}; }).filter(function (o) { return !q || o.x.n.toLowerCase().indexOf(q) >= 0; });
    var ic = {pasta: "📁", video: "🎬", imagem: "🖼", audio: "🔊", fonte: "Aa"};
    g.innerHTML = (L.length ? L.slice(0, PF.max).map(function (o) { var x = o.x, nome = x.t === "pasta" ? x.n : x.n.replace(/\.[^.]+$/, "");
      return x.t === "pasta" ? '<div class="ve-item ve-pf pst" role="button" tabindex="0" data-pfd="' + o.i + '" aria-label="Abrir a pasta ' + esc(x.n) + '"><span class="mini" aria-hidden="true">📁</span><span>' + esc(nome) + '</span></div>'
        : '<div class="ve-item ve-pf" role="button" tabindex="0" data-pf="' + o.i + '" title="' + esc(x.n) + '" aria-label="' + (x.t === "fonte" ? "Usar a fonte " : "Pôr na linha do tempo: ") + esc(nome) + '"><span class="mini" aria-hidden="true"' + (x.t === "imagem" ? ' data-pfimg="' + o.i + '"' : "") + '>' + (PF.mini[pfChave(x)] ? '<img alt="" src="' + PF.mini[pfChave(x)] + '">' : ic[x.t]) + '</span><span>' + esc(nome) + '</span>' + (x.t === "audio" ? '<button type="button" class="ve-pfo" data-pfouvir="' + o.i + '" title="Ouvir" aria-label="Ouvir ' + esc(nome) + '">▶</button>' : "") + '</div>'; }).join("")
      : '<p class="ve-nota" style="grid-column:1/-1;margin:0">' + (q ? "Nada com esse nome nesta pasta." : "Nada que o editor abra nesta pasta.") + '</p>') +
      (L.length > PF.max ? '<button class="ve-bt" type="button" data-pfa="mais" style="grid-column:1/-1">Mostrar mais (' + (L.length - PF.max) + ')</button>' : "") +
      (PF.fora && !q ? '<p class="ve-nota" style="grid-column:1/-1;margin:4px 0 0">' + PF.fora + ' arquivo(s) de outros programas (Premiere, After Effects, LUT…) não aparecem.</p>' : "");
    if (PF.obs) PF.obs.disconnect();
    if (window.IntersectionObserver) { PF.obs = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { PF.obs.unobserve(en.target); pfMini(en.target); } }); }, {root: $("veLib"), rootMargin: "120px"}); [].forEach.call(g.querySelectorAll("[data-pfimg]"), function (el) { if (!el.firstElementChild) PF.obs.observe(el); }); } }
  function pfChave(x) { return PF.pilha.map(function (h) { return h.name; }).join("/") + "/" + x.n; }
  async function pfMini(el) { var x = PF.lista[+el.dataset.pfimg]; if (!x) return; try { var f = await x.h.getFile(); if (f.size > 40e6) return; var bm = await createImageBitmap(f, {resizeWidth: 168, resizeQuality: "low"}), c = document.createElement("canvas"); c.width = bm.width; c.height = bm.height; c.getContext("2d").drawImage(bm, 0, 0); bm.close && bm.close();
      var ks = Object.keys(PF.mini); if (ks.length > 300) delete PF.mini[ks[0]]; var u = c.toDataURL("image/webp", 0.7); PF.mini[pfChave(x)] = u; if (el.isConnected) el.innerHTML = '<img alt="" src="' + u + '">'; } catch (e) {} }
  function pfCalar() { if (PF.som) { try { PF.som.a.pause(); URL.revokeObjectURL(PF.som.u); } catch (e) {} if (PF.som.b && PF.som.b.isConnected) { PF.som.b.textContent = "▶"; PF.som.b.classList.remove("on"); } PF.som = null; } }
  async function pfFonte(blob, nome, calado) { var fam = String(nome).replace(/\.[^.]+$/, "").replace(/[^A-Za-zÀ-ÿ0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); if (/^[0-9]/.test(fam)) fam = "F " + fam; if (!fam) return "";
    var ff = new FontFace(fam, await blob.arrayBuffer()); await ff.load(); document.fonts.add(ff); if (FONTES.indexOf(fam) < 0) FONTES.push(fam);
    if (!calado) { try { var r = (await tx("cfg", "readonly", function (st) { return st.get("fontes"); })) || {id: "fontes", lista: []}; r.lista = r.lista.filter(function (o) { return o.nome !== nome; }).concat([{nome: nome, blob: blob}]).slice(-40); await tx("cfg", "readwrite", function (st) { return st.put(r); }); } catch (e) {} }
    return fam; }
  async function cliquePasta(e) { var a = e.target.closest("[data-pfa]"), d = e.target.closest("[data-pfd]"), o = e.target.closest("[data-pfouvir]"), it = e.target.closest("[data-pf]");
    if (a) { var k = a.dataset.pfa;
      if (k === "escolher") { try { var h = await window.showDirectoryPicker({id: "bw-ve-minha", mode: "read"}); pfCalar(); PF.raiz = h; PF.pilha = []; PF.lista = null; PF.busca = ""; PF.max = 240; await tx("cfg", "readwrite", function (st) { return st.put({id: "minhaPasta", h: h}); }); } catch (x) { return; } }
      else if (k === "liberar") { if (!(await pfPerm(true))) { aviso("O navegador não liberou a pasta.", true); return; } }
      else if (k === "voltar") { pfCalar(); PF.pilha.pop(); PF.lista = null; PF.busca = ""; PF.max = 240; }
      else if (k === "mais") { PF.max += 240; pfGrade(); return; }
      desenharPasta(); return; }
    if (d) { pfCalar(); PF.pilha.push(PF.lista[+d.dataset.pfd].h); PF.lista = null; PF.busca = ""; PF.max = 240; desenharPasta(); return; }
    if (o) { var xo = PF.lista[+o.dataset.pfouvir], era = PF.som && PF.som.i === +o.dataset.pfouvir; pfCalar(); if (era || !xo) return; try { var fo = await xo.h.getFile(), u = URL.createObjectURL(fo), au = new Audio(u); PF.som = {a: au, u: u, b: o, i: +o.dataset.pfouvir}; o.textContent = "■"; o.classList.add("on"); au.onended = pfCalar; await au.play(); } catch (x) { pfCalar(); aviso("Não consegui tocar este som.", true); } return; }
    if (it) { var x = PF.lista[+it.dataset.pf]; if (!x) return; pfCalar(); var f; try { f = await x.h.getFile(); } catch (er) { aviso("Não consegui abrir este arquivo.", true); return; }
      if (x.t === "fonte") { try { var fam = await pfFonte(f, x.n); var ct = P.clips.filter(function (c) { return c.id === SEL && c.tipo === "texto"; })[0]; if (ct) { ct.fonte = fam; tudo(); } aviso("✓ Fonte " + fam + (ct ? " no texto escolhido" : " pronta na lista de fontes")); } catch (er) { aviso("Esta fonte não abriu.", true); } return; }
      var antes = {}; Object.keys(MID).forEach(function (kk) { antes[kk] = 1; }); await importar([f]); var novo = Object.keys(MID).filter(function (kk) { return !antes[kk]; })[0]; ABA = "pasta"; desenharLib();
      if (novo && !MID[novo].ruim) { addClip(MID[novo], null, T); if (window.VEApp && VEApp.aberta && VEApp.aberta()) VEApp.fechar(); aviso("✓ " + String(MID[novo].nome).slice(0, 40) + " na linha do tempo"); } } }
  $("veLib").addEventListener("input", function (e) { if (e.target && e.target.id === "vePfBusca") { PF.busca = e.target.value; PF.max = 240; pfGrade(); } });
  var TEM_PASTA = typeof window.showDirectoryPicker === "function";
  async function permissao(h, pedir) { if (!h) return false; try { var o = {mode: "readwrite"}; if ((await h.queryPermission(o)) === "granted") return true; return pedir ? (await h.requestPermission(o)) === "granted" : false; } catch (e) { return false; } }
  async function salvarNaPasta(qual, nome, blob) { var h = PASTAS[qual]; if (!h || !(await permissao(h, false))) return ""; try { var f = await h.getFileHandle(nome, {create: true}), w = await f.createWritable(); await w.write(blob); await w.close(); return h.name; } catch (e) { return ""; } }
  async function lerDaPasta(qual, nome) { var hs = [PASTAS[qual]]; if (PASTAG[qual] && PASTAG[qual] !== PASTAS[qual]) hs.push(PASTAG[qual]);   /* a cópia pode ter sido feita na pasta do computador, antes de o projeto ganhar a dele */
    for (var i = 0; i < hs.length; i++) { var h = hs[i]; if (!h || !(await permissao(h, false))) continue; try { return await (await h.getFileHandle(nome)).getFile(); } catch (e) {} } return null; }
  async function apagarDaPasta(qual, nome) { var h = PASTAS[qual]; if (!h || !(await permissao(h, false))) return; try { await h.removeEntry(nome); } catch (e) {} }
  /* 16/12 PASTAS POR PROJETO: PASTAG = as do computador (padrão), PASTAP = as deste projeto (cfg "pastas:<pid>"); PASTAS = o que vale agora */
  var PASTAG = {projeto: null, cache: null, export: null}, PASTAP = {cache: null, export: null};
  function pastasAplicar() { if (!PASTAG || !PASTAP) return; PASTAS.projeto = PASTAG.projeto; PASTAS.cache = PASTAP.cache || PASTAG.cache; PASTAS.export = PASTAP.export || PASTAG.export; }
  async function carregarPastas() { var r = await tx("cfg", "readonly", function (s) { return s.get("pastas"); }); if (r) ["projeto", "cache", "export"].forEach(function (k) { PASTAG[k] = r[k] || null; }); pastasAplicar(); await pastasProjLer(); }
  async function pastasProjLer() { var pid = P && P.pid; PASTAP = {cache: null, export: null}; if (pid) { try { var r = await tx("cfg", "readonly", function (s) { return s.get("pastas:" + pid); }); if (r && P.pid === pid) PASTAP = {cache: r.cache || null, export: r.export || null}; } catch (e) {} } pastasAplicar(); }
  function gravarPastas() { return tx("cfg", "readwrite", function (s) { s.put({id: "pastas", projeto: PASTAG.projeto, cache: PASTAG.cache, export: PASTAG.export}); if (P && P.pid) { if (PASTAP.cache || PASTAP.export) s.put({id: "pastas:" + P.pid, cache: PASTAP.cache, export: PASTAP.export}); else s.delete("pastas:" + P.pid); } }); }
  function pastaPor(k, h, escopo) { if (escopo === "proj" && k !== "projeto") PASTAP[k] = h; else PASTAG[k] = h; pastasAplicar(); return gravarPastas(); }
  var tProj = 0;
  function copiaProjeto() { if (!PASTAS.projeto) return; clearTimeout(tProj); tProj = setTimeout(function () { salvarNaPasta("projeto", (P.nome || "projeto-brightway").replace(/[^\w\-]+/g, "-") + ".bwvideo.json", new Blob([JSON.stringify({app: "BW editor de vídeo", versao: 1, salvo: new Date().toISOString(), projeto: P, midias: Object.keys(MID).map(function (k) { return {id: k, nome: MID[k].nome, tipo: MID[k].tipo, bytes: MID[k].blob ? MID[k].blob.size : 0}; })}, null, 1)], {type: "application/json"})); }, 2500); }

  /* ---------- proxies guardados ---------- */
  var MUDAS = 0;
  async function carregarProxies() {
    var l = (await tx("proxies", "readonly", function (s) { return s.getAll(); })) || [];
    for (var i = 0; i < l.length; i++) { var x = l[i]; if (!MID[x.id]) continue;
      /* 04/12 (🩺 iPhone v90: "sem áudio no play para os .MOV" — todos tocavam pela cópia leve, feita SEM SOM pelo defeito do esds): cópia muda de arquivo que pode ter som
         é jogada fora ao abrir e refeita com som (a tela PREPARANDO OS TAKES no celular; a fila automática no PC e no app). Cópia de arquivo sem faixa de som fica (semFaixa). */
      if (x.comSom === false && !x.semFaixa && !x.sv && MID[x.id].blob && MID[x.id].blob.size && window.BWProxy && BWProxy.suporta()) { MUDAS++;
        try { await tx("proxies", "readwrite", function (st) { return st.delete(x.id); }); } catch (e) {} if (PULOU[x.id]) delete PULOU[x.id]; continue; }
      var b = x.blob || (x.cofre ? await cofreLer(x.cofre) : null) || (x.arquivo ? await lerDaPasta("cache", x.arquivo) : null);
      PX[x.id] = {cofre: x.cofre || "", blob: b || null, url: b ? URL.createObjectURL(b) : "", bytes: x.bytes || (b ? b.size : 0), w: x.w, h: x.h, curto: x.curto, comSom: x.comSom, semFaixa: !!x.semFaixa, arquivo: x.arquivo || "", trancado: !b}; }
  }
  async function guardarProxy(mid, r) {
    var nome = "", reg = {id: mid, w: r.w, h: r.h, curto: r.curto, comSom: r.comSom, semFaixa: !!r.semFaixa, sv: 2, bytes: r.blob.size, criado: Date.now()};
    if (PASTAS.cache) { nome = mid + ".proxy" + r.curto + ".mp4"; if (await salvarNaPasta("cache", nome, r.blob)) reg.arquivo = nome; else nome = ""; }
    if (!nome && await cofreAbrir()) { var fc = await cofreGravar("p_" + mid + ".mp4", r.blob); if (fc) reg.cofre = "p_" + mid + ".mp4"; }   /* 22/12: Android — a cópia leve vai para o cofre (fora do banco): o render não escreve centenas de MB no banco */
    if (!nome && !reg.cofre) reg.blob = r.blob;
    var ok = true; try { await tx("proxies", "readwrite", function (s) { return s.put(reg); }); } catch (e) { ok = false; }
    if (PX[mid] && PX[mid].url) try { URL.revokeObjectURL(PX[mid].url); } catch (e) {}
    PX[mid] = {cofre: reg.cofre || "", blob: r.blob, url: URL.createObjectURL(r.blob), bytes: r.blob.size, w: r.w, h: r.h, curto: r.curto, comSom: r.comSom, semFaixa: !!r.semFaixa, arquivo: reg.arquivo || ""};
    return ok;
  }
  async function apagarProxy(mid) { var x = PX[mid]; if (!x) return; if (x.url) try { URL.revokeObjectURL(x.url); } catch (e) {} if (x.arquivo) await apagarDaPasta("cache", x.arquivo); if (x.cofre) { var dc = await cofreAbrir(); if (dc) try { await dc.removeEntry(x.cofre); } catch (e) {} } delete PX[mid]; await tx("proxies", "readwrite", function (s) { return s.delete(mid); }); }

  /* ---------- barra embaixo da mídia: FAZER PROXY · LIMPAR CACHE · ⚙ + uso de disco e memória ---------- */
  function montarCache() {
    if ($("veCache")) return; var lib = $("veLib"); if (!lib) return;
    var d = document.createElement("div"); d.className = "ve-cache"; d.id = "veCache";
    d.innerHTML = '<div class="ve-linha"><button class="ve-bt" id="veProxyBt" type="button" title="Faz cópias leves (720p) dos vídeos para editar sem pesar — a exportação usa o original">⚡ FAZER PROXY</button><button class="ve-bt" id="veDecupBt" type="button" title="A IA assiste aos takes e marca os melhores trechos (falas, plateia, palco, detalhes)">🎬 DECUPAR COM IA</button><button class="ve-bt" id="veLimparBt" type="button" title="Libera espaço: proxies, análises de pessoa, arquivos fora da linha do tempo">🧹 LIMPAR CACHE</button><button class="ve-bt ic" id="veCfgBt" type="button" title="Onde o projeto, o cache e os arquivos exportados são salvos" aria-label="Configurar pastas e proxy">⚙</button></div>'
      + '<div class="ve-uso" id="veUso" aria-live="polite">Medindo o espaço…</div>'
      + '<label class="ve-px"><input type="checkbox" id="veUsarPx"' + (PXCFG.usar ? " checked" : "") + '> Editar com os proxies (mais leve) <small id="vePxConta"></small></label>'
      + '<label class="ve-px"><input type="checkbox" id="vePxAuto"' + (PXCFG.auto !== false ? " checked" : "") + '> ' + (CEL && !NATIVO ? "Preparar os vídeos pesados (4K, HEVC) ao importar — tela de espera com PULAR" : "Fazer a cópia leve sozinho ao importar vídeo pesado (4K, HEVC)") + '</label>';
    lib.parentNode.insertBefore(d, lib.nextSibling);
    $("veProxyBt").onclick = abrirProxy; $("veDecupBt").onclick = function () { abrirDecup(); }; $("veLimparBt").onclick = abrirLimpar; $("veCfgBt").onclick = abrirCfg;
    $("vePxAuto").onchange = function () { PXCFG.auto = this.checked; gravarPxCfg(); if (this.checked) proxyAuto(); };
    $("veUsarPx").onchange = function () { PXCFG.usar = this.checked; gravarPxCfg(); recarregarEls(); aviso(PXCFG.usar ? "⚡ Edição com proxy: os vídeos leves entram na prévia (a exportação usa o original)." : "Edição com os arquivos originais (mais pesado)."); medir(); };
    medir(); setInterval(function () { if (!document.hidden && $("veUso") && $("veUso").getClientRects().length) medir(); }, 6000);
  }
  async function medir() {
    var u = $("veUso"); if (!u) return;
    var midB = 0, pxB = 0, nV = 0, nP = 0, refB = 0; Object.keys(MID).forEach(function (k) { var m = MID[k]; if (m.ref) { if (m.blob) refB += m.bytes || m.blob.size || 0; } else if (m.blob && !m.ph) midB += m.blob.size || 0; if (m.tipo === "video" && !m.ph) { nV++; if (PX[k]) nP++; } });
    Object.keys(PX).forEach(function (k) { pxB += PX[k].bytes || 0; });
    var est = null; try { est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; } catch (e) {}
    var mem = performance.memory ? performance.memory.usedJSHeapSize : 0, players = Object.keys(EL).length;
    u.innerHTML = '<b>💾 ' + (est && est.usage != null ? mb(est.usage) + '</b> usados' + (est.quota ? ' de ' + mb(est.quota) : '') : mb(midB + pxB) + '</b>') + ' · mídias ' + mb(midB) + ' · proxies ' + mb(pxB) + (refB ? ' · no HD, sem cópia ' + mb(refB) : '')
      + '<br><b>🧠 ' + (mem ? mb(mem) : "—") + '</b> de memória' + (mem ? "" : " (o navegador não informa)") + ' · ' + players + ' vídeo' + (players === 1 ? "" : "s") + ' aberto' + (players === 1 ? "" : "s");
    var pc = $("vePxConta"); if (pc) pc.textContent = nV ? "· " + nP + " de " + nV + " vídeos com proxy" : "";
  }

  /* janela comum (fundo escuro + cartão); fecha no ✕, no Esc e no toque fora */
  function janela(id, titulo, html) {
    var j = $(id); if (j) j.remove(); j = document.createElement("div"); j.className = "ve-jan"; j.id = id; j.setAttribute("role", "dialog"); j.setAttribute("aria-modal", "true"); j.setAttribute("aria-label", titulo);
    j.innerHTML = '<div class="ve-jan-c"><div class="ve-jan-t"><b>' + esc(titulo) + '</b><button type="button" class="ve-bt ic" data-fechar aria-label="Fechar">✕</button></div><div class="ve-jan-corpo">' + html + "</div></div>";
    document.body.appendChild(j);
    j.addEventListener("click", function (e) { if (e.target === j || e.target.closest("[data-fechar]")) fecharJan(j); });
    j._tecla = function (e) { if (e.key === "Escape") { e.stopImmediatePropagation(); fecharJan(j); } }; document.addEventListener("keydown", j._tecla, true);
    return j;
  }
  function fecharJan(j) { if (!j) return; document.removeEventListener("keydown", j._tecla, true); j.remove(); }

  /* ---------- FAZER PROXY: escolher os vídeos → barra de cópia ---------- */
  function abrirProxy() {
    if (!window.BWProxy || !BWProxy.suporta()) { aviso("Este navegador não faz proxy — use o Chrome ou o app BW", true); return; }
    var vs = Object.keys(MID).map(function (k) { return MID[k]; }).filter(function (m) { return m.tipo === "video" && !m.ph && !m.avchd && !m.rs; });
    if (!vs.length) { aviso("Importe vídeos primeiro: o proxy é feito dos vídeos da biblioteca.", true); return; }
    vs.sort(function (a, b) { return (b.blob ? b.blob.size : 0) - (a.blob ? a.blob.size : 0); });
    var na = P.clips.map(function (c) { return c.mid; });
    var j = janela("veJanProxy", "FAZER PROXY", '<p class="ve-nota" style="margin:0 0 8px">Cópias leves dos vídeos só para EDITAR — a prévia fica solta e o computador respira. Na exportação entra o arquivo ORIGINAL, sem perder qualidade.</p>'
      + '<div class="ve-linha" style="align-items:center"><label class="ve-cmp">Qualidade do proxy <select class="ve-sel" id="vePxCurto"><option value="540">540p (mais leve)</option><option value="720">720p (recomendado)</option><option value="1080">1080p (mais nítido)</option></select></label>'
      + '<button class="ve-bt" type="button" id="vePxTodos">MARCAR TODOS</button><button class="ve-bt" type="button" id="vePxSem">SÓ OS SEM PROXY</button></div>'
      + '<div class="ve-pxlista">' + vs.map(function (m) { var tem = PX[m.id], grande = (m.w || 0) * (m.h || 0) > 2.5e6;
        return '<label class="ve-pxit' + (m.ruim ? " ruim" : "") + '"><input type="checkbox" value="' + esc(m.id) + '"' + (!tem && !m.ruim ? " checked" : "") + (m.ruim ? " disabled" : "") + '>' + (m.capa ? '<img alt="" src="' + m.capa + '">' : '<span class="mini">🎬</span>') + '<span><b>' + esc(m.nome) + '</b><small>' + (m.w ? m.w + "×" + m.h + " · " : "") + (m.blob ? mb(m.blob.size) : "") + (m.dur ? " · " + fmtT(m.dur) : "") + (na.indexOf(m.id) >= 0 ? " · na linha do tempo" : "") + '</small></span>'
          + (m.ruim ? '<em class="dn">NÃO ABRE AQUI</em>' : tem ? '<em class="ok">⚡ ' + tem.curto + 'p · ' + mb(tem.bytes) + '</em>' : grande ? '<em class="md">pesado</em>' : "") + "</label>"; }).join("") + "</div>"
      + '<p class="ve-nota" id="vePxResumo"></p><div class="ve-linha"><button class="ve-bt pri" type="button" id="vePxIr">⚡ FAZER PROXY</button><button class="ve-bt" type="button" data-fechar>CANCELAR</button></div>');
    $("vePxCurto").value = String(PXCFG.curto);
    function resumo() { var sel = [].slice.call(j.querySelectorAll(".ve-pxlista input:checked")), seg = sel.reduce(function (t, i) { var m = MID[i.value]; return t + (m && m.dur || 0); }, 0);
      $("vePxResumo").textContent = sel.length ? sel.length + " vídeo" + (sel.length > 1 ? "s" : "") + " · " + fmtT(seg) + " de filmagem · leva uns " + tempoTxt(seg * 0.7) + " (depende da máquina)" : "Marque os vídeos que vão virar proxy.";
      $("vePxIr").disabled = !sel.length; $("vePxIr").textContent = "⚡ FAZER PROXY" + (sel.length ? " (" + sel.length + ")" : ""); }
    j.querySelector(".ve-pxlista").addEventListener("change", resumo); resumo();
    $("vePxTodos").onclick = function () { j.querySelectorAll(".ve-pxlista input:not(:disabled)").forEach(function (i) { i.checked = true; }); resumo(); };
    $("vePxSem").onclick = function () { j.querySelectorAll(".ve-pxlista input:not(:disabled)").forEach(function (i) { i.checked = !PX[i.value]; }); resumo(); };
    $("vePxIr").onclick = function () { var ids = [].map.call(j.querySelectorAll(".ve-pxlista input:checked"), function (i) { return i.value; }); PXCFG.curto = Number($("vePxCurto").value) || 720; gravarPxCfg(); fecharJan(j); filaProxy(ids, PXCFG.curto); };
  }
  var FILA = null, PEND = [];
  /* 23/11 (dono: "pesquise como CapCut e Premiere deixam tudo leve ao importar e editar"): o segredo deles é a CÓPIA LEVE automática (Premiere:
     "ingest" com Criar proxies; CapCut: proxy de 4K ligado nas configurações de desempenho) — antes daqui o proxy só nascia se a pessoa tocasse em
     ⚡ FAZER PROXY. Agora o vídeo PESADO (acima de Full HD, ou mais de ~12 Mbps, ou HEVC) ganha proxy 720p sozinho logo depois de importar, em segundo
     plano e com a janelinha minimizada; a exportação continua usando o original. Desliga em ⚙ (PXCFG.auto). */
  function pesado(m) { if (!m || m.tipo !== "video" || m.ruim || PX[m.id] || m.ph || m.avchd || m.rs) return false; var px = (m.w || 0) * (m.h || 0), mbps = m.blob && m.dur ? m.blob.size * 8 / m.dur / 1e6 : 0;
    return px > 1920 * 1088 || mbps > 12 || m.codec === "hevc"; }
  /* 03/12 23h (dono: "faça de um jeito que não provoque sobrecarga de tarefas"): a cópia automática é UMA por vez, espera enquanto a pessoa toca, arrasta a
     agulha, segura um take ou sai do app (pausar), começa pelos takes que estão na linha do tempo — o mais perto da agulha primeiro —, e nem começa com
     pouco espaço no aparelho ou bateria no fim (o aviso diz o motivo uma vez). */
  var AUTOQ = 0, AUTOAV = 0;
  function ordemAuto(ids) { var d = {}; P.clips.forEach(function (c) { if (!c.mid) return; var x = T < c.ini ? c.ini - T : T > c.ini + c.dur ? T - c.ini - c.dur : 0; if (d[c.mid] === undefined || x < d[c.mid]) d[c.mid] = x; });
    return ids.slice().sort(function (a, b) { return (d[a] === undefined ? 1e9 : d[a]) - (d[b] === undefined ? 1e9 : d[b]); }); }
  async function autoPode(ids) { var seg = ids.reduce(function (t, k) { return t + ((MID[k] && MID[k].dur) || 1); }, 0);
    try { if (navigator.storage && navigator.storage.estimate) { var e = await navigator.storage.estimate(); if (e && e.quota && e.quota - (e.usage || 0) < Math.max(150e6, seg * 0.4e6)) return "pouco espaço no aparelho"; } } catch (er) {}
    try { if (CEL && navigator.getBattery) { var bt = await navigator.getBattery(); if (bt && !bt.charging && bt.level < 0.15) return "bateria no fim"; } } catch (er) {}
    return ""; }
  var NATIVO = !!(window.BWCopiaNativa && window.BWCopiaNativa.novo), PULOU = {}; try { (JSON.parse(localStorage.getItem("ui_ve_px_pulou") || "[]") || []).forEach(function (k) { PULOU[k] = 1; }); } catch (e) {}
  function naLinha(k) { for (var i = 0; i < P.clips.length; i++) if (P.clips[i].mid === k) return true; return false; }
  function semCopiaNaLinha() { return Object.keys(MID).filter(function (k) { return pesado(MID[k]) && naLinha(k); }); }
  function prepararImport(so) { if (FILA || GRAV || TOCANDO) return; var ids = so || Object.keys(MID).filter(function (k) { return pesado(MID[k]) && !PULOU[k] && noProj(k); }); if (!ids.length) return; ids = ordemAuto(ids);
    $("veProg").value = 0; ocup(1); var tt = $("veOcupTit"); if (tt) { tt.querySelector("b").textContent = "PREPARANDO OS TAKES"; tt.querySelector("span").textContent = "cópia leve dos vídeos pesados — depois a edição e o play ficam leves"; }
    $("veOcupTxt").textContent = "Preparando " + ids.length + " take" + (ids.length === 1 ? "" : "s") + " para editar leve… deixe esta tela aberta"; $("veCancelar").textContent = "PULAR (EDITAR ASSIM MESMO)";
    try { Object.keys(EL).forEach(soltarEl); motorFechar(); if (NIT && NIT.els) Object.keys(NIT.els).forEach(function (q) { try { soltarMidia(NIT.els[q]); } catch (e) {} delete NIT.els[q]; }); } catch (e) {}
    filaProxy(ids, PXCFG.curto || 720).then(function () { ocup(0); $("veCancelar").textContent = "CANCELAR"; var mudou = 0; ids.forEach(function (k) { if (!PX[k]) { PULOU[k] = 1; mudou = 1; } });
      if (mudou) try { localStorage.setItem("ui_ve_px_pulou", JSON.stringify(Object.keys(PULOU).slice(-200))); } catch (e) {} tudo(); }); }
  function proxyAuto() { if (PXCFG.auto === false || !window.BWProxy || !BWProxy.suporta() || AUTOQ) return; if (CEL && !NATIVO) { prepararImport(); return; } var ids = Object.keys(MID).filter(function (k) { return pesado(MID[k]) && noProj(k) && PEND.indexOf(k) < 0; });
    if (!ids.length) return; ids = ordemAuto(ids); if (FILA) { PEND = PEND.concat(ids); return; }
    AUTOQ = 1; autoPode(ids).then(function (nao) { AUTOQ = 0; if (nao) { if (!AUTOAV) { AUTOAV = 1; aviso("⚡ Cópia leve automática em espera: " + nao); } return; }
      ids = ids.filter(function (k) { return pesado(MID[k]); }); if (ids.length) filaProxy(ids, PXCFG.curto || 720, true); }); }
  window.__veProxyAuto = proxyAuto;
  /* 02/12 (dono: "faça um sistema de render, igual Adobe Encoder… reveja cada processo e encontre o motivo do travamento"): REGISTRO DO RENDER.
     Cada etapa (preparar os takes, som, imagem, arquivo) anota o que fez, quanto levou e por que parou — vai para o 🩺 e para a janela do render. */
  var ENC = {linhas: [], t0: 0};
  /* 03/12 (dono: "no render o vídeo fica passando; quando for executar o render, tudo para e ele vai para uma página separada, só ele em execução"):
     TELA DE RENDER — o play para, a tela do editor inteira deixa de ser pintada (html.ve-render: tudo invisível menos esta tela, opaca) e só o render roda.
     Fica na MESMA página de propósito: numa página nova o iPhone perderia os players liberados pelo toque e teria de reabrir todas as mídias. */
  var OCT = 0;
  function ocup(on) { if (!on) renderMarca(null); var oc = $("veOcup"); if (!oc) return; if (on) { if (TOCANDO && !GRAV) { try { parar(); } catch (e) {} } if (oc.parentNode !== document.body) document.body.appendChild(oc);
      if (!$("veOcupTit")) { var h = document.createElement("div"); h.id = "veOcupTit"; h.className = "ve-ocup-tit"; h.innerHTML = "<b>RENDER</b><span>o editor está parado — só o render roda agora</span><i id=\"veOcupRel\"></i>"; oc.insertBefore(h, oc.firstChild); }
      if (oc.hidden) { $("veOcupTit").querySelector("b").textContent = "RENDER"; $("veOcupTit").querySelector("span").textContent = "o editor está parado — só o render roda agora"; }
      if (oc.hidden) { var t0r = performance.now(); clearInterval(OCT); OCT = setInterval(function () { var r = $("veOcupRel"); if (r) r.textContent = "tempo: " + fmtT((performance.now() - t0r) / 1000); }, 1000); }
      oc.hidden = false; document.documentElement.classList.add("ve-render"); }
    else { oc.hidden = true; clearInterval(OCT); OCT = 0; document.documentElement.classList.remove("ve-render"); } }
  function encNota(t) { var s = (ENC.t0 ? ((performance.now() - ENC.t0) / 1000).toFixed(1) + " s · " : "") + t; ENC.linhas.push(s); if (ENC.linhas.length > 80) ENC.linhas.shift(); window.__veEnc = ENC.linhas;
    try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("render", "render: " + t); } catch (e) {} var el = $("veEncLog"); if (el) { el.textContent = ENC.linhas.slice(-6).join("\n"); } }
  function encEtapa(n, estado, txt) { try { if (localStorage.getItem("ui_ve_render_vivo")) renderMarca("etapa " + n + " · " + (estado || "") + (txt ? " · " + txt : "")); } catch (e) {} var el = $("veEncEt"); if (!el) { var oc = $("veOcup"); if (!oc) return; el = document.createElement("div"); el.id = "veEncEt"; el.className = "ve-enc-et"; var lg = document.createElement("pre"); lg.id = "veEncLog"; lg.className = "ve-enc-log"; oc.appendChild(el); oc.appendChild(lg);
      ["1 · Preparar os takes", "2 · Som", "3 · Imagem", "4 · Arquivo"].forEach(function (r, i) { var d = document.createElement("span"); d.dataset.e = i + 1; d.textContent = r; el.appendChild(d); }); }
    [].forEach.call(el.children, function (d) { var i = +d.dataset.e; if (i === n) { d.dataset.s = estado; d.textContent = (estado === "ok" ? "✓ " : estado === "erro" ? "⚠ " : "⏳ ") + ["", "Preparar os takes", "Som", "Imagem", "Arquivo"][i] + (txt ? " · " + txt : ""); } else if (i < n && d.dataset.s !== "erro" && d.dataset.s !== "ok") { d.dataset.s = "ok"; d.textContent = "✓ " + ["", "Preparar os takes", "Som", "Imagem", "Arquivo"][i]; } }); }
  function encZerar() { ENC.linhas = []; ENC.t0 = performance.now(); var el = $("veEncEt"); if (el) { el.remove(); var lg = $("veEncLog"); if (lg) lg.remove(); } }
  async function filaProxy(ids, curto, auto) {
    if (FILA) { if (auto) { PEND = PEND.concat(ids); return; } aviso("Já tem proxy sendo feito — espere terminar ou cancele.", true); return; }
    var lista = ids.map(function (k) { return MID[k]; }).filter(Boolean), totSeg = lista.reduce(function (t, m) { return t + (m.dur || 1); }, 0), feitoSeg = 0, t0 = performance.now(), feitos = 0, falhas = [];
    FILA = {cancelado: false};
    var c = document.createElement("div"); c.className = "ve-copia"; c.id = "veCopia"; c.setAttribute("role", "status");
    c.innerHTML = '<div class="ve-copia-t"><b>⚡ FAZENDO PROXY</b><i class="ve-cp-pct" id="veCpPct">⚡</i><span id="veCpN"></span><button type="button" class="ve-bt ic" id="veCpMin" aria-label="Minimizar" title="Minimizar">—</button></div><div class="ve-copia-corpo"><div class="ve-cp-nome" id="veCpNome"></div>'
      + '<div class="ve-cp-barra"><i id="veCpB1"></i></div><div class="ve-cp-info" id="veCpI1"></div><div class="ve-cp-rot">TOTAL</div><div class="ve-cp-barra total"><i id="veCpB2"></i></div><div class="ve-cp-info" id="veCpI2"></div>'
      + '<div class="ve-linha"><button class="ve-bt perigo" type="button" id="veCpCancelar">CANCELAR</button></div></div>';
    document.body.appendChild(c); if (auto || CEL) { c.classList.add("min"); $("veCpMin").textContent = "▢"; }   /* 03/12: minimizado = só um ícone pequeno ao lado da tela (⚡ + %), sem mensagem que aparece e some */
    $("veCpMin").onclick = function (ev) { ev.stopPropagation(); c.classList.toggle("min"); this.textContent = c.classList.contains("min") ? "▢" : "—"; };
    c.querySelector(".ve-copia-t").onclick = function () { if (c.classList.contains("min")) { c.classList.remove("min"); $("veCpMin").textContent = "—"; } };
    $("veCpCancelar").onclick = function () { FILA.cancelado = true; this.disabled = true; this.textContent = "CANCELANDO…"; };
    for (var i = 0; i < lista.length && !FILA.cancelado; i++) {
      var m = lista[i], dm = m.dur || 1; $("veCpN").textContent = (i + 1) + " de " + lista.length; $("veCpNome").textContent = m.nome;
      try {
        var tp0 = performance.now(), notas = [];
        var r = await BWProxy.fazer(m.blob, {curto: curto, nota: function (t) { notas.push(t); }, cancelar: function () { return FILA.cancelado; }, pausar: function () { return TOCANDO && !GRAV || !!(GRAV && GRAV.render) || !!window.__veRaspa || (auto && (!!window.__bwSegurando || document.hidden)); }, soNativa: !!(auto && NATIVO), aoProgredir: function (p) {
          var f = (p.pct || 0) / 100, proc = feitoSeg + f * dm, gasto = (performance.now() - t0) / 1000, falta = proc > 0.5 ? gasto * (totSeg - proc) / proc : null;
          $("veCpB1").style.width = (p.pct || 0).toFixed(1) + "%"; $("veCpI1").textContent = Math.floor(p.pct || 0) + "% · " + (p.etapa || "") + (p.falta != null ? " · faltam " + tempoTxt(p.falta) : "") + (p.ow ? " · " + p.ow + "×" + p.oh : "");
          if (!GRAV && !$("veOcup").hidden) { $("veProg").value = proc / totSeg; $("veOcupTxt").textContent = "Preparando os takes · " + (feitos + 1) + " de " + lista.length + " · " + Math.floor(proc / totSeg * 100) + "% · faltam " + tempoTxt(falta) + " — deixe esta tela aberta"; }
          $("veCpPct").textContent = "⚡ " + Math.floor(proc / totSeg * 100) + "%"; $("veCpB2").style.width = (proc / totSeg * 100).toFixed(1) + "%"; $("veCpI2").textContent = Math.floor(proc / totSeg * 100) + "% · " + feitos + " pronto" + (feitos === 1 ? "" : "s") + " · tempo esperado até concluir: " + tempoTxt(falta); }});
        await guardarProxy(m.id, r); feitos++; recarregarEls(m.id); desenharLib(); medir();
        encNota("cópia de " + m.nome + ": pronta em " + ((performance.now() - tp0) / 1000).toFixed(1) + " s · " + r.w + "×" + r.h + (r.comSom ? "" : " · sem som") + " · " + notas.join(" · "));
        if (!r.comSom && !r.semFaixa) { encNota("cópia de " + m.nome + ": SEM SOM — " + (r.motivoSom || "motivo não informado")); if (!CEL) aviso("⚡ " + nm0(m) + ": cópia sem som na prévia (a exportação tem o som).", true); }   /* 04/12: no celular não abre aviso (tampava a tela a cada take); o motivo vai para o 🩺 */
      } catch (e) { if (!FILA.cancelado) { falhas.push(m.nome + " (" + (e && e.message || e) + ")"); encNota("cópia de " + m.nome + ": NÃO DEU depois de " + ((performance.now() - tp0) / 1000).toFixed(1) + " s — " + (e && e.message || e) + (notas.length ? " · " + notas.join(" · ") : "")); } }
      feitoSeg += dm;
    }
    var cancel = FILA.cancelado; FILA = null; c.remove(); medir(); window.__veCopiaFim = {feitos: feitos, falhas: falhas.slice(), cancelado: cancel};
    if (!cancel && PEND.length) { var prox = PEND.filter(function (k) { return MID[k] && !PX[k]; }); PEND = []; if (prox.length) { setTimeout(function () { filaProxy(prox, curto, true); }, 300); return; } }
    if (auto && !falhas.length && !cancel) return;
    aviso(cancel ? "Proxy cancelado. " + feitos + " ficou" + (feitos === 1 ? "" : "aram") + " pronto" + (feitos === 1 ? "" : "s") + "." : falhas.length ? "⚡ " + feitos + " proxy pronto(s). Não deu: " + falhas.slice(0, 2).join("; ") : "⚡ " + feitos + " proxy" + (feitos === 1 ? "" : "s") + " pronto" + (feitos === 1 ? "" : "s") + " em " + tempoTxt((performance.now() - t0) / 1000) + ". A edição já usa a versão leve.", !!falhas.length && !cancel);
  }

  /* ---------- LIMPAR CACHE ---------- */
  function contarMascaras() { return new Promise(function (ok) { try { var r = indexedDB.open("bw_mascaras", 1); r.onupgradeneeded = function () { r.result.createObjectStore("m", {keyPath: "mid"}); }; r.onsuccess = function () { var d = r.result, q = d.transaction("m").objectStore("m").getAllKeys(); q.onsuccess = function () { d.close(); ok(q.result || []); }; q.onerror = function () { d.close(); ok([]); }; }; r.onerror = function () { ok([]); }; } catch (e) { ok([]); } }); }
  async function abrirLimpar() {
    var usados = {}; P.clips.forEach(function (c) { if (c.mid) usados[c.mid] = 1; });
    var fora = Object.keys(MID).filter(function (k) { return !usados[k] && !MID[k].ph && MID[k].tipo !== "audio" || (!usados[k] && MID[k].tipo === "audio" && k.indexOf("som-") !== 0 && !MID[k].ph); }), foraB = fora.reduce(function (t, k) { return t + (MID[k].blob ? MID[k].blob.size : 0); }, 0);
    var pxIds = Object.keys(PX), pxB = pxIds.reduce(function (t, k) { return t + (PX[k].bytes || 0); }, 0), mk = await contarMascaras(), abertos = Object.keys(EL).length;
    var j = janela("veJanLimpar", "LIMPAR CACHE", '<p class="ve-nota" style="margin:0 0 8px">Libera espaço e memória deste aparelho. Os arquivos que estão no seu computador ou celular <b>não</b> são apagados — só as cópias que a plataforma guardou.</p>'
      + '<label class="ve-lp"><input type="checkbox" value="mem" checked><span><b>Memória da sessão</b><small>Fecha os ' + abertos + ' vídeo(s) abertos na prévia (reabrem sozinhos)</small></span></label>'
      + '<label class="ve-lp"><input type="checkbox" value="px"' + (pxIds.length ? "" : " disabled") + '><span><b>Proxies · ' + mb(pxB) + '</b><small>' + pxIds.length + ' cópia(s) leves — dá para fazer de novo quando quiser</small></span></label>'
      + '<label class="ve-lp"><input type="checkbox" value="mk"' + (mk.length ? "" : " disabled") + '><span><b>Análises de pessoa (IA)</b><small>' + mk.length + ' análise(s) — o 🧠 ANALISAR refaz</small></span></label>'
      + '<label class="ve-lp perigo"><input type="checkbox" value="fora"' + (fora.length ? "" : " disabled") + '><span><b>Arquivos fora da linha do tempo · ' + mb(foraB) + '</b><small>' + fora.length + ' arquivo(s) que estão só na biblioteca (para usar de novo, importe outra vez)</small></span></label>'
      + '<div class="ve-linha"><button class="ve-bt perigo" type="button" id="veLpIr">🧹 LIMPAR O QUE ESTÁ MARCADO</button><button class="ve-bt" type="button" data-fechar>CANCELAR</button></div>');
    $("veLpIr").onclick = async function () {
      var q = [].map.call(j.querySelectorAll(".ve-lp input:checked"), function (i) { return i.value; }); if (!q.length) { fecharJan(j); return; }
      if (q.indexOf("fora") >= 0 && !confirm("Tirar " + fora.length + " arquivo(s) da biblioteca? Eles não estão na linha do tempo. O arquivo original no seu aparelho continua lá.")) return;
      var antes = 0; try { antes = (await navigator.storage.estimate()).usage || 0; } catch (e) {}
      if (q.indexOf("mem") >= 0) Object.keys(EL).forEach(soltarEl);
      if (q.indexOf("px") >= 0) for (var a = 0; a < pxIds.length; a++) await apagarProxy(pxIds[a]);
      if (q.indexOf("mk") >= 0 && window.BWMascara) for (var b = 0; b < mk.length; b++) await BWMascara.apagar(mk[b]);
      if (q.indexOf("fora") >= 0) for (var c2 = 0; c2 < fora.length; c2++) { var id = fora[c2]; if (PX[id]) await apagarProxy(id); try { URL.revokeObjectURL(MID[id].url); } catch (e) {} delete MID[id]; await tx("midias", "readwrite", function (s) { return s.delete(id); }); cofreApagar("m_" + id); }
      fecharJan(j); desenharLib(); desenhar(); var depois = 0; try { depois = (await navigator.storage.estimate()).usage || 0; } catch (e) {}
      aviso("🧹 Cache limpo" + (antes > depois ? " · " + mb(antes - depois) + " liberados" : "") + "."); medir(); };
  }

  /* ---------- 🎬 DECUPAR COM IA (25/11/2026; dono: "Gemini fazendo a decupagem dos takes") ----------
     A IA (Gemini, pela Edge Function bw-ia-video) assiste a uma CÓPIA LEVE de cada take e devolve os trechos: fala, plateia, palco, detalhe,
     movimento ou ruim, com nota 1–5. Este arquivo NÃO fala com a internet: quem envia é assets/bw-decupar.js, e só depois do "sim" da pessoa.
     O resultado fica só no aparelho (ui_ve_decup, por id da mídia). ＋ PÔR = o trecho entra na agulha já aparado; MONTAR = os melhores em fila. */
  var DC_TIPOS = { fala: ["🗣", "Fala"], plateia: ["👏", "Plateia"], palco: ["🎤", "Palco"], detalhe: ["✨", "Detalhe"], movimento: ["🎥", "Movimento"], ruim: ["⚠", "Ruim"] };
  var DCF = { nota: 4, tipo: "", ruins: false };
  function gravarDec() { var ks = Object.keys(DEC); if (ks.length > 200) ks.sort(function (a, b) { return (DEC[a].quando || 0) - (DEC[b].quando || 0); }).slice(0, ks.length - 200).forEach(function (k) { delete DEC[k]; });
    try { localStorage.setItem("ui_ve_decup", JSON.stringify(DEC)); } catch (e) {} }
  function videosDecup() { return Object.keys(MID).map(function (k) { return MID[k]; }).filter(function (m) { return m && m.tipo === "video" && !m.ph && !m.ruim && m.blob && !m.avchd && noProj(m.id); }); }
  function abrirDecup() {
    var vs = videosDecup(), feitos = vs.filter(function (m) { return DEC[m.id]; }).length;
    if (!vs.length) { aviso("Importe os takes de vídeo antes de decupar", true); return; }
    var ctx = ""; try { ctx = localStorage.getItem("ui_ve_decup_ctx") || ""; } catch (e) {}
    var j = janela("veJanDecup", "DECUPAR COM IA", '<p class="ve-nota" style="margin:0 0 8px">A IA do Google (Gemini) <b>assiste</b> a cada take e marca os trechos bons: falas, plateia, palco, detalhes e movimentos — e os ruins (tremido, fora de foco). Vai só uma <b>cópia leve</b> (360p) de cada take, que não fica guardada.</p>'
      + (feitos ? '<div class="ve-linha"><button class="ve-bt pri" type="button" id="veDcVer">📋 VER A DECUPAGEM (' + feitos + " take" + (feitos > 1 ? "s" : "") + ')</button></div>' : "")
      + '<label class="ve-nota" style="display:block;margin:8px 0 4px">Que evento é? (ajuda a IA; opcional)</label><input class="ve-sel" id="veDcCtx" maxlength="200" style="width:100%" placeholder="ex.: convenção de vendas, palestra e premiação" value="' + esc(ctx) + '">'
      + '<div class="ve-linha" style="margin-top:10px"><button class="ve-bt" type="button" id="veDcTodos">MARCAR TODOS</button><button class="ve-bt" type="button" id="veDcSem">SÓ OS QUE FALTAM</button></div>'
      + '<div class="ve-dclista" id="veDcLista">' + vs.map(function (m) { var d = DEC[m.id];
          return '<label class="ve-pxit"><input type="checkbox" value="' + esc(m.id) + '"' + (!d ? " checked" : "") + '>' + (m.capa ? '<img alt="" src="' + m.capa + '">' : '<span class="mini">🎬</span>') + '<span><b>' + esc(m.nome) + '</b><small>' + (m.dur ? fmtT(m.dur) : "") + (d ? " · ✓ decupado: " + d.trechos.length + " trechos" : "") + '</small></span></label>'; }).join("") + '</div>'
      + '<p class="ve-nota" id="veDcResumo"></p><div class="ve-linha"><button class="ve-bt pri" type="button" id="veDcIr">🎬 DECUPAR</button><button class="ve-bt" type="button" data-fechar>CANCELAR</button></div>');
    function resumo() { var sel = [].slice.call(j.querySelectorAll("#veDcLista input:checked")), seg = sel.reduce(function (t, i) { var m = MID[i.value]; return t + (m && m.dur || 0); }, 0);
      $("veDcResumo").textContent = sel.length ? sel.length + " take" + (sel.length > 1 ? "s" : "") + " · " + fmtT(seg) + " de vídeo · conta 1 análise por take no limite do dia" : "Marque os takes";
      $("veDcIr").disabled = !sel.length; $("veDcIr").textContent = "🎬 DECUPAR" + (sel.length ? " (" + sel.length + ")" : ""); }
    j.addEventListener("change", resumo); resumo();
    $("veDcTodos").onclick = function () { j.querySelectorAll("#veDcLista input").forEach(function (i) { i.checked = true; }); resumo(); };
    $("veDcSem").onclick = function () { j.querySelectorAll("#veDcLista input").forEach(function (i) { i.checked = !DEC[i.value]; }); resumo(); };
    if ($("veDcVer")) $("veDcVer").onclick = function () { fecharJan(j); verDecup(); };
    $("veDcIr").onclick = function () {
      var ids = [].slice.call(j.querySelectorAll("#veDcLista input:checked")).map(function (i) { return i.value; }), cx = ($("veDcCtx").value || "").trim();
      try { localStorage.setItem("ui_ve_decup_ctx", cx); } catch (e) {}
      if (!window.BWDecupar) { aviso("A decupagem não carregou. Recarregue a página.", true); return; }
      if (!confirm("Vou mandar uma cópia leve (360p, com som) de " + ids.length + " take" + (ids.length > 1 ? "s" : "") + " para a IA do Google (Gemini) assistir.\n\nA cópia não fica guardada na Brightway. Use só com vídeos que você pode compartilhar com o Google.\n\nContinuar?")) return;
      fecharJan(j); rodarDecup(ids, cx);
    };
  }
  var DC_RODANDO = false;
  async function rodarDecup(ids, cx) {
    if (DC_RODANDO) { aviso("Já tem uma decupagem rodando", true); return; } DC_RODANDO = true;
    var parar = false, falhas = [], ok = 0;
    var j = janela("veJanDecupRun", "DECUPANDO", '<div class="ve-cp-nome" id="veDcNome"></div><div class="ve-barra"><i id="veDcBarra" style="width:0%"></i></div><p class="ve-nota" id="veDcEtapa">Começando…</p><div class="ve-linha"><button class="ve-bt" type="button" id="veDcParar">PARAR</button></div>');
    $("veDcParar").onclick = function () { parar = true; $("veDcEtapa").textContent = "Parando depois deste take…"; };
    try {
      for (var i = 0; i < ids.length && !parar; i++) {
        var m = MID[ids[i]]; if (!m) continue;
        if ($("veDcNome")) $("veDcNome").textContent = (i + 1) + " de " + ids.length + " · " + m.nome;
        var r = await BWDecupar.analisar(m.blob, { dur: m.dur, ctx: cx, cancelar: function () { return parar; }, aoProgredir: function (x) {
          var b = $("veDcBarra"), e = $("veDcEtapa"); if (b) b.style.width = ((i + (x.pct || 0) / 100) / ids.length * 100).toFixed(1) + "%"; if (e && !parar) e.textContent = x.etapa + "…"; } });
        if (r && r.trechos) { DEC[m.id] = { nome: m.nome, dur: m.dur, resumo: r.resumo, trechos: r.trechos, modelo: r.modelo, quando: Date.now() }; gravarDec(); ok++; }
        else if (r && r.erro === "cancelado") break;
        else { falhas.push(m.nome + ": " + BWDecupar.msg(r && r.erro)); if (r && /sem_login|sem_chave|limite|rede/.test(r.erro)) break; }
      }
    } finally { DC_RODANDO = false; fecharJan(j); }
    desenharLib();
    if (falhas.length && !ok) { aviso(falhas[0].slice(0, 85), true); return; }
    if (ok) { aviso("🎬 " + ok + " take" + (ok > 1 ? "s" : "") + " decupado" + (ok > 1 ? "s" : "") + (falhas.length ? " · " + falhas.length + " não deu" : "")); verDecup(falhas); }
  }
  function trechosFiltrados() { var l = [];
    videosDecup().forEach(function (m) { var d = DEC[m.id]; if (!d) return; d.trechos.forEach(function (t, k) {
      if (!DCF.ruins && t.tipo === "ruim") return; if (t.nota < DCF.nota && !(DCF.ruins && t.tipo === "ruim")) return; if (DCF.tipo && t.tipo !== DCF.tipo) return;
      l.push({ m: m, t: t, k: k }); }); });
    return l; }
  function verDecup(falhas) {
    var nT = videosDecup().filter(function (m) { return DEC[m.id]; });
    if (!nT.length) { abrirDecup(); return; }
    var j = janela("veJanDecupVer", "DECUPAGEM", '<div class="ve-linha ve-dcfiltro" id="veDcFiltro"></div><div id="veDcCorpo"></div>'
      + '<div class="ve-linha" style="margin-top:10px"><button class="ve-bt pri" type="button" id="veDcMontar">＋ MONTAR COM OS MELHORES</button><button class="ve-bt" type="button" id="veDcCopiar">⧉ COPIAR A LISTA</button><button class="ve-bt" type="button" id="veDcMais">🎬 DECUPAR MAIS</button></div>'
      + (falhas && falhas.length ? '<p class="ve-nota">Não deu: ' + falhas.map(esc).join(" · ") + '</p>' : ""));
    function filtro() {
      $("veDcFiltro").innerHTML = [5, 4, 3, 1].map(function (n) { return '<button type="button" class="ve-bt' + (DCF.nota === n ? " on" : "") + '" data-nota="' + n + '">' + (n === 1 ? "TODAS AS NOTAS" : "★ " + n + (n < 5 ? "+" : "")) + "</button>"; }).join("")
        + '<button type="button" class="ve-bt' + (!DCF.tipo ? " on" : "") + '" data-tipo="">TODOS</button>' + Object.keys(DC_TIPOS).filter(function (k) { return k !== "ruim"; }).map(function (k) { return '<button type="button" class="ve-bt' + (DCF.tipo === k ? " on" : "") + '" data-tipo="' + k + '">' + DC_TIPOS[k][0] + " " + DC_TIPOS[k][1].toUpperCase() + "</button>"; }).join("")
        + '<label class="ve-px" style="margin:0"><input type="checkbox" id="veDcRuins"' + (DCF.ruins ? " checked" : "") + "> mostrar os ruins</label>";
      var l = trechosFiltrados(), porTake = {};
      l.forEach(function (x) { (porTake[x.m.id] = porTake[x.m.id] || []).push(x); });
      $("veDcCorpo").innerHTML = !l.length ? '<p class="ve-nota">Nenhum trecho com esse filtro.</p>' : Object.keys(porTake).map(function (mid) { var m = MID[mid], d = DEC[mid];
        return '<div class="ve-dctake"><div class="ve-dccab">' + (m.capa ? '<img alt="" src="' + m.capa + '">' : "") + '<span><b>' + esc(m.nome) + '</b><small>' + esc(d.resumo || "") + '</small></span></div>'
          + porTake[mid].map(function (x) { var t = x.t, tp = DC_TIPOS[t.tipo] || ["•", t.tipo];
            return '<div class="ve-dct' + (t.tipo === "ruim" ? " ruim" : "") + '"><span class="tm">' + fmtT(t.ini) + " – " + fmtT(t.fim) + '</span><span class="tp" title="' + esc(tp[1]) + '">' + tp[0] + '</span><span class="tx"><span class="nt">' + "★★★★★".slice(0, t.nota) + '<i>' + "★★★★★".slice(t.nota) + '</i></span> ' + esc(t.desc || tp[1]) + (t.fala ? '<em>“' + esc(t.fala) + '”</em>' : "") + '</span><button type="button" class="ve-bt ic" data-por="' + esc(mid) + '|' + x.k + '" title="Pôr este trecho na agulha" aria-label="Pôr este trecho na linha do tempo">＋</button></div>'; }).join("") + "</div>"; }).join("");
      $("veDcMontar").textContent = "＋ MONTAR COM OS MELHORES (" + l.filter(function (x) { return x.t.tipo !== "ruim"; }).length + ")";
    }
    j.addEventListener("click", function (e) { var b = e.target.closest("[data-nota],[data-tipo],[data-por]"); if (!b) return;
      if (b.dataset.nota) { DCF.nota = +b.dataset.nota; filtro(); }
      else if (b.dataset.tipo != null && !b.dataset.por) { DCF.tipo = b.dataset.tipo; filtro(); }
      else if (b.dataset.por) { var p = b.dataset.por.split("|"), d = DEC[p[0]], t = d && d.trechos[+p[1]]; if (t) { var c = porTrecho(MID[p[0]], t, T); if (c) { T = c.ini + c.dur; tudo(); aviso("＋ Trecho de " + fmtT(c.dur) + " na agulha"); } } } });
    j.addEventListener("change", function (e) { if (e.target.id === "veDcRuins") { DCF.ruins = e.target.checked; filtro(); } });
    $("veDcMontar").onclick = function () { var l = trechosFiltrados().filter(function (x) { return x.t.tipo !== "ruim"; }); if (!l.length) { aviso("Nenhum trecho para montar", true); return; }
      var em = fimDaTrilha("v1"), n = 0; l.forEach(function (x) { var c = porTrecho(x.m, x.t, em, "v1"); if (c) { em = c.ini + c.dur; n++; } });
      fecharJan(j); T = em; tudo(); aviso("＋ " + n + " trechos montados em fila (" + fmtT(em) + ")"); };
    $("veDcCopiar").onclick = function () { var txt = videosDecup().filter(function (m) { return DEC[m.id]; }).map(function (m) { var d = DEC[m.id];
        return m.nome + (d.resumo ? " — " + d.resumo : "") + "\n" + d.trechos.map(function (t) { return "  " + fmtT(t.ini) + "–" + fmtT(t.fim) + "  [" + (DC_TIPOS[t.tipo] || ["", t.tipo])[1] + " ★" + t.nota + "] " + (t.desc || "") + (t.fala ? ' "' + t.fala + '"' : ""); }).join("\n"); }).join("\n\n");
      try { navigator.clipboard.writeText(txt).then(function () { aviso("⧉ Lista copiada"); }, function () { aviso("Não deu para copiar", true); }); } catch (e) { aviso("Não deu para copiar", true); } };
    $("veDcMais").onclick = function () { fecharJan(j); abrirDecup(); };
    filtro();
  }
  /* um trecho da decupagem vira clipe JÁ APARADO (corte = início do trecho) — na camada de vídeo livre, sem cobrir ninguém */
  function porTrecho(m, t, em, trilha) { if (!m || !t) return null;
    var ini = Math.max(0, Math.min(t.ini, (m.dur || t.fim) - 0.2)), dur = Math.max(0.3, Math.min(t.fim, m.dur || t.fim) - ini);
    var c = {id: uid(), trilha: trilha || "v1", tipo: "video", mid: m.id, ini: Math.max(0, Math.round((em || 0) * 20) / 20), dur: Math.round(dur * 100) / 100, corte: Math.round(ini * 100) / 100, vel: 1, vol: 100, op: 100, esc: 100, x: 0, y: 0, fin: 0, fout: 0, encaixe: "cobrir", decup: t.tipo};
    if (!livreEm(c.trilha, c.ini, c.dur, null)) c.trilha = trilhaTopo(fam(c.trilha), c.ini, c.dur);
    P.clips.push(c); SEL = c.id; return c; }

  /* ---------- ⚙ PASTAS E PROXY ---------- */
  function abrirCfg() {
    function linha(k, tit, txt) { var h = PASTAS[k], dp = k !== "projeto" && !!PASTAP[k]; return '<div class="ve-cfgl"><div><b>' + tit + '</b><small>' + txt + '</small><em id="veCfgN-' + k + '">' + (h ? "📁 " + esc(h.name) + (k === "projeto" ? "" : dp ? " · só deste projeto" : " · a do computador") : (k === "export" ? "Downloads (padrão)" : "Neste navegador (padrão)")) + '</em></div><div class="ve-linha" style="margin:0;flex-wrap:wrap"><button class="ve-bt" type="button" data-pasta="' + k + '"' + (TEM_PASTA ? "" : " disabled") + '>' + (k === "projeto" ? "ESCOLHER PASTA" : "DO COMPUTADOR") + '</button>' + (k !== "projeto" ? '<button class="ve-bt" type="button" data-pasta="' + k + '" data-esc="proj"' + (TEM_PASTA ? "" : " disabled") + ' title="Vale só para o projeto aberto">SÓ DESTE PROJETO</button>' : "") + (h ? '<button class="ve-bt" type="button" data-reconectar="' + k + '">🔓 PERMITIR</button><button class="ve-bt" type="button" data-padrao="' + k + '">' + (dp ? "USAR A DO COMPUTADOR" : "PADRÃO") + '</button>' : "") + '</div></div>'; }
    var j = janela("veJanCfg", "ONDE SALVAR", (TEM_PASTA ? "" : '<p class="ve-nota" style="margin:0 0 8px">Escolher pastas funciona no Chrome e no Edge do computador (e no app BW). Aqui o projeto e o cache ficam neste navegador e os arquivos exportados vão para os Downloads.</p>')
      + linha("projeto", "PROJETO", "Uma cópia da edição (.bwvideo.json) é salva na pasta a cada mudança.")
      + linha("cache", "CACHE (PROXIES)", "Os proxies novos viram arquivos nessa pasta, em vez de ocupar o navegador.")
      + linha("export", "EXPORTAÇÃO", "Vídeos, áudios e sequências exportados são salvos direto nessa pasta.")
      + '<div class="ve-cfgl"><div><b>PROXY</b><small>Qualidade padrão e se a edição usa os proxies.</small></div><div class="ve-linha" style="margin:0"><select class="ve-sel" id="veCfgCurto"><option value="540">540p</option><option value="720">720p</option><option value="1080">1080p</option></select><label class="ve-px" style="margin:0"><input type="checkbox" id="veCfgUsar"' + (PXCFG.usar ? " checked" : "") + '> usar na edição</label></div></div>'
      + '<p class="ve-nota">O navegador pede licença uma vez por pasta. Se depois de reabrir ele perguntar de novo, toque em 🔓 PERMITIR.</p>');
    $("veCfgCurto").value = String(PXCFG.curto);
    $("veCfgCurto").onchange = function () { PXCFG.curto = Number(this.value); gravarPxCfg(); };
    $("veCfgUsar").onchange = function () { var u = $("veUsarPx"); if (u) { u.checked = this.checked; u.dispatchEvent(new Event("change")); } else { PXCFG.usar = this.checked; gravarPxCfg(); } };
    j.addEventListener("click", async function (e) {
      var b = e.target.closest("[data-pasta]"), rc = e.target.closest("[data-reconectar]"), pd = e.target.closest("[data-padrao]");
      if (b) { try { var h = await window.showDirectoryPicker({id: "bw-ve-" + b.dataset.pasta, mode: "readwrite"}); await pastaPor(b.dataset.pasta, h, b.dataset.esc); abrirCfg(); aviso("📁 " + h.name + (b.dataset.esc === "proj" ? " (só deste projeto) para " : " escolhida para ") + (b.dataset.pasta === "export" ? "a exportação" : b.dataset.pasta === "cache" ? "o cache" : "o projeto") + "."); if (b.dataset.pasta === "projeto") copiaProjeto(); } catch (x) {} }
      if (rc) { var ok = await permissao(PASTAS[rc.dataset.reconectar], true); aviso(ok ? "🔓 Pasta liberada." : "O navegador não liberou a pasta.", !ok); if (ok && rc.dataset.reconectar === "cache") { await carregarProxies(); desenharLib(); } }
      if (pd) { var kp = pd.dataset.padrao; await pastaPor(kp, null, kp !== "projeto" && PASTAP[kp] ? "proj" : ""); abrirCfg(); }
    });
  }

  /* ---------- JANELA DE EXPORTAR ----------
     Bitrates de referência: YouTube (página "recommended upload encoding settings", conferida em 22/11/2026): 4K 35–45 Mbps (24–30 fps) e
     53–68 Mbps (48–60 fps), 1080p 8 Mbps / 12 Mbps, áudio AAC-LC 48 kHz estéreo 384 kbps, MP4, taxa variável. Instagram (guias de 2026):
     1080×1920, H.264 + AAC 48 kHz, 30 fps constante, 3,5–10 Mbps — o app recomprime, então mandar perto do teto. Aqui vão sempre um pouco
     acima do mínimo para a recompressão da plataforma ter detalhe para guardar. */
  var CODECS = [
    {id: "h264", nome: "H.264 · MP4 (o mais compatível)", ext: "mp4", mimes: ["video/mp4;codecs=avc1.640033,mp4a.40.2", "video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc1,opus", "video/mp4"]},
    {id: "hevc", nome: "H.265 / HEVC · MP4 (mesma qualidade, ~metade do tamanho)", ext: "mp4", mimes: ["video/mp4;codecs=hvc1.1.6.L153.B0,mp4a.40.2", "video/mp4;codecs=hvc1,mp4a.40.2", "video/mp4;codecs=hev1.1.6.L153.B0,mp4a.40.2", "video/mp4;codecs=hev1,mp4a.40.2"]},
    {id: "av1", nome: "AV1 (o mais moderno, arquivo pequeno)", ext: "", mimes: ["video/mp4;codecs=av01.0.12M.08,mp4a.40.2", "video/mp4;codecs=av01,opus", "video/webm;codecs=av01,opus", "video/webm;codecs=av1,opus"]},
    {id: "vp9", nome: "VP9 · WebM (web e YouTube)", ext: "webm", mimes: ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp9"]},
    {id: "vp8", nome: "VP8 · WebM (antigo, roda em tudo na web)", ext: "webm", mimes: ["video/webm;codecs=vp8,opus", "video/webm"]}];
  function mimeDe(id) { var c = CODECS.filter(function (x) { return x.id === id; })[0]; if (!c || !window.MediaRecorder) return ""; for (var i = 0; i < c.mimes.length; i++) if (MediaRecorder.isTypeSupported(c.mimes[i])) return c.mimes[i]; return ""; }
  function extDe(mime) { return /mp4/.test(mime) ? "mp4" : "webm"; }
  var PRONTOS = [
    {id: "master", nome: "★ MÁXIMA QUALIDADE", sub: "Master para guardar ou reeditar · tamanho real", curto: 0, fps: 30, mbps: function (w, h, f) { return Math.round(Math.min(160, Math.max(30, w * h * f * 0.4 / 1e6))); }, abps: 320000, cod: ["hevc", "h264", "av1", "vp9"]},
    {id: "yt4k", nome: "YOUTUBE 4K", sub: "2160p · 30 fps · 45 Mbps · AAC 384 kbps", curto: 2160, fps: 30, mbps: 45, abps: 384000, cod: ["h264", "vp9"]},
    {id: "yt4k60", nome: "YOUTUBE 4K 60", sub: "2160p · 60 fps · 68 Mbps · AAC 384 kbps", curto: 2160, fps: 60, mbps: 68, abps: 384000, cod: ["h264", "vp9"]},
    {id: "ytfhd", nome: "YOUTUBE FULL HD", sub: "1080p · 30 fps · 12 Mbps · AAC 384 kbps", curto: 1080, fps: 30, mbps: 12, abps: 384000, cod: ["h264", "vp9"]},
    {id: "ytfhd60", nome: "YOUTUBE FULL HD 60", sub: "1080p · 60 fps · 18 Mbps · AAC 384 kbps", curto: 1080, fps: 60, mbps: 18, abps: 384000, cod: ["h264", "vp9"]},
    {id: "insta", nome: "INSTAGRAM REELS / STORIES", sub: "1080×1920 · 30 fps · 10 Mbps · AAC 48 kHz", curto: 1080, fps: 30, mbps: 10, abps: 256000, cod: ["h264"], aspecto: 9 / 16},
    {id: "instafeed", nome: "INSTAGRAM FEED 4:5", sub: "1080×1350 · 30 fps · 10 Mbps", curto: 1080, fps: 30, mbps: 10, abps: 256000, cod: ["h264"], aspecto: 4 / 5},
    {id: "whats", nome: "WHATSAPP / LEVE", sub: "720p · 30 fps · 4 Mbps · AAC 128 kbps", curto: 720, fps: 30, mbps: 4, abps: 128000, cod: ["h264"]},
    {id: "telao", nome: "TELÃO DE LED", sub: "Tamanho do projeto · 30 fps · alta", curto: 0, fps: 30, mbps: function (w, h) { return Math.round(Math.min(80, Math.max(16, w * h / 1e6 * 14))); }, abps: 320000, cod: ["h264", "hevc"]}];
  function tamSaida(curto) { var f = tamReal(), p2 = function (v) { v = Math.round(v); return v - v % 2; }; if (!curto) return [p2(f[0]), p2(f[1])]; var k = curto / Math.min(f[0], f[1]), w = p2(f[0] * k), h = p2(f[1] * k); if (Math.max(w, h) > 4096) { var r = 4096 / Math.max(w, h); w = p2(w * r); h = p2(h * r); } return [w, h]; }
  var EXP = {aba: "prontos", pronto: "ytfhd", codec: "h264", curto: 0, fps: 30, mbps: 20, abps: 320000, audio: "wav", bits: 24, seq: "png", seqFps: 30, jpgQ: 95, de: 0, ate: 0};
  try { Object.assign(EXP, JSON.parse(localStorage.getItem("ui_ve_exportar") || "{}")); } catch (e) {}
  function opDe() {
    var trO = trecho(), dur = trO ? trO[1] - trO[0] : total();
    if (EXP.aba === "audio") { var am = EXP.audio === "m4a" ? (MediaRecorder.isTypeSupported("audio/mp4;codecs=mp4a.40.2") ? "audio/mp4;codecs=mp4a.40.2" : MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "") : EXP.audio === "opus" ? (MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "") : "";
      var kbA = EXP.audio === "wav" ? 48 * 2 * EXP.bits : EXP.audio === "m4a" ? 320 : 192; return {audio: EXP.audio, mime: am, abps: EXP.audio === "m4a" ? 320000 : 192000, bits: EXP.bits, ext: EXP.audio === "wav" ? "wav" : EXP.audio === "m4a" ? "m4a" : "webm", bytes: dur * kbA * 1000 / 8, desc: EXP.audio === "wav" ? "WAV · 48 kHz · " + EXP.bits + " bits · sem perda" : EXP.audio === "m4a" ? "M4A · AAC 320 kbps" : "WebM · Opus 192 kbps", ok: EXP.audio === "wav" || !!am}; }
    if (EXP.aba === "seq") { var sa = tamSaida(EXP.curto), nq = Math.ceil(Math.max(0, (trO ? trO[1] : (EXP.ate || dur)) - (trO ? trO[0] : (EXP.de || 0))) * EXP.seqFps); return {seq: EXP.seq, saida: sa, fps: EXP.seqFps, q: EXP.jpgQ / 100, n: nq, bytes: nq * sa[0] * sa[1] * (EXP.seq === "png" ? 1.6 : 0.25), desc: (EXP.seq === "png" ? "PNG (sem perda)" : "JPEG " + EXP.jpgQ + "%") + " · " + sa[0] + "×" + sa[1] + " · " + EXP.seqFps + " quadros/s · " + nq + " imagens", ok: true}; }
    var pr = EXP.aba === "prontos" ? PRONTOS.filter(function (x) { return x.id === EXP.pronto; })[0] : null, curto = pr ? pr.curto : EXP.curto, fps = pr ? pr.fps : EXP.fps, sa2 = tamSaida(curto);
    var mime = "", cod = ""; (pr ? pr.cod : [EXP.codec]).some(function (k) { var mm = mimeDe(k); if (mm) { mime = mm; cod = k; } return !!mm; });
    var mbps = pr ? (typeof pr.mbps === "function" ? pr.mbps(sa2[0], sa2[1], fps) : pr.mbps) : EXP.mbps, abps = pr ? pr.abps : EXP.abps;
    var cn = CODECS.filter(function (x) { return x.id === cod; })[0];
    return {mime: mime, ext: mime ? extDe(mime) : "mp4", vbps: mbps * 1e6, abps: abps, fps: fps, saida: sa2, bytes: dur * (mbps * 1e6 + abps) / 8, nome: (P.nome || "video-brightway") + (pr ? "-" + pr.id : "-" + cod + "-" + sa2[1] + "p"), aspecto: pr && pr.aspecto,
      desc: sa2[0] + "×" + sa2[1] + " · " + fps + " fps · " + (cn ? cn.nome.split(" (")[0] : "—") + " · " + mbps + " Mbps · áudio " + Math.round(abps / 1000) + " kbps", ok: !!mime};
  }
  function abrirExportar() {
    if (!P.clips.length) { aviso("A linha do tempo está vazia.", true); return; }
    if (pad().exp && EXPPAD !== (P.pid || "") + pad().exp && PRONTOS.some(function (x) { return x.id === pad().exp; })) { EXP.aba = "prontos"; EXP.pronto = pad().exp; EXPPAD = (P.pid || "") + pad().exp; }   /* MEUS PADRÕES: o formato preferido já vem escolhido (uma vez por projeto aberto) */
    var disp = CODECS.map(function (c) { return {c: c, m: mimeDe(c.id)}; });
    var j = janela("veJanExp", "EXPORTAR", '<div class="ve-exp-abas" role="tablist">' + [["prontos", "PRONTOS"], ["perso", "PERSONALIZADO"], ["audio", "SÓ O ÁUDIO"], ["seq", "SEQUÊNCIA DE IMAGENS"], ["pro", "PROFISSIONAL"]].map(function (a) { return '<button type="button" class="ve-bt" role="tab" data-exaba="' + a[0] + '">' + a[1] + "</button>"; }).join("") + "</div>"
      + '<div class="ve-exp-pn" data-pn="prontos"><div class="ve-exp-cards">' + PRONTOS.map(function (p) { return '<button type="button" class="ve-exp-card" data-pronto="' + p.id + '"><b>' + p.nome + "</b><small>" + p.sub + "</small></button>"; }).join("") + "</div></div>"
      + '<div class="ve-exp-pn" data-pn="perso"><div class="ve-exp-grade"><label>Codec <select class="ve-sel" id="veExCod">' + disp.map(function (d) { return '<option value="' + d.c.id + '"' + (d.m ? "" : " disabled") + ">" + d.c.nome + (d.m ? "" : " — não grava neste navegador") + "</option>"; }).join("") + '</select></label>'
      + '<label>Resolução <select class="ve-sel" id="veExRes"><option value="0">Tamanho do projeto</option><option value="2160">4K (2160p)</option><option value="1440">2K (1440p)</option><option value="1080">Full HD (1080p)</option><option value="720">HD (720p)</option></select></label>'
      + '<label>Quadros por segundo <select class="ve-sel" id="veExFps"><option>24</option><option>25</option><option>30</option><option>50</option><option>60</option></select></label>'
      + '<label>Taxa de vídeo (Mbps) <input class="ve-sel" id="veExMbps" type="number" min="1" max="200" step="1"></label>'
      + '<label>Áudio <select class="ve-sel" id="veExAbps"><option value="128000">128 kbps</option><option value="192000">192 kbps</option><option value="256000">256 kbps</option><option value="320000">320 kbps</option><option value="384000">384 kbps (YouTube)</option></select></label></div><p class="ve-nota" id="veExSug"></p></div>'
      + '<div class="ve-exp-pn" data-pn="audio"><div class="ve-exp-cards">' + [["wav", "WAV SEM PERDA", "48 kHz · 24 bits · para mixar e masterizar"], ["m4a", "M4A · AAC 320", "Leve e compatível · celular, WhatsApp, podcast"], ["opus", "OPUS · WebM", "O menor arquivo com boa qualidade · web"]].map(function (a) { return '<button type="button" class="ve-exp-card" data-audio="' + a[0] + '"><b>' + a[1] + "</b><small>" + a[2] + "</small></button>"; }).join("") + '</div><label class="ve-px"><input type="checkbox" id="veEx16"> WAV em 16 bits (CD) em vez de 24</label></div>'
      + '<div class="ve-exp-pn" data-pn="seq"><div class="ve-exp-cards">' + [["png", "PNG", "Sem perda · para compor, telão e After Effects"], ["jpg", "JPEG", "Arquivos menores · revisão e miniaturas"]].map(function (a) { return '<button type="button" class="ve-exp-card" data-seq="' + a[0] + '"><b>' + a[1] + "</b><small>" + a[2] + "</small></button>"; }).join("") + '</div>'
      + '<div class="ve-exp-grade"><label>Resolução <select class="ve-sel" id="veExSRes"><option value="0">Tamanho do projeto</option><option value="2160">4K (2160p)</option><option value="1080">1080p</option><option value="720">720p</option></select></label><label>Quadros por segundo <select class="ve-sel" id="veExSFps"><option>12</option><option>24</option><option>25</option><option>30</option><option>60</option></select></label>'
      + '<label>De (s) <input class="ve-sel" id="veExDe" type="number" min="0" step="0.1"></label><label>Até (s) <input class="ve-sel" id="veExAte" type="number" min="0" step="0.1"></label><label>Qualidade do JPEG <input class="ve-sel" id="veExQ" type="number" min="50" max="100" step="1"></label></div>'
      + '<p class="ve-nota">' + (TEM_PASTA ? "Com uma PASTA DE EXPORTAÇÃO escolhida (⚙), cada quadro vai direto para ela — o melhor para sequências longas. Sem pasta, sai um .zip." : "As imagens saem num .zip. Sequência longa em PNG pesa muito: prefira JPEG ou um trecho.") + "</p></div>"
      + '<div class="ve-exp-pn" data-pn="pro"><div class="ve-exp-cards">' + [["ProRes 422 HQ", "Master de edição (Premiere, Final Cut, DaVinci)"], ["ProRes 4444", "Com transparência · motion e chroma"], ["DNxHR HQX", "Master 10 bits para Windows"], ["H.265 10 bits", "HDR e cor com mais tons"]].map(function (a) { return '<button type="button" class="ve-exp-card off" disabled aria-disabled="true"><b>' + a[0] + "</b><small>" + a[1] + " · disponível em breve no app BW</small></button>"; }).join("") + '</div><p class="ve-nota">Esses formatos de estúdio precisam do programa do computador (o navegador não grava neles). Vão chegar pelo app BW, que já tem o FFmpeg.</p></div>'
      + (Object.keys(RC).length ? '<label style="display:flex;gap:6px;align-items:center;margin:6px 0 0;text-transform:none;font-weight:600"><input type="checkbox" id="veExPrev"' + (USARPREV ? " checked" : "") + '> Usar os itens já renderizados (mais rápido; esses motions saem na qualidade do render)</label>' : "")
      + '<div class="ve-exp-res" id="veExRes2"></div><div class="ve-linha"><button class="ve-bt pri" type="button" id="veExIr">⬇ EXPORTAR</button><button class="ve-bt ic" type="button" id="veExPasta" title="Onde salvar" aria-label="Onde salvar">⚙</button><button class="ve-bt" type="button" data-fechar>CANCELAR</button></div><div id="veExGpu"></div>');   /* embaixo dos botões: o aviso chega depois e não pode empurrar o EXPORTAR do lugar */
    var g = function (id) { return $(id); };
    j.addEventListener("click", function (e) { if (e.target && e.target.id === "veExInteiro") { e.preventDefault(); limparES(); g("veExDe").disabled = g("veExAte").disabled = false; g("veExDe").value = EXP.de = 0; g("veExAte").value = EXP.ate = Math.round(total() * 10) / 10; att(); } });
    g("veExCod").value = EXP.codec; g("veExRes").value = String(EXP.curto); g("veExFps").value = String(EXP.fps); g("veExMbps").value = EXP.mbps; g("veExAbps").value = String(EXP.abps);
    g("veEx16").checked = EXP.bits === 16; g("veExSRes").value = String(EXP.curto); g("veExSFps").value = String(EXP.seqFps); var trJ = trecho(); if (trJ) { EXP.de = Math.round(trJ[0] * 10) / 10; EXP.ate = Math.round(trJ[1] * 10) / 10; } g("veExDe").value = EXP.de || 0; g("veExAte").value = EXP.ate || Math.round(total() * 10) / 10; g("veExDe").disabled = g("veExAte").disabled = !!trJ; g("veExQ").value = EXP.jpgQ;
    function att() {
      try { localStorage.setItem("ui_ve_exportar", JSON.stringify(EXP)); } catch (e) {}
      j.querySelectorAll("[data-exaba]").forEach(function (b) { b.classList.toggle("on", b.dataset.exaba === EXP.aba); b.setAttribute("aria-selected", b.dataset.exaba === EXP.aba); });
      j.querySelectorAll("[data-pn]").forEach(function (p) { p.hidden = p.dataset.pn !== EXP.aba; });
      j.querySelectorAll("[data-pronto]").forEach(function (b) { b.classList.toggle("on", b.dataset.pronto === EXP.pronto); });
      j.querySelectorAll("[data-audio]").forEach(function (b) { b.classList.toggle("on", b.dataset.audio === EXP.audio); });
      j.querySelectorAll("[data-seq]").forEach(function (b) { b.classList.toggle("on", b.dataset.seq === EXP.seq); });
      var sa = tamSaida(EXP.curto); g("veExSug").textContent = "Sugestão para " + sa[0] + "×" + sa[1] + " a " + EXP.fps + " fps: " + Math.round(Math.max(8, sa[0] * sa[1] * EXP.fps * 0.15 / 1e6)) + "–" + Math.round(Math.max(12, sa[0] * sa[1] * EXP.fps * 0.3 / 1e6)) + " Mbps (mais = mais nítido e maior).";
      var o = opDe(), f = tamReal(), av = "";
      if (o.aspecto && Math.abs(f[0] / f[1] - o.aspecto) > 0.02) av = '<br><span class="dn">⚠ O projeto não está em ' + (o.aspecto < 0.6 ? "9:16" : "4:5") + ' — o vídeo sai no formato do projeto. Troque o formato lá no alto se quiser o tamanho exato.</span>';
      if (EXP.aba === "pro") { g("veExRes2").innerHTML = '<span class="md">Escolha outra aba para exportar agora.</span>'; g("veExIr").disabled = true; return; }
      g("veExRes2").innerHTML = (o.ok ? "<b>Sai:</b> " + o.desc : '<span class="dn">⚠ Este navegador não grava nesse formato — escolha outro.</span>') + "<br><b>Tamanho:</b> ≈ " + mb(o.bytes) + " · <b>leva:</b> " + (o.seq ? "≈ " + tempoTxt(o.n * 0.12) : fmtT(trecho() ? trecho()[1] - trecho()[0] : total()) + " (o tempo do vídeo — deixe a tela aberta)") + (trecho() ? '<br><b style="color:#5FD4FF">⟦ ⟧ Só o trecho marcado:</b> ' + fmtT(trecho()[0]) + " → " + fmtT(trecho()[1]) + ' · <a href="#" id="veExInteiro" style="color:inherit">exportar o vídeo inteiro</a>' : "") + "<br><b>Vai para:</b> " + (PASTAS.export ? "📁 " + esc(PASTAS.export.name) : "Downloads") + av;
      g("veExIr").disabled = !o.ok;
    }
    j.addEventListener("click", function (e) { var a = e.target.closest("[data-exaba]"), p = e.target.closest("[data-pronto]"), au = e.target.closest("[data-audio]"), sq = e.target.closest("[data-seq]");
      if (a) EXP.aba = a.dataset.exaba; if (p) EXP.pronto = p.dataset.pronto; if (au) EXP.audio = au.dataset.audio; if (sq) EXP.seq = sq.dataset.seq; if (a || p || au || sq) att(); });
    j.addEventListener("change", function () { EXP.codec = g("veExCod").value; EXP.curto = Number(EXP.aba === "seq" ? g("veExSRes").value : g("veExRes").value) || 0; EXP.fps = Number(g("veExFps").value) || 30; EXP.mbps = lim(Number(g("veExMbps").value) || 20, 1, 200); EXP.abps = Number(g("veExAbps").value) || 320000;
      EXP.bits = g("veEx16").checked ? 16 : 24; EXP.seqFps = Number(g("veExSFps").value) || 30; EXP.de = Math.max(0, Number(g("veExDe").value) || 0); EXP.ate = Math.max(0, Number(g("veExAte").value) || 0); EXP.jpgQ = lim(Number(g("veExQ").value) || 95, 50, 100); att(); });
    g("veExPasta").onclick = abrirCfg;
    g("veExIr").onclick = function () { var o = opDe(); if (!o.ok) return; var pv = g("veExPrev"); USARPREV = !!(pv && pv.checked); fecharJan(j); if (o.seq) exportarSequencia(o); else exportar(o); };
    gpuLer().then(function () { gpuNoExportar(); });
    att();
  }

  /* ---------- SEQUÊNCIA DE IMAGENS: quadro a quadro, cada vídeo posto no ponto exato antes da foto ---------- */
  function esperarQuadro() { return new Promise(function (ok) { var t0 = performance.now(); (function v() { var falta = Object.keys(EL).some(function (k) { var e = EL[k].e; return e.tagName === "VIDEO" && (e.seeking || e.readyState < 2) && e.getAttribute("src"); }); if (!falta || performance.now() - t0 > 6000) ok(); else setTimeout(v, 15); })(); }); }
  async function exportarSequencia(o) {
    parar(); var cancel = false, trS = trecho(), ini = trS ? trS[0] : Math.max(0, EXP.de || 0), fim = trS ? trS[1] : Math.min(total(), EXP.ate || total()); if (fim <= ini) fim = total();
    var n = Math.max(1, Math.ceil((fim - ini) * o.fps)), base = (P.nome || "video-brightway").replace(/[^\w\-]+/g, "-"), ext = o.seq === "png" ? "png" : "jpg", tipo = o.seq === "png" ? "image/png" : "image/jpeg";
    var pasta = PASTAS.export && (await permissao(PASTAS.export, true)) ? PASTAS.export : null, sub = null, zip = null;
    if (pasta) { try { sub = await pasta.getDirectoryHandle(base + "-" + ext + "-" + Date.now().toString(36), {create: true}); } catch (e) { sub = null; } }
    if (!sub) { if (!window.JSZip) await new Promise(function (ok) { var sc = document.createElement("script"); sc.src = "assets/jszip.min.js"; sc.onload = sc.onerror = ok; document.head.appendChild(sc); });   /* compactador só quando precisa (cópia local, sem internet) */
      if (!window.JSZip) { aviso("Não carreguei o compactador (.zip). Escolha uma PASTA DE EXPORTAÇÃO no ⚙.", true); return; } zip = new JSZip(); }
    usarOriginais(true); tamanhoReal(true, o.saida);
    var t0 = performance.now(); ocup(1); GRAV = {prog: function () {}, fim: function () {}, cancelar: function () { cancel = true; }};
    try {
      for (var i = 0; i < n && !cancel; i++) {
        T = ini + i / o.fps; desenhar(); await esperarQuadro(); desenhar();
        var b = await new Promise(function (ok) { cv.toBlob(ok, tipo, o.q); }); if (!b) throw new Error("o navegador não gerou a imagem");
        var nome = base + "_" + String(i + 1).padStart(5, "0") + "." + ext;
        if (sub) { var fh = await sub.getFileHandle(nome, {create: true}), w = await fh.createWritable(); await w.write(b); await w.close(); } else zip.file(nome, b);
        var p = (i + 1) / n, gasto = (performance.now() - t0) / 1000; $("veProg").value = p; $("veOcupTxt").textContent = "Gerando as imagens · " + (i + 1) + " de " + n + " · faltam " + tempoTxt(gasto * (1 - p) / p);
      }
      if (!cancel && zip) { $("veOcupTxt").textContent = "Compactando o .zip…"; var zb = await zip.generateAsync({type: "blob", compression: "STORE"}), un = base + "-" + ext + ".zip", ok2 = await salvarNaPasta("export", un, zb);
        var a = document.createElement("a"), u = URL.createObjectURL(zb); if (!ok2) { a.href = u; a.download = un; document.body.appendChild(a); a.click(); a.remove(); } setTimeout(function () { URL.revokeObjectURL(u); }, 60000); window.__veSaida = {blob: zb, tipo: "application/zip", bytes: zb.size, nome: un, quadros: n}; }
      if (!cancel && sub) window.__veSaida = {pasta: sub.name, quadros: n, tipo: tipo, nome: sub.name};
      aviso(cancel ? "Sequência cancelada." : "🖼 " + n + " imagens prontas" + (sub ? " na pasta " + pasta.name + "/" + sub.name : " no .zip") + ".");
    } catch (e) { aviso("A sequência parou: " + (e && e.message || e), true); }
    finally { GRAV = null; tamanhoReal(false); usarOriginais(false); ocup(0); }
  }
  /* ---------- começo: volta o que estava aberto ---------- */
  (async function () {
    /* 22/11 (iPhone mostrava o layout antigo, "travado"): reabrir as mídias/pastas/proxies guardadas pode demorar ou falhar no Safari —
       nada disso pode impedir o editor de ficar PRONTO. Erro aqui só avisa; o editor abre do mesmo jeito. */
    try {
    var ms = (await tx("midias", "readonly", function (s) { return s.getAll(); })) || [];
    try { if (await cofreAbrir()) { var fichas = await cofreFichas(), tem0 = {}; ms.forEach(function (x) { tem0[x.id] = 1; });   /* 22/12: banco apagado → as fichas voltam do cofre */
        for (var fi = 0; fi < fichas.length; fi++) { var fc0 = fichas[fi]; if (!fc0 || !fc0.id || tem0[fc0.id]) continue; var fic = {id: fc0.id, nome: fc0.nome, tipo: fc0.tipo, dur: fc0.dur || 0, capa: fc0.capa || "", cofre: fc0.cofre, bytes: fc0.bytes}; if (fc0.cr) { fic.cr = fc0.cr; fic.crCriado = fc0.crCriado; }
          ms.push(fic); COFRE_VOLTOU++; try { await tx("midias", "readwrite", function (s) { return s.put(fic); }); } catch (e) {} } } } catch (e) {}
    for (var i = 0; i < ms.length; i++) { try { if (ms[i].cofre && !ms[i].blob) { var bc = await cofreLer(ms[i].cofre); if (bc) ms[i].blob = bc; else { MID[ms[i].id] = {id: ms[i].id, nome: ms[i].nome, tipo: ms[i].tipo, blob: new Blob([]), url: "", dur: ms[i].dur || 5, bytes: ms[i].bytes || 0, capa: ms[i].capa || "", falta: true, ruim: true, off: 1}; continue; } } if (ms[i].tipo === "video" && !(ms[i].dur && ms[i].capa)) { try { var mt = await tx("cfg", "readonly", function (st) { return st.get("meta:" + ms[i].id); }); if (mt) { ms[i].dur = ms[i].dur || mt.dur; ms[i].capa = ms[i].capa || mt.capa; } } catch (e) {} }
      if (ms[i].refs && ms[i].avchd) {   /* take de filmadora lido no lugar: reabre todos os pedaços */
        var fal = {id: ms[i].id, nome: ms[i].nome, tipo: "video", blob: new Blob([]), url: "", dur: ms[i].dur || 5, capa: ms[i].capa || "", ref: 1, falta: true, ruim: true}, arqsA = [], okA = !!(window.BWAvchd && avNoLugar());
        for (var qa = 0; okA && qa < ms[i].refs.length; qa++) { var fa = await abrirRef({id: ms[i].id, ref: ms[i].refs[qa]}); if (!fa) okA = false; else arqsA.push(fa); }
        if (!okA) { MID[ms[i].id] = fal; continue; }
        try { var ma = await porAvchd(arqsA, ms[i].nome, null, ms[i].id, ms[i].dur, ms[i].capa); ma.ref = 1; delete ma.soAgora; } catch (e) { MID[ms[i].id] = fal; }
        continue; }
      var eRef = !!(ms[i].ref && !ms[i].blob);
      if (eRef) { var fr = CEL ? null : await abrirRef(ms[i]);
        if (!fr && CEL) { try { var pxr = await tx("proxies", "readonly", function (s) { return s.get(ms[i].id); }); var pxb = pxr && (pxr.blob || (pxr.cofre ? await cofreLer(pxr.cofre) : null)); if (pxb && pxb.size) fr = new File([pxb], ms[i].nome, {type: "video/mp4"}); } catch (e) {} if (fr) { try { await tx("midias", "readwrite", function (s) { return s.put({id: ms[i].id, nome: ms[i].nome, tipo: ms[i].tipo, blob: fr, dur: ms[i].dur, capa: ms[i].capa || ""}); }); } catch (e) {} eRef = false; } else REFP.push({id: ms[i].id, falta: 1}); }   /* 04/12 (Android: "13 arquivos não achados no HD"): no celular o atalho do arquivo se perde ao recarregar — a cópia leve guardada vira a mídia */
        if (!fr) { MID[ms[i].id] = {id: ms[i].id, nome: ms[i].nome, tipo: ms[i].tipo, blob: new Blob([]), url: "", dur: ms[i].dur || 5, capa: ms[i].capa || "", ref: 1, falta: true, ruim: true}; continue; } ms[i].blob = fr; }
      var mm = await porMidia(ms[i].blob, ms[i].nome, ms[i].tipo, ms[i].id, ms[i].dur, ms[i].capa, true); if (eRef) mm.ref = 1; if (ms[i].cr) { mm.cr = ms[i].cr; mm.crCriado = ms[i].crCriado; mm.criacao = true; } } catch (e) {} }
    await carregarPastas(); try { await pfCarregar(); } catch (e) {} await carregarProxies(); if (MUDAS) try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("proxy", MUDAS + " cópia(s) leve(s) SEM SOM jogada(s) fora ao abrir (serão refeitas com som)"); } catch (e) {} setTimeout(function () { try { proxyAuto(); } catch (e) {} }, 4000);
    var st = await tx("estado", "readonly", function (s) { return s.get("atual"); });
    try { if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(function (e) { window.__veEspaco = {usado: e.usage || 0, cota: e.quota || 0, t: Date.now()}; }); } catch (e) {}
    /* 18/12: pede ao aparelho armazenamento PROTEGIDO (sem isso o Android/Chrome pode apagar o banco do editor inteiro quando falta espaço) */
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(function (ja) { return ja || navigator.storage.persist(); }).then(function (ok) { window.__vePersist = !!ok; }, function () { window.__vePersist = false; }); } catch (e) {}
    /* 18/12: banco voltou sem nenhum projeto, mas a 2ª cópia existe → o banco foi apagado/perdido: recupera o projeto (inteiro, para a lista) e anota no 🩺 */
    try { var seg = JSON.parse(localStorage.getItem("ui_ve_seguro") || "null"), lp = await projLista();
      if (seg && seg.p && seg.p.clips && seg.p.clips.length && !lp.some(function (x) { return x.id === "proj:" + seg.pid; })) {
        var semNada = !lp.length && !(st && st.p && st.p.clips && st.p.clips.length), mn = Math.round((Date.now() - seg.t) / 60000);
        await gravarRegs([{id: "proj:" + seg.pid, nome: seg.nome, mod: seg.t, dur: projFim(seg.p), n: seg.p.clips.length, capa: "", p: seg.p}, {id: "bk:" + seg.pid + ":" + seg.t, bk: 1, pid: seg.pid, nome: seg.nome, mod: seg.t, dur: projFim(seg.p), n: seg.p.clips.length, motivo: "recuperado da 2ª cópia", p: seg.p}], "recuperar 2ª cópia");
        if (semNada) st = {id: "atual", p: JSON.parse(JSON.stringify(seg.p))};   /* 22/12: abre direto — o que não tiver arquivo fica marcado para religar */
        if (!seg.p.mi && seg.mi) seg.p.mi = seg.mi;
        RELIGAR = {}; Object.keys(seg.mi || {}).forEach(function (k) { var q = seg.mi[k]; if (q && !ms.some(function (x) { return x.id === k; })) RELIGAR[q[0] + "|" + q[1]] = k; });
        window.__veRecuperou = {nome: seg.nome, n: seg.p.clips.length, mn: mn, semNada: semNada, midias: ms.length};
        setTimeout(function () { try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("BANCO_APAGADO", (semNada ? "o banco do editor voltou SEM NENHUM projeto" : "o projeto aberto sumiu do banco") + " (mídias no banco: " + ms.length + ") · “" + seg.nome + "” (" + seg.p.clips.length + " takes, salvo há " + mn + " min) recuperado da 2ª cópia", 3); } catch (e) {} }, 2500);
        setTimeout(function () { aviso(Object.keys(RELIGAR).length ? "Projeto recuperado. Importe os vídeos de novo e abra em Projetos." : "Projeto “" + String(seg.nome).slice(0, 30) + "” recuperado da cópia de segurança.", Object.keys(RELIGAR).length > 0); }, 2200); } } catch (e) {}
    if (st && st.p && Array.isArray(st.p.clips)) { P = st.p; for (var k = 0; k < P.clips.length; k++) { var c = P.clips[k]; if (c.mid && !MID[c.mid] && c.mid.indexOf("som-") === 0) { var ix = SONS.map(function (s) { return "som-" + s[1].toLowerCase().replace(/\s+/g, "-"); }).indexOf(c.mid); if (ix >= 0) try { await porSom(ix); } catch (e) {} } }
      if (window.VEModelos && VEModelos.garantir) { try { await VEModelos.garantir(P); } catch (e) {} }   /* espaços e música de modelo são refeitos (não ficam guardados) */
      if (COFRE_VOLTOU) setTimeout(function () { try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("BANCO_APAGADO", COFRE_VOLTOU + " mídia(s) voltaram do COFRE (o banco do editor estava sem elas)", 3); } catch (e) {} }, 2500);
      var nOff = offlineMarcar(P); if (nOff) { window.__veOffAbrir = nOff; setTimeout(function () { try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("salvar", nOff + " mídia(s) sem arquivo ao abrir — os takes ficaram marcados para religar", 2); } catch (e) {} aviso("🔗 " + nOff + " mídia(s) sem arquivo. Toque em RELIGAR na biblioteca.", true); }, 2600); } }   /* 14/12: elemento/motion não tem mídia — sumia do projeto ao reabrir o editor */
    } catch (e0) { console.warn("começo do editor", e0); try { aviso("Parte do projeto guardado não abriu (" + (e0 && e0.message || e0) + ") — o editor segue.", true); } catch (x) {} }
    try { await pastasProjLer(); } catch (e) {}   /* as pastas do projeto que voltou */
    PRONTO = true;   /* 18/12: daqui em diante pode gravar (antes disso o P ainda não é o projeto guardado) */
    try { var rv = JSON.parse(localStorage.getItem("ui_ve_render_vivo") || "null"); if (rv) { renderMarca(null); window.__veRenderCaiu = rv; var mn = Math.round((Date.now() - rv.t) / 60000);
        setTimeout(function () { try { if (window.VEDiag && VEDiag.nota) VEDiag.nota("RENDER_CAIU", "o app fechou DURANTE o render há " + mn + " min · etapa: " + rv.etapa + " · " + rv.n + " takes · players abertos " + rv.players, 3); } catch (e) {} }, 2500);
        setTimeout(function () { aviso("O app fechou no render. O projeto foi guardado antes — confira em Projetos.", true); }, 1500); } } catch (e) {}
    formato(); desenharFerramentas(); desenharLib(); montarCache(); if (colarEmendas() || SALVAR_DEPOIS) guardar(); desenharTL(); desenharProp(); desenhar(); try { mixAgendar(); } catch (e) {} window.__veProntoOk = true; try { refBarra(); } catch (e) {}
    if (window.BWMascara) BWMascara.carregar(Object.keys(MID)).then(function () { desenharProp(); desenhar(); });
    await chegouCriacao();
    try { var qmo = new URLSearchParams(location.search).get("motion");   /* 14/12 (dono: "direciona para o editor, mas não traz o modelo escolhido"): motions.html → USAR NO EDITOR já põe o motion na linha do tempo, escolhido, com os ajustes abertos */
      if (qmo && window.BWMotionsVE && BWMotionsVE.POR[qmo]) { window.__veSemEntrada = 1; var cq = addElemento("mo:" + qmo, T); if (cq && BWMotionsVE.POR[qmo].tela) { cq.cor = "#1FB6FF"; } SEL = cq.id; tudo(); try { history.replaceState(null, "", location.pathname); } catch (e) {} setTimeout(function () { try { if (window.VEApp && VEApp.abrir) VEApp.abrir("g:elem"); else abrirGrupo("ve-elem"); } catch (e) {} }, 400); } } catch (e) {}
    try { if (P.clips.length && !P.pid) projGuardar();   /* o projeto que já existia entra na lista */
      if ((!navigator.webdriver || window.__veEntradaTeste) && !/[?&](criacao|p|voltar|controle|diag)=/.test(location.search) && !window.__veSemEntrada) entrada(); } catch (e) {}
  })();
  /* 22/11: cada AÇÃO de botão/tecla (aparar, dividir, duplicar, apagar, colar, pôr take/texto) é um passo próprio do desfazer — antes, duas ações
     feitas em menos de 0,3 s viravam um passo só e o ↶ desfazia as duas (o histórico que espera é para arrastes, não para cliques) */
  [["aparar", function (f) { aparar = f; }, function () { return aparar; }], ["dividir", function (f) { dividir = f; }, function () { return dividir; }],
   ["duplicar", function (f) { duplicar = f; }, function () { return duplicar; }], ["apagar", function (f) { apagar = f; }, function () { return apagar; }],
   ["colar", function (f) { colar = f; }, function () { return colar; }], ["colarAtrib", function (f) { colarAtrib = f; }, function () { return colarAtrib; }],
   ["addClip", function (f) { addClip = f; }, function () { return addClip; }], ["addTexto", function (f) { addTexto = f; }, function () { return addTexto; }]].forEach(function (q) {
    var orig = q[2](); q[1](function () { gravarHist(); var r = orig.apply(this, arguments); gravarHist(); return r; }); });
  window.addEventListener("bw-cor-lut", function () { if (!TOCANDO) desenhar(); });
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#veLegLib")) abrirLegendas(); });
  desenharProp = (function (f) { return function () { var r = f.apply(this, arguments); try { duckGrafico(); } catch (e) {} return r; }; })(desenharProp);
  /* 08/12: comandos desta tela para o assistente (BWComandos, layout.js) — cada um chama a MESMA função do botão */
  (function () { var precisa = function (fn) { return function () { var c = sel(); if (!c) return "Escolha um take primeiro."; return fn(c); }; };
    var lista = [
      {id: "ve.tocar", nome: "Tocar", frases: ["tocar", "dar play", "play", "reproduzir", "toca o video"], fn: function () { if (!TOCANDO) tocar(); }},
      {id: "ve.parar", nome: "Pausar", frases: ["pausar", "parar", "pause", "para o video"], fn: function () { if (TOCANDO) parar(); }},
      {id: "ve.inicio", nome: "Ir para o começo", frases: ["ir para o comeco", "voltar para o comeco", "voltar ao inicio", "ir para o inicio"], fn: function () { irPara(0); }},
      {id: "ve.dividir", nome: "Dividir na agulha", frases: ["dividir", "cortar aqui", "dividir aqui", "dividir o take"], fn: function () { dividir(); }},
      {id: "ve.apararIni", nome: "Cortar o começo até a agulha", frases: ["cortar o comeco", "aparar o comeco", "tirar o comeco"], fn: function () { aparar("ini"); }},
      {id: "ve.apararFim", nome: "Cortar o fim a partir da agulha", frases: ["cortar o fim", "aparar o fim", "tirar o fim", "cortar o final"], fn: function () { aparar("fim"); }},
      {id: "ve.desfazer", nome: "Desfazer", frases: ["desfazer", "desfaz", "volta o que eu fiz"], fn: function () { desfazer(); }},
      {id: "ve.refazer", nome: "Refazer", frases: ["refazer", "refaz"], fn: function () { refazer(); }},
      {id: "ve.duplicar", nome: "Duplicar o take", frases: ["duplicar", "duplicar o take", "duplica"], fn: precisa(function () { duplicar(); })},
      {id: "ve.apagar", nome: "Apagar o take", frases: ["apagar o take", "excluir o take", "apagar take", "tirar o take"], fn: precisa(function () { apagar(); })},
      {id: "ve.texto", nome: "Pôr um texto", frases: ["por um texto", "novo texto", "adicionar texto", "colocar texto", "inserir texto"], fn: function () { addTexto(); }},
      {id: "ve.pausas", nome: "Tirar pausas", frases: ["tirar pausas", "tirar as pausas", "cortar os silencios", "tirar silencios", "remover pausas"], fn: precisa(function (c) { abrirPausas(c); })},
      {id: "ve.pelotexto", nome: "Cortar pelo texto", frases: ["cortar pelo texto", "tirar os vicios", "editar pelo texto", "escrever a fala"], fn: precisa(function (c) { abrirTexto(c); })},
      {id: "ve.normalizar", nome: "Normalizar o volume", frases: ["normalizar", "normalizar o volume", "normalizar o som", "arrumar o volume"], fn: precisa(function (c) { normalizar(c); })},
      {id: "ve.legendas", nome: "Legenda automática", frases: ["legenda automatica", "gerar legenda", "fazer legenda", "criar legenda", "legendar"], fn: function () { abrirLegendas(); }},
      {id: "ve.padroes", nome: "Meus padrões", frases: ["meus padroes", "abrir meus padroes", "padroes"], fn: function () { abrirPadroes(); }},
      {id: "ve.exportar", nome: "Abrir a janela de exportar", frases: ["exportar", "exportar o video", "renderizar", "gerar o video", "salvar o video"], fn: function () { abrirExportar(); }}];
    window.__bwCmds = (window.__bwCmds || []).concat(lista); if (window.BWComandos) BWComandos.registrar(lista); })();
  /* 16/12 AJUSTE RÁPIDO (faixa do celular: um ajuste por vez, com barra e ◆) — lê e grava nos MESMOS campos dos painéis */
  var RAPN = {crE: [0, 45, "%", 0], crD: [0, 45, "%", 0], crC: [0, 45, "%", 0], crB: [0, 45, "%", 0], vol: [0, 200, "%", 100], fin: [0, 5, "s", 0], fout: [0, 5, "s", 0], op: [0, 100, "%", 100], esc: [5, 300, "%", 100], giro: [-180, 180, "°", 0], x: [-80, 80, "%", 0], y: [-80, 80, "%", 0]};
  function rapInfo(k) { var c = sel(); if (!c) return null; var R = RAPN[k], g = !R; if (g) { if (!window.BWCor || BWCor.CHAVES.indexOf(k) < 0) return null; R = [-100, 100, "", 0]; }
    var cr = /^cr[EDCB]$/.test(k), rel = lim(T - c.ini, 0, c.dur), kfOk = !cr && k !== "fin" && k !== "fout", kk2 = g ? "g:" + k : k, a = kfOk && c.kf && c.kf[kk2] || [], fd = k === "fin" || k === "fout";
    var v = g ? (a.length ? kfVal(a, rel) : c.grade && +c.grade[k] || 0) : a.length ? kfVal(a, rel) : k === "vol" ? (c.vol == null ? 100 : c.vol) : fd || cr ? (+c[k] || 0) : kfBase(c, k);
    return {v: Math.round(v * 10) / 10, min: R[0], max: fd ? Math.max(0.1, Math.min(5, Math.floor(c.dur * 5) / 10)) : R[1], un: R[2], padrao: R[3], passo: fd ? 0.1 : 1, kf: kfOk, pontos: a.length, naAg: kfOk && kfTem(c, kk2, rel) >= 0, trava: !!c.trava}; }
  function rapSet(k, v) { var c = sel(), i = rapInfo(k); if (!c || !i || c.trava) return; v = lim(+v, i.min, i.max); if (!isFinite(v)) return;
    if (!RAPN[k]) { if (c.kf && c.kf["g:" + k] && c.kf["g:" + k].length) kfPor(c, "g:" + k, T - c.ini, Math.round(v)); else { c.grade = c.grade || {}; c.grade[k] = Math.round(v); } c.look = ""; }
    else if (k === "fin" || k === "fout") c[k] = Math.round(v * 10) / 10;
    else if (c.kf && c.kf[k] && c.kf[k].length) { if (k === "vol" && !c.vol) c.vol = 100; kfPor(c, k, T - c.ini, Math.round(v)); }
    else c[k] = Math.round(v);
    if (k === "vol" || k === "fin" || k === "fout") desenharTL(); desenhar(); guardar(); marcarHist(); }
  function rapKf(k) { var c = sel(), i = rapInfo(k); if (!c || !i || !i.kf || c.trava) return false; var rel = lim(T - c.ini, 0, c.dur), kk3 = RAPN[k] ? k : "g:" + k;
    if (i.naAg) kfTirar(c, kk3, rel); else { if (k === "vol" && !c.vol) c.vol = 100; kfPor(c, kk3, rel, Math.round(i.v)); } tudo(); return true; }
  function rapZera(k) { var c = sel(), i = rapInfo(k); if (!c || !i || c.trava) return; var kz = RAPN[k] ? k : "g:" + k; if (c.kf && c.kf[kz]) { delete c.kf[kz]; if (!Object.keys(c.kf).length) delete c.kf; }
    if (!RAPN[k]) { if (c.grade) delete c.grade[k]; } else if (k === "vol") c.vol = 100; else if (k === "op") delete c.op; else if (k === "esc") c.esc = 100; else c[k] = 0; tudo(); }
  window.__video = {mascEm: function (id, t) { var c = P.clips.filter(function (x) { return x.id === id; })[0]; if (!c || !c.selm) return null; var s = comSelRastro(comKf(c, t), t).selm; return {cx: s.cx, cy: s.cy, w: s.w, h: s.h, rot: s.rot || 0}; }, masc: function () { var c = SELDES && P.clips.filter(function (x) { return x.id === SELDES; })[0], g = c && selGeo(c); if (!g) return null; var r = cv.getBoundingClientRect(), o = {ajustando: true}; g.als.concat([{h: "centro", x: g.Mm.transformPoint({x: 0, y: 0}).x, y: g.Mm.transformPoint({x: 0, y: 0}).y}]).forEach(function (q) { o[q.h] = [r.left + q.x / cv.width * r.width, r.top + q.y / cv.height * r.height]; }); return o; }, pastas: function () { var n = function (h) { return h ? h.name : null; }; return {cache: n(PASTAS.cache), exporta: n(PASTAS.export), pCache: n(PASTAP.cache), pExporta: n(PASTAP.export), gExporta: n(PASTAG.export)}; }, rap: rapInfo, rapSet: rapSet, rapKf: rapKf, rapZera: rapZera, mestre: function () { return MESTRE; }, actx: function () { return ACTX; }, srel: function () { return {on: !!SREL, pronta: !!(MIXS.buf && MIXS.chave === mixChave()), fazendo: !!MIXS.fazendo, st: SRST, pode: mixPode()}; }, mixAgendar: function () { mixAgendar(); }, desenhar: function () { desenhar(); }, somCfg: function (c) { return somCfg(c); }, abrirPadroes: function () { abrirPadroes(); }, abrirPausas: function (c) { abrirPausas(c || sel()); }, abrirTexto: function (c) { abrirTexto(c || sel()); }, TXC: TXC, padroes: function () { return PAD; }, padAplicar: function (q) { var r = padAplicar(q); tudo(); return r; }, padPerguntar: function () { return padPerguntar(); }, duckRegs: function (c) { return duckRegs(c); }, duckG: function (c, t) { return duckG(c, t); }, lufs: function (L, R, sr) { return lufsDe(L, R, sr); }, normalizarSaida: normalizarSaida, abrirLegendas: function () { abrirLegendas(); }, legGrupo: function (c) { return legGrupo(c || sel()); }, LEG_EST: LEG_EST, FONTES: FONTES, MOT: MOT, GIRO: GIRO, temProxy: function (k) { return !!(PX[k] && PX[k].url); }, urlPlay: function (k) { return MID[k] ? urlDe(MID[k]) : ""; }, pxInfo: function (k) { return PX[k] ? {comSom: PX[k].comSom, semFaixa: PX[k].semFaixa, url: PX[k].url} : null; }, mudas: function () { return MUDAS; }, movel: function () { return {cel: CEL, lento: MOTLENTO, errDec: ERRDEC, motores: Object.keys(MOT).length, px: !!(window.BWProxy && BWProxy.suporta()), fila: !!FILA, pend: PEND.length, auto: PXCFG.auto !== false}; }, mplay: function () { return {q: MPST.q, falta: MPST.falta, takes: MPST.takes, off: MPOFF}; }, motorOff: function (v) { MOTOFF = !!v; if (v) motorFechar(); }, DEC: function () { return DEC; }, mutarTr: function (tr) { mutarTr(tr); }, ocultarTr: function (tr) { ocultarTr(tr); }, trOculta: function (tr) { return trOculta(tr); }, travar: function () { return travar(); }, rcFazer: function (l) { return rcFazer(l); }, rcTem: function (id) { return !!RC[id]; }, rcTodos: function () { return rcTodos(); }, rcSubstituir: function (c) { return rcSubstituir(c || sel()); }, moAreas: function (id) { return MOAR[id] || 0; }, moAreaModo: function (id) { if (id !== undefined) MOAREA = id || ""; return MOAREA; }, rcRestaurar: function (c) { return rcRestaurar(c || sel()); }, rcOpaco: function (c) { return rcOpaco(c || sel()); }, usarPrev: function (v) { if (v != null) USARPREV = !!v; return USARPREV; }, rcInfo: function (id) { var r = RC[id]; return r ? {n: r.q.length, w: r.w, h: r.h, disco: !!r.disco} : null; }, moLeve: function (v) { if (v != null) MOLEVE = !!v; return MOLEVE; }, selTrava: function () { return travado(sel()); }, trMuda: function (tr) { return trMuda(tr); }, famDe: function (tr) { return fam(tr); }, verDecup: function () { verDecup(); }, altBase: function () { var usadas = trilhas().filter(function (id) { return P.clips.some(function (c) { return c.trilha === id; }); }); return (usadas.length ? usadas : ["v1"]).reduce(function (s, id) { var a = P.alt && P.alt[id]; return s + (a ? lim(a, ALT_MIN, 160) : APP ? (fam(id) === "v" ? 48 : 30) : 52) + 4; }, 0); }, escalaAlt: function (x) { if (x === undefined) return ESC_ALT; x = Math.max(0.4, Math.min(2.2, +x || 1)); if (Math.abs(x - ESC_ALT) < 0.01) return ESC_ALT; ESC_ALT = x; desenharTL(); return ESC_ALT; }, trecho: function () { return trecho(); }, marcarES: marcarES, limparES: limparES, corAvancada: function (c) { corAvancada(c || sel()); }, NIT: NIT, GPU: GPU, gpuLer: gpuLer, gpuHtml: function () { return gpuHtml(); }, PX: PX, PASTAS: PASTAS, opDe: function () { return opDe(); }, EXP: EXP, abrirExportar: function () { abrirExportar(); }, exportar: function (o) { exportar(o); }, filaProxy: function (a, b) { return filaProxy(a, b); }, medir: function () { return medir(); }, urlDe: function (m) { return urlDe(m); }, tamReal: function () { return tamReal(); }, tamanhoReal: tamanhoReal, porMidia: porMidia, EL: EL, abrirVideo: abrirVideo, codecDe: codecDe, tudo: function () { tudo(); }, desenharLib: desenharLib, cofre: function () { return COFRE ? "ligado" : COFRE === false ? "não (aparelho sem suporte ou PC)" : "?"; }, cofreFichas: function () { return cofreFichas(); }, salvo: function () { return {t: SALVO.t, n: SALVO.n, erro: SALVO.erro, pronto: PRONTO}; }, guardarAgora: function (m) { return guardarAgora(m || "teste"); }, bkLista: function (pid) { return bkLista(pid); }, bkReg: function (f, m) { return bkReg(f, m); }, guardarJa: function () { return tx("estado", "readwrite", function (s) { return s.put({id: "atual", p: JSON.parse(JSON.stringify(P))}); }); },
    trocarProjeto: function (np) { parar(); Object.keys(EL).forEach(soltarEl); P = np; SEL = null; T = 0; formato(); desenharLib(); tudo(); },
    backup: function () { return tx("estado", "readwrite", function (s) { return s.put({id: "anterior", p: JSON.parse(JSON.stringify(P))}); }); },
    anterior: function () { return new Promise(function (ok) { db().then(function (d) { var q = d.transaction("estado").objectStore("estado").get("anterior"); q.onsuccess = function () { ok(q.result && q.result.p); }; q.onerror = function () { ok(null); }; }); }); },
    preencherSozinho: preencherSozinho, trocarEspaco: trocarEspaco, analisarPessoa: function (id) { var c = P.clips.filter(function (x) { return x.id === id; })[0]; return c ? analisarPessoa(c) : null; }, selAtual: function () { return sel(); }, addElemento: addElemento, ELEMENTOS: ELEMENTOS, menuElementos: function (x, y) { menuElementos(x, y); }, rastrear: function (id, ini) { var c = P.clips.filter(function (x) { return x.id === id; })[0]; return c ? rastrear(c, ini) : null; }, rastroEm: function (id, t) { var c = P.clips.filter(function (x) { return x.id === id; })[0]; return c ? rastroEm(c, t == null ? T : t) : null; }, takeAlvo: function () { var c = takeAlvo(); if (c && SEL !== c.id) { SEL = c.id; desenharTL(); desenharProp(); } return c; }, aviso: aviso, cv: function () { return cv; },
    /* 01/12: desenho da linha do tempo para o CONTROLE PELO CELULAR (só camadas, nomes curtos e tempos — nunca mídia) + cortes pelo controle */
    linha: function () { var TR = trilhas().filter(function (t) { return !vaziaTr(t[0]); }), ix = {}; TR.forEach(function (t, i) { ix[t[0]] = i; });
      return {tr: TR.map(function (t) { return [t[0], t[1], t[2], trMuda(t[0]) ? 1 : 0, fam(t[0])]; }), sel: SEL || "",
        cl: P.clips.filter(function (c) { return ix[c.trilha] != null; }).slice(0, 400).map(function (c) { var m = MID[c.mid], n = c.tipo === "texto" ? String(c.txt || "Texto").split("\n")[0] : c.tipo === "elemento" ? (ELEMENTOS[c.el] || "Elemento") : m ? m.nome : "";
          return [c.id, ix[c.trilha], Math.round(c.ini * 100) / 100, Math.round(c.dur * 100) / 100, String(n).slice(0, 22), c.off ? 1 : 0]; })}; },
    aparar: function (lado) { aparar(lado === "ini" ? "ini" : "fim"); }, apagar: function () { apagar(); },
    /* 01/12 (dono: "o controle não deixa arrastar o take e quero todas as opções de ajustes e ferramentas"): o celular ARRASTA o take (mover), vê e mexe nos
       MESMOS ajustes do painel (lidos do próprio #vePropCorpo; mexer = mudar o campo de verdade e avisar o painel) e abre o MESMO menu do take. */
    buracos: function () { var tr = trecho(); return buracos(tr ? tr[0] : 0, tr ? tr[1] : total()); },
    mover: function (id, ini, tri) { var c = P.clips.filter(function (x) { return x.id === id; })[0]; if (!c || !isFinite(+ini)) return; var TR = trilhas().filter(function (t) { return !vaziaTr(t[0]); });
      if (tri != null && TR[tri] && fam(TR[tri][0]) === fam(c.trilha)) c.trilha = TR[tri][0]; c.ini = Math.max(0, Math.round(+ini * 100) / 100);
      var out = P.clips.filter(function (x) { return x !== c && x.trilha === c.trilha; }), livre = function (t) { return t >= 0 && !out.some(function (x) { return x.ini < t + c.dur - 0.01 && x.ini + x.dur > t + 0.01; }); };
      if (!livre(c.ini)) { var quer = c.ini, cand = []; out.forEach(function (x) { cand.push(Math.round((x.ini - c.dur) * 100) / 100, Math.round((x.ini + x.dur) * 100) / 100); });   /* caiu em cima de outro: encosta no lugar livre mais perto */
        cand = cand.filter(livre).sort(function (a, b) { return Math.abs(a - quer) - Math.abs(b - quer); }); if (cand.length) c.ini = cand[0]; }
      SEL = c.id; tudo(); },
    ajustes: function (g) { var b = $("vePropCorpo"), gs = [].slice.call(b.querySelectorAll(".ve-g")), chave = function (x, i) { return x.dataset.g || "g" + i; }, txt = function (x) { return String(x || "").replace(/\s+/g, " ").trim().slice(0, 44); };
      var r = {sel: SEL || "", gs: gs.map(function (x, i) { var h = x.querySelector("h4"); return [chave(x, i), txt(h ? h.textContent : "Ajustes")]; })};
      var gi = -1; gs.forEach(function (x, i) { if (chave(x, i) === g) gi = i; }); if (gi < 0) return r;
      var ct = [].slice.call(gs[gi].querySelectorAll("input,select,textarea,button")), it = [];
      ct.slice(0, 140).forEach(function (el, i) { var tp = el.tagName === "BUTTON" ? "b" : el.tagName === "SELECT" ? "s" : el.tagName === "TEXTAREA" ? "x" : el.type === "range" ? "r" : el.type === "color" ? "c" : el.type === "checkbox" ? "k" : el.type === "file" || el.type === "hidden" ? "" : "x"; if (!tp) return;
        var lb = el.closest("label"), sp = lb && lb.querySelector("span"), rot = tp === "b" ? txt((el.querySelector("span") || el).textContent) || txt(el.getAttribute("aria-label") || el.title) : txt(sp ? sp.textContent : (el.getAttribute("aria-label") || (lb ? lb.textContent : "")));
        var o = {t: tp, i: i, n: rot};
        if (tp === "r") { o.a = +el.min; o.b = +el.max; o.p = +el.step || 1; o.v = +el.value; var out = el.nextElementSibling; o.o = out && out.tagName === "OUTPUT" ? txt(out.textContent) : ""; }
        else if (tp === "s") { o.v = el.value; o.ops = [].slice.call(el.options).slice(0, 60).map(function (q) { return [q.value, txt(q.textContent)]; }); }
        else if (tp === "k") o.v = el.checked ? 1 : 0; else if (tp === "b") { o.on = el.classList.contains("on") ? 1 : 0; o.off = el.disabled ? 1 : 0; } else o.v = String(el.value || "").slice(0, 200);
        it.push(o); });
      r.g = g; r.it = it; return r; },
    ajustar: function (g, i, v) { var b = $("vePropCorpo"), gs = [].slice.call(b.querySelectorAll(".ve-g")), alvo = null; gs.forEach(function (x, k) { if ((x.dataset.g || "g" + k) === g) alvo = x; }); if (!alvo) return false;
      var el = alvo.querySelectorAll("input,select,textarea,button")[i]; if (!el || el.type === "file" || el.disabled) return false;
      if (el.tagName === "BUTTON") { el.click(); return true; }
      if (el.type === "checkbox") el.checked = !!v; else el.value = String(v == null ? "" : v).slice(0, 200);
      el.dispatchEvent(new Event("input", {bubbles: true})); el.dispatchEvent(new Event("change", {bubbles: true})); return true; },
    menu: function () { var c = sel(); if (!c || !MENU_CLIP) return null; var m = MENU_CLIP({dataset: {clip: c.id}}), local = /…\s*$/, lim1 = function (x) { return String(x || "").slice(0, 48); }; if (!m || !m.itens) return null;
      return {tit: m.titulo, it: m.itens.map(function (x, i) { if (x === "-" || !x || local.test(x.rot)) return null; return {i: i, n: lim1(x.rot), ic: x.icone || "", off: x.off ? 1 : 0, p: x.perigo ? 1 : 0, sub: x.sub ? x.sub.map(function (y, j) { return local.test(y.rot) ? null : {j: j, n: lim1(y.rot), off: y.off ? 1 : 0}; }).filter(Boolean) : null}; }).filter(Boolean)}; },
    menuFazer: function (i, j) { var c = sel(); if (!c || !MENU_CLIP) return false; var m = MENU_CLIP({dataset: {clip: c.id}}), x = m && m.itens && m.itens[i]; if (!x || x === "-") return false; if (j != null && x.sub) x = x.sub[j]; if (!x || x.off || !x.fn || /…\s*$/.test(x.rot)) return false; x.fn(); return true; },
    botao: function (n) { var id = {marcaE: "veMarcaE", marcaS: "veMarcaS", duplicar: "veDuplicar"}[n], b = id && $(id); if (b) b.click(); },   /* controle pelo celular: os mesmos botões do editor */
    P: function () { return P; }, MID: MID, trazerCriacao: trazerCriacao, editarNaOrigem: editarNaOrigem, importar: importar, addClip: function () { return addClip.apply(this, arguments); }, addTexto: function () { return addTexto.apply(this, arguments); }, addElemento: function () { return addElemento.apply(this, arguments); }, porSom: porSom, irPara: irPara, tocar: tocar, parar: parar, total: total, sel: function (id) { SEL = id; tudo(); }, exportar: exportar, tipoGravacao: tipoGravacao, T: function () { return T; }, tocando: function () { return TOCANDO; }, desenhar: desenhar, dividir: function () { return dividir.apply(this, arguments); }, sintetizar: sintetizar, congelar: congelar, narrar: narrar, curvaVel: curvaVel, CURVAS: CURVAS, batidas: batidas, encaixarBatidas: encaixarBatidas, batTL: batTL, reenquadrar: reenquadrar, estabilizar: estabilizar, inverter: inverter, mudarVel: mudarVel, desfazer: desfazer, refazer: refazer, pps: function () { return PPS; }, TRANS: TRANS, EFEITOS: EFEITOS};
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () { });
})();
