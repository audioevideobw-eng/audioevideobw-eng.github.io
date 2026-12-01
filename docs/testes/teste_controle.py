#!/usr/bin/env python3
"""Teste local do CONTROLE PELO CELULAR e da PRÉVIA EM OUTRA TELA do EDITOR DE VÍDEO (21/11).
O Supabase Realtime é SIMULADO por um barramento falso dentro da página (window.__BWControleCliente) — o "celular" é o mesmo barramento.
Confere: 📱 abre o painel com código de 6 letras, sem QR quando a internet falta (diz para usar o código), comando do celular toca/pausa,
anda e corta; o PC devolve o tempo; ✕ DESLIGAR fecha; controle.html abre sem erro e ligada por ?c=; nada além do canal sai da página.
1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_controle.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa: selo SRI fora só no servidor de teste (23/11)
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8867
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {}}}}}};"
BUS = """window.__bus={};window.__BWControleCliente={channel(n){const ch={n,h:{},on(t,f,cb){ch.h[f.event]=cb;return ch},subscribe(cb){(__bus[n]=__bus[n]||[]).push(ch);cb&&cb('SUBSCRIBED');return ch},
 send(m){(__bus[n]||[]).forEach(o=>{if(o!==ch&&o.h[m.event])o.h[m.event]({payload:m.payload})})},unsubscribe(){__bus[n]=(__bus[n]||[]).filter(o=>o!==ch)}};return ch},removeChannel(){}};
