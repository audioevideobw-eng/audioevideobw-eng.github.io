"""COR AVANÇADA — nós novos de 08/12: COR DE UM ASSUNTO (seleção por cor), VINHETA e IGUALAR A OUTRO TAKE. Confere a conta no PIXEL."""
import sys, os, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_cor_nos.py")).read(); i = src.index("with sync_playwright() as p:\n    b = p.chromium.launch(args=[\"--no-sandbox\"])\n    ctx"); exec(src[:i].replace("8925", "8926"))
PT = """(async (a) => { const c=document.createElement('canvas'); c.width=64; c.height=36; const x=c.getContext('2d'); x.fillStyle=a.cor; x.fillRect(0,0,64,36);
  const r=BWCorNos.aplicar(c,64,36,a.g,{sempre:true}); const t=document.createElement('canvas'); t.width=64; t.height=36; const y=t.getContext('2d'); y.drawImage(r,0,0,64,36); const q=(X,Y)=>{const d=y.getImageData(X,Y,1,1).data;return [d[0],d[1],d[2]]}; return [q(32,18),q(1,1)]; })"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"]); ctx = b.new_context(viewport={"width": 1280, "height": 800}, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
    pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
    H = {"matiz": 120, "faixa": 40, "sat": -100}
    a = px(pg, "rgb(40,200,60)", grafo(["hsl", H])); ok(a and max(a) - min(a) <= 6, f"COR DE UM ASSUNTO: o verde escolhido perde a cor ({a})")
    a = px(pg, "rgb(200,60,40)", grafo(["hsl", H])); ok(a and abs(a[0] - 200) <= 3 and abs(a[1] - 60) <= 3, f"e o vermelho, fora da seleção, não muda ({a})")
    a = px(pg, "rgb(120,125,122)", grafo(["hsl", H])); ok(a and abs(a[0] - 120) <= 2, f"cinza (pouca cor) fica de fora ({a})")
    a = px(pg, "rgb(200,60,40)", grafo(["hsl", {"matiz": 120, "faixa": 40, "ver": 1}])); ok(a and max(a) < 60, f"VER A SELEÇÃO escurece o que está fora ({a})")
    a = px(pg, "rgb(40,200,60)", grafo(["hsl", {"matiz": 120, "faixa": 40, "ver": 1}])); ok(a and abs(a[1] - 200) <= 4, f"e mostra o que foi pego ({a})")
    ok(not pg.evaluate("BWCorNos.ativo(" + grafo(["hsl", {"matiz": 120}]) + ")"), "sem correção o nó é neutro")
    r = pg.evaluate("(async()=>{return await (" + PT + ")({cor:'rgb(200,200,200)',g:" + grafo(["vin", {"qt": -80, "meio": 30}]) + "})})()")
    ok(abs(r[0][0] - 200) <= 3 and r[1][0] < 120, f"VINHETA escurece o canto e deixa o centro (centro {r[0]}, canto {r[1]})")
    r = pg.evaluate("(async()=>{return await (" + PT + ")({cor:'rgb(100,100,100)',g:" + grafo(["vin", {"qt": 60, "meio": 30}]) + "})})()"); ok(r[1][0] > 150 and abs(r[0][0] - 100) <= 3, f"quantidade positiva clareia a borda ({r[1]})")
    a = px(pg, "rgb(100,100,100)", grafo(["igual", {"g": [1.2, 1.2, 1.2], "o": [0.1, 0, -0.1]}])); ok(a and abs(a[0] - 145) <= 3 and abs(a[1] - 120) <= 3 and abs(a[2] - 95) <= 3, f"IGUALAR aplica ganho e deslocamento por canal ({a})")
    g = pg.evaluate("(()=>{let g=BWCorNos.linha([['cont',{expo:10}]]);g=BWCorNos.porNo(g,'igual',{g:[1.1,1,1]});g=BWCorNos.porNo(g,'igual',{g:[1.3,1,1]});const c=BWCorNos.cadeia(g);return [c.map(n=>n.tipo),c[1].p.g[0],g.nos.length]})()")
    ok(g[0] == ["cont", "igual"] and g[1] == 1.3 and g[2] == 2, f"porNo põe o nó no fim do fluxo e atualiza em vez de duplicar ({g})")
    a = px(pg, "rgb(210,150,120)", grafo(["igual", {"g": [1, 1, 1], "o": [-0.1, 0, 0.1]}])); b0 = px(pg, "rgb(120,150,210)", grafo(["igual", {"g": [1, 1, 1], "o": [-0.1, 0, 0.1]}]))
    ok(a and b0 and abs(a[0] - 210) < abs(b0[0] - 120) - 6, f"IGUALAR protege o tom de pele (pele {a}; azul {b0})")
    a = px(pg, "rgb(40,200,60)", grafo(["faixas", {"verde": -100}])); b0 = px(pg, "rgb(200,60,40)", grafo(["faixas", {"verde": -100}])); ok(a and max(a) - min(a) <= 25 and abs(b0[0] - 200) <= 3, f"CORES POR FAIXA: verde quase sem cor, vermelho igual ({a}, {b0})")
    # CURVAS POR MATIZ (desenhadas): saturação, matiz e luz só na cor do ponto
    M6 = [[0, .5], [1/6, .5], [2/6, .5], [3/6, .5], [4/6, .5], [5/6, .5]]
    def m6(i, y): q = [list(x) for x in M6]; q[i][1] = y; return q
    a = px(pg, "rgb(40,200,60)", grafo(["cmat", {"h": M6, "s": m6(2, 0), "l": M6}])); b0 = px(pg, "rgb(200,60,40)", grafo(["cmat", {"h": M6, "s": m6(2, 0), "l": M6}]))
    ok(a and max(a) - min(a) <= 14 and abs(b0[0] - 200) <= 3 and abs(b0[1] - 60) <= 3, f"CURVAS POR MATIZ · saturação: o verde perde a cor e o vermelho não muda ({a}, {b0})")
    a = px(pg, "rgb(200,60,40)", grafo(["cmat", {"h": m6(0, 1), "s": M6, "l": M6}])); ok(a and a[1] > 60 + 25, f"matiz: o vermelho anda para o lado do amarelo ({a})")
    a = px(pg, "rgb(40,60,200)", grafo(["cmat", {"h": M6, "s": M6, "l": m6(4, 0)}])); b0 = px(pg, "rgb(40,200,60)", grafo(["cmat", {"h": M6, "s": M6, "l": m6(4, 0)}])); ok(a and a[2] < 120 and abs(b0[1] - 200) <= 3, f"luz: só o azul escurece ({a}, {b0})")
    a = px(pg, "rgb(120,125,122)", grafo(["cmat", {"h": m6(0, 1), "s": m6(2, 0), "l": m6(4, 0)}])); ok(a and abs(a[0] - 120) <= 3, f"cinza fica de fora ({a})")
    ok(not pg.evaluate("BWCorNos.ativo(" + grafo(["cmat", {"h": M6, "s": M6, "l": M6}]) + ")"), "com a linha reta o nó é neutro")
    r = pg.evaluate("(()=>{const c=BWCorNos.curvaMatiz([[.9,.9],[.1,.5]]);return [c[0],c[255],c[128]]})()"); ok(abs(r[0] - r[1]) < .02 and abs(r[2] - .5) < .2, f"a curva dá a volta sem degrau entre o fim e o começo ({[round(x, 3) for x in r]})")
    # REDUZIR RUÍDO (nó de 3 passes): imagem com ruído de brilho e de cor + uma borda
    RU = """(async (g) => { const W=320,H=180,c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data; let s=7; const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},ga=()=>{let u=0;for(let i=0;i<6;i++)u+=rnd();return (u-3)*1.414};
      for(let y=0;y<H;y++)for(let X=0;X<W;X++){const i=(y*W+X)*4,b=X<W/2?90:170,n=ga()*9,k=ga()*8;d[i]=b+n+k;d[i+1]=b+n;d[i+2]=b+n-k;d[i+3]=255} x.putImageData(id,0,0);
      const st=(cv)=>{const t=document.createElement('canvas');t.width=W;t.height=H;const y=t.getContext('2d');y.drawImage(cv,0,0,W,H);const q=y.getImageData(20,20,100,100).data;let m=0,m2=0,k=0,k2=0,n=0;for(let i=0;i<q.length;i+=4){const L=.299*q[i]+.587*q[i+1]+.114*q[i+2],C=q[i]-q[i+2];m+=L;m2+=L*L;k+=C;k2+=C*C;n++}return [Math.sqrt(m2/n-(m/n)**2),Math.sqrt(k2/n-(k/n)**2),y.getImageData(W/2-8,90,1,1).data[1],y.getImageData(W/2+8,90,1,1).data[1]]};
      const a=st(c), r=BWCorNos.aplicar(c,W,H,g,{sempre:true,exato:true}); return [a, st(r)]; })"""
    r = pg.evaluate("(async()=>{return await (" + RU + ")(" + grafo(["ruido", {"lum": 60, "cor": 100, "sy": 9, "sc": 12, "w0": 320}]) + ")})()")
    ok(r[1][1] < r[0][1] * .45 and r[1][0] < r[0][0] * .75, f"nó REDUZIR RUÍDO tira manchas de cor e grão (grão {r[0][0]:.1f} → {r[1][0]:.1f}; cor {r[0][1]:.1f} → {r[1][1]:.1f})")
    ok(r[1][2] < 110 and r[1][3] > 150, f"e a borda continua firme ({r[1][2]} | {r[1][3]})")
    ok(not pg.evaluate("BWCorNos.ativo(" + grafo(["ruido", {"lum": 0, "cor": 0, "tmp": 0}]) + ")"), "com as duas barras em zero o nó é neutro")
    g = pg.evaluate("(()=>{let g=BWCorNos.linha([['cont',{expo:10}]]);g=BWCorNos.porNo(g,'ruido',{lum:50},true);return BWCorNos.cadeia(g).map(n=>n.tipo)})()"); ok(g == ["ruido", "cont"], f"o nó de ruído entra como PRIMEIRO do fluxo ({g})")
    # ENTRE OS QUADROS (temporal): cena parada com ruído novo a cada quadro + um quadrado que anda
    TP = """(async (a) => { const W=320,H=180,c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); let s=11; const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296},ga=()=>{let u=0;for(let i=0;i<6;i++)u+=rnd();return (u-3)*1.414};
      const g=BWCorNos.linha([['ruido',{lum:0,cor:0,tmp:a.tmp,sy:9,sc:9,w0:320}]]); let r=null; const t=document.createElement('canvas');t.width=W;t.height=H;const y=t.getContext('2d',{willReadFrequently:true});
      for(let f=0;f<a.n;f++){ const id=x.createImageData(W,H),d=id.data,qx=20+f*12; for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=(Y*W+X)*4,dentro=X>=qx&&X<qx+30&&Y>=120&&Y<150,b=dentro?230:100,n=ga()*9;d[i]=d[i+1]=d[i+2]=b+n;d[i+3]=255} x.putImageData(id,0,0);
        r=BWCorNos.aplicar(c,W,H,g,{sempre:true,exato:true,chave:a.chave,tempo:f/30}); }
      y.drawImage(r,0,0,W,H); const q=y.getImageData(20,20,120,70).data; let m=0,m2=0,n=0; for(let i=0;i<q.length;i+=4){m+=q[i];m2+=q[i]*q[i];n++} const qx=20+(a.n-1)*12;
      const med=(X,Y)=>{const z=y.getImageData(X,Y,8,8).data;let k=0;for(let i=0;i<z.length;i+=4)k+=z[i];return k/64};
      return [Math.sqrt(m2/n-(m/n)**2), med(qx+11,131), med(qx-12+11-12,131)]; })"""
    s0 = pg.evaluate("(async()=>{return await (" + TP + ")({tmp:0,n:8,chave:'a'})})()"); s1 = pg.evaluate("(async()=>{return await (" + TP + ")({tmp:80,n:8,chave:'b'})})()")
    ok(s1[0] < s0[0] * .62, f"ENTRE OS QUADROS: o que está parado fica mais limpo a cada quadro (grão {s0[0]:.1f} → {s1[0]:.1f})")
    ok(s1[1] > 205 and s1[2] < 125, f"e o que se mexe não deixa rastro (quadrado {s1[1]:.0f}; onde ele estava 2 quadros antes {s1[2]:.0f})")
    # botão do editor
    import random; from PIL import Image
    random.seed(5); ru = Image.new("RGB", (540, 960)); q = ru.load()
    for y in range(960):
        for x in range(540):
            b0 = 90 if x < 270 else 170; n = random.gauss(0, 10); k = random.gauss(0, 9); q[x, y] = tuple(int(max(0, min(255, v))) for v in (b0 + n + k, b0 + n, b0 + n - k))
    ru.save("/tmp/teste_cor_ruido.png")
    pg.set_input_files("#veArq", ["/tmp/teste_cor_ruido.png"]); pg.wait_for_function("Object.keys(__video.MID).length===1"); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#veLib [data-mid]').click()"); pg.wait_for_timeout(500); pg.evaluate(f"__video.sel({CL}[0].id)"); pg.evaluate("__video.irPara(0.5)"); pg.wait_for_timeout(400)
    if not pg.locator('#vePropCorpo [data-ruimg="2"]').is_visible(): pg.locator('#vePropCorpo h4[data-seta="ve-cor"]').click(); pg.wait_for_timeout(200)
    DV = "(()=>{const c=document.getElementById('veCv'),w=c.width,h=c.height,d=c.getContext('2d').getImageData(Math.round(w*.08),Math.round(h*.35),Math.round(w*.25),Math.round(h*.3)).data;let k=0,k2=0,n=0;for(let i=0;i<d.length;i+=4){const q=d[i]-d[i+2];k+=q;k2+=q*q;n++}return Math.sqrt(k2/n-(k/n)**2)})()"
    a = pg.evaluate(DV); pg.locator('#vePropCorpo [data-ruimg="2"]').click(); pg.wait_for_timeout(600); d2 = pg.evaluate(DV); no = pg.evaluate(f"BWCorNos.cadeia({CL}[0].nos)[0]")
    ok(no and no["tipo"] == "ruido" and no["p"]["sy"] > 2 and d2 < a * .6, f"REDUZIR RUÍDO DA IMAGEM mede o quadro e limpa a prévia (cor {a:.1f} → {d2:.1f}; nível medido {no and no['p']['sy']}/{no and no['p']['sc']})")
    pg.evaluate(f"__video.sel({CL}[0].id)"); pg.wait_for_timeout(200); pg.locator('#vePropCorpo [data-ruimg="0"]').click(); pg.wait_for_timeout(500); ok(abs(pg.evaluate(DV) - a) < .8, "Desligado devolve a imagem")
    ok(not er, f"0 erros de JS {er[:2]}"); b.close()
print("\n" + ("✅ 0 falhas" if not F[0] else f"❌ {F[0]} falha(s)"))
