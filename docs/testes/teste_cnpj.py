#!/usr/bin/env python3
"""MEU CNPJ (16/12): dados da empresa salvos em neg_cnpj com antesDeSalvar, CNPJ conferido pelos dígitos, chaves Pix e contas (incluir, alterar,
excluir com confirmação), mensagem de recebimento no formato combinado, Pix copia e cola com CRC certo, WHATSAPP abre wa.me com o texto,
leitura do cartão CNPJ (grade rótulo/valor, dados FICTÍCIOS), texto malicioso não executa; 1280/390 sem erro e sem estouro.
Uso: python3 docs/testes/teste_cnpj.py"""
import http.server, json, os, socketserver, threading, urllib.parse
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8961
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
# cartão CNPJ fictício: rótulo em cima, valor embaixo, na mesma coluna (como o comprovante da Receita)
def L(y, *cols): return [{"s": s, "x": x, "y": y, "w": len(s) * 4, "p": 1} for x, s in cols]
ITENS = (L(715, (44, "NÚMERO DE INSCRIÇÃO"), (399, "DATA DE INSCRIÇÃO NO CNPJ")) + L(710, (158, "COMPROVANTE DE INSCRIÇÃO E DE SITUAÇÃO")) + L(706, (44, "11.222.333/0001-81"), (399, "02/03/2019")) +
         L(697, (44, "MATRIZ")) + L(677, (44, "NOME EMPRESARIAL"), (399, "DATA DE CONSTITUIÇÃO")) + L(668, (44, "PRODUTORA EXEMPLO LTDA"), (399, "02/03/2019")) +
         L(647, (44, "TÍTULO DO ESTABELECIMENTO (NOME DE FANTASIA)"), (464, "PORTE")) + L(638, (44, "********"), (464, "ME")) +
         L(617, (44, "CÓDIGO E DESCRIÇÃO DA ATIVIDADE ECONÔMICA PRINCIPAL")) + L(608, (44, "59.11-1-99 - Atividades de produção de vídeos não especificadas")) + L(599, (44, "anteriormente")) +
         L(578, (44, "CÓDIGO E DESCRIÇÃO DAS ATIVIDADES ECONÔMICAS SECUNDÁRIAS")) + L(569, (44, "74.20-0-04 - Filmagem de festas e eventos")) + L(560, (44, "90.01-9-06 - Atividades de sonorização e de iluminação")) +
         L(540, (44, "CÓDIGO E DESCRIÇÃO DA NATUREZA JURÍDICA")) + L(531, (44, "206-2 - Sociedade Empresária Limitada")) +
         L(510, (44, "LOGRADOURO"), (330, "NÚMERO"), (399, "COMPLEMENTO")) + L(501, (44, "R DAS FLORES"), (330, "100"), (399, "********")) +
         L(480, (44, "CEP"), (140, "BAIRRO/DISTRITO"), (290, "MUNICÍPIO"), (520, "UF")) + L(471, (44, "30.000-000"), (140, "CENTRO"), (290, "BELO HORIZONTE"), (520, "MG")) +
         L(450, (44, "ENDEREÇO ELETRÔNICO"), (330, "TELEFONE")) + L(441, (44, "CONTATO@EXEMPLO.COM.BR"), (330, "(31) 3333-0000")) +
         L(420, (44, "SITUAÇÃO CADASTRAL"), (430, "DATA DA SITUAÇÃO CADASTRAL")) + L(411, (44, "ATIVA"), (430, "02/03/2019")))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n=== {larg}px ===")
        ctx = b.new_context(viewport={"width": larg, "height": 900}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "termos.html"); pg.evaluate("()=>localStorage.clear()")
        pg.goto(BASE + "cnpj.html"); pg.wait_for_timeout(1500)
        pg.evaluate("""()=>{window.__salvou=[];window.BWSync=window.BWSync||{};var a=BWSync.antesDeSalvar;BWSync.antesDeSalvar=function(k,v,l){window.__salvou.push(k);return a?a.apply(this,arguments):undefined};
          window.__abriu=[];window.open=function(u){window.__abriu.push(u);return null};window.__xss=0}""")
        ok(pg.locator(".cj-vazio").is_visible(), "conta vazia: COMECE POR AQUI aparece")
        # leitura do cartão (conta pura)
        o = pg.evaluate("i=>BWCnpj.lerItens(i)", ITENS)
        ok(o.get("cnpj") == "11.222.333/0001-81" and o.get("razao") == "PRODUTORA EXEMPLO LTDA" and o.get("abertura") == "02/03/2019", "cartão: CNPJ, razão social e abertura lidos")
        ok("fantasia" not in o and o.get("porte") == "ME" and o.get("natureza") == "Sociedade Empresária Limitada", "cartão: fantasia ******** fica vazia; porte e natureza certos")
        ok(o.get("cnae", "").endswith("não especificadas anteriormente") and o.get("cnaes", "").count("\n") == 1, "cartão: atividade principal junta a linha quebrada; 2 secundárias")
        ok(o.get("logradouro") == "Rua das Flores" and o.get("numero") == "100" and "compl" not in o and o.get("bairro") == "Centro" and o.get("cidade") == "Belo Horizonte" and o.get("uf") == "MG" and o.get("cep") == "30000-000", "cartão: endereço coluna por coluna")
        ok(o.get("email") == "contato@exemplo.com.br" and o.get("tel") == "(31) 3333-0000" and o.get("situacao") == "Ativa", "cartão: e-mail, telefone e situação")
        # EMPRESA: ler o PDF (leitor simulado) → prévia → usar
        pg.click('[data-aba="empresa"]'); pg.wait_for_timeout(200)
        pg.evaluate("i=>{BWCnpj.lerPdf=function(){return Promise.resolve(BWCnpj.lerItens(i))}}", ITENS)
        pg.set_input_files("#cjPdf", {"name": "cartao.pdf", "mimeType": "application/pdf", "buffer": b"%PDF-1.4"}); pg.wait_for_timeout(400)
        ok(pg.locator("[data-lido]").count() >= 12 and pg.locator("#cjUsar").is_visible(), "LER O CARTÃO mostra o que achou, com caixinhas, antes de gravar")
        ok(pg.evaluate("()=>!localStorage.getItem('bw_neg_cnpj_v1')"), "nada é gravado antes do ✓ USAR ESTES DADOS")
        pg.uncheck('[data-lido="tel"]'); pg.click("#cjUsar"); pg.wait_for_timeout(300)
        d = pg.evaluate("()=>BWCnpj.dados()")
        ok(d.get("razao") == "PRODUTORA EXEMPLO LTDA" and not d.get("tel") and "neg_cnpj" in pg.evaluate("()=>window.__salvou"), "USAR grava em neg_cnpj com antesDeSalvar e respeita a caixinha desmarcada")
        # editar um campo + CNPJ errado acusa
        pg.fill('[data-c="ie"]', "Isento"); pg.dispatch_event('[data-c="ie"]', "change")
        pg.fill('[data-c="cnpj"]', "11222333000182"); pg.dispatch_event('[data-c="cnpj"]', "change"); pg.wait_for_timeout(150)
        ok(pg.locator(".cj-erro").is_visible(), "CNPJ com dígito errado é acusado")
        pg.fill('[data-c="cnpj"]', "11222333000181"); pg.dispatch_event('[data-c="cnpj"]', "change"); pg.wait_for_timeout(150)
        ok(pg.locator(".cj-erro").count() == 0 and pg.input_value('[data-c="cnpj"]') == "11.222.333/0001-81", "CNPJ certo é formatado e o aviso some")
        pg.fill('[data-c="fantasia"]', '<img src=x onerror="window.__xss=1">'); pg.dispatch_event('[data-c="fantasia"]', "change")
        # PIX E CONTAS
        pg.click('[data-aba="receb"]'); pg.wait_for_timeout(200)
        pg.click('[data-novo="pix"]'); pg.fill("#fpChave", "11.222.333/0001-82"); pg.click("#fpSalvar")
        ok("dígitos" in pg.inner_text("#fpMsg"), "chave Pix CNPJ com dígito errado é recusada")
        pg.fill("#fpChave", "11222333000181"); pg.fill("#fpBanco", "Sicoob"); pg.click("#fpSalvar"); pg.wait_for_timeout(250)
        pg.click('[data-novo="conta"]'); pg.fill("#fcBanco", "Sicoob"); pg.wait_for_timeout(100)
        ok(pg.input_value("#fcCod") == "756", "banco conhecido já traz o código (Sicoob = 756)")
        pg.fill("#fcAg", "0001"); pg.fill("#fcConta", "12.345-6"); pg.click("#fcSalvar"); pg.wait_for_timeout(250)
        d = pg.evaluate("()=>BWCnpj.dados()")
        ok(len(d["pix"]) == 1 and d["pix"][0]["chave"] == "11.222.333/0001-81" and len(d["contas"]) == 1 and d["contas"][0]["codigo"] == "756", "chave Pix e conta salvas na conta")
        pg.click('[data-ed^="conta:"]'); pg.fill("#fcConta", "54.321-0"); pg.click("#fcSalvar"); pg.wait_for_timeout(250)
        d = pg.evaluate("()=>BWCnpj.dados()"); ok(len(d["contas"]) == 1 and d["contas"][0]["conta"] == "54.321-0", "✎ ALTERAR muda a conta sem duplicar")
        # ENVIAR
        pg.click('[data-aba="enviar"]'); pg.wait_for_timeout(250)
        ok(pg.evaluate("()=>window.__xss") == 0 and "<img" in pg.inner_text(".cj-cartao"), "texto malicioso no nome aparece como texto e não executa")
        pg.click('[data-oque="receb"]'); pg.wait_for_timeout(150)
        pg.uncheck("[data-ckpix]"); pg.wait_for_timeout(100)
        t = pg.input_value("#cjTexto")
        esperado = "Aqui estão os dados da minha conta no Sicoob: 💰\n\n*PRODUTORA EXEMPLO LTDA*\nCNPJ: 11.222.333/0001-81\n\nBanco Sicoob: 756\nAgência/Cooperativa: 0001\nConta: 54.321-0\nTipo: Conta corrente"
        ok(t == esperado, "só a conta: mensagem no formato combinado (banco, agência/cooperativa, conta, tipo)")
        pg.check("[data-ckpix]"); pg.fill("#cjValor", "1.500,00"); pg.fill("#cjRef", "sinal do evento"); pg.check("#cjCola"); pg.wait_for_timeout(150)
        t = pg.input_value("#cjTexto"); cola = [l for l in t.split("\n") if l.startswith("000201")]
        ok("Valor: R$ 1.500,00" in t and "Referente a: sinal do evento" in t and "*Pix* (CNPJ): 11.222.333/0001-81" in t, "com Pix, valor e referência")
        ok(len(cola) == 1 and "540715" in cola[0] and "01141122233300018" in cola[0] and pg.evaluate("s=>BWCnpj.crc16(s.slice(0,-4))===s.slice(-4)", cola[0]) and pg.evaluate("()=>BWCnpj.crc16('123456789')") == "29B1", "Pix copia e cola: chave, valor 1500.00 e CRC16 certos")
        pg.fill("#cjFone", "(31) 99999-0000"); pg.click("#cjZap"); u = pg.evaluate("()=>window.__abriu[0]||''")
        ok(u.startswith("https://wa.me/5531999990000?text=") and "sinal do evento" in urllib.parse.unquote(u), "WHATSAPP abre o wa.me do número com a mensagem")
        pg.fill("#cjFone", ""); pg.fill("#cjTexto", "texto que eu mexi"); pg.click("#cjZap"); u = pg.evaluate("()=>window.__abriu[1]||''")
        ok(u == "https://wa.me/?text=" + urllib.parse.quote("texto que eu mexi", safe="!~*'()"), "sem número: abre para escolher o contato, com o texto editado")
        pg.click('[data-oque="emp"]'); pg.wait_for_timeout(150); t = pg.input_value("#cjTexto")
        ok(t.startswith("Seguem os dados da empresa: 🏢") and "Inscrição estadual: Isento" in t and "Endereço: Rua das Flores, 100" in t and "Pix" not in t, "DADOS DA EMPRESA: cadastro sem os dados bancários")
        pg.uncheck('[data-ckemp="end"]'); pg.wait_for_timeout(100); ok("Endereço" not in pg.input_value("#cjTexto"), "desmarcar o endereço tira da mensagem")
        pg.click('[data-oque="tudo"]'); pg.wait_for_timeout(150); t = pg.input_value("#cjTexto"); ok("Seguem os dados da empresa" in t and "Agência/Cooperativa: 0001" in t, "TUDO JUNTO: empresa + recebimento")
        pg.click(".cj-cartao [data-copia]"); pg.wait_for_timeout(200)
        # excluir pede confirmação e apaga
        pg.click('[data-aba="receb"]'); pg.click('[data-del^="pix:"]'); pg.wait_for_timeout(250)
        ok(len(pg.evaluate("()=>BWCnpj.dados().pix")) == 0, "✕ exclui a chave (com confirmação)")
        # recarregar: continua
        pg.reload(); pg.wait_for_timeout(1300)
        ok(pg.locator(".cj-cartao").is_visible() and "54.321-0" in json.dumps(pg.evaluate("()=>BWCnpj.dados()")), "recarregar: os dados continuam")
        for aba in ("enviar", "empresa", "receb"):
            pg.click(f'[data-aba="{aba}"]'); pg.wait_for_timeout(200)
            est = pg.evaluate("()=>document.documentElement.scrollWidth-document.documentElement.clientWidth")
            ok(est <= 1, f"aba {aba}: sem estouro ({est})")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0] if erros else ""))
        if larg == 1280:
            pg.goto(BASE + "negocio.html"); pg.wait_for_timeout(1200); ok(pg.locator('a.amb-principal[href="cnpj.html"]').is_visible(), "MINHA EMPRESA tem o botão MEU CNPJ")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("FALHAS: %d" % len(falhas) if falhas else "0 falhas"))
raise SystemExit(1 if falhas else 0)
