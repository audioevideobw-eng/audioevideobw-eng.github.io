"""PDF › RECORTE LIVRE (06/12/2026, pedido do dono): marcar os 4 cantos da página como a caneta da Adobe, com a LUPA ao lado
(tela menor com zoom onde está o mouse ou o dedo); ao fechar o 4º ponto a página é endireitada e enquadrada pela seleção.
Folha torta numa mesa, cantos clicados FORA de ordem; mouse em 1280 px e dedo (CDP) em 390 px."""
import _sem_sri  # noqa
import functools, http.server, os, socketserver, sys, tempfile, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NM = "/opt/npm-tools/node_modules/"
falhas = 0
def ok(c, t):
    global falhas
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas += 1

tmp = tempfile.mkdtemp()
im = Image.new("RGB", (1600, 1200), (58, 42, 32)); d = ImageDraw.Draw(im)
quad = [(420, 170), (1230, 240), (1160, 1080), (330, 990)]
d.polygon(quad, fill=(236, 233, 224))
for k in range(10): d.line([(520, 330 + k * 60), (1000, 370 + k * 60)], fill=(25, 25, 30), width=7)
foto = os.path.join(tmp, "folha.jpg"); im.save(foto, quality=92)
ALVO = [(x / 1600, y / 1200) for x, y in quad]

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/pdf.html#fotos" % srv.server_address[1]
def rota(r):
    u = r.request.url
    if "pdf-lib" in u: return r.fulfill(path=NM + "pdf-lib/dist/pdf-lib.min.js", content_type="application/javascript")
    if "pdfjs-dist" in u: return r.fulfill(path=NM + "pdfjs-dist/build/" + u.split("/build/")[-1].split("?")[0], content_type="application/javascript")
    if "supabase" in u and u.endswith(".js"): return r.fulfill(body="window.supabase={createClient:function(){return{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})}}}}", content_type="application/javascript")
    if u.startswith("http://127.0.0.1"): return r.continue_()
    return r.abort()

MEDE = """(()=>{const c=BWPdfFotos.desenharPagina(BWPdfFotos.paginas()[0],600,true),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;
  let mad=0,n=d.length/4;for(let i=0;i<d.length;i+=4){if(d[i]>45&&d[i]<80&&d[i+1]>30&&d[i+1]<60&&d[i+2]>20&&d[i+2]<50)mad++;}return mad/n})()"""

