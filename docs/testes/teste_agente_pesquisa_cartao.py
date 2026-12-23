#!/usr/bin/env python3
"""ASSISTENTE: COMPRA NO CARTÃO por voz/texto e PESQUISA com fontes (22/12/2026). Função bw-pesquisa simulada (a de verdade: teste_bw_pesquisa.mjs + conferência no ar).
Uso (na raiz): python3 docs/testes/teste_agente_pesquisa_cartao.py"""
import http.server, json, os, socketserver, sys, threading
from datetime import date, timedelta
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8896
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def stub(logado):
    sess = "{access_token:'t',user:{id:'u1',email:'teste@exemplo.com'}}" if logado else "null"
    return ("window.supabase={createClient:function(){const q={select(){return q},eq(){return q},neq(){return q},in(){return q},is(){return q},maybeSingle(){return q},"
            "order(){return q},limit(){return q},delete(){return q},upsert(){return q},insert(){return q},gt(){return q},gte(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};"
            "return {auth:{getSession:async()=>({data:{session:" + sess + "}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},"
            "from(){return q},rpc:async()=>({data:null,error:null}),channel(){return {on(){return this},subscribe(){return this}}},storage:{from(){return {list:async()=>({data:[]})}}}};}};")

import datetime
IA = {"r": None}; PQ = {"pedidos": [], "status": 200, "r": None, "ia": 0}
def rota_de(logado):
    def rota(r):
        u = r.request.url
        if "functions/v1/bw-pesquisa" in u: PQ["pedidos"].append(json.loads(r.request.post_data or "{}")); return r.fulfill(status=PQ["status"], content_type="application/json", body=json.dumps(PQ["r"]))
        if "functions/v1/bw-ia" in u: PQ["ia"] += 1; PQ["sis"] = json.loads(r.request.post_data or "{}").get("sistema", ""); return r.fulfill(status=200, content_type="application/json", body=json.dumps({"texto": json.dumps(IA["r"] or {"acoes": [{"tipo": "nada"}]}), "modelo": "simulado"}))
        if "pdfmake@" in u:   # o de verdade, se existir (npm i pdfmake@0.2.20 em /tmp/pm); senão um de mentira que devolve a definição
            arq = "/tmp/pm/node_modules/pdfmake/build/" + u.split("/")[-1]
            return r.fulfill(body=open(arq, encoding="utf-8").read() if os.path.exists(arq) else "window.pdfMake=window.pdfMake||{createPdf:d=>({getBuffer:c=>c(new TextEncoder().encode('%PDF-'+JSON.stringify(d)))})};pdfMake.vfs={};", content_type="application/javascript")
        if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
        if "supabase-js" in u: return r.fulfill(body=stub(logado), content_type="application/javascript")
        return r.abort()
    return rota
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
LER = "(k)=>JSON.parse(localStorage.getItem('bw_'+k+'_v1')||'[]')"
RESP = {"texto": "Dormir pouco piora a atenção [1]. A evidência é forte [1, 2].", "modo": "ciencia", "bases": ["Europe PMC"], "fontes": [{"n": 1, "titulo": "Sleep <b>restriction</b> and attention", "url": "https://doi.org/10.1/a", "info": "Silva · J Sleep · 2022", "usada": True}, {"n": 2, "titulo": "Sleep review", "url": "https://doi.org/10.1/b", "info": "", "usada": True}, {"n": 3, "titulo": "Outro", "url": "https://doi.org/10.1/c", "info": "", "usada": False}, {"n": 4, "titulo": "Mau", "url": "javascript:alert(1)", "info": "", "usada": True}]}
SEED = {"neg_eventos": [{"id": "ev1", "nome": "Convenção Alfa", "data": "2026-12-28", "status": "Confirmado", "gastos": []}], "casa_orcamento": [], "neg_fluxo": []}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for logado, larg in ((False, 1280), (True, 390)):
        print(f"\n=== {'logado' if logado else 'sem login'} · {larg}px ===")
        cx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", timezone_id="America/Sao_Paulo"); pg = cx.new_page(); pg.clock.set_fixed_time(datetime.datetime(2026, 12, 22, 18, 0)); pg.route("**/*", rota_de(logado)); erros = []
        cx.add_init_script("Object.defineProperty(window,'__bwPlano',{get(){return 'free'},set(v){},configurable:true});"); pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "contas.html"); pg.evaluate("(s)=>{localStorage.clear(); for(const k in s) localStorage.setItem('bw_'+k+'_v1', JSON.stringify(s[k])); localStorage.setItem('ui_tour', JSON.stringify({visto:99,v:99}));}", SEED); pg.reload(); pg.wait_for_function("window.BWAgente&&window.BWLanca&&window.BWCartao", timeout=15000); pg.wait_for_timeout(700)
        loc = lambda t: pg.evaluate("t=>BWAgente.entenderLocal(t)[0]", t)
        casos = [("comprei uma TV de 2 mil em 10x no Nubank", 2000, "total", 10, "Nubank", "TV", "casa"), ("comprei um tênis em 3x de 150 no cartão Inter", 150, "parcela", 3, "Inter", "Tênis", "casa"), ("gastei 89,90 no cartão de crédito com farmácia", 89.9, "total", 1, "", "Farmácia", "casa"),
                 ("comprei cabo hdmi de 600 reais em 2 vezes no Sicoob para a empresa", 600, "total", 2, "Sicoob", "Cabo hdmi", "negocio"), ("parcelei um notebook de 3 mil e 500 em doze vezes no cartão Itaú", 3500, "total", 12, "Itaú", "Notebook", "casa"), ("comprei 3 microfones por 600 em 2x no cartão Nubank", 600, "total", 2, "Nubank", "Microfones", "casa")]
        for t, v, m, n, c, d_, o in casos:
            a = loc(t); ok(a["tipo"] == "compra_cartao" and (a["valor"], a["modo"], a["parcelas"], a["cartao"], a["descricao"], a["onde"]) == (v, m, n, c, d_, o), f"“{t}” {'' if a['tipo']=='compra_cartao' and a['valor']==v and a['descricao']==d_ and a['cartao']==c else a}")
        for t, tp in (("fatura do cartão de 800 que vence dia 10", "conta_pagar"), ("gastei 50 no mercado", "gasto_casa"), ("comprei pão por 12 reais", "gasto_casa"), ("me lembra de pesquisar preço de led amanhã às 10", "tarefa"), ("buscar o joão na escola às 17h", "tarefa"), ("recebi 2000 em 2x do cliente", "entrada_negocio")):
            a = loc(t); ok(a["tipo"] == tp, f"“{t}” continua {tp} ({a['tipo']})")
        for t, m, q in (("O que os estudos dizem sobre dormir pouco?", "ciencia", None), ("pesquisa científica sobre ruído e perda auditiva", "ciencia", "Ruído e perda auditiva"), ("é comprovado cientificamente que café faz mal?", "ciencia", None), ("Pesquisa as regras do MEI", "web", "As regras do MEI"), ("procura na internet o preço do painel de LED P3", "web", "O preço do painel de LED P3"), ("últimas notícias sobre IA", "web", None)):
            a = loc(t); ok(a["tipo"] == "pesquisar" and a["modo"] == m and (q is None or a["pergunta"] == q), f"“{t}” pesquisa em {m} → {a.get('pergunta')}")
        # compra completa pela tela
        IA["r"] = {"acoes": [{"tipo": "compra_cartao", "descricao": "TV", "valor": 2000, "modo": "total", "parcelas": 10, "cartao": "Nubank", "onde": "casa", "data": "2026-12-22"}]}
        pg.evaluate("BWAgente.processar('comprei uma TV de 2 mil em 10x no Nubank')"); pg.wait_for_timeout(1000)
        ok("10x de R$ 200,00" in pg.inner_text("[data-ccr]").replace("\xa0", " ") and not pg.evaluate(LER, "casa_orcamento"), "mostra o cartão com as parcelas e nada é gravado antes do ✓")
        pg.click('.bwg-ac [data-g="lancar"]'); pg.wait_for_timeout(300); ok("vence" in pg.inner_text(".bwg-st") and not pg.evaluate(LER, "casa_orcamento"), "cartão novo: pede o dia em que a fatura vence")
        pg.fill('[data-k="vence"]', "10"); pg.dispatch_event('[data-k="vence"]', "change"); pg.wait_for_timeout(100); ok("10/01/2027" in pg.inner_text("[data-ccr]"), "mostra quando vence a primeira")
        pg.screenshot(path=f"/tmp/ag_cartao_{larg}.png"); pg.click('.bwg-ac [data-g="lancar"]'); pg.wait_for_timeout(400); o = pg.evaluate(LER, "casa_orcamento")
        ok(len(o) == 10 and o[0]["c0"] == "TV (1/10)" and o[0]["data"] == "2027-01-10" and o[9]["data"] == "2027-10-10" and all(x["c3"] == "200" and x["cc"]["cartao"] == "Nubank" for x in o), "10 parcelas no mesmo formato dos Lançamentos")
        pg.evaluate("BWAgente.processar('desfaz')"); pg.wait_for_timeout(900) if not logado else None
        if not logado:
            ok(pg.evaluate(LER, "casa_orcamento") == [], "desfazer tira as 10 parcelas de uma vez")
            pg.evaluate("BWAgente.processar('o que os estudos dizem sobre café?')"); pg.wait_for_timeout(600); ok("Entre na sua conta" in pg.inner_text("#bwgAc") and not PQ["pedidos"], "sem login: avisa e não chama nada")
        else:
            IA["r"] = {"acoes": [{"tipo": "compra_cartao", "descricao": "Cabo", "valor": 300, "parcelas": 3, "cartao": "nubank", "onde": "casa"}]}; pg.evaluate("BWAgente.processar('mais uma compra')"); pg.wait_for_timeout(900)
            ok(pg.input_value('[data-k="vence"]') == "10", "cartão já usado: vencimento vem sozinho")
            ok(len(PQ["sis"]) < 6000 and "abrir: pagina" in PQ["sis"] and "compra_cartao" in PQ["sis"], f"as instruções cabem no limite da IA ({len(PQ['sis'])} de 6000)")
            PQ["r"] = RESP; n0 = PQ["ia"]; pg.evaluate("BWAgente.processar('o que os estudos dizem sobre dormir pouco?')"); pg.wait_for_timeout(900)
            ok(PQ["pedidos"] == [{"pergunta": "O que os estudos dizem sobre dormir pouco?", "modo": "ciencia"}] and PQ["ia"] == n0, "só a pergunta vai para a pesquisa (nada da agenda ou das contas)")
            ok(pg.locator(".bwg-fontes a").count() == 3 and pg.locator('.bwg-fontes a[href^="javascript"]').count() == 0 and pg.locator(".bwg-mais a").count() == 1 and pg.locator(".bwg-n").count() == 2, "resposta com números, fontes clicáveis e link perigoso barrado")
            ok("<b>restriction</b>" in pg.inner_text(".bwg-fontes") and pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "título de fora entra como texto; sem rolagem lateral"); pg.screenshot(path=f"/tmp/ag_pesq_{larg}.png")
            pg.click('[data-g="pesq"]'); pg.wait_for_timeout(500); ok(PQ["pedidos"][-1]["modo"] == "web", "o botão troca para a internet")
            IA["r"] = {"acoes": [{"tipo": "pesquisar", "modo": "web", "pergunta": "Qual o limite do MEI?"}]}; pg.evaluate("BWAgente.processar('qual o limite do MEI hoje?')"); pg.wait_for_timeout(900); ok(PQ["pedidos"][-1]["pergunta"] == "Qual o limite do MEI?", "pergunta que muda com o tempo: a IA manda pesquisar (conta FREE)")
            # PDF: botão, pedido junto e "transforma em pdf"; e o olho de privacidade não esconde preço público
            PQ["r"] = dict(RESP, texto=RESP["texto"] + " Custa R$ 81,50 e α ≥ 2.\n\nSegundo parágrafo com acentuação: ação, já, você.")
            with pg.expect_download() as dl: pg.evaluate("BWAgente.processar('o que os estudos dizem sobre dormir pouco e gera um PDF')")
            arq = f"/tmp/ag_{larg}.pdf"; dl.value.save_as(arq); cab = open(arq, "rb").read(5); ok(cab == b"%PDF-" and dl.value.suggested_filename == "o-que-os-estudos-dizem-sobre-dormir-pouco.pdf" and PQ["pedidos"][-1]["pergunta"] == "O que os estudos dizem sobre dormir pouco", f"pesquisa e já entrega o PDF ({dl.value.suggested_filename}); a palavra PDF não vai na busca"); pg.wait_for_timeout(300)
            n1 = len(PQ["pedidos"])
            with pg.expect_download() as d2: pg.click('[data-g="pdfResp"]')
            with pg.expect_download() as d3: pg.evaluate("BWAgente.processar('transforma em pdf')")
            ok(d2.value.suggested_filename == d3.value.suggested_filename and len(PQ["pedidos"]) == n1, "botão 📄 PDF e “transforma em pdf” usam a mesma resposta, sem pesquisar de novo")
            ok(pg.evaluate("BWAgente.entenderLocal('me lembra de mandar o pdf amanhã às 10')[0].tipo") == "tarefa", "“me lembra de mandar o pdf” continua tarefa")
            pg.evaluate("localStorage.setItem('ui_ocultar','1')"); pg.reload(); pg.wait_for_function("window.BWAgente&&window.BWCartao", timeout=15000); pg.wait_for_timeout(700)
            ok(pg.evaluate("document.documentElement.classList.contains('bw-oculto')"), "olho ligado"); pg.evaluate("BWAgente.processar('pesquisa quanto custa')"); pg.wait_for_timeout(900)
            ok("R$ 81,50" in pg.inner_text(".bwg-resp") and pg.locator(".bwg-pub .bw-din").count() == 0, "com o olho ligado, o preço da pesquisa continua à vista")
            PQ["status"] = 429; PQ["r"] = {"erro": "limite"}; pg.evaluate("BWAgente.processar('pesquisa preço de led')"); pg.wait_for_timeout(700); ok("pesquisas de hoje" in pg.inner_text("#bwgAc") and pg.locator('[data-g="pesq"]').count() == 1, "limite do dia: diz o motivo e deixa tentar de novo"); PQ["status"] = 200
        ok(not erros, f"sem erro de JS {erros[:2]}"); PQ["pedidos"] = []; cx.close()
    b.close()
print("\n" + (f"❌ {len(falhas)} falha(s)" if falhas else "✅ tudo certo")); raise SystemExit(1 if falhas else 0)
