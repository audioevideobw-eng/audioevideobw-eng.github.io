"""Editor de vídeo (14/12, dono: "ainda não consigo trocar as áreas por vídeos e fotos… como no Álbum 3D"): ÁREAS DE MÍDIA dos motions de tela.
＋ PÔR FOTOS E VÍDEOS NAS ÁREAS → tocar nas mídias da biblioteca; ordem ↑ ↓, tirar, zoom, quantidade (anel e grades); a foto aparece DENTRO do cartão
(pixel), acompanha o cartão que anda (roleta), o vídeo da área anda com o tempo e tudo continua depois de recarregar. PC 1280 e celular 390."""
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_fluidez.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8897", "PORTA = 8941"))
from PIL import Image
for nome, cor in (("ar-vermelha", (230, 30, 30)), ("ar-azul", (30, 60, 230)), ("ar-amarela", (240, 220, 20))): Image.new("RGB", (300, 400), cor).save(f"{TMP}/{nome}.png")
F = [0]
def ok(c, t):
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: F[0] += 1
CL = "__video.P().clips"
PIX = "(()=>{const c=document.getElementById('veCv'),d=c.getContext('2d').getImageData(Math.round(c.width*%s),Math.round(c.height*%s),1,1).data;return [d[0],d[1],d[2]]})()"
def cor(p):
    r, g, b = p
    return "vermelha" if r > 150 and g < 110 and b < 110 else "azul" if b > 150 and r < 110 else "amarela" if r > 170 and g > 150 and b < 110 else "verde" if g > 120 and r < 110 and b < 110 else "outra"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        ctx = b.new_context(viewport={"width": larg, "height": 800}, service_workers="block", has_touch=larg < 400, is_mobile=larg < 400); ctx.route("**/*", rota)
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?motion=vt-roleta"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(1200)
        c = pg.evaluate(f"{CL}[0]"); ok(c and c["el"] == "mo:vt-roleta", f"{larg}: motion da roleta na linha do tempo")
        pg.set_input_files("#veArq", [f"{TMP}/ar-vermelha.png", f"{TMP}/ar-azul.png", f"{TMP}/ar-amarela.png", f"{TMP}/verde.webm"])
        pg.wait_for_function("Object.keys(__video.MID).length>=4", timeout=20000); pg.wait_for_timeout(500)
        cid = c["id"]; pg.evaluate(f"__video.sel('{cid}'); __video.irPara(5.5)"); pg.wait_for_timeout(400)
        if larg > 400:
            ok(pg.locator('#vePropCorpo [data-acao="moArea"]').count() == 1, "ajustes do motion têm ＋ PÔR FOTOS E VÍDEOS NAS ÁREAS")
            pg.click('#vePropCorpo [data-acao="moArea"]'); pg.wait_for_timeout(300)
            for nome in ("ar-vermelha", "ar-azul", "ar-amarela"):
                pg.evaluate(f"(()=>{{const m=Object.values(__video.MID).find(m=>m.nome.indexOf('{nome}')===0); document.querySelector('#veLib [data-mid=\"'+m.id+'\"]').click();}})()"); pg.wait_for_timeout(350)
            ok(pg.evaluate(f"{CL}.length") == 1 and len(pg.evaluate(f"{CL}[0].mo.midias")) == 3, "tocar nas mídias põe nas áreas (não cria take na linha do tempo)")
            pg.click('#vePropCorpo [data-acao="moArea"]'); pg.wait_for_timeout(200); ok(pg.evaluate("__video.moAreaModo()") == "", "✓ PRONTO sai do modo")
        else:
            pg.evaluate(f"(()=>{{const c={CL}[0], n=['ar-vermelha','ar-azul','ar-amarela']; c.mo=c.mo||{{}}; c.mo.midias=n.map(x=>Object.values(__video.MID).find(m=>m.nome.indexOf(x)===0).id); __video.tudo();}})()")
        pg.wait_for_timeout(600); ok(pg.evaluate(f"__video.moAreas('{cid}')") >= 5, f"{larg}: o motion informa quantas áreas tem ({pg.evaluate(f'__video.moAreas(chr)'.replace('chr', repr(cid)))})")
        meio = cor(pg.evaluate(PIX % (0.5, 0.5))); ok(meio in ("vermelha", "azul", "amarela"), f"{larg}: a mídia aparece DENTRO do cartão do meio ({meio})")
        canto = pg.evaluate(PIX % (0.5, 0.95)); ok(cor(canto) == "outra", f"{larg}: fora dos cartões nada mudou ({canto})")
        # a foto acompanha o cartão que anda: no fim da roleta o cartão do meio é sempre o mesmo
        pg.evaluate("__video.irPara(4.6)"); pg.wait_for_timeout(300); a1 = cor(pg.evaluate(PIX % (0.5, 0.5))); pg.evaluate("__video.irPara(6)"); pg.wait_for_timeout(300); a2 = cor(pg.evaluate(PIX % (0.5, 0.5)))
        ok(a1 == a2 and a1 != "outra", f"{larg}: a foto fica presa ao cartão sorteado ({a1} → {a2})")
        # ordem e tirar
        if larg > 400:
            pg.evaluate("__video.irPara(5.5)"); pg.wait_for_timeout(300); antes = cor(pg.evaluate(PIX % (0.5, 0.5))); ord0 = pg.evaluate(f"{CL}[0].mo.midias")
            pg.locator('#vePropCorpo [data-moar="dn"]').first.click(); pg.wait_for_timeout(400); ord1 = pg.evaluate(f"{CL}[0].mo.midias")
            ok(ord1[0] == ord0[1] and ord1[1] == ord0[0], "↓ troca a ordem das mídias")
            pg.locator('#vePropCorpo [data-moar="del"]').first.click(); pg.wait_for_timeout(400); ok(len(pg.evaluate(f"{CL}[0].mo.midias")) == 2, "✕ tira a mídia das áreas")
            pg.locator('#vePropCorpo [data-mon="azoom"]').fill("200"); pg.wait_for_timeout(300); ok(pg.evaluate(f"{CL}[0].mo.azoom") == 200, "zoom da mídia na área")
        # vídeo numa área: anda com o tempo
        pg.evaluate(f"(()=>{{const c={CL}[0]; c.mo.midias=[Object.values(__video.MID).find(m=>m.tipo==='video').id]; __video.tudo(); __video.irPara(5.5);}})()")
        try: pg.wait_for_function("(()=>{const c=document.getElementById('veCv'),d=c.getContext('2d').getImageData(Math.round(c.width*.5),Math.round(c.height*.5),1,1).data;return d[1]>120&&d[0]<110&&d[2]<110})()", timeout=8000); vd = True
        except Exception: vd = False
        ok(vd, f"{larg}: VÍDEO dentro da área do motion ({pg.evaluate(PIX % (0.5, 0.5))})")
        # quantidade (anel 3D)
        pg.evaluate(f"(()=>{{const c={CL}[0]; c.el='mo:vt-anel3d'; c.mo.midias=Object.values(__video.MID).filter(m=>m.tipo==='imagem').map(m=>m.id); delete c.mo.aqtd; __video.tudo(); __video.sel(c.id); __video.irPara(1);}})()"); pg.wait_for_timeout(500)
        n8 = pg.evaluate(f"__video.moAreas('{cid}')")
        if larg > 400:
            ok(pg.locator('#vePropCorpo [data-mon="aqtd"]').count() == 1, "anel 3D oferece QUANTIDADE DE ÁREAS")
            pg.locator('#vePropCorpo [data-mon="aqtd"]').fill("12"); pg.wait_for_timeout(400)
        else: pg.evaluate(f"(()=>{{const c={CL}[0]; c.mo.aqtd=12; __video.tudo();}})()"); pg.wait_for_timeout(400)
        ok(pg.evaluate(f"{CL}[0].mo.aqtd") == 12 and pg.evaluate(f"__video.moAreas('{cid}')") >= 12, f"{larg}: quantidade 12 → o anel desenha 12 áreas (antes {n8})")
        # guardado: recarrega e continua
        pg.wait_for_timeout(1200); pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.evaluate("(()=>{const j=document.querySelector('#veEntrada [data-ent=fechar]'); if(j) j.click();})()"); pg.wait_for_timeout(900)
        c2 = pg.evaluate(f"{CL}[0]"); ok(c2 and c2.get("mo", {}).get("midias") and len(c2["mo"]["midias"]) == 3, f"{larg}: depois de recarregar as mídias das áreas continuam")
        pg.evaluate("__video.irPara(1)"); pg.wait_for_timeout(900); cores = {cor(pg.evaluate(PIX % (x, 0.5))) for x in (0.3, 0.4, 0.5, 0.6, 0.7)}
        ok(cores & {"vermelha", "azul", "amarela"}, f"{larg}: e aparecem de novo na prévia ({cores})")
        if larg > 400:   # o vídeo da área sai no render do item e no arquivo exportado
            import base64, subprocess
            pg.evaluate(f"(()=>{{const c={CL}[0]; c.el='mo:vt-roleta'; c.dur=1.5; delete c.mo.aqtd; c.mo.midias=[Object.values(__video.MID).find(m=>m.tipo==='video').id]; __video.tudo(); __video.irPara(0.7);}})()"); pg.wait_for_timeout(1500)
            pg.evaluate(f"__video.rcFazer([{CL}[0]])"); pg.wait_for_function(f"__video.rcTem({CL}[0].id)", timeout=60000); pg.wait_for_timeout(400)
            verdes = pg.evaluate("(()=>{const c=document.getElementById('veCv'),w=c.width,d=c.getContext('2d').getImageData(0,Math.round(c.height*.5),w,1).data;let n=0;for(let i=0;i<w;i++)if(d[i*4+1]>120&&d[i*4]<110&&d[i*4+2]<110)n++;return n/w})()")
            ok(verdes > 0.2, f"render do item: o vídeo da área está nos quadros guardados ({verdes:.2f} da linha é do vídeo)")
            pg.evaluate("localStorage.setItem('ui_ve_render','sem-tocar'); __video.exportar({fps:30, saida:[360,640], mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=150000); pg.wait_for_timeout(300)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
            arq = f"{TMP}/ar_saida." + ("mp4" if "mp4" in pg.evaluate("__veSaida.tipo") else "webm"); open(arq, "wb").write(base64.b64decode(b64)); fr = []
            for t in (0.3, 0.8, 1.2):
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", arq, "-frames:v", "1", "-vf", "scale=90:160", f"{TMP}/ar_q.png"], check=False)
                try: px = list(Image.open(f"{TMP}/ar_q.png").convert("RGB").getdata()); fr.append(round(sum(1 for (r, g, b2) in px[90 * 80:90 * 81] if g > 110 and r < 120 and b2 < 120) / 90, 2))
                except Exception: fr.append(-1)
            ok(all(v > 0.2 for v in fr), f"vídeo exportado: o vídeo da área aparece em todos os quadros conferidos ({fr})")
        ok(not er, f"{larg}: sem erro de JS " + str(er[:2])); ctx.close()
    b.close()
print("✅ 0 falhas" if not F[0] else f"FALHAS {F[0]}"); sys.exit(1 if F[0] else 0)
