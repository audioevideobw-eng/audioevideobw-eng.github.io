# Reels "HYPE" — uma propaganda por app/nicho, no estilo de cortes rápidos: 1 frase curta por vez em letra condensada,
# um elemento no centro, fundo escuro com raios de luz e faíscas na cor do app, impacto a cada corte e final com o mundo Brightway.
# Desenho e texto próprios (nada de terceiros); as telas são as dos tutoriais e as fotos são as de exemplo (pessoas inventadas).
# python3 docs/reels/hype.py colagem [q]   → /tmp/reel/hype-colagem.mp4
import glob, math, os, random, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI)); T = RAIZ + "/assets/tutoriais/"
EX = RAIZ + "/docs/tutoriais/exemplos/colagem/"; ICO = RAIZ + "/icons/apps/"
W, H, FPS = 1080, 1920, 30
ANTON = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf", s)
MI = lambda s: ImageFont.truetype(AQUI + "/michroma.woff", s)
f800 = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", s)
BR = (255, 255, 255); NOITE = (6, 9, 18)
def comp(im, p, xy=(0, 0)):
    if im.mode == "RGBA": im.alpha_composite(p, (int(xy[0]), int(xy[1])))
    else: im.paste(p, (int(xy[0]), int(xy[1])), p)
def ease(x): x = max(0, min(1, x)); return 1 - (1 - x) ** 3
def pancada(x):  # entra grande e assenta
    x = max(0, min(1, x)); return 1 + 0.35 * (1 - ease(x / 1.0))

# ---------- roteiros por app (cada propaganda pega um nicho) ----------
# (pequeno, GRANDE, elemento[, arg])   — cada batida ~1,7 s
APPS = {
  "bwapps_voz": {"cor": (90, 170, 255), "cor2": (255, 176, 40), "nome": "BW APPS", "icone": "app", "bpm": 120,
    "voz": "/tmp/voz2/voz.wav", "b": [
    ("CANSADO DE APP", "CHEIO DE ANÚNCIO", "semanuncio"), ("CARO E", "DIFÍCIL", "caro"), ("CONHEÇA OS", "", "nome"),
    ("23 APPS", "1 CONTA SÓ", "orbita"), ("E NENHUMA", "PROPAGANDA", "semanuncio"),
    ("PRECISA DE UM", "ORÇAMENTO?", "uso", ["orcamento-2-1", "orcamento-2-3", "orcamento-3-2", "orcamento-6-1", "orcamento-7-3"], "orcamento"),
    ("QUER EDITAR", "VÍDEO?", "uso", ["exportar-redes-1-0", "exportar-redes-1-2", "exportar-redes-2-1", "exportar-redes-2-2", "exportar-redes-2-4"], "video"),
    ("FOTO COM", "IA", "uso", ["foto-ia-2-0", "foto-ia-2-1", "foto-ia-2-3", "foto-ia-3-3"], "fotos"),
    ("COLAGEM E", "CARROSSEL", "uso", "colagem-carrossel", "colagem"),
    ("FOTOS VIRAM", "PDF", "uso", ["fotos-pdf-1-1", "fotos-pdf-1-2", "fotos-pdf-3-2", "fotos-pdf-5-7", "fotos-pdf-7-3"], "pdf"),
    ("SEUS CLIENTES", "NO FUNIL", "uso", ["crm-2-2", "crm-4-2", "crm-5-3", "crm-6-3"], "crm"),
    ("PARA ONDE VAI", "CADA REAL", "uso", "painel", "negocio"),
    ("UM ASSISTENTE", "QUE FAZ POR VOCÊ", "uso", ["tela-inicial-1-0", "tela-inicial-1-1", "tela-inicial-1-2"], "app"),
    ("NO COMPUTADOR", "ANDROID E IPHONE", "aparelhos"), ("FÁCIL. RÁPIDO.", "SEM PROPAGANDA", "orbita"),
    ("ENTRE NO MUNDO DA", "BRIGHTWAY", "mundo"), ("", "", "cta")],
    "tempos": [0.0, 2.35, 4.35, 6.3, 8.65, 10.3, 15.5, 19.75, 23.78, 26.7, 30.15, 33.67, 36.35, 38.98, 41.46, 44.16, 45.87]},
  "colagem_voz": {"cor": (255, 176, 40), "cor2": (255, 96, 60), "nome": "BW COLAGEM", "icone": "colagem", "bpm": 120,
    "voz": "/tmp/voz/voz.wav", "b": [
    ("OLHA ESSE APP", "FAZ COLAGENS", "tunel"), ("MUITO", "FÁCIL", "icone"), ("E O MELHOR:", "SEM PROPAGANDA", "semanuncio"),
    ("ESSE É O", "", "nome"), ("VOCÊ ESCOLHE", "O MODELO", "tela", "colagem-post-2-2"), ("COLOCA AS", "SUAS FOTOS", "monta"),
    ("E MONTA DO", "SEU JEITO", "tela", "colagem-post-3-3"), ("COM DEZENAS", "DE OPÇÕES", "mosaico"),
    ("E AINDA CRIA", "O VÍDEO", "tela", "colagem-carrossel-6-4"), ("DA COLAGEM", "SE MONTANDO", "monta2"), ("E O", "CARROSSEL", "carrossel"),
    ("PRONTO PARA O", "INSTAGRAM", "insta"), ("TUDO EM", "1 MINUTO", "relogio"), ("E ISSO É SÓ", "O COMEÇO", "mosaico2"),
    ("UM ECOSSISTEMA", "COMPLETO", "orbita"), ("COM SOLUÇÕES", "INTELIGENTES", "robo"), ("PENSADO PARA", "FACILITAR", "tela", "colagem-post-6-2"),
    ("AS SUAS", "CRIAÇÕES", "mosaico"), ("ENTRE NO MUNDO DA", "BRIGHTWAY", "mundo"), ("", "", "cta")],
    "tempos": [0.0, 2.6, 4.8, 6.65, 8.9, 10.4, 11.9, 13.0, 14.4, 16.0, 17.3, 18.0, 19.2, 20.85, 22.3, 24.2, 25.8, 26.9, 28.1, 29.75]},
  "colagem": {"cor": (255, 176, 40), "cor2": (255, 96, 60), "nome": "BW COLAGEM", "icone": "colagem", "bpm": 128, "b": [
    ("ESSE APP", "FAZ COLAGENS", "tunel"),
    ("MUITO", "FÁCIL.", "icone"),
    ("E LIVRE DE", "PROPAGANDAS.", "semanuncio"),
    ("O NOME É", "", "nome"),
    ("VOCÊ ESCOLHE", "O MODELO", "tela", "colagem-post-2-2"),
    ("PÕE AS", "SUAS FOTOS", "monta"),
    ("E MONTA", "DO SEU JEITO", "tela", "colagem-post-3-3"),
    ("SÃO DEZENAS", "DE OPÇÕES", "mosaico"),
    ("AINDA CRIA", "O VÍDEO", "tela", "colagem-carrossel-6-4"),
    ("DA COLAGEM", "SE MONTANDO", "monta2"),
    ("E O", "CARROSSEL", "carrossel"),
    ("PRO", "INSTAGRAM.", "insta"),
    ("PRONTO EM", "1 MINUTO.", "relogio"),
    ("UM", "ECOSSISTEMA", "orbita"),
    ("COM SOLUÇÕES", "INTELIGENTES", "robo"),
    ("PENSADO PARA", "FACILITAR", "tela", "colagem-post-6-2"),
    ("SUAS", "CRIAÇÕES.", "mosaico2"),
    ("ENTRE NO MUNDO DA", "BRIGHTWAY", "mundo"),
    ("", "", "cta"),
  ]},
}
APP = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] in APPS else "colagem"; C = APPS[APP]
COR, COR2 = C["cor"], C["cor2"]
DB = 1.75; DUR_CTA = 4.2
BEATS = C["b"]; INI = C.get("tempos") or [i * DB for i in range(len(BEATS))]; DUR = INI[-1] + DUR_CTA
import bisect

