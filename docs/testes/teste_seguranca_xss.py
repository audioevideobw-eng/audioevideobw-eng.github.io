#!/usr/bin/env python3
"""SEGURANÇA — script/HTML guardado nos DADOS (XSS armazenado) e CSS injetado (01/12, dono: "CSS injection também… varredura em segurança").
Põe um texto malicioso em TODO campo de texto dos dados de exemplo (nomes, descrições, locais, e-mails… — é o que um visitante pode mandar pelo
link de cadastro/pedido de orçamento, ou vir de uma planilha importada) e abre TODAS as páginas em 1280 e 390 px, abrindo os blocos e abas.
Falha se o texto virar CÓDIGO (dispara o aviso BWXSS) ou ESTILO (elemento marcado ganha a cor injetada).
Uso (na raiz): python3 docs/testes/teste_seguranca_xss.py"""
import glob, os, re, sys, datetime, http.server, socketserver, threading
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); os.chdir(RAIZ); PORTA = 8897
src = open("docs/manual/telas.py", encoding="utf-8").read()
ini = src.index("hoje = datetime.date.today()"); fim = min(x for x in (src.find("\ndef ", ini), src.find("\nclass ", ini)) if x > 0)
g = {"datetime": datetime}; exec(src[ini:fim], g); SEED = g["SEED"]; STUB = re.search(r'STUB_SB = """(.*?)"""', src, re.S).group(1)
PAY = '"><img src=x onerror="console.warn(\'BWXSS\')"><svg onload="console.warn(\'BWXSS\')"></svg><style>*{outline:7px solid rgb(1,2,3)!important}</style>\' onmouseover=\'console.warn("BWXSS")\' x="'
FIXOS = re.compile(r"^(\d{4}-\d\d-\d\d.*|\d+([.,]\d+)?|Entrada|Saída|Sim|Não|Confirmado|Orçamento|Realizado|[a-z_]{2,14}|#.*|.*\.pdf)$")
def sujar(v, chave=""):
    if isinstance(v, dict): return {k: (x if k in ("id", "etapa", "cat", "rep", "tipo", "status", "caminho", "url", "equipeId", "eventoId", "mes") else sujar(x, k)) for k, x in v.items()}
    if isinstance(v, list): return [sujar(x, chave) for x in v]
    if isinstance(v, str) and not FIXOS.match(v): return v + PAY
    return v
SUJO = {k: sujar(v) for k, v in SEED.items()}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u: return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    return r.abort()
achados = []; paginas = sorted(os.path.basename(p) for p in glob.glob("*.html"))
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--lang=pt-BR"])
    for larg in (1280, 390):
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", locale="pt-BR"); ctx.route("**/*", rota)
        pg = ctx.new_page(); pg.goto(BASE + "termos.html")
        pg.evaluate("s=>{localStorage.clear();for(const k in s) localStorage.setItem('bw_'+k+'_v1', JSON.stringify(s[k]));sessionStorage.setItem('bwsync_aviso','1')}", SUJO); pg.close()
        for pag in paginas:
            pg = ctx.new_page(); hit = []
            pg.on("console", lambda m: hit.append(1) if "BWXSS" in m.text else None); pg.on("dialog", lambda d: d.dismiss())
            try:
                pg.goto(BASE + pag, wait_until="load", timeout=30000); pg.wait_for_timeout(900)
                # abre blocos, abas e listas (sem sair da página) e passa o mouse
                pg.evaluate("""()=>{document.querySelectorAll('h3.fechada,[data-seta].fechada,.colap-cab,details:not([open])>summary').forEach(e=>{try{e.click()}catch(x){}});
                  document.querySelectorAll('[data-aba],[data-tab],.aba,.tab').forEach((e,i)=>{if(i<12&&e.tagName!=='A')try{e.click()}catch(x){}});
                  document.querySelectorAll('*').forEach((e,i)=>{if(i<4000)try{e.dispatchEvent(new MouseEvent('mouseover',{bubbles:false}))}catch(x){}})}""")
                pg.wait_for_timeout(700)
                css = pg.evaluate("getComputedStyle(document.body).outlineColor==='rgb(1, 2, 3)'||[...document.querySelectorAll('style')].some(s=>s.textContent.includes('rgb(1,2,3)'))")
                if hit: achados.append(f"[{pag} {larg}] SCRIPT executou ({len(hit)}x)")
                if css: achados.append(f"[{pag} {larg}] CSS injetado")
            except Exception as e: achados.append(f"[{pag} {larg}] não abriu: {str(e)[:80]}")
            pg.close()
        ctx.close()
    b.close()
srv.shutdown()
for a in achados: print("  ✗", a)
print(f"\n{len(paginas)} páginas × 2 larguras · " + ("✅ 0 achados" if not achados else f"❌ {len(achados)} achado(s)"))
