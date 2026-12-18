#!/usr/bin/env python3
"""MOVIMENTO (keyframes) no take do editor de vídeo (08/12): predefinição de zoom, ponto pelo ◆, barra grava no ponto, dividir reparte,
desfazer/limpar. Confere no PIXEL (área branca cresce com o zoom).   Uso (na raiz): python3 docs/testes/teste_video_keyframes.py"""
import sys, os, http.server, socketserver, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); os.chdir(RAIZ); T = "/tmp/teste_kf"; os.makedirs(T, exist_ok=True)
im = Image.new("RGB", (720, 1280), (0, 0, 0)); ImageDraw.Draw(im).rectangle([260, 540, 460, 740], fill=(255, 255, 255)); im.save(T + "/quadro.png")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", 8873), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
BR = "(()=>{const c=document.getElementById('veCv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]>200&&d[i+2]>200)n++;return n/(c.width*c.height)})()"
C = "__video.P().clips[0]"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg, alt in ((1280, 900), (390, 844)):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": alt}, service_workers="block", has_touch=larg < 500)
        ctx.route("**/*", lambda r: r.continue_() if ("127.0.0.1" in r.request.url or r.request.url.startswith(("blob:", "data:"))) else r.abort())
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto("http://127.0.0.1:8873/video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.set_input_files("#veArq", [T + "/quadro.png"]); pg.wait_for_function("Object.keys(__video.MID).length===1"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#veLib [data-mid]').click()"); pg.wait_for_timeout(400)
        pg.evaluate(f"(()=>{{const c={C};c.ini=0;c.dur=4;__video.sel(c.id);__video.irPara(0)}})()"); pg.wait_for_timeout(400)
        if not pg.locator('#vePropCorpo [data-kfpre="zoomIn"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-mov"]').click(); pg.wait_for_timeout(200)
        if not pg.locator('#vePropCorpo [data-kf="esc"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-kf"]').click(); pg.wait_for_timeout(200)
        ok(pg.locator('#vePropCorpo [data-g="mov"] [data-kfpre="zoomIn"]').is_visible() and pg.locator('#vePropCorpo [data-g="kf"] [data-kf="esc"]').is_visible(), "MOVIMENTO mostra os prontos e KEYFRAMES o ◆ por ajuste (abas separadas)")
        a0 = pg.evaluate(BR)
        pg.locator('#vePropCorpo [data-kfpre="zoomIn"]').click(); pg.wait_for_timeout(300)
        ok(pg.evaluate(f"{C}.kf && {C}.kf.esc.length") == 2, "Zoom lento cria 2 pontos de tamanho")
        pg.evaluate("__video.irPara(0)"); pg.wait_for_timeout(250); i0 = pg.evaluate(BR)
        pg.evaluate("__video.irPara(2)"); pg.wait_for_timeout(250); i1 = pg.evaluate(BR)
        pg.evaluate("__video.irPara(3.98)"); pg.wait_for_timeout(250); i2 = pg.evaluate(BR)
        ok(abs(i0 - a0) < 0.002 and i1 > i0 * 1.12 and i2 > i1 * 1.1 and abs(i2 / i0 - 1.18 ** 2) < 0.06, f"o take cresce ao longo do tempo no PIXEL (área branca {i0:.4f} → {i1:.4f} → {i2:.4f}; fim = 1,18²)")
        # ponto pelo ◆ e barra gravando no ponto
        pg.evaluate("__video.irPara(1)"); pg.wait_for_timeout(200); pg.evaluate(f"__video.sel({C}.id)"); pg.wait_for_timeout(250)
        pg.locator('#vePropCorpo [data-kf="x"]').click(); pg.wait_for_timeout(250)
        ok(pg.evaluate(f"{C}.kf.x.length") == 1 and abs(pg.evaluate(f"{C}.kf.x[0].t") - 1) < 0.02, "◆ Posição marca um ponto na agulha")
        pg.evaluate("__video.irPara(3)"); pg.wait_for_timeout(200); pg.evaluate(f"__video.sel({C}.id)"); pg.wait_for_timeout(250)
        pg.evaluate("(()=>{const e=document.querySelector('#vePropCorpo [data-p=\"x\"]');e.value=20;e.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(250)
        ok(pg.evaluate(f"{C}.kf.x.length") == 2 and pg.evaluate(f"{C}.kf.x[1].v") == 20 and not pg.evaluate(f"{C}.x"), "mexer a barra com a agulha em outro lugar grava OUTRO ponto (o valor fixo não muda)")
        # dividir reparte
        pg.evaluate("__video.irPara(2)"); pg.wait_for_timeout(200); pg.evaluate(f"__video.sel({C}.id)"); pg.evaluate("document.getElementById('veCortar').click()"); pg.wait_for_timeout(400)
        n = pg.evaluate("__video.P().clips.length"); r = pg.evaluate("(()=>{const cs=__video.P().clips.slice().sort((a,b)=>a.ini-b.ini);return [cs[0].kf.esc.map(p=>[p.t,Math.round(p.v)]),cs[1].kf.esc.map(p=>[p.t,Math.round(p.v)])]})()") if n == 2 else None
        ok(n == 2 and r and r[0][-1][0] == 2 and r[1][0][0] == 0 and r[0][-1][1] == r[1][0][1] and r[1][-1][1] == 118, f"DIVIDIR reparte o movimento sem pulo na emenda {r}")
        pg.evaluate("__video.irPara(1.99)"); pg.wait_for_timeout(250); e1 = pg.evaluate(BR); pg.evaluate("__video.irPara(2.01)"); pg.wait_for_timeout(250); e2 = pg.evaluate(BR)
        ok(abs(e1 - e2) / e1 < 0.03, f"imagem igual dos dois lados da emenda ({e1:.4f} × {e2:.4f})")
        pg.evaluate("(()=>{const c=__video.P().clips.slice().sort((a,b)=>a.ini-b.ini)[0];__video.sel(c.id)})()"); pg.wait_for_timeout(250)
        pg.locator('#vePropCorpo [data-acao="kfLimpar"]').click(); pg.wait_for_timeout(250)
        ok(pg.evaluate("!__video.P().clips.slice().sort((a,b)=>a.ini-b.ini)[0].kf"), "✕ TIRAR TODOS OS PONTOS limpa o take")
        ok(not er, f"0 erros de JS {er[:2]}"); ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro na largura")
        ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
