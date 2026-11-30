#!/usr/bin/env python3
"""INDICADORES DA EMPRESA (29/11): as contas batem com a conta feita à mão (faturamento, custo variável, margem de contribuição, custo fixo,
lucro, ponto de equilíbrio, a receber, marketing, conhecimento, curva ABC e o "o que fazer" de cada serviço); a página abre sem erro e sem
estouro em 1280/390, mostra o EXEMPLO quando não há eventos e não grava nada. Uso: python3 docs/testes/teste_indicadores.py"""
import http.server, json, os, socketserver, threading, datetime
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8889
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
H = datetime.date.today(); HOJE = H.isoformat(); D1 = (H.replace(day=1)).isoformat()
def rota(r):
    u = r.request.url
    return r.continue_() if ("127.0.0.1" in u or u.startswith(("blob:", "data:", "about:"))) else r.abort()
DADOS = {"neg_eventos": [{"id": "e1", "nome": "Convenção", "tipo": "Corporativo", "cliente": "Cooperativa X", "data": D1, "contratado": "10.000,00", "recebido": "6000", "status": "Realizado", "gastos": [{"id": "g1", "valor": "3.000"}]},
                          {"id": "e2", "nome": "Casamento Ana", "tipo": "Casamento", "cliente": "Ana", "data": D1, "contratado": 5000, "recebido": 5000, "status": "Realizado", "gastos": [{"id": "g2", "valor": 4500}]},
                          {"id": "e3", "nome": "Cancelado", "tipo": "Show", "cliente": "Y", "data": D1, "contratado": 9999, "status": "Cancelado"}],
         "neg_equipe_pagamentos": [{"id": "p1", "eventoId": "e2", "valor": "500", "pago": False}],
         "neg_fixos": [{"id": 1, "c0": "Aluguel", "c1": "2000", "c2": "mensal", "c5": "Saída"}],
         "neg_fluxo": [{"id": "a", "c0": D1, "c1": "Saída", "c2": "300", "c3": "Anúncio no Instagram"}, {"id": "b", "c0": D1, "c1": "Saída", "c2": "200", "c3": "Curso de iluminação"},
                       {"id": "c", "c0": D1, "c1": "Saída", "c2": "100", "c3": "Material de escritório"}, {"id": "d", "c0": D1, "c1": "Entrada", "c2": "1.000", "c3": "Aluguel de equipamento"},
                       {"id": "receita_e1", "c0": D1, "c1": "Entrada", "c2": "6000", "c3": "espelho"}, {"id": "gasto_e1", "c0": D1, "c1": "Saída", "c2": "3000", "c3": "espelho"}],
         "neg_propostas": [{"status": "aprovado", "criado": D1}, {"status": "recusado", "criado": D1}]}
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "termos.html"); pg.evaluate("()=>localStorage.clear()")
        pg.goto(BASE + "indicadores.html"); pg.wait_for_timeout(2200)
        ok(pg.locator("#inEx").is_visible() and "SAÚDE DO NEGÓCIO" in pg.inner_text("#inCorpo"), "sem eventos: mostra o EXEMPLO com os indicadores")
        ok(pg.evaluate("()=>Object.keys(localStorage).filter(k=>k.startsWith('bw_')).length") == 0, "o exemplo não grava nada")
        pg.evaluate("(d)=>{for (const k in d) localStorage.setItem('bw_'+k+'_v1', JSON.stringify(d[k]));}", DADOS)
        R = pg.evaluate("()=>BWIndicadores.calcular({neg_eventos:JSON.parse(localStorage.bw_neg_eventos_v1),neg_equipe_pagamentos:JSON.parse(localStorage.bw_neg_equipe_pagamentos_v1),neg_fixos:JSON.parse(localStorage.bw_neg_fixos_v1),neg_fluxo:JSON.parse(localStorage.bw_neg_fluxo_v1),neg_propostas:JSON.parse(localStorage.bw_neg_propostas_v1)},'mes')")
        c = lambda a, v: abs(R[a] - v) < .01
        ok(c("fat", 16000) and R["n"] == 2, f"faturamento 15.000 dos eventos + 1.000 de outra entrada = 16.000, sem o cancelado e sem os espelhos ({R['fat']})")
        ok(c("cv", 8000), f"custo variável 3.000 + 4.500 + cachê ainda não pago 500 = 8.000 ({R['cv']})")
        ok(c("mc", 8000) and c("mcp", .5), "margem de contribuição 8.000 (50%)")
        ok(c("cf", 2600) and c("mkt", 300) and c("saber", 200) and c("outrosGerais", 100), f"custo fixo 2.000 + despesas 600 (marketing 300, curso 200, outras 100) ({R['cf']})")
        ok(c("lucro", 5400), f"lucro 8.000 − 2.600 = 5.400 ({R['lucro']})")
        ok(c("pe", 5200) and R["peEv"] == 1, f"ponto de equilíbrio 2.600 ÷ 50% = 5.200 por mês ({R['pe']})")
        ok(c("receber", 4000), "a receber 10.000 − 6.000 = 4.000")
        ok(abs(R["conv"] - .5) < .01, "conversão 1 de 2 orçamentos")
        sv = {x["nome"]: x for x in R["serv"]}
        ok(sv["Corporativo"]["veredito"]["t"] == "APOSTAR" and sv["Casamento"]["veredito"]["t"] == "MELHORAR PREÇO", "Corporativo = APOSTAR; Casamento (margem 0%) = MELHORAR PREÇO")
        ok(sv["Corporativo"]["abc"] == "A", "curva ABC: o que mais vende é A")
        ok(R["cli"][0]["veredito"]["t"] == "CONCENTRAÇÃO", "cliente com 67% do faturamento = CONCENTRAÇÃO")
        ok(0 <= R["nota"]["total"] <= 100 and sum(p[1] for p in R["nota"]["partes"]) == 100, f"nota de saúde {R['nota']['total']}/100 (pesos somam 100)")
        pg.evaluate("()=>localStorage.setItem('ui_ind_per','mes')"); pg.reload(); pg.wait_for_timeout(2200); t = pg.inner_text("#inCorpo")
        ok(not pg.locator("#inEx").is_visible() and "R$ 5.400" in t and "R$ 5.200" in t, "a página mostra lucro R$ 5.400 e ponto de equilíbrio R$ 5.200")
        ok("APOSTE EM: CORPORATIVO" in t.upper() and "MELHORE O PREÇO DE: CASAMENTO" in t.upper(), "o que fazer: apostar no Corporativo, melhorar o preço do Casamento")
        ok(pg.locator(".in-svg").count() >= 3 and pg.locator(".in-nota svg").count() == 1, "gráficos: cascata, 6 meses, matriz e a nota")
        pg.click('[data-per="12m"]'); pg.wait_for_timeout(400)
        ok(pg.evaluate("localStorage.getItem('ui_ind_per')") == "12m" and pg.locator('[data-per="12m"].on').count() == 1, "trocar o período")
        ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro")
        ok(not erros, "sem erro de JS " + "; ".join(erros[:2]))
        ctx.close()
    b.close()
srv.shutdown()
print(f"\n{'✅' if not falhas else '❌'} {len(falhas)} falhas")
