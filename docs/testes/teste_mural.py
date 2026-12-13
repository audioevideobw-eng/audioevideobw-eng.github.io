#!/usr/bin/env python3
"""MURAL DAS CONEXÕES (13/12): duas contas SIMULADAS (A e B) ligadas por conexão REDES + uma terceira (C) sem conexão.
Confere: convite do tipo REDES; A avisa um post → B vê no mural e no sino, C não vê; link que não é de rede social é recusado;
PRO: sugestão de comentário (IA simulada) e COPIAR E ABRIR (o link é o do post, com noopener; nada é publicado pelo app);
FREE: sem sugestão, com o caminho do PRO; pular / voltar; perfis (meus, acompanho, recomendados, tirar recomendado);
texto malicioso não executa; 0 estouro; 1280/390. Uso: python3 docs/testes/teste_mural.py"""
import http.server, json, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8967
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
STUB = r"""(function(){
var db = JSON.parse(localStorage.getItem('__db') || 'null') || {cx: [], mu: []}; var grava = function(){ localStorage.setItem('__db', JSON.stringify(db)); };
var uid = localStorage.getItem('__uid') || '', plano = localStorage.getItem('__plano') || 'free', n = 0;
var RE = /^https:\/\/([a-z0-9-]+\.)?(instagram\.com|youtube\.com|youtu\.be|tiktok\.com|facebook\.com|fb\.watch)\/[^\s<>"]*$/;
function id(){ n++; return 'id' + Date.now().toString(36) + n; }
function ligado(a, b){ return db.cx.some(function(c){ return c.status === 'ativa' && ((c.dono === a && c.convidado === b) || (c.dono === b && c.convidado === a)); }); }
function Q(t){ var q = {_op: 'select', _f: [], select(){ return q; }, order(){ return q; }, limit(){ return q; }, eq(c, v){ q._f.push([c, v]); return q; }, insert(r){ q._op = 'insert'; q._r = r; return q; }, update(r){ q._op = 'update'; q._r = r; return q; }, delete(){ q._op = 'delete'; return q; }, upsert(){ q._op = 'nada'; return q; }, in(){ return q; }, gte(){ return q; }, maybeSingle(){ return q; }, single(){ return q; },
  then(ok, er){ var res = {data: [], error: null}, casa = function(x){ return q._f.every(function(f){ return String(x[f[0]]) === String(f[1]); }); };
    if (t === 'bw_conexoes' && uid) {
      if (q._op === 'select') res.data = db.cx.filter(function(c){ return c.dono === uid || c.convidado === uid; }).filter(casa);
      else if (q._op === 'insert') { var nv = Object.assign({id: id(), dono: uid, convidado: null, status: 'pendente', email_dono: uid + '@exemplo.com', criado: new Date().toISOString()}, q._r); if (['equipe','parceiro','cliente','social'].indexOf(nv.tipo) < 0) res.error = {message: 'violates check constraint'}; else { db.cx.push(nv); res.data = [nv]; } }
      else if (q._op === 'delete') db.cx = db.cx.filter(function(c){ return !(casa(c) && (c.dono === uid || c.convidado === uid)); });
    } else if (t === 'bw_mural' && uid) {
      if (q._op === 'select') res.data = db.mu.filter(function(m){ return m.autor === uid || ligado(uid, m.autor); }).filter(casa).sort(function(a, b){ return a.criado < b.criado ? 1 : -1; });
      else if (q._op === 'insert') { var r = q._r;
        if (Object.keys(r).some(function(k){ return ['tipo','rede','link','legenda'].indexOf(k) < 0; })) res.error = {message: 'permission denied for column'};
        else if (!RE.test(r.link) || r.link.length > 300 || (r.legenda || '').length > 600) res.error = {message: 'new row violates check constraint'};
        else if (r.tipo === 'perfil' && db.mu.filter(function(m){ return m.autor === uid && m.tipo === 'perfil'; }).length >= 8) res.error = {message: 'LIMITE_PERFIS'};
        else { db.mu.push(Object.assign({id: id(), autor: uid, criado: new Date().toISOString()}, r)); window.__ins = (window.__ins || 0) + 1; } }
      else if (q._op === 'update') res.error = {message: 'permission denied for table bw_mural'};
      else if (q._op === 'delete') db.mu = db.mu.filter(function(m){ return !(casa(m) && m.autor === uid); });
    }
    grava(); return Promise.resolve(res).then(ok, er); } }; return q; }
async function rpc(nome, a){
  if (nome === 'bw_plano_meu') return {data: uid ? {plano: plano, ate: null, hoje: 0, presente: 'nao'} : null, error: null};
  if (nome === 'bw_conexao_ver') { var c = db.cx.filter(function(x){ return x.token === a.p_token; })[0]; return {data: c && uid ? {nome_dono: c.nome_dono, email_dono: c.email_dono, tipo: c.tipo, status: c.status, nome_convidado: c.nome_convidado, meu: c.dono === uid, vencido: false} : null, error: null}; }
  if (nome === 'bw_conexao_aceitar') { var c2 = db.cx.filter(function(x){ return x.token === a.p_token; })[0]; if (!c2 || c2.dono === uid) return {data: null, error: {message: 'CONVITE_INVALIDO'}}; c2.convidado = uid; c2.status = 'ativa'; c2.aceito_em = new Date().toISOString(); grava(); return {data: c2.id, error: null}; }
  return {data: null, error: null}; }
window.supabase = {createClient: function(){ return {
  auth: {getSession: async function(){ return {data: {session: uid ? {access_token: 'tok', user: {id: uid, email: uid + '@exemplo.com', user_metadata: {aceite: {v: 99}}}} : null}}; }, getUser: async function(){ return {data: {user: uid ? {id: uid, email: uid + '@exemplo.com', user_metadata: {}} : null}}; }, onAuthStateChange: function(){ return {data: {subscription: {unsubscribe: function(){}}}}; }, updateUser: async function(){ return {data: {}, error: null}; }, signOut: async function(){}},
  from: function(t){ return Q(t); }, rpc: rpc, channel: function(){ var ch = {on: function(){ return ch; }, subscribe: function(){ return ch; }, send: function(){}, unsubscribe: function(){}}; return ch; }, removeChannel: function(){},
  functions: {invoke: async function(){ return {data: null, error: {message: 'x'}}; }},
  storage: {from: function(){ return {upload: async function(){ return {data: null, error: {message: 'x'}}; }, list: async function(){ return {data: []}; }, createSignedUrl: async function(){ return {data: null}; }}; }}}; }}; })();"""
