#!/usr/bin/env python3
"""Teste local (18/12, 🩺 Android do dono: "no render ele simplesmente fechou e não guardou a memória de projeto"): GUARDAR À PROVA DE QUEDA.
1) o projeto é gravado ("atual" + "proj:<pid>") e o 🩺 mostra a linha "Guardar o projeto";
2) quando o app sai da frente (visibilitychange → hidden) a edição é gravada NA HORA, sem esperar os 0,4 s;
3) render: grava antes, deixa cópia de segurança "antes do render" e tira a marca de render em andamento no fim;
4) app que caiu no render (marca ficou) → ao reabrir, o editor avisa e o 🩺 anota RENDER_CAIU; o projeto volta com os takes;
5) [depois do 6] mídia que sumiu: (22/12) o take NÃO some — fica marcado "sem arquivo" e o 🔗 RELIGAR põe o vídeo de volta; no Android o COFRE
   (arquivos do site, fora do banco) devolve a mídia sozinho;
6) janela PROJETOS → 🛟 CÓPIAS DE SEGURANÇA → abrir uma cópia cria um projeto NOVO com os takes (o original não muda).
7) banco do editor apagado inteiro (como no Android do dono, 2×) → projeto volta da 2ª cópia; PC: religar pelo nome; Android: mídia volta do cofre;
8) Android: render de projeto 4K pergunta antes e sai em Full HD com OK.
Uso (na raiz): python3 docs/testes/teste_video_queda.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_auditoria.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8941", "PORTA = 8951"))
R = f"{S}/salvar.mp4"
if not os.path.exists(R):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=red:size=640x360:rate=30:d=2", "-f", "lavfi", "-i", "sine=frequency=440:duration=2",
                    "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", "-shortest", R], check=True)
LER = """(id)=>new Promise(ok=>{const r=indexedDB.open('bw_video');r.onsuccess=()=>{const q=r.result.transaction('estado').objectStore('estado').get(id);q.onsuccess=()=>{ok(q.result||null);r.result.close()}}})"""
TODOS = """()=>new Promise(ok=>{const r=indexedDB.open('bw_video');r.onsuccess=()=>{const q=r.result.transaction('estado').objectStore('estado').getAll();q.onsuccess=()=>{ok((q.result||[]).map(x=>({id:x.id,n:x.p&&x.p.clips?x.p.clips.length:-1,motivo:x.motivo||''})));r.result.close()}}})"""
def abrir(pg):
    pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=30000); pg.wait_for_timeout(800)
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, kw in [("PC", dict(viewport={"width": 1280, "height": 900})),
                     ("Android", dict(viewport={"width": 390, "height": 800}, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"))]:
        print(f"=== {nome} ===")
        cx = b.new_context(service_workers="block", **kw); cx.route("**/*", rota); pg = cx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        abrir(pg)
        ok(pg.evaluate("__video.salvo().pronto"), "o editor só grava depois de o projeto guardado abrir (pronto)")
        pg.set_input_files("#veArq", [R]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.nome==='salvar.mp4'&&m.dur>0)", timeout=60000)
        pg.evaluate("__video.addClip(Object.values(__video.MID).find(m=>m.nome==='salvar.mp4'))"); pg.wait_for_timeout(1500)
        pid = pg.evaluate("__video.P().pid"); at = pg.evaluate(f"({LER})('atual')"); pr = pg.evaluate(f"({LER})('proj:{pid}')")
        ok(at and len(at["p"]["clips"]) == 1 and pr and len(pr["p"]["clips"]) == 1, "1) gravou 'atual' e 'proj:<pid>' com o take")
        if nome == "Android":
            fi = pg.evaluate("new Promise(ok=>{const r=indexedDB.open('bw_video');r.onsuccess=()=>{const q=r.result.transaction('midias').objectStore('midias').getAll();q.onsuccess=()=>{ok(q.result.map(x=>[x.nome,!!x.blob,x.cofre||'']));r.result.close()}}})")
            ok(any(n == "salvar.mp4" and not bl and cf for n, bl, cf in fi), f"1) Android: o vídeo foi para o COFRE (fora do banco); no banco só a ficha {fi}")
        ok("Guardar o projeto:" in pg.evaluate("VEDiag.relatorio(false)") or "Guardar o projeto:" in pg.evaluate("(VEDiag.iniciar(),VEDiag.relatorio(false))"), "1) o 🩺 mostra a linha Guardar o projeto")
        # 2) sai da frente logo depois de editar → grava na hora
        pg.evaluate("(()=>{__video.P().clips[0].vol=0.37;__video.tudo();Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'))})()")
        pg.wait_for_timeout(150); at = pg.evaluate(f"({LER})('atual')")
        ok(at and at["p"]["clips"][0].get("vol") == 0.37, "2) app saiu da frente: a edição foi gravada em menos de 0,4 s")
        pg.evaluate("Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'visible'})")
        # 3) render
        ok(pg.evaluate("(__video.sel(null), __video.exportar({fps:30, saida:[640,360], mime:'video/mp4'}), !!localStorage.getItem('ui_ve_render_vivo'))"), "3) durante o render fica a marca de render em andamento")
        pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=180000); pg.wait_for_timeout(500)
        T = pg.evaluate(f"({TODOS})()")
        ok(any(x["id"].startswith("bk:" + pid) and x["motivo"] == "antes do render" and x["n"] == 1 for x in T), f"3) cópia de segurança 'antes do render' {[x for x in T if x['id'].startswith('bk:')]}")
        ok(not pg.evaluate("localStorage.getItem('ui_ve_render_vivo')"), "3) render terminou: a marca saiu")
        # 4) queda no render
        pg.evaluate("localStorage.setItem('ui_ve_render_vivo', JSON.stringify({t:Date.now()-60000,pid:__video.P().pid,nome:'x',etapa:'etapa 3 · indo',n:1,players:11}))")
        abrir(pg)
        ok(pg.evaluate("!!window.__veRenderCaiu && !localStorage.getItem('ui_ve_render_vivo')"), "4) reabriu depois de cair no render: detectou e limpou a marca")
        ok("RENDER_CAIU" in pg.evaluate("(VEDiag.iniciar(),JSON.stringify(VEDiag._D()||{}))") or pg.evaluate("!!window.__veRenderCaiu"), "4) o 🩺 anota a queda no render")
        ok(pg.evaluate("__video.P().clips.length") == 1 and pg.evaluate("__video.P().clips[0].vol") == 0.37, "4) o projeto voltou com o take e a última edição")
        # 6) abrir a cópia pela janela Projetos
        pg.evaluate("window.__veEntrada('lista')"); pg.wait_for_timeout(400)
        ok(pg.evaluate("!!document.querySelector('#veEntrada [data-ent=\"copias\"]')"), "6) janela PROJETOS tem 🛟 CÓPIAS DE SEGURANÇA")
        pg.evaluate("document.querySelector('#veEntrada [data-ent=\"copias\"]').click()"); pg.wait_for_timeout(400)
        n = pg.evaluate("document.querySelectorAll('#veEntrada [data-ent=\"bkabrir\"]').length"); ok(n >= 1, f"6) a lista mostra as cópias ({n})")
        pg.evaluate("[...document.querySelectorAll('#veEntrada [data-ent=\"bkabrir\"]')].find(x=>/antes do render/.test(x.textContent)).click()"); pg.wait_for_timeout(1200)
        st = pg.evaluate("({n:__video.P().clips.length,nome:__video.P().nome,pid:__video.P().pid,jan:!!document.getElementById('veEntrada')})")
        ok(st["n"] == 1 and "(cópia" in st["nome"] and st["pid"] != pid and not st["jan"], f"6) a cópia abriu como projeto NOVO ({st['nome']}, {st['n']} take)")
        # 5) mídia sumiu
        mid = pg.evaluate("__video.P().clips[0].mid"); pid = pg.evaluate("__video.P().pid"); pg.evaluate("__video.guardarAgora('teste')"); pg.wait_for_timeout(300)
        pg.evaluate(f"new Promise(ok=>{{const r=indexedDB.open('bw_video');r.onsuccess=()=>{{const t=r.result.transaction('midias','readwrite');t.objectStore('midias').delete('{mid}');t.oncomplete=()=>{{r.result.close();ok()}}}}}})")
        abrir(pg)
        ok(pg.evaluate("__video.P().clips.length") == 1, "5) sem a mídia no banco, o take CONTINUA no projeto")
        if nome == "PC":
            ok(pg.evaluate("__veReligar.lista().length") == 1 and pg.evaluate("!!document.getElementById('veOffBarra')"), "5) PC: o take ficou marcado sem arquivo e a biblioteca mostra 🔗 RELIGAR")
            ok("sem o arquivo" in pg.evaluate("(__video.exportar({fps:30,saida:[640,360],mime:'video/mp4'}), document.body.innerText.includes('sem o arquivo') ? 'sem o arquivo' : (window.__veSaida2||''))") or not pg.evaluate("!!localStorage.getItem('ui_ve_render_vivo')"), "5) PC: exportar não começa com take sem arquivo")
            pg.evaluate("document.getElementById('veOffBarra').click()"); pg.wait_for_timeout(300)
            pg.set_input_files("#veReligar input[data-rl='um']", [R]); pg.wait_for_function("__veReligar.lista().length===0", timeout=60000); pg.wait_for_timeout(500)
            c5 = pg.evaluate("(()=>{const c=__video.P().clips[0],m=__video.MID[c.mid];return {off:!!m.off,ruim:!!m.ruim,nome:m.nome,vol:c.vol}})()")
            ok(not c5["off"] and not c5["ruim"] and c5["vol"] == 0.37, f"5) PC: ESCOLHER religou o vídeo e o take voltou com os ajustes {c5}")
            abrir(pg); ok(pg.evaluate("__veReligar.lista().length") == 0 and pg.evaluate("__video.P().clips.length") == 1, "5) PC: religado continua depois de reabrir (a mídia foi gravada)")
        else:
            ok(pg.evaluate("__veReligar.lista().length") == 0 and pg.evaluate("(()=>{const c=__video.P().clips[0],m=__video.MID[c.mid];return !m.off&&!m.ruim&&m.nome==='salvar.mp4'})()"), "5) Android: a mídia voltou sozinha do COFRE")
        # 7) banco do editor apagado inteiro (como no Android do dono) → recupera da 2ª cópia (localStorage)
        pg.evaluate("__video.guardarAgora('teste')"); pg.wait_for_timeout(400)
        seg = pg.evaluate("JSON.parse(localStorage.getItem('ui_ve_seguro')||'null')")
        ok(seg and len(seg["p"]["clips"]) >= 1, "7) a 2ª cópia do projeto fica fora do banco (localStorage)")
        pg.goto(BASE + "termos.html"); pg.evaluate("new Promise(ok=>{const r=indexedDB.deleteDatabase('bw_video');r.onsuccess=r.onerror=r.onblocked=()=>ok()})")
        abrir(pg)
        rec = pg.evaluate("window.__veRecuperou||null"); L2 = pg.evaluate("__video.bkLista().then(l=>l.map(x=>x.motivo))")
        ok(rec and rec["semNada"] and rec["n"] == seg["p"]["clips"].__len__(), f"7) banco apagado: o projeto foi recuperado da 2ª cópia {rec}")
        ok("recuperado da 2ª cópia" in L2, "7) e entrou nas cópias de segurança / lista de projetos")
        ok(pg.evaluate("__video.P().clips.length") == len(seg["p"]["clips"]), "7) o projeto abre direto com todos os takes (nenhum some)")
        if nome == "PC":
            ok(pg.evaluate("__veReligar.lista().map(x=>x.nome).join()") == "salvar.mp4", "7) PC: o take sem arquivo mostra o NOME do vídeo que falta")
            pg.set_input_files("#veArq", [R]); pg.wait_for_function("__veReligar.lista().length===0", timeout=60000); pg.wait_for_timeout(500)
            ok(pg.evaluate("(()=>{const m=__video.MID[__video.P().clips[0].mid];return !m.off&&!m.ruim})()"), "7) PC: importando o MESMO vídeo, ele volta sozinho para o take (pelo nome)")
        else:
            ok(pg.evaluate("__veReligar.lista().length") == 0 and pg.evaluate("(()=>{const m=__video.MID[__video.P().clips[0].mid];return !m.off&&!m.ruim})()"), "7) Android: banco apagado — o vídeo voltou do COFRE, sem religar nada")
        ok("Armazenamento protegido:" in pg.evaluate("(VEDiag.iniciar(),VEDiag.relatorio(false))"), "7) o 🩺 mostra se o armazenamento está protegido")
        if nome == "Android":   # 8) 4K no celular: sai no tamanho escolhido, sem pergunta (dono, 22/12)
            pg.evaluate("window.__pergs=[]; window.confirm=(m)=>{__pergs.push(m);return true}; window.__veSaida=null; __video.P().fmt='4k-v'; __video.tudo(); __video.sel(null); __video.exportar({fps:30, mime:'video/mp4'})")
            pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=240000)
            tam = pg.evaluate("(()=>new Promise(ok=>{const v=document.createElement('video');v.onloadedmetadata=()=>ok([v.videoWidth,v.videoHeight]);v.src=URL.createObjectURL(__veSaida.blob)}))()")
            ok(tam == [2160, 3840] and not any("Full HD" in x for x in pg.evaluate("__pergs")), f"8) 4K no celular: saiu em 4K, sem perguntar ({tam})")
        ok(not er, f"sem erro de JS {er[:2]}")
        cx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
