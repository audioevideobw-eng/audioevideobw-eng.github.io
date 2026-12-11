#!/usr/bin/env python3
"""11/12: fixos que se renovam sozinhos, nas PÁGINAS (bw-sync.js __bwFixosRenovar). Um fixo antigo da casa e um da empresa ganham os
6 próximos vencimentos só de abrir uma página logada (Minha casa, Contas, Minha empresa, Lançamentos). Uso: python3 docs/testes/teste_fixos_pagina.py"""
import http.server, json, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8931
STUB = ("window.supabase={createClient:function(){var u={id:'u1',email:'teste@exemplo.com'};return {auth:{getSession:async()=>({data:{session:{user:u}}}),getUser:async()=>({data:{user:u}}),"
        "onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}},signOut:async()=>({})},from(){var q={select(){return q},eq(){return q},order(){return q},limit(){return q},range(){return q},in(){return q},"
        "maybeSingle:async()=>({data:null}),single:async()=>({data:null}),upsert:async()=>({}),insert:async()=>({}),then:r=>r({data:[]})};return q},rpc:async()=>({data:null}),channel(){return {on(){return this},subscribe(){return this}}},"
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
    return r.abort()
DADOS = {"casa_fixos": [{"id": 11, "c0": "Aluguel TESTE", "c1": "1.500,00", "c2": "mensal", "c3": "10", "c4": "2025-01", "c5": "Moradia"}],
         "casa_contas": [{"id": "c1", "c0": "Luz", "c1": "180", "c2": "2026-01-15", "c3": "Sim"}],
         "neg_fixos": [{"id": 22, "c0": "Contador TESTE", "c1": "350", "c2": "mensal", "c3": "15", "c4": "2025-01", "c5": "Saída"}], "neg_fluxo": []}
falhas = 0
def ok(c, m):
    global falhas; print(("  ✓ " if c else "  ✗ ") + m); falhas += 0 if c else 1
with sync_playwright() as p:
    b = p.chromium.launch()
    for pag in ["casa.html", "contas.html", "negocio.html", "lancamentos.html?a=pj"]:
        for larg in (1280, 390):
            cx = b.new_context(viewport={"width": larg, "height": 800}, service_workers="block"); cx.route("**/*", rota)
            cx.add_init_script("if(!sessionStorage.__s){sessionStorage.__s=1;var d=%s;for(var k in d)localStorage.setItem('bw_'+k+'_v1',JSON.stringify(d[k]));}" % json.dumps(DADOS))
            pg = cx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
            pg.goto(BASE + pag); pg.wait_for_timeout(4200)
            r = pg.evaluate("""() => { var g = k => JSON.parse(localStorage.getItem('bw_' + k + '_v1') || '[]'), d = new Date(), h = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
              var c = g('casa_contas').filter(o => String(o.id).indexOf('fixo_11_') === 0), f = g('neg_fluxo').filter(o => String(o.id).indexOf('fixo_22_') === 0);
              return {c: c.length, cf: c.filter(o => o.c2 >= h).length, f: f.length, ff: f.filter(o => o.c0 >= h).length, luz: g('casa_contas').some(o => o.id === 'c1'), v: c[0] && c[0].c1, ids: new Set(c.map(o => o.id)).size} }""")
            ok(r["c"] == 6 and r["cf"] == 6 and r["ids"] == 6 and r["luz"] and r["v"] == "1.500,00", f"{pag} {larg}: fixo antigo da casa com os 6 próximos, sem repetir, conta comum intacta ({r['c']})")
            ok(r["f"] == 6 and r["ff"] == 6, f"{pag} {larg}: fixo antigo da empresa com os 6 próximos ({r['f']})")
            pg.reload(); pg.wait_for_timeout(4200)
            r2 = pg.evaluate("() => [JSON.parse(localStorage.getItem('bw_casa_contas_v1')).length, JSON.parse(localStorage.getItem('bw_neg_fluxo_v1')).filter(o => String(o.id).indexOf('fixo_22_') === 0).length]")
            ok(r2 == [7, 6], f"{pag} {larg}: recarregar não duplica {r2}")
            ok(not erros, f"{pag} {larg}: sem erro de JavaScript {erros[:1]}")
            cx.close()
    b.close()
print("\n✅ 0 falhas" if not falhas else f"\n❌ {falhas} falhas"); srv.shutdown(); raise SystemExit(1 if falhas else 0)
