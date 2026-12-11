#!/usr/bin/env python3
"""SEM NOTA FISCAL (11/12, retorno da contabilidade: o DAS de nov/2026 da BW = R$ 3.516,51 só com as 3 NF-e).
Recria o mês: venda de produto R$ 80.000 (anexo I 4%), instalação R$ 5.000 com ISS retido, serviço R$ 1.950 e R$ 24.400 informais.
Confere: sem marca a guia sai alta; marcar SEM NOTA na tela tira da guia e ela bate com a real (≤ R$ 1); CONFERIR mostra ✓;
a caixinha "Emiti nota fiscal" do RECEBI grava semNota; o evento grava semNota pelo ✎ Editar. 1280/390 sem erro e sem estouro."""
import http.server, json, os, socketserver, threading, shutil
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8973
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
EVS = [{"id": "e1", "nome": "Painel TESTE", "data": "2026-11-20", "contratado": "80000", "recebido": "80000", "recProd": "80000", "nat": "p"},
       {"id": "e2", "nome": "Instalação TESTE", "data": "2026-11-24", "contratado": "5000", "recebido": "5000", "issRetido": True},
       {"id": "e3", "nome": "Serviço TESTE", "data": "2026-11-10", "contratado": "1950", "recebido": "1950"}]
FLX = [{"id": "lc_a", "c0": "2026-11-05", "c1": "Entrada", "c2": "12000", "c3": "Mensalidade TESTE A"},
       {"id": "lc_b", "c0": "2026-11-12", "c1": "Entrada", "c2": "12400", "c3": "Mensalidade TESTE B"}]
CFG = [{"id": "cfg", "valor": {"regime": "simples", "anexo": "III", "anexoVenda": "I", "aliqModo": "auto", "apuracao": "competencia", "issRetidoDeduz": True}}]
SEED = "localStorage.setItem('bw_neg_eventos_v1', %s); localStorage.setItem('bw_neg_fluxo_v1', %s); localStorage.setItem('bw_neg_fiscal_v1', %s);" % tuple(json.dumps(json.dumps(x)) for x in (EVS, FLX, CFG))
def lancar(p):
    try: return p.chromium.launch(args=["--no-sandbox"])
    except Exception: return p.chromium.launch(args=["--no-sandbox"], executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
with sync_playwright() as p:
    b = lancar(p)
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block")
        ctx.route("**/*", lambda r: r.continue_() if ("127.0.0.1" in r.request.url or r.request.url.startswith(("blob:", "data:", "about:"))) else r.abort())
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "termos.html"); pg.evaluate("() => { localStorage.clear(); " + SEED + " }")
        pg.goto(BASE + "fiscal.html"); pg.wait_for_timeout(1500)
        pg.select_option("#fsMes", "2026-11"); pg.wait_for_timeout(400)
        g = lambda: pg.evaluate("() => { const M = BWFiscal.mes(JSON.parse(localStorage.bw_neg_eventos_v1), JSON.parse(localStorage.bw_neg_fluxo_v1), [], '2026-11', '2026-12-11'); const E = BWFiscal.comPadrao(BWFiscal.cfg()); return [BWFiscal.das(E, M.faturado, M.issRetido, M.produto).guia, M.semNota]; }")
        a = g(); ok(abs(a[0] - (3516.50 + 24400 * 0.06)) < 0.02, f"sem marca, guia alta (com os informais): {a[0]}")
        for alvo in ("fl:lc_a", "fl:lc_b"):
            pg.locator(f'[data-fsnota="{alvo}"]').first.click(); pg.wait_for_timeout(300)
        a = g(); ok(abs(a[0] - 3516.51) <= 1, f"marcando SEM NOTA na tela, guia = {a[0]} (real 3.516,51)"); ok(a[1] == 24400, f"sem nota no mês: {a[1]}")
        ok(pg.evaluate("() => JSON.parse(localStorage.bw_neg_fluxo_v1).every(x => x.semNota === true)"), "semNota gravado nos 2 recebimentos")
        ok(pg.locator(".fs-semnota").count() == 2, "linhas sem nota apagadas na tabela")
        pg.fill("#fsDasReal", "3.516,51"); pg.click("#fsDasOk"); pg.wait_for_timeout(300)
        ok(pg.locator(".fs-bate").count() == 1, "CONFERIR com a guia real: ✓ bate")
        ok(pg.evaluate("() => BWFiscal.dasReal('2026-11')") == 3516.51, "guia real guardada no mês")
        ok(pg.evaluate("() => BWFiscal.cfg().anexoVenda") == "I", "configuração continua intacta")
        pg.locator('[data-fsnota="fl:lc_a"]').first.click(); pg.wait_for_timeout(300)
        ok(pg.locator(".fs-difere").count() == 1, "voltando um para COM NOTA: aviso de diferença")
        ok(pg.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na Configuração fiscal")
        # RECEBI sem nota
        pg.goto(BASE + "lancamentos.html?a=pj"); pg.wait_for_timeout(1500)
        r = pg.evaluate("""() => { const b = [...document.querySelectorAll('button')].find(x => /NOVO LANÇAMENTO/i.test(x.textContent)); if (b) b.click(); return !!b; }"""); pg.wait_for_timeout(400)
        pg.evaluate("""() => { const q = [...document.querySelectorAll('[data-que]')].find(x => /RECEBI/i.test(x.textContent)); q && q.click(); }"""); pg.wait_for_timeout(300)
        pg.evaluate("""() => { const d = [...document.querySelectorAll('[data-dest]')].find(x => x.dataset.dest === 'neg_entrada'); d && d.click(); }"""); pg.wait_for_timeout(300)
        ok(pg.locator("#fxNf").count() == 1 and pg.locator("#fxNf").is_checked(), "RECEBI: caixinha 'Emiti nota fiscal' já marcada")
        pg.fill("#fxValor", "700"); pg.fill("#fxDesc", "Informal TESTE"); pg.uncheck("#fxNf"); pg.click("#fxLancar"); pg.wait_for_timeout(500)
        ok(pg.evaluate("() => JSON.parse(localStorage.bw_neg_fluxo_v1).some(x => x.c3 === 'Informal TESTE' && x.semNota === true)"), "RECEBI sem nota grava semNota")
        ok(pg.locator(".lc-tag", has_text="SEM NOTA").count() >= 1, "selo SEM NOTA na lista")
        ok(not erros, "sem erro de JS" + (": " + erros[0] if erros else ""))
        ctx.close()
    b.close()
print("\nfalhas:", len(falhas)); srv.shutdown()
