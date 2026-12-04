#!/usr/bin/env python3
"""Teste local (03/12 23h, dono: "ele vai fazendo a cópia enquanto o usuário edita… de um jeito que não provoque sobrecarga"). Celular 390 px e PC 1280.
1) aparelho com a opção antiga desligada (ui_ve_proxy auto:false, sem r) → a cópia leve do take pesado é feita SOZINHA ao importar;
2) quem desligou depois (r:1) continua desligado; 3) enquanto a pessoa segura/arrasta (window.__bwSegurando) a cópia ESPERA e termina depois;
4) dois takes pesados: uma cópia por vez (nunca duas ao mesmo tempo). Uso (na raiz): python3 docs/testes/teste_video_copia_auto.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8891"))
S = "/tmp/teste_copia_auto"; os.makedirs(S, exist_ok=True)
FS = []
for i, cor in enumerate(("red", "blue")):
    f = f"{S}/pesado{i}.webm"; FS.append(f)
    if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c={cor}:size=2560x1440:rate=30:d=3", "-f", "lavfi", "-i", "sine=f=440:d=3", "-c:v", "libvpx-vp9", "-b:v", "1M", "-deadline", "realtime", "-cpu-used", "8", "-c:a", "libopus", f], check=True)
PXN = "Object.keys(__video.MID).filter(k=>__video.temProxy(k)).length"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for W, H in ((390, 844), (1280, 900)):
        cel = W < 500; print(f"\n=== {W}px ===")
        def abrir(cfg, antes="", ua=None):
            ctx = b.new_context(viewport={"width": W, "height": H}, service_workers="block", has_touch=cel, user_agent=ua); ctx.route("**/*", rota)
            ctx.add_init_script("try{if(!localStorage.getItem('ui_ve_proxy'))localStorage.setItem('ui_ve_proxy'," + repr(cfg) + ")}catch(e){};" + antes)
            pg = ctx.new_page(); pg.goto(BASE + "video.html" + ("?layout=classico" if cel else "")); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(400); return ctx, pg
        AND = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36"
        OC = "(()=>{const o=document.getElementById('veOcup');return [!o.hidden,(document.getElementById('veOcupTit')||{}).textContent||'',document.getElementById('veCancelar').textContent]})()"
        # 1) NAVEGADOR DO CELULAR (03/12 23:50): os takes pesados são preparados NA IMPORTAÇÃO, numa tela de espera com PULAR — nada roda durante a edição
        ctx, pg = abrir('{"usar":true,"auto":false,"r":2}', ua=AND)
        ok(pg.evaluate("__video.movel().auto") is True, "1) navegador do celular: a opção de preparar ao importar vem ligada")
        pg.set_input_files("#veArq", [FS[0]]); pg.wait_for_function("Object.keys(__video.MID).length>=1", timeout=30000)
        try: pg.wait_for_function("!document.getElementById('veOcup').hidden", timeout=15000); oc = pg.evaluate(OC)
        except Exception: oc = [False, "", ""]
        print("   tela de preparo:", oc)
        ok(oc[0] and "PREPARANDO" in oc[1] and "PULAR" in oc[2], "…importar abre a tela PREPARANDO OS TAKES com o botão PULAR")
        try: pg.wait_for_function(PXN + ">=1 && document.getElementById('veOcup').hidden", timeout=60000); fez = True
        except Exception: fez = False
        ok(fez, "…a cópia fica pronta e a tela de preparo fecha sozinha")
        ctx.close()
        # 1b) PULAR: fecha, não faz a cópia e não oferece de novo para o mesmo take
        ctx, pg = abrir('{}', ua=AND)
        pg.set_input_files("#veArq", FS); pg.wait_for_function("!document.getElementById('veOcup').hidden", timeout=30000); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('veCancelar').click()")
        try: pg.wait_for_function("document.getElementById('veOcup').hidden", timeout=30000); fechou = True
        except Exception: fechou = False
        pg.wait_for_timeout(600); pul = pg.evaluate("JSON.parse(localStorage.getItem('ui_ve_px_pulou')||'[]').length")
        ok(fechou and pg.evaluate(PXN) < 2 and pul >= 1, f"1b) PULAR fecha a tela e guarda que a pessoa pulou ({pul} take(s))")
        ctx.close()
        # 2) APP ANDROID (cópia nativa simulada): sem tela de espera, só o ícone pequeno, e a cópia vem do Android
        NAT = """window.__nat={ped:0,ler:0,fazer:0};(function(){var id='',st='nada',pct=0,dados=atob('GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYEC');
          window.BWCopiaNativa={versao:function(){return 1},novo:function(){id='0123456789abcdef';st='recebendo';pct=0;return id},pedaco:function(i,b){__nat.ped++;return i===id&&b.length>0},
            fazer:function(i,c){__nat.fazer++;st='fazendo';var t=setInterval(function(){pct+=20;if(pct>=100){clearInterval(t);st='pronto'}},150)},
            estado:function(i){return JSON.stringify({e:st,pct:pct,erro:'',bytes:st==='pronto'?dados.length:0,w:720,h:406,som:true})},
            ler:function(i,p,n){__nat.ler++;return btoa(dados.slice(p,p+n))},limpar:function(i){st='nada'}}})();"""
        ctx, pg = abrir('{}', NAT, ua=AND)
        pg.set_input_files("#veArq", [FS[0]]); pg.wait_for_function("Object.keys(__video.MID).length>=1", timeout=30000)
        try: pg.wait_for_function(PXN + ">=1", timeout=30000); fez = True
        except Exception: fez = False
        nat = pg.evaluate("__nat"); print("   chamadas ao Android:", nat)
        ok(fez and nat["fazer"] == 1 and nat["ped"] >= 1 and nat["ler"] >= 1, "2) app Android: a cópia é feita pelo Android (arquivo entregue, cópia lida de volta)")
        ok(pg.evaluate("document.getElementById('veOcup').hidden"), "…sem tela de espera (em silêncio, a pessoa continua editando)")
        ctx.close()
        # 2b) PC: continua como estava; quem desligou depois continua desligado
        ctx, pg = abrir('{}'); ok(pg.evaluate("__video.movel().auto") is True, "PC: automático ligado por padrão"); ctx.close()
        ctx, pg = abrir('{"usar":true,"auto":false,"r":3}'); ok(pg.evaluate("__video.movel().auto") is False, "PC: quem desligou continua desligado"); ctx.close()
        ctx, pg = abrir('{"usar":true,"auto":false,"r":3}', ua=AND); ok(pg.evaluate("__video.movel().auto") is False, "celular: quem desligou continua desligado"); ctx.close()
        # 3) e 4) espera enquanto a pessoa segura; uma por vez
        ctx, pg = abrir('{}', "window.__bwSegurando=1;window.__maxV=0;setInterval(function(){var n=[].filter.call(document.querySelectorAll('video'),function(v){return !v.paused&&!v.closest('#vePalco')}).length;if(n>window.__maxV)window.__maxV=n},50);")
        pg.set_input_files("#veArq", FS); pg.wait_for_function("Object.keys(__video.MID).length>=2", timeout=30000); pg.wait_for_timeout(7000)
        ok(pg.evaluate(PXN) == 0, "3) com o dedo segurando um take a cópia ESPERA (nenhuma pronta em 7 s)")
        pg.evaluate("window.__bwSegurando=0")
        try: pg.wait_for_function(PXN + ">=2", timeout=90000); fez = True
        except Exception: fez = False
        ok(fez, "…soltou: as duas cópias ficam prontas")
        ok(pg.evaluate("window.__maxV") <= 1, f"4) uma cópia por vez (máximo de vídeos de cópia tocando juntos: {pg.evaluate('window.__maxV')})")
        ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"FALHAS: {len(falhas)}\n  - " + "\n  - ".join(falhas)))
