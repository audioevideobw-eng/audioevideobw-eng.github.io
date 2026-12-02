/* Brightway — MOTOR DE VÍDEO fora da tela (Worker). 01/12/2026.
   Lê o índice do MP4/MOV, guarda os quadros-chave e decodifica pela placa (WebCodecs) SEM ocupar a página.
   A página pede "quero ver o tempo t" e recebe quadros prontos (ImageBitmap), já no tamanho da prévia.
   Nada sai do aparelho: o arquivo é lido em pedaços, do próprio aparelho. */
"use strict";
var M = {};   /* mídias abertas: id → estado */
var ST = {ler: 0, conv: 0, pul: 0, dec: 0, ent: 0, rein: 0, mot: {}, ex: []};   /* 02/12: onde o tempo vai (ms lendo o arquivo, ms convertendo quadros) e quantos quadros foram decodificados, pulados e entregues */

function u16(b, o) { return (b[o] << 8) | b[o + 1]; }
function u32(b, o) { return ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3]; }
function i32(b, o) { return u32(b, o) | 0; }
function u64(b, o) { return u32(b, o) * 4294967296 + u32(b, o + 4); }
function t4(b, o) { return String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]); }
function filhos(b, ini, fim) { var r = []; for (var o = ini; o + 8 <= fim;) { var t = u32(b, o), n = t4(b, o + 4), h = 8; if (t === 1) { t = u64(b, o + 8); h = 16; } else if (t === 0) t = fim - o; if (t < h || o + t > fim) break; r.push({t: n, ini: o + h, fim: o + t}); o += t; } return r; }
function acha(b, cx, nome) { if (!cx) return null; var f = filhos(b, cx.ini, cx.fim); for (var i = 0; i < f.length; i++) if (f[i].t === nome) return f[i]; return null; }
function hex2(x) { return (x < 16 ? "0" : "") + x.toString(16); }
function inv32(v) { var r = 0; for (var i = 0; i < 32; i++) { r = (r << 1) | (v & 1); v >>>= 1; } return r >>> 0; }
function codecHevc(pref, c) { var esp = c[1] >> 6, tier = (c[1] >> 5) & 1, perf = c[1] & 31, comp = inv32(u32(c, 2)), niv = c[12], rest = [];
  for (var i = 0; i < 6; i++) rest.push(c[6 + i]); while (rest.length && !rest[rest.length - 1]) rest.pop();
  return pref + "." + (esp ? String.fromCharCode(64 + esp) : "") + perf + "." + comp.toString(16) + "." + (tier ? "H" : "L") + niv + rest.map(function (x) { return "." + x.toString(16).toUpperCase(); }).join(""); }

