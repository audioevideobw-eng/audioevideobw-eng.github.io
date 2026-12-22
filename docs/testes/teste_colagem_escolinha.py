#!/usr/bin/env python3
"""ESCOLINHA na FOTO COLAGEM (22/12): o assunto existe e tem modelos normais, de Natal e de Ano Novo; todos desenham com a grade, os fundos e os itens deles; a logo original
aparece, a pessoa troca pela dela (fica só no aparelho, vale depois de recarregar) e volta à original; a TV fica atrás e não rouba o toque da foto; nada sai do aparelho.
Uso (na raiz): python3 docs/testes/teste_colagem_escolinha.py"""
import os as _o
_A = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "teste_colagem.py"); _s = open(_A).read(); exec(_s[:_s.index("with sync_playwright() as p:")].replace("PORTA = 8879", "PORTA = 8873"))
TMP2 = "/tmp/teste_colagem_escolinha"; os.makedirs(TMP2, exist_ok=True); Image.new("RGB", (600, 300), (255, 0, 255)).save(TMP2 + "/logo.png"); Image.new("RGB", (900, 700), (0, 200, 0)).save(TMP2 + "/verde.jpg")
MAG = "()=>{const L=__colagem,P=L.P(),c=L.render(540,Math.round(540*P.h/P.w),{}),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>230&&d[i+1]<40&&d[i+2]>230)n++;return n}"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ==="); cel = largura < 500; FORA.clear(); erros = []
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=cel); ctx.route("**/*", rota); pg = ctx.new_page()
        pg.on("pageerror", lambda e: erros.append(str(e)[:200])); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(900)
        ids = pg.evaluate("__colagem.MODELOS.filter(m=>m.cat==='escolinha').map(m=>m.id)")
        ok(len(ids) >= 30 and sum(i.startswith("es-nt") for i in ids) >= 7 and sum(i.startswith("es-an") for i in ids) >= 6, f"assunto ESCOLINHA com {len(ids)} modelos (normais, Natal e Ano Novo)")
        ok(pg.locator('#fcCats [data-cat="escolinha"]').count() == 1, "ESCOLINHA aparece na lista de assuntos")
        ruim = pg.evaluate("""()=>{const L=__colagem,o=[];L.MODELOS.filter(m=>m.cat==='escolinha').forEach(m=>{L.escolherModelo(m.id);const P=L.P();if(!L.LAYOUTS.some(l=>l.id===P.layout))o.push('grade '+m.id);(P.ades||[]).forEach(a=>{if(a.k==='ico'&&!BWConviteAnim.ITENS[a.e])o.push(m.id+' item '+a.e)});if(!(P.ades||[]).some(a=>a.e==='esclogo'))o.push('sem logo '+m.id);
          const c=L.render(200,Math.round(200*P.h/P.w),{}),d=c.getContext('2d').getImageData(0,0,200,20).data,s=new Set();for(let i=0;i<d.length;i+=40)s.add(d[i]+','+d[i+1]+','+d[i+2]);if(s.size<4)o.push('vazio '+m.id)});return o}""")
        ok(not ruim, f"todos desenham, com logo, grade e itens certos {ruim[:4]}")
        # a logo: original → a da pessoa → recarrega → original
        pg.evaluate("__colagem.escolherModelo('es-fita')"); pg.wait_for_timeout(300); a0 = pg.evaluate("window.BWEscolinha.temLogo()"); m0 = pg.evaluate(MAG)
        pg.evaluate("""async()=>{const b=await (await fetch('data:image/png;base64,'+'%s')).blob();return BWEscolinha.porLogo(b)}""" % __import__("base64").b64encode(open(TMP2 + "/logo.png", "rb").read()).decode()); pg.wait_for_timeout(500); m1 = pg.evaluate(MAG)
        ok(not a0 and m0 < 50 and m1 > 2000, f"trocar a logo põe a da pessoa nos modelos ({m0} → {m1})")
        pg.reload(); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(700); pg.evaluate("__colagem.escolherModelo('es-fita')"); m2 = pg.evaluate(MAG); ok(m2 > 2000, "a logo da pessoa continua depois de recarregar")
        pg.evaluate("BWEscolinha.tirarLogo()"); pg.wait_for_timeout(600); m3 = pg.evaluate(MAG); ok(m3 < 50, "VOLTAR A ORIGINAL devolve a logo da Escolinha")
        # tocar na logo mostra o botão de trocar; a TV atrás não rouba o toque da foto
        pg.evaluate("document.getElementById('fcCv').scrollIntoView({block:'center'})"); pg.wait_for_timeout(9000 if not cel else 1200)   # espera a prévia da animação parar
        i = pg.evaluate("__colagem.P().ades.findIndex(a=>a.e==='esclogo')"); r = pg.evaluate("(i)=>{const a=__colagem.P().ades[i],c=document.getElementById('fcCv').getBoundingClientRect();return [c.left+a.x*c.width,c.top+a.y*c.height]}", i); pg.mouse.click(*r); pg.wait_for_timeout(500)
        ok(pg.locator("#fcArqLogo").count() == 1, "tocar na logo mostra USAR OUTRA LOGO")
        pg.set_input_files("#fcArqLogo", TMP2 + "/logo.png"); pg.wait_for_timeout(600); ok(pg.evaluate(MAG) > 2000 and pg.locator('[data-aacao="logopadrao"]').count() == 1, "o arquivo escolhido no botão vale na hora"); pg.evaluate("BWEscolinha.tirarLogo()"); pg.wait_for_timeout(300)
        pg.evaluate("__colagem.escolherModelo('es-tv')"); pg.wait_for_timeout(200); it = pg.evaluate("__colagem.itemEm(.4,.53)"); ok(not it, "a TV fica atrás: o toque na tela é da foto")
        ok(pg.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0 and not erros and not [u for u in FORA if "trends/amostras" not in u and "fonts." not in u], f"sem estouro, sem erro e sem rede {erros[:2]}")
        ctx.close()
    b.close()
srv.shutdown(); print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)")); raise SystemExit(1 if falhas else 0)
