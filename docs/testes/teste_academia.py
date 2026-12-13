#!/usr/bin/env python3
"""Teste da BW ACADEMIA IA (01/12): trilhas, aula com fluxo/exemplo/pedido/teste, concluir grava na conta (antesDeSalvar acad_progresso),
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
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        cel = larg < 500
        print(f"\n=== {larg}px · logado ===")
        ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", is_mobile=cel, has_touch=cel, accept_downloads=True)
        rotear(ctx, True); ctx.add_init_script(GANCHO)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "academia.html"); pg.wait_for_timeout(1800)
        ok(pg.locator(".ac-tr").count() == 7, f"7 trilhas ({pg.locator('.ac-tr').count()})")
        ok("0 de 39" in pg.inner_text(".ac-hero"), "progresso 0 de 39")
        ok(pg.locator(".ac-login").count() == 0, "logado: sem o pedido de conta")
        pg.click(".ac-cont"); pg.wait_for_timeout(500)
        ok("#a=ferr-01" in pg.url, "COMEÇAR abre a 1ª aula (Ferramenta por ferramenta)")
        ok(pg.locator(".ac-vbreve").is_visible(), "vídeo-aula ainda sem link: aviso de em breve")
        pg.evaluate("BWAcademia.trilhas[0].aulas[0].v='https://youtu.be/dQw4w9WgXcQ'"); pg.goto(BASE + "academia.html#a=zero-1"); pg.wait_for_timeout(300); pg.goto(BASE + "academia.html#a=ferr-01"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-yplay img").count() == 1, "vídeo do YouTube: miniatura no lugar do player")
        pg.route("**/youtube-nocookie.com/**", lambda r: r.fulfill(status=200, body="<html></html>", content_type="text/html"))
        pg.click(".ac-yplay"); pg.wait_for_timeout(400)
        ok("youtube-nocookie.com/embed/dQw4w9WgXcQ" in (pg.locator("iframe.ac-yframe").get_attribute("src") or ""), "toque carrega o player do YouTube dentro da página")
        pg.goto(BASE + "academia.html#a=zero-1"); pg.wait_for_timeout(600)
        ok(pg.locator(".ac-no").count() == 4 and pg.locator(".ac-no").first.is_visible(), "ilustração (fluxo) à vista")
        ok(pg.locator(".ac-ex .ruim").is_visible() and pg.locator(".ac-ex .bom").is_visible(), "exemplo vago × com contexto")
        ok(pg.locator(".ac-faca a.bw-btn").get_attribute("href") == "./", "FAÇA AGORA leva ao assistente")
        pg.click('.ac-op[data-op="0"]'); ok("Quase" in pg.inner_text("#acRes"), "teste rápido: resposta errada avisa")
        pg.click('.ac-op[data-op="1"]'); ok("Isso mesmo" in pg.inner_text("#acRes"), "teste rápido: resposta certa")
        pg.click("[data-concluir]"); pg.wait_for_timeout(500)
        ok("acad_progresso" in pg.evaluate("window.__salvos"), "concluir grava com antesDeSalvar(acad_progresso)")
        ok(pg.locator("[data-desfazer]").count() == 1, "aula fica concluída")
        pg.reload(); pg.wait_for_timeout(1500)
        ok(pg.locator("[data-desfazer]").count() == 1, "recarregar mantém concluída")
        # aula com pedido pronto: copiar
        pg.goto(BASE + "academia.html#a=zero-2"); pg.wait_for_timeout(600)
        ok(pg.locator("#acPr").is_visible(), "pedido pronto à vista")
        # trilha: certificado travado até concluir tudo
        pg.goto(BASE + "academia.html#t=zero"); pg.wait_for_timeout(600)
        ok(pg.locator(".ac-li").count() == 4 and pg.locator(".ac-li.feito").count() == 1, "trilha com 4 aulas, 1 concluída")
        ok(pg.locator("[data-cert]").count() == 0, "certificado travado com trilha incompleta")
        for a in ("zero-2", "zero-3", "zero-4"):
            pg.goto(BASE + "academia.html#a=" + a); pg.wait_for_timeout(400); pg.click("[data-concluir]"); pg.wait_for_timeout(300)
        pg.goto(BASE + "academia.html#t=zero"); pg.wait_for_timeout(600)
        ok(pg.locator("[data-cert]").count() == 1, "trilha completa libera o certificado")
        with pg.expect_download() as d: pg.click("[data-cert]")
        f = d.value.path(); dado = open(f, "rb").read()
        ok(dado[:8] == b"\x89PNG\r\n\x1a\n" and len(dado) > 20000, f"certificado PNG baixado ({len(dado)} bytes)")
        pg.goto(BASE + "academia.html"); pg.wait_for_timeout(800)
        ok("4 de 39" in pg.inner_text(".ac-hero"), "progresso 4 de 39 no índice")
        ok("CONCLUÍDA" in pg.inner_text(".ac-tr >> nth=1"), "trilha marcada como concluída")
        # todas as aulas abrem sem erro
        ruins = []
        for a in pg.evaluate("BWAcademia.trilhas.flatMap(t=>t.aulas.map(a=>a.id))"):
            pg.goto(BASE + "academia.html#a=" + a); pg.wait_for_timeout(150)
            if pg.locator(".ac-texto").count() != 1 or (pg.locator(".ac-faca a.bw-btn").count() != 1 and not a.startswith("ferr-")): ruins.append(a)
            elif pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") > 0: ruins.append(a + "(estouro)")
        ok(not ruins, "as 39 aulas abrem com texto e FAÇA AGORA, sem estouro " + ",".join(ruins))
        # links do FAÇA AGORA apontam para páginas que existem
        hs = set(pg.evaluate("BWAcademia.trilhas.flatMap(t=>t.aulas.filter(a=>a.app).map(a=>a.app[1]))"))
        falt = [h for h in hs if h != "./" and not os.path.exists(os.path.join(RAIZ, h.split("?")[0]))]
        ok(not falt, "links do FAÇA AGORA existem " + ",".join(falt))
        # menu e Hub
        ok(pg.evaluate("!!document.querySelector('.bw-menu a[href=\"academia.html\"]')"), "Academia IA no menu")
        pg.goto(BASE + "central.html"); pg.wait_for_timeout(1500)
        ok("ACADEMIA" in pg.inner_text("body").upper(), "BW ACADEMIA IA no BW Hub Pro")
        pg.goto(BASE + "academia.html?app=academia"); pg.wait_for_timeout(1800)
        ok(pg.evaluate("document.documentElement.classList.contains('bw-solo')"), "abre como app sozinho")
        ok(not erros, "sem erro de JS " + "; ".join(erros[:2]))
        ctx.close()
        print(f"=== {larg}px · sem login ===")
        ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", is_mobile=cel, has_touch=cel); rotear(ctx, False)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "academia.html"); pg.wait_for_timeout(1500)
        ok(pg.locator(".ac-tr").count() == 7 and pg.locator(".ac-login").is_visible(), "sem login: vê as trilhas e o pedido de conta")
        pg.goto(BASE + "academia.html#a=neg-1"); pg.wait_for_timeout(600)
        ok(pg.locator(".ac-texto").count() == 0 and pg.locator(".ac-login a").is_visible(), "aula fechada sem login")
        ok("app=academia" in pg.locator(".ac-login a").get_attribute("href"), "ENTRAR leva ao login com a marca do app")
        ok(not erros, "sem erro de JS")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
