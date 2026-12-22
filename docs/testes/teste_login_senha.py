"""LOGIN E SENHA (21/12): olho na senha; esqueci a senha com o link aberto em OUTRO navegador; link vencido; nova senha; trocar a senha logado
(confere a atual); conta do Google cria senha. Usa a biblioteca do Supabase DE VERDADE (npm) contra um servidor de login FALSO: nada vai à conta real.
Uso (na raiz): python3 docs/testes/teste_login_senha.py"""
import base64, http.server, json, os, socketserver, subprocess, threading, time, urllib.parse
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8873; TMP = "/tmp/teste_login"; os.makedirs(TMP, exist_ok=True)
LIB = f"{TMP}/package/dist/umd/supabase.js"
if not os.path.exists(LIB): subprocess.run("npm pack @supabase/supabase-js@2.119.2 && tar xzf supabase-supabase-js-*.tgz", shell=True, cwd=TMP, check=True, capture_output=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.TCPServer.allow_reuse_address = True
srv = socketserver.TCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
S = {"senha": "antiga123", "prov": ["email"], "meta": {"aceite": {"v": "9999-12-31"}}, "log": []}
def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
def jwt(): return b64({"alg": "HS256", "typ": "JWT"}) + "." + b64({"sub": "11111111-1111-4111-8111-111111111111", "exp": int(time.time()) + 3600, "email": "teste@exemplo.com", "role": "authenticated", "session_id": "s1"}) + ".c2lnbmF0dXJl"
def user(): return {"id": "11111111-1111-4111-8111-111111111111", "aud": "authenticated", "role": "authenticated", "email": "teste@exemplo.com", "created_at": "2026-01-01T00:00:00Z", "app_metadata": {"provider": S["prov"][0], "providers": S["prov"]}, "user_metadata": S["meta"], "identities": []}
def ses(): return {"access_token": jwt(), "refresh_token": "rt1", "token_type": "bearer", "expires_in": 3600, "expires_at": int(time.time()) + 3600, "user": user()}
CORS = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"}
def rota(r):
    q = r.request; u = q.url
    if u.startswith((BASE, "blob:", "data:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(path=LIB, content_type="application/javascript", headers={"access-control-allow-origin": "*"})
    if ".supabase.co" not in u: return r.abort()
    if q.method == "OPTIONS": return r.fulfill(status=200, headers=CORS)
    J = lambda o, st=200: r.fulfill(status=st, headers=CORS, content_type="application/json", body=json.dumps(o))
    corpo = {}
    try: corpo = json.loads(q.post_data or "{}")
    except Exception: pass
    if "/auth/v1/" in u: S["log"].append([q.method, u.split("/auth/v1/")[1], corpo])
    if "/auth/v1/token" in u:
        if S.get("confirma"): return J({"code": 400, "error_code": "email_not_confirmed", "msg": "Email not confirmed"}, 400)
        if "grant_type=password" in u and corpo.get("password") != S["senha"]: return J({"code": 400, "error_code": "invalid_credentials", "msg": "Invalid login credentials"}, 400)
        return J(ses())
    if "/auth/v1/signup" in u: return J(user() if S.get("confirma") else ses())
    if "/auth/v1/resend" in u: return J({})
    if "/auth/v1/recover" in u: return J({})
    if "/auth/v1/logout" in u: return r.fulfill(status=204, headers=CORS)
    if "/auth/v1/user" in u:
        if q.method == "PUT":
            if "password" in corpo:
                if corpo["password"] == S["senha"]: return J({"code": 422, "error_code": "same_password", "msg": "New password should be different from the old password."}, 422)
                S["senha"] = corpo["password"]
            S["meta"].update(corpo.get("data") or {})
        return J(user())
    return J([])
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    def nova(larg):
        ctx = b.new_context(viewport={"width": larg, "height": 844}, service_workers="block"); ctx.route("**/*", rota); pg = ctx.new_page(); pg.erros = []
        pg.on("pageerror", lambda e: pg.erros.append(str(e))); return ctx, pg
    for larg in (390, 1280):
        print(f"\n=== {larg}px ==="); S.update(senha="antiga123", prov=["email"], meta={"aceite": {"v": "9999-12-31"}}, log=[])
        ctx, pg = nova(larg); pg.goto(BASE + "login.html"); pg.wait_for_timeout(1500)
        ok(pg.evaluate("(()=>{const n=c=>c.match(/\\d+/g).slice(0,3).reduce((a,b)=>a+ +b,0);return n(getComputedStyle(document.querySelector('.l-aviso18 a')).color)})()") > 380, "links Termos e Privacidade aparecem no fundo escuro")
        pg.fill("#lSenha", "errada123"); tipo = lambda s="#lSenha": pg.get_attribute(s, "type")
        ok(tipo() == "password" and pg.locator(".l-olho-bt").count() == 1, "a senha nasce escondida, com o olho ao lado")
        cx = pg.locator(".l-olho-bt").bounding_box(); ok(cx["width"] >= 44 and cx["height"] >= 44, "olho com área de toque de 44 px"); pg.screenshot(path=f"{TMP}/olho-fechado-{larg}.png")
        pg.click(".l-olho-bt"); ok(tipo() == "text" and pg.input_value("#lSenha") == "errada123" and pg.get_attribute(".l-olho-bt", "aria-label") == "Esconder a senha", "tocar no olho mostra o que foi digitado"); pg.screenshot(path=f"{TMP}/olho-aberto-{larg}.png")
        pg.click("#lGo"); pg.wait_for_timeout(700); ok(tipo() == "password" and "incorretos" in pg.inner_text("#lMsg"), "ao enviar volta a esconder; senha errada avisa")
        # confirmação do e-mail (22/12): ligada = pede para abrir o link e deixa reenviar; desligada = entra direto
        def cria():
            pg.evaluate("__lModo('cadastrar')"); pg.wait_for_timeout(200); pg.fill("#lNome", "Produtora Exemplo") if pg.locator("#lNome").count() else None; pg.fill("#lEmail", "teste@exemplo.com"); pg.fill("#lSenha", "novaconta1"); pg.check("#lMaior"); pg.check("#lTermos"); pg.click("#lGo"); pg.wait_for_timeout(900)
        S["confirma"] = True; cria(); mm = pg.inner_text("#lMsg"); ok("teste@exemplo.com" in mm and "link" in mm and pg.is_visible("#lReenviar") and "login.html" in pg.url, "conta nova com confirmação LIGADA: diz para abrir o e-mail, sem entrar"); pg.screenshot(path=f"{TMP}/confirma-{larg}.png")
        pg.click("#lReenviar"); pg.wait_for_timeout(500); rs = [l for l in S["log"] if l[1].startswith("resend")]; ok(len(rs) == 1 and rs[0][2].get("type") == "signup" and "de novo" in pg.inner_text("#lMsg") and pg.is_disabled("#lReenviar"), "MANDAR O E-MAIL DE NOVO pede uma vez e espera 1 minuto")
        pg.fill("#lSenha", "novaconta1"); pg.click("#lGo"); pg.wait_for_timeout(700); ok("Confirme o seu e-mail" in pg.inner_text("#lMsg") and pg.is_visible("#lReenviar"), "entrar sem confirmar: explica e deixa reenviar"); S["confirma"] = False
        # esqueci
        pg.evaluate("__lModo('recuperar')"); pg.fill("#lEmail", "teste@exemplo.com"); pg.click("#lGo"); pg.wait_for_timeout(700)
        rc = [l for l in S["log"] if l[1].startswith("recover")][-1]; volta = urllib.parse.unquote(rc[1].split("redirect_to=")[1])
        ok("code_challenge" not in rc[2] and volta.endswith("login.html?recuperar=1") and "enviado" in pg.inner_text("#lMsg"), "ESQUECI A SENHA pede um link que vale em qualquer navegador"); ctx.close()
        ctx, pg = nova(larg); pg.goto(BASE + "login.html"); pg.wait_for_timeout(900); cria(); pg.wait_for_timeout(900); ok("login.html" not in pg.url, "com a confirmação DESLIGADA (hoje) a conta nova entra direto, como antes"); ctx.close()
        # link em OUTRO navegador
        ctx, pg = nova(larg); pg.goto(BASE + f"login.html?recuperar=1#access_token={jwt()}&expires_in=3600&refresh_token=rt1&token_type=bearer&type=recovery"); pg.wait_for_timeout(1800)
        ok("nova senha" in pg.inner_text("#lBox h3").lower() and "teste@exemplo.com" in pg.inner_text("#lBox"), "link aberto em OUTRO navegador abre DEFINIR NOVA SENHA com a conta certa")
        ok("access_token" not in pg.url, "o endereço fica limpo, sem a chave do link"); pg.screenshot(path=f"{TMP}/nova-senha-{larg}.png")
        pg.fill("#lSenha", "abc"); pg.click("#lGo"); pg.wait_for_timeout(300); ok(S["senha"] == "antiga123" and "8 caracteres" in pg.inner_text("#lMsg"), "senha fraca é recusada")
        pg.fill("#lSenha", "antiga123"); pg.click("#lGo"); pg.wait_for_timeout(600); ok("diferente" in pg.inner_text("#lMsg"), "senha igual à atual: aviso em português")
        pg.fill("#lSenha", "novinha456"); pg.click("#lGo"); pg.wait_for_timeout(500); ok(S["senha"] == "novinha456" and "alterada" in pg.inner_text("#lMsg"), "senha nova gravada"); pg.wait_for_timeout(1500); ok("login.html" not in pg.url, "e entra direto"); ctx.close()
        # link vencido
        ctx, pg = nova(larg); pg.goto(BASE + "login.html?recuperar=1#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid"); pg.wait_for_timeout(1500)
        ok("Recuperar" in pg.inner_text("#lBox h3") and "venceu" in pg.inner_text("#lMsg"), "link vencido: explica e já deixa pedir outro")
        # trocar logado
        pg.evaluate("__lModo('entrar')"); pg.fill("#lEmail", "teste@exemplo.com"); pg.fill("#lSenha", "novinha456"); pg.press("#lSenha", "Enter"); pg.wait_for_timeout(2200)
        ok("login.html" not in pg.url, "entra com a senha nova (tecla Enter)")
        pg.goto(BASE + "login.html"); pg.wait_for_timeout(1500); pg.locator("summary", has_text="Minha conta").click()
        ok(pg.is_visible("#lTrocaBox") and pg.locator("#lTrocaBox .l-olho-bt").count() == 2, "logado: TROCAR MINHA SENHA, com olho nos dois campos")
        pg.fill("#lSenhaAtual", "chute999"); pg.fill("#lSenhaNova", "terceira789"); pg.click("#lTrocar"); pg.wait_for_timeout(700)
        ok(S["senha"] == "novinha456" and "não confere" in pg.inner_text("#lTrocaMsg"), "senha atual errada: não troca")
        pg.fill("#lSenhaAtual", "novinha456"); pg.check("#lSairOutros"); pg.locator("#lTrocaBox").scroll_into_view_if_needed(); pg.screenshot(path=f"{TMP}/trocar-{larg}.png"); pg.click("#lTrocar"); pg.wait_for_timeout(900)
        ok(S["senha"] == "terceira789" and "trocada" in pg.inner_text("#lTrocaMsg") and any("logout?scope=others" in l[1] for l in S["log"]), "senha atual certa: troca e tira os outros aparelhos")
        ok(pg.evaluate("BWSync.cliente().auth.getSession().then(r=>!!r.data.session)"), "este aparelho continua logado")
        ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro lateral"); ok(not pg.erros, f"sem erro de página {pg.erros[:2]}"); ctx.close()
        # google
        S.update(prov=["google"], meta={"aceite": {"v": "9999-12-31"}}); ctx, pg = nova(larg)
        pg.goto(BASE + "login.html"); pg.wait_for_timeout(900); pg.fill("#lEmail", "teste@exemplo.com"); pg.fill("#lSenha", "terceira789"); pg.click("#lGo"); pg.wait_for_timeout(1800); pg.goto(BASE + "login.html"); pg.wait_for_timeout(1500)
        ok(pg.is_visible("#lNovaSenha") and pg.locator("#lTrocaBox").count() == 0, "conta só do Google: aparece CRIAR SENHA (antes nunca aparecia)")
        pg.fill("#lNovaSenha", "doGoogle77"); pg.click("#lCriarSenha"); pg.wait_for_timeout(700); ok(S["senha"] == "doGoogle77" and S["meta"].get("senha_criada"), "e a senha é criada"); ctx.close()
    b.close()
print("\nFALHAS:" if falhas else "\nTUDO OK", falhas or ""); raise SystemExit(1 if falhas else 0)
