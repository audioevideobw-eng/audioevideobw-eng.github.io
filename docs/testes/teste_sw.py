"""SERVICE WORKER — código com versão do aparelho na hora (23/12/2026): na 2ª abertura os .js/.css com ?v= não esperam a rede; a PÁGINA continua vindo da rede;
arquivo mudado sem subir o ?v= aparece na abertura seguinte (nunca gruda); versão antiga do mesmo arquivo sai do guarda-volumes; Supabase não é guardado.
Uso: python3 docs/testes/teste_sw.py"""
import functools, http.server, os, socketserver, threading, time
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); falhas = 0
def ok(c, t):
    global falhas
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas += 1
EST = {"lento": 0.0, "marca": "", "pedidos": [], "pagina": "", "swruim": False}
SWRUIM = b"self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{if(/\\.(js|css)\\?v=/.test(e.request.url))e.respondWith(Promise.reject(new Error('ruim')))});"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        cam = self.path.split("?")[0]; EST["pedidos"].append(self.path)
        if cam == "/sw.js" and EST["swruim"]:
            self.send_response(200); self.send_header("Content-Type", "application/javascript"); self.send_header("Content-Length", str(len(SWRUIM))); self.end_headers(); self.wfile.write(SWRUIM); return
        if cam.startswith("/assets/") and cam.endswith(".js") and EST["lento"]: time.sleep(EST["lento"])
        if cam == "/assets/portal.js" and EST["marca"]:
            corpo = open(os.path.join(RAIZ, "assets/portal.js"), "rb").read() + ("\nwindow.__marca='%s';" % EST["marca"]).encode()
            self.send_response(200); self.send_header("Content-Type", "application/javascript"); self.send_header("Content-Length", str(len(corpo))); self.end_headers(); self.wfile.write(corpo); return
        if cam == "/index.html" and EST["pagina"]:
            corpo = open(os.path.join(RAIZ, "index.html"), "rb").read().replace(b"</body>", ("<i id='pgNova'>%s</i></body>" % EST["pagina"]).encode())
            self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(corpo))); self.end_headers(); self.wfile.write(corpo); return
        return super().do_GET()
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = "http://127.0.0.1:%d/" % srv.server_address[1]
SUPA = "window.supabase={createClient:function(){return{auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null})})})}),channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}}}}"
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox"]); ctx = nav.new_context(viewport={"width": 390, "height": 800})
    ctx.route("**/*", lambda r, q=None: r.fulfill(body=SUPA, content_type="application/javascript") if ("supabase" in r.request.url and r.request.url.endswith(".js")) else (r.continue_() if r.request.url.startswith(BASE) else r.abort()))
    pg = ctx.new_page(); pg.goto(BASE + "index.html"); pg.evaluate("navigator.serviceWorker.register('sw.js')"); pg.wait_for_function("navigator.serviceWorker.controller!==null", timeout=20000)
    pg.goto(BASE + "index.html", wait_until="load"); pg.wait_for_timeout(1500)   # 1ª abertura com o SW: guarda
    n = pg.evaluate("caches.open('bw-ativos-v2').then(c=>c.keys()).then(k=>k.length)"); ok(n >= 8, f"1ª abertura: o código com versão fica guardado no aparelho ({n} arquivos)")
    EST["lento"] = 0.6; EST["pedidos"].clear(); t0 = time.time(); pg.goto(BASE + "index.html", wait_until="domcontentloaded"); t = time.time() - t0
    ok(t < 2.0, f"2ª abertura com a rede LENTA (0,6 s por arquivo): a página monta em {t:.1f} s, sem esperar o código"); pg.wait_for_timeout(1200)
    ok(any(x.startswith("/index.html") for x in EST["pedidos"]) and any("/assets/layout.js" in x for x in EST["pedidos"]), "…e mesmo assim a PÁGINA veio da rede e o código foi conferido por trás")
    EST["lento"] = 0; EST["pagina"] = "p2"; pg.goto(BASE + "index.html", wait_until="load"); ok(pg.inner_text("#pgNova") == "p2", "PÁGINA mudada aparece na hora (rede primeiro)"); EST["pagina"] = ""
    EST["marca"] = "m1"; pg.goto(BASE + "index.html", wait_until="load"); a = pg.evaluate("window.__marca||''"); pg.wait_for_timeout(1200); pg.goto(BASE + "index.html", wait_until="load"); b = pg.evaluate("window.__marca||''")
    ok(a == "" and b == "m1", f"arquivo mudado SEM subir o ?v=: a abertura seguinte já traz o novo — não gruda (antes '{a}', depois '{b}')")
    r = pg.evaluate("(async()=>{const c=await caches.open('bw-ativos-v2');await c.put('/assets/portal.js?v=0velha',new Response('x'));const u='/assets/portal.js?v=9nova';await fetch(u);await new Promise(r=>setTimeout(r,800));const k=(await c.keys()).map(q=>new URL(q.url)).filter(q=>q.pathname.endsWith('/portal.js')).map(q=>q.search);return k})()")
    ok(r == ["?v=9nova"], f"guardar uma versão nova tira as outras versões do mesmo arquivo {r}")
    tudo = pg.evaluate("(async()=>{let l=[];for(const n of await caches.keys()){const c=await caches.open(n);l=l.concat((await c.keys()).map(k=>k.url))}return l})()")
    ok(not any("supabase.co" in u for u in tudo) and not any(u.endswith(".html") and "bw-ativos" in u for u in tudo), "nada do Supabase fica guardado")
    ctx.set_offline(True); pg.goto(BASE + "index.html", wait_until="domcontentloaded"); ok(pg.evaluate("!!document.getElementById('hubPalco') && typeof window.__bwNum==='function'"), "sem internet: a página e o código abrem do aparelho"); ctx.set_offline(False)
    # SOCORRO (24/12, iPhone do dono): um service worker ESTRAGADO no aparelho derruba todo .js/.css com versão; a página se conserta sozinha
    c2 = nav.new_context(viewport={"width": 390, "height": 800}); c2.route("**/*", lambda r, q=None: r.fulfill(body=SUPA, content_type="application/javascript") if ("supabase" in r.request.url and r.request.url.endswith(".js")) else (r.continue_() if r.request.url.startswith(BASE) else r.abort()))
    EST["swruim"] = True; p2 = c2.new_page(); p2.goto(BASE + "sw.js"); p2.evaluate("navigator.serviceWorker.register('sw.js')"); p2.wait_for_function("navigator.serviceWorker.controller!==null", timeout=20000)
    ruim = p2.evaluate("fetch('assets/layout.js?v=1').then(()=>false,()=>true)"); EST["swruim"] = False
    p2.goto(BASE + "colagem.html"); 
    try: p2.wait_for_function("window.__fcPronto", timeout=20000); bom = True
    except Exception: bom = False
    ok(ruim and bom, f"service worker estragado no aparelho (derrubava o código: {ruim}): a página troca o service worker e abre sozinha ({bom})")
    v = p2.evaluate("sessionStorage.getItem('bwSocorro')"); ok(v in ("1", "2", None), f"…com no máximo dois recarregamentos ({v})")
    c2.close()
    ctx.close(); nav.close()
print("✅ 0 falhas" if not falhas else f"FALHAS: {falhas}"); raise SystemExit(1 if falhas else 0)
