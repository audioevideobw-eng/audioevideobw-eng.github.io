#!/usr/bin/env python3
"""RENDER NO IPHONE — QUADRO QUE AINDA NÃO CHEGOU AO CANVAS (01/12, 2º relatório do dono: vídeo com 1,27 s de preto no começo, imagem repetida e 1 quadro
preto na emenda). Imita o Safari: o vídeo diz "pronto" mas o drawImage não pinta nada por 900 ms depois de abrir e 70 ms depois de cada pulo; e há uma
folga de 0,02 s entre dois takes. Confere no ARQUIVO: nenhum quadro preto, cores na ordem, nº de quadros certo.
Uso (na raiz): python3 docs/testes/teste_video_render_cego.py"""
import os, subprocess, base64, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8897"))
S = "/tmp/teste_render_cego"; os.makedirs(S, exist_ok=True)
CORES = ["red", "lime", "cyan", "yellow"]
for i, c in enumerate(CORES):
    f = f"{S}/k{i}.mp4"
    if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c={c}:size=640x360:rate=30:d=1.5", "-f", "lavfi", "-i", f"sine=frequency={300+i*150}:duration=1.5",
        "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", "-shortest", f], check=True)
CEGO = """(()=>{const P=HTMLMediaElement.prototype,dCT=Object.getOwnPropertyDescriptor(P,'currentTime'),dSrc=Object.getOwnPropertyDescriptor(P,'src');
 /* imita o Safari do iPhone: o vídeo diz "pronto" mas o canvas ainda não recebe o quadro — 900 ms depois de abrir o arquivo e 70 ms depois de cada pulo */
 Object.defineProperty(P,'src',{configurable:true,get(){return dSrc.get.call(this)},set(v){this.__cego=performance.now()+900;dSrc.set.call(this,v)}});
 Object.defineProperty(P,'currentTime',{configurable:true,get(){return dCT.get.call(this)},set(v){if(window.__cegoOn&&this instanceof HTMLVideoElement)this.__cego=Math.max(this.__cego||0,performance.now()+70);dCT.set.call(this,v)}});
 const d0=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(el){if(window.__cegoOn&&el instanceof HTMLVideoElement&&performance.now()<(el.__cego||0)){window.__cegos=(window.__cegos||0)+1;return}return d0.apply(this,arguments)};
 const r0=HTMLVideoElement.prototype.requestVideoFrameCallback;if(r0)HTMLVideoElement.prototype.requestVideoFrameCallback=function(cb){const el=this;return r0.call(this,function(a,m){const f=()=>{if(window.__cegoOn&&performance.now()<(el.__cego||0))setTimeout(f,10);else cb(a,m)};f()})};})()"""
def medir(arq):
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout.strip() or 0)
    bd = subprocess.run(["ffmpeg", "-i", arq, "-vf", "blackdetect=d=0.02:pix_th=0.08", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    pretos = re.findall(r"black_duration:([\d.]+)", bd)
    seq = []
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-vf", "fps=4,scale=8:8", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    for k in range(0, len(out), 192):
        r, g, b = out[k + 99], out[k + 100], out[k + 101]
        c = "red" if r > 150 and g < 90 and b < 90 else "lime" if g > 150 and r < 90 and b < 90 else "cyan" if b > 150 and g > 150 and r < 90 else "yellow" if r > 150 and g > 150 and b < 90 else "?"
        if not seq or seq[-1] != c: seq.append(c)
    return dur, pretos, seq
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.route("**/*", rota); ctx.add_init_script(CEGO); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}; (()=>{const p0=HTMLMediaElement.prototype.play;window.__plays=0;HTMLMediaElement.prototype.play=function(){if(window.__contar)window.__plays++;return p0.call(this)}})()"); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{S}/k{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.evaluate("(()=>{const c=__video.P().clips.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini);c[2].ini+=0.02;c[3].ini+=0.02;__video.tudo&&__video.tudo()})()")   # folga de 0,02 s entre o 2º e o 3º take (como no projeto do dono)
    pg.wait_for_timeout(1500); tot = pg.evaluate("__video.total()")
    pg.evaluate("window.__cegoOn=true; window.__contar=true; __video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
    pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=120000)
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    arq = f"{S}/saida." + ("mp4" if "mp4" in pg.evaluate("__veSaida.tipo") else "webm"); open(arq, "wb").write(base64.b64decode(b64))
    dur, pretos, seq = medir(arq)
    print(f"   linha do tempo {tot:.1f} s · arquivo {dur:.1f} s · pretos {pretos} · cores {seq}")
    ok(not pretos, f"nenhum trecho preto no arquivo ({pretos})")
    ok([c for c in seq if c != "?"] == CORES, f"os 4 takes aparecem na ordem ({seq})")
    ok(abs(dur - tot) < 1.2, f"a duração do arquivo é a da linha do tempo ({dur:.1f} × {tot:.1f} s) — a espera não entra no vídeo")
    r = pg.evaluate("window.__veRender||null"); print("   render:", r)
    ok(r and r["quadros"] == round(tot * 30) and r["faltas"] == 0, f"render sem tocar: {r and r['quadros']} quadros, sem falta")
    ok(pg.evaluate("window.__plays") == 0, f"nenhuma mídia tocou durante o render ({pg.evaluate('window.__plays')} plays)")
    ok("mp4" in pg.evaluate("__veSaida.tipo"), "saiu MP4")
    vols = []
    for k in range(4):
        v = subprocess.run(["ffmpeg", "-ss", str(k * 1.5 + 0.3), "-t", "0.9", "-i", arq, "-af", "volumedetect", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
        m = re.search(r"mean_volume: (-?[\d.]+)", v); vols.append(float(m.group(1)) if m else -99)
    print("   volume por take:", vols); ok(all(v > -40 for v in vols), f"som presente nos 4 takes ({vols})")
    nf = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout.strip()
    ok(nf == str(round(tot * 30)), f"arquivo com {nf} quadros (esperado {round(tot*30)})")
    ok(not er, f"sem erro de JS {er[:2]}")
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
