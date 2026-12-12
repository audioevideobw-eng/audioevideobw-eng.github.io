#!/usr/bin/env python3
"""Teste local do ASSISTENTE COM AUTONOMIA (11/12/2026, dono: "quero o assistente esperto e com muita autonomia — ele disse que não
conseguiria tirar algo que estava agendado… deve ser capaz de abrir e executar tarefas no máximo possível").
Confere o tipo "mexer" (apagar, concluir, alterar o que JÁ EXISTE), sem IA (entendimento no aparelho) e com a IA simulada:
o item certo é achado entre tarefas, contas, gastos da casa, lançamentos do negócio e eventos; o cartão mostra o item e os parecidos;
nada muda antes do ✓ FAZER; apagar some da lista; concluir marca feito/pago; mudar troca dia e hora; evento não é apagado por aqui;
"apagar" não é automático nem com "lançar sem perguntar"; "abrir … e fazer …" guarda o comando e ele roda ao abrir a página.
Uso (na raiz): python3 docs/testes/teste_agente_mexer.py"""
import http.server, json, os, socketserver, sys, threading
from datetime import date, timedelta
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8941
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def stub(logado):
    sess = "{access_token:'t',user:{id:'u1',email:'teste@exemplo.com'}}" if logado else "null"
    return ("window.supabase={createClient:function(){const q={select(){return q},eq(){return q},neq(){return q},in(){return q},is(){return q},maybeSingle(){return q},"
            "order(){return q},limit(){return q},delete(){return q},upsert(){return q},insert(){return q},gt(){return q},gte(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};"
            "return {auth:{getSession:async()=>({data:{session:" + sess + "}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},"
            "from(){return q},rpc:async()=>({data:null,error:null}),channel(){return {on(){return this},subscribe(){return this}}},storage:{from(){return {list:async()=>({data:[]})}}}};}};")
IA = {"r": None}
def rota_de(logado):
    def rota(r):
        u = r.request.url
        if "functions/v1/bw-ia" in u:
            return r.fulfill(status=200, content_type="application/json", body=json.dumps({"texto": json.dumps(IA["r"]), "modelo": "simulado", "plano": "pro"}))
        if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
        if "supabase-js" in u: return r.fulfill(body=stub(logado), content_type="application/javascript")
        return r.abort()
    return rota
H = date.today(); d = lambda n: (H + timedelta(days=n)).isoformat()
QUI = d((3 - H.weekday()) % 7 or 7); SEX = d((4 - H.weekday()) % 7 or 7)
SEED = {"agenda_tarefas": [{"id": "tf_a", "titulo": "Reunião com a Golden", "data": QUI, "hora": "15:00", "cat": "reuniao", "rep": "", "feitos": []},
                           {"id": "tf_b", "titulo": "Dentista", "data": d(2), "hora": "09:00", "cat": "saude", "rep": "", "feitos": []},
                           {"id": "tf_c", "titulo": "Ligar para a Arte Eventos", "data": d(1), "hora": "", "cat": "trabalho", "rep": "", "feitos": []}],
        "casa_contas": [{"id": "cc_luz", "c0": "Energia (conta de luz)", "c1": "230", "c2": d(9), "c3": "Não"}, {"id": "cc_agua", "c0": "Água", "c1": "90", "c2": d(12), "c3": "Não"}],
        "casa_orcamento": [{"id": "co_m", "c0": "Mercado", "c1": "Alimentação", "c2": "Despesa", "c3": "80", "c4": H.isoformat()[:7], "data": H.isoformat()}],
        "neg_fluxo": [{"id": "fl_cabo", "c0": H.isoformat(), "c1": "Saída", "c2": "45", "c3": "Cabo HDMI"}, {"id": "fixo_x_2026", "c0": H.isoformat(), "c1": "Saída", "c2": "100", "c3": "Aluguel (fixo)"}],
        "neg_eventos": [{"id": "ev1", "nome": "Convenção Alfa", "data": d(20), "dataFim": d(21), "status": "Confirmado"}]}
