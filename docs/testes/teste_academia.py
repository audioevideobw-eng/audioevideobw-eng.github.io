#!/usr/bin/env python3
"""Teste da BW ACADEMIA IA (01/12; plataforma de ensino 13/12: perfil, plano, tarefas, dúvidas, IA, certificado do curso): trilhas, aula com fluxo/exemplo/pedido/teste, concluir grava na conta (antesDeSalvar acad_progresso),
recarregar mantém, certificado só com a trilha completa (PNG baixado de verdade), sem login pede a conta, app sozinho (?app=academia),
menu e BW Hub Pro. 1280 e 390 px. Uso: python3 docs/testes/teste_academia.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8893
def stub(logado):
    sess = "{data:{session:{user:u}}}" if logado else "{data:{session:null}}"
    return ("window.supabase={createClient:function(){var u={id:'u1',email:'aluna@exemplo.com',user_metadata:{full_name:'Joana Teste'}};return {auth:{getSession:async()=>(" + sess + "),getUser:async()=>({data:{user:" + ("u" if logado else "null") + "}}),"
            "onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}},signOut:async()=>({})},from(){var q={select(){return q},eq(){return q},order(){return q},limit(){return q},range(){return q},in(){return q},"
            "maybeSingle:async()=>({data:null}),single:async()=>({data:null}),upsert:async()=>({}),insert:async()=>({}),then:r=>r({data:[]})};return q},rpc:async()=>({data:null}),channel(){return {on(){return this},subscribe(){return this}}},removeChannel(){},"
            "storage:{from(){return {list:async()=>({data:[]})}}}}}};")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def rotear(ctx, logado):
    def rota(r):
        u = r.request.url
        if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
        if "supabase-js" in u: return r.fulfill(body=stub(logado), content_type="application/javascript")
        return r.abort()
    ctx.route("**/*", rota)
GANCHO = "window.__salvos=[];var _t=setInterval(function(){if(window.BWSync&&BWSync.antesDeSalvar&&!BWSync.__g){var f=BWSync.antesDeSalvar;BWSync.antesDeSalvar=function(k,v,x){window.__salvos.push(k);return f.apply(this,arguments)};BWSync.__g=1;clearInterval(_t)}},20);"
IA_STUB = "window.__iaPedidos=[];var _f=window.fetch;window.fetch=function(u,o){if(String(u).indexOf('functions/v1/bw-ia')>=0){window.__iaPedidos.push(JSON.parse(o.body));return Promise.resolve(new Response(JSON.stringify({texto:'**Passo 1**: escreva o objetivo.',modelo:'teste'}),{status:200}))}return _f.apply(this,arguments)};"
SESSAO_TOKEN = "window.__tok=1;"
TODAS = "window.BW_AC_TODAS=true;"  # cursos em breve (18/12): os testes antigos rodam com tudo aberto; o bloco EM BREVE prova o fechado
def png_peq():
    import base64; return base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAAQUlEQVR4nO3PQQ0AIBDAsIF/zwdBgjJMTBFIFwx7wLo9P2EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwdgDB8QHvR5WNIQAAAABJRU5ErkJggg==")
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        cel = larg < 500
        print(f"\n=== {larg}px · logado ===")
        ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", is_mobile=cel, has_touch=cel, accept_downloads=True)
        rotear(ctx, True); ctx.add_init_script(TODAS); ctx.add_init_script(GANCHO); ctx.add_init_script(IA_STUB)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        estouro = lambda: pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") > 0
        pg.goto(BASE + "academia.html"); pg.wait_for_timeout(1800)
        ok(pg.locator(".ac-perfil").is_visible() and "montar o seu plano" in pg.inner_text(".ac-perfil"), "1º acesso logado abre o MONTAR O PLANO")
        ok(pg.locator("[data-pf-salvar]").is_disabled(), "salvar travado sem escolhas")
        pg.set_input_files("#acFoto", files=[{"name": "eu.png", "mimeType": "image/png", "buffer": png_peq()}]); pg.wait_for_timeout(600)
        ok(pg.locator("img.ac-foto").count() == 1, "foto do perfil aparece")
        pg.click('[data-pf-obj="empresa"]'); pg.click('[data-pf-tempo="1 hora"]'); pg.wait_for_timeout(200)
        ok(pg.locator('[data-pf-curso].sel').count() == 2, "objetivo já marca os cursos (2)")
        ok("semana" in pg.inner_text(".ac-dica"), "previsão de semanas aparece")
        ok(not estouro(), "perfil sem estouro")
        pg.click("[data-pf-salvar]"); pg.wait_for_timeout(600)
        ok("acad_progresso" in pg.evaluate("window.__salvos"), "perfil grava com antesDeSalvar(acad_progresso)")
        ok(pg.locator(".ac-plano").is_visible() and pg.locator(".ac-plano img.ac-foto").count() == 1, "plano com foto")
        ok(pg.locator(".ac-curso").count() == 3 and "OUTROS CURSOS" in pg.inner_text("#acTela"), "meus 2 cursos + outros cursos")
        ok(pg.locator(".ac-m.ok").count() == 2, "medalhas Perfil completo e 1ª tarefa (o perfil é a tarefa da aula 2)")
        ok("#a=bw-comece" in (pg.locator(".ac-cont").get_attribute("href") or ""), "CONTINUAR leva à 1ª aula do Comece por aqui")
        ok(not estouro(), "plano sem estouro")
        # aula da série (sem tarefa): vídeo a caminho, PDF à mão, teste e concluir
        pg.goto(BASE + "academia.html#a=bw-comece"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-yplay[data-yt]").count() == 1 and pg.locator(".ac-vbreve").count() == 0 and pg.locator(".ac-mat a[download]").count() == 1, "aula da série com vídeo: player do YouTube + PDF para baixar")
        pg.goto(BASE + "academia.html#a=pp-bonus-comece-pequeno"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-yplay[data-yt]").count() == 1 and pg.locator(".ac-vbreve").count() == 0 and pg.locator(".ac-mat a[download]").count() >= 1, "Comece pequeno: player do YouTube + PDF")
        pg.goto(BASE + "academia.html#a=pp-02-muse"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-yplay[data-yt]").count() == 1 and pg.locator(".ac-mat a[download]").count() >= 2, "Aula 2 Muse: player do YouTube + 2 PDFs")
        pg.goto(BASE + "academia.html#a=bw-comece"); pg.wait_for_timeout(500)
        pg.click('.ac-op[data-op="1"]'); pg.click("[data-concluir]"); pg.wait_for_timeout(300)
        # tarefa manual: concluir travado até fazer
        pg.goto(BASE + "academia.html#a=co-1"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-tarefa").is_visible() and pg.locator("[data-concluir]").is_disabled(), "tarefa à vista e concluir travado")
        pg.click('.ac-op[data-op="0"]'); ok("Quase" in pg.inner_text("#acRes"), "teste: errada avisa")
        pg.click('.ac-op[data-op="1"]'); ok("Isso mesmo" in pg.inner_text("#acRes"), "teste: certa")
        pg.click("[data-tfiz]"); pg.wait_for_timeout(300)
        ok(pg.locator(".ac-tarefa.ok").count() == 1 and not pg.locator("[data-concluir]").is_disabled(), "FIZ A TAREFA libera concluir")
        pg.click("[data-concluir]"); pg.wait_for_timeout(400)
        ok(pg.locator("[data-desfazer]").count() == 1, "aula concluída")
        pg.reload(); pg.wait_for_timeout(1500)
        ok(pg.locator("[data-desfazer]").count() == 1, "recarregar mantém concluída")
        # tarefa automática (perfil)
        pg.goto(BASE + "academia.html#a=co-2"); pg.wait_for_timeout(500)
        ok("conferiu" in pg.inner_text(".ac-tarefa"), "tarefa do perfil conferida sozinha")
        pg.click('.ac-op[data-op="1"]'); pg.click("[data-concluir]"); pg.wait_for_timeout(300)
        # dúvidas + pergunta à IA
        pg.goto(BASE + "academia.html#a=co-3"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-dv").count() >= 6, f"dúvidas comuns ({pg.locator('.ac-dv').count()})")
        pg.locator(".ac-dv summary").nth(2).click(); pg.wait_for_timeout(200)
        ok(pg.locator(".ac-dv").nth(2).locator(".ac-dv-pr").is_visible(), "dúvida abre com pedido pronto")
        ok("Como estudar aqui" in pg.locator(".ac-dv").nth(2).inner_text(), "pedido pronto já traz o nome da aula")
        pg.fill("#acPerg", "não entendi a tarefa"); pg.click("[data-perguntar]"); pg.wait_for_timeout(600)
        ok("Passo 1: escreva" in pg.inner_text("#acResp"), "IA responde (sem marcação)")
        pd = pg.evaluate("window.__iaPedidos[0]||{}")
        ok("Como estudar aqui" in pd.get("sistema", "") and pd.get("pedido") == "não entendi a tarefa" and pd.get("nivel") == "rapido", "pedido à IA leva a aula e a pergunta")
        pg.click("[data-tfiz]"); pg.click('.ac-op[data-op="0"]'); pg.click("[data-concluir]"); pg.wait_for_timeout(300)
        # certificado do curso Comece por aqui
        pg.goto(BASE + "academia.html"); pg.wait_for_timeout(700)
        ok(pg.locator('[data-cert="comece"]').count() == 1 and pg.locator('[data-cert="primeiros"]').count() == 0, "curso completo libera o certificado (só ele)")
        with pg.expect_download() as d: pg.click('[data-cert="comece"]')
        dado = open(d.value.path(), "rb").read()
        ok(dado[:8] == b"\x89PNG\r\n\x1a\n" and len(dado) > 20000, f"certificado PNG ({len(dado)} bytes)")
        ok(pg.locator(".ac-m.ok").count() >= 4, f"medalhas: perfil, 1ª aula, 1ª tarefa, curso ({pg.locator('.ac-m.ok').count()})")
        # tarefa conferida na conta (orçamento salvo)
        pg.evaluate("localStorage.setItem('bw_neg_propostas_v1', JSON.stringify([{id:'o1'}]))")
        pg.goto(BASE + "academia.html#a=neg-2"); pg.wait_for_timeout(500)
        ok("conferiu" in pg.inner_text(".ac-tarefa") and not pg.locator("[data-concluir]").is_disabled(), "orçamento na conta conclui a tarefa sozinho")
        # todas as aulas abrem
        ruins = []
        for a in pg.evaluate("BWAcademia.trilhas.flatMap(t=>t.aulas.map(a=>a.id))"):
            pg.goto(BASE + "academia.html#a=" + a); pg.wait_for_timeout(120)
            if pg.locator(".ac-texto").count() != 1 or pg.locator(".ac-duv").count() != 1: ruins.append(a)
            elif estouro(): ruins.append(a + "(estouro)")
        ok(not ruins, "as 42 aulas abrem com texto e dúvidas, sem estouro " + ",".join(ruins))
        hs = set(pg.evaluate("BWAcademia.trilhas.flatMap(t=>t.aulas.filter(a=>a.app).map(a=>a.app[1]))"))
        falt = [h for h in hs if h != "./" and not os.path.exists(os.path.join(RAIZ, h.split("?")[0]))]
        ok(not falt, "links do FAÇA AGORA existem " + ",".join(falt))
        ok(pg.evaluate("!!document.querySelector('.bw-menu a[href=\"academia.html\"]')"), "Academia IA no menu")
        pg.goto(BASE + "academia.html?app=academia"); pg.wait_for_timeout(1800)
        ok(pg.evaluate("document.documentElement.classList.contains('bw-solo')"), "abre como app sozinho")
        ok(not erros, "sem erro de JS " + "; ".join(erros[:2]))
        ctx.close()
        print(f"=== {larg}px · sem login ===")
        ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", is_mobile=cel, has_touch=cel); rotear(ctx, False); ctx.add_init_script(TODAS)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "academia.html"); pg.wait_for_timeout(1500)
        ok(pg.locator(".ac-curso").count() == 3 and pg.locator(".ac-login").is_visible(), "sem login: vê os 3 cursos e o pedido de conta")
        ok("SEM CADASTRO" in pg.inner_text(".ac-hero"), "índice diz que o conteúdo é aberto")
        pg.goto(BASE + "academia.html#a=co-1"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-texto").count() == 1, "1ª aula aberta sem login")
        pg.goto(BASE + "academia.html#a=zero-2"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-texto").is_visible() and pg.locator(".ac-dv").count() >= 6 and pg.locator(".ac-tarefa").is_visible(), "qualquer aula aberta sem login: texto, tarefa e dúvidas")
        ok(pg.locator("[data-concluir],[data-tfiz],#acPerg").count() == 0, "sem login não há botões que salvam nem IA")
        ok("opcional" in pg.inner_text(".ac-login").lower() and "app=academia" in pg.locator(".ac-login a.pri").get_attribute("href"), "convite claro: conta opcional, login com a marca do app")
        pg.click('.ac-op[data-op="1"]'); ok("Isso mesmo" in pg.inner_text("#acRes"), "teste rápido funciona sem conta")
        ok(not erros, "sem erro de JS")
        ctx.close()
        print(f"=== {larg}px · EM BREVE (padrão do site) ===")
        for logado in (False, True):
            ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", is_mobile=cel, has_touch=cel); rotear(ctx, logado)
            pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
            if logado:
                pg.goto(BASE + "academia.html"); pg.evaluate("localStorage.setItem('acad_progresso_u1', '')")
            pg.goto(BASE + "academia.html"); pg.wait_for_timeout(1500)
            nm = "logado" if logado else "sem login"
            if logado and pg.locator("[data-pf-obj]").count():
                pg.locator("[data-pf-obj]").first.click(); pg.locator("[data-pf-tempo]").first.click(); pg.wait_for_timeout(100)
                if not pg.locator("[data-pf-curso].sel").count(): pg.locator("[data-pf-curso]").first.click()
                pg.click("[data-pf-salvar]"); pg.wait_for_timeout(600)
            abertas = pg.locator("a.ac-tr").count(); breves = pg.locator(".ac-tr.ac-breve").count()
            ok(breves >= 7 and abertas >= 1, f"{nm}: cursos com tarja EM BREVE ({breves}) e só as aulas bônus abertas ({abertas})")
            ok(all(h == "#t=pratica" for h in pg.eval_on_selector_all("a.ac-tr", "l=>l.map(a=>a.getAttribute('href'))")), f"{nm}: a única trilha aberta é a dos bônus")
            pg.goto(BASE + "academia.html#a=zero-2"); pg.wait_for_timeout(400)
            ok(pg.locator(".ac-breve-pg").is_visible() and pg.locator(".ac-texto").count() == 0, f"{nm}: link direto de aula fechada mostra EM BREVE")
            pg.goto(BASE + "academia.html#t=ferramentas"); pg.wait_for_timeout(400)
            ok(pg.locator(".ac-breve-pg").is_visible(), f"{nm}: trilha fechada mostra EM BREVE")
            pg.goto(BASE + "academia.html#a=bonus-5-prompts-muse"); pg.wait_for_timeout(400)
            ok(pg.locator(".ac-texto").count() == 1, f"{nm}: aula bônus abre normal")
            pg.goto(BASE + "academia.html"); pg.wait_for_timeout(500)
            cont = pg.locator(".ac-cont").first.get_attribute("href") or ""
            ok("pratica" in cont or "bonus" in cont or "pp-" in cont, f"{nm}: botão do topo leva às aulas bônus ({cont})")
            ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, f"{nm}: sem rolagem para o lado")
            ok(not erros, f"{nm}: sem erro de JS " + "; ".join(erros[:2]))
            ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
