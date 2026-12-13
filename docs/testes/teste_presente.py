#!/usr/bin/env python3
"""Teste do PRESENTE de 7 dias de PRO (13/12, dono): botão do presente ao lado do selo, a caixa abre com animação, o assistente aparece
com a fala, o plano vira PRO e o botão some; presente já aberto não repete; sem estouro em 1280/390/360. Supabase SIMULADO.
Uso (na raiz): python3 docs/testes/teste_presente.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8893
STUB = """window.__chamadas=[];window.__plano={plano:'free',ate:null,hoje:0,presente:window.__presente0||'novo'};
window.supabase={createClient:function(){var s={user:{id:'u1',email:'teste@exemplo.com',user_metadata:{}}};
 function q(){var o={select:()=>o,eq:()=>o,in:()=>o,order:()=>o,limit:()=>o,gte:()=>o,lte:()=>o,is:()=>o,maybeSingle:async()=>({data:null}),single:async()=>({data:null}),upsert:async()=>({data:null}),insert:async()=>({data:null}),update:()=>o,delete:()=>o,then:(f)=>f({data:[],error:null})};return o}
 return {auth:{getSession:async()=>({data:{session:s}}),getUser:async()=>({data:{user:s.user}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}},signOut:async()=>({})},
  from:q,channel(){var c={on:()=>c,subscribe:()=>c,send:async()=>({})};return c},removeChannel(){},storage:{from(){return {list:async()=>({data:[]})}}},functions:{invoke:async()=>({data:null})},
  rpc:async function(n){window.__chamadas.push(n);
   if(n==='bw_plano_meu')return {data:window.__plano};
   if(n==='bw_presente_abrir'){ if(window.__plano.presente!=='novo')return {data:{ok:false,erro:'JA_ABERTO'}}; window.__plano={plano:'pro',ate:'2026-12-20',hoje:0,presente:'aberto'}; return {data:{ok:true,dias:7,ate:'2026-12-20'}}; }
   return {data:null}; }}}};"""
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
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390, 360):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 800}, service_workers="block"); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "config.html"); pg.wait_for_timeout(2500)
        bt = pg.locator(".bw-presente--topo:visible")
        ok(bt.count() >= 1, "botão do presente à vista")
        ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro com o presente no topo")
        ok(pg.locator("#plvPresente:visible").count() == 1, "Meu plano mostra ABRIR MEU PRESENTE")
        pg.locator(".bw-presente--topo").first.click(force=True); pg.wait_for_timeout(400)
        ok(pg.locator("#bwPres .bw-pres-caixa").is_visible(), "a caixa do presente aparece fechada")
        ok("bw_presente_abrir" not in pg.evaluate("window.__chamadas"), "nada é ativado só por mostrar a caixa")
        cx = pg.locator("#bwPresCaixa").bounding_box()
        ok(cx and cx["x"] >= 0 and cx["x"] + cx["width"] <= larg and cx["y"] >= 0, "caixa inteira na tela")
        pg.locator("#bwPresCaixa").click(force=True); pg.wait_for_timeout(1500)
        ok(pg.locator("#bwPres.aberto").count() == 1, "o presente abriu (luz e efeitos)")
        ok(pg.locator("#bwPresRobo").is_visible(), "o assistente aparece")
        t = pg.locator("#bwPresTxt").inner_text()
        ok("Agora você é PRO por 7 dias. Aproveite!" in t and "20/12/2026" in t, "fala do assistente + até quando vai o PRO")
        if larg == 390: pg.screenshot(path="/tmp/presente_390.png")
        if larg == 1280: pg.screenshot(path="/tmp/presente_1280.png")
        ok(pg.evaluate("window.__chamadas.filter(x=>x==='bw_presente_abrir').length") == 1, "ativou uma vez só")
        pg.locator("#bwPresCaixa").click(force=True); pg.wait_for_timeout(200)
        ok(pg.evaluate("window.__chamadas.filter(x=>x==='bw_presente_abrir').length") == 1, "tocar de novo na caixa não ativa outra vez")
        pg.locator("#bwPresOk").click(); pg.wait_for_timeout(700)
        ok(pg.locator("#bwPres").count() == 0, "APROVEITAR fecha")
        ok(pg.locator(".bw-presente").count() == 0, "o botão do presente some depois de aberto")
        ok(pg.evaluate("window.__bwPlano") == "pro", "a conta vira PRO na hora")
        ok("PRO" in pg.locator("#plvSelo").inner_text() and pg.locator("#plvPresente:visible").count() == 0, "Meu plano mostra PRO e some o botão do presente")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0][:120] if erros else ""))
        ctx.close()
    print("\n=== presente já aberto / PRO sem prazo ===")
    for sit in ("aberto", "nao"):
        ctx = b.new_context(viewport={"width": 390, "height": 800}, service_workers="block"); ctx.route("**/*", rota)
        ctx.add_init_script(f"window.__presente0='{sit}'")
        pg = ctx.new_page(); pg.goto(BASE + "config.html"); pg.wait_for_timeout(2300)
        ok(pg.locator(".bw-presente").count() == 0 and pg.locator("#plvPresente:visible").count() == 0, f"presente '{sit}': nenhum botão de presente")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("TUDO CERTO" if not falhas else f"{len(falhas)} FALHA(S): " + "; ".join(falhas)))
raise SystemExit(1 if falhas else 0)