SEMEAR = "(s)=>{for(const k in s) localStorage.setItem('bw_'+k+'_v1', JSON.stringify(s[k])); localStorage.setItem('ui_tour', JSON.stringify({visto:99,v:99})); }"
LER = "(k)=>JSON.parse(localStorage.getItem('bw_'+k+'_v1')||'[]')"
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for logado, larg in ((False, 1280), (True, 390)):
        print(f"\n=== {'IA simulada (logado)' if logado else 'sem IA (no aparelho)'} · {larg}px ===")
        cx = b.new_context(viewport={"width": larg, "height": 860}, service_workers="block"); pg = cx.new_page(); pg.route("**/*", rota_de(logado)); erros = []
        cx.add_init_script("window.__planoTeste='pro'; Object.defineProperty(window,'__bwPlano',{get(){return window.__planoTeste},set(v){},configurable:true});")
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "contas.html"); pg.evaluate(SEMEAR, SEED); pg.reload(); pg.wait_for_function("window.BWAgente&&window.BWLanca", timeout=15000); pg.wait_for_timeout(800)
        def pedir(txt, ia=None):
            IA["r"] = ia; pg.evaluate("t=>BWAgente.processar(t)", txt); pg.wait_for_timeout(1300)
        def cartao(): return pg.evaluate("()=>{const c=[...document.querySelectorAll('.bwg-ac')].pop(); if(!c) return null; const s=c.querySelector('[data-k=alvoK]'); return {h:c.querySelector('h4').textContent, txt:c.textContent, sel:s?s.value:'', ops:s?[...s.options].map(o=>o.textContent):[]};}")
        def fazer(): pg.evaluate("()=>{const b=[...document.querySelectorAll('.bwg-ac [data-g=lancar]')].pop(); b&&b.click();}"); pg.wait_for_timeout(500)
        # 1) apagar a reunião de quinta
        pedir("apaga a reunião com a Golden de quinta", {"acoes": [{"tipo": "mexer", "acao": "apagar", "alvo": "reunião com a Golden", "data": QUI}], "resposta": ""})
        c = cartao(); ok(c and "APAGAR" in c["h"] and c["sel"] == f"tf|tf_a|{QUI}", f"apagar: achou a Reunião com a Golden ({c and c['sel']})")
        ok(len(pg.evaluate(LER, "agenda_tarefas")) == 3, "nada some antes do ✓ FAZER")
        fazer(); ok(not any(t["id"] == "tf_a" for t in pg.evaluate(LER, "agenda_tarefas")), "✓ FAZER apagou a reunião")
        # 2) já paguei a luz
        pedir("já paguei a conta de luz", {"acoes": [{"tipo": "mexer", "acao": "concluir", "alvo": "conta de luz"}], "resposta": ""})
        c = cartao(); ok(c and c["sel"] == "cc|cc_luz", f"concluir: achou a conta de luz ({c and c['sel']})")
        fazer(); ok(next(x for x in pg.evaluate(LER, "casa_contas") if x["id"] == "cc_luz")["c3"] == "Sim", "conta de luz marcada como paga")
        # 3) passa o dentista para sexta às 10
        pedir("passa o dentista para sexta às 10", {"acoes": [{"tipo": "mexer", "acao": "alterar", "alvo": "dentista", "novo": {"data": SEX, "hora": "10:00"}}], "resposta": ""} )
        c = cartao(); ok(c and c["sel"].startswith("tf|tf_b"), "mudar: achou o Dentista")
        if not logado:   # sem IA: completa o novo dia/hora no cartão, como a pessoa faria
            pg.evaluate("([d,h])=>{const c=[...document.querySelectorAll('.bwg-ac')].pop(); const a=c.querySelector('[data-k=\"novo.data\"]'), b=c.querySelector('[data-k=\"novo.hora\"]'); if(a){a.value=d;a.dispatchEvent(new Event('change',{bubbles:true}));a.dispatchEvent(new Event('input',{bubbles:true}));} if(b){b.value=h;b.dispatchEvent(new Event('change',{bubbles:true}));b.dispatchEvent(new Event('input',{bubbles:true}));}}", [SEX, "10:00"])
        fazer(); t = next(x for x in pg.evaluate(LER, "agenda_tarefas") if x["id"] == "tf_b"); ok(t["data"] == SEX and t["hora"] == "10:00", f"dentista foi para sexta 10h ({t['data']} {t['hora']})")
        # 4) apagar o cabo (lançamento do negócio); linha automática não aparece
        pedir("apaga o lançamento do cabo HDMI", {"acoes": [{"tipo": "mexer", "acao": "apagar", "alvo": "cabo HDMI"}], "resposta": ""})
        c = cartao(); ok(c and c["sel"] == "fl|fl_cabo", "achou o lançamento Cabo HDMI")
        ok(c and not any("Aluguel (fixo)" in o for o in c["ops"]), "linha automática (fixo) não entra como opção")
        fazer(); ok(not any(x["id"] == "fl_cabo" for x in pg.evaluate(LER, "neg_fluxo")), "lançamento apagado")
        # 5) evento: concluir vale, apagar não
        pedir("apaga o evento convenção alfa", {"acoes": [{"tipo": "mexer", "acao": "apagar", "alvo": "Convenção Alfa"}], "resposta": ""})
        fazer(); ok(len(pg.evaluate(LER, "neg_eventos")) == 1, "evento NÃO é apagado pelo assistente (vai pela página)")
        pedir("conclui a convenção alfa", {"acoes": [{"tipo": "mexer", "acao": "concluir", "alvo": "Convenção Alfa"}], "resposta": ""})
        fazer(); ok(any(f["id"] == "ev|ev1|dia" for f in pg.evaluate(LER, "agenda_feitos")), "evento concluído na agenda")
        # 6) não achou: cartão explica
        pedir("apaga a reunião com o papa", {"acoes": [{"tipo": "mexer", "acao": "apagar", "alvo": "reunião com o papa"}], "resposta": ""})
        c = cartao(); ok(c and "Não achei" in c["txt"], "item que não existe: o cartão diz que não achou")
        # 7) apagar nunca é automático
        pg.evaluate("localStorage.setItem('ui_agente_auto','true')")
        pedir("apaga a água", {"acoes": [{"tipo": "mexer", "acao": "apagar", "alvo": "Água"}], "resposta": ""})
        ok(any(x["id"] == "cc_agua" for x in pg.evaluate(LER, "casa_contas")), "com 'lançar sem perguntar', apagar ainda espera o ✓")
        pg.evaluate("localStorage.removeItem('ui_agente_auto')")
        # 10) PRO: desfazer volta o que foi feito
        n0 = len(pg.evaluate(LER, "casa_contas"))
        pedir("apaga a água", {"acoes": [{"tipo": "mexer", "acao": "apagar", "alvo": "Água"}], "resposta": ""}); fazer()
        ok(len(pg.evaluate(LER, "casa_contas")) == n0 - 1, "apagou a água")
        pedir("desfaz", {"acoes": [{"tipo": "desfazer"}], "resposta": ""})
        ok(any(x["id"] == "cc_agua" for x in pg.evaluate(LER, "casa_contas")), "DESFAZER devolveu a conta de água")
        # 11) PRO: perguntas calculadas no aparelho
        pedir("quais caches a pagar", {"acoes": [{"tipo": "consulta", "fonte": "cache"}], "resposta": ""})
        ok("a pagar" in (cartao() or {}).get("txt", "") or "Nenhum" in (cartao() or {}).get("txt", ""), "pergunta de cachês respondida")
        pedir("quanto lucrei este mes", {"acoes": [{"tipo": "consulta", "fonte": "lucro", "periodo": "mes"}], "resposta": ""})
        ok("resultado" in (cartao() or {}).get("txt", ""), "pergunta de lucro respondida")
        if logado:
            # 12) PRO: evento, cachê e contato no formato das páginas
            pedir("cria o evento Show Teste dia 25", {"acoes": [{"tipo": "evento", "nome": "Show Teste", "data": QUI, "local": "Minascentro", "valor": 5000}], "resposta": ""})
            c = cartao(); ok(c and "EVENTO" in c["h"], "cartão de EVENTO")
            fazer(); evs = pg.evaluate(LER, "neg_eventos"); ev2 = next((e for e in evs if e["nome"] == "Show Teste"), None)
            ok(ev2 and ev2["local"] == "Minascentro" and ev2["contratado"] == "5000" and ev2["status"] == "Confirmado", "evento criado no formato da página EVENTOS")
            pedir("lança 300 de cachê pro Anderson no Show Teste, já paguei", {"acoes": [{"tipo": "cache", "colab": "Anderson", "evento": "Show Teste", "valor": 300, "pago": True}], "resposta": ""})
            fazer(); pg_ = pg.evaluate(LER, "neg_equipe_pagamentos"); cp = next((x for x in pg_ if x["colab"] == "Anderson"), None)
            ok(cp and cp["pago"] and cp["valor"] == 300 and cp.get("dataPag"), "cachê criado e pago (com o dia do pagamento)")
            ev2 = next(e for e in pg.evaluate(LER, "neg_eventos") if e["nome"] == "Show Teste")
            ok(any(g["id"] == "pag_" + str(cp["id"]) for g in ev2.get("gastos", [])), "cachê pago virou custo do evento")
            pedir("anota a Juliana da Cooperativa", {"acoes": [{"tipo": "contato", "nome": "Juliana", "empresa": "Cooperativa Exemplo", "servico": "Transmissão"}], "resposta": ""})
            fazer(); ok(any(l["nome"] == "Juliana" and l["etapa"] == "novo" for l in pg.evaluate(LER, "mkt_leads")), "contato entrou no funil")
            # 13) FREE: o que é do PRO vira o cartão para assinar e nada é gravado
            pg.evaluate("window.__planoTeste='free'")
            n1 = len(pg.evaluate(LER, "agenda_tarefas"))
            pedir("apaga a reunião de quinta", {"acoes": [{"tipo": "mexer", "acao": "apagar", "alvo": "Dentista"}], "resposta": ""})
            c = cartao(); ok(c and "PRO" in c["h"] and "ASSINAR" in c["txt"], "FREE: mexer mostra o cartão do PRO")
            ok(len(pg.evaluate(LER, "agenda_tarefas")) == n1, "FREE: nada mudou")
            pedir("cria evento", {"acoes": [{"tipo": "evento", "nome": "X", "data": QUI}], "resposta": ""})
            ok("PRO" in (cartao() or {}).get("h", ""), "FREE: evento é do PRO")
            pedir("quanto lucrei", {"acoes": [{"tipo": "consulta", "fonte": "lucro"}], "resposta": ""})
            ok("PRO" in (cartao() or {}).get("h", ""), "FREE: pergunta de lucro é do PRO")
            pedir("gastei 50 no mercado", {"acoes": [{"tipo": "gasto_casa", "descricao": "mercado", "valor": 50}], "resposta": ""})
            ok("PRO" not in (cartao() or {}).get("h", ""), "FREE: gasto básico continua liberado")
            pg.evaluate("window.__planoTeste='pro'")
        if logado:
            # 8) abrir e fazer: o comando fica guardado e roda na página aberta
            pg.evaluate("()=>{sessionStorage.setItem('bw_cmd_pend', JSON.stringify({t:'teste do comando', em:Date.now()}));}")
            pg.goto(BASE + "contas.html"); pg.evaluate("()=>{window.__bwCmds=[{id:'tst',nome:'Teste do comando',frases:['teste do comando'],fn:function(){window.__rodou=1;return {msg:'rodou'};}}]; if(window.BWComandos) BWComandos.registrar(window.__bwCmds);}")
            pg.wait_for_timeout(3500)
            ok(pg.evaluate("!!window.__rodou"), "abrir … e fazer …: o comando rodou ao chegar na página")
            # 9) a IA recebe o tipo mexer e a regra de autonomia
            sis = pg.evaluate("""async()=>{const of=window.fetch; let s=''; window.fetch=async function(u,o){ if(String(u).includes('bw-ia')){ s=JSON.parse(o.body).sistema; return new Response(JSON.stringify({texto:'{"acoes":[]}'}),{status:200}); } return of.apply(this,arguments); }; try{ await BWAgente.entender('oi'); } finally { window.fetch=of; } return s; }""")
            ok("mexer:" in sis and "AUTONOMIA" in sis and len(sis) < 6000, f"o texto da IA tem o tipo mexer e a regra de autonomia ({len(sis)} letras)")
        ok(not erros, "sem erro de JavaScript" + (": " + erros[0][:140] if erros else ""))
        cx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas)))
sys.exit(1 if falhas else 0)
