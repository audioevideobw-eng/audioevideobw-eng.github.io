/* EDITOR DE FOTOS — RETOQUE (08/12/2026): REMOVER MANCHA (toque na mancha → o app cobre com um pedaço vizinho parecido, com borda suave)
   e REDUZIR RUÍDO (assets/bw-ruido.js). Os dois valem na FOTO de origem, antes do corte e da cor. f.man = [{x, y, r}] em fração da foto
   (r = fração da largura); f.ruido = {on, lum, cor, det, nit, mix}. Tudo no aparelho: sem internet, sem conta (vigia). */
(function () {
  "use strict";
  var EST = {on: false, r: 3}, MEMO = new WeakMap();
  function dims(f) { return [f.width || f.naturalWidth, f.height || f.naturalHeight]; }
  /* cobre uma mancha: procura em volta o pedaço cujo ANEL de fora mais parece o anel da mancha e copia com borda suave + acerto de cor */
  function cobrir(x, W, H, m) { var r = Math.max(3, Math.round(m.r * W)), cx = Math.round(m.x * W), cy = Math.round(m.y * H), R = Math.ceil(r * 1.35), alc = Math.ceil(r * 3.6) + R;
    var x0 = Math.max(0, cx - alc), y0 = Math.max(0, cy - alc), x1 = Math.min(W, cx + alc), y1 = Math.min(H, cy + alc), w = x1 - x0, h = y1 - y0; if (w < 8 || h < 8) return;
    var id = x.getImageData(x0, y0, w, h), d = id.data, lx = cx - x0, ly = cy - y0, anel = [], ang, k;
    for (k = 0; k < 28; k++) { ang = k / 28 * 6.2832; anel.push([Math.round(Math.cos(ang) * r * 1.22), Math.round(Math.sin(ang) * r * 1.22)]); }
    var px = function (X, Y, c) { return d[(Y * w + X) * 4 + c]; }, dentro = function (X, Y) { return X >= R && Y >= R && X < w - R && Y < h - R; };
    var melhor = null, mp = 1e18; for (var dist = 2.3; dist <= 3.4; dist += 0.55) for (k = 0; k < 12; k++) { ang = k / 12 * 6.2832; var sx = Math.round(lx + Math.cos(ang) * r * dist), sy = Math.round(ly + Math.sin(ang) * r * dist); if (!dentro(sx, sy)) continue;
        var e = 0, n = 0; for (var q = 0; q < anel.length; q++) { var ax = lx + anel[q][0], ay = ly + anel[q][1], bx = sx + anel[q][0], by = sy + anel[q][1]; if (ax < 0 || ay < 0 || ax >= w || ay >= h) continue; for (var c = 0; c < 3; c++) { var df = px(ax, ay, c) - px(bx, by, c); e += df * df; } n++; }
        if (n && e / n < mp) { mp = e / n; melhor = [sx, sy]; } }
    if (!melhor) return; var dm = [0, 0, 0], nn = 0; for (q = 0; q < anel.length; q++) { var a1 = lx + anel[q][0], a2 = ly + anel[q][1], b1 = melhor[0] + anel[q][0], b2 = melhor[1] + anel[q][1]; if (a1 < 0 || a2 < 0 || a1 >= w || a2 >= h) continue; for (c = 0; c < 3; c++) dm[c] += px(a1, a2, c) - px(b1, b2, c); nn++; }
    if (nn) dm = dm.map(function (v) { return v / nn; }); var src = new Uint8ClampedArray(d);
    for (var yy = -R; yy <= R; yy++) for (var xx = -R; xx <= R; xx++) { var X = lx + xx, Y = ly + yy, SX = melhor[0] + xx, SY = melhor[1] + yy; if (X < 0 || Y < 0 || X >= w || Y >= h || SX < 0 || SY < 0 || SX >= w || SY >= h) continue; var dd = Math.sqrt(xx * xx + yy * yy) / r, a = dd <= 0.75 ? 1 : dd >= 1.3 ? 0 : 1 - (dd - 0.75) / 0.55; if (a <= 0) continue; a = a * a * (3 - 2 * a);
        var i = (Y * w + X) * 4, j = (SY * w + SX) * 4; for (c = 0; c < 3; c++) d[i + c] = d[i + c] + (src[j + c] + dm[c] - d[i + c]) * a; }
    x.putImageData(id, x0, y0); }
  /* foto de origem já retocada (manchas + ruído), guardada enquanto nada mudar */
  function fonte(img, f) { var man = (f && f.man) || [], ru = f && f.ruido, temR = !!(ru && window.BWRuido && BWRuido.ativo(ru)); if (!man.length && !temR) return img; var wh = dims(img); if (!wh[0] || !wh[1]) return img;
    var ch = JSON.stringify(man), m = MEMO.get(img), base = img;
    if (man.length) { if (m && m.ch === ch) base = m.c; else { var c = (m && m.c) || document.createElement("canvas"); c.width = wh[0]; c.height = wh[1]; var x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(img, 0, 0, wh[0], wh[1]); man.forEach(function (q) { cobrir(x, wh[0], wh[1], q); }); MEMO.set(img, {ch: ch, c: c}); base = c; } }
    return temR ? BWRuido.limpa(base, ru) : base; }
  /* toque na foto (ponto dentro do quadro P.w × P.h, geometria g do editor) → mancha em fração da foto de origem */
  function ponto(px, py, g, f, P) { var dx = px - (g.x0 + g.dw / 2), dy = py - (g.y0 + g.dh / 2), a = -g.ang, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a); if (f.esp) lx = -lx; if (f.ev) ly = -ly;
    var sx = lx / g.s + g.sw / 2, sy = ly / g.s + g.sh / 2; if (sx < 0 || sy < 0 || sx > g.sw || sy > g.sh) return null; return {x: +(sx / g.sw).toFixed(5), y: +(sy / g.sh).toFixed(5), r: +((EST.r / 100 * P.w / g.s) / g.sw).toFixed(5)}; }
  function html(f, sl) { var n = (f.man || []).length, ru = f.ruido || {}, on = !!ru.on;
    var h = '<div class="c-tit">REMOVER MANCHA</div><div class="c-linha"><button type="button" class="chip' + (EST.on ? " on" : "") + '" data-k="rtMancha">' + (EST.on ? "✓ TOQUE NA MANCHA DA FOTO" : "✚ REMOVER MANCHA") + '</button>' + (n ? '<button type="button" class="chip" data-k="rtDesfaz">↶ ÚLTIMA</button><button type="button" class="chip perigo" data-k="rtLimpa">LIMPAR (' + n + ")</button>" : "") + "</div>"
      + (EST.on ? sl("rt:r", "Tamanho do retoque", 1, 12, EST.r, "%") + '<p class="c-nota" style="margin:0 0 6px">Toque em cima de espinha, cisco, fio ou sujeira. O app cobre com um pedaço vizinho parecido. Para área grande, toque várias vezes.</p>' : "")
      + '<div class="c-tit">REDUZIR RUÍDO (foto granulada, pouca luz)</div><div class="c-linha"><button type="button" class="chip' + (on ? " on" : "") + '" data-k="rtRuido">' + (on ? "✓ LIGADO" : "✦ LIGAR (AUTOMÁTICO)") + "</button>" + (on ? '<button type="button" class="chip" data-k="rtRuPre" data-v="25,80,70">LEVE</button><button type="button" class="chip" data-k="rtRuPre" data-v="40,100,50">MÉDIO</button><button type="button" class="chip" data-k="rtRuPre" data-v="75,100,30">FORTE</button><button type="button" class="chip" data-k="rtRuTodas">⇉ EM TODAS</button>' : "") + "</div>"
      + (on ? sl("rt:lum", "Grão (brilho)", 0, 100, ru.lum == null ? 40 : ru.lum, "%") + sl("rt:cor", "Manchas de cor", 0, 100, ru.cor == null ? 100 : ru.cor, "%") + sl("rt:det", "Proteger o detalhe", 0, 100, ru.det == null ? 50 : ru.det, "%") + sl("rt:nit", "Nitidez (só no que não é ruído)", 0, 100, ru.nit || 0, "%") + sl("rt:mix", "Devolver um pouco do original", 0, 60, ru.mix || 0, "%")
        + '<p class="c-nota" style="margin:0 0 6px" id="rtPerfil">O app mede o ruído numa área lisa da própria foto e tira só o que está abaixo desse nível. Ao salvar em tamanho grande leva alguns segundos.</p>' : "");
    return h; }
  function definir(f, k, v) { v = +v; if (k === "r") { EST.r = v; return false; } var nv = Object.assign({on: true}, f.ruido || {}); nv[k] = v; f.ruido = nv; return true; }
  var ACOES = {
    rtMancha: function () { EST.on = !EST.on; return "painel"; },
    rtDesfaz: function (v, f) { if (f.man && f.man.length) f.man = f.man.slice(0, -1); return "painel"; },
    rtLimpa: function (v, f) { f.man = []; return "painel"; },
    rtRuido: function (v, f) { f.ruido = Object.assign({lum: 40, cor: 100, det: 50, nit: 0, mix: 0}, f.ruido || {}, {on: !(f.ruido && f.ruido.on)}); return "painel"; },
    rtRuPre: function (v, f) { var q = v.split(","); f.ruido = Object.assign({}, f.ruido || {}, {on: true, lum: +q[0], cor: +q[1], det: +q[2]}); return "painel"; },
    rtRuTodas: function (v, f, o) { var n = 0; (o.fotos() || []).forEach(function (z) { if (z !== f) { z.ruido = JSON.parse(JSON.stringify(f.ruido || {})); n++; } }); o.aviso(n ? "⇉ Redução de ruído em mais " + n + " foto" + (n > 1 ? "s" : "") : "Só há esta foto aberta", !n); return "painel"; }
  };
  window.BWFotoRetoque = {fonte: fonte, ponto: ponto, html: html, definir: definir, ACOES: ACOES, modo: function () { return EST.on; }, sair: function () { EST.on = false; }, cobrir: cobrir};
})();
