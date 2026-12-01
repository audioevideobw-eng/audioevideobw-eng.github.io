#!/usr/bin/env python3
"""TUTORIAIS com as TELAS DE VERDADE (25/11/2026, dono: "faça o tutorial fiel às páginas, tudo tem que ser como o real").
Abre cada página da Brightway no tamanho de celular (390 × 766, a tela do celular do tutorial), logada numa conta de EXEMPLO
("Produtora Exemplo", os mesmos dados do manual), faz o caminho de cada passo (tocar, rolar, digitar) e fotografa cada momento,
guardando onde fica o botão tocado. Sai em assets/tutoriais/*.webp + assets/tutoriais/quadros.js (window.BW_TUT_QUADROS).
Telas de sites de terceiros (Cloudflare, Google) NÃO são fotografadas: continuam desenhadas, com o aviso "tela ilustrativa".
Uso (na raiz): python3 docs/tutoriais/capturar.py [id-do-tutorial ...]"""
import io, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "manual"))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "testes"))
import _sem_sri  # noqa  (o supabase simulado não bate com o selo de integridade)
import telas as T                          # servidor, rota (stubs) e SEED da Produtora Exemplo
from playwright.sync_api import sync_playwright
from PIL import Image

RAIZ = T.RAIZ; SAI = os.path.join(RAIZ, "assets", "tutoriais"); T.PORTA = 8797
W, H = 390, 766
# sessão de EXEMPLO (só na captura): o stub do supabase devolve um usuário logado, para a tela mostrar LOGADO e as áreas de conta
STUB_LOGADO = T.STUB_SB.replace("getSession:async()=>({data:{session:null}})",
    "getSession:async()=>({data:{session:{access_token:'demo',user:{id:'demo',email:'exemplo@produtoraexemplo.com',user_metadata:{full_name:'Produtora Exemplo'},app_metadata:{provider:'email'},created_at:'2026-01-10'}}}})").replace(
    "getUser:async()=>({data:{user:null}})", "getUser:async()=>({data:{user:{id:'demo',email:'exemplo@produtoraexemplo.com'}}})").replace(
    "not(){return q},", "not(){return q},range(){return q},insert(){return q},upsert(){return q},update(){return q},delete(){return q},maybeSingle(){return Promise.resolve({data:null,error:null})},single(){return Promise.resolve({data:null,error:null})},").replace(
    "from(){return q},", "from(){return q},channel(){const ch={on(){return ch},subscribe(){return ch},send(){},unsubscribe(){}};return ch},removeChannel(){},")   # 29/11: o PAINEL FINANCEIRO usa maybeSingle/range/channel

# REGRA (dono, 25/11): o exemplo de cada tutorial mostra o RESULTADO REAL do que o passo pede.
# foto-ia: pessoa INVENTADA criada pela IA da plataforma (modo pers) + o resultado REAL da bw-ia-imagem para "cabelo cacheado ruivo"
# (gerados em 25/11 na conta ADM; docs/tutoriais/exemplos/). A captura entrega exatamente essa resposta da IA.
EXEMPLOS = os.path.join(RAIZ, "docs", "tutoriais", "exemplos")
FOTO_PESSOA = os.path.join(EXEMPLOS, "foto-ia-antes.webp")
def _ia_img():
    im = Image.open(os.path.join(EXEMPLOS, "foto-ia-depois.webp")).convert("RGB")
    bio = io.BytesIO(); im.save(bio, "JPEG", quality=90); import base64; return base64.b64encode(bio.getvalue()).decode()
# decupar: o que a IA devolve para CADA take de exemplo, descrevendo o que o take mostra de verdade (anúncio 13 s, depoimento 11 s)
DECUP_TAKE = {
  13: {"resumo": "Anúncio animado da festa de sábado", "modelo": "exemplo", "trechos": [
    {"ini": 0.3, "fim": 3.6, "tipo": "detalhe", "nota": 5, "desc": "chamada SÁBADO TEM! em neon", "fala": ""},
    {"ini": 3.8, "fim": 6.8, "tipo": "detalhe", "nota": 4, "desc": "data e local: 20/12 às 21h", "fala": ""},
    {"ini": 7.0, "fim": 11.2, "tipo": "detalhe", "nota": 4, "desc": "atrações: DJ, telão de LED e transmissão", "fala": ""},
    {"ini": 11.4, "fim": 13.0, "tipo": "detalhe", "nota": 5, "desc": "chamada final: garanta o seu ingresso", "fala": ""}]},
  11: {"resumo": "Depoimento de cliente com estrelas", "modelo": "exemplo", "trechos": [
    {"ini": 0.0, "fim": 1.6, "tipo": "ruim", "nota": 1, "desc": "estrelas ainda entrando, tela quase vazia", "fala": ""},
    {"ini": 1.8, "fim": 6.4, "tipo": "detalhe", "nota": 5, "desc": "depoimento com cinco estrelas", "fala": ""},
    {"ini": 6.6, "fim": 8.6, "tipo": "detalhe", "nota": 3, "desc": "nome e cargo do cliente", "fala": ""},
    {"ini": 8.8, "fim": 10.6, "tipo": "detalhe", "nota": 4, "desc": "chamada: peça um orçamento", "fala": ""}]}}
# assistente de texto: resposta REAL da bw-ia (25/11, conta ADM, assistente.html#legenda, Instagram, descontraído) para o tema do exemplo
LEGENDA = ("🚀 A convenção de vendas da Produtora Exemplo bombou em BH!  \nMais de 800 pessoas conectadas ao vivo 🎉  \n"
           "Capturamos tudo com 3 câmeras e telão de LED 📺  \nEnergia, networking e resultados em tempo real 🎥  \n"
           "Quer a mesma experiência no seu evento? Peça orçamento no direct ou WhatsApp.  \n\n"
           "#TransmissãoAoVivo #EventosCorporativos #BH #ProdutoraExemplo #LiveStreaming")
TEMA_LEGENDA = "Transmissão ao vivo da convenção de vendas da Produtora Exemplo em BH: 800 pessoas, 3 câmeras e telão de LED"
LIBS = os.environ.get("BW_LIBS_PDF", "/tmp/libs")   # pdf-lib 1.17.1 e pdfjs-dist 4.10.38 (npm), servidos no lugar do CDN só na captura
RECIBOS = [os.path.join(EXEMPLOS, f"recibo-{i}.jpg") for i in (1, 2, 3)]
ORCAMENTO = os.path.join(EXEMPLOS, "orcamento.pdf"); CONTRATO = os.path.join(EXEMPLOS, "contrato.pdf"); LOGO = os.path.join(EXEMPLOS, "logo-exemplo.png")
PF_BASE = [("abrir", "pdf.html#fotos"), ("arquivo", "#fArq", RECIBOS), ("espera", 1500)]
PF_ED = PF_BASE + [("rolar", ".pf-folha"), ("toque", ".pf-folha"), ("espera", 700)]
SP_BASE = [("abrir", "pdf.html#separar"), ("arquivo", "#sArq", [CONTRATO]), ("espera", 1500)]
MK_BASE = [("abrir", "pdf.html#marca"), ("arquivo", "#mArq", [ORCAMENTO]), ("espera", 1500), ("js", "localStorage.removeItem('ui_pdf_marca')")]

# MODO DIRETOR: respostas REAIS da IA da plataforma (26/11, conta do dono, bw-ia nível inteligente + bw-ia-imagem) para a ideia do exemplo,
# na ordem em que vieram: roteiro → textos das imagens → 4 imagens → pedido de mudança → textos de novo → imagem nova da cena 2.
DIR_IDEIA = ("Aftermovie da convenção anual de vendas de uma cooperativa: 600 pessoas num centro de convenções, palco com telão de LED, "
             "premiação dos melhores vendedores e show no encerramento.")
DIR_MUD = "A cena 2 acontece à noite, com o hall iluminado em azul"
DIR_ROT = {"titulo": "Aftermovie Convenção de Vendas", "personagem": None, "lugares": ["Centro de convenções vazio, estrutura de montagem e luzes", "Hall de entrada com público animado", "Palco com telão LED e bancada de premiação", "Área de catering com comida, decoração e sorrisos"],
  "cenas": [{"texto": "Montagem finalizada, luzes se acendem, plano aberto mostrando o centro de convenções.", "fala": "Bem-vindos à Convenção!", "lugar": 0},
            {"texto": "Público de 600 pessoas entra animado, câmera na mão captura a energia contagiante.", "fala": "A energia está alta!", "lugar": 1},
            {"texto": "Premiação dos melhores vendedores no palco, telão LED ilumina, contraluz destaca os vencedores.", "fala": "Parabéns aos campeões!", "lugar": 2},
            {"texto": "Close em sorrisos, pratos gourmet e decoração vibrante, celebrando o sucesso.", "fala": "", "lugar": 3}], "final": "Junte-se ao próximo sucesso!"}
DIR_ARTE1 = {"gancho": "A magia da convenção começa!", "cenas": [{"prompt": "Wide angle of empty convention center, lights turning on, bright ambient lighting", "fala": "Bem-vindos à Convenção!"},
  {"prompt": "Handheld camera follows enthusiastic crowd of 600 entering hall, dynamic movement, warm lighting", "fala": "A energia está alta!"},
  {"prompt": "Backlit stage with LED screen glowing, award podium, winners highlighted, dramatic lighting", "fala": "Parabéns aos campeões!"},
  {"prompt": "Close-up of smiling faces, gourmet dishes, vibrant décor, soft colorful lighting", "fala": "Brindamos ao sucesso e à boa comida!"}],
  "legenda": "Confira os momentos inesquecíveis da nossa convenção: energia, celebração e sucesso dos melhores vendedores."}
DIR_MUDOU = {"cenas": [{"n": 2, "texto": "À noite, o hall iluminado em azul recebe o público de 600 pessoas animado, câmera na mão captura a energia contagiante.", "fala": "A energia está alta!"}], "final": None, "personagem": None}
DIR_ARTE2 = {"gancho": "A magia da convenção começa", "cenas": [{"prompt": "Wide shot of empty convention center interior as assembly lights flare on", "fala": "Bem-vindos à Convenção!"},
  {"prompt": "Handheld camera moves through blue-lit hall filled with lively crowd", "fala": "A energia está alta!"},
  {"prompt": "Stage with LED screen glowing, backlit winners receiving awards", "fala": "Parabéns aos campeões!"},
  {"prompt": "Close-up of smiling faces, gourmet plates and vibrant decorations", "fala": "Sorrisos e sabores celebram nosso sucesso!"}],
  "legenda": "Confira os melhores momentos da nossa convenção: luzes, energia, premiações e celebrações gastronômicas."}
def _dir_ia(corpo):
    """Qual resposta real da bw-ia o MODO DIRETOR recebe, pelo pedido que a página mandou."""
    if "diretor de vídeos curtos" in corpo: return DIR_ROT
    if "Recebe o roteiro atual" in corpo: return DIR_MUDOU
    if "diretor de arte de Reels" in corpo and "convenç" in corpo.lower(): return DIR_ARTE2 if "azul" in corpo else DIR_ARTE1
    return None

# TRANSCRIÇÃO: resposta REAL da bw-ia (30/11, conta do dono) para o áudio de exemplo recado-da-equipe.mp3 (narração gravada do dono, 12,6 s)
TRANSC_RESP = {"texto": " Olá, eu sou o Marcos da Brightway e vou te ensinar a lançar um gasto ou um recebimento. Primeiro, em minha empresa, toque em lançamentos PJ. Em minha casa é lançamentos PF. Empresa e casa nunca se misturam.",
  "trechos": [{"i": 0, "f": 4.74, "t": " Olá, eu sou o Marcos da Brightway e vou te ensinar a lançar um gasto ou um recebimento."}, {"i": 4.86, "f": 7.78, "t": " Primeiro, em minha empresa, toque em lançamentos PJ."},
              {"i": 8.26, "f": 10.22, "t": " Em minha casa é lançamentos PF."}, {"i": 10.48, "f": 12.52, "t": " Empresa e casa nunca se misturam."}]}
# PERSONAGENS: as 2 respostas REAIS do agente (30/11, conta do dono) para as frases do exemplo; a imagem real é exemplos/bitinho.webp
PERS_RESP = [
  {"tipo": "ficha", "nome": "", "papel": "mascote da produtora de eventos", "aparencia": "robô pequeno, corpo compacto, cor azul‑marinho com detalhes dourados, olhos luminosos", "roupa": "sem roupa, mas com detalhes dourados no corpo e segurando uma câmera de vídeo", "personalidade": "simpático, animado, adora festas, expressão alegre", "estilo": "desenho cartoon 2D colorido", "prompt": "full body character, front view, plain light background, a small friendly navy blue robot with golden details, holding a video camera, cheerful expression, cartoon 2D style, no text", "resposta": "Montei o mascote robô simpático para sua produtora.", "pergunta": "Qual nome você quer dar ao mascote?"},
  {"tipo": "ficha", "nome": "Bitinho", "papel": "mascote da produtora de eventos", "aparencia": "robô pequeno, corpo compacto, cor azul‑marinho com detalhes dourados, olhos luminosos", "roupa": "sem roupa, mas com detalhes dourados no corpo e segurando uma câmera de vídeo", "personalidade": "simpático, animado, adora festas, expressão alegre", "estilo": "desenho cartoon 2D colorido", "prompt": "full body character, front view, plain light background, a small friendly navy blue robot with golden details, holding a video camera, cheerful expression, cartoon 2D style, no text", "resposta": "Montei o Bitinho, mascote robô simpático da sua produtora.", "pergunta": "Quer acrescentar algum acessório ou detalhe extra ao Bitinho?"}]
def _pers(corpo):
    return PERS_RESP[1] if "Bitinho" in corpo else PERS_RESP[0]
def _dir_img(corpo):
    """A imagem REAL que a IA criou para cada cena, achada pelo prompt em inglês que a página manda."""
    c = corpo.lower()
    if "navy blue robot" in c:
        im = Image.open(os.path.join(EXEMPLOS, "bitinho.webp")).convert("RGB"); bio = io.BytesIO(); im.save(bio, "JPEG", quality=90); import base64; return base64.b64encode(bio.getvalue()).decode()
    for chave, nome in (("blue-lit", "diretor-c2-noite"), ("empty convention", "diretor-c1"), ("crowd", "diretor-c2-dia"), ("led screen", "diretor-c3"), ("close-up", "diretor-c4")):
        if chave in c:
            im = Image.open(os.path.join(EXEMPLOS, nome + ".webp")).convert("RGB").resize((576, 1024), Image.LANCZOS)
            bio = io.BytesIO(); im.save(bio, "JPEG", quality=90); import base64; return base64.b64encode(bio.getvalue()).decode()
    return None

def quadro_arquivo(caminho, nome, destino, ultimas=0):
    """O ÚLTIMO quadro de um passo que baixa um arquivo: o ARQUIVO DE VERDADE aberto (páginas do PDF), regra 236."""
    import subprocess, tempfile, glob as _g
    tmp = tempfile.mkdtemp()
    subprocess.run(["pdftoppm", "-r", "110", "-png", caminho, os.path.join(tmp, "p")], check=True)
    pags = [Image.open(f).convert("RGB") for f in sorted(_g.glob(os.path.join(tmp, "p*.png")))]
    total = len(pags)
    if ultimas > 0: pags = pags[-ultimas:]
    elif ultimas < 0: pags = pags[:-ultimas]
    from PIL import ImageDraw, ImageFont, ImageFilter
    E = 2; Wc, Hc = W * E, H * E
    im = Image.new("RGB", (Wc, Hc), (11, 18, 34)); d = ImageDraw.Draw(im)   # azul-marinho da marca (regra 237)
    fb = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15 * E); fn = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12 * E)
    d.rectangle([0, 0, Wc, 58 * E], fill=(14, 27, 51)); d.rectangle([0, 58 * E, Wc, 58 * E + 3], fill=(232, 181, 74))
    d.text((16 * E, 12 * E), "📄 " + nome if False else nome, font=fb, fill=(240, 240, 240))
    d.text((16 * E, 33 * E), f"PDF pronto · {total} página" + ("s" if total > 1 else "") + (f" · mostrando a página {total}" if ultimas == 1 and total > 1 else "") + ((" · mostrando a 1ª" if len(pags) == 1 else f" · as {len(pags)} primeiras") if ultimas < 0 and total > len(pags) else ""), font=fn, fill=(62, 207, 142))
    topo = 70 * E; esp = 12 * E; area_h = Hc - topo - 16 * E
    n = len(pags); larg = Wc - 60 * E
    alt_tot = sum(p.height * larg / p.width for p in pags) + esp * (n - 1)
    k = min(1, area_h / alt_tot); larg = int(larg * k)
    y = topo
    for p in pags:
        h = int(p.height * larg / p.width); x = (Wc - larg) // 2
        sombra = Image.new("RGBA", (larg + 40, h + 40), (0, 0, 0, 0)); ImageDraw.Draw(sombra).rectangle([20, 24, larg + 20, h + 24], fill=(0, 0, 0, 150))
        sombra = sombra.filter(ImageFilter.GaussianBlur(10)); im.paste(sombra, (x - 20, y - 20), sombra)
        im.paste(p.resize((larg, h), Image.LANCZOS), (x, y)); y += h + esp
    im.save(destino, "WEBP", quality=80, method=6)

