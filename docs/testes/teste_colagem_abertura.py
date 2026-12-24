#!/usr/bin/env python3
"""FOTO COLAGEM — ABERTURA com muitas fotos guardadas (24/12/2026, dono no iPhone e no Android: "fica na tela sem nada por pelo menos 10 segundos até carregar",
"os modelos ficam pretos por um tempo considerável"): a tela (abas, modelos, colagem) monta ANTES de as fotos guardadas serem abertas; as fotos da colagem entram
depois sozinhas; só as miniaturas que aparecem são desenhadas. Celular imitado com o processador 4× mais lento.
Uso (na raiz): python3 docs/testes/teste_colagem_abertura.py"""
import os as _o
_A = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "teste_colagem.py"); _s = open(_A).read(); exec(_s[:_s.index("with sync_playwright() as p:")].replace("PORTA = 8879", "PORTA = 8858"))
import random
N = 18; arqs = []
for i in range(N):
    im = Image.effect_noise((3000, 4000), 60).convert("RGB"); im.paste((random.randrange(255), random.randrange(255), random.randrange(255)), (0, 0, 3000, 600)); a = f"{TMP}/grande{i}.jpg"; im.save(a, quality=85); arqs.append(a)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"]); ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True, is_mobile=True); ctx.route("**/*", rota)
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)[:160]))
    pg.goto(BASE + "colagem.html"); pg.wait_for_function("window.__fcPronto", timeout=20000); pg.wait_for_timeout(600)
    pg.set_input_files("#fcArq", arqs); pg.wait_for_function(f"Object.keys(__colagem.FOTOS).length>={N}", timeout=120000); pg.wait_for_timeout(1500)
    usadas = pg.evaluate("__colagem.P().ordem.filter(f=>f&&__colagem.FOTOS[f]).length"); ok(usadas >= 2, f"{N} fotos grandes guardadas, {usadas} na colagem")
    cdp = ctx.new_cdp_session(pg); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    pg.reload(wait_until="commit"); pg.wait_for_function("window.__fcPronto", timeout=60000)
    t = pg.evaluate("Math.round(performance.now())"); abertas = pg.evaluate("Object.keys(__colagem.FOTOS).length"); abas = pg.evaluate("document.getElementById('fcAbas').children.length")
    ok(t < 5000 and abas >= 5, f"a tela monta em {t} ms com o processador 4× mais lento (abas: {abas}) — sem esperar as fotos ({abertas} de {N} abertas nessa hora)")
    ok(abertas < N, "as fotos guardadas NÃO seguram a abertura")
    pg.wait_for_function("window.__fcFotos", timeout=120000); t2 = pg.evaluate("Math.round(performance.now())")
    ok(pg.evaluate("Object.keys(__colagem.FOTOS).length") == N and pg.evaluate("__colagem.P().ordem.filter(f=>f&&__colagem.FOTOS[f]).length") == usadas and pg.evaluate("__colagem.P().fotos.length") == N, f"depois todas chegam sozinhas ({t2} ms) e a colagem volta com as {usadas} fotos nos lugares")
    feitas = pg.evaluate("[...document.querySelectorAll('#fcMods img')].filter(i=>i.src.startsWith('data:image')).length"); tot = pg.evaluate("document.querySelectorAll('#fcMods img').length")
    ok(0 < feitas < 30, f"miniaturas de modelo: só as que aparecem ({feitas} de {tot})")
    ok(not erros, f"sem erro de JavaScript {erros[:2]}")
    b.close()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
raise SystemExit(1 if falhas else 0)
