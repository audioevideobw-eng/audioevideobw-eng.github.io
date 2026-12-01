# Reels "VITRINE DE APPS" — estilo do vídeo de referência do dono (30/11): cena escura de estúdio, máquina de vender com os apps,
# telas reais flutuando em perspectiva com sombra e reflexo no chão, monitor com marcações à mão, cidade de prédios com etiquetas
# e legenda palavra por palavra (palavra-chave em itálico com caixa). Desenho e texto próprios; telas = tutoriais; nada de terceiros.
# python3 docs/reels/vitrine.py [q]   (voz em /tmp/voz3/voz.wav)   → /tmp/reel/vitrine-bwapps.mp4
import glob, json, math, os, random, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI)); T = RAIZ + "/assets/tutoriais/"
ICO = RAIZ + "/icons/apps/"; W, H, FPS = 1080, 1920, 30
F_SANS = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", s)
F_BOLD = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", s)
def serif(s):
    for f in ["/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf"]:
        if os.path.exists(f): return ImageFont.truetype(f, s)
    return F_SANS(s)
for f in glob.glob("/usr/share/fonts/**/*Serif*Italic*.ttf", recursive=True) + glob.glob("/usr/share/fonts/**/*Playfair*Italic*.ttf", recursive=True):
    if "Playfair" in f: serif = (lambda ff: (lambda s: ImageFont.truetype(ff, s)))(f); break
COR = (232, 181, 74)
ease = lambda x: 1 - (1 - max(0, min(1, x))) ** 3
eio = lambda x: (lambda y: 3 * y * y - 2 * y * y * y)(max(0, min(1, x)))
def comp(im, p, xy): im.alpha_composite(p, (int(xy[0]), int(xy[1])))

# ---------- fundo de estúdio ----------
def _fundo():
    y = np.linspace(0, 1, H)[:, None]; x = np.linspace(-1, 1, W)[None, :]
    base = 22 - 14 * y
    luz = 26 * np.exp(-((x * 1.1) ** 2 + ((y - 0.30) * 2.2) ** 2))
    piso = 30 * np.exp(-((x * 1.4) ** 2 + ((y - 0.62) * 9) ** 2))
    v = np.clip(base + luz + piso, 0, 255)
    a = np.stack([v * 0.95, v * 0.97, v * 1.05], -1).astype(np.uint8)
    im = Image.fromarray(a, "RGB").convert("RGBA")
    g = (np.random.default_rng(3).normal(0, 3.5, (H, W))).astype(np.int16)
    arr = np.array(im).astype(np.int16); arr[..., :3] += g[..., None]; return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
FUNDO = _fundo()

# ---------- perspectiva ----------
def coef(dst, src):
    A = []; B = []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()
def girar(img, yaw, pitch=0.0, f=1800.0):
    """devolve (imagem RGBA, deslocamento) da placa girada em torno do eixo vertical (yaw) e horizontal (pitch)."""
    w, h = img.size; pts = []
    for (x, y) in [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]:
        X = x * math.cos(yaw); Z = x * math.sin(yaw)
        Y = y * math.cos(pitch); Z += y * math.sin(pitch)
        s = f / (f + Z); pts.append((X * s, Y * s))
    mx = min(p[0] for p in pts); my = min(p[1] for p in pts)
    pts = [(p[0] - mx, p[1] - my) for p in pts]; ow = int(max(p[0] for p in pts)) + 2; oh = int(max(p[1] for p in pts)) + 2
    out = img.transform((ow, oh), Image.PERSPECTIVE, coef(pts, [(0, 0), (w, 0), (w, h), (0, h)]), Image.BICUBIC)
    return out, (mx, my)
def arred(im, r):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], r, fill=255)
    o = im.convert("RGBA"); o.putalpha(Image.fromarray(np.minimum(np.array(o.getchannel("A")), np.array(m)))); return o
def pousar(im, peca, cx, cy, yaw=0.0, pitch=0.0, alfa=1.0, sombra=True, reflexo=True, chao=None):
    p, (ox, oy) = girar(peca, yaw, pitch)
    if alfa < 1: p.putalpha(p.getchannel("A").point(lambda v: int(v * alfa)))
    x = cx - p.width / 2; y = cy - p.height / 2
    if sombra:
        s = Image.new("RGBA", (p.width + 300, 220), (0, 0, 0, 0)); ImageDraw.Draw(s).ellipse([150, 60, p.width + 150, 160], fill=(0, 0, 0, int(170 * alfa)))
        s = s.filter(ImageFilter.GaussianBlur(40)); comp(im, s, (x - 150, (chao or (y + p.height)) - 100))
    if reflexo:
        r = p.transpose(Image.FLIP_TOP_BOTTOM).crop((0, 0, p.width, int(p.height * 0.35)))
        g = np.linspace(0.22 * alfa, 0, r.height)[:, None]; a = np.array(r.getchannel("A")).astype(float) * g
        r.putalpha(Image.fromarray(a.astype(np.uint8))); comp(im, r.filter(ImageFilter.GaussianBlur(2)), (x, y + p.height + 8))
    comp(im, p, (x, y))

def tela(nome, w=600, crop=None, raio=40):
    s = Image.open(T + nome + ".webp").convert("RGB")
    if crop: s = s.crop(crop)
    s = s.resize((w, int(s.height * w / s.width)), Image.LANCZOS)
    fr = Image.new("RGBA", (w + 28, s.height + 28), (0, 0, 0, 0)); d = ImageDraw.Draw(fr)
    d.rounded_rectangle([0, 0, w + 27, s.height + 27], raio + 12, fill=(14, 15, 19, 255), outline=(70, 72, 80, 255), width=3)
    comp(fr, arred(s, raio), (14, 14)); return fr