def quadro_imagem(caminho, nome, destino):
    """O ÚLTIMO quadro de um passo que baixa uma IMAGEM: a imagem de verdade, inteira, na moldura da marca (regra 236/237)."""
    from PIL import ImageDraw, ImageFont, ImageFilter
    E = 2; Wc, Hc = W * E, H * E
    im = Image.new("RGB", (Wc, Hc), (11, 18, 34)); d = ImageDraw.Draw(im)
    fb = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15 * E); fn = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12 * E)
    d.rectangle([0, 0, Wc, 58 * E], fill=(14, 27, 51)); d.rectangle([0, 58 * E, Wc, 58 * E + 3], fill=(232, 181, 74))
    p = Image.open(caminho).convert("RGB")
    d.text((16 * E, 12 * E), nome, font=fb, fill=(240, 240, 240))
    d.text((16 * E, 33 * E), f"Imagem pronta · {p.width} × {p.height} px", font=fn, fill=(62, 207, 142))
    topo = 70 * E; area_w, area_h = Wc - 40 * E, Hc - topo - 16 * E
    k = min(area_w / p.width, area_h / p.height); w, h = int(p.width * k), int(p.height * k); x = (Wc - w) // 2
    sombra = Image.new("RGBA", (w + 40, h + 40), (0, 0, 0, 0)); ImageDraw.Draw(sombra).rectangle([20, 24, w + 20, h + 24], fill=(0, 0, 0, 150))
    sombra = sombra.filter(ImageFilter.GaussianBlur(10)); im.paste(sombra, (x - 20, topo - 20), sombra)
    im.paste(p.resize((w, h), Image.LANCZOS), (x, topo))
    im.save(destino, "WEBP", quality=82, method=6)

def _decup(u):
    import re as _re
    m = _re.search(r"dur=(\d+)", u); d = int(m.group(1)) if m else 13
    return DECUP_TAKE.get(d) or DECUP_TAKE[min(DECUP_TAKE, key=lambda k: abs(k - d))]
def rota(r):
    u = r.request.url
    cab = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*"}
    if "functions/v1/" in u and b'"testar"' in (r.request.post_data_buffer or b""):   # conferência da chave colada (simulada: conecta)
        return r.fulfill(status=200, body=json.dumps({"ok": True, "conta": "0123456789abcdef0123456789abcdef"}), content_type="application/json", headers=cab)
    if "functions/v1/bw-ia-video" in u: return r.fulfill(status=200, body=json.dumps(_decup(u)), content_type="application/json", headers=cab)
    if "functions/v1/" in u and b'"ping"' in (r.request.post_data_buffer or b""):   # a IA está ligada (senão a tela diz "sendo ativada")
        return r.fulfill(status=200, body=json.dumps({"pronto": True}), content_type="application/json", headers=cab)
    PMK = os.environ.get("PK_LIBS", "/tmp/pm") + "/node_modules/"   # pdfMake 0.2.20 + qrcode (npm), só na captura do press kit
    if "pdfmake.min.js" in u: return r.fulfill(path=PMK + "pdfmake/build/pdfmake.min.js", content_type="application/javascript", headers=cab)
    if "vfs_fonts" in u: return r.fulfill(path=PMK + "pdfmake/build/vfs_fonts.js", content_type="application/javascript", headers=cab)
    if "qrcode-generator@1.4.4" in u: return r.fulfill(path=PMK + "qrcode-generator/qrcode.js", content_type="application/javascript", headers=cab)
    if "chart.js@4.4.1/dist/chart.umd.js" in u: return r.fulfill(path=PMK + "chart.js/dist/chart.umd.js", content_type="application/javascript", headers=cab)
    if "cdn.sheetjs.com/captura/xlsx.full.min.js" in u: return r.fulfill(path=PMK + "xlsx/dist/xlsx.full.min.js", content_type="application/javascript", headers=cab)
    if "pdf-lib@1.17.1/dist/pdf-lib.min.js" in u: return r.fulfill(path=os.path.join(LIBS, "pdf-lib.min.js"), content_type="application/javascript", headers=cab)
    if "pdfjs-dist@4.10.38/build/" in u:
        n = u.rsplit("/", 1)[1]; return r.fulfill(path=os.path.join(LIBS, n), content_type="text/javascript", headers=cab)
    corpo = (r.request.post_data_buffer or b"").decode("utf-8", "ignore")
    if "functions/v1/bw-ia?lang=" in u: return r.fulfill(status=200, body=json.dumps(TRANSC_RESP, ensure_ascii=False), content_type="application/json", headers=cab)
    if ("functions/v1/bw-ia?" in u or u.endswith("functions/v1/bw-ia")) and "agente de criação de personagens" in corpo:
        return r.fulfill(status=200, body=json.dumps({"texto": json.dumps(_pers(corpo.split("Pessoa:")[-1]), ensure_ascii=False), "modelo": "openai/gpt-oss-120b", "nivel": "inteligente"}), content_type="application/json", headers=cab)
    if ("functions/v1/bw-ia?" in u or u.endswith("functions/v1/bw-ia")) and _dir_ia(corpo):
        return r.fulfill(status=200, body=json.dumps({"texto": json.dumps(_dir_ia(corpo), ensure_ascii=False), "modelo": "openai/gpt-oss-120b", "nivel": "inteligente"}), content_type="application/json", headers=cab)
    if "functions/v1/bw-ia-imagem" in u and _dir_img(corpo): return r.fulfill(status=200, body=json.dumps({"imagem": _dir_img(corpo)}), content_type="application/json", headers=cab)
    if ("functions/v1/bw-ia?" in u or u.endswith("functions/v1/bw-ia")) and "Para cada ação numerada" in corpo:
        return r.fulfill(status=200, body=json.dumps({"texto": AG2_RESP, "modelo": "openai/gpt-oss-120b", "nivel": "inteligente"}), content_type="application/json", headers=cab)
    if ("functions/v1/bw-ia?" in u or u.endswith("functions/v1/bw-ia")) and "analista comercial" in corpo:
        return r.fulfill(status=200, body=json.dumps({"texto": IN_RESP, "modelo": "openai/gpt-oss-120b", "nivel": "inteligente"}), content_type="application/json", headers=cab)
    if ("functions/v1/bw-ia?" in u or u.endswith("functions/v1/bw-ia")) and "do próximo retorno" in corpo:
        return r.fulfill(status=200, body=json.dumps({"texto": json.dumps(CRM_RESP, ensure_ascii=False), "modelo": "openai/gpt-oss-20b", "nivel": "rapido"}), content_type="application/json", headers=cab)
    if ("functions/v1/bw-ia?" in u or u.endswith("functions/v1/bw-ia")) and "Produtora Exemplo em BH" in (r.request.post_data_buffer or b"").decode("utf-8", "ignore"):
        return r.fulfill(status=200, body=json.dumps({"texto": LEGENDA, "modelo": "openai/gpt-oss-20b", "nivel": "rapido"}), content_type="application/json", headers=cab)
    if "functions/v1/bw-ia?" in u or u.endswith("functions/v1/bw-ia"):   # IA de texto do assistente (resposta no formato real)
        import datetime as _dt
        ac = {"acoes": [{"tipo": "gasto_casa", "descricao": "Almoço", "valor": 50, "data": _dt.date.today().isoformat(), "categoria": "Alimentação"}], "resposta": "Anotei o almoço de 50 reais."}
        return r.fulfill(status=200, body=json.dumps({"texto": json.dumps(ac, ensure_ascii=False), "modelo": "openai/gpt-oss-20b", "nivel": "rapido"}), content_type="application/json", headers=cab)
    if "functions/v1/bw-ia-imagem" in u: return r.fulfill(status=200, body=json.dumps({"imagem": _ia_img()}), content_type="application/json", headers=cab)
    if "supabase-js" in u: return r.fulfill(body=STUB_LOGADO, content_type="application/javascript")
    if "/trends/amostras/colagem/" in u:   # fotos de exemplo da Foto colagem (cópia em docs/tutoriais/exemplos/colagem, 28/11)
        import re as _re; n = _re.sub(r"-v\d+\.webp$", ".jpg", u.rsplit("/", 1)[1].split("?")[0]); f = os.path.join(EXEMPLOS, "colagem", n)
        if os.path.exists(f): return r.fulfill(path=f, content_type="image/jpeg", headers=cab)
    return T.rota(r)

# ---------- O ROTEIRO DE CADA PASSO (o índice é o do passo em assets/tutoriais.js; passo sem roteiro = tela desenhada de terceiro) ----------
# FOTOGRAFAM: ("toque", sel) · ("rolar", sel) · ("digita", sel, texto) · ("foto",)
# SEM FOTO:   ("abrir", url) · ("clique", sel) · ("arquivo", sel, [caminhos]) · ("js", código) · ("espera", ms) · ("esperasel", sel)
MAIS = ".bw-abas >> text=Mais"
EX = os.path.join(RAIZ, "assets", "reels-exemplos")
TAKES = [os.path.join(EX, "anuncio.mp4"), os.path.join(EX, "depoimento.mp4")]
FOTO = os.path.join(EX, "depoimento.jpg")
CONFIG = [("abrir", "index.html"), ("toque", MAIS), ("rolar", "#bwMenu >> text=Configurações"), ("toque", "#bwMenu >> text=Configurações")]
TOPO = ("js", "scrollTo(0,0);document.scrollingElement.scrollTop=0")
VIDEO_COM_TAKES = [("abrir", "video.html"), ("clique", ".va-f >> text=Mídia"), ("arquivo", "#veArq", TAKES),
                   ("js", "new Promise(r=>{const t=setInterval(()=>{if(Object.values(__video.MID).filter(m=>m.dur>0).length>=2){clearInterval(t);r()}},200)})"), TOPO]
VIDEO_NA_LINHA = VIDEO_COM_TAKES + [("clique", "#veLib .ve-item >> nth=0"), ("espera", 600), ("clique", "#vaAdd"), ("clique", "#veLib .ve-item >> nth=1"),
                   ("espera", 800), ("espera", 800), ("js", "[...document.querySelectorAll('.va-f')].some(b=>b.innerText.trim()==='Dividir')&&document.querySelector('.va-f').click()"), ("espera", 600), TOPO, ("tecla", "Home"), ("tecla", "Shift+ArrowRight"), ("tecla", "Shift+ArrowRight")]
def boleto():                                  # boleto de ENERGIA válido (mesma conta do teste do leitor), vencendo em 10/12/2026
    def m10(x):
        s_, p_ = 0, 2
        for ch in reversed(x):
            n_ = int(ch) * p_; s_ += n_ // 10 + n_ % 10 if n_ > 9 else n_; p_ = 1 if p_ == 2 else 2
        r_ = s_ % 10; return 0 if r_ == 0 else 10 - r_
    corpo = "836" + "18990".zfill(11) + "0138" + "0006" + "20261210" + "1234567890123"
    bc = corpo[:3] + str(m10(corpo)) + corpo[3:]
    ln = "".join(bc[i*11:i*11+11] + str(m10(bc[i*11:i*11+11])) for i in range(4))
    return " ".join(ln[i*12:i*12+11] + "-" + ln[i*12+11] for i in range(4))

# press kit: ATOR PROFISSIONAL inventado (foto criada pela IA da plataforma em 25/11, conta ADM: docs/tutoriais/exemplos/presskit-ator.webp)
FOTO_ATOR = os.path.join(EXEMPLOS, "presskit-ator.webp")
ATOR = {"marca": "Rafael Duarte", "slogan": "", "cidade": "Belo Horizonte · MG",
  "sobreCurto": "Ator com 12 anos de palco e câmera, do drama à comédia.",
  "sobre": "Rafael começou no teatro de grupo e hoje divide o tempo entre peças, séries e campanhas publicitárias. Gosta de personagens que misturam humor e emoção na mesma cena.\n\nEstudou interpretação para câmera e tem experiência com comerciais, dublagem e apresentação de eventos.",
  "perfil": [{"k": "Registro profissional", "v": "DRT 00000/MG (exemplo)"}, {"k": "Altura", "v": "1,80 m"}, {"k": "Idiomas", "v": "Português, inglês e espanhol"}, {"k": "Disponível para", "v": "Viagens e gravações noturnas"}],
  "experiencia": [{"grupo": "TV e streaming", "titulo": "Série Caminhos de Minas", "papel": "Personagem fixo (Tomás)", "onde": "Canal Exemplo", "ano": "2025", "link": "youtube.com/exemplo"},
    {"grupo": "Publicidade", "titulo": "Campanha de verão", "papel": "Protagonista", "onde": "Banco Aurora", "ano": "2026", "link": "youtube.com/exemplo"},
    {"grupo": "Teatro", "titulo": "A Casa das Janelas", "papel": "Otávio", "onde": "Teatro Municipal", "ano": "2023", "link": ""}],
  "contato": {"resp": "Agência Talento Exemplo", "cargo": "Agenciamento", "tel": "(31) 90000-0010", "email": "rafael@exemplo.com.br", "site": "", "insta": "@rafaelduarte.ator", "tiktok": "", "youtube": "", "cidade": "Belo Horizonte · MG"}}
PK_ATOR = [("abrir", "presskit.html?modelo=ator"), ("esperasel", "#form [data-k='d.marca']"),
  ("js", "var K=BWPressKit.atual();Object.assign(K.d," + json.dumps(ATOR, ensure_ascii=False) + ");K.nome='Apresentação — Rafael Duarte';K.exemplo=false;BWPressKit.imgsAtual().retrato='';document.querySelector('[data-a=trocarModelo][data-m=ator]').click()"),
  ("espera", 900), TOPO]
PK_FOTO = PK_ATOR + [("arquivo", "input[data-up='capa']", [FOTO_ATOR]), ("espera", 1200),
  ("js", "var e=document.getElementById('f_d_slogan');e.value='Ator profissional';e.dispatchEvent(new Event('input',{bubbles:true}))"), ("espera", 600), TOPO]
PK_PRONTO = PK_FOTO + [("clique", "[data-a=tirarParte][data-s=galeria]"), ("espera", 900), TOPO]

# MODO DIRETOR (aftermovie da convenção de vendas, 4 cenas, tom emocionante): cada passo refaz o caminho até ali na página de verdade
ESPERA_AVISO = lambda txt: ("js", "new Promise((ok,no)=>{const t0=Date.now(),t=setInterval(()=>{const x=['qdDirAviso','qdAviso','qdDica'].map(i=>(document.getElementById(i)||{}).textContent||'').join(' ');"
    "if(x.indexOf(" + json.dumps(txt) + ")>=0){clearInterval(t);ok()}else if(Date.now()-t0>150000){clearInterval(t);no('sem aviso '+x+' | ocup='+((document.getElementById('qdOcupTxt')||{}).innerText||''))}},250)})")
DIR_0 = [("abrir", "reels.html?quadro=1"), ("esperasel", "#folhaQuadro:not([hidden])"), ("espera", 600), ("clique", "#qdBtDir"), ("esperasel", "#qdDirIdeia")]
DIR_1 = DIR_0 + [("clique", "[data-ini=evento]"), ("js", "var t=document.getElementById('qdDirIdeia');t.value=" + json.dumps(DIR_IDEIA) + ";t.dispatchEvent(new Event('input',{bubbles:true}))"),
                 ("clique", "[data-tom=emocionante]"), ("clique", "[data-n='4']")]
