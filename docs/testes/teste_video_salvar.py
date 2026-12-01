#!/usr/bin/env python3
"""Teste local (01/12, dono no iPhone: "não está dando opção de salvar o vídeo, só o texto"). O iPhone só oferece SALVAR VÍDEO na folha de
compartilhar quando o arquivo tem tipo limpo ("video/mp4", sem ";codecs=") e a extensão certa. Confere: COMPARTILHAR e (no iPhone) SALVAR VÍDEO
mandam um ARQUIVO com tipo limpo e nome .mp4; no PC o SALVAR continua baixando. Uso (na raiz): python3 docs/testes/teste_video_salvar.py"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8888"))
STUB = """(()=>{window.__comp=[];navigator.canShare=()=>true;navigator.share=async d=>{window.__comp.push((d.files||[]).map(f=>[f.name,f.type,f.size]))}})()"""
PREP = """(()=>{const s=document.getElementById('veSaida');s.hidden=false;s._blob=new Blob([new Uint8Array(2048)],{type:'video/mp4;codecs=avc1.42E01E,mp4a.40.2'});s._nome='meu-video.webm';const a=document.getElementById('veBaixar');a.href=URL.createObjectURL(s._blob);a.download='meu-video.webm'})()"""
IPH = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1"
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, vp, ua in (("iPhone 390", {"width": 390, "height": 797}, IPH), ("PC 1280", {"width": 1280, "height": 900}, None)):
        mob = ua is not None
        ctx = b.new_context(viewport=vp, service_workers="block", is_mobile=mob, has_touch=mob, user_agent=ua, accept_downloads=True)
        ctx.route("**/*", rota); ctx.add_init_script(STUB); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(800)
        pg.evaluate(PREP); pg.wait_for_timeout(200)
        pg.click("#veCompartilhar"); pg.wait_for_timeout(400)
        c = pg.evaluate("window.__comp")
        ok(c and c[-1] and c[-1][0][0] == "meu-video.mp4" and c[-1][0][1] == "video/mp4", f"{nome}: COMPARTILHAR manda o arquivo com tipo limpo e .mp4 ({c})")
        if mob:
            pg.click("#veBaixar"); pg.wait_for_timeout(400); c2 = pg.evaluate("window.__comp")
            ok(len(c2) == 2 and c2[-1][0][1] == "video/mp4", f"{nome}: SALVAR VÍDEO abre a folha do iPhone com o arquivo ({c2})")
        else:
            with pg.expect_download(timeout=5000) as d: pg.click("#veBaixar")
            ok(d.value.suggested_filename.endswith(".webm") or d.value.suggested_filename.endswith(".mp4"), f"{nome}: SALVAR VÍDEO baixa o arquivo ({d.value.suggested_filename})")
            ok(len(pg.evaluate("window.__comp")) == 1, f"{nome}: no PC o SALVAR não abre a folha de compartilhar")
        ok(not er, f"{nome}: sem erro de JS {er[:2]}")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
