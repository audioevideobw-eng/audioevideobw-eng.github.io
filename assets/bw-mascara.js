/* BW MÁSCARA COM IA (21/11/2026) — acha a PESSOA em cada quadro de um take, NO APARELHO, para pôr texto/logo ATRÁS dela,
   desfocar ou trocar o fundo e acender um contorno de luz. Modelo: MediaPipe Selfie Multiclass (Google, Apache-2.0), o mesmo do editor de fotos.
   Nada sai do aparelho: o vídeo não é enviado; só o MODELO (~16 MB) e a biblioteca do MediaPipe são baixados uma vez, como no editor de fotos.
   As máscaras ficam no IndexedDB deste aparelho (bw_mascaras). A máscara é refeita em CADA quadro analisado, então ela "segue" a pessoa sozinha.
   Uso: BWMascara.analisar(midia, {fps, aoAndar}) · BWMascara.tem(mid) · BWMascara.mascara(mid, tempoNaMidia) → canvas (branco = pessoa)
        BWMascara.compor(fonte, fw, fh, mascara, ia, soPessoa) → canvas · BWMascara.carregar(mids) · BWMascara.cancelar() */
(function () {
  "use strict";
  var MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
  var MODELO = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite";
  /* 22/12 RECORTE SEM AURÉOLA: antes a máscara era "é pessoa / não é" em 192 pontos; agora é a CONFIANÇA do modelo (borda suave de verdade) em 512, com
     curva que tira o véu do fundo, sem pontinhos soltos, suavizada no tempo onde nada se mexe. Guardada comprimida (RLE). Máscara antiga continua valendo. */
  var LADO = 512, MK = {}, SEG = null, BASE = null, CANCELAR = false, DB = null, CACHE = {}, TMP = {};
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function tela(nome, w, h) { var c = TMP[nome]; if (!c) c = TMP[nome] = document.createElement("canvas"); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
  function db() { return new Promise(function (ok) { if (DB) return ok(DB); try { var r = indexedDB.open("bw_mascaras", 1); r.onupgradeneeded = function () { r.result.createObjectStore("m", {keyPath: "mid"}); }; r.onsuccess = function () { DB = r.result; ok(DB); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } }); }
  function guardar(mid, o) { return db().then(function (d) { if (!d) return; return new Promise(function (ok) { var t = d.transaction("m", "readwrite"); t.objectStore("m").put({mid: mid, fps: o.fps, w: o.w, h: o.h, n: o.q.length, rle: 1, q: o.q}); t.oncomplete = ok; t.onerror = ok; t.onabort = ok; }); }); }
  /* RLE: 0 e 255 em corridas (byte 0/255 + tamanho em 2 bytes); valores do meio (a borda) vão soltos */
  var RB = new Uint8Array(4 * 512 * 512);
  function apertar(a) { var n = 0, i = 0, L = a.length; while (i < L) { var v = a[i]; if (v === 0 || v === 255) { var j = i + 1; while (j < L && a[j] === v && j - i < 65535) j++; var k = j - i; RB[n++] = v; RB[n++] = k & 255; RB[n++] = k >> 8; i = j; } else { RB[n++] = v; i++; } } return RB.slice(0, n); }
  function soltar(z, tam) { var o = new Uint8Array(tam), n = 0, i = 0; while (i < z.length) { var v = z[i++]; if (v === 0 || v === 255) { var k = z[i] | z[i + 1] << 8; i += 2; if (v) o.fill(255, n, n + k); n += k; } else o[n++] = v; } return o; }
  /* ---- o segmentador: na PLACA (várias vezes mais rápido) no PC e no Android; no iPhone/Safari fica no processador, porque lá a placa troca as categorias.
     Trava de segurança: no 1º quadro a placa é comparada com o processador; se discordarem, vale o processador. ---- */
  var APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) || (/Safari\//.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent)), ONDE = "";
  function criar(b, onde) { return b.v.ImageSegmenter.createFromOptions(b.fs, {baseOptions: {modelAssetPath: MODELO, delegate: onde}, runningMode: "IMAGE", outputCategoryMask: false, outputConfidenceMasks: true}); }
  function segmentador(prova) {
    if (window.__BWMascaraTeste) return Promise.resolve({teste: true});
    if (SEG) return Promise.resolve(SEG);
    if (!BASE) BASE = import(MP + "/vision_bundle.mjs").then(function (v) { return v.FilesetResolver.forVisionTasks(MP + "/wasm").then(function (fs) { return {v: v, fs: fs}; }); }).catch(function (e) { BASE = null; throw e; });
    return BASE.then(async function (b) {
      if (!APPLE && prova) { var gp = null, cp = null; try { gp = await criar(b, "GPU"); var x = confianca(gp, prova); cp = await criar(b, "CPU"); var y = confianca(cp, prova), dif = 0; for (var i = 0; i < x.d.length; i += 7) dif += Math.abs(x.d[i] - y.d[i]); dif /= x.d.length / 7;
          if (dif < 0.06) { cp.close(); ONDE = "placa"; return (SEG = gp); } gp.close(); ONDE = "processador"; return (SEG = cp); } catch (e) { try { gp && gp.close(); } catch (z) {} if (cp) { ONDE = "processador"; return (SEG = cp); } } }
      ONDE = "processador"; return (SEG = await criar(b, "CPU")); });
  }
  function confianca(seg, src) { var r = seg.segment(src), m = r.confidenceMasks, f = m[0], o = {w: f.width, h: f.height, d: f.getAsFloat32Array().slice(0)}; m.forEach(function (z) { z.close && z.close(); }); return o; }   /* máscara 0 = quanto é FUNDO */
  /* curva: abaixo de 0,42 é fundo, acima de 0,92 é pessoa — o véu do fundo (2–10%) some e a borda entra um tiquinho na pessoa */
  var CURVA = (function () { var t = new Uint8Array(1001); for (var i = 0; i <= 1000; i++) { var k = Math.max(0, Math.min(1, (i / 1000 - 0.42) / 0.5)); t[i] = Math.round(255 * k * k * (3 - 2 * k)); } return t; })();
  /* pontinhos soltos: pedaço menor que 2% do maior some; buraquinho desse tamanho dentro da pessoa fecha */
  var ROT = null, FILAP = null;
  function limparSoltos(a, w, h) { var L = w * h; if (!ROT || ROT.length < L) { ROT = new Int32Array(L); FILAP = new Int32Array(L); }
    for (var fase = 0; fase < 2; fase++) { ROT.fill(0, 0, L); var tams = [0], maior = 0, borda = [0];
      for (var i = 0; i < L; i++) { if (ROT[i] || (fase ? a[i] >= 128 : a[i] < 128)) continue; var id = tams.length, ini = 0, fim = 0, toca = 0; FILAP[fim++] = i; ROT[i] = id;
        while (ini < fim) { var p = FILAP[ini++], x = p % w; if (x === 0 || x === w - 1 || p < w || p >= L - w) toca = 1;
          for (var q = 0; q < 4; q++) { var n = q === 0 ? (x > 0 ? p - 1 : -1) : q === 1 ? (x < w - 1 ? p + 1 : -1) : q === 2 ? p - w : p + w; if (n < 0 || n >= L || ROT[n] || (fase ? a[n] >= 128 : a[n] < 128)) continue; ROT[n] = id; FILAP[fim++] = n; } }
        tams.push(fim); borda.push(toca); if (!fase && fim > maior) maior = fim; }
      if (!fase) { limparSoltos.maior = maior; for (var j = 0; j < L; j++) if (ROT[j] ? tams[ROT[j]] < maior * 0.02 : a[j] && !perto(ROT, j, w, L, tams, maior * 0.02)) a[j] = 0; }
      else for (var k = 0; k < L; k++) if (ROT[k] && !borda[ROT[k]] && tams[ROT[k]] < limparSoltos.maior * 0.004) a[k] = 255; }
    return a; }
  /* borda suave (valor < metade) só fica se houver pessoa de verdade a até 6 pontos */
  function perto(R, j, w, L, tams, min) { for (var d = 1; d <= 6; d++) { var v = [j - d, j + d, j - d * w, j + d * w]; for (var i = 0; i < 4; i++) { var n = v[i]; if (n >= 0 && n < L && R[n] && tams[R[n]] >= min) return true; } } return false; }
  /* no tempo: onde a máscara quase não mudou, mistura com a anterior (a borda para de tremer); onde a pessoa andou, vale a nova */
  function noTempo(a, ant) { if (!ant) return a; for (var i = 0; i < a.length; i++) { var d = a[i] - ant[i]; if (d && d < 70 && d > -70) { var v = ant[i] + d * 0.5; a[i] = v > 249 ? 255 : v < 6 ? 0 : v; } } return a; }
  /* uma imagem (canvas) → máscara da pessoa (0 fundo, 255 pessoa) */
  function umaMascara(seg, src, w, h) {
    var out = new Uint8Array(w * h), i;
    if (seg.teste) { var r0 = window.__BWMascaraTeste(src), c = tela("m1", r0.w, r0.h), x = c.getContext("2d", {willReadFrequently: true}), im = x.createImageData(r0.w, r0.h);
      for (i = 0; i < r0.dados.length; i++) im.data[i * 4 + 3] = r0.dados[i]; x.putImageData(im, 0, 0);
      var o = tela("m2", w, h), ox = o.getContext("2d", {willReadFrequently: true}); ox.clearRect(0, 0, w, h); ox.drawImage(c, 0, 0, w, h); var d = ox.getImageData(0, 0, w, h).data; for (i = 0; i < out.length; i++) out[i] = d[i * 4 + 3]; return out; }
    var f = confianca(seg, src), k;
    if (f.w === w && f.h === h) for (i = 0; i < out.length; i++) { k = 1 - f.d[i]; out[i] = CURVA[k <= 0 ? 0 : k >= 1 ? 1000 : Math.round(k * 1000)]; }
    else for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { k = 1 - f.d[Math.min(f.h - 1, Math.floor(yy * f.h / h)) * f.w + Math.min(f.w - 1, Math.floor(xx * f.w / w))]; out[yy * w + xx] = CURVA[k <= 0 ? 0 : k >= 1 ? 1000 : Math.round(k * 1000)]; }
    return limparSoltos(out, w, h);
  }
  function medidas(fw, fh) { var k = Math.min(1, LADO / Math.max(fw, fh)); return [Math.max(8, Math.round(fw * k)), Math.max(8, Math.round(fh * k))]; }
  function quadro(fonte, fw, fh) { var md = medidas(fw, fh), c = tela("q", md[0], md[1]), qx = c.getContext("2d"); qx.imageSmoothingQuality = "high"; qx.drawImage(fonte, 0, 0, c.width, c.height); return c; }
  function esperar(el, ev, ms) { return new Promise(function (ok) { var feito = false, f = function () { if (feito) return; feito = true; el.removeEventListener(ev, f); ok(); }; el.addEventListener(ev, f); setTimeout(f, ms); }); }
  /* ---- ANALISAR um take inteiro: para vídeo, um quadro a cada 1/fps segundos ---- */
  async function analisar(m, o) {
    o = o || {}; CANCELAR = false; var seg, aoAndar = o.aoAndar || function () {};
    if (m.tipo === "imagem") {
      var img = m.img || await new Promise(function (ok, erro) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = erro; i.src = m.url; });
      var md = medidas(img.naturalWidth, img.naturalHeight), q0 = quadro(img, img.naturalWidth, img.naturalHeight);
      seg = await segmentador(q0); var r = {fps: 0, w: md[0], h: md[1], q: [apertar(umaMascara(seg, q0, md[0], md[1]))]}; MK[m.id] = r; CACHE = {}; await guardar(m.id, r); aoAndar(1); return r;
    }
    var v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.crossOrigin = "anonymous"; v.src = m.url;
    await esperar(v, "loadeddata", 15000); if (!v.videoWidth) throw new Error("não consegui abrir o vídeo");
    seg = await segmentador(quadro(v, v.videoWidth, v.videoHeight));
    var dur = m.dur || v.duration || 1, corre = ONDE === "placa" && !!v.requestVideoFrameCallback && !document.hidden && !seg.teste;
    var fps = o.fps || (corre ? (dur > 180 ? 10 : dur > 60 ? 15 : 30) : dur > 90 ? 6 : dur > 30 ? 8 : 12), mm = medidas(v.videoWidth, v.videoHeight), n = Math.max(1, Math.ceil(dur * fps)), q = new Array(n), i, ant = null, antI = -9;
    var fazer = function (i) { var a = umaMascara(seg, quadro(v, v.videoWidth, v.videoHeight), mm[0], mm[1]); if (i - antI <= 2) a = noTempo(a, ant); ant = a; antI = i; q[i] = apertar(a); };
    try {
      /* 1ª passada (com a placa): o vídeo TOCA mudo e cada quadro é analisado na passagem — muito mais rápido que pular de ponto em ponto, e pega todos os quadros */
      if (corre) await new Promise(function (ok, erro) { var ultimo = performance.now(), fim = false, acabou = function (e) { if (fim) return; fim = true; clearInterval(vigia); v.pause(); e ? erro(e) : ok(); };
        var vigia = setInterval(function () { if (CANCELAR) acabou(new Error("cancelado")); else if (v.ended || v.currentTime >= dur - 0.01 || document.hidden || performance.now() - ultimo > 2500) acabou(); }, 200);
        var um = function (agora, md) { if (fim) return; ultimo = performance.now(); var k = Math.round(md.mediaTime * fps); if (k < n && !q[k]) { try { fazer(k); } catch (e) { return acabou(e); } } aoAndar(Math.min(0.99, md.mediaTime / dur)); if (k >= n - 1) return acabou(); v.requestVideoFrameCallback(um); };
        v.requestVideoFrameCallback(um); v.currentTime = 0; v.play().catch(function () { acabou(); }); });
      /* aparelho que só deu conta de parte dos quadros: metade da taxa, para não passar horas completando */
      var tem = function () { return q.filter(Boolean).length; };
      if (corre) while (fps > 10 && tem() < n * 0.6) { fps /= 2; var n2 = Math.max(1, Math.ceil(dur * fps)), q2 = new Array(n2); for (i = 0; i < n; i++) { var i2 = Math.min(n2 - 1, i >> 1); if (q[i] && !q2[i2]) q2[i2] = q[i]; } q = q2; n = n2; }
      /* 2ª passada: o que faltou, ponto a ponto. Falha de UM quadro (vídeo de 25 numa grade de 30) repete o vizinho */
      antI = -9; for (i = 0; i < n; i++) {
        if (CANCELAR) throw new Error("cancelado"); if (q[i]) continue; if (corre && (q[i - 1] && (q[i + 1] || i === n - 1))) { q[i] = q[i - 1]; continue; }
        var t = Math.min(dur - 0.02, i / fps); if (Math.abs(v.currentTime - t) > 0.001) { v.currentTime = t; await esperar(v, "seeked", 4000); }
        fazer(i); aoAndar((i + 1) / n);
        if (i % 4 === 3) await new Promise(function (ok) { setTimeout(ok, 0); });   /* deixa a tela respirar */
      }
    } finally { v.pause(); v.removeAttribute("src"); v.load(); }
    var res = {fps: fps, w: mm[0], h: mm[1], q: q}; MK[m.id] = res; CACHE = {}; await guardar(m.id, res); return res;
  }
  /* carrega do aparelho as máscaras já feitas (ao abrir o editor) */
  function carregar(mids) {
    return db().then(function (d) { if (!d) return; return Promise.all((mids || []).map(function (mid) { return new Promise(function (ok) {
      var q = d.transaction("m").objectStore("m").get(mid); q.onsuccess = function () { var r = q.result; if (r && r.rle) MK[mid] = {fps: r.fps, w: r.w, h: r.h, q: r.q}; else if (r && r.dados) { var tam = r.w * r.h, arr = []; for (var i = 0; i < r.n; i++) arr.push(r.dados.subarray(i * tam, (i + 1) * tam)); MK[mid] = {fps: r.fps, w: r.w, h: r.h, q: arr, velha: 1}; } ok(); }; q.onerror = function () { ok(); }; }); })); });
  }
  function apagar(mid) { delete MK[mid]; CACHE = {}; return db().then(function (d) { if (d) d.transaction("m", "readwrite").objectStore("m").delete(mid); }); }
  /* máscara do tempo pedido (o quadro analisado mais perto) como canvas — guardado para não refazer a cada desenho */
  function mascara(mid, tm) {
    var r = MK[mid]; if (!r || !r.q.length) return null; var i = r.fps ? lim(Math.round(tm * r.fps), 0, r.q.length - 1) : 0, ch = mid + "|" + i;
    if (CACHE[ch]) return CACHE[ch];
    var ks = Object.keys(CACHE); if (ks.length > 12) CACHE = {};
    var c = document.createElement("canvas"); c.width = r.w; c.height = r.h; var x = c.getContext("2d"), im = x.createImageData(r.w, r.h), a = r.velha ? r.q[i] : soltar(r.q[i], r.w * r.h);
    for (var k = 0; k < a.length; k++) { im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = 255; im.data[k * 4 + 3] = a[k]; }
    x.putImageData(im, 0, 0); CACHE[ch] = c; return c;
  }
  function desfocado(c, w, h, raio, min) { var k = Math.max(min || 2, raio), p = tela("df", Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k))), px = p.getContext("2d"); px.imageSmoothingQuality = "high"; px.clearRect(0, 0, p.width, p.height); px.drawImage(c, 0, 0, p.width, p.height); return p; }
  /* COMPOR: ia = {fundo: ""|desfoque|pb|escuro|claro|cor|sem, fundoCor, suave(0–100), contorno, contornoCor}
     soPessoa = true → só a pessoa recortada (é o que vai por CIMA dos textos "atrás da pessoa"), com o contorno de luz se pedido */
  function compor(fonte, fw, fh, mk, ia, soPessoa, max) {
    ia = ia || {}; var k = Math.min(1, Math.max(1280, max || 0) / Math.max(fw, fh)), w = Math.max(2, Math.round(fw * k)), h = Math.max(2, Math.round(fh * k));
    var suave = lim(ia.suave == null || ia.suave === "" ? 30 : +ia.suave || 0, 0, 100), mc = tela("mc", w, h), mx = mc.getContext("2d");
    mx.clearRect(0, 0, w, h); mx.imageSmoothingEnabled = true; mx.imageSmoothingQuality = "high";
    if (suave > 0) { var b = (mk.width > 200 || mk.height > 200) ? desfocado(mk, mk.width, mk.height, 1 + suave * suave / 900, 1) : desfocado(mk, mk.width, mk.height, 1 + suave / 25); mx.drawImage(b, 0, 0, w, h); } else mx.drawImage(mk, 0, 0, w, h);
    var pe = tela("pe" + (soPessoa ? "1" : "0"), w, h), px = pe.getContext("2d"); px.globalCompositeOperation = "source-over"; px.clearRect(0, 0, w, h); px.drawImage(fonte, 0, 0, w, h); px.globalCompositeOperation = "destination-in"; px.drawImage(mc, 0, 0); px.globalCompositeOperation = "source-over";
    var o = tela("o" + (soPessoa ? "1" : "0"), w, h), ox = o.getContext("2d"); ox.globalCompositeOperation = "source-over"; ox.clearRect(0, 0, w, h);
    if (soPessoa) {
      if (ia.contorno) { ox.save(); ox.shadowColor = ia.contornoCor || "#7C5CFF"; ox.shadowBlur = Math.max(6, w / 45); for (var r = 0; r < 3; r++) ox.drawImage(mc, 0, 0); ox.restore();
        ox.globalCompositeOperation = "source-in"; ox.fillStyle = ia.contornoCor || "#7C5CFF"; ox.fillRect(0, 0, w, h); ox.globalCompositeOperation = "source-over"; }
      ox.drawImage(pe, 0, 0); return o;
    }
    var f = ia.fundo || "";
    if (f === "sem") { ox.drawImage(pe, 0, 0); return o; }
    if (f === "cor") { ox.fillStyle = ia.fundoCor || "#111318"; ox.fillRect(0, 0, w, h); }
    else if (f === "desfoque") { var bb = desfocado(fonte, w, h, 14); ox.imageSmoothingQuality = "high"; ox.drawImage(bb, 0, 0, w, h); }
    else { ox.drawImage(fonte, 0, 0, w, h);
      if (f === "pb") { ox.globalCompositeOperation = "saturation"; ox.fillStyle = "#808080"; ox.fillRect(0, 0, w, h); ox.globalCompositeOperation = "source-over"; }
      else if (f === "escuro") { ox.fillStyle = "rgba(0,0,0,.55)"; ox.fillRect(0, 0, w, h); }
      else if (f === "claro") { ox.fillStyle = "rgba(255,255,255,.45)"; ox.fillRect(0, 0, w, h); } }
    ox.drawImage(pe, 0, 0); return o;
  }
  window.BWMascara = {analisar: analisar, carregar: carregar, apagar: apagar, mascara: mascara, compor: compor, tem: function (mid) { return !!(MK[mid] && MK[mid].q.length); },
    info: function (mid) { var r = MK[mid]; return r ? {fps: r.fps, quadros: r.q.length, w: r.w, h: r.h, velha: !!r.velha} : null; }, onde: function () { return ONDE; }, cancelar: function () { CANCELAR = true; }};
})();
