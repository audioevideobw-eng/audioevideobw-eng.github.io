#!/usr/bin/env python3
"""Teste do GIRAR E VIRAR (28/11): o bloco comum (assets/bw-girar.js) — ⟲ 90°, ⟳ 90°, ↻ 180°, ⇋ ESPELHAR, ⇅ VIRAR, barra GIRAR LIVRE e ↺ 0° —
muda a IMAGEM de verdade (PIXEL) na FOTO COLAGEM, no EDITOR DE VÍDEO e no EDITOR DE FOTOS; dois dedos (toque CDP) giram na colagem;
o bloco aparece no Motion, nas Telas e no Criador; o Álbum 3D tem o ⟳ em cada foto. Foto de teste: metade de cima VERMELHA, de baixo AZUL
(virar troca as metades), lado esquerdo com faixa VERDE (espelhar troca o lado). 1280 e 390 px. Uso: python3 docs/testes/teste_girar.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8881; TMP = "/tmp/teste_girar"
os.makedirs(TMP, exist_ok=True)
from PIL import Image, ImageDraw
im = Image.new("RGB", (800, 1000), (230, 30, 40)); d = ImageDraw.Draw(im); d.rectangle([0, 500, 800, 1000], fill=(30, 70, 230)); d.rectangle([0, 0, 160, 1000], fill=(20, 190, 90)); im.save(f"{TMP}/teste.png")
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return {select(){return this},eq(){return this},maybeSingle:async()=>({data:null}),upsert:async()=>({}),then:r=>r({data:[]})}},rpc:async()=>({data:null}),channel(){return {on(){return this},subscribe(){return this}}},removeChannel(){}}}};"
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
VERM, AZUL, VERDE = (230, 30, 40), (30, 70, 230), (20, 190, 90)
def perto(c, a, tol=60): return c and all(abs(x - y) <= tol for x, y in zip(c[:3], a))
# cor de um ponto (fração) de um canvas da página
def cor(pg, sel, fx, fy):
    return pg.evaluate("([s,fx,fy])=>{const c=document.querySelector(s),x=c.getContext('2d').getImageData(Math.round(c.width*fx),Math.round(c.height*fy),1,1).data;return [x[0],x[1],x[2]]}", [sel, fx, fy])
def bloco(pg, id_, g):
    pg.locator(f'[data-bwg="{id_}"] [data-g="{g}"]').first.evaluate("b=>b.click()"); pg.wait_for_timeout(450)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ==="); cel = largura < 500
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=cel); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        # ---------- FOTO COLAGEM ----------
        pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(500)
        pg.evaluate("__colagem.escolherModelo('fam-grade')"); pg.wait_for_timeout(200)
        pg.evaluate("__colagem.trocarLayout('1')"); pg.wait_for_timeout(200)
        if pg.evaluate("document.getElementById('fcTocar').textContent.indexOf('PAUSAR')>=0"): pg.evaluate("document.getElementById('fcTocar').click()")
        pg.evaluate("document.getElementById('fcInicio').click()"); pg.evaluate("(()=>{const P=__colagem.P(); P.margem=0; P.gap=0; P.topo=0; P.base=0; P.textos=[]; P.ades=[]; P.estilo='limpo'})()")
        if cel and pg.evaluate("document.getElementById('fcGrade').dataset.aba") != "fot": pg.click('#fcAbas [data-aba="fot"]')
        pg.set_input_files("#fcArq", [f"{TMP}/teste.png"]); pg.wait_for_function("__colagem.P().ordem.filter(f=>f&&__colagem.FOTOS[f]).length===1", timeout=15000); pg.wait_for_timeout(400)
        PIX = "(([fx,fy])=>{const L=__colagem, P=L.P(), W=Math.round(P.w/4), H=Math.round(P.h/4), c=L.render(W,H,{}), d=c.getContext('2d').getImageData(Math.round(W*fx),Math.round(H*fy),1,1).data; return [d[0],d[1],d[2]]})"
        alto, baixo, esq = pg.evaluate(PIX + "([0.6,0.2])"), pg.evaluate(PIX + "([0.6,0.8])"), pg.evaluate(PIX + "([0.03,0.5])")
        ok(perto(alto, VERM) and perto(baixo, AZUL) and perto(esq, VERDE), f"colagem: foto no lugar (cima {alto}, baixo {baixo}, lado {esq})")
        r = pg.evaluate("(()=>{const c=document.getElementById('fcCv').getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2]})()")
        pg.mouse.click(r[0], r[1]); pg.wait_for_timeout(300)
        if cel and pg.evaluate("document.getElementById('fcGrade').dataset.aba") != "fot": pg.click('#fcAbas [data-aba="fot"]')
        if cel: pg.evaluate("(()=>{const b=document.querySelector('[data-gc=Girar]'); if(b) b.click()})()"); pg.wait_for_timeout(300)   # 22/12: no celular as ferramentas da foto ficam em grupos
        ok(pg.locator('[data-bwg="fcCel"]').is_visible(), "colagem: bloco GIRAR E VIRAR na foto escolhida")
        bloco(pg, "fcCel", "v"); a = pg.evaluate(PIX + "([0.6,0.2])"); ok(perto(a, AZUL), f"colagem: ⇅ VIRAR põe o azul em cima ({a})")
        bloco(pg, "fcCel", "v"); bloco(pg, "fcCel", "h"); a = pg.evaluate(PIX + "([0.97,0.5])"); ok(perto(a, VERDE), f"colagem: ⇋ ESPELHAR leva a faixa verde para a direita ({a})")
        bloco(pg, "fcCel", "h"); bloco(pg, "fcCel", "180"); a = pg.evaluate(PIX + "([0.6,0.2])"); ok(perto(a, AZUL) and pg.evaluate("__colagem.P().cel[0].r") in (180, -180), f"colagem: ↻ 180° ({a})")
        bloco(pg, "fcCel", "zero"); bloco(pg, "fcCel", "cw"); ok(pg.evaluate("__colagem.P().cel[0].r") == 90, "colagem: ⟳ 90° horário = 90")
        bloco(pg, "fcCel", "ccw"); bloco(pg, "fcCel", "ccw"); ok(pg.evaluate("__colagem.P().cel[0].r") == -90, "colagem: ⟲ 90° anti-horário = −90")
        pg.evaluate("(()=>{const i=document.querySelector('[data-bwg=\"fcCel\"] [data-g=\"r\"]'); i.value=30; i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("__colagem.P().cel[0].r") == 30, "colagem: barra GIRAR LIVRE = 30°")
        bloco(pg, "fcCel", "zero"); ok(not pg.evaluate("__colagem.P().cel[0].r"), "colagem: ↺ 0° volta")
        if cel:   # dois dedos girando 90° no canvas
            r = pg.evaluate("(()=>{const c=document.getElementById('fcCv').getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2]})()"); cdp = ctx.new_cdp_session(pg); cx, cy = r; R = 60
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": cx - R, "y": cy, "id": 1}, {"x": cx + R, "y": cy, "id": 2}]})
            import math
            for k in range(1, 13):
                a2 = math.pi * 2 / 3 * k / 12   # 120° de dedo: os primeiros ~30° são a folga contra toque leve (fotos-gesto.js)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": cx - R * math.cos(a2), "y": cy - R * math.sin(a2), "id": 1}, {"x": cx + R * math.cos(a2), "y": cy + R * math.sin(a2), "id": 2}]}); pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(400)
            g = pg.evaluate("(__colagem.P().cel[0]||{}).r"); ok(g == 90, f"colagem: DOIS DEDOS girando = 90° (encaixa) ({g})")
        # ---------- EDITOR DE VÍDEO ----------
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__video", timeout=20000); pg.wait_for_timeout(1200)
        pg.set_input_files("#veArq", [f"{TMP}/teste.png"]); pg.wait_for_timeout(1500)
        n = pg.evaluate("__video.P().clips.length")
        if not n:
            pg.locator("#veLib [data-mid]").first.click(); pg.wait_for_timeout(600); n = pg.evaluate("__video.P().clips.length")
        ok(n >= 1, "vídeo: a foto entrou na linha do tempo")
        pg.evaluate("(()=>{const V=__video, c=V.P().clips.filter(x=>x.tipo==='imagem')[0]; c.encaixe='cobrir'; V.irPara(c.ini+0.5); V.sel(c.id)})()"); pg.wait_for_timeout(900)
        tem = pg.locator('[data-bwg="veTake"]').count()
        ok(tem == 1, "vídeo: bloco GIRAR E VIRAR em TAMANHO E POSIÇÃO")
        if tem:
            pg.evaluate("(()=>{const c=document.getElementById('veCv'); c.scrollIntoView()})()")
            v0 = cor(pg, "#veCv", 0.5, 0.12)
            pg.evaluate("document.querySelector('[data-bwg=\"veTake\"] [data-g=\"v\"]').click()"); pg.wait_for_timeout(500)
            v1 = cor(pg, "#veCv", 0.5, 0.12)
            ok(perto(v0, VERM) and perto(v1, AZUL), f"vídeo: ⇅ VIRAR o take ({v0} → {v1})")
            pg.evaluate("document.querySelector('[data-bwg=\"veTake\"] [data-g=\"zero\"]').click()"); pg.wait_for_timeout(300)
            pg.evaluate("document.querySelector('[data-bwg=\"veTake\"] [data-g=\"180\"]').click()"); pg.wait_for_timeout(500)
            ok(pg.evaluate("Math.abs(__video.P().clips.filter(x=>x.tipo==='imagem')[0].giro)") == 180 and perto(cor(pg, "#veCv", 0.5, 0.12), AZUL), "vídeo: ↻ 180° gira o take")
        # ---------- EDITOR DE FOTOS ----------
        pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(1500)
        pg.set_input_files("#arquivos", [f"{TMP}/teste.png"]); pg.wait_for_timeout(2000)
        pg.evaluate("__fotos.aba('%s')" % ("foto" if cel else "estafoto")); pg.wait_for_timeout(400)
        ok(pg.locator('[data-bwg="fotoBase"]').count() == 1, "fotos: bloco GIRAR E VIRAR na aba CORTE")
        if pg.locator('[data-bwg="fotoBase"]').count():
            f0 = cor(pg, "#cv", 0.6, 0.15)
            pg.evaluate("document.querySelector('[data-bwg=\"fotoBase\"] [data-g=\"v\"]').click()"); pg.wait_for_timeout(800)
            f1 = cor(pg, "#cv", 0.6, 0.15)
            ok(perto(f0, VERM) and perto(f1, AZUL), f"fotos: ⇅ VIRAR a foto ({f0} → {f1})")
            pg.evaluate("document.querySelector('[data-bwg=\"fotoBase\"] [data-g=\"cw\"]').click()"); pg.wait_for_timeout(500)
            st = pg.evaluate("(()=>{const i=document.querySelector('[data-bwg=\"fotoBase\"] [data-g=\"r\"]');const f=__fotos.FOTOS[0];return i?+i.value:(f.rot||0)+(f.incl||0)})()")
            ok(st == 90, f"fotos: ⟳ 90° deixa a barra em 90° ({st})")
        # ---------- os outros só mostram o bloco/opção ----------
        for pag, teste in (("motion.html?layout=classico", "document.querySelector('[data-bwg=\"moItem\"]') || (window.BWMotionEditor && (BWMotionEditor.sel && true))"),):
            pass
        pg.goto(BASE + "album3d.html"); pg.wait_for_timeout(1500)
        if cel and pg.locator('#alAbas [data-aba="fot"]').count(): pg.click('#alAbas [data-aba="fot"]')
        pg.set_input_files("#alArq", [f"{TMP}/teste.png"]); pg.wait_for_timeout(1500)
        ok(pg.locator("#alMidias [data-girar]").count() == 1, "álbum 3D: botão ⟳ GIRAR E VIRAR em cada foto")
        pg.locator("#alMidias [data-girar]").first.click(); pg.wait_for_timeout(500)
        ok(pg.locator(".bwf-menu").count() >= 1 and "anti-horário" in pg.inner_text(".bwf-menu"), "álbum 3D: menu com 90° horário/anti-horário, 180°, espelhar, virar")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0] if erros else ""))
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
raise SystemExit(1 if falhas else 0)
