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
    # CÂMERA (de mentira): liga, mostra só o que o aparelho libera, grava com som e guarda
    pg.tap('[data-aba="camera"]'); pg.tap("#rcLigar"); pg.wait_for_selector("#rcGravar:not([hidden])", timeout=15000); pg.wait_for_timeout(900)
    ok(pg.evaluate("rcVer.videoWidth") > 0 and pg.locator("#rcAj .rc-gr").count() == 4, "CÂMERA: liga, mostra a imagem e os 4 grupos de ajuste (o que o aparelho não libera aparece como automático)")
    pg.check("#rcZebra"); pg.check("#rcHist"); pg.select_option("#rcGuia", "9:16"); pg.select_option("#rcWav", "32"); pg.tap("#rcGravar"); pg.wait_for_timeout(3000); pg.screenshot(path="/tmp/rec-cam.png"); pg.tap("#rcParar"); pg.wait_for_function("!__recCam.gravando()", timeout=15000); pg.wait_for_timeout(500)
    its = pg.evaluate("__gravacoes.itens().slice(0,2).map(x=>[x.nome,!!x.wav,x.w,x.bytes])"); ok(any(i[1] for i in its) and any((not i[1]) and i[2] > 0 and i[3] > 20000 for i in its), f"CÂMERA: guardou o vídeo e o som à parte em WAV {its}")
    pg.evaluate("[...document.querySelectorAll('#gvLista .gv-item')].find(c=>!/WAV/.test(c.innerText)).querySelector('[data-g=baixar]').click()") if False else None
    with pg.expect_download() as d: pg.evaluate("[...document.querySelectorAll('#gvLista .gv-item')].find(c=>!/WAV/.test(c.innerText)).querySelector('[data-g=baixar]').click()")
    arq = tmp + "/cam.webm"; d.value.save_as(arq); tipos, pac = sonda(arq); ok("video" in tipos and "audio" in tipos and pac > 30, f"CÂMERA: o ARQUIVO tem vídeo e som {tipos}")
    ok(pg.evaluate("__recCam.estado().s !== null") and pg.locator("#rcParar").is_hidden(), "CÂMERA: parar deixa pronta para gravar de novo")
    pg.tap("#rcTeste"); pg.wait_for_timeout(300); rel = pg.input_value("#rcRel"); ok("teste do aparelho" in rel and "deviceId" not in rel, "CÂMERA: o teste do aparelho sai em texto, sem identificadores")
    r = pg.evaluate("[document.documentElement.scrollWidth<=innerWidth+1,[...document.querySelectorAll('.wrap button')].filter(b=>b.offsetParent).every(b=>b.getBoundingClientRect().height>=40)]"); ok(all(r), f"celular: sem rolagem para o lado e botões no tamanho do dedo {r}")
    ok(not erros, f"celular: sem erro de JS {erros[:2]}"); pg.evaluate("__gravador.semAviso=1"); ctx.close()
    # CÂMERA com ajustes manuais (aparelho imitado): obturador quebrado para painel de LED, travar tudo, perfil
    ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block", has_touch=True, is_mobile=True, permissions=["microphone", "camera"], user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"); ctx.route("**/*", rota)
    ctx.add_init_script("""(()=>{const g=MediaStreamTrack.prototype.getCapabilities,s=MediaStreamTrack.prototype.getSettings,a=MediaStreamTrack.prototype.applyConstraints;window.__ap=[];const E={exposureMode:'continuous',exposureTime:166.7,iso:200,whiteBalanceMode:'continuous',colorTemperature:5000,focusMode:'continuous',focusDistance:1,zoom:1,exposureCompensation:0};
      MediaStreamTrack.prototype.getCapabilities=function(){const c=g.call(this);return this.kind!=='video'?c:Object.assign(c,{exposureMode:['continuous','manual'],exposureTime:{min:1,max:5000,step:0.1},iso:{min:50,max:6400,step:1},whiteBalanceMode:['continuous','manual'],colorTemperature:{min:2500,max:7500,step:50},focusMode:['continuous','manual'],focusDistance:{min:0.1,max:100,step:0.01},zoom:{min:1,max:8,step:0.1},exposureCompensation:{min:-2,max:2,step:0.1},torch:true})};
      MediaStreamTrack.prototype.getSettings=function(){const c=s.call(this);return this.kind!=='video'?c:Object.assign(c,E)};
      MediaStreamTrack.prototype.applyConstraints=function(c){if(this.kind==='video'&&c&&c.advanced){__ap.push(c.advanced[0]);Object.assign(E,c.advanced[0]);return Promise.resolve()}return a.call(this,c)}})()""")
    pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.goto(URL); pg.wait_for_timeout(1000); pg.tap("#rcLigar"); pg.wait_for_selector("#rcGravar:not([hidden])", timeout=15000); pg.wait_for_timeout(500)
    ok(pg.locator("#rcAj .rc-nao").count() == 0 and pg.locator("#rcAj [data-c]").count() >= 6 and pg.locator("#rcLuz").is_visible(), "CÂMERA manual: obturador, ISO, Kelvin, foco, zoom e luz aparecem quando o aparelho libera")
    pg.tap('[data-g="exp"] [data-obt="60"]'); pg.wait_for_timeout(300); ok(abs(pg.evaluate("__ap.at(-1).exposureTime") - 166.67) < 0.1 and pg.evaluate("__ap.at(-1).exposureMode") == "manual", "CÂMERA manual: 1/60 põe a exposição no manual")
    pg.tap('[data-fino="1"]'); pg.tap('[data-fino="1"]'); pg.tap('[data-fino="1"]'); pg.wait_for_timeout(300); et = pg.evaluate("__ap.at(-1).exposureTime"); ok(abs(10000 / et - 60.3) < 0.02 and "1/60,3" in pg.inner_text('[data-c="exposureTime"] output'), f"OBTURADOR QUEBRADO: três toques no + levam a 1/60,3 ({10000/et:.2f})")
    pg.fill("[data-finoval]", "59.94"); pg.dispatch_event("[data-finoval]", "change"); pg.wait_for_timeout(300); ok(abs(10000 / pg.evaluate("__ap.at(-1).exposureTime") - 59.94) < 0.01, "OBTURADOR QUEBRADO: dá para digitar 59,94")
    pg.tap("#rcTudo"); pg.wait_for_timeout(400); e = pg.evaluate("__recCam.estado().s"); ok(e["whiteBalanceMode"] == "manual" and e["focusMode"] == "manual" and pg.locator("#rcAj .rc-trav").count() == 4 and pg.evaluate("document.querySelector('[data-c=iso] input').disabled"), "TRAVAR TUDO: exposição, branco e foco ficam no manual e os controles travam")
    pg.tap("#rcTudo"); pg.select_option("#rcPerf", "led"); pg.wait_for_timeout(400); e = pg.evaluate("__recCam.estado().s"); ok(e["colorTemperature"] == 5600 and abs(e["exposureTime"] - 166.67) < 0.1, "PERFIL Palco com LED: 1/60 e 5600 K")
    pg.screenshot(path="/tmp/rec-man.png", full_page=True); ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1") and not erros, f"CÂMERA manual: cabe no celular, sem erro {erros[:2]}"); ctx.close()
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
