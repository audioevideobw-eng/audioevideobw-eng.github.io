#!/usr/bin/env python3
"""Teste do BACKUP NO APARELHO (01/12/2026 — assets/bw-backup-local.js).
  1. Põe no aparelho bancos parecidos com os das ferramentas (keyPath, chave de fora, Blob, File, ArrayBuffer, Float32Array, Date, Map)
     + preferências ui_* + itens que NUNCA podem ir (sessão do login, chaves de IA, certificado digital).
  2. Faz o backup SEM senha e COM senha → apaga tudo → restaura → confere byte a byte.
  3. Senha errada é recusada; arquivo cortado é recusado; arquivo que não é backup é recusado.
  4. Restaurar sem "trocar" não muda o que já existe; com "trocar" muda.
  5. O arquivo não tem a sessão, as chaves de IA nem o certificado; nenhuma chamada de rede durante tudo.
  6. A tela (montar) aparece em 1280 e 390 sem estouro e sem erro; o botão de restaurar é um input de arquivo de verdade (iPhone).
Uso (na raiz): python3 docs/testes/teste_backup_local.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORTA = 8957
URL = f"http://127.0.0.1:{PORTA}/termos.html"

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()

PREP = r"""
async () => {
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const abrir = (n, v, up) => new Promise((ok, no) => { const r = indexedDB.open(n, v); r.onupgradeneeded = () => up(r.result); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const grava = (db, st, v, k) => new Promise((ok, no) => { const t = db.transaction(st, "readwrite"); k === undefined ? t.objectStore(st).put(v) : t.objectStore(st).put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); });
  const big = new Uint8Array(5 * 1024 * 1024 + 123); for (let i = 0; i < big.length; i++) big[i] = (i * 31 + 7) & 255;
  let db = await abrir("bw_video", 2, d => { d.createObjectStore("midias", { keyPath: "id" }); d.createObjectStore("proxies"); d.createObjectStore("cfg"); });
  await grava(db, "midias", { id: "m1", nome: "take 1", arq: new File([big], "take1.mp4", { type: "video/mp4", lastModified: 1700000000000 }), criado: new Date(1700000000000), sub: { lista: [1, "a", null] } });
  await grava(db, "midias", { id: "m2", nome: "som", buf: new Uint8Array([1, 2, 3, 250]).buffer, onda: new Float32Array([0.5, -0.25, 1]), mapa: new Map([["a", 1]]) });
  await grava(db, "proxies", new Blob(["proxy-leve"], { type: "video/mp4" }), "m1");
  await grava(db, "cfg", { pasta: "x" }, "minhaPasta");
  db.close();
  db = await abrir("bw_fotos_rec", 1, d => { const s = d.createObjectStore("rec", { keyPath: "id", autoIncrement: true }); s.createIndex("quando", "quando"); });
  await grava(db, "rec", { id: 7, quando: 5, img: new Blob(["foto-png"], { type: "image/png" }) });
  db.close();
  db = await abrir("bw_cert", 1, d => d.createObjectStore("c"));
  await grava(db, "c", new Blob(["CERTIFICADO-SECRETO"]), "pfx"); db.close();
  localStorage.setItem("ui_modo", "suave");
  localStorage.setItem("ui_minhas_ias", '{"cf":"CHAVE-SECRETA-IA"}');
  localStorage.setItem("sb-zdtnetplvdonogmdvarx-auth-token", '{"access_token":"TOKEN-SECRETO"}');
  localStorage.setItem("bw_neg_fluxo_v1", '[["x"]]');
  return big.length;
}
"""

APAGAR = r"""
async () => {
  for (const n of ["bw_video", "bw_fotos_rec"]) await new Promise(ok => { const r = indexedDB.deleteDatabase(n); r.onsuccess = r.onerror = r.onblocked = ok; });
  localStorage.removeItem("ui_modo");
  return true;
}
"""

CONFERE = r"""
async () => {
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const db = await new Promise((ok, no) => { const r = indexedDB.open("bw_video"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const st = db.transaction(["midias", "proxies", "cfg"]).objectStore("midias");
  const m1 = await req(st.get("m1")), m2 = await req(st.get("m2"));
  const px = await req(db.transaction("proxies").objectStore("proxies").get("m1"));
  const cfg = await req(db.transaction("cfg").objectStore("cfg").get("minhaPasta"));
  const ver = db.version; db.close();
  const bytes = new Uint8Array(await m1.arq.arrayBuffer()); let ok = bytes.length === 5 * 1024 * 1024 + 123;
  for (let i = 0; ok && i < bytes.length; i += 997) if (bytes[i] !== ((i * 31 + 7) & 255)) ok = false;
  const f = await new Promise((o, n) => { const r = indexedDB.open("bw_fotos_rec"); r.onsuccess = () => o(r.result); r.onerror = () => n(r.error); });
  const rs = f.transaction("rec").objectStore("rec"); const foto = await req(rs.get(7)); const idx = Array.from(rs.indexNames); f.close();
  return {
    ver, bytesOk: ok, ehFile: m1.arq instanceof File, nome: m1.arq.name, tipo: m1.arq.type, lm: m1.arq.lastModified,
    data: m1.criado instanceof Date && m1.criado.getTime() === 1700000000000, sub: JSON.stringify(m1.sub),
    buf: Array.from(new Uint8Array(m2.buf)).join(","), onda: m2.onda instanceof Float32Array ? Array.from(m2.onda).join(",") : String(m2.onda),
    mapa: m2.mapa instanceof Map ? m2.mapa.get("a") : null, proxy: px ? await px.text() : null, cfg: cfg && cfg.pasta,
    foto: foto ? await foto.img.text() : null, idx: idx.join(","), modo: localStorage.getItem("ui_modo")
  };
}
"""

falhas = []
def ok(cond, txt):
    print(("✓ " if cond else "✗ ") + txt)
    if not cond: falhas.append(txt)

with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox"])
    ctx = nav.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    pg = ctx.new_page()
    erros, rede = [], []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.route("**/*supabase*js*", lambda r: r.fulfill(status=200, body="", content_type="application/javascript"))
    pg.goto(URL); pg.wait_for_timeout(600)
    pg.add_script_tag(url="assets/bw-backup-local.js")
    pg.on("request", lambda r: rede.append(r.url) if not r.url.startswith(("http://127.0.0.1", "blob:", "data:")) else None)
    pg.evaluate(PREP)

    # 1) tamanho / resumo
    res = pg.evaluate("async () => (await BWBackupLocal.juntar({})).resumo")
    ok(res["bancos"] == 2, f"só os 2 bancos das ferramentas entram (certificado fica de fora) — {res['bancos']}")
    ok(res["itens"] == 4, f"4 itens (sem o proxy) — {res['itens']}")

    # 2) backup sem senha, com proxy, conferindo o conteúdo do arquivo
    info = pg.evaluate("""async () => { const r = await BWBackupLocal.paraBlob({proxies:true}); window.__semSenha = r.blob;
      const t = new TextDecoder().decode(await r.blob.slice(0, Math.min(r.blob.size, 400000)).arrayBuffer());
      const tudo = new TextDecoder('latin1').decode(await r.blob.arrayBuffer());
      return {tam: r.blob.size, cab: r.cab, token: tudo.includes('TOKEN-SECRETO'), ia: tudo.includes('CHAVE-SECRETA-IA'), cert: tudo.includes('CERTIFICADO-SECRETO'),
              conta: tudo.includes('bw_neg_fluxo_v1'), modo: t.includes('ui_modo')}; }""")
    ok(info["tam"] > 5 * 1024 * 1024, f"arquivo tem o vídeo inteiro ({info['tam']} bytes)")
    ok(not info["token"], "a sessão do login NÃO vai no arquivo")
    ok(not info["ia"], "as chaves de IA NÃO vão no arquivo")
    ok(not info["cert"], "o certificado digital NÃO vai no arquivo")
    ok(not info["conta"], "os dados da conta (que já têm backup na nuvem) não vão no arquivo")
    ok(info["modo"], "as preferências ui_* vão no arquivo")
    ok(info["cab"]["enc"] is None and info["cab"]["resumo"]["itens"] == 5, "cabeçalho certo (sem senha, 5 itens com o proxy)")

    pg.evaluate(APAGAR)
    r = pg.evaluate("async () => BWBackupLocal.restaurar(new File([window.__semSenha], 'b.bwbackup'), {})")
    ok(r["itens"] == 5 and not r["avisos"], f"restaurou 5 itens sem avisos — {r}")
    c = pg.evaluate(CONFERE)
    ok(c["bytesOk"] and c["ehFile"] and c["nome"] == "take1.mp4" and c["tipo"] == "video/mp4" and c["lm"] == 1700000000000, "vídeo volta igual (bytes, nome, tipo, data)")
    ok(c["data"] and c["sub"] == '{"lista":[1,"a",null]}', "data e objetos dentro voltam iguais")
    ok(c["buf"] == "1,2,3,250" and c["onda"] == "0.5,-0.25,1" and c["mapa"] == 1, "ArrayBuffer, Float32Array e Map voltam iguais")
    ok(c["proxy"] == "proxy-leve" and c["cfg"] == "x", "loja com chave de fora (proxies, cfg) volta")
    ok(c["foto"] == "foto-png" and c["idx"] == "quando", "foto e índice do banco voltam")
    ok(c["ver"] == 2, "banco recriado com a versão certa (2) — a ferramenta abre sem erro")
    ok(c["modo"] == "suave", "preferência ui_modo voltou")

    # 3) com senha
    pg.evaluate("async () => { const r = await BWBackupLocal.paraBlob({senha:'minhaSenha123'}); window.__comSenha = r.blob; }")
    pg.evaluate(APAGAR)
    claro = pg.evaluate("async () => new TextDecoder('latin1').decode(await window.__comSenha.arrayBuffer()).includes('take1.mp4')")
    ok(not claro, "com senha o conteúdo fica embaralhado (o nome do arquivo não aparece)")
    e1 = pg.evaluate("async () => { try { await BWBackupLocal.restaurar(new File([window.__comSenha],'b'), {senha:'errada'}); return 'passou'; } catch(e) { return e.message; } }")
    ok(e1 == "senha errada", f"senha errada recusada — {e1}")
    e2 = pg.evaluate("async () => { try { await BWBackupLocal.restaurar(new File([window.__comSenha],'b'), {}); return 'passou'; } catch(e) { return e.message; } }")
    ok("senha" in e2, f"sem senha recusado — {e2}")
    e3 = pg.evaluate("async () => { const b = window.__comSenha; try { await BWBackupLocal.restaurar(new File([b.slice(0, b.size - 100)],'b'), {senha:'minhaSenha123'}); return 'passou'; } catch(e) { return e.message; } }")
    ok("danificado" in e3, f"arquivo cortado recusado — {e3}")
    e4 = pg.evaluate("async () => { try { await BWBackupLocal.restaurar(new File(['oi tudo bem'],'b'), {}); return 'passou'; } catch(e) { return e.message; } }")
    ok("não é um backup" in e4, f"arquivo qualquer recusado — {e4}")
    r = pg.evaluate("async () => BWBackupLocal.restaurar(new File([window.__comSenha],'b'), {senha:'minhaSenha123'})")
    c = pg.evaluate(CONFERE)
    ok(r["itens"] == 4 and c["bytesOk"] and c["buf"] == "1,2,3,250", "com a senha certa volta tudo igual")
    ok(c["proxy"] is None, "proxy fica de fora quando não marcado")

    # 4) não trocar × trocar
    pg.evaluate("""async () => { const db = await new Promise(o => { const r = indexedDB.open('bw_video'); r.onsuccess = () => o(r.result); });
      await new Promise(o => { const t = db.transaction('midias','readwrite'); t.objectStore('midias').put({id:'m1', nome:'EDITADO'}); t.oncomplete = o; }); db.close(); }""")
    r = pg.evaluate("async () => BWBackupLocal.restaurar(new File([window.__semSenha],'b'), {})")
    nome = pg.evaluate("""async () => { const db = await new Promise(o => { const r = indexedDB.open('bw_video'); r.onsuccess = () => o(r.result); });
      const v = await new Promise(o => { const q = db.transaction('midias').objectStore('midias').get('m1'); q.onsuccess = () => o(q.result); }); db.close(); return v.nome; }""")
    ok(nome == "EDITADO" and r["pulados"] >= 1, f"sem 'trocar' o que já existe fica como estava ({nome}, pulados {r['pulados']})")
    pg.evaluate("async () => BWBackupLocal.restaurar(new File([window.__semSenha],'b'), {trocar:true})")
    nome = pg.evaluate("""async () => { const db = await new Promise(o => { const r = indexedDB.open('bw_video'); r.onsuccess = () => o(r.result); });
      const v = await new Promise(o => { const q = db.transaction('midias').objectStore('midias').get('m1'); q.onsuccess = () => o(q.result); }); db.close(); return v.nome; }""")
    ok(nome == "take 1", f"com 'trocar' volta o do backup ({nome})")

    ok(not rede, f"nenhuma chamada de rede durante backup e restauração — {rede[:3]}")

    # 6) tela
    for w in (1280, 390):
        pg.set_viewport_size({"width": w, "height": 860})
        pg.evaluate("() => { let d = document.getElementById('tBk'); if (!d) { d = document.createElement('div'); d.id = 'tBk'; d.style.padding = '12px'; (document.querySelector('.wrap') || document.body).prepend(d); } BWBackupLocal.montar(d); }")
        pg.wait_for_timeout(200)
        ok(pg.locator("#bkFazer").is_visible() and pg.locator("#bkArq").count() == 1, f"{w}px: botões aparecem")
        larg = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        ok(larg <= 0, f"{w}px: sem estouro ({larg})")
        alvo = pg.evaluate("""() => { const l = document.querySelector('label[for=bkArq]').getBoundingClientRect();
          const e = document.elementFromPoint(l.left + l.width / 2, l.top + l.height / 2); return e && e.id; }""")
        ok(alvo == "bkArq", f"{w}px: o toque em RESTAURAR cai no seletor de arquivo de verdade ({alvo})")
        pg.click("#bkSenhaOn"); pg.fill("#bkSenha", "curta"); pg.fill("#bkSenha2", "curta"); pg.click("#bkFazer"); pg.wait_for_timeout(200)
        ok("8 caracteres" in pg.inner_text("#bkMsg"), f"{w}px: senha curta recusada na tela")
        pg.fill("#bkSenha", "minhaSenha123"); pg.fill("#bkSenha2", "outraSenha12"); pg.click("#bkFazer"); pg.wait_for_timeout(200)
        ok("não são iguais" in pg.inner_text("#bkMsg"), f"{w}px: senhas diferentes recusadas")
        pg.click("#bkSenhaOn")
        with pg.expect_download(timeout=20000) as d:
            pg.click("#bkFazer")
        arq = d.value
        ok(arq.suggested_filename.endswith(".bwbackup"), f"{w}px: baixa {arq.suggested_filename}")
        pg.wait_for_timeout(300)
        ok("Backup pronto" in pg.inner_text("#bkMsg"), f"{w}px: mensagem de pronto")
        caminho = arq.path()
        pg.evaluate(APAGAR)
        pg.once("dialog", lambda dl: dl.accept())
        pg.set_input_files("#bkArq", caminho); pg.wait_for_timeout(1500)
        ok("Restaurado" in pg.inner_text("#bkMsg"), f"{w}px: restaurar pela tela — {pg.inner_text('#bkMsg')[:90]}")
        ok(pg.evaluate(CONFERE)["bytesOk"], f"{w}px: vídeo voltou pela tela")

    ok(not erros, f"sem erros de JavaScript — {erros[:2]}")
    nav.close()
srv.shutdown()
print("\n" + ("0 falhas ✅" if not falhas else f"{len(falhas)} falha(s) ❌"))
raise SystemExit(1 if falhas else 0)
