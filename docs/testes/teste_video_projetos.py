#!/usr/bin/env python3
"""Teste local (04/12, dono: "quando entra vai direto para o projeto; crie uma janela com Novo Projeto, Projetos, Mídia"). Abre o editor com a janela de
entrada ligada (window.__veEntradaTeste), em 1280 e 390: MÍDIA cria projeto com os takes na linha do tempo; recarregar mostra CONTINUAR; NOVO PROJETO
esvazia; PROJETOS lista, abre o anterior e exclui. No celular o importar não usa atalho do HD. Uso (na raiz): python3 docs/testes/teste_video_projetos.py"""
import os, subprocess
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_arrastar.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8868", "PORTA = 8893"))
fs = []
for i, cor in enumerate(["red", "blue"]):
    f = f"/tmp/teste_proj_{i}.mp4"; fs.append(f)
    if not os.path.exists(f): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"color=c={cor}:size=640x360:rate=30:d=3", "-c:v", "libx264", "-pix_fmt", "yuv420p", f], check=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for nome, vp, ua in [("PC 1280", {"width": 1280, "height": 900}, None), ("celular 390", {"width": 390, "height": 800}, "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")]:
        kw = dict(viewport=vp, service_workers="block");
        if ua: kw.update(user_agent=ua, has_touch=True, is_mobile=True)
        ctx = b.new_context(**kw); ctx.route("**/*", rota); ctx.add_init_script("window.__veEntradaTeste = 1; window.showOpenFilePicker = window.showOpenFilePicker || function(){ window.__pick = 1; return Promise.reject(new DOMException('x','AbortError')); }")
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e))); pg.on("dialog", lambda d: d.accept())
        pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_selector("#veEntrada", timeout=8000)
        bts = pg.eval_on_selector_all("#veEntrada .ve-ent-b b", "e => e.map(x => x.textContent)")
        ok(bts == ["NOVO PROJETO", "PROJETOS", "MÍDIA"], f"{nome}: a janela de entrada abre com NOVO PROJETO, PROJETOS e MÍDIA ({bts})")
        cx = pg.evaluate("(()=>{const i=document.getElementById('veEntArq'),r=i.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e===i})()")
        ok(cx, f"{nome}: o toque em MÍDIA cai direto no seletor de arquivos")
        if ua: ok(pg.evaluate("document.getElementById('veEntArq').onclick") is None, f"{nome}: no celular não usa atalho do HD (cópia no aparelho)")
        pg.evaluate("document.getElementById('veEntArq').onclick = null"); pg.set_input_files("#veEntArq", fs)
        pg.wait_for_function("__video.P().clips.length === 2", timeout=60000); pg.wait_for_timeout(900)
        P = pg.evaluate("(()=>{const p=__video.P();return {n:p.clips.length,pid:p.pid,nome:p.nome,ini:p.clips.map(c=>c.ini)}})()")
        ok(P["n"] == 2 and P["pid"] and P["ini"][0] == 0 and abs(P["ini"][1] - 3) < 0.06, f"{nome}: MÍDIA criou projeto novo com os 2 takes em sequência ({P})")
        ok(pg.query_selector("#veEntrada") is None, f"{nome}: a janela fechou depois de escolher a mídia")
        pid1 = P["pid"]; pg.reload(); pg.wait_for_function("window.__veProntoOk === true", timeout=20000); pg.wait_for_selector("#veEntrada", timeout=8000)
        bts = pg.eval_on_selector_all("#veEntrada .ve-ent-b b", "e => e.map(x => x.textContent)")
        ok(bts[0] == "CONTINUAR", f"{nome}: ao reabrir aparece CONTINUAR ({bts})")
        pg.click("#veEntrada [data-ent=novo]"); pg.wait_for_timeout(700)
        P2 = pg.evaluate("(()=>{const p=__video.P();return {n:p.clips.length,pid:p.pid}})()")
        ok(P2["n"] == 0 and P2["pid"] != pid1, f"{nome}: NOVO PROJETO abre linha do tempo vazia ({P2})")
        nl = pg.eval_on_selector_all("#veLib [data-mid]", "e => e.length"); ok(nl == 0, f"{nome}: NOVO PROJETO abre com a biblioteca de mídia zerada ({nl})")
        pg.evaluate("window.__veEntrada('lista')"); pg.wait_for_selector("#veEntrada .ve-ent-p", timeout=5000)
        n = pg.eval_on_selector_all("#veEntrada .ve-ent-p", "e => e.length"); ok(n == 1, f"{nome}: PROJETOS lista o projeto guardado ({n})")
        est = pg.evaluate("(()=>{const j=document.querySelector('#veEntrada .ve-jan-c');return j.getBoundingClientRect().right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1})()")
        ok(est, f"{nome}: a lista cabe na tela")
        pg.click("#veEntrada .ve-ent-p .ve-ent-n"); pg.wait_for_function("__video.P().clips.length === 2", timeout=8000)
        ok(pg.evaluate("__video.P().pid") == pid1, f"{nome}: tocar no projeto abre ele de volta")
        nl = pg.eval_on_selector_all("#veLib [data-mid]", "e => e.length"); ok(nl == 2, f"{nome}: o projeto antigo volta com as 2 mídias dele ({nl})")
        pg.evaluate("window.__veEntrada('lista')"); pg.wait_for_selector("#veEntrada .ve-ent-p"); pg.click("#veEntrada [data-ent=apagar]"); pg.wait_for_timeout(700)
        n = pg.eval_on_selector_all("#veEntrada .ve-ent-p", "e => e.length"); ok(n == 0 and pg.evaluate("__video.P().clips.length") == 0, f"{nome}: excluir tira da lista e esvazia a linha do tempo ({n})")
        ok(not er, f"{nome}: sem erro de JS {er[:2]}"); ctx.close()
    b.close()
srv.shutdown()
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s): {falhas}"))
