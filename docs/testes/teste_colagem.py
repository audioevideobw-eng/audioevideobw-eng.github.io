#!/usr/bin/env python3
"""Teste local da FOTO COLAGEM (28/11): abre sem erro nem estouro, modo foco, todos os modelos e layouts desenham, ＋ PÔR FOTOS é um <label> com o
input por cima (iPhone), as fotos entram nos lugares (PIXEL), arrastar uma foto até outra TROCA (PIXEL), enquadrar, texto e ícone, a animação
MONTA aos poucos (t curto = lugar vazio, fim = foto), PNG no tamanho do projeto, PARTIR PARA O FEED (3 pedaços), GERAR VÍDEO (MP4 conferido no
ffprobe e a cor certa no fim), ➜ LINHA DO TEMPO, recarregar mantém tudo, nada sai do aparelho, abas do celular. 1280 e 390 px.
Uso (na raiz): python3 docs/testes/teste_colagem.py"""
import http.server, os, socketserver, subprocess, threading, tempfile, json, base64
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8879; TMP = "/tmp/teste_colagem"
os.makedirs(TMP, exist_ok=True)
from PIL import Image
CORES = (("vermelha", (230, 30, 40)), ("azul", (30, 70, 230)), ("amarela", (240, 210, 20)), ("verde", (20, 190, 90)))
for nome, cor in CORES: Image.new("RGB", (900, 1100), cor).save(f"{TMP}/{nome}.png")
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return {select(){return this},eq(){return this},maybeSingle:async()=>({data:null}),upsert:async()=>({}),then:r=>r({data:[]})}},rpc:async()=>({data:null}),channel(){return {on(){return this},subscribe(){return this}}},removeChannel(){}}}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"; FORA = []
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    if "/trends/amostras/colagem/" in u: return r.abort()   # fotos de exemplo (só leitura); no teste ficam os desenhos
    FORA.append(u); return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
SEM = "document.documentElement.scrollWidth - document.documentElement.clientWidth"
C = "__colagem"
def perto(c, alvo, tol=50): return len(c) == 3 and all(abs(a - b) <= tol for a, b in zip(c, alvo))
# cor no centro de cada lugar, numa imagem parada (render sem t = colagem pronta)
CELS = """(()=>{const L=__colagem, P=L.P(), W=Math.round(P.w/3), H=Math.round(P.h/3), c=L.render(W,H,{}), x=c.getContext('2d'), g=L.geo();
  return g.cels.map(q=>{ if(!q) return null; const d=x.getImageData(Math.round(q.cx*W)-3,Math.round(q.cy*H)-3,7,7).data; let r=0,gg=0,b=0; for(let i=0;i<d.length;i+=4){r+=d[i];gg+=d[i+1];b+=d[i+2]} const n=d.length/4; return [Math.round(r/n),Math.round(gg/n),Math.round(b/n)] }) })()"""
def pixel(arq, t, x, y):
    return list(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-i", arq, "-frames:v", "1", "-vf", f"crop=6:6:{x}:{y},scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout)
