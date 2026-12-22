#!/usr/bin/env python3
"""Teste local do CARROSSEL CONTÍNUO da FOTO COLAGEM (28/11): formato com N slides (largura = N × 1080), modelos de carrossel, fotos que
CRUZAM a emenda (a mesma foto aparece no fim de um slide e no começo do outro — PIXEL nos JPG partidos), mudar o nº de slides mantém os
textos no slide deles, emendas tracejadas só na prévia, VÍDEO num lugar (cor do take no PIXEL), TRILHAS DA CASA (8, nenhuma muda nem
estourada, a música continua de um slide para o outro), UM VÍDEO POR SLIDE (MP4 conferidos no ffprobe, com som), recarregar mantém, nada sai
do aparelho. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_colagem_carrossel.py"""
import http.server, os, socketserver, subprocess, threading, tempfile, json, base64
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8881; TMP = "/tmp/teste_colagem_car"
os.makedirs(TMP, exist_ok=True)
from PIL import Image
CORES = (("vermelha", (230, 30, 40)), ("azul", (30, 70, 230)), ("amarela", (240, 210, 20)), ("verde", (20, 190, 90)), ("roxa", (140, 40, 200)), ("laranja", (250, 130, 20)), ("ciano", (20, 200, 220)), ("rosa", (240, 90, 170)), ("cinza", (110, 110, 110)))
for nome, cor in CORES: Image.new("RGB", (900, 1100), cor).save(f"{TMP}/{nome}.png")
VID = f"{TMP}/take.mp4"
if not os.path.exists(VID):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x14C85A:s=640x800:d=3:r=30", "-c:v", "libx264", "-pix_fmt", "yuv420p", VID], check=True)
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
def perto(c, alvo, tol=55): return c is not None and len(c) == 3 and all(abs(a - b) <= tol for a, b in zip(c, alvo))
B64 = "async u => { const r = await fetch(u); const b = new Uint8Array(await r.arrayBuffer()); let s=''; for (let i=0;i<b.length;i+=32768) s+=String.fromCharCode.apply(null,b.subarray(i,i+32768)); return btoa(s); }"
SAIDA = tempfile.mkdtemp(prefix="teste-carrossel-")
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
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
        pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(600)
        # formato carrossel
        pg.evaluate("v=>{const s=document.getElementById('fcFmt');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}", "car45"); pg.wait_for_timeout(300)
        P = pg.evaluate(f"(()=>{{const P={C}.P(); return [P.w,P.h,{C}.nSlides(),{C}.layDe().car||false]}})()")
        ok(P == [5400, 1350, 5, True], f"CARROSSEL 4:5: 5 slides, 5400×1350 e grade de carrossel ({P})")
        aba("fmt")
        ok(pg.locator("#fcCarBox").is_visible(), "campo de SLIDES aparece no topo")
        aba("mod")
        ok(pg.evaluate(SEM) <= 0, "carrossel sem estouro")
        ncar = pg.evaluate(f"{C}.MODELOS.filter(m=>m.cat==='carrossel').length"); ok(ncar >= 35, f"{ncar} modelos de carrossel contínuo (vários nichos)")
        est = pg.evaluate(f"{C}.MODELOS.filter(m=>m.cat==='carrossel' && m.anim.entrada==='nenhuma').length"); ok(est >= 4 and ncar - est >= 20, f"animados ({ncar-est}) e estáticos ({est})")
        figs = pg.evaluate(f"{C}.MODELOS.reduce((a,m)=>a.concat(m.ades.filter(q=>/^(fala|bilhete|rasgo)$/.test(q.e)).map(q=>q.k)),[])")
        ok(figs and all(k == "fig" for k in figs), f"balões, bilhetes e tiras são figuras próprias ({len(figs)})")
        pg.click('#fcCats [data-tipo="parado"]'); pg.wait_for_timeout(200); nparado = pg.locator("#fcMods .fc-md").count(); pg.click('#fcCats [data-tipo="todos"]')
        ok(nparado >= est, f"filtro ▢ ESTÁTICOS mostra os parados ({nparado})")
        ruins = pg.evaluate(f"""(()=>{{const L={C}, r=[]; L.MODELOS.filter(m=>m.cat==='carrossel').forEach(m=>{{ try {{ L.escolherModelo(m.id); const P=L.P(); if(P.w!==1080*L.nSlides()) r.push(m.id+' largura'); L.render(600,150,{{}}); L.render(600,150,{{t:1}}) }} catch(e) {{ r.push(m.id+': '+e.message) }} }});
          ['carCruza','carPolaroid','carMosaico','carFilme','carGrade','carPano'].forEach(id=>{{ try {{ L.trocarLayout(id); L.render(600,150,{{}}) }} catch(e) {{ r.push(id+': '+e.message) }} }}); return r }})()""")
        ok(not ruins, f"todo modelo e grade de carrossel desenha ({ruins[:2]})")
        pg.wait_for_timeout(200); parar()
        pg.evaluate(f"{C}.escolherModelo('car-minimal')"); pg.wait_for_timeout(250); parar()
        cruza = pg.evaluate(f"(()=>{{const L={C}.layDe(), n={C}.nSlides(); return L.cels.filter(c=>{{for(let k=1;k<n;k++) if(c.x<k/n-0.02&&c.x+c.w>k/n+0.02) return true; return false}}).length}})()")
        ok(cruza >= 4, f"{cruza} fotos cruzam a emenda entre os slides")
        # fotos
        aba("fot"); pg.set_input_files("#fcArq", [f"{TMP}/{n}.png" for n, _ in CORES])
        pg.wait_for_function(f"{C}.P().ordem.filter(f=>f && {C}.FOTOS[f]).length >= 9", timeout=30000); pg.wait_for_timeout(400); parar()
        # mudar o nº de slides: textos ficam no slide deles
        x0 = pg.evaluate(f"{C}.P().textos[0].x")
        aba("fmt"); pg.fill("#fcSlides", "3"); pg.dispatch_event("#fcSlides", "change"); pg.wait_for_timeout(400)
        P3 = pg.evaluate(f"(()=>{{const P={C}.P(); return [P.w,{C}.nSlides(),P.textos[0].x,P.textos[P.textos.length-1].x]}})()")
        ok(P3[0] == 3240 and P3[1] == 3 and abs(P3[2] - x0 * 5 / 3) < 0.002, f"3 slides: 3240 px e o título continua no 1º slide ({P3})")
        ok(P3[3] <= 1.0, f"o texto do último slide não saiu da imagem ({P3[3]:.3f})")
        # emendas tracejadas só na prévia
        dif = pg.evaluate(f"""(()=>{{const L={C}, P=L.P(), W=1080, H=Math.round(W*P.h/P.w), a=L.render(W,H,{{previa:true}}), z=L.render(W,H,{{}}), x=Math.round(W/3), d1=a.getContext('2d').getImageData(x-1,0,3,H).data, d2=z.getContext('2d').getImageData(x-1,0,3,H).data; let laranja=0, laranja2=0;
          const L2=L.render(W,H,{{}}), d3=L2.getContext('2d').getImageData(x-1,0,3,H).data; for(let i=0;i<d1.length;i+=4){{ if(Math.abs(d1[i]-d2[i])+Math.abs(d1[i+2]-d2[i+2])>60) laranja++; if(Math.abs(d3[i]-d2[i])+Math.abs(d3[i+2]-d2[i+2])>60) laranja2++; }} return [laranja, laranja2] }})()""")
        ok(dif[0] > 10 and dif[1] == 0, f"emenda tracejada na prévia, nunca no arquivo ({dif})")
        # partir em slides: a foto que cruza aparece no fim de um slide E no começo do outro
        pg.evaluate(f"{C}.P().car.num=false; {C}.P().car.deslize=false; {C}.P().car.linha=false; {C}.ver()")
        pg.click("#fcBaixar"); pg.wait_for_timeout(250)
        ok(pg.locator("#fcPartes").is_visible() and "3 SLIDES" in pg.inner_text("#fcPartes"), f"botão ✂ 3 SLIDES ({pg.inner_text('#fcPartes')})")
        ok("POR SLIDE" in pg.inner_text("#fcGerarVid"), "botão 🎬 UM VÍDEO POR SLIDE")
        baixados = []; pg.on("download", lambda dd: baixados.append(dd))
        pg.click("#fcPartes"); pg.wait_for_timeout(2600)
        ims = []
        for i, dd in enumerate(baixados):
            pth = os.path.join(SAIDA, f"slide-{largura}-{i}.jpg"); dd.save_as(pth); ims.append(Image.open(pth).convert("RGB"))
        ok(len(ims) == 3 and all(im.size == (1080, 1350) for im in ims), f"3 slides de 1080×1350 ({[im.size for im in ims]})")
        if len(ims) == 3:
            seam = pg.evaluate(f"""(()=>{{const L={C}, n=3, c=L.layDe().cels.filter(q=>q.x<1/n-0.02&&q.x+q.w>1/n+0.02)[0]; return c ? c.y + c.h/2 : null }})()""")
            yy = int(seam * 1350) if seam else 675
            fim = ims[0].getpixel((1070, yy)); ini = ims[1].getpixel((10, yy))
            ok(seam is not None and all(abs(a - b) < 40 for a, b in zip(fim, ini)) and max(fim) - min(fim) > 60, f"a foto da emenda continua do slide 1 para o 2 ({fim} → {ini})")
        pg.click("#fcFechar")
        # vídeo num lugar
        aba("fot"); pg.set_input_files("#fcArq", [VID])
        pg.wait_for_function(f"Object.values({C}.FOTOS).some(F=>F.video)", timeout=30000); pg.wait_for_timeout(500)
        ok(pg.locator("#fcLista .fc-vid").count() == 1, "o take aparece na lista com ▶")
        cv = pg.evaluate(f"""(async()=>{{const L={C}, P=L.P(), vid=Object.keys(L.FOTOS).filter(k=>L.FOTOS[k].video)[0]; P.ordem[0]=vid; L.ver(); await new Promise(r=>setTimeout(r,400)); const W=1080, H=Math.round(W*P.h/P.w), c=L.render(W,H,{{}}), g=L.geo().cels[0], d=c.getContext('2d').getImageData(Math.round(g.cx*W)-2,Math.round(g.cy*H)-2,5,5).data; return [d[0],d[1],d[2]] }})()""")
        ok(perto(cv, (20, 200, 90), 60), f"o lugar 1 mostra o quadro do vídeo ({cv})")
        # trilhas da casa
        aba("mov")
        ok(pg.locator(".fc-tr").count() == 8, f"8 trilhas da casa na lista ({pg.locator('.fc-tr').count()})")
        med = pg.evaluate("""(async()=>{const o=[]; for (const t of BWTrilhas.LISTA){ const b=await BWTrilhas.gerar(t.id,6), d=b.getChannelData(0); let pk=0, s=0; for(let i=0;i<d.length;i++){ const v=Math.abs(d[i]); if(v>pk) pk=v; s+=d[i]*d[i]; } o.push([t.id, +pk.toFixed(3), +Math.sqrt(s/d.length).toFixed(4)]); } return o })()""")
        ok(all(0.02 < m[1] < 1.0 and m[2] > 0.004 for m in med), f"nenhuma trilha muda nem estourada ({med})")
        if cel: pg.locator('.gc-barra button:visible[data-gc="Trilhas livres"]').click()
        pg.click('[data-trilha="lofi"]'); pg.wait_for_function(f"{C}.P().musica.id==='casa:lofi' && !!{C}.som()", timeout=20000)
        ok(pg.locator('[data-trilha="lofi"]').inner_text().find("NO VÍDEO") >= 0, "USAR marca ✓ NO VÍDEO")
        cont = pg.evaluate(f"""(async()=>{{const L={C}, a=await L.somDoVideo(3,0), b=await L.somDoVideo(3,3), S=L.som(), sr=S.sampleRate, ref=S.getChannelData(0), i0=Math.round(3*sr*48000/sr); let e=0, n=0; for(let k=2000;k<6000;k+=7){{ e+=Math.abs(b.L[k]-ref[Math.round((3+k/48000)*sr)]*L.P().musica.volume); n++; }} return [e/n, b.L.length] }})()""")
        ok(cont[0] < 0.02, f"a música do slide 2 começa onde a do slide 1 acabou (diferença {cont[0]:.4f})")
        # um vídeo por slide (só no PC: demora)
        if not cel:
            pg.evaluate(f"(()=>{{const P={C}.P(); P.anim.dur=3; P.anim.ritmo=0.15; P.over=[]}})()")
            pg.click("#fcBaixar"); pg.wait_for_timeout(300); pg.select_option("#fcQual", index=0)
            pg.click("#fcGerarVid")
            pg.wait_for_function("!document.getElementById('fcVidPronto').hidden || /Não deu/.test(document.getElementById('fcVidTxt').textContent)", timeout=400000)
            txt = pg.inner_text("#fcVidTxt"); ok("3 vídeos prontos" in txt, f"vídeos gerados ({txt})")
            links = pg.evaluate("[...document.querySelectorAll('#fcVidLista a')].map(a=>a.href)")
            ok(len(links) == 3, f"3 links SLIDE 01/02/03 ({len(links)})")
            for i, u in enumerate(links):
                mp4 = os.path.join(SAIDA, f"slide-{i}.mp4"); open(mp4, "wb").write(base64.b64decode(pg.evaluate(B64, u)))
                inf = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height:format=duration", "-of", "json", mp4], capture_output=True, text=True).stdout)
                vs = [s for s in inf["streams"] if s["codec_type"] == "video"]; au = [s for s in inf["streams"] if s["codec_type"] == "audio"]
                vol = subprocess.run(["ffmpeg", "-i", mp4, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
                mv = [l for l in vol.splitlines() if "mean_volume" in l]; mvv = float(mv[0].split(":")[1].replace("dB", "")) if mv else -99
                ok(vs and vs[0]["codec_name"] == "h264" and abs(vs[0]["width"] / vs[0]["height"] - 1080 / 1350) < 0.02 and au and mvv > -45, f"slide {i+1}: H.264 {vs[0]['width'] if vs else '?'}×{vs[0]['height'] if vs else '?'}, som {mvv:.1f} dB")
            pg.click("#fcFechar")
        # recarregar
        pg.wait_for_timeout(900); pid = pg.evaluate(f"{C}.P().id")
        pg.reload(); pg.wait_for_function("window.__fcPronto", timeout=30000); pg.wait_for_timeout(700)
        R = pg.evaluate(f"(()=>{{const P={C}.P(); return [P.id, P.formato, {C}.nSlides(), P.musica.id, Object.values({C}.FOTOS).some(F=>F.video)]}})()")
        ok(R[0] == pid and R[1] == "car45" and R[2] == 3 and R[3] == "casa:lofi" and R[4], f"recarregar: carrossel, 3 slides, trilha e o take voltam ({R})")
        ok(pg.evaluate(SEM) <= 0, "sem estouro no fim")
        ok(not erros, f"sem erro de JavaScript ({erros[:2]})")
        ok(not FORA, f"nada saiu do aparelho ({FORA[:2]})")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
_s.exit(1 if falhas else 0)
