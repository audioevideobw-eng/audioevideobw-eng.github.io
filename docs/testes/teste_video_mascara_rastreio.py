#!/usr/bin/env python3
"""Teste da MÁSCARA QUE SEGUE O OBJETO (22/12, dono: "faça o rastreio" · "deve funcionar profissionalmente, use projetos validados como base").
Rastreio de ÁREA do bw-rastreio.js (Lucas–Kanade em pirâmide + Median Flow), SEM detector falso: o vídeo é de verdade.
Vídeo 1: um quadrado com desenho anda, CRESCE e GIRA por cima de um fundo parado com textura. Vídeo 2: o mesmo quadrado passa atrás de uma barra.
Confere: a máscara acompanha a posição, o tamanho e o giro (contra o valor verdadeiro do vídeo); para trás da agulha também; só posição / +tamanho / +giro;
arrastar na prévia com o rastreio ligado não dá salto; PARAR deixa a máscara onde estava; a prévia mostra o objeto dentro da máscara ao longo do take;
passou atrás da barra → o rastreio avisa quanto perdeu e RETOMA depois. PC 1280 e celular 390.
Uso (na raiz): python3 docs/testes/teste_video_mascara_rastreio.py"""
import http.server, math, os, socketserver, subprocess, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_masc_rastro"; PORTA = 8893
os.makedirs(TMP, exist_ok=True); W, H, FPS, DUR = 360, 640, 25, 4
def centro(t): return (90 + 45 * t, 200 + 50 * t)
def escala(t): return 1 + 0.1 * t
def giro(t): return 6 * t
def centroB(t): return (90 + 40 * t, 150 + 70 * t)   # vídeo 2: sem crescer nem girar; some quase todo atrás da barra (1,5 s a 3,9 s) e sai inteiro do outro lado
DURB = 5
def gerar(nome, barra):
    if os.path.exists(f"{TMP}/{nome}.webm"): return
    rng = np.random.default_rng(7)
    fundo = Image.fromarray(rng.integers(60, 120, (H // 8, W // 8, 3), dtype=np.uint8)).resize((W, H), Image.BICUBIC)      # fundo parado, com textura suave
    blocos = rng.integers(0, 255, (6, 6, 3), dtype=np.uint8); blocos[..., 0] = np.maximum(blocos[..., 0], 170)             # objeto: blocos coloridos (avermelhado)
    obj = Image.fromarray(blocos).resize((90, 90), Image.NEAREST).convert("RGBA")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libvpx", "-b:v", "1500k", "-g", "5", f"{TMP}/{nome}.webm"], stdin=subprocess.PIPE)
    for i in range(FPS * (DURB if barra else DUR)):
        t = i / FPS; q = fundo.copy(); s = 1 if barra else escala(t); o = obj.resize((round(90 * s), round(90 * s)), Image.BICUBIC).rotate(0 if barra else -giro(t), expand=True, resample=Image.BICUBIC)
        cx, cy = centroB(t) if barra else centro(t); q.paste(o, (round(cx - o.width / 2), round(cy - o.height / 2)), o)
        if barra: q.paste((40, 40, 40), (0, 300, W, 380))                                                                   # barra escura: o objeto passa atrás (t≈1,2 a 3,4)
        p.stdin.write(q.tobytes())
    p.stdin.close(); p.wait()
gerar("anda", False); gerar("barra", True)
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},order(){return q},limit(){return q},maybeSingle:async()=>({data:null}),then(r){return Promise.resolve({data:[]}).then(r)}};return q},storage:{from(){return {}}},channel(){return {on(){return this},subscribe(){return this}}}}}};"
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
CL = "__video.P().clips"
PX = """((fx,fy)=>{const c=document.getElementById('veCv');__video.desenhar();const d=c.getContext('2d').getImageData(Math.round(c.width*fx),Math.round(c.height*fy),1,1).data;return [d[0],d[1],d[2]]})"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for nome, vp, toque in (("PC 1280", (1280, 800), False), ("celular 390", (390, 844), True)):
        print(f"\n=== {nome} ===")
        ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, service_workers="block", has_touch=toque, is_mobile=toque); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); cdp = ctx.new_cdp_session(pg)
        def abrir(arq):
            pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(500)
            pg.set_input_files("#veArq", [f"{TMP}/{arq}.webm"]); pg.wait_for_function("Object.keys(__video.MID).length>=1", timeout=15000); pg.wait_for_timeout(400)
            pg.evaluate("Array.from(document.querySelectorAll('#veLib [data-mid]')).pop().click()"); pg.wait_for_timeout(600)
            return pg.evaluate(f"{CL}.filter(c=>c.tipo==='video').pop().id")
        def mascara(vid, t, B=False):
            cx, cy = centroB(t) if B else centro(t); s = 1 if B else escala(t)
            pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{vid}');c.selm={{forma:'ret',cx:{cx / W * 100},cy:{cy / H * 100},w:{90 * s / W * 100},h:{90 * s / H * 100},rot:{0 if B else giro(t)},raio:0,borda:0,modo:'so'}};__video.sel('{vid}');__video.irPara({t}+c.ini)}})()"); pg.wait_for_timeout(900)
        def seguir(vid, modo="area"):
            n = pg.evaluate(f"(()=>{{const b=document.querySelector('[data-smseg={modo}]');if(!b)return 0;b.click();return 1}})()")
            if not n: return False
            pg.wait_for_function(f"!!({CL}.find(c=>c.id==='{vid}').selm.rastro||{{}}).pts", timeout=120000); pg.wait_for_timeout(400); return True
        def em(vid, t): return pg.evaluate(f"__video.mascEm('{vid}',{t}+{CL}.find(c=>c.id==='{vid}').ini)")
        # ---------- 1) anda + cresce + gira ----------
        vid = abrir("anda"); mascara(vid, 1.0)
        ok(pg.locator("[data-smseg=area]").count() >= 1 and pg.locator("[data-smseg=corpo]").count() >= 1 and pg.locator("[data-smseg=mao]").count() >= 1, "a MÁSCARA tem SEGUIR O OBJETO: o que está dentro, rosto e mão")
        ok(seguir(vid), "🎯 rastreou o que está dentro da máscara (rastreio de área, vídeo de verdade)")
        rs = pg.evaluate(f"(()=>{{const r={CL}.find(c=>c.id==='{vid}').selm.rastro;return {{n:r.pts.length,fps:r.fps,achou:r.achou,modo:r.modo,usa:r.usa,cinco:r.pts.filter(p=>p.length>4).length}}}})()")
        ok(rs["modo"] == "area" and rs["n"] >= DUR * 20 and rs["achou"] > 0.97, f"take inteiro, quadro a quadro ({rs['n']} quadros a {rs['fps']}/s, achado em {round(rs['achou'] * 100)}%)")
        pior = [0, 0, 0]
        for t in (0.1, 0.5, 1.0, 2.0, 3.0, 3.8):
            m = em(vid, t); cx, cy = centro(t); ex = abs(m["cx"] - cx / W * 100); ey = abs(m["cy"] - cy / H * 100); ew = abs(m["w"] / (90 * escala(t) / W * 100) - 1)
            pior = [max(pior[0], ex), max(pior[1], ey), max(pior[2], ew)]
        ok(pior[0] < 2 and pior[1] < 2, f"POSIÇÃO: a máscara fica em cima do objeto do começo ao fim, para a frente e para trás da agulha (maior erro {pior[0]:.2f}% ↔ · {pior[1]:.2f}% ↕)")
        ok(pior[2] < 0.08, f"TAMANHO: a máscara cresce junto com o objeto (maior erro {pior[2] * 100:.1f}%)")
        m3 = em(vid, 3.8); ok(abs(m3["rot"] - giro(1.0)) < 0.01, "padrão = posição e tamanho (o giro só entra quando a pessoa pede)")
        pg.evaluate("document.querySelector('[data-smsegusa=ptg]').click()"); pg.wait_for_timeout(300)
        eg = max(abs(em(vid, t)["rot"] - giro(t)) for t in (0.1, 2.0, 3.8)); ok(eg < 4, f"GIRO: com 'posição, tamanho e giro' a máscara gira junto (maior erro {eg:.1f}°)")
        pg.evaluate("document.querySelector('[data-smsegusa=p]').click()"); pg.wait_for_timeout(300)
        m3 = em(vid, 3.8); ok(abs(m3["w"] - 90 * escala(1.0) / W * 100) < 0.2 and abs(m3["cx"] - centro(3.8)[0] / W * 100) < 2, "'só posição': anda junto e o tamanho fica o que a pessoa pôs")
        pg.evaluate("document.querySelector('[data-smsegusa=pt]').click()"); pg.wait_for_timeout(300)
        # prévia: modo "só o que está dentro" → o objeto aparece no fim do take e o lugar antigo fica de fora
        pg.evaluate("__video.irPara(3.6)"); pg.wait_for_timeout(900); c36 = centro(3.6)
        dentro = pg.evaluate(PX + f"({c36[0] / W},{c36[1] / H})"); fora = pg.evaluate(PX + f"({centro(0.2)[0] / W},{centro(0.2)[1] / H})"); canto = pg.evaluate(PX + "(0.9,0.9)")
        ok(dentro[0] > 120 and sum(abs(fora[k] - canto[k]) for k in range(3)) < 30, f"PRÉVIA: em 3,6 s o objeto aparece dentro da máscara ({dentro}) e o lugar de antes está de fora ({fora} = canto {canto})")
        # gesto com rastreio ligado: arrastar não dá salto de tamanho nem de posição
        pg.evaluate("document.querySelector('[data-acao=smDesenhar]')?.click()"); pg.wait_for_timeout(400)
        g = pg.evaluate("__video.masc()")
        if g and g.get("centro"):
            a = em(vid, 3.6); x0, y0 = g["centro"]
            if toque:
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y0}]})
                for k in range(1, 9): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 - 3 * k, "y": y0 - 3 * k}]}); pg.wait_for_timeout(16)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            else:
                pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x0 - 24, y0 - 24, steps=8); pg.mouse.up()
            pg.wait_for_timeout(500); d = em(vid, 3.6); rr = pg.evaluate("(()=>{const r=document.getElementById('veCv').getBoundingClientRect();return [r.width,r.height]})()")
            ok(abs((a["cx"] - d["cx"]) - 24 / rr[0] * 100) < 1.5 and abs((a["cy"] - d["cy"]) - 24 / rr[1] * 100) < 1.5 and abs(d["w"] / a["w"] - 1) < 0.02, f"ARRASTAR na prévia com o rastreio ligado: anda só o que o dedo andou, sem salto (↔ {a['cx'] - d['cx']:.1f}% · tamanho {d['w'] / a['w']:.3f}×)")
            m1 = em(vid, 1.0); ok(abs(m1["cx"] - (centro(1.0)[0] / W * 100 - 24 / rr[0] * 100)) < 2.5, "…e o deslocamento vale no take inteiro (a máscara continua seguindo, agora deslocada)")
            pg.evaluate("document.getElementById('veSelOk')?.click()"); pg.wait_for_timeout(300)
        else: ok(False, f"não consegui entrar no ajuste da máscara na prévia ({g})")
        if not toque:   # no ARQUIVO exportado a máscara também segue (ffmpeg lê o arquivo)
            import base64
            pg.evaluate("window.__veSaida=null;__video.sel(null);__video.exportar({fps:25, saida:[360,640], mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=240000); pg.wait_for_timeout(300)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
            arq = f"{TMP}/saida.mp4"; open(arq, "wb").write(base64.b64decode(b64))
            def pxa(t, x, y):
                rgb = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", arq, "-frames:v", "1", "-vf", f"crop=4:4:{round(x) - 2}:{round(y) - 2},scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
                return list(rgb[:3]) if len(rgb) >= 3 else [-1, -1, -1]
            mm = em(vid, 3.4); ax, ay = mm["cx"] / 100 * W, mm["cy"] / 100 * H; d3 = pxa(3.4, ax, ay); f3 = pxa(3.4, ax - 110, ay - 130); d0 = pxa(0.4, *centro(0.4)); f0 = pxa(0.4, ax, ay)
            ok(max(d3) > 60 and max(f3) < 30 and max(f0) < 30, f"ARQUIVO exportado: em 3,4 s há imagem dentro da máscara {d3} e preto onde ela estava antes {f3}; em 0,4 s o lugar do fim ainda está preto {f0}")
        pg.evaluate(f"__video.sel('{vid}');__video.irPara(3.6+{CL}.find(c=>c.id==='{vid}').ini)"); pg.wait_for_timeout(700)
        antes = em(vid, 3.6); pg.evaluate("document.querySelector('[data-acao=smSegParar]').click()"); pg.wait_for_timeout(400)
        dep = em(vid, 3.6); d1 = em(vid, 1.0)
        ok(pg.evaluate(f"!{CL}.find(c=>c.id==='{vid}').selm.rastro") and abs(dep["cx"] - antes["cx"]) < 0.2 and abs(dep["w"] - antes["w"]) < 0.2 and abs(d1["cx"] - dep["cx"]) < 0.01, "✕ PARAR DE SEGUIR: a máscara fica onde estava na agulha e para de andar")
        # o rastreio de PONTO de antes (textos e elementos) continua igual: 4 valores por quadro e a mesma resposta do em()
        c1 = centro(1.0); pv = pg.evaluate(f"(async()=>{{const m=Object.values(__video.MID)[0];const r=await BWRastreio.analisar(m,{{modo:'manual',inicio:{{t:1,x:{c1[0] / W},y:{c1[1] / H}}}}});const e=BWRastreio.em(r,3,30);return {{n:r.pts[0].length,x:e.x,y:e.y,fps:r.fps}}}})()")
        ok(pv["n"] == 4 and pv["fps"] == 15 and abs(pv["x"] - centro(3.0)[0] / W) < 0.04 and abs(pv["y"] - centro(3.0)[1] / H) < 0.04, f"o rastreio de PONTO (textos e elementos) não mudou: 4 valores por quadro, 15/s, segue o ponto ({pv['x']:.3f}, {pv['y']:.3f})")
        # ---------- 2) passa atrás de uma barra ----------
        vid = abrir("barra"); mascara(vid, 0.3, True); ok(seguir(vid), "vídeo 2 (objeto passa atrás de uma barra): rastreou")
        rs = pg.evaluate(f"(()=>{{const r={CL}.find(c=>c.id==='{vid}').selm.rastro;return {{achou:r.achou}}}})()")
        m = em(vid, 1.2); ok(abs(m["cx"] - centroB(1.2)[0] / W * 100) < 2 and abs(m["cy"] - centroB(1.2)[1] / H * 100) < 2, f"antes da barra: em cima do objeto (erro {abs(m['cy'] - centroB(1.2)[1] / H * 100):.2f}% ↕)")
        ok(0.3 < rs["achou"] < 0.9, f"OCLUSÃO: o rastreio NÃO inventa — diz que perdeu parte do take (achado em {round(rs['achou'] * 100)}%)")
        nota = pg.evaluate("Array.from(document.querySelectorAll('.ve-nota')).map(e=>e.textContent).join(' | ')"); ok("perdido em" in nota, "…e o painel mostra quanto foi perdido")
        def errB(t): m = em(vid, t); return math.hypot(m["cx"] - centroB(t)[0] / W * 100, (m["cy"] - centroB(t)[1] / H * 100) * H / W)
        ok(errB(4.6) < 3, f"depois da barra: RETOMA o objeto sozinho (erro {errB(4.6):.1f}% da largura em 4,6 s)")
        ok(errB(2.7) < 9, f"atrás da barra: a máscara continua no caminho, sem ficar presa na barra (erro {errB(2.7):.1f}% da largura em 2,7 s)")
        ok(not erros, f"sem erro de script ({erros[:2]})")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("FALHAS: %d" % len(falhas) if falhas else "TUDO CERTO")); raise SystemExit(1 if falhas else 0)
