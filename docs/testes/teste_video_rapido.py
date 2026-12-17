#!/usr/bin/env python3
"""Teste local (16/12, dono: "take selecionado → índice de ajustes; clica e abre exposição, nitidez, cor… e keyframes para áudio, opacidade"):
AJUSTE RÁPIDO na faixa do celular. Take de vídeo: Volume › (volume, entrada/saída suave, mudo), Ajustar › (14 ajustes de cor, um por vez),
Opacidade, Tamanho e posição ›; take de som: Volume, Entrada suave, Saída suave, Mudo direto na faixa. Barra de um ajuste com ◆ (ponto na agulha).
Confere que a barra grava nos campos de verdade (grade, vol, op), que o ◆ de volume cria pontos e que o SOM que sai obedece aos pontos
(no play novo e no antigo), e que nada estoura a tela.  Uso (na raiz): python3 docs/testes/teste_video_rapido.py"""
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_emendas.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8879", "PORTA = 8894")
exec(src)
F = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: F.append(m)
ROT = "[...document.querySelectorAll('#vaFaixa .va-f')].map(b=>b.textContent.trim())"
def toca(pg, rot):
    pg.evaluate("(r)=>{const b=[...document.querySelectorAll('#vaFaixa .va-f')].find(x=>x.textContent.trim()===r); if(!b) throw new Error('sem '+r); b.click()}", rot); pg.wait_for_timeout(250)
def barra(pg, v):
    pg.evaluate("(v)=>{const r=document.getElementById('vaRapR'); r.value=v; r.dispatchEvent(new Event('input',{bubbles:true})); r.dispatchEvent(new Event('change',{bubbles:true}))}", v); pg.wait_for_timeout(150)
