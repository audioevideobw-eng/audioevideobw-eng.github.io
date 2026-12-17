#!/usr/bin/env python3
"""Teste local (17/12, auditoria; dono: "faça os recursos novos"): RECORTAR a imagem do take (esquerda, direita, em cima, embaixo).
PC: barras RECORTAR em TAMANHO E POSIÇÃO; celular: faixa › Tamanho e posição › Recortar (uma barra por lado).
Confere na prévia (o lado recortado mostra o que está embaixo — aqui, fundo preto), que o centro continua, que desfazer volta,
que dividir leva o recorte para as duas partes e que o ARQUIVO exportado sai recortado.  Uso (na raiz): python3 docs/testes/teste_video_recorte.py"""
import os, base64, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_auditoria.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8941", "PORTA = 8943"))
def px(pg, fx, fy): return cor(pg.evaluate(f"(()=>{{const cv=__video.cv(),x=cv.getContext('2d');const d=x.getImageData(Math.floor(cv.width*{fx}),Math.floor(cv.height*{fy}),1,1).data;return [d[0],d[1],d[2]]}})()"))
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        v = montar(pg); pg.evaluate(f"{CL}.filter(c=>c.tipo==='video').forEach(c=>c.encaixe='caber'); __video.tudo(); __video.sel('{v[0]}'); __video.irPara(1)"); pg.wait_for_timeout(1500)   # inteiro na tela: as bordas do take ficam dentro da prévia
        ok(px(pg, .1, .55) == "red" and px(pg, .6, .37) == "red", "antes: o take aparece inteiro")
        if nome == "PC":
            pg.evaluate("(()=>{const r=document.querySelector('#vePropCorpo input[data-p=\"crE\"]');r.value=25;r.dispatchEvent(new Event('input',{bubbles:true}));const s=document.querySelector('#vePropCorpo input[data-p=\"crC\"]');s.value=20;s.dispatchEvent(new Event('input',{bubbles:true}))})()")
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Tamanho e posição').click()"); pg.wait_for_timeout(300)
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Recortar').click()"); pg.wait_for_timeout(300)
            L = pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].map(b=>b.textContent.trim())"); ok(all(x in L for x in ("Esquerda", "Direita", "Em cima", "Embaixo")), f"Recortar abre os 4 lados {L}")
            ok(pg.evaluate("document.getElementById('vaRapK').hidden"), "recorte não mostra ◆ (sem ponto)")
            pg.evaluate("(()=>{const r=document.getElementById('vaRapR');r.value=25;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(200)
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Em cima').click()"); pg.wait_for_timeout(300)
            pg.evaluate("(()=>{const r=document.getElementById('vaRapR');r.value=20;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()")
        pg.wait_for_timeout(600)
        c = pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{v[0]}');return [c.crE,c.crC]}})()"); ok(c == [25, 20], f"grava esquerda 25% e em cima 20% no take ({c})")
        ok(px(pg, .1, .55) == "preto" and px(pg, .6, .37) == "preto" and px(pg, .6, .55) == "red" and px(pg, .9, .62) == "red", "prévia: esquerda e topo recortados, o resto do take continua")
        pg.evaluate("__video.irPara(1.5); __video.dividir()"); pg.wait_for_timeout(300)
        ok(pg.evaluate(f"{CL}.filter(c=>c.tipo==='video'&&c.crE===25).length") == 2, "dividir leva o recorte para as duas partes")
        for _ in range(5):
            if not pg.evaluate(f"{CL}.find(c=>c.id==='{v[0]}').crE"): break
            pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(250)
        pg.evaluate("__video.irPara(1.1)"); pg.wait_for_timeout(900)
        ok(not pg.evaluate(f"{CL}.find(c=>c.id==='{v[0]}').crE") and px(pg, .1, .55) == "red", "desfazer tira o recorte")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    print("=== arquivo ===")
    cx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); cx.route("**/*", rota); cx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}")
    pg = cx.new_page(); v = montar(pg)
    pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{v[0]}');c.crD=30;__video.tudo()}})()"); pg.wait_for_timeout(400)
    pg.evaluate("__video.marcarES && 0"); pg.evaluate("__video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
    pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(300)
    b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
    arq = f"{S}/recorte.mp4"; open(arq, "wb").write(base64.b64decode(b64))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "1", "-i", arq, "-frames:v", "1", "-vf", "scale=10:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    cols = [cor(tuple(raw[i:i + 3])) for i in range(0, 30, 3)]
    print("   faixa do quadro em 1 s (esquerda → direita):", cols)
    ok(cols[:6] == ["red"] * 6 and cols[-2:] == ["preto", "preto"], f"arquivo: lado direito recortado (30%), o resto vermelho ({cols})")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
