#!/usr/bin/env python3
"""Teste local (17/12, dono: "faça os recursos novos na melhor ordem possível"): REENQUADRAR SOZINHO.
Take deitado 16:9 (fundo cinza, quadrado vermelho que anda da esquerda para a direita) num Reels 9:16.
Confere: antes, o quadrado sai do quadro; SEGUIR O MOVIMENTO cria pontos de Movimento (kf.x) que andam junto e deixam o quadrado no centro
da prévia no começo e no fim; o ARQUIVO exportado mostra o quadrado no centro; TIRAR volta como estava; take que já cabe avisa e não muda.
PC: painel REENQUADRAR SOZINHO; celular: faixa › Reenquadrar. (SEGUIR A PESSOA usa o modelo do MediaPipe, baixado da internet: fora deste teste.)
Uso (na raiz): python3 docs/testes/teste_video_reenquadrar.py"""
import os, base64, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_reverso.py")).read().split("\ndef px(pg)")[0].replace("PORTA = 8946", "PORTA = 8952"))
Q = f"{S}/quadrado_anda.mp4"
if not os.path.exists(Q):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=gray:size=640x360:rate=30:d=4", "-f", "lavfi", "-i", "color=c=red:size=60x60:rate=30:d=4",
                    "-filter_complex", "[0:v][1:v]overlay=x='20+t*130':y=150", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", Q], check=True)
CENTRO = "(()=>{const cv=__video.cv(),x=cv.getContext('2d');const d=x.getImageData(Math.floor(cv.width*.5),Math.floor(cv.height*.5),1,1).data;return [d[0],d[1],d[2]]})()"
def centro(pg): return cor(pg.evaluate(CENTRO))
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.set_input_files("#veArq", [Q]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome==='quadrado_anda.mp4'&&m.dur>0)", timeout=60000)
        pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>m.nome==='quadrado_anda.mp4'))"); pg.wait_for_timeout(1000)
        cid = pg.evaluate(f"{CL}.find(c=>c.tipo==='video').id"); pg.evaluate(f"__video.sel('{cid}'); __video.irPara(0.5)"); pg.wait_for_timeout(1200)
        ok(centro(pg) != "red", f"antes: no começo o quadrado está fora do centro ({centro(pg)})")
        if nome == "PC": pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"reqMov\"]').click()")
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            F = pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].map(b=>b.textContent.trim())"); ok("Reenquadrar" in F, "faixa do take tem Reenquadrar")
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Reenquadrar').click()"); pg.wait_for_timeout(500)
            vis = pg.evaluate("(()=>{const b=document.querySelector('[data-acao=\"reqMov\"]');if(!b)return 0;const r=b.getBoundingClientRect();return r.width>0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1})()")
            ok(vis, "celular: Reenquadrar abre os botões, à vista"); pg.evaluate("document.querySelector('[data-acao=\"reqMov\"]').click()")
        pg.wait_for_function(f"!!{CL}.find(c=>c.id==='{cid}').reenq", timeout=120000); pg.wait_for_timeout(600)
        kx = pg.evaluate(f"({CL}.find(c=>c.id==='{cid}').kf||{{}}).x||[]")
        ok(len(kx) >= 8 and kx[0]["v"] > kx[-1]["v"] + 20, f"pontos de Movimento andam junto ({len(kx)} pontos, x de {kx[0]['v'] if kx else '?'} a {kx[-1]['v'] if kx else '?'})")
        res = []
        for t in (0.5, 2.0, 3.5):
            pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(1300); res.append(centro(pg))
        ok(res == ["red", "red", "red"], f"prévia: o quadrado fica no centro no começo, no meio e no fim ({res})")
        if nome == "PC":
            pg.evaluate("__video.sel(null)"); pg.evaluate("__video.exportar({fps:30, saida:[360,640], mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(300)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
            arq = f"{S}/reenq_saida.mp4"; open(arq, "wb").write(base64.b64decode(b64)); cs = []
            for t in (0.5, 3.5):
                rgb = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", arq, "-frames:v", "1", "-vf", "scale=360:640,crop=2:2:179:319", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
                cs.append(cor(list(rgb[:3])) if len(rgb) >= 3 else "?")
            ok(cs == ["red", "red"], f"arquivo exportado: quadrado no centro no começo e no fim ({cs})")
            pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"reqTirar\"]').click()")
        else:
            pg.evaluate("document.querySelector('[data-acao=\"reqTirar\"]').click()")
        pg.wait_for_timeout(500); pg.evaluate("__video.irPara(0.5)"); pg.wait_for_timeout(1200)
        st = pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}');return {{r:!!c.reenq,kf:!!c.kf}}}})()")
        ok(not st["r"] and not st["kf"] and centro(pg) != "red", f"TIRAR volta como estava {st}")
        if nome == "PC":
            pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}');c.encaixe='caber'}})()"); pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(300)
            pg.evaluate("__video.reenquadrar('movimento')"); pg.wait_for_timeout(6000)
            ok(not pg.evaluate(f"!!{CL}.find(c=>c.id==='{cid}').reenq"), "take que já cabe inteiro: não muda nada")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
