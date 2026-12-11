#!/usr/bin/env python3
"""CONEXÕES (10/12): duas contas SIMULADAS (A escala, B é da equipe) com um Supabase de mentira que imita as regras do banco
(RLS por dono/convidado, colunas travadas, funções de aceitar e responder). Confere: convite → aceitar → o cartão do evento chega SÓ com
nome/datas/local (nunca valor nem cliente) → B confirma → A vê a resposta → mudar a data zera a presença → tirar da equipe apaga o cartão →
desconectar limpa tudo; nada da conta de B muda (foto das chaves); texto malicioso não executa; agenda de B ganha a camada; 1280/390.
Uso: python3 docs/testes/teste_conexoes.py"""
import datetime, http.server, json, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8961
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
STUB = r"""(function(){
var db = JSON.parse(localStorage.getItem('__db') || 'null') || {cx: [], cp: []}; var grava = function(){ localStorage.setItem('__db', JSON.stringify(db)); };
var uid = localStorage.getItem('__uid') || '', inativo = localStorage.getItem('__inativo') === '1', n = 0;
function id(){ n++; return '00000000-0000-4000-8000-' + String(Date.now() % 1e6).padStart(6, '0') + String(n).padStart(6, '0'); }
function cxDe(i){ return db.cx.filter(function(c){ return c.id === i; })[0]; }
function vejoCp(s){ var c = cxDe(s.conexao); return s.dono === uid || (c && c.convidado === uid && c.status === 'ativa'); }
function Q(t){ var q = {_op: 'select', _f: [], select(){ return q; }, order(){ return q; }, limit(){ return q; }, neq(){ return q; }, in(){ return q; }, is(){ return q; }, gte(){ return q; }, lte(){ return q; }, gt(){ return q; }, lt(){ return q; }, not(){ return q; }, or(){ return q; }, range(){ return q; }, single(){ return q; }, maybeSingle(){ return q; }, upsert(){ q._op = 'nada'; return q; },
  eq(c, v){ q._f.push([c, v]); return q; }, insert(r){ q._op = 'insert'; q._r = r; return q; }, update(r){ q._op = 'update'; q._r = r; return q; }, delete(){ q._op = 'delete'; return q; },
  then(ok, er){ var res = {data: [], error: null}, casa = function(x){ return q._f.every(function(f){ return String(x[f[0]]) === String(f[1]); }); };
    if (t === 'bw_conexoes' || t === 'bw_compartilhados') {
      if (inativo) res = {data: null, error: {message: 'relation "public.' + t + '" does not exist', code: '42P01'}};
      else if (!uid) res = {data: [], error: null};
      else if (t === 'bw_conexoes') {
        if (q._op === 'select') res.data = db.cx.filter(function(c){ return c.dono === uid || c.convidado === uid; }).filter(casa);
        else if (q._op === 'insert') { var r = q._r; if ('dono' in r || 'convidado' in r || 'status' in r) res.error = {message: 'permission denied for column'}; else { var nv = Object.assign({id: id(), dono: uid, convidado: null, status: 'pendente', email_dono: uid + '@exemplo.com', email_convidado: '', criado: new Date().toISOString(), aceito_em: null}, r); db.cx.push(nv); res.data = [nv]; } }
        else if (q._op === 'update') { if (Object.keys(q._r).some(function(k){ return ['nome_dono','nome_convidado','colab_id','mostra_valor'].indexOf(k) < 0; })) res.error = {message: 'permission denied for column'}; else db.cx.filter(casa).filter(function(c){ return c.dono === uid; }).forEach(function(c){ Object.assign(c, q._r); }); }
        else if (q._op === 'delete') { var sai = db.cx.filter(casa).filter(function(c){ return c.dono === uid || c.convidado === uid; }); sai.forEach(function(c){ db.cx.splice(db.cx.indexOf(c), 1); db.cp = db.cp.filter(function(s){ return s.conexao !== c.id; }); }); }
      } else {
        if (q._op === 'select') res.data = db.cp.filter(vejoCp).filter(casa);
        else if (q._op === 'insert') { var rs = Array.isArray(q._r) ? q._r : [q._r]; rs.forEach(function(r){ var c = cxDe(r.conexao);
            if (Object.keys(r).some(function(k){ return ['conexao','tipo','ref','dados'].indexOf(k) < 0; })) res.error = {message: 'permission denied for column'};
            else if (!c || c.dono !== uid || c.status !== 'ativa') res.error = {message: 'new row violates row-level security policy'};
            else db.cp.push(Object.assign({id: id(), dono: uid, resposta: '', respondido_em: null, atualizado: new Date().toISOString()}, r)); }); }
        else if (q._op === 'update') { if (Object.keys(q._r).some(function(k){ return k !== 'dados'; })) res.error = {message: 'permission denied for column'}; else db.cp.filter(casa).filter(function(s){ return s.dono === uid; }).forEach(function(s){ var a = s.dados || {}, b = q._r.dados || {}; if ((a.data || '') !== (b.data || '') || (a.dataFim || '') !== (b.dataFim || '')) s.resposta = ''; s.dados = b; s.atualizado = new Date().toISOString(); }); }
        else if (q._op === 'delete') db.cp = db.cp.filter(function(s){ return !(casa(s) && s.dono === uid); });
      }
      grava();
    }
    return Promise.resolve(res).then(ok, er); } }; return q; }
async function rpc(nome, a){
  if (inativo && /bw_conex|bw_compart/.test(nome)) return {data: null, error: {message: 'Could not find the function in the schema cache', code: 'PGRST202'}};
  if (nome === 'bw_conexao_ver') { var c = db.cx.filter(function(x){ return x.token === a.p_token; })[0]; return {data: c && uid ? {nome_dono: c.nome_dono, email_dono: c.email_dono, tipo: c.tipo, status: c.status, nome_convidado: c.nome_convidado, meu: c.dono === uid, vencido: false} : null, error: null}; }
  if (nome === 'bw_conexao_aceitar') { var c2 = db.cx.filter(function(x){ return x.token === a.p_token; })[0];
    if (!uid) return {data: null, error: {message: 'SEM_LOGIN'}}; if (!c2) return {data: null, error: {message: 'CONVITE_INVALIDO'}}; if (c2.dono === uid) return {data: null, error: {message: 'PROPRIO_CONVITE'}}; if (c2.status !== 'pendente') return {data: null, error: {message: 'CONVITE_USADO'}};
    c2.convidado = uid; c2.status = 'ativa'; c2.aceito_em = new Date().toISOString(); c2.email_convidado = uid + '@exemplo.com'; grava(); return {data: c2.id, error: null}; }
  if (nome === 'bw_compartilhado_responder') { var s = db.cp.filter(function(x){ return x.id === a.p_id; })[0], c3 = s && cxDe(s.conexao); if (!s || !c3 || c3.convidado !== uid) return {data: false, error: null}; s.resposta = a.p_resposta; grava(); return {data: true, error: null}; }
  return {data: null, error: null}; }
window.supabase = {createClient: function(){ return {
  auth: {getSession: async function(){ return {data: {session: uid ? {access_token: 'tok', user: {id: uid, email: uid + '@exemplo.com', user_metadata: {}}} : null}}; }, getUser: async function(){ return {data: {user: uid ? {id: uid, email: uid + '@exemplo.com', user_metadata: {}} : null}}; }, onAuthStateChange: function(){ return {data: {subscription: {unsubscribe: function(){}}}}; }, updateUser: async function(){ return {data: {}, error: null}; }},
  from: function(t){ return Q(t); }, rpc: rpc, channel: function(){ var ch = {on: function(){ return ch; }, subscribe: function(){ return ch; }, send: function(){}, unsubscribe: function(){}}; return ch; }, removeChannel: function(){},
  storage: {from: function(){ return {upload: async function(){ return {data: null, error: {message: 'x'}}; }, list: async function(){ return {data: []}; }, createSignedUrl: async function(){ return {data: null}; }}; }}}; }}; })();"""
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
D = lambda n: (datetime.date.today() + datetime.timedelta(days=n)).isoformat()
XSS = '<img src=x onerror="window.__xss=1">Feira'
DADOS_A = {"neg_equipe_colaboradores": [{"id": "c1", "nome": "Anderson Teste"}, {"id": "c2", "nome": "Bruna Teste"}],
           "neg_equipe_equipes": [{"id": "q1", "nome": "Equipe 1", "membros": ["c1"]}, {"id": "q2", "nome": "Equipe 2", "membros": ["c2"]}],
           "neg_prop_config": [{"id": "empresa", "valor": {"fantasia": "Produtora Exemplo"}}],
           "neg_eventos": [{"id": "e1", "nome": "Convenção Alfa", "cliente": "Cliente Secreto SA", "data": D(5), "dataFim": D(6), "local": "Expominas", "montagem": D(4), "equipeId": "q1", "contratado": "98765", "recebido": "4321", "status": "Confirmado", "gastos": [{"id": "g1", "desc": "Custo oculto", "valor": 777}]},
                           {"id": "e2", "nome": "Evento da outra equipe", "data": D(8), "equipeId": "q2", "contratado": "5555"},
                           {"id": "e3", "nome": "Evento cancelado", "data": D(9), "equipeId": "q1", "status": "Cancelado"},
                           {"id": "e4", "nome": XSS, "data": D(12), "local": "<b>Local</b>", "equipeId": "q1", "contratado": "100"},
                           {"id": "e5", "nome": "Feira antiga", "data": D(-200), "local": "Serraria", "equipeId": "q1", "contratado": "31313"},
                           {"id": "e6", "nome": "Show do ano passado", "cliente": "Cliente Secreto SA", "data": D(-90), "equipeId": "q2", "contratado": "42424"}],
           "neg_clientes": [{"id": "k1", "nome": "Cliente Secreto SA"}],
           "neg_equipe_pagamentos": [{"id": "p1", "colabId": "c1", "colab": "Anderson Teste", "eventoId": "e1", "evento": "Convenção Alfa", "valor": "1.500,00", "data": D(5), "pago": False, "obs": "obs interna"},
                                     {"id": "p2", "colab": "anderson teste", "eventoId": "e6", "evento": "Show do ano passado", "valor": 800, "data": D(-90), "pago": True},
                                     {"id": "p3", "colabId": "c2", "colab": "Bruna Teste", "eventoId": "e2", "valor": "999", "data": D(8), "pago": False}]}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "termos.html"); pg.evaluate("()=>localStorage.clear()")
        def entrar(uid, dados=None, inativo=False):
            pg.goto(BASE + "termos.html")
            pg.evaluate("""([uid, dados, inativo]) => { var db = localStorage.getItem('__db'); localStorage.clear(); if (db) localStorage.setItem('__db', db);
              localStorage.setItem('__uid', uid); if (inativo) localStorage.setItem('__inativo', '1');
              Object.keys(dados || {}).forEach(k => localStorage.setItem('bw_' + k + '_v1', JSON.stringify(dados[k]))); }""", [uid, dados, inativo])
        def abrir(pagina="conexoes.html", espera=2200):
            pg.goto(BASE + pagina); pg.wait_for_timeout(espera)
        db = lambda: json.loads(pg.evaluate("()=>localStorage.getItem('__db')") or '{"cx":[],"cp":[]}')
        corpo = lambda: pg.inner_text("#cxCorpo").lower()

        # sem login e banco ainda não ativado
        entrar(""); abrir(); ok("entre na sua conta" in corpo(), "sem login: pede para entrar")
        entrar("ua", DADOS_A, inativo=True); abrir(); ok("sendo ativadas" in corpo(), "banco ainda sem as tabelas: avisa que está sendo ativado (não quebra)")

        # A convida
        entrar("ua", DADOS_A); abrir()
        ok("ainda não tem conexões" in corpo() or "ninguém conectou" in corpo(), "A começa sem conexões")
        pg.click("#cxConvidar"); pg.wait_for_timeout(200)
        ok(pg.input_value("#cxMeu") == "Produtora Exemplo", "o nome da empresa já vem preenchido")
        pg.select_option("#cxColab", "c1"); pg.click("[data-cx=gerar]"); pg.wait_for_timeout(1500)
        link = pg.inner_text("#cxLink").strip()
        d = db(); ok(len(d["cx"]) == 1 and d["cx"][0]["status"] == "pendente" and d["cx"][0]["colab_id"] == "c1" and "conexoes.html?c=" + d["cx"][0]["token"] in link, "convite criado no servidor e o link aparece")
        ok("convite enviado" in corpo(), "MINHAS CONEXÕES mostra o convite pendente")
        ok(len(d["cp"]) == 0, "antes de aceitar nada é compartilhado")
        tok = d["cx"][0]["token"]
        abrir("conexoes.html?c=" + tok); ok("este convite é seu" in pg.inner_text("#cxConvite").lower(), "quem convidou não consegue aceitar o próprio convite")

        # B abre o link sem login, depois logado
        entrar(""); abrir("conexoes.html?c=" + tok); ok("entrar na minha conta" in pg.inner_text("#cxConvite").lower(), "convite sem login: manda entrar (e volta para o convite)")
        entrar("ub"); foto_b = pg.evaluate("()=>JSON.stringify(Object.keys(localStorage).filter(k=>/^bw_(neg|casa|mkt|inv|agenda)/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]))")
        abrir("conexoes.html?c=" + tok); t = pg.inner_text("#cxConvite")
        ok("Produtora Exemplo" in t and "ua@exemplo.com" in t and "EQUIPE" in t, "B vê quem convidou (nome e e-mail) e o tipo")
        pg.click("[data-cx=aceitar]"); pg.wait_for_timeout(1800)
        d = db(); ok(d["cx"][0]["status"] == "ativa" and d["cx"][0]["convidado"] == "ub", "B aceitou: conexão ativa")
        ok("c=" not in pg.url, "o token sai do endereço depois de aceitar")
        abrir("conexoes.html?c=" + tok); ok("já foi usado" in pg.inner_text("#cxConvite").lower() or "conectados" in pg.inner_text("#cxConvite").lower(), "o mesmo link não serve de novo")

        # A publica (sozinho, ao abrir)
        entrar("ua", DADOS_A); abrir(espera=3000)
        d = db(); refs = sorted(s["ref"] for s in d["cp"] if s["tipo"] == "evento")
        ok(refs == ["e1", "e4", "e5", "e6"], f"eventos da equipe dele + o que tem cachê dele, INCLUSIVE os passados (sem a outra equipe, sem cancelado): {refs}")
        cs = {s["ref"]: s["dados"] for s in d["cp"] if s["tipo"] == "cache"}
        ok(sorted(cs) == ["p1", "p2"] and cs["p1"]["valor"] == 1500 and cs["p1"]["pago"] is False and cs["p2"]["valor"] == 800 and cs["p2"]["pago"] is True and cs["p2"]["evento"] == "Show do ano passado", f"os cachês DELE viram cartão (pelo id ou pelo nome), nunca o da colega: {cs}")
        ok(not any(x in json.dumps(d["cp"], ensure_ascii=False) for x in ("999", "obs interna", "31313", "42424", "Bruna")), "cachê dos outros, observação e contratos antigos não vão")
        bruto = json.dumps(d["cp"], ensure_ascii=False)
        ok(not any(x in bruto for x in ("98765", "4321", "Cliente Secreto", "Custo oculto", "777", "contratado", "recebido", "gastos", "cliente")), "o cartão NÃO leva valor, recebido, cliente nem custos")
        c1 = [s for s in d["cp"] if s["ref"] == "e1"][0]["dados"]
        ok(c1["nome"] == "Convenção Alfa" and c1["data"] == D(5) and c1["dataFim"] == D(6) and c1["local"] == "Expominas" and c1["montagem"] == D(4), "o cartão leva nome, datas, local e montagem")
        pg.click("[data-aba=envio]"); pg.wait_for_timeout(200); t = corpo()
        ok("vê 4 eventos e 2 cachês" in t and "a pagar" in t and "convenção alfa" in t and "ainda não respondeu" in t and "nunca vai" in t, "O QUE EU COMPARTILHO mostra exatamente o que a pessoa vê")
        ok("conectado" in (pg.click("[data-aba=minhas]") or pg.inner_text("#cxCorpo").lower()) and "ub@exemplo.com" in pg.inner_text("#cxCorpo"), "A vê que o convite foi aceito e por qual e-mail")

        # B vê, sem XSS, confirma
        entrar("ub"); abrir(espera=3000); t = pg.inner_text("#cxCorpo")
        ok("Convenção Alfa" in t and "Produtora Exemplo" in t and "Expominas" in t, "B vê o trabalho com o nome da empresa, datas e local")
        ok("98765" not in pg.content() and "Cliente Secreto" not in pg.content(), "nada de valor nem de cliente na tela de B")
        ok("MEUS CACHÊS" in t and "1.500,00" in t.replace("\xa0", " ") and "800,00" in t and "A RECEBER" in t and "RECEBIDO" in t and "999" not in t, "B vê os cachês dele: a receber e recebido, com o valor")
        ok("JÁ FEITOS (2)" in t and "Feira antiga" in t and "Show do ano passado" in t, "B vê também os trabalhos que já passaram")
        ok(pg.evaluate("()=>window.__xss") is None and pg.locator("#cxCorpo img").count() == 0 and "<img" in t, "nome malicioso do evento aparece como texto e não executa")
        ok(pg.evaluate("()=>BWConexoes.aConfirmar().length") >= 1 and pg.locator("[data-f]").count() == 2, "filtro TODAS + a empresa; trabalho novo espera a autorização")
        ok(any(i.get("pend") and i["titulo"].startswith("A confirmar") for i in pg.evaluate("([a,b])=>BWConexoes.agendaItens(a,b)", [D(0), D(20)])), "antes de autorizar, a agenda mostra A CONFIRMAR (apagado)")
        pg.click("#bwSino"); pg.wait_for_timeout(400)
        ok(pg.locator("#bwAvCx [data-cxsim]").count() >= 1 and "PÔR NA MINHA AGENDA" in pg.inner_text("#bwAvCx"), "o sino pede autorização: ✓ PÔR NA MINHA AGENDA / RECUSAR")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        pg.locator("[data-resp=sim]").first.click(force=True); pg.wait_for_timeout(1800)
        d = db(); ok([s for s in d["cp"] if s["ref"] == "e1"][0]["resposta"] == "sim" and "você confirmou" in corpo(), "B confirma presença e a resposta fica gravada")
        ag = pg.evaluate("([a,b])=>BWConexoes.agendaItens(a,b)", [D(0), D(20)])
        ok(len([i for i in ag if i["chave"].startswith("cx|") and "Convenção" in i["titulo"]]) == 3 and all(i["externo"] for i in ag), "agenda: 2 dias do evento + a montagem, marcados como de fora")
        abrir("negocio.html", 3500)
        itens = pg.evaluate("([a,b])=>window.BWAgendaItens ? BWAgendaItens(a,b,'pj').filter(i=>i.externo).length : -1", [D(0), D(20)])
        ok(itens >= 3, f"a agenda da empresa de B mostra a camada dos trabalhos ({itens})")
        ok(pg.evaluate("([a,b])=>BWAgendaItens(a,b,'pf').filter(i=>i.externo).length", [D(0), D(20)]) == 0, "a agenda da CASA não recebe")
        pg.evaluate("()=>localStorage.setItem('ui_conexoes_agenda','0')")
        ok(pg.evaluate("([a,b])=>BWAgendaItens(a,b,'pj').filter(i=>i.externo).length", [D(0), D(20)]) == 0, "desligando, a agenda volta a ser só a dele")
        depois = pg.evaluate("()=>JSON.stringify(Object.keys(localStorage).filter(k=>/^bw_(neg|casa|mkt|inv|agenda)/.test(k)).sort().map(k=>[k,localStorage.getItem(k)]))")
        ok(depois == foto_b, "NENHUMA chave de dados de B mudou (eventos, lançamentos, agenda própria)")
        # B não consegue mexer no cartão nem trocar a própria resposta por fora
        r = pg.evaluate("""async()=>{ var c = BWSync.cliente(); var s = (await c.from('bw_compartilhados').select('*')).data[0];
          var n0 = (await c.from('bw_compartilhados').select('*')).data.length;
          await c.from('bw_compartilhados').update({dados: {nome: 'hack'}}).eq('id', s.id); await c.from('bw_compartilhados').delete().eq('id', s.id);
          var i = await c.from('bw_compartilhados').insert({conexao: s.conexao, tipo: 'evento', ref: 'zz', dados: {}}); return {n: (await c.from('bw_compartilhados').select('*')).data.length, n0: n0, ins: !!i.error}; }""")
        d = db(); ok(r["n"] == r["n0"] == 6 and r["ins"] and "hack" not in json.dumps(d["cp"]), "B não altera, não apaga e não cria cartão (só quem escalou)")
        cache_b = pg.evaluate("()=>localStorage.getItem('ui_conexoes_cache')")
        entrar("uc"); abrir(espera=2500)
        ok(pg.evaluate("async()=>{var c=BWSync.cliente();return (await c.from('bw_compartilhados').select('*')).data.length+(await c.from('bw_conexoes').select('*')).data.length}") == 0, "uma terceira conta não enxerga nada")

        # A vê a resposta; muda a data → presença zera; tira da equipe → cartão some
        entrar("ua", DADOS_A); abrir(espera=3000); pg.click("[data-aba=envio]"); pg.wait_for_timeout(200)
        ok("confirmou presença" in corpo(), "A vê que B confirmou presença")
        novo = json.loads(json.dumps(DADOS_A)); novo["neg_eventos"][0]["data"] = D(15); novo["neg_eventos"][0]["dataFim"] = D(16); novo["neg_eventos"][3]["equipeId"] = "q2"; novo["neg_equipe_pagamentos"][0]["pago"] = True; novo["neg_equipe_pagamentos"][0]["dataPag"] = D(-1)
        entrar("ua", novo); abrir(espera=3000); d = db()
        ok(sorted(s["ref"] for s in d["cp"] if s["tipo"] == "evento") == ["e1", "e5", "e6"], "tirar a pessoa da equipe do evento apaga o cartão")
        e1 = [s for s in d["cp"] if s["ref"] == "e1"][0]
        ok(e1["dados"]["data"] == D(15) and e1["resposta"] == "", "mudar a data atualiza o cartão e pede a presença de novo")
        ok([s for s in d["cp"] if s["ref"] == "p1"][0]["dados"]["pago"] is True, "marcar o cachê como PAGO atualiza o cartão")
        ok([s for s in d["cp"] if s["ref"] == "p1"][0]["dados"].get("pagoEm") == D(-1), "o cartão leva o DIA DO PAGAMENTO lançado pela empresa")
        pg.click("[data-aba=minhas]"); pg.wait_for_timeout(200); pg.locator("[data-valor]").first.click(force=True); pg.wait_for_timeout(2500); d = db()
        ok(all(s["dados"]["valor"] is None for s in d["cp"] if s["tipo"] == "cache") and len([s for s in d["cp"] if s["tipo"] == "cache"]) == 2, "desligar MOSTRAR O VALOR tira o número dos cartões (fica só pago / a receber)")

        # CLIENTE e PARCEIRO
        pg.click("#cxConvidar"); pg.wait_for_timeout(200); pg.click("[data-ftipo=cliente]"); pg.wait_for_timeout(150); pg.select_option("#cxColab", "Cliente Secreto SA"); pg.click("[data-cx=gerar]"); pg.wait_for_timeout(1500)
        tokc = [c for c in db()["cx"] if c["tipo"] == "cliente"][0]["token"]
        pg.click("[data-cx=fecharFeito]"); pg.click("#cxConvidar"); pg.wait_for_timeout(200); pg.click("[data-ftipo=parceiro]"); pg.wait_for_timeout(150); pg.fill("#cxNome", "Parceira Teste"); pg.click("[data-cx=gerar]"); pg.wait_for_timeout(1500)
        tokp = [c for c in db()["cx"] if c["tipo"] == "parceiro"][0]["token"]
        entrar("uc"); abrir("conexoes.html?c=" + tokc); ok("CLIENTE" in pg.inner_text("#cxConvite") and "presença" not in pg.inner_text("#cxConvite"), "convite de CLIENTE explica o que o cliente vê"); pg.click("[data-cx=aceitar]"); pg.wait_for_timeout(1500)
        entrar("ud"); abrir("conexoes.html?c=" + tokp); ok("PARCEIRO" in pg.inner_text("#cxConvite"), "convite de PARCEIRO"); pg.click("[data-cx=aceitar]"); pg.wait_for_timeout(1500)
        entrar("ua", novo); abrir(espera=3000); pg.click("[data-aba=minhas]"); pg.wait_for_timeout(200); d = db()
        idc = [c for c in d["cx"] if c["tipo"] == "cliente"][0]["id"]; idp = [c for c in d["cx"] if c["tipo"] == "parceiro"][0]["id"]
        ok(sorted(s["ref"] for s in d["cp"] if s["conexao"] == idc) == ["e1", "e6"] and not [s for s in d["cp"] if s["conexao"] == idp], "CLIENTE recebe só os eventos dele (sem cachês); PARCEIRO começa sem nada")
        pg.click("[data-cx=evs]"); pg.wait_for_timeout(200); pg.locator("[data-parc][data-ev=e2]").click(force=True); pg.wait_for_timeout(2500); d = db()
        ok([s["ref"] for s in d["cp"] if s["conexao"] == idp] == ["e2"] and "5555" not in json.dumps(d["cp"]), "PARCEIRO recebe o evento marcado, sem valor")
        entrar("uc"); abrir(espera=3000); t = pg.inner_text("#cxCorpo")
        ok("Convenção Alfa" in t and "SEU EVENTO" in t and pg.locator("[data-resp]").count() == 0 and "MEUS CACHÊS" not in t and "Evento da outra" not in t, "o cliente vê só os eventos dele, sem botão de presença e sem cachê")
        entrar("ud"); abrir(espera=3000); t = pg.inner_text("#cxCorpo")
        ok("Evento da outra equipe" in t and "PARCERIA" in t and "Convenção" not in t, "o parceiro vê só o evento dividido")
        entrar("ua", novo); abrir(espera=3000)
        estouro = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(estouro <= 0, f"sem estouro na largura ({estouro})")

        # CACHÊ PAGO → aviso no sino → B lança em Minha casa (valor escondido = ele digita); nunca duas vezes
        entrar("ub"); pg.evaluate("(c)=>localStorage.setItem('ui_conexoes_cache', c)", cache_b); abrir(espera=3000)
        ok(pg.evaluate("()=>BWConexoes.pagosNovos().length") == 1, "o cachê que virou PAGO aparece como novidade (o já pago antes não)")
        pg.click("#bwSino"); pg.wait_for_timeout(400); tx = pg.inner_text("#bwAvCx")
        ok("Cachê pago" in tx and "LANÇAR NA MINHA CASA" in tx and pg.locator("#bwAvCx [data-cxval]").count() == 1, "sino: Cachê pago com LANÇAR NA EMPRESA / NA CASA e o campo do valor (valor escondido)")
        pg.locator("#bwAvCx [data-cxlanc][data-onde=pf]").click(force=True); pg.wait_for_timeout(300)
        ok(pg.evaluate("()=>BWConexoes.pagosNovos().length") == 1 and not pg.evaluate("()=>JSON.parse(localStorage.getItem('bw_casa_orcamento_v1')||'[]').length"), "sem o valor não lança nada")
        pg.locator("#bwAvCx [data-cxval]").fill("1.500,00"); pg.locator("#bwAvCx [data-cxlanc][data-onde=pf]").click(force=True); pg.wait_for_timeout(500)
        orc = pg.evaluate("()=>JSON.parse(localStorage.getItem('bw_casa_orcamento_v1')||'[]')")
        ok(len(orc) == 1 and orc[0]["id"].startswith("cx_") and orc[0]["c2"] == "Receita" and orc[0]["c3"] == "1500" and "Convenção Alfa" in orc[0]["c0"], f"lançado como RECEITA na casa, R$ 1.500 ({orc})")
        ok(pg.evaluate("()=>JSON.parse(localStorage.getItem('bw_neg_fluxo_v1')||'[]').length") == 0, "não entrou na empresa (PJ e PF não se misturam)")
        ok(pg.evaluate("()=>{var i=BWConexoes.cache().itens.filter(x=>x.tipo==='cache'&&x.dados.pago&&x.dados.evento==='Convenção Alfa')[0];return BWConexoes.lancarCache(i.id,'pj','10')}") == "ja" and pg.evaluate("()=>BWConexoes.pagosNovos().length") == 0, "o mesmo cachê nunca entra duas vezes")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        ok("Lançado em Minha casa" in pg.inner_text("#cxCorpo"), "MEUS CACHÊS mostra onde foi lançado")
        abrir(espera=2500); rc = pg.inner_text("#cxReceb") if pg.locator("#cxReceb").count() else ""
        ok("MEUS RECEBIMENTOS" in rc.upper() and "1.500,00" in rc and "DE QUEM" in rc.upper(), "MEUS RECEBIMENTOS: o valor lançado entra no total do ano, por mês e por empresa")
        tl = pg.evaluate("()=>[...document.querySelectorAll('#cxReceb .cx-tl')].map(e=>e.scrollWidth-e.clientWidth).reduce((a,b)=>Math.max(a,b),0)"); ok(tl <= 1, f"tabelas de recebimentos sem estouro ({tl})")
        ok(orc[0].get("data") == D(-1), f"lança no DIA DO PAGAMENTO que a empresa lançou ({orc[0].get('data')})")
        pg.wait_for_timeout(600); d = db(); cid = [x for x in d["cp"] if x["tipo"] == "cache" and x["dados"].get("evento") == "Convenção Alfa"][0]
        ok(cid.get("resposta") == "sim", "lançar avisa a empresa que ele recebeu (sem contar onde nem quanto lançou)")
        r = pg.evaluate("(id)=>{BWConexoes.moverLanc(id,'pj');return [JSON.parse(localStorage.getItem('bw_neg_fluxo_v1')||'[]').length, JSON.parse(localStorage.getItem('bw_casa_orcamento_v1')||'[]').length, BWConexoesLancar.info(id).onde]}", cid["id"])
        ok(r == [1, 0, "pj"], f"MOVER PARA A EMPRESA: sai da casa e entra na empresa ({r})")
        r = pg.evaluate("""(id)=>{var c=JSON.parse(localStorage.getItem('ui_conexoes_cache'));c.itens.forEach(x=>{if(x.id===id)x.dados.valor=1600});localStorage.setItem('ui_conexoes_cache',JSON.stringify(c));
          var n=BWConexoes.valorMudou().length; BWConexoes.atualizarLanc(id); return [n, BWConexoesLancar.valor(id), BWConexoes.valorMudou().length]}""", cid["id"])
        ok(r == [1, 1600, 0], f"empresa mudou o valor → aviso e ATUALIZAR MEU LANÇAMENTO ({r})")
        r = pg.evaluate("""(id)=>{var a=BWConexoes.desfazerLanc(id); var f=JSON.parse(localStorage.getItem('bw_neg_fluxo_v1')||'[]');
          f.push({id:'m1',c0:BWConexoes._hoje(),c1:'Entrada',c2:'1.600,00',c3:'Cachê da convenção'}); localStorage.setItem('bw_neg_fluxo_v1',JSON.stringify(f));
          var b=BWConexoes.lancarCache(id,'pj',null); var c=BWConexoes.ligarCache(id); var f2=JSON.parse(localStorage.getItem('bw_neg_fluxo_v1'));
          var d=BWConexoes.desfazerLanc(id); var f3=JSON.parse(localStorage.getItem('bw_neg_fluxo_v1'));
          return [a, b, c, f2.length, f2[0].cxRef===id, d, f3.length, !f3[0].cxRef]}""", cid["id"])
        ok(r == ["removido", "parecido", "ok", 1, True, "desligado", 1, True], f"lançamento feito À MÃO: o app pergunta, liga sem duplicar e desligar não apaga o dele ({r})")
        pg.evaluate("(id)=>BWConexoes.confirmar(id,false)", cid["id"]); pg.wait_for_timeout(500); d = db()
        ok([x for x in d["cp"] if x["id"] == cid["id"]][0].get("resposta") == "nao", "NÃO RECEBI chega para a empresa")
        entrar("ua", novo); abrir(espera=3000)
        ok(pg.evaluate("()=>BWConexoes.disputas().length") == 1, "a empresa recebe o aviso de que ele não recebeu")
        pg.click("#bwSino"); pg.wait_for_timeout(400); ok("diz que não recebeu" in pg.inner_text("#bwAvCx"), "sino da empresa: fulano diz que não recebeu")
        pg.keyboard.press("Escape"); pg.click("[data-aba=envio]") if pg.locator("[data-aba=envio]").count() else None; pg.wait_for_timeout(300)
        ok("DIZ QUE NÃO RECEBEU" in pg.inner_text("#cxCorpo").upper(), "O QUE EU COMPARTILHO mostra o aviso no cachê")
        entrar("ub")

        # B desconecta
        abrir(espera=3000); ok(D(15)[8:] in pg.inner_text("#cxCorpo") and "aguarda a sua resposta" in corpo(), "B vê a data nova e o pedido de resposta")
        pg.click("[data-aba=minhas]"); pg.wait_for_timeout(200); pg.click("[data-cx=desconectar]"); pg.wait_for_timeout(2000)
        d = db(); ok(not [c for c in d["cx"] if c["tipo"] == "equipe"] and not [s for s in d["cp"] if s["tipo"] == "cache"] and pg.evaluate("()=>BWConexoes.cache().itens.length") == 0, "B sai da conexão: conexão e cartões somem dos dois lados e do aparelho")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0][:140] if erros else ""))
        ctx.close()
    b.close()
print("\nTudo certo." if not falhas else f"\n{len(falhas)} FALHA(S):\n - " + "\n - ".join(falhas))
raise SystemExit(1 if falhas else 0)
