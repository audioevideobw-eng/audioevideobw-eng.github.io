#!/usr/bin/env python3
"""SERVIÇO × PRODUTO (10/12): o RECEBI dos Lançamentos PJ nasce como SERVIÇO, tem os botões SERVIÇO | PRODUTO, grava nat="p" no fluxo e recProd no
evento, mostra o selo na lista, o ALTERAR troca (e aceita OS DOIS no evento); INDICADORES separam fatProd e o PRÓ-LABORE puxa serviços e vendas
separados. Lançamento antigo (sem marca) conta como serviço. 1280/390. Uso: python3 docs/testes/teste_servico_produto.py"""
import http.server, json, os, socketserver, threading, datetime
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8958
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
H = datetime.date.today(); HOJE = H.isoformat()
SEED = {"neg_eventos": [{"id": "e1", "nome": "Feira Teste", "data": HOJE, "status": "Realizado", "contratado": "4000", "recebido": 0, "gastos": []}],
        "neg_fluxo": [{"id": "ant1", "c0": HOJE, "c1": "Entrada", "c2": "1000", "c3": "Entrada antiga"}]}
LER = "(k)=>JSON.parse(localStorage.getItem('bw_'+k+'_v1')||'[]')"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "termos.html"); pg.evaluate("(S)=>{localStorage.clear();Object.keys(S).forEach(k=>localStorage.setItem('bw_'+k+'_v1',JSON.stringify(S[k])))}", SEED)
        pg.goto(BASE + "lancamentos.html?a=pj"); pg.wait_for_timeout(1500)
        ok(pg.locator('[data-uid="fluxo:ant1"] [data-nat-selo="s"]').count() == 1, "entrada antiga (sem marca) aparece como SERVIÇO")
        def novo(dest, valor, nat=None, ev=None, desc=None):
            pg.click("#lcNovo"); pg.click('[data-que="entrada"]'); pg.click(f'[data-dest="{dest}"]')
            if nat is None: ok(pg.input_value("#fxNat") == "s" and pg.locator('[data-nat="s"].on').count() == 1, f"{dest}: já vem como SERVIÇO")
            pg.fill("#fxValor", valor)
            if desc: pg.fill("#fxDesc", desc)
            if ev: pg.select_option("#fxEv", ev)
            if nat: pg.click(f'[data-nat="{nat}"]')
            pg.click("#fxLancar"); pg.wait_for_timeout(400)
        novo("neg_entrada", "500", None, None, "Consultoria")
        novo("neg_entrada", "1.200,00", "p", None, "Venda de cabos")
        fl = pg.evaluate(LER, "neg_fluxo")
        sv = [x for x in fl if x.get("c3") == "Consultoria"][0]; pr = [x for x in fl if x.get("c3") == "Venda de cabos"][0]
        ok("nat" not in sv and pr.get("nat") == "p" and pr["c2"] == "1200", "fluxo: serviço sem marca, produto com nat=p e valor 1.200")
        ok(pg.locator(f'[data-uid="fluxo:{pr["id"]}"] [data-nat-selo="p"]').count() == 1, "selo PRODUTO na lista")
        novo("ev_receita", "3000", "p", "e1")
        ev = pg.evaluate(LER, "neg_eventos")[0]
        ok(float(ev["recebido"]) == 3000 and float(ev.get("recProd", 0)) == 3000, "evento: recebido 3.000 todo como produto")
        ok(pg.locator('[data-uid="evrec:e1"] [data-nat-selo="p"]').count() == 1, "selo PRODUTO no pagamento do evento")
        # alterar o evento para OS DOIS
        pg.click('[data-uid="evrec:e1"] [data-ed]'); pg.wait_for_timeout(200)
        ok(pg.locator('[data-nat="m"]').count() == 1 and pg.input_value("#fxNat") == "p", "ALTERAR do evento abre em PRODUTO e oferece OS DOIS")
        pg.click('[data-nat="m"]'); pg.click("#fxSalvar"); pg.wait_for_timeout(200)
        ok(pg.locator("#lcFolha").is_visible(), "OS DOIS sem dizer quanto é produto não salva")
        pg.fill("#fxProd", "1.000"); pg.click("#fxSalvar"); pg.wait_for_timeout(400)
        ev = pg.evaluate(LER, "neg_eventos")[0]
        ok(float(ev["recProd"]) == 1000 and pg.locator('[data-uid="evrec:e1"] [data-nat-selo="m"]').count() == 1, "evento: 1.000 de produto em 3.000, selo SERVIÇO + PRODUTO")
        # alterar a venda para serviço e voltar
        pg.click(f'[data-uid="fluxo:{pr["id"]}"] [data-ed]'); pg.wait_for_timeout(200); pg.click('[data-nat="s"]'); pg.click("#fxSalvar"); pg.wait_for_timeout(400)
        ok("nat" not in [x for x in pg.evaluate(LER, "neg_fluxo") if x["id"] == pr["id"]][0], "ALTERAR troca PRODUTO → SERVIÇO")
        pg.click(f'[data-uid="fluxo:{pr["id"]}"] [data-ed]'); pg.wait_for_timeout(200); pg.click('[data-nat="p"]'); pg.click("#fxSalvar"); pg.wait_for_timeout(400)
        ok([x for x in pg.evaluate(LER, "neg_fluxo") if x["id"] == pr["id"]][0].get("nat") == "p", "… e SERVIÇO → PRODUTO")
        est = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(est <= 0, f"sem estouro ({est})")
        # indicadores: evento contratado 4.000 com 1/3 produto = 1.333,33; fluxo 1.000 + 500 serviço + 1.200 produto
        pg.goto(BASE + "prolabore.html"); pg.wait_for_timeout(1500)
        R = pg.evaluate("()=>{var D={};['neg_eventos','neg_equipe_pagamentos','neg_fluxo','neg_fixos','neg_propostas'].forEach(k=>D[k]=JSON.parse(localStorage.getItem('bw_'+k+'_v1')||'[]'));var r=BWIndicadores.calcular(D,'3m');return {fat:r.fat,p:r.fatProd,s:r.fatServ,m:r.per.meses}}")
        ok(abs(R["fat"] - 6700) < .01 and abs(R["p"] - (1200 + 4000 / 3)) < .01 and abs(R["s"] - (6700 - 1200 - 4000 / 3)) < .01, f"indicadores: faturamento 6.700 = serviços {R['s']:.2f} + produtos {R['p']:.2f}")
        pg.click("#plPuxar"); pg.wait_for_timeout(400)
        fs = pg.input_value('[data-pl="fs"]'); fv = pg.input_value('[data-pl="fv"]')
        ok(fs == str(round(R["s"] / R["m"])) and fv == str(round(R["p"] / R["m"])) and fv != "0", f"pró-labore puxou separado: serviços {fs} · vendas {fv}")
        # recebimento FIXO: botões aparecem só na entrada, padrão serviço, produto marca os lançamentos gerados, o selo troca
        pg.goto(BASE + "lancamentos.html?a=pj"); pg.wait_for_timeout(1500)
        t = pg.locator('h3[data-seta="lc-fixos"]'); t.scroll_into_view_if_needed()
        if not pg.locator("#fzNome").is_visible(): t.click()
        ok(not pg.locator("#fzNatBox").is_visible(), "fixo de custo não mostra serviço/produto")
        pg.fill("#fzNome", "Assinatura de kits"); pg.fill("#fzValor", "200"); pg.select_option("#fzTipo", "Entrada")
        ok(pg.locator("#fzNatBox").is_visible() and pg.input_value("#fzNat") == "s", "recebimento fixo mostra os botões e já vem SERVIÇO")
        pg.click('[data-fznat="p"]'); pg.click("#fzAdd"); pg.wait_for_timeout(500)
        fx = pg.evaluate(LER, "neg_fixos")[0]; ger = [x for x in pg.evaluate(LER, "neg_fluxo") if str(x["id"]).startswith("fixo_")]
        ok(fx.get("nat") == "p" and len(ger) == 6 and all(x.get("nat") == "p" for x in ger), "fixo de produto: 6 lançamentos gerados com nat=p")
        ok(pg.locator(f'[data-natfixo="{fx["id"]}"][data-nat-selo="p"]').is_visible(), "selo PRODUTO ⇄ no fixo")
        pg.click(f'[data-natfixo="{fx["id"]}"]'); pg.wait_for_timeout(400)
        ger = [x for x in pg.evaluate(LER, "neg_fluxo") if str(x["id"]).startswith("fixo_")]
        ok("nat" not in pg.evaluate(LER, "neg_fixos")[0] and len(ger) == 6 and not any("nat" in x for x in ger), "tocar no selo volta para SERVIÇO no fixo e nos lançamentos que vêm")
        pg.click(f'[data-natfixo="{fx["id"]}"]'); pg.wait_for_timeout(400)
        ok(all(x.get("nat") == "p" for x in pg.evaluate(LER, "neg_fluxo") if str(x["id"]).startswith("fixo_")), "… e de novo para PRODUTO")
        est = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(est <= 0, f"lançamentos com fixo sem estouro ({est})")
        # tela de EVENTOS: selo que troca + Marcar recebido respeita
        pg.evaluate("()=>{var l=JSON.parse(localStorage.getItem('bw_neg_eventos_v1'));l.push({id:'e2',nome:'Venda de kits',data:'%s',status:'Confirmado',contratado:'2000',recebido:0,gastos:[]});localStorage.setItem('bw_neg_eventos_v1',JSON.stringify(l));var d=JSON.parse(localStorage.getItem('ui_dobras')||'{}');d.ev_e1=1;d.ev_e2=1;localStorage.setItem('ui_dobras',JSON.stringify(d))}" % HOJE)
        pg.goto(BASE + "eventos.html"); pg.wait_for_timeout(1800)
        for aba in pg.locator('#evLista h3.fechada, #evLista [data-seta].fechada').all():
            try: aba.click(timeout=800)
            except Exception: pass
        pg.wait_for_timeout(300)
        ok(pg.locator('[data-evnat="e2"][data-nat="s"]').count() == 1, "evento novo: selo SERVIÇO")
        ok(pg.evaluate("()=>window.__evNat(JSON.parse(localStorage.getItem('bw_neg_eventos_v1')).filter(e=>e.id==='e1')[0])") == "m", "evento com parte produto conta como SERVIÇO + PRODUTO")
        pg.locator('[data-evnat="e2"]').click(force=True); pg.wait_for_timeout(500)
        e2 = [x for x in pg.evaluate(LER, "neg_eventos") if x["id"] == "e2"][0]
        ok(e2.get("nat") == "p" and "recProd" not in e2 and pg.locator('[data-evnat="e2"][data-nat="p"]').count() == 1, "tocar no selo: evento vira PRODUTO (ainda sem recebido)")
        pg.locator('[data-pago="e2"]').click(force=True); pg.wait_for_timeout(700)
        e2 = [x for x in pg.evaluate(LER, "neg_eventos") if x["id"] == "e2"][0]
        ok(float(e2["recebido"]) == 2000 and float(e2.get("recProd", 0)) == 2000, "Marcar recebido num evento de produto: 2.000 como produto")
        pg.locator('[data-evnat="e2"]').click(force=True); pg.wait_for_timeout(500)
        e2 = [x for x in pg.evaluate(LER, "neg_eventos") if x["id"] == "e2"][0]
        ok("nat" not in e2 and "recProd" not in e2 and float(e2["recebido"]) == 2000, "tocar de novo volta para SERVIÇO sem mexer no valor")
        est = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(est <= 0, f"eventos sem estouro ({est})")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0] if erros else "")); ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s):\n - " + "\n - ".join(falhas))); raise SystemExit(1 if falhas else 0)
