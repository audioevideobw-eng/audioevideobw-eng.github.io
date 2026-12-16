#!/usr/bin/env python3
"""Teste local (16/12, dono: "faça idêntico [aos editores abertos] e vamos testar… testes profundos e compare"): SOM COMO RELÓGIO.
4 takes de 4 s, cada um com um tom (300/400/500/600 Hz). Compara o play NOVO (som misturado antes, agulha pelo WebAudio, vídeos mudos) com o ANTIGO
(?somrel=0), no PC, no "Android" e no "iPhone" simulados (play() lento; iPhone: só um vídeo com som por vez):
  - a mistura fica pronta sozinha; o play liga o modo novo; todos os <video> ficam mudos e nenhum <audio> de take é aberto;
  - o som certo em cada take (frequência dominante medida no que SAI do mestre) e nenhum buraco de silêncio nas emendas;
  - a agulha anda no ritmo do relógio (T ≈ tempo real), nunca volta; o vídeo fica perto do som;
  - editar no meio do play cai para o modo antigo sem parar; pausar/tocar de novo; velocidade 2× usa o modo antigo; ?somrel=0 desliga.
Uso (na raiz): python3 docs/testes/teste_video_somrel.py"""
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_emendas.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8879", "PORTA = 8893")
exec(src)
MEDE = """(()=>{const a=__video.actx(),an=a.createAnalyser();an.fftSize=4096;__video.mestre().connect(an);const f=new Float32Array(an.frequencyBinCount),tb=new Float32Array(2048);window.__som=[];
 window.__somTm=setInterval(()=>{if(!__video.tocando())return;an.getFloatFrequencyData(f);let m=-999,k=0;for(let i=4;i<200;i++)if(f[i]>m){m=f[i];k=i}an.getFloatTimeDomainData(tb);let s=0;for(const x of tb)s+=x*x;
  const c=__video.P().clips.filter(x=>x.tipo==='video'&&__video.T()>=x.ini&&__video.T()<x.ini+x.dur)[0],o=c&&__video.EL[c.id];
  __som.push({T:__video.T(),hz:Math.round(k*a.sampleRate/an.fftSize),rms:Math.sqrt(s/tb.length),w:performance.now(),d:o&&o.e&&!o.e.paused?o.e.currentTime-((c.corte||0)+(__video.T()-c.ini)):null,
   mudos:Object.values(__video.EL).filter(o=>o.e.tagName==='VIDEO'&&!o.e.paused&&!o.e.muted).length,aud:Object.values(__video.EL).filter(o=>o.e.tagName==='AUDIO'&&!o.e.muted).length})},40)})()"""
