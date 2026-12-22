#!/usr/bin/env python3
"""EDITOR DE FOTOS (08/12): CAMADAS DE AJUSTE (céu, uma cor), LIQUEFAZER e abrir RAW de câmera (foto pronta de dentro do arquivo),
conferidos no PIXEL da prévia. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_fotos_local.py"""
import http.server, os, socketserver, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _grupos, _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8878; TMP = "/tmp/teste_fotos_raw"; os.makedirs(TMP, exist_ok=True)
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
import importlib.util
sp = importlib.util.spec_from_file_location("_dng", os.path.join(RAIZ, "docs/testes/_dng.py")); dngm = importlib.util.module_from_spec(sp); sp.loader.exec_module(dngm)
from PIL import Image
dngm.dng(TMP + "/sem.dng"); Image.new("RGB", (320, 240), (240, 140, 30)).save(TMP + "/p.jpg", quality=92)
open(TMP + "/com.dng", "wb").write(open(TMP + "/sem.dng", "rb").read() + open(TMP + "/p.jpg", "rb").read())
open(TMP + "/ruim.cr2", "wb").write(b"II*\0\x08\0\0\0\0\0" + b"\0" * 64 + open(TMP + "/p.jpg", "rb").read())
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--lang=pt-BR"])
    for largura, altura in ((1280, 860), (390, 844)):
        print(f"\n=== {largura}px ==="); FORA.clear()
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", locale="pt-BR", has_touch=largura < 900); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(700)
        pg.set_input_files("#arquivos", [TMP + "/com.dng"]); pg.wait_for_timeout(1800)
        f0 = pg.evaluate("(()=>{const f=__fotos.FOTOS[0];return [f.w,f.h,!!f.raw,!!f.rawRev]})()"); ok(f0 == [320, 240, True, False], f"RAW com foto pronta: abre pela foto da câmera e guarda o RAW ({f0})")
        pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector('[data-k="rwRevelar"]', timeout=5000); c0 = pxy(pg, .25, .5); ok(c0[0] > 200 and c0[2] < 90, f"antes de revelar, a tela mostra a foto pronta (laranja) ({c0})")
        ok(pg.locator('[data-k="rwMeio"].on').get_attribute("data-v") == ("1" if largura < 900 else "0"), "no celular o tamanho já vem em METADE (mais leve); no PC, INTEIRO")
        pg.click('[data-k="rwMeio"][data-v="0"]'); pg.click('[data-k="rwAlta"][data-v="5"]'); pg.wait_for_timeout(150)
        pg.click('[data-k="rwRevelar"]'); pg.wait_for_function("__fotos.FOTOS[0].rawRev === 1 && __fotos.FOTOS[0].w === 640", timeout=30000)
        e, d = pxy(pg, .25, .5), pxy(pg, .75, .5); f1 = pg.evaluate("(()=>{const f=__fotos.FOTOS[0];return [f.w,f.h,f.rawOp.alta]})()")
        ok(f1 == [640, 480, 5] and e[0] > 180 and e[1] < 90 and d[2] > 180 and d[0] < 90, f"REVELAR lê o sensor: 640×480, esquerda vermelha {e}, direita azul {d}")
        ok(pg.locator('[data-k="rwVolta"]').count() == 1 and "Revelado" in pg.inner_text("#painel, .painel, body"), "o painel diz REVELADO e oferece ↺ FOTO DA CÂMERA")
        pg.evaluate("(()=>{const r=document.querySelector('[data-k=\"exposicao\"]');if(r){r.value=20;r.dispatchEvent(new Event('input',{bubbles:true}))}})()"); pg.wait_for_timeout(200)
        pg.click('[data-k="rwMeio"][data-v="1"]'); pg.click('[data-k="rwRevelar"]'); pg.wait_for_function("__fotos.FOTOS[0].w === 320 && __fotos.FOTOS[0].rawRev === 1", timeout=30000)
        ok(pg.evaluate("__fotos.FOTOS[0].h") == 240, "METADE revela na metade do tamanho (320×240)")
        pg.click('[data-k="rwVolta"]'); pg.wait_for_function("!__fotos.FOTOS[0].rawRev", timeout=10000); c1 = pxy(pg, .25, .5); ok(c1[0] > 200 and c1[1] > 100 and c1[2] < 110, f"↺ FOTO DA CÂMERA devolve a foto pronta ({c1})")
        # RAW sem foto pronta dentro: revela direto ao abrir
        pg.set_input_files("#arquivos", [TMP + "/sem.dng"]); pg.wait_for_function("__fotos.FOTOS.length === 2", timeout=30000)
        f2 = pg.evaluate("(()=>{const f=__fotos.FOTOS[1];return [f.h>0&&f.w/f.h>1.3,!!f.raw,f.rawRev]})()"); ok(f2 == [True, True, 1], f"RAW sem foto pronta: é revelado sozinho ao abrir ({f2})")
        # arquivo que a LibRaw não lê: avisa e não quebra
        pg.set_input_files("#arquivos", [TMP + "/ruim.cr2"]); pg.wait_for_function("__fotos.FOTOS.length === 3", timeout=15000)
        pg.evaluate("document.querySelector('#edFotos [data-i=\"2\"]').click()"); pg.wait_for_timeout(500); pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector('[data-k="rwRevelar"]', timeout=5000)
        pg.click('[data-k="rwRevelar"]'); pg.wait_for_timeout(2500)
        ok(pg.evaluate("(()=>{const f=__fotos.FOTOS[2];return !f.rawRev&&f.w===320})()") and not pg.locator('[data-k="rwRevelar"][disabled]').count(), "RAW que não dá para revelar: avisa, a foto continua e o botão volta")
        ok(not erros, f"0 erros de JS {erros[:2]}"); ok(not FORA, f"nada saiu do aparelho {FORA[:2]}")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na largura")
        ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
