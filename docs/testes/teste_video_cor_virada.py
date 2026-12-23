#!/usr/bin/env python3
"""TAKE COM COR SAI DE CABEÇA PARA BAIXO (23/12/2026, dono no app Android: o take do iPhone virava e desvirava na linha do tempo e saía virado no arquivo;
o 🩺 da v139 dizia "posição conferida, em pé"). Causa: o motor entrega o quadro como ImageBitmap e o WebGL IGNORA o UNPACK_FLIP_Y nesse tipo de fonte;
com Cor, Cor avançada ou Chroma key ligados a imagem saía virada na vertical (com o <video>, no play, saía certa). Confere, no PC e no Android, cada
ferramenta: parado, tocando e no ARQUIVO. Uso (na raiz): python3 docs/testes/teste_video_cor_virada.py"""
import os, subprocess, base64
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8943"))
S = "/tmp/teste_cor_virada"; os.makedirs(S, exist_ok=True); F = f"{S}/take.mp4"
UA = "Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
if not os.path.exists(F):   # em cima vermelho, embaixo azul, faixa branca à esquerda no alto; gravado deitado com giro, como o iPhone
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=3", "-filter_complex", "color=c=red:size=432x480:rate=30:d=3[a];color=c=blue:size=432x480:rate=30:d=3[b];[b][a]hstack,drawbox=x=0:y=360:w=864:h=120:color=white:t=fill[v]",
        "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "15", "-c:a", "aac", "-shortest", S + "/t.mp4"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-display_rotation", "90", "-i", S + "/t.mp4", "-c", "copy", F], check=True)
FERR = {"sem cor": "", "cor": "c.grade={cont:20,nit:30,vinheta:15};", "cor avançada": "c.nos=BWCorNos.linha([['nit',{q:40}]]);", "chroma": "c.ck=true;c.ckCor='#00d000';c.ckInt=20;"}
LER = """()=>{const c=document.getElementById('veCv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const f=y=>{const k=(Math.round(c.height*y)*c.width+(c.width*0.7|0))*4;return d[k]>140&&d[k+2]<110?'V':d[k+2]>140&&d[k]<110?'A':'?'};return f(0.2)+f(0.8)}"""
def arq(a):
    d = subprocess.run(["ffmpeg", "-v", "error", "-ss", "1.5", "-i", a, "-frames:v", "1", "-vf", "scale=10:10", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    f = lambda y: (lambda k: "V" if d[k] > 140 and d[k + 2] < 110 else "A" if d[k + 2] > 140 and d[k] < 110 else "?")((y * 10 + 4) * 3); return f(2) + f(8)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for ap, op in [("PC", {"viewport": {"width": 1280, "height": 900}}), ("Android", {"viewport": {"width": 412, "height": 860}, "user_agent": UA, "has_touch": True, "is_mobile": True})]:
        for nome, js in FERR.items():
            ctx = b.new_context(service_workers="block", **op); ctx.route("**/*", rota); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}")
            pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); rt = f"{ap} · {nome}"
            pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(400); pg.evaluate("__video.P().fmt='9:16'")
            pg.set_input_files("#veArq", [F]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.tipo==='video'&&m.dur>0&&m.capa)", timeout=60000)
            liga = pg.evaluate("(()=>{__video.addClip(Object.values(__video.MID).find(m=>m.tipo==='video'));const c=__video.P().clips.find(x=>x.tipo==='video');" + js + "__video.tudo();return !!(!c.grade||BWCor.ativo(c.grade))&&(!c.nos||BWCorNos.ativo(c.nos))})()")
            pg.evaluate("__video.irPara(1)"); pg.wait_for_timeout(1500); parado = pg.evaluate(LER)
            pg.evaluate("__video.tocar&&__video.tocar()"); pg.wait_for_timeout(900); toc = pg.evaluate("__video.tocando()"); play = pg.evaluate(LER); pg.evaluate("__video.parar&&__video.parar()"); pg.wait_for_timeout(200)
            pg.evaluate("__video.exportar({fps:30, saida:[360,640], mime:'video/mp4'})"); pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=90000)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()"); open(S + "/saida.mp4", "wb").write(base64.b64decode(b64)); a = arq(S + "/saida.mp4")
            ok(liga and parado == "VA" and play == "VA" and a == "VA", f"{rt}: em pé parado ({parado}), tocando ({play}, andando {toc}) e no ARQUIVO ({a})"); ok(not er, f"{rt}: sem erro de JS {er[:2]}"); ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
raise SystemExit(1 if falhas else 0)
