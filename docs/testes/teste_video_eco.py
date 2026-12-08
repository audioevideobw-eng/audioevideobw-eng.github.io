#!/usr/bin/env python3
"""ECO DA SALA no ARQUIVO exportado (08/12): "palavras" de 0,25 s com o rabo da sala depois de cada uma. Mede, no MP4/WebM que sai do editor,
o volume das palavras e o dos rabos, com o ECO desligado e no FORTE (AudioWorklet no render).   Uso (na raiz): python3 docs/testes/teste_video_eco.py"""
import os, sys, re, subprocess, wave, struct, math, random
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_fala.py")).read(); i = src.index("with sync_playwright() as p:")
exec(src[:i].replace("8871", "8873").replace('TMP = "/tmp/teste_fala"', 'TMP = "/tmp/teste_eco"'))
SR = 48000; N = SR * 3; x = [0.0] * N; random.seed(4); L = int(SR * 0.7)
ir = [0.0] * 200 + [random.uniform(-1, 1) * math.exp(-6.9078 * j / SR / 0.7) * 0.05 for j in range(200, L)]
seco = [0.0] * N
for k in range(5):
    t0 = 0.15 + k * 0.55
    for j in range(int(SR * 0.25)):
        t = j / SR; env = min(1, t / 0.01) * min(1, (0.25 - t) / 0.02); seco[int(t0 * SR) + j] = 0.3 * env * sum(math.sin(2 * math.pi * (150 + 20 * k) * h * t) / h for h in range(1, 7))
import array
try:
    import numpy as np; x = np.convolve(np.array(seco), np.array(ir))[:N] + np.array(seco); x = [float(v) for v in x]
except Exception:
    x = seco[:]
    for a in range(0, N, 1):
        v = seco[a]
        if v:
            for j in range(200, L, 7):
                if a + j < N: x[a + j] += v * ir[j] * 7
w = wave.open(f"{TMP}/sala.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b"".join(struct.pack("<h", max(-32767, min(32767, int(v * 32767)))) for v in x)); w.close()
def trecho(arq, partes):
    v = []
    for a, b2 in partes:
        r = subprocess.run(["ffmpeg", "-i", arq, "-vn", "-af", f"atrim={a}:{b2},volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr; m = re.search(r"mean_volume: (-?[\d.]+)", r); v.append(float(m.group(1)) if m else -99)
    return sum(v) / len(v)
PAL = [(0.15 + k * 0.55 + 0.05, 0.15 + k * 0.55 + 0.22) for k in range(4)]; RAB = [(0.15 + k * 0.55 + 0.34, 0.15 + k * 0.55 + 0.52) for k in range(4)]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
    pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
    pg.set_input_files("#veArq", [f"{TMP}/fundo.png", f"{TMP}/sala.wav"]); pg.wait_for_function("Object.keys(__video.MID).length === 2", timeout=15000); pg.wait_for_timeout(300)
    for n in ("fundo", "sala"):
        pg.evaluate("document.querySelector('#veLib [data-mid=\"' + Object.values(__video.MID).find(m => m.nome.indexOf('" + n + "')>=0).id + '\"]').click()"); pg.wait_for_timeout(250)
    pg.evaluate(f"(()=>{{const P=__video.P();P.clips.forEach(c=>{{c.ini=0;c.dur=2.6}});__video.sel({SOM}.id)}})()"); pg.wait_for_timeout(400)
    a0 = exportar(pg, "sem"); p0, r0 = trecho(a0, PAL), trecho(a0, RAB)
    if not pg.locator('#vePropCorpo [data-eco="3"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-som"]').click(); pg.wait_for_timeout(200)
    pg.locator('#vePropCorpo [data-eco="3"]').click(); pg.wait_for_timeout(300); ok(pg.evaluate(f"{SOM}.eco") == 3, "chip FORTE grava no take")
    a1 = exportar(pg, "forte"); p1, r1 = trecho(a1, PAL), trecho(a1, RAB)
    ok(r1 < r0 - 6, f"no ARQUIVO exportado o rabo da sala cai ({r0:.1f} → {r1:.1f} dB)")
    ok(abs(p1 - p0) < 2.5, f"e as palavras quase não mudam ({p0:.1f} → {p1:.1f} dB)")
    ok(not erros, f"0 erros de JS {erros[:2]}"); ok(not FORA, f"nada saiu do aparelho {FORA[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
