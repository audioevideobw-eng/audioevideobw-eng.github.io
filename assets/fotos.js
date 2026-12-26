/* EDITOR DE FOTOS 2.0 (16/11/2026, Claude) — tudo roda no aparelho (canvas). Nada vai para a nuvem (regra 24 / vigia 7.8a).
   Preferências em ui_* (localStorage) e o kit MINHA MARCA no IndexedDB do aparelho (exportável em .json). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function lerUi(k, p) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? p : v; } catch (e) { return p; } }
  function gravarUi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function uid(p) { return (p || "i") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function toast(msg) { if (window.BWAviso) BWAviso(msg); }   /* 23/11: aviso único */

  (async function () {   // selo LOGADO no topo
    var el = $("userBox"); if (!el) return;
    try { var sb = window.BWSync && BWSync.cliente(); var s = sb ? await sb.auth.getSession() : null; var u = s && s.data && s.data.session && s.data.session.user;
      el.innerHTML = u ? '<a href="login.html" class="bw-logado" title="Conta: ' + esc(u.email) + '"><i></i>LOGADO</a>' : '<a href="login.html" class="bw-btn bw-btn--vidro" style="min-height:34px;padding:0 14px;font-size:12px">LOGIN</a>'; } catch (e) { }
  })();

  /* ================= CONFIGURAÇÕES ================= */
  var AJ = [["exposicao", "Exposição", -100, 100], ["contraste", "Contraste", -100, 100], ["realces", "Realces", -100, 100], ["sombras", "Sombras", -100, 100],
    ["temperatura", "Temperatura", -100, 100], ["saturacao", "Saturação", -100, 100], ["desbotar", "Desbotar", 0, 100], ["nitidez", "Nitidez", 0, 100], ["vinheta", "Vinheta", 0, 100]];
  var FILTROS = {
    original: { nome: "ORIGINAL", p: {} },
    cinema: { nome: "CINEMA", p: { contraste: 15, saturacao: -10, temperatura: 5, vinheta: 25 }, split: { s: [0, 70, 90], sf: .22, h: [255, 170, 90], hf: .14 } },
    pb: { nome: "P&B EVENTO", p: { saturacao: -100, contraste: 25, sombras: -10, vinheta: 15 } },
    pbsuave: { nome: "P&B SUAVE", p: { saturacao: -100, contraste: -10, desbotar: 25 } },
    palco: { nome: "PALCO", p: { contraste: 22, sombras: -18, realces: 8, saturacao: 18, vinheta: 35 } },
    dourado: { nome: "DOURADO", p: { temperatura: 18, contraste: 10, saturacao: 5 }, split: { s: [40, 30, 20], sf: .1, h: [255, 181, 71], hf: .18 } },
    quente: { nome: "QUENTE", p: { temperatura: 35, saturacao: 10, exposicao: 5 } },
    frio: { nome: "FRIO", p: { temperatura: -30, contraste: 5 } },
    vibrante: { nome: "VIBRANTE", p: { saturacao: 35, contraste: 12 } },
    suave: { nome: "SUAVE", p: { contraste: -18, desbotar: 18, realces: -10, saturacao: -8 } },
    retro: { nome: "RETRÔ", p: { desbotar: 30, temperatura: 25, saturacao: -20, vinheta: 30 }, split: { s: [40, 60, 80], sf: .12, h: [255, 220, 150], hf: .16 } },
    noite: { nome: "NOITE", p: { temperatura: -15, contraste: 18, sombras: -12, saturacao: -15, vinheta: 30 }, split: { s: [10, 30, 70], sf: .2, h: [240, 230, 220], hf: .05 } },
    praia: { nome: "PRAIA", p: { exposicao: 8, temperatura: 12, saturacao: 22, realces: -12, contraste: 6 }, split: { s: [0, 90, 110], sf: .1, h: [255, 225, 170], hf: .1 } },
    verao: { nome: "VERÃO", p: { temperatura: 25, saturacao: 25, contraste: 8, exposicao: 4 } },
    outono: { nome: "OUTONO", p: { temperatura: 30, saturacao: -5, contraste: 6 }, split: { s: [60, 30, 10], sf: .15, h: [255, 190, 120], hf: .15 } },
    tealorange: { nome: "TEAL & ORANGE", p: { contraste: 12, saturacao: 10 }, split: { s: [0, 110, 130], sf: .3, h: [255, 170, 90], hf: .25 } },
    vintage: { nome: "VINTAGE", p: { desbotar: 25, temperatura: 15, contraste: -5, saturacao: -15, vinheta: 25 }, split: { s: [60, 50, 30], sf: .12, h: [255, 235, 190], hf: .14 } },
    sepia: { nome: "SÉPIA", p: { saturacao: -100, contraste: 5, desbotar: 8 }, split: { s: [90, 60, 30], sf: .35, h: [255, 225, 170], hf: .35 } },
    matte: { nome: "MATTE", p: { desbotar: 35, contraste: -10, saturacao: -10 } },
    rose: { nome: "ROSÉ", p: { desbotar: 10, saturacao: -5, exposicao: 4 }, split: { s: [90, 40, 60], sf: .12, h: [255, 200, 210], hf: .2 } },
    dramatico: { nome: "DRAMÁTICO", p: { contraste: 40, sombras: -25, realces: -15, saturacao: -15, vinheta: 40, nitidez: 20 } },
    claro: { nome: "CLARO", p: { exposicao: 15, contraste: -15, saturacao: -10, sombras: 20, desbotar: 8 } },
    neonnoite: { nome: "NEON NOITE", p: { temperatura: -25, saturacao: 30, contraste: 20 }, split: { s: [40, 0, 90], sf: .25, h: [255, 80, 200], hf: .12 } },
    pbdrama: { nome: "P&B DRAMA", p: { saturacao: -100, contraste: 45, sombras: -20, vinheta: 35, nitidez: 15 } }
  };
  var FORMATOS = [["original", "ORIGINAL", 0], ["4:5", "FEED 4:5", 4 / 5], ["1:1", "QUADRADO", 1], ["9:16", "STORY 9:16", 9 / 16], ["16:9", "16:9", 16 / 9],
    ["yt", "CAPA YOUTUBE", 16 / 9, [1280, 720]], ["3:2", "FOTO 3:2", 3 / 2], ["2:3", "FOTO 2:3", 2 / 3], ["livre", "✎ LIVRE", 0]];
  var TAMANHOS = [["insta", "REDES (1080)"], ["alta", "ALTA (2048)"], ["max", "MÁXIMA (4096)"], ["orig", "ORIGINAL"], ["livre", "✎ LIVRE"]];
  /* 24/11 (dono: "tamanho e formato LIVRE, digita em pixel, cm etc."): medida livre em px, cm, mm ou polegadas (com DPI para impressão) */
  var UNIDADES = [["px", "PX"], ["cm", "CM"], ["mm", "MM"], ["pol", "POL"]];
  function emPx(v, un, dpi) { v = parseFloat(String(v || "").replace(",", ".")) || 0; dpi = +dpi || 300; return un === "cm" ? v / 2.54 * dpi : un === "mm" ? v / 25.4 * dpi : un === "pol" ? v * dpi : v; }
  function livreDe(o) { o = o || {}; var dpi = +o.dpi || 300, w = Math.round(emPx(o.w, o.un, dpi)), h = Math.round(emPx(o.h, o.un, dpi));
    return { w: w > 0 ? Math.min(w, 12000) : 0, h: h > 0 ? Math.min(h, 12000) : 0 }; }
  var FONTES = [["Inter", "INTER", 700], ["Montserrat", "MONTSERRAT", 800], ["Poppins", "POPPINS", 800], ["Bebas Neue", "BEBAS", 400], ["Anton", "ANTON", 400], ["Oswald", "OSWALD", 500],
    ["Righteous", "RIGHTEOUS", 400], ["Michroma", "MICHROMA", 400], ["Playfair Display", "PLAYFAIR", 700], ["Abril Fatface", "ABRIL", 400], ["Cinzel", "CINZEL", 700],
    ["Lobster", "Lobster", 400], ["Pacifico", "Pacifico", 400], ["Dancing Script", "Dancing", 700], ["Great Vibes", "Great Vibes", 400], ["Satisfy", "Satisfy", 400],
    ["Caveat", "Caveat", 700], ["Permanent Marker", "MARKER", 400]];
  var BORDAS = [["nenhuma", "SEM BORDA"], ["solida", "MOLDURA"], ["dupla", "DUPLA"], ["polaroid", "POLAROID"], ["faixa", "FAIXA"], ["cinema", "CINEMA"], ["cantos", "CANTOS"], ["sombra", "SOMBRA"]];
  var BORDAS_TEMA = [["praia", "🌊 PRAIA"], ["amor", "❤ AMOR"], ["festa", "🎉 FESTA"], ["aniversario", "🎈 ANIVERSÁRIO"], ["casamento", "💍 CASAMENTO"], ["formatura", "🎓 FORMATURA"],
    ["natal", "❄ NATAL"], ["noite", "★ ESTRELAS"], ["tropical", "🌿 TROPICAL"], ["neon", "⚡ NEON"], ["filme", "🎞 FILME"], ["rasgado", "📄 PAPEL RASGADO"]];
  var POS9 = [["tl", 0, 0], ["tc", .5, 0], ["tr", 1, 0], ["ml", 0, .5], ["mc", .5, .5], ["mr", 1, .5], ["bl", 0, 1], ["bc", .5, 1], ["br", 1, 1]];
  var CORES_BASE = ["#ffffff", "#000000", "#F5F1EA", "#FFB547", "#06080D", "#1C97A6"];
  var PADRAO = {
    formato: "original", encaixe: "cortar", encaixeCor: "#06080D", aj: {}, filtro: "original", intens: 100,
    logo: { on: false, id: "", pos: "br", cor: "auto", tam: 18, op: 90, mar: 4, x: null, y: null },
    borda: { est: "nenhuma", esp: 4, raio: 0, cor: "#ffffff", cor2: "#FFB547", txt: "", png: "" },
    textos: [], vars: { evento: "" }, overlay: "nenhum", overlayForca: 70, livre: { w: "10", h: "15", un: "cm", dpi: 300 },
    car: { n: 0, parte: "4:5" },
    saida: { tam: "alta", qual: 90, nome: "{evento}-{n}", fmt: "jpg", livre: { w: "", h: "", un: "px", dpi: 300 } }
  };
  function normalizar(g) {
    var o = Object.assign(clone(PADRAO), clone(g || {}));
    ["logo", "borda", "saida", "vars", "car", "livre"].forEach(function (k) { o[k] = Object.assign(clone(PADRAO[k]), (g && g[k]) || {}); });
    o.aj = Object.assign({}, (g && g.aj) || {}); o.textos = Array.isArray(o.textos) ? o.textos : [];
    if (!FILTROS[o.filtro]) o.filtro = "original";
    return o;
  }
  var G = normalizar({ saida: (lerUi("ui_fotos_ultimo", {}) || {}).saida });   /* 24/11 (dono): o editor NÃO guarda mais sozinho bordas, overlays, filtros… — só os PRESETS que a pessoa salva */
  var FOTOS = [], ATUAL = -1, ABA = (window.matchMedia && matchMedia("(min-width:900px)").matches) ? "foto" : "", ESCOPO = "todas", TXT = null, COMPARAR = false, DIV = 0.5, MODO_COMP = lerUi("ui_fotos_comp", "div") === "lado" ? "lado" : "div", SEGURA = false, CAM = null, PINTA = null, CAM_IMG = {};
  /* 21/12 (dono): CORTE LIVRE com alças (f.rec = recorte da foto em fração) e MÁSCARA com caixa móvel (masc.caixa) */
  var CORTANDO = null, GRUPO = {};
  /* 22/12 (dono): MÁSCARA igual à do editor de vídeo e RECORTE POR COR (contas em assets/fotos-recorte.js). AJM = mexendo na máscara com o dedo;
     DESENHA = contorno à mão livre; PEGACOR = o próximo toque na foto escolhe a cor que sai ("nova" troca, "mais" soma) */
  var AJM = false, DESENHA = null, PEGACOR = "", REC = window.BWFotoRecorte;
  function telaGrande() { return !!(window.matchMedia && matchMedia("(min-width:900px)").matches); }
  var LOGOS = {}, MOLDS = {};   // id -> HTMLImageElement
  function IA0() { return { cab: "", cabF: 75, roupa: "", roupaF: 75, pele: 0, fundo: "", fundoF: 100 }; }
  function fotoNova(file, im) {
    return { file: file, nome: file.name.replace(/\.[^.]+$/, ""), prev: reduzir(im, 1400), w: im.naturalWidth, h: im.naturalHeight,
      rot: 0, incl: 0, esp: false, cx: 0, cy: 0, zoom: 100, aj: {}, filtro: null, fundo: { modo: "nenhum", cor: "#ffffff", blur: 18 }, mask: null, adesivos: [], ia: IA0(), seg: null, ordem: [], ocultos: {}, travados: {}, masc: null };
  }

  /* ================= MINHA MARCA (IndexedDB do aparelho) ================= */
  var KIT = { empresa: "", arroba: "", site: "", cores: ["#FFB547", "#06080D", "#F5F1EA"], logos: [], molduras: [], textos: [], padroes: [], bordas: [] };
  var idb = null;
  function abrirDB() {
    if (idb) return Promise.resolve(idb);
    return new Promise(function (ok, erro) {
      if (!window.indexedDB) return erro(new Error("sem IndexedDB"));
      var r = indexedDB.open("bw_fotos_marca", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("kit"); };
      r.onsuccess = function () { idb = r.result; ok(idb); }; r.onerror = function () { erro(r.error); };
    });
  }
  async function lerKit() {
    try { var db = await abrirDB(); var v = await new Promise(function (ok) { var q = db.transaction("kit").objectStore("kit").get("kit"); q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); }; });
      if (v) KIT = Object.assign(KIT, v); } catch (e) { }
    ["cores", "logos", "molduras", "textos", "padroes", "bordas"].forEach(function (k) { if (!Array.isArray(KIT[k])) KIT[k] = []; });
  }
  async function gravarKit() {
    try { var db = await abrirDB(); await new Promise(function (ok, erro) { var t = db.transaction("kit", "readwrite"); t.objectStore("kit").put(clone(KIT), "kit"); t.oncomplete = ok; t.onerror = function () { erro(t.error); }; }); return true; }
    catch (e) { toast("Não deu para guardar no aparelho (espaço cheio?)."); return false; }
  }
  function carregarImgs() {
    var ps = [];
    KIT.logos.forEach(function (l) { if (!LOGOS[l.id] || LOGOS[l.id].src !== l.url) { ps.push(imgDeUrl(l.url).then(function (im) { LOGOS[l.id] = im; tingidas = {}; })); } });
    KIT.molduras.forEach(function (m) { if (!MOLDS[m.id] || MOLDS[m.id].src !== m.url) { ps.push(imgDeUrl(m.url).then(function (im) { MOLDS[m.id] = im; })); } });
    return Promise.all(ps.map(function (p) { return p.catch(function () { }); }));
  }
  function imgDeUrl(url) { return new Promise(function (ok, erro) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = erro; im.src = url; }); }
  async function migrarAntigo() {   // editor 1.0 guardava logo e padrões no localStorage
    var mudou = false;
    try { var d = localStorage.getItem("ui_fotos_logo"); if (d && !KIT.logos.length) { KIT.logos.push({ id: uid("lg"), nome: "Logo", url: d }); mudou = true; } } catch (e) { }
    var ps = lerUi("ui_fotos_padroes", []);
    if (ps.length && !KIT.padroes.length) { ps.forEach(function (p) { KIT.padroes.push({ id: uid("pd"), nome: p.nome, g: p.o }); }); mudou = true; }
    if (mudou) { await gravarKit(); try { localStorage.removeItem("ui_fotos_logo"); localStorage.removeItem("ui_fotos_padroes"); } catch (e) { } }
  }
  function logoAtual() { var id = G.logo.id; if (!LOGOS[id]) { id = KIT.logos[0] && KIT.logos[0].id; } return id ? LOGOS[id] : null; }

  /* ================= ABRIR FOTOS ================= */
  function carregarScript(src) { return new Promise(function (ok, erro) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); }); }
  function decodificar(blob) {
    return new Promise(function (ok, erro) {
      var url = URL.createObjectURL(blob), im = new Image();
      im.onload = function () { ok(im); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); };
      im.onerror = function () { URL.revokeObjectURL(url); erro(new Error("decod")); };
      im.src = url;
    });
  }
  async function abrirImagem(f, nome) {
    try { return await decodificar(f); }
    catch (e) {
      if (window.BWHeic && await BWHeic.eHeic(f, nome || f.name)) return decodificar(await BWHeic.paraJpeg(f, 0.95));   /* 28/11: libheif atual (heic2any é de 2020 e falha em HEIC novos) */
      if (/heic|heif/i.test((f.type || "") + (nome || f.name || ""))) {
        if (!window.heic2any) await carregarScript("https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js");
        var b = await window.heic2any({ blob: f, toType: "image/jpeg", quality: 0.95 }); return decodificar(Array.isArray(b) ? b[0] : b);
      }
      throw e;
    }
  }
  function reduzir(img, lado) {
    var W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, s = Math.min(1, lado / Math.max(W, H));
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(W * s)); c.height = Math.max(1, Math.round(H * s));
    var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height); return c;
  }
  var RAW_AVISO = 0;
  function aplicarInicio() {   /* 21/12 (dono): padrões AO CRIAR, escolhidos na área PRESET */
    var IN = KIT.inicio || {}; if (IN.preset && KIT.padroes.some(function (p) { return p.id === IN.preset; })) ACOES.padrao(IN.preset);
    if (IN.formato) { G.formato = IN.formato; G.car.n = 0; } if (IN.logo && KIT.logos.length) G.logo.on = true;
  }
  async function adicionar(files, abrir) {
    var eraVazio = !FOTOS.length;
    files = [].filter.call(files || [], function (f) { return /^image\//.test(f.type) || /\.(heic|heif|psd)$/i.test(f.name) || (window.BWRaw && BWRaw.eRaw(f.name, f.type)); });
    if (!files.length) return;
    for (var i = 0; i < files.length; i++) {
      $("lista").insertAdjacentHTML("beforeend", '<span id="carregando" class="tf-nota" style="margin:0;align-self:center">abrindo ' + (i + 1) + "/" + files.length + "…</span>");
      try {
        /* 16/11: o iPhone invalida o arquivo escolhido depois que o seletor é limpo → na hora de SALVAR dava "decod".
           Agora guardamos uma CÓPIA do arquivo na memória ao abrir (e o HEIC já convertido para JPEG). */
        var orig = files[i], copia = new Blob([await orig.arrayBuffer()], { type: orig.type || "image/jpeg" }), psd = null, rawOrig = null;
        if (/\.psd$/i.test(orig.name) || /photoshop/i.test(orig.type || "")) {   /* 08/12: arquivo do Photoshop — lido no aparelho (assets/bw-psd.js) */
          if (!window.BWPsd) throw new Error("psd");
          psd = BWPsd.ler(await copia.arrayBuffer()); var visiveis = psd.camadas.filter(function (l) { return l.vis; });
          var emCam = visiveis.length > 1 && confirm("Este arquivo do Photoshop tem " + visiveis.length + " camadas.\n\nOK = abrir EM CAMADAS (cada uma vira uma camada que você move e esconde)\nCancelar = abrir como uma imagem só");
          var basePsd = emCam ? BWPsd.montar(psd, [visiveis[0]]) : (psd.composto || BWPsd.montar(psd)); psd.em = emCam ? visiveis.slice(1, 41) : [];
          copia = await new Promise(function (ok) { basePsd.toBlob(function (bb) { ok(bb); }, "image/png"); }); basePsd.width = basePsd.height = 1;
          orig = { name: orig.name.replace(/\.psd$/i, ".png"), type: "image/png", size: copia.size };
        }
        if (window.BWRaw && BWRaw.eRaw(orig.name, orig.type) && !/\.(jpe?g|png|webp)$/i.test(orig.name)) {   /* 08/12: RAW de câmera — abre a foto pronta que a câmera guarda dentro dele (assets/bw-raw.js) */
          rawOrig = copia; var rw = await BWRaw.jpeg(copia); copia = rw.blob; orig = { name: orig.name.replace(/\.[a-z0-9]+$/i, ".jpg"), type: "image/jpeg", size: copia.size };
          if (!RAW_AVISO) { RAW_AVISO = 1; toast(rw.pequena ? "RAW: só achei uma prévia pequena (" + rw.w + " × " + rw.h + ")" : "RAW aberto pela foto pronta da câmera (" + rw.w + " × " + rw.h + ")", rw.pequena); }
        }
        var im = await abrirImagem(copia, orig.name);
        if (/heic|heif/i.test((orig.type || "") + orig.name)) copia = await new Promise(function (ok) { var c0 = reduzir(im, 8000); c0.toBlob(function (bb) { c0.width = c0.height = 1; ok(bb); }, "image/jpeg", 0.95); });
        var nova = fotoNova(orig, im); nova.file = copia; if (rawOrig) { nova.raw = rawOrig; nova.rawJpg = copia; rawOrig = null; } FOTOS.push(nova);
        if (psd) { psd.em.forEach(function (l) { var idc = uid("im"); CAM_IMG[idc] = reduzir(l.canvas, 1600);
            nova.adesivos.push({ id: uid("ad"), img: idc, nome: l.nome.slice(0, 24), cx: (l.x + l.w / 2) / psd.w, cy: (l.y + l.h / 2) / psd.h, tam: Math.round(l.w / psd.w * 1000) / 10, rot: 0, op: l.op, sombra: false }); });
          psd.camadas.forEach(function (l) { l.canvas.width = l.canvas.height = 1; });
          toast(psd.em.length ? "PSD aberto em " + (psd.em.length + 1) + " camadas (ajustes e efeitos do Photoshop não entram)" : "PSD aberto como imagem"); }
      }
      catch (e) { if (e && e.message === "raw-sem-previa") { try { toast("⏳ Revelando o RAW…"); var rv0 = await BWRaw.revelar(files[i], { meio: toqueGrosso() ? 1 : 0 }), bl0 = await new Promise(function (ok) { rv0.canvas.toBlob(ok, "image/jpeg", 0.95); }); rv0.canvas.width = rv0.canvas.height = 1; var im0 = await abrirImagem(bl0, "raw.jpg"), n0 = fotoNova({ name: files[i].name.replace(/\.[a-z0-9]+$/i, ".jpg"), type: "image/jpeg", size: bl0.size }, im0); n0.file = bl0; n0.raw = new Blob([await files[i].arrayBuffer()]); n0.rawRev = 1; n0.rawOp = { ev: 0, alta: 0, wb: "cam", ruido: 0, meio: toqueGrosso() ? 1 : 0 }; FOTOS.push(n0); toast("✓ RAW revelado (" + rv0.w + " × " + rv0.h + ")"); } catch (e2) { toast("Não deu para revelar este RAW neste aparelho.", true); } continue; } toast(/\.psd$/i.test(files[i].name) && e && e.message && e.message !== "psd" ? ("PSD: " + e.message).slice(0, 85) : "Não deu para abrir " + files[i].name + "."); }
      var c = $("carregando"); if (c) c.remove();
    }
    if (ATUAL < 0 && FOTOS.length) ATUAL = 0;
    if (eraVazio && FOTOS.length) aplicarInicio();
    desenharLista();
    if (abrir !== false && FOTOS.length) abrirEditor(); else if (!$("ed").hidden) { desenharTiras(); painel(); agendar(); }
  }
  /* 08/12: REVELAR O RAW — lê o sensor e revela no aparelho (BWRaw.revelar → LibRaw local); a edição da foto é mantida. */
  function toqueGrosso() { try { return matchMedia("(pointer:coarse)").matches; } catch (e) { return false; } }
  function rawOp(f) { return f.rawOp || (f.rawOp = { ev: 0, alta: 2, wb: "cam", ruido: 0, meio: toqueGrosso() ? 1 : 0 }); }
  var RAW_OCUP = 0;
  function rawHtml(f) { if (!f || !f.raw || !window.BWRaw || !BWRaw.revelar) return ""; var o = rawOp(f), ch = function (k, lista, at) { return '<div class="c-linha">' + lista.map(function (q) { return '<button type="button" class="chip' + (q[0] === at ? " on" : "") + '" data-k="' + k + '" data-v="' + q[0] + '">' + q[1] + "</button>"; }).join("") + "</div>"; };
    return '<div class="c-tit">RAW DA CÂMERA</div><p class="c-nota" style="margin:0 0 6px">' + (f.rawRev ? "✓ <b>Revelado do sensor</b> (" + f.w + " × " + f.h + ")</p><p class=\"c-nota\" style=\"margin:0 0 6px\">Mude abaixo e revele de novo quando quiser." : "Aberto pela foto pronta que a câmera guarda no arquivo. <b>REVELAR</b> lê o sensor: mais faixa de luz para recuperar céu estourado e sombra fechada.") + "</p>" +
      sl("rw:ev", "Exposição (pontos de luz)", -2, 2, o.ev, "", 0.25) + '<label class="c-rot" style="display:block;margin:6px 0 2px">Altas luzes</label>' + ch("rwAlta", [["0", "CORTAR"], ["2", "MISTURAR"], ["5", "RECUPERAR"]], String(o.alta)) +
      '<label class="c-rot" style="display:block;margin:6px 0 2px">Branco</label>' + ch("rwWb", [["cam", "DA CÂMERA"], ["auto", "AUTOMÁTICO"]], o.wb) +
      '<label class="c-rot" style="display:block;margin:6px 0 2px">Ruído do sensor</label>' + ch("rwRuido", [["0", "NÃO MEXER"], ["1", "LEVE"], ["2", "FORTE"]], String(o.ruido)) +
      '<label class="c-rot" style="display:block;margin:6px 0 2px">Tamanho</label>' + ch("rwMeio", [["0", "INTEIRO"], ["1", "METADE (mais leve)"]], String(o.meio)) +
      '<div class="c-linha" style="margin:8px 0 10px"><button type="button" class="chip ok" data-k="rwRevelar"' + (RAW_OCUP ? " disabled" : "") + ">" + (RAW_OCUP ? "⏳ REVELANDO…" : f.rawRev ? "🎞 REVELAR DE NOVO" : "🎞 REVELAR O RAW") + "</button>" + (f.rawRev && f.rawJpg ? '<button type="button" class="chip" data-k="rwVolta">↺ FOTO DA CÂMERA</button>' : "") + "</div>"; }
  async function rawTrocar(f, blob, msg) { var im = await abrirImagem(blob, "raw.jpg"); f.file = blob; f.prev = reduzir(im, 1400); f.w = im.naturalWidth; f.h = im.naturalHeight; f.mini = null; f.mask = null; f.seg = null; atualizarTudo(msg); }
  async function rawAcao(k, v) { var f = fotoAtual(); if (!f || !f.raw) return; var o = rawOp(f);
    if (k === "rw:ev") { o.ev = +v; return; } if (k === "rwAlta") { o.alta = +v; painel(); return; } if (k === "rwWb") { o.wb = v; painel(); return; } if (k === "rwRuido") { o.ruido = +v; painel(); return; } if (k === "rwMeio") { o.meio = +v; painel(); return; }
    if (k === "rwVolta") { if (f.rawJpg) { f.rawRev = 0; await rawTrocar(f, f.rawJpg, "↺ Voltou a foto pronta da câmera"); } return; }
    if (k === "rwRevelar") { if (RAW_OCUP) return; RAW_OCUP = 1; painel(); toast("⏳ Revelando o RAW…");
      try { var r = await BWRaw.revelar(f.raw, o), bl = await new Promise(function (ok) { r.canvas.toBlob(ok, "image/jpeg", 0.95); }); r.canvas.width = r.canvas.height = 1; if (!bl) throw new Error("x"); f.rawRev = 1; RAW_OCUP = 0; await rawTrocar(f, bl, "✓ RAW revelado (" + r.w + " × " + r.h + ")"); }
      catch (e) { RAW_OCUP = 0; painel(); toast("Não deu para revelar este RAW neste aparelho.", true); } } }
  function miniUrl(f) { if (!f.mini) f.mini = reduzir(f.prev, 120).toDataURL("image/jpeg", 0.6); return f.mini; }
  function desenharLista() {
    $("lista").innerHTML = FOTOS.map(function (f) { return '<img alt="" src="' + miniUrl(f) + '">'; }).join("");
    $("abrirEd").hidden = !FOTOS.length;
    $("abrirEd").textContent = "ABRIR O EDITOR · " + FOTOS.length + " FOTO" + (FOTOS.length > 1 ? "S" : "");
  }
  /* faixa de filtros embaixo da foto (computador): um toque troca o filtro, sem sair da aba em que a pessoa está */
  var faixaDe = null;
  function desenharFaixa() {
    var box = $("faixa"); if (!box) return; var f = FOTOS[ATUAL];
    if (!f || !window.matchMedia("(min-width:900px)").matches) { box.innerHTML = ""; faixaDe = null; return; }
    var fa = f.filtro || G.filtro;
    if (faixaDe !== f || !box.firstChild) { faixaDe = f; box.innerHTML = Object.keys(FILTROS).map(function (k) { return '<button type="button" class="flt" data-fx="' + k + '"><canvas data-f="' + k + '" width="1" height="1"></canvas><span>' + FILTROS[k].nome + "</span></button>"; }).join(""); setTimeout(prevFiltros, 0); }
    box.querySelectorAll(".flt").forEach(function (b) { b.classList.toggle("on", b.dataset.fx === fa); });
  }
  function desenharTiras() {
    desenharFaixa();
    if (FOTOS.length < 2) { $("edFotos").innerHTML = ""; return; }
    $("edFotos").innerHTML = (FOTOS.length > 1 ? FOTOS.map(function (f, i) { return '<button type="button" data-i="' + i + '" class="' + (i === ATUAL ? "on" : "") + '" aria-label="Foto ' + (i + 1) + (i === ATUAL ? " — toque para ver as opções" : "") + '"><img alt="" src="' + miniUrl(f) + '">' + (i === ATUAL ? '<i class="mais" aria-hidden="true">⋯</i>' : "") + "</button>"; }).join("") : "") +
      '<button type="button" id="maisFotos" aria-label="Adicionar fotos" title="Adicionar fotos" style="border:1.5px dashed rgba(255,255,255,.5);color:#fff;font-size:20px">+</button>';
  }

  /* ================= PROCESSAMENTO DE COR ================= */
  function efetivo(f, sem) {
    var a = {}; if (sem) { AJ.forEach(function (x) { a[x[0]] = 0; }); a.split = null; return a; }
    var fk = (f && f.filtro) || G.filtro, flt = FILTROS[fk] || FILTROS.original, k = G.intens / 100;
    AJ.forEach(function (x) { a[x[0]] = lim((G.aj[x[0]] || 0) + ((f && f.aj[x[0]]) || 0) + (flt.p[x[0]] || 0) * k, x[2], x[3] + 60); });
    a.split = flt.split ? { s: flt.split.s, sf: flt.split.sf * k, h: flt.split.h, hf: flt.split.hf * k } : null;
    return a;
  }
  function lutTom(a) {
    var L = new Uint8ClampedArray(256), ex = Math.pow(2, a.exposicao / 100), ct = a.contraste >= 0 ? 1 + a.contraste / 60 : 1 + a.contraste / 130, fd = a.desbotar * 0.6;
    for (var v = 0; v < 256; v++) {
      var x = v * ex; x = (x - 128) * ct + 128;
      var n = Math.max(0, Math.min(1, x / 255));
      x += a.sombras / 100 * 70 * Math.pow(1 - n, 2) + a.realces / 100 * 70 * Math.pow(n, 2);
      x = fd + x * (1 - fd / 255);
      L[v] = x;
    }
    return L;
  }
  function aplicarPixels(ctx, w, h, a) {
    var nulo = !a.exposicao && !a.contraste && !a.saturacao && !a.temperatura && !a.sombras && !a.realces && !a.desbotar && !a.vinheta && !a.split;
    if (nulo && !a.nitidez) return;
    var id = ctx.getImageData(0, 0, w, h), d = id.data;
    if (a.nitidez > 0) nitidez(d, w, h, a.nitidez / 100 * 0.7);
    if (!nulo) {
      var L = lutTom(a), sat = 1 + a.saturacao / 100, t = a.temperatura * 0.35, sp = a.split, vg = a.vinheta / 100 * 0.65, cx = w / 2, cy = h / 2, rmax = Math.sqrt(cx * cx + cy * cy);
      for (var y = 0; y < h; y++) {
        var dy = (y - cy) * (y - cy);
        for (var x = 0; x < w; x++) {
          var i = (y * w + x) * 4, r = L[d[i]], g = L[d[i + 1]], b = L[d[i + 2]];
          if (t) { r += t; b -= t; }
          if (sat !== 1) { var cz = 0.299 * r + 0.587 * g + 0.114 * b; r = cz + (r - cz) * sat; g = cz + (g - cz) * sat; b = cz + (b - cz) * sat; }
          if (sp) { var lum = Math.max(0, Math.min(1, (0.299 * r + 0.587 * g + 0.114 * b) / 255)), ws = (1 - lum) * (1 - lum) * sp.sf, wh = lum * lum * sp.hf;
            r += (sp.s[0] - r) * ws + (sp.h[0] - r) * wh; g += (sp.s[1] - g) * ws + (sp.h[1] - g) * wh; b += (sp.s[2] - b) * ws + (sp.h[2] - b) * wh; }
          if (vg) { var dd = Math.sqrt((x - cx) * (x - cx) + dy) / rmax, f = dd < 0.45 ? 1 : 1 - vg * Math.pow((dd - 0.45) / 0.55, 1.6); r *= f; g *= f; b *= f; }
          d[i] = r; d[i + 1] = g; d[i + 2] = b;
        }
      }
    }
    ctx.putImageData(id, 0, 0);
  }
  function nitidez(d, w, h, k) {
    var o = new Uint8ClampedArray(d), c = 1 + 4 * k;
    for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) {
      var i = (y * w + x) * 4, u = i - w * 4, dn = i + w * 4;
      for (var ch = 0; ch < 3; ch++) d[i + ch] = o[i + ch] * c - k * (o[u + ch] + o[dn + ch] + o[i - 4 + ch] + o[i + 4 + ch]);
    }
  }
  /* AUTO: lê o histograma da foto e acerta luz, contraste, cor e saturação (vai para os ajustes da própria foto) */
  function autoDe(f) {
    var c = reduzir(f.prev, 256), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, hist = new Uint32Array(256), n = 0, sr = 0, sg = 0, sb = 0, ss = 0;
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i], g = d[i + 1], b = d[i + 2], l = Math.round(0.299 * r + 0.587 * g + 0.114 * b), mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      hist[l]++; n++; sr += r; sg += g; sb += b; ss += mx ? (mx - mn) / mx : 0;
    }
    function pct(p) { var alvo = n * p, s = 0; for (var v = 0; v < 256; v++) { s += hist[v]; if (s >= alvo) return v; } return 255; }
    var p2 = pct(0.02), p10 = pct(0.1), p50 = pct(0.5), p90 = pct(0.9), p98 = pct(0.98), a = {};
    a.exposicao = Math.round(lim(Math.log2(118 / Math.max(12, p50)) * 100 * 0.75, -60, 70));
    var spread = p98 - p2; a.contraste = Math.round(lim((215 - spread) / 3, -10, 35));
    if (p10 < 22) a.sombras = Math.round(lim((22 - p10) * 1.2, 0, 30));
    if (p90 > 238) a.realces = -Math.round(lim((p90 - 238) * 1.5, 0, 30));
    var mr = sr / n, mb = sb / n, dt = (mb - mr) / 2;
    if (Math.abs(dt) > 4) a.temperatura = Math.round(lim(dt / 0.35 * 0.55, -35, 35));
    var sat = ss / n; if (sat < 0.3) a.saturacao = Math.round(lim((0.3 - sat) * 60, 0, 18));
    a.nitidez = 12;
    Object.keys(a).forEach(function (k) { if (!a[k]) delete a[k]; });
    return a;
  }

  /* ================= COMPOSIÇÃO ================= */
  var tingidas = {};
  function logoNaCor(img, cor) {
    if (cor === "original") return img;
    var k = img.src.length + "|" + img.src.slice(-40) + "|" + cor; if (tingidas[k]) return tingidas[k];
    var c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = cor === "branca" ? "#fff" : cor === "preta" ? "#000" : cor; x.fillRect(0, 0, c.width, c.height);
    return (tingidas[k] = c);
  }
  function luminancia(ctx, x, y, w, h) {
    try { var d = ctx.getImageData(Math.max(0, x | 0), Math.max(0, y | 0), Math.max(1, w | 0), Math.max(1, h | 0)).data, s = 0, n = 0;
      for (var i = 0; i < d.length; i += 16) { s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++; } return n ? s / n / 255 : 0; } catch (e) { return 0; }
  }
  function corContraste(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return "#111"; var n = parseInt(m[1], 16), l = (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; return l > 0.55 ? "#141414" : "#F5F1EA"; }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (!r) { ctx.rect(x, y, w, h); return; } if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); } }
  function hojeBR() { var d = new Date(); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear(); }
  function variaveis(s, i) {
    return String(s || "").replace(/\{evento\}/g, G.vars.evento || "").replace(/\{data\}/g, hojeBR()).replace(/\{n\}/g, String((i || 0) + 1))
      .replace(/\{@\}/g, (KIT.arroba || "").replace(/^@?/, KIT.arroba ? "@" : "")).replace(/\{empresa\}/g, KIT.empresa || "").replace(/\{site\}/g, KIT.site || "");
  }
  function razao(f) {
    if (G.car.n > 0) { var p = (FORMATOS.filter(function (x) { return x[0] === G.car.parte; })[0] || FORMATOS[1])[2]; return p * G.car.n; }
    var fm = FORMATOS.filter(function (x) { return x[0] === G.formato; })[0] || FORMATOS[0];
    if (fm[2]) return fm[2];
    if (fm[0] === "livre") { var L = livreDe(G.livre); if (L.w && L.h) return L.w / L.h; }
    var rw = f.rot % 180 ? f.h : f.w, rh = f.rot % 180 ? f.w : f.h;
    if (f.rec && !CORTANDO) return rw * f.rec.w / (rh * f.rec.h);   /* 21/12: corte livre */
    return rw / rh;
  }
  /* 26/12 (dono: "sem perda de qualidade"): os MESMOS pixels da foto (já cortada e girada). O teto é do aparelho: o Safari do iPhone não faz imagem acima de 16,7 milhões
     de pixels e o celular tem pouca memória para as cópias do recorte. `teto` avisa a janela de EXPORTAR quando o tamanho foi limitado. */
  function tamOriginal(f, R) {
    var gira = f.rot % 180, rw = gira ? f.h : f.w, rh = gira ? f.w : f.h, W, H;
    if (f.rec && G.formato === "original") { rw *= f.rec.w; rh *= f.rec.h; }
    var sobra = G.formato !== "original" && G.encaixe !== "cortar"; W = sobra ? Math.max(rw, rh * R) : Math.min(rw, rh * R); H = W / R;
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), max = ios ? 16.7e6 : /Android/i.test(navigator.userAgent) ? 24e6 : 100e6, k = Math.min(1, Math.sqrt(max / (W * H)), 16000 / Math.max(W, H));
    return { W: Math.floor(W * k), H: Math.floor(H * k), teto: k < 1 };
  }
  /* tamanho final (antes das bordas por fora) */
  function tamanhoSaida(f, alvo, R) {
    var fm = FORMATOS.filter(function (x) { return x[0] === G.formato; })[0];
    if (!alvo.lado && alvo.tam === "livre" && !G.car.n) { var SL = livreDe(G.saida.livre);
      if (SL.w && SL.h) return { W: SL.w, H: SL.h }; if (SL.w) return { W: SL.w, H: Math.max(1, Math.round(SL.w / R)) }; if (SL.h) return { W: Math.max(1, Math.round(SL.h * R)), H: SL.h }; }
    if (!alvo.lado && fm && fm[3] && !G.car.n) return { W: fm[3][0], H: fm[3][1] };
    if (!alvo.lado && fm && fm[0] === "livre" && !G.car.n) { var FL = livreDe(G.livre); if (FL.w && FL.h) return { W: FL.w, H: FL.h }; }
    var W, H;
    if (alvo.lado) { if (R >= 1) { W = alvo.lado; H = W / R; } else { H = alvo.lado; W = H * R; } }
    else if (alvo.tam === "orig") { var tO = tamOriginal(f, R); W = tO.W; H = tO.H; }
    else if (alvo.tam === "insta") { W = 1080 * (G.car.n || 1); H = W / R; }
    else { var lado = alvo.tam === "max" ? 4096 : 2048, nat = Math.max(f.w, f.h) * (G.formato === "original" ? 1 : 1.0); lado = Math.min(lado, Math.max(nat, 1080)); if (R >= 1) { W = lado; H = W / R; } else { H = lado; W = H * R; } }
    return { W: Math.max(1, Math.round(W)), H: Math.max(1, Math.round(H)) };
  }
  /* ===== BORDAS TEMÁTICAS (16/11, pedido do dono: praia, amor, festa…) — desenhadas no próprio aparelho, em vetor ===== */
  function semente(n) { var a = n >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* pontos espalhados SÓ na moldura (fora da foto) */
  function pontosNaBorda(W, H, P, n, seed, folga) {
    var r = semente(seed), out = [], tent = 0; folga = folga || 0;
    while (out.length < n && tent < n * 40) { tent++;
      var x = r() * W, y = r() * H;
      if (x > P.x - folga && x < P.x + P.w + folga && y > P.y - folga && y < P.y + P.h + folga) continue;
      out.push([x, y, r(), r()]);
    }
    return out;
  }
  function coracao(x, ctx, cx, cy, s) {
    ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.35);
    ctx.bezierCurveTo(cx + s * 0.9, cy - s * 0.25, cx + s * 0.45, cy - s * 0.95, cx, cy - s * 0.45);
    ctx.bezierCurveTo(cx - s * 0.45, cy - s * 0.95, cx - s * 0.9, cy - s * 0.25, cx, cy + s * 0.35); ctx.fill();
  }
  function estrela(ctx, cx, cy, r, pontas, rot) {
    pontas = pontas || 5; ctx.beginPath();
    for (var i = 0; i < pontas * 2; i++) { var rr0 = i % 2 ? r * 0.45 : r, a = (rot || -Math.PI / 2) + i * Math.PI / pontas; ctx.lineTo(cx + Math.cos(a) * rr0, cy + Math.sin(a) * rr0); }
    ctx.closePath(); ctx.fill();
  }
  function floco(ctx, cx, cy, r) {
    ctx.beginPath();
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      var bx = cx + Math.cos(a) * r * 0.6, by = cy + Math.sin(a) * r * 0.6;
      ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.6) * r * 0.3, by + Math.sin(a + 0.6) * r * 0.3);
      ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.6) * r * 0.3, by + Math.sin(a - 0.6) * r * 0.3); }
    ctx.stroke();
  }
  function ondas(ctx, W, y0, alt, cor, fase, n) {
    ctx.beginPath(); ctx.moveTo(0, y0);
    for (var x = 0; x <= W; x += W / 80) ctx.lineTo(x, y0 + Math.sin(x / W * Math.PI * 2 * (n || 3) + fase) * alt);
    ctx.lineTo(W, y0 + alt * 50); ctx.lineTo(0, y0 + alt * 50); ctx.closePath(); ctx.fillStyle = cor; ctx.fill();
  }
  var TEMAS = {
    praia: { nome: "PRAIA", fundo: "#f1dfb4", txt: "#ffffff", ins: function (b, W, H) { return { l: b, t: b, r: b, b: Math.round(Math.max(b * 2.6, H * 0.11)) }; },
      antes: function (c, W, H, P, z) {
        var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#bfe6f2"); g.addColorStop(0.55, "#f6e7c4"); g.addColorStop(1, "#e8cf98"); c.fillStyle = g; c.fillRect(0, 0, W, H);
        var m = Math.min(W, H), sx = W - m * 0.1, sy = m * 0.085; c.fillStyle = "#FFB547"; c.beginPath(); c.arc(sx, sy, m * 0.045, 0, 7); c.fill();
        c.strokeStyle = "#FFB547"; c.lineWidth = m * 0.006; for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5; c.beginPath(); c.moveTo(sx + Math.cos(a) * m * 0.058, sy + Math.sin(a) * m * 0.058); c.lineTo(sx + Math.cos(a) * m * 0.075, sy + Math.sin(a) * m * 0.075); c.stroke(); }
      },
      depois: function (c, W, H, P, z) { var y = P.y + P.h - z.b * 0.15, a = Math.max(3, z.b * 0.12); ondas(c, W, y, a, "rgba(28,151,166,.92)", 0.4, 3); ondas(c, W, y + a * 1.6, a * 0.9, "rgba(79,195,214,.95)", 1.6, 4); ondas(c, W, y + a * 3, a * 0.6, "rgba(255,255,255,.85)", 2.4, 6); } },
    amor: { nome: "AMOR", fundo: "#fbd3df", txt: "#a3173d",
      antes: function (c, W, H, P) { c.fillStyle = "#fbd3df"; c.fillRect(0, 0, W, H); var m = Math.min(W, H), cs = ["#e5486b", "#ff7a95", "#ffffff", "#c2185b"];
        pontosNaBorda(W, H, P, 46, 7, m * 0.01).forEach(function (p) { c.fillStyle = cs[Math.floor(p[2] * 4)]; c.globalAlpha = 0.75 + p[3] * 0.25; coracao(0, c, p[0], p[1], m * (0.018 + p[3] * 0.028)); }); c.globalAlpha = 1; } },
    festa: { nome: "FESTA", fundo: "#1a1230", txt: "#ffffff",
      antes: function (c, W, H, P) { c.fillStyle = "#1a1230"; c.fillRect(0, 0, W, H); var m = Math.min(W, H), cs = ["#FFB547", "#e5486b", "#1C97A6", "#9F78E6", "#3ecf8e", "#ffffff"];
        pontosNaBorda(W, H, P, 90, 11, 0).forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(p[2] * 6.3); c.fillStyle = cs[Math.floor(p[3] * 6)];
          if (p[2] > 0.5) c.fillRect(-m * 0.008, -m * 0.003, m * 0.016, m * 0.006); else { c.beginPath(); c.arc(0, 0, m * 0.005, 0, 7); c.fill(); } c.restore(); }); } },
    natal: { nome: "NATAL", fundo: "#b3202c", txt: "#ffffff",
      antes: function (c, W, H, P) { c.fillStyle = "#b3202c"; c.fillRect(0, 0, W, H); var m = Math.min(W, H); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = Math.max(1.2, m * 0.003);
        pontosNaBorda(W, H, P, 34, 25, m * 0.02).forEach(function (p) { floco(c, p[0], p[1], m * (0.012 + p[3] * 0.018)); }); },
      depois: function (c, W, H, P, z) { c.strokeStyle = "#1f7a3a"; c.lineWidth = Math.max(2, z.l * 0.16); c.strokeRect(P.x - z.l * 0.3, P.y - z.t * 0.3, P.w + z.l * 0.6, P.h + z.t * 0.6); } },
    casamento: { nome: "CASAMENTO", fundo: "#f8f3ea", txt: "#8a6d1c",
      antes: function (c, W, H) { c.fillStyle = "#f8f3ea"; c.fillRect(0, 0, W, H); },
      depois: function (c, W, H, P, z) { var ouro = "#c9a227", m = Math.min(W, H); c.strokeStyle = ouro; c.lineWidth = Math.max(1, m * 0.002);
        [0.25, 0.6].forEach(function (k) { c.strokeRect(P.x - z.l * k, P.y - z.t * k, P.w + z.l * k * 2, P.h + z.t * k * 2); });
        var L = m * 0.07; [[P.x, P.y, 1, 1], [P.x + P.w, P.y, -1, 1], [P.x, P.y + P.h, 1, -1], [P.x + P.w, P.y + P.h, -1, -1]].forEach(function (k) {
          c.lineWidth = Math.max(1.5, m * 0.004); c.beginPath(); c.moveTo(k[0] + k[2] * L, k[1] - k[3] * z.t * 0.6);
          c.quadraticCurveTo(k[0] - k[2] * z.l * 0.6, k[1] - k[3] * z.t * 0.6, k[0] - k[2] * z.l * 0.6, k[1] + k[3] * L); c.stroke();
          c.fillStyle = ouro; c.beginPath(); c.arc(k[0] - k[2] * z.l * 0.6, k[1] - k[3] * z.t * 0.6, Math.max(2, m * 0.006), 0, 7); c.fill(); }); } },
    aniversario: { nome: "ANIVERSÁRIO", fundo: "#fff4e0", txt: "#c0392b", ins: function (b, W, H) { var x = Math.round(b * 1.2); return { l: x, t: Math.round(b * 2.2), r: x, b: Math.round(Math.max(b * 2, H * 0.09)) }; },
      antes: function (c, W, H, P) { c.fillStyle = "#fff4e0"; c.fillRect(0, 0, W, H); var m = Math.min(W, H), cs = ["#e5486b", "#1C97A6", "#FFB547", "#9F78E6", "#3ecf8e"];
        pontosNaBorda(W, H, P, 60, 33, 0).forEach(function (p) { c.fillStyle = cs[Math.floor(p[2] * 5)]; c.beginPath(); c.arc(p[0], p[1], m * (0.003 + p[3] * 0.004), 0, 7); c.fill(); }); },
      depois: function (c, W, H, P, z) { var m = Math.min(W, H), cs = ["#e5486b", "#1C97A6", "#FFB547", "#9F78E6"];
        [[0.06, 0], [0.13, 1], [0.87, 2], [0.94, 3]].forEach(function (k, i) { var x = W * k[0], y = z.t * 0.55 + (i % 2) * m * 0.025, rx = m * 0.03, ry = m * 0.038;
          c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = Math.max(1, m * 0.002); c.beginPath(); c.moveTo(x, y + ry); c.quadraticCurveTo(x - rx * 0.6, y + ry * 2.2, x, y + ry * 3.4); c.stroke();
          c.fillStyle = cs[k[1]]; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(x - rx * 0.35, y - ry * 0.35, rx * 0.25, ry * 0.3, -0.5, 0, 7); c.fill(); }); } },
    noite: { nome: "ESTRELAS", fundo: "#0b1433", txt: "#F5F1EA",
      antes: function (c, W, H, P) { var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#0b1433"); g.addColorStop(1, "#2a1450"); c.fillStyle = g; c.fillRect(0, 0, W, H); var m = Math.min(W, H);
        pontosNaBorda(W, H, P, 70, 51, 0).forEach(function (p) { c.fillStyle = p[2] > 0.7 ? "#FFB547" : "#ffffff"; c.globalAlpha = 0.5 + p[3] * 0.5; if (p[2] > 0.55) estrela(c, p[0], p[1], m * (0.006 + p[3] * 0.012)); else { c.beginPath(); c.arc(p[0], p[1], m * 0.0025, 0, 7); c.fill(); } }); c.globalAlpha = 1; } },
    tropical: { nome: "TROPICAL", fundo: "#0f4d3a", txt: "#ffffff",
      antes: function (c, W, H, P) { c.fillStyle = "#0f4d3a"; c.fillRect(0, 0, W, H); var m = Math.min(W, H), cs = ["#1e7a4f", "#2fa36b", "#145c40", "#5cc98a"];
        pontosNaBorda(W, H, P, 40, 64, m * 0.03).forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(p[2] * 6.3); c.fillStyle = cs[Math.floor(p[3] * 4)]; c.beginPath(); c.ellipse(0, 0, m * (0.03 + p[3] * 0.03), m * 0.012, 0, 0, 7); c.fill();
          c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 1; c.beginPath(); c.moveTo(-m * 0.03, 0); c.lineTo(m * 0.03, 0); c.stroke(); c.restore(); });
        pontosNaBorda(W, H, P, 6, 71, m * 0.02).forEach(function (p) { c.fillStyle = p[2] > 0.5 ? "#ff6f61" : "#FFB547"; for (var i = 0; i < 5; i++) { var a = i * 1.2566; c.beginPath(); c.ellipse(p[0] + Math.cos(a) * m * 0.012, p[1] + Math.sin(a) * m * 0.012, m * 0.012, m * 0.007, a, 0, 7); c.fill(); } }); } },
    neon: { nome: "NEON", fundo: "#05060a", txt: null,
      antes: function (c, W, H) { c.fillStyle = "#05060a"; c.fillRect(0, 0, W, H); },
      depois: function (c, W, H, P, z, B) { var m = Math.min(W, H), cor = B.cor && B.cor !== "#ffffff" ? B.cor : "#FF3EA5"; c.save(); c.strokeStyle = cor; c.shadowColor = cor; c.shadowBlur = m * 0.03;
        c.lineWidth = Math.max(2, m * 0.007); var k = z.l * 0.45; rr(c, P.x - k, P.y - k, P.w + k * 2, P.h + k * 2, m * 0.02); c.stroke(); c.shadowBlur = m * 0.012; c.lineWidth = Math.max(1, m * 0.0025); c.strokeStyle = "#ffffff"; c.stroke(); c.restore(); } },
    filme: { nome: "FILME", fundo: "#0d0d0d", txt: "#F5F1EA", ins: function (b, W, H) { var t = Math.round(Math.max(b * 1.8, H * 0.08)); return { l: Math.round(b * 0.6), t: t, r: Math.round(b * 0.6), b: t }; },
      antes: function (c, W, H, P, z) { c.fillStyle = "#0d0d0d"; c.fillRect(0, 0, W, H); var hW = z.t * 0.38, hH = z.t * 0.3, passo = hW * 1.9; c.fillStyle = "#e9e3d6";
        for (var x = passo * 0.4; x < W; x += passo) { rr(c, x, z.t * 0.33, hW, hH, hH * 0.25); c.fill(); rr(c, x, H - z.b * 0.33 - hH, hW, hH, hH * 0.25); c.fill(); } } },
    rasgado: { nome: "PAPEL RASGADO", fundo: "#ffffff", txt: "#222222", rasgado: true,
      antes: function (c, W, H) { c.fillStyle = "#fbfaf6"; c.fillRect(0, 0, W, H); } },
    formatura: { nome: "FORMATURA", fundo: "#14213d", txt: "#e3c56b", ins: function (b, W, H) { return { l: b, t: b, r: b, b: Math.round(Math.max(b * 2.2, H * 0.1)) }; },
      antes: function (c, W, H, P) { c.fillStyle = "#14213d"; c.fillRect(0, 0, W, H); var m = Math.min(W, H); c.fillStyle = "#e3c56b";
        pontosNaBorda(W, H, P, 26, 91, m * 0.02).forEach(function (p) { c.globalAlpha = 0.6 + p[3] * 0.4; estrela(c, p[0], p[1], m * (0.006 + p[3] * 0.01)); }); c.globalAlpha = 1; },
      depois: function (c, W, H, P, z) { c.strokeStyle = "#e3c56b"; c.lineWidth = Math.max(1.5, Math.min(W, H) * 0.003); c.strokeRect(P.x - z.l * 0.35, P.y - z.t * 0.35, P.w + z.l * 0.7, P.h + z.t * 0.7); } }
  };
  function caminhoRasgado(ctx, P, seed) {
    var r = semente(seed), d = Math.min(P.w, P.h) * 0.018, passo = Math.max(6, Math.min(P.w, P.h) / 45), x, y;
    ctx.beginPath(); ctx.moveTo(P.x, P.y);
    for (x = P.x; x <= P.x + P.w; x += passo) ctx.lineTo(x, P.y + r() * d);
    for (y = P.y; y <= P.y + P.h; y += passo) ctx.lineTo(P.x + P.w - r() * d, y);
    for (x = P.x + P.w; x >= P.x; x -= passo) ctx.lineTo(x, P.y + P.h - r() * d);
    for (y = P.y + P.h; y >= P.y; y -= passo) ctx.lineTo(P.x + r() * d, y);
    ctx.closePath();
  }
  /* ===== ADESIVOS, ACESSÓRIOS, ÍCONES, SELOS e OVERLAYS (16/11, pedido do dono) — camadas da própria foto, arrastáveis ===== */
  var ADESIVOS = [
    ["ACESSÓRIOS", ["🕶️", "👓", "🥽", "🎩", "👑", "🧢", "👒", "🎓", "🎀", "💍", "🧣", "💄", "👔", "🎧", "⌚", "👜"]],
    ["REAÇÕES", ["❤️", "🔥", "⭐", "✨", "💯", "👏", "👍", "🙌", "😍", "🤩", "😎", "🥳", "💥", "💫", "✅", "💬"]],
    ["EVENTO", ["🎤", "🎥", "📸", "🎬", "🎧", "🎸", "🥂", "🍾", "🎂", "🏆", "🎁", "🎉", "🎈", "🎊", "💡", "📍"]],
    ["NATUREZA", ["🌴", "🌊", "☀️", "🌙", "🌸", "🌻", "🍀", "🌈", "❄️", "🔥", "🐚", "🦋"]],
    ["SETAS", ["➡️", "⬅️", "⬆️", "⬇️", "↗️", "🔄", "⭕", "❗", "❓", "🔴", "🟡", "🟢"]]
  ];
  var SELOS = [["AO VIVO", "#e53935", "#fff"], ["NOVO", "#FFB547", "#1a1205"], ["PROMO", "#9F78E6", "#fff"], ["BASTIDORES", "#06080D", "#FFB547"], ["OBRIGADO!", "#1C97A6", "#fff"], ["SAVE THE DATE", "#F5F1EA", "#06080D"], ["ESGOTADO", "#06080D", "#fff"], ["EM BREVE", "#3ecf8e", "#06080D"]];
  var OVERLAYS = [["nenhum", "SEM OVERLAY"], ["luz", "LUZ QUENTE"], ["luzfria", "LUZ FRIA"], ["bokeh", "BOKEH"], ["grao", "GRANULAÇÃO"], ["poeira", "FILME ANTIGO"], ["arco", "ARCO-ÍRIS"], ["gradiente", "DEGRADÊ MARCA"], ["sol", "RAIO DE SOL"], ["vidro", "VIDRO / BRILHO"]];
  var ADS = null;   // id do adesivo selecionado
  /* ================= CAMADAS, FORMAS E MÁSCARAS (18/11) =================
     Elementos novos (imagem por cima, formas) moram em f.adesivos, junto dos adesivos: mesma seleção, arraste, histórico e "em todas".
     A ordem de TUDO o que fica por cima da foto (adesivos, imagens, formas, textos, logo) é f.ordem (chaves "a:id", "t:id", "logo");
     f.ocultos esconde sem apagar. Máscara = forma pronta e/ou traços pintados (em fração da largura: valem em qualquer resolução). */
  var FORMAS = [["ret", "▭ RETÂNGULO"], ["arred", "▢ ARREDONDADO"], ["elipse", "◯ CÍRCULO"], ["tri", "△ TRIÂNGULO"], ["losango", "◇ LOSANGO"], ["hex", "⬡ HEXÁGONO"], ["estrela", "☆ ESTRELA"], ["coracao", "♡ CORAÇÃO"], ["linha", "― LINHA"]];
  var MASCARAS = [["nenhuma", "SEM FORMA"], ["elipse", "◯ CÍRCULO"], ["arred", "▢ ARREDONDADA"], ["coracao", "♡ CORAÇÃO"], ["estrela", "☆ ESTRELA"], ["hex", "⬡ HEXÁGONO"], ["losango", "◇ LOSANGO"], ["tri", "△ TRIÂNGULO"], ["grad", "▼ SOME EMBAIXO"], ["gradc", "▲ SOME EM CIMA"], ["radial", "◉ SOME NAS BORDAS"]];
  var MISTURAS = [["source-over", "NORMAL"], ["multiply", "MULTIPLICAR"], ["screen", "CLAREAR (TELA)"], ["overlay", "SOBREPOR"], ["soft-light", "LUZ SUAVE"], ["darken", "ESCURECER"], ["lighten", "ILUMINAR"], ["difference", "DIFERENÇA"]];
  function caminhoForma(ctx, fo, x, y, w, h) {
    var cx = x + w / 2, cy = y + h / 2, i, pts;
    ctx.beginPath();
    if (fo === "elipse") ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    else if (fo === "arred") { rr(ctx, x, y, w, h, Math.min(w, h) * 0.18); return; }
    else if (fo === "tri") { ctx.moveTo(cx, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); }
    else if (fo === "losango") { ctx.moveTo(cx, y); ctx.lineTo(x + w, cy); ctx.lineTo(cx, y + h); ctx.lineTo(x, cy); ctx.closePath(); }
    else if (fo === "hex") { for (i = 0; i < 6; i++) { var a6 = Math.PI / 3 * i - Math.PI / 2; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a6) * w / 2, cy + Math.sin(a6) * h / 2); } ctx.closePath(); }
    else if (fo === "estrela") { for (i = 0; i < 10; i++) { var ae = Math.PI / 5 * i - Math.PI / 2, re = i % 2 ? 0.42 : 1; ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(ae) * w / 2 * re, cy + Math.sin(ae) * h / 2 * re); } ctx.closePath(); }
    else if (fo === "coracao") { ctx.moveTo(cx, y + h * 0.28); ctx.bezierCurveTo(cx, y + h * 0.02, x, y + h * 0.02, x, y + h * 0.34); ctx.bezierCurveTo(x, y + h * 0.62, cx - w * 0.2, y + h * 0.78, cx, y + h); ctx.bezierCurveTo(cx + w * 0.2, y + h * 0.78, x + w, y + h * 0.62, x + w, y + h * 0.34); ctx.bezierCurveTo(x + w, y + h * 0.02, cx, y + h * 0.02, cx, y + h * 0.28); ctx.closePath(); }
    else ctx.rect(x, y, w, h);
  }
  function mascAtiva(m) { return !!(m && ((m.forma && m.forma !== "nenhuma") || m.inv || (m.tracos && m.tracos.length))); }
  function mascaraCanvas(m, w, h) {
    var c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); var x = c.getContext("2d"), fo = m.forma || "nenhuma", g;
    x.fillStyle = "#000"; var nova = m.cx != null && REC && !/^(nenhuma|grad|gradc|radial)$/.test(fo) && (fo !== "livre" || (m.pts && m.pts.length > 2));
    if (nova) { var mn = REC.mascara(m, c.width, c.height); x.drawImage(mn, 0, 0); mn.width = mn.height = 1; }
    else if (fo === "livre") x.fillRect(0, 0, w, h);
    else if (fo === "grad" || fo === "gradc") { g = x.createLinearGradient(0, fo === "grad" ? 0 : h, 0, fo === "grad" ? h : 0); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.45, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    else if (fo === "radial") { g = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.22, w / 2, h / 2, Math.max(w, h) * 0.62); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    else if (fo === "nenhuma") x.fillRect(0, 0, w, h);
    else if (m.caixa) { var cb = m.caixa; caminhoForma(x, fo, cb.x * w, cb.y * h, cb.w * w, cb.h * h); x.fill(); }   /* 21/12: forma com lugar e tamanho */
    else { var mg = Math.min(w, h) * 0.02; caminhoForma(x, fo, mg, mg, w - 2 * mg, h - 2 * mg); x.fill(); }
    if (!!m.inv !== (m.modo === "esconder" && fo !== "nenhuma")) { x.globalCompositeOperation = "xor"; x.fillStyle = "#000"; x.fillRect(0, 0, w, h); }
    (m.tracos || []).forEach(function (t) {
      x.globalCompositeOperation = t.m === "volta" ? "source-over" : "destination-out"; x.strokeStyle = x.fillStyle = "#000"; x.lineCap = x.lineJoin = "round"; x.lineWidth = Math.max(1, t.r * 2 * w);
      var q = t.p; x.beginPath();
      if (q.length <= 2) { x.arc(q[0] * w, q[1] * h, Math.max(0.5, t.r * w), 0, 7); x.fill(); return; }
      x.moveTo(q[0] * w, q[1] * h); for (var i = 2; i < q.length; i += 2) x.lineTo(q[i] * w, q[i + 1] * h); x.stroke();
    });
    return c;
  }
  function comMascara(img, m, w, h) {
    var s = Math.min(1, 1600 / Math.max(w, h)); w = Math.max(1, Math.round(w * s)); h = Math.max(1, Math.round(h * s));
    var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
    x.drawImage(img, 0, 0, w, h); if (m.modo === "desfocar") { desfocarNaMasc(c, m); return c; }
    x.globalCompositeOperation = "destination-in"; var k = mascaraCanvas(m, w, h); x.drawImage(k, 0, 0); k.width = k.height = 1; return c;
  }
  function desfocarNaMasc(c, m) { if (!REC) return; var b = REC.borrar(c, m.forca), bx = b.getContext("2d"), k = mascaraCanvas(m, c.width, c.height), x = c.getContext("2d");
    bx.globalCompositeOperation = "destination-in"; bx.drawImage(k, 0, 0); x.globalCompositeOperation = "source-atop"; x.drawImage(b, 0, 0); x.globalCompositeOperation = "source-over"; b.width = b.height = k.width = k.height = 1; }
  function itensDe(f) {   /* tudo o que fica por cima da foto, de BAIXO para CIMA */
    var base = (f.adesivos || []).map(function (a) { return { k: "a:" + a.id, tipo: "a", o: a }; }).concat(G.textos.map(function (t) { return { k: "t:" + t.id, tipo: "t", o: t }; }));
    if (G.logo.on && logoAtual()) base.push({ k: "logo", tipo: "l", o: G.logo });
    var od = f.ordem || []; if (!od.length) return base;
    return base.map(function (it, i) { var p = od.indexOf(it.k); return { it: it, p: p < 0 ? 1e6 + i : p }; }).sort(function (a, b) { return a.p - b.p; }).map(function (z) { return z.it; });
  }
  /* 22/12 (dono: "não consigo arrastar ela para baixo, como um take de vídeo"): a FOTO (base) também tem lugar na ordem ("foto" em f.ordem; sem ela = embaixo de tudo).
     O que fica abaixo dela é desenhado ATRÁS — aparece onde a foto está vazada (recorte por cor, PNG, máscara). */
  function atrasDe(f) { var od = f.ordem || [], pf = od.indexOf("foto"), r = {}; if (pf > 0) for (var i = 0; i < pf; i++) r[od[i]] = 1; return r; }
  function nomeCamada(it) {
    if (it.tipo === "l") return ["★", "Logo"];
    if (it.tipo === "t") return ["T", String(variaveis(it.o.txt, ATUAL) || "Texto").slice(0, 26)];
    var a = it.o; if (a.img) return ["🖼", a.nome || "Imagem"]; if (a.forma) return ["◆", (FORMAS.filter(function (x) { return x[0] === a.forma; })[0] || ["", "Forma"])[1].replace(/^\S+\s/, "")];
    if (a.selo) return ["🏷", "Selo " + a.selo]; return [a.e, "Adesivo"];
  }
  /* 24/11 (dono: "camadas como no Photoshop — painel ao lado, arrastar para cima e para baixo, PASTAS para montar grupos"):
     f.grupos = [{id, nome, aberto}], f.grupoDe = {chave da camada: id da pasta}; a pasta ocupa o lugar "g:id" em f.ordem.
     arvore() = lista de CIMA para BAIXO com pastas (kids de cima para baixo); gravarArvore() devolve f.ordem e f.grupoDe. */
  function arvore(f) {
    var its = itensDe(f), od = f.ordem || [], gs = f.grupos || [], gd = f.grupoDe || {}, ok = {};
    gs.forEach(function (g) { ok[g.id] = g; });
    var seq = its.map(function (it, i) { var p = od.indexOf(it.k); return { k: it.k, p: p < 0 ? 1e6 + i : p }; });
    gs.forEach(function (g) { var p = od.indexOf("g:" + g.id); if (p >= 0) seq.push({ g: g.id, p: p + 0.5 }); });
    seq.push({ k: "foto", p: od.indexOf("foto") });
    seq.sort(function (a, b) { return a.p - b.p; }); seq.reverse();
    var top = [], nos = {};
    function no(id) { if (!nos[id]) { nos[id] = { tipo: "g", id: id, g: ok[id], kids: [] }; top.push(nos[id]); } return nos[id]; }
    seq.forEach(function (z) { if (z.g) no(z.g); else if (gd[z.k] && ok[gd[z.k]]) no(gd[z.k]).kids.push(z.k); else top.push({ tipo: "i", k: z.k }); });
    gs.forEach(function (g) { if (!nos[g.id]) { nos[g.id] = { tipo: "g", id: g.id, g: g, kids: [] }; top.unshift(nos[g.id]); } });
    return top;
  }
  function gravarArvore(f, top) {
    var lst = [], gd = {};
    top.forEach(function (n) { if (n.tipo === "g") { lst.push("g:" + n.id); n.kids.forEach(function (k) { lst.push(k); gd[k] = n.id; }); } else lst.push(n.k); });
    f.ordem = lst.reverse(); f.grupoDe = gd;
  }
  function tirarDaArvore(top, ref) {   /* tira um item ou uma pasta; devolve o nó tirado */
    for (var i = 0; i < top.length; i++) { var n = top[i];
      if (n.tipo === "g" && ref === "g:" + n.id) return top.splice(i, 1)[0];
      if (n.tipo === "i" && n.k === ref) return top.splice(i, 1)[0];
      if (n.tipo === "g") { var j = n.kids.indexOf(ref); if (j >= 0) { n.kids.splice(j, 1); return { tipo: "i", k: ref }; } } }
    return null;
  }
  /* solta "ref" em relação a "alvo": onde = acima | abaixo | dentro | fundo */
  function soltarCamada(ref, alvo, onde) {
    var f = fotoAtual(); if (!f || ref === alvo) return false; var top = arvore(f), n = tirarDaArvore(top, ref); if (!n) return false;
    if (ref === "foto" && onde === "dentro") onde = "abaixo"; if (onde === "fundo") top.push(n);
    else {
      var gi = -1, ki = -1, ti = -1;
      top.forEach(function (x, i) { if (x.tipo === "g" && alvo === "g:" + x.id) gi = i; if (x.tipo === "i" && x.k === alvo) ti = i; if (x.tipo === "g" && x.kids.indexOf(alvo) >= 0) { gi = i; ki = x.kids.indexOf(alvo); } });
      if (gi >= 0 && ki >= 0) {   /* alvo é uma camada dentro de pasta */
        if (n.tipo === "g" || ref === "foto") top.splice(onde === "acima" ? gi : gi + 1, 0, n); else top[gi].kids.splice(onde === "acima" ? ki : ki + 1, 0, n.k);
      } else if (gi >= 0) {       /* alvo é a pasta */
        var G2 = top[gi]; if (n.tipo === "i" && ref !== "foto" && (onde === "dentro" || (onde === "abaixo" && G2.g.aberto !== false && G2.kids.length))) { G2.kids.unshift(n.k); G2.g.aberto = true; }
        else top.splice(onde === "acima" ? gi : gi + 1, 0, n);
      } else if (ti >= 0) top.splice(onde === "acima" ? ti : ti + 1, 0, n);
      else top.unshift(n);
    }
    gravarArvore(f, top); return true;
  }
  function moverCamada(k, d) {   /* ▲ (d = 1) / ▼ (d = −1): um passo na lista, entrando e saindo das pastas, como no Photoshop */
    var f = fotoAtual(), top = arvore(f), gi = -1, ki = -1, ti = -1;
    top.forEach(function (x, i) { if ((x.tipo === "i" && x.k === k) || (x.tipo === "g" && k === "g:" + x.id)) ti = i; if (x.tipo === "g" && x.kids.indexOf(k) >= 0) { gi = i; ki = x.kids.indexOf(k); } });
    if (gi >= 0) { var K = top[gi].kids;
      if (d > 0) { if (ki > 0) { K.splice(ki - 1, 0, K.splice(ki, 1)[0]); } else { K.splice(ki, 1); top.splice(gi, 0, { tipo: "i", k: k }); } }
      else { if (ki < K.length - 1) { K.splice(ki + 1, 0, K.splice(ki, 1)[0]); } else { K.splice(ki, 1); top.splice(gi + 1, 0, { tipo: "i", k: k }); } }
    } else if (ti >= 0) { var n = top[ti], viz = top[ti - d];
      if (!viz) return;
      if (n.tipo === "i" && k !== "foto" && viz.tipo === "g") { top.splice(ti, 1); if (d > 0) viz.kids.push(k); else viz.kids.unshift(k); viz.g.aberto = true; }
      else { top.splice(ti, 1); top.splice(ti - d, 0, n); }
    } else return;
    gravarArvore(f, top);
  }
  function pontaCamada(k, topo) { var f = fotoAtual(), top = arvore(f), n = tirarDaArvore(top, k); if (!n) return; if (topo) top.unshift(n); else top.push(n); gravarArvore(f, top); }
  /* foto fechada (sem nada vazado) esconde o que foi para trás dela: dizer na hora, senão parece que a camada sumiu */
  function avisaAtras(k) { var f = fotoAtual(); if (!f || !atrasDe(f)[k]) return; previa(); var a = LAY && LAY.alfa, v = 0; if (a) for (var i = 3; i < a.d.length; i += 4) if (a.d[i] < 128) v++; if (!a || v < a.w * a.h * 0.004) toast("Foi para trás da foto. Recorte o fundo dela para aparecer."); }
  function mascAlvo() { var f = fotoAtual(); if (!f) return null; if (CAM === "foto") return f.masc || (f.masc = { forma: "nenhuma", tracos: [], fundo: "#000000" }); var a = adsSel(); if (a && a.img) return a.masc || (a.masc = { forma: "nenhuma", tracos: [] }); return null; }
  async function addImagemCamada(arq) {
    var f = fotoAtual(); if (!f || !arq) return null;
    var im; try { var copia = arq.arrayBuffer ? new Blob([await arq.arrayBuffer()], { type: arq.type || "image/png" }) : arq; im = copia instanceof Blob ? await abrirImagem(copia, arq.name) : copia; } catch (e) { toast("Não consegui abrir essa imagem."); return null; }
    var id = uid("im"); CAM_IMG[id] = reduzir(im, 1600);
    var a = { id: uid("ad"), img: id, nome: String(arq.name || "Imagem").replace(/\.[^.]+$/, "").slice(0, 24), cx: 0.5, cy: 0.5, tam: 46, rot: 0, op: 100, sombra: false };
    f.adesivos = (f.adesivos || []).concat([a]); ADS = a.id; SEL = CAM = "a:" + a.id; if (!telaGrande() && $("ed").classList.contains("cam-aberto")) abrirPainelCamadas(false); painel(); agendar(); return a;
  }
  function desenharLogo(ox, P, lay) {
    var LG = logoAtual(); if (!LG) return;
    var lw = P.w * G.logo.tam / 100, lh = lw * LG.naturalHeight / LG.naturalWidth, mg = Math.min(P.w, P.h) * G.logo.mar / 100, lx, ly;
    if (G.logo.x != null) { lx = P.x + G.logo.x * P.w - lw / 2; ly = P.y + G.logo.y * P.h - lh / 2; }
    else { var p = POS9.filter(function (q) { return q[0] === G.logo.pos; })[0] || POS9[8]; lx = P.x + mg + (P.w - lw - 2 * mg) * p[1]; ly = P.y + mg + (P.h - lh - 2 * mg) * p[2]; }
    lx = lim(lx, P.x, P.x + P.w - lw); ly = lim(ly, P.y, P.y + P.h - lh);
    var cor = G.logo.cor; if (cor === "auto") cor = luminancia(ox, lx, ly, lw, lh) > 0.55 ? "preta" : "branca";
    ox.globalAlpha = G.logo.op / 100; ox.drawImage(logoNaCor(LG, cor), lx, ly, lw, lh); ox.globalAlpha = 1;
    lay.logo = { x: lx, y: ly, w: lw, h: lh };
  }
  /* 22/12 (dono): AJUSTES também na camada escolhida (a.aj, os mesmos nomes da foto). Ao mexer na barra calcula pequeno; ao soltar, inteiro. */
  var AJC = {};
  function ajustada(a, im) {
    var g = AJC[a.id] || (AJC[a.id] = {}), lado = RAPIDO ? 700 : 1600, ch = JSON.stringify([a.img, a.ck || 0, a.aj, Math.min(lado, Math.max(im.width, im.height))]); if (g.ch === ch) return g.cv;
    var k = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); var x = c.getContext("2d", { willReadFrequently: true }), v = { split: null }; x.drawImage(im, 0, 0, c.width, c.height);
    AJ.forEach(function (q) { v[q[0]] = a.aj[q[0]] || 0; }); aplicarPixels(x, c.width, c.height, v); if (g.cv) g.cv.width = g.cv.height = 1; g.ch = ch; g.cv = c; return c;
  }
  function desenharAdesivo(ctx, a, P, lay) {
    var s = Math.max(10, P.w * a.tam / 100), cx = P.x + a.cx * P.w, cy = P.y + a.cy * P.h;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((a.rot || 0) * Math.PI / 180); if (a.esp || a.ev) ctx.scale(a.esp ? -1 : 1, a.ev ? -1 : 1); ctx.globalAlpha = (a.op == null ? 100 : a.op) / 100;
    var w = s, h = s;
    if (a.mix && a.mix !== "source-over") ctx.globalCompositeOperation = a.mix;
    if (a.img) {
      var im = CAM_IMG[a.img]; if (!im) { ctx.restore(); return; } if (REC && REC.ativo(a.ck)) im = REC.cor(im, a.ck, true, 0, RAPIDO).j;
      if (a.aj && Object.keys(a.aj).length) im = ajustada(a, im);
      h = s * im.height / im.width * (a.alt == null ? 100 : a.alt) / 100; var src = mascAtiva(a.masc) ? comMascara(im, a.masc, Math.round(w), Math.round(h)) : im;
      if (a.sombra) { ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = s * 0.05; ctx.shadowOffsetY = s * 0.015; }
      if (a.efs && a.efs.length && window.BWFotoFx) {   /* 24/11: EFEITOS na camada (guardados em cache; folga de 25% para rastro e brilho) */
        var W = Math.max(2, Math.round(w)), H = Math.max(2, Math.round(h)), pd = Math.round(Math.max(W, H) * 0.25), src0 = src;
        var fx = BWFotoFx.cache(a.img + "|" + W + "x" + H + "|" + JSON.stringify(a.efs) + "|" + JSON.stringify([a.masc || null, a.ck || null, a.aj || null]), function () {
          var b = document.createElement("canvas"); b.width = W + pd * 2; b.height = H + pd * 2; b.getContext("2d").drawImage(src0, pd, pd, W, H); var r = BWFotoFx.aplicar(b, a.efs); if (r !== b) b.width = b.height = 1; return r; });
        ctx.drawImage(fx, -w / 2 - pd * w / W, -h / 2 - pd * h / H, fx.width * w / W, fx.height * h / H);
      } else ctx.drawImage(src, -w / 2, -h / 2, w, h);
      if (src !== im) src.width = src.height = 1;   /* im recortado por cor fica na memória do recorte: nunca zerar aqui */
    } else if (a.forma) {
      h = s * (a.alt == null ? 100 : a.alt) / 100; ctx.fillStyle = ctx.strokeStyle = a.cor || "#FFB547";
      if (a.sombra) { ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = s * 0.06; ctx.shadowOffsetY = s * 0.02; }
      caminhoForma(ctx, a.forma, -w / 2, -h / 2, w, h);
      if (a.vazado) { ctx.lineWidth = Math.max(2, s * 0.035); ctx.stroke(); } else ctx.fill();
    } else if (a.selo) {
      var kS = (a.alt == null ? 100 : a.alt) / 100; if (kS !== 1) ctx.scale(1, kS);
      ctx.font = "800 " + Math.round(s * 0.42) + "px Montserrat, Inter, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      w = ctx.measureText(a.selo).width + s * 0.7; h = s * 0.78;
      ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = s * 0.12; ctx.fillStyle = a.cor; rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowColor = "transparent";
      if (a.selo === "AO VIVO") { ctx.fillStyle = a.tx; ctx.beginPath(); ctx.arc(-w / 2 + h * 0.48, 0, h * 0.14, 0, 7); ctx.fill(); ctx.fillText(a.selo, h * 0.16, h * 0.03); }
      else { ctx.fillStyle = a.tx; ctx.fillText(a.selo, 0, h * 0.03); }
      h *= kS;
    } else {
      var kE = (a.alt == null ? 100 : a.alt) / 100; if (kE !== 1) ctx.scale(1, kE); h = s * kE;
      ctx.font = Math.round(s) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (a.sombra) { ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = s * 0.12; ctx.shadowOffsetY = s * 0.04; }
      ctx.fillText(a.e, 0, s * 0.04);
    }
    ctx.restore();
    if (lay) lay.ades.push({ id: a.id, x: cx - w / 2, y: cy - h / 2, w: w, h: h, rot: a.rot || 0 });
  }
  function desenharOverlay(ctx, P, ov, forca) {
    if (!ov || ov === "nenhum") return;
    var k = (forca == null ? 70 : forca) / 100, w = P.w, h = P.h, m = Math.min(w, h), r = semente(77), i, g;
    ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, w, h); ctx.clip(); ctx.translate(P.x, P.y);
    if (ov === "luz" || ov === "luzfria") {
      ctx.globalCompositeOperation = "screen"; g = ctx.createRadialGradient(w * 0.08, h * 0.1, 0, w * 0.08, h * 0.1, m * 0.9);
      var c1 = ov === "luz" ? "255,140,40" : "60,170,255"; g.addColorStop(0, "rgba(" + c1 + "," + 0.75 * k + ")"); g.addColorStop(1, "rgba(" + c1 + ",0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      g = ctx.createRadialGradient(w * 0.95, h * 0.85, 0, w * 0.95, h * 0.85, m * 0.6); var c2 = ov === "luz" ? "255,60,120" : "150,90,255";
      g.addColorStop(0, "rgba(" + c2 + "," + 0.5 * k + ")"); g.addColorStop(1, "rgba(" + c2 + ",0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (ov === "bokeh") {
      ctx.globalCompositeOperation = "screen"; var cs = ["255,200,120", "255,255,255", "255,150,200", "150,200,255"];
      for (i = 0; i < 26; i++) { var x = r() * w, y = r() * h, rad = m * (0.02 + r() * 0.07); g = ctx.createRadialGradient(x, y, 0, x, y, rad); var cc = cs[Math.floor(r() * 4)];
        g.addColorStop(0, "rgba(" + cc + "," + 0.55 * k + ")"); g.addColorStop(0.7, "rgba(" + cc + "," + 0.25 * k + ")"); g.addColorStop(1, "rgba(" + cc + ",0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); }
    } else if (ov === "grao" || ov === "poeira") {
      var n = Math.round(w * h / (ov === "grao" ? 18 : 260));
      for (i = 0; i < n; i++) { var v = r() > 0.5 ? 255 : 0; ctx.fillStyle = "rgba(" + v + "," + v + "," + v + "," + (ov === "grao" ? 0.12 : 0.35) * k + ")"; ctx.fillRect(r() * w, r() * h, ov === "grao" ? 1.2 : 1 + r() * 2, ov === "grao" ? 1.2 : 1 + r() * 2); }
      if (ov === "poeira") { ctx.strokeStyle = "rgba(255,255,255," + 0.25 * k + ")"; ctx.lineWidth = 1; for (i = 0; i < 7; i++) { var x0 = r() * w; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + (r() - 0.5) * 20, h); ctx.stroke(); }
        ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "rgba(255,226,180," + 0.35 * k + ")"; ctx.fillRect(0, 0, w, h); }
    } else if (ov === "arco") {
      ctx.globalCompositeOperation = "screen"; g = ctx.createLinearGradient(0, 0, w, h);
      ["255,0,90", "255,150,0", "255,240,0", "0,220,120", "0,150,255", "160,0,255"].forEach(function (c, j, a) { g.addColorStop(j / (a.length - 1), "rgba(" + c + "," + 0.28 * k + ")"); });
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (ov === "gradiente") {
      var cA = (KIT.cores && KIT.cores[0]) || "#FFB547", cB = (KIT.cores && KIT.cores[1]) || "#06080D";
      g = ctx.createLinearGradient(0, h * 0.45, 0, h); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, cB); ctx.globalAlpha = 0.85 * k; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, cA); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.globalAlpha = 0.35 * k; ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (ov === "sol") {
      ctx.globalCompositeOperation = "screen";
      for (i = 0; i < 6; i++) { ctx.save(); ctx.translate(w * 0.9, -h * 0.05); ctx.rotate(0.9 + i * 0.13); g = ctx.createLinearGradient(0, 0, m * 1.4, 0);
        g.addColorStop(0, "rgba(255,230,160," + 0.5 * k + ")"); g.addColorStop(1, "rgba(255,230,160,0)"); ctx.fillStyle = g; ctx.fillRect(0, -m * 0.015 * (1 + i % 3), m * 1.4, m * 0.03 * (1 + i % 3)); ctx.restore(); }
    } else if (ov === "vidro") {
      ctx.globalCompositeOperation = "screen"; g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.42, "rgba(255,255,255,0)");
      g.addColorStop(0.5, "rgba(255,255,255," + 0.35 * k + ")"); g.addColorStop(0.58, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  /* ===== IA NO ROSTO (16/11): acha os rostos da foto no aparelho (MediaPipe Face Detector, Apache-2.0) e encaixa o acessório ===== */
  var MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14", detector = null, mpBase = null;
  function mpVision() {
    if (!mpBase) mpBase = import(MP + "/vision_bundle.mjs").then(function (v) { return v.FilesetResolver.forVisionTasks(MP + "/wasm").then(function (fs) { return { v: v, fs: fs }; }); })
      .catch(function (e) { mpBase = null; throw e; });
    return mpBase;
  }
  async function achaRostos(f) {
    if (!detector) {
      var b0 = await mpVision(), v = b0.v, fs = b0.fs;
      detector = await v.FaceDetector.createFromOptions(fs, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite" }, runningMode: "IMAGE", minDetectionConfidence: 0.45 });
    }
    var P = LAY.P, w = Math.round(Math.min(1024, P.w)), hh = Math.round(w * P.h / P.w), c = camadaFoto(f.prev, f, w, hh, true);
    var r = detector.detect(c), out = (r.detections || []).map(function (d) {
      var b = d.boundingBox, k = d.keypoints || [];
      return { x: b.originX / w, y: b.originY / hh, w: b.width / w, h: b.height / hh, olhos: k.length >= 2 ? [k[0], k[1]].sort(function (a, b2) { return a.x - b2.x; }) : null };
    });
    c.width = c.height = 1; return out;
  }
  var NO_ROSTO = { "🕶️": "olhos", "👓": "olhos", "🥽": "olhos", "🎩": "cabeca", "👒": "cabeca", "🧢": "cabeca", "🎓": "cabeca", "👑": "cabeca", "🎀": "lado", "🎧": "orelhas", "😎": "rosto", "😍": "rosto", "🤩": "rosto" };
  async function iaNoRosto(e) {
    var f = fotoAtual(); if (!f) return;
    $("ocup").hidden = false; $("ocup").textContent = "✨ Procurando rostos na foto (no seu aparelho)…";
    try {
      var rostos = await achaRostos(f); $("ocup").hidden = true;
      if (!rostos.length) { toast("Não achei rosto nesta foto (funciona melhor com rostos de frente)."); return; }
      var P = LAY.P, ar = P.w / P.h, tipo = NO_ROSTO[e] || "rosto";
      rostos.forEach(function (r) {
        var a = { id: uid("ad"), e: e, op: 100, sombra: tipo !== "olhos", rot: 0 }, cx = r.x + r.w / 2;
        if (tipo === "olhos" && r.olhos) { var o1 = r.olhos[0], o2 = r.olhos[1], d = Math.hypot((o2.x - o1.x), (o2.y - o1.y) / ar);
          a.cx = (o1.x + o2.x) / 2; a.tam = d * 175; a.cy = (o1.y + o2.y) / 2 - (a.tam / 100) * ar * 0.06; a.rot = Math.atan2((o2.y - o1.y) / ar, o2.x - o1.x) * 180 / Math.PI; }
        else if (tipo === "cabeca") { a.cx = cx; a.tam = r.w * (e === "👑" ? 80 : 105); a.cy = r.y + r.h * 0.02 - (a.tam / 100) * ar * 0.42; }
        else if (tipo === "lado") { a.cx = r.x + r.w * 0.85; a.cy = r.y; a.tam = r.w * 55; a.rot = 20; }
        else if (tipo === "orelhas") { a.cx = cx; a.cy = r.y + r.h * 0.35; a.tam = r.w * 150; }
        else { a.cx = cx; a.cy = r.y + r.h / 2; a.tam = r.w * 120; }
        a.tam = lim(Math.round(a.tam * 10) / 10, 3, 80); a.cx = lim(a.cx, -1, 2); a.cy = lim(a.cy, -1, 2);
        f.adesivos = (f.adesivos || []).concat([a]); ADS = a.id;
      });
      painel(); agendar(); toast("✨ " + rostos.length + " rosto(s) — ajuste o tamanho se precisar");
    } catch (er) { $("ocup").hidden = true; toast("Não deu para usar a IA de rosto agora (" + String(er && er.message || er).slice(0, 60) + ")."); }
  }

  /* ===== RETOQUE COM IA (16/11): MediaPipe Multi-class Selfie Segmenter (Apache-2.0), roda NO APARELHO.
     Separa cabelo, pele, roupa e fundo → cor do cabelo, cor da roupa, pele suave e efeito no fundo. Nada é enviado. ===== */
  var segmentador = null;
  var CORES_CAB = [["", "ORIGINAL"], ["#e2bd74", "LOIRO"], ["#efe2bd", "PLATINADO"], ["#a8452b", "RUIVO"], ["#7a4a2c", "CASTANHO"], ["#3a2418", "CHOCOLATE"], ["#141013", "PRETO"], ["#bcbcc4", "GRISALHO"], ["#e566a9", "ROSA"], ["#7b4fd3", "ROXO"], ["#2f6be0", "AZUL"], ["#25a586", "VERDE"]];
  var CORES_ROUPA = [["", "ORIGINAL"], ["#111216", "PRETO"], ["#f2f0ea", "BRANCO"], ["#1f3a6e", "MARINHO"], ["#c22b2b", "VERMELHO"], ["#d9a441", "MOSTARDA"], ["#2f7d4f", "VERDE"], ["#e8a7b8", "ROSÉ"], ["#8a6a4f", "CAQUI"], ["#6d6f78", "CINZA"]];
  var FUNDO_IA = [["", "ORIGINAL"], ["pb", "COR SÓ NA PESSOA"], ["desfoque", "DESFOCADO"], ["escuro", "ESCURECIDO"], ["claro", "CLAREADO"]];
  function iaAtiva(f) { var a = f && f.ia; return !!(f && f.seg && a && (a.cab || a.roupa || a.pele > 0 || a.fundo)); }
  async function segmentar(f) {
    if (!segmentador) {
      var b0 = await mpVision();
      segmentador = await b0.v.ImageSegmenter.createFromOptions(b0.fs, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite", delegate: "CPU" },
        runningMode: "IMAGE", outputCategoryMask: true, outputConfidenceMasks: false });   // CPU: no iPhone a GPU troca as categorias
    }
    var src = reduzir(f.prev, 768), w = src.width, h = src.height, r = segmentador.segment(src), cm = r.categoryMask, cat = cm.getAsUint8Array().slice(0), mw = cm.width, mh = cm.height;
    cm.close && cm.close();
    var px = src.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    /* 0 fundo · 1 cabelo · 2 pele do corpo · 3 pele do rosto · 4 roupa · 5 acessórios */
    var grupos = { cab: [1], pele: [2, 3], roupa: [4], fundo: [0] }, out = {}, achou = {};
    Object.keys(grupos).forEach(function (k) {
      var c = document.createElement("canvas"); c.width = mw; c.height = mh; var x = c.getContext("2d"), im = x.createImageData(mw, mh), d = im.data, soma = 0, n = 0;
      for (var i = 0; i < cat.length; i++) if (grupos[k].indexOf(cat[i]) >= 0) {
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = 255; n++;
        var sx = Math.min(w - 1, Math.round((i % mw) * w / mw)), sy = Math.min(h - 1, Math.round(Math.floor(i / mw) * h / mh)), q = (sy * w + sx) * 4;
        soma += (0.299 * px[q] + 0.587 * px[q + 1] + 0.114 * px[q + 2]) / 255;
      }
      x.putImageData(im, 0, 0);
      var suave = document.createElement("canvas"); suave.width = mw; suave.height = mh; var sx2 = suave.getContext("2d");
      sx2.filter = "blur(" + Math.max(1, Math.round(Math.max(mw, mh) / 400)) + "px)"; sx2.drawImage(c, 0, 0); if (sx2.filter === "none" || !sx2.filter) sx2.drawImage(c, 0, 0);
      c.width = c.height = 1; out[k] = suave; out[k + "L"] = n ? soma / n : 0.4; achou[k] = n / cat.length;
    });
    src.width = src.height = 1; out.achou = achou; return out;
  }
  function hexHsl(hex) {
    var r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0;
    if (mx !== mn) { var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    return [h, s, l];
  }
  function hslRgb(h, s, l) {
    if (!s) return [l * 255, l * 255, l * 255];
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    function t(x) { if (x < 0) x += 1; if (x > 1) x -= 1; return x < 1 / 6 ? p + (q - p) * 6 * x : x < 0.5 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p; }
    return [t(h + 1 / 3) * 255, t(h) * 255, t(h - 1 / 3) * 255];
  }
  function mascaraNaGeo(m, g, f, w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; desenharFonte(c.getContext("2d"), m, { sw: g.sw, sh: g.sh, s: g.s, dw: g.dw, dh: g.dh, x0: g.x0, y0: g.y0, ang: g.ang }, f); return c; }
  function desfocado(c, w, h, raio) {   /* desfoque que funciona em qualquer navegador (reduz e amplia) */
    var k = Math.max(2, raio), sw = Math.max(1, Math.round(w / k)), sh = Math.max(1, Math.round(h / k)), p = document.createElement("canvas"); p.width = sw; p.height = sh;
    var px = p.getContext("2d"); px.imageSmoothingQuality = "high"; px.drawImage(c, 0, 0, sw, sh);
    var o = document.createElement("canvas"); o.width = w; o.height = h; var ox = o.getContext("2d"); ox.imageSmoothingQuality = "high"; ox.drawImage(p, 0, 0, w, h); p.width = p.height = 1; return o;
  }
  function porCima(ctx, camada, mk, w, h, alfa) {
    var t = document.createElement("canvas"); t.width = w; t.height = h; var tx = t.getContext("2d"); tx.drawImage(camada, 0, 0); tx.globalCompositeOperation = "destination-in"; tx.drawImage(mk, 0, 0);
    ctx.save(); ctx.globalAlpha = alfa; ctx.drawImage(t, 0, 0); ctx.restore(); t.width = t.height = 1;
  }
  function retoqueIA(x, c, w, h, g, f) {
    var a = f.ia, S = f.seg, lado = Math.max(w, h), mk = {};
    function m(k) { return mk[k] || (mk[k] = mascaraNaGeo(S[k], g, f, w, h)); }
    if (a.pele > 0) { var b1 = desfocado(c, w, h, lado / (180 - a.pele * 0.9)); porCima(x, b1, m("pele"), w, h, Math.min(0.85, a.pele / 100 * 0.9)); b1.width = b1.height = 1; }
    if (a.fundo === "desfoque") { var b2 = desfocado(c, w, h, lado / (60 - a.fundoF * 0.45)); porCima(x, b2, m("fundo"), w, h, 1); b2.width = b2.height = 1; }
    var pin = [];
    if (a.cab) pin.push({ m: m("cab"), t: hexHsl(a.cab), L: S.cabL, k: a.cabF / 100 });
    if (a.roupa) pin.push({ m: m("roupa"), t: hexHsl(a.roupa), L: S.roupaL, k: a.roupaF / 100 });
    var fx = a.fundo === "pb" || a.fundo === "escuro" || a.fundo === "claro" ? { m: m("fundo"), k: a.fundoF / 100, modo: a.fundo } : null;
    if (pin.length || fx) {
      var im = x.getImageData(0, 0, w, h), d = im.data;
      pin.forEach(function (p) { p.d = p.m.getContext("2d").getImageData(0, 0, w, h).data; });
      if (fx) fx.d = fx.m.getContext("2d").getImageData(0, 0, w, h).data;
      for (var i = 0; i < d.length; i += 4) {
        for (var j = 0; j < pin.length; j++) {
          var p = pin[j], al = p.d[i + 3]; if (!al) continue; al = al / 255 * p.k;
          var r = d[i], gg = d[i + 1], b = d[i + 2], L = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
          var Ln = lim(p.t[2] + (L - p.L) * (p.t[2] > 0.6 ? 0.7 : 1.05), 0.02, 0.97), cc = hslRgb(p.t[0], p.t[1] * (0.55 + 0.6 * Math.min(Ln, 1 - Ln) * 2), Ln);
          d[i] = r + (cc[0] - r) * al; d[i + 1] = gg + (cc[1] - gg) * al; d[i + 2] = b + (cc[2] - b) * al;
        }
        if (fx) { var af = fx.d[i + 3]; if (af) { af = af / 255 * fx.k; var r2 = d[i], g2 = d[i + 1], b2_ = d[i + 2];
          if (fx.modo === "pb") { var y = 0.299 * r2 + 0.587 * g2 + 0.114 * b2_; d[i] = r2 + (y - r2) * af; d[i + 1] = g2 + (y - g2) * af; d[i + 2] = b2_ + (y - b2_) * af; }
          else if (fx.modo === "escuro") { var e = 1 - 0.65 * af; d[i] = r2 * e; d[i + 1] = g2 * e; d[i + 2] = b2_ * e; }
          else { var cl = 0.55 * af; d[i] = r2 + (255 - r2) * cl; d[i + 1] = g2 + (255 - g2) * cl; d[i + 2] = b2_ + (255 - b2_) * cl; } } }
      }
      x.putImageData(im, 0, 0);
    }
    Object.keys(mk).forEach(function (k) { mk[k].width = mk[k].height = 1; });
  }
  /* ===== IA CRIATIVA (16/11, opcional, NA NUVEM): pedido em texto → nova versão da foto (Cloudflare FLUX.2 pela Edge Function
     bw-ia-imagem). A conexão fica em assets/fotos-nuvem.js; aqui só preparamos a cópia pequena e recebemos a imagem nova. ===== */
  var SUG_IA = ["cabelo cacheado", "cabelo curto moderno", "cabelo loiro e longo", "barba bem feita", "sem barba", "óculos de sol", "terno azul-marinho", "vestido de festa elegante", "camisa social branca", "fundo de palco com luzes", "fundo de praia ao pôr do sol", "fundo de escritório moderno"];
  var IA_PEDIDO = "", iaConfirmou = false, criando = false, IA_NUVEM = null;
  async function iaCriar() {
    var f = fotoAtual(); if (!f || criando) return;
    var p = IA_PEDIDO.trim(); if (!p) { toast("Escreva o que a IA deve mudar (ex.: cabelo cacheado)."); return; }
    if (!window.BWFotosNuvem) { toast("Recarregue a página para usar a IA criativa."); return; }
    if (!iaConfirmou && !confirm("A IA criativa envia uma cópia pequena desta foto para a IA Brightway na nuvem e devolve uma NOVA versão (a original continua no editor). Nada fica guardado lá.\n\nUse só fotos que você tem permissão de editar. Continuar?")) return;
    iaConfirmou = true; criando = true; $("ocup").hidden = false; $("ocup").textContent = "✨ A IA está criando a nova versão (10 a 30 s)…";
    try {
      var src = reduzir(f.prev, 504), b = await new Promise(function (ok) { src.toBlob(ok, "image/jpeg", 0.9); });
      var k = 1024 / Math.max(src.width, src.height), w = Math.round(src.width * k / 16) * 16, h = Math.round(src.height * k / 16) * 16; src.width = src.height = 1;
      var r = await BWFotosNuvem.editar(b, p, w, h);
      if (r.erro) { toast(BWFotosNuvem.msg(r.erro)); return; }
      var i0 = FOTOS.indexOf(f), arq = new File([r.blob], f.nome + "-ia." + (r.blob.type === "image/png" ? "png" : "jpg"), { type: r.blob.type });
      await adicionar([arq], false);
      var nova = FOTOS.pop(); if (!nova) return;
      Object.assign(nova, { rot: f.rot, esp: f.esp, ev: f.ev, incl: f.incl, aj: clone(f.aj), filtro: f.filtro, adesivos: clone(f.adesivos || []), iaNuvem: p });
      FOTOS.splice(i0 + 1, 0, nova); ATUAL = i0 + 1; atualizarTudo("✨ Nova versão criada ao lado da original");
    } catch (e) { toast("A IA criativa não respondeu agora."); }
    finally { $("ocup").hidden = true; criando = false; }
  }
  var analisando = false;
  async function iaAnalisar(todas) {
    if (analisando) return; analisando = true;
    var lista = todas ? FOTOS.filter(function (f) { return !f.seg; }) : [fotoAtual()].filter(function (f) { return f && !f.seg; });
    if (!lista.length) { analisando = false; painel(); return; }
    $("ocup").hidden = false;
    try {
      for (var i = 0; i < lista.length; i++) {
        $("ocup").textContent = "✨ A IA está lendo " + (lista.length > 1 ? "a foto " + (i + 1) + " de " + lista.length : "a foto") + " (no seu aparelho" + (segmentador ? "" : "; na 1ª vez baixa ~16 MB") + ")…";
        await new Promise(function (ok) { setTimeout(ok, 30); });
        lista[i].seg = await segmentar(lista[i]);
      }
      $("ocup").hidden = true; painel(); agendar();
      var s = fotoAtual().seg; if (s && s.achou.cab < 0.003 && s.achou.pele < 0.003) toast("Quase não achei pessoa nesta foto");
      else toast("✨ Pronto: escolha a cor do cabelo, da roupa, a pele e o fundo.");
    } catch (er) { $("ocup").hidden = true; painel(); toast("Não deu para usar a IA de retoque agora (" + String(er && er.message || er).slice(0, 60) + ")."); }
    analisando = false;
  }

  /* ===== FOLHA DE OPÇÕES (toque num anexo: foto, logo, moldura) ===== */
  function folha(titulo, ops) {
    var f0 = document.getElementById("edFolha"); if (f0) f0.remove();
    var d = document.createElement("div"); d.id = "edFolha"; d.className = "ed-folha"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", titulo);
    d.innerHTML = '<div class="ed-folha-cx"><div class="ed-folha-tit">' + esc(titulo) + '</div>' + ops.map(function (o, i) {
      return '<button type="button" data-op="' + i + '" class="' + (o[2] ? "perigo" : "") + '"><span>' + o[0] + "</span></button>"; }).join("") +
      '<button type="button" data-op="x" class="fechar">Cancelar</button></div>';
    d.addEventListener("click", function (ev) {
      if (ev.target === d) { d.remove(); return; }
      var b = ev.target.closest("[data-op]"); if (!b) return; d.remove(); if (b.dataset.op !== "x") ops[+b.dataset.op][1]();
    });
    document.body.appendChild(d);
  }
  var substituirEm = -1;
  function opcoesFoto(i) {
    var f = FOTOS[i]; if (!f) return;
    folha("Foto " + (i + 1) + " de " + FOTOS.length + " · " + f.nome, [
      ["🔁 SUBSTITUIR FOTO (mantém a edição)", function () { substituirEm = i; $("arqTroca").click(); }],
      ["⧉ DUPLICAR", function () { var c = Object.assign({}, f, { masc: clone(f.masc || null), ck: clone(f.ck || null), aj: clone(f.aj), fundo: clone(f.fundo), adesivos: clone(f.adesivos || []), ia: clone(f.ia || IA0()), mini: f.mini }); FOTOS.splice(i + 1, 0, c); ATUAL = i + 1; atualizarTudo("Foto duplicada"); }],
      ["◀ MOVER PARA A ESQUERDA", function () { if (i > 0) { FOTOS.splice(i - 1, 0, FOTOS.splice(i, 1)[0]); ATUAL = i - 1; atualizarTudo(); } }],
      ["MOVER PARA A DIREITA ▶", function () { if (i < FOTOS.length - 1) { FOTOS.splice(i + 1, 0, FOTOS.splice(i, 1)[0]); ATUAL = i + 1; atualizarTudo(); } }],
      ["✦ COPIAR A EDIÇÃO DESTA PARA TODAS", function () { FOTOS.forEach(function (o) { if (o === f) return; o.aj = clone(f.aj); o.filtro = f.filtro; o.efs = clone(f.efs || []); o.zoom = f.zoom; o.adesivos = clone(f.adesivos || []); o.ordem = clone(f.ordem || []); o.ocultos = clone(f.ocultos || {}); o.travados = clone(f.travados || {}); o.ia = clone(f.ia || IA0()); }); atualizarTudo("Edição copiada para todas"); if (iaAtiva(f)) iaAnalisar(true); }],
      ["⇩ BAIXAR SÓ ESTA", function () { var a0 = ATUAL; ATUAL = i; exportar("uma").then(function () { ATUAL = a0; }); }],
      ["🗑 EXCLUIR DO EDITOR", function () { if (!confirm("Tirar esta foto do editor? (o arquivo no seu aparelho não é apagado)")) return; FOTOS.splice(i, 1); ATUAL = Math.min(ATUAL, FOTOS.length - 1); if (!FOTOS.length) { fecharEditor(false); desenharLista(); return; } atualizarTudo("Foto removida"); }, true]
    ]);
  }
  function atualizarTudo(msg) { desenharTiras(); desenharLista(); painel(); agendar(); if (msg) toast(msg); }
  function opcoesItemMarca(tipo, id) {
    var lista = tipo === "logo" ? KIT.logos : KIT.molduras, item = lista.filter(function (x) { return x.id === id; })[0]; if (!item) return;
    var ops = [];
    if (tipo === "logo") ops.push(["✓ USAR ESTA LOGO", function () { G.logo.id = id; G.logo.on = true; painel(); agendar(); }],
      ["✂ TIRAR O FUNDO (cor)", function () { G.logo.id = id; G.logo.on = true; tirarFundoLogo(false); }],
      ["✂ TIRAR FUNDO + BURACOS", function () { G.logo.id = id; G.logo.on = true; tirarFundoLogo(true); }]);
    else ops.push(["✓ USAR ESTA MOLDURA", function () { G.borda.png = id; painel(); agendar(); }]);
    ops.push(["✎ RENOMEAR", async function () { var n = prompt("Nome:", item.nome); if (!n) return; item.nome = n.slice(0, 40); await gravarKit(); painel(); if (!$("mk").hidden) desenharMarca(); }],
      ["🔁 SUBSTITUIR O ARQUIVO", function () { $("arqImg").dataset.para = tipo === "logo" ? "logo" : "moldura"; $("arqImg").dataset.troca = id; $("arqImg").click(); }],
      ["⇩ BAIXAR", function () { var a = document.createElement("a"); a.href = item.url; a.download = (item.nome || tipo) + ".png"; document.body.appendChild(a); a.click(); a.remove(); }],
      ["🗑 EXCLUIR", async function () { if (!confirm("Excluir " + (item.nome || "este item") + " de MINHA MARCA?")) return;
        if (tipo === "logo") { KIT.logos = KIT.logos.filter(function (x) { return x.id !== id; }); delete LOGOS[id]; if (G.logo.id === id) G.logo.id = ""; }
        else { KIT.molduras = KIT.molduras.filter(function (x) { return x.id !== id; }); delete MOLDS[id]; if (G.borda.png === id) G.borda.png = ""; }
        await gravarKit(); painel(); agendar(); if (!$("mk").hidden) desenharMarca(); }, true]);
    folha((tipo === "logo" ? "Logo · " : "Moldura · ") + (item.nome || ""), ops);
  }
  function insetsBorda(W, H) {
    var B = G.borda, b = Math.round(Math.min(W, H) * B.esp / 100), z = { l: 0, t: 0, r: 0, b: 0 };
    if (B.est === "solida" || B.est === "dupla") z.l = z.t = z.r = z.b = b;
    else if (B.est === "polaroid") { z.l = z.t = z.r = b; z.b = Math.round(Math.max(b * 4.2, H * 0.12)); }
    else if (B.est === "faixa") z.b = Math.round(Math.max(H * 0.085, b * 2));
    else if (B.est === "cinema") z.t = z.b = Math.round(H * 0.1);
    else if (B.est === "sombra") z.l = z.t = z.r = z.b = Math.round(b * 1.8);
    else if (TEMAS[B.est]) { if (TEMAS[B.est].ins) z = TEMAS[B.est].ins(b, W, H); else z.l = z.t = z.r = z.b = b; }
    return z;
  }
  /* desenha a foto (com corte/zoom/giro) numa área w×h */
  function geometria(fonte, f, w, h) {
    var sw = fonte.width || fonte.naturalWidth, sh = fonte.height || fonte.naturalHeight, r90 = f.rot % 180 !== 0;
    var rw = r90 ? sh : sw, rh = r90 ? sw : sh, caber = G.encaixe !== "cortar" && !!G.formato && G.formato !== "original";
    var ang = (f.incl || 0) * Math.PI / 180;
    if (f.rec && !CORTANDO && !caber) {   /* 21/12: corte livre — a área escolhida preenche o quadro */
      var Rc = f.rec, s1 = Math.max(w / (rw * Rc.w), h / (rh * Rc.h)), dw1 = rw * s1, dh1 = rh * s1;
      return { sw: sw, sh: sh, s: s1, dw: dw1, dh: dh1, x0: w / 2 - (Rc.x + Rc.w / 2) * dw1, y0: h / 2 - (Rc.y + Rc.h / 2) * dh1, ang: f.rot * Math.PI / 180 + ang, caber: false };
    }
    var base = caber ? Math.min(w / rw, h / rh) : Math.max(w / rw, h / rh);
    var kz = caber || !ang ? 1 : Math.abs(Math.cos(ang)) + Math.abs(Math.sin(ang)) * Math.max(w / h, h / w);
    var zz = CORTANDO ? 100 : f.zoom, ccx = CORTANDO ? 0 : f.cx, ccy = CORTANDO ? 0 : f.cy;
    var s = base * (zz / 100) * kz, dw = rw * s, dh = rh * s;
    var x0 = dw > w ? -(dw - w) / 2 * (1 + ccx / 100) : (w - dw) / 2, y0 = dh > h ? -(dh - h) / 2 * (1 + ccy / 100) : (h - dh) / 2;
    return { sw: sw, sh: sh, s: s, dw: dw, dh: dh, x0: x0, y0: y0, ang: f.rot * Math.PI / 180 + ang, caber: caber };
  }
  function desenharFonte(ctx, img, g, f) {
    ctx.save(); ctx.translate(g.x0 + g.dw / 2, g.y0 + g.dh / 2); ctx.rotate(g.ang); if (f.esp || f.ev) ctx.scale(f.esp ? -1 : 1, f.ev ? -1 : 1); ctx.scale(g.s, g.s);
    ctx.drawImage(img, -g.sw / 2, -g.sh / 2, g.sw, g.sh); ctx.restore();
  }
  function camadaFoto(fonte, f, w, h, sem) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high";
    var ehPrev = fonte === f.prev;
    if (!sem && window.BWFotoRetoque) fonte = BWFotoRetoque.fonte(fonte, f);
    if (!sem && window.BWFotoLocal) fonte = BWFotoLocal.fonte(fonte, f);   /* 08/12: liquefazer (empurrar, inchar, encolher) na foto de origem */   /* 08/12: manchas tiradas e ruído reduzido na foto de origem */
    var RC = !sem && REC && REC.ativo(f.ck) && f.fundo.modo !== "nenhum" ? REC.cor(fonte, f.ck, false, JSON.stringify([f.man || 0, f.ruido || 0, f.liq || 0]), ehPrev && RAPIDO) : null; if (RC) fonte = RC.img;   /* 22/12: recorte por cor (a cor da borda já limpa) */
    var g = geometria(fonte, f, w, h);
    if (g.caber && (g.dw < w - 1 || g.dh < h - 1)) {   // encaixe: fundo desfocado ou cor
      if (G.encaixe === "cor") { x.fillStyle = G.encaixeCor; x.fillRect(0, 0, w, h); }
      else { var cov = Math.max(w / (g.dw / g.s * 1), h / (g.dh / g.s)); x.save(); x.filter = "blur(" + Math.round(Math.max(w, h) / 40) + "px) brightness(.8)";
        var gc = { sw: g.sw, sh: g.sh, s: cov * 1.08, dw: g.dw / g.s * cov * 1.08, dh: g.dh / g.s * cov * 1.08, ang: g.ang };
        gc.x0 = (w - gc.dw) / 2; gc.y0 = (h - gc.dh) / 2; desenharFonte(x, fonte, gc, f); x.restore(); }
    }
    desenharFonte(x, fonte, g, f);
    if (!sem) aplicarPixels(x, w, h, efetivo(f));
    if (!sem && f.aj && f.aj._cor && window.BWFotoCor) BWFotoCor.aplicar(x, w, h, f.aj._cor);   /* 08/12: curvas, níveis, cor por cor e LUT */
    if (!sem && f.locais && f.locais.length && window.BWFotoLocal) BWFotoLocal.aplicar(x, w, h, (ehPrev ? f.locais : BWFotoLocal.limparVer(f.locais)).filter(function (l) { return !l.sobre; }));   /* 08/12: camadas de ajuste (uma cor, céu, degradê…) */
    if (!sem && iaAtiva(f)) retoqueIA(x, c, w, h, g, f);
    if (!sem && f.efs && f.efs.length && window.BWFotoFx) { var cFx = BWFotoFx.aplicar(c, f.efs); if (cFx !== c) { c.width = c.height = 1; c = cFx; } }   /* 24/11: EFEITOS na foto */
    if (sem || (!f.mask && !RC) || f.fundo.modo === "nenhum") return c;
    /* recorte: aplica a máscara da IA e troca o fundo */
    var m = document.createElement("canvas"); m.width = w; m.height = h; var mx = m.getContext("2d");
    mx.imageSmoothingQuality = "high"; if (f.mask) desenharFonte(mx, f.mask, { sw: g.sw, sh: g.sh, s: g.s, dw: g.dw, dh: g.dh, x0: g.x0, y0: g.y0, ang: g.ang }, f);
    if (RC) { if (f.mask) { var m2 = document.createElement("canvas"); m2.width = w; m2.height = h; var m2x = m2.getContext("2d"); m2x.imageSmoothingQuality = "high"; desenharFonte(m2x, RC.j, g, f); mx.globalCompositeOperation = "destination-in"; mx.drawImage(m2, 0, 0); m2.width = m2.height = 1; } else desenharFonte(mx, RC.j, g, f); }
    var suj = document.createElement("canvas"); suj.width = w; suj.height = h; var sx = suj.getContext("2d");
    sx.drawImage(c, 0, 0); sx.globalCompositeOperation = "destination-in"; sx.drawImage(m, 0, 0);
    var o = document.createElement("canvas"); o.width = w; o.height = h; var ox = o.getContext("2d");
    if (f.fundo.modo === "cor") { ox.fillStyle = f.fundo.cor; ox.fillRect(0, 0, w, h); }
    else if (f.fundo.modo === "desfoque") { ox.filter = "blur(" + Math.round(Math.max(w, h) * f.fundo.blur / 900) + "px)"; ox.drawImage(c, 0, 0); ox.filter = "none"; }
    else if (f.fundo.modo === "imagem" && CAM_IMG[f.fundo.img]) { var fi = CAM_IMG[f.fundo.img], kf = Math.max(w / fi.width, h / fi.height); ox.imageSmoothingQuality = "high"; ox.drawImage(fi, (w - fi.width * kf) / 2, (h - fi.height * kf) / 2, fi.width * kf, fi.height * kf); }   /* 22/12: outra foto no lugar do fundo */
    ox.drawImage(suj, 0, 0); m.width = m.height = suj.width = suj.height = 1;
    return o;
  }
  function fonteCss(t, px) { var fo = FONTES.filter(function (x) { return x[0] === t.fonte; })[0] || FONTES[0]; return fo[2] + " " + Math.round(px) + "px '" + fo[0] + "', system-ui, sans-serif"; }
  function desenharTexto(ctx, t, P, i, lay) {
    var txt = variaveis(t.txt, i); if (!txt.trim()) return;
    var fs = Math.max(8, P.w * t.tam / 100), linhas = txt.split("\n"), lh = fs * 1.18;
    ctx.save(); ctx.font = fonteCss(t, fs); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var lw = Math.max.apply(null, linhas.map(function (l) { return ctx.measureText(l).width; })), th = lh * linhas.length;
    var cx = P.x + t.cx * P.w, cy = P.y + t.cy * P.h, pad = fs * 0.35;
    cx = lim(cx, P.x + lw / 2 + pad, P.x + P.w - lw / 2 - pad); cy = lim(cy, P.y + th / 2 + pad, P.y + P.h - th / 2 - pad);
    if (t.estilo === "caixa") { ctx.fillStyle = t.fundo || corContraste(t.cor); ctx.globalAlpha = 0.82; rr(ctx, cx - lw / 2 - pad, cy - th / 2 - pad * 0.7, lw + pad * 2, th + pad * 1.4, pad * 0.8); ctx.fill(); ctx.globalAlpha = 1; }
    if (t.estilo === "sombra") { ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = fs * 0.3; ctx.shadowOffsetY = fs * 0.06; }
    linhas.forEach(function (l, k) {
      var y = cy - th / 2 + lh * (k + 0.5);
      if (t.estilo === "contorno") { ctx.lineWidth = Math.max(1.5, fs * 0.09); ctx.strokeStyle = corContraste(t.cor); ctx.lineJoin = "round"; ctx.strokeText(l, cx, y); }
      ctx.fillStyle = t.cor; ctx.fillText(l, cx, y);
    });
    ctx.restore();
    if (lay) lay.textos.push({ id: t.id, x: cx - lw / 2 - pad, y: cy - th / 2 - pad, w: lw + pad * 2, h: th + pad * 2 });
  }
  /* monta a foto final: área da foto → texto → logo → borda/moldura. Devolve canvas (e o desenho das áreas para arrastar) */
  function montar(fonte, f, alvo) {
    alvo = alvo || {}; var i = FOTOS.indexOf(f), R = razao(f), sz = tamanhoSaida(f, alvo, R), W = sz.W, H = sz.H, B = G.borda;
    var z = insetsBorda(W, H);
    if (G.formato === "original" && !G.car.n) { W += z.l + z.r; H += z.t + z.b; }   // original: a borda cresce para fora
    var P = { x: z.l, y: z.t, w: Math.max(1, W - z.l - z.r), h: Math.max(1, H - z.t - z.b) }, lay = { W: W, H: H, P: P, textos: [], logo: null };
    var o = document.createElement("canvas"); o.width = W; o.height = H; var ox = o.getContext("2d", { willReadFrequently: true });
    var TM = TEMAS[B.est];
    if (TM) TM.antes(ox, W, H, P, z, B);
    else if (B.est !== "nenhuma" && B.est !== "cantos") { ox.fillStyle = B.est === "cinema" ? "#000" : B.cor || "#fff"; ox.fillRect(0, 0, W, H); }
    var foto = camadaFoto(fonte, f, Math.round(P.w), Math.round(P.h), alvo.semAjustes), raio = Math.min(P.w, P.h) * B.raio / 100;
    if (B.est === "sombra") { ox.save(); ox.shadowColor = "rgba(0,0,0,.45)"; ox.shadowBlur = Math.min(W, H) * 0.035; ox.shadowOffsetY = Math.min(W, H) * 0.012; ox.fillStyle = "#000"; rr(ox, P.x, P.y, P.w, P.h, raio); ox.fill(); ox.restore(); }
    ox.save(); if (TM && TM.rasgado) { ox.shadowColor = "rgba(0,0,0,.3)"; ox.shadowBlur = Math.min(W, H) * 0.012; caminhoRasgado(ox, P, 5); ox.fillStyle = "#fff"; ox.fill(); ox.shadowColor = "transparent"; caminhoRasgado(ox, P, 5); } else rr(ox, P.x, P.y, P.w, P.h, raio);
    ox.clip();
    var MK = !alvo.semAjustes && mascAtiva(f.masc) ? f.masc : null;
    if (MK && MK.modo === "desfocar") desfocarNaMasc(foto, MK);
    else if (MK) { var fxm = foto.getContext("2d"), mkc = mascaraCanvas(MK, foto.width, foto.height); fxm.globalCompositeOperation = "destination-in"; fxm.drawImage(mkc, 0, 0); fxm.globalCompositeOperation = "source-over"; mkc.width = mkc.height = 1;
      if (MK.fundo && MK.fundo !== "transp") { ox.fillStyle = MK.fundo; ox.fillRect(P.x, P.y, P.w, P.h); } else ox.clearRect(P.x, P.y, P.w, P.h); }
    var tras = atrasDe(f), desenhaIt = function (it) { if (ocultoK(f, it.k)) return; if (it.tipo === "a") desenharAdesivo(ox, it.o, P, lay); else if (it.tipo === "t") desenharTexto(ox, it.o, P, i, lay); else desenharLogo(ox, P, lay); };
    lay.ades = []; lay.tras = tras;
    if (!alvo.semSobre && Object.keys(tras).length) { itensDe(f).forEach(function (it) { if (tras[it.k]) desenhaIt(it); });
      var ma = document.createElement("canvas"); ma.width = 72; ma.height = Math.max(1, Math.round(72 * P.h / P.w)); var mac = ma.getContext("2d", { willReadFrequently: true }); mac.drawImage(foto, 0, 0, ma.width, ma.height); lay.alfa = { w: ma.width, h: ma.height, d: mac.getImageData(0, 0, ma.width, ma.height).data }; ma.width = ma.height = 1; }
    ox.drawImage(foto, P.x, P.y, P.w, P.h); ox.restore();
    if (TM && TM.depois) TM.depois(ox, W, H, P, z, B);
    foto.width = foto.height = 1;
    if (B.est === "dupla") { var e2 = Math.max(1, Math.round(z.l * 0.18)); ox.strokeStyle = B.cor2; ox.lineWidth = e2; rr(ox, P.x - z.l * 0.45, P.y - z.t * 0.45, P.w + z.l * 0.9, P.h + z.t * 0.9, raio ? raio + z.l * 0.45 : 0); ox.stroke(); }
    if (B.est === "cantos") { var cm = Math.min(W, H), m = cm * Math.max(0.025, B.esp / 100), L = cm * 0.09; ox.strokeStyle = B.cor; ox.lineWidth = Math.max(2, cm * 0.008); ox.lineCap = "square";
      [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(function (k) { ox.beginPath(); ox.moveTo(k[0], k[1] + L * k[3]); ox.lineTo(k[0], k[1]); ox.lineTo(k[0] + L * k[2], k[1]); ox.stroke(); }); }
    if (!alvo.semAjustes) desenharOverlay(ox, P, G.overlay, G.overlayForca);
    if (!alvo.semSobre) itensDe(f).forEach(function (it) { if (!tras[it.k]) desenhaIt(it); });
    /* 08/12: camadas de ajuste marcadas "POR CIMA DE TUDO" valem também nos textos, adesivos, imagens e logo (só dentro da área da foto) */
    if (!alvo.semAjustes && window.BWFotoLocal && f.locais && f.locais.some(function (l) { return l.sobre; })) {
      var Ls = (fonte === f.prev ? f.locais : BWFotoLocal.limparVer(f.locais)).filter(function (l) { return l.sobre; }), pw2 = Math.max(1, Math.round(P.w)), ph2 = Math.max(1, Math.round(P.h)), tc = document.createElement("canvas"); tc.width = pw2; tc.height = ph2;
      var tx2 = tc.getContext("2d", { willReadFrequently: true }); tx2.drawImage(o, Math.round(P.x), Math.round(P.y), pw2, ph2, 0, 0, pw2, ph2); BWFotoLocal.aplicar(tx2, pw2, ph2, Ls);
      ox.save(); if (TM && TM.rasgado) caminhoRasgado(ox, P, 5); else rr(ox, P.x, P.y, P.w, P.h, raio); ox.clip(); ox.globalCompositeOperation = "copy"; ox.drawImage(tc, Math.round(P.x), Math.round(P.y)); ox.restore(); tc.width = tc.height = 1; }
    /* texto da borda */
    if (B.txt && (B.est === "polaroid" || B.est === "faixa" || B.est === "cinema" || (TM && z.b > Math.min(W, H) * 0.05))) {
      var faixa = z.b, fs = Math.max(10, Math.round(faixa * (B.est === "polaroid" ? 0.26 : 0.36)));
      ox.fillStyle = TM ? (TM.txt || B.cor || "#fff") : B.est === "cinema" ? "#F5F1EA" : corContraste(B.cor); ox.font = (B.est === "polaroid" ? "500 " : "600 ") + fs + "px Inter, system-ui, sans-serif"; ox.textAlign = "center"; ox.textBaseline = "middle";
      var tx = variaveis(B.txt, i); while (ox.measureText(tx).width > W * 0.9 && tx.length > 4) tx = tx.slice(0, -2);
      ox.fillText(tx, W / 2, H - faixa / 2);
    }
    /* moldura própria (PNG) por cima de tudo */
    if (B.png && MOLDS[B.png]) ox.drawImage(MOLDS[B.png], 0, 0, W, H);
    o.__lay = lay;
    return o;
  }

  /* ================= PRÉVIA ================= */
  var tDica = 0;
  var cv = $("cv"), LAY = null, pedido = 0, tFull = 0, RAPIDO = false;
  function agendar(rapido) {
    if (rapido) { RAPIDO = true; clearTimeout(tFull); tFull = setTimeout(function () { RAPIDO = false; agendar(); }, 220); }
    if (!pedido) pedido = requestAnimationFrame(function () { pedido = 0; previa(); });
    marcarHist();
    gravarUi("ui_fotos_ultimo", { saida: G.saida });
  }
  /* 22/12 (dono: "transparência por cima deixando a visualização da tela"): no celular o painel fica POR CIMA da foto e ela não encolhe ao abrir a ferramenta. Onde é preciso
     tocar na foto inteira (corte, máscara, recorte, camada, texto, adesivo, logo) o painel continua transparente, mas a foto sobe para caber toda. */
  function sobreFoto() { return !telaGrande() && /^(ajustes|filtros|efeitos|fundo|borda|preset)$/.test(ABA) && !$("ed").classList.contains("cam-aberto"); }
  function ajeitar(H) { var c = $("ctrl"), cob = $("ed").classList.contains("sobre") ? c.offsetHeight : 0, ph = $("palco").clientHeight, d = cob ? Math.max(0, Math.min(cob / 2, (ph - H) / 2 - 4)) : 0; cv.style.transform = d ? "translateY(" + -Math.round(d) + "px)" : ""; if ($("compModo")) $("compModo").style.bottom = cob ? cob + 8 + "px" : ""; if ($("edMini")) $("edMini").style.top = telaGrande() ? "" : (ph - cob) / 2 + "px"; }
  function previa() {
    if ($("ed").hidden) return; $("ed").classList.toggle("sobre", sobreFoto());
    var f = FOTOS[ATUAL], palco = $("palco");
    if (!f) { cv.width = cv.height = 1; $("dica").textContent = "Adicione fotos para começar."; return; }
    var pw = Math.max(200, palco.clientWidth - 24), ph = Math.max(160, palco.clientHeight - 24), dpr = Math.min(2, window.devicePixelRatio || 1);
    var lado = Math.round(Math.min(1400, Math.max(pw, ph) * dpr) * (RAPIDO ? 0.55 : 1));
    var c = montar(f.prev, f, SEGURA ? { lado: lado, semAjustes: true, semSobre: true } : { lado: lado }), W = c.width, H = c.height;
    LAY = c.__lay; requestAnimationFrame(caixaMostrar);
    var rotulo = function (x, t, px, py, dir) { x.font = "700 " + Math.round(11 * dpr) + "px Inter, sans-serif"; x.textBaseline = "top"; x.textAlign = dir; var m = x.measureText(t).width; x.fillStyle = "rgba(0,0,0,.6)"; x.fillRect(dir === "left" ? px - 6 : px - m - 6, py - 4, m + 12, 14 * dpr + 6); x.fillStyle = "#fff"; x.fillText(t, px, py); };
    if (COMPARAR && MODO_COMP === "lado" && !SEGURA) {   /* ANTES e DEPOIS inteiros, um ao lado do outro (ou um em cima do outro, o que ficar maior) */
      var a2 = montar(f.prev, f, { lado: lado, semAjustes: true, semSobre: true }), gp = Math.round(8 * dpr), hz = Math.min(pw / (2 * W + gp), ph / H) >= Math.min(pw / W, ph / (2 * H + gp));
      cv.width = hz ? 2 * W + gp : W; cv.height = hz ? H : 2 * H + gp; var xl = cv.getContext("2d");
      xl.drawImage(a2, 0, 0, W, H); xl.drawImage(c, hz ? W + gp : 0, hz ? 0 : H + gp);
      rotulo(xl, "ANTES", 10 * dpr, 10 * dpr, "left"); rotulo(xl, "DEPOIS", (hz ? W + gp : 0) + 10 * dpr, (hz ? 0 : H + gp) + 10 * dpr, "left");
      a2.width = a2.height = 1; c.width = c.height = 1; LAY = null;
      var sl2 = Math.min(pw / cv.width, ph / cv.height); cv.style.width = Math.round(cv.width * sl2) + "px"; cv.style.height = Math.round(cv.height * sl2) + "px"; cv.dataset.modo = "lado"; ajeitar(cv.height * sl2);
      $("dica").textContent = ""; return;
    }
    cv.dataset.modo = SEGURA ? "antes" : COMPARAR ? "div" : "";
    cv.width = W; cv.height = H; var x = cv.getContext("2d"); x.drawImage(c, 0, 0);
    if (SEGURA) rotulo(x, "ANTES · solte para voltar", 10 * dpr, 10 * dpr, "left");
    else if (COMPARAR) {
      var a = montar(f.prev, f, { lado: lado, semAjustes: true }), sx = Math.round(W * DIV);
      x.save(); x.beginPath(); x.rect(0, 0, sx, H); x.clip(); x.drawImage(a, 0, 0, W, H); x.restore();
      x.fillStyle = "rgba(0,0,0,.45)"; x.fillRect(sx - 2.5 * dpr, 0, 5 * dpr, H); x.fillStyle = "#fff"; x.fillRect(sx - 1.5 * dpr, 0, 3 * dpr, H);
      x.beginPath(); x.arc(sx, H / 2, 14 * dpr, 0, 7); x.fill();
      x.font = "700 " + Math.round(11 * dpr) + "px Inter, sans-serif"; x.textBaseline = "top";
      [["ANTES", 10 * dpr, "left"], ["DEPOIS", W - 10 * dpr, "right"]].forEach(function (k) { x.textAlign = k[2]; x.fillStyle = "rgba(0,0,0,.55)"; var m = x.measureText(k[0]).width; x.fillRect(k[2] === "left" ? k[1] - 6 : k[1] - m - 6, 10 * dpr - 4, m + 12, 14 * dpr + 6); x.fillStyle = "#fff"; x.fillText(k[0], k[1], 10 * dpr); });
      a.width = a.height = 1;
    }
    if (G.car.n > 1) { x.save(); x.setLineDash([8 * dpr, 6 * dpr]); x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 2 * dpr; for (var k = 1; k < G.car.n; k++) { x.beginPath(); x.moveTo(W * k / G.car.n, 0); x.lineTo(W * k / G.car.n, H); x.stroke(); } x.restore(); }
    if (PINTA && !SEGURA) { x.save(); x.strokeStyle = "#B79CFF"; x.lineWidth = 2 * dpr; x.setLineDash([8 * dpr, 5 * dpr]); var pb = PINTA.alvo === "foto" ? LAY.P : (LAY.ades || []).filter(function (t) { return "a:" + t.id === PINTA.alvo; })[0]; if (pb) x.strokeRect(pb.x, pb.y, pb.w, pb.h); x.restore(); }
    if ((ABA === "adesivos" || ABA === "camadas") && ADS && !SEGURA) { var ab = (LAY.ades || []).filter(function (t) { return t.id === ADS; })[0]; if (ab) { contorno(x, ab.x, ab.y, ab.w, ab.h, dpr, ab.rot); } }
    if (GUIA && !SEGURA) { x.save(); x.strokeStyle = "#fff"; x.lineWidth = 1.5 * dpr; x.shadowColor = "#000"; x.shadowBlur = 3 * dpr; x.beginPath(); if (GUIA.x) { x.moveTo(LAY.P.x + LAY.P.w / 2, LAY.P.y); x.lineTo(LAY.P.x + LAY.P.w / 2, LAY.P.y + LAY.P.h); } if (GUIA.y) { x.moveTo(LAY.P.x, LAY.P.y + LAY.P.h / 2); x.lineTo(LAY.P.x + LAY.P.w, LAY.P.y + LAY.P.h / 2); } x.stroke(); x.restore(); }
    mini();
    if (SEL && !SEGURA && !PINTA) { var sb = caixaDe(SEL); if (sb) { contorno(x, sb.x, sb.y, sb.w, sb.h, dpr, sb.rot); } }
    if (ABA === "texto" && TXT && !SEGURA) { var tb = LAY.textos.filter(function (t) { return t.id === TXT; })[0]; if (tb) { contorno(x, tb.x, tb.y, tb.w, tb.h, dpr); } }
    c.width = c.height = 1;
    var s = Math.min(pw / W, ph / H); cv.style.width = Math.round(W * s) + "px"; cv.style.height = Math.round(H * s) + "px"; ajeitar(H * s);
    var dicas = { foto: !telaGrande() && !CORTANDO ? "" : CORTANDO ? "Puxe as bordas da caixa" : telaGrande() ? "Arraste a foto para escolher o corte · roda do mouse = zoom" : "Arraste a foto · pinça = zoom", texto: G.textos.length ? "Arraste o texto na foto para mudar de lugar" : "", logo: G.logo.on ? "Arraste a logo na foto para mudar de lugar" : "", mascara: DESENHA ? "Contorne com o dedo o que vai na máscara" : AJM ? "Arraste, estique e gire a máscara" : "", recorte: PEGACOR ? "Toque na cor que vai sair" : "" };
    var nova = SEGURA ? "" : PINTA ? (PINTA.modo === "volta" ? "Pinte para TRAZER DE VOLTA" : "Pinte o que quer ESCONDER") : COMPARAR ? "Arraste para comparar antes e depois" : (dicas[ABA] || (FOTOS.length > 1 ? (ATUAL + 1) + " de " + FOTOS.length + " · " + f.nome : ""));
    if ($("dica").textContent !== nova) { $("dica").textContent = nova; $("dica").classList.remove("some"); clearTimeout(tDica); tDica = setTimeout(function () { $("dica").classList.add("some"); }, 3500); }
  }

  /* ---------- arrastar na prévia (corte, texto, logo, comparar) ---------- */
  var ptrs = {}, gesto = null;
  function noCanvas(ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * cv.width / r.width, y: (ev.clientY - r.top) * cv.height / r.height, fx: (ev.clientX - r.left) / r.width, fy: (ev.clientY - r.top) / r.height, r: r }; }
  function dentro(p, b) { if (b && b.rot) { var gr = -b.rot * Math.PI / 180, mx = b.x + b.w / 2, my = b.y + b.h / 2, ex = p.x - mx, ey = p.y - my; p = { x: mx + ex * Math.cos(gr) - ey * Math.sin(gr), y: my + ex * Math.sin(gr) + ey * Math.cos(gr) }; } return b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
  /* 22/11 (dono: "a foto está estática, não dá para usar o toque"): o DEDO mexe em tudo, em qualquer aba — um dedo ARRASTA o item que está
     por cima (texto, adesivo, imagem, forma, logo), DOIS dedos ESTICAM (e giram, nas camadas), dois dedos fora de item = zoom da foto;
     SEGURAR 0,5 s parado abre as OPÇÕES (frente, trás, duplicar, excluir…). O segundo dedo pode cair fora da foto: ouvimos o palco inteiro. */
  var SEL = null, palcoEl = $("palco");
  /* 22/12 (dono): a FOTO só anda, estica e gira com o dedo na ferramenta CORTE (ou com a Mão/Corte do computador). Nas outras ela fica parada —
     rolar as opções e esbarrar na foto não tira mais o enquadramento do lugar. Texto, adesivo, imagem e logo continuam sendo arrastados. */
  /* 22/12 (dono: "ao clicar sobre a foto ela é selecionada… cadeado como no editor de vídeo"): TOQUE escolhe (a camada ou a foto), arrastar e pinça só mexem no ESCOLHIDO.
     No CORTE e na aba FOTO a foto já vale como escolhida enquanto nenhuma camada estiver. */
  function fotoSolta() { var fe = window.BWFerr ? BWFerr.atual() : ""; if (fe === "h" || fe === "c") return true; if (SEL && SEL !== "foto") return false; return SEL === "foto" || ABA === "foto" || ABA === "estafoto"; }
  function opaca(p) { var a = LAY && LAY.alfa; if (!a) return true; var X = Math.floor((p.x - LAY.P.x) / LAY.P.w * a.w), Y = Math.floor((p.y - LAY.P.y) / LAY.P.h * a.h); return X < 0 || Y < 0 || X >= a.w || Y >= a.h ? false : a.d[(Y * a.w + X) * 4 + 3] > 127; }
  function caixaDe(k) { if (!LAY || !k) return null; if (k === "foto") return LAY.P; if (k === "logo") return LAY.logo; var id = k.slice(2), l = k[0] === "t" ? LAY.textos : LAY.ades; return (l || []).filter(function (b) { return b.id === id; })[0]; }
  /* 22/11 (dono: "um cadeadinho: trancada, mesmo tocando nela não mexe nem se altera"): f.travados[k] = 1 — o toque passa direto por ela,
     e a FOTO (base) trancada não arrasta nem dá zoom com os dedos. Só destrancando no 🔒 (lista de CAMADAS ou segurar o dedo). */
  function trancada(f, k) { return !!(f && f.travados && (f.travados[k] || (f.grupoDe && f.grupoDe[k] && f.travados["g:" + f.grupoDe[k]]))); }
  function ocultoK(f, k) { return !!(f && f.ocultos && (f.ocultos[k] || (f.grupoDe && f.grupoDe[k] && f.ocultos["g:" + f.grupoDe[k]]))); }
  function itemNoPonto(p, comTrancadas) { var f = FOTOS[ATUAL], its = itensDe(f).slice().reverse(), tras = atrasDe(f);
    for (var i = 0; i < its.length; i++) { var k = its[i].k; if (ocultoK(f, k) || (!comTrancadas && trancada(f, k))) continue; if (tras[k] && opaca(p)) continue; if (dentro(p, caixaDe(k))) return its[i]; } return null; }
  function itemDe(k) { var f = FOTOS[ATUAL]; return f && k ? itensDe(f).filter(function (z) { return z.k === k; })[0] || null : null; }
  function selecionarFoto() { if (SEL === "foto") return; var tinha = ADS || CAM !== "foto" || SEL; SEL = "foto"; CAM = "foto"; ADS = null; FX_EM = "foto"; if (tinha) { if (!telaGrande() && /^(camadas|texto|logo)$/.test(ABA)) irAba(""); else painel(); } agendar(true); }
  function selecionar(it) { var ant = SEL; SEL = it.k; if (ant !== SEL && !telaGrande()) setTimeout(desenharAbas, 0); if (it.tipo === "a") FX_EM = it.o.img ? "cam" : "foto"; var muda = false;
    if (it.tipo === "a" && ADS !== it.o.id) { ADS = it.o.id; CAM = it.k; muda = true; } else if (it.tipo === "t" && TXT !== it.o.id) { TXT = it.o.id; muda = true; }
    if (muda && ABA && ABA !== "salvar") painel(); else if (muda) desenharCamadas(); }
  var FAIXA_TAM = { a: [3, 150], t: [2, 30], l: [4, 60] };
  /* 28/11 (dono: "mexer nas imagens e eixos de forma livre em todas as ferramentas"): ALÇAS nas pontas da camada escolhida — sem tecla estica
     LIVRE (largura e altura soltas), Shift mantém a proporção, Alt estica do centro (BWLivre, o mesmo jeito do press kit). */
  var ALC = null;
  if (window.BWLivre) window.__fotosAlcas = BWLivre.alcas({
    caixa: function () {
      var f = FOTOS[ATUAL]; if ($("ed").hidden || !LAY || !ADS || SEGURA || COMPARAR || PINTA || !f || CORTANDO || AJM || DESENHA || PEGACOR || GMEX || !(ABA === "adesivos" || ABA === "camadas" || SEL === "a:" + ADS)) return null;
      var k = "a:" + ADS; if (trancada(f, k) || ocultoK(f, k)) return null; var b = caixaDe(k); if (!b) return null;
      var r = cv.getBoundingClientRect(), sx = r.width / cv.width, sy = r.height / cv.height; return { x: r.left + b.x * sx, y: r.top + b.y * sy, w: b.w * sx, h: b.h * sy };
    },
    giro: function () { var a = adsSel(); return a ? a.rot || 0 : 0; },
    comecar: function () { var f = FOTOS[ATUAL], a = (f.adesivos || []).filter(function (z) { return z.id === ADS; })[0]; if (!a || !LAY) { ALC = null; return; } var r = cv.getBoundingClientRect();
      ALC = { a: a, pw: LAY.P.w * r.width / cv.width, ph: LAY.P.h * r.height / cv.height, tam: a.tam, alt: a.alt == null ? 100 : a.alt, cx: a.cx, cy: a.cy }; },
    mudar: function (n, info) {   /* tudo em proporção da caixa da TELA: a prévia rápida muda o tamanho do canvas durante o arraste (regra 48) */
      if (!ALC) return; var a = ALC.a, I = info.ini, rw = n.w / I.w, rh = n.h / I.h;
      porTam({ tipo: "a", o: a }, ALC.tam * rw); var rwR = a.tam / ALC.tam;
      a.alt = Math.round(lim(ALC.alt * rh / rwR, a.forma ? 1 : 15, a.forma ? 300 : 400)); sincSlider("aAlt", a.alt);
      a.cx = lim(ALC.cx + info.dcx / ALC.pw, -1, 2); a.cy = lim(ALC.cy + info.dcy / ALC.ph, -1, 2);
      agendar(true);
    },
    fim: function () { ALC = null; marcarHist(); agendar(); }
  });
  function porTam(it, v) { var r = FAIXA_TAM[it.tipo]; it.o.tam = Math.round(lim(v, r[0], r[1]) * 2) / 2; sincSlider(it.tipo === "a" ? "aTam" : it.tipo === "t" ? "ttam" : "logoTam", it.o.tam); }
  function menuSegurar(x, y, it) {
    if (!window.BWFerr || !BWFerr.menu) return; try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
    var f = fotoAtual(), fim = function () { painel(); agendar(); gravarHist(); };
    /* 22/11 (dono: "segurar a foto abre opções — excluir, duplicar, aplicar efeito — como nos takes do vídeo"): menu completo da FOTO */
    if (!it) { var i0 = ATUAL, trF = trancada(f, "foto"); BWFerr.menu(x, y, [
        { icone: "✦", rot: "Melhorar sozinho (AUTO)", fn: function () { ACOES.auto1(); fim(); } },
        { icone: "🎨", rot: "Aplicar filtro…", fn: function () { irAba("filtros"); } }, { icone: "☀", rot: "Luz e cor (ajustes)…", fn: function () { irAba("ajustes"); } },
        { icone: "✨", rot: "Efeitos com IA…", fn: function () { irAba("fundo"); } }, { icone: "⛶", rot: "Corte e zoom…", fn: function () { irAba("foto"); } },
        { icone: "◐", rot: "Antes e depois", fn: function () { $("edComparar").click(); } },
        { icone: "⟲", rot: "Remover atributos (voltar ao original)", fn: function () { removerAtributos(); } }, "-",
        { icone: "⧉", rot: "Duplicar a foto", fn: function () { var c = Object.assign({}, f, { masc: clone(f.masc || null), ck: clone(f.ck || null), aj: clone(f.aj), fundo: clone(f.fundo), adesivos: clone(f.adesivos || []), ia: clone(f.ia || IA0()), ordem: clone(f.ordem || []), ocultos: clone(f.ocultos || {}), travados: clone(f.travados || {}), grupos: clone(f.grupos || []), grupoDe: clone(f.grupoDe || {}), efs: clone(f.efs || []), mini: f.mini }); FOTOS.splice(i0 + 1, 0, c); ATUAL = i0 + 1; atualizarTudo("Foto duplicada"); gravarHist(); } },
        { icone: "🔁", rot: "Substituir a foto (mantém a edição)", fn: function () { substituirEm = i0; $("arqTroca").click(); } },
        FOTOS.length > 1 ? { icone: "⇉", rot: "Copiar esta edição para todas", fn: function () { FOTOS.forEach(function (o) { if (o === f) return; o.aj = clone(f.aj); o.filtro = f.filtro; o.efs = clone(f.efs || []); o.zoom = f.zoom; o.adesivos = clone(f.adesivos || []); o.ordem = clone(f.ordem || []); o.ocultos = clone(f.ocultos || {}); o.travados = clone(f.travados || {}); o.ia = clone(f.ia || IA0()); }); atualizarTudo("Edição copiada para todas"); gravarHist(); } } : null,
        { icone: trF ? "🔓" : "🔒", rot: trF ? "Destrancar a foto" : "Trancar a foto (não arrasta nem dá zoom)", fn: function () { ACOES.camTrava("foto"); } },
        { icone: "⇩", rot: "Baixar só esta", fn: function () { exportar("uma"); } }, "-",
        { icone: "↶", rot: "Desfazer", off: HPOS <= 0, fn: desfazer }, { icone: "↷", rot: "Refazer", off: HPOS >= HIST.length - 1, fn: refazer },
        { icone: "🗑", rot: "Excluir a foto do editor", perigo: true, fn: function () { if (!confirm("Tirar esta foto do editor? (o arquivo no seu aparelho não é apagado)")) return; FOTOS.splice(i0, 1); ATUAL = Math.min(ATUAL, FOTOS.length - 1); if (!FOTOS.length) { fecharEditor(false); desenharLista(); return; } atualizarTudo("Foto removida"); } }
      ].filter(Boolean), "FOTO", true); return; }
    var k = it.k, ponta = function (topo) { pontaCamada(k, topo); };
    var dup = function () { var c = clone(it.o); c.cx = lim(c.cx + 0.05, 0, 1); c.cy = lim(c.cy + 0.05, 0, 1);
      if (it.tipo === "a") { c.id = uid("ad"); f.adesivos.push(c); ADS = c.id; CAM = SEL = "a:" + c.id; } else { c.id = uid("t"); G.textos.push(c); TXT = c.id; SEL = "t:" + c.id; } fim(); };
    var apaga = function () { if (it.tipo === "a") { f.adesivos = (f.adesivos || []).filter(function (z) { return z.id !== it.o.id; }); if (ADS === it.o.id) { ADS = null; CAM = null; PINTA = null; } }
      else if (it.tipo === "t") { G.textos = G.textos.filter(function (z) { return z.id !== it.o.id; }); if (TXT === it.o.id) TXT = null; } else G.logo.on = false;
      SEL = null; fim(); toast("Apagado — ↶ desfaz"); };
    BWFerr.menu(x, y, [
      { icone: "⬆", rot: "Trazer para a frente", fn: function () { ponta(true); fim(); } }, { icone: "↑", rot: "Subir uma camada", fn: function () { moverCamada(k, 1); fim(); } },
      { icone: "↓", rot: "Descer uma camada", fn: function () { moverCamada(k, -1); fim(); avisaAtras(k); } }, { icone: "⬇", rot: "Mandar para trás", fn: function () { ponta(false); fim(); avisaAtras(k); } }, "-",
      { icone: "＋", rot: "Maior", fn: function () { porTam(it, it.o.tam * 1.15); fim(); } }, { icone: "−", rot: "Menor", fn: function () { porTam(it, it.o.tam / 1.15); fim(); } },
      it.tipo === "a" ? { icone: "⇋", rot: "Espelhar", fn: function () { it.o.esp = !it.o.esp; fim(); } } : null,
      it.tipo === "a" ? { icone: "◑", rot: it.o.sombra ? "Tirar a sombra" : "Pôr sombra", fn: function () { it.o.sombra = !it.o.sombra; fim(); } } : null,
      it.tipo === "a" ? { icone: "◐", rot: "Máscara, mistura e opacidade…", fn: function () { ADS = it.o.id; CAM = k; irAba("camadas"); } } : null,
      it.tipo === "a" && it.o.alt != null && it.o.alt !== 100 && !it.o.forma ? { icone: "▭", rot: "Voltar à proporção original", fn: function () { it.o.alt = 100; sincSlider("aAlt", 100); fim(); } } : null,
      it.tipo !== "l" ? { icone: "⧉", rot: "Duplicar", fn: dup } : null,
      { icone: "👁", rot: "Esconder", fn: function () { f.ocultos = f.ocultos || {}; f.ocultos[k] = 1; SEL = null; fim(); } },
      { icone: trancada(f, k) ? "🔓" : "🔒", rot: trancada(f, k) ? "Destrancar" : "Trancar (não mexe mais)", fn: function () { f.travados = f.travados || {}; if (f.travados[k]) delete f.travados[k]; else f.travados[k] = 1; fim(); } },
      { icone: "✎", rot: "Editar", fn: function () { if (it.tipo === "t") { TXT = it.o.id; irAba("texto"); } else if (it.tipo === "l") irAba("logo"); else { ADS = it.o.id; CAM = k; irAba("camadas"); } } }, "-",
      { icone: "🗑", rot: "Excluir", perigo: true, fn: apaga }].filter(Boolean), nomeCamada(it)[1].toUpperCase(), true);
  }
  palcoEl.addEventListener("pointerdown", function (ev) {
    if (ev.target !== cv && ev.target !== palcoEl) return;
    var f = FOTOS[ATUAL]; if (!f || !LAY) return;
    if (ev.button === 2) return;
    if (window.BWFerr && BWFerr.atual() === "i") { contaGotas(ev); return; }
    if (window.BWFerr && BWFerr.atual() === "z") { f.zoom = Math.round(lim((f.zoom || 100) * (ev.altKey ? 1 / 1.25 : 1.25), 100, 400)); sincSlider("zoom", f.zoom); agendar(true); gravarHist(); return; }
    if (PEGACOR && ABA === "recorte") { ev.preventDefault(); pegarCorEm(noCanvas(ev)); return; }
    /* o iPhone às vezes não avisa que o dedo saiu (galeria, aviso, menu aberto no meio): o dedo "fantasma" ficava contando e um toque só virava pinça — zoom e giro sozinhos */
    if (ev.isPrimary) { ptrs = {}; gesto = null; GMEX = false; }
    try { palcoEl.setPointerCapture(ev.pointerId); } catch (e) {} ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var p = noCanvas(ev), ids = Object.keys(ptrs);
    if (window.BWFotoLocal && ABA === "ajustes" && (BWFotoLocal.modoLiq() || BWFotoLocal.pegando())) { delete ptrs[ev.pointerId];
      if (BWFotoLocal.pegando()) { var rc = cv.getBoundingClientRect(), dd = cv.getContext("2d").getImageData(Math.round((ev.clientX - rc.left) * cv.width / rc.width), Math.round((ev.clientY - rc.top) * cv.height / rc.height), 1, 1).data; if (dd[3] && BWFotoLocal.pegarCor(f, dd)) { agendar(false); gravarHist(); painel(); } return; }
      var Pl = LAY.P, gl = geometria(f.prev, f, Pl.w, Pl.h), ql = BWFotoRetoque.ponto(p.x - Pl.x, p.y - Pl.y, gl, f, Pl); if (!ql) return;
      if (BWFotoLocal.modoLiq() === "emp") { LIQ0 = { q: ql, id: ev.pointerId }; return; }
      var tl = BWFotoLocal.traco(ql, null); if (tl) { f.liq = (f.liq || []).concat([tl]); agendar(false); gravarHist(); painel(); } return; }
    if (window.BWFotoRetoque && BWFotoRetoque.modo() && ABA === "ajustes") { var Pm = LAY.P, gm = geometria(f.prev, f, Pm.w, Pm.h), mm = BWFotoRetoque.ponto(p.x - Pm.x, p.y - Pm.y, gm, f, Pm); delete ptrs[ev.pointerId]; if (mm) { f.man = (f.man || []).concat([mm]); agendar(false); gravarHist(); painel(); } return; }
    if (PINTA) { var uv = localDaPintura(p); if (uv) { var m0 = mascAlvo(); if (m0) { var tr = { m: PINTA.modo, r: PINTA.r / 100, p: [uv[0], uv[1]] }; m0.tracos = (m0.tracos || []).concat([tr]); gesto = { tipo: "pinta", t: tr }; agendar(true); } } return; }
    if (ids.length === 2) {   /* dois dedos: sempre no ESCOLHIDO; sem escolha, na camada que o 1º dedo pegou; senão, zoom da foto (se ela puder mexer) */
      clearTimeout(tSegura); if (COMPARAR || (gesto && gesto.tipo === "pinta")) return; var a = ptrs[ids[0]], b = ptrs[ids[1]], it2 = SEL && SEL !== "foto" ? itemDe(SEL) : gesto && gesto.it;
      if (it2 && !trancada(f, it2.k) && !ocultoK(f, it2.k)) { var bx2 = caixaDe(it2.k), P2 = LAY.P; gesto = { tipo: "pinca-it", it: it2, g: BWFotoGesto.dois(a, b, { giro: it2.tipo === "a" }), tam0: it2.o.tam, rot0: it2.o.rot || 0,
          cx: it2.tipo === "l" ? (bx2.x + bx2.w / 2 - P2.x) / P2.w : it2.o.cx, cy: it2.tipo === "l" ? (bx2.y + bx2.h / 2 - P2.y) / P2.h : it2.o.cy }; return; }
      gesto = !it2 && !trancada(f, "foto") && fotoSolta() ? { tipo: "pinca", g: BWFotoGesto.dois(a, b, { giro: false }), z0: f.zoom || 100, cx: f.cx, cy: f.cy } : null; return;   /* a foto NÃO gira com os dedos: girar virava o quadro e mudava o formato (print do dono); giro dela é no painel */
    }
    if (ids.length > 2) return;
    clearTimeout(tSegura); segura0 = { x: ev.clientX, y: ev.clientY };
    if (COMPARAR) { gesto = { tipo: "div" }; DIV = lim(p.x / cv.width, 0.02, 0.98); agendar(true); return; }
    var fe = window.BWFerr ? BWFerr.atual() : "v", it = (fe === "h" || fe === "c") ? null : itemNoPonto(p);
    /* a camada ESCOLHIDA manda: o dedo mexe ela mesmo com outra por cima; na aba CAMADAS, mesmo tocando fora dela (22/11) */
    var esc0 = fe !== "h" && fe !== "c" && SEL && SEL !== "foto" ? itemDe(SEL) : null; if (!esc0 && ABA === "camadas" && fe !== "h" && fe !== "c" && CAM && CAM !== "foto") esc0 = itemDe(CAM);
    if (esc0 && !ocultoK(f, esc0.k) && !trancada(f, esc0.k) && (dentro(p, caixaDe(esc0.k)) || (!it && ABA === "camadas"))) it = esc0;
    tSegura = setTimeout(function () { if (Object.keys(ptrs).length !== 1) return; var g = gesto; gesto = null; if (g && g.it) selecionar(g.it); var alvoM = (g && g.it) || itemNoPonto(p, true); menuSegurar(segura0.x, segura0.y, alvoM); }, 500);
    /* nada mexe ainda: o dedo só "pega" o item. Passou da folga = arrasta (e escolhe); soltou antes = era um toque */
    gesto = { tipo: "pega", it: it, p0: p, sx: ev.clientX, sy: ev.clientY, folga: BWFotoGesto.folga(ev.pointerType), livre: !it && !trancada(f, "foto") && fotoSolta() };
  });
  palcoEl.addEventListener("pointermove", function (ev) {
    if (ptrs[ev.pointerId] && segura0 && Math.abs(ev.clientX - segura0.x) + Math.abs(ev.clientY - segura0.y) > 9) clearTimeout(tSegura);
    if (!ptrs[ev.pointerId] || !gesto || SEGURA) return; ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    var f = FOTOS[ATUAL], p = noCanvas(ev);
    if (gesto.tipo === "pega") {
      if (Math.hypot(ev.clientX - gesto.sx, ev.clientY - gesto.sy) < gesto.folga) return; clearTimeout(tSegura); var ip = gesto.it, Pp = LAY.P;
      if (ip) { selecionar(ip); GMEX = true; var bp = caixaDe(ip.k) || Pp;
        gesto = ip.tipo === "t" ? { tipo: "txt", t: ip.o, it: ip, p0: p, cx: ip.o.cx, cy: ip.o.cy } : ip.tipo === "a" ? { tipo: "ades", a: ip.o, it: ip, p0: p, cx: ip.o.cx, cy: ip.o.cy } : { tipo: "logo", it: ip, p0: p, x: (bp.x + bp.w / 2 - Pp.x) / Pp.w, y: (bp.y + bp.h / 2 - Pp.y) / Pp.h };
      } else if (gesto.livre) gesto = { tipo: "pan", p0: p, cx: f.cx, cy: f.cy }; else { gesto = { tipo: "nada" }; return; }
    }
    if (gesto.tipo === "nada") return;
    if (gesto.tipo === "pinta") { var uv = localDaPintura(p), q = gesto.t.p; if (uv && (Math.abs(uv[0] - q[q.length - 2]) + Math.abs(uv[1] - q[q.length - 1]) > 0.004)) { q.push(uv[0], uv[1]); agendar(true); } return; }
    if (gesto.tipo === "pinca" || gesto.tipo === "pinca-it") { var ids = Object.keys(ptrs); if (ids.length < 2) return; var m2 = gesto.g.mover(ptrs[ids[0]], ptrs[ids[1]]), e2 = gesto.g.estado(), kx = cv.width / p.r.width, ky = cv.height / p.r.height, PQ = LAY.P; if (!e2.zoom && !e2.giro && !e2.arrasta) return; GMEX = true;
      if (gesto.tipo === "pinca") { f.zoom = Math.round(lim(gesto.z0 * m2.esc, 100, 400)); sincSlider("zoom", f.zoom); moverFoto(f, gesto, m2.dx * kx, m2.dy * ky, PQ); agendar(true); return; }
      var i2 = gesto.it; if (e2.zoom) porTam(i2, gesto.tam0 * m2.esc); if (e2.giro) { i2.o.rot = BWFotoGesto.ima(gesto.rot0 + m2.ang); sincSlider("aRot", i2.o.rot); }
      if (e2.arrasta) porLugar(i2, gesto.cx + m2.dx * kx / PQ.w, gesto.cy + m2.dy * ky / PQ.h); agendar(true); return; }
    if (gesto.tipo === "div") { DIV = lim(p.x / cv.width, 0.02, 0.98); agendar(true); return; }
    /* 16/11: o arraste mede em FRAÇÃO da tela — durante o arraste a prévia é refeita em resolução menor (mais rápida) e o
       canvas muda de tamanho; medir em pixels fazia o adesivo/texto "pular" para outro lugar */
    var dx = (p.fx - gesto.p0.fx) * cv.width, dy = (p.fy - gesto.p0.fy) * cv.height, P = LAY.P;
    if (gesto.it) { porLugar(gesto.it, (gesto.tipo === "logo" ? gesto.x : gesto.cx) + dx / P.w, (gesto.tipo === "logo" ? gesto.y : gesto.cy) + dy / P.h); agendar(true); }
    else if (gesto.tipo === "pan") { if (moverFoto(f, gesto, dx, dy, P)) agendar(true); }
  });
  var tSegura = 0, segura0 = null, GMEX = false, GUIA = null;
  function moverFoto(f, g0, dx, dy, P) { var g = geometria(f.prev, f, P.w, P.h), fx = g.dw > P.w + 2 ? (g.dw - P.w) / 2 : 0, fy = g.dh > P.h + 2 ? (g.dh - P.h) / 2 : 0;   /* sobra de arredondamento não é corte: sem isto a foto inteira "ia" para a borda calada */
    if (fx) f.cx = Math.round(lim(g0.cx - dx / fx * 100, -100, 100) * 10) / 10; if (fy) f.cy = Math.round(lim(g0.cy - dy / fy * 100, -100, 100) * 10) / 10; return fx || fy; }
  /* põe o item no lugar, com ímã no meio (linha branca); camada de imagem pode sair da foto até sumir (22/11) */
  function porLugar(it, cx, cy) { var r = cv.getBoundingClientRect(), tx = 6 / r.width, ty = 6 / r.height; GUIA = { x: Math.abs(cx - 0.5) < tx, y: Math.abs(cy - 0.5) < ty }; if (GUIA.x) cx = 0.5; if (GUIA.y) cy = 0.5;
    var a = it.tipo === "a" ? -1 : 0, b = it.tipo === "a" ? 2 : 1; if (it.tipo === "l") { G.logo.x = lim(cx, a, b); G.logo.y = lim(cy, a, b); } else { it.o.cx = lim(cx, a, b); it.o.cy = lim(cy, a, b); } }
  /* barrinha do ESCOLHIDO em cima da foto: cadeado, subir, descer e opções */
  var SV = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>"; }, IC = { auto: SV('<path d="M5 19L15.5 8.5M13.5 6.5l4 4"/><path d="M18.5 3v4M16.5 5h4M7 4v3M5.5 5.5h3M19 14v3M17.5 15.5h3"/>'), zera: SV('<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4 4.5V9h4.5"/>'), tranc: SV('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), solto: SV('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.7"/>'), sobe: SV('<path d="M12 19V6M6 11l6-6 6 6"/>'), desce: SV('<path d="M12 5v13M6 13l6 6 6-6"/>'), mais: SV('<circle cx="5.5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/>'), olho: SV('<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>'), semolho: SV('<path d="M4 4l16 16M9.5 6.3A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3 3.5M6.3 8A16 16 0 0 0 2.5 12S6 18 12 18a9 9 0 0 0 3.6-.8"/>') };
  function mini() { var m = $("edMini"); if (!m) return; var f = FOTOS[ATUAL], k = SEL, mostra = f && k && !SEGURA && !COMPARAR && !PINTA && !CORTANDO && !AJM && !DESENHA && !PEGACOR && !GMEX && (k === "foto" || itemDe(k)); m.hidden = !mostra; if (!mostra) return;
    var tr = trancada(f, k), ch = k + "|" + tr; if (m.dataset.ch === ch) return; m.dataset.ch = ch; m.innerHTML = '<button type="button" data-mi="trava" class="' + (tr ? "on" : "") + '" aria-label="' + (tr ? "Destrancar" : "Trancar") + '">' + (tr ? IC.tranc : IC.solto) + '</button><button type="button" data-mi="sobe" aria-label="Subir uma camada">' + IC.sobe + '</button><button type="button" data-mi="desce" aria-label="Descer uma camada">' + IC.desce + '</button>' + (k === "foto" ? '<button type="button" data-mi="mais" aria-label="Opções">' + IC.mais + "</button>" : '<button type="button" data-mi="lixo" class="perigo" aria-label="Excluir">' + SV('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>') + "</button>"); }
  if ($("edMini")) $("edMini").addEventListener("click", function (e) { var b = e.target.closest("[data-mi]"); if (!b || !SEL) return; var k = SEL, q = b.dataset.mi;
    if (q === "lixo") acaoItem("excluir"); else if (q === "trava") ACOES.camTrava(k); else if (q === "sobe" || q === "desce") { moverCamada(k, q === "sobe" ? 1 : -1); painel(); agendar(); gravarHist(); if (q === "desce") avisaAtras(k); } else { var r = b.getBoundingClientRect(); menuSegurar(r.left - 120, r.top - 330, k === "foto" ? null : itemDe(k)); } });
  function localDaPintura(p) {   /* ponto do toque → posição dentro do alvo da máscara (0–1), mesmo com o elemento girado/espelhado */
    if (!LAY || !PINTA) return null; var P = LAY.P, r4 = function (v) { return Math.round(v * 10000) / 10000; };
    if (PINTA.alvo === "foto") return [r4((p.x - P.x) / P.w), r4((p.y - P.y) / P.h)];
    var a = adsSel(), im = a && a.img && CAM_IMG[a.img]; if (!im) return null;
    var w = Math.max(10, P.w * a.tam / 100), h = w * im.height / im.width, dx = p.x - (P.x + a.cx * P.w), dy = p.y - (P.y + a.cy * P.h), rd = -(a.rot || 0) * Math.PI / 180;
    var lx = dx * Math.cos(rd) - dy * Math.sin(rd), ly = dx * Math.sin(rd) + dy * Math.cos(rd); if (a.esp) lx = -lx; if (a.ev) ly = -ly;
    return [r4(lx / w + 0.5), r4(ly / h + 0.5)];
  }
  var LIQ0 = null;
  function soltar(ev) { if (LIQ0 && ev.pointerId === LIQ0.id) { var f0 = FOTOS[ATUAL], l0 = LIQ0; LIQ0 = null; if (f0 && LAY && ev.type === "pointerup" && window.BWFotoLocal) { var p2 = noCanvas(ev), P2 = LAY.P, g2 = geometria(f0.prev, f0, P2.w, P2.h), q2 = BWFotoRetoque.ponto(p2.x - P2.x, p2.y - P2.y, g2, f0, P2), t2 = q2 && BWFotoLocal.traco(l0.q, q2); if (t2) { f0.liq = (f0.liq || []).concat([t2]); agendar(false); gravarHist(); painel(); } } return; }
    var gs = gesto; delete ptrs[ev.pointerId]; if (Object.keys(ptrs).length) { if (gs && (gs.tipo === "pinca" || gs.tipo === "pinca-it")) gesto = { tipo: "nada" }; return; }   /* saiu um dos dois dedos: o que ficou não arrasta nada (dava um tranco no fim) */
    clearTimeout(tSegura); GMEX = false; GUIA = null; if (SEGURA) { SEGURA = false; gesto = null; previa(); return; }
    if (gs && gs.tipo === "pega" && ev.type === "pointerup" && FOTOS[ATUAL] && LAY) {   /* TOQUE: escolhe o que está debaixo do dedo (trancada também, para poder destrancar) */
      var pt = noCanvas(ev), al = itemNoPonto(pt, true); if (al) selecionar(al); else if (dentro(pt, LAY.P)) selecionarFoto(); else if (SEL) { SEL = null; } }
    if (gs) agendar(); gesto = null; }
  palcoEl.addEventListener("pointerup", soltar); palcoEl.addEventListener("pointercancel", soltar);
  $("palco").addEventListener("wheel", function (ev) {
    var f = FOTOS[ATUAL]; if (!f || ABA !== "foto") return; ev.preventDefault();
    f.zoom = Math.round(lim(f.zoom * (ev.deltaY < 0 ? 1.08 : 1 / 1.08), 100, 400)); sincSlider("zoom", f.zoom); agendar(true);
  }, { passive: false });

  /* ================= HISTÓRICO (desfazer / refazer) ================= */
  var HIST = [], HPOS = -1, tHist = 0;
  function foto2(f) { return { rec: f.rec ? clone(f.rec) : null, rot: f.rot, incl: f.incl, esp: f.esp, ev: f.ev, cx: f.cx, cy: f.cy, zoom: f.zoom, aj: clone(f.aj), filtro: f.filtro, fundo: clone(f.fundo), adesivos: clone(f.adesivos || []), ia: clone(f.ia || IA0()), ordem: clone(f.ordem || []), ocultos: clone(f.ocultos || {}), travados: clone(f.travados || {}), masc: clone(f.masc || null), ck: clone(f.ck || null), grupos: clone(f.grupos || []), grupoDe: clone(f.grupoDe || {}), efs: clone(f.efs || []), man: clone(f.man || []), ruido: clone(f.ruido || null), liq: clone(f.liq || []), locais: clone(f.locais || []) }; }
  function snap() { return { g: JSON.stringify(G), f: JSON.stringify(FOTOS.map(foto2)), m: FOTOS.map(function (f) { return f.mask; }) }; }
  function igual(a, b) { return a && b && a.g === b.g && a.f === b.f && a.m.length === b.m.length && a.m.every(function (m, i) { return m === b.m[i]; }); }
  function marcarHist() { clearTimeout(tHist); tHist = setTimeout(gravarHist, 450); }
  function gravarHist() {
    clearTimeout(tHist); var s = snap(); if (igual(s, HIST[HPOS])) return botoesHist();
    HIST = HIST.slice(0, HPOS + 1); HIST.push(s); if (HIST.length > 40) HIST.shift(); HPOS = HIST.length - 1; botoesHist();
  }
  function restaurar(s) {
    G = normalizar(JSON.parse(s.g)); var fs = JSON.parse(s.f);
    FOTOS.forEach(function (f, i) { if (fs[i]) { Object.assign(f, fs[i]); f.mask = s.m[i] || null; } });
    if (TXT && !G.textos.some(function (t) { return t.id === TXT; })) TXT = null;
    painel(); pedido || (pedido = requestAnimationFrame(function () { pedido = 0; previa(); })); gravarUi("ui_fotos_ultimo", { saida: G.saida }); botoesHist();
  }
  function desfazer() { gravarHist(); if (HPOS > 0) { HPOS--; restaurar(HIST[HPOS]); } }
  function refazer() { if (HPOS < HIST.length - 1) { HPOS++; restaurar(HIST[HPOS]); } }
  function botoesHist() { $("edDesfazer").disabled = HPOS <= 0; $("edRefazer").disabled = HPOS >= HIST.length - 1; }

  /* ================= PAINEL DE CONTROLES ================= */
  var ICONES = {
    estafoto: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-6 6"/>',
    preset: '<path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/><path d="M12 9v5M9.5 11.5h5"/>',
    efeitos: '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/><path d="M5 16l.6 1.4L7 18l-1.4.6L5 20l-.6-1.4L3 18l1.4-.6z"/>',
    foto: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
    mascara: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="12" cy="12" r="4.6" stroke-dasharray="2.6 2"/>',
    recorte: '<path d="m13.5 6.5 4 4M12 5l7 7M15.2 8.2 6 17.4V20h2.6l9.2-9.2"/><path d="M17.5 4.2a2.2 2.2 0 0 1 3 3L18.4 9.3l-3-3z"/>',
    ajustes: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    filtros: '<circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="15" r="5"/>',
    texto: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    logo: '<path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    borda: '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10"/>',
    adesivos: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    fundo: '<path d="M4 20 10 9l4 7 2-3 4 7z"/><circle cx="17" cy="6" r="2"/><path d="M3 3l18 18" stroke-dasharray="2 2"/>',
    salvar: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>',
    camadas: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 17 9 5 9-5"/>'
  };
  /* 22/12 (dono: "layout de botões está uma bagunça, veja como Lightroom e Photoshop fazem"): no celular a barra segue a ordem do trabalho, com ícone E nome;
     FOTO entrou no CORTE, SALVAR e CAMADAS ficam só no alto, e CAMADA aparece quando há uma camada escolhida. No computador as abas são as de sempre. */
  var ABAS = [["foto", "CORTE"], ["mascara", "MÁSCARA"], ["recorte", "RECORTE"], ["estafoto", "FOTO"], ["preset", "PRESET"], ["ajustes", "AJUSTES"], ["filtros", "FILTROS"], ["efeitos", "EFEITOS"], ["texto", "TEXTO"], ["logo", "LOGO"], ["borda", "BORDA"], ["adesivos", "ADESIVOS"], ["camadas", "CAMADAS"], ["fundo", "✨ IA"], ["salvar", "EXPORTAR"]],
    ORDEM_CEL = ["camadas", "ajustes", "foto", "filtros", "recorte", "mascara", "texto", "adesivos", "efeitos", "fundo", "logo", "borda", "preset", "estafoto", "salvar"], NOME_CEL = { camadas: "Camada", fundo: "IA", preset: "Presets" };
  /* "REMOVER MANCHA" → "Remover mancha" (siglas ficam) */
  var IC_AJ = { "aj:exposicao": '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>', "aj:contraste": '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>', "aj:realces": '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M7 12h10"/>', "aj:sombras": '<path d="M19.5 14.5A8 8 0 1 1 10 4.5a6.5 6.5 0 0 0 9.5 10z"/>',
    "aj:temperatura": '<path d="M14 14.2V5.5a2 2 0 1 0-4 0v8.7a4 4 0 1 0 4 0z"/><path d="M12 9v8"/>', "aj:saturacao": '<path d="M12 3.5c3.5 4.2 6 7.3 6 10.3a6 6 0 0 1-12 0c0-3 2.5-6.1 6-10.3z"/>', "aj:desbotar": '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 19L20 7M13 19l7.5-7.5M3.5 18L16.5 5"/>', "aj:vinheta": '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><ellipse cx="12" cy="12" rx="5.5" ry="4.5"/>', "aj:nitidez": '<path d="M12 4l7.5 15.5h-15z"/>' };
  function frase(q) { if (q !== q.toUpperCase() || q.replace(/[^A-Za-zÀ-ú]/g, "").length < 3 || /_/.test(q)) return q; return q.toLowerCase().replace(/[a-zà-ú]/, function (c) { return c.toUpperCase(); }).replace(/(^|[^a-zà-ú])(ia|raw|png|jpg|psd|lut|hdr|pdf|dpi|rgb)(?![a-zà-ú])/gi, function (m, a, b) { return a + b.toUpperCase(); }).replace(/p&b/i, "P&B").replace(/youtube/i, "YouTube").replace(/instagram/i, "Instagram"); }
  /* 22/12 (dono: "use o mesmo princípio do editor de vídeo no de foto"): a FAIXA muda conforme o que está escolhido — nada (ou a foto) = ferramentas da foto;
     camada, texto ou logo = as ferramentas DELE, com o ‹ que volta. As abas que não estão na vez continuam na página (escondidas): atalhos e testes acham pelo data-aba. */
  var FAIXA_ANT = "";
  function abaBt(a, rot, fora) { var on = a === ABA || (a === "foto" && ABA === "estafoto" && !telaGrande()), n = ABAS.filter(function (x) { return x[0] === a; })[0][1]; return '<button type="button" data-aba="' + a + '"' + (fora ? " hidden" : "") + ' class="' + (on ? "on" : "") + '" aria-pressed="' + on + '" title="' + n + '" aria-label="' + (rot || n) + '"><svg viewBox="0 0 24 24">' + ICONES[a] + '</svg><span class="ab-rot">' + rot + "</span></button>"; }
  function desenharAbas() {
    var nav = $("abas"); if (telaGrande()) { nav.innerHTML = ABAS.map(function (a) { return abaBt(a[0], a[1]); }).join(""); FAIXA_ANT = "pc"; return; }
    var it = SEL && SEL !== "foto" ? itemDe(SEL) : null, f = FOTOS[ATUAL], x0 = nav.scrollLeft, ch = it ? SEL : "foto", vis, h = "";
    if (it) { var img = it.tipo === "a" && it.o.img, tr = trancada(f, SEL), oc = ocultoK(f, SEL), ac = function (k, ic, rot, cls) { return '<button type="button" data-item="' + k + '" class="' + (cls || "") + '" aria-label="' + rot + '"><svg viewBox="0 0 24 24">' + ic + '</svg><span class="ab-rot">' + rot + "</span></button>"; };
      vis = it.tipo === "t" ? [["texto", "Editar"]] : it.tipo === "l" ? [["logo", "Editar"]] : [["camadas", "Tamanho"]].concat(img ? [["ajustes", "Ajustes"], ["recorte", "Recorte"], ["mascara", "Máscara"], ["efeitos", "Efeitos"]] : []);
      h = ac("volta", '<path d="M15 5l-7 7 7 7"/>', "Voltar", "volta") + vis.map(function (v) { return abaBt(v[0], v[1]); }).join("") + ac("sobe", '<path d="M12 19V6M6 11l6-6 6 6"/>', "Subir") + ac("desce", '<path d="M12 5v13M6 13l6 6 6-6"/>', "Descer") + (it.tipo !== "l" ? ac("dup", '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/>', "Duplicar") : "") +
        ac("trava", tr ? '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>' : '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 7.6-1.7"/>', tr ? "Destrancar" : "Trancar", tr ? "on" : "") + ac("olho", '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' + (oc ? '<path d="M4 4l16 16"/>' : ""), oc ? "Mostrar" : "Esconder") + ac("mais", '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', "Opções") + ac("excluir", '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', "Excluir", "perigo"); }
    else vis = ORDEM_CEL.filter(function (k) { return !/^(estafoto|salvar|camadas)$/.test(k); }).map(function (k) { return [k]; });
    var usados = {}; vis.forEach(function (v) { usados[v[0]] = 1; });
    h += (it ? [] : vis).map(function (v) { return abaBt(v[0], NOME_CEL[v[0]] || frase(ABAS.filter(function (x) { return x[0] === v[0]; })[0][1])); }).join("") + ABAS.filter(function (a) { return !usados[a[0]]; }).map(function (a) { return abaBt(a[0], a[1], true); }).join("");
    nav.innerHTML = h; nav.classList.toggle("item", !!it); nav.scrollLeft = ch === FAIXA_ANT ? x0 : 0; FAIXA_ANT = ch;
    if (ch === "foto") { var on = nav.querySelector("button.on:not([hidden])"); if (on && (on.offsetLeft < nav.scrollLeft || on.offsetLeft + on.offsetWidth > nav.scrollLeft + nav.clientWidth)) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2; }
  }
  function soltarItem() { SEL = null; CAM = null; ADS = null; FX_EM = "foto"; }
  function acaoItem(q) { var k = SEL, it = itemDe(k), f = FOTOS[ATUAL]; if (!it) return;
    if (q === "volta") { soltarItem(); if (/^(camadas|texto|logo)$/.test(ABA)) irAba(""); else { painel(); agendar(); } return; }
    if (q === "trava") return ACOES.camTrava(k); if (q === "olho") { ACOES.camVer(k); agendar(); return; }
    if (q === "mais") { var pr = $("palco").getBoundingClientRect(); menuSegurar(pr.left + 60, pr.top + 20, it); return; }
    if (q === "sobe" || q === "desce") { moverCamada(k, q === "sobe" ? 1 : -1); painel(); agendar(); gravarHist(); if (q === "desce") avisaAtras(k); return; }
    if (q === "dup") { var c = clone(it.o); c.cx = lim(c.cx + 0.05, 0, 1); c.cy = lim(c.cy + 0.05, 0, 1); if (it.tipo === "a") { c.id = uid("ad"); f.adesivos.push(c); ADS = c.id; CAM = SEL = "a:" + c.id; } else { c.id = uid("t"); G.textos.push(c); TXT = c.id; SEL = "t:" + c.id; } }
    if (q === "excluir") { apagarCamada(f, k); if (it.tipo === "t") TXT = null; soltarItem(); PINTA = null; if (/^(camadas|texto|logo)$/.test(ABA)) ABA = ""; toast("Apagado — ↶ desfaz"); }
    desenharAbas(); painel(); agendar(); gravarHist(); }
  function irAba(a) {
    if (a !== ABA) { PR_USO = ""; PR_APAGA = false; }
    if (a === "salvar" && a !== ABA) delete GRUPO.salvar;   /* EXPORTAR abre sempre nos botões de baixar */
    if (!telaGrande() && $("ed").classList.contains("cam-aberto")) abrirPainelCamadas(false);
    if (a !== "foto") CORTANDO = null; if (a !== "mascara") { AJM = false; DESENHA = null; } if (a !== "recorte") PEGACOR = "";
    if (a !== "camadas") PINTA = null; if (a !== "ajustes" && window.BWFotoRetoque) BWFotoRetoque.sair(); if (a !== "ajustes" && window.BWFotoLocal) BWFotoLocal.sair(); ABA = a; desenharAbas(); painel(); if (a === "filtros") prevFiltros(); agendar(); var b = $("abas").querySelector('[data-aba="' + a + '"]'); if (b && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "center" }); }
  function camposLivre(pre, o, titulo) {
    o = o || {}; var L = livreDe(o);
    return '<div class="c-livre"><div class="c-tit">' + titulo + '</div><div class="c-livre-l">' +
      '<label><span>LARGURA</span><input class="c-campo" type="text" inputmode="decimal" data-k="' + pre + 'W" value="' + esc(o.w || "") + '" placeholder="ex.: 10"></label><b>×</b>' +
      '<label><span>ALTURA</span><input class="c-campo" type="text" inputmode="decimal" data-k="' + pre + 'H" value="' + esc(o.h || "") + '" placeholder="ex.: 15"></label></div>' +
      chips(pre + "Un", UNIDADES, o.un || "px") +
      (o.un && o.un !== "px" ? '<label class="c-livre-dpi"><span>RESOLUÇÃO (DPI)</span><input class="c-campo" type="text" inputmode="numeric" data-k="' + pre + 'Dpi" value="' + esc(o.dpi || 300) + '"></label><p class="c-nota">300 DPI = impressão de foto · 150 = banner visto de longe.</p>' : "") +
      '<p class="c-nota" id="' + pre + 'Nota">' + notaLivre(L) + "</p></div>";
  }
  function livreNota(pre, o) { var el = $(pre + "Nota"); if (el) el.innerHTML = notaLivre(livreDe(o)); }
  /* 24/11 (dono: "botão direito → REMOVER ATRIBUTOS, volta ao original em tudo"): zera o visual geral e a foto atual (↶ desfaz) */
  function removerAtributos() {
    var S = G.saida, ev = G.vars, f = FOTOS[ATUAL]; G = normalizar({}); G.saida = S; G.vars = ev; TXT = null; ADS = null; SEL = null; CAM = null;
    if (f) Object.assign(f, { rot: 0, incl: 0, esp: false, ev: false, cx: 0, cy: 0, zoom: 100, aj: {}, filtro: null, fundo: { modo: "nenhum", cor: "#ffffff", blur: 18 }, mask: null, adesivos: [], ia: IA0(), ordem: [], ocultos: {}, travados: {}, masc: null, ck: null, grupos: [], grupoDe: {}, efs: [] });
    painel(); agendar(); toast("⟲ Foto de volta ao original — ↶ desfaz");
  }
  function notaLivre(L) { return L.w && L.h ? "Fica: <b>" + L.w + " × " + L.h + " px</b>" : L.w || L.h ? "Fica: <b>" + (L.w || "auto") + " × " + (L.h || "auto") + " px</b> (o outro lado segue a foto)" : "Digite a largura e a altura."; }
  /* ===== EFEITOS (24/11): na foto (f.efs) ou na camada de imagem escolhida (a.efs) ===== */
  var FX_EM = "foto";
  function fxAlvo() { var f = fotoAtual(), a = adsSel(); if (FX_EM === "cam" && a && a.img) return { tipo: "cam", o: a, efs: a.efs || (a.efs = []) }; return { tipo: "foto", o: f, efs: f ? (f.efs || (f.efs = [])) : [] }; }
  /* ===== PAINEL DE CAMADAS (24/11) — lista de CIMA para BAIXO, pastas, arrastar pelo ⠿ ===== */
  var GSEL = null;
  var MINI_CAM = {};
  function miniCam(id, im) { if (!im) return ""; if (!MINI_CAM[id]) try { var c = reduzir(im, 64); MINI_CAM[id] = c.toDataURL("image/png"); } catch (e) { return ""; } return '<img alt="" src="' + MINI_CAM[id] + '">'; }
  function linhaCamada(f, it, n, ult, em) {
    var foto = it === "foto", k = foto ? "foto" : it.k, nm = foto ? ["", "Foto (base)"] : nomeCamada(it), oc = f.ocultos && f.ocultos[k], tr = f.travados && f.travados[k], ic = foto ? (f.mini ? '<img alt="" src="' + esc(f.mini) + '">' : "📷") : it.tipo === "a" && it.o.img ? miniCam(it.o.img, CAM_IMG[it.o.img]) || "🖼" : esc(nm[0]);
    return '<div class="cam-l' + (foto ? " base" : "") + ((SEL || CAM) === k ? " on" : "") + (oc ? " oculta" : "") + (em ? " dentro" : "") + '" data-cam="' + esc(k) + '" data-arr="' + esc(k) + '"' + (em ? ' data-grupo="' + esc(em) + '"' : "") + '>' +
      '<span class="cam-pega" title="Arraste para cima ou para baixo">⠿</span>' +
      '<button type="button" class="cam-n" data-k="camSel" data-v="' + esc(k) + '"><i>' + ic + '</i><span>' + esc(nm[1]) + (foto && mascAtiva(f.masc) ? " · com máscara" : "") + '</span></button>' +
      (foto ? "" : '<button type="button" class="cam-o" data-k="camVer" data-v="' + esc(k) + '" aria-label="' + (oc ? "Mostrar" : "Esconder") + ' camada ' + esc(nm[1]) + '">' + (oc ? IC.semolho : IC.olho) + '</button>') +
      '<button type="button" class="cam-o cam-tr' + (tr ? " on" : "") + '" data-k="camTrava" data-v="' + esc(k) + '" aria-label="' + (tr ? "Destrancar" : "Trancar") + (foto ? " a foto" : ' camada ' + esc(nm[1])) + '">' + (tr ? IC.tranc : IC.solto) + '</button>' +
      '<button type="button" class="cam-m" data-k="camCima" data-v="' + esc(k) + '" aria-label="Subir camada ' + esc(nm[1]) + '"' + (n === 0 ? " disabled" : "") + '>▲</button>' +
      '<button type="button" class="cam-m" data-k="camBaixo" data-v="' + esc(k) + '" aria-label="Descer camada ' + esc(nm[1]) + '"' + (ult ? " disabled" : "") + '>▼</button></div>';
  }
  function desenharCamadas() {
    var box = $("camCorpo"); if (!box) return; var f = FOTOS[ATUAL];
    $("ed").classList.toggle("cam-fechado", !!lerUi("ui_fotos_cam_fechado", 0));
    if ($("edCam")) $("edCam").classList.toggle("on", matchMedia("(min-width:900px)").matches ? !$("ed").classList.contains("cam-fechado") : $("ed").classList.contains("cam-aberto"));
    if (!f) { box.innerHTML = '<p class="c-nota">Abra uma foto.</p>'; return; }
    f.grupos = f.grupos || []; var mapa = {}; itensDe(f).forEach(function (it) { mapa[it.k] = it; }); mapa.foto = "foto"; if (SEL && !mapa[SEL]) SEL = null;
    if (CAM && CAM !== "foto" && !mapa[CAM]) CAM = null; if (GSEL && !f.grupos.some(function (g) { return g.id === GSEL; })) GSEL = null;
    var top = arvore(f), h = '<div class="cam-lista" id="camLista">', n = 0, total = 0;
    top.forEach(function (x) { total += 1 + (x.tipo === "g" && x.g.aberto !== false ? x.kids.length : 0); });
    top.forEach(function (x, ti) {
      if (x.tipo === "i") { if (mapa[x.k]) h += linhaCamada(f, mapa[x.k], n, n === total - 1); n++; return; }
      var g = x.g, gk = "g:" + g.id, oc = f.ocultos && f.ocultos[gk], tr = f.travados && f.travados[gk], ab = g.aberto !== false;
      h += '<div class="cam-l cam-g' + (GSEL === g.id ? " on" : "") + (oc ? " oculta" : "") + '" data-cam="' + esc(gk) + '" data-arr="' + esc(gk) + '">' +
        '<span class="cam-pega" title="Arraste a pasta inteira">⠿</span>' +
        '<button type="button" class="cam-o" data-k="grpAbre" data-v="' + esc(g.id) + '" aria-label="' + (ab ? "Fechar" : "Abrir") + ' a pasta ' + esc(g.nome) + '">' + (ab ? "▾" : "▸") + '</button>' +
        '<button type="button" class="cam-o" data-k="camVer" data-v="' + esc(gk) + '" aria-label="' + (oc ? "Mostrar" : "Esconder") + ' a pasta ' + esc(g.nome) + '">' + (oc ? IC.semolho : IC.olho) + '</button>' +
        '<button type="button" class="cam-o cam-tr' + (tr ? " on" : "") + '" data-k="camTrava" data-v="' + esc(gk) + '" aria-label="' + (tr ? "Destrancar" : "Trancar") + ' a pasta ' + esc(g.nome) + '">' + (tr ? IC.tranc : IC.solto) + '</button>' +
        '<button type="button" class="cam-n" data-k="grpSel" data-v="' + esc(g.id) + '" title="Dois toques para renomear"><i>📁</i><span>' + esc(g.nome) + '</span><small>' + x.kids.length + '</small></button>' +
        '<button type="button" class="cam-m" data-k="camCima" data-v="' + esc(gk) + '" aria-label="Subir a pasta"' + (ti === 0 ? " disabled" : "") + '>▲</button>' +
        '<button type="button" class="cam-m" data-k="camBaixo" data-v="' + esc(gk) + '" aria-label="Descer a pasta"' + (ti === top.length - 1 ? " disabled" : "") + '>▼</button></div>';
      n++;
      if (ab) x.kids.forEach(function (k, ki) { if (mapa[k]) h += linhaCamada(f, mapa[k], n, n === total - 1, g.id); n++; });
    });
    h += "</div>";
    h += '<div class="cam-acoes">' + (telaGrande() ? '<button type="button" class="chip" data-k="grpNova">📁 NOVA PASTA</button>' : "") +
      (CAM && CAM !== "foto" && mapa[CAM] ? '<button type="button" class="chip" data-k="grpAgrupar">⊕ PÔR NUMA PASTA NOVA</button>' + ((f.grupoDe || {})[CAM] ? '<button type="button" class="chip" data-k="grpTirar">⇱ TIRAR DA PASTA</button>' : "") : "") +
      (GSEL ? '<button type="button" class="chip" data-k="grpRenomear">✎ RENOMEAR</button><button type="button" class="chip" data-k="grpDesagrupar">⇲ DESFAZER A PASTA</button><button type="button" class="chip perigo" data-k="grpApagar">🗑 APAGAR A PASTA</button>' : "") +
      '<button type="button" class="chip" data-k="camImg">＋ IMAGEM</button><button type="button" class="chip" data-k="camTxt">＋ TEXTO</button></div>'; if (ARR_CAM) return;
    box.innerHTML = h;
  }
  function apagarCamada(f, k) {
    if (k.indexOf("a:") === 0) f.adesivos = (f.adesivos || []).filter(function (z) { return "a:" + z.id !== k; });
    else if (k.indexOf("t:") === 0) G.textos = G.textos.filter(function (t) { return "t:" + t.id !== k; });
    else if (k === "logo") G.logo.on = false;
  }
  var ARR_CAM = null, PEGAR_CAM = null;
  /* arrastar pelo ⠿ (mouse e dedo) ou segurando a linha, como um take na linha do tempo */
  (function () {
    var cp = $("camCorpo"); if (!cp) return; var arr = null, ultAlvo = null;
    function limpa() { if (ultAlvo) ultAlvo.classList.remove("alvo-acima", "alvo-abaixo", "alvo-dentro"); ultAlvo = null; }
    function alvoEm(x, y) {
      limpa(); var el = document.elementFromPoint(x, y), row = el && el.closest && el.closest("#camCorpo .cam-l"); if (!row || !arr) return null;
      var ref = row.dataset.cam; if (ref === arr.ref) return null;
      if (arr.ref.indexOf("g:") === 0 && row.dataset.grupo === arr.ref.slice(2)) return null;   /* pasta não entra nela mesma */
      var r = row.getBoundingClientRect(), fr = (y - r.top) / r.height, onde;
      if (row.classList.contains("cam-g") && arr.ref.indexOf("g:") !== 0 && arr.ref !== "foto") onde = fr < 0.28 ? "acima" : fr > 0.72 ? "abaixo" : "dentro";
      else onde = fr < 0.5 ? "acima" : "abaixo";
      ultAlvo = row; row.classList.add(onde === "dentro" ? "alvo-dentro" : onde === "acima" ? "alvo-acima" : "alvo-abaixo");
      return { alvo: ref, onde: onde };
    }
    function pegar(row, id, y) {
      var r = row.getBoundingClientRect(), fant = row.cloneNode(true); fant.classList.add("cam-fant"); fant.removeAttribute("id");
      fant.style.width = r.width + "px"; fant.style.left = r.left + "px"; fant.style.top = r.top + "px"; document.body.appendChild(fant);
      row.classList.add("cam-arr"); arr = { ref: row.dataset.arr, fant: fant, dy: y - r.top, solta: null, id: id }; ARR_CAM = arr; try { cp.setPointerCapture(id); } catch (x) { }
    }
    PEGAR_CAM = pegar;
    cp.addEventListener("pointerdown", function (e) { var pg = e.target.closest(".cam-pega"), row = pg && pg.closest("[data-arr]"); if (!row || arr) return; e.preventDefault(); pegar(row, e.pointerId, e.clientY); });
    cp.addEventListener("pointermove", function (e) {
      if (!arr) return; e.preventDefault(); arr.fant.style.top = (e.clientY - arr.dy) + "px";
      var rc = cp.getBoundingClientRect(); if (e.clientY < rc.top + 28) cp.scrollTop -= 10; else if (e.clientY > rc.bottom - 28) cp.scrollTop += 10;
      arr.solta = alvoEm(e.clientX, e.clientY);
    });
    function fim(e) {
      if (!arr) return; var a = arr; arr = ARR_CAM = null; limpa(); a.fant.remove();
      if (e && e.type === "pointerup" && a.solta && soltarCamada(a.ref, a.solta.alvo, a.solta.onde)) { painel(); agendar(); gravarHist(); if (a.solta.onde === "dentro") toast("📁 Na pasta"); avisaAtras(a.ref); }
      else desenharCamadas();
    }
    cp.addEventListener("pointerup", fim); cp.addEventListener("pointercancel", fim);
    cp.addEventListener("dblclick", function (e) { var b = e.target.closest('[data-k="grpSel"]'); if (b) { GSEL = b.dataset.v; ACOES.grpRenomear(); } });
    cp.addEventListener("click", function (ev) { var el = ev.target.closest("button[data-k]"); if (el) aplicarAcao(el, false); });
    $("camPainel").querySelector(".ed-cam-top").addEventListener("click", function (ev) { var el = ev.target.closest("button[data-k]"); if (el) aplicarAcao(el, false); });
  })();
  function abrirPainelCamadas(abrir) {
    var cel = !matchMedia("(min-width:900px)").matches;
    if (cel) $("ed").classList.toggle("cam-aberto", abrir == null ? !$("ed").classList.contains("cam-aberto") : abrir);
    else { var fech = abrir == null ? !lerUi("ui_fotos_cam_fechado", 0) : !abrir; gravarUi("ui_fotos_cam_fechado", fech ? 1 : 0); $("ed").classList.toggle("cam-fechado", fech); }
    var on = cel ? $("ed").classList.contains("cam-aberto") : !$("ed").classList.contains("cam-fechado"); $("edCam").classList.toggle("on", on);
    ajustarGaveta();
    if (on) desenharCamadas(); setTimeout(function () { try { window.dispatchEvent(new Event("resize")); } catch (e) { } }, 30);
  }
  /* no celular a gaveta cobre só a FOTO — os controles de baixo continuam à mão */
  function ajustarGaveta() { var pn = document.querySelector("#ed .ed-painel"), cp = $("camPainel"); if (!cp) return;
    cp.style.bottom = !matchMedia("(min-width:900px)").matches && pn ? pn.offsetHeight + "px" : ""; }
  window.addEventListener("resize", ajustarGaveta);
  if ($("edCam")) $("edCam").addEventListener("click", function () { abrirPainelCamadas(); });
  if ($("camFechar")) $("camFechar").addEventListener("click", function () { abrirPainelCamadas(false); });

  /* ===== 21/12 (dono): formatos e máscaras em ÍCONE, caixa de corte/máscara com alças, opções em GRUPOS que rolam para o lado ===== */
  var FM_CURTO = { original: "ORIGINAL", "4:5": "4:5", "1:1": "1:1", "9:16": "9:16", "16:9": "16:9", yt: "YOUTUBE", "3:2": "3:2", "2:3": "2:3", livre: "MEDIDA" };
  function formatosIcones() {
    var at = G.car.n ? "" : G.formato;
    return '<div class="c-rolar fm-ic">' + FORMATOS.map(function (x) { var r = x[2], w = 26, hh = 26; if (r) { if (r >= 1) hh = 26 / r; else w = 26 * r; }
      var tr = r ? "" : ";border-style:dashed;width:20px;height:26px"; return '<button type="button" class="fm-bt' + (x[0] === at ? " on" : "") + '" data-k="formato" data-v="' + x[0] + '" aria-label="Formato ' + x[1] + '"><b class="fm-q" style="width:' + Math.round(w) + "px;height:" + Math.round(hh) + "px" + tr + '"></b>' + (FM_CURTO[x[0]] || x[1]) + "</button>"; }).join("") + "</div>";
  }
  /* 22/12 (dono: rolagem ruim no celular): dentro do grupo, o que rola para o lado fica numa faixa (.grp-rol) e as BARRAS de ajuste saem dela —
     barra deslizante dentro de rolagem lateral disputa o dedo (no Android o valor mudava ao tentar rolar). Padrão dos apps de foto: fila de nomes,
     UMA barra por vez embaixo, na largura toda. As barras escondidas continuam no painel (sincSlider e os testes acham pelo data-k). */
  var SLSEL = {};
  function fatiar(el, nome) {
    var rol = document.createElement("div"); rol.className = "grp-rol"; var sls = [];
    var blocos = [], notas = [];
    [].slice.call(el.children).forEach(function (c) { if (c.tagName === "LABEL" && c.classList.contains("sl")) sls.push(c); else if (c.tagName === "CANVAS" || c.tagName === "TEXTAREA" || c.classList.contains("bwg")) blocos.push(c); else if (c.classList.contains("longa") && !c.id) notas.push(c); else rol.appendChild(c); });
    el.appendChild(rol);
    /* 22/12 (dono, prints do iPhone): o que é GRANDE (curva, caixa de texto) não entra na fila que rola — fica inteiro embaixo, na largura da tela;
       explicação comprida não empurra mais o botão para fora: vira o ⓘ no fim da fila (sem botão nenhum no grupo, aparece direto) */
    blocos.forEach(function (b) { b.classList.add("grp-bl"); el.appendChild(b); }); if (blocos.length) el.classList.add("tem-bloco");
    /* o botão principal do grupo vem na frente (✨ CRIAR NOVA VERSÃO ficava lá no fim da fila) */
    var pri = [].filter.call(rol.children, function (c) { return c.classList.contains("c-linha") && c.querySelector(".chip.ok,[data-k=mkAj]"); })[0]; if (pri && !rol.querySelector(".pr-linha")) pri.classList.add("grp-pri");
    if (notas.length) { var nt = document.createElement("div"), so = !sls.length && !rol.querySelector("button,input,select,label"); nt.className = "grp-nota"; nt.hidden = !so; notas.forEach(function (n) { nt.appendChild(n); }); el.appendChild(nt);
      if (!so) { var ib = document.createElement("button"); ib.type = "button"; ib.className = "grp-i"; ib.textContent = "i"; ib.setAttribute("aria-label", "Explicação"); ib.setAttribute("aria-expanded", "false"); ib.addEventListener("click", function () { nt.hidden = !nt.hidden; ib.classList.toggle("on", !nt.hidden); ib.setAttribute("aria-expanded", String(!nt.hidden)); requestAnimationFrame(function () { agendar(); }); }); rol.appendChild(ib); } }
    if (!sls.length) return;
    var cx = document.createElement("div"); cx.className = "grp-sl"; el.appendChild(cx); sls.forEach(function (x) { cx.appendChild(x); });
    if (sls.length < 2) return;
    var ch = ABA + "|" + nome, kDe = function (x) { return x.querySelector("input").dataset.k; }, sel = SLSEL[ch]; if (!sls.some(function (x) { return kDe(x) === sel; })) sel = kDe(sls[0]);
    var fila = document.createElement("div"); fila.className = "sl-fila";
    fila.innerHTML = sls.map(function (x) { var k = kDe(x); x.hidden = k !== sel; return '<button type="button" class="sl-chip' + (k === sel ? " on" : "") + (x.classList.contains("mexido") ? " mexido" : "") + '" data-sl="' + esc(k) + '" data-val="' + esc((x.querySelector("output") || {}).textContent || "") + '">' + (IC_AJ[k] ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC_AJ[k] + "</svg>" : "") + esc(x.firstChild.textContent.replace(/\s*\(.*$/, "")) + "</button>"; }).join("");
    /* grupo que tem botões E nomes de ajuste: cada um na sua fila (antes os nomes empurravam os botões para fora da tela) */
    if (rol.querySelector("button:not(.grp-i),label,input,select")) { var f2 = document.createElement("div"); f2.className = "grp-rol grp-rol2"; f2.appendChild(fila); el.insertBefore(f2, cx); } else rol.insertBefore(fila, rol.firstChild && rol.firstChild.classList.contains("grp-tit") ? rol.firstChild.nextSibling : rol.firstChild);
    fila.addEventListener("click", function (e) { var b = e.target.closest("[data-sl]"); if (!b) return; SLSEL[ch] = b.dataset.sl;
      sls.forEach(function (x) { x.hidden = kDe(x) !== b.dataset.sl; }); [].forEach.call(fila.children, function (c) { c.classList.toggle("on", c === b); }); });
    cx.addEventListener("input", function (e) { var l = e.target.closest(".sl"), c = l && fila.querySelector('[data-sl="' + kDe(l) + '"]'); if (c) { c.classList.toggle("mexido", +e.target.value !== 0 && +e.target.min < 0); setTimeout(function () { c.dataset.val = (l.querySelector("output") || {}).textContent || ""; }, 0); } });
    fila.addEventListener("dblclick", function (e) { var b = e.target.closest("[data-sl]"), l = b && sls.filter(function (x) { return kDe(x) === b.dataset.sl; })[0], r = l && l.querySelector("input"); if (r && +r.min < 0) { r.value = 0; r.dispatchEvent(new Event("input", { bubbles: true })); } });
  }
  /* mostra a barra pedida (atalhos, testes): abre o grupo e a barra do ajuste k */
  function mostrarBarra(k) { var i = $("ctrl").querySelector('input[data-k="' + k + '"]'), l = i && i.closest(".sl"), g = l && l.closest(".grp"); if (!l || !g) return;
    if (!g.classList.contains("on")) { var b = [].filter.call($("ctrl").querySelectorAll(".grp-b"), function (x) { return x.dataset.grp === ((g.querySelector(".grp-tit") || {}).textContent || "").trim(); })[0]; if (b) b.click(); }
    var c = g.querySelector('.sl-chip[data-sl="' + k + '"]'); if (c && l.hidden) c.click(); }
  /* fila que tem mais opção para o lado: apaga de leve na beirada (dá para ver que rola); a fila volta onde a pessoa deixou quando o painel é refeito */
  var ROL_X = {};
  function rolagens() { [].forEach.call($("ctrl").querySelectorAll(".grp-barra,.grp-rol,.grp-antes"), function (e) {
      var g = e.closest(".grp"), ch = ABA + "|" + e.className.split(" ")[0] + "|" + (g ? ((g.querySelector(".grp-tit") || {}).textContent || "") : "");
      var ver = function () { var m = e.scrollWidth - e.clientWidth; e.classList.toggle("mais-d", m > 4 && e.scrollLeft < m - 4); e.classList.toggle("mais-e", m > 4 && e.scrollLeft > 4); };
      if (!e.__rol) { e.__rol = 1; e.addEventListener("scroll", function () { ROL_X[ch] = e.scrollLeft; ver(); }, { passive: true }); }
      if (e.clientWidth) { if (ROL_X[ch] != null) e.scrollLeft = ROL_X[ch]; var on = e.classList.contains("grp-barra") && e.querySelector(".grp-b.on"); if (on) { var a = on.offsetLeft - e.offsetLeft, z = a + on.offsetWidth; if (a < e.scrollLeft + 24 || z > e.scrollLeft + e.clientWidth - 24) e.scrollLeft = a - (e.clientWidth - on.offsetWidth) / 2; } }
      ver(); }); }
  function agrupar() {   /* no celular: cada título (c-tit) vira um GRUPO; só o grupo escolhido aparece, e as opções rolam para o lado */
    var ctrl = $("ctrl"); ctrl.classList.remove("grupado"); if (telaGrande()) return;
    var anda = document.createTreeWalker(ctrl, 4), nt0; while ((nt0 = anda.nextNode())) { var pa = nt0.parentElement; if (nt0.textContent.trim() && pa && pa.closest("button,label.chip") && !pa.closest(".pr-linha,.selo,.c-emoji,.bwg,.sl-chip")) nt0.textContent = frase(nt0.textContent); }
    var filhos = [].slice.call(ctrl.children), tits = filhos.filter(function (e) { return e.classList.contains("c-tit"); });
    /* ANTES de repartir: depois os textos já saíram do painel e a busca não achava nenhum (era por isso que a explicação empurrava o botão) */
    [].forEach.call(ctrl.querySelectorAll(".c-nota"), function (n) { if (n.textContent.length > 44) n.classList.add("longa"); });
    ctrl.classList.add("grupado"); requestAnimationFrame(rolagens); if (!tits.length) { var g0 = document.createElement("div"); g0.className = "grp on"; filhos.forEach(function (e) { g0.appendChild(e); }); ctrl.appendChild(g0); fatiar(g0, ""); return; }
    var acoes = filhos.filter(function (e) { return e.classList.contains("c-acoes"); })[0]; filhos = filhos.filter(function (e) { return e !== acoes; });   /* botões fixos à direita das seções */
    var grupos = [], cur = null, antes = document.createElement("div"); antes.className = "grp-antes";
    filhos.forEach(function (e) { if (e.classList.contains("c-tit")) { cur = { nome: e.textContent.trim(), el: document.createElement("div") }; cur.el.className = "grp"; grupos.push(cur); e.classList.add("grp-tit"); cur.el.appendChild(e); } else if (cur) cur.el.appendChild(e); else antes.appendChild(e); });
    var esc1 = GRUPO[ABA]; if (!grupos.some(function (g) { return g.nome === esc1; })) esc1 = grupos[0].nome;
    var curto = function (n) { n = n.replace(/\s*[(—].*$/, "").trim(); n = ({ "MISTURA COM O QUE ESTÁ EMBAIXO": "MISTURA", "O QUE APARECE ONDE A FOTO FOI ESCONDIDA": "ONDE ESCONDEU", "REMOVER MANCHA": "MANCHAS", "REDUZIR RUÍDO": "RUÍDO", "CAMADAS DE AJUSTE": "POR ÁREA", "EQUILÍBRIO DE CORES": "EQUILÍBRIO", "PRETO E BRANCO POR COR": "P&B", "MAPA DE DEGRADÊ": "DEGRADÊ", "POSTERIZAR, LIMIAR E INVERTER": "POSTERIZAR", "✨ IA: ACESSÓRIO NO ROSTO": "NO ROSTO (IA)", "CAMADA SELECIONADA": "TAMANHO E GIRO" })[n] || (n.length > 26 ? n.slice(0, 24) + "…" : n); return frase(n); };
    var barra = document.createElement("div"); barra.className = "grp-barra";
    barra.innerHTML = grupos.length > 1 ? grupos.map(function (g) { return '<button type="button" class="grp-b' + (g.nome === esc1 ? " on" : "") + '" data-grp="' + esc(g.nome) + '" title="' + esc(g.nome) + '">' + esc(curto(g.nome)) + "</button>"; }).join("") : "";
    ctrl.innerHTML = ""; if (grupos.length > 1 && grupos.length < 3 && antes.children.length === 1 && !antes.querySelector(".pr-linha")) { barra.appendChild(antes); ctrl.appendChild(barra); }
    else { if (antes.children.length) ctrl.appendChild(antes); if (grupos.length > 1) ctrl.appendChild(barra); }
    if (acoes) { var tp = document.createElement("div"); tp.className = "grp-topo"; ctrl.insertBefore(tp, ctrl.firstChild); tp.appendChild(barra); tp.appendChild(acoes); }
    grupos.forEach(function (g) { if (g.nome === esc1) g.el.classList.add("on"); ctrl.appendChild(g.el); fatiar(g.el, g.nome); });
    /* pontinho no grupo que já tem ajuste mexido (como no Lightroom) */
    var pontos = function () { grupos.forEach(function (g, i) { var b = barra.children[i]; if (b && b.dataset.grp) b.classList.toggle("mexido", !!g.el.querySelector(".sl.mexido,.sl-chip.mexido")); }); }; pontos(); ctrl.oninput = function () { requestAnimationFrame(pontos); };
    barra.addEventListener("click", function (e) { var bt = e.target.closest("[data-grp]"); if (!bt) return; GRUPO[ABA] = bt.dataset.grp;
      [].forEach.call(barra.querySelectorAll(".grp-b"), function (x) { x.classList.toggle("on", x === bt); }); grupos.forEach(function (g) { g.el.classList.toggle("on", g.nome === bt.dataset.grp); }); requestAnimationFrame(rolagens); requestAnimationFrame(function () { agendar(); });
      if (bt.scrollIntoView) bt.scrollIntoView({ block: "nearest", inline: "center" }); });
  }
  function caixaMostrar() {
    var bx = $("edCaixa"); if (!bx) return; var r = CORTANDO; mascDesenhar();
    if (!r || !LAY || ABA !== "foto" || $("ed").hidden) { bx.hidden = true; return; }
    var pr = $("palco").getBoundingClientRect(), cr = cv.getBoundingClientRect(), k = cr.width / (cv.width || 1), P = LAY.P;
    bx.hidden = false;
    bx.style.left = (cr.left - pr.left + (P.x + r.x * P.w) * k) + "px"; bx.style.top = (cr.top - pr.top + (P.y + r.y * P.h) * k) + "px";
    bx.style.width = (r.w * P.w * k) + "px"; bx.style.height = (r.h * P.h * k) + "px";
  }
  (function caixaInit() {
    var palco = $("palco"); if (!palco || $("edCaixa")) return;
    palco.insertAdjacentHTML("beforeend", '<div class="ed-caixa" id="edCaixa" hidden><i data-h="nw"></i><i data-h="n"></i><i data-h="ne"></i><i data-h="e"></i><i data-h="se"></i><i data-h="s"></i><i data-h="sw"></i><i data-h="w"></i></div>');
    var bx = $("edCaixa"), arr = null;
    bx.addEventListener("pointerdown", function (e) { var f = FOTOS[ATUAL]; if (!f || !LAY) return; var r = CORTANDO; if (!r) return;
      e.stopPropagation(); e.preventDefault(); try { bx.setPointerCapture(e.pointerId); } catch (x) {}
      var k = cv.getBoundingClientRect().width / (cv.width || 1); arr = { h: e.target.dataset.h || "m", x: e.clientX, y: e.clientY, r0: clone(r), kw: LAY.P.w * k, kh: LAY.P.h * k }; });
    bx.addEventListener("pointermove", function (e) { if (!arr) return; e.stopPropagation();
      var dx = (e.clientX - arr.x) / arr.kw, dy = (e.clientY - arr.y) / arr.kh, a = arr.r0, n = { x: a.x, y: a.y, w: a.w, h: a.h }, h = arr.h, MIN = 0.06;
      if (h === "m") { n.x = lim(a.x + dx, CORTANDO ? 0 : -a.w + MIN, CORTANDO ? 1 - a.w : 1 - MIN); n.y = lim(a.y + dy, CORTANDO ? 0 : -a.h + MIN, CORTANDO ? 1 - a.h : 1 - MIN); }
      else {
        if (/w/.test(h)) { var x2 = a.x + a.w; n.x = lim(a.x + dx, CORTANDO ? 0 : -1, x2 - MIN); n.w = x2 - n.x; }
        if (/e/.test(h)) n.w = lim(a.w + dx, MIN, (CORTANDO ? 1 : 2) - a.x);
        if (/n/.test(h)) { var y2 = a.y + a.h; n.y = lim(a.y + dy, CORTANDO ? 0 : -1, y2 - MIN); n.h = y2 - n.y; }
        if (/s/.test(h)) n.h = lim(a.h + dy, MIN, (CORTANDO ? 1 : 2) - a.y);
      }
      if (CORTANDO) CORTANDO = n;
      caixaMostrar(); });
    var fim = function (e) { if (!arr) return; arr = null; };
    bx.addEventListener("pointerup", fim); bx.addEventListener("pointercancel", fim);
    window.addEventListener("resize", function () { requestAnimationFrame(caixaMostrar); });
  })();
  /* ================= 22/12 — MÁSCARA (modelo do editor de vídeo) e RECORTE POR COR ================= */
  function alvoR() { var f = fotoAtual(); if (!f || !REC) return null; var a = CAM && CAM !== "foto" && CAM.indexOf("a:") === 0 ? (f.adesivos || []).filter(function (x) { return "a:" + x.id === CAM; })[0] : null;
    if (a && a.img && CAM_IMG[a.img] && !trancada(f, CAM)) return { o: a, foto: false, img: CAM_IMG[a.img] }; return { o: f, foto: true, img: f.prev }; }
  function alvoHtml(f) { var ims = (f.adesivos || []).filter(function (a) { return a.img; }); if (!ims.length) return ""; var al = alvoR();
    return '<div class="c-tit">ONDE</div><div class="c-linha"><button type="button" class="chip' + (al.foto ? " on" : "") + '" data-k="mkAlvo" data-v="foto">A FOTO</button>' + ims.map(function (a) { return '<button type="button" class="chip' + (al.o === a ? " on" : "") + '" data-k="mkAlvo" data-v="a:' + esc(a.id) + '">▣ ' + esc(a.nome || "IMAGEM") + "</button>"; }).join("") + "</div>"; }
  var MK_IC = [["nenhuma", "SEM", '<rect x="4" y="4" width="16" height="16" rx="3" stroke-dasharray="3 3"/><path d="M5 5l14 14"/>'], ["elipse", "CÍRCULO", '<circle cx="12" cy="12" r="8"/>'], ["ret", "RETÂNGULO", '<rect x="3" y="6" width="18" height="12"/>'], ["espelho", "FAIXA", '<path d="M2 8h20M2 16h20"/>'],
    ["coracao", "CORAÇÃO", '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'], ["estrela", "ESTRELA", '<path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'], ["hex", "HEXÁGONO", '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/>'], ["losango", "LOSANGO", '<path d="m12 3 9 9-9 9-9-9z"/>'], ["tri", "TRIÂNGULO", '<path d="M12 4 21 20H3z"/>'], ["livre", "À MÃO", '<path d="M4 15c2-8 7-11 11-9s4 7 0 8-6 2-4 5"/>']];
  var MK_MEIA = [["0", "EM CIMA", '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M7 8h10"/>'], ["180", "EMBAIXO", '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M7 16h10"/>'], ["-90", "ESQUERDA", '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M8 7v10"/>'], ["90", "DIREITA", '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M16 7v10"/>']];
  function icones(k, lista, at) { return '<div class="c-rolar fm-ic">' + lista.map(function (x) { return '<button type="button" class="fm-bt' + (x[0] === at ? " on" : "") + '" data-k="' + k + '" data-v="' + x[0] + '" aria-label="' + x[1] + '"><svg viewBox="0 0 24 24">' + x[2] + "</svg>" + x[1] + "</button>"; }).join("") + "</div>"; }
  function mkSl(k, rot, min, max, v, suf) { return sl(k, rot, min, max, v, suf); }
  /* cria a máscara no meio (ou aproveita a que já existe, com lugar, tamanho e pintura) */
  function mascNova(al, forma) {
    var m = al.o.masc || (al.o.masc = { tracos: [], fundo: "transp" }), R = al.foto ? (LAY ? LAY.P.w / LAY.P.h : razao(al.o)) : al.img.width / al.img.height / ((al.o.alt == null ? 100 : al.o.alt) / 100);
    if (m.cx == null) { if (m.caixa) { m.cx = (m.caixa.x + m.caixa.w / 2) * 100; m.cy = (m.caixa.y + m.caixa.h / 2) * 100; m.w = m.caixa.w * 100; m.h = m.caixa.h * 100; delete m.caixa; } else { m.cx = m.cy = 50; m.w = R >= 1 ? 62 / R : 62; m.h = R >= 1 ? 62 : 62 * R; } m.rot = m.rot || 0; m.raio = m.raio || 0; m.borda = m.borda || 0; m.modo = m.modo || "so"; }
    if (forma === "espelho" && !(m.h < 60)) m.h = 34; return m; }
  function temMk(m) { return !!(m && m.cx != null && m.forma && m.forma !== "nenhuma"); }
  function painelMascara(f) {
    var al = alvoR(), m = al && al.o.masc, tem = temMk(m), pts = tem && (m.forma !== "livre" || (m.pts && m.pts.length > 2)), fo = m && m.forma || "nenhuma", h = alvoHtml(f);
    h += '<div class="c-tit">FORMA</div>' + icones("mkForma", MK_IC, fo) + (tem ? '<div class="c-linha"><button type="button" class="chip ' + (AJM ? "on" : "ok") + '" data-k="mkAj">' + (AJM ? "✓ PRONTO" : "✥ MOVER, ESTICAR E GIRAR") + "</button>" + (fo === "livre" ? '<button type="button" class="chip" data-k="mkRed">✎ DESENHAR DE NOVO</button>' : "") + '<button type="button" class="chip" data-k="mkTirar">✕ TIRAR</button></div>' : "");
    h += '<div class="c-tit">MEIA TELA</div>' + icones("mkMeia", MK_MEIA, tem && fo === "linha" ? String(m.rot || 0) : "");
    if (pts) {
      h += '<div class="c-tit">O QUE FAZER</div>' + chips("mkModo", [["so", "MOSTRAR SÓ A ÁREA"], ["esconder", "ESCONDER A ÁREA"], ["desfocar", "DESFOCAR A ÁREA"]], m.modo || "so") + '<div class="c-linha"><button type="button" class="chip' + (m.inv ? " on" : "") + '" data-k="mkInv">⇄ INVERTER</button></div>';
      h += '<div class="c-tit">AJUSTES</div>' + mkSl("mk:borda", "Borda suave", 0, 100, m.borda || 0, "%") + (m.modo === "desfocar" ? mkSl("mk:forca", "Desfoque", 5, 100, m.forca == null ? 50 : m.forca, "%") : "") + (fo === "ret" ? mkSl("mk:raio", "Cantos", 0, 100, m.raio || 0, "%") : "") + mkSl("mk:rot", "Giro", -180, 180, Math.round(m.rot || 0), "°") +
        (fo === "linha" ? "" : (fo === "espelho" ? "" : mkSl("mk:w", "Largura", 3, 300, Math.round(m.w), "%")) + mkSl("mk:h", "Altura", 3, 300, Math.round(m.h), "%")) + mkSl("mk:cx", "Posição ↔", -30, 130, Math.round(m.cx), "%") + mkSl("mk:cy", "Posição ↕", -30, 130, Math.round(m.cy), "%");
      if (al.foto && m.modo !== "desfocar") h += '<div class="c-tit">ONDE ESCONDEU</div><div class="c-linha"><button type="button" class="chip' + (m.fundo === "transp" ? " on" : "") + '" data-k="mFundo" data-v="transp">TRANSPARENTE (PNG)</button></div>' + coresHtml("mFundo", m.fundo && m.fundo !== "transp" ? m.fundo : "");
      if (m.modo !== "desfocar") h += pngHtml(al);
    }
    return h; }
  function pngHtml(al) { return '<div class="c-tit">PNG</div><div class="c-linha">' + (al.foto ? '<button type="button" class="chip ok" data-k="recCam">▣ PNG NA EDIÇÃO</button>' : "") + '<button type="button" class="chip" data-k="recPng">⇩ BAIXAR O PNG</button></div><p class="c-nota">' + (al.foto ? "PNG na edição: o recorte vira uma camada solta, para mover, esticar e pôr em outro fundo." : "Baixa só esta imagem, sem fundo.") + "</p>"; }
  function painelRecorte(f) {
    var al = alvoR(), c = al && al.o.ck, on = REC && REC.ativo(c), h = alvoHtml(f);
    h += '<div class="c-tit">COR QUE SAI</div><div class="c-linha"><button type="button" class="chip ' + (PEGACOR === "nova" ? "on" : "ok") + '" data-k="ckPega" data-v="nova">💧 ' + (PEGACOR === "nova" ? "TOQUE NA FOTO…" : "TOCAR NA COR") + '</button><button type="button" class="chip" data-k="ckAuto">✦ AUTOMÁTICO</button>' +
      (on ? c.cores.map(function (x, i) { return '<button type="button" class="chip ck-cor" data-k="ckTira" data-v="' + i + '" aria-label="Tirar a cor ' + x + ' da lista"><i class="sw" style="background:' + x + '"></i>✕</button>'; }).join("") + (c.cores.length < 6 ? '<button type="button" class="chip' + (PEGACOR === "mais" ? " on" : "") + '" data-k="ckMais">＋ OUTRA COR</button>' : "") + '<button type="button" class="chip" data-k="ckZera">✕ TIRAR O RECORTE</button>' : "") + '</div>' +
      '<div class="cores"><input type="color" data-k="ckCor" value="' + esc(on ? c.cores[0] : "#00b140") + '" aria-label="Escolher a cor que sai"></div>';
    if (!on) return h + '<p class="c-nota">Tira o fundo de uma cor só: tela verde, tela azul, parede ou papel branco. Tudo no seu aparelho.</p>';
    h += '<div class="c-tit">AJUSTES</div>' + sl("ck:int", "Intensidade", 0, 100, c.int, "%") + sl("ck:suave", "Suavizar borda", 0, 100, c.suave, "%") + sl("ck:limpa", "Limpar borda", 0, 100, c.limpa, "%") + sl("ck:sombra", "Guardar sombra", 0, 100, c.sombra, "%");
    h += '<div class="c-tit">ONDE TIRA</div>' + chips("ckJunto", [["0", "NA FOTO TODA"], ["1", "SÓ O QUE ENCOSTA NO FUNDO"]], c.junto ? "1" : "0") + '<p class="c-nota">“Só o que encosta” protege a mesma cor dentro da pessoa ou do objeto (camisa branca em fundo branco).</p>';
    if (al.foto) { h += '<div class="c-tit">NOVO FUNDO</div>' + chips("fundoModo", [["transparente", "TRANSPARENTE (PNG)"], ["imagem", "▣ OUTRA FOTO"], ["cor", "COR"], ["desfoque", "DESFOCADO"], ["nenhum", "VER O ORIGINAL"]], f.fundo.modo) + (f.fundo.modo === "cor" ? coresHtml("fundoCor", f.fundo.cor) : "") + (f.fundo.modo === "desfoque" ? sl("fundoBlur", "Desfoque", 4, 60, f.fundo.blur) : "") + (FOTOS.length > 1 ? '<div class="c-linha"><button type="button" class="chip" data-k="ckTodas">⧉ USAR EM TODAS AS FOTOS</button></div>' : ""); }
    return h + pngHtml(al); }
  function ligarCk(al, cor, pt, int, daPaleta) { var c = al.o.ck, mais = PEGACOR === "mais" && c && c.cores.length; PEGACOR = "";
    if (mais) { if (c.cores.indexOf(cor) < 0) c.cores.push(cor); if (pt) (c.pts = c.pts || []).push(pt); }
    else al.o.ck = c = { cores: [cor], pts: pt ? [pt] : null, int: int != null ? int : c ? c.int : 35, suave: c ? c.suave : 20, limpa: c ? c.limpa : 60, sombra: c ? c.sombra : 0, junto: c ? c.junto : false };
    if (al.foto && al.o.fundo.modo === "nenhum") al.o.fundo.modo = "transparente"; if (daPaleta) painelSe(); else painel(); agendar(); marcarHist(); }
  function mCamada(a, img) { var P = LAY.P, w = Math.max(10, P.w * a.tam / 100), h = w * img.height / img.width * (a.alt == null ? 100 : a.alt) / 100; return { M: new DOMMatrix().translate(P.x + a.cx * P.w, P.y + a.cy * P.h).rotate(a.rot || 0).scale(a.esp ? -1 : 1, a.ev ? -1 : 1).translate(-w / 2, -h / 2), w: w, h: h }; }
  function pegarCorEm(p) { var al = alvoR(), f = fotoAtual(), q = null; if (!al || !LAY) return;
    if (al.foto) { var P = LAY.P; q = BWFotoRetoque.ponto(p.x - P.x, p.y - P.y, geometria(f.prev, f, P.w, P.h), f, P); } else { var b = mCamada(al.o, al.img), t = b.M.inverse().transformPoint({ x: p.x, y: p.y }); if (t.x >= 0 && t.y >= 0 && t.x <= b.w && t.y <= b.h) q = { x: t.x / b.w, y: t.y / b.h }; }
    var c = q && REC.pegar(al.img, q.x, q.y); if (!c) { toast("Toque em cima da " + (al.foto ? "foto" : "imagem") + "."); return; } ligarCk(al, c, [q.x, q.y]); }
  function escolherFundo() { var inp = document.createElement("input"); inp.type = "file"; inp.id = "fundoArq"; inp.accept = "image/*,.heic,.heif"; inp.setAttribute("aria-hidden", "true"); inp.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0"; var v = $("fundoArq"); if (v) v.remove(); $("ed").appendChild(inp);
    inp.addEventListener("change", async function () { var a = inp.files && inp.files[0], f = fotoAtual(); inp.remove(); if (!a || !f) return; try { var im = await abrirImagem(new Blob([await a.arrayBuffer()], { type: a.type || "image/jpeg" }), a.name), id = uid("fd"); CAM_IMG[id] = reduzir(im, 2400); f.fundo.modo = "imagem"; f.fundo.img = id; painel(); agendar(); gravarHist(); } catch (e) { toast("Não consegui abrir essa imagem."); } });
    inp.click(); painel(); }
  /* o recorte (cor, IA e máscara juntos) num PNG sem o vazio em volta, a partir do ARQUIVO original */
  async function pngDoAlvo(lado) { var al = alvoR(), f = fotoAtual(), c, w, h; if (!al) return null;
    if (al.foto) { var im; try { im = await abrirImagem(f.file, f.nome); } catch (e) { im = f.prev; } var R = LAY ? LAY.P.w / LAY.P.h : razao(f), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, mx = Math.min(lado, Math.max(iw, ih)); w = R >= 1 ? mx : Math.round(mx * R); h = R >= 1 ? Math.round(mx / R) : mx;
      var tp = (f.mask || REC.ativo(f.ck)) && f.fundo.modo !== "nenhum", f2 = tp ? Object.assign({}, f, { fundo: { modo: "transparente" } }) : f; c = camadaFoto(im, f2, w, h); if (im !== f.prev) REC.soltar(im); }
    else { var j = REC.ativo(al.o.ck) ? REC.cor(al.img, al.o.ck, true).j : al.img; w = j.width; h = j.height; c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(j, 0, 0); }
    if (mascAtiva(al.o.masc)) { if (al.o.masc.modo === "desfocar") desfocarNaMasc(c, al.o.masc); else { var k = mascaraCanvas(al.o.masc, w, h), x = c.getContext("2d"); x.globalCompositeOperation = "destination-in"; x.drawImage(k, 0, 0); x.globalCompositeOperation = "source-over"; k.width = k.height = 1; } }
    var ap = REC.aparar(c); c.width = c.height = 1; return ap; }
  async function pngCamada() { toast("Fazendo o PNG…"); var f = fotoAtual(), ap = await pngDoAlvo(2400); if (!ap) { toast("O recorte ficou vazio. Diminua a Intensidade."); return; }
    var id = uid("im"); CAM_IMG[id] = ap.c; var a = { id: uid("ad"), img: id, nome: "Recorte PNG", cx: ap.x + ap.w / 2, cy: ap.y + ap.h / 2, tam: Math.max(3, ap.w * 100), rot: 0, op: 100, sombra: false };
    f.adesivos = (f.adesivos || []).concat([a]); f.ck = null; f.masc = null; f.fundo.modo = "nenhum"; AJM = false; ADS = a.id; CAM = SEL = "a:" + a.id; irAba("camadas"); desenharCamadas(); gravarHist(); toast("✓ Recorte virou camada PNG. A foto de baixo voltou inteira."); }
  async function pngBaixar() { toast("Fazendo o PNG…"); var f = fotoAtual(), ap = await pngDoAlvo(4096); if (!ap) { toast("O recorte ficou vazio. Diminua a Intensidade."); return; } var b = await paraBlob(ap.c, "image/png"); ap.c.width = ap.c.height = 1; if (!b) { toast("Não consegui gerar o PNG neste aparelho."); return; } window.__recPng = b; baixarBlob(b, slug(f.nome) + "-recorte.png"); }
  /* ---------- alças da máscara na foto: arrastar em qualquer lugar move, bolinhas esticam, a de cima gira, dois dedos esticam e giram ---------- */
  var MG = null, MP2 = {};
  function mascGeo() { var al = alvoR(), m = al && al.o.masc, bx = $("edMasc"); if (!al || !LAY || !bx || !temMk(m)) return null; var pr = $("palco").getBoundingClientRect(), cr = cv.getBoundingClientRect(), k = cr.width / (cv.width || 1), P = LAY.P, b = al.foto ? { M: new DOMMatrix().translate(P.x, P.y), w: P.w, h: P.h } : mCamada(al.o, al.img);
    var Mt = new DOMMatrix().translate(cr.left - pr.left, cr.top - pr.top).scale(k, k).multiply(b.M), Mm = Mt.translate(m.cx / 100 * b.w, m.cy / 100 * b.h).rotate(m.rot || 0), a = m.w / 200 * b.w, c = m.h / 200 * b.h, u = 1 / k, f = m.forma, l = f === "linha" ? [] : f === "espelho" ? [["n", 0, -c], ["s", 0, c]] : [["nw", -a, -c], ["n", 0, -c], ["ne", a, -c], ["e", a, 0], ["se", a, c], ["s", 0, c], ["sw", -a, c], ["w", -a, 0]];
    var tp = f === "linha" ? 0 : c, fora = function (q) { return q.x < 14 || q.y < 14 || q.x > pr.width - 14 || q.y > pr.height - 14; }, lado = -1; if (fora(Mm.transformPoint({ x: 0, y: -tp - 36 * u })) && !fora(Mm.transformPoint({ x: 0, y: tp + 36 * u }))) lado = 1; l.push(["giro", 0, lado * (tp + 36 * u)]);
    return { al: al, m: m, b: b, Mt: Mt, Mm: Mm, a: a, c: c, pr: pr, base: Mm.transformPoint({ x: 0, y: lado * tp }), als: l.map(function (q) { var t = Mm.transformPoint({ x: q[1], y: q[2] }); return { h: q[0], x: t.x, y: t.y }; }) }; }
  function mascAlcas() { var g = AJM && mascGeo(); if (!g) return null; var o = {}; g.als.forEach(function (q) { o[q.h] = [q.x + g.pr.left, q.y + g.pr.top]; }); var c = g.Mm.transformPoint({ x: 0, y: 0 }); o.centro = [c.x + g.pr.left, c.y + g.pr.top]; return o; }
  function mascDesenhar() { var bx = $("edMasc"); if (!bx) return; if (!AJM || ABA !== "mascara" || $("ed").hidden || SEGURA || COMPARAR || !FOTOS[ATUAL]) { bx.hidden = true; return; }
    var h = ""; bx.hidden = false; if (DESENHA) { if (DESENHA.length > 1) { var t = "M" + DESENHA.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join("L"); h = '<path class="s" d="' + t + '"/><path class="l" d="' + t + '"/>'; } bx.innerHTML = "<svg>" + h + "</svg>"; return; }
    var g = mascGeo(); if (!g || (g.m.forma === "livre" && !(g.m.pts && g.m.pts.length > 2))) { bx.innerHTML = ""; return; }
    var mt = g.Mm, tr = "matrix(" + [mt.a, mt.b, mt.c, mt.d, mt.e, mt.f].map(function (v) { return v.toFixed(4); }).join(" ") + ")", d = REC.trilha(g.m, g.a, g.c), gi = g.als[g.als.length - 1];
    h = '<path class="s" transform="' + tr + '" d="' + d + '"/><path class="l" transform="' + tr + '" d="' + d + '"/><line x1="' + g.base.x + '" y1="' + g.base.y + '" x2="' + gi.x + '" y2="' + gi.y + '"/>' + g.als.map(function (q) { return q.h === "giro" ? '<g transform="translate(' + q.x + " " + q.y + ')"><circle class="g" r="12"/><path class="gi" d="M4.5 -2.5A5 5 0 1 0 5 1.5M5 -5.5V-2H1.5"/></g>' : '<circle class="b" cx="' + q.x + '" cy="' + q.y + '" r="8"/>'; }).join("");
    bx.innerHTML = "<svg>" + h + "</svg>"; }
  function mkSinc(m) { [["w", m.w], ["h", m.h], ["cx", m.cx], ["cy", m.cy], ["rot", m.rot || 0]].forEach(function (q) { sincSlider("mk:" + q[0], Math.round(q[1])); }); }
  (function mascInit() {
    var palco = $("palco"); if (!palco || $("edMasc")) return; var bx = document.createElement("div"); bx.className = "ed-masc"; bx.id = "edMasc"; bx.hidden = true; palco.appendChild(bx);
    var pt = function (e) { var r = bx.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }, giro = function (v) { v = ((v + 540) % 360) - 180; var q = Math.round(v / 45) * 45; if (Math.abs(v - q) < 3) v = q === -180 ? 180 : q; return Math.round(v * 10) / 10; };
    bx.addEventListener("pointerdown", function (e) { if (e.button === 2) return; e.preventDefault(); e.stopPropagation(); try { bx.setPointerCapture(e.pointerId); } catch (x) {} var p = pt(e); MP2[e.pointerId] = p; var ids = Object.keys(MP2);
      if (DESENHA) { DESENHA = [[p.x, p.y]]; MG = { t: "des" }; return; } var g = mascGeo(); if (!g) return; var m = g.m;
      if (ids.length === 2) { var a = MP2[ids[0]], b = MP2[ids[1]]; MG = { t: "pinca", m: m, d0: Math.max(10, Math.hypot(b.x - a.x, b.y - a.y)), a0: Math.atan2(b.y - a.y, b.x - a.x), w0: m.w, h0: m.h, r0: m.rot || 0, s: g.Mt.a * g.Mt.d - g.Mt.b * g.Mt.c < 0 ? -1 : 1 }; return; }
      if (ids.length > 2) return; var al = null, dm = 26; var c1 = g.Mm.transformPoint({ x: 0, y: 0 }), dc = Math.hypot(c1.x - p.x, c1.y - p.y);   /* máscara pequena: perto do meio é MOVER, não alça */
      g.als.forEach(function (q) { var d = Math.hypot(q.x - p.x, q.y - p.y); if (d < dm && d < dc) { dm = d; al = q.h; } });
      var c = g.Mm.transformPoint({ x: 0, y: 0 }); MG = al === "giro" ? { t: "giro", m: m, c: c, a0: Math.atan2(p.y - c.y, p.x - c.x), r0: m.rot || 0, s: g.Mt.a * g.Mt.d - g.Mt.b * g.Mt.c < 0 ? -1 : 1 } : al ? { t: "alca", h: al, m: m, Mi: g.Mm.inverse(), a: g.a, c: g.c, b: g.b, cx: m.cx, cy: m.cy } : { t: "move", m: m, Mi: g.Mt.inverse(), p0: g.Mt.inverse().transformPoint(p), cx: m.cx, cy: m.cy, b: g.b }; });
    bx.addEventListener("pointermove", function (e) { if (!MP2[e.pointerId] || !MG) return; e.stopPropagation(); var p = pt(e), G2 = MG, m = G2.m; MP2[e.pointerId] = p;
      if (G2.t === "des") { var u = DESENHA[DESENHA.length - 1]; if (Math.hypot(u[0] - p.x, u[1] - p.y) > 3) { DESENHA.push([p.x, p.y]); mascDesenhar(); } return; }
      if (G2.t === "pinca") { var ids = Object.keys(MP2); if (ids.length < 2) return; var a = MP2[ids[0]], b = MP2[ids[1]], k = Math.hypot(b.x - a.x, b.y - a.y) / G2.d0; m.w = lim(G2.w0 * k, 3, 300); m.h = lim(G2.h0 * k, 3, 300); m.rot = giro(G2.r0 + G2.s * (Math.atan2(b.y - a.y, b.x - a.x) - G2.a0) * 180 / Math.PI); }
      else if (G2.t === "move") { var q = G2.Mi.transformPoint(p); m.cx = G2.cx + (q.x - G2.p0.x) / G2.b.w * 100; m.cy = G2.cy + (q.y - G2.p0.y) / G2.b.h * 100; if (Math.abs(m.cx - 50) < 1.2) m.cx = 50; if (Math.abs(m.cy - 50) < 1.2) m.cy = 50; m.cx = lim(m.cx, -30, 130); m.cy = lim(m.cy, -30, 130); }
      else if (G2.t === "giro") m.rot = giro(G2.r0 + G2.s * (Math.atan2(p.y - G2.c.y, p.x - G2.c.x) - G2.a0) * 180 / Math.PI);
      else { var l = G2.Mi.transformPoint(p), sx = 0, sy = 0, mw = G2.b.w * 0.015, mh = G2.b.h * 0.015, na = G2.a, nc = G2.c;   /* o lado oposto fica parado */
        if (/e/.test(G2.h)) { na = Math.max(mw, (l.x + G2.a) / 2); sx = na - G2.a; } if (/w/.test(G2.h)) { na = Math.max(mw, (G2.a - l.x) / 2); sx = G2.a - na; }
        if (/s/.test(G2.h)) { nc = Math.max(mh, (l.y + G2.c) / 2); sy = nc - G2.c; } if (/n/.test(G2.h)) { nc = Math.max(mh, (G2.c - l.y) / 2); sy = G2.c - nc; }
        var r = (m.rot || 0) * Math.PI / 180; m.w = lim(na * 200 / G2.b.w, 3, 300); m.h = lim(nc * 200 / G2.b.h, 3, 300); m.cx = G2.cx + (sx * Math.cos(r) - sy * Math.sin(r)) / G2.b.w * 100; m.cy = G2.cy + (sx * Math.sin(r) + sy * Math.cos(r)) / G2.b.h * 100; }
      mkSinc(m); mascDesenhar(); agendar(true); });
    var fim = function (e) { if (!MP2[e.pointerId]) return; delete MP2[e.pointerId]; e.stopPropagation(); var t = MG && MG.t; MG = null;
      if (t === "des") { var d = DESENHA, al = alvoR(), m = al && al.o.masc; if (!m || !LAY) return; if (d.length < 8) { DESENHA = []; mascDesenhar(); toast("Contorne a área toda com o dedo."); return; }
        m.cx = m.cy = 50; m.rot = 0; m.w = m.h = 100; var g = mascGeo(), Mi = g.Mt.inverse(), L = d.map(function (q) { var z = Mi.transformPoint({ x: q[0], y: q[1] }); return [z.x / g.b.w, z.y / g.b.h]; }), xs = L.map(function (q) { return q[0]; }), ys = L.map(function (q) { return q[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), dw = Math.max(0.01, x1 - x0), dh = Math.max(0.01, y1 - y0);
        m.cx = (x0 + x1) * 50; m.cy = (y0 + y1) * 50; m.w = dw * 100; m.h = dh * 100; m.pts = L.map(function (q) { return [Math.round((q[0] - x0) / dw * 1000) / 1000, Math.round((q[1] - y0) / dh * 1000) / 1000]; }); DESENHA = null; painel(); agendar(); gravarHist(); return; }
      agendar(); gravarHist(); };
    bx.addEventListener("pointerup", fim); bx.addEventListener("pointercancel", fim);
  })();
  /* 24/11 (dono): PRESETS bem à vista no alto de toda aba — o editor só guarda o visual quando a pessoa SALVA um preset */
  var PR_APAGA = false, PR_USO = "";   /* 21/12 (dono): presets em ícone: ＋ guarda, miniatura aplica, lixeira liga o modo de apagar */
  function barraPresets() {
    var n = KIT.padroes.length; if (!n) PR_APAGA = false;
    return '<div class="pr-linha"><button type="button" class="pr-bt" data-k="salvarPadrao" aria-label="Guardar o visual desta foto como preset" title="Guarda formato, ajustes, filtro, textos, logo, borda e camadas"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></i><span>NOVO</span></button>' +
      KIT.padroes.map(function (p) { return '<button type="button" class="pr-bt' + (!PR_APAGA && PR_USO === p.id ? " on" : "") + '" data-k="' + (PR_APAGA ? "padraoDel" : "padrao") + '" data-v="' + p.id + '" title="' + (PR_APAGA ? "Apagar " : "Aplicar ") + esc(p.nome) + '"><i><canvas data-pr="' + p.id + '"></canvas></i><span>' + esc(p.nome) + "</span>" + (PR_APAGA ? "<b>✕</b>" : "") + "</button>"; }).join("") +
      (n ? '<button type="button" class="pr-bt' + (PR_APAGA ? " on" : "") + '" data-k="prApaga" aria-pressed="' + PR_APAGA + '"><i><svg viewBox="0 0 24 24" aria-hidden="true">' + (PR_APAGA ? '<path d="M5 12.5l4.5 4.5L19 7.5"/>' : '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>') + "</svg></i><span>" + (PR_APAGA ? "PRONTO" : "APAGAR") + "</span></button>" : "") + "</div>";
  }
  function prevPresets() {   /* miniatura = a própria foto com o preset aplicado (montar com G trocado por um instante) */
    var f = FOTOS[ATUAL], cs = document.querySelectorAll("canvas[data-pr]"); if (!f || !cs.length) return; var mini = reduzir(f.prev, 220);
    [].forEach.call(cs, function (c) {
      var p = KIT.padroes.filter(function (x) { return x.id === c.dataset.pr; })[0], G0 = G, r = mini; if (!p) return;
      try { var S = G0.saida, V = G0.vars; G = normalizar(clone(p.g)); G.saida = S; G.vars = V; G.car.n = 0; r = montar(mini, Object.assign({}, f, clone(p.f || {})), { lado: 220 }); } catch (e) { r = mini; } finally { G = G0; }
      var s = Math.min(r.width, r.height); c.width = c.height = 112; var x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(r, (r.width - s) / 2, (r.height - s) / 2, s, s, 0, 0, 112, 112);
    });
  }
  /* contorno da seleção: branco com fundo escuro, para aparecer em foto clara e escura */
  function contorno(x, X, Y, W, H, dpr, rot) { x.save(); if (rot) { x.translate(X + W / 2, Y + H / 2); x.rotate(rot * Math.PI / 180); x.translate(-X - W / 2, -Y - H / 2); } x.lineWidth = 3 * dpr; x.strokeStyle = "rgba(0,0,0,.45)"; x.strokeRect(X, Y, W, H); x.setLineDash([6 * dpr, 4 * dpr]); x.strokeStyle = "#fff"; x.lineWidth = 1.5 * dpr; x.strokeRect(X, Y, W, H); x.restore(); }
  function chips(k, lista, atual, extra) { return '<div class="c-rolar">' + lista.map(function (x) { return '<button type="button" class="chip' + (x[0] === atual ? " on" : "") + '" data-k="' + k + '" data-v="' + esc(x[0]) + '"' + (extra ? extra(x) : "") + ">" + x[1] + "</button>"; }).join("") + "</div>"; }
  function sl(k, rot, min, max, v, suf, passo) { return '<label class="sl' + (v && min < 0 ? " mexido" : "") + '"><span>' + rot + '</span><input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + (passo || 1) + '" value="' + v + '"><output>' + v + (suf || "") + "</output></label>"; }
  function sincSlider(k, v) { var el = $("ctrl").querySelector('input[data-k="' + k + '"]'); if (el) { el.value = v; el.nextElementSibling.textContent = v + (el.dataset.suf || ""); } }
  function coresHtml(k, atual, comPicker) {
    var lista = []; (KIT.cores || []).concat(CORES_BASE).forEach(function (c) { c = String(c).toLowerCase(); if (lista.indexOf(c) < 0) lista.push(c); });
    return '<div class="cores">' + lista.map(function (c) { return '<button type="button" data-k="' + k + '" data-v="' + c + '" style="background:' + c + '" class="' + (String(atual).toLowerCase() === c ? "on" : "") + '" aria-label="Cor ' + c + '"></button>'; }).join("") +
      (comPicker !== false ? '<input type="color" data-k="' + k + '" value="' + esc(/^#[0-9a-f]{6}$/i.test(atual) ? atual : "#ffffff") + '" aria-label="Outra cor">' : "") + "</div>";
  }
  function escopoHtml() { if (!telaGrande()) return FOTOS.length > 1 ? '<div class="c-acoes"><button type="button" class="ac-esc" data-k="escopoGira" aria-label="Onde vale">' + (ESCOPO === "esta" ? "Só esta" : "Todas") + "</button></div>" : ""; return '<div class="c-linha" style="justify-content:space-between;margin-bottom:6px"><div class="escopo" role="group" aria-label="Aplicar em"><button type="button" data-k="escopo" data-v="todas" class="' + (ESCOPO === "todas" ? "on" : "") + '">TODAS AS FOTOS</button><button type="button" data-k="escopo" data-v="esta" class="' + (ESCOPO === "esta" ? "on" : "") + '">SÓ ESTA</button>' + (camAjuste() ? '<button type="button" data-k="escopo" data-v="cam" class="' + (ESCOPO === "cam" ? "on" : "") + '">A CAMADA</button>' : "") + '</div></div>'; }
  function camAjuste() { var a = adsSel(); return ABA === "ajustes" && a && a.img && CAM === "a:" + a.id && !trancada(fotoAtual(), CAM) ? a : null; }
  var AJ_CAM = "";
  function painel() {
    var f = FOTOS[ATUAL], h = "";
    if (!f) { $("ctrl").innerHTML = '<p class="c-nota">Adicione fotos para começar.</p>'; return; }
    if (ABA === "texto" && TXT && !telaGrande() && G.textos.some(function (q) { return q.id === TXT; })) SEL = "t:" + TXT; $("ed").classList.toggle("sem-aba", !ABA); if (!telaGrande()) desenharAbas();
    if (!ABA) { $("ctrl").innerHTML = ""; $("ed").classList.remove("sobre"); desenharCamadas(); caixaMostrar(); return; }
    if (ABA === "foto") {
      if (!telaGrande() && !CORTANDO) { var tz = tamanhoSaida(f, {}, razao(f)); h += sl("incl", "Endireitar", -45, 45, f.incl || 0, "°", 0.5) + '<div class="c-acoes"><span class="ac-px">' + tz.W + " × " + tz.H + "</span></div>"; }
      h += '<div class="c-tit">FORMATO</div>' + formatosIcones();
      if (G.formato === "livre" && !G.car.n) h += camposLivre("fL", G.livre, "FORMATO LIVRE (MEDIDA DA FOTO)");
      if (G.formato !== "original" && !G.car.n) h += '<div class="c-tit">ENCAIXE</div>' + chips("encaixe", [["cortar", "PREENCHER (CORTA)"], ["desfoque", "FOTO INTEIRA + FUNDO DESFOCADO"], ["cor", "FOTO INTEIRA + COR"]], G.encaixe) + (G.encaixe === "cor" ? coresHtml("encaixeCor", G.encaixeCor) : "");
      if (G.car.n) h += '<p class="c-nota">Carrossel ligado (' + G.car.n + ' partes) — mude em SALVAR.</p>';
      h += '<div class="c-tit">CORTE LIVRE</div><div class="c-linha">' + (CORTANDO ? '<button type="button" class="chip on" data-k="recOk">✓ PRONTO</button><button type="button" class="chip" data-k="recCancel">✕ CANCELAR</button><button type="button" class="chip" data-k="recTudo">⤢ FOTO INTEIRA</button>' : '<button type="button" class="chip ok" data-k="recIni">✂ CORTAR À MÃO</button>' + (f.rec ? '<button type="button" class="chip" data-k="recZerar">↺ TIRAR O CORTE</button>' : "")) + '</div><p class="c-nota">' + (CORTANDO ? "Puxe as bordas e os cantos; arraste o meio para mover." : "Corte em qualquer medida, puxando as bordas.") + "</p>";
      if (!telaGrande() && !CORTANDO) h += '<div class="c-tit">ZOOM</div>' + sl("zoom", "Zoom", 100, 400, f.zoom, "%") + (window.BWGirar ? '<div class="c-tit">GIRAR</div>' + BWGirar.html("fotoBase", giroFoto(f), { titulo: false, semLivre: true }) : "") +
        '<div class="c-tit">FOTO</div><div class="c-linha"><button type="button" class="chip" data-k="centro">CENTRALIZAR</button>' + (FOTOS.length > 1 ? '<button type="button" class="chip" data-k="corteTodas">CORTE EM TODAS</button>' : "") + '<button type="button" class="chip" data-k="maisFotos">＋ MAIS FOTOS</button><button type="button" class="chip" data-k="opcoesFoto">OPÇÕES</button></div>';
    } else if (ABA === "mascara") { h += painelMascara(f);
    } else if (ABA === "recorte") { h += painelRecorte(f);
    } else if (ABA === "estafoto") {
      h += '<div class="c-tit">ESTA FOTO</div><div class="ic-linha"><button type="button" class="ic-bt" data-k="centro"><i>⊙</i>CENTRALIZAR</button><button type="button" class="ic-bt" data-k="corteTodas"><i>⧉</i>CORTE EM TODAS</button><button type="button" class="ic-bt ok" data-k="maisFotos"><i>＋</i>MAIS FOTOS</button><button type="button" class="ic-bt" data-k="opcoesFoto"><i>⋯</i>OPÇÕES</button></div>';
      h += '<div class="c-tit">ZOOM E GIRO</div>' + sl("zoom", "Zoom", 100, 400, f.zoom, "%") + sl("incl", "Endireitar", -45, 45, f.incl || 0, "°", 0.5) + (window.BWGirar ? BWGirar.html("fotoBase", giroFoto(f), { titulo: "Girar e virar a foto" }) : "");
    } else if (ABA === "preset") {
      var IN = KIT.inicio || (KIT.inicio = {});
      h += (telaGrande() ? "" : '<div class="c-tit">MEUS PRESETS</div>') + barraPresets();
      h += '<div class="c-tit">AO CRIAR</div><p class="c-nota">Formato inicial</p>' + chips("iniFmt", [["", "ORIGINAL"], ["4:5", "FEED 4:5"], ["1:1", "QUADRADO"], ["9:16", "STORY 9:16"], ["16:9", "16:9"]], IN.formato || "");
      h += '<p class="c-nota">Preset aplicado ao abrir fotos</p>' + chips("iniPre", [["", "NENHUM"]].concat(KIT.padroes.map(function (p) { return [p.id, esc(p.nome)]; })), IN.preset || "");
      h += '<p class="c-nota">Logo da marca em toda foto</p>' + chips("iniLogo", [["0", "NÃO"], ["1", "SIM"]], IN.logo ? "1" : "0");
      var S2 = G.saida;
      h += '<div class="c-tit">AO SALVAR E ENVIAR</div>' + chips("sTam", TAMANHOS.filter(function (x) { return x[0] !== "livre"; }), S2.tam) + chips("sFmt", [["jpg", "JPG"], ["png", "PNG"]], S2.fmt) + '<label class="c-nota" for="pNome">Nome dos arquivos</label><input class="c-campo" id="pNome" data-k="sNome" value="' + esc(S2.nome) + '" placeholder="{evento}-{n}" maxlength="80">';
      h += '<div class="c-tit">CÓPIA DOS PRESETS</div><div class="c-linha"><button type="button" class="chip" data-k="marca">MINHA MARCA · EXPORTAR / IMPORTAR</button></div>';
    } else if (ABA === "ajustes") {
      var cAj = camAjuste(); if (AJ_CAM !== (cAj ? cAj.id : "")) { AJ_CAM = cAj ? cAj.id : ""; if (cAj) ESCOPO = "cam"; } if (ESCOPO === "cam" && !cAj) ESCOPO = "todas";
      var ver = function (k) { return ESCOPO === "cam" ? ((cAj.aj || {})[k] || 0) : ESCOPO === "esta" ? (G.aj[k] || 0) + (f.aj[k] || 0) : (G.aj[k] || 0); };
      h += rawHtml(f);
      if (telaGrande()) {h += escopoHtml() + '<div class="c-linha" style="margin-bottom:6px"><button type="button" class="chip ok" data-k="auto1">✦ AUTO NESTA</button>' + (cAj && ESCOPO === "cam" ? "" : '<button type="button" class="chip ok" data-k="autoTodas">✦ AUTO EM TODAS</button>') + '<button type="button" class="chip" data-k="zerarAj">ZERAR</button></div>'; }
      else h += '<div class="c-acoes">' + (FOTOS.length > 1 || cAj ? '<button type="button" class="ac-esc" data-k="escopoGira" aria-label="Onde vale o ajuste">' + ({ todas: "Todas", esta: "Só esta", cam: "Camada" })[ESCOPO] + "</button>" : "") + '<button type="button" data-k="' + (ESCOPO === "todas" && FOTOS.length > 1 ? "autoTodas" : "auto1") + '" aria-label="Automático">' + IC.auto + '</button><button type="button" data-k="zerarAj" aria-label="Zerar os ajustes">' + IC.zera + "</button></div>";
      var grupo = { exposicao: "LUZ", temperatura: "COR", desbotar: "EFEITOS" };
      h += AJ.map(function (a) { return (grupo[a[0]] ? '<div class="c-tit">' + grupo[a[0]] + "</div>" : "") + sl("aj:" + a[0], a[1], a[2], a[3], ver(a[0])); }).join("");
      if (ESCOPO === "cam") { $("ctrl").innerHTML = h; agrupar(); caixaMostrar(); desenharCamadas(); return; }   /* retoque, liquefazer e cor avançada são da foto */
      if (window.BWFotoRetoque) h += BWFotoRetoque.html(f, sl);
      if (window.BWFotoLocal) h += BWFotoLocal.html(f, sl);
      if (window.BWFotoCor) h += '<p class="c-nota" style="margin-top:10px">▾ COR AVANÇADA — vale para <b>esta foto</b> (use ⇉ para levar às outras).</p>' + BWFotoCor.html(f, sl);
      if (ESCOPO === "todas" && Object.keys(f.aj).length) h += '<p class="c-nota">Esta foto também tem ajustes próprios (AUTO ou SÓ ESTA), somados aos de todas. <button type="button" class="chip" data-k="limparFoto">LIMPAR OS DESTA FOTO</button></p>';
    } else if (ABA === "efeitos") {
      var FX = window.BWFotoFx, alvo = fxAlvo(), lst = alvo.efs || [];
      if (!FX) h += '<p class="c-nota">Os efeitos ainda estão carregando…</p>';
      else {
        if (telaGrande() || (adsSel() && adsSel().img)) h += '<div class="fx-alvo"><span>EFEITOS EM:</span><button type="button" class="chip' + (alvo.tipo === "foto" ? " on" : "") + '" data-k="fxEm" data-v="foto">📷 FOTO</button>' +
          (adsSel() && adsSel().img ? '<button type="button" class="chip' + (alvo.tipo === "cam" ? " on" : "") + '" data-k="fxEm" data-v="cam">🖼 CAMADA ESCOLHIDA</button>' : '<span class="c-nota" style="margin:0">(escolha uma camada de imagem em CAMADAS para pôr efeito nela)</span>') + '</div>';
        h += '<div class="c-tit">⚡ AUTOMÁTICOS (UM TOQUE)</div><div class="c-rolar fx-auto">' + FX.AUTO.map(function (z, i) { return '<button type="button" class="chip" data-k="fxAuto" data-v="' + i + '">' + esc(z[0]) + "</button>"; }).join("") + '</div>';
        h += '<div class="c-linha"><button type="button" class="chip ok" data-k="fxSorte">🎲 SURPRESA</button>' + (lst.length ? '<button type="button" class="chip perigo" data-k="fxLimpar">SEM EFEITOS</button>' : "") + '</div>';
        if (lst.length) {
          h += '<div class="c-tit">APLICADOS (' + lst.length + ') — O DE BAIXO VEM POR ÚLTIMO</div><div class="fx-lista">' + lst.map(function (e, i) { var d = FX.LISTA.filter(function (z) { return z.id === e.t; })[0] || { ico: "?", nome: e.t };
            return '<div class="fx-item' + (e.des ? " des" : "") + '"><div class="fx-cab"><b>' + esc(d.ico + " " + d.nome) + '</b><button type="button" class="fx-mini" data-k="fxDes" data-v="' + i + '" aria-label="' + (e.des ? "Ligar" : "Desligar") + ' o efeito">' + (e.des ? "○" : "●") + '</button><button type="button" class="fx-mini" data-k="fxSobe" data-v="' + i + '" aria-label="Aplicar antes"' + (i ? "" : " disabled") + '>▲</button><button type="button" class="fx-mini" data-k="fxTira" data-v="' + i + '" aria-label="Tirar o efeito">✕</button></div>' +
              sl("fx:" + i, "Força", 1, 100, e.f == null ? 60 : e.f, "%") + (e.t === "duotom" ? '<div class="c-linha"><label class="fx-cor">Escuro <input type="color" data-k="fxC1:' + i + '" value="' + esc(e.c1 || "#1b1464") + '"></label><label class="fx-cor">Claro <input type="color" data-k="fxC2:' + i + '" value="' + esc(e.c2 || "#ffb547") + '"></label></div>' : "") + '</div>'; }).join("") + '</div>';
        }
        FX.GRUPOS.forEach(function (gr) {
          h += '<div class="c-tit">' + gr[1] + '</div><div class="fx-grade">' + FX.LISTA.filter(function (z) { return z.g === gr[0]; }).map(function (z) { var on = lst.some(function (e) { return e.t === z.id; });
            return '<button type="button" class="fx-bt' + (on ? " on" : "") + '" data-k="fxAdd" data-v="' + z.id + '"><i>' + z.ico + '</i><span>' + esc(z.nome) + '</span></button>'; }).join("") + '</div>';
        });
        h += '<p class="c-nota">Tocar soma o efeito (tocar de novo tira). Vários juntos se misturam na ordem da lista. Tudo é feito no seu aparelho.</p>';
      }
    } else if (ABA === "filtros") {
      var fa = (ESCOPO === "esta" && f.filtro) || (ESCOPO === "esta" ? f.filtro || G.filtro : G.filtro);
      h += escopoHtml() + '<div class="c-tit">FILTROS</div><div class="c-rolar" id="flts">' + Object.keys(FILTROS).map(function (k) { return '<button type="button" class="flt' + (k === fa ? " on" : "") + '" data-k="filtro" data-v="' + k + '"><canvas data-f="' + k + '" width="1" height="1"></canvas><span>' + FILTROS[k].nome + "</span></button>"; }).join("") + "</div>";
      h += '<div class="c-tit">INTENSIDADE</div>' + sl("intens", "Intensidade", 0, 100, G.intens, "%");
    } else if (ABA === "texto") {
      h += '<label class="c-tit" for="vEvento">NOME DO EVENTO <span style="text-transform:none;letter-spacing:0;font-weight:500">— usado em {evento}</span></label><input class="c-campo" id="vEvento" data-k="evento" value="' + esc(G.vars.evento) + '" placeholder="ex.: Congresso Sicoob 2026" maxlength="80">';
      var prontos = [["{evento}", "+ {evento}"], ["{@}", "+ @"], ["Foto: {@}", "+ FOTO: @"], ["{data}", "+ DATA"]].concat((KIT.textos || []).map(function (t) { return [t, "+ " + (t.length > 18 ? t.slice(0, 18) + "…" : t)]; }));
      h += '<div class="c-tit">ADICIONAR</div><div class="c-rolar"><button type="button" class="chip on" data-k="novoTxt" data-v="">+ TEXTO</button>' + prontos.map(function (p) { return '<button type="button" class="chip" data-k="novoTxt" data-v="' + esc(p[0]) + '">' + esc(p[1]) + "</button>"; }).join("") + "</div>";
      if (G.textos.length) h += '<div class="c-tit">TEXTOS NA FOTO</div>' + chips("selTxt", G.textos.map(function (t, k) { return [t.id, esc((variaveis(t.txt, ATUAL) || "(vazio)").slice(0, 16)) || "Texto " + (k + 1)]; }), TXT);
      var t = G.textos.filter(function (x) { return x.id === TXT; })[0];
      if (t) {
        h += '<textarea class="c-campo" data-k="txt" rows="2" style="margin-top:8px" aria-label="Texto">' + esc(t.txt) + "</textarea>";
        h += '<div class="c-tit">FONTE</div><div class="c-rolar">' + FONTES.map(function (fo) { return '<button type="button" class="chip' + (fo[0] === t.fonte ? " on" : "") + '" data-k="fonte" data-v="' + fo[0] + '" style="font-family:\'' + fo[0] + '\';font-weight:' + fo[2] + ';letter-spacing:0">' + fo[1] + "</button>"; }).join("") + "</div>";
        h += sl("ttam", "Tamanho", 2, 30, t.tam, "", 0.5) + '<div class="c-tit">ESTILO</div>' + chips("testilo", [["simples", "SIMPLES"], ["sombra", "SOMBRA"], ["caixa", "CAIXA"], ["contorno", "CONTORNO"]], t.estilo);
        h += '<div class="c-tit">COR</div>' + coresHtml("tcor", t.cor) + (t.estilo === "caixa" ? '<div class="c-tit">COR DA CAIXA</div>' + coresHtml("tfundo", t.fundo || corContraste(t.cor)) : "");
        h += '<div class="c-tit">POSIÇÃO</div><div class="c-linha" style="gap:14px"><div class="grade9">' + POS9.map(function (p) { return '<button type="button" data-k="tpos" data-v="' + p[0] + '" style="--x:' + (8 + p[1] * 16) + 'px;--y:' + (8 + p[2] * 16) + 'px" aria-label="Posição"></button>'; }).join("") + '</div><button type="button" class="chip perigo" data-k="apagaTxt">APAGAR TEXTO</button></div>';
      }
      h += '<p class="c-nota">Variáveis: {evento} {data} {n} (número da foto) {@} {empresa} {site} — o @ e a empresa vêm de ★ MINHA MARCA.</p>';
    } else if (ABA === "logo") {
      h += '<div class="c-linha"><button type="button" class="chip' + (G.logo.on ? " on" : "") + '" data-k="logoOn">' + (G.logo.on ? "LOGO LIGADA" : "LOGO DESLIGADA") + '</button><button type="button" class="chip" data-k="marca">★ MINHA MARCA</button></div>';
      h += '<div class="c-tit">SUAS LOGOS</div><div class="c-rolar">' + KIT.logos.map(function (l) { return '<button type="button" class="mini-img' + ((logoAtual() === LOGOS[l.id]) ? " on" : "") + '" data-k="logoSel" data-v="' + l.id + '" aria-label="Usar ' + esc(l.nome) + '"><img alt="" src="' + l.url + '"></button>'; }).join("") + '<button type="button" class="mini-add" data-k="addLogo" aria-label="Enviar logo">+</button></div>';
      if (KIT.logos.length) {
        h += '<div class="c-tit">TIRAR O FUNDO DA LOGO</div><div class="c-linha"><button type="button" class="chip ok" data-k="tirarFundoLogo" data-v="borda">TIRAR FUNDO</button><button type="button" class="chip ok" data-k="tirarFundoLogo" data-v="tudo">TIRAR FUNDO + BURACOS (O, A, B…)</button></div>' + sl("tolLogo", "Tolerância", 5, 120, TOL_LOGO);
        h += '<div class="c-tit">COR DA LOGO</div>' + chips("logoCor", [["auto", "AUTOMÁTICA"], ["original", "ORIGINAL"], ["branca", "BRANCA"], ["preta", "PRETA"]].concat((KIT.cores || []).slice(0, 4).map(function (c) { return [c, '<i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:' + c + ';vertical-align:-1px"></i>']; })), G.logo.cor);
        h += sl("logoTam", "Tamanho", 4, 60, G.logo.tam, "%") + sl("logoOp", "Opacidade", 10, 100, G.logo.op, "%") + sl("logoMar", "Margem", 0, 15, G.logo.mar, "%");
        h += '<div class="c-tit">POSIÇÃO</div><div class="grade9">' + POS9.map(function (p) { return '<button type="button" data-k="logoPos" data-v="' + p[0] + '" class="' + (G.logo.x == null && p[0] === G.logo.pos ? "on" : "") + '" style="--x:' + (8 + p[1] * 16) + 'px;--y:' + (8 + p[2] * 16) + 'px" aria-label="Posição"></button>'; }).join("") + "</div>";
      } else h += '<p class="c-nota">Envie a logo (PNG com fundo transparente fica melhor — se tiver fundo, use TIRAR FUNDO depois). Ela fica guardada em MINHA MARCA, só neste aparelho.</p>';
    } else if (ABA === "borda") {
      var B = G.borda;
      h += '<div class="c-tit">ESTILO</div>' + chips("bEst", BORDAS, B.est) + '<div class="c-tit">TEMAS</div><div class="c-linha">' + BORDAS_TEMA.map(function (x) { return '<button type="button" class="chip' + (x[0] === B.est ? " on" : "") + '" data-k="bEst" data-v="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>";
      h += '<div class="c-tit">AJUSTE DA BORDA</div>';
      if (B.est !== "nenhuma") h += sl("bEsp", "Espessura", 1, 15, B.esp, "%");
      h += sl("bRaio", "Cantos", 0, 20, B.raio, "%");
      if (B.est !== "nenhuma" && B.est !== "cinema" && (!TEMAS[B.est] || B.est === "neon")) h += '<div class="c-tit">' + (B.est === "neon" ? "COR DO NEON" : "COR") + '</div>' + coresHtml("bCor", B.cor);
      if (B.est === "dupla") h += '<div class="c-tit">COR DA LINHA</div>' + coresHtml("bCor2", B.cor2);
      if (B.est === "polaroid" || B.est === "faixa" || B.est === "cinema" || (TEMAS[B.est] && TEMAS[B.est].ins)) h += '<label class="c-tit" for="bTxt">TEXTO NA BORDA</label><input class="c-campo" id="bTxt" data-k="bTxt" value="' + esc(B.txt) + '" placeholder="ex.: {evento} · {data}" maxlength="90">';
      h += '<div class="c-tit">MINHAS MOLDURAS (PNG)</div><div class="c-rolar"><button type="button" class="mini-img' + (!B.png ? " on" : "") + '" data-k="mold" data-v="" aria-label="Sem moldura" style="font-size:10px;color:var(--bw-texto-3)">NENHUMA</button>' +
        KIT.molduras.map(function (m) { return '<button type="button" class="mini-img' + (B.png === m.id ? " on" : "") + '" data-k="mold" data-v="' + m.id + '" aria-label="' + esc(m.nome) + '"><img alt="" src="' + m.url + '"></button>'; }).join("") + '<button type="button" class="mini-add" data-k="addMold" aria-label="Enviar moldura">+</button></div>';
      h += '<p class="c-nota">Moldura própria = um PNG com o meio transparente (feito no Canva, por exemplo). Ela cobre a foto inteira.</p>';
      h += '<div class="c-tit">MINHAS BORDAS</div><div class="c-rolar">' + KIT.bordas.map(function (b) { return '<button type="button" class="chip" data-k="bordaSalva" data-v="' + b.id + '">' + esc(b.nome) + "</button>"; }).join("") + '<button type="button" class="chip ok" data-k="salvarBorda">+ GUARDAR ESTA BORDA</button></div>';
    } else if (ABA === "adesivos") {
      var a = (f.adesivos || []).filter(function (x) { return x.id === ADS; })[0];
      if (a) {
        h += '<div class="c-tit">ADESIVO SELECIONADO</div>' + sl("aTam", "Tamanho", 3, 80, a.tam, "%") + sl("aAlt", "Esticar na altura (100 = proporção original)", 15, 400, a.alt == null ? 100 : a.alt, "%") + (window.BWGirar ? BWGirar.html("fotoCam", giroCam(a), { titulo: "Girar e virar" }) : sl("aRot", "Girar", -180, 180, a.rot || 0, "°")) + sl("aOp", "Opacidade", 10, 100, a.op == null ? 100 : a.op, "%") +
          '<div class="c-linha"><button type="button" class="chip" data-k="aSombra">' + (a.sombra ? "SEM SOMBRA" : "COM SOMBRA") + '</button><button type="button" class="chip" data-k="aDup">⧉ DUPLICAR</button><button type="button" class="chip" data-k="aTodas">EM TODAS AS FOTOS</button><button type="button" class="chip" data-k="aFrente">⬆ NA FRENTE</button><button type="button" class="chip perigo" data-k="aDel">🗑 APAGAR</button></div>';
      }
      h += '<div class="c-tit">✨ IA: ACESSÓRIO NO ROSTO</div><div class="c-emoji">' + ["🕶️", "👓", "🎩", "👑", "🎓", "🧢", "👒", "🎀", "🎧", "😎"].map(function (e) { return '<button type="button" data-k="aRosto" data-v="' + e + '" aria-label="Pôr ' + e + ' nos rostos com IA">' + e + "</button>"; }).join("") +
        '</div><p class="c-nota" style="margin-top:4px">A IA acha os rostos da foto (no seu aparelho) e encaixa o acessório em cada um.</p>';
      ADESIVOS.forEach(function (g0) { h += '<div class="c-tit">' + g0[0] + '</div><div class="c-emoji">' + g0[1].map(function (e) { return '<button type="button" data-k="aAdd" data-v="' + e + '" aria-label="Adesivo ' + e + '">' + e + "</button>"; }).join("") + "</div>"; });
      h += '<div class="c-tit">SELOS</div><div class="c-linha">' + SELOS.map(function (x, k) { return '<button type="button" class="chip selo" data-k="aSelo" data-v="' + k + '" style="background:' + x[1] + ';color:' + x[2] + ';border-color:' + x[1] + '">' + esc(x[0]) + "</button>"; }).join("") + "</div>";
      h += '<div class="c-tit">OVERLAYS (VALEM PARA TODAS)</div>' + chips("overlay", OVERLAYS, G.overlay) + (G.overlay !== "nenhum" ? sl("ovForca", "Força", 10, 100, G.overlayForca, "%") : "");
      h += '<p class="c-nota">Toque num adesivo para pôr na foto; arraste para posicionar. Cada foto tem os seus adesivos (use EM TODAS AS FOTOS para repetir).</p>';
    } else if (ABA === "camadas") {
      var its = itensDe(f).slice().reverse(), selA = adsSel();
      if (CAM && CAM !== "foto" && !its.some(function (x) { return x.k === CAM; })) CAM = null;
      if (!selA) h += '<div class="c-tit">CAMADAS</div><div class="c-linha cam-abre-cel"><button type="button" class="chip on" data-k="camPainel">▤ LISTA DE CAMADAS</button></div>';
      h += '<div class="c-tit">ACRESCENTAR</div><div class="c-linha"><button type="button" class="chip" data-k="camImg">＋ IMAGEM</button><button type="button" class="chip" data-k="camTxt">＋ TEXTO</button><button type="button" class="chip" data-k="camAds">＋ ADESIVO</button></div>' + chips("camForma", FORMAS, null);
      if (selA && CAM === "a:" + selA.id && trancada(f, CAM)) h += '<div class="c-tit">CAMADA SELECIONADA</div><p class="cam-trancada">🔒 Trancada — não mexe nem com o dedo nem com os controles. Toque no cadeado da lista para destrancar.</p>';
      else if (selA && CAM === "a:" + selA.id) {
        h += '<div class="c-tit">CAMADA SELECIONADA</div>' + sl("aTam", "Tamanho", 3, 150, selA.tam, "%") + sl("aAlt", selA.forma ? "Altura" : "Esticar na altura (100 = proporção original)", selA.forma ? 1 : 15, selA.forma ? 300 : 400, selA.alt == null ? 100 : selA.alt, "%") + (window.BWGirar ? BWGirar.html("fotoCam", giroCam(selA), { titulo: "Girar e virar" }) : sl("aRot", "Girar", -180, 180, selA.rot || 0, "°")) + sl("aOp", "Opacidade", 5, 100, selA.op == null ? 100 : selA.op, "%");
        if (selA.forma) h += '<div class="c-tit">COR</div>' + coresHtml("aCor", selA.cor || "#FFB547") + '<div class="c-linha"><button type="button" class="chip' + (selA.vazado ? " on" : "") + '" data-k="aVazado">' + (selA.vazado ? "SÓ CONTORNO ✓" : "SÓ CONTORNO") + '</button></div>';
        h += '<div class="c-tit">MISTURA COM O QUE ESTÁ EMBAIXO</div>' + chips("aMix", MISTURAS, selA.mix || "source-over");
        h += '<div class="c-linha"><button type="button" class="chip" data-k="aSombra">' + (selA.sombra ? "SEM SOMBRA" : "COM SOMBRA") + '</button><button type="button" class="chip" data-k="aDup">⧉ DUPLICAR</button><button type="button" class="chip" data-k="aTodas">EM TODAS AS FOTOS</button><button type="button" class="chip perigo" data-k="aDel">🗑 APAGAR</button></div>';
      }
      var mAlvo = CAM === "foto" ? (f.masc || { forma: "nenhuma" }) : selA && selA.img && CAM === "a:" + selA.id ? (selA.masc || { forma: "nenhuma" }) : null;
      if (mAlvo) {
        h += '<div class="c-tit">MÁSCARA PRONTA' + (CAM === "foto" ? " (NA FOTO)" : " (NESTA IMAGEM)") + '</div>' + chips("mForma", MASCARAS, mAlvo.forma || "nenhuma") +
          '<div class="c-linha"><button type="button" class="chip' + (mAlvo.inv ? " on" : "") + '" data-k="mInv">⇄ INVERTER</button><button type="button" class="chip perigo" data-k="mZerar">SEM MÁSCARA</button><button type="button" class="chip" data-k="mkAbre">◐ MOVER, GIRAR E SUAVIZAR</button></div>';
        h += '<div class="c-tit">MÁSCARA LIVRE (PINTAR COM O DEDO)</div>';
        if (PINTA) h += '<div class="c-linha"><button type="button" class="chip' + (PINTA.modo === "apaga" ? " on" : "") + '" data-k="mModo" data-v="apaga">✎ ESCONDER</button><button type="button" class="chip' + (PINTA.modo === "volta" ? " on" : "") + '" data-k="mModo" data-v="volta">↺ TRAZER DE VOLTA</button></div>' + sl("mR", "Pincel", 1, 30, PINTA.r, "%") +
          '<div class="c-linha"><button type="button" class="chip" data-k="mDesfaz">↶ DESFAZER TRAÇO</button><button type="button" class="chip" data-k="mLimpa">LIMPAR PINTURA</button><button type="button" class="chip on" data-k="mPinta">✓ PRONTO</button></div>';
        else h += '<div class="c-linha"><button type="button" class="chip" data-k="mPinta">✎ PINTAR MÁSCARA</button>' + ((mAlvo.tracos || []).length ? '<button type="button" class="chip" data-k="mLimpa">LIMPAR PINTURA (' + mAlvo.tracos.length + ')</button>' : "") + '</div>';
        if (CAM === "foto" && mascAtiva(f.masc)) h += '<div class="c-tit">O QUE APARECE ONDE A FOTO FOI ESCONDIDA</div>' + coresHtml("mFundo", f.masc.fundo || "#000000") + '<div class="c-linha"><button type="button" class="chip' + (f.masc.fundo === "transp" ? " on" : "") + '" data-k="mFundo" data-v="transp">TRANSPARENTE (PNG)</button></div>';
      }
      h += '<p class="c-nota">Arraste o item na foto para mudar de lugar. As imagens e formas valem para esta foto (use EM TODAS AS FOTOS para repetir).</p>';
    } else if (ABA === "fundo") {
      var IA = f.ia || (f.ia = IA0()), sw = function (x) { return x[0] ? '<i class="sw" style="background:' + x[0] + '"></i>' + x[1] : x[1]; };
      h += '<div class="c-tit">✨ RETOQUE COM IA</div><p class="c-nota" style="margin-top:0">A IA separa <b>cabelo, pele, roupa e fundo</b> — tudo <b>no seu aparelho</b>, grátis; a foto não é enviada. Melhor com 1 a 3 pessoas perto da câmera.</p>';
      if (!f.seg) h += '<div class="c-linha"><button type="button" class="chip ok" data-k="iaAnalisar" data-v="esta">✨ ANALISAR ESTA FOTO</button>' + (FOTOS.length > 1 ? '<button type="button" class="chip" data-k="iaAnalisar" data-v="todas">✨ TODAS (' + FOTOS.length + ")</button>" : "") + "</div>";
      else {
        h += '<div class="c-tit">COR DO CABELO</div>' + chips("iaCab", CORES_CAB.map(function (x) { return [x[0], sw(x)]; }), IA.cab) + '<div class="cores"><input type="color" data-k="iaCab" value="' + esc(IA.cab || "#e2bd74") + '" aria-label="Outra cor de cabelo"></div>' + (IA.cab ? sl("iaCabF", "Intensidade", 10, 100, IA.cabF, "%") : "");
        h += '<div class="c-tit">COR DA ROUPA</div>' + chips("iaRoupa", CORES_ROUPA.map(function (x) { return [x[0], sw(x)]; }), IA.roupa) + '<div class="cores"><input type="color" data-k="iaRoupa" value="' + esc(IA.roupa || "#1f3a6e") + '" aria-label="Outra cor de roupa"></div>' + (IA.roupa ? sl("iaRoupaF", "Intensidade", 10, 100, IA.roupaF, "%") : "");
        h += '<div class="c-tit">PELE SUAVE</div>' + sl("iaPele", "Suavizar", 0, 100, IA.pele, "%");
        h += '<div class="c-tit">EFEITO NO FUNDO</div>' + chips("iaFundo", FUNDO_IA, IA.fundo) + (IA.fundo ? sl("iaFundoF", "Força", 10, 100, IA.fundoF, "%") : "");
        h += '<div class="c-linha" style="margin-top:8px">' + (FOTOS.length > 1 ? '<button type="button" class="chip ok" data-k="iaTodas">✨ USAR EM TODAS AS FOTOS</button>' : "") + '<button type="button" class="chip" data-k="iaZerar">↺ SEM RETOQUE</button></div>';
      }
      h += '<div class="c-tit">✨ IA CRIATIVA (NA NUVEM)</div><p class="c-nota" style="margin-top:0">Escreva o que mudar — <b>cabelo, roupa, acessório, fundo</b> — e a IA cria uma <b>nova versão</b> ao lado da original. Precisa estar logado; até 15 imagens por dia. Envia uma cópia pequena da foto (nada fica guardado).</p>' +
        (IA_NUVEM === false ? '<p class="c-nota" style="color:#fff">A IA criativa ainda está sendo ativada pela Brightway.</p>' : "") +
        '<textarea class="c-campo" data-k="iaPedido" rows="2" maxlength="300" placeholder="ex.: cabelo cacheado e terno azul-marinho" aria-label="O que a IA deve mudar">' + esc(IA_PEDIDO) + '</textarea>' +
        '<div class="c-rolar">' + SUG_IA.map(function (x) { return '<button type="button" class="chip" data-k="iaSug" data-v="' + esc(x) + '">+ ' + esc(x) + "</button>"; }).join("") + "</div>" +
        '<div class="c-linha" style="margin-top:8px"><button type="button" class="chip ok" data-k="iaCriar">✨ CRIAR NOVA VERSÃO</button></div>';
      if (IA_NUVEM === null && window.BWFotosNuvem) { IA_NUVEM = undefined; BWFotosNuvem.pronta().then(function (v) { IA_NUVEM = v; if (!v && ABA === "fundo") painel(); }); }
      h += '<div class="c-tit">✂ REMOVER FUNDO</div><p class="c-nota" style="margin-top:0">A IA separa a pessoa/objeto principal do fundo. Roda <b>no seu aparelho</b> (baixa ~25 MB na primeira vez) — a foto não é enviada. Funciona melhor com pessoas.</p>';
      h += '<div class="c-linha"><button type="button" class="chip ok" data-k="recortar" data-v="esta">✂ REMOVER FUNDO DESTA</button>' + (FOTOS.length > 1 ? '<button type="button" class="chip ok" data-k="recortar" data-v="todas">✂ DE TODAS (' + FOTOS.length + ")</button>" : "") + "</div>";
      h += '<div class="c-prog" id="iaProg" hidden><i></i></div><p class="c-nota" id="iaMsg"></p>';
      if (f.mask) {
        h += '<div class="c-tit">NOVO FUNDO</div>' + chips("fundoModo", [["nenhum", "ORIGINAL"], ["transparente", "TRANSPARENTE (PNG)"], ["cor", "COR"], ["imagem", "OUTRA FOTO"], ["desfoque", "DESFOCADO"]], f.fundo.modo);
        if (f.fundo.modo === "cor") h += coresHtml("fundoCor", f.fundo.cor);
        if (f.fundo.modo === "desfoque") h += sl("fundoBlur", "Desfoque", 4, 60, f.fundo.blur);
        h += '<div class="c-linha" style="margin-top:8px"><button type="button" class="chip" data-k="fundoTodas">USAR ESTE FUNDO EM TODAS</button><button type="button" class="chip perigo" data-k="semRecorte">DESCARTAR RECORTE</button></div>';
      }
    } else if (ABA === "salvar") {
      var S = G.saida;
      h += '<label class="c-tit" for="sEvento">NOME DO EVENTO</label><input class="c-campo" id="sEvento" data-k="evento" value="' + esc(G.vars.evento) + '" placeholder="ex.: Congresso Sicoob 2026" maxlength="80">';
      h += '<label class="c-tit" for="sNome">NOME DOS ARQUIVOS</label><input class="c-campo" id="sNome" data-k="sNome" value="' + esc(S.nome) + '" placeholder="{evento}-{n}" maxlength="80"><p class="c-nota">Fica: <b>' + esc(nomeArquivo(ATUAL, "")) + "</b></p>";
      h += '<div class="c-tit">TAMANHO</div>' + chips("sTam", TAMANHOS, S.tam) + (S.tam === "livre" ? camposLivre("sL", S.livre || (S.livre = { w: "", h: "", un: "px", dpi: 300 }), "TAMANHO LIVRE DO ARQUIVO") : G.formato === "livre" ? '<p class="c-nota">Formato LIVRE: o arquivo sai com a medida digitada no CORTE.</p>' : "") + '<div class="c-tit">ARQUIVO</div>' + chips("sFmt", [["jpg", "JPG (menor)"], ["png", "PNG (transparência)"]], S.fmt);
      if (S.fmt === "jpg") h += sl("sQual", "Qualidade", 50, 100, S.qual);
      h += '<div class="c-tit">CARROSSEL (FOTO PANORÂMICA EM PARTES)</div>' + chips("car", [["0", "DESLIGADO"], ["2", "2 PARTES"], ["3", "3 PARTES"]], String(G.car.n)) + (G.car.n ? chips("carParte", [["4:5", "CADA PARTE 4:5"], ["1:1", "CADA PARTE 1:1"]], G.car.parte) : "");
      /* 22/12: no celular os botões de baixar são o PRIMEIRO grupo (ficavam escondidos no fim da fila do CARROSSEL) */
      var bx = '<div class="c-linha" style="margin-top:12px"><button type="button" class="chip on" data-k="baixarUma">⇩ EXPORTAR ESTA</button><button type="button" class="chip on" data-k="baixarTodas">⇩ TODAS (' + FOTOS.length + ')</button><button type="button" class="chip" data-k="compartilhar">COMPARTILHAR</button><button type="button" class="chip ok" data-k="linha" title="Guarda esta foto no aparelho e põe na linha do tempo do EDITOR DE VÍDEO">➜ LINHA DO TEMPO</button><button type="button" class="chip ok" data-k="pacote">PACOTE REDES (FEED + STORY + QUADRADO)</button></div>';
      bx += '<p class="c-nota" id="prog" role="status"></p>'; h = telaGrande() ? h + bx : '<div class="c-tit">EXPORTAR</div>' + bx + h;
    }
    $("ctrl").innerHTML = h; agrupar(); caixaMostrar(); if (ABA === "preset") prevPresets();
    desenharCamadas();
    dobrar();
    $("ctrl").querySelectorAll('input[type=range][data-k]').forEach(function (el) { var o = el.nextElementSibling; if (o && /%|°/.test(o.textContent)) el.dataset.suf = o.textContent.replace(/^-?[\d.]+/, ""); });
    if (ABA === "filtros") prevFiltros();
  }
  /* 16/11 (pedido do dono): cada seção do painel abre e fecha pela seta (▾/▸), lembrado no aparelho (ui_fotos_dobras) */
  /* 18/11: seções que quase ninguém usa toda hora começam FECHADAS (seta ▸ abre) — o painel cabe na tela sem rolar */
  var DOBRA_FECHADA = /^(MISTURA|MÁSCARA|OVERLAYS|SELOS|✨ IA: ACESSÓRIO)/;
  function dobrarTudo(fechar) { var e2 = lerUi("ui_fotos_dobras", {}); $("ctrl").querySelectorAll(".c-tit.dobra").forEach(function (el) { e2[ABA + "|" + el.firstChild.textContent.trim().replace(/\s*\(.*$/, "")] = fechar ? 0 : 1; }); gravarUi("ui_fotos_dobras", e2); painel(); }
  function dobrar() { if (!telaGrande()) return;   /* no celular quem abre e fecha são os GRUPOS (agrupar) */
    var box = $("ctrl"), est = lerUi("ui_fotos_dobras", {}), filhos = [].slice.call(box.children), sec = null;
    filhos.forEach(function (el) {
      if (el.tagName === "DIV" && el.classList.contains("c-tit")) {
        var chave = ABA + "|" + el.textContent.trim().replace(/\s*\(.*$/, ""), fechada = est[chave] === 0 || (est[chave] !== 1 && DOBRA_FECHADA.test(el.textContent) && !(PINTA && /LIVRE/.test(el.textContent)));
        el.classList.add("dobra"); el.setAttribute("role", "button"); el.setAttribute("tabindex", "0"); el.setAttribute("aria-expanded", String(!fechada));
        el.innerHTML = '<span>' + el.innerHTML + '</span><i aria-hidden="true">' + (fechada ? "▸" : "▾") + "</i>";
        sec = document.createElement("div"); sec.className = "c-sec"; sec.hidden = fechada; el.after(sec);
        var alternar = function () { var ab = sec_.hidden; sec_.hidden = !ab; el.setAttribute("aria-expanded", String(ab)); el.lastChild.textContent = ab ? "▾" : "▸";
          var e2 = lerUi("ui_fotos_dobras", {}); e2[chave] = ab ? 1 : 0; gravarUi("ui_fotos_dobras", e2); };
        var sec_ = sec; el.onclick = alternar; el.onkeydown = function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); alternar(); } };
      } else if (sec) sec.appendChild(el);
    });
    var tits = box.querySelectorAll(".c-tit.dobra"); if (tits.length > 2) { var algum = [].some.call(tits, function (t) { return t.getAttribute("aria-expanded") === "true"; }), bt = document.createElement("button"); bt.type = "button"; bt.className = "chip c-dobra-tudo"; bt.id = "dobraTudo"; bt.textContent = algum ? "▸ FECHAR TUDO" : "▾ ABRIR TUDO"; bt.onclick = function () { dobrarTudo(algum); }; box.insertBefore(bt, box.firstChild); }
  }
  var PF_VEZ = 0;
  function prevFiltros() {   /* 22/12: miniaturas feitas aos poucos (12 ms por quadro) — antes as ~30 eram feitas de uma vez e a aba FILTROS demorava a abrir no celular */
    var f = FOTOS[ATUAL]; if (!f || !($("flts") || ($("faixa") && $("faixa").firstChild))) return;
    var mini = reduzir(f.prev, 150), s = Math.min(mini.width, mini.height), vez = ++PF_VEZ;
    var fila = [].slice.call(document.querySelectorAll("#flts canvas[data-f], #faixa canvas[data-f]"));
    (function lote() {
      if (vez !== PF_VEZ) return; var t0 = performance.now();
      while (fila.length && performance.now() - t0 < 12) { var c = fila.shift(); if (!c.isConnected) continue;
        c.width = c.height = s; var x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(mini, (mini.width - s) / 2, (mini.height - s) / 2, s, s, 0, 0, s, s);
        var flt = FILTROS[c.dataset.f], a = {}; AJ.forEach(function (q) { a[q[0]] = (flt.p[q[0]] || 0); }); a.split = flt.split || null;
        aplicarPixels(x, s, s, a); }
      if (fila.length) requestAnimationFrame(lote);
    })();
  }

  /* ---------- ações dos controles ---------- */
  var TOL_LOGO = 40;
  function fotoAtual() { return FOTOS[ATUAL]; }
  var ACOES = {
    escopo: function (v) { ESCOPO = v; painel(); },
    escopoGira: function () { var l = (FOTOS.length > 1 ? ["todas", "esta"] : ["esta"]).concat(camAjuste() ? ["cam"] : []); ESCOPO = l[(l.indexOf(ESCOPO) + 1) % l.length]; painel(); toast(ESCOPO === "cam" ? "Ajustando a camada" : ESCOPO === "esta" ? "Ajustando só esta foto" : "Ajustando todas as fotos"); },
    formato: function (v) { G.formato = v; G.car.n = 0; FOTOS.forEach(function (f) { f.cx = f.cy = 0; }); painel(); },
    encaixe: function (v) { G.encaixe = v; painel(); },
    encaixeCor: function (v) { G.encaixeCor = v; },
    girar: function () { var f = fotoAtual(); f.rot = (f.rot + 90) % 360; f.cx = f.cy = 0; },
    espelhar: function () { var f = fotoAtual(); f.esp = !f.esp; },
    maisFotos: function () { $("arquivos").click(); },
    opcoesFoto: function () { opcoesFoto(ATUAL); },
    aRosto: function (v) { iaNoRosto(v); },
    aAdd: function (v) { var f = fotoAtual(), n = (f.adesivos || []).length, a = { id: uid("ad"), e: v, cx: 0.5 + ((n % 3) - 1) * 0.15, cy: 0.35 + Math.floor(n / 3) % 3 * 0.15, tam: 16, rot: 0, op: 100, sombra: true };
      f.adesivos = (f.adesivos || []).concat([a]); ADS = a.id; painel(); },
    aSelo: function (v) { var x = SELOS[+v], f = fotoAtual(), a = { id: uid("ad"), selo: x[0], cor: x[1], tx: x[2], cx: 0.25, cy: 0.12, tam: 10, rot: 0, op: 100 }; f.adesivos = (f.adesivos || []).concat([a]); ADS = a.id; painel(); },
    aTam: function (v) { var a = adsSel(); if (a) a.tam = +v; }, aRot: function (v) { var a = adsSel(); if (a) a.rot = +v; }, aOp: function (v) { var a = adsSel(); if (a) a.op = +v; },
    aEsp: function () { var a = adsSel(); if (a) a.esp = !a.esp; }, aSombra: function () { var a = adsSel(); if (a) a.sombra = !a.sombra; painel(); },
    aDup: function () { var a = adsSel(); if (!a) return; var c = clone(a); c.id = uid("ad"); c.cx = lim(c.cx + 0.06, 0, 1); c.cy = lim(c.cy + 0.06, 0, 1); fotoAtual().adesivos.push(c); ADS = c.id; painel(); },
    aFrente: function () { var a = adsSel(); if (!a) return; pontaCamada("a:" + a.id, true); painel(); },
    aTodas: function () { var a = adsSel(); if (!a) return; FOTOS.forEach(function (o) { if (o === fotoAtual()) return; var c = clone(a); c.id = uid("ad"); o.adesivos = (o.adesivos || []).concat([c]); }); toast("Adesivo colocado em todas as fotos"); },
    aAlt: function (v) { var a = adsSel(); if (a) a.alt = +v; }, aCor: function (v) { var a = adsSel(); if (a) a.cor = v; }, aVazado: function () { var a = adsSel(); if (a) { a.vazado = !a.vazado; painel(); } },
    aMix: function (v) { var a = adsSel(); if (a) a.mix = v; },
    /* 22/12 (dono: "ela não seleciona a que está selecionada para ajustar e reposicionar"): escolher na lista escolhe NA FOTO também (contorno, alças e dedo) e, no celular, abre os controles dela */
    camSel: function (v) { PINTA = null; var cel = !matchMedia("(min-width:900px)").matches; if (v === "foto") { SEL = CAM = "foto"; ADS = null; if (cel && !/^(foto|estafoto|ajustes|filtros|mascara|recorte)$/.test(ABA)) irAba("foto"); else { if (cel) abrirPainelCamadas(false); painel(); } agendar(); return; }
      SEL = v; if (v === "logo") { CAM = null; irAba("logo"); return; } if (v.indexOf("t:") === 0) { CAM = null; TXT = v.slice(2); irAba("texto"); return; }
      CAM = v; ADS = v.slice(2); FX_EM = "cam"; if (cel && !/^(ajustes|efeitos|mascara|recorte)$/.test(ABA)) irAba("camadas"); else { if (cel) abrirPainelCamadas(false); painel(); } agendar(); },
    camTrava: function (v) { var f = fotoAtual(); f.travados = f.travados || {}; if (f.travados[v]) delete f.travados[v]; else f.travados[v] = 1;
      toast(f.travados[v] ? "🔒 Trancada: não mexe mais até destrancar" : "🔓 Destrancada"); painel(); agendar(true); gravarHist(); },
    camVer: function (v) { var f = fotoAtual(); f.ocultos = f.ocultos || {}; if (f.ocultos[v]) delete f.ocultos[v]; else f.ocultos[v] = 1; painel(); },
    camCima: function (v) { moverCamada(v, 1); painel(); }, camBaixo: function (v) { moverCamada(v, -1); painel(); avisaAtras(v); },
    /* 22/11 (dono: "camadas não acrescenta a foto"): no iPhone um <input type=file> SOLTO (fora da página) abre a galeria mas não avisa
       a escolha (change não dispara). O seletor fica DENTRO do editor, escondido, e só sai depois que a foto entrou. */
    camImg: function () { var velho = document.getElementById("camArq"); if (velho) velho.remove();
      var inp = document.createElement("input"); inp.type = "file"; inp.id = "camArq"; inp.accept = "image/*,.heic,.heif"; inp.setAttribute("aria-hidden", "true");
      inp.style.cssText = "position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0"; ($("ed") || document.body).appendChild(inp);
      inp.addEventListener("change", async function () { var a = inp.files && inp.files[0]; if (a) { toast("Pondo a imagem…"); var r = await addImagemCamada(a); if (r) toast("✓ Imagem na camada"); } setTimeout(function () { inp.remove(); }, 0); });
      inp.click(); },
    camTxt: function () { ACOES.novoTxt(); irAba("texto"); }, camAds: function () { irAba("adesivos"); },
    camForma: function (v) { var f = fotoAtual(), cor = (KIT.cores && KIT.cores[0]) || "#FFB547", a = { id: uid("ad"), forma: v, cor: cor, cx: 0.5, cy: 0.5, tam: v === "linha" ? 60 : 30, alt: v === "linha" ? 3 : 100, rot: 0, op: 100 }; f.adesivos = (f.adesivos || []).concat([a]); ADS = a.id; CAM = "a:" + a.id; painel(); },
    mForma: function (v) { var m = mascAlvo(); if (m) { m.forma = v; ["cx", "cy", "w", "h", "rot", "pts", "caixa", "modo"].forEach(function (k) { delete m[k]; }); painel(); } }, mInv: function () { var m = mascAlvo(); if (m) { m.inv = !m.inv; painel(); } },
    mZerar: function () { var f = fotoAtual(); PINTA = null; if (CAM === "foto") f.masc = null; else { var a = adsSel(); if (a) delete a.masc; } painel(); },
    mPinta: function () { if (PINTA) PINTA = null; else if (mascAlvo()) PINTA = { alvo: CAM, modo: "apaga", r: 6 }; painel(); },
    mModo: function (v) { if (PINTA) { PINTA.modo = v; painel(); } }, mR: function (v) { if (PINTA) PINTA.r = +v; },
    mDesfaz: function () { var m = mascAlvo(); if (m && m.tracos && m.tracos.length) m.tracos = m.tracos.slice(0, -1); },
    mLimpa: function () { var m = mascAlvo(); if (m) m.tracos = []; painel(); },
    mFundo: function (v) { var f = fotoAtual(); if (f.masc) { f.masc.fundo = v; painel(); } },
    aDel: function () { var f = fotoAtual(); PINTA = null; CAM = null; f.adesivos = (f.adesivos || []).filter(function (x) { return x.id !== ADS; }); ADS = null; painel(); },
    overlay: function (v) { G.overlay = v; painel(); }, ovForca: function (v) { G.overlayForca = +v; },
    zerarTudo: function () { if (!confirm("Voltar tudo ao começo (formato, ajustes, textos, logo e borda)? Suas logos e padrões continuam guardados.")) return; var S = G.saida; G = normalizar({}); G.saida = S; TXT = null; FOTOS.forEach(function (f) { Object.assign(f, { rot: 0, incl: 0, esp: false, cx: 0, cy: 0, zoom: 100, aj: {}, filtro: null, ia: IA0() }); }); painel(); },
    recIni: function () { var f = fotoAtual(); G.formato = "original"; G.car.n = 0; CORTANDO = f.rec ? clone(f.rec) : { x: 0, y: 0, w: 1, h: 1 }; painel(); agendar(); },
    recOk: function () { var f = fotoAtual(), r = CORTANDO; CORTANDO = null; if (r) f.rec = r.w > 0.995 && r.h > 0.995 ? null : r; painel(); agendar(); gravarHist(); },
    recCancel: function () { CORTANDO = null; painel(); agendar(); },
    recTudo: function () { CORTANDO = { x: 0, y: 0, w: 1, h: 1 }; caixaMostrar(); },
    recZerar: function () { var f = fotoAtual(); f.rec = null; CORTANDO = null; painel(); agendar(); gravarHist(); },
    iniFmt: async function (v) { (KIT.inicio = KIT.inicio || {}).formato = v; await gravarKit(); painel(); toast(v ? "Fotos novas abrem em " + v + "." : "Fotos novas abrem no formato original."); },
    iniPre: async function (v) { (KIT.inicio = KIT.inicio || {}).preset = v; await gravarKit(); painel(); toast(v ? "Esse preset entra sozinho ao abrir fotos." : "Nenhum preset ao abrir."); },
    iniLogo: async function (v) { (KIT.inicio = KIT.inicio || {}).logo = v === "1"; await gravarKit(); if (v === "1" && KIT.logos.length) G.logo.on = true; painel(); agendar(); toast(v === "1" ? (KIT.logos.length ? "Logo da marca em toda foto." : "Cadastre um logo em MINHA MARCA.") : "Logo automático desligado."); },
    centro: function () { var f = fotoAtual(); f.cx = f.cy = 0; f.zoom = 100; f.incl = 0; painel(); },
    corteTodas: function () { var f = fotoAtual(); FOTOS.forEach(function (o) { if (o !== f && o.rot === f.rot) { o.cx = f.cx; o.cy = f.cy; o.zoom = f.zoom; o.incl = f.incl; o.rec = f.rec ? clone(f.rec) : null; } }); toast("Corte copiado para as outras fotos (mesma orientação)."); },
    zoom: function (v) { fotoAtual().zoom = +v; },
    incl: function (v) { fotoAtual().incl = +v; },
    auto1: function () { var ca = ESCOPO === "cam" && camAjuste(); if (ca && CAM_IMG[ca.img]) { ca.aj = autoDe({ prev: CAM_IMG[ca.img] }); delete ca.aj._cor; painel(); toast("✦ AUTO aplicado na camada"); return; } if (ESCOPO === "cam") ESCOPO = "esta"; var f = fotoAtual(), cx0 = f.aj._cor; f.aj = autoDe(f); if (cx0) f.aj._cor = cx0; ESCOPO = "esta"; painel(); toast("✦ AUTO aplicado nesta foto (desfazer: ↶)"); },
    autoTodas: function () { FOTOS.forEach(function (f) { var cx0 = f.aj._cor; f.aj = autoDe(f); if (cx0) f.aj._cor = cx0; }); painel(); toast("✦ AUTO aplicado em " + FOTOS.length + " foto(s)"); },
    zerarAj: function () { var ca = ESCOPO === "cam" && camAjuste(); if (ca) ca.aj = {}; else if (ESCOPO === "esta") fotoAtual().aj = {}; else G.aj = {}; painel(); },
    limparFoto: function () { fotoAtual().aj = {}; painel(); },
    filtro: function (v) { if (ESCOPO === "esta") fotoAtual().filtro = v; else { G.filtro = v; FOTOS.forEach(function (f) { f.filtro = null; }); } document.querySelectorAll("#flts .flt, #faixa .flt").forEach(function (b) { b.classList.toggle("on", (b.dataset.v || b.dataset.fx) === v); }); },
    intens: function (v) { G.intens = +v; },
    evento: function (v) { G.vars.evento = v; var n = $("ctrl").querySelector(".c-nota b"); if (n && ABA === "salvar") n.textContent = nomeArquivo(ATUAL, ""); },
    novoTxt: function (v) {
      var cor = (KIT.cores && KIT.cores[2]) || "#ffffff", t = { id: uid("t"), txt: v || "Seu texto", fonte: G.textos.length ? "Inter" : "Montserrat", tam: v ? 4.5 : 7, cor: "#ffffff", fundo: "", estilo: "sombra", cx: 0.5, cy: G.textos.length % 2 ? 0.14 : 0.86 };
      if (v === "Foto: {@}") { t.tam = 3; t.cx = 0.03; t.cy = 0.97; t.estilo = "simples"; }
      void cor; G.textos.push(t); TXT = t.id; carregarFonte(t.fonte); painel();
      if (!v) setTimeout(function () { var ta = $("ctrl").querySelector('textarea[data-k="txt"]'); if (ta) { ta.focus(); ta.select(); } }, 30);
    },
    selTxt: function (v) { TXT = v; painel(); },
    txt: function (v) { var t = txtSel(); if (t) t.txt = v; },
    fonte: function (v) { var t = txtSel(); if (t) { t.fonte = v; carregarFonte(v); } painel(); },
    ttam: function (v) { var t = txtSel(); if (t) t.tam = +v; },
    testilo: function (v) { var t = txtSel(); if (t) t.estilo = v; painel(); },
    tcor: function (v) { var t = txtSel(); if (t) t.cor = v; },
    tfundo: function (v) { var t = txtSel(); if (t) t.fundo = v; },
    tpos: function (v) { var t = txtSel(), p = POS9.filter(function (q) { return q[0] === v; })[0]; if (t && p) { t.cx = 0.04 + p[1] * 0.92; t.cy = 0.05 + p[2] * 0.9; } },
    apagaTxt: function () { G.textos = G.textos.filter(function (t) { return t.id !== TXT; }); TXT = G.textos.length ? G.textos[G.textos.length - 1].id : null; painel(); },
    logoOn: function () { if (!KIT.logos.length) { $("arqImg").dataset.para = "logo"; $("arqImg").click(); return; } G.logo.on = !G.logo.on; painel(); },
    marca: function () { abrirMarca(); },
    logoSel: function (v) { if (G.logo.id === v && G.logo.on) { opcoesItemMarca("logo", v); return; } G.logo.id = v; G.logo.on = true; painel(); },
    addLogo: function () { $("arqImg").dataset.para = "logo"; $("arqImg").click(); },
    tirarFundoLogo: function (v) { tirarFundoLogo(v === "tudo"); },
    tolLogo: function (v) { TOL_LOGO = +v; },
    logoCor: function (v) { G.logo.cor = v; },
    logoTam: function (v) { G.logo.tam = +v; }, logoOp: function (v) { G.logo.op = +v; }, logoMar: function (v) { G.logo.mar = +v; },
    logoPos: function (v) { G.logo.pos = v; G.logo.x = G.logo.y = null; G.logo.on = true; painel(); },
    bEst: function (v) { G.borda.est = v; if (v !== "nenhuma" && !G.borda.esp) G.borda.esp = 4; if (TEMAS[v] && G.borda.esp < 6) G.borda.esp = 7; painel(); },
    bEsp: function (v) { G.borda.esp = +v; }, bRaio: function (v) { G.borda.raio = +v; },
    bCor: function (v) { G.borda.cor = v; }, bCor2: function (v) { G.borda.cor2 = v; }, bTxt: function (v) { G.borda.txt = v; },
    mold: function (v) { if (v && G.borda.png === v) { opcoesItemMarca("moldura", v); return; } G.borda.png = v; painel(); },
    addMold: function () { $("arqImg").dataset.para = "moldura"; $("arqImg").click(); },
    bordaSalva: function (v) { var b = KIT.bordas.filter(function (x) { return x.id === v; })[0]; if (b) { G.borda = Object.assign(clone(PADRAO.borda), clone(b.borda)); painel(); toast("Borda “" + b.nome + "” aplicada"); } },
    salvarBorda: async function () { var n = prompt("Nome desta borda:", "Minha borda " + (KIT.bordas.length + 1)); if (!n) return; KIT.bordas.push({ id: uid("bd"), nome: n.slice(0, 40), borda: clone(G.borda) }); await gravarKit(); painel(); toast("✓ Borda guardada em MINHA MARCA"); },
    recortar: function (v) { recortar(v === "todas"); },
    iaAnalisar: function (v) { iaAnalisar(v === "todas"); },
    iaPedido: function (v) { IA_PEDIDO = v; },
    iaSug: function (v) { IA_PEDIDO = IA_PEDIDO.trim() ? IA_PEDIDO.trim().replace(/[,.]$/, "") + ", " + v : v; var t = $("ctrl").querySelector('textarea[data-k="iaPedido"]'); if (t) t.value = IA_PEDIDO; },
    iaCriar: function () { iaCriar(); },
    iaCab: function (v) { fotoAtual().ia.cab = v; painelSe(); }, iaCabF: function (v) { fotoAtual().ia.cabF = +v; },
    iaRoupa: function (v) { fotoAtual().ia.roupa = v; painelSe(); }, iaRoupaF: function (v) { fotoAtual().ia.roupaF = +v; },
    iaPele: function (v) { fotoAtual().ia.pele = +v; },
    iaFundo: function (v) { fotoAtual().ia.fundo = v; painel(); }, iaFundoF: function (v) { fotoAtual().ia.fundoF = +v; },
    iaZerar: function () { fotoAtual().ia = IA0(); painel(); },
    iaTodas: function () { var ia = fotoAtual().ia; FOTOS.forEach(function (o) { o.ia = clone(ia); }); iaAnalisar(true); toast("Retoque copiado para todas as fotos"); },
    fundoModo: function (v) { if (v === "imagem") return escolherFundo(); fotoAtual().fundo.modo = v; if (v === "transparente" && fotoAtual().mask && G.saida.fmt !== "png") { G.saida.fmt = "png"; toast("Arquivo trocado para PNG (guarda a transparência)."); } painel(); },
    fundoCor: function (v) { fotoAtual().fundo.cor = v; }, fundoBlur: function (v) { fotoAtual().fundo.blur = +v; },
    fundoTodas: function () { var fu = fotoAtual().fundo, sem = 0; FOTOS.forEach(function (f) { f.fundo = clone(fu); if (!f.mask) sem++; }); toast(sem ? "Fundo copiado. " + sem + " foto(s) ainda sem recorte — use ✂ DE TODAS." : "Fundo copiado para todas."); },
    semRecorte: function () { var f = fotoAtual(); f.mask = null; if (!(REC && REC.ativo(f.ck))) f.fundo.modo = "nenhum"; painel(); },
    /* ---- 22/12 MÁSCARA e RECORTE POR COR ---- */
    mkAbre: function () { PINTA = null; irAba("mascara"); },
    mkAlvo: function (v) { CAM = v === "foto" ? "foto" : v; ADS = v === "foto" ? null : v.slice(2); SEL = null; AJM = false; DESENHA = null; painel(); },
    mkForma: function (v) { var al = alvoR(); if (!al) return; if (v === "nenhuma") { ACOES.mkTirar(); return; }
      var m = mascNova(al, v); if (v === "livre") { m.forma = "livre"; delete m.pts; DESENHA = []; } else { m.forma = v; delete m.pts; DESENHA = null; } AJM = true; painel(); },
    mkMeia: function (v) { var al = alvoR(); if (!al) return; var m = mascNova(al, "linha"); m.forma = "linha"; m.cx = m.cy = 50; m.rot = +v; delete m.pts; DESENHA = null; AJM = true; painel(); },
    mkModo: function (v) { var al = alvoR(); if (al && al.o.masc) { al.o.masc.modo = v; if (v === "desfocar" && al.o.masc.forca == null) al.o.masc.forca = 50; painel(); } },
    mkInv: function () { var al = alvoR(); if (al && al.o.masc) { al.o.masc.inv = !al.o.masc.inv; painel(); } },
    mkAj: function () { AJM = !AJM; DESENHA = null; painel(); }, mkRed: function () { var al = alvoR(); if (al && al.o.masc) { delete al.o.masc.pts; DESENHA = []; AJM = true; painel(); } },
    mkTirar: function () { var al = alvoR(); AJM = false; DESENHA = null; if (al) al.o.masc = null; painel(); },
    ckPega: function (v) { PEGACOR = PEGACOR ? "" : v || "nova"; painel(); },
    ckAuto: function () { var al = alvoR(); if (!al) return; var s = REC.sugerir(al.img); if (!s) { PEGACOR = "nova"; painel(); toast("Fundo sem uma cor só. Toque na cor que vai sair."); return; } ligarCk(al, s.cor, null, s.int); toast("Cor do fundo achada. Se sobrar ou faltar, mexa na Intensidade."); },
    ckCor: function (v) { var al = alvoR(); if (!al) return; if (REC.ativo(al.o.ck)) { al.o.ck.cores[0] = v; al.o.ck.pts = null; painelSe(); } else { ligarCk(al, v, null, null, true); } }, ckMais: function () { PEGACOR = PEGACOR === "mais" ? "" : "mais"; painel(); },
    ckTira: function (v) { var al = alvoR(), c = al && al.o.ck; if (!c) return; c.cores.splice(+v, 1); if (c.pts) c.pts = c.pts.length > +v ? c.pts.filter(function (x, i) { return i !== +v; }) : c.pts; if (!c.cores.length) ACOES.ckZera(); else painel(); },
    ckJunto: function (v) { var al = alvoR(); if (al && al.o.ck) { al.o.ck.junto = v === "1"; painel(); } },
    ckZera: function () { var al = alvoR(); PEGACOR = ""; if (!al) return; al.o.ck = null; if (al.foto && !al.o.mask) al.o.fundo.modo = "nenhum"; painel(); },
    ckTodas: function () { var f = fotoAtual(); FOTOS.forEach(function (o) { if (o !== f) { o.ck = clone(f.ck); if (o.ck) delete o.ck.pts; o.fundo = clone(f.fundo); } }); toast("Recorte e fundo copiados para as " + FOTOS.length + " fotos."); },
    recCam: function () { pngCamada(); }, recPng: function () { pngBaixar(); },
    sNome: function (v) { G.saida.nome = v; var n = $("ctrl").querySelector(".c-nota b"); if (n) n.textContent = nomeArquivo(ATUAL, ""); },
    sTam: function (v) { G.saida.tam = v; painel(); }, sFmt: function (v) { G.saida.fmt = v; painel(); }, sQual: function (v) { G.saida.qual = +v; },
    car: function (v) { G.car.n = +v; FOTOS.forEach(function (f) { f.cx = f.cy = 0; }); painel(); },
    carParte: function (v) { G.car.parte = v; },
    baixarUma: function () { exportar("uma"); }, linha: function () { exportar("linha"); }, baixarTodas: function () { exportar("zip"); }, compartilhar: function () { exportar("share"); }, pacote: function () { exportar("pacote"); },
    prApaga: function () { PR_APAGA = !PR_APAGA; painel(); },
    padrao: function (v) { PR_USO = v; var p = KIT.padroes.filter(function (x) { return x.id === v; })[0]; if (!p) return; var S = G.saida, ev = G.vars; G = normalizar(p.g); G.saida = S; G.vars = ev; TXT = null; G.textos.forEach(function (t) { carregarFonte(t.fonte); });
      if (p.f) { (ESCOPO === "todas" ? FOTOS : [FOTOS[ATUAL]]).forEach(function (f) { if (!f) return; f.aj = clone(p.f.aj || {}); f.filtro = p.f.filtro == null ? null : p.f.filtro; f.fundo = clone(p.f.fundo || f.fundo);
        f.adesivos = clone(p.f.adesivos || []); f.ordem = clone(p.f.ordem || []); f.ocultos = clone(p.f.ocultos || {}); f.masc = clone(p.f.masc || null); f.grupos = clone(p.f.grupos || []); f.grupoDe = clone(p.f.grupoDe || {}); f.efs = clone(p.f.efs || []); }); ADS = null; }
      painel(); toast("✓ Preset “" + p.nome + "” aplicado"); },
    salvarPadrao: async function () { var n = prompt("Nome do preset:", "Preset " + (KIT.padroes.length + 1)); if (!n) return; n = n.trim().slice(0, 40); if (!n) return;
      var g = clone(G); delete g.saida; delete g.vars; var f = FOTOS[ATUAL];
      var fl = f ? { aj: clone(f.aj || {}), filtro: f.filtro, fundo: clone(f.fundo), adesivos: clone(f.adesivos || []), ordem: clone(f.ordem || []), ocultos: clone(f.ocultos || {}), masc: clone(f.masc || null), grupos: clone(f.grupos || []), grupoDe: clone(f.grupoDe || {}), efs: clone(f.efs || []) } : null;
      KIT.padroes = KIT.padroes.filter(function (p) { return p.nome !== n; }); KIT.padroes.push({ id: uid("pd"), nome: n, g: g, f: fl }); if (await gravarKit()) { painel(); toast("✓ Preset “" + n + "” salvo"); } },
    padraoDel: async function (v) { var p = KIT.padroes.filter(function (x) { return x.id === v; })[0]; if (!p || !confirm("Apagar o preset “" + p.nome + "”?")) return; KIT.padroes = KIT.padroes.filter(function (x) { return x.id !== v; }); await gravarKit(); painel(); toast("Preset apagado"); },
    fLW: function (v) { G.livre.w = v; livreNota("fL", G.livre); }, fLH: function (v) { G.livre.h = v; livreNota("fL", G.livre); }, fLDpi: function (v) { G.livre.dpi = +v || 300; livreNota("fL", G.livre); },
    fLUn: function (v) { G.livre.un = v; if (v === "px" && !(+G.livre.w > 50)) { G.livre.w = "1080"; G.livre.h = "1350"; } painel(); },
    sLW: function (v) { G.saida.livre.w = v; livreNota("sL", G.saida.livre); }, sLH: function (v) { G.saida.livre.h = v; livreNota("sL", G.saida.livre); }, sLDpi: function (v) { G.saida.livre.dpi = +v || 300; livreNota("sL", G.saida.livre); },
    sLUn: function (v) { G.saida.livre.un = v; painel(); },
    removerAtributos: function () { removerAtributos(); },
    fxEm: function (v) { FX_EM = v; painel(); },
    fxAdd: function (v) { var A = fxAlvo(), i = A.efs.map(function (e) { return e.t; }).indexOf(v); if (i >= 0) A.efs.splice(i, 1); else A.efs.push({ t: v, f: 60 }); painel(); },
    fxAuto: function (v) { var z = window.BWFotoFx && BWFotoFx.AUTO[+v]; if (!z) return; var A = fxAlvo(); A.efs.length = 0; z[1].forEach(function (e) { A.efs.push({ t: e[0], f: e[1] }); }); painel(); toast("✨ " + z[0].replace(/^\S+\s/, "")); },
    fxSorte: function () { var L = window.BWFotoFx ? BWFotoFx.LISTA : [], A = fxAlvo(), n = 1 + Math.floor(Math.random() * 2), us = {}; A.efs.length = 0;
      while (A.efs.length < n && L.length) { var z = L[Math.floor(Math.random() * L.length)]; if (us[z.g]) continue; us[z.g] = 1; A.efs.push({ t: z.id, f: 35 + Math.round(Math.random() * 45) }); } painel(); },
    fxLimpar: function () { fxAlvo().efs.length = 0; painel(); },
    fxTira: function (v) { fxAlvo().efs.splice(+v, 1); painel(); },
    fxDes: function (v) { var e = fxAlvo().efs[+v]; if (e) { e.des = !e.des; painel(); } },
    fxSobe: function (v) { var L = fxAlvo().efs, i = +v; if (i > 0) { L.splice(i - 1, 0, L.splice(i, 1)[0]); painel(); } },
    camPainel: function () { abrirPainelCamadas(true); },
    grpAbre: function (v) { var f = fotoAtual(), g = (f.grupos || []).filter(function (x) { return x.id === v; })[0]; if (g) { g.aberto = g.aberto === false; desenharCamadas(); } },
    grpSel: function (v) { GSEL = v; CAM = null; desenharCamadas(); },
    grpNova: function () { var f = fotoAtual(); if (!f) return; f.grupos = f.grupos || []; var g = { id: uid("gr"), nome: "Pasta " + (f.grupos.length + 1), aberto: true }; f.grupos.push(g);
      var top = arvore(f); tirarDaArvore(top, "g:" + g.id); top.unshift({ tipo: "g", id: g.id, g: g, kids: [] }); gravarArvore(f, top); GSEL = g.id; desenharCamadas(); toast("📁 Pasta criada — arraste camadas para dentro"); },
    grpAgrupar: function () { var f = fotoAtual(); if (!f || !CAM || CAM === "foto") return; f.grupos = f.grupos || []; var g = { id: uid("gr"), nome: "Pasta " + (f.grupos.length + 1), aberto: true }; f.grupos.push(g);
      var top = arvore(f), pos = -1; top.forEach(function (x, i) { if ((x.tipo === "i" && x.k === CAM) || (x.tipo === "g" && x.kids.indexOf(CAM) >= 0)) pos = i; });
      tirarDaArvore(top, "g:" + g.id); tirarDaArvore(top, CAM); top.splice(Math.max(0, pos), 0, { tipo: "g", id: g.id, g: g, kids: [CAM] }); gravarArvore(f, top); GSEL = g.id; desenharCamadas(); },
    grpTirar: function () { var f = fotoAtual(), gid = (f.grupoDe || {})[CAM]; if (!gid) return; soltarCamada(CAM, "g:" + gid, "acima"); desenharCamadas(); },
    grpRenomear: function () { var f = fotoAtual(), g = (f.grupos || []).filter(function (x) { return x.id === GSEL; })[0]; if (!g) return; var n = prompt("Nome da pasta:", g.nome); if (n && n.trim()) { g.nome = n.trim().slice(0, 30); desenharCamadas(); gravarHist(); } },
    grpDesagrupar: function () { var f = fotoAtual(), top = arvore(f), i = -1; top.forEach(function (x, j) { if (x.tipo === "g" && x.id === GSEL) i = j; }); if (i < 0) return;
      var kids = top[i].kids.map(function (k) { return { tipo: "i", k: k }; }); top.splice.apply(top, [i, 1].concat(kids)); f.grupos = f.grupos.filter(function (g) { return g.id !== GSEL; });
      if (f.ocultos) delete f.ocultos["g:" + GSEL]; if (f.travados) delete f.travados["g:" + GSEL]; gravarArvore(f, top); GSEL = null; desenharCamadas(); },
    grpApagar: function () { var f = fotoAtual(), top = arvore(f), no = top.filter(function (x) { return x.tipo === "g" && x.id === GSEL; })[0]; if (!no) return;
      if (no.kids.length && !confirm("Apagar a pasta “" + no.g.nome + "” e as " + no.kids.length + " camada(s) de dentro?")) return;
      no.kids.forEach(function (k) { apagarCamada(f, k); }); tirarDaArvore(top, "g:" + GSEL); f.grupos = f.grupos.filter(function (g) { return g.id !== GSEL; }); gravarArvore(f, top); GSEL = null; CAM = null; ADS = null; painel(); },
  };
  var tPainel = 0;
  function painelSe() { clearTimeout(tPainel); tPainel = setTimeout(function () { var a = document.activeElement; if (!(a && a.type === "color")) painel(); }, 60); }
  /* 28/11 (dono: "rotação, virar verticalmente como espelho, girar 90/180 e rotação livre com os dedos"): bloco comum BWGirar.
     Foto: o giro guardado em rot (múltiplo de 90, decide a orientação) + incl (o resto, −45…45); ev = virar de cabeça para baixo. */
  function giroFoto(f) { return { r: BWGirar.norm((f.rot || 0) + (f.incl || 0)), h: !!f.esp, v: !!f.ev }; }
  function porGiroFoto(f, v) { var r = BWGirar.norm(v.r), q = Math.round(r / 90) * 90; f.rot = ((q % 360) + 360) % 360; f.incl = Math.round((r - q) * 10) / 10; f.esp = !!v.h; f.ev = !!v.v; }
  function giroCam(a) { return { r: a.rot || 0, h: !!a.esp, v: !!a.ev }; }
  if (window.BWGirar) {
    BWGirar.ao("fotoBase", { ler: function () { var f = fotoAtual(); return f ? giroFoto(f) : null; }, mudar: function (v, passo) { var f = fotoAtual(); if (!f || trancada(f, "foto")) return; porGiroFoto(f, v); sincSlider("incl", f.incl); agendar(!passo); if (passo) gravarHist(); }, fim: function () { agendar(); gravarHist(); } });
    BWGirar.ao("fotoCam", { ler: function () { var a = adsSel(); return a ? giroCam(a) : null; }, mudar: function (v, passo) { var a = adsSel(); if (!a) return; a.rot = Math.round(v.r); a.esp = !!v.h; a.ev = !!v.v; agendar(!passo); if (passo) gravarHist(); }, fim: function () { agendar(); gravarHist(); } });
  }
  function adsSel() { var f = fotoAtual(); return f && (f.adesivos || []).filter(function (x) { return x.id === ADS; })[0]; }
  function txtSel() { return G.textos.filter(function (t) { return t.id === TXT; })[0]; }
  function aplicarAcao(el, ehInput) {
    var k = el.dataset.k; if (!k) return;
    var v = el.dataset.v != null ? el.dataset.v : el.value;
    if (k.indexOf("fx:") === 0 || k.indexOf("fxC1:") === 0 || k.indexOf("fxC2:") === 0) {
      var ef = fxAlvo().efs[+k.split(":")[1]]; if (ef) { if (k.indexOf("fx:") === 0) ef.f = +v; else ef[k.indexOf("fxC1") === 0 ? "c1" : "c2"] = v; }
      if (el.type === "range") { var o2 = el.nextElementSibling; if (o2) o2.textContent = v + "%"; } agendar(ehInput); return;
    } else if (k.indexOf("mk:") === 0 || k.indexOf("ck:") === 0) { var alR = alvoR(), oR = alR && (k[0] === "m" ? alR.o.masc : alR.o.ck); if (oR) oR[k.slice(3)] = +v; if (el.type === "range") { var o1 = el.nextElementSibling; if (o1) o1.textContent = v + (el.dataset.suf || ""); } if (k[0] === "m") mascDesenhar(); agendar(ehInput); return;
    } else if (k.indexOf("rt:") === 0) { if (window.BWFotoRetoque) BWFotoRetoque.definir(fotoAtual(), k.slice(3), v); if (el.type === "range") { var o3 = el.nextElementSibling; if (o3) o3.textContent = v + "%"; } agendar(ehInput); return;
    } else if (k.indexOf("rt") === 0 && window.BWFotoRetoque && BWFotoRetoque.ACOES[k]) { if (BWFotoRetoque.ACOES[k](v, fotoAtual(), { fotos: function () { return FOTOS; }, aviso: function (t, e) { toast(t, e); } }) === "painel") painel(); agendar(false); return;
    } else if (k.indexOf("lq:") === 0) { if (window.BWFotoLocal) BWFotoLocal.definirLiq(k.slice(3), v); if (el.type === "range") { var o4 = el.nextElementSibling; if (o4) o4.textContent = v + "%"; } return;
    } else if (k.indexOf("lc:") === 0) { if (window.BWFotoLocal) BWFotoLocal.definir(fotoAtual(), k.slice(3), v); if (el.type === "range") { var o5 = el.nextElementSibling; if (o5) o5.textContent = v + (el.min < 0 ? "" : "%"); } else painel(); agendar(ehInput); return;
    } else if ((k.indexOf("lq") === 0 || k.indexOf("lc") === 0) && window.BWFotoLocal && BWFotoLocal.ACOES[k]) { if (BWFotoLocal.ACOES[k](v, fotoAtual(), {}) === "painel") painel(); agendar(false); gravarHist(); return;
    } else if (k.indexOf("cx:") === 0) { if (window.BWFotoCor) BWFotoCor.definir(fotoAtual(), k.slice(3), v);
    } else if (k.indexOf("aj:") === 0) {
      var c = k.slice(3), f = fotoAtual();
      var ca = ESCOPO === "cam" && camAjuste(); if (ca) { ca.aj = ca.aj || {}; ca.aj[c] = +v; if (!ca.aj[c]) delete ca.aj[c]; } else if (ESCOPO === "esta") f.aj[c] = +v - (G.aj[c] || 0); else G.aj[c] = +v;
      if (!f.aj[c]) delete f.aj[c];
    } else if (k.indexOf("rw") === 0) { rawAcao(k, v); if (el.type === "range") { var o6 = el.nextElementSibling; if (o6) o6.textContent = (+v > 0 ? "+" : "") + v; } return;
    } else if (k.indexOf("cx") === 0 && window.BWFotoCor && BWFotoCor.ACOES[k]) { if (BWFotoCor.ACOES[k](v, fotoAtual(), { fotos: function () { return FOTOS; }, aviso: function (t, e) { toast(t, e); } }) === "painel") painel(); agendar(false); return;
    } else if (ACOES[k]) ACOES[k](v);
    else return;
    if (el.type === "range") { var o = el.nextElementSibling; if (o) o.textContent = v + (el.dataset.suf || ""); el.parentNode.classList.toggle("mexido", +v !== 0 && +el.min < 0); }
    if (el.classList.contains("chip") && el.parentNode && !/^(girar|espelhar|centro|corteTodas|auto1|autoTodas|zerarAj|novoTxt|apagaTxt|baixar|compart|pacote|salvar|recortar|fundoTodas|semRecorte|tirarFundoLogo|marca|limparFoto|addLogo|addMold|maisFotos|zerarTudo|opcoesFoto|aRosto|aAdd|aSelo|aEsp|aSombra|aDup|aFrente|aTodas|aDel|aVazado|cam|mInv|mZerar|mPinta|mDesfaz|mLimpa|mk|ck|rec|iaAnalisar|iaTodas|iaZerar|iaSug|iaCriar)/.test(k)) {
      el.parentNode.querySelectorAll('.chip[data-k="' + k + '"]').forEach(function (b) { b.classList.toggle("on", b === el); });
    }
    if (el.parentNode && el.parentNode.classList.contains("cores")) el.parentNode.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b === el); });
    if (/^(baixar|compart|pacote|marca|addLogo|addMold|salvarPadrao|padraoDel|prApaga|iniFmt|iniPre|iniLogo|salvarBorda|recortar|tirarFundoLogo|iaAnalisar|iaPedido|iaSug|iaCriar)/.test(k)) return;
    agendar(ehInput);
  }
  $("ctrl").addEventListener("click", function (ev) { var el = ev.target.closest("button[data-k]"); if (el) aplicarAcao(el, false); });
  /* arrastando a barra: some tudo menos ela, para ver a foto inteira */
  (function () { var c = $("ctrl"), ed = $("ed"), pega = false; c.addEventListener("pointerdown", function (e) { pega = e.target.type === "range" && !telaGrande(); }); c.addEventListener("input", function (e) { if (pega && e.target.type === "range") { var l = e.target.closest(".sl"); if (l) l.classList.add("mexe"); ed.classList.add("vendo"); } });
    ["pointerup", "pointercancel", "touchend", "touchcancel", "change"].forEach(function (n) { document.addEventListener(n, function () { if (!pega && !ed.classList.contains("vendo")) return; pega = false; ed.classList.remove("vendo"); [].forEach.call(c.querySelectorAll(".mexe"), function (l) { l.classList.remove("mexe"); }); }, true); }); })();
  if (window.BWFotoCor) { BWFotoCor.ligar($("ctrl"), { foto: fotoAtual, fotos: function () { return FOTOS; }, mudou: function (r) { agendar(r); }, painel: function () { painel(); }, aviso: function (t, e) { toast(t, e); } }); BWFotoCor.pronto.then(function () { if (ABA === "ajustes" && FOTOS.length) painel(); }); }
  $("ctrl").addEventListener("input", function (ev) { var el = ev.target; if (el.dataset && el.dataset.k) aplicarAcao(el, el.type === "range"); });
  $("ctrl").addEventListener("change", function (ev) { if (ev.target.type === "range") agendar(); });
  $("abas").addEventListener("click", function (ev) { var b = ev.target.closest("[data-aba]"); if (!b) return; var a = b.dataset.aba;
    irAba(a === ABA && !telaGrande() ? "" : a); });   /* 21/12 (dono): tocar de novo no ícone fecha (só o TOQUE; o código que chama irAba nunca fecha) */
  $("abas").addEventListener("click", function (e) { var b = e.target.closest("[data-item]"); if (b) acaoItem(b.dataset.item); });
  $("edFotos").addEventListener("click", function (ev) {
    if (ev.target.closest("#maisFotos")) { $("arquivos").click(); return; }
    var b = ev.target.closest("[data-i]"); if (!b) return;
    if (+b.dataset.i === ATUAL) { opcoesFoto(ATUAL); return; }   /* 16/11: tocar na foto já aberta mostra as opções */
    ATUAL = +b.dataset.i; ADS = null; CAM = null; PINTA = null; desenharTiras(); painel(); agendar();
  });
  var fontesOk = {};
  function carregarFonte(fam) { if (fontesOk[fam] || !document.fonts) return Promise.resolve(); var fo = FONTES.filter(function (x) { return x[0] === fam; })[0] || FONTES[0]; return document.fonts.load(fo[2] + " 40px '" + fo[0] + "'").then(function () { fontesOk[fam] = 1; agendar(); }).catch(function () { }); }

  /* ================= LOGO: tirar fundo por cor (sem internet) ================= */
  async function tirarFundoLogo(tudo) {
    var id = (logoAtual() && KIT.logos.filter(function (l) { return LOGOS[l.id] === logoAtual(); })[0] || {}).id; if (!id) return;
    var im = LOGOS[id], c = reduzir(im, 1200), w = c.width, h = c.height, x = c.getContext("2d", { willReadFrequently: true }), id2 = x.getImageData(0, 0, w, h), d = id2.data;
    var amostras = [], k; for (k = 0; k < w; k += Math.max(1, w >> 5)) { amostras.push((k) * 4, ((h - 1) * w + k) * 4); } for (k = 0; k < h; k += Math.max(1, h >> 5)) { amostras.push((k * w) * 4, (k * w + w - 1) * 4); }
    var op = amostras.filter(function (i) { return d[i + 3] > 200; }); if (!op.length) { toast("Esta logo já tem fundo transparente."); return; }
    var br = 0, bg = 0, bb = 0; op.forEach(function (i) { br += d[i]; bg += d[i + 1]; bb += d[i + 2]; }); br /= op.length; bg /= op.length; bb /= op.length;
    var tol = TOL_LOGO, dist = function (i) { return Math.sqrt((d[i] - br) * (d[i] - br) + (d[i + 1] - bg) * (d[i + 1] - bg) + (d[i + 2] - bb) * (d[i + 2] - bb)); };
    var vis = new Uint8Array(w * h), fila = [];
    function tenta(p) { if (p < 0 || p >= w * h || vis[p]) return; vis[p] = 1; var dd = dist(p * 4); if (dd < tol * 1.6) { fila.push(p); d[p * 4 + 3] = dd < tol ? 0 : Math.min(d[p * 4 + 3], Math.round(255 * (dd - tol) / (tol * 0.6))); } }
    if (tudo) { for (var p = 0; p < w * h; p++) { var dd = dist(p * 4); if (dd < tol * 1.6) d[p * 4 + 3] = dd < tol ? 0 : Math.min(d[p * 4 + 3], Math.round(255 * (dd - tol) / (tol * 0.6))); } }
    else {
      for (k = 0; k < w; k++) { tenta(k); tenta((h - 1) * w + k); } for (k = 0; k < h; k++) { tenta(k * w); tenta(k * w + w - 1); }
      while (fila.length) { var q = fila.pop(), dq = dist(q * 4); if (dq >= tol) continue; var qx = q % w; if (qx > 0) tenta(q - 1); if (qx < w - 1) tenta(q + 1); tenta(q - w); tenta(q + w); }
    }
    x.putImageData(id2, 0, 0);
    var url = c.toDataURL("image/png"), l = KIT.logos.filter(function (o) { return o.id === id; })[0];
    l.url = url; await gravarKit(); LOGOS[id] = await imgDeUrl(url); tingidas = {}; G.logo.on = true; painel(); agendar(); toast("✓ Fundo da logo removido (desfazer: envie a logo de novo)");
  }

  /* ================= FUNDO COM IA (transformers.js no aparelho) ================= */
  var TF = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2", worker = null, esperando = {}, nPed = 0;
  function iaMsg(t, pct) { var m = $("iaMsg"), p = $("iaProg"); if (m) m.innerHTML = t; if (p) { p.hidden = pct == null; if (pct != null) p.firstChild.style.width = Math.round(pct * 100) + "%"; } var o = $("ocup"); if (o && !o.hidden) o.innerHTML = t; }
  function iniciarWorker() {
    if (worker) return worker;
    var codigo = [
      'import { pipeline, RawImage } from "' + TF + '";',
      'let seg = null; const vistos = {};',
      'const prog = (p) => { if (p.status === "progress" && p.total) { vistos[p.file] = [p.loaded, p.total]; let l = 0, t = 0; for (const k in vistos) { l += vistos[k][0]; t += vistos[k][1]; } postMessage({ tipo: "baixando", pct: t ? l / t : 0, mb: Math.round(t / 1048576) }); } };',
      'async function carregar() {',
      '  if (seg) return seg;',
      '  /* wasm (processador): no WebGPU o MODNet devolve máscara com falhas (testado 16/11) */',
      '  seg = await pipeline("background-removal", "Xenova/modnet", { device: "wasm", dtype: "fp32", progress_callback: prog }); return seg;',
      '}',
      'self.onmessage = async (ev) => {',
      '  const d = ev.data;',
      '  try {',
      '    const s = await carregar();',
      '    const img = new RawImage(new Uint8ClampedArray(d.buf), d.w, d.h, 4);',
      '    let out = await s(img); if (Array.isArray(out)) out = out[0];',
      '    const n = out.width * out.height, a = new Uint8ClampedArray(n);',
      '    for (let i = 0; i < n; i++) a[i] = out.channels === 4 ? out.data[i * 4 + 3] : out.data[i * out.channels];',
      '    postMessage({ tipo: "mascara", id: d.id, w: out.width, h: out.height, buf: a.buffer }, [a.buffer]);',
      '  } catch (e) { postMessage({ tipo: "erro", id: d.id, msg: String(e && e.message || e) }); }',
      '};'
    ].join("\n");
    worker = new Worker(URL.createObjectURL(new Blob([codigo], { type: "text/javascript" })), { type: "module" });
    worker.onmessage = function (ev) {
      var d = ev.data;
      if (d.tipo === "baixando") { iaMsg("Baixando a IA de recorte: " + Math.round(d.pct * 100) + "% de " + d.mb + " MB (só na primeira vez)…", d.pct); return; }
      var cb = esperando[d.id]; if (!cb) return; delete esperando[d.id];
      if (d.tipo === "erro") cb.erro(new Error(d.msg)); else cb.ok(d);
    };
    worker.onerror = function (e) { Object.keys(esperando).forEach(function (k) { esperando[k].erro(new Error(e.message || "worker")); delete esperando[k]; }); worker = null; };
    return worker;
  }
  function mascaraDe(f) {
    var c = reduzir(f.prev, 1024), w = c.width, h = c.height, buf = c.getContext("2d").getImageData(0, 0, w, h).data.buffer, id = ++nPed;
    return new Promise(function (ok, erro) {
      esperando[id] = { ok: ok, erro: erro };
      iniciarWorker().postMessage({ tipo: "recortar", id: id, w: w, h: h, buf: buf }, [buf]);
    }).then(function (d) {
      var m = document.createElement("canvas"); m.width = d.w; m.height = d.h; var x = m.getContext("2d"), im = x.createImageData(d.w, d.h), a = new Uint8ClampedArray(d.buf);
      for (var i = 0; i < a.length; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = a[i]; }
      x.putImageData(im, 0, 0); return m;
    });
  }
  var recortando = false;
  async function recortar(todas) {
    if (recortando) return; recortando = true;
    var lista = todas ? FOTOS.filter(function (f) { return !f.mask; }) : [fotoAtual()], feitas = 0;
    if (!lista.length) { recortando = false; toast("Todas as fotos já estão recortadas."); return; }
    $("ocup").hidden = false; iaMsg("Preparando a IA de recorte…", 0);
    try {
      for (var i = 0; i < lista.length; i++) {
        iaMsg("Recortando " + (i + 1) + " de " + lista.length + "…", i / lista.length);
        lista[i].mask = await mascaraDe(lista[i]);
        if (lista[i].fundo.modo === "nenhum") lista[i].fundo.modo = "transparente";
        feitas++;
      }
      if (G.saida.fmt !== "png" && lista.some(function (f) { return f.fundo.modo === "transparente"; })) G.saida.fmt = "png";
      $("ocup").hidden = true; painel(); iaMsg("✓ " + feitas + " foto(s) recortada(s). Escolha o novo fundo abaixo."); agendar();
    } catch (e) {
      $("ocup").hidden = true; painel();
      iaMsg("Não deu para usar a IA de recorte neste aparelho (" + esc(String(e.message || e)).slice(0, 120) + "). Tente no Chrome atualizado ou no computador.");
    }
    recortando = false;
  }

  /* ================= EXPORTAR ================= */
  function slug(s) { return String(s || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function extensao(f) { return G.saida.fmt === "png" || (f && (f.mask || (REC && REC.ativo(f.ck))) && f.fundo.modo === "transparente") || (f && mascAtiva(f.masc) && f.masc.fundo === "transp" && f.masc.modo !== "desfocar") ? "png" : "jpg"; }
  function nomeArquivo(i, sufixo) {
    var f = FOTOS[i]; if (!f) return "";
    var nn = String(i + 1).padStart(2, "0"), mod = G.saida.nome || "{evento}-{n}";
    var base = slug(variaveis(mod.replace(/\{n\}/g, nn), i));
    if (!/[a-z]/.test(base)) base = slug(f.nome) + "-bw";
    else if (mod.indexOf("{n}") < 0) base += "-" + nn;
    return base + (sufixo ? "-" + sufixo : "") + "." + extensao(f);
  }
  async function fontesProntas() { if (!document.fonts) return; await Promise.all(G.textos.map(function (t) { return carregarFonte(t.fonte); })); try { await document.fonts.ready; } catch (e) { } }
  function paraBlob(c, tipo, q) { return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, tipo, q); }); }
  /* gera os arquivos de uma foto (1, ou N partes se for carrossel) */
  /* 26/12: `transp` = PNG FUNDO TRANSPARENTE: vale só para o arquivo (o visual do editor não muda) */
  async function gerar(i, sufixo, transp) {
    var f = FOTOS[i], im, g0 = { modo: f.fundo.modo, borda: G.borda, fmt: G.saida.fmt };
    try { im = await abrirImagem(f.file, f.nome); }
    catch (e) { im = f.prev; avisoQualidade = true; }   /* reserva: nunca deixa de salvar — usa a prévia (até 1400 px) */
    var c, ext;
    try { if (transp) { f.fundo.modo = "transparente"; G.saida.fmt = "png"; G.borda = Object.assign({}, G.borda, { est: "nenhuma", png: "" }); }
      c = montar(im, f, { tam: G.saida.tam }); ext = extensao(f); if (transp && transp.aparar) c = semSobras(c); }
    finally { if (transp) { f.fundo.modo = g0.modo; G.borda = g0.borda; G.saida.fmt = g0.fmt; } }
    var tipo = ext === "png" ? "image/png" : "image/jpeg", q = G.saida.qual / 100, out = [];
    if (ext === "jpg") { var b = document.createElement("canvas"); b.width = c.width; b.height = c.height; var bx = b.getContext("2d"); bx.fillStyle = "#fff"; bx.fillRect(0, 0, b.width, b.height); bx.drawImage(c, 0, 0); c.width = 1; c = b; }
    if (G.car.n > 1) {
      for (var k = 0; k < G.car.n; k++) {
        var pw = Math.round(c.width / G.car.n), p = document.createElement("canvas"); p.width = pw; p.height = c.height;
        p.getContext("2d").drawImage(c, k * pw, 0, pw, c.height, 0, 0, pw, c.height);
        out.push({ nome: nomeArquivo(i, (sufixo ? sufixo + "-" : "") + "parte" + (k + 1)), blob: await paraBlob(p, tipo, q) }); p.width = 1;
      }
    } else out.push({ nome: nomeArquivo(i, sufixo), blob: await paraBlob(c, tipo, q) });
    c.width = c.height = 1; if (REC && im !== f.prev) REC.soltar(im);
    if (transp) out.forEach(function (o) { o.nome = o.nome.replace(/\.(jpg|png)$/, "-sem-fundo.png"); });
    return out;
  }
  function temRecorte(f) { return !!(f.mask || (REC && REC.ativo(f.ck)) || (f.masc && mascAtiva(f.masc) && f.masc.modo !== "desfocar" && f.masc.fundo === "transp")); }
  /* corta a parte vazia em volta de quem ficou no recorte */
  function semSobras(c) {
    var W = c.width, H = c.height, k = Math.min(1, 900 / Math.max(W, H)), p = document.createElement("canvas"); p.width = Math.max(1, Math.round(W * k)); p.height = Math.max(1, Math.round(H * k));
    var x = p.getContext("2d", { willReadFrequently: true }); x.drawImage(c, 0, 0, p.width, p.height); var d = x.getImageData(0, 0, p.width, p.height).data, a = p.width, b = p.height, e = -1, g = -1;
    for (var j = 0; j < p.height; j++) for (var i = 0; i < p.width; i++) if (d[(j * p.width + i) * 4 + 3] > 8) { if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; if (j > g) g = j; }
    p.width = 1; if (e < 0) return c;
    var x0 = Math.max(0, Math.floor((a - 2) / k)), y0 = Math.max(0, Math.floor((b - 2) / k)), x1 = Math.min(W, Math.ceil((e + 3) / k)), y1 = Math.min(H, Math.ceil((g + 3) / k)), o = document.createElement("canvas");
    o.width = x1 - x0; o.height = y1 - y0; o.getContext("2d").drawImage(c, -x0, -y0); c.width = c.height = 1; return o;
  }
  function baixarBlob(blob, nome) {
    var a = document.createElement("a"), url = URL.createObjectURL(blob); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(arqs) {   // ZIP sem compressão (JPG/PNG já são comprimidos) — sem biblioteca externa
    var partes = [], central = [], ofs = 0, enc = new TextEncoder(), agora = new Date();
    var dt = ((agora.getFullYear() - 1980) << 9) | ((agora.getMonth() + 1) << 5) | agora.getDate(), tm = (agora.getHours() << 11) | (agora.getMinutes() << 5) | (agora.getSeconds() >> 1);
    arqs.forEach(function (a) {
      var nome = enc.encode(a.nome), crc = crc32(a.dados), n = a.dados.length;
      var h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, nome.length, true); h.setUint16(28, 0, true);
      partes.push(h.buffer, nome, a.dados);
      var c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, crc, true); c.setUint32(20, n, true); c.setUint32(24, n, true); c.setUint16(28, nome.length, true);
      c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true); c.setUint32(42, ofs, true);
      central.push(c.buffer, nome); ofs += 30 + nome.length + n;
    });
    var tamC = central.reduce(function (s, p) { return s + (p.byteLength || p.length); }, 0);
    var e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, arqs.length, true); e.setUint16(10, arqs.length, true); e.setUint32(12, tamC, true); e.setUint32(16, ofs, true);
    return new Blob(partes.concat(central).concat([e.buffer]), { type: "application/zip" });
  }
  var exportando = false, avisoQualidade = false;
  function prog(t, v) { var p = $("prog"); if (p) p.textContent = t; if (window.BWFotoExp && v != null) BWFotoExp.progresso(t, v); }
  function mb(n) { return (n / 1048576).toFixed(1).replace(".", ",") + " MB"; }
  /* 26/12 (dono: "faça uma janela igual a do vídeo quando vai enviar para o render"): opções → barra → FOTO PRONTA, com o arquivo já na galeria (assets/fotos-exportar.js) */
  function abrirExportar() {
    if (!FOTOS.length || !window.BWFotoExp) { irAba("salvar"); return; }
    BWFotoExp.abrir({ S: G.saida, n: FOTOS.length, recorte: function (todas) { return (todas ? FOTOS : [fotoAtual()]).every(temRecorte); }, nome: function () { return nomeArquivo(ATUAL, ""); }, partes: G.car.n || 0,
      livre: G.formato === "livre" || G.saida.tam === "livre", transp: extensao(fotoAtual()) === "png" && G.saida.fmt !== "png",
      tamanho: function () { var f = fotoAtual(), z = tamanhoSaida(f, { tam: G.saida.tam }, razao(f)), t = G.saida.tam === "orig" ? tamOriginal(f, razao(f)) : null; return { W: z.W, H: z.H, teto: !!(t && t.teto) }; },
      mudou: function () { gravarUi("ui_fotos_ultimo", { saida: G.saida }); if (ABA === "salvar") painel(); }, mais: function () { irAba("salvar"); }, exportar: exportar });
  }
  async function exportar(modo, transp) {
    if (exportando || !FOTOS.length) return; exportando = true; avisoQualidade = false; var EXPJ = modo !== "share" && modo !== "linha" ? window.BWFotoExp : null, cancelou = false;
    if (EXPJ) EXPJ.comecar(function () { cancelou = true; }); await fontesProntas();
    var arqs = [], idx = (modo === "uma" || modo === "linha") ? [ATUAL] : FOTOS.map(function (_, i) { return i; });
    try {
      if (transp) for (var tr = 0; tr < idx.length && !cancelou; tr++) if (!temRecorte(FOTOS[idx[tr]])) {   /* a foto ainda tem fundo: a IA do aparelho recorta antes */
        prog("Tirando o fundo · " + (tr + 1) + " de " + idx.length, 0.02 + tr / idx.length * 0.4);
        try { FOTOS[idx[tr]].mask = await mascaraDe(FOTOS[idx[tr]]); } catch (eM) { throw new Error("a IA de recorte não abriu neste aparelho. Use a ferramenta RECORTE e exporte de novo"); } }
      if (modo === "pacote") {
        var salvo = { f: G.formato, car: clone(G.car) }; G.car.n = 0;
        var pac = [["4:5", "feed"], ["9:16", "story"], ["1:1", "quadrado"]];
        for (var i = 0; i < idx.length; i++) for (var p = 0; p < pac.length && !cancelou; p++) {
          prog("Gerando " + (i + 1) + " de " + idx.length + " (" + pac[p][1] + ")…", (i * pac.length + p + 0.3) / (idx.length * pac.length)); await new Promise(function (r) { setTimeout(r, 20); });
          G.formato = pac[p][0]; arqs = arqs.concat(await gerar(idx[i], pac[p][1]));
        }
        G.formato = salvo.f; G.car = salvo.car;
      } else {
        for (var j = 0; j < idx.length && !cancelou; j++) { prog(idx.length > 1 ? "Gerando " + (j + 1) + " de " + idx.length + "…" : "Gerando a foto…", 0.05 + (transp ? 0.4 : 0) + (j + 0.4) / idx.length * (transp ? 0.5 : 0.9)); await new Promise(function (r) { setTimeout(r, 20); }); arqs = arqs.concat(await gerar(idx[j], transp ? "" : undefined, transp)); }
      }
      if (cancelou) { prog("Exportação cancelada."); EXPJ.fechar(); exportando = false; toast("Exportação cancelada"); return; }
      if (modo === "linha") {   /* 20/11 — AMBIENTE ÚNICO: a foto vai para a linha do tempo do editor de vídeo */
        if (!window.BWCriacoes) prog("A linha do tempo não está disponível nesta página.");
        else if (!arqs.length) prog("Não deu para gerar a foto.");
        else { await BWCriacoes.mandar({ ferramenta: "fotos", tipo: "imagem", arquivo: arqs[0].blob, nome: (arqs[0].nome || "foto").replace(/\.[a-z0-9]+$/i, "") }); prog("✓ Na linha do tempo (" + mb(arqs[0].blob.size) + ")"); }
      } else if (modo === "share") {
        var files = arqs.map(function (a) { return new File([a.blob], a.nome, { type: a.blob.type }); });
        if (!navigator.canShare || !navigator.canShare({ files: files })) prog("Este navegador não compartilha " + files.length + " arquivo(s) de uma vez — use BAIXAR.");
        else { try { await navigator.share({ files: files, title: G.vars.evento || "Fotos" }); prog("✓ Enviado para o menu de compartilhar"); } catch (e) { prog(e && e.name === "AbortError" ? "Compartilhamento cancelado." : "Não deu para compartilhar — tente menos fotos ou use BAIXAR."); } }
      } else if (EXPJ && EXPJ.celular()) {   /* celular: cada foto vai solta para a galeria (nunca em ZIP) */
        prog("✓ " + arqs.length + " foto(s) pronta(s)");
      } else if (arqs.length === 1) { baixarBlob(arqs[0].blob, arqs[0].nome); prog("✓ " + arqs[0].nome + " (" + mb(arqs[0].blob.size) + ")"); }
      else {
        var lista = []; for (var k = 0; k < arqs.length; k++) lista.push({ nome: arqs[k].nome, dados: new Uint8Array(await arqs[k].blob.arrayBuffer()) });
        var z = zip(lista), base = slug(variaveis(G.vars.evento || "fotos")) || "fotos";
        baixarBlob(z, base + (modo === "pacote" ? "-redes" : "") + "-brightway.zip");
        prog("✓ " + lista.length + " arquivo(s) no ZIP (" + mb(z.size) + ")");
        window.__fotosZip = { n: lista.length, bytes: z.size, nomes: lista.map(function (a) { return a.nome; }) };
      }
      if (avisoQualidade) prog(($("prog") ? $("prog").textContent + " — " : "") + "a foto original não abriu de novo neste aparelho; salvei na qualidade da prévia (abra a foto de novo para a qualidade máxima).");
      if (EXPJ) EXPJ.pronto(arqs, { previa: avisoQualidade, baixar: baixarBlob, zip: async function () { var l = []; for (var q = 0; q < arqs.length; q++) l.push({ nome: arqs[q].nome, dados: new Uint8Array(await arqs[q].blob.arrayBuffer()) }); return zip(l); }, titulo: G.vars.evento || "Fotos" });
    } catch (e) { prog("Não deu para gerar: " + (e && e.message || e)); if (EXPJ) EXPJ.erro("Não deu para gerar: " + (e && e.message || e)); }
    exportando = false;
  }

  /* ================= MINHA MARCA (janela) ================= */
  function abrirMarca() { desenharMarca(); $("mk").hidden = false; }
  function fecharMarca() { $("mk").hidden = true; if (!$("ed").hidden) { painel(); agendar(); } }
  function desenharMarca() {
    var h = '<button type="button" class="mk-x" data-m="fechar" aria-label="Fechar">×</button><h3>★ MINHA MARCA</h3><p class="tf-sub" style="margin:0">Seu banco de marketing: logos, cores, molduras, textos e padrões da empresa. Fica guardado <b>neste aparelho</b> — use EXPORTAR KIT para levar a outro.</p>';
    h += '<div class="mk-sec"><h4>EMPRESA</h4><div class="mk-duas"><input class="c-campo" data-m="empresa" placeholder="Nome da empresa" value="' + esc(KIT.empresa) + '" aria-label="Nome da empresa"><input class="c-campo" data-m="arroba" placeholder="@ do Instagram" value="' + esc(KIT.arroba) + '" aria-label="@ do Instagram"><input class="c-campo" data-m="site" placeholder="Site" value="' + esc(KIT.site) + '" aria-label="Site"></div></div>';
    h += '<div class="mk-sec"><h4>CORES DA MARCA</h4><div class="cores">' + KIT.cores.map(function (c, i) { return '<span style="position:relative;display:inline-block"><button type="button" style="background:' + c + '" aria-label="Cor ' + c + '" data-m="corDel" data-i="' + i + '" title="Tocar para apagar"></button></span>'; }).join("") + (KIT.cores.length < 8 ? '<input type="color" data-m="corNova" value="#1C97A6" aria-label="Escolher cor"><button type="button" class="chip" data-m="corAdd">+ ADICIONAR</button>' : "") + '</div><p class="c-nota">Toque numa cor para apagar.</p></div>';
    h += '<div class="mk-sec"><h4>LOGOS</h4><div class="mk-grid">' + KIT.logos.map(function (l) { return '<div class="mini-img"><button type="button" class="mini-op" data-m="logoOp" data-v="' + l.id + '" aria-label="Opções da logo ' + esc(l.nome) + '"><img alt="" src="' + l.url + '"></button><button type="button" class="x" data-m="logoDel" data-v="' + l.id + '" aria-label="Apagar">✕</button></div>'; }).join("") + '<button type="button" class="mini-add" data-m="logoAdd" aria-label="Enviar logo">+</button></div><p class="c-nota">PNG transparente é o ideal. Logo com fundo branco? No editor, aba LOGO → TIRAR FUNDO.</p></div>';
    h += '<div class="mk-sec"><h4>MOLDURAS (PNG)</h4><div class="mk-grid">' + KIT.molduras.map(function (m) { return '<div class="mini-img"><button type="button" class="mini-op" data-m="moldOp" data-v="' + m.id + '" aria-label="Opções da moldura ' + esc(m.nome) + '"><img alt="" src="' + m.url + '"></button><button type="button" class="x" data-m="moldDel" data-v="' + m.id + '" aria-label="Apagar">✕</button></div>'; }).join("") + '<button type="button" class="mini-add" data-m="moldAdd" aria-label="Enviar moldura">+</button></div></div>';
    h += '<div class="mk-sec"><h4>TEXTOS PRONTOS</h4><div class="c-rolar" style="flex-wrap:wrap">' + KIT.textos.map(function (t, i) { return '<button type="button" class="chip" data-m="txtDel" data-i="' + i + '" title="Tocar para apagar">' + esc(t) + " ✕</button>"; }).join("") + '</div><div class="c-linha" style="margin-top:6px;flex-wrap:nowrap"><input class="c-campo" id="mkTxt" placeholder="ex.: Transmissão ao vivo · BW Produções" maxlength="80"><button type="button" class="chip ok" data-m="txtAdd">+</button></div></div>';
    h += '<div class="mk-sec"><h4>MEUS PRESETS</h4><div class="c-rolar" style="flex-wrap:wrap">' + (KIT.padroes.length ? KIT.padroes.map(function (p) { return '<button type="button" class="chip" data-m="padDel" data-v="' + p.id + '">' + esc(p.nome) + " ✕</button>"; }).join("") : '<span class="c-nota">Guarde um padrão no editor (aba SALVAR).</span>') + "</div></div>";
    h += '<div class="mk-sec"><h4>MINHAS BORDAS</h4><div class="c-rolar" style="flex-wrap:wrap">' + (KIT.bordas.length ? KIT.bordas.map(function (b) { return '<button type="button" class="chip" data-m="bdDel" data-v="' + b.id + '">' + esc(b.nome) + " ✕</button>"; }).join("") : '<span class="c-nota">Guarde uma borda no editor (aba BORDA).</span>') + "</div></div>";
    h += '<div class="mk-sec"><h4>LEVAR PARA OUTRO APARELHO</h4><div class="c-linha"><button type="button" class="bw-btn bw-btn--vidro" data-m="exportar">⇩ EXPORTAR KIT</button><button type="button" class="bw-btn bw-btn--vidro" data-m="importar">⇧ IMPORTAR KIT</button></div></div>';
    $("mkCx").innerHTML = h;
  }
  $("mk").addEventListener("click", async function (ev) {
    if (ev.target === $("mk")) return fecharMarca();
    var b = ev.target.closest("[data-m]"); if (!b || b.tagName === "INPUT") return; var m = b.dataset.m, v = b.dataset.v, i = +b.dataset.i;
    if (m === "fechar") return fecharMarca();
    if (m === "logoOp") return opcoesItemMarca("logo", v);
    if (m === "moldOp") return opcoesItemMarca("moldura", v);
    if (m === "corAdd") { var c = $("mkCx").querySelector('[data-m="corNova"]').value.toLowerCase(); if (KIT.cores.indexOf(c) < 0) KIT.cores.push(c); }
    else if (m === "corDel") KIT.cores.splice(i, 1);
    else if (m === "logoAdd" || m === "moldAdd") { $("arqImg").dataset.para = m === "logoAdd" ? "logo" : "moldura"; $("arqImg").click(); return; }
    else if (m === "logoDel") { if (!confirm("Apagar esta logo?")) return; KIT.logos = KIT.logos.filter(function (l) { return l.id !== v; }); delete LOGOS[v]; if (G.logo.id === v) G.logo.id = ""; }
    else if (m === "moldDel") { if (!confirm("Apagar esta moldura?")) return; KIT.molduras = KIT.molduras.filter(function (l) { return l.id !== v; }); delete MOLDS[v]; if (G.borda.png === v) G.borda.png = ""; }
    else if (m === "txtAdd") { var t = $("mkTxt").value.trim(); if (!t) return; KIT.textos.push(t.slice(0, 80)); }
    else if (m === "txtDel") KIT.textos.splice(i, 1);
    else if (m === "padDel") { if (!confirm("Apagar este preset?")) return; KIT.padroes = KIT.padroes.filter(function (p) { return p.id !== v; }); }
    else if (m === "bdDel") { if (!confirm("Apagar esta borda?")) return; KIT.bordas = KIT.bordas.filter(function (p) { return p.id !== v; }); }
    else if (m === "exportar") { baixarBlob(new Blob([JSON.stringify({ tipo: "brightway-minha-marca", versao: 1, kit: KIT })], { type: "application/json" }), "minha-marca-" + (slug(KIT.empresa) || "brightway") + ".json"); return; }
    else if (m === "importar") { $("arqKit").click(); return; }
    else return;
    await gravarKit(); desenharMarca();
  });
  $("mk").addEventListener("change", async function (ev) { var m = ev.target.dataset.m; if (m === "empresa" || m === "arroba" || m === "site") { KIT[m] = ev.target.value.trim().slice(0, 80); await gravarKit(); } });
  $("arqTroca").onchange = async function () {   /* SUBSTITUIR FOTO: troca a imagem e mantém a edição */
    var arq = this.files && this.files[0], i = substituirEm; this.value = ""; substituirEm = -1; if (!arq || !FOTOS[i]) return;
    try { var copia = new Blob([await arq.arrayBuffer()], { type: arq.type || "image/jpeg" }), im = await abrirImagem(copia, arq.name);
      if (/heic|heif/i.test((arq.type || "") + arq.name)) copia = await new Promise(function (ok) { var c0 = reduzir(im, 8000); c0.toBlob(function (bb) { c0.width = c0.height = 1; ok(bb); }, "image/jpeg", 0.95); });
      var f = FOTOS[i]; f.file = copia; f.nome = arq.name.replace(/\.[^.]+$/, ""); f.prev = reduzir(im, 1400); f.w = im.naturalWidth; f.h = im.naturalHeight; f.mini = null; f.mask = null; f.seg = null; f.cx = f.cy = 0;
      atualizarTudo("✓ Foto substituída (a edição foi mantida)"); }
    catch (e) { toast("Não deu para abrir esta foto."); }
  };
  $("arqKit").onchange = async function () {
    var f = this.files && this.files[0]; this.value = ""; if (!f) return;
    try { var j = JSON.parse(await f.text()); if (!j || j.tipo !== "brightway-minha-marca" || !j.kit) throw new Error("x");
      if (!confirm("Importar o kit? Ele SOMA ao que já está aqui (logos, molduras, cores, textos e padrões).")) return;
      var k = j.kit; ["empresa", "arroba", "site"].forEach(function (c) { if (k[c] && !KIT[c]) KIT[c] = String(k[c]).slice(0, 80); });
      (k.cores || []).forEach(function (c) { if (/^#[0-9a-f]{6}$/i.test(c) && KIT.cores.indexOf(c) < 0) KIT.cores.push(c); });
      ["logos", "molduras", "padroes", "bordas"].forEach(function (c) { (k[c] || []).forEach(function (x) { if (x && x.id && !KIT[c].some(function (y) { return y.id === x.id; })) { if ((c === "logos" || c === "molduras") && !/^data:image\/(png|jpeg|webp);base64,/.test(x.url || "")) return; KIT[c].push(x); } }); });
      (k.textos || []).forEach(function (t) { if (typeof t === "string" && KIT.textos.indexOf(t) < 0) KIT.textos.push(t.slice(0, 80)); });
      await gravarKit(); await carregarImgs(); desenharMarca(); toast("✓ Kit importado");
    } catch (e) { toast("Este arquivo não é um kit MINHA MARCA."); }
  };
  $("arqImg").onchange = async function () {
    var f = this.files && this.files[0], para = this.dataset.para, troca = this.dataset.troca; this.value = ""; this.dataset.troca = ""; if (!f) return;
    try {
      var im = await decodificar(f), c = reduzir(im, para === "moldura" ? 2400 : 1200), url = c.toDataURL("image/png"), item = { id: uid(para === "moldura" ? "md" : "lg"), nome: f.name.replace(/\.[^.]+$/, "").slice(0, 40), url: url };
      if (troca) {   /* SUBSTITUIR O ARQUIVO: mesmo item, imagem nova */
        var lst = para === "moldura" ? KIT.molduras : KIT.logos, it = lst.filter(function (x) { return x.id === troca; })[0];
        if (it) { it.url = url; if (para === "moldura") MOLDS[it.id] = await imgDeUrl(url); else { LOGOS[it.id] = await imgDeUrl(url); tingidas = {}; } }
        await gravarKit(); if (!$("mk").hidden) desenharMarca(); if (!$("ed").hidden) { painel(); agendar(); } toast("✓ Arquivo substituído"); return;
      }
      if (para === "moldura") { KIT.molduras.push(item); MOLDS[item.id] = await imgDeUrl(url); G.borda.png = item.id; }
      else { KIT.logos.push(item); LOGOS[item.id] = await imgDeUrl(url); G.logo.id = item.id; G.logo.on = true; }
      await gravarKit();
      if (!$("mk").hidden) desenharMarca();
      if (!$("ed").hidden) { painel(); agendar(); }
      toast("✓ " + (para === "moldura" ? "Moldura" : "Logo") + " guardada em MINHA MARCA");
    } catch (e) { toast("Não deu para abrir esta imagem."); }
  };

  /* ================= ABRIR / FECHAR O EDITOR ================= */
  var ROLAGEM = 0;
  /* iPhone: pinça/duplo toque fora da foto dava zoom na PÁGINA e o topo do editor ficava fora do lugar */
  ["gesturestart", "gesturechange"].forEach(function (t) { document.addEventListener(t, function (ev) { if (!$("ed").hidden) ev.preventDefault(); }, { passive: false }); });
  document.addEventListener("touchmove", function (ev) {
    if ($("ed").hidden || !$("mk").hidden) return;
    if (ev.touches && ev.touches.length > 1 && !ev.target.closest("#palco")) { ev.preventDefault(); return; }
    if (!ev.target.closest("#ctrl, #abas, #edFotos, #palco, #camCorpo, .c-rolar, textarea, .bwf-menu, .bwf-ajuda, .ed-folha")) ev.preventDefault();   // fora das áreas que rolam, nada se mexe (22/12: o MENU de opções estava fora da lista e não rolava)
  }, { passive: false });
  /* Safari do iPhone (fora do app instalado): o topo da tela tem o efeito de vidro do navegador, que embaçava a barra do
     editor (dono, 17/11) → a barra desce para fora dele e o topo do Safari é pintado com a cor da barra. */
  /* 21/12 (dono, print do iPhone): o embaçado do topo aparece também com a página instalada → faixa livre em todo iPhone/iPad */
  var SAFARI_IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  function corDoTopo(cor) { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", cor); }
  /* app instalado no iPhone: a janela vem ~47 px menor que a tela e o que passa dela NÃO aparece — esticar o editor até a altura do aparelho cortava a barra de ícones
     (prints do dono, 22/12). Nunca passar da janela; quando sobra essa faixa, a barra dispensa a folga do risquinho de baixo. */
  function alturaTela() { var f = navigator.standalone === true && innerHeight > innerWidth ? Math.max(screen.width, screen.height) - innerHeight : 0; $("ed").classList.toggle("tela-curta", f >= 20 && f <= 70); }
  window.addEventListener("resize", function () { if (!$("ed").hidden) { alturaTela(); if (!telaGrande()) requestAnimationFrame(rolagens); } });
  function abrirEditor() {
    if (!FOTOS.length) return; alturaTela();
    if (SAFARI_IOS) document.documentElement.classList.add("ed-safari");
    corDoTopo("#090c12");
    if (ATUAL < 0) ATUAL = 0;
    ROLAGEM = window.scrollY || 0;
    $("ed").hidden = false; document.documentElement.classList.add("ed-aberto"); document.body.style.top = -ROLAGEM + "px";
    if (!history.state || !history.state.bwEd) history.pushState({ bwEd: 1 }, "");
    desenharAbas(); desenharTiras(); painel(); G.textos.forEach(function (t) { carregarFonte(t.fonte); });
    if (HPOS < 0) gravarHist(); botoesHist();
    requestAnimationFrame(function () { previa(); });
  }
  function fecharEditor(doHistorico) {
    corDoTopo("#06080D");
    $("ed").hidden = true; document.documentElement.classList.remove("ed-aberto"); document.body.style.top = ""; window.scrollTo(0, ROLAGEM || 0); COMPARAR = false; SEGURA = false; PINTA = null; $("edComparar").classList.remove("on"); botoesComp();
    if (!doHistorico && history.state && history.state.bwEd) history.back();
  }
  window.addEventListener("popstate", function () { if (!$("mk").hidden) { fecharMarca(); if (!$("ed").hidden) history.pushState({ bwEd: 1 }, ""); return; } if (!$("ed").hidden) fecharEditor(true); });
  $("edFechar").onclick = function () { fecharEditor(false); };
  $("edDesfazer").onclick = desfazer; $("edRefazer").onclick = refazer;
  /* 22/11 (dono: "segurar em cima da camada na área de CAMADAS também abre o menu — excluir, duplicar, ferramentas"): segurar 0,5 s uma linha
     da lista abre o MESMO menu de segurar na foto (camada ou foto base). Mexer o dedo cancela (é rolagem); o clique que vem depois é engolido. */
  (function segurarNaLista() {
    var ctrl = $("camCorpo"), t = 0, p0 = null, engole = false; if (!ctrl) return;   /* 24/11: a lista mora no painel CAMADAS ao lado */
    function abrirMenuLinha(l, x, y) { var k = l.dataset.cam, f = fotoAtual(); if (!f || !k || k.indexOf("g:") === 0) return false;
      if (k === "foto") { selecionarFoto(); setTimeout(function () { menuSegurar(x, y, null); }, 90); return true; }   /* 22/12: trocar as ferramentas avisa "resize", que fecharia o menu */
      var it = itensDe(f).filter(function (z) { return z.k === k; })[0]; if (it) { selecionar(it); menuSegurar(x, y, it); return true; } return false; }
    var linha = null, levantou = false;
    ctrl.addEventListener("pointerdown", function (e) { var l = e.target.closest(".cam-l"); if (!l || e.target.closest(".cam-o,.cam-m,.cam-pega") || e.button > 0) return;
      p0 = { x: e.clientX, y: e.clientY, id: e.pointerId }; linha = l; levantou = false; clearTimeout(t);
      t = setTimeout(function () { if (!p0) return; levantou = engole = true; try { navigator.vibrate && navigator.vibrate(12); } catch (x) {} if (linha.isConnected) linha.classList.add("cam-solta"); }, 380); });
    ctrl.addEventListener("pointermove", function (e) { if (!p0 || e.pointerId !== p0.id || Math.hypot(e.clientX - p0.x, e.clientY - p0.y) <= 8) return; clearTimeout(t); if (levantou && linha && linha.isConnected && linha.dataset.arr && PEGAR_CAM) { linha.classList.remove("cam-solta"); PEGAR_CAM(linha, e.pointerId, p0.y); levantou = false; } p0 = null; });
    /* depois de "levantar" a linha o dedo não pode mais rolar a lista (senão o navegador cancela o arraste) */
    ctrl.addEventListener("touchmove", function (e) { if (levantou || ARR_CAM) e.preventDefault(); }, { passive: false });
    ctrl.addEventListener("pointerup", function (e) { clearTimeout(t); if (linha) linha.classList.remove("cam-solta"); if (levantou && p0) abrirMenuLinha(linha, p0.x, p0.y); levantou = false; p0 = null; setTimeout(function () { engole = false; }, 60); });
    ctrl.addEventListener("pointercancel", function () { clearTimeout(t); if (linha) linha.classList.remove("cam-solta"); levantou = false; p0 = null; });
    ctrl.addEventListener("click", function (e) { if (engole && e.target.closest(".cam-l")) { engole = false; e.stopPropagation(); e.preventDefault(); } }, true);
    ctrl.addEventListener("contextmenu", function (e) { var l = e.target.closest(".cam-l"); if (!l) return; e.preventDefault(); if (e.isTrusted && !p0) abrirMenuLinha(l, e.clientX, e.clientY); });
  })();
  $("edAuto").onclick = function () { if (!FOTOS[ATUAL]) return; ACOES.auto1(); agendar(); };
  if ($("faixa")) $("faixa").addEventListener("click", function (ev) { var b = ev.target.closest("[data-fx]"); if (!b || !FOTOS[ATUAL]) return; ACOES.filtro(b.dataset.fx); agendar(); });
  window.addEventListener("resize", function () { if (!$("ed").hidden) desenharFaixa(); });
  function botoesComp() { var b = $("compModo"); if (!b) return; b.hidden = !COMPARAR; b.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x.dataset.comp === MODO_COMP); x.setAttribute("aria-pressed", x.dataset.comp === MODO_COMP); }); }
  $("edComparar").onclick = function () { COMPARAR = !COMPARAR; DIV = 0.5; PINTA = null; this.classList.toggle("on", COMPARAR); botoesComp(); agendar(); };
  if ($("compModo")) $("compModo").addEventListener("click", function (ev) { var b = ev.target.closest("[data-comp]"); if (!b) return; MODO_COMP = b.dataset.comp; gravarUi("ui_fotos_comp", MODO_COMP); botoesComp(); agendar(); });
  /* 26/12 (dono: "coloque o olho de antes e depois embaixo, no canto direito inferior; para quem mexe com celular fica melhor"): no celular o 👁 sai da barra de cima e fica
     sobre a foto, logo acima dos controles abertos. A altura dos controles muda de aba para aba: quem diz onde ele fica é o topo deles. No computador continua em cima. */
  function olhoEmbaixo() {
    var b = $("edOriginal"), ed = $("ed"), casa = b && b.parentNode, antes = b && b.nextSibling, q = 0; if (!b || !ed) return;
    function por() { q = 0; if (telaGrande()) { if (b.parentNode !== casa) casa.insertBefore(b, antes); b.classList.remove("embaixo"); b.style.bottom = ""; return; }
      if (b.parentNode !== ed) ed.appendChild(b); b.classList.add("embaixo");
      var base = ed.getBoundingClientRect().bottom, topo = base; [ed.querySelector(".ed-painel"), $("ctrl"), $("compModo")].forEach(function (e) { if (!e || e.hidden || !e.offsetHeight) return; var t = e.getBoundingClientRect(); if (t.height && (e.id !== "compModo" || t.right > innerWidth - 64)) topo = Math.min(topo, t.top); });
      b.style.bottom = Math.max(12, Math.round(base - topo + 10)) + "px"; }
    function pede() { if (!q) q = requestAnimationFrame(por); }
    if (window.ResizeObserver) { var ro = new ResizeObserver(pede); [ed, ed.querySelector(".ed-painel"), $("ctrl")].forEach(function (e) { if (e) ro.observe(e); }); }
    window.addEventListener("resize", pede); new MutationObserver(pede).observe(ed, { attributes: true, attributeFilter: ["class", "hidden"] }); por();
  }
  /* 22/12 (dono): SEGURAR mostra a foto original; soltar volta com as mudanças */
  (function () { var b = $("edOriginal"), t0 = 0; if (!b) return;
    var liga = function (v) { if (SEGURA === v || !FOTOS[ATUAL]) return; SEGURA = v; b.classList.toggle("on", v || (COMPARAR && !telaGrande())); previa(); };
    b.addEventListener("pointerdown", function (e) { if (e.button > 0) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} if (telaGrande()) return liga(true); t0 = setTimeout(function () { t0 = 0; liga(true); }, 220); });
    b.addEventListener("pointerup", function () { if (t0) { clearTimeout(t0); t0 = 0; $("edComparar").click(); b.classList.toggle("on", COMPARAR); } });
    ["pointerup", "pointercancel", "lostpointercapture", "blur"].forEach(function (n) { b.addEventListener(n, function () { liga(false); }); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    b.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); liga(true); } });
    b.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") liga(false); });
  })();
  $("edSalvar").onclick = abrirExportar;   /* 26/12 (dono): EXPORTAR abre a mesma janela do editor de vídeo */
  olhoEmbaixo();
  $("abrirEd").onclick = abrirEditor;
  $("abrirMarca").onclick = abrirMarca;
  /* ---------- FERRAMENTAS E ATALHOS NO ESTILO PHOTOSHOP (20/11) ---------- */
  // CONTA-GOTAS (I): pega a cor do ponto tocado; vai para o texto/forma escolhido e para a área de transferência
  function contaGotas(ev) { var p = noCanvas(ev), d; try { d = cv.getContext("2d").getImageData(Math.round(p.x), Math.round(p.y), 1, 1).data; } catch (e) { return toast("Não consegui ler a cor aqui."); }
    var hex = "#" + [d[0], d[1], d[2]].map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join("").toUpperCase(), onde = "";
    var t = TXT ? G.textos.filter(function (x) { return x.id === TXT; })[0] : null, a = adsSel();
    if (ABA === "texto" && t) { ACOES.tcor(hex); onde = " — aplicada no texto"; } else if (a && a.forma) { a.cor = hex; onde = " — aplicada na forma"; }
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).catch(function () {}); } catch (e) {}
    COR_PEGA = hex; painel(); agendar(); toast("💧 Cor " + hex + onde + " (copiada)"); }
  var COR_PEGA = "";
  function ligarFerramentasFotos() {
    if (!window.BWFerr || !$("edFerr")) return; var I = BWFerr.ICONES, aberto = function () { return !$("ed").hidden && !!fotoAtual(); };
    var pintar = function (modo) { irAba("camadas"); if (!CAM) CAM = "foto"; if (mascAlvo()) PINTA = { alvo: CAM, modo: modo, r: (PINTA && PINTA.r) || 6 }; painel(); agendar(); };
    BWFerr.barra({ el: $("edFerr"), alvos: [$("palco")], atual: "v", espacoMao: false, semAjuda: false, ferramentas: [
      { id: "v", tecla: "V", nome: "Mover", icone: I.v, dica: "arrasta textos, adesivos, imagens e a logo (aba CAMADAS)" },
      { id: "c", tecla: "C", nome: "Corte", icone: "⛶", dica: "formato, enquadramento, girar e endireitar (aba CORTE)" },
      { id: "h", tecla: "H", nome: "Mão", icone: I.h, dica: "arrasta a foto dentro do corte" },
      { id: "z", tecla: "Z", nome: "Zoom", icone: I.z, dica: "clique aproxima a foto no corte, Alt + clique afasta" },
      { id: "t", tecla: "T", nome: "Texto", icone: I.t, dica: "abre os textos (aba TEXTO)" },
      { id: "b", tecla: "B", nome: "Pincel", icone: I.b, dica: "pinta a máscara: ESCONDE o que você pintar" },
      { id: "e", tecla: "E", nome: "Borracha", icone: I.e, dica: "pinta a máscara: TRAZ DE VOLTA" },
      { id: "i", tecla: "I", nome: "Conta-gotas", icone: I.i, dica: "clique na foto para pegar a cor" }],
      aoTrocar: function (id, silencio) { if (silencio || !aberto()) return;
        if (id === "v") irAba("camadas"); else if (id === "c" || id === "h" || id === "z") irAba("foto"); else if (id === "t") irAba("texto"); else if (id === "b") pintar("apaga"); else if (id === "e") pintar("volta");
        if (id !== "b" && id !== "e" && PINTA) { PINTA = null; painel(); agendar(); } } });
    var so = function (fn) { return function () { if (!aberto()) return false; return fn(); }; };
    var empurra = function (dx, dy) { return so(function () { var a = adsSel(); if (!a) return false; a.cx = Math.max(0, Math.min(1, a.cx + dx)); a.cy = Math.max(0, Math.min(1, a.cy + dy)); agendar(); gravarHist(); }); };
    BWFerr.atalhos({
      "ctrl+z": so(desfazer), "ctrl+shift+z, ctrl+y": so(refazer),
      "delete": so(function () { if (ADS && adsSel()) { ACOES.aDel(); agendar(); toast("Camada apagada (Ctrl+Z desfaz)"); return; } if (ABA === "texto" && TXT) { ACOES.apagaTxt(); agendar(); toast("Texto apagado (Ctrl+Z desfaz)"); return; } return false; }),
      "ctrl+j, ctrl+d": so(function () { if (!adsSel()) return false; ACOES.aDup(); agendar(); toast("Camada duplicada"); }),
      "ctrl+]": so(function () { if (!adsSel()) return false; ACOES.aFrente(); agendar(); }),
      "ctrl+s": so(function () { abrirExportar(); }), "ctrl+o": function () { if ($("ed").hidden) { $("arquivos").click(); return; } ACOES.maisFotos(); },
      "[": so(function () { if (!PINTA) return false; PINTA.r = Math.max(1, PINTA.r - 1); painel(); toast("Pincel " + PINTA.r); }), "]": so(function () { if (!PINTA) return false; PINTA.r = Math.min(40, PINTA.r + 1); painel(); toast("Pincel " + PINTA.r); }),
      "x": so(function () { if (!PINTA) return false; PINTA.modo = PINTA.modo === "apaga" ? "volta" : "apaga"; BWFerr.trocar(PINTA.modo === "apaga" ? "b" : "e"); }),
      "arrowleft": empurra(-0.005, 0), "arrowright": empurra(0.005, 0), "arrowup": empurra(0, -0.005), "arrowdown": empurra(0, 0.005),
      "shift+arrowleft": empurra(-0.03, 0), "shift+arrowright": empurra(0.03, 0), "shift+arrowup": empurra(0, -0.03), "shift+arrowdown": empurra(0, 0.03),
      "\\": so(function () { $("edComparar").click(); })
    });
    BWFerr.ajuda("ATALHOS DO EDITOR DE FOTOS", [["#", "EDITAR"], ["Ctrl+Z", "desfazer"], ["Ctrl+Shift+Z / Ctrl+Y", "refazer"], ["Delete", "apagar a camada ou o texto escolhido"], ["Ctrl+J", "duplicar a camada"], ["Ctrl+]", "trazer a camada para a frente"], ["← ↑ ↓ →", "mover a camada (com Shift, mais)"],
      ["#", "MÁSCARA (PINCEL / BORRACHA)"], ["[ / ]", "pincel menor / maior"], ["X", "trocar entre esconder e trazer de volta"], ["#", "ARQUIVO E VISTA"], ["\\", "antes e depois"], ["Ctrl+O", "abrir mais fotos"], ["Ctrl+S", "exportar"], ["Esc", "fechar"], ["Botão direito", "opções da foto ou da camada"], ["?", "esta lista"]]);
    BWFerr.contexto($("palco"), "canvas", function () { if (!aberto()) return []; var a = adsSel(), its = [];
      if (a) its.push({ tit: "CAMADA" }, { icone: "⧉", rot: "Duplicar camada", tecla: "Ctrl+J", fn: function () { ACOES.aDup(); agendar(); } }, { icone: "⬆", rot: "Trazer para a frente", tecla: "Ctrl+]", fn: function () { ACOES.aFrente(); agendar(); } }, { icone: "⇋", rot: "Espelhar", fn: function () { ACOES.aEsp(); agendar(); } }, { icone: "🗑", rot: "Apagar camada", tecla: "Delete", perigo: true, fn: function () { ACOES.aDel(); agendar(); } }, "-");
      its.push({ tit: "FOTO" }, { icone: "⇄", rot: "Substituir, duplicar ou excluir a foto…", fn: function () { opcoesFoto(ATUAL); } }, { icone: "◐", rot: "Antes e depois", tecla: "\\", fn: function () { $("edComparar").click(); } },
        { icone: "⟲", rot: "Remover atributos (voltar ao original)", fn: function () { removerAtributos(); } },
        { icone: "↶", rot: "Desfazer", tecla: "Ctrl+Z", fn: desfazer }, { icone: "↷", rot: "Refazer", tecla: "Ctrl+Shift+Z", fn: refazer }, { icone: "⬇", rot: "Exportar…", tecla: "Ctrl+S", fn: abrirExportar });
      return its; });
  }
  ligarFerramentasFotos();
  document.addEventListener("keydown", function (ev) {
    if ($("ed").hidden) return; var tag = (ev.target.tagName || "").toLowerCase(); if (tag === "input" || tag === "textarea") return;
    if (window.BWFerr && $("edFerr")) { if (ev.key === "Escape" && !document.querySelector(".bwf-menu,.bwf-ajuda")) { if (!$("mk").hidden) fecharMarca(); else fecharEditor(false); } return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); if (ev.shiftKey) refazer(); else desfazer(); }
    else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "y") { ev.preventDefault(); refazer(); }
    else if (ev.key === "Escape") { if (!$("mk").hidden) fecharMarca(); else fecharEditor(false); }
  });

  /* ---------- entrada de arquivos ---------- */
  $("arquivos").onchange = function () { adicionar(this.files); this.value = ""; };
  var solta = $("solta");
  ["dragenter", "dragover"].forEach(function (t) { solta.addEventListener(t, function (ev) { ev.preventDefault(); solta.classList.add("sobre"); }); });
  ["dragleave", "drop"].forEach(function (t) { solta.addEventListener(t, function () { solta.classList.remove("sobre"); }); });
  solta.addEventListener("drop", function (ev) { ev.preventDefault(); adicionar(ev.dataTransfer.files); });
  window.addEventListener("resize", function () { if (!$("ed").hidden) agendar(); });

  (async function () { await lerKit(); await migrarAntigo(); await carregarImgs(); if (!$("ed").hidden) { painel(); agendar(); } await doCriador(); })();
  /* 16/11: "ABRIR NO EDITOR" do CRIADOR IA entrega a imagem pelo IndexedDB do aparelho (bw_ponte) — nada passa pela internet */
  function doCriador() {
    if (location.hash !== "#criador" || !window.indexedDB) return Promise.resolve();
    return new Promise(function (ok) {
      var r = indexedDB.open("bw_ponte", 1); r.onupgradeneeded = function () { r.result.createObjectStore("arq"); }; r.onerror = function () { ok(); };
      r.onsuccess = function () { var t = r.result.transaction("arq", "readwrite"), st = t.objectStore("arq"), q = st.get("criador");
        q.onsuccess = function () { var v = q.result; st.delete("criador"); history.replaceState(null, "", location.pathname);
          if (v && v.blob) adicionar([new File([v.blob], v.nome || "criacao.jpg", { type: v.blob.type || "image/jpeg" })]).then(ok, ok); else ok(); };
        q.onerror = function () { ok(); }; };
    });
  }
  window.__fotos = {   // usado nos testes automáticos
    iaAtiva: iaAtiva, iaAnalisar: iaAnalisar, IA0: IA0, iaCriar: iaCriar, iaPedido: function (v) { IA_PEDIDO = v; },
    adicionar: adicionar, montar: montar, G: function () { return G; }, FOTOS: FOTOS, abrir: abrirEditor, fechar: fecharEditor, aba: irAba, auto: autoDe,
    desfazer: desfazer, refazer: refazer, gravarHist: gravarHist, hist: function () { return { n: HIST.length, pos: HPOS }; }, acao: function (k, v) { ACOES[k](v); agendar(); },
    kit: function () { return KIT; }, gravarKit: gravarKit, carregarImgs: carregarImgs, LOGOS: LOGOS, exportar: exportar, abrirExportar: abrirExportar, nomeArquivo: nomeArquivo, mascaraDe: mascaraDe, tirarFundoLogo: tirarFundoLogo,
    lay: function () { return LAY; }, opcoesFoto: opcoesFoto, adsSel: function () { return adsSel(); }, comparar: function (v, modo) { COMPARAR = !!v; if (modo) MODO_COMP = modo; botoesComp(); agendar(); },
    alvoR: alvoR, recorte: function () { return { AJM: AJM, DESENHA: !!DESENHA, PEGACOR: PEGACOR, alcas: mascAlcas() }; }, addImagemCamada: addImagemCamada, dobrarTudo: dobrarTudo, mostrarBarra: mostrarBarra, itens: function () { return itensDe(fotoAtual()).map(function (x) { return x.k; }); }, mascaraCanvas: mascaraCanvas, cam: function () { return { CAM: CAM, PINTA: PINTA, SEGURA: SEGURA, modo: MODO_COMP }; }, previa: previa
  };
  /* 21/11 — PAINÉIS LIVRES no computador: esconder (✕ / ＋ PAINEL), descolar (⇱ janela solta, arrasta pela ⠿ e estica pelo canto, ⇲ ou
     dois toques encaixa), esticar (beirada da foto) e recolher os filtros (▾). Preferência só deste aparelho (ui_fotos_paineis). */
  (function paineisLivres() {
    var ed = $("ed"), pn = ed && ed.querySelector(".ed-painel"), palco = $("palco"), faixa = $("faixa"), centro = ed && ed.querySelector(".ed-centro"); if (!pn || !palco || !centro) return;
    var S = {}; try { S = JSON.parse(localStorage.getItem("ui_fotos_paineis") || "{}") || {}; } catch (e) { S = {}; }
    function lembrar() { try { localStorage.setItem("ui_fotos_paineis", JSON.stringify(S)); } catch (e) {} }
    function pc() { return window.matchMedia("(min-width:900px)").matches; }
    var pega = document.createElement("div"); pega.className = "ed-pega"; pega.innerHTML = '<span>⠿ FERRAMENTAS</span><button type="button" data-ep="solta" title="Descolar: vira uma janela solta que você arrasta e estica" aria-label="Descolar o painel">⇱</button><button type="button" data-ep="some" title="Esconder o painel (a foto fica com a tela toda)" aria-label="Esconder o painel">✕</button>';
    pn.insertBefore(pega, pn.firstChild);
    var puxa = document.createElement("i"); puxa.className = "ed-puxa"; puxa.title = "Arraste para alargar ou estreitar o painel (até o fim = esconde)"; centro.style.position = "relative"; centro.appendChild(puxa);
    var volta = document.createElement("div"); volta.className = "ed-volta"; volta.hidden = true; volta.innerHTML = '<button type="button" title="Mostrar o painel de ferramentas" aria-label="Mostrar o painel de ferramentas"><b>▸</b><span>FERRAMENTAS</span></button>'; centro.appendChild(volta);
    var fbt = null; if (faixa) { fbt = document.createElement("button"); fbt.type = "button"; fbt.className = "ed-faixa-bt"; fbt.title = "Recolher ou mostrar os filtros"; }
    function aplicar() {
      var p = pc(); ed.classList.toggle("sem-painel", p && !!S.oculto); ed.classList.toggle("painel-solto", p && !!S.solto && !S.oculto); pn.classList.toggle("solto", p && !!S.solto && !S.oculto);
      if (p && S.solto && !S.oculto) { var so = S.solto; pn.style.left = lim(so.x, 0, innerWidth - 80) + "px"; pn.style.top = lim(so.y, 0, innerHeight - 40) + "px"; pn.style.width = lim(so.w || 412, 300, innerWidth - 16) + "px"; pn.style.height = lim(so.h || 520, 260, innerHeight - 16) + "px"; }
      else { pn.style.left = pn.style.top = pn.style.height = ""; pn.style.width = ""; }
      if (p && S.larg && !S.solto) ed.style.setProperty("--ed-larg", S.larg + "px"); else ed.style.removeProperty("--ed-larg");
      volta.hidden = !(p && S.oculto); pega.querySelector('[data-ep="solta"]').textContent = S.solto ? "⇲" : "⇱";
      if (faixa && fbt) { if ((fbt.parentNode !== faixa || faixa.firstChild !== fbt) && [].some.call(faixa.children, function (x) { return x !== fbt; })) faixa.insertBefore(fbt, faixa.firstChild); faixa.classList.toggle("recolhida", p && !!S.semFiltros); fbt.textContent = S.semFiltros ? "▸ FILTROS" : "▾"; }
      window.dispatchEvent(new Event("resize")); }
    pega.addEventListener("click", function (e) { var b = e.target.closest("[data-ep]"); if (!b) return;
      if (b.dataset.ep === "some") S.oculto = 1; else if (S.solto) delete S.solto; else { var r = pn.getBoundingClientRect(); S.solto = {x: Math.round(r.left + 30), y: Math.round(r.top + 40), w: Math.round(r.width), h: Math.round(Math.min(r.height, innerHeight * 0.75))}; }
      lembrar(); aplicar(); });
    pega.addEventListener("dblclick", function (e) { if (e.target.closest("button") || !S.solto) return; delete S.solto; lembrar(); aplicar(); });
    volta.addEventListener("click", function () { delete S.oculto; lembrar(); aplicar(); });
    if (fbt) fbt.addEventListener("click", function () { S.semFiltros = S.semFiltros ? 0 : 1; lembrar(); aplicar(); });
    if (fbt && window.MutationObserver) new MutationObserver(function () { if (faixa.firstChild !== fbt && faixa.children.length) faixa.insertBefore(fbt, faixa.firstChild); }).observe(faixa, {childList: true});
    var mv = null;
    pega.addEventListener("pointerdown", function (e) { if (e.target.closest("button") || !S.solto || !pc()) return; mv = {x: e.clientX, y: e.clientY, x0: S.solto.x, y0: S.solto.y}; try { pega.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    pega.addEventListener("pointermove", function (e) { if (!mv) return; S.solto.x = Math.round(lim(mv.x0 + e.clientX - mv.x, 0, innerWidth - 80)); S.solto.y = Math.round(lim(mv.y0 + e.clientY - mv.y, 0, innerHeight - 40)); pn.style.left = S.solto.x + "px"; pn.style.top = S.solto.y + "px"; });
    var fim = function () { if (!mv) return; mv = null; lembrar(); }; pega.addEventListener("pointerup", fim); pega.addEventListener("pointercancel", fim);
    if (window.ResizeObserver) new ResizeObserver(function () { if (!S.solto || !pn.classList.contains("solto")) return; var r = pn.getBoundingClientRect(); if (Math.abs(r.width - S.solto.w) > 2 || Math.abs(r.height - S.solto.h) > 2) { S.solto.w = Math.round(r.width); S.solto.h = Math.round(r.height); lembrar(); window.dispatchEvent(new Event("resize")); } }).observe(pn);
    var ar = null;
    puxa.addEventListener("pointerdown", function (e) { ar = {x: e.clientX, w: pn.getBoundingClientRect().width}; puxa.classList.add("on"); try { puxa.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    puxa.addEventListener("pointermove", function (e) { if (!ar) return; var w = Math.round(ar.w + (e.clientX - ar.x)); if (w < 260) { S.oculto = 1; delete S.larg; ar = null; puxa.classList.remove("on"); lembrar(); aplicar(); return; } S.larg = Math.min(w, Math.round(innerWidth * 0.5)); ed.style.setProperty("--ed-larg", S.larg + "px"); window.dispatchEvent(new Event("resize")); });
    var fimA = function () { if (!ar) return; ar = null; puxa.classList.remove("on"); lembrar(); }; puxa.addEventListener("pointerup", fimA); puxa.addEventListener("pointercancel", fimA);
    puxa.addEventListener("dblclick", function () { delete S.larg; lembrar(); aplicar(); });
    window.addEventListener("resize", function () { var p = pc(); if (p !== aplicar._p) { aplicar._p = p; aplicar(); } });
    aplicar._p = pc(); aplicar();
    window.__fotosPaineis = {estado: function () { return JSON.parse(JSON.stringify(S)); }};
  })();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () { });
})();
