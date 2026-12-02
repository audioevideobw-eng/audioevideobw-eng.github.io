#!/usr/bin/env python3
"""MOTOR FORA DA TELA dentro do EDITOR DE VÍDEO (01/12, dono: "aprenda com o Filmora como ele faz para não travar"). Google Chrome (tem H.264 no WebCodecs).
Confere: o motor abre os takes; PARADO e ARRASTANDO a imagem vem do motor (cor certa na tela logo depois do pulo, sem esperar o <video>);
o RENDER usa o motor em todos os quadros mesmo com os <video> "pesados" (2,5 s sem quadro a cada pulo) — arquivo com as 4 cores na ordem, sem preto,
com som — e sai muito mais rápido; com ?motor=0 tudo continua pelo caminho antigo.  Uso (na raiz): python3 docs/testes/teste_video_motor.py"""
import os, subprocess, base64, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8896"))
S = "/tmp/teste_vmotor"; os.makedirs(S, exist_ok=True)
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
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.route("**/*", rota); ctx.add_init_script(LENTO); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}; (()=>{const p0=HTMLMediaElement.prototype.play;window.__plays=0;HTMLMediaElement.prototype.play=function(){if(window.__contar)window.__plays++;return p0.call(this)}})()"); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{S}/k{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.wait_for_timeout(1500); tot = pg.evaluate("__video.total()")
    # --- parado e arrastando: a imagem vem do motor ---
    COR = """()=>{const c=document.getElementById('veCv');const d=c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data;const [r,g,b]=d;return r>150&&g<90&&b<90?'red':g>150&&r<90&&b<90?'lime':b>150&&g>150&&r<90?'cyan':r>150&&g>150&&b<90?'yellow':'?'}"""
    pg.evaluate("__video.irPara(0.5)"); pg.wait_for_function("Object.values(__video.MOT).filter(v=>v===2).length>=1", timeout=15000)
    ok(True, f"o motor abriu os takes pelo índice: {pg.evaluate('JSON.stringify(__video.MOT)')}")
    pg.evaluate("window.__lento=true")   # daqui em diante todo <video> fica 2,5 s sem quadro depois de cada pulo
    res = []
    for t, c in [(4.2, "lime"), (7.5, "cyan"), (1.0, "red"), (10.4, "yellow"), (5.9, "lime")]:
        pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(350); res.append((t, c, pg.evaluate(COR)))
    ok(all(x[1] == x[2] for x in res), f"PARADO: 0,35 s depois do pulo a tela já mostra o take certo, com o <video> ainda sem quadro ({res})")
    r = pg.evaluate("""async(COR)=>{const cor=eval(COR);const o=[];window.__veRaspa=true;for(let k=0;k<30;k++){const t=0.3+k*0.39;__video.irPara(t);await new Promise(r=>setTimeout(r,45));o.push([Math.floor(t/3),cor()])}window.__veRaspa=false;return o}""", COR)
    certos = sum(1 for x in r if x[1] == CORES[min(3, x[0])])
    ok(certos >= 26, f"ARRASTANDO (30 pontos, um a cada 45 ms): a cor certa na tela em {certos}/30")
    e = pg.evaluate("VEMotor.estat()"); print("   motor:", e); ok(e["erros"] == 0 and e["mb"] <= e["orcMb"] + 8, f"motor sem erro e dentro da memória ({e['mb']} de {e['orcMb']} MB)")
    pg.evaluate("window.__lento=true; window.__contar=true; __video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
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
    ok(r and r.get("motor", 0) >= r["quadros"] and not r.get("motorFalhou"), f"o render veio do motor: {r and r.get('motor')} quadros, {r and r.get('motorFalhou')} falhas, {r and round(r['seg'],1)} s (com <video> pesado levaria minutos)")
    ok(r and r["seg"] < 40, f"render rápido: {r and round(r['seg'],1)} s para {tot:.0f} s de vídeo")
    ok(pg.evaluate("window.__plays") == 0, f"nenhuma mídia tocou durante o render ({pg.evaluate('window.__plays')} plays)")
    ok("mp4" in pg.evaluate("__veSaida.tipo"), "saiu MP4")
    vols = []
    for k in range(4):
        v = subprocess.run(["ffmpeg", "-ss", str(k * 3 + 0.5), "-t", "2", "-i", arq, "-af", "volumedetect", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
        m = re.search(r"mean_volume: (-?[\d.]+)", v); vols.append(float(m.group(1)) if m else -99)
    print("   volume por take:", vols); ok(all(v > -40 for v in vols), f"som presente nos 4 takes ({vols})")
    nf = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout.strip()
    ok(nf == str(round(tot * 30)), f"arquivo com {nf} quadros (esperado {round(tot*30)})")
    ok(not er, f"sem erro de JS {er[:2]}")
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
