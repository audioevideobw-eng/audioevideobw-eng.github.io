#!/usr/bin/env python3
"""Teste local (01/12): GRAVADOR DE DIAGNÓSTICO do editor de vídeo (assets/ve-diag.js).
Liga pelo ?diag=1, monta 4 takes, toca com o celular simulado (play lento e procura lenta), provoca uma tela parada,
recarrega a página SEM avisar (simula o iPhone derrubando a página por memória) e confere:
  - a pílula aparece; o relatório traz aparelho, projeto (cada mídia), esperas/procuras, a tela parada e "a página fechou/recarregou sozinha";
  - a gravação continua depois do recarregamento; PARAR abre a janela com o relatório; ENVIAR sem conta avisa; nada quebra o editor.
Uso (na raiz): python3 docs/testes/teste_video_diag.py"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_emendas.py")).read().split("def tempo_real")[0].replace("PORTA = 8879", "PORTA = 8883"))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    for nome, vp in [("celular 390", {"width": 390, "height": 844}), ("PC 1280", {"width": 1280, "height": 800})]:
        ctx = b.new_context(viewport=vp, service_workers="block"); ctx.add_init_script(SIMULA); pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        montar(pg)
        pg.evaluate("localStorage.removeItem('ui_ve_diag'); VEDiag.iniciar()")
        ok(pg.locator("#veDiagPill").is_visible(), f"{nome}: pílula GRAVANDO aparece")
        play(pg, nome)
        pg.evaluate("(()=>{const t=performance.now();while(performance.now()-t<400){}})()"); pg.wait_for_timeout(600)
        r = pg.evaluate("VEDiag.relatorio(false)")
        if nome.startswith("celular"): open("/tmp/diag_exemplo.txt","w").write(pg.evaluate("VEDiag.relatorio(true)"))
        ok("Aparelho:" in r and "Projeto:" in r and "e0.mp4" in r, f"{nome}: relatório com aparelho e as mídias do projeto")
        ok("tela parada" in r, f"{nome}: anotou a tela parada")
        ok("players com endereço" in r and "RESUMO:" in r, f"{nome}: resumo e contagem de players")
        ok("PLACAR (o que pesa)" in r and "LEITURA AUTOMÁTICA" in r and "players abertos: máximo" in r, f"{nome}: placar com a leitura automática")
        # queda: grava, recarrega sem pagehide limpo
        pg.evaluate("(()=>{const d=VEDiag._D();d.limpo=0;localStorage.setItem('ui_ve_diag',JSON.stringify(d));})()")
        pg.evaluate("window.addEventListener('pagehide',e=>{const d=JSON.parse(localStorage.getItem('ui_ve_diag'));d.limpo=0;localStorage.setItem('ui_ve_diag',JSON.stringify(d))})")
        pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(800)
        ok(pg.evaluate("VEDiag.ativo()"), f"{nome}: a gravação continua depois de recarregar")
        r2 = pg.evaluate("VEDiag.relatorio(false)")
        ok("recarregou sozinha" in r2 and "página recarregou sozinha 1" in r2, f"{nome}: anotou a página que caiu e recarregou")
        pg.locator("#veDiagPill button").click(); pg.wait_for_timeout(400)
        ok(pg.locator("#veDiagJan").is_visible() and "DIAGNÓSTICO" in pg.locator("#veDiagJan textarea").input_value(), f"{nome}: PARAR abre o relatório")
        pg.locator("#veDiagJan [data-a=env]").click(); pg.wait_for_timeout(1500)
        ok(len(pg.locator("#veDiagJan [data-msg]").inner_text()) > 3, f"{nome}: ENVIAR responde ({pg.locator('#veDiagJan [data-msg]').inner_text()[:60]})")
        ok(not pg.evaluate("VEDiag.ativo()") and pg.evaluate("localStorage.getItem('ui_ve_diag')") is None, f"{nome}: parou e limpou")
        ok(not erros, f"{nome}: sem erro de JS {erros[:2]}")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