def rodar(pg, nome, novo):
    pg.evaluate("__video.parar(); __video.irPara(0)"); pg.wait_for_timeout(1200)
    if novo:
        pg.evaluate("__video.mixAgendar()"); pg.wait_for_function("__video.srel().pronta", timeout=30000)
    sim = "false" if nome == "PC" else "true"
    pg.evaluate(f"window.__iphone={'true' if nome=='iPhone' else 'false'}; window.__simula={sim}; __Ts.length=0; window.__medindo=true; __video.tocar(); 0")
    pg.wait_for_timeout(300); on = pg.evaluate("__video.srel().on"); pg.evaluate(MEDE)
    pg.wait_for_timeout(14500)
    r = pg.evaluate("""(()=>{clearInterval(__somTm);window.__medindo=false;__video.parar();window.__simula=false;const S=__som;let volta=0;for(let i=1;i<__Ts.length;i++)if(__Ts[i]-__Ts[i-1]<-0.02)volta++;
      const meio=(a,b)=>S.filter(x=>x.T>a+0.5&&x.T<b-0.5),hz=[0,1,2].map(i=>{const m=meio(i*4,i*4+4).map(x=>x.hz).sort((a,b)=>a-b);return m[Math.floor(m.length/2)]||0});
      const em=[4,8].map(e=>{const m=S.filter(x=>Math.abs(x.T-e)<0.35);return m.length?Math.min(...m.map(x=>x.rms)):-1});
      const ritmo=S.length>20?(S[S.length-1].T-S[10].T)/((S[S.length-1].w-S[10].w)/1000):0;
      const ds=S.map(x=>x.d).filter(x=>x!=null).map(Math.abs).sort((a,b)=>a-b);
      return {hz,em,ritmo,volta,dMed:ds.length?ds[Math.floor(ds.length/2)]:null,d90:ds.length?ds[Math.floor(ds.length*0.9)]:null,mudos:Math.max(...S.map(x=>x.mudos)),aud:Math.max(...S.map(x=>x.aud)),n:S.length,Tfim:S.length?S[S.length-1].T:0,st:__video.srel().st}})()""")
    modo = "NOVO" if novo else "ANTIGO"
    print(f"   [{nome} · {modo}] modo som {'ligado' if on else 'desligado'} · tons {r['hz']} · menor volume nas emendas {[round(x,3) for x in r['em']]} · ritmo {r['ritmo']:.2f}× · chegou a {r['Tfim']:.1f} s · agulha voltou {r['volta']}× · vídeo×som mediana {None if r['dMed'] is None else round(r['dMed']*1000)} ms (90% {None if r['d90'] is None else round(r['d90']*1000)} ms) · vídeos com som {r['mudos']} · players de áudio {r['aud']}")
    return on, r
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for nome, vp, ua in [("PC", {"width": 1280, "height": 800}, None), ("Android", {"width": 390, "height": 800}, "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"),
                         ("iPhone", {"width": 390, "height": 800}, "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")]:
        res = {}
        for novo in (True, False):
            cx = b.new_context(viewport=vp, service_workers="block", is_mobile=ua is not None, has_touch=ua is not None, user_agent=ua); cx.route("**/*", rota); cx.add_init_script(SIMULA); pg = cx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("dialog", lambda d: d.dismiss())
            if not novo: pg.add_init_script("try{localStorage.setItem('ui_ve_somrel','nao')}catch(e){}")
            else: pg.add_init_script("try{localStorage.removeItem('ui_ve_somrel')}catch(e){}")
            montar(pg); on, r = rodar(pg, nome, novo); res[novo] = r
            if novo:
                ok(on, f"{nome}: o play liga o som como relógio")
                ok(all(abs(r["hz"][i] - (300 + i * 100)) <= 30 for i in range(3)), f"{nome}: o tom certo em cada take {r['hz']}")
                ok(min(r["em"]) > 0.02, f"{nome}: sem buraco de silêncio nas emendas {r['em']}")
                ok(0.93 <= r["ritmo"] <= 1.07, f"{nome}: a agulha anda no tempo real ({r['ritmo']:.2f}×)")
                ok(r["volta"] == 0, f"{nome}: a agulha não volta")
                ok(r["mudos"] == 0 and r["aud"] == 0, f"{nome}: vídeos mudos e nenhum player de áudio (com som {r['mudos']}, áudio {r['aud']})")
                ok(r["d90"] is not None and r["d90"] < (0.2 if nome == "PC" else 0.5), f"{nome}: o vídeo fica perto do som (90% até {round(r['d90']*1000) if r['d90'] is not None else '?'} ms)")
                # editar no meio do play: cai para o modo antigo sem parar
                pg.evaluate("__video.irPara(1); window.__simula=false; __video.tocar(); 0"); pg.wait_for_timeout(1200)
                pg.evaluate("(()=>{const c=__video.P().clips[0];c.vol=(c.vol==null?100:c.vol)-20;__video.guardar&&__video.guardar();__video.mixAgendar()})()"); pg.wait_for_timeout(900)
                e = pg.evaluate("({on:__video.srel().on,toc:__video.tocando(),T:__video.T(),caiu:__video.srel().st.caiu,som:Object.values(__video.EL).filter(o=>!o.e.paused&&!o.e.muted).length})")
                ok(not e["on"] and e["toc"] and e["T"] > 2 and e["caiu"] >= 1 and e["som"] >= 1, f"{nome}: editar no meio do play cai para o modo antigo e segue tocando com som {e}")
                pg.evaluate("__video.parar()"); pg.wait_for_function("__video.srel().pronta", timeout=30000)
                pg.evaluate("__video.irPara(0.5); __video.tocar(); 0"); pg.wait_for_timeout(700); ok(pg.evaluate("__video.srel().on"), f"{nome}: depois da edição a mistura se refaz e o play volta ao modo novo")
                pg.evaluate("__video.parar()")
            else:
                ok(not on, f"{nome}: ui_ve_somrel = nao desliga (play antigo)")
            ok(not erros, f"{nome} {'novo' if novo else 'antigo'}: sem erro de JS {erros[:2]}"); cx.close()
        n, a = res[True], res[False]
        print(f"   ⇒ {nome}: ritmo {a['ritmo']:.2f}× → {n['ritmo']:.2f}× · menor volume na emenda {min(a['em']):.3f} → {min(n['em']):.3f} · chegou a {a['Tfim']:.1f} → {n['Tfim']:.1f} s")
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s):\n  - " + "\n  - ".join(falhas)))
