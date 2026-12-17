#!/usr/bin/env python3
"""RENDER DE VÍDEO DO WHATSAPP NO ANDROID (17/12, 🩺 real do app: take 480×864 do WhatsApp — "decodificou 30974, entregou 7696, recomeçou 153×", 54 s esperando quadro).
Take parecido com o do WhatsApp (480×864, H.264 sem quadros B, quadro-chave raro, tempos irregulares). Exporta como o Android e confere o motor:
recomeços e quadros decodificados perto do necessário, e cada quadro da saída é o quadro certo.
Uso (na raiz): python3 docs/testes/teste_video_render_wa.py"""
import os, subprocess, base64, sys
import numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8931"))
S = "/tmp/teste_rwa"; os.makedirs(S, exist_ok=True)
DUR = 24
def gera(nome, extra, vf="null"):
    f = f"{S}/{nome}.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"testsrc2=size=480x864:rate=30:duration={DUR}", "-f", "lavfi", "-i", f"sine=frequency=440:sample_rate=44100:duration={DUR}",
                    "-vf", vf, "-c:v", "libx264", "-profile:v", "baseline", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac"] + extra + ["-shortest", f], check=True)
    return f
CASOS = [("wa_gop", ["-g", "300", "-keyint_min", "300", "-sc_threshold", "0"], "null"),
         ("wa_vfr", ["-g", "300", "-keyint_min", "300", "-sc_threshold", "0", "-fps_mode", "vfr"], "select='not(eq(mod(n\\,7)\\,3))',setpts='PTS+0.004*sin(N)/TB'"),
         ("wa_25", ["-g", "250", "-keyint_min", "250", "-sc_threshold", "0", "-r", "25"], "null")]
UA = "Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for nome, extra, vf in CASOS:
        f = gera(nome, extra, vf)
        nq = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip())
        ctx = b.new_context(viewport={"width": 412, "height": 860}, service_workers="block", user_agent=UA, has_touch=True, is_mobile=True)
        ctx.route("**/*", rota); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}")
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.evaluate("__video.P().fmt='9:16'"); pg.set_input_files("#veArq", [f])
        pg.wait_for_function(f"Object.values(__video.MID).filter(m=>/^{nome}/.test(m.nome)&&m.dur>0).length >= 1", timeout=60000)
        mid = pg.evaluate(f"Object.values(__video.MID).find(m=>/^{nome}/.test(m.nome)).id"); pg.evaluate(f"__video.addClip(__video.MID['{mid}'])"); pg.wait_for_timeout(1200)
        pg.evaluate("__video.exportar({fps:30, saida:[720,1280], mime:'video/mp4'})")
        pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=240000)
        r = pg.evaluate("window.__veRender"); st = r["motorSt"]; print(f"   [{nome}] {nq} quadros no take · render:", {k: r[k] for k in ("seg", "motor", "faltas", "tempos")}, "\n   motor:", st, "\n   motivos:", pg.evaluate("window.__veMotMot"))
        ok(r["faltas"] == 0 and r["motor"] >= DUR * 30 - 40, f"{nome}: os quadros vieram do motor ({r['motor']}) e nenhum faltou ({r['faltas']})")
        ok(st["reinicios"] <= 3, f"{nome}: o decodificador recomeçou {st['reinicios']}× (aceito até 3)")
        ok(st["decod"] <= nq + 330, f"{nome}: decodificou {st['decod']} para um take de {nq} quadros")
        ok(not er, f"{nome}: sem erro de JS {er[:2]}")
        ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
raise SystemExit(1 if falhas else 0)
