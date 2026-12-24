"""MEDIDOR DE DESEMPENHO (23/12/2026, dono: "confira se algo causa lentidão ao abrir o app e se existem telas e ferramentas que rodam em segundo plano").
Abre cada página num celular imitado (CPU 4× mais lenta), sem login, e mede: peso e quantidade de arquivos, tempo até a página responder, tarefas longas,
e o que continua RODANDO com a página parada (relógios, laços de desenho) — na frente e ESCONDIDA. Não é teste de aprovado/reprovado: é régua.
Uso: python3 docs/testes/medir_desempenho.py [pagina.html ...]   → tabela + /tmp/desempenho.json"""
import _sem_sri  # noqa
import functools, http.server, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = "http://127.0.0.1:%d/" % srv.server_address[1]
SUPA = "window.supabase={createClient:function(){var q={select:()=>q,eq:()=>q,order:()=>q,limit:()=>q,maybeSingle:async()=>({data:null}),single:async()=>({data:null}),then:(f)=>f({data:[],error:null})};return{auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>q,channel:()=>({on(){return this},subscribe(){return this},send(){},unsubscribe(){}}),removeChannel(){},functions:{invoke:async()=>({data:null})},storage:{from:()=>({list:async()=>({data:[]})})}}}}"
ESPIA = """(()=>{const C=window.__c={iv:0,ivAtivos:new Map(),to:0,raf:0,longas:0,longaMax:0,onde:{}};
 const quem=()=>{try{const l=(new Error().stack||'').split('\\n').slice(3,6).join('|');const m=l.match(/assets\\/([\\w.-]+\\.js)|\\/([\\w-]+\\.html)/);return m?(m[1]||m[2]):'?'}catch(e){return'?'}};
 const si=window.setInterval,ci=window.clearInterval,st=window.setTimeout,ra=window.requestAnimationFrame;
 window.setInterval=function(f,t){const q=quem(),g=function(){C.iv++;C.onde['iv:'+q+':'+(t|0)]=(C.onde['iv:'+q+':'+(t|0)]||0)+1;return typeof f==='function'?f.apply(this,arguments):0};const id=si.call(window,g,t);C.ivAtivos.set(id,q+':'+(t|0));return id};
 window.clearInterval=function(id){C.ivAtivos.delete(id);return ci.call(window,id)};
 window.setTimeout=function(f,t){const q=quem(),a=[].slice.call(arguments,2);return st.call(window,function(){C.to++;C.onde['to:'+q]=(C.onde['to:'+q]||0)+1;return typeof f==='function'?f.apply(this,a):0},t)};
 window.requestAnimationFrame=function(f){const q=quem();return ra.call(window,function(x){C.raf++;C.onde['raf:'+q]=(C.onde['raf:'+q]||0)+1;return f(x)})};
 try{new PerformanceObserver(l=>l.getEntries().forEach(e=>{C.longas+=e.duration;C.longaMax=Math.max(C.longaMax,e.duration)})).observe({entryTypes:['longtask']})}catch(e){}
 window.__zera=()=>{C.iv=C.to=C.raf=0;C.onde={}};})()"""
pags = sys.argv[1:] or sorted(f for f in os.listdir(RAIZ) if f.endswith(".html"))
res = []
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox"])
    for pag in pags:
        ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block", has_touch=True, is_mobile=True, user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36")
        peso = {"n": 0, "kb": 0, "js": 0, "fora": 0, "maior": ("", 0)}
        def rota(r, req=None, peso=peso):
            u = r.request.url
            if "supabase" in u and u.endswith(".js"): return r.fulfill(body=SUPA, content_type="application/javascript")
            if u.startswith(BASE): return r.continue_()
            peso["fora"] += 1; return r.abort()
        def resp(x, peso=peso):
            if not x.url.startswith(BASE): return
            try: n = len(x.body())
            except Exception: n = 0
            peso["n"] += 1; peso["kb"] += n / 1024
            if x.url.split("?")[0].endswith(".js"): peso["js"] += n / 1024
            if n > peso["maior"][1]: peso["maior"] = (x.url.replace(BASE, "").split("?")[0], n)
        ctx.route("**/*", rota); ctx.add_init_script(ESPIA); pg = ctx.new_page(); pg.on("response", resp); erros = []; pg.on("pageerror", lambda e, erros=erros: erros.append(str(e)[:80]))
        cdp = ctx.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        try:
            pg.goto(BASE + pag, wait_until="load", timeout=45000); pg.wait_for_timeout(2500)
            if pag not in pg.url: raise RuntimeError("redirecionou para " + pg.url.replace(BASE, ""))
            nv = pg.evaluate("(()=>{const n=performance.getEntriesByType('navigation')[0],fp=performance.getEntriesByName('first-contentful-paint')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),fcp:fp?Math.round(fp.startTime):0,dom:document.getElementsByTagName('*').length,longas:Math.round(__c.longas),longaMax:Math.round(__c.longaMax)}})()")
            pg.evaluate("__zera()"); pg.wait_for_timeout(3000); frente = pg.evaluate("({iv:__c.iv,to:__c.to,raf:__c.raf,ativos:[...__c.ivAtivos.values()],onde:__c.onde})")
            # escondida: é assim que fica a tela que o usuário deixou para trás
            pg.evaluate("(()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'))})()")
            pg.wait_for_timeout(600); pg.evaluate("__zera()"); pg.wait_for_timeout(3000); atras = pg.evaluate("({iv:__c.iv,to:__c.to,raf:__c.raf,onde:__c.onde})")
            res.append({"p": pag, **nv, "n": peso["n"], "kb": round(peso["kb"]), "js": round(peso["js"]), "fora": peso["fora"], "maior": peso["maior"][0] + " %d KB" % (peso["maior"][1] / 1024), "frente": frente, "atras": atras, "erros": erros[:2]})
        except Exception as e:
            res.append({"p": pag, "falha": str(e)[:90]})
        ctx.close()
    nav.close()
json.dump(res, open("/tmp/desempenho.json", "w"), ensure_ascii=False, indent=1)
print("%-28s %5s %5s %5s %5s %4s %6s %6s | parada na frente: relóg/desenho | escondida: relóg/desenho" % ("página", "KB", "JS", "arq", "FCP", "DOM", "longas", "pior"))
for r in sorted(res, key=lambda r: -(r.get("kb") or 0)):
    if "falha" in r: print("%-28s %s" % (r["p"], r["falha"])); continue
    print("%-28s %5d %5d %5d %5d %4d %6d %6d | %4d/%-4d | %4d/%-4d %s" % (r["p"], r["kb"], r["js"], r["n"], r["fcp"], r["dom"] // 10, r["longas"], r["longaMax"], r["frente"]["iv"] + r["frente"]["to"], r["frente"]["raf"], r["atras"]["iv"] + r["atras"]["to"], r["atras"]["raf"], " ERRO" if r["erros"] else ""))
