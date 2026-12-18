#!/usr/bin/env python3
"""TRANSIÇÃO SÓ COM PRÉVIA (18/12, dono: "há duas formas de abrir, uma com o preview e uma simples só com o nome, retire a forma simples").
O painel TRANSIÇÃO DE ENTRADA do take mostra cartões vivos (canvas) e não a lista de nomes; o menu do take e o da emenda abrem esse painel
em vez de uma lista só de nomes. PC (1280, layout clássico) e celular (390, layout de app).   Uso (na raiz): python3 docs/testes/teste_video_transicao_previa.py"""
import sys, os, http.server, socketserver, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
from playwright.sync_api import sync_playwright
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); os.chdir(RAIZ); T = "/tmp/teste_trp"; os.makedirs(T, exist_ok=True)
Image.new("RGB", (720, 1280), (200, 40, 40)).save(T + "/a.png"); Image.new("RGB", (720, 1280), (40, 40, 200)).save(T + "/b.png")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", 8874), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
SEG = "__video.P().clips.slice().sort((a,b)=>a.ini-b.ini)[1]"
def montar(pg, url):
    pg.goto(url); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
    pg.set_input_files("#veArq", [T + "/a.png", T + "/b.png"]); pg.wait_for_function("Object.keys(__video.MID).length===2"); pg.wait_for_timeout(300)
    pg.evaluate("[...document.querySelectorAll('#veLib [data-mid]')].forEach(e=>e.click())"); pg.wait_for_timeout(500)
    pg.evaluate("(()=>{const cs=__video.P().clips.slice().sort((a,b)=>a.ini-b.ini);cs[0].ini=0;cs[0].dur=2;cs[1].ini=2;cs[1].dur=2;cs[1].trilha=cs[0].trilha;__video.tudo&&__video.tudo();__video.sel(cs[1].id);__video.irPara(2.5)})()"); pg.wait_for_timeout(500)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    # PC
    print("\n=== 1280px (PC) ===")
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.route("**/*", lambda r: r.continue_() if ("127.0.0.1" in r.request.url or r.request.url.startswith(("blob:", "data:"))) else r.abort())
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); pg.on("dialog", lambda d: d.accept())
    montar(pg, "http://127.0.0.1:8874/video.html?layout=classico")
    nT = pg.evaluate("Object.keys(__video.TRANS).length")
    ok(pg.evaluate(f"__video.P().clips.length===2 && {SEG}.ini===2"), "dois takes encostados na mesma camada")
    if not pg.locator('#vePropCorpo [data-g="trans"] .ve-trg').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-trans"]').click(); pg.wait_for_timeout(300)
    ok(pg.locator('#vePropCorpo [data-g="trans"] .ve-trc canvas.vv').count() == nT, f"painel TRANSIÇÃO DE ENTRADA: {nT} cartões com prévia viva")
    ok(pg.locator('#vePropCorpo [data-g="trans"] .ve-chips [data-trans]').count() == 0, "a lista simples só com o nome sumiu do painel")
    pg.wait_for_timeout(700)
    pint = pg.evaluate("(()=>{const c=document.querySelector('#vePropCorpo [data-g=\"trans\"] [data-trans=\"dissolver\"] canvas, #vePropCorpo [data-g=\"trans\"] .ve-trc canvas.vv');if(!c)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=16)if(d[i]+d[i+1]+d[i+2]>60)n++;return n})()")
    ok(pint > 50, f"a prévia está desenhada (pontos acesos {pint})")
    k = pg.evaluate("Object.keys(__video.TRANS)[1]")
    pg.locator(f'#vePropCorpo [data-g="trans"] [data-trans="{k}"]').click(); pg.wait_for_timeout(300)
    ok(pg.evaluate(f"{SEG}.trans && {SEG}.trans.tipo") == k, f"tocar no cartão aplica a transição ({k})")
    ok(pg.locator(f'#vePropCorpo [data-g="trans"] [data-trans="{k}"].on').count() == 1, "o cartão escolhido fica marcado")
    # menu do take (botão direito): nada de sublista só com nomes
    pg.evaluate("__video.parar&&__video.parar()")
    el = pg.locator(f'#veFaixas [data-clip]').nth(1); bb = el.bounding_box()
    pg.mouse.click(bb["x"] + bb["width"] * 0.6, bb["y"] + bb["height"] / 2, button="right"); pg.wait_for_timeout(300)
    txt = pg.evaluate("[...document.querySelectorAll('.bwf-menu button, .bwf-menu [role=menuitem], .bwf-menu li')].map(e=>e.textContent.trim())")
    ok(any("ver as prévias" in t for t in txt), "menu do take: “Transição de entrada (ver as prévias)”")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
    ok(not er, f"0 erros de JS {er[:2]}")
    ctx.close()
    # celular
    print("\n=== 390px (celular, layout de app) ===")
    ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True, is_mobile=True)
    ctx.route("**/*", lambda r: r.continue_() if ("127.0.0.1" in r.request.url or r.request.url.startswith(("blob:", "data:"))) else r.abort())
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); pg.on("dialog", lambda d: d.accept())
    montar(pg, "http://127.0.0.1:8874/video.html")
    pg.evaluate("window.VEApp && VEApp.faixa()"); pg.wait_for_timeout(300)
    ok(pg.evaluate("[...document.querySelectorAll('#vaFaixa button')].some(b=>/Movimento/.test(b.textContent)) && [...document.querySelectorAll('#vaFaixa button')].some(b=>/Keyframes/.test(b.textContent))"), "faixa do take: Movimento e Keyframes separados")
    ok(pg.evaluate("[...document.querySelectorAll('#vaFaixa button')].some(b=>/^Transição$/.test(b.textContent.trim()))"), "faixa do take tem Transição")
    pg.evaluate("[...document.querySelectorAll('#vaFaixa button')].find(b=>/^Transição$/.test(b.textContent.trim())).click()"); pg.wait_for_timeout(700)
    ok(pg.locator('.va-sheet-corpo [data-g="trans"] .ve-trc canvas.vv').count() == nT and pg.locator('.va-sheet-corpo [data-g="trans"] .ve-chips [data-trans]').count() == 0, "folha TRANSIÇÃO DE ENTRADA só com cartões de prévia")
    lg = pg.evaluate("(()=>{const c=document.querySelector('.va-sheet-corpo .ve-trc');return c?c.getBoundingClientRect().width:0})()")
    ok(lg >= 80, f"cartão com tamanho de dedo ({lg:.0f} px)")
    pg.screenshot(path=T + "/celular-trans.png")
    pg.evaluate("[...document.querySelectorAll('#vaFaixa button')].find(b=>/Keyframes/.test(b.textContent)) || 0")
    ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1, "sem estouro na largura")
    ok(not er, f"0 erros de JS {er[:2]}")
    ctx.close(); b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); sys.exit(1 if falhas else 0)
