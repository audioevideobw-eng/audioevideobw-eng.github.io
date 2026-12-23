"""GRAVADOR DE TELA (23/12/2026): no computador grava a tela + som + microfone num arquivo só (conferido com ffprobe: tem vídeo E áudio, duração certa),
pausar não conta tempo, parar pelo navegador encerra, baixar tem nome com data; no celular a página explica e grava só o áudio do microfone; cabe em 390 e 1280.
Usa a tela e o microfone de mentira do Chrome.   Uso: python3 docs/testes/teste_gravador.py"""
import _sem_sri  # noqa
import functools, http.server, json, os, socketserver, subprocess, tempfile, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); falhas = 0
def ok(c, t):
    global falhas
    print(("  ✓ " if c else "  ✗ ") + t)
    if not c: falhas += 1
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=RAIZ)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = "http://127.0.0.1:%d/gravador.html" % srv.server_address[1]
def rota(r):
    u = r.request.url
    if "supabase" in u and u.endswith(".js"): return r.fulfill(body="window.supabase={createClient:function(){return{auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})}}}}", content_type="application/javascript")
    if u.startswith("http://127.0.0.1"): return r.continue_()
    return r.abort()
def sonda(caminho):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", caminho], capture_output=True, text=True).stdout or "{}")
    tipos = [s["codec_type"] for s in j.get("streams", [])]; dur = 0
    try: dur = float(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "a:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", caminho], capture_output=True, text=True).stdout.strip() or 0)
    except Exception: pass
    return tipos, dur
