#!/usr/bin/env python3
"""EDITOR DE FOTOS — RETOQUE (08/12): REMOVER MANCHA (toque/clique na foto, desfazer) e REDUZIR RUÍDO (automático, forte, borda firme),
conferidos no PIXEL da prévia. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_fotos_retoque.py"""
import http.server, os, socketserver, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _grupos, _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8876; TMP = "/tmp/teste_fotos_retoque"; os.makedirs(TMP, exist_ok=True)
STUB_SB = """window.supabase={createClient:function(){const q={select(){return q},eq(){return q},in(){return q},maybeSingle(){return q},order(){return q},limit(){return q},
upsert(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),
onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {list:async()=>({data:[]})}}}};}};"""
import random
random.seed(5); im = Image.new("RGB", (1200, 900), (128, 128, 128)); d = ImageDraw.Draw(im); d.ellipse([570, 420, 630, 480], fill=(20, 20, 20)); im.save(TMP + "/mancha.png")
ru = Image.new("RGB", (900, 600)); pxs = ru.load()
for y in range(600):
    for x in range(900):
        b = 90 if x < 450 else 170; n = random.gauss(0, 10); c = random.gauss(0, 9); pxs[x, y] = (int(max(0, min(255, b + n + c))), int(max(0, min(255, b + n))), int(max(0, min(255, b + n - c))))
ru.save(TMP + "/ruido.png")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = f"http://127.0.0.1:{PORTA}/"; FORA = []
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB_SB, content_type="application/javascript")
    if "fonts.g" not in u: FORA.append(u)
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
PX = "(fx=>{const c=document.getElementById('cv'),L=__fotos.lay();return [...c.getContext('2d').getImageData(Math.round(L.P.x+L.P.w*fx),Math.round(L.P.y+L.P.h/2),1,1).data].slice(0,3)})"
def px(pg, fx): pg.wait_for_timeout(450); return pg.evaluate(PX + "(%s)" % fx)
def perto(a, b, t=6): return all(abs(a[i] - b[i]) <= t for i in range(3))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--lang=pt-BR"])
    for largura, altura in ((1280, 860), (390, 844)):
        print(f"\n=== {largura}px ==="); FORA.clear()
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", locale="pt-BR", has_touch=largura < 900); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(700)
        pg.set_input_files("#arquivos", [TMP + "/mancha.png", TMP + "/ruido.png"]); pg.wait_for_timeout(1600)
        pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector('[data-k="rtMancha"]', timeout=5000)
        v0 = px(pg, .5); ok(v0[0] < 60, f"a mancha escura está no meio da foto ({v0})")
        pg.click('[data-k="rtMancha"]'); pg.wait_for_timeout(200)
        pg.evaluate("(()=>{const r=document.querySelector('[data-k=\"rt:r\"]');r.value=5;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()")
        pos = pg.evaluate("(()=>{const c=document.getElementById('cv'),r=c.getBoundingClientRect(),L=__fotos.lay();return [r.left+(L.P.x+L.P.w/2)*r.width/c.width, r.top+(L.P.y+L.P.h/2)*r.height/c.height]})()")
        if largura < 900: pg.touchscreen.tap(pos[0], pos[1])
        else: pg.mouse.click(pos[0], pos[1])
        v1 = px(pg, .5); m = pg.evaluate("__fotos.FOTOS[0].man")
        ok(m and len(m) == 1 and abs(m[0]["x"] - .5) < .02 and abs(m[0]["y"] - .5) < .02, f"tocar na foto grava a mancha em fração da foto ({m})")
        ok(perto(v1, [128, 128, 128], 8), f"REMOVER MANCHA cobre com o vizinho ({v0} → {v1})")
        pg.click('[data-k="rtDesfaz"]'); v2 = px(pg, .5); ok(v2[0] < 60 and not pg.evaluate("__fotos.FOTOS[0].man.length"), "↶ ÚLTIMA devolve a mancha")
        if largura < 900: pg.touchscreen.tap(pos[0], pos[1])
        else: pg.mouse.click(pos[0], pos[1])
        pg.wait_for_timeout(700); ok(perto(px(pg, .5), [128, 128, 128], 8), "tocar de novo cobre de novo"); pg.evaluate("__fotos.desfazer()"); ok(px(pg, .5)[0] < 60, "o DESFAZER do editor devolve a mancha"); pg.evaluate("__fotos.refazer()"); pg.wait_for_timeout(300)
        pg.click('[data-k="rtMancha"]') if pg.evaluate("BWFotoRetoque.modo()") else None
        # RUÍDO (2ª foto)
        pg.evaluate("document.querySelector('#edFotos [data-i=\"1\"]').click()"); pg.wait_for_timeout(500); pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector('[data-k="rtRuido"]')
        DESV = "(()=>{const c=document.getElementById('cv'),L=__fotos.lay(),w=Math.round(L.P.w*.25),h=Math.round(L.P.h*.4),d=c.getContext('2d').getImageData(Math.round(L.P.x+L.P.w*.1),Math.round(L.P.y+L.P.h*.3),w,h).data;let s=0,s2=0,k=0,k2=0,n=0;for(let i=0;i<d.length;i+=4){const l=.299*d[i]+.587*d[i+1]+.114*d[i+2],q=d[i]-d[i+2];s+=l;s2+=l*l;k+=q;k2+=q*q;n++}return [Math.sqrt(s2/n-(s/n)**2),Math.sqrt(k2/n-(k/n)**2)]})()"
        pg.wait_for_timeout(500); a = pg.evaluate(DESV); pg.click('[data-k="rtRuido"]'); pg.wait_for_timeout(900); b2 = pg.evaluate(DESV)
        ok(b2[1] < a[1] * .35 and b2[0] < a[0] * .9, f"REDUZIR RUÍDO automático tira as manchas de cor e parte do grão (grão {a[0]:.1f} → {b2[0]:.1f}; cor {a[1]:.1f} → {b2[1]:.1f})")
        pg.click('[data-k="rtRuPre"][data-v="75,100,30"]'); pg.wait_for_timeout(900); c2 = pg.evaluate(DESV)
        ok(c2[0] < b2[0] * .8, f"FORTE tira mais grão ({b2[0]:.1f} → {c2[0]:.1f})")
        e = pg.evaluate("(()=>{const c=document.getElementById('cv'),L=__fotos.lay(),y=Math.round(L.P.y+L.P.h/2),q=x=>c.getContext('2d').getImageData(Math.round(L.P.x+L.P.w*x),y,1,1).data[1];return [q(.47),q(.53)]})()")
        ok(e[0] < 110 and e[1] > 150, f"a borda entre o escuro e o claro continua firme ({e})")
        pg.click('[data-k="rtRuido"]'); pg.wait_for_timeout(800); d2 = pg.evaluate(DESV); ok(abs(d2[0] - a[0]) < .6, "desligar devolve a foto como era")
        est = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"); ok(est <= 0, f"sem estouro lateral ({est})")
        ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2]))
        ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
