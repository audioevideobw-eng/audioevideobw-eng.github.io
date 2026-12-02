#!/usr/bin/env python3
"""EDITOR NO CELULAR (02/12, relatórios 🩺 do Android e do iPhone: "muitos travamentos, fica sem imagem"). Google Chrome com cara de Android.
Medido nos relatórios: Android com 10 mídias no motor + 5 players e 10 "PIPELINE_ERROR_DECODE"; motor levando 7–11 s por quadro no 4K HEVC;
iPhone parando 0,8–0,9 s em cima das fotos de 12 MP. Confere:
 - no celular o play NÃO vai pelo motor (players comuns) e o motor fica fechado enquanto toca; a cor certa na tela, sem preto;
 - parado, no máximo 2 mídias abertas no motor, mesmo passando por 4 takes;
 - erro de decodificação num player: o player é aberto de novo sozinho e a imagem volta;
 - foto grande: a prévia usa a cópia reduzida (≤ 1440 px).   Uso (na raiz): python3 docs/testes/teste_video_movel.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8903"))
S = "/tmp/teste_mplay"; os.makedirs(S, exist_ok=True)
CORES = ["red", "lime", "cyan", "yellow"]
for i, c in enumerate(CORES):
    f = f"{S}/s{i}.mp4"
    if not os.path.exists(f):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c={c}:size=1280x720:rate=30:d=3", "-f", "lavfi", "-i", f"sine=frequency={300+i*150}:duration=3", "-c:a", "aac", "-shortest", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", f], check=True)
FOTO = f"{S}/foto.jpg"
if not os.path.exists(FOTO): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=magenta:size=4032x3024", "-frames:v", "1", FOTO], check=True)
COR = """()=>{const c=document.getElementById('veCv');const d=c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data;const [r,g,b]=d;return r>150&&g<90&&b<90?'red':g>150&&r<90&&b<90?'lime':b>150&&g>150&&r<90?'cyan':r>150&&g>150&&b<90?'yellow':r>150&&b>150&&g<90?'magenta':r<30&&g<30&&b<30?'preto':'?'}"""
UA = "Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={"width": 392, "height": 795}, user_agent=UA, has_touch=True, is_mobile=True, service_workers="block"); ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{S}/s{i}.mp4" for i in range(4)] + [FOTO])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>m.dur>0||m.img).length >= 5", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^s\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.evaluate("__video.addClip(Object.values(__video.MID).filter(m=>m.tipo==='imagem')[0])"); pg.wait_for_timeout(1500)
    ok(pg.evaluate("__video.movel().cel"), "o editor se reconhece no celular")
    # parado: passa pelos 4 takes
    mx = 0
    for t in (0.5, 3.5, 6.5, 9.5, 1.0, 7.0, 10.5):
        pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(700); mx = max(mx, pg.evaluate("VEMotor.estat().midias"))
    ok(mx <= 2, f"parado, passando por 4 takes: no máximo 2 mídias abertas no motor ({mx})")
    pg.evaluate("__video.irPara(4)"); pg.wait_for_timeout(900)
    ok(pg.evaluate("(" + COR + ")()") == "lime", "parado em 4 s: a cor do 2º take na tela")
    # foto
    pg.evaluate("__video.irPara(13)"); pg.wait_for_timeout(900)
    im = pg.evaluate("(()=>{const m=Object.values(__video.MID).filter(m=>m.tipo==='imagem')[0];return {l:m.imgL?Math.max(m.imgL.width,m.imgL.height):0,c:m.img.naturalWidth}})()")
    ok(im["l"] and im["l"] <= 1440 and im["c"] == 4032, f"foto de 12 MP: a prévia usa a cópia reduzida ({im['l']} px; a inteira continua com {im['c']})")
    ok(pg.evaluate("(" + COR + ")()") == "magenta", "a foto aparece na prévia")
    # play
    pg.evaluate("__video.irPara(0)"); pg.wait_for_timeout(500)
    r = pg.evaluate("""async(COR)=>{const cor=eval(COR);const o=[];let mot=0;const w0=performance.now();__video.tocar();
      while(performance.now()-w0<10500){await new Promise(r=>setTimeout(r,60));const T=__video.T();o.push([+T.toFixed(2),cor()]);mot=Math.max(mot,VEMotor.estat().midias);}
      const els=Object.values(__video.EL).map(x=>x.e.tagName);const T=__video.T();__video.parar();return {o,els,mot,T,mp:__video.mplay()}}""", COR)
    am = r["o"]; certos = sum(1 for T, c in am if c == CORES[min(3, int(T // 3))]); pretos = sum(1 for T, c in am if c == "preto")
    print(f"   play: T={r['T']:.1f}; cor certa {certos}/{len(am)}; preto {pretos}; players {r['els']}; motores no play {r['mot']}; {r['mp']}")
    ok(r["mp"]["q"] == 0 and "VIDEO" in r["els"], f"no celular o play vai pelos players comuns, não pelo motor ({r['els']})")
    ok(r["mot"] == 0, f"tocando, nenhum motor aberto — os decodificadores ficam para os players ({r['mot']})")
    ok(certos >= len(am) * 0.85 and pretos <= 2, f"play: a cor certa em {certos}/{len(am)} amostras, preto {pretos}")
    ok(r["T"] > 8, f"o play andou ({r['T']:.1f} s em 10,5 s)")
    # erro de decodificação
    pg.evaluate("__video.irPara(4.2)"); pg.wait_for_timeout(900)
    r2 = pg.evaluate("""async(COR)=>{const cor=eval(COR);const k=Object.keys(__video.EL).filter(k=>__video.EL[k].e.tagName==='VIDEO'&&__video.EL[k].e.readyState>=2)[0];if(!k)return {sem:1};const e=__video.EL[k].e;
      Object.defineProperty(e,'error',{value:{code:3,message:'PIPELINE_ERROR_DECODE'},configurable:true});e.dispatchEvent(new Event('error'));await new Promise(r=>setTimeout(r,1800));
      __video.irPara(4.3);await new Promise(r=>setTimeout(r,1200));const n=__video.EL[k]&&__video.EL[k].e;return {troca:n!==e,cor:cor(),mv:__video.movel()}}""", COR)
    ok(not r2.get("sem") and r2["troca"], f"erro de decodificação: o player foi aberto de novo sozinho ({r2})")
    ok(r2.get("cor") == "lime", f"depois do erro a imagem volta ({r2.get('cor')})")
    ok(r2.get("mv", {}).get("errDec") == 1, "o erro fica contado para o 🩺")
    ok(not erros, f"sem erro de JS {erros[:2]}"); ctx.close(); b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
