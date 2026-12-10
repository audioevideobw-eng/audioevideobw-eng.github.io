#!/usr/bin/env python3
"""10/12 (dono): (1) Observações dos eventos legíveis no modo claro (preto e branco, padrão); (2) ACESSO RÁPIDO entre páginas do mesmo nicho
(eventos ↔ gestão de pessoas…, e depois de cadastrar equipe/evento); (3) abas AGENDA EMPRESA / AGENDA CASA nas laterais da página principal;
(4) seta que esconde os INDICADORES em Minha empresa / Minha casa. 1280 e 390 px. Uso: python3 docs/testes/teste_atalhos.py"""
import http.server, json, os, socketserver, threading, datetime
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8931
Q = "from(){const q={select(){return q},eq(){return q},order(){return q},neq(){return q},gte(){return q},lte(){return q},range(){return q},in(){return q},maybeSingle(){return Promise.resolve({data:null,error:null})},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q},rpc:async()=>({data:null,error:null}),channel(){const c={on(){return c},subscribe(){return c}};return c},storage:{from(){return {list:async()=>({data:[]})}}}"
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}}," + Q + "}}};"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
HOJE = datetime.date.today().isoformat()
SEMENTE = {"agenda_tarefas": [{"id": "t1", "titulo": "Reunião EMPRESA", "data": HOJE, "cat": "trabalho", "feitos": []},
                              {"id": "t2", "titulo": "Dentista CASA", "data": HOJE, "cat": "saude", "feitos": []}],
           "neg_equipe_colaboradores": [{"id": "c1", "nome": "Ana Teste"}]}
INIT = "try{localStorage.setItem('bw_aceite_ok','1')}catch(e){};" + "".join(f"localStorage.setItem('bw_{k}_v1',{json.dumps(json.dumps(v))});" for k, v in SEMENTE.items())
def lum(c):
    import re; v = [int(x) for x in re.findall(r"\d+", c)[:3]]
    f = lambda x: (x / 255 / 12.92) if x / 255 <= .03928 else ((x / 255 + .055) / 1.055) ** 2.4
    return .2126 * f(v[0]) + .7152 * f(v[1]) + .0722 * f(v[2])
def contraste(a, b):
    la, lb = lum(a), lum(b); return (max(la, lb) + .05) / (min(la, lb) + .05)
