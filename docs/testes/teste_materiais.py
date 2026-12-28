#!/usr/bin/env python3
"""Teste dos MATERIAIS DA BW ACADEMIA (13/12/2026): página de visitantes vindos das redes (materiais.html?m=ID), bloco na aula e botão no índice.
Material pronto = baixa com um toque, sem conta; não pronto = abre a aula e avisa; caminho de PDF estranho é recusado; depois vêm o app e o convite.
Lista de materiais SIMULADA (a real começa vazia). 1280 e 390 px. Uso: python3 docs/testes/teste_materiais.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8897
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
MATS = ("window.BWMateriais=["
        "{id:'co-1',aula:'co-1',d:'O mapa da Brightway em 4 páginas.',pdf:'materiais/co-1.pdf',pags:4,em:'2026-12-15'},"
        "{id:'guia-pedidos',t:'Guia de pedidos para IA',d:'20 pedidos prontos.',pdf:'materiais/guia-pedidos.pdf',pags:6},"
        "{id:'mau',t:'<img src=x onerror=window.__xss=1>',pdf:'javascript:alert(1)'}];")
PDF = b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"
falhas = []
_TMP = [os.path.join(RAIZ, "materiais", n) for n in ("co-1.pdf", "guia-pedidos.pdf")]
_criados = [f for f in _TMP if not os.path.exists(f)]
import atexit; atexit.register(lambda: [os.remove(f) for f in _criados if os.path.exists(f)])   # sai mesmo se o teste cair (regra 457)
for f in _criados: open(f, "wb").write(PDF)   # PDF de teste, apagado no fim
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def rotear(ctx, simulado, fora):
    def rota(r):
        u = r.request.url
        if "academia-materiais.js" in u and simulado: return r.fulfill(body=MATS, content_type="application/javascript")
        if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
        if "supabase-js" in u: return r.fulfill(body="window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){var q={select(){return q},eq(){return q},then:r=>r({data:[]})};return q},rpc:async()=>({data:null})}}};", content_type="application/javascript")
        fora.append(u); return r.abort()
    ctx.route("**/*", rota)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block", accept_downloads=True, is_mobile=larg < 500, has_touch=larg < 500)
        fora = []; rotear(ctx, True, fora); ctx.add_init_script("window.BW_AC_TODAS=true;")   # cursos em breve (18/12)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "materiais.html?m=co-1"); pg.wait_for_selector(".mt-hero")
        ok("Bem-vindo à Brightway" in pg.inner_text(".mt-hero h1"), "material pelo link: título da aula")
        ok("SEM CADASTRO" in pg.inner_text(".mt-hero").upper(), "diz que não precisa de cadastro")
        bt = pg.locator("#mtBaixar")
        ok(bt.get_attribute("href") == "materiais/co-1.pdf" and bt.get_attribute("download") == "brightway-co-1.pdf", "botão BAIXAR aponta para o PDF certo")
        y = bt.bounding_box()["y"]
        ok(y < 860, f"BAIXAR já aparece na 1ª tela, logo depois do vídeo (y={int(y)})")
        with pg.expect_download() as dl: bt.click()
        caminho = dl.value.path(); ok(open(caminho, "rb").read().startswith(b"%PDF"), "baixou o PDF de verdade com um toque")
        ok(pg.locator('a[href="academia.html#a=co-1"]').count() == 1, "link VER A AULA")
        ok(pg.locator(".mt-card").count() == 1 and "Guia de pedidos" in pg.inner_text(".mt-lista"), "MAIS MATERIAIS lista o outro (e não o próprio)")
        ok(pg.evaluate("!window.__xss") and "javascript:" not in pg.content(), "PDF com caminho estranho é recusado")
        ok(pg.locator(".bv-telas img").count() == 8, "propaganda do app com as 8 telas reais")
        txt = pg.inner_text("body").lower()
        ok(not any(x in txt for x in ("grátis", "gratis", "play store", "app store", "automático", "r$")), "propaganda sem 'grátis', loja, 'automático' ou preço")
        ok(pg.locator('a[href*="instagram.com/bwhubpro"]').count() == 1 and pg.locator('a[href*="youtube.com/channel/"]').count() == 1, "convite: Instagram e YouTube")
        ordem = pg.evaluate("[...document.querySelectorAll('#mtPagina>section')].map(s=>s.className.split(' ')[0])")
        ok(ordem == ["bv", "mt-hero", "bv-app", "mt-lista", "mt-conv"], f"ordem vídeo → material → app → mais → convite ({ordem})")
        ok(pg.evaluate("document.documentElement.scrollWidth - innerWidth") <= 1, "nada passa da largura")
        # não pronto
        pg.goto(BASE + "materiais.html?m=zero-2"); pg.wait_for_selector(".mt-hero")
        t = pg.inner_text(".mt-hero"); ok("em breve" in t.lower() and pg.locator('a[href="academia.html#a=zero-2"]').count() == 1, "PDF ainda não pronto: abre a aula e avisa")
        pg.goto(BASE + "materiais.html?m=nao-existe"); pg.wait_for_selector(".mt-hero")
        ok("Não achamos" in pg.inner_text(".mt-hero"), "material que não existe: avisa e mostra o que há")
        pg.goto(BASE + "materiais.html"); pg.wait_for_selector(".mt-lista")
        ok(pg.locator("#mtGuias .mt-card").count() == 2, "sem link: galeria com todos os prontos")
        ok(pg.locator('.mt-card[href*="#a=bw-comece"]').count() == 1 and "em breve" in pg.inner_text("#mtPagina").lower(), "Comece por aqui: aulas da série em destaque e o que falta em breve")
        # todos os materiais (link único das mensagens das redes)
        pg.goto(BASE + "materiais.html?m=todos"); pg.wait_for_selector(".mt-todos")
        _o = pg.evaluate("[...document.querySelectorAll('#mtPagina>section')].map(s=>s.className.split(' ')[0])"); ok(_o[0] == "bv" and _o.index("bv-app") > max(k for k, c in enumerate(_o) if c == "mt-lista"), f"?m=todos: vídeo, a lista de PDFs e só então o app ({_o})")
        ok(pg.locator(".mt-linha").count() == 2 and pg.locator(".mt-todos .bwcp-baixar[download]").count() == 2, "?m=todos: cada material é uma capa com ⬇ BAIXAR")
        ok("O mapa da Brightway" not in pg.inner_text(".mt-todos") and "Guia de pedidos" in pg.inner_text(".mt-todos"), "?m=todos: só a capa com o título, sem descrição em lista")
        ok(pg.locator(".mt-todos .bwcp-baixar").first.is_visible() and pg.evaluate("document.documentElement.scrollWidth - innerWidth") <= 1, "?m=todos: BAIXAR à vista, nada passa da largura")
        pg.goto(BASE + "materiais.html?m=co-1"); pg.wait_for_selector(".mt-hero")
        ok(pg.locator('.mt-vertodos a[href="materiais.html?m=todos"]').count() == 1, "material aberto: link Ver todos os materiais")
        # dentro da Academia
        pg.goto(BASE + "academia.html#a=co-1"); pg.wait_for_selector(".ac-mat")
        ok(pg.locator('.ac-mat a[href="materiais/co-1.pdf"][download]').count() == 1, "aula mostra MATERIAL DESTA AULA com BAIXAR")
        pg.goto(BASE + "academia.html#a=zero-2"); pg.wait_for_timeout(500)
        ok(pg.locator(".ac-mat").count() == 0, "aula sem PDF não mostra o bloco")
        pg.goto(BASE + "academia.html"); pg.wait_for_selector(".ac-hero")
        ok(pg.locator('a.ac-mats[href="materiais.html?m=todos"]').count() == 1, "índice da Academia tem 📄 MATERIAIS E GUIAS")
        ok(not erros, "sem erro de JS " + str(erros[:2]))
        ok(not [u for u in fora if "fonts." not in u], "nada vai para fora além das fontes " + str(fora[:3]))
        ctx.close()
    print("\n=== lista real (a publicada) ===")
    import re as _re
    _ids = _re.findall(r'\{ id: "([a-z0-9-]+)"[^}]*pdf: "(materiais/[a-z0-9._-]+\.pdf)"', open("assets/academia-materiais.js", encoding="utf-8").read())
    ctx = b.new_context(viewport={"width": 390, "height": 860}, service_workers="block"); fora = []; rotear(ctx, False, fora)
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(BASE + "materiais.html?m=co-1"); pg.wait_for_selector(".mt-hero")
    ok("em breve" in pg.inner_text(".mt-hero").lower() and pg.locator(".bv-app").count() == 1, "aula ainda sem PDF: aula aberta + app + convite")
    for _id, _pdf in _ids:
        ok(os.path.exists(_pdf) and open(_pdf, "rb").read(5) == b"%PDF-", "arquivo existe e é PDF: " + _pdf)
        pg.goto(BASE + "materiais.html?m=" + _id); pg.wait_for_selector(".mt-hero")
        ok(pg.locator("#mtBaixar").get_attribute("href") == _pdf and pg.locator("#mtBaixar").is_visible(), "BAIXAR na 1ª tela: " + _id)
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro: " + _id)
    pg.goto(BASE + "academia.html"); pg.wait_for_selector(".ac-hero")
    ok((pg.locator(".ac-mats").count() > 0) == bool(_ids), "índice da Academia mostra MATERIAIS só quando há PDF")
    # GUIAS E PROMPTS (material que não é aula): seção própria, fora das aulas, à vista na Academia e nos materiais
    _g = _re.findall(r'\{ id: "([a-z0-9-]+)", formato: "(Guia|Prompts|Checklist)"', open("assets/academia-materiais.js", encoding="utf-8").read())
    if _g:
        ok(pg.locator(".ac-guias .ac-guia").count() == len(_g) and pg.locator(".ac-guias").is_visible(), "Academia: galeria de materiais à vista, com os guias (sem conta)")
        _top = pg.evaluate("[document.querySelector('.ac-guias').getBoundingClientRect().top, (document.querySelector('.ac-curso')||{getBoundingClientRect:()=>({top:1e9})}).getBoundingClientRect().top]")
        ok(_top[0] < _top[1], "Academia: guias aparecem ANTES dos cursos")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "Academia com guias: sem estouro")
        pg.goto(BASE + "materiais.html?m=todos"); pg.wait_for_selector(".mt-todos")
        ok(pg.locator(".mt-guias .mt-guia").count() == len(_g), "?m=todos: seção Guias e prompts com os guias")
        ok(pg.locator(".mt-guias .bwcp-selo").first.inner_text().strip() != "", "guia com o selo do arquivo")
        for _id, _f in _g:
            pg.goto(BASE + "materiais.html?m=" + _id); pg.wait_for_selector(".mt-hero")
            ok(pg.locator(".mt-hero h1").inner_text().strip() != "" and "Não achamos" not in pg.locator(".mt-hero").inner_text(), "link do guia abre o material: " + _id)
            ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "guia sem estouro: " + _id)
    # CAPAS (27/12): todo material publicado tem capa em pé que existe e abre, em todas as galerias
    from PIL import Image as _I
    _todos = _re.findall(r'\{ id: "([a-z0-9-]+)"[^\n]*?capa: "([^"]+)"', open("assets/academia-materiais.js", encoding="utf-8").read())
    for _id, _c in _todos:
        ok(os.path.exists(_c) and _I.open(_c).size == (720, 1280), "capa em pé: " + _id)
    for _u, _min in (("materiais.html?m=todos", len(_todos)), ("materiais.html", len(_todos)), ("academia.html", len(_todos)), ("academia.html#t=pratica", 8)):
        pg.goto("about:blank"); pg.goto(BASE + _u); pg.wait_for_selector(".bwcp-c")
        pg.evaluate("document.querySelectorAll('.bwcp img').forEach(i=>i.loading='eager')"); pg.wait_for_function("[...document.querySelectorAll('.bwcp img')].every(i=>i.complete)")
        _q = pg.evaluate("[document.querySelectorAll('.bwcp-c').length, document.querySelectorAll('.bwcp-sem').length, [...document.querySelectorAll('.bwcp img')].filter(i=>!i.naturalWidth||!i.alt).length, [...document.querySelectorAll('.bwcp-c')].length-new Set([...document.querySelectorAll('.bwcp-c')].map(a=>a.href)).size]")
        ok(_q[0] >= _min and _q[1:] == [0, 0, 0], f"galeria {_u}: {_q[0]} capas, todas abrem, com nome, sem repetir")
    # KIT (27/12, aula Escudo): ZIP no botão principal, PDF ao lado, módulos; vídeo da aula no lugar do de boas-vindas e só depois do toque
    import zipfile as _z
    _kits = _re.findall(r'\{ id: "([a-z0-9-]+)"[^}]*?kit: "(materiais/[a-z0-9._-]+\.zip)"', open("assets/academia-materiais.js", encoding="utf-8").read())
    for _id, _kit in _kits:
        ok(os.path.exists(_kit) and _z.ZipFile(_kit).testzip() is None and any(n.endswith(".pdf") for n in _z.ZipFile(_kit).namelist()), "kit existe e abre: " + _kit)
        pg.goto(BASE + "materiais.html?m=" + _id); pg.wait_for_selector("#mtKit")
        _y = pg.locator("#mtKit").bounding_box()["y"]; ok(_y < 860, f"BAIXAR O KIT na 1ª tela do celular: {_id} (y={int(_y)})")
        with pg.expect_download() as dl: pg.locator("#mtKit").click()
        ok(open(dl.value.path(), "rb").read() == open(_kit, "rb").read() and dl.value.suggested_filename.endswith("-kit-completo.zip"), "o ZIP baixa inteiro, com nome certo: " + dl.value.suggested_filename)
        ok(not any(x in pg.inner_text("body").lower() for x in ("grátis", "100% seguro", "r$")), "kit sem promessa nem preço")
    _k = ("window.BWMateriais=[{id:'k1',formato:'Guia',t:'Kit',pdf:'materiais/escudo.pdf',kit:'%s',v:'%s',mods:[['Um',0],['Dois',75]]}];")
    for _kit, _v, _bom in (("materiais/escudo-kit-completo.zip", "https://youtu.be/abcdefghijk", True), ("javascript:alert(1)//.zip", "javascript:alert(1)", False)):
        c2 = b.new_context(viewport={"width": 390, "height": 860}, service_workers="block"); f2 = []; rotear(c2, False, f2)
        c2.route("**/academia-materiais.js*", lambda r, rq, _x=(_k % (_kit, _v)): r.fulfill(body=_x, content_type="application/javascript"))
        p2 = c2.new_page(); p2.goto(BASE + "materiais.html?m=k1"); p2.wait_for_selector(".mt-hero")
        if _bom:
            ok(p2.locator(".mt-yplay").count() == 1 and p2.locator(".bv video").count() == 0 and not [u for u in f2 if "nocookie" in u], "vídeo da aula no alto; o player só depois do toque")
            p2.locator("[data-aulaseg='75']").click()
            ok("start=75" in (p2.locator("iframe.mt-yframe").get_attribute("src") or "") and "1:15" in p2.inner_text(".mt-mods"), "tocar no módulo abre o vídeo no minuto dele")
        else: ok(p2.locator("#mtKit").count() == 0 and p2.locator(".mt-yplay").count() == 0 and "javascript:" not in p2.content(), "kit e vídeo com endereço estranho são recusados")
        c2.close()
    # VÍDEO POR ARQUIVO (27/12): mesma largura do bloco de baixo, capa limpa (controles só depois do toque), nada passando da tela
    for _w, _h in ((1280, 800), (390, 844), (320, 640)):
        c3 = b.new_context(viewport={"width": _w, "height": _h}, service_workers="block"); rotear(c3, False, [])
        p3 = c3.new_page(); p3.goto(BASE + "materiais.html?m=escudo"); p3.wait_for_selector(".mt-hero")
        if p3.locator(".mt-quadro").count():
            _e = p3.evaluate("(()=>{const q=document.querySelector('.mt-quadro').getBoundingClientRect(),k=document.querySelector('.mt-hero').getBoundingClientRect();return [Math.abs(q.left-k.left)<1&&Math.abs(q.width-k.width)<1,Math.abs(q.width/q.height-16/9)<.02,document.documentElement.scrollWidth-innerWidth,document.querySelector('.mt-video').controls]})()")
            p3.locator(".mt-tocar").click()
            ok(_e == [True, True, 0, False] and p3.evaluate("document.querySelector('.mt-video').controls && !document.querySelector('.mt-tocar')"), f"aula em vídeo alinhada com a página, em 16:9 e com capa limpa ({_w} px): {_e}")
        c3.close()
    ok(not erros, "sem erro de JS")
    b.close()
print(f"\n{'✅ 0 falhas' if not falhas else '❌ ' + str(len(falhas)) + ' falhas'}")
srv.shutdown()
