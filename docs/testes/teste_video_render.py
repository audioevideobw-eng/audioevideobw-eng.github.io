#!/usr/bin/env python3
"""RENDER SEM TOCAR (01/12, dono: "no render ele fica tocando a mídia; tem como fazer o render sem a mídia tocar?"). Mesmo cenário do take PESADO
abaixo, mas pelo render quadro a quadro: confere no ARQUIVO as 4 cores na ordem, sem preto, duração e nº de quadros certos, SOM presente em cada take,
e que NENHUM vídeo tocou durante o render (play só mudo de aquecimento no iPhone — aqui zero).
--- texto do teste de origem: (01/12, dono mandou vídeos exportados no PC e no iPhone com 4 s de imagem e depois tela PRETA e muda). Simula take PESADO
(original 4K/HEVC): depois de cada play/pulo o vídeo passa 2,5 s sem quadro (readyState 1). Exporta 4 takes de 3 s (cor diferente cada) e confere
no ARQUIVO: nenhum trecho preto, as 4 cores aparecem na ordem e a duração é a da linha do tempo (a gravação PAUSA enquanto o take carrega).
Uso (na raiz): python3 docs/testes/teste_video_exportar_lento.py"""
import os, subprocess, base64, re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8893"))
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
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.route("**/*", rota); ctx.add_init_script(LENTO); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}; (()=>{const p0=HTMLMediaElement.prototype.play;window.__plays=0;HTMLMediaElement.prototype.play=function(){if(window.__contar)window.__plays++;return p0.call(this)}})()"); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{S}/k{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.wait_for_timeout(1500); tot = pg.evaluate("__video.total()")
    pg.evaluate("window.__lento=true; window.__contar=true; __video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
    # 03/12 (dono: "quando for executar o render, tudo para e só ele fica em execução"): TELA DE RENDER
    pg.wait_for_function("document.documentElement.classList.contains('ve-render')", timeout=15000)
    tr = pg.evaluate("""(()=>{const oc=document.getElementById('veOcup'),w=document.querySelector('.wrap')||document.querySelector('.bw-shell')||document.body.firstElementChild,cv=__video.cv();
      const al=getComputedStyle(oc).backgroundColor.match(/[\\d.]+/g).map(Number);return {pai:oc.parentNode===document.body,opaco:al.length<4||al[3]===1,vis:getComputedStyle(oc).visibility,
      fora:[...document.body.children].filter(e=>e!==oc&&!/^(VIDEO|AUDIO|SCRIPT|STYLE)$/.test(e.tagName)&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>e.id||e.className||e.tagName),
      cvVis:getComputedStyle(cv).visibility,tit:!!document.getElementById('veOcupTit'),toc:__video.tocando&&__video.tocando()&&!document.documentElement.classList.contains('ve-render')}})()""")
    ok(tr["pai"] and tr["opaco"] and tr["vis"] == "visible" and tr["tit"], f"tela de render: opaca, sozinha por cima de tudo, com o título ({tr})")
    ok(not tr["fora"] and tr["cvVis"] == "hidden", f"durante o render o editor inteiro deixa de ser pintado (visíveis: {tr['fora']}; prévia {tr['cvVis']})")
    pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=120000)
    pg.wait_for_timeout(300); ok(not pg.evaluate("document.documentElement.classList.contains('ve-render')") and pg.evaluate("document.getElementById('veOcup').hidden"), "acabou o render: o editor volta")
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    arq = f"{S}/saida." + ("mp4" if "mp4" in pg.evaluate("__veSaida.tipo") else "webm"); open(arq, "wb").write(base64.b64decode(b64))
    dur, pretos, seq = medir(arq)
    print(f"   linha do tempo {tot:.1f} s · arquivo {dur:.1f} s · pretos {pretos} · cores {seq}")
    ok(not pretos, f"nenhum trecho preto no arquivo ({pretos})")
    ok([c for c in seq if c != "?"] == CORES, f"os 4 takes aparecem na ordem ({seq})")
    ok(abs(dur - tot) < 1.2, f"a duração do arquivo é a da linha do tempo ({dur:.1f} × {tot:.1f} s) — a espera não entra no vídeo")
    r = pg.evaluate("window.__veRender||null"); print("   render:", r); print("   motor, por que recomeçou:", pg.evaluate("window.__veMotMot"))
    ok(r and r["quadros"] == round(tot * 30) and r["faltas"] == 0, f"render sem tocar: {r and r['quadros']} quadros, sem falta")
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
