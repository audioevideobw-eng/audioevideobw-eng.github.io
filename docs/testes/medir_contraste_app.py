#!/usr/bin/env python3
"""LETRA × FUNDO em TODAS as páginas do app, nos 37 modos de aparência (26/12/2026). Usa a mesma régua do teste_contraste_paginas_publicas.py.
A página abre uma vez e o modo troca com ela aberta. É régua: lista o que olhar. Uso: python3 docs/testes/medir_contraste_app.py [--larg 390] [pagina.html ...]  → /tmp/contraste-app.json"""
import functools, http.server, json, os, re, socketserver, sys, threading
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
AQ = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQ, "..", ".."))
MEDIR = re.search(r'MEDIR = r"""(.*?)"""', open(os.path.join(AQ, "teste_contraste_paginas_publicas.py"), encoding="utf-8").read(), re.S).group(1)
SUPA = re.search(r'^SUPA = "(.*)"$', open(os.path.join(AQ, "varrer_celular.py"), encoding="utf-8").read(), re.M).group(1)
SUPA = SUPA.replace("data:{session:null}", "data:{session:{user:{id:'u1',email:'teste@exemplo.com'}}}").replace("data:{user:null}", "data:{user:{id:'u1',email:'teste@exemplo.com'}}")
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = "http://127.0.0.1:%d/" % srv.server_address[1]
a = sys.argv[1:]; larg = 390
if "--larg" in a: i = a.index("--larg"); larg = int(a[i + 1]); del a[i:i + 2]
SAIDA = "/tmp/contraste-app%s.json" % os.environ.get("PARTE", ""); pags = a or sorted(f for f in os.listdir(RAIZ) if f.endswith(".html")); mal = {}; sem = []
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox"])
    for pag in pags:
        ctx = nav.new_context(viewport={"width": larg, "height": 844}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500, reduced_motion="reduce")
        ctx.route("**/*", lambda r: r.fulfill(body=SUPA, content_type="application/javascript") if "supabase" in r.request.url and r.request.url.endswith(".js") else (r.continue_() if r.request.url.startswith((BASE, "data:", "blob:")) and not r.request.url.endswith(".mp4") else r.abort()))
        pg = ctx.new_page()
        try:
            pg.goto(BASE + pag, wait_until="load", timeout=40000); pg.wait_for_timeout(1800)
            if pag.split(".")[0] not in pg.url: sem.append((pag, "vai para " + pg.url.replace(BASE, ""))); ctx.close(); continue
            pg.add_style_tag(content="*,*::before,*::after{transition:none!important;animation:none!important}")
            modos = pg.evaluate("window.BWModos ? BWModos.lista().map(m => m.id) : []")
            if not modos: sem.append((pag, "sem modos")); modos = [None]
            for modo in modos:
                if modo: pg.evaluate("m => { localStorage.setItem('ui_modo', JSON.stringify(m)); BWModos.aplicar(m); }", modo); pg.wait_for_timeout(120)
                for m in pg.evaluate(MEDIR):
                    if m["tipo"] == "fraco": continue
                    mal.setdefault((pag, m["tipo"], m["el"][:60], m["t"]), []).append((modo, m["v"]))
        except Exception as e: sem.append((pag, "FALHOU " + str(e)[:120]))
        ctx.close(); json.dump([[*k, v] for k, v in mal.items()], open(SAIDA, "w"), ensure_ascii=False); print(pag, sum(k[0] == pag for k in mal), flush=True)
    nav.close()
srv.shutdown()
print("sem medir:", sem); print("ILEGÍVEL (< 3):", sum(k[1] == "ILEGIVEL" for k in mal), "· outros:", sum(k[1] != "ILEGIVEL" for k in mal))
