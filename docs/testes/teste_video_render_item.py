"""Editor de vídeo (14/12, dono: "o adobe tem um processo de render assim… para o PC, crie a função igual"): barra de render na régua,
render do item GUARDADO NO APARELHO (volta depois de recarregar), "usar os itens renderizados" na exportação, Enter renderiza,
RENDERIZAR E SUBSTITUIR (vídeo no lugar do item, com e sem transparência) e RESTAURAR. Google Chrome (H.264 e WebM com transparência)."""
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_fluidez.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8897", "PORTA = 8937"))
F = [0]
def ok(c, t):
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: F[0] += 1
CL = "__video.P().clips"
PIX = "(()=>{const c=document.getElementById('veCv'),d=c.getContext('2d').getImageData(Math.round(c.width*%s),Math.round(c.height*%s),1,1).data;return [d[0],d[1],d[2]]})()"
with sync_playwright() as p:
    exe = "/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None
    b = p.chromium.launch(executable_path=exe, args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1280, "height": 800}, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "motions.html"); pg.wait_for_timeout(600); h0 = pg.locator(".mp-card a.mp-bt").first.get_attribute("href")
    pg.goto(BASE + h0); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(1200)
    href = pg.url
    c = pg.evaluate(f"{CL}[0]"); ok(c and c["tipo"] == "elemento", "motion na linha do tempo")
    pg.evaluate(f"(()=>{{const c={CL}[0]; c.dur=2; __video.tudo(); __video.irPara(1);}})()"); pg.wait_for_timeout(400)
    # barra de render
    ok(pg.locator("#veRegua .ve-rb.y").count() == 1, "régua: barra amarela no item sem render (motions leves ligado)")
    pg.evaluate("__video.moLeve(false); __video.tudo()"); pg.wait_for_timeout(200); ok(pg.locator("#veRegua .ve-rb.r").count() == 1, "régua: barra vermelha com motions leves desligado")
    pg.evaluate("__video.moLeve(true); __video.tudo()")
    # Enter renderiza
    pg.evaluate("document.activeElement && document.activeElement.blur()"); pg.keyboard.press("Enter")
    pg.wait_for_function(f"__video.rcTem({CL}[0].id)", timeout=40000); pg.wait_for_timeout(500)
    ok(pg.locator("#veRegua .ve-rb.g").count() == 1, "Enter renderiza o item e a barra fica verde")
    vivo = pg.evaluate(PIX % (0.5, 0.3))
    # guardado no aparelho: recarrega e volta
    pg.wait_for_timeout(1500); cid = pg.evaluate(f"{CL}[0].id")
    pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
    pg.evaluate("(()=>{const j=document.querySelector('#veEntrada [data-ent=fechar]'); if(j) j.click();})()"); pg.wait_for_timeout(800); print("   reaberto:", pg.evaluate(f"{CL}.map(c=>c.id+':'+c.tipo)"), cid)
    ok(pg.evaluate(f"{CL}.length") == 1 and pg.evaluate(f"{CL}[0].id") == cid, "projeto reaberto com o mesmo item")
    pg.evaluate("__video.irPara(1)")
    try: pg.wait_for_function(f"__video.rcTem('{cid}')", timeout=15000); volta = True
    except Exception: volta = False
    ok(volta and (pg.evaluate(f"__video.rcInfo('{cid}')") or {}).get("disco"), "depois de recarregar, o render voltou do aparelho (sem renderizar de novo)")
    pg.wait_for_timeout(400); dep = pg.evaluate(PIX % (0.5, 0.3)); ok(all(abs(a - b2) <= 40 for a, b2 in zip(vivo, dep)), f"imagem igual depois de voltar ({vivo} × {dep})")
    # usar os itens renderizados na exportação
    pg.evaluate("__video.abrirExportar()"); pg.wait_for_timeout(400); ok(pg.locator("#veExPrev").count() == 1, "janela de exportar oferece USAR OS ITENS JÁ RENDERIZADOS")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(200); pg.evaluate("document.querySelectorAll('.ve-jan [data-fechar]').forEach(b=>b.click())"); pg.wait_for_timeout(200)
    # mexeu: render sai da memória e do aparelho
    pg.evaluate(f"(()=>{{const c={CL}[0]; c.esc=70; __video.tudo();}})()"); pg.wait_for_timeout(600)
    ok(not pg.evaluate(f"__video.rcTem('{cid}')") and pg.locator("#veRegua .ve-rb.y").count() == 1, "mexeu no item: o render sai e a barra volta a amarelo")
    n = pg.evaluate("new Promise(ok=>{const r=indexedDB.open('bw_video_render',1); r.onsuccess=()=>{const q=r.result.transaction('r').objectStore('r').count(); q.onsuccess=()=>ok(q.result)}; r.onerror=()=>ok(-1)})")
    ok(n == 0, f"render velho apagado do aparelho ({n})")
    # RENDERIZAR E SUBSTITUIR — item opaco (tela cheia)
    pg.evaluate(f"(()=>{{const c={CL}[0]; c.esc=100; __video.tudo(); __video.sel(c.id);}})()"); pg.wait_for_timeout(300)
    ok(pg.locator('#vePropCorpo [data-acao="rcSubst"]').count() >= 1, "botão ⇄ RENDERIZAR E SUBSTITUIR nos ajustes")
    opaco = pg.evaluate("__video.rcOpaco()"); pg.evaluate("__video.irPara(1)"); pg.wait_for_timeout(300); antes = pg.evaluate(PIX % (0.5, 0.3))
    pg.evaluate("__video.rcSubstituir()"); pg.wait_for_function(f"{CL}[0].tipo==='video'", timeout=90000); pg.wait_for_timeout(1500)
    c = pg.evaluate(f"{CL}[0]"); m = pg.evaluate(f"(()=>{{const m=__video.MID[{CL}[0].mid]; return {{id:m.id, tipo:m.blob.type, kb:Math.round(m.blob.size/1024), dur:m.dur}}}})()")
    ok(c["tipo"] == "video" and c.get("orig", {}).get("tipo") == "elemento" and abs(c["dur"] - 2) < 0.01, f"item virou vídeo no mesmo lugar, com o original guardado ({m})")
    ok(opaco == (m["id"].startswith("rs-")), f"item opaco={opaco} → {'MP4' if m['id'].startswith('rs-') else 'WebM com transparência'}")
    pg.evaluate("__video.irPara(1)"); pg.wait_for_timeout(1800); novo = pg.evaluate(PIX % (0.5, 0.3))
    ok(all(abs(a - b2) <= 45 for a, b2 in zip(antes, novo)), f"o vídeo mostra a mesma imagem do item ({antes} × {novo})")
    ok(pg.locator("#veRegua .ve-rb.g").count() == 1, "barra verde no item substituído")
    pg.evaluate("__video.rcRestaurar()"); pg.wait_for_timeout(400); c = pg.evaluate(f"{CL}[0]")
    ok(c["tipo"] == "elemento" and "orig" not in c, "RESTAURAR devolve o item editável")
    # item sem nenhuma transparência (fundo de cor, sem entrada/saída suave) → MP4 quadro a quadro
    pg.evaluate(f"(()=>{{const c={CL}[0]; c.mo=c.mo||{{}}; c.mo.fundo='#102040'; c.fin=0; c.fout=0; __video.tudo(); __video.sel(c.id);}})()"); pg.wait_for_timeout(300)
    if pg.evaluate("__video.rcOpaco()"):
        pg.evaluate("__video.rcSubstituir()"); pg.wait_for_function(f"{CL}[0].tipo==='video'", timeout=90000); pg.wait_for_timeout(1200)
        m = pg.evaluate(f"(()=>{{const m=__video.MID[{CL}[0].mid]; return {{id:m.id, tipo:m.blob.type, kb:Math.round(m.blob.size/1024)}}}})()")
        ok(m["id"].startswith("rs-") and "mp4" in m["tipo"], f"item opaco virou MP4 ({m})")
        pg.evaluate("__video.irPara(1)"); pg.wait_for_timeout(1800); cor = pg.evaluate(PIX % (0.02, 0.02)); ok(abs(cor[0] - 16) < 30 and abs(cor[2] - 64) < 40, f"o MP4 mostra o fundo do item ({cor})")
        pg.evaluate("__video.rcRestaurar()"); pg.wait_for_timeout(400)
    else: ok(False, "item com fundo de cor e sem suavização deveria ser opaco")
    pg.evaluate(f"(()=>{{const c={CL}[0]; c.fin=0.05; c.fout=0.25; __video.tudo();}})()")
    # RENDERIZAR E SUBSTITUIR — item com transparência
    pg.evaluate(f"(()=>{{const c={CL}[0]; c.mo=c.mo||{{}}; c.mo.fundo='sem'; __video.tudo(); __video.sel(c.id); __video.irPara(1);}})()"); pg.wait_for_timeout(400)
    ok(pg.evaluate("__video.rcOpaco()") is False, "item SEM FUNDO é reconhecido como transparente")
    pg.evaluate("__video.rcSubstituir()")
    try: pg.wait_for_function(f"{CL}[0].tipo==='video'", timeout=60000); troc = True
    except Exception: troc = False
    if troc:
        pg.wait_for_timeout(1500); mid = pg.evaluate(f"{CL}[0].mid"); ok(mid.startswith("rsa-"), "transparente virou WebM com transparência (conferida)")
        pg.evaluate("__video.irPara(1)"); pg.wait_for_timeout(1800); canto = pg.evaluate(PIX % (0.02, 0.02)); ok(sum(canto) < 12, f"o fundo continua vazado na prévia ({canto})")
    else:
        ok(pg.evaluate(f"{CL}[0].tipo") == "elemento", "navegador sem transparência: o item NÃO foi trocado (fica como estava)")
        print("    (aviso: este navegador não guardou a transparência do WebM)")
    if troc:   # o vídeo substituído sai no arquivo exportado
        import base64, subprocess
        pg.evaluate("localStorage.setItem('ui_ve_render','sem-tocar'); __video.exportar({fps:30, saida:[360,640], mime:'video/mp4'})")
        pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=150000); pg.wait_for_timeout(300)
        b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
        arq = f"{TMP}/rs_saida." + ("mp4" if "mp4" in pg.evaluate("__veSaida.tipo") else "webm"); open(arq, "wb").write(base64.b64decode(b64))
        from PIL import Image
        vals = []
        for t in (0.6, 1.0, 1.5):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", arq, "-frames:v", "1", "-vf", "scale=90:160", f"{TMP}/rs_q.png"], check=False)
            try: vals.append(max(max(c) for c in Image.open(f"{TMP}/rs_q.png").convert("RGB").getdata()))
            except Exception: vals.append(-1)
        ok(all(v > 50 for v in vals), f"o item substituído aparece no vídeo exportado (brilho máximo por quadro {vals})")
    ok(not er, "sem erro de JS " + str(er[:2])); ctx.close(); b.close()
print("FALHAS", F[0]); sys.exit(1 if F[0] else 0)
