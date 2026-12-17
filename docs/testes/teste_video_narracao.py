#!/usr/bin/env python3
"""Teste local (17/12, auditoria; dono: "faça os recursos novos"): GRAVAR NARRAÇÃO pelo microfone.
Microfone de mentira do Chrome (bipe). PC: botão 🎙 NARRAÇÃO; Android: faixa › Áudio › Gravar narração.
Confere: contagem 3-2-1, o vídeo toca junto enquanto grava, ■ PARAR vira um take de som (FALA) na agulha com a duração gravada e som de verdade
(decodifica o arquivo e mede), o volume geral volta depois, e CANCELAR não deixa nada.  Uso (na raiz): python3 docs/testes/teste_video_narracao.py"""
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_emendas.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8879", "PORTA = 8942")
exec(src)
F = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: F.append(m)
NARR = "__video.P().clips.filter(c=>c.narr)"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 800})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", permissions=["microphone"], **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        montar(pg); pg.evaluate("__video.sel(null); __video.irPara(2)"); pg.wait_for_timeout(400)
        if nome == "PC": pg.click("#veNarrar")
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Áudio').click()"); pg.wait_for_timeout(300)
            L = pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].map(b=>b.textContent.trim())"); ok("Gravar narração" in L, f"faixa › Áudio tem Gravar narração {L}")
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Gravar narração').click()")
        pg.wait_for_timeout(300)
        g = pg.evaluate("(()=>{const d=document.getElementById('veNarra');if(!d)return null;const r=d.getBoundingClientRect();return {l:r.left,r:r.right,b:r.bottom,iw:innerWidth,ih:innerHeight,t:d.innerText}})()")
        ok(g and g["l"] >= 0 and g["r"] <= g["iw"] and g["b"] <= g["ih"] and "0:02,0" in g["t"], f"painel da narração abre dentro da tela e diz de onde grava ({g and g['t'][:60]})")
        pg.click("#veNarraBt"); pg.wait_for_timeout(1300)
        ok("Começa em" in pg.inner_text("#veNarraBt"), "contagem antes de gravar")
        pg.wait_for_timeout(2300)
        ok("PARAR" in pg.inner_text("#veNarraBt") and pg.evaluate("__video.tocando()"), "gravando: botão ■ PARAR e o vídeo tocando junto")
        ok(pg.evaluate("__video.mestre().gain.value") == 0, "o som do vídeo fica mudo enquanto grava (sem 'ouvir')")
        pg.wait_for_timeout(2500); pg.click("#veNarraBt")
        pg.wait_for_function(f"{NARR}.length===1", timeout=15000); pg.wait_for_timeout(300)
        c = pg.evaluate(f"(()=>{{const c={NARR}[0];return {{tipo:c.tipo,ini:c.ini,dur:c.dur,tsom:c.tsom,tr:c.trilha,sel:__video.selAtual()&&__video.selAtual().id===c.id}}}})()")
        ok(c["tipo"] == "audio" and abs(c["ini"] - 2) < 0.06 and 2.0 <= c["dur"] <= 3.4 and c["tsom"] == "fala" and c["sel"], f"vira take de som (fala) na agulha com a duração gravada {c}")
        ok(not pg.evaluate("__video.tocando()") and not pg.evaluate("!!document.getElementById('veNarra')") and pg.evaluate("__video.mestre().gain.value") > 0, "parou o play, fechou o painel e o volume voltou")
        rms = pg.evaluate(f"""(async()=>{{const c={NARR}[0],m=__video.MID[c.mid];const ab=await m.blob.arrayBuffer();const a=new OfflineAudioContext(1,48000,48000);const bf=await a.decodeAudioData(ab);const d=bf.getChannelData(0);let s=0;for(const x of d)s+=x*x;return {{rms:Math.sqrt(s/d.length),dur:bf.duration}}}})()""")
        ok(rms["rms"] > 0.005, f"o arquivo gravado tem som ({rms})")
        # cancelar
        pg.evaluate("__video.irPara(6)"); pg.wait_for_timeout(300); pg.evaluate("document.getElementById('veNarrar').click()"); pg.wait_for_timeout(300); pg.click("#veNarraBt"); pg.wait_for_timeout(4500)
        pg.click("#veNarraX"); pg.wait_for_timeout(800)
        ok(pg.evaluate(f"{NARR}.length") == 1 and not pg.evaluate("!!document.getElementById('veNarra')") and not pg.evaluate("__video.tocando()") and pg.evaluate("__video.mestre().gain.value") > 0, "CANCELAR no meio não deixa take, para o play e devolve o som")
        pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(300); ok(pg.evaluate(f"{NARR}.length") == 0, "desfazer tira a narração")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not F else f"❌ {len(F)} falha(s): {F}"))
