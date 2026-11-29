#!/usr/bin/env python3
"""Teste do BOTÃO PADRÃO DAS FERRAMENTAS (29/11, dono): vidro em relevo SEM fundo colorido (inclusive o principal e o ligado), luz âmbar ao passar o
mouse e ao tocar (.bw-luz no toque), e o botão de SALVAR fica VERDE (.bw-salvo) quando o aviso de sucesso chega — e não fica verde no erro.
Uso (na raiz): python3 docs/testes/teste_botoes.py"""
import http.server, os, socketserver, threading, re
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8885
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return {select(){return this},eq(){return this},maybeSingle:async()=>({data:null}),upsert:async()=>({}),then:r=>r({data:[]})}},rpc:async()=>({data:null}),channel(){return {on(){return this},subscribe(){return this}}},removeChannel(){}}}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def colorido(bg):   # algum tom não-cinza no fundo = fundo colorido
    for r, g, b in re.findall(r"rgba?\((\d+),\s*(\d+),\s*(\d+)", bg):
        r, g, b = int(r), int(g), int(b)
        if max(r, g, b) - min(r, g, b) > 30: return True
    return False
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for pag, sels in (("colagem.html", ["#fcBaixar", "#fcSorte", "#fcTocar"]), ("video.html", [".ve-bt"]), ("telas.html", [".tl-bt"]), ("fotos.html", [".bw-btn"])):
        print(f"\n=== {pag} ===")
        ctx = b.new_context(viewport={"width": 1280, "height": 860}, service_workers="block"); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + pag); pg.wait_for_timeout(1500)
        for sel in sels:
            el = pg.locator(sel + ":visible").first
            if not el.count(): continue
            bg = el.evaluate("e=>getComputedStyle(e).backgroundImage+' '+getComputedStyle(e).backgroundColor")
            ok(not colorido(bg), f"{sel}: vidro sem fundo colorido")
            el.hover(force=True); pg.wait_for_timeout(250)
            sh = el.evaluate("e=>getComputedStyle(e).boxShadow")
            ok("255, 181, 71" in sh, f"{sel}: acende ao passar o mouse")
        ok(not erros, "sem erro de JS " + "; ".join(erros[:1])); ctx.close()
    # toque acende + salvar fica verde (celular)
    print("\n=== toque e salvar (390 px) ===")
    ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True, is_mobile=True); ctx.route("**/*", rota)
    pg = ctx.new_page(); pg.goto(BASE + "colagem.html"); pg.wait_for_timeout(1500)
    pg.evaluate("""(()=>{const w=document.querySelector('.fc-topo');
      const a=document.createElement('button');a.className='fc-bt';a.id='tSalvar';a.textContent='💾 SALVAR';a.onclick=()=>BWAviso('✓ Salvo.');w.appendChild(a);
      const e=document.createElement('button');e.className='fc-bt';e.id='tErro';e.textContent='SALVAR';e.onclick=()=>BWAviso.erro('Não deu para salvar.');w.appendChild(e);
      const n=document.createElement('button');n.className='fc-bt';n.id='tNada';n.textContent='OUTRA COISA';n.onclick=()=>BWAviso('✓ Feito.');w.appendChild(n);})()""")
    pg.locator("#tSalvar").scroll_into_view_if_needed(); bx = pg.locator("#tSalvar").bounding_box()
    cdp = ctx.new_cdp_session(pg)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": bx["x"] + 10, "y": bx["y"] + 10}]})
    pg.wait_for_timeout(60); luz = pg.evaluate("document.getElementById('tSalvar').classList.contains('bw-luz')")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(120)
    ok(luz, "o toque acende o botão (.bw-luz)")
    ok(pg.evaluate("document.getElementById('tSalvar').classList.contains('bw-salvo')"), "SALVAR + aviso de sucesso = verde")
    bc = pg.evaluate("[getComputedStyle(document.getElementById('tSalvar')).borderTopColor, document.getElementById('tSalvar').className]"); ok("208, 138" in bc[0], f"a borda fica verde {bc}")
    pg.wait_for_timeout(2100); ok(not pg.evaluate("document.getElementById('tSalvar').classList.contains('bw-salvo')"), "o verde some sozinho")
    pg.locator("#tErro").tap(); pg.wait_for_timeout(200); ok(not pg.evaluate("document.getElementById('tErro').classList.contains('bw-salvo')"), "erro ao salvar: não fica verde")
    pg.locator("#tNada").tap(); pg.wait_for_timeout(200); ok(not pg.evaluate("document.getElementById('tNada').classList.contains('bw-salvo')"), "botão que não salva: não fica verde")
    pg.screenshot(path="/tmp/botoes-cel.png"); ctx.close(); b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
