/* SONS DA CASA SINTETIZADOS — aplausos curtos e ambiências SEM voz humana (05/12/2026).
   Voz humana sintetizada soa robótica (dono, 05/12): risadas, plateia e lugares com gente vêm de arquivos feitos no ElevenLabs (assets/ve-sons-arquivos.js).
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
  /* PALMAS: cada palma é um estalo curto de ruído; muitas, espalhadas */
  function palmas(out, t0, d, vol, R, porSeg, ef) { ef = ef || function (p) { return env(p, 0.12, 0.35); }; var n = Math.round(d * (porSeg || 110));
    for (var k = 0; k < n; k++) { var p = R(), t = t0 + p * d; ruido(out, t, 0.008 + R() * 0.012, vol * (0.35 + R() * 0.65) * ef(p), "bp", 900 + R() * 2100, 1.4, R, DECAI(5)); } }
  function passaro(out, t, vol, R) { var tipo = R();
    if (tipo < 0.45) { var n = 3 + Math.floor(R() * 5), f = 2800 + R() * 2600, d = 0.04 + R() * 0.05, sobe = R() < 0.5 ? 1.25 : 0.8; for (var k = 0; k < n; k++) tom(out, t + k * (d + 0.03), d, vol, f, f * sobe, "sin", function (p) { return env(p, 0.2, 0.4); }); }
    else if (tipo < 0.8) { var f2 = 1900 + R() * 1500; tom(out, t, 0.22, vol, f2, f2 * 1.3, "sin"); tom(out, t + 0.3, 0.3, vol * 0.9, f2 * 1.3, f2 * 0.95, "sin"); }
    else { var f3 = 3500 + R() * 1500; tom(out, t, 0.5 + R() * 0.4, vol * 0.7, f3, f3 * 0.96, "sin", function (p) { return env(p, 0.1, 0.3); }, 28 + R() * 14, 0.06); } }
  function grilos(out, d, vol, qt, R) { for (var g = 0; g < qt; g++) { var f = 4100 + R() * 900, per = 0.42 + R() * 0.3, v = vol * (0.4 + R() * 0.6);
      for (var t = R() * per; t < d - 0.1; t += per) for (var k = 0; k < 3; k++) tom(out, t + k * 0.03, 0.018, v, f, f, "sin", sino); } }
  function vento(out, d, vol, R, grave) { var o1 = onda(R, 0.09, 0.23), o2 = onda(R, 0.07, 0.19);
    ruido(out, 0, d, vol, "bp", function (p) { return (grave ? 180 : 320) + 620 * o2(p * d); }, 0.9, R, function (p) { return 0.25 + 0.75 * o1(p * d); });
    ruido(out, 0, d, vol * 0.5, "lp", 160, 0.7, R, function (p) { return 0.4 + 0.6 * o2(p * d); }); }
  function chuva(out, d, vol, R, forte) { ruido(out, 0, d, vol * (forte ? 0.75 : 0.5), "bp", 5200, 0.35, R, PLANO); ruido(out, 0, d, vol * 0.3, "lp", 500, 0.7, R, PLANO);
    var n = Math.round(d * (forte ? 140 : 60)); for (var k = 0; k < n; k++) ruido(out, R() * d, 0.004 + R() * 0.008, vol * (0.2 + Math.pow(R(), 3) * 1.1), "bp", 1800 + R() * 5000, 2, R, DECAI(4)); }
  function trovao(out, t, vol, R) { ruido(out, t, 0.3, vol * 0.7, "bp", 700, 0.6, R, DECAI(6)); var o = onda(R, 3.1, 7.3);
    ruido(out, t + 0.05, 4.2, vol * 2.4, "lp", function (p) { return 150 - 80 * p; }, 0.7, R, function (p) { return Math.min(1, p * 30) * Math.exp(-3.2 * p) * (0.45 + 0.9 * o(p * 4.2)); }); }
  function fundo(out, d, vol, R, hz) { ruido(out, 0, d, vol, "lp", 190, 0.7, R, PLANO); if (hz) tom(out, 0, d, vol * 0.12, hz, hz, "sin", PLANO); }


  var F = {
    /* ── RISADAS E PLATEIA ── */
    "Aplausos curtos": function (o, d, R) { palmas(o, 0, d, 1, R, 120, function (p) { return env(p, 0.08, 0.6); }); },
    /* ── AMBIÊNCIAS ── */
    "Floresta": function (o, d, R) { vento(o, d, 0.16, R); ruido(o, 0, d, 0.07, "bp", 3600, 0.5, R, (function () { var w = onda(R, 0.11, 0.29); return function (p) { return 0.3 + 0.7 * w(p * d); }; })());
      for (var k = 0; k < Math.round(d * 2.2); k++) passaro(o, R() * (d - 1), 0.1 + R() * 0.22, R); var tp = d * 0.55; for (var j = 0; j < 9; j++) tom(o, tp + j * 0.055, 0.02, 0.18, 950, 700, "sin", DECAI(4)); grilos(o, d, 0.03, 2, R); },
    "Chuva": function (o, d, R) { chuva(o, d, 1, R, false); },
    "Tempestade": function (o, d, R) { chuva(o, d, 0.8, R, true); vento(o, d, 0.35, R, true); trovao(o, d * 0.12, 0.55, R); trovao(o, d * 0.6, 0.4, R); },
    "Vento": function (o, d, R) { vento(o, d, 1, R); },
    "Rio e cachoeira": function (o, d, R) { ruido(o, 0, d, 0.3, "lp", 400, 0.7, R, PLANO); [600, 1100, 1900, 3000, 4500].forEach(function (f) { var w = onda(R, 2.3 + R() * 3, 5.1 + R() * 4); ruido(o, 0, d, 0.5, "bp", f, 1.6, R, function (p) { return 0.35 + 0.65 * w(p * d); }); }); },
    "Fogueira": function (o, d, R) { var w = onda(R, 0.8, 2.1); ruido(o, 0, d, 0.5, "lp", 320, 0.7, R, function (p) { return 0.5 + 0.5 * w(p * d); });
      for (var k = 0; k < Math.round(d * 45); k++) ruido(o, R() * d, 0.003 + R() * 0.012, 0.2 + Math.pow(R(), 3) * 0.8, "bp", 1500 + R() * 4000, 1.5, R, DECAI(5)); },
    "Noite no campo": function (o, d, R) { grilos(o, d, 0.3, 5, R); vento(o, d, 0.1, R); [d * 0.25, d * 0.7].forEach(function (t) { tom(o, t, 0.3, 0.22, 390, 350, "sin", sino); tom(o, t + 0.42, 0.7, 0.22, 380, 330, "sin", sino); }); },
    "Trânsito": function (o, d, R) { fundo(o, d, 0.7, R); for (var t = -1.5; t < d - 0.5; ) { var dd = 2.6 + R() * 2.2, base = 180 + R() * 160; ruido(o, t, dd, 0.7 + R() * 0.4, "bp", function (p) { return base + 1100 * Math.pow(sino(p), 2.2); }, 0.8, R, function (p) { return Math.pow(sino(p), 1.5); }); tom(o, t, dd, 0.05, 70 + R() * 30, 55, "saw", function (p) { return Math.pow(sino(p), 2); }); t += 1.1 + R() * 1.6; } }
  };
  var G1 = "Risadas e plateia", G2 = "Ambiência de lugares";
  /* [tipo, nome, duração (s), grupo] — mesmo formato do SONS do editor */
  var LISTA = [["sfx", "Aplausos curtos", 1.8, G1],
    ["sfx", "Floresta", 16, G2], ["sfx", "Chuva", 16, G2], ["sfx", "Tempestade", 16, G2], ["sfx", "Vento", 16, G2], ["sfx", "Rio e cachoeira", 16, G2],
    ["sfx", "Fogueira", 16, G2], ["sfx", "Noite no campo", 16, G2], ["sfx", "Trânsito", 16, G2]];
  function gerar(nome, dur) { var f = F[nome]; if (!f) return null; var semente = 7; for (var i = 0; i < nome.length; i++) semente = (semente * 31 + nome.charCodeAt(i)) | 0;
    var out = new Float32Array(Math.ceil(dur * SR)); f(out, dur, rng(semente));
    var amb = dur >= 10, H = bq("hp", 45, 0.7), pico = 0, i2; for (i2 = 0; i2 < out.length; i2++) { var y = H(out[i2]); out[i2] = y; var a = y < 0 ? -y : y; if (a > pico) pico = a; }
    var alvo = amb ? 0.7 : 0.85, k = pico > 0 ? alvo / pico : 0, n = out.length, b = Math.min(n >> 1, Math.round((amb ? 0.012 : 0.006) * SR));
    for (i2 = 0; i2 < n; i2++) out[i2] *= k; for (i2 = 0; i2 < b; i2++) { out[i2] *= i2 / b; out[n - 1 - i2] *= i2 / b; } return out; }
  var api = {LISTA: LISTA, tem: function (n) { return !!F[n]; }, gerar: gerar, taxa: SR};
  if (typeof window !== "undefined") window.BWSonsVE = api; if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
