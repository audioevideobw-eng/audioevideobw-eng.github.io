#!/usr/bin/env python3
"""Teste local (17/12, dono: "faça os recursos novos na melhor ordem possível"): ESTABILIZAR.
Take de 4 s com a câmera "tremendo" (recorte que chacoalha por cima de barras com grade). ESTABILIZAR (Média) refaz o take:
confere que o tremido medido entre quadros (correlação de fase, numpy) cai pelo menos 60%, que a borda preta não aparece,
a duração não muda e "Sem estabilizar" volta ao original. PC: painel ESTABILIZAR; celular: faixa › Estabilizar.
Uso (na raiz): python3 docs/testes/teste_video_estabilizar.py"""
import os, base64, subprocess
import numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_reverso.py")).read().split("\ndef px(pg)")[0].replace("PORTA = 8946", "PORTA = 8954"))
TR = f"{S}/tremido.mp4"
if not os.path.exists(TR):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "smptehdbars=size=800x450:rate=30:d=4",
                    "-vf", "drawgrid=w=40:h=40:t=3:c=white,crop=640:360:x='80+12*sin(t*17)+8*sin(t*29)':y='45+7*sin(t*23)+4*sin(t*41)'",
                    "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", TR], check=True)
def quadros(arq):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-vf", "scale=160:90", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 90, 160).astype(np.float32)
def tremor(arq):
    q = quadros(arq); tot = []
    for a, b in zip(q[:-1], q[1:]):
        A = np.fft.fft2(a - a.mean()); B = np.fft.fft2(b - b.mean()); R = A * np.conj(B); R /= np.abs(R) + 1e-9
        r = np.abs(np.fft.ifft2(R)); y, x = np.unravel_index(np.argmax(r), r.shape)
        if y > 45: y -= 90
        if x > 80: x -= 160
        tot.append(abs(x) + abs(y))
    return float(np.mean(tot)), len(q)
def borda(arq):
    q = quadros(arq); return float(min(q[:, :, :2].mean(), q[:, :, -2:].mean(), q[:, :2, :].mean(), q[:, -2:, :].mean()))
t0, n0 = tremor(TR); print(f"  (tremido do original: {t0:.2f} px por quadro em 160 px)")
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.set_input_files("#veArq", [TR]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome==='tremido.mp4'&&m.dur>0)", timeout=60000)
        pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>m.nome==='tremido.mp4'))"); pg.wait_for_timeout(1000)
        cid = pg.evaluate(f"{CL}.find(c=>c.tipo==='video').id"); pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(500)
        if nome == "PC":
            ok(pg.evaluate("document.querySelectorAll('#vePropCorpo [data-estab]').length") == 3, "painel ESTABILIZAR com Leve, Média e Forte")
            pg.evaluate("document.querySelector('#vePropCorpo [data-estab=\"media\"]').click()")
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            F = pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].map(b=>b.textContent.trim())"); ok("Estabilizar" in F, "faixa do take tem Estabilizar")
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Estabilizar').click()"); pg.wait_for_timeout(500)
            vis = pg.evaluate("(()=>{const b=document.querySelector('[data-estab=\"media\"]');if(!b)return 0;const r=b.getBoundingClientRect();return r.width>0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1})()")
            ok(vis, "celular: Estabilizar abre as forças, à vista"); pg.evaluate("document.querySelector('[data-estab=\"media\"]').click()")
        pg.wait_for_function(f"!!{CL}.find(c=>c.id==='{cid}').estab", timeout=240000); pg.wait_for_timeout(600)
        st = pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}'),m=__video.MID[c.mid];return {{dur:c.dur,nome:m.nome,mdur:m.dur}}}})()")
        ok(st["dur"] == 4 and "(estável)" in st["nome"] and abs(st["mdur"] - 4) < 0.15, f"take refeito, mesma duração {st}")
        b64 = pg.evaluate(f"(async()=>{{const c={CL}.find(c=>c.id==='{cid}');const a=new Uint8Array(await __video.MID[c.mid].blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)}})()")
        arq = f"{S}/estavel_{nome}.mp4"; open(arq, "wb").write(base64.b64decode(b64)); t1, n1 = tremor(arq); bd = borda(arq)
        ok(t1 <= t0 * 0.4, f"tremido caiu: {t0:.2f} → {t1:.2f} px por quadro ({(1 - t1 / t0) * 100:.0f}% menos)")
        ok(bd > 20, f"sem borda preta nas beiradas (brilho mínimo da beirada {bd:.0f})")
        if nome == "PC": pg.evaluate("document.querySelector('#vePropCorpo [data-estab=\"tirar\"]').click()")
        else: pg.evaluate("document.querySelector('[data-estab=\"tirar\"]').click()")
        pg.wait_for_timeout(600)
        ok(pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}');return !c.estab && __video.MID[c.mid].nome==='tremido.mp4'}})()"), "Sem estabilizar volta ao original")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
