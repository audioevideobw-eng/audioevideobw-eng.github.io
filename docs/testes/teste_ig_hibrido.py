#!/usr/bin/env python3
"""Teste local do cartão INSTAGRAM · COMENTÁRIO → DIRECT (configadm.html) — híbrido ManyChat × direct (13/12/2026).
Supabase simulado: functions.invoke("bw-ig-direct", status) e a tabela bw_ig_posts. Confere: avisos (não ligado, funcionando,
parou por token, rotina parada), posts com DIRECT/MANYCHAT, marcar pelo link, tirar, 1280 e 390 px sem estouro.
Uso (na raiz): python3 docs/testes/teste_ig_hibrido.py"""
import http.server, socketserver, threading, os, json
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
os.chdir(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", 8841), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()

STUB = r"""
window.__ig = window.__ig || { lista: [], st: null, ops: [] };
window.supabase = { createClient: function () {
  function q(tab) { var f = {}; var o = {
    select() { return o }, eq(k, v) { f[k] = v; return o }, in() { return o }, order() { return o }, limit() { return o }, maybeSingle() { return o },
    update() { return o },
    upsert(row) { if (tab === 'bw_ig_posts') { window.__ig.ops.push(['up', row]); window.__ig.lista = window.__ig.lista.filter(x => x.shortcode !== row.shortcode).concat([row]); } return o },
    delete() { o._del = true; return o },
    then(r) { if (o._del && tab === 'bw_ig_posts') { window.__ig.ops.push(['del', f.shortcode]); window.__ig.lista = window.__ig.lista.filter(x => x.shortcode !== f.shortcode); }
      return Promise.resolve({ data: [], error: null }).then(r); } }; return o; }
  return { auth: { getSession: async () => ({ data: { session: null } }), getUser: async () => ({ data: { user: null } }), onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } } } },
    from: q, rpc: async () => ({ data: null, error: null }),
    functions: { invoke: async (nome, op) => { var s = window.__ig.st; if (!s) return { data: null, error: { message: 'x' } };
      s = JSON.parse(JSON.stringify(s)); s.lista = window.__ig.lista;
      (s.posts || []).forEach(p => { var l = s.lista.find(x => x.shortcode === p.shortcode); p.quem = l ? l.quem : 'direct'; p.codigo = l && l.codigo || null; });
      return { data: s, error: null }; } } }; } };
"""
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u: return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    return r.abort()

F = []
def ok(c, m): print(("✓ " if c else "✗ ") + m); (None if c else F.append(m))

AGORA = "new Date().toISOString()"
def estado(js):
    return "window.__ig = { lista: [], ops: [], st: " + js + " };"

POSTS = """[{id:'1',shortcode:'DSaaaa111',quando:new Date().toISOString(),link:'https://www.instagram.com/p/DSaaaa111/',legenda:'Carrossel: 3 coisas que a Muse faz'},
            {id:'2',shortcode:'DSbbbb222',quando:new Date().toISOString(),link:'https://www.instagram.com/reel/DSbbbb222/',legenda:'Reel turbinado — comente AULA'}]"""
OK_ST = "{pronta:true,usuario:'bwhubpro',ultima:" + AGORA + ",token_renovado:" + AGORA + ",desde:" + AGORA + ",ultimo_erro:null,regras:[{palavra:'aula',codigo:'dm-aula',ativa:true},{palavra:'muse',codigo:'dm-muse',ativa:true}],respostas:[{palavra:'aula',codigo:'dm-aula',ok:true,quando:" + AGORA + "}],posts:" + POSTS + "}"

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for w in (1280, 390):
        def abrir(st):
            ctx = b.new_context(viewport={"width": w, "height": 900}, service_workers="block"); ctx.route("**/*", rota)
            ctx.add_init_script(estado(st)); ctx.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('bw-admin'))")
            pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
            pg.goto("http://127.0.0.1:8841/configadm.html"); pg.wait_for_timeout(3200)
            return ctx, pg, er
        # 1) não ligado
        ctx, pg, er = abrir("{pronta:false,regras:[],respostas:[],posts:[]}")
        ok("Ainda não ligado" in pg.inner_text("#igAlerta"), f"[{w}] aviso de não ligado")
        ctx.close()
        # 2) funcionando + posts
        ctx, pg, er = abrir(OK_ST)
        ok(not er, f"[{w}] sem erro de JS {er[:1]}")
        ok("Funcionando" in pg.inner_text("#igAlerta"), f"[{w}] aviso verde")
        ok(pg.locator("#igPosts [data-ig]").count() == 4, f"[{w}] 2 posts com DIRECT/MANYCHAT")
        ok("AULA" in pg.inner_text("#igRegras") and "enviado" in pg.inner_text("#igResp"), f"[{w}] palavras e respostas")
        pg.evaluate("document.querySelector('#igPosts [data-ig=manychat][data-sc=DSbbbb222]').click()"); pg.wait_for_timeout(600)
        lst = pg.evaluate("window.__ig.lista")
        ok(len(lst) == 1 and lst[0]["quem"] == "manychat" and lst[0]["motivo"] == "pago", f"[{w}] post vai para o ManyChat {lst}")
        ok("Marcados" in pg.inner_text("#igLista"), f"[{w}] aparece em Marcados")
        pg.evaluate("document.querySelector('#igPosts [data-ig=direct][data-sc=DSbbbb222]').click()"); pg.wait_for_timeout(600)
        ok(pg.evaluate("window.__ig.lista.length") == 0, f"[{w}] volta para o direct")
        # marcar pelo link com código
        pg.evaluate("""(()=>{igLink.value='https://www.instagram.com/p/DScccc333/?igsh=xyz';igQuem.value='direct';igMotivo.value='carrossel';igCod.value='dm-carrossel5';igSalvar.click()})()"""); pg.wait_for_timeout(600)
        lst = pg.evaluate("window.__ig.lista")
        ok(len(lst) == 1 and lst[0]["shortcode"] == "DScccc333" and lst[0]["codigo"] == "dm-carrossel5" and lst[0]["quem"] == "direct", f"[{w}] marcar pelo link {lst}")
        pg.evaluate("igLink.value='https://site.com/x';igSalvar.click()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("window.__ig.lista.length") == 1, f"[{w}] link errado não grava")
        pg.on("dialog", lambda d: d.accept())
        pg.evaluate("document.querySelector('[data-igtira=DScccc333]').click()"); pg.wait_for_timeout(600)
        ok(pg.evaluate("window.__ig.lista.length") == 0, f"[{w}] tirar da lista")
        est = pg.evaluate("(()=>{const c=document.getElementById('igCard');document.body.appendChild(c);c.style.display='block';return c.scrollWidth-c.clientWidth})()")
        ok(est <= 1, f"[{w}] cartão sem estouro ({est}px)")
        ctx.close()
        # 3) parou por token
        ctx, pg, er = abrir("{pronta:true,usuario:'bwhubpro',ultima:" + AGORA + ",desde:" + AGORA + ",token_renovado:" + AGORA + ",ultimo_erro:'Error validating access token: Session has expired',regras:[],respostas:[],posts:[]}")
        t = pg.inner_text("#igAlerta"); ok("PAROU" in t and "IG_TOKEN" in t, f"[{w}] aviso vermelho de token")
        ctx.close()
        # 4) rotina parada
        ctx, pg, er = abrir("{pronta:true,usuario:'bwhubpro',ultima:new Date(Date.now()-3600000).toISOString(),desde:" + AGORA + ",token_renovado:" + AGORA + ",ultimo_erro:null,regras:[],respostas:[],posts:[]}")
        ok("não roda há" in pg.inner_text("#igAlerta"), f"[{w}] aviso de rotina parada")
        ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not F else f"❌ {len(F)} falha(s)"))
srv.shutdown()