SAIDA = tempfile.mkdtemp(prefix="teste-colagem-")
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        FORA.clear(); cel = largura < 500
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=cel, accept_downloads=True); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        def aba(a):
            if cel and pg.evaluate("document.getElementById('fcGrade').dataset.aba") != a: pg.click(f'#fcAbas [data-aba="{a}"]'); pg.wait_for_timeout(150)
        def parar():
            if pg.evaluate("document.getElementById('fcTocar').textContent.indexOf('PAUSAR')>=0"): pg.evaluate("document.getElementById('fcTocar').click()")
            pg.evaluate("document.getElementById('fcInicio').click()"); pg.wait_for_timeout(120)
        pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(800)
        ok(pg.evaluate(SEM) <= 0, "abre sem estouro")
        ok(pg.evaluate("[...document.querySelectorAll('button')].filter(b => b.offsetParent && !(b.textContent.trim() || b.getAttribute('aria-label') || b.title)).length") == 0, "todo botão tem nome")
        ok(pg.evaluate("document.documentElement.classList.contains('bw-foco')"), "modo foco (página de criação)")
        n = pg.evaluate(f"{C}.MODELOS.length"); nm = pg.locator("#fcMods .fc-md").count()
        ok(n >= 40 and nm == n, f"galeria com todos os modelos ({nm} de {n})")
        mi = pg.evaluate("""async()=>{const L=[...document.querySelectorAll('#fcMods img')],dentro=i=>{const r=i.getBoundingClientRect();return r.width>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight};
          const vis=L.filter(dentro),feitas=L.filter(i=>i.src.startsWith('data:image')).length,u=L[L.length-1],antes=u.src.startsWith('data:image');u.scrollIntoView({block:'center',inline:'center'});await new Promise(r=>setTimeout(r,900));
          const depois=u.src.startsWith('data:image');L[0].scrollIntoView({block:'center',inline:'center'});await new Promise(r=>setTimeout(r,300));return [vis.length,vis.filter(i=>i.src.startsWith('data:image')).length,feitas,L.length,antes,depois]}""")
        ok(mi[0] > 0 and mi[1] == mi[0] and mi[5], f"miniaturas: as {mi[0]} que aparecem estão desenhadas ({mi[2]} de {mi[3]} no total) e a última se desenha ao rolar até ela (antes {mi[4]}, depois {mi[5]})")
        nl = pg.locator("#fcLayouts .fc-lay").count(); ok(nl >= 30, f"{nl} grades e formas")
        # cada modelo e cada grade desenha (parado e no meio da animação) sem erro
        rmods = pg.evaluate(f"""(()=>{{const L={C}, ruins=[]; L.MODELOS.forEach(m=>{{ try {{ L.escolherModelo(m.id); const P=L.P(); L.render(200,Math.round(200*P.h/P.w),{{}}); L.render(200,Math.round(200*P.h/P.w),{{t:0.9}}); L.render(200,Math.round(200*P.h/P.w),{{t:20}}) }} catch(e) {{ ruins.push(m.id+': '+e.message) }} }});
          L.LAYOUTS.forEach(l=>{{ try {{ L.trocarLayout(l.id); L.render(160,200,{{}}); L.render(160,200,{{t:1}}) }} catch(e) {{ ruins.push(l.id+': '+e.message) }} }}); return ruins }})()""")
        ok(not rmods, f"todos os modelos e grades desenham ({rmods[:2]})")
        pg.wait_for_timeout(300); parar()
        # ＋ PÔR FOTOS é um label com o input POR CIMA (o dedo no iPhone toca direto no input)
        aba("fot")
        q = pg.evaluate("(()=>{const l=document.querySelector('#fcArq').parentElement, r=l.getBoundingClientRect(); const e=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return [l.tagName, e && e.id]})()")
        ok(q == ["LABEL", "fcArq"], f"＋ PÔR FOTOS: o toque cai no input de arquivo ({q})")
        if not cel: aba("mod")
        pg.evaluate(f"{C}.escolherModelo('fam-grade')"); pg.wait_for_timeout(200); parar()
        pg.set_input_files("#fcArq", [f"{TMP}/{n}.png" for n, _ in CORES])
        pg.wait_for_function(f"{C}.P().ordem.filter(f=>f && {C}.FOTOS[f]).length === 4", timeout=20000); pg.wait_for_timeout(400); parar()
        cs = pg.evaluate(CELS)
        ok(all(perto(c, cor) for c, (_, cor) in zip(cs, CORES)), f"as 4 fotos entraram nos 4 lugares, na ordem ({cs})")
        ok(pg.locator("#fcLista .fc-ft").count() == 4, "as 4 fotos aparecem na lista")
        # arrastar a foto 1 até a 2 = TROCA de lugar
        aba("mod") if cel else None
        r = pg.evaluate("(()=>{const c=document.getElementById('fcCv').getBoundingClientRect(); return [c.left,c.top,c.width,c.height]})()")
        g = pg.evaluate(f"{C}.geo().cels.map(q=>[q.cx,q.cy])")
        x0, y0 = r[0] + g[0][0] * r[2], r[1] + g[0][1] * r[3]; x1, y1 = r[0] + g[1][0] * r[2], r[1] + g[1][1] * r[3]
        pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x0 + 20, y0 + 6, steps=4); pg.mouse.move(x1, y1, steps=10); pg.mouse.up(); pg.wait_for_timeout(300)
        cs2 = pg.evaluate(CELS)
        ok(perto(cs2[0], CORES[1][1]) and perto(cs2[1], CORES[0][1]), f"arrastar a 1ª até a 2ª troca as fotos de lugar ({cs2[:2]})")
        pg.wait_for_timeout(450); pg.click("#fcDesfazer"); pg.wait_for_timeout(300)
        cs3 = pg.evaluate(CELS); ok(perto(cs3[0], CORES[0][1]) and perto(cs3[1], CORES[1][1]), f"↶ DESFAZER volta a troca ({cs3[:2]})")
        # tocar num lugar escolhe; ajustes da foto escolhida
        pg.mouse.click(x0, y0); pg.wait_for_timeout(250)
        ok(pg.evaluate(f"{C}.sel().cel") == 0, "tocar num lugar escolhe a foto")
        if cel: aba("fot")
        ok(pg.locator("#fcSel").is_visible() and pg.locator('#fcSel [data-bwg="fcCel"] [data-g="cw"]').count() == 1, "painel FOTO ESCOLHIDA aparece com girar/espelhar/zoom")
        pg.evaluate("document.querySelector('#fcSel [data-cfiltro=pb]').click()"); pg.wait_for_timeout(250)
        c0 = pg.evaluate(CELS)[0]
        ok(abs(c0[0] - c0[1]) < 12 and abs(c0[1] - c0[2]) < 12, f"filtro P&B só nesta foto ({c0})")
        pg.evaluate("document.querySelector('#fcSel [data-cacao=zerar]').click()"); pg.wait_for_timeout(150)
        pg.wait_for_timeout(450)
        pg.keyboard.press("Escape")
        # texto e ícone
        if cel: aba("txt")
        nt = pg.evaluate(f"{C}.P().textos.length"); pg.locator('[data-acao="novotexto"]').click(); pg.wait_for_timeout(250)
        ok(pg.evaluate(f"{C}.P().textos.length") == nt + 1, "＋ TEXTO cria um texto")
        pg.keyboard.type(" Festa da Ana"); pg.wait_for_timeout(250)
        ok("Festa da Ana" in pg.evaluate(f"{C}.P().textos[{nt}].t"), "digitar muda o texto na colagem")
        na = pg.evaluate(f"{C}.P().ades.length"); pg.evaluate(f"{C}.novoAdesivo('balao')"); pg.wait_for_timeout(250)
        ok(pg.evaluate(f"{C}.P().ades.length") == na + 1 and pg.locator("#fcAdes [data-novoade]").count() > 40, "ícones animados e emojis para pôr na colagem")
        # animação: a colagem se MONTA aos poucos
        pg.evaluate(f"{C}.P().anim.entrada='montar'"); pg.evaluate(f"{C}.P().anim.ordem='ordem'")
        info = pg.evaluate(f"""(()=>{{const L={C}, P=L.P(), W=270, H=Math.round(W*P.h/P.w); const tm=L.tempos(P);
          const vivos=t=>{{L.render(W,H,{{t:t}}); return L.geo().cels.filter(q=>q).length}}; return [vivos(0.05), vivos(0.3+tm.ritmo*1.5+0.1), vivos(tm.fimFotos+0.2), tm.dur]}})()""")
        ok(info[0] == 0 and 0 < info[1] < 4 and info[2] == 4, f"a colagem se monta aos poucos (0 s: {info[0]}, meio: {info[1]}, fim: {info[2]} fotos)")
        pg.evaluate("document.getElementById('fcTocar').click()"); pg.wait_for_timeout(700)
        ok("PAUSAR" in pg.evaluate("document.getElementById('fcTocar').textContent") and pg.evaluate("+document.getElementById('fcScrub').value") > 0.2, "▶ VER ANIMAÇÃO toca na prévia")
        parar()
        if cel: aba("mov")
        ok(pg.locator("#fcMov [data-ent]").count() >= 10 and pg.locator("#fcMov [data-over]").count() >= 20, "entradas e efeitos/overlays para escolher")
        # baixar PNG no tamanho do projeto
        pg.click("#fcBaixar"); pg.wait_for_timeout(300)
        ok(pg.locator("#fcFolha").is_visible(), "folha BAIXAR abre")
        with pg.expect_download() as d: pg.click("#fcPng")
        arq = os.path.join(SAIDA, f"col-{largura}.png"); d.value.save_as(arq)
        im = Image.open(arq); P = pg.evaluate(f"[{C}.P().w,{C}.P().h]")
        ok(list(im.size) == P, f"PNG no tamanho do projeto ({im.size} = {P})")
        ok(pg.locator("#fcFolha [data-bwcr-bt]").count() >= 1, "botão ➜ MANDAR PARA A LINHA DO TEMPO")
        pg.click("#fcFechar")
        # partir para o feed
        pg.evaluate("v=>{const s=document.getElementById('fcFmt');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}", "feed3"); pg.wait_for_timeout(300)
        pg.click("#fcBaixar"); pg.wait_for_timeout(200)
        ok(pg.locator("#fcPartes").is_visible(), "✂ PARTIR PARA O FEED aparece no formato de 3 posts")
        baixados = []
        pg.on("download", lambda dd: baixados.append(dd))
        pg.click("#fcPartes"); pg.wait_for_timeout(2500)
        tams = []
        for i, dd in enumerate(baixados):
            pth = os.path.join(SAIDA, f"parte-{largura}-{i}.jpg"); dd.save_as(pth); tams.append(Image.open(pth).size)
        ok(len(tams) == 3 and all(t == (1080, 1350) for t in tams), f"3 pedaços de 1080×1350 ({tams})")
        pg.click("#fcFechar")
        pg.evaluate("v=>{const s=document.getElementById('fcFmt');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}", "post"); pg.wait_for_timeout(300)
        ok(pg.evaluate(SEM) <= 0, "sem estouro depois de tudo")
        # vídeo
        pg.evaluate(f"(()=>{{const P={C}.P(); P.anim.dur=4; P.anim.ritmo=0.2; P.over=[]}})()")
        pg.click("#fcBaixar"); pg.wait_for_timeout(300); pg.select_option("#fcQual", index=0)
        pg.click("#fcGerarVid")
        pg.wait_for_function("!document.getElementById('fcVidPronto').hidden || /Não deu/.test(document.getElementById('fcVidTxt').textContent)", timeout=240000)
        txt = pg.inner_text("#fcVidTxt"); ok("pronto" in txt, f"vídeo gerado ({txt})")
        href = pg.get_attribute("#fcVidBaixar", "href")
        dados = pg.evaluate("async u => { const r = await fetch(u); const b = new Uint8Array(await r.arrayBuffer()); let s=''; for (let i=0;i<b.length;i+=32768) s+=String.fromCharCode.apply(null,b.subarray(i,i+32768)); return btoa(s); }", href)
        mp4 = os.path.join(SAIDA, f"col-{largura}.mp4"); open(mp4, "wb").write(base64.b64decode(dados))
        inf = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height:format=duration", "-of", "json", mp4], capture_output=True, text=True).stdout)
        w, h = inf["streams"][0]["width"], inf["streams"][0]["height"]; dur = float(inf["format"]["duration"]); dv = pg.evaluate(f"{C}.tempos({C}.P()).dur")
        ok(inf["streams"][0]["codec_name"] == "h264" and abs(dur - dv) < 0.4 and abs(w / h - 1080 / 1350) < 0.02, f"MP4 H.264 {w}×{h}, {dur:.1f} s de {dv:.1f}")
        g0 = pg.evaluate(f"{C}.geo().cels[0]")
        a = pixel(mp4, 0.05, int(g0["cx"] * w), int(g0["cy"] * h)); z = pixel(mp4, dv - 0.3, int(g0["cx"] * w), int(g0["cy"] * h))
        ok(not perto(a, CORES[0][1]) and perto(z, CORES[0][1], 70), f"no MP4 o 1º lugar começa vazio e termina com a foto ({a} → {z})")
        ok(pg.locator("#fcVidPronto [data-bwcr-bt]").count() >= 1, "➜ LINHA DO TEMPO ao lado do vídeo")
        pg.click("#fcFechar")
        # recarregar mantém o projeto e as fotos
        nome = pg.evaluate(f"{C}.P().id"); pg.wait_for_timeout(900)
        pg.reload(); pg.wait_for_function("window.__fcPronto", timeout=20000); pg.wait_for_timeout(500)
        ok(pg.evaluate(f"{C}.P().id") == nome and pg.evaluate(f"{C}.P().ordem.filter(f=>f && {C}.FOTOS[f]).length") == 4, "recarregar: a colagem e as fotos voltam")
        if cel:
            aba("mod"); ok(pg.locator("#fcEsq").is_visible() and pg.locator("#fcDir").is_hidden(), "celular: aba MODELOS")
            aba("fot"); ok(pg.locator("#fcFot").is_visible() and pg.locator("#fcAju").is_hidden(), "celular: aba FOTOS")
            ok(pg.evaluate("document.getElementById('fcCv').getBoundingClientRect().top") < 200, "celular: a prévia fica no alto")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0] if erros else ""))
        ok(not FORA, "nada saiu do aparelho" + (": " + FORA[0] if FORA else ""))
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
raise SystemExit(1 if falhas else 0)
