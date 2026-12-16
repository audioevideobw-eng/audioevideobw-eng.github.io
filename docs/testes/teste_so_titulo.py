"""SÓ O TÍTULO (layout.js BWSoTitulo, 16/12/2026): em cada lista o item fechado mostra só o título; a seta abre; ABRIR TODOS fica no aparelho.
Roda em 1280 e 390 px com a conta de exemplo (docs/manual/telas.py). Uso: python3 docs/testes/teste_so_titulo.py"""
import os, sys
os.environ["BW_TESTE_ST"] = "1"
sys.path.insert(0, os.path.dirname(__file__)); sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "manual"))
import _sem_sri  # noqa
import telas as T
from playwright.sync_api import sync_playwright

EXTRA = {"neg_fixos": [{"id": "a", "c0": "Aluguel do estúdio", "c1": "1500", "c2": "mensal", "c3": "6", "c4": T.D(-60), "c5": "Saída"},
                       {"id": "b", "c0": "Mensalidade Cliente Alfa", "c1": "600", "c2": "mensal", "c3": "10", "c4": T.D(-60), "c5": "Entrada"}],
         "mkt_posts": [{"id": "po1", "rede": "Instagram", "titulo": "Bastidores", "data": T.D(-3), "formato": "Reels", "alcance": 1200, "curtidas": 80},
                       {"id": "po2", "rede": "Instagram", "titulo": "Dica de áudio", "data": T.D(-6), "formato": "Carrossel", "alcance": 900, "curtidas": 60}],
         "neg_clientes": [{"id": 3, "nome": "Cliente Alfa", "cnpj": "00.000.000/0001-00", "tel": "(31) 3000-0000", "email": "contato@alfa.com", "cidade": "Belo Horizonte — MG"},
                          {"id": 4, "nome": "Cliente Beta", "cpf": "000.000.000-00", "tel": "(31) 3000-0001", "email": "oi@beta.com", "cidade": "Contagem — MG"}],
         "casa_orcamento": [{"id": "o1", "c0": "Mercado", "c1": "Alimentação", "c2": "despesa", "c3": "650", "c4": T.D(0)[:7]},
                            {"id": "o2", "c0": "Salário", "c1": "Renda", "c2": "receita", "c3": "5000", "c4": T.D(0)[:7]}],
         "inv_lancamentos": [{"id": "i1", "classe": "Renda fixa", "ativo": "CDB Banco X", "op": "Aplicação", "data": T.D(-40), "valor": 2000},
                             {"id": "i2", "classe": "Fundos", "ativo": "Fundo Y", "op": "Aplicação", "data": T.D(-30), "valor": 1500}]}
# página, seletor do item, mínimo de itens, o item é link?
CASOS = [("lancamentos.html?a=pj", "#lcFixosLista .lc-item", 2, 0), ("equipe.html", '[data-painel="equipes"] > .card', 1, 0), ("captacao.html", "#fila .crm-acao", 2, 0),
         ("captacao.html", "#mdlLista .crm-mdl-ed", 2, 0), ("redes.html", ".rs-posts .rs-post", 2, 0), ("noticias.html", "#nList a.news", 2, 1),
         ("milhas.html", "#mProgs .prog", 2, 0), ("tutoriais.html", "a.tu-card", 2, 1), ("academia.html", "a.ac-tr", 2, 1),
         ("equipe.html", '[data-painel="colabs"] tbody tr', 2, 0), ("eventos.html", '[data-painel="clientes"] tbody tr', 2, 0),
         ("contas.html", '[data-painel="lista_casa_contas"] tbody tr[data-bw-card]', 2, 0), ("orcamento.html", '[data-painel="lista_casa_orcamento"] tbody tr[data-bw-card]', 2, 0),
         ("investimentos-painel.html", "#tPosicoes tr", 2, 0)]
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)