DIR_2 = DIR_1 + [("clique", "[data-dir=escrever]"), ("esperasel", "[data-dir=montar]")]
DIR_3 = DIR_2 + [("clique", "[data-dir=montar]"), ("esperasel", "[data-dir=imagens]")]
DIR_4 = DIR_3 + [("clique", "[data-dir=imagens]"), ESPERA_AVISO("criada"), ("js", "BWDiretor.abrir()"), ("espera", 500)]
DIR_5 = DIR_4 + [("js", "var t=document.getElementById('qdDirMud');t.value=" + json.dumps(DIR_MUD) + ";t.dispatchEvent(new Event('input',{bubbles:true}))"),
                 ("clique", "[data-dir=mudar]"), ESPERA_AVISO("Mudei só"), ("clique", "[data-dir=imagens]"), ESPERA_AVISO("1 imagem(ns) criada"), ("js", "BWDiretor.abrir()"), ("espera", 500)]
VER_QUADRO = [("js", "BWDiretor.fechar()"), ("espera", 500), ("js", "document.getElementById('qdOrganizar').click()"), ("espera", 900)]


# FOTO COLAGEM (28/11): fotos de EXEMPLO criadas pela IA da plataforma (conta ADM, pessoas inventadas) — as mesmas de trends/amostras/colagem
FCX = os.path.join(EXEMPLOS, "colagem")
FC_EVENTO = [os.path.join(FCX, f"evento-{i}.jpg") for i in range(1, 7)]
FC_AMIGOS = [os.path.join(FCX, f"amigos-{i}.jpg") for i in range(1, 6)]
FC_ESPERA = ("js", "new Promise(r=>{const t=setInterval(()=>{if(window.__fcPronto){clearInterval(t);r()}},150)})")
def FC_TX(i, txt): return ("js", "var t=document.querySelector('[data-tt=\"%d\"]');if(t){t.value=%s;t.dispatchEvent(new Event('input',{bubbles:true}))}" % (i, json.dumps(txt)))
FC_CAR = [("abrir", "colagem.html"), FC_ESPERA, ("escolhe", "#fcFmt", "car45"), ("js", "__colagem.mudarSlides(5)"), ("espera", 500)]
FC_MOD = FC_CAR + [("js", "__colagem.escolherModelo('recap-evento')"), ("espera", 900)]
FC_FOT = FC_MOD + [("clique", "#fcAbas [data-aba=fot]"), ("arquivo", "#fcArq", FC_EVENTO), ("espera", 2500), ("clique", "[data-acao=encher]"), ("espera", 800), TOPO]
FC_AJU = FC_FOT + [("clique", "#fcAbas [data-aba=aju]"), ("clique", "[data-est=polaroid]"), ("clique", "[data-fundo=linho]"), ("espera", 600)]
FC_TXT = FC_AJU + [("js", "__colagem.P().textos.length?0:__colagem.novoTexto()"), FC_TX(0, "CONVENÇÃO\n2026"), ("espera", 600)]
FC_ADE = FC_TXT + [("js", "__colagem.novoAdesivo('fala');var a=__colagem.P().ades;a[a.length-1].txt='que noite!';a[a.length-1].x=0.3;a[a.length-1].y=0.82;__colagem.novoAdesivo('🎉');var b=__colagem.P().ades;b[b.length-1].borda=true;b[b.length-1].x=0.62;b[b.length-1].y=0.15;__colagem.ver()"), ("espera", 600)]
FC_MOV = FC_ADE + [("clique", "#fcAbas [data-aba=mov]"), ("clique", "[data-ent=montar]"), ("clique", "[data-over=confete]"), ("js", "__colagem.usarTrilha(BWTrilhas.LISTA[0].id)"), ("espera", 900), TOPO]
FP_BASE = [("abrir", "colagem.html"), FC_ESPERA, ("escolhe", "#fcFmt", "post"), ("espera", 400), ("js", "__colagem.escolherModelo('niver-festa')"), ("espera", 900)]
FP_FOT = FP_BASE + [("clique", "#fcAbas [data-aba=fot]"), ("arquivo", "#fcArq", FC_AMIGOS), ("espera", 2500), TOPO]
FP_GRA = FP_FOT + [("js", "__colagem.trocarLayout('5m')"), ("espera", 400), ("clique", "#fcAbas [data-aba=aju]"), ("clique", "[data-forma=redondo]"), ("espera", 500)]
FP_EST = FP_GRA + [("clique", "[data-est=scrap]"), ("clique", "[data-filtro=quente]"), ("clique", "[data-fundo=kraft]"), ("espera", 600)]
FP_TXT = FP_EST + [("js", "__colagem.novoTexto()"), FC_TX(-1, ""), ("js", "var T=__colagem.P().textos,i=T.length-1,t=document.querySelector('[data-tt=\"'+i+'\"]');t.value='Feliz aniversário, Ana!';t.dispatchEvent(new Event('input',{bubbles:true}));T[i].y=0.9"), ("espera", 600)]

# ÁLBUM 3D (28/11): fotos de casamento de EXEMPLO (as mesmas da colagem) + trilha de exemplo composta aqui (docs/tutoriais/exemplos/trilha-exemplo.mp3)
AL_FOTOS = [os.path.join(FCX, f"casamento-{i}.jpg") for i in range(1, 6)]
AL_SOM_ARQ = [os.path.join(EXEMPLOS, "trilha-exemplo.mp3")]
AL_ESPERA = ("js", "new Promise(r=>{const t=setInterval(()=>{if(window.BWAlbumEditor&&BWAlbumEditor.projeto()){clearInterval(t);r()}},150)})")
def AL_PARA(t=4.9): return ("js", "(BWAlbumEditor.tocando()&&document.getElementById('alTocar').click()),BWAlbumEditor.ver(%s)" % t)
AL_BASE = [("abrir", "album3d.html"), AL_ESPERA, ("espera", 600)]
AL_MOD = AL_BASE + [("js", "BWAlbumEditor.escolher('livro')"), ("espera", 900)]
AL_FOT = AL_MOD + [("clique", "#alAbas [data-aba=fot]"), ("arquivo", "#alArq", AL_FOTOS), ("espera", 2500), TOPO]
AL_SOM = AL_FOT + [("arquivo", "#alArqSom", AL_SOM_ARQ), ("espera", 2500), TOPO]
AL_AJU = AL_SOM + [("clique", "#alAbas [data-aba=aju]"), ("clique", "[data-grupo=cartao] [data-v='4:5']"), ("clique", "[data-grupo=borda] [data-v=branca]"), ("clique", "[data-grupo=fundo] [data-v=linho]"), ("espera", 700)]
AL_TIT = AL_AJU + [("js", "var P=BWAlbumEditor.projeto();P.titulo='Ana & Léo';P.sub='22 de novembro de 2026';BWAlbumEditor.ver(0.6)"), ("espera", 700), TOPO]
# CRIADOR IA › FLYER (28/11): workshop da Produtora Exemplo; palestrante = foto de exemplo de evento (pessoa inventada criada pela IA da plataforma)
def CR_C(k, v): return ("js", "var e=document.querySelector('[data-c=\"%s\"]');if(e){e.value=%s;e.dispatchEvent(new Event('input',{bubbles:true}))}" % (k, json.dumps(v)))
CR_ESPERA = ("js", "new Promise(r=>{const t=setInterval(()=>{if(window.__criador&&document.querySelector('#tipos [data-v=flyer]')){clearInterval(t);r()}},150)})")
CR_FLY = [("abrir", "criador.html"), CR_ESPERA, ("clique", "#tipos [data-v=flyer]"), ("clique", "#subtipos [data-v=curso]"), ("espera", 700)]
CR_TXT = [("pre", "Inscrições abertas"), ("titulo", "Workshop de Transmissão ao Vivo"), ("subtitulo", "Aprenda a montar uma live profissional para eventos corporativos"),
          ("data", "2026-12-12"), ("hora", "19:00"), ("local", "Centro de Convenções"), ("endereco", "Av. Afonso Pena, 1500 — Belo Horizonte"), ("preco", "R$ 149"),
          ("cta", "Vagas limitadas"), ("contato", "(31) 99999-0000"), ("arroba", "@produtoraexemplo")]
CR_DADOS = CR_FLY + [CR_C(k, v) for k, v in CR_TXT] + [("espera", 600)]
CR_FOTO = CR_DADOS + [("arquivo", "#arqFoto", [os.path.join(FCX, "evento-1.jpg")]), ("espera", 1500), ("clique", "[data-k=fotoModo][data-v=moldura]"), ("espera", 600)]
CR_EST = CR_FOTO + [("clique", "[data-k=estilo][data-v=corporativo]"), ("clique", "[data-k=formato][data-v=a4]"), ("espera", 600)]
CR_ARTE = CR_EST + [("clique", "#btnProntos"), ("espera", 2500), ("clique", "[data-op='1']"), ("espera", 1200)]
CR_AJ = CR_ARTE + [("clique", "[data-k=caixa][data-v=vidro]"), ("clique", "[data-seta=cra_qr]"), ("clique", "[data-k=qr][data-v=zap]"), ("espera", 1500)]

def PR_K(k, v): return ("js", "var e=document.querySelector('.pr-in[data-k=\"%s\"]');if(e){e.value=%s;e.dispatchEvent(new Event('input',{bubbles:true}))}" % (k, json.dumps(v)))
def PR_CK(sel): return ("js", "document.querySelector(%s).click()" % json.dumps(sel))
PR_EMP = ("js", "__prop.salvarCfg('empresa',Object.assign(__prop.empresa(),{fantasia:'Produtora Exemplo',cidade:'Belo Horizonte — MG',tel:'(31) 90000-0000',email:'contato@produtoraexemplo.com'}))")
PR_B1 = [("abrir", "propostas.html"), ("espera", 800), PR_EMP, PR_CK("#btnNovo"), ("espera", 600)]
PR_B2 = PR_B1 + [PR_CK('[data-a="botao"][data-v="b_led"]'), ("espera", 600), PR_CK('[data-a="dobrasTudo"][data-v="1"]'), ("espera", 300)]
PR_B3 = PR_B2 + [PR_K("cliente.nome", "Juliana Costa"), PR_K("cliente.empresa", "Cooperativa Exemplo"), PR_K("cliente.tel", "(31) 98888-0000"), PR_K("cliente.email", "eventos@cooperativaexemplo.com")]
PR_B5 = PR_B3 + [PR_K("datas.ini", "2026-12-12"), PR_K("datas.local", "Expominas, Belo Horizonte"), PR_K("datas.montagem", "No dia anterior"), PR_K("datas.horario", "Diária de serviço")]
PR_B6 = PR_B5 + [PR_K("pagamento", "50% na assinatura e 50% no dia do evento"), PR_K("validade", "15"), ("espera", 600)]
PR_LOGO = PR_B1 + [("arquivo", '#prCab input[data-up="logo"]', [LOGO]), ("espera", 1200)]
PR_CAB = PR_LOGO + [PR_CK('#prCab [data-k="lay"][data-v="centro"]'), ("espera", 300), PR_CK('#prCab [data-k="fundo"][data-v="branco"]'), ("espera", 300), PR_CK('#prCab [data-k="tam"][data-v="g"]'), ("espera", 500)]

def EV_V(i, v): return ("js", "var e=document.getElementById(%s);if(e){e.value=%s;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}" % (json.dumps(i), json.dumps(v)))
EV_B = [("abrir", "eventos.html"), ("espera", 800)]
EV_F = EV_B + [EV_V("evFNome", "Congresso Exemplo 2026"), EV_V("evFData", "2026-12-03"), EV_V("evFTipo", "Corporativo"), EV_V("evFFim", "2026-12-05"),
               EV_V("evFLocal", "Expominas, Belo Horizonte"), EV_V("evFCliente", "Cooperativa Exemplo"), EV_V("evFEquipe", "10"), EV_V("evFMontagem", "2026-12-02"),
               EV_V("evFStatus", "Confirmado"), EV_V("evFContratado", "12000")]
EV_OK = EV_F + [PR_CK("#evFAdd"), ("espera", 900)]

def CA_V(i, v): return EV_V(i, v)
CA_B = [("abrir", "lancamentos.html?a=pj"), ("espera", 800)]
CA_N = CA_B + [PR_CK("#lcNovo"), ("espera", 400), PR_CK('[data-que="cache"]'), ("espera", 400)]
CA_F = CA_N + [CA_V("fxDesc", "Carla Dias"), CA_V("fxEv", "500"), CA_V("fxValor", "450,00"), CA_V("fxObs", "Diária de 1 dia")]
CA_OK = CA_F + [PR_CK("#fxLancar"), ("espera", 1200)]
CA_IT = '.lc-item:has-text("Carla Dias")'
FP_EMP = ("js", "var D=function(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};"
  "var g=function(k){return JSON.parse(localStorage.getItem('bw_'+k+'_v1')||'[]')},p=function(k,v){localStorage.setItem('bw_'+k+'_v1',JSON.stringify(v))};"
  "var e=g('neg_eventos');e.push({id:499,nome:'Workshop Alfa',data:D(-24),local:'Centro de Convenções',cliente:'Cliente Alfa',tipo:'Corporativo',status:'Realizado',equipeId:'10',equipeNome:'Equipe Convenção',contratado:6000,recebido:6000,"
  "gastos:[{id:'ct_9',desc:'Aluguel de LED',valor:900,data:D(-24)},{id:'ct_8',desc:'Alimentação',valor:220,data:D(-24)}]});p('neg_eventos',e);"
  "var q=g('neg_equipe_pagamentos');q.push({id:7,equipeId:10,colabId:3,colab:'Carla Dias',eventoId:'499',evento:'Workshop Alfa',valor:450,data:D(-24),pago:true});p('neg_equipe_pagamentos',q);"
  "var f=g('neg_fluxo');f.push({id:'b1',c0:D(-35),c1:'Saída',c2:'1500',c3:'Aluguel do estúdio'},{id:'b2',c0:D(-5),c1:'Saída',c2:'1500',c3:'Aluguel do estúdio'},{id:'b3',c0:D(-15),c1:'Saída',c2:'1200',c3:'Equipamento'},"
  "{id:'b4',c0:D(-10),c1:'Saída',c2:'800',c3:'Pró-labore'},{id:'receita_499',c0:D(-24),c1:'Entrada',c2:'6000',c3:'Evento: Workshop Alfa'},{id:'gasto_499_ct_9',c0:D(-24),c1:'Saída',c2:'900',c3:'Gasto — Workshop Alfa: Aluguel de LED'},{id:'gasto_499_ct_8',c0:D(-24),c1:'Saída',c2:'220',c3:'Gasto — Workshop Alfa: Alimentação'},{id:'cache_7',c0:D(-24),c1:'Saída',c2:'450',c3:'Pago — cachê de Carla Dias (Workshop Alfa)'},{id:'b5',c0:D(-40),c1:'Entrada',c2:'3800',c3:'Venda de serviço'});p('neg_fluxo',f);setTimeout(function(){location.reload()},60)")   # empresa fictícia mais completa, só na captura
FP_PJ = [("abrir", "financeiro-painel.html?a=pj"), FP_EMP, ("espera", 2200)]

CT_SEED = ("js", "localStorage.setItem('bw_apps_inst_v1',JSON.stringify({lista:['video','reels','fotos','imagem','orcamento','negocio','casa','eventos','crm','leitor','pdf','invest'],t:Date.now()}));localStorage.setItem('ui_central_aba','meus')")
CT_SEED2 = ("js", "localStorage.setItem('bw_apps_inst_v1',JSON.stringify({lista:['video','reels','fotos','imagem','colagem','orcamento','negocio','casa','eventos','crm','leitor','pdf','invest'],t:Date.now()}));localStorage.setItem('ui_central_aba','meus')")
PG_FRASE1 = "Um mascote para a minha produtora de eventos: um robô simpático e pequeno, azul-marinho com detalhes dourados, que segura uma câmera de vídeo e adora festas"
PG_JS1 = "document.getElementById('agTexto').value=" + json.dumps(PG_FRASE1) + ";document.getElementById('agEnviar').click()"
PG_JS2 = "document.getElementById('agTexto').value='O nome dele é Bitinho';document.getElementById('agEnviar').click()"
IV_JS = "var f=function(i,v){var e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};f('fAtivo','Fundo imobiliário de exemplo');f('fQtd','4');f('fModo','u');f('fValor','98,50')"
CS_SEED = ("js", "var D=function(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};var m=D(0).slice(0,7);"
  "localStorage.setItem('bw_casa_orcamento_v1',JSON.stringify([{id:'c1',c0:'Salário',c1:'Salário',c2:'Receita',c3:'6500',c4:m,data:D(-3)},{id:'c2',c0:'Supermercado',c1:'Alimentação',c2:'Despesa',c3:'820,40',c4:m,data:D(-2)},{id:'c3',c0:'Farmácia',c1:'Saúde',c2:'Despesa',c3:'96,30',c4:m,data:D(-1)},{id:'c4',c0:'Escola das crianças',c1:'Educação',c2:'Despesa',c3:'1.150,00',c4:m,data:D(-4)}]));"
  "localStorage.setItem('bw_casa_reserva_v1',JSON.stringify([{id:'r1',c0:m,c1:'500'}]))")
