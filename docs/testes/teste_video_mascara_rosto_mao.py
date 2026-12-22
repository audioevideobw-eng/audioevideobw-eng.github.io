#!/usr/bin/env python3
"""Teste de ROSTO e MÃO na MÁSCARA QUE SEGUE (22/12, conferência do editor com a IA de verdade e vídeos reais, onde a MÃO nunca era achada e o ROSTO
seguia a pessoa errada quando havia duas). O modelo não baixa no teste: o detector é FALSO, mas responde no FORMATO REAL do MediaPipe —
mão com visibility = 0 em todos os pontos, corpo com visibility preenchida, e sempre DUAS pessoas/mãos, com a "errada" primeiro na lista.
Vídeo: um quadrado vermelho e um verde que se cruzam em alturas diferentes.
Confere: a mão é achada mesmo com visibility 0 (máscara e elemento); a máscara segue a pessoa/mão em que ela foi posta, para a frente e para trás da agulha;
o tamanho não encolhe quando os ombros somem; quem some não é trocado por outro (o rastreio diz que perdeu). PC 1280 e celular 390.
Uso (na raiz): python3 docs/testes/teste_video_mascara_rosto_mao.py"""
import http.server, os, socketserver, subprocess, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); TMP = "/tmp/teste_masc_rosto_mao"; PORTA = 8894
os.makedirs(TMP, exist_ok=True); W, H = 360, 640
ARQ = f"{TMP}/dois.webm"   # vermelho: x 60→260, y 200 (some de 3,0 a 3,6 s) · verde: x 260→60, y 440
if not os.path.exists(ARQ):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c=0x202040:size={W}x{H}:rate=25:duration=4", "-f", "lavfi", "-i", "color=c=0xe02020:size=40x40:rate=25:duration=4",
                    "-f", "lavfi", "-i", "color=c=0x20c020:size=40x40:rate=25:duration=4", "-filter_complex", "[0][1]overlay=x='40+50*t':y=180:enable='not(between(t,3,3.6))'[a];[a][2]overlay=x='240-50*t':y=420",
                    "-c:v", "libvpx", "-b:v", "900k", "-g", "5", ARQ], check=True)
def verm(t): return ((60 + 50 * t) / W * 100, 200 / H * 100)
def verde(t): return ((260 - 50 * t) / W * 100, 440 / H * 100)
STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},order(){return q},limit(){return q},maybeSingle:async()=>({data:null}),then(r){return Promise.resolve({data:[]}).then(r)}};return q},storage:{from(){return {}}},channel(){return {on(){return this},subscribe(){return this}}}}}};"
FALSO = """window.__BWRastreioTeste=function(img,modo){const W=img.width,H=img.height,d=img.getContext('2d').getImageData(0,0,W,H).data,A=[[0,0,0],[0,0,0]];
 for(let i=0;i<W*H;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],k=r>130&&g<90?0:g>120&&r<90?1:-1;if(k>=0){A[k][0]+=i%W;A[k][1]+=Math.floor(i/W);A[k][2]++}}
 const u=1/H,out=[];window.__n=(window.__n||0)+1;[1,0].forEach(k=>{const a=A[k];if(a[2]<30)return;const x=a[0]/a[2]/W,y=a[1]/a[2]/H,L=Math.sqrt(a[2]),v=modo==='mao'?0:0.99,q=(dx,dy)=>({x:x+dx*L/W,y:y+dy*L/H,z:0,visibility:v});
  if(modo==='mao'){const l=Array.from({length:21},()=>q(0,0));l[0]=q(0,.5);l[9]=q(0,-.5);out.push({l:l,lado:k?'Left':'Right'})}
  else{const l=Array.from({length:33},()=>q(0,0)),o=x>0.4?0.1:1;l[2]=q(.2,-.2);l[5]=q(-.2,-.2);l[7]=q(.5,0);l[8]=q(-.5,0);l[9]=q(.1,.25);l[10]=q(-.1,.25);l[11]=q(o,1);l[12]=q(-o,1);out.push({l:l})}});
 return out};"""
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
def rota(r):
    u = r.request.url
    if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
    if "fonts.g" in u: return r.fulfill(body="", content_type="text/css")
    return r.abort()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
