#!/usr/bin/env python3
"""Teste de MEUS BACKUPS (01/12/2026 — docs/sql/2026-12-01-backup-automatico.sql).
  1. login.html logado → Minha conta e meus dados → Ver meus backups lista as cópias;
  2. RESTAURAR pede confirmação, chama bw_backup_restaurar, grava o carimbo __restauro e o aparelho fica IGUAL à conta
     (o item lançado depois do backup NÃO volta pela mescla);
  3. OUTRO APARELHO (cópia local velha, carimbo não visto) larga a cópia local ao sincronizar;
  4. aparelho que já viu o carimbo continua mesclando normal (item novo sobe).
Supabase SIMULADO com uma "nuvem" guardada no navegador. Uso (na raiz): python3 docs/testes/teste_backups.py"""
import http.server, os, socketserver, threading, json
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORTA = 8931
URL = f"http://127.0.0.1:{PORTA}/"

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()

FALSO = r"""
(function(){
  function nuvem(){ try { return JSON.parse(localStorage.getItem('__nuvem') || '{}'); } catch(e){ return {}; } }
  function salvar(n){ localStorage.setItem('__nuvem', JSON.stringify(n)); }
  window.__chamadas = [];
  function q(tab){
    var op = 'select', dado = null, filtros = [], o = {};
    o.select = function(){ return o; };
    o.insert = function(d){ op = 'insert'; dado = d; return o; };
    o.update = function(d){ op = 'update'; dado = d; return o; };
    o.upsert = function(d){ op = 'insert'; dado = d; return o; };
    o.delete = function(){ op = 'delete'; return o; };
    o.eq = function(c, v){ filtros.push([c, 'eq', v]); return o; };
    o.is = function(c, v){ filtros.push([c, 'eq', v]); return o; };
    o.in = function(c, v){ filtros.push([c, 'in', v]); return o; };
    ['order','limit','match','neq','gte','lte','range','single','maybeSingle'].forEach(function(k){ o[k] = function(){ return o; }; });
    function casa(l){ return filtros.every(function(f){ return f[1] === 'in' ? f[2].indexOf(l[f[0]]) >= 0 : (l[f[0]] == null ? null : l[f[0]]) === f[2]; }); }
    o.then = function(a, b){
      var n = nuvem(), linhas = n.user_data || [], res = {data: [], error: null};
      if (tab !== 'user_data') return Promise.resolve(res).then(a, b);
      if (op === 'select') res.data = linhas.filter(casa);
      else if (op === 'insert') {
        if (linhas.some(function(l){ return l.chave === dado.chave; })) res = {data: null, error: {code: '23505', message: 'duplicate'}};
        else { linhas.push(dado); res.data = [dado]; }
      } else if (op === 'update') { linhas.forEach(function(l){ if (casa(l)) { Object.assign(l, dado); res.data.push({chave: l.chave}); } }); }
      else if (op === 'delete') linhas = linhas.filter(function(l){ return !casa(l); });
      n.user_data = linhas; salvar(n);
      return Promise.resolve(res).then(a, b);
    };
    return o;
  }
  var usuario = {id: 'u-teste', email: 'teste@exemplo.com', user_metadata: {}};
  var cli = {
    auth: {
      getSession: function(){ return Promise.resolve({data: {session: {user: usuario, access_token: 'x'}}}); },
      getUser: function(){ return Promise.resolve({data: {user: usuario}}); },
      onAuthStateChange: function(){ return {data: {subscription: {unsubscribe: function(){}}}}; },
      updateUser: function(){ return Promise.resolve({data: {user: usuario}, error: null}); },
      refreshSession: function(){ return Promise.resolve({}); }, signOut: function(){ return Promise.resolve({}); },
      exchangeCodeForSession: function(){ return Promise.resolve({}); }
    },
    from: function(t){ return q(t); },
    rpc: function(nome, arg){
      window.__chamadas.push([nome, arg]);
      var n = nuvem(), r = {data: null, error: null};
      if (nome === 'bw_backup_lista') r.data = (n.backups || []).map(function(b){ return {dia: b.dia, tipo: b.tipo, itens: b.dados.length, criado_em: b.dia + 'T06:30:00Z'}; });
      else if (nome === 'bw_backup_restaurar') {
        var b = (n.backups || []).filter(function(x){ return x.dia === arg.p_dia && x.tipo === arg.p_tipo; })[0];
        if (!b) r.error = {code: 'P0001', message: 'SEM_BACKUP'};
        else { n.backups.push({dia: '2026-12-01', tipo: 'antes', dados: n.user_data || []}); n.user_data = JSON.parse(JSON.stringify(b.dados)); salvar(n); r.data = b.dados.length; }
      }
      return Promise.resolve(r);
    },
    storage: {from: function(){ return {list: function(){ return Promise.resolve({data: []}); }, remove: function(){ return Promise.resolve({}); }, createSignedUrl: function(){ return Promise.resolve({data: null}); }}; }},
    channel: function(){ var c = {on: function(){ return c; }, subscribe: function(){ return c; }}; return c; }, removeChannel: function(){}
  };
  Object.defineProperty(window, 'supabase', {configurable: true, get: function(){ return {createClient: function(){ return cli; }}; }, set: function(){}});
})();
"""

