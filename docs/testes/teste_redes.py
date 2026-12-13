#!/usr/bin/env python3
"""REDES SOCIAIS (13/12): página abre sem erro e sem estouro em 1280/390; sem dados mostra o EXEMPLO e não grava nada; ＋ POST e ＋ NÚMEROS DO MÊS
gravam em mkt_posts / mkt_redes e os indicadores batem com a conta à mão; alterar e excluir; FREE vê a trava do PRO no COLAR RELATÓRIO;
PRO: a IA (simulada) lê, a prévia marca NOVO/ATUALIZA e o número que não está no texto, nada é gravado antes do ✓ LANÇAR; texto malicioso não executa;
relatório colado no assistente leva para a página (PRO) ou mostra o cartão do PRO (FREE). Uso: python3 docs/testes/teste_redes.py"""
import http.server, json, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8931
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
REL = ("Relatório das redes — novembro de 2026\nInstagram: 4.820 seguidores, alcance de 31,2 mil contas e 2.140 interações.\n"
       "TikTok: 2.900 seguidores e 18.400 views no mês.\nPosts:\n1) Reels \"Bastidores do telão\" (18/11): 9.800 visualizações, 640 curtidas, 48 comentários, 122 compartilhamentos, 210 salvamentos.\n"
       "2) Carrossel \"5 erros no som\" (22/11): alcance 4.100, 380 curtidas.\n3) <img src=x onerror=window.__xss=1> teste: 100 views")
RESP = {"mensal": [{"rede": "Instagram", "mes": "2026-11", "seguidores": 4820, "alcance": 31200, "views": None, "interacoes": 2140}, {"rede": "TikTok", "mes": "2026-11", "seguidores": 2900, "views": 18400}, {"rede": "LinkedIn", "seguidores": 50}],
        "posts": [{"rede": "Instagram", "data": "2026-11-18", "titulo": "Bastidores do telão", "formato": "Reels", "views": 9800, "curtidas": 640, "comentarios": 48, "compart": 122, "salvos": 210},
                  {"rede": "Instagram", "data": "2026-11-22", "titulo": "5 erros no som", "formato": "Carrossel", "alcance": 4100, "curtidas": 381},
                  {"rede": "Instagram", "data": None, "titulo": "<img src=x onerror=window.__xss=1> teste", "formato": "Foto", "views": 100}]}
chamadas = []
def rota(r):
    u = r.request.url
    if "functions/v1/bw-ia" in u:
        chamadas.append(json.loads(r.request.post_data or "{}"))
        return r.fulfill(status=200, content_type="application/json", body=json.dumps({"texto": "```json\n" + json.dumps(RESP) + "\n```", "modelo": "claude-sonnet-5-5"}))
    return r.continue_() if ("127.0.0.1" in u or u.startswith(("blob:", "data:", "about:"))) else r.abort()
