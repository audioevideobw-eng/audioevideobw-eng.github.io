#!/usr/bin/env python3
"""Teste do BW HUB PRO (29/11/2026): o BW APP (combo com tudo) e cada ferramenta como app separado.
  1. sem lista salva = combo completo (ninguém perde nada); a Central abre sem erro em 1280 e 390 px, sem estouro;
  2. DESINSTALAR um app → some de MEUS APPS, aparece em DISPONÍVEIS, some do menu e das galerias; nada além da lista muda;
  3. página de app não instalado → oferece ＋ INSTALAR na hora; instalar libera a página;
  4. ícone próprio no navegador: bwapp.html?a=ID tem manifesto, nome e ícone do app; aberta pelo ícone (?abrir=1) vai para a página de abertura do app (app-inicio);
  5. no app BW do PC (ponte simulada): instalar cria o atalho (appAtalho) e desinstalar tira (appAtalhoTirar);
  6. combo: INSTALAR O COMBO BW APP volta tudo.
Uso (na raiz): python3 docs/testes/teste_central.py"""
import http.server, os, socketserver, threading, json
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORTA = 8931
URL = f"http://127.0.0.1:{PORTA}/"
LS = "bw_apps_inst_v1"


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []


def ok(cond, txt):
    print(("  ✓ " if cond else "  ✗ ") + txt)
    if not cond: falhas.append(txt)


def bloquear(ctx):
    ctx.route("**/*", lambda r: r.abort() if not r.request.url.startswith(URL) and not r.request.url.startswith("data:") and not r.request.url.startswith("blob:") else r.continue_())


