#!/usr/bin/env python3
"""Teste da LEGENDA AUTOMÁTICA do editor de vídeo (05/12/2026; dono: "legenda automática com várias opções de fontes"). 1280 e 390 px.
1) Texto → 📝 LEGENDA AUTOMÁTICA abre a janela com 16 estilos (prévia viva em canvas), fontes, posição, palavras por legenda e idioma.
2) Recusar o aviso = nada sai. Aceitar: vai SÓ o som (WAV 16 kHz mono, com a duração do vídeo) para a bw-ia com ?palavras=1&lang=pt e o login.
3) Resposta SIMULADA com tempo por palavra → legendas numa camada de texto, no tempo certo; o estilo karaokê pinta a palavra dita (pixel).
4) Painel: estilo em todas, fonte em todas, palavras por legenda (reorganiza sem chamar a IA), corrigir o texto, dividir, .SRT, apagar todas.
5) Função antiga (só frases): as palavras são espalhadas na frase. Erros (limite, sem login) mostram o motivo. Celular: ferramenta "Legendas".
Uso (na raiz): python3 docs/testes/teste_video_legendas.py"""
import os, subprocess, json, re, urllib.parse, struct
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8893"))

S = "/tmp/teste_legendas"; os.makedirs(S, exist_ok=True)
F = f"{S}/fala.webm"
if not os.path.exists(F): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=0x334455:size=540x960:rate=25:d=8", "-f", "lavfi", "-i", "sine=f=300:d=8", "-c:v", "libvpx", "-b:v", "400k", "-c:a", "libopus", "-shortest", F], check=True)
PAL = [["Olá", 0.5, 0.9], ["pessoal,", 0.9, 1.5], ["hoje", 1.7, 2.0], ["eu", 2.0, 2.2], ["vou", 2.2, 2.5], ["mostrar", 2.5, 3.1], ["o", 3.1, 3.2], ["nosso", 3.2, 3.6], ["evento.", 3.6, 4.2],
       ["Foi", 5.0, 5.3], ["incrível", 5.3, 6.0], ["demais!", 6.0, 6.8]]
RESP = {"texto": " ".join(p[0] for p in PAL), "trechos": [{"i": 0.5, "f": 4.2, "t": "Olá pessoal, hoje eu vou mostrar o nosso evento."}, {"i": 5.0, "f": 6.8, "t": "Foi incrível demais!"}],
        "palavras": [{"w": " " + w, "i": a, "f": b} for w, a, b in PAL]}
