#!/usr/bin/env python3
"""RECORTE SEM AURÉOLA + AVISO DE PLACA FRACA AO EXPORTAR (22/12).
RECORTE: máscara ANTIGA guardada no aparelho (192 pontos, sem compressão) continua abrindo e avisa "análise antiga"; máscara nova volta igual do
aparelho (comprimida) com até 512 pontos e a borda tem valores do meio. AVISO: aparece no Windows com placa integrada, some na NVIDIA e no celular,
"NÃO AVISAR MAIS" vale para a próxima vez, no app o botão é 1 toque. 1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_video_recorte_placa.py"""
import os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_mascara.py"), encoding="utf-8").read()
exec(src.split("with sync_playwright() as p:")[0].replace("8866", "8938"))
FALSA = FALSA.replace("?255:0;}", "?255:0;}const s=o.slice();for(let i=1;i<o.length-1;i++)if(s[i-1]!==s[i+1])o[i]=128;")
WIN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
AND = "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
INTEL = {"nome": "Intel(R) UHD Graphics", "curto": "Intel(R) UHD Graphics", "soft": False, "integ": True, "webgl": True, "dec": "placa", "k4": "placa", "hevc": "nao", "enc": "placa", "app": None, "pref": None}
APP = dict(INTEL, app={"nome": "NVIDIA GeForce RTX 3050", "vram": 6}, pref={"suportado": True, "todosAlta": False, "navegadores": [{"nome": "Edge", "alta": False}]})
FORTE = dict(INTEL, nome="NVIDIA GeForce RTX 3050", curto="NVIDIA GeForce RTX 3050", integ=False)
VELHA = """(async(mid)=>{const d=await new Promise(k=>{const r=indexedDB.open('bw_mascaras',1);r.onupgradeneeded=()=>r.result.createObjectStore('m',{keyPath:'mid'});r.onsuccess=()=>k(r.result)});
 const n=36,t=108*192,a=new Uint8Array(n*t);for(let q=0;q<n;q++)a.fill(255,q*t,q*t+108*96);await new Promise(k=>{const x=d.transaction('m','readwrite');x.objectStore('m').put({mid,fps:12,w:108,h:192,n,dados:a});x.oncomplete=k});
 await BWMascara.carregar([mid]);const c=BWMascara.mascara(mid,1).getContext('2d');return [BWMascara.info(mid).velha,c.getImageData(5,5,1,1).data[3],c.getImageData(5,185,1,1).data[3]]})"""
SOMA = "(()=>{const c=BWMascara.mascara(%s.mid,0.8),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0,m=0;for(let i=3;i<d.length;i+=4){s+=d[i];if(d[i]>20&&d[i]<235)m++}return [c.width,c.height,s,m]})()" % VID
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura, ua in ((1280, 900, WIN), (390, 844, AND)):
        print(f"\n=== {largura}px ==="); cel = largura < 500; FORA.clear()
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=cel, user_agent=ua); ctx.route("**/*", rota); ctx.add_init_script(FALSA)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.set_input_files("#veArq", [f"{TMP}/pessoa.webm"]); pg.wait_for_function("Object.keys(__video.MID).length >= 1", timeout=15000); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('#veLib [data-mid]').click()"); pg.wait_for_timeout(300)
        mid = pg.evaluate(f"{VID}.mid"); v = pg.evaluate(f"{VELHA}('{mid}')"); ok(v == [True, 255, 0], f"análise ANTIGA guardada continua abrindo {v}")
        pg.evaluate(f"(()=>{{const c={VID};c.dur=1.6;c.ia={{fundo:'sem'}};__video.sel(c.id)}})()"); pg.wait_for_timeout(400)
        ok("Análise antiga" in pg.evaluate("document.getElementById('vePropCorpo').textContent"), "o painel avisa que a análise é antiga e pede ANALISAR DE NOVO")
        pg.evaluate(f"BWMascara.analisar(__video.MID['{mid}'],{{}}).then(()=>1)"); n1 = pg.evaluate(SOMA)
        ok(max(n1[:2]) == 512, f"máscara nova com {n1[0]}×{n1[1]} pontos (antes 108×192)"); ok(n1[3] > 100, f"a borda é suave ({n1[3]} pontos do meio)")
        ok(not pg.evaluate(f"BWMascara.info('{mid}').velha"), "deixou de ser antiga")
        pg.evaluate(f"BWMascara.carregar(['{mid}']).then(()=>1)"); ok(pg.evaluate(SOMA) == n1, "volta do aparelho IGUAL, ponto a ponto (compressão sem perda)")
        # AVISO DE PLACA
        def aviso(r, ponte=False):
            pg.evaluate("(a)=>{if(a[1]){window.__ped=[];window.bwNode=async x=>{__ped.push(x);return{ok:true,valor:{suportado:true,todosAlta:true,navegadores:[{nome:'Edge',alta:true}]}}}}else delete window.bwNode;__video.GPU.r=a[0]}", [r, ponte])
            pg.evaluate("document.getElementById('veExportar').click()"); pg.wait_for_selector("#veJanExp", timeout=4000); pg.wait_for_timeout(500); return pg.evaluate("document.getElementById('veExGpu').innerText")
        def fecha(): pg.evaluate("document.querySelector('#veJanExp [data-fechar]').click()"); pg.wait_for_timeout(200)
        t = aviso(INTEL)
        if cel: ok(t == "", "no celular o aviso não aparece"); fecha()
        else:
            ok(pg.evaluate("document.getElementById('veExIr').getBoundingClientRect().bottom <= document.getElementById('veExGpu').getBoundingClientRect().top"), "o aviso fica embaixo do EXPORTAR (não empurra o botão)")
            ok("MAIS RÁPIDO" in t and "NVIDIA ou AMD" in t, "placa integrada no navegador: avisa e explica"); ok(pg.locator('#veExGpu a[href^="ms-settings:"]').count() == 1, "link da tela do Windows")
            fecha(); t = aviso(APP, True); ok("RTX 3050" in t and pg.locator("#veExGpu [data-gpualta]").count() == 1, "no app: diz qual é a placa forte e tem o botão de 1 toque")
            pg.locator("#veExGpu [data-gpualta]").click(); pg.wait_for_timeout(600); ok("gpuAlta" in pg.evaluate("__ped"), "o toque pede ao app a placa forte"); ok("abra de novo" in pg.inner_text("#veExGpu"), "depois do toque diz para reabrir o app")
            fecha(); ok(aviso(FORTE) == "", "na NVIDIA o aviso não aparece"); fecha(); aviso(INTEL); pg.locator("#veExGpu [data-gpunao]").click(); pg.wait_for_timeout(200)
            ok(pg.inner_text("#veExGpu") == "", "NÃO AVISAR MAIS some na hora"); fecha(); ok(aviso(INTEL) == "", "…e não volta na próxima exportação")
            fecha(); ok("sem placa" in aviso(dict(INTEL, soft=True)).lower(), "sem aceleração nenhuma o aviso aparece sempre"); fecha()
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na largura")
        ok(not erros, f"0 erros de JS {erros[:2]}"); ok(not FORA, f"nada saiu do aparelho {FORA[:2]}"); ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas))); sys.exit(1 if falhas else 0)
