"""EDITOR DE FOTOS COMPACTO (21/12): no celular sobra só a foto e os ícones; tocar abre a ferramenta e tocar de novo fecha; opções em grupos
que rolam para o lado; topo livre no iPhone; áreas FOTO e PRESET; CORTE LIVRE com alças e MÁSCARA que se move e estica.
Uso (na raiz): python3 docs/testes/teste_fotos_compacto.py"""
import http.server, os, socketserver, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8871; TMP = "/tmp/teste_fotos_c"; os.makedirs(TMP, exist_ok=True)
im = Image.new("RGB", (1200, 1600), (60, 90, 140)); d = ImageDraw.Draw(im); d.rectangle((0, 0, 600, 800), fill=(200, 60, 50)); d.rectangle((600, 800, 1200, 1600), fill=(60, 170, 90)); im.save(f"{TMP}/a.jpg", quality=95)
STUB = "window.supabase={createClient:function(){const q={select(){return q},eq(){return q},in(){return q},maybeSingle(){return q},order(){return q},limit(){return q},upsert(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){return q},rpc:async()=>({data:null,error:null}),storage:{from(){return {list:async()=>({data:[]})}}}};}};"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    return r.abort()
falhas = []
# procura cor amarela/âmbar/verde na INTERFACE do editor (texto, borda, fundo, traço)
AMARELO = """()=>{const r=new Set();const am=s=>[...String(s).matchAll(/rgba?\\((\\d+), (\\d+), (\\d+)(?:, ([\\d.]+))?/g)].some(m=>(m[4]===undefined||+m[4]>.05)&&+m[1]>150&&+m[2]>100&&(+m[1]-m[3])>70);
document.querySelectorAll('#ed *').forEach(e=>{if(!e.getClientRects().length||e.closest('.c-emoji,.cores')||(e.dataset&&/aSelo|bEst|tema/i.test(e.dataset.k||'')))return;const c=getComputedStyle(e);const tem=[c.color,c.backgroundColor,c.backgroundImage,c.borderTopStyle!=='none'&&c.borderTopWidth!=='0px'?c.borderTopColor:'',c.boxShadow,c.filter,e.matches('input[type=range]')?c.accentColor:''];if(tem.some(am))r.add((e.id||e.className||e.tagName)+':'+tem.map((x,i)=>am(x)?i+'='+x.slice(0,60):'').filter(Boolean).join(';'))});return [...r]}"""
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
RX = "(s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, user_agent=IPHONE, has_touch=True, is_mobile=True, device_scale_factor=2, service_workers="block"); ctx.route("**/*", rota)
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.accept("Meu visual" if d.type == "prompt" else None) if d.type == "prompt" else d.accept())
    pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(800)
    pg.set_input_files("#arquivos", [f"{TMP}/a.jpg"]); pg.wait_for_timeout(1200); pg.evaluate("__fotos.abrir(0)"); pg.wait_for_timeout(900)
    q = lambda s: pg.evaluate(RX + "(" + repr(s) + ")")
    aba = lambda a: (pg.evaluate("a=>document.querySelector('#abas [data-aba=\"'+a+'\"]').click()", a), pg.wait_for_timeout(500))
    tira = lambda n: pg.screenshot(path=f"{TMP}/{n}.png")
    tira("0-nada"); p0 = q("#palco")
    ok(q("#ctrl") is None and q(".ab-rot") is None, "abre só com a foto e os ícones (nenhum painel, nenhum texto)")
    ok(q("#edFechar")[1] >= 50, f"topo livre no iPhone: os botões começam em {q('#edFechar')[1]:.0f} px")
    ok(p0[3] > 844 * 0.62, f"a foto fica com {p0[3] / 844 * 100:.0f}% da altura da tela")
    aba("foto"); tira("1-corte")
    ok(q("#ctrl") is not None and q('[data-k="formato"][data-v="4:5"]') is not None and q("#ctrl .pr-linha") is None, "CORTE abre os formatos em ícone, sem o bloco de presets")
    ok(q("#ctrl")[3] <= 150, f"o painel do corte é baixinho ({q('#ctrl')[3]:.0f} px)")
    aba("foto"); ok(q("#ctrl") is None, "tocar no mesmo ícone fecha o painel")
    aba("ajustes")
    g = pg.evaluate("[...document.querySelectorAll('.grp-b')].map(x=>x.textContent)")
    vis = pg.evaluate("[...document.querySelectorAll('.grp.on .grp-sl .sl')].filter(e=>e.getClientRects().length).map(e=>e.querySelector('input').dataset.k)")
    ok(len(vis) == 1 and pg.locator(".grp.on .sl-chip").count() >= 4, f"LUZ: nomes em fila e UMA barra por vez, fora da rolagem {vis}")
    lb = q(".grp.on .grp-sl .sl input"); ok(lb[2] > 200 and pg.evaluate("!document.querySelector('.grp.on .grp-sl').closest('.grp-rol')"), f"a barra usa a largura toda ({lb[2]:.0f} px)")
    pg.click('.sl-chip[data-sl="aj:contraste"]'); pg.wait_for_timeout(150); ok(q('#ctrl input[data-k="aj:contraste"]') is not None and q('#ctrl input[data-k="aj:exposicao"]') is None, "tocar no nome troca a barra"); ok(pg.evaluate("getComputedStyle(document.querySelector('.sl-chip.on')).color") == "rgb(17, 17, 17)", "nome escolhido legível (letra escura no branco)")
    pg.evaluate("(()=>{const i=document.querySelector('#ctrl input[data-k=\"aj:contraste\"]');i.value=30;i.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("document.querySelector('.sl-chip[data-sl=\"aj:contraste\"]').classList.contains('mexido')"), "o nome do ajuste mexido ganha o pontinho"); tira("2-ajustes")
    pg.evaluate("(()=>{const i=document.querySelector('#ctrl input[data-k=\"aj:contraste\"]');i.value=0;i.dispatchEvent(new Event('input',{bubbles:true}))})()")
    # a FOTO só anda no CORTE (22/12): com zoom, arrastar na foto em AJUSTES não mexe; no CORTE mexe
    pg.evaluate("__fotos.FOTOS[0].zoom=200;__fotos.FOTOS[0].cx=0;__fotos.aba('ajustes')"); pg.wait_for_timeout(400); cvb = q("#cv")
    def arrasta():
        x, y = cvb[0] + cvb[2] / 2, cvb[1] + cvb[3] / 2; pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x - 80, y, steps=6); pg.mouse.up(); pg.wait_for_timeout(250); return pg.evaluate("__fotos.FOTOS[0].cx")
    ok(arrasta() == 0, "em AJUSTES a foto fica parada ao arrastar")
    cdp = ctx.new_cdp_session(pg)
    def toque(tipo, pts): cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pts)]})
    cx0, cy0 = cvb[0] + cvb[2] / 2, cvb[1] + cvb[3] / 2
    toque("touchStart", [(cx0 - 20, cy0)]); toque("touchStart", [(cx0 - 20, cy0), (cx0 + 20, cy0)])
    for k in range(1, 6): toque("touchMove", [(cx0 - 20 - 9 * k, cy0), (cx0 + 20 + 9 * k, cy0)]); pg.wait_for_timeout(30)
    toque("touchEnd", []); pg.wait_for_timeout(300); ok(pg.evaluate("__fotos.FOTOS[0].zoom") == 200, "pinça em AJUSTES não muda o zoom")
    pg.evaluate("__fotos.aba('foto')"); pg.wait_for_timeout(400); cvb = q("#cv"); ok(arrasta() != 0, "no CORTE a foto anda com o dedo"); pg.evaluate("__fotos.FOTOS[0].zoom=100;__fotos.FOTOS[0].cx=0")
    # SEGURAR PARA VER O ORIGINAL
    pg.evaluate("__fotos.G().filtro='pb';__fotos.aba('filtros')"); pg.wait_for_timeout(600); px = "(()=>{const c=document.getElementById('cv');const d=c.getContext('2d').getImageData(c.width*.25|0,c.height*.25|0,1,1).data;return Math.max(d[0],d[1],d[2])-Math.min(d[0],d[1],d[2])})()"
    ob = q("#edOriginal"); cmp_ = q("#edComparar"); ok(ob is not None and abs(ob[0] + ob[2] - cmp_[0]) < 12, "botão ORIGINAL ao lado do ANTES")
    ok(pg.evaluate(px) < 12, "com o filtro P&B a foto está sem cor"); pg.mouse.move(ob[0] + ob[2] / 2, ob[1] + ob[3] / 2); pg.mouse.down(); pg.wait_for_timeout(300); tira("5b-original")
    ok(pg.evaluate(px) > 60 and pg.evaluate("document.getElementById('cv').dataset.modo") == "antes", "SEGURAR mostra a foto original (colorida)"); pg.mouse.up(); pg.wait_for_timeout(300)
    ok(pg.evaluate(px) < 12 and pg.evaluate("document.getElementById('cv').dataset.modo") == "", "SOLTAR volta com as mudanças")
    # rolar os FILTROS com o dedo: a fila anda e NÃO troca o filtro
    fl = q("#flts"); rl = "document.querySelector('.grp.on .grp-rol').scrollLeft"; y0 = fl[1] + 30
    toque("touchStart", [(300, y0)])
    for k in range(1, 9): toque("touchMove", [(300 - 25 * k, y0)]); pg.wait_for_timeout(20)
    toque("touchEnd", []); pg.wait_for_timeout(500)
    ok(pg.evaluate(rl) > 100 and pg.evaluate("__fotos.G().filtro") == "pb", f"deslizar nos FILTROS rola a fila ({pg.evaluate(rl)} px) sem trocar o filtro")
    r0 = pg.evaluate(rl); pg.tap("#flts .flt >> nth=4"); pg.wait_for_timeout(400); ok(pg.evaluate("__fotos.G().filtro") != "pb" and abs(pg.evaluate(rl) - r0) < 3, "tocar num filtro aplica e a fila fica onde estava")
    pg.evaluate("__fotos.G().filtro='original';__fotos.aba('ajustes')"); pg.wait_for_timeout(300)
    for larg in (360, 390): pg.set_viewport_size({"width": larg, "height": 780}); pg.wait_for_timeout(200); sb = q("#edSalvar"); ok(sb[0] + sb[2] <= larg - 4 and q("#edFechar")[0] >= 4, f"barra de cima cabe em {larg} px (SALVAR até {sb[0] + sb[2]:.0f})")
    pg.set_viewport_size({"width": 390, "height": 844}); pg.wait_for_timeout(300)
    pg.click('.grp-b[data-grp="COR"]'); pg.wait_for_timeout(200); ok("Temperatura" in pg.inner_text(".grp.on"), "tocar em COR troca o grupo")
    altos = {}
    for a in ["estafoto", "preset", "filtros", "efeitos", "texto", "logo", "borda", "adesivos", "camadas", "fundo", "salvar"]:
        pg.evaluate("document.documentElement.style.setProperty('--bw-ambar','#FFB547');document.documentElement.style.setProperty('--gold','#FFB547')")   # tema de destaque amarelo
        aba(a); tira("3-" + a); am = pg.evaluate(AMARELO); ok(not am, f"{a}: sem amarelo {am[:6]}"); altos[a] = [round(q("#ctrl")[3]), pg.evaluate("(()=>{const e=document.querySelector('.grp.on .grp-rol');return e?e.scrollHeight-e.clientHeight:0})()")]
    print("   alturas e sobra vertical:", altos)
    ok(all(v[1] <= 2 for v in altos.values()), "nenhuma ferramenta corta opção para baixo")
    aba("estafoto"); ok(pg.evaluate("[...document.querySelectorAll('.ic-bt')].map(x=>x.dataset.k).join()") == "centro,corteTodas,maisFotos,opcoesFoto", "FOTO tem Centralizar, Corte em todas, Mais fotos e Opções")
    aba("preset"); ok(q("#ctrl .pr-linha") is not None or "PRESETS" in pg.inner_text("#ctrl"), "PRESET guarda os presets"); ok(pg.evaluate("[...document.querySelectorAll('.grp-b')].map(x=>x.textContent).join()").count("AO ") == 2, "PRESET tem AO CRIAR e AO SALVAR")
    # presets em ícone (21/12): ＋ guarda, miniatura mostra a foto com o preset e aplica, lixeira apaga
    pg.evaluate("__fotos.G().filtro='pb';__fotos.aba('preset')"); pg.wait_for_timeout(300); pg.click('.grp-b[data-grp="MEUS PRESETS"]'); pg.click('[data-k="salvarPadrao"]'); pg.wait_for_timeout(700)
    pg.evaluate("__fotos.G().filtro='original'"); pg.evaluate("__fotos.aba('preset')"); pg.wait_for_timeout(3200); tira("9-presets")
    pc = pg.evaluate("(()=>{const c=document.querySelector('canvas[data-pr]');return [...c.getContext('2d').getImageData(20,20,1,1).data]})()")
    ok(q('[data-k="salvarPadrao"]')[2] <= 64 and max(pc[:3]) - min(pc[:3]) < 12 and pc[3] == 255, f"presets são ícones e a miniatura mostra a foto com o preset (P&B) {pc}")
    ok(pg.evaluate("__fotos.G().filtro") == "original", "fazer a miniatura não muda a foto")
    pg.click('[data-k="padrao"]'); pg.wait_for_timeout(400); ok(pg.evaluate("__fotos.G().filtro") == "pb", "tocar na miniatura aplica")
    pg.click('[data-k="prApaga"]'); pg.wait_for_timeout(300); am = pg.evaluate(AMARELO); ok(not am, f"presets: sem amarelo {am[:5]}"); pg.wait_for_timeout(2600); tira("3-preset-apagar"); pg.click('[data-k="padraoDel"]'); pg.wait_for_timeout(500); ok(pg.evaluate("__fotos.kit().padroes.length") == 0, "🗑 apaga o preset")
    pg.evaluate("__fotos.G().filtro='original'")
    # branco no branco: texto do botão escolhido tem que aparecer
    aba("borda"); lum = pg.evaluate("[...document.querySelectorAll('#ed .chip.on')].filter(e=>e.getClientRects().length).map(e=>getComputedStyle(e).color)"); ok(lum and all(l == "rgb(17, 17, 17)" for l in lum), f"botão escolhido: letra escura no branco {lum}")
    # corte livre
    aba("foto"); pg.click('.grp-b[data-grp="CORTE LIVRE"]'); pg.click('[data-k="recIni"]'); pg.wait_for_timeout(500); c0 = q("#edCaixa"); cv0 = q("#cv")
    ok(c0 is not None and abs(c0[2] - cv0[2]) < 4, "CORTAR À MÃO abre a caixa na foto inteira")
    def puxa(h, dx, dy):
        e = q(f'#edCaixa [data-h="{h}"]'); x, y = e[0] + 12, e[1] + 12; pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + dx, y + dy, steps=6); pg.mouse.up(); pg.wait_for_timeout(150)
    puxa("e", -cv0[2] / 2, 0); c1 = q("#edCaixa"); ok(abs(c1[2] - c0[2] / 2) < 6 and abs(c1[3] - c0[3]) < 3, "a borda direita mexe só na largura")
    puxa("s", 0, -cv0[3] / 2); c2 = q("#edCaixa"); ok(abs(c2[3] - c0[3] / 2) < 6, "a borda de baixo mexe só na altura"); tira("4-cortando")
    pg.click('[data-k="recOk"]'); pg.wait_for_timeout(600); tira("5-cortado")
    cor = pg.evaluate("(()=>{const c=document.getElementById('cv'),x=c.getContext('2d');return [[.1,.1],[.9,.9]].map(p=>[...x.getImageData(c.width*p[0],c.height*p[1],1,1).data].slice(0,3))})()")
    ok(all(c[0] > 150 and c[1] < 110 for c in cor), f"o corte ficou só com a parte vermelha da foto {cor}")
    pg.evaluate("document.getElementById('edDesfazer').click()"); pg.wait_for_timeout(600); ok(q("#cv")[2] > 0 and pg.evaluate("!__fotos.fotos||!__fotos.fotos()[0].rec"), "DESFAZER volta a foto inteira")
    # mascara
    pg.click('.grp-b[data-grp="MÁSCARA"]'); pg.click('[data-k="mForma2"][data-v="elipse"]'); pg.wait_for_timeout(600); m0 = q("#edCaixa"); tira("6-mascara")
    ok(m0 is not None and abs(m0[2] - m0[3]) < 4, f"a BOLA nasce redonda ({m0[2]:.0f} × {m0[3]:.0f})")
    pg.mouse.move(m0[0] + m0[2] / 2, m0[1] + m0[3] / 2); pg.mouse.down(); pg.mouse.move(m0[0] + m0[2] / 2 + 30, m0[1] + m0[3] / 2 - 40, steps=5); pg.mouse.up(); pg.wait_for_timeout(400); m1 = q("#edCaixa")
    ok(abs(m1[0] - m0[0] - 30) < 4 and abs(m1[1] - m0[1] + 40) < 4, "a máscara anda com o dedo"); puxa("se", 30, 50); m2 = q("#edCaixa"); ok(m2[2] > m1[2] + 20 and m2[3] > m1[3] + 40, "e estica nos dois eixos")
    canto = pg.evaluate("(()=>{const c=document.getElementById('cv');return [...c.getContext('2d').getImageData(4,c.height-6,1,1).data].slice(0,3)})()"); ok(sum(canto) < 40, f"fora da máscara a foto some {canto}"); tira("7-mascara-movida")
    ok(not erros, f"sem erro de página {erros[:2]}")
    ctx.close()
    ctx = b.new_context(viewport={"width": 1366, "height": 800}, service_workers="block"); ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(BASE + "fotos.html"); pg.wait_for_timeout(800); pg.set_input_files("#arquivos", [f"{TMP}/a.jpg"]); pg.wait_for_timeout(1200); pg.evaluate("__fotos.abrir(0)"); pg.wait_for_timeout(900); pg.screenshot(path=f"{TMP}/8-pc.png"); am = pg.evaluate(AMARELO); ok(not am, f"PC: sem amarelo {am[:12]}")
    ok(pg.evaluate("document.querySelector('.ab-rot').getClientRects().length") > 0 and pg.evaluate("document.querySelectorAll('.grp').length") == 0, "no computador o painel continua ao lado, com os nomes"); ok(not erros, f"PC sem erro {erros[:2]}")
    b.close()
print("\nFALHAS:" if falhas else "\nTUDO OK", falhas or ""); raise SystemExit(1 if falhas else 0)