/* acha o moov sem ler o arquivo inteiro: anda pelas caixas de cima */
async function lerMoov(blob) {
  var pos = 0, tam = blob.size;
  while (pos + 8 <= tam) {
    var cab = new Uint8Array(await blob.slice(pos, pos + 16).arrayBuffer()), t = u32(cab, 0), n = t4(cab, 4), h = 8;
    if (t === 1) { t = u64(cab, 8); h = 16; } else if (t === 0) t = tam - pos;
    if (t < h) return null;
    if (n === "moov") { if (t > 300e6) return null; var b = new Uint8Array(await blob.slice(pos, pos + t).arrayBuffer()); return {b: b, raiz: {ini: h, fim: b.length}}; }
    pos += t;
  }
  return null;
}
async function indice(blob) {
  var mv = await lerMoov(blob); if (!mv) return {ok: false, motivo: "sem índice (moov)"};
  var b = mv.b, r = {ok: false}, traks = filhos(b, mv.raiz.ini, mv.raiz.fim).filter(function (x) { return x.t === "trak"; });
  for (var q = 0; q < traks.length && !r.ok; q++) {
    var tk = traks[q], mdia = acha(b, tk, "mdia"), hdlr = acha(b, mdia, "hdlr"); if (!hdlr || t4(b, hdlr.ini + 8) !== "vide") continue;
    var stbl = acha(b, acha(b, mdia, "minf"), "stbl"), stsd = acha(b, stbl, "stsd"); if (!stsd) continue;
    var e0 = stsd.ini + 8, fmt = t4(b, e0 + 4), sub = filhos(b, e0 + 86, e0 + u32(b, e0)), mdhd = acha(b, mdia, "mdhd"), esc = mdhd ? (b[mdhd.ini] === 1 ? u32(b, mdhd.ini + 20) : u32(b, mdhd.ini + 12)) : 600;
    var tkhd = acha(b, tk, "tkhd"), rot = 0; if (tkhd) { var m = tkhd.ini + (b[tkhd.ini] === 1 ? 52 : 40); rot = ((Math.round(Math.atan2(i32(b, m + 4), i32(b, m)) * 180 / Math.PI) % 360) + 360) % 360; rot = Math.round(rot / 90) * 90 % 360; }
    r.w = u16(b, e0 + 32); r.h = u16(b, e0 + 34); r.rot = rot; r.fmt = fmt;
    sub.forEach(function (x) { if (x.t === "avcC" || x.t === "hvcC" || x.t === "av1C" || x.t === "vpcC") { r.cfg = b.slice(x.ini, x.fim); r.cfgTipo = x.t; } });
    if (r.cfgTipo === "avcC") r.codec = "avc1." + hex2(r.cfg[1]) + hex2(r.cfg[2]) + hex2(r.cfg[3]);
    else if (r.cfgTipo === "hvcC") r.codec = codecHevc(fmt === "hev1" || fmt === "dvhe" ? "hev1" : "hvc1", r.cfg);
    else if (fmt === "vp09") { r.codec = "vp09.00.10.08"; r.cfg = null; }
    else if (fmt === "av01") { r.codec = "av01.0.08M.08"; r.cfg = null; }
    else { r.motivo = "formato " + fmt; continue; }
    var stts = acha(b, stbl, "stts"), ctts = acha(b, stbl, "ctts"), stss = acha(b, stbl, "stss"), stsz = acha(b, stbl, "stsz"), stsc = acha(b, stbl, "stsc"), stco = acha(b, stbl, "stco") || acha(b, stbl, "co64");
    if (!stts || !stsz || !stsc || !stco) { r.motivo = "índice incompleto"; continue; }
    var n = u32(b, stsz.ini + 8), fixo = u32(b, stsz.ini + 4), dts = new Float64Array(n), pts = new Float64Array(n), tam = new Uint32Array(n), pos = new Float64Array(n), chave = new Uint8Array(n), d = 0, k = 0, ult = 1;
    for (var i = 0, ns = u32(b, stts.ini + 4); i < ns; i++) { var c = u32(b, stts.ini + 8 + 8 * i); ult = u32(b, stts.ini + 12 + 8 * i); for (var j = 0; j < c && k < n; j++, k++) { dts[k] = d; d += ult; } }
    for (; k < n; k++) { dts[k] = d; d += ult; }
    for (k = 0; k < n; k++) { pts[k] = dts[k]; tam[k] = fixo || u32(b, stsz.ini + 12 + 4 * k); chave[k] = stss ? 0 : 1; }
    if (ctts) { k = 0; for (var i2 = 0, n2 = u32(b, ctts.ini + 4); i2 < n2; i2++) { var c2 = u32(b, ctts.ini + 8 + 8 * i2), off = i32(b, ctts.ini + 12 + 8 * i2); for (var j2 = 0; j2 < c2 && k < n; j2++, k++) pts[k] = dts[k] + off; } }
    if (stss) for (var s = 0, nk = u32(b, stss.ini + 4); s < nk; s++) { var kq = u32(b, stss.ini + 8 + 4 * s) - 1; if (kq < n) chave[kq] = 1; }
    var co64 = stco.t === "co64", nCh = u32(b, stco.ini + 4), nSc = u32(b, stsc.ini + 4), regras = [];
    for (var x = 0; x < nSc; x++) regras.push([u32(b, stsc.ini + 8 + 12 * x), u32(b, stsc.ini + 12 + 12 * x)]);
    k = 0; for (var ch = 0, ri = 0; ch < nCh && k < n; ch++) { while (ri + 1 < regras.length && ch + 1 >= regras[ri + 1][0]) ri++; var p0 = co64 ? u64(b, stco.ini + 8 + 8 * ch) : u32(b, stco.ini + 8 + 4 * ch); for (var y = 0; y < regras[ri][1] && k < n; y++, k++) { pos[k] = p0; p0 += tam[k]; } }
    var nOk = k, edts = acha(b, tk, "edts"), elst = edts && acha(b, edts, "elst"), mt = 0; if (elst && u32(b, elst.ini + 4) > 0) { mt = b[elst.ini] === 1 ? u64(b, elst.ini + 16) : i32(b, elst.ini + 12); if (mt < 0) mt = 0; }
    var pmin = Infinity; for (k = 0; k < nOk; k++) { pts[k] -= mt; if (pts[k] < pmin) pmin = pts[k]; } if (pmin < 0) for (k = 0; k < nOk; k++) pts[k] -= pmin;
    if (!nOk) { r.motivo = "sem quadros"; continue; }
    if (!chave[0]) chave[0] = 1;
    /* tempos em microssegundos (o WebCodecs trabalha assim) e a ordem de apresentação */
    var us = new Float64Array(nOk); for (k = 0; k < nOk; k++) us[k] = Math.round(pts[k] / esc * 1e6);
    var ordem = new Uint32Array(nOk); for (k = 0; k < nOk; k++) ordem[k] = k; ordem = Array.prototype.slice.call(ordem).sort(function (a, c3) { return us[a] - us[c3]; });
    var nChaves = 0; for (k = 0; k < nOk; k++) nChaves += chave[k];
    var pord = new Uint32Array(nOk); for (k = 0; k < nOk; k++) pord[ordem[k]] = k;
    r.pord = pord; r.ok = true; r.n = nOk; r.us = us; r.tam = tam; r.pos = pos; r.chave = chave; r.ordem = ordem; r.dur = d / esc; r.fps = nOk / (d / esc || 1); r.durQ = d / esc / nOk * 1e6; r.nChaves = nChaves;
  }
  if (!r.ok && !r.motivo) r.motivo = "sem faixa de vídeo";
  return r;
}

