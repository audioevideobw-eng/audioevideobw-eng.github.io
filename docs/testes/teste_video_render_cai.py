#!/usr/bin/env python3
"""RENDER QUE RETOMA (03/12, print do dono no iPhone: "O render parou: VideoEncoder is not configured"). O codificador de vídeo do aparelho é DERRUBADO
de propósito duas vezes no meio do render (fechado por fora, como o iPhone faz quando tira a peça de vídeo do app): o render tem de retomar sozinho
e o ARQUIVO sair inteiro — 4 cores na ordem, sem preto, duração e nº de quadros certos — com a queda anotada no registro do render.
Sem o conserto: o render para com "VideoEncoder is not configured"/"closed codec".
Uso (na raiz): python3 docs/testes/teste_video_render_cai.py"""
import os, subprocess, base64, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8897"))
S = "/tmp/teste_render"; os.makedirs(S, exist_ok=True)
CORES = ["red", "lime", "cyan", "yellow"]
for i, c in enumerate(CORES):
    f = f"{S}/k{i}.mp4"
    if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c={c}:size=640x360:rate=30:d=3", "-f", "lavfi", "-i", f"sine=frequency={300+i*150}:duration=3",
        "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", "-shortest", f], check=True)
LENTO = """(()=>{const P=HTMLMediaElement.prototype,dRS=Object.getOwnPropertyDescriptor(P,'readyState'),dCT=Object.getOwnPropertyDescriptor(P,'currentTime'),play0=P.play;
 const fria=el=>{el.__ate=performance.now()+2500};
 Object.defineProperty(P,'readyState',{configurable:true,get(){if(window.__lento&&this instanceof HTMLVideoElement&&performance.now()<(this.__ate||0))return 1;return dRS.get.call(this)}});
 Object.defineProperty(P,'currentTime',{configurable:true,get(){return dCT.get.call(this)},set(v){if(window.__lento&&this instanceof HTMLVideoElement&&Math.abs(v-dCT.get.call(this))>0.5)fria(this);dCT.set.call(this,v)}});
 P.play=function(){if(window.__lento&&this instanceof HTMLVideoElement&&this.paused&&!this.__jaFoi){this.__jaFoi=1;fria(this)}return play0.call(this)};})()"""
def medir(arq):
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout.strip() or 0)
    bd = subprocess.run(["ffmpeg", "-i", arq, "-vf", "blackdetect=d=0.15:pix_th=0.08", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    pretos = re.findall(r"black_duration:([\d.]+)", bd)
    seq = []
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-vf", "fps=4,scale=8:8", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    for k in range(0, len(out), 192):
        r, g, b = out[k + 99], out[k + 100], out[k + 101]
        c = "red" if r > 150 and g < 90 and b < 90 else "lime" if g > 150 and r < 90 and b < 90 else "cyan" if b > 150 and g > 150 and r < 90 else "yellow" if r > 150 and g > 150 and b < 90 else "?"
        if not seq or seq[-1] != c: seq.append(c)
    return dur, pretos, seq
DERRUBA = """(()=>{const E=window.VideoEncoder;if(!E)return;const enc0=E.prototype.encode;window.__encN=0;window.__quedas=0;
 E.prototype.encode=function(f,o){if(window.__derruba){window.__encN++;if(window.__encN===100||window.__encN===260){window.__quedas++;try{this.close()}catch(e){}}}return enc0.call(this,f,o)};})()"""
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.route("**/*", rota); ctx.add_init_script(DERRUBA); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar');localStorage.setItem('ui_render_enc','1')}catch(e){}")
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{S}/k{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.wait_for_timeout(1500); tot = pg.evaluate("__video.total()")
    pg.evaluate("window.__derruba=true; __video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
    pg.wait_for_function("(window.__veSaida && window.__veSaida.bytes > 0) || (window.__veEnc||[]).some(x=>/PAROU/.test(x))", timeout=180000)
    reg = pg.evaluate("(window.__veEnc||[]).filter(x=>/caiu|PAROU|pronto/.test(x))"); print("   registro:", reg)
    ok(pg.evaluate("window.__quedas") == 2, f"o codificador foi derrubado 2 vezes ({pg.evaluate('window.__quedas')})")
    ok(pg.evaluate("!!(window.__veSaida && window.__veSaida.bytes > 0)"), "o render RETOMOU e terminou (antes parava com 'VideoEncoder is not configured')")
    ok(sum(1 for x in reg if "caiu" in x) == 2, "cada queda ficou anotada no registro do render (🩺)")
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    arq = f"{S}/saida_cai.mp4"; open(arq, "wb").write(base64.b64decode(b64))
    dur, pretos, seq = medir(arq)
    nq = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout.strip()
    print(f"   linha do tempo {tot:.1f} s · arquivo {dur:.1f} s · quadros {nq} · pretos {pretos} · cores {seq}")
    ok(not pretos, f"nenhum trecho preto ({pretos})")
    ok([c for c in seq if c != "?"] == CORES, f"os 4 takes na ordem ({seq})")
    ok(abs(dur - tot) < 0.3 and abs(int(nq or 0) - round(tot * 30)) <= 1, f"duração e nº de quadros certos ({dur:.2f} s · {nq} quadros de {round(tot*30)})")
    ok(not erros, f"sem erro de JS ({erros[:2]})")
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
