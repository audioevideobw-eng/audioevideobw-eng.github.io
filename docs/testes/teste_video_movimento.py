#!/usr/bin/env python3
"""ABA MOVIMENTO E KEYFRAMES em TODO item (14/12): texto e elemento ganham pontos; prontos de ENTRADA · DURANTE · SAÍDA, velocidade,
linha dos pontos (clicar e arrastar ◆), pontos livres preservados, saída acompanha a duração. Confere no PIXEL.
Uso (na raiz): python3 docs/testes/teste_video_movimento.py"""
import sys, os, http.server, socketserver, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); os.chdir(RAIZ)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", 8879), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
# pixels claros (o texto branco) e o centro de massa deles
PX = "(()=>{const c=document.getElementById('veCv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0,sx=0,sy=0,m=0;for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){const i=(y*c.width+x)*4,v=d[i]+d[i+1]+d[i+2];if(v>m)m=v;if(v>330){n++;sx+=x;sy+=y}}return {n:n,x:n?sx/n/c.width:0,y:n?sy/n/c.height:0,m:m}})()"
C = "__video.P().clips.filter(c=>c.tipo==='texto')[0]"
def em(pg, t):
    pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(180); return pg.evaluate(PX)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg, alt in ((1280, 900), (390, 844)):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": alt}, service_workers="block", has_touch=larg < 500)
        ctx.route("**/*", lambda r: r.continue_() if ("127.0.0.1" in r.request.url or r.request.url.startswith(("blob:", "data:"))) else r.abort())
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto("http://127.0.0.1:8879/video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.evaluate("(()=>{const c=__video.addTexto({t:0});c.txt='BRIGHTWAY';c.tam=9;c.cor='#ffffff';c.fundo='';c.anima='';c.ini=0;c.dur=4;c.fin=0;c.fout=0;__video.sel(c.id);__video.irPara(2)})()"); pg.wait_for_timeout(500)
        abre = lambda: (pg.locator('#vePropCorpo [data-kfin="surgir"]').is_visible() or pg.locator('#vePropCorpo h4[data-seta="ve-mov"]').click(), pg.locator('#vePropCorpo [data-kf="giro"]').is_visible() or pg.locator('#vePropCorpo h4[data-seta="ve-kf"]').click(), pg.wait_for_timeout(200))   # 18/12: MOVIMENTO e KEYFRAMES em abas separadas
        abre()
        ok(pg.locator('#vePropCorpo [data-g="kf"]').count() == 1 and pg.locator('#vePropCorpo [data-g="mov"]').count() == 1 and pg.locator('#vePropCorpo [data-kfin="surgir"]').is_visible(), "TEXTO tem as abas MOVIMENTO e KEYFRAMES (antes só vídeo e foto)")
        ok(pg.locator('#vePropCorpo [data-g="mov"] [data-kfin]').count() >= 10 and pg.locator('#vePropCorpo [data-g="mov"] [data-kf]').count() == 0 and pg.locator('#vePropCorpo [data-g="kf"] [data-kfin],#vePropCorpo [data-g="kf"] [data-kfpre],#vePropCorpo [data-g="kf"] [data-kfout]').count() == 0 and pg.locator('#vePropCorpo [data-g="kf"] [data-kf]').count() >= 5 and pg.locator('#vePropCorpo [data-g="kf"] [data-kfe]').count() == 7, "SEPARADO: prontos só em MOVIMENTO; pontos ◆ e velocidade só em KEYFRAMES")
        ok(pg.locator('#vePropCorpo [data-kfin]').count() >= 10 and pg.locator('#vePropCorpo [data-kfout]').count() >= 8 and pg.locator('#vePropCorpo [data-kfpre]').count() >= 9 and pg.locator('#vePropCorpo [data-kfe]').count() == 7, "prontos de entrada, durante, saída e 7 velocidades")
        base = em(pg, 2)
        ok(base["n"] > 50, f"texto parado aparece ({base['n']} pontos claros)")
        # ENTRADA da esquerda + SAÍDA sumir
        pg.evaluate("__video.irPara(2)"); pg.locator('#vePropCorpo [data-kfin="esq"]').click(); pg.wait_for_timeout(300); abre()
        pg.locator('#vePropCorpo [data-kfout="sumir"]').click(); pg.wait_for_timeout(300)
        a0 = em(pg, 0.02); a1 = em(pg, 0.3); a2 = em(pg, 2); a3 = em(pg, 3.95)
        ok(a0["n"] < base["n"] * 0.2 and a2["n"] > base["n"] * 0.8, f"entrada: quase invisível no começo e inteiro no meio ({a0['n']} → {a2['n']})")
        ok(a1["n"] > 0 and a1["x"] < a2["x"] - 0.05, f"entrada da esquerda: no meio da entrada o texto está mais à esquerda ({a1['x']:.2f} < {a2['x']:.2f})")
        ok(a3["m"] < base["m"] * 0.5, f"saída: some no fim (brilho {a3['m']} de {base['m']})")
        # duração: a saída acompanha
        pg.evaluate(f"(()=>{{const c={C};c.dur=6;__video.tudo&&__video.tudo()}})()")
        pg.evaluate("document.querySelector('#veDesfazer')&&0"); pg.evaluate(f"__video.sel({C}.id)"); pg.wait_for_timeout(200)
        pg.evaluate("__video.irPara(1)"); pg.locator('#vePropCorpo [data-kfdur="e:1"]').click() if pg.locator('#vePropCorpo [data-kfdur="e:1"]').count() else None; pg.wait_for_timeout(300)
        r = pg.evaluate(f"(()=>{{const c={C};return [c.kfm.d,c.kf.op[c.kf.op.length-1].t,c.kf.x[c.kf.x.length-1].t]}})()")
        ok(r[0] == 6 and abs(r[1] - 6) < 0.02 and abs(r[2] - 1) < 0.02, f"mudou a duração do item → a saída termina no fim novo; entrada de 1 s {r}")
        # ponto LIVRE não se perde ao trocar o pronto
        abre(); pg.evaluate("__video.irPara(3)"); pg.wait_for_timeout(150); pg.locator('#vePropCorpo [data-kf="giro"]').click(); pg.wait_for_timeout(250); abre()
        pg.evaluate("(()=>{const i=document.querySelector('#vePropCorpo .ve-kfl[data-k=giro] input');i.value=40;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(250)
        abre(); pg.locator('#vePropCorpo [data-kfin="pop"]').click(); pg.wait_for_timeout(300)
        r = pg.evaluate(f"(()=>{{const c={C};return [c.kf.giro&&c.kf.giro.length,c.kf.giro&&c.kf.giro[0].v,!!c.kf.esc,c.kf.esc&&c.kf.esc[1].e,!!c.kf.x]}})()")
        ok(r[0] == 1 and r[1] == 40 and r[2] and r[3] == "elastico" and not r[4], f"trocar a entrada (Pop) mantém o ponto livre de giro e troca só os pontos do pronto {r}")
        # VELOCIDADE: fora de ponto muda tudo; em cima de um ponto, só ele
        abre(); pg.evaluate("__video.irPara(2.2)"); pg.wait_for_timeout(150); pg.locator('#vePropCorpo [data-kfe="linear"]').click(); pg.wait_for_timeout(300)
        r = pg.evaluate(f"(()=>{{const c={C};return [c.kf.esc[1].e,c.kfm.vel]}})()")
        ok(r == ["linear", "linear"], f"velocidade fora de um ponto vale no movimento todo {r}")
        # linha dos pontos: clicar no ◆ leva a agulha; arrastar muda o tempo
        abre(); d = pg.locator('#vePropCorpo .ve-kfl[data-k="giro"] [data-kfp]').first; d.scroll_into_view_if_needed(); bx = d.bounding_box(); tr = pg.locator('#vePropCorpo .ve-kftr[data-kftr="giro"]').bounding_box()
        pg.evaluate("__video.irPara(0.5)"); pg.wait_for_timeout(120); pg.mouse.click(bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] / 2); pg.wait_for_timeout(250)
        ok(abs(pg.evaluate("__video.T()") - 3) < 0.06, "clicar num ◆ da linha leva a agulha até ele")
        d = pg.locator('#vePropCorpo .ve-kfl[data-k="giro"] [data-kfp]').first; d.scroll_into_view_if_needed(); bx = d.bounding_box(); tr = pg.locator('#vePropCorpo .ve-kftr[data-kftr="giro"]').bounding_box()
        pg.mouse.move(bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] / 2); pg.mouse.down(); pg.mouse.move(tr["x"] + tr["width"] * 0.75, bx["y"] + 3, steps=6); pg.mouse.up(); pg.wait_for_timeout(300)
        tg = pg.evaluate(f"{C}.kf.giro[0].t")
        ok(abs(tg - 4.5) < 0.25, f"arrastar o ◆ muda o tempo do ponto (3 s → {tg} s; alvo 4,5)")
        # giro e tamanho do TEXTO no pixel
        pg.evaluate(f"(()=>{{const c={C};delete c.kf;delete c.kfm;c.esc=100;__video.tudo&&__video.tudo();__video.desenhar()}})()"); n1 = em(pg, 2)
        pg.evaluate(f"(()=>{{const c={C};c.kf={{esc:[{{t:0,v:100}},{{t:4,v:200}}]}};__video.desenhar()}})()"); n2 = em(pg, 4)
        ok(n2["n"] > n1["n"] * 1.8, f"ponto de TAMANHO no texto: 200% tem bem mais área ({n1['n']} → {n2['n']})")
        # ELEMENTO (motion) também
        pg.evaluate("(()=>{const c=__video.addElemento('fogo',0);__video.sel(c.id);__video.irPara(1)})()"); pg.wait_for_timeout(400); abre()
        ok(pg.locator('#vePropCorpo [data-kfin="baixo"]').is_visible(), "ELEMENTO tem a aba MOVIMENTO E KEYFRAMES")
        pg.locator('#vePropCorpo [data-kfin="baixo"]').click(); pg.wait_for_timeout(300)
        r = pg.evaluate("(()=>{const c=__video.P().clips.filter(c=>c.tipo==='elemento')[0];return [c.kfm.e,c.kf.y.length,c.kf.op[0].v]})()")
        ok(r == ["baixo", 2, 0], f"entrada no elemento grava os pontos {r}")
        ok(not er, f"0 erros de JS {er[:2]}")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1, "sem estouro na largura")
        ctx.close()
    # celular (layout de app): a faixa tem MOVIMENTO
    ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True, is_mobile=True)
    ctx.route("**/*", lambda r: r.continue_() if ("127.0.0.1" in r.request.url or r.request.url.startswith(("blob:", "data:"))) else r.abort())
    pg = ctx.new_page(); pg.on("dialog", lambda d: d.accept()); pg.goto("http://127.0.0.1:8879/video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
    pg.evaluate("(()=>{const c=__video.addTexto({t:0});__video.sel(c.id)})()"); pg.wait_for_timeout(700)
    ok(pg.evaluate("[...document.querySelectorAll('.va-faixa button, #vaFaixa button, [class*=faixa] button')].some(b=>/Movimento/.test(b.textContent))"), "celular: a faixa do texto tem MOVIMENTO")
    ok(pg.evaluate("[...document.querySelectorAll('#vaFaixa button')].some(b=>/Keyframes/.test(b.textContent))"), "celular: a faixa do texto tem KEYFRAMES separado")
    ctx.close(); b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); sys.exit(1 if falhas else 0)
