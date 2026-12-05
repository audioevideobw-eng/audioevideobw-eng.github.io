/* SONS DA CASA — RISADAS, PLATEIA E AMBIÊNCIAS (05/12/2026, pedido do dono).
   Tudo é SINTETIZADO no aparelho, por conta em JavaScript: nenhum arquivo de áudio, nenhuma gravação de terceiros,
   nada de rede, conta ou armazenamento (vigia). Som novo = uma linha em LISTA + uma função em F.
   BWSonsVE.gerar(nome, dur) → Float32Array mono a 44,1 kHz, já com o pico acertado. */
(function () {
  "use strict";
  var SR = 44100, PI2 = Math.PI * 2;
  function rng(s) { var a = (Math.imul(s | 0, 2654435761) >>> 0) || 1; return function () { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; }
  function bq(tipo, f, q) {
    var b0, b1, b2, a1, a2, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    function set(f, q) { var w = PI2 * Math.max(20, Math.min(f, SR * 0.45)) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * (q || 0.7)), a0 = 1 + al;
      if (tipo === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; } else if (tipo === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
      b0 /= a0; b1 /= a0; b2 /= a0; a1 = -2 * c / a0; a2 = (1 - al) / a0; }
    set(f, q);
    var fn = function (x) { var y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
    fn.set = set; return fn;
  }
  function env(p, a, r) { if (p <= 0 || p >= 1) return 0; var x = 1; if (p < a) x = p / a; else if (p > 1 - r) x = (1 - p) / r; return x * x * (3 - 2 * x); }
  function sino(p) { return Math.sin(Math.PI * Math.max(0, Math.min(1, p))); }
  var PLANO = function () { return 1; };
  /* ondulação lenta e irregular (0..1) para vento, mar, multidão */
  function onda(R, v1, v2) { var a = R() * PI2, b = R() * PI2, c = R() * PI2; return function (t) { return Math.max(0, 0.5 + 0.28 * Math.sin(PI2 * v1 * t + a) + 0.16 * Math.sin(PI2 * v2 * t + b) + 0.08 * Math.sin(PI2 * (v1 + v2) * 1.7 * t + c)); }; }

  /* ruído filtrado: f pode ser número ou função do progresso (0..1); ef = envelope pelo progresso */
  function ruido(out, t0, d, vol, tipo, f, q, R, ef) {
    var i0 = Math.max(0, Math.round(t0 * SR)), n = Math.min(Math.round(d * SR), out.length - i0); if (n <= 0) return;
    var ff = typeof f === "function", F = bq(tipo, ff ? f(0) : f, q); ef = ef || function (p) { return env(p, 0.1, 0.3); };
    for (var i = 0; i < n; i++) { var p = i / n; if (ff && (i & 63) === 0) F.set(f(p), q); out[i0 + i] += F(R() * 2 - 1) * vol * ef(p); }
  }
  /* tom: forma sin|saw|sq|tri; fa→fb; vibrato opcional */
  function tom(out, t0, d, vol, fa, fb, forma, ef, vibHz, vibQ) {
    var i0 = Math.max(0, Math.round(t0 * SR)), n = Math.min(Math.round(d * SR), out.length - i0); if (n <= 0) return;
    var ph = 0; fb = fb || fa; ef = ef || function (p) { return env(p, 0.08, 0.5); };
    for (var i = 0; i < n; i++) { var p = i / n, f = fa + (fb - fa) * p; if (vibHz) f *= 1 + vibQ * Math.sin(PI2 * vibHz * i / SR); ph += f / SR; if (ph >= 1) ph -= 1;
      var s = forma === "saw" ? 2 * ph - 1 : forma === "sq" ? (ph < 0.5 ? 0.6 : -0.6) : forma === "tri" ? 1 - 4 * Math.abs(ph - 0.5) : Math.sin(PI2 * ph);
      out[i0 + i] += s * vol * ef(p); }
  }
  var DECAI = function (k) { return function (p) { return Math.min(1, p * 60) * Math.exp(-k * p); }; };
  /* VOZ: pulso da garganta + sopro, passando por 3 formantes (a "vogal") */
  function voz(out, t0, d, vol, fa, fb, form, R, ef, sopro) {
    var i0 = Math.max(0, Math.round(t0 * SR)), n = Math.min(Math.round(d * SR), out.length - i0); if (n <= 0) return;
    var F1 = bq("bp", form[0], 5), F2 = bq("bp", form[1], 7), F3 = bq("bp", form[2], 8), L = bq("lp", 4200, 0.7), ph = R(); ef = ef || function (p) { return env(p, 0.14, 0.55); }; sopro = sopro == null ? 0.12 : sopro;
    for (var i = 0; i < n; i++) { var p = i / n, f = fa + (fb - fa) * p; ph += f / SR; if (ph >= 1) ph -= 1;
      var s = (2 * ph - 1) * 0.8 + (R() * 2 - 1) * sopro, y = F1(s) + F2(s) * 0.6 + F3(s) * 0.3; out[i0 + i] += L(y) * vol * ef(p) * 2.2; }
  }
  /* RISADA: sequência de "ha" — cada um com o sopro do "h" antes; o tom cai e a força diminui */
  function riso(out, t0, o, R) { var t = t0;
    for (var i = 0; i < o.n; i++) { var passo = o.passo * (1 + (R() - 0.5) * 0.16) * (1 + i * (o.lento || 0.02)), d = passo * (o.cheio || 0.62), amp = o.vol * Math.pow(o.dec || 0.9, i) * (0.85 + R() * 0.3),
        fa = o.f0 * (1 + (o.sobe == null ? 0.22 : o.sobe) * Math.exp(-i * 0.35)) * (1 + (o.passoTom || 0) * i) * (1 + (R() - 0.5) * 0.06), fb = fa * (o.queda || 0.78);
      if (t + d > out.length / SR) break;
      ruido(out, t - passo * 0.2, passo * 0.22, amp * (o.sopro == null ? 0.22 : o.sopro), "bp", 2100, 1.1, R);
      voz(out, t, d, amp, fa, fb, o.form, R); t += passo; }
    return t; }
  var VA = [720, 1180, 2550], VI = [380, 2100, 2900], VO = [500, 900, 2500], VE = [520, 1800, 2600];
  function pessoa(R) { var f0 = 100 + R() * 190; return {f0: f0, n: 4 + Math.floor(R() * 8), passo: 0.15 + R() * 0.1, form: [600 + R() * 280, 1050 + R() * 400, 2400 + R() * 500], vol: 0.5 + R() * 0.5, dec: 0.86 + R() * 0.1}; }
  function plateiaRindo(out, t0, d, vol, R, gente) { var tmp = new Float32Array(out.length);
    for (var k = 0; k < (gente || 18); k++) { var p = pessoa(R), t = t0 + R() * Math.min(0.7, d * 0.2); while (t < t0 + d - 0.6) { p.vol = (0.4 + R() * 0.6) * sino(0.15 + 0.85 * (t - t0) / d + 0.0001); t = riso(tmp, t, p, R) + 0.15 + R() * 0.6; } }
    var L = bq("lp", 3200, 0.7); for (var i = 0; i < tmp.length; i++) out[i] += L(tmp[i]) * vol; }
  /* PALMAS: cada palma é um estalo curto de ruído; muitas, espalhadas */
  function palmas(out, t0, d, vol, R, porSeg, ef) { ef = ef || function (p) { return env(p, 0.12, 0.35); }; var n = Math.round(d * (porSeg || 110));
    for (var k = 0; k < n; k++) { var p = R(), t = t0 + p * d; ruido(out, t, 0.008 + R() * 0.012, vol * (0.35 + R() * 0.65) * ef(p), "bp", 900 + R() * 2100, 1.4, R, DECAI(5)); } }
  /* BURBURINHO: várias vozes falando sílabas sem palavra, ouvidas de longe */
  function burburinho(out, t0, d, vol, nv, R, corte) { var tmp = new Float32Array(out.length);
    for (var v = 0; v < nv; v++) { var f0 = 95 + R() * 150, t = t0 + R() * 0.4, amp = 0.4 + R() * 0.6;
      while (t < t0 + d - 0.05) { var sd = 0.08 + R() * 0.2, f = f0 * (0.85 + R() * 0.35); voz(tmp, t, sd, amp * (0.5 + R() * 0.6), f, f * (0.9 + R() * 0.2), [300 + R() * 600, 900 + R() * 1300, 2400 + R() * 500], R, null, 0.2);
        t += sd * (0.9 + R() * 0.3) + (R() < 0.14 ? 0.2 + R() * 0.8 : 0); } }
    var L = bq("lp", corte || 1700, 0.7); for (var i = 0; i < tmp.length; i++) out[i] += L(tmp[i]) * vol; }
  function passaro(out, t, vol, R) { var tipo = R();
    if (tipo < 0.45) { var n = 3 + Math.floor(R() * 5), f = 2800 + R() * 2600, d = 0.04 + R() * 0.05, sobe = R() < 0.5 ? 1.25 : 0.8; for (var k = 0; k < n; k++) tom(out, t + k * (d + 0.03), d, vol, f, f * sobe, "sin", function (p) { return env(p, 0.2, 0.4); }); }
    else if (tipo < 0.8) { var f2 = 1900 + R() * 1500; tom(out, t, 0.22, vol, f2, f2 * 1.3, "sin"); tom(out, t + 0.3, 0.3, vol * 0.9, f2 * 1.3, f2 * 0.95, "sin"); }
    else { var f3 = 3500 + R() * 1500; tom(out, t, 0.5 + R() * 0.4, vol * 0.7, f3, f3 * 0.96, "sin", function (p) { return env(p, 0.1, 0.3); }, 28 + R() * 14, 0.06); } }
  function grilos(out, d, vol, qt, R) { for (var g = 0; g < qt; g++) { var f = 4100 + R() * 900, per = 0.42 + R() * 0.3, v = vol * (0.4 + R() * 0.6);
      for (var t = R() * per; t < d - 0.1; t += per) for (var k = 0; k < 3; k++) tom(out, t + k * 0.03, 0.018, v, f, f, "sin", sino); } }
  function vento(out, d, vol, R, grave) { var o1 = onda(R, 0.09, 0.23), o2 = onda(R, 0.07, 0.19);
    ruido(out, 0, d, vol, "bp", function (p) { return (grave ? 180 : 320) + 620 * o2(p * d); }, 0.9, R, function (p) { return 0.25 + 0.75 * o1(p * d); });
    ruido(out, 0, d, vol * 0.5, "lp", 160, 0.7, R, function (p) { return 0.4 + 0.6 * o2(p * d); }); }
  function mar(out, d, vol, R) { ruido(out, 0, d, vol * 0.25, "lp", 260, 0.7, R, PLANO);
    for (var c = 0; c < 2; c++) for (var t = c * 3.4 - 2; t < d; ) { var dd = 5.5 + R() * 3; ruido(out, t, dd, vol * (0.7 + R() * 0.3), "lp", function (p) { return 350 + 2600 * Math.pow(sino(Math.pow(p, 0.7)), 2); }, 0.6, R, function (p) { return Math.pow(sino(Math.pow(p, 0.75)), 1.6); }); t += dd * 0.85; } }
  function chuva(out, d, vol, R, forte) { ruido(out, 0, d, vol * (forte ? 0.75 : 0.5), "bp", 5200, 0.35, R, PLANO); ruido(out, 0, d, vol * 0.3, "lp", 500, 0.7, R, PLANO);
    var n = Math.round(d * (forte ? 140 : 60)); for (var k = 0; k < n; k++) ruido(out, R() * d, 0.004 + R() * 0.008, vol * (0.2 + Math.pow(R(), 3) * 1.1), "bp", 1800 + R() * 5000, 2, R, DECAI(4)); }
  function trovao(out, t, vol, R) { ruido(out, t, 0.3, vol * 0.7, "bp", 700, 0.6, R, DECAI(6)); var o = onda(R, 3.1, 7.3);
    ruido(out, t + 0.05, 4.2, vol * 2.4, "lp", function (p) { return 150 - 80 * p; }, 0.7, R, function (p) { return Math.min(1, p * 30) * Math.exp(-3.2 * p) * (0.45 + 0.9 * o(p * 4.2)); }); }
  function fundo(out, d, vol, R, hz) { ruido(out, 0, d, vol, "lp", 190, 0.7, R, PLANO); if (hz) tom(out, 0, d, vol * 0.12, hz, hz, "sin", PLANO); }
  function pingo(out, t, vol, f) { tom(out, t, 0.14, vol, f, f, "sin", DECAI(6)); tom(out, t, 0.09, vol * 0.5, f * 1.52, f * 1.52, "sin", DECAI(7)); }

  var F = {
    /* ── RISADAS E PLATEIA ── */
    "Risada": function (o, d, R) { riso(o, 0.08, {f0: 150, n: 8, passo: 0.2, form: VA, vol: 1}, R); },
    "Risada grave": function (o, d, R) { riso(o, 0.08, {f0: 104, n: 7, passo: 0.24, form: [640, 1050, 2400], vol: 1}, R); },
    "Risada aguda": function (o, d, R) { riso(o, 0.08, {f0: 255, n: 9, passo: 0.17, form: [860, 1350, 2900], vol: 1}, R); },
    "Risadinha": function (o, d, R) { riso(o, 0.06, {f0: 300, n: 6, passo: 0.12, form: VI, vol: 1, sopro: 0.35, dec: 0.93}, R); },
    "Gargalhada": function (o, d, R) { var t = riso(o, 0.08, {f0: 165, n: 9, passo: 0.18, form: VA, vol: 1, dec: 0.95}, R); ruido(o, t + 0.02, 0.28, 0.25, "bp", 1500, 0.9, R); riso(o, t + 0.36, {f0: 185, n: 11, passo: 0.17, form: VA, vol: 1, dec: 0.92, lento: 0.035}, R); },
    "Risada de criança": function (o, d, R) { riso(o, 0.06, {f0: 390, n: 10, passo: 0.14, form: [950, 1550, 3200], vol: 1, dec: 0.94}, R); },
    "Risada maligna": function (o, d, R) { voz(o, 0.05, 0.42, 0.9, 82, 95, [320, 800, 2300], R); riso(o, 0.5, {f0: 88, n: 7, passo: 0.34, form: [600, 980, 2300], vol: 1, cheio: 0.8, dec: 0.97, lento: 0.05, sobe: 0.12, queda: 0.9}, R); },
    "Risada de desenho": function (o, d, R) { riso(o, 0.05, {f0: 330, n: 11, passo: 0.11, form: [900, 1500, 3000], vol: 1, dec: 0.97, sobe: 0, passoTom: 0.07, queda: 0.7, sopro: 0.1}, R); },
    "Plateia rindo": function (o, d, R) { plateiaRindo(o, 0, d, 1, R, 20); },
    "Plateia rindo e aplaudindo": function (o, d, R) { plateiaRindo(o, 0, d * 0.75, 1, R, 18); palmas(o, d * 0.3, d * 0.7, 0.5, R, 130); },
    "Aplausos": function (o, d, R) { palmas(o, 0, d, 1, R, 150); burburinho(o, 0.2, d - 0.6, 0.15, 6, R, 1400); },
    "Aplausos curtos": function (o, d, R) { palmas(o, 0, d, 1, R, 120, function (p) { return env(p, 0.08, 0.6); }); },
    "Plateia: óóóh": function (o, d, R) { var tmp = new Float32Array(o.length); for (var k = 0; k < 14; k++) { var f = 120 + R() * 190; voz(tmp, R() * 0.15, d - 0.25 - R() * 0.2, 0.5 + R() * 0.5, f * 1.12, f * 0.82, VO, R, function (p) { return env(p, 0.15, 0.5); }, 0.1); } var L = bq("lp", 2600, 0.7); for (var i = 0; i < tmp.length; i++) o[i] += L(tmp[i]); },
    "Comemoração": function (o, d, R) { var tmp = new Float32Array(o.length), on = onda(R, 1.3, 2.9); for (var k = 0; k < 18; k++) { var f = 150 + R() * 230, t = R() * 0.5; voz(tmp, t, d - t - 0.2 - R() * 0.4, 0.5 + R() * 0.5, f, f * (1.1 + R() * 0.25), R() < 0.5 ? VE : VA, R, function (p) { return env(p, 0.1, 0.45); }, 0.25); }
      ruido(tmp, 0, d, 0.5, "bp", function (p) { return 900 + 500 * p; }, 0.6, R, function (p) { return env(p, 0.1, 0.4) * (0.6 + 0.6 * on(p * d)); }); var L = bq("lp", 3200, 0.7); for (var i = 0; i < tmp.length; i++) o[i] += L(tmp[i]); palmas(o, 0.3, d - 0.4, 0.35, R, 90); },
    /* ── AMBIÊNCIAS ── */
    "Floresta": function (o, d, R) { vento(o, d, 0.16, R); ruido(o, 0, d, 0.07, "bp", 3600, 0.5, R, (function () { var w = onda(R, 0.11, 0.29); return function (p) { return 0.3 + 0.7 * w(p * d); }; })());
      for (var k = 0; k < Math.round(d * 2.2); k++) passaro(o, R() * (d - 1), 0.1 + R() * 0.22, R); var tp = d * 0.55; for (var j = 0; j < 9; j++) tom(o, tp + j * 0.055, 0.02, 0.18, 950, 700, "sin", DECAI(4)); grilos(o, d, 0.03, 2, R); },
    "Aeroporto": function (o, d, R) { fundo(o, d, 0.45, R, 100); burburinho(o, 0, d, 0.8, 10, R, 1500);
      [880, 698.5, 587.3].forEach(function (f, k) { tom(o, 1.4 + k * 0.5, 1.3, 0.3, f, f, "sin", DECAI(4)); tom(o, 1.4 + k * 0.5, 1.3, 0.08, f * 2, f * 2, "sin", DECAI(5)); });
      var tmp = new Float32Array(o.length), t = 3.2; while (t < 6.6) { var sd = 0.1 + R() * 0.16; voz(tmp, t, sd, 1, 190 + R() * 40, 180 + R() * 40, [400 + R() * 500, 1100 + R() * 900, 2500], R); t += sd + (R() < 0.15 ? 0.3 : 0.02); } var B = bq("bp", 1100, 1.1); for (var i = 0; i < tmp.length; i++) o[i] += B(tmp[i]) * 0.45;
      var tj = d * 0.56, dj = Math.min(6.5, d - tj); ruido(o, tj, dj, 0.75, "bp", function (p) { return 400 + 2400 * sino(p); }, 0.7, R, function (p) { return Math.pow(sino(p), 1.5); }); ruido(o, tj, dj, 0.7, "lp", 220, 0.7, R, sino); },
    "Roça": function (o, d, R) { vento(o, d, 0.13, R);
      [[540, 0.13], [660, 0.12], [610, 0.18]].forEach(function (n, k) { voz(o, 0.8 + k * 0.17, n[1], 0.5, n[0], n[0] * 1.05, [800, 1500, 2900], R); }); voz(o, 1.36, 0.85, 0.55, 820, 520, [850, 1500, 2900], R, function (p) { return env(p, 0.08, 0.5); });
      for (var k = 0; k < Math.round(d * 0.9); k++) passaro(o, R() * (d - 1), 0.08 + R() * 0.14, R);
      [d * 0.33, d * 0.74].forEach(function (t, k) { voz(o, t, 1.5, k ? 0.4 : 0.6, 98, 84, [300, 760, 2300], R, function (p) { return env(p, 0.25, 0.4); }, 0.06); });
      for (var g = 0; g < 4; g++) { var tg = 2.5 + R() * (d - 4), n = 3 + Math.floor(R() * 4); for (var q = 0; q < n; q++) voz(o, tg + q * (0.13 + R() * 0.05), 0.07, 0.25, 520 + R() * 120, 400, [900, 1700, 2800], R); }
      for (var s = 0; s < 5; s++) { var ts = R() * (d - 0.5); tom(o, ts, 0.3, 0.08, 540, 540, "sq", DECAI(5)); tom(o, ts, 0.3, 0.06, 806, 806, "sq", DECAI(6)); } grilos(o, d, 0.025, 2, R); },
    "Praia": function (o, d, R) { mar(o, d, 1, R); vento(o, d, 0.1, R); [d * 0.22, d * 0.63].forEach(function (t) { for (var k = 0; k < 3; k++) voz(o, t + k * 0.32, 0.24, 0.16, 1500, 1150, [1500, 2500, 3500], R); }); },
    "Chuva": function (o, d, R) { chuva(o, d, 1, R, false); },
    "Tempestade": function (o, d, R) { chuva(o, d, 0.8, R, true); vento(o, d, 0.35, R, true); trovao(o, d * 0.12, 0.55, R); trovao(o, d * 0.6, 0.4, R); },
    "Vento": function (o, d, R) { vento(o, d, 1, R); },
    "Rio e cachoeira": function (o, d, R) { ruido(o, 0, d, 0.3, "lp", 400, 0.7, R, PLANO); [600, 1100, 1900, 3000, 4500].forEach(function (f) { var w = onda(R, 2.3 + R() * 3, 5.1 + R() * 4); ruido(o, 0, d, 0.5, "bp", f, 1.6, R, function (p) { return 0.35 + 0.65 * w(p * d); }); }); },
    "Fogueira": function (o, d, R) { var w = onda(R, 0.8, 2.1); ruido(o, 0, d, 0.5, "lp", 320, 0.7, R, function (p) { return 0.5 + 0.5 * w(p * d); });
      for (var k = 0; k < Math.round(d * 45); k++) ruido(o, R() * d, 0.003 + R() * 0.012, 0.2 + Math.pow(R(), 3) * 0.8, "bp", 1500 + R() * 4000, 1.5, R, DECAI(5)); },
    "Noite no campo": function (o, d, R) { grilos(o, d, 0.3, 5, R); vento(o, d, 0.1, R); [d * 0.25, d * 0.7].forEach(function (t) { tom(o, t, 0.3, 0.22, 390, 350, "sin", sino); tom(o, t + 0.42, 0.7, 0.22, 380, 330, "sin", sino); }); },
    "Cidade": function (o, d, R) { fundo(o, d, 0.55, R); burburinho(o, 0, d, 0.25, 5, R, 1300);
      for (var t = -1; t < d - 1; ) { var dd = 3 + R() * 2.5; ruido(o, t, dd, 0.5 + R() * 0.3, "bp", function (p) { return 260 + 900 * Math.pow(sino(p), 2); }, 0.8, R, function (p) { return Math.pow(sino(p), 1.4); }); t += 1.6 + R() * 2.4; }
      [[d * 0.3, 0.3], [d * 0.34, 0.5], [d * 0.78, 0.4]].forEach(function (b) { tom(o, b[0], b[1], 0.07, 392, 392, "tri", function (p) { return env(p, 0.05, 0.1); }); tom(o, b[0], b[1], 0.07, 494, 494, "tri", function (p) { return env(p, 0.05, 0.1); }); }); },
    "Escritório": function (o, d, R) { fundo(o, d, 0.4, R, 120); burburinho(o, 0, d, 0.22, 3, R, 1200);
      for (var t = 0.3; t < d - 1; ) { var n = 4 + Math.floor(R() * 14); for (var k = 0; k < n && t < d - 0.1; k++) { ruido(o, t, 0.028, 0.3 + R() * 0.2, "bp", 2000 + R() * 1600, 2.5, R, DECAI(5)); tom(o, t, 0.02, 0.1, 190, 150, "sin", DECAI(4)); t += 0.06 + R() * 0.1; } t += 0.3 + R() * 1.6; }
      var tt = d * 0.42; for (var r = 0; r < 2; r++) { var am = function (p) { return env(p, 0.03, 0.05) * (0.6 + 0.4 * Math.sin(p * 0.9 * PI2 * 20)); }; tom(o, tt + r * 1.5, 0.9, 0.06, 440, 440, "sin", am); tom(o, tt + r * 1.5, 0.9, 0.06, 480, 480, "sin", am); } },
    "Restaurante": function (o, d, R) { fundo(o, d, 0.2, R); burburinho(o, 0, d, 1, 14, R, 1900); for (var k = 0; k < Math.round(d * 2.6); k++) pingo(o, R() * (d - 0.3), 0.04 + R() * 0.07, 2600 + R() * 3600);
      riso(o, d * 0.37, {f0: 210, n: 5, passo: 0.17, form: VA, vol: 0.2}, R); riso(o, d * 0.72, {f0: 130, n: 6, passo: 0.2, form: VA, vol: 0.18}, R); },
    "Festa": function (o, d, R) { burburinho(o, 0, d, 1, 16, R, 2100); var b = 60 / 122; for (var t = 0, k = 0; t < d - 0.3; t += b, k++) { tom(o, t, 0.24, 0.5, 78, 44, "sin", DECAI(4)); tom(o, t + b / 2, 0.2, 0.16, k % 8 < 4 ? 55 : 65.4, 0, "tri", function (p) { return env(p, 0.1, 0.4); }); }
      riso(o, d * 0.2, {f0: 240, n: 7, passo: 0.16, form: VA, vol: 0.3}, R); riso(o, d * 0.55, {f0: 140, n: 6, passo: 0.2, form: VA, vol: 0.28}, R); for (var q = 0; q < 8; q++) pingo(o, R() * (d - 0.3), 0.08, 3000 + R() * 2500);
      for (var v = 0; v < 6; v++) { var f = 200 + R() * 200; voz(o, d * 0.8 + R() * 0.2, 1.1, 0.14, f, f * 1.25, VE, R); } },
    "Estádio": function (o, d, R) { var w = onda(R, 0.13, 0.31); ruido(o, 0, d, 0.8, "bp", 750, 0.5, R, function (p) { return 0.45 + 0.55 * w(p * d); }); burburinho(o, 0, d, 0.7, 16, R, 1800);
      tom(o, d * 0.18, 0.55, 0.12, 2900, 2950, "sin", function (p) { return env(p, 0.05, 0.1); }, 42, 0.03);
      var tg = d * 0.55, dg = Math.min(5.5, d - tg - 0.1); ruido(o, tg, dg, 1.3, "bp", function (p) { return 850 + 600 * sino(p); }, 0.5, R, function (p) { return Math.pow(sino(Math.pow(p, 0.5)), 1.2); });
      for (var v = 0; v < 14; v++) { var f = 150 + R() * 200; voz(o, tg + R() * 0.4, dg * (0.5 + R() * 0.4), 0.22, f, f * 1.15, R() < 0.5 ? VO : VE, R, function (p) { return env(p, 0.1, 0.5); }, 0.25); } },
    "Trânsito": function (o, d, R) { fundo(o, d, 0.7, R); for (var t = -1.5; t < d - 0.5; ) { var dd = 2.6 + R() * 2.2, base = 180 + R() * 160; ruido(o, t, dd, 0.7 + R() * 0.4, "bp", function (p) { return base + 1100 * Math.pow(sino(p), 2.2); }, 0.8, R, function (p) { return Math.pow(sino(p), 1.5); }); tom(o, t, dd, 0.05, 70 + R() * 30, 55, "saw", function (p) { return Math.pow(sino(p), 2); }); t += 1.1 + R() * 1.6; } }
  };
  var G1 = "Risadas e plateia", G2 = "Ambiência de lugares";
  /* [tipo, nome, duração (s), grupo] — mesmo formato do SONS do editor */
  var LISTA = [["sfx", "Risada", 1.9, G1], ["sfx", "Risada grave", 2, G1], ["sfx", "Risada aguda", 1.8, G1], ["sfx", "Risadinha", 0.95, G1], ["sfx", "Gargalhada", 4.4, G1], ["sfx", "Risada de criança", 1.7, G1],
    ["sfx", "Risada maligna", 3.6, G1], ["sfx", "Risada de desenho", 1.5, G1], ["sfx", "Plateia rindo", 4.5, G1], ["sfx", "Plateia rindo e aplaudindo", 6, G1], ["sfx", "Aplausos", 5, G1], ["sfx", "Aplausos curtos", 1.8, G1],
    ["sfx", "Plateia: óóóh", 1.8, G1], ["sfx", "Comemoração", 3.5, G1],
    ["sfx", "Floresta", 16, G2], ["sfx", "Aeroporto", 16, G2], ["sfx", "Roça", 16, G2], ["sfx", "Praia", 16, G2], ["sfx", "Chuva", 16, G2], ["sfx", "Tempestade", 16, G2], ["sfx", "Vento", 16, G2], ["sfx", "Rio e cachoeira", 16, G2],
    ["sfx", "Fogueira", 16, G2], ["sfx", "Noite no campo", 16, G2], ["sfx", "Cidade", 16, G2], ["sfx", "Trânsito", 16, G2], ["sfx", "Escritório", 16, G2], ["sfx", "Restaurante", 16, G2], ["sfx", "Festa", 16, G2], ["sfx", "Estádio", 16, G2]];
  function gerar(nome, dur) { var f = F[nome]; if (!f) return null; var semente = 7; for (var i = 0; i < nome.length; i++) semente = (semente * 31 + nome.charCodeAt(i)) | 0;
    var out = new Float32Array(Math.ceil(dur * SR)); f(out, dur, rng(semente));
    var amb = dur >= 10, H = bq("hp", 45, 0.7), pico = 0, i2; for (i2 = 0; i2 < out.length; i2++) { var y = H(out[i2]); out[i2] = y; var a = y < 0 ? -y : y; if (a > pico) pico = a; }
    var alvo = amb ? 0.7 : 0.85, k = pico > 0 ? alvo / pico : 0, n = out.length, b = Math.min(n >> 1, Math.round((amb ? 0.012 : 0.006) * SR));
    for (i2 = 0; i2 < n; i2++) out[i2] *= k; for (i2 = 0; i2 < b; i2++) { out[i2] *= i2 / b; out[n - 1 - i2] *= i2 / b; } return out; }
  var api = {LISTA: LISTA, tem: function (n) { return !!F[n]; }, gerar: gerar, taxa: SR};
  if (typeof window !== "undefined") window.BWSonsVE = api; if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
