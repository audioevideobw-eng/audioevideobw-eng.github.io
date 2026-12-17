#!/usr/bin/env python3
"""Teste local (17/12, auditoria; dono: "faça os recursos novos"): REVERSO (tocar o take ao contrário).
Take de 4 s: 2 s vermelho com som grave e 2 s verde com som agudo. PC: botão ⇄ TOCAR AO CONTRÁRIO; celular: faixa › Reverso.
Confere: a mídia nova começa verde e termina vermelha, o som começa agudo, a duração do take não muda, o ARQUIVO exportado sai invertido,
e tocar de novo volta ao original. Uso (na raiz): python3 docs/testes/teste_video_reverso.py"""
import os, base64, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_auditoria.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8941", "PORTA = 8946"))
R = f"{S}/rev.mp4"
if not os.path.exists(R):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=red:size=640x360:rate=30:d=2", "-f", "lavfi", "-i", "color=c=lime:size=640x360:rate=30:d=2",
                    "-f", "lavfi", "-i", "sine=frequency=300:duration=2", "-f", "lavfi", "-i", "sine=frequency=1200:duration=2",
                    "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[v];[2:a][3:a]concat=n=2:v=0:a=1[a]", "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", R], check=True)
FREQ = """(async(t0,t1)=>{const c=__video.selAtual(),m=__video.MID[c.mid];const a=new OfflineAudioContext(1,48000,48000);const bf=await a.decodeAudioData(await m.blob.arrayBuffer());const d=bf.getChannelData(0),sr=bf.sampleRate;
 let z=0;const i0=Math.floor(t0*sr),i1=Math.floor(t1*sr);for(let i=i0+1;i<i1;i++)if((d[i-1]<0)!==(d[i]<0))z++;return z/2/(t1-t0)})"""
def px(pg): return cor(pg.evaluate(PX))
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
        pg.set_input_files("#veArq", [R]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome==='rev.mp4'&&m.dur>0)", timeout=60000)
        pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>m.nome==='rev.mp4'))"); pg.wait_for_timeout(1200)
        cid = pg.evaluate(f"{CL}.find(c=>c.tipo==='video').id"); pg.evaluate(f"__video.sel('{cid}'); __video.irPara(0.5)"); pg.wait_for_timeout(1200)
        ok(px(pg) == "red", "antes: começa vermelho")
        if nome == "PC": pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"inverter\"]').click()")
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            F = pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].map(b=>b.textContent.trim())"); ok("Reverso" in F, f"faixa do take tem Reverso")
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Reverso').click()")
        pg.wait_for_function(f"!!{CL}.find(c=>c.id==='{cid}').inv", timeout=120000); pg.wait_for_timeout(800)
        c = pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{cid}');return {{dur:c.dur,corte:c.corte,nome:__video.MID[c.mid].nome,mdur:__video.MID[c.mid].dur}}}})()")
        ok(c["dur"] == 4 and c["corte"] == 0 and "(reverso)" in c["nome"] and abs(c["mdur"] - 4) < 0.15, f"o take ganha a mídia invertida e fica com a mesma duração {c}")
        pg.evaluate("__video.irPara(0.5)"); pg.wait_for_timeout(1500); a0 = px(pg); pg.evaluate("__video.irPara(3.5)"); pg.wait_for_timeout(1500); a1 = px(pg)
        ok(a0 == "lime" and a1 == "red", f"prévia invertida: começa verde e termina vermelho ({a0} → {a1})")
        f0 = pg.evaluate(FREQ + "(0.3,1.7)"); f1 = pg.evaluate(FREQ + "(2.3,3.7)")
        ok(1000 < f0 < 1400 and 250 < f1 < 350, f"som invertido: começa agudo e termina grave ({f0:.0f} Hz → {f1:.0f} Hz)")
        if nome == "PC":
            pg.evaluate("__video.sel(null)"); cx.add_init_script("1")
            pg.evaluate("__video.exportar({fps:30, saida:[640,360], mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(300)
            b64 = pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)})()")
            arq = f"{S}/rev_saida.mp4"; open(arq, "wb").write(base64.b64decode(b64)); dur, pretos, seq = medir(arq)
            ok([x for x in seq if x != "?"] == ["lime", "red"] and not pretos and abs(dur - 4) < 1, f"arquivo exportado invertido ({seq}, {dur:.1f} s)")
            pg.evaluate(f"__video.sel('{cid}')"); pg.wait_for_timeout(300)
            pg.evaluate("document.querySelector('#vePropCorpo [data-acao=\"inverter\"]').click()")
        else:
            pg.evaluate("VEApp.faixa()"); pg.wait_for_timeout(200)
            pg.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()==='Tirar o reverso').click()")
        pg.wait_for_timeout(800); pg.evaluate("__video.irPara(0.5)"); pg.wait_for_timeout(1500)
        ok(not pg.evaluate(f"{CL}.find(c=>c.id==='{cid}').inv") and px(pg) == "red", "de novo: volta ao original")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
