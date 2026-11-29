#!/usr/bin/env python3
"""Ícones dos apps nas galerias + trocar de lugar (29/11/2026, pedido do dono: "troque pelos ícones criados agora" e
"que eles possam trocar de lugar igual o Tio Cláudio"). Em 1280 (mouse) e 390 (dedo, CDP):
  1. cartões que abrem um app mostram o ícone do app (svg.bwa-ico);
  2. segurar ~0,35 s e arrastar o 1º cartão até o 3º troca de lugar; soltar não abre o app (clique engolido);
  3. clique rápido continua abrindo;
  4. recarregar mantém a ordem (ui_apps_ordem, só no aparelho).
Uso (na raiz): python3 docs/testes/teste_arrumar.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORTA = 8932
URL = f"http://127.0.0.1:{PORTA}/"


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []


def ok(c, t):
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas.append(t)


ORD = "Array.from(document.querySelector('a.menu-card[href=\"video.html\"]').parentNode.querySelectorAll(':scope > a.menu-card')).map(a=>a.getAttribute('href'))"

with sync_playwright() as p:
    b = p.chromium.launch()
    for larg in (1280, 390):
        print(f"\n— {larg} px —")
        toque = larg < 500
        ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", has_touch=toque)
        ctx.route("**/*", lambda r: r.abort() if not r.request.url.startswith(URL) and not r.request.url.startswith("data:") else r.continue_())
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(URL + "marketing.html"); pg.wait_for_timeout(1500)
        if pg.locator("#bloco-edicao>h3.fechada").count(): pg.locator("#bloco-edicao>h3").click(); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelectorAll('[data-seta]').forEach(()=>0)")
        ok(pg.locator("a.menu-card[href='video.html'] svg.bwa-ico").count() == 1, "EDITOR DE VÍDEO com o ícone do BW VÍDEO")
        n = pg.locator("a.menu-card svg.bwa-ico").count()
        ok(n >= 10, f"{n} cartões com ícone de app")
        o0 = pg.evaluate(ORD); ok(len(o0) >= 3, "galeria com 3+ cartões")
        c1 = pg.locator(f"a.menu-card[href='{o0[0]}']"); c3 = pg.locator(f"a.menu-card[href='{o0[2]}']")
        c1.scroll_into_view_if_needed(); pg.wait_for_timeout(200)
        r1 = c1.bounding_box(); r3 = c3.bounding_box()
        x1, y1 = r1["x"] + r1["width"] / 2, r1["y"] + r1["height"] / 2
        x3, y3 = r3["x"] + r3["width"] / 2, r3["y"] + r3["height"] / 2
        url0 = pg.url
        if toque:
            cdp = ctx.new_cdp_session(pg)
            def t(tipo, x, y):
                cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [] if tipo == "touchEnd" else [{"x": x, "y": y}]})
            t("touchStart", x1, y1); pg.wait_for_timeout(500)
            for k in range(1, 11): t("touchMove", x1 + (x3 - x1) * k / 10, y1 + (y3 - y1) * k / 10); pg.wait_for_timeout(30)
            pg.wait_for_timeout(100); t("touchEnd", x3, y3)
        else:
            pg.mouse.move(x1, y1); pg.mouse.down(); pg.wait_for_timeout(500)
            for k in range(1, 11): pg.mouse.move(x1 + (x3 - x1) * k / 10, y1 + (y3 - y1) * k / 10); pg.wait_for_timeout(30)
            pg.wait_for_timeout(100); pg.mouse.up()
        pg.wait_for_timeout(700)
        o1 = pg.evaluate(ORD)
        ok(pg.url == url0, "soltar não abriu o app")
        ok(o1[2] == o0[0] or o1.index(o0[0]) > 0, f"1º cartão mudou de lugar ({o0[0]} → posição {o1.index(o0[0]) + 1})")
        ok(sorted(o1) == sorted(o0), "nenhum cartão sumiu")
        pg.reload(); pg.wait_for_timeout(1500)
        if pg.locator("#bloco-edicao>h3.fechada").count(): pg.locator("#bloco-edicao>h3").click(); pg.wait_for_timeout(400)
        ok(pg.evaluate(ORD) == o1, "recarregar mantém a ordem")
        ok(pg.evaluate("!!JSON.parse(localStorage.getItem('ui_apps_ordem')||'{}')['marketing:0']"), "ordem guardada no aparelho (ui_apps_ordem)")
        # clique rápido abre
        pg.locator(f"a.menu-card[href='{o1[1]}']").click(); pg.wait_for_timeout(900)
        ok(o1[1].split('.')[0] in pg.url, "clique rápido abre o app")
        ok(not erros, "sem erro de JS" + ("" if not erros else ": " + erros[0][:120]))
        ctx.close()
    b.close()
srv.shutdown()
print("\nFALHAS:", len(falhas)); [print(" -", f) for f in falhas]
