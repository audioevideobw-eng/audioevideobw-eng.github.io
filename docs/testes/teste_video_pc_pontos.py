#!/usr/bin/env python3
"""Teste local (16/12, dono: "no app PC as mudanças são viáveis?" → "sim"): no PC, VOLUME POR PONTOS ◆ no painel SOM (os mesmos pontos da barra
do celular) e PASTAS POR PROJETO (cache e vídeos prontos escolhidos no NOVO PROJETO valem só para ele; sem escolher, vale a do computador).
Uso (na raiz): python3 docs/testes/teste_video_pc_pontos.py"""
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_emendas.py")).read().split("\nwith sync_playwright() as p:")[0].replace("PORTA = 8879", "PORTA = 8896")
exec(src)
F = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: F.append(m)
# pasta de mentira (só o nome): neste Chrome de teste, ler de volta do IndexedDB uma pasta de verdade do OPFS derruba o navegador
PASTA = "window.showDirectoryPicker = async () => ({name: window.__dir || 'x', kind: 'directory'}); window.__veEntradaTeste = 1;"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    cx = b.new_context(viewport={"width": 1280, "height": 800}, service_workers="block"); cx.route("**/*", rota); cx.add_init_script(PASTA)
    pg = cx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    montar(pg)
    cid = pg.evaluate("(()=>{const c=__video.P().clips.filter(c=>c.tipo==='video').sort((a,b)=>a.ini-b.ini)[0];__video.irPara(c.ini+0.5);__video.sel(c.id);return c.id})()"); pg.wait_for_timeout(500)
    C = f"__video.P().clips.find(c=>c.id==='{cid}')"
    ok(pg.evaluate("!!document.querySelector('#veVolKf [data-acao=volKf]') && !document.querySelector('#veVolKf input')"), "painel SOM do PC: VOLUME POR PONTOS com o ◆ (sem barra enquanto não há ponto)")
    pg.evaluate("document.querySelector('#veVolKf [data-acao=volKf]').click()"); pg.wait_for_timeout(300)
    ok(pg.evaluate(f"({C}.kf||{{}}).vol?.length") == 1 and pg.evaluate("document.querySelector('#veVolKf .ve-kfb').classList.contains('on') && !!document.querySelector('#veVolKf input[data-p=volPt]')"), "◆ marca o 1º ponto, acende e mostra a barra Volume aqui")
    pg.evaluate(f"__video.irPara({C}.ini+3)"); pg.wait_for_timeout(300)
    ok(not pg.evaluate("document.querySelector('#veVolKf .ve-kfb').classList.contains('on')"), "andando a agulha o ◆ apaga (não há ponto ali)")
    pg.evaluate("(()=>{const r=document.querySelector('#veVolKf input[data-p=volPt]'); r.value=0; r.dispatchEvent(new Event('input',{bubbles:true})); r.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(300)
    kf = pg.evaluate(f"{C}.kf.vol"); ok(kf and len(kf) == 2 and kf[0]["v"] == 100 and kf[1]["v"] == 0, f"mexer a barra em outro momento grava o 2º ponto (100% → 0%) {kf}")
    pg.evaluate(f"__video.sel(null); __video.sel('{cid}')"); pg.wait_for_timeout(300)
    ok(pg.evaluate("document.querySelectorAll('#veVolKf .ve-kftr i').length") == 2, "a linha mostra os dois pontos")
    pg.evaluate(f"__video.irPara({C}.ini+1.75)"); pg.wait_for_timeout(300); v = pg.evaluate("+document.querySelector('#veVolKf input[data-p=volPt]').value"); ok(35 <= v <= 65, f"no meio do caminho a barra mostra o volume do momento ({v}%)")
    g = pg.evaluate("(()=>{const r=document.getElementById('veVolKf').getBoundingClientRect(),p=document.getElementById('veProp').getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1&&document.documentElement.scrollWidth<=innerWidth})()"); ok(g, "o bloco cabe no painel, sem estourar a tela")
    pg.evaluate("document.querySelector('[data-acao=volKfLimpar]').click()"); pg.wait_for_timeout(300); ok(pg.evaluate(f"!({C}.kf&&{C}.kf.vol)"), "✕ TIRAR OS PONTOS DE VOLUME tira só os pontos de volume")
    # pastas por projeto
    pg.evaluate("window.__dir='pasta-A'; window.__veEntrada('form')"); pg.wait_for_selector("#veEntrada [data-ent=pasta][data-q=export]", timeout=5000)
    pg.click("#veEntrada [data-ent=pasta][data-q=export]"); pg.wait_for_timeout(300)
    ok("pasta-A" in pg.inner_text("#veEntP-export"), "NOVO PROJETO: a pasta escolhida aparece no formulário")
    ok(pg.evaluate("__video.pastas().exporta") is None, "…e ainda não vale para o projeto aberto (só ao criar)")
    pg.fill("#veEntNome", "Projeto A"); pg.click("#veEntrada [data-ent=criar]"); pg.wait_for_timeout(900)
    for q in ("#vePadPerg [data-pp=zero]", ):
        try: pg.click(q, timeout=600)
        except Exception: pass
    pa = pg.evaluate("__video.pastas()"); ok(pa["exporta"] == "pasta-A" and pa["pExporta"] == "pasta-A" and pa["gExporta"] is None, f"criado: vídeos prontos do Projeto A vão para a pasta-A; a do computador não mudou {pa}")
    pg.evaluate("document.querySelectorAll('.ve-jan').forEach(j=>j.remove()); window.__veEntrada('form')"); pg.wait_for_selector("#veEntNome"); pg.fill("#veEntNome", "Projeto B"); pg.click("#veEntrada [data-ent=criar]"); pg.wait_for_timeout(900)
    pb = pg.evaluate("__video.pastas()"); ok(pb["exporta"] is None and pb["pExporta"] is None, f"Projeto B (sem escolher) não herda a pasta do A {pb}")
    pg.evaluate("document.querySelectorAll('.ve-jan').forEach(j=>j.remove()); window.__veEntrada('lista')"); pg.wait_for_selector("#veEntrada .ve-ent-p"); pg.locator("#veEntrada .ve-ent-p .ve-ent-n", has_text="Projeto A").click(); pg.wait_for_timeout(900)
    ok(pg.evaluate("__video.P().nome") == "Projeto A" and pg.evaluate("__video.pastas().exporta") == "pasta-A", "abrir o Projeto A de novo traz a pasta dele")
    pg.wait_for_timeout(900); pg.reload(); pg.wait_for_function("window.__veProntoOk === true", timeout=30000); pg.wait_for_timeout(1500)
    ok(pg.evaluate("__video.P().nome") == "Projeto A" and pg.evaluate("__video.pastas().exporta") == "pasta-A", "depois de recarregar, a pasta do projeto continua")
    ok(not erros, f"sem erro de JavaScript {erros[:2]}")
    b.close()
print("\nRESULTADO:", "0 falhas" if not F else f"{len(F)} falha(s): " + "; ".join(F)); raise SystemExit(1 if F else 0)