A = {"id": "a", "nome": "Cliente A"}; B = {"id": "b", "nome": "Lançado depois do backup"}; C = {"id": "c", "nome": "Novo de verdade"}
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)

def ids_local(pg): return pg.evaluate("(JSON.parse(localStorage.getItem('bw_neg_clientes_v1') || '[]')).map(o => o.id).sort().join(',')")
def ids_nuvem(pg): return pg.evaluate("((JSON.parse(localStorage.getItem('__nuvem')).user_data.filter(l => l.chave === 'neg_clientes')[0] || {dados: []}).dados).map(o => o.id).sort().join(',')")

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n===== {larg} px =====")
        ctx = b.new_context(service_workers="block", viewport={"width": larg, "height": 860})
        ctx.add_init_script(FALSO)
        ctx.route("**/*supabase*js*", lambda r: r.fulfill(status=200, body="", content_type="application/javascript"))
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.on("dialog", lambda d: d.accept())
        pg.goto(URL + "termos.html")
        pg.evaluate("""([A, B]) => {
          localStorage.setItem('__nuvem', JSON.stringify({
            user_data: [{chave: 'neg_clientes', dados: [A, B], atualizado_em: '2026-12-01T10:00:00.000Z'}],
            backups: [{dia: '2026-11-30', tipo: 'diario', dados: [{chave: 'neg_clientes', dados: [A], atualizado_em: '2026-11-30T10:00:00.000Z'}]}]}));
          localStorage.setItem('bwsync_dono_v1', 'u-teste');
          localStorage.setItem('bw_neg_clientes_v1', JSON.stringify([A, B]));
        }""", [A, B])

        print("== 1. lista ==")
        pg.goto(URL + "login.html"); pg.locator("#lBackups").wait_for(state="attached", timeout=8000)
        pg.locator("details summary", has_text="Minha conta").click()
        pg.locator("#lBackups").click()
        lin = pg.locator("#lBackupsLista [data-bk]"); lin.first.wait_for(state="visible", timeout=5000)
        ok(lin.count() == 1, "uma cópia na lista")
        ok("30/11/2026" in pg.locator("#lBackupsLista").inner_text() and "1 itens" in pg.locator("#lBackupsLista").inner_text(), "data e quantidade na linha")
        est = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        ok(est <= 0, f"sem estouro horizontal ({est})")

        print("== 2. restaurar ==")
        lin.first.click()
        pg.wait_for_function("document.querySelector('#lContaMsg').textContent.indexOf('✓ Conta restaurada') === 0", timeout=8000)
        ch = pg.evaluate("window.__chamadas.filter(c => c[0] === 'bw_backup_restaurar')")
        ok(len(ch) == 1 and ch[0][1] == {"p_dia": "2026-11-30", "p_tipo": "diario"}, "chamou bw_backup_restaurar com o dia e o tipo")
        ok(ids_nuvem(pg) == "a", f"conta ficou com a cópia (nuvem: {ids_nuvem(pg)})")
        ok(ids_local(pg) == "a", f"aparelho ficou igual à conta, sem juntar de volta (local: {ids_local(pg)})")
        ok(pg.evaluate("JSON.parse(localStorage.getItem('__nuvem')).user_data.some(l => l.chave === '__restauro' && l.dados.em > 0)"), "carimbo __restauro gravado na conta")
        pg.locator("#lBackupsLista [data-bk]").nth(1).wait_for(state="visible", timeout=5000)
        ok("antes de restaurar" in pg.locator("#lBackupsLista").inner_text(), "a cópia de 'como estava antes' aparece na lista")

        print("== 3. outro aparelho (cópia local velha) ==")
        pg.evaluate("""([A, B]) => { localStorage.removeItem('bwsync_restauro_v1'); localStorage.setItem('bw_neg_clientes_v1', JSON.stringify([A, B])); }""", [A, B])
        pg.goto(URL + "termos.html"); pg.goto(URL + "login.html"); pg.locator("#lBackups").wait_for(state="attached", timeout=8000)
        pg.evaluate("window.BWSync.sincronizar()"); pg.wait_for_timeout(600)
        ok(ids_local(pg) == "a" and ids_nuvem(pg) == "a", f"larga a cópia velha e segue a conta (local {ids_local(pg)} · nuvem {ids_nuvem(pg)})")

        print("== 4. depois disso a mescla continua normal ==")
        pg.evaluate("""([A, C]) => { window.BWSync.antesDeSalvar('neg_clientes', 1, [A, C]); localStorage.setItem('bw_neg_clientes_v1', JSON.stringify([A, C])); }""", [A, C])
        pg.evaluate("window.BWSync.sincronizar()"); pg.wait_for_timeout(900)
        ok(ids_local(pg) == "a,c" and ids_nuvem(pg) == "a,c", f"item novo sobe para a conta (local {ids_local(pg)} · nuvem {ids_nuvem(pg)})")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0][:120] if erros else ""))
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s):\n  - " + "\n  - ".join(falhas)))
raise SystemExit(1 if falhas else 0)
