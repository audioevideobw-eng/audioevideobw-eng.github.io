"""PDF — COMPRIMIR, PDF PESQUISÁVEL e TARJA CONFERIDA (08/12/2026). Confere o ARQUIVO gerado com pypdf:
comprimir = menor e ainda pesquisável; pesquisável = página escaneada ganha texto (leitor SIMULADO: o Tesseract real não baixa aqui);
tarja = o texto coberto deixa de existir no arquivo, o pixel fica preto, a conferência acusa quando sobra texto. 1280 e 390 px."""
import _sem_sri  # noqa
import functools, http.server, io, os, socketserver, subprocess, tempfile, threading
from PIL import Image
from playwright.sync_api import sync_playwright
import pypdf
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); NM = "/opt/npm-tools/node_modules/"
falhas = 0
def ok(c, t):
    global falhas
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas += 1
tmp = tempfile.mkdtemp()
ruido = os.path.join(tmp, "ruido.jpg"); Image.frombytes("RGB", (1800, 1200), os.urandom(1800 * 1200 * 3)).resize((2400, 1600)).save(ruido, quality=95)
folha = os.path.join(tmp, "folha.jpg"); Image.new("RGB", (1240, 1754), (250, 250, 246)).save(folha, quality=90)
pdfA = os.path.join(tmp, "contrato.pdf"); pdfB = os.path.join(tmp, "escaneado.pdf"); pdfC = os.path.join(tmp, "texto.pdf")
subprocess.run(["node", "-e", "const {PDFDocument,StandardFonts}=require('" + NM + "pdf-lib');const fs=require('fs');(async()=>{const d=await PDFDocument.create();const f=await d.embedFont(StandardFonts.Helvetica);const im=await d.embedJpg(fs.readFileSync('" + ruido + "'));"
    "for(let i=1;i<=3;i++){const p=d.addPage([595,842]);p.drawImage(im,{x:60,y:120,width:475,height:316});p.drawText('Pagina '+i,{x:60,y:780,size:26,font:f});p.drawText('Contrato de prestacao de servicos audiovisuais',{x:60,y:740,size:14,font:f});"
    "if(i===1){p.drawText('CPF 123.456.789-09',{x:60,y:700,size:20,font:f});p.drawText('Contato: contato@exemplo.com',{x:60,y:660,size:16,font:f});p.drawText('Codigo Segredo 4471',{x:60,y:620,size:16,font:f});}}"
    "fs.writeFileSync('" + pdfA + "',await d.save());const e=await PDFDocument.create();const fo=await e.embedJpg(fs.readFileSync('" + folha + "'));const q=e.addPage([595,842]);q.drawImage(fo,{x:0,y:0,width:595,height:842});fs.writeFileSync('" + pdfB + "',await e.save());const g=await PDFDocument.create();const gf=await g.embedFont(StandardFonts.Helvetica);g.addPage([595,842]).drawText('So texto, ja e leve',{x:60,y:700,size:20,font:gf});fs.writeFileSync('" + pdfC + "',await g.save());})()"], check=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = "http://127.0.0.1:%d/pdf.html" % srv.server_address[1]
FORA = []
def rota(r):
    u = r.request.url
    if "pdf-lib" in u: return r.fulfill(path=NM + "pdf-lib/dist/pdf-lib.min.js", content_type="application/javascript")
    if "pdfjs-dist" in u: return r.fulfill(path=NM + "pdfjs-dist/build/" + u.split("/build/")[-1].split("?")[0], content_type="application/javascript")
    if "supabase" in u and u.endswith(".js"): return r.fulfill(body="window.supabase={createClient:function(){return{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})}}}}", content_type="application/javascript")
    if u.startswith(("http://127.0.0.1", "blob:", "data:")): return r.continue_()
    if "fonts.g" not in u: FORA.append(u)
    return r.abort()
TESS = """() => { window.__tess = 0; window.Tesseract = { createWorker: async () => ({ recognize: async (cv) => { window.__tess++; const W = cv.width, H = cv.height;
  return { data: { text: 'Contrato de locacao', words: [['Contrato', .1, .1, .32, .13], ['de', .34, .1, .38, .13], ['locacao', .4, .1, .6, .13]].map(x => ({ text: x[0], confidence: 91, bbox: { x0: x[1] * W, y0: x[2] * H, x1: x[3] * W, y1: x[4] * H } })) } }; }, terminate: async () => {} }) }; }"""
def baixa(pg, sel):
    with pg.expect_download() as dl: pg.click(sel)
    c = os.path.join(tmp, dl.value.suggested_filename); dl.value.save_as(c); return c, dl.value.suggested_filename
with sync_playwright() as p:
    nav = p.chromium.launch()
    for largura in (1280, 390):
        print("— %d px" % largura); FORA.clear()
        ctx = nav.new_context(viewport={"width": largura, "height": 860}, service_workers="block", has_touch=largura < 500, is_mobile=largura < 500, accept_downloads=True)
        ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(URL + "#comprimir"); pg.wait_for_selector("#zArq", state="attached")
        ok(pg.locator('[data-painel="comprimir"]').is_visible() and pg.locator('#abas [data-aba="tarja"]').count() == 1, "abas novas: Comprimir, PDF pesquisável e Tarja")
        # ---- COMPRIMIR
        pg.set_input_files("#zArq", [pdfA]); pg.click('#zNiv [data-z="leve"]'); pg.click("#zGo"); pg.wait_for_selector("#zRes .pm-res", timeout=60000)
        txt = pg.inner_text("#zRes"); ok("menor" in txt and pg.locator("#zBaixar").is_visible(), "COMPRIMIR mostra o antes e o depois: " + txt)
        arq, nome = baixa(pg, "#zBaixar"); rd = pypdf.PdfReader(arq); t1 = rd.pages[0].extract_text()
        ok(nome == "contrato-leve.pdf" and os.path.getsize(arq) < os.path.getsize(pdfA) * 0.6 and len(rd.pages) == 3, "o arquivo ficou menor (%d → %d KB), 3 páginas" % (os.path.getsize(pdfA) // 1024, os.path.getsize(arq) // 1024))
        ok("123.456.789-09" in t1 and "Pagina 1" in t1, "o texto continua pesquisável no arquivo leve")
        ok(abs(float(rd.pages[0].mediabox.width) - 595) < 1 and abs(float(rd.pages[0].mediabox.height) - 842) < 1, "a página mantém o tamanho A4")
        pg.uncheck("#zTexto"); pg.click("#zGo"); pg.wait_for_function("document.querySelector('#zRes .pm-res') && !document.getElementById('zGo').disabled", timeout=60000)
        arq, _ = baixa(pg, "#zBaixar"); ok(not pypdf.PdfReader(arq).pages[0].extract_text().strip(), "sem a caixinha marcada, sai só a imagem (sem texto)")
        pg.set_input_files("#zArq", [pdfC]); pg.click("#zGo"); pg.wait_for_selector("#zRes .pm-res", timeout=60000)
        ok("enxuto" in pg.inner_text("#zRes") and not pg.locator("#zBaixar").is_visible(), "PDF que já é leve: avisa e não oferece arquivo pior")
        # ---- PESQUISÁVEL
        pg.evaluate(TESS); pg.click('#abas [data-aba="pesquisavel"]')
        pg.set_input_files("#oArq", [pdfA]); pg.click("#oGo"); pg.wait_for_selector("#oRes .pm-res", timeout=60000)
        ok("já é pesquisável" in pg.inner_text("#oRes") and pg.evaluate("window.__tess") == 0 and not pg.locator("#oBaixar").is_visible(), "PDF que já tem texto: avisa e não lê de novo")
        pg.set_input_files("#oArq", [pdfB]); pg.click("#oGo"); pg.wait_for_function("document.querySelector('#oRes .pm-res') && !document.getElementById('oGo').disabled", timeout=60000)
        ok("1 página lida" in pg.inner_text("#oRes") and pg.evaluate("window.__tess") == 1, "página escaneada é lida no aparelho: " + pg.inner_text("#oRes"))
        arq, nome = baixa(pg, "#oBaixar"); rd = pypdf.PdfReader(arq); tx = rd.pages[0].extract_text()
        ok(nome == "escaneado-pesquisavel.pdf" and "Contrato" in tx and "locacao" in tx, "o arquivo ganhou o texto por baixo (%r)" % tx.strip()[:40])
        ok(len(rd.pages[0].images) == 1 and os.path.getsize(arq) < os.path.getsize(pdfB) + 6000, "a imagem da página é a ORIGINAL (não foi refeita)")
        # ---- TARJA
        pg.click('#abas [data-aba="tarja"]'); pg.set_input_files("#tArq", [pdfA]); pg.wait_for_function("document.querySelectorAll('#tPgs .pm-pg canvas').length===3", timeout=30000)
        ok(pg.locator("#tGo").is_hidden(), "sem tarja não há o que aplicar")
        pg.click('[data-tp="cpf"]'); pg.wait_for_function("document.querySelectorAll('#tPgs .pm-tj').length===1", timeout=10000)
        pg.fill("#tBusca", "Segredo"); pg.click("#tBuscaIr"); pg.wait_for_function("document.querySelectorAll('#tPgs .pm-tj').length===2", timeout=10000)
        ok(True, "TARJAR CPF e a busca por palavra põem as tarjas sozinhas")
        pg.click("#tDes"); c2 = pg.locator('#tPgs [data-pg="2"]'); c2.evaluate("e=>e.scrollIntoView({block:'center'})"); pg.wait_for_timeout(200); bx = c2.bounding_box()
        x0, y0 = bx["x"] + bx["width"] * 0.08, 380
        if largura < 500:
            cdp = ctx.new_cdp_session(pg)
            cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x0, "y": y0}]})
            for k in range(1, 6): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x0 + bx["width"] * 0.07 * k, "y": y0 + bx["height"] * 0.012 * k}]})
            cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        else:
            pg.mouse.move(x0, y0); pg.mouse.down(); pg.mouse.move(x0 + bx["width"] * 0.35, y0 + bx["height"] * 0.06, steps=6); pg.mouse.up()
        pg.wait_for_timeout(200)
        ok(pg.locator('#tPgs [data-pg="2"] .pm-tj').count() == 1 and "3 tarjas" in pg.inner_text("#tCont"), "tarja desenhada à mão na página 2 (" + pg.inner_text("#tCont")[:40] + ")")
        pg.click("#tDes"); pg.locator('#tPgs [data-pg="2"] .pm-tj').click(force=True, timeout=4000); pg.wait_for_timeout(150)
        ok("2 tarjas" in pg.inner_text("#tCont"), "tocar na tarja tira")
        pg.click("#tGo"); pg.wait_for_selector("#tRes .pm-res", timeout=60000)
        ok("CONFERIDO" in pg.inner_text("#tRes") and pg.locator("#tBaixar").is_visible(), "aplicou e CONFERIU: " + pg.inner_text("#tRes")[:90])
        arq, nome = baixa(pg, "#tBaixar"); rd = pypdf.PdfReader(arq); todo = " ".join(x.extract_text() for x in rd.pages)
        ok(nome == "contrato-tarjado.pdf" and len(rd.pages) == 3 and not rd.pages[0].extract_text().strip(), "página tarjada virou imagem: nenhum texto nela")
        ok("123.456" not in todo and "Segredo" not in todo and "Pagina 3" in todo, "o CPF e a palavra não existem mais no arquivo; as outras páginas ficam como eram")
        im = Image.open(io.BytesIO(rd.pages[0].images[0].data)).convert("RGB"); W, Hh = im.size
        px = im.getpixel((int(W * 0.30), int(Hh * (842 - 707) / 842))); lab = im.getpixel((int(W * 0.05), int(Hh * (842 - 707) / 842)))
        ok(max(px) < 40 and min(lab) > 200, "o pixel em cima do número ficou PRETO %s e fora da tarja a página segue branca %s" % (px, lab))
        ruim = pg.evaluate("(async()=>{const r=await fetch('" + URL.replace("pdf.html", "") + "__nada').catch(()=>0);return 1})()")
        orig = pg.evaluate("""async () => { const P = await window.__pdfFerr.lib(); const d = await P.PDFDocument.create(); const f = await d.embedFont(P.StandardFonts.Helvetica); d.addPage([300, 300]).drawText('Segredo aqui', {x: 20, y: 200, size: 14, font: f});
            const c = await window.__pdfMais.conferir(await d.save(), [1], ['Segredo']); return [c.ok, c.sobrou, c.aparece]; }""")
        ok(orig[0] is False and orig[1] == [1] and orig[2] == [1], "a conferência ACUSA quando sobra texto (teste com um PDF sem tarja)")
        ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not [u for u in FORA if "__nada" not in u], "nada saiu do aparelho " + str(FORA[:2]))
        ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else "❌ %d falha(s)" % falhas))
