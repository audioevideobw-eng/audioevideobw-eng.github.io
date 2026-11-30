#!/usr/bin/env python3
"""INÍCIO DE CADA APP (29/11): app-inicio.html?app=ID abre como app sozinho (barra do app, sem a plataforma), com o assistente,
a vitrine, a faixa do que dá para fazer, os passos e atalhos — para TODOS os apps do catálogo, em 1280 e 390, sem erro e sem estouro.
Uso: python3 docs/testes/teste_app_inicio.py"""
import http.server, os, socketserver, threading, re
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8891
STUB = open(os.path.join(os.path.dirname(__file__), "teste_apps_gestao.py")).read().split("STUB = ")[1].split("\nclass Q")[0]
STUB = eval(STUB)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
IDS = re.findall(r'\{ id: "([\w-]+)",', open("assets/bw-apps.js").read())
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    return r.abort()
falhas = []
def ok(c, m):
    if not c: print("  ✗ " + m); falhas.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        for i in IDS:
            pg.goto(BASE + "app-inicio.html?app=" + i); pg.wait_for_timeout(900)
            ok(pg.evaluate("document.documentElement.classList.contains('bw-solo')") and pg.locator("#bwSoloBarra").is_visible(), f"{i} {larg}: abre como app sozinho")
            ok(pg.locator(".ai-hero h1").is_visible() and pg.locator(".ai-card").count() >= 4 and pg.locator(".ai-passos li").count() == 3, f"{i} {larg}: vitrine, cartões e passos")
            ok(pg.locator("#bpTexto").count() == 1 and pg.locator(".ai-chip").count() == 3, f"{i} {larg}: caixa do assistente com 3 pedidos")
            ok(pg.evaluate("!!document.querySelector('.bwg-fab') && getComputedStyle(document.querySelector('.bwg-fab')).display!=='none'"), f"{i} {larg}: robô do assistente à vista")
            h = pg.get_attribute("#aiComecar", "href"); ok(h and ".html" in h, f"{i}: COMEÇAR aponta para o app ({h})")
            ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, f"{i} {larg}: sem estouro")
        pg.goto(BASE + "app-inicio.html?app=pdf"); pg.wait_for_timeout(900)
        ok(pg.get_attribute("#aiComecar", "href") == "pdf.html?app=pdf", "PDF: COMEÇAR abre o PDF sozinho")
        pg.click(".ai-chip >> nth=0"); ok(len(pg.input_value("#bpTexto")) > 5, "tocar num pedido pronto preenche a caixa do assistente")
        ok(pg.get_attribute(".bw-solo-nome a", "href") == "app-inicio.html?app=pdf", "o nome na barra volta para o início do app")
        pg.goto(BASE + "app-inicio.html?app=negocio"); pg.wait_for_timeout(1500)
        ok(pg.locator("#ambKpis .amb-kpi").count() == 5, "Gestão Negócio: os números do mês da empresa")
        pg.goto(BASE + "pdf.html?app=pdf"); pg.wait_for_timeout(1500)
        ok(pg.get_attribute(".bw-solo-nome a", "href") == "app-inicio.html?app=pdf", "dentro do PDF, o nome na barra leva ao início do app")
        ok(not erros, f"{larg}: sem erro de JS " + "; ".join(erros[:2]))
        ctx.close()
    b.close()
srv.shutdown()
print(f"{len(IDS)} apps · {'✅' if not falhas else '❌'} {len(falhas)} falhas")
