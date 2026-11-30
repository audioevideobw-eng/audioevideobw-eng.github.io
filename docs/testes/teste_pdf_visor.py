"""VISOR nas outras abas do PDF (30/11/2026): juntar, separar e marca d'água mostram as páginas na hora.
Base: FOTOS → PDF (30/11/2026): prévia na hora, enquadrar sozinho (folha torta numa mesa), melhorar o texto, recorte de 4 cantos,
várias mídias numa página, página nova vazia com ＋ ADICIONAR MÍDIA, PDF de entrada e o PDF gerado de verdade (pypdf).
Roda em 1280 e 390 px. Bibliotecas do CDN servidas da cópia local (pdf-lib, pdfjs)."""
import _sem_sri  # noqa
import functools, http.server, io, os, socketserver, subprocess, sys, tempfile, threading
from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright
import pypdf

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NM = "/opt/npm-tools/node_modules/"
falhas = 0
def ok(c, t):
    global falhas
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas += 1

tmp = tempfile.mkdtemp()
# 1) "foto" de uma folha torta numa mesa escura
im = Image.new("RGB", (1600, 1200), (58, 42, 32))
d = ImageDraw.Draw(im)
for y in range(0, 1200, 7): d.line([(0, y), (1600, y + 30)], fill=(64 + (y % 13), 46, 34))
quad = [(420, 170), (1230, 240), (1160, 1080), (330, 990)]
d.polygon(quad, fill=(236, 233, 224))
for k in range(14):
    t = .12 + k * .055
    a = (quad[0][0] + (quad[3][0] - quad[0][0]) * t + 70, quad[0][1] + (quad[3][1] - quad[0][1]) * t + 6 * k * 0 + 20)
    b = (a[0] + 560, a[1] + 50)
    d.line([a, b], fill=(25, 25, 30), width=7)
