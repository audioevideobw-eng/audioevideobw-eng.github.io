#!/usr/bin/env python3
"""MATRIZ DE FERRAMENTAS × TAKES × ÁUDIO do editor de vídeo (23/12/2026, dono: "crie uma regra de testes com aplicações de efeitos, cor e etc nos takes e
áudio para tentar identificar anomalias deste tipo"; nasceu do take com COR que saía de cabeça para baixo, regras 440 e 442).
Cada ferramenta é ligada num take SEM SIMETRIA (4 cores nos cantos + barra que cresce com o tempo) e o mesmo instante é comparado em 3 lugares:
TOCANDO (player), PARADO (motor) e no ARQUIVO exportado. Reprova se:
  - a posição não é a esperada (cabeça para baixo, espelhado, girado 180°);  - parado, tocando e arquivo não batem entre si (quadro, cor ou forma);
  - a ferramenta não muda nada na imagem;  - um take sem ferramenta sai diferente (a ferramenta de um take vazou para o outro);
  - som: canal trocado ou sumido, trecho mudo, estouro, volume diferente do ajuste neutro sem motivo, som fora do lugar, play diferente do arquivo.
Uso (na raiz):  python3 docs/testes/teste_video_matriz.py                (tudo: 2 aparelhos, 3 por vez, ~13 min)
                python3 docs/testes/teste_video_matriz.py --rapido       (o essencial de cada família)
                python3 docs/testes/teste_video_matriz.py --ap Android --g cor   (um pedaço só)
Rodar SOZINHA: com outro teste pesado junto a tela do play atrasa e "transição girar (no meio)" pode acusar à toa (23/12); aí repetir só esse grupo, sem nada junto.
FERRAMENTA NOVA no editor = um caso novo em CASOS (ou SOM), no mesmo dia. RAIZ_TESTE=<pasta> testa outra cópia do site."""
import argparse, base64, http.server, json, os, re, socketserver, subprocess, sys, threading, time
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
RAIZ = os.environ.get("RAIZ_TESTE") or os.path.abspath(os.path.join(AQUI, "..", "..")); S = "/tmp/teste_matriz"; os.makedirs(S, exist_ok=True)
UA = "Mozilla/5.0 (Linux; Android 14; 2107113SG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
APS = {"PC": {"viewport": {"width": 1280, "height": 900}}, "Android": {"viewport": {"width": 412, "height": 860}, "user_agent": UA, "has_touch": True, "is_mobile": True}}
GW, GH = 12, 20                                      # a imagem vira uma grade de 12 × 20 cores: barata e suficiente para achar virada, troca e sumiço
no = lambda t, p: "c.nos=BWCorNos.linha([['%s',%s]]);" % (t, p)
sel = lambda f, m, x="": "c.selm={forma:'%s',cx:42,cy:36,w:50,h:42,rot:0,raio:0,borda:0,modo:'%s'%s};" % (f, m, x)
COR, COR2, CK = "c.grade={cont:20,temp:30,vinheta:15};", "c.nos=BWCorNos.linha([['cont',{expo:25,cont:20}],['sat',{sat:40}]]);", "c.ck=true;c.ckCor='#ff00ff';c.ckInt=20;"
# nome: (o que liga no take, opções) · opções: r = entra no --rapido · v = posição esperada ("" normal, "h" espelho, "v" ponta-cabeça, "hv") · neutro = pode não mudar a imagem ·
# pesado = sem placa de vídeo (é o caso do computador de teste) o play pode não desenhar nenhum quadro do take; aí conferem-se parado e arquivo
CASOS = {                                            # "preto" é neutro aqui: só mexe em tom bem escuro (luz < 30%), que o take de teste quase não tem
  "cor": {
    **{"cor: " + k: (f"c.grade={{{k}:{100 if k == 'preto' else 45}}};", {"r": k in ("expo", "temp", "vinheta"), "neutro": k in ("preto", "nit", "vib", "realce", "sombra")}) for k in ("expo", "cont", "realce", "sombra", "branco", "preto", "brilho", "temp", "matiz", "sat", "vib", "nit", "fade", "vinheta")},
    "nó contraste": (no("cont", "{expo:30,cont:20}"), {"r": 1}), "nó branco": (no("wb", "{temp:50}"), {}), "nó rodas": (no("prim", "{gain:[.2,0,-.2],off:[0,0,0]}"), {}), "nó rodas log": (no("logw", "{meio:[.2,0,-.2]}"), {}),
    "nó curvas": (no("curv", "{y:[[0,0],[.5,.75],[1,1]]}"), {}), "nó saturação": (no("sat", "{sat:-70}"), {"r": 1}), "nó nitidez": (no("nit", "{forca:60}"), {"neutro": 1}), "nó ruído": (no("ruido", "{}"), {"neutro": 1, "pesado": 1}),
    "nó cor de um assunto": (no("hsl", "{matiz:0,faixa:40,tom:90}"), {}), "nó vinheta": (no("vin", "{qt:-70}"), {}), "nó LOG": (no("log", "{perfil:'slog3'}"), {}),
    "cor com ◆": ("c.kf={'g:expo':[{t:0,v:-40},{t:0.9,v:40}]};c.grade={cont:1};", {"neutro": 1})},
  "efeitos": {
    **{"efeito " + k: (f"c.efeito='{k}';c.efInt=100;", {"r": k in ("pb", "vhs", "desfoque"), "neutro": k in ("grao", "desfoque")}) for k in ("desbotado", "dourado", "azulado", "rosado", "cinema", "duotom", "pb", "sepia", "vintage", "quente", "frio", "vivido", "contraste", "noite", "vinheta", "grao", "vhs", "desfoque")},
    "2 efeitos somados": ("c.efeito='sepia';c.efInt=70;c.efs=[{modo:'fixo'},{k:'vinheta',int:80,modo:'fixo'}];", {"r": 1}), "efeito que cresce": ("c.efeito='pb';c.efInt=100;c.efs=[{modo:'subir'}];", {}),
    **{"mistura " + k: (f"c.mescla='{k}';", {"neutro": 1}) for k in ("screen", "multiply", "overlay", "difference")}},
  "forma": {
    "chroma key": (CK, {"r": 1, "neutro": 1}), "chroma tirando o verde": ("c.ck=true;c.ckCor='#18b43c';c.ckInt=30;", {"r": 1}),
    **{"máscara " + f: (sel(f, "so"), {"r": f in ("ret", "elipse")}) for f in ("ret", "elipse", "faixa", "linha", "coracao", "estrela", "triangulo", "losango")}, "máscara invertida": (sel("ret", "so", ",inv:true"), {}), "máscara esconder": (sel("elipse", "esconder"), {}),
    "máscara que anda ◆": (sel("ret", "so") + "c.kf={'m:cx':[{t:0,v:30},{t:0.9,v:65}]};", {}),
    "espelhado": ("c.fh=true;", {"r": 1, "v": "h"}), "de ponta-cabeça": ("c.fv=true;", {"r": 1, "v": "v"}), "girado 180°": ("c.giro=180;", {"v": "hv"}), "girado 12°": ("c.giro=12;", {}),
    "recortado": ("c.crE=20;c.crC=15;", {}), "zoom 130%": ("c.esc=130;", {}), "menor e deslocado": ("c.esc=60;c.x=12;c.y=-10;", {}), "opacidade 50%": ("c.op=50;", {}), "cantos": ("c.canto=25;c.esc=80;", {}), "caber": ("c.encaixe='caber';c.esc=70;", {}),
    "movimento ◆": ("c.kf={esc:[{t:0,v:100},{t:0.9,v:150}],x:[{t:0,v:0},{t:0.9,v:10}]};", {}), "fade": ("c.fin=0.3;c.fout=0.3;", {"neutro": 1}), "velocidade 2×": ("c.vel=2;", {"r": 1, "neutro": 1}), "velocidade 0,5×": ("c.vel=0.5;", {"neutro": 1})},
  "combos": {
    "cor + efeito": (COR + "c.efeito='cinema';c.efInt=90;", {"r": 1}), "cor + cor avançada": (COR + COR2, {"r": 1}), "cor + chroma": (COR + CK, {"r": 1}), "cor avançada + chroma": (COR2 + CK, {}), "cor + máscara": (COR + sel("ret", "so"), {"r": 1}),
    "cor avançada + máscara": (COR2 + sel("elipse", "so"), {}), "cor + espelho": (COR + "c.fh=true;", {"v": "h"}), "cor + giro 180°": (COR + "c.giro=180;", {"v": "hv"}), "chroma + ponta-cabeça": (CK + "c.fv=true;", {"v": "v"}), "cor + recorte + zoom": (COR + "c.crE=10;c.esc=120;", {}),
    "cor + movimento ◆": (COR + "c.kf={esc:[{t:0,v:100},{t:0.9,v:140}]};", {}), "cor + velocidade 2×": (COR + "c.vel=2;", {}), "cor + fade": (COR + "c.fin=0.3;c.fout=0.3;", {}), "efeito + máscara": ("c.efeito='pb';c.efInt=100;" + sel("ret", "so"), {}),
    "tudo ligado": (COR + COR2 + CK + "c.efeito='cinema';c.efInt=60;c.esc=110;" + sel("ret", "so"), {"r": 1}), "cor + transição": (COR + "c.trans={tipo:'zoom',dur:0.5};", {"tr": 1}), "cor avançada + transição": (COR2 + "c.trans={tipo:'cortina',dur:0.5};", {"tr": 1}), "chroma + transição": (CK + "c.trans={tipo:'dissolver',dur:0.5};", {"tr": 1, "neutro": 1})},
  "transicoes": {"transição " + k: ("c.trans={tipo:'%s',dur:0.6};" % k, {"tr": 1, "neutro": 1, "r": k in ("dissolver", "girar", "cortina")}) for k in ("dissolver", "preto", "branco", "empurrar", "empurrar-d", "deslizar", "descer", "zoom", "zoom-saida", "zoom-giro", "girar", "cortina", "cortina-v", "circulo", "losango", "barras", "relogio", "desfoque")},
}
# SOM: opções  db = faixa aceita (dB) em relação ao take sem ajuste · tom = False quando o ajuste pode tirar os tons (IA de voz, telefone)
SOM = {"volume 50%": ("c.vol=50;", {"db": (-7, -5), "r": 1}), "volume 150%": ("c.vol=150;", {"db": (2.5, 4.5)}), "volume por pontos ◆": ("c.kf={vol:[{t:0,v:100},{t:1.5,v:20}]};", {"db": (-12, 1)}), "fade": ("c.fin=0.3;c.fout=0.3;", {"db": (-4, 0.5), "r": 1}),
  **{f"ruído filtro {n}": (f"c.ruido={n};", {"db": (-4, 1.5), "r": n == 2}) for n in (1, 2, 3)}, **{f"voz com IA {n - 3}": (f"c.ruido={n};", {"db": (-90, 3), "tom": False, "r": n == 5}) for n in (4, 5, 6)}, "zumbido 60": ("c.hum=60;", {"db": (-3, 1.5)}), "zumbido 50": ("c.hum=50;", {"db": (-3, 1.5)}),
  "sibilância": ("c.sib=2;", {"db": (-3, 1.5)}), "realçar voz": ("c.voz=1;", {"db": (-8, 8), "r": 1}), **{"equalizador " + k: (f"c.eq='{k}';", {"db": (-6, 6), "r": k == "clara"}) for k in ("equil", "grave", "clara", "tel")}, "eco da sala": ("c.eco=2;", {"db": (-14, 1.5), "r": 1}),
  **{f"reverberação {n}": (f"c.rev={n};", {"db": (-3, 6), "r": n == 2}) for n in (1, 2, 3)}, "som + cor + efeito": (COR + "c.efeito='cinema';c.voz=1;c.eq='clara';", {"db": (-8, 9), "r": 1, "img": 1}), "cor sem mexer no som": (COR + COR2, {"db": (-0.6, 0.6), "r": 1, "img": 1}), "tudo no som": ("c.ruido=1;c.hum=60;c.sib=1;c.voz=1;c.eq='equil';c.rev=1;", {"db": (-10, 10)})}

