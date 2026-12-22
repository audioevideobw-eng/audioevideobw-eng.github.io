/* GESTOS DO EDITOR DE FOTOS (22/12, dono: "um toque leve e ela gira e ainda dá um zoom… quero só arrastar para baixo, ela vem no zoom e girando").
   Dois dedos sempre tremem: a distância e o ângulo entre eles mudam um pouco mesmo quando a pessoa só quer arrastar. Então cada movimento só COMEÇA depois de uma folga e,
   ao começar, conta a partir dali (sem pulo). Ideia estudada em projetos abertos e mapas na web (código daqui é próprio): quem está arrastando precisa abrir mais os dedos
   para virar zoom, e o giro é medido em PIXELS DE ARCO, não em graus — com os dedos perto um do outro, poucos pixels já são muitos graus. */
(function () {
  "use strict";
  var FOLGA_1 = 8, FOLGA_MOUSE = 3, FOLGA_MEIO = 8, FOLGA_ZOOM = 16, FOLGA_ZOOM_ARR = 34, ARCO = 28, ARCO_ZOOM = 46, GRAU_MIN = 12, IMA = 5, D_MIN = 60;
  function norm(g) { return ((g + 540) % 360 + 360) % 360 - 180; }
  function med(a, b) { return { d: Math.max(D_MIN, Math.hypot(a.x - b.x, a.y - b.y)), an: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  /* começa com os dois dedos na tela; mover(a, b) devolve quanto mudou desde o começo de CADA movimento: {esc, ang, dx, dy} (dx, dy em px da tela) */
  function dois(a, b, o) {
    o = o || {}; var i = med(a, b), z = null, g = null, m = null, dm = i.d, r = { esc: 1, ang: 0, dx: 0, dy: 0 };
    return { estado: function () { return { zoom: !!z, giro: !!g, arrasta: !!m }; },
      mover: function (a1, b1) {
        var q = med(a1, b1); dm = Math.min(dm, q.d);
        if (!m && Math.hypot(q.x - i.x, q.y - i.y) > FOLGA_MEIO) m = { x: q.x, y: q.y };
        if (!z && Math.abs(q.d - i.d) > (m ? FOLGA_ZOOM_ARR : FOLGA_ZOOM) && Math.abs(Math.log(q.d / i.d)) > 0.07) z = { d: q.d };
        if (o.giro !== false && !g) { var dA = Math.abs(norm(q.an - i.an)); if (dA > GRAU_MIN && dA / 360 * Math.PI * dm > (z || m ? ARCO_ZOOM : ARCO)) g = { an: q.an, t: 0 }; }
        if (m) { r.dx = q.x - m.x; r.dy = q.y - m.y; } if (z) r.esc = q.d / z.d;
        if (g) { g.t += norm(q.an - g.an); g.an = q.an; r.ang = g.t; }
        return r; } };
  }
  /* ímã nos ângulos retos: perto de 0, 90, 180 e 270 o item fica reto */
  function ima(gr) { gr = norm(gr); var q = Math.round(gr / 90) * 90; return Math.abs(gr - q) <= IMA ? norm(q) : Math.round(gr); }
  window.BWFotoGesto = { dois: dois, ima: ima, folga: function (tipo) { return tipo === "mouse" ? FOLGA_MOUSE : FOLGA_1; } };
})();