# ---------- legenda palavra por palavra ----------
def legenda(im, palavras, t):
    """palavras = [(t0, t1, texto, chave?)] — mostra a palavra atual e as 2 anteriores da frase, como na referência."""
    vis = [p for p in palavras if p[0] <= t < p[1] + 0.05]
    if not vis: return
    cur = vis[-1]; grupo = [p for p in palavras if p[4] == cur[4] and p[0] <= t]
    grupo = grupo[-3:]; d = ImageDraw.Draw(im, "RGBA"); y = 1250
    fn = F_SANS(58); fk = serif(66); larg = []
    for p in grupo: larg.append(d.textlength(p[2] + " ", font=fk if p[3] else fn))
    x = (W - sum(larg)) / 2
    for p, lw in zip(grupo, larg):
        u = t - p[0]; a = ease(u / 0.18); dy = (1 - a) * 18
        if p[3]:
            tw = d.textlength(p[2], font=fk); d.rectangle([x - 8, y - 6 + dy, x + tw + 8, y + 76 + dy], outline=(120, 190, 255, int(220 * a)), width=2)
            for cx, cy in [(x - 8, y - 6), (x + tw + 8, y - 6), (x - 8, y + 76), (x + tw + 8, y + 76)]:
                d.rectangle([cx - 5, cy - 5 + dy, cx + 5, cy + 5 + dy], fill=(255, 255, 255, int(255 * a)))
            d.text((x, y - 4 + dy), p[2], font=fk, fill=(255, 255, 255, int(255 * a)))
        else:
            d.text((x, y + dy), p[2], font=fn, fill=(240, 240, 242, int(255 * a)))
        x += lw

# ---------- cenas ----------
APPS = ["video", "reels", "fotos", "colagem", "imagem", "motion", "telas", "3d", "album", "personagens", "prompt", "presskit",
        "texto", "legendas", "orcamento", "eventos", "crm", "leitor", "pdf", "invest", "negocio", "casa", "central"]
def icone(a, s):
    f = ICO + a + "/192.png"
    if not os.path.exists(f): f = ICO + "app/192.png"
    return Image.open(f).convert("RGBA").resize((s, s), Image.LANCZOS)
ICS = {a: icone(a, 86) for a in APPS}; APP_G = icone("app", 300)

def maquina(u, n_apps, saindo=0.0):
    """máquina de vender com os apps nas prateleiras; n_apps = quantos já estão acesos; saindo = 0..1 ícone do BW saltando."""
    mw, mh = 760, 1080; m = Image.new("RGBA", (mw, mh), (0, 0, 0, 0)); d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, mw - 1, mh - 1], 34, fill=(20, 21, 26, 255), outline=(64, 66, 74, 255), width=4)
    d.rounded_rectangle([24, 24, mw - 25, 120], 18, fill=(10, 10, 13, 255))
    fn = F_BOLD(54); s = "BW APPS"; tw = d.textlength(s, font=fn); d.text(((mw - tw) / 2 - 20, 40), s, font=fn, fill=(245, 245, 247, 255))
    comp(m, icone("app", 64), ((mw + tw) / 2 - 4, 40))
    vx0, vy0, vw, vh = 36, 150, 500, 860
    d.rounded_rectangle([vx0, vy0, vx0 + vw, vy0 + vh], 16, fill=(8, 9, 11, 255), outline=(52, 54, 60, 255), width=3)
    k = 0
    for row in range(6):
        yy = vy0 + 24 + row * 140; d.line([(vx0 + 10, yy + 112), (vx0 + vw - 10, yy + 112)], fill=(70, 72, 80, 255), width=4)
        for col in range(4):
            if k >= len(APPS): break
            xx = vx0 + 22 + col * 118; a = APPS[k]
            for z in range(4): d.arc([xx + 6 + z * 2, yy + 70 + z * 8, xx + 92 - z * 2, yy + 118 + z * 8], 200, 340, fill=(90, 92, 100, 255), width=2)
            if k < n_apps: comp(m, ICS[a], (xx, yy + 6))
            elif k >= N_NICHO:
                ic = ICS[a].copy(); ic.putalpha(ic.getchannel("A").point(lambda v: v * 0.22)); comp(m, ic, (xx, yy + 6))
            k += 1
    # painel do lado
    px = vx0 + vw + 22; d.rounded_rectangle([px, vy0, mw - 30, vy0 + 150], 14, fill=(6, 7, 9, 255), outline=(52, 54, 60, 255), width=2)
    d.text((px + 34, vy0 + 14), "APPS", font=F_BOLD(26), fill=(150, 154, 165, 255))
    s = "%02d" % n_apps; d.text((px + 30, vy0 + 46), s, font=F_BOLD(78), fill=(120, 230, 160, 255))
    for r in range(4):
        for c in range(3):
            x0 = px + 16 + c * 58; y0 = vy0 + 190 + r * 58; d.rounded_rectangle([x0, y0, x0 + 46, y0 + 46], 8, fill=(36, 38, 44, 255))
    d.rounded_rectangle([px + 16, vy0 + 450, mw - 46, vy0 + 520], 10, fill=(10, 10, 12, 255))
    d.text((px + 30, vy0 + 470), "R$ 0,00 de anúncio", font=F_SANS(16), fill=(120, 230, 160, 255))
    d.rounded_rectangle([60, vy0 + vh + 18, mw - 60, mh - 24], 12, fill=(6, 6, 8, 255))
    return m

def cena_maquina(im, u, ua, n, salta):
    m = maquina(u, n); m = m.resize((int(m.width * 0.85), int(m.height * 0.85)), Image.LANCZOS)
    yaw = math.radians(-14 + 10 * eio(u / 5)); pousar(im, m, W / 2, 1150 - m.height / 2, yaw=yaw, chao=1150)
    if salta > 0:
        e = ease(salta); s = int(160 + 120 * e); ic = APP_G.resize((s, s))
        g = Image.new("RGBA", (s + 200, s + 200), (0, 0, 0, 0)); ImageDraw.Draw(g).ellipse([60, 60, s + 140, s + 140], fill=COR + (int(140 * e),))
        g = g.filter(ImageFilter.GaussianBlur(40)); cx, cy = W / 2 + 200, 1000 - 140 * e
        comp(im, g, (cx - g.width / 2, cy - g.height / 2)); comp(im, ic, (cx - s / 2, cy - s / 2))
        d = ImageDraw.Draw(im, "RGBA")
        for k in range(16):
            a = k * math.pi / 8 + salta; r0 = s * 0.7; r1 = r0 + 90 * e
            d.line([(cx + math.cos(a) * r0, cy + math.sin(a) * r0), (cx + math.cos(a) * r1, cy + math.sin(a) * r1)], fill=(255, 230, 180, int(120 * e)), width=3)

