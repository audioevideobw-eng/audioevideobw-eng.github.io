#!/usr/bin/env python3
"""Feedback de usuário (13/12/2026): "na hora de salvar o vídeo ele veio de cabeça para baixo e os elementos que inseri (três camadas) não foram salvos".
1) GIRO: takes verticais com giro 90/270/180 saem em pé na prévia e no ARQUIVO; com o motor simulando o defeito do aparelho (quadro virado 180°),
   a conferência com o original acha o giro e o arquivo continua em pé (sem falso alarme nos takes certos).
2) ELEMENTOS: objeto realista (foto carregada da internet, que demora) entra no ARQUIVO — o vídeo espera as fotos (sem isso saía sem o objeto).
Google Chrome. Uso (na raiz): python3 docs/testes/teste_video_giro.py"""
import os, subprocess, base64, json, time
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8902"))
S = "/tmp/teste_vgiro"; os.makedirs(S, exist_ok=True)
def ff(*a): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)
if not os.path.exists(f"{S}/rot180.mp4"):
    ff("-f", "lavfi", "-i", "color=red:s=360x320:d=3:r=30", "-f", "lavfi", "-i", "color=blue:s=360x320:d=3:r=30", "-filter_complex", "[0][1]vstack,format=yuv420p[p]", "-map", "[p]", "-c:v", "libx264", "-preset", "veryfast", "-g", "30", f"{S}/port.mp4")
    for R, T in ((90, "transpose=1"), (270, "transpose=2"), (180, "hflip,vflip")):
        ff("-i", f"{S}/port.mp4", "-vf", T, "-c:v", "libx264", "-preset", "veryfast", "-g", "30", f"{S}/raw{R}.mp4")
        ff("-display_rotation:v:0", str(R), "-i", f"{S}/raw{R}.mp4", "-c", "copy", f"{S}/rot{R}.mp4")
    ff("-f", "lavfi", "-i", "color=gray:s=360x640:r=30:d=6", "-f", "lavfi", "-i", "sine=d=6", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", f"{S}/cinza.mp4")
BUG = """(()=>{const vira=q=>{if(!q||!q.el||q.__v)return q;const c=document.createElement('canvas');c.width=q.w;c.height=q.h;const g=c.getContext('2d');g.translate(q.w,q.h);g.rotate(Math.PI);g.drawImage(q.el,0,0);return Object.assign({},q,{el:c,__v:1})};
 const t=setInterval(()=>{if(window.VEMotor&&!VEMotor.__b){VEMotor.__b=1;const q0=VEMotor.quadro,e0=VEMotor.exato;VEMotor.quadro=function(){return vira(q0.apply(this,arguments))};VEMotor.exato=function(){return e0.apply(this,arguments).then(vira)};clearInterval(t)}},5)})()"""
TOPO = """(y)=>{const c=document.getElementById('veCv');const d=c.getContext('2d').getImageData(c.width>>1,Math.round(c.height*y),1,1).data;return d[0]>150&&d[2]<90?'R':d[2]>150&&d[0]<90?'B':'?'}"""
def baixar(pg, arq):
    pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=150000)
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    open(arq, "wb").write(base64.b64decode(b64))
def quadro(arq, t, w=36, h=64):
    return subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", arq, "-frames:v", "1", "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
def novo(b, defeito=False, rota_extra=None):
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota)
    if rota_extra: ctx.route(*rota_extra)
    ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}")
    if defeito: ctx.add_init_script(BUG)
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600); pg.evaluate("__video.P().fmt='9:16'")
    return ctx, pg, er
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for defeito in (False, True):
        print(f"\n=== takes verticais (90/270/180){' · motor com defeito simulado' if defeito else ''} ===")
        ctx, pg, er = novo(b, defeito)
        pg.set_input_files("#veArq", [f"{S}/rot{r}.mp4" for r in (90, 270, 180)])
        pg.wait_for_function("Object.values(__video.MID).filter(m=>/^rot/.test(m.nome)&&m.dur>0).length>=3", timeout=90000)
        ordem = {"rot90.mp4": 0, "rot270.mp4": 1, "rot180.mp4": 2}
        for n, mid in sorted(pg.evaluate("Object.values(__video.MID).filter(m=>/^rot/.test(m.nome)).map(m=>[m.nome,m.id])"), key=lambda x: ordem[x[0]]): pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
        pg.wait_for_timeout(1500); pv = []
        for t in (1.5, 4.5, 7.5): pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(1200); pv.append(pg.evaluate(TOPO, 0.15) + pg.evaluate(TOPO, 0.85))
        ok(pv == ["RB"] * 3, f"prévia em pé nos três ({pv})")
        pg.evaluate("__video.exportar({fps:30, saida:[360,640], mime:'video/mp4'})"); arq = f"{S}/saida{int(defeito)}.mp4"; baixar(pg, arq)
        res = []
        for t in (1.5, 4.5, 7.5):
            d = quadro(arq, t); f = lambda y: (lambda c: 'R' if c[0] > 150 and c[2] < 90 else 'B' if c[2] > 150 and c[0] < 90 else '?')(d[(y * 36 + 18) * 3:(y * 36 + 18) * 3 + 3]); res.append(f(8) + f(56))
        ok(res == ["RB"] * 3, f"ARQUIVO em pé nos três ({res})")
        g = json.loads(pg.evaluate("JSON.stringify(__video.GIRO)")); vals = sorted(set((v.get("g", 0) if isinstance(v, dict) else v) for v in g.values()))
        ok(vals == ([180] if defeito else [0]), f"{'defeito achado e corrigido' if defeito else 'nenhum falso alarme'} ({vals})")
        ok(not er, "sem erro de JS " + str(er[:2])); ctx.close()
    print("\n=== objeto realista que demora a carregar ===")
    def obj(r): time.sleep(5); r.fulfill(body=open("icons/app-192.png", "rb").read(), content_type="image/png")
    ctx, pg, er = novo(b, False, ("**/trends/objetos/**", obj))
    pg.set_input_files("#veArq", [f"{S}/cinza.mp4"]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome=='cinza.mp4'&&m.dur>0)", timeout=60000)
    pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>m.nome=='cinza.mp4'))"); pg.wait_for_timeout(400)
    item = pg.evaluate("Object.keys(BWConviteAnim.ITENS).filter(k=>/^r-/.test(k))[0]")
    pg.evaluate(f"(()=>{{const P=__video.P();P.clips.push({{id:'elR',trilha:'v2',tipo:'elemento',el:'cv:{item}',nome:'r',ini:0.5,dur:5,x:0,y:0,esc:300,op:100,fin:0.1,fout:0.1}});__video.tudo()}})()")
    pg.evaluate("__video.exportar({fps:30, saida:[360,640], mime:'video/mp4'})"); arq = f"{S}/el.mp4"; baixar(pg, arq)
    d = quadro(arq, 2, 90, 160); n = sum(1 for i in range(0, len(d), 3) if abs(d[i] - 128) > 40 or abs(d[i + 2] - 128) > 40)
    ok(n > 300, f"o objeto realista está no arquivo ({n} pixels)")
    ok(not er, "sem erro de JS " + str(er[:2])); ctx.close()
    b.close()
print(f"\n{'✅ 0 falhas' if not falhas else '❌ ' + str(len(falhas)) + ' falhas'}")