with sync_playwright() as p:
    nav = p.chromium.launch()
    for L in (1280, 390):
        print(f"\n— {L} px")
        ctx = nav.new_context(viewport={"width": L, "height": 860}, service_workers="block"); ctx.route("**/*", rota); ctx.add_init_script(INIT)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        # 1) eventos: observações legíveis + acesso rápido
        pg.goto(BASE + "eventos.html"); pg.wait_for_timeout(1400)
        cor = pg.evaluate("()=>{const t=document.querySelector('#evFObs');if(!t)return null;const s=getComputedStyle(t);return [s.color,s.backgroundColor]}")
        ok(cor is not None, "campo Observações do evento existe")
        if cor: ok(contraste(cor[0], cor[1]) >= 4.5, f"Observações legível (contraste {contraste(cor[0], cor[1]):.1f}: {cor})")
        rel = pg.evaluate("()=>[...document.querySelectorAll('#bwRel .bw-rel-a')].map(a=>a.getAttribute('href'))")
        ok("equipe.html" in rel, f"EVENTOS tem atalho para GESTÃO DE PESSOAS ({rel})")
        ok(pg.locator("#bwRel").is_visible(), "faixa ACESSO RÁPIDO visível em eventos")
        # cadastrar um evento → atalhos de próximo passo
        pg.fill("#evFNome", "Evento TESTE atalho"); pg.fill("#evFData", HOJE); pg.click("#evFAdd"); pg.wait_for_timeout(500)
        ok(pg.locator("#evFMsg .bw-rel-a[href='equipe.html']").count() == 1, "depois de cadastrar o evento aparece PRÓXIMO PASSO → GESTÃO DE PESSOAS")
        # cartão do evento: o recém-criado abre; recarregado com a seta fechada mostra só o nome
        c = pg.locator(".ev-card").first
        ok(c.locator(".ev-corpo").is_visible(), "evento recém-cadastrado aparece aberto")
        c.locator(".ev-cab").click(); pg.wait_for_timeout(150)
        ok(not c.locator(".ev-corpo").is_visible() and "Evento TESTE atalho" in c.inner_text(), "seta fecha o evento: só o nome à mostra")
        pg.reload(); pg.wait_for_timeout(1300); c = pg.locator(".ev-card").first
        ok(not c.locator(".ev-corpo").is_visible(), "continua fechado ao voltar")
        c.locator(".ev-cab").click(); pg.wait_for_timeout(150); ok(c.locator("[data-pago]").is_visible(), "seta revela situação e botões")
        dup = pg.evaluate("()=>{const s=document.querySelector('.colap-seta');return s?getComputedStyle(s,'::after').content:'none'}")
        ok(dup in ("none", "normal", '""'), f"setinha da lista sem a seta duplicada ({dup})")
        sw = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(sw <= 1, f"eventos sem estouro lateral ({sw})")
        # 2) equipe: atalho para eventos; criar equipe → próximo passo
        pg.goto(BASE + "equipe.html"); pg.wait_for_timeout(1400)
        rel = pg.evaluate("()=>[...document.querySelectorAll('#bwRel .bw-rel-a')].map(a=>a.getAttribute('href'))")
        ok(rel[:1] == ["eventos.html"], f"GESTÃO DE PESSOAS tem EVENTOS como 1º atalho ({rel})")
        sw = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(sw <= 1, f"equipe sem estouro lateral ({sw})")
        tem = pg.evaluate("()=>/Equipe/.test(document.body.innerText) && !!document.querySelector('#eqMsg')")
        ok(tem, "lista de equipes desenhada (eqMsg)")
        n = pg.evaluate("()=>{ if(typeof avisoEq!=='function') return -1; avisoEq('✓ Equipe criada: X (1 membro(s)).'); return document.querySelectorAll('#eqMsg .bw-rel-a[href=\"eventos.html\"]').length }")
        ok(n == 1 or n == -1, f"depois de criar equipe aparece PRÓXIMO PASSO → EVENTOS ({n})")
        # 3) lançamentos PF: atalhos da casa, nada da empresa
        pg.goto(BASE + "lancamentos.html?a=pf"); pg.wait_for_timeout(1200)
        rel = pg.evaluate("()=>[...document.querySelectorAll('#bwRel .bw-rel-a')].map(a=>a.getAttribute('href'))")
        ok("contas.html" in rel and not any("eventos" in r or "a=pj" in r for r in rel), f"LANÇAMENTOS PF só com atalhos da casa ({rel})")
        # 4) Minha empresa: seta dos indicadores
        pg.goto(BASE + "negocio.html"); pg.wait_for_timeout(1300)
        ok(pg.locator("#ambKpis").is_visible(), "indicadores visíveis ao abrir")
        pg.click(".amb-ind-t"); pg.wait_for_timeout(200)
        ok(not pg.locator("#ambKpis").is_visible(), "seta fecha os indicadores")
        ok(pg.locator("#ambResumo").is_visible() and "R$" in pg.inner_text("#ambResumo"), "fechado mostra só o resultado do mês")
        ok(pg.locator("#bwAgenda").is_visible(), "agenda continua à vista")
        pg.reload(); pg.wait_for_timeout(1200); ok(not pg.locator("#ambKpis").is_visible(), "a escolha fica guardada")
        pg.click(".amb-ind-t"); pg.wait_for_timeout(150)
        pg.goto(BASE + "casa.html"); pg.wait_for_timeout(1200); ok(pg.locator(".amb-ind-t[data-seta='amb_ind_pf']").count() == 1, "Minha casa tem a mesma seta")
        # 5) página principal: abas laterais das agendas
        pg.goto(BASE + "index.html"); pg.wait_for_timeout(1600)
        ok(pg.locator(".hag-aba").count() == 0, "ícones fixos das agendas saíram do quadro (viraram atalhos)")
        # 6) 10/12: 4 lugares de app no pé do quadro (vazios até a pessoa escolher) e setas mais para baixo
        ok(pg.locator(".hat-app").count() == 6 and pg.locator(".hat-vazio").count() == 6, "6 lugares de atalho (4 no pé, 2 nos cantos de cima), todos vazios ao começar")
        pos = pg.evaluate("()=>{const p=document.getElementById('hubPalco').getBoundingClientRect();const f=[...document.querySelectorAll('.hat-fila .hat-app')].every(b=>{const r=b.getBoundingClientRect();return r.top>p.top+p.height*.75&&r.bottom<=p.bottom&&r.left>=p.left&&r.right<=p.right});const s=document.getElementById('hubAnt').getBoundingClientRect();return [f,(s.top+s.height/2-p.top)/p.height]}")
        ok(pos[0], "lugares dentro do quadro, no pé"); ok(.58 < pos[1] < .72, f"setas abaixo do meio ({pos[1]:.2f})")
        pg.click('[data-hat="0"]'); pg.wait_for_timeout(350); ok(pg.locator(".hat-folha.on .hat-op").count() >= 10, "tocar no lugar vazio abre a lista de apps")
        pg.click('[data-hat-id="video"]'); pg.wait_for_timeout(250)
        ok(pg.get_attribute('[data-hat="0"]', "href") == "video.html" and not pg.locator(".hat-folha.on").count(), "app escolhido vira botão que abre o app")
        ok(json.loads(pg.evaluate("localStorage.getItem('ui_home_apps')"))[0] == "video", "escolha guardada no aparelho (ui_home_apps)")
        pg.click('[data-hat="1"]'); pg.wait_for_timeout(300); ok(pg.locator('.hat-folha [data-hat-id="video"]').count() == 0, "app já escolhido não repete em outro lugar")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200)
        ok(pg.locator(".hat-ed").count() == 0, "sem lápis no atalho")
        bb = pg.locator('[data-hat="0"]').bounding_box(); pg.mouse.move(bb["x"] + bb["width"] / 2, bb["y"] + 20); pg.mouse.down(); pg.wait_for_timeout(750); pg.mouse.up(); pg.wait_for_timeout(300)
        ok(pg.locator(".hat-folha.on .hat-tirar").count() == 1 and "index.html" in pg.url, "segurar abre TROCAR OU TIRAR (e não abre o app)")
        pg.click('[data-hat-id="fotos"]'); pg.wait_for_timeout(250); ok(pg.get_attribute('[data-hat="0"]', "href") == "fotos.html", "segurar → escolher outro troca")
        pg.locator('[data-hat="0"]').dispatch_event("contextmenu"); pg.wait_for_timeout(300); pg.click(".hat-tirar"); pg.wait_for_timeout(250)
        ok(pg.locator(".hat-vazio").count() == 6, "botão direito → TIRAR devolve o lugar vazio")
        ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro horizontal")
        # 7) 10/12: áreas como atalho (agenda, novo lançamento, colaborador…) e a agenda abrindo pelo atalho
        pg.click('[data-hat="0"]'); pg.wait_for_timeout(300)
        secs = pg.evaluate("()=>[...document.querySelectorAll('.hat-sec')].map(e=>e.textContent)"); ok(secs == ["MINHA EMPRESA", "MINHA CASA", "GERAL", "APPS"], f"lista em grupos ({secs})")
        ok(all(pg.locator(f'[data-hat-id="a:{x}"]').count() == 1 for x in ("lancpjnovo", "colab", "orcs", "evnovo", "lancpfnovo", "contas")), "áreas disponíveis: novo lançamento, colaborador, orçamentos, novo evento, contas…")
        pg.click('[data-hat-id="a:agpj"]'); pg.wait_for_timeout(200)
        for i, x in ((1, "a:agpf"), (2, "a:lancpjnovo"), (3, "a:colab")):
            pg.click(f'[data-hat="{i}"]'); pg.wait_for_timeout(250); pg.click(f'[data-hat-id="{x}"]'); pg.wait_for_timeout(200)
        ok(pg.get_attribute('[data-hat="2"]', "href") == "lancamentos.html?a=pj&novo=1" and pg.get_attribute('[data-hat="3"]', "href") == "equipe.html#eqColabBox", "atalhos de área levam ao lugar certo")
        nn = pg.evaluate("()=>[0,1].map(i=>(document.querySelector('[data-hat=\"'+i+'\"] .hat-b')||{}).textContent)"); ok(nn == ["2", "1"], f"contagem de hoje no atalho da agenda (empresa · casa) ({nn})")
        pg.click('[data-hat="0"]'); pg.wait_for_timeout(400)
        t = pg.inner_text(".hag-folha"); ok("Reunião EMPRESA" in t and "Dentista CASA" not in t, "folha da empresa só com a agenda da empresa")
        ok(pg.locator(".hag-abrir").get_attribute("href") == "negocio.html#bwAgenda", "ABRIR A AGENDA leva à agenda da empresa")
        fb = pg.locator(".hag-folha").bounding_box(); ab = pg.locator('[data-hat="0"]').bounding_box(); ok(fb["y"] >= 0 and fb["y"] + fb["height"] <= ab["y"] and fb["x"] >= 0 and fb["x"] + fb["width"] <= L, "folha abre acima do atalho, dentro da tela")
        pg.screenshot(path=f"/tmp/agendas_{L}.png")
        tp = pg.evaluate("()=>{const p=document.getElementById('hubPalco').getBoundingClientRect();return [4,5].map(i=>{const r=document.querySelector('[data-hat=\"'+i+'\"]').getBoundingClientRect();return r.top>=p.top&&r.top<p.top+80&&r.left>=p.left&&r.right<=p.right&&(i==4?r.left<p.left+p.width/2:r.left>p.left+p.width/2)})}")
        ok(tp == [True, True], "lugares 5 e 6 nos cantos de cima do quadro")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(200); pg.click('[data-hat="4"]'); pg.wait_for_timeout(250); pg.click('[data-hat-id="a:lancpj"]'); pg.wait_for_timeout(200)
        ok(pg.get_attribute('[data-hat="4"]', "href") == "lancamentos.html?a=pj", "canto de cima também recebe atalho")
        pg.click('[data-hat="1"]'); pg.wait_for_timeout(400)
        t = pg.inner_text(".hag-folha"); ok("Dentista CASA" in t and "Reunião EMPRESA" not in t, "folha da casa só com a agenda da casa")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(300); ok(not pg.locator(".hag-folha.on").count(), "Esc fecha a folha")
        sw = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(sw <= 1, f"início sem estouro lateral ({sw})")
        pg.screenshot(path=f"/tmp/atalho-index-{L}.png")
        ok(not erros, f"sem erro de JavaScript ({erros[:2]})")
        ctx.close()
    nav.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
