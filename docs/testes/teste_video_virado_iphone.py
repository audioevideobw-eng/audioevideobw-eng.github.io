#!/usr/bin/env python3
"""TAKE DO iPHONE VIRADO SÓ NO ARQUIVO (22/12/2026, dono no app Android: IMG_3694.MOV saiu de cabeça para baixo e espelhado no render em 4K; a prévia e os
outros takes, certos; o 🩺 não dizia nada). A conferência de posição desistia calada. Aqui o aparelho é imitado (o quadro do motor vira na vertical ao ser
desenhado) junto com cada motivo de a conferência antiga não ver: (1) cena escura; (2) o original dá quadro PRETO nas primeiras leituras; (3) o original
nunca dá quadro e a CAPA resolve; (4) a virada só acontece no canvas do tamanho do vídeo, não no canvas pequeno de leitura; (5) aparelho certo: nada é
mexido. Confere o ARQUIVO contra o FFmpeg. Uso (na raiz): python3 docs/testes/teste_video_virado_iphone.py"""
import os, subprocess, base64, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8941"))
S = "/tmp/teste_virado_iphone"; os.makedirs(S, exist_ok=True)
UA = "Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
def gera(nome, a, b2, c):
    """gravado deitado com giro de 90°, como o iPhone: em pé fica metade a, metade b2 e uma faixa c num canto (sem simetria)"""
    f = f"{S}/{nome}.mp4"
    lav = f"color=c={a}:size=432x480:rate=30:d=3[a];color=c={b2}:size=432x480:rate=30:d=3[b];[b][a]hstack,drawbox=x=0:y=360:w=864:h=120:color={c}:t=fill[v]"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=3", "-filter_complex", lav, "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-preset", "veryfast",
                    "-pix_fmt", "yuv420p", "-g", "15", "-c:a", "aac", "-shortest", f + ".tmp.mp4"], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-display_rotation", "90", "-i", f + ".tmp.mp4", "-c", "copy", f], check=True); os.remove(f + ".tmp.mp4"); return f
CLARO = gera("claro", "red", "blue", "white"); ESCURO = gera("escuro", "0x1a1a1a", "0x222222", "0x282828")
SHIM = """(()=>{const M=%s, D=CanvasRenderingContext2D.prototype.drawImage; window.__pretos=0;
 CanvasRenderingContext2D.prototype.drawImage=function(src,x,y,w,h){ const n=arguments.length, el=src instanceof HTMLVideoElement, med=this.canvas.width<=32&&this.canvas.height<=32;
  if(el&&med&&window.__render&&window.__pretos<M.pretos){window.__pretos++;this.fillStyle='#000';this.fillRect(x,y,w,h);return}
  if(M.vira&&src instanceof ImageBitmap&&!(M.soGrande&&med)){ if(n===9){return D.apply(this,arguments)} const ww=n>=5?w:src.width,hh=n>=5?h:src.height; this.save();this.translate(0,2*y+hh);this.scale(1,-1);D.call(this,src,x,y,ww,hh);this.restore();return }
  return D.apply(this,arguments)} })();"""
def grade(arq):
    out = subprocess.run(["ffmpeg", "-v", "error", "-ss", "1.5", "-i", arq, "-frames:v", "1", "-vf", "scale=4:8", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return list(out[:96])
def igual(a, b, tol): return bool(len(a) == len(b) == 96 and sum(abs(x - y) for x, y in zip(a, b)) / 96 < tol)
CASOS = [("1 cena escura", ESCURO, {"vira": 1, "pretos": 0}, 3, "original"), ("2 original preto nas primeiras leituras", CLARO, {"vira": 1, "pretos": 2}, 30, "original"),
         ("3 original nunca dá quadro (vale a capa)", CLARO, {"vira": 1, "pretos": 99}, 30, "capa"), ("4 vira só no canvas grande", CLARO, {"vira": 1, "soGrande": 1, "pretos": 0}, 30, "original"),
         ("5 aparelho certo", CLARO, {"vira": 0, "pretos": 0}, 30, "")]
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for rt, f, modo, tol, por in CASOS:
        ctx = b.new_context(viewport={"width": 412, "height": 860}, service_workers="block", user_agent=UA, has_touch=True, is_mobile=True); ctx.route("**/*", rota)
        ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}" + (SHIM % json.dumps(modo)))
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(500)
        pg.evaluate("__video.P().fmt='9:16'; VEDiag.iniciar()"); pg.set_input_files("#veArq", [f]); pg.wait_for_function("Object.values(__video.MID).filter(m=>m.tipo==='video'&&m.dur>0&&m.capa).length>=1", timeout=60000)
        pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>m.tipo==='video'))"); pg.wait_for_timeout(700)
        pg.evaluate("window.__render=1; __video.exportar({fps:30, saida:[360,640], mime:'video/mp4'})"); pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=90000)
        b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
        arq = f"{S}/saida{rt[0]}.mp4"; open(arq, "wb").write(base64.b64decode(b64)); g1, g2 = grade(arq), grade(f)
        ok(igual(g1, g2, tol), f"{rt}: o ARQUIVO sai em pé, igual ao take (motor: {pg.evaluate('window.__veRender.motor')} quadros)")
        reg = pg.evaluate("(VEDiag._D().ev||[]).map(e=>JSON.stringify(e)).filter(x=>/motor: /.test(x))"); r = [x for x in reg if "em pé (" in x or "saía" in x or "sem conferir" in x]
        ok(bool(r) and (("corrigido (" + por) in r[-1] if por else "em pé (" in r[-1]), f"{rt}: o 🩺 diz o que a conferência achou ({r[-1][:170] if r else 'nada'})")
        ok(not er, f"{rt}: sem erro de JS {er[:2]}"); ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
raise SystemExit(1 if falhas else 0)