# ---------- imagens ----------
rnd = random.Random(7)
FOTOS = [Image.open(f).convert("RGB") for f in sorted(glob.glob(EX + "*.jpg")) if "pano" not in f]
def foto(i, w, h):
    im = FOTOS[i % len(FOTOS)]; r = max(w / im.width, h / im.height); im2 = im.resize((int(im.width * r) + 1, int(im.height * r) + 1), Image.LANCZOS)
    x = (im2.width - w) // 2; y = (im2.height - h) // 2; return im2.crop((x, y, x + w, y + h))
def arred(im, r):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255); out = im.convert("RGBA"); out.putalpha(m); return out
SW, SH = 560, 1100
def celular(nome):
    s = Image.open(T + nome + ".webp").convert("RGB").resize((SW, int(1532 * SW / 780)), Image.LANCZOS).crop((0, 0, SW, SH))
    fr = Image.new("RGBA", (SW + 36, SH + 36), (0, 0, 0, 0)); ImageDraw.Draw(fr).rounded_rectangle([0, 0, SW + 35, SH + 35], 64, fill=(10, 12, 18, 255), outline=COR + (255,), width=4)
    comp(fr, arred(s, 48), (18, 18)); return fr
CEL = {b[3]: celular(b[3]) for b in BEATS if b[2] == "tela"}
import json, re as _re
QD = json.loads(open(T + "quadros.js").read().split("=", 1)[1].strip().rstrip(";"))
ACAO = {q["img"][:-5]: q for tut in QD.values() for passo in tut.values() for q in passo}
def quadros_de(arg):
    if isinstance(arg, list): return arg
    ks = sorted({k for k in ACAO if k.startswith(arg + "-") and _re.fullmatch(_re.escape(arg) + r"-\d+-\d+", k)}, key=lambda k: [int(x) for x in k.rsplit("-", 2)[1:]])
    passos = {}
    for k in ks: passos.setdefault(k.rsplit("-", 2)[1], []).append(k)
    out = [v[-1] if i == len(passos) - 1 else v[0] for i, v in enumerate(passos.values())]
    return out[1:6] if len(out) > 5 else out
USO = {}
for b in BEATS:
    if b[2] == "uso":
        fs = quadros_de(b[3]); USO[id(b)] = [(f, celular(f), ACAO.get(f, {})) for f in fs]
def icone_app(a):
    f = ICO + a + "/192.png"
    return brilho(Image.open(f).convert("RGBA").resize((170, 170), Image.LANCZOS), 18) if os.path.exists(f) else None
ICON = Image.open(ICO + C["icone"] + "/512.png").convert("RGBA")
ICONES = [Image.open(f).convert("RGBA").resize((150, 150), Image.LANCZOS) for f in sorted(glob.glob(ICO + "*/192.png")) if "/app/" not in f]
ROBO = Image.open(RAIZ + "/icons/robo-bw.webp").convert("RGBA")

