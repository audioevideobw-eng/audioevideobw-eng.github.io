#!/usr/bin/env python3
"""Teste do ACEITE DOS TERMOS + MAIORIDADE (01/12/2026 — LGPD art. 8º e ECA Digital).
  1. conta logada SEM aceite → janela "Antes de continuar" trava a página; ACEITAR só liga com as 2 caixas; grava aceite.v na conta;
  2. conta logada COM aceite da versão atual → nada aparece;
  3. aceite de versão ANTIGA → pede de novo;
  4. páginas de leitura (termos/privacidade) não são travadas;
  5. login.html → CRIAR CONTA tem as 2 caixas e recusa criar sem marcar; marcado, o signUp leva o aceite;
  6. SAIR DA CONTA desloga.
Supabase SIMULADO (nada vai para a conta real). Uso (na raiz): python3 docs/testes/teste_aceite.py"""
import http.server, os, socketserver, threading, json
from playwright.sync_api import sync_playwright
os.environ["BW_TESTE_ACEITE"] = "1"
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORTA = 8897
URL = f"http://127.0.0.1:{PORTA}/"

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()

FALSO = r"""
(function(){
  var cfg = JSON.parse(sessionStorage.getItem('__teste') || '{}');
  window.__chamadas = [];
  function q(){ var o = {}; var r = Promise.resolve({data: [], error: null});
    ['select','eq','in','order','limit','upsert','insert','update','delete','match','neq','gte','lte','range','is','single','maybeSingle']
      .forEach(function(k){ o[k] = function(){ return o; }; });
    o.then = function(a,b){ return r.then(a,b); }; return o; }
  var usuario = cfg.logado ? {id: 'u-teste', email: 'teste@exemplo.com', user_metadata: cfg.meta || {}} : null;
  var cli = {
    auth: {
      getSession: function(){ return Promise.resolve({data: {session: usuario ? {user: usuario, access_token: 'x'} : null}}); },
      getUser: function(){ return Promise.resolve({data: {user: usuario}}); },
      onAuthStateChange: function(){ return {data: {subscription: {unsubscribe: function(){}}}}; },
      updateUser: function(a){ window.__chamadas.push(['updateUser', a]); usuario.user_metadata = Object.assign({}, usuario.user_metadata, a.data);
        cfg.meta = usuario.user_metadata; sessionStorage.setItem('__teste', JSON.stringify(cfg)); return Promise.resolve({data: {user: usuario}, error: null}); },
      refreshSession: function(){ return Promise.resolve({}); },
      signOut: function(){ window.__chamadas.push(['signOut']); usuario = null; cfg.logado = false; sessionStorage.setItem('__teste', JSON.stringify(cfg)); return Promise.resolve({}); },
      signUp: function(a){ window.__chamadas.push(['signUp', a]); return Promise.resolve({data: {user: {id: 'n'}}, error: null}); },
      signInWithPassword: function(){ return Promise.resolve({data: {user: usuario}, error: null}); },
      signInWithOAuth: function(){ return Promise.resolve({error: null}); },
      exchangeCodeForSession: function(){ return Promise.resolve({}); }
    },
    from: function(){ return q(); }, rpc: function(){ return q(); },
    storage: {from: function(){ return {list: function(){ return Promise.resolve({data: []}); }, remove: function(){ return Promise.resolve({}); }}; }},
    channel: function(){ var c = {on: function(){ return c; }, subscribe: function(){ return c; }}; return c; }, removeChannel: function(){}
  };
  Object.defineProperty(window, 'supabase', {configurable: true, get: function(){ return {createClient: function(){ return cli; }}; }, set: function(){}});
})();
"""

falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)