function diz(o, tr) { self.postMessage(o, tr || []); }

async function abrir(id, blob, max, lote) {
  if (typeof VideoDecoder === "undefined") return diz({a: "aberto", id: id, ok: false, motivo: "sem WebCodecs"});
  var ix; try { ix = await indice(blob); } catch (e) { return diz({a: "aberto", id: id, ok: false, motivo: "índice: " + (e && e.message || e)}); }
  if (!ix.ok) return diz({a: "aberto", id: id, ok: false, motivo: ix.motivo});
  var cfg = {codec: ix.codec, codedWidth: ix.w, codedHeight: ix.h, hardwareAcceleration: "prefer-hardware", optimizeForLatency: !lote};   /* render (lote): o decodificador pode trabalhar adiantado */ if (ix.cfg) cfg.description = ix.cfg;
  var sup = null; try { sup = await VideoDecoder.isConfigSupported(cfg); } catch (e) {}
  if (!sup || !sup.supported) { delete cfg.hardwareAcceleration; try { sup = await VideoDecoder.isConfigSupported(cfg); } catch (e) { sup = null; } }
  if (!sup || !sup.supported) return diz({a: "aberto", id: id, ok: false, motivo: "este aparelho não decodifica " + ix.codec});
  var deitado = ix.rot === 90 || ix.rot === 270;
  M[id] = {id: id, blob: blob, ix: ix, cfg: cfg, dec: null, prox: -1, alvoUs: -1, ateUs: -1, fedUs: -1, folga: 6, seq: 0, max: max || 1280, pend: 0, bomba: false, ger: 0, erros: 0, mandouChave: -1, ultimoMandado: -1, env: 0, envTs: [], lote: !!lote, vfOk: lote === 2};
  diz({a: "aberto", id: id, ok: true, w: deitado ? ix.h : ix.w, h: deitado ? ix.w : ix.h, dur: ix.dur, fps: ix.fps, n: ix.n, chaves: ix.nChaves, codec: ix.codec, fimTs: ix.us[ix.ordem[ix.ordem.length - 1]] / 1e6});
}

