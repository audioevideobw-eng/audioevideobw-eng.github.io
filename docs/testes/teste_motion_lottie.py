#!/usr/bin/env python3
"""ESTÚDIO DE MOTION → LOTTIE (08/12). Monta um motion com círculo (keyframe de posição), foto (data:), texto e um contador;
exporta e confere: o JSON tem as camadas certas e a ordem, o movimento foi "assado" quadro a quadro igual ao motor, o contador fica de fora
e é avisado, e o arquivo TOCA no lottie-web de verdade (cópia local em /tmp/lot) com o círculo na cor e no lugar certos.
Uso (na raiz): python3 docs/testes/teste_motion_lottie.py"""
import http.server, json, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8899; LOT = "/tmp/lot/node_modules/lottie-web/build/player/lottie.min.js"
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q}}}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = f"http://127.0.0.1:{PORTA}/"; FORA = []
def rota(r):
    u = r.request.url
    if "__lottie.js" in u: return r.fulfill(path=LOT, content_type="application/javascript")
    if "127.0.0.1" in u or u.startswith(("blob:", "data:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    if "/storage/v1/object/public/trends/" not in u: FORA.append(u)
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
MONTA = """() => { const M = window.BWMotion, E = window.BWMotionEditor, P = E.projeto(); P.itens.length = 0; P.dur = 4; P.fps = 30; P.fundo = {tipo: 'cor', cor1: '#101820', cor2: '#101820'};
  const c = M.novoItem('forma', P, 0); c.nome = 'Bola'; c.props.forma = 'circulo'; c.props.larg = 200; c.props.alt = 200; c.props.cor = '#FF3B30'; c.escala = 1; c.x = 200; c.y = 400; c.fim = 4; c.entrada = {efeito: 'nenhum', dur: .1}; c.saida = {efeito: 'nenhum', dur: .1}; c.loop = {efeito: 'nenhum'};
  c.keys = {x: [{t: 0, v: 200, e: 'linear'}, {t: 2, v: 800, e: 'linear'}]};
  const cv = document.createElement('canvas'); cv.width = 40; cv.height = 40; const x = cv.getContext('2d'); x.fillStyle = '#00C853'; x.fillRect(0, 0, 40, 40);
  const f = M.novoItem('foto', P, 1); f.nome = 'Foto'; f.props.src = cv.toDataURL('image/png'); f.props.larg = 300; f.props.alt = 300; f.props.raio = 0; f.escala = 1; f.x = 540; f.y = 1400; f.fim = 3; f.entrada = {efeito: 'nenhum', dur: .1}; f.saida = {efeito: 'nenhum', dur: .1};
  const t = M.novoItem('texto', P, 0); t.nome = 'Titulo'; t.props.texto = 'OLA *MUNDO*'; t.x = 540; t.y = 900; t.fim = 4; t.entrada = {efeito: 'aparecer', dur: .5};
  const n = M.novoItem('contador', P, 0); n.nome = 'Numero contando'; n.fim = 4;
  P.itens.push(c, f, t, n); return P.itens.length; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ==="); FORA.clear()
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500, accept_downloads=True); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; perg = []; pg.on("console", lambda m: print("   console:", m.text[:200]) if m.type == "error" else None); pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: (perg.append(d.message), d.accept()))
        pg.goto(BASE + "motion.html?layout=classico"); pg.wait_for_function("window.BWMotionEditor && window.BWMotionLottie", timeout=15000); pg.wait_for_timeout(600)
        ok(pg.evaluate(MONTA) == 4, "motion de teste: círculo, foto, texto e contador")
        ok(pg.locator("#moExpLottie").count() == 1, "botão ⬇ LOTTIE (.json) na folha de exportar")
        r = pg.evaluate("(()=>{const r=BWMotionLottie.exportar(BWMotionEditor.projeto());return {j:r.json,entrou:r.entrou,fora:r.fora}})()"); J = r["j"]
        ok(r["entrou"] == ["Bola", "Foto", "Titulo"] and r["fora"] == ["Numero contando"], f"entram forma, foto e texto; o contador fica de fora ({r['fora']})")
        nomes = [l["nm"] for l in J["layers"]]; ok(nomes == ["Titulo", "Foto", "Bola", "Fundo"] and J["w"] == 1080 and J["h"] == 1920 and J["fr"] == 30 and J["op"] == 120, f"camadas na ordem do Lottie (a de cima primeiro) + fundo: {nomes}")
        bola = [l for l in J["layers"] if l["nm"] == "Bola"][0]; kp = bola["ks"]["p"]
        em = lambda fr: [k["s"][0] for k in kp["k"] if k["t"] <= fr][-1]
        ok(kp["a"] == 1 and abs(em(0) - 200) < 1 and abs(em(30) - 500) < 2 and abs(em(60) - 800) < 1 and abs(em(100) - 800) < 1, f"o movimento do keyframe foi assado quadro a quadro: x = {em(0)} · {em(30)} · {em(60)}")
        ok(bola["ty"] == 4 and bola["shapes"][0]["it"][0]["ty"] == "el" and bola["shapes"][0]["it"][1]["c"]["k"][:3] == [1, 0.231, 0.188], "o círculo é forma do Lottie, na cor certa")
        foto = [l for l in J["layers"] if l["nm"] == "Foto"][0]; ok(foto["ty"] == 2 and foto["ip"] == 30 and foto["op"] == 90 and J["assets"][0]["p"].startswith("data:image/png") and J["assets"][0]["e"] == 1, "a foto vai embutida e só aparece no tempo dela (1 s a 3 s)")
        tit = [l for l in J["layers"] if l["nm"] == "Titulo"][0]; ok(tit["ty"] == 2 and tit["ks"]["o"]["a"] == 1 and any(a["id"] == tit["refId"] and a["p"].startswith("data:image/png") for a in J["assets"]), "o texto vai como imagem transparente (toca em qualquer player) e a entrada 'aparecer' vira opacidade animada")
        # toca no lottie-web de verdade
        pg.evaluate("window.__lot = JSON.stringify(BWMotionLottie.exportar(BWMotionEditor.projeto()).json)")
        cor = pg.evaluate("""async () => { await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/__lottie.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
          const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:270px;height:480px;z-index:99999;background:#fff'; document.body.appendChild(d);
          const a = lottie.loadAnimation({container: d, renderer: 'canvas', loop: false, autoplay: false, animationData: JSON.parse(window.__lot), rendererSettings: {clearCanvas: true}});
          await new Promise(r => { if (a.isLoaded) r(); else a.addEventListener('DOMLoaded', r); setTimeout(r, 3000); }); await new Promise(r => setTimeout(r, 300)); const px = (fr, x, y) => { a.goToAndStop(fr, true); const c = d.querySelector('canvas'); window.__dim = [c.width, c.height, a.isLoaded, a.currentFrame]; return [...c.getContext('2d').getImageData(Math.round(x * c.width / 1080), Math.round(y * c.height / 1920), 1, 1).data].slice(0, 3); };
          const tx = fr => { a.goToAndStop(fr, true); const c = d.querySelector('canvas'), g = c.getContext('2d').getImageData(0, Math.round(800 * c.height / 1920), c.width, Math.round(200 * c.height / 1920)).data; let n = 0; for (let i = 0; i < g.length; i += 4) if (g[i] > 200 && g[i + 1] > 200 && g[i + 2] > 200) n++; return n; };
          const r = [px(0, 200, 400), px(60, 800, 400), px(60, 200, 400), px(60, 540, 1400), px(10, 540, 1400), tx(0), tx(60)]; d.remove(); return r; }""")
        perto = lambda a, c: all(abs(a[i] - c[i]) < 14 for i in range(3))
        ok(perto(cor[0], [255, 59, 48]) and perto(cor[1], [255, 59, 48]) and perto(cor[2], [16, 24, 32]), f"no lottie-web (modo canvas) o círculo vermelho está em x=200 no começo e em x=800 aos 2 s ({cor[:3]})")
        ok(perto(cor[3], [0, 200, 83]) and perto(cor[4], [16, 24, 32]), f"a foto aparece aos 2 s e não aparece antes de 1 s ({cor[3:5]})")
        ok(cor[5] == 0 and cor[6] > 40, f"o título está invisível no quadro 0 (entrada) e desenhado em branco aos 2 s ({cor[5]} → {cor[6]} pixels)")
        pg.click("#moExportar"); pg.wait_for_timeout(300)
        with pg.expect_download() as dl: pg.click("#moExpLottie")
        arq = "/tmp/lot/saida%d.json" % largura; dl.value.save_as(arq); jj = json.load(open(arq))
        ok(dl.value.suggested_filename.endswith(".lottie.json") and len(jj["layers"]) == 4 and len(perg) == 1 and "Numero contando" in perg[0], "o botão avisa o que fica de fora e baixa o .lottie.json")
        ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2])); ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
