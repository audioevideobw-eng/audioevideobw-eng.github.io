import os
#!/usr/bin/env python3
"""Gera as páginas dos dois ECOSSISTEMAS (decisão do dono, 20/11/2026): negocio.html = MINHA EMPRESA (PJ, azul) e casa.html = MINHA CASA (PF, verde).
As duas saem do MESMO molde: números do mês (assets/ambiente.js), os botões LANÇAMENTOS e PAINEL FINANCEIRO do ambiente, a AGENDA própria
(assets/agenda.js, <div id="bwAgenda" data-amb="pj|pf">) e as ferramentas que fazem sentido ali. Os cartões (ícone + nome) vêm de cartoes.json.
Mudou ferramenta ou molde? Rode na raiz:  python3 docs/automacoes/gerar-ambientes.py   (nunca edite negocio.html / casa.html na mão)."""
import html, json, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
CART = json.load(open(os.path.join(AQUI, "cartoes.json"), encoding="utf8"))
V_CSS, V_LAYOUT, V_AGENDA, V_AMB = 62, 130, 7, 3   # 23/11: estavam velhos (36, 75, 1) — conferir com o index.html antes de gerar
import re as _re   # 23/12: o ?v= do layout e do css vem do index.html (o número fixo ficava velho e o vigia reclamava)
try:
    _ix = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "index.html"), encoding="utf-8").read()
    V_LAYOUT = int(_re.search(r"assets/layout\.js\?v=(\d+)", _ix).group(1)); V_CSS = int(_re.search(r"assets/brightway\.css\?v=(\d+)", _ix).group(1))
except Exception: pass

I_EMP = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>'
I_CASA = '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>'
I_LANC = '<path d="M4 8h13l-3-3M20 16H7l3 3"/>'
I_PAINEL = '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'


def cartao(href, nome=None, de=None, adm=False):
    c = CART[de or href]
    return ('      <a class="bw-tool-card%s" href="%s" title="%s">%s<span class="nome">%s</span></a>'
            % (" so-admin" if adm else "", href, html.escape(c["title"], quote=True), c["ico"], nome or c["nome"]))


ICO_SEC = {  # 30/11 (dono: "botões um do lado do outro, como combinado"): blocos lado a lado, ícone + nome + quantidade
    "gestao": '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
    "crm": '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
    "mkt": '<path d="M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    "invest": '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    "ferr": '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
}


def secao(chave, titulo, cartoes, fechada=True):
    ico = ICO_SEC[chave.split("-", 1)[1]]
    n = len([c for c in cartoes if "so-admin" not in c])
    return ('  <section class="amb-sec">\n    <h3 data-seta="%s2" data-seta-padrao="fechada"><span class="amb-sec-ico"><svg viewBox="0 0 24 24" aria-hidden="true">%s</svg></span>'
            '<span class="amb-sec-tit">%s</span><span class="amb-sec-cont">%d ferramenta%s</span></h3>\n    <div class="bw-grid">\n%s\n    </div>\n  </section>'
            % (chave, ico, titulo, n, "s" if n != 1 else "", "\n".join(cartoes)))


EXTRA_PJ = ('\n    <a class="amb-principal" href="indicadores.html" title="Ponto de equilíbrio, lucro, margens, serviços e clientes — no que apostar e o que melhorar.">'
            '<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg></span><span class="nome">INDICADORES DA EMPRESA</span></a>'
            '\n    <a class="amb-principal" href="fiscal.html" title="Regime, anexo, alíquota, pró-labore, competência × caixa e o link para a contabilidade preencher.">'
            '<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg></span><span class="nome">CONFIGURAÇÃO FISCAL</span></a>'
            '\n    <a class="amb-principal" href="cnpj.html" title="Os dados da empresa, as chaves Pix e a conta bancária — com ENVIAR pelo WhatsApp.">'
            '<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3M14 10h4.5M14 13.5h3"/></svg></span><span class="nome">MEU CNPJ</span></a>')