with sync_playwright() as p:
    nav = p.chromium.launch()
    for larg in (1280, 390):
        print("— %d px" % larg)
        cel = larg < 500
        ctx = nav.new_context(viewport={"width": larg, "height": 860 if not cel else 780}, service_workers="block", has_touch=cel, is_mobile=cel)
        ctx.route("**/*", rota); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(URL); pg.wait_for_selector("#pfSolta", state="visible", timeout=15000)
        pg.evaluate("BWPdfFotos.cfg.auto=false")
        pg.set_input_files("#fArq", [foto]); pg.wait_for_function("document.querySelectorAll('.pf-pg[data-pg] canvas.pf-cv').length===1", timeout=15000)
        antes = pg.evaluate(MEDE); ok(antes > .2, "sem recorte, a mesa aparece na página (%.2f)" % antes)
        pg.click(".pf-folha"); pg.wait_for_selector("#pfEd:not([hidden])")
        pg.locator("#pfRecLivre").scroll_into_view_if_needed(); pg.click("#pfRecLivre"); pg.wait_for_timeout(200)
        ok(pg.evaluate("document.getElementById('pfEd').classList.contains('pf-rec') && BWPdfFotos.ed().marca.length===0"), "✎ RECORTE LIVRE abre a marcação dos 4 cantos")
        ok("1º canto" in pg.inner_text("#pfRecBar"), "barra diz qual canto tocar")
        ok(pg.evaluate("""(()=>{var b=document.getElementById('pfRecBar').getBoundingClientRect(),c=document.getElementById('pfVista').getBoundingClientRect();
          var fora=b.bottom<=c.top+1||b.top>=c.bottom-1||b.right<=c.left+1||b.left>=c.right-1;
          var cantos=[[c.left+3,c.top+3],[c.right-3,c.top+3],[c.left+3,c.bottom-3],[c.right-3,c.bottom-3]].every(function(q){var e=document.elementFromPoint(q[0],q[1]);return e&&e.id==='pfVista';});
          return fora&&cantos&&b.width>0;})()"""), "aviso do recorte fica FORA da página: os 4 cantos recebem o toque")
        def ponto(f):
            r = pg.evaluate("(()=>{const r=document.getElementById('pfVista').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
            return (r[0] + 16 + f[0] * (r[2] - 32), r[1] + 16 + f[1] * (r[3] - 32))
        cdp = ctx.new_cdp_session(pg) if cel else None
        def tocar(f, solta=True):
            x, y = ponto(f)
            if cel:
                cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x - 6, "y": y - 6}]})
                cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y}]})
                if solta: cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            else:
                pg.mouse.move(x, y, steps=3)
                if solta: pg.mouse.down(); pg.mouse.up()
        # 1º ponto com lupa à vista (mouse: passando por cima; dedo: segurando)
        tocar(ALVO[2], solta=False); pg.wait_for_timeout(120)
        lupa = pg.evaluate("(()=>{const l=document.getElementById('pfLupa');return !l.hidden&&l.getBoundingClientRect().width>80})()")
        ok(lupa, "LUPA aparece ao lado mostrando de perto onde está o " + ("dedo" if cel else "mouse"))
        cor = pg.evaluate("(()=>{const l=document.getElementById('pfLupa'),d=l.getContext('2d').getImageData(l.width/2-20,l.height/2-20,1,1).data;return [d[0],d[1],d[2]]})()")
        ok(cor[0] > 150, "a lupa mostra a FOTO ampliada perto do ponto (cor %s)" % cor)
        if cel: cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        else: pg.mouse.down(); pg.mouse.up()
        pg.wait_for_timeout(80)
        ok(pg.evaluate("BWPdfFotos.ed().marca.length") == 1 and "2º canto" in pg.inner_text("#pfRecBar"), "1º ponto marcado; pede o 2º")
        tocar(ALVO[0]); pg.wait_for_timeout(60)
        pg.click("#pfRecDesf"); ok(pg.evaluate("BWPdfFotos.ed().marca.length") == 1, "↶ DESFAZER PONTO tira o último")
        for f in (ALVO[0], ALVO[3]): tocar(f); pg.wait_for_timeout(60)
        ok(pg.evaluate("BWPdfFotos.ed().vista") == "recorte", "com 3 pontos ainda está marcando")
        tocar(ALVO[1]); pg.wait_for_timeout(300)
        it = pg.evaluate("(()=>{const e=BWPdfFotos.ed(),it=e.it;return {v:e.vista,q:it.quad,ang:it.ang,lay:it.lay,rec:document.getElementById('pfEd').classList.contains('pf-rec')}})()")
        err = max(abs(it["q"][i][0] - ALVO[i][0]) + abs(it["q"][i][1] - ALVO[i][1]) for i in range(4))
        ok(it["v"] == "pagina" and not it["rec"], "ao fechar o 4º ponto volta sozinho para a página")
        ok(err < .02, "cantos clicados fora de ordem viram TL, TR, BR, BL certinhos (erro %.3f)" % err)
        ok(it["ang"] == 0 and it["lay"] == {"x": 0, "y": 0, "z": 1}, "página enquadrada na folha (sem giro, no lugar)")
        depois = pg.evaluate(MEDE); ok(depois < .01, "a página endireitada não tem mais a mesa (%.4f)" % depois)
        # ⌖ AJUSTAR OS CANTOS: arrastar um canto com a lupa
        pg.locator("#pfRecAjust").scroll_into_view_if_needed(); pg.click("#pfRecAjust"); pg.wait_for_timeout(150)
        ok("Arraste os cantos" in pg.inner_text("#pfRecBar"), "⌖ AJUSTAR OS CANTOS deixa arrastar os cantos")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
        ok(pg.evaluate("BWPdfFotos.ed() && BWPdfFotos.ed().vista") == "pagina", "Esc sai do recorte sem fechar o editor")
        ok(pg.evaluate("JSON.stringify(BWPdfFotos.ordenarCantos([[.9,.9],[.1,.1],[.1,.9],[.9,.1]]))") == "[[0.1,0.1],[0.9,0.1],[0.9,0.9],[0.1,0.9]]", "qualquer ordem vira a ordem certa")
        ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro para o lado")
        ok(not er, "sem erro de JavaScript %s" % er[:2])
        ctx.close()
    nav.close()
print("FALHAS:", falhas); sys.exit(1 if falhas else 0)
