#!/usr/bin/env python3
"""PLAY PELO MOTOR (02/12, dono: "o principal é deixar ele rodando bem com o motor funcionando do jeito certo"). Google Chrome (H.264 no WebCodecs).
Tocando, a IMAGEM vem do motor e o SOM de um player só de som (o relógio). Confere, com som e SEM faixa de som nos arquivos:
 - os takes tocam pelo motor (nenhum <video> aberto), a cor certa na tela em cada take e nas emendas, nunca preto;
 - o tempo anda junto com o relógio; quase nenhum quadro "sem quadro na hora";
 - o <video> "pesado" (2,5 s sem quadro) não atrapalha — a tela não depende dele;
 - ?mplay=0 volta ao caminho antigo.   Uso (na raiz): python3 docs/testes/teste_video_mplay.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8899"))
S = "/tmp/teste_mplay"; os.makedirs(S, exist_ok=True)
CORES = ["red", "lime", "cyan", "yellow"]
for som in (1, 0):
    for i, c in enumerate(CORES):
        f = f"{S}/{'s' if som else 'm'}{i}.mp4"
        if os.path.exists(f): continue
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c={c}:size=1280x720:rate=30:d=3"]
        if som: cmd += ["-f", "lavfi", "-i", f"sine=frequency={300+i*150}:duration=3", "-c:a", "aac", "-shortest"]
        subprocess.run(cmd + ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", f], check=True)
LENTO = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_motor.py")).read().split('LENTO = """')[1].split('"""')[0]
COR = """()=>{const c=document.getElementById('veCv');const d=c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data;const [r,g,b]=d;return r>150&&g<90&&b<90?'red':g>150&&r<90&&b<90?'lime':b>150&&g>150&&r<90?'cyan':r>150&&g>150&&b<90?'yellow':(r+g+b<40?'preto':'?')}"""
def rodar(pg, pref, rot, extra=""):
    pg.goto(BASE + "video.html?novo=1" + extra); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{S}/{pref}{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^[sm]\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^[sm]\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.wait_for_timeout(1200); pg.evaluate("__video.irPara(0.2)")
    if not extra: pg.wait_for_function("Object.values(__video.MOT).filter(v=>v===2).length>=1", timeout=20000)
    pg.wait_for_timeout(500); pg.evaluate("window.__lento=true; __video.irPara(0)"); pg.wait_for_timeout(400)
    r = pg.evaluate("""async(COR)=>{const cor=eval(COR);const o=[];const w0=performance.now();__video.tocar();
      while(performance.now()-w0<10500){await new Promise(r=>setTimeout(r,50));const T=__video.T();o.push([+T.toFixed(2),cor()]);}
      const w=(performance.now()-w0)/1000,T=__video.T();const els=Object.values(__video.EL).map(x=>x.e.tagName);__video.parar();
      return {o,w,T,els,mp:__video.mplay(),est:Object.assign(VEMotor.estat(),{mot:JSON.stringify(window.__veMotMot)})}}""", COR)
    am = r["o"]; certos = sum(1 for T, c in am if c == CORES[min(3, int(T // 3))]); pretos = sum(1 for T, c in am if c == "preto")
    volta = sum(1 for k in range(1, len(am)) if am[k][0] < am[k-1][0] - 0.02)
    print(f"   [{rot}] {r['w']:.1f} s, T={r['T']:.1f}; cor certa {certos}/{len(am)}; preto {pretos}; agulha voltou {volta}x; players {r['els']}; play pelo motor {r['mp']}; motor {r['est']}")
    return r, certos, len(am), pretos, volta
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    for pref, rot in (("s", "com som"), ("m", "sem faixa de som")):
        ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota); ctx.add_init_script(LENTO); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        r, certos, n, pretos, volta = rodar(pg, pref, rot)
        mp = r["mp"]
        ok(mp["takes"] == 4 and mp["q"] > 150, f"{rot}: os 4 takes tocaram pelo motor ({mp['q']} quadros desenhados)")
        ok("VIDEO" not in r["els"], f"{rot}: nenhum <video> aberto no play — só players de som ({r['els']})")
        ok(mp["falta"] <= mp["q"] * 0.05, f"{rot}: quase nenhum quadro faltou na hora ({mp['falta']} de {mp['q'] + mp['falta']})")
        ok(certos >= n * 0.95 and pretos == 0, f"{rot}: a cor certa na tela em {certos}/{n} amostras, preto {pretos}")
        ok(r["T"] > r["w"] * 0.9 or r["T"] >= 11.5, f"{rot}: o play anda junto com o relógio (T {r['T']:.1f} de {r['w']:.1f} s)")
        ok(volta == 0, f"{rot}: a agulha não anda para trás ({volta}x)")
        ok(not erros, f"{rot}: sem erro de JS {erros[:2]}"); ctx.close()
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota); pg = ctx.new_page()
    r, certos, n, pretos, volta = rodar(pg, "s", "?mplay=0", "&mplay=0")
    ok(r["mp"]["q"] == 0 and "VIDEO" in r["els"], f"?mplay=0: volta ao caminho antigo (<video> no play: {r['els']})")
    ok(certos >= n * 0.9, f"?mplay=0: o play antigo continua certo ({certos}/{n})")
    b.close()

srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
