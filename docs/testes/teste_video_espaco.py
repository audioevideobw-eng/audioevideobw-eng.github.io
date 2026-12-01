#!/usr/bin/env python3
"""Teste local (01/12, dono no PC: "quando importa algo ele fica selecionado e o espaço duplica o vídeo e vai importando"). Clica num item da
biblioteca (fica com o foco), aperta ESPAÇO 3x: nenhum take novo, o play liga/desliga; o mesmo com o foco no ＋ IMPORTAR (não abre o seletor);
num campo de texto o espaço continua escrevendo. Uso (na raiz): python3 docs/testes/teste_video_espaco.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8890"))
f = "/tmp/teste_espaco.mp4"
if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=30:d=4", "-c:v", "libx264", "-pix_fmt", "yuv420p", f], check=True)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.set_input_files("#veArq", [f]); pg.wait_for_selector("#veLib .ve-item[data-mid]", timeout=60000); pg.wait_for_timeout(800)
    pg.click("#veLib .ve-item[data-mid]"); pg.wait_for_timeout(500); n0 = pg.evaluate("__video.P().clips.length")
    ok(n0 == 1, f"tocar no item põe 1 take ({n0})")
    pg.evaluate("document.querySelector('#veLib .ve-item[data-mid]').focus()")
    pg.keyboard.press("Space"); pg.wait_for_timeout(400); t1 = pg.evaluate("__video.tocando()")
    pg.keyboard.press("Space"); pg.wait_for_timeout(300); t2 = pg.evaluate("__video.tocando()")
    pg.keyboard.press("Space"); pg.wait_for_timeout(300); pg.evaluate("__video.parar()")
    n1 = pg.evaluate("__video.P().clips.length")
    ok(n1 == 1, f"ESPAÇO com o item em foco não põe outro take ({n1})"); ok(t1 and not t2, f"ESPAÇO toca e pausa ({t1}, {t2})")
    pg.evaluate("window.__abriu=0; document.getElementById('veArq').addEventListener('click', ()=>{window.__abriu++}); document.getElementById('veImportar').focus()")
    pg.keyboard.press("Space"); pg.wait_for_timeout(300); pg.evaluate("__video.parar()")
    ok(pg.evaluate("window.__abriu") == 0, "ESPAÇO com o ＋ IMPORTAR em foco não abre o seletor de arquivos")
    pg.evaluate("(()=>{const i=document.createElement('input');i.id='tsTxt';document.body.appendChild(i);i.focus()})()"); pg.keyboard.type("a b")
    ok(pg.evaluate("document.getElementById('tsTxt').value") == "a b", "num campo de texto o espaço continua escrevendo")
    ok(not er, f"sem erro de JS {er[:2]}"); b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