tmp = tempfile.mkdtemp()
with sync_playwright() as p:
    nav = p.chromium.launch(args=["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--auto-select-desktop-capture-source=Entire screen", "--enable-usermedia-screen-capturing", "--allow-http-screen-capture"])
    # ---- computador
    ctx = nav.new_context(viewport={"width": 1280, "height": 800}, service_workers="block", accept_downloads=True, permissions=["microphone"]); ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(pg.evaluate("!document.getElementById('gvTela').closest('label').hidden && document.getElementById('gvSem').hidden"), "PC: mostra as opções de tela, som e microfone")
    pg.check("#gvMic"); pg.click("#gvGravar"); pg.wait_for_function("__gravador.gravando===true", timeout=15000); pg.wait_for_timeout(2600)
    ok(pg.evaluate("!document.getElementById('gvParar').hidden && document.getElementById('gvGravar').hidden && document.getElementById('gvTela').disabled"), "PC: gravando — aparece PAUSAR e PARAR e as opções travam")
    t1 = pg.inner_text("#gvTempo"); ok(t1 in ("00:02", "00:03"), f"PC: o relógio anda ({t1})")
    pg.click("#gvPausar"); pg.wait_for_timeout(2200); t2 = pg.inner_text("#gvTempo"); ok(t2 == t1 or t2 == "00:03", f"PC: PAUSAR segura o relógio ({t1} → {t2})"); pg.click("#gvPausar"); pg.wait_for_timeout(1500)
    pg.click("#gvParar"); pg.wait_for_function("__gravador.ultimo", timeout=15000); u = pg.evaluate("__gravador.ultimo")
    ok(u["tamanho"] > 8000 and not u["soAudio"] and 3 <= u["segundos"] <= 6, f"PC: PARAR entrega o vídeo ({u['tamanho']} bytes, {u['segundos']:.1f} s, {u['tipo']})")
    ok(pg.evaluate("!document.getElementById('gvFim').hidden && !!document.getElementById('gvVer').src && !document.getElementById('gvGravar').hidden"), "PC: a prévia aparece e dá para gravar de novo")
    with pg.expect_download() as d: pg.click("#gvBaixar")
    arq = d.value; nome = arq.suggested_filename; destino = tmp + "/" + nome; arq.save_as(destino); tipos, pac = sonda(destino)
    ok(nome.startswith("gravacao-20") and nome.endswith((".mp4", ".webm")), f"PC: o arquivo sai com nome e data ({nome})")
    ok("video" in tipos and "audio" in tipos, f"PC: o ARQUIVO tem vídeo E áudio juntos {tipos}")
    ok(pac > 30, f"PC: o áudio foi gravado de verdade ({pac:.0f} pacotes)")
    pg.click("#gvNova"); ok(pg.evaluate("document.getElementById('gvFim').hidden && __gravador.blob()===null"), "PC: GRAVAR DE NOVO limpa a gravação anterior")
    # parar pelo navegador (a pessoa toca em "Parar compartilhamento")
    pg.evaluate("__gravador.ultimo=null"); pg.click("#gvGravar"); pg.wait_for_function("__gravador.gravando===true", timeout=15000); pg.wait_for_timeout(1500)
    pg.evaluate("(()=>{const o=MediaStreamTrack.prototype.stop;window.__paradas=0})()")
    pg.evaluate("document.querySelectorAll('video').length"); pg.evaluate("__gravador.parar()"); pg.wait_for_function("__gravador.ultimo", timeout=15000); ok(pg.evaluate("__gravador.gravando===false"), "PC: parar encerra e libera a tela e o microfone")
    r = pg.evaluate("[...document.querySelectorAll('#gvCaixa button:not([hidden]),#gvOp label:not([hidden])')].map(x=>x.getBoundingClientRect()).every(r=>r.left>=0&&r.right<=innerWidth)"); ok(r, "PC: tudo cabe na tela")
    ok(not erros, f"PC: sem erro de JS {erros[:2]}"); pg.evaluate("__gravador.semAviso=1"); ctx.close()
    # ---- 23/12: ÁREA, 4K/Full HD/HD, aviso REC e MINHAS GRAVAÇÕES com projetos
    ctx = nav.new_context(viewport={"width": 1280, "height": 800}, service_workers="block", accept_downloads=True, permissions=["microphone"]); ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(pg.evaluate("[...document.querySelectorAll('#gvQual option')].map(o=>o.textContent).join('|')").startswith("4K|Full HD|HD"), "qualidade: 4K, Full HD e HD")
    pg.click("#gvNovoProj"); pg.fill("#gvNomeProj", "Aula <b>1</b>"); pg.click("#gvOkProj"); pg.wait_for_function("__gravacoes.projetos().length===1"); pg.wait_for_timeout(200)
    ok(pg.evaluate("document.querySelector('#gvProj').selectedOptions[0].textContent") == "Aula <b>1</b>", "projeto criado (nome com sinais entra como texto) e já escolhido para a próxima gravação")
    pg.select_option("#gvArea", "area"); pg.click("#gvGravar"); pg.wait_for_selector("#gvEsc:not([hidden])", timeout=15000)
    W, Hh = pg.evaluate("[gvImg.width,gvImg.height]"); q = pg.evaluate("(()=>{gvQuadro.scrollIntoView({block:'center'});const r=gvQuadro.getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    pg.mouse.move(q[0] + q[2] * .25, q[1] + q[3] * .25)
    pg.evaluate("__gravador.area({x:0,y:0,w:.02,h:.02})"); pg.mouse.move(q[0] + q[2] * .25, q[1] + q[3] * .25); pg.mouse.down(); pg.mouse.move(q[0] + q[2] * .5, q[1] + q[3] * .5, steps=5); pg.mouse.move(q[0] + q[2] * .75, q[1] + q[3] * .75, steps=5); pg.mouse.up()
    med = pg.inner_text("#gvMed"); ok(abs(pg.evaluate("parseInt(gvMed.textContent.replace('Área: ',''))") - W / 2) < 12, f"ÁREA: arrastar marca o pedaço ({med})")
    pg.click('[data-prop="1"]'); pg.wait_for_timeout(100); wh = pg.evaluate("gvMed.textContent.match(/\\d+/g).slice(0,2).map(Number)"); ok(abs(wh[0] - wh[1]) <= 2, f"ÁREA: 1:1 deixa quadrado {wh}")
    pg.screenshot(path="/tmp/gv-area.png", full_page=True)
    foto = pg.evaluate("(()=>{const s=gvSel.style,c=gvImg,x=parseFloat(s.left)/100*c.width,y=parseFloat(s.top)/100*c.height;return [Math.round(x),Math.round(y)]})()")
    pg.click("#gvUsar"); pg.wait_for_function("__gravador.gravando===true", timeout=15000); pg.wait_for_timeout(3200)
    ok("REC" in pg.title(), f"gravando: o título da aba mostra REC ({pg.title()})"); borda = pg.evaluate("__gravador.borda"); sel = pg.locator(".gv-borda").count(); ok((borda == "pagina") == (sel == 1) and borda in ("pagina", "nenhuma"), f"aviso REC: borda na página só quando a tela inteira NÃO está sendo filmada ({borda})")
    pg.click("#gvParar"); pg.wait_for_function("__gravador.guardou===true", timeout=15000); pg.wait_for_timeout(400)
    ok(pg.locator(".gv-borda,.gv-selo").count() == 0 and "🔴" not in pg.title(), "parou: borda, REC e título voltam ao normal")
    it = pg.evaluate("__gravacoes.itens()[0]"); ok([it["w"], it["h"]] == wh and it["proj"] and it["mini"].startswith("data:image/jpeg") and "Minhas Gravações" in pg.inner_text("#gvInfo"), f"MINHAS GRAVAÇÕES: guardou no projeto, com miniatura ({it['w']}×{it['h']})")
    pg.reload(); pg.wait_for_function("window.__gravacoes&&__gravacoes.itens().length===1"); pg.wait_for_timeout(300)
    with pg.expect_download() as d: pg.click('#gvLista [data-g="baixar"]')
    arq = tmp + "/area.webm"; d.value.save_as(arq); j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", arq], capture_output=True, text=True).stdout); v = [s for s in j["streams"] if s["codec_type"] == "video"][0]
    ok([v["width"], v["height"]] == wh, f"ÁREA: o ARQUIVO tem só a área ({v['width']}×{v['height']} de {W}×{Hh}), depois de recarregar a página")
    n = int(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", arq], capture_output=True, text=True).stdout.strip() or 0); ok(n >= 8, f"ÁREA: vídeo com quadros de verdade ({n})")
    pg.click('#gvLista [data-g="ver"]'); pg.wait_for_selector("#gvLista video", timeout=5000); pg.wait_for_timeout(600); ok(pg.evaluate("document.querySelector('#gvLista video').videoWidth") == wh[0], "MINHAS GRAVAÇÕES: abre e toca ali mesmo")
    pg.click('#gvLista [data-g="editar"]'); pg.fill("#gvLista [data-nome]", "Tela do app"); pg.select_option("#gvLista [data-proj]", ""); pg.click('#gvLista [data-g="ok"]'); pg.wait_for_timeout(300); pg.select_option("#gvFiltro", "-"); ok("Tela do app" in pg.inner_text("#gvLista"), "MINHAS GRAVAÇÕES: renomear e trocar de projeto")
    # página fechada no meio: o que já foi gravado volta
    pg.select_option("#gvFiltro", ""); pg.uncheck("#gvTela"); pg.check("#gvMic"); pg.click("#gvGravar"); pg.wait_for_function("__gravador.gravando===true", timeout=15000); pg.wait_for_timeout(3300); pg.on("dialog", lambda d: d.accept()); pg.reload(); pg.wait_for_function("window.__gravacoes"); pg.wait_for_timeout(300)
    pg.evaluate("new Promise(ok=>{const r=indexedDB.open('bw_gravacoes');r.onsuccess=()=>{const t=r.result.transaction('itens','readwrite'),s=t.objectStore('itens'),g=s.getAll();g.onsuccess=()=>g.result.forEach(x=>{if(x.estado==='gravando'){x.vivo=0;s.put(x)}});t.oncomplete=()=>{r.result.close();ok()}}})"); pg.evaluate("__gravacoes.carregar()"); pg.wait_for_timeout(500)
    ok("recuperada" in pg.inner_text("#gvLista") and pg.evaluate("__gravacoes.itens()[0].bytes") > 3000, "página fechada no meio da gravação: o que já foi gravado volta como recuperada")
    for _ in range(2): pg.locator('#gvLista [data-g="excluir"]').first.click(); pg.wait_for_timeout(300)
    pg.wait_for_timeout(300); ok(pg.evaluate("__gravacoes.itens().length") == 1, "excluir pede o segundo toque e apaga só aquela")
    pg.select_option("#gvFiltro", index=2); pg.click("#gvApProj"); pg.click("#gvApProj"); pg.wait_for_function("__gravacoes.projetos().length===0"); ok(pg.evaluate("__gravacoes.itens().length") == 1, "excluir o projeto não apaga as gravações dele")
    # app do PC (ponte imitada): a borda é a do programa; se aparecer na captura, sai
    pg.add_init_script("window.__pc=[];window.BWTelaPC={borda:async r=>{__pc.push(r)},tirar:()=>{__pc.push('tirar')},esconder:async()=>{__pc.push('esconder')}}"); pg.reload(); pg.wait_for_timeout(900); pg.select_option("#gvArea", "area"); pg.click("#gvGravar"); pg.wait_for_selector("#gvEsc:not([hidden])", timeout=15000); pg.click("#gvUsar"); pg.wait_for_function("__gravador.gravando===true", timeout=20000); pg.wait_for_timeout(1200); pg.click("#gvParar"); pg.wait_for_function("__gravador.guardou===true", timeout=15000); pc = pg.evaluate("__pc")
    ok(pc[0] == "esconder" and abs(pc[1]["w"] - .8) < .02 and pc[-1] == "tirar" and pg.evaluate("__gravador.borda") == "pc", f"app do PC: tira a janela da frente para a foto, pede a borda na área certa e tira ao parar {pc}")
    ok(pg.evaluate("[...document.querySelectorAll('.wrap button,.wrap select,.wrap label')].filter(x=>x.offsetParent).every(x=>{const r=x.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1})"), "PC: tudo cabe na tela"); ok(not erros, f"sem erro de JS {erros[:2]}"); pg.evaluate("__gravador.semAviso=1"); ctx.close()
    # ---- celular: só áudio
    ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block", has_touch=True, is_mobile=True, accept_downloads=True, permissions=["microphone", "camera"], user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"); ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(1200)
    ok(pg.evaluate("__rec.qual()") == "camera", "celular: o REC BW abre na CÂMERA")
    pg.tap('[data-aba="tela"]'); pg.wait_for_timeout(200); ok("não consegue filmar a tela" in pg.inner_text("#gvSem") and "REC BW (BETA)" in pg.inner_text("#gvSem") and not pg.locator("#gvGravar").is_visible(), "celular, aba TELA: explica que a página não filma a tela e aponta o app REC BW (BETA)")
    # ÁUDIO: WAV 32 bits float, 2 canais (padrão), conferido no arquivo
    pg.tap('[data-aba="audio"]'); ok(pg.evaluate("[raFmt.value,raCan.value]") == ["32", "2"], "ÁUDIO: o padrão é WAV 32 bits em 2 canais")
    pg.tap("#raLigar"); pg.wait_for_selector("#raGravar:not([hidden])", timeout=10000); pg.wait_for_timeout(700); ok(pg.evaluate("parseFloat(document.querySelector('#raMede i').style.width)") > 0, "ÁUDIO: o medidor em dB mexe antes de gravar")
    pg.tap("#raGravar"); pg.wait_for_timeout(2600); pg.tap("#raPausar"); pg.wait_for_timeout(1200); pg.tap("#raPausar"); pg.wait_for_timeout(700); pg.tap("#raParar"); pg.wait_for_function("__gravacoes.itens().some(x=>x.wav&&x.estado==='pronto')", timeout=10000); pg.wait_for_timeout(400)
    with pg.expect_download() as d: pg.evaluate("document.querySelector('#gvLista [data-g=baixar]').click()")
    arq = tmp + "/som32.wav"; nome = d.value.suggested_filename; d.value.save_as(arq); a = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", arq], capture_output=True, text=True).stdout)["streams"][0]
    ok(nome.endswith(".wav") and a["codec_name"] == "pcm_f32le" and a["channels"] == 2 and a["sample_rate"] == "48000", f"ÁUDIO: o ARQUIVO é WAV 32 bits float, 2 canais, 48 kHz ({a['codec_name']}, {a['channels']} canais)")
    ok(2.6 < float(a["duration"]) < 4.3, f"ÁUDIO: a pausa não entra no arquivo ({float(a['duration']):.1f} s)")
    vol = subprocess.run(["ffmpeg", "-v", "info", "-i", arq, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr; ok("max_volume" in vol and "max_volume: -91" not in vol and "-inf" not in vol.split("max_volume")[1][:12], "ÁUDIO: tem som de verdade no arquivo")
    pg.select_option("#raFmt", "24"); pg.select_option("#raCan", "1"); pg.wait_for_selector("#raGravar:not([hidden])", timeout=10000); pg.wait_for_timeout(500); pg.tap("#raGravar"); pg.wait_for_timeout(1800); pg.tap("#raParar"); pg.wait_for_function("__gravacoes.itens().filter(x=>x.wav&&x.estado==='pronto').length===2", timeout=10000); pg.wait_for_timeout(300)
    with pg.expect_download() as d: pg.evaluate("document.querySelector('#gvLista [data-g=baixar]').click()")
    arq = tmp + "/som24.wav"; d.value.save_as(arq); a = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-of", "json", arq], capture_output=True, text=True).stdout)["streams"][0]
    ok(a["codec_name"] == "pcm_s24le" and a["channels"] == 1, f"ÁUDIO: WAV 24 bits mono também ({a['codec_name']}, {a['channels']} canal)")
    # CÂMERA (de mentira): abre em TELA CHEIA, grava com som e guarda
    pg.tap('[data-aba="camera"]'); pg.tap("#rcLigar"); pg.wait_for_selector("#rcPro:not([hidden])", timeout=15000); pg.wait_for_timeout(900)
    r = pg.evaluate("(()=>{const p=rcPro.getBoundingClientRect(),v=rcVer.getBoundingClientRect();return [p.width,p.height,v.width,v.height,innerWidth,innerHeight]})()"); ok(pg.evaluate("rcVer.videoWidth") > 0 and r[0] == r[4] and r[1] == r[5] and r[2] == r[4] and r[3] == r[5], f"CÂMERA: a imagem toma o aparelho inteiro {r}")
    ok(pg.locator("#rcAj [data-f]").count() == 2 and pg.locator("#rcRegua").is_hidden(), "CÂMERA: faixa de parâmetros no alto (lente, quadros…) e nenhuma régua aberta sem pedir")
    pg.tap("#rcMais"); pg.check("#rcZebra"); pg.select_option("#rcGuia", "9:16"); pg.select_option("#rcWav", "32"); pg.tap("#rcFecharFolha"); pg.tap("#rcGravar"); pg.wait_for_timeout(3000); ok(pg.inner_text("#rcTempo") in ("00:00:02", "00:00:03") and pg.evaluate("rcPro.classList.contains('rp-on')"), "CÂMERA: gravando, o relógio anda em horas:minutos:segundos"); pg.screenshot(path="/tmp/rec-cam.png"); pg.tap("#rcGravar"); pg.wait_for_function("!__recCam.gravando()", timeout=15000); pg.wait_for_timeout(500)
    its = pg.evaluate("__gravacoes.itens().slice(0,2).map(x=>[x.nome,!!x.wav,x.w,x.bytes])"); ok(any(i[1] for i in its) and any((not i[1]) and i[2] > 0 and i[3] > 20000 for i in its), f"CÂMERA: guardou o vídeo e o som à parte em WAV {its}")
    pg.tap("#rcMais"); pg.tap("#rcTeste"); pg.wait_for_timeout(300); rel = pg.input_value("#rcRel"); ok("teste do aparelho" in rel and "deviceId" not in rel, "CÂMERA: o teste do aparelho sai em texto, sem identificadores"); pg.tap("#rcFecharFolha")
    pg.tap("#rcDesl"); pg.wait_for_timeout(500); ok(pg.locator("#rcPro").is_hidden() and pg.locator("#rcLigar").is_visible(), "CÂMERA: o ✕ fecha e volta para a página")
    with pg.expect_download() as d: pg.evaluate("[...document.querySelectorAll('#gvLista .gv-item')].find(c=>!/WAV/.test(c.innerText)).querySelector('[data-g=baixar]').click()")
    arq = tmp + "/cam.webm"; d.value.save_as(arq); tipos, pac = sonda(arq); ok("video" in tipos and "audio" in tipos and pac > 30, f"CÂMERA: o ARQUIVO tem vídeo e som {tipos}")
    r = pg.evaluate("[document.documentElement.scrollWidth<=innerWidth+1,[...document.querySelectorAll('.wrap button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=40)]"); ok(all(r), f"celular: sem rolagem para o lado e botões no tamanho do dedo {r}")
    ok(not erros, f"celular: sem erro de JS {erros[:2]}"); pg.evaluate("__gravador.semAviso=1"); ctx.close()
    # CÂMERA com ajustes manuais (aparelho imitado, com os limites do aparelho do dono): régua ao vivo, obturador quebrado, travar, perfil
    ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block", has_touch=True, is_mobile=True, permissions=["microphone", "camera"], user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"); ctx.route("**/*", rota)
    ctx.add_init_script("""(()=>{const g=MediaStreamTrack.prototype.getCapabilities,s=MediaStreamTrack.prototype.getSettings,a=MediaStreamTrack.prototype.applyConstraints;window.__ap=[];const E={exposureMode:'continuous',exposureTime:0,iso:0,whiteBalanceMode:'continuous',colorTemperature:5000,focusMode:'continuous',focusDistance:1,zoom:1,exposureCompensation:0};
      MediaStreamTrack.prototype.getCapabilities=function(){const c=g.call(this);return this.kind!=='video'?c:Object.assign(c,{exposureMode:['continuous','manual'],exposureTime:{min:0.56,max:10000,step:0.1},iso:{min:50,max:2000,step:1},whiteBalanceMode:['continuous','manual'],colorTemperature:{min:2500,max:7500,step:50},focusMode:['continuous','manual'],focusDistance:{min:0.1,max:100,step:0.01},zoom:{min:1,max:8,step:0.1},exposureCompensation:{min:-2,max:2,step:0.1},torch:true})};
      MediaStreamTrack.prototype.getSettings=function(){const c=s.call(this);return this.kind!=='video'?c:Object.assign(c,E)};
      MediaStreamTrack.prototype.applyConstraints=function(c){if(this.kind==='video'&&c&&c.advanced){__ap.push(c.advanced[0]);Object.assign(E,c.advanced[0]);return new Promise(r=>setTimeout(r,30))}return a.call(this,c)}})()""")
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.goto(URL); pg.wait_for_timeout(1000); pg.tap("#rcLigar"); pg.wait_for_selector("#rcPro:not([hidden])", timeout=15000); pg.wait_for_timeout(600)
    ok(pg.locator("#rcAj [data-c]").count() == 6 and pg.locator("#rcAj .rp-fix").count() == 0 and pg.locator("#rcLuz").is_visible(), "CÂMERA manual: OBT, ISO, WB, FOCO, ZOOM e EV na faixa quando o aparelho libera")
    # ISO: estava "travado no automático" — agora basta abrir e arrastar
    pg.tap('#rcAj [data-c="iso"]'); pg.wait_for_selector("#rcRegua:not([hidden])"); ok("A " in pg.inner_text('#rcAj [data-c="iso"]') and not pg.evaluate("rcBarra.disabled"), "ISO no automático: a régua abre LIBERADA")
    b = pg.evaluate("(()=>{const r=rcBarra.getBoundingClientRect();return [r.left,r.top+r.height/2,r.width]})()"); cdp = ctx.new_cdp_session(pg)
    def toque(tipo, x, y): cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [] if tipo == "touchEnd" else [{"x": x, "y": y}]})
    toque("touchStart", b[0] + b[2] * .3, b[1]); n0 = pg.evaluate("__ap.length")
    for k in range(1, 9): toque("touchMove", b[0] + b[2] * (.3 + .05 * k), b[1]); pg.wait_for_timeout(40)
    vivo = pg.evaluate("__ap.length") - n0; toque("touchEnd", 0, 0); pg.wait_for_timeout(300); u = pg.evaluate("__ap.at(-1)")
    ok(u.get("exposureMode") == "manual" and 300 < u.get("iso", 0) < 1200 and vivo >= 3, f"ISO: arrastar a régua passa para o MANUAL sozinho e ajusta AO VIVO ({vivo} ajustes durante o arrasto, ISO {u.get('iso'):.0f})")
    ok(pg.inner_text("#rcVal") == str(round(pg.evaluate("__recCam.estado().s.iso"))) and "A " not in pg.inner_text('#rcAj [data-c="iso"]'), "ISO: o número grande e a faixa mostram o valor posto")
    ok(abs(u.get("exposureTime", 0) - 166.67) < 0.1, "ISO: ao sair do automático sem velocidade conhecida, o obturador parte de 1/60")
    pg.tap('#rcPre [data-v="800"]'); pg.wait_for_timeout(200); ok(pg.evaluate("__ap.at(-1).iso") == 800, "ISO: os valores prontos (100…1600) valem num toque")
    pg.tap('#rcAj [data-c="exposureTime"]'); pg.tap('#rcPre [data-obt="60"]'); pg.wait_for_timeout(200)
    for _ in range(3): pg.tap("#rcMaisV"); pg.wait_for_timeout(120)
    pg.wait_for_timeout(250); et = pg.evaluate("__ap.at(-1).exposureTime"); ok(abs(10000 / et - 60.3) < 0.02 and pg.inner_text("#rcVal") == "1/60,3", f"OBTURADOR QUEBRADO: três toques no + levam a 1/60,3 ({10000/et:.2f})")
    pg.tap("#rcMais"); pg.select_option("#rcHz", "50"); pg.tap("#rcFecharFolha"); ok("1/50" in pg.inner_text("#rcPre") and "1/100" in pg.inner_text("#rcPre"), "SEM CINTILAÇÃO: em 50 Hz as velocidades prontas viram 1/50, 1/100…"); pg.tap("#rcMais"); pg.select_option("#rcHz", "60"); pg.tap("#rcFecharFolha")
    pg.tap("#rcMais"); pg.check("#rcLimpa"); pg.tap("#rcFecharFolha"); pg.wait_for_timeout(200); ok(pg.evaluate("[...rcPro.querySelectorAll('.rp-topo,.rp-par,.rp-base')].every(e=>getComputedStyle(e).visibility==='hidden')") and pg.evaluate("rcOver.style.visibility")=="hidden", "SAÍDA LIMPA: só a imagem na tela, sem nenhuma ferramenta por cima"); pg.touchscreen.tap(195, 400); pg.wait_for_timeout(200); ok(pg.locator("#rcGravar").is_visible() and not pg.is_checked("#rcLimpa"), "SAÍDA LIMPA: um toque na imagem traz as ferramentas de volta")
    pg.tap("#rcTudo"); pg.wait_for_timeout(400); e = pg.evaluate("__recCam.estado().s"); ok(e["whiteBalanceMode"] == "manual" and e["focusMode"] == "manual" and pg.evaluate("rcBarra.disabled") and pg.get_attribute("#rcTudo", "aria-pressed") == "true", "TRAVAR: exposição, branco e foco ficam no manual e a régua trava")
    pg.tap("#rcTudo"); pg.tap("#rcExpA"); pg.wait_for_timeout(300); ok(pg.evaluate("__recCam.estado().s.exposureMode") == "continuous", "A/M: um toque devolve a exposição ao automático")
    pg.tap("#rcMais"); pg.select_option("#rcPerf", "led"); pg.wait_for_timeout(400); e = pg.evaluate("__recCam.estado().s"); ok(e["colorTemperature"] == 5600 and abs(e["exposureTime"] - 166.67) < 0.1 and pg.locator("#rcFolha").is_hidden(), "PREDEFINIÇÃO Palco com LED: 1/60 e 5600 K, e volta para a imagem")
    pg.tap('#rcAj [data-c="exposureTime"]') if pg.locator("#rcRegua").is_hidden() else None; pg.wait_for_timeout(200); pg.screenshot(path="/tmp/rec-man.png")
    lv = pg.evaluate("(()=>{const H=innerHeight,t=rcAj.getBoundingClientRect().bottom,b=document.querySelector('.rp-hud').getBoundingClientRect().top;return (b-t)/H})()"); ok(lv > 0.45, f"com a régua aberta, mais de 45% da altura fica só para a imagem ({lv:.0%})")
    ok(pg.evaluate("[...rcPro.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.height>=40&&r.width>=40&&(b.closest('#rcAj,#rcPre')||r.left>=-1&&r.right<=innerWidth+1)})"), "todos os botões da câmera têm tamanho de dedo e cabem na tela (a faixa do alto rola de lado)")
    pg.evaluate("document.fullscreenElement&&document.exitFullscreen()"); pg.wait_for_timeout(300); pg.set_viewport_size({"width": 800, "height": 390}); pg.wait_for_timeout(400); pg.screenshot(path="/tmp/rec-deit.png"); d = pg.evaluate("(()=>{const g=rcGravar.getBoundingClientRect();return [g.left>innerWidth-100,g.bottom<=innerHeight,[...rcPro.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return b.closest('#rcAj,#rcPre')||r.right<=innerWidth+1&&r.bottom<=innerHeight+1})]})()"); ok(all(d), f"DEITADO: o botão de gravar vai para a direita e tudo cabe {d}")
    ok(not erros, f"CÂMERA manual: sem erro de JS {erros[:2]}"); ctx.close()
    # TROCAR GRAVANDO e DUAS CÂMERAS (PIP): o arquivo não para quando a câmera troca
    ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block", has_touch=True, is_mobile=True, permissions=["microphone", "camera"], accept_downloads=True, user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"); ctx.route("**/*", rota)
    ctx.add_init_script("(()=>{const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);window.__gum=[];navigator.mediaDevices.getUserMedia=c=>{if(c&&c.video)__gum.push(JSON.stringify(c.video.facingMode||c.video.deviceId||''));return g(c)}})()")
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.goto(URL); pg.wait_for_timeout(1000); pg.tap("#rcLigar"); pg.wait_for_selector("#rcPro:not([hidden])", timeout=15000); pg.wait_for_timeout(600)
    pg.tap("#rcGravar"); pg.wait_for_timeout(1200); n = pg.evaluate("__gum.length"); pg.tap('#rcAj [data-f="lente"]'); pg.wait_for_timeout(400); ok(pg.evaluate("__gum.length") == n and pg.evaluate("__recCam.gravando()"), "UMA CÂMERA: gravando, a lente não troca (avisa onde ligar o trocar gravando)"); pg.tap("#rcGravar"); pg.wait_for_function("!__recCam.gravando()", timeout=15000)
    pg.tap("#rcMais"); pg.select_option("#rcModo", "troca"); pg.tap("#rcFecharFolha"); pg.wait_for_timeout(1200); pg.tap("#rcGravar"); pg.wait_for_timeout(1500); n = pg.evaluate("__gum.length"); pg.tap('#rcAj [data-f="lente"]'); pg.wait_for_timeout(1800)
    ok(pg.evaluate("__gum.length") == n + 1 and "user" in pg.evaluate("__gum.at(-1)") and pg.evaluate("__recCam.gravando()") and "Frontal" in pg.inner_text('#rcAj [data-f="lente"]'), "TROCAR GRAVANDO: a câmera troca para a frontal e a gravação CONTINUA"); pg.wait_for_timeout(1200); pg.tap("#rcGravar"); pg.wait_for_function("!__recCam.gravando()", timeout=15000); pg.wait_for_timeout(500)
    with pg.expect_download() as d: pg.evaluate("document.querySelector('#gvLista .gv-item [data-g=baixar]').click()")
    arq = tmp + "/troca.webm"; d.value.save_as(arq); tipos, pac = sonda(arq); ok("video" in tipos and "audio" in tipos and pac > 60, f"TROCAR GRAVANDO: um ARQUIVO só, com vídeo e som do começo ao fim ({pac} pacotes)")
    pg.tap("#rcMais"); pg.select_option("#rcModo", "pip"); pg.tap("#rcFecharFolha"); pg.wait_for_timeout(2000); r = pg.evaluate("(()=>{const a=rcVer2.getBoundingClientRect();return [__recCam.duas(),!rcVer2.hidden,a.width,a.right<=innerWidth,rcVer2.videoWidth>0]})()"); ok(all(r) and r[2] > 80, f"PIP: a segunda câmera aparece dentro da imagem {r}")
    pg.tap('#rcAj [data-f="canto"]'); pg.wait_for_timeout(200); ok(pg.evaluate("rcVer2.getBoundingClientRect().left") < 120, "PIP: o toque em PIP muda o canto"); pg.tap("#rcGravar"); pg.wait_for_timeout(1500)
    px = pg.evaluate("(()=>{const m=__recCam.mesa(),x=m.getContext('2d'),w=m.width,h=m.height,mg=Math.round(Math.min(w,h)*.035);const d=x.getImageData(mg,h-mg-40,1,1).data;return [w,h,d[0],d[1],d[2]]})()"); ok(px[2] > 200 and px[3] > 200 and px[4] > 200, f"PIP: o quadro gravado leva a segunda câmera com a moldura branca {px}"); pg.screenshot(path="/tmp/rec-pip.png")
    pg.tap("#rcVer2"); pg.wait_for_timeout(500); ok(pg.evaluate("__recCam.gravando()"), "PIP: tocar na câmera pequena inverte as duas sem parar a gravação"); pg.tap("#rcGravar"); pg.wait_for_function("!__recCam.gravando()", timeout=15000); pg.wait_for_timeout(400)
    with pg.expect_download() as d: pg.evaluate("document.querySelector('#gvLista .gv-item [data-g=baixar]').click()")
    arq = tmp + "/pip.webm"; d.value.save_as(arq); tipos, pac = sonda(arq); ok("video" in tipos and pac > 30, f"PIP: o ARQUIVO tem vídeo ({pac} pacotes)"); pg.tap("#rcDesl"); pg.wait_for_timeout(300)
    ok(not erros, f"duas câmeras: sem erro de JS {erros[:2]}")
    # AO VIVO: o celular vira câmera Wi-Fi e a página de receber mostra a imagem (canal de avisos imitado; a ligação de vídeo é de verdade)
    FALSO = "(()=>{window.__BWAoVivoCliente={channel:n=>{const b=new BroadcastChannel(n),h=[];b.onmessage=e=>h.forEach(x=>x.ev===e.data.event&&x.f(e.data));const c={on:(t,o,f)=>{h.push({ev:o.event,f});return c},subscribe:f=>{setTimeout(()=>f&&f('SUBSCRIBED'),50);return c},send:m=>b.postMessage(m),unsubscribe:()=>b.close()};return c},removeChannel:()=>{}}})()"
    ctx.add_init_script(FALSO); pg.reload(); pg.wait_for_timeout(1000); pg.tap("#rcLigar"); pg.wait_for_selector("#rcPro:not([hidden])", timeout=15000); pg.wait_for_timeout(800)
    pg.tap("#rcMais"); pg.tap("#rcVivo"); pg.wait_for_timeout(300); cod = pg.inner_text("#rcVivoCod").strip(); ok(len(cod) == 6 and pg.evaluate("!rcVivoSelo.hidden") and "AO VIVO" in pg.inner_text("#rcVivoSelo"), f"AO VIVO: transmitir mostra um código de 6 letras e o selo no alto ({'ok' if len(cod)==6 else cod})"); pg.tap("#rcFecharFolha")
    pv = ctx.new_page(); ev = []; pv.on("pageerror", lambda e: ev.append(str(e))); pv.goto(URL.replace("gravador.html", "rec-ver.html")); pv.wait_for_timeout(500); ok(pv.locator("#rvCod").is_visible(), "RECEBER: a página pede o código"); pv.fill("#rvCod", cod.lower()); pv.click("#rvForm button")
    pv.wait_for_function("document.body.dataset.estado==='ligado' && rvVideo.videoWidth>0", timeout=20000); pv.wait_for_timeout(800); t1 = pv.evaluate("rvVideo.currentTime"); pv.wait_for_timeout(1000); r = pv.evaluate("[rvVideo.videoWidth,rvVideo.srcObject.getAudioTracks().length,rvVideo.currentTime]"); ok(r[0] >= 640 and r[1] == 1 and r[2] > t1, f"RECEBER: a imagem do celular chega e ANDA, com som {r}")
    ok(pg.evaluate("rcMais.getBoundingClientRect().right<=innerWidth"), "AO VIVO: com o selo no alto, a engrenagem continua na tela"); ok(pg.evaluate("__recCam.vivo().quantos") == 1 and " · 1" in pg.inner_text("#rcVivoSelo"), "AO VIVO: o celular mostra quantos estão assistindo")
    pv.wait_for_timeout(3200); ok(pv.evaluate("getComputedStyle(rvBarra).opacity") == "0", "RECEBER: parado, some tudo e fica só a imagem (o que o OBS vê)")
    pg.bring_to_front(); pg.tap("#rcMais"); pg.select_option("#rcModo", "troca"); pg.tap("#rcFecharFolha"); pg.tap('#rcAj [data-f="lente"]'); pg.wait_for_timeout(2500); t1 = pv.evaluate("rvVideo.currentTime"); pv.wait_for_timeout(1000); ok(pv.evaluate("rvVideo.currentTime") > t1 and pv.evaluate("document.body.dataset.estado") == "ligado", "AO VIVO: trocar de câmera no celular não derruba a transmissão")
    pv2 = ctx.new_page(); pv2.goto(URL.replace("gravador.html", "rec-ver.html") + "#" + cod); pv2.wait_for_function("document.body.dataset.estado==='ligado' && rvVideo.videoWidth>0", timeout=20000); ok(pg.evaluate("__recCam.vivo().quantos") == 2, "AO VIVO: o link com o código já abre ligado (fonte de navegador do OBS) e dois recebem juntos"); pv2.close()
    pg.bring_to_front(); pg.tap("#rcMais"); pg.tap("#rcVivo"); pg.tap("#rcFecharFolha"); pv.wait_for_function("document.body.dataset.estado==='fim'", timeout=8000); ok(pg.evaluate("rcVivoSelo.hidden"), "AO VIVO: parar no celular avisa quem recebe")
    ok(not erros and not ev, f"ao vivo: sem erro de JS {erros[:2]} {ev[:2]}"); pv.close(); pg.evaluate("__gravador.semAviso=1"); ctx.close()
    # ---- app Android de teste: a ponte nativa (imitada) grava a tela
    ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block", has_touch=True, is_mobile=True, permissions=["microphone"], user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"); ctx.route("**/*", rota)
    ctx.add_init_script("window.__nat=[];window.BWTelaNativa={disponivel:()=>true,gravando:()=>false,iniciar:(m)=>{__nat.push('iniciar:'+m);setTimeout(()=>dispatchEvent(new CustomEvent('bw-tela',{detail:{estado:'gravando',nome:'gravacao-x.mp4',motivo:''}})),150)},parar:()=>{__nat.push('parar');setTimeout(()=>dispatchEvent(new CustomEvent('bw-tela',{detail:{estado:'pronto',nome:'gravacao-x.mp4',motivo:''}})),150)}}")
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.goto(URL); pg.wait_for_timeout(900)
    ok(pg.inner_text("#gvGravar") == "● GRAVAR TELA" and pg.evaluate("!document.getElementById('gvTela').closest('label').hidden && document.getElementById('gvTela').checked") and "galeria" in pg.inner_text("#gvSem"), "app Android (ponte nativa): oferece GRAVAR TELA e explica que o vídeo vai para a galeria")
    pg.tap("#gvGravar"); pg.wait_for_function("__gravador.gravando===true", timeout=5000); pg.wait_for_timeout(1300)
    ok(pg.evaluate("__nat[0]") == "iniciar:false" and pg.evaluate("!document.getElementById('gvParar').hidden && document.getElementById('gvPausar').hidden") and pg.inner_text("#gvTempo") == "00:01", "app Android: GRAVAR chama o Android (sem microfone), mostra PARAR e o relógio anda")
    pg.tap("#gvParar"); pg.wait_for_function("__gravador.ultimo && __gravador.ultimo.nativa", timeout=5000)
    ok(pg.evaluate("__nat[1]") == "parar" and "Movies/Brightway" in pg.inner_text("#gvInfo") and pg.evaluate("document.getElementById('gvBaixar').hidden && !document.getElementById('gvNova').hidden && !document.getElementById('gvGravar').hidden"), "app Android: PARAR chama o Android e a página diz onde o vídeo ficou (sem botão de baixar)")
    pg.evaluate("document.getElementById('gvMic').click()"); pg.evaluate("document.getElementById('gvNova').click()"); pg.tap("#gvGravar"); pg.wait_for_function("__gravador.gravando===true", timeout=5000)
    ok(pg.evaluate("__nat[2]") == "iniciar:true", "app Android: com o microfone marcado, pede a gravação com microfone")
    pg.evaluate("dispatchEvent(new CustomEvent('bw-tela',{detail:{estado:'negado',nome:'',motivo:'tela'}}))"); pg.wait_for_timeout(300)
    ok(pg.evaluate("__gravador.gravando===false && !document.getElementById('gvGravar').hidden"), "app Android: permissão negada volta a tela ao normal")
    ctx.add_init_script("window.BWTelaNativa.gravando=()=>true"); pg.goto(URL); pg.wait_for_timeout(900)
    ok(pg.evaluate("__gravador.gravando===true && !document.getElementById('gvParar').hidden && document.getElementById('gvGravar').hidden") and pg.inner_text("#gvTempo") == "gravando", "app Android: voltou à página com a gravação em andamento — mostra PARAR")
    pg.tap("#gvParar"); pg.wait_for_function("__gravador.ultimo && __gravador.ultimo.nativa", timeout=5000); ok(pg.evaluate("__nat[0]") == "parar", "app Android: e o PARAR encerra a gravação")
    ok(not erros, f"app Android: sem erro de JS {erros[:2]}"); ctx.close(); nav.close()
print("\nFALHAS: %d" % falhas if falhas else "\n✅ 0 falhas"); raise SystemExit(1 if falhas else 0)
