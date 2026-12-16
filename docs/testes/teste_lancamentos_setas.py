#!/usr/bin/env python3
"""LANÇAMENTOS com setas (16/12): a caixa da lista e os filtros abrem/fecham; cada DIA abre e fecha; cada lançamento mostra só o título e o
valor e abre no toque (os botões continuam funcionando depois de abrir); ABRIR TODOS fica lembrado; SETAS LATERAIS nas fileiras de botões
que rolam para o lado no PC (PDF) andam a fileira e somem na ponta. Uso: python3 docs/testes/teste_lancamentos_setas.py"""
import http.server, json, os, socketserver, threading
os.environ["BW_TESTE_LC"] = "1"
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8963
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    return r.continue_() if ("127.0.0.1" in u or u.startswith(("blob:", "data:", "about:"))) else r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
JS_HOJE = "(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "termos.html")
        pg.evaluate("""m=>{localStorage.clear();localStorage.setItem('bw_neg_fluxo_v1',JSON.stringify([
          {id:'t1',c0:m+'05',c1:'Saída',c2:'120,00',c3:'Gasolina do teste'},{id:'t2',c0:m+'05',c1:'Entrada',c2:'900,00',c3:'Serviço do teste'},{id:'t3',c0:m+'03',c1:'Saída',c2:'45,50',c3:'Cabo do teste'}]))}""", pg.evaluate(JS_HOJE))
        pg.goto(BASE + "lancamentos.html?a=pj"); pg.wait_for_timeout(1500)
        ok(pg.locator(".lc-item").count() == 3 and pg.locator(".lc-item.fech").count() == 3, "cada lançamento começa fechado")
        it = pg.locator('.lc-item[data-uid]', has_text="Gasolina do teste")
        ok(it.locator(".t b").is_visible() and it.locator(".v").is_visible() and not it.locator(".a").is_visible() and not it.locator(".t small").is_visible(), "fechado mostra só o título e o valor")
        it.locator(".t b").click(); pg.wait_for_timeout(150)
        ok(it.locator("[data-ed]").is_visible() and it.locator(".t small").is_visible() and it.locator(".t").get_attribute("aria-expanded") == "true", "tocar abre os detalhes e os botões")
        ok(pg.locator(".lc-item.fech").count() == 2, "os outros continuam fechados")
        it.locator(".t b").click(); pg.wait_for_timeout(100); ok(not it.locator("[data-ed]").is_visible(), "tocar de novo fecha")
        it.locator(".t").focus(); pg.keyboard.press("Enter"); pg.wait_for_timeout(100); ok(it.locator("[data-ed]").is_visible(), "abre também pelo teclado (Enter)")
        # dias
        ok(pg.locator(".lc-dia").count() == 2 and "2 lançamentos" in pg.locator(".lc-dia").first.inner_text(), "cada dia tem o seu título com a quantidade")
        pg.locator(".lc-dia").first.click(); pg.wait_for_timeout(150)
        ok(pg.locator(".lc-item").count() == 1 and pg.locator(".lc-dia").first.get_attribute("aria-expanded") == "false", "tocar no dia esconde os lançamentos dele")
        pg.locator(".lc-dia").first.click(); pg.wait_for_timeout(150)
        ok(pg.locator(".lc-item").count() == 3 and it.locator("[data-ed]").is_visible(), "tocar de novo mostra — e o que estava aberto continua aberto")
        pg.click("#lcDiasModo"); pg.wait_for_timeout(150); ok(pg.locator(".lc-item").count() == 0 and "ABRIR OS DIAS" in pg.inner_text("#lcDiasModo"), "FECHAR OS DIAS fecha todos")
        pg.click("#lcDiasModo"); pg.wait_for_timeout(150); ok(pg.locator(".lc-item").count() == 3, "ABRIR OS DIAS volta")
        # o botão de dentro continua funcionando
        it.locator("[data-del]").click(); pg.wait_for_timeout(400)
        ok(pg.locator(".lc-item").count() == 2 and "Gasolina" not in pg.evaluate("()=>localStorage.getItem('bw_neg_fluxo_v1')"), "excluir (com confirmação) funciona no item aberto")
        # abrir todos fica lembrado
        pg.click("#lcItensModo"); pg.wait_for_timeout(150)
        ok(pg.locator(".lc-item.fech").count() == 0 and "FECHAR TODOS" in pg.inner_text("#lcItensModo"), "▾ ABRIR TODOS abre todos")
        pg.reload(); pg.wait_for_timeout(1300); ok(pg.locator(".lc-item.fech").count() == 0 and pg.locator(".lc-item").count() == 2, "a escolha continua depois de recarregar")
        pg.click("#lcItensModo"); pg.wait_for_timeout(150); ok(pg.locator(".lc-item.fech").count() == 2, "▸ FECHAR TODOS volta a mostrar só os títulos")
        # filtros e a caixa inteira
        ok(not pg.locator("#lcBusca").is_visible() and pg.locator("#lcTitFiltros").is_visible(), "FILTRAR E PROCURAR começa fechado")
        pg.click("#lcTitFiltros"); pg.wait_for_timeout(150); ok(pg.locator("#lcBusca").is_visible() and pg.locator("#lcPeriodo").is_visible(), "tocar abre os filtros")
        pg.fill("#lcBusca", "cabo"); pg.wait_for_timeout(300); ok(pg.locator(".lc-item").count() == 1, "a busca filtra")
        pg.click("#lcTitFiltros"); pg.wait_for_timeout(150); ok(pg.locator("#lcFiltroOn").is_visible(), "fechado com filtro ligado: avisa no título")
        pg.click("#lcTitLista"); pg.wait_for_timeout(150); ok(not pg.locator("#lcLista").is_visible() and not pg.locator("#lcTitFiltros").is_visible(), "a seta da caixa esconde a lista inteira")
        pg.click("#lcTitLista"); pg.wait_for_timeout(150); ok(pg.locator("#lcLista").is_visible(), "e mostra de novo")
        est = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(est <= 1, f"sem estouro ({est})")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0] if erros else ""))
        # setas laterais (PC) nas abas do PDF
        pg.set_viewport_size({"width": 900 if larg == 1280 else 390, "height": 800})
        pg.goto(BASE + "pdf.html"); pg.wait_for_timeout(1500)
        if larg == 1280:
            pg.evaluate("()=>BWSetasLado.ligar()"); pg.wait_for_timeout(200)
            m = pg.evaluate("()=>{var a=document.getElementById('abas');return {sobra:a.scrollWidth-a.clientWidth, e:a.querySelector('.bw-sl.e').hidden, d:a.querySelector('.bw-sl.d').hidden, bt:a.querySelectorAll('button').length}}")
            ok(m["sobra"] > 20 and m["e"] and not m["d"], "PDF: abas não cabem → aparece só a seta da direita")
            ok(pg.locator("#abas .bw-sl.d i").is_visible(), "a seta está visível na ponta da fileira")
            for _ in range(6):
                if pg.locator("#abas .bw-sl.d i").is_visible(): pg.locator("#abas .bw-sl.d i").click(); pg.wait_for_timeout(700)
            m2 = pg.evaluate("()=>{var a=document.getElementById('abas');var u=a.querySelectorAll('button');var r=u[u.length-1].getBoundingClientRect(),q=a.getBoundingClientRect();return {fim:a.scrollLeft+a.clientWidth>=a.scrollWidth-4, e:a.querySelector('.bw-sl.e').hidden, d:a.querySelector('.bw-sl.d').hidden, ult:r.right<=q.right+1, bt:u.length}}")
            ok(m2["fim"] and m2["d"] and not m2["e"] and m2["ult"], "clicar na seta leva até a última aba inteira; some a da direita e aparece a da esquerda")
            ok(m2["bt"] == m["bt"], "as setas não entram na conta dos botões das abas")
            est = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(est <= 1, f"PDF sem estouro ({est})")
        else:
            ok(pg.locator(".bw-sl").count() == 0, "no celular (dedo) não há setas: a fileira rola com o dedo")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("FALHAS: %d" % len(falhas) if falhas else "0 falhas"))
raise SystemExit(1 if falhas else 0)