QD = json.loads(open(T + "quadros.js").read().split("=", 1)[1].strip().rstrip(";"))
ACAO = {q["img"][:-5]: q for tut in QD.values() for passo in tut.values() for q in passo}
CACHE = {}
def tela_c(nome, w=460, crop=None):
    k = (nome, w, crop)
    if k not in CACHE: CACHE[k] = tela(nome, w, crop)
    return CACHE[k]
def cena_telas(im, u, dur, fs, lado=1, app=None):
    """sequência de telas reais numa placa flutuante; dedo tocando onde o tutorial toca."""
    # 01/12 (dono): ferramenta que fica mais tempo mostra MAIS do mesmo tutorial (passos seguintes), ~1,1 s por tela
    if dur / max(1, len(fs)) > 1.3:
        pref = []
        for f in fs:
            b = f.rsplit("-", 2)[0]
            if b not in pref: pref.append(b)
        todos = sorted({k for k in ACAO if k.rsplit("-", 2)[0] in pref and k.count("-") >= 2 and k.rsplit("-", 1)[1].isdigit() and os.path.exists(T + k + ".webp")},
                       key=lambda k: (pref.index(k.rsplit("-", 2)[0]), [int(x) for x in k.rsplit("-", 2)[1:]]))
        ult = [k for k in todos if not any(o.rsplit("-", 1)[0] == k.rsplit("-", 1)[0] and int(o.rsplit("-", 1)[1]) > int(k.rsplit("-", 1)[1]) for o in todos)]
        extra = [k for k in ult if k not in fs]
        alvo = int(dur / 1.1); i = 0
        while len(fs) < alvo and i < len(extra): fs = fs + [extra[i]]; i += 1
        fs = sorted(set(fs), key=lambda k: (pref.index(k.rsplit("-", 2)[0]), [int(x) for x in k.rsplit("-", 2)[1:]]))
    m = max(2, min(len(fs), int(dur / 0.85))); fs = [fs[round(k * (len(fs) - 1) / max(1, m - 1))] for k in range(m)]
    n = len(fs); span = dur / n; k = min(n - 1, int(u / span)); v = u - k * span
    base = tela_c(fs[k]).copy()
    if k + 1 < n and v > span - 0.22:
        nx = tela_c(fs[k + 1]); a = eio((v - (span - 0.22)) / 0.22); base = Image.blend(base, nx, a)
    ac = ACAO.get(fs[k], {}); r = ac.get("r"); d = ImageDraw.Draw(base, "RGBA"); esc = 460 / 390
    if r and ac.get("acao") == "toque" and k + 1 < n:
        x = 14 + (r[0] + r[2] / 2) * esc; y = 14 + (r[1] + r[3] / 2) * esc; f = (v - span * 0.35) / (span * 0.45)
        if 0 < f < 1.2:
            e = ease(min(1, f)); rr = 24 + 46 * e
            d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=(255, 255, 255, int(200 * (1 - e))), width=5)
            d.ellipse([x - 22, y - 22, x + 22, y + 22], fill=(255, 255, 255, 190))
    yaw = math.radians(lado * (22 - 30 * eio(u / dur))); pitch = math.radians(4)
    a = ease(u / 0.35); cy = 1150 - base.height / 2 + (1 - a) * 80
    pousar(im, base, W / 2 - lado * 60, cy, yaw=yaw, pitch=pitch, alfa=a, chao=1150)
    if app:
        ic = icone(app, 150); cx = W / 2 + (330 if lado > 0 else -330); y = 1020 + 10 * math.sin(u * 2.5)
        g = Image.new("RGBA", (300, 300), (0, 0, 0, 0)); ImageDraw.Draw(g).ellipse([70, 70, 230, 230], fill=COR + (90,))
        comp(im, g.filter(ImageFilter.GaussianBlur(36)), (cx - 150, y - 150)); comp(im, ic, (cx - 75, y - 75))

def cena_papel(im, u, dur):
    pg = Image.open(T + "orcamento-7-3.webp").convert("RGB").crop((144, 135, 600, 780)).resize((520, 735), Image.LANCZOS)
    p = Image.new("RGBA", pg.size, (255, 255, 255, 255)); comp(p, pg.convert("RGBA"), (0, 0))
    yaw = math.radians(-18 + 26 * eio(u / dur)); a = ease(u / 0.4)
    pousar(im, p, W / 2, 1150 - p.height / 2 + (1 - a) * 120, yaw=yaw, pitch=math.radians(3), alfa=a, chao=1150)

def cena_monitor(im, u, dur):
    s = Image.open(T + "painel-1-0.webp").convert("RGB").crop((0, 170, 780, 770)).resize((760, 585), Image.LANCZOS)
    m = Image.new("RGBA", (820, 860), (0, 0, 0, 0)); d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, 819, 640], 22, fill=(18, 19, 24, 255), outline=(70, 72, 80, 255), width=4)
    comp(m, arred(s, 12), (30, 28))
    d.polygon([(360, 640), (460, 640), (480, 790), (340, 790)], fill=(150, 152, 160, 255))
    d.rounded_rectangle([230, 790, 590, 830], 14, fill=(190, 192, 200, 255))
    # marcações à mão em vermelho (desenhando)
    e = ease((u - 0.6) / 0.9); dd = ImageDraw.Draw(m, "RGBA")
    if e > 0:
        n = int(80 * e); pts = [(195 + 125 * math.cos(2 * math.pi * i / 80 + 0.3), 482 + 40 * math.sin(2 * math.pi * i / 80 + 0.3)) for i in range(n + 6)]
        if len(pts) > 1: dd.line(pts, fill=(235, 50, 60, 255), width=6)
    e2 = ease((u - 1.6) / 0.8)
    if e2 > 0:
        dd.text((560, 390), "lucro!", font=serif(44), fill=(235, 50, 60, int(255 * e2)))
        dd.line([(570, 445), (470, 500)], fill=(235, 50, 60, int(255 * e2)), width=4)
    yaw = math.radians(12 - 20 * eio(u / dur)); a = ease(u / 0.4)
    pousar(im, m, W / 2, 1150 - m.height / 2 + (1 - a) * 80, yaw=yaw, alfa=a, chao=1150, reflexo=False)

