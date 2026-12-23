"""PDF — LER (23/12/2026, dono: "o nosso sistema consegue servir de leitor de PDF?"): abre e mostra as páginas, só desenha as de perto da tela (PDF de 60
páginas não derruba o celular), zoom por botão, ir para a página, buscar no texto (sem acento) com marcação, tela cheia, PDF com senha (errada e certa),
arquivo que não é PDF, volta à página onde parou, PDF que chega de fora (__pdfLer.abrir) e a janela cabe em 390 e 1280.   Uso: python3 docs/testes/teste_pdf_ler.py"""
import _sem_sri  # noqa
import functools, http.server, os, socketserver, tempfile, threading
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas as rl
from reportlab.lib.pagesizes import A4, landscape
import pypdf

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); NM = "/opt/npm-tools/node_modules/"; falhas = 0
def ok(c, t):
    global falhas
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas += 1
tmp = tempfile.mkdtemp()
c = rl.Canvas(tmp + "/contrato.pdf", pagesize=A4)
for i in range(1, 61):
    if i == 7: c.setPageSize(landscape(A4))
    elif i == 8: c.setPageSize(A4)
    c.setFont("Helvetica", 22); c.drawString(72, 760 if i != 7 else 500, f"Pagina {i} do contrato da Produtora Exemplo"); c.setFont("Helvetica", 13)
    c.drawString(72, 700 if i != 7 else 440, "Cláusula de transmissão ao vivo" if i in (3, 41) else "Texto comum desta folha"); c.showPage()
c.save()
r = pypdf.PdfReader(tmp + "/contrato.pdf"); w = pypdf.PdfWriter(); [w.add_page(p) for p in r.pages[:3]]; w.encrypt("abre123"); w.write(tmp + "/senha.pdf")
open(tmp + "/falso.pdf", "w").write("isto não é um pdf")
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = "http://127.0.0.1:%d/pdf.html" % srv.server_address[1]
def rota(r):
    u = r.request.url
    if "pdf-lib" in u: return r.fulfill(path=NM + "pdf-lib/dist/pdf-lib.min.js", content_type="application/javascript")
    if "pdfjs-dist" in u: return r.fulfill(path=NM + "pdfjs-dist/build/" + u.split("/")[-1].split("?")[0], content_type="application/javascript")
    if "supabase" in u and u.endswith(".js"): return r.fulfill(body="window.supabase={createClient:function(){return{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})}}}}", content_type="application/javascript")
    if u.startswith("http://127.0.0.1"): return r.continue_()
    return r.abort()
