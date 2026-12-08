#!/usr/bin/env python3
"""CONTROLE DE AJUSTES (08/12): lista do que foi mexido no take, liga/desliga, intensidade, grupos e PRESETS DE AJUSTES (salvar, arrastar até outro take).
Confere o PIXEL (cor desligada = original; 50% = meio do caminho) e o som pelas contas do editor."""
import http.server, os, socketserver, sys, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _sem_sri  # noqa
from playwright.sync_api import sync_playwright
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."); PORTA = 8793; TMP = "/tmp/t_ctl"
os.makedirs(TMP, exist_ok=True)
from PIL import Image
Image.new("RGB", (720, 1280), (120, 90, 60)).save(f"{TMP}/a.png"); Image.new("RGB", (720, 1280), (60, 90, 120)).save(f"{TMP}/b.png")
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {}}},channel(){return {on(){return this},subscribe(){return this}}}}}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
PIX = "(()=>{const c=document.getElementById('veCv');__video.desenhar&&__video.desenhar();const d=c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data;return [d[0],d[1],d[2]]})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept(d.default_value) if d.type == "prompt" else d.accept())
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.set_input_files("#veArq", [f"{TMP}/a.png", f"{TMP}/b.png"]); pg.wait_for_function("Object.keys(__video.MID).length === 2", timeout=15000); pg.wait_for_timeout(300)
        for n in ("a.png", "b.png"):
            pg.evaluate("document.querySelector('#veLib [data-mid=\"' + Object.values(__video.MID).find(m => m.nome === '" + n + "').id + '\"]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("(()=>{const P=__video.P();P.clips[0].ini=0;P.clips[0].dur=3;P.clips[1].ini=3;P.clips[1].dur=3;__video.sel(P.clips[0].id);__video.irPara(1)})()"); pg.wait_for_timeout(400)
        p0 = pg.evaluate(PIX)
        ok(pg.locator('#vePropCorpo [data-g="ctl"]').count() == 0, "take sem ajustes: o Controle de Ajustes não aparece")
        pg.evaluate("(()=>{const c=__video.P().clips[0];c.grade={exp:60,sat:-80};c.op=60;__video.sel(null);__video.sel(c.id);__video.irPara(1)})()"); pg.wait_for_timeout(500)
        p1 = pg.evaluate(PIX)
        ok(abs(p1[0] - p0[0]) > 12, f"cor aplicada muda o pixel ({p0} → {p1})")
        ok(pg.locator('#vePropCorpo [data-g="ctl"] [data-ctlk="cor"]').count() == 1 and pg.locator('#vePropCorpo [data-ctlk="op"]').count() == 1, "o Controle lista COR e OPACIDADE")
        pg.evaluate("(()=>{const h=document.querySelector('#vePropCorpo [data-g=\"ctl\"] h4');if(h&&h.classList.contains('fechada'))h.click()})()")
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctlk=\"op\"] [data-ctl=\"on\"]').click()"); pg.wait_for_timeout(300)
        pg.evaluate("(()=>{const i=document.querySelector('#vePropCorpo [data-ctlint=\"cor\"]');i.value=50;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(300)
        pm = pg.evaluate(PIX)
        pg.evaluate("(()=>{const i=document.querySelector('#vePropCorpo [data-ctlint=\"cor\"]');i.value=100;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(200)
        pc = pg.evaluate(PIX)
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctlk=\"cor\"] [data-ctl=\"on\"]').click()"); pg.wait_for_timeout(300)
        pd = pg.evaluate(PIX)
        ok(max(abs(pd[i] - p0[i]) for i in range(3)) <= 3, f"COR e OPACIDADE desligadas = pixel original ({pd} × {p0})")
        ok(min(p0[0], pc[0]) < pm[0] < max(p0[0], pc[0]) or abs(pm[0] - (p0[0] + pc[0]) / 2) < 25, f"intensidade 50% fica no meio do caminho ({p0[0]} · {pm[0]} · {pc[0]})")
        ok(pg.evaluate("__video.P().clips[0].grade.exp") == 60, "desligar/dosar não apaga o valor guardado")
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctlk=\"cor\"] [data-ctl=\"on\"]').click()"); pg.wait_for_timeout(200)
        # grupo
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctl=\"grupo\"]').click()"); pg.wait_for_timeout(300)
        gid = pg.evaluate("__video.P().clips[0].ctl.grupos[0].id")
        pg.evaluate("(()=>{const s=document.querySelector('#vePropCorpo [data-ctlgrp=\"cor\"]');s.value='" + gid + "';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(300)
        ok(pg.locator(f'#vePropCorpo [data-ctlg="{gid}"] [data-ctlk="cor"]').count() == 1, "ajuste entra no grupo (pasta)")
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctl=\"gon\"]').click()"); pg.wait_for_timeout(300)
        pgx = pg.evaluate(PIX)
        ok(max(abs(pgx[i] - p0[i]) for i in range(3)) <= 3, "grupo desligado desliga o que está dentro")
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctl=\"gon\"]').click()"); pg.wait_for_timeout(200)
        # ver sem ajustes
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctlk=\"op\"] [data-ctl=\"on\"]').click()"); pg.wait_for_timeout(200)
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctl=\"tudo\"]').click()"); pg.wait_for_timeout(300)
        pt = pg.evaluate(PIX); ok(max(abs(pt[i] - p0[i]) for i in range(3)) <= 3, "◐ VER SEM OS AJUSTES mostra o original")
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctl=\"tudo\"]').click()"); pg.wait_for_timeout(200)
        # som: intensidade entra nas contas
        r = pg.evaluate("(()=>{const c={tipo:'audio',hum:60,ruido:3,rev:2,ctl:{int:{hum:50},off:{ruido:1}}};const k=__video.somCfg(c);return [k.humT,k.hp,k.revM]})()")
        ok(r[0] == 0.5 and r[1] <= 11 and r[2] == 1, f"som: zumbido a 50% e ruído desligado entram na conta do som {r}")
        # preset: salvar o grupo e aplicar no 2º take arrastando
        pg.evaluate("document.querySelector('#vePropCorpo [data-ctl=\"gsalvar\"]').click()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("JSON.parse(localStorage.getItem('ui_ve_ajpresets')||'[]').length") == 1, "★ guarda o grupo como preset neste aparelho")
        pg.evaluate("document.querySelector('#veAbas [data-aba=\"aj\"]').click()"); pg.wait_for_timeout(300)
        ok(pg.locator("#veLib .ve-ajp").count() == 1, "preset aparece na aba Ajustes da biblioteca")
        if largura > 800:
            a = pg.locator("#veLib .ve-ajp").bounding_box(); pg.evaluate("document.querySelector('#veFaixas [data-clip=\"' + __video.P().clips[1].id + '\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200)
            a = pg.locator("#veLib .ve-ajp").bounding_box(); t = pg.locator("#veFaixas .ve-clip").nth(1).bounding_box()
            if a and t:
                pg.mouse.move(a["x"] + 20, a["y"] + 30); pg.mouse.down(); pg.mouse.move(a["x"] + 40, a["y"] + 50, steps=3); pg.mouse.move(t["x"] + t["width"] / 2, t["y"] + t["height"] / 2, steps=8); pg.wait_for_timeout(150); pg.mouse.up(); pg.wait_for_timeout(400)
            ok(pg.evaluate("(()=>{const g=__video.P().clips[1].grade;return !!g&&g.exp===60})()"), "ARRASTAR o preset até outro take aplica os ajustes")
        else:
            pg.evaluate("__video.sel(__video.P().clips[1].id)"); pg.wait_for_timeout(200); pg.evaluate("document.querySelector('#veLib .ve-ajp').click()"); pg.wait_for_timeout(400)
            ok(pg.evaluate("(()=>{const g=__video.P().clips[1].grade;return !!g&&g.exp===60})()"), "TOCAR no preset aplica no take escolhido")
        ok(not erros, f"0 erros de JS {erros[:2]}")
        ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, "sem estouro na largura")
        ctx.close()
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + " | ".join(falhas)))