AMBIENTES = {
    "pj": dict(arquivo="negocio.html", titulo="Minha empresa — Brightway", h1="MINHA <b>EMPRESA</b>", selo="PJ · PESSOA JURÍDICA", outro="pf", outro_href="casa.html",
               outro_nome="IR PARA MINHA CASA", outro_ico=I_CASA, lanc="LANÇAMENTOS PJ",
               lanc_title="Tudo o que entra e sai da empresa: negócio, eventos, cachês da equipe e fixos.",
               painel_title="Receita, lucro, clientes e pagamentos de eventos da empresa.",
               secoes=[("emp-gestao", "GESTÃO DA EMPRESA", [cartao("eventos.html"), cartao("equipe.html"), cartao("propostas.html"), cartao("preco.html"),
                                                             cartao("leitor.html"), cartao("eventos.html#cliBox")], False),
                       ("emp-crm", "CRM · CLIENTES", [cartao("captacao.html"), cartao("captacao.html#agente"), cartao("captacao.html#colar"),
                                                     cartao("captacao.html#link"), cartao("resultados.html")], False),
                       ("emp-mkt", "MARKETING", [cartao(h) for h in ["reels.html", "promptia.html", "personagens.html", "video.html", "motion.html", "telas.html", "album3d.html", "3d.html", "criador.html", "presskit.html",
                                                                  "fotos.html", "gravador.html", "transcricao.html", "assistente.html#legenda", "assistente.html#ideias", "assistente.html#email"]], False),
                       ("emp-ferr", "FERRAMENTAS DA EMPRESA", [cartao("pdf.html"), cartao("assistente.html"), cartao("dados.html"), cartao("configadm.html", adm=True)], True)]),
    "pf": dict(arquivo="casa.html", titulo="Minha casa — Brightway", h1="MINHA <b>CASA</b>", selo="PF · PESSOA FÍSICA", outro="pj", outro_href="negocio.html",
               outro_nome="IR PARA MINHA EMPRESA", outro_ico=I_EMP, lanc="LANÇAMENTOS PF",
               lanc_title="Tudo o que entra e sai da casa: gastos e receitas da família, contas a pagar, reserva e investimentos.",
               painel_title="Receitas, contas, gastos e o que sobrou no mês da casa.",
               secoes=[("casa-gestao", "GESTÃO DA CASA", [cartao("orcamento.html"), cartao("contas.html"), cartao("reserva.html"),
                                                        cartao("leitor.html?d=conta", "LER CONTA", de="leitor.html")], False),
                       ("casa-invest", "INVESTIMENTOS", [cartao(h) for h in ["investimentos-painel.html", "invest.html", "cambio.html", "milhas.html", "meta.html",
                                                                          "comparador.html", "alertas.html", "recs.html", "noticias.html"]], False),
                       ("casa-ferr", "FERRAMENTAS DA CASA", [cartao("viagem.html"), cartao("calc.html"), cartao("pdf.html"), cartao("dados.html")], True)]),
}