# ---------- fundo: raios girando + brilho no centro ----------
def fundo(t, forte=1.0, cy=1080):
    im = Image.new("RGB", (W, H), NOITE); d = ImageDraw.Draw(im, "RGBA")
    n = 28; R = 2400; a0 = t * 0.12
    for k in range(n):
        a = a0 + k * 2 * math.pi / n; b = a + math.pi / n * 0.55
        d.polygon([(W / 2, cy), (W / 2 + R * math.cos(a), cy + R * math.sin(a)), (W / 2 + R * math.cos(b), cy + R * math.sin(b))], fill=COR + (int(22 * forte),))
    g = Image.new("L", (W, H), 0); ImageDraw.Draw(g).ellipse([W / 2 - 520, cy - 520, W / 2 + 520, cy + 520], fill=int(150 * forte))
    g = g.filter(ImageFilter.GaussianBlur(160)); comp(im, Image.merge("RGBA", (Image.new("L", (W, H), COR[0]), Image.new("L", (W, H), COR[1]), Image.new("L", (W, H), COR[2]), g)))
    # piso de grade em perspectiva
    for k in range(9):
        y = 1500 + k * k * 6; d.line([(0, y), (W, y)], fill=COR + (int(40 * (1 - k / 9)),), width=2)
    for k in range(-8, 9):
        d.line([(W / 2 + k * 30, 1500), (W / 2 + k * 260, H)], fill=COR + (30,), width=2)
    return im
def faiscas(im, t, u, cy=1080, n=22):
    d = ImageDraw.Draw(im, "RGBA"); r = random.Random(int(t * 3) + 11)
    for k in range(n):
        a = r.random() * 2 * math.pi; v = 300 + r.random() * 900; dd = (u * v) % 1100
        x0 = W / 2 + math.cos(a) * dd; y0 = cy + math.sin(a) * dd; x1 = W / 2 + math.cos(a) * (dd + 40 + 60 * r.random()); y1 = cy + math.sin(a) * (dd + 40)
        d.line([(x0, y0), (x1, y1)], fill=(255, 255, 255, int(120 * (1 - dd / 1100))), width=2)
def estouro(im, u, cy=1080):  # linhas de velocidade no corte
    if u > 0.35: return
    d = ImageDraw.Draw(im, "RGBA"); r = random.Random(3); k = 1 - u / 0.35
    for i in range(70):
        a = r.random() * 2 * math.pi; r0 = 200 + r.random() * 300; r1 = r0 + 400 + r.random() * 600
        d.line([(W / 2 + math.cos(a) * r0, cy + math.sin(a) * r0), (W / 2 + math.cos(a) * r1, cy + math.sin(a) * r1)], fill=(255, 255, 255, int(150 * k)), width=2)

def texto(im, peq, grande, u):
    d = ImageDraw.Draw(im, "RGBA")
    if peq:
        fn = ANTON(78); s = pancada(u / 0.25); f2 = ANTON(int(78 * s)); tw = d.textlength(peq, font=f2)
        d.text(((W - tw) / 2, 210 - (f2.size - 78) / 2), peq, font=f2, fill=BR + (int(255 * ease(u / 0.12)),))
    if grande:
        tam = 150
        while d.textlength(grande, font=ANTON(tam)) > W - 90: tam -= 6
        s = pancada((u - 0.12) / 0.3); f2 = ANTON(int(tam * s)); tw = d.textlength(grande, font=f2); y = 330 - (f2.size - tam) / 2
        a = int(255 * ease((u - 0.1) / 0.12))
        # sombra/contorno para ler em cima dos raios
        d.text(((W - tw) / 2 + 6, y + 8), grande, font=f2, fill=(0, 0, 0, int(a * 0.6)))
        d.text(((W - tw) / 2, y), grande, font=f2, fill=COR + (a,), stroke_width=3, stroke_fill=(40, 20, 0, a))

def colar(im, peca, cx, cy, u, ang=0.0, esc=1.0, flut=True):
    e = ease(u / 0.35); s = esc * (0.7 + 0.3 * e)
    p = peca.resize((max(1, int(peca.width * s)), max(1, int(peca.height * s))), Image.BILINEAR)
    a = ang + 6 * math.sin(u * 1.6) if flut else ang
    if abs(a) > 0.3: p = p.rotate(a, resample=Image.BILINEAR, expand=True)
    if e < 1: p.putalpha(p.getchannel("A").point(lambda v: int(v * e)))
    comp(im, p, (int(cx - p.width / 2), int(cy - p.height / 2 + (12 * math.sin(u * 2.4) if flut else 0))))

def brilho(peca, raio=40):
    g = Image.new("RGBA", (peca.width + raio * 4, peca.height + raio * 4), (0, 0, 0, 0))
    a = peca.getchannel("A"); cor = Image.new("RGBA", peca.size, COR + (255,)); cor.putalpha(a)
    comp(g, cor, (raio * 2, raio * 2)); g = g.filter(ImageFilter.GaussianBlur(raio)); comp(g, peca, (raio * 2, raio * 2)); return g

ICONE_G = brilho(ICON.resize((420, 420), Image.LANCZOS), 46)
ICON_APP = {b[4]: icone_app(b[4]) for b in BEATS if b[2] == "uso" and len(b) > 4}
ROBO_G = brilho(ROBO.resize((int(ROBO.width * 560 / ROBO.height), 560), Image.LANCZOS), 36)

def el_tunel(im, u):
    for k in range(14):
        z = ((u * 0.9 + k / 14) % 1); s = 0.08 + z * 1.6; a = math.radians(k * 137); r = 150 + 700 * z
        w = int(260 * s); h = int(330 * s)
        if w < 8: continue
        p = arred(foto(k, 260, 330), 16).resize((w, h), Image.BILINEAR)
        al = min(1, z * 3) * (1 - max(0, z - 0.85) / 0.15); p.putalpha(p.getchannel("A").point(lambda v, al=al: int(v * al)))
        comp(im, p, (int(W / 2 + math.cos(a) * r - w / 2), int(1080 + math.sin(a) * r * 0.9 - h / 2)))
