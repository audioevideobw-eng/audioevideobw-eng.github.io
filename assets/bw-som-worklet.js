/* BW · tratamento de som que precisa "ouvir" o sinal (08/12/2026) — roda no fio de áudio, igual no play e no arquivo exportado.
   sib (0–1): SIBILÂNCIA DINÂMICA — abaixa o agudo (> ~5 kHz) só no instante em que o "sss" passa do resto da voz.
   eco (0–1): REDUZIR ECO DA SALA — duas etapas: (1) PELO ESPECTRO: em cada faixa de frequência, o que sobra do som de ~80 ms atrás (a sala
   respondendo) é estimado pela queda esperada da reverberação e subtraído — tira o eco também DENTRO da fala; (2) expansor preso ao pico
   recente, que abaixa o "rabo" entre as palavras.
   A sibilância é amostra a amostra (sem atraso). O eco pelo espectro trabalha em janelas de 1024 amostras: atrasa o som do take em ~21 ms
   (abaixo do que se percebe na boca). Com eco = 0 nada disso roda. Conta própria da Brightway (subtração espectral de reverberação tardia). */
(function () {
var NF = 1024, HOP = 256, NB = NF / 2 + 1, JAN = new Float32Array(NF), COSF = new Float32Array(NF / 2), SINF = new Float32Array(NF / 2), REVB = new Uint16Array(NF);
(function () { var i, j, b; for (i = 0; i < NF; i++) JAN[i] = Math.sqrt(0.5 - 0.5 * Math.cos(2 * Math.PI * i / NF)); for (i = 0; i < NF / 2; i++) { COSF[i] = Math.cos(2 * Math.PI * i / NF); SINF[i] = Math.sin(2 * Math.PI * i / NF); }
  for (i = 0; i < NF; i++) { b = 0; for (j = 0; j < 10; j++) if (i & (1 << j)) b |= 1 << (9 - j); REVB[i] = b; } })();
function fft(re, im, inv) { var i, j, k, n, h, wr, wi, tr, ti, st;
  for (i = 0; i < NF; i++) { j = REVB[i]; if (j > i) { tr = re[i]; re[i] = re[j]; re[j] = tr; tr = im[i]; im[i] = im[j]; im[j] = tr; } }
  for (n = 2; n <= NF; n <<= 1) { h = n >> 1; st = NF / n; for (i = 0; i < NF; i += n) for (j = 0, k = 0; j < h; j++, k += st) { wr = COSF[k]; wi = inv ? SINF[k] : -SINF[k]; tr = re[i + j + h] * wr - im[i + j + h] * wi; ti = re[i + j + h] * wi + im[i + j + h] * wr; re[i + j + h] = re[i + j] - tr; im[i + j + h] = im[i + j] - ti; re[i + j] += tr; im[i + j] += ti; } }
  if (inv) for (i = 0; i < NF; i++) { re[i] /= NF; im[i] /= NF; } }
class BWSom extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{name: "sib", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate"}, {name: "eco", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate"}]; }
  constructor() { super(); this.s = []; this.q = []; }
  est(ch) { return this.s[ch] || (this.s[ch] = {l1: 0, l2: 0, eh: 0, ef: 0, gs: 1, er: 0, pk: 0, ge: 1}); }
  /* eco pelo espectro: fila de entrada/saída por canal (sobrepõe e soma, 75%) */
  esp(ch) { var D = Math.max(2, Math.round(0.08 * sampleRate / HOP)); return this.q[ch] || (this.q[ch] = {ent: new Float32Array(NF), sai: new Float32Array(NF), n: 0, re: new Float32Array(NF), im: new Float32Array(NF), ps: new Float32Array(NB), hist: new Float32Array(NB * (D + 1)), hi: 0, D: D, g: new Float32Array(NB).fill(1), fila: new Float32Array(HOP), fo: 0}); }
  quadro(q, eco) { var i, re = q.re, im = q.im, D = q.D, hop = HOP / sampleRate;
    for (i = 0; i < NF; i++) { re[i] = q.ent[i] * JAN[i]; im[i] = 0; } fft(re, im, false);
    var rt = 0.4 + eco * 0.4, queda = Math.exp(-2 * (6.9078 / rt) * D * hop), beta = 0.9 + eco * 0.4, piso = 0.5 - eco * 0.38, alisa = Math.exp(-hop / 0.03);
    var at = q.hi * NB, ve = ((q.hi + 1) % (D + 1)) * NB;                         /* ve = o quadro de D quadros atrás */
    for (i = 0; i < NB; i++) { var p = re[i] * re[i] + im[i] * im[i]; q.ps[i] = alisa * q.ps[i] + (1 - alisa) * p + 1e-24; var tarde = queda * q.hist[ve + i], g = 1;
      if (p > 1e-12) { g = 1 - beta * tarde / p; g = g > piso * piso ? Math.sqrt(g) : piso; }
      q.g[i] = g < q.g[i] ? 0.55 * q.g[i] + 0.45 * g : 0.25 * q.g[i] + 0.75 * g; g = q.g[i];
      q.hist[at + i] = q.ps[i]; re[i] *= g; im[i] *= g; if (i > 0 && i < NF / 2) { re[NF - i] = re[i]; im[NF - i] = -im[i]; } }
    q.hi = (q.hi + 1) % (D + 1); fft(re, im, true);
    for (i = 0; i < NF; i++) q.sai[i] += re[i] * JAN[i] * 0.5; }
  /* entra 1 amostra, sai 1 amostra (atrasada NF) */
  passo(q, v, eco) { q.ent[NF - HOP + q.n] = v; var o = q.fila[q.n]; if (++q.n >= HOP) { q.n = 0; this.quadro(q, eco); q.fila.set(q.sai.subarray(0, HOP)); q.sai.copyWithin(0, HOP); q.sai.fill(0, NF - HOP); q.ent.copyWithin(0, HOP); } return o; }
  process(ins, outs, pr) {
    var inp = ins[0], out = outs[0]; if (!inp || !inp.length) return true;
    var sib = pr.sib[0], eco = pr.eco[0], sr = sampleRate;
    var a = 1 - Math.exp(-2 * Math.PI * 5000 / sr);                      /* passa-baixa de 1 polo ×2; o agudo é o que sobra */
    var atq = 1 - Math.exp(-1 / (0.001 * sr)), sol = 1 - Math.exp(-1 / (0.06 * sr)), sua = 1 - Math.exp(-1 / (0.004 * sr));
    var eAt = 1 - Math.exp(-1 / (0.002 * sr)), eSo = 1 - Math.exp(-1 / (0.09 * sr)), pSo = Math.exp(-1 / (0.7 * sr)), gSu = 1 - Math.exp(-1 / (0.012 * sr));
    var lim = 0.008 + (1 - sib) * 0.03, forca = 0.45 + sib * 0.5, piso = 1 - eco * 0.82, pot = 0.35 + eco * 0.9;
    for (var ch = 0; ch < out.length; ch++) {
      var x = inp[ch] || inp[0], y = out[ch], s = this.est(ch);
      for (var i = 0; i < y.length; i++) {
        var v = x[i], o = v;
        if (sib > 0) {
          s.l1 += a * (v - s.l1); s.l2 += a * (s.l1 - s.l2); var hb = v - s.l2, ah = hb < 0 ? -hb : hb, af = v < 0 ? -v : v;
          s.eh += (ah > s.eh ? atq : sol) * (ah - s.eh); s.ef += (af > s.ef ? atq : sol) * (af - s.ef);
          var alvo = 1; if (s.eh > lim && s.eh > s.ef * 0.45) alvo = Math.pow(lim / s.eh, forca);   /* só quando o agudo domina */
          s.gs += sua * (alvo - s.gs); o = v - hb * (1 - s.gs);
        }
        if (eco > 0) {
          o = this.passo(this.esp(ch), o, eco);
          var ao = o < 0 ? -o : o; s.er += (ao > s.er ? eAt : eSo) * (ao - s.er) + 1e-20;
          s.pk = s.er > s.pk ? s.er : s.pk * pSo;                                     /* pico recente (segura ~0,7 s) */
          var g = 1; if (s.pk > 0.003) { var r = s.er / s.pk; if (r < 0.5) { g = Math.pow(r / 0.5, pot); if (g < piso) g = piso; } }
          s.ge += gSu * (g - s.ge); o *= s.ge;
        }
        y[i] = o;
      }
    }
    return true;
  }
}
registerProcessor("bw-som", BWSom);
})();
