"""EDITOR DE FOTOS NO DEDO (22/12, prints do dono): toque leve não mexe em nada; arrastar só arrasta (sem zoom nem giro) mesmo com dois dedos tremendo; pinça dá zoom sem
girar; giro só de propósito e com ímã no reto; a FOTO nunca gira nem muda o formato com os dedos; dedo "fantasma" não vira pinça; toque escolhe, cadeado trava; camada vai para
TRÁS da foto (e aparece no recorte, também no arquivo); arrastar na lista pelo ⠿ e segurando a linha; menu de opções ROLA; ajuste vale na camada escolhida; barra de ícones
inteira no app instalado; seções, opções e nomes organizados.   Uso (na raiz): python3 docs/testes/teste_fotos_dedo.py"""
import os as _o
_A = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "teste_fotos_compacto.py"); _s = open(_A).read(); exec(_s[:_s.index("with sync_playwright() as p:")].replace("PORTA = 8871", "PORTA = 8863"))
im = Image.new("RGB", (900, 1200), (0, 255, 0)); d = ImageDraw.Draw(im); d.rectangle((0, 420, 900, 1200), fill=(240, 225, 190)); im.save(TMP + "/cartaz.png")
Image.new("RGB", (1200, 900), (120, 60, 170)).save(TMP + "/turma.png")
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 797}, screen={"width": 390, "height": 844}, user_agent=IPHONE, has_touch=True, is_mobile=True, device_scale_factor=2, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); pg.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})"); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
    pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(800); pg.set_input_files("#arquivos", [TMP + "/cartaz.png"]); pg.wait_for_timeout(1200); pg.evaluate("__fotos.abrir(0)"); pg.wait_for_timeout(700)
    cdp = ctx.new_cdp_session(pg)
    def T(tipo, *pts): cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pts)]}); pg.wait_for_timeout(18)
    def um(x, y, dx, dy, n=10):
        T("touchStart", (x, y)); [T("touchMove", (x + dx * k / n, y + dy * k / n)) for k in range(1, n + 1)]; T("touchEnd"); pg.wait_for_timeout(330)
    def dois(a0, b0, a1, b1, n=14, treme=0):
        T("touchStart", a0); T("touchStart", a0, b0)
        for k in range(1, n + 1):
            f = k / n; s = treme * (1 if k % 2 else -1); T("touchMove", (a0[0] + (a1[0] - a0[0]) * f + s, a0[1] + (a1[1] - a0[1]) * f), (b0[0] + (b1[0] - b0[0]) * f, b0[1] + (b1[1] - b0[1]) * f + s))
        T("touchEnd"); pg.wait_for_timeout(330)
    def toca(x, y): T("touchStart", (x, y)); T("touchEnd"); pg.wait_for_timeout(330)
    F = lambda: pg.evaluate("(()=>{const f=__fotos.FOTOS[0];return {z:f.zoom,cx:f.cx,cy:f.cy,rot:f.rot,incl:f.incl||0,w:__fotos.lay().W,h:__fotos.lay().H}})()")
    A = lambda: pg.evaluate("(()=>{const a=__fotos.FOTOS[0].adesivos[0];return {cx:a.cx,cy:a.cy,tam:a.tam,rot:a.rot||0,alt:a.alt==null?100:a.alt}})()")
    cv = lambda: pg.evaluate("(()=>{const r=document.getElementById('cv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); at = lambda fx, fy: (cv()[0] + fx * cv()[2], cv()[1] + fy * cv()[3])
    prop = lambda f: round(f["w"] / f["h"], 3)
    q = pg.evaluate("[...document.querySelectorAll('#abas button')].filter(b=>b.offsetParent).map(b=>[b.getBoundingClientRect().bottom,b.innerText.trim()])"); ok(max(x[0] for x in q) <= 797 and all(x[1] for x in q), f"barra de ferramentas inteira no app instalado, com ícone e nome ({len(q)}: {', '.join(x[1] for x in q[:6])}…)")
    # ---- a FOTO
    f0 = F(); x, y = at(.5, .6); um(x, y, 60, 90); dois((x - 40, y), (x + 40, y), (x - 90, y - 40), (x + 90, y + 40)); ok(F() == f0, "sem escolher nada e fora do CORTE, esbarrar ou pinçar não mexe na foto")
    toca(x, y); ok(pg.evaluate("!document.getElementById('edMini').hidden") and F() == f0, "tocar na foto ESCOLHE (aparece a barrinha com cadeado) e não mexe nela")
    for dx, dy in ((3, 2), (-5, 4), (0, 6)): um(x, y, dx, dy, 3)
    ok(F() == f0, "encoste leve (até 7 px) não mexe nem dá zoom")
    dois((x - 50, y), (x + 50, y), (x - 50, y + 90), (x + 50, y + 90), treme=2); f1 = F(); ok(f1["z"] == f0["z"] and f1["rot"] == 0 and f1["incl"] == 0, f"dois dedos descendo com tremida: sem zoom e sem giro ({f1})")
    dois((x - 40, y), (x + 40, y), (x - 100, y - 30), (x + 100, y + 30)); f2 = F(); ok(f2["z"] > 150 and f2["rot"] == 0 and f2["incl"] == 0 and prop(f2) == prop(f0), f"pinça dá zoom na foto, não gira e o formato fica igual ({f2})")
    dois((x - 60, y), (x + 60, y), (x, y - 60), (x, y + 60)); f3 = F(); ok(f3["rot"] == 0 and f3["incl"] == 0 and prop(f3) == prop(f0), "girar os dedos na foto não gira a foto nem vira o quadro")
    um(x, y, 0, 70); f4 = F(); ok(f4["cy"] != f3["cy"] and f4["z"] == f3["z"] and f4["rot"] == 0, "um dedo arrasta a foto escolhida para baixo, sem zoom")
    pg.tap('#edMini [data-mi="trava"]'); pg.wait_for_timeout(300); um(x, y, 40, -60); dois((x - 40, y), (x + 40, y), (x - 90, y), (x + 90, y)); ok(F() == f4 and pg.evaluate("__fotos.FOTOS[0].travados.foto") == 1, "CADEADO: trancada, nem um dedo nem dois mexem"); pg.tap('#edMini [data-mi="trava"]'); pg.wait_for_timeout(300)
    # dedo fantasma: o navegador não avisa que o dedo saiu; o próximo toque é UM dedo só
    z0 = F()["z"]; pg.evaluate("(([x,y])=>{const p=document.getElementById('palco');p.dispatchEvent(new PointerEvent('pointerdown',{pointerId:77,isPrimary:false,pointerType:'touch',clientX:x-60,clientY:y-60,bubbles:true}))})", [x, y]); um(x, y, 70, 20); ok(F()["z"] == z0 and F()["rot"] == 0, "dedo fantasma (galeria/aviso aberto no meio) não vira pinça")
    pg.evaluate("Object.assign(__fotos.FOTOS[0],{zoom:100,cx:0,cy:0});__fotos.aba('recorte')"); pg.wait_for_timeout(300)
    # ---- recorte + camada
    pg.locator('#ctrl button', has_text="utom").first.tap(); pg.wait_for_timeout(700); pg.tap("#edCam"); pg.wait_for_timeout(300)
    r = pg.evaluate("[document.getElementById('cv').getBoundingClientRect().bottom,document.getElementById('camPainel').getBoundingClientRect().top]"); ok(r[0] <= r[1] + 1, "lista de CAMADAS abre EMBAIXO: a foto continua inteira à vista")
    with pg.expect_file_chooser() as fc: pg.locator('#camCorpo [data-k="camImg"]').tap()
    fc.value.set_files(TMP + "/turma.png"); pg.wait_for_timeout(1300); a0 = A(); X, Y = at(a0["cx"], a0["cy"])
    ok(pg.evaluate("[...document.querySelectorAll('.bwl-caixa')].some(e=>!e.hidden)"), "imagem nova já entra escolhida, com as alças, em qualquer ferramenta")
    um(X, Y, 4, 5, 3); ok(A() == a0, "encoste leve na camada não mexe")
    um(X, Y, 10, 90); a1 = A(); ok(a1["cy"] > a0["cy"] + .1 and a1["tam"] == a0["tam"] and a1["rot"] == 0, f"arrastar a camada para baixo só arrasta ({a1})")
    X, Y = at(a1["cx"], a1["cy"]); dois((X - 45, Y - 8), (X + 45, Y + 8), (X - 45, Y - 108), (X + 45, Y - 92), treme=2); a2 = A(); ok(a2["tam"] == a1["tam"] and a2["rot"] == 0 and a2["cy"] < a1["cy"] - .1, f"dois dedos juntos só arrastam ({a2})")
    X, Y = at(a2["cx"], a2["cy"]); dois((X - 35, Y), (X + 35, Y), (X - 70, Y - 8), (X + 70, Y + 8)); a3 = A(); ok(a3["tam"] > a2["tam"] * 1.3 and a3["rot"] == 0 and a3["alt"] == 100, f"pinça aumenta na proporção e não gira ({a3})")
    import math
    X, Y = at(a3["cx"], a3["cy"]); T("touchStart", (X - 70, Y)); T("touchStart", (X - 70, Y), (X + 70, Y)); ang = []
    for k in range(1, 26):
        t = math.radians(k * 2); T("touchMove", (X - 70 * math.cos(t), Y - 70 * math.sin(t)), (X + 70 * math.cos(t), Y + 70 * math.sin(t))); pg.wait_for_timeout(12); ang.append(A()["rot"])
    T("touchEnd"); pg.wait_for_timeout(300); a4 = A(); salto = max(abs(ang[i + 1] - ang[i]) for i in range(len(ang) - 1)); ok(20 < a4["rot"] < 50 and salto <= 8 and abs(a4["tam"] - a3["tam"]) < 2, f"giro de propósito gira macio, sem pulo ({a4['rot']}°, maior passo {salto}°)")
    pg.evaluate("Object.assign(__fotos.FOTOS[0].adesivos[0],{rot:0,tam:60,cx:.5,cy:.3});__fotos.acao('camVer','x');__fotos.acao('camVer','x')"); pg.wait_for_timeout(400)
    # ---- ordem: atrás da foto
    k = pg.evaluate("'a:'+__fotos.FOTOS[0].adesivos[0].id"); cor = lambda fx, fy: pg.evaluate("(([a,b])=>{const c=document.createElement('canvas'),f=__fotos.FOTOS[0],o=__fotos.montar(f.prev,f,{lado:600}),x=o.getContext('2d').getImageData(Math.round(a*o.width),Math.round(b*o.height),1,1).data;return [...x]})", [fx, fy])
    ok(cor(.5, .3)[2] > 140 and cor(.5, .42)[2] > 140, "na frente: a camada cobre a foto")
    pg.tap('#edMini [data-mi="desce"]'); pg.wait_for_timeout(400); c1, c2 = cor(.5, .25), cor(.5, .42); ok(c1[2] > 140 and c1[0] < 160 and c2[0] > 220 and c2[1] > 200, f"DESCER passa para TRÁS da foto: aparece no vazado e some atrás do resto, no arquivo também ({c1[:3]}, {c2[:3]})")
    Xb, Yb = at(.5, .42); toca(Xb, Yb); ok(pg.evaluate("document.querySelector('.cam-l.on')?.dataset.cam") == "foto", "tocar onde a foto cobre escolhe a FOTO"); Xb, Yb = at(.5, .2); toca(Xb, Yb); ok(pg.evaluate("document.querySelector('.cam-l.on')?.dataset.cam") == k, "tocar no vazado escolhe a camada de trás"); c0 = A(); um(Xb, Yb, 25, 0); ok(A()["cx"] > c0["cx"], "e ela arrasta mesmo atrás da foto")
    pg.tap("#edCam"); pg.wait_for_timeout(300); ordem = lambda: pg.evaluate("[...document.querySelectorAll('#camLista .cam-l')].map(e=>e.dataset.cam)"); ok(ordem() == ["foto", k], f"lista: foto em cima, camada embaixo {ordem()}")
    def linha(c, s): return pg.evaluate("(([c,s])=>{const r=document.querySelector('#camLista .cam-l[data-cam=\"'+c+'\"] '+s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})", [c, s])
    x1, y1 = linha(k, ".cam-pega"); x2, y2 = linha("foto", ".cam-n"); um(x1, y1, 0, y2 - y1 - 16, 12); ok(ordem() == [k, "foto"], "arrastar pelo ⠿ para cima")
    x1, y1 = linha(k, ".cam-n"); x2, y2 = linha("foto", ".cam-n"); T("touchStart", (x1, y1)); pg.wait_for_timeout(470); [T("touchMove", (x1, y1 + (y2 - y1 + 16) * i / 12)) for i in range(1, 13)]; T("touchEnd"); pg.wait_for_timeout(400); ok(ordem() == ["foto", k], "segurar a linha e arrastar para baixo, como um take")
    pg.evaluate("__fotos.desfazer()"); pg.wait_for_timeout(300); ok(ordem() == [k, "foto"], "↶ desfaz a troca de ordem")
    for t0, alvo in (("Mandar para trás", ["foto", k]), ("Trazer para a frente", [k, "foto"])):
        x1, y1 = linha(k, ".cam-n"); T("touchStart", (x1, y1)); pg.wait_for_timeout(520); T("touchEnd"); pg.wait_for_timeout(550); pg.locator(".bwf-menu button", has_text=t0).tap(); pg.wait_for_timeout(400); ok(ordem() == alvo, f"menu: {t0}")
    # ---- menu rola
    x1, y1 = linha(k, ".cam-n"); T("touchStart", (x1, y1)); pg.wait_for_timeout(520); T("touchEnd"); pg.wait_for_timeout(500); m = pg.evaluate("(()=>{const e=document.querySelector('.bwf-menu'),r=e.getBoundingClientRect();return [e.scrollHeight,e.clientHeight,r.left+r.width/2,r.top+r.height/2,r.top,r.bottom]})()")
    um(m[2], m[3] + 100, 0, -240, 12); s1 = pg.evaluate("document.querySelector('.bwf-menu').scrollTop"); ok(m[0] <= m[1] + 1 or s1 >= min(40, m[0] - m[1] - 2), f"menu de opções ROLA com o dedo ({s1:.0f} px de {m[0] - m[1]})")
    pg.evaluate("document.querySelector('.bwf-menu').scrollTop=9999"); ok(pg.evaluate("(()=>{const e=document.querySelector('.bwf-menu'),u=[...e.querySelectorAll('button')].pop().getBoundingClientRect(),r=e.getBoundingClientRect();return u.bottom<=r.bottom+1&&r.bottom<=innerHeight&&r.top>=0})()"), "a última opção (Excluir) fica inteira à vista"); pg.evaluate("BWFerr.fecharMenu()")
    # ---- escolher na lista = escolher na foto; ajustar a camada
    pg.tap('#camLista [data-cam="foto"] .cam-n'); pg.wait_for_timeout(400); pg.tap("#edCam"); pg.wait_for_timeout(300); pg.tap(f'#camLista [data-cam="{k}"] .cam-n'); pg.wait_for_timeout(500)
    ok(pg.evaluate("[...document.querySelectorAll('.bwl-caixa')].some(e=>!e.hidden)") and not pg.is_visible("#camPainel"), "tocar na lista escolhe NA FOTO (alças) e abre os controles dela"); f5 = F(); a5 = A(); X, Y = at(a5["cx"], a5["cy"]); um(X, Y, 0, 60); ok(A()["cy"] > a5["cy"] and F() == f5, "e o dedo mexe nela, não na foto")
    pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_timeout(400); ok(pg.inner_text(".ac-esc") == "Camada", "AJUSTES passa a valer na camada escolhida"); a6 = A(); antes = cor(a6["cx"], a6["cy"]); fundo = cor(.5, .97)
    pg.evaluate("(()=>{const i=document.querySelector('#ctrl input[data-k=\"aj:exposicao\"]');i.value=60;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(500); dep = cor(a6["cx"], a6["cy"]); ok(sum(dep[:3]) > sum(antes[:3]) + 40 and cor(.5, .97) == fundo, f"exposição clareia só a camada ({antes[:3]} → {dep[:3]}); a foto fica igual")
    ok(pg.evaluate("document.querySelector('.grp-b.on').classList.contains('mexido')&&document.querySelector('.sl-chip.on').dataset.val") == "60", "seção mexida ganha o pontinho e o nome mostra o valor")
    pg.locator('.c-acoes [data-k="zerarAj"]').tap(); pg.wait_for_timeout(300); ok(cor(a6["cx"], a6["cy"]) == antes, "↺ zera")
    # ---- organização: cada ferramenta cabe, tudo alcançável
    ruins = []
    for a in "camadas ajustes foto filtros recorte mascara texto adesivos efeitos fundo logo borda preset salvar".split():
        pg.evaluate("a=>__fotos.aba(a)", a); pg.wait_for_timeout(350); gs = pg.evaluate("[...document.querySelectorAll('.grp-b')].map(b=>b.dataset.grp)") or [None]
        for g in gs:
            if g: pg.evaluate("g=>[...document.querySelectorAll('.grp-b')].find(b=>b.dataset.grp===g).click()", g); pg.wait_for_timeout(60)
            r = pg.evaluate("""()=>{const c=document.getElementById('ctrl'),R=c.getBoundingClientRect(),o=[];if(R.bottom>document.getElementById('abas').getBoundingClientRect().top+1)o.push('cobre a barra');if(document.getElementById('cv').getBoundingClientRect().height<240)o.push('foto pequena');const rolaV=c.scrollHeight>c.clientHeight+2&&/auto|scroll/.test(getComputedStyle(c).overflowY);
              c.querySelectorAll('button,input:not([type=file]),textarea').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(!rolaV&&r.bottom>R.bottom+1)o.push('cortado '+(e.textContent||e.dataset.k).slice(0,18));let p=e.parentElement,h=false;while(p&&p!==c.parentElement){if(p.scrollWidth>p.clientWidth+1&&/auto|scroll/.test(getComputedStyle(p).overflowX))h=true;p=p.parentElement}if(!h&&(r.right>391||r.left<-1))o.push('fora '+(e.textContent||e.dataset.k).slice(0,18))});return o.slice(0,2)}""")
            if r: ruins.append((a, g, r))
    ok(not ruins, f"14 ferramentas, todos os grupos: nada cortado, foto à vista {ruins[:5]}")
    pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_timeout(300); tira = lambda n: pg.screenshot(path=f"{TMP}/{n}.png"); tira("dedo-ajustes")
    # painel transparente por cima: a foto não encolhe; arrastando a barra, some o resto
    pg.evaluate("__fotos.acao('camSel','foto')"); pg.evaluate("__fotos.aba('')"); pg.wait_for_timeout(300); s0 = cv()[2:]; pg.evaluate("__fotos.aba('ajustes')"); pg.wait_for_timeout(350); s1 = cv(); pn = pg.evaluate("(()=>{const c=document.getElementById('ctrl'),r=c.getBoundingClientRect();return [r.top,getComputedStyle(c).backgroundImage]})()")
    ok(s1[2:] == s0 and s1[1] + s1[3] > pn[0] and "0.7" in pn[1], f"AJUSTES abre POR CIMA, transparente, e a foto fica do mesmo tamanho ({[round(v) for v in s0]})")
    r = pg.evaluate("(()=>{const e=[...document.querySelectorAll('.grp.on .sl input')].find(e=>e.offsetParent).getBoundingClientRect();return [e.left,e.top+e.height/2,e.width]})()"); T("touchStart", (r[0] + r[2] / 2, r[1])); [T("touchMove", (r[0] + r[2] / 2 + 8 * i, r[1])) for i in range(1, 9)]; pg.wait_for_timeout(250); tira("dedo-vendo")
    ok(pg.evaluate("[getComputedStyle(document.querySelector('.grp-topo')).opacity,document.getElementById('ed').classList.contains('vendo')]") == ["0", True], "arrastando a barra, os outros botões somem para ver a foto"); T("touchEnd"); pg.wait_for_timeout(300); ok(not pg.evaluate("document.getElementById('ed').classList.contains('vendo')") and pg.evaluate("getComputedStyle(document.querySelector('.grp-topo')).opacity") == "1", "soltou, tudo volta")
    # olho: toque = antes e depois; segurar = original
    e = pg.locator("#edOriginal").bounding_box(); ex, ey = e["x"] + 20, e["y"] + 20; toca(ex, ey); ok(pg.evaluate("document.getElementById('cv').dataset.modo") == "div", "👁 toque: antes e depois"); toca(ex, ey); T("touchStart", (ex, ey)); pg.wait_for_timeout(380); ok(pg.evaluate("document.getElementById('cv').dataset.modo") == "antes", "👁 segurar: foto original"); T("touchEnd"); pg.wait_for_timeout(300); ok(pg.evaluate("document.getElementById('cv').dataset.modo") == "", "soltar volta")
    # ---- faixa que muda conforme o que está escolhido (mesmo princípio do editor de vídeo)
    faixa = lambda: pg.evaluate("[...document.querySelectorAll('#abas button')].filter(b=>b.getClientRects().length).map(b=>b.getAttribute('aria-label'))")
    ac = lambda k: (pg.locator(f'#abas [data-item="{k}"]').scroll_into_view_if_needed(), pg.locator(f'#abas [data-item="{k}"]').tap(), pg.wait_for_timeout(350))
    f_foto = faixa(); kid = pg.evaluate("'a:'+__fotos.FOTOS[0].adesivos.find(a=>a.img).id"); pg.evaluate("k=>__fotos.acao('camSel',k)", kid); pg.wait_for_timeout(400); f_it = faixa()
    ok("Filtros" in f_foto and "Excluir" not in f_foto and f_it[0] == "Voltar" and "Filtros" not in f_it and all(q in f_it for q in ["Ajustes", "Máscara", "Duplicar", "Trancar", "Opções", "Excluir"]), f"faixa: foto {f_foto[:4]}… × camada {f_it}")
    n = lambda: pg.evaluate("__fotos.FOTOS[0].adesivos.length"); n0 = n(); ac("dup"); n1 = n(); ac("excluir"); ok(n1 == n0 + 1 and n() == n0 and faixa() == f_foto, f"DUPLICAR faz UMA cópia e EXCLUIR apaga só ela ({n0}→{n1}→{n()}), a faixa volta à foto")
    pg.evaluate("k=>__fotos.acao('camSel',k)", kid); pg.wait_for_timeout(350); ac("trava"); tr = faixa(); ac("trava"); ok("Destrancar" in tr and "Trancar" in faixa(), "TRANCAR e DESTRANCAR na faixa")
    ac("mais"); mb = pg.evaluate("(()=>{const m=document.querySelector('.bwf-menu');return m?[m.getBoundingClientRect().bottom<=innerHeight,m.scrollHeight>m.clientHeight]:null})()"); ok(mb and mb[0], f"OPÇÕES abre o menu inteiro na tela {mb}"); pg.evaluate("BWFerr.fecharMenu()")
    ac("volta"); ok(faixa() == f_foto, "‹ volta às ferramentas da foto")
    ok(pg.evaluate("(()=>{const t=document.querySelector('.ed-top'),r=document.getElementById('edSalvar').getBoundingClientRect(),q=t.getBoundingClientRect();return r.top>=q.top+8&&r.bottom<=q.bottom})()"), "SALVAR não encosta no relógio do celular")
    ok(not erros, f"sem erro de página {erros[:3]}"); ctx.close(); b.close()
srv.shutdown(); print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)")); raise SystemExit(1 if falhas else 0)