def midias():
    """girado.mp4 = gravado deitado com giro 90 (iPhone); reto.mp4 = em pé de verdade (WhatsApp). Som: 440 Hz só na ESQUERDA, 1000 Hz só na DIREITA, cada 1,6 s forte e depois fraco."""
    if os.path.exists(f"{S}/reto.mp4") and os.path.exists(f"{S}/girado.mp4"): return
    d, t = 7, S + "/t"
    pinta = "color=c=0xd02828:size=432x768:rate=30:d=%d,drawbox=x=216:y=0:w=216:h=384:color=0x28c850:t=fill,drawbox=x=0:y=384:w=216:h=384:color=0x2846d2:t=fill,drawbox=x=216:y=384:w=216:h=384:color=0xe6d23c:t=fill[a];color=c=white:size=432x76:rate=30:d=%d[b];[a][b]overlay=x='-432+432*t/%d':y=346" % (d, d, d)
    som = "aevalsrc='0.35*sin(2*PI*440*t)*(1-0.7*gte(mod(t,1.6),0.8))|0.35*sin(2*PI*1000*t)*(1-0.7*gte(mod(t,1.6),0.8))':s=48000:d=%d" % d
    base = ["ffmpeg", "-y", "-loglevel", "error"]; cod = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-g", "15", "-c:a", "aac", "-b:a", "192k", "-shortest"]
    subprocess.run(base + ["-f", "lavfi", "-i", som, "-filter_complex", pinta + ",scale=out_color_matrix=bt709:out_range=tv[v]", "-map", "[v]", "-map", "0:a"] + cod + [t + "r.mp4"], check=True)
    subprocess.run(base + ["-i", t + "r.mp4", "-vf", "transpose=1"] + cod + [t + "g.mp4"], check=True)      # deitado; o giro gravado no arquivo põe em pé
    subprocess.run(base + ["-display_rotation", "90", "-i", t + "g.mp4", "-c", "copy", t + "g2.mp4"], check=True)
    os.replace(t + "g2.mp4", S + "/girado.mp4"); os.replace(t + "r.mp4", S + "/reto.mp4"); os.remove(t + "g.mp4")
