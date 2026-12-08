#!/usr/bin/env python3
"""LIMPAR A FALA (08/12): zumbido da rede 60 Hz, sibilância, equalizador de voz e tipo do som — medidos no ARQUIVO exportado.
Som de teste = 60 Hz forte + 1 kHz + 6,5 kHz.   Uso (na raiz): python3 docs/testes/teste_video_fala.py"""
import base64, http.server, os, re, socketserver, subprocess, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa: selo SRI fora só no servidor de teste (23/11)
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_fala"; PORTA = 8871
os.makedirs(TMP, exist_ok=True)
if not os.path.exists(f"{TMP}/zumbido.wav"):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "aevalsrc=0.1*sin(2*PI*60*t)+0.03*sin(2*PI*1000*t)+0.03*sin(2*PI*6500*t):s=48000:d=3", f"{TMP}/zumbido.wav"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc=size=320x568:rate=25:duration=3", "-f", "lavfi", "-i", "sine=frequency=660:duration=3",
                    "-c:v", "libvpx", "-b:v", "400k", "-c:a", "libvorbis", f"{TMP}/clipe.webm"], check=True)
    from PIL import Image; Image.new("RGB", (720, 1280), (40, 40, 60)).save(f"{TMP}/fundo.png")
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {}}}}}};"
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
    if "/storage/v1/object/public/trends/amostras/" not in u: FORA.append(u)   # fotos de AMOSTRA das prévias vivas (só leitura, regra 224)
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def nivel(arq, filtro):
    r = subprocess.run(["ffmpeg", "-i", arq, "-vn", "-af", filtro + ",volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"mean_volume: (-?[\d.]+)", r); return float(m.group(1)) if m else -99
def exportar(pg, nome):
    pg.click("#veExportar"); pg.wait_for_selector("#veJanExp", timeout=3000); pg.click('[data-exaba="prontos"]'); pg.click('[data-pronto="master"]'); pg.click("#veExIr"); pg.wait_for_selector("#veSaida:not([hidden])", timeout=40000)
    d = pg.evaluate("(async()=>{const b=window.__veSaida.blob;const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return [btoa(s),window.__veSaida.nome]})()")
    arq = f"{TMP}/{nome}." + d[1].split(".")[-1]; open(arq, "wb").write(base64.b64decode(d[0]))
    pg.evaluate("document.getElementById('veSaida').hidden=true"); return arq
SOM = "__video.P().clips.find(c=>c.tipo==='audio'&&c.trilha==='a1')"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        FORA.clear(); ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.set_input_files("#veArq", [f"{TMP}/fundo.png", f"{TMP}/zumbido.wav", f"{TMP}/clipe.webm"]); pg.wait_for_function("Object.keys(__video.MID).length === 3", timeout=15000); pg.wait_for_timeout(300)
        for n in ("fundo", "zumbido"):
            pg.evaluate("document.querySelector('#veLib [data-mid=\"' + Object.values(__video.MID).find(m => m.nome.indexOf('" + n + "')>=0).id + '\"]').click()"); pg.wait_for_timeout(250)
        pg.evaluate(f"(()=>{{const P=__video.P();P.clips.forEach(c=>{{c.ini=0;c.dur=1.6}});__video.sel({SOM}.id)}})()"); pg.wait_for_timeout(400)
        pg.wait_for_function("!!document.querySelector('#veFaixas .ve-clip .onda')", timeout=8000)
        if not pg.locator('#vePropCorpo [data-hum="60"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-som"]').click(); pg.wait_for_timeout(200)
        ok(pg.locator('#vePropCorpo [data-hum="60"]').is_visible() and pg.locator('#vePropCorpo [data-sib="2"]').is_visible() and pg.locator('#vePropCorpo [data-eqv="clara"]').is_visible() and pg.locator('#vePropCorpo [data-tsom="fala"]').is_visible(), "painel SOM mostra tipo do som, zumbido, sibilância e equalizador de voz")
        pg.locator('#vePropCorpo [data-tsom="fala"]').click(); pg.wait_for_timeout(250)
        ok(pg.evaluate(f"(()=>{{const c={SOM};return c.tsom==='fala'&&c.voz===1&&c.eq==='equil'&&c.sib===1}})()"), "🗣 FALA põe os ajustes no ponto de partida")
        pg.locator('#vePropCorpo [data-tsom="musica"]').click(); pg.wait_for_timeout(250)
        ok(pg.evaluate(f"(()=>{{const c={SOM};return c.tsom==='musica'&&!c.voz&&!c.eq&&!c.sib&&!c.ruido}})()"), "🎵 MÚSICA desliga a limpeza")
        pg.locator('#vePropCorpo [data-hum="60"]').click(); pg.wait_for_timeout(200); pg.locator('#vePropCorpo [data-sib="2"]').click(); pg.wait_for_timeout(200)
        ok(pg.evaluate(f"(()=>{{const c={SOM};return c.hum===60&&c.sib===2}})()"), "chips de zumbido e sibilância gravam no take")
        if largura > 500:
            B = lambda a: (nivel(a, "lowpass=f=90,lowpass=f=90"), nivel(a, "bandpass=f=1000:width_type=h:w=300"), nivel(a, "highpass=f=5000,highpass=f=5000"))
            pg.evaluate(f"(()=>{{const c={SOM};c.hum=0;c.sib=0;c.eq='';c.voz=0;c.ruido=0;c.tsom='';__video.sel(null)}})()"); pg.wait_for_timeout(300)
            z0, t0, s0 = B(exportar(pg, "cru"))
            pg.evaluate(f"(()=>{{const c={SOM};c.hum=60;__video.sel(null)}})()"); pg.wait_for_timeout(300)
            z1, t1, s1 = B(exportar(pg, "hum"))
            ok(z0 - z1 > 15 and abs(t1 - t0) < 2 and abs(s1 - s0) < 2, f"ZUMBIDO 60 Hz sai do ARQUIVO sem mexer no resto (60 Hz {z0:.1f} → {z1:.1f} dB; 1 kHz {t0:.1f} → {t1:.1f}; agudo {s0:.1f} → {s1:.1f})")
            pg.evaluate(f"(()=>{{const c={SOM};c.hum=60;c.sib=2;__video.sel(null)}})()"); pg.wait_for_timeout(300)
            z2, t2, s2 = B(exportar(pg, "sib"))   # dinâmica: age quando o sss domina (por isso com o zumbido já tirado)
            ok(s1 - s2 > 5 and abs(t2 - t1) < 2, f"SIBILÂNCIA forte abaixa só a faixa do sss (6,5 kHz {s0:.1f} → {s2:.1f} dB; 1 kHz {t0:.1f} → {t2:.1f})")
            pg.evaluate(f"(()=>{{const c={SOM};c.hum=0;c.sib=0;c.eq='tel';__video.sel(null)}})()"); pg.wait_for_timeout(300)
            z3, t3, s3 = B(exportar(pg, "tel"))
            ok(z0 - z3 > 15 and s0 - s3 > 10 and t3 > t0 - 3, f"EQ TELEFONE corta grave e agudo e mantém o meio (60 Hz {z0:.1f} → {z3:.1f}; agudo {s0:.1f} → {s3:.1f}; 1 kHz {t0:.1f} → {t3:.1f})")
            pg.evaluate(f"(()=>{{const c={SOM};c.eq='';c.rev=3;__video.sel(null)}})()"); pg.wait_for_timeout(300)
            z5, t5, s5 = B(exportar(pg, "rev")); ok(abs(t5 - t0) > 0.4 and t5 > -60, f"REVERBERAÇÃO muda o som do arquivo (1 kHz {t0:.1f} → {t5:.1f} dB)")
            pg.evaluate(f"(()=>{{const c={SOM};c.rev=0;__video.sel(null)}})()"); pg.wait_for_timeout(300)
            z4, t4, s4 = B(exportar(pg, "volta"))
            ok(abs(z4 - z0) < 1.5 and abs(s4 - s0) < 1.5, "tudo desligado = som igual ao original")
        ok(not erros, f"0 erros de JS {erros[:2]}"); ok(not FORA, f"nada saiu do aparelho {FORA[:2]}")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na largura")
        ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
