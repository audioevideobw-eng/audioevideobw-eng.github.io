#!/usr/bin/env python3
"""VÍDEO PRONTO DIRETO NA GALERIA (04/12, dono no Android: "ao finalizar o render, o arquivo ir direto para a galeria, mantendo a página de compartilhamento").
Confere: (1) Chrome do Android: ao terminar o render o arquivo é BAIXADO sozinho e a tela do vídeo pronto continua aberta; (2) app Android (peça nativa
simulada): o arquivo inteiro chega à BWGaleriaNativa com nome .mp4 e tipo limpo, sem download; (3) app antigo sem a peça: nada é baixado nem compartilhado
sozinho; (4) PC: nada muda (sem download automático). Uso (na raiz): python3 docs/testes/teste_video_galeria.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8907"))
S = "/tmp/teste_galeria"; os.makedirs(S, exist_ok=True); F = f"{S}/k.mp4"
if not os.path.exists(F): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=red:size=640x360:rate=30:d=2", "-f", "lavfi", "-i", "sine=frequency=300:duration=2",
    "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", "-shortest", F], check=True)
AND = "Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
NAT = """(()=>{window.__gal={bytes:0,salvo:null};window.BWGaleriaNativa={versao:()=>1,novo:()=>'0123456789abcdef',pedaco:(id,b)=>{window.__gal.bytes+=atob(b).length;return true},salvar:(id,n,t)=>{window.__gal.salvo=[n,t];return 'ok:Movies/Brightway'}}})()"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, ua, init in (("Chrome Android", AND, ""), ("app Android", AND + " BW-Android", NAT), ("app antigo", AND + " BW-Android", ""), ("PC", None, "")):
        ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block", user_agent=ua, accept_downloads=True)
        ctx.route("**/*", rota); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}" + init); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        bx = []; pg.on("download", lambda d: bx.append(d.suggested_filename)); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "video.html?novo=1&layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.evaluate("__video.P().fmt='16:9'"); pg.set_input_files("#veArq", [F])
        pg.wait_for_function("Object.values(__video.MID).filter(m=>/^k/.test(m.nome)&&m.dur>0).length >= 1", timeout=90000)
        pg.evaluate("__video.addClip(Object.values(__video.MID).filter(m=>/^k/.test(m.nome))[0])"); pg.wait_for_timeout(1200)
        pg.evaluate("window.__veSaida=null; __video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
        pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=240000); pg.wait_for_timeout(2500)
        tam = pg.evaluate("__veSaida.bytes"); txt = pg.evaluate("document.getElementById('veSaidaTxt').textContent")
        ok(pg.evaluate("!document.getElementById('veSaida').hidden"), f"{nome}: a tela do vídeo pronto (salvar/compartilhar) continua aberta")
        if nome == "Chrome Android":
            ok(len(bx) == 1 and bx[0].endswith(".mp4"), f"{nome}: o arquivo foi baixado sozinho ({bx})"); ok("baixado" in txt, f"{nome}: a tela diz que baixou ({txt[-60:]})")
        elif nome == "app Android":
            g = pg.evaluate("window.__gal")
            ok(g["bytes"] == tam and g["salvo"] and g["salvo"][0].endswith(".mp4") and g["salvo"][1] == "video/mp4", f"{nome}: arquivo inteiro na galeria ({g} × {tam})")
            ok("salvo na galeria" in txt and not bx, f"{nome}: a tela diz que salvou, sem download ({txt[-50:]} {bx})")
        else: ok(not bx and "galeria" not in txt and "baixado" not in txt, f"{nome}: nada baixado sozinho ({bx})")
        ok(not er, f"{nome}: sem erro de JS {er[:2]}"); ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