RMS = """(async(t)=>{const a=__video.actx(),an=a.createAnalyser();an.fftSize=2048;__video.mestre().connect(an);const tb=new Float32Array(2048);let m=0,n=0;
 await new Promise(r=>{const i=setInterval(()=>{const T=__video.T();if(T>=t&&T<t+0.5){an.getFloatTimeDomainData(tb);let s=0;for(const x of tb)s+=x*x;m+=Math.sqrt(s/tb.length);n++}if(T>t+0.55||!__video.tocando()){clearInterval(i);r()}},30)});return n?m/n:-1})"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    ua = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"
    cx = b.new_context(viewport={"width": 390, "height": 800}, service_workers="block", is_mobile=True, has_touch=True, user_agent=ua); cx.route("**/*", rota); cx.add_init_script(SIMULA)
    pg = cx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    montar(pg)
    cid = pg.evaluate("(()=>{const c=__video.P().clips.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini)[0];__video.irPara(c.ini+0.5);__video.sel(c.id);VEApp.faixa();return c.id})()"); pg.wait_for_timeout(500)
    L = pg.evaluate(ROT); print("   vídeo:", L)
    ok(all(x in L for x in ["Volume", "Ajustar", "Opacidade", "Tamanho e posição"]) and "Dividir" not in L, "take de vídeo: (Dividir só na barra ao lado) Volume, Ajustar, Opacidade e Tamanho e posição na faixa")
    toca(pg, "Ajustar"); L = pg.evaluate(ROT)
    ok(all(x in L for x in ["Exposição", "Contraste", "Saturação", "Nitidez", "Temperatura", "Vinheta"]) and len(L) >= 15, f"Ajustar abre os ajustes de cor um a um ({len(L)} itens)")
    ok(pg.evaluate("!document.getElementById('vaRap').hidden && document.getElementById('vaRapN').textContent") == "Exposição", "…e já mostra a barra da Exposição")
    barra(pg, 40); ok(pg.evaluate(f"__video.P().clips.find(c=>c.id==='{cid}').grade.expo") == 40, "a barra grava a exposição no take (grade.expo = 40)")
    toca(pg, "Nitidez"); barra(pg, 30)
    ok(pg.evaluate(f"(()=>{{const g=__video.P().clips.find(c=>c.id==='{cid}').grade;return g.nit===30&&g.expo===40&&document.getElementById('vaRapN').textContent==='Nitidez'}})()"), "tocar em Nitidez troca a barra e grava só a nitidez")
    ok(pg.evaluate("document.getElementById('vaRapK').hidden"), "ajuste de cor não mostra ◆ (sem ponto de cor por enquanto)")
    g = pg.evaluate("(()=>{const r=document.getElementById('vaRap').getBoundingClientRect(),f=document.getElementById('vaFaixa').getBoundingClientRect();return {b:r.bottom,ft:f.top,l:r.left,rr:r.right,sw:document.documentElement.scrollWidth,iw:innerWidth}})()")
    ok(abs(g["b"] - g["ft"]) <= 2 and g["l"] >= 0 and g["rr"] <= g["iw"] + 0.5 and g["sw"] <= g["iw"], f"a barra fica colada em cima da faixa, dentro da tela ({g})")
    pg.evaluate("document.querySelector('#vaFaixa .va-f.volta').click()"); pg.wait_for_timeout(250)
    ok("Ajustar" in pg.evaluate(ROT) and pg.evaluate("document.getElementById('vaRap').hidden"), "‹ volta ao índice do take e fecha a barra")
    toca(pg, "Opacidade"); barra(pg, 60); ok(pg.evaluate(f"__video.P().clips.find(c=>c.id==='{cid}').op") == 60 and not pg.evaluate("document.getElementById('vaRapK').hidden"), "Opacidade: barra grava e tem ◆")
    pg.evaluate("document.getElementById('vaRapZ').click()"); pg.wait_for_timeout(200); ok(pg.evaluate(f"__video.P().clips.find(c=>c.id==='{cid}').op == null"), "↺ volta a opacidade ao padrão")
    toca(pg, "Tamanho e posição"); L = pg.evaluate(ROT); ok(all(x in L for x in ["Tamanho", "Giro", "Posição ↔", "Posição ↕"]), "Tamanho e posição abre tamanho, giro e posição")
    pg.evaluate("document.querySelector('#vaFaixa .va-f.volta').click()"); pg.wait_for_timeout(200)
    toca(pg, "Volume"); L = pg.evaluate(ROT); ok(all(x in L for x in ["Volume", "Entrada suave", "Saída suave", "Mudo"]), f"Volume abre volume, entrada/saída suave e mudo {L}")
    pg.evaluate("document.getElementById('vaRapK').click()"); pg.wait_for_timeout(250)
    pg.evaluate(f"__video.irPara(__video.P().clips.find(c=>c.id==='{cid}').ini+3)"); pg.wait_for_timeout(300); barra(pg, 0)
    kf = pg.evaluate(f"__video.P().clips.find(c=>c.id==='{cid}').kf.vol"); ok(kf and len(kf) == 2 and kf[0]["v"] == 100 and kf[1]["v"] == 0, f"◆ no volume: dois pontos (100% → 0%) {kf}")
    ok(pg.evaluate("document.getElementById('vaRapK').classList.contains('on') && document.getElementById('vaRapK').dataset.n") == "2", "o ◆ acende na agulha e mostra quantos pontos")
    for modo in ("novo", "antigo"):
        if modo == "antigo":
            pg.wait_for_timeout(900); pg.evaluate("localStorage.setItem('ui_ve_somrel','nao')"); pg.reload(); pg.wait_for_function("window.__veProntoOk === true", timeout=30000); pg.wait_for_timeout(2500)
        else:
            pg.evaluate("__video.mixAgendar()"); pg.wait_for_function("__video.srel().pronta", timeout=30000)
        pg.evaluate("__video.sel(null); __video.irPara(0); __video.tocar(); 0"); pg.wait_for_timeout(250)
        a = pg.evaluate(RMS + "(0.5)"); c = pg.evaluate(RMS + "(3.1)"); d = pg.evaluate(RMS + "(4.6)"); pg.evaluate("__video.parar()")
        ok(a > 0.03 and c < a * 0.2 and d > 0.03, f"play {modo}: o som obedece aos pontos (0,5 s {a:.3f} · 3,1 s {c:.3f} · take seguinte {d:.3f})")
    # take de som
    pg.evaluate("localStorage.removeItem('ui_ve_somrel')")
    aid = pg.evaluate("(()=>{const P=__video.P(),c=P.clips.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini)[1],a=JSON.parse(JSON.stringify(c));a.id='tst_a';a.tipo='audio';a.trilha='a1';delete a.kf;P.clips.push(a);__video.tudo();__video.irPara(a.ini+1);__video.sel('tst_a');VEApp.faixa();return a.id})()"); pg.wait_for_timeout(600)
    L = pg.evaluate(ROT); print("   som:", L)
    ok(all(x in L for x in ["Volume", "Entrada suave", "Saída suave", "Mudo"]) and "Ajustar" not in L and "Dividir" not in L, "take de SOM: Volume, Entrada suave, Saída suave e Mudo (Dividir só na barra ao lado) direto na faixa")
    toca(pg, "Entrada suave"); barra(pg, 1.5); ok(pg.evaluate("__video.P().clips.find(c=>c.id==='tst_a').fin") == 1.5, "Entrada suave grava no take de som (1,5 s)")
    toca(pg, "Volume"); barra(pg, 50); ok(pg.evaluate("__video.P().clips.find(c=>c.id==='tst_a').vol") == 50, "Volume do som grava (50%)")
    toca(pg, "Mudo"); ok(pg.evaluate("__video.P().clips.find(c=>c.id==='tst_a').vol") == 0 and "Devolver o som" in pg.evaluate(ROT), "Mudo silencia e vira 'Devolver o som'")
    pg.evaluate("__video.sel(null); VEApp.faixa()"); pg.wait_for_timeout(300); ok(pg.evaluate("document.getElementById('vaRap').hidden"), "largar o take fecha a barra")
    ok(not erros, f"sem erro de JS {erros[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not F else f"❌ {len(F)} falha(s): {F}"))
