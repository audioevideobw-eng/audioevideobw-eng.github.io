"""RISADAS, PLATEIA E AMBIÊNCIAS + ATALHOS DA BIBLIOTECA (05/12, dono). Sons SEM voz sintetizados no aparelho (assets/ve-sons.js): nenhum mudo, nenhum
estourado. Risadas, plateia, lugares com gente, whooshes e trilhas vêm de arquivos feitos no ElevenLabs (assets/ve-sons-arquivos.js, trends/sons —
aqui simulados por um WAV local): entram na agulha na camada de EFEITOS; nada mais sai para a internet. Barra do PC e faixa do celular abrem a aba certa da biblioteca. 1280 e 390."""
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_fluidez.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8897", "PORTA = 8931"))
import struct, math
def _wav(seg=3.0, sr=22050):
    n=int(seg*sr); d=b"".join(struct.pack("<h", int(8000*math.sin(i/9))) for i in range(n))
    return b"RIFF"+struct.pack("<I",36+len(d))+b"WAVEfmt "+struct.pack("<IHHIIHH",16,1,1,sr,sr*2,2,16)+b"data"+struct.pack("<I",len(d))+d
WAV3 = _wav(); PEDIDOS = []
def rota_sons(r):
    PEDIDOS.append(r.request.url); r.fulfill(status=200, body=WAV3, headers={"content-type": "audio/mpeg", "access-control-allow-origin": "*"})
F = [0]
def ok(c, t):
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: F[0] += 1
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg, alt in ((1280, 800), (390, 780)):
        print(f"— {larg} px")
        ctx = b.new_context(viewport={"width": larg, "height": alt}, service_workers="block", has_touch=larg < 500, is_mobile=larg < 500); ctx.route("**/*", rota); ctx.route("**/trends/sons/**", rota_sons)
        pg = ctx.new_page(); er = []; fora = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.on("request", lambda r: fora.append(r.url) if not r.url.startswith(BASE) and not r.url.startswith(("data:", "blob:")) and "trends/amostras" not in r.url and "trends/sons/" not in r.url and "fonts.g" not in r.url and "cdn.jsdelivr.net" not in r.url else None)
        pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(600)
        if larg == 1280:
            med = pg.evaluate("""(()=>BWSonsVE.LISTA.map(x=>{const a=BWSonsVE.gerar(x[1],x[2]);let p=0,s=0,n=0;for(const v of a){if(v!==v)n++;const m=Math.abs(v);if(m>p)p=m;s+=v*v}return [x[1],p,Math.sqrt(s/a.length),n,a.length/44100]}))()""")
            ruins = [m for m in med if m[3] or m[1] < 0.3 or m[1] >= 1 or m[2] < 0.01 or abs(m[4] - [x for x in pg.evaluate("BWSonsVE.LISTA") if x[1] == m[0]][0][2]) > 0.01]
            ok(len(med) >= 9 and not ruins, f"{len(med)} sons sintetizados (sem voz): nenhum mudo, nenhum estourado, duração certa {ruins}")
            voz = pg.evaluate("BWSonsVE.LISTA.map(x=>x[1]).filter(n=>/Risada|Plateia|Aeroporto|Festa|Restaurante|Estádio|Escritório|Cidade|Roça|Praia|Comemoração/.test(n))")
            ok(not voz, f"nenhum som com voz humana é sintetizado {voz}")
            arq = pg.evaluate("BWSonsArq.LISTA.length")
            ok(arq >= 70 and pg.evaluate("BWSonsArq.LISTA.every(x=>/^https:\\/\\/zdtnetplvdonogmdvarx\\.supabase\\.co\\/storage\\/v1\\/object\\/public\\/trends\\/sons\\/[a-z0-9-]+-v1\\.mp3$/.test(BWSonsArq.url(x[1])))"), f"{arq} sons do ElevenLabs, todos em trends/sons (só leitura)")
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
        i = pg.evaluate("[...document.querySelectorAll('#veLib [data-som]')].find(e=>e.lastElementChild.textContent.replace('🎼','').trim()==='Floresta').dataset.som")
        pg.locator(f'#veLib [data-somouvir="{i}"]').scroll_into_view_if_needed(); pg.click(f'#veLib [data-somouvir="{i}"]')
        pg.wait_for_function("(i)=>{const b=document.querySelector('#veLib [data-somouvir=\"'+i+'\"]');return b&&b.textContent==='■'}", arg=i, timeout=15000)
        ok(pg.evaluate("__video.P().clips.length") == 0 and pg.locator("#veLib .ve-sm.ouvindo").count() == 1, "🔊 toca a prévia sem pôr na linha do tempo")
        pg.click(f'#veLib [data-somouvir="{i}"]'); pg.wait_for_timeout(200)
        ok(pg.locator("#veLib .ve-sm.ouvindo").count() == 0, "tocar de novo no 🔊 para a prévia")
        pg.click(f'#veLib [data-som="{i}"] > span:last-child'); pg.wait_for_function("()=>document.querySelectorAll('#veLib .ve-sm.ouvindo').length===1", timeout=15000)
        ok(pg.evaluate("__video.P().clips.length") == 0, "tocar no cartão também só ouve (escolher antes de pôr)")
        ok(pg.locator(f'#veLib [data-somadd="{i}"]').is_visible(), "botão ＋ à vista no cartão")
        for nome in ("Risada", "Floresta"):
            pg.evaluate("(n)=>{[...document.querySelectorAll('#veLib [data-som]')].find(e=>e.lastElementChild.textContent.replace('🎼','').trim()===n).querySelector('[data-somadd]').click()}", nome)
            pg.wait_for_function("(n)=>__video.P().clips.some(c=>__video.MID[c.mid]&&__video.MID[c.mid].nome===n)", arg=nome, timeout=15000); pg.wait_for_timeout(300)
        ok(pg.locator("#veLib .ve-sm.ouvindo").count() == 0, "pôr na linha do tempo para a prévia")
        cl = pg.evaluate("__video.P().clips.map(c=>[c.tipo,c.trilha[0],Math.round(c.dur*10)/10,__video.MID[c.mid].nome])")
        ok(len(cl) == 2 and all(c[0] == "audio" and c[1] == "a" for c in cl) and cl[1][2] == 16 and any("/trends/sons/risada-v1.mp3" in u for u in PEDIDOS), f"risada (arquivo) e floresta entram como som na linha do tempo {cl}")
        if larg == 390: ok(pg.evaluate("VEApp.aberta()===''"), "no celular a folha fecha depois de pôr o som")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro para o lado")
        ok(not er, f"sem erro de JavaScript {er[:2]}"); ok(not fora, f"nada saiu para a internet {fora[:2]}")
        ctx.close()
    b.close()
print("FALHAS:", F[0]); sys.exit(1 if F[0] else 0)
