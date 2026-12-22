#!/usr/bin/env python3
"""EDITOR DE FOTOS — COR AVANÇADA (08/12): curvas, níveis, cor por cor e LUT 3D (.cube e .3dl). Confere a CONTA no pixel (foto cinza 128 com
uma faixa vermelha e uma azul), a curva arrastada com mouse/dedo, o desfazer, a LUT importada (guardada só no aparelho), AUTO sem perder
a cor, ⇉ USAR EM TODAS e que nada sai do aparelho. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_fotos_cor.py"""
import http.server, os, socketserver, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _grupos, _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8897; TMP = "/tmp/teste_fotos_cor"; os.makedirs(TMP, exist_ok=True)
STUB_SB = """window.supabase={createClient:function(){const q={select(){return q},eq(){return q},in(){return q},maybeSingle(){return q},order(){return q},limit(){return q},
upsert(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),
onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {list:async()=>({data:[]})}}}};}};"""
im = Image.new("RGB", (1200, 900), (128, 128, 128)); d = ImageDraw.Draw(im); d.rectangle([0, 0, 300, 900], fill=(220, 40, 40)); d.rectangle([900, 0, 1200, 900], fill=(40, 60, 220)); im.save(TMP + "/f.png")
Image.new("RGB", (800, 600), (128, 128, 128)).save(TMP + "/g.png")
# LUT .cube 2×2×2 que INVERTE as cores; .3dl 2×2×2 que troca vermelho por azul (b anda primeiro, valores 0–1023)
open(TMP + "/inverte.cube", "w").write("TITLE \"inverte\"\nLUT_3D_SIZE 2\n" + "\n".join("%d %d %d" % (1 - r, 1 - g, 1 - b) for b in (0, 1) for g in (0, 1) for r in (0, 1)) + "\n")
open(TMP + "/troca.3dl", "w").write("0 1023\n" + "\n".join("%d %d %d" % (b * 1023, g * 1023, r * 1023) for r in (0, 1) for g in (0, 1) for b in (0, 1)) + "\n")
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
        pg.set_input_files("#arquivos", [TMP + "/f.png", TMP + "/g.png"]); pg.wait_for_timeout(1600)
        pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector("#cxCurva", timeout=5000)
        ok(perto(px(pg, .5), [128, 128, 128]) and perto(px(pg, .1), [220, 40, 40], 10), "sem cor avançada a foto fica como é")
        # NÍVEIS
        pg.evaluate("(()=>{const r=document.querySelector('[data-k=\"cx:nv.p\"]');r.value=64;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()")
        v = px(pg, .5); ok(perto(v, [85, 85, 85], 4), f"NÍVEIS: preto em 64 leva o cinza 128 para (128−64)/(255−64) = 85 → {v}")
        pg.evaluate("(()=>{const r=document.querySelector('[data-k=\"cx:nv.p\"]');r.value=0;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()")
        # CURVA pronta e curva arrastada
        pg.click('[data-k="cxPre"][data-v="neg"]'); v = px(pg, .5); ok(perto(v, [127, 127, 127], 4) and perto(px(pg, .1), [35, 215, 215], 12), f"CURVA NEGATIVO inverte (vermelho vira ciano): {px(pg, .1)}")
        pg.click('[data-k="cxZeraCurva"]'); ok(perto(px(pg, .5), [128, 128, 128]), "ZERAR CURVA devolve")
        cv = pg.locator("#cxCurva"); cv.scroll_into_view_if_needed(); bx = cv.bounding_box(); x0, y0 = bx["x"] + bx["width"] * .5, bx["y"] + bx["height"] * .5; y1 = bx["y"] + bx["height"] * .25
        if largura < 900:
            cdp = ctx.new_cdp_session(pg); cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y0}]})
            for k in range(1, 6): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0, "y": y0 + (y1 - y0) * k / 5}]})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        else:
            pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x0, y1, steps=5); pg.mouse.up()
        v = px(pg, .5); pts = pg.evaluate("__fotos.FOTOS[0].aj._cor.cv.m")
        ok(len(pts) == 3 and abs(pts[1][0] - 128) < 6 and abs(pts[1][1] - 191) < 8 and 180 <= v[0] <= 200, f"arrastar a curva cria o ponto e clareia o meio (ponto {pts[1]}, cinza → {v})")
        pg.keyboard.press("Control+z"); pg.wait_for_timeout(300)
        ok(perto(px(pg, .5), [128, 128, 128]), "DESFAZER devolve a curva")
        pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector("#cxCurva")
        # canal R
        pg.click('[data-k="cxCanal"][data-v="r"]'); pg.click('[data-k="cxPre"][data-v="neg"]'); v = px(pg, .5)
        ok(perto(v, [127, 128, 128], 4) and perto(px(pg, .1), [35, 40, 40], 12), f"curva só no canal R mexe só no vermelho ({px(pg, .1)})"); pg.click('[data-k="cxZeraCurva"]'); pg.click('[data-k="cxCanal"][data-v="m"]')
        # COR POR COR: azul sem saturação vira cinza; vermelho e cinza não mudam
        pg.click('[data-k="cxBanda"][data-v="azul"]')
        pg.evaluate("(()=>{const r=document.querySelector('[data-k=\"cx:sel.s\"]');r.value=-100;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()")
        az = px(pg, .9); ok(max(az) - min(az) < 25 and perto(px(pg, .1), [220, 40, 40], 10) and perto(px(pg, .5), [128, 128, 128]), f"COR POR COR: tirar a saturação do AZUL deixa só o azul cinza ({az}); vermelho e cinza iguais")
        pg.evaluate("(()=>{const r=document.querySelector('[data-k=\"cx:sel.s\"]');r.value=0;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()")
        # LUT .cube e .3dl
        pg.set_input_files("#cxLutArq", [TMP + "/inverte.cube"]); pg.wait_for_selector('[data-k="cxLut"]', timeout=5000)
        v = px(pg, .1); ok(perto(v, [35, 215, 215], 12), f"LUT .cube (inverte) aplicada: vermelho → {v}")
        pg.evaluate("(()=>{const r=document.querySelector('[data-k=\"cx:lut.int\"]');r.value=50;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()")
        v = px(pg, .1); ok(perto(v, [127, 127, 127], 12), f"força da LUT em 50% = meio do caminho ({v})")
        pg.set_input_files("#cxLutArq", [TMP + "/troca.3dl"]); pg.wait_for_function("document.querySelectorAll('[data-k=\"cxLut\"]').length===2", timeout=5000)
        v = px(pg, .1); ok(perto(v, [40, 40, 220], 12), f"LUT .3dl (troca vermelho por azul): vermelho → {v}")
        ok(pg.evaluate("new Promise(ok=>{const r=indexedDB.open('bw_fotos_luts');r.onsuccess=()=>{const q=r.result.transaction('luts').objectStore('luts').count();q.onsuccess=()=>ok(q.result)}})") == 2, "as 2 LUTs ficam guardadas no aparelho")
        # AUTO não apaga a cor; ⇉ todas
        pg.evaluate("__fotos.acao('auto1')"); pg.wait_for_timeout(300); ok(pg.evaluate("!!(__fotos.FOTOS[0].aj._cor && __fotos.FOTOS[0].aj._cor.lut)"), "✦ AUTO não apaga a cor avançada")
        pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_selector('[data-k="cxTodas"]'); pg.click('[data-k="cxTodas"]'); pg.wait_for_timeout(200)
        ok(pg.evaluate("!!(__fotos.FOTOS[1].aj._cor && __fotos.FOTOS[1].aj._cor.lut)"), "⇉ USAR EM TODAS leva a cor para a outra foto")
        pg.click('[data-k="cxZerar"]'); pg.wait_for_timeout(200); pg.evaluate("__fotos.acao('zerarAj')")
        ok(perto(px(pg, .1), [220, 40, 40], 10) and pg.evaluate("!__fotos.FOTOS[0].aj._cor"), "ZERAR tira curvas, níveis, cores e LUT")
        est = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"); ok(est <= 0, f"sem estouro lateral ({est})")
        ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2]))
        pg.evaluate("indexedDB.deleteDatabase('bw_fotos_luts')"); ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