def preparar(pg, cfg):
    pg.goto(URL + "termos.html"); pg.evaluate("c => sessionStorage.setItem('__teste', JSON.stringify(c))", cfg)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n===== {larg} px =====")
        ctx = b.new_context(service_workers="block", viewport={"width": larg, "height": 860})
        ctx.add_init_script(FALSO)
        ctx.route("**/*supabase*js*", lambda r: r.fulfill(status=200, body="", content_type="application/javascript"))
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))

        print("== 1. logado sem aceite → janela trava ==")
        preparar(pg, {"logado": True, "meta": {}})
        pg.goto(URL + "lancamentos.html")
        j = pg.locator("#bwAceite"); j.wait_for(state="visible", timeout=8000)
        ok(j.is_visible(), "janela 'Antes de continuar' aparece")
        ok(pg.locator("#bwAcOk").is_disabled(), "ACEITAR desligado sem marcar")
        pg.locator("#bwAc18").check()
        ok(pg.locator("#bwAcOk").is_disabled(), "ACEITAR desligado só com a maioridade")
        pg.locator("#bwAcT2").check()
        ok(pg.locator("#bwAcOk").is_enabled(), "ACEITAR ligado com as 2 caixas")
        caixa = pg.locator("#bwAceite .ac").bounding_box()
        ok(caixa and caixa["x"] >= 0 and caixa["x"] + caixa["width"] <= larg + 1, "janela cabe na largura")
        pg.locator("#bwAcOk").click(); pg.wait_for_timeout(400)
        ok(pg.locator("#bwAceite").count() == 0, "janela some depois de aceitar")
        ch = pg.evaluate("window.__chamadas.filter(c => c[0] === 'updateUser')")
        ac = ch and ch[0][1]["data"]["aceite"]
        ok(bool(ac) and ac["v"] == "2026-12-01" and ac["maior18"] and ac["termos"] and ac["em"], "aceite gravado na conta (versão, data, maioridade)")

        print("== 2. com aceite atual → nada ==")
        pg.goto(URL + "index.html"); pg.wait_for_timeout(1200)
        ok(pg.locator("#bwAceite").count() == 0, "não pede de novo")

        print("== 3. aceite de versão antiga → pede de novo ==")
        preparar(pg, {"logado": True, "meta": {"aceite": {"v": "2026-01-01", "maior18": True, "termos": True}}})
        pg.goto(URL + "index.html")
        ok(pg.locator("#bwAceite").wait_for(state="visible", timeout=8000) is None, "versão antiga → janela de novo")

        print("== 4. páginas de leitura livres ==")
        for n in ("termos.html", "privacidade.html", "politica.html"):
            pg.goto(URL + n); pg.wait_for_timeout(900)
            ok(pg.locator("#bwAceite").count() == 0, f"{n} não trava")

        print("== 6. SAIR DA CONTA ==")
        pg.goto(URL + "index.html"); pg.locator("#bwAceite").wait_for(state="visible", timeout=8000)
        pg.locator("#bwAcSair").click(); pg.wait_for_url("**/login.html*", timeout=6000)
        ok("login.html" in pg.url, "sair leva ao login")

        print("== 5. criar conta exige as caixas ==")
        preparar(pg, {"logado": False})
        pg.goto(URL + "login.html"); pg.wait_for_timeout(800)
        pg.evaluate("window.__lModo('cadastrar')"); pg.wait_for_timeout(200)
        ok(pg.locator("#lMaior").is_visible() and pg.locator("#lTermos").is_visible(), "cadastro mostra as 2 caixas")
        pg.fill("#lNome", "Teste"); pg.fill("#lEmail", "novo@exemplo.com"); pg.fill("#lSenha", "segredo1")
        pg.locator("#lGo").click(); pg.wait_for_timeout(400)
        ok("18 anos" in pg.locator("#lMsg").inner_text(), "sem marcar → recusa com o motivo")
        ok(pg.evaluate("window.__chamadas.filter(c => c[0] === 'signUp').length") == 0, "sem marcar → não cria a conta")
        pg.locator("#lMaior").check(); pg.locator("#lTermos").check()
        pg.locator("#lGo").click(); pg.wait_for_timeout(600)
        su = pg.evaluate("window.__chamadas.filter(c => c[0] === 'signUp')")
        ok(len(su) == 1 and su[0][1]["options"]["data"]["aceite"]["maior18"], "marcado → cria e leva o aceite")
        sw = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        ok(sw <= 0, f"login sem estouro lateral ({sw})")
        pg.evaluate("window.__lModo('entrar')"); pg.wait_for_timeout(200)
        ok(pg.locator(".l-aviso18").is_visible(), "tela de entrar avisa maioridade e termos")
        ok(not erros, "sem erro de JavaScript " + "; ".join(erros[:3]))
        ctx.close()
    b.close()

srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falhas"))
raise SystemExit(1 if falhas else 0)