srv = T.servidor(); base = f"http://127.0.0.1:{T.PORTA}/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"== {larg} px")
        c = b.new_context(viewport={"width": larg, "height": 820}, service_workers="block", locale="pt-BR"); pg = c.new_page(); pg.route("**/*", T.rota)
        erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(base + "termos.html"); S = dict(T.SEED); S.update(EXTRA)
        pg.evaluate("s=>{localStorage.clear();for(const k in s) localStorage.setItem('bw_'+k+'_v1', JSON.stringify(s[k]));sessionStorage.setItem('bwsync_aviso','1');"
                    "localStorage.setItem('ui_colap', JSON.stringify({equipes:true,colabs:true,clientes:true,lista_casa_contas:true,lista_casa_orcamento:true}));localStorage.setItem('ui_dobras', JSON.stringify({'lc-fixos':1}))}", S)
        ult = None
        for u, sel, minimo, link in CASOS:
            nome = u.split(".")[0] + " " + sel
            if u != ult:
                pg.goto(base + u); pg.wait_for_timeout(1500); ult = u
                pg.evaluate("()=>{document.querySelectorAll('[data-seta].fechada').forEach(t=>t.click());document.querySelectorAll('details').forEach(d=>d.open=true)}"); pg.wait_for_timeout(400)
            m = pg.evaluate("""s=>{const a=[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length);if(!a.length)return null;const e=a[0];
              return {n:a.length,st:a.every(x=>x.classList.contains('bw-st')),f:a.every(x=>x.classList.contains('bw-st-f')),h:e.getBoundingClientRect().height,
              seta:!!e.querySelector(':scope > .bw-st-seta'),vis:[...e.querySelectorAll('*')].filter(x=>x.getClientRects().length&&!x.classList.contains('bw-st-seta')&&x.children.length===0&&(x.textContent||'').trim()).length,
              estouro:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""", sel)
            if not m: ok(False, f"{nome}: nenhum item na tela"); continue
            ok(m["n"] >= minimo and m["st"] and m["f"] and m["seta"], f"{nome}: {m['n']} itens, todos fechados e com seta")
            url0 = pg.url
            pg.locator(sel).first.locator(":scope > .bw-st-seta").click(); pg.wait_for_timeout(150)
            h2 = pg.evaluate("s=>{const e=[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length)[0];return {h:e.getBoundingClientRect().height,f:e.classList.contains('bw-st-f')}}", sel)
            ok((not h2["f"]) and h2["h"] > m["h"] + 8, f"{nome}: a seta abre ({round(m['h'])} → {round(h2['h'])} px)")
            ok(pg.url == url0, f"{nome}: tocar na seta não sai da página")
            pg.locator(sel).first.locator(":scope > .bw-st-seta").click(); pg.wait_for_timeout(120)
            ok(pg.evaluate("s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length)[0].classList.contains('bw-st-f')", sel), f"{nome}: a seta fecha de novo")
            if not link:
                pass
            ok(m["estouro"] <= 0, f"{nome}: sem estouro para o lado ({m['estouro']})")
            if m["n"] > 1:
                bt = pg.locator(".bw-st-modo").first
                ok(bt.count() == 1 or pg.locator(".bw-st-modo").count() >= 1, f"{nome}: botão ABRIR TODOS")
        # ABRIR TODOS fica guardado no aparelho
        pg.goto(base + "redes.html"); pg.wait_for_timeout(1300)
        pg.locator("#bwStModo_posts").scroll_into_view_if_needed(); pg.locator("#bwStModo_posts").click(); pg.wait_for_timeout(150)
        ok(pg.evaluate("()=>[...document.querySelectorAll('.rs-posts .rs-post')].every(e=>!e.classList.contains('bw-st-f'))"), "redes: ABRIR TODOS abre os posts")
        pg.reload(); pg.wait_for_timeout(1300)
        ok(pg.evaluate("()=>[...document.querySelectorAll('.rs-posts .rs-post')].every(e=>!e.classList.contains('bw-st-f'))") and "SÓ OS TÍTULOS" in pg.locator("#bwStModo_posts").inner_text(), "redes: a escolha continua depois de recarregar")
        pg.locator("#bwStModo_posts").click(); pg.wait_for_timeout(120)
        # item fechado: tocar no título abre (lista que não é link) e os botões de dentro funcionam depois de abrir
        pg.goto(base + "lancamentos.html?a=pj"); pg.wait_for_timeout(1500); pg.evaluate("()=>document.querySelectorAll('[data-seta].fechada').forEach(t=>t.click())"); pg.wait_for_timeout(300)
        it = pg.locator("#lcFixosLista .lc-item").first; it.locator(".t b").click(); pg.wait_for_timeout(150)
        ok(it.locator("[data-delfixo]").is_visible(), "fixos: tocar no título abre e mostra o EXCLUIR")
        pg.screenshot(path=f"/tmp/st_fixos_{larg}.png")
        ok(not erros, f"sem erro de JavaScript ({erros[:2]})")
        c.close()
    b.close()
srv.shutdown()
print("\nFALHAS: %d" % len(falhas)); [print(" -", f) for f in falhas]
sys.exit(1 if falhas else 0)