def grade_arq(a):                                    # o arquivo inteiro numa passada: quadros × 20 × 12 × RGB
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", a, "-an", "-vf", f"fps=30,scale={GW}:{GH}:flags=area:in_color_matrix=bt709", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(-1, GH, GW, 3).astype(np.float32)
def som_arq(a):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", a, "-vn", "-ac", "2", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout; return np.frombuffer(r, np.float32).reshape(-1, 2)
virar = {"": lambda g: g, "h": lambda g: g[:, ::-1], "v": lambda g: g[::-1], "hv": lambda g: g[::-1, ::-1]}; NOMEV = {"": "em pé", "h": "ESPELHADO", "v": "DE CABEÇA PARA BAIXO", "hv": "GIRADO 180°"}
def posicao(g, ref):                                 # em qual das 4 posições a imagem parece mais com o take original
    acesa = g.max(2) > 14; partes = [acesa]          # só onde há imagem: máscara e recorte deixam preto em volta
    if not acesa.all(): b = np.pad(acesa, 1); partes.append(acesa & b[:-2, 1:-1] & b[2:, 1:-1] & b[1:-1, :-2] & b[1:-1, 2:])          # e sem a beirada da máscara, que é mistura com o preto
    L = np.array([.2126, .7152, .0722], np.float32); melhor = None
    for ac in partes:                                # vale a conta que ficou mais certa: a beirada engana na máscara com efeito; sem ela sobra pouco em forma recortada (estrela)
        if ac.sum() < 12: ac = np.ones((GH, GW), bool)
        cinza = (g.max(2) - g.min(2))[ac].mean() < 8      # imagem sem cor (preto e branco): compara pelo brilho
        def cor(a, b): a, b = a[ac], b[ac]; a, b = (a @ L, b @ L) if cinza else (a, b); a = a - a.mean(0); b = b - b.mean(0); return float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-6))
        n = {k: cor(g, f(ref)) for k, f in virar.items()}; m = max(n, key=n.get)
        if melhor is None or n[m] > melhor[1][melhor[0]]: melhor = (m, n)
    return melhor
