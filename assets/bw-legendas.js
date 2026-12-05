/* LEGENDA AUTOMÁTICA (05/12/2026) — transcreve a fala do vídeo para o editor de vídeo.
   O editor mistura o som da linha do tempo NO APARELHO (o mesmo som que sai no vídeo) e passa aqui só o áudio, em 16 kHz mono.
   Ele vai em pedaços de até 2,5 min para a Edge Function bw-ia (Whisper na Groq) e volta como palavras com tempo.
   Só roda depois de a pessoa confirmar (o editor pergunta antes). Nada é gravado na conta nem no Storage. Vigia: só fala com bw-ia.
   Sem o tempo por palavra (função antiga), as palavras de cada frase são espalhadas pelo tempo da frase, pelo tamanho de cada uma. */
(function () {
  var FN = "https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-ia";
  var PUB = "sb_publishable_qJ2mIx1hcn_ZH75-yxJiDA_OI-EHyIU";
  var SR = 16000, PEDACO = SR * 150;
  async function sessao() { try { var c = window.BWSync && BWSync.cliente(); var s = c ? await c.auth.getSession() : null; return s && s.data && s.data.session || null; } catch (e) { return null; } }
  var MSG = { sem_login: "Entre na sua conta para gerar a legenda.", sem_chave: "A legenda automática ainda está sendo ativada pela Brightway.",
    limite: "Você chegou ao limite de transcrição de hoje.", rede: "Sem internet para falar com a IA.", ocupada: "A IA está ocupada agora. Tente de novo em instantes.",
    mudo: "Não achei fala no som do vídeo.", cancelado: "Cancelado." };
  function msg(e) { return MSG[e] || ("Não deu: " + e); }
  function wav(a) {
    var n = a.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), s = function (o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 2, true);
    for (var i = 0, o = 44; i < n; i++, o += 2) { var x = Math.max(-1, Math.min(1, a[i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7FFF, true); }
    return new Blob([buf], { type: "audio/wav" });
  }
  /* 48 kHz estéreo → 16 kHz mono (média simples de 3 amostras: suficiente para fala) */
  function para16k(L, R, sr) {
    var k = sr / SR, n = Math.floor(L.length / k), o = new Float32Array(n);
    for (var i = 0; i < n; i++) { var a = Math.floor(i * k), b = Math.min(L.length, Math.floor((i + 1) * k)), t = 0, c = 0; for (var j = a; j < b; j++) { t += L[j] + (R ? R[j] : L[j]); c += 2; } o[i] = c ? t / c : 0; }
    return o;
  }
  function nivel(a) { var m = 0; for (var i = 0; i < a.length; i += 64) { var x = Math.abs(a[i]); if (x > m) m = x; } return m; }
  /* frase sem tempo por palavra: espalha as palavras pelo tempo da frase, pelo tamanho de cada uma */
  function espalhar(tr) {
    var ws = String(tr.t || "").trim().split(/\s+/).filter(Boolean); if (!ws.length) return [];
    var tot = ws.reduce(function (s, w) { return s + w.length + 1; }, 0), d = Math.max(0.2, tr.f - tr.i), t = tr.i;
    return ws.map(function (w) { var dd = d * (w.length + 1) / tot, r = { w: w, i: t, f: t + dd }; t += dd; return r; });
  }
  /* transcrever({L, R, sr}, {lang, aoProgredir, cancelar}) → {palavras:[{w,i,f}], exato} ou {erro} */
  async function transcrever(som, op) {
    op = op || {}; var prog = op.aoProgredir || function () {};
    var s = await sessao(); if (!s) return { erro: "sem_login" };
    var a = para16k(som.L, som.R, som.sr || 48000); if (nivel(a) < 0.004) return { erro: "mudo" };
    var n = Math.ceil(a.length / PEDACO), pal = [], exato = true, lang = String(op.lang || "pt").slice(0, 2);
    for (var k = 0; k < n; k++) {
      if (op.cancelar && op.cancelar()) return { erro: "cancelado" };
      prog({ pct: Math.round(k / n * 100), parte: k + 1, de: n });
      var ped = a.subarray(k * PEDACO, Math.min(a.length, (k + 1) * PEDACO)), ini = k * PEDACO / SR, j = null;
      if (nivel(ped) < 0.004) continue;
      for (var t = 0; t < 3 && !j; t++) {
        var r, x;
        try { r = await fetch(FN + "?palavras=1" + (lang ? "&lang=" + lang : ""), { method: "POST", headers: { "Content-Type": "audio/wav", "Authorization": "Bearer " + s.access_token, "apikey": PUB }, body: wav(ped) }); }
        catch (e) { if (t === 2) return { erro: "rede" }; await new Promise(function (ok) { setTimeout(ok, 2000 * (t + 1)); }); continue; }
        x = await r.json().catch(function () { return {}; });
        if (r.ok) j = x; else if (x.erro === "limite" || x.erro === "sem_chave" || x.erro === "sem_login") return { erro: x.erro };
        else if (t === 2) return { erro: x.erro === "ocupada" ? "ocupada" : (x.detalhe || x.erro || ("erro " + r.status)) };
        else await new Promise(function (ok) { setTimeout(ok, 2500 * (t + 1)); });
      }
      if (j.palavras && j.palavras.length) j.palavras.forEach(function (w) { var tx = String(w.w || "").trim(); if (tx) pal.push({ w: tx, i: ini + (+w.i || 0), f: ini + (+w.f || 0) }); });
      else { exato = false; (j.trechos || []).forEach(function (tr) { espalhar({ t: tr.t, i: ini + (+tr.i || 0), f: ini + (+tr.f || 0) }).forEach(function (w) { pal.push(w); }); }); }
    }
    prog({ pct: 100, parte: n, de: n });
    if (!pal.length) return { erro: "mudo" };
    pal.sort(function (x, y) { return x.i - y.i; });
    return { palavras: pal, exato: exato };
  }
  /* agrupa as palavras em legendas: quebra em pausa, pontuação, número de palavras e letras */
  function agrupar(pal, op) {
    op = op || {}; var maxP = op.porLegenda || 5, maxC = op.letras || 32, g = [], cur = null;
    pal.forEach(function (w, i) {
      var ant = pal[i - 1], quebra = !cur || cur.pal.length >= maxP || (cur.txt.length + 1 + w.w.length > maxC && cur.pal.length) || (ant && w.i - ant.f > 0.6) || (ant && /[.!?…]$/.test(ant.w) && cur.pal.length >= 2) || (maxP === 1);
      if (quebra) { cur = { pal: [], txt: "" }; g.push(cur); }
      cur.pal.push(w); cur.txt = cur.txt ? cur.txt + " " + w.w : w.w;
    });
    return g.map(function (x) { return { ini: x.pal[0].i, fim: x.pal[x.pal.length - 1].f, pal: x.pal }; });
  }
  function srt(lista) {
    function tc(s) { s = Math.max(0, s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = Math.floor(s % 60), ms = Math.round((s - Math.floor(s)) * 1000); if (ms === 1000) { ms = 999; } var p = function (v, n) { return String(v).padStart(n || 2, "0"); }; return p(h) + ":" + p(m) + ":" + p(ss) + "," + p(ms, 3); }
    return lista.map(function (l, i) { return (i + 1) + "\n" + tc(l.ini) + " --> " + tc(l.fim) + "\n" + l.txt + "\n"; }).join("\n");
  }
  window.BWLegendas = { transcrever: transcrever, agrupar: agrupar, espalhar: espalhar, srt: srt, msg: msg, para16k: para16k };
})();
