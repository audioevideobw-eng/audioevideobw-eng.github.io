"""MÁSCARA NO ARQUIVO EXPORTADO (22/12): take cinza de 4 s, máscara retângulo (só a área) com ◆ de posição: começa à esquerda e termina à direita.
Confere no ARQUIVO (ffmpeg): no começo a esquerda tem imagem e a direita está preta; no fim, o contrário.
Uso (na raiz): python3 docs/testes/teste_video_mascara_export.py"""
import os, base64, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_reverso.py")).read().split("\ndef px(pg)")[0].replace("PORTA = 8946", "PORTA = 8956"))
G = f"{S}/cinza4.mp4"
if not os.path.exists(G):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x808080:size=640x360:rate=30:d=4", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", G], check=True)
LUZ = "(()=>{const cv=__video.cv(),x=cv.getContext('2d');const d=x.getImageData(Math.floor(cv.width*.5),Math.floor(cv.height*.5),1,1).data;return Math.round((d[0]+d[1]+d[2])/3)})()"
def luz(pg, t): pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(1100); return pg.evaluate(LUZ)
with sync_playwright() as p:
    b = p.chromium.launch()
    cx = b.new_context(service_workers="block", viewport={"width": 1280, "height": 900}); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.set_input_files("#veArq", [G]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome==='cinza4.mp4'&&m.dur>0)", timeout=60000)
    pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>m.nome==='cinza4.mp4'))"); pg.wait_for_timeout(1000)
    cid = pg.evaluate(f"{CL}.find(c=>c.tipo==='video').id"); pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(400)
    pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}');c.selm={{forma:'ret',cx:25,cy:50,w:30,h:60,rot:0,raio:0,borda:0,modo:'so'}};c.kf=Object.assign(c.kf||{{}},{{'m:cx':[{{t:0,v:25}},{{t:3.9,v:75}}]}});__video.desenhar()}})()")
    pg.evaluate("__video.sel(null)"); pg.evaluate("__video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
    pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(300)
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    arq = f"{S}/mascara_saida.mp4"; open(arq, "wb").write(base64.b64decode(b64))
    def px(t, x):
        rgb = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", arq, "-frames:v", "1", "-vf", f"scale=64:36,crop=2:2:{x}:17", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        return round(sum(rgb[:3]) / 3) if len(rgb) >= 3 else -1
    a = (px(0.2, 15), px(0.2, 47)); z = (px(3.7, 15), px(3.7, 47)); m = px(2.0, 31)
    ok(a[0] > 90 and a[1] < 30, f"arquivo, começo: imagem à esquerda ({a[0]}) e preto à direita ({a[1]})")
    ok(z[0] < 30 and z[1] > 90, f"arquivo, fim: preto à esquerda ({z[0]}) e imagem à direita ({z[1]})")
    ok(m > 90, f"arquivo, meio do take: a máscara está no meio ({m})")
    ok(not er, f"sem erro de página {er[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}")); raise SystemExit(1 if falhas else 0)
