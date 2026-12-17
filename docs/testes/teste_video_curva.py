#!/usr/bin/env python3
"""Teste local (17/12, dono: "faça os recursos novos na melhor ordem possível"): CURVA DE VELOCIDADE (velocidade muda dentro do take).
Take de 4 s: 2 s vermelho com som de 300 Hz e 2 s verde com 1200 Hz, e um 2º take logo depois. Curva ACELERAR (0,5× → 3×):
o vermelho fica lento (~2,0 s) e o verde rápido (~0,9 s), o take passa a ~2,87 s, o 2º take anda junto (sem buraco), o som acompanha
(grave mais grave, agudo mais agudo), o ARQUIVO exportado sai certo, e "Sem curva" volta tudo. PC: painel VELOCIDADE; celular: faixa › Velocidade.
Uso (na raiz): python3 docs/testes/teste_video_curva.py"""
import os, base64, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_reverso.py")).read().split("\ndef px(pg)")[0].replace("PORTA = 8946", "PORTA = 8947"))
def px(pg): return cor(pg.evaluate(PX))
FREQ2 = FREQ.replace("const c=__video.selAtual()", "const c=__video.P().clips.find(c=>c.id===ID)").replace("(async(t0,t1)=>", "(async([ID,t0,t1])=>")
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.set_input_files("#veArq", [R]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome==='rev.mp4'&&m.dur>0)", timeout=60000)
        pg.evaluate("(()=>{const m=Object.values(__video.MID).find(m=>m.nome==='rev.mp4');__video.addClip(m);__video.addClip(m)})()"); pg.wait_for_timeout(1200)
        ids = pg.evaluate(f"{CL}.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini).map(c=>[c.id,c.ini])")
        cid, c2 = ids[0][0], ids[1][0]
        ok(ids[1][1] == 4, f"2º take começa em 4 s ({ids})")
        pg.evaluate(f"__video.sel('{cid}'); __video.irPara(0.5)"); pg.wait_for_timeout(800)
        if nome == "PC":
            ok(pg.evaluate("document.querySelectorAll('#vePropCorpo [data-curva]').length") == 6, "painel VELOCIDADE tem 5 curvas + Sem curva")
            pg.evaluate("document.querySelector('#vePropCorpo [data-curva=\"acelerar\"]').click()")
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Velocidade').click()"); pg.wait_for_timeout(500)
            vis = pg.evaluate("(()=>{const b=document.querySelector('[data-curva=\"acelerar\"]');if(!b)return 0;const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&r.right<=innerWidth+1})()")
            ok(vis, "celular: Velocidade abre as curvas, à vista")
            pg.evaluate("document.querySelector('[data-curva=\"acelerar\"]').click()")
        pg.wait_for_function(f"!!{CL}.find(c=>c.id==='{cid}').curva", timeout=120000); pg.wait_for_timeout(800)
        st = pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}'),d={CL}.find(c=>c.id==='{c2}');return {{dur:c.dur,vel:c.vel,ini2:d.ini,nome:__video.MID[c.mid].nome}}}})()")
        ok(abs(st["dur"] - 2.87) < 0.06 and st["vel"] == 1 and "(curva" in st["nome"], f"take refeito com a curva, ~2,87 s {st}")
        ok(abs(st["ini2"] - st["dur"]) < 0.02, f"2º take andou junto, sem buraco ({st['ini2']})")
        pg.evaluate("__video.irPara(1.7)"); pg.wait_for_timeout(1500); a0 = px(pg); pg.evaluate("__video.irPara(2.5)"); pg.wait_for_timeout(1500); a1 = px(pg)
        ok(a0 == "red" and a1 == "lime", f"prévia: vermelho lento até ~2 s, depois verde rápido ({a0} → {a1})")
        f0 = pg.evaluate(FREQ2 + f"(['{cid}',0.1,0.6])"); f1 = pg.evaluate(FREQ2 + f"(['{cid}',2.3,2.8])")
        ok(f0 < 260 and f1 > 2200, f"som acompanha: grave mais grave, agudo mais agudo ({f0:.0f} Hz / {f1:.0f} Hz)")
        if nome == "PC":
            pg.evaluate("__video.sel(null)")
            pg.evaluate("__video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(300)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
            arq = f"{S}/curva_saida.mp4"; open(arq, "wb").write(base64.b64decode(b64)); dur, pretos, seq = medir(arq)
            ok([x for x in seq if x != "?"] == ["red", "lime", "red", "lime"] and not pretos and abs(dur - 6.87) < 0.5, f"arquivo exportado com a curva e sem buraco ({seq}, {dur:.2f} s)")
            pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(300)
            pg.evaluate("document.querySelector('#vePropCorpo [data-curva=\"\"]').click()")
        else:
            pg.evaluate("document.querySelector('[data-curva=\"\"]').click()")
        pg.wait_for_timeout(800)
        st = pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}'),d={CL}.find(c=>c.id==='{c2}');return {{dur:c.dur,curva:!!c.curva,ini2:d.ini,nome:__video.MID[c.mid].nome}}}})()")
        ok(not st["curva"] and st["dur"] == 4 and st["ini2"] == 4 and st["nome"] == "rev.mp4", f"Sem curva: tudo volta ao original {st}")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
