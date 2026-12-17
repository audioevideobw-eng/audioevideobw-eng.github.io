#!/usr/bin/env python3
"""QUADRO VIRADO PELO APARELHO (17/12, dono no app Android, com o vídeo exportado: takes do WhatsApp e da câmera saíam de CABEÇA PARA BAIXO no render e
"viravam" parados na prévia). Aqui o defeito do aparelho é IMITADO: dentro do motor, converter um quadro do decodificador (createImageBitmap com redução
e/ou drawImage) devolve a imagem espelhada na vertical. Take sem simetria (vermelho, azul e faixa branca), em pé e gravado deitado com giro de 90°.
Confere contra o quadro que o FFmpeg mostra: (1) parado, o quadro do motor sai certo; (2) o vídeo exportado sai certo; (3) sem o defeito nada é mexido;
(4) o motor avisa que o aparelho virava; (5) aparelho que não deixa ler os pixels do quadro: a conferência da página (quadro do motor × <video>) desvira. Uso (na raiz): python3 docs/testes/teste_video_virado.py"""
import os, subprocess, base64, json
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8932"))
S = "/tmp/teste_virado"; os.makedirs(S, exist_ok=True)
def gera(nome, giro):
    f = f"{S}/{nome}.mp4"
    if giro: lav = "color=c=red:size=432x480:rate=30:d=4[a];color=c=blue:size=432x480:rate=30:d=4[b];[b][a]hstack,drawbox=x=0:y=360:w=864:h=120:color=white:t=fill[v]"
    else: lav = "color=c=red:size=480x432:rate=30:d=4[a];color=c=blue:size=480x432:rate=30:d=4[b];[a][b]vstack,drawbox=x=0:y=0:w=120:h=864:color=white:t=fill[v]"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=4", "-filter_complex", lav, "-map", "[v]", "-map", "0:a",
                    "-c:v", "libx264", "-profile:v", "baseline", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "120", "-c:a", "aac", "-shortest", f + ".tmp.mp4"], check=True)
    if giro: subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-display_rotation", "90", "-i", f + ".tmp.mp4", "-c", "copy", f], check=True)
    else: os.replace(f + ".tmp.mp4", f)
    return f
SHIM = """(()=>{const M=%s; if(!M.b&&!M.a)return; if(M.semCopy&&typeof VideoFrame!=='undefined')VideoFrame.prototype.copyTo=function(){return Promise.reject(new Error('sem leitura'))};
 const D=OffscreenCanvasRenderingContext2D.prototype.drawImage;
 if(M.b)OffscreenCanvasRenderingContext2D.prototype.drawImage=function(src,x,y,w,h){ if(typeof VideoFrame!=='undefined'&&src instanceof VideoFrame&&arguments.length===5){this.save();this.translate(0,2*y+h);this.scale(1,-1);const r=D.call(this,src,x,y,w,h);this.restore();return r} return D.apply(this,arguments)};
 const C=self.createImageBitmap;
 if(M.a)self.createImageBitmap=async function(src,o){ const bm=await C.call(self,src,o); if(typeof VideoFrame!=='undefined'&&src instanceof VideoFrame&&o&&o.resizeWidth){const oc=new OffscreenCanvas(bm.width,bm.height),g=oc.getContext('2d');g.translate(0,bm.height);g.scale(1,-1);D.call(g,bm,0,0);bm.close();return oc.transferToImageBitmap()} return bm};
})();\n"""
UA = "Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
def grade(arq):
    out = subprocess.run(["ffmpeg", "-v", "error", "-ss", "2", "-i", arq, "-frames:v", "1", "-vf", "scale=4:8", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return [out[i] for i in range(96)]
def igual(a, b): return bool(a and b and len(a) == len(b) and sum(abs(x - y) for x, y in zip(a, b)) / len(a) < 30)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for modo, rot in [({"a": 1, "b": 1}, "os dois jeitos viram"), ({"a": 1, "b": 0}, "só o bitmap vira"), ({"a": 0, "b": 1}, "só o desenho vira"), ({"a": 1, "b": 1, "semCopy": 1}, "sem leitura de pixels (a página confere)"), ({"a": 0, "b": 0}, "aparelho certo")]:
        for nome, giro in [("pe", 0), ("deitado", 1)]:
            f = gera(nome, giro); rt = f"{rot} · take {nome}"; ref = grade(f)
            ctx = b.new_context(viewport={"width": 412, "height": 860}, service_workers="block", user_agent=UA, has_touch=True, is_mobile=True)
            ctx.route("**/*", rota)
            def trab(route, _rq=None, modo=modo):
                route.fulfill(status=200, content_type="application/javascript", body=(SHIM % json.dumps(modo)) + open("assets/ve-motor-worker.js", encoding="utf-8").read())
            ctx.route("**/ve-motor-worker.js*", trab)
            ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}" + ((SHIM % json.dumps(modo)) if modo.get("semCopy") else ""))
            pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
            pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
            pg.evaluate("__video.P().fmt='9:16'"); pg.set_input_files("#veArq", [f])
            pg.wait_for_function(f"Object.values(__video.MID).filter(m=>/^{nome}/.test(m.nome)&&m.dur>0).length >= 1", timeout=60000)
            mid = pg.evaluate(f"Object.values(__video.MID).find(m=>/^{nome}/.test(m.nome)).id"); pg.evaluate(f"__video.addClip(__video.MID['{mid}'])"); pg.wait_for_timeout(900)
            q = pg.evaluate(f"""(async()=>{{const m=__video.MID['{mid}']; const i=await VEMotor.abrir('tst',m.blob); if(!i) return null; const q=await VEMotor.exato('tst',2,6000); if(!q) return null;
               const c=document.createElement('canvas'); c.width=80; c.height=160; const g=c.getContext('2d'); g.drawImage(q.el,0,0,80,160); const d=g.getImageData(0,0,80,160).data; const o=[]; for(let y=0;y<8;y++)for(let x=0;x<4;x++){{let s=[0,0,0];for(let a=0;a<20;a++)for(let b=0;b<20;b++){{const k=((y*20+a)*80+x*20+b)*4;s[0]+=d[k];s[1]+=d[k+1];s[2]+=d[k+2]}}o.push(Math.round(s[0]/400),Math.round(s[1]/400),Math.round(s[2]/400))}} VEMotor.fechar('tst'); return [q.w,q.h,o] }})()""")
            if not modo.get("semCopy"): ok(bool(q) and q[1] > q[0] and igual(q[2], ref), f"{rt}: parado, o quadro do motor sai igual ao do take, em pé ({q and q[:2]})")
            pg.evaluate("__video.exportar({fps:30, saida:[360,640], mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
            arq = f"{S}/saida.mp4"; open(arq, "wb").write(base64.b64decode(b64)); r = pg.evaluate("window.__veRender")
            ok(r["motor"] >= 100 and igual(grade(arq), ref), f"{rt}: o vídeo exportado sai igual ao take, em pé ({r['motor']} quadros do motor)")
            vir = pg.evaluate("(VEMotor.estat().virados||0)")
            if modo.get("semCopy"): ok(vir == 0, f"{rt}: (a conferência do motor não pôde ler os pixels: {vir})")
            elif modo["a"] or modo["b"]: ok(vir >= 1, f"{rt}: o motor percebeu que o aparelho virava ({vir}×)")
            else: ok(vir == 0, f"{rt}: nada foi desvirado à toa ({vir})")
            ok(not er, f"{rt}: sem erro de JS {er[:2]}")
            ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
raise SystemExit(1 if falhas else 0)
