#!/usr/bin/env python3
"""EDITOR DE FOTOS (08/12): CAMADAS DE AJUSTE (céu, uma cor), LIQUEFAZER e abrir RAW de câmera (foto pronta de dentro do arquivo),
conferidos no PIXEL da prévia. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_fotos_local.py"""
import http.server, os, socketserver, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _grupos, _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8877; TMP = "/tmp/teste_fotos_local"; os.makedirs(TMP, exist_ok=True)
STUB_SB = """window.supabase={createClient:function(){const q={select(){return q},eq(){return q},in(){return q},maybeSingle(){return q},order(){return q},limit(){return q},
upsert(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),
onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {list:async()=>({data:[]})}}}};}};"""
import io, struct
im = Image.new("RGB", (1200, 900), (90, 150, 230)); d = ImageDraw.Draw(im); d.rectangle([0, 450, 1200, 900], fill=(40, 120, 50)); d.rectangle([500, 600, 700, 800], fill=(210, 30, 30)); im.save(TMP + "/cena.png")
def jpg(w, h, cor):
    b = io.BytesIO(); Image.new("RGB", (w, h), cor).save(b, "JPEG", quality=90); return b.getvalue()
# RAW de mentira: cabeçalho TIFF (orientação 1) + miniatura + dado qualquer + foto grande + dado qualquer
tiff = b"II*\x00" + struct.pack("<I", 8) + struct.pack("<H", 1) + struct.pack("<HHII", 0x0112, 3, 1, 1) + struct.pack("<I", 0)
open(TMP + "/foto.cr2", "wb").write(tiff + jpg(160, 120, (10, 10, 10)) + bytes(range(256)) * 40 + jpg(800, 600, (230, 140, 20)) + b"\x00\x11\x22" * 5000)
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
PXY = "((fx,fy)=>{const c=document.getElementById('cv'),L=__fotos.lay();return [...c.getContext('2d').getImageData(Math.round(L.P.x+L.P.w*fx),Math.round(L.P.y+L.P.h*fy),1,1).data].slice(0,3)})"
def pxy(pg, fx, fy): pg.wait_for_timeout(500); return pg.evaluate(PXY + "(%s,%s)" % (fx, fy))
def tocar(pg, fx, fy, largura):
    pos = pg.evaluate("((fx,fy)=>{const c=document.getElementById('cv'),r=c.getBoundingClientRect(),L=__fotos.lay();return [r.left+(L.P.x+L.P.w*fx)*r.width/c.width, r.top+(L.P.y+L.P.h*fy)*r.height/c.height]})(%s,%s)" % (fx, fy))
    if largura < 900: pg.touchscreen.tap(pos[0], pos[1])
    else: pg.mouse.click(pos[0], pos[1])
    pg.wait_for_timeout(300)
