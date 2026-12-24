"""ABERTURA DAS FERRAMENTAS (23/12/2026, dono: "carrega bugado versões antigas e depois abre a versão nova"): enquanto o código da página não rodou, o HTML cru
NÃO pode aparecer (cortina do modos.js); depois de pronto, a página aparece logo; um arquivo travado não prende a tela para sempre.
Uso: python3 docs/testes/teste_abertura.py"""
import _sem_sri  # noqa
import functools, http.server, os, socketserver, threading, time
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); falhas = 0
def ok(c, t):
    global falhas
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas += 1
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = "http://127.0.0.1:%d/" % srv.server_address[1]
SUPA = "window.supabase={createClient:function(){return{auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null})})})}),channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}}}}"
# espião: a cada quadro até a página ficar pronta, anota se o conteúdo estava à vista
ESPIA = """(()=>{window.__ab={cru:0,quadros:0,dcl:0,abriu:0};addEventListener('DOMContentLoaded',()=>{__ab.dcl=performance.now()});
 const olha=()=>{const b=document.body;if(b){const v=getComputedStyle(b).opacity!=='0';__ab.quadros++;if(v&&!__ab.dcl)__ab.cru++;if(v&&!__ab.abriu)__ab.abriu=performance.now()}if(!__ab.abriu||performance.now()-__ab.abriu<400)requestAnimationFrame(olha)};requestAnimationFrame(olha)})()"""
PAGS = ["index.html", "fotos.html", "colagem.html", "marketing.html", "gravador.html", "pdf.html", "negocio.html", "ferramentas.html", "criador.html", "lancamentos.html"]
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox"])
    for pag in PAGS:
        ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block", has_touch=True, is_mobile=True)
        def rota(r, req=None):
            u = r.request.url
            if "supabase" in u and u.endswith(".js"): return r.fulfill(body=SUPA, content_type="application/javascript")
            if not u.startswith(BASE): return r.abort()
            if "/assets/" in u and u.split("?")[0].endswith(".js") and "modos.js" not in u: time.sleep(0.25)   # rede lenta: cada arquivo de código demora
            return r.continue_()
        ctx.route("**/*", rota); ctx.add_init_script(ESPIA); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e, er=er: er.append(str(e)[:70]))
        pg.goto(BASE + pag, wait_until="load", timeout=60000); pg.wait_for_timeout(700); a = pg.evaluate("__ab")
        vis = pg.evaluate("getComputedStyle(document.body).opacity!=='0' && !document.documentElement.classList.contains('bw-abrindo')")
        ok(a["cru"] == 0 and a["dcl"] > 300 and vis and 0 < a["abriu"] - a["dcl"] < 1500, f"{pag}: nada do HTML cru aparece antes de o código rodar ({a['dcl']:.0f} ms) e a página abre {a['abriu'] - a['dcl']:.0f} ms depois")
        ctx.close()
    # iPhone com o app instalado (?iosapp=1): a faixa fixa do topo não pode cobrir os botões de cima das telas em tela cheia (dono, 24/12: "ícones cortando")
    ctx = nav.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True, is_mobile=True, user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1")
    ctx.route("**/*", lambda r, q=None: r.fulfill(body=SUPA, content_type="application/javascript") if ("supabase" in r.request.url and r.request.url.endswith(".js")) else (r.continue_() if r.request.url.startswith(BASE) else r.abort()))
    pg = ctx.new_page(); pg.goto(BASE + "colagem.html?iosapp=1", wait_until="load"); pg.wait_for_timeout(1500)
    r = pg.evaluate("(()=>{const f=document.getElementById('bwTopoIos').getBoundingClientRect().bottom,b=[...document.querySelectorAll('.fc-topo .fc-bt')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect().top);return [f,Math.min(...b),b.length]})()")
    ok(r[2] >= 4 and r[0] >= 11 and r[1] >= r[0], f"iPhone instalado, FOTO COLAGEM: os botões de cima começam abaixo da faixa do topo (faixa até {r[0]:.0f}, botões em {r[1]:.0f})"); ctx.close()
    # arquivo travado: a cortina cai sozinha em 7 s (nunca prende a tela)
    ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block")
    def rota2(r, req=None):
        u = r.request.url
        if "supabase" in u and u.endswith(".js"): return   # fica pendurado: nunca responde
        return r.continue_() if u.startswith(BASE) else r.abort()
    ctx.route("**/*", rota2); pg = ctx.new_page(); t0 = time.time()
    try: pg.goto(BASE + "calc.html", wait_until="commit", timeout=20000)
    except Exception: pass
    pg.wait_for_timeout(3000); escondida = pg.evaluate("document.documentElement.classList.contains('bw-abrindo')"); pg.wait_for_timeout(5200); aberta = pg.evaluate("!document.documentElement.classList.contains('bw-abrindo') && getComputedStyle(document.body).opacity!=='0'")
    ok(escondida and aberta, f"arquivo de fora travado: aos 3 s ainda espera, aos 8 s a página já apareceu sozinha ({escondida}, {aberta})"); ctx.close(); nav.close()
print("✅ 0 falhas" if not falhas else f"FALHAS: {falhas}"); raise SystemExit(1 if falhas else 0)