dif = lambda a, b: float(np.abs(a - b).mean())

GRAVA = """()=>{const k=document.createElement('canvas');k.width=%d;k.height=%d;const x=k.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
 window.__ler=()=>{x.fillStyle='#000';x.fillRect(0,0,k.width,k.height);const c=document.getElementById('veCv');let f=c;
   if(c.width>240){const m=window.__meio||(window.__meio=document.createElement('canvas'));m.width=%d;m.height=%d;const y=m.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,m.width,m.height);f=m}
   x.drawImage(f,0,0,k.width,k.height);const d=x.getImageData(0,0,k.width,k.height).data;let s='';for(let i=0;i<d.length;i+=4)s+=String.fromCharCode(d[i],d[i+1],d[i+2]);return btoa(s)};
 window.__play=[];window.__passo=()=>{if(__video.tocando())__play.push([__video.T(),__ler()]);window.__rq=setTimeout(()=>requestAnimationFrame(__passo),35)};}""" % (GW, GH, GW * 8, GH * 8)
GRAVADOR = """registerProcessor('grava-teste',class extends AudioWorkletProcessor{constructor(){super();this.z()}z(){this.b=[new Float32Array(4096),new Float32Array(4096)];this.n=0}
 process(i){const q=i[0]||[];for(let k=0;k<2;k++){const c=q[k]||q[0];if(c)this.b[k].set(c,this.n)}this.n+=128;if(this.n>=4096){this.port.postMessage(this.b);this.z()}return true}});"""
