#!/usr/bin/env python3
"""COMPRA NO CARTÃO nos LANÇAMENTOS (22/12): parcelas no mês em que a fatura vence, centavos exatos, fechamento, dia 31, parcela do meio, PJ × PF, evento,
alterar, excluir (só uma, as seguintes, tudo), faturas do mês e os mesmos números em Minha empresa / Minha casa. Relógio fixo em 22/12/2026. 1280 e 390 px.
Uso (na raiz): python3 docs/testes/teste_lancamentos_cartao.py"""
import http.server, json, os, socketserver, threading, datetime
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa: selo SRI fora só no servidor de teste (23/11)
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8894
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q},rpc:async()=>({data:null,error:null})}}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)

L = lambda k: f"JSON.parse(localStorage.getItem('bw_{k}_v1')||'[]')"
SEM = "document.documentElement.scrollWidth - document.documentElement.clientWidth"
SEMENTE = {"neg_eventos": [{"id": "ev1", "nome": "Evento Teste", "data": "2026-12-10", "valor": 5000, "recebido": 0, "gastos": []}], "neg_fluxo": [], "casa_orcamento": []}
def comprar(pg, valor, de, vence, fecha="", desc="", cartao="Cartão Teste", modo="total", compra="2026-12-22", ini=None):
    pg.fill("#ccValor", valor); pg.select_option("#ccModo", modo); pg.fill("#ccCompra", compra); pg.select_option("#ccDe", str(de)); pg.fill("#ccDesc", desc)
    pg.fill("#ccCartao", cartao); pg.fill("#ccVence", str(vence)); pg.fill("#ccFecha", str(fecha))
    if ini: pg.select_option("#ccIni", str(ini))
