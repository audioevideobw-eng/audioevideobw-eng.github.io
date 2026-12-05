"""RISADAS, PLATEIA E AMBIÊNCIAS + ATALHOS DA BIBLIOTECA (05/12, dono). Sons sintetizados no aparelho (assets/ve-sons.js): nenhum mudo, nenhum estourado,
entram na agulha na camada de EFEITOS; nada sai para a internet. Barra do PC e faixa do celular abrem a aba certa da biblioteca. 1280 e 390."""
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_fluidez.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8897", "PORTA = 8931"))
F = [0]
def ok(c, t):
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: F[0] += 1
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg, alt in ((1280, 800), (390, 780)):
        print(f"— {larg} px")
        ctx = b.new_context(viewport={"width": larg, "height": alt}, service_workers="block", has_touch=larg < 500, is_mobile=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); er = []; fora = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.on("request", lambda r: fora.append(r.url) if not r.url.startswith(BASE) and not r.url.startswith(("data:", "blob:")) and "trends/amostras" not in r.url and "fonts.g" not in r.url and "cdn.jsdelivr.net" not in r.url else None)
        pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(600)
        if larg == 1280:
            med = pg.evaluate("""(()=>BWSonsVE.LISTA.map(x=>{const a=BWSonsVE.gerar(x[1],x[2]);let p=0,s=0,n=0;for(const v of a){if(v!==v)n++;const m=Math.abs(v);if(m>p)p=m;s+=v*v}return [x[1],p,Math.sqrt(s/a.length),n,a.length/44100]}))()""")
            ruins = [m for m in med if m[3] or m[1] < 0.3 or m[1] >= 1 or m[2] < 0.01 or abs(m[4] - [x for x in pg.evaluate("BWSonsVE.LISTA") if x[1] == m[0]][0][2]) > 0.01]
            ok(len(med) >= 30 and not ruins, f"{len(med)} sons novos: nenhum mudo, nenhum estourado, duração certa {ruins}")
            ok(pg.evaluate("(()=>{const a=BWSonsVE.gerar('Floresta',16),b=BWSonsVE.gerar('Floresta',16);for(let i=0;i<a.length;i+=997)if(a[i]!==b[i])return false;return true})()"), "o mesmo som sai igual toda vez (projeto reaberto toca igual)")
            bts = pg.evaluate("[...document.querySelectorAll('.ve-atalhos button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim())")
            ok(len(bts) == 7 and any("ELEMENTOS" in x for x in bts) and any("TELAS" in x for x in bts), f"barra da linha do tempo com os atalhos da biblioteca {bts}")
            for chave, aba in (("elem", "elem"), ("telas", "telas"), ("motion", "motion"), ("audio", "audio")):
                pg.click(f'.ve-atalhos [data-bib="{chave}"]'); pg.wait_for_timeout(300)
                ok(pg.evaluate(f"document.querySelector('#veAbas [data-aba=\"{aba}\"]').classList.contains('on')"), f"atalho {chave.upper()} abre a aba da biblioteca")
            pg.click("#veBib"); pg.wait_for_timeout(250); ok(pg.evaluate("document.querySelector('#veAbas [data-aba=\"trans\"]').classList.contains('on')"), "⋈ TRANSIÇÕES continua abrindo as transições")
            pg.click('.ve-atalhos [data-bib="audio"]'); pg.wait_for_timeout(300)
        else:
            ok(pg.evaluate("document.documentElement.classList.contains('ve-app')"), "celular no layout de app")
            nomes = pg.evaluate("[...document.querySelectorAll('.va-faixa button, .va-ferr button')].map(b=>b.textContent.trim())")
            ok(any("Telas" in x for x in nomes) and any("Motions" in x for x in nomes) and any("Elementos" in x for x in nomes), f"faixa do celular com Elementos, Telas e Motions")
            for nome, aba in (("Telas", "telas"), ("Elementos", "elem")):
                pg.evaluate("(n)=>{[...document.querySelectorAll('.va-faixa button, .va-ferr button')].find(b=>b.textContent.trim()===n).click()}", nome); pg.wait_for_timeout(400)
                ok(pg.evaluate(f"VEApp.aberta()==='midia' && document.querySelector('#veAbas [data-aba=\"{aba}\"]').classList.contains('on')"), f"{nome} abre a folha na aba certa")
                pg.evaluate("VEApp.fechar()"); pg.wait_for_timeout(250)
            pg.evaluate("VEApp.abrir('aba:audio')"); pg.wait_for_timeout(400)
        tits = pg.evaluate("[...document.querySelectorAll('#veLib *')].map(e=>e.childElementCount?'':e.textContent.trim()).filter(Boolean)")
        ok(any("Risadas e plateia" in x for x in tits) and any("Ambiência de lugares" in x for x in tits), "aba Áudio mostra os grupos Risadas e plateia e Ambiência de lugares")
        ok(all(any(n in x for x in tits) for n in ("Floresta", "Aeroporto", "Roça", "Gargalhada", "Plateia rindo")), "floresta, aeroporto, roça, gargalhada e plateia na lista")
        pg.evaluate("__video.irPara ? __video.irPara(0) : 0")
        for nome in ("Risada", "Floresta"):
            pg.evaluate("(n)=>{[...document.querySelectorAll('#veLib [data-som]')].find(e=>e.lastElementChild.textContent.trim()===n).click()}", nome)
            pg.wait_for_function("(n)=>__video.P().clips.some(c=>__video.MID[c.mid]&&__video.MID[c.mid].nome===n)", arg=nome, timeout=15000); pg.wait_for_timeout(300)
        cl = pg.evaluate("__video.P().clips.map(c=>[c.tipo,c.trilha[0],Math.round(c.dur*10)/10,__video.MID[c.mid].nome])")
        ok(len(cl) == 2 and all(c[0] == "audio" and c[1] == "a" for c in cl) and cl[1][2] == 16, f"risada e floresta entram como som na linha do tempo {cl}")
        if larg == 390: ok(pg.evaluate("VEApp.aberta()===''"), "no celular a folha fecha depois de pôr o som")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro para o lado")
        ok(not er, f"sem erro de JavaScript {er[:2]}"); ok(not fora, f"nada saiu para a internet {fora[:2]}")
        ctx.close()
    b.close()
print("FALHAS:", F[0]); sys.exit(1 if F[0] else 0)
