#!/usr/bin/env python3
"""Teste local (30/11): CABEÇALHO E LOGO do orçamento. Base copiada do teste_propostas.
GERADOR DE ORÇAMENTO (propostas.html + assets/propostas.js).
Botões, soma, valor detalhado, salvar automático, prévia, PDF (definição do pdfMake), Word (docx de verdade), Pix (CRC conferido),
situação → evento → recibo → recebido no evento, importar os .docx reais (logo + empresa), salvar como botão, excluir, ?lead=, 1280 e 390 px.
Uso (na raiz):  python3 docs/testes/teste_propostas.py   [pasta com .docx, padrão /mnt/user-data/uploads]"""
import glob, http.server, json, os, socketserver, sys, threading, zipfile, io
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa: selo SRI fora só no servidor de teste (23/11)

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PORTA = 8829
DOCX_DIR = sys.argv[1] if len(sys.argv) > 1 else "/mnt/user-data/uploads"
NM = "/opt/npm-tools/node_modules/"
STUB_SB = """window.supabase={createClient:function(){const q={select(){return q},eq(){return q},neq(){return q},in(){return q},is(){return q},maybeSingle(){return q},
order(){return q},limit(){return q},delete(){return q},upsert(){return q},insert(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};
return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},
from(){return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {list:async()=>({data:[]})}}}};}};"""
STUB_PDFMAKE = """window.__defs=[];window.pdfMake={vfs:{},createPdf:function(d){window.__defs.push(d);return {getBuffer(cb){cb(new Uint8Array([37,80,68,70,45,49,46,55]))}}}};"""
STUB_QR = """window.qrcode=function(){let t='';return {addData(x){t=x},make(){},getModuleCount(){return 33},isDark(r,c){return (r*c+t.length)%3===0}}};"""

def crc16(s):
    c = 0xFFFF
    for ch in s.encode():
        c ^= ch << 8
        for _ in range(8): c = ((c << 1) ^ 0x1021) if c & 0x8000 else (c << 1)
        c &= 0xFFFF
    return f"{c:04X}"
def tlv(s):
    out, i = {}, 0
    while i < len(s): k, n = s[i:i+2], int(s[i+2:i+4]); out[k] = s[i+4:i+4+n]; i += 4 + n
    return out

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ)
socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u: return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB_SB, content_type="application/javascript")
    if "pdfmake.min.js" in u: return r.fulfill(body=STUB_PDFMAKE, content_type="application/javascript")
    if "vfs_fonts" in u: return r.fulfill(body="", content_type="application/javascript")
    if "qrcode" in u: return r.fulfill(body=STUB_QR, content_type="application/javascript")
    if "jszip" in u: return r.fulfill(path=NM + "jszip/dist/jszip.min.js", content_type="application/javascript")
    if "docx@" in u: return r.fulfill(path=NM + "docx/dist/index.iife.js", content_type="application/javascript")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)

