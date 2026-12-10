#!/usr/bin/env python3
"""10/12 (dono): TOUR de primeiro acesso e NOVIDADES na página principal (assets/bw-tour.js). 1280 e 390 px.
Uso: python3 docs/testes/teste_tour.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_f = os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_atalhos.py")
__file__ = _f
exec(open(_f).read().split("with sync_playwright()")[0].replace("PORTA = 8931", "PORTA = 8952"))
with sync_playwright() as p:
    nav = p.chromium.launch()
    for L, H in ((1280, 800), (390, 844)):
        print(f"\n— {L} px")
        ctx = nav.new_context(viewport={"width": L, "height": H}, service_workers="block"); pg = ctx.new_page(); pg.route("**/*", rota)
        erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.add_init_script(INIT)
        pg.goto(BASE + "index.html"); pg.wait_for_timeout(2600)
        ok(pg.locator(".bwt-cam.on").count() == 0, "teste automático comum não recebe o tour sozinho")
        pg.add_init_script("window.__bwTourTeste=1"); pg.goto(BASE + "index.html"); pg.wait_for_timeout(2800)
        ok(pg.locator(".bwt-cam.on").count() == 1 and "BEM-VINDO" in pg.inner_text(".bwt-bal"), "1º acesso: o tour abre sozinho")
        ok(pg.locator(".bwt-bt.pular").is_visible(), "PULAR sempre à vista")
        n = len(pg.evaluate("BWTour.PASSOS")); vistos = []
        for i in range(n - 1):
            pg.click(".bwt-bt.pri"); pg.wait_for_timeout(650)
            t = pg.inner_text(".bwt-t"); vistos.append(t)
            b = pg.locator(".bwt-bal").bounding_box(); ok(b["x"] >= 0 and b["y"] >= 0 and b["x"] + b["width"] <= L + 1 and b["y"] + b["height"] <= H + 1, f"balão na tela: {t}")
            if t == "ESCOLHER É ASSIM":
                ok(pg.locator(".hat-folha.on").count() == 1, "na prática: a lista de atalhos abre no passo dela")
                f = pg.locator(".bwt-furo").bounding_box(); ok(f["width"] > 100, "a lista fica acesa")
                pg.screenshot(path=f"/tmp/tour_{L}_lista.png")
            if t == "SEUS ATALHOS": pg.screenshot(path=f"/tmp/tour_{L}_atalhos.png")
            if t == "MUDAR A APARÊNCIA": ok(pg.locator(".bwt-link").get_attribute("href") == "config.html#cfgAparencia", "passo da aparência leva às Configurações"); pg.screenshot(path=f"/tmp/tour_{L}_aparencia.png")
        ok(pg.locator(".hat-folha.on").count() == 0, "a lista fecha ao sair do passo")
        ok(vistos[-1] == "PRONTO!" and "VOLTAR" not in pg.inner_text(".bwt-pe"), f"chega ao fim ({len(vistos) + 1} passos)")
        pg.click(".bwt-bt.pri"); pg.wait_for_timeout(300)
        o = json.loads(pg.evaluate("localStorage.getItem('ui_tour')")); ok(pg.locator(".bwt-cam.on").count() == 0 and o.get("tour") == 1 and o.get("nov", 0) > 0, f"concluir guarda no aparelho ({o})")
        ok(json.loads(pg.evaluate("localStorage.getItem('ui_home_apps')") or "[]") in ([], ["", "", "", ""]), "o tour não escolhe atalho pela pessoa")
        pg.goto(BASE + "index.html"); pg.wait_for_timeout(2800); ok(pg.locator(".bwt-cam.on").count() == 0, "2º acesso: não aparece de novo")
        # atualização: novidade mais nova que a vista
        pg.evaluate("localStorage.setItem('ui_tour', JSON.stringify({tour:1,nov:1}))"); pg.goto(BASE + "index.html"); pg.wait_for_timeout(2800)
        ok(pg.locator(".bwt-cam.on").count() == 1 and "O QUE HÁ DE NOVO" in pg.inner_text(".bwt-bal"), "depois de atualização: NOVIDADES no 1º acesso")
        pg.screenshot(path=f"/tmp/tour_{L}_nov.png")
        pg.click(".bwt-bt.pri"); pg.wait_for_timeout(500); ok(pg.inner_text(".bwt-t") == pg.evaluate("BWTour.NOVIDADES[0].itens[0].t"), "mostra cada novidade e para que serve")
        pg.click(".bwt-bt.pular"); pg.wait_for_timeout(300)
        ok(json.loads(pg.evaluate("localStorage.getItem('ui_tour')"))["nov"] == pg.evaluate("BWTour.NOVIDADES[0].v"), "pular também marca como visto")
        pg.goto(BASE + "index.html?tour=1"); pg.wait_for_timeout(2800); ok(pg.locator(".bwt-cam.on").count() == 1 and "tour=1" not in pg.url, "REVER O TOUR (?tour=1) abre de novo e limpa o endereço")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(250); ok(pg.locator(".bwt-cam.on").count() == 0, "Esc pula")
        pg.goto(BASE + "config.html"); pg.wait_for_timeout(900); ok(pg.locator('a[href="index.html?tour=1"]').count() == 1 and pg.locator('a[href="index.html?novidades=1"]').count() == 1, "Configurações têm REVER O TOUR e NOVIDADES")
        ok(not erros, f"sem erro de JavaScript ({erros[:2]})")
        ctx.close()
    nav.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
