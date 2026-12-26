"""EXPORTAR DO EDITOR DE FOTOS (26/12, dono: janela igual à do vídeo, foto direto na galeria, botão EXPORTAR no lugar de SALVAR, 👁 no canto de baixo do celular, PNG com fundo
transparente e sem perda de qualidade). Confere em iPhone, Chrome do Android, app Android (peça nativa v2 e v1) e PC: opções → barra → FOTO PRONTA; para onde o arquivo vai; o
ARQUIVO final (tamanho original, transparência, sobras cortadas) e que o visual do editor não muda.   Uso (na raiz): python3 docs/testes/teste_fotos_exportar.py"""
import base64, io
import os as _o
_A = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "teste_fotos_compacto.py"); _s = open(_A).read(); exec(_s[:_s.index("with sync_playwright() as p:")].replace("PORTA = 8871", "PORTA = 8866"))
im = Image.new("RGB", (3000, 2250), (40, 110, 170)); d = ImageDraw.Draw(im); d.ellipse((1100, 500, 1900, 1700), fill=(220, 60, 50)); im.save(TMP + "/exp1.png"); im.save(TMP + "/exp1.jpg", quality=95)
Image.new("RGB", (1200, 900), (120, 60, 170)).save(TMP + "/exp2.jpg", quality=92)
AND = "Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
NAT = "(()=>{window.__gal=[];let b=0;window.BWGaleriaNativa={versao:()=>VV,novo:()=>{b=0;return '0123456789abcdef'},pedaco:(i,x)=>{b+=atob(x).length;return true},salvar:(i,n,t)=>{window.__gal.push([n,t,b]);return 'ok:Pictures/Brightway'}}})();"
SHARE = "window.__sh=[];navigator.canShare=()=>true;navigator.share=async d=>{window.__sh.push(d.files.map(f=>[f.name,f.type,f.size]))};"
MASK = "(()=>{const f=__fotos.FOTOS[0],m=document.createElement('canvas');m.width=f.prev.width;m.height=f.prev.height;const x=m.getContext('2d');x.fillStyle='#fff';x.beginPath();x.ellipse(m.width/2,m.height*1100/2250,m.width*400/3000,m.height*600/2250,0,0,7);x.fill();f.mask=m})()"
def arq(pg, i=0):
    s = pg.evaluate("i=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(__fotosPronta.blobs[i])})", i); return Image.open(io.BytesIO(base64.b64decode(s)))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for nome, ua, init, cel in (("iPhone", IPHONE, SHARE, 1), ("Chrome Android", AND, "", 1), ("app novo", AND + " BW-Android", SHARE + NAT.replace("VV", "2"), 1), ("app antigo", AND + " BW-Android", SHARE + NAT.replace("VV", "1"), 1), ("PC", None, "", 0)):
        op = {"viewport": {"width": 390, "height": 797}, "has_touch": True, "is_mobile": True, "device_scale_factor": 2} if cel else {"viewport": {"width": 1280, "height": 860}}
        ctx = b.new_context(service_workers="block", user_agent=ua, accept_downloads=True, **op); ctx.route("**/*", rota); ctx.add_init_script(init); pg = ctx.new_page(); er = []; bx = []
        pg.on("pageerror", lambda e: er.append(str(e))); pg.on("download", lambda x: bx.append(x.suggested_filename)); pg.on("dialog", lambda x: x.accept())
        pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(800); pg.set_input_files("#arquivos", [TMP + "/exp1.jpg", TMP + "/exp2.jpg"]); pg.wait_for_timeout(1500); pg.evaluate("__fotos.abrir(0)"); pg.wait_for_timeout(700)
        ok("EXPORTAR" == pg.inner_text("#edSalvar").strip().upper(), f"{nome}: o botão se chama EXPORTAR")
        def pronta(): pg.wait_for_function("!!document.getElementById('fexSalvar')", timeout=60000); pg.wait_for_timeout(700)
        if cel:   # 👁 embaixo
            for aba in ("", "ajustes", "filtros", "texto", "salvar"):
                if aba: pg.evaluate(f"__fotos.aba('{aba}')"); pg.wait_for_timeout(450)
                r = pg.evaluate("(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),e=q('#edOriginal'),c=q('#ctrl'),n=q('.ed-painel');return {dir:innerWidth-e.right,base:e.bottom,topo:Math.min(c.height?c.top:9999,n.top),y:e.top,vis:document.elementFromPoint(e.left+24,e.top+24).closest('#edOriginal')!=null}})()")
                ok(r["vis"] and 4 <= r["dir"] <= 20 and r["base"] <= r["topo"] and r["y"] > 300, f"{nome}: 👁 no canto de baixo, livre dos controles ({aba or 'início'}: {r})")
            pg.tap("#edOriginal"); pg.wait_for_timeout(500); ok(pg.evaluate("document.getElementById('cv').dataset.modo") == "div", f"{nome}: 👁 toque = antes e depois"); pg.tap("#edOriginal"); pg.wait_for_timeout(400)
        else: ok(pg.evaluate("document.getElementById('edOriginal').closest('.ed-top')!=null"), "PC: 👁 continua na barra de cima")
        pg.click("#edSalvar"); pg.wait_for_timeout(300); r = pg.evaluate("(()=>{const c=document.querySelector('.fex-c').getBoundingClientRect(),i=document.getElementById('fexIr').getBoundingClientRect();return [c.left>=0,c.right<=innerWidth,i.bottom<=innerHeight,i.height>=40,document.querySelector('.fex-corpo').scrollWidth<=document.querySelector('.fex-corpo').clientWidth]})()")
        ok(all(r), f"{nome}: janela inteira na tela, EXPORTAR à vista ({r})"); ok("3000 × 2250" in pg.inner_text("#fexRes"), f"{nome}: diz o que sai ({pg.inner_text('#fexRes')[:60]!r})")
        pg.screenshot(path=TMP + f"/exp_{nome.replace(' ', '_')}_1.png"); pg.click("#fexIr"); pronta(); pg.screenshot(path=TMP + f"/exp_{nome.replace(' ', '_')}_2.png")
        g = pg.inner_text("#fexGal"); a = arq(pg); ok(a.size == (3000, 2250) and a.format == "JPEG", f"{nome}: tamanho ORIGINAL no arquivo {a.size}")
        if nome == "iPhone": s = pg.evaluate("__sh"); ok(len(s) == 1 and s[0][0][1] == "image/jpeg" and not bx, f"iPhone: a folha do sistema abre sozinha com a foto ({s})")
        if nome == "Chrome Android": ok(len(bx) == 1 and "Baixada" in g, f"Chrome Android: baixou sozinho ({bx})")
        if nome == "app novo": s = pg.evaluate("__gal"); ok(len(s) == 1 and s[0][1] == "image/jpeg" and s[0][2] == pg.evaluate("__fotosPronta.bytes") and "na galeria" in g and not bx and not pg.evaluate("__sh.length"), f"app novo: arquivo inteiro na galeria ({s})")
        if nome == "app antigo":
            ok(not pg.evaluate("__gal.length") and not bx, "app antigo: nada gravado com tipo errado"); pg.click("#fexSalvar"); pg.wait_for_timeout(400); ok(pg.evaluate("__sh.length") == 1, "app antigo: SALVAR abre a folha do sistema")
        if nome == "PC": ok(len(bx) == 1 and "Downloads" in g, f"PC: baixou ({bx})")
        pg.click("#fexFechar"); pg.wait_for_timeout(200)
        # PNG FUNDO TRANSPARENTE
        pg.evaluate(MASK); antes = pg.evaluate("[__fotos.FOTOS[0].fundo.modo,__fotos.G().borda.est]"); pg.evaluate("__fotos.G().borda.est='branca'") if nome == "PC" else None
        pg.click("#edSalvar"); pg.wait_for_timeout(250); pg.click('[data-pronto="transp"]'); pg.wait_for_timeout(150); ok("fundo transparente" in pg.inner_text("#fexRes") and "25 MB" not in pg.inner_text("#fexRes"), f"{nome}: janela diz PNG transparente"); pg.click("#fexIr"); pronta()
        a = arq(pg); ok(a.format == "PNG" and a.mode == "RGBA" and a.size == (3000, 2250) and a.getpixel((20, 20))[3] == 0 and a.getpixel((1500, 1100))[3] == 255 and abs(a.getpixel((1500, 1100))[0] - 220) < 8, f"{nome}: PNG com fundo transparente de verdade {a.size} {a.getpixel((20, 20))} {a.getpixel((1500, 1100))}")
        ok(pg.evaluate("__fotos.FOTOS[0].fundo.modo") == antes[0], f"{nome}: o visual no editor não mudou"); pg.click("#fexFechar")
        if nome in ("iPhone", "PC"):
            pg.click("#edSalvar"); pg.wait_for_timeout(200); pg.check("#fexAp"); pg.click("#fexIr"); pronta(); a = arq(pg); ok(abs(a.size[0] - 800) < 40 and abs(a.size[1] - 1200) < 40, f"{nome}: parte vazia cortada {a.size}"); pg.click("#fexFechar")
        # TODAS
        n0 = len(bx); pg.click("#edSalvar"); pg.wait_for_timeout(200); pg.click('[data-pronto="alta"]'); pg.click('[data-quais="zip"]'); pg.click("#fexIr"); pronta(); pg.wait_for_timeout(900)
        if nome == "app novo": ok(len(pg.evaluate("__gal")) == 4 and "2 fotos salvas" in pg.inner_text("#fexGal"), f"app novo: as duas fotos soltas na galeria {pg.evaluate('__gal.map(x=>x[0])')}")
        if nome == "Chrome Android": ok(len(bx) - n0 == 2 and not any(x.endswith(".zip") for x in bx), f"Chrome Android: duas fotos soltas, sem ZIP ({bx})")
        if nome == "iPhone": ok(len(pg.evaluate("__sh")[-1]) == 2, "iPhone: as duas fotos na mesma folha")
        if nome == "PC": ok(bx[-1].endswith(".zip"), f"PC: todas num ZIP ({bx[-1]})")
        pg.click("#fexFechar"); pg.click("#edSalvar"); pg.wait_for_timeout(150); pg.keyboard.press("Escape"); pg.wait_for_timeout(150); ok(pg.evaluate("!document.getElementById('fexJan') && !document.getElementById('ed').hidden"), f"{nome}: Esc fecha só a janela")
        if nome == "PC":   # erro da IA: aviso claro, nada trava; cancelar volta
            pg.evaluate("delete __fotos.FOTOS[0].mask"); pg.click("#edSalvar"); pg.wait_for_timeout(150); pg.click('[data-pronto="transp"]'); ok("25 MB" in pg.inner_text("#fexRes"), "sem recorte: avisa que tira o fundo antes"); pg.click("#fexIr"); pg.wait_for_function("document.querySelector('#fexOc [role=alert]')", timeout=60000); ok("RECORTE" in pg.inner_text("#fexOc"), f"IA indisponível: {pg.inner_text('#fexOc')[:90]!r}"); pg.click("#fexFechar")
            pg.evaluate("void __fotos.exportar('zip')"); pg.wait_for_selector("#fexCanc"); pg.click("#fexCanc"); pg.wait_for_function("document.getElementById('fexOc').hidden", timeout=30000); ok(True, "CANCELAR volta para o editor")
        ok(not er, f"{nome}: sem erro de JS {er[:2]}"); ctx.close()
    b.close()
srv.shutdown(); print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}")); raise SystemExit(1 if falhas else 0)
