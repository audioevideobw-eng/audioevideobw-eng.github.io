#!/usr/bin/env python3
"""Teste local (17/12, dono: "faça os recursos novos na melhor ordem possível"): ◆ NA COR (pontos de cor ao longo do take).
Take cinza de 4 s. Exposição −60 no começo (◆) e +60 no fim (◆): a imagem clareia aos poucos na prévia e no ARQUIVO exportado.
PC: ◆ ao lado de cada ajuste fino da COR; celular: Ajustar › Exposição com o ◆ da barra. Também confere que dividir o take mantém
os pontos dos dois lados, que "Tirar o movimento" não apaga os pontos de cor e que TIRAR OS PONTOS DE COR deixa a cor parada.
Uso (na raiz): python3 docs/testes/teste_video_corkf.py"""
import os, base64, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_reverso.py")).read().split("\ndef px(pg)")[0].replace("PORTA = 8946", "PORTA = 8956"))
G = f"{S}/cinza4.mp4"
if not os.path.exists(G):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x808080:size=640x360:rate=30:d=4", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", G], check=True)
LUZ = "(()=>{const cv=__video.cv(),x=cv.getContext('2d');const d=x.getImageData(Math.floor(cv.width*.5),Math.floor(cv.height*.5),1,1).data;return Math.round((d[0]+d[1]+d[2])/3)})()"
def luz(pg, t): pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(1100); return pg.evaluate(LUZ)
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.set_input_files("#veArq", [G]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome==='cinza4.mp4'&&m.dur>0)", timeout=60000)
        pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>m.nome==='cinza4.mp4'))"); pg.wait_for_timeout(1000)
        cid = pg.evaluate(f"{CL}.find(c=>c.tipo==='video').id"); pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(400)
        base = luz(pg, 2.0)
        if nome == "PC":
            ok(pg.evaluate("document.querySelectorAll('#vePropCorpo .ve-kfcor [data-kf^=\"g:\"]').length") >= 10, "PC: ◆ ao lado dos ajustes finos da cor")
            for t, v in ((0, -60), (3.9, 60)):
                pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(300)
                pg.evaluate(f"(()=>{{const i=document.querySelector('#vePropCorpo input[data-p=\"g:expo\"]');i.value={v};i.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"); pg.wait_for_timeout(200)
                if t == 0: pg.evaluate("document.querySelector('#vePropCorpo [data-kf=\"g:expo\"]').click()"); pg.wait_for_timeout(300)
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Ajustar').click()"); pg.wait_for_timeout(400)
            ok(pg.evaluate("!document.getElementById('vaRapK').hidden"), "celular: a barra de Exposição tem o ◆")
            for t, v in ((0, -60), (3.9, 60)):
                pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(300)
                pg.evaluate(f"__video.rapSet('expo', {v})")
                if t == 0: pg.evaluate("document.getElementById('vaRapK').click()"); pg.wait_for_timeout(300)
        kf = pg.evaluate(f"({CL}.find(c=>c.id==='{cid}').kf||{{}})['g:expo']||[]")
        ok(len(kf) == 2 and kf[0]["v"] == -60 and kf[1]["v"] == 60, f"dois pontos de exposição {kf}")
        l0, l1, l2 = luz(pg, 0.2), luz(pg, 2.0), luz(pg, 3.8)
        ok(l0 < l1 - 15 and l1 < l2 - 15, f"prévia clareia aos poucos: {l0} → {l1} → {l2} (sem pontos: {base})")
        if nome == "PC":
            pg.evaluate("__video.sel(null)"); pg.evaluate("__video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(300)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
            arq = f"{S}/corkf_saida.mp4"; open(arq, "wb").write(base64.b64decode(b64)); ls = []
            for t in (0.2, 2.0, 3.8):
                rgb = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", arq, "-frames:v", "1", "-vf", "scale=64:36,crop=2:2:31:17", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
                ls.append(round(sum(rgb[:3]) / 3) if len(rgb) >= 3 else -1)
            ok(ls[0] < ls[1] - 15 and ls[1] < ls[2] - 15, f"arquivo exportado clareia aos poucos: {ls}")
            pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(300)
        pg.evaluate("__video.irPara(2.0)"); pg.wait_for_timeout(300); pg.evaluate("__video.dividir()"); pg.wait_for_timeout(500)
        par = pg.evaluate(f"{CL}.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini).map(c=>((c.kf||{{}})['g:expo']||[]).length)")
        ok(len(par) == 2 and all(n >= 1 for n in par), f"dividir: os dois pedaços ficam com pontos de cor {par}")
        l3 = luz(pg, 3.8); ok(abs(l3 - l2) < 8, f"depois de dividir, o fim continua claro ({l3})")
        pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(400); pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(300)
        if nome == "PC":
            pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}');c.kf=c.kf||{{}};c.kf.x=[{{t:0,v:0}},{{t:3,v:10}}]}})()"); pg.evaluate(f"__video.sel(null);__video.sel('{cid}')"); pg.wait_for_timeout(300)
            pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"kfLimpar\"]').click()"); pg.wait_for_timeout(300)
            st = pg.evaluate(f"(()=>{{const k={CL}.find(c=>c.id==='{cid}').kf||{{}};return {{x:!!k.x,cor:(k['g:expo']||[]).length}}}})()")
            ok(not st["x"] and st["cor"] == 2, f"Tirar o movimento não apaga os pontos de cor {st}")
            pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"kfCorLimpar\"]').click()"); pg.wait_for_timeout(300)
        else:
            pg.evaluate("__video.rapZera('expo')"); pg.wait_for_timeout(300)
        l4, l5 = luz(pg, 0.2), luz(pg, 3.8)
        ok(not pg.evaluate(f"!!({CL}.find(c=>c.id==='{cid}').kf||{{}})['g:expo']") and abs(l4 - l5) < 6, f"sem pontos de cor: a cor fica parada ({l4} / {l5})")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