/* posição (na ordem de apresentação) do quadro que vale no tempo t */
function quadroEm(ix, us) { var o = ix.ordem, a = 0, b = o.length - 1; while (a < b) { var m = (a + b + 1) >> 1; if (ix.us[o[m]] <= us) a = m; else b = m - 1; } return a; }
function chaveAntes(ix, k) { while (k > 0 && !ix.chave[k]) k--; return k; }

var OC = null;
/* o quadro q é usado pela grade do render? (é o último quadro antes de algum ponto da grade) */
function naGrade(m, q) { var ix = m.ix, p = ix.pord[q], prx = p + 1 < ix.ordem.length ? ix.us[ix.ordem[p + 1]] : ix.us[q] + ix.durQ; return grUsa(m, ix.us[q], prx); }
/* H.264: todas as fatias do quadro com nal_ref_idc = 0 → nenhum outro quadro depende dele */
function semRef(ix, d) { if (ix.cfgTipo !== "avcC" || !ix.cfg) return false; var ls = (ix.cfg[4] & 3) + 1, o = 0, viu = false;
  while (o + ls < d.length) { var l = 0; for (var i = 0; i < ls; i++) l = l * 256 + d[o + i]; o += ls; if (l <= 0 || o + l > d.length) return false; var h = d[o], t = h & 31; if (t >= 1 && t <= 5) { if (h & 0x60) return false; viu = true; } o += l; }
  return viu; }