SESSAO = "window.BWSync={cliente:function(){return{auth:{getSession:async function(){return{data:{session:{access_token:'tok-teste'}}}}}}}};"
CL = "__video.P().clips"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for W, H in ((1280, 900), (390, 844)):
        cel = W < 500; print(f"\n=== {W}px ===")
        ctx = b.new_context(viewport={"width": W, "height": H}, service_workers="block", has_touch=cel, accept_downloads=True)
        pedidos = []; resposta = {"st": 200, "j": RESP}
        def rota2(r):
            u = r.request.url
            if "functions/v1/bw-ia" in u:
                pedidos.append({"url": u, "corpo": r.request.post_data_buffer, "h": r.request.headers})
                return r.fulfill(status=resposta["st"], body=json.dumps(resposta["j"]), content_type="application/json", headers={"Access-Control-Allow-Origin": "*"})
            if "127.0.0.1" not in u and not u.startswith(("blob:", "data:", "about:")) and "supabase-js" not in u and "fonts.g" not in u and "trends/amostras/" not in u: pedidos.append({"url": u, "fora": True})
            return rota(r)
        ctx.route("**/*", rota2)
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(300)
        pg.evaluate(SESSAO)
        ok(pg.evaluate("typeof BWLegendas === 'object' && typeof __video.abrirLegendas === 'function'"), "bw-legendas.js carregado e o editor sabe abrir a legenda")
        pg.set_input_files("#veArq", [F]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome==='fala.webm' && m.dur>0)", timeout=30000)
        pg.evaluate("(()=>{const m=Object.values(__video.MID).find(x=>x.nome==='fala.webm'); if(!__video.P().clips.some(c=>c.mid===m.id)) __video.addClip(m,'v1',0); __video.irPara(0); __video.sel(null);})()"); pg.wait_for_timeout(300)
        ok(pg.evaluate(CL + ".filter(c=>c.tipo==='video').length") == 1, "vídeo com fala na linha do tempo")
        # 1) janela
        pg.evaluate("document.querySelector('#veAbas [data-aba=\"texto\"]') && document.querySelector('#veAbas [data-aba=\"texto\"]').click()"); pg.wait_for_timeout(300)
        bt = pg.locator("#veLegLib")
        if bt.count() and bt.is_visible(): bt.click()
        else: pg.evaluate("__video.abrirLegendas()")
        pg.wait_for_selector("#veJanLeg", timeout=3000)
        ok(pg.locator("#veJanLeg [data-lgest]").count() == 16, f"16 estilos na janela ({pg.locator('#veJanLeg [data-lgest]').count()})")
        ok(pg.locator("#veLgFonte option").count() >= 25, f"lista de fontes ({pg.locator('#veLgFonte option').count() - 1} fontes)")
        pg.wait_for_timeout(400)
        px = pg.evaluate("(()=>{const c=document.querySelector('#veJanLeg canvas[data-legmini=\"karaoke\"]');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4){if(d[i]>200&&d[i+1]>170&&d[i+2]<120)n++;}return n;})()")
        ok(px > 20, f"prévia viva do estilo karaokê desenhada (pixels âmbar: {px})")
        ok("Embaixo" in pg.inner_text("#veJanLeg") and "PALAVRAS POR LEGENDA" in pg.inner_text("#veJanLeg"), "posição e palavras por legenda na janela")
        # 2) recusar = nada sai
        pg.once("dialog", lambda d: d.dismiss()); pg.click("#veLgIr"); pg.wait_for_timeout(600)
        ok(not pedidos, f"recusou o aviso → NADA foi enviado ({[x['url'][:80] for x in pedidos]})")
        if not pg.locator("#veJanLeg").count(): pg.evaluate("__video.abrirLegendas()"); pg.wait_for_selector("#veJanLeg")
        pg.click('#veJanLeg [data-lgest="karaoke"]'); pg.click('#veLgPos [data-y="30"]')
        msgs = []
        def aceita(d): msgs.append(d.message); d.accept()
        pg.once("dialog", aceita); pg.click("#veLgIr")
        pg.wait_for_function(CL + ".some(c=>c.leg)", timeout=60000); pg.wait_for_timeout(500)
        ok(msgs and "só o SOM" in msgs[0] and "não fica guardado" in msgs[0], "o aviso diz que vai só o som e que não fica guardado")
        ped = [x for x in pedidos if not x.get("fora")]
        ok(len(ped) == 1, f"1 envio para a bw-ia ({len(ped)})"); ok(not [x for x in pedidos if x.get("fora")], "nada foi para outro endereço")
        if ped:
            q = urllib.parse.parse_qs(urllib.parse.urlparse(ped[0]["url"]).query); bd = ped[0]["corpo"]
            ok(q.get("palavras") == ["1"] and q.get("lang") == ["pt"], f"?palavras=1&lang=pt ({q})")
            ok(ped[0]["h"].get("authorization") == "Bearer tok-teste" and ped[0]["h"].get("content-type") == "audio/wav", "com o login e Content-Type audio/wav")
            sr, ch = struct.unpack("<I", bd[24:28])[0], struct.unpack("<H", bd[22:24])[0]; dur = (len(bd) - 44) / 2 / sr
            ok(bd[:4] == b"RIFF" and sr == 16000 and ch == 1, f"WAV 16 kHz mono ({sr} Hz, {ch} canal)")
            ok(7.5 < dur < 8.5, f"…com a duração do vídeo ({dur:.2f} s) e sem a imagem ({len(bd) // 1024} KB)")
        L = pg.evaluate(CL + ".filter(c=>c.leg).sort((a,b)=>a.ini-b.ini)")
        ok(len(L) >= 3 and all(x["tipo"] == "texto" for x in L) and len({x["trilha"] for x in L}) == 1, f"{len(L)} legendas numa camada de texto só")
        ok(abs(L[0]["ini"] - 0.5) < 0.02 and L[0]["leg"]["pal"][0]["w"] == "Olá", f"1ª legenda começa no 'Olá' (0,5 s → {L[0]['ini']})")
        ok(all(len(x["leg"]["pal"]) <= 4 for x in L) and any("Foi" in x["txt"] for x in L), "karaokê: até 4 palavras por legenda; frase nova depois da pausa")
        ok(all(L[i]["ini"] + L[i]["dur"] <= L[i + 1]["ini"] + 0.001 for i in range(len(L) - 1)), "as legendas não se sobrepõem")
        ok(all(x["leg"]["est"] == "karaoke" and x["y"] == 30 for x in L), "estilo e posição escolhidos")
        # 3) desenho: em 1,2 s ('pessoal,' sendo dito) há letra âmbar (karaokê) na parte de baixo da prévia
        pg.evaluate("__video.irPara(1.2); __video.sel(null)"); pg.wait_for_timeout(400)
        amb = pg.evaluate("(()=>{const c=document.getElementById('veCv'),d=c.getContext('2d').getImageData(0,Math.floor(c.height*0.6),c.width,Math.floor(c.height*0.3)).data;let a=0,w=0;for(let i=0;i<d.length;i+=4){if(d[i]>220&&d[i+1]>170&&d[i+1]<220&&d[i+2]<110)a++;else if(d[i]>235&&d[i+1]>235&&d[i+2]>235)w++;}return [a,w];})()")
        ok(amb[0] > 30 and amb[1] > 30, f"prévia: palavra dita em âmbar e as próximas em branco ({amb})")
        pg.evaluate("__video.irPara(4.6)"); pg.wait_for_timeout(250)
        # 4) painel
        pg.evaluate("__video.sel(" + CL + ".filter(c=>c.leg).sort((a,b)=>a.ini-b.ini)[0].id)"); pg.wait_for_timeout(300)
        ok(pg.locator('#vePropCorpo [data-g="legenda"]').count() == 1 and pg.locator("#vePropCorpo [data-legest]").count() == 16, "AJUSTES mostra o grupo LEGENDA com os 16 estilos")
        pg.locator('#vePropCorpo [data-legest="caixa"]').scroll_into_view_if_needed(); pg.click('#vePropCorpo [data-legest="caixa"]'); pg.wait_for_timeout(200)
        ok(pg.evaluate(CL + ".filter(c=>c.leg).every(c=>c.leg.est==='caixa' && c.fonte==='Poppins')"), "estilo CAIXA vale para TODAS as legendas")
        pg.select_option('#vePropCorpo select[data-p="fonte"]', "Bangers"); pg.wait_for_timeout(200)
        ok(pg.evaluate(CL + ".filter(c=>c.leg).every(c=>c.fonte==='Bangers')"), "fonte Bangers em todas")
        pg.click('#vePropCorpo [data-legcont="#ffffff"]'); pg.click('#vePropCorpo [data-leglin="rgba(0,0,0,.72)"]'); pg.click('#vePropCorpo [data-legy="-32"]')
        ok(pg.evaluate(CL + ".filter(c=>c.leg).every(c=>c.leg.contorno==='#ffffff' && c.leg.linha==='rgba(0,0,0,.72)' && c.y===-32)"), "contorno, fundo da linha e posição em todas")
        n0 = pg.evaluate(CL + ".filter(c=>c.leg).length"); npd = len(pedidos)
        pg.click('#vePropCorpo [data-legpor="1"]'); pg.wait_for_timeout(200)
        n1 = pg.evaluate(CL + ".filter(c=>c.leg).length")
        ok(n1 == len(PAL) and len(pedidos) == npd, f"1 palavra por legenda: {n0} → {n1} legendas, sem chamar a IA de novo")
        ok(pg.evaluate(CL + ".filter(c=>c.leg).every(c=>c.fonte==='Bangers' && c.leg.est==='caixa')"), "reorganizar guarda o estilo e a fonte")
        pg.click('#vePropCorpo [data-legpor="5"]'); pg.wait_for_timeout(200)
        pg.evaluate("__video.sel(" + CL + ".filter(c=>c.leg).sort((a,b)=>a.ini-b.ini)[0].id)"); pg.wait_for_timeout(200)
        ta = pg.locator('#vePropCorpo textarea[data-p="txt"]'); ta.fill("Oi gente, hoje vamos mostrar"); pg.wait_for_timeout(200)
        c0 = pg.evaluate(CL + ".filter(c=>c.leg).sort((a,b)=>a.ini-b.ini)[0]")
        ok([w["w"] for w in c0["leg"]["pal"]] == ["Oi", "gente,", "hoje", "vamos", "mostrar"], "corrigir o texto refaz as palavras da legenda")
        ok(all(c0["leg"]["pal"][i]["f"] <= c0["leg"]["pal"][i + 1]["i"] + 0.001 for i in range(4)), "…em ordem, dentro do tempo da legenda")
        with pg.expect_download() as dl: pg.click('#vePropCorpo [data-legacao="srt"]')
        srt = open(dl.value.path(), encoding="utf-8").read()
        ok(srt.startswith("1\n00:00:00,500 --> ") and "Oi gente" in srt and " --> " in srt, f"⬇ .SRT com tempos e o texto corrigido")
        # dividir uma legenda: cada parte fica com as suas palavras
        c1 = pg.evaluate(CL + ".filter(c=>c.leg).sort((a,b)=>a.ini-b.ini)[1]"); meio = c1["ini"] + c1["dur"] / 2
        pg.evaluate(f"__video.sel('{c1['id']}'); __video.irPara({meio}); __video.dividir()"); pg.wait_for_timeout(200)
        par = pg.evaluate(f"{CL}.filter(c=>c.leg && Math.abs(c.ini-{c1['ini']})<0.001 || (c.leg && Math.abs(c.ini-{round(meio*20)/20})<0.06))")
        ok(len(par) == 2 and all(len(x["leg"]["pal"]) >= 1 for x in par) and sum(len(x["leg"]["pal"]) for x in par) == len(c1["leg"]["pal"]), f"dividir: as palavras ficam com a parte certa ({[x['txt'] for x in par]})")
        # desfazer volta
        pg.once("dialog", lambda d: d.accept()); pg.click('#vePropCorpo [data-legacao="apagar"]'); pg.wait_for_timeout(200)
        ok(pg.evaluate(CL + ".filter(c=>c.leg).length") == 0 and pg.evaluate(CL + ".filter(c=>c.tipo==='video').length") == 1, "🗑 APAGAR TODAS tira só as legendas")
        # 5) função antiga (sem palavras) e erros
        resposta["j"] = {"texto": RESP["texto"], "trechos": RESP["trechos"]}
        r = pg.evaluate("(async()=>{const a=new Float32Array(48000*3).map((x,i)=>Math.sin(i/20)*0.3);const r=await BWLegendas.transcrever({L:a,R:a,sr:48000},{lang:'pt'});return r})()")
        ok(r.get("palavras") and not r.get("exato") and r["palavras"][0]["w"] == "Olá" and abs(r["palavras"][0]["i"] - 0.5) < 0.01 and r["palavras"][8]["f"] <= 4.21, "função antiga (só frases): palavras espalhadas na frase, no tempo dela")
        for st, corpo, esperado in ((429, {"erro": "limite"}, "limite"), (503, {"erro": "sem_chave"}, "ativada")):
            resposta["st"], resposta["j"] = st, corpo
            r = pg.evaluate("(async()=>{const a=new Float32Array(48000*2).map((x,i)=>Math.sin(i/20)*0.3);const r=await BWLegendas.transcrever({L:a,R:a,sr:48000});return BWLegendas.msg(r.erro)})()")
            ok(esperado in r, f"erro {st} mostra o motivo ({r})")
        r = pg.evaluate("(async()=>{const a=new Float32Array(48000*2);const r=await BWLegendas.transcrever({L:a,R:a,sr:48000});return r.erro})()")
        ok(r == "mudo", "som mudo: avisa e não envia")
        pg.evaluate("window.BWSync=undefined")
        r = pg.evaluate("(async()=>{const a=new Float32Array(48000*2).map((x,i)=>Math.sin(i/20)*0.3);const r=await BWLegendas.transcrever({L:a,R:a,sr:48000});return r.erro})()")
        ok(r == "sem_login", "sem login: pede para entrar e não envia")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1, "sem estouro lateral")
        ok(not er, f"sem erros de JavaScript ({er[:2]})")
        if cel:   # layout de app: ferramenta "Legendas" na faixa
            pg2 = ctx.new_page(); pg2.goto(BASE + "video.html"); pg2.wait_for_function("window.__veProntoOk === true", timeout=15000); pg2.wait_for_timeout(800)
            nomes = pg2.evaluate("[...document.querySelectorAll('#vaFaixa .va-f span')].map(s=>s.textContent)")
            ok("Legendas" in nomes, f"celular: ferramenta 'Legendas' na faixa ({len(nomes)} ferramentas)")
            pg2.evaluate("[...document.querySelectorAll('#vaFaixa .va-f')].find(b=>b.textContent.includes('Legendas')).click()"); pg2.wait_for_timeout(400)
            ok(pg2.locator("#veJanLeg").count() == 1 or "Ponha na linha do tempo" in pg2.inner_text("body"), "…tocar abre a legenda (ou pede o vídeo antes)")
            pg2.close()
        ctx.close()
    b.close()
print("\n✓ Tudo certo." if not falhas else f"\n✗ {len(falhas)} falha(s)")
os._exit(1 if falhas else 0)