def el_semanuncio(im, u):
    d = ImageDraw.Draw(im, "RGBA"); cx, cy = W / 2, 1080; e = ease(u / 0.3)
    d.rounded_rectangle([cx - 300, cy - 200, cx + 300, cy + 200], 34, fill=(30, 33, 44, int(255 * e)), outline=(90, 94, 110, 255), width=4)
    d.rounded_rectangle([cx - 260, cy - 160, cx - 40, cy - 90], 14, fill=(255, 196, 40, 255)); d.text((cx - 240, cy - 152), "ANÚNCIO", font=f800(46), fill=(20, 20, 20, 255))
    for k in range(3): d.rectangle([cx - 260, cy - 50 + k * 60, cx + 260 - k * 80, cy - 20 + k * 60], fill=(60, 64, 78, 255))
    k = ease((u - 0.45) / 0.3)
    if k > 0:
        d.line([(cx - 330, cy - 230), (cx - 330 + 660 * k, cy - 230 + 460 * k)], fill=(235, 60, 50, 255), width=26)
        d.line([(cx + 330, cy - 230), (cx + 330 - 660 * k, cy - 230 + 460 * k)], fill=(235, 60, 50, 255), width=26)
NOME_IMG = None
def el_nome(im, u):
    d = ImageDraw.Draw(im, "RGBA"); s = C["nome"].split(" ", 1); fn = ANTON(230); e = pancada(u / 0.35)
    for n, ln in enumerate(s):
        f2 = ANTON(int(230 * e)); tw = d.textlength(ln, font=f2); x = (W - tw) / 2; y = 820 + n * 250
        for z in range(14, 0, -2): d.text((x + z, y + z), ln, font=f2, fill=(int(COR[0] * 0.35), int(COR[1] * 0.35), int(COR[2] * 0.3), 255))
        d.text((x, y), ln, font=f2, fill=BR + (255,) if n == 0 else COR + (255,))
