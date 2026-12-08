"""PDF — COMPARAR DOIS PDFS (08/12/2026): texto que saiu/entrou por página, página a mais, pixel vermelho onde mudou, iguais = nenhuma diferença,
relatório baixado. 1280 e 390 px. Tudo no aparelho (nada sai)."""
import _sem_sri  # noqa
import functools, http.server, os, socketserver, subprocess, tempfile, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); NM = "/opt/npm-tools/node_modules/"
falhas = 0
def ok(c, t):
    global falhas
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas += 1
tmp = tempfile.mkdtemp(); A = os.path.join(tmp, "contrato-v1.pdf"); B = os.path.join(tmp, "contrato-v2.pdf")
subprocess.run(["node", "-e", "const {PDFDocument,StandardFonts,rgb}=require('" + NM + "pdf-lib');const fs=require('fs');(async()=>{for(const v of [1,2]){const d=await PDFDocument.create();const f=await d.embedFont(StandardFonts.Helvetica);"
    "let p=d.addPage([595,842]);p.drawText('Contrato de filmagem do evento',{x:60,y:760,size:18,font:f});p.drawText('Valor total: R$ '+(v===1?'3.500,00':'4.200,00'),{x:60,y:700,size:16,font:f});p.drawText('Pagamento em duas parcelas iguais',{x:60,y:660,size:14,font:f});"
    "p=d.addPage([595,842]);p.drawText('Pagina igual nas duas versoes',{x:60,y:760,size:16,font:f});"
    "p=d.addPage([595,842]);p.drawText('Assinaturas',{x:60,y:760,size:16,font:f});if(v===2)p.drawRectangle({x:300,y:300,width:160,height:90,color:rgb(0,0,0)});"
    "if(v===2){p=d.addPage([595,842]);p.drawText('Anexo novo',{x:60,y:760,size:16,font:f});}fs.writeFileSync(v===1?'" + A + "':'" + B + "',await d.save());}})()"], check=True)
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
with sync_playwright() as p:
    nav = p.chromium.launch()
    for largura in (1280, 390):
        print("— %d px" % largura); FORA.clear()
        ctx = nav.new_context(viewport={"width": largura, "height": 860}, service_workers="block", has_touch=largura < 500, is_mobile=largura < 500, accept_downloads=True)
        ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(URL + "#comparar"); pg.wait_for_selector("#kpA", state="attached")
        ok(pg.locator('[data-painel="comparar"]').is_visible() and pg.locator('#abas [data-aba="comparar"]').count() == 1, "aba Comparar aberta")
        pg.click("#kpGo"); pg.wait_for_timeout(300); ok(pg.locator("#kpPgs .pm-pg").count() == 0, "sem os dois arquivos não compara")
        pg.set_input_files("#kpA", [A]); pg.set_input_files("#kpB", [B]); pg.click("#kpGo"); pg.wait_for_selector("#kpRes .pm-res", timeout=60000)
        txt = pg.inner_text("#kpRes"); ok("3 de 4" in txt, "resumo: " + txt[:70])
        est = pg.evaluate("[...document.querySelectorAll('#kpPgs .pm-cmp')].map(d => d.className.split(' ').pop())")
        ok(est == ["mudou", "igual", "mudou", "soB"], "estado de cada página: " + str(est))
        d1 = pg.inner_text('#kpPgs [data-cp="1"] .pm-dif')
        ok("3.500,00" in d1 and "4.200,00" in d1 and "parcelas" not in d1, "página 1: só o valor aparece como saiu/entrou — " + d1.replace("\n", " | "))
        ok(pg.locator('#kpPgs [data-cp="2"] .pm-dif').count() == 0, "página igual não lista diferença")
        px = pg.evaluate("""() => { const c = document.querySelector('#kpPgs [data-cp="3"] canvas'), x = c.getContext('2d'); const k = c.width / 595;
          const a = x.getImageData(Math.round(380 * k), Math.round((842 - 345) * k), 1, 1).data, b = x.getImageData(Math.round(100 * k), Math.round(500 * k), 1, 1).data; return [[...a], [...b]]; }""")
        ok(px[0][0] > 200 and px[0][1] < 80 and px[1][0] > 240 and px[1][1] > 240, "página 3: o retângulo novo fica VERMELHO e o resto branco " + str(px))
        ok(pg.locator('#kpPgs [data-cp="3"] .pm-dif').count() == 0, "página 3: texto igual, só a imagem mudou")
        pg.click("#kpSo"); ok(pg.locator("#kpPgs .pm-cmp").count() == 3 and pg.inner_text("#kpSo") == "MOSTRAR TODAS", "SÓ AS QUE MUDARAM esconde a igual")
        pg.click("#kpSo"); ok(pg.locator("#kpPgs .pm-cmp").count() == 4, "MOSTRAR TODAS volta")
        with pg.expect_download() as dl: pg.click("#kpBaixar")
        c = os.path.join(tmp, "rel.txt"); dl.value.save_as(c); rel = open(c, encoding="utf-8").read()
        ok(dl.value.suggested_filename == "comparacao-contrato-v2.txt" and "SAIU:   3.500,00" in rel and "ENTROU: 4.200,00" in rel and "Página 4" in rel and "Só existe no arquivo de DEPOIS" in rel and "Página 2" not in rel, "relatório baixado com o que saiu e entrou")
        pg.set_input_files("#kpB", [A]); ok(pg.locator("#kpPgs .pm-cmp").count() == 0, "trocar o arquivo limpa o resultado")
        pg.click("#kpGo"); pg.wait_for_selector("#kpRes .pm-res", timeout=60000)
        ok("Nenhuma diferença" in pg.inner_text("#kpRes") and not pg.locator("#kpSo").is_visible(), "mesmo arquivo dos dois lados = nenhuma diferença")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro horizontal")
        ok(not erros, "sem erro de JavaScript " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2]))
        ctx.close()
    nav.close()
print("FALHAS:", falhas)
raise SystemExit(1 if falhas else 0)
