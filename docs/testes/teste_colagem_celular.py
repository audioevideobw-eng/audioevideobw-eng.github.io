#!/usr/bin/env python3
"""FOTO COLAGEM no celular (22/12, dono: "otimizar o espaço e deixar a tela de visualização maior… preview em tela cheia… troca de mídia no ＋… tipos rolando para o lado";
"tire os textos de explicações"): colagem ocupa a tela, painel baixo, uma barra de ajuste por vez, nada cortado para baixo, todo grupo alcançável, ＋ abre o seletor
daquele lugar (e não duplica a foto), PREVIEW em tela cheia com barra e VOLTAR, personagem reage no preview, PC continua com os painéis. 390, 375, 844 deitado e 1280 px.
Uso (na raiz): python3 docs/testes/teste_colagem_celular.py"""
import os as _o
_A = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "teste_colagem.py"); _s = open(_A).read(); exec(_s[:_s.index("with sync_playwright() as p:")].replace("PORTA = 8879", "PORTA = 8866"))
CV = "(()=>{const r=document.getElementById('fcCv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura, minimo in ((390, 844, 420), (375, 667, 250), (844, 390, 340), (1280, 900, 400)):
        print(f"\n=== {largura}x{altura} ==="); cel = largura < 1100; erros = []
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=cel, accept_downloads=True); ctx.route("**/*", rota); pg = ctx.new_page(); pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(700)
        def quieto(): pg.evaluate("(()=>{const t=document.getElementById('fcTocar');if(t.textContent.includes('PAUSAR'))t.click();document.getElementById('fcInicio').click()})()"); pg.wait_for_timeout(200)
        ok(pg.locator(".fc-dica:visible,.fc-nota:visible").count() == 0, "sem textos de explicação")
        pg.evaluate("__colagem.escolherModelo('fam-grade')"); pg.wait_for_timeout(300); quieto()
        if cel:
            ruins = []
            for a in "mod fot lay fmt aju fun txt ade mov pro".split():
                if pg.evaluate("document.getElementById('fcGrade').dataset.aba") != a: pg.click(f'#fcAbas [data-aba="{a}"]')
                pg.wait_for_timeout(250); r = pg.evaluate(CV); alt = r[3]
                if alt < minimo or r[0] < 0 or r[1] < 0 or r[0] + r[2] > largura + 1 or r[1] + r[3] > altura: ruins.append((a, r))
                gs = pg.evaluate("[...document.querySelectorAll('.gc-barra button')].filter(e=>e.offsetParent).map(e=>e.dataset.gc)")
                for g in gs or [None]:
                    if g: pg.locator(f'.gc-barra button:visible[data-gc="{g}"]').click(); pg.wait_for_timeout(60)
                    q = pg.evaluate("""()=>{const L=[...document.querySelectorAll('.fc-lado')].find(e=>e.offsetHeight),o=[];if(!L)return ['sem painel'];const R=L.getBoundingClientRect();if(L.scrollHeight>L.clientHeight+2)o.push('painel cortado '+L.scrollHeight+'>'+L.clientHeight);if(R.bottom>document.getElementById('fcAbas').getBoundingClientRect().top+1)o.push('por cima das abas');
                      if([...L.querySelectorAll('input[type=range]')].filter(e=>e.offsetParent).length>1)o.push('mais de uma barra');[...L.querySelectorAll('button,label,input')].filter(e=>e.offsetParent&&e.type!=='file').forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom>R.bottom+1||r.height<20)o.push('cortado '+e.textContent.slice(0,20));
                        let p=e.parentElement,rola=false;while(p&&p!==L){if(p.classList.contains('bw-roleta')||p.scrollWidth>p.clientWidth+1&&/auto|scroll/.test(getComputedStyle(p).overflowX))rola=true;p=p.parentElement}if(!rola&&(r.right>innerWidth+1||r.left<-1))o.push('fora sem rolar '+e.textContent.slice(0,20))});return o.slice(0,3)}""")
                    if q: ruins.append((a, g, q))
            ok(not ruins, f"em toda ferramenta e grupo: colagem inteira (≥ {minimo}px), nada cortado, uma barra por vez ({ruins[:3]})")
            pg.click('#fcAbas [data-aba="pro"]'); pg.wait_for_timeout(200); ok(not pg.evaluate("[...document.querySelectorAll('.fc-lado')].some(e=>e.offsetHeight)"), "tocar no ícone aceso fecha o painel")
            pg.click('#fcAbas [data-aba="aju"]'); pg.locator('.gc-barra button:visible[data-gc="Espaços"]').click(); pg.click('[data-gsl="Cantos"]'); pg.locator('#fcEstilo input[data-p="cantos"]').fill("6"); pg.locator('.gc-barra button:visible[data-gc="Estilo"]').click()
            pg.evaluate("document.querySelector('#fcEstilo .gc.on .gc-rol').scrollLeft=240"); pg.wait_for_timeout(80); x = pg.evaluate("document.querySelector('#fcEstilo .gc.on .gc-rol').scrollLeft"); pg.evaluate("document.querySelectorAll('#fcEstilo [data-est]')[3].click()"); pg.wait_for_timeout(150)
            ok(pg.evaluate("__colagem.P().cantos") == 6 and abs(pg.evaluate("document.querySelector('#fcEstilo .gc.on .gc-rol').scrollLeft") - x) < 3, "o ajuste vale e a fila não volta ao começo depois da escolha")
            pg.click('#fcAbas [data-aba="fmt"]'); pg.click('[data-fmt="story"]'); pg.wait_for_timeout(250); ok(pg.evaluate("__colagem.P().h") == 1920 and pg.is_visible("#fcNome"), "formato por ícone; nome no mesmo painel"); pg.click('[data-fmt="post"]'); pg.wait_for_timeout(200); pg.click('#fcAbas [data-aba="fmt"]'); pg.wait_for_timeout(200)
        else:
            ok(pg.is_visible("#fcEsq") and pg.is_visible("#fcDir") and pg.is_visible("#fcFmt") and pg.is_visible("#fcNome") and not pg.locator(".gc-barra").count(), "PC continua com os dois painéis abertos")
        if cel:   # janela de BAIXAR no celular: nada sai pela direita nem rola de lado (iPhone do dono, 24/12)
            r = pg.evaluate("""()=>{const f=document.getElementById('fcFolha'),v=document.getElementById('fcVivoCx'),p=document.getElementById('fcPartes'),vp=document.getElementById('fcVidPronto'),vg=document.getElementById('fcVidProg'),h=[f.hidden,v.hidden,p.hidden,vp.hidden,vg.hidden];f.hidden=v.hidden=p.hidden=vp.hidden=vg.hidden=false;const ex=document.createElement('button');ex.className='fc-bt';ex.textContent='➜ MANDAR PARA A LINHA DO TEMPO';vp.querySelector('.fc-linha:last-child').appendChild(ex);const j=f.querySelector('.jan'),R=j.getBoundingClientRect();
              const o=[j.scrollWidth<=j.clientWidth+1,[...j.querySelectorAll('button,a,select')].filter(e=>e.offsetParent).every(e=>{const q=e.getBoundingClientRect();return q.left>=R.left-1&&q.right<=R.right+1}),R.right<=innerWidth+1];ex.remove();f.hidden=h[0];v.hidden=h[1];p.hidden=h[2];vp.hidden=h[3];vg.hidden=h[4];return o}""")
            ok(all(r), f"janela de BAIXAR: todos os botões dentro da janela, sem rolar para o lado {r}")
        # ＋ da foto
        g = pg.evaluate("__colagem.geo().cels.map(q=>[q.cx,q.cy])"); r = pg.evaluate(CV); X = lambda i: (r[0] + g[i][0] * r[2], r[1] + g[i][1] * r[3])
        with pg.expect_file_chooser() as fc: (pg.touchscreen.tap if cel else pg.mouse.click)(*X(1))
        ok(fc.value.element.get_attribute("data-mais") == "1" and fc.value.is_multiple(), "tocar no ＋ abre a galeria para aquele lugar"); fc.value.set_files(f"{TMP}/{CORES[0][0]}.png")
        pg.wait_for_function("__colagem.P().ordem[1]&&!!__colagem.FOTOS[__colagem.P().ordem[1]]"); pg.wait_for_timeout(500)
        ok(pg.evaluate("__colagem.P().ordem.filter(Boolean).length") == 1 and pg.evaluate("__colagem.sel().cel") == 1, "a foto entra só ali e fica escolhida"); f1 = pg.evaluate("__colagem.P().ordem[1]")
        with pg.expect_file_chooser() as fc: pg.locator("#fcMais .tem input").click()
        fc.value.set_files(f"{TMP}/{CORES[1][0]}.png"); pg.wait_for_function(f"__colagem.P().ordem[1]&&__colagem.P().ordem[1]!=='{f1}'"); pg.wait_for_timeout(500)
        ok(pg.evaluate("__colagem.P().ordem.filter(Boolean).length") == 1, "⇄ troca a mídia sem repetir em outro lugar")
        pg.set_input_files('#fcMais input[data-mais="0"]', [f"{TMP}/{n}.png" for n, _ in CORES[2:4]]); pg.wait_for_function("__colagem.P().ordem.filter(Boolean).length===3"); ok(True, "várias de uma vez: a 1ª no ＋ tocado, as outras nos vazios")
        # preview
        pg.evaluate("__colagem.escolherModelo('nt-casal-noel')"); pg.wait_for_timeout(300); quieto(); a0 = pg.evaluate(CV)[3]
        pg.click("#fcPrev"); pg.wait_for_timeout(700); q = pg.evaluate(CV); v = pg.evaluate("(()=>{const e=document.querySelector('.fc-palco').getBoundingClientRect();return [e.left,e.top,e.width,e.height]})()")
        ok(v == [0, 0, largura, altura] and q[3] >= a0 * .8 and q[1] >= 0 and q[1] + q[3] <= altura and "PAUSAR" in pg.evaluate("document.getElementById('fcTocar').textContent"), f"PREVIEW ocupa a tela toda e já toca ({[round(x) for x in q]})")
        ok(pg.evaluate("['fcVoltar','fcScrub','fcTocar','fcInicio'].every(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.width>30&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2).closest('#'+i)})"), "barra, ▶, ⏮ e VOLTAR inteiros e tocáveis")
        pg.locator("#fcScrub").fill("1"); pg.wait_for_timeout(150); i1 = pg.evaluate("document.getElementById('fcCv').toDataURL('image/jpeg',.5)"); pg.locator("#fcScrub").fill("6"); pg.wait_for_timeout(150); ok(i1 != pg.evaluate("document.getElementById('fcCv').toDataURL('image/jpeg',.5)") and pg.inner_text("#fcTempo").startswith("6,0"), "a barra anda pela animação")
        q = pg.evaluate(CV); (pg.touchscreen.tap if cel else pg.mouse.click)(q[0] + .2 * q[2], q[1] + .82 * q[3]); pg.wait_for_timeout(250); ok(pg.evaluate("__colagem.vivo().itens") == 1 and pg.evaluate("__colagem.sel().item") is None, "no preview o personagem reage e nada fica selecionado")
        pg.click("#fcVoltar"); pg.wait_for_timeout(300); ok(not pg.evaluate("__colagem.tela()") and abs(pg.evaluate(CV)[3] - a0) < 3 and not pg.is_visible("#fcVoltar"), "VOLTAR devolve a edição como estava")
        pg.click("#fcPrev"); pg.keyboard.press("Escape"); pg.wait_for_timeout(150); ok(not pg.evaluate("__colagem.tela()"), "Esc também volta")
        if cel:
            pg.set_viewport_size({"width": 1280, "height": 900}); pg.wait_for_timeout(500); ok(pg.is_visible("#fcFmt") and not pg.locator(".gc-barra").count() and pg.is_visible("#fcDir"), "tela larga: volta ao layout do PC")
        ok(not erros, f"sem erro de página ({erros[:2]})"); ctx.close()
    # iPhone com o app instalado: janela 47 px menor que a tela — a barra de ícones tem de ficar DENTRO da janela (print do dono, 22/12)
    ctx = b.new_context(viewport={"width": 390, "height": 797}, screen={"width": 390, "height": 844}, service_workers="block", has_touch=True); ctx.route("**/*", rota); pg = ctx.new_page(); pg.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
    pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(500); q = pg.evaluate("[...document.querySelectorAll('#fcAbas button')].map(b=>b.getBoundingClientRect().bottom)"); ok(max(q) <= 797 and max(q) > 770, f"app instalado no iPhone: ícones inteiros dentro da janela ({max(q)} de 797)"); ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)")); raise SystemExit(1 if falhas else 0)
