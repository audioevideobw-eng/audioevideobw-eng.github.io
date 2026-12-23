/* REC BW: entrega o som CRU (float de 32 bits) em blocos, intercalado, para virar WAV de 24 ou 32 bits. canais = 1 mistura tudo num só. */
class BWWav extends AudioWorkletProcessor {
  constructor(o) { super(); this.c = o.processorOptions.canais; this.n = 0; this.b = new Float32Array(4096 * this.c); this.on = false; this.p = [0, 0]; this.port.onmessage = (e) => { if (e.data === "ligar") this.on = true; if (e.data === "pausar") this.on = false; if (e.data === "fim") { this.manda(); this.on = false; this.port.postMessage({fim: true}); } }; }
  manda() { const f = this.n ? this.b.slice(0, this.n * this.c) : null; this.port.postMessage({f, p: this.p}, f ? [f.buffer] : []); this.n = 0; this.p = [0, 0]; }
  process(ent) { const e = ent[0]; if (!e || !e.length) return true; const L = e[0].length, k = e.length;
    for (let i = 0; i < L; i++) { let a = e[0][i], d = k > 1 ? e[1][i] : a; if (this.c === 1) a = d = k > 1 ? (a + d) / 2 : a;
      if (Math.abs(a) > this.p[0]) this.p[0] = Math.abs(a); if (Math.abs(d) > this.p[1]) this.p[1] = Math.abs(d);
      if (this.on) { const o = this.n * this.c; this.b[o] = a; if (this.c > 1) this.b[o + 1] = d; } this.n++; if (this.n === 4096) { if (this.on) this.manda(); else { this.port.postMessage({f: null, p: this.p}); this.n = 0; this.p = [0, 0]; } } }
    return true; }
}
registerProcessor("bw-wav", BWWav);