def predio(w, h, rnd):
    p = Image.new("RGBA", (w, h), (34, 35, 40, 255)); d = ImageDraw.Draw(p)
    d.rectangle([0, 0, w - 1, h - 1], outline=(70, 72, 80, 255), width=2)
    for y in range(14, h - 10, 18):
        for x in range(8, w - 8, 14):
            if rnd.random() < 0.55: d.rectangle([x, y, x + 6, y + 9], fill=(240, 225, 170, 255) if rnd.random() < 0.8 else (140, 190, 255, 255))
    return p
RN = random.Random(5); PREDIOS = [(x, predio(RN.randint(70, 120), RN.randint(260, 620), RN)) for x in range(60, 1020, 100)]
NOMES = [("Minha empresa", "negocio"), ("Minha casa", "casa"), ("Orçamento", "orcamento"), ("Editor de vídeo", "video"),
         ("CRM", "crm"), ("Foto colagem", "colagem"), ("PDF", "pdf"), ("Assistente", "app")]
def cena_leque(im, u, dur, fs):
    """abertura: telas reais das ferramentas abrindo em leque (cada uma entra girando)."""
    n = len(fs)
    for i, f in enumerate(fs):
        k = ease((u - i * 0.18) / 0.5)
        if k <= 0: continue
        t = tela_c(f, 300); off = i - (n - 1) / 2
        ang = off * 13 * k; x = W / 2 + off * 150 * k; y = 760 + abs(off) * 40 * k + (1 - k) * 300
        r = t.rotate(-ang, resample=Image.BICUBIC, expand=True)
        if k < 1: r.putalpha(r.getchannel("A").point(lambda v: int(v * k)))
        comp(im, r, (x - r.width / 2, y - r.height / 2))
    c = ease((u - 0.9) / 0.4)
    if c > 0:
        d = ImageDraw.Draw(im, "RGBA"); s = "%02d APPS" % min(N_NICHO, int(N_NICHO * ease((u - 0.9) / 1.0))); fn = F_BOLD(64); tw = d.textlength(s, font=fn)
        d.rounded_rectangle([(W - tw) / 2 - 30, 1090, (W + tw) / 2 + 30, 1180], 20, fill=(10, 11, 14, int(230 * c)), outline=COR + (int(255 * c),), width=3)
        d.text(((W - tw) / 2, 1100), s, font=fn, fill=(120, 230, 160, int(255 * c)))

def cena_pilha(im, u, dur, fs):
    """abertura: telas das ferramentas subindo uma por uma e empilhando em perspectiva."""
    for i, f in enumerate(fs):
        k = ease((u - i * 0.22) / 0.45)
        if k <= 0: continue
        t = tela_c(f, 330); dx = (i - (len(fs) - 1) / 2) * 120
        pousar(im, t, W / 2 + dx, 1150 - t.height / 2 - i * 22 + (1 - k) * 500, yaw=math.radians(-28 + i * 4), alfa=k, chao=1150, reflexo=(i == len(fs) - 1))
    ic = ease((u - 1.0) / 0.4)
    if ic > 0:
        g = APP_G.resize((int(150 * ic) + 1, int(150 * ic) + 1)); comp(im, g, (W / 2 - g.width / 2, 300 - g.height / 2))

def cena_trio(im, u, dur, fs):
    """ecossistema: três ferramentas lado a lado, a do meio maior, trocando de tela."""
    for j, (dx, w, yaw) in enumerate([(-330, 280, 24), (330, 280, -24), (0, 400, 0)]):
        k = ease((u - j * 0.15) / 0.4)
        if k <= 0: continue
        lst = fs[j::3] or fs; f = lst[min(len(lst) - 1, int(u / max(0.6, dur / len(lst))))]
        t = tela_c(f, w); pousar(im, t, W / 2 + dx * k, 1150 - t.height / 2 + (1 - k) * 120, yaw=math.radians(yaw), alfa=k, chao=1150, reflexo=(j == 2))
    d = ImageDraw.Draw(im, "RGBA"); a = ease((u - 0.5) / 0.4)
    for x0 in (W / 2 - 200, W / 2 + 200):
        for q in range(6):
            ph = (u * 1.6 + q / 6) % 1; x = x0 - 60 + 120 * ph
            d.ellipse([x - 6, 700 - 6, x + 6, 700 + 6], fill=COR + (int(200 * a * math.sin(ph * math.pi)),))

