#!/usr/bin/env python3
"""CONFIGURAÇÃO FISCAL (11/12): as contas batem com a conta à mão (anexo III 1ª faixa = 6%, ISS 33,5% da guia, nota de R$ 2.500 com ISS
retido = R$ 50,25 a menos; faixa 2 pela fórmula; Fator R manda para o V abaixo de 28%; alíquota fixa da contabilidade vence a tabela);
competência × caixa separa a nota do mês do dinheiro que caiu; SALVAR grava neg_fiscal com antesDeSalvar; o PRÓ-LABORE começa pela
configuração fiscal; o formulário do contador (contador.html) abre com o link, manda só a lista branca e mostra o fim; link inválido
não abre; 1280/390 sem erro e sem estouro. Uso: python3 docs/testes/teste_fiscal.py"""
import http.server, json, os, socketserver, threading, shutil
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8961
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
TOK = "abcdefghijklmnopqrstuvwx12345"
ENVIADO = {}
def rota(r):
    u = r.request.url
    if "/rest/v1/rpc/bw_fiscal_link_ler" in u:
        corpo = json.loads(r.request.post_data or "{}")
        if corpo.get("p_token") != TOK: return r.fulfill(status=200, content_type="application/json", body="null")
        return r.fulfill(status=200, content_type="application/json", body=json.dumps({"empresa": "EMPRESA TESTE LTDA", "atual": {"razao": "EMPRESA TESTE LTDA", "anexo": "III", "prolabore": "1.621,00"}}))
    if "/rest/v1/rpc/bw_fiscal_link_enviar" in u:
        ENVIADO.update(json.loads(r.request.post_data or "{}"))
        return r.fulfill(status=200, content_type="application/json", body="true")
    return r.continue_() if ("127.0.0.1" in u or u.startswith(("blob:", "data:", "about:"))) else r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
