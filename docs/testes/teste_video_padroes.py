#!/usr/bin/env python3
"""MEUS PADRÕES do editor de vídeo (08/12): aba completa de padrões do usuário + pergunta ao começar um projeto.
Confere: abas (som, texto, marca, cor, exportar, projeto); fonte e cor valem no texto novo; tempo da foto; vinheta de abertura e de fim e a
logo entram no projeto, a vinheta do fim e a logo acompanham o vídeo quando ele cresce; formato de exportação já vem escolhido; cor pronta
entra nos takes novos; ao começar projeto: COM O MEU PADRÃO (formato + marca) ou DO ZERO (ajustes de fábrica); nada sai do aparelho.
1280 e 390 px.   Uso (na raiz): python3 docs/testes/teste_video_padroes.py"""
import http.server, os, socketserver, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_pad"; PORTA = 8892
os.makedirs(TMP, exist_ok=True)
from PIL import Image
for n, c in (("abertura", (220, 30, 30)), ("fim", (30, 30, 220)), ("foto1", (30, 180, 60)), ("foto2", (200, 200, 40))): Image.new("RGB", (360, 640), c).save(f"{TMP}/{n}.png")
Image.new("RGBA", (200, 100), (255, 255, 255, 255)).save(f"{TMP}/logo.png")
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q}}}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"; FORA = []
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    if "/storage/v1/object/public/trends/" not in u: FORA.append(u)
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
CL = "__video.P().clips"
def por(pg, nome):
    pg.evaluate("document.querySelector('#veLib [data-mid=\"' + Object.values(__video.MID).find(m => m.nome.indexOf('" + nome + "')>=0).id + '\"]').click()"); pg.wait_for_timeout(300)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for largura, altura in ((1280, 900), (390, 844)):
        print(f"\n=== {largura}px ===")
        FORA.clear(); ctx = b.new_context(viewport={"width": largura, "height": altura}, service_workers="block", has_touch=largura < 500); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []
        pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "video.html?layout=classico"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        pg.set_input_files("#veArq", [f"{TMP}/foto1.png", f"{TMP}/foto2.png"]); pg.wait_for_function("Object.keys(__video.MID).length === 2", timeout=15000); pg.wait_for_timeout(300)
        pg.evaluate("__video.abrirPadroes()"); pg.wait_for_selector("#veJanPad", timeout=3000)
        abas = pg.evaluate("[...document.querySelectorAll('#veJanPad [data-pdaba]')].map(b=>b.dataset.pdaba).join(',')")
        ok(abas == "som,texto,marca,cor,exp,proj", "a aba MEUS PADRÕES tem som, texto, marca, cor, exportar e projeto")
        pg.click('[data-pdaba="texto"]'); pg.select_option("#vePdFonte", "Anton"); pg.evaluate("(()=>{const e=document.getElementById('vePdCorT');e.value='#ffcc00';e.dispatchEvent(new Event('input',{bubbles:true}))})()")
        ok(pg.locator("#vePdAm").is_visible() and not pg.locator("#vePdPct").is_visible(), "só a aba escolhida aparece (texto, com a amostra da letra)")
        pg.click('[data-pdaba="proj"]'); pg.click('#vePdFoto [data-v="2"]'); pg.click('#vePdFmt [data-v="16:9"]')
        pg.click('[data-pdaba="exp"]'); pg.select_option("#vePdExp", "whats")
        pg.click('[data-pdaba="cor"]'); pg.select_option("#vePdLook", "quente")
        pg.click('[data-pdaba="marca"]')
        for k, a in (("vinIni", "abertura"), ("vinFim", "fim"), ("logo", "logo")):
            pg.set_input_files(f'#veJanPad [data-pdarq="{k}"]', f"{TMP}/{a}.png"); pg.wait_for_function(f"!!__video.padroes().{k}", timeout=10000)
        pg.click('#vePdPos [data-v="ie"]'); pg.wait_for_timeout(150)
        ok(pg.evaluate("document.querySelectorAll('#veJanPad [data-arq].tem').length") == 3 and pg.locator("#vePdTela").is_visible(), "vinheta de abertura, de fim e logo guardadas; desenho mostra onde a logo fica")
        ok(pg.evaluate("Object.keys(__video.MID).length") == 5 and pg.evaluate("JSON.parse(localStorage.getItem('ui_ve_padroes')).fonte") == "Anton", "tudo guardado no aparelho")
        pg.locator("#veJanPad .ve-bt.pri[data-fechar]").click(); pg.wait_for_timeout(200)
        por(pg, "foto1")
        c = pg.evaluate(CL + "[0]")
        ok(abs(c["dur"] - 2) < 0.01 and c.get("look") == "quente" and bool(c.get("grade")), "foto nova entra com 2 s e com a cor padrão (Quente)")
        pg.evaluate("__video.padAplicar()"); pg.wait_for_timeout(300)
        r = pg.evaluate("(()=>{const c=" + CL + ",f=k=>c.find(x=>x.pad===k),n=c.find(x=>!x.pad);return {vi:f('vinIni'),vf:f('vinFim'),lg:f('logo'),n:n}})()")
        ok(r["vi"]["ini"] == 0 and abs(r["n"]["ini"] - r["vi"]["dur"]) < 0.02, "vinheta de abertura no começo; o take andou para depois dela")
        fim = r["n"]["ini"] + r["n"]["dur"]
        ok(abs(r["vf"]["ini"] - fim) < 0.02, "vinheta de fim logo depois do último take")
        ok(abs(r["lg"]["ini"] - r["vi"]["dur"]) < 0.02 and abs(r["lg"]["dur"] - r["n"]["dur"]) < 0.02 and r["lg"]["op"] == 70 and r["lg"]["x"] < 0 and r["lg"]["y"] > 0 and r["lg"]["trilha"] != "v1", "logo por cima só do conteúdo, 70% de opacidade, embaixo à esquerda, em camada própria")
        pg.evaluate(f"__video.irPara({{}})".format("") if False else "__video.irPara(" + str(fim) + ")"); pg.wait_for_timeout(150); por(pg, "foto2"); pg.wait_for_timeout(200)
        r2 = pg.evaluate("(()=>{const c=" + CL + ",f=k=>c.find(x=>x.pad===k);let fim=0;c.forEach(x=>{if(!x.pad)fim=Math.max(fim,x.ini+x.dur)});return {vf:f('vinFim').ini,lg:f('logo').dur,fim:fim,ini:f('vinIni').dur}})()")
        ok(abs(r2["vf"] - r2["fim"]) < 0.02 and abs(r2["lg"] - (r2["fim"] - r2["ini"])) < 0.02 and r2["fim"] > fim + 1, "o vídeo cresceu: a vinheta de fim e a logo acompanharam sozinhas")
        pg.click("#veTexto"); pg.wait_for_timeout(250)
        t = pg.evaluate(CL + ".find(c=>c.tipo==='texto')")
        ok(t["fonte"] == "Anton" and t["cor"].lower() == "#ffcc00", "texto novo já vem com a MINHA fonte e cor")
        pg.evaluate("__video.abrirExportar()"); pg.wait_for_selector("#veJanExp", timeout=3000)
        ok(pg.evaluate("document.querySelector('#veJanExp [data-pronto=\"whats\"]').classList.contains('on')"), "exportar já abre no MEU formato (WhatsApp)")
        pg.locator("#veJanExp [data-fechar]").first.click(); pg.wait_for_timeout(150)
        # começar projeto
        pg.evaluate("window.__vePadTeste=1;window.__veEntradaTeste=1"); pg.click("#veNovo"); pg.wait_for_selector('[data-ent="novo"]', timeout=3000); pg.click('[data-ent="novo"]'); pg.click('[data-ent="criar"]'); pg.wait_for_selector("#veJanIni", timeout=3000)
        ok("vinheta de abertura" in pg.inner_text('#veJanIni [data-ini="pad"]') and pg.locator('#veJanIni [data-ini="zero"]').is_visible(), "ao começar: COM O MEU PADRÃO (com o resumo) ou DO ZERO")
        pg.click('#veJanIni [data-ini="zero"]'); pg.wait_for_timeout(300); pg.click("#veTexto"); pg.wait_for_timeout(200)
        ok(pg.evaluate("__video.P().padrao") == 0 and pg.evaluate(CL + ".length") == 1 and pg.evaluate(CL + "[0].fonte") == "Montserrat", "DO ZERO: projeto limpo e texto com a letra de fábrica")
        pg.click("#veNovo"); pg.wait_for_selector('[data-ent="novo"]', timeout=3000); pg.click('[data-ent="novo"]'); pg.click('[data-ent="criar"]'); pg.wait_for_selector("#veJanIni", timeout=3000); pg.click('#veJanIni [data-ini="pad"]'); pg.wait_for_timeout(400)
        pp = pg.evaluate("(()=>{const P=__video.P();return [P.padrao,P.fmt,P.clips.map(c=>c.pad).sort().join(',')]})()")
        ok(pp[0] == 1 and pp[1] == "16:9" and pp[2] == "logo,vinFim,vinIni", f"COM O MEU PADRÃO: formato 16:9, vinhetas e logo já no projeto ({pp})")
        ok(not erros, "sem erros de JS " + str(erros[:2])); ok(not FORA, "nada saiu do aparelho " + str(FORA[:2]))
        pg.evaluate("localStorage.removeItem('ui_ve_padroes')"); ctx.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): " + "; ".join(falhas))); srv.shutdown()
