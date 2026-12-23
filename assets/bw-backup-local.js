/* BACKUP NO APARELHO (01/12/2026, Claude — pedido do dono)
   Junta num arquivo .bwbackup o que SÓ existe neste aparelho: fotos, vídeos e projetos das ferramentas (IndexedDB) e as
   preferências do aparelho (ui_*). Os dados da conta (lançamentos, eventos…) já ficam na nuvem com backup diário e NÃO entram.
   Nunca entram: a sessão do login, as chaves de IA da pessoa (ui_minhas_ias) e o certificado digital (bw_cert).
   Senha opcional: AES-GCM 256 com chave por PBKDF2-SHA256; a senha não é guardada em lugar nenhum.
   NADA sai do aparelho: este arquivo não usa rede nem a conta (vigia confere). */
(function () {
  "use strict";
  var MAGIC = "BWBK", VER = 1, PEDACO = 4 * 1024 * 1024, ITER = 310000;
  var FORA_DB = { bw_cert: 1, bw_backup_local: 1, bw_teste_diag: 1, bw_video_render: 1 };
  var FORA_LS = /^(sb-|supabase|bwsync_|ui_minhas_ias)/;
  var CONHECIDOS = ["bw_video", "bw_reels", "bw_criacoes", "bw_fotos_marca", "bw_fotos_rec", "bw_ponte", "bw_motion", "bw_telas", "bw_3d",
    "bw_album", "bw_colagem", "bw_mascaras", "bw_luts", "bw_presskit", "bw_gravacoes"];
  var enc = new TextEncoder(), dec = new TextDecoder();

  function req(r) { return new Promise(function (ok, no) { r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function abrir(nome, versao, upg) {
    return new Promise(function (ok, no) {
      var r = versao ? indexedDB.open(nome, versao) : indexedDB.open(nome);
      r.onupgradeneeded = function (e) { if (upg) upg(r.result, e); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
      r.onblocked = function () { no(new Error("feche as outras abas da Brightway e tente de novo")); };
    });
  }
  async function listaBancos() {
    var nomes = [];
    try { if (indexedDB.databases) nomes = (await indexedDB.databases()).map(function (d) { return d.name; }); } catch (e) { }
    if (!nomes.length) nomes = CONHECIDOS.slice();
    return nomes.filter(function (n) { return n && !FORA_DB[n]; });
  }
  function mb(b) { return b >= 1e9 ? (b / 1e9).toFixed(2).replace(".", ",") + " GB" : (b / 1e6).toFixed(1).replace(".", ",") + " MB"; }
  function hojeLocal() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function b64(u8) { var s = ""; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function deB64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function u32(n) { var a = new Uint8Array(4); new DataView(a.buffer).setUint32(0, n); return a; }

  /* ---------- transformar valores do banco em JSON + pedaços binários ---------- */
  function codificador() {
    var partes = [], tam = 0;
    function guardar(blob, meta) { meta.off = tam; meta.len = blob.size; partes.push(blob); tam += blob.size; return meta; }
    function cod(v, vistos) {
      if (v === null || typeof v !== "object") return (typeof v === "undefined") ? { __bwu: 1 } : v;
      if (v instanceof Date) return { __bwd: v.getTime() };
      if (typeof Blob !== "undefined" && v instanceof Blob) {
        var m = { t: v.type || "" };
        if (typeof File !== "undefined" && v instanceof File) { m.n = v.name; m.lm = v.lastModified; }
        return { __bwb: guardar(v, m) };
      }
      if (v instanceof ArrayBuffer) return { __bwab: guardar(new Blob([v]), {}) };
      if (ArrayBuffer.isView(v)) return { __bwta: guardar(new Blob([new Uint8Array(v.buffer, v.byteOffset, v.byteLength)]), { c: v.constructor.name }) };
      if (vistos.has(v)) return null;
      vistos.add(v);
      var o;
      if (v instanceof Map) o = { __bwmap: Array.from(v.entries()).map(function (kv) { return [cod(kv[0], vistos), cod(kv[1], vistos)]; }) };
      else if (v instanceof Set) o = { __bwset: Array.from(v).map(function (x) { return cod(x, vistos); }) };
      else if (Array.isArray(v)) o = v.map(function (x) { return cod(x, vistos); });
      else { o = {}; for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) o[k] = cod(v[k], vistos); }
      vistos.delete(v);
      return o;
    }
    return { cod: function (v) { return cod(v, new Set()); }, partes: partes, tamanho: function () { return tam; } };
  }
  function decodificar(v, fonte) {
    if (v === null || typeof v !== "object") return v;
    if (Array.isArray(v)) return v.map(function (x) { return decodificar(x, fonte); });
    if (v.__bwu) return undefined;
    if ("__bwd" in v) return new Date(v.__bwd);
    if (v.__bwb) {
      var m = v.__bwb, b = fonte.slice(m.off, m.off + m.len, m.t || "");
      if (m.n != null && typeof File !== "undefined") { try { return new File([b], m.n, { type: m.t || "", lastModified: m.lm || Date.now() }); } catch (e) { } }
      return b;
    }
    if (v.__bwab) return { __pend: "ab", m: v.__bwab };
    if (v.__bwta) return { __pend: "ta", m: v.__bwta };
    if (v.__bwmap) return new Map(v.__bwmap.map(function (kv) { return [decodificar(kv[0], fonte), decodificar(kv[1], fonte)]; }));
    if (v.__bwset) return new Set(v.__bwset.map(function (x) { return decodificar(x, fonte); }));
    var o = {}; for (var k in v) o[k] = decodificar(v[k], fonte); return o;
  }
  async function resolverPend(v, fonte) { /* ArrayBuffer/TypedArray precisam ser lidos (assíncrono) */
    if (v === null || typeof v !== "object" || v instanceof Blob || v instanceof Date) return v;
    if (v.__pend) {
      var buf = await fonte.slice(v.m.off, v.m.off + v.m.len).arrayBuffer();
      if (v.__pend === "ab") return buf;
      var C = self[v.m.c] || Uint8Array, by = C.BYTES_PER_ELEMENT || 1;
      return new C(buf, 0, Math.floor(buf.byteLength / by));
    }
    if (v instanceof Map) { var m2 = new Map(); for (var kv of v) m2.set(await resolverPend(kv[0], fonte), await resolverPend(kv[1], fonte)); return m2; }
    if (v instanceof Set) { var s2 = new Set(); for (var x of v) s2.add(await resolverPend(x, fonte)); return s2; }
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) v[i] = await resolverPend(v[i], fonte); return v; }
    for (var k in v) v[k] = await resolverPend(v[k], fonte);
    return v;
  }

  /* ---------- ler o aparelho ---------- */
  async function juntar(op) {
    op = op || {};
    var C = codificador(), man = { v: VER, criado: new Date().toISOString(), ls: {}, dbs: [] }, resumo = { bancos: 0, itens: 0, arquivos: 0, bytes: 0 };
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (/^ui_/.test(k) && !FORA_LS.test(k)) man.ls[k] = localStorage.getItem(k);
    }
    var nomes = await listaBancos();
    for (var n = 0; n < nomes.length; n++) {
      var db;
      try { db = await abrir(nomes[n]); } catch (e) { continue; }
      var info = { nome: db.name, versao: db.version, stores: [] };
      var lojas = Array.from(db.objectStoreNames);
      for (var s = 0; s < lojas.length; s++) {
        var pula = lojas[s] === "proxies" && !op.proxies;   /* a loja vai (vazia) para o banco nascer completo; só os itens ficam de fora */
        var tx = db.transaction(lojas[s], "readonly"), st = tx.objectStore(lojas[s]);
        var idx = Array.from(st.indexNames).map(function (nm) { var x = st.index(nm); return { nome: nm, kp: x.keyPath, u: x.unique, me: x.multiEntry }; });
        var ks = pula ? [] : await req(st.getAllKeys()), vs = pula ? [] : await req(st.getAll());
        var antes = C.partes.length;
        var itens = vs.map(function (v, j) { return { k: st.keyPath == null ? C.cod(ks[j]) : undefined, v: C.cod(v) }; });
        resumo.arquivos += C.partes.length - antes; resumo.itens += itens.length;
        info.stores.push({ nome: lojas[s], kp: st.keyPath, ai: st.autoIncrement, idx: idx, itens: itens });
      }
      db.close();
      if (info.stores.length) { man.dbs.push(info); resumo.bancos++; }
    }
    resumo.bytes = C.tamanho();
    return { man: man, partes: C.partes, resumo: resumo };
  }

  /* ---------- montar o arquivo ---------- */
  async function chaveDe(senha, sal) {
    var base = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: ITER }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  function ivDe(pref, i) { var iv = new Uint8Array(12); iv.set(pref, 0); new DataView(iv.buffer).setUint32(8, i); return iv; }

  async function gerar(op, escrever) { /* escrever(parte) — Blob ou Uint8Array; devolve o resumo */
    op = op || {};
    var pr = op.progresso || function () { };
    pr("Juntando o que está neste aparelho…");
    var J = await juntar(op);
    var manB = enc.encode(JSON.stringify(J.man));
    var carga = new Blob([u32(manB.length), manB].concat(J.partes));
    var cab = { v: VER, app: "Brightway", criado: J.man.criado, resumo: J.resumo, tam: carga.size, enc: null };
    var chave = null, pref = null;
    if (op.senha) {
      var sal = crypto.getRandomValues(new Uint8Array(16)); pref = crypto.getRandomValues(new Uint8Array(8));
      pr("Preparando a senha…");
      chave = await chaveDe(op.senha, sal);
      cab.enc = { alg: "AES-GCM-256", kdf: "PBKDF2-SHA256", it: ITER, sal: b64(sal), iv: b64(pref), pedaco: PEDACO, n: Math.ceil(carga.size / PEDACO) || 1 };
    }
    var cabB = enc.encode(JSON.stringify(cab));
    await escrever(enc.encode(MAGIC)); await escrever(new Uint8Array([VER])); await escrever(u32(cabB.length)); await escrever(cabB);
    if (!chave) { await escrever(carga); pr("Gravando…", 1); return cab; }
    var n = cab.enc.n;
    for (var i = 0; i < n; i++) {
      var pedaco = await carga.slice(i * PEDACO, (i + 1) * PEDACO).arrayBuffer();
      var cif = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: ivDe(pref, i), additionalData: u32(i) }, chave, pedaco));
      await escrever(u32(cif.length)); await escrever(cif);
      pr("Protegendo com a senha… " + Math.round((i + 1) / n * 100) + "%", (i + 1) / n);
    }
    return cab;
  }
  function nomeArquivo() { return "brightway-backup-" + hojeLocal() + ".bwbackup"; }

  async function paraBlob(op) {
    var partes = [];
    var cab = await gerar(op, function (p) { partes.push(p); });
    return { blob: new Blob(partes, { type: "application/octet-stream" }), cab: cab };
  }
  async function paraPasta(pasta, op) {
    var arq = await pasta.getFileHandle(nomeArquivo(), { create: true });
    var w = await arq.createWritable();
    try { var cab = await gerar(op, function (p) { return w.write(p); }); await w.close(); return cab; }
    catch (e) { try { await w.abort(); } catch (x) { } throw e; }
  }

  /* ---------- ler um arquivo de backup ---------- */
  async function lerCabecalho(arquivo) {
    var ini = new Uint8Array(await arquivo.slice(0, 9).arrayBuffer());
    if (dec.decode(ini.slice(0, 4)) !== MAGIC) throw new Error("este arquivo não é um backup da Brightway");
    if (ini[4] > VER) throw new Error("backup de uma versão mais nova — atualize a página");
    var n = new DataView(ini.buffer).getUint32(5);
    var cab; try { cab = JSON.parse(dec.decode(await arquivo.slice(9, 9 + n).arrayBuffer())); } catch (e) { throw new Error("o arquivo está danificado ou incompleto"); }
    cab.__ini = 9 + n;
    return cab;
  }
  async function abrirCarga(arquivo, cab, senha, pr) {
    if (!cab.enc) return arquivo.slice(cab.__ini);
    if (!senha) throw new Error("este backup tem senha");
    var e = cab.enc, chave = await chaveDe(senha, deB64(e.sal)), pref = deB64(e.iv), pos = cab.__ini, partes = [];
    for (var i = 0; i < e.n; i++) {
      var tam = new DataView(await arquivo.slice(pos, pos + 4).arrayBuffer()).getUint32(0); pos += 4;
      var cif = await arquivo.slice(pos, pos + tam).arrayBuffer(); pos += tam;
      var claro;
      try { claro = await crypto.subtle.decrypt({ name: "AES-GCM", iv: ivDe(pref, i), additionalData: u32(i) }, chave, cif); }
      catch (x) { throw new Error(i === 0 ? "senha errada" : "o arquivo está danificado ou incompleto"); }
      partes.push(new Blob([claro]));
      if (pr) pr("Abrindo com a senha… " + Math.round((i + 1) / e.n * 100) + "%");
    }
    if (pos !== arquivo.size) throw new Error("o arquivo está danificado ou incompleto");
    return new Blob(partes);
  }

  async function restaurar(arquivo, op) {
    op = op || {};
    var pr = op.progresso || function () { };
    var cab = await lerCabecalho(arquivo);
    var carga = await abrirCarga(arquivo, cab, op.senha, pr);
    var nm = new DataView(await carga.slice(0, 4).arrayBuffer()).getUint32(0);
    var man = JSON.parse(dec.decode(await carga.slice(4, 4 + nm).arrayBuffer()));
    var fonte = carga.slice(4 + nm);
    var r = { itens: 0, pulados: 0, novos: 0, prefs: 0, avisos: [] };
    Object.keys(man.ls || {}).forEach(function (k) {
      if (!/^ui_/.test(k) || FORA_LS.test(k)) return;
      if (op.trocar || localStorage.getItem(k) == null) { localStorage.setItem(k, man.ls[k]); r.prefs++; }
    });
    for (var d = 0; d < man.dbs.length; d++) {
      var B = man.dbs[d];
      if (FORA_DB[B.nome]) continue;
      var db;
      try {
        db = await abrir(B.nome, B.versao, function (base) {
          B.stores.forEach(function (S) {
            if (base.objectStoreNames.contains(S.nome)) return;
            var st = base.createObjectStore(S.nome, S.kp == null ? { autoIncrement: !!S.ai } : { keyPath: S.kp, autoIncrement: !!S.ai });
            (S.idx || []).forEach(function (x) { try { st.createIndex(x.nome, x.kp, { unique: !!x.u, multiEntry: !!x.me }); } catch (e) { } });
          });
        });
      } catch (e) {
        if (e && e.name === "VersionError") { try { db = await abrir(B.nome); } catch (x) { r.avisos.push(B.nome); continue; } }
        else { r.avisos.push(B.nome + " (" + ((e && e.message) || e) + ")"); continue; }
      }
      for (var s = 0; s < B.stores.length; s++) {
        var S = B.stores[s];
        if (!db.objectStoreNames.contains(S.nome)) { r.avisos.push(B.nome + "/" + S.nome); continue; }
        pr("Devolvendo " + B.nome + " · " + S.nome + "…");
        for (var j = 0; j < S.itens.length; j++) {
          var it = S.itens[j];
          var v = await resolverPend(decodificar(it.v, fonte), fonte);
          var k = S.kp == null ? await resolverPend(decodificar(it.k, fonte), fonte) : undefined;
          var tx = db.transaction(S.nome, "readwrite"), st = tx.objectStore(S.nome);
          var existe = false;
          if (!op.trocar) {
            var chaveItem = k;
            if (S.kp != null) { try { chaveItem = Array.isArray(S.kp) ? S.kp.map(function (p) { return v[p]; }) : v[S.kp]; } catch (e) { chaveItem = undefined; } }
            if (chaveItem != null) { try { existe = (await req(st.count(chaveItem))) > 0; } catch (e) { } }
          }
          if (existe) { r.pulados++; continue; }
          if (S.kp == null) st.put(v, k); else st.put(v);
          await new Promise(function (ok, no) { tx.oncomplete = ok; tx.onerror = function () { no(tx.error); }; tx.onabort = function () { no(tx.error || new Error("sem espaço no aparelho")); }; });
          r.itens++;
        }
      }
      db.close();
    }
    return r;
  }

  /* ---------- pasta guardada (PC: Chrome/Edge) ---------- */
  async function cfgDb() { return abrir("bw_backup_local", 1, function (b) { b.createObjectStore("cfg"); }); }
  async function pastaGuardada() {
    try { var db = await cfgDb(); var h = await req(db.transaction("cfg").objectStore("cfg").get("pasta")); db.close(); return h || null; } catch (e) { return null; }
  }
  async function guardarPasta(h) { var db = await cfgDb(); var tx = db.transaction("cfg", "readwrite"); tx.objectStore("cfg").put(h, "pasta"); await new Promise(function (ok) { tx.oncomplete = ok; }); db.close(); }
  async function esquecerPasta() { var db = await cfgDb(); var tx = db.transaction("cfg", "readwrite"); tx.objectStore("cfg").delete("pasta"); await new Promise(function (ok) { tx.oncomplete = ok; }); db.close(); }

  /* ---------- tela ---------- */
  function montar(caixa) {
    if (!caixa) return;
    var temPasta = typeof window.showDirectoryPicker === "function";
    var cel = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    caixa.innerHTML =
      '<div style="font-weight:700;font-size:13px;letter-spacing:.04em">BACKUP NO APARELHO</div>' +
      '<div class="note" style="margin-top:4px">Guarda num arquivo as fotos, vídeos e projetos que ficam só neste aparelho (editor de vídeo, fotos, motion, colagem, press kit…). ' +
      'Os dados da conta já têm o backup diário acima. Guarde o arquivo num pen drive, HD externo ou na sua nuvem.</div>' +
      '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px;text-transform:none;letter-spacing:0"><input type="checkbox" id="bkSenhaOn"> Proteger o arquivo com senha</label>' +
      '<div id="bkSenhaBox" style="display:none;margin-top:6px;gap:6px;flex-direction:column">' +
      '<input type="password" id="bkSenha" autocomplete="new-password" placeholder="Senha (mínimo 8)" style="font-size:16px">' +
      '<input type="password" id="bkSenha2" autocomplete="new-password" placeholder="Repita a senha" style="font-size:16px">' +
      '<div class="note">A senha não fica guardada em lugar nenhum. Se esquecer, ninguém consegue abrir o arquivo — nem a equipe BW.</div></div>' +
      '<label style="display:flex;gap:8px;align-items:center;margin-top:6px;font-size:13px;text-transform:none;letter-spacing:0"><input type="checkbox" id="bkProxy"> Incluir as cópias leves dos vídeos (proxy) — o arquivo fica maior</label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
      '<button class="bw-btn bw-btn--vidro" id="bkTam" type="button">Ver o tamanho</button>' +
      '<button class="bw-btn bw-btn--vidro" id="bkFazer" type="button">⬇ Fazer backup agora</button>' +
      (temPasta ? '<button class="bw-btn bw-btn--vidro" id="bkPasta" type="button">📁 Guardar numa pasta</button>' : '') +
      '<label class="bw-btn bw-btn--vidro" style="position:relative;overflow:hidden" for="bkArq">⬆ Restaurar de um arquivo' +
      '<input type="file" id="bkArq" accept=".bwbackup,application/octet-stream" style="position:absolute;inset:0;opacity:0;cursor:pointer;font-size:16px"></label>' +
      '</div>' +
      '<label style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:13px;text-transform:none;letter-spacing:0"><input type="checkbox" id="bkTrocar"> Ao restaurar, trocar o que já existe neste aparelho (sem marcar, só devolve o que falta)</label>' +
      '<div class="bw-msg" id="bkMsg" style="margin-top:8px"></div>';
    var $ = function (id) { return document.getElementById(id); };
    var msg = function (t) { $("bkMsg").textContent = t || ""; };
    $("bkSenhaOn").onchange = function () { $("bkSenhaBox").style.display = this.checked ? "flex" : "none"; };
    function senhaEscolhida() {
      if (!$("bkSenhaOn").checked) return "";
      var a = $("bkSenha").value, b = $("bkSenha2").value;
      if (a.length < 8) throw new Error("a senha precisa de pelo menos 8 caracteres");
      if (a !== b) throw new Error("as duas senhas não são iguais");
      return a;
    }
    function limparSenha() { ["bkSenha", "bkSenha2"].forEach(function (i) { var e = $(i); if (e) e.value = ""; }); }
    var op = function () { return { proxies: $("bkProxy").checked, progresso: function (t) { msg(t); } }; };
    function ocupar(sim) { ["bkTam", "bkFazer", "bkPasta"].forEach(function (i) { var e = $(i); if (e) e.disabled = sim; }); }
    $("bkTam").onclick = async function () {
      ocupar(true);
      try { var J = await juntar({ proxies: $("bkProxy").checked }); msg(J.resumo.itens + " itens, " + J.resumo.arquivos + " fotos/vídeos/arquivos · ≈ " + mb(J.resumo.bytes)); }
      catch (e) { msg("Não consegui ler: " + ((e && e.message) || e)); }
      ocupar(false);
    };
    $("bkFazer").onclick = async function () {
      var senha; try { senha = senhaEscolhida(); } catch (e) { msg(e.message); return; }
      ocupar(true);
      try {
        var o = op(); o.senha = senha;
        var R = await paraBlob(o); limparSenha();
        var arq = new File([R.blob], nomeArquivo(), { type: "application/octet-stream" });
        if (cel && navigator.canShare && navigator.canShare({ files: [arq] })) {
          try { await navigator.share({ files: [arq], title: "Backup Brightway" }); } catch (e) { if (e && e.name === "AbortError") { msg("Backup pronto, mas não foi guardado."); ocupar(false); return; } }
        } else {
          var a = document.createElement("a"); a.href = URL.createObjectURL(arq); a.download = arq.name;
          document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
        }
        msg("✓ Backup pronto: " + arq.name + " (" + mb(arq.size) + (senha ? ", com senha" : "") + ").");
        if (window.BWAviso) window.BWAviso("✓ Backup do aparelho pronto");
      } catch (e) { limparSenha(); msg("Não deu para fazer o backup: " + ((e && e.message) || e)); }
      ocupar(false);
    };
    var bp = $("bkPasta");
    async function rotuloPasta() { var h = await pastaGuardada(); if (bp) bp.textContent = h ? "↻ Atualizar na pasta " + h.name : "📁 Guardar numa pasta"; return h; }
    if (bp) {
      rotuloPasta();
      bp.onclick = async function () {
        var senha; try { senha = senhaEscolhida(); } catch (e) { msg(e.message); return; }
        try {
          var h = await pastaGuardada();
          if (h && (await h.requestPermission({ mode: "readwrite" })) !== "granted") h = null;
          if (!h) { h = await window.showDirectoryPicker({ mode: "readwrite", id: "bwbackup" }); await guardarPasta(h); }
          ocupar(true);
          var o = op(); o.senha = senha;
          var cab = await paraPasta(h, o); limparSenha();
          msg("✓ Backup gravado em " + h.name + "/" + nomeArquivo() + " (" + mb(cab.tam) + (senha ? ", com senha" : "") + "). Os antigos ficam lá; apague os que não quiser.");
          if (window.BWAviso) window.BWAviso("✓ Backup gravado na pasta");
          rotuloPasta();
        } catch (e) { limparSenha(); if (!(e && e.name === "AbortError")) msg("Não deu para gravar na pasta: " + ((e && e.message) || e)); }
        ocupar(false);
      };
    }
    $("bkArq").onchange = async function () {
      var f = this.files && this.files[0]; this.value = "";
      if (!f) return;
      try {
        var cab = await lerCabecalho(f);
        var d = new Date(cab.criado), quando = d.toLocaleDateString("pt-BR") + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
        var senha = "";
        if (cab.enc) { senha = window.prompt("Este backup (" + quando + ") tem senha. Digite a senha:") || ""; if (!senha) return; }
        var trocar = $("bkTrocar").checked;
        if (!window.confirm("Restaurar o backup de " + quando + "?\n" + cab.resumo.itens + " itens, " + cab.resumo.arquivos + " fotos/vídeos/arquivos (≈ " + mb(cab.resumo.bytes) + ").\n\n" +
          (trocar ? "O que já existe neste aparelho com o mesmo nome vai ser TROCADO pelo do backup." : "Só entra o que falta neste aparelho; nada que já existe é trocado."))) return;
        ocupar(true);
        var r = await restaurar(f, { senha: senha, trocar: trocar, progresso: function (t) { msg(t); } });
        senha = "";
        msg("✓ Restaurado: " + r.itens + " itens" + (r.pulados ? " (" + r.pulados + " já existiam e ficaram como estavam)" : "") +
          (r.avisos.length ? ". Não entrou: " + r.avisos.join(", ") : "") + ". Abra as ferramentas de novo para ver.");
        if (window.BWAviso) window.BWAviso("✓ Backup do aparelho restaurado");
      } catch (e) { msg("Não deu para restaurar: " + ((e && e.message) || e)); }
      ocupar(false);
    };
  }

  window.BWBackupLocal = { juntar: juntar, paraBlob: paraBlob, paraPasta: paraPasta, lerCabecalho: lerCabecalho, restaurar: restaurar,
    montar: montar, esquecerPasta: esquecerPasta, nomeArquivo: nomeArquivo };
})();
