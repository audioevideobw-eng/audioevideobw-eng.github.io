"""FOTOS → PDF (30/11/2026): prévia na hora, enquadrar sozinho (folha torta numa mesa), melhorar o texto, recorte de 4 cantos,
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
# 3) PDF de 2 páginas
pdf_in = os.path.join(tmp, "entrada.pdf")
subprocess.run(["node", "-e", "const {PDFDocument,StandardFonts}=require('" + NM + "pdf-lib');(async()=>{const d=await PDFDocument.create();const f=await d.embedFont(StandardFonts.Helvetica);"
                "for(let i=1;i<=2;i++){const p=d.addPage([595,842]);p.drawText('Pagina '+i,{x:60,y:760,size:30,font:f});}require('fs').writeFileSync('" + pdf_in + "',await d.save());})()"], check=True)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:%d/pdf.html#fotos" % srv.server_address[1]

def rota(r):
    u = r.request.url
    if "pdf-lib" in u: return r.fulfill(path=NM + "pdf-lib/dist/pdf-lib.min.js", content_type="application/javascript")
    if "pdfjs-dist" in u:
        nome = u.split("/build/")[-1].split("?")[0]
        return r.fulfill(path=NM + "pdfjs-dist/build/" + nome, content_type="application/javascript")
    if "supabase" in u and u.endswith(".js"): return r.fulfill(body="window.supabase={createClient:function(){return{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})}}}}", content_type="application/javascript")
    if u.startswith("http://127.0.0.1"): return r.continue_()
    return r.abort()

with sync_playwright() as p:
    nav = p.chromium.launch()
    for largura in (1280, 390):
        print("— %d px" % largura)
        ctx = nav.new_context(viewport={"width": largura, "height": 860 if largura > 500 else 780}, service_workers="block",
                              has_touch=largura < 500, is_mobile=largura < 500)
        ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(URL); pg.wait_for_selector("#pfSolta", state="visible", timeout=15000)
        ok(pg.locator(".pf-pg.vazia .pf-vazia-alvo").count() == 1, "começa com uma página vazia com ＋ ADICIONAR MÍDIA")
        # o dedo toca direto no input (iPhone)
        el = pg.evaluate("(()=>{const l=document.getElementById('pfSolta').getBoundingClientRect();const e=document.elementFromPoint(l.left+l.width/2,l.top+l.height/2);return e&&e.id})()")
        ok(el == "fArq", "o toque na caixa de adicionar cai no próprio seletor de arquivo")
        pg.set_input_files("#fArq", [doc_jpg])
        pg.wait_for_function("document.querySelectorAll('.pf-pg[data-pg] canvas.pf-cv').length===1", timeout=15000)
        ok(True, "a foto aparece na prévia na hora (1 página)")
        ok(pg.locator(".pf-selo").count() == 1, "folha achada e endireitada sozinha (selo ✦)")
        info = pg.evaluate("""(()=>{const it=BWPdfFotos.paginas()[0].itens[0];return {q:it.quad,modo:it.modo}})()""")
        q = info["q"]; alvo = [(420/1600, 170/1200), (1230/1600, 240/1200), (1160/1600, 1080/1200), (330/1600, 990/1200)]
        erro_canto = max(abs(q[i][0]-alvo[i][0]) + abs(q[i][1]-alvo[i][1]) for i in range(4))
        ok(erro_canto < .05, "os 4 cantos achados batem com a folha (erro %.3f)" % erro_canto)
        ok(info["modo"] == "doc", "modo DOCUMENTO ligado sozinho na folha")
        # a página não tem mais a mesa escura: pixels escuros só nas linhas do texto (pouca área), bordas brancas
        r = pg.evaluate("""(()=>{const c=BWPdfFotos.desenharPagina(BWPdfFotos.paginas()[0],600,true),x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;
          let esc=0,mad=0,n=d.length/4;for(let i=0;i<d.length;i+=4){const l=(d[i]+d[i+1]+d[i+2])/3;if(l<90)esc++;if(d[i]>45&&d[i]<80&&d[i+1]>30&&d[i+1]<60&&d[i+2]>20&&d[i+2]<50)mad++;}
          const b=x.getImageData(4,c.height/2,1,1).data;return {esc:esc/n,mad:mad/n,borda:b[0]+b[1]+b[2]}})()""")
        ok(r["mad"] < .01, "sem a madeira da mesa na página (%.4f)" % r["mad"])
        ok(.005 < r["esc"] < .2 and r["borda"] > 740, "texto escuro presente e fundo branco (escuro %.3f, borda %d)" % (r["esc"], r["borda"]))
        # editor
        pg.click(".pf-folha"); pg.wait_for_selector("#pfEd:not([hidden])")
        caixa = pg.evaluate("(()=>{const r=document.querySelector('.pf-ed-caixa').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,innerWidth,innerHeight]})()")
        ok(caixa[0] >= -1 and caixa[1] >= -1 and caixa[2] <= caixa[4] + 1 and caixa[3] <= caixa[5] + 1, "editor cabe na tela")
        pg.click('#pfModos [data-modo="pb"]'); pg.wait_for_timeout(150)
        bw = pg.evaluate("""(()=>{const c=document.getElementById('pfVista'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let m=0,n=0;for(let i=0;i<d.length;i+=16){const l=d[i];n++;if(l>30&&l<225)m++;}return m/n})()""")
        ok(bw < .06, "PRETO E BRANCO deixa a página só em preto e branco (%.3f meio-tom)" % bw)
        ok(pg.locator('#pfModos [data-modo="pb"].on').count() == 1, "o modo escolhido fica aceso")
        # letra legível no botão aceso (contraste)
        cor = pg.evaluate("(()=>{const b=document.querySelector('#pfModos .on'),s=getComputedStyle(b);return [s.color,s.backgroundColor]})()")
        ok(cor[0] != cor[1], "botão aceso com letra diferente do fundo (" + cor[0] + " / " + cor[1] + ")")
        # recorte: arrastar um canto
        pg.click('#pfVistas [data-vista="recorte"]'); pg.wait_for_timeout(150)
        antes = pg.evaluate("BWPdfFotos.paginas()[0].itens[0].quad[0].slice()")
        bx = pg.locator("#pfVista").bounding_box()
        x0, y0 = bx["x"] + antes[0] * bx["width"], bx["y"] + antes[1] * bx["height"]
        pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x0 + 30, y0 + 20, steps=5); pg.mouse.up()
        depois = pg.evaluate("BWPdfFotos.paginas()[0].itens[0].quad[0].slice()")
        ok(depois[0] > antes[0] and depois[1] > antes[1], "arrastar o canto muda o recorte")
        pg.click("#pfGirD"); g = pg.evaluate("BWPdfFotos.paginas()[0].itens[0].rot"); ok(g == 90, "girar 90° para a direita")
        pg.click("#pfGirE")
        pg.click("#pfInteira"); ok(pg.evaluate("JSON.stringify(BWPdfFotos.paginas()[0].itens[0].quad)") == "[[0,0],[1,0],[1,1],[0,1]]", "⤢ MÍDIA INTEIRA volta ao arquivo todo")
        pg.click("#pfAchar"); ok(pg.evaluate("BWPdfFotos.paginas()[0].itens[0].auto") is True, "✦ ENQUADRAR SOZINHO acha a folha de novo")
        # mais uma mídia na MESMA página (frente e verso)
        pg.set_input_files("#pfMaisEd input", [foto_jpg]); pg.wait_for_function("BWPdfFotos.paginas()[0].itens.length===2", timeout=15000)
        ok(pg.locator("#pfItens .pf-chip").count() == 2, "duas mídias na mesma página, com MÍDIA 1 e MÍDIA 2")
        pg.click("#pfPronto"); pg.wait_for_selector("#pfEd", state="hidden")
        # página nova vazia → adicionar mídia nela
        pg.click("#pfNova"); pg.wait_for_selector(".pf-pg.vazia")
        pg.set_input_files(".pf-pg.vazia input[type=file]", [pdf_in])
        pg.wait_for_function("BWPdfFotos.paginas().filter(p=>p.itens.length).length>=2", timeout=20000)
        n = pg.evaluate("BWPdfFotos.paginas().map(p=>p.itens.length)")
        ok(n[1] == 2, "PDF de 2 páginas entra na página escolhida (" + str(n) + ")")
        ok(pg.locator("canvas.pf-cv").count() == 2, "cada página com prévia")
        sw = pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
        ok(sw <= 0, "nada estoura para o lado (%d)" % sw)
        # gerar de verdade
        pg.click("#fGo"); pg.wait_for_function("window.__pdfFotosUltimo&&window.__pdfFotosUltimo.length>1000", timeout=30000)
        b = pg.evaluate("Array.from(window.__pdfFotosUltimo)")
        rd = pypdf.PdfReader(io.BytesIO(bytes(b)))
        ok(len(rd.pages) == 2, "PDF gerado com 2 páginas (%d)" % len(rd.pages))
        ok(abs(float(rd.pages[0].mediabox.width) - 595.28) < 1 and abs(float(rd.pages[0].mediabox.height) - 841.89) < 1, "página A4 em pé com duas mídias")
        ok(not erros, "sem erro de JavaScript " + str(erros[:2]))
        ctx.close()
    nav.close()
srv.shutdown()
print("FALHAS:", falhas); sys.exit(1 if falhas else 0)