TL_FOTOS = [os.path.join(EXEMPLOS, "colagem", "evento-%d.jpg" % i) for i in (1, 2, 3, 4)]
D3_ACAB = '[id="logo.acabamento"], [data-k="logo.acabamento"]'
D3_MOV = '[id="giro.mov"], [data-k="giro.mov"]'
MO_MOD = "document.querySelector('[data-modelo=impacto]').click()"
AG_SEED = ("js", "var D=function(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};"
  "var f=JSON.parse(localStorage.getItem('bw_neg_fluxo_v1')||'[]');f.push({id:'cache_6',c0:D(3),c1:'Saída',c2:'400',c3:'A pagar — cachê de Bruno Lima (Convenção Alfa)',fonte:'pendente'});"
  "localStorage.setItem('bw_neg_fluxo_v1',JSON.stringify(f));setTimeout(function(){location.reload()},60)")   # cachê a pagar do SEED, só na captura (L12 do MAESTRO)
AG_B = [("abrir", "negocio.html"), AG_SEED, ("espera", 1800)]
AG_D2 = '[data-dia="%s"]' % T.D(2)
AG_F = AG_B + [PR_CK(AG_D2), ("espera", 500), PR_CK('[data-tile="tarefa"]'), ("espera", 400)]
FP_XLSX = ("js", "new Promise(function(r){var s=document.createElement('script');s.src='https://cdn.sheetjs.com/captura/xlsx.full.min.js';s.onload=r;s.onerror=r;document.head.append(s)})")
FP_PF = [("abrir", "financeiro-painel.html?a=pf"), ("espera", 1800)]
FP_CASA = ("js", "var h=new Date(),m=h.getFullYear()+'-'+('0'+(h.getMonth()+1)).slice(-2),d=function(n){return m+'-'+('0'+Math.min(n,h.getDate())).slice(-2)};"
  "localStorage.setItem('bw_casa_orcamento_v1',JSON.stringify([{id:1,c0:'Salário',c1:'Salário',c2:'Receita',c3:'5200',data:d(5)},{id:2,c0:'Mercado',c1:'Alimentação',c2:'Gasto',c3:'950',data:d(9)},"
  "{id:3,c0:'Combustível',c1:'Transporte',c2:'Gasto',c3:'300',data:d(14)},{id:4,c0:'Farmácia',c1:'Saúde',c2:'Gasto',c3:'120',data:d(20)}]));"
  "localStorage.setItem('bw_casa_reserva_v1',JSON.stringify([{id:1,c0:m,c1:'400'}]))")   # casa fictícia da Produtora Exemplo, só na captura

CRM_RESP = {"acao": "Mandar a proposta", "porque": "Estamos na etapa de conversa e o cliente já demonstrou interesse na transmissão ao vivo",
  "mensagem": "Oi Juliana, tudo bem? Segue a proposta para a transmissão ao vivo no dia 22/01/2027, conforme combinamos. Qualquer dúvida, estou à disposição!\n\nAbraço,\nEquipe da Produtora Exemplo",
  "quando": "2026-12-02"}   # resposta REAL da bw-ia (29/11, conta do dono, BWCRM.proximaAcaoIA para o contato do exemplo); só a assinatura trocada pela da conta de exemplo
CRM_NOWA = ("js", "window.open=function(){return null}")
CRM_DADOS = [EV_V("fNome", "Juliana Rocha"), EV_V("fEmpresa", "Cooperativa Exemplo"), EV_V("fTel", "(31) 99876-5432"), EV_V("fServico", "Transmissão ao vivo"),
  EV_V("fData", "2027-01-22"), EV_V("fLocal", "Centro de Convenções"), EV_V("fConv", "300"), EV_V("fValor", "8500"), EV_V("fOrigem2", "Instagram")]
CRM_NOVO = [("abrir", "captacao.html"), ("espera", 1500), CRM_NOWA, PR_CK("#btNovo"), ("espera", 500)]
CRM_CAD = CRM_NOVO + CRM_DADOS + [PR_CK('[data-prox="3"]'), EV_V("fProxOque", "Mandar a proposta"), PR_CK("#fSalvar"), ("espera", 700)]
CRM_CARTAO = '.crm-cartao:has-text("Juliana Rocha")'
CRM_FICHA = CRM_CAD + [CRM_NOWA, ("js", "[...document.querySelectorAll('.crm-cartao')].find(e=>e.innerText.includes('Juliana Rocha')).click()"), ("espera", 600)]

IN_SEED = ("js", "var D=function(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};"
  "var M=function(k){var d=new Date();d.setDate(1);d.setMonth(d.getMonth()-k);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)};"
  "var g=function(k){return JSON.parse(localStorage.getItem('bw_'+k+'_v1')||'[]')},p=function(k,v){localStorage.setItem('bw_'+k+'_v1',JSON.stringify(v))};"
  "var l=g('mkt_leads');l.push({id:'ld_7',nome:'Bruno Teixeira',empresa:'Clínica Horizonte',tel:'(31) 90000-1007',servico:'Transmissão ao vivo',origem:'Instagram',etapa:'fechado',criadoEm:D(-32),fechadoEm:D(-20),"
  "etapas:{novo:D(-32),conversa:D(-31),proposta:D(-27),fechado:D(-20)},valor:6200,dataEvento:D(10),hist:[]});p('mkt_leads',l);"
  "var r=g('mkt_redes');r.push({id:'rd_e',mes:M(3),rede:'Instagram',seguidores:1710,alcance:7600},{id:'rd_f',mes:M(3),rede:'TikTok',seguidores:430,alcance:9800});p('mkt_redes',r);"
  "setTimeout(function(){location.reload()},60)")   # mais um fechamento e um mês a mais de redes, só na captura (L12 do MAESTRO)
IN_RESP = "**DESCOBERTAS**  \n1. A taxa de conversão está em **67 %** – boa, mas ainda tem espaço pra melhorar.  \n2. O ticket médio é de **R$ 7.350**, e o valor total em aberto chega a **R$ 25.300** (4 oportunidades).  \n3. Instagram gerou **3 contatos** e **1 fechamento**, sendo responsável por **50 %** dos negócios fechados até agora.\n\n**O QUE FAZER ESTA SEMANA**  \n1. Fazer follow‑up imediato nas **4 oportunidades abertas**, priorizando as de maior valor (R$ 25.300).  \n2. Concentrar investimento em conteúdo e anúncios no **Instagram**, já que trouxe mais contatos e um fechamento.  \n3. Revisar a proposta de preço dos serviços que perderam por “Preço” (1 caso) para ajustar a competitividade.  "   # resposta REAL da bw-ia (29/11, conta do dono, os totais exatos desta captura)
IN_B = [("abrir", "resultados.html"), IN_SEED, ("espera", 1800)]

AG2_SEED = ("js", "var D=function(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};"
  "var l=JSON.parse(localStorage.getItem('bw_mkt_leads_v1')||'[]');l.forEach(function(x){if(x.id==='ld_2')x.prox={data:D(-2),oque:'Retornar a proposta'}});"
  "localStorage.setItem('bw_mkt_leads_v1',JSON.stringify(l));setTimeout(function(){location.reload()},60)")   # retorno vencido do Rafael, só na captura (L12 do MAESTRO)
AG2_RESP = "[\n  {\n    \"n\": 1,\n    \"mensagem\": \"Oi Rafael, tudo bem?\\nRecebeu a proposta de R$7.800 para o casamento em 04/03/2027?\\nPodemos ajustar algo ou seguir com a aprovação?\\nAbraço, Equipe da Produtora Exemplo\"\n  },\n  {\n    \"n\": 2,\n    \"mensagem\": \"Oi Paula, tudo certo?\\nSobre a transmissão corporativa em 17/12/2026, vamos fechar o valor de R$12.000?\\nPreciso da sua confirmação para as 3 câmeras e telão.\\nObrigado, Equipe da Produtora Exemplo\"\n  },\n  {\n    \"n\": 3,\n    \"mensagem\": \"Oi Júlia, tudo bem?\\nSou da Produtora Exemplo e vi seu interesse na formatura do Colégio Horizonte.\\nPodemos conversar sobre como podemos ajudar?\\nAguardo seu retorno, Equipe da Produtora Exemplo\"\n  },\n  {\n    \"n\": 4,\n    \"mensagem\": \"Olá!\\nO evento corporativo de 24/11/2026 foi um sucesso e gostaríamos muito da sua avaliação.\\nPoderia nos enviar um depoimento?\\nAgradecemos, Equipe da Produtora Exemplo\"\n  }\n]"   # resposta REAL da bw-ia (29/11, conta do dono, o pedido exato da fila desta captura)
AG2_B = [("abrir", "captacao.html"), AG2_SEED, ("espera", 1800), ("js", "document.getElementById('agente').scrollIntoView({block:'start'})")]
AG2_NOWA = ("js", "document.querySelectorAll('[data-fwa]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})})")