E_ = lambda pg: pg.evaluate("__pdfLer.estado()")
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox"])
    for largura in (390, 1280):
        cel = largura < 500; n = "celular" if cel else "PC"
        kw = dict(viewport={"width": largura, "height": 800}, service_workers="block")
        if cel: kw.update(has_touch=True, is_mobile=True, device_scale_factor=3, user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36")
        ctx = nav.new_context(**kw); ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(URL + "#ler"); pg.wait_for_timeout(900)
        ok(pg.evaluate("!document.querySelector('[data-painel=ler]').hidden && document.querySelector('#abas .ativo').dataset.aba==='ler'"), f"{n}: a aba LER existe e abre pelo endereço")
        pg.set_input_files("#lArq", tmp + "/contrato.pdf"); pg.wait_for_function("__pdfLer.estado().aberto && __pdfLer.estado().desenhadas>0", timeout=15000); pg.wait_for_timeout(700); e = E_(pg)
        ok(e["paginas"] == 60 and e["atual"] == 1, f"{n}: abriu o PDF de 60 páginas na página 1 ({e})")
        ok(1 <= e["desenhadas"] <= 8, f"{n}: só as páginas de perto são desenhadas ({e['desenhadas']} de 60)")
        m = pg.evaluate("(()=>{const a=[...document.querySelectorAll('.pl-p')].slice(0,8).map(x=>x.getBoundingClientRect());const c=document.querySelector('.pl-p canvas');return {w:a[0].width,h:a[0].height,w7:a[6].width,h7:a[6].height,cw:c.width,larg:innerWidth,sw:document.documentElement.scrollWidth}})()")
        ok(m["w"] <= m["larg"] and m["w"] > m["larg"] * (.85 if cel else .4) and abs(m["h"] / m["w"] - 842 / 595) < .02, f"{n}: a página cabe na largura e mantém a proporção A4 ({m['w']:.0f}×{m['h']:.0f})")
        pg.wait_for_function("document.querySelectorAll('.pl-p')[6].getBoundingClientRect().width>document.querySelectorAll('.pl-p')[6].getBoundingClientRect().height", timeout=8000); m7 = pg.evaluate("(()=>{const r=document.querySelectorAll('.pl-p')[6].getBoundingClientRect();return [r.width,r.height,r.left]})()")
        ok(m7[0] > m7[1] and m7[2] >= 0, f"{n}: a página 7 (deitada) aparece deitada e começa dentro da tela ({m7[0]:.0f}×{m7[1]:.0f}, x={m7[2]:.0f})")
        ok(m["cw"] >= m["w"] * (1.9 if cel else .99), f"{n}: desenho nítido para a tela ({m['cw']} px para {m['w']:.0f} de largura)")
        ok(m["sw"] <= m["larg"] + 1, f"{n}: a página do app não ganha rolagem para o lado ({m['sw']})")
        cor = pg.evaluate("(()=>{const c=document.querySelector('.pl-p canvas'),x=c.getContext('2d');const d=x.getImageData(0,0,c.width,Math.round(c.height*.2)).data;let esc=0;for(let i=0;i<d.length;i+=4)if(d[i]<90)esc++;return esc})()"); ok(cor > 200, f"{n}: o texto da página está desenhado de verdade ({cor} pontos escuros)")
        pg.fill("#lPg", "40"); pg.keyboard.press("Enter"); pg.wait_for_timeout(1200); e = E_(pg)
        ok(e["atual"] == 40 and pg.evaluate("!!document.querySelectorAll('.pl-p')[39].querySelector('canvas')"), f"{n}: IR PARA a página 40 mostra a 40 desenhada ({e['atual']})")
        ok(pg.evaluate("!document.querySelectorAll('.pl-p')[0].querySelector('canvas')") and e["desenhadas"] <= 12, f"{n}: as páginas de longe são soltas da memória ({e['desenhadas']} desenhadas)")
        w0 = pg.evaluate("document.querySelectorAll('.pl-p')[39].getBoundingClientRect().width"); pg.click("#lMais"); pg.wait_for_timeout(700); w1 = pg.evaluate("document.querySelectorAll('.pl-p')[39].getBoundingClientRect().width")
        ok(abs(w1 / w0 - 1.25) < .02 and pg.inner_text("#lZoom") == "125%" and E_(pg)["atual"] == 40, f"{n}: ＋ aumenta 25% e continua na mesma página ({w0:.0f}→{w1:.0f})")
        pg.click("#lZoom"); pg.wait_for_timeout(500); ok(pg.inner_text("#lZoom") == "100%", f"{n}: tocar no número volta para a largura da tela")
        pg.fill("#lBusca", "clausula de TRANSMISSAO"); pg.keyboard.press("Enter"); pg.wait_for_function("__pdfLer.estado().achados>0", timeout=20000); pg.wait_for_timeout(900); e = E_(pg)
        ok(e["achados"] == 2 and e["atual"] == 41 and pg.inner_text("#lAch") == "2/2", f"{n}: BUSCAR sem acento acha as 2 ocorrências e vai para a próxima, na 41 ({e}, {pg.inner_text('#lAch')})")
        v = pg.evaluate("(()=>{const m=document.querySelectorAll('.pl-p')[40].querySelector('.pl-m.at');if(!m)return null;const r=m.getBoundingClientRect(),b=document.querySelector('.pl-barra').getBoundingClientRect();return [r.top,b.bottom,innerHeight,r.width]})()")
        ok(v and v[0] >= v[1] and v[0] < v[2] and v[3] > 20, f"{n}: a ocorrência fica marcada e À VISTA, fora de baixo da barra ({v})")
        pg.click("#lProx"); pg.wait_for_timeout(900); ok(E_(pg)["atual"] == 3 and pg.inner_text("#lAch") == "1/2", f"{n}: › vai para a outra ocorrência (página 3)")
        pg.fill("#lBusca", "palavraquenaoexiste"); pg.keyboard.press("Enter"); pg.wait_for_timeout(700); ok(pg.inner_text("#lAch") == "0", f"{n}: busca sem resultado avisa e não trava")
        ok(E_(pg)["cheia"] == cel, f"{n}: no celular o leitor já abre ocupando a tela; no PC abre dentro da página")
        if E_(pg)["cheia"]: pg.click("#lCheia"); pg.wait_for_timeout(500)
        pg.fill("#lPg", "12"); pg.keyboard.press("Enter"); pg.wait_for_timeout(500); pg.click("#lCheia"); pg.wait_for_timeout(900); e = E_(pg)
        r = pg.evaluate("(()=>{const s=document.querySelector('[data-painel=ler]').getBoundingClientRect();return [s.left,s.top,s.width,s.height,innerWidth,innerHeight]})()")
        ok(e["cheia"] and e["atual"] == 12 and r[2] == r[4] and r[3] == r[5], f"{n}: TELA CHEIA ocupa a tela toda e fica na mesma página ({e['atual']}, {r})")
        pg.click("#lCheia"); pg.wait_for_timeout(600); ok(not E_(pg)["cheia"] and E_(pg)["atual"] == 12, f"{n}: sair da tela cheia volta ao normal na mesma página")
        b = pg.evaluate("[...document.querySelectorAll('.pl-barra button,.pl-barra input')].map(x=>x.getBoundingClientRect()).every(r=>r.left>=0&&r.right<=innerWidth+1&&r.height>=36)"); ok(b, f"{n}: todos os botões da barra cabem na tela e têm tamanho de dedo")
        # voltar onde parou
        pg.click("#lFechar"); pg.wait_for_timeout(300); ok(not E_(pg)["aberto"] and pg.evaluate("!document.getElementById('lSolta').hidden"), f"{n}: ✕ fecha e volta a caixa de escolher")
        pg.set_input_files("#lArq", tmp + "/contrato.pdf"); pg.wait_for_function("__pdfLer.estado().aberto", timeout=15000); pg.wait_for_timeout(900); ok(E_(pg)["atual"] == 12, f"{n}: abrir de novo VOLTA à página onde parou (12)")
        ok("contrato" not in (pg.evaluate("localStorage.getItem('ui_pdf_ler')") or ""), f"{n}: o nome do arquivo não é guardado")
        # senha
        pg.set_input_files("#lArq", tmp + "/senha.pdf"); pg.wait_for_selector("#lSenha:not([hidden])", timeout=10000); pg.fill("#lSenhaTxt", "errada"); pg.click("#lSenhaOk"); pg.wait_for_timeout(900)
        ok(not E_(pg)["aberto"] and pg.evaluate("!document.getElementById('lSenha').hidden && document.getElementById('lSenhaTxt').value===''"), f"{n}: senha errada não abre, pede de novo e o campo é limpo")
        pg.fill("#lSenhaTxt", "abre123"); pg.keyboard.press("Enter"); pg.wait_for_function("__pdfLer.estado().aberto", timeout=10000); ok(E_(pg)["paginas"] == 3 and pg.evaluate("document.getElementById('lSenhaTxt').value===''") and "abre123" not in pg.evaluate("JSON.stringify(localStorage)"), f"{n}: senha certa abre; a senha não fica em lugar nenhum")
        pg.set_input_files("#lArq", tmp + "/falso.pdf"); pg.wait_for_timeout(1200); ok(not E_(pg)["aberto"] and pg.evaluate("!document.getElementById('lSolta').hidden"), f"{n}: arquivo que não é PDF avisa e não quebra a tela")
        # de fora (Abrir com)
        pg.click('#abas [data-aba="juntar"]'); import base64
        dados = base64.b64encode(open(tmp + "/contrato.pdf", "rb").read()).decode()
        pg.evaluate("(b)=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));return __pdfLer.abrir(new File([u],'de-fora.pdf',{type:'application/pdf'}))}", dados); pg.wait_for_timeout(900)
        ok(E_(pg)["aberto"] and pg.evaluate("document.querySelector('#abas .ativo').dataset.aba==='ler'"), f"{n}: PDF que chega de fora troca para a aba LER e abre")
        # app Android: a ponte nativa entrega o arquivo em pedaços
        pg.evaluate("__pdfLer.fechar()"); pg.evaluate("(b)=>{const u=atob(b);let limpo=0;window.BWAbrirNativo={nome:()=>limpo?'':'do-android.pdf',tamanho:()=>u.length,pedaco:(o,n)=>btoa(u.slice(o,o+n)),limpar:()=>{limpo=1}};window.__limpou=()=>limpo}", dados)
        pg.evaluate("__pdfLer.doAndroid()"); pg.wait_for_function("__pdfLer.estado().aberto", timeout=15000); ok(E_(pg)["paginas"] == 60 and pg.evaluate("__limpou()") == 1 and pg.inner_text("#lNome") == "do-android.pdf", f"{n}: PDF vindo do app Android abre inteiro (60 páginas) e a cópia temporária é apagada")
        ok(not erros, f"{n}: sem erro de JS {erros[:2]}"); ctx.close()
    nav.close()
print("\nFALHAS: %d" % falhas if falhas else "\n✅ 0 falhas"); raise SystemExit(1 if falhas else 0)
