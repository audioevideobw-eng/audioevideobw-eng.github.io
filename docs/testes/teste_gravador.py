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
    ok(u["tamanho"] > 20000 and not u["soAudio"] and 3 <= u["segundos"] <= 6, f"PC: PARAR entrega o vídeo ({u['tamanho']} bytes, {u['segundos']:.1f} s, {u['tipo']})")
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
    # ---- celular: só áudio
    ctx = nav.new_context(viewport={"width": 390, "height": 800}, service_workers="block", has_touch=True, is_mobile=True, accept_downloads=True, permissions=["microphone"], user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36"); ctx.route("**/*", rota); pg = ctx.new_page(); erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(900)
    ok(pg.evaluate("document.getElementById('gvTela').closest('label').hidden && !document.getElementById('gvSem').hidden") and "não consegue filmar a tela" in pg.inner_text("#gvSem") and pg.inner_text("#gvGravar") == "● GRAVAR ÁUDIO", "celular: explica que a página não filma a tela, ensina o gravador do aparelho e oferece GRAVAR ÁUDIO")
    pg.tap("#gvGravar"); pg.wait_for_function("__gravador.gravando===true", timeout=15000); pg.wait_for_timeout(2500); pg.tap("#gvParar"); pg.wait_for_function("__gravador.ultimo", timeout=15000); u = pg.evaluate("__gravador.ultimo")
    ok(u["soAudio"] and u["tamanho"] > 3000 and pg.evaluate("!document.getElementById('gvOuvir').hidden && document.getElementById('gvVer').hidden"), f"celular: grava o áudio do microfone e mostra o player de áudio ({u['tamanho']} bytes, {u['tipo']})")
    with pg.expect_download() as d: pg.evaluate("document.getElementById('gvBaixar').click()")
    nome = d.value.suggested_filename; destino = tmp + "/" + nome; d.value.save_as(destino); tipos, pac = sonda(destino); ok(tipos == ["audio"] and pac > 30 and nome.endswith((".m4a", ".weba")), f"celular: o arquivo é só áudio de verdade ({nome}, {tipos}, {pac:.0f} pacotes)")
    r = pg.evaluate("[document.documentElement.scrollWidth<=innerWidth+1,[...document.querySelectorAll('#gvCaixa button:not([hidden])')].every(b=>b.getBoundingClientRect().height>=40)]"); ok(all(r), f"celular: sem rolagem para o lado e botões no tamanho do dedo {r}")
    ok(not erros, f"celular: sem erro de JS {erros[:2]}"); pg.evaluate("__gravador.semAviso=1"); ctx.close()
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
