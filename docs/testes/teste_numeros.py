#!/usr/bin/env python3
"""Teste das CONTAS (29/11, pedido do dono: "números dos lançamentos errados; nos investimentos a quantidade não multiplica").
Os mesmos dados (valores gravados como "1.500,00", "1.500" e 120) precisam dar os MESMOS números no Painel da casa, nos
Lançamentos PF, no Painel PF, no Orçamento e nas Contas; investimento por unidade multiplica pela quantidade; resgate tira o custo médio;
aplicação depois do saldo atual conta; ✎ altera no lugar; fixo novo gera sempre os 6 próximos. Uso: python3 docs/testes/teste_numeros.py"""
import http.server, json, os, socketserver, threading, datetime
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8888
STUB = ("window.supabase={createClient:function(){var u={id:'u1',email:'teste@exemplo.com'};return {auth:{getSession:async()=>({data:{session:{user:u}}}),getUser:async()=>({data:{user:u}}),"
        "onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}},signOut:async()=>({})},from(){var q={select(){return q},eq(){return q},order(){return q},limit(){return q},range(){return q},in(){return q},"
        "maybeSingle:async()=>({data:null}),single:async()=>({data:null}),upsert:async()=>({}),insert:async()=>({}),then:r=>r({data:[]})};return q},rpc:async()=>({data:null}),channel(){return {on(){return this},subscribe(){return this}}},removeChannel(){},"
        "storage:{from(){return {list:async()=>({data:[]})}}}}}};")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
H = datetime.date.today(); HOJE = H.isoformat(); MES = HOJE[:7]
ONTEM = (H - datetime.timedelta(days=1)).isoformat() if H.day > 1 else HOJE
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "chart.js" in u: return r.fulfill(body="window.Chart=function(){return {destroy(){},update(){}}};", content_type="application/javascript")
    return r.abort()