def cena_cidade(im, u, dur):
    d = ImageDraw.Draw(im, "RGBA"); ch = 1130; e = ease(u / 0.8)
    for i, (x, p) in enumerate(PREDIOS):
        k = ease((u - i * 0.06) / 0.6); hh = int(p.height * k)
        if hh < 4: continue
        pp = p.crop((0, p.height - hh, p.width, p.height)); comp(im, pp, (x - p.width / 2 + 20 * math.sin(u * 0.4), ch - hh))
    d.ellipse([W / 2 - 330, ch - 40, W / 2 + 330, ch + 40], outline=(255, 255, 255, int(70 * e)), width=3)
    for i, (n, a) in enumerate(NOMES):
        k = ease((u - 0.5 - i * 0.18) / 0.4)
        if k <= 0: continue
        x = (110 if i % 2 == 0 else 590) + 20 * math.sin(u + i); y = 330 + (i // 2) * 120 + 12 * math.sin(u * 1.5 + i)
        tw = d.textlength(n, font=F_BOLD(26)); d.rounded_rectangle([x, y, x + tw + 84, y + 64], 14, fill=(250, 250, 252, int(235 * k)))
        comp(im, icone(a, 44), (x + 10, y + 10)); d.text((x + 64, y + 16), n, font=F_BOLD(26), fill=(20, 20, 24, int(255 * k)))

def cena_aparelhos(im, u, dur):
    d = ImageDraw.Draw(im, "RGBA"); e = ease(u / 0.5)
    lap = Image.new("RGBA", (720, 470), (0, 0, 0, 0)); dl = ImageDraw.Draw(lap)
    dl.rounded_rectangle([40, 0, 680, 420], 22, fill=(14, 15, 19, 255), outline=(80, 82, 90, 255), width=4)
    comp(lap, arred(Image.open(T + "central-1-1.webp").convert("RGB").crop((0, 0, 780, 470)).resize((600, 362)), 10), (60, 24))
    dl.polygon([(0, 430), (720, 430), (690, 468), (30, 468)], fill=(120, 122, 130, 255))
    pousar(im, lap, W / 2, 1120 - lap.height / 2 + (1 - e) * 60, yaw=math.radians(-8 + 10 * eio(u / dur)), alfa=e, chao=1110, reflexo=False)
    for j, (dx, nome) in enumerate([(-300, "tela-inicial-1-2"), (300, "exportar-redes-1-0")]):
        k = ease((u - 0.3 - j * 0.2) / 0.4)
        if k <= 0: continue
        t = tela_c(nome, 230); pousar(im, t, W / 2 + dx, 1160 - t.height / 2 + (1 - k) * 100, yaw=math.radians(-12 if dx < 0 else 12), alfa=k, chao=1140, reflexo=False)

def cena_post(im, u, dur):
    """cartão de post de rede social genérico (sem logo de terceiros) com o chamado final."""
    c = Image.new("RGBA", (620, 860), (0, 0, 0, 0)); d = ImageDraw.Draw(c, "RGBA")
    d.rounded_rectangle([0, 0, 619, 859], 30, fill=(250, 250, 252, 255))
    comp(c, icone("app", 64), (26, 22)); d.text((104, 30), "bwhubpro", font=F_BOLD(28), fill=(20, 20, 24, 255))
    d.text((104, 64), "seu software inteligente", font=F_SANS(20), fill=(110, 110, 120, 255))
    d.rounded_rectangle([26, 110, 594, 640], 20, fill=(14, 16, 22, 255))
    d.text((60, 150), TIT_POST, font=F_BOLD(64), fill=(250, 250, 252, 255)); d.text((60, 230), "da", font=F_SANS(46), fill=(220, 220, 228, 255))
    d.text((120, 222), "Brightway", font=serif(70), fill=COR + (255,))
    for i, a in enumerate(APPS[:min(12, max(6, N_NICHO))]): comp(c, icone(a, 70), (60 + (i % 6) * 84, 360 + (i // 6) * 90))
    d.text((60, 560), "tudo em um só · sem propaganda", font=F_SANS(24), fill=(200, 200, 210, 255))
    d.ellipse([30, 684, 64, 718], outline=(30, 30, 34, 255), width=3); d.ellipse([84, 684, 118, 718], outline=(30, 30, 34, 255), width=3)
    d.polygon([(140, 684), (176, 701), (140, 718), (148, 701)], outline=(30, 30, 34, 255))
    d.text((30, 740), "Clique no link da bio e entre", font=F_BOLD(26), fill=(30, 30, 34, 255))
    d.text((30, 778), "no mundo da Brightway.", font=F_BOLD(26), fill=(30, 30, 34, 255))
    yaw = math.radians(10 - 14 * eio(u / dur)); a = ease(u / 0.4)
    pousar(im, c, W / 2, 1150 - c.height / 2 + (1 - a) * 80, yaw=yaw, alfa=a, chao=1150)
    b = ease((u - 1.2) / 0.4)
    if b > 0:
        d2 = ImageDraw.Draw(im, "RGBA"); s = "LINK NA BIO"; fn = F_BOLD(50); tw = d2.textlength(s, font=fn); p = (math.sin(u * 6) + 1) / 2
        d2.rounded_rectangle([(W - tw) / 2 - 50, 1460, (W + tw) / 2 + 50, 1560], 50, fill=COR + (int(255 * b),))
        d2.rounded_rectangle([(W - tw) / 2 - 50 - 12 * p, 1460 - 12 * p, (W + tw) / 2 + 50 + 12 * p, 1560 + 12 * p], 60, outline=COR + (int(120 * (1 - p) * b),), width=4)
        d2.text(((W - tw) / 2, 1482), s, font=fn, fill=(20, 16, 8, int(255 * b)))
        h = "@bwhubpro"; fh = F_BOLD(40); hw = d2.textlength(h, font=fh)
        d2.text(((W - hw) / 2, 1596), h, font=fh, fill=(235, 235, 240, int(255 * b)))

# ---------- roteiro: frases da fala → cenas ----------
_ARG = next((a for a in sys.argv[1:] if a.rstrip("0123456789") in ("gestao", "criacao", "documentos", "geral")), "geral")
NICHO = _ARG.rstrip("0123456789"); LONGO = _ARG != NICHO   # gestao60 = RECICLAGEM: voz montada do banco de falas
VOZ = "/tmp/recicla_%s/voz.wav" % _ARG if LONGO else {"geral": "/tmp/voz3/voz.wav"}.get(NICHO, "/tmp/voz_%s/voz.wav" % NICHO)
T_ = lambda pre, app, lado=1: ("telas", pre, app, lado)
NICHOS = {
 "gestao": (["negocio", "casa", "orcamento", "pdf", "crm", "eventos", "leitor", "invest", "central"], [
    ("Estes são os apps da Brightway.", "maq", ["Brightway."]),
    ("A gestão da sua casa e dos seus negócios, de forma fácil e inteligente.", T_(["casa-1-0", "casa-2-2", "casa-3-1", "lancamento-2-3", "lancamento-3-2"], "casa"), ["casa", "negócios,", "inteligente."]),
    ("Tudo integrado, num ecossistema inteligente.", "cidade", ["ecossistema"]),
    ("Tem orçamentos prontos, com a sua marca.", T_(["orcamento-2-1", "orcamento-3-2", "orcamento-6-1", "orcamento-7-3"], "orcamento", -1), ["orçamentos", "marca."]),
    ("Gerador de PDF.", T_(["fotos-pdf-1-2", "fotos-pdf-5-7", "fotos-pdf-7-3"], "pdf"), ["PDF."]),
    ("Fluxo completo de gastos, e os indicadores da sua empresa e da sua casa.", "monitor", ["gastos,", "indicadores"]),
    ("Controle total de clientes e serviços.", T_(["crm-2-2", "crm-4-2", "crm-5-3", "crm-6-3"], "crm", -1), ["clientes", "serviços."]),
    ("E tudo isso sem propaganda, e sem enrolação.", "maq2", ["propaganda,", "enrolação."]),
    ("Link na bio.", "post", ["bio."])]),
 "criacao": (["video", "fotos", "colagem", "imagem", "motion", "album", "telas", "reels", "3d", "personagens", "prompt"], [
    ("Estes são os apps de criação da Brightway.", ("leque", ["exportar-redes-1-0", "foto-ia-3-3", "colagem-carrossel-2-3", "motion-4-1", "album3d-9-2"]), ["criação"]),
    ("Vídeo, foto, colagem e arte, tudo no seu celular, de forma fácil e inteligente.", T_(["tela-inicial-1-2", "exportar-redes-1-0", "foto-ia-3-3", "colagem-carrossel-2-3", "flyer-7-2"], "app"), ["Vídeo,", "celular,"]),
    ("Tem editor de vídeo, com transição e motion.", T_(["exportar-redes-1-2", "exportar-redes-2-1", "motion-3-2", "motion-4-1"], "video", -1), ["vídeo,", "motion."]),
    ("Foto com IA, que muda o que você pedir.", T_(["foto-ia-2-0", "foto-ia-2-1", "foto-ia-2-3", "foto-ia-3-3"], "fotos"), ["IA,", "pedir."]),
    ("Foto colagem e carrossel pro Instagram, em um minuto.", T_("colagem-carrossel", "colagem", -1), ["carrossel", "minuto."]),
    ("Convites, artes e álbum 3D, prontos pra postar.", T_(["convite-animado-2-1", "flyer-7-2", "album3d-3-2", "album3d-9-2"], "album"), ["Convites,", "3D,"]),
    ("Tudo integrado, num ecossistema inteligente, sem propaganda, e sem enrolação.", ("trio", ["exportar-redes-2-4", "foto-ia-3-3", "colagem-carrossel-5-2", "motion-3-2", "flyer-7-2", "album3d-3-2"]), ["ecossistema", "propaganda,"]),
    ("Link na bio.", "post", ["bio."])]),
 "documentos": (["pdf", "leitor", "orcamento", "presskit", "texto", "legendas", "central"], [
    ("Estes são os apps de documentos da Brightway.", ("pilha", ["ler-conta-2-1", "presskit-3-2", "orcamento-6-1", "fotos-pdf-7-3"]), ["documentos"]),
    ("O seu escritório inteiro no celular, de forma fácil e inteligente.", T_(["fotos-pdf-1-1", "orcamento-3-2", "ler-conta-2-2", "assinar-pdf-2-3"], "app", -1), ["escritório", "celular,"]),
    ("Transforma fotos em PDF, com a folha enquadrada sozinha.", T_(["fotos-pdf-1-1", "fotos-pdf-1-2", "fotos-pdf-3-2", "fotos-pdf-5-7", "fotos-pdf-7-3"], "pdf"), ["PDF,", "sozinha."]),
    ("Junta, separa, assina e põe marca d'água.", T_(["juntar-pdf-1-3", "separar-pdf-2-3", "assinar-pdf-2-3", "marca-pdf-3-3"], "pdf", -1), ["Junta,", "assina", "d'água."]),
    ("O leitor lê suas contas e comprovantes.", T_("ler-conta", "leitor"), ["leitor", "comprovantes."]),
    ("Orçamento e press kit prontos, com a sua logo.", T_(["orcamento-6-1", "orcamento-7-3", "presskit-3-2", "presskit-5-4"], "presskit", -1), ["Orçamento", "logo."]),
    ("Tudo integrado, num ecossistema inteligente, sem propaganda, e sem enrolação.", ("trio", ["fotos-pdf-5-7", "orcamento-7-3", "ler-conta-2-2", "marca-pdf-3-3", "presskit-5-4", "juntar-pdf-1-3"]), ["ecossistema", "propaganda,"]),
    ("Link na bio.", "post", ["bio."])]),
}
TRANS = {"gestao": "soco", "criacao": "chicote", "documentos": "subida"}
FRASES_GERAL = [
    ("Estes são os vinte e três apps da Brightway.", "maq", ["23"]),
    ("E todos funcionam numa conta só, sem propaganda.", "maq2", ["propaganda."]),
    ("O primeiro é o orçamento: escolhe o serviço, põe o cliente, e o PDF sai pronto, com a sua logo.", ("telas", ["orcamento-1-1", "orcamento-2-1", "orcamento-2-3", "orcamento-3-2", "orcamento-6-1"], "orcamento", 1), ["orçamento:", "logo."]),
    ("", "papel", []),
    ("O segundo é o editor de vídeo, que corta, põe transição e exporta pro Reels direto do celular.", ("telas", ["exportar-redes-1-0", "exportar-redes-1-2", "exportar-redes-2-1", "exportar-redes-2-2", "exportar-redes-2-4"], "video", -1), ["vídeo,", "celular."]),
    ("O terceiro é a foto com IA: você escreve o que quer mudar, e ela muda na hora.", ("telas", ["foto-ia-2-0", "foto-ia-2-1", "foto-ia-2-3", "foto-ia-3-3"], "fotos", 1), ["IA:", "hora."]),
    ("O quarto é a foto colagem, que monta o carrossel do Instagram em um minuto.", ("telas", "colagem-carrossel", "colagem", -1), ["colagem,", "minuto."]),
    ("O quinto transforma fotos de recibo em PDF, com a folha enquadrada sozinha.", ("telas", ["fotos-pdf-1-1", "fotos-pdf-1-2", "fotos-pdf-3-2", "fotos-pdf-5-7", "fotos-pdf-7-3"], "pdf", 1), ["PDF,", "sozinha."]),
    ("E tem o CRM, que leva o cliente do primeiro contato até o fechamento.", ("telas", ["crm-2-2", "crm-4-2", "crm-5-3", "crm-6-3"], "crm", -1), ["CRM,", "fechamento."]),
    ("E o painel financeiro, que mostra pra onde vai cada real da sua empresa.", "monitor", ["real"]),
    ("Tudo isso conversa entre si, num ecossistema só, com um assistente que faz por você.", "cidade", ["ecossistema", "assistente"]),
    ("No computador, no Android e no iPhone.", "aparelhos", ["iPhone."]),
    ("Se você quiser testar, é só clicar no link da bio, e entrar no mundo da Brightway.", "post", ["bio,", "Brightway."]),
]
if NICHO != "geral":
    _ord, FRASES = NICHOS[NICHO]
    if LONGO:
        sys.path.insert(0, AQUI); import reciclagem as _R
        FRASES = _R.montar(_R.ROTEIROS[_ARG], os.path.dirname(VOZ), alvo=float(_ARG[len(NICHO):]))
    APPS = _ord + [a for a in APPS if a not in _ord]; N_NICHO = len(_ord)
else: FRASES = FRASES_GERAL; N_NICHO = 23
ROT = {"negocio": "Minha empresa", "casa": "Minha casa", "orcamento": "Orçamento", "pdf": "PDF", "crm": "CRM", "eventos": "Eventos",
       "leitor": "Leitor de contas", "invest": "Investimentos", "central": "BW Hub Pro", "video": "Editor de vídeo", "fotos": "Fotos com IA",
       "colagem": "Foto colagem", "imagem": "Criador IA", "motion": "Motion", "album": "Álbum 3D", "telas": "Telas", "reels": "Reels",
       "3d": "Estúdio 3D", "personagens": "Personagens", "prompt": "Prompt IA", "presskit": "Press kit", "texto": "Assistente de texto", "legendas": "Legendas"}
if NICHO != "geral": NOMES = [(ROT[a], a) for a in APPS[:min(8, N_NICHO)]]
TIT_POST = {"geral": "Os 23 apps", "gestao": "Gestão", "criacao": "Criação", "documentos": "Documentos"}[NICHO]
def quadros_de(arg):
    if isinstance(arg, list): return arg
    ks = sorted({k for k in ACAO if re.fullmatch(re.escape(arg) + r"-\d+-\d+", k)}, key=lambda k: [int(x) for x in k.rsplit("-", 2)[1:]])
    passos = {}
    for k in ks: passos.setdefault(k.rsplit("-", 2)[1], []).append(k)
    out = [v[-1] for v in passos.values()]; return out[1:]

def tempos_voz():
    """divide a voz em frases pelos silêncios (os que separam as frases do roteiro) e as palavras dentro de cada frase pelo nº de letras."""
    r = subprocess.run(["ffmpeg", "-i", VOZ, "-af", "silencedetect=noise=-38dB:d=0.16", "-f", "null", "-"], capture_output=True, text=True).stderr
    ss = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", r)]; se = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", r)]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", VOZ], capture_output=True, text=True).stdout)
    falas = [f for f in FRASES if f[0]]
    # pausas maiores primeiro, até ter uma por fronteira de frase
    pares = sorted(zip(ss, se), key=lambda p: -(p[1] - p[0]))[:len(falas) - 1]; pares.sort()
    if os.path.exists(VOZ + ".cortes"):  # fronteiras das frases conferidas no ouvido (uma por linha: fim da fala, começo da próxima)
        pares = [tuple(map(float, l.split())) for l in open(VOZ + ".cortes") if l.strip()]
    ini = [0.0] + [p[1] for p in pares]; fim = [p[0] for p in pares] + [dur]
    return ini, fim, dur

if __name__ == "__main__":
    ini, fim, DURV = tempos_voz()
    # monta as cenas no tempo: cada fala dá a cena dela; o "papel" entra na 2ª metade do orçamento
    CENAS = []; PALAVRAS = []; j = 0
    for i, (txt, cena, chaves) in enumerate(FRASES):
        if not txt: continue
        t0, t1 = ini[j], (ini[j + 1] if j + 1 < len(ini) else DURV + 0.4)
        if cena == "maq" or cena == "maq2": CENAS.append((t0, t1, cena))
        elif isinstance(cena, tuple):
            if FRASES[i + 1][0] == "" and FRASES[i + 1][1] == "papel":
                tm = t0 + (t1 - t0) * 0.68; CENAS.append((t0, tm, cena)); CENAS.append((tm, t1, "papel"))
            else: CENAS.append((t0, t1, cena))
        else: CENAS.append((t0, t1, cena))
        ws = txt.split(); tot = sum(len(w) + 1 for w in ws); a = t0; b = fim[j]
        for w in ws:
            dw = (fim[j] - t0) * (len(w) + 1) / tot
            PALAVRAS.append((a, a + dw, w, w in chaves, j)); a += dw
        j += 1
    DUR = DURV + 1.6; CENAS[-1] = (CENAS[-1][0], DUR, CENAS[-1][2])
    CEN = [(a, b, (cn[0], quadros_de(cn[1]), cn[2], cn[3]) if isinstance(cn, tuple) and len(cn) == 4 else cn) for a, b, cn in CENAS]
    def quadro(t):
        im = FUNDO.copy(); cena = None
        for a, b, cn in CEN:
            if a <= t < b: cena = (a, b, cn)
        if cena is None: cena = CEN[-1]
        a, b, cn = cena; u = t - a; dur = b - a
        if cn == "maq": cena_maquina(im, u, t, min(N_NICHO, int(N_NICHO * ease(u / max(0.8, dur * 0.8)))), 0)
        elif cn == "maq2": cena_maquina(im, u + 3, t, N_NICHO, ease(u / 0.6))
        elif cn == "papel": cena_papel(im, u, dur)
        elif cn == "monitor": cena_monitor(im, u, dur)
        elif cn == "cidade": cena_cidade(im, u, dur)
        elif cn == "aparelhos": cena_aparelhos(im, u, dur)
        elif cn == "post": cena_post(im, u, dur)
        elif cn[0] == "leque": cena_leque(im, u, dur, cn[1])
        elif cn[0] == "pilha": cena_pilha(im, u, dur, cn[1])
        elif cn[0] == "trio": cena_trio(im, u, dur, cn[1])
        else: cena_telas(im, u, dur, cn[1], cn[3], cn[2])
        tr = TRANS.get(NICHO, "soco")
        if tr == "chicote" and u < 0.3 and t > 0.3:  # corte em chicote: a cena entra deslizando de lado, com rastro
            e = 1 - ease(u / 0.3); dx = int(W * 0.35 * e) * (1 if int(a * 10) % 2 else -1)
            bl = im.filter(ImageFilter.BoxBlur(int(14 * e) + 1)); im = Image.new("RGBA", (W, H)); comp(im, FUNDO, (0, 0)); comp(im, bl, (dx, 0))
        elif tr == "subida" and u < 0.35 and t > 0.3:  # corte subindo: a cena nova sobe e acende
            e = 1 - ease(u / 0.35); pr = im; im = FUNDO.copy(); comp(im, pr, (0, int(260 * e)))
            comp(im, Image.new("RGBA", (W, H), (0, 0, 0, int(160 * e))), (0, 0))
        elif u < 0.32:  # soco de zoom em cada corte (chama a atenção)
            z = 1 + 0.07 * (1 - ease(u / 0.32)); w2, h2 = int(W / z), int(H / z)
            im = im.crop(((W - w2) // 2, (H - h2) // 2, (W - w2) // 2 + w2, (H - h2) // 2 + h2)).resize((W, H), Image.BILINEAR)
        legenda(im, PALAVRAS, t)
        if u < 0.25 and t > 0.3:  # corte com piscada suave
            comp(im, Image.new("RGBA", (W, H), (255, 255, 255, int(40 * (1 - u / 0.25)))), (0, 0))
        if t > DUR - 0.9: comp(im, Image.new("RGBA", (W, H), (0, 0, 0, int(255 * ease((t - DUR + 0.9) / 0.9)))), (0, 0))
        return im.convert("RGB")
    os.makedirs("/tmp/reel", exist_ok=True)
    if "q" in sys.argv[1:]:
        for k, (a, b, cn) in enumerate(CEN): quadro(a + min(1.4, (b - a) * 0.6)).save("/tmp/reel/vt-%s-q%02d.jpg" % (_ARG, k), quality=80)
        print(len(CEN), "cenas", DUR); sys.exit()
    # trilha: base leve, tons de cinema (pad + pulso), abaixa sob a voz
    SR = 44100; N = int((DUR + 0.5) * SR); t = np.arange(N) / SR; rng = np.random.default_rng(4)
    nota = lambda m: 440 * 2 ** ((m - 69) / 12); mus = np.zeros(N)
    # cada nicho tem a sua trilha (regra 282: não repetir entre os nichos)
    TR = {"gestao": dict(prog=[[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]], bar=2.0, pulsos=4, chimbal=0, brilho=0.05, baixo=0),
          "criacao": dict(prog=[[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], bar=1.6, pulsos=8, chimbal=0.10, brilho=0.10, baixo=0.35),
          "documentos": dict(prog=[[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 60]], bar=2.6, pulsos=2, chimbal=0.04, brilho=0.02, baixo=0)}
    cfg = TR.get(NICHO, TR["gestao"]); PROG = cfg["prog"]; bar = cfg["bar"]
    for k in range(int(DUR / bar) + 1):
        i0 = int(k * bar * SR); n = int(bar * SR); x = np.arange(n) / SR; ch = PROG[k % 4]
        s = sum(np.sin(2 * np.pi * nota(m + 12) * x) * 0.18 + np.sin(2 * np.pi * nota(m + 24) * 1.002 * x) * cfg["brilho"] for m in ch)
        if NICHO == "documentos":  # teclado suave tipo lo-fi: notas do acorde uma de cada vez
            s = s * 0.6
            for q, m in enumerate(ch):
                o = int(q * n / 4); xx = np.arange(n - o) / SR
                s[o:] += np.sin(2 * np.pi * nota(m + 24) * xx) * np.exp(-xx * 2.2) * 0.22
        s *= np.minimum(1, np.minimum(x / 0.3, (bar - x) / 0.3)); j1 = min(N, i0 + n)
        if j1 > i0: mus[i0:j1] += s[:j1 - i0]
        for q in range(cfg["pulsos"]):  # pulso / batida
            ii = i0 + int(q * bar / cfg["pulsos"] * SR); m = int(0.25 * SR); xx = np.arange(m) / SR
            p = np.sin(2 * np.pi * nota(ch[0]) * xx) * np.exp(-xx * 10) * 0.5
            if cfg["baixo"] and q % 2 == 0: p = p + np.sin(2 * np.pi * (60 - 40 * xx) * xx) * np.exp(-xx * 14) * cfg["baixo"] * 2
            jj = min(N, ii + m)
            if jj > ii: mus[ii:jj] += p[:jj - ii]
            if cfg["chimbal"] and q % 2 == 1:  # chimbal (ruído curto agudo)
                hm = int(0.05 * SR); h = rng.uniform(-1, 1, hm); h = (h - np.convolve(h, np.ones(4) / 4, "same")) * np.exp(-np.arange(hm) / SR * 60) * cfg["chimbal"] * 3
                hj = min(N, ii + hm)
                if hj > ii: mus[ii:hj] += h[:hj - ii]
    for a, b, cn in CEN:  # whoosh suave em cada corte
        n = int(0.5 * SR); w = rng.uniform(-1, 1, n); w = np.convolve(w, np.ones(30) / 30, "same") * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.6
        i0 = max(0, int((a - 0.3) * SR)); j1 = min(N, i0 + n); mus[i0:j1] += w[:j1 - i0]
    mus = mus / np.max(np.abs(mus)) * 0.6; fd = int(1.5 * SR); mus[-fd:] *= np.linspace(1, 0, fd)
    st = np.stack([mus, mus], 1); MUS = "/tmp/reel/trilha-vitrine-%s.wav" % _ARG
    w = wave.open(MUS, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes()); w.close()
    mix = "/tmp/reel/mix-vitrine-%s.wav" % _ARG
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", MUS, "-i", VOZ, "-filter_complex",
        "[1:a]aformat=channel_layouts=stereo,volume=1.7,apad,asplit=2[v][k];[0:a]volume=0.2[m];[m][k]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[md];[md][v]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92",
        mix], check=True)
    SAI = "/tmp/reel/vitrine-%s.mp4" % _ARG
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", mix,
                          "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", SAI], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)): p.stdin.write(quadro(i / FPS).tobytes())
    p.stdin.close(); p.wait(); print(SAI, DUR)