b64g = lambda s: np.frombuffer(base64.b64decode(s), np.uint8).reshape(GH, GW, 3).astype(np.float32)

def rodar(ap, grupo, rapido, so=None):
    from playwright.sync_api import sync_playwright
    import _sem_sri  # noqa
    falhas, n = [], [0]
    def ok(c, m):
        n[0] += 1
        if not c: falhas.append(m)
        print(("  ✓ " if c else "  ✗ ") + m)
    STUB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){const q={select(){return q},eq(){return q},then(r){return Promise.resolve({data:[],error:null}).then(r)}};return q}}}};"
    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=RAIZ, **k)
        def log_message(self, *a): pass
        def do_GET(self):                            # o gravador do som mora no servidor de teste (o módulo de som não passa pelas rotas do Playwright)
            if self.path != "/__gravador.js": return super().do_GET()
            self.send_response(200); self.send_header("Content-Type", "application/javascript"); self.end_headers(); self.wfile.write(GRAVADOR.encode())
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Q); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start(); BASE = f"http://127.0.0.1:{srv.server_address[1]}/"
    def rota(r):
        u = r.request.url
        if "127.0.0.1" in u or u.startswith(("blob:", "data:", "about:")): return r.continue_()
        if "supabase-js" in u: return r.fulfill(body=STUB, content_type="application/javascript")
        return r.fulfill(body="", content_type="text/css") if "fonts.g" in u else r.abort()
    e_som = grupo == "som"; L = [(k, v[0], v[1]) for k, v in (SOM if e_som else CASOS[grupo]).items() if v[1].get("r") or not rapido]; dur = 1.6 if e_som else 0.9
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        for midia in ([so + ".mp4"] if so else ["girado.mp4"] if rapido else ["girado.mp4", "reto.mp4"]):
            rot = f"{ap} · {midia.split('.')[0]}"; print(f"\n=== {rot} · {grupo} ({len(L)} casos) ===")
            ctx = b.new_context(service_workers="block", **APS[ap]); ctx.route("**/*", rota); ctx.add_init_script("try{localStorage.setItem('ui_ve_render','sem-tocar')}catch(e){}")
            pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); pg.on("dialog", lambda d: d.accept())
            pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=30000); pg.wait_for_timeout(400); pg.evaluate("__video.P().fmt='9:16'")
            pg.set_input_files("#veArq", [f"{S}/{midia}"]); pg.wait_for_function("Object.values(__video.MID).some(m=>m.tipo==='video'&&m.dur>0&&m.capa)", timeout=60000)
            # linha do tempo: um take NEUTRO antes de cada caso (mostra se a ferramenta de um take vaza para o vizinho) e cada caso num pedaço diferente do arquivo
            seq = [("neutro", "", {"n": 1})]
            for i, q in enumerate(L):
                seq.append(q)
                if i % 4 == 3 or i == len(L) - 1: seq.append(("neutro depois de " + q[0], "", {"n": 1}))
            js = "[" + ",".join("[(c)=>{%s},%s]" % (q[1], json.dumps(q[2].get("vel", 1))) for q in seq) + "]"
            pg.evaluate("""([dur,som])=>{const L=%s,M=Object.values(__video.MID).find(m=>m.tipo==='video'),P=__video.P();L.forEach((q,i)=>{const c=__video.addClip(M)||P.clips[P.clips.length-1];});
              const cs=P.clips.filter(c=>c.tipo==='video');cs.forEach((c,i)=>{c.trilha='v1';c.ini=Math.round(i*dur*100)/100;c.dur=dur;c.corte=som?(i%%3)*1.6:Math.round(((i*1.3)%%4.4)*100)/100;L[i][0](c)});
              __video.tudo();}""" % js, [dur, e_som]); pg.wait_for_timeout(700); pg.evaluate(GRAVA); total = len(seq) * dur
            if e_som: pg.evaluate("""()=>{const a=__video.actx()||(__video.tocar&&0);window.__som=[];}""")
            # 1) TOCANDO (o som sai do MESTRE, igual ao alto-falante)
            pg.evaluate("__video.irPara(0)"); pg.wait_for_timeout(500)
            if e_som:
                pg.evaluate("""()=>{__video.tocar();setTimeout(()=>{},0)}"""); pg.wait_for_timeout(300); pg.evaluate("__video.parar&&__video.parar();__video.irPara(0)")
                try: pg.wait_for_function("__video.srel().pronta", timeout=60000)      # a mistura do som fica pronta com o editor parado; antes disso o play usa o modo antigo
                except Exception: print("   (a mistura do som não ficou pronta em 60 s: " + json.dumps(pg.evaluate("__video.srel()"))[:200] + ")")
                # gravador num AudioWorklet: no fio do som, não perde pedaço quando a página está ocupada (o ScriptProcessor perdia e fingia atraso)
                pg.evaluate("""async()=>{const a=__video.actx();await a.audioWorklet.addModule('/__gravador.js');const w=new AudioWorkletNode(a,'grava-teste',{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:'explicit'});window.__sr=a.sampleRate;w.port.onmessage=e=>__som.push(e.data);__video.mestre().connect(w);w.connect(a.destination);window.__sp=w}""")
            pg.evaluate("__passo();__video.tocar()"); fim = time.time() + total * 3 + 20
            while time.time() < fim:
                pg.wait_for_timeout(300)
                if not pg.evaluate("__video.tocando()"): break
            pg.evaluate("clearTimeout(__rq)"); play = [(t, b64g(s)) for t, s in pg.evaluate("__play")]; ok(bool(play) and play[-1][0] > total - 0.4, f"{rot}: o play foi até o fim ({play[-1][0] if play else 0:.1f} de {total:.1f} s, {len(play)} amostras)")
            if e_som:
                sr = pg.evaluate("__sr"); bruto = pg.evaluate("()=>{const f=k=>{const n=__som.reduce((s,q)=>s+q[k].length,0),o=new Float32Array(n);let i=0;__som.forEach(q=>{o.set(q[k],i);i+=q[k].length});const u=new Uint8Array(o.buffer);let s='';for(let j=0;j<u.length;j+=32768)s+=String.fromCharCode.apply(null,u.subarray(j,j+32768));return btoa(s)};__video.mestre().disconnect(__sp);return [f(0),f(1)]}")
                ps = np.stack([np.frombuffer(base64.b64decode(q), np.float32) for q in bruto], 1); reg = pg.evaluate("__video.srel()")
            # 2) PARADO no mesmo instante que o play mostrou (3 pontos nas transições e no que muda com o tempo; 1 no resto)
            pontos = []
            for i, q in enumerate(seq):
                for alvo in ((0.25, 0.75) if q[2].get("tr") else (0.55,)):
                    perto = [x for x in play if abs(x[0] - (i + alvo) * dur) < 0.2 * dur]
                    if not perto and q[2].get("pesado"): pontos.append([i, (i + alvo) * dur, None, None, alvo]); continue
                    if not perto: ok(False, f"{rot} · {q[0]}: nenhum quadro tocando nesse take"); continue
                    x = min(perto, key=lambda x: abs(x[0] - (i + alvo) * dur)); pontos.append([i, x[0], x[1], None, alvo])
            for x in (pontos if not e_som else [z for z in pontos if seq[z[0]][2].get("img")]):
                x[3] = b64g(pg.evaluate("""async(t)=>{__video.irPara(t);const d=ms=>new Promise(r=>setTimeout(r,ms));await d(260);let a=__ler(),n=0;for(let i=0;i<22;i++){await d(110);const b=__ler();if(b===a){if(++n>=3)break}else n=0;a=b}return a}""", x[1]))
            # 3) ARQUIVO
            pg.evaluate("__video.irPara(0)"); pg.evaluate("__video.exportar({fps:30, saida:[216,384], mime:'video/mp4'})" if not e_som else "__video.exportar({fps:30, saida:[216,384], mime:'video/mp4'})"); pg.wait_for_function("window.__veSaida && window.__veSaida.bytes > 0", timeout=240000)
            arq = f"{S}/s_{ap}_{grupo}_{os.getpid()}.mp4"; open(arq, "wb").write(base64.b64decode(pg.evaluate("(async()=>{const a=new Uint8Array(await __veSaida.blob.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)})()")))
            G = grade_arq(arq); ok(abs(len(G) / 30 - total) < 0.25, f"{rot}: o arquivo tem a duração da linha do tempo ({len(G) / 30:.2f} × {total:.2f} s)")
            ref = grade_arq(f"{S}/reto.mp4")            # o take como ele é
            for i, t, tocando, parado, alvo in pontos:
                nome, _, op = seq[i]
                if parado is None: continue
                c = pg.evaluate("i=>{const c=__video.P().clips.filter(c=>c.tipo==='video')[i];return [c.corte||0,c.vel||1,c.ini]}", i); tm = c[0] + (t - c[2]) * c[1]; r = ref[min(len(ref) - 1, max(0, round(tm * 30)))]
                A = min((G[k] for k in range(max(0, round(t * 30) - 1), min(len(G), round(t * 30) + 2))), key=lambda g: dif(g, parado)); m = []; tr = op.get("tr") and alvo < 0.6; esp = op.get("v", "")
                if not tr:
                    for onde, g in (("tocando", parado if tocando is None else tocando), ("parado", parado), ("arquivo", A)):
                        v, notas = posicao(g, r)
                        if v != esp: m.append(f"{onde} saiu {NOMEV[v]} (esperado {NOMEV[esp]})")
                dp, da = 0 if tocando is None else dif(tocando, parado), dif(A, parado); lp, la = (26, 20) if tr else (12, 9)
                if da > la: m.append(f"arquivo ≠ parado ({da:.0f})")
                dt = 0 if tocando is None else dif(A, tocando)
                if tr:                               # a tela do play é desenhada até 3 quadros depois da agulha: num giro rápido vale o quadro do arquivo mais parecido nesse intervalo
                    dt = min(dif(G[k], tocando) for k in range(max(0, round(t * 30) - 3), min(len(G), round(t * 30) + 2))); dp = min(dp, dt)
                if dt > max(lp, la): m.append(f"arquivo ≠ tocando ({dt:.0f})")
                if dp > lp: m.append(f"tocando ≠ parado ({dp:.0f})")
                base = dif(parado, r)
                if op.get("n") and base > 6.5: m.append(f"take SEM ferramenta saiu diferente do original ({base:.0f}): vazou do vizinho?")
                if not op.get("n") and not op.get("neutro") and not tr and base < 4.5: m.append(f"a ferramenta não mudou a imagem ({base:.1f})")
                ok(not m, f"{rot} · {nome}" + (" (no meio)" if tr else "") + (": " + " · ".join(m) if m else f" (toc {dp:.1f} · arq {da:.1f} · efeito {base:.1f})"))
            if e_som: som_confere(ok, rot, seq, dur, ps, sr, som_arq(arq), reg)
            ok(not er, f"{rot} · {grupo}: sem erro de JavaScript {er[:2]}"); ctx.close(); os.remove(arq) if not os.environ.get("GUARDAR") else print("   " + arq)
        b.close(); srv.shutdown()
    print(f"\n{ap} · {grupo} · {so or ''}: " + (f"✅ {n[0]} conferências, 0 falhas" if not falhas else f"❌ {len(falhas)} de {n[0]}")); return 1 if falhas else 0

