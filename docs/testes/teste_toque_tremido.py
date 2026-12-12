#!/usr/bin/env python3
"""Teste local do TOQUE TREMIDO (11/12/2026, dono no iPhone: "no Motion os botões de ajuste e inserir mídia ficam travados").
No iPhone o dedo "parado" manda touchmove de 1–5 px; a faixa de ferramentas (BWFerr.faixaFirme) cancela o começo do gesto para a tela não
quicar e o Safari deixava de entregar o clique. Confere, com toque de verdade (CDP) e tremor de 2–5 px, no Motion e no editor de vídeo:
o botão responde UMA vez (nem zero, nem duas), a setinha ‹ não cobre o 1º botão ao abrir, arrastar a faixa continua rolando sem clicar,
e o botão ESCOLHER IMAGEM do Motion é o próprio seletor de arquivos (regra 203).
Uso (na raiz): python3 docs/testes/teste_toque_tremido.py"""
import http.server, os, socketserver, threading, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8937
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return {select(){return this},eq(){return this},then(r){r({data:[],error:null})}}},rpc:async()=>({data:null,error:null}),channel(){return {on(){return this},subscribe(){return this}}}}}};"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def toque(cdp, x, y, tremor=((2, 1), (3, -2), (4, 2)), espera=30):
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
    for dx, dy in tremor:
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + dx, "y": y + dy}]})
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
CONTA = """()=>{window.__cl=0; document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('.ma-f,.va-f')) window.__cl++; });}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for pag, faixa, bot, folha in (("motion.html", "#maFaixa", ".ma-f", "#maSheet"), ("video.html", "#vaFaixa", ".va-f", "#vaSheet")):
        print(f"\n=== {pag} (iPhone 13) ===")
        cx = b.new_context(**p.devices["iPhone 13"], service_workers="block"); pg = cx.new_page(); pg.route("**/*", rota); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(f"http://127.0.0.1:{PORTA}/{pag}"); pg.wait_for_selector(faixa, timeout=15000); pg.wait_for_timeout(1500)
        cdp = cx.new_cdp_session(pg); pg.evaluate(CONTA)
        r = pg.evaluate(f"""()=>{{const f=document.querySelector({faixa!r}), b=f.querySelector({bot!r}).getBoundingClientRect(), e=document.elementFromPoint(b.left+10,b.top+b.height/2); return {{sl:f.scrollLeft, em:!!(e&&e.closest({bot!r})), x:b.left+10, y:b.top+b.height/2, cx:b.left+b.width/2}};}}""")
        ok(r["sl"] == 0, f"a faixa abre no começo (rolagem {r['sl']})")
        ok(r["em"], "a beirada esquerda do 1º botão é do botão (a setinha ‹ não cobre)")
        toque(cdp, r["x"], r["y"]); pg.wait_for_timeout(700)
        n = pg.evaluate("window.__cl"); aberta = pg.evaluate(f"!document.querySelector({folha!r}).hidden")
        ok(n == 1, f"toque tremido no 1º botão = UM clique (vieram {n})")
        ok(aberta, "o 1º botão abriu a folha dele")
        # toque parado (sem tremor) também é um clique só
        pg.evaluate(f"document.querySelector({folha!r}+' [aria-label=Pronto]').click(); window.__cl=0"); pg.wait_for_timeout(300)
        toque(cdp, r["cx"], r["y"], tremor=()); pg.wait_for_timeout(700)
        ok(pg.evaluate("window.__cl") == 1, f"toque parado = UM clique (vieram {pg.evaluate('window.__cl')})")
        pg.evaluate(f"(document.querySelector({folha!r}+' [aria-label=Pronto]')||{{click(){{}}}}).click(); window.__cl=0"); pg.wait_for_timeout(300)
        # arrastar a faixa rola e NÃO clica
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 300, "y": r["y"]}]})
        for dx in (10, 40, 90, 150, 200):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 300 - dx, "y": r["y"]}]}); pg.wait_for_timeout(16)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(900)
        ok(pg.evaluate(f"document.querySelector({faixa!r}).scrollLeft") > 60, "arrastar a faixa para o lado rola as ferramentas")
        ok(pg.evaluate("window.__cl") == 0 and pg.evaluate(f"document.querySelector({folha!r}).hidden"), "arrastar não clica em nada")
        if pag == "motion.html":
            pg.evaluate("document.querySelector('#moLib [data-add=\"foto\"]').click()"); pg.wait_for_timeout(500)
            pg.evaluate("window.MOApp.abrir('mo_conteudo')"); pg.wait_for_timeout(400)
            q = pg.evaluate("""()=>{const s=document.querySelector('#maSheetCorpo .mo-arq'); if(!s) return null; const r=s.getBoundingClientRect(), e=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return {vis:r.width>20&&r.height>20, tag:e&&e.tagName, tipo:e&&e.type, x:r.left+r.width/2, y:r.top+r.height/2};}""")
            ok(bool(q) and q["vis"], "ESCOLHER IMAGEM aparece na folha EDITAR")
            ok(bool(q) and q["tag"] == "INPUT" and q["tipo"] == "file", "o dedo no ESCOLHER IMAGEM cai no próprio seletor de arquivos")
            if q:
                with pg.expect_file_chooser(timeout=4000) as fc: pg.touchscreen.tap(q["x"], q["y"])
                png = "/tmp/teste_tremido.png"
                pg.evaluate("()=>{}"); import base64
                open(png, "wb").write(base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAEklEQVR4nGP8z8DAwMDEgAoGigsAOpgBE0X3dVQAAAAASUVORK5CYII="))
                fc.value.set_files(png); pg.wait_for_timeout(900)
                ok(pg.evaluate("(()=>{const e=BWMotionEditor, it=e.item(e.sel()); return !!(it&&it.props&&/^data:image/.test(it.props.src||''));})()"), "a imagem escolhida entra no item")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0][:120] if erros else ""))
        cx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas)))
sys.exit(1 if falhas else 0)
