#!/usr/bin/env python3
"""Teste local do CONTROLE PELO CELULAR e da PRÉVIA EM OUTRA TELA do EDITOR DE VÍDEO (21/11).
O Supabase Realtime é SIMULADO por um barramento falso dentro da página (window.__BWControleCliente) — o "celular" é o mesmo barramento.
Confere: 📱 abre o painel com código de 6 letras, sem QR quando a internet falta (diz para usar o código), comando do celular toca/pausa,
anda e corta; (01/12) arrasta o take, mexe nos AJUSTES e abre as OPÇÕES do take; o PC devolve o tempo; ✕ DESLIGAR fecha; controle.html abre sem erro e ligada por ?c=; nada além do canal sai da página.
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
    for largura, altura in ((1280, 900), (390, 844), (844, 390)):   # 844×390 = celular DEITADO (o jeito pensado para o controle)
        print(f"\n=== {largura}px ===")
        FORA.clear(); ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 900); ctx.route("**/*", rota); ctx.add_init_script(BUS)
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
        # 01/12 19h: arrastar o take, AJUSTES e OPÇÕES pelo celular (os mesmos do editor)
        pg.evaluate("window.__aj=null;window.__menu=null;(()=>{const ch=__BWControleCliente.channel('bwc-'+BWControle.codigo());ch.on('broadcast',{event:'aj'},m=>{window.__aj=m.payload});ch.on('broadcast',{event:'menu'},m=>{window.__menu=m.payload});ch.subscribe();window.__chx=ch})()")
        pg.wait_for_timeout(400); pg.evaluate("(()=>{const P=__video.P();P.clips=P.clips.filter(c=>c.id!=='tx1');P.clips.push({id:'tx1',trilha:'tx',tipo:'texto',ini:0,dur:20,txt:'OI',fonte:'Inter',tam:10,cor:'#ffffff',fundo:'',x:0,y:0,op:100,fin:0,fout:0});__video.tudo()})()"); pg.wait_for_timeout(400)
        pg.evaluate("__video.sel('tx1');__cel.mandar('mover',{id:'tx1',t:7.5})"); pg.wait_for_timeout(400)
        ok(abs(pg.evaluate("__video.P().clips.find(c=>c.id==='tx1').ini") - 7.5) < 0.01, "ARRASTAR o take pelo celular muda o lugar dele no editor")
        pg.evaluate("(()=>{const P=__video.P();P.clips.push({id:'tx2',trilha:P.clips.find(c=>c.id==='tx1').trilha,tipo:'texto',ini:40,dur:5,txt:'B',fonte:'Inter',tam:10,cor:'#ffffff',fundo:'',x:0,y:0,op:100,fin:0,fout:0});__video.tudo()})()")
        pg.evaluate("__cel.mandar('mover',{id:'tx2',t:10})"); pg.wait_for_timeout(400); i2 = pg.evaluate("__video.P().clips.find(c=>c.id==='tx2').ini")
        ok(abs(i2 - 27.5) < 0.01, f"take solto em cima de outro encosta no lado mais perto ({i2})")
        pg.evaluate("__video.sel('tx1');__cel.mandar('aj',{})"); pg.wait_for_timeout(400); aj = pg.evaluate("window.__aj")
        ok(aj and any(g[0] == "texto" for g in aj["gs"]) and any(g[0] == "pos" for g in aj["gs"]), f"o editor manda os grupos de AJUSTES do take ({[g[0] for g in (aj or {}).get('gs', [])][:6]})")
        pg.evaluate("__cel.mandar('aj',{g:'pos'})"); pg.wait_for_timeout(400); aj = pg.evaluate("window.__aj"); op = [o for o in aj.get("it", []) if o["t"] == "r" and o["n"] == "Opacidade"]
        ok(len(op) == 1 and op[0]["a"] == 0 and op[0]["b"] == 100 and op[0]["v"] == 100, "o grupo traz as barras com nome, faixa e valor (Opacidade 0–100)")
        pg.evaluate(f"__cel.mandar('ajv',{{g:'pos',i:{op[0]['i'] if op else 0},v:40}})"); pg.wait_for_timeout(500)
        ok(pg.evaluate("__video.P().clips.find(c=>c.id==='tx1').op") == 40 and any(o["n"] == "Opacidade" and o["v"] == 40 for o in pg.evaluate("window.__aj").get("it", [])), "mexer a barra no celular muda o take no editor e volta o valor novo")
        pg.evaluate("__cel.mandar('aj',{g:'texto'})"); pg.wait_for_timeout(400); tx = [o for o in pg.evaluate("window.__aj").get("it", []) if o["t"] == "x" and o["n"] == "Texto"]
        pg.evaluate(f"__cel.mandar('ajv',{{g:'texto',i:{tx[0]['i'] if tx else 0},v:'<b>Olá</b>'}})"); pg.wait_for_timeout(400)
        ok(len(tx) == 1 and pg.evaluate("__video.P().clips.find(c=>c.id==='tx1').txt") == "<b>Olá</b>", "escrever o texto pelo celular muda o texto do take")
        ok("blob:" not in str(pg.evaluate("window.__aj")) and "data:" not in str(pg.evaluate("window.__aj")), "os ajustes não levam mídia nem endereço de arquivo")
        pg.evaluate("__cel.mandar('menu')"); pg.wait_for_timeout(400); mn = pg.evaluate("window.__menu"); nomes = [o["n"] for o in (mn or {}).get("it", [])]
        ok(mn and "Duplicar" in nomes and any(n.startswith(("Desativar", "Esconder")) for n in nomes) and not any(n.endswith("…") for n in nomes), f"o editor manda as OPÇÕES do take, sem as que abrem janela ({len(nomes)})")
        nq = pg.evaluate("__video.P().clips.length"); dup = [o["i"] for o in mn["it"] if o["n"] == "Duplicar"][0]; pg.evaluate(f"__cel.mandar('menuf',{{i:{dup}}})"); pg.wait_for_timeout(400)
        ok(pg.evaluate("__video.P().clips.length") == nq + 1, "DUPLICAR pelas opções do celular duplica o take"); pg.evaluate("__cel.mandar('desfazer')"); pg.wait_for_timeout(300)
        nq = pg.evaluate("__video.P().clips.length"); pg.evaluate("__cel.mandar('texto')"); pg.wait_for_timeout(300); ok(pg.evaluate("__video.P().clips.length") == nq + 1, "T TEXTO pelo celular põe um texto na agulha")
        nq = pg.evaluate("__video.P().clips.length"); pg.evaluate("__video.sel('tx1');__cel.mandar('bt',{n:'duplicar'})"); pg.wait_for_timeout(300); ok(pg.evaluate("__video.P().clips.length") == nq + 1, "botão DUPLICAR da faixa do celular duplica no editor"); pg.evaluate("__cel.mandar('bt',{n:'rm -rf'})")
        pg.evaluate("__chx.unsubscribe()")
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
        for sel, c, extra in (("#cortes [data-c=dividir]", "dividir", ""), ("#cortes [data-lado=ini]", "aparar", "&&c.lado==='ini'"), ("#cortes [data-lado=fim]", "aparar", "&&c.lado==='fim'"), ("#excluir", "apagar", ""), ("[data-c=desfazer]", "desfazer", "")):
            pg2.click(sel); pg2.wait_for_timeout(120); ok(pg2.evaluate(f"__cmds.some(c=>c.c==='{c}'{extra})"), f"botão {sel} manda {c}")
        pg2.evaluate("__cmds.length=0;const r=document.getElementById('rolo');r.dispatchEvent(new Event('pointerdown'));r.scrollLeft+=80"); pg2.wait_for_timeout(400)
        ok(pg2.evaluate("__cmds.some(c=>c.c==='ir'&&Math.abs(c.t-5.5)<0.2)"), "rolar a linha do tempo anda no vídeo do editor")
        pg2.click("#mudos button >> nth=0"); pg2.wait_for_timeout(150); ok(pg2.evaluate("__cmds.some(c=>c.c==='mutar'&&c.tr==='v1')"), "🔊 ao lado da camada manda tirar o som dela")
        # arrastar o take na página do celular
        pg2.evaluate("__ed.send({event:'estado',payload:{t:0,total:10,tocando:false}})"); pg2.wait_for_timeout(1100)
        bx = pg2.evaluate("(()=>{const k=[...document.querySelectorAll('#dentro .cl')].find(e=>e.dataset.id==='c3'),r=k.getBoundingClientRect();return [r.left+12,r.top+r.height/2,r.left]})()"); pps = pg2.evaluate("document.querySelector('#dentro .cl').getBoundingClientRect().width/4")
        pg2.evaluate("__cmds.length=0")
        if largura < 900:
            cdp = ctx.new_cdp_session(pg2); tp = lambda t, x, y: cdp.send("Input.dispatchTouchEvent", {"type": t, "touchPoints": ([] if t == "touchEnd" else [{"x": x, "y": y}])})
            tp("touchStart", bx[0], bx[1]); pg2.wait_for_timeout(420)
            for k in range(1, 7): tp("touchMove", bx[0] + k * 10, bx[1]); pg2.wait_for_timeout(30)
            tp("touchEnd", 0, 0)
        else:
            pg2.mouse.move(bx[0], bx[1]); pg2.mouse.down(); pg2.mouse.move(bx[0] + 30, bx[1], steps=4); pg2.mouse.move(bx[0] + 60, bx[1], steps=4); pg2.mouse.up()
        pg2.wait_for_timeout(300); mv = pg2.evaluate("__cmds.filter(c=>c.c==='mover')")
        ok(len(mv) == 1 and mv[0]["id"] == "c3" and abs(mv[0]["t"] - (1 + 60 / pps)) < 0.12, f"segurar e arrastar o take manda MOVER com o tempo novo ({mv})")
        ok(not pg2.evaluate("__cmds.some(c=>c.c==='ir')"), "arrastar o take não anda a agulha")
        # AJUSTES e OPÇÕES na página do celular
        pg2.evaluate("__cmds.length=0"); pg2.click("#btAj"); pg2.wait_for_timeout(200); ok(pg2.locator("#folha").is_visible() and pg2.evaluate("__cmds.some(c=>c.c==='aj')"), "⚙ AJUSTES abre a folha e pede a lista ao editor")
        pg2.evaluate("""__ed.send({event:'aj',payload:{sel:'c3',gs:[['pos','TAMANHO E POSIÇÃO'],['som','<i>SOM</i>']],g:'pos',it:[{t:'r',i:0,n:'Opacidade',a:0,b:100,p:1,v:100,o:'100%'},{t:'s',i:1,n:'Encaixe',v:'cobrir',ops:[['cobrir','Encher a tela'],['caber','Mostrar inteiro']]},
          {t:'b',i:2,n:'<img src=x onerror=window.__xss=2>',on:1},{t:'x',i:3,n:'Texto',v:'oi'},{t:'k',i:4,n:'Ligado',v:1},{t:'c',i:5,n:'Cor',v:'#ff0000'}]}})"""); pg2.wait_for_timeout(300)
        ok(pg2.locator("#foGs button").count() == 2 and pg2.locator("#foC input[type=range]").count() == 1 and pg2.locator("#foC select").count() == 1 and pg2.locator("#foC .fo-bts button").count() == 1, "a folha mostra os grupos e os campos que o editor mandou")
        ok(not pg2.evaluate("window.__xss") and pg2.locator("#folha img, #folha i").count() == 0, "nomes de ajuste maliciosos viram texto")
        pg2.evaluate("(()=>{const r=document.querySelector('#foC input[type=range]');r.value=35;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg2.wait_for_timeout(250)
        ok(pg2.evaluate("__cmds.some(c=>c.c==='ajv'&&c.g==='pos'&&c.i===0&&c.v===35)") and "35" in pg2.inner_text("#foC output"), "mexer a barra manda o valor ao editor")
        pg2.select_option("#foC select", "caber"); pg2.wait_for_timeout(150); ok(pg2.evaluate("__cmds.some(c=>c.c==='ajv'&&c.i===1&&c.v==='caber')"), "escolher numa lista manda a escolha")
        pg2.click("#foC .fo-bts button"); pg2.wait_for_timeout(150); ok(pg2.evaluate("__cmds.some(c=>c.c==='ajv'&&c.i===2)"), "botão do grupo manda o toque")
        pg2.click("#foGs button >> nth=1"); pg2.wait_for_timeout(150); ok(pg2.evaluate("__cmds.some(c=>c.c==='aj'&&c.g==='som')"), "trocar de grupo pede o grupo novo")
        fb = pg2.evaluate("(()=>{const r=document.getElementById('folha').getBoundingClientRect();return [r.left,r.right-innerWidth,r.bottom-innerHeight,r.top]})()"); ok(fb[0] >= 0 and fb[1] <= 0.5 and fb[2] <= 0.5 and fb[3] >= 44, f"a folha cabe na tela e deixa o alto à vista ({[round(x) for x in fb]})")
        pg2.click("#foFechar"); pg2.wait_for_timeout(100); pg2.evaluate("__cmds.length=0"); pg2.click("#btMenu"); pg2.wait_for_timeout(200)
        ok(pg2.locator("#folha").is_visible() and pg2.evaluate("__cmds.some(c=>c.c==='menu')"), "⋯ OPÇÕES abre a folha e pede as opções do take")
        pg2.evaluate("__ed.send({event:'menu',payload:{tit:'TEXTO',it:[{i:1,n:'Duplicar',ic:'⧉',off:0,p:0,sub:null},{i:4,n:'Duração (3 s)',ic:'⏱',off:0,p:0,sub:[{j:0,n:'1 s',off:0},{j:1,n:'2 s',off:0}]},{i:9,n:'Apagar',ic:'🗑',off:0,p:1,sub:null}]}})"); pg2.wait_for_timeout(250)
        ok(pg2.locator("#foC .fo-m").count() == 3, "as opções do take aparecem na folha")
        pg2.click("#foC .fo-m >> nth=0"); pg2.wait_for_timeout(120); ok(pg2.evaluate("__cmds.some(c=>c.c==='menuf'&&c.i===1&&c.j==null)"), "tocar numa opção manda fazer no editor")
        pg2.click("#foC .fo-m >> nth=1"); pg2.wait_for_timeout(120); pg2.click("#foC .fo-m.sub >> nth=1"); pg2.wait_for_timeout(120)
        ok(pg2.evaluate("__cmds.some(c=>c.c==='menuf'&&c.i===4&&c.j===1)"), "opção com lista abre e manda a escolha de dentro")
        pg2.click("#foFechar")
        # 01/12 19h44 (dono: "celular deitado e a imitação exata dos controles do dispositivo principal, só que sem a tela"): faixa de ferramentas igual à do editor
        nomes = pg2.evaluate("[...document.querySelectorAll('#faixa .va-f span')].map(e=>e.textContent)")
        ok(pg2.locator("#faixa .va-f.volta").count() == 1 and pg2.inner_text("#faixa .va-etq") == "TEXTO" and nomes[:1] == ["Dividir"] and "Posição" in nomes and "Volume" in nomes and nomes[-3:] == ["Duplicar", "Mais", "Excluir"], f"com um take escolhido a faixa mostra as ferramentas dele, como no editor ({nomes})")
        ok(not pg2.evaluate("window.__xss") and pg2.locator("#faixa img, #faixa i").count() == 0, "a faixa não executa nome vindo do editor")
        pg2.evaluate("__cmds.length=0"); pg2.click("#faixa [data-g=pos]"); pg2.wait_for_timeout(150); ok(pg2.locator("#folha").is_visible() and pg2.evaluate("__cmds.some(c=>c.c==='aj'&&c.g==='pos')"), "tocar numa ferramenta da faixa abre os ajustes daquele grupo")
        if largura > altura:
            lado = pg2.evaluate("(()=>{const f=document.getElementById('folha').getBoundingClientRect(),t=document.getElementById('tl').getBoundingClientRect();return [f.left-t.right,t.width,f.width]})()")
            ok(lado[0] >= -1 and lado[1] > 200, f"deitado, os ajustes abrem AO LADO e a linha do tempo continua à vista ({[round(x) for x in lado]})")
        pg2.click("#foFechar"); pg2.click("#faixa [data-n=duplicar]"); pg2.wait_for_timeout(120); ok(pg2.evaluate("__cmds.some(c=>c.c==='bt'&&c.n==='duplicar')"), "Duplicar da faixa manda o botão do editor")
        pg2.click("#faixa .volta"); pg2.wait_for_timeout(150); nomes0 = pg2.evaluate("[...document.querySelectorAll('#faixa .va-f span')].map(e=>e.textContent)")
        ok(pg2.evaluate("__cmds.some(c=>c.c==='sel'&&!c.id)") and nomes0[:4] == ["Texto", "Marcar entrada", "Marcar saída", "Ajustes"], f"‹ solta o take e a faixa volta às ferramentas do projeto ({nomes0})")
        pg2.click("#faixa [data-n=marcaE]"); pg2.wait_for_timeout(100); ok(pg2.evaluate("__cmds.some(c=>c.c==='bt'&&c.n==='marcaE')"), "Marcar entrada manda o botão do editor")
        pg2.click("[data-c=texto]"); pg2.wait_for_timeout(120); ok(pg2.evaluate("__cmds.some(c=>c.c==='texto')"), "T TEXTO manda pôr um texto")
        lay = pg2.evaluate("(()=>{const g=i=>document.getElementById(i).getBoundingClientRect(),t=g('tl'),c=g('cortes'),f=g('faixa'),p=document.querySelector('.ct-topo').getBoundingClientRect();return [p.bottom<=t.top+1,c.right<=t.left+1,t.bottom<=f.top+1,Math.round(t.height),Math.round(f.bottom-innerHeight)]})()")
        ok(lay[0] and lay[1] and lay[2] and lay[3] >= 150 and lay[4] <= 0, f"topo fino, ícones ao lado, linha do tempo no meio e faixa embaixo ({lay})")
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
