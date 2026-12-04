#!/usr/bin/env python3
"""Teste local (04/12, 🩺 iPhone v90: "sem áudio no play para os .MOV" — os takes tocavam pela cópia leve feita SEM SOM).
1) cópia leve sem som de take que TEM som não é usada no play (toca o original); 2) cópia de take sem faixa de som continua valendo;
3) cópia muda ANTIGA (sem o carimbo sv) é jogada fora ao abrir, para ser refeita com som. Uso (na raiz): python3 docs/testes/teste_video_px_mudo.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8893"))
S = "/tmp/teste_px_mudo"; os.makedirs(S, exist_ok=True); F = f"{S}/pesado.webm"
if not os.path.exists(F): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=red:size=2560x1440:rate=30:d=3", "-f", "lavfi", "-i", "sine=f=440:d=3", "-c:v", "libvpx-vp9", "-b:v", "1M", "-deadline", "realtime", "-cpu-used", "8", "-c:a", "libopus", F], check=True)
INFO = "(()=>{const k=Object.keys(__video.MID)[0];const x=__video.pxInfo(k);return x?{comSom:x.comSom,semFaixa:x.semFaixa,proxyNoPlay:__video.urlPlay(k)===x.url}:null})()"
def embrulha(extra): return "(()=>{const f=BWProxy.fazer;BWProxy.fazer=async function(){const r=await f.apply(this,arguments);r.comSom=false;" + extra + "return r}})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    def abrir(ctx=None):
        if not ctx: ctx = b.new_context(viewport={"width": 1280, "height": 900}, service_workers="block"); ctx.route("**/*", rota)
        pg = ctx.new_page(); pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(400); return ctx, pg
    def importar(pg):
        pg.set_input_files("#veArq", [F]); pg.wait_for_function("Object.keys(__video.MID).length>=1 && __video.temProxy(Object.keys(__video.MID)[0])", timeout=90000); pg.wait_for_timeout(500)
    # 1) cópia muda de take com som
    ctx, pg = abrir(); pg.evaluate(embrulha("r.semFaixa=false;r.motivoSom='teste';")); importar(pg); i = pg.evaluate(INFO); print("   1)", i)
    ok(i and i["comSom"] is False and i["proxyNoPlay"] is False, "1) cópia SEM SOM de take com som: o play usa o ORIGINAL (com som)")
    # 3) tira o carimbo (cópia antiga) e reabre → jogada fora
    pg.evaluate("""new Promise(r=>{const q=indexedDB.open('bw_video');q.onsuccess=()=>{const d=q.result,t=d.transaction('proxies','readwrite'),s=t.objectStore('proxies');const g=s.getAll();
      g.onsuccess=()=>{g.result.forEach(x=>{delete x.sv;s.put(x)})};t.oncomplete=()=>{d.close();r(1)}}})""")
    pg.close(); ctx, pg = abrir(ctx); m = pg.evaluate("__video.mudas()"); print("   3) jogadas fora ao abrir:", m)
    ok(m == 1, "3) cópia muda ANTIGA é jogada fora ao abrir (será refeita com som)")
    ctx.close()
    # 2) take sem faixa de som: a cópia vale
    ctx, pg = abrir(); pg.evaluate(embrulha("r.semFaixa=true;")); importar(pg); i = pg.evaluate(INFO); print("   2)", i)
    ok(i and i["proxyNoPlay"] is True, "2) take SEM faixa de som: a cópia continua valendo no play")
    pg.close(); ctx, pg = abrir(ctx); ok(pg.evaluate("__video.mudas()") == 0, "…e não é jogada fora ao reabrir"); ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"FALHAS: {len(falhas)}\n  - " + "\n  - ".join(falhas)))