def el_monta(im, u, grade=(2, 2), cx=W / 2, cy=1080, larg=640):
    gx, gy = grade; pw = larg // gx; ph = int(pw * 1.25); x0 = cx - larg / 2; y0 = cy - ph * gy / 2
    d = ImageDraw.Draw(im, "RGBA"); d.rounded_rectangle([x0 - 24, y0 - 24, x0 + larg + 24, y0 + ph * gy + 24], 30, fill=(250, 246, 238, 255))
    for k in range(gx * gy):
        a = ease((u - 0.15 - k * 0.18) / 0.35)
        if a <= 0: continue
        cxk = x0 + (k % gx) * pw; cyk = y0 + (k // gx) * ph
        p = arred(foto(k * 3 + 5, pw - 16, ph - 16), 14); rot = (1 - a) * (25 if k % 2 else -25)
        p2 = p.rotate(rot, expand=True, resample=Image.BILINEAR) if rot else p
        ox = (1 - a) * (500 if k % 2 else -500); oy = (1 - a) * -300
        comp(im, p2, (int(cxk + 8 + ox - (p2.width - p.width) / 2), int(cyk + 8 + oy - (p2.height - p.height) / 2)))
def el_mosaico(im, u, n0=0):
    for k in range(16):
        a = ease((u - (k % 4 + k // 4) * 0.06) / 0.3)
        if a <= 0: continue
        w, h = 230, 290; x = 40 + (k % 4) * 255 + (1 - a) * 0; y = 640 + (k // 4) * 310 + (1 - a) * 200
        p = arred(foto(k + n0, w, h), 18)
        if a < 1: p.putalpha(p.getchannel("A").point(lambda v, a=a: int(v * a)))
        comp(im, p, (int(x), int(y)))
def el_carrossel(im, u):
    n = 5; w, h = 400, 500; desl = u * 260
    for k in range(-1, n + 3):
        x = W / 2 - w / 2 + k * (w + 18) - desl; d = ImageDraw.Draw(im, "RGBA")
        if x > W or x + w < 0: continue
        p = Image.new("RGBA", (w, h), (250, 246, 238, 255)); pp = arred(foto(k * 2 + 1, w - 40, h - 120), 10); comp(p, pp, (20, 20))
        ImageDraw.Draw(p).text((24, h - 84), "%d/%d" % (k % n + 1, n), font=ANTON(52), fill=COR + (255,))
        comp(im, arred(p, 22), (int(x), 830))
    d = ImageDraw.Draw(im, "RGBA")
    for k in range(n): d.ellipse([W / 2 - 80 + k * 36, 1380, W / 2 - 62 + k * 36, 1398], fill=(COR if k == int(u * 1.2) % n else (120, 120, 130)) + (255,))
def el_insta(im, u):
    # celular com post de carrossel genérico (sem logo de terceiros) e coração
    fr = Image.new("RGBA", (SW + 36, SH + 36), (0, 0, 0, 0)); d = ImageDraw.Draw(fr)
    d.rounded_rectangle([0, 0, SW + 35, SH + 35], 64, fill=(10, 12, 18, 255), outline=COR + (255,), width=4)
    tela = Image.new("RGB", (SW, SH), (255, 255, 255)); dt = ImageDraw.Draw(tela)
    dt.ellipse([24, 60, 84, 120], fill=COR); dt.text((100, 72), "sua_marca", font=f800(30), fill=(20, 20, 20))
    i = int(u * 1.4) % 4; tela.paste(foto(i * 4 + 2, SW, int(SW * 1.25)), (0, 150))
    for k in range(4): dt.ellipse([SW / 2 - 50 + k * 28, 880, SW / 2 - 38 + k * 28, 892], fill=COR if k == i else (200, 200, 205))
    comp(fr, arred(tela, 48), (18, 18)); colar(im, fr, W / 2, 1150, u, esc=0.86)
    if u > 0.7:
        e = ease((u - 0.7) / 0.3); d2 = ImageDraw.Draw(im, "RGBA"); cx, cy, r = W / 2 + 250, 1500, 70 * (0.6 + 0.6 * e)
        d2.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(235, 60, 90, int(255 * e))); d2.text((cx - 34 * e, cy - 46 * e), "♥", font=f800(int(80 * e) + 1), fill=BR + (255,))
def el_relogio(im, u):
    d = ImageDraw.Draw(im, "RGBA"); cx, cy, R = W / 2, 1080, 300
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(250, 246, 238, 255), outline=COR + (255,), width=22)
    for k in range(12):
        a = k * math.pi / 6; d.line([(cx + math.cos(a) * (R - 40), cy + math.sin(a) * (R - 40)), (cx + math.cos(a) * (R - 70), cy + math.sin(a) * (R - 70))], fill=(30, 30, 40, 255), width=8)
    a = -math.pi / 2 + u * 6; d.line([(cx, cy), (cx + math.cos(a) * 230, cy + math.sin(a) * 230)], fill=(235, 60, 50, 255), width=12)
    d.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], fill=(30, 30, 40, 255))
def el_orbita(im, u):
    colar(im, ICONE_G.resize((380, 380)), W / 2, 1080, u, flut=False)
    n = len(ICONES)
    for k, ic in enumerate(ICONES):
        a = u * 0.9 + k * 2 * math.pi / n; r = 400; e = ease((u - k * 0.02) / 0.4)
        x = W / 2 + math.cos(a) * r * e; y = 1080 + math.sin(a) * r * 0.62 * e; s = 0.65 + 0.35 * (math.sin(a) + 1) / 2
        p = ic.resize((int(130 * s), int(130 * s)), Image.BILINEAR); comp(im, p, (int(x - p.width / 2), int(y - p.height / 2)))
def el_mundo(im, u):
    d = ImageDraw.Draw(im, "RGBA"); cx, cy, R = W / 2, 1120, 330
    # globo de pontos girando (desenho próprio)
    for la in range(-80, 81, 10):
        for lo in range(0, 360, 10):
            phi = math.radians(la); th = math.radians(lo) + u * 0.8
            x = math.cos(phi) * math.sin(th); y = math.sin(phi); z = math.cos(phi) * math.cos(th)
            if z < -0.1: continue
            r = 5 + 5 * z; d.ellipse([cx + x * R - r, cy - y * R - r, cx + x * R + r, cy - y * R + r], fill=COR + (int(140 + 115 * z),))
    for k in range(6):
        a = u * 1.2 + k; d.arc([cx - R - 60 - k * 18, cy - R * 0.45 - k * 8, cx + R + 60 + k * 18, cy + R * 0.45 + k * 8], math.degrees(a), math.degrees(a) + 70, fill=(255, 255, 255, 160), width=3)
    e = pancada((u - 0.2) / 0.4); fn = MI(int(96 * e)); s = "BRIGHTWAY"; tw = d.textlength(s, font=fn)
    d.text(((W - tw) / 2 + 4, 1520 + 6), s, font=fn, fill=(0, 0, 0, 150)); d.text(((W - tw) / 2, 1520), s, font=fn, fill=BR + (255,))
def el_cta(im, u):
    d = ImageDraw.Draw(im, "RGBA"); a = ease(u / 0.3)
    def tc(y, s, fn, cor, al):
        tw = d.textlength(s, font=fn); d.text(((W - tw) / 2, y), s, font=fn, fill=cor + (int(255 * al),))
    tc(420, "TESTE OS", ANTON(120), BR, a); tc(560, "BW APPS", ANTON(220), COR, ease((u - 0.15) / 0.3))
    tc(860, "tudo em um só · fácil · sem propaganda", f800(40), (220, 225, 235), ease((u - 0.4) / 0.3))
    colar(im, ICONE_G.resize((330, 330)), W / 2, 1180, u, flut=True)
    b = ease((u - 0.6) / 0.3)
    if b > 0:
        s = "LINK NA BIO"; fn = ANTON(86); tw = d.textlength(s, font=fn); p = (math.sin(u * 6) + 1) / 2
        d.rounded_rectangle([(W - tw) / 2 - 60, 1430, (W + tw) / 2 + 60, 1560], 34, fill=COR + (int(255 * b),))
        d.rounded_rectangle([(W - tw) / 2 - 60 - 14 * p, 1430 - 14 * p, (W + tw) / 2 + 60 + 14 * p, 1560 + 14 * p], 40, outline=COR + (int(140 * (1 - p) * b),), width=5)
        d.text(((W - tw) / 2, 1440), s, font=fn, fill=NOITE + (int(255 * b),))
        for i in range(3):
            yy = 1600 + i * 40 + 10 * math.sin(u * 6 - i); d.line([(W / 2 - 30, yy), (W / 2, yy + 26), (W / 2 + 30, yy)], fill=COR + (int(255 * b * (0.4 + 0.3 * i)),), width=8)
    tc(1760, "BRIGHTWAY", MI(46), BR, ease((u - 0.9) / 0.3))
    if u > DUR_CTA - 1.3: comp(im, Image.new("RGBA", (W, H), (0, 0, 0, int(255 * ease((u - DUR_CTA + 1.3) / 1.3)))))

def el_uso(im, u, b, dur):
    fs = USO[id(b)]; n = len(fs); span = max(0.5, dur / n); k = min(n - 1, int(u / span)); v = u - k * span
    nome, cel, ac = fs[k]; p = cel.copy(); d = ImageDraw.Draw(p, "RGBA"); esc = SW / 390
    if k + 1 < n and v > span - 0.2:  # troca suave para o próximo quadro
        nxt = fs[k + 1][1]; a = (v - (span - 0.2)) / 0.2; p = Image.blend(p, nxt, ease(a)); d = ImageDraw.Draw(p, "RGBA")
    r = ac.get("r")
    if r and ac.get("acao") == "toque" and k + 1 < n:
        x = 18 + (r[0] + r[2] / 2) * esc; y = 18 + (r[1] + r[3] / 2) * esc; f = (v - span * 0.35) / (span * 0.5)
        if 0 < f < 1.2:
            e = ease(min(1, f)); rr = 26 + 50 * e
            d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=COR + (int(230 * (1 - e)),), width=6)
            d.ellipse([x - 24, y - 24, x + 24, y + 24], fill=(255, 255, 255, 200), outline=COR + (255,), width=5)
    elif ac.get("acao") == "rolar" and k + 1 < n:
        x = 18 + SW / 2; y = 18 + 760 - 380 * ease(v / span)
        d.ellipse([x - 24, y - 24, x + 24, y + 24], fill=(255, 255, 255, 170), outline=COR + (255,), width=5)
    colar(im, p, W / 2, 1200, u, esc=1.0, flut=False)
    ic = ICON_APP.get(b[4]) if len(b) > 4 else None
    if ic is not None: colar(im, ic, W / 2 - 330, 1660, u, flut=True)
