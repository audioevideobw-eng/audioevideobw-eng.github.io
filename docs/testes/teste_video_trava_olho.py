"""Editor de vídeo (14/12, relatório do dono): 🔒 cadeado do take, 👁 olho da camada, motion que chega da página MOTIONS já na linha do tempo
e é editável (cor, fundo, tamanho), aviso de mídia só do projeto e CONTROLE DE EFEITOS sem a biblioteca dentro. PC 1280 e celular 390."""
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_fluidez.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8897", "PORTA = 8931"))
F = [0]
def ok(c, t):
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: F[0] += 1
CL = "__video.P().clips"
PIX = "(()=>{const c=document.getElementById('veCv'),d=c.getContext('2d').getImageData(Math.round(c.width*%s),Math.round(c.height*%s),1,1).data;return [d[0],d[1],d[2]]})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1280, "height": 800}, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
    with pg.expect_file_chooser(timeout=5000) as fc: pg.click("#veImportar")
    fc.value.set_files([f"{TMP}/verde.webm"]); pg.wait_for_function("Object.keys(__video.MID).length>=1", timeout=15000); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#veLib [data-mid]').click()"); pg.wait_for_timeout(400)
    cid = pg.evaluate(f"{CL}[0].id"); pg.evaluate("__video.irPara(0.5)"); pg.locator(f'[data-clip="{cid}"]').click(); pg.wait_for_timeout(300)
    # 🔒 cadeado
    ok(pg.locator("#veTrava").is_visible(), "cadeado ao lado da lixeira")
    pg.click("#veTrava"); pg.wait_for_timeout(300); ok(pg.evaluate(f"{CL}[0].trava") == 1, "TRANCAR marca o take")
    ok(pg.locator("#veDestrancar").is_visible(), "ajustes do take trancado mostram só DESTRANCAR")
    r = pg.locator(f'[data-clip="{cid}"]').bounding_box(); ini0 = pg.evaluate(f"{CL}[0].ini")
    pg.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); pg.mouse.down(); pg.mouse.move(r["x"] + r["width"] / 2 + 160, r["y"] + r["height"] / 2, steps=8); pg.mouse.up(); pg.wait_for_timeout(300)
    ok(pg.evaluate(f"{CL}[0].ini") == ini0, "take trancado não se move ao arrastar")
    pg.keyboard.press("Delete"); pg.wait_for_timeout(200); ok(pg.evaluate(f"{CL}.length") == 1, "Delete não apaga o take trancado")
    pg.keyboard.press("Control+k"); pg.wait_for_timeout(200); ok(pg.evaluate(f"{CL}.length") == 1, "Ctrl+K não corta o take trancado")
    pg.locator(f'[data-clip="{cid}"]').click(button="right"); pg.wait_for_timeout(300)
    ok(pg.locator(".bwf-menu button", has_text="Destrancar").count() == 1 and pg.locator(".bwf-menu button", has_text="Esconder o take").count() == 1, "botão direito do take trancado: Destrancar e Esconder")
    pg.locator(".bwf-menu button", has_text="Destrancar").click(); pg.wait_for_timeout(300); ok(not pg.evaluate(f"{CL}[0].trava"), "destrancou pelo menu")
    # 👁 olho da camada
    pg.wait_for_timeout(600); antes = pg.evaluate(PIX % (0.5, 0.5))
    ok(pg.locator('#veRot [data-olho="v1"]').is_visible(), "olho ao lado do alto-falante da camada")
    pg.click('#veRot [data-olho="v1"]'); pg.wait_for_timeout(500); dep = pg.evaluate(PIX % (0.5, 0.5))
    ok(antes[1] > 120 and dep[1] < 40, f"camada escondida some da prévia ({antes} → {dep})")
    pg.click('#veRot [data-olho="v1"]'); pg.wait_for_timeout(500); ok(pg.evaluate(PIX % (0.5, 0.5))[1] > 120, "olho de novo: a camada volta")
    # controle de efeitos sem biblioteca
    ok(pg.locator("#vePropCorpo [data-fxmod]").count() == 0 and pg.locator('#vePropCorpo [data-fxa="lib"]').count() == 1, "CONTROLE DE EFEITOS: só o aplicado + atalho da biblioteca")
    # aviso de mídia só do projeto
    ok(pg.evaluate("(()=>{__veRef.pend; return !document.getElementById('veRefBarra')})()"), "sem aviso de arquivo não achado quando nada falta")
    ok(not er, "sem erro de JS " + str(er[:2])); ctx.close()
    # motion vindo da página MOTIONS
    for larg in (1280, 390):
        ctx = b.new_context(viewport={"width": larg, "height": 800}, service_workers="block", has_touch=larg < 400, is_mobile=larg < 400); ctx.route("**/*", rota)
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "motions.html"); pg.wait_for_timeout(600); href = pg.locator(".mp-card a.mp-bt").first.get_attribute("href")
        ok("motion=vt-" in href, f"{larg}: USAR NO EDITOR leva o motion escolhido ({href})")
        pg.goto(BASE + href); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(1200)
        c = pg.evaluate(f"{CL}[0]"); ok(c and c["tipo"] == "elemento" and c["el"].startswith("mo:vt-") and pg.evaluate("__video.selAtual().id") == c["id"], f"{larg}: o motion já está na linha do tempo e escolhido")
        ok("motion=" not in pg.url, f"{larg}: endereço limpo depois de aplicar")
        if larg > 400:
            ok(pg.locator('#vePropCorpo [data-mo="fundo"]').count() == 1 and pg.locator('#vePropCorpo [data-mofundo="sem"]').count() == 1 and pg.locator('#vePropCorpo [data-acao="moMidia"]').count() == 1, "ajustes do motion: cor, fundo, sem fundo e pôr mídia atrás")
            pg.evaluate("__video.irPara(1)"); pg.wait_for_timeout(300); canto = pg.evaluate(PIX % (0.02, 0.02))
            pg.evaluate(f"(()=>{{const c={CL}[0]; c.esc=50; __video.tudo();}})()"); pg.wait_for_timeout(300); canto2 = pg.evaluate(PIX % (0.02, 0.02))
            ok(sum(canto) > 20 and sum(canto2) < 8, f"tamanho 50%: o motion de tela encolhe ({canto} → {canto2})")
            pg.evaluate(f"(()=>{{const c={CL}[0]; c.esc=100; __video.tudo(); __video.sel(c.id);}})()"); pg.wait_for_timeout(300)
            pg.click('#vePropCorpo [data-mofundo="sem"]'); pg.wait_for_timeout(300); ok(pg.evaluate(f"{CL}[0].mo.fundo") == "sem" and sum(pg.evaluate(PIX % (0.02, 0.02))) < 8, "SEM FUNDO deixa o fundo transparente")
        # ⚡ render do item: guardado na memória, play leve, sai sozinho quando o item muda
        pg.evaluate(f"(()=>{{const c={CL}[0]; if(c.mo) delete c.mo.fundo; c.esc=100; __video.tudo(); __video.irPara(1.5);}})()"); pg.wait_for_timeout(400); vivo = pg.evaluate(PIX % (0.5, 0.5))
        pg.evaluate(f"__video.rcFazer([{CL}[0]])"); pg.wait_for_function(f"__video.rcTem({CL}[0].id)", timeout=40000); pg.wait_for_timeout(400); pronto = pg.evaluate(PIX % (0.5, 0.5))
        ok(all(abs(a - b2) <= 40 for a, b2 in zip(vivo, pronto)), f"{larg}: item renderizado mostra a mesma imagem ({vivo} × {pronto})")
        ok(pg.locator("#veFaixas .bd", has_text="pronto").count() == 1, f"{larg}: selo ⚡ pronto no item da linha do tempo")
        pg.evaluate(f"(()=>{{const c={CL}[0]; c.esc=60; __video.tudo();}})()"); pg.wait_for_timeout(400); ok(not pg.evaluate(f"__video.rcTem({CL}[0].id)"), f"{larg}: mexeu no item, o render sai sozinho")
        ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0 and not er, f"{larg}: sem estouro nem erro " + str(er[:1])); ctx.close()
    b.close()
print("✅ 0 falhas" if not F[0] else f"FALHAS: {F[0]}"); sys.exit(1 if F[0] else 0)
