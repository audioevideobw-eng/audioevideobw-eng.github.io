#!/usr/bin/env python3
"""LIMPAR A VOZ COM IA (22/12) no ARQUIVO exportado: som de teste = "fala" sintética (vogais) + chiado, e um trecho só de chiado. Mede o chiado com
DESLIGADO, FILTRO SIMPLES (nível antigo) e IA FORTE; confere que a IA não atrasa o som (sincronia) e que nada sai do aparelho.
Uso (na raiz): python3 docs/testes/teste_video_voz_ia.py"""
import os, subprocess, sys, wave
import numpy as np
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_fala.py"), encoding="utf-8").read(); i = src.index("with sync_playwright() as p:")
exec(src[:i].replace("8871", "8937").replace("/teste_fala", "/teste_voz_ia"))
SR = 48000; rng = np.random.default_rng(3); t = np.arange(SR * 4) / SR; fala = np.zeros(len(t))
for k in range(5):                                   # 5 "sílabas" entre 0,2 e 2,4 s: harmônicos com formantes e tom que varia
    a = int((0.2 + k * 0.45) * SR); n = int(0.3 * SR); tt = np.arange(n) / SR; f0 = 130 + 25 * np.sin(2 * np.pi * 2.2 * tt) + 8 * k; fase = 2 * np.pi * np.cumsum(f0) / SR
    F = [(700, 1200), (400, 2000), (300, 2300), (500, 900), (650, 1700)][k]; s = sum(np.sin(h * fase) * sum(np.exp(-((h * 140 - f) / 180.0) ** 2) for f in F) for h in range(1, 24))
    fala[a:a + n] += 0.12 * s * np.minimum(1, tt / 0.02) * np.minimum(1, (0.3 - tt) / 0.04)
x = fala + 0.012 * rng.standard_normal(len(t))
w = wave.open(f"{TMP}/voz.wav", "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
def le(arq):
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", arq, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout; return np.frombuffer(r, "<i2") / 32768
def db(a, i0, i1): return 20 * np.log10(np.sqrt((a[int(i0 * SR):int(i1 * SR)] ** 2).mean()) + 1e-7)
def atraso(a, b):                                    # quanto b está atrasado em relação a a (ms)
    N = 2 ** 19; r = np.fft.irfft(np.fft.rfft(b, N) * np.conj(np.fft.rfft(a, N)), N); r = np.concatenate([r[-4800:], r[:4800]]); return (int(np.argmax(r)) - 4800) / 48
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
    pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
    pg.set_input_files("#veArq", [f"{TMP}/fundo.png", f"{TMP}/voz.wav"]); pg.wait_for_function("Object.keys(__video.MID).length === 2", timeout=15000); pg.wait_for_timeout(300)
    for n in ("fundo", "voz"):
        pg.evaluate("document.querySelector('#veLib [data-mid=\"' + Object.values(__video.MID).find(m => m.nome.indexOf('" + n + "')>=0).id + '\"]').click()"); pg.wait_for_timeout(250)
    pg.evaluate(f"(()=>{{const P=__video.P();P.clips.forEach(c=>{{c.ini=0;c.dur=3.6}});__video.sel({SOM}.id)}})()"); pg.wait_for_timeout(400)
    a0 = le(exportar(pg, "sem"))
    if not pg.locator('#vePropCorpo [data-ruido="6"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-som"]').click(); pg.wait_for_timeout(200)
    ok(all(pg.locator(f'#vePropCorpo [data-ruido="{n}"]').count() == 1 for n in range(7)), "7 opções: desligado, 3 da IA e 3 do filtro simples, sem repetir")
    pg.locator('#vePropCorpo [data-ruido="2"]').click(); pg.wait_for_timeout(300); a1 = le(exportar(pg, "simples"))
    pg.locator('#vePropCorpo [data-ruido="6"]').click(); pg.wait_for_timeout(300); ok(pg.evaluate(f"{SOM}.ruido") == 6, "chip FORTE da IA grava no take")
    a2 = le(exportar(pg, "ia"))
    r0, r1, r2 = (db(a, 2.8, 3.4) for a in (a0, a1, a2)); f0, f2 = (db(a, 0.25, 2.2) for a in (a0, a2))
    ok(r2 < r0 - 15, f"no ARQUIVO exportado o chiado cai com a IA ({r0:.1f} → {r2:.1f} dB; filtro simples: {r1:.1f})")
    ok(r2 < r1 - 10, "a IA limpa bem mais que o filtro simples")
    ok(f2 > f0 - 6, f"e a fala continua lá ({f0:.1f} → {f2:.1f} dB)")
    d = atraso(a0, a2); ok(abs(d) <= 12, f"sem atraso no som (boca e voz juntas): {d:.1f} ms")
    ok(not erros, f"0 erros de JS {erros[:2]}"); ok(not FORA, f"nada saiu do aparelho {FORA[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas))); sys.exit(1 if falhas else 0)
