#!/usr/bin/env python3
"""TIRAR PAUSAS (08/12, estudo ArtCraft V11). Take de som = tom em 0–1 s, 2,5–3,5 s e 5–6 s (silêncio entre eles), seguido de outro take na
mesma camada. Confere: acha 2 pausas, mostra quanto sai, nada muda antes do CORTAR, depois o take vira 3 pedaços colados com o respiro
escolhido, o take seguinte anda para trás, o ARQUIVO exportado ficou mais curto e sem os silêncios longos (ffmpeg silencedetect),
desfazer devolve tudo, a escolha fica nos padrões. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_video_pausas.py"""
import base64, http.server, os, re, socketserver, subprocess, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_pausas"; PORTA = 8893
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
        if not pg.locator('#vePropCorpo [data-acao="pausas"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-som"]').click(); pg.wait_for_timeout(200)
        pg.locator('#vePropCorpo [data-acao="pausas"]').click(); pg.wait_for_selector("#veJanPausa", timeout=3000)
        pg.wait_for_function("document.getElementById('vePsTxt').textContent.indexOf('Achei')>=0", timeout=10000)
        txt = pg.inner_text("#vePsTxt")
        ok("2 pausas" in txt and "2,4 s" in txt, f"achou as 2 pausas e diz quanto sai: {txt}")
        ok(pg.evaluate(CL + ".length") == 2, "nada foi cortado antes do toque em CORTAR")
        pg.click('#vePsFol [data-v="0.08"]'); pg.wait_for_timeout(150)
        ok("2,7 s" in pg.inner_text("#vePsTxt"), "respiro curto: sai mais (" + pg.inner_text("#vePsTxt") + ")")
        pg.click('#vePsFol [data-v="0.15"]'); pg.wait_for_timeout(100); pg.click("#vePsIr"); pg.wait_for_timeout(400)
        r = pg.evaluate("(()=>{const c=" + CL + ".filter(x=>x.trilha==='a1').sort((a,b)=>a.ini-b.ini);return c.map(x=>[x.ini,x.dur,x.corte||0,__video.MID[x.mid].nome.slice(0,4)])})()")
        ok(len(r) == 4 and [x[3] for x in r] == ["fala", "fala", "fala", "depo"], f"o take virou 3 pedaços + o take seguinte ({r})")
        colado = all(abs(r[i][0] + r[i][1] - r[i + 1][0]) < 0.02 for i in range(3))
        ok(colado and abs(r[3][0] - 3.6) < 0.1, f"pedaços colados e o take seguinte andou para trás (começa em {r[3][0]})")
        ok(abs(r[1][2] - 2.35) < 0.05 and abs(r[2][2] - 4.85) < 0.05, "cada pedaço começa um respiro antes da fala (2,35 s e 4,85 s do arquivo)")
        pg.click("#veExportar"); pg.wait_for_selector("#veJanExp", timeout=3000); pg.click('[data-exaba="audio"]'); pg.click('[data-audio="wav"]'); pg.click("#veExIr"); pg.wait_for_selector("#veSaida:not([hidden])", timeout=40000)
        d = pg.evaluate("(async()=>{const b=window.__veSaida.blob;const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)})()")
        arq = f"{TMP}/saida{largura}.wav"; open(arq, "wb").write(base64.b64decode(d)); pg.evaluate("document.getElementById('veSaida').hidden=true")
        e = subprocess.run(["ffmpeg", "-i", arq, "-af", "silencedetect=noise=-40dB:d=0.5", "-f", "null", "-"], capture_output=True, text=True).stderr
        dur = re.search(r"Duration: (\d+):(\d+):([\d.]+)", e); seg = int(dur.group(2)) * 60 + float(dur.group(3))
        ok(abs(seg - 5.6) < 0.15 and "silence_start" not in e, f"o ARQUIVO ficou com {seg:.2f} s (era 8) e sem silêncio de mais de 0,5 s")
        pg.keyboard.press("Control+z"); pg.wait_for_timeout(400)
        ok(pg.evaluate(CL + ".length") == 2 and abs(pg.evaluate(CL + ".find(c=>__video.MID[c.mid].nome.indexOf('depois')>=0).ini") - 6) < 0.02, "DESFAZER devolve o take inteiro e o seguinte no lugar")
        ok(pg.evaluate("JSON.parse(localStorage.getItem('ui_ve_padroes')).pausaFolga") == 0.15, "a escolha fica nos MEUS PADRÕES")
        ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2]))
        pg.evaluate("localStorage.removeItem('ui_ve_padroes')"); ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
