# Auditoria de contraste dos MODOS (29/11): abre cada página no modo PRETO E BRANCO e lista textos com contraste < 3 (letra clara no fundo claro).
# Uso (na raiz): python3 docs/testes/auditoria_contraste.py index,negocio,eventos   — fotos em /tmp/aud/<página>.png
import http.server, socketserver, threading, os, sys, json
sys.path.insert(0, "docs/testes"); import _sem_sri
from playwright.sync_api import sync_playwright
STUB = open("docs/testes/teste_modos.py").read().split('STUB = "')[1].split('"\n')[0].encode().decode('unicode_escape') if False else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(("127.0.0.1",8956),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
stub="window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},order(){return q},limit(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q},rpc:async()=>({data:null,error:null}),channel(){return {on(){return this},subscribe(){return this}}},storage:{from(){return {}}}}}};"
def rota(r):
    u=r.request.url
    if "supabase-js" in u: return r.fulfill(body=stub,content_type="application/javascript")
    if "127.0.0.1" in u or u.startswith(("blob:","data:","about:")): return r.continue_()
    return r.abort()
JS=r"""() => { const lum=c=>{const m=(c.match(/[\d.]+/g)||[0,0,0]).map(Number); const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}; return {l:.2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]), a:m.length>3?m[3]:1}};
 const bgOf=el=>{for(let e=el;e;e=e.parentElement){const s=getComputedStyle(e); if(s.backgroundImage!=='none' && !/gradient/.test(s.backgroundImage)) return null; const g=s.backgroundImage.match(/rgba?\([^)]+\)/); if(g){const L=lum(g[0]); if(L.a>.5) return L.l} const b=lum(s.backgroundColor); if(b.a>.5) return b.l;} return 1};
 const ruins=[]; let n=0; document.querySelectorAll('body *').forEach(el=>{ if(!el.childNodes.length) return; const t=[...el.childNodes].filter(x=>x.nodeType===3&&x.textContent.trim()).map(x=>x.textContent.trim()).join(' '); if(!t) return; const r=el.getBoundingClientRect(); if(!r.width||!r.height) return; const s=getComputedStyle(el); if(s.visibility==='hidden'||+s.opacity<.3) return; if(el.closest('#bwMenu,.bw-menu,.bw-topo,.bw-abas,svg,canvas')) return;
   const bg=bgOf(el); if(bg===null) return; const fg=lum(s.color).l; n++; const cr=(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05); if(cr<3) ruins.push([t.slice(0,30),cr.toFixed(1),el.tagName+'.'+(el.className||'').toString().slice(0,25)]); });
 return {n, ruins:ruins.slice(0,8), nr:ruins.length, body:getComputedStyle(document.body).backgroundColor}; }"""
pags=sys.argv[1].split(",")
out={}
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox"]); ctx=b.new_context(viewport={"width":1280,"height":900},service_workers="block"); ctx.route("**/*",rota)
    pg=ctx.new_page(); pg.goto("http://127.0.0.1:8956/termos.html"); pg.evaluate("localStorage.setItem('ui_modo',JSON.stringify('pb'))")
    for a in pags:
        try:
            pg.goto("http://127.0.0.1:8956/"+a+".html"); pg.wait_for_timeout(900)
            r=pg.evaluate(JS); out[a]=r; os.makedirs("/tmp/aud", exist_ok=True); pg.screenshot(path=f"/tmp/aud/{a}.png")
            print(a, r["nr"], "/", r["n"], r["body"], r["ruins"][:4], flush=True)
        except Exception as e: print(a,"ERRO",str(e)[:80])
