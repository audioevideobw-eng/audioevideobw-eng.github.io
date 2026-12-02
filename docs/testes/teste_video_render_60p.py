#!/usr/bin/env python3
"""RENDER 60p → 30p SEM DECODIFICAR O QUE NÃO USA (02/12, medido no PC do dono: 4K 60p → Full HD 30p gastava 91% do tempo esperando o decodificador).
Take de 60 quadros/s com quadros B "soltos" (ninguém depende deles). Exporta a 30 q/s e confere no ARQUIVO:
1) cada quadro da saída é o quadro CERTO do take (o de número 2k), sem repetir nem pular;
2) o motor PULOU quadros (não decodificou os B que a saída não mostra) e decodificou menos que o total;
3) o som continua lá; nada tocou.
Uso (na raiz): python3 docs/testes/teste_video_render_60p.py"""
import os, subprocess, base64, struct
import numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8896"))
S = "/tmp/teste_r60"; os.makedirs(S, exist_ok=True); f = f"{S}/t60.mp4"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=1280x720:rate=60:duration=6", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=6",
                "-c:v", "libx264", "-preset", "veryfast", "-bf", "2", "-x264-params", "b-pyramid=none", "-g", "60", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", f], check=True)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-an", "-vf", "scale=64:36", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 64 * 36 * 3).astype(np.int32)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.route("**/*", rota); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}; (()=>{const p0=HTMLMediaElement.prototype.play;window.__plays=0;HTMLMediaElement.prototype.play=function(){if(window.__contar)window.__plays++;return p0.call(this)}})()")
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'"); pg.set_input_files("#veArq", [f])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^t60/.test(m.nome)&&m.dur>0).length >= 1", timeout=60000)
    mid = pg.evaluate("Object.values(__video.MID).find(m=>/^t60/.test(m.nome)).id"); pg.evaluate(f"__video.addClip(__video.MID['{mid}'])"); pg.wait_for_timeout(1200)
    pg.evaluate("window.__contar=true; __video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
    pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000)
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    arq = f"{S}/saida.mp4"; open(arq, "wb").write(base64.b64decode(b64)); r = pg.evaluate("window.__veRender"); print("   render:", r); print("   motivos:", pg.evaluate("window.__veMotMot"))
    raw2 = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-an", "-vf", "scale=64:36", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    f2 = np.frombuffer(raw2, dtype=np.uint8).reshape(-1, 64 * 36 * 3).astype(np.int32)
    casa = [(k, int(np.abs(fr - f2[k]).mean(axis=1).argmin())) for k in range(len(f2))]; fora = [(k, o) for k, o in casa if o != 2 * k]
    ok(abs(len(f2) - 180) <= 1, f"saíram {len(f2)} quadros para 6 s a 30 q/s")
    ok(len(fora) == 0, f"1) cada quadro da saída é o quadro 2k do take (fora do lugar: {fora[:8]})")
    st = r["motorSt"]; ok(r["motor"] >= 170 and r["faltas"] == 0, f"…todos vieram do motor ({r['motor']}), nenhum faltou")
    ok(st["pulados"] >= 60 and st["decod"] <= 300, f"2) o motor pulou {st['pulados']} quadros que a saída não mostra e decodificou {st['decod']} de 360")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-map", "0:a", "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], capture_output=True).stdout
    am = struct.unpack("<%dh" % (len(pcm) // 2), pcm); meio = am[96000:144000]; zc = sum(1 for i in range(1, len(meio)) if meio[i - 1] < 0 <= meio[i])
    ok(abs(zc - 440) <= 4, f"3) o som continua ({zc} cruzamentos/s) e nada tocou ({pg.evaluate('window.__plays')} plays)"); ok(pg.evaluate("window.__plays") == 0, "nenhum play durante o render")
    # pulo exato parado (não-render): o quadro mostrado depois de um pulo continua exato mesmo pulando os B antes dele
    ok(not er, f"sem erro de JS {er[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
raise SystemExit(1 if falhas else 0)
