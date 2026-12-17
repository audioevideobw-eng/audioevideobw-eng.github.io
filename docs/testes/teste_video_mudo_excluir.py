#!/usr/bin/env python3
"""01/12 (dono: "alto-falante na lateral esquerda para mutar a linha do tempo do take" + "ícone de excluir à vista ao tocar no take, igual o CapCut").
Celular (390 e 820 px, toque): o alto-falante aparece na altura da camada de vídeo, toca = camada muda (P.mudas) e volta; ao escolher um take, o
Apagar: 17/12 fica só na barra ao lado da prévia (antes ficava na ordem da faixa)."""
import os
import subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8881"))
S = "/tmp/teste_emendas"; os.makedirs(S, exist_ok=True)
for i in range(2):
    f = f"{S}/e{i}.mp4"
    if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=1280x720:rate=30:d=4", "-f", "lavfi", "-i", "sine=frequency=400:duration=4", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", f], check=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for nome, vp in (("celular 390", {"width": 390, "height": 844}), ("tablet 820", {"width": 820, "height": 1180})):
        ctx = b.new_context(viewport=vp, service_workers="block", is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")
        ctx.route("**/*", rota); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.set_input_files("#veArq", [f"{S}/e{i}.mp4" for i in range(2)])
        pg.wait_for_function("Object.values(__video.MID).filter(m=>/^e\\d/.test(m.nome)&&m.dur>0).length >= 2", timeout=90000)
        for mid in pg.evaluate("Object.values(__video.MID).filter(m=>/^e\\d/.test(m.nome)).map(m=>m.id)"): pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
        pg.wait_for_timeout(900)
        bt = pg.locator(".va-som.grande"); ok(bt.count() == 1 and bt.is_visible(), f"{nome}: alto-falante grande à esquerda da camada de vídeo")
        if bt.count():
            r = bt.bounding_box(); ok(r["x"] < 20, f"{nome}: preso na lateral esquerda (x={r['x']:.0f})")
            fa = pg.evaluate("(()=>{const f=document.querySelector('#veFaixas [data-trilha=\"v1\"]').getBoundingClientRect();return [f.top,f.bottom]})()")
            ok(fa[0] - 2 <= r["y"] + r["height"] / 2 <= fa[1] + 2, f"{nome}: na altura da camada de vídeo")
            bt.tap(); pg.wait_for_timeout(400)
            ok(pg.evaluate("!!(__video.P().mudas||{}).v1") and pg.locator(".va-som.grande.mudo").count() == 1, f"{nome}: tocar muta a camada")
            pg.locator(".va-som.grande").tap(); pg.wait_for_timeout(400)
            ok(not pg.evaluate("!!(__video.P().mudas||{}).v1"), f"{nome}: tocar de novo volta o som")
        n0 = pg.evaluate("__video.P().clips.length"); cid = pg.evaluate("__video.P().clips[0].id")
        pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(500)
        # 17/12 (dono: "no celular, cada ação aparece num lugar só"): a lixeira fica SÓ na barra ao lado da prévia (à vista ao tocar no take), não mais na faixa
        ok(pg.locator("#vaFaixa .va-f.perigo").count() == 0, f"{nome}: a faixa não repete o apagar")
        ex = pg.locator("#vaLExc"); ok(ex.count() == 1 and ex.is_visible() and not pg.evaluate("document.getElementById('vaLExc').classList.contains('apagado')"), f"{nome}: lixeira à vista ao tocar no take")
        if ex.count(): ex.tap(); pg.wait_for_timeout(500); ok(pg.evaluate("__video.P().clips.length") == n0 - 1, f"{nome}: a lixeira apaga o take")
        ok(not er, f"{nome}: sem erro de JS {er[:2]}")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
