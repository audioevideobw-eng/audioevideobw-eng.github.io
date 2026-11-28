/* TRILHAS DA CASA (28/11/2026, pedido do dono: "opção de áudio, com alguns sem direitos autorais, legais para utilização").
   Músicas FEITAS AQUI, no próprio aparelho (síntese com WebAudio: acordes, baixo, bateria e melodia programados) — não são gravações de
   ninguém, então não têm direito autoral de terceiros: podem ser usadas em vídeos de clientes, redes sociais e anúncios.
   BWTrilhas.LISTA = [{id, nome, desc, bpm}] · BWTrilhas.gerar(id, segundos) → Promise<AudioBuffer> (estéreo, 44,1 kHz, termina suave)
   Só gera som: sem rede, sem conta. */
(function () {
  "use strict";
  var N = function (s) { var m = /^([A-G])(#?)(\d)$/.exec(s), b = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (b + (+m[3] + 1) * 12 - 69) / 12); };
  var ac = function (str) { return str.split(" ").map(N); };
  var LISTA = [
    { id: "calma", nome: "Calma (piano)", desc: "suave, para fotos de família e lembranças", bpm: 70, prog: ["C4 E4 G4 B4", "A3 C4 E4 G4", "F3 A3 C4 E4", "G3 B3 D4 F4"], estilo: "piano" },
    { id: "lofi", nome: "Lo-fi", desc: "batida tranquila, moodboard e dia a dia", bpm: 78, prog: ["D4 F4 A4 C5", "G3 B3 D4 F4", "C4 E4 G4 B4", "A3 C4 E4 G4"], estilo: "lofi" },
    { id: "corporativa", nome: "Corporativa", desc: "positiva e limpa, eventos e empresa", bpm: 104, prog: ["C4 E4 G4", "G3 B3 D4", "A3 C4 E4", "F3 A3 C4"], estilo: "pulso" },
    { id: "animada", nome: "Animada (pop)", desc: "alegre, aniversário e festa", bpm: 118, prog: ["G3 B3 D4", "D4 F#4 A4", "E4 G4 B4", "C4 E4 G4"], estilo: "pop" },
    { id: "romantica", nome: "Romântica", desc: "delicada, casamento e amor", bpm: 66, prog: ["F3 A3 C4 E4", "D4 F4 A4 C5", "A#3 D4 F4 A4", "C4 E4 G4 A#4"], estilo: "piano" },
    { id: "verao", nome: "Verão", desc: "tropical, viagem e praia", bpm: 100, prog: ["A3 C#4 E4", "F#3 A3 C#4", "D4 F#4 A4", "E4 G#4 B4"], estilo: "tropical" },
    { id: "epica", nome: "Épica", desc: "grande e emocionante, aftermovie e abertura", bpm: 88, prog: ["D3 F3 A3", "A#2 D3 F3", "F3 A3 C4", "C3 E3 G3"], estilo: "epica" },
    { id: "eletronica", nome: "Eletrônica", desc: "pulsante, festa e balada", bpm: 124, prog: ["A3 C4 E4", "F3 A3 C4", "C4 E4 G4", "G3 B3 D4"], estilo: "eletro" }
  ];
  var MAPA = {}; LISTA.forEach(function (t) { MAPA[t.id] = t; });
  function gerar(id, dur) {
    var T = MAPA[id] || LISTA[0], SR = 44100; dur = Math.max(2, Math.min(90, +dur || 30));
    var O = window.OfflineAudioContext || window.webkitOfflineAudioContext, o = new O(2, Math.ceil(dur * SR), SR), mestre = o.createGain(), comp = o.createDynamicsCompressor();
    mestre.gain.value = 0.9; mestre.connect(comp); comp.connect(o.destination);
    mestre.gain.setValueAtTime(0.9, Math.max(0, dur - 2)); mestre.gain.linearRampToValueAtTime(0.0001, dur);   /* final suave */
    var eco = o.createDelay(1); eco.delayTime.value = 60 / T.bpm * 0.75; var ecoG = o.createGain(); ecoG.gain.value = 0.22; eco.connect(ecoG); ecoG.connect(eco); ecoG.connect(mestre);
    var semente = 7; function rnd() { semente = (semente * 1664525 + 1013904223) >>> 0; return semente / 4294967296; }
    var ruidoBuf = o.createBuffer(1, SR, SR), rd = ruidoBuf.getChannelData(0); for (var i = 0; i < rd.length; i++) rd[i] = rnd() * 2 - 1;
    function nota(tipo, f, t0, d, vol, pan, filtro, ataque, comEco) {
      if (t0 >= dur) return; d = Math.min(d, dur - t0); var os = o.createOscillator(), g = o.createGain(), p = o.createStereoPanner ? o.createStereoPanner() : null, fl = o.createBiquadFilter();
      os.type = tipo; os.frequency.value = f; fl.type = "lowpass"; fl.frequency.value = filtro || 4000;
      var at = ataque || 0.01; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + at); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      os.connect(fl); fl.connect(g); if (p) { p.pan.value = pan || 0; g.connect(p); p.connect(mestre); if (comEco) p.connect(eco); } else { g.connect(mestre); if (comEco) g.connect(eco); }
      os.start(t0); os.stop(t0 + d + 0.05);
    }
    function ruido(t0, d, vol, tipo, f, pan) { if (t0 >= dur) return; var s = o.createBufferSource(), fl = o.createBiquadFilter(), g = o.createGain(); s.buffer = ruidoBuf; fl.type = tipo; fl.frequency.value = f;
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); s.connect(fl); fl.connect(g); var p = o.createStereoPanner ? o.createStereoPanner() : null; if (p) { p.pan.value = pan || 0; g.connect(p); p.connect(mestre); } else g.connect(mestre); s.start(t0, rnd() * 0.5, d + 0.05); }
    function bumbo(t0, v) { if (t0 >= dur) return; var os = o.createOscillator(), g = o.createGain(); os.frequency.setValueAtTime(140, t0); os.frequency.exponentialRampToValueAtTime(42, t0 + 0.18); g.gain.setValueAtTime(v || 0.8, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32); os.connect(g); g.connect(mestre); os.start(t0); os.stop(t0 + 0.35); }
    var b = 60 / T.bpm, compasso = b * 4, est = T.estilo;
    for (var t = 0, k = 0; t < dur; t += compasso, k++) {
      var acd = ac(T.prog[k % T.prog.length]), raiz = acd[0] / 2;
      /* acordes (pad) */
      acd.forEach(function (f, j) { nota(est === "epica" ? "sawtooth" : "triangle", f, t, compasso * 1.02, est === "epica" ? 0.035 : 0.045, (j - 1.5) * 0.3, est === "epica" ? 1400 : 2200, est === "piano" || est === "romantica" ? 0.01 : 0.25); });
      /* baixo */
      for (var q = 0; q < 4; q++) { var tq = t + q * b;
        if (est === "piano") { if (q === 0 || q === 2) nota("sine", raiz, tq, b * 2, 0.16); }
        else if (est === "epica") nota("sawtooth", raiz / 2, tq, b * 0.9, 0.12, 0, 500);
        else nota("sine", q % 2 && (est === "pop" || est === "eletro") ? raiz * 2 : raiz, tq, b * 0.85, 0.2);
      }
      /* bateria */
      for (q = 0; q < 8; q++) { var t8 = t + q * b / 2;
        if (est === "lofi") { if (q === 0 || q === 5) bumbo(t8, 0.6); if (q === 2 || q === 6) ruido(t8, 0.12, 0.25, "bandpass", 1800); if (q % 2) ruido(t8, 0.04, 0.06, "highpass", 7000, 0.3); }
        else if (est === "pulso") { if (q % 2 === 0) bumbo(t8, 0.5); if (q === 2 || q === 6) ruido(t8, 0.08, 0.18, "bandpass", 2500); ruido(t8, 0.03, 0.05, "highpass", 8000, -0.2); }
        else if (est === "pop") { if (q === 0 || q === 3 || q === 4) bumbo(t8, 0.75); if (q === 2 || q === 6) { ruido(t8, 0.14, 0.32, "bandpass", 2000); } ruido(t8, 0.03, 0.07, "highpass", 8000, 0.2); }
        else if (est === "tropical") { if (q === 0 || q === 4) bumbo(t8, 0.6); if (q === 3 || q === 6) ruido(t8, 0.06, 0.16, "bandpass", 3500, -0.3); if (q % 2) ruido(t8, 0.03, 0.08, "highpass", 6000, 0.4); }
        else if (est === "eletro") { if (q % 2 === 0) bumbo(t8, 0.9); if (q % 2) ruido(t8, 0.06, 0.14, "highpass", 7000); if (q === 2 || q === 6) ruido(t8, 0.12, 0.22, "bandpass", 1500); }
        else if (est === "epica") { if (q === 0 || q === 3) { bumbo(t8, 0.95); ruido(t8, 0.4, 0.12, "lowpass", 400); } if (q === 4) ruido(t8, 0.3, 0.2, "bandpass", 900); }
      }
      /* melodia / arpejo (com eco) */
      var notas = acd.concat(acd.map(function (f) { return f * 2; }));
      if (est === "piano") for (q = 0; q < 8; q++) { if (rnd() < 0.7) nota("sine", notas[(q * 3 + k) % notas.length] * 2, t + q * b / 2, b * 1.6, 0.06, (rnd() - 0.5) * 0.6, 5000, 0.005, true); }
      else if (est === "lofi") for (q = 0; q < 4; q++) nota("triangle", notas[(q + k * 2) % notas.length] * 2, t + q * b + b * 0.5, b * 0.8, 0.045, 0.3, 2500, 0.01, true);
      else if (est === "pulso" || est === "eletro") for (q = 0; q < 8; q++) nota(est === "eletro" ? "square" : "triangle", notas[(q + k) % notas.length] * 2, t + q * b / 2, b * 0.4, est === "eletro" ? 0.03 : 0.05, q % 2 ? 0.4 : -0.4, est === "eletro" ? 2400 : 4000, 0.005, true);
      else if (est === "pop") for (q = 0; q < 4; q++) nota("square", notas[(q * 2 + k) % notas.length] * 2, t + q * b, b * 0.7, 0.03, 0.2, 3000, 0.005, true);
      else if (est === "tropical") for (q = 0; q < 8; q++) { if (q !== 1 && q !== 5) nota("sine", notas[(q + k) % notas.length] * 2, t + q * b / 2, b * 0.35, 0.08, (q % 3 - 1) * 0.5, 6000, 0.003, true); }
      else if (est === "epica") { nota("sawtooth", acd[2] * 2, t, compasso, 0.03, 0, 2600, 0.4, true); if (k % 2) nota("triangle", acd[1] * 4, t + b * 2, b * 2, 0.04, 0, 5000, 0.02, true); }
    }
    return o.startRendering();
  }
  window.BWTrilhas = { LISTA: LISTA.map(function (t) { return { id: t.id, nome: t.nome, desc: t.desc, bpm: t.bpm }; }), gerar: gerar };
})();