window.__celular=(cod)=>{const ch=__BWControleCliente.channel('bwc-'+cod);ch.on('broadcast',{event:'estado'},m=>{window.__estado=m.payload});ch.on('broadcast',{event:'linha'},m=>{window.__linha=m.payload});ch.subscribe();return {mandar:(c,x)=>ch.send({type:'broadcast',event:'cmd',payload:Object.assign({c},x||{})})}};"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"; FORA = []
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    FORA.append(u); return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        FORA.clear(); ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500); ctx.route("**/*", rota); ctx.add_init_script(BUS)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(400)
        pg.evaluate("(()=>{const P=__video.P();P.clips.push({id:'tx1',trilha:'tx',tipo:'texto',ini:0,dur:20,txt:'OI',fonte:'Inter',tam:10,cor:'#ffffff',fundo:'',x:0,y:0,op:100,fin:0,fout:0});__video.tudo()})()")
        bt = pg.locator("#veCelular"); ok(bt.count() == 1, "botão 📱 CONTROLE PELO CELULAR no editor")
        pg.evaluate("document.getElementById('veCelular').click()"); pg.wait_for_selector("#bwcPainel", timeout=5000); pg.wait_for_timeout(600)
        cod = pg.inner_text("#bwcCodigo").strip(); ok(len(cod) == 6 and cod.isalnum(), f"painel com o código de 6 letras ({cod})")
        ok("Sem QR" in pg.inner_text("#bwcQr") or pg.locator("#bwcQr img").count() == 1, "sem internet para o QR, o painel manda usar o código")
        r = pg.evaluate("document.getElementById('bwcPainel').getBoundingClientRect().right") ; ok(r <= largura, "o painel cabe na tela")
        pg.evaluate(f"window.__cel=__celular('{cod}');__cel.mandar('alternar')"); pg.wait_for_timeout(500)
        ok(pg.evaluate("__video.tocando()"), "TOCAR pelo celular faz o editor tocar")
        ok("CELULAR LIGADO" in pg.text_content("#bwcEstado"), "o painel mostra CELULAR LIGADO")
        # 01/12: ligou o celular → o QR/código SOME e fica só um selo pequeno; tocar no selo mostra de novo
        cx = pg.evaluate("(()=>{const r=document.getElementById('bwcPainel').getBoundingClientRect();return [r.width,r.height]})()")
        ok(pg.locator("#bwcMini").is_visible() and not pg.locator("#bwcQr").is_visible() and cx[0] < 110 and cx[1] < 50, f"ao conectar, o painel do código some e fica um selo pequeno ({cx})")
        pg.evaluate("__cel.mandar('pausar')"); pg.wait_for_timeout(300); ok(not pg.evaluate("__video.tocando()"), "PAUSAR pelo celular")
        pg.evaluate("__cel.mandar('ir',{t:5});__cel.mandar('passo',{d:1})"); pg.wait_for_timeout(700)
        ok(abs(pg.evaluate("__video.T()") - 6) < 0.05, "arrastar a agulha e +1 s pelo celular mexem no editor")
        est = pg.evaluate("window.__estado"); ok(est and abs(est["t"] - 6) < 0.05 and est["total"] >= 20, f"o editor devolve o tempo ao celular ({est})")
        n = pg.evaluate("__video.P().clips.length"); pg.evaluate("__video.sel('tx1');__cel.mandar('dividir')"); pg.wait_for_timeout(400)
        ok(pg.evaluate("__video.P().clips.length") == n + 1, "✂ CORTAR AQUI pelo celular divide o take na agulha")
        pg.evaluate("__cel.mandar('desfazer')"); pg.wait_for_timeout(400); ok(pg.evaluate("__video.P().clips.length") == n, "↶ DESFAZER pelo celular")
        # 01/12: a linha do tempo vai para o celular (camadas, nome curto e tempos) e ele escolhe, corta e exclui
        pg.evaluate("__cel.mandar('linha')"); pg.wait_for_timeout(700); ln = pg.evaluate("window.__linha")
        ok(ln and any(t[0] == "tx" for t in ln["tr"]) and any(c[0] == "tx1" and c[3] == 20 and c[4] == "OI" for c in ln["cl"]), "o editor manda o desenho da linha do tempo (camada e take com nome e tempos)")
        ok("mid" not in str(ln) and "blob:" not in str(ln) and "data:" not in str(ln), "o desenho não leva mídia nem endereço de arquivo")
        pg.evaluate("__video.sel(null);__cel.mandar('sel',{id:'tx1'})"); pg.wait_for_timeout(400); ok(pg.evaluate("(__video.selAtual()||{}).id") == "tx1", "tocar num take no celular escolhe o take no editor")
        pg.wait_for_timeout(600); ok(pg.evaluate("window.__linha.sel") == "tx1", "o celular recebe qual take está escolhido")
        pg.evaluate("__cel.mandar('ir',{t:6});"); pg.wait_for_timeout(300); pg.evaluate("__cel.mandar('aparar',{lado:'fim'})"); pg.wait_for_timeout(500)
        ok(abs(pg.evaluate("__video.P().clips.filter(c=>c.id==='tx1')[0].dur") - 6) < 0.05, "CORTAR FIM pelo celular corta o take na agulha")
        pg.evaluate("__cel.mandar('ir',{t:2});"); pg.wait_for_timeout(300); pg.evaluate("__cel.mandar('aparar',{lado:'ini'})"); pg.wait_for_timeout(500)
        ok(abs(sum(pg.evaluate("__video.P().clips.filter(c=>c.trilha==='tx').map(c=>c.dur)")) - 4) < 0.05, "CORTAR COMEÇO pelo celular tira o começo até a agulha")
        pg.evaluate("__cel.mandar('mutar',{tr:'v1'})"); pg.wait_for_timeout(300); ok(pg.evaluate("__video.trMuda('v1')"), "🔇 pelo celular tira o som da camada"); pg.evaluate("__cel.mandar('mutar',{tr:'v1'})")
        sid = pg.evaluate("(__video.selAtual()||{}).id"); pg.evaluate("__cel.mandar('apagar')"); pg.wait_for_timeout(400)
        ok(sid and pg.evaluate(f"__video.P().clips.every(c=>c.id!=='{sid}')"), "🗑 EXCLUIR pelo celular apaga o take escolhido")
        pg.evaluate("__cel.mandar('desfazer')"); pg.wait_for_timeout(300)
        pg.click("#bwcAbrir"); pg.wait_for_timeout(200); ok(pg.locator("#bwcQr").is_visible() and pg.locator("#bwcCodigo").is_visible(), "tocar no selo mostra o código de novo")
        pg.click("#bwcFechar"); pg.wait_for_timeout(300); ok(pg.locator("#bwcPainel").count() == 0 and pg.evaluate("Object.values(__bus).every(a=>a.length<=1)"), "✕ DESLIGAR fecha o painel e sai do canal")
        ok(not erros, "editor sem erro de JavaScript" + (": " + "; ".join(erros[:3]) if erros else ""))
        # página do celular
        pg2 = ctx.new_page(); e2 = []; pg2.on("pageerror", lambda e: e2.append(str(e)))
        pg2.goto(BASE + "controle.html"); pg2.wait_for_timeout(500)
        ok(pg2.locator("#codigo").is_visible() and not pg2.locator("#cxControle").is_visible(), "controle.html pede o código")
        pg2.fill("#codigo", "ab12"); pg2.click("#ligar"); ok(pg2.locator("#cxCodigo").is_visible(), "código curto é recusado")
        pg2.goto(BASE + "controle.html?c=XYZ234"); pg2.wait_for_timeout(500)
        ok(pg2.locator("#cxControle").is_visible() and "PROCURANDO" in pg2.inner_text("#estadoTxt").upper(), "aberta pelo link ?c= já liga e procura o editor")
        pg2.evaluate("window.__cmds=[];const ed=__BWControleCliente.channel('bwc-XYZ234');ed.on('broadcast',{event:'cmd'},m=>__cmds.push(m.payload));ed.subscribe();window.__ed=ed")
        pg2.evaluate("__ed.send({event:'estado',payload:{t:3.5,total:10,tocando:false}})"); pg2.wait_for_timeout(300)
        ok("0:03,5" in pg2.inner_text("#tempo") and "LIGADO" in pg2.inner_text("#estadoTxt"), "recebe o tempo do editor")
        pg2.evaluate("__ed.send({event:'estado',payload:{t:3.5,total:10,tocando:true}})"); pg2.wait_for_timeout(200)
        ok(pg2.evaluate("document.getElementById('tocar').classList.contains('on')"), "tocando, o botão vira PAUSAR")
        pg2.evaluate("__ed.send({event:'estado',payload:{t:3.5,total:10,tocando:false}})")
        pg2.evaluate("""__ed.send({event:'linha',payload:{sel:'',tr:[['v1','VÍDEO','#4C8DFF',0,'v'],['tx','TEXTO','#FFB547',0,'t'],['a1','SOM','#12B76A',1,'a']],
          cl:[['c1',0,0,4,'take1.mp4',0],['c2',0,4,6,'<img src=x onerror=window.__xss=1>',0],['c3',1,1,3,'Olá',0],['c4',2,0,10,'trilha.mp3',0]]}})"""); pg2.wait_for_timeout(400)
        ok(pg2.locator("#dentro .fx").count() == 3 and pg2.locator("#dentro .cl").count() == 4 and not pg2.locator("#vazio").is_visible(), "a linha do tempo inteira aparece: 3 camadas e 4 takes")
        ok(not pg2.evaluate("window.__xss") and pg2.locator("#dentro img").count() == 0, "nome de take malicioso vira texto (nada executa)")
        cb = pg2.evaluate("(()=>{const a=[...document.querySelectorAll('#dentro .cl')].map(e=>e.getBoundingClientRect());return [a[0].width,a[1].left-a[0].left,a[3].width/a[0].width]})()")
        ok(abs(cb[0] - cb[1]) < 1.5 and abs(cb[2] - 2.5) < 0.05, f"takes no lugar e no tamanho certos ({[round(x, 1) for x in cb]})")
        ag = pg2.evaluate("(()=>{const r=document.getElementById('rolo'),c=document.querySelector('#dentro .cl').getBoundingClientRect(),t=document.getElementById('tl').getBoundingClientRect();return (t.left+t.width/2-c.left)/c.width*4})()")
        ok(abs(ag - 3.5) < 0.15, f"a agulha parada no meio marca o tempo do editor ({ag:.2f} s)")
        pg2.evaluate("document.querySelectorAll('#dentro .cl')[2].click()"); pg2.wait_for_timeout(200)
        ok(pg2.evaluate("__cmds.some(c=>c.c==='sel'&&c.id==='c3')") and pg2.locator("#dentro .cl.on").count() == 1, "tocar num take escolhe e avisa o editor")
        for sel, c, extra in (("[data-c=dividir]", "dividir", ""), ("[data-lado=ini]", "aparar", "&&c.lado==='ini'"), ("[data-lado=fim]", "aparar", "&&c.lado==='fim'"), ("#excluir", "apagar", ""), ("[data-c=desfazer]", "desfazer", "")):
            pg2.click(sel); pg2.wait_for_timeout(120); ok(pg2.evaluate(f"__cmds.some(c=>c.c==='{c}'{extra})"), f"botão {sel} manda {c}")
        pg2.evaluate("__cmds.length=0;const r=document.getElementById('rolo');r.dispatchEvent(new Event('pointerdown'));r.scrollLeft+=80"); pg2.wait_for_timeout(400)
        ok(pg2.evaluate("__cmds.some(c=>c.c==='ir'&&Math.abs(c.t-5.5)<0.2)"), "rolar a linha do tempo anda no vídeo do editor")
        pg2.click("#mudos button >> nth=0"); pg2.wait_for_timeout(150); ok(pg2.evaluate("__cmds.some(c=>c.c==='mutar'&&c.tr==='v1')"), "🔊 ao lado da camada manda tirar o som dela")
        fora = pg2.evaluate("[...document.querySelectorAll('#cxControle .ic,#tocar')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.bottom>innerHeight+1)}).length")
        ok(fora == 0, f"todos os botões do controle cabem na tela ({fora} fora)")
        sw = pg2.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth"); ok(sw <= 0, f"controle.html sem estouro lateral ({sw})")
        ok(not e2, "controle.html sem erro de JavaScript" + (": " + "; ".join(e2[:3]) if e2 else ""))
        ok(all("qrcode-generator" in u or "supabase" in u for u in FORA), "nada sai da página além do QR e do canal" + (": " + ", ".join(FORA[:3]) if FORA else ""))
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
raise SystemExit(1 if falhas else 0)