def abrir(pg, texto):   # abre todos os itens, lista tudo e toca em ALTERAR
    pg.evaluate("document.getElementById('lcPeriodo').value='tudo'; document.getElementById('lcPeriodo').onchange()")
    pg.evaluate("t => { const i=[...document.querySelectorAll('#lcLista .lc-item')].find(x=>x.querySelector('.t b').textContent===t); i.querySelector('[data-ed]').click(); }", texto); pg.wait_for_timeout(200)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500, timezone_id="America/Sao_Paulo"); ctx.route("**/*", rota)
        pg = ctx.new_page(); pg.clock.set_fixed_time(datetime.datetime(2026, 12, 22, 15, 0)); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "termos.html"); pg.evaluate("s => { localStorage.clear(); for (const k in s) localStorage.setItem('bw_' + k + '_v1', JSON.stringify(s[k])); }", SEMENTE)
        pg.goto(BASE + "lancamentos.html?a=pf"); pg.wait_for_timeout(1800)
        # contas puras
        pr = lambda c, f, v: pg.evaluate("a => __lanc.ccPrimeira(a[0], a[1], a[2])", [c, f, v])
        ok(pr("2026-12-02", 3, 10) == "2026-12-10" and pr("2026-12-03", 3, 10) == "2027-01-10", "véspera do fechamento cai nesta fatura; no dia do fechamento, na próxima")
        ok(pr("2026-12-22", 28, 5) == "2027-01-05" and pr("2026-12-29", 28, 5) == "2027-02-05", "vencimento menor que o fechamento cai no mês seguinte (e vira o ano)")
        ok(pr("2026-12-22", 0, 10) == "2027-01-10" and pr("2027-01-25", 20, 31) == "2027-02-28", "sem fechamento usa 7 dias antes; dia 31 em fevereiro vira 28")
        v = pg.evaluate("[__lanc.ccPartes(1000,3), __lanc.ccPartes(0.05,3), __lanc.ccPartes(1234.57,12)]")
        ok(v[0] == [333.34, 333.33, 333.33] and all(round(sum(x), 2) == t for x, t in zip(v, (1000, .05, 1234.57))), "os centavos fecham no total exato")
        ds = [x["data"] for x in pg.evaluate("__lanc.ccParcelas({total:100,de:4,ini:1,vence:31,primeira:'2027-01-31'})")]
        ok(ds == ["2027-01-31", "2027-02-28", "2027-03-31", "2027-04-30"], "dia 31 não pula mês")
        # PF
        ok(not pg.locator("#lcFaturas").is_visible(), "sem compra no cartão, o quadro das faturas não aparece")
        antes = pg.evaluate("localStorage.getItem('bw_neg_fluxo_v1')")
        pg.click("#lcNovo"); pg.click('[data-que="cartao"]'); pg.wait_for_timeout(150)
        ok(not pg.locator("#ccIniBox").is_visible(), "à vista não pergunta em que parcela está")
        pg.click("#fxLancar"); ok("valor" in pg.inner_text("#lcFxAviso").lower(), "sem valor não lança")
        comprar(pg, "1.000,00", 3, 10, 3, "Geladeira"); pg.select_option("#ccCat", "Moradia"); prev = pg.inner_text("#ccPrev")
        ok("3x de R$ 333,34" in prev.replace("\u00a0", " ") and "10/01/2027" in prev and "10/03/2027" in prev, "mostra as parcelas antes de lançar")
        ok(pg.evaluate(SEM) <= 0 and pg.evaluate("(()=>{const f=document.querySelector('.lc-fx');return f.scrollWidth-f.clientWidth})()") <= 0, "a folha não passa da tela")
        pg.screenshot(path=f"/tmp/cc_form_{largura}.png")
        pg.click("#fxLancar"); pg.wait_for_timeout(250); o = pg.evaluate(L("casa_orcamento"))
        ok([(x["c3"], x["data"], x["c4"]) for x in o] == [("333.34", "2027-01-10", "2027-01"), ("333.33", "2027-02-10", "2027-02"), ("333.33", "2027-03-10", "2027-03")] and all(x["c2"] == "Despesa" and x["c1"] == "Moradia" for x in o), "3 gastos da casa no mês de cada fatura, com a categoria")
        ok(pg.evaluate("localStorage.getItem('bw_neg_fluxo_v1')") == antes, "a empresa não foi tocada")
        ok("333,34" in pg.inner_text("#lcFatCorpo") and "666,66" in pg.inner_text("#lcFatCorpo"), "o quadro mostra a fatura do mês e os próximos meses")
        # trocar de tipo não perde o digitado; cartão lembrado; parcela do meio
        pg.click("#lcNovo"); pg.click('[data-que="gasto"]'); pg.fill("#fxValor", "50,00"); pg.fill("#fxDesc", "Curso"); pg.click('[data-que="cartao"]'); pg.wait_for_timeout(100)
        ok(pg.input_value("#ccValor") == "50,00" and pg.input_value("#ccDesc") == "Curso", "trocar de GASTEI para CARTÃO guarda o que foi digitado")
        pg.click('[data-cc="Cartão Teste"]'); ok(pg.input_value("#ccVence") == "10" and pg.input_value("#ccFecha") == "3", "tocar no cartão usado traz vencimento e fechamento")
        pg.select_option("#ccModo", "parc"); pg.fill("#ccCompra", "2026-09-15"); pg.select_option("#ccDe", "10"); pg.select_option("#ccIni", "3"); pg.wait_for_timeout(100)
        ok(pg.input_value("#ccPri") == "2026-12-10", "compra antiga começando na 3ª: vence em dezembro")
        pg.click("#fxLancar"); pg.wait_for_timeout(250); c = [x for x in pg.evaluate(L("casa_orcamento")) if x["cc"]["desc"] == "Curso"]
        ok(len(c) == 8 and c[0]["c0"] == "Curso (3/10)" and c[-1]["data"] == "2027-07-10" and c[0]["cc"]["total"] == 500, "lança só da 3 à 10, valor por parcela")
        # número de cartão nunca é guardado
        pg.click("#lcNovo"); pg.click('[data-que="cartao"]'); comprar(pg, "10", 1, 10, 3, "Teste", "Visa 4111 1111 1111 1111"); pg.click("#fxLancar"); pg.wait_for_timeout(200)
        ok("4111" not in pg.evaluate("localStorage.getItem('bw_casa_orcamento_v1')"), "número de cartão digitado no apelido é jogado fora")
        # excluir só uma, editar (não volta), excluir as seguintes
        abrir(pg, "Geladeira (2/3)"); pg.click('[data-ccdel="so"]'); pg.wait_for_timeout(200)
        abrir(pg, "Geladeira (1/3)"); pg.fill("#ccDesc", "Geladeira nova"); pg.click("#ccSalvar"); pg.wait_for_timeout(250)
        g = [x["c0"] for x in pg.evaluate(L("casa_orcamento")) if x["cc"]["desc"].startswith("Geladeira")]
        ok(g == ["Geladeira nova (1/3)", "Geladeira nova (3/3)"], "a parcela excluída não volta quando a compra é alterada")
        abrir(pg, "Curso (5/10)"); pg.click('[data-ccdel="dep"]'); pg.wait_for_timeout(200)
        ok([x["cc"]["n"] for x in pg.evaluate(L("casa_orcamento")) if x["cc"]["desc"] == "Curso"] == [3, 4], "excluir esta e as seguintes deixa as anteriores")
        # números iguais em Minha casa
        n = pg.evaluate("(()=>{const l=__lanc.itens().filter(o=>o.data.slice(0,7)==='2026-12'&&o.sinal==='s');return [l.filter(o=>o.realizado).reduce((a,o)=>a+o.valor,0), l.filter(o=>!o.realizado).reduce((a,o)=>a+o.valor,0)]})()")
        pg.goto(BASE + "casa.html"); pg.wait_for_timeout(1200); m = pg.evaluate("(()=>{const r=BWAmbiente.numeros('pf');return [r.sai,r.pagar]})()")
        ok(n == m and n[0] == 50, f"Minha casa mostra o mesmo ({n} × {m})")
        # PJ
        pf0 = pg.evaluate("localStorage.getItem('bw_casa_orcamento_v1')")
        pg.goto(BASE + "lancamentos.html?a=pj"); pg.wait_for_timeout(1800); pg.click("#lcNovo"); pg.click('[data-que="cartao"]'); pg.click('[data-dest="neg_saida"]')
        ok(pg.locator("[data-cc]").count() == 0, "o cartão da casa não aparece na empresa")
        comprar(pg, "600", 2, 10, 3, "Cabo HDMI", "Cartão Empresa", compra="2026-11-20"); pg.click("#fxLancar"); pg.wait_for_timeout(250)
        f = pg.evaluate(L("neg_fluxo")); ok([(x["c0"], x["c1"], x["c2"]) for x in f] == [("2026-12-10", "Saída", "300"), ("2027-01-10", "Saída", "300")], "empresa: saídas no fluxo, no vencimento")
        abrir(pg, "Cabo HDMI (1/2)"); pg.click('[data-dest="ev_custo"]'); pg.wait_for_timeout(150); pg.click("#ccSalvar"); ok("evento" in pg.inner_text("#lcFxAviso").lower() and len(pg.evaluate(L("neg_fluxo"))) == 2, "sem evento não salva e nada se perde")
        pg.select_option("#ccEv", "ev1"); pg.click("#ccSalvar"); pg.wait_for_timeout(250)
        ev = pg.evaluate(L("neg_eventos"))[0]; f = pg.evaluate(L("neg_fluxo"))
        ok(len(ev["gastos"]) == 2 and len(f) == 2 and all(x["id"].startswith("gasto_") for x in f) and pg.evaluate("__lanc.itens().length") == 2, "mudou para custo do evento, sem duplicar")
        pg.goto(BASE + "negocio.html"); pg.wait_for_timeout(1200); ok(pg.evaluate("(()=>{const r=BWAmbiente.numeros('pj');return [r.sai,r.pagar]})()") == [300, 0], "Minha empresa conta só a parcela que venceu")
        pg.goto(BASE + "lancamentos.html?a=pj"); pg.wait_for_timeout(1800); pg.screenshot(path=f"/tmp/cc_lista_{largura}.png", full_page=True)
        abrir(pg, "Cabo HDMI (2/2)"); pg.click('[data-ccdel="tudo"]'); pg.wait_for_timeout(250)
        ok(pg.evaluate(L("neg_fluxo")) == [] and pg.evaluate(L("neg_eventos"))[0]["gastos"] == [], "excluir a compra inteira limpa o evento e o fluxo")
        ok(pg.evaluate("localStorage.getItem('bw_casa_orcamento_v1')") == pf0, "a casa não foi tocada pela empresa")
        ok(pg.evaluate(SEM) <= 0 and not erros, f"sem rolagem lateral e sem erro {erros[:2]}"); ctx.close()
    b.close()
print("\n" + ("❌ " + str(len(falhas)) + " falha(s): " + "; ".join(falhas) if falhas else "✅ tudo certo")); raise SystemExit(1 if falhas else 0)
