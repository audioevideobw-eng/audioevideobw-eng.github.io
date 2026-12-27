"""DUAS ETAPAS (27/12): ligar com QR e chave, aparelho de reserva, entrar com código, código errado/vencido, link de nova senha, volta do Google,
página aberta sem o código, desistir e desligar. Biblioteca do Supabase DE VERDADE contra servidor FALSO, com TOTP calculado de verdade: nada vai à conta real.
Uso (na raiz): python3 docs/testes/teste_duas_etapas.py"""
import base64, hashlib, hmac, http.server, json, os, socketserver, struct, subprocess, sys, threading, time, urllib.parse
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8874; TMP = "/tmp/teste_login"; os.makedirs(TMP, exist_ok=True)
LIB = f"{TMP}/package/dist/umd/supabase.js"
if not os.path.exists(LIB): subprocess.run("npm pack @supabase/supabase-js@2.119.2 && tar xzf supabase-supabase-js-*.tgz", shell=True, cwd=TMP, check=True, capture_output=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.ThreadingTCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", PORTA), Q); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"; UID = "11111111-1111-4111-8111-111111111111"
S = {}
def zera(): S.update(senha="antiga123", fat=[], log=[], n=0, dados=[])
SEG = ["JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP", "KRSXG5CTMVRXEZLUKRSXG5CTMVRXEZLU", "MFRGGZDFMZTWQ2LKMFRGGZDFMZTWQ2LK"]
def totp(seg, passo=0):
    h = hmac.new(base64.b32decode(seg), struct.pack(">Q", int(time.time()) // 30 + passo), hashlib.sha1).digest(); o = h[-1] & 15
    return "%06d" % ((struct.unpack(">I", h[o:o + 4])[0] & 0x7fffffff) % 1000000)
def qr(uri):
    try: import segno; import io; b = io.BytesIO(); segno.make(uri).save(b, kind='svg', scale=5, border=1, xmldecl=False, dark='#000'); return b.getvalue().decode()
    except ImportError: return '<svg xmlns="http://www.w3.org/2000/svg" width="176" height="176"><rect width="176" height="176"/></svg>'
def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
def jwt(aal): return b64({"alg": "HS256", "typ": "JWT"}) + "." + b64({"sub": UID, "exp": int(time.time()) + 3600, "email": "teste@exemplo.com", "role": "authenticated", "session_id": "s1", "aal": aal, "amr": []}) + ".c2lnbmF0dXJl"
def user(): return {"id": UID, "aud": "authenticated", "role": "authenticated", "email": "teste@exemplo.com", "created_at": "2026-01-01T00:00:00Z", "app_metadata": {"provider": "email", "providers": ["email"]}, "user_metadata": {"aceite": {"v": "9999-12-31"}},
                     "factors": [{k: v for k, v in f.items() if k != "seg"} for f in S["fat"]]}
def ses(aal="aal1"): return {"access_token": jwt(aal), "refresh_token": "rt-" + aal, "token_type": "bearer", "expires_in": 3600, "expires_at": int(time.time()) + 3600, "user": user()}
CORS = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"}
def rota(r):
    q = r.request; u = q.url
    if u.startswith((BASE, "blob:", "data:")): return r.continue_()
    if "supabase-js" in u: return r.fulfill(path=LIB, content_type="application/javascript", headers={"access-control-allow-origin": "*"})
    if ".supabase.co" not in u: return r.abort()
    if q.method == "OPTIONS": return r.fulfill(status=200, headers=CORS)
    J = lambda o, st=200: r.fulfill(status=st, headers=CORS, content_type="application/json", body=json.dumps(o))
    try: corpo = json.loads(q.post_data or "{}")
    except Exception: corpo = {}
    tk = (q.headers.get("authorization") or "").split(" ")[-1]
    try: aal = json.loads(base64.urlsafe_b64decode(tk.split(".")[1] + "=="))["aal"]
    except Exception: aal = None
    if "/rest/v1/" in u: S["dados"].append([q.method, u.split("/rest/v1/")[1][:60], aal])
    if "/auth/v1/" not in u: return J([])
    c = u.split("/auth/v1/")[1]; S["log"].append([q.method, c, corpo, aal]); tem = any(f["status"] == "verified" for f in S["fat"])
    if c.startswith("token"):
        if "grant_type=password" in c: return J(ses()) if corpo.get("password") == S["senha"] else J({"code": 400, "error_code": "invalid_credentials", "msg": "Invalid login credentials"}, 400)
        return J(ses("aal2" if corpo.get("refresh_token") == "rt-aal2" and tem else "aal1"))
    if c.startswith("factors"):
        p = c.split("?")[0].split("/")
        if len(p) == 1:
            if tem and aal != "aal2": return J({"code": 403, "error_code": "insufficient_aal", "msg": "AAL2 required to enroll a new factor"}, 403)
            if any(f["friendly_name"] == corpo.get("friendly_name") for f in S["fat"]): return J({"code": 422, "error_code": "mfa_factor_name_conflict", "msg": "A factor with the friendly name already exists"}, 422)
            seg = SEG[S["n"] % 3]; S["n"] += 1; uri = f"otpauth://totp/Brightway:teste@exemplo.com?secret={seg}&issuer=Brightway"
            f = {"id": f"00000000-0000-4000-8000-00000000000{S['n']}", "friendly_name": corpo.get("friendly_name"), "factor_type": "totp", "status": "unverified", "created_at": "2026-12-27T00:00:00Z", "updated_at": "2026-12-27T00:00:00Z", "seg": seg}
            S["fat"].append(f); return J({"id": f["id"], "type": "totp", "friendly_name": f["friendly_name"], "totp": {"qr_code": qr(uri), "secret": seg, "uri": uri}})
        f = next((x for x in S["fat"] if x["id"] == p[1]), None)
        if q.method == "DELETE":
            if f["status"] == "verified" and aal != "aal2": return J({"code": 422, "error_code": "insufficient_aal", "msg": "AAL2 required to unenroll verified factor"}, 422)
            S["fat"].remove(f); return J({"id": p[1]})
        if p[2] == "challenge": return J({"id": "ch-" + p[1], "type": "totp", "expires_at": int(time.time()) + 300})
        if p[2] == "verify":
            if corpo.get("code") not in (totp(f["seg"]), totp(f["seg"], -1)): return J({"code": 422, "error_code": "mfa_verification_failed", "msg": "Invalid TOTP code entered"}, 422)
            f["status"] = "verified"; return J(ses("aal2"))
    if c.startswith("logout"): return r.fulfill(status=204, headers=CORS)
    if c.startswith("user"):
        if q.method == "PUT" and "password" in corpo:
            if tem and aal != "aal2": return J({"code": 401, "error_code": "insufficient_aal", "msg": "AAL2 session is required to update email or password when MFA is enabled."}, 401)
            S["senha"] = corpo["password"]
        return J(user())
    return J({})
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    def nova(larg):
        ctx = b.new_context(viewport={"width": larg, "height": 844}, service_workers="block", permissions=["clipboard-read", "clipboard-write"]); ctx.route("**/*", rota); pg = ctx.new_page(); pg.erros = []
        pg.on("pageerror", lambda e: pg.erros.append(str(e))); return ctx, pg
    def senha(pg, s="antiga123"): pg.goto(BASE + "login.html"); pg.wait_for_timeout(1200); pg.fill("#lEmail", "teste@exemplo.com"); pg.fill("#lSenha", s); pg.click("#lGo"); pg.wait_for_timeout(1500)
    def conta(pg): pg.goto(BASE + "login.html"); pg.wait_for_timeout(1500); pg.locator("summary", has_text="Minha conta").click(); pg.wait_for_timeout(500)
    def foto(pg, n, sel):
        pg.locator(sel).evaluate("e=>e.scrollIntoView({block:'center'})"); pg.wait_for_timeout(250); pg.screenshot(path=f"{TMP}/2f-{n}-{pg.viewport_size['width']}.png")
    titulo = lambda pg: pg.inner_text("#lBox h3").lower()
    for larg in (390, 1280):
        print(f"\n=== {larg}px ==="); zera(); ctx, pg = nova(larg)
        senha(pg); ok("login.html" not in pg.url, "conta SEM duas etapas entra como antes")
        conta(pg); ok(pg.is_visible("#l2fLigar"), "Minha conta: LIGAR DUAS ETAPAS"); foto(pg, "1-ligar", "#l2f")
        pg.click("#l2fLigar"); pg.wait_for_timeout(700)
        ok(pg.evaluate("(()=>{const i=document.querySelector('#l2fQr');return i.complete&&i.naturalWidth>50})()"), "QR aparece de verdade"); foto(pg, "2-qr", "#l2f")
        ok(pg.inner_text("#l2fChave").replace(" ", "") == SEG[0], "mostra a chave para copiar"); pg.click("#l2fCopiar"); pg.wait_for_timeout(200); ok(pg.evaluate("navigator.clipboard.readText()") == SEG[0], "COPIAR leva a chave sem espaços")
        pg.fill("#l2fCod", "12"); pg.click("#l2fOk"); pg.wait_for_timeout(200); ok("6 números" in pg.inner_text("#l2fMsg"), "código incompleto: avisa sem ir ao servidor")
        pg.fill("#l2fCod", totp(SEG[0], -10)); pg.click("#l2fOk"); pg.wait_for_timeout(500); ok("incorreto ou vencido" in pg.inner_text("#l2fMsg") and S["fat"][0]["status"] == "unverified", "código de 5 minutos atrás: recusado, não liga")
        pg.click("#l2fCancelar"); pg.wait_for_timeout(300); pg.click("#l2fLigar"); pg.wait_for_timeout(600); ok(len(S["fat"]) == 1, "cancelar e recomeçar não deixa cadastro pela metade"); s1 = S["fat"][0]["seg"]
        pg.fill("#l2fCod", totp(s1)); pg.press("#l2fCod", "Enter"); pg.wait_for_timeout(700); ok("Ligada" in pg.inner_text("#l2f") and "reserva" in pg.inner_text("#l2f"), "código certo: LIGADA, e pede o aparelho de reserva"); foto(pg, "3-ligada", "#l2f")
        pg.click("#l2fMais"); pg.wait_for_timeout(600); s2 = S["fat"][1]["seg"]; pg.fill("#l2fCod", totp(s2)); pg.click("#l2fOk"); pg.wait_for_timeout(700); ok("2 aparelhos" in pg.inner_text("#l2f"), "aparelho de reserva cadastrado")
        ok(pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth") <= 0, "sem estouro lateral"); ok(not pg.erros, f"sem erro de página {pg.erros[:2]}"); ctx.close()
        # entrar
        ctx, pg = nova(larg); S["dados"] = []; senha(pg); ok("login.html" in pg.url and "código" in titulo(pg), "senha certa NÃO basta: pede o código"); foto(pg, "4-codigo", "#lBox")
        ok(pg.get_attribute("#lCodigo", "inputmode") == "numeric" and pg.get_attribute("#lCodigo", "autocomplete") == "one-time-code", "teclado de números no celular")
        pg.goto(BASE + "index.html"); pg.wait_for_timeout(2500); ok("login.html" in pg.url and "código" in titulo(pg), "abrir o painel sem o código volta para a tela do código")
        ok(not [d for d in S["dados"] if "user_data" in d[1]], "sem o código, nenhum dado da conta é pedido ou gravado")
        pg.fill("#lCodigo", "000000" if totp(s1) != "000000" else "111111"); pg.click("#lGo"); pg.wait_for_timeout(700); ok("incorreto" in pg.inner_text("#lMsg") and pg.input_value("#lCodigo") == "", "código errado: avisa e limpa o campo"); foto(pg, "5-errado", "#lBox")
        c = totp(s1); pg.fill("#lCodigo", c[:3] + " " + c[3:]); pg.press("#lCodigo", "Enter"); pg.wait_for_timeout(2500); ok("login.html" not in pg.url, "código certo (com espaço no meio): entra")
        ok(any(d[2] == "aal2" for d in S["dados"]), "e os dados sincronizam com a sessão completa"); ctx.close()
        ctx, pg = nova(larg); senha(pg); pg.fill("#lCodigo", totp(s2)); pg.click("#lGo"); pg.wait_for_timeout(2000); ok("login.html" not in pg.url, "o código do aparelho de RESERVA também abre"); ctx.close()
        ctx, pg = nova(larg); senha(pg); pg.click("#lOutraConta"); pg.wait_for_timeout(1500); ok("entrar" in titulo(pg) and any("logout?scope=local" in l[1] for l in S["log"]) and not any("scope=global" in l[1] for l in S["log"]), "desistir sai só deste aparelho"); ctx.close()
        # volta do Google (sessão aal1 já gravada)
        ctx, pg = nova(larg); senha(pg); pg.goto(BASE + "login.html?google=1"); pg.wait_for_timeout(1500); ok("login.html" in pg.url and "código" in titulo(pg), "volta do Google também pede o código"); ctx.close()
        # link de nova senha
        ctx, pg = nova(larg); pg.goto(BASE + f"login.html?recuperar=1#access_token={jwt('aal1')}&expires_in=3600&refresh_token=rt-aal1&token_type=bearer&type=recovery"); pg.wait_for_timeout(1800); ok("código" in titulo(pg), "ESQUECI A SENHA: pede o código antes da senha nova")
        pg.fill("#lCodigo", totp(s1)); pg.click("#lGo"); pg.wait_for_timeout(900); ok("nova senha" in titulo(pg), "depois do código abre DEFINIR NOVA SENHA"); pg.fill("#lSenha", "novinha456"); pg.click("#lGo"); pg.wait_for_timeout(700); ok(S["senha"] == "novinha456", "senha nova gravada"); ctx.close()
        # trocar senha e desligar
        ctx, pg = nova(larg); senha(pg, "novinha456"); pg.fill("#lCodigo", totp(s1)); pg.click("#lGo"); pg.wait_for_timeout(2000); conta(pg)
        pg.fill("#lSenhaAtual", "novinha456"); pg.fill("#lSenhaNova", "terceira789"); pg.click("#lTrocar"); pg.wait_for_timeout(900); ok(S["senha"] == "terceira789", "logado com o código, trocar a senha funciona")
        pg.click("#l2fDesligar"); pg.fill("#l2fCod", totp(s1, -10)); pg.click("#l2fOk"); pg.wait_for_timeout(700); ok(len(S["fat"]) == 2, "desligar com código velho: recusado"); foto(pg, "6-desligar", "#l2f")
        pg.fill("#l2fCod", totp(s1)); pg.click("#l2fOk"); pg.wait_for_timeout(1000); ok(not S["fat"] and pg.is_visible("#l2fLigar"), "desligar com o código certo"); ok(not pg.erros, f"sem erro de página {pg.erros[:2]}"); ctx.close()
        ctx, pg = nova(larg); senha(pg, "terceira789"); ok("login.html" not in pg.url, "desligada: volta a entrar só com a senha"); ctx.close()
    b.close()
print("\nFALHAS:" if falhas else "\nTUDO OK", falhas or ""); raise SystemExit(1 if falhas else 0)
