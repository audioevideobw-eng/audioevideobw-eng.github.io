#!/usr/bin/env python3
"""Teste local (17/12, auditoria do editor; dono: "sim" + decisões): os 4 consertos da v125.
1) VELOCIDADE empurra/puxa o resto da linha do tempo: 0,5× não fica por baixo do take seguinte e 2× não deixa buraco;
   a prévia no meio da câmera lenta mostra o take lento e o ARQUIVO exportado sai com as 4 cores na ordem, sem preto e com a duração nova.
2) TEXTO novo aparece na prévia logo na agulha (antes nascia invisível pela entrada suave).
3) APAGAR fecha o espaço em todos os aparelhos (Delete e botões); Shift+Delete / "Apagar e manter o espaço" deixa o espaço.
4) CELULAR: Dividir, Cortar o começo/fim, Apagar e Trancar só na barra ao lado da prévia (nem na faixa nem no menu Mais).
Uso (na raiz): python3 docs/testes/teste_video_auditoria.py"""
import os, base64, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_render.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8893", "PORTA = 8941"))
CL = "__video.P().clips"
def lista(pg): return pg.evaluate(f"{CL}.filter(c=>c.tipo!=='audio').map(c=>[c.tipo,c.trilha,+c.ini.toFixed(2),+c.dur.toFixed(2)]).sort((a,b)=>a[2]-b[2])")
def sobrepoe(L):
    por = {}
    for t, tr, ini, dur in L: por.setdefault(tr, []).append((ini, ini + dur))
    return any(b[0] < a[1] - 0.02 for v in por.values() for a, b in zip(sorted(v), sorted(v)[1:]))
