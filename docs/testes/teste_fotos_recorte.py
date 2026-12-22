"""EDITOR DE FOTOS — MÁSCARA (modelo do vídeo) e RECORTE POR COR com PNG na edição (22/12, dono). Fotos sintéticas com a resposta certa conhecida:
tela verde com luz desigual e bordas finas; fundo branco com "camisa" branca dentro da pessoa. Confere na prévia, no arquivo salvo e no PNG baixado.
Uso (na raiz): python3 docs/testes/teste_fotos_recorte.py"""
import base64, http.server, io, math, os, socketserver, threading
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri, _grupos  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8874; TMP = "/tmp/teste_fotos_rec"; os.makedirs(TMP, exist_ok=True)
W, H = 2400, 3000
def verdade():   # alfa certo: corpo (elipse), cabeça e fios finos (cabelo) de 6 px
    a = Image.new("L", (W, H), 0); d = ImageDraw.Draw(a); d.ellipse((800, 500, 1600, 1400), fill=255); d.ellipse((500, 1300, 1900, 3600), fill=255)
    for k in range(14): d.line((1200 + (k - 7) * 60, 700, 1200 + (k - 7) * 110, 330), fill=255, width=6)
    return a.filter(ImageFilter.GaussianBlur(1.2))
A = verdade(); rng = np.random.default_rng(3)
yy, xx = np.mgrid[0:H, 0:W]; luz = 0.82 + 0.3 * xx / W - 0.12 * yy / H
verde = np.stack([30 * luz, 175 * luz, 70 * luz], -1) + rng.normal(0, 4, (H, W, 1))
frente = np.zeros((H, W, 3)); frente[:] = (190, 120, 95); frente[1300:] = (40, 50, 110); frente[1900:2200, 1000:1400] = (120, 160, 60)      # crachá verde-oliva: tem que FICAR
al = np.asarray(A)[..., None] / 255
Image.fromarray(np.clip(verde * (1 - al) + frente * al, 0, 255).astype("uint8")).save(f"{TMP}/verde.jpg", quality=95)
branco = np.full((H, W, 3), 246.0) + rng.normal(0, 2, (H, W, 1)); f2 = frente.copy(); f2[1700:2500, 900:1500] = (246, 246, 246)               # camisa da MESMA cor do fundo
Image.fromarray(np.clip(branco * (1 - al) + f2 * al, 0, 255).astype("uint8")).save(f"{TMP}/branco.jpg", quality=95)
Image.fromarray(np.full((800, 1200, 3), (200, 30, 160), "uint8")).save(f"{TMP}/fundo.jpg", quality=95)
# arte com ouro colado no verde puro (o cartaz do dono): borda misturada pela redução e pelo JPG
o3 = Image.new("RGB", (2592, 3456), (0, 255, 0)); d3 = ImageDraw.Draw(o3); d3.ellipse((-600, 900, 3200, 6000), fill=(225, 165, 40)); d3.ellipse((-450, 1050, 3050, 6000), fill=(8, 20, 70)); o3.resize((864, 1152), Image.LANCZOS).save(f"{TMP}/ouro.jpg", quality=88)
g = Image.new("RGB", (1200, 900), (0, 60, 210)); ImageDraw.Draw(g).rectangle((400, 250, 800, 650), fill=(240, 90, 60)); g.save(f"{TMP}/logo_azul.png")
STUB = "window.supabase={createClient:function(){const q={select(){return q},eq(){return q},in(){return q},maybeSingle(){return q},order(){return q},limit(){return q},upsert(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {list:async()=>({data:[]})}}}};}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    return r.abort()
falhas = []
AMARELO = """()=>{const r=new Set();const am=s=>[...String(s).matchAll(/rgba?\\((\\d+), (\\d+), (\\d+)(?:, ([\\d.]+))?/g)].some(m=>(m[4]===undefined||+m[4]>.05)&&+m[1]>150&&+m[2]>100&&(+m[1]-m[3])>70);
document.querySelectorAll('#ed *').forEach(e=>{if(!e.getClientRects().length||e.closest('.c-emoji,.cores')||(e.dataset&&/aSelo|bEst|tema/i.test(e.dataset.k||'')))return;const c=getComputedStyle(e);const tem=[c.color,c.backgroundColor,c.backgroundImage,c.borderTopStyle!=='none'&&c.borderTopWidth!=='0px'?c.borderTopColor:'',c.boxShadow,c.filter,e.matches('input[type=range]')?c.accentColor:''];if(tem.some(am))r.add((e.id||e.className||e.tagName)+':'+tem.map((x,i)=>am(x)?i+'='+x.slice(0,60):'').filter(Boolean).join(';'))});return [...r]}"""
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
PX = "((fx,fy)=>{const c=document.getElementById('cv');return [...c.getContext('2d').getImageData(Math.round((c.width-1)*fx),Math.round((c.height-1)*fy),1,1).data]})"
B64 = "async b=>{const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)}"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for nome, vp, toque in (("PC 1280", (1280, 800), False), ("celular 390", (390, 844), True)):
        print(f"\n=== {nome} ==="); ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, service_workers="block", has_touch=toque, is_mobile=toque, accept_downloads=True); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept()); cdp = ctx.new_cdp_session(pg)
        def abre(*arqs):
            pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(700); pg.set_input_files("#arquivos", [f"{TMP}/{a}" for a in arqs]); pg.wait_for_function(f"__fotos.FOTOS.length=={len(arqs)}", timeout=20000); pg.wait_for_timeout(400); pg.evaluate("__fotos.abrir(0)"); pg.wait_for_timeout(800)
        def aba(a): pg.evaluate("a=>__fotos.aba(a)", a); pg.wait_for_timeout(350)
        def px(x, y): return pg.evaluate(PX + f"({x},{y})")
        def clica(s): pg.click(s); pg.wait_for_timeout(450)
        def barra(k, v): pg.evaluate("([k,v])=>{const i=document.querySelector('#ctrl input[data-k=\"'+k+'\"]');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}", [k, v]); pg.wait_for_timeout(500)
        def tira(n): pg.screenshot(path=f"{TMP}/{'cel' if toque else 'pc'}-{n}.png")
        def tocar(fx, fy):
            r = pg.evaluate("(()=>{const r=document.getElementById('cv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); x, y = r[0] + r[2] * fx, r[1] + r[3] * fy
            (pg.touchscreen.tap if toque else pg.mouse.click)(x, y); pg.wait_for_timeout(700)
        def arrasta(a, d, dedos=None):
            if toque:
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": a[0], "y": a[1]}]})
                for k in range(1, 9): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": a[0] + d[0] * k / 8, "y": a[1] + d[1] * k / 8}]}); pg.wait_for_timeout(16)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            else: pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move(a[0] + d[0], a[1] + d[1], steps=8); pg.mouse.up()
            pg.wait_for_timeout(450)
        M = "__fotos.FOTOS[0].masc"; alc = lambda: pg.evaluate("__fotos.recorte().alcas"); cvw = lambda: pg.evaluate("(()=>{const r=document.getElementById('cv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        def compara(b64, corte=None):   # PNG inteiro (sem aparar) contra a resposta certa
            im = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGBA"); return im
        # ================= RECORTE POR COR =================
        abre("verde.jpg"); aba("recorte"); tira("1-recorte")
        ok(pg.locator('[data-k="ckPega"]').count() == 1 and pg.locator('[data-k="ckAuto"]').count() == 1, "ferramenta RECORTE: tocar na cor e automático")
        clica('[data-k="ckAuto"]'); c = pg.evaluate("__fotos.FOTOS[0].ck"); cor = [int(c["cores"][0][i:i + 2], 16) for i in (1, 3, 5)]
        ok(cor[1] > cor[0] + 80 and cor[1] > cor[2] + 60, f"AUTOMÁTICO achou o verde do fundo ({c['cores'][0]}, intensidade {c['int']})"); tira("2-verde")
        ok(px(.04, .04)[3] == 0 and px(.96, .5)[3] == 0 and px(.05, .75)[3] < 6 and px(.5, .32)[3] == 255 and px(.5, .85)[3] == 255, "o fundo ficou transparente nos dois lados (luz desigual) e a pessoa inteira")
        o = px(.5, .68); ok(o[3] == 255 and abs(o[0] - 120) < 14 and abs(o[1] - 160) < 14, f"o detalhe verde-oliva da roupa continua lá e com a cor certa {o}")
        ok(pg.evaluate("__fotos.nomeArquivo(0,'')").endswith(".png"), "o arquivo sai em PNG sozinho")
        with pg.expect_download() as dl: clica('[data-k="recPng"]')
        dl.value.save_as(f"{TMP}/rec.png"); r = Image.open(f"{TMP}/rec.png"); bb = A.point(lambda v: 255 if v > 20 else 0).getbbox()
        ok(r.mode == "RGBA" and abs(r.width - (bb[2] - bb[0])) < 14 and abs(r.height - (bb[3] - bb[1])) < 14, f"⇩ PNG em tamanho cheio e sem vazio em volta ({r.width}×{r.height}; certo {bb[2] - bb[0]}×{bb[3] - bb[1]})")
        R = np.asarray(r).astype(float); ox, oy = min(range(bb[0] - 8, bb[0] + 9), key=lambda q: 0), 0
        best = min(((np.abs(R[::7, ::7, 3] / 255 - np.asarray(A.crop((bb[0] + dx, bb[1] + dy, bb[0] + dx + r.width, bb[1] + dy + r.height)))[::7, ::7] / 255).mean(), dx, dy) for dx in range(-8, 3) for dy in range(-8, 3)))
        ok(best[0] < 0.006, f"o contorno bate com o certo (erro médio de alfa {best[0]:.4f})")
        ga = np.asarray(A.crop((bb[0] + best[1], bb[1] + best[2], bb[0] + best[1] + r.width, bb[1] + best[2] + r.height))) / 255; fios = (ga > .9) & (np.arange(r.height)[:, None] < 200)
        ok(R[..., 3][fios].mean() > 235, f"os fios finos do cabelo ficam (alfa médio {R[..., 3][fios].mean():.0f})")
        bor = (R[..., 3] > 40) & (R[..., 3] < 230); vz = (R[..., 1] - np.maximum(R[..., 0], R[..., 2]))[bor]; ok(np.percentile(vz, 90) < 22, f"sem fio verde na borda (excesso de verde, 90% dos pixels: {np.percentile(vz, 90):.0f})")
        # novo fundo
        with pg.expect_file_chooser() as fc: pg.click('[data-k="fundoModo"][data-v="imagem"]')
        fc.value.set_files(f"{TMP}/fundo.jpg"); pg.wait_for_timeout(1200); q = px(.04, .04); ok(q[3] == 255 and abs(q[0] - 200) < 8 and abs(q[2] - 160) < 8 and px(.5, .32)[0] > 170, f"OUTRA FOTO entra no lugar do fundo {q}"); tira("3-outra-foto")
        ok(pg.evaluate("__fotos.nomeArquivo(0,'')").endswith(".jpg"), "com fundo novo o arquivo volta a ser JPG")
        clica('[data-k="fundoModo"][data-v="transparente"]')
        # PNG na edição
        clica('[data-k="recCam"]'); pg.wait_for_function("(__fotos.FOTOS[0].adesivos||[]).length==1", timeout=20000); pg.wait_for_timeout(900); a = pg.evaluate("__fotos.FOTOS[0].adesivos[0]")
        ok(a["nome"] == "Recorte PNG" and pg.evaluate("__fotos.FOTOS[0].ck") is None and px(.04, .04)[1] > 100, "▣ PNG NA EDIÇÃO: o recorte vira camada e a foto de baixo volta inteira"); tira("4-camada"); ok(pg.evaluate("(()=>{const e=document.querySelector('.bwl-caixa');return e&&getComputedStyle(e).borderTopColor})()") == "rgb(255, 255, 255)", "alças da camada em branco")
        lb = pg.evaluate("(()=>{const l=__fotos.lay();const a=l.ades[0];return [(a.x-l.P.x)/l.P.w,(a.y-l.P.y)/l.P.h,a.w/l.P.w,a.h/l.P.h]})()"); certo = [bb[0] / W, bb[1] / H, (bb[2] - bb[0]) / W, (bb[3] - bb[1]) / H]
        ok(all(abs(x - y) < .008 for x, y in zip(lb, certo)), f"a camada fica exatamente em cima do lugar de onde saiu {[round(x, 3) for x in lb]}")
        pg.evaluate("document.getElementById('edDesfazer').click()"); pg.wait_for_timeout(700); ok(pg.evaluate("__fotos.FOTOS[0].adesivos.length") == 0 and pg.evaluate("!!__fotos.FOTOS[0].ck") and px(.04, .04)[3] == 0, "DESFAZER volta o recorte na foto")
        aba("recorte"); clica('[data-k="ckZera"]'); ok(px(.04, .04)[3] == 255 and pg.evaluate("__fotos.FOTOS[0].fundo.modo") == "nenhum", "✕ TIRAR O RECORTE volta a foto inteira")
        # tocar na cor
        clica('[data-k="ckPega"]'); tocar(.05, .5); ok(pg.evaluate("(__fotos.FOTOS[0].ck||{cores:[]}).cores.length") == 1 and px(.05, .5)[3] == 0 and pg.evaluate("__fotos.recorte().PEGACOR") == "", "💧 TOCAR NA COR: um toque no fundo escolhe e tira")
        # branco com camisa branca
        abre("branco.jpg"); aba("recorte"); clica('[data-k="ckAuto"]'); ok(px(.04, .04)[3] == 0 and px(.5, .7)[3] < 40, "fundo BRANCO também sai (e a camisa branca some junto, no modo da foto toda)")
        clica('[data-k="ckJunto"][data-v="1"]'); s1 = px(.5, .7); ok(px(.04, .04)[3] == 0 and s1[3] == 255 and min(s1[:3]) > 235, f"SÓ O QUE ENCOSTA NO FUNDO: a camisa branca fica {s1}"); tira("5-branco")
        abre("ouro.jpg"); aba("recorte"); clica('[data-k="ckAuto"]')
        with pg.expect_download() as dl: clica('[data-k="recPng"]')
        dl.value.save_as(f"{TMP}/ouro.png"); O = np.asarray(Image.open(f"{TMP}/ouro.png").convert("RGBA")).astype(float); vis = O[..., 3] > 60; lim_ = (O[..., 1] - O[..., 0])[vis]; ok((lim_ > 25).mean() < .0004 and vis.mean() > .8, f"OURO COLADO NO VERDE: sem fio amarelo-limão na borda ({(lim_ > 25).sum()} pixels de {vis.sum()})")
        # ================= MÁSCARA =================
        abre("verde.jpg"); aba("mascara"); tira("6-mascara")
        ok(pg.locator('[data-k="mkForma"]').count() == 10 and pg.locator('[data-k="mkMeia"]').count() == 4, "MÁSCARA: 9 formas, SEM e 4 meias telas")
        clica('[data-k="mkForma"][data-v="elipse"]'); z = alc(); L = cvw(); lw, lh = z["e"][0] - z["w"][0], z["s"][1] - z["n"][1]; ok(abs(lw - lh) < 3, f"o CÍRCULO nasce redondo no meio ({lw:.0f}×{lh:.0f}) com as alças")
        ok(px(.03, .03)[3] == 0 and px(.5, .5)[3] == 255, "fora da máscara fica transparente"); tira("7-circulo")
        arrasta(z["centro"], (30, -40)); z2 = alc(); ok(abs(z2["centro"][0] - z["centro"][0] - 30) < 4 and abs(z2["centro"][1] - z["centro"][1] + 40) < 4, "arrastar move")
        arrasta(z2["e"], (25, 0)); z3 = alc(); ok(abs(z3["e"][0] - z2["e"][0] - 25) < 4 and abs(z3["w"][0] - z2["w"][0]) < 3 and abs(z3["n"][1] - z2["n"][1]) < 3, "a bolinha da direita estica só a largura e o outro lado fica parado")
        g0 = z3["giro"]; c0 = z3["centro"]; rd = math.hypot(g0[0] - c0[0], g0[1] - c0[1]); sg = -1 if g0[1] < c0[1] else 1; arrasta(g0, (rd * math.sin(math.radians(30)) * -sg, -sg * rd * (1 - math.cos(math.radians(30))))); rot = pg.evaluate(M + ".rot"); ok(abs(rot - 30) < 4, f"a alça de cima gira ({rot}°)")
        pg.evaluate(f"(()=>{{Object.assign({M},{{cx:50,cy:50,w:60,h:48,rot:0}});__fotos.previa()}})()"); pg.wait_for_timeout(300)
        if toque:
            c1 = alc()["centro"]; pts = lambda d, a: [{"x": c1[0] - d * math.cos(a), "y": c1[1] - d * math.sin(a), "id": 0}, {"x": c1[0] + d * math.cos(a), "y": c1[1] + d * math.sin(a), "id": 1}]
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": pts(40, 0)[:1]}); cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": pts(40, 0)})
            for k in range(1, 9): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": pts(40 + 2.5 * k, math.radians(2.5 * k))}); pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(400); m = pg.evaluate(M); ok(abs(m["w"] - 90) < 5 and abs(m["rot"] - 20) < 4, f"dois dedos esticam e giram (largura {m['w']:.0f}%, {m['rot']}°)")
            pg.evaluate(f"(()=>{{Object.assign({M},{{cx:50,cy:50,w:60,h:48,rot:0}});__fotos.previa()}})()"); pg.wait_for_timeout(300)
        barra("mk:borda", 60); v = [px(.5 + k * .05, .5)[3] for k in range(0, 10)]; ok(v[0] > 240 and v[-1] < 15 and all(x >= y - 1 for x, y in zip(v, v[1:])) and sum(20 < x < 235 for x in v) >= 2, f"BORDA SUAVE passa aos poucos {v}"); tira("8-borda")
        clica('[data-k="mkModo"][data-v="esconder"]'); ok(px(.5, .5)[3] < 15 and px(.03, .03)[3] == 255, "ESCONDER A ÁREA abre o buraco no lugar certo")
        clica('[data-k="mkInv"]'); ok(px(.5, .5)[3] > 240 and px(.03, .03)[3] < 5, "INVERTER troca")
        clica('[data-k="mkInv"]')
        # meia tela
        for vv, dentro, fora in (("0", (.5, .1), (.5, .9)), ("180", (.5, .9), (.5, .1)), ("-90", (.1, .5), (.9, .5)), ("90", (.9, .5), (.1, .5))):
            pg.evaluate(f"({M}.modo='so')"); clica(f'[data-k="mkMeia"][data-v="{vv}"]'); ok(px(*dentro)[3] > 250 and px(*fora)[3] < 4 and 90 < px(.5, .5)[3] < 165, f"MEIA TELA {vv}°: metade certa, com passagem suave no meio ({px(.5, .5)[3]})")
        tira("9-meia")
        # desfocar
        clica('[data-k="mkForma"][data-v="ret"]'); pg.evaluate(f"(()=>{{Object.assign({M},{{cx:50,cy:16,w:40,h:20,rot:0,borda:0}});}})()"); s0 = "(()=>{const c=document.getElementById('cv'),d=c.getContext('2d').getImageData(c.width*.35|0,c.height*.12|0,c.width*.3|0,8).data;let s=0;for(let i=4;i<d.length;i+=4)s+=Math.abs(d[i]-d[i-4]);return s})()"
        clica('[data-k="mkForma"][data-v="nenhuma"]'); n0 = pg.evaluate(s0); clica('[data-k="mkForma"][data-v="ret"]'); pg.evaluate(f"(()=>{{Object.assign({M},{{cx:50,cy:16,w:60,h:24,rot:0,borda:0}});}})()"); clica('[data-k="mkModo"][data-v="desfocar"]'); n1 = pg.evaluate(s0)
        ok(n1 < n0 * .25 and px(.03, .9)[3] == 255 and px(.5, .16)[3] == 255, f"DESFOCAR A ÁREA borra só ali e a foto continua inteira (detalhe {n0} → {n1})"); ok(pg.evaluate("__fotos.nomeArquivo(0,'')").endswith(".jpg"), "desfocar não muda para PNG"); tira("10-desfocar")
        # mão livre
        clica('[data-k="mkForma"][data-v="livre"]'); L = cvw(); P0 = [(L[0] + L[2] * (.5 + .3 * math.cos(t / 20 * 2 * math.pi)), L[1] + L[3] * (.5 + .3 * math.sin(t / 20 * 2 * math.pi))) for t in range(21)]
        if toque:
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": P0[0][0], "y": P0[0][1]}]})
            for q in P0[1:]: cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": q[0], "y": q[1]}]}); pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        else:
            pg.mouse.move(*P0[0]); pg.mouse.down(); [pg.mouse.move(*q, steps=3) for q in P0[1:]]; pg.mouse.up()
        pg.wait_for_timeout(500); pg.evaluate(f"({M}.modo='so',__fotos.previa())"); pg.wait_for_timeout(300); m = pg.evaluate(M); ok(abs(m["w"] - 60) < 4 and abs(m["h"] - 60) < 4 and px(.5, .5)[3] == 255 and px(.05, .05)[3] == 0, f"À MÃO: o contorno do dedo vira máscara ({m['w']:.0f}%×{m['h']:.0f}%)"); tira("11-mao")
        # máscara + recorte juntos, no arquivo salvo
        aba("recorte"); clica('[data-k="ckAuto"]'); pg.evaluate(f"(()=>{{Object.assign({M},{{forma:'ret',cx:50,cy:25,w:200,h:50,rot:0,borda:0}});delete {M}.pts;}})()")
        with pg.expect_download() as dl: clica('[data-k="recPng"]')
        dl.value.save_as(f"{TMP}/dois.png"); d2 = Image.open(f"{TMP}/dois.png"); ok(abs(d2.height - (1500 - bb[1])) < 14, f"máscara e recorte valem juntos: só a metade de cima da pessoa ({d2.width}×{d2.height})")
        # ================= NUMA IMAGEM POR CIMA =================
        abre("verde.jpg"); pg.evaluate("(async()=>{const r=await fetch('data:image/png;base64,%s');const b=await r.blob();await __fotos.addImagemCamada(new File([b],'logo.png',{type:'image/png'}))})()" % base64.b64encode(open(f"{TMP}/logo_azul.png", "rb").read()).decode()); pg.wait_for_function("__fotos.FOTOS[0].adesivos.length==1"); pg.wait_for_timeout(500)
        pg.evaluate("(()=>{const a=__fotos.FOTOS[0].adesivos[0];a.rot=20;a.esp=true;a.alt=80;a.tam=60})()"); aba("recorte"); ok(pg.evaluate("__fotos.alvoR().foto") is False and "logo" in pg.inner_text("#ctrl").lower(), "com uma imagem escolhida, o recorte vale NELA (e dá para trocar para A FOTO)")
        b0 = px(.5, .5); clica('[data-k="ckPega"]'); lay = pg.evaluate("(()=>{const l=__fotos.lay();return [l.W,l.H,l.P.w,l.P.h]})()"); an = math.radians(20); dx, dy = -.42 * .6 * lay[2], 0; tocar((lay[0] / 2 + dx * math.cos(an)) / lay[0], (lay[1] / 2 + dx * math.sin(an)) / lay[1])
        c2 = pg.evaluate("__fotos.FOTOS[0].adesivos[0].ck"); ok(c2 and int(c2["cores"][0][5:], 16) > 180 and pg.evaluate("__fotos.FOTOS[0].ck") is None, f"toque na imagem girada e espelhada pega a cor dela ({c2 and c2['cores'][0]})")
        q = px((lay[0] / 2 + dx * math.cos(an)) / lay[0], (lay[1] / 2 + dx * math.sin(an)) / lay[1]); ok(q[2] < 140 and px(.5, .5)[0] > 200, f"o azul some e a foto de baixo aparece {q}"); tira("12-imagem")
        aba("mascara"); clica('[data-k="mkForma"][data-v="elipse"]'); pg.evaluate("(()=>{Object.assign(__fotos.FOTOS[0].adesivos[0].masc,{cx:50,cy:50,w:12,h:16})})()"); pg.evaluate("__fotos.previa()"); pg.wait_for_timeout(300); z = alc(); L = cvw()
        ok(abs(z["centro"][0] - (L[0] + L[2] / 2)) < 3 and abs(z["centro"][1] - (L[1] + L[3] / 2)) < 3 and px(.5, .5)[0] > 200 and px(.59, .5)[0] < 200, "máscara na imagem: alças no lugar e só o meio dela aparece")
        arrasta(z["centro"], (20, 10)); z2 = alc(); ok(abs(z2["centro"][0] - z["centro"][0] - 20) < 4 and abs(z2["centro"][1] - z["centro"][1] - 10) < 4, "arrastar segue o dedo mesmo com a imagem girada e espelhada")
        if toque:   # ================= NADA CORTADO (prints do dono, 22/12): toda ferramenta, todo grupo =================
            ruins = []; ng = 0
            for a in pg.evaluate("[...document.querySelectorAll('#abas [data-aba]')].map(x=>x.dataset.aba)"):
                aba(a)
                for g in pg.evaluate("[...document.querySelectorAll('.grp-b')].map(x=>x.dataset.grp)") or [""]:
                    if g: pg.evaluate("g=>[...document.querySelectorAll('.grp-b')].find(x=>x.dataset.grp===g).click()", g); pg.wait_for_timeout(90)
                    r = pg.evaluate("""()=>{const c=document.getElementById('ctrl'),R=c.getBoundingClientRect(),o=[];c.querySelectorAll('button,input,canvas,textarea,select,.c-nota,.bwg').forEach(e=>{if(!e.getClientRects().length)return;const r=e.getBoundingClientRect(),k=e.dataset.k||e.id||e.className;if(r.bottom>R.bottom+1.5||r.top<R.top-1.5)o.push('embaixo:'+k);if(/CANVAS|TEXTAREA/.test(e.tagName)&&r.width>120||e.classList.contains('bwg')||e.classList.contains('c-nota')&&e.textContent.length>44)if(r.left<-1||r.right>innerWidth+1)o.push('de lado:'+k)});
                      const b=[...c.querySelectorAll('.grp.on .grp-rol button:not(.grp-i),.grp.on .grp-rol input,.grp.on .grp-rol label')].filter(e=>e.getClientRects().length);if(b.length&&Math.min(...b.map(e=>e.getBoundingClientRect().left))>110)o.push('1º botão longe');const t=c.querySelector('.grp-b.on');if(t){const r=t.getBoundingClientRect();if(r.left<-1||r.right>innerWidth+1)o.push('aba escolhida fora da tela')}return o}"""); ng += 1
                    if r: ruins.append((a, g[:20], r[:3]))
            ok(not ruins, f"nenhuma opção cortada nem empurrada para fora em {ng} grupos {ruins[:4]}")
            pg.evaluate("__fotos.acao('camSel','foto')"); aba("ajustes"); pg.evaluate("[...document.querySelectorAll('.grp-b')].find(x=>x.dataset.grp==='CURVAS').click()"); pg.wait_for_timeout(300); cc = pg.evaluate("(()=>{const r=document.getElementById('cxCurva').getBoundingClientRect(),p=document.getElementById('abas').getBoundingClientRect();return [r.left,r.right,r.width,r.height,p.top-r.bottom]})()")
            ok(cc[0] >= 0 and cc[1] <= 390 and abs(cc[2] - cc[3]) < 3 and cc[2] > 180 and cc[4] >= 0, f"CURVAS aparece inteira, embaixo dos botões ({cc[2]:.0f} px)"); tira("13-curvas")
            aba("fundo"); pg.evaluate("[...document.querySelectorAll('.grp-b')].find(x=>x.dataset.grp.includes('REMOVER')).click()"); pg.wait_for_timeout(200); ok(not pg.evaluate("[...document.querySelectorAll('.grp.on .grp-nota')].some(e=>e.getClientRects().length)"), "explicação comprida fica guardada no ⓘ"); pg.evaluate("document.querySelector('.grp.on .grp-i').click()"); pg.wait_for_timeout(200); ok(pg.evaluate("(()=>{const e=document.querySelector('.grp.on .grp-nota').getBoundingClientRect();return e.height>20&&e.right<=innerWidth})()"), "e abre inteira no toque")
            aba("salvar"); ok(pg.evaluate("document.querySelector('.grp-b.on').dataset.grp") == "BAIXAR" and pg.is_visible('[data-k="baixarUma"]'), "SALVAR abre direto nos botões de baixar")
            pg.evaluate("(()=>{Object.defineProperty(navigator,'standalone',{value:true,configurable:true});Object.defineProperty(screen,'height',{value:innerHeight+47,configurable:true});Object.defineProperty(screen,'width',{value:innerWidth,configurable:true});window.dispatchEvent(new Event('resize'))})()"); ok(pg.evaluate("Math.max(...[...document.querySelectorAll('#abas button')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect().bottom))-innerHeight") <= 0, "app instalado no iPhone: a barra de ícones fica dentro da janela (esticar a tela cortava a barra, prints de 22/12)")
        for a in ("mascara", "recorte"): aba(a); am = pg.evaluate(AMARELO); ok(not am, f"{a}: sem amarelo {am[:4]}")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), "nada estoura a largura"); ok(not erros, f"sem erro de página {erros[:2]}"); ctx.close()
    b.close()
print("\nFALHAS:" if falhas else "\nTUDO OK", falhas or ""); raise SystemExit(1 if falhas else 0)