/* 02/12: grade do render — tempos da saída no relógio do arquivo (t0 + k·passo). Devolve o 1º ponto da grade ≥ us */
function grPonto(m, us) { var g = m.grade; return g.t0 + Math.ceil((us - g.t0) / g.passo - 0.02) * g.passo; }   /* folga de 2% do passo: o tempo do quadro vem arredondado (1/60 s = 16666,67 µs) */
function grUsa(m, us, prx) { return grPonto(m, us) < prx - m.grade.passo * 0.02; }   /* este quadro (que vale de us até prx) cai em algum ponto da grade? */
async function entregar(m, frame, ger) {
  var ix = m.ix, ts = frame.timestamp, bmp = null;
  try {
    if (ger !== m.ger || ts < m.alvoUs - ix.durQ * 0.6 && !(m.rapido && m.mandouChave !== m.ger)) { frame.close(); m.pend--; return; }
    /* 02/12: no render, o que já foi decodificado além do pedido é ENTREGUE (antes era jogado fora; quando o decodificador andava mais rápido que os
       pedidos ficava um buraco, a página esperava 0,7 s e o decodificador recomeçava do quadro-chave) */
    if (ts > m.ateUs + ix.durQ * (m.lote || m.corre ? m.folga + 2 : 1)) { frame.close(); m.pend--; return; }   /* 02/12: tocando (pedido de vários quadros) vale o mesmo — o que foi decodificado além do pedido é entregue, senão fica um buraco e o decodificador recomeça a cada 0,3 s */
    if (m.grade && !(m.rapido && m.mandouChave !== m.ger)) { var px0 = quadroEm(ix, ts), prx0 = px0 + 1 < ix.ordem.length ? ix.us[ix.ordem[px0 + 1]] : ts + ix.durQ;
      if (!grUsa(m, ts, prx0)) { frame.close(); m.pend--; m.ultimoMandado = ts; return; } }   /* 02/12 (comparação com o Filmora): no render só converte o quadro que a saída usa (60p → 30p = metade do trabalho) */
    var tc0 = performance.now();
    var fw = frame.displayWidth, fh = frame.displayHeight, s = Math.min(1, m.max / Math.max(fw, fh)), w = Math.max(2, Math.round(fw * s)), h = Math.max(2, Math.round(fh * s));
    /* 02/12 (medido no PC do dono: converter o quadro 4K aqui custava 8,6 ms cada, 55% do tempo do motor): no render o quadro vai INTEIRO para a
       página (sem cópia) e é a página que o reduz, na placa; aqui o decodificador fica livre para o próximo */
    var vfOut = null; if (m.lote && !ix.rot && m.vfOk) vfOut = frame; else
    if (ix.rot) {   /* vídeo vertical do celular: gira aqui, a página recebe em pé */
      var deit = ix.rot === 90 || ix.rot === 270, cw = deit ? h : w, chh = deit ? w : h; if (!OC) OC = new OffscreenCanvas(cw, chh); if (OC.width !== cw || OC.height !== chh) { OC.width = cw; OC.height = chh; }
      var c2 = OC.getContext("2d"); c2.save(); c2.translate(cw / 2, chh / 2); c2.rotate(ix.rot * Math.PI / 180); c2.drawImage(frame, -w / 2, -h / 2, w, h); c2.restore(); bmp = OC.transferToImageBitmap();
    } else {
      try { bmp = await createImageBitmap(frame, {resizeWidth: w, resizeHeight: h, resizeQuality: "low"}); }
      catch (e) { if (!OC) OC = new OffscreenCanvas(w, h); if (OC.width !== w || OC.height !== h) { OC.width = w; OC.height = h; } OC.getContext("2d").drawImage(frame, 0, 0, w, h); bmp = OC.transferToImageBitmap(); }
    }
    if (!vfOut) frame.close(); m.pend--; ST.conv += performance.now() - tc0; ST.ent++;
    if (ger !== m.ger) { if (bmp) bmp.close(); if (vfOut) vfOut.close(); return; }
    m.mandouChave = m.ger; if (ts > m.ultimoMandado) m.ultimoMandado = ts; m.env++; m.envTs.push(ts); if (m.envTs.length > 96) m.envTs.splice(0, 32);
    var pp = quadroEm(ix, ts), prx = pp + 1 < ix.ordem.length ? ix.us[ix.ordem[pp + 1]] : ts + ix.durQ;
    if (m.grade) { var gx = grPonto(m, prx); if (gx > prx) { var pf = quadroEm(ix, gx + m.grade.passo * 0.02);   /* mesma folga do arredondamento: sem ela o quadro "acabava" um quadro antes e a página pedia de novo (o decodificador recomeçava) */ prx = ix.us[ix.ordem[pf]] > ts ? ix.us[ix.ordem[pf]] : prx; } }   /* render: o quadro vale até o próximo quadro que a grade usa */
    /* 02/12 (render 59,94 → 30: um quadro do take do dono nunca "chegava" e o render esperava 6 s): quando o quadro começa um tiquinho DEPOIS do ponto
       da grade (dentro da folga), o tempo dele vai para a página já encostado no ponto — o motor e a página passam a concordar sobre qual quadro vale ali */
    var tsP = ts, ateP = prx; if (m.grade) { tsP = Math.min(ts, grPonto(m, ts)); ateP = Math.min(prx, grPonto(m, prx)); if (ateP <= tsP) ateP = prx; }
    var msg = {a: "q", id: m.id, ts: tsP, ate: ateP, seq: m.seq, st: [Math.round(ST.ler), Math.round(ST.conv), ST.pul, ST.dec, ST.ent, ST.rein, ST.mot, ST.ex]};
    if (vfOut) { msg.vf = vfOut; try { diz(msg, [vfOut]); } catch (e) { m.vfOk = false; try { vfOut.close(); } catch (x) {} } } else { msg.bmp = bmp; diz(msg, [bmp]); }
  } catch (e) { try { frame.close(); } catch (x) {} m.pend--; if (bmp) try { bmp.close(); } catch (x) {} }
}
function novoDec(m) {
  ST.rein++; var ger = ++m.ger; if (m.dec) { try { m.dec.close(); } catch (e) {} }
  m.pend = 0; m.mandouChave = -1;
  m.dec = new VideoDecoder({ output: function (f) { m.pend++; entregar(m, f, ger).then(function () { bombear(m); }); },
    error: function (e) { m.erros++; m.dec = null; m.prox = -1; diz({a: "erro", id: m.id, motivo: String(e && e.message || e), fatal: m.erros > 3}); } });
  m.dec.configure(m.cfg);
}
async function bombear(m) {
  if (m.bomba) return; m.bomba = true;
  try {
    while (M[m.id] === m && m.dec && m.prox >= 0 && m.prox < m.ix.n) {
      if (m.dec.decodeQueueSize > 6 || m.pend > 6) break;
      if (m.passou) break;
      var k = m.prox, ix = m.ix, ger = m.ger;
      /* lê um punhado de quadros seguidos de uma vez (menos idas ao disco) */
      var fim = k, bytes = 0; while (fim < ix.n && fim - k < 12 && bytes < 6e6 && ix.pos[fim] === ix.pos[k] + bytes) { bytes += ix.tam[fim]; fim++; }
      if (fim === k) { fim = k + 1; bytes = ix.tam[k]; }
      var tl0 = performance.now(), buf = new Uint8Array(await m.blob.slice(ix.pos[k], ix.pos[k] + bytes).arrayBuffer()); ST.ler += performance.now() - tl0;
      if (ger !== m.ger || !m.dec) break;
      for (var q = k, o = 0; q < fim; q++) { var dq = buf.subarray(o, o + ix.tam[q]);
        /* 02/12 (render 4K 60p → 30p no PC do dono: 91% do tempo era esperando o decodificador): quadro que ninguém usa como referência (B "solto")
           e que a saída não vai mostrar NÃO é decodificado — antes do ponto pedido, ou fora da grade do render */
        if (!m.rapido && !ix.chave[q] && (ix.us[q] < m.alvoUs - ix.durQ * 0.6 || (m.grade && !naGrade(m, q))) && semRef(ix, dq)) ST.pul++;
        else { m.dec.decode(new EncodedVideoChunk({type: ix.chave[q] ? "key" : "delta", timestamp: ix.us[q], duration: Math.round(ix.durQ), data: dq})); ST.dec++; }
        o += ix.tam[q];
        m.prox = q + 1; if (ix.us[q] > m.fedUs) m.fedUs = ix.us[q];
        if (ix.us[q] > m.ateUs + ix.durQ * m.folga) { m.passou = true; break; } }
      if (m.prox >= ix.n) { m.ateUs = ix.us[ix.ordem[ix.ordem.length - 1]]; m.fimGer = m.ger; try { m.dec.flush().catch(function () {}); } catch (e) {} m.prox = -1; break; }   /* fim do arquivo: solta TODOS os últimos quadros (sem descartar) */   /* fim do arquivo: solta os últimos quadros */
      if (m.passou) { vigiar(m); break; }
    }
  } catch (e) { diz({a: "erro", id: m.id, motivo: "ler: " + (e && e.message || e)}); }
  m.bomba = false;
}
/* o decodificador da placa às vezes segura os últimos quadros: se o quadro pedido não saiu, dá mais alguns para empurrar */
function vigiar(m) { clearTimeout(m.vg); var ger = m.ger; m.vg = setTimeout(function () { if (M[m.id] !== m || ger !== m.ger || !m.passou || m.prox < 0) return;
  if (m.ultimoMandado < m.ateUs - 1 && m.folga < (m.lote ? 24 : 40)) { m.folga += 6; m.passou = false; bombear(m); } }, 90); }
