#!/usr/bin/env python3
"""Teste da MÁSCARA (22/12: objeto que nasce pronto, move/estica/gira, borda suave, formas, modos, ◆ keyframes, mão livre) e da PINÇA na prévia do EDITOR DE VÍDEO (22/11, pedido do dono). Base copiada do teste do LAYOUT DE APP do EDITOR DE VÍDEO (22/11, pedido do dono com prints do CapCut do celular) — com TOQUE de verdade (CDP).
Confere: no celular a tela vira app (topo fino, prévia grande, ▶ no meio, linha do tempo com a agulha parada no meio, faixa de ferramentas
que rola para o lado); nada estoura; tocar num take troca a faixa para as ferramentas DELE (vídeo, texto, som); cada ferramenta abre uma
FOLHA só com aquele ajuste e o ajuste vale; ✓ fecha; tocar no vazio volta às ferramentas do projeto; Áudio/Texto abrem submenu com ‹ voltar;
MÍDIA abre a biblioteca e um toque põe o take; FORMATO troca o formato; rolar a linha do tempo anda no vídeo e tocar faz ela andar sozinha;
segurar o dedo no take abre as opções; EXPORTAR chama a exportação; desfazer; no PC (1280) continua o layout antigo e ?layout=app liga o novo.
Uso (na raiz): python3 docs/testes/teste_video_app.py"""
import http.server, os, socketserver, subprocess, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa: selo SRI fora só no servidor de teste (23/11)
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_video_app"; PORTA = 8874
os.makedirs(TMP, exist_ok=True)
for nome, cor in (("azul", "0x1e3cdc"), ("verde", "0x18b43c")):
    if not os.path.exists(f"{TMP}/{nome}.webm"):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c={cor}:size=360x640:rate=25:duration=6", "-f", "lavfi", "-i", "sine=f=440:d=6",
                        "-c:v", "libvpx", "-b:v", "300k", "-c:a", "libvorbis", "-shortest", f"{TMP}/{nome}.webm"], check=True)
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {}}}}}};"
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
        pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(500)
        pg.set_input_files("#veArq", [f"{TMP}/azul.webm"]); pg.wait_for_function("Object.keys(__video.MID).length>=1", timeout=15000); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('#veLib [data-mid]').click()"); pg.wait_for_timeout(600)
        vid = pg.evaluate(f"{CL}.find(c=>c.tipo==='video').id")
        pg.evaluate("__video.addTexto({t:0})"); pg.wait_for_timeout(300)
        pg.evaluate(f"(()=>{{const t={CL}.find(c=>c.tipo==='texto');t.txt='MMMM';t.tam=30;t.cor='#ffffff';t.fundo='#ffffff';t.y=0;t.dur=5;t.ini=0;__video.sel('{vid}');__video.irPara(1)}})()"); pg.wait_for_timeout(1200)
        c0 = pg.evaluate(PX + "(0.5,0.5)"); ok(c0[0] > 200 and c0[2] > 200, f"sem máscara: o texto branco cobre o meio do vídeo ({c0})")
        SM = f"{CL}.find(c=>c.id==='{vid}').selm"
        r = pg.evaluate("(()=>{const r=document.getElementById('veCv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        def arrasta(x0, y0, x1, y1, passos=10):
            if toque:
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y0}]})
                for k in range(1, passos + 1): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 + (x1 - x0) * k / passos, "y": y0 + (y1 - y0) * k / passos}]}); pg.wait_for_timeout(16)
                cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            else:
                pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x1, y1, steps=passos); pg.mouse.up()
            pg.wait_for_timeout(450)
        # 1) PROJETO ANTIGO (pts em fração do take, modo frente) abre igual
        pg.evaluate(f"(()=>{{{CL}.find(c=>c.id==='{vid}').selm={{forma:'ret',pts:[[.3,.35],[.7,.65]],modo:'frente'}};__video.desenhar()}})()"); pg.wait_for_timeout(300)
        c1 = pg.evaluate(PX + "(0.5,0.5)"); sm = pg.evaluate(SM)
        ok(c1[2] > 150 and c1[0] < 80, f"projeto antigo: OBJETO NA FRENTE continua valendo ({c1})"); ok(abs(sm.get("cx", 0) - 50) < 1 and abs(sm.get("w", 0) - 40) < 1 and "pts" not in sm, f"…e a máscara antiga vira objeto (centro {sm.get('cx')}, largura {sm.get('w')})")
        pg.evaluate(f"(()=>{{delete {CL}.find(c=>c.id==='{vid}').selm;const t={CL}.find(c=>c.tipo==='texto');t.off=true;__video.tudo&&__video.tudo()}})()")
        # 2) ESCOLHER A FORMA: nasce pronta no meio, mostrando só a área
        pg.evaluate("document.querySelector('[data-smforma=\"elipse\"]').click()"); pg.wait_for_timeout(600); sm = pg.evaluate(SM)
        ok(sm and sm.get("forma") == "elipse" and sm.get("modo") == "so" and sm.get("cx") == 50, f"CÍRCULO nasce pronto no meio, modo 'só a área' ({sm})")
        c2 = pg.evaluate(PX + "(0.06,0.06)"); c3 = pg.evaluate(PX + "(0.5,0.52)"); ok(max(c2) < 30 and c3[2] > 150, f"fora some ({c2}), dentro fica o vídeo ({c3})")
        g = pg.evaluate("__video.masc()"); ok(bool(g and g.get("giro") and g.get("e")) and pg.evaluate("!document.getElementById('veSelOk').hidden"), "ajuste ligado: bolinhas, alça de giro e botão ✓ MÁSCARA PRONTA")
        pg.screenshot(path=f"{TMP}/masc-{vp[0]}-1.png")
        # 3) TOQUE CURTO não apaga (bug antigo)
        if toque: pg.touchscreen.tap(g["centro"][0], g["centro"][1])
        else: pg.mouse.click(g["centro"][0], g["centro"][1])
        pg.wait_for_timeout(300); ok(pg.evaluate(SM + ".cx") == 50 and pg.evaluate(SM + ".forma") == "elipse", "toque curto na prévia NÃO apaga a máscara")
        # 4) MOVER, ESTICAR e GIRAR na prévia
        arrasta(g["centro"][0], g["centro"][1], g["centro"][0] + r[2] * 0.1, g["centro"][1] - r[3] * 0.1); sm = pg.evaluate(SM)
        ok(abs(sm["cx"] - 60) < 4 and abs(sm["cy"] - 40) < 4, f"arrastar MOVE a máscara (centro {sm['cx']}, {sm['cy']})")
        w0, h0 = sm["w"], sm["h"]; g = pg.evaluate("__video.masc()"); arrasta(g["e"][0], g["e"][1], g["e"][0] - r[2] * 0.1, g["e"][1]); sm = pg.evaluate(SM)
        ok(sm["w"] < w0 - 12 and abs(sm["h"] - h0) < 1, f"bolinha do lado mexe só na LARGURA ({w0} → {sm['w']}, altura {sm['h']})")
        g = pg.evaluate("__video.masc()"); arrasta(g["s"][0], g["s"][1], g["s"][0], g["s"][1] + r[3] * 0.08); sm2 = pg.evaluate(SM); ok(sm2["h"] > h0 + 8 and abs(sm2["w"] - sm["w"]) < 1, f"bolinha de baixo mexe só na ALTURA ({h0} → {sm2['h']})")
        g = pg.evaluate("__video.masc()"); esp = 90 if g["giro"][1] < g["centro"][1] else -90; arrasta(g["giro"][0], g["giro"][1], g["centro"][0] + 80, g["centro"][1]); rot = pg.evaluate(SM + ".rot"); ok(abs(rot - esp) < 6, f"alça de GIRO gira a máscara ({rot}°, esperado {esp}°)")
        if toque:
            wa = pg.evaluate(SM + ".w"); e0 = pg.evaluate(f"{CL}.find(c=>c.id==='{vid}').esc||100"); g = pg.evaluate("__video.masc()"); mx, my = g["centro"]
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": mx - 20, "y": my, "id": 1}]}); cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": mx - 20, "y": my, "id": 1}, {"x": mx + 20, "y": my, "id": 2}]})
            for k in range(1, 9): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": mx - 20 - 3 * k, "y": my, "id": 1}, {"x": mx + 20 + 3 * k, "y": my, "id": 2}]}); pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(400)
            ok(pg.evaluate(SM + ".w") > wa * 1.5 and pg.evaluate(f"{CL}.find(c=>c.id==='{vid}').esc||100") == e0, f"PINÇA com a máscara em ajuste estica a MÁSCARA ({wa} → {pg.evaluate(SM + '.w')}), não o take")
        # 5) BORDA SUAVE de verdade: degradê entre dentro e fora (e também no aparelho sem desfoque de tela)
        pg.evaluate(f"(()=>{{Object.assign({SM},{{forma:'ret',cx:50,cy:50,w:50,h:40,rot:0,raio:0,borda:0}});__video.desenhar()}})()")
        LINHA = """(()=>{const c=document.getElementById('veCv');__video.desenhar();const y=Math.round(c.height*.5),d=c.getContext('2d').getImageData(0,y,c.width,1).data;const v=new Set();for(let x=0;x<c.width/2;x+=2){const b=d[x*4+2];if(b>25&&b<195)v.add(b>>3)}return v.size})()"""
        duro = pg.evaluate(LINHA); pg.evaluate(SM + ".borda=70"); suave = pg.evaluate(LINHA); ok(duro <= 2 and suave >= 8, f"BORDA SUAVE faz degradê (sem borda {duro} tons, com borda {suave})")
        pg.evaluate("window.__veSemFiltro=true"); sem = pg.evaluate(LINHA); pg.evaluate("window.__veSemFiltro=false"); ok(sem >= 5, f"…e também no aparelho sem desfoque na tela ({sem} tons)")
        cb = pg.evaluate(PX + "(0.5,0.02)"); ok(max(cb) < 30, f"a borda suave não vaza na beirada do take ({cb})")
        # 6) FORMAS e MODOS
        pg.evaluate(SM + ".borda=0")
        for forma, dentro, fora in (("linha", (0.5, 0.25), (0.5, 0.75)), ("espelho", (0.1, 0.5), (0.5, 0.1)), ("estrela", (0.5, 0.5), (0.27, 0.32)), ("coracao", (0.5, 0.52), (0.5, 0.31)), ("tri", (0.5, 0.6), (0.3, 0.35)), ("losango", (0.5, 0.5), (0.28, 0.33))):
            pg.evaluate(f"document.querySelector('[data-smforma=\"{forma}\"]').click()"); pg.wait_for_timeout(350)
            if forma == "coracao": gm = pg.evaluate("__video.masc()"); fora = ((gm["centro"][0] - r[0]) / r[2], (gm["centro"][1] + (gm["n"][1] - gm["centro"][1]) * 0.72 - r[1]) / r[3])   # no "vão" de cima do coração
            a1 = pg.evaluate(PX + f"({dentro[0]},{dentro[1]})"); a2 = pg.evaluate(PX + f"({fora[0]},{fora[1]})")
            ok(a1[2] > 150 and max(a2) < 40, f"forma {forma.upper()}: dentro {a1}, fora {a2}")
        pg.evaluate("document.querySelector('[data-smforma=\"ret\"]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('[data-smmodo=\"esconder\"]').click()"); pg.wait_for_timeout(300); c4 = pg.evaluate(PX + "(0.5,0.5)"); c5 = pg.evaluate(PX + "(0.06,0.06)"); ok(max(c4) < 30 and c5[2] > 150, f"ESCONDER A ÁREA: dentro some ({c4}), fora fica ({c5})")
        pg.evaluate("document.querySelector('[data-sminv]').click()"); pg.wait_for_timeout(300); c6 = pg.evaluate(PX + "(0.5,0.5)"); ok(c6[2] > 150, f"INVERTER troca a área ({c6})"); pg.evaluate("document.querySelector('[data-sminv]').click()"); pg.wait_for_timeout(200)
        pg.evaluate("document.querySelector('[data-smmodo=\"desfocar\"]').click()"); pg.wait_for_timeout(300); c7 = pg.evaluate(PX + "(0.5,0.5)"); c8 = pg.evaluate(PX + "(0.06,0.06)"); ok(c7[2] > 150 and c8[2] > 150, f"DESFOCAR A ÁREA mantém o take inteiro ({c7}, {c8})")
        pg.evaluate("document.querySelector('[data-smmodo=\"so\"]').click()"); pg.wait_for_timeout(300)
        # 6b) MEIA TELA pronta (em cima, embaixo, esquerda, direita) e com BORDA SUAVE
        for lado, dentro, fora in (("0", (0.5, 0.2), (0.5, 0.8)), ("180", (0.5, 0.8), (0.5, 0.2)), ("-90", (0.2, 0.5), (0.8, 0.5)), ("90", (0.8, 0.5), (0.2, 0.5))):
            pg.evaluate(f"document.querySelector('[data-smmeia=\"{lado}\"]').click()"); pg.wait_for_timeout(350); a1 = pg.evaluate(PX + f"({dentro[0]},{dentro[1]})"); a2 = pg.evaluate(PX + f"({fora[0]},{fora[1]})")
            ok(a1[2] > 150 and max(a2) < 40 and pg.evaluate(SM + ".forma") == "linha", f"MEIA TELA {lado}°: lado escolhido {a1}, outro lado {a2}")
        pg.evaluate("document.querySelector('[data-smmeia=\"-90\"]').click()"); pg.wait_for_timeout(300); pg.evaluate("(()=>{const i=document.querySelector('[data-p=\"sm:borda\"]');i.value=70;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(300)
        MEIO = """(()=>{const c=document.getElementById('veCv');__video.desenhar();const y=Math.round(c.height*.8),d=c.getContext('2d').getImageData(0,y,c.width,1).data;const v=new Set();for(let x=0;x<c.width;x+=2){const b=d[x*4+2];if(b>25&&b<195)v.add(b>>3)}return v.size})()"""
        tons = pg.evaluate(MEIO); be = pg.evaluate(PX + "(0.02,0.8)"); bd = pg.evaluate(PX + "(0.98,0.8)"); ok(tons >= 8 and be[2] > 200 and max(bd) < 12, f"meia tela ESQUERDA com borda suave: passagem gradual no meio ({tons} tons), beirada esquerda cheia {be}, direita vazia {bd}")
        pg.evaluate("(()=>{const i=document.querySelector('[data-p=\"sm:borda\"]');i.value=0;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.evaluate("document.querySelector('[data-smforma=\"ret\"]').click()"); pg.wait_for_timeout(300); pg.evaluate(f"Object.assign({SM},{{cx:50,cy:50,w:50,h:40,rot:0}})")
        # 7) ◆ KEYFRAMES da máscara: anda de um lado ao outro
        pg.evaluate(f"(()=>{{Object.assign({SM},{{cx:20,w:30,h:30}});__video.irPara(0)}})()"); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('[data-kf=\"m:cx\"]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("__video.irPara(4)"); pg.wait_for_timeout(400); pg.evaluate("(()=>{const i=document.querySelector('[data-p=\"sm:cx\"]');i.value=80;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(300)
        kf = pg.evaluate(f"{CL}.find(c=>c.id==='{vid}').kf"); ok(bool(kf and len(kf.get("m:cx", [])) == 2), f"◆ na máscara: dois pontos de posição ({kf and kf.get('m:cx')})")
        pg.evaluate("__video.irPara(0)"); pg.wait_for_timeout(400); k0 = (pg.evaluate(PX + "(0.2,0.5)"), pg.evaluate(PX + "(0.8,0.5)")); pg.evaluate("__video.irPara(4)"); pg.wait_for_timeout(400); k4 = (pg.evaluate(PX + "(0.2,0.5)"), pg.evaluate(PX + "(0.8,0.5)"))
        ok(k0[0][2] > 150 and max(k0[1]) < 40 and max(k4[0]) < 40 and k4[1][2] > 150, f"a máscara ANDA com o tempo (0 s: {k0}; 4 s: {k4})")
        pg.evaluate("__video.irPara(2)"); pg.wait_for_timeout(400); km = pg.evaluate(PX + "(0.5,0.5)"); ok(km[2] > 150, f"…e no meio do caminho está no meio ({km})")
        # 8) ✓ MÁSCARA PRONTA sai do ajuste e as alças somem
        pg.evaluate("document.getElementById('veSelOk').click()"); pg.wait_for_timeout(400); ok(pg.evaluate("__video.masc()") is None and pg.evaluate("document.getElementById('veSelOk').hidden"), "✓ MÁSCARA PRONTA sai do ajuste")
        ok(pg.evaluate(SM + ".forma") == "ret" and pg.evaluate(PX + "(0.5,0.5)")[2] > 150, "…e a máscara continua valendo")
        # 9) MÃO LIVRE: contornar com o dedo; toque curto depois não apaga
        pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{vid}');delete c.kf;__video.irPara(1)}})()"); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('[data-smforma=\"livre\"]').click()"); pg.wait_for_timeout(500)
        import math
        pts = [(r[0] + r[2] * (0.5 + 0.25 * math.cos(a / 24 * 2 * math.pi)), r[1] + r[3] * (0.5 + 0.2 * math.sin(a / 24 * 2 * math.pi))) for a in range(25)]
        if toque:
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": pts[0][0], "y": pts[0][1]}]})
            for q in pts[1:]: cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": q[0], "y": q[1]}]}); pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        else:
            pg.mouse.move(*pts[0]); pg.mouse.down()
            for q in pts[1:]: pg.mouse.move(*q, steps=2)
            pg.mouse.up()
        pg.wait_for_timeout(600); sm = pg.evaluate(SM); l1 = pg.evaluate(PX + "(0.5,0.5)"); l2 = pg.evaluate(PX + "(0.06,0.06)")
        ok(sm.get("forma") == "livre" and len(sm.get("pts", [])) > 8 and l1[2] > 150 and max(l2) < 40, f"MÃO LIVRE: {len(sm.get('pts', []))} pontos, dentro {l1}, fora {l2}")
        if toque: pg.touchscreen.tap(r[0] + r[2] * 0.5, r[1] + r[3] * 0.5)
        else: pg.mouse.click(r[0] + r[2] * 0.5, r[1] + r[3] * 0.5)
        pg.wait_for_timeout(300); ok(len(pg.evaluate(SM).get("pts", [])) > 8, "toque curto depois NÃO apaga o contorno"); pg.screenshot(path=f"{TMP}/masc-{vp[0]}-2.png")
        pg.evaluate("document.getElementById('veSelOk').click()"); pg.wait_for_timeout(300)
        if toque:
            # pinça com dois dedos na prévia: só o take muda de tamanho, a página não amplia
            e0 = pg.evaluate(f"{CL}.find(c=>c.id==='{vid}').esc||100"); cxm, cym = r[0] + r[2] / 2, r[1] + r[3] / 2
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": cxm - 30, "y": cym, "id": 1}, {"x": cxm + 30, "y": cym, "id": 2}]})
            for k in range(1, 11): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": cxm - 30 - 6 * k, "y": cym, "id": 1}, {"x": cxm + 30 + 6 * k, "y": cym, "id": 2}]}); pg.wait_for_timeout(16)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(500)
            e1 = pg.evaluate(f"{CL}.find(c=>c.id==='{vid}').esc||100"); esc = pg.evaluate("visualViewport.scale")
            ok(e1 > e0 * 1.5, f"PINÇA na prévia estica o take ({e0} → {e1}%)"); ok(abs(esc - 1) < 0.01, f"…e a página NÃO amplia (escala {esc})")
            ok(pg.evaluate("!!document.querySelector('#vaFaixa')") , "app montado")
        ok(not erros, "sem erro de JavaScript" + (": " + "; ".join(erros[:3]) if erros else ""))
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
raise SystemExit(1 if falhas else 0)
