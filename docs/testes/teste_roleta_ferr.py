#!/usr/bin/env python3
"""Teste da ROLETA DE MODELOS no CRIADOR IA (biblioteca de convites) e no ÁLBUM 3D: no celular os modelos ficam numa faixa que rola para o LADO, em blocos
por assunto; o cartão que para no meio é aplicado na tela sozinho; a prévia continua à vista (presa no topo) e a página NÃO anda para baixo;
a faixa não é refeita ao trocar (a rolagem fica onde está); 🎲 SURPRESA leva a roleta até o modelo; no PC continua a grade com toque.
Uso (na raiz): python3 docs/testes/teste_roleta.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8886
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
FERR = [("criador.html", "#bib", ".cr-mod", "#cv", "document.querySelector('#tipos [data-v=convite]').click()"),
        ("album3d.html", "#alMods", ".al-md", "#alCv", "")]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for pag, faixa, card, cvs, prep in FERR:
        for largura, altura in ((390, 844), (1280, 900)):
            cel = largura < 500; print(f"\n=== {pag} {largura}px ===")
            ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=cel, is_mobile=cel); ctx.route("**/*", rota)
            pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
            pg.goto(BASE + pag); pg.wait_for_timeout(2500)
            if prep: pg.evaluate(prep); pg.wait_for_timeout(1500)
            pg.evaluate(f"document.querySelector('{faixa}').scrollIntoView({{block:'center'}})"); pg.wait_for_timeout(800)
            ehR = pg.evaluate(f"document.querySelector('{faixa}').classList.contains('bw-roleta')")
            on = lambda: pg.evaluate(f"(document.querySelector('{faixa} {card}.on')||{{getAttribute(){{return ''}}}}).getAttribute('data-mod')")
            if not cel:
                ok(not ehR, "PC: sem roleta")
                pg.locator(f"{faixa} {card}").nth(2).click(); pg.wait_for_timeout(500)
                ok(on() == pg.evaluate(f"document.querySelectorAll('{faixa} {card}')[2].getAttribute('data-mod')"), "PC: tocar aplica o modelo")
                ok(not erros, "sem erro de JS " + "; ".join(erros[:2])); ctx.close(); continue
            ok(ehR, "celular: modelos em roleta")
            ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na página")
            h = pg.evaluate(f"document.querySelector('{faixa}').getBoundingClientRect().height")
            ok(h < 320, f"faixa baixa ({round(h)} px)")
            cdp = ctx.new_cdp_session(pg)
            r = pg.evaluate(f"(()=>{{const q=document.querySelector('{faixa}').getBoundingClientRect();return [q.left+q.width*0.6,q.top+q.height*0.4]}})()")
            y0 = pg.evaluate("scrollY"); m0 = on(); sl0 = pg.evaluate(f"document.querySelector('{faixa}').scrollLeft")
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": r[0], "y": r[1]}]})
            for i in range(1, 13): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": r[0] - 230 * i / 12, "y": r[1]}]}); pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(1800)
            sl = pg.evaluate(f"document.querySelector('{faixa}').scrollLeft")
            ok(sl > sl0 + 80, f"a faixa andou para o lado ({round(sl0)} → {round(sl)})")
            meio = pg.evaluate(f"(document.querySelector('{faixa} .rl-meio')||{{getAttribute(){{return ''}}}}).getAttribute('data-mod')")
            m1 = on(); ok(m1 and m1 != m0, f"o modelo trocou sozinho ao parar ({m0} → {m1})"); ok(m1 == meio, "o aplicado é o do meio")
            ok(abs(pg.evaluate("scrollY") - y0) < 4, "a página não andou")
            ok(abs(pg.evaluate(f"document.querySelector('{faixa}').scrollLeft") - sl) < 40, "a faixa não voltou ao começo")
            cv = pg.evaluate(f"document.querySelector('{cvs}').getBoundingClientRect()")
            ok(cv["bottom"] > 40 and cv["top"] < altura - 40, "a prévia continua à vista")
            alvo = pg.evaluate(f"(()=>{{const l=[...document.querySelectorAll('{faixa} {card}')],m=l.indexOf(document.querySelector('{faixa} .rl-meio'));const e=l[m+1];const q=e.getBoundingClientRect();return [e.getAttribute('data-mod'),q.left+q.width/2,q.top+q.height/2]}})()")
            pg.touchscreen.tap(alvo[1], alvo[2]); pg.wait_for_timeout(1400)
            ok(on() == alvo[0], "tocar num cartão aplica")
            ok(not erros, "sem erro de JS " + "; ".join(erros[:2]))
            if pag == "album3d.html": pg.screenshot(path="/tmp/roleta-album.png")
            else: pg.screenshot(path="/tmp/roleta-criador.png")
            ctx.close()
    b.close()
srv.shutdown()
print(f"\n{'✅' if not falhas else '❌'} {len(falhas)} falhas")