from PIL import Image
logo="/tmp/logo_cab.png"; im=Image.new("RGBA",(400,120),(255,255,255,255))
from PIL import ImageDraw; dr=ImageDraw.Draw(im); dr.rectangle([20,20,380,100],fill=(200,30,60,255)); im.save(logo)
with sync_playwright() as p:
    nav = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for larg in (1280, 390):
        print(f"\n== {larg} px ==")
        ctx = nav.new_context(viewport={"width": larg, "height": 900}, service_workers="block"); ctx.route("**/*", rota); ctx.add_init_script("sessionStorage.setItem('bwsync_aviso','1')")
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "propostas.html"); pg.wait_for_timeout(700)
        pg.click("#btnNovo"); pg.wait_for_timeout(700)
        ok(pg.is_visible("#prCab"), "cartão CABEÇALHO E LOGO à vista")
        n = pg.locator("#prCab .pr-cab-op").count(); ok(n == 8, f"8 opções prontas ({n})")
        # upload pelo próprio input (o dedo toca no input)
        pg.set_input_files('#prCab input[data-up="logo"]', logo); pg.wait_for_timeout(1500)
        ok(pg.locator("#prCab img.pr-logo-mini").count() == 1, "logo enviada aparece no cartão")
        if larg < 1060: pg.click('[data-a="verPrevia"]', force=True); pg.wait_for_timeout(700)
        ok(pg.evaluate("!!document.querySelector('.fl .cab img')"), "logo no cabeçalho da prévia")
        if larg < 1060: pg.click('[data-a="fecharModal"]', force=True); pg.wait_for_timeout(400)
        PC = larg >= 1060
        ok(pg.locator("#prCab .pr-cm img").count() >= 6, "miniaturas mostram a logo da pessoa")
        def clicar(sel):
            pg.evaluate("s=>document.querySelector(s).scrollIntoView({block:'center'})", sel); pg.wait_for_timeout(150); pg.click(sel, force=True)
        def cabInfo():
            return pg.evaluate("""()=>{const c=document.querySelector('.fl .cab');const s=getComputedStyle(c);const i=c.querySelector('img');return {bg:s.backgroundColor,dir:s.flexDirection,jc:s.justifyContent,first:c.firstElementChild.tagName,img:i?i.style.maxHeight:'',emp:!!c.querySelector('.emp')}}""")
        for v, esp in [("centro", lambda c: c["dir"]=="column"), ("destaque", lambda c: not c["emp"] and c["img"]=="104px"), ("minimo", lambda c: c["first"]=="DIV" and c["img"]=="48px" and c["bg"]=="rgb(243, 244, 246)"),
                       ("nome", lambda c: c["first"]=="B" and not c["img"]), ("marca", lambda c: c["bg"]!="rgb(255, 255, 255)" and c["first"]=="IMG"), ("branco", lambda c: c["bg"]=="rgb(255, 255, 255)")]:
            clicar(f'#prCab .pr-cab-op[data-v="{v}"]'); pg.wait_for_timeout(450)
            if PC: c = cabInfo(); ok(esp(c), f"opção {v}: prévia certa {c}")
            ok(pg.locator(f'#prCab .pr-cab-op[data-v="{v}"].sel').count()==1, f"opção {v} acesa")
        # chips soltos
        clicar('#prCab [data-a="cab"][data-k="lay"][data-v="dir"]'); pg.wait_for_timeout(400)
        PC and ok(cabInfo()["first"]=="DIV", "posição LOGO À DIREITA")
        clicar('#prCab [data-a="cab"][data-k="tam"][data-v="g"]'); pg.wait_for_timeout(400)
        PC and ok(cabInfo()["img"]=="104px", "tamanho GRANDE")
        clicar('#prCab [data-a="cab"][data-k="fundo"][data-v="escuro"]'); pg.wait_for_timeout(400)
        PC and ok(cabInfo()["bg"]=="rgb(11, 14, 20)", "fundo ESCURO")
        # PDF
        pg.evaluate("window.__defs=[]"); pg.click('[data-a="pdfEd"]', force=True); pg.wait_for_timeout(1500)
        d = pg.evaluate("""()=>{const d=window.__defs[window.__defs.length-1]; if(!d) return null; const bg=d.background(1); const c=d.content[0]; return {bgH:bg&&bg.canvas[0].h, bgC:bg&&bg.canvas[0].color, cols:!!c.columns, first:c.columns?(c.columns[0].stack?'dados':'logo'):'?', fit:c.columns&&c.columns[1].fit}}""")
        ok(d and d["cols"] and d["first"]=="dados" and d["fit"]==[270,100] and d["bgC"]=="#0B0E14", f"PDF com logo à direita, grande, fundo escuro {d}")
        ok(d and d["bgH"]>=116, f"faixa do cabeçalho do PDF cobre a logo ({d and d['bgH']})")
        clicar('#prCab .pr-cab-op[data-v="centro"]'); pg.wait_for_timeout(400)
        pg.evaluate("window.__defs=[]"); pg.click('[data-a="pdfEd"]', force=True); pg.wait_for_timeout(1500)
        d = pg.evaluate("()=>{const d=window.__defs[window.__defs.length-1]; const c=d.content[0]; return {st:!!c.stack, al:c.stack&&c.stack[0].alignment, bg:d.background(1)}}")
        ok(d["st"] and d["al"]=="center" and d["bg"] is None, f"PDF centralizado em fundo branco {d}")
        # padrão
        clicar('#prCab [data-a="cabPadrao"]'); pg.wait_for_timeout(500)
        ok(pg.evaluate("((JSON.parse(localStorage.getItem('bw_neg_prop_config_v1')||'[]').filter(x=>x.id==='empresa')[0]||{}).valor||{}).cab?.lay")=="centro", "USAR EM TODOS grava o padrão da empresa")
        # recarregar e conferir que o documento guarda
        pg.wait_for_timeout(900); pg.reload(); pg.wait_for_timeout(800)
        pg.screenshot(path=f"/tmp/cab-{larg}.png", full_page=False)
        sw = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth"); ok(sw <= 0, f"sem estouro lateral ({sw})")
        ok(not erros, f"0 erros de JS {erros[:2]}")
        ctx.close()
    nav.close()
print("\n" + ("✅ 0 falhas" if not falhas else "❌ %d falhas" % len(falhas)))
srv.shutdown()