def el_caro(im, u):
    d = ImageDraw.Draw(im, "RGBA"); cx, cy = W / 2, 1080; e = ease(u / 0.3)
    for j, (dx, dy, s) in enumerate([(-230, -180, "R$ 49,90/mês"), (200, -40, "PRO R$ 89"), (-180, 150, "???"), (210, 260, "PREMIUM")]):
        a = ease((u - j * 0.12) / 0.25); fn = f800(54); tw = d.textlength(s, font=fn)
        d.rounded_rectangle([cx + dx - tw / 2 - 30, cy + dy - 46, cx + dx + tw / 2 + 30, cy + dy + 46], 22, fill=(36, 38, 50, int(240 * a)), outline=(235, 60, 50, int(255 * a)), width=4)
        d.text((cx + dx - tw / 2, cy + dy - 34), s, font=fn, fill=(255, 120, 110, int(255 * a)))
def el_aparelhos(im, u):
    d = ImageDraw.Draw(im, "RGBA"); e = ease(u / 0.35)
    d.rounded_rectangle([140, 800 + 200 * (1 - e), 940, 1300 + 200 * (1 - e)], 26, fill=(14, 18, 30, 255), outline=COR + (255,), width=6)
    d.polygon([(80, 1310 + 200 * (1 - e)), (1000, 1310 + 200 * (1 - e)), (1060, 1370 + 200 * (1 - e)), (20, 1370 + 200 * (1 - e))], fill=(40, 46, 64, 255))
    for j, x in enumerate([700, 860]):
        a = ease((u - 0.25 - j * 0.15) / 0.3); y = 1050 + 300 * (1 - a)
        d.rounded_rectangle([x, y, x + 200, y + 400], 34, fill=(10, 12, 18, int(255 * a)), outline=COR + (int(255 * a),), width=5)
    if e > 0.3:
        ic = ICONE_G.resize((300, 300)); comp(im, ic, (int(W / 2 - 250), int(900 + 200 * (1 - e))))
        tc = lambda x, y, s: d.text((x, y), s, font=f800(34), fill=(220, 225, 235, int(255 * e)))
        tc(330, 1220, "PC"); tc(720, 1250 if True else 0, "Android"); tc(890, 1250, "iPhone")

def quadro(t):
    i = max(0, bisect.bisect_right(INI, t) - 1); u = t - INI[i]; b = BEATS[i]; el = b[2]
    im = fundo(t, 1.25 if el in ("mundo", "cta", "icone", "nome") else 1.0)
    faiscas(im, t, u)
    if el == "tunel": el_tunel(im, u)
    elif el == "icone": colar(im, ICONE_G, W / 2, 1080, u)
    elif el == "semanuncio": el_semanuncio(im, u)
    elif el == "nome": el_nome(im, u)
    elif el == "uso": el_uso(im, u, b, (INI[i + 1] if i + 1 < len(INI) else DUR) - INI[i])
    elif el == "caro": el_caro(im, u)
    elif el == "aparelhos": el_aparelhos(im, u)
    elif el == "tela": colar(im, CEL[b[3]], W / 2, 1180, u, ang=-5 if i % 2 else 5, esc=0.86)
    elif el == "monta": el_monta(im, u)
    elif el == "monta2": el_monta(im, u * 1.3, (3, 2), larg=900)
    elif el == "mosaico": el_mosaico(im, u)
    elif el == "mosaico2": el_mosaico(im, u, 20)
    elif el == "carrossel": el_carrossel(im, u)
    elif el == "insta": el_insta(im, u)
    elif el == "relogio": el_relogio(im, u)
    elif el == "orbita": el_orbita(im, u)
    elif el == "robo": colar(im, ROBO_G, W / 2, 1120, u)
    elif el == "mundo": el_mundo(im, u)
    elif el == "cta": el_cta(im, u)
    if el != "cta": texto(im, b[0], b[1], u)
    if el in ("nome", "mundo", "cta", "icone"):
        estouro(im, u)
        if u < 0.08: comp(im, Image.new("RGBA", (W, H), (255, 255, 255, int(90 * (1 - u / 0.08)))))
    return im.convert("RGB")