im = im.filter(ImageFilter.GaussianBlur(1.2))
doc_jpg = os.path.join(tmp, "folha.jpg"); im.save(doc_jpg, quality=90)
# 2) uma foto comum (sem folha)
im2 = Image.new("RGB", (900, 1200)); d2 = ImageDraw.Draw(im2)
for y in range(1200): d2.line([(0, y), (900, y)], fill=(40 + y // 8, 90, 200 - y // 10))
d2.ellipse([250, 300, 650, 700], fill=(240, 180, 60))
foto_jpg = os.path.join(tmp, "foto.jpg"); im2.save(foto_jpg, quality=90)
# 2b) foto deitada (larga) com uma faixa vermelha na borda esquerda
im3 = Image.new("RGB", (1600, 800), (60, 140, 220)); d3 = ImageDraw.Draw(im3); d3.rectangle([0, 0, 120, 800], fill=(220, 20, 20))
larga_jpg = os.path.join(tmp, "larga.jpg"); im3.save(larga_jpg, quality=92)
# 3) PDF de 2 páginas
pdf_in = os.path.join(tmp, "entrada.pdf")
subprocess.run(["node", "-e", "const {PDFDocument,StandardFonts}=require('" + NM + "pdf-lib');(async()=>{const d=await PDFDocument.create();const f=await d.embedFont(StandardFonts.Helvetica);"
                "for(let i=1;i<=2;i++){const p=d.addPage([595,842]);p.drawText('Pagina '+i,{x:60,y:760,size:30,font:f});}require('fs').writeFileSync('" + pdf_in + "',await d.save());})()"], check=True)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/pdf.html" % srv.server_address[1]

def rota(r):
    u = r.request.url
    if "pdf-lib" in u: return r.fulfill(path=NM + "pdf-lib/dist/pdf-lib.min.js", content_type="application/javascript")
    if "pdfjs-dist" in u:
        nome = u.split("/build/")[-1].split("?")[0]
        return r.fulfill(path=NM + "pdfjs-dist/build/" + nome, content_type="application/javascript")
    if "supabase" in u and u.endswith(".js"): return r.fulfill(body="window.supabase={createClient:function(){return{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})}}}}", content_type="application/javascript")
    if u.startswith("http://127.0.0.1"): return r.continue_()
    return r.abort()


pdf3 = os.path.join(tmp, "tres.pdf")
subprocess.run(["node", "-e", "const {PDFDocument,StandardFonts}=require('" + NM + "pdf-lib');(async()=>{const d=await PDFDocument.create();const f=await d.embedFont(StandardFonts.Helvetica);"
                "for(let i=1;i<=3;i++){const p=d.addPage([595,842]);p.drawText('Pagina '+i,{x:60,y:760,size:30,font:f});}require('fs').writeFileSync('" + pdf3 + "',await d.save());})()"], check=True)
logo_png = os.path.join(tmp, "logo.png")
_im = Image.new("RGBA", (400, 160), (0, 0, 0, 0)); ImageDraw.Draw(_im).rectangle([20, 20, 380, 140], fill=(20, 160, 60, 255)); _im.save(logo_png)
VERDE = "(()=>{let n=0;document.querySelectorAll('#mVer canvas').forEach(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.length;i+=8)if(d[i+1]-d[i]>25&&d[i+1]-d[i+2]>25)n++;});return n})()"
VERM = "(()=>{let n=0;document.querySelectorAll('#mVer canvas').forEach(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.length;i+=8)if(d[i]>200&&d[i+1]<215&&d[i]-d[i+1]>25)n++;});return n})()"
with sync_playwright() as p:
    nav = p.chromium.launch()
    for largura in (1280, 390):
        print("— %d px" % largura)
        ctx = nav.new_context(viewport={"width": largura, "height": 860}, service_workers="block", has_touch=largura < 500, is_mobile=largura < 500)
        ctx.route("**/*", rota); pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(URL + "#marca"); pg.wait_for_selector("#mArq", state="attached")
        pg.set_input_files("#mArq", [pdf3]); pg.wait_for_function("document.querySelectorAll('#mVer canvas').length===3", timeout=20000)
        ok(True, "MARCA D'ÁGUA: as 3 páginas aparecem na hora")
        v1 = pg.evaluate(VERM); ok(v1 > 30, "a marca aparece na prévia (%d)" % v1)
        pg.evaluate("(()=>{const r=document.getElementById('mOp');r.value=60;r.dispatchEvent(new Event('input'))})()"); pg.wait_for_timeout(100)
        v2 = pg.evaluate(VERM); ok(v2 > v1, "mais forte na transparência = mais marca na prévia (%d → %d)" % (v1, v2))
        pg.fill("#mTexto", ""); pg.wait_for_timeout(100); ok(pg.evaluate(VERM) == 0, "sem texto, a prévia fica sem marca")
        n = pg.locator("#mProntos [data-mp]").count(); ok(n >= 8, "marcas prontas para escolher (%d)" % n)
        pg.click('#mProntos [data-mp="PAGO"]'); ok(pg.input_value("#mTexto") == "PAGO" and pg.locator('#mProntos [data-mp="PAGO"].on').count() == 1, "tocar numa pronta troca o texto e ela acende")
        a0 = pg.evaluate(VERM); pg.select_option("#mPos", "mosaico"); pg.wait_for_timeout(100); a1 = pg.evaluate(VERM)
        ok(a1 > a0 * 1.2, "repetida (mosaico) aparece em vários lugares na prévia (%d → %d)" % (a0, a1))
        pg.select_option("#mPos", "br"); pg.wait_for_timeout(100)
        cant = pg.evaluate("(()=>{const c=document.querySelector('#mVer canvas'),x=c.getContext('2d'),f=(x0,y0)=>{const d=x.getImageData(x0,y0,c.width/2,c.height/2).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i]-d[i+1]>25)n++;return n};return [f(0,0),f(c.width/2,c.height/2)]})()")
        ok(cant[0] == 0 and cant[1] > 0, "EMBAIXO À DIREITA: só no canto de baixo " + str(cant))
        pg.click('#mTipo [data-mt="imagem"]'); ok(pg.locator("#mBoxImg").is_visible() and not pg.locator("#mBoxTexto").is_visible(), "IMAGEM / LOGO troca os campos")
        pg.set_input_files("#mImgArq", [logo_png]); pg.wait_for_function("!document.getElementById('mImgMini').hidden", timeout=10000)
        pg.select_option("#mPos", "centro"); pg.evaluate("(()=>{const r=document.getElementById('mOp');r.value=80;r.dispatchEvent(new Event('input'))})()"); pg.wait_for_timeout(150)
        ok(pg.evaluate(VERDE) > 100, "a logo carregada aparece na prévia das páginas")
        with pg.expect_download() as dl:
            pg.click("#mGo")
        rd = pypdf.PdfReader(dl.value.path())
        ims = sum(len([k for k, v in (pp["/Resources"].get("/XObject") or {}).items()]) for pp in rd.pages)
        ok(len(rd.pages) == 3 and ims >= 3, "PDF baixado com a logo nas 3 páginas (%d imagens)" % ims)
        pg.click("#abas [data-aba=separar]"); pg.wait_for_selector("#sArq", state="attached")
        pg.set_input_files("#sArq", [pdf3]); pg.wait_for_function("document.querySelectorAll('#sVer canvas').length===3", timeout=20000)
        ok(True, "SEPARAR: as 3 páginas aparecem")
        pg.fill("#sPag", "2"); pg.wait_for_timeout(100)
        fora = pg.evaluate("[...document.querySelectorAll('#sVer .pv-pg')].map(c=>c.classList.contains('fora'))")
        ok(fora == [True, False, True], "só a página 2 fica (as outras apagadas com ✕ SAI) " + str(fora))
        pg.locator("#sVer .pv-pg").nth(0).click(); ok(pg.input_value("#sPag") == "1-2", "tocar na página 1 põe ela na lista (1-2)")
        pg.select_option("#sModo", "tirar"); pg.wait_for_timeout(100)
        fora = pg.evaluate("[...document.querySelectorAll('#sVer .pv-pg')].map(c=>c.classList.contains('fora'))")
        ok(fora == [True, True, False], "modo SEM essas páginas inverte a prévia " + str(fora))
        pg.click("#abas [data-aba=juntar]"); pg.wait_for_selector("#jArq", state="attached")
        pg.set_input_files("#jArq", [pdf3, pdf_in]); pg.wait_for_function("document.querySelectorAll('#jVer canvas').length===5", timeout=20000)
        ok(True, "JUNTAR: as 5 páginas na ordem final aparecem")
        sw = pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(sw <= 0, "nada estoura para o lado (%d)" % sw)
        ok(not erros, "sem erro de JavaScript " + str(erros[:2]))
        ctx.close()
    nav.close()
srv.shutdown()
print("FALHAS:", falhas); sys.exit(1 if falhas else 0)
