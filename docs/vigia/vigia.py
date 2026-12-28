#!/usr/bin/env python3
"""Vigia do Brightway — confere o site a cada publicação (GitHub Actions).

Mantido pelo Claude (pasta docs/ é só dele — ver AGENTS.md).
Uso local:  python3 docs/vigia/vigia.py   (na raiz do repositório)
Sai com código 1 e lista os problemas se algo essencial sumiu.
"""
import glob, json, os, re, subprocess, sys, tempfile

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(RAIZ)
problemas, avisos = [], []

def ler(p):
    with open(p, encoding="utf-8", errors="replace") as f:
        return f.read()

PAGINAS = sorted(glob.glob("*.html"))
SBJS = "supabase-js@2"

# 1) imagens precisam ser binárias de verdade (não texto base64)
ASSINATURAS = {".png": b"\x89PNG", ".jpg": b"\xff\xd8", ".jpeg": b"\xff\xd8", ".webp": b"RIFF", ".gif": b"GIF8"}
for p in glob.glob("**/*", recursive=True):
    ext = os.path.splitext(p)[1].lower()
    if ext in ASSINATURAS and os.path.isfile(p) and not p.startswith(".git"):
        with open(p, "rb") as f:
            cab = f.read(8)
        if not cab.startswith(ASSINATURAS[ext]):
            problemas.append(f"Imagem quebrada (salva como texto, não como imagem): {p}")

# 2) bw-sync.js inteiro (as proteções do Claude)
sync = ler("assets/bw-sync.js") if os.path.exists("assets/bw-sync.js") else ""
for marca, oque in [("function blindar", "desvio de upsert antigo"),
                    ("Storage.prototype.setItem", "gancho no localStorage"),
                    ("function garantirDono", "dados do aparelho separados por conta"),
                    ("function registrarPosse", "registro de posse (isolamento entre usuários)"),
                    ("function mesclarLista", "mescla item a item")]:
    if marca not in sync:
        problemas.append(f"assets/bw-sync.js sem '{oque}' — arquivo velho ou sobrescrito")