CL = "__video.P().clips"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for nome, vp, toque in (("PC 1280", (1280, 800), False), ("celular 390", (390, 844), True)):
        print(f"\n=== {nome} ===")
        ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, service_workers="block", has_touch=toque, is_mobile=toque); ctx.route("**/*", rota)
        pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.add_init_script(FALSO)
        pg.goto(f"http://127.0.0.1:{PORTA}/video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(500)
        pg.set_input_files("#veArq", [ARQ]); pg.wait_for_function("Object.keys(__video.MID).length>=1", timeout=15000); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelector('#veLib [data-mid]').click()"); pg.wait_for_timeout(600)
        vid = pg.evaluate(f"{CL}.find(c=>c.tipo==='video').id")
        def seguir(modo, onde, t):
            pg.evaluate(f"(()=>{{const c={CL}.find(c=>c.id==='{vid}');c.selm={{forma:'elipse',cx:{onde(t)[0]},cy:{onde(t)[1]},w:20,h:12,rot:0,raio:0,borda:0,modo:'so'}};__video.sel('{vid}');__video.irPara({t})}})()"); pg.wait_for_timeout(600)
            pg.evaluate(f"document.querySelector('[data-smseg={modo}]').click()")
            try: pg.wait_for_function(f"!!({CL}.find(c=>c.id==='{vid}').selm.rastro||{{}}).pts", timeout=20000)
            except Exception: return None
            pg.wait_for_timeout(200); return pg.evaluate(f"{CL}.find(c=>c.id==='{vid}').selm.rastro.achou")
        def em(t): return pg.evaluate(f"__video.mascEm('{vid}',{t})")
        def erro(onde, ts): return max(max(abs(em(t)["cx"] - onde(t)[0]), abs(em(t)["cy"] - onde(t)[1])) for t in ts)
        for modo, rot in (("mao", "✋ MÃO"), ("corpo", "🙂 ROSTO")):
            for cor, onde, ts in (("vermelho", verm, (0.4, 1.0, 1.5, 2.0, 2.6)), ("verde", verde, (0.4, 1.5, 2.5, 3.5))):
                a = seguir(modo, onde, 1.5)
                if a is None: ok(False, f"{rot}: não achou nada (alvo {cor})"); continue
                e = erro(onde, ts); ok(e < 3, f"{rot}: com duas na cena, segue a que estava na máscara ({cor}), para a frente e para trás (maior erro {e:.1f}%)")
                k = [em(t)["w"] for t in ts]; ok(max(k) / min(k) < 1.15, f"{rot} ({cor}): o tamanho fica firme, mesmo com os ombros sumindo ({min(k):.1f} a {max(k):.1f})")
                if cor == "vermelho": m = em(3.3); ok(a < 0.95 and abs(m["cy"] - verm(0)[1]) < 3, f"{rot}: sumiu por 0,6 s → diz que perdeu (achado em {a * 100:.0f}%) e não pula para a outra")
        # o rastreio de ELEMENTO (fogo na mão) usa o mesmo detector
        pg.evaluate("__video.irPara(0)"); pg.wait_for_timeout(300); el = pg.evaluate("__video.addElemento('fogo').id"); pg.wait_for_timeout(300)
        pg.evaluate("document.querySelector('[data-rsmodo=mao]').click()"); pg.wait_for_timeout(200); pg.evaluate("document.querySelector('[data-acao=rsRastrear]').click()")
        try: pg.wait_for_function(f"!!({CL}.find(c=>c.id==='{el}').rastro||{{}}).pts", timeout=20000); achou = True
        except Exception: achou = False
        ok(achou, "🔥 ELEMENTO seguindo a mão: acha a mão mesmo com visibility 0 (formato real do MediaPipe)")
        ok(not erros, "sem erro de JavaScript" + (": " + "; ".join(erros[:3]) if erros else ""))
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
raise SystemExit(1 if falhas else 0)
