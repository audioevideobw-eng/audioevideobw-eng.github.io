/* FOTO COLAGEM (28/11/2026, Claude) — montagens e colagens de fotos, paradas ou com movimento.
   Pedido do dono: "estude os formatos e sistemas de colagem de fotos (Canva) e crie uma ferramenta com o nosso padrão de qualidade e fluidez,
   modelos prontos e visual realista" + "motion e animações das fotos: a colagem sendo montada aos poucos, efeitos, overlays, ícones".
   Tudo é DESENHO PRÓPRIO em canvas 2D (nenhum modelo, arte ou nome de terceiros): grades, mosaico, diagonal, coração, fotos soltas e
   estilos realistas (polaroid, moldura de galeria, scrapbook com fita, papel rasgado, filme 35 mm, cabine de fotos, varal, neon).
   Os ícones animados e os efeitos de tela vêm do motor do convite animado (assets/convite-anim.js).
   NADA sai do aparelho: as fotos ficam no IndexedDB bw_colagem; este arquivo não envia nada para a internet nem para a conta. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var TAU = Math.PI * 2;
  var uid = function (p) { return (p || "f") + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  function aviso(t, erro) { if (window.BWAviso) BWAviso(t, erro ? "erro" : ""); }   /* aviso único do ecossistema (PENTE FINO 207) */
  function h(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }   /* número "aleatório" que sempre dá o mesmo */
  var LIB_PDF = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";

  /* ================= FORMATOS ================= */
  var FORMATOS = [
    ["post", "Feed 4:5", 1080, 1350], ["quadrado", "Quadrado 1:1", 1080, 1080], ["story", "Story / Reels 9:16", 1080, 1920], ["paisagem", "Paisagem 16:9", 1920, 1080],
    ["car45", "Carrossel contínuo 4:5", 1080, 1350], ["car11", "Carrossel contínuo 1:1", 1080, 1080],
    ["feed3", "3 posts do feed (carrossel)", 3240, 1350], ["grade9", "Grade 3×3 do feed", 3240, 4050],
    ["a5", "A5 para imprimir", 1748, 2480], ["a4", "A4 para imprimir", 2480, 3508], ["a4h", "A4 deitado", 3508, 2480], ["a3", "A3 pôster", 3508, 4961],
    ["livre", "✎ Personalizado…", 1080, 1080]];
  var PAPEL_PT = { a5: [419.53, 595.28], a4: [595.28, 841.89], a4h: [841.89, 595.28], a3: [841.89, 1190.55] };
  var PARTES = { feed3: [3, 1], grade9: [3, 3] };
  /* CARROSSEL CONTÍNUO (28/11, pedido do dono): N slides lado a lado que formam UMA imagem — ao deslizar no Instagram, as fotos passam de um slide para o
     outro. O projeto inteiro é desenhado de uma vez (largura = N × 1080) e partido em N slides na hora de salvar. Até 10 slides (o iPhone não abre
     canvas maior que ~16 milhões de pixels). */
  var SL_MAX = 10;
  function ehCar(p) { return /^car(45|11)$/.test((p || P).formato || ""); }
  function nSlides(p) { p = p || P; if (ehCar(p)) return lim(Math.round(+p.slides || 5), 2, SL_MAX); if (PARTES[p.formato]) return PARTES[p.formato][0]; return Math.max(1, Math.round((p.w || 1) / (p.h || 1))); }
  function ajustarTam(p) { if (p.formato === "livre") return; var f = fmtDe(p.formato); p.w = ehCar(p) ? f[2] * nSlides(p) : f[2]; p.h = f[3]; }
  function partesDe(p) { p = p || P; if (ehCar(p)) return [nSlides(p), 1]; return PARTES[p.formato] || (p.w > p.h * 1.6 ? [Math.round(p.w / p.h), 1] : [1, 1]); }

  /* ================= LAYOUTS (em fração da área das fotos) ================= */
  function R(x, y, w, hh, r) { return { x: x, y: y, w: w, h: hh, r: r || 0 }; }
  function Pg(pts) { var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys);
    return { x: x0, y: y0, w: Math.max.apply(0, xs) - x0, h: Math.max.apply(0, ys) - y0, r: 0, poly: pts }; }
  function grade(c, l) { var o = []; for (var j = 0; j < l; j++) for (var i = 0; i < c; i++) o.push(R(i / c, j / l, 1 / c, 1 / l)); return o; }
  function coracaoCels() { var o = [], C = 9, L = 8; for (var j = 0; j < L; j++) for (var i = 0; i < C; i++) { var cx = (i + 0.5) / C, cy = (j + 0.5) / L, X = (cx - 0.5) * 2.5, Y = (0.42 - cy) * 2.5 + 0.1, a = X * X + Y * Y - 1; if (a * a * a - X * X * Y * Y * Y <= 0.02) o.push(R(i / C, j / L, 1 / C, 1 / L)); } return o; }
  function L(id, nome, cels, ext) { return Object.assign({ id: id, nome: nome, cels: cels }, ext || {}); }
  var LAYOUTS = [
    L("1", "1 foto", [R(0, 0, 1, 1)]),
    L("2v", "2 lado a lado", grade(2, 1)), L("2h", "2 em cima e embaixo", grade(1, 2)),
    L("3a", "1 grande + 2", [R(0, 0, 0.6, 1), R(0.6, 0, 0.4, 0.5), R(0.6, 0.5, 0.4, 0.5)]),
    L("3b", "grande em cima + 2", [R(0, 0, 1, 0.6), R(0, 0.6, 0.5, 0.4), R(0.5, 0.6, 0.5, 0.4)]),
    L("3c", "3 colunas", grade(3, 1)), L("3d", "3 faixas", grade(1, 3)),
    L("4", "2 × 2", grade(2, 2)),
    L("4a", "grande + 3 embaixo", [R(0, 0, 1, 0.62), R(0, 0.62, 1 / 3, 0.38), R(1 / 3, 0.62, 1 / 3, 0.38), R(2 / 3, 0.62, 1 / 3, 0.38)]),
    L("4b", "grande + 3 ao lado", [R(0, 0, 0.62, 1), R(0.62, 0, 0.38, 1 / 3), R(0.62, 1 / 3, 0.38, 1 / 3), R(0.62, 2 / 3, 0.38, 1 / 3)]),
    L("4c", "4 tiras", grade(4, 1)),
    L("5", "2 + 3", [R(0, 0, 0.5, 0.5), R(0.5, 0, 0.5, 0.5), R(0, 0.5, 1 / 3, 0.5), R(1 / 3, 0.5, 1 / 3, 0.5), R(2 / 3, 0.5, 1 / 3, 0.5)]),
    L("5m", "mosaico de 5", [R(0, 0, 0.5, 0.36), R(0.5, 0, 0.5, 0.56), R(0, 0.36, 0.5, 0.64), R(0.5, 0.56, 0.25, 0.44), R(0.75, 0.56, 0.25, 0.44)]),
    L("6", "3 × 2", grade(3, 2)), L("6v", "2 × 3", grade(2, 3)),
    L("7", "grande + 6", [R(0, 0, 0.5, 1)].concat(grade(2, 3).map(function (c) { return R(0.5 + c.x * 0.5, c.y, c.w * 0.5, c.h); }))),
    L("mosaico", "mosaico de 7", [R(0, 0, 0.4, 0.3), R(0.4, 0, 0.6, 0.45), R(0, 0.3, 0.4, 0.4), R(0.4, 0.45, 0.3, 0.25), R(0.7, 0.45, 0.3, 0.25), R(0, 0.7, 0.4, 0.3), R(0.4, 0.7, 0.6, 0.3)]),
    L("faixa", "faixa central", [R(0, 0, 1, 0.26), R(0, 0.26, 0.5, 0.48), R(0.5, 0.26, 0.5, 0.48), R(0, 0.74, 1, 0.26)]),
    L("8", "4 × 2", grade(4, 2)), L("9", "3 × 3", grade(3, 3)), L("12", "4 × 3", grade(4, 3)), L("16", "4 × 4", grade(4, 4)),
    L("d2", "diagonal 2", [Pg([[0, 0], [1, 0], [0, 1]]), Pg([[1, 0], [1, 1], [0, 1]])]),
    L("d3", "diagonal 3", [Pg([[0, 0], [0.42, 0], [0.3, 1], [0, 1]]), Pg([[0.42, 0], [0.78, 0], [0.66, 1], [0.3, 1]]), Pg([[0.78, 0], [1, 0], [1, 1], [0.66, 1]])]),
    L("x4", "X em 4", [Pg([[0, 0], [1, 0], [0.5, 0.5]]), Pg([[1, 0], [1, 1], [0.5, 0.5]]), Pg([[1, 1], [0, 1], [0.5, 0.5]]), Pg([[0, 1], [0, 0], [0.5, 0.5]])]),
    L("circulos", "bolhas", [R(0.02, 0.04, 0.58, 0.58), R(0.58, 0.06, 0.4, 0.4), R(0.56, 0.5, 0.42, 0.42), R(0.1, 0.6, 0.38, 0.38)], { forma: "circulo" }),
    L("coracao", "coração de fotos", coracaoCels(), { repete: true }),
    L("solto3", "3 soltas", [R(0.04, 0.04, 0.56, 0.56, -8), R(0.42, 0.18, 0.56, 0.56, 6), R(0.12, 0.44, 0.56, 0.56, 3)], { solto: true }),
    L("solto5", "5 soltas", [R(0.02, 0.02, 0.48, 0.46, -9), R(0.5, 0.02, 0.48, 0.46, 7), R(0.26, 0.28, 0.48, 0.46, -2), R(0.02, 0.54, 0.48, 0.46, 6), R(0.5, 0.54, 0.48, 0.46, -7)], { solto: true }),
    L("solto7", "7 soltas", [R(0, 0, 0.4, 0.33, -7), R(0.32, 0.02, 0.4, 0.33, 5), R(0.6, 0, 0.4, 0.33, -4), R(0.06, 0.34, 0.4, 0.33, 4), R(0.54, 0.34, 0.4, 0.33, -6), R(0.02, 0.67, 0.4, 0.33, -3), R(0.56, 0.67, 0.4, 0.33, 7)], { solto: true }),
    L("pano5", "panorama de 5", [R(0.005, 0.06, 0.21, 0.88, -6), R(0.2, 0.04, 0.21, 0.88, 4), R(0.395, 0.08, 0.21, 0.88, -3), R(0.59, 0.04, 0.21, 0.88, 5), R(0.785, 0.06, 0.21, 0.88, -4)], { solto: true }),
    L("varal", "varal com 6", [R(0.02, 0.1, 0.31, 0.34, -5), R(0.345, 0.12, 0.31, 0.34, 3), R(0.67, 0.1, 0.31, 0.34, -2), R(0.02, 0.6, 0.31, 0.34, 4), R(0.345, 0.62, 0.31, 0.34, -4), R(0.67, 0.6, 0.31, 0.34, 3)], { solto: true, varal: [0.1, 0.6] }),
    L("tira", "tira de cabine", grade(1, 4), { tira: true })
  ];
  /* layouts de CARROSSEL: gerados para N slides (frações da largura TODA; u = 1 slide) — fotos que cruzam a emenda entre os slides */
  function geraCruza(n) { var u = 1 / n, o = []; for (var k = 0; k < n; k++) { o.push(R(k * u + (k % 2 ? 0.3 : 0.2) * u, k % 2 ? 0.36 : 0.08, 0.5 * u, 0.56, k % 2 ? 2 : -2)); if (k < n - 1) o.push(R((k + 1) * u - 0.15 * u, k % 2 ? 0.06 : 0.68, 0.3 * u, 0.25, k % 2 ? -4 : 4)); } return o; }
  function geraPolaroid(n) { var u = 1 / n, o = []; for (var j = 0; j < 2 * n - 1; j++) o.push(R((j + 1) * 0.5 * u - 0.22 * u, j % 2 ? 0.44 : 0.1, 0.44 * u, 0.46, (h(j * 3.1) - 0.5) * 12)); return o; }
  function geraMosaico(n) { var nc = Math.max(2, Math.round(n * 1.5)), o = []; for (var c = 0; c < nc; c++) { var x = c / nc, w = 1 / nc; if (c % 3 === 1) o.push(R(x, 0, w, 1)); else { var cut = c % 3 ? 0.62 : 0.42; o.push(R(x, 0, w, cut)); o.push(R(x, cut, w, 1 - cut)); } } return o; }
  var DUMP = [[R(0, 0, 0.58, 0.62), R(0.58, 0, 0.42, 0.38), R(0.58, 0.38, 0.42, 0.62), R(0, 0.62, 0.58, 0.38)], [R(0, 0, 0.4, 1), R(0.4, 0, 0.6, 0.5), R(0.4, 0.5, 0.3, 0.5), R(0.7, 0.5, 0.3, 0.5)],
    [R(0, 0, 1, 0.45), R(0, 0.45, 0.5, 0.55), R(0.5, 0.45, 0.5, 0.55)], [R(0, 0, 0.5, 0.5), R(0.5, 0, 0.5, 0.5), R(0, 0.5, 1, 0.5)]];
  function geraDump(n) {   /* mosaico colado de ponta a ponta + um cartão inclinado em cada emenda (fica por cima) */
    var u = 1 / n, o = [];
    for (var k = 0; k < n; k++) DUMP[k % DUMP.length].forEach(function (c) { o.push(Object.assign(R((k + c.x) * u, c.y, c.w * u, c.h), { base: true })); });
    for (var j = 1; j < n; j++) o.push(Object.assign(R(j * u - 0.21 * u, j % 2 ? 0.1 : 0.42, 0.42 * u, 0.48, j % 2 ? -6 : 5), { carta: true }));
    if (n === 1) o.push(Object.assign(R(0.55, 0.45, 0.4, 0.48, 5), { carta: true }));
    return o;
  }
  function geraDumpLeve(n) {   /* mosaico com respiro: as fotos de base menores, e 2 cartões por emenda (um em cima, outro embaixo) */
    var u = 1 / n, o = [];
    for (var k = 0; k < n; k++) DUMP[(k + 1) % DUMP.length].forEach(function (c) { o.push(Object.assign(R((k + c.x) * u, c.y, c.w * u, c.h), { base: true })); });
    for (var j = 1; j < n; j++) { o.push(Object.assign(R(j * u - 0.17 * u, 0.04, 0.34 * u, 0.4, -4), { carta: true })); o.push(Object.assign(R(j * u - 0.15 * u, 0.56, 0.3 * u, 0.38, 6), { carta: true })); }
    return o;
  }
  function geraFundoFoto(n) {   /* 1 foto de fundo atravessando todos os slides + cartões por cima (um no meio de cada slide, um em cada emenda) */
    var u = 1 / n, o = [Object.assign(R(0, 0, 1, 1), { base: true })];
    for (var k = 0; k < n; k++) o.push(Object.assign(R(k * u + 0.2 * u, k % 2 ? 0.44 : 0.1, 0.4 * u, 0.44, k % 2 ? 4 : -4), { carta: true }));
    for (var j = 1; j < n; j++) o.push(Object.assign(R(j * u - 0.16 * u, j % 2 ? 0.08 : 0.5, 0.32 * u, 0.36, j % 2 ? -7 : 6), { carta: true }));
    return o;
  }
  function geraRecap(n) {   /* resumo de evento: espaço de título em cima de cada slide; 1 foto grande ou 2 empilhadas; uma foto pequena em cada emenda */
    var u = 1 / n, o = [];
    for (var k = 0; k < n; k++) { if (k === 0) o.push(R(0.08 * u, 0.46, 0.84 * u, 0.48)); else if (k % 2) { o.push(R(k * u + 0.07 * u, 0.3, 0.86 * u, 0.32)); o.push(R(k * u + 0.07 * u, 0.64, 0.86 * u, 0.3)); } else o.push(R(k * u + 0.07 * u, 0.3, 0.86 * u, 0.64)); }
    for (var j = 1; j < n; j++) o.push(Object.assign(R(j * u - 0.12 * u, j % 2 ? 0.12 : 0.18, 0.24 * u, 0.22, j % 2 ? -5 : 5), { carta: true }));
    return o;
  }
  function geraDiagonal(n) {   /* faixas inclinadas atravessando os slides (resumo de culto, show, treino) */
    var m = n * 2, u = 1 / n, d = 0.16 * u, o = [];
    for (var k = 0; k < m; k++) { var x0 = k / m, x1 = (k + 1) / m, c = function (v) { return lim(v, 0, 1); }; o.push(Pg([[c(x0 + d), 0], [c(x1 + d), 0], [c(x1 - d), 1], [c(x0 - d), 1]])); }
    return o;
  }
  function geraVitrine(n) { var u = 1 / n, o = []; for (var k = 0; k < n; k++) o.push(R(k * u + 0.12 * u, 0.24, 0.76 * u, 0.52)); return o; }   /* um produto / prato / serviço por slide */
  function geraTexto(n) { var u = 1 / n, o = []; for (var k = 0; k < n; k++) o.push(Object.assign(R(k * u + (k % 2 ? 0.08 : 0.48) * u, k % 2 ? 0.08 : 0.5, 0.44 * u, 0.42, k % 2 ? -4 : 4), { carta: true })); return o; }   /* frase grande + 1 foto por slide */
  function geraEquipe(n) { var u = 1 / n, o = []; for (var k = 0; k < n; k++) o.push(Object.assign(R(k * u + 0.18 * u, 0.2, 0.64 * u, 0.62, k % 2 ? 3 : -3), { carta: true })); return o; }   /* um retrato por slide (equipe, depoimentos) */
  [L("carDump", "carrossel: photo dump", [], { gera: geraDump, car: true }),
    L("carDiagonal", "carrossel: faixas inclinadas", [], { gera: geraDiagonal, car: true }), L("carVitrine", "carrossel: 1 produto por slide", [], { gera: geraVitrine, car: true }),
    L("carTexto", "carrossel: frase + foto", [], { gera: geraTexto, car: true }), L("carEquipe", "carrossel: 1 retrato por slide", [], { gera: geraEquipe, car: true }),
    L("carFundo", "carrossel: foto de fundo + cartões", [], { gera: geraFundoFoto, car: true }), L("carRecap", "carrossel: resumo de evento", [], { gera: geraRecap, car: true }),
    L("carMuitas", "carrossel: muitas fotos", [], { gera: function (n) { return grade(n * 3, 4); }, car: true }), L("carDump2", "carrossel: photo dump com 2 cartões", [], { gera: geraDumpLeve, car: true }),
    L("carCruza", "carrossel: fotos cruzando", [], { gera: geraCruza, car: true, solto: true }), L("carPolaroid", "carrossel: polaroids em linha", [], { gera: geraPolaroid, car: true, solto: true }),
    L("carMosaico", "carrossel: mosaico contínuo", [], { gera: geraMosaico, car: true }), L("carFilme", "carrossel: filme contínuo", [], { gera: function (n) { return grade(Math.max(2, n * 2), 1); }, car: true }),
    L("carGrade", "carrossel: grade contínua", [], { gera: function (n) { return grade(Math.max(2, n * 2), 2); }, car: true }), L("carPano", "carrossel: 1 panorama", [], { gera: function () { return [R(0, 0, 1, 1)]; }, car: true })
  ].forEach(function (l) { LAYOUTS.push(l); });
  var LAY = {}; LAYOUTS.forEach(function (l) { LAY[l.id] = l; });
  var GERADOS = {};
  function layDe(p) { p = p || P; var l = LAY[p.layout] || LAYOUTS[0]; if (!l.gera) return l; var n = nSlides(p), k = l.id + "|" + n; return GERADOS[k] || (GERADOS[k] = Object.assign({}, l, { cels: l.gera(n) })); }

  var ESTILOS = [["limpo", "Limpo"], ["polaroid", "Polaroid"], ["galeria", "Moldura de galeria"], ["scrap", "Scrapbook com fita"], ["rasgado", "Papel rasgado"],
    ["filme", "Filme 35 mm"], ["cabine", "Cabine de fotos"], ["varal", "Varal com prendedor"], ["neon", "Neon"],
    ["borda", "Borda branca"], ["polacoracao", "Polaroid com coração"], ["alfinete", "Alfinete vermelho"], ["alfineteouro", "Alfinete dourado"], ["ouro", "Filete dourado"], ["luzinhas", "Lâmpadas piscando"], ["nevado", "Neve em cima"], ["enfeite", "Bola de Natal"]];
  var FORMAS = [["ret", "Reta"], ["redondo", "Arredondada"], ["circulo", "Círculo"], ["coracao", "Coração"], ["hex", "Hexágono"], ["arco", "Arco"], ["estrela", "Estrela"]];
  var FUNDOS = [["cor", "Cor lisa"], ["degrade", "Degradê"], ["papel", "Papel"], ["kraft", "Papel kraft"], ["linho", "Linho"], ["cortica", "Cortiça"], ["madeira", "Madeira"],
    ["marmore", "Mármore"], ["lousa", "Lousa"], ["concreto", "Concreto"], ["bolinhas", "Bolinhas"], ["listras", "Listras"], ["foto", "Foto desfocada"]];
  var COR_FUNDO = { papel: ["#f4efe6", "#e3dccd"], kraft: ["#c8a27a", "#a7825c"], linho: ["#e9e2d6", "#d6ccbb"], cortica: ["#b9875a", "#8f6440"], madeira: ["#8a5a36", "#5e3a20"], marmore: ["#f2f1ee", "#d9d7d2"], lousa: ["#2c3a33", "#1d2622"], concreto: ["#9a9a96", "#6f6f6b"] };   /* textura escolhida já vem na cor dela (antes ficava com a cor do modelo: kraft roxo) */
  var FILTROS = [["", "Normal"], ["pb", "P&B"], ["sepia", "Sépia"], ["quente", "Quente"], ["frio", "Frio"], ["vivo", "Vívido"], ["vintage", "Vintage"], ["desbotado", "Desbotado"], ["noir", "Noir"], ["dourado", "Dourado"]];
  var FONTES = [["Playfair Display", 700], ["Montserrat", 800], ["Great Vibes", 400], ["Pacifico", 400], ["Bebas Neue", 400], ["Caveat", 700], ["Dancing Script", 700],
    ["Anton", 400], ["Poppins", 800], ["Cinzel", 700], ["Lobster", 400], ["Fredoka", 600], ["Permanent Marker", 400], ["Inter", 700], ["Mountains of Christmas", 700], ["Kaushan Script", 400]];
  var TFUNDOS = [["", "Sem fundo"], ["sombra", "Sombra"], ["etiqueta", "Etiqueta"], ["faixa", "Faixa"], ["fita", "Fita adesiva"], ["contorno", "Contorno"]];
  var ENTRADAS = [["montar", "Montando aos poucos"], ["cair", "Caindo na mesa"], ["voar", "Voando das bordas"], ["zoom", "Surgindo (zoom)"], ["girar", "Girando"],
    ["virar", "Virando o cartão"], ["deslizar", "Deslizando"], ["revelar", "Cortina"], ["pilha", "Saindo da pilha"], ["flash", "Flash de câmera"], ["nenhuma", "Sem entrada"]];
  var MOVS = [["kenburns", "Zoom lento nas fotos"], ["respirar", "Respirando"], ["flutuar", "Flutuando"], ["parado", "Parado"]];
  var ORDENS = [["ordem", "Na ordem"], ["aleatoria", "Aleatória"], ["centro", "Do centro para fora"], ["juntas", "Todas juntas"]];
  var TXTENT = [["subir", "Subindo"], ["zoom", "Zoom"], ["digitar", "Digitando"], ["surgir", "Surgindo"], ["nenhum", "Já aparece"]];
  var MOVADES = [["", "Parado"], ["flutuar", "Flutuar"], ["pulsar", "Pulsar"], ["balancar", "Balançar"], ["girar", "Girar"]];
  var EMOJIS = ["❤️", "💛", "💙", "✨", "⭐", "🌟", "🎉", "🎈", "🎂", "🥂", "🌸", "🌻", "🌿", "🍃", "☀️", "🌙", "📸", "🎬", "🎵", "✈️", "🗺️", "🏖️", "⛰️", "🐶", "🐱", "👶", "💍", "🎓", "🎄", "🎁", "⚽", "🏆", "🍕", "☕", "😍", "😂", "👏", "🙌", "🔥", "💯"];
  var FIGURAS = [["fala", "Balão de conversa"], ["bilhete", "Bilhete de caderno"], ["rasgo", "Tira de papel rasgado"], ["fita", "Fita adesiva"], ["alfinete", "Alfinete"], ["clipe", "Clipe"], ["coracao", "Coração"], ["estrela", "Estrela"], ["seta", "Seta desenhada"], ["circulo", "Círculo à mão"], ["etiqueta", "Etiqueta de data"]];

  /* ================= MODELOS PRONTOS (combinações próprias: layout + estilo + fundo + textos) ================= */
  var CATS = [["todos", "Todos"], ["natal", "🎄 Natal"], ["anonovo", "🎆 Ano Novo"], ["familia", "Família e amigos"], ["viagem", "Viagem"], ["aniversario", "Aniversário"], ["bebe", "Bebê"], ["casamento", "Casamento e amor"],
    ["formatura", "Formatura e escola"], ["datas", "Datas especiais"], ["evento", "Eventos e empresa"], ["mood", "Moodboard"], ["carrossel", "Carrossel contínuo"], ["insta", "Instagram"], ["antes", "Antes e depois"],
    ["pet", "Pet"], ["comida", "Comida"], ["esporte", "Esporte"], ["moda", "Moda e beleza"]];
  function T(t, y, s, fonte, cor, extra) { var f = FONTES.filter(function (q) { return q[0] === fonte; })[0] || FONTES[0]; return Object.assign({ t: t, x: 0.5, y: y, s: s, fonte: f[0], peso: f[1], cor: cor, fundo: "", fcor: "#ffffff", al: "center", r: 0 }, extra || {}); }
  function A(e, x, y, s, extra) { return Object.assign({ k: /^[a-z]/.test(e) ? (window.BWConviteAnim && BWConviteAnim.ITENS[e] ? "ico" : "fig") : "emo", e: e, x: x, y: y, s: s, ex: 1, ey: 1, r: 0, mov: "" }, extra || {}); }
  function M(id, nome, cat, lay, est, fundo, o) {
    return Object.assign({ id: id, nome: nome, cat: cat, layout: lay, estilo: est, fundo: fundo, gap: 1.4, margem: 4, cantos: 0, forma: "ret", giro: 0, cor: "#FBFAF6", sombra: true, topo: 0, base: 0, fmt: "post", textos: [], ades: [], over: [], anim: { entrada: "montar", mov: "kenburns" } }, o || {});
  }
  function B(e, x, y, s, txt, extra) { return A(e, x, y, s, Object.assign({ txt: txt, k: "fig" }, extra || {})); }   /* figura com texto (balão, bilhete, tira de papel) */
  function MC4(id, nome, lay, est, fundo, o) { return MC(id, nome, lay, est, fundo, Object.assign({ fmt: "car11", slides: 4, car: { num: false, deslize: false, linha: false } }, o || {})); }   /* photo dump: 4 slides 1:1 (x dos itens: slide k = (k + 0,5) / 4) */
  /* textos em série, um por slide: SL(["a","b"], n, y, s, fonte, cor, extra) */
  function SL(lista, n, y, sz, fonte, cor, extra) { return lista.map(function (t, k) { return t ? T(t, y, sz, fonte, cor, Object.assign({ x: (k + 0.5) / n }, extra || {})) : null; }).filter(Boolean); }
  var PARADO = { entrada: "nenhuma", mov: "parado" };
  function MC(id, nome, lay, est, fundo, o) {   /* modelo de carrossel contínuo: 5 slides 4:5; x dos textos em fração da largura toda (slide k: centro em (k + 0,5) / 5) */
    return M(id, nome, "carrossel", lay, est, fundo, Object.assign({ fmt: "car45", slides: 5, car: { num: true, deslize: true, linha: false } }, o || {}));
  }
  var MODELOS = [
    M("fam-polaroid", "Polaroids da família", "familia", "solto5", "polaroid", { t: "madeira", c1: "#8a5a36", c2: "#5e3a20" }, { giro: 4, textos: [T("Nossa família", 0.955, 0.06, "Caveat", "#fff8ec", { fundo: "sombra" })], ades: [A("❤️", 0.88, 0.9, 0.07)], anim: { entrada: "cair", mov: "respirar" } }),
    M("fam-grade", "Grade clássica", "familia", "4", "limpo", { t: "cor", c1: "#ffffff", c2: "#f2efe9" }, { gap: 1.2, margem: 3.5, cantos: 1.5, topo: 13, textos: [T("MOMENTOS EM FAMÍLIA", 0.065, 0.055, "Montserrat", "#1f2430")], anim: { entrada: "montar", mov: "kenburns" } }),
    M("amigos-varal", "Varal dos amigos", "familia", "varal", "varal", { t: "linho", c1: "#efe6d6", c2: "#d9cbb3" }, { textos: [T("os melhores dias", 0.5, 0.075, "Dancing Script", "#5a3d2b")], anim: { entrada: "cair", mov: "respirar" } }),
    M("amigos-cabine", "Cabine de fotos", "familia", "tira", "cabine", { t: "listras", c1: "#ff6f91", c2: "#ffc2d1" }, { fmt: "story", margem: 14, gap: 1.6, textos: [T("PHOTO BOOTH", 0.05, 0.06, "Bebas Neue", "#ffffff", { fundo: "sombra" })], ades: [A("📸", 0.86, 0.94, 0.08)], anim: { entrada: "flash", mov: "parado" } }),
    M("viagem-scrap", "Diário de viagem", "viagem", "solto5", "scrap", { t: "kraft", c1: "#c8a27a", c2: "#a7825c" }, { topo: 11, giro: 5, textos: [T("Diário de viagem", 0.065, 0.06, "Permanent Marker", "#2a2016", { fundo: "fita" })], ades: [A("✈️", 0.9, 0.08, 0.07), A("🗺️", 0.1, 0.92, 0.07), A("etiqueta", 0.8, 0.93, 0.12)], anim: { entrada: "cair", mov: "kenburns" } }),
    M("viagem-filme", "Rolo de filme", "viagem", "4c", "filme", { t: "cor", c1: "#141416", c2: "#000" }, { fmt: "paisagem", margem: 4, gap: 0.6, topo: 12, textos: [T("ROAD TRIP 2026", 0.075, 0.07, "Bebas Neue", "#f4d58d")], anim: { entrada: "deslizar", mov: "kenburns" } }),
    M("viagem-postal", "Cartão-postal", "viagem", "4a", "limpo", { t: "papel", c1: "#f4ecdc", c2: "#e8dcc4" }, { gap: 1.6, margem: 5, cantos: 1, base: 12, textos: [T("Lembranças de", 0.905, 0.04, "Dancing Script", "#7a5230"), T("PRAIA DO SOL", 0.955, 0.07, "Bebas Neue", "#2a5d84")], ades: [A("☀️", 0.88, 0.92, 0.07)], anim: { entrada: "zoom", mov: "kenburns" } }),
    M("viagem-mapa", "Aventura em mosaico", "viagem", "mosaico", "limpo", { t: "cor", c1: "#0f2a36", c2: "#091a22" }, { gap: 1, margem: 2.5, cantos: 2, textos: [T("AVENTURA", 0.5, 0.11, "Anton", "#ffffff", { fundo: "sombra" })], over: ["folhas"], anim: { entrada: "pilha", mov: "kenburns" } }),
    M("niver-festa", "Festa de aniversário", "aniversario", "5", "limpo", { t: "degrade", c1: "#ff7eb3", c2: "#7c5cff" }, { gap: 1.6, margem: 4, cantos: 3, topo: 14, textos: [T("Feliz aniversário!", 0.07, 0.07, "Pacifico", "#ffffff", { fundo: "sombra" })], ades: [A("🎈", 0.1, 0.06, 0.08, { mov: "flutuar" }), A("🎂", 0.9, 0.06, 0.08, { mov: "pulsar" })], over: ["confete"], anim: { entrada: "zoom", mov: "respirar" } }),
    M("niver-polaroid", "Polaroids do niver", "aniversario", "solto3", "polaroid", { t: "bolinhas", c1: "#fff3c4", c2: "#ffcf5c" }, { giro: 5, textos: [T("30 anos", 0.92, 0.09, "Lobster", "#e63973", { fundo: "sombra" })], ades: [A("balao", 0.88, 0.12, 0.2), A("🎉", 0.12, 0.9, 0.08)], over: ["baloes"], anim: { entrada: "cair", mov: "respirar" } }),
    M("niver-coracao", "Coração de lembranças", "aniversario", "coracao", "limpo", { t: "cor", c1: "#fff0f3", c2: "#ffd6e0" }, { gap: 0.5, margem: 6, base: 10, textos: [T("Com amor", 0.93, 0.065, "Great Vibes", "#c2185b")], anim: { entrada: "montar", mov: "parado" } }),
    M("bebe-mes", "Primeiro ano do bebê", "bebe", "12", "limpo", { t: "cor", c1: "#f6f1ea", c2: "#ebe3d6" }, { gap: 1.2, margem: 4, cantos: 50, forma: "circulo", topo: 12, textos: [T("meu primeiro ano", 0.06, 0.06, "Dancing Script", "#7b6a58")], ades: [A("👶", 0.92, 0.95, 0.06)], anim: { entrada: "montar", mov: "respirar" } }),
    M("bebe-varal", "Varal do bebê", "bebe", "varal", "varal", { t: "bolinhas", c1: "#eaf5ff", c2: "#b9dcff" }, { textos: [T("Chegou o bebê!", 0.5, 0.075, "Fredoka", "#3b6ea5")], ades: [A("⭐", 0.12, 0.92, 0.06, { mov: "pulsar" }), A("🌙", 0.9, 0.92, 0.07)], over: ["estrelas"], anim: { entrada: "cair", mov: "respirar" } }),
    M("casamento-galeria", "Galeria do casamento", "casamento", "4b", "galeria", { t: "concreto", c1: "#ece8e2", c2: "#d8d2c8" }, { gap: 3, margem: 7, cor: "#1d1a17", base: 10, textos: [T("Ana & Pedro", 0.935, 0.065, "Great Vibes", "#3a3129")], anim: { entrada: "zoom", mov: "kenburns" } }),
    M("casamento-coracao", "Coração do casal", "casamento", "coracao", "limpo", { t: "marmore", c1: "#f5f3f0", c2: "#cfc6bb" }, { gap: 0.4, margem: 7, base: 11, textos: [T("para sempre", 0.93, 0.065, "Great Vibes", "#8a6d3b")], ades: [A("aliancas", 0.5, 0.06, 0.14)], over: ["petalas"], anim: { entrada: "montar", mov: "parado" } }),
    M("amor-rasgado", "Bilhetes de amor", "casamento", "3a", "rasgado", { t: "papel", c1: "#fff5f5", c2: "#f3dede" }, { base: 10, gap: 3, margem: 6, textos: [T("você e eu", 0.94, 0.07, "Caveat", "#b3264e", { fundo: "fita" })], ades: [A("❤️", 0.08, 0.06, 0.07, { mov: "pulsar" })], over: ["coracoes"], anim: { entrada: "virar", mov: "respirar" } }),
    M("formatura-quadro", "Formatura", "formatura", "6", "limpo", { t: "degrade", c1: "#0f1d3a", c2: "#1f3c7a" }, { gap: 1.2, margem: 4, cantos: 2, topo: 14, textos: [T("TURMA 2026", 0.07, 0.07, "Cinzel", "#f2d27a")], ades: [A("capelo", 0.9, 0.07, 0.13)], over: ["glitter"], anim: { entrada: "voar", mov: "kenburns" } }),
    M("escola-lousa", "Lousa da escola", "formatura", "solto5", "scrap", { t: "lousa", c1: "#2f3b33", c2: "#1d2621" }, { topo: 11, giro: 4, textos: [T("Nosso ano na escola", 0.065, 0.06, "Caveat", "#f8f6ef")], ades: [A("⭐", 0.9, 0.92, 0.07), A("seta", 0.12, 0.9, 0.12)], anim: { entrada: "cair", mov: "respirar" } }),
    M("natal-polaroid", "Natal em polaroids", "natal", "solto5", "polaroid", { t: "madeira", c1: "#5b3a24", c2: "#3a2416" }, { base: 11, giro: 4, textos: [T("Feliz Natal", 0.94, 0.085, "Great Vibes", "#ffe9b0", { fundo: "sombra" })], ades: [A("arvore", 0.9, 0.08, 0.16)], over: ["neve", "cordao"], anim: { entrada: "cair", mov: "respirar" } }),
    M("anonovo-grade", "Retrospectiva do ano", "anonovo", "9", "limpo", { t: "cor", c1: "#0b0e14", c2: "#000" }, { gap: 0.8, margem: 3, cantos: 1, topo: 14, textos: [T("MEU 2026", 0.07, 0.075, "Anton", "#f2d27a")], over: ["fogos"], anim: { entrada: "montar", mov: "kenburns", ordem: "aleatoria" } }),
    M("maes-flores", "Dia das mães", "datas", "circulos", "limpo", { t: "papel", c1: "#fff7f3", c2: "#f7e1d8" }, { gap: 2, margem: 5, base: 12, textos: [T("Te amo, mãe", 0.93, 0.07, "Great Vibes", "#b84a62")], ades: [A("🌸", 0.1, 0.9, 0.08), A("🌸", 0.9, 0.06, 0.07)], over: ["petalas"], anim: { entrada: "zoom", mov: "respirar" } }),
    M("evento-corporativo", "Evento corporativo", "evento", "4a", "limpo", { t: "cor", c1: "#0b1222", c2: "#142544" }, { gap: 1, margem: 3.5, cantos: 1.5, base: 13, textos: [T("CONVENÇÃO DE VENDAS 2026", 0.9, 0.045, "Montserrat", "#ffffff"), T("obrigado a todos!", 0.95, 0.035, "Inter", "#E8B54A")], anim: { entrada: "deslizar", mov: "kenburns" } }),
    M("evento-bastidores", "Bastidores do evento", "evento", "solto7", "polaroid", { t: "concreto", c1: "#3b3e45", c2: "#24272c" }, { topo: 13, giro: 5, textos: [T("BASTIDORES", 0.5, 0.09, "Bebas Neue", "#ffffff", { fundo: "etiqueta", fcor: "#E8B54A" })], ades: [A("🎬", 0.92, 0.94, 0.07)], over: ["flashes"], anim: { entrada: "cair", mov: "respirar" } }),
    M("evento-show", "Show ao vivo", "evento", "d3", "limpo", { t: "cor", c1: "#090a10", c2: "#000" }, { gap: 1.2, margem: 0, textos: [T("AO VIVO", 0.88, 0.1, "Anton", "#ffffff", { fundo: "sombra" })], over: ["holofotes"], anim: { entrada: "revelar", mov: "kenburns" } }),
    M("evento-neon", "Festa neon", "evento", "4", "neon", { t: "cor", c1: "#0a0614", c2: "#000" }, { gap: 3, margem: 6, cor: "#ff2bd6", cantos: 3, topo: 12, textos: [T("NOITE NEON", 0.065, 0.065, "Bebas Neue", "#5ef6ff", { fundo: "sombra" })], over: ["laser"], anim: { entrada: "flash", mov: "respirar" } }),
    M("mood-cortica", "Quadro de cortiça", "mood", "solto7", "scrap", { t: "cortica", c1: "#b98b5c", c2: "#8f6740" }, { topo: 12, giro: 6, textos: [T("inspiração", 0.5, 0.08, "Caveat", "#2a2016", { fundo: "etiqueta", fcor: "#fff6c9" })], ades: [A("alfinete", 0.2, 0.05, 0.06), A("alfinete", 0.75, 0.05, 0.06)], anim: { entrada: "cair", mov: "parado" } }),
    M("mood-minimal", "Moodboard minimalista", "mood", "mosaico", "limpo", { t: "cor", c1: "#f4f1ec", c2: "#e9e4dc" }, { gap: 1.8, margem: 5, cantos: 0, base: 9, textos: [T("calma · luz · natureza", 0.95, 0.035, "Montserrat", "#6d665c")], anim: { entrada: "montar", mov: "kenburns" } }),
    M("mood-cores", "Paleta de cores", "mood", "5m", "limpo", { t: "cor", c1: "#ffffff", c2: "#eeeeee" }, { gap: 1.4, margem: 4, cantos: 2.5, topo: 11, textos: [T("MOOD", 0.055, 0.06, "Bebas Neue", "#222")], anim: { entrada: "zoom", mov: "kenburns" } }),
    M("insta-carrossel", "Carrossel panorâmico", "insta", "pano5", "polaroid", { t: "linho", c1: "#efe7da", c2: "#dccfba" }, { fmt: "feed3", giro: 4, textos: [T("deslize →", 0.93, 0.05, "Caveat", "#5a3d2b")], anim: { entrada: "cair", mov: "respirar" } }),
    M("insta-grade", "Grade 3×3 do feed", "insta", "9", "limpo", { t: "cor", c1: "#ffffff", c2: "#fff" }, { fmt: "grade9", gap: 0.6, margem: 0, textos: [T("NOVIDADE", 0.5, 0.13, "Anton", "#ffffff", { fundo: "etiqueta", fcor: "#111" })], anim: { entrada: "montar", mov: "kenburns" } }),
    M("insta-story", "Story com 3 fotos", "insta", "3d", "limpo", { t: "degrade", c1: "#1b1b2f", c2: "#3a1d5c" }, { fmt: "story", gap: 1.2, margem: 4, cantos: 4, topo: 9, base: 9, textos: [T("meu fim de semana", 0.045, 0.055, "Pacifico", "#ffffff"), T("@seuperfil", 0.958, 0.035, "Inter", "#cfd3ff")], ades: [A("✨", 0.88, 0.04, 0.06, { mov: "pulsar" })], anim: { entrada: "deslizar", mov: "kenburns" } }),
    M("antes-depois", "Antes e depois", "antes", "2v", "limpo", { t: "cor", c1: "#111", c2: "#000" }, { gap: 0.8, margem: 0, textos: [T("ANTES", 0.08, 0.05, "Bebas Neue", "#ffffff", { x: 0.25, fundo: "etiqueta", fcor: "#00000088" }), T("DEPOIS", 0.08, 0.05, "Bebas Neue", "#111", { x: 0.75, fundo: "etiqueta", fcor: "#E8B54A" })], anim: { entrada: "revelar", mov: "parado" } }),
    M("antes-diagonal", "Antes e depois diagonal", "antes", "d2", "limpo", { t: "cor", c1: "#ffffff", c2: "#fff" }, { gap: 1, margem: 0, textos: [T("ANTES", 0.12, 0.05, "Bebas Neue", "#fff", { x: 0.2, fundo: "sombra" }), T("DEPOIS", 0.9, 0.05, "Bebas Neue", "#fff", { x: 0.8, fundo: "sombra" })], anim: { entrada: "revelar", mov: "parado" } }),
    M("pet-patinhas", "Meu pet", "pet", "4", "polaroid", { t: "bolinhas", c1: "#fff8e8", c2: "#ffe0a6" }, { gap: 3, margem: 6, giro: 3, topo: 12, textos: [T("Meu melhor amigo", 0.06, 0.06, "Fredoka", "#a35b1a")], ades: [A("🐶", 0.9, 0.95, 0.07, { mov: "balancar" })], anim: { entrada: "cair", mov: "respirar" } }),
    M("pet-galeria", "Galeria do pet", "pet", "3b", "galeria", { t: "papel", c1: "#f5efe6", c2: "#e6dccd" }, { gap: 3, margem: 7, cor: "#5a3a22", base: 10, textos: [T("Thor, 3 anos", 0.94, 0.06, "Caveat", "#5a3a22")], anim: { entrada: "zoom", mov: "kenburns" } }),
    M("comida-cardapio", "Mesa posta", "comida", "5m", "limpo", { t: "madeira", c1: "#7a5236", c2: "#4e321f" }, { gap: 1.2, margem: 4, cantos: 2, base: 12, textos: [T("SABORES DA CASA", 0.93, 0.06, "Bebas Neue", "#fff3df", { fundo: "sombra" })], ades: [A("☕", 0.9, 0.06, 0.07)], anim: { entrada: "montar", mov: "kenburns" } }),
    M("comida-scrap", "Receitas da vó", "comida", "solto3", "scrap", { t: "kraft", c1: "#d0ab84", c2: "#ad8761" }, { base: 11, giro: 5, textos: [T("receitas da vó", 0.94, 0.07, "Dancing Script", "#4a2e16", { fundo: "fita" })], anim: { entrada: "cair", mov: "respirar" } }),
    M("esporte-impacto", "Dia de jogo", "esporte", "d3", "limpo", { t: "cor", c1: "#0b0b0d", c2: "#000" }, { gap: 1.4, margem: 0, textos: [T("DIA DE JOGO", 0.88, 0.1, "Anton", "#ffffff", { fundo: "faixa", fcor: "#e11d2e" })], ades: [A("bolafut", 0.88, 0.08, 0.14)], anim: { entrada: "voar", mov: "kenburns" } }),
    M("esporte-tira", "Sequência do lance", "esporte", "4c", "filme", { t: "cor", c1: "#121212", c2: "#000" }, { fmt: "paisagem", margem: 4, gap: 0.6, topo: 12, textos: [T("O GOL", 0.075, 0.07, "Bebas Neue", "#ffffff")], anim: { entrada: "deslizar", mov: "parado" } }),
    M("moda-revista", "Editorial de moda", "moda", "3a", "limpo", { t: "cor", c1: "#efe9e1", c2: "#e2d9cc" }, { gap: 1.2, margem: 4, topo: 13, textos: [T("EDITORIAL", 0.07, 0.085, "Playfair Display", "#1a1a1a"), T("outono / inverno", 0.115, 0.03, "Montserrat", "#6d665c")], anim: { entrada: "deslizar", mov: "kenburns" } }),
    M("moda-rasgado", "Antes da festa", "moda", "solto3", "rasgado", { t: "marmore", c1: "#f4f1ee", c2: "#cdc4b8" }, { giro: 5, textos: [T("pronta!", 0.92, 0.08, "Great Vibes", "#8a4b5e")], ades: [A("✨", 0.86, 0.1, 0.07, { mov: "pulsar" })], over: ["glitter"], anim: { entrada: "virar", mov: "respirar" } }),
    /* CARROSSEL CONTÍNUO — modelos próprios (ideia de formato: fotos que passam de um slide para o outro; nada copiado de terceiros) */
    MC("car-minimal", "Minimalista bege e preto", "carCruza", "limpo", { t: "papel", c1: "#ece4d8", c2: "#ddd2c2" }, { amostra: "viagem", gap: 0, margem: 0, car: { num: true, deslize: true, linha: true }, textos: [T("nossos dias", 0.8, 0.075, "Playfair Display", "#1a1a1a", { x: 0.09 }), T("uma história em cinco partes", 0.885, 0.026, "Montserrat", "#3b3b3b", { x: 0.09 }), T("fim.", 0.8, 0.07, "Playfair Display", "#1a1a1a", { x: 0.9 })], anim: { entrada: "montar", mov: "kenburns" } }),
    MC("car-polaroid", "Polaroids no linho", "carPolaroid", "polaroid", { t: "linho", c1: "#efe7da", c2: "#dccfba" }, { amostra: "amigos", giro: 3, textos: [T("verão 2026", 0.95, 0.05, "Caveat", "#5a3d2b", { x: 0.1 })], ades: [A("☀️", 0.9, 0.06, 0.07)], anim: { entrada: "cair", mov: "respirar" } }),
    MC("car-filme", "Filme contínuo", "carFilme", "filme", { t: "cor", c1: "#141416", c2: "#000" }, { amostra: "viagem", margem: 2, gap: 0.6, topo: 14, base: 12, textos: [T("ROAD TRIP", 0.07, 0.075, "Bebas Neue", "#f4d58d", { x: 0.1 })], anim: { entrada: "deslizar", mov: "kenburns" } }),
    MC("car-pano", "Panorama das férias", "carPano", "limpo", { t: "cor", c1: "#0b1222", c2: "#142544" }, { amostra: "viagem", margem: 0, gap: 0, car: { num: true, deslize: true, linha: false }, textos: [T("FÉRIAS 2026", 0.86, 0.07, "Montserrat", "#ffffff", { x: 0.1, fundo: "sombra" }), T("até a próxima!", 0.86, 0.07, "Great Vibes", "#ffffff", { x: 0.9, fundo: "sombra" })], anim: { entrada: "revelar", mov: "kenburns" } }),
    MC("car-mosaico", "Mosaico editorial", "carMosaico", "limpo", { t: "papel", c1: "#f4efe8", c2: "#e7dfd2" }, { amostra: "salao", gap: 1, margem: 3, topo: 13, textos: [T("EDITORIAL", 0.065, 0.075, "Playfair Display", "#1a1a1a", { x: 0.1 }), T("outono 2026", 0.065, 0.03, "Montserrat", "#6d665c", { x: 0.9 })], anim: { entrada: "montar", mov: "kenburns", ordem: "aleatoria" } }),
    MC("car-navy", "Evento azul e dourado", "carCruza", "limpo", { t: "degrade", c1: "#0b1222", c2: "#142544" }, { amostra: "bastidores", gap: 0, margem: 0, cantos: 1.5, car: { num: true, deslize: true, linha: true }, textos: [T("BASTIDORES", 0.82, 0.07, "Bebas Neue", "#E8B54A", { x: 0.09 })], over: ["glitter"], anim: { entrada: "zoom", mov: "kenburns" } }),
    MC("car-scrap", "Scrapbook kraft", "carPolaroid", "scrap", { t: "kraft", c1: "#c8a27a", c2: "#a7825c" }, { amostra: "viagem", giro: 5, textos: [T("diário de viagem", 0.95, 0.05, "Permanent Marker", "#2a2016", { x: 0.1, fundo: "fita" })], ades: [A("✈️", 0.5, 0.06, 0.07)], anim: { entrada: "cair", mov: "respirar" } }),
    MC("car-grade", "Grade contínua preta", "carGrade", "limpo", { t: "cor", c1: "#0b0b0d", c2: "#000" }, { amostra: "amigos", gap: 0.8, margem: 2, topo: 12, textos: [T("MEUS MOMENTOS", 0.06, 0.06, "Anton", "#ffffff", { x: 0.1 })], anim: { entrada: "montar", mov: "kenburns", ordem: "centro" } }),
    MC("car-revista", "Revista clara", "carCruza", "galeria", { t: "cor", c1: "#f2f0ec", c2: "#e6e2db" }, { amostra: "casamento", gap: 0, margem: 0, cor: "#111111", car: { num: true, deslize: true, linha: true }, textos: [T("ESSENCIAL", 0.8, 0.065, "Playfair Display", "#111111", { x: 0.09 })], anim: { entrada: "virar", mov: "kenburns" } }),
    /* PHOTO DUMP e RESUMOS — formatos populares de carrossel contínuo, feitos do nosso jeito (desenhos e textos próprios) */
    MC4("dump-viagem", "Photo dump da viagem", "carDump", "polaroid", { t: "cor", c1: "#efe9df", c2: "#e2d8c8" }, { amostra: "viagem", gap: 0.5, margem: 0, ades: [A("🌈", 0.27, 0.12, 0.13, { borda: true }), A("😊", 0.22, 0.72, 0.12, { borda: true, mov: "balancar" }), A("✌️", 0.76, 0.12, 0.12, { borda: true }), A("💗", 0.1, 0.3, 0.1, { borda: true, mov: "pulsar" }), B("fala", 0.34, 0.47, 0.18, "que lugar!"), B("fala", 0.62, 0.22, 0.18, "quem topa a próxima?")], anim: { entrada: "montar", mov: "kenburns" } }),
    MC4("dump-meses", "Resumo do ano mês a mês", "carDump2", "polaroid", { t: "cor", c1: "#f2ece3", c2: "#e4dccf" }, { amostra: "amigos", gap: 0.5, margem: 0, ades: [B("rasgo", 0.125, 0.5, 0.15, "janeiro", { r: -4 }), B("rasgo", 0.375, 0.5, 0.15, "fevereiro", { r: 3 }), B("rasgo", 0.625, 0.5, 0.15, "março", { r: -3 }), B("rasgo", 0.875, 0.5, 0.15, "abril", { r: 4 }), B("bilhete", 0.11, 0.84, 0.17, "resumo do meu ano ✨"), A("🌸", 0.92, 0.12, 0.1, { borda: true })], anim: { entrada: "cair", mov: "respirar" } }),
    MC4("dump-piquenique", "Piquenique com amigos", "carDump2", "polaroid", { t: "cor", c1: "#f6f0e4", c2: "#e9dfcb" }, { amostra: "amigos", gap: 0.6, margem: 0, ades: [B("fala", 0.2, 0.4, 0.17, "melhor tarde"), B("fala", 0.72, 0.66, 0.17, "bora repetir?"), A("🧺", 0.45, 0.9, 0.11, { borda: true }), A("🍉", 0.9, 0.1, 0.1, { borda: true, mov: "balancar" }), A("☀️", 0.06, 0.08, 0.1, { borda: true })], anim: { entrada: "montar", mov: "kenburns" } }),
    MC4("dump-pb", "Colagem preto e branco", "carDump", "scrap", { t: "cor", c1: "#e9e6e1", c2: "#d7d3cc" }, { amostra: "familia", filtro: "pb", gap: 0.6, margem: 0, ades: [A("estrela", 0.25, 0.86, 0.11, { cor: "#1a1a1a" }), A("coracao", 0.5, 0.1, 0.09, { cor: "#1a1a1a" }), B("rasgo", 0.8, 0.9, 0.14, "memórias"), A("seta", 0.62, 0.86, 0.14, { cor: "#1a1a1a" })], anim: { entrada: "virar", mov: "kenburns" } }),
    MC4("dump-fotografo", "Fotógrafo de evento", "carDump", "rasgado", { t: "cor", c1: "#121214", c2: "#000" }, { amostra: "evento", filtro: "pb", gap: 0.5, margem: 0, textos: [T("Quem amou?", 0.5, 0.11, "Great Vibes", "#ffffff", { x: 0.875, fundo: "sombra" })], ades: [B("bilhete", 0.12, 0.78, 0.17, "um dia para lembrar"), B("rasgo", 0.38, 0.12, 0.15, "bastidores"), B("rasgo", 0.62, 0.88, 0.15, "a festa")], anim: { entrada: "deslizar", mov: "kenburns" } }),
    MC("recap-evento", "Resumo do evento", "carRecap", "limpo", { t: "degrade", c1: "#0b1222", c2: "#142544" }, { amostra: "evento", gap: 0, margem: 0, cantos: 1.5, car: { num: true, deslize: true, linha: false }, textos: [T("RESUMO DO\nEVENTO", 0.24, 0.1, "Bebas Neue", "#ffffff", { x: 0.1 }), T("convenção de vendas 2026", 0.38, 0.03, "Montserrat", "#E8B54A", { x: 0.1 }), T("a abertura", 0.15, 0.05, "Bebas Neue", "#E8B54A", { x: 0.3 }), T("as palestras", 0.15, 0.05, "Bebas Neue", "#E8B54A", { x: 0.5 }), T("a premiação", 0.15, 0.05, "Bebas Neue", "#E8B54A", { x: 0.7 }), T("até a próxima!", 0.15, 0.05, "Bebas Neue", "#E8B54A", { x: 0.9 })], anim: { entrada: "deslizar", mov: "kenburns" } }),
    MC("recap-bastidores", "Bastidores da produção", "carRecap", "polaroid", { t: "papel", c1: "#f4efe6", c2: "#e6dccb" }, { amostra: "bastidores", gap: 0, margem: 0, car: { num: true, deslize: true, linha: true }, textos: [T("Bastidores", 0.25, 0.09, "Playfair Display", "#1a1a1a", { x: 0.1 }), T("como tudo foi feito", 0.36, 0.03, "Montserrat", "#6d665c", { x: 0.1 })], ades: [B("rasgo", 0.3, 0.16, 0.14, "montagem"), B("rasgo", 0.5, 0.16, 0.14, "ensaio"), B("rasgo", 0.7, 0.16, 0.14, "ao vivo"), B("rasgo", 0.9, 0.16, 0.14, "o resultado")], anim: { entrada: "cair", mov: "kenburns" } }),
    MC4("panorama-casamento", "Casamento: foto de fundo", "carFundo", "galeria", { t: "cor", c1: "#f5f1ea", c2: "#e6dfd2" }, { amostra: "casamento", cor: "#ffffff", gap: 0, margem: 0, textos: [T("Ana & Pedro", 0.9, 0.08, "Great Vibes", "#ffffff", { x: 0.125, fundo: "sombra" })], ades: [A("🤍", 0.88, 0.12, 0.09, { borda: true })], over: ["petalas"], anim: { entrada: "zoom", mov: "kenburns" } }),
    MC4("panorama-viagem", "Viagem: foto de fundo", "carFundo", "polaroid", { t: "cor", c1: "#dfe9ef", c2: "#c9d9e2" }, { amostra: "viagem", gap: 0, margem: 0, ades: [B("bilhete", 0.87, 0.82, 0.17, "lugar favorito do ano"), B("fala", 0.15, 0.85, 0.17, "olha esse mar!"), A("🏖️", 0.62, 0.9, 0.1, { borda: true })], anim: { entrada: "cair", mov: "kenburns" } }),
    MC4("dump-36", "Muitas fotos do mês", "carMuitas", "limpo", { t: "cor", c1: "#efe9df", c2: "#e2d8c8" }, { amostra: "viagem", gap: 0.5, margem: 2, topo: 12, textos: [T("o mês que passou", 0.06, 0.06, "Playfair Display", "#2a2016", { x: 0.125 })], anim: { entrada: "montar", mov: "kenburns", ordem: "aleatoria", ritmo: 0.12 } }),
    /* NICHOS — carrosséis contínuos para cada tipo de negócio e momento (animados ▶ e estáticos) */
    MC("culto-domingo", "Encontro de domingo", "carDiagonal", "limpo", { t: "cor", c1: "#0a0c14", c2: "#000" }, { amostra: "culto", gap: 1, margem: 0, filtro: "noir", car: { num: true, deslize: true, linha: false }, textos: [T("DOMINGO", 0.84, 0.13, "Anton", "#ffffff", { x: 0.1, fundo: "sombra" }), T("o que vivemos juntos", 0.93, 0.03, "Montserrat", "#E8B54A", { x: 0.1 }), T("até o próximo encontro", 0.9, 0.035, "Montserrat", "#ffffff", { x: 0.9, fundo: "sombra" })], anim: { entrada: "revelar", mov: "kenburns" } }),
    MC("show-ao-vivo", "Show ao vivo em faixas", "carDiagonal", "limpo", { t: "cor", c1: "#12050a", c2: "#000" }, { amostra: "show", gap: 1.2, margem: 0, textos: [T("AO VIVO", 0.84, 0.14, "Anton", "#ffffff", { x: 0.1, fundo: "faixa", fcor: "#e11d48" }), T("obrigado, galera!", 0.9, 0.06, "Permanent Marker", "#ffffff", { x: 0.9, fundo: "sombra" })], over: ["holofotes"], anim: { entrada: "flash", mov: "kenburns" } }),
    MC("academia-treino", "Academia: semana de treino", "carDiagonal", "limpo", { t: "cor", c1: "#111", c2: "#000" }, { amostra: "academia", gap: 1, margem: 0, textos: SL(["SEG", "TER", "QUA", "QUI", "SEX"], 5, 0.08, 0.08, "Anton", "#ffffff", { fundo: "etiqueta", fcor: "#e11d2e" }).concat([T("bora treinar", 0.92, 0.05, "Permanent Marker", "#ffffff", { x: 0.1, fundo: "sombra" })]), anim: { entrada: "deslizar", mov: "kenburns" } }),
    MC("cafe-cardapio", "Cafeteria: cardápio do dia", "carVitrine", "limpo", { t: "papel", c1: "#efe3d0", c2: "#dccab0" }, { amostra: "cafe", cantos: 3, gap: 0, margem: 0, car: { num: false, deslize: true, linha: true }, textos: SL(["Café coado", "Cappuccino", "Pão de queijo", "Bolo do dia", "Combo da tarde"], 5, 0.12, 0.06, "Playfair Display", "#3a2414").concat(SL(["R$ 8", "R$ 12", "R$ 6", "R$ 10", "R$ 22"], 5, 0.85, 0.07, "Bebas Neue", "#ffffff", { fundo: "etiqueta", fcor: "#7a4a2a" })), ades: [A("☕", 0.06, 0.92, 0.08, { borda: true })], anim: PARADO }),
    MC("loja-ofertas", "Loja: ofertas da semana", "carVitrine", "limpo", { t: "listras", c1: "#fff4c2", c2: "#ffe680" }, { amostra: "loja", cantos: 4, gap: 0, margem: 0, car: { num: true, deslize: true, linha: false }, textos: [T("OFERTAS", 0.1, 0.11, "Bebas Neue", "#d7263d", { x: 0.1, fundo: "sombra" })].concat(SL(["", "Produto 2", "Produto 3", "Produto 4", "Produto 5"], 5, 0.12, 0.055, "Poppins", "#1a1a1a")).concat(SL(["R$ 49,90", "R$ 59,90", "R$ 39,90", "R$ 89,90", "R$ 29,90"], 5, 0.86, 0.07, "Anton", "#ffffff", { fundo: "etiqueta", fcor: "#d7263d" })), ades: [A("estrela", 0.18, 0.2, 0.12, { cor: "#ffb400", mov: "pulsar" }), A("🛍️", 0.94, 0.9, 0.08, { borda: true })], anim: { entrada: "zoom", mov: "respirar" } }),
    MC("hortifruti-feira", "Hortifrúti: feira da semana", "carVitrine", "limpo", { t: "degrade", c1: "#1d7a3a", c2: "#0f5a28" }, { amostra: "horti", cantos: 5, gap: 0, margem: 0, textos: SL(["Maçã", "Banana", "Batata", "Alface", "Tomate"], 5, 0.12, 0.065, "Fredoka", "#ffffff").concat(SL(["R$ 7/kg", "R$ 5/kg", "R$ 6/kg", "R$ 3/un", "R$ 8/kg"], 5, 0.86, 0.065, "Anton", "#1d7a3a", { fundo: "etiqueta", fcor: "#ffd23f" })), ades: [A("🍎", 0.04, 0.9, 0.08, { borda: true }), A("🥬", 0.96, 0.94, 0.08, { borda: true })], anim: PARADO }),
    MC("salao-servicos", "Salão de beleza: serviços", "carVitrine", "limpo", { t: "degrade", c1: "#fde2e4", c2: "#f9bec7" }, { amostra: "salao", cantos: 50, forma: "arco", gap: 0, margem: 0, car: { num: false, deslize: true, linha: true }, textos: SL(["Corte", "Escova", "Coloração", "Manicure", "Maquiagem"], 5, 0.12, 0.07, "Great Vibes", "#8a2c4a").concat(SL(["a partir de R$ 60", "a partir de R$ 45", "a partir de R$ 150", "R$ 35", "a partir de R$ 120"], 5, 0.86, 0.038, "Montserrat", "#8a2c4a")), anim: { entrada: "virar", mov: "respirar" } }),
    MC("empresa-equipe", "Conheça nossa equipe", "carEquipe", "polaroid", { t: "papel", c1: "#f3efe6", c2: "#e2dbcd" }, { amostra: "equipe", car: { num: false, deslize: true, linha: true }, textos: [T("conheça a\nnossa equipe", 0.1, 0.06, "Playfair Display", "#1a1a1a", { x: 0.1 })].concat(SL(["", "Ana · produção", "Bruno · câmera", "Carla · edição", "Diego · som"], 5, 0.9, 0.035, "Caveat", "#2a2016")), ades: [A("seta", 0.18, 0.88, 0.1, { cor: "#1a1a1a" })], anim: PARADO }),
    MC("depoimentos", "Depoimentos de clientes", "carEquipe", "polaroid", { t: "cor", c1: "#0b1222", c2: "#142544" }, { amostra: "equipe", car: { num: true, deslize: true, linha: false }, textos: [T("o que dizem\nnossos clientes", 0.1, 0.055, "Playfair Display", "#ffffff", { x: 0.1 })].concat(SL(["", "“Tudo impecável!”", "“Superou o esperado.”", "“Equipe nota 10.”", "“Já fechamos o próximo!”"], 5, 0.9, 0.035, "Playfair Display", "#E8B54A")), ades: [A("estrela", 0.3, 0.12, 0.06, { cor: "#E8B54A" }), A("estrela", 0.5, 0.12, 0.06, { cor: "#E8B54A" }), A("estrela", 0.7, 0.12, 0.06, { cor: "#E8B54A" }), A("estrela", 0.9, 0.12, 0.06, { cor: "#E8B54A" })], anim: { entrada: "cair", mov: "respirar" } }),
    MC("trend-chique", "Coisas que eu acho chique", "carTexto", "polaroid", { t: "cor", c1: "#14110f", c2: "#000" }, { amostra: "cafe", car: { num: false, deslize: true, linha: false }, textos: [T("coisas que\neu acho\nchique", 0.24, 0.075, "Playfair Display", "#ffffff", { x: 0.09, al: "left" })].concat(SL(["", "acordar sem pressa", "café passado na hora", "dizer não sem culpa", "ler antes de dormir"], 5, 0.7, 0.05, "Playfair Display", "#ffffff").map(function (t) { if (Math.round(t.x * 5 - 0.5) % 2 === 0) t.y = 0.22; return t; })), ades: [A("estrela", 0.92, 0.08, 0.07, { cor: "#ffffff", mov: "pulsar" })], anim: { entrada: "deslizar", mov: "respirar", texto: "digitar" } }),
    MC("mensagem-dia", "Mensagem do dia em partes", "carTexto", "galeria", { t: "papel", c1: "#efe7da", c2: "#dccfba" }, { amostra: "culto", cor: "#ffffff", car: { num: true, deslize: true, linha: true }, textos: SL(["mesmo nas\ntempestades", "existe um\npropósito", "respire\nfundo", "siga em\nfrente", "você não\nestá só"], 5, 0.3, 0.07, "Playfair Display", "#2a2016").map(function (t, k) { if (k % 2) t.y = 0.72; return t; }), anim: PARADO }),
    MC4("sobre-mim", "Sobre mim (criador de conteúdo)", "carDump", "scrap", { t: "cor", c1: "#f2f0ec", c2: "#ddd9d2" }, { amostra: "equipe", filtro: "pb", gap: 0.6, margem: 0, textos: [T("sobre mim", 0.12, 0.1, "Permanent Marker", "#ffffff", { x: 0.125, fundo: "sombra" })], ades: [B("fala", 0.35, 0.86, 0.17, "amo café e câmera"), B("fala", 0.62, 0.14, 0.17, "mineira de coração"), B("bilhete", 0.88, 0.82, 0.17, "bora trabalhar juntos?"), A("😄", 0.14, 0.86, 0.1, { borda: true })], anim: { entrada: "virar", mov: "kenburns" } }),
    MC("escola-volta", "Volta às aulas", "carRecap", "limpo", { t: "degrade", c1: "#ffd23f", c2: "#ffb400" }, { amostra: "escola", cantos: 3, gap: 0, margem: 0, car: { num: false, deslize: true, linha: false }, textos: [T("VOLTA\nÀS AULAS", 0.23, 0.11, "Fredoka", "#3b1d6e", { x: 0.1 })].concat(SL(["", "01 · novos amigos", "02 · novas ideias", "03 · muita leitura", "04 · bom ano!"], 5, 0.15, 0.04, "Fredoka", "#3b1d6e")), ades: [A("✏️", 0.18, 0.08, 0.09, { borda: true, mov: "balancar" }), A("📚", 0.96, 0.94, 0.09, { borda: true })], anim: { entrada: "cair", mov: "respirar" } }),
    MC("dia-pais", "Dia dos pais", "carCruza", "limpo", { t: "degrade", c1: "#16324f", c2: "#0d1f33" }, { amostra: "familia", cantos: 2, gap: 0, margem: 0, car: { num: false, deslize: true, linha: true }, textos: [T("feliz dia,\npai!", 0.8, 0.08, "Pacifico", "#ffffff", { x: 0.1 }), T("meu herói de sempre", 0.8, 0.05, "Caveat", "#ffd23f", { x: 0.9 })], ades: [A("💙", 0.3, 0.9, 0.09, { borda: true, mov: "pulsar" }), A("⭐", 0.7, 0.08, 0.08, { borda: true })], anim: { entrada: "montar", mov: "kenburns" } }),
    MC("dia-maes", "Dia das mães", "carPolaroid", "polaroid", { t: "degrade", c1: "#fde2e4", c2: "#fad0d6" }, { amostra: "familia", giro: 3, textos: [T("para a melhor mãe", 0.95, 0.05, "Dancing Script", "#b84a62", { x: 0.1 }), T("te amo!", 0.95, 0.06, "Great Vibes", "#b84a62", { x: 0.9 })], ades: [A("🌷", 0.5, 0.06, 0.09, { borda: true }), A("💗", 0.7, 0.93, 0.08, { borda: true, mov: "pulsar" })], over: ["petalas"], anim: { entrada: "cair", mov: "respirar" } }),
    MC4("imovel-tour", "Imobiliária: tour do imóvel", "carFundo", "galeria", { t: "cor", c1: "#e9eef2", c2: "#d6dee5" }, { amostra: "imovel", cor: "#ffffff", gap: 0, margem: 0, textos: [T("TOUR DO IMÓVEL", 0.08, 0.06, "Montserrat", "#ffffff", { x: 0.125, fundo: "etiqueta", fcor: "#0b1222" })], ades: [B("rasgo", 0.375, 0.9, 0.13, "sala"), B("rasgo", 0.625, 0.1, 0.13, "cozinha"), B("rasgo", 0.875, 0.9, 0.13, "suíte"), B("fala", 0.15, 0.88, 0.16, "agende sua visita")], anim: { entrada: "zoom", mov: "kenburns" } }),
    MC4("pet-dump", "Photo dump do pet", "carDump2", "polaroid", { t: "bolinhas", c1: "#fff8e8", c2: "#ffe0a6" }, { amostra: "pet", gap: 0.6, margem: 0, ades: [A("🐶", 0.25, 0.5, 0.11, { borda: true, mov: "balancar" }), A("🦴", 0.75, 0.5, 0.1, { borda: true }), B("fala", 0.5, 0.86, 0.16, "dia de passeio!"), A("🐾", 0.92, 0.1, 0.08, { borda: true })], anim: { entrada: "montar", mov: "respirar" } }),
    MC4("comida-dump", "Photo dump de comida", "carDump", "polaroid", { t: "cor", c1: "#f6efe6", c2: "#e9dccb" }, { amostra: "comida", gap: 0.5, margem: 0, ades: [B("fala", 0.27, 0.86, 0.16, "que delícia"), B("bilhete", 0.62, 0.16, 0.16, "receita da vó"), A("🍕", 0.12, 0.12, 0.1, { borda: true }), A("🍰", 0.88, 0.88, 0.1, { borda: true })], anim: PARADO }),
    MC("mes-passou", "O mês que passou", "carRecap", "polaroid", { t: "cor", c1: "#fff4d6", c2: "#ffe7a8" }, { amostra: "viagem", gap: 0, margem: 0, car: { num: false, deslize: true, linha: false }, textos: [T("O MÊS\nQUE\nPASSOU", 0.2, 0.09, "Anton", "#1a1a1a", { x: 0.1 })].concat(SL(["", "24", "06", "127", "1"], 5, 0.15, 0.12, "Anton", "#1a1a1a")).concat(SL(["", "eventos", "viagens", "fotos favoritas", "meta batida"], 5, 0.25, 0.03, "Montserrat", "#6d665c")), anim: { entrada: "montar", mov: "kenburns" } }),
    MC("formatura-turma", "Formatura: a turma", "carEquipe", "galeria", { t: "degrade", c1: "#0f1d3a", c2: "#1f3c7a" }, { amostra: "formatura", cor: "#f2d27a", textos: [T("TURMA 2026", 0.09, 0.07, "Cinzel", "#f2d27a", { x: 0.1 })].concat(SL(["", "a jornada", "os amigos", "a festa", "o futuro"], 5, 0.9, 0.04, "Cinzel", "#f2d27a")), ades: [A("capelo", 0.9, 0.1, 0.12)], over: ["glitter"], anim: { entrada: "voar", mov: "kenburns" } }),
    /* 29/11 (versão comercial): ramos novos com fotos reais do MAESTRO — clínica, moda, automotivo e obras */
    MC("clinica-servicos", "Clínica: nossos cuidados", "carVitrine", "limpo", { t: "degrade", c1: "#eaf4f8", c2: "#cfe6ef" }, { amostra: "clinica", slides: 4, cantos: 18, gap: 0, margem: 0, car: { num: false, deslize: true, linha: true }, textos: [T("CUIDAR DE VOCÊ", 0.1, 0.06, "Montserrat", "#0f4c63", { x: 0.125 })].concat(SL(["Recepção que acolhe", "Atendimento humanizado", "Estrutura completa", "Agende sua consulta"], 4, 0.86, 0.048, "Montserrat", "#0f4c63")), ades: [A("estrela", 0.94, 0.1, 0.07, { cor: "#2aa7c9", mov: "pulsar" })], anim: { entrada: "subir", mov: "respirar" } }),
    MC("moda-colecao", "Moda: nova coleção", "carVitrine", "limpo", { t: "cor", c1: "#f4efe9", c2: "#e8dfd4" }, { amostra: "moda", slides: 4, cantos: 0, gap: 0, margem: 0, car: { num: true, deslize: true, linha: false }, textos: [T("NOVA\nCOLEÇÃO", 0.12, 0.09, "Bebas Neue", "#111111", { x: 0.125 })].concat(SL(["", "Look 01", "Look 02", "Embalado com carinho"], 4, 0.88, 0.05, "Playfair Display", "#111111")).concat(SL(["", "R$ 189", "R$ 229", ""], 4, 0.8, 0.06, "Anton", "#ffffff", { fundo: "etiqueta", fcor: "#111111" })), anim: { entrada: "deslizar", mov: "kenburns" } }),
    MC("auto-servicos", "Oficina: serviços do carro", "carDiagonal", "limpo", { t: "cor", c1: "#111", c2: "#000" }, { amostra: "auto", gap: 1, margem: 0, textos: SL(["REVISÃO", "ESTÉTICA", "ENTREGA", "RODAS", "AGENDE"], 5, 0.08, 0.08, "Anton", "#ffffff", { fundo: "etiqueta", fcor: "#f2b200" }).concat([T("seu carro em boas mãos", 0.92, 0.05, "Montserrat", "#ffffff", { x: 0.1, fundo: "sombra" })]), anim: { entrada: "deslizar", mov: "kenburns" } }),
    MC("obra-etapas", "Reforma: do projeto à entrega", "carVitrine", "limpo", { t: "listras", c1: "#fff4c2", c2: "#ffe680" }, { amostra: "obra", slides: 4, cantos: 6, gap: 0, margem: 0, car: { num: true, deslize: true, linha: true }, textos: [T("DO PROJETO\nÀ ENTREGA", 0.11, 0.075, "Anton", "#1a1a1a", { x: 0.125 })].concat(SL(["Pintura", "Elétrica", "Pronto para morar", "Peça seu orçamento"], 4, 0.87, 0.055, "Montserrat", "#1a1a1a", { fundo: "etiqueta", fcor: "#ffffff" })), ades: [A("🔨", 0.06, 0.92, 0.07, { borda: true })], anim: { entrada: "zoom", mov: "respirar" } }),
    MC("car-casamento", "Casamento em sequência", "carMosaico", "limpo", { t: "marmore", c1: "#f5f3f0", c2: "#cfc6bb" }, { amostra: "casamento", gap: 1.2, margem: 3, base: 12, textos: [T("Ana & Pedro", 0.94, 0.065, "Great Vibes", "#3a3129", { x: 0.1 }), T("para sempre", 0.94, 0.04, "Great Vibes", "#8a6d3b", { x: 0.9 })], over: ["petalas"], anim: { entrada: "montar", mov: "parado" } })
  ];
  /* NATAL E ANO NOVO (22/12): grades, modelos, fundos, personagens e efeitos moram em colagem-natal.js. ANO = o ano que vem chegando (a partir de julho). */
  var ANO = new Date().getFullYear() + (new Date().getMonth() >= 6 ? 1 : 0), NAT = window.BWNatal || null, FN = NAT ? NAT.FUNDOS : {};
  if (NAT) { var nx = NAT.modelos({ M: M, MC: MC, T: T, A: A, ANO: ANO }); nx.layouts.forEach(function (l) { LAYOUTS.push(l); LAY[l.id] = l; }); MODELOS.splice.apply(MODELOS, [1, 0].concat(nx.modelos)); var mes = new Date().getMonth(); if (mes > 0 && mes < 10) CATS.splice(9, 0, CATS.splice(1, 1)[0], CATS.splice(1, 1)[0]);   /* de novembro a janeiro o Natal e o Ano Novo abrem a lista; no resto do ano vão para o meio */
     Object.keys(FN).forEach(function (k) { FUNDOS.push([k, FN[k].nome]); COR_FUNDO[k] = FN[k].cor; }); }
  /* ESCOLINHA (22/12): fundos, rabiscos de giz, TV, lousa e a logo da pessoa moram em colagem-escolinha.js */
  var ESCOLA = window.BWEscolinha || null;
  if (ESCOLA) { var ex = ESCOLA.modelos({ M: M, MC: MC, T: T, A: A, ANO: ANO }); ex.layouts.forEach(function (l) { LAYOUTS.push(l); LAY[l.id] = l; }); MODELOS = MODELOS.concat(ex.modelos); CATS.splice(CATS[1][0] === "natal" ? 3 : 1, 0, ["escolinha", "🏫 Escola"]);
    Object.keys(ESCOLA.FUNDOS).forEach(function (k) { FN[k] = ESCOLA.FUNDOS[k]; FUNDOS.push([k, FN[k].nome]); COR_FUNDO[k] = FN[k].cor; }); }
  var MOD = {}; MODELOS.forEach(function (m) { MOD[m.id] = m; });

  /* ================= FOTOS DE EXEMPLO (desenhadas aqui — nada baixado) ================= */
  var AMOSTRAS = null;
  /* FOTOS DE EXEMPLO REAIS (28/11, dono: "mostrar com imagens nossas de como fica de verdade, não só ilustração"): criadas pela IA da plataforma na
     conta ADM (pessoas inventadas), em trends/amostras/colagem/<nicho>-<n>-v1.webp — só LEITURA, nada sai do aparelho. Enquanto carrega (ou sem
     internet) a colagem usa os desenhos de exemplo. Nicho do modelo = m.amostra ou o assunto (cat). */
  var AM_URL = "https://zdtnetplvdonogmdvarx.supabase.co/storage/v1/object/public/trends/amostras/colagem/";
  var POOLS = { evento: 6, bastidores: 4, viagem: 6, amigos: 5, casamento: 5, culto: 4, show: 4, academia: 5, cafe: 5, loja: 5, horti: 5, salao: 5, equipe: 5, pet: 4, comida: 4, escola: 4, familia: 5, imovel: 4, formatura: 4, clinica: 4, moda: 4, auto: 4, obra: 4 };
  /* versão de cada foto (upsert:false → foto nova = nome novo). 28/11: casamento, evento, amigos e formatura-4 refeitas com diversidade (regra 259) pelo MAESTRO, gerador próprio da Adapta, conferidas ampliadas (regra 261) */
  var AM_VER = { "casamento-1": 3, "casamento-3": 3, "casamento-4": 3, "casamento-5": 4, "formatura-4": 2, "evento-1": 3, "evento-2": 2, "evento-3": 2, "evento-4": 3, "evento-5": 3, "evento-6": 2, "amigos-1": 3, "amigos-2": 2, "amigos-3": 2, "amigos-4": 3, "amigos-5": 2, "familia-1": 2, "familia-2": 2, "familia-3": 2, "familia-4": 2, "familia-5": 2, "culto-1": 2, "culto-2": 2, "culto-3": 2, "culto-4": 2, "academia-1": 2, "academia-2": 2, "academia-3": 2, "academia-5": 2, "salao-1": 2, "salao-2": 2, "salao-3": 2, "salao-4": 2, "salao-5": 2, "equipe-1": 2, "equipe-2": 2, "equipe-3": 2, "equipe-4": 2, "equipe-5": 2, "bastidores-1": 2, "bastidores-2": 2, "bastidores-3": 2, "bastidores-4": 2, "show-1": 2, "show-2": 2, "show-3": 2, "show-4": 2, "academia-4": 2, "viagem-1": 2, "viagem-2": 2, "viagem-3": 2, "viagem-4": 2, "viagem-5": 2, "viagem-6": 2, "cafe-2": 2, "cafe-4": 2, "cafe-5": 2, "loja-2": 2, "horti-1": 2, "horti-2": 2, "horti-4": 2, "horti-5": 2, "escola-1": 2, "escola-3": 2, "pet-1": 2, "pet-2": 2, "pet-3": 2, "pet-4": 2 };
  var PANO = { viagem: 1, casamento: 1, imovel: 1 };
  var CAT_POOL = { familia: "familia", viagem: "viagem", aniversario: "amigos", bebe: "familia", casamento: "casamento", formatura: "formatura", datas: "familia", natal: "familia", anonovo: "amigos", evento: "evento", mood: "viagem", insta: "amigos", antes: "salao", pet: "pet", comida: "comida", esporte: "academia", moda: "salao", carrossel: "viagem" };
  var REAIS = {}, REAIS_T = 0;
  function poolDe(p) { var m = MOD[p.modelo]; return m ? (m.amostra || CAT_POOL[m.cat] || "") : ""; }
  function real(nome) {
    var r = REAIS[nome]; if (r) return r.ok ? r.cv : null;
    r = REAIS[nome] = { ok: false }; var im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
    im.onload = function () { try { r.cv = reduzir(im, 1100); r.ok = true; } catch (e) { r.ok = false; } clearTimeout(REAIS_T); REAIS_T = setTimeout(function () { MINIS = {}; MINI_GER++; if ($("fcMods")) desenharModelos(); ver(); }, 350); };
    im.onerror = function () { r.falhou = true; }; im.src = AM_URL + nome + "-v" + (AM_VER[nome] || 1) + ".webp"; return null;
  }
  function amostraReal(p, i, ce) { var pool = poolDe(p), n = POOLS[pool]; if (!n) return null; if (ce && ce.base && ce.w > 0.6 && PANO[pool]) { var pc = real(pool + "-pano-1"); if (pc) return pc; } return real(pool + "-" + (i % n + 1)); }
  function cena(i, W, H) {
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    function ceu(a, b) { var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    function sol(cx, cy, r, cor) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r * 3); g.addColorStop(0, cor); g.addColorStop(0.25, cor); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    function monte(y0, amp, cor, seed) { x.fillStyle = cor; x.beginPath(); x.moveTo(0, H); for (var k = 0; k <= 40; k++) { var px = k / 40 * W; x.lineTo(px, y0 - amp * (0.5 + 0.5 * Math.sin(k * 0.55 + seed) * Math.cos(k * 0.21 + seed * 2))); } x.lineTo(W, H); x.fill(); }
    function bokeh(n, cores) { for (var k = 0; k < n; k++) { var r = (0.02 + h(i * 50 + k) * 0.07) * W, g = x.createRadialGradient(0, 0, 0, 0, 0, r); x.save(); x.translate(h(k + i * 9) * W, h(k * 3 + i) * H * 0.8); g.addColorStop(0, cores[k % cores.length]); g.addColorStop(1, "rgba(0,0,0,0)"); x.globalAlpha = 0.55; x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.restore(); } }
    switch (i % 8) {
      case 0: ceu("#ff9a5a", "#ffd9a0"); sol(W * 0.62, H * 0.52, W * 0.06, "#fff2c2"); x.fillStyle = "#2f6f9a"; x.fillRect(0, H * 0.6, W, H * 0.4); for (var k = 0; k < 30; k++) { x.fillStyle = "rgba(255,230,180," + (0.2 + h(k) * 0.4) + ")"; x.fillRect(W * (0.5 + h(k + 2) * 0.25), H * (0.62 + h(k + 5) * 0.3), W * 0.05 * h(k + 7), 2); } x.fillStyle = "#e9c48e"; x.beginPath(); x.moveTo(0, H); x.quadraticCurveTo(W * 0.4, H * 0.78, W, H * 0.92); x.lineTo(W, H); x.fill(); break;
      case 1: ceu("#8ec5ff", "#e8f4ff"); monte(H * 0.55, H * 0.25, "#9aa9c7", 1); monte(H * 0.68, H * 0.2, "#5f7aa0", 3); monte(H * 0.82, H * 0.12, "#2f5a4a", 5); x.fillStyle = "rgba(255,255,255,.75)"; x.beginPath(); x.moveTo(W * 0.32, H * 0.32); x.lineTo(W * 0.38, H * 0.25); x.lineTo(W * 0.44, H * 0.33); x.fill(); break;
      case 2: ceu("#0b1030", "#2a1d4f"); bokeh(26, ["#ffd36b", "#ff6fa0", "#6fd3ff", "#ffffff"]); x.fillStyle = "#07091a"; for (var b = 0; b < 12; b++) { var bw = W * (0.05 + h(b) * 0.07), bh = H * (0.25 + h(b + 3) * 0.4); x.fillRect(b * W / 12, H - bh, bw, bh); x.fillStyle = "rgba(255,215,120,.7)"; for (var j = 0; j < 8; j++) if (h(b * 9 + j) > 0.5) x.fillRect(b * W / 12 + bw * 0.25, H - bh + j * bh / 9, bw * 0.15, bh / 30); x.fillStyle = "#07091a"; } break;
      case 3: ceu("#3a1260", "#e0457b"); bokeh(30, ["#ffe066", "#ff8fab", "#9bf6ff"]); for (var q = 0; q < 50; q++) { x.save(); x.translate(h(q + 1) * W, h(q + 2) * H); x.rotate(q); x.fillStyle = ["#ffd23f", "#ff6b8a", "#4fc3f7", "#fff"][q % 4]; x.fillRect(-4, -7, 8, 14); x.restore(); } break;
      case 4: ceu("#b9e3ff", "#f6fbff"); x.fillStyle = "#6bab4a"; x.fillRect(0, H * 0.55, W, H * 0.45); for (var f = 0; f < 140; f++) { var fx = h(f) * W, fy = H * (0.58 + h(f + 9) * 0.42), fr = (2 + h(f + 4) * 5) * (fy / H) * W / 300; x.fillStyle = ["#ffd166", "#ef476f", "#ffffff", "#f78c6b"][f % 4]; x.beginPath(); x.arc(fx, fy, fr, 0, TAU); x.fill(); } break;
      case 5: ceu("#a6d8c0", "#e9f7ef"); for (var t = 0; t < 14; t++) { var tx = h(t + 20) * W, tw = W * 0.06, th = H * (0.5 + h(t) * 0.4); x.fillStyle = "#5b3b25"; x.fillRect(tx, H - th * 0.5, tw * 0.25, th * 0.5); x.fillStyle = ["#2f6b3f", "#3f8a4f", "#24583a"][t % 3]; x.beginPath(); x.moveTo(tx + tw * 0.12, H - th); x.lineTo(tx + tw * 1.4, H - th * 0.35); x.lineTo(tx - tw * 1.1, H - th * 0.35); x.fill(); } break;
      case 6: ceu("#ffb36b", "#ffe1b8"); sol(W * 0.3, H * 0.3, W * 0.07, "#fff4d0"); monte(H * 0.7, H * 0.1, "#e9a25a", 2); monte(H * 0.82, H * 0.08, "#d0823d", 4); monte(H * 0.94, H * 0.06, "#b86a2c", 6); break;
      default: ceu("#1a1a2e", "#3e1f47"); for (var l = 0; l < 6; l++) { var g2 = x.createLinearGradient(W * (0.2 + l * 0.13), 0, W * 0.5, H); g2.addColorStop(0, ["rgba(120,200,255,.55)", "rgba(255,120,200,.5)", "rgba(255,230,120,.5)"][l % 3]); g2.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g2; x.beginPath(); x.moveTo(W * (0.2 + l * 0.13), 0); x.lineTo(W * (0.1 + l * 0.16), H); x.lineTo(W * (0.25 + l * 0.16), H); x.fill(); } x.fillStyle = "#0a0a12"; for (var p = 0; p < 26; p++) { x.beginPath(); x.arc(p / 26 * W + h(p) * 12, H * 0.92, W * 0.03, 0, TAU); x.fill(); x.fillRect(p / 26 * W + h(p) * 12 - W * 0.02, H * 0.92, W * 0.04, H * 0.08); }
    }
    /* grão de foto de verdade */
    /* 23/12 (desempenho): o grão usava um seno por ponto (480 mil por foto × 8 fotos = a maior travada ao abrir a colagem); agora é uma conta de inteiros, igual a cada vez */
    var d = x.getImageData(0, 0, W, H), a = d.data, sg = ((i + 1) * 2654435761) >>> 0; for (var n = 0; n < a.length; n += 4) { sg = (Math.imul(sg, 1664525) + 1013904223) >>> 0; var r = ((sg >>> 24) / 255 - 0.5) * 18; a[n] += r; a[n + 1] += r; a[n + 2] += r; } x.putImageData(d, 0, 0);
    var v = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.28)"); x.fillStyle = v; x.fillRect(0, 0, W, H);
    return c;
  }
  function amostras() { if (!AMOSTRAS) { AMOSTRAS = []; for (var i = 0; i < 8; i++) (function (i) { var o = { amostra: true }, c = null; Object.defineProperty(o, "cv", { enumerable: true, get: function () { return c || (c = cena(i, i % 3 === 1 ? 600 : 800, i % 3 === 1 ? 800 : 600)); } }); AMOSTRAS.push(o); })(i); }   /* cada foto de exemplo só é desenhada quando alguém a usa */ return AMOSTRAS; }

  /* ================= ESTADO ================= */
  var FOTOS = {};        // id → { cv (≤ 2400 px), w, h, mini, nome }
  var P = null, HIST = [], FUT = [], HIST_T = 0, SALVAR_T = 0;
  var CSEL = -1, ISEL = null;   // célula escolhida · item escolhido {k:"t"|"a", i}
  var TOCANDO = false, T0 = 0, TEMPO = 0, RAF = 0;
  function novo(fmt) { var m = MODELOS[0]; return aplicarEm({ v: 1, id: uid("p"), nome: "Minha colagem", formato: fmt || m.fmt, w: 1080, h: 1350, ordem: [], cel: {}, filtro: "", semente: 1, musica: { id: "", nome: "", volume: 0.8 } }, m); }
  function aplicarEm(p, m) {
    p.modelo = m.id; p.layout = m.layout; p.estilo = m.estilo; p.fundo = JSON.parse(JSON.stringify(m.fundo)); p.gap = m.gap; p.margem = m.margem; p.cantos = m.cantos; p.forma = m.forma; p.giro = m.giro; p.cor = m.cor; p.sombra = m.sombra;
    p.topo = m.topo; p.base = m.base; p.textos = JSON.parse(JSON.stringify(m.textos)).map(function (t) { t.id = uid("t"); return t; }); p.ades = JSON.parse(JSON.stringify(m.ades)).map(function (a) { a.id = uid("a"); return a; });
    p.over = (m.over || []).slice(); p.filtro = m.filtro || ""; p.anim = Object.assign({ entrada: "montar", mov: "kenburns", ordem: "ordem", ritmo: 0.45, dur: 8, texto: "subir" }, m.anim);
    if (m.fmt && p.formato !== "livre") p.formato = m.fmt; if (m.slides) p.slides = m.slides; p.car = Object.assign({ num: true, deslize: true, linha: false }, m.car || {}); ajustarTam(p);
    return p;
  }
  function fmtDe(id) { return FORMATOS.filter(function (f) { return f[0] === id; })[0] || FORMATOS[0]; }

  /* ================= BANCO DO APARELHO ================= */
  var DB = null;
  function db() { if (DB) return DB; DB = new Promise(function (ok, erro) { var r = indexedDB.open("bw_colagem", 1); r.onupgradeneeded = function () { var d = r.result; d.createObjectStore("fotos", { keyPath: "id" }); d.createObjectStore("projetos", { keyPath: "id" }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { erro(r.error); }; }); return DB; }
  function op(loja, modo, fn) { return db().then(function (d) { return new Promise(function (ok, erro) { var t = d.transaction(loja, modo), q = fn(t.objectStore(loja)); t.oncomplete = function () { ok(q && q.result); }; t.onerror = function () { erro(t.error); }; }); }); }

  /* ================= FOTOS: importar (no aparelho) ================= */
  function imgDeBlob(b) { return new Promise(function (ok, erro) { var u = URL.createObjectURL(b), im = new Image(); im.onload = function () { ok(im); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); }; im.onerror = function () { URL.revokeObjectURL(u); erro(new Error("imagem")); }; im.src = u; }); }
  function reduzir(im, max) { var w = im.videoWidth || im.naturalWidth || im.width, hh = im.videoHeight || im.naturalHeight || im.height, k = Math.min(1, max / Math.max(w, hh)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(hh * k)); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c; }
  function abrirFoto(reg) { return imgDeBlob(reg.blob).then(function (im) { var cv = reduzir(im, 2400), mn = reduzir(cv, 220); FOTOS[reg.id] = { cv: cv, w: cv.width, h: cv.height, mini: mn.toDataURL("image/jpeg", 0.75), nome: reg.nome }; return FOTOS[reg.id]; }); }
  /* VÍDEO num lugar da colagem (28/11): o take toca mudo dentro do lugar; no arquivo de vídeo cada quadro é posto no ponto certo (seeked).
     O <video> fica aberto só enquanto o take está na biblioteca e é SOLTO ao tirar (PENTE FINO 180). Filtros e ajustes de cor não valem no vídeo. */
  function soltarVid(F) { if (!F || !F.vid) return; try { F.vid.pause(); F.vid.removeAttribute("src"); F.vid.load(); } catch (e) { } if (F.url) URL.revokeObjectURL(F.url); F.vid = null; }
  function abrirVideo(reg) {
    return new Promise(function (ok, erro) {
      var v = document.createElement("video"), u = URL.createObjectURL(reg.blob), feito = false; v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.loop = true; v.preload = "auto"; v.crossOrigin = "anonymous";
      function falhou(e) { if (feito) return; feito = true; try { v.removeAttribute("src"); v.load(); } catch (q) { } URL.revokeObjectURL(u); erro(e); }
      v.onloadeddata = function () {
        if (feito) return; if (!v.videoWidth) return falhou(new Error("sem quadro"));
        var pr = v.play(); if (pr && pr.then) pr.then(function () { v.pause(); }).catch(function () { });   /* iPhone só entrega o 1º quadro depois do play (PENTE FINO 205) */
        setTimeout(function () { if (feito) return; feito = true; var cv = reduzir(v, 1600), F = { cv: cv, w: cv.width, h: cv.height, mini: reduzir(cv, 220).toDataURL("image/jpeg", 0.75), nome: reg.nome, vid: v, url: u, dur: v.duration || 0, video: true };
          v.onseeked = function () { if (!EXP.gravando) ver(); }; FOTOS[reg.id] = F; ok(F); }, 180);
      };
      v.onerror = function () { falhou(new Error("formato")); }; setTimeout(function () { falhou(new Error("demorou")); }, 20000); v.src = u;
    });
  }
  function abrirReg(reg) { return reg.video ? abrirVideo(reg) : abrirFoto(reg); }
  async function importar(arqs) {
    arqs = arqs.filter(function (f) { return /^(image|video)\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp|gif|bmp|mp4|mov|m4v|webm)$/i.test(f.name || ""); }); if (!arqs.length) return aviso("Escolha arquivos de FOTO ou VÍDEO.", true);
    var n = 0;
    for (var i = 0; i < arqs.length; i++) {
      var f = arqs[i]; aviso("⏳ Trazendo " + (i + 1) + " de " + arqs.length + "…");
      if (/^video\//.test(f.type) || /\.(mp4|mov|m4v|webm)$/i.test(f.name || "")) {
        try {
          var vb = new Blob([await f.arrayBuffer()], { type: f.type || "video/mp4" }), vnome = f.name || "video";
          if (window.BWVideoIphone) try { var cvv = await BWVideoIphone.converterSePreciso(vb, f.name, function (pp) { aviso("⏳ Convertendo " + String(f.name).slice(0, 24) + " · " + Math.round(pp.pct || 0) + "%", "", 0); }); if (cvv) { vb = cvv.blob; vnome = cvv.nome; } } catch (e) { }
          var vid = uid("v"), vreg = { id: vid, nome: vnome, blob: vb, video: true }; await abrirVideo(vreg);
          await op("fotos", "readwrite", function (st) { return st.put(vreg); }).catch(function () { aviso("Sem espaço no aparelho: o vídeo fica só até fechar a página.", true); });
          P.fotos = P.fotos || []; P.fotos.push(vid); encaixar(vid); n++;
        } catch (e) { aviso("Não deu para abrir o vídeo " + (f.name || "") + ".", true); }
        continue;
      }
      try {
        var b = new Blob([await f.arrayBuffer()], { type: f.type || "image/jpeg" });   /* cópia na memória (PENTE FINO 47) */
        if (window.BWHeic) try { var cvt = await BWHeic.converterSePreciso(b, f.name, function () { aviso("⏳ Convertendo a foto HEIC…"); }); if (cvt) b = cvt; } catch (e) { }
        var im = await imgDeBlob(b), cv = reduzir(im, 2400), jb = await new Promise(function (ok) { cv.toBlob(ok, "image/jpeg", 0.92); }), id = uid("f");
        var reg = { id: id, nome: f.name || "foto", blob: jb || b }; await op("fotos", "readwrite", function (s) { return s.put(reg); }).catch(function () { });
        FOTOS[id] = { cv: cv, w: cv.width, h: cv.height, mini: reduzir(cv, 220).toDataURL("image/jpeg", 0.75), nome: reg.nome };
        P.fotos = P.fotos || []; P.fotos.push(id); encaixar(id); n++;
      } catch (e) { aviso("Não deu para abrir " + (f.name || "a foto") + ".", true); }
    }
    if (n) { mudou(); desenharFotos(); aviso("✓ " + n + " arquivo" + (n > 1 ? "s" : "") + " na colagem."); }
  }
  function nCels() { return layDe(P).cels.length; }
  function vaga(f) { return !FOTOS[f] && !(ABRINDO && f); }   /* enquanto as fotos guardadas ainda abrem, lugar com foto por chegar NÃO é vago */
  function encaixar(id) {   /* nova foto entra na célula escolhida vazia ou na primeira vazia */
    var n = nCels(); P.ordem = P.ordem || [];
    if (CSEL >= 0 && CSEL < n && vaga(P.ordem[CSEL])) { P.ordem[CSEL] = id; return; }
    for (var i = 0; i < n; i++) if (vaga(P.ordem[i])) { P.ordem[i] = id; return; }
  }

  /* ================= DESENHO ================= */
  function rr(x, X, Y, W, H, r) { r = Math.max(0, Math.min(r, W / 2, H / 2)); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); }
  function caminhoForma(x, f, X, Y, W, H, r) {
    if (f === "circulo") { x.beginPath(); x.ellipse(X + W / 2, Y + H / 2, W / 2, H / 2, 0, 0, TAU); return; }
    if (f === "coracao") { var cx = X + W / 2; x.beginPath(); x.moveTo(cx, Y + H * 0.28); x.bezierCurveTo(cx, Y + H * 0.02, X, Y - H * 0.02, X, Y + H * 0.33); x.bezierCurveTo(X, Y + H * 0.62, cx, Y + H * 0.78, cx, Y + H); x.bezierCurveTo(cx, Y + H * 0.78, X + W, Y + H * 0.62, X + W, Y + H * 0.33); x.bezierCurveTo(X + W, Y - H * 0.02, cx, Y + H * 0.02, cx, Y + H * 0.28); x.closePath(); return; }
    if (f === "hex") { x.beginPath(); for (var k = 0; k < 6; k++) { var a = k / 6 * TAU; x.lineTo(X + W / 2 + Math.cos(a) * W / 2, Y + H / 2 + Math.sin(a) * H / 2); } x.closePath(); return; }
    if (f === "arco") { x.beginPath(); x.moveTo(X, Y + H); x.lineTo(X, Y + W / 2); x.arc(X + W / 2, Y + W / 2, W / 2, Math.PI, 0); x.lineTo(X + W, Y + H); x.closePath(); return; }
    if (f === "estrela") { x.beginPath(); for (var s = 0; s < 10; s++) { var ang = -Math.PI / 2 + s * Math.PI / 5, rad = s % 2 ? 0.42 : 1; x.lineTo(X + W / 2 + Math.cos(ang) * W / 2 * rad, Y + H / 2 + Math.sin(ang) * H / 2 * rad); } x.closePath(); return; }
    rr(x, X, Y, W, H, f === "redondo" ? Math.max(r, Math.min(W, H) * 0.08) : r);
  }
  /* textura/padrão do fundo (cacheada por tamanho e cores) */
  var CACHE_FUNDO = {};
  function fundoTextura(fd, W, H) {
    var k = Math.min(1, 1200 / Math.max(W, H)), w = Math.max(2, Math.round(W * k)), hh = Math.max(2, Math.round(H * k)), chave = [fd.t, fd.c1, fd.c2, w, hh].join("|");
    if (CACHE_FUNDO[chave]) return CACHE_FUNDO[chave];
    var c = document.createElement("canvas"); c.width = w; c.height = hh; var x = c.getContext("2d"), m = Math.min(w, hh), c1 = fd.c1 || "#ffffff", c2 = fd.c2 || c1;
    function ruido(q, mono) { var d = x.getImageData(0, 0, w, hh), a = d.data; for (var i = 0; i < a.length; i += 4) { var r = (Math.random() - 0.5) * q; a[i] += r; a[i + 1] += mono ? r : r * 0.9; a[i + 2] += mono ? r : r * 0.8; } x.putImageData(d, 0, 0); }
    x.fillStyle = c1; x.fillRect(0, 0, w, hh);
    if (fd.t === "degrade") { var g = x.createLinearGradient(0, 0, w, hh); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, w, hh); ruido(6, true); }
    else if (fd.t === "papel" || fd.t === "kraft") { var gp = x.createRadialGradient(w / 2, hh / 2, m * 0.2, w / 2, hh / 2, Math.max(w, hh) * 0.75); gp.addColorStop(0, c1); gp.addColorStop(1, c2); x.fillStyle = gp; x.fillRect(0, 0, w, hh); ruido(fd.t === "kraft" ? 26 : 12, false); x.globalAlpha = fd.t === "kraft" ? 0.18 : 0.08; x.strokeStyle = "#5a4027"; for (var f = 0; f < 260; f++) { x.lineWidth = 0.6; x.beginPath(); var fx = Math.random() * w, fy = Math.random() * hh; x.moveTo(fx, fy); x.lineTo(fx + (Math.random() - 0.5) * m * 0.05, fy + (Math.random() - 0.5) * m * 0.02); x.stroke(); } x.globalAlpha = 1; }
    else if (fd.t === "linho") { ruido(10, true); x.globalAlpha = 0.09; x.fillStyle = "#000"; for (var l = 0; l < w; l += 3) x.fillRect(l, 0, 1, hh); for (var l2 = 0; l2 < hh; l2 += 3) x.fillRect(0, l2, w, 1); x.globalAlpha = 1; ruido(8, true); }
    else if (fd.t === "cortica") { for (var k2 = 0; k2 < w * hh / 26; k2++) { x.fillStyle = Math.random() > 0.5 ? c2 : "rgba(255,240,210,.35)"; x.beginPath(); x.arc(Math.random() * w, Math.random() * hh, 0.6 + Math.random() * 1.8, 0, TAU); x.fill(); } ruido(14, false); var vb = x.createRadialGradient(w / 2, hh / 2, m * 0.3, w / 2, hh / 2, Math.max(w, hh) * 0.75); vb.addColorStop(0, "rgba(0,0,0,0)"); vb.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = vb; x.fillRect(0, 0, w, hh); }
    else if (fd.t === "madeira") { for (var y = 0; y < hh; y += Math.max(30, m * 0.14)) { var tab = Math.max(30, m * 0.14), gm = x.createLinearGradient(0, y, 0, y + tab); gm.addColorStop(0, c1); gm.addColorStop(0.5, c2); gm.addColorStop(1, c1); x.fillStyle = gm; x.fillRect(0, y, w, tab); x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, y + tab - 1.5, w, 1.5);
        x.strokeStyle = "rgba(0,0,0,.12)"; for (var v = 0; v < 9; v++) { x.lineWidth = 0.8 + Math.random(); x.beginPath(); var yy = y + Math.random() * tab; x.moveTo(0, yy); for (var px = 0; px <= w; px += 20) x.lineTo(px, yy + Math.sin(px * 0.01 + v * 3 + y) * tab * 0.08); x.stroke(); } } ruido(10, false); }
    else if (fd.t === "marmore") { ruido(6, true); x.strokeStyle = c2; for (var mv = 0; mv < 16; mv++) { x.globalAlpha = 0.15 + Math.random() * 0.35; x.lineWidth = 0.5 + Math.random() * 2.2; x.beginPath(); var mx = Math.random() * w, my = 0; x.moveTo(mx, my); while (my < hh) { mx += (Math.random() - 0.5) * m * 0.12; my += m * 0.05; x.lineTo(mx, my); } x.stroke(); } x.globalAlpha = 1; }
    else if (fd.t === "lousa") { ruido(14, true); x.globalAlpha = 0.06; x.fillStyle = "#fff"; for (var ls = 0; ls < 40; ls++) { x.save(); x.translate(Math.random() * w, Math.random() * hh); x.rotate(Math.random() * 3); x.fillRect(-m * 0.1, -2, m * 0.2, 4); x.restore(); } x.globalAlpha = 1; var bord = Math.max(6, m * 0.035); x.strokeStyle = "#6b4a2c"; x.lineWidth = bord; x.strokeRect(bord / 2, bord / 2, w - bord, hh - bord); }
    else if (fd.t === "concreto") { ruido(30, true); var gc = x.createLinearGradient(0, 0, 0, hh); gc.addColorStop(0, "rgba(255,255,255,.12)"); gc.addColorStop(1, "rgba(0,0,0,.12)"); x.fillStyle = gc; x.fillRect(0, 0, w, hh); }
    else if (fd.t === "bolinhas") { var p = Math.max(14, m * 0.06); x.fillStyle = c2; for (var by = 0; by < hh + p; by += p) for (var bx = (by / p) % 2 ? p / 2 : 0; bx < w + p; bx += p) { x.beginPath(); x.arc(bx, by, p * 0.16, 0, TAU); x.fill(); } }
    else if (fd.t === "listras") { var lw = Math.max(10, m * 0.05); x.fillStyle = c2; x.save(); x.translate(w / 2, hh / 2); x.rotate(-Math.PI / 4); for (var sx = -Math.max(w, hh) * 1.5; sx < Math.max(w, hh) * 1.5; sx += lw * 2) x.fillRect(sx, -Math.max(w, hh) * 1.5, lw, Math.max(w, hh) * 3); x.restore(); }
    else if (FN[fd.t]) FN[fd.t].f(x, w, hh, c1, c2);
    else ruido(3, true);
    var chs = Object.keys(CACHE_FUNDO); if (chs.length > 24) delete CACHE_FUNDO[chs[0]];
    CACHE_FUNDO[chave] = c; return c;
  }
  /* ajustes e filtros por pixel (valem no iPhone: sem ctx.filter) — cacheado */
  var CACHE_AJ = {};
  function processada(fid, src, aj, filtro, alvo) {
    aj = aj || {}; var chave = fid + "|" + alvo + "|" + [aj.b || 0, aj.c || 0, aj.s || 0, aj.t || 0, filtro || ""].join(",");
    if (!aj.b && !aj.c && !aj.s && !aj.t && !filtro) return src;
    if (CACHE_AJ[chave]) return CACHE_AJ[chave];
    var c = reduzir(src, alvo), x = c.getContext("2d", { willReadFrequently: true }), d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    var b = (aj.b || 0) * 1.6, ct = 1 + (aj.c || 0) / 100, sa = 1 + (aj.s || 0) / 100, tp = (aj.t || 0) * 0.6;
    for (var i = 0; i < a.length; i += 4) {
      var r = a[i], g = a[i + 1], bl = a[i + 2];
      if (filtro === "pb" || filtro === "noir") { var y = 0.299 * r + 0.587 * g + 0.114 * bl; if (filtro === "noir") y = (y - 128) * 1.35 + 118; r = g = bl = y; }
      else if (filtro === "sepia") { var r2 = r * 0.393 + g * 0.769 + bl * 0.189, g2 = r * 0.349 + g * 0.686 + bl * 0.168, b2 = r * 0.272 + g * 0.534 + bl * 0.131; r = r2; g = g2; bl = b2; }
      else if (filtro === "quente") { r += 16; bl -= 14; }
      else if (filtro === "frio") { r -= 12; bl += 16; }
      else if (filtro === "vivo") { var m0 = (r + g + bl) / 3; r = m0 + (r - m0) * 1.45; g = m0 + (g - m0) * 1.45; bl = m0 + (bl - m0) * 1.45; }
      else if (filtro === "vintage") { r = r * 0.9 + 30; g = g * 0.85 + 22; bl = bl * 0.7 + 30; }
      else if (filtro === "desbotado") { r = r * 0.8 + 40; g = g * 0.8 + 40; bl = bl * 0.8 + 44; }
      else if (filtro === "dourado") { r = r * 1.05 + 18; g = g * 0.98 + 8; bl = bl * 0.78; }
      r += b + tp; g += b; bl += b - tp;
      r = (r - 128) * ct + 128; g = (g - 128) * ct + 128; bl = (bl - 128) * ct + 128;
      if (sa !== 1) { var l = 0.299 * r + 0.587 * g + 0.114 * bl; r = l + (r - l) * sa; g = l + (g - l) * sa; bl = l + (bl - l) * sa; }
      a[i] = r; a[i + 1] = g; a[i + 2] = bl;
    }
    x.putImageData(d, 0, 0);
    var ks = Object.keys(CACHE_AJ); if (ks.length > 40) delete CACHE_AJ[ks[0]];
    CACHE_AJ[chave] = c; return c;
  }
  function fotoDaCel(p, i, opt) {
    var fid = p.ordem && p.ordem[i], F = FOTOS[fid];
    if (!F && layDe(p).repete) { var ids = (p.ordem || []).filter(function (q) { return FOTOS[q]; }); if (!ids.length) ids = (p.fotos || []).filter(function (q) { return FOTOS[q]; }); if (ids.length) { fid = ids[i % ids.length]; F = FOTOS[fid]; } }
    if (F) return F.vid && F.vid.readyState >= 2 ? { fid: fid, cv: F.vid, vazia: false, video: true } : { fid: fid, cv: F.cv, vazia: false, video: !!F.video };
    if (opt.semAmostra) return null;
    var rr0 = amostraReal(p, i, (layDe(p).cels || [])[i]); if (rr0) return { fid: "re" + poolDe(p) + i, cv: rr0, vazia: true };
    var am = amostras(); return { fid: "am" + (i % am.length), cv: am[i % am.length].cv, vazia: true };
  }
  /* desenha a foto "cobrindo" o retângulo, com ponto de foco, zoom, giro de 90° e espelho */
  function cobrir(x, src, X, Y, W, H, cel, extraZ, dx, dy) {
    var tot = giroCel(cel).r, q90 = Math.round(tot / 90), g90 = ((q90 % 4) + 4) % 4, res = (tot - q90 * 90) * Math.PI / 180, SW = src.videoWidth || src.width, SH = src.videoHeight || src.height, iw = g90 % 2 ? SH : SW, ih = g90 % 2 ? SW : SH;
    var kz = res ? Math.abs(Math.cos(res)) + Math.abs(Math.sin(res)) * Math.max(W / H, H / W) : 1;
    var z = (cel.z || 1) * (extraZ || 1) * kz, s = Math.max(W / iw, H / ih) * z, dw = iw * s, dh = ih * s;
    var ox = (W - dw) * (cel.x == null ? 0.5 : cel.x) + (dx || 0), oy = (H - dh) * (cel.y == null ? 0.5 : cel.y) + (dy || 0);
    x.save(); x.translate(X + ox + dw / 2, Y + oy + dh / 2); if (res) x.rotate(res); if (cel.e || cel.v) x.scale(cel.e ? -1 : 1, cel.v ? -1 : 1); x.rotate(g90 * Math.PI / 2);
    var w0 = g90 % 2 ? dh : dw, h0 = g90 % 2 ? dw : dh; x.drawImage(src, -w0 / 2, -h0 / 2, w0, h0); x.restore();
    return { dw: dw, dh: dh };
  }
  /* giro da foto no lugar: { r: graus totais, h: espelho, v: virar } — g (90° antigos) continua valendo */
  function giroCel(cel) { cel = cel || {}; return { r: (window.BWGirar ? BWGirar.norm : function (a) { return a; })((cel.g || 0) * 90 + (cel.r || 0)), h: !!cel.e, v: !!cel.v }; }
  function porGiroCel(cel, v) { delete cel.g; cel.r = window.BWGirar ? BWGirar.norm(v.r) : v.r; cel.e = !!v.h; cel.v = !!v.v; if (!cel.r) delete cel.r; if (!cel.e) delete cel.e; if (!cel.v) delete cel.v; }
  function fita(x, cx, cy, w, hh, ang, cor) {
    x.save(); x.translate(cx, cy); x.rotate(ang); x.fillStyle = cor || "rgba(244,232,196,.78)"; x.beginPath(); x.moveTo(-w / 2, -hh / 2);
    for (var i = 0; i <= 6; i++) x.lineTo(-w / 2 + i * w / 6, -hh / 2 + (i % 2 ? hh * 0.08 : 0)); x.lineTo(w / 2 - hh * 0.06, 0); x.lineTo(w / 2, hh / 2);
    for (var j = 6; j >= 0; j--) x.lineTo(-w / 2 + j * w / 6, hh / 2 - (j % 2 ? hh * 0.08 : 0)); x.lineTo(-w / 2 + hh * 0.06, 0); x.closePath();
    x.shadowColor = "rgba(0,0,0,.18)"; x.shadowBlur = hh * 0.25; x.fill(); x.shadowColor = "transparent"; x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(-w / 2, -hh / 2, w, hh * 0.3); x.restore();
  }
  function prendedor(x, cx, cy, s) { x.save(); x.translate(cx, cy); var g = x.createLinearGradient(-s * 0.18, 0, s * 0.18, 0); g.addColorStop(0, "#c89463"); g.addColorStop(0.5, "#e8c08e"); g.addColorStop(1, "#b07b4b"); x.fillStyle = g; x.shadowColor = "rgba(0,0,0,.35)"; x.shadowBlur = s * 0.12; x.shadowOffsetY = s * 0.05; rr(x, -s * 0.12, -s * 0.55, s * 0.24, s * 1.0, s * 0.06); x.fill(); x.shadowColor = "transparent"; x.fillStyle = "#7a7a7a"; x.fillRect(-s * 0.14, -s * 0.12, s * 0.28, s * 0.12); x.restore(); }
  var LAYRODA = { ntGui8: 1, ntRel12: 1, ntBola5: 1 }, TVIVO = 0;   /* roda e relógio: bola sem fio · TVIVO = tempo do quadro (lâmpadas piscando) */
  function alfinete(x, cx, cy, r, cs, chato) { x.save(); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = r * 0.7; x.shadowOffsetY = r * 0.5; var g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.05, cx, cy, r * 1.05); g.addColorStop(0, cs[0]); g.addColorStop(0.5, cs[1]); g.addColorStop(1, cs[2]); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.shadowColor = "transparent"; x.strokeStyle = chato ? "rgba(255,245,200,.7)" : "rgba(255,255,255,.25)"; x.lineWidth = r * 0.12; x.beginPath(); x.arc(cx, cy, r * 0.62, 0, TAU); x.stroke(); x.restore(); }
  function bordaRasgada(x, X, Y, W, H, seed) {
    x.beginPath(); var n = 34, j = Math.min(W, H) * 0.025;
    for (var i = 0; i <= n; i++) x.lineTo(X + i / n * W, Y + (h(seed + i) - 0.5) * j);
    for (var i2 = 0; i2 <= n; i2++) x.lineTo(X + W + (h(seed + 50 + i2) - 0.5) * j, Y + i2 / n * H);
    for (var i3 = n; i3 >= 0; i3--) x.lineTo(X + i3 / n * W, Y + H + (h(seed + 90 + i3) - 0.5) * j);
    for (var i4 = n; i4 >= 0; i4--) x.lineTo(X + (h(seed + 130 + i4) - 0.5) * j, Y + i4 / n * H);
    x.closePath();
  }
  function cartaoAspecto(est) { return est === "polaroid" || est === "varal" || est === "polacoracao" || est === "alfineteouro" ? 0.84 : est === "enfeite" ? 1 : est === "scrap" || est === "rasgado" ? 0.92 : 0; }

  /* animação: quando cada célula entra (0..1) */
  function ordemEntrada(p, cels) {
    var n = cels.length, idx = cels.map(function (c, i) { return i; }), mo = p.anim.ordem;
    if (mo === "aleatoria") idx.sort(function (a, b) { return h(a * 7 + p.semente) - h(b * 7 + p.semente); });
    else if (mo === "centro") idx.sort(function (a, b) { var A = cels[a], B = cels[b]; return Math.hypot(A.x + A.w / 2 - 0.5, A.y + A.h / 2 - 0.5) - Math.hypot(B.x + B.w / 2 - 0.5, B.y + B.h / 2 - 0.5); });
    var rank = new Array(n);
    if (ehCar(p) && mo !== "juntas") {   /* carrossel: cada slide se monta no seu tempo (o vídeo de cada slide começa do zero) */
      var ns = nSlides(p), cont = {}; idx.forEach(function (c) { var sl = Math.min(ns - 1, Math.floor((cels[c].x + cels[c].w / 2) * ns)); rank[c] = cont[sl] = (cont[sl] == null ? 0 : cont[sl] + 1); }); return rank;
    }
    idx.forEach(function (c, k) { rank[c] = mo === "juntas" ? 0 : k; }); return rank;
  }
  function tempos(p) {
    var l = layDe(p), n = l.cels.length, ritmo = l.repete ? Math.min(p.anim.ritmo, 2.4 / n) : p.anim.ritmo, maxRank = p.anim.ordem === "juntas" ? 0 : ehCar(p) ? Math.max.apply(0, ordemEntrada(p, l.cels).concat([0])) : n - 1;
    var fimFotos = 0.3 + maxRank * ritmo + 0.8, txt = fimFotos + 0.1, fimTudo = txt + 0.9 + (p.ades || []).length * 0.12;
    return { ritmo: ritmo, fimFotos: fimFotos, txt: txt, fimTudo: fimTudo, dur: Math.max(+p.anim.dur || 8, Math.ceil((fimTudo + 1.5) * 2) / 2) };
  }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeBack(t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function bounce(t) { var n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; }

  /* desenha tudo — opt: { previa, semAmostra, t (s) ou undefined = final parado, pc (projeto alternativo, p/ miniatura) } */
  var GEO = { cels: [], itens: [] };
  function render(W, H, opt) {
    opt = opt || {}; var p = opt.pc || P, anima = opt.t != null, t = anima ? opt.t : 0, TV0 = TVIVO = anima ? t : opt.vivo || 0, TM = anima ? tempos(p) : null;
    var c = document.createElement("canvas"), jan = opt.janela; c.width = jan ? jan.w : W; c.height = H; var x = c.getContext("2d"); x.imageSmoothingQuality = "high";
    if (jan) x.translate(-jan.x, 0);   /* só um pedaço (um slide do carrossel): desenha tudo deslocado e o canvas corta o resto */
    var m = Math.min(W, H), cs = [p.fundo.c1, p.fundo.c2, "#E8B54A"];
    /* 1 · fundo */
    if (opt.semFundo) { } else if (p.fundo.t === "foto") { var f0 = fotoDaCel(p, 0, opt); x.fillStyle = p.fundo.c1 || "#222"; x.fillRect(0, 0, W, H); if (f0) { var pq = reduzir(f0.cv, 60); x.save(); x.globalAlpha = 0.9; cobrir(x, pq, -W * 0.05, -H * 0.05, W * 1.1, H * 1.1, {}); x.restore(); x.fillStyle = "rgba(0,0,0,.22)"; x.fillRect(0, 0, W, H); } }
    else x.drawImage(fundoTextura(p.fundo, W, H), 0, 0, W, H);
    if (opt.soFundo) return c;
    if (anima) overlays(x, W, H, t, p, cs, "fundo"); else if (!opt.semVivo) overlaysNatal(x, W, H, p, opt.vivo, "fundo");
    /* 2 · área das fotos */
    var mg = (+p.margem || 0) / 100 * m, g = (+p.gap || 0) / 100 * m, topo = (+p.topo || 0) / 100 * H, base = (+p.base || 0) / 100 * H;
    var bx = mg - g / 2, by = mg - g / 2 + topo, bw = W - 2 * (mg - g / 2), bh = H - 2 * (mg - g / 2) - topo - base;
    if (mg < g / 2) { bx = 0; by = topo; bw = W; bh = H - topo - base; }
    var lay = layDe(p), est = p.estilo, cels = lay.cels, geo = [], rank = anima ? ordemEntrada(p, cels) : null;
    var formaPadrao = lay.forma || p.forma, cant = (+p.cantos || 0) / 100 * m;
    /* itens que ficam ATRÁS das fotos (árvore, placa, guirlanda) */
    var itens = [];
    (p.ades || []).forEach(function (a, k) { if (!a.atras) return; var ap = anima ? lim((t - 0.05) / 0.5, 0, 1) : 1; itens[k] = ap <= 0 ? null : desenharAdesivo(x, a, W, H, anima ? t : opt.vivo, 0.9 + 0.1 * easeOut(ap), anima || opt.vivo != null, opt.previa && ISEL && ISEL.k === "a" && ISEL.i === k, 0); });
    /* varal: o barbante passa por trás dos cartões */
    if (lay.varal) lay.varal.forEach(function (vy) { var yy = by + vy * bh + m * 0.005; x.save(); x.strokeStyle = "rgba(70,52,38,.85)"; x.lineWidth = Math.max(1.2, m * 0.0035); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = m * 0.006; x.shadowOffsetY = m * 0.004; x.beginPath(); x.moveTo(0, yy - m * 0.01); x.quadraticCurveTo(W / 2, yy + m * 0.05, W, yy - m * 0.01); x.stroke(); x.restore(); });
    for (var i = 0; i < cels.length; i++) {
      /* "photo dump": a grade tem lugares de BASE (mosaico colado, sempre limpo) e CARTÕES por cima (no estilo do modelo, cruzando a emenda) */
      var ce = cels[i], solto = lay.solto || ce.carta, estC = ce.base ? "limpo" : ce.est || est, gp = solto ? 0 : g, X = bx + ce.x * bw + gp / 2, Y = by + ce.y * bh + gp / 2, CW = ce.w * bw - gp, CH = ce.h * bh - gp;
      var asp = solto && !ce.livre ? cartaoAspecto(estC) : 0;
      if (asp) { var nw = Math.min(CW, CH * asp), nh = nw / asp; X += (CW - nw) / 2; Y += (CH - nh) / 2; CW = nw; CH = nh; }
      if (estC === "galeria" && !solto && !ce.poly) { var enc = Math.min(CW, CH) * 0.04; X += enc; Y += enc; CW -= 2 * enc; CH -= 2 * enc; }
      var rot = ((ce.r || 0) + (p.giro && !ce.base ? (h(i * 13 + (p.semente || 1)) - 0.5) * 2 * p.giro : 0)) * Math.PI / 180;
      /* entrada (animação) */
      var pr = 1, tr = { dx: 0, dy: 0, s: 1, r: 0, a: 1, sx: 1, clip: 1, flash: 0 };
      if (anima && p.anim.entrada !== "nenhuma") {
        var t0 = 0.3 + rank[i] * TM.ritmo, q = lim((t - t0) / 0.8, 0, 1); pr = q;
        if (q <= 0) { geo.push(null); continue; }
        var en = p.anim.entrada, ccx = (X + CW / 2) / W - 0.5, ccy = (Y + CH / 2) / H - 0.5;
        if (en === "montar") { var e1 = easeBack(q); tr.s = 0.55 + 0.45 * e1; tr.a = lim(q * 2.2, 0, 1); tr.dy = (1 - easeOut(q)) * H * 0.05; tr.r = (1 - easeOut(q)) * (h(i) - 0.5) * 0.5; }
        else if (en === "cair") { tr.dy = -(1 - bounce(q)) * (H * 0.9); tr.r = (1 - easeOut(q)) * (h(i + 3) - 0.5) * 1.2; tr.s = 1 + (1 - easeOut(q)) * 0.25; }
        else if (en === "voar") { var e2 = easeOut(q), ang = Math.atan2(ccy || 0.01, ccx || 0.01); tr.dx = Math.cos(ang) * (1 - e2) * W * 0.9; tr.dy = Math.sin(ang) * (1 - e2) * H * 0.9; tr.r = (1 - e2) * 0.6; }
        else if (en === "zoom") { tr.s = Math.max(0.01, easeBack(q)); tr.a = lim(q * 3, 0, 1); }
        else if (en === "girar") { var e3 = easeOut(q); tr.r = (1 - e3) * TAU; tr.s = Math.max(0.01, e3); }
        else if (en === "virar") { tr.sx = Math.max(0.02, Math.abs(Math.cos((1 - easeOut(q)) * Math.PI / 2))); tr.a = lim(q * 3, 0, 1); }
        else if (en === "deslizar") { var e4 = easeOut(q); tr.dx = -(1 - e4) * W * 0.6; tr.a = lim(q * 2, 0, 1); }
        else if (en === "revelar") { tr.clip = easeOut(q); }
        else if (en === "pilha") { var e5 = easeOut(q); tr.dx = (W / 2 - (X + CW / 2)) * (1 - e5); tr.dy = (H / 2 - (Y + CH / 2)) * (1 - e5); tr.s = 0.7 + 0.3 * e5; tr.r = (1 - e5) * (h(i + 9) - 0.5) * 0.8; }
        else if (en === "flash") { tr.a = lim(q * 4, 0, 1); tr.flash = Math.max(0, 1 - q * 1.6); }
      }
      /* movimento durante */
      var kz = 1, kdx = 0, kdy = 0;
      if (anima) {
        var vida = Math.max(0, t - (0.3 + (rank ? rank[i] : 0) * TM.ritmo));
        if (p.anim.mov === "kenburns") { kz = 1 + Math.min(0.12, vida * 0.018); kdx = Math.sin(i * 1.7) * vida * m * 0.002; kdy = Math.cos(i * 1.3) * vida * m * 0.0016; }
        else if (p.anim.mov === "respirar" && pr >= 1) tr.s *= 1 + 0.012 * Math.sin(t * 1.6 + i);
        else if (p.anim.mov === "flutuar" && pr >= 1) tr.dy += Math.sin(t * 1.4 + i * 1.3) * m * 0.006;
      }
      var cel = (p.cel && p.cel[i]) || {}, foto = fotoDaCel(p, i, opt);
      x.save();
      x.globalAlpha = tr.a;
      x.translate(X + CW / 2 + tr.dx, Y + CH / 2 + tr.dy); x.rotate(rot + tr.r); x.scale(tr.s * tr.sx, tr.s); x.translate(-CW / 2, -CH / 2);
      if (tr.clip < 1) { x.beginPath(); x.rect(0, 0, CW * tr.clip, CH); x.clip(); }
      var ph = desenharCel(x, p, estC, ce, foto, cel, CW, CH, m, cant, formaPadrao, i, kz, kdx, kdy, X, Y, cs);
      if (tr.flash > 0) { x.fillStyle = "rgba(255,255,255," + tr.flash + ")"; x.fillRect(-CW * 0.05, -CH * 0.05, CW * 1.1, CH * 1.1); }
      /* contorno de escolha (só na prévia) */
      if (opt.previa && i === CSEL) { x.globalAlpha = 1; x.setLineDash([m * 0.012, m * 0.008]); x.strokeStyle = "#fff"; x.lineWidth = Math.max(2, m * 0.005); x.strokeRect(ph.x, ph.y, ph.w, ph.h); x.setLineDash([]); }
      if (opt.previa && foto && foto.vazia && !opt.miniatura) { x.globalAlpha = 1; var bt = Math.min(ph.w, ph.h) * 0.22; x.fillStyle = "rgba(11,18,34,.62)"; x.beginPath(); x.arc(ph.x + ph.w / 2, ph.y + ph.h / 2, bt / 2, 0, TAU); x.fill(); x.fillStyle = "#fff"; x.font = "700 " + Math.round(bt * 0.62) + "px Inter, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("+", ph.x + ph.w / 2, ph.y + ph.h / 2 + bt * 0.03); }
      x.restore();
      geo.push({ x: (X + ph.x) / W, y: (Y + ph.y) / H, w: ph.w / W, h: ph.h / H, cx: (X + CW / 2) / W, cy: (Y + CH / 2) / H, r: rot, fw: ph.w, fh: ph.h, poly: ce.poly ? true : false, vazia: !foto || foto.vazia });
    }
    /* 3 · ícones e adesivos, textos, efeitos da frente */
    (p.ades || []).forEach(function (a, k) {
      if (a.atras) return; if (opt.semVivo && a.k === "ico" && ehNatal(a)) { itens[k] = null; return; }
      var ap = 1; if (anima) { ap = lim((t - TM.txt - 0.25 - k * 0.12) / 0.45, 0, 1); if (ap <= 0) { itens[k] = null; return; } }
      var rg = opt.previa && !opt.pc && VIVO[a.id] ? lim((performance.now() - VIVO[a.id]) / 1700, 0, 0.999) : 0; if (anima && !rg) { var gg = (t - TM.fimTudo + 6 - k * 0.9) % 6; if (t > TM.fimTudo - 0.4 && gg >= 0 && gg < 1.7) rg = gg / 1.7; }   /* no vídeo cada personagem acena sozinho, um de cada vez */
      itens[k] = desenharAdesivo(x, a, W, H, anima ? t : opt.vivo, easeBack(ap), anima || opt.vivo != null, opt.previa && ISEL && ISEL.k === "a" && ISEL.i === k, rg);
    });
    var itT = [];
    (p.textos || []).forEach(function (tx, k) {
      var tp = 1; if (anima) { tp = lim((t - TM.txt - k * 0.2) / 0.7, 0, 1); if (tp <= 0 && p.anim.texto !== "nenhum") { itT.push(null); return; } }
      itT.push(desenharTexto(x, tx, W, H, anima ? tp : 1, p.anim.texto, opt.previa && ISEL && ISEL.k === "t" && ISEL.i === k));
    });
    if (anima) overlays(x, W, H, t, p, cs, "frente"); else if (!opt.semVivo) overlaysNatal(x, W, H, p, opt.vivo, "frente");   /* neve, fogos e confete de Natal também saem na imagem parada */
    if (opt.previa && !opt.pc && NAT) TOQUES.forEach(function (q) { NAT.toque(x, q.k, q.x * W, q.y * H, m, (performance.now() - q.t) / 1500, q.s); });
    if (ehCar(p)) carDecor(x, p, W, H, m, opt);
    if (!opt.pc && !jan) { GEO = { W: W, H: H, cels: geo, ades: itens, textos: itT }; }
    return c;
  }
  function desenharCel(x, p, est, ce, foto, cel, CW, CH, m, cant, forma, i, kz, kdx, kdy, X0, Y0, cs) {
    var aj = cel.aj, filtro = cel.f != null ? cel.f : p.filtro, alvo = Math.min(2400, Math.max(320, Math.round(Math.max(CW, CH) * 1.6)));
    var src = foto ? ((foto.vazia && String(foto.fid).indexOf("re") !== 0) || foto.video ? foto.cv : processada(foto.fid, foto.cv, aj, filtro, alvo)) : null;
    function sombra(k) { if (p.sombra === false) return; x.shadowColor = "rgba(0,0,0," + (k || 0.35) + ")"; x.shadowBlur = m * 0.022; x.shadowOffsetY = m * 0.009; x.shadowOffsetX = m * 0.003; }
    function semSombra() { x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetX = x.shadowOffsetY = 0; }
    function foto0(X, Y, W, H, path) { x.save(); if (path) path(); else { x.beginPath(); x.rect(X, Y, W, H); } x.clip(); if (src) cobrir(x, src, X, Y, W, H, cel, kz, kdx, kdy); else { x.fillStyle = "#d9d4cc"; x.fillRect(X, Y, W, H); } x.restore(); }
    var ph = { x: 0, y: 0, w: CW, h: CH };
    if (ce.poly) {   /* diagonal: recorte pelo polígono, separado pela cor do fundo */
      var g = (+p.gap || 0) / 100 * m;
      var BW = CW / ce.w, BH = CH / ce.h, OX = -ce.x * BW, OY = -ce.y * BH;
      var caminho = function () { x.beginPath(); ce.poly.forEach(function (pt, k) { var px = OX + pt[0] * BW, py = OY + pt[1] * BH; if (k) x.lineTo(px, py); else x.moveTo(px, py); }); x.closePath(); };
      foto0(0, 0, CW, CH, caminho);
      if (g > 0) { caminho(); x.strokeStyle = p.fundo.t === "cor" || p.fundo.t === "degrade" ? p.fundo.c1 : "#ffffff"; x.lineWidth = g; x.stroke(); }
      return ph;
    }
    if (est === "polaroid" || est === "varal") {
      var b = Math.min(CW, CH) * 0.055, bb = CH * 0.17;
      x.save(); sombra(0.38); x.fillStyle = p.cor || "#FBFAF6"; x.fillRect(0, 0, CW, CH); semSombra();
      var gpap = x.createLinearGradient(0, 0, 0, CH); gpap.addColorStop(0, "rgba(255,255,255,.35)"); gpap.addColorStop(1, "rgba(0,0,0,.06)"); x.fillStyle = gpap; x.fillRect(0, 0, CW, CH); x.restore();
      foto0(b, b, CW - 2 * b, CH - b - bb); x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(b, b, CW - 2 * b, 1.2);
      ph = { x: b, y: b, w: CW - 2 * b, h: CH - b - bb };
      if (est === "varal") prendedor(x, CW / 2, 0, Math.min(CW, CH) * 0.2);
      else if (h(i * 5 + 1) > 0.45) fita(x, CW / 2, 0, CW * 0.38, CH * 0.08, (h(i) - 0.5) * 0.3);
      return ph;
    }
    if (est === "scrap") {
      var bs = Math.min(CW, CH) * 0.035;
      x.save(); sombra(0.32); x.fillStyle = "#fffdf8"; x.fillRect(0, 0, CW, CH); semSombra(); x.restore();
      foto0(bs, bs, CW - 2 * bs, CH - 2 * bs); ph = { x: bs, y: bs, w: CW - 2 * bs, h: CH - 2 * bs };
      var fw = Math.min(CW, CH) * 0.32, fh = Math.min(CW, CH) * 0.085;
      fita(x, 0, 0, fw, fh, -0.7 + (h(i) - 0.5) * 0.3); fita(x, CW, CH, fw, fh, -0.7 + (h(i + 2) - 0.5) * 0.3, "rgba(255,214,222,.75)");
      return ph;
    }
    if (est === "rasgado") {
      x.save(); sombra(0.3); bordaRasgada(x, 0, 0, CW, CH, i * 31); x.fillStyle = "#fffefa"; x.fill(); semSombra(); x.restore();
      var br = Math.min(CW, CH) * 0.05; foto0(br, br, CW - 2 * br, CH - 2 * br, function () { bordaRasgada(x, br, br, CW - 2 * br, CH - 2 * br, i * 31 + 7); });
      ph = { x: br, y: br, w: CW - 2 * br, h: CH - 2 * br }; return ph;
    }
    if (est === "galeria") {
      var mold = Math.min(CW, CH) * 0.07, pas = Math.min(CW, CH) * 0.09;
      x.save(); sombra(0.45); x.fillStyle = p.cor || "#1d1a17"; x.fillRect(0, 0, CW, CH); semSombra();
      var gm = x.createLinearGradient(0, 0, CW, CH); gm.addColorStop(0, "rgba(255,255,255,.22)"); gm.addColorStop(0.5, "rgba(255,255,255,0)"); gm.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = gm; x.fillRect(0, 0, CW, CH);
      x.fillStyle = "#f7f4ee"; x.fillRect(mold, mold, CW - 2 * mold, CH - 2 * mold);
      x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = Math.max(1, mold * 0.08); x.strokeRect(mold, mold, CW - 2 * mold, CH - 2 * mold); x.restore();
      var gx = mold + pas, gy = mold + pas, gw = CW - 2 * (mold + pas), gh = CH - 2 * (mold + pas);
      foto0(gx, gy, gw, gh); x.save(); x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = Math.max(1, pas * 0.06); x.strokeRect(gx, gy, gw, gh); x.restore();
      ph = { x: gx, y: gy, w: gw, h: gh }; return ph;
    }
    if (est === "filme") {
      var fbd = Math.min(CW, CH) * 0.13, furo = fbd * 0.45;
      x.save(); x.fillStyle = "#141414"; x.fillRect(0, 0, CW, CH);
      x.fillStyle = "#e9e2cf"; var nf = Math.max(3, Math.round(CW / (furo * 1.8)));
      for (var k = 0; k < nf; k++) { var fx = (k + 0.5) * CW / nf - furo / 2; rr(x, fx, fbd * 0.27, furo, furo * 0.72, furo * 0.12); x.fill(); rr(x, fx, CH - fbd * 0.27 - furo * 0.72, furo, furo * 0.72, furo * 0.12); x.fill(); }
      x.fillStyle = "rgba(240,190,80,.75)"; x.font = "700 " + Math.round(fbd * 0.22) + "px Inter, sans-serif"; x.textBaseline = "middle"; x.fillText((i + 1) + "A  ▸", CW * 0.04, CH - fbd * 0.08); x.restore();
      foto0(CW * 0.02, fbd, CW * 0.96, CH - 2 * fbd); ph = { x: CW * 0.02, y: fbd, w: CW * 0.96, h: CH - 2 * fbd }; return ph;
    }
    if (est === "cabine") {
      var bc = Math.min(CW, CH) * 0.045;
      x.save(); sombra(0.3); x.fillStyle = "#ffffff"; x.fillRect(0, 0, CW, CH); semSombra(); x.restore();
      foto0(bc, bc, CW - 2 * bc, CH - 2 * bc); ph = { x: bc, y: bc, w: CW - 2 * bc, h: CH - 2 * bc }; return ph;
    }
    if (est === "neon") {
      x.save(); x.shadowColor = p.cor || "#ff2bd6"; x.shadowBlur = m * 0.03; caminhoForma(x, forma, 0, 0, CW, CH, cant); x.strokeStyle = p.cor || "#ff2bd6"; x.lineWidth = Math.max(2, m * 0.007); x.stroke(); x.restore();
      foto0(0, 0, CW, CH, function () { caminhoForma(x, forma, 0, 0, CW, CH, cant); });
      x.save(); caminhoForma(x, forma, 0, 0, CW, CH, cant); x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = Math.max(1, m * 0.002); x.stroke(); x.restore(); return ph;
    }
    if (est === "borda" || est === "alfinete" || est === "nevado") {
      var bd = Math.min(CW, CH) * 0.045; x.save(); sombra(0.34); x.fillStyle = "#ffffff"; x.fillRect(0, 0, CW, CH); semSombra(); x.restore(); foto0(bd, bd, CW - 2 * bd, CH - 2 * bd);
      if (est === "alfinete") alfinete(x, CW / 2, bd * 0.6, Math.min(CW, CH) * 0.055, ["#ff9a9a", "#d3151f", "#7d0a11"]);
      if (est === "nevado") { x.save(); for (var nv = 0; nv < 2; nv++) { x.fillStyle = nv ? "#ffffff" : "#cfdfef"; x.beginPath(); x.moveTo(-bd * 0.8, bd * 0.7); for (var u = 0; u <= 16; u++) { var ux = -bd * 0.8 + u / 16 * (CW + bd * 1.6); x.lineTo(ux, -bd * (nv ? 1.15 : 0.85) - Math.sin(u / 16 * Math.PI) * bd * 0.9 - h(i * 7 + u) * bd * 0.5); } for (var d = 16; d >= 0; d--) { var dx = -bd * 0.8 + d / 16 * (CW + bd * 1.6), q2 = h(i * 3 + d * 5); x.quadraticCurveTo(dx + CW / 32, bd * (0.4 + q2 * 2.1) * (nv ? 0.86 : 1), dx, bd * 0.45); } x.closePath(); x.fill(); } x.restore(); }
      return { x: bd, y: bd, w: CW - 2 * bd, h: CH - 2 * bd };
    }
    if (est === "polacoracao" || est === "alfineteouro") {
      var pb = Math.min(CW, CH) * 0.065, pp = CH * 0.17; x.save(); sombra(0.4); x.fillStyle = p.cor || "#FBFAF6"; x.fillRect(0, 0, CW, CH); semSombra(); x.fillStyle = "rgba(0,0,0,.035)"; for (var gr = 0; gr < 40; gr++) x.fillRect(h(gr + i) * CW * 0.98, h(gr * 3 + i) * CH * 0.99, CW * 0.012, CH * 0.003); x.restore();
      foto0(pb, pb, CW - 2 * pb, CH - pb - pp); x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = Math.max(0.6, pb * 0.06); x.strokeRect(pb, pb, CW - 2 * pb, CH - pb - pp);
      if (est === "polacoracao") { x.save(); x.translate(CW - pb * 2.3, CH - pp * 0.62); x.rotate(-0.12); var hc = pp * 0.34; caminhoForma(x, "coracao", -hc / 2, -hc / 2, hc, hc * 0.95, 0); x.fillStyle = "#7d1024"; x.fill(); x.restore(); } else alfinete(x, CW / 2, pb * 0.35, CW * 0.075, ["#fff3c4", "#d9ab3c", "#8d5c12"], true);
      return { x: pb, y: pb, w: CW - 2 * pb, h: CH - pb - pp };
    }
    if (est === "ouro") {
      var od = Math.min(CW, CH) * 0.03, lo = Math.max(1, od * 0.34); x.save(); sombra(0.35); x.fillStyle = tintaOuro(x, 0, 0, CW, CH); caminhoForma(x, forma, 0, 0, CW, CH, cant); x.fill(); semSombra(); x.restore();
      foto0(lo, lo, CW - 2 * lo, CH - 2 * lo, function () { caminhoForma(x, forma, lo, lo, CW - 2 * lo, CH - 2 * lo, cant); }); x.save(); x.strokeStyle = tintaOuro(x, 0, 0, CW, CH); x.lineWidth = lo * 0.8; caminhoForma(x, forma, od * 1.7, od * 1.7, CW - od * 3.4, CH - od * 3.4, cant); x.stroke(); x.restore(); return ph;
    }
    if (est === "luzinhas") {
      var ld = Math.min(CW, CH) * 0.075; x.save(); sombra(0.45); rr(x, 0, 0, CW, CH, ld * 0.5); x.fillStyle = p.cor && p.cor !== "#FBFAF6" ? p.cor : "#8f0f18"; x.fill(); semSombra(); x.restore(); foto0(ld, ld, CW - 2 * ld, CH - 2 * ld);
      var per = 2 * (CW + CH - 2 * ld), nl = Math.max(12, Math.round(per / (ld * 1.9))), CL = ["#ffe08a", "#ff6b6b", "#7df0a5", "#7cc8ff"]; x.save(); for (var lz = 0; lz < nl; lz++) { var pz = lz / nl * per, lw0 = CW - ld, lh0 = CH - ld, lx = ld / 2, ly = ld / 2; if (pz < lw0) lx += pz; else if (pz < lw0 + lh0) { lx += lw0; ly += pz - lw0; } else if (pz < 2 * lw0 + lh0) { lx += lw0 - (pz - lw0 - lh0); ly += lh0; } else ly += lh0 - (pz - 2 * lw0 - lh0);
        var on = 0.45 + 0.55 * Math.max(0, Math.sin(TVIVO * 4 + lz * Math.PI)), cl = CL[lz % 4]; x.globalAlpha = on * 0.85; var gl = x.createRadialGradient(lx, ly, 0, lx, ly, ld * 0.75); gl.addColorStop(0, cl); gl.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gl; x.fillRect(lx - ld, ly - ld, ld * 2, ld * 2); x.globalAlpha = 1; x.fillStyle = cl; x.beginPath(); x.arc(lx, ly, ld * 0.2, 0, TAU); x.fill(); x.fillStyle = "rgba(255,255,255," + on * 0.8 + ")"; x.beginPath(); x.arc(lx - ld * 0.05, ly - ld * 0.05, ld * 0.09, 0, TAU); x.fill(); } x.restore();
      return { x: ld, y: ld, w: CW - 2 * ld, h: CH - 2 * ld };
    }
    if (est === "enfeite") {
      var er = Math.min(CW, CH) / 2, ex0 = CW / 2, ey0 = CH / 2 + er * 0.08, r1 = er * 0.92; x.save(); x.strokeStyle = "#e2bb58"; x.lineWidth = Math.max(0.8, er * 0.018); if (!LAYRODA[p.layout]) { x.beginPath(); x.moveTo(ex0, ey0 - r1 * 1.2); x.lineTo(ex0, -Y0 - CH); x.stroke(); }
      x.fillStyle = tintaOuro(x, ex0 - er * 0.2, 0, ex0 + er * 0.2, er * 0.2); rr(x, ex0 - er * 0.17, ey0 - r1 * 1.17, er * 0.34, er * 0.24, er * 0.04); x.fill(); x.beginPath(); x.arc(ex0, ey0 - r1 * 1.24, er * 0.09, 0, TAU); x.stroke(); sombra(0.4); x.fillStyle = tintaOuro(x, ex0 - r1, ey0 - r1, ex0 + r1, ey0 + r1); x.beginPath(); x.arc(ex0, ey0, r1, 0, TAU); x.fill(); semSombra(); x.restore();
      foto0(ex0 - r1 * 0.94, ey0 - r1 * 0.94, r1 * 1.88, r1 * 1.88, function () { x.beginPath(); x.arc(ex0, ey0, r1 * 0.94, 0, TAU); }); x.save(); var ge = x.createRadialGradient(ex0 - r1 * 0.4, ey0 - r1 * 0.5, r1 * 0.05, ex0, ey0, r1); ge.addColorStop(0, "rgba(255,255,255,.4)"); ge.addColorStop(0.25, "rgba(255,255,255,.04)"); ge.addColorStop(0.8, "rgba(0,0,0,0)"); ge.addColorStop(1, "rgba(0,0,0,.3)"); x.fillStyle = ge; x.beginPath(); x.arc(ex0, ey0, r1 * 0.94, 0, TAU); x.fill(); x.restore();
      return { x: ex0 - r1, y: ey0 - r1, w: 2 * r1, h: 2 * r1 };
    }
    /* ano feito de fotos: a foto aparece dentro do algarismo */
    if (ce.digito != null) {
      var dg = String(p.ano || ANO).charAt(ce.digito), km = Math.max(1, (x.getTransform ? Math.abs(x.getTransform().a) : 1)), tc = document.createElement("canvas"); tc.width = Math.max(2, Math.round(CW * km)); tc.height = Math.max(2, Math.round(CH * km)); var tx0 = tc.getContext("2d"); tx0.scale(tc.width / CW, tc.height / CH);
      if (src) cobrir(tx0, src, 0, 0, CW, CH, cel, kz, kdx, kdy); tx0.globalCompositeOperation = "destination-in"; tx0.font = "400 " + CH * 1.12 + "px Anton, Impact, sans-serif"; tx0.textAlign = "center"; tx0.textBaseline = "alphabetic"; var md = tx0.measureText(dg), larg = md.width || CW, alt = md.actualBoundingBoxAscent || CH * 0.85, sx = CW * 0.98 / larg, sy = CH * 0.98 / alt; tx0.translate(CW / 2, CH * 0.99); tx0.scale(sx, sy); tx0.fillText(dg, 0, 0);
      x.save(); x.shadowColor = "rgba(255,205,110,.75)"; x.shadowBlur = m * 0.02; x.drawImage(tc, 0, 0, CW, CH); x.restore(); x.save(); x.translate(CW / 2, CH * 0.99); x.scale(sx, sy); x.font = "400 " + CH * 1.12 + "px Anton, Impact, sans-serif"; x.textAlign = "center"; x.lineJoin = "round"; x.lineWidth = m * 0.006 / sx; x.strokeStyle = tintaOuro(x, -larg / 2, -alt, larg / 2, 0); x.strokeText(dg, 0, 0); x.restore(); tc.width = tc.height = 1; return ph;
    }
    /* limpo */
    if (p.sombra !== false && (+p.gap > 0.6 || +p.margem > 0)) { x.save(); sombra(0.22); caminhoForma(x, forma, 0, 0, CW, CH, cant); x.fillStyle = "#000"; x.fill(); x.restore(); }
    foto0(0, 0, CW, CH, function () { caminhoForma(x, forma, 0, 0, CW, CH, cant); });
    return ph;
  }
  function quebrar(x, t, larg) { var o = [], l = ""; String(t || "").split(/\s+/).forEach(function (w) { var q = l ? l + " " + w : w; if (x.measureText(q).width > larg && l) { o.push(l); l = w; } else l = q; }); if (l) o.push(l); return o.slice(0, 4); }
  function figura(x, id, s, cor, txt) {
    x.save();
    if (id === "fala") {   /* balão de conversa branco com texto curto */
      x.font = "600 " + Math.round(s * 0.2) + "px Inter, sans-serif"; var ls = quebrar(x, txt || "que dia!", s * 1.3), lw = Math.max.apply(0, ls.map(function (q) { return x.measureText(q).width; })) + s * 0.34, lh = ls.length * s * 0.25 + s * 0.24;
      x.shadowColor = "rgba(0,0,0,.28)"; x.shadowBlur = s * 0.12; x.shadowOffsetY = s * 0.04; x.fillStyle = cor || "#ffffff"; rr(x, -lw / 2, -lh / 2, lw, lh, s * 0.16); x.fill();
      x.beginPath(); x.moveTo(-lw * 0.22, lh / 2 - 2); x.lineTo(-lw * 0.34, lh / 2 + s * 0.16); x.lineTo(-lw * 0.06, lh / 2 - 2); x.fill(); x.shadowColor = "transparent";
      x.fillStyle = "#1d1d1f"; x.textAlign = "center"; x.textBaseline = "middle"; ls.forEach(function (q, k) { x.fillText(q, 0, -lh / 2 + s * 0.12 + s * 0.125 + k * s * 0.25); }); x.restore(); return;
    }
    if (id === "bilhete") {   /* bilhete de caderno: pauta azul, margem vermelha, letra à mão */
      var nw = s * 1.5, nh = s * 1.05; x.rotate(-0.04); x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = s * 0.12; x.shadowOffsetY = s * 0.05; x.fillStyle = cor || "#fffdf6"; x.fillRect(-nw / 2, -nh / 2, nw, nh); x.shadowColor = "transparent";
      x.strokeStyle = "rgba(80,120,200,.35)"; x.lineWidth = Math.max(1, s * 0.012); for (var y = -nh / 2 + nh * 0.24; y < nh / 2; y += nh * 0.15) { x.beginPath(); x.moveTo(-nw / 2, y); x.lineTo(nw / 2, y); x.stroke(); }
      x.strokeStyle = "rgba(220,60,60,.55)"; x.beginPath(); x.moveTo(-nw / 2 + nw * 0.12, -nh / 2); x.lineTo(-nw / 2 + nw * 0.12, nh / 2); x.stroke();
      fita(x, 0, -nh / 2, s * 0.6, s * 0.18, 0.06); x.fillStyle = "#24324a"; x.font = "700 " + Math.round(s * 0.2) + "px Caveat, 'Dancing Script', cursive"; x.textAlign = "left"; x.textBaseline = "alphabetic";
      quebrar(x, txt || "melhor dia do ano", nw * 0.78).forEach(function (q, k) { x.fillText(q, -nw / 2 + nw * 0.16, -nh / 2 + nh * 0.36 + k * nh * 0.15); }); x.restore(); return;
    }
    if (id === "rasgo") {   /* tira de papel rasgado (fica por cima das emendas) */
      var tw = s * 2.2, th = s * 0.42; x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = s * 0.08; x.shadowOffsetY = s * 0.03; x.fillStyle = cor || "#f3ead9"; bordaRasgada(x, -tw / 2, -th / 2, tw, th, 7); x.fill(); x.shadowColor = "transparent";
      if (txt) { x.fillStyle = "#3a2a1a"; x.font = "400 " + Math.round(s * 0.24) + "px 'Playfair Display', serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 0, s * 0.01); } x.restore(); return;
    }
    if (id === "fita") fita(x, 0, 0, s * 1.6, s * 0.42, -0.2, cor);
    else if (id === "alfinete") { x.shadowColor = "rgba(0,0,0,.4)"; x.shadowBlur = s * 0.15; x.shadowOffsetY = s * 0.1; var g = x.createRadialGradient(-s * 0.12, -s * 0.12, s * 0.05, 0, 0, s * 0.4); g.addColorStop(0, "#ff9a9a"); g.addColorStop(1, cor || "#c0141d"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, s * 0.36, 0, TAU); x.fill(); }
    else if (id === "clipe") { x.strokeStyle = "#a9b0b8"; x.lineWidth = s * 0.07; x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = s * 0.08; x.beginPath(); x.moveTo(-s * 0.12, s * 0.5); x.lineTo(-s * 0.12, -s * 0.35); x.arc(0, -s * 0.35, s * 0.12, Math.PI, 0); x.lineTo(s * 0.12, s * 0.4); x.arc(0, s * 0.4, s * 0.08, 0, Math.PI); x.lineTo(-s * 0.04, -s * 0.2); x.stroke(); }
    else if (id === "coracao") { x.fillStyle = cor || "#e63973"; caminhoForma(x, "coracao", -s / 2, -s / 2, s, s * 0.95, 0); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = s * 0.1; x.fill(); }
    else if (id === "estrela") { x.fillStyle = cor || "#ffc83d"; caminhoForma(x, "estrela", -s / 2, -s / 2, s, s, 0); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = s * 0.1; x.fill(); }
    else if (id === "seta") { x.strokeStyle = cor || "#e63973"; x.lineWidth = s * 0.07; x.lineCap = "round"; x.beginPath(); x.moveTo(-s * 0.5, s * 0.25); x.bezierCurveTo(-s * 0.2, -s * 0.35, s * 0.2, -s * 0.3, s * 0.45, -s * 0.05); x.stroke(); x.beginPath(); x.moveTo(s * 0.25, -s * 0.2); x.lineTo(s * 0.47, -s * 0.04); x.lineTo(s * 0.26, s * 0.12); x.stroke(); }
    else if (id === "circulo") { x.strokeStyle = cor || "#e63973"; x.lineWidth = s * 0.06; x.lineCap = "round"; x.beginPath(); x.ellipse(0, 0, s * 0.5, s * 0.36, -0.1, 0.2, TAU + 0.5); x.stroke(); }
    else if (id === "etiqueta") { x.rotate(-0.08); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = s * 0.08; x.shadowOffsetY = s * 0.04; x.fillStyle = cor || "#fff6c9"; rr(x, -s * 0.6, -s * 0.22, s * 1.2, s * 0.44, s * 0.05); x.fill(); x.shadowColor = "transparent"; x.fillStyle = "#3a2a1a"; x.font = "700 " + Math.round(s * 0.2) + "px Caveat, cursive"; x.textAlign = "center"; x.textBaseline = "middle"; var d = new Date(); x.fillText(txt || (String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear()), 0, 0); }
    x.restore();
  }
  /* emoji como ADESIVO com borda branca (silhueta do emoji pintada de branco, carimbada em volta) — cacheado */
  var CACHE_EMO = {};
  function desenharEmoBorda(x, e, s) {
    var tam = Math.max(16, Math.min(512, Math.round(s))), ch = e + "|" + tam, c = CACHE_EMO[ch];
    if (!c) {
      var pad = Math.round(tam * 0.16), lado = tam + pad * 2, e1 = document.createElement("canvas"); e1.width = e1.height = lado; var q = e1.getContext("2d");
      q.font = tam + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(e, lado / 2, lado / 2);
      var sil = document.createElement("canvas"); sil.width = sil.height = lado; var qs = sil.getContext("2d"); qs.drawImage(e1, 0, 0); qs.globalCompositeOperation = "source-in"; qs.fillStyle = "#fff"; qs.fillRect(0, 0, lado, lado);
      c = document.createElement("canvas"); c.width = c.height = lado; var qc = c.getContext("2d"), b = tam * 0.07;
      for (var k = 0; k < 16; k++) { var a = k / 16 * TAU; qc.drawImage(sil, Math.cos(a) * b, Math.sin(a) * b); }
      qc.drawImage(e1, 0, 0); var ks = Object.keys(CACHE_EMO); if (ks.length > 60) delete CACHE_EMO[ks[0]]; CACHE_EMO[ch] = c;
    }
    x.shadowColor = "rgba(0,0,0,.28)"; x.shadowBlur = s * 0.1; x.shadowOffsetY = s * 0.04; x.drawImage(c, -c.width / 2 * s / tam, -c.height / 2 * s / tam, c.width * s / tam, c.height * s / tam);
  }
  function desenharAdesivo(x, a, W, H, t, esc0, anima, marcado, reac) {
    t = t || 0; var m = Math.min(W, H), s = (a.s || 0.08) * m, ex = a.ex || 1, ey = a.ey || 1;
    x.save(); x.translate(a.x * W, a.y * H); x.rotate((a.r || 0) * Math.PI / 180); x.scale(esc0 * ex, esc0 * ey);
    if (anima && a.mov) { if (a.mov === "flutuar") x.translate(0, Math.sin(t * 1.8 + a.x * 9) * s * 0.08); else if (a.mov === "pulsar") { var pz = 1 + Math.pow(Math.max(0, Math.sin(t * 4)), 6) * 0.14; x.scale(pz, pz); } else if (a.mov === "balancar") x.rotate(Math.sin(t * 2.2) * 0.18); else if (a.mov === "girar") x.rotate(t * 1.4); }
    if (a.k === "ico" && window.BWConviteAnim && BWConviteAnim.ITENS[a.e]) { var k = s / 100; x.scale(k, k); try { BWConviteAnim.ITENS[a.e].f(x, anima ? t : 0.6, reac || 0, a.cor); } catch (e) { } }
    else if (a.k === "fig") figura(x, a.e, s, a.cor, a.txt);
    else if (a.borda) desenharEmoBorda(x, a.e, s);
    else { x.font = Math.round(s) + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = s * 0.08; x.shadowOffsetY = s * 0.04; x.fillText(a.e, 0, 0); }
    x.restore();
    var itN = a.k === "ico" && window.BWConviteAnim && BWConviteAnim.ITENS[a.e], w = s * ex * 1.1, hh = s * ey * 1.1 * (itN && itN.asp || 1);
    if (marcado) { x.save(); x.setLineDash([m * 0.01, m * 0.007]); x.strokeStyle = "#fff"; x.lineWidth = Math.max(1.5, m * 0.003); x.strokeRect(a.x * W - w / 2, a.y * H - hh / 2, w, hh); x.restore(); }
    return { x: a.x - w / 2 / W, y: a.y - hh / 2 / H, w: w / W, h: hh / H };
  }
  function tintaOuro(x, x0, y0, x1, y1) { var g = x.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.35, y1); [[0, "#fff1bd"], [0.35, "#efca6a"], [0.55, "#d8a440"], [0.7, "#f8df92"], [1, "#d09c38"]].forEach(function (q) { g.addColorStop(q[0], q[1]); }); return g; }
  function desenharTexto(x, tx, W, H, pr, ent, marcado) {
    var m = Math.min(W, H), fs = Math.max(6, (tx.s || 0.06) * m), linhas = String(tx.t || "").split("\n"), texto = linhas;
    if (pr < 1 && ent === "digitar") { var tot = linhas.join("\n").length, n = Math.round(tot * pr), acc = 0; texto = linhas.map(function (l) { var r = l.slice(0, Math.max(0, n - acc)); acc += l.length + 1; return r; }); }
    x.save(); x.font = (tx.peso || 700) + " " + Math.round(fs) + "px '" + (tx.fonte || "Montserrat") + "', sans-serif"; x.textBaseline = "middle"; x.textAlign = "center";
    var lw = Math.max.apply(0, linhas.map(function (l) { return x.measureText(l).width; }).concat([fs])), lh = fs * 1.18, th = lh * linhas.length, cx = tx.x * W, cy = tx.y * H;
    var a = 1, dy = 0, sc = 1;
    if (pr < 1) { if (ent === "subir") { var e = easeOut(pr); dy = (1 - e) * fs * 1.2; a = pr; } else if (ent === "zoom") { sc = Math.max(0.01, easeBack(pr)); a = lim(pr * 3, 0, 1); } else if (ent === "surgir") a = pr; }
    x.globalAlpha = a; x.translate(cx, cy + dy); x.rotate((tx.r || 0) * Math.PI / 180); x.scale(sc, sc);
    var px = fs * 0.5, py = fs * 0.26;
    if (tx.fundo === "etiqueta") { x.save(); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = fs * 0.3; x.shadowOffsetY = fs * 0.1; x.fillStyle = tx.fcor || "#fff"; rr(x, -lw / 2 - px, -th / 2 - py, lw + 2 * px, th + 2 * py, fs * 0.25); x.fill(); x.restore(); }
    else if (tx.fundo === "faixa") { x.fillStyle = tx.fcor || "#000"; x.fillRect(-W, -th / 2 - py, W * 2, th + 2 * py); }
    else if (tx.fundo === "fita") fita(x, 0, 0, lw + px * 3, th + py * 2.4, -0.03, tx.fcor && tx.fcor !== "#ffffff" ? tx.fcor : "rgba(244,232,196,.85)");
    if (tx.fundo === "sombra") { x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = fs * 0.35; x.shadowOffsetY = fs * 0.06; }
    var al = tx.al || "center", ox = al === "left" ? -lw / 2 : al === "right" ? lw / 2 : 0; x.textAlign = al;
    texto.forEach(function (l, k) { var yy = -th / 2 + lh * (k + 0.5); if (tx.fundo === "contorno") { x.lineJoin = "round"; x.lineWidth = fs * 0.14; x.strokeStyle = tx.fcor || "#000"; x.strokeText(l, ox, yy); } x.fillStyle = tx.ouro ? tintaOuro(x, -lw / 2, yy - fs * 0.5, lw / 2, yy + fs * 0.5) : tx.cor || "#fff"; x.fillText(l, ox, yy); });
    x.restore();
    var bw = lw + 2 * px, bh = th + 2 * py;
    if (marcado) { x.save(); x.setLineDash([m * 0.01, m * 0.007]); x.strokeStyle = "#fff"; x.lineWidth = Math.max(1.5, m * 0.003); x.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh); x.restore(); }
    return { x: (cx - bw / 2) / W, y: (cy - bh / 2) / H, w: bw / W, h: bh / H };
  }
  /* carrossel: número do slide, "deslize →", linha contínua e (só na prévia) as emendas entre os slides */
  function claro(hex) { var v = String(hex || "#fff").replace("#", ""); if (v.length === 3) v = v.replace(/./g, "$&$&"); var n = parseInt(v.slice(0, 6), 16); if (isNaN(n)) return true; return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 150; }
  function carDecor(x, p, W, H, m, opt) {
    var n = nSlides(p), sw = W / n, cd = p.car || {}, tinta = claro(p.fundo.t === "foto" ? "#333" : p.fundo.c1) ? "rgba(26,26,26,.82)" : "rgba(250,247,240,.9)", fs = Math.max(6, m * 0.022);
    x.save(); x.textBaseline = "middle"; x.fillStyle = tinta; x.strokeStyle = tinta;
    if (cd.linha) { x.lineWidth = Math.max(1, m * 0.0025); x.beginPath(); x.moveTo(m * 0.04, H * 0.965); x.lineTo(W - m * 0.04, H * 0.965); x.stroke(); }
    x.font = "600 " + Math.round(fs) + "px Montserrat, Inter, sans-serif";
    for (var k = 0; k < n; k++) {
      if (cd.num) { x.textAlign = "left"; x.fillText(String(k + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0"), k * sw + m * 0.04, H * 0.035); }
      if (cd.deslize && k < n - 1) { x.textAlign = "right"; x.fillText("deslize →", (k + 1) * sw - m * 0.04, H * (cd.linha ? 0.985 : 0.965)); }
    }
    if (opt.previa && !opt.miniatura) {   /* emendas: só para ver onde o Instagram corta (não saem no arquivo) */
      x.setLineDash([m * 0.016, m * 0.011]); x.lineWidth = Math.max(2, m * 0.005); x.strokeStyle = "rgba(255,181,71,.9)";
      for (var j = 1; j < n; j++) { x.beginPath(); x.moveTo(j * sw, 0); x.lineTo(j * sw, H); x.stroke(); }
      x.setLineDash([]); x.font = "800 " + Math.round(m * 0.03) + "px Inter, sans-serif"; x.textAlign = "center";
      for (var q = 0; q < n; q++) { var cx = q * sw + sw / 2, cy = H - m * 0.05, r = m * 0.032; x.fillStyle = "rgba(11,18,34,.7)"; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.fillStyle = "#FFB547"; x.fillText(String(q + 1), cx, cy + m * 0.002); }
    }
    x.restore();
  }
  function ehNatal(a) { var it = window.BWConviteAnim && BWConviteAnim.ITENS[a.e]; return !!(it && it.natal); }
  function overlaysNatal(x, W, H, p, tv, cam) { var A = window.BWConviteAnim; if (!A) return; (p.over || []).forEach(function (id) { var e = A.EFEITOS[id]; if (!e || !e.natal || e.camada !== cam) return; x.save(); try { e.f(x, W, H, e.est + (tv || 0)); } catch (er) { } x.restore(); }); }
  function overlays(x, W, H, t, p, cs, camada) {
    var A = window.BWConviteAnim; if (!A || !p.over || !p.over.length) return;
    p.over.forEach(function (id) { var e = A.EFEITOS[id]; if (!e || (e.camada || "frente") !== camada) return; try { x.save(); e.f(x, W, H, t, cs); x.restore(); } catch (er) { } });
  }

  /* ================= PRÉVIA ================= */
  var cv = null, pedido = 0;
  function tamanhoPrevia() { var k = Math.min(1, (ehCar(P) ? 2400 : 1100) / Math.max(P.w, P.h)); return { w: Math.max(2, Math.round(P.w * k)), h: Math.max(2, Math.round(P.h * k)) }; }
  function ver() { if (pedido) return; pedido = requestAnimationFrame(function () { pedido = 0; desenharAgora(); }); }
  /* PERSONAGENS VIVOS (22/12, dono: "crie eles como interativos"): tocar num personagem faz ele reagir; tocar no fundo solta neve ou fogos. Só anima enquanto dura a reação. */
  var VIVO = {}, TOQUES = [], VIVO_FIM = 0, VIVO_RAF = 0, VIVO_T0 = 0;
  function lacoVivo() { cancelAnimationFrame(VIVO_RAF); if (!VIVO_T0) VIVO_T0 = performance.now(); (function q() { var ag = performance.now(); TOQUES = TOQUES.filter(function (o) { return ag - o.t < 1480; }); if (TOCANDO || ag > VIVO_FIM) { VIVO = {}; TOQUES = []; VIVO_T0 = 0; if (!TOCANDO) desenharAgora(); return; } desenharAgora(); VIVO_RAF = requestAnimationFrame(q); })(); }
  function reagir(a) { if (!a || !ehNatal(a) || !BWConviteAnim.ITENS[a.e].vivo) return false; VIVO[a.id] = performance.now(); VIVO_FIM = Math.max(VIVO_FIM, performance.now() + 1700); lacoVivo(); return true; }
  function toqueFundo(fx, fy) { if (!NAT || !P.over) return; var k = P.over.indexOf("fogosgrandes") >= 0 ? "fogo" : P.over.indexOf("nevefofa") >= 0 ? "neve" : ""; if (!k) return; TOQUES.push({ k: k, x: fx, y: fy, t: performance.now(), s: Math.random() * 99 }); VIVO_FIM = Math.max(VIVO_FIM, performance.now() + 1500); lacoVivo(); }
  function desenharAgora() {
    if (!P) return; var tp = tamanhoPrevia(); if (cv.width !== tp.w || cv.height !== tp.h) { cv.width = tp.w; cv.height = tp.h; medir(); }
    var c = render(tp.w, tp.h, { previa: !TOCANDO, t: TOCANDO || TEMPO > 0 ? TEMPO : undefined, vivo: VIVO_T0 ? (performance.now() - VIVO_T0) / 1000 + 0.6 : undefined });
    var x = cv.getContext("2d"); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(c, 0, 0); c.width = c.height = 1;
    if (window.__fcAlcas) __fcAlcas.atualizar(); botoesMais();
  }
  function CEL() { return !!(window.BWColCel && BWColCel.ligado()); }
  var TELA = false;   /* PREVIEW em tela cheia */
  function medir() {
    var pal = document.querySelector(".fc-palco"); if (!pal || !cv) return;
    var pl = pal.querySelector(".fc-play"), hp = pl && pl.offsetHeight ? pl.offsetHeight + 10 : 0, cs = getComputedStyle(pal), px = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), py = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom),
      maxW = CEL() || TELA ? pal.clientWidth - px : pal.clientWidth - 8, maxH = CEL() || TELA ? Math.max(90, pal.clientHeight - py - hp) : Math.max(260, pal.clientHeight - 80);
    var k = Math.min(maxW / P.w, maxH / P.h), w = Math.round(P.w * k) + "px", h = Math.round(P.h * k) + "px"; if (cv.style.width !== w) cv.style.width = w; if (cv.style.height !== h) cv.style.height = h; botoesMais();
  }
  /* PREVIEW (22/12, dono): a mesma colagem na tela inteira, com a barra da animação e o VOLTAR. Personagens e fundo continuam reagindo ao toque. */
  function abrirTela() { if (TELA) return; pararNoFim(); CSEL = -1; ISEL = null; desenharSel(); desenharTextos(); desenharAdesivos(); TELA = true; document.documentElement.classList.add("fc-tela"); medir(); relogio(); if (P.anim.entrada !== "nenhuma" || (P.over || []).length || P.anim.mov) tocar(); else ver(); $("fcVoltar").focus({ preventScroll: true }); }
  function fecharTela() { if (!TELA) return; TELA = false; document.documentElement.classList.remove("fc-tela"); pararNoFim(); medir(); ver(); }
  function toqueTela(fx, fy) { var it = itemEm(fx, fy) || itemEm(fx, fy, true), a = it && it.k === "a" && P.ades[it.i], v = a && ehNatal(a) && BWConviteAnim.ITENS[a.e].vivo, fundo = !it && celEm(fx, fy) < 0 && (P.over || []).some(function (o) { return o === "fogosgrandes" || o === "nevefofa"; });
    if (v || fundo) { pararNoFim(); if (v) reagir(a); else toqueFundo(fx, fy); } else tocar(); }
  /* O ＋ DA FOTO (22/12, dono): input de arquivo de verdade por cima do ＋ (iPhone só abre a galeria assim, regra 203); a foto sua já escolhida ganha o ⇄ no canto.
     Os botões são REAPROVEITADOS, nunca apagados: com a galeria aberta, apagar o input perderia a foto escolhida. */
  var MAIS = [];
  function botoesMais() {
    var cx = $("fcMais"); if (!cx || !cv || !P) return; var some = TOCANDO || TEMPO > 0 || TELA || !!ARR && ARR.mexeu, W = cv.offsetWidth, H = cv.offsetHeight, rep = layDe(P).repete, gs = GEO.cels || [];
    cx.style.cssText = "left:" + cv.offsetLeft + "px;top:" + cv.offsetTop + "px;width:" + W + "px;height:" + H + "px"; cx.hidden = some; if (some) return;
    for (var i = 0; i < Math.max(gs.length, MAIS.length); i++) {
      var g = gs[i], own = g && !g.vazia, vale = g && (own ? i === CSEL && !rep : celEm(g.cx, g.cy) === i && !itemEm(g.cx, g.cy)), b = MAIS[i]; if (!vale && !b) continue;
      if (!b) { b = MAIS[i] = document.createElement("label"); b.innerHTML = '<i aria-hidden="true">⇄</i><input type="file" accept="image/*,video/*,.heic,.heif" data-mais="' + i + '">'; cx.appendChild(b); }
      b.hidden = !vale; if (!vale) continue;
      var lado = Math.min(g.w * W, g.h * H), t = own ? 40 : Math.min(Math.max(44, lado * 0.26), lado * 0.95), x = own ? lim((g.x + g.w) * W - 26, 22, W - 22) : g.cx * W, y = own ? lim((g.y + g.h) * H - 26, 22, H - 22) : g.cy * H, inp = b.lastChild;
      b.className = own ? "tem" : ""; b.style.cssText = "width:" + t + "px;height:" + t + "px;left:" + (x - t / 2) + "px;top:" + (y - t / 2) + "px"; inp.multiple = !own; inp.setAttribute("aria-label", (own ? "Trocar a foto " : "Pôr foto no lugar ") + (i + 1));
    }
  }
  async function daGaleria(i, arqs) { if (layDe(P).repete) return importar(arqs); await trocarFotoDa(i, arqs[0]); if (arqs.length > 1) { CSEL = -1; await importar(arqs.slice(1)); } }
  function relogio() { var d = tempos(P).dur; $("fcTempo").textContent = fmtS(TEMPO) + " / " + fmtS(d) + " s"; $("fcScrub").max = d; $("fcScrub").value = TEMPO; $("fcTocar").innerHTML = TOCANDO ? "❚❚<span class=\"rot\"> PAUSAR</span>" : "▶<span class=\"rot\"> VER ANIMAÇÃO</span>"; }
  function fmtS(s) { return (Math.round(s * 10) / 10).toFixed(1).replace(".", ","); }
  function vidsEmUso() { var o = []; (P.ordem || []).forEach(function (f) { var F = FOTOS[f]; if (F && F.vid && o.indexOf(F) < 0) o.push(F); }); return o; }
  function vidsTocar(sim) { vidsEmUso().forEach(function (F) { try { if (sim) { F.vid.currentTime = F.dur ? TEMPO % F.dur : 0; var pr = F.vid.play(); if (pr && pr.catch) pr.catch(function () { }); } else F.vid.pause(); } catch (e) { } }); }
  var SEEK_T = 0;
  function vidsNoTempo() { clearTimeout(SEEK_T); SEEK_T = setTimeout(function () { vidsEmUso().forEach(function (F) { try { var a = F.dur ? TEMPO % F.dur : 0; if (Math.abs(F.vid.currentTime - a) > 0.04) F.vid.currentTime = a; } catch (e) { } }); }, 60); }
  /* vídeo: antes de cada quadro, cada take vai para o ponto certo e espera o seeked (com prazo) — PENTE FINO 110 */
  async function vidsPara(t) {
    await Promise.all(vidsEmUso().map(function (F) { return new Promise(function (ok) { var v = F.vid, a = F.dur ? t % F.dur : 0; if (Math.abs(v.currentTime - a) < 0.012 && v.readyState >= 2) return ok();
      var fim = function () { v.removeEventListener("seeked", fim); clearTimeout(tm); ok(); }, tm = setTimeout(fim, 1200); v.addEventListener("seeked", fim); try { v.currentTime = a; } catch (e) { fim(); } }); }));
  }
  function tocar() {
    if (TOCANDO) { TOCANDO = false; cancelAnimationFrame(RAF); vidsTocar(false); relogio(); ver(); return; }
    var d = tempos(P).dur; if (TEMPO >= d - 0.05) TEMPO = 0; TOCANDO = true; CSEL = -1; ISEL = null; T0 = performance.now() - TEMPO * 1000; vidsTocar(true);
    (function laco() { if (!TOCANDO) return; TEMPO = (performance.now() - T0) / 1000; if (TEMPO >= d) { TEMPO = d; TOCANDO = false; vidsTocar(false); desenharAgora(); relogio(); return; } desenharAgora(); relogio(); RAF = requestAnimationFrame(laco); })();
    relogio();
  }
  function pararNoFim() { if (TOCANDO) tocar(); TEMPO = 0; relogio(); }

  /* ================= SALVAR / DESFAZER ================= */
  function foto() { var a = P.atualizado; P.atualizado = 0; var s = JSON.stringify(P); P.atualizado = a; return s; }   /* sem carimbo (PENTE FINO 165) */
  function salvarJa() { if (!P) return; P.atualizado = Date.now(); op("projetos", "readwrite", function (s) { return s.put({ id: P.id, nome: P.nome, atualizado: P.atualizado, projeto: P }); }).catch(function () { }); try { localStorage.setItem("ui_colagem_ultimo", P.id); } catch (e) { } }
  function mudou(semPainel) {
    clearTimeout(SALVAR_T); SALVAR_T = setTimeout(function () { salvarJa(); desenharProjetos(); }, 600);
    clearTimeout(HIST_T); HIST_T = setTimeout(gravarHist, 300); if (!semPainel) relogio(); ver();
  }
  function gravarHist() { clearTimeout(HIST_T); var s = foto(); if (HIST[HIST.length - 1] !== s) { HIST.push(s); if (HIST.length > 50) HIST.shift(); FUT = []; } }
  function desfazer() { gravarHist(); if (HIST.length < 2) return aviso("Nada para desfazer."); FUT.push(HIST.pop()); P = JSON.parse(HIST[HIST.length - 1]); depoisDeTrocar(); }
  function refazer() { if (!FUT.length) return aviso("Nada para refazer."); var s = FUT.pop(); HIST.push(s); P = JSON.parse(s); depoisDeTrocar(); }
  function depoisDeTrocar() { CSEL = -1; ISEL = null; desenharTudo(); clearTimeout(SALVAR_T); SALVAR_T = setTimeout(salvarJa, 400); }

  /* ================= PAINÉIS ================= */
  var CAT = "todos", TIPO = "todos", MINIS = {}, MINI_GER = 0, MODS_CHAVE = "", ROL = null, MINI_ULT = {}, MINI_IO = null;
  function assinatura() { return (P.fotos || []).filter(function (f) { return FOTOS[f]; }).slice(0, 9).join(","); }
  function projetoDoModelo(m) { var pc = aplicarEm({ ordem: (P.ordem || []).slice(), fotos: P.fotos, cel: {}, filtro: "", semente: 1, formato: m.fmt || "post" }, m); pc.ordem = (P.fotos || []).filter(function (f) { return FOTOS[f]; }).slice(0, layDe(pc).cels.length); return pc; }
  function miniDe(m) {
    var ch = m.id + "|" + assinatura(); if (MINIS[ch]) return MINIS[ch];
    var pc = projetoDoModelo(m), w = ehCar(pc) ? 300 : 180, hh = Math.round(w * pc.h / pc.w); if (hh > 300) { hh = 300; w = Math.round(hh * pc.w / pc.h); }
    var c = render(w, hh, { pc: pc, miniatura: true }); MINIS[ch] = c.toDataURL("image/jpeg", 0.8); c.width = c.height = 1; return MINIS[ch];
  }
  function desenharModelos() {
    var l = MODELOS.filter(function (m) { var anim = m.anim && m.anim.entrada !== "nenhuma"; return (CAT === "todos" || m.cat === CAT) && (TIPO === "todos" || (TIPO === "anim") === anim); });
    /* em blocos: um bloco por assunto (a ordem dos assuntos é a de CATS) */
    var ordem = {}; CATS.forEach(function (c, i) { ordem[c[0]] = i; });
    l = l.map(function (m, i) { return [m, i]; }).sort(function (a, b) { return ((ordem[a[0].cat] || 0) - (ordem[b[0].cat] || 0)) || a[1] - b[1]; }).map(function (x) { return x[0]; });
    $("fcQtd").textContent = "(" + l.length + ")";
    var chave = CAT + "|" + TIPO + "|" + MINI_GER + "|" + l.map(function (m) { return m.id; }).join(",");
    if (chave === MODS_CHAVE && $("fcMods").children.length) {   /* mesma lista: só troca o escolhido — refazer apagaria a rolagem da roleta */
      [].forEach.call($("fcMods").querySelectorAll("[data-mod]"), function (b) { b.classList.toggle("on", b.getAttribute("data-mod") === P.modelo); });
      var esc0 = $("fcMods").querySelector('[data-mod="' + P.modelo + '"]');
      if (ROL && esc0 && !esc0.classList.contains("rl-meio")) ROL.centrar(esc0, true);   /* 🎲 SURPRESA ou desfazer: a roleta vai até o modelo */
      return;
    }
    MODS_CHAVE = chave;
    $("fcCats").innerHTML = CATS.map(function (c) { return '<button type="button" data-cat="' + c[0] + '" class="' + (c[0] === CAT ? "on" : "") + '">' + esc(c[1]) + "</button>"; }).join("");
    $("fcCats").innerHTML += '<span class="fc-tipos">' + [["todos", "TODOS"], ["anim", "▶ ANIMADOS"], ["parado", "▢ ESTÁTICOS"]].map(function (q) { return '<button type="button" data-tipo="' + q[0] + '" class="' + (q[0] === TIPO ? "on" : "") + '">' + q[1] + "</button>"; }).join("") + "</span>";
    var nomeCat = {}; CATS.forEach(function (c) { nomeCat[c[0]] = c[1]; });
    var blocoAnt = null;
    $("fcMods").innerHTML = l.map(function (m) {
      var bl = "";
      if (CAT === "todos" && m.cat !== blocoAnt) { blocoAnt = m.cat; bl = '<div class="rl-bloco" aria-hidden="true">' + esc(nomeCat[m.cat] || m.cat || "") + "</div>"; }
      return bl + '<button type="button" class="fc-md' + (m.id === P.modelo ? " on" : "") + '" data-rl data-mod="' + m.id + '" title="' + esc(m.nome) + '"><img alt="" loading="lazy" data-mini="' + m.id + '"><span>' + esc(m.nome) + "</span>" + (m.anim && m.anim.entrada !== "nenhuma" ? "<i>▶</i>" : "") + "</button>"; }).join("");
    if (!ROL && window.BWFerr && BWFerr.roleta) ROL = BWFerr.roleta($("fcMods"), {
      escolher: function (el) { var id = el.getAttribute("data-mod"); if (id && id !== P.modelo) escolherModelo(id); },
      atual: function () { return $("fcMods").querySelector('[data-mod="' + P.modelo + '"]'); } });
    if (ROL) requestAnimationFrame(function () { ROL.atualizar(); });
    /* miniaturas aos poucos (não trava a tela) */
    /* 24/12 (dono, Android e iPhone: "muita lentidão ao abrir… os modelos ficam pretos por um tempo considerável"): só as miniaturas que APARECEM são desenhadas
       (eram todas, e 3–4 vezes na abertura: fontes, escola, fotos); a que já existia fica no lugar até a nova chegar; uma por quadro. */
    var imgs = [].slice.call($("fcMods").querySelectorAll("img[data-mini]")), fila = [], rodando = false, ger = MINI_GER;
    imgs.forEach(function (im) { var v = MINI_ULT[im.getAttribute("data-mini")]; if (v) im.src = v; });
    function prox() { rodando = false; if (ger !== MINI_GER) return; var im = fila.shift(); if (!im) return; if (im.isConnected !== false) { var id = im.getAttribute("data-mini"); im.src = MINI_ULT[id] = miniDe(MOD[id]); } if (fila.length) { rodando = true; requestAnimationFrame(prox); } }
    function pedir(im) { if (im.__ped === ger) return; im.__ped = ger; fila.push(im); if (!rodando) { rodando = true; requestAnimationFrame(prox); } }
    if (MINI_IO) { try { MINI_IO.disconnect(); } catch (e) { } MINI_IO = null; }
    if (window.IntersectionObserver) { MINI_IO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { pedir(e.target); MINI_IO && MINI_IO.unobserve(e.target); } }); }, { rootMargin: "160px" }); imgs.forEach(function (im) { MINI_IO.observe(im); }); }
    else imgs.forEach(pedir);
  }
  function iconeLayout(l) {
    var s = '<svg viewBox="0 0 40 40" aria-hidden="true">';
    l.cels.forEach(function (c) { if (c.poly) s += '<polygon points="' + c.poly.map(function (p) { return (2 + p[0] * 36).toFixed(1) + "," + (2 + p[1] * 36).toFixed(1); }).join(" ") + '"/>';
      else if (l.forma === "circulo") s += '<ellipse cx="' + (2 + (c.x + c.w / 2) * 36).toFixed(1) + '" cy="' + (2 + (c.y + c.h / 2) * 36).toFixed(1) + '" rx="' + (c.w * 17).toFixed(1) + '" ry="' + (c.h * 17).toFixed(1) + '"/>';
      else s += '<rect x="' + (2.6 + c.x * 36).toFixed(1) + '" y="' + (2.6 + c.y * 36).toFixed(1) + '" width="' + Math.max(0.6, c.w * 36 - 1.2).toFixed(1) + '" height="' + Math.max(0.6, c.h * 36 - 1.2).toFixed(1) + '" rx="0.8"' + (c.r ? ' transform="rotate(' + c.r + " " + (2 + (c.x + c.w / 2) * 36).toFixed(1) + " " + (2 + (c.y + c.h / 2) * 36).toFixed(1) + ')"' : "") + "/>"; });
    return s + "</svg>";
  }
  function desenharLayouts() {
    var largo = nSlides(P) >= 2, lista = LAYOUTS.filter(function (l) { return !l.car || largo; });
    if (ehCar(P)) lista.sort(function (a, b) { return (b.car ? 1 : 0) - (a.car ? 1 : 0); });
    $("fcLayouts").innerHTML = lista.map(function (l0) { var l = l0.gera ? layDe({ layout: l0.id, formato: P.formato, slides: P.slides, w: P.w, h: P.h }) : l0, ic = l0.gera ? Object.assign({}, l0, { cels: l0.gera(2) }) : l0; return '<button type="button" class="fc-lay' + (l.id === P.layout ? " on" : "") + (l.car ? " car" : "") + '" data-lay="' + l.id + '" title="' + esc(l.nome) + '">' + iconeLayout(ic) + "<span>" + esc(l.nome) + "</span><b>" + (l.repete ? "∞" : l.cels.length) + "</b></button>"; }).join("");
  }
  function chips(lista, atual, attr) { return '<div class="fc-chips">' + lista.map(function (c) { return '<button type="button" ' + attr + '="' + esc(c[0]) + '" class="' + (String(c[0]) === String(atual) ? "on" : "") + '">' + esc(c[1]) + "</button>"; }).join("") + "</div>"; }
  function faixa(rot, id, min, max, passo, v, un) { return '<label>' + rot + '<input type="range" data-p="' + id + '" min="' + min + '" max="' + max + '" step="' + passo + '" value="' + v + '"><output>' + v + (un || "") + "</output></label>"; }
  function desenharEstilo() {
    $("fcEstilo").innerHTML = '<p class="fc-sub">Estilo</p>' + chips(ESTILOS, P.estilo, "data-est") + '<p class="fc-gt">Espaços</p>' +
      faixa("Espaço entre", "gap", 0, 6, 0.1, P.gap, "%") + faixa("Margem", "margem", 0, 14, 0.5, P.margem, "%") + faixa("Cantos", "cantos", 0, 12, 0.5, P.cantos, "%") +
      faixa("Inclinação", "giro", 0, 14, 1, P.giro || 0, "°") + faixa("Espaço p/ título em cima", "topo", 0, 30, 1, P.topo || 0, "%") + faixa("Espaço p/ texto embaixo", "base", 0, 30, 1, P.base || 0, "%") +
      '<p class="fc-sub">Forma das fotos</p>' + chips(FORMAS, P.forma, "data-forma") +
      '<p class="fc-gt">Moldura e sombra</p><label class="um">Cor do cartão / moldura<input type="color" data-p="cor" value="' + esc(P.cor || "#FBFAF6") + '"></label>' +
      '<div class="fc-linha"><button type="button" class="fc-bt mini' + (P.sombra !== false ? " on" : "") + '" data-acao="sombra">' + (P.sombra !== false ? "✓ SOMBRA" : "SEM SOMBRA") + '</button><button type="button" class="fc-bt mini" data-acao="semente" title="Muda a inclinação das fotos soltas">🎲 OUTRO JEITO</button></div>' +
      '<p class="fc-sub">Filtro em todas as fotos</p>' + chips(FILTROS, P.filtro || "", "data-filtro") +
      (ehCar(P) ? '<p class="fc-sub">Carrossel</p><div class="fc-linha">' + [["num", "Nº DO SLIDE"], ["deslize", "DESLIZE →"], ["linha", "LINHA CONTÍNUA"]].map(function (q) { var on = (P.car || {})[q[0]]; return '<button type="button" class="fc-bt mini' + (on ? " on" : "") + '" data-car="' + q[0] + '">' + (on ? "✓ " : "") + q[1] + "</button>"; }).join("") + '</div>' : "");
    if (CEL()) BWColCel.grupos($("fcEstilo"));
  }
  function desenharFundo() {
    $("fcFundo").innerHTML = chips(FUNDOS, P.fundo.t, "data-fundo") +
      '<div class="fc-linha"><label class="um" style="flex:1">Cor 1<input type="color" data-fc="c1" value="' + esc(P.fundo.c1 || "#ffffff") + '"></label><label class="um" style="flex:1">Cor 2<input type="color" data-fc="c2" value="' + esc(P.fundo.c2 || "#eeeeee") + '"></label></div>'; if (CEL()) BWColCel.grupos($("fcFundo"));
  }
  function desenharFotos() {
    var ids = (P.fotos || []).filter(function (f) { return FOTOS[f]; }), usados = {}; (P.ordem || []).forEach(function (f) { if (f) usados[f] = (usados[f] || 0) + 1; });
    $("fcLista").innerHTML = ids.map(function (f) { return '<div class="fc-ft' + (usados[f] ? " usada" : "") + '" data-foto="' + f + '" title="Toque para pôr na foto escolhida · arraste até a colagem"><img alt="" src="' + FOTOS[f].mini + '">' + (FOTOS[f].video ? '<b class="fc-vid">▶</b>' : "") + (usados[f] ? "<i>✓</i>" : "") + '<button type="button" data-tirarfoto="' + f + '" aria-label="Tirar da biblioteca">✕</button></div>'; }).join("") || "";
    var vazias = 0, n = nCels(); for (var i = 0; i < n; i++) if (!FOTOS[(P.ordem || [])[i]]) vazias++;
    $("fcInfo").innerHTML = "<b>" + layDe(P).nome + "</b>" + (ehCar(P) ? " · " + nSlides(P) + " slides" : "") + " · " + (layDe(P).repete ? "as fotos se repetem para formar o desenho" : n + " lugares" + (vazias ? " · " + vazias + " de exemplo" : " · tudo com as suas fotos ✓"));
  }
  function desenharSel() {
    var box = $("fcSel");
    if (CSEL >= 0) {
      var cel = (P.cel && P.cel[CSEL]) || {}, aj = cel.aj || {}, temF = !!FOTOS[(P.ordem || [])[CSEL]];
      box.innerHTML = '<p class="fc-sub">FOTO ' + (CSEL + 1) + (temF ? "" : " (exemplo)") + '</p>' +
        '<div class="fc-linha"><label class="fc-bt mini pri fc-imp">＋ ' + (temF ? "TROCAR" : "PÔR") + ' FOTO<input type="file" accept="image/*,video/*,.heic,.heif" data-trocar="' + CSEL + '"></label>' + (temF ? '<button type="button" class="fc-bt mini" data-cacao="tirar">TIRAR</button>' : "") +
        '<button type="button" class="fc-bt mini" data-cacao="centro" title="Centralizar">⊕ CENTRO</button><button type="button" class="fc-bt mini" data-cacao="soltar">✓ PRONTO</button></div><p class="fc-gt">Girar</p>' + (window.BWGirar ? BWGirar.html("fcCel", giroCel(cel), { titulo: "Girar e virar a foto" }) : "") +
        '<p class="fc-gt">Ajustes</p>' + faixa("Zoom", "c.z", 1, 4, 0.05, cel.z || 1, "×") + faixa("Brilho", "a.b", -60, 60, 1, aj.b || 0) + faixa("Contraste", "a.c", -60, 60, 1, aj.c || 0) + faixa("Saturação", "a.s", -100, 80, 1, aj.s || 0) + faixa("Temperatura", "a.t", -50, 50, 1, aj.t || 0) +
        '<div class="fc-linha"><button type="button" class="fc-bt mini" data-cacao="todas">⇉ AJUSTES EM TODAS</button><button type="button" class="fc-bt mini" data-cacao="zerar">↺ ZERAR</button></div>' +
        '<p class="fc-sub">Filtro só nesta</p>' + chips([["*", "Igual às outras"]].concat(FILTROS), cel.f == null ? "*" : cel.f, "data-cfiltro");
      if (CEL()) BWColCel.grupos(box);
      box.hidden = false;
    } else { box.hidden = true; box.innerHTML = ""; }
  }
  function desenharTextos() {
    var cel = CEL();
    $("fcTextos").innerHTML = (cel ? '<div class="fc-chips gc-rol"><button type="button" class="gc-novo" data-acao="novotexto">＋ TEXTO</button>' + (P.textos || []).map(function (t, i) { return '<button type="button" data-tsel="' + i + '" class="' + (ISEL && ISEL.k === "t" && ISEL.i === i ? "on" : "") + '">' + esc(String(t.t).replace(/\s+/g, " ").slice(0, 18) || "vazio") + "</button>"; }).join("") + "</div>" : "") + (P.textos || []).map(function (t, i) {
      var on = ISEL && ISEL.k === "t" && ISEL.i === i; if (cel && !on) return "";
      return '<div class="fc-tx' + (on ? " on" : "") + '" data-ti="' + i + '"><textarea data-tt="' + i + '" rows="' + Math.min(3, String(t.t).split("\n").length) + '" maxlength="140" aria-label="Texto ' + (i + 1) + '">' + esc(t.t) + "</textarea>" +
        (on ? '<div class="fc-tg" data-gcid="fcTx">' + (cel ? '<p class="fc-gt">Letra</p><div class="fc-chips">' + FONTES.map(function (f) { return '<button type="button" data-tfi="' + i + '" data-tfo="' + f[0] + '" class="' + (f[0] === t.fonte ? "on" : "") + '" style="font-family:\'' + f[0] + '\'">' + f[0] + "</button>"; }).join("") + "</div>" : "") + '<div class="fc-prop2"><select data-tp="fonte" data-i="' + i + '">' + FONTES.map(function (f) { return '<option value="' + f[0] + '"' + (f[0] === t.fonte ? " selected" : "") + ' style="font-family:\'' + f[0] + '\'">' + f[0] + "</option>"; }).join("") + '</select><input type="color" data-tp="cor" data-i="' + i + '" value="' + esc(t.cor) + '" aria-label="Cor"></div>' +
          '<p class="fc-gt">Tamanho e giro</p><label>Tamanho<input type="range" data-tp="s" data-i="' + i + '" min="0.02" max="0.2" step="0.002" value="' + t.s + '"><output>' + Math.round(t.s * 1000) / 10 + '</output></label>' +
          '<label>Inclinar<input type="range" data-tp="r" data-i="' + i + '" min="-30" max="30" step="1" value="' + (t.r || 0) + '"><output>' + (t.r || 0) + '°</output></label>' +
          '<p class="fc-gt">Fundo do texto</p>' + chips(TFUNDOS, t.fundo || "", 'data-tf="' + i + '" data-tfv') + (t.fundo && t.fundo !== "sombra" ? '<label class="um">Cor do fundo<input type="color" data-tp="fcor" data-i="' + i + '" value="' + esc((t.fcor || "#ffffff").slice(0, 7)) + '"></label>' : "") +
          '<p class="fc-gt">Mais</p><div class="fc-linha"><button type="button" class="fc-bt mini" data-tacao="dup" data-i="' + i + '">⧉ DUPLICAR</button><button type="button" class="fc-bt mini" data-tacao="centro" data-i="' + i + '">⊕ CENTRO</button><button type="button" class="fc-bt mini perigo" data-tacao="apagar" data-i="' + i + '">✕ APAGAR</button></div></div>' : "") + "</div>";
    }).join("") + (cel ? "" : '<div class="fc-linha"><button type="button" class="fc-bt mini pri" data-acao="novotexto">＋ TEXTO</button></div>');
    if (cel) { BWColCel.grupos($("fcTextos").querySelector(".fc-tg")); BWColCel.rolagens(); }
  }
  var ITEM_ANT = "";
  function desenharAdesivos() {
    var A = window.BWConviteAnim, icos = A ? Object.keys(A.ITENS).filter(function (k) { return !/^r-/.test(k) && !A.ITENS[k].natal && !A.ITENS[k].escola; }) : [], escs = A ? Object.keys(A.ITENS).filter(function (k) { return A.ITENS[k].escola; }) : [], nats = A ? Object.keys(A.ITENS).filter(function (k) { return A.ITENS[k].natal; }) : [];
    var grIco = function (l) { return '<div class="fc-icos">' + l.map(function (k) { return '<button type="button" data-novoade="' + k + '" title="' + esc(A.ITENS[k].nome) + '"><img alt="" loading="lazy" data-icomini="' + k + '"></button>'; }).join("") + "</div>"; };
    var sel = ISEL && ISEL.k === "a" ? (P.ades || [])[ISEL.i] : null;
    $("fcAdes").innerHTML = (sel ? '<p class="fc-sub">ESCOLHIDO</p>' + '<div class="fc-linha">' + (sel.e === "esclogo" ? '<label class="fc-bt mini pri fc-imp">' + (ESCOLA.temLogo() ? "TROCAR A LOGO" : "PÔR A MINHA LOGO") + '<input type="file" accept="image/*" id="fcArqLogo"></label>' + (ESCOLA.temLogo() ? '<button type="button" class="fc-bt mini" data-aacao="logopadrao">TIRAR A LOGO</button>' : "") : "") + '<button type="button" class="fc-bt mini" data-aacao="dup">⧉ DUPLICAR</button><button type="button" class="fc-bt mini" data-aacao="frente">⬆ FRENTE</button><button type="button" class="fc-bt mini' + (sel.atras ? " on" : "") + '" data-aacao="atras">' + (sel.atras ? "✓ " : "") + 'ATRÁS DAS FOTOS</button><button type="button" class="fc-bt mini perigo" data-aacao="apagar">✕ APAGAR</button></div>' + faixa("Tamanho", "a.s", 0.03, Math.max(0.6, sel.s || 0), 0.005, sel.s, "") + faixa("Girar", "a.r", -180, 180, 1, sel.r || 0, "°") +
        '<p class="fc-sub">Movimento</p>' + chips(MOVADES, sel.mov || "", "data-amov") + (sel.k === "fig" || sel.k === "ico" && A.ITENS[sel.e] && A.ITENS[sel.e].tinta ? '<label class="um">Cor<input type="color" data-ap="cor" value="' + esc(sel.cor || (sel.k === "ico" ? A.ITENS[sel.e].tinta : "#e63973")) + '"></label>' : "") +
        (sel.k === "fig" && /^(fala|bilhete|rasgo|etiqueta)$/.test(sel.e) ? '<label class="um">Texto<input type="text" class="fc-in" data-ap="txt" maxlength="60" value="' + esc(sel.txt || "") + '"></label>' : "") +
        (sel.k === "emo" ? '<div class="fc-linha"><button type="button" class="fc-bt mini' + (sel.borda ? " on" : "") + '" data-aacao="borda">' + (sel.borda ? "✓ " : "") + "ADESIVO COM BORDA</button></div>" : "") : "") +
      (nats.length ? '<p class="fc-sub">Natal e Ano Novo</p>' + grIco(nats) : "") + (escs.length ? '<p class="fc-sub">Escola e logo</p>' + grIco(escs) : "") + '<p class="fc-sub">Ícones animados</p>' + grIco(icos) +
      '<p class="fc-sub">Figuras</p><div class="fc-icos">' + FIGURAS.map(function (f) { return '<button type="button" data-novoade="' + f[0] + '" title="' + esc(f[1]) + '"><img alt="" data-figmini="' + f[0] + '"></button>'; }).join("") + "</div>" +
      '<p class="fc-sub">Emojis</p><div class="fc-emo">' + EMOJIS.map(function (e) { return '<button type="button" data-novoade="' + e + '">' + e + "</button>"; }).join("") + "</div>";
    var lg = $("fcArqLogo"); if (lg) lg.addEventListener("change", async function () { var f = this.files[0]; this.value = ""; if (!f) return; var r = await ESCOLA.porLogo(f); aviso(r === "ok" ? "Logo guardada neste aparelho; nos modelos de Escola ela entra ao reabrir" : r ? "Logo posta, mas não coube para guardar" : "Não deu para abrir essa imagem"); });
    if (CEL()) BWColCel.grupos($("fcAdes"), sel && ITEM_ANT !== sel.id ? "ESCOLHIDO" : ""); ITEM_ANT = sel ? sel.id : "";
    var ims = [].slice.call($("fcAdes").querySelectorAll("img[data-icomini]")), k = 0;
    (function prox() { var t0 = performance.now(); while (k < ims.length && performance.now() - t0 < 20) { var im = ims[k++]; try { im.src = A.mini(im.getAttribute("data-icomini"), 56); } catch (e) { } } if (k < ims.length) requestAnimationFrame(prox); })();
    [].forEach.call($("fcAdes").querySelectorAll("img[data-figmini]"), function (im) { var c = document.createElement("canvas"); c.width = c.height = 56; var x = c.getContext("2d"); x.translate(28, 28); figura(x, im.getAttribute("data-figmini"), 34); im.src = c.toDataURL(); });
  }
  function desenharMov() {
    var A = window.BWConviteAnim, efs = A ? Object.keys(A.EFEITOS).sort(function (a, b) { return (A.EFEITOS[b].natal ? 1 : 0) - (A.EFEITOS[a].natal ? 1 : 0); }) : [], tm = tempos(P);
    $("fcMov").innerHTML = '<p class="fc-sub">Como as fotos entram</p>' + chips(ENTRADAS, P.anim.entrada, "data-ent") +
      '<p class="fc-sub">Ordem</p>' + chips(ORDENS, P.anim.ordem || "ordem", "data-ord") +
      faixa("Ritmo (s entre fotos)", "anim.ritmo", 0.1, 1.5, 0.05, P.anim.ritmo, "") + faixa("Duração do vídeo", "anim.dur", 4, 30, 0.5, P.anim.dur, " s") +
      '<p class="fc-sub">Depois de montada</p>' + chips(MOVS, P.anim.mov, "data-mov") +
      '<p class="fc-sub">Textos entram</p>' + chips(TXTENT, P.anim.texto || "subir", "data-tent") +
      '<p class="fc-sub">Efeitos e overlays</p><div class="fc-icos fc-efs">' + efs.map(function (k) { return '<button type="button" data-over="' + k + '" class="' + ((P.over || []).indexOf(k) >= 0 ? "on" : "") + '" title="' + esc(A.EFEITOS[k].nome) + '"><img alt="" loading="lazy" data-efmini="' + k + '"><span>' + esc(A.EFEITOS[k].nome) + "</span></button>"; }).join("") + "</div>" +
      '<p class="fc-sub">Minha música</p>' + (P.musica && P.musica.id ? '<span class="fc-som">♫ ' + esc(P.musica.nome) + "</span>" + faixa("Volume", "musica.volume", 0, 1, 0.05, P.musica.volume, "") : "") +
'<div class="fc-linha"><label class="fc-bt mini fc-imp">♪ ' + (P.musica && P.musica.id && !ehCasa(P.musica) ? "TROCAR A MINHA MÚSICA" : "USAR UMA MÚSICA MINHA") + '<input type="file" accept="audio/*" id="fcArqSom"></label>' + (P.musica && P.musica.id ? '<button type="button" class="fc-bt mini perigo" data-acao="semsom">SEM MÚSICA</button>' : "") + "</div>" +
      '<p class="fc-sub">Trilhas livres</p><div class="fc-trilhas">' + (window.BWTrilhas ? BWTrilhas.LISTA : []).map(function (q) { var usando = P.musica && P.musica.id === "casa:" + q.id;
        return '<div class="fc-tr' + (usando ? " on" : "") + '" title="' + esc(q.desc) + '"><button type="button" class="fc-bt mini" data-ouvir="' + q.id + '" aria-label="Ouvir ' + esc(q.nome) + '">' + (OUVIR.id === q.id ? "■" : "▶") + '</button><span><b>' + esc(q.nome) + "</b>" + '</span><button type="button" class="fc-bt mini' + (usando ? " on" : "") + '" data-trilha="' + q.id + '">' + (usando ? "✓ NO VÍDEO" : "USAR") + "</button></div>"; }).join("") + "</div>"; if (CEL()) BWColCel.grupos($("fcMov"));
    var ims = [].slice.call($("fcMov").querySelectorAll("img[data-efmini]")), k = 0;
    (function prox() { var t0 = performance.now(); while (k < ims.length && performance.now() - t0 < 20) { var im = ims[k++]; try { im.src = A.miniEfeito(im.getAttribute("data-efmini"), 64); } catch (e) { } } if (k < ims.length) requestAnimationFrame(prox); })();
    var as = $("fcArqSom"); if (as) as.addEventListener("change", function () { if (this.files[0]) abrirMusica(this.files[0]); this.value = ""; });
  }
  async function desenharProjetos() {
    var l = []; try { l = await op("projetos", "readonly", function (s) { return s.getAll(); }); } catch (e) { }
    l = (l || []).sort(function (a, b) { return b.atualizado - a.atualizado; });
    $("fcProjetos").innerHTML = '<div class="fc-linha" style="margin:0 0 6px"><button class="fc-bt mini" type="button" data-pnovo="1">＋ NOVA COLAGEM</button></div>' + l.map(function (p) {
      return '<div class="fc-linha" style="margin:4px 0;align-items:center"><span style="flex:1 1 auto;min-width:0;font:700 12px Inter,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (p.id === P.id ? "▶ " : "") + esc(p.nome || "Sem nome") + '</span><button class="fc-bt mini" type="button" data-pabrir="' + esc(p.id) + '" style="flex:none">ABRIR</button><button class="fc-bt mini perigo" type="button" data-papagar="' + esc(p.id) + '" style="flex:none" aria-label="Apagar colagem">✕</button></div>';
    }).join("");
  }
  function temVivo() { return podeCartao() && ((P.ades || []).some(function (a) { return a.k === "ico" && ehNatal(a) && BWConviteAnim.ITENS[a.e].vivo; }) || (P.over || []).some(function (o) { return NAT.EFEITOS[o]; })); }
  function desenharTopo() { if (window.BWColCel) setTimeout(BWColCel.formatos, 0); $("fcVivo").hidden = !temVivo(); $("fcVivoCx").hidden = !podeCartao(); $("fcNome").value = P.nome || ""; $("fcFmt").value = P.formato; $("fcLivre").hidden = P.formato !== "livre"; if (P.formato === "livre") { $("fcLarg").value = P.w; $("fcAlt").value = P.h; } $("fcCarBox").hidden = !ehCar(P); if (ehCar(P)) $("fcSlides").value = nSlides(P); }
  /* mudar o número de slides ou entrar/sair do carrossel: textos e ícones ficam no MESMO lugar dentro do slide deles */
  function reposicionar(velho, novoN) {
    if (velho === novoN) return; var f = function (o) { if (novoN === 1 && velho > 1) o.x = (o.x * velho) % 1; else o.x = lim(o.x * velho / novoN, 0, 1); };
    (P.textos || []).forEach(f); (P.ades || []).forEach(f);
  }
  function encherNovas() { var usados = {}; (P.ordem || []).forEach(function (q) { if (q) usados[q] = 1; }); var livres = (P.fotos || []).filter(function (q) { return FOTOS[q] && !usados[q]; }), n = nCels(); P.ordem = (P.ordem || []).slice(0, n); for (var i = 0; i < n && livres.length; i++) if (vaga(P.ordem[i])) P.ordem[i] = livres.shift(); }
  function mudarSlides(nv) { nv = lim(Math.round(+nv || 5), 2, SL_MAX); var velho = nSlides(P); if (nv === velho) return; pararNoFim(); P.slides = nv; ajustarTam(P); reposicionar(velho, nv); encherNovas(); P.cel = {}; CSEL = -1; ISEL = null; MINIS = {}; MINI_GER++; medir(); desenharTudo(); mudou(); aviso("✓ " + nv + " slides."); }
  function desenharTudo() { desenharTopo(); medir(); desenharModelos(); desenharLayouts(); desenharEstilo(); desenharFundo(); desenharFotos(); desenharSel(); desenharTextos(); desenharAdesivos(); desenharMov(); desenharProjetos(); relogio(); ver(); if (window.BWDobras) BWDobras.aplicar(document); }

  /* ================= AÇÕES ================= */
  function escolherModelo(id) {
    var m = MOD[id]; if (!m) return; pararNoFim();
    var fotos = (P.fotos || []).filter(function (f) { return FOTOS[f]; }), velhas = (P.ordem || []).filter(function (f) { return FOTOS[f]; });
    aplicarEm(P, m); P.cel = {}; var base = velhas.length ? velhas.concat(fotos.filter(function (f) { return velhas.indexOf(f) < 0; })) : fotos; P.ordem = base.slice(0, layDe(P).cels.length);
    CSEL = -1; ISEL = null; desenharTudo(); mudou();
    if (m.anim && m.anim.entrada !== "nenhuma") setTimeout(function () { if (!TOCANDO) tocar(); }, 120);
  }
  function trocarLayout(id) { if (!LAY[id]) return; pararNoFim(); P.layout = id; var fotos = (P.ordem || []).filter(function (f) { return FOTOS[f]; }); (P.fotos || []).forEach(function (f) { if (FOTOS[f] && fotos.indexOf(f) < 0) fotos.push(f); }); P.ordem = fotos.slice(0, layDe(P).cels.length); P.cel = {}; CSEL = -1; desenharLayouts(); desenharFotos(); desenharSel(); mudou(); }
  function trocarCels(a, b) { if (a === b) return; P.ordem = P.ordem || []; var t = P.ordem[a]; P.ordem[a] = P.ordem[b]; P.ordem[b] = t; P.cel = P.cel || {}; var c = P.cel[a]; P.cel[a] = P.cel[b]; P.cel[b] = c; if (!P.cel[a]) delete P.cel[a]; if (!P.cel[b]) delete P.cel[b]; }
  function cel(i) { P.cel = P.cel || {}; return P.cel[i] || (P.cel[i] = {}); }
  function novoTexto() { P.textos = P.textos || []; P.textos.push({ id: uid("t"), t: "Seu texto aqui", x: 0.5, y: 0.5, s: 0.07, fonte: "Montserrat", peso: 800, cor: "#ffffff", fundo: "sombra", fcor: "#000000", al: "center", r: 0 }); ISEL = { k: "t", i: P.textos.length - 1 }; CSEL = -1; desenharTextos(); desenharSel(); mudou(); var ta = $("fcTextos").querySelector('[data-tt="' + ISEL.i + '"]'); if (ta) { ta.focus(); ta.select(); } }
  function novoAdesivo(e) { P.ades = P.ades || []; var k = /^[a-z]/.test(e) ? (window.BWConviteAnim && BWConviteAnim.ITENS[e] ? "ico" : "fig") : "emo"; P.ades.push({ id: uid("a"), k: k, e: e, x: 0.5 + (Math.random() - 0.5) * 0.3, y: 0.5 + (Math.random() - 0.5) * 0.3, s: k === "ico" ? 0.18 : CEL() ? 0.16 : 0.09, ex: 1, ey: 1, r: 0, mov: "" }); ISEL = { k: "a", i: P.ades.length - 1 }; CSEL = -1; desenharAdesivos(); desenharSel(); mudou(); }
  function acaoItem(q) { if (q === "logopadrao") { ESCOLA.tirarLogo(); return; }
    if (!ISEL) return; var lista = ISEL.k === "t" ? P.textos : P.ades, it = lista[ISEL.i]; if (!it) return;
    if (q === "apagar") { lista.splice(ISEL.i, 1); ISEL = null; }
    else if (q === "dup") { var c = JSON.parse(JSON.stringify(it)); c.id = uid(ISEL.k); c.x = lim(c.x + 0.04, 0, 1); c.y = lim(c.y + 0.04, 0, 1); lista.push(c); ISEL = { k: ISEL.k, i: lista.length - 1 }; }
    else if (q === "frente") { lista.splice(ISEL.i, 1); lista.push(it); ISEL = { k: ISEL.k, i: lista.length - 1 }; }
    else if (q === "tras") { lista.splice(ISEL.i, 1); lista.unshift(it); ISEL = { k: ISEL.k, i: 0 }; }
    else if (q === "atras") { if (it.atras) delete it.atras; else it.atras = true; }
    else if (q === "centro") { it.x = 0.5; it.y = 0.5; }
    else if (q === "borda") { it.borda = !it.borda; }
    desenharTextos(); desenharAdesivos(); mudou();
  }
  function acaoCel(q) {
    if (CSEL < 0) return; var c = cel(CSEL);
    if (q === "girar") { var gg = giroCel(c); gg.r += 90; porGiroCel(c, gg); } else if (q === "girarA") { var ga = giroCel(c); ga.r -= 90; porGiroCel(c, ga); } else if (q === "espelhar") c.e = !c.e; else if (q === "virar") c.v = !c.v; else if (q === "centro") { c.x = 0.5; c.y = 0.5; c.z = 1; }
    else if (q === "tirar") { P.ordem[CSEL] = null; delete P.cel[CSEL]; }
    else if (q === "zerar") { delete P.cel[CSEL]; }
    else if (q === "todas") { var aj = c.aj ? JSON.parse(JSON.stringify(c.aj)) : null; for (var i = 0; i < nCels(); i++) { var o = cel(i); o.aj = aj ? JSON.parse(JSON.stringify(aj)) : undefined; o.f = c.f; } aviso("✓ Ajustes em todas as fotos."); }
    else if (q === "soltar") { CSEL = -1; }
    desenharSel(); desenharFotos(); mudou();
  }
  async function trocarFotoDa(i, arq) { CSEL = i; var velha = (P.ordem || [])[i]; P.ordem = P.ordem || []; P.ordem[i] = null; /* lugar vago antes de trazer: senão a foto nova entrava TAMBÉM no primeiro lugar vazio */ var antes = (P.fotos || []).length; await importar([arq]); var novo = (P.fotos || [])[(P.fotos || []).length - 1]; if ((P.fotos || []).length > antes && novo) { P.ordem = P.ordem || []; P.ordem[i] = novo; delete (P.cel || {})[i]; CSEL = i; desenharFotos(); desenharSel(); mudou(); } else if (velha) { P.ordem[i] = velha; ver(); } }

  if (window.BWGirar) BWGirar.ao("fcCel", { ler: function () { return CSEL >= 0 ? giroCel(cel(CSEL)) : null; },
    mudar: function (v, passo) { if (CSEL < 0) return; porGiroCel(cel(CSEL), v); if (passo) { mudou(true); gravarHist(); } else mudou(true); }, fim: function () { gravarHist(); } });

  /* ================= MÚSICA (só no aparelho) ================= */
  var SOM = null;
  async function abrirMusica(arq) {
    try { var b = new Blob([await arq.arrayBuffer()], { type: arq.type || "audio/mpeg" }), id = uid("m"); await op("fotos", "readwrite", function (s) { return s.put({ id: id, nome: arq.name, blob: b, musica: true }); }); P.musica = { id: id, nome: arq.name, volume: (P.musica && P.musica.volume) || 0.8 }; await carregarSom(b); desenharMov(); mudou(); aviso("✓ Música pronta. Use só música que você tem direito de usar."); }
    catch (e) { aviso("Não deu para abrir essa música.", true); }
  }
  async function carregarSom(b) { try { var ac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 48000, 48000); SOM = await ac.decodeAudioData(await b.arrayBuffer()); } catch (e) { SOM = null; } }
  /* TRILHAS DA CASA (assets/bw-trilhas.js): feitas no próprio aparelho, sem direito autoral de terceiros — o projeto guarda só o id ("casa:lofi") */
  function ehCasa(m) { return m && /^casa:/.test(m.id || ""); }
  async function carregarCasa(id) { if (!window.BWTrilhas) return; try { SOM = await BWTrilhas.gerar(id.slice(5), 64); } catch (e) { SOM = null; } }
  async function usarTrilha(id) { var t = (window.BWTrilhas ? BWTrilhas.LISTA : []).filter(function (q) { return q.id === id; })[0]; if (!t) return; aviso("⏳ Preparando a trilha…", "", 0);
    await carregarCasa("casa:" + id); if (!SOM) return aviso("Não deu para preparar a trilha.", true); P.musica = { id: "casa:" + id, nome: t.nome + " (trilha da casa)", volume: (P.musica && P.musica.volume) || 0.8 }; desenharMov(); mudou(); aviso("✓ Trilha " + t.nome + " no vídeo."); }
  var OUVIR = { ac: null, src: null, id: "" };
  async function ouvirTrilha(id) {
    if (OUVIR.src) { try { OUVIR.src.stop(); } catch (e) { } OUVIR.src = null; } var era = OUVIR.id; OUVIR.id = ""; desenharMov(); if (era === id) return;
    try { OUVIR.ac = OUVIR.ac || new (window.AudioContext || window.webkitAudioContext)(); if (OUVIR.ac.state === "suspended") await OUVIR.ac.resume();
      var buf = await BWTrilhas.gerar(id, 14), sr = OUVIR.ac.createBufferSource(); sr.buffer = buf; sr.connect(OUVIR.ac.destination); sr.start(); OUVIR.src = sr; OUVIR.id = id; sr.onended = function () { if (OUVIR.src === sr) { OUVIR.src = null; OUVIR.id = ""; desenharMov(); } }; desenharMov();
    } catch (e) { aviso("Este aparelho não tocou a prévia.", true); }
  }
  async function somDoVideo(d, ini) {
    if (!SOM) return null; ini = ini || 0; var vol = +P.musica.volume, SR = 48000, ctx = new OfflineAudioContext(2, Math.round(d * SR), SR), src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = SOM; src.loop = ehCasa(P.musica) || ini > 0; src.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(vol, 0); g.gain.setValueAtTime(vol, Math.max(0, d - 1.2)); g.gain.linearRampToValueAtTime(0, d); src.start(0, SOM.duration ? ini % SOM.duration : 0);
    var r = await ctx.startRendering(); return { L: r.getChannelData(0), R: r.getChannelData(1) };
  }

  /* ================= SAÍDA ================= */
  function nomeArq(ext, suf) { var n = (P.nome || "foto-colagem").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "foto-colagem"; return n + (suf ? "-" + suf : "") + "." + ext; }
  function baixar(b, nome) { var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); }
  async function pronto() { if (document.fonts) await Promise.all(FONTES.map(function (f) { return document.fonts.load(f[1] + " 40px '" + f[0] + "'").catch(function () { }); })); if (window.BWConviteAnim) await BWConviteAnim.pronto((P.ades || []).filter(function (a) { return a.k === "ico"; }).map(function (a) { return a.e; })); }
  function nExemplo() { var n = 0, l = layDe(P); if (l.repete) return (P.fotos || []).some(function (f) { return FOTOS[f]; }) ? 0 : 1; for (var i = 0; i < l.cels.length; i++) if (!FOTOS[(P.ordem || [])[i]]) n++; return n; }
  async function blobFinal(tipo, W, H) { await pronto(); var c = render(W || P.w, H || P.h, {}); return new Promise(function (ok) { c.toBlob(function (b) { c.width = c.height = 1; ok(b); }, tipo || "image/png", 0.93); }); }
  async function imagem(tipo) {
    var ex = nExemplo(); if (ex) aviso("Atenção: " + ex + " lugar(es) ainda com foto de exemplo.");
    setProg("Gerando a imagem…"); var b = await blobFinal(tipo === "jpg" ? "image/jpeg" : "image/png"); setProg("✓ Imagem pronta (" + P.w + "×" + P.h + ", " + Math.round(b.size / 1024) + " KB)."); baixar(b, nomeArq(tipo)); return b;
  }
  function carregarScript(src) { return new Promise(function (ok, erro) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = erro; document.head.appendChild(s); }); }
  async function pdf() {
    setProg("Gerando o PDF…");
    try {
      if (!window.PDFLib) await carregarScript(LIB_PDF);
      var b = await blobFinal("image/jpeg"), doc = await PDFLib.PDFDocument.create(), img = await doc.embedJpg(new Uint8Array(await b.arrayBuffer()));
      var pg = PAPEL_PT[P.formato] || [P.w * 0.75, P.h * 0.75], pag = doc.addPage(pg); pag.drawImage(img, { x: 0, y: 0, width: pg[0], height: pg[1] }); doc.setTitle(P.nome || "Foto colagem"); doc.setCreator("Brightway — Foto colagem");
      var out = await doc.save(); setProg("✓ PDF pronto" + (PAPEL_PT[P.formato] ? " no tamanho de impressão." : ".")); baixar(new Blob([out], { type: "application/pdf" }), nomeArq("pdf"));
    } catch (e) { setProg(""); aviso("Não deu para gerar o PDF agora (sem internet?).", true); }
  }
  async function partes() {
    var pt = partesDe(P); if (pt[0] * pt[1] < 2) return aviso("Escolha um formato de CARROSSEL ou GRADE 3×3 para partir.", true);
    setProg("Partindo em " + pt[0] * pt[1] + " pedaços…"); await pronto();
    var c = render(P.w, P.h, {}), pw = Math.floor(P.w / pt[0]), phh = Math.floor(P.h / pt[1]), arqs = [], n = 0;
    for (var j = 0; j < pt[1]; j++) for (var i = 0; i < pt[0]; i++) { var t = document.createElement("canvas"); t.width = pw; t.height = phh; t.getContext("2d").drawImage(c, i * pw, j * phh, pw, phh, 0, 0, pw, phh); n++;
      var b = await new Promise(function (ok) { t.toBlob(ok, "image/jpeg", 0.94); }); arqs.push(new File([b], nomeArq("jpg", String(n).padStart(2, "0")), { type: "image/jpeg" })); t.width = t.height = 1; }
    c.width = c.height = 1;
    if (navigator.canShare && navigator.canShare({ files: arqs })) { try { await navigator.share({ files: arqs, title: "Foto colagem" }); setProg("✓ " + arqs.length + " pedaços enviados."); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    arqs.forEach(function (f, k) { setTimeout(function () { baixar(f, f.name); }, k * 350); });
    setProg("✓ " + arqs.length + " pedaços baixados. No Instagram poste na ordem " + (pt[1] > 1 ? "do ÚLTIMO para o primeiro (o feed mostra o mais novo primeiro)." : "01, 02, 03 num carrossel."));
  }
  async function compartilhar() {
    var b = await blobFinal("image/png"), f = new File([b], nomeArq("png"), { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: "Foto colagem" }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    baixar(f, f.name);
  }
  var EXP = { parar: false, url: "", arquivo: null };
  async function qualidades() {
    var sel = $("fcQual"), ops = [], vistos = {}, PW = ehCar(P) ? P.w / nSlides(P) : P.w, menor = Math.min(PW, P.h);
    [["Rápida", 720], ["Alta", 1080], ["4K", 2160]].forEach(function (q) { var hh = Math.round(P.h * q[1] / menor / 2) * 2, ww = Math.round(PW * hh / P.h / 2) * 2; if (Math.max(hh, ww) > 4096) return; if (!vistos[hh]) { vistos[hh] = 1; ops.push([q[0], hh, ww]); } });
    if (!ops.length) ops.push(["Alta", Math.round(P.h * 4096 / Math.max(P.w, P.h) / 2) * 2, Math.round(P.w * 4096 / Math.max(P.w, P.h) / 2) * 2]);
    sel.innerHTML = ops.map(function (q) { return '<option value="' + q[1] + '">' + q[0] + " (" + q[2] + "×" + q[1] + ")</option>"; }).join("");
    sel.value = String(ops[Math.min(innerWidth <= 1100 ? 0 : 1, ops.length - 1)][1]);
    if (window.BWReelsCelular && BWReelsCelular.cabe) for (var i = 0; i < sel.options.length; i++) { var o = sel.options[i], hh = +o.value, ww = Math.round(PW * hh / P.h / 2) * 2; if (!(await BWReelsCelular.cabe(ww, hh))) { o.disabled = true; o.textContent += " — não cabe neste aparelho"; if (sel.value === o.value) sel.value = sel.options[0].value; } }
  }
  async function video() {
    if (!window.BWReelsCelular || !(await BWReelsCelular.suporta())) return aviso("Este navegador não grava vídeo — use o Chrome ou o app BW.", true);
    if (TOCANDO) tocar();
    if (ehCar(P)) return videoSlides();
    var actx = null; try { actx = SOM ? new (window.AudioContext || window.webkitAudioContext)() : null; } catch (e) { actx = null; }   /* nasce no toque (iPhone) */
    var d = tempos(P).dur, hq = Number($("fcQual").value), wq = Math.round(P.w * hq / P.h / 2) * 2;
    EXP.parar = false; EXP.gravando = true; EXP.arquivos = null; $("fcVidProg").hidden = false; $("fcVidPronto").hidden = true; $("fcGerarVid").disabled = true; $("fcVidLista").hidden = true; vidsTocar(false);
    try {
      await pronto(); $("fcVidTxt").textContent = "Preparando o som…"; var som = await somDoVideo(d);
      var res = await BWReelsCelular.gerar({ largura: wq, altura: hq, fps: 30, duracao: d, som: som, audioCtx: actx, alturaSaida: hq,
        desenhar: async function (t, ctx, w, hh) { await vidsPara(t); var c = render(w, hh, { t: t }); ctx.drawImage(c, 0, 0); c.width = c.height = 1; },
        cancelar: function () { return EXP.parar; }, aoProgredir: function (pp) { $("fcVidBarra").value = pp.pct; $("fcVidTxt").textContent = pp.etapa + "… " + pp.pct + "%"; } });
      if (EXP.url) URL.revokeObjectURL(EXP.url);
      EXP.arquivo = new File([res.blob], nomeArq("mp4"), { type: "video/mp4" }); EXP.url = URL.createObjectURL(res.blob);
      $("fcVideo").src = EXP.url; $("fcVidBaixar").href = EXP.url; $("fcVidBaixar").download = nomeArq("mp4"); $("fcVidPronto").hidden = false;
      if (window.BWCriacoes) BWCriacoes.aoLado("fcVidBaixar", { ferramenta: "colagem", tipo: "video", arquivo: function () { return EXP.arquivo; }, nome: function () { return P.nome; }, projeto: function () { return P.id; } });
      $("fcVidTxt").textContent = "✓ Vídeo pronto (" + res.largura + "×" + res.altura + ", " + fmtS(d) + " s" + (som ? res.comSom ? ", com a música" : ", sem som — este aparelho não gravou o áudio" : "") + ").";
    } catch (e) { $("fcVidTxt").textContent = /cancelado/.test(e.message) ? "Cancelado." : "Não deu certo: " + (e.message || e); }
    finally { EXP.gravando = false; $("fcGerarVid").disabled = false; if (actx) actx.close().catch(function () { }); ver(); }
  }
  /* CARROSSEL EM VÍDEO: um MP4 por slide, todos com o mesmo tempo; a música continua de um slide para o outro (o slide 2 começa onde o 1 acabou) */
  async function videoSlides() {
    var n = nSlides(P), actx = null; try { actx = SOM ? new (window.AudioContext || window.webkitAudioContext)() : null; } catch (e) { actx = null; }
    var d = tempos(P).dur, hq = Number($("fcQual").value), sw = Math.round(P.w / n * hq / P.h / 2) * 2, arqs = [];
    EXP.parar = false; EXP.gravando = true; $("fcVidProg").hidden = false; $("fcVidPronto").hidden = true; $("fcGerarVid").disabled = true; vidsTocar(false);
    try {
      await pronto();
      for (var k = 0; k < n; k++) {
        $("fcVidTxt").textContent = "Slide " + (k + 1) + " de " + n + ": preparando o som…"; var som = await somDoVideo(d, k * d), kk = k;
        var res = await BWReelsCelular.gerar({ largura: sw, altura: hq, fps: 30, duracao: d, som: som, audioCtx: actx, alturaSaida: hq,
          desenhar: async function (t, ctx, w, hh) { await vidsPara(t); var c = render(w * n, hh, { t: t, janela: { x: kk * w, w: w } }); ctx.drawImage(c, 0, 0); c.width = c.height = 1; },
          cancelar: function () { return EXP.parar; }, aoProgredir: function (pp) { var tot = Math.round((kk * 100 + pp.pct) / n); $("fcVidBarra").value = tot; $("fcVidTxt").textContent = "Slide " + (kk + 1) + " de " + n + " · " + pp.etapa + "… " + tot + "%"; } });
        arqs.push(new File([res.blob], nomeArq("mp4", "slide-" + String(k + 1).padStart(2, "0")), { type: "video/mp4" }));
      }
      if (EXP.url) URL.revokeObjectURL(EXP.url); (EXP.urls || []).forEach(function (u) { URL.revokeObjectURL(u); });
      EXP.arquivos = arqs; EXP.arquivo = arqs[0]; EXP.urls = arqs.map(function (f) { return URL.createObjectURL(f); }); EXP.url = "";
      $("fcVideo").src = EXP.urls[0]; $("fcVidBaixar").href = EXP.urls[0]; $("fcVidBaixar").download = arqs[0].name; $("fcVidPronto").hidden = false;
      $("fcVidLista").innerHTML = arqs.map(function (f, i) { return '<a class="fc-bt mini" href="' + EXP.urls[i] + '" download="' + esc(f.name) + '" data-vslide="' + i + '">⬇ SLIDE ' + String(i + 1).padStart(2, "0") + "</a>"; }).join(""); $("fcVidLista").hidden = false;
      $("fcVidTxt").textContent = "✓ " + n + " vídeos prontos (" + sw + "×" + hq + ", " + fmtS(d) + " s cada). No Instagram, ponha na ordem 01, 02, 03…";
    } catch (e) { $("fcVidTxt").textContent = /cancelado/.test(e.message) ? "Cancelado." : "Não deu certo: " + (e.message || e); }
    finally { EXP.gravando = false; $("fcGerarVid").disabled = false; if (actx) actx.close().catch(function () { }); ver(); }
  }
  /* ================= CARTÃO INTERATIVO: tela cheia aqui dentro e arquivo .html que abre sozinho em qualquer navegador (sem internet, sem enviar nada) ================= */
  function dadosCartao() {
    var k = Math.min(1, 1600 / Math.max(P.w, P.h)), w = Math.round(P.w * k), hh = Math.round(P.h * k), fundo = render(w, hh, { soFundo: true }), base = render(w, hh, { semVivo: true, semFundo: true });
    return { w: w, h: hh, fundo: fundo, base: base, over: (P.over || []).filter(function (o) { return NAT.EFEITOS[o]; }), ano: (MOD[P.modelo] || {}).cat === "anonovo", itens: (P.ades || []).filter(function (a) { return a.k === "ico" && ehNatal(a) && !a.atras; }).map(function (a) { return { e: a.e, x: a.x, y: a.y, s: a.s, ex: a.ex, ey: a.ey, r: a.r, cor: a.cor }; }) };
  }
  function podeCartao() { return !!NAT && !ehCar(P) && P.w / P.h < 2.2; }
  var CARTAO = null;
  function fecharCartao() { if (!CARTAO) return; CARTAO.c.parar(); CARTAO.el.remove(); CARTAO = null; document.removeEventListener("keydown", teclaCartao, true); }
  function teclaCartao(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fecharCartao(); } }
  async function abrirCartao() {
    if (!podeCartao()) return aviso("O cartão interativo é para uma imagem só (não vale no carrossel).", true); fecharCartao(); pararNoFim(); await pronto();
    var D = dadosCartao(), el = document.createElement("div"); el.className = "fc-vivo"; el.innerHTML = '<canvas aria-label="Cartão interativo: toque nos personagens"></canvas><div class="fc-vbar"><button type="button" class="fc-bt" data-v="som">🔔 MÚSICA</button><button type="button" class="fc-bt" data-v="baixar">⬇ BAIXAR</button><button type="button" class="fc-bt" data-v="x" aria-label="Fechar">✕</button></div>';
    document.body.appendChild(el); var c = el.querySelector("canvas"); c.width = D.w; c.height = D.h; var cabe = function () { var kk = Math.min(innerWidth / D.w, (innerHeight - 64) / D.h); c.style.width = Math.floor(D.w * kk) + "px"; c.style.height = Math.floor(D.h * kk) + "px"; }; cabe();
    CARTAO = { el: el, c: NAT.cartao(c, D), som: false }; document.addEventListener("keydown", teclaCartao, true);
    el.addEventListener("click", function (e) { var b = e.target.closest("[data-v]"); if (!b) return; var v = b.getAttribute("data-v"); if (v === "x") fecharCartao(); else if (v === "baixar") baixarCartao(); else { CARTAO.som = !CARTAO.som; CARTAO.c.musica(CARTAO.som); b.classList.toggle("on", CARTAO.som); } });
  }
  async function htmlCartao() {
    await pronto(); var D = dadosCartao(), ims = [D.fundo.toDataURL("image/jpeg", 0.88), D.base.toDataURL("image/webp", 0.92)], nome = P.nome || "Cartão"; D.fundo.width = D.fundo.height = D.base.width = D.base.height = 1; delete D.base; delete D.fundo;
    return '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' + esc(nome) + '</title><style>html,body{margin:0;height:100%;background:#0b0e14;overflow:hidden;font-family:system-ui,sans-serif}body{display:flex;flex-direction:column;align-items:center;justify-content:center}canvas{touch-action:manipulation;display:block;cursor:pointer}#b{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));border:1px solid rgba(255,255,255,.35);background:rgba(10,14,22,.7);color:#fff;border-radius:99px;padding:11px 16px;font:700 14px system-ui}#d{position:fixed;top:calc(12px + env(safe-area-inset-top));background:rgba(10,14,22,.7);color:#fff;border-radius:99px;padding:9px 15px;font:600 14px system-ui;transition:opacity .5s;pointer-events:none}</style></head><body><canvas id="c"></canvas><div id="d">Toque nos personagens e no fundo ✨</div><button id="b" type="button">🔔 Música</button><script>' +
      "var N=(" + NAT.fonte + ")(),D=" + JSON.stringify(D).replace(/</g, "\\u003c") + ",c=document.getElementById('c'),b=document.getElementById('b'),d=document.getElementById('d'),I=[new Image(),new Image()],falta=2,on=false;function cabe(){var k=Math.min(innerWidth/D.w,innerHeight/D.h);c.style.width=Math.floor(D.w*k)+'px';c.style.height=Math.floor(D.h*k)+'px'}c.width=D.w;c.height=D.h;cabe();addEventListener('resize',cabe);I[0].onload=I[1].onload=function(){if(--falta)return;D.fundo=I[0];D.base=I[1];D.aoTocar=function(){d.style.opacity=0};var K=N.cartao(c,D);window.__cartao=K;b.onclick=function(){on=!on;K.musica(on);b.textContent=on?'🔕 Parar':'🔔 Música'}};I[0].src='" + ims[0] + "';I[1].src='" + ims[1] + "';<" + "/script></body></html>";
  }
  async function baixarCartao() { if (!podeCartao()) return aviso("O cartão interativo é para uma imagem só (não vale no carrossel).", true); var ex = nExemplo(); setProg("Montando o cartão interativo…"); var b = new Blob([await htmlCartao()], { type: "text/html" }); baixar(b, nomeArq("html", "interativo")); setProg("✓ Cartão interativo pronto (" + Math.round(b.size / 1024) + " KB)." + (ex ? " Atenção: ainda há foto de exemplo." : "")); aviso("✓ Cartão interativo baixado."); }
  function setProg(t) { var el = $("fcSaidaMsg"); if (el) el.textContent = t || ""; }

  /* ================= TOQUE E MOUSE NA COLAGEM ================= */
  function fr(ev) { var r = cv.getBoundingClientRect(); return { fx: (ev.clientX - r.left) / r.width, fy: (ev.clientY - r.top) / r.height, r: r }; }
  function dentro(b, fx, fy) { return b && fx >= b.x && fx <= b.x + b.w && fy >= b.y && fy <= b.y + b.h; }
  function celEm(fx, fy) {
    for (var i = GEO.cels.length - 1; i >= 0; i--) { var g = GEO.cels[i]; if (!g) continue;
      var dx = fx * GEO.W - g.cx * GEO.W, dy = fy * GEO.H - g.cy * GEO.H, c = Math.cos(-g.r), s = Math.sin(-g.r), lx = dx * c - dy * s, ly = dx * s + dy * c, hw = g.w * GEO.W / 2 + 4, hh = g.h * GEO.H / 2 + 4;
      if (g.poly) { if (dentro(g, fx, fy)) { var lay = layDe(P), ce = lay.cels[i]; if (ce && ce.poly && pontoNoPoly(lay, ce, fx, fy)) return i; } continue; }
      if (Math.abs(lx) <= hw && Math.abs(ly) <= hh) return i; }
    return -1;
  }
  function pontoNoPoly(lay, ce, fx, fy) {   /* em fração do canvas → coordenadas da área das fotos */
    var m = Math.min(GEO.W, GEO.H), mg = (+P.margem || 0) / 100 * m, g = (+P.gap || 0) / 100 * m, topo = (+P.topo || 0) / 100 * GEO.H, base = (+P.base || 0) / 100 * GEO.H;
    var bx = mg - g / 2, by = mg - g / 2 + topo, bw = GEO.W - 2 * (mg - g / 2), bh = GEO.H - 2 * (mg - g / 2) - topo - base; if (mg < g / 2) { bx = 0; by = topo; bw = GEO.W; bh = GEO.H - topo - base; }
    var u = (fx * GEO.W - bx) / bw, v = (fy * GEO.H - by) / bh, dentro0 = false, pts = ce.poly;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { if (((pts[i][1] > v) !== (pts[j][1] > v)) && (u < (pts[j][0] - pts[i][0]) * (v - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0])) dentro0 = !dentro0; }
    return dentro0;
  }
  function itemEm(fx, fy, atras) {
    if (atras) { for (var q = (GEO.ades || []).length - 1; q >= 0; q--) if (P.ades[q] && P.ades[q].atras && dentro(GEO.ades[q], fx, fy)) return { k: "a", i: q }; return null; }   /* o que está atrás das fotos só é escolhido fora delas */
    for (var i = (GEO.textos || []).length - 1; i >= 0; i--) if (dentro(GEO.textos[i], fx, fy)) return { k: "t", i: i };
    for (var j = (GEO.ades || []).length - 1; j >= 0; j--) if (P.ades[j] && !P.ades[j].atras && dentro(GEO.ades[j], fx, fy)) return { k: "a", i: j };
    return null;
  }
  var ARR = null, DEDOS = {}, PINCA = null, FANT = null;
  function ligarToque() {
    cv.addEventListener("pointerdown", function (ev) {
      if (ev.button > 0) return; if (TELA) { ev.preventDefault(); var pt = fr(ev); toqueTela(pt.fx, pt.fy); return; } if (TOCANDO || TEMPO > 0) { pararNoFim(); ver(); }
      DEDOS[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      if (Object.keys(DEDOS).length === 2 && CSEL >= 0) { var ks = Object.keys(DEDOS), a = DEDOS[ks[0]], b = DEDOS[ks[1]]; PINCA = { g: BWFotoGesto.dois(a, b, {}), z: cel(CSEL).z || 1, g0: giroCel(cel(CSEL)) }; ARR = null; return; }
      var p = fr(ev), it = itemEm(p.fx, p.fy); if (!it && celEm(p.fx, p.fy) < 0) it = itemEm(p.fx, p.fy, true);
      try { cv.setPointerCapture(ev.pointerId); } catch (e) { }
      if (it) { var o = (it.k === "t" ? P.textos : P.ades)[it.i]; ISEL = it; CSEL = -1; ARR = { k: "item", x0: ev.clientX, y0: ev.clientY, ox: o.x, oy: o.y, r: p.r, mexeu: false }; desenharSel(); desenharTextos(); desenharAdesivos(); ver(); ev.preventDefault(); return; }
      var ci = celEm(p.fx, p.fy); if (ci < 0) { toqueFundo(p.fx, p.fy); if (ISEL || CSEL >= 0) { ISEL = null; CSEL = -1; desenharSel(); desenharTextos(); desenharAdesivos(); ver(); } return; }
      ev.preventDefault();
      if (ci === CSEL) { var c = cel(ci), g = GEO.cels[ci]; ARR = { k: "pan", i: ci, x0: ev.clientX, y0: ev.clientY, cx: c.x == null ? 0.5 : c.x, cy: c.y == null ? 0.5 : c.y, g: g, r: p.r, mexeu: false }; }
      else ARR = { k: "troca", i: ci, x0: ev.clientX, y0: ev.clientY, r: p.r, mexeu: false, alvo: -1 };
    });
    cv.addEventListener("pointermove", function (ev) {
      if (DEDOS[ev.pointerId]) DEDOS[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      if (PINCA && CSEL >= 0) { var ks = Object.keys(DEDOS); if (ks.length >= 2) { var q2 = PINCA.g.mover(DEDOS[ks[0]], DEDOS[ks[1]]), e2 = PINCA.g.estado();   /* 22/12: folga antes de dar zoom ou girar (fotos-gesto.js) — um toque leve não mexe */
        if (e2.zoom) cel(CSEL).z = lim(PINCA.z * q2.esc, 1, 4); if (e2.giro && window.BWGirar) { var gv = Object.assign({}, PINCA.g0); gv.r = BWGirar.norm(BWFotoGesto.ima(gv.r + q2.ang)); porGiroCel(cel(CSEL), gv); }
        ver(); } return; }
      if (!ARR) return; var dx = ev.clientX - ARR.x0, dy = ev.clientY - ARR.y0; if (!ARR.mexeu && Math.hypot(dx, dy) < 5) return; ARR.mexeu = true; ev.preventDefault();
      if (ARR.k === "item") { var o = (ISEL.k === "t" ? P.textos : P.ades)[ISEL.i]; if (!o) return; var nx = ARR.ox + dx / ARR.r.width, ny = ARR.oy + dy / ARR.r.height; if (ev.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) ny = ARR.oy; else nx = ARR.ox; } o.x = lim(nx, -0.2, 1.2); o.y = lim(ny, -0.2, 1.2); ver(); return; }
      if (ARR.k === "pan") { var c = cel(ARR.i), g = ARR.g, k = cv.width / ARR.r.width, src = fotoDaCel(P, ARR.i, {}), z = c.z || 1;
        if (!src || !g) return; var gg = Math.abs(Math.round(giroCel(c).r / 90)) % 2, iw = gg ? src.cv.height : src.cv.width, ih = gg ? src.cv.width : src.cv.height, s = Math.max(g.fw / iw, g.fh / ih) * z, sobraX = g.fw - iw * s, sobraY = g.fh - ih * s;
        c.x = sobraX < -1 ? lim(ARR.cx + dx * k / sobraX * (c.e ? -1 : 1), 0, 1) : 0.5; c.y = sobraY < -1 ? lim(ARR.cy + dy * k / sobraY, 0, 1) : 0.5; ver(); return; }
      if (ARR.k === "troca") {
        if (!FANT) { var fc = fotoDaCel(P, ARR.i, {}); FANT = document.createElement("div"); FANT.className = "fc-fant"; if (fc) { var mini = reduzir(fc.cv, 140); FANT.style.backgroundImage = "url(" + mini.toDataURL("image/jpeg", 0.7) + ")"; } document.body.appendChild(FANT); }
        FANT.style.left = ev.clientX + "px"; FANT.style.top = ev.clientY + "px"; var p = fr(ev), alvo = celEm(p.fx, p.fy); ARR.alvo = alvo; FANT.classList.toggle("ok", alvo >= 0 && alvo !== ARR.i);
      }
    });
    function soltar(ev) {
      delete DEDOS[ev.pointerId]; if (PINCA) { if (Object.keys(DEDOS).length < 2) { PINCA = null; desenharSel(); mudou(); } return; }
      if (!ARR) return; var A0 = ARR; ARR = null; if (FANT) { FANT.remove(); FANT = null; }
      if (A0.k === "item") { if (ISEL && !A0.mexeu) abrirAba(ISEL.k === "t" ? "txt" : "ade"); if (A0.mexeu) mudou(); else if (ISEL && ISEL.k === "a") { var av = P.ades[ISEL.i]; if (!reagir(av) && av && av.atras) toqueFundo(av.x, av.y); } return; }
      if (A0.k === "pan") { if (A0.mexeu) { mudou(); return; } return; }
      if (A0.k === "troca") {
        if (A0.mexeu) { if (A0.alvo >= 0 && A0.alvo !== A0.i) { trocarCels(A0.i, A0.alvo); CSEL = A0.alvo; desenharFotos(); desenharSel(); mudou(); aviso("↔ Fotos trocadas de lugar."); } else ver(); return; }
        CSEL = A0.i; ISEL = null; desenharSel(); desenharTextos(); desenharAdesivos(); ver(); abrirAba("fot");
      }
    }
    cv.addEventListener("pointerup", soltar); cv.addEventListener("pointercancel", soltar);
    cv.addEventListener("touchmove", function (ev) { if (ARR || PINCA) ev.preventDefault(); }, { passive: false });
    cv.addEventListener("wheel", function (ev) { if (CSEL < 0) return; var p = fr(ev); if (celEm(p.fx, p.fy) !== CSEL) return; ev.preventDefault(); var c = cel(CSEL); c.z = lim((c.z || 1) * (ev.deltaY < 0 ? 1.08 : 1 / 1.08), 1, 4); ver(); clearTimeout(ligarToque.tz); ligarToque.tz = setTimeout(function () { desenharSel(); mudou(); }, 300); }, { passive: false });
    cv.addEventListener("dblclick", function (ev) { if (TELA) return; var p = fr(ev), it = itemEm(p.fx, p.fy); if (it && it.k === "t") { abrirAba("txt"); var ta = $("fcTextos").querySelector('[data-tt="' + it.i + '"]'); if (ta) { abrirSecao(ta); ta.focus(); ta.select(); } } });
    cv.addEventListener("contextmenu", function (ev) {
      if (TELA) return ev.preventDefault(); if (!window.BWFerr) return; var p = fr(ev), it = itemEm(p.fx, p.fy), ci = it ? -1 : celEm(p.fx, p.fy); if (!it && ci < 0) it = itemEm(p.fx, p.fy, true); if (!it && ci < 0) return; ev.preventDefault(); var toque = !ev.isTrusted || ev.pointerType === "touch";
      if (it) { ISEL = it; CSEL = -1; desenharTextos(); desenharAdesivos(); desenharSel(); ver();
        BWFerr.menu(ev.clientX, ev.clientY, [{ icone: "⧉", rot: "Duplicar", tecla: "Ctrl+D", fn: function () { acaoItem("dup"); } }, { icone: "⬆", rot: "Trazer para a frente", fn: function () { acaoItem("frente"); } }, { icone: "⬇", rot: "Mandar para trás", fn: function () { acaoItem("tras"); } },
          { icone: "⊕", rot: "Centralizar", fn: function () { acaoItem("centro"); } }, "-", { icone: "🗑", rot: "Apagar", tecla: "Delete", perigo: true, fn: function () { acaoItem("apagar"); } }], it.k === "t" ? "TEXTO" : "ÍCONE", toque); return; }
      CSEL = ci; ISEL = null; desenharSel(); ver(); var temF = !!FOTOS[(P.ordem || [])[ci]];
      BWFerr.menu(ev.clientX, ev.clientY, [{ icone: "⟳", rot: "Girar 90° horário", fn: function () { acaoCel("girar"); } }, { icone: "⟲", rot: "Girar 90° anti-horário", fn: function () { acaoCel("girarA"); } }, { icone: "⇋", rot: "Espelhar", fn: function () { acaoCel("espelhar"); } }, { icone: "⇅", rot: "Virar de cabeça para baixo", fn: function () { acaoCel("virar"); } }, { icone: "⊕", rot: "Centralizar e tirar o zoom", fn: function () { acaoCel("centro"); } },
        { icone: "⇉", rot: "Estes ajustes em todas", fn: function () { acaoCel("todas"); } }, { icone: "↺", rot: "Remover ajustes", fn: function () { acaoCel("zerar"); } }, "-", { icone: "✕", rot: "Tirar a foto", off: !temF, perigo: true, fn: function () { acaoCel("tirar"); } }], "FOTO " + (ci + 1), toque);
    });
    /* soltar arquivos e fotos da lista na colagem */
    var pal = document.querySelector(".fc-palco");
    ["dragenter", "dragover"].forEach(function (n) { pal.addEventListener(n, function (e) { if (e.dataTransfer && [].indexOf.call(e.dataTransfer.types || [], "Files") >= 0) { e.preventDefault(); pal.classList.add("sobre"); } }); });
    ["dragleave", "drop"].forEach(function (n) { pal.addEventListener(n, function (e) { pal.classList.remove("sobre"); }); });
    pal.addEventListener("drop", function (e) { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); var p = fr(e), ci = celEm(p.fx, p.fy); if (ci >= 0) CSEL = ci; importar([].slice.call(e.dataTransfer.files)); });
  }
  /* foto da lista: tocar = põe na escolhida (ou na 1ª vazia); arrastar = solta em cima de um lugar */
  function ligarLista() {
    var L0 = null;
    $("fcLista").addEventListener("pointerdown", function (ev) { var d = ev.target.closest("[data-foto]"); if (!d || ev.target.closest("[data-tirarfoto]") || ev.button > 0) return; L0 = { id: d.getAttribute("data-foto"), x0: ev.clientX, y0: ev.clientY, mexeu: false, toque: ev.pointerType === "touch", t: Date.now() }; });
    document.addEventListener("pointermove", function (ev) { if (!L0) return; if (!L0.mexeu) { if (Math.hypot(ev.clientX - L0.x0, ev.clientY - L0.y0) < 8) return; if (L0.toque && Date.now() - L0.t < 220) { L0 = null; return; } L0.mexeu = true; FANT = document.createElement("div"); FANT.className = "fc-fant"; FANT.style.backgroundImage = "url(" + FOTOS[L0.id].mini + ")"; document.body.appendChild(FANT); }
      ev.preventDefault(); FANT.style.left = ev.clientX + "px"; FANT.style.top = ev.clientY + "px"; var r = cv.getBoundingClientRect(), ci = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom ? celEm((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height) : -1; L0.alvo = ci; FANT.classList.toggle("ok", ci >= 0); }, { passive: false });
    document.addEventListener("pointerup", function () { if (!L0) return; var A0 = L0; L0 = null; if (FANT) { FANT.remove(); FANT = null; }
      if (A0.mexeu) { if (A0.alvo >= 0) { P.ordem = P.ordem || []; P.ordem[A0.alvo] = A0.id; delete (P.cel || {})[A0.alvo]; CSEL = A0.alvo; desenharFotos(); desenharSel(); mudou(); } return; }
      var alvo = CSEL >= 0 ? CSEL : -1; if (alvo < 0) { var n = nCels(); for (var i = 0; i < n; i++) if (!FOTOS[(P.ordem || [])[i]]) { alvo = i; break; } }
      if (alvo < 0) return aviso("Escolha um lugar na colagem e toque na foto para trocar.");
      P.ordem = P.ordem || []; P.ordem[alvo] = A0.id; delete (P.cel || {})[alvo]; desenharFotos(); desenharSel(); mudou(); });
  }
  function abrirAba(a) { var g = $("fcGrade"); if (!g || !CEL()) return; g.setAttribute("data-aba", a); [].forEach.call($("fcAbas").children, function (b) { var on = b.getAttribute("data-aba") === a; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); if (on && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "nearest" }); }); BWColCel.rolagens(); medir(); ver(); }
  function abrirSecao(el) { var s = el.closest(".bw-dob, [data-seta-corpo]"); if (s && window.BWDobras && BWDobras.abrir) try { BWDobras.abrir(s); } catch (e) { } }

  /* ================= EVENTOS DOS PAINÉIS ================= */
  function ligarPaineis() {
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      var v;
      if ((v = b.getAttribute("data-cat"))) { CAT = v; desenharModelos(); return; }
      if ((v = b.getAttribute("data-tipo"))) { TIPO = v; desenharModelos(); return; }
      if ((v = b.getAttribute("data-mod"))) { escolherModelo(v); return; }
      if ((v = b.getAttribute("data-lay"))) { trocarLayout(v); return; }
      if ((v = b.getAttribute("data-trilha"))) { usarTrilha(v); return; }
      if ((v = b.getAttribute("data-ouvir"))) { ouvirTrilha(v); return; }
      if ((v = b.getAttribute("data-car"))) { P.car = P.car || {}; P.car[v] = !P.car[v]; desenharEstilo(); mudou(); return; }
      if ((v = b.getAttribute("data-est"))) { P.estilo = v; desenharEstilo(); mudou(); return; }
      if ((v = b.getAttribute("data-forma"))) { P.forma = v; if (v !== "ret" && !(+P.gap)) P.gap = 1.2; desenharEstilo(); mudou(); return; }
      if (b.hasAttribute("data-filtro")) { P.filtro = b.getAttribute("data-filtro"); desenharEstilo(); mudou(); return; }
      if ((v = b.getAttribute("data-fundo"))) { P.fundo.t = v; if (COR_FUNDO[v]) { P.fundo.c1 = COR_FUNDO[v][0]; P.fundo.c2 = COR_FUNDO[v][1]; } desenharFundo(); mudou(); return; }
      if (b.hasAttribute("data-cfiltro")) { if (CSEL < 0) return; v = b.getAttribute("data-cfiltro"); if (v === "*") delete cel(CSEL).f; else cel(CSEL).f = v; desenharSel(); mudou(); return; }
      if ((v = b.getAttribute("data-cacao"))) { acaoCel(v); return; }
      if ((v = b.getAttribute("data-tsel"))) { v = +v; CSEL = -1; ISEL = ISEL && ISEL.k === "t" && ISEL.i === v ? null : { k: "t", i: v }; desenharTextos(); desenharSel(); desenharAdesivos(); ver(); return; }
      if ((v = b.getAttribute("data-tfo"))) { var tf = P.textos[+b.getAttribute("data-tfi")], fo = FONTES.filter(function (q) { return q[0] === v; })[0]; if (!tf) return; tf.fonte = v; tf.peso = fo ? fo[1] : 700; if (document.fonts) document.fonts.load(tf.peso + " 40px '" + v + "'").then(ver).catch(function () { }); desenharTextos(); mudou(); return; }
      if ((v = b.getAttribute("data-tacao"))) { ISEL = { k: "t", i: +b.getAttribute("data-i") }; acaoItem(v === "apagar" ? "apagar" : v); return; }
      if ((v = b.getAttribute("data-aacao"))) { acaoItem(v); return; }
      if (b.hasAttribute("data-tfv")) { var ti = +b.getAttribute("data-tf"); P.textos[ti].fundo = b.getAttribute("data-tfv"); desenharTextos(); mudou(); return; }
      if (b.hasAttribute("data-amov")) { if (ISEL && ISEL.k === "a") { P.ades[ISEL.i].mov = b.getAttribute("data-amov"); desenharAdesivos(); mudou(); if (!TOCANDO) tocar(); } return; }
      if ((v = b.getAttribute("data-novoade"))) { novoAdesivo(v); return; }
      if ((v = b.getAttribute("data-ent"))) { P.anim.entrada = v; desenharMov(); mudou(); TEMPO = 0; if (!TOCANDO) tocar(); return; }
      if ((v = b.getAttribute("data-ord"))) { P.anim.ordem = v; desenharMov(); mudou(); TEMPO = 0; if (!TOCANDO) tocar(); return; }
      if ((v = b.getAttribute("data-mov"))) { P.anim.mov = v; desenharMov(); mudou(); return; }
      if ((v = b.getAttribute("data-tent"))) { P.anim.texto = v; desenharMov(); mudou(); TEMPO = 0; if (!TOCANDO) tocar(); return; }
      if ((v = b.getAttribute("data-over"))) { P.over = P.over || []; var k = P.over.indexOf(v); if (k >= 0) P.over.splice(k, 1); else P.over.push(v); b.classList.toggle("on", k < 0); mudou(); if (k < 0 && !TOCANDO) tocar(); return; }
      if ((v = b.getAttribute("data-tirarfoto"))) { ev.stopPropagation(); P.fotos = (P.fotos || []).filter(function (f) { return f !== v; }); P.ordem = (P.ordem || []).map(function (f) { return f === v ? null : f; }); soltarVid(FOTOS[v]); delete FOTOS[v]; op("fotos", "readwrite", function (s) { return s.delete(v); }).catch(function () { }); desenharFotos(); desenharSel(); mudou(); return; }
      if ((v = b.getAttribute("data-pabrir"))) { abrirProjetoId(v); return; }
      if ((v = b.getAttribute("data-papagar"))) { if (v === P.id) return aviso("Abra outra colagem antes de apagar esta.", true); if (!confirm("Apagar esta colagem? (As fotos continuam na biblioteca.)")) return; op("projetos", "readwrite", function (s) { return s.delete(v); }).then(desenharProjetos); return; }
      if (b.hasAttribute("data-pnovo")) { salvarJa(); var fotos = P.fotos; P = novo(P.formato); P.fotos = fotos; HIST = [foto()]; FUT = []; desenharTudo(); salvarJa(); aviso("✓ Nova colagem."); return; }
      v = b.getAttribute("data-acao");
      if (v === "sombra") { P.sombra = P.sombra === false; desenharEstilo(); mudou(); }
      else if (v === "semente") { P.semente = (P.semente || 1) + 1; if (!(+P.giro)) P.giro = 5; desenharEstilo(); mudou(); }
      else if (v === "novotexto") novoTexto();
      else if (v === "semsom") { P.musica = { id: "", nome: "", volume: 0.8 }; SOM = null; desenharMov(); mudou(); }
      else if (v === "embaralhar") { var o = (P.ordem || []).filter(function (f) { return FOTOS[f]; }); o.sort(function () { return Math.random() - 0.5; }); P.ordem = o; P.cel = {}; desenharFotos(); mudou(); }
      else if (v === "encher") { var fo = (P.fotos || []).filter(function (f) { return FOTOS[f]; }); if (!fo.length) return aviso("Ponha fotos primeiro.", true); var n = nCels(), k2 = 0; for (var i = 0; i < n; i++) if (vaga((P.ordem || [])[i])) { P.ordem[i] = fo[k2 % fo.length]; k2++; } desenharFotos(); mudou(); }
    });
    document.addEventListener("input", function (ev) {
      var el = ev.target, k = el.getAttribute && el.getAttribute("data-p");
      if (k) {
        var val = el.type === "color" ? el.value : +el.value, out = el.nextElementSibling;
        if (k === "c.z") { if (CSEL < 0) return; cel(CSEL).z = val; }
        else if (/^a\.[bcst]$/.test(k) && CSEL >= 0 && el.closest("#fcSel")) { var c = cel(CSEL); c.aj = c.aj || {}; c.aj[k.slice(2)] = val; }
        else if (/^a\.(s|r)$/.test(k) && ISEL && ISEL.k === "a") { P.ades[ISEL.i][k.slice(2)] = val; }
        else if (/^anim\./.test(k)) { P.anim[k.slice(5)] = val; }
        else if (k === "musica.volume") { P.musica.volume = val; }
        else P[k] = val;
        if (out && out.tagName === "OUTPUT") out.textContent = (Math.round(val * 100) / 100).toString().replace(".", ",") + (/gap|margem|cantos|topo|base/.test(k) ? "%" : k === "giro" ? "°" : k === "c.z" ? "×" : /anim\.dur/.test(k) ? " s" : "");
        if (/^anim\./.test(k)) { clearTimeout(ligarPaineis.tm); ligarPaineis.tm = setTimeout(function () { desenharMov(); }, 500); }
        mudou(true); return;
      }
      if ((k = el.getAttribute && el.getAttribute("data-fc"))) { P.fundo[k] = el.value; mudou(true); return; }
      if (el.hasAttribute && el.hasAttribute("data-tt")) { P.textos[+el.getAttribute("data-tt")].t = el.value; mudou(true); return; }
      if ((k = el.getAttribute && el.getAttribute("data-tp"))) { var t = P.textos[+el.getAttribute("data-i")]; if (!t) return; t[k] = el.type === "range" ? +el.value : el.value; if (k === "cor") delete t.ouro; if (k === "fonte") { var f = FONTES.filter(function (q) { return q[0] === el.value; })[0]; t.peso = f ? f[1] : 700; if (document.fonts) document.fonts.load(t.peso + " 40px '" + t.fonte + "'").then(ver).catch(function () { }); } var o2 = el.nextElementSibling; if (o2 && o2.tagName === "OUTPUT") o2.textContent = k === "s" ? Math.round(t.s * 1000) / 10 : (t.r || 0) + "°"; mudou(true); return; }
      if ((k = el.getAttribute && el.getAttribute("data-ap")) && ISEL && ISEL.k === "a") { P.ades[ISEL.i][k] = el.value; mudou(true); return; }
      if (el.id === "fcNome") { P.nome = el.value; mudou(true); }
    });
    document.addEventListener("focusin", function (ev) { var ta = ev.target.closest && ev.target.closest("[data-tt]"); if (ta) { var i = +ta.getAttribute("data-tt"); if (!ISEL || ISEL.k !== "t" || ISEL.i !== i) { ISEL = { k: "t", i: i }; CSEL = -1; desenharSel(); ver(); setTimeout(function () { var bx = $("fcTextos").querySelector('[data-ti="' + i + '"]'); if (bx && !bx.classList.contains("on")) { var pos = ta.selectionStart; desenharTextos(); var n2 = $("fcTextos").querySelector('[data-tt="' + i + '"]'); if (n2) { n2.focus(); try { n2.setSelectionRange(pos, pos); } catch (e) { } } } }, 0); } } });
    document.addEventListener("change", function (ev) {
      var el = ev.target; if (el.type !== "file") return;
      if (el.id === "fcArq") { if (el.files.length) importar([].slice.call(el.files)); el.value = ""; return; }
      var ma = el.getAttribute("data-mais"); if (ma != null) { var fs = [].slice.call(el.files); el.value = ""; if (fs.length) daGaleria(+ma, fs); return; }
      var tc = el.getAttribute("data-trocar"); if (tc != null && el.files[0]) { trocarFotoDa(+tc, el.files[0]); el.value = ""; }
    });
    $("fcFmt").addEventListener("change", function () { var velho = nSlides(P), eraCar = ehCar(P), f = fmtDe(this.value); P.formato = f[0]; if (ehCar(P) && !P.slides) P.slides = 5; ajustarTam(P); reposicionar(velho, nSlides(P));
      if (ehCar(P) && !layDe(P).car) { P.layout = "carCruza"; encherNovas(); P.cel = {}; aviso("Carrossel contínuo: as fotos passam de um slide para o outro."); } else if (!ehCar(P) && eraCar) encherNovas();
      if (!P.car) P.car = { num: true, deslize: true, linha: false }; $("fcCarBox").hidden = !ehCar(P); if (ehCar(P)) $("fcSlides").value = nSlides(P); desenharLayouts(); desenharEstilo(); desenharFotos(); $("fcLivre").hidden = f[0] !== "livre"; if (f[0] === "livre") { $("fcLarg").value = P.w; $("fcAlt").value = P.h; } MINIS = {}; MINI_GER++; medir(); mudou(); });
    $("fcSlides").addEventListener("change", function () { mudarSlides(this.value); });
    ["fcLarg", "fcAlt"].forEach(function (id) { $(id).addEventListener("change", function () { var w = lim(parseInt($("fcLarg").value, 10) || 1080, 200, 6000), hh = lim(parseInt($("fcAlt").value, 10) || 1080, 200, 6000); P.w = w - w % 2; P.h = hh - hh % 2; medir(); mudou(); }); });
    $("fcTocar").onclick = tocar;
    $("fcScrub").addEventListener("input", function () { if (TOCANDO) tocar(); TEMPO = +this.value; relogio(); vidsNoTempo(); ver(); });
    $("fcInicio").onclick = function () { if (TOCANDO) tocar(); TEMPO = 0; relogio(); ver(); };
    $("fcSorte").onclick = function () { var l = MODELOS.filter(function (m) { return m.id !== P.modelo; }); escolherModelo(l[Math.floor(Math.random() * l.length)].id); };
    $("fcDesfazer").onclick = desfazer; $("fcRefazer").onclick = refazer;
    $("fcBaixar").onclick = function () { pararNoFim(); CSEL = -1; ISEL = null; desenharTudo(); ver(); $("fcFolha").hidden = false; $("fcVidProg").hidden = true; setProg(""); qualidades(); var pt = partesDe(P), temPartes = pt[0] * pt[1] >= 2; $("fcPartes").hidden = !temPartes;
      $("fcPartes").textContent = ehCar(P) ? "✂ " + nSlides(P) + " SLIDES (JPG)" : "✂ PARTIR PARA O FEED"; $("fcGerarVid").textContent = ehCar(P) ? "🎬 UM VÍDEO POR SLIDE (" + nSlides(P) + ")" : "🎬 GERAR VÍDEO"; };
    $("fcFechar").onclick = function () { $("fcFolha").hidden = true; };
    $("fcFolha").addEventListener("click", function (e) { if (e.target === this) this.hidden = true; });
    $("fcPng").onclick = function () { imagem("png"); }; $("fcJpg").onclick = function () { imagem("jpg"); }; $("fcPdf").onclick = pdf; $("fcPartes").onclick = partes; $("fcCompart").onclick = compartilhar;
    $("fcVivoVer").onclick = function () { $("fcFolha").hidden = true; abrirCartao(); }; $("fcVivoHtml").onclick = baixarCartao; $("fcVivo").onclick = abrirCartao;
    $("fcGerarVid").onclick = video; $("fcVidCancelar").onclick = function () { EXP.parar = true; };
    $("fcVidCompart").onclick = async function () { var fs = EXP.arquivos || (EXP.arquivo ? [EXP.arquivo] : []); if (!fs.length) return; if (navigator.canShare && navigator.canShare({ files: fs })) { try { await navigator.share({ files: fs, title: "Foto colagem" }); return; } catch (e) { if (e && e.name === "AbortError") return; } } fs.forEach(function (f, k) { setTimeout(function () { baixar(f, f.name); }, k * 400); }); };
    if (window.BWCriacoes) BWCriacoes.aoLado("fcPng", { ferramenta: "colagem", tipo: "imagem", arquivo: function () { return blobFinal("image/png"); }, nome: function () { return P.nome; }, projeto: function () { return P.id; } });
    $("fcAbas").addEventListener("click", function (e) { var b = e.target.closest("[data-aba]"); if (b) { var q = b.getAttribute("data-aba"); abrirAba(q === $("fcGrade").getAttribute("data-aba") ? "" : q); } });
    addEventListener("resize", function () { medir(); });
    $("fcPrev").onclick = abrirTela; $("fcVoltar").onclick = fecharTela;
  }
  async function abrirProjetoId(id) {
    var r = await op("projetos", "readonly", function (s) { return s.get(id); }).catch(function () { return null; }); if (!r) return;
    salvarJa(); P = r.projeto; pararNoFim(); CSEL = -1; ISEL = null; HIST = [foto()]; FUT = []; SOM = null;
    if (ehCasa(P.musica)) await carregarCasa(P.musica.id); else if (P.musica && P.musica.id) { var m = await op("fotos", "readonly", function (s) { return s.get(P.musica.id); }).catch(function () { return null; }); if (m) await carregarSom(m.blob); }
    desenharTudo();
  }

  /* ================= INÍCIO ================= */
  async function iniciar() {
    cv = $("fcCv");
    var regs = []; try { regs = await op("fotos", "readonly", function (s) { return s.getAll(); }); } catch (e) { }
    /* 24/12 (dono: "fica na tela sem nada por pelo menos 10 segundos até carregar"): cada foto e vídeo guardado era aberto (decodificado, reduzido) ANTES de a
       tela ser montada. Agora a tela monta na hora e as fotos entram depois — primeiro as que estão na colagem (ver abrirGuardadas). */
    var q = new URLSearchParams(location.search), ult = q.get("p"); if (!ult) try { ult = localStorage.getItem("ui_colagem_ultimo"); } catch (e) { }
    var r = ult ? await op("projetos", "readonly", function (s) { return s.get(ult); }).catch(function () { return null; }) : null;
    var somDepois = null;
    if (r && r.projeto) { P = r.projeto; if (ehCasa(P.musica)) carregarCasa(P.musica.id); else if (P.musica && P.musica.id) { var mr = regs.filter(function (x) { return x.id === P.musica.id; })[0]; if (mr) somDepois = mr.blob; } }
    else { P = novo(); P.fotos = regs.filter(function (x) { return !x.musica; }).map(function (x) { return x.id; }); P.ordem = P.fotos.slice(0, nCels()); }
    var temReg = {}; regs.forEach(function (x) { if (!x.musica) temReg[x.id] = 1; });
    P.fotos = (P.fotos || []).filter(function (f) { return temReg[f]; }); regs.forEach(function (x) { if (!x.musica && P.fotos.indexOf(x.id) < 0) P.fotos.push(x.id); });
    P.anim = Object.assign({ entrada: "montar", mov: "kenburns", ordem: "ordem", ritmo: 0.45, dur: 8, texto: "subir" }, P.anim || {});
    if (q.get("m") && MOD[q.get("m")]) aplicarEm(P, MOD[q.get("m")]);
    HIST = [foto()]; FUT = [];
    if (window.BWColCel) BWColCel.ligar({ aoMedir: medir, aoMudar: function () { $("fcFmts").innerHTML = ""; desenharTudo(); abrirAba($("fcGrade").getAttribute("data-aba") || "mod"); } });
    ligarToque(); ligarLista(); ligarPaineis(); desenharTudo(); abrirAba("mod");
    if (window.BWFerr) {
      if (BWFerr.telaFixa) BWFerr.telaFixa({ wrap: document.querySelector(".wrap"), grade: $("fcGrade"), palco: document.querySelector(".fc-palco"), rola: [],
        painelLer: function () { try { return JSON.parse(localStorage.getItem("ui_colagem_paineis") || "{}"); } catch (e) { return {}; } },
        painelGravar: function (S) { try { localStorage.setItem("ui_colagem_paineis", JSON.stringify(S)); } catch (e) { } }, aoMedir: function () { medir(); ver(); } });
      if (BWFerr.previa) BWFerr.previa({ palco: document.querySelector(".fc-palco"), alvo: cv, canvas: function () { return cv; }, nome: "colagem", zoom: false, aviso: aviso,
        api: { tocar: function () { if (!TOCANDO) tocar(); }, parar: function () { if (TOCANDO) tocar(); }, tocando: function () { return TOCANDO; }, irPara: function (t) { if (TOCANDO) tocar(); TEMPO = t; relogio(); ver(); }, T: function () { return TEMPO; }, total: function () { return tempos(P).dur; }, desfazer: desfazer, refazer: refazer },
        extras: function () { return [{ icone: "🎲", rot: "Outro modelo (surpresa)", fn: function () { $("fcSorte").click(); } }, { icone: "＋", rot: "Novo texto", fn: novoTexto }]; } });
      if (BWFerr.atalhos) BWFerr.atalhos({ "espaco": function () { tocar(); }, "ctrl+z": desfazer, "ctrl+shift+z, ctrl+y": refazer, "ctrl+s": function () { salvarJa(); aviso("✓ Salvo neste aparelho."); }, "ctrl+e, ctrl+m": function () { $("fcBaixar").click(); },
        "delete, backspace": function () { if (ISEL) acaoItem("apagar"); else if (CSEL >= 0) acaoCel("tirar"); }, "ctrl+d": function () { if (ISEL) acaoItem("dup"); }, "escape": function () { if (TELA) return fecharTela(); if (ISEL || CSEL >= 0) { ISEL = null; CSEL = -1; desenharSel(); desenharTextos(); desenharAdesivos(); ver(); } }, "t": novoTexto });
      if (BWFerr.ajuda) BWFerr.ajuda("ATALHOS DA FOTO COLAGEM", [["#", "COLAGEM"], ["Arrastar uma foto até outra", "trocar de lugar"], ["Tocar na foto escolhida e arrastar", "enquadrar"], ["Rodinha / dois dedos", "zoom na foto escolhida"], ["Botão direito / dois toques", "opções"], ["#", "TECLAS"], ["Espaço", "ver a animação"], ["T", "novo texto"], ["Delete", "apagar o escolhido"], ["Ctrl+D", "duplicar texto/ícone"], ["Ctrl+Z / Ctrl+Y", "desfazer / refazer"], ["Ctrl+S", "salvar"], ["Ctrl+E", "baixar"], ["?", "esta lista"]]);
      if (BWFerr.toqueDuplo) try { BWFerr.toqueDuplo({ so: "", alvo: cv }); } catch (e) { }
    }
    if (window.BWLivre) window.__fcAlcas = BWLivre.alcas({
      caixa: function () { if (!ISEL || TOCANDO || !cv.getClientRects().length) return null; var g = (ISEL.k === "t" ? GEO.textos : GEO.ades || [])[ISEL.i]; if (!g) return null; var r = cv.getBoundingClientRect(); return { x: r.left + g.x * r.width, y: r.top + g.y * r.height, w: g.w * r.width, h: g.h * r.height }; },
      giro: function () { if (!ISEL) return 0; var o = (ISEL.k === "t" ? P.textos : P.ades)[ISEL.i]; return o ? o.r || 0 : 0; },
      comecar: function () { var o = (ISEL.k === "t" ? P.textos : P.ades)[ISEL.i]; ALC = o ? { s: o.s, ex: o.ex || 1, ey: o.ey || 1, x: o.x, y: o.y } : null; },
      mudar: function (n, i) { if (!ALC || !ISEL) return; var o = (ISEL.k === "t" ? P.textos : P.ades)[ISEL.i], r = cv.getBoundingClientRect(); if (!o) return;
        if (ISEL.k === "t" || i.shift) { var k = ISEL.k === "t" ? Math.max(i.rw, i.rh) : Math.sqrt(i.rw * i.rh); o.s = lim(ALC.s * k, 0.015, 0.5); if (ISEL.k === "a") { o.ex = ALC.ex; o.ey = ALC.ey; } }
        else { o.ex = lim(ALC.ex * i.rw, 0.01, 6); o.ey = lim(ALC.ey * i.rh, 0.01, 6); }
        o.x = ALC.x + i.dcx / r.width; o.y = ALC.y + i.dcy / r.height; desenharAgora(); },
      fim: function () { ALC = null; desenharTextos(); desenharAdesivos(); mudou(); } });
    if (document.fonts) pronto().then(function () { MINIS = {}; MINI_GER++; desenharModelos(); ver(); }).catch(function () { });
    window.addEventListener("bw-conv-img", function () { ver(); });
    window.__colagem = { abrirTela: abrirTela, fecharTela: fecharTela, tela: function () { return TELA; }, abrirCartao: abrirCartao, htmlCartao: htmlCartao, reagir: reagir, vivo: function () { return { itens: Object.keys(VIVO).length, toques: TOQUES.length }; }, itemEm: itemEm, P: function () { return P; }, render: render, tempos: tempos, MODELOS: MODELOS, LAYOUTS: LAYOUTS, escolherModelo: escolherModelo, trocarLayout: trocarLayout, importar: importar, imagem: imagem, partes: partes, blobFinal: blobFinal, video: video, geo: function () { return GEO; }, sel: function () { return { cel: CSEL, item: ISEL }; }, tocar: tocar, ver: desenharAgora, FOTOS: FOTOS, desfazer: desfazer, refazer: refazer, novoTexto: novoTexto, novoAdesivo: novoAdesivo, mudarSlides: mudarSlides, nSlides: function () { return nSlides(P); }, layDe: function () { return layDe(P); }, usarTrilha: usarTrilha, som: function () { return SOM; }, somDoVideo: somDoVideo, videoSlides: videoSlides, exp: function () { return EXP; } };
    if (ESCOLA) { ESCOLA.aoMudar(function () { MINIS = {}; MINI_GER++; desenharModelos(); desenharAdesivos(); ver(); }); ESCOLA.pronta().then(function () { MINIS = {}; MINI_GER++; desenharModelos(); ver(); }); }
    window.__fcPronto = true;
    abrirGuardadas(regs, somDepois);
  }
  var ABRINDO = 0;
  async function abrirGuardadas(regs, som) {
    var fotos = regs.filter(function (x) { return !x.musica; }); if (!fotos.length && !som) { window.__fcFotos = true; return; }
    var na = {}; (P.ordem || []).forEach(function (f, i) { if (f && na[f] == null) na[f] = i; });
    fotos.sort(function (a, b) { return (na[a.id] == null ? 1e6 : na[a.id]) - (na[b.id] == null ? 1e6 : na[b.id]); });
    ABRINDO = fotos.length; var t = 0;
    for (var i = 0; i < fotos.length; i++) {
      try { if (!FOTOS[fotos[i].id]) await abrirReg(fotos[i]); } catch (e) { }
      ABRINDO = fotos.length - i - 1;
      if (na[fotos[i].id] != null || performance.now() - t > 900 || !ABRINDO) { t = performance.now(); try { ver(); desenharFotos(); } catch (e) { } }
      await new Promise(function (ok) { setTimeout(ok, 0); });   /* deixa a tela respirar entre uma foto e outra */
    }
    P.fotos = (P.fotos || []).filter(function (f) { return FOTOS[f]; });
    if (fotos.length) { MINIS = {}; MINI_GER++; try { desenharModelos(); desenharFotos(); ver(); } catch (e) { } }
    if (som) try { await carregarSom(som); } catch (e) { }
    window.__fcFotos = true;
  }
  var ALC = null;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () { });
})();