def som_confere(ok, rot, seq, dur, ps, sr, fs, reg):
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean() + 1e-12))
    if sr != 48000: i = np.arange(0, len(ps) - 1, sr / 48000); ps = np.stack([np.interp(i, np.arange(len(ps)), ps[:, k]) for k in (0, 1)], 1)
    env = lambda x: np.sqrt((x[: len(x) // 240 * 240].reshape(-1, 240, 2) ** 2).mean((1, 2)))        # volume a cada 5 ms
    ep, ef = env(ps), env(fs); N = 2 ** int(np.ceil(np.log2(len(ep) + len(ef)))); r = np.fft.irfft(np.fft.rfft(ep, N) * np.conj(np.fft.rfft(ef, N)), N); d = int(np.argmax(r)); d = d - N if d > N // 2 else d
    ps = ps[d * 240:] if d >= 0 else np.concatenate([np.zeros((-d * 240, 2), np.float32), ps]); print(f"   (o play começou {d * 5} ms depois da gravação · {"som como relógio" if reg["st"]["plays"] else "MODO ANTIGO: " + str(reg["st"]["porque"])})")
    def tom(x, f): w = np.hanning(len(x)); t = np.arange(len(x)) / 48000; return 20 * np.log10(abs((x * w * np.exp(-2j * np.pi * f * t)).sum()) / w.sum() * 2 + 1e-9)
    corta = lambda x, i, a, b: x[int((i * dur + a) * 48000):int((i * dur + b) * 48000)]; neutros = [db(corta(fs, i, 0.1, 1.5)) for i, q in enumerate(seq) if q[2].get("n")]; n0 = float(np.median(neutros))
    for i, (nome, _, op) in enumerate(seq):
        m = []; f, p = corta(fs, i, 0.1, 1.5), corta(ps, i, 0.1, 1.5); v = db(f) - n0; lo, hi = op.get("db", (-0.8, 0.8))
        if len(p) < 48000: ok(False, f"{rot} · {nome}: o play não tem som nesse take"); continue
        if not np.isfinite(f).all() or np.abs(f).max() > 1.02: m.append(f"som ESTOURADO no arquivo (pico {np.abs(f).max():.2f})")
        if not lo <= v <= hi: m.append(f"volume {v:+.1f} dB (esperado de {lo:+} a {hi:+})")
        for k, lado in ((0, "ESQUERDO"), (1, "DIREITO")):
            for onde, x in (("arquivo", f), ("play", p)):
                if op.get("tom", True):
                    a, z = tom(x[:, k], (440, 1000)[k]), tom(x[:, k], (1000, 440)[k])
                    if a < -60: m.append(f"canal {lado} sumiu no {onde}")
                    elif a - z < 15: m.append(f"canais misturados ou trocados no {onde} ({lado}: {a - z:.0f} dB)")
        dpf = [db(corta(ps, i, a, b)) - db(corta(fs, i, a, b)) for a, b in ((0.1, 0.7), (0.9, 1.5))]
        if op.get("tom", True) and max(map(abs, dpf)) > 1.5: m.append(f"play ≠ arquivo ({dpf[0]:+.1f} e {dpf[1]:+.1f} dB)")
        if op.get("tom", True) and "◆" not in nome and db(corta(fs, i, 0.35, 0.7)) < db(corta(fs, i, 0.95, 1.25)) + 2: m.append("a parte forte e a fraca trocaram de lugar")
        a, z = env(corta(ps, i, 0, dur)), env(corta(fs, i, 0, dur)); k = min(len(a), len(z)); a, z = a[:k] - a[:k].mean(), z[:k] - z[:k].mean(); at = max(range(-30, 31), key=lambda s: float((np.roll(z, s) * a).sum())) * 5
        if op.get("tom", True) and abs(at) > (40 if reg["st"]["plays"] else 150): m.append(f"som {at:+} ms fora do lugar no play")
        ok(not m, f"{rot} · {nome}" + (": " + " · ".join(m) if m else f" ({v:+.1f} dB · play×arquivo {max(map(abs, dpf)):.1f} dB · {at:+} ms)"))

if __name__ == "__main__":
    q = argparse.ArgumentParser(); q.add_argument("--ap"); q.add_argument("--g"); q.add_argument("--m", choices=["girado", "reto"]); q.add_argument("--rapido", action="store_true"); q.add_argument("--juntos", type=int, default=3); a = q.parse_args(); midias()
    grupos = [a.g] if a.g else ["som"] + list(CASOS); aps = [a.ap] if a.ap else list(APS)
    if len(grupos) * len(aps) == 1: raise SystemExit(rodar(aps[0], grupos[0], a.rapido, a.m))
    fila = [(x, g, m) for g in grupos for x in aps for m in ([a.m] if a.m else ["girado"] if a.rapido else ["girado", "reto"])]; vivos, ruins, t0 = [], [], time.time()
    while fila or vivos:                              # cada pedaço num processo (mais de 3 juntos num computador de 4 núcleos engasga o play, e isso não é defeito do editor)
        while fila and len(vivos) < a.juntos:
            x, g, m = fila.pop(0); log = f"{S}/log_{x}_{g}_{m}.txt"; vivos.append((x, g + "/" + m, log, subprocess.Popen([sys.executable, os.path.abspath(__file__), "--ap", x, "--g", g, "--m", m] + (["--rapido"] if a.rapido else []), stdout=open(log, "w"), stderr=subprocess.STDOUT)))
        time.sleep(0.3)
        for v in [v for v in vivos if v[3].poll() is not None]:
            vivos.remove(v); t = open(v[2]).read(); print((t.strip().splitlines() or ["(sem saída)"])[-1] + f"  [{time.time() - t0:.0f} s]", flush=True)
            if v[3].returncode: ruins.append(v[0] + "/" + v[1]); print("\n".join(l for l in t.splitlines() if "✗" in l or "Error" in l)[:4000], flush=True)
    print("\n" + ("✅ 0 falhas" if not ruins else f"❌ {len(ruins)} pedaço(s) com falha: {ruins}")); raise SystemExit(1 if ruins else 0)