ROTEIROS = {
  "agente": {
    0: [("abrir", "index.html"), ("toque", MAIS)],
    1: [("abrir", "index.html"), ("toque", MAIS), ("rolar", "#bwMenu >> text=CRM"), ("toque", "#bwMenu >> text=CRM"), ("espera", 1200)],
    2: [("abrir", "captacao.html"), AG2_SEED, ("espera", 1500), ("abrir", "crm.html"), ("espera", 1200), ("rolar", 'a[href="captacao.html#agente"]')],
    3: [("abrir", "captacao.html"), AG2_SEED, ("espera", 1500), ("abrir", "crm.html"), ("espera", 1200), ("rolar", 'a[href="captacao.html#agente"]'), ("toque", 'a[href="captacao.html#agente"]'), ("espera", 1800)],
    4: AG2_B + [("rolar", "#fila .crm-acao >> nth=1")],
    5: AG2_B + [("rolar", "#fila .msg >> nth=0")],
    6: AG2_B + [("rolar", "#btIAFila"), ("toque", "#btIAFila"), ("espera", 1500), ("rolar", "#fila .msg >> nth=0")],
    7: AG2_B + [AG2_NOWA, ("rolar", "[data-fwa='0']"), ("toque", "[data-fwa='0']"), ("espera", 900)],
    8: AG2_B + [("rolar", "[data-ffeito='0']"), ("toque", "[data-ffeito='0']"), ("espera", 900), ("rolar", "[data-fadiar='0']")],
    9: AG2_B + [("js", "document.querySelectorAll('#lkBox *').forEach(function(e){if(e.children.length===0&&e.textContent.indexOf('127.0.0.1')>=0)e.textContent=e.textContent.replace(/http:\\/\\/127\\.0\\.0\\.1:\\d+/g,'https://audioevideobw-eng.github.io')})"), ("rolar", "#lkNome"), ("rolar", "#lkGerar")],
    10: AG2_B + [("js", "document.querySelectorAll('#lkBox *').forEach(function(e){if(e.children.length===0&&e.textContent.indexOf('127.0.0.1')>=0)e.textContent=e.textContent.replace(/http:\\/\\/127\\.0\\.0\\.1:\\d+/g,'https://audioevideobw-eng.github.io')})"), ("rolar", "#lkBox")],
  },
  "indicadores": {
    0: [("abrir", "index.html"), ("toque", MAIS)],
    1: [("abrir", "index.html"), ("toque", MAIS), ("rolar", "#bwMenu >> text=CRM"), ("toque", "#bwMenu >> text=CRM"), ("espera", 1200)],
    2: [("abrir", "crm.html"), ("espera", 1200), ("rolar", 'a.menu-card[href="resultados.html"]'), ("toque", 'a.menu-card[href="resultados.html"]'), ("espera", 1500)],
    3: IN_B + [("toque", "#periodo"), ("escolhe", "#periodo", "ano"), ("espera", 900)],
    4: IN_B + [("rolar", "#kpis")],
    5: IN_B + [("rolar", "#gFunil")],
    6: IN_B + [("rolar", "#gMes")],
    7: IN_B + [("rolar", "#tOrigem")],
    8: IN_B + [("rolar", "#btIA"), ("toque", "#btIA"), ("espera", 2500), ("rolar", "#iaSaida")],
    9: IN_B + [("rolar", "#rdMes"), EV_V("rdMes", __import__("datetime").date.today().strftime("%Y-%m")), ("digita", "#rdSeg", "2140"), ("digita", "#rdAlc", "14800"),
        ("digita", "#rdViews", "52000"), ("digita", "#rdInt", "3100"), ("toque", "#rdSalvar"), ("espera", 900)],
    10: IN_B + [EV_V("rdMes", __import__("datetime").date.today().strftime("%Y-%m")), EV_V("rdSeg", "2140"), EV_V("rdAlc", "14800"), PR_CK("#rdSalvar"), ("espera", 900), ("rolar", "#gRedes")],
  },
  "crm": {
    0: [("abrir", "index.html"), ("toque", MAIS)],
    1: [("abrir", "index.html"), ("toque", MAIS), ("rolar", "#bwMenu >> text=CRM"), ("toque", "#bwMenu >> text=CRM"), ("espera", 1200)],
    2: [("abrir", "crm.html"), ("espera", 1200), ("rolar", 'a.menu-card[href="captacao.html#funil"]'), ("toque", 'a.menu-card[href="captacao.html#funil"]'), ("espera", 1500), TOPO],
    3: [("abrir", "captacao.html"), ("espera", 1500), ("rolar", "#btNovo"), ("toque", "#btNovo"), ("espera", 600)],
    4: CRM_NOVO + [("digita", "#fNome", "Juliana Rocha"), ("digita", "#fEmpresa", "Cooperativa Exemplo")] + CRM_DADOS[2:] + [("rolar", "#fOrigem2")],
    5: CRM_NOVO + CRM_DADOS + [("rolar", '[data-prox="3"]'), ("toque", '[data-prox="3"]'), ("digita", "#fProxOque", "Mandar a proposta")],
    6: CRM_NOVO + CRM_DADOS + [PR_CK('[data-prox="3"]'), EV_V("fProxOque", "Mandar a proposta"), ("rolar", "#fSalvar"), ("toque", "#fSalvar"), ("espera", 900), ("rolar", CRM_CARTAO)],
    7: CRM_CAD + [("rolar", CRM_CARTAO), ("toque", CRM_CARTAO), ("espera", 700), TOPO],
    8: CRM_FICHA + [("rolar", '[data-c="wa"]'), ("toque", '[data-c="wa"]'), ("espera", 500), ("toque", '[data-m="mdl_primeiro"]'), ("espera", 900)],
    9: CRM_FICHA + [("rolar", '[data-c="ia"]'), ("toque", '[data-c="ia"]'), ("espera", 5000), ("rolar", "#fIA")],
    10: CRM_FICHA + [("rolar", "#fFechar"), ("toque", "#fFechar"), ("espera", 600), ("rolar", "#xOk"), ("toque", "#xOk"), ("espera", 900)],
  },
  "diretor": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", 'h3[data-seta="mkt2_edicao"]'), ("toque", 'h3[data-seta="mkt2_edicao"]'), ("rolar", 'a.menu-card[href="reels.html"]'), ("toque", 'a.menu-card[href="reels.html"]')],
    1: [("abrir", "reels.html"), ("espera", 1200), ("talvez", "#btFecharModelos"), TOPO, ("toque", "#btQuadro"), ("espera", 900), ("toque", "#qdBtDir"), ("esperasel", "#qdDirIdeia")],
    2: DIR_0 + [("toque", "[data-ini=evento]"), ("digita", "#qdDirIdeia", DIR_IDEIA), ("rolar", "[data-tom=emocionante]"), ("toque", "[data-tom=emocionante]"), ("toque", "[data-n='4']")],
    3: DIR_1 + [("rolar", "[data-dir=escrever]"), ("toque", "[data-dir=escrever]"), ("esperasel", "[data-dir=montar]"), ("js", "document.querySelector('#qdDirCorpo h4').scrollIntoView({block:'start'})"),
        ("foto",), ("rolar", "[data-dir=montar]")],
    4: DIR_2 + [("rolar", "[data-dir=montar]"), ("toque", "[data-dir=montar]"), ("esperasel", "[data-dir=imagens]"), ("foto",)] + VER_QUADRO,
    5: DIR_3 + [("toque", "[data-dir=imagens]"), ESPERA_AVISO("criada"), ("foto",)] + VER_QUADRO,
    6: DIR_4 + [("rolar", "#qdDirMud"), ("digita", "#qdDirMud", DIR_MUD), ("toque", "[data-dir=mudar]"), ESPERA_AVISO("Mudei só"), ("foto",),
        ("toque", "[data-dir=imagens]"), ESPERA_AVISO("1 imagem(ns) criada")] + VER_QUADRO,
    7: DIR_5 + [("rolar", "[data-dir=storyboard]"), ("baixaimg", "[data-dir=storyboard]")],
  },
  "presskit": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", 'h3[data-seta="mkt2_texto"]'), ("toque", 'h3[data-seta="mkt2_texto"]'), ("rolar", 'a.menu-card[href="presskit.html"]'), ("toque", 'a.menu-card[href="presskit.html"]')],
    1: [("abrir", "presskit.html"), ("toque", "[data-a=novo]"), ("rolar", "[data-a=usarModelo][data-m=ator]"), ("toque", "[data-a=usarModelo][data-m=ator]"), ("espera", 1500), TOPO],
    2: PK_ATOR + [("rolar", "#f_d_marca"), ("digita", "#f_d_marca", "Rafael Duarte"), ("toque", "[data-a=opcoes][data-alvo=f_d_slogan]"),
        ("toque", "#modal [data-a=opcTocar][data-v='Ator profissional']"), ("espera", 600), ("js", "document.getElementById('f_d_slogan').scrollIntoView({block:'center'})")],
    3: PK_ATOR + [("rolar", "label.pk-up:has(input[data-up='capa'])"), ("toque", "label.pk-up:has(input[data-up='capa'])"), ("arquivo", "input[data-up='capa']", [FOTO_ATOR]), ("espera", 1200),
        ("js", "document.querySelector('input[data-up=capa]').closest('.pk-img').scrollIntoView({block:'center'})")],
    4: PK_FOTO + [("rolar", "[data-a=tirarParte][data-s=galeria]"), ("toque", "[data-a=tirarParte][data-s=galeria]"), ("espera", 900),
        ("js", "document.querySelector('[data-a=devolverParte]').scrollIntoView({block:'center'})")],
    5: PK_PRONTO + [("toque", "#abaPrev"), ("esperasel", "#paginas canvas, #paginas img"), ("espera", 2500), ("foto",), ("rolar", "[data-a=pdf]"), ("baixa", "[data-a=pdf]", -2)],
  },
  "colagem-carrossel": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", "h3[data-seta=mkt2_edicao]"), ("toque", "h3[data-seta=mkt2_edicao]"), ("espera", 500), ("rolar", 'a.menu-card[href="colagem.html"]'), ("toque", 'a.menu-card[href="colagem.html"]')],
    1: [("abrir", "colagem.html"), FC_ESPERA, ("toque", "#fcFmt"), ("escolhe", "#fcFmt", "car45"), ("toque", "#fcSlides"), ("js", "__colagem.mudarSlides(5)"), ("espera", 800), TOPO],
    2: FC_CAR + [("rolar", "[data-cat=carrossel]"), ("toque", "[data-cat=carrossel]"), ("toque", "[data-tipo=anim]"), ("rolar", "[data-mod=recap-evento]"), ("toque", "[data-mod=recap-evento]"), ("espera", 900), TOPO],
    3: FC_MOD + [("toque", "#fcAbas [data-aba=fot]"), ("toque", "label.fc-imp:has(#fcArq)"), ("arquivo", "#fcArq", FC_EVENTO), ("espera", 2500), ("toque", "[data-acao=encher]"), ("espera", 800), TOPO],
    4: FC_FOT + [("toquexy", "#fcCv", 0.3, 0.55), ("espera", 600), ("rolar", "[data-cfiltro=vivo]"), ("toque", "[data-cfiltro=vivo]"), ("rolar", "[data-cacao=soltar]"), ("toque", "[data-cacao=soltar]"), TOPO],
    5: FC_FOT + [("toque", "#fcAbas [data-aba=aju]"), ("rolar", "[data-est=polaroid]"), ("toque", "[data-est=polaroid]"), ("rolar", "[data-fundo=linho]"), ("toque", "[data-fundo=linho]"), TOPO],
    6: FC_AJU + [("rolar", "[data-tt='0']"), ("toque", "[data-tt='0']"), ("digita", "[data-tt='0']", "CONVENÇÃO\n2026"), ("espera", 600), ("rolar", "[data-tfv]"), ("toque", "[data-tfv] >> nth=2"), TOPO],
    7: FC_TXT + [("rolar", "[data-novoade=fala]"), ("toque", "[data-novoade=fala]"), ("rolar", "[data-ap=txt]"), ("digita", "[data-ap=txt]", "que noite!"), ("rolar", "[data-novoade='🎉']"), ("toque", "[data-novoade='🎉']"),
        ("rolar", "[data-aacao=borda]"), ("toque", "[data-aacao=borda]"), TOPO],
    8: FC_ADE + [("toque", "#fcAbas [data-aba=mov]"), ("rolar", "[data-ent=montar]"), ("toque", "[data-ent=montar]"), ("rolar", "[data-over=confete]"), ("toque", "[data-over=confete]"),
        ("rolar", "[data-trilha] >> nth=0"), ("toque", "[data-trilha] >> nth=0"), TOPO, ("toque", "#fcTocar"), ("espera", 2600)],
    9: FC_MOV + [("toque", "#fcBaixar"), ("espera", 800), ("toque", "#fcPartes"), ("espera", 1500)],
  },
  "colagem-post": {
    0: [("abrir", "colagem.html"), FC_ESPERA, ("toque", "#fcFmt"), ("escolhe", "#fcFmt", "post"), ("espera", 600), TOPO],
    1: [("abrir", "colagem.html"), FC_ESPERA, ("escolhe", "#fcFmt", "post"), ("rolar", "[data-cat=aniversario]"), ("toque", "[data-cat=aniversario]"), ("rolar", "[data-mod=niver-festa]"), ("toque", "[data-mod=niver-festa]"), ("espera", 900), TOPO],
    2: FP_BASE + [("toque", "#fcAbas [data-aba=fot]"), ("toque", "label.fc-imp:has(#fcArq)"), ("arquivo", "#fcArq", FC_AMIGOS), ("espera", 2500), TOPO],
    3: FP_FOT + [("toque", "#fcAbas [data-aba=mod]"), ("rolar", "[data-lay='5m']"), ("toque", "[data-lay='5m']"), ("toque", "#fcAbas [data-aba=aju]"), ("rolar", "[data-forma=redondo]"), ("toque", "[data-forma=redondo]"), TOPO],
    4: FP_GRA + [("rolar", "[data-est=scrap]"), ("toque", "[data-est=scrap]"), ("rolar", "[data-filtro=quente]"), ("toque", "[data-filtro=quente]"), ("rolar", "[data-fundo=kraft]"), ("toque", "[data-fundo=kraft]"), TOPO],
    5: FP_EST + [("rolar", "#fcTextos [data-acao=novotexto]"), ("toque", "#fcTextos [data-acao=novotexto]"), ("espera", 500), ("digita", "#fcTextos .fc-tx.on textarea", "Feliz aniversário, Ana!"), ("js", "var T=__colagem.P().textos;T[T.length-1].y=0.9;__colagem.ver()"), ("espera", 600), ("js", "__colagem.tocar();__colagem.tocar();__colagem.ver()"), ("espera", 400), TOPO],
    6: FP_TXT + [("toque", "#fcBaixar"), ("espera", 800), ("toque", "#fcPng"), ("espera", 1500)],
  },
  "album3d": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", 'h3[data-seta="mkt2_3d"]'), ("toque", 'h3[data-seta="mkt2_3d"]'), ("rolar", 'a.menu-card[href="album3d.html"]'), ("toque", 'a.menu-card[href="album3d.html"]')],
    1: AL_BASE + [("toque", "#alFmt"), ("escolhe", "#alFmt", "9:16"), ("espera", 600), AL_PARA(2.5), TOPO],
    2: AL_BASE + [("rolar", "[data-cat=album]"), ("toque", "[data-cat=album]"), ("rolar", "[data-mod=livro]"), ("toque", "[data-mod=livro]"), ("espera", 1200), AL_PARA(6), TOPO],
    3: AL_MOD + [("toque", "#alAbas [data-aba=fot]"), ("toque", "#alImportar"), ("arquivo", "#alArq", AL_FOTOS), ("espera", 2500), AL_PARA(), ("rolar", "#alMidias"), ("foto",), TOPO],
    4: AL_FOT + [("rolar", "#alSomEscolher"), ("toque", "#alSomEscolher"), ("arquivo", "#alArqSom", AL_SOM_ARQ), ("espera", 2500), ("js", "document.getElementById('alMusica').scrollIntoView({block:'center'})"), AL_PARA()],
    5: AL_SOM + [("toque", "#alAbas [data-aba=aju]"), ("rolar", "#alTp"), ("rolar", "#alNaBatida"), ("toque", "#alNaBatida"), ("espera", 800), AL_PARA(), ("rolar", "#alFotosN")],
    6: AL_SOM + [("toque", "#alAbas [data-aba=aju]"), ("rolar", "[data-grupo=cartao] [data-v='4:5']"), ("toque", "[data-grupo=cartao] [data-v='4:5']"), ("rolar", "[data-grupo=borda] [data-v=branca]"),
        ("toque", "[data-grupo=borda] [data-v=branca]"), ("rolar", "[data-grupo=fundo] [data-v=linho]"), ("toque", "[data-grupo=fundo] [data-v=linho]"), ("espera", 700), AL_PARA(), TOPO],
    7: AL_AJU + [("rolar", "h4[data-seta=al_titulo]"), ("toque", "h4[data-seta=al_titulo]"), ("digita", "#alTit", "Ana & Léo"), ("digita", "#alSub", "22 de novembro de 2026"), ("espera", 800), AL_PARA(0.6), TOPO],
    8: AL_TIT + [AL_PARA(0.6), ("toque", "#alTocar"), ("espera", 2600), ("toque", "#alTocar"), ("espera", 600), ("js", "BWAlbumEditor.ver(4.9)"), ("toquexy", "#alCv", 0.5, 0.5), ("espera", 600)],
    9: AL_TIT + [("toque", "#alExportar"), ("espera", 800), ("toque", "#alGerar"), ("esperasel", "#alPronto:not([hidden])"), ("espera", 1200)],
  },
  "flyer": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", 'h3[data-seta="mkt2_ia"]'), ("toque", 'h3[data-seta="mkt2_ia"]'), ("rolar", 'a.menu-card[href="criador.html"]'), ("toque", 'a.menu-card[href="criador.html"]')],
    1: [("abrir", "criador.html"), CR_ESPERA, TOPO, ("toque", "#tipos [data-v=flyer]"), ("rolar", "#subtipos [data-v=curso]"), ("toque", "#subtipos [data-v=curso]"), ("espera", 700)],
    2: CR_FLY + [("rolar", "[data-c=titulo]"), ("digita", "[data-c=titulo]", "Workshop de Transmissão ao Vivo"), ("digita", "[data-c=subtitulo]", "Aprenda a montar uma live profissional para eventos corporativos"),] + [CR_C(k, v) for k, v in CR_TXT if k not in ("titulo", "subtitulo", "local", "preco")] + [("rolar", "[data-c=local]"), ("digita", "[data-c=local]", "Centro de Convenções"), ("rolar", "[data-c=preco]"), ("digita", "[data-c=preco]", "R$ 149"), ("espera", 600)],
    3: CR_DADOS + [("rolar", "#btnFoto"), ("toque", "#btnFoto"), ("arquivo", "#arqFoto", [os.path.join(FCX, "evento-1.jpg")]), ("espera", 1500), ("rolar", "[data-k=fotoModo][data-v=moldura]"), ("toque", "[data-k=fotoModo][data-v=moldura]"), ("espera", 600)],
    4: CR_FOTO + [("rolar", "[data-k=estilo][data-v=corporativo]"), ("toque", "[data-k=estilo][data-v=corporativo]"), ("rolar", "[data-k=formato][data-v=a4]"), ("toque", "[data-k=formato][data-v=a4]"), ("espera", 700)],
    5: CR_EST + [("rolar", "#btnProntos"), ("toque", "#btnProntos"), ("espera", 2500), ("rolar", "[data-op='1']"), ("toque", "[data-op='1']"), ("espera", 1200)],
    6: CR_ARTE + [("rolar", "[data-k=caixa][data-v=vidro]"), ("toque", "[data-k=caixa][data-v=vidro]"), ("rolar", "[data-seta=cra_qr]"), ("toque", "[data-seta=cra_qr]"), ("rolar", "[data-k=qr][data-v=zap]"), ("toque", "[data-k=qr][data-v=zap]"), ("espera", 1500)],
    7: CR_AJ + [("rolar", "#btnPdf"), ("baixa", "#btnPdf")],
  },
  "instalar-app": {
    0: [("abrir", "index.html"), ("toque", MAIS), ("rolar", "#bwMenu >> text=DOWNLOADS"), ("toque", "#bwMenu >> text=DOWNLOADS")],
    1: [("abrir", "downloads.html"), ("rolar", "text=BAIXAR PARA ANDROID"), ("toque", "text=BAIXAR PARA ANDROID")],
  },
  "tela-inicial": {
    0: [("abrir", "index.html"), ("toque", ".hub-tela >> nth=2")],
    1: [("abrir", "index.html"), ("digita", "#bpTexto", "gastei 50 no almoço"), ("toque", "#bpEnviar"), ("espera", 2500)],
    2: CONFIG,
  },
  "meu-assistente": {
    0: [("abrir", "index.html"), ("toque", MAIS), ("rolar", "#bwMenu >> text=Configurações"), ("toque", "#bwMenu >> text=Configurações"),
        ("rolar", "text=MEU ASSISTENTE"), ("toque", "text=MEU ASSISTENTE")],
    1: [("abrir", "meu-assistente.html"), ("digita", "#maNome", "Zé"), ("espera", 600)],
    2: [("abrir", "meu-assistente.html"), ("rolar", '[data-vis="ela"]'), ("toque", '[data-vis="ela"]'), ("toque", '[data-cor="#EC4899"]'), ("js", "scrollTo(0,0)")],
    3: [("abrir", "meu-assistente.html"), ("rolar", "#maVoz"), ("toque", '#maVoz [data-v="f"]'), ("toque", "#maOuvir2")],
  },
  "limites-ias": {
    0: CONFIG,
    1: [("abrir", "config.html"), ("rolar", "#cfgMinhasIas"), ("toque", '[data-mia="cf"] [data-a="abrir"]')],
    2: [("js", "localStorage.setItem('ui_minhas_ias', JSON.stringify({dono:'demo',cf:{conta:'0123456789abcdef0123456789abcdef',token:'exemplo-a1b2',usar:true,em:Date.now()}}))"),
        ("abrir", "config.html"), ("rolar", '[data-mia="cf"] [data-a="plat"]'), ("toque", '[data-mia="cf"] [data-a="plat"]')],
  },
  "conectar-cloudflare": {
    0: [("abrir", "config.html"), ("rolar", '[data-mia="cf"] [data-a="abrir"]'), ("toque", '[data-mia="cf"] [data-a="abrir"]')],
    5: [("abrir", "config.html"), ("clipboard", "chave-de-exemplo-0000-a1b2"), ("rolar", '[data-mia="cf"] [data-a="colar"]'), ("toque", '[data-mia="cf"] [data-a="colar"]')],
  },
  "conectar-gemini": {
    0: [("abrir", "config.html"), ("rolar", '[data-mia="gemini"] [data-a="abrir"]'), ("toque", '[data-mia="gemini"] [data-a="abrir"]')],
    4: [("abrir", "config.html"), ("clipboard", "chave-de-exemplo-0000-a1b2"), ("rolar", '[data-mia="gemini"] [data-a="colar"]'), ("toque", '[data-mia="gemini"] [data-a="colar"]')],
  },
  "decupar": {
    0: [("abrir", "video.html"), ("toque", ".va-f >> text=Mídia"), ("toque", "#veImportar"), ("arquivo", "#veArq", TAKES), ("espera", 2500), TOPO],
    1: VIDEO_COM_TAKES + [("rolar", "#veDecupBt"), ("toque", "#veDecupBt"), ("esperasel", "#veJanDecup"), ("digita", "#veDcCtx", "convenção de vendas"),
                          ("toque", "#veDcIr"), ("esperasel", "#veJanDecupVer")],
    2: VIDEO_COM_TAKES + [("clique", "#veDecupBt"), ("esperasel", "#veJanDecup"), ("clique", "#veDcIr"), ("esperasel", "#veJanDecupVer"),
                          ("rolar", "#veJanDecupVer [data-por] >> nth=5")],
    3: VIDEO_COM_TAKES + [("clique", "#veDecupBt"), ("esperasel", "#veJanDecup"), ("clique", "#veDcIr"), ("esperasel", "#veJanDecupVer"),
                          ("toque", "#veDcMontar"), ("clique", "#vaSheetOk"), ("espera", 800), TOPO, ("tecla", "Home"), ("tecla", "Shift+ArrowRight"), ("espera", 800)],
  },
  "editor-celular": {   # 01/12: o editor de vídeo no celular (alto-falante da camada e EXCLUIR à vista)
    0: [("abrir", "video.html"), ("toque", ".va-f >> text=Mídia"), ("arquivo", "#veArq", TAKES),
        ("js", "new Promise(r=>{const t=setInterval(()=>{if(Object.values(__video.MID).filter(m=>m.dur>0).length>=2){clearInterval(t);r()}},200)})"), TOPO,
        ("toque", "#veLib .ve-item >> nth=0"), ("espera", 900), ("toque", "#vaAdd"), ("toque", "#veLib .ve-item >> nth=1"), ("espera", 900), ("tecla", "Home"), ("espera", 2500)],
    1: VIDEO_NA_LINHA + [("toque", "#veFaixas [data-clip] >> nth=0"), ("espera", 700)],
    2: VIDEO_NA_LINHA + [("js", "__video.sel(__video.P().clips.filter(c=>c.tipo===\"video\").sort((a,b)=>a.ini-b.ini)[0].id)"), ("espera", 700), ("tecla", "Shift+ArrowRight"), ("toque", ".va-f >> text=Dividir"), ("espera", 800)],
    3: VIDEO_NA_LINHA + [("toque", ".va-som.grande"), ("espera", 700)],
    4: VIDEO_NA_LINHA + [("js", "__video.sel(__video.P().clips.filter(c=>c.tipo===\"video\").sort((a,b)=>a.ini-b.ini)[0].id)"), ("espera", 700), ("toque", "#vaFaixa .va-f.perigo"), ("espera", 800)],
    5: VIDEO_NA_LINHA + [("toque", "#vaPlay"), ("espera", 1600)],
  },
  "exportar-redes": {
    0: VIDEO_COM_TAKES + [("rolar", "#veProxyBt"), ("toque", "#veProxyBt")],
    1: VIDEO_NA_LINHA + [("rolar", ".va-f >> text=Marcar entrada"), ("toque", ".va-f >> text=Marcar entrada"), TOPO],
    2: VIDEO_NA_LINHA + [("toque", "#vaExportar"), ("esperasel", '[data-pronto="insta"]'), ("toque", '[data-pronto="insta"]'), ("rolar", "#veExIr"), ("toque", "#veExIr"), ("espera", 2500)],
  },
  "foto-ia": {
    0: [("abrir", "fotos.html"), ("toque", "#solta"), ("arquivo", "#arquivos", [FOTO_PESSOA]), ("espera", 1500)],
    1: [("abrir", "fotos.html"), ("arquivo", "#arquivos", [FOTO_PESSOA]), ("espera", 1500), ("rolar", ".ed-abas >> text=IA"), ("toque", ".ed-abas >> text=IA")],
    2: [("abrir", "fotos.html"), ("arquivo", "#arquivos", [FOTO_PESSOA]), ("espera", 1500), ("clique", ".ed-abas >> text=IA"), ("espera", 600),
        ("digita", 'textarea[data-k="iaPedido"]', "cabelo cacheado ruivo"), ("rolar", '[data-k="iaCriar"]'), ("toque", '[data-k="iaCriar"]'), ("espera", 2000), TOPO],
    3: [("abrir", "fotos.html"), ("arquivo", "#arquivos", [FOTO_PESSOA]), ("espera", 1500), ("clique", ".ed-abas >> text=IA"), ("espera", 600),
        ("js", "var t=document.querySelector('textarea[data-k=iaPedido]');t.value='cabelo cacheado ruivo';t.dispatchEvent(new Event('input',{bubbles:true}))"),
        ("clique", '[data-k="iaCriar"]'), ("espera", 2000), TOPO,
        ("toque", '#edFotos button[data-i="0"]'), ("espera", 600), ("toque", '#edFotos button[data-i="1"]'), ("espera", 600), ("toque", "#edSalvar")],
  },
  "fotos-pdf": {
    0: [("abrir", "negocio.html"), ("rolar", 'h3[data-seta="emp-ferr2"]'), ("toque", 'h3[data-seta="emp-ferr2"]'), ("rolar", 'a.bw-tool-card[href="pdf.html"]'), ("toque", 'a.bw-tool-card[href="pdf.html"]')],
    1: [("abrir", "pdf.html"), ("toque", '#abas [data-aba="fotos"]'), ("toque", "#pfSolta"), ("arquivo", "#fArq", RECIBOS), ("espera", 1500), ("js", "document.getElementById('fLista').scrollIntoView({block:'center'})")],
    2: PF_BASE + [("rolar", "#fTam"), ("toque", "#fTam"), ("escolhe", "#fTam", "a4"), ("espera", 600), ("js", "scrollBy(0, document.getElementById('fTam').getBoundingClientRect().top - 90)")],
    3: PF_ED + [("rolar", "#pfZoom"), ("toque", "#pfZoom"), ("js", "var r=document.getElementById('pfZoom');r.value=130;r.dispatchEvent(new Event('input'))"), ("espera", 700),
                ("rolar", "#pfCentro"), ("toque", "#pfCentro"), ("espera", 600), ("rolar", "#pfEncx"), ("toque", "#pfEncx"), ("espera", 700)],
    4: PF_ED + [("rolar", "#pfCtC"), ("toque", "#pfCtC"), ("js", "var r=document.getElementById('pfCtC');r.value=4;r.oninput()"), ("espera", 700),
                ("toque", "#pfCtE"), ("js", "var r=document.getElementById('pfCtE');r.value=3;r.oninput()"), ("espera", 700)],
    5: PF_ED + [("rolar", '#pfModos [data-modo="doc"]'), ("toque", '#pfModos [data-modo="doc"]'), ("espera", 700), ("rolar", "#pfTodas"), ("toque", "#pfTodas"), ("espera", 700),
                ("rolar", "#pfPronto"), ("toque", "#pfPronto")],
    6: PF_BASE + [("rolar", "#pfNova"), ("toque", "#pfNova"), ("espera", 700), ("js", "document.getElementById('pfNova').scrollIntoView({block:'center'})")],
    7: PF_BASE + [("rolar", "#fGo"), ("baixa", "#fGo")],
  },
  "juntar-pdf": {
    0: [("abrir", "pdf.html"), ("toque", '#abas [data-aba="juntar"]'), ("toque", '.tf-soltar[data-alvo="jArq"]'), ("arquivo", "#jArq", [ORCAMENTO, CONTRATO]), ("espera", 1500), ("js", "document.getElementById('jLista').scrollIntoView({block:'start'})")],
    1: [("abrir", "pdf.html#juntar"), ("arquivo", "#jArq", [ORCAMENTO, CONTRATO]), ("espera", 1500), ("rolar", "#jGo"), ("baixa", "#jGo")],
  },
  "separar-pdf": {
    0: [("abrir", "pdf.html"), ("toque", '#abas [data-aba="separar"]'), ("toque", '.tf-soltar[data-alvo="sArq"]'), ("arquivo", "#sArq", [CONTRATO]), ("espera", 1500), ("js", "document.getElementById('sVer').scrollIntoView({block:'center'})")],
    1: SP_BASE + [("rolar", "#sVer .pv-pg >> nth=1"), ("toque", "#sVer .pv-pg >> nth=1"), ("espera", 600), ("rolar", "#sPag"), ("js", "document.getElementById('sVer').scrollIntoView({block:'center'})")],
    2: SP_BASE + [("clique", "#sVer .pv-pg >> nth=1"), ("espera", 500), ("rolar", "#sGo"), ("baixa", "#sGo")],
  },
  "marca-pdf": {
    0: [("abrir", "pdf.html"), ("toque", '#abas [data-aba="marca"]'), ("toque", '.tf-soltar[data-alvo="mArq"]'), ("arquivo", "#mArq", [ORCAMENTO]), ("espera", 1500), ("js", "document.getElementById('mVer').scrollIntoView({block:'center'})")],
    1: MK_BASE + [("rolar", '#mProntos [data-mp="CÓPIA"]'), ("toque", '#mProntos [data-mp="CÓPIA"]'), ("espera", 500), ("rolar", "#mPos"), ("toque", "#mPos"), ("escolhe", "#mPos", "mosaico"), ("espera", 600),
                  ("js", "document.getElementById('mVer').scrollIntoView({block:'center'})")],
    2: MK_BASE + [("rolar", '#mTipo [data-mt="imagem"]'), ("toque", '#mTipo [data-mt="imagem"]'), ("espera", 400), ("arquivo", "#mImgArq", [LOGO]), ("espera", 1200), ("rolar", "#mPos"),
                  ("toque", "#mPos"), ("js", "var e=document.getElementById('mPos');e.value='br';e.dispatchEvent(new Event('change'))"), ("js", "var r=document.getElementById('mOp');r.value=70;r.dispatchEvent(new Event('input'));r=document.getElementById('mTam');r.value=60;r.dispatchEvent(new Event('input'))"),
                  ("espera", 600), ("js", "document.getElementById('mVer').scrollIntoView({block:'center'})")],
    3: MK_BASE + [("clique", '#mTipo [data-mt="imagem"]'), ("arquivo", "#mImgArq", [LOGO]), ("espera", 1200), ("js", "var e=document.getElementById('mPos');e.value='br';e.dispatchEvent(new Event('change'))"),
                  ("js", "var r=document.getElementById('mOp');r.value=70;r.dispatchEvent(new Event('input'));r=document.getElementById('mTam');r.value=60;r.dispatchEvent(new Event('input'))"),
                  ("espera", 500), ("rolar", "#mGo"), ("baixa", "#mGo")],
  },
  "assinar-pdf": {
    0: [("abrir", "pdf.html"), ("toque", '#abas [data-aba="assinar"]'), ("toque", '.tf-soltar[data-alvo="aArq"]'), ("arquivo", "#aArq", [CONTRATO]), ("espera", 1500), ("js", "document.getElementById('aVer').scrollIntoView({block:'center'})")],
    1: [("abrir", "pdf.html#assinar"), ("arquivo", "#aArq", [CONTRATO]), ("espera", 1500), ("desenha", "#aPad"), ("js", "var t=document.getElementById('aTam');t.value=40;t.dispatchEvent(new Event('input'))"), ("rolar", "#aCanvas"), ("toque", "#aCanvas")],
    2: [("abrir", "pdf.html#assinar"), ("arquivo", "#aArq", [CONTRATO]), ("espera", 1500), ("desenha", "#aPad"), ("js", "var t=document.getElementById('aTam');t.value=40;t.dispatchEvent(new Event('input'))"), ("clique", "#aCanvas"), ("rolar", "#aGo"), ("baixa", "#aGo", 1)],
  },
  "assistente-texto": {
    0: [("abrir", "negocio.html"), ("rolar", 'h3[data-seta="emp-mkt2"]'), ("toque", 'h3[data-seta="emp-mkt2"]'), ("rolar", 'a.bw-tool-card[href="assistente.html#legenda"]'), ("toque", 'a.bw-tool-card[href="assistente.html#legenda"]')],
    1: [("abrir", "assistente.html#legenda"), ("espera", 1500), ("digita", "#lgTema", TEMA_LEGENDA), ("rolar", "#btnGerar"), ("toque", "#btnGerar"), ("espera", 2500), ("rolar", "#saida")],
    2: [("abrir", "assistente.html#legenda"), ("espera", 1500), ("js", "var t=document.getElementById('lgTema');t.value=" + json.dumps(TEMA_LEGENDA) + ";t.dispatchEvent(new Event('input',{bubbles:true}))"),
        ("clique", "#btnGerar"), ("espera", 2500), ("rolar", "#btnCopiar"), ("toque", "#btnCopiar")],
  },
  "convite-animado": {
    0: [("abrir", "criador.html"), ("toque", ".cr-tipo >> text=CONVITE")],
    1: [("abrir", "criador.html"), ("clique", ".cr-tipo >> text=CONVITE"), ("rolar", "#bib .cr-mod >> nth=0"), ("toque", "#bib .cr-mod >> nth=0"), ("js", "scrollTo(0,0)")],
    2: [("abrir", "criador.html"), ("clique", ".cr-tipo >> text=CONVITE"), ("clique", "#bib .cr-mod >> nth=0"), ("rolar", '#animLiga [data-v="sim"]'), ("toque", '#animLiga [data-v="sim"]'),
        ("rolar", "[data-ait=\"borboleta\"]"), ("toque", "[data-ait=\"borboleta\"]"), ("js", "scrollTo(0,0)")],
    3: [("abrir", "criador.html"), ("clique", ".cr-tipo >> text=CONVITE"), ("clique", "#bib .cr-mod >> nth=0"), ("rolar", "#btnVideo"), ("toque", "#btnVideo"), ("espera", 1500)],
  },
  "central": {
    0: [("abrir", "index.html"), ("toque", MAIS), ("rolar", "#bwMenu >> text=BW Hub Pro"), ("toque", "#bwMenu >> text=BW Hub Pro")],
    1: [CT_SEED, ("abrir", "central.html"), ("espera", 800), ("rolar", ".ct-grupo >> nth=1")],
    2: [CT_SEED, ("abrir", "central.html"), ("espera", 800), ("toque", ".ct-abas [data-aba=disp]"), ("toque", ".ct-app[data-app=colagem]")],
    3: [CT_SEED, ("abrir", "central.html?app=colagem"), ("espera", 900), ("toque", "#ctFolha [data-f=instalar]"), ("espera", 900)],
    4: [CT_SEED2, ("abrir", "central.html?app=colagem"), ("espera", 900), ("toque", "#ctFolha a[href*=app-inicio]"), ("espera", 1500)],
    5: [CT_SEED2, ("abrir", "central.html?app=colagem"), ("espera", 900), ("toque", "#ctFolha [data-f=icone]"), ("espera", 1500)],
    6: [CT_SEED2, ("abrir", "central.html"), ("espera", 800), ("toque", "#ctAppBt"), ("espera", 1200), ("rolar", ".ct-abas")],
  },
  "legendas": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", "h3[data-seta=mkt2_texto]"), ("toque", "h3[data-seta=mkt2_texto]"), ("espera", 500), ("rolar", 'a.menu-card[href="transcricao.html"]'), ("toque", 'a.menu-card[href="transcricao.html"]')],
    1: [("abrir", "transcricao.html"), ("espera", 1200), ("toque", "#motor"), ("escolhe", "#motor", "nuvem"), ("toque", "#idioma")],
    2: [("abrir", "transcricao.html"), ("espera", 1200), ("toque", "#soltar"), ("arquivo", "#arq", [os.path.join(EXEMPLOS, "recado-da-equipe.mp3")]), ("esperasel", "#resultado:not([hidden])"), ("espera", 800), ("rolar", "#resultado")],
    3: [("abrir", "transcricao.html"), ("espera", 1200), ("arquivo", "#arq", [os.path.join(EXEMPLOS, "recado-da-equipe.mp3")]), ("esperasel", "#resultado:not([hidden])"), ("espera", 800), ("rolar", "#bSrt"), ("toque", "#bSrt")],
  },
  "prompt": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", "h3[data-seta=mkt2_ia]"), ("toque", "h3[data-seta=mkt2_ia]"), ("espera", 500), ("rolar", 'a.menu-card[href="promptia.html"]'), ("toque", 'a.menu-card[href="promptia.html"]')],
    1: [("abrir", "promptia.html"), ("espera", 1200), ("toque", "#piCats [data-cat] >> nth=2"), ("espera", 700), ("rolar", "#piCar")],
    2: [("abrir", "promptia.html"), ("espera", 1200), ("clipboard", ""), ("rolar", ".pi-card [data-copiar] >> nth=0"), ("toque", "[data-copiar] >> nth=0"), ("espera", 700)],
    3: [("abrir", "promptia.html"), ("espera", 1200), ("rolar", ".pi-pill[data-aba=como] >> nth=0"), ("toque", ".pi-pill[data-aba=como] >> nth=0"), ("espera", 600), ("toque", ".pi-pill[data-aba=onde] >> nth=0")],
  },
  "personagens": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", "h3[data-seta=mkt2_ia]"), ("toque", "h3[data-seta=mkt2_ia]"), ("espera", 500), ("rolar", 'a.menu-card[href="personagens.html"]'), ("toque", 'a.menu-card[href="personagens.html"]')],
    1: [("abrir", "personagens.html"), ("espera", 1200), ("toquejs", "#pgNovo"), ("espera", 600), ("digita", "#agTexto", PG_FRASE1), ("toque", "#agEnviar"), ("espera", 1500)],
    2: [("abrir", "personagens.html"), ("espera", 1200), ("js", "document.getElementById('pgNovo').click()"), ("espera", 600), ("js", PG_JS1), ("espera", 1500), ("digita", "#agTexto", "O nome dele é Bitinho"), ("toque", "#agEnviar"), ("espera", 1500), ("rolar", "#fxNome")],
    3: [("abrir", "personagens.html"), ("espera", 1200), ("js", "document.getElementById('pgNovo').click()"), ("espera", 600), ("js", PG_JS1), ("espera", 1500), ("js", PG_JS2), ("espera", 1500), ("rolar", "#fxImagem"), ("toque", "#fxImagem"), ("espera", 3000), ("rolar", "#fxImg")],
    4: [("abrir", "personagens.html"), ("espera", 1200), ("js", "document.getElementById('pgNovo').click()"), ("espera", 600), ("js", PG_JS1), ("espera", 1500), ("js", PG_JS2), ("espera", 1500), ("clique", "#fxImagem"), ("espera", 3000), ("rolar", "#fxSalvar"), ("toque", "#fxSalvar"), ("espera", 1800), TOPO],
  },
  "invest": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Minha casa"), ("espera", 1200), ("rolar", "h3[data-seta=casa-invest2]"), ("toque", "h3[data-seta=casa-invest2]"), ("espera", 500), ("rolar", 'a.bw-tool-card[href="investimentos-painel.html"]'), ("toque", 'a.bw-tool-card[href="investimentos-painel.html"]')],
    1: [("abrir", "investimentos-painel.html"), ("espera", 1200), ("rolar", "#abas"), ("toque", "#abas >> text=FIIS"), ("espera", 600), ("rolar", "#fAtivo")],
    2: [("abrir", "investimentos-painel.html"), ("espera", 1200), ("clique", "#abas >> text=FIIS"), ("espera", 600), ("digita", "#fAtivo", "Fundo imobiliário de exemplo"), ("digita", "#fQtd", "4"), ("toque", "#fModo"), ("escolhe", "#fModo", "u"), ("digita", "#fValor", "98,50"), ("rolar", "#fTotal")],
    3: [("abrir", "investimentos-painel.html"), ("espera", 1200), ("clique", "#abas >> text=FIIS"), ("espera", 600), ("js", IV_JS), ("espera", 300), ("rolar", "#fAdd"), ("toque", "#fAdd"), ("espera", 1200), ("rolar", "#tLanc")],
    4: [("abrir", "investimentos-painel.html"), ("espera", 1200), ("clique", "#abas >> text=FIIS"), ("espera", 600), ("js", IV_JS), ("clique", "#fAdd"), ("espera", 1200), TOPO, ("rolar", "#gClasse")],
  },
  "casa": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Minha casa")],
    1: [CS_SEED, ("abrir", "casa.html"), ("espera", 1200), ("rolar", "a.amb-principal >> nth=0")],
    2: [CS_SEED, ("abrir", "casa.html"), ("espera", 1200), ("rolar", "h3[data-seta=casa-gestao2]"), ("toque", "h3[data-seta=casa-gestao2]"), ("espera", 600)],
    3: [CS_SEED, ("abrir", "casa.html"), ("espera", 1200), ("rolar", "#bwAgenda")],
  },
  "telas": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", "h3[data-seta=mkt2_motion]"), ("toque", "h3[data-seta=mkt2_motion]"), ("espera", 500), ("rolar", 'a.menu-card[href="telas.html"]'), ("toque", 'a.menu-card[href="telas.html"]')],
    1: [("abrir", "telas.html"), ("espera", 1500), ("toque", "#tlImportar"), ("arquivo", "#tlArq", TL_FOTOS), ("espera", 1500), ("rolar", "#tlMidias")],
    2: [("abrir", "telas.html"), ("espera", 1500), ("arquivo", "#tlArq", TL_FOTOS), ("espera", 1500), ("rolar", "#tlMusica"), ("toque", "#tlSomEscolher"), ("arquivo", "#tlArqSom", [os.path.join(EXEMPLOS, "trilha-exemplo.mp3")]), ("espera", 2500), ("rolar", "#tlMusica")],
    3: [("abrir", "telas.html"), ("espera", 1500), ("arquivo", "#tlArq", TL_FOTOS), ("espera", 1500), ("rolar", "#tlPacote"), ("toque", "#tlPacote"), ("escolhe", "#tlPacote", "suave"), ("rolar", "#tlMontar"), ("toque", "#tlMontar"), ("espera", 1800), TOPO],
    4: [("abrir", "telas.html"), ("espera", 1500), ("arquivo", "#tlArq", TL_FOTOS), ("espera", 1500), ("js", "document.getElementById('tlMontar').click()"), ("espera", 1500), ("rolar", "#tlExportar"), ("toque", "#tlExportar"), ("espera", 800), ("toque", "#tlGerar"), ("esperasel", "#tlBaixar:visible"), ("espera", 800)],
  },
  "logo3d": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", "h3[data-seta=mkt2_3d]"), ("toque", "h3[data-seta=mkt2_3d]"), ("espera", 500), ("rolar", 'a.menu-card[href="3d.html"]'), ("toque", 'a.menu-card[href="3d.html"]')],
    1: [("abrir", "3d.html"), ("espera", 1500), ("toque", "[data-m=logo]"), ("espera", 800), ("rolar", "#d3AbrirImg"), ("toque", "#d3AbrirImg"), ("arquivo", "#d3Img", [os.path.join(EXEMPLOS, "logo-exemplo.png")]), ("espera", 1500), TOPO],
    2: [("abrir", "3d.html"), ("espera", 1500), ("js", "document.querySelector('[data-m=logo]').click()"), ("espera", 800), ("arquivo", "#d3Img", [os.path.join(EXEMPLOS, "logo-exemplo.png")]), ("espera", 1500), ("rolar", D3_ACAB), ("toque", D3_ACAB), ("espera", 600), ("js", "document.getElementById('d3Cv').scrollIntoView({block:'center'})"), ("espera", 1500)],
    3: [("abrir", "3d.html"), ("espera", 1500), ("js", "document.querySelector('[data-m=logo]').click()"), ("espera", 800), ("arquivo", "#d3Img", [os.path.join(EXEMPLOS, "logo-exemplo.png")]), ("espera", 1500), ("toque", "[data-aba=cena] >> visible=true"), ("espera", 600), ("rolar", D3_MOV), ("toque", D3_MOV), ("escolhe", D3_MOV, "vaivem"), ("espera", 900)],
    4: [("abrir", "3d.html"), ("espera", 1500), ("js", "document.querySelector('[data-m=logo]').click()"), ("espera", 800), ("arquivo", "#d3Img", [os.path.join(EXEMPLOS, "logo-exemplo.png")]), ("espera", 1500), ("toque", "[data-aba=exportar] >> visible=true"), ("espera", 600), ("rolar", "#d3Png"), ("toque", "#d3Png"), ("espera", 900)],
  },
  "motion": {
    0: [("abrir", "index.html"), ("toque", ".bw-abas >> text=Marketing"), ("rolar", "h3[data-seta=mkt2_motion]"), ("toque", "h3[data-seta=mkt2_motion]"), ("espera", 500), ("rolar", 'a.menu-card[href="motion.html"]'), ("toque", 'a.menu-card[href="motion.html"]')],
    1: [("abrir", "motion.html"), ("espera", 2000), ("toque", "#maModelos"), ("espera", 900), ("toque", "[data-modelo=impacto]"), ("espera", 1200), ("js", "BWMotionEditor.ver(2.6)"), ("espera", 500)],
    2: [("abrir", "motion.html"), ("espera", 2000), ("js", MO_MOD), ("espera", 1200), ("toque", "#maPlay"), ("espera", 1600)],
    3: [("abrir", "motion.html"), ("espera", 2000), ("js", MO_MOD), ("espera", 1200), ("toque", "#moPistas [data-barra] >> nth=1"), ("js", "var e=BWMotionEditor;e.selecionar(e.projeto().itens[1].id)"), ("espera", 900), ("toque", "#maFaixa .ma-f >> text=Entrada"), ("espera", 1000), ("toque", "text=Elástico >> visible=true"), ("espera", 1200)],
    4: [("abrir", "motion.html"), ("espera", 2000), ("js", MO_MOD), ("espera", 1200), ("toque", "#maExportar"), ("espera", 1200)],
  },
  "lancamento": {
    0: [("abrir", "negocio.html"), ("toque", "a.amb-principal[href*=lancamentos]")],
    1: [("abrir", "lancamentos.html?a=pj"), ("toque", "#lcNovo"), ("toque", '[data-que="gasto"]'), ("toque", '[data-dest="neg_saida"]')],
    2: [("abrir", "lancamentos.html?a=pj"), ("clique", "#lcNovo"), ("clique", '[data-que="gasto"]'), ("clique", '[data-dest="neg_saida"]'),
        ("digita", "#fxValor", "150,00"), ("digita", "#fxDesc", "Almoço da equipe"), ("rolar", "#fxLancar"), ("toque", "#fxLancar"), ("rolar", "text=Almoço da equipe")],
    3: [("abrir", "lancamentos.html?a=pj"), ("rolar", "[data-ed] >> nth=0"), ("toque", "[data-ed] >> nth=0")],
  },
  "orcamento": {
    0: [("abrir", "negocio.html"), ("rolar", 'h3[data-seta="emp-gestao2"]'), ("toque", 'h3[data-seta="emp-gestao2"]'), ("rolar", 'a.bw-tool-card[href="propostas.html"]'), ("toque", 'a.bw-tool-card[href="propostas.html"]')],
    1: [("abrir", "propostas.html"), ("espera", 800), PR_EMP, ("toque", "#btnNovo")],
    2: PR_B1 + [("rolar", '[data-a="botao"][data-v="b_led"]'), ("toque", '[data-a="botao"][data-v="b_led"]'), ("rolar", ".pr-itens")],
    3: PR_B2 + [("rolar", '.pr-in[data-k="cliente.nome"]'), ("digita", '.pr-in[data-k="cliente.nome"]', "Juliana Costa"), ("digita", '.pr-in[data-k="cliente.empresa"]', "Cooperativa Exemplo")],
    4: PR_B3 + [("rolar", '[data-a="tira"][data-l="equip"] >> nth=1'), ("toque", '[data-a="tira"][data-l="equip"] >> nth=1')],
    5: PR_B3 + [("rolar", '.pr-in[data-k="datas.ini"]'), PR_K("datas.ini", "2026-12-12"), ("digita", '.pr-in[data-k="datas.local"]', "Expominas, Belo Horizonte"), PR_K("datas.montagem", "No dia anterior")],
    6: PR_B5 + [("rolar", '[data-a="opcoesCampo"][data-k="pagamento"]'), ("toque", '[data-a="opcoesCampo"][data-k="pagamento"]'), ("toque", '.pr-opc-it[data-v="50% na assinatura e 50% no dia do evento"]'),
        ("espera", 500), PR_K("validade", "15"), ("rolar", '.pr-in[data-k="validade"]')],
    7: PR_B6 + [("rolar", '[data-a="pdfEd"]'), ("baixa", '[data-a="pdfEd"]', 2)],
    8: PR_B6 + [("rolar", '[data-a="stEd"][data-v="enviado"]'), ("toque", '[data-a="stEd"][data-v="enviado"]'), ("espera", 900), ("js", "scrollTo(0,0)"), ("foto",)],
    9: PR_B6 + [PR_CK('[data-a="stEd"][data-v="enviado"]'), ("espera", 900), ("rolar", '[data-a="stEd"][data-v="aprovado"]'), ("toque", '[data-a="stEd"][data-v="aprovado"]'), ("espera", 900)],
    10: PR_B6 + [PR_CK('[data-a="stEd"][data-v="enviado"]'), ("espera", 900), PR_CK('[data-a="stEd"][data-v="aprovado"]'), ("espera", 900), ("toque", '[data-a="evento"]'), ("espera", 1200)],
  },
  "orcamento-cab": {
    0: [("abrir", "propostas.html"), ("espera", 800), PR_EMP, ("toque", "#btnNovo"), ("espera", 600), ("rolar", "#prCab .pr-cab-op >> nth=0")],
    1: PR_B1 + [("rolar", "#prCab label.pr-up"), ("toque", "#prCab label.pr-up"), ("arquivo", '#prCab input[data-up="logo"]', [LOGO]), ("espera", 1200), ("rolar", "#prCab .pr-cab-op >> nth=3")],
    2: PR_LOGO + [("rolar", '#prCab .pr-cab-op[data-v="escuro"]'), ("toque", '#prCab .pr-cab-op[data-v="escuro"]'), ("espera", 600), ("toque", '[data-a="verPrevia"]'), ("espera", 900)],
    3: PR_LOGO + [PR_CK('#prCab .pr-cab-op[data-v="escuro"]'), ("espera", 500), ("rolar", '#prCab [data-k="lay"][data-v="centro"]'), ("toque", '#prCab [data-k="lay"][data-v="centro"]'),
        ("toque", '#prCab [data-k="fundo"][data-v="branco"]'), ("toque", '#prCab [data-k="tam"][data-v="g"]'), ("espera", 500)],
    4: PR_CAB + [("toque", '[data-a="verPrevia"]'), ("espera", 1000)],
    5: PR_CAB + [("rolar", '#prCab [data-a="cabPadrao"]'), ("toque", '#prCab [data-a="cabPadrao"]'), ("espera", 900)],
    6: PR_CAB + [PR_CK('[data-a="botao"][data-v="b_led"]'), ("espera", 600), PR_K("cliente.nome", "Juliana Costa"), PR_K("cliente.empresa", "Cooperativa Exemplo"), ("espera", 500),
        ("rolar", '[data-a="pdfEd"]'), ("baixa", '[data-a="pdfEd"]', -1)],
  },
  "evento": {
    0: [("abrir", "negocio.html"), ("rolar", 'h3[data-seta="emp-gestao2"]'), ("toque", 'h3[data-seta="emp-gestao2"]'), ("rolar", 'a.bw-tool-card[href="eventos.html"]'), ("toque", 'a.bw-tool-card[href="eventos.html"]')],
    1: EV_B + [("rolar", '[data-aba="agenda"]'), ("toque", '[data-aba="realizados"]'), ("espera", 600), ("toque", '[data-aba="agenda"]')],
    2: EV_B + [("rolar", "#evFNome"), ("digita", "#evFNome", "Congresso Exemplo 2026"), EV_V("evFData", "2026-12-03"), ("toque", "#evFData")],
    3: EV_B + [EV_V("evFNome", "Congresso Exemplo 2026"), EV_V("evFData", "2026-12-03"), ("rolar", "#evFTipo"), EV_V("evFTipo", "Corporativo"), ("toque", "#evFTipo"),
        EV_V("evFFim", "2026-12-05"), ("toque", "#evFFim")],
    4: EV_B + [EV_V("evFNome", "Congresso Exemplo 2026"), EV_V("evFData", "2026-12-03"), EV_V("evFTipo", "Corporativo"), EV_V("evFFim", "2026-12-05"),
        ("rolar", "#evFLocal"), ("digita", "#evFLocal", "Expominas, Belo Horizonte"), ("digita", "#evFCliente", "Cooperativa Exemplo")],
    5: EV_F + [("rolar", "#evFEquipe"), ("toque", "#evFEquipe"), ("rolar", "#evFMontagem"), ("toque", "#evFMontagem")],
    6: EV_F + [EV_V("evFContratado", ""), EV_V("evFStatus", "Orçamento"), ("rolar", "#evFStatus"), EV_V("evFStatus", "Confirmado"), ("toque", "#evFStatus"),
        ("rolar", "#evFContratado"), ("digita", "#evFContratado", "12000")],
    7: EV_F + [("rolar", "#evFAdd"), ("toque", "#evFAdd"), ("espera", 900), ("rolar", "text=(3 dias)")],
    8: EV_OK + [("abrir", "negocio.html"), ("js", "(function(){var r=document.querySelector('.ag-risco');if(!r){var b=document.querySelector('[data-nav=\"1\"]');b&&b.click()}})()"), ("espera", 700), ("rolar", ".ag-risco")],   # 01/12: o evento de 03/12 já está no mês atual
    9: EV_OK + [("js", "scrollTo(0,0)"), ("toque", "#bwSino"), ("espera", 700)],
    10: EV_OK + [("js", "scrollTo(0,0)"), PR_CK("#bwSino"), ("espera", 700), ("rolar", "text=Congresso Exemplo 2026"), ("toque", '[data-lembrar] >> nth=-1'), ("espera", 900)],
  },
  "cache": {
    0: [("abrir", "negocio.html"), ("rolar", "a.amb-principal[href*=lancamentos]"), ("toque", "a.amb-principal[href*=lancamentos]")],
    1: CA_B + [("toque", "#lcNovo")],
    2: CA_B + [PR_CK("#lcNovo"), ("espera", 400), ("toque", '[data-que="cache"]')],
    3: CA_N + [("rolar", "#fxDesc"), ("digita", "#fxDesc", "Carla Dias")],
    4: CA_N + [CA_V("fxDesc", "Carla Dias"), ("rolar", "#fxEv"), ("toque", "#fxEv"), CA_V("fxEv", "500")],
    5: CA_N + [CA_V("fxDesc", "Carla Dias"), CA_V("fxEv", "500"), ("rolar", "#fxValor"), ("digita", "#fxValor", "450,00"), ("toque", "#fxData")],
    6: CA_N + [CA_V("fxDesc", "Carla Dias"), CA_V("fxEv", "500"), CA_V("fxValor", "450,00"), ("rolar", "#fxPago"), ("toque", "#fxPago"), ("digita", "#fxObs", "Diária de 1 dia")],
    7: CA_F + [("rolar", "#fxLancar"), ("toque", "#fxLancar"), ("espera", 1200), ("rolar", CA_IT)],
    8: CA_F + [("rolar", "#fxLancarOutro"), ("toque", "#fxLancarOutro"), ("espera", 1200)],
    9: CA_OK + [("rolar", CA_IT + " [data-cg]"), ("toque", CA_IT + " [data-cg]"), ("espera", 900)],
    10: CA_OK + [("rolar", CA_IT + " [data-ed]"), ("toque", CA_IT + " [data-ed]"), ("espera", 900)],
  },
  "painel": {
    0: [("abrir", "negocio.html"), FP_EMP, ("espera", 1500), ("rolar", "a.amb-principal[href*=financeiro-painel]"), ("toque", "a.amb-principal[href*=financeiro-painel]"), ("espera", 1800)],
    1: FP_PJ + [("rolar", "#fpAbas"), ("foto",)],
    2: FP_PJ + [("rolar", "#kpis"), ("foto",)],
    3: FP_PJ + [("rolar", "#fPeriodo"), ("toque", "#fPeriodo")],
    4: FP_PJ + [("rolar", "#aneis"), ("foto",)],
    5: FP_PJ + [("rolar", "#gMensal"), ("foto",), ("rolar", "#gDestino"), ("foto",)],
    6: FP_PJ + [("rolar", "#bClientes"), ("foto",)],
    7: FP_PJ + [("rolar", "#verLancamentos"), ("foto",)],
    8: FP_PJ + [FP_CASA, ("rolar", "#fpAbas"), ("toque", '#fpAbas [data-amb="pf"]'), ("espera", 1800), ("rolar", "#kpis"), ("foto",)],
    9: FP_PJ + [FP_XLSX, ("rolar", '[data-acao="baixar"]'), ("toque", '[data-acao="baixar"]'), ("espera", 1500), ("rolar", "#msgPlanilha"), ("foto",)],
    10: FP_PJ + [FP_XLSX, ("rolar", '#painel [data-acao="enviar"]'), ("toque", '#painel [data-acao="enviar"]'), ("arquivo", "#arqPlanilha", ["/tmp/painel-editada.xlsx"]), ("espera", 1500), ("rolar", "#previa"), ("foto",)],
  },
  "agenda": {
    0: [("abrir", "index.html"), AG_SEED, ("espera", 1800), ("toque", '.bw-abas a[href*="negocio"]'), ("espera", 1500), ("rolar", ".ag-titulo")],
    1: AG_B + [("rolar", '[data-aba="pend"]'), ("foto",)],
    2: AG_B + [("rolar", '[data-aba="ag"]'), ("foto",)],
    3: AG_B + [("rolar", ".ag-filtros"), ("toque", '[data-filtro="pagamento"]'), ("espera", 500), ("rolar", ".ag-filtros")],
    4: AG_B + [("rolar", ".ag-barra"), ("toque", '[data-vista="lista"]'), ("espera", 600), ("rolar", ".ag-barra")],
    5: AG_B + [("rolar", AG_D2), ("toque", AG_D2), ("espera", 700)],
    6: AG_B + [PR_CK(AG_D2), ("espera", 500), ("toque", '[data-tile="tarefa"]'), ("espera", 500)],
    7: AG_F + [("digita", "#fTit", "Conferir microfones"), ("toque", '[data-cat="trabalho"]'), EV_V("fHora", "09:00"), EV_V("fRep", "semanal"),
        ("rolar", "[data-salvar]"), ("toque", "[data-salvar]"), ("espera", 1200)],
    8: AG_B + [("rolar", "#agMagica"), ("digita", "#agMagica", "reunião com cliente sexta 15 horas"), ("espera", 500), ("foto",), ("toque", "#agMagicaBtn"), ("espera", 1200)],
    9: AG_B + [("rolar", '.ag-item:has-text("Enviar fotos ao cliente") [data-ok]'), ("toque", '.ag-item:has-text("Enviar fotos ao cliente") [data-ok]'), ("espera", 1200)],
    10: AG_B + [PR_CK(AG_D2), ("espera", 600), ("rolar", '[data-tile="evento"]'), ("toque", '[data-tile="evento"]'), ("espera", 1800)],
  },
  "ler-conta": {
    0: [("abrir", "leitor.html"), ("rolar", "#ltDest"), ("toque", '#ltDest [data-d="conta"]'), ("rolar", '[data-a="colar"]'), ("toque", '[data-a="colar"]'),
        ("digita", "#ltCod", boleto()), ("toque", '[data-a="lerCod"]')],
    1: [("abrir", "leitor.html"), ("clique", '[data-a="colar"]'), ("js", "document.getElementById('ltCod').value=" + json.dumps(boleto())), ("clique", '[data-a="lerCod"]'),
        ("espera", 600), ("js", "document.getElementById('ltVenc').value='2026-12-10'"), ("rolar", "#ltRes")],
    2: [("abrir", "leitor.html"), ("clique", '[data-a="colar"]'), ("js", "document.getElementById('ltCod').value=" + json.dumps(boleto())), ("clique", '[data-a="lerCod"]'),
        ("espera", 600), ("js", "document.getElementById('ltVenc').value='2026-12-10'"), ("rolar", "#ltLancar"), ("toque", "#ltLancar"), ("rolar", "#ltRes")],
  },
}