/* "quero ver o tempo t (s), e mais n quadros à frente" — o pedido mais novo sempre ganha */
function ver(p) {
  var m = M[p.id]; if (!m) return; var ix = m.ix, us = Math.max(0, Math.round(p.t * 1e6));
  var pos = quadroEm(ix, us + (p.passo > 0 ? p.passo * 1e6 * 0.02 : 0)), alvoUs = ix.us[ix.ordem[pos]],   /* no render, a mesma folga da grade: o quadro que começa um tiquinho depois do ponto é o que vale */ fimPos = Math.min(ix.ordem.length - 1, pos + Math.max(0, (p.n || 1) - 1)), ateUs = ix.us[ix.ordem[fimPos]];
  if (p.max) m.max = p.max; m.seq = p.seq || 0; m.rapido = !!p.rapido; m.corre = (p.n || 1) > 1 && !p.rapido;
  m.grade = p.passo > 0 ? {t0: Math.round((p.g0 != null ? p.g0 : p.t) * 1e6), passo: p.passo * 1e6} : null;
  if (m.grade) { fimPos = quadroEm(ix, Math.round(m.grade.t0 + Math.max(0, (p.n || 1) - 1) * m.grade.passo)); if (fimPos < pos) fimPos = pos; ateUs = ix.us[ix.ordem[fimPos]]; }
  var ri = !!p.ri; if (ri) { var agR = performance.now(); if (m.riAlvo === alvoUs && agR - (m.riEm || 0) < 2500) ri = false; else { m.riAlvo = alvoUs; m.riEm = agR; } }   /* "recomece de verdade" vale uma vez a cada 2,5 s para o mesmo ponto (senão o recomeço nunca termina) */
  /* dá para continuar de onde o decodificador está? só se o pedido está À FRENTE do que já foi entregue e perto do que já foi lido */
  var base = m.ultimoMandado >= 0 ? m.ultimoMandado + 1 : m.alvoUs;
  var segue = m.dec && m.prox >= 0 && m.alvoUs >= 0 && alvoUs >= base && alvoUs <= Math.max(m.fedUs, base) + ix.durQ * 40;
  /* 02/12 (medido: o decodificador recomeçava do quadro-chave dezenas de vezes por render): a página pede o quadro que ainda não VIU, mas ele já foi
     mandado e está a caminho (a página diz quantos recebeu). Nesse caso NÃO recomeça — só continua de onde está. */
  if (!segue && !ri && m.dec && m.prox < 0 && m.fimGer === m.ger && alvoUs >= m.runIni) { ST.caminho = (ST.caminho || 0) + 1; return; }   /* o arquivo já foi até o fim neste embalo: o que falta já saiu ou está saindo */
  if (!segue && !ri && m.dec && m.prox >= 0 && p.rec != null && alvoUs < base) { var falta = m.env - p.rec, maxT = -1; if (falta > 0 && falta <= m.envTs.length) for (var e = m.envTs.length - falta; e < m.envTs.length; e++) if (m.envTs[e] > maxT) maxT = m.envTs[e];
    if (maxT >= 0 && alvoUs <= maxT + 1 && alvoUs >= m.runIni) { m.ateUs = Math.max(m.ateUs, ateUs); m.folga = 6; m.passou = false; ST.caminho = (ST.caminho || 0) + 1; bombear(m); return; } }
  m.alvoUs = alvoUs; m.ateUs = Math.max(ateUs, alvoUs); m.folga = 6;
  if (segue) { m.passou = false; bombear(m); return; }
  if (p.ri && !ri && m.dec && m.prox >= 0 && alvoUs >= m.runIni) { m.passou = false; bombear(m); return; }   /* já recomeçou para este ponto há pouco: espera chegar */
  /* pulo: começa no quadro-chave anterior ao alvo (na ordem de decodificação) */
  var porque = !m.dec ? "novo" : m.prox < 0 ? "fim" : alvoUs < base ? "atras" + (p.rec != null ? ":" + (m.env - p.rec) : "") : "longe"; ST.mot[porque.split(":")[0]] = (ST.mot[porque.split(":")[0]] || 0) + 1; if (ST.ex.length < 12 && porque.indexOf("atras") === 0) ST.ex.push([Math.round(alvoUs / 1000), Math.round(base / 1000), Math.round(m.fedUs / 1000), m.env - (p.rec || 0)]);
  var kAlvo = ix.ordem[pos], kc = chaveAntes(ix, kAlvo);
  m.passou = false; novoDec(m); m.prox = kc; m.ultimoMandado = -1; m.fedUs = -1; m.runIni = alvoUs; bombear(m);
}
self.onmessage = function (ev) {
  var p = ev.data || {};
  if (p.a === "abrir") abrir(p.id, p.blob, p.max, p.lote);
  else if (p.a === "ver") ver(p);
  else if (p.a === "parar") { var m = M[p.id]; if (m) { m.passou = true; } }
  else if (p.a === "fechar") { var m2 = M[p.id]; if (m2) { try { m2.dec && m2.dec.close(); } catch (e) {} delete M[p.id]; } }
};
