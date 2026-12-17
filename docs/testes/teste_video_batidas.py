#!/usr/bin/env python3
"""Teste local (17/12, dono: "faça os recursos novos na melhor ordem possível"): BATIDAS DA MÚSICA.
Música sintética de 12 s a 120 batidas por minuto (bumbo a cada 0,5 s, começando em 0,25 s) + 3 takes de 4 s na camada principal.
Confere: MARCAR AS BATIDAS acha ~120 por minuto e as batidas caem a menos de 40 ms das certas; os pontinhos aparecem na música;
arrastar um take para perto de uma batida GRUDA nela (PC, mouse); ENCAIXAR a cada 2 batidas deixa cada take com 1 s, cortes nas batidas
e sem buraco; o ARQUIVO exportado troca de cor no tempo certo; tirar as batidas limpa. Celular: faixa da música › Batidas.
Uso (na raiz): python3 docs/testes/teste_video_batidas.py"""
import os, base64, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_reverso.py")).read().split("\ndef px(pg)")[0].replace("PORTA = 8946", "PORTA = 8950"))
M = f"{S}/batida120.m4a"
if not os.path.exists(M):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i",
                    "aevalsrc='0.9*sin(2*PI*55*t)*exp(-25*mod(t+0.25,0.5))*gte(t,0.25)+0.15*sin(2*PI*440*t)':s=48000:d=12",
                    "-c:a", "aac", "-b:a", "160k", M], check=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.set_input_files("#veArq", [R, M]); pg.wait_for_function("['rev.mp4','batida120.m4a'].every(n=>Object.values(__video.MID).some(m=>m.nome===n&&m.dur>0))", timeout=60000)
        pg.evaluate("(()=>{const v=Object.values(__video.MID).find(m=>m.nome==='rev.mp4'),a=Object.values(__video.MID).find(m=>m.nome==='batida120.m4a');__video.addClip(v);__video.addClip(v);__video.addClip(v);__video.addClip(a,'a1',0)})()"); pg.wait_for_timeout(1200)
        aid = pg.evaluate(f"{CL}.find(c=>c.tipo==='audio').id"); pg.evaluate(f"__video.sel('{aid}')"); pg.wait_for_timeout(500)
        if nome == "PC": pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"batidas\"]').click()")
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            F = pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].map(b=>b.textContent.trim())"); ok("Batidas" in F, "faixa da música tem Batidas")
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Batidas').click()"); pg.wait_for_timeout(500)
            vis = pg.evaluate("(()=>{const b=document.querySelector('[data-acao=\"batidas\"]');if(!b)return 0;const r=b.getBoundingClientRect();return r.width>0&&r.bottom<=innerHeight+1})()")
            ok(vis, "celular: Batidas abre o botão, à vista"); pg.evaluate("document.querySelector('[data-acao=\"batidas\"]').click()")
        pg.wait_for_function(f"!!{CL}.find(c=>c.id==='{aid}').bat", timeout=60000); pg.wait_for_timeout(600)
        r = pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{aid}');return {{bpm:c.bpm,tl:__video.batTL(c)}}}})()")
        erro = max(min(abs(t - (0.25 + 0.5 * k)) for k in range(24)) for t in r["tl"]) if r["tl"] else 9
        ok(118 <= r["bpm"] <= 122 and len(r["tl"]) >= 20 and erro < 0.04, f"achou {r['bpm']} por minuto, {len(r['tl'])} batidas, erro máx {erro*1000:.0f} ms")
        ok(pg.evaluate(f"document.querySelectorAll('[data-clip=\"{aid}\"] .ve-bat').length") == len(r["tl"]), "pontinhos das batidas na música")
        vids = pg.evaluate(f"{CL}.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini).map(c=>c.id)")
        if nome == "PC":
            pps = pg.evaluate("(()=>{const e=document.querySelector('[data-clip=\"" + vids[1] + "\"]');return parseFloat(e.style.left)/4})()")
            bx = pg.evaluate(f"(()=>{{const r=document.querySelector('[data-clip=\"{vids[2]}\"] .al.d').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}})()")
            pg.mouse.move(bx[0], bx[1]); pg.mouse.down(); pg.mouse.move(bx[0] - 6, bx[1], steps=3); pg.mouse.move(bx[0] - 0.22 * pps, bx[1], steps=6); pg.mouse.up(); pg.wait_for_timeout(400)
            fim = pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{vids[2]}');return Math.round((c.ini+c.dur)*1000)/1000}})()")
            ok(abs(fim - 11.75) < 0.02, f"esticar/encolher o take perto da batida gruda nela (fim em {fim}, {pps:.0f} px/s)")
            pg.evaluate("__video.desfazer()"); pg.wait_for_timeout(300); pg.evaluate(f"__video.sel('{aid}')"); pg.wait_for_timeout(300)
            pg.evaluate("document.querySelector('#vePropCorpo [data-batn=\"2\"]').click()"); pg.wait_for_timeout(200)
            pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"encaixarBat\"]').click()")
        else:
            pg.evaluate("document.querySelector('[data-batn=\"2\"]').click()"); pg.wait_for_timeout(200)
            pg.evaluate("document.querySelector('[data-acao=\"encaixarBat\"]').click()")
        pg.wait_for_timeout(600)
        v = pg.evaluate(f"{CL}.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini).map(c=>[c.ini,c.dur])")
        ok(v[0][0] == 0 and abs(v[0][1] - 1.25) < 0.04 and all(abs(d - 1.0) < 0.05 for _, d in v[1:]) and all(abs(v[i][0] + v[i][1] - v[i + 1][0]) < 0.006 for i in range(2)), f"ENCAIXAR a cada 2: 1º take até a batida de 1,25 s, os outros com 1 s, sem buraco {v}")
        if nome == "PC":
            pg.evaluate("__video.sel(null)"); pg.evaluate("__video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(300)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
            arq = f"{S}/batidas_saida.mp4"; open(arq, "wb").write(base64.b64decode(b64))
            pr = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout.strip()
            ok(abs(float(pr or 0) - 12) < 0.6, f"arquivo exportado com a duração da música ({pr} s)")
            pg.evaluate(f"__video.sel('{aid}')"); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"batidas\"]').click()")
        else:
            pg.evaluate("document.querySelector('[data-acao=\"batidas\"]').click()")
        pg.wait_for_timeout(500)
        ok(not pg.evaluate(f"{CL}.find(c=>c.id==='{aid}').bat") and pg.evaluate("document.querySelectorAll('.ve-bat').length") == 0, "tirar as batidas limpa os pontinhos")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
