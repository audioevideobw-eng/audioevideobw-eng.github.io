#!/usr/bin/env python3
"""ABAIXAR NA FALA + VOLUME PADRÃO NO EXPORT + MEUS PADRÕES (08/12, estudo ArtCraft V9/V10).
Música = tom de 440 Hz por 6 s; fala = tom de 1 kHz só de 2 a 4 s, em outra camada. Confere: o trecho de fala é achado (≈ 2–4 s), a música
desce para o volume escolhido e volta, o ARQUIVO exportado tem a música mais baixa só na fala (ffmpeg), a medição LUFS bate com a norma
(seno 1 kHz estéreo de amplitude 0,1 = −20 LUFS), a normalização chega em −14 e o limitador segura o pico em −1 dBFS, MEUS PADRÕES guarda
e vale para o próximo take. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_video_duck.py"""
import base64, http.server, os, re, socketserver, subprocess, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_duck"; PORTA = 8891
os.makedirs(TMP, exist_ok=True)
if not os.path.exists(f"{TMP}/fala.wav"):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "aevalsrc=0.2*sin(2*PI*440*t):s=48000:d=6", f"{TMP}/musica.wav"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "aevalsrc=0.2*sin(2*PI*1000*t)*between(t\\,2\\,4):s=48000:d=6", f"{TMP}/fala.wav"], check=True)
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
def nivel(arq, ss, t, filtro):
    r = subprocess.run(["ffmpeg", "-ss", str(ss), "-t", str(t), "-i", arq, "-vn", "-af", filtro + ",volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"mean_volume: (-?[\d.]+)", r); return float(m.group(1)) if m else -99
MUS = "__video.P().clips.find(c=>__video.MID[c.mid].nome.indexOf('musica')>=0)"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        FORA.clear(); ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.set_input_files("#veArq", [f"{TMP}/musica.wav", f"{TMP}/fala.wav"]); pg.wait_for_function("Object.keys(__video.MID).length === 2", timeout=15000); pg.wait_for_timeout(300)
        for n in ("musica", "fala"):
            pg.evaluate("document.querySelector('#veLib [data-mid=\"' + Object.values(__video.MID).find(m => m.nome.indexOf('" + n + "')>=0).id + '\"]').click()"); pg.wait_for_timeout(300)
        pg.evaluate(f"(()=>{{const P=__video.P();P.clips.forEach(c=>{{c.ini=0;c.dur=6;c.trilha=__video.MID[c.mid].nome.indexOf('musica')>=0?'a1':'a2'}});__video.sel({MUS}.id)}})()"); pg.wait_for_timeout(400)
        if not pg.locator('#vePropCorpo [data-acao="duck"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-som"]').click(); pg.wait_for_timeout(200)
        pg.locator('#vePropCorpo [data-acao="duck"]').click()
        pg.wait_for_function(f"__video.duckRegs({MUS}).length === 1", timeout=10000)
        rg = pg.evaluate(f"__video.duckRegs({MUS})[0]")
        ok(abs(rg[0] - 2) < 0.08 and abs(rg[1] - 4) < 0.08, f"achou a fala onde ela está (2–4 s): {rg[0]:.2f}–{rg[1]:.2f}")
        g = pg.evaluate(f"[0.5,1.85,3,4.25,5.5].map(t=>__video.duckG({MUS},t))")
        ok(abs(g[0] - 1) < 1e-6 and abs(g[4] - 1) < 1e-6 and abs(g[2] - 0.25) < 0.005 and 0.25 < g[1] < 1 and 0.25 < g[3] < 1, f"a música desce para 25% na fala, com rampa antes e depois ({[round(x,2) for x in g]})")
        ok(pg.locator("#veDuckCv").is_visible() and "1 trecho" in pg.inner_text("#veDuckN"), "o painel explica: desenho da fala e do volume + '1 trecho de fala'")
        pg.locator('#vePropCorpo [data-duckpct="45"]').click(); pg.wait_for_timeout(200)
        ok(abs(pg.evaluate(f"__video.duckG({MUS},3)") - 0.45) < 0.005, "chip MÚSICA PRESENTE = 45%")
        pg.evaluate("(()=>{const e=document.querySelector('#vePropCorpo [data-p=\"duckPct\"]');e.value=25;e.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(200)
        ok(abs(pg.evaluate(f"__video.duckG({MUS},3)") - 0.25) < 0.005 and "25%" in pg.inner_text('#vePropCorpo [data-p="duckPct"] + output'), "barra do volume da música na fala: 25%")
        # arquivo exportado (WAV), sem a normalização do export para medir só a descida
        pg.click("#veExportar"); pg.wait_for_selector("#veJanExp", timeout=3000); pg.click('[data-exaba="audio"]'); pg.click('[data-audio="wav"]'); pg.click("#veExIr"); pg.wait_for_selector("#veSaida:not([hidden])", timeout=40000)
        d = pg.evaluate("(async()=>{const b=window.__veSaida.blob;const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)})()")
        arq = f"{TMP}/saida{largura}.wav"; open(arq, "wb").write(base64.b64decode(d)); pg.evaluate("document.getElementById('veSaida').hidden=true")
        f440 = "highpass=f=300,lowpass=f=520,lowpass=f=520,lowpass=f=520,lowpass=f=520"; fora = nivel(arq, 0.3, 1.0, f440); dentro = nivel(arq, 2.6, 1.0, f440); depois = nivel(arq, 5.0, 0.8, f440)
        ok(abs((dentro - fora) + 12.04) < 1.2 and abs(depois - fora) < 0.6, f"no ARQUIVO a música fica 12 dB mais baixa só na fala (fora {fora}, na fala {dentro}, depois {depois})")
        # LUFS pela norma + normalizar + limitador
        r = pg.evaluate("""(()=>{const sr=48000,N=sr*4,L=new Float32Array(N),R=new Float32Array(N);for(let i=0;i<N;i++){L[i]=R[i]=0.1*Math.sin(2*Math.PI*1000*i/sr)}
          const a=__video.lufs(L,R,sr);const s={L,R};const z=__video.normalizarSaida(s,-14);const d=__video.lufs(L,R,sr);
          const N2=sr*4,L2=new Float32Array(N2);for(let i=0;i<N2;i++){L2[i]=(i>sr&&i<sr+2400?0.6:0.1)*Math.sin(2*Math.PI*500*i/sr)}const s2={L:L2,R:L2};const z2=__video.normalizarSaida(s2,-14);let pk=0;for(let i=0;i<N2;i++)pk=Math.max(pk,Math.abs(L2[i]));
          return [a,d,z.ganho,pk,z2.limitou]})()""")
        ok(abs(r[0] + 20) < 0.3, f"medição LUFS bate com a norma: seno 1 kHz estéreo 0,1 = {r[0]:.2f} LUFS (esperado −20)")
        ok(abs(r[1] + 14) < 0.3 and abs(r[2] - 6) < 0.3, f"normalizado para −14 LUFS: {r[1]:.2f} (ganho {r[2]:.1f} dB)")
        ok(r[3] <= 0.8913 + 0.002 and r[4] > 0, f"limitador: o pico não passa de −1 dBFS (pico {r[3]:.4f})")
        # MEUS PADRÕES
        pg.locator('#vePropCorpo [data-acao="padroes"]').click(); pg.wait_for_selector("#veJanPad", timeout=3000)
        pg.locator('#vePdNiv [data-v="12"]').click(); pg.locator('#vePdTr [data-v="suave"]').click(); pg.locator('#vePdLufs [data-v="-16"]').click(); pg.wait_for_timeout(150)
        pad = pg.evaluate("JSON.parse(localStorage.getItem('ui_ve_padroes'))")
        ok(pad["pct"] == 12 and pad["tr"] == "suave" and pad["lufs"] == -16, "MEUS PADRÕES guarda no aparelho (12%, suave, −16 LUFS)")
        pg.locator("#veJanPad .ve-bt.pri[data-fechar]").click(); pg.wait_for_timeout(200)
        pg.locator('#vePropCorpo [data-acao="duck"]').click(); pg.wait_for_timeout(200); pg.locator('#vePropCorpo [data-acao="duck"]').click(); pg.wait_for_timeout(300)
        ok(pg.evaluate(f"{MUS}.duck.pct") == 12 and pg.evaluate(f"{MUS}.duck.tr") == "suave", "ligar de novo já vem com o MEU PADRÃO (12%, suave)")
        pg.reload(); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(500)
        ok(pg.evaluate(f"!!{MUS}.duck && __video.padroes().pct === 12"), "recarregar mantém o take e os padrões")
        ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2]))
        pg.evaluate("localStorage.removeItem('ui_ve_padroes')"); ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
