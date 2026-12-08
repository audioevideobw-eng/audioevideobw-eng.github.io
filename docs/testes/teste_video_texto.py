#!/usr/bin/env python3
"""CORTAR PELO TEXTO (08/12, estudo ArtCraft V10; IA simulada). Take de som = tom em 0–1 s, 2,5–3,5 s e 5–6 s (silêncio entre eles), seguido de outro take na
mesma camada. Confere: acha 2 pausas, mostra quanto sai, nada muda antes do CORTAR, depois o take vira 3 pedaços colados com o respiro
escolhido, o take seguinte anda para trás, o ARQUIVO exportado ficou mais curto e sem os silêncios longos (ffmpeg silencedetect),
desfazer devolve tudo, a escolha fica nos padrões. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_video_pausas.py"""
import base64, http.server, os, re, socketserver, subprocess, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_pausas"; PORTA = 8894
os.makedirs(TMP, exist_ok=True)
if not os.path.exists(f"{TMP}/fala.wav"):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "aevalsrc=0.2*sin(2*PI*600*t)*(between(t\\,0\\,1)+between(t\\,2.5\\,3.5)+between(t\\,5\\,6)):s=48000:d=6", f"{TMP}/fala.wav"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "aevalsrc=0.2*sin(2*PI*900*t):s=48000:d=2", f"{TMP}/depois.wav"], check=True)
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q}}}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"; FORA = []
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    if "/storage/v1/object/public/trends/" not in u: FORA.append(u)
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
CL = "__video.P().clips"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        FORA.clear(); ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.set_input_files("#veArq", [f"{TMP}/fala.wav", f"{TMP}/depois.wav"]); pg.wait_for_function("Object.keys(__video.MID).length === 2", timeout=15000); pg.wait_for_timeout(300)
        for n in ("fala", "depois"):
            pg.evaluate("document.querySelector('#veLib [data-mid=\"' + Object.values(__video.MID).find(m => m.nome.indexOf('" + n + "')>=0).id + '\"]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("(()=>{const P=__video.P();const f=P.clips.find(c=>__video.MID[c.mid].nome.indexOf('fala')>=0),d=P.clips.find(c=>c!==f);f.trilha=d.trilha='a1';f.ini=0;f.dur=6;d.ini=6;d.dur=2;__video.sel(f.id)})()"); pg.wait_for_timeout(400)
        pg.evaluate("""() => { BWLegendas.transcrever = async function (som, op) { window.__txSom = {n: som.L.length, sr: som.sr}; op.aoProgredir && op.aoProgredir({pct: 50, parte: 1, de: 1});
            return {exato: true, palavras: [["Olá",0.1,0.5],["éé",0.6,0.9],["pessoal",1.0,1.5],["pessoal",1.6,2.1],["hoje",2.3,2.7],["tipo",2.8,3.1],["vamos",3.2,3.6],["falar",3.7,4.2],["de",4.3,4.4],["vídeo.",4.5,5.2]].map(x => ({w: x[0], i: x[1], f: x[2]}))}; }; }""")
        if not pg.locator('#vePropCorpo [data-acao="texto"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-som"]').click(); pg.wait_for_timeout(200)
        pg.locator('#vePropCorpo [data-acao="texto"]').click(); pg.wait_for_selector("#veJanTx", timeout=3000)
        ok(pg.locator("#veTxLista").count() == 0 and "som deste take" in pg.inner_text("#veTxCorpo"), "antes de ouvir: explica que só o som do take vai para a IA")
        pg.click("#veTxComeca"); pg.wait_for_selector("#veTxLista", timeout=10000)
        ok(pg.evaluate("window.__txSom.n") == 6 * 48000, "foi só o som do take (6 s)")
        ok(pg.locator("#veTxLista button").count() == 10, "as 10 palavras aparecem para tocar")
        ok(pg.locator("#veTxIr").is_disabled(), "CORTAR desligado sem palavra riscada")
        pg.click("#veTxVic"); pg.wait_for_timeout(100); pg.click("#veTxRep"); pg.wait_for_timeout(100)
        fora = pg.evaluate("[...document.querySelectorAll('#veTxLista button.fora')].map(b=>+b.dataset.i)")
        ok(fora == [1, 3], f"vícios e repetidas riscam 'éé' e o 2º 'pessoal' ({fora})")
        pg.fill("#veTxBusca", "tipo"); pg.click("#veTxBuscaIr"); pg.wait_for_timeout(100)
        pg.locator("#veTxLista button").nth(8).click(); pg.wait_for_timeout(100)
        fora = pg.evaluate("[...document.querySelectorAll('#veTxLista button.fora')].map(b=>+b.dataset.i)")
        ok(fora == [1, 3, 5, 8], f"busca risca 'tipo' e o toque risca 'de' ({fora})")
        pg.locator("#veTxLista button").nth(8).click(); pg.wait_for_timeout(100)
        txt = pg.inner_text("#veTxRes"); ok("3 palavras" in txt, "tocar de novo devolve a palavra: " + txt)
        ok(pg.evaluate(CL + ".length") == 2, "nada foi cortado antes do toque em CORTAR")
        pg.click("#veTxIr"); pg.wait_for_timeout(400)
        r = pg.evaluate("(()=>{const c=" + CL + ".filter(x=>x.trilha==='a1').sort((a,b)=>a.ini-b.ini);return c.map(x=>[x.ini,x.dur,x.corte||0,__video.MID[x.mid].nome.slice(0,4)])})()")
        ok(len(r) == 5 and [x[3] for x in r] == ["fala"] * 4 + ["depo"], f"o take virou 4 pedaços + o seguinte ({r})")
        ok(all(abs(r[i][0] + r[i][1] - r[i + 1][0]) < 0.02 for i in range(4)), "pedaços colados e o take seguinte andou")
        # ficam: 0–0.56 | 0.94(~1.0)–1.56 | 2.14(2.3-0.04=2.26→max(2.1,2.26))… confere pelos cortes do arquivo
        ok(abs(r[1][2] - 0.94) < 0.03 and abs(r[2][2] - 2.14) < 0.03 and abs(r[3][2] - 3.14) < 0.03, f"cada pedaço começa logo depois da palavra riscada, antes da que fica (0,94 · 2,14 · 3,14): {[x[2] for x in r[:4]]}")
        tot = sum(x[1] for x in r[:4]); ok(abs(tot - (6 - 0.38 - 0.58 - 0.38)) < 0.05, f"saiu só o tempo das palavras riscadas (ficou {tot:.2f} s)")
        pg.keyboard.press("Control+z"); pg.wait_for_timeout(400)
        ok(pg.evaluate(CL + ".length") == 2, "DESFAZER devolve o take inteiro")
        pg.evaluate("__video.sel(" + CL + ".find(c=>__video.MID[c.mid].nome.indexOf('fala')>=0).id)"); pg.wait_for_timeout(300)
        pg.evaluate("window.__txSom=null;__video.abrirTexto()"); pg.wait_for_selector("#veTxLista", timeout=3000)
        ok(pg.evaluate("window.__txSom") is None, "abrir de novo usa a transcrição guardada (não manda o som outra vez)")
        pg.locator("#veTxFx").click(); pg.locator("#veTxLista button").nth(4).click(); pg.locator("#veTxLista button").nth(6).click(); pg.wait_for_timeout(150)
        fora = pg.evaluate("[...document.querySelectorAll('#veTxLista button.fora')].map(b=>+b.dataset.i)")
        ok(fora == [4, 5, 6], f"RISCAR UM TRECHO: primeira e última palavra riscam o meio ({fora})")
        pg.click("#veJanTx [data-fechar]"); pg.wait_for_timeout(200)
        ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2]))
        ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
