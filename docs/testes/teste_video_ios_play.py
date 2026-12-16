#!/usr/bin/env python3
"""Teste local (01/12, diagnóstico real do iPhone do dono: "play recusado: NotAllowedError" 330 vezes em 62 s, take parado).
Imita a regra do iPhone: play() COM SOM só vale num player liberado por um toque (play chamado durante o toque); fora disso,
play() é recusado com NotAllowedError (mudo sempre pode). O play começa por um TOQUE de verdade no ▶ e atravessa as emendas.
Mede: nenhum play recusado depois do toque, todos os takes andam (currentTime cresce) e o som continua ligado (não mudo).
Uso (na raiz): python3 docs/testes/teste_video_ios_play.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8886"))
S = "/tmp/teste_emendas"; os.makedirs(S, exist_ok=True)
for i in range(4):
    f = f"{S}/e{i}.mp4"
    if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=1280x720:rate=30:d=4", "-f", "lavfi", "-i", f"sine=frequency={300+i*100}:duration=4",
        "-vf", f"hue=h={i*80}", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", "-shortest", f], check=True)
REGRA = """(()=>{const P=HTMLMediaElement.prototype,play0=P.play;window.__gesto=false;window.__recusas=0;window.__regra=false;
for(const ev of ['touchend','pointerup','click','keydown'])window.addEventListener(ev,e=>{if(!e.isTrusted)return;window.__gesto=true;setTimeout(()=>window.__gesto=false,0)},true);
P.play=function(){if(!window.__regra||this.muted)return play0.call(this);if(window.__gesto)this.__lib=1;if(this.__lib)return play0.call(this);
 window.__recusas++;(window.__quem=window.__quem||[]).push([this.tagName,(this.getAttribute('src')||'').slice(-12),this.__liberado,performance.now()|0]);return Promise.reject(new DOMException('The request is not allowed','NotAllowedError'))};})()"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    IPH = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1"
    ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", is_mobile=True, has_touch=True, user_agent=IPH)
    ctx.route("**/*", rota); ctx.add_init_script(REGRA); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.set_input_files("#veArq", [f"{S}/e{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^e\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^e\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.wait_for_timeout(1500); pg.evaluate("__video.parar(); __video.irPara(0)"); pg.wait_for_timeout(800)
    pg.evaluate("window.__regra=true; window.__andou={}; window.__mudos=0; (function q(){try{if(__video.tocando())for(const c of __video.P().clips){const o=__video.EL[c.id];if(o&&!o.e.paused){const a=__andou[c.id]||(__andou[c.id]={i:o.e.currentTime,f:o.e.currentTime});a.f=o.e.currentTime;if(o.e.muted&&o.ativo&&!o.adMu&&!o.srm)__mudos++}}}catch(e){}requestAnimationFrame(q)})()")
    bt = pg.locator(".va-play:visible, #vePlay:visible").first; bt.tap(); pg.wait_for_timeout(15000)
    r = pg.evaluate("({quem:window.__quem,rec:__recusas, T:__video.T(), andou:Object.values(__andou).map(a=>+(a.f-a.i).toFixed(2)), mudos:__mudos, toc:__video.tocando()})")
    print("  ", r)
    ok(r["rec"] == 0, f"nenhum play recusado depois do toque no ▶ ({r['rec']})")
    ok(len([x for x in r["andou"] if x > 1.5]) >= 4, f"os 4 takes andaram tocando ({r['andou']})")
    ok(r["mudos"] == 0, f"o som do take que está na tela não foi desligado ({r['mudos']} quadros mudos)")
    ok(r["T"] > 9, f"o play atravessou as emendas (T {r['T']:.1f})")
    ok(not er, f"sem erro de JS {er[:2]}")
    ctx.close(); b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
