#!/usr/bin/env python3
"""ÁLBUM 3D — ABERTURA com muitas fotos grandes guardadas (24/12/2026, dono: "sim" a medir as outras ferramentas com mídia guardada; medido: 18 fotos de 12 MP
seguravam a abertura por ~10 s): a tela monta sem esperar as fotos; cada foto entra reduzida (maior lado 1600), preparada fora da tela; depois de chegarem, o
álbum mostra as fotos. Celular imitado, processador 4× mais lento.
Uso (na raiz): python3 docs/testes/teste_album_abertura.py"""
import os as _o
_A = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "teste_colagem.py"); _s = open(_A).read(); exec(_s[:_s.index("with sync_playwright() as p:")].replace("PORTA = 8879", "PORTA = 8855"))
N = 12; arqs = []
for i in range(N):
    a = f"{TMP}/album{i}.jpg"
    if not os.path.exists(a):
        im = Image.effect_noise((3000, 4000), 40).convert("RGB"); im.paste((250, 30, 30), (300, 600, 2700, 3400)); im.save(a, quality=85)
    arqs.append(a)
E = "BWAlbumEditor"
VERM = "(()=>{const c=document.getElementById('alCv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=16)if(d[i]>180&&d[i+1]<90&&d[i+2]<90)n++;return n})()"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"]); ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True, is_mobile=True); ctx.route("**/*", rota)
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)[:160]))
    pg.goto(BASE + "album3d.html"); pg.wait_for_function(f"window.{E}", timeout=20000); pg.wait_for_timeout(500)
    pg.set_input_files("#alArq", arqs); pg.wait_for_function(f"{E}.ordem().length>={N}", timeout=180000); pg.wait_for_function(f"{E}.pendentes()===0", timeout=120000); pg.wait_for_timeout(2500)
    cdp = ctx.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    pg.reload(wait_until="commit"); pg.wait_for_function(f"window.{E}", timeout=120000); t = pg.evaluate("Math.round(performance.now())")
    ok(t < 6000, f"com {N} fotos de 12 MP guardadas a tela monta em {t} ms (processador 4× mais lento) — antes passava de 10 s")
    ok(pg.evaluate(f"{E}.ordem().length") == N, "o álbum volta com todas as fotos na ordem")
    pg.wait_for_function(f"{E}.pendentes()===0", timeout=120000); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1}); pg.wait_for_timeout(900)
    m = pg.evaluate(f"Object.values({E}.midias()).map(m=>[m.el&&m.el.constructor.name,m.w,m.h])")
    ok(all(x[0] == "ImageBitmap" and max(x[1], x[2]) == 1600 and x[1] < x[2] for x in m), f"cada foto entra reduzida e em pé como a original ({m[0]})")
    pg.evaluate(f"{E}.ver(1.5)"); pg.wait_for_timeout(600); v = pg.evaluate(VERM); ok(v > 200, f"depois de chegarem, as fotos aparecem no álbum ({v} pontos da cor da foto)")
    ok(not erros, f"sem erro de JavaScript {erros[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
raise SystemExit(1 if falhas else 0)
