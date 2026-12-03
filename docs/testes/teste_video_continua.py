#!/usr/bin/env python3
"""TAKE DIVIDIDO = MESMO PLAYER (03/12, relatório do iPhone v75: nas emendas de um take dividido — mesmo arquivo, corte colado — o editor trocava de
player à toa; uma entrou 0,57 s atrasada). Um take de 6 s dividido em 3: no play, o player que já toca passa de um pedaço para o outro —
0 play novo, 0 pulo, 0 pausa, o tempo anda junto com o relógio; com TRANSIÇÃO na emenda a troca continua normal.
Uso (na raiz): python3 docs/testes/teste_video_continua.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8898"))
S = "/tmp/teste_continua"; os.makedirs(S, exist_ok=True); f = f"{S}/c0.mp4"
if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc=size=640x360:rate=30:d=6", "-f", "lavfi", "-i", "sine=frequency=440:duration=6",
    "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "15", "-c:a", "aac", "-shortest", f], check=True)
ESPIA = """(()=>{const P=HTMLMediaElement.prototype,p0=P.play,pa0=P.pause,d=Object.getOwnPropertyDescriptor(P,'currentTime');window.__ev={play:0,pause:0,seek:0};
 P.play=function(){if(window.__m)__ev.play++;return p0.call(this)};P.pause=function(){if(window.__m&&!this.paused)__ev.pause++;return pa0.call(this)};
 Object.defineProperty(P,'currentTime',{configurable:true,get(){return d.get.call(this)},set(v){if(window.__m)__ev.seek++;d.set.call(this,v)}})})()"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    for nome, q in (("PC (play pelo motor desligado)", "&mplay=0"), ("PC", "")):
        ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota); ctx.add_init_script(ESPIA)
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1" + q); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.set_input_files("#veArq", [f]); pg.wait_for_function("Object.values(__video.MID).some(m=>/^c0/.test(m.nome)&&m.dur>0)", timeout=60000)
        pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>/^c0/.test(m.nome)))"); pg.wait_for_timeout(800)
        for t in (2, 4):
            pg.evaluate(f"(()=>{{const c=__video.P().clips.filter(c=>c.tipo==='video').find(c=>{t}>c.ini&&{t}<c.ini+c.dur);__video.sel(c.id);__video.irPara({t});__video.dividir()}})()"); pg.wait_for_timeout(300)
        cl = pg.evaluate("__video.P().clips.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini).map(c=>[+c.ini.toFixed(2),+c.dur.toFixed(2),+(c.corte||0).toFixed(2)])")
        print(f"\n— {nome}: takes {cl}"); ok(len(cl) == 3, "o take de 6 s virou 3 pedaços colados")
        pg.evaluate("__video.irPara(0.3)"); pg.wait_for_timeout(1200)
        pg.evaluate("window.__veCont=0; __video.tocar()"); pg.wait_for_timeout(900)
        pg.evaluate("window.__m=1; window.__T0=__video.T(); window.__w0=performance.now()"); pg.wait_for_timeout(3600)
        r = pg.evaluate("({ev:__ev, cont:window.__veCont||0, dT:__video.T()-__T0, dW:(performance.now()-__w0)/1000, toc:__video.tocando(), em:(window.__veEmendas||[]).slice(-3)})"); pg.evaluate("window.__m=0; __video.parar()")
        print("  ", r)
        ok(r["cont"] == 2, f"nas 2 emendas o player continuou no pedaço seguinte ({r['cont']})")
        ok(r["ev"]["play"] == 0 and r["ev"]["pause"] == 0 and r["ev"]["seek"] == 0, f"atravessando as emendas: 0 play novo, 0 pausa, 0 pulo ({r['ev']})")
        ok(r["toc"] and abs(r["dT"] - r["dW"]) < 0.25, f"o tempo andou junto com o relógio ({r['dT']:.2f} s em {r['dW']:.2f} s)")
        # com transição na emenda: troca normal (os dois takes aparecem juntos)
        pg.evaluate("(()=>{const c=__video.P().clips.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini)[1];c.trans={tipo:Object.keys(__video.TRANS)[0],dur:0.5};__video.irPara(0.8)})()"); pg.wait_for_timeout(900)
        pg.evaluate("window.__veCont=0; __video.tocar()"); pg.wait_for_timeout(2600)
        c2 = pg.evaluate("window.__veCont||0"); pg.evaluate("__video.parar()")
        ok(c2 == 0, f"com transição na emenda o player NÃO é passado adiante ({c2})")
        ok(not er, f"sem erro de JS ({er[:2]})"); ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
raise SystemExit(1 if falhas else 0)
