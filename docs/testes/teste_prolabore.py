#!/usr/bin/env python3
"""PRÓ-LABORE E LUCRO (10/12): as contas batem com a conta feita à mão (INSS 11%, teto, IR 2026 com a redução, guia do Simples, lucro,
retenção de 10% acima de R$ 50 mil, Fator R, anexo IV); a simulação muda ao tocar nas escolhas, SALVAR grava em neg_prolabore com antesDeSalvar,
a configuração aparece na página e nos INDICADORES; 1280/390 sem erro e sem estouro. Uso: python3 docs/testes/teste_prolabore.py"""
import http.server, json, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8957
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    return r.continue_() if ("127.0.0.1" in u or u.startswith(("blob:", "data:", "about:"))) else r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def perto(a, b): return abs(a - b) < 0.011
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "termos.html"); pg.evaluate("()=>localStorage.clear()")
        pg.goto(BASE + "prolabore.html"); pg.wait_for_timeout(1800)
        c = lambda E, v: pg.evaluate("([E,v])=>BWProlabore.calc(E,v)", [E, v])
        E = {"fs": "20.000,00", "fv": "5000", "as": "6", "av": "4", "custos": "8000", "dep": 0}
        R = c(E, 1621)
        ok(perto(R["inss"], 178.31) and R["ir"] == 0 and perto(R["liq"], 1442.69), "1 salário mínimo: INSS 178,31, IR isento, líquido 1.442,69")
        ok(perto(R["das"], 1400) and perto(R["lucro"], 25000 - 1400 - 8000 - 1621) and perto(R["bolso"], 1442.69 + 13979), "guia do Simples 1.400 (6% de 20 mil + 4% de 5 mil), lucro 13.979 e total no bolso")
        R = c(E, 3242); ok(perto(R["inss"], 356.62) and R["ir"] == 0, "2 salários mínimos: INSS 356,62, IR isento")
        R = c(E, 8475.55)
        ir = round((8475.55 - 932.31) * 0.275 - 908.73, 2)
        ok(perto(R["inss"], 932.31) and perto(R["ir"], ir), f"teto: INSS 932,31 e IR {ir} (sem redução acima de 7.350)")
        R = c(E, 20000); ok(perto(R["inss"], 932.31), "acima do teto o INSS não cresce")
        R = c(E, 5000); ok(R["ir"] == 0, "pró-labore de 5.000: IR zerado pela redução")
        R = c(E, 6000); esp = round(max(0, (6000 - 660) * 0.275 - 908.73 - (978.62 - 0.133145 * 6000)), 2)
        ok(perto(R["ir"], esp), f"pró-labore de 6.000: IR {esp} com a redução parcial")
        R = c(E, 1000); ok(R["abaixoSM"], "abaixo do salário mínimo é acusado")
        R = c({"fs": "100000", "fv": 0, "as": 6, "av": 4, "custos": "10000"}, 1621)
        ok(perto(R["irDiv"], round(R["dist"] * 0.1, 2)) and R["dist"] > 50000, "lucro acima de 50 mil no mês: 10% retidos sobre o valor todo")
        R = c(dict(E, fatorR=True), 1621); ok(not R["frOk"] and perto(R["frMin"], 5600), "Fator R ligado: pede folha de 28% dos serviços (5.600)")
        R = c(dict(E, anexo4=True), 1621); ok(perto(R["patronal"], 324.2), "anexo IV: 20% patronal sobre o pró-labore")
        ok("SIMULAÇÃO" in pg.inner_text("#plAbas") and pg.locator("[data-plop]").count() == 4, "abre na SIMULAÇÃO com as 4 escolhas")
        pg.fill('[data-pl="fs"]', "20.000,00"); pg.fill('[data-pl="fv"]', "5000"); pg.fill('[data-pl="custos"]', "8000"); pg.wait_for_timeout(200)
        ok("13.979,00" in pg.inner_text("#plRes"), "digitou os números: o resultado mostra o lucro de 13.979,00 sem redesenhar os campos")
        pg.locator('[data-plop="teto"]').click(); pg.wait_for_timeout(200)
        ok("APOSENTADORIA MAIOR" in pg.inner_text("#plRes") and "932,31" in pg.inner_text("#plRes"), "tocar em APOSENTADORIA MAIOR troca a explicação e os impostos")
        pg.locator('[data-plop="livre"]').click(); pg.wait_for_timeout(200); pg.fill('[data-pl="livre"]', "4000"); pg.wait_for_timeout(200)
        ok("440,00" in pg.inner_text("#plRes"), "VALOR LIVRE de 4.000: INSS 440,00")
        pg.locator('[data-plop="min"]').click(); pg.wait_for_timeout(200)
        ok(pg.evaluate("()=>localStorage.getItem('bw_neg_prolabore_v1')") is None, "simular não grava nada na conta")
        pg.evaluate("()=>{window.__as=[];if(window.BWSync){var o=BWSync.antesDeSalvar;BWSync.antesDeSalvar=function(k,v,x){window.__as.push([k,v]);return o?o.apply(this,arguments):x}}}")
        pg.locator("#plSalvar").click(); pg.wait_for_timeout(500)
        salvo = json.loads(pg.evaluate("()=>localStorage.getItem('bw_neg_prolabore_v1')") or "[]")
        ok(len(salvo) == 1 and salvo[0]["id"] == "cfg" and salvo[0]["valor"]["op"] == "min", "SALVAR grava a configuração em neg_prolabore")
        ok(pg.evaluate("()=>!window.BWSync||window.__as.some(a=>a[0]==='neg_prolabore'&&a[1]===1)"), "grava passando pelo antesDeSalvar (3 argumentos)")
        t = pg.inner_text("#plCorpo")
        ok("MINHA CONFIGURAÇÃO" in t and "1.621,00" in t and "TODO MÊS" in t.upper(), "vai para MINHA CONFIGURAÇÃO com o valor fixo e o passo a passo do mês")
        pg.reload(); pg.wait_for_timeout(1500)
        ok("1.621,00" in pg.inner_text("#plCorpo") and pg.locator("#plSalvar").count() == 0, "recarregou: abre direto na configuração salva")
        ok(pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro horizontal")
        pg.goto(BASE + "indicadores.html"); pg.wait_for_timeout(2200)
        ti = pg.inner_text("#inProl")
        ok("PRÓ-LABORE E LUCRO" in ti.upper() and "1.621,00" in ti, "INDICADORES mostra o bloco do pró-labore configurado")
        ok(pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "indicadores sem estouro")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0][:200] if erros else ""))
        pg.goto(BASE + "prolabore.html?aba=sim"); pg.wait_for_timeout(1200); pg.screenshot(path=f"/tmp/prol_{larg}_sim.png", full_page=True)
        pg.goto(BASE + "prolabore.html"); pg.wait_for_timeout(1200); pg.screenshot(path=f"/tmp/prol_{larg}_cfg.png", full_page=True)
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
raise SystemExit(1 if falhas else 0)
