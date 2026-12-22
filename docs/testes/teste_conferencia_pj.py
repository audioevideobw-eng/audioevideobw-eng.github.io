#!/usr/bin/env python3
"""CONFERÊNCIA GERAL DA EMPRESA (30/11, pedido do dono: "conferir cada lançamento, cada tipo, todas as fórmulas, tudo batendo com indicadores e gráficos").
Um conjunto com TODOS os tipos de lançamento PJ (recebido de evento escrito "6.000", gastos de evento, cachê pago e não pago, fixo mensal, entrada e
saídas manuais) e a conta feita à mão. Cada tela é aberta SOZINHA com os mesmos dados (sem depender de outra tela ter sido aberta antes):
Lançamentos PJ, Minha empresa, Painel PJ, Indicadores e Eventos. Conta à mão (novembro):
  entradas = 6.000 + 5.000 + 1.000 = 12.000 · saídas pagas = 1.200,50 + 800 + 500 (cachê) + 250 + 150 + 2.000 (fixo) = 4.900,50 · a pagar = 300 (cachê)
  Indicadores: faturamento = 10.000 + 5.000 contratados + 1.000 = 16.000; custo variável = 1.200,50 + 500 + 800 + 300 = 2.800,50;
  custo fixo = 2.000 (só o mês em que o fixo existe) + 150 + 250 = 2.400; lucro = 10.799,50; caixa = 7.099,50 (= Painel PJ).
Uso: python3 docs/testes/teste_conferencia_pj.py"""
import http.server, json, os, socketserver, threading, sys, datetime
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8895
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
D = json.loads(r'''{"neg_eventos":[
 {"id":"e1","nome":"Convenção Teste","tipo":"Corporativo","cliente":"Coop A","data":"2026-11-10","contratado":"10.000,00","recebido":"6.000","status":"Realizado",
  "gastos":[{"id":"g1","desc":"Combustível","valor":"1.200,50","data":"2026-11-10"},{"id":"pag_p1","desc":"Cachê — Ana","valor":"500","data":"2026-11-10"}]},
 {"id":"e2","nome":"Casamento Teste","tipo":"Casamento","cliente":"Noivos B","data":"2026-11-15","contratado":5000,"recebido":5000,"status":"Realizado",
  "gastos":[{"id":"g2","desc":"Alimentação","valor":800,"data":"2026-11-15"}]},
 {"id":"e3","nome":"Show Futuro","tipo":"Show","cliente":"Casa C","data":"2026-12-20","contratado":"3.000","recebido":0,"status":"Confirmado","gastos":[]}],
 "neg_equipe_pagamentos":[{"id":"p1","eventoId":"e1","colab":"Ana","valor":"500","pago":true,"data":"2026-11-10"},{"id":"p2","eventoId":"e2","colab":"Bruno","valor":300,"pago":false,"data":"2026-11-15"}],
 "neg_fixos":[{"id":1,"c0":"Aluguel do galpão","c1":"2.000","c2":"mensal","c3":"5","c5":"Saída"}],
 "neg_fluxo":[{"id":"f1","c0":"2026-11-05","c1":"Entrada","c2":"1.000","c3":"Aluguel de equipamento"},
  {"id":"f2","c0":"2026-11-06","c1":"Saída","c2":"250,00","c3":"Anúncio no Instagram"},
  {"id":"f3","c0":"2026-11-07","c1":"Saída","c2":"150","c3":"Material de escritório"},
  {"id":"fixo_1_2026-11-05","c0":"2026-11-05","c1":"Saída","c2":"2000","c3":"Aluguel do galpão"}]}
''')
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
if datetime.date.today().isoformat()[:7] != "2026-11" or datetime.date.today().day < 15:
    print("⚠ os dados de exemplo são de novembro/2026: com outra data as contas do mês mudam (o teste usa a data fixa abaixo)")
FIXA = "()=>{const R=Date; const T=new R('2026-11-30T12:00:00').getTime(); window.Date=class extends R{constructor(...a){super(...(a.length?a:[T]))} static now(){return T}};}"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        ctx.add_init_script("(" + FIXA + ")()")   # 22/12: sem os () a função nunca rodava e o teste só passava em novembro
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        def abrir(u):
            pg.goto(BASE + "termos.html"); pg.evaluate("()=>localStorage.clear()")
            pg.evaluate("(d)=>{for (const k in d) localStorage.setItem('bw_'+k+'_v1', JSON.stringify(d[k]));}", D)
            pg.goto(BASE + u); pg.wait_for_timeout(2600); return pg.inner_text("body").replace("\xa0", " ")
        t = abrir("lancamentos.html?a=pj")
        ok("R$ 12.000,00" in t and "R$ 4.900,50" in t and "R$ 7.099,50" in t and "R$ 300,00" in t, "Lançamentos PJ: entradas 12.000 · saídas 4.900,50 · resultado 7.099,50 · a pagar 300")
        ok("+ R$ 6.000,00" in t and "R$ 6,00" not in t, "recebido escrito \"6.000\" aparece como R$ 6.000,00 (antes: R$ 6,00)")
        t = abrir("negocio.html")
        ok("R$ 12.000,00" in t and "R$ 4.900,50" in t and "R$ 7.099,50" in t, "Minha empresa: os mesmos números dos Lançamentos")
        ok("Bruno" in t, "agenda da empresa mostra o cachê a pagar do Bruno sem ninguém ter aberto os Lançamentos")
        t = abrir("financeiro-painel.html?a=pj")
        ok("faturou R$ 12.000" in t and "lucrou R$ 7.100" in t, "Painel PJ aberto sozinho: receita 12.000 e lucro 7.100 (antes: 1.000 até abrir os Lançamentos)")
        ok("Coop A" in t and "R$ 6.000" in t, "Painel PJ: maior cliente Coop A com 6.000")
        t = abrir("indicadores.html")
        ok("R$ 16.000" in t and "R$ 2.801" in t and "R$ 2.400" in t and "R$ 10.800" in t, "Indicadores: faturamento 16.000 · custo variável 2.801 · custo fixo 2.400 · lucro 10.800")
        ok("No caixa" in t and "R$ 7.100" in t and "R$ 4.000 ainda a receber" in t and "R$ 300 de cachês a pagar" in t, "Indicadores explicam a diferença para o Painel PJ (7.100 no caixa)")
        t = abrir("eventos.html")
        ok("R$ 11.000,00" in t, "Eventos: faturado (recebido) 11.000")
        ok(not erros, "sem erro de JS " + "; ".join(erros[:2]))
        ctx.close()
    b.close()
srv.shutdown()
print(f"\n{'✅' if not falhas else '❌'} {len(falhas)} falhas")
