"""VARREDURA DE QUEBRAS NO CELULAR (24/12/2026, dono: "faça uma revisão completa no app… teste as quebras no uso como app não nativo, Safari e Google").
Abre todas as páginas com tela e identidade de iPhone (Safari) e de Android (Chrome) — motor do Chrome; aqui não há Safari de verdade — e procura:
erro de JavaScript, página que rola de lado, botão/campo cortado pela borda e JANELAS (folhas, diálogos) que, abertas, deixam controles para fora ou rolam de lado.
É régua: lista suspeitos para olhar. Uso: python3 docs/testes/varrer_celular.py [pagina.html ...]  → /tmp/varredura.json"""
import _sem_sri  # noqa
import functools, http.server, json, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = "http://127.0.0.1:%d/" % srv.server_address[1]
SUPA = "window.supabase={createClient:function(){var q={select:()=>q,eq:()=>q,neq:()=>q,in:()=>q,gte:()=>q,lte:()=>q,is:()=>q,or:()=>q,order:()=>q,limit:()=>q,range:()=>q,maybeSingle:async()=>({data:null}),single:async()=>({data:null}),then:(f)=>f({data:[],error:null})};return{auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from:()=>q,rpc:async()=>({data:null}),channel:()=>({on(){return this},subscribe(){return this},send(){},unsubscribe(){}}),removeChannel(){},functions:{invoke:async()=>({data:null})},storage:{from:()=>({list:async()=>({data:[]})})}}}}"
OLHA = r"""()=>{const W=innerWidth,o={rola:document.documentElement.scrollWidth-W,fora:[],janelas:[]};
 const rolavel=e=>{let p=e.parentElement;while(p&&p!==document.body){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+1)return p;p=p.parentElement}return null};
 const nome=e=>(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'')+' "'+(e.innerText||e.value||e.getAttribute('aria-label')||'').trim().slice(0,22)+'"';
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>4&&r.height>4&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.05};
 const ctl='button,a[href],input:not([type=hidden]),select,textarea,[role=button]';
 [...document.querySelectorAll(ctl)].filter(vis).forEach(e=>{const r=e.getBoundingClientRect();if((r.right>W+2||r.left<-2)&&r.top<innerHeight*3&&!rolavel(e)&&getComputedStyle(e).position!=='fixed'||(r.left>=W||r.right<=0)&&getComputedStyle(e).position==='fixed')o.fora.push(nome(e)+' '+Math.round(r.left)+'→'+Math.round(r.right))});
 // janelas escondidas: abre uma por vez e mede
 const cand=[...document.querySelectorAll('[hidden],dialog:not([open])')].filter(e=>{if(e.tagName==='DIALOG')return true;const c=(e.className&&typeof e.className==='string'?e.className:'')+' '+e.id;return /folha|jan|modal|dialog|sheet|painel|popup|aviso-cx|cx-/i.test(c)&&e.querySelector(ctl)});
 cand.slice(0,40).forEach(e=>{const d=e.tagName==='DIALOG';try{if(d){e.setAttribute('open','')}else e.hidden=false;const s=getComputedStyle(e);if(s.display==='none'){return}
   const cx=[e,...e.querySelectorAll('*')].filter(x=>{const q=getComputedStyle(x);return /auto|scroll/.test(q.overflowX)&&x.scrollWidth>x.clientWidth+2&&x.clientWidth>60&&!/rol|faixa|fila|abas|tabs|chips|scroll|carros|lista-h/i.test((x.className||'')+x.id)});
   const fo=[...e.querySelectorAll(ctl)].filter(vis).filter(x=>{const r=x.getBoundingClientRect();return (r.right>W+2||r.left<-2)&&!rolavel(x)}).map(nome);
   if(cx.length||fo.length)o.janelas.push({j:nome(e).slice(0,60),rolaDeLado:cx.map(x=>nome(x).slice(0,50)+' '+x.scrollWidth+'>'+x.clientWidth).slice(0,3),fora:fo.slice(0,4)})}catch(x){}finally{if(d)e.removeAttribute('open');else e.hidden=true}});
 o.fora=o.fora.slice(0,5);return o}"""
APAR = [("iPhone Safari", {"viewport": {"width": 390, "height": 844}, "user_agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1", "device_scale_factor": 3}),
        ("Android Chrome", {"viewport": {"width": 360, "height": 780}, "user_agent": "Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36", "device_scale_factor": 3})]
pags = sys.argv[1:] or sorted(f for f in os.listdir(RAIZ) if f.endswith(".html"))
res = []
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox"])
    for ap, cfg in APAR:
        for pag in pags:
            ctx = nav.new_context(service_workers="block", has_touch=True, is_mobile=True, **cfg)
            ctx.route("**/*", lambda r, q=None: r.fulfill(body=SUPA, content_type="application/javascript") if ("supabase" in r.request.url and r.request.url.endswith(".js")) else (r.continue_() if r.request.url.startswith(BASE) else r.abort()))
            pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e, er=er: er.append(str(e)[:110]))
            try:
                pg.goto(BASE + pag, wait_until="load", timeout=40000); pg.wait_for_timeout(1800)
                if pag.split(".")[0] not in pg.url: res.append({"ap": ap, "p": pag, "redir": pg.url.replace(BASE, "")}); ctx.close(); continue
                o = pg.evaluate(OLHA); o.update({"ap": ap, "p": pag, "erros": er[:3]}); res.append(o)
            except Exception as e: res.append({"ap": ap, "p": pag, "falha": str(e)[:100]})
            ctx.close()
    nav.close()
json.dump(res, open("/tmp/varredura.json", "w"), ensure_ascii=False, indent=1)
n = 0
for r in res:
    pr = []
    if r.get("falha"): pr.append("FALHOU: " + r["falha"])
    if r.get("erros"): pr.append("ERRO JS: " + " | ".join(r["erros"]))
    if r.get("rola", 0) > 2: pr.append("página rola de lado %d px" % r["rola"])
    if r.get("fora"): pr.append("fora da tela: " + "; ".join(r["fora"]))
    for j in r.get("janelas", []): pr.append("janela %s → %s %s" % (j["j"], j["rolaDeLado"], j["fora"]))
    if pr: n += 1; print("[%s] %s\n   " % (r["ap"], r["p"]) + "\n   ".join(x[:230] for x in pr))
print("páginas×aparelhos com suspeita: %d de %d" % (n, len(res)))