def main(so):
    os.makedirs(SAI, exist_ok=True)
    T.servidor(); base = f"http://127.0.0.1:{T.PORTA}/"
    quadros = {}
    alvo_js = os.path.join(SAI, "quadros.js")
    if os.path.exists(alvo_js):
        try: quadros = json.loads(open(alvo_js, encoding="utf-8").read().split("=", 1)[1].rstrip().rstrip(";"))
        except Exception: quadros = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--lang=pt-BR"], env=dict(os.environ, LANG="pt_BR.UTF-8", LANGUAGE="pt_BR"))
        for tid, passos in ROTEIROS.items():
            if so and tid not in so: continue
            quadros[tid] = {}
            for pi, acoes in passos.items():
                c = b.new_context(viewport={"width": W, "height": H}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers="block", locale="pt-BR",
                                  user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")
                pg = c.new_page(); pg.route("**/*", rota)
                pg.goto(base + "termos.html")
                pg.evaluate("s=>{localStorage.clear();for(const k in s) localStorage.setItem('bw_'+k+'_v1', JSON.stringify(s[k]));"
                            "sessionStorage.setItem('bwsync_aviso','1')}", T.SEED)
                lista = []; n = 0; sem_fim = False
                def foto(acao, sel=None, texto=None):
                    nonlocal n, sem_fim
                    pg.wait_for_timeout(500)
                    nome = f"{tid}-{pi}-{n}.webp"; n += 1
                    png = pg.screenshot(type="png")
                    Image.open(io.BytesIO(png)).convert("RGB").save(os.path.join(SAI, nome), "WEBP", quality=72, method=6)
                    q = {"img": nome, "acao": acao}
                    if sel:
                        bb = pg.locator(sel).first.bounding_box(timeout=4000)
                        if bb: q["r"] = [round(bb["x"]), round(bb["y"]), round(bb["width"]), round(bb["height"])]
                    if texto: q["texto"] = texto
                    lista.append(q)
                pg.on("dialog", lambda d: d.accept())
                for a in acoes:
                    print("  ", a[:2], flush=True)
                    k = a[0]
                    if k == "abrir": pg.goto(base + a[1]); pg.wait_for_timeout(1800)
                    elif k == "espera": pg.wait_for_timeout(a[1])
                    elif k == "esperasel": pg.wait_for_selector(a[1], timeout=60000); pg.wait_for_timeout(500)
                    elif k == "js": pg.evaluate(a[1]); pg.wait_for_timeout(300)
                    elif k == "clipboard": c.grant_permissions(["clipboard-read", "clipboard-write"]); pg.evaluate("t=>navigator.clipboard.writeText(t)", a[1])
                    elif k == "clique": pg.locator(a[1]).first.click(force=True, timeout=8000); pg.wait_for_timeout(700)
                    elif k == "arquivo": pg.set_input_files(a[1], a[2]); pg.wait_for_timeout(800); pg.evaluate("scrollTo(0,0)")
                    elif k == "foto": foto("ver")
                    elif k == "talvez":
                        if pg.locator(a[1]).count() and pg.locator(a[1]).first.is_visible(): pg.locator(a[1]).first.click(force=True, timeout=4000); pg.wait_for_timeout(700)
                    elif k == "tecla": pg.keyboard.press(a[1]); pg.wait_for_timeout(500)
                    elif k == "toquexy":
                        el = pg.locator(a[1]).first
                        try: el.scroll_into_view_if_needed(timeout=3000)
                        except Exception: pass
                        bb = el.bounding_box(); x, y = bb["x"] + bb["width"] * a[2], bb["y"] + bb["height"] * a[3]
                        foto("toque"); lista[-1]["r"] = [round(x - 22), round(y - 22), 44, 44]
                        pg.mouse.click(x, y); pg.wait_for_timeout(900)
                    elif k == "toquejs":   # foto do toque + clique pelo JS (botão cujo clique de mouse fecha a folha logo depois)
                        el = pg.locator(a[1]).first
                        try: el.scroll_into_view_if_needed(timeout=3000)
                        except Exception: pass
                        foto("toque", a[1]); el.evaluate("e=>e.click()"); pg.wait_for_timeout(900)
                    elif k == "escolhe": pg.select_option(a[1], a[2]); pg.wait_for_timeout(900)
                    elif k == "toque":
                        el = pg.locator(a[1]).first
                        try: el.scroll_into_view_if_needed(timeout=3000)
                        except Exception: pass
                        foto("toque", a[1])
                        try:
                            with pg.expect_file_chooser(timeout=1500): el.click(force=True, timeout=5000)
                        except Exception: pass
                        pg.wait_for_timeout(900)
                    elif k == "rolar":
                        el = pg.locator(a[1]).first
                        antes = el.bounding_box(timeout=8000)
                        if antes and 70 < antes["y"] < H - 150: continue
                        foto("rolar"); el.evaluate("e=>e.scrollIntoView({block:'center'})"); pg.wait_for_timeout(600)
                    elif k == "baixa":
                        el = pg.locator(a[1]).first
                        try: el.scroll_into_view_if_needed(timeout=3000)
                        except Exception: pass
                        foto("toque", a[1])
                        with pg.expect_download(timeout=60000) as dl: el.click(force=True, timeout=5000)
                        arq = os.path.join(SAI, "_baixado.pdf"); dl.value.save_as(arq); pg.wait_for_timeout(900)
                        foto("ver")   # a página com o aviso "✓ …"
                        nome = f"{tid}-{pi}-{n}.webp"; n += 1
                        quadro_arquivo(arq, dl.value.suggested_filename, os.path.join(SAI, nome), a[2] if len(a) > 2 else 0); os.remove(arq)
                        lista.append({"img": nome, "acao": "fim"}); sem_fim = True
                    elif k == "baixaimg":
                        el = pg.locator(a[1]).first
                        try: el.scroll_into_view_if_needed(timeout=3000)
                        except Exception: pass
                        foto("toque", a[1])
                        with pg.expect_download(timeout=60000) as dl: el.click(force=True, timeout=5000)
                        arq = os.path.join(SAI, "_baixado.png"); dl.value.save_as(arq); pg.wait_for_timeout(900)
                        try: pg.locator("#qdDirSbCx").evaluate("e=>e.scrollIntoView({block:'center'})")
                        except Exception: pass
                        foto("ver")
                        nome = f"{tid}-{pi}-{n}.webp"; n += 1
                        quadro_imagem(arq, dl.value.suggested_filename, os.path.join(SAI, nome)); os.remove(arq)
                        lista.append({"img": nome, "acao": "fim"}); sem_fim = True
                    elif k == "desenha":
                        el = pg.locator(a[1]).first; el.scroll_into_view_if_needed(); foto("toque", a[1])
                        bb = el.bounding_box(); x0, y0, w0, h0 = bb["x"], bb["y"], bb["width"], bb["height"]
                        import math as _m
                        # assinatura cursiva: laços que andam para a direita (curva de laçadas) + um traço embaixo
                        pts = []
                        for t in range(0, 241):
                            u = t / 240; ang = u * 2 * _m.pi * 6.5; amp = 0.30 * (0.55 + 0.45 * _m.sin(u * 7.3)) * (1 - 0.35 * u)
                            pts.append((0.10 + 0.74 * u + 0.045 * _m.cos(ang), 0.48 - amp * _m.sin(ang) - 0.10 * _m.sin(u * 3.2)))
                        pg.mouse.move(x0 + w0 * pts[0][0], y0 + h0 * pts[0][1]); pg.mouse.down()
                        for px, py in pts[1:]: pg.mouse.move(x0 + w0 * px, y0 + h0 * py)
                        pg.mouse.up()
                        pg.mouse.move(x0 + w0 * 0.14, y0 + h0 * 0.84); pg.mouse.down(); pg.mouse.move(x0 + w0 * 0.86, y0 + h0 * 0.76, steps=16); pg.mouse.up()
                        pg.wait_for_timeout(400)
                    elif k == "digita":
                        el = pg.locator(a[1]).first; el.scroll_into_view_if_needed(); foto("digita", a[1], a[2]); el.fill(a[2]); el.dispatch_event("input"); pg.wait_for_timeout(300)
                if not sem_fim: foto("fim")
                quadros[tid][str(pi)] = lista
                c.close()
                print(tid, pi, len(lista), "quadros")
            open(alvo_js, "w", encoding="utf-8").write("window.BW_TUT_QUADROS = " + json.dumps(quadros, ensure_ascii=False, separators=(",", ":")) + ";\n")
        b.close()
    open(alvo_js, "w", encoding="utf-8").write("window.BW_TUT_QUADROS = " + json.dumps(quadros, ensure_ascii=False, separators=(",", ":")) + ";\n")

if __name__ == "__main__":
    main(set(sys.argv[1:]))