def perto(a, b): return abs(a - b) < 0.011
def lancar(p):
    try: return p.chromium.launch(args=["--no-sandbox"])
    except Exception:
        return p.chromium.launch(args=["--no-sandbox"], executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
with sync_playwright() as p:
    b = lancar(p)
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "termos.html"); pg.evaluate("()=>localStorage.clear()")
        hoje = pg.evaluate("()=>{var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}")
        pg.evaluate("""(ym)=>{localStorage.setItem('bw_neg_eventos_v1', JSON.stringify([
            {id:'e1', nome:'Show A', cliente:'Cliente A', data: ym+'-03', contratado:'5.000,00', recebido:'2449,75'},
            {id:'e2', nome:'Show B', cliente:'Cliente B', data: ym+'-05', contratado:'2500', recebido:'2500', issRetido:true},
            {id:'e3', nome:'Antigo', data:'2020-01-10', contratado:'1000', recebido:'0'}]))}""", hoje)
        pg.goto(BASE + "fiscal.html"); pg.wait_for_timeout(1800)
        if larg == 1280:
            F = lambda fn, *a: pg.evaluate("([fn,a])=>BWFiscal[fn].apply(null,a)", [fn, list(a)])
            BW = {"regime": "simples", "anexo": "III", "fatorR": False, "aliqModo": "auto", "rbt12": "", "issRetidoDeduz": True, "apuracao": "competencia"}
            A = F("aliquota", BW); ok(perto(A["ef"], 0.06) and perto(A["iss"], 0.335) and A["anexo"] == "III" and A["faixa"] == 1, "BW: anexo III direto, 1ª faixa, 6%, ISS 33,5% da guia")
            D = F("das", BW, 2500, 2500); ok(perto(D["deducaoIss"], 50.25) and perto(D["guia"], 99.75), "nota de R$ 2.500 com ISS retido: guia cai R$ 50,25 (150 → 99,75)")
            D = F("das", dict(BW, issRetidoDeduz=False), 2500, 2500); ok(perto(D["guia"], 150), "sem a regra do ISS retido: guia cheia R$ 150")
            A = F("aliquota", dict(BW, rbt12="300.000,00")); ok(perto(A["ef"], (300000 * 0.112 - 9360) / 300000) and A["faixa"] == 2, "RBT12 de 300 mil: 2ª faixa pela fórmula (8,08%)")
            A = F("aliquota", dict(BW, fatorR=True, rbt12="100000", folha12="20000")); ok(A["anexo"] == "V" and perto(A["ef"], 0.155), "Fator R 20% (< 28%): cai no anexo V, 15,5%")
            A = F("aliquota", dict(BW, fatorR=True, rbt12="100000", folha12="28000")); ok(A["anexo"] == "III", "Fator R 28%: fica no anexo III")
            A = F("aliquota", dict(BW, aliqModo="fixa", aliqFixa="7,3")); ok(perto(A["ef"], 0.073), "alíquota informada pela contabilidade vence a tabela")
            D = F("das", BW, 85000, 0, 80000); ok(perto(D["guiaServico"], 300) and perto(D["guiaProduto"], 3200) and perto(D["guia"], 3500), "serviço 5.000 × 6% + venda 80.000 × 4% (anexo I) = 3.500")
            D = F("das", dict(BW, anexoVenda="nao"), 85000, 0, 80000); ok(perto(D["guia"], 5100), "sem venda configurada: tudo como serviço (6%)")
            M2 = pg.evaluate("""()=>BWFiscal.mes([{nome:'Painel',data:'2026-12-02',dataNota:'2026-11-24',contratado:'80000',recebido:'40000',nat:'p',recProd:40000},{nome:'Inst',data:'2026-11-16',contratado:'5000',recebido:'0'}],[],[],'2026-11','2026-12-11')""")
            M3 = pg.evaluate("""()=>BWFiscal.mes([{nome:'Ev',data:'2026-11-05',contratado:'1950',recebido:'1950'}],[{id:'receita_1',c0:'2026-11-05',c1:'Entrada',c2:'1950'},{id:7,c0:'2026-11-04',c1:'Entrada',c2:'1200',c3:'Mensalidade'},{id:'fixo_9_2026-11-10',c0:'2026-11-10',c1:'Entrada',c2:'500'},{id:8,c0:'2026-11-12',c1:'Saída',c2:'300'}],[],'2026-11','2026-12-11')""")
            ok(perto(M3["faturado"], 3650), "receita lançada sem evento entra nas notas do mês; a cópia do evento não conta duas vezes")
            ok(perto(M2["faturado"], 85000) and perto(M2["produto"], 80000), "data da nota manda no mês (competência) e a venda é separada")
            P = F("prolabore", {"prolabore": "1.621,00", "inss": "11"}); ok(perto(P["inss"], 178.31) and perto(P["liquido"], 1442.69), "pró-labore 1.621: INSS 11% = 178,31, líquido 1.442,69")
            L = F("limpar", {"anexo": "X", "regime": "simples", "hack": "1", "razao": "a" * 500, "fatorR": "true"})
            ok("hack" not in L and "anexo" not in L and len(L["razao"]) == 160 and L["fatorR"] is True, "limpar: só a lista branca, opção inválida fora, texto cortado")
            M = pg.evaluate("(ym)=>BWFiscal.mes(JSON.parse(localStorage.getItem('bw_neg_eventos_v1')),[],[],ym,'9999-12-31')", hoje)
            ok(perto(M["faturado"], 7500) and perto(M["aReceber"], 2550.25) and perto(M["caixa"], 4949.75) and perto(M["issRetido"], 2500) and perto(M["abertoTotal"], 3550.25),
               "competência × caixa: notas 7.500, caiu 4.949,75, a receber 2.550,25 (+1.000 antigo em aberto)")
        txt = pg.inner_text("#fsCorpo").lower()
        ok("anexo e faixa" in txt and "competência × caixa" in txt and "notas do mês" in txt, "a tela mostra o resumo e a competência × caixa")
        pg.select_option('[data-fs="apuracao"]', "caixa"); pg.wait_for_timeout(300)
        ok("dinheiro cai (regime de caixa)" in pg.inner_text("#fsRes").lower(), "trocar para caixa muda a regra explicada na hora")
        pg.select_option('[data-fs="apuracao"]', "competencia")
        pg.fill('[data-fs="razao"]', "EMPRESA TESTE LTDA"); pg.click("#fsSM"); pg.wait_for_timeout(200)
        pg.fill('[data-fs="honorarios"]', "315"); pg.fill('[data-fs="escritorio"]', "Escritório X")
        ok(pg.evaluate("()=>localStorage.getItem('bw_neg_fiscal_v1')") is None, "mexer nos campos não grava nada antes de SALVAR")
        pg.click("#fsSalvar"); pg.wait_for_timeout(400)
        s = json.loads(pg.evaluate("()=>localStorage.getItem('bw_neg_fiscal_v1')") or "[]")
        v = s[0]["valor"] if s else {}
        ok(len(s) == 1 and v.get("razao") == "EMPRESA TESTE LTDA" and v.get("apuracao") == "competencia" and v.get("anexo") == "III" and v.get("origem") == "dono" and "1.621" in str(v.get("prolabore")), "SALVAR grava neg_fiscal com os campos")
        ok("neg_fiscal" in pg.evaluate("()=>BWSync.CHAVES.join(',')"), "neg_fiscal está nas CHAVES do bw-sync")
        larg_doc = pg.evaluate("()=>document.documentElement.scrollWidth"); ok(larg_doc <= larg + 1, f"sem estouro horizontal ({larg_doc} px)")
        pg.screenshot(path=f"/tmp/fiscal_cfg_{larg}.png", full_page=True)
        pg.click('[data-fsaba="link"]'); pg.wait_for_timeout(800)
        ok("entre na sua conta" in pg.inner_text("#fsCorpo").lower(), "LINK DO CONTADOR sem login: pede para entrar (nada é gerado só no aparelho)")
        pg.screenshot(path=f"/tmp/fiscal_{larg}.png", full_page=True)
        # o PRÓ-LABORE começa pela configuração fiscal
        pg.goto(BASE + "prolabore.html?aba=sim"); pg.wait_for_timeout(1500)
        ok(pg.input_value('[data-pl="as"]') == "6" and "configuração fiscal" in pg.inner_text("#plCorpo").lower(), "PRÓ-LABORE: alíquota 6% vem da configuração fiscal (e avisa)")
        # o formulário do contador
        pg.goto(BASE + "contador.html?t=" + TOK); pg.wait_for_timeout(1200)
        ok("EMPRESA TESTE LTDA" in pg.inner_text("#tNome") and pg.input_value('[data-fs="prolabore"]') == "1.621,00", "contador.html abre com o nome da empresa e a configuração do link")
        pg.select_option('[data-fs="apuracao"]', "competencia"); pg.fill('[data-fs="honorarios"]', "315"); pg.fill('[data-fs="aliqFixa"]', "6")
        pg.click("#enviar"); pg.wait_for_timeout(300)
        ok("nome" in pg.inner_text("#aviso").lower() and not ENVIADO, "sem o nome de quem preencheu não envia")
        pg.fill("#quem", "Contadora Teste — Escritório X"); pg.click("#enviar"); pg.wait_for_timeout(800)
        d = ENVIADO.get("p_dados", {})
        ok(ENVIADO.get("p_token") == TOK and d.get("honorarios") == "315" and d.get("apuracao") == "competencia" and set(d) <= set(pg.evaluate("()=>BWFiscal.CAMPOS.map(c=>c.k)")), "envia token + só os campos da lista branca")
        ok("enviado" in pg.inner_text("#corpo").lower(), "mostra ENVIADO no fim")
        larg_doc = pg.evaluate("()=>document.documentElement.scrollWidth"); ok(larg_doc <= larg + 1, f"contador.html sem estouro ({larg_doc} px)")
        pg.screenshot(path=f"/tmp/contador_{larg}.png", full_page=True)
        ENVIADO.clear()
        pg.goto(BASE + "contador.html?t=outrotokenqualquer1234567890"); pg.wait_for_timeout(800)
        ok("vencido ou desligado" in pg.inner_text("#corpo").lower(), "token desconhecido: não abre o formulário")
        pg.goto(BASE + "contador.html?t=x"); pg.wait_for_timeout(300)
        ok("incompleto" in pg.inner_text("#corpo").lower(), "token mal formado: link incompleto")
        ok(not erros, "nenhum erro de JavaScript" + (": " + "; ".join(erros[:3]) if erros else ""))
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ teste_fiscal: 0 falhas" if not falhas else f"❌ teste_fiscal: {len(falhas)} falha(s)"))
raise SystemExit(1 if falhas else 0)
