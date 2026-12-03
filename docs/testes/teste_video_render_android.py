#!/usr/bin/env python3
"""RENDER NO ANDROID COM CÓPIA DO TAKE PESADO (03/12, regra 319: mesmo padrão do iPhone, adequado ao aparelho). Relatório real do Android: 33,6 s de vídeo
em 105 s, 74 s esperando quadro dos .MOV HEVC sem proxy. Agora o EXPORTAR no Android prepara a cópia H.264 só do take PESADO (HEVC, > Full HD, > 12 Mbps
ou que já tem proxy) e o leve segue pelo original. Confere: (1) só takes leves = nenhuma cópia, render normal; (2) dois takes marcados HEVC = só eles
ganham cópia, o arquivo sai com as 4 cores na ordem, sem preto, quadros certos.
Uso (na raiz): python3 docs/testes/teste_video_render_android.py"""
import os, subprocess, base64, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8899"))
S = "/tmp/teste_render_android"; os.makedirs(S, exist_ok=True)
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
# 02/12 23h (2º relatório do iPhone, v73: takes "sem proxy", render parado): o Safari do iPhone NÃO avisa loadeddata/canplay de um <video> criado só para ler
# antes de um play, e pode não avisar os quadros (requestVideoFrameCallback) — aqui os dois são imitados. Sem o conserto a cópia desistia em 30 s por take.
IOSQ = """(()=>{const P=HTMLMediaElement.prototype,ae=EventTarget.prototype.addEventListener,play1=P.play,mudos={loadeddata:1,canplay:1,canplaythrough:1};
 P.play=function(){this.__tocou=1;return play1.call(this)};
 EventTarget.prototype.addEventListener=function(n,f,o){if(this instanceof HTMLVideoElement&&mudos[n]&&typeof f==='function'){const el=this;return ae.call(this,n,function(ev){if(window.__iosq&&!el.__tocou)return;return f.call(this,ev)},o)}return ae.call(this,n,f,o)};
 ['onloadeddata','oncanplay'].forEach(k=>{const d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,k)||Object.getOwnPropertyDescriptor(P,k);if(!d)return;Object.defineProperty(HTMLVideoElement.prototype,k,{configurable:true,get(){return this['__'+k]||null},set(f){this['__'+k]=f;const el=this;d.set.call(this,f?function(ev){if(window.__iosq&&!el.__tocou)return;return f.call(this,ev)}:null)}})});
 const rv=HTMLVideoElement.prototype.requestVideoFrameCallback;HTMLVideoElement.prototype.requestVideoFrameCallback=function(f){if(window.__semVfc&&!this.isConnected===false&&this.style.opacity==='0.01')return 0;return rv.call(this,f)};})()"""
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
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block", user_agent="Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36")
    ctx.route("**/*", rota); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}"); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    dl = []; pg.on("dialog", lambda d: (dl.append(d.message), d.accept()))
    pg.goto(BASE + "video.html?novo=1&layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{S}/k{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.wait_for_timeout(1500); tot = pg.evaluate("__video.total()")
    def exporta():
        pg.evaluate("window.__veSaida=null; window.__veRender=null; __video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
        pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=240000)
        b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
        arq = f"{S}/saida." + ("mp4" if "mp4" in pg.evaluate("__veSaida.tipo") else "webm"); open(arq, "wb").write(base64.b64decode(b64)); return medir(arq)
    # 1) só takes leves: nenhuma cópia
    dur, pretos, seq = exporta(); r = pg.evaluate("window.__veRender||null"); print("   leves:", dur, pretos, seq, r)
    ok(pg.evaluate("window.__veRenderCopia === false"), "Android com takes leves: sem preparo de cópia")
    ok(pg.evaluate(f"{ids}.every(k=>!__video.PX[k])"), "…nenhum proxy foi criado à toa")
    ok(not pretos and [c for c in seq if c != "?"] == CORES, f"…arquivo com as 4 cores na ordem, sem preto ({seq} {pretos})")
    # 2) dois takes pesados (HEVC): só eles ganham a cópia
    pg.evaluate(f"__video.MID['{ids[1]}'].codec='hevc'; __video.MID['{ids[3]}'].codec='hevc'")
    dur, pretos, seq = exporta(); r = pg.evaluate("window.__veRender||null"); print("   pesados:", dur, pretos, seq, r)
    ok(pg.evaluate("window.__veRenderCopia === true"), "Android com take pesado: o render usa a cópia H.264")
    ok(pg.evaluate(f"!!(__video.PX['{ids[1]}']&&__video.PX['{ids[1]}'].blob) && !!(__video.PX['{ids[3]}']&&__video.PX['{ids[3]}'].blob)"), "…os 2 takes pesados ganharam a cópia")
    ok(pg.evaluate(f"!__video.PX['{ids[0]}'] && !__video.PX['{ids[2]}']"), "…os 2 leves seguem pelo original (sem cópia)")
    ok(not pretos, f"nenhum trecho preto ({pretos})")
    ok([c for c in seq if c != "?"] == CORES, f"as 4 cores na ordem ({seq})")
    ok(abs(dur - tot) < 1.2, f"duração certa ({dur:.1f} × {tot:.1f} s)")
    ok(r and r["quadros"] == round(tot * 30) and r["faltas"] == 0, f"{r and r['quadros']} quadros, sem falta")
    ok(not dl, f"nenhuma pergunta de caminho lento ({dl[:1]})")
    ok(not er, f"sem erro de JS ({er[:2]})")
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
