#!/usr/bin/env python3
"""EDITOR DE FOTOS — ABRIR PSD (08/12). PSD de verdade feito pelo psd-tools (fundo azul + camada vermelha + camada verde a 50% + camada escondida):
abre como imagem só (igual à imagem pronta do arquivo) e EM CAMADAS (cada camada no lugar, com nome e opacidade; a escondida não entra);
PSD de 16 bits recusado com o motivo; nada sai do aparelho. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_fotos_psd.py"""
import http.server, os, socketserver, threading
from PIL import Image
from psd_tools import PSDImage
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _grupos, _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8898; TMP = "/tmp/teste_fotos_psd"; os.makedirs(TMP, exist_ok=True)
psd = PSDImage.new("RGB", (800, 600), color=(255, 255, 255))
psd.create_pixel_layer(Image.new("RGB", (800, 600), (30, 60, 200)), name="Fundo azul", top=0, left=0)
psd.create_pixel_layer(Image.new("RGBA", (200, 150), (220, 30, 30, 255)), name="Selo vermelho", top=50, left=100)
v = psd.create_pixel_layer(Image.new("RGBA", (300, 100), (20, 200, 60, 255)), name="Faixa verde", top=400, left=400); v.opacity = 128
e = psd.create_pixel_layer(Image.new("RGBA", (100, 100), (255, 255, 0, 255)), name="Escondida", top=250, left=350); e.visible = False
psd.save(TMP + "/arte.psd")
comp = psd.composite(force=True).convert("RGB"); print("referência (psd-tools):", comp.getpixel((200, 125)), comp.getpixel((550, 450)), comp.getpixel((400, 300)), comp.getpixel((700, 100)))
# um PSD "de 16 bits": o mesmo cabeçalho com a profundidade trocada
b = bytearray(open(TMP + "/arte.psd", "rb").read()); b[22:24] = (16).to_bytes(2, "big"); open(TMP + "/dezesseis.psd", "wb").write(b)
STUB_SB = """window.supabase={createClient:function(){const q={select(){return q},eq(){return q},in(){return q},maybeSingle(){return q},order(){return q},limit(){return q},
upsert(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),
onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {list:async()=>({data:[]})}}}};}};"""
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
PX = "((fx,fy)=>{const c=document.getElementById('cv'),L=__fotos.lay();return [...c.getContext('2d').getImageData(Math.round(L.P.x+L.P.w*fx),Math.round(L.P.y+L.P.h*fy),1,1).data].slice(0,3)})"
def px(pg, fx, fy): return pg.evaluate(PX + "(%s,%s)" % (fx, fy))
def perto(a, b, t=8): return all(abs(a[i] - b[i]) <= t for i in range(3))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--lang=pt-BR"])
    for largura, altura in ((1280, 860), (390, 844)):
        for modo in ("imagem", "camadas"):
            print(f"\n=== {largura}px · abrir como {modo} ==="); FORA.clear()
            ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", locale="pt-BR", has_touch=largura < 900); ctx.route("**/*", rota)
            pg = ctx.new_page(); erros = []; perg = []; pg.on("pageerror", lambda e: erros.append(str(e)))
            pg.on("dialog", lambda d: (perg.append(d.message), d.accept() if modo == "camadas" else d.dismiss()))
            pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(700)
            pg.set_input_files("#arquivos", [TMP + "/arte.psd"]); pg.wait_for_timeout(1800)
            ok(pg.evaluate("!document.getElementById('ed').hidden") and pg.evaluate("__fotos.FOTOS.length") == 1, "o PSD abre no editor")
            ok(len(perg) == 1 and "3 camadas" in perg[0], "pergunta se abre em camadas (3 visíveis; a escondida não conta)")
            pg.wait_for_timeout(500)
            cores = [px(pg, .25, .2), px(pg, .69, .75), px(pg, .5, .5), px(pg, .9, .15)]
            ok(perto(cores[0], [220, 30, 30]) and perto(cores[2], [30, 60, 200]) and perto(cores[3], [30, 60, 200]), f"selo vermelho no lugar, fundo azul, camada escondida não aparece: {cores}")
            ok(perto(cores[1], list(comp.getpixel((550, 450))), 12), f"faixa verde a 50% por cima do azul = igual à referência {comp.getpixel((550, 450))}: {cores[1]}")
            ads = pg.evaluate("__fotos.FOTOS[0].adesivos.map(a=>[a.nome,a.op,Math.round(a.cx*100),Math.round(a.cy*100),a.tam])")
            if modo == "camadas":
                ok(len(ads) == 2 and ads[0][0] == "Selo vermelho" and ads[1][0] == "Faixa verde" and ads[1][1] == 50, f"2 camadas por cima do fundo, com nome e opacidade: {ads}")
                ok(ads[0][2:] == [25, 21, 25] and ads[1][2:] == [69, 75, 37.5], "cada camada no lugar e no tamanho do PSD")
                pg.evaluate("(()=>{const f=__fotos.FOTOS[0];f.adesivos[0].cx=.8;__fotos.acao('sQual','90')})()"); pg.wait_for_timeout(600)
                ok(perto(px(pg, .25, .2), [30, 60, 200]) and perto(px(pg, .8, .2), [220, 30, 30]), "a camada se move (o fundo aparece onde ela estava)")
            else:
                ok(len(ads) == 0, "como imagem só: nenhuma camada solta")
            ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2])); ctx.close()
    ctx = b.new_context(viewport={"width": 1280, "height": 860}, service_workers="block"); ctx.route("**/*", rota); pg = ctx.new_page(); pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(600)
    msg = pg.evaluate("(async()=>{try{BWPsd.ler(await (await fetch('/__psd16')).arrayBuffer());return 'abriu'}catch(e){return e.message}})()") if False else pg.evaluate("(()=>{try{const b=new Uint8Array(30);b.set([0x38,0x42,0x50,0x53,0,1],0);b[23]=16;b[25]=3;b[13]=3;BWPsd.ler(b.buffer);return 'abriu'}catch(e){return e.message}})()")
    print("\n=== recusas ==="); ok("16 bits" in msg, "PSD de 16 bits: recusa dizendo como resolver (" + msg[:60] + ")")
    msg = pg.evaluate("(()=>{try{BWPsd.ler(new Uint8Array(64).buffer);return 'abriu'}catch(e){return e.message}})()"); ok("não é" in msg, "arquivo que não é PSD: " + msg)
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
