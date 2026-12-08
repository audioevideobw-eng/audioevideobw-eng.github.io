/* BW · tratamento de som que precisa "ouvir" o sinal (08/12/2026) — roda no fio de áudio, igual no play e no arquivo exportado.
   sib (0–1): SIBILÂNCIA DINÂMICA — abaixa o agudo (> ~5 kHz) só no instante em que o "sss" passa do resto da voz.
   eco (0–1): REDUZIR ECO DA SALA — abaixa o "rabo" do som que sobra depois de cada palavra (expansor preso ao pico recente).
   Sem atraso (a conta é amostra a amostra). Conta própria da Brightway. */
class BWSom extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{name: "sib", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate"}, {name: "eco", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate"}]; }
  constructor() { super(); this.s = []; }
  est(ch) { return this.s[ch] || (this.s[ch] = {l1: 0, l2: 0, eh: 0, ef: 0, gs: 1, er: 0, pk: 0, ge: 1}); }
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
          var ao = o < 0 ? -o : o; s.er += (ao > s.er ? eAt : eSo) * (ao - s.er);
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