def montar(pg):
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.evaluate("__video.P().fmt='16:9'")
    pg.set_input_files("#veArq", [f"{S}/k{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    for mid in pg.evaluate("Object.values(__video.MID).filter(m=>/^k\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)"): pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.wait_for_timeout(1500)
    return pg.evaluate(f"{CL}.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini).map(c=>c.id)")
PX = "(()=>{const cv=__video.cv(),x=cv.getContext('2d');const d=x.getImageData(Math.floor(cv.width*.5),Math.floor(cv.height*.12),1,1).data;return [d[0],d[1],d[2]]})()"
def cor(rgb):
    r, g, b = rgb
    return "red" if r > 150 and g < 90 and b < 90 else "lime" if g > 150 and r < 90 and b < 90 else "cyan" if b > 150 and g > 150 and r < 90 else "yellow" if r > 150 and g > 150 and b < 90 else "preto" if max(rgb) < 20 else "?"
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        v = montar(pg)
        pg.evaluate("__video.irPara(5.2)"); pg.evaluate("__video.addTexto()"); pg.evaluate("__video.sel(null)"); pg.wait_for_timeout(300)   # texto depois do 1º take
        # 1) velocidade
        pg.evaluate(f"__video.mudarVel({CL}.find(c=>c.id==='{v[0]}'),0.5)"); pg.wait_for_timeout(300); L = lista(pg)
        vids = [x for x in L if x[0] == "video"]
        ok(not sobrepoe(L) and [x[2] for x in vids] == [0, 6, 9, 12], f"0,5×: os takes seguintes andam (sem sobrepor) {vids}")
        tx = [x for x in L if x[0] == "texto"][0]; ok(abs(tx[2] - 8.2) < 0.05, f"0,5×: o texto que vinha depois andou junto ({tx[2]} s)")
        pg.evaluate("__video.irPara(4.5)"); pg.wait_for_timeout(1500); c45 = cor(pg.evaluate(PX))
        ok(c45 == "red", f"0,5×: em 4,5 s a prévia mostra o take lento, não o seguinte ({c45})")
        pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(300)
        ok([x[2] for x in lista(pg) if x[0] == "video"] == [0, 3, 6, 9], "desfazer volta tudo ao lugar")
        pg.evaluate(f"__video.mudarVel({CL}.find(c=>c.id==='{v[0]}'),2)"); pg.wait_for_timeout(300); L = lista(pg)
        ok(pg.evaluate("__video.buracos().length") == 0 and [x[2] for x in L if x[0] == "video"] == [0, 1.5, 4.5, 7.5], f"2×: nada de buraco, os seguintes vêm para trás {[x for x in L if x[0]=='video']}")
        pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(300)
        # 2) texto aparece na hora
        pg.evaluate("__video.irPara(1.0)"); pg.wait_for_timeout(1200)
        brancos = "(()=>{const cv=__video.cv(),x=cv.getContext('2d'),d=x.getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=0;i<d.length;i+=16)if(d[i]>235&&d[i+1]>235&&d[i+2]>235)n++;return n})()"
        n0 = pg.evaluate(brancos); pg.evaluate("__video.addTexto()"); pg.wait_for_timeout(700); n1 = pg.evaluate(brancos)
        ok(n1 > n0 + 30, f"texto novo aparece na prévia logo na agulha (pixels brancos {n0} → {n1})")
        pg.evaluate("__video.apagar(true)"); pg.wait_for_timeout(300)
        # 3) apagar
        pg.evaluate(f"__video.sel('{v[1]}')"); pg.evaluate("document.getElementById('veApagar').click()") if nome == "PC" else pg.evaluate("document.getElementById('vaLExc').click()")
        pg.wait_for_timeout(300); ok(pg.evaluate("__video.buracos().length") == 0 and len([x for x in lista(pg) if x[0] == "video"]) == 3, "apagar pelo botão fecha o espaço")
        pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(300)
        if nome == "PC":
            pg.evaluate(f"__video.sel('{v[1]}')"); pg.mouse.click(5, 5); pg.evaluate(f"__video.sel('{v[1]}')"); pg.keyboard.press("Delete"); pg.wait_for_timeout(300)
            ok(pg.evaluate("__video.buracos().length") == 0 and len([x for x in lista(pg) if x[0] == "video"]) == 3, "Delete fecha o espaço")
            pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(300); pg.evaluate(f"__video.sel('{v[1]}')"); pg.keyboard.press("Shift+Delete"); pg.wait_for_timeout(300)
            ok(pg.evaluate("(__video.buracos()[0]||[])[0]") == 3 and len([x for x in lista(pg) if x[0] == "video"]) == 3, f"Shift+Delete apaga e mantém o espaço ({pg.evaluate('JSON.stringify(__video.buracos())')})")
            pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(300)
        # 4) celular: um lugar só
        if nome == "Android":
            pg.evaluate(f"__video.sel('{v[0]}'); VEApp.faixa()"); pg.wait_for_timeout(300)
            F = pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].map(b=>b.textContent.trim())")
            ok(not any(x in F for x in ("Dividir", "Excluir", "Apagar", "Aparar início", "Cortar o começo", "Cortar o fim")) and "Mais" in F, f"faixa sem as ações da barra ao lado {F}")
            lado = pg.evaluate("[...document.querySelectorAll('#vaLado button')].map(b=>b.title)")
            ok(lado == ["Dividir", "Cortar o começo", "Cortar o fim", "Apagar", "Trancar o take"] or (len(lado) == 5 and lado[0] == "Dividir" and lado[3] == "Apagar"), f"barra ao lado: {lado}")
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Mais').click()"); pg.wait_for_timeout(400)
            M = pg.evaluate("[...document.querySelectorAll('.bwf-menu button')].map(b=>b.textContent.replace(/\\s+/g,' ').trim())")
            ok(M and not any(x.startswith(("✂ Dividir", "⧉ Duplicar", "⇤ Cortar o começo", "⇥ Cortar o fim", "🗑 Apagar")) or "Trancar o take" in x for x in M) and any("Apagar e manter o espaço" in x for x in M), f"menu Mais sem repetir e com 'Apagar e manter o espaço' ({len(M)} itens)")
            pg.keyboard.press("Escape")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    # ARQUIVO exportado com 0,5× (PC)
    print("=== arquivo ===")
    cx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); cx.route("**/*", rota); cx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}")
    pg = cx.new_page(); v = montar(pg)
    pg.evaluate(f"__video.mudarVel({CL}.find(c=>c.id==='{v[0]}'),0.5)"); pg.wait_for_timeout(500); tot = pg.evaluate("__video.total()")
    pg.evaluate("__video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
    pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(300)
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    arq = f"{S}/auditoria." + ("mp4" if "mp4" in pg.evaluate("__veSaida.tipo") else "webm"); open(arq, "wb").write(base64.b64decode(b64))
    dur, pretos, seq = medir(arq)
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", arq, "-vf", "fps=4,scale=8:8", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    verm = sum(1 for k in range(0, len(out), 192) if out[k + 99] > 150 and out[k + 100] < 90) / 4
    print(f"   linha do tempo {tot:.1f} s · arquivo {dur:.1f} s · vermelho {verm:.1f} s · pretos {pretos} · cores {seq}")
    ok(abs(tot - 15) < 0.05 and abs(dur - tot) < 1.2, f"arquivo com a duração nova (15 s; {dur:.1f})")
    ok(not pretos and [c for c in seq if c != "?"] == CORES, f"arquivo: 4 cores na ordem, sem preto ({seq}, {pretos})")
    ok(5.0 <= verm <= 6.8, f"arquivo: a câmera lenta aparece inteira (~6 s de vermelho; {verm:.1f} s)")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
