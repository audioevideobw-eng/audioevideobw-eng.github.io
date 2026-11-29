"""Orçamento por RAMO de negócio (29/11): trocar o ramo troca os botões, as opções prontas e os nomes das seções do PDF.
Roda em 1280 e 390 px. Uso: python3 docs/testes/teste_orcamento_ramos.py"""
import os, sys, threading, http.server, socketserver, functools
sys.path.insert(0, os.path.dirname(__file__)); import _sem_sri  # noqa
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=RAIZ); H.log_message = lambda *a: None
srv = socketserver.TCPServer(("127.0.0.1", 0), H); PORTA = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
F = []
def ok(c, m): print(("  ✓ " if c else "  ✗ ") + m); (None if c else F.append(m))
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (1280, 390):
        print(f"=== {w} px ===")
        pg = b.new_page(viewport={"width": w, "height": 900}, service_workers="block")
        err = []; pg.on("pageerror", lambda e: err.append(str(e)))
        pg.route("**/*supabase*", lambda r: r.abort())
        pg.goto(f"http://127.0.0.1:{PORTA}/propostas.html"); pg.wait_for_timeout(1500)
        pg.click("#btnNovo"); pg.wait_for_timeout(700)
        n0 = pg.locator(".pr-bt").count()
        ok(pg.locator("select[data-a=ramo]").count() == 1, "seletor SEU RAMO aparece")
        ok("VIDEOMAKER" in pg.inner_text(".pr-botoes"), "padrão = audiovisual")
        opts = pg.eval_on_selector_all("select[data-a=ramo] option", "o=>o.length")
        ok(opts >= 10, f"{opts} ramos")
        pg.select_option("select[data-a=ramo]", "beleza"); pg.wait_for_timeout(500)
        txt = pg.inner_text(".pr-botoes")
        ok("DIA DA NOIVA" in txt and "VIDEOMAKER" not in txt, "ramo beleza troca os botões")
        pg.click(".pr-bt:has-text('DIA DA NOIVA')"); pg.wait_for_timeout(600)
        corpo = pg.inner_text("body")
        ok("PROFISSIONAIS" in corpo.upper(), "lista chama Profissionais no ramo beleza")
        ok("PRODUTOS E MATERIAIS" in corpo.upper(), "lista chama Produtos e materiais")
        ok("Diária de serviço" not in pg.eval_on_selector_all("input", "l=>l.map(i=>i.value).join('|')"), "horário de audiovisual não fica no ramo beleza")
        # recarregar mantém o ramo
        pg.reload(); pg.wait_for_timeout(1500)
        if not pg.locator("select[data-a=ramo]").count(): pg.click("#btnNovo"); pg.wait_for_timeout(700)
        ok(pg.eval_on_selector("select[data-a=ramo]", "s=>s.value") == "beleza", "ramo guardado na conta (neg_prop_config)")
        pg.select_option("select[data-a=ramo]", "obras"); pg.wait_for_timeout(500)
        ok("PINTURA" in pg.inner_text(".pr-botoes"), "ramo obras: PINTURA")
        est = pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
        ok(est <= 0, f"sem estouro ({est})")
        pg.select_option("select[data-a=ramo]", "audiovisual"); pg.wait_for_timeout(400)
        ok(pg.locator(".pr-bt").count() == n0, "volta ao audiovisual com os mesmos botões")
        ok(not err, f"sem erros de JS {err[:2]}")
    b.close()
print("\nFALHAS:", len(F)); sys.exit(1 if F else 0)
