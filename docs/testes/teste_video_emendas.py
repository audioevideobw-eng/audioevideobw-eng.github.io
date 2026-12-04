#!/usr/bin/env python3
"""Teste local (01/12, dono: "no iPhone o editor trava os vídeos e em cada transição de um take para o outro ele buga, para o áudio, volta alguns
segundos, tela trava; no Android, rolando o take a tela fica preta até eu parar").
Simula o jeito do celular no Chrome daqui (o iPhone de verdade não roda aqui):
  * play() demora: o take só começa a andar ~0,7 s depois do play e a promessa do play() chega 0,9 s depois (iPhone);
  * procurar quadro (currentTime =) demora 160 ms e, enquanto isso, o vídeo diz que não tem quadro (readyState 1) — como no Android ao arrastar.
Mede:
  - o tempo do play NUNCA anda para trás (a agulha não volta) e não volta ao começo do take depois da emenda;
  - nenhum take que já está tocando é puxado de volta ao ponto do corte (o "volta alguns segundos");
  - a tela nunca fica preta no play nem ao arrastar a agulha por cima das emendas;
  - o play anda (não fica preso esperando).
Uso (na raiz): python3 docs/testes/teste_video_emendas.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8879"))
S = "/tmp/teste_emendas"; os.makedirs(S, exist_ok=True)
for i in range(4):
    f = f"{S}/e{i}.mp4"
    if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=1280x720:rate=30:d=4", "-f", "lavfi", "-i", f"sine=frequency={300+i*100}:duration=4",
        "-vf", f"hue=h={i*80}", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "30", "-c:a", "aac", "-shortest", f], check=True)
SIMULA = """(()=>{const P=HTMLMediaElement.prototype,dCT=Object.getOwnPropertyDescriptor(P,'currentTime'),dRS=Object.getOwnPropertyDescriptor(P,'readyState'),dSK=Object.getOwnPropertyDescriptor(P,'seeking'),play0=P.play;
window.__voltas=[];
Object.defineProperty(P,'readyState',{configurable:true,get(){if(this.__fs)return 1;return dRS.get.call(this)}});
Object.defineProperty(P,'seeking',{configurable:true,get(){return !!this.__fs||dSK.get.call(this)}});
Object.defineProperty(P,'currentTime',{configurable:true,get(){if(this.__alvo!=null)return this.__alvo;if(this.__cg!=null&&performance.now()<this.__ateCg)return this.__cg;return dCT.get.call(this)},
 set(v){const el=this;if(!(el instanceof HTMLVideoElement)||!window.__simula)return dCT.set.call(el,v);
  try{if(window.__video&&__video.tocando()&&!el.paused){const c=__video.P().clips.find(x=>__video.EL[x.id]&&__video.EL[x.id].e===el);if(c){const de=dCT.get.call(el);if(v<de-0.3)__voltas.push({de:+de.toFixed(2),para:+(+v).toFixed(2)})}}}catch(e){}
  el.__fs=true;el.__alvo=v;clearTimeout(el.__tm);el.__tm=setTimeout(()=>{dCT.set.call(el,el.__alvo);el.__alvo=null;setTimeout(()=>{el.__fs=false;el.dispatchEvent(new Event('seeked'))},40)},160)}});
window.__vids=new Set();window.__umSo=0;
/* 03/12 (relatório do iPhone v74): o iPhone só deixa UM vídeo COM SOM andar por vez — o play() de um segundo vídeo não-mudo só começa quando o outro para.
   Vídeo mudo (muted) anda junto. */
const outroComSom=el=>{for(const v of __vids){if(v!==el&&!v.muted&&!v.paused&&!v.ended)return true}return false};
P.play=function(){const el=this;if(!(window.__simula&&el instanceof HTMLVideoElement))return play0.call(this);__vids.add(el);
 if(window.__iphone&&!el.muted&&outroComSom(el)){__umSo++;return new Promise((ok,no)=>{const t0=performance.now();(function q(){if(!window.__simula||el.muted||!outroComSom(el)||performance.now()-t0>4000){el.__cg=dCT.get.call(el);el.__ateCg=performance.now()+700;play0.call(el).then(()=>setTimeout(ok,900),no)}else setTimeout(q,30)})()})}
 el.__cg=dCT.get.call(el);el.__ateCg=performance.now()+700;const r=play0.call(this);return new Promise((ok,no)=>{r.then(()=>setTimeout(ok,900),no)})};
window.__Ts=[];window.__pretos=0;window.__amostras=0;
(function q(){try{if(window.__medindo&&window.__video){__Ts.push(__video.T())}}catch(e){}requestAnimationFrame(q)})();
setInterval(()=>{try{if(!window.__medindo||!window.__video)return;const cv=__video.cv(),x=cv.getContext('2d');const W=cv.width,H=cv.height;let preto=true;
 for(const [a,b] of [[.3,.3],[.5,.5],[.7,.6],[.2,.7],[.8,.3]]){const d=x.getImageData(Math.floor(W*a),Math.floor(H*b),1,1).data;if(d[0]>14||d[1]>14||d[2]>14){preto=false;break}}
 __amostras++;if(preto)__pretos++}catch(e){}},60);})()"""
def montar(pg):
    pg.goto(BASE + "video.html?novo=1"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_timeout(600)
    pg.set_input_files("#veArq", [f"{S}/e{i}.mp4" for i in range(4)])
    pg.wait_for_function("Object.values(__video.MID).filter(m=>/^e\\d/.test(m.nome)&&m.dur>0).length >= 4", timeout=90000)
    ids = pg.evaluate("Object.values(__video.MID).filter(m=>/^e\\d/.test(m.nome)).sort((a,b)=>a.nome<b.nome?-1:1).map(m=>m.id)")
    for mid in ids: pg.evaluate(f"__video.addClip(__video.MID['{mid}'])")
    pg.wait_for_timeout(1500)
    return pg.evaluate("__video.P().clips.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini).map(c=>[c.ini,c.dur])")
def play(pg, nome):
    pg.evaluate("__video.parar(); __video.irPara(0)"); pg.wait_for_timeout(1500)
    pg.evaluate("window.__iphone=" + ("true" if nome.startswith("iPhone") else "false") + "; window.__simula=true; window.__umSo=0; __voltas.length=0; __Ts.length=0; __pretos=0; __amostras=0; window.__medindo=true; window.__w0=performance.now(); __video.tocar()")
    pg.wait_for_timeout(9500)
    r = pg.evaluate("""(()=>{window.__medindo=false;const w=(performance.now()-__w0)/1000,T=__video.T();__video.parar();window.__simula=false;
      let volta=0,maior=0;for(let i=1;i<__Ts.length;i++){const d=__Ts[i]-__Ts[i-1];if(d<-0.02){volta++;maior=Math.min(maior,d)}}
      return {w,T,volta,maior,voltas:__voltas.slice(0,5),nv:__voltas.length,pretos:__pretos,am:__amostras}})()""")
    print(f"   [{nome} · play] {r['w']:.1f} s, T={r['T']:.1f}; agulha voltou {r['volta']}x (maior {r['maior']:.2f} s); takes puxados p/ trás {r['nv']} {r['voltas']}; tela preta {r['pretos']}/{r['am']}")
    ok(r["volta"] == 0, f"{nome}: a agulha não anda para trás no play ({r['volta']}x, maior {r['maior']:.2f} s)")
    ok(r["nv"] == 0, f"{nome}: nenhum take tocando volta para trás ({r['voltas']})")
    ok(r["pretos"] <= 1, f"{nome}: a tela não fica preta no play ({r['pretos']} de {r['am']} amostras)")
    ok(r["T"] > min(r["w"] * 0.6, 4.5), f"{nome}: o play anda (T {r['T']:.1f} de {r['w']:.1f} s)")
    # 02/12: PRÉ-ARRANQUE no iPhone — o próximo take já vem andando na emenda; o relógio não espera o play() em cada corte
    pa = pg.evaluate("[window.__vePreArr||0, window.__veIosLat||0]"); atraso = r["w"] - r["T"]
    print(f"   [{nome}] relógio parado {atraso:.2f} s em {r['w']:.1f} s de play · pré-arranques {pa[0]} · demora medida do play {pa[1]:.2f} s")
    if nome.startswith("iPhone"):
        ok(pa[0] >= 2, f"{nome}: o próximo take começa a tocar antes da emenda ({pa[0]} pré-arranques)")
        ok(atraso < 1.5, f"{nome}: o relógio quase não para nas emendas ({atraso:.2f} s parado em 2 emendas + o começo)")
        em = pg.evaluate("(window.__veEmendas||[]).slice(-4)"); print("   " + "\n   ".join(em))
        ok(len(em) >= 2 and "já andando ao entrar sim" in em[-1], f"{nome}: o take adiantado (mudo) já está andando quando entra, mesmo com outro vídeo com som tocando ({pg.evaluate('window.__umSo')} plays presos pela regra de um vídeo com som)")
def folga(pg, nome):
    """03/12 (dono: 'leve apagão na transição entre takes no play'): takes com 0,01 s de folga (como nos projetos reais) — nenhum quadro preto, olhando TODO quadro."""
    cl = pg.evaluate("""(()=>{__video.parar();const cs=__video.P().clips.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini);cs.forEach(c=>{c.dur=+(c.dur-0.05).toFixed(3)});return cs.map(c=>[c.ini,c.dur])})()""")
    t0 = max(0, cl[0][0] + cl[0][1] - 1.2)
    pg.evaluate(f"__video.irPara({t0})"); pg.wait_for_timeout(1200)
    pg.evaluate("""(()=>{window.__pR=0;window.__aR=0;window.__pT=[];window.__medR=true;const f=()=>{if(!window.__medR)return;try{const cv=__video.cv(),x=cv.getContext('2d'),W=cv.width,H=cv.height;let preto=true;
      for(const [a,b] of [[.3,.3],[.5,.5],[.7,.6],[.2,.7],[.8,.3]]){const d=x.getImageData(Math.floor(W*a),Math.floor(H*b),1,1).data;if(d[0]>14||d[1]>14||d[2]>14){preto=false;break}}
      __aR++;if(preto){__pR++;(window.__pT=window.__pT||[]).push(+__video.T().toFixed(3))}}catch(e){}requestAnimationFrame(f)};
      window.__iphone=%s;window.__simula=true;__video.tocar();setTimeout(()=>requestAnimationFrame(f),120)})()""" % ("true" if nome.startswith("iPhone") else "false"))
    pg.wait_for_timeout(int((cl[1][0] + cl[1][1] - t0 + 1.2) * 1000))
    r = pg.evaluate("(()=>{window.__medR=false;__video.parar();window.__simula=false;return {p:__pR,a:__aR,T:__video.T(),pt:window.__pT||[]}})()")
    print(f"   [{nome} · folga de 0,05 s] quadros pretos {r['p']}/{r['a']} em {r['pt']} {cl[:3]} · T={r['T']:.1f}")
    ok(r["a"] > 60 and r["T"] > cl[1][0] + 0.5, f"{nome}: o play passou pelas emendas com folga ({r['a']} quadros, T {r['T']:.1f})")
    ok(r["p"] == 0, f"{nome}: nenhum quadro preto na emenda com folga de centésimos ({r['p']} de {r['a']})")
PIX = """(()=>{const cv=__video.cv(),x=cv.getContext('2d'),W=cv.width,H=cv.height,o=[];for(const [a,b] of [[.25,.3],[.5,.5],[.75,.65],[.4,.8]]){const d=x.getImageData(Math.floor(W*a),Math.floor(H*b),1,1).data;o.push(d[0],d[1],d[2])}return o})()"""
def tempo_real(pg, nome, clips):
    """2ª passada: pula de 1 em 1 s (cruzando as emendas). Logo depois do pulo (vídeo ainda procurando) a tela já deve mostrar o take CERTO
    (o quadro guardado mais perto), e não o take anterior."""
    pg.evaluate("__video.parar()"); pg.wait_for_timeout(300)
    fim = clips[-1][0] + clips[-1][1] - 0.5; pontos = []; t = 0.6
    while t < fim: pontos.append(round(t, 2)); t += 1.0
    pg.evaluate("window.__simula=true; window.__veRaspa=true")
    certos = 0; total = 0
    for t in pontos:
        pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(15); ja = pg.evaluate(PIX)
        pg.evaluate("window.__veRaspa=false"); pg.evaluate(f"__video.irPara({t})"); pg.wait_for_timeout(450); pronto = pg.evaluate(PIX); pg.evaluate("window.__veRaspa=true")
        dif = sum(abs(a - b) for a, b in zip(ja, pronto)) / len(ja); total += 1; certos += dif < 40
    pg.evaluate("window.__veRaspa=false; window.__simula=false")
    print(f"   [{nome} · tempo real] quadro certo logo no pulo: {certos}/{total}")
    ok(certos >= total - 1, f"{nome}: arrastando, a tela já mostra o quadro do ponto ({certos}/{total})")
def arrastar(pg, nome, clips):
    pg.evaluate("__video.parar(); __video.irPara(0.5)"); pg.wait_for_timeout(1200)
    pg.evaluate("window.__simula=true; __pretos=0; __amostras=0; window.__medindo=true; window.__veRaspa=true")
    fim = clips[-1][0] + clips[-1][1] - 0.3; t = 0.5
    while t < fim:
        pg.evaluate(f"__video.irPara({t:.3f})"); pg.wait_for_timeout(45); t += 0.12
    pg.evaluate("window.__veRaspa=false"); pg.wait_for_timeout(500)
    r = pg.evaluate("(()=>{window.__medindo=false;window.__simula=false;return {p:__pretos,a:__amostras}})()")
    print(f"   [{nome} · arrastar] tela preta {r['p']}/{r['a']}")
    ok(r["p"] == 0, f"{nome}: a tela não fica preta ao arrastar a agulha ({r['p']} de {r['a']} amostras)")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    AND = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"
    IPH = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
    for nome, vp, ua in (("iPhone 390", {"width": 390, "height": 844}, IPH), ("Android 390", {"width": 390, "height": 844}, AND), ("PC 1280", {"width": 1280, "height": 900}, None)):
        mob = ua is not None
        ctx = b.new_context(viewport=vp, service_workers="block", is_mobile=mob, has_touch=mob, user_agent=ua)
        ctx.route("**/*", rota); ctx.add_init_script(SIMULA); pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        cdp = ctx.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 2})
        clips = montar(pg); ok(len(clips) >= 4, f"{nome}: {len(clips)} takes na linha do tempo")
        play(pg, nome); arrastar(pg, nome, clips); tempo_real(pg, nome, clips); folga(pg, nome)
        ok(not er, f"{nome}: sem erro de JS {er[:2]}")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
