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
        # 1) 03/12 23:30 (dono: "melhor abortar o automático"): no CELULAR a cópia automática nasce desligada, mesmo para quem tinha a v84 ligada
        ctx, pg = abrir('{"usar":true,"auto":true,"r":1}', ua=AND)
        ok(pg.evaluate("__video.movel().auto") is False, "1) celular: a cópia leve automática fica desligada (mesmo vindo ligada da versão 84)")
        pg.set_input_files("#veArq", [FS[0]]); pg.wait_for_function("Object.keys(__video.MID).length>=1", timeout=30000); pg.wait_for_timeout(5000)
        ok(pg.evaluate(PXN) == 0 and pg.locator("#veCopia").count() == 0, "…importar não faz cópia nem mostra nada na tela")
        ctx.close()
        # 2) quem LIGOU por escolha (r:2): faz sozinho e o sinal é só um ícone pequeno ao lado da tela
        ctx, pg = abrir('{"usar":true,"auto":true,"r":2}', ua=AND)
        ok(pg.evaluate("__video.movel().auto") is True, "2) celular: quem ligou a opção continua com ela ligada")
        pg.set_input_files("#veArq", [FS[0]]); pg.wait_for_function("Object.keys(__video.MID).length>=1", timeout=30000)
        try:
            pg.wait_for_selector("#veCopia", timeout=20000); bx = pg.evaluate("(()=>{const r=document.getElementById('veCopia').getBoundingClientRect();return [r.width,r.height,document.getElementById('bwAviso')&&getComputedStyle(document.getElementById('bwAviso')).opacity!=='0'&&/c[óo]pia|proxy/i.test(document.getElementById('bwAviso').textContent)]})()")
        except Exception: bx = [999, 999, True]
        print("   ícone da cópia:", bx)
        ok(bx[0] <= 110 and bx[1] <= 44, f"…o sinal da cópia é um ícone pequeno ({bx[0]:.0f}×{bx[1]:.0f} px)")
        ok(not bx[2], "…sem mensagem no meio da tela")
        try: pg.wait_for_function(PXN + ">=1", timeout=60000); fez = True
        except Exception: fez = False
        ok(fez, "…e a cópia fica pronta sozinha")
        ctx.close()
        # 2b) PC: continua como estava (automático ligado por padrão; desligado por escolha continua desligado)
        ctx, pg = abrir('{}'); ok(pg.evaluate("__video.movel().auto") is True, "PC: automático continua ligado por padrão"); ctx.close()
        ctx, pg = abrir('{"usar":true,"auto":false,"r":1}'); ok(pg.evaluate("__video.movel().auto") is False, "PC: quem desligou continua desligado"); ctx.close()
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