def trilha(saida):
    # trilha nova (pedido do dono: a 1ª não agradou): pop/eletrônica moderna e limpa, 120 BPM, Lá m – Fá – Dó – Sol,
    # baixo grave redondo com "respiração" no bumbo (sidechain), acordes macios com reverb, melodia em pluck com eco,
    # entrada filtrada → DROP em "MUITO FÁCIL", pausa com subida antes do "mundo Brightway" e final aberto.
    # Efeitos: whoosh suave em cada corte, "pop" quando o elemento entra; impacto grave SÓ nas viradas (nome, mundo, final).
    SR = 44100; N = int((DUR + 1.0) * SR); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(21)
    BUS = {k: np.zeros(N) for k in ("pad", "bx", "mel", "rev")}
    def put(buf, t0, sig, v=1.0):
        i = int(t0 * SR); j = min(N, i + len(sig))
        if j > i: buf[i:j] += sig[:j - i] * v
    tt = lambda d: np.arange(int(d * SR)) / SR; nota = lambda m: 440 * 2 ** ((m - 69) / 12)
    def env(n, a, r): e = np.exp(-np.arange(n) / (r * SR)); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
    def kick():
        x = tt(0.4); return np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(46 + 150 * np.exp(-x * 40)) / SR)) * np.exp(-x * 7) + 0.3 * rng.uniform(-1, 1, len(x)) * np.exp(-x * 400)
    def clap():
        n = rng.uniform(-1, 1, int(0.25 * SR)); n = n - np.convolve(n, np.ones(6) / 6, "same"); e = np.zeros(len(n))
        for k, o in enumerate([0, 0.011, 0.022]): i0 = int(o * SR); e[i0:] += np.exp(-np.arange(len(n) - i0) / (0.05 * SR)) * (0.7 if k < 2 else 1)
        return n * e * 0.6
    def hat(aberto=False):
        d = 0.18 if aberto else 0.05; n = rng.uniform(-1, 1, int(d * SR)); n = n - np.convolve(n, np.ones(3) / 3, "same"); return n * env(len(n), 0.001, d / 4)
    def pluck(m, d=0.45):
        x = tt(d); f = nota(m); s = sum(np.sin(2 * np.pi * f * h * x) / h * np.exp(-x * (5 + 3 * h)) for h in range(1, 6)); return s * env(len(x), 0.002, 0.25)
    def pad(ms, d):
        x = tt(d); s = sum(np.sin(2 * np.pi * nota(m) * x + 0.3 * np.sin(2 * np.pi * 0.4 * x)) + 0.4 * np.sin(2 * np.pi * nota(m) * 2.003 * x) for m in ms) / (len(ms) * 1.4)
        e = np.minimum(1, np.minimum(x / 0.08, (d - x) / 0.12)); return s * e
    def sub(m, d):
        x = tt(d); return np.tanh(1.6 * np.sin(2 * np.pi * nota(m) * x)) * np.minimum(1, np.minimum(x / 0.01, (d - x) / 0.03))
    b = 60 / 120; PROG = [([57, 60, 64, 69], 33), ([53, 57, 60, 65], 29), ([48, 52, 55, 60], 36), ([55, 59, 62, 67], 31)]
    MEL = [76, 0, 72, 74, 76, 0, 79, 76, 74, 0, 72, 69, 72, 0, 74, 72]
    t_drop = INI[1]; t_pausa = INI[-6]; t_mundo = INI[-2]; t_fim = INI[-1]
    kicks = []
    t = 0.0; c = 0
    while t < t_fim + 2.0:
        acorde, raiz = PROG[c % 4]; parte = "intro" if t < t_drop else ("pausa" if t_pausa <= t < t_mundo else ("fim" if t >= t_fim else "drop"))
        put(BUS["pad"], t, pad(acorde, 4 * b), 0.5 if parte != "intro" else 0.35)
        if parte == "fim": put(BUS["pad"], t, pad([m + 12 for m in acorde], 4 * b), 0.25)
        for q in range(8):
            tq = t + q * b / 2; m = MEL[(c % 2) * 8 + q]
            if m and parte in ("drop", "pausa", "fim"): put(BUS["mel"], tq, pluck(m), 0.42)
            elif parte == "intro": put(BUS["mel"], tq, pluck(acorde[q % 4] + 12, 0.3), 0.28)
        if parte in ("drop", "fim"):
            for q in range(4):
                tq = t + q * b; put(L, tq, kick(), 0.95); put(R, tq, kick(), 0.95); kicks.append(tq)
                put(BUS["bx"], tq + b / 2, sub(raiz, b / 2 * 0.95), 0.65); put(BUS["bx"], tq, sub(raiz, b / 2 * 0.6), 0.45)
                if q % 2: put(L, tq, clap(), 0.55); put(R, tq, clap(), 0.55); put(BUS["rev"], tq, clap(), 0.35)
                put(L, tq + b / 2, hat(), 0.22); put(R, tq + b / 4, hat(), 0.12); put(R, tq + 3 * b / 4, hat(), 0.12)
                if q == 3: put(L, tq + b / 2, hat(True), 0.15); put(R, tq + b / 2, hat(True), 0.15)
        t += 4 * b; c += 1
    # sidechain: pad e baixo "respiram" no bumbo
    duck = np.ones(N)
    for k in kicks:
        i0 = int(k * SR); n = int(0.28 * SR); seg = 1 - 0.7 * np.exp(-np.arange(n) / (0.07 * SR)); duck[i0:i0 + n] = np.minimum(duck[i0:i0 + n], seg[:max(0, min(n, N - i0))])
    pad_s = BUS["pad"] * duck; bx = BUS["bx"] * duck
    # filtro na intro (passa-baixa que abre até o drop)
    i_drop = int(t_drop * SR); lp = np.convolve(pad_s[:i_drop], np.ones(40) / 40, "same"); pad_s[:i_drop] = lp
    # eco da melodia (colcheia pontuada) e reverb por convolução
    mel = BUS["mel"].copy(); dly = int(0.75 * b * SR); melL = mel.copy(); melR = mel.copy()
    melL[dly:] += 0.35 * mel[:-dly]; melR[2 * dly:] += 0.25 * mel[:-2 * dly]
    ir_n = int(1.6 * SR); ir = rng.uniform(-1, 1, ir_n) * np.exp(-np.arange(ir_n) / (0.45 * SR)); ir /= np.sqrt(np.sum(ir ** 2))
    def rev(x):
        n = len(x) + ir_n; F = 1 << (n - 1).bit_length(); return np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
    wet = rev(pad_s * 0.5 + mel * 0.5 + BUS["rev"])
    L += pad_s * 0.9 + bx + melL * 0.8 + wet * 0.35; R += pad_s * 0.9 + bx + melR * 0.8 + wet * 0.35
    # ---- efeitos sonoros ----
    def whoosh(d=0.42):
        n = rng.uniform(-1, 1, int(d * SR)); k = np.linspace(60, 6, len(n)).astype(int); cs = np.cumsum(np.r_[0, n])
        y = np.array([(cs[i + 1] - cs[max(0, i + 1 - k[i])]) / k[i] for i in range(len(n))]); return y * np.sin(np.linspace(0, np.pi, len(y))) ** 1.5 * 2.2
    def pop():
        x = tt(0.12); return np.sin(2 * np.pi * np.cumsum(520 + 700 * np.exp(-x * 40)) / SR) * env(len(x), 0.002, 0.03)
    def impacto():
        x = tt(1.8); return np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(34 + 70 * np.exp(-x * 7)) / SR)) * np.exp(-x * 2.3)
    def ding():
        x = tt(1.2); return sum(np.sin(2 * np.pi * f * x) * a for f, a in [(1318, 1), (1976, 0.5), (2637, 0.25)]) * env(len(x), 0.002, 0.4)
    def tique():
        x = tt(0.03); return np.sin(2 * np.pi * 3000 * x) * np.exp(-x * 200)
    def obturador():
        n = rng.uniform(-1, 1, int(0.09 * SR)); return n * env(len(n), 0.001, 0.012) + np.r_[np.zeros(int(0.05 * SR)), n[:int(0.04 * SR)] * 0.6]
    for k in range(1, len(BEATS)):
        w = whoosh(); put(L, INI[k] - 0.3, w, 0.16); put(R, INI[k] - 0.26, w, 0.16)
        put(L, INI[k] + 0.12, pop(), 0.14); put(R, INI[k] + 0.12, pop(), 0.14)
    for k, b2 in enumerate(BEATS):
        el = b2[2]
        if el in ("nome", "mundo", "cta"): put(L, INI[k], impacto(), 0.7); put(R, INI[k], impacto(), 0.7); put(BUS["rev"], 0, np.zeros(1))
        if el == "relogio":
            for q in range(6): put(L, INI[k] + 0.1 + q * 0.25, tique(), 0.35); put(R, INI[k] + 0.22 + q * 0.25, tique(), 0.2)
            put(L, INI[k] + 1.4, ding(), 0.3); put(R, INI[k] + 1.4, ding(), 0.3)
        if el in ("monta", "monta2"):
            for q in range(4): put(L, INI[k] + 0.2 + q * 0.18, obturador(), 0.3); put(R, INI[k] + 0.2 + q * 0.18, obturador(), 0.3)
        if el == "insta": put(L, INI[k] + 0.75, pop(), 0.3); put(R, INI[k] + 0.75, pop(), 0.3)
    # subida antes do mundo Brightway
    rd = INI[-2] - INI[-3]; x = tt(rd); ri = (rng.uniform(-1, 1, len(x)) * 0.4 + 0.6 * np.sin(2 * np.pi * np.cumsum(300 + 1500 * (x / rd) ** 2) / SR)) * (x / rd) ** 2.5
    put(L, INI[-3], ri, 0.22); put(R, INI[-3], ri, 0.22)
    # master: compressão suave, -1 dBFS, final que respira
    st = np.stack([L, R], 1); st = np.tanh(st * 1.1) ; st = st / np.max(np.abs(st)) * 0.89
    fd = int(2.0 * SR); st[-fd:] *= np.linspace(1, 0, fd)[:, None] ** 1.5
    w = wave.open(saida, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes()); w.close()

if __name__ == "__main__":
    os.makedirs("/tmp/reel", exist_ok=True)
    if "q" in sys.argv[2:]:
        for k in range(len(BEATS)): quadro(INI[k] + (1.0 if k < len(BEATS) - 1 else 2.5)).save("/tmp/reel/hy-q%02d.jpg" % k, quality=80)
        sys.exit()
    MUS = "/tmp/reel/trilha-hype-%s.wav" % APP; trilha(MUS); SAI = "/tmp/reel/hype-%s.mp4" % APP
    if C.get("voz"):  # voz por cima; a música abaixa sozinha quando a voz fala
        mix = "/tmp/reel/mix-%s.wav" % APP
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", MUS, "-i", C["voz"], "-filter_complex",
            "[1:a]aformat=channel_layouts=stereo,volume=1.5,apad,asplit=2[v][k];[0:a]volume=0.8[m];[m][k]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[md];[md][v]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92",
            mix], check=True); MUS = mix
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", MUS,
                          "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", SAI], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)): p.stdin.write(quadro(i / FPS).tobytes())
    p.stdin.close(); p.wait(); print(SAI, DUR)