DADOS = {
  "casa_orcamento": [{"id": "o1", "c0": "Salário", "c1": "Renda", "c2": "Receita", "c3": "5.000,00", "c4": MES, "data": ONTEM},
                     {"id": "o2", "c0": "Mercado", "c1": "Alimentação", "c2": "Despesa", "c3": "1.500", "c4": MES, "data": ONTEM},
                     {"id": "o3", "c0": "Farmácia", "c1": "Saúde", "c2": "Despesa", "c3": "120", "c4": MES, "data": ONTEM}],
  "casa_contas": [{"id": "c1", "c0": "Aluguel", "c1": "2.300,00", "c2": ONTEM, "c3": "Sim"}],
  "casa_reserva": [{"id": "r1", "c0": MES, "c1": "1.000"}],
}
ESPERADO = {"ent": 5000.0, "sai": 1500 + 120 + 2300.0}
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def brl(v): return "R$ " + f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
SEMEAR = "(d)=>{for (const k in d) localStorage.setItem('bw_'+k+'_v1', JSON.stringify(d[k]));}"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(BASE + "termos.html"); pg.evaluate(SEMEAR, DADOS)
    print("\n=== leitura de número única ===")
    for t, v in (("1.500,00", 1500), ("1.500", 1500), ("120", 120), ("129.9", 129.9), ("R$ 2.300,50", 2300.5), ("0,015", 0.015), (3.5, 3.5), ("1.234.567", 1234567)):
        ok(pg.evaluate("v=>__bwNum(v)", t) == v, f"__bwNum({t!r}) = {v}")
    print("\n=== mesmos números em todas as telas (casa) ===")
    pg.goto(BASE + "casa.html"); pg.wait_for_timeout(1800)
    n = pg.evaluate("BWAmbiente.numeros('pf')")
    ok(abs(n["ent"] - ESPERADO["ent"]) < .01 and abs(n["sai"] - ESPERADO["sai"]) < .01 and abs(n["extra"] - 1000) < .01, f"Painel da casa: entradas {n['ent']} · saídas {n['sai']} · reserva {n['extra']}")
    pg.goto(BASE + "lancamentos.html?a=pf"); pg.wait_for_timeout(1800); t = pg.inner_text("#lcKpis")
    ok(brl(ESPERADO["ent"]) in t and brl(ESPERADO["sai"]) in t, "Lançamentos PF: " + t.replace("\n", " | ")[:160])
    pg.goto(BASE + "financeiro-painel.html?a=pf"); pg.wait_for_timeout(2500); t = pg.inner_text("body")
    ok("recebeu R$ 5.000, pagou R$ 3.920" in t and "R$ 1,50" not in t, "Painel PF: recebeu R$ 5.000, pagou R$ 3.920 (o mesmo das outras telas)")
    pg.goto(BASE + "orcamento.html"); pg.wait_for_timeout(2500); t = pg.inner_text("body")
    ok("Receitas 5.000,00" in t and "Despesas 3.920,00" in t, "Orçamento: receitas 5.000,00 e despesas 3.920,00 (o mesmo dos Lançamentos)")
    pg.goto(BASE + "contas.html"); pg.wait_for_timeout(2500); t = pg.inner_text("body")
    ok("2.300,00" in t and "R$ 2,30" not in t, "Contas lê 2.300,00 (antes: R$ 2,30)")
    print("\n=== investimentos ===")
    pg.goto(BASE + "investimentos-painel.html"); pg.wait_for_timeout(2500)
    pg.evaluate("()=>localStorage.setItem('bw_inv_lancamentos_v1','[]')"); pg.reload(); pg.wait_for_timeout(2000)
    pg.locator('#abas button:has-text("OUTROS")').click(); pg.wait_for_timeout(400)
    ok(pg.locator("#fModo").count() == 1, "campo O valor é (Total / Por unidade)")
    pg.fill("#fAtivo", "Cotas Porto Seguro"); pg.fill("#fQtd", "120"); pg.select_option("#fModo", "u"); pg.fill("#fValor", "10,50"); pg.wait_for_timeout(200)
    ok("1.260,00" in pg.inner_text("#fTotal"), "mostra a conta: " + pg.inner_text("#fTotal"))
    pg.click("#fAdd"); pg.wait_for_timeout(600)
    L = pg.evaluate("()=>JSON.parse(localStorage.getItem('bw_inv_lancamentos_v1'))")
    ok(len(L) == 1 and abs(L[0]["valor"] - 1260) < .01 and L[0]["qtd"] == 120, f"grava o TOTAL 120 × 10,50 = 1260 ({L[0]['valor'] if L else '-'})")
    # lançamento antigo errado (preço de uma cota) → ✎ ALTERAR → Por unidade
    pg.evaluate("()=>{var l=JSON.parse(localStorage.getItem('bw_inv_lancamentos_v1'));l.push({id:777,c0:'2026-11-01',classe:'Outros',ativo:'Cotas Porto Seguro',op:'Aplicação',qtd:10,valor:10.5,obs:''});localStorage.setItem('bw_inv_lancamentos_v1',JSON.stringify(l));}")
    pg.reload(); pg.wait_for_timeout(1800); pg.locator('#abas button:has-text("OUTROS")').click(); pg.wait_for_timeout(400)
    pg.click('[data-inv-ed="777"]'); pg.wait_for_timeout(300)
    ok(pg.input_value("#fAtivo") == "Cotas Porto Seguro" and pg.input_value("#fQtd") == "10" and "SALVAR ALTERAÇÃO" in pg.inner_text("#fAdd"), "✎ traz o lançamento para o formulário")
    pg.select_option("#fModo", "u"); pg.click("#fAdd"); pg.wait_for_timeout(600)
    L = pg.evaluate("()=>JSON.parse(localStorage.getItem('bw_inv_lancamentos_v1'))"); e = [x for x in L if x["id"] == 777]
    ok(len(L) == 2 and e and abs(e[0]["valor"] - 105) < .01, f"altera NO LUGAR (mesmo id) e multiplica: 10 × 10,50 = 105 ({e[0]['valor'] if e else '-'})")
    # 30/11 (dono): o padrão para cotas é POR UNIDADE; lançamento antigo sem "modo" pede a confirmação com um toque
    pg.evaluate("()=>localStorage.removeItem('ui_inv_modo')"); pg.reload(); pg.wait_for_timeout(1800); pg.locator('#abas button:has-text("OUTROS")').click(); pg.wait_for_timeout(400)
    ok(pg.input_value("#fModo") == "u", "OUTROS abre com 'Por unidade' (o valor digitado é de uma cota)")
    pg.locator('#abas button:has-text("MOEDAS")').click(); pg.wait_for_timeout(400)
    ok(pg.input_value("#fModo") == "t", "MOEDAS continua com 'Total' (quanto pagou em reais)")
    pg.locator('#abas button:has-text("OUTROS")').click(); pg.wait_for_timeout(300)
    pg.fill("#fAtivo", "Imóvel"); pg.fill("#fQtd", "4"); pg.fill("#fValor", "355,21"); pg.click("#fAdd"); pg.wait_for_timeout(600)
    L = pg.evaluate("()=>JSON.parse(localStorage.getItem('bw_inv_lancamentos_v1'))"); e = [x for x in L if x["ativo"] == "Imóvel"]
    ok(e and abs(e[0]["valor"] - 1420.84) < .01 and e[0].get("modo") == "u" and abs(e[0].get("vu", 0) - 355.21) < .01, f"Imóvel 4 × 355,21 grava 1.420,84 ({e[0]['valor'] if e else '-'})")
    t = pg.inner_text("#tPosicoes")
    ok("1.420,84" in t and "355,21" in t, "posições: aplicado 1.420,84 e preço médio 355,21")
    ok("4 × R$ 355,21 = R$ 1.420,84" in pg.inner_text("#tLanc").replace("\xa0", " "), "lista mostra a conta 4 × R$ 355,21 = R$ 1.420,84")
    pg.evaluate("()=>{var l=JSON.parse(localStorage.getItem('bw_inv_lancamentos_v1'));l.push({id:888,c0:'2026-11-02',classe:'Outros',ativo:'Consórcio',op:'Aplicação',qtd:3,valor:327.39,obs:''});localStorage.setItem('bw_inv_lancamentos_v1',JSON.stringify(l));}")
    pg.reload(); pg.wait_for_timeout(1800)
    ok(pg.locator("#invRevisar").is_visible() and "Consórcio" in pg.inner_text("#invRevisar"), "lançamento antigo com quantidade: aparece o aviso para conferir")
    pg.click('#invRevisar [data-inv-rev="u"]'); pg.wait_for_timeout(600)
    L = pg.evaluate("()=>JSON.parse(localStorage.getItem('bw_inv_lancamentos_v1'))"); e = [x for x in L if x["id"] == 888]
    ok(e and abs(e[0]["valor"] - 982.17) < .01 and e[0]["modo"] == "u", f"POR UNIDADE multiplica 3 × 327,39 = 982,17 ({e[0]['valor'] if e else '-'})")
    ok(not pg.locator("#invRevisar").is_visible(), "o aviso some depois de responder")
    pg.click('[data-inv-ed="888"]'); pg.wait_for_timeout(300)
    ok(pg.input_value("#fModo") == "u" and pg.input_value("#fValor") == "327,39", "✎ de um lançamento por unidade traz o preço da cota, não o total")
    # contas das posições
    P = pg.evaluate("""()=>{var L=[{id:1,c0:'2026-01-01',classe:'Ações e ETFs',ativo:'PETR4',op:'Aplicação',qtd:100,valor:3000},
       {id:2,c0:'2026-02-01',classe:'Ações e ETFs',ativo:'PETR4',op:'Resgate',qtd:50,valor:2000},
       {id:3,c0:'2026-01-01',classe:'Renda fixa',ativo:'CDB',op:'Aplicação',valor:1000},{id:4,c0:'2026-03-01',classe:'Renda fixa',ativo:'CDB',op:'Saldo atual',valor:1100},
       {id:5,c0:'2026-04-01',classe:'Renda fixa',ativo:'CDB',op:'Aplicação',valor:500}];
       localStorage.setItem('bw_inv_lancamentos_v1',JSON.stringify(L)); return L;}""")
    pg.reload(); pg.wait_for_timeout(2000); t = pg.inner_text("body")
    ok("−R$ 500,00" not in t, "resgate com lucro não deixa o aplicado negativo")
    ok("1.500,00" in t and "1.600,00" in t, "CDB: aplicado 1.500 e vale hoje 1.600 (saldo 1.100 + aplicação de 500 depois dele)")
    ok("1.500,00" in t, "PETR4: aplicado 1.500 (custo médio das 50 que ficaram)")
    ok(not erros, "sem erro de JS " + "; ".join(erros[:2]))
    print("\n=== fixo novo gera sempre os 6 próximos ===")
    pg.goto(BASE + "lancamentos.html?a=pj"); pg.wait_for_timeout(1500)
    dia = str(max(1, H.day - 1)) if H.day > 1 else "1"
    pg.fill("#fzNome", "Internet"); pg.fill("#fzValor", "100"); pg.fill("#fzDia", dia); pg.click("#fzAdd"); pg.wait_for_timeout(500)
    fl = [x for x in pg.evaluate("()=>JSON.parse(localStorage.getItem('bw_neg_fluxo_v1')||'[]')") if str(x["id"]).startswith("fixo_")]
    ok(len(fl) == 6 and all(x["c0"] >= HOJE for x in fl), f"fixo de dia {dia} criado hoje: 6 lançamentos, todos de hoje em diante ({len(fl)})")
    b.close()
srv.shutdown()
print(f"\n{'✅' if not falhas else '❌'} {len(falhas)} falhas")
