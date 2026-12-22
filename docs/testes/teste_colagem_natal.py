#!/usr/bin/env python3
"""NATAL E ANO NOVO na FOTO COLAGEM (22/12): modelos, grades, fundos e estilos novos desenham; os fogos ficam ATRÁS das fotos e a neve na frente; imagem parada já
sai com neve; personagem reage ao toque (e a colagem volta ao normal); toque no fundo solta fogo; item atrás das fotos não rouba o toque da foto; no vídeo o
personagem acena sozinho; ano feito de fotos; CARTÃO INTERATIVO em tela cheia e em arquivo .html que abre sozinho, sem nenhuma rede. 1280 e 390 px.
Uso (na raiz): python3 docs/testes/teste_colagem_natal.py"""
import os as _o
_A = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "teste_colagem.py"); _s = open(_A).read(); exec(_s[:_s.index("with sync_playwright() as p:")].replace("PORTA = 8879", "PORTA = 8872"))
import datetime, time
TMP2 = "/tmp/teste_colagem_natal"; os.makedirs(TMP2, exist_ok=True); hoje = datetime.date.today(); ANO = hoje.year + (1 if hoje.month >= 7 else 0)
PX = "(opt)=>{const L=__colagem,P=L.P(),W=400,H=Math.round(400*P.h/P.w);const c=L.render(W,H,opt),x=c.getContext('2d');return Array.from(x.getImageData(0,0,W,H).data)}"
def dif(a, b): return sum(1 for i in range(0, len(a), 4) if abs(a[i] - b[i]) + abs(a[i + 1] - b[i + 1]) + abs(a[i + 2] - b[i + 2]) > 40)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ==="); cel = largura < 500; FORA.clear(); erros = []
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=cel, accept_downloads=True); ctx.route("**/*", rota); pg = ctx.new_page()
        pg.on("pageerror", lambda e: erros.append(str(e))); pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=15000); pg.wait_for_timeout(700)
        ns = pg.evaluate("[__colagem.MODELOS.filter(m=>m.cat==='natal').length,__colagem.MODELOS.filter(m=>m.cat==='anonovo').length]"); ok(ns[0] >= 30 and ns[1] >= 16, f"modelos de Natal e de Ano Novo ({ns})")
        ok(pg.locator('#fcCats [data-cat="natal"]').count() == 1 and pg.locator('#fcCats [data-cat="anonovo"]').count() == 1, "assuntos NATAL e ANO NOVO na lista")
        if hoje.month in (11, 12, 1): ok(pg.evaluate("[...document.querySelectorAll('#fcCats [data-cat]')].slice(1,3).map(x=>x.dataset.cat).join()") == "natal,anonovo", "na época, eles abrem a lista")
        r = pg.evaluate("""()=>{const L=__colagem,o=[];const ids=new Set();L.MODELOS.forEach(m=>{if(ids.has(m.id))o.push('repetido '+m.id);ids.add(m.id)});
          L.MODELOS.filter(m=>m.cat==='natal'||m.cat==='anonovo').forEach(m=>{L.escolherModelo(m.id);const P=L.P();if(!L.LAYOUTS.some(l=>l.id===P.layout))o.push('grade '+m.id);
            (P.ades||[]).forEach(a=>{if(a.k==='ico'&&!BWConviteAnim.ITENS[a.e])o.push('ícone '+a.e)});(P.over||[]).forEach(e=>{if(!BWConviteAnim.EFEITOS[e])o.push('efeito '+e)});
            const W=540,H=Math.round(540*P.h/P.w);L.ver();L.render(W,H,{});L.render(W,H,{t:3});const g=L.geo();
            g.textos.forEach((t,i)=>{if(!t)return;const r=P.textos[i].r||0;const cx=t.x+t.w/2,cy=t.y+t.h/2;if(cx<.05||cx>.96||cy<.03||cy>.985)o.push('texto fora '+m.id+' '+P.textos[i].t.slice(0,14)+' '+[t.x,t.x+t.w,t.y,t.y+t.h].map(v=>v.toFixed(2)))});
            g.cels.forEach((c,i)=>{if(c&&(c.cx<.02||c.cx>.98||c.cy<.02||c.cy>.98))o.push('foto fora '+m.id)})});return o}"""); ok(not r, f"todos desenham, sem nome repetido nem texto fora do lugar ({r[:5]})")
        # neve na imagem parada; fogo atrás da foto
        pg.evaluate("__colagem.escolherModelo('nt-noel-espia')"); com = pg.evaluate(PX, {}); sem = pg.evaluate("(o)=>{const P=__colagem.P(),v=P.over;P.over=[];const r=(" + PX + ")(o);P.over=v;return r}", {}); ok(dif(com, sem) > 300, f"a neve sai também na imagem parada ({dif(com, sem)} pixels)")
        pg.evaluate("__colagem.escolherModelo('an-fogos')"); m = pg.evaluate("""()=>{const L=__colagem,P=L.P(),W=400,H=Math.round(400*P.h/P.w),v=P.over;const f=()=>L.render(W,H,{}).getContext('2d').getImageData(0,0,W,H).data;const a=f();P.over=[];const b=f();P.over=v;L.ver();const g=L.geo().cels[0];let d=0,n=0;
            for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,q=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40;if(!q)continue;(Math.abs(x/W-g.cx)<g.w*.45&&Math.abs(y/H-g.cy)<g.h*.45)?d++:n++}return [d,n]}"""); ok(m[0] == 0 and m[1] > 200, f"fogos aparecem no céu e nunca em cima da foto (em cima: {m[0]}, no céu: {m[1]})")
        # tocar no personagem
        def parar():
            pg.evaluate("(()=>{if(document.getElementById('fcTocar').textContent.includes('PAUSAR'))document.getElementById('fcTocar').click();document.getElementById('fcInicio').click()})()"); pg.wait_for_timeout(200)
        def toca(fx, fy):
            q = pg.evaluate("(()=>{const r=document.getElementById('fcCv').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); (pg.touchscreen.tap if cel else pg.mouse.click)(q[0] + fx * q[2], q[1] + fy * q[3])
        pg.evaluate("__colagem.escolherModelo('nt-casal-noel')"); pg.wait_for_timeout(300); parar(); foto = "document.getElementById('fcCv').toDataURL('image/jpeg',.6)"
        toca(.2, .82); pg.wait_for_timeout(450); v = pg.evaluate("__colagem.vivo()"); f1 = pg.evaluate(foto); pg.wait_for_timeout(300); f2 = pg.evaluate(foto); ok(v["itens"] == 1 and f1 != f2, f"tocar no Papai Noel faz ele acenar ({v})"); pg.screenshot(path=f"{TMP2}/{largura}-toque.png")
        pg.wait_for_timeout(2200); f3 = pg.evaluate(foto); pg.wait_for_timeout(300); ok(pg.evaluate("__colagem.vivo().itens") == 0 and f3 == pg.evaluate(foto), "depois da reação a tela descansa (não fica gastando bateria)")
        pg.evaluate("__colagem.escolherModelo('an-fogos')"); pg.wait_for_timeout(300); parar(); toca(.12, .06); pg.wait_for_timeout(250); ok(pg.evaluate("__colagem.vivo().toques") == 1, "tocar no céu solta um fogo ali"); pg.wait_for_timeout(1900)
        # item atrás não rouba o toque
        pg.evaluate("__colagem.escolherModelo('nt-arvore-14')"); pg.wait_for_timeout(300); parar(); g = pg.evaluate("(()=>{const c=__colagem.geo().cels[5];return [c.cx-c.w*.36,c.cy-c.h*.36]})()"); toca(*g); pg.wait_for_timeout(300); ok(pg.evaluate("__colagem.sel().cel") == 5, "tocar na foto escolhe a FOTO, não o pinheiro que está atrás"); pg.keyboard.press("Escape")
        # ano feito de fotos
        cores = pg.evaluate("(()=>{__colagem.escolherModelo('an-ano-fotos');return __colagem.P().textos.length})()"); parar(); d = pg.evaluate("(()=>{const L=__colagem,P=L.P(),W=400,H=500,x=L.render(W,H,{}).getContext('2d'),p=(a,b)=>[...x.getImageData(a,b,1,1).data].slice(0,3);return [p(60,275),p(330,275)]})()"); ok(ANO != 2027 or sum(d[0]) != sum(d[1]), f"o ano ({ANO}) aparece recortado nas fotos"); ok(str(ANO) in pg.evaluate("JSON.stringify(__colagem.MODELOS.filter(m=>m.cat==='anonovo'))"), f"textos com o ano certo ({ANO})")
        # acena sozinho no vídeo
        pg.evaluate("__colagem.escolherModelo('nt-casal-noel')"); parar(); s = pg.evaluate("""()=>{const L=__colagem,P=L.P(),T=L.tempos(P),W=400,H=500;let n=0;const o=BWConviteAnim.ITENS.papainoel,f=o.f;o.f=(x,t,r,c)=>{if(r>0)n++;f(x,t,r,c)};for(let t=0;t<T.dur;t+=.2)L.render(W,H,{t});o.f=f;return n}"""); ok(s >= 5, f"no vídeo o Papai Noel acena sozinho ({s} quadros)")
        # cartão em tela cheia
        if cel: pg.click("#fcPrev"); pg.wait_for_timeout(200)
        ok(pg.is_visible("#fcVivo"), "botão ✋ INTERATIVO à vista"); pg.click("#fcVivo"); pg.wait_for_selector(".fc-vivo canvas"); pg.wait_for_timeout(500); q = pg.evaluate("(()=>{const r=document.querySelector('.fc-vivo canvas').getBoundingClientRect(),b=document.querySelector('.fc-vbar').getBoundingClientRect();return [r.left,r.right,r.top,b.bottom,innerWidth,innerHeight]})()"); ok(q[0] >= 0 and q[1] <= q[4] + 1 and q[2] >= 0 and q[3] <= q[5], f"cartão e botões cabem na tela ({[round(v) for v in q]})"); pg.screenshot(path=f"{TMP2}/{largura}-cartao.png"); pg.click('.fc-vbar [data-v="som"]'); pg.wait_for_timeout(200); pg.click('.fc-vbar [data-v="x"]'); ok(pg.locator(".fc-vivo").count() == 0, "✕ fecha o cartão")
        # arquivo .html que abre sozinho
        if cel: pg.click("#fcVoltar")
        pg.click("#fcBaixar"); pg.wait_for_timeout(250); pg.locator("#fcVivoHtml").scroll_into_view_if_needed()
        with pg.expect_download() as dl: pg.click("#fcVivoHtml")
        arq = f"{TMP2}/cartao-{largura}.html"; dl.value.save_as(arq); kb = os.path.getsize(arq) // 1024; ok(dl.value.suggested_filename.endswith("-interativo.html") and kb < 6000, f"baixa o cartão interativo ({kb} KB)")
        c2 = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, offline=True); g2 = c2.new_page(); rede = []; e2 = []; g2.on("request", lambda r: rede.append(r.url[:60]) if not r.url.startswith(("file:", "data:", "blob:")) else None); g2.on("pageerror", lambda e: e2.append(str(e))); g2.goto("file://" + arq); g2.wait_for_function("window.__cartao", timeout=8000); g2.wait_for_timeout(500)
        a1 = g2.evaluate("document.getElementById('c').toDataURL('image/jpeg',.5)"); g2.wait_for_timeout(400); a2 = g2.evaluate("document.getElementById('c').toDataURL('image/jpeg',.5)"); z = g2.evaluate("(()=>{const r=document.getElementById('c').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()"); g2.touchscreen.tap(z[0] + z[2] * .8, z[1] + z[3] * .8); g2.wait_for_timeout(500); g2.screenshot(path=f"{TMP2}/arquivo-{largura}.png")
        ok(a1 != a2 and not rede and not e2, f"o arquivo abre SEM internet, se mexe e reage ao toque (rede: {rede}, erros: {e2})"); ok(g2.evaluate("getComputedStyle(document.getElementById('d')).opacity") != "1", "o aviso some no primeiro toque"); c2.close()
        pg.click("#fcFechar"); pg.evaluate("__colagem.escolherModelo('nt-car-natal')"); pg.wait_for_timeout(200); ok(not pg.is_visible("#fcVivo"), "no carrossel o cartão interativo não aparece")
        ok(pg.evaluate(SEM) <= 0 and not [u for u in FORA if "googletag" not in u and "/trends/" not in u][:1], f"sem estouro e nada sai do aparelho ({FORA[:2]})"); ok(not erros, f"sem erro de JS {erros[:2]}"); ctx.close()
    b.close()
print("\nFALHAS:" if falhas else "\nTUDO OK", falhas or "")
