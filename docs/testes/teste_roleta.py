#!/usr/bin/env python3
"""Teste da ROLETA DE MODELOS (29/11, padrão do dono): no celular os modelos da FOTO COLAGEM ficam numa faixa que rola para o LADO, em blocos
por assunto; o cartão que para no meio é aplicado na tela sozinho; a prévia continua à vista (presa no topo) e a página NÃO anda para baixo;
a faixa não é refeita ao trocar (a rolagem fica onde está); 🎲 SURPRESA leva a roleta até o modelo; no PC continua a grade com toque.
Uso (na raiz): python3 docs/testes/teste_roleta.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8884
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
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((390, 844), (375, 667), (1280, 900)):
        cel = largura < 500; print(f"\n=== {largura}px ===")
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=cel, is_mobile=cel); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(900)
        ehR = pg.evaluate("document.getElementById('fcMods').classList.contains('bw-roleta')")
        if not cel:
            ok(not ehR, "PC: continua a grade (sem roleta)")
            ok(pg.evaluate("getComputedStyle(document.getElementById('fcMods')).display") == "grid", "PC: grade")
            ok(pg.locator("#fcMods .rl-bloco").count() >= 5, "PC: blocos por assunto")
            pg.locator("#fcMods .fc-md").nth(3).click(); pg.wait_for_timeout(300)
            ok(pg.evaluate("document.querySelectorAll('#fcMods .fc-md')[3].getAttribute('data-mod')") == pg.evaluate("__colagem.P().modelo"), "PC: tocar aplica o modelo")
            ok(not erros, "sem erro de JS " + "; ".join(erros[:2])); ctx.close(); continue
        ok(ehR, "celular: modelos em roleta")
        ok(pg.evaluate("(()=>{const m=document.getElementById('fcMods');return m.scrollWidth>m.clientWidth*3&&m.classList.contains('bwf-firme')})()"), "a faixa vai para o lado (rolagem própria, sem quique)")
        h = pg.evaluate("document.getElementById('fcMods').getBoundingClientRect().height")
        ok(h < 280, f"faixa baixa ({round(h)} px), não uma lista comprida")
        ok(pg.locator("#fcMods .rl-bloco").count() >= 5, "blocos por assunto na faixa")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na página")
        # a faixa inteira (cats + modelos) cabe na tela junto da prévia
        fundo = pg.evaluate("document.getElementById('fcMods').getBoundingClientRect().bottom")
        ok(fundo <= altura, f"modelos à vista sem rolar a página (fim em {round(fundo)} de {altura})")
        pg.evaluate("v=>{const s=document.getElementById('fcFmt');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}", "post"); pg.wait_for_timeout(700)
        fundo2 = pg.evaluate("document.getElementById('fcMods').getBoundingClientRect().bottom")
        ok(fundo2 <= altura, f"no Feed 4:5 (prévia mais alta) os modelos também cabem (fim em {round(fundo2)})")
        pg.evaluate("v=>{const s=document.getElementById('fcFmt');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}", "car45"); pg.wait_for_timeout(700)
        m0 = pg.evaluate("__colagem.P().modelo"); y0 = pg.evaluate("scrollY")
        n0 = pg.evaluate("document.querySelectorAll('#fcMods .fc-md').length")
        # arrastar a faixa para o lado com o dedo (CDP), 3 cartões
        cdp = ctx.new_cdp_session(pg)
        r = pg.evaluate("(()=>{const q=document.getElementById('fcMods').getBoundingClientRect();return [q.left+q.width*0.55,q.top+q.height*0.35]})()")
        def arrasta(x0, x1, y):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y}]})
            for i in range(1, 13): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 + (x1 - x0) * i / 12, "y": y}]}); pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        ok(pg.evaluate(f"!!document.elementFromPoint({r[0]},{r[1]}).closest('#fcMods')"), "o dedo cai na faixa")
        antesSL = pg.evaluate("document.getElementById('fcMods').scrollLeft")
        arrasta(r[0], r[0] - 260, r[1]); pg.wait_for_timeout(1600)
        sl = pg.evaluate("document.getElementById('fcMods').scrollLeft")
        ok(sl > antesSL + 100, f"a faixa andou para o lado ({round(antesSL)} → {round(sl)})")
        m1 = pg.evaluate("__colagem.P().modelo"); meio = pg.evaluate("(document.querySelector('#fcMods .rl-meio')||{}).getAttribute&&document.querySelector('#fcMods .rl-meio').getAttribute('data-mod')")
        ok(m1 != m0, f"o modelo trocou sozinho ao parar ({m0} → {m1})")
        ok(m1 == meio, "o modelo aplicado é o do meio da faixa")
        ok(abs(pg.evaluate("scrollY") - y0) < 4, "a página não andou (tela à vista)")
        ok(pg.evaluate("document.querySelectorAll('#fcMods .fc-md').length") == n0 and abs(pg.evaluate("document.getElementById('fcMods').scrollLeft") - sl) < 40, "a faixa não foi refeita (rolagem ficou)")
        cv = pg.evaluate("document.getElementById('fcCv').getBoundingClientRect()")
        ok(cv["top"] >= -2 and cv["bottom"] <= altura, "a prévia continua inteira na tela")
        # tocar num cartão: aplica e centraliza
        alvo = pg.evaluate("(()=>{const l=[...document.querySelectorAll('#fcMods .fc-md')],m=l.indexOf(document.querySelector('#fcMods .rl-meio'));const e=l[m+1];const q=e.getBoundingClientRect();return [e.getAttribute('data-mod'),q.left+q.width/2,q.top+q.height/2]})()")
        pg.touchscreen.tap(alvo[1], alvo[2]); pg.wait_for_timeout(1200)
        ok(pg.evaluate("__colagem.P().modelo") == alvo[0], "tocar num cartão aplica")
        ok(pg.evaluate("document.querySelector('#fcMods .rl-meio').getAttribute('data-mod')") == alvo[0], "e ele vai para o meio")
        # surpresa
        pg.click("#fcSorte"); pg.wait_for_timeout(1300)
        ok(pg.evaluate("document.querySelector('#fcMods .rl-meio').getAttribute('data-mod')") == pg.evaluate("__colagem.P().modelo"), "🎲 SURPRESA leva a roleta até o modelo")
        # trocar de aba e voltar: a roleta não escolhe nada sozinha e volta ao modelo atual
        mAt = pg.evaluate("__colagem.P().modelo")
        pg.click('#fcAbas [data-aba="fot"]'); pg.wait_for_timeout(900); pg.click('#fcAbas [data-aba="mod"]'); pg.wait_for_timeout(900)
        ok(pg.evaluate("__colagem.P().modelo") == mAt, "trocar de aba não troca o modelo")
        ok(pg.evaluate("(document.querySelector('#fcMods .rl-meio')||{getAttribute(){}}).getAttribute('data-mod')") == mAt, "ao voltar, o modelo atual está no meio")
        # filtro de assunto refaz e continua em roleta
        pg.evaluate("document.querySelector('#fcCats [data-cat=\"casamento\"]').click()"); pg.wait_for_timeout(500)
        ok(pg.evaluate("document.getElementById('fcMods').classList.contains('bw-roleta')") and pg.locator("#fcMods .rl-bloco").count() == 0, "assunto escolhido: faixa só dele, sem blocos")
        pg.screenshot(path="/tmp/roleta-cel.png")
        ok(not erros, "sem erro de JS " + "; ".join(erros[:2])); ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
