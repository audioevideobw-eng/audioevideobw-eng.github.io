"""IMPORTAR POR REFERÊNCIA (01/12): no PC o vídeo fica onde está no HD — o editor guarda só o atalho (FileSystemFileHandle), sem copiar.
O seletor do sistema não abre no teste: usa-se um arquivo de verdade do navegador (OPFS) e window.__veRefTeste = 1.
Confere: o registro guardado tem atalho e NÃO tem cópia; a mídia abre e vai para a linha do tempo; reabrir a página traz o take de volta lendo do
arquivo; arquivo apagado do "HD" = aviso na biblioteca, o clipe NÃO some do projeto e exportar é barrado; foto pequena continua copiada."""
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "teste_video_fluidez.py")).read().split("with sync_playwright() as p:")[0].replace("PORTA = 8897", "PORTA = 8923"))
F = [0]
def ok(c, t):
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: F[0] += 1
IMPORTA = """async () => { const r = await navigator.storage.getDirectory(); const poe = async (n, url) => { const b = await (await fetch(url)).blob(); const h = await r.getFileHandle(n, {create:true}), w = await h.createWritable(); await w.write(b); await w.close(); return h; };
  const hv = await poe('take-azul.webm', '/__tmp/azul.webm'), hi = await poe('foto.png', '/__tmp/escura.png');
  await __veRef.importar([await hv.getFile(), await hi.getFile()], [hv, hi]); return true; }"""
REGS = """() => new Promise(k => { const r = indexedDB.open('bw_video'); r.onsuccess = () => { const q = r.result.transaction('midias').objectStore('midias').getAll(); q.onsuccess = () => { k(q.result.map(x => ({nome: x.nome, tipo: x.tipo, ref: !!x.ref, blob: !!x.blob, bytes: x.bytes||0}))); r.result.close(); }; }; })"""
def rota2(r):
    u = r.request.url
    if "/__tmp/" in u: return r.fulfill(path=TMP + "/" + u.split("/__tmp/")[1], content_type="video/webm" if u.endswith("webm") else "image/png")
    return rota(r)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg, alt in ((1280, 800),):
        ctx = b.new_context(viewport={"width": larg, "height": alt}, service_workers="block"); ctx.route("**/*", rota2)
        ctx.add_init_script("window.__veRefTeste = 1")
        pg = ctx.new_page(); er = []; pg.on("pageerror", lambda e: er.append(str(e)))
        pg.goto(BASE + "video.html"); pg.wait_for_function("window.__veProntoOk === true", timeout=15000)
        ok(pg.evaluate("__veRef.ok()"), "no PC com seletor de arquivos o modo por referência está ligado")
        pg.evaluate(IMPORTA); pg.wait_for_function("Object.keys(__video.MID).length >= 2", timeout=20000); pg.wait_for_timeout(500)
        rg = pg.evaluate(REGS); v = [x for x in rg if x["tipo"] == "video"]; i = [x for x in rg if x["tipo"] == "imagem"]
        ok(len(v) == 1 and v[0]["ref"] and not v[0]["blob"] and v[0]["bytes"] > 1000, f"vídeo guardado só como ATALHO, sem cópia ({v})")
        ok(len(i) == 1 and i[0]["blob"] and not i[0]["ref"], "foto pequena continua copiada")
        mid = pg.evaluate("Object.keys(__video.MID).find(k => __video.MID[k].tipo === 'video')")
        ok(pg.evaluate(f"!__video.MID['{mid}'].ruim && __video.MID['{mid}'].dur > 5 && __video.MID['{mid}'].ref === 1"), "o vídeo abriu (duração lida) e está marcado como referência")
        pg.click(f'#veLib [data-mid="{mid}"]'); pg.wait_for_function("__video.P().clips.length === 1", timeout=10000); pg.wait_for_timeout(900)
        pg.reload(); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(500)
        ok(pg.evaluate(f"!!__video.MID['{mid}'] && !__video.MID['{mid}'].falta && __video.MID['{mid}'].blob.size > 1000") and pg.evaluate("__video.P().clips.length") == 1, "reabrir: o take volta lendo do arquivo e o clipe continua")
        ok(pg.locator("#veRefBarra").count() == 0, "com acesso, nenhum aviso de liberar")
        pg.evaluate("__video.irPara(2)"); pg.wait_for_timeout(1200)
        px = pg.evaluate("(()=>{const c=document.querySelector('#veCv')||document.querySelector('canvas');const d=c.getContext('2d').getImageData(c.width>>1,c.height>>1,1,1).data;return [d[0],d[1],d[2]]})()")
        ok(px[2] > 150 and px[0] < 90, f"a prévia mostra o take azul lido do arquivo ({px})")
        pg.evaluate("navigator.storage.getDirectory().then(r => r.removeEntry('take-azul.webm'))"); pg.wait_for_timeout(300)
        pg.reload(); pg.wait_for_function("window.__veProntoOk === true", timeout=15000); pg.wait_for_timeout(500)
        ok(pg.evaluate(f"!!__video.MID['{mid}'] && __video.MID['{mid}'].falta === true") and pg.evaluate("__video.P().clips.length") == 1, "arquivo sumiu do HD: o clipe NÃO sai do projeto")
        ok(pg.locator("#veRefBarra").is_visible() and "NÃO ACHADO" in pg.inner_text("#veRefBarra"), "a biblioteca avisa o arquivo não achado")
        pg.evaluate("window.__av=[]; const o=window.BWAviso; window.BWAviso=function(t){window.__av.push(String(t)); return o.apply(this,arguments)}; Object.assign(window.BWAviso,o); window.BWAviso.erro=function(t){window.__av.push(String(t)); return o.erro.apply(o,arguments)}")
        pg.evaluate("__video.exportar && __video.exportar()"); pg.wait_for_timeout(300)
        ok(pg.evaluate("window.__av.some(t => /LIBERAR/.test(t))") or pg.locator(".ve-jan").count() == 0, "exportar é barrado enquanto falta o arquivo")
        ok(not er, "sem erro de JavaScript " + str(er[:2]))
        ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro")
        ctx.close()
    b.close()
print("\nFALHAS:", F[0]); sys.exit(1 if F[0] else 0)