MOLDE = '''<!DOCTYPE html>
<html lang="pt-BR" data-amb="{amb}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://cdn.sheetjs.com; worker-src 'self' blob: https://cdn.jsdelivr.net; connect-src 'self' data: blob: https://zdtnetplvdonogmdvarx.supabase.co wss://zdtnetplvdonogmdvarx.supabase.co https://cdn.jsdelivr.net https://cdn.sheetjs.com https://open.er-api.com https://olinda.bcb.gov.br https://raw.githubusercontent.com https://storage.googleapis.com https://huggingface.co https://*.huggingface.co https://*.hf.co https://tessdata.projectnaptha.com https://fonts.googleapis.com https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; frame-src 'self' blob: data: https://docs.google.com https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self'; manifest-src 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<style id="bwAntiMoldura">html{{display:none!important}}</style><script>(function(){{var ok=self===top;if(!ok){{try{{ok=top.location.origin===location.origin}}catch(e){{ok=false}}}}if(ok){{var s=document.getElementById("bwAntiMoldura");if(s)s.parentNode.removeChild(s)}}else{{try{{top.location.href=location.href}}catch(e){{}}}}}})();</script>
<script id="bwSocorro">(function(){{try{{var n=navigator.serviceWorker;if(!n)return;try{{n.getRegistration().then(function(r){{if(r&&r.update)r.update()}}).catch(function(){{}})}}catch(e){{}}var f=0;function s(){{if(f||navigator.onLine===false)return;f=1;var t=0;try{{t=+sessionStorage.getItem("bwSocorro")||0}}catch(e){{}}if(t>=2)return;try{{sessionStorage.setItem("bwSocorro",t+1)}}catch(e){{}}var p=[];try{{p.push(n.getRegistrations().then(function(a){{return Promise.all(a.map(function(r){{return r.unregister()}}))}}))}}catch(e){{}}try{{p.push(caches.keys().then(function(k){{return Promise.all(k.filter(function(x){{return x.indexOf("bw-ativos")===0}}).map(function(x){{return caches.delete(x)}}))}}))}}catch(e){{}}Promise.all(p).catch(function(){{}}).then(function(){{location.reload()}})}}addEventListener("error",function(e){{var a=e&&e.target;if(!a||a===window||!a.tagName)return;var u=a.src||a.href||"";if((a.tagName==="SCRIPT"||a.tagName==="LINK")&&u.indexOf(location.origin+"/")===0&&/\.(js|css)\?v=/.test(u)){{if(a.tagName==="LINK"){{try{{if(a.sheet&&a.sheet.cssRules.length)return}}catch(x){{}}}}if(window.__bwRec)return;s()}}}},true)}}catch(e){{}}}})();</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#06080D">
<link rel="icon" type="image/png" href="icons/favicon-64.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="Brightway">
<link rel="stylesheet" href="assets/brightway.css?v={v_css}">
<style>
.wrap{{max-width:1320px;margin:0 auto;padding:0 16px 120px}}
</style>
<script src="assets/modos.js?v=24"></script>
</head>
<body>
<header><div class="hd"><button id="btnVoltar" type="button" title="Voltar ao Início">‹</button><div id="userBox"></div></div></header>
<div class="wrap">
  <div class="amb-topo">
    <h1>{h1}</h1>
    <span class="amb-selo">{selo}</span>
    <a class="amb-troca" data-amb-cor="{outro}" href="{outro_href}"><svg viewBox="0 0 24 24" aria-hidden="true">{outro_ico}</svg>{outro_nome}</a>
  </div>
  <section class="amb-ind">
    <h3 class="amb-ind-t" data-seta="amb_ind_{amb}"><span>INDICADORES DO MÊS</span><span class="amb-ind-res" id="ambResumo"></span></h3>
    <div class="amb-kpis" id="ambKpis" aria-live="polite"></div>
  </section>
  <nav class="amb-principais" aria-label="Lançamentos e painel">
    <a class="amb-principal" href="lancamentos.html?a={amb}" title="{lanc_title}"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">{i_lanc}</svg></span><span class="nome">{lanc}</span></a>
    <a class="amb-principal" href="financeiro-painel.html?a={amb}" title="{painel_title}"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">{i_painel}</svg></span><span class="nome">PAINEL FINANCEIRO</span></a>{extra_principal}
  </nav>
  <div id="bwAgenda" data-amb="{amb}"></div>
  <div class="amb-secs">
{secoes}
  </div>
</div>
<script src="assets/layout.js?v={v_layout}"></script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.js" integrity="sha384-A97u3Qnt9GZHURO9YJZRe7VQgGUeFzcv6I1oIGnUTxQrCxnpQMwR0/G8F2zt9abZ" crossorigin="anonymous"></script>
<script src="assets/bw-sync.js?v=20261216b"></script>
<script src="assets/agenda.js?v={v_agenda}"></script>
<script src="assets/ambiente.js?v={v_amb}"></script>
<script>document.addEventListener("click",function(e){{var h=e.target.closest&&e.target.closest(".amb-sec>h3");if(!h||!h.classList.contains("fechada"))return;
  document.querySelectorAll(".amb-sec>h3:not(.fechada)").forEach(function(o){{if(o!==h)o.click();}});}},true);</script>
</body>
</html>
'''

for amb, a in AMBIENTES.items():
    pagina = MOLDE.format(extra_principal=(EXTRA_PJ if amb == "pj" else ""), amb=amb, v_css=V_CSS, v_layout=V_LAYOUT, v_agenda=V_AGENDA, v_amb=V_AMB, i_lanc=I_LANC, i_painel=I_PAINEL,
                          secoes="\n".join(secao(*s) for s in a["secoes"]), **{k: v for k, v in a.items() if k not in ("secoes", "arquivo")})
    open(os.path.join(RAIZ, a["arquivo"]), "w", encoding="utf8").write(pagina)
    print("✓", a["arquivo"], "gerado")