def barra(pg, k, v): pg.evaluate("(()=>{const r=document.querySelector('[data-k=\"%s\"]');r.value=%s;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()" % (k, v))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--lang=pt-BR"])
    for largura, altura in ((1280, 860), (390, 844)):
        print(f"\n=== {largura}px ==="); FORA.clear()
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", locale="pt-BR", has_touch=largura < 900); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(700)
        pg.set_input_files("#arquivos", [TMP + "/cena.png", TMP + "/foto.cr2"]); pg.wait_for_timeout(1800)
        ok(pg.evaluate("__fotos.FOTOS.length") == 2, "o RAW (.cr2) entra como foto")
        ok(pg.evaluate("(()=>{const f=__fotos.FOTOS[1];return [f.w||f.img&&f.img.naturalWidth, f.h||f.img&&f.img.naturalHeight]})()") in ([800, 600],) or pg.evaluate("__fotos.FOTOS[1].nome||__fotos.FOTOS[1].name||''").endswith(".jpg"), "RAW: abriu a foto GRANDE de dentro do arquivo (não a miniatura)")
        pg.evaluate("document.querySelector('#edFotos [data-i=\"1\"]') && document.querySelector('#edFotos [data-i=\"1\"]').click()"); pg.wait_for_timeout(500)
        c = pxy(pg, .5, .5); ok(c[0] > 190 and c[2] < 80, f"RAW: a foto aberta é a laranja de 800×600 ({c})")
        pg.evaluate("document.querySelector('#edFotos [data-i=\"0\"]').click()"); pg.wait_for_timeout(500)
        pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector('[data-k="lcNova"]', timeout=5000)
        ceu0, chao0, verm0 = pxy(pg, .5, .2), pxy(pg, .2, .8), pxy(pg, .5, .78)
        # camada no CÉU
        pg.click('[data-k="lcNova"][data-v="ceu"]'); pg.wait_for_timeout(300); barra(pg, "lc:exp", -80)
        ceu1, chao1 = pxy(pg, .5, .2), pxy(pg, .2, .8)
        ok(ceu1[2] < ceu0[2] - 40 and perto(chao1, chao0, 8), f"camada CÉU escurece só o céu (céu {ceu0}→{ceu1}; chão {chao0}→{chao1})")
        pg.click('[data-k="lcOn"]'); c2 = pxy(pg, .5, .2); ok(perto(c2, ceu0, 6), "desligar a camada devolve o céu"); pg.click('[data-k="lcOn"]')
        # camada numa COR (o quadrado vermelho)
        pg.click('[data-k="lcNova"][data-v="cor"]'); pg.wait_for_timeout(300); tocar(pg, .5, .78, largura)
        ok(pg.evaluate("(()=>{const l=__fotos.FOTOS[0].locais[1];return !!l.cor&&l.cor[0]>150})()"), "tocar na foto pega a cor (vermelho)")
        barra(pg, "lc:sat", -100); v1, chao2 = pxy(pg, .5, .78), pxy(pg, .2, .8)
        ok(abs(v1[0] - v1[1]) < 25 and perto(chao2, chao0, 8), f"camada UMA COR tira a cor só do vermelho ({verm0}→{v1}; chão {chao2})")
        ok(pg.evaluate("__fotos.FOTOS[0].locais.length") == 2, "as camadas ficam guardadas na foto (nada é apagado)")
        # liquefazer: INCHAR logo abaixo do horizonte leva verde para cima da linha
        a0 = pxy(pg, .25, .485)
        pg.click('[data-k="lqModo"][data-v="inc"]'); pg.wait_for_timeout(200); barra(pg, "lq:r", 20); barra(pg, "lq:f", 100)
        for _ in range(3): tocar(pg, .25, .56, largura)
        a1 = pxy(pg, .25, .485); n = pg.evaluate("__fotos.FOTOS[0].liq.length")
        ok(n == 3 and a1[1] > a1[2] and not perto(a1, a0, 20), f"INCHAR empurra o chão para cima do horizonte ({a0}→{a1}, {n} toques)")
        pg.click('[data-k="lqLimpa"]'); a2 = pxy(pg, .25, .485); ok(perto(a2, a0, 10), "LIMPAR devolve a foto")
        # camada POR CIMA DE TUDO: vale também numa forma posta por cima da foto
        pg.evaluate("__fotos.FOTOS[0].locais=[]; __fotos.FOTOS[0].liq=[]; __fotos.acao('camForma','ret')"); pg.wait_for_timeout(400); pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector('[data-k="lcNova"]', timeout=5000)
        fm0 = pxy(pg, .5, .5); pg.click('[data-k="lcNova"][data-v="tudo"]'); pg.wait_for_timeout(300); barra(pg, "lc:sat", -100); fm1 = pxy(pg, .5, .5)
        ok(max(fm0) - min(fm0) > 60 and perto(fm1, fm0, 8), f"camada de ajuste comum NÃO mexe na forma por cima da foto ({fm0}→{fm1})")
        pg.click('[data-k="lcSobre"]'); pg.wait_for_timeout(400); fm2 = pxy(pg, .5, .5)
        ok(max(fm2) - min(fm2) < 20 and pg.evaluate("__fotos.FOTOS[0].locais[0].sobre") == 1, f"POR CIMA DE TUDO: a forma também perde a cor ({fm2})")
        pg.click('[data-k="lcSobre"]'); pg.wait_for_timeout(400); ok(perto(pxy(pg, .5, .5), fm0, 8), "desligar devolve a cor da forma")
        ok(not erros, f"0 erros de JS {erros[:2]}"); ok(not FORA, f"nada saiu do aparelho {FORA[:2]}")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na largura")
        ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