SESSAO = "window.BWSync=window.BWSync||{}; (function(){var t=setInterval(function(){ if(window.BWSync){ BWSync.cliente=function(){return {auth:{getSession:async function(){return {data:{session:{access_token:'t',user:{id:'u',email:'a@b.c'}}}}}}}}; } },30); setTimeout(function(){clearInterval(t)},6000);})();"
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def chave(pg, k): return pg.evaluate("(k)=>JSON.parse(localStorage.getItem('bw_'+k+'_v1')||'[]')", k)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        for plano in ("free", "pro"):
            print(f"\n=== {larg}px · {plano.upper()} ===")
            ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
            ctx.add_init_script("window.__planoTeste='%s'; Object.defineProperty(window,'__bwPlano',{get(){return window.__planoTeste},set(v){},configurable:true});" % plano + SESSAO)
            pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
            pg.goto(BASE + "termos.html"); pg.evaluate("()=>{localStorage.clear();sessionStorage.clear()}")
            pg.goto(BASE + "redes.html"); pg.wait_for_timeout(1800)
            ok(pg.locator("#rsEx").is_visible() and "O QUE ESTÁ FUNCIONANDO" in pg.inner_text("#rsCorpo") and pg.locator(".rs-post").count() >= 8, "sem dados: EXEMPLO com indicadores, dicas e posts")
            ok(pg.evaluate("()=>Object.keys(localStorage).filter(k=>k.startsWith('bw_mkt')).length") == 0, "o exemplo não grava nada")
            ok(pg.locator(".rs-post [data-ed]").count() == 0, "post de exemplo não tem alterar/excluir")
            est = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(est <= 0, f"sem estouro horizontal ({est})")
            # número do mês
            pg.click("#rsNovoMes"); pg.fill("#rsMes", "2026-11"); pg.fill("#rm_seguidores", "1.000"); pg.click("#rsSalvarMes"); pg.wait_for_timeout(200)
            pg.click("#rsNovoMes"); pg.fill("#rsMes", "2026-12"); pg.fill("#rm_seguidores", "1.100"); pg.fill("#rm_alcance", "9.000"); pg.click("#rsSalvarMes"); pg.wait_for_timeout(200)
            ms = chave(pg, "mkt_redes"); ok(len(ms) == 2 and ms[1]["id"] == "rd_2026-12_instagram" and ms[1]["seguidores"] == 1100 and ms[1]["alcance"] == 9000, "＋ NÚMEROS DO MÊS grava em mkt_redes (1.100 = 1100)")
            ok(not pg.locator("#rsEx").is_visible(), "com dado real o EXEMPLO some")
            # post
            pg.click("#rsNovoPost"); pg.click('[data-grupo="formato"] [data-val="Reels"]'); pg.fill("#rsTit", "Teste <b>x</b>"); pg.fill("#rsData", "2026-12-01")
            for k, v in (("views", "1.000"), ("alcance", "500"), ("curtidas", "40"), ("comentarios", "5"), ("compart", "3"), ("salvos", "2")): pg.fill("#rs_" + k, v)
            pg.click("#rsSalvarPost"); pg.wait_for_timeout(250)
            pg.click("#rsNovoPost"); pg.click('[data-grupo="formato"] [data-val="Foto"]'); pg.fill("#rsTit", "Foto da equipe"); pg.fill("#rsData", "2026-12-02"); pg.fill("#rs_alcance", "200"); pg.fill("#rs_curtidas", "10"); pg.click("#rsSalvarPost"); pg.wait_for_timeout(250)
            ps = chave(pg, "mkt_posts"); ok(len(ps) == 2 and ps[0]["views"] == 1000 and ps[0]["formato"] == "Reels" and ps[0]["rede"] == "Instagram", "＋ POST grava em mkt_posts")
            ok(pg.locator(".rs-post b >> text=Teste <b>x</b>").count() == 1, "título com marcação aparece como texto")
            c = pg.evaluate("()=>{var c=BWRedes.calcular({posts:BWRedes.posts(),meses:BWRedes.meses()},{per:{ini:'2026-12-01',fim:'2026-12-31'}});return {s:c.seguidores,cr:c.cresc,a:c.alcance,v:c.views,i:c.interacoes.v,t:c.taxaMedia,n:c.n}}")
            ok(c["s"] == 1100 and abs(c["cr"] - .1) < 1e-9 and c["a"] == {"v": 9000, "fonte": "mes"} and c["v"] == {"v": 1000, "fonte": "posts"} and c["i"] == 60 and abs(c["t"] - (50 / 500 + 10 / 200) / 2) < 1e-9 and c["n"] == 2,
               "contas: 1.100 seguidores (+10%), alcance 9.000 do mês, 1.000 views dos posts, 60 interações, engajamento médio 7,5%")
            pg.click('#rsPer [data-per="tudo"]'); pg.wait_for_timeout(150)
            kp = pg.inner_text(".rs-kpis"); ok("1.100" in kp and "10,0%" in kp and "7,5%" in kp, "os cartões mostram os mesmos números")
            # 📣 avisar o mural direto do post (só post com link https)
            ok(pg.locator(".rs-post [data-mural]").count() == sum(1 for x in chave(pg, "mkt_posts") if str(x.get("link", "")).startswith("https://")), "📣 só aparece em post com link")
            pg.locator(".rs-post [data-ed]").first.click(); pg.fill("#rsLink", "https://www.instagram.com/p/TESTE/"); pg.click("#rsSalvarPost"); pg.wait_for_timeout(250)
            pg.evaluate("()=>{window.__mu=[];window.BWMural={linkOk:function(l){return l},msg:function(){return 'x'},criar:function(t,l,g){window.__mu.push([t,l,g]);return Promise.resolve(true)}}}")
            pg.once("dialog", lambda d: d.accept()); pg.locator(".rs-post [data-mural]").first.click(); pg.wait_for_timeout(250)
            mu = pg.evaluate("()=>window.__mu"); ok(len(mu) == 1 and mu[0][0] == "post" and mu[0][1] == "https://www.instagram.com/p/TESTE/", "📣 pede confirmação e avisa o mural com o link do post")
            # alterar e excluir
            pg.locator(".rs-post [data-ed]").first.click(); pg.fill("#rs_curtidas", "50"); pg.click("#rsSalvarPost"); pg.wait_for_timeout(200)
            ok(len(chave(pg, "mkt_posts")) == 2 and any(x["curtidas"] == 50 for x in chave(pg, "mkt_posts")), "✎ altera no lugar (não duplica)")
            pg.locator(".rs-post [data-del]").first.click(); pg.wait_for_timeout(200); ok(len(chave(pg, "mkt_posts")) == 1, "✕ exclui com confirmação")
            # colar relatório
            nc = len(chamadas); pg.click("#rsColar"); pg.wait_for_timeout(150)
            if plano == "free":
                ok(pg.locator(".rs-trava").is_visible() and pg.locator("#rsTexto").count() == 0 and pg.locator('#rsFolhaP a[href="pro.html"]').is_visible(), "FREE: COLAR RELATÓRIO mostra a trava do PRO com o caminho")
                ok(len(chamadas) == nc, "FREE: nenhuma chamada à IA")
                pg.click("#rsFechar")
            else:
                antes = json.dumps([chave(pg, "mkt_posts"), chave(pg, "mkt_redes")]); n0 = len(chamadas)
                pg.fill("#rsTexto", REL); pg.click("#rsLer"); pg.wait_for_selector("#rsLancar")
                ok(len(chamadas) == n0 + 1 and "RELATÓRIO:" in chamadas[-1]["pedido"] and "Bastidores" in chamadas[-1]["pedido"] and len(chamadas[-1]["sistema"]) < 6000 and chamadas[-1]["nivel"] == "inteligente", "PRO: a IA recebe só o texto colado (sistema < 6000 letras, nível inteligente)")
                ok(json.dumps([chave(pg, "mkt_posts"), chave(pg, "mkt_redes")]) == antes, "a prévia não grava nada")
                tx = pg.inner_text("#rsFolhaC"); ok(pg.locator("[data-pm]").count() == 2 and pg.locator("[data-pp]").count() == 3 and "LinkedIn" not in tx, "prévia: 2 redes do mês e 3 posts (LinkedIn fora)")
                ok(pg.locator("#rsFolhaC u").count() == 1 and "381" in pg.inner_text("#rsFolhaC u") and "1 número sublinhado" in tx, "número que não está no texto (381) vem sublinhado para conferir")
                ok(pg.evaluate("()=>!window.__xss") and pg.locator("#rsFolhaC img").count() == 0, "texto malicioso do relatório não vira HTML")
                pg.uncheck('[data-pp="2"]'); pg.click("#rsLancar"); pg.wait_for_timeout(300)
                ps = chave(pg, "mkt_posts"); ms = chave(pg, "mkt_redes")
                ok(len(ps) == 3 and any(x["titulo"] == "Bastidores do telão" and x["salvos"] == 210 and x["data"] == "2026-11-18" for x in ps) and not any("img" in x["titulo"] for x in ps), "✓ LANÇAR grava só os marcados (2 posts novos)")
                ok(any(m["id"] == "rd_2026-11_instagram" and m["seguidores"] == 4820 and m["alcance"] == 31200 for m in ms) and any(m["id"] == "rd_2026-11_tiktok" and m["views"] == 18400 for m in ms) and len(ms) == 3, "mês: Instagram nov atualizado (4.820) e TikTok nov novo")
                pg.click("#rsColar"); pg.fill("#rsTexto", REL); pg.click("#rsLer"); pg.wait_for_selector("#rsLancar")
                ok(pg.locator("em.at").count() == 4 and pg.locator("em.novo").count() == 1, "colar de novo: itens já lançados aparecem como ATUALIZA"); pg.click("#rsLancar"); pg.wait_for_timeout(250)
                ok(len(chave(pg, "mkt_posts")) == 4, "relançar não duplica (só entra o que faltava)")
            est = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(est <= 0, f"com dados: sem estouro ({est})")
            # pelo assistente, de outra página
            pg.goto(BASE + "crm.html"); pg.wait_for_timeout(1500); n1 = len(chamadas)
            ok(pg.locator('a.menu-card[href="redes.html"]').count() == 1, "CRM: cartão REDES SOCIAIS abre a página nova")
            pg.evaluate("(t)=>{ BWAgente.abrir(false); }", REL); pg.wait_for_timeout(400)
            pg.fill("#bwgTxt", REL.replace("\n", " ")); pg.keyboard.press("Enter"); pg.wait_for_timeout(1900)
            if plano == "free":
                ok("RECURSO PRO" in pg.inner_text(".bwg-painel, #bwgPainel, body") and "crm.html" in pg.url and len(chamadas) == n1, "assistente FREE: cartão do PRO, sem chamar a IA e sem sair da página")
            else:
                pg.wait_for_url("**/redes.html", timeout=6000); pg.wait_for_selector("#rsLancar", timeout=6000)
                ok(pg.locator("[data-pp]").count() == 3 and len(chamadas) == n1 + 1, "assistente PRO: abre Redes sociais já com a prévia do relatório para conferir")
                ok(pg.evaluate("()=>sessionStorage.getItem('bw_redes_colado')") is None, "o texto guardado para a troca de página é apagado")
            ok(not erros, f"0 erros de JavaScript ({erros[:2]})")
            ctx.close()
    b.close()
print("\n" + ("TUDO CERTO" if not falhas else f"{len(falhas)} FALHA(S):\n - " + "\n - ".join(falhas)))
raise SystemExit(1 if falhas else 0)