with sync_playwright() as p:
    b = p.chromium.launch()
    for larg in (1280, 390):
        print(f"\n— {larg} px —")
        ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", has_touch=larg < 500)
        bloquear(ctx)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.on("dialog", lambda d: d.accept())
        pg.goto(URL + "central.html"); pg.wait_for_timeout(900)
        n = pg.evaluate("BWApps.APPS.length")
        ok(n >= 20, f"catálogo com {n} apps")
        ok(pg.evaluate("BWApps.completo()"), "sem lista salva = combo BW APP completo")
        ok("COMBO BW APP INSTALADO" in pg.inner_text("#ctAppEst").upper(), "cartão do BW APP diz combo instalado")
        ok(pg.locator(".ct-app").count() == n, "MEUS APPS mostra todos")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro lateral")
        ok(pg.locator("a.bw-item[href='central.html']").count() >= 1, "BW Hub Pro no menu")
        # 2. desinstalar BW FOTOS
        antes = pg.evaluate("JSON.stringify(Object.keys(localStorage).filter(k=>k.indexOf('apps_inst')<0).sort().map(k=>[k,localStorage.getItem(k)]))")
        pg.locator(".ct-app[data-app='fotos']").click(); pg.wait_for_timeout(200)
        ok(pg.locator("#ctFolha .ct-f-caixa").is_visible(), "folha do app abre com o que faz e como funciona")
        ok("O QUE FAZ" in pg.inner_text("#ctFolha") and "COMO FUNCIONA" in pg.inner_text("#ctFolha"), "folha explica o app")
        pg.locator("#ctFolha [data-f='tirar']").click(); pg.wait_for_timeout(300)
        v = json.loads(pg.evaluate(f"localStorage.getItem('{LS}')"))
        ok("fotos" not in v["lista"] and len(v["lista"]) == n - 1, "lista na conta sem BW FOTOS")
        depois = pg.evaluate("JSON.stringify(Object.keys(localStorage).filter(k=>k.indexOf('apps_inst')<0 && k.indexOf('bwsync')<0 && k.indexOf('ui_')!==0).sort().map(k=>[k,localStorage.getItem(k)]))")
        ok(json.loads(depois) == [x for x in json.loads(antes) if "bwsync" not in x[0] and not x[0].startswith("ui_")], "desinstalar não mexeu em nenhum outro dado")
        ok(pg.locator(".ct-app[data-app='fotos']").count() == 0, "BW FOTOS saiu de MEUS APPS")
        pg.locator(".ct-abas button[data-aba='disp']").click(); pg.wait_for_timeout(150)
        ok(pg.locator(".ct-app[data-app='fotos']").count() == 1, "BW FOTOS aparece em DISPONÍVEIS")
        ok("NÃO" not in pg.inner_text("#ctAppEst").upper() and str(n - 1) in pg.inner_text("#ctAppEst"), "cartão do combo mostra quantos estão instalados")
        # galerias e menu
        pg.goto(URL + "marketing.html"); pg.wait_for_timeout(900)
        if pg.locator("#bloco-edicao>h3.fechada").count(): pg.locator("#bloco-edicao>h3").click(); pg.wait_for_timeout(400)
        vis = pg.evaluate("[...document.querySelectorAll('a.menu-card[href=\"fotos.html\"], a.bw-sub[href=\"fotos.html\"]')].filter(a=>a.getClientRects().length).length")
        ok(vis == 0, "Marketing: cartão e menu do editor de fotos escondidos")
        vis2 = pg.evaluate("[...document.querySelectorAll('a.menu-card[href=\"video.html\"]')].filter(a=>a.getClientRects().length).length")
        ok(vis2 >= 1, "Marketing: os outros apps continuam")
        # 3. portão
        pg.goto(URL + "fotos.html"); pg.wait_for_timeout(1200)
        ok(pg.locator("#bwaPortao").is_visible(), "fotos.html não instalado: oferece instalar")
        pg.locator("#bwaPtInst").click(); pg.wait_for_timeout(300)
        ok(pg.locator("#bwaPortao").count() == 0, "＋ INSTALAR libera a página na hora")
        ok("fotos" in json.loads(pg.evaluate(f"localStorage.getItem('{LS}')"))["lista"], "BW FOTOS voltou para a lista da conta")
        # 4. ícone próprio no navegador
        pg.goto(URL + "bwapp.html?a=fotos"); pg.wait_for_timeout(1600)
        ok(pg.evaluate("document.querySelector('link[rel=manifest]').getAttribute('href')") == "icons/apps/fotos/manifest.webmanifest", "bwapp.html usa o manifesto do app")
        ok(pg.title() == "BW FOTOS", "título = nome do app")
        ok(pg.evaluate("document.querySelector('link[rel=apple-touch-icon]').getAttribute('href')") == "icons/apps/fotos/180.png", "ícone do iPhone do app")
        ok(pg.locator("#bpPassos").is_visible() or pg.locator("#bpCriar").is_visible(), "mostra como criar o ícone")
        man = pg.evaluate("fetch('icons/apps/fotos/manifest.webmanifest').then(r=>r.json())")
        ok(man["start_url"].endswith("bwapp.html?a=fotos&abrir=1") and man["id"].endswith("bwapp=fotos"), "manifesto com início e id próprios")
        r = pg.evaluate("fetch(new URL(" + json.dumps(man["icons"][0]["src"]) + ", location.origin + '/icons/apps/fotos/').href).then(r=>r.status)")
        ok(r == 200, "ícone do manifesto existe")
        pg.goto(URL + "bwapp.html?a=fotos&abrir=1"); pg.wait_for_timeout(900)
        ok("app-inicio.html?app=fotos" in pg.url, "aberta pelo ícone vai para a página de abertura do BW FOTOS (29/11)")
        # 5. ponte do PC simulada
        pg2 = ctx.new_page(); pg2.on("pageerror", lambda e: erros.append(str(e))); pg2.on("dialog", lambda d: d.accept())
        pg2.add_init_script("window.BW_APP={canal:'electron'};window.__chamadas=[];window.bwNode=function(a,d){__chamadas.push([a,d&&d.id]);return Promise.resolve({ok:true,valor:{ok:true}});};")
        pg2.goto(URL + "central.html"); pg2.wait_for_timeout(900)
        pg2.locator(".ct-abas button[data-aba='meus']").click(); pg2.wait_for_timeout(150)
        pg2.locator(".ct-app[data-app='pdf']").click(); pg2.locator("#ctFolha [data-f='tirar']").click(); pg2.wait_for_timeout(300)
        pg2.locator(".ct-abas button[data-aba='disp']").click(); pg2.wait_for_timeout(150)
        pg2.locator(".ct-app[data-app='pdf']").click(); pg2.locator("#ctFolha [data-f='instalar']").click(); pg2.wait_for_timeout(400)
        ch = pg2.evaluate("__chamadas")
        ok(["appAtalhoTirar", "pdf"] in ch, "PC: desinstalar tira o atalho")
        ok(["appAtalho", "pdf"] in ch, "PC: instalar cria o atalho com ícone na hora")
        # 6. combo
        pg2.evaluate("BWApps.desinstalar('3d');BWApps.desinstalar('crm')"); pg2.wait_for_timeout(100)
        pg2.locator("#ctAppBt").click(); pg2.wait_for_timeout(300)
        ok(pg2.evaluate("BWApps.completo()"), "INSTALAR O COMBO BW APP volta tudo")
        ok(not erros, f"sem erros de JS {erros[:2]}")
        ctx.close()
    b.close()
print("\nFALHAS:", len(falhas))
srv.shutdown()
