"""MOTOR DE VÍDEO fora da tela (assets/ve-motor.js + ve-motor-worker.js) — 01/12/2026.
Vídeo de teste: cada quadro leva o PRÓPRIO NÚMERO em 8 faixas claras/escuras (bits), com quadros B (reordenação) e quadro-chave a cada 30.
Confere: abre pelo índice, quadro EXATO em pulos para frente e para trás, fila à frente (play), pedido mais novo ganha, vídeo vertical em pé,
orçamento de memória respeitado e que a página não trava enquanto decodifica.  Uso (na raiz): python3 docs/testes/teste_motor.py"""
import http.server, threading, functools, os, subprocess, shutil, sys
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); T = "/tmp/teste_motor"; os.makedirs(T + "/assets", exist_ok=True)
for a in ("ve-motor.js", "ve-motor-worker.js"): shutil.copy(f"{RAIZ}/assets/{a}", f"{T}/assets/{a}")
open(f"{T}/i.html", "w").write("<html><body><script src='assets/ve-motor.js'></script></body></html>")
GEQ = "geq=lum='if(gt(mod(floor(N/pow(2,floor(X*8/W))),2),0.5),235,16)':cb=128:cr=128"
def gera(nome, tam, extra=[]):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"nullsrc=s={tam}:r=30:d=6,{GEQ}", "-c:v", "libx264", "-preset", "veryfast", "-g", "30", "-keyint_min", "30", "-sc_threshold", "0", "-bf", "3", "-pix_fmt", "yuv420p"] + extra + [f"{T}/{nome}"], check=True)
gera("a.mp4", "640x360"); gera("g.mp4", "1920x1080")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-display_rotation", "90", "-i", f"{T}/a.mp4", "-c", "copy", f"{T}/v.mov"], check=True)
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8879), functools.partial(http.server.SimpleHTTPRequestHandler, directory=T)); srv.RequestHandlerClass.log_message = lambda *a, **k: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
PRE = """window.N=(q)=>{if(!q)return -1;const c=document.createElement('canvas');c.width=8;c.height=1;const x=c.getContext('2d');x.imageSmoothingEnabled=false;let n=0;for(let i=0;i<8;i++){x.drawImage(q.el,Math.floor((i+0.5)*q.w/8),Math.floor(q.h/2),1,1,i,0,1,1)}const d=x.getImageData(0,0,8,1).data;for(let i=0;i<8;i++)if(d[i*4]>128)n|=1<<i;return n};
window.NV=(q)=>{const c=document.createElement('canvas');c.width=1;c.height=8;const x=c.getContext('2d');let a=0,b=0;for(let i=0;i<8;i++)x.drawImage(q.el,Math.floor(q.w/2),Math.floor((i+0.5)*q.h/8),1,1,0,i,1,1);const d=x.getImageData(0,0,1,8).data;for(let i=0;i<8;i++)if(d[i*4]>128){a|=1<<i;b|=1<<(7-i)}return [a,b]};
window.abre=async(f,id)=>{const b=await (await fetch(f)).blob();return await VEMotor.abrir(id,b)};"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("console", lambda m: m.type == "error" and "404" not in m.text and erros.append(m.text))
    pg.goto("http://127.0.0.1:8879/i.html"); pg.evaluate(PRE)
    i = pg.evaluate("async()=>{const m=await abre('a.mp4','a');return m&&VEMotor.info('a')}")
    ok(bool(i) and i["ok"] and i["w"] == 640 and abs(i["fps"] - 30) < 0.5 and i["chaves"] == 6, f"abre pelo índice: {i}")
    # quadro exato em pulos para frente, para trás e no meio de um grupo
    r = pg.evaluate("""async()=>{const o=[];for(const n of [0,45,17,170,100,101,102,3,179,89,90,91]){const t0=performance.now();const q=await VEMotor.exato('a',n/30+0.001,5000);o.push([n,N(q),Math.round(performance.now()-t0)])}return o}""")
    ok(all(x[0] == x[1] for x in r), f"quadro EXATO em cada pulo (pedido, veio, ms): {r}")
    # fila à frente: pede 30 quadros a partir de 2 s e vê todos chegarem em ordem
    r = pg.evaluate("""async()=>{VEMotor.pedir('a',2,{n:30,forcar:true});await new Promise(r=>setTimeout(r,1500));const o=[];for(let n=60;n<90;n++)o.push(N(VEMotor.quadro('a',n/30+0.001)));return {o,f:VEMotor.frente('a',2)}}""")
    ok(r["o"] == list(range(60, 90)) and r["f"] > 0.9, f"fila à frente: 30 quadros prontos ({r['f']:.2f} s à frente)")
    # play: avança o tempo como o editor faria e conta quantas vezes o quadro do instante estava pronto
    r = pg.evaluate("""async()=>{let ok=0,tot=0,errado=0,travas=0,ant=performance.now();const t0=performance.now();await VEMotor.exato('a',0.5,3000);
      await new Promise(fim=>{(function v(){const ag=performance.now();if(ag-ant>60)travas++;ant=ag;const t=0.5+(ag-t0)/1000;if(t>4.5)return fim();VEMotor.pedir('a',t,{n:24});const q=VEMotor.quadro('a',t);tot++;if(q){ok++;if(N(q)!==Math.floor(t*30+0.5)&&N(q)!==Math.floor(t*30))errado++}requestAnimationFrame(v)})()});return {ok,tot,errado,travas,e:VEMotor.estat()}}""")
    ok(r["ok"] >= r["tot"] * 0.97 and r["errado"] == 0, f"play 4 s: quadro certo pronto em {r['ok']}/{r['tot']} desenhos, {r['errado']} errados")
    ok(r["travas"] <= 2, f"a página não travou enquanto decodificava ({r['travas']} quadros da tela acima de 60 ms)")
    # arraste: muitos pedidos seguidos — o último ganha e chega rápido
    r = pg.evaluate("""async()=>{for(let k=0;k<40;k++){VEMotor.pedir('a',(k*7%170)/30,{rapido:true});await new Promise(r=>setTimeout(r,8))}const t0=performance.now();const q=await VEMotor.exato('a',133/30+0.001,4000);return [N(q),Math.round(performance.now()-t0)]}""")
    ok(r[0] == 133 and r[1] < 1500, f"arraste com 40 pedidos seguidos: o último ganha (quadro {r[0]} em {r[1]} ms)")
    # Full HD: fila cabe no orçamento e a prévia vem reduzida
    r = pg.evaluate("""async()=>{await abre('g.mp4','g');const q=await VEMotor.exato('g',1.0,6000);VEMotor.pedir('g',1,{n:60,forcar:true});await new Promise(r=>setTimeout(r,2500));return {n:N(q),w:q&&q.w,e:VEMotor.estat(),f:VEMotor.frente('g',1)}}""")
    ok(r["n"] == 30 and r["w"] == 1280 and r["e"]["mb"] <= r["e"]["orcMb"] + 8, f"Full HD: quadro certo, prévia em {r['w']} px, fila {r['e']['fila']} quadros = {r['e']['mb']} MB (teto {r['e']['orcMb']} MB)")
    # vertical do celular: chega em pé
    r = pg.evaluate("""async()=>{const m=await abre('v.mov','v');if(!m)return {erro:VEMotor.info('v')};const q=await VEMotor.exato('v',2.0,5000);return {w:m.w,h:m.h,qw:q&&q.w,qh:q&&q.h,n:NV(q)}}""")
    ok(r.get("w") == 360 and r.get("h") == 640 and r.get("qw") == 360 and 60 in (r.get("n") or []), f"vídeo vertical chega em pé: {r}")
    # arquivo que não é vídeo: recusa sem quebrar
    r = pg.evaluate("""async()=>{const m=await VEMotor.abrir('x',new Blob([new Uint8Array(5000)]));return [!!m,VEMotor.info('x')]}""")
    ok(r[0] is False and r[1] and not r[1]["ok"], f"arquivo que não é vídeo é recusado com motivo: {r[1] and r[1]['motivo']}")
    ok(not erros, f"sem erros de JS ({erros[:2]})")
    b.close()
print("\nFALHAS:" if falhas else "\n0 falhas"); [print(" -", f) for f in falhas]; sys.exit(1 if falhas else 0)
