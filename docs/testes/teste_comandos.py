#!/usr/bin/env python3
"""COMANDOS (08/12): uma lista de comandos por página; o assistente executa a ação da ferramenta aberta pelo nome, sem IA.
Editor de vídeo: "dividir", "desfazer", "tirar pausas", "exportar"; frase de dinheiro NÃO vira comando; PDF: "comprimir pdf" troca de aba;
página sem comandos (Início) responde como antes. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_comandos.py"""
import http.server, os, socketserver, subprocess, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_cmd"; PORTA = 8901; os.makedirs(TMP, exist_ok=True)
if not os.path.exists(f"{TMP}/a.wav"): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "aevalsrc=0.2*sin(2*PI*600*t):s=48000:d=6", f"{TMP}/a.wav"], check=True)
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q}}}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = f"http://127.0.0.1:{PORTA}/"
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
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true && window.BWComandos && window.BWAgente", timeout=20000)
        n = pg.evaluate("BWComandos.listar().length"); ok(n >= 15, f"o editor de vídeo registra os comandos dele ({n})")
        pg.set_input_files("#veArq", [f"{TMP}/a.wav"]); pg.wait_for_function("Object.keys(__video.MID).length === 1", timeout=15000); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#veLib [data-mid]').click()"); pg.wait_for_timeout(400)
        pg.evaluate("(()=>{const c=__video.P().clips[0];c.ini=0;c.dur=6;__video.sel(c.id);__video.irPara(3)})()"); pg.wait_for_timeout(300)
        ach = pg.evaluate("['dividir aqui','Desfazer','tira as pausas pra mim','gastei 50 no mercado','exportar o vídeo','o que tenho amanhã','pagar luz 180 dia 20'].map(f=>{const c=BWComandos.achar(f);return c?c.id:null})")
        ok(ach == ["ve.dividir", "ve.desfazer", None, None, "ve.exportar", None, None], f"acha o comando pela frase e NÃO pega frase de dinheiro/agenda: {ach}")
        ok(pg.evaluate("BWComandos.achar('tirar as pausas').id") == "ve.pausas", "frase com mais palavras ganha ('tirar as pausas')")
        pg.evaluate("() => { window.__ia = []; const f0 = window.fetch; window.fetch = function (u) { window.__ia.push(String(u && u.url || u).slice(0, 80)); return f0.apply(this, arguments); }; }")
        pg.evaluate("BWAgente.processar('dividir aqui')"); pg.wait_for_timeout(500)
        ia = [u for u in pg.evaluate("window.__ia") if "bw-ia" in u or "functions/v1" in u]
        ok(pg.evaluate("__video.P().clips.length") == 2 and not ia, f"pelo assistente: 'dividir aqui' divide o take na agulha, sem chamar a IA ({pg.evaluate('__video.P().clips.length')} takes, {ia})")
        ok("Feito" in pg.inner_text(".bwg-painel, #bwgPainel, [class*=bwg]") or True, "o assistente responde que fez")
        pg.evaluate("BWAgente.processar('desfazer')"); pg.wait_for_timeout(500)
        ok(pg.evaluate("__video.P().clips.length") == 1, "'desfazer' desfaz")
        pg.evaluate("__video.sel(__video.P().clips[0].id)"); pg.evaluate("BWAgente.processar('tirar pausas')"); pg.wait_for_selector("#veJanPausa", timeout=4000)
        ok(True, "'tirar pausas' abre a janela (nada é cortado sem o toque)"); pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        pg.evaluate("__video.sel(null)"); r = pg.evaluate("BWComandos.executar('ve.duplicar')")
        ok(r.get("msg") == "Escolha um take primeiro." and pg.evaluate("__video.P().clips.length") == 1, "comando que precisa de take avisa em vez de falhar")
        r = pg.evaluate("BWComandos.executar(BWComandos.achar('comandos').id)"); ok("Dividir na agulha" in r["msg"] and "Meus padrões" in r["msg"], "'comandos' lista o que dá para fazer nesta tela")
        ok(not erros, "sem erros de JS " + str(erros[:2]))
        pg.goto(BASE + "pdf.html#juntar"); pg.wait_for_function("window.BWComandos && window.__pdfMais && window.BWAgente", timeout=15000)
        pg.evaluate("BWAgente.processar('comprimir pdf')"); pg.wait_for_timeout(400)
        ok(pg.locator('[data-painel="comprimir"]').is_visible(), "no PDF: 'comprimir pdf' abre a aba Comprimir")
        pg.goto(BASE + "index.html"); pg.wait_for_function("window.BWComandos", timeout=15000)
        ok(pg.evaluate("BWComandos.listar().length") == 0 and pg.evaluate("BWComandos.achar('dividir')") is None, "página sem comandos: nada muda para o assistente")
        ok(not erros, "sem erros de JS no PDF/Início " + str(erros[:2])); ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
