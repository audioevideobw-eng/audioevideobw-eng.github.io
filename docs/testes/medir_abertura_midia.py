#!/usr/bin/env python3
"""MEDIDOR (24/12/2026, dono: "sim" a medir as outras ferramentas com mídia guardada): quanto a ABERTURA de cada ferramenta demora a mais quando o aparelho
tem N fotos grandes guardadas nela. Celular imitado, processador 4× mais lento. Não é teste de passa/reprova: imprime a tabela.
Uso (na raiz): python3 docs/testes/medir_abertura_midia.py [N]"""
import os as _o, sys
_A = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), "teste_colagem.py"); _s = open(_A).read(); exec(_s[:_s.index("with sync_playwright() as p:")].replace("PORTA = 8879", "PORTA = 8857"))
N = int(sys.argv[1]) if len(sys.argv) > 1 else 18; arqs = []
for i in range(N):
    a = f"{TMP}/grande{i}.jpg"
    if not os.path.exists(a): Image.effect_noise((3000, 4000), 60).convert("RGB").save(a, quality=85)
    arqs.append(a)
ALVOS = [("colagem.html", "#fcArq", "window.__fcPronto", "Object.keys(__colagem.FOTOS).length"), ("album3d.html", "#alArq", "window.BWAlbumEditor", "BWAlbumEditor.ordem().length"), ("telas.html", "#tlArq", "window.BWTelasEditor", "BWTelasEditor.ordem().length")]
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for pag, arq, pronto, conta in ALVOS:
        ctx = b.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True, is_mobile=True); ctx.route("**/*", rota); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        def abrir():
            cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4}); pg.goto(BASE + pag, wait_until="commit"); pg.wait_for_function(pronto, timeout=120000); t = pg.evaluate("Math.round(performance.now())"); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1}); return t
        vazio = abrir(); pg.wait_for_timeout(500)
        try:
            pg.set_input_files(arq, arqs); pg.wait_for_function(f"{conta}>={N}", timeout=180000); pg.wait_for_timeout(2500); cheio = abrir()
            print(f"{pag:16s} sem mídia {vazio:6d} ms · com {N} fotos de 12 MP {cheio:6d} ms · a mais {cheio - vazio:6d} ms")
        except Exception as e: print(f"{pag:16s} sem mídia {vazio} ms · não mediu com fotos: {str(e)[:90]}")
        ctx.close()
    b.close()