# 3) cada página
for p in PAGINAS:
    s = ler(p)
    if SBJS in s:
        i_sb = s.find(SBJS)
        i_sync = s.find("assets/bw-sync.js")
        i_mod = s.find("const MOD = {}")
        if i_sync < 0:
            problemas.append(f"{p}: não carrega assets/bw-sync.js (sincronização segura desligada)")
        elif i_sync < i_sb or (i_mod >= 0 and i_sync > i_mod):
            problemas.append(f"{p}: assets/bw-sync.js fora de ordem (tem que vir DEPOIS do supabase-js e ANTES do bundle)")
    if "const MOD = {}" not in s:
        continue
    # módulos usados x definidos
    definidos = set(re.findall(r"^MOD\['([^']+)'\] = \(function", s, re.M))
    usados = set(re.findall(r"MOD\['([^']+)'\](?! = )", s))
    for m in sorted(usados - definidos):
        problemas.append(f"{p}: usa o módulo '{m}' mas ele não está no bundle (a página trava)")
    # store com 3 argumentos
    if "MOD['core/store'] = (function" in s and "antesDeSalvar(key, versao, valor)" not in s:
        avisos.append(f"{p}: core/store não chama BWSync.antesDeSalvar(key, versao, valor) (o bw-sync cobre, mas corrija o gerador)")
    # nuvem só delegação
    for m in re.finditer(r"^MOD\['core/nuvem'\] = \(function", s, re.M):
        fim = s.find("/* ===== ", m.end())
        bloco = s[m.start(): fim if fim > 0 else len(s)]
        if ".upsert(" in bloco:
            avisos.append(f"{p}: core/nuvem ainda tem upsert (o bw-sync desvia, mas o gerador deveria só delegar)")
    # sintaxe do JavaScript embutido
    for k, sc in enumerate(re.findall(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", s, re.S)):
        if not sc.strip() or sc.lstrip().startswith("{"):
            continue
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as t:
            t.write(sc)
        r = subprocess.run(["node", "--check", t.name], capture_output=True, text=True)
        os.unlink(t.name)
        if r.returncode != 0:
            linha = (r.stderr.strip().splitlines() or ["?"])
            problemas.append(f"{p}: erro de sintaxe no JavaScript (script {k+1}): {linha[-1][:160]}")

# 4) pedidos do dono
neg = ler("negocio.html") if os.path.exists("negocio.html") else ""
for h in ["eventos.html", "equipe.html", "lancamentos.html", "preco.html", "leitor.html", "financeiro-painel.html", "propostas.html"]:
    if not re.search(r'class="(menu-card|bw-tool-card|amb-principal)[^"]*" href="' + re.escape(h) + r'(\?a=pj)?"', neg):
        problemas.append(f"negocio.html: falta o card da ferramenta {h} (o dono pediu TODAS as ferramentas do negócio)")
if os.path.exists("app.html") and "rs.find(" in ler("app.html"):
    problemas.append("app.html: botão 'Sincronizar agora' voltou com o erro rs.find")

# 5) service worker
sw = ler("sw.js") if os.path.exists("sw.js") else ""
if "url.origin !== location.origin" not in sw or "jsdelivr" not in sw:
    problemas.append("sw.js: o Supabase pode estar passando pelo cache (dados velhos entre aparelhos)")

# 6) manifest e JSON válidos
for j in ["manifest.json", "milhas.json", "noticias.json"]:
    if os.path.exists(j):
        try:
            json.loads(ler(j))
        except Exception as e:
            problemas.append(f"{j}: JSON inválido ({e})")

# 7) PENTE FINO — bugs já encontrados não podem voltar (14/11/2026). Ver AGENTS.md › "Pente fino".
todos = {p: ler(p) for p in PAGINAS}
css = ler("assets/brightway.css") if os.path.exists("assets/brightway.css") else ""
lay = ler("assets/layout.js") if os.path.exists("assets/layout.js") else ""
# 7.1 nenhum segredo no site
for arq in PAGINAS + ["assets/bw-sync.js", "assets/layout.js", "sw.js"]:
    if os.path.exists(arq):
        t = ler(arq)
        for seg, nome in [(r"sb_secret_[A-Za-z0-9_-]{12,}", "chave secreta do Supabase"), (r"GOCSPX-[A-Za-z0-9_-]{12,}", "client secret do Google"),
                          (r"eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]*c2VydmljZV9yb2xl", "chave service_role (JWT)")]:
            if re.search(seg, t):
                problemas.append(f"{arq}: contém {nome} — NUNCA publique segredos")
# 7.2 login: nada apontando para localhost; cadastro com emailRedirectTo; PKCE ligado
for p, t in todos.items():
    if re.search(r"https?://localhost|127\.0\.0\.1", t):
        problemas.append(f"{p}: aponta para localhost (links de e-mail/login quebram no celular)")
lg = todos.get("login.html", "")
if lg and "signUp(" in lg and "emailRedirectTo" not in lg:
    problemas.append("login.html: signUp sem emailRedirectTo (confirmação de e-mail volta para o Site URL/localhost)")
if lg and "?google=1" not in lg:
    problemas.append("login.html: volta do Google sem ?google=1 (não vai direto ao painel)")
if lg and ("resetPasswordForEmail" in lg or "/auth/v1/recover" not in lg):
    problemas.append("login.html: esqueci a senha com PKCE (link não funciona em outro navegador)")
if 'flowType: "pkce"' not in sync:
    problemas.append("assets/bw-sync.js: login PKCE desligado (flowType pkce)")
# 7.3 ícones do app: quadrados e do tamanho declarado
try:
    man = json.loads(ler("manifest.json"))
    for ic in man.get("icons", []):
        src = ic.get("src", "")
        if not os.path.exists(src):
            problemas.append(f"manifest.json: ícone {src} não existe"); continue
        with open(src, "rb") as f:
            cab = f.read(24)
        w, h = int.from_bytes(cab[16:20], "big"), int.from_bytes(cab[20:24], "big")
        dec = ic.get("sizes", "")
        if w != h or dec != f"{w}x{h}":
            problemas.append(f"manifest.json: ícone {src} é {w}x{h} mas declara '{dec}' (precisa ser quadrado e do tamanho certo)")
except Exception as e:
    problemas.append(f"manifest.json: não deu para conferir ícones ({e})")
# 7.4 mesma versão de CSS/JS em todas as páginas (cache velho = 'site bugado')
for nome in ["assets/brightway.css", "assets/layout.js"]:
    vs = {v for t in todos.values() for v in re.findall(re.escape(nome) + r"\?v=(\w+)", t)}
    if len(vs) > 1:
        problemas.append(f"{nome} com versões diferentes entre páginas: {sorted(vs)} (suba o ?v= em TODAS)")
# 7.5 ids duplicados no HTML fixo (o JS pega o primeiro e ignora o segundo)
for p, t in todos.items():
    corpo = re.sub(r"<script.*?</script>", "", t, flags=re.S)
    ids = re.findall(r'\bid="([^"$`{}]+)"', corpo)
    rep = sorted({i for i in ids if ids.count(i) > 1})
    if rep:
        problemas.append(f"{p}: id repetido no HTML: {', '.join(rep[:5])}")
# 7.6 listas que escondem o que acabou de ser salvo / mensagem que some
for p, t in todos.items():
    if "function ligarColapsaveis" in t and "ui_colap" not in t:
        problemas.append(f"{p}: core/colap antigo (lista fecha e esconde o item recém-salvo)")
    if "Fixo criado —" in t:
        problemas.append(f"{p}: mensagem de fixo antes do re-render (some da tela — parece que não salvou)")
    if "window.__delFixo" in t and "apaga também" not in t:
        problemas.append(f"{p}: apagar fixo deixa contas/lançamentos futuros órfãos")
# 7.7 layout: celular, selo LOGADO, galeria
if "min-width:0" not in css:
    problemas.append("assets/brightway.css: sem min-width:0 nas grades (estoura a tela no celular)")
if lay and "slot.innerHTML = orig.innerHTML" not in lay:
    problemas.append("assets/layout.js: não copia o #userBox (selo LOGADO some)")
if lay and 'href="downloads.html"' not in lay:
    problemas.append("assets/layout.js: sumiu o item DOWNLOADS do menu (é por ele que se baixam os apps)")
for p in ["index.html", "negocio.html"]:
    t = todos.get(p, "")
    if re.search(r'class="(menu-card|bw-tool-card)"[^>]*>(?!<span class="ico">)', t):
        problemas.append(f"{p}: botão de acesso fora do padrão (galeria: ícone + PALAVRA-CHAVE, sem texto pequeno)")
    if '<span class="desc">' in t:
        problemas.append(f"{p}: botão de acesso com descrição (texto pequeno) — o dono pediu só a palavra-chave")
# 7.7b segurança para o público (14/11): documentos privados, galeria por token, itens de admin escondidos
for p, t in todos.items():
    if re.search(r'from\("eventos-midia"\)\.upload\([^)]*', t) and re.search(r'/(comprovantes|contratos|nfe)/', t):
        for m in re.finditer(r'const cp = [^\n]*/(comprovantes|contratos|nfe)/[^\n]*\n[^\n]*from\("([a-z-]+)"\)\.upload', t):
            if m.group(2) != "eventos-docs":
                problemas.append(f"{p}: {m.group(1)} enviado para bucket público ({m.group(2)}) — documentos vão para eventos-docs (privado)")
    # 22/11: fotos dos eventos em pasta PRIVADA — a galeria do cliente só pela função bw-galeria (token), nunca pelo endereço público
    if p == "cadastro.html" and ("object/public/eventos-midia" in t or "functions/v1/bw-galeria" not in t):
        problemas.append(f"{p}: galeria do cliente tem de usar a função bw-galeria (links temporários) — o bucket eventos-midia é privado")
    if "?galeria=\" + e.id" in t or '"?galeria=" + e.id' in t:
        problemas.append(f"{p}: galeria por número do evento (adivinhável) — use o link secreto bw_galerias (?g=TOKEN)")
    for m in re.finditer(r'<a [^>]*href="financeiro-painel\.html"[^>]*>', t):
        if "so-admin" in m.group(0):
            problemas.append(f"{p}: PAINEL FINANCEIRO escondido com so-admin — ele é de todas as contas desde 14/11")
    for alvo in ["configadm.html"]:
        for m in re.finditer(r'<a [^>]*href="' + re.escape(alvo) + r'"[^>]*>', t):
            if "so-admin" not in m.group(0):
                problemas.append(f"{p}: link para {alvo} sem 'so-admin' (aparece para usuários comuns)")
if "urlSegura" not in sync:
    problemas.append("assets/bw-sync.js: sem urlSegura (documentos privados não abrem)")
if "html:not(.bw-admin) .so-admin" not in css:
    problemas.append("assets/brightway.css: sem a regra que esconde itens de admin")
# 7.7c planilha só entra pelo PAINEL FINANCEIRO (regra do dono, 14/11); recs.html = carteira de investimentos (decisão pendente)
for p, t in todos.items():
    if p in ("financeiro-painel.html", "investimentos-painel.html"):
        continue
    tela = re.sub(r"<script[\s\S]*?</script>", "", t)   # só o que aparece na tela (o código embutido sem caixa não aparece)
    if re.search(r'type="file"[^>]*accept="[^"]*(csv|xlsx|xls)', tela) or re.search(r'accept="[^"]*(csv|xlsx)[^"]*"[^>]*type="file"', tela) or "Importar CSV" in t:
        problemas.append(f"{p}: envio de planilha fora do PAINEL FINANCEIRO (regra: só o painel recebe planilha)")
    for caixa in ("orcPlanilha", "negPlanilha", "eqPlanilhaBox", "orcSync", "ctSync", "rsSync", "negSync"):
        if f'id="{caixa}"' in t:
            problemas.append(f"{p}: caixa #{caixa} voltou (planilha/sincronizar manual — removida em 14/11)")

# 7.7d página que carrega dados de câmbio precisa entregar o pacote embutido (leitor.html mostrava "Não foi possível carregar os dados de câmbio")
for p, t in todos.items():
    if "async function iniciarDados" in t and "avisoSemDados()" in t.split("async function boot")[-1] and not re.search(r"window\.__DATA\s*=", t):
        problemas.append(f"{p}: carrega câmbio sem window.__DATA (aparece o aviso 'Não foi possível carregar os dados de câmbio')")

fp = todos.get("financeiro-painel.html", "")
if fp:
    for trecho, msg in [('ler("neg_fluxo")', "não lê os lançamentos da plataforma (neg_fluxo)"),
                        ('data-acao="baixar"', "sem BAIXAR PLANILHA"), ('data-acao="enviar"', "sem ENVIAR PLANILHA"),
                        ("BWSync.antesDeSalvar(\"neg_fluxo\", 1, lista)", "ENVIAR PLANILHA grava sem avisar o BWSync (3 argumentos)"),
                        ('o.fonte !== "pendente"', "conta cachês ainda não pagos como gasto realizado")]:
        if trecho not in fp:
            problemas.append("financeiro-painel.html: " + msg)
lgx = todos.get("login.html", "")
if lgx and ("bw_excluir_minha_conta" not in lgx or "lExportar" not in lgx):
    problemas.append("login.html: sem 'Baixar meus dados' / 'Excluir minha conta' (LGPD)")

# 7.8 páginas públicas obrigatórias
for p in ["baixar.html", "downloads.html", "privacidade.html", "termos.html", "politica.html", "seguranca.html", "tutoriais.html", "academia.html", "meu-assistente.html", "financeiro-painel.html", "investimentos-painel.html", "marketing.html", "assistente.html", "transcricao.html", "pdf.html",
          "crm.html", "captacao.html", "resultados.html", "fotos.html", "pedido.html"]:
    if p not in todos:
        problemas.append(f"{p} sumiu (link de instalação / política exigida pelo Google / painel financeiro)")
# 7.8a CRM (15/11): dados do CRM sincronizam (CHAVES) e as páginas carregam assets/crm.js; nada é enviado sozinho
for ch in ["mkt_leads", "mkt_modelos", "mkt_redes", "mkt_posts", "mkt_perfis", "mkt_config", "agenda_feitos", "neg_propostas", "neg_prop_config", "reels_projetos", "mkt_presskit", "neg_prolabore", "neg_cnpj"]:
    if f'"{ch}"' not in sync:
        problemas.append(f"assets/bw-sync.js: chave {ch} fora de CHAVES (o CRM não chega nos outros aparelhos)")
for p in ["crm.html", "captacao.html", "resultados.html"]:
    if p in todos and "assets/crm.js" not in todos[p]:
        problemas.append(f"{p}: não carrega assets/crm.js")
crmjs = ler("assets/crm.js") if os.path.exists("assets/crm.js") else ""
if crmjs and ("toISOString().slice(0, 10)" in crmjs or "BWSync.antesDeSalvar(k, 1, v)" not in crmjs):
    problemas.append("assets/crm.js: data em UTC (use data local) ou gravação sem antesDeSalvar")
fotosjs = ler("assets/fotos.js") if os.path.exists("assets/fotos.js") else ""
fotosjs += ler("assets/fotos-inicio.js") if os.path.exists("assets/fotos-inicio.js") else ""   # 22/11: tela de entrada com biblioteca (só IndexedDB)
fotosjs += ler("assets/fotos-exportar.js") if os.path.exists("assets/fotos-exportar.js") else ""   # 26/12: janela de EXPORTAR e galeria (nada sai do aparelho)
fotosjs += ler("assets/fotos-efeitos.js") if os.path.exists("assets/fotos-efeitos.js") else ""   # 24/11: efeitos desenhados no aparelho
fotosjs += ler("assets/fotos-cor.js") if os.path.exists("assets/fotos-cor.js") else ""   # 08/12: curvas, níveis, cor por cor e LUT (LUTs só no IndexedDB do aparelho)
fotosjs += ler("assets/bw-psd.js") if os.path.exists("assets/bw-psd.js") else ""   # 08/12: leitor de PSD no aparelho
if "fotos.html" in todos and ("assets/fotos-cor.js" not in todos["fotos.html"] or "assets/bw-psd.js" not in todos["fotos.html"]): problemas.append("fotos.html: faltam assets/fotos-cor.js ou assets/bw-psd.js")
# 08/12: LOTTIE do Estúdio de motion — monta o arquivo no aparelho, lendo o próprio motor; sem rede nem conta
_ml = ler("assets/motion-lottie.js") if os.path.exists("assets/motion-lottie.js") else ""
if not _ml or re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|localStorage|https?://", _ml): problemas.append("assets/motion-lottie.js: falta ou passou a enviar/guardar algo")
if "motion.html" in todos and "assets/motion-lottie.js" not in todos["motion.html"]: problemas.append("motion.html: sem assets/motion-lottie.js")
# 08/12: COMANDOS — a lista única fica no layout.js e o assistente consulta antes da IA
if "window.BWComandos" not in ler("assets/layout.js") or "BWComandos.achar" not in ler("assets/bw-agente.js"): problemas.append("BWComandos: falta a lista no layout.js ou a consulta no bw-agente.js")
if "fotos.html" in todos and re.search(r"\.upload\(|from\(\"user_data\"\)|fetch\(|BWSync\.(antesDeSalvar|registrarAgora)", todos["fotos.html"] + fotosjs):
    problemas.append("fotos.html/assets/fotos.js: o editor não pode enviar fotos para a nuvem (regra 24)")
# 05/12: RISADAS, PLATEIA E AMBIÊNCIAS (assets/ve-sons.js) — som feito por conta no aparelho: sem rede, conta, armazenamento nem arquivo de áudio
if os.path.exists("assets/ve-sons.js"):
    if re.search(r"fetch\(|XMLHttpRequest|localStorage|indexedDB|BWSync|supabase|https?://|\.mp3|\.ogg|new Audio", ler("assets/ve-sons.js")):
        problemas.append("assets/ve-sons.js: os sons da casa são sintetizados no aparelho — sem rede, conta, armazenamento ou arquivo de áudio (regras 178/209)")
    if re.search(r'"Risada"|"Gargalhada"|"Plateia rindo"|"Aeroporto"|"Festa"|"Restaurante"', ler("assets/ve-sons.js")):
        problemas.append("assets/ve-sons.js: voz humana sintetizada soa robótica (dono, 05/12) — risadas, plateia e lugares com gente vêm de assets/ve-sons-arquivos.js")
# 05/12: SONS EM ARQUIVO (ElevenLabs, criação da BW) — o arquivo só lista endereços de trends/sons; nada de conta, gravação ou outro domínio
if os.path.exists("assets/ve-sons-arquivos.js"):
    _sa = ler("assets/ve-sons-arquivos.js")
    if re.search(r"XMLHttpRequest|localStorage|indexedDB|BWSync|upload|method|POST", _sa) or _sa.count("fetch(") != 1 or [u for u in re.findall(r"https?://[^\"' ]+", _sa) if not u.startswith("https://zdtnetplvdonogmdvarx.supabase.co/storage/v1/object/public/trends/sons/")]:
        problemas.append("assets/ve-sons-arquivos.js: só pode listar arquivos de trends/sons (público, só leitura) — sem rede, conta ou outro endereço")
    if ler("video.html").find("assets/ve-sons-arquivos.js") < 0 or ler("video.html").find("assets/ve-sons-arquivos.js") > ler("video.html").find("assets/video-editor.js"):
        problemas.append("video.html: assets/ve-sons-arquivos.js precisa vir ANTES do video-editor.js")
if os.path.exists("assets/ve-sons.js"):
    if "assets/ve-sons.js" not in ler("video.html") or ler("video.html").find("assets/ve-sons.js") > ler("video.html").find("assets/video-editor.js"):
        problemas.append("video.html: assets/ve-sons.js precisa vir ANTES do video-editor.js (a lista SONS é montada ao carregar)")
# 24/11: MOTIONS do BW Reels no editor de vídeo (assets/ve-motions.js) — só desenho em canvas: nada de rede nem de conta
if os.path.exists("assets/ve-motions.js") and re.search(r"fetch\(|XMLHttpRequest|localStorage|indexedDB|BWSync|supabase", ler("assets/ve-motions.js")):
    problemas.append("assets/ve-motions.js: os motions do editor só desenham — sem rede, conta ou armazenamento")
# 16/11: AGENTE (assets/bw-agente.js) e LEITOR DE CONTAS (assets/bw-leitor.js) — só falam com a IA Brightway (bw-ia);
# o leitor manda à IA só o TEXTO tapado (tapar), nunca a imagem; o layout.js carrega o agente em todas as páginas
for arq in ["assets/bw-agente.js", "assets/bw-leitor.js"]:
    if not os.path.exists(arq):
        problemas.append(f"{arq} sumiu (agente/leitor de contas)"); continue
    js = ler(arq)
    for u in re.findall(r"https://[\w.-]+\.supabase\.co/functions/v1/[\w-]+", js):
        if not u.endswith("/bw-ia"):   # a pesquisa (bw-pesquisa) é montada a partir da FN e só recebe a PERGUNTA
            problemas.append(f"{arq}: chama {u} — o agente/leitor só pode usar a bw-ia")
    if "bw-ia-imagem" in js or "toDataURL" in js and "conferirIA" in js and "tapar(" not in js:
        problemas.append(f"{arq}: a IA do leitor recebe só texto tapado")
if os.path.exists("assets/bw-leitor.js") and "tapar(texto)" not in ler("assets/bw-leitor.js"):
    problemas.append("assets/bw-leitor.js: conferirIA precisa mandar tapar(texto) (sem CPF/CNPJ/CEP/telefone/e-mail)")
# 22/12: PESQUISA — a função só devolve fontes da BUSCA e o assistente manda só a pergunta; as parcelas do cartão moram num arquivo só
if "JSON.stringify({ pergunta:" not in ler("assets/bw-agente.js") or "function marcar(" not in ler("docs/supabase/functions/bw-pesquisa/index.ts"):
    problemas.append("PESQUISA do assistente: só a pergunta sai do aparelho e as fontes vêm da busca (marcar)")
if "BWCartao.montar" not in ler("assets/bw-agente.js") or "BWCartao.montar" not in ler("assets/lancamentos.js"):
    problemas.append("COMPRA NO CARTÃO: Lançamentos e assistente têm de usar as mesmas contas (assets/bw-cartao.js)")
if "bw-agente.js" not in ler("assets/layout.js"):
    problemas.append("assets/layout.js: não carrega o agente (assets/bw-agente.js)")
if "leitor.html" in todos and "assets/bw-leitor.js" not in todos["leitor.html"]:
    problemas.append("leitor.html: não carrega assets/bw-leitor.js")
# 16/11: ASSINAR COM CERTIFICADO (assets/bw-assinar.js) — o certificado e a senha nunca saem do aparelho: sem fetch/XHR/upload/
# supabase/BWSync/localStorage no módulo; senha em campo type=password; páginas que assinam carregam o módulo
assinjs = ler("assets/bw-assinar.js") if os.path.exists("assets/bw-assinar.js") else ""
if assinjs:
    if re.search(r"fetch\(|XMLHttpRequest|sendBeacon|\.upload\(|supabase|BWSync\.|localStorage|sessionStorage|WebSocket", assinjs):
        problemas.append("assets/bw-assinar.js: o certificado/senha não podem sair do aparelho nem ir para o localStorage (só IndexedDB bw_cert, opcional)")
    if 'type="password"' not in assinjs:
        problemas.append("assets/bw-assinar.js: o campo da senha precisa ser type=password")
    for p in ["propostas.html", "pdf.html"]:
        if p in todos and "assets/bw-assinar.js" not in todos[p]:
            problemas.append(f"{p}: não carrega assets/bw-assinar.js (botão de assinar com certificado)")
# 16/11: a IA CRIATIVA é a única saída para a internet do editor — só em assets/fotos-nuvem.js, só para a Edge Function bw-ia-imagem,
# sem Storage/user_data/BWSync e com confirmação da pessoa antes de enviar (fotos.js)
fnuv = ler("assets/fotos-nuvem.js") if os.path.exists("assets/fotos-nuvem.js") else ""
if fnuv:
    urls = set(re.findall(r"https://[^\"']+", fnuv))
    if urls - {"https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-ia-imagem"}:
        problemas.append(f"assets/fotos-nuvem.js: só pode falar com a Edge Function bw-ia-imagem ({urls})")
    if re.search(r"\.upload\(|user_data|antesDeSalvar|registrarAgora|storage", fnuv):
        problemas.append("assets/fotos-nuvem.js: não pode guardar nada na nuvem (Storage/user_data/BWSync)")
    if "confirm(" not in fotosjs.split("async function iaCriar")[1][:900] if "async function iaCriar" in fotosjs else True:
        problemas.append("assets/fotos.js: a IA criativa precisa pedir confirmação antes de enviar a foto")
# 16/11: CRIADOR IA — só fala com as Edge Functions bw-ia (textos) e, pelo fotos-nuvem.js, bw-ia-imagem; nada gravado na nuvem;
# foto só sai no modo "IA coloca a pessoa", com confirmação
pia = ler("assets/promptia.js") if os.path.exists("assets/promptia.js") else ""
if pia:
    # PROMPT IA (19/11): a imagem da trend só vai para a IA Brightway (bw-ia) e só depois de confirm(); a biblioteca grava em bw_trends (só ADM, RLS)
    if "confirm(" not in pia or "functions/v1/bw-ia" not in pia: problemas.append("assets/promptia.js: a imagem só pode ir para a bw-ia e depois de confirm()")
    if re.search(r"fetch\((?!FN_IA)", pia): problemas.append("assets/promptia.js: só pode chamar a Edge Function bw-ia (fetch(FN_IA…))")
    if "antesDeSalvar" in pia or "user_data" in pia: problemas.append("assets/promptia.js: o PROMPT IA não grava nada na conta do usuário")
rdir = ler("assets/reels-diretor.js") if os.path.exists("assets/reels-diretor.js") else ""
if rdir:
    # MODO DIRETOR (25/11): só texto vai para a IA, pela API do quadro (BWQuadroDir.ia → bw-ia); nada gravado na conta; trocar o quadro pede confirm()
    if re.search(r"fetch\(|XMLHttpRequest|https?://|BWSync|antesDeSalvar|user_data|\.upload\(", rdir): problemas.append("assets/reels-diretor.js: não fala com a internet nem com a conta (só pela API do quadro)")
    if "confirm(" not in rdir: problemas.append("assets/reels-diretor.js: trocar o quadro atual pelo roteiro precisa de confirm()")
    if "(?<" in rdir: problemas.append("assets/reels-diretor.js: regex com lookbehind quebra o Safari antigo")
pjs = ler("assets/personagens.js") if os.path.exists("assets/personagens.js") else ""
if pjs:
    if [u for u in re.findall(r"https?://[^\s\"']+", pjs) if "functions/v1/bw-ia" not in u]: problemas.append("assets/personagens.js: só pode chamar a Edge Function bw-ia")
    if "confirm(" not in pjs or "antesDeSalvar" in pjs or ".upload(" in pjs: problemas.append("assets/personagens.js: imagem com IA só com confirmação; nada vai para a conta")
if os.path.exists("assets/personagens-prontos.js") and re.search(r"fetch\(|XMLHttpRequest|localStorage|indexedDB", ler("assets/personagens-prontos.js")): problemas.append("assets/personagens-prontos.js: só lista os prontos (não busca nem grava nada)")
if os.path.exists("assets/bw-personagens.js") and re.search(r"fetch\(|XMLHttpRequest|supabase", ler("assets/bw-personagens.js")): problemas.append("assets/bw-personagens.js: a biblioteca de personagens não fala com a internet")
# 24/11: a única exceção é LER as fotos de amostra das prévias vivas (bucket público trends/amostras/, só imagem)
if os.path.exists("assets/video-editor.js") and re.search(r"fetch\(|XMLHttpRequest|supabase\.(?!co/storage/v1/object/public/trends/amostras/)|BWSync\.(?!cliente)|\.upload\(|https?://(?!zdtnetplvdonogmdvarx\.supabase\.co/storage/v1/object/public/trends/amostras/|fonts\.googleapis\.com/css2\?)", ler("assets/video-editor.js")): problemas.append("assets/video-editor.js: o editor de vídeo não envia nada (sem fetch, upload, conta nem endereço de fora)")

# 25/11: DECUPAGEM COM IA — a única saída do editor de vídeo para a internet é assets/bw-decupar.js → Edge Function bw-ia-video (Gemini),
# só depois do confirm() no editor; nada gravado na conta nem no Storage.
if os.path.exists("assets/bw-decupar.js"):
    _dc = ler("assets/bw-decupar.js")
    _urls = set(re.findall(r"https?://[^\s\"'`]+", _dc))
    if any("functions/v1/bw-ia-video" not in u for u in _urls): problemas.append(f"assets/bw-decupar.js: só pode falar com a Edge Function bw-ia-video ({_urls})")
    if re.search(r"\.storage|user_data|\.upload\(|BWSync\.(?!cliente)|antesDeSalvar|localStorage\.(?!getItem\(\"ui_minhas_ias\"\))", _dc): problemas.append("assets/bw-decupar.js: não pode guardar nada (conta, Storage ou aparelho) — quem guarda o resultado é o editor")
    if "confirm(" not in ler("assets/video-editor.js") or "BWDecupar.analisar" not in ler("assets/video-editor.js"): problemas.append("assets/video-editor.js: a decupagem precisa do confirm() antes de chamar BWDecupar.analisar")
# 05/12: LEGENDA AUTOMÁTICA — a outra saída do editor é assets/bw-legendas.js → Edge Function bw-ia (Whisper): só o SOM misturado, só depois do confirm(); nada guardado
if os.path.exists("assets/bw-legendas.js"):
    _lg = ler("assets/bw-legendas.js")
    if any("functions/v1/bw-ia" not in u or "bw-ia-" in u for u in set(re.findall(r"https?://[^\s\"'`]+", _lg))): problemas.append("assets/bw-legendas.js: só pode falar com a Edge Function bw-ia")
    if re.search(r"\.storage|user_data|\.upload\(|BWSync\.(?!cliente)|antesDeSalvar|localStorage|indexedDB", _lg): problemas.append("assets/bw-legendas.js: não pode guardar nada (conta, Storage ou aparelho)")
    if "BWLegendas.transcrever" not in ler("assets/video-editor.js") or "Vou mandar só o SOM" not in ler("assets/video-editor.js"): problemas.append("assets/video-editor.js: a legenda automática precisa do confirm() antes de BWLegendas.transcrever")
if os.path.exists("assets/bw-proxy.js") and re.search(r"fetch\(|XMLHttpRequest|supabase\.|BWSync\.|\.upload\(|https?://", ler("assets/bw-proxy.js")): problemas.append("assets/bw-proxy.js: o proxy é feito no aparelho e não pode enviar nada (PENTE FINO 182)")
# MOTOR FORA DA TELA (01/12/2026): lê e decodifica no aparelho, num Worker — nada de rede, conta nem armazenamento
for _mt in ("assets/ve-motor.js", "assets/ve-motor-worker.js"):
    if not os.path.exists(_mt): problemas.append(_mt + ": falta o motor de vídeo fora da tela (PENTE FINO 298)")
    elif re.search(r"fetch\(|XMLHttpRequest|supabase\.|BWSync\.|\.upload\(|https?://|localStorage|indexedDB", ler(_mt)): problemas.append(_mt + ": o motor só lê o arquivo do aparelho — sem rede, conta ou armazenamento")
if os.path.exists("video.html") and "assets/ve-motor.js" not in ler("video.html"): problemas.append("video.html: precisa carregar assets/ve-motor.js antes do video-editor.js (PENTE FINO 298)")
if os.path.exists("video.html") and "assets/bw-proxy.js" not in ler("video.html"): problemas.append("video.html: precisa carregar assets/bw-proxy.js (FAZER PROXY, PENTE FINO 182)")
# TELAS EM MOVIMENTO (20/11): fotos, vídeos e música ficam no aparelho — motor e editor sem rede, conta ou envio
for _f in ("assets/telas-motor.js", "assets/telas.js", "assets/album-motor.js", "assets/album.js"):
    if os.path.exists(_f) and re.search(r"fetch\(|XMLHttpRequest|supabase\.|BWSync\.(?!cliente)|\.upload\(|https?://", ler(_f)): problemas.append(_f + ": Telas em movimento não envia nada (sem fetch, upload, conta nem endereço de fora)")
# ESTÚDIO DE MOTION (20/11): o motor só desenha (nada de rede); o editor só fala com a IA Brightway (bw-ia) e nunca grava na conta
# 20/11: ferramentas/atalhos comuns dos editores — só interface; nada de rede, conta ou armazenamento
# 7.8g CONTROLE PELO CELULAR (21/11): só comando e tempo pelo canal de aviso (broadcast) — nada de banco, upload nem mídia
_bc = _arq("assets/bw-controle.js") if "_arq" in dir() else (open("assets/bw-controle.js",encoding="utf-8").read() if os.path.exists("assets/bw-controle.js") else "")
if _bc and re.search(r"fetch\(|XMLHttpRequest|\.from\(|\.upload\(|\.rpc\(|localStorage|indexedDB|captureStream|toDataURL\(\)|getImageData", _bc): problemas.append("assets/bw-controle.js: o controle pelo celular só pode mandar comando e tempo pelo canal (nada de banco, arquivo, imagem ou mídia)")
# 7.8h LAYOUT DE APP do editor de vídeo (22/11): só arruma a tela — nada de rede, conta, arquivo ou dado novo (só a preferência ui_ve_layout)
if os.path.exists("assets/ve-app.js") and re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|\.upload\(|indexedDB|https?://", open("assets/ve-app.js", encoding="utf-8").read()): problemas.append("assets/ve-app.js: o layout de app do editor só pode arrumar a tela (nada de rede, conta ou banco)")
if os.path.exists("video.html") and "assets/ve-app.js" in open("video.html", encoding="utf-8").read() and open("video.html", encoding="utf-8").read().find("assets/ve-app.js") > open("video.html", encoding="utf-8").read().find("assets/video-editor.js"): problemas.append("video.html: assets/ve-app.js precisa vir ANTES do video-editor.js (liga a classe ve-app antes do editor montar)")
# 7.8k (22/11) BIBLIOTECA INTEGRADA do motion: só LÊ o que existe nas outras ferramentas (nada de rede, conta, gravação)
if os.path.exists("assets/motion-biblio.js") and re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|localStorage|\.upload\(|\.salvar\(|\.guardar\(|indexedDB", ler("assets/motion-biblio.js")): problemas.append("assets/motion-biblio.js: a biblioteca integrada só lê (sem rede, conta nem gravação)")
if os.path.exists("motion.html") and "assets/motion-biblio.js" not in open("motion.html", encoding="utf-8").read(): problemas.append("motion.html: falta a biblioteca integrada (assets/motion-biblio.js)")
# 7.8i (22/11) Motion com cara de app no celular: mo-app.js só arruma a tela (nada de rede/conta) e vem ANTES do motion.js
if os.path.exists("assets/mo-app.js") and re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|\.upload\(|indexedDB|https?://", open("assets/mo-app.js", encoding="utf-8").read()): problemas.append("assets/mo-app.js: o layout de app do Motion não pode falar com a internet nem guardar dados")
_mh = open("motion.html", encoding="utf-8").read() if os.path.exists("motion.html") else ""
if _mh and ("assets/mo-app.js" not in _mh or _mh.find("assets/mo-app.js") > _mh.find("assets/motion.js")): problemas.append("motion.html: assets/mo-app.js precisa vir ANTES do assets/motion.js")
if os.path.exists("assets/bw-ferramentas.js") and re.search(r"fetch\(|XMLHttpRequest|supabase\.|BWSync|localStorage|indexedDB|\.upload\(", ler("assets/bw-ferramentas.js")): problemas.append("assets/bw-ferramentas.js: as ferramentas dos editores não podem usar rede, conta nem armazenamento")
# 7.8j CONVITE ANIMADO (22/11): bichinhos e efeitos só desenham (sem rede, conta nem armazenamento); a música e o vídeo ficam no aparelho
if os.path.exists("assets/convite-anim.js"):
    _ca = ler("assets/convite-anim.js")
    if re.search(r"fetch\(|XMLHttpRequest|createClient|BWSync|localStorage|indexedDB|\.upload\(", _ca) or [u for u in re.findall(r"https?://[^\"' ]+", _ca) if not u.startswith("https://zdtnetplvdonogmdvarx.supabase.co/storage/v1/object/public/trends/objetos/")]:
        problemas.append("assets/convite-anim.js: os bichinhos e efeitos do convite só podem desenhar e LER as imagens da biblioteca oficial (trends/objetos) — sem enviar nada")
if os.path.exists("criador.html") and "assets/convite-anim.js" not in ler("criador.html"): problemas.append("criador.html: falta assets/convite-anim.js (convite animado)")
# ESTÚDIO 3D (20/11): modelo, logo e foto ficam no aparelho; o site não chama nenhuma IA de 3D
if os.path.exists("assets/bw3d-motor.js") and re.search(r"fetch\(|XMLHttpRequest|supabase\.|BWSync|localStorage|indexedDB|\.upload\(|https?://", ler("assets/bw3d-motor.js")):
    problemas.append("assets/bw3d-motor.js: o motor 3D só desenha (sem rede, conta nem armazenamento)")
if os.path.exists("assets/bw3d.js"):
    _t3 = ler("assets/bw3d.js")
    if re.search(r"fetch\(|XMLHttpRequest|supabase\.|BWSync\.(?!cliente)|\.upload\(|antesDeSalvar", _t3):
        problemas.append("assets/bw3d.js: o Estúdio 3D não envia nada (modelo, logo e foto ficam no aparelho)")
    _ok3d = {"https://www.tripo3d.ai/", "https://www.meshy.ai/", "https://hyper3d.ai/", "https://3d.hunyuan.tencent.com/"}
    _fora3d = {u for u in re.findall(r"https?://[^\"'\s)]+", _t3) if not u.startswith("https://cdn.jsdelivr.net/npm/pdfmake@")} - _ok3d
    if _fora3d: problemas.append("assets/bw3d.js: endereco de fora nao permitido (" + ", ".join(sorted(_fora3d)) + ")")
# PLANO DO PROJETO (20/11): só lê a placa do próprio navegador — não manda nada para lugar nenhum
if os.path.exists("assets/bw3d-plano.js"):
    _pl = ler("assets/bw3d-plano.js")
    if re.search(r"fetch\(|XMLHttpRequest|supabase\.|BWSync|indexedDB|\.upload\(", _pl):
        problemas.append("assets/bw3d-plano.js: o plano do projeto só lê a máquina do usuário (sem rede nem envio)")
    _okbib = {"https://pixabay.com/pt/3d-models/", "https://www.mixamo.com/", "https://polyhaven.com/models"}
    _forabib = set(re.findall(r"https?://[^\"'\s)]+", _pl)) - _okbib
    if _forabib: problemas.append("assets/bw3d-plano.js: endereco de fora nao permitido (" + ", ".join(sorted(_forabib)) + ")")
    if "WEBGL_debug_renderer_info" not in _pl:
        problemas.append("assets/bw3d-plano.js: sem a leitura da placa de vídeo")
if os.path.exists("3d.html"):
    _h3 = ler("3d.html")
    for _n3 in ("assets/bw3d-motor.js", "assets/bw3d.js", "assets/bw3d-plano.js", "assets/reels-celular.js", "assets/bw-ferramentas.js", "assets/modos.js"):
        if _n3 not in _h3: problemas.append("3d.html: falta " + _n3)
for _p in ("video.html", "telas.html", "album3d.html", "colagem.html", "motion.html", "fotos.html", "3d.html"):
    if os.path.exists(_p) and "assets/bw-ferramentas.js" not in ler(_p): problemas.append(_p + ": editor sem as ferramentas/atalhos comuns (assets/bw-ferramentas.js) e sem a TELA FIXA")
if os.path.exists("assets/motion-motor.js") and re.search(r"fetch\(|XMLHttpRequest|supabase\.|BWSync|localStorage|indexedDB|\.upload\(", ler("assets/motion-motor.js")): problemas.append("assets/motion-motor.js: o motor de motion só desenha (sem rede, conta nem armazenamento)")
if os.path.exists("assets/motion.js"):
    _mo = ler("assets/motion.js")
    if re.search(r"XMLHttpRequest|supabase\.from|\.upload\(|antesDeSalvar|BWSync\.(?!cliente)", _mo) or len(re.findall(r"fetch\(", _mo)) != 1 or "functions/v1/bw-ia\"" not in _mo:
        problemas.append("assets/motion.js: o Estúdio de motion só chama a bw-ia (efeito por frase); nada vai para a conta")
crjs = ler("assets/criador.js") if os.path.exists("assets/criador.js") else ""
if crjs:
    urls = {u for u in re.findall(r"https://[^\"'\s)]+", crjs) if "supabase.co" in u}
    if urls - {"https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-ia"}:
        problemas.append(f"assets/criador.js: só pode chamar a Edge Function bw-ia ({urls})")
    if re.search(r"\.upload\(|user_data|antesDeSalvar|registrarAgora|\.storage", crjs):
        problemas.append("assets/criador.js: o Criador IA não pode guardar nada na nuvem")
    if "confirm(" not in crjs.split("async function criarIA")[1][:900] if "async function criarIA" in crjs else True:
        problemas.append("assets/criador.js: precisa pedir confirmação antes de mandar a foto para a IA")
    if "criador.html" in todos and "assets/fotos-nuvem.js" not in todos["criador.html"]:
        problemas.append("criador.html: não carrega assets/fotos-nuvem.js")
for p in ["equipe.html", "eventos.html"]:   # 16/11: PDF da equipe / dossiê juntam os anexos (pente fino 43)
    if p in todos and "assets/bw-anexos.js" not in todos[p]:
        problemas.append(f"{p}: não carrega assets/bw-anexos.js (os PDFs anexados não entram no relatório)")
for p in ["equipe.html", "eventos.html"]:   # 16/11: ALTERAR + CPF/CNH de colaboradores e clientes (pente fino 41)
    if p in todos and not all(x in todos[p] for x in ["data-colab-ed", "cbCNH", "data-cli-edit", "cCNH"]):
        problemas.append(f"{p}: colaboradores/clientes sem ✎ ALTERAR ou sem CNH")
if "fotos.html" in todos and "assets/fotos.js" not in todos["fotos.html"]:
    problemas.append("fotos.html: não carrega assets/fotos.js (o editor)")
# 7.8b IA no site: nenhuma chave de API de IA no código (Groq/OpenAI/Gemini/Anthropic) — IA na nuvem só por Edge Function
for p, t2 in todos.items():
    if re.search(r"(?<![\w-])(gsk_[A-Za-z0-9]{20,}|sk-(ant-|proj-)?[A-Za-z0-9_-]*\d[A-Za-z0-9_-]{18,}|AIza[0-9A-Za-z_-]{30,})", t2):
        problemas.append(f"{p}: chave de API de IA no código (vaza para qualquer visitante) — use Edge Function do Supabase")
# 7.8c AMBIENTES (20/11/2026, decisão do dono): MINHA EMPRESA (PJ) e MINHA CASA (PF) não se misturam
def _arq(n):
    return ler(n) if os.path.exists(n) else ""
_lj, _ag, _pn, _ix = _arq("assets/lancamentos.js"), _arq("assets/agenda.js"), todos.get("financeiro-painel.html", ""), todos.get("index.html", "")
if "DEST[dest].amb !== AMB" not in _lj or "NICHOS_AMB[AMB][n]" not in _lj or "DEST[k].amb === DEST[o.dest].amb" not in _lj:
    problemas.append("assets/lancamentos.js: sem a trava PJ × PF (lista, criar e mudar de lugar só dentro do ambiente)")
if "function montarCasa" not in _pn or 'id="fpAbas"' not in _pn or "if (PF) {" not in _pn:
    problemas.append("financeiro-painel.html: sem as abas PAINEL PJ | PAINEL PF com dados separados")
if "if (amb && ambDe(t) !== amb) return;" not in _ag or 'if (PF) ler("casa_contas")' not in _ag or 'if (PJ) ler("neg_eventos")' not in _ag:
    problemas.append("assets/agenda.js: a agenda não separa empresa e casa")
if 'id="ambPortal"' not in _ix or 'id="bwAgenda"' in _ix or "MOD['modules/agenda']" in _ix:
    problemas.append("index.html: o Início é o robô com as telas dos ecossistemas; a agenda fica em cada ambiente")
if _ix.count('class="hub-tela"') != 4 or "assets/portal.js" not in _ix or not all(('href="%s"' % h) in _ix for h in ("negocio.html", "casa.html", "marketing.html", "ferramentas.html")):
    problemas.append("index.html: faltam as 4 telas do Início (MEU NEGÓCIO, GESTÃO DE CASA, MARKETING, FERRAMENTAS) ou o assets/portal.js")
_pt = _arq("assets/portal.js")
if re.search(r"\b(fetch|XMLHttpRequest|localStorage|BWSync|supabase)\b", _pt):
    problemas.append("assets/portal.js: a página principal não lê nem grava dados (só gira as telas e abre o ecossistema)")
for _img in ("icons/robo-bw.webp", "icons/robo-bw-128.png"):
    if not os.path.exists(_img) or open(_img, "rb").read(4) not in (b"RIFF", b"\x89PNG"):
        problemas.append(f"{_img}: a imagem do robô sumiu ou não é binária")
for _p, _a in (("negocio.html", "pj"), ("casa.html", "pf")):
    _t = todos.get(_p, "")
    if '<html lang="pt-BR" data-amb="%s">' % _a not in _t or 'id="bwAgenda" data-amb="%s"' % _a not in _t or 'href="lancamentos.html?a=%s"' % _a not in _t \
            or 'href="financeiro-painel.html?a=%s"' % _a not in _t or "assets/agenda.js" not in _t or "assets/ambiente.js" not in _t:
        problemas.append(f"{_p}: página do ambiente incompleta (gere de novo: python3 docs/automacoes/gerar-ambientes.py)")
if 'href="downloads/BW-Setup.exe"' not in todos.get("baixar.html", "") or not os.path.exists("downloads/BW-Setup.exe") or open("downloads/BW-Setup.exe", "rb").read(2) != b"MZ":
    problemas.append("baixar.html: o botão de download do app BW (.exe) sumiu ou o instalador não está em downloads/")
# 7.8m MINHAS IAS (25/11/2026, decisão do dono): a chave de IA da PRÓPRIA pessoa fica SÓ no aparelho (ui_minhas_ias, ligada à conta),
# nunca na conta (user_data/BWSync), nunca no código; minhas-ias.js só fala com bw-ia-imagem/bw-ia-video (testar a chave);
# as pontes (fotos-nuvem.js, bw-decupar.js) só LEEM ui_minhas_ias e mandam a chave no cabeçalho do pedido; as funções não guardam.
_mi = _arq("assets/minhas-ias.js")
if not _mi or 'src="assets/minhas-ias.js' not in todos.get("config.html", ""):
    problemas.append("MINHAS IAS: falta assets/minhas-ias.js ou ele não está em config.html")
else:
    if [u for u in re.findall(r"https?://[^\s\"'`]+", _mi) if not re.search(r"functions/v1/(bw-ia-(imagem|video))?$|^https://(dash\.cloudflare\.com|aistudio\.google\.com)", u)]:
        problemas.append("assets/minhas-ias.js: só pode falar com bw-ia-imagem / bw-ia-video (e apontar para as páginas da Cloudflare e do Google)")
    if re.search(r"user_data|antesDeSalvar|BWSync\.(?!cliente)|\.upload\(|indexedDB|setItem\(\s*(?!CHAVE\b)", _mi) or 'var CHAVE = "ui_minhas_ias"' not in _mi:
        problemas.append("assets/minhas-ias.js: a chave fica só no aparelho (ui_minhas_ias) — nada na conta, no Storage ou em outra chave")
for _f, _cab in [("assets/fotos-nuvem.js", "x-bw-cf-token"), ("assets/bw-decupar.js", "x-bw-gemini")]:
    _t = _arq(_f)
    if _t and (_cab not in _t or re.search(r"localStorage\.(setItem|removeItem)", _t)):
        problemas.append(f"{_f}: só LÊ a chave da pessoa (ui_minhas_ias) e manda no cabeçalho {_cab}")
for _f in ["docs/supabase/functions/bw-ia-imagem/index.ts", "docs/supabase/functions/bw-ia-video/index.ts"]:
    _t = _arq(_f)
    if _t and ("chaveSua" not in _t or re.search(r"console\.log|\.insert\(|\.upsert\(", _t)):
        problemas.append(f"{_f}: a chave da pessoa é usada só no pedido (chaveSua) — sem log e sem gravar")
# 7.8n ASSISTENTE + TUTORIAIS COM AS TELAS DE VERDADE (25/11/2026, dono: "trocar o nome do Tio Cláudio para assistente… cada pessoa configura
# o nome"; "faça o tutorial fiel às páginas, tudo tem que ser como o real"). O nome sai de BWAssistente (layout.js, ui_assistente no aparelho);
# nenhuma página volta a escrever "Tio Cláudio"; meu-assistente.js não usa rede nem a conta; todo passo de tutorial NA Brightway tem as fotos de
# verdade (assets/tutoriais/quadros.js, gerado por docs/tutoriais/capturar.py) e as fotos existem (binárias, webp).
for _p, _t in todos.items():
    if re.search(r"Tio Cl[áa]udio|TIO CL[ÁA]UDIO", _t):
        problemas.append(f"{_p}: o robô agora se chama ASSISTENTE (ou o nome que a pessoa der em MEU ASSISTENTE) — não escrever \"Tio Cláudio\"")
_ma = _arq("assets/meu-assistente.js")
if "window.BWAssistente" not in lay or not _ma or not os.path.exists("meu-assistente.html"):
    problemas.append("MEU ASSISTENTE: falta BWAssistente no layout.js ou a página meu-assistente.html")
elif re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|indexedDB|user_data|\.upload\(", _ma):
    problemas.append("assets/meu-assistente.js: as escolhas do assistente ficam só no aparelho (ui_*) — nada de rede nem conta")
_tq = _arq("assets/tutoriais/quadros.js")
if not _tq:
    problemas.append("TUTORIAIS: falta assets/tutoriais/quadros.js (rode python3 docs/tutoriais/capturar.py)")
else:
    try:
        _Q = json.loads(_tq.split("=", 1)[1].strip().rstrip(";"))
        for _tid, _ps in _Q.items():
            for _pi, _l in _ps.items():
                for _f in _l:
                    _fp = os.path.join("assets", "tutoriais", _f["img"])
                    if not os.path.exists(_fp) or open(_fp, "rb").read(4) != b"RIFF":
                        problemas.append(f"TUTORIAIS: a foto {_fp} falta ou não é WEBP binária")
    except Exception as _e:
        problemas.append(f"TUTORIAIS: assets/tutoriais/quadros.js ilegível ({_e})")
# 7.8o PRESS KIT (25/11/2026, dono: "modelos padrões profissionais para o usuário criar o seu, gera PDF e editável"): presskit.html carrega
# assets/presskit.js; só os TEXTOS vão para a conta (mkt_presskit, em CHAVES); fotos e logo ficam no IndexedDB do aparelho (nada de upload/Storage);
# a única saída para a internet é a IA Brightway (bw-ia) e as fontes vêm do próprio site (assets/fontes, OFL); prévia, PDF e Word saem do mesmo modelo().
_pk = _arq("assets/presskit.js")
if not os.path.exists("presskit.html") or "assets/presskit.js" not in todos.get("presskit.html", ""):
    problemas.append("PRESS KIT: presskit.html sumiu ou não carrega assets/presskit.js")
elif re.search(r"\.upload\(|storage\.from|BWSync\.(subir|enviar)|XMLHttpRequest", _pk):
    problemas.append("assets/presskit.js: o envio das fotos é só pelo assets/presskit-nuvem.js (balde privado presskit-fotos)")
else:
    for _f in re.findall(r"fetch\(([^,)]+)", _pk):
        if _f.strip() not in ("FN_TXT", 'FN_TXT + "?lang=pt"', '"assets/fontes/" + arqs[i]'):   # ?lang=pt = a fala gravada vai para a transcrição da bw-ia (iPhone sem reconhecimento)
            problemas.append(f"assets/presskit.js: fetch para {_f.strip()} — a única saída é a IA Brightway (bw-ia)")
    for _ttf in ["Montserrat-500.ttf", "Montserrat-800.ttf", "PlayfairDisplay-400.ttf", "PlayfairDisplay-700.ttf"]:
        _fp = os.path.join("assets", "fontes", _ttf)
        if not os.path.exists(_fp) or open(_fp, "rb").read(4) != b"\x00\x01\x00\x00":
            problemas.append(f"PRESS KIT: a fonte {_fp} falta ou não é TTF binária")
    if not os.path.exists("assets/fontes/OFL.txt"):
        problemas.append("PRESS KIT: falta assets/fontes/OFL.txt (licença das fontes)")
# 7.8q PRESS KIT — LINK PÚBLICO (28/11/2026): kit.html só lê pela função bw_presskit_ver, sem supabase-js/bw-sync, textos por textContent
_kt = _arq("kit.html")
if _kt:
    if "supabase-js" in _kt or "bw-sync.js" in _kt or ".innerHTML = " in _kt.replace('pg.innerHTML = ""', ""):
        problemas.append("kit.html: a página pública só pode ler pelo RPC (sem supabase-js/bw-sync) e montar o texto com textContent")
    if "rpc/bw_presskit_ver" not in _kt: problemas.append("kit.html: deve ler só pela função bw_presskit_ver")
_pn = _arq("assets/presskit-nuvem.js")
if _pn:   # 28/11: fotos do press kit na pasta PRIVADA da conta — só o balde presskit-fotos, caminho <id da conta>/<press kit>/
    if re.search(r"from\(\s*[\"'](?!presskit-fotos)", _pn.replace("from(BALDE)", "")) or 'BALDE = "presskit-fotos"' not in _pn or "fetch(" in _pn:
        problemas.append("assets/presskit-nuvem.js: só pode usar o balde privado presskit-fotos (sem fetch)")
    if "uid + \"/\" + kitId" not in _pn: problemas.append("assets/presskit-nuvem.js: o caminho das fotos começa pelo id da conta (regra do banco)")
_pm = _arq("assets/presskit-mais.js")
if _pm and re.search(r"from\(\s*[\"'](?!bw_presskit_pub)[a-z_]+[\"']", _pm):
    problemas.append("assets/presskit-mais.js: só grava na tabela bw_presskit_pub")
# 7.8d MODOS DE APARÊNCIA (20/11/2026): modos.js no <head> de toda página; só preferências locais (ui_*); nada de rede
_mj, _cj = _arq("assets/modos.js"), _arq("assets/config.js")
for _p, _t in todos.items():
    if _p == "kit.html": continue   # página pública de um press kit: usa as cores DAQUELE press kit, não o modo de quem visita
    if "</head>" in _t and "assets/modos.js" not in _t.split("</head>")[0]:
        problemas.append(f"{_p}: sem assets/modos.js no <head> (a página não acompanha o modo de aparência escolhido)")
if re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|indexedDB|\.upload\(", _mj) or re.search(r"(get|set)Item\(\s*[\"']bw_", _mj + _cj):
    problemas.append("assets/modos.js / config.js: os modos só guardam preferências locais (ui_*); não usam rede nem mexem nos dados da conta")
if re.search(r"fetch\(|XMLHttpRequest|\.upload\(|\.from\(", _cj):
    problemas.append("assets/config.js: a imagem da marca é lida no aparelho — a página não envia nem grava nada na conta")
if 'href="config.html"' not in lay or not os.path.exists("assets/modos.css") or 'id="cfgModos"' not in todos.get("config.html", ""):
    problemas.append("CONFIGURAÇÕES: falta a engrenagem no layout.js, o assets/modos.css ou a lista de modos em config.html")
# 7.8g AVISO ÚNICO DO ECOSSISTEMA (23/11/2026, regra do dono): "um escrito simples no meio da tela,
# que some em seguida" — a MESMA caixa em todas as ferramentas (BWAviso do layout.js). Aviso de ação
# nunca é desenhado pela própria ferramenta, e nunca vira tutorial.
_lay = _arq("assets/layout.js")
if "window.BWAviso = mostrar" not in _lay:
    problemas.append("assets/layout.js: sem o BWAviso (o aviso único que todas as ferramentas usam)")
_bcss = _arq("assets/brightway.css")
if "#bwAviso" not in _bcss or ".bw-msg" not in _bcss:
    problemas.append("assets/brightway.css: sem o estilo do aviso único (#bwAviso) ou da mensagem de formulário (.bw-msg)")
for _f in sorted(glob.glob(os.path.join(RAIZ, "assets", "*.js")) + glob.glob(os.path.join(RAIZ, "*.html"))):
    _rel = os.path.relpath(_f, RAIZ); _s = _arq(_rel)
    for _m in re.finditer(r"function (aviso|toast|avisoPP)\((.*?)\) \{(.*?)\n", _s, re.S):
        _c = _m.group(3)
        if "BWAviso" in _c or ".aviso(" in _c: continue
        _some = "setTimeout" in _c and ("hidden = true" in _c or ".remove()" in _c or 'remove("vis")' in _c)
        if _some or ("createElement" in _c and "appendChild" in _c):
            problemas.append(f"{_rel}: aviso próprio em function {_m.group(1)}() — todo aviso de ação passa pelo BWAviso (regra 207)")
    for _m in re.finditer(r'(?:aviso|toast)\("([^"]{86,})"', _s):
        problemas.append(f'{_rel}: aviso comprido demais ("{_m.group(1)[:40]}…") — o aviso é uma frase curta, não um tutorial')

# 7.8f AMBIENTE ÚNICO (20/11/2026): a LINHA DO TEMPO é o centro; a biblioteca de criações nunca sai do aparelho
_bc = _arq("assets/bw-criacoes.js")
if re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|\.upload\(|\.from\(", _bc):
    problemas.append("assets/bw-criacoes.js: as criações ficam no aparelho (IndexedDB bw_criacoes) — nada de rede, upload nem conta")
if re.search(r"(get|set)Item\(\s*[\"']bw_", _bc):
    problemas.append("assets/bw-criacoes.js: só preferências locais (ui_*) — não mexe nos dados da conta")
_FERR_CRIA = {"motion.html": "motion", "telas.html": "telas", "album3d.html": "album", "colagem.html": "colagem", "3d.html": "d3", "fotos.html": "fotos", "criador.html": "criador", "reels.html": "reels", "video.html": "video"}
for _pg in _FERR_CRIA:
    if "assets/bw-criacoes.js" not in todos.get(_pg, ""):
        problemas.append(f"{_pg}: sem assets/bw-criacoes.js (a criação não chega na linha do tempo)")
_ve = _arq("assets/video-editor.js")
if 'id="veCriarLista"' not in todos.get("video.html", "") or "desenharFerramentas" not in _ve or "trazerCriacao" not in _ve:
    problemas.append("EDITOR DE VÍDEO: falta a caixa CRIAR PARA A LINHA DO TEMPO (veCriarLista) ou a entrada das criações")
if "data-editar" not in _ve or "editarNaOrigem" not in _ve:
    problemas.append("EDITOR DE VÍDEO: toda criação precisa do ✎ que reabre a ferramenta de origem e troca no lugar")
for _a, _id in (("assets/motion.js", "moExpBaixar"), ("assets/telas.js", "tlBaixar"), ("assets/album.js", "alBaixar"), ("assets/colagem.js", "fcPng"), ("assets/colagem.js", "fcVidBaixar"), ("assets/bw3d.js", "d3Baixar"), ("assets/criador.js", "btnPng"), ("assets/reels.js", "aquiBaixar")):
    if "BWCriacoes.aoLado(\"" + _id + "\"" not in _arq(_a):
        problemas.append(f"{_a}: sem o botão ➜ MANDAR PARA A LINHA DO TEMPO ao lado de #{_id}")
if 'data-k="linha"' not in _arq("assets/fotos.js"):
    problemas.append("assets/fotos.js: sem o ➜ LINHA DO TEMPO na aba SALVAR")

# 7.8r FOTO COLAGEM (28/11/2026): fotos e música só no IndexedDB bw_colagem — nada de rede, upload nem conta
_fc = _arq("assets/colagem.js")
if _fc: _fc = _fc.replace("https://zdtnetplvdonogmdvarx.supabase.co/storage/v1/object/public/trends/amostras/colagem/", "")   # fotos de exemplo: só leitura (regra 258)
if _fc and (re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|\.upload\(|antesDeSalvar|sendBeacon", _fc) or [u for u in re.findall(r"https://[^\"'\s)]+", _fc) if "pdf-lib@1.17.1" not in u and "/storage/v1/object/public/trends/amostras/colagem/" not in u]):
    problemas.append("assets/colagem.js: a FOTO COLAGEM não envia nada (só a biblioteca de PDF da CDN, carregada no toque)")
if _fc and not re.search(r'<label class="fc-bt[^"]*fc-imp"[^>]*>[^<]*<input type="file"', todos.get("colagem.html", "")):
    problemas.append("colagem.html: o ＋ PÔR FOTOS precisa ser um <label> com o input de arquivo por cima (iPhone, regra 203)")

# 7.8w FOTOS E DOCUMENTOS → PDF (30/11/2026): páginas, recorte e melhoria do texto no aparelho — nada sai; seletor por <label> (regra 203)
_pf = _arq("assets/pdf-fotos.js")
if not _pf or re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|\.upload\(|antesDeSalvar|sendBeacon|https?://", _pf):
    problemas.append("assets/pdf-fotos.js: falta ou passou a enviar algo (fotos → PDF é só no aparelho)")
if _pf and "position=\"relative\"" not in _pf.replace("'", '"') and 'style.position = "relative"' not in _pf:
    problemas.append("assets/pdf-fotos.js: o <label> do seletor precisa de position:relative (o input cobriria outros botões)")
if "assets/pdf-fotos.js" not in todos.get("pdf.html", ""): problemas.append("pdf.html: sem assets/pdf-fotos.js")
# 08/12: comprimir, PDF pesquisável e tarja — só no aparelho; a tarja refaz a página como imagem e CONFERE o resultado
# 08/12: redutor de ruído e retoque (manchas) — tudo no aparelho, código próprio
for _rn in ("assets/bw-ruido.js", "assets/fotos-retoque.js", "assets/fotos-local.js", "assets/fotos-recorte.js", "assets/bw-raw.js", "assets/bw-som-worklet.js"):
    _rt = _arq(_rn)
    if not _rt or re.search(r"fetch\(|XMLHttpRequest|https?://|BWSync|supabase|localStorage|indexedDB", _rt): problemas.append(_rn + ": falta ou passou a usar rede/conta/armazenamento (ruído e manchas são só contas no aparelho)")
# 08/12: REVELAR RAW — LibRaw-Wasm 1.6.0 em cópia LOCAL (assets/libraw), sem alteração; só é carregada quando a pessoa toca em REVELAR
import hashlib as _hl
for _ln, _lh in (("assets/libraw/index.js", "fba1f4545b794e85cf265468de59a8659648251c52ce03d20b23a7ff5fb237e5"), ("assets/libraw/worker.js", "f810cfcc8eb01a90b7dd0f28161f29185a8678c60909ba0ce16650f2692dcbc2"), ("assets/libraw/libraw.wasm", "8947f7e668e488461c3e9defe7007583aa8477b4886aa603b36b407f2f0846ff")):
    try:
        if _hl.sha256(open(os.path.join(RAIZ, _ln), "rb").read()).hexdigest() != _lh: problemas.append(_ln + ": arquivo diferente do pacote libraw-wasm 1.6.0 conferido (não editar; versão nova = conferir e trocar o selo aqui)")
    except Exception: problemas.append(_ln + ": falta (REVELAR O RAW depende dele)")
if "assets/libraw/index.js" not in (_arq("assets/bw-raw.js") or "") or "libraw" in todos.get("fotos.html", ""): problemas.append("bw-raw.js: a LibRaw tem de ser carregada só por import() no REVELAR, nunca por <script> na página")
if "assets/bw-ruido.js" not in todos.get("fotos.html", "") or "assets/fotos-retoque.js" not in todos.get("fotos.html", "") or "assets/bw-ruido.js" not in todos.get("video.html", ""): problemas.append("fotos.html/video.html: sem assets/bw-ruido.js ou fotos-retoque.js")
# 7.8y3 (23/12) GRAVADOR DE TELA: só no aparelho (nada de rede, conta ou gravação em disco do navegador)
for _g in ("assets/gravador.js", "assets/gravador-projetos.js", "assets/rec-bw.js", "assets/rec-camera.js"):
    _gv = _arq(_g)
    if not _gv or re.search(r"fetch\(|XMLHttpRequest|sendBeacon|https?://|supabase|BWSync|\.upload\(|localStorage", _gv.replace('localStorage.setItem(CH, ', "").replace('localStorage.getItem(CH)', "")): problemas.append(_g + ": falta ou passou a enviar algo (a gravação e os projetos ficam só no aparelho, no IndexedDB bw_gravacoes)")
# 7.8y2 (23/12) PDF — LER: leitor só no aparelho; a senha do PDF nunca é guardada; só lembra a página (ui_pdf_ler)
_pl = _arq("assets/pdf-ler.js")
if not _pl or re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|\.upload\(|indexedDB", _pl) or re.search(r"setItem\(\s*(?!\"ui_pdf_ler\")", _pl):
    problemas.append("assets/pdf-ler.js: falta ou passou a enviar/guardar algo (o leitor é só no aparelho e só lembra a página em ui_pdf_ler)")
if "assets/pdf-ler.js" not in todos.get("pdf.html", ""): problemas.append("pdf.html: sem assets/pdf-ler.js (aba LER)")
_pm = _arq("assets/pdf-mais.js")
if not _pm or re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|localStorage", _pm):
    problemas.append("assets/pdf-mais.js: falta ou passou a enviar/guardar algo (comprimir, pesquisável e tarja são só no aparelho)")
elif "conferir(" not in _pm or "embedJpg" not in _pm:
    problemas.append("assets/pdf-mais.js: a tarja precisa refazer a página como imagem e conferir o arquivo pronto")
if "assets/pdf-mais.js" not in todos.get("pdf.html", ""): problemas.append("pdf.html: sem assets/pdf-mais.js")

# 7.8x (30/11/2026) id de <style> criado por JS é único entre os arquivos: o bw-apps.js e o bw-assinar.js usavam "bwaCss" e a janela de assinar abria sem estilo
_ids_css = {}
for _f in sorted(glob.glob("assets/*.js")):
    for _i in set(re.findall(r'getElementById\("([\w-]+)"\)\)\s*return;\s*var \w+ = document\.createElement\("style"\)', open(_f, encoding="utf-8", errors="ignore").read())):
        _ids_css.setdefault(_i, []).append(_f)
for _i, _fs in _ids_css.items():
    if len(_fs) > 1: problemas.append("id de <style> repetido entre arquivos (um deixa o outro sem estilo): " + _i + " em " + ", ".join(_fs))

# 7.8t TRILHAS DA CASA (28/11/2026): músicas compostas no aparelho (sem direito autoral de terceiros) — só som, sem rede, conta nem arquivo de fora
_tr = _arq("assets/bw-trilhas.js")
if not _tr or re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|https?://|\.mp3|\.wav|localStorage", _tr):
    problemas.append("assets/bw-trilhas.js: falta ou deixou de ser só síntese no aparelho (nada de rede nem arquivo de música de fora)")
if "assets/bw-trilhas.js" not in todos.get("colagem.html", ""): problemas.append("colagem.html: sem assets/bw-trilhas.js (trilhas da casa do carrossel)")

# 22/12: NATAL E ANO NOVO da colagem — só desenho no aparelho (a fábrica vai inteira dentro do cartão interativo: nada de rede)
_cn = _arq("assets/colagem-natal.js")
if not _cn or re.search(r"fetch\(|XMLHttpRequest|https?://|BWSync|supabase|localStorage|indexedDB|sendBeacon", _cn): problemas.append("assets/colagem-natal.js: falta ou passou a usar rede/conta/armazenamento")
_ch = todos.get("colagem.html", "")
# 22/12: ESCOLINHA da colagem — a logo da pessoa fica só no aparelho; nenhuma foto de elenco no repositório (dono: "sem utilizar as pessoas")
_ce = _arq("assets/colagem-escolinha.js")
if not _ce or re.search(r"fetch\(|XMLHttpRequest|https?://|BWSync|supabase|sendBeacon", _ce): problemas.append("assets/colagem-escolinha.js: falta ou passou a usar rede/conta")
if not (0 < _ch.find("assets/colagem-natal.js") < _ch.find("assets/colagem-escolinha.js") < _ch.find("assets/colagem.js?")): problemas.append("colagem.html: a ordem é colagem-natal → colagem-escolinha → colagem")
if not (0 < _ch.find("assets/colagem-cel.js") < _ch.find("assets/colagem.js?")): problemas.append("colagem.html: assets/colagem-cel.js (layout do celular) vem antes do colagem.js")
_fg = open(os.path.join(RAIZ, "fotos.html"), encoding="utf-8").read()
if not (0 < _fg.find("assets/fotos-gesto.js") < _fg.find("assets/fotos.js?")): problemas.append("fotos.html: assets/fotos-gesto.js (folga dos dedos) vem antes do fotos.js")
if not (0 < _ch.find("assets/fotos-gesto.js") < _ch.find("assets/colagem-cel.js")): problemas.append("colagem.html: assets/fotos-gesto.js vem antes do colagem-cel.js")
if "data-mais" not in _arq("assets/colagem.js"): problemas.append("assets/colagem.js: o ＋ da foto precisa do input de arquivo por cima (iPhone, regra 433)")
if not (0 < _ch.find("assets/convite-anim.js") < _ch.find("assets/colagem-natal.js") < _ch.find("assets/colagem.js?")): problemas.append("colagem.html: a ordem é convite-anim → colagem-natal → colagem")
# 7.8u FOTO COLAGEM: figura própria não pode ter o nome de um ícone do convite-anim (A() escolhe o ícone e o balão virava um balão de festa)
_ca = _arq("assets/convite-anim.js") or ""
_figs = re.findall(r'\["([a-z]+)", "[^"]+"\]', (re.search(r"var FIGURAS = \[(.*?)\];", _fc or "", re.S) or [None, ""])[1]) if _fc else []
_colide = [f for f in _figs if f in ("fala", "bilhete", "rasgo") and re.search(r"\b" + f + r"\s*:", _ca)]
if _colide: problemas.append("assets/colagem.js: figura com o mesmo nome de um ícone do convite-anim: " + ", ".join(_colide))

# 7.8s GIRAR E VIRAR (28/11/2026): bloco comum em toda ferramenta que ajusta imagem; só desenha (sem rede nem conta)
_bg = _arq("assets/bw-girar.js")
if not _bg or re.search(r"fetch\(|XMLHttpRequest|supabase|BWSync|localStorage|indexedDB", _bg):
    problemas.append("assets/bw-girar.js: falta ou faz mais do que girar/virar (sem rede, conta nem armazenamento)")
for _pg in ("fotos.html", "video.html", "motion.html", "telas.html", "album3d.html", "criador.html", "colagem.html", "presskit.html"):
    if "assets/bw-girar.js" not in todos.get(_pg, ""): problemas.append(f"{_pg}: sem assets/bw-girar.js (girar 90/180, espelhar, virar e girar com os dedos)")

# 7.8v BW CENTRAL (29/11/2026): o BW APP (combo) e os apps separados. bw-apps.js e central.js só mostram/escondem (sem rede);
#   a lista instalada vai na CONTA (apps_inst em CHAVES); o layout carrega o catálogo; cada app tem ícone e manifesto próprios
_ba, _ce, _bs = _arq("assets/bw-apps.js"), _arq("assets/central.js"), _arq("assets/bw-sync.js") or ""
for _n, _t in (("assets/bw-apps.js", _ba), ("assets/central.js", _ce)):
    if not _t or re.search(r"fetch\(|XMLHttpRequest|supabase|https?://", _t): problemas.append(_n + ": falta ou fala com a internet (a BW CENTRAL só mostra/esconde)")
if '"apps_inst"' not in _bs: problemas.append("assets/bw-sync.js: apps_inst fora de CHAVES (a lista de apps instalados tem de ir na conta)")
if "bw-apps.js" not in (_arq("assets/layout.js") or ""): problemas.append("assets/layout.js: não carrega o catálogo da BW CENTRAL (bw-apps.js)")
for _pg in ("central.html", "bwapp.html"):
    if _pg not in todos: problemas.append(_pg + ": página da BW CENTRAL faltando")
if _ba:
    for _id in re.findall(r'\{ id: "([\w-]+)",', _ba):
        for _f in ("192.png", "512.png", "180.png", "icone.ico", "manifest.webmanifest"):
            if not os.path.exists(os.path.join("icons", "apps", _id, _f)): problemas.append(f"icons/apps/{_id}/{_f}: ícone/manifesto do app faltando (rodar o gerador de ícones)")

# 7.8y BW ACADEMIA IA (01/12/2026): aulas na lista (academia-aulas.js só dados), progresso na CONTA (acad_progresso em CHAVES,
#   gravado com antesDeSalvar), sem chamar IA nem internet; o app está no catálogo da BW e a página no menu.
_aa, _ac = _arq("assets/academia-aulas.js"), _arq("assets/academia.js")
if not _aa or re.search(r"fetch\(|XMLHttpRequest|localStorage|indexedDB", _aa): problemas.append("assets/academia-aulas.js: falta ou faz mais do que listar as aulas")
if not _ac or re.search(r"fetch\(|XMLHttpRequest|functions/v1", _ac): problemas.append("assets/academia.js: falta ou fala com a internet (a academia não chama IA)")
_aj = _arq("assets/academia-ajuda.js")
if not _aj or re.findall(r"functions/v1/[\w-]+", _aj) != ["functions/v1/bw-ia"] or re.search(r"localStorage|indexedDB|antesDeSalvar|BWSync\.(salvar|nuvem)", _aj):
    problemas.append("assets/academia-ajuda.js: a dúvida à IA só pode ir para a bw-ia e não mexe nos dados da conta")
# MATERIAIS DA ACADEMIA (13/12/2026): página pública de visitantes só lê as listas — sem rede, sem conta, sem guardar nada
for _mf in ("assets/materiais.js", "assets/academia-materiais.js"):
    _mt = _arq(_mf)
    if _mt and re.search(r"fetch\(|XMLHttpRequest|localStorage|indexedDB|BWSync|supabase|sendBeacon", _mt):
        problemas.append(f"{_mf}: materiais da Academia não usam rede, conta nem armazenamento")
# regra 457 (27/12): PDF falso de teste não pode ir para a pasta pública; todo PDF e ZIP da lista tem de existir de verdade
_dm = os.path.join(RAIZ, "materiais")
for _n in (sorted(os.listdir(_dm)) if os.path.isdir(_dm) else []):
    if _n.endswith((".pdf", ".zip")) and os.path.getsize(os.path.join(_dm, _n)) < 2000: problemas.append(f"materiais/{_n}: arquivo pequeno demais (sobra de teste?)")
for _n in re.findall(r'(?:pdf|kit): "(materiais/[^"]+)"', _arq("assets/academia-materiais.js") or ""):
    if not os.path.exists(os.path.join(RAIZ, _n)): problemas.append(f"assets/academia-materiais.js: {_n} está na lista e não existe")
_og = _arq("assets/bw-origem.js")
if not _og or re.findall(r"rest/v1/[\w/-]+", _og) != ["rest/v1/rpc/bw_origem_registrar"] or re.search(r"BWSync|createClient|indexedDB|sb_secret|service_role", _og):
    problemas.append("assets/bw-origem.js: a medição só chama bw_origem_registrar (contagem, sem conta)")
if re.search(r"<script[^>]+(supabase|bw-sync)", _arq("materiais.html")):
    problemas.append("materiais.html: página de visitantes não carrega supabase/bw-sync")
if _ac and "antesDeSalvar" not in _ac: problemas.append("assets/academia.js: o progresso tem de ser gravado com BWSync.antesDeSalvar")
if '"acad_progresso"' not in _bs: problemas.append("assets/bw-sync.js: acad_progresso fora de CHAVES (o progresso da academia vai na conta)")
if 'id: "academia"' not in (_ba or ""): problemas.append("assets/bw-apps.js: app BW ACADEMIA IA fora do catálogo")
if 'href: "academia.html"' not in (_arq("assets/layout.js") or ""): problemas.append("assets/layout.js: Academia IA fora do menu")

# 7.8cx CONEXÕES (10/12/2026): o cartão que vai para outra conta é montado SÓ por cartaoDe() em assets/bw-conexoes.js, campo a campo —
# nunca pode citar valor, cliente nem custos; a página escreve o que vem de outra conta só por esc().
_cx = open(os.path.join(RAIZ, "assets", "bw-conexoes.js"), encoding="utf-8").read() if os.path.exists(os.path.join(RAIZ, "assets", "bw-conexoes.js")) else ""
if _cx:
    _m = re.search(r"function cartaoDe\(e\) \{(.*?)\n  \}", _cx, re.S)
    if not _m: problemas.append("7.8cx conexões: não achei cartaoDe() em assets/bw-conexoes.js")
    else:
        _campos = set(re.findall(r"e\.(\w+)", _m.group(1)))
        _fora = _campos - {"nome", "data", "dataFim", "local", "montagem", "desmontagem", "hora", "status"}
        if _fora: problemas.append("7.8cx conexões: cartaoDe() leva campo que não pode sair da conta: " + ", ".join(sorted(_fora)))
    # etapa 2 (10/12): o cachê vai só pelo cartaoCache() — evento, data, pago, dia do pagamento (dataPag, regra do dono 11/12) e (se a conexão deixar) o valor DELE; nunca observação nem outros campos
    _mc = re.search(r"function cartaoCache\(p, mostra, nomeEv\) \{(.*?)\n  \}", _cx, re.S)
    if not _mc: problemas.append("7.8cx conexões: não achei cartaoCache() em assets/bw-conexoes.js")
    else:
        _fc = set(re.findall(r"\bp\.(\w+)", _mc.group(1))) - {"evento", "eventoId", "data", "pago", "dataPag", "valor"}
        if _fc: problemas.append("7.8cx conexões: cartaoCache() leva campo que não pode sair da conta: " + ", ".join(sorted(_fc)))
        if "mostra ?" not in _mc.group(1): problemas.append("7.8cx conexões: o valor do cachê precisa respeitar o 'mostrar valor' da conexão")
    if re.search(r"contratado|recebido|gastos|neg_fluxo|user_data|\.obs\b", _cx): problemas.append("7.8cx conexões: bw-conexoes.js cita dado financeiro que não pode sair da conta")
    # 11/12: lançar o cachê recebido nas contas de quem recebe mora em assets/bw-conexoes-lancar.js — só no aparelho, nunca rede/conta direta
    _cl = _arq("assets/bw-conexoes-lancar.js") or ""
    if not _cl or re.search(r"fetch\(|XMLHttpRequest|sendBeacon|\.rpc\(|\.from\(|supabase", _cl): problemas.append("7.8cx conexões: assets/bw-conexoes-lancar.js falta ou fala com a internet (lançar é só no aparelho)")
    if _cl and '"cx_"' not in _cl: problemas.append("7.8cx conexões: o lançamento do cachê precisa do id cx_<cartão> (nunca duas vezes)")
    _pg = open(os.path.join(RAIZ, "assets", "conexoes.js"), encoding="utf-8").read()
    for _l in _pg.split("\n"):
        for _v in re.findall(r"['\"] *\+ *((?:d|x|i|CONVITE)\.(?:nome_dono|nome_convidado|email_dono|email_convidado|local|hora|empresa|nome))\b", _l):
            problemas.append("7.8cx conexões: " + _v + " entra na tela sem esc() em assets/conexoes.js")

# 7.8mu MURAL DAS CONEXÕES (13/12/2026): o app nunca curte nem comenta por ninguém; o bw-mural.js só fala com a tabela bw_mural/bw_conexoes
# e com a bw-ia (sugestão de comentário); link de outra conta só entra na tela validado (linkOk) e com esc().
_mu = _arq("assets/bw-mural.js") or ""
if not _mu: problemas.append("7.8mu mural: falta assets/bw-mural.js")
else:
    if re.findall(r"functions/v1/[\w-]+", _mu) != ["functions/v1/bw-ia"]: problemas.append("7.8mu mural: a única função chamada é a bw-ia")
    if set(re.findall(r"\.from\(\"(\w+)\"\)", _mu)) - {"bw_mural", "bw_conexoes"}: problemas.append("7.8mu mural: só lê/grava bw_mural e lê bw_conexoes")
    if re.search(r"graph\.facebook|graph\.instagram|/comments|/likes", _mu): problemas.append("7.8mu mural: o app não curte nem comenta por ninguém")
    if "noopener" not in _mu or "linkOk" not in _mu: problemas.append("7.8mu mural: link de fora precisa de linkOk + rel=noopener")
if '"mkt_perfis"' not in _bs: problemas.append("assets/bw-sync.js: mkt_perfis fora de CHAVES (perfis que a pessoa acompanha)")

# 7.8z BACKUP NO APARELHO (01/12/2026): assets/bw-backup-local.js nunca usa rede nem a conta; nunca leva a sessão do login,
#   as chaves de IA (ui_minhas_ias) nem o certificado (bw_cert); login.html carrega o módulo e mostra a caixa.
_bl = _arq("assets/bw-backup-local.js")
if not _bl or re.search(r"fetch\(|XMLHttpRequest|sendBeacon|supabase\.co|BWSync|WebSocket", _bl): problemas.append("assets/bw-backup-local.js: falta ou fala com a internet/conta (o backup do aparelho não sai do aparelho)")
if _bl and not all(x in _bl for x in ("bw_cert", "ui_minhas_ias", "sb-")): problemas.append("assets/bw-backup-local.js: a lista do que NUNCA entra (sessão, chaves de IA, certificado) foi mexida")
_lg = _arq("login.html") or ""
if "assets/bw-backup-local.js" not in _lg or "lBackupLocal" not in _lg: problemas.append("login.html: sem o BACKUP NO APARELHO")

# 7.10 SEGURANÇA DAS PÁGINAS (23/11/2026, análise de segurança pedida pelo dono — docs/automacoes/seguranca-paginas.py)
#   a) toda página com a CSP (meta logo depois do charset); b) <script> de CDN com versão EXATA e selo integrity;
#   c) nenhuma biblioteca com falha conhecida (pdf.js < 4.2.67 → CVE-2024-4367; node-forge < 1.3.2; xlsx 0.18.x);
#   d) POLÍTICA DE USO no menu (layout.js) e a página existe.
for p, t in todos.items():
    if 'http-equiv="Content-Security-Policy"' not in t:
        problemas.append(f"{p}: sem CSP (rode python3 docs/automacoes/seguranca-paginas.py)")
    for tag in re.findall(r'<script\b[^>]*\bsrc="https://[^"]+"[^>]*>', t):
        if "integrity=" not in tag:
            problemas.append(f"{p}: biblioteca do CDN sem selo integrity: {tag[:90]}")
_codigo = {p: t for p, t in todos.items()}
for raiz, _, arqs in os.walk("assets"):
    for a in arqs:
        if a.endswith(".js"):
            _codigo[os.path.join(raiz, a)] = open(os.path.join(raiz, a), encoding="utf8", errors="replace").read()
for p, t in _codigo.items():
    for m in re.findall(r'cdn\.jsdelivr\.net/npm/((?:@[\w.-]+/)?[\w.-]+)@(\d+)/', t):
        problemas.append(f"{p}: biblioteca sem versão exata ({m[0]}@{m[1]}) — fixe a versão (x.y.z)")
    for v in re.findall(r'pdfjs-dist@(\d+)\.(\d+)\.(\d+)', t):
        if tuple(map(int, v)) < (4, 2, 67): problemas.append(f"{p}: pdf.js {'.'.join(v)} tem a falha CVE-2024-4367 (use ≥ 4.2.67)")
    for v in re.findall(r'node-forge@(\d+)\.(\d+)\.(\d+)', t):
        if tuple(map(int, v)) < (1, 3, 2): problemas.append(f"{p}: node-forge {'.'.join(v)} tem falhas conhecidas (use ≥ 1.3.2)")
    if "xlsx@0.18" in t: problemas.append(f"{p}: xlsx 0.18 tem falhas conhecidas (use o CDN do SheetJS 0.20.3+)")
# 7.10e (25/11/2026, guia "100 pontos de segurança"): anti-moldura (clickjacking) e referrer em TODA página; security.txt
#   publicado (_config.yml inclui .well-known) e longe de vencer (Expires precisa estar > 30 dias à frente).
for p, t in todos.items():
    if 'id="bwAntiMoldura"' not in t or "top.location.origin===location.origin" not in t:
        problemas.append(f"{p}: sem a proteção anti-moldura (rode python3 docs/automacoes/seguranca-paginas.py)")
    elif 'id="bwAntiMoldura" ' not in t and 'id="bwAntiMoldura">html{display:none!important}</style>' not in t and 'id="bwAntiMoldura">' in t:
        problemas.append(f"{p}: CSS da página dentro do <style id=bwAntiMoldura> — esse bloco é APAGADO ao abrir; o CSS some (25/11, press kit)")
    if '<meta name="referrer" content="strict-origin-when-cross-origin">' not in t:
        problemas.append(f"{p}: sem a política de referrer (rode python3 docs/automacoes/seguranca-paginas.py)")
if not os.path.exists(".well-known/security.txt"):
    problemas.append(".well-known/security.txt sumiu (contato para avisar falhas — RFC 9116)")
else:
    import datetime as _dt
    _st = ler(".well-known/security.txt")
    _m = re.search(r"^Expires:\s*(\d{4}-\d{2}-\d{2})", _st, re.M)
    if "Contact:" not in _st or not _m:
        problemas.append("security.txt sem Contact ou Expires")
    elif _dt.date.fromisoformat(_m.group(1)) < _dt.date.today() + _dt.timedelta(days=30):
        problemas.append(f"security.txt vence em {_m.group(1)} — renove o Expires (até 1 ano à frente)")
if ".well-known" not in ler("_config.yml"):
    problemas.append("_config.yml precisa incluir .well-known (senão o GitHub Pages não publica o security.txt)")
if "politica.html" not in ler("assets/layout.js") or "POLÍTICA DE USO" not in ler("assets/layout.js"):
    problemas.append("layout.js: POLÍTICA DE USO sumiu do menu")
if "seguranca.html" not in ler("assets/layout.js") or "SEGURANÇA E DADOS" not in ler("assets/layout.js"):
    problemas.append("layout.js: SEGURANÇA E DADOS sumiu do menu (página dedicada aos dados, compartilhamentos e testes)")
if "bw-escudo--topo" not in ler("assets/layout.js") or "bw-escudo--menu" not in ler("assets/layout.js"):
    problemas.append("layout.js: o ESCUDO de segurança ao lado do LOGADO (topo e menu) sumiu")

# 7.9 páginas com o visual novo (menu lateral) — exceto as de propósito
SEM_MENU = {"pro.html", "materiais.html", "controle.html", "rec-ver.html", "bwapp.html", "login.html", "cadastro.html", "pedido.html", "contador.html", "kit.html", "baixar.html", "downloads.html", "privacidade.html", "termos.html", "politica.html", "financeiro-painel.html", "investimentos-painel.html", "app.html", "financeiro.html", "fluxo.html", "custos.html"}
for p, t in todos.items():
    if p not in SEM_MENU and "assets/layout.js" not in t:
        problemas.append(f"{p}: sem o visual novo (não carrega assets/layout.js)")

# 7.11 (27/12, regra 453) socorro que recarrega por fonte de fora bloqueada; "revoke ... from public" que esquece o visitante (anon)
if "a.sheet.cssRules.length" not in ler("login.html") or "window.__bwRec)return" not in ler("login.html"):
    problemas.append("login.html: o socorro voltou a recarregar a página com o link de esqueci a senha na mão (rode seguranca-paginas.py)")
for _f in sorted(glob.glob("docs/sql/*.sql")):
    if os.path.basename(_f) < "2026-12-27": continue          # os antigos já foram rodados
    _s = open(_f, encoding="utf-8").read()
    for _x in re.finditer(r"revoke (?:all|execute) on function public\.(\w+)\([^)]*\) from ([^;]+);", _s, re.I):
        if "anon" not in _x.group(2) and not re.search(r"grant execute on function public\." + _x.group(1) + r"\([^)]*\) to [^;]*anon", _s, re.I):
            problemas.append(f"{_f}: {_x.group(1)} — 'from public' não tira do visitante; escreva 'from public, anon'")

# 7.12 (27/12, regra 455) duas etapas no servidor: tabela nova da conta nasce com a regra "duas etapas"; função que age pela conta usa bw_uid()
for _f in sorted(glob.glob("docs/sql/*.sql")):
    if os.path.basename(_f) < "2026-12-27-e": continue        # de 27/12 (parte 2) para trás: já travados pelo próprio pacote
    _s = re.sub(r"--[^\n]*", "", open(_f, encoding="utf-8").read())
    for _t in re.findall(r"create table (?:if not exists )?public\.(\w+)", _s, re.I):
        if "auth.uid()" in _s and not re.search(r'"duas etapas" on public\.' + _t + r"\b", _s):
            problemas.append(f"{_f}: tabela {_t} sem a regra 'duas etapas' (regra 455)")
    for _m in re.finditer(r"create or replace function public\.(\w+)(.*?)\$\$(.*?)\$\$", _s, re.I | re.S):
        if "security definer" in _m.group(2).lower() and "returns trigger" not in _m.group(2).lower() and "auth.uid()" in _m.group(3) and _m.group(1) not in ("bw_uid", "bw_sessao_forte"):
            problemas.append(f"{_f}: {_m.group(1)} usa auth.uid(); use public.bw_uid() (regra 455)")

# relatório
print("VIGIA DO BRIGHTWAY")
print(f"{len(PAGINAS)} páginas conferidas.")
for a in avisos:
    print("⚠️  " + a)
if problemas:
    print(f"\n❌ {len(problemas)} problema(s):")
    for x in problemas:
        print(" - " + x)
    with open(os.environ.get("VIGIA_SAIDA", "/tmp/vigia.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join("- " + x for x in problemas))
    sys.exit(1)
print("✅ Tudo certo.")
