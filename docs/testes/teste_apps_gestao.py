#!/usr/bin/env python3
"""Teste dos apps BW GESTÃO NEGÓCIO e BW GESTÃO CASA (29/11): abrem sozinhos (?app=), com o assistente, os lançamentos e o painel
travados no ambiente do app (sem a aba do outro), e os links das páginas do app continuam dentro do app. Uso: python3 docs/testes/teste_apps_gestao.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8887
STUB = ("window.supabase={createClient:function(){var u={id:'u1',email:'teste@exemplo.com'};return {auth:{getSession:async()=>({data:{session:{user:u}}}),getUser:async()=>({data:{user:u}}),"
        "onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}},signOut:async()=>({})},from(){var q={select(){return q},eq(){return q},order(){return q},limit(){return q},range(){return q},in(){return q},"
        "maybeSingle:async()=>({data:null}),single:async()=>({data:null}),upsert:async()=>({}),insert:async()=>({}),then:r=>r({data:[]})};return q},rpc:async()=>({data:null}),channel(){return {on(){return this},subscribe(){return this}}},removeChannel(){},"
        "storage:{from(){return {list:async()=>({data:[]})}}}}}};")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "chart.js" in u: return r.fulfill(body="window.Chart=function(){return {destroy(){},update(){}}};", content_type="application/javascript")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        cel = larg < 500
        for app, amb, inicio in (("negocio", "pj", "negocio.html"), ("casa", "pf", "casa.html")):
            print(f"\n=== {app} {larg}px ===")
            ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", is_mobile=cel, has_touch=cel); ctx.route("**/*", rota)
            pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
            pg.goto(BASE + inicio + "?app=" + app); pg.wait_for_timeout(2500)
            ok(pg.evaluate("document.documentElement.classList.contains('bw-solo')"), "abre como app sozinho")
            ok(pg.locator("#bwSoloBarra").is_visible(), "barra do app à vista")
            ok(not pg.locator(".bw-topo").first.is_visible() if pg.locator(".bw-topo").count() else True, "sem o topo da plataforma")
            ok(pg.evaluate("!!document.querySelector('.bwg-fab') && getComputedStyle(document.querySelector('.bwg-fab')).display!=='none'"), "o assistente virtual continua")
            ok(pg.evaluate("document.documentElement.getAttribute('data-amb')") == amb, f"ambiente {amb}")
            # link para os lançamentos vai travado no ambiente e no app
            pg.goto(BASE + "lancamentos.html?app=" + app); pg.wait_for_timeout(2500)
            ok(f"a={amb}" in pg.url and f"app={app}" in pg.url, f"lançamentos abre travado em {amb} ({pg.url.split('/')[-1]})")
            ok(not pg.locator("#lcAbas").is_visible(), "sem a aba do outro ambiente nos lançamentos")
            ok(pg.evaluate("document.documentElement.getAttribute('data-amb')") == amb, "lançamentos no ambiente certo")
            pg.goto(BASE + "financeiro-painel.html?app=" + app); pg.wait_for_timeout(2500)
            ok(f"a={amb}" in pg.url, "painel travado no ambiente")
            ok(not pg.locator("#fpAbas").is_visible(), "painel sem a aba do outro ambiente")
            ok(pg.locator("#bwSoloBarra").count() == 1, "painel com a barra do app")
            # link de dentro continua no app
            pg.goto(BASE + inicio + "?app=" + app); pg.wait_for_timeout(2000)
            h = pg.evaluate("BWSolo.comApp('lancamentos.html?a=pj')")
            ok(h.startswith("lancamentos.html?a=" + amb) and "app=" + app in h, f"link dos lançamentos vira {h}")
            ok(pg.evaluate("BWSolo.comApp('marketing.html')") == "marketing.html", "link de fora não muda")
            ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro")
            ok(not erros, "sem erro de JS " + "; ".join(erros[:2]))
            ctx.close()
    # Central lista os 2 apps
    ctx = b.new_context(viewport={"width": 1280, "height": 860}, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); pg.goto(BASE + "central.html"); pg.wait_for_timeout(2000)
    ok(pg.locator('[data-app="negocio"]').count() >= 1 and pg.locator('[data-app="casa"]').count() >= 1, "BW HUB PRO mostra os dois apps de gestão")
    pg.evaluate("BWApps.desinstalar('negocio')"); pg.goto(BASE + "casa.html"); pg.wait_for_timeout(1800)
    ok(pg.evaluate("[...document.querySelectorAll('a.bw-item')].filter(a=>/negocio\\.html/.test(a.getAttribute('href'))).every(a=>a.style.display==='none')"), "sem o app de negócio, some Minha empresa do menu")
    pg.goto(BASE + "negocio.html"); pg.wait_for_timeout(1800)
    ok(pg.locator("#bwaPortao").is_visible(), "abrir a página do negócio desinstalado oferece instalar")
    pg.evaluate("BWApps.instalarTudo()"); ctx.close()
    b.close()
srv.shutdown()
print(f"\n{'✅' if not falhas else '❌'} {len(falhas)} falhas")