IA = []
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "functions/v1/bw-ia" in u:
        corpo = json.loads(r.request.post_data or "{}"); IA.append(corpo); posts = json.loads(corpo.get("pedido", "[]"))
        return r.fulfill(status=200, content_type="application/json", body=json.dumps({"texto": json.dumps({"c": [{"n": p["n"], "t": "**Que telão lindo, parabéns pelo evento!** 👏"} for p in posts]}), "modelo": "simulado"}))
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
XSS = 'Telão de LED 10x5 no evento <img src=x onerror="window.__xss=1"> ficou top'
POST = "https://www.instagram.com/p/ABC123xyz/"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500, permissions=["clipboard-read", "clipboard-write"]); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "termos.html"); pg.evaluate("()=>localStorage.clear()"); IA.clear()
        def entrar(uid, plano="free"):
            pg.goto(BASE + "termos.html")
            pg.evaluate("""([uid, plano]) => { var db = localStorage.getItem('__db'); localStorage.clear(); if (db) localStorage.setItem('__db', db); localStorage.setItem('__uid', uid); localStorage.setItem('__plano', plano); }""", [uid, plano])
        def mural(espera=2600):
            pg.goto(BASE + "conexoes.html#mural"); pg.wait_for_timeout(espera)
        corpo = lambda: pg.inner_text("#cxCorpo").lower()
        db = lambda: json.loads(pg.evaluate("()=>localStorage.getItem('__db')") or '{"cx":[],"mu":[]}')

        # A convida B como REDES
        entrar("ua"); pg.goto(BASE + "conexoes.html"); pg.wait_for_timeout(2200)
        pg.click("#cxConvidar"); pg.click('[data-ftipo="social"]'); ok("só para as redes sociais" in pg.inner_text("#cxForm").lower(), "CONVIDAR tem o tipo REDES e explica que não leva evento nem valor")
        pg.fill("#cxNome", "Ana Amiga"); pg.fill("#cxMeu", "Marcos Teste"); pg.click('[data-cx="gerar"]'); pg.wait_for_timeout(600)
        cx = db()["cx"]; ok(len(cx) == 1 and cx[0]["tipo"] == "social", "convite gravado com o tipo social")
        tok = cx[0]["token"]
        entrar("ub", "pro"); pg.goto(BASE + "conexoes.html?c=" + tok); pg.wait_for_timeout(2400)
        ok("redes" in pg.inner_text("#cxConvite").lower(), "B vê o convite como REDES"); pg.click('[data-cx="aceitar"]'); pg.wait_for_timeout(900)
        ok(db()["cx"][0]["status"] == "ativa", "B aceitou")

        # A avisa um post (link ruim recusado antes)
        entrar("ua"); mural(); ok("mural das conexões" in corpo(), "aba MURAL abre")
        pg.click('[data-mu="form"]'); pg.fill("#muLink", "https://site-qualquer.com/x"); pg.click('[data-mu="avisar"]'); pg.wait_for_timeout(300)
        ok("cole o link do post" in corpo() and len(db()["mu"]) == 0, "link que não é de rede social é recusado")
        pg.click('[data-mu="form"]') if not pg.is_visible("#muLink") else None
        pg.fill("#muLink", POST); pg.fill("#muLeg", XSS); pg.click('[data-mu="avisar"]'); pg.wait_for_timeout(900)
        ok(len(db()["mu"]) == 1 and db()["mu"][0]["rede"] == "instagram", "aviso gravado (rede achada pelo link)")
        ok("meus avisos" in corpo(), "A vê o aviso em MEUS AVISOS")
        pg.fill("#muMeuPerfil", "instagram.com/marcosteste"); pg.click('[data-mu="meuPerfil"]'); pg.wait_for_timeout(800)
        ok(len([m for m in db()["mu"] if m["tipo"] == "perfil"]) == 1, "A cadastrou o próprio perfil")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na largura (quem avisa)")

        # C (sem conexão) não vê nada
        entrar("uc"); mural(); ok("nenhum post esperando" in corpo(), "conta sem conexão não vê o post")

        # B (PRO): vê, pede sugestão, copia e abre
        entrar("ub", "pro"); mural(3000)
        ok("para apoiar · 1" in corpo() and "marcos teste" in corpo(), "B vê o post de A com o nome da conexão")
        ok(not pg.evaluate("window.__xss"), "texto malicioso da legenda não executa")
        ok(pg.locator(".cx-abas [data-aba='mural'] i").inner_text() == "1", "aba MURAL mostra 1 post esperando")
        pg.click('[data-mu="sugerir"]'); pg.wait_for_timeout(900)
        t = pg.input_value("[data-mu-txt]"); ok("telão lindo" in t and "**" not in t, "PRO: sugestão escrita pelo assistente, sem marcação")
        ok(len(IA) == 1 and "Marcos" not in json.dumps(IA[0], ensure_ascii=False) and "ua@" not in json.dumps(IA[0]), "IA: uma chamada, sem o nome nem o e-mail de ninguém")
        a = pg.locator("[data-mu-ir]"); ok(a.get_attribute("href") == POST and "noopener" in (a.get_attribute("rel") or "") and a.get_attribute("target") == "_blank", "COPIAR E ABRIR leva ao post de verdade, em outra aba, com noopener")
        ok("copiar e abrir no instagram" in a.inner_text().lower(), "botão diz COPIAR E ABRIR NO INSTAGRAM")
        pg.evaluate("()=>{ window.__ins0 = window.__ins || 0; document.querySelector('[data-mu-ir]').addEventListener('click', function(e){ e.preventDefault(); }); }")
        a.click(); pg.wait_for_timeout(1100)
        ok("telão lindo" in pg.evaluate("navigator.clipboard.readText()"), "o comentário foi copiado")
        ok("nenhum post esperando" in corpo() and "já vistos · 1" in corpo(), "depois de abrir, o post sai da fila (já vistos)")
        ok(pg.evaluate("(window.__ins || 0) === window.__ins0") and len(db()["mu"]) == 2, "o app não gravou nem publicou nada ao apoiar")
        pg.click('[data-mu="verFeitos"]'); pg.click("[data-mu-volta]"); pg.wait_for_timeout(200); ok("para apoiar · 1" in corpo(), "↺ VOLTAR devolve o post para a fila")
        pg.click("[data-mu-pula]"); pg.wait_for_timeout(200); ok("nenhum post esperando" in corpo(), "PULAR tira da fila")
        # perfis
        ok("recomendados" in corpo() and "bw hub pro" in corpo() and "sua conexão" in corpo(), "RECOMENDADOS: perfis da plataforma e o da conexão")
        pg.click('[data-mu-fora="of-ig"]'); pg.wait_for_timeout(200); ok("bw hub pro" not in corpo(), "✕ tira um recomendado (a pessoa pode não querer)")
        pg.fill("#muAcNome", "Ana fotografia"); pg.fill("#muAcLink", "https://www.tiktok.com/@anafoto"); pg.click('[data-mu="acompanhar"]'); pg.wait_for_timeout(300)
        pf = json.loads(pg.evaluate("localStorage.getItem('bw_mkt_perfis_v1')") or "[]"); pf = pf.get("value", pf) if isinstance(pf, dict) else pf
        ok(len(pf) == 1 and pf[0]["rede"] == "tiktok" and "ana fotografia" in corpo(), "perfil de fora adicionado em QUE EU ACOMPANHO (fica na conta)")
        pg.click('[data-mu-tom="serio"]'); pg.wait_for_timeout(200); ok(json.loads(pg.evaluate("localStorage.getItem('ui_mural_jeito')"))["tom"] == "serio", "MEU JEITO guarda o tom")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na largura (quem apoia)")
        # sino
        pg.evaluate("localStorage.removeItem('ui_mural_feitos')"); pg.goto(BASE + "config.html"); pg.wait_for_timeout(4800)
        ok(pg.evaluate("window.BWMural && BWMural.novos()") == 1, "em outra página o mural é lido e conta 1 post")
        # FREE
        entrar("ub", "free"); pg.evaluate("localStorage.removeItem('ui_mural_sug')"); mural(3000)
        ok(not pg.is_visible('[data-mu="sugerir"]') and "no pro o assistente escreve" in corpo(), "FREE: sem sugestão, com o caminho do PRO")
        ok("abrir no instagram" in pg.locator("[data-mu-ir]").inner_text().lower(), "FREE: abre o post e comenta por conta própria")
        ok(not erros, f"0 erros de JavaScript ({erros[:2]})")
        ctx.close()
    b.close()
print("\nTUDO CERTO" if not falhas else f"\nFALHAS: {len(falhas)} {falhas}")
