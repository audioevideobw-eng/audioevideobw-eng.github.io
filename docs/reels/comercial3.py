# Comercial BW APPS — estilo "passo a passo claro" (9:16, ~40 s): fundo marfim, UM elemento por vez no centro,
# título que entra palavra por palavra com a palavra-chave em âmbar, legenda tipo karaokê embaixo, e o final escuro com o botão.
# Técnica problema → solução: "10 apps, propaganda, caro, confuso" → "tá tudo aqui" → cada app mostrando o resultado real → CTA.
# python3 docs/reels/comercial3.py [q]  → /tmp/reel/comercial-bwapps-passo.mp4
import math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI)); T = RAIZ + "/assets/tutoriais/"
W, H, FPS = 1080, 1920, 30
f900 = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Black.otf", s) if os.path.exists("/usr/share/fonts/opentype/inter/Inter-Black.otf") else ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", s)
f800 = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", s)
f600 = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-SemiBold.otf", s)
mono = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", s)
MI = lambda s: ImageFont.truetype(AQUI + "/michroma.woff", s)
FUNDO = (241, 236, 226); TINTA = (24, 22, 20); CINZ = (150, 144, 134); AMB = (226, 126, 18); BR = (255, 255, 255); VERDE = (47, 170, 96); NOITE = (11, 18, 34)
def ease(x): x = max(0, min(1, x)); return 1 - (1 - x) ** 3
def pop(x):
    x = max(0, min(1, x)); return (1 - (1 - x) ** 3) * (1 + 0.12 * math.sin(x * math.pi))

BG = Image.new("RGB", (W, H), FUNDO)
v = Image.new("L", (W, H), 0); ImageDraw.Draw(v).ellipse([-200, 200, W + 200, H - 300], fill=255); v = v.filter(ImageFilter.GaussianBlur(240))
BG = Image.composite(BG, Image.new("RGB", (W, H), (226, 219, 205)), v).convert("RGBA")

def recorte(nome, box):
    im = Image.open(nome if nome.startswith("/") else T + nome + ".webp").convert("RGB"); w, h = im.size
    return im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
def cartao(im, larg):
    r = im.resize((larg, int(im.height * larg / im.width)), Image.LANCZOS)
    m = Image.new("L", r.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, r.width - 1, r.height - 1], 28, fill=255)
    out = Image.new("RGBA", (r.width + 80, r.height + 100), (0, 0, 0, 0))
    sh = Image.new("RGBA", out.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([40, 56, 40 + r.width, 56 + r.height], 30, fill=(60, 40, 15, 90))
    out = Image.alpha_composite(out, sh.filter(ImageFilter.GaussianBlur(22))); rr = r.convert("RGBA"); rr.putalpha(m); out.alpha_composite(rr, (40, 30)); return out

# imagens reais (recorte da parte que mostra o resultado)
IM = {
    "decupar": cartao(recorte("decupar-3-1", (0.0, 0.03, 1.0, 0.68)), 520),
    "foto": cartao(recorte("foto-ia-3-3", (0.2, 0.15, 0.8, 0.53)), 470),
    "carrossel": cartao(recorte("colagem-carrossel-8-7", (0.0, 0.29, 1.0, 0.43)), 860),
    "orc": cartao(recorte(AQUI + "/res-orc.png", (0, 0, 1, 0.78)), 560),
    "conta": cartao(recorte("ler-conta-2-2", (0.0, 0.52, 1.0, 0.75)), 760),
    "painel": cartao(recorte("painel-5-3", (0.0, 0.21, 1.0, 0.66)), 640),
    "hub": cartao(recorte("central-4-0", (0.0, 0.21, 1.0, 0.75)), 600),
}
APPS10 = ["app de vídeo", "app de foto", "app de PDF", "app de orçamento", "planilha", "agenda", "app de legenda", "app de convite", "app de vendas", "app de contas"]

# batidas: (duração, chamada pequena, título (palavra com * = âmbar), elemento, legenda)
B = [
    (2.6, "", "Você usa *10 apps*", "grade", "Você usa dez apps para trabalhar?"),
    (2.4, "", "cheios de *propaganda*", "anuncio", "cheios de propaganda"),
    (2.3, "", "uma *assinatura* em cada um", "risca", "e pagando um por um"),
    (2.0, "", "e nenhum *conversa* com o outro", "solto", "e nenhum conversa com o outro"),
    (2.4, "", "", "tudo", "Tá tudo aqui"),
    (3.0, "BW HUB PRO", "*23* *apps* numa conta só", "hub", "vinte e três apps numa conta só"),
    (2.9, "você grava o evento", "a IA *decupa*", "decupar", "a IA separa os melhores takes"),
    (2.8, "quer mudar a foto?", "é só *pedir*", "foto", "muda com uma frase"),
    (2.8, "suas fotos viram", "*carrossel*", "carrossel", "carrossel pronto para postar"),
    (2.9, "o orçamento sai", "em *PDF*", "orc", "em dois minutos"),
    (2.8, "foto da conta?", "*lançada*", "conta", "a conta vira lançamento"),
    (2.9, "e no fim do mês", "o *lucro* numa tela", "painel", "você vê quanto lucrou"),
    (3.2, "toda a parte chata", "já tá *feita*", "check", "sem propaganda e direto ao ponto"),
    (3.6, "", "", "cta", ""),
]
INI = []; t = 0
for b in B: INI.append(t); t += b[0]
DUR = t

def palavras_t(d, y, s, fn, u, cad=0.08, centro=True):
    """título palavra por palavra; *palavra* em âmbar"""
    ws = s.split(); limpo = " ".join(w.strip("*") for w in ws)
    linhas, cur = [], []
    for w in ws:
        teste = " ".join(x.strip("*") for x in cur + [w])
        if d.textlength(teste, font=fn) > W - 140 and cur: linhas.append(cur); cur = [w]
        else: cur.append(w)
    linhas.append(cur); k = 0
    for ln in linhas:
        tw = d.textlength(" ".join(x.strip("*") for x in ln), font=fn); x = (W - tw) / 2
        for w in ln:
            a = ease((u - k * cad) / 0.22); cor = AMB if w.startswith("*") or w.endswith("*") else TINTA; p = w.strip("*")
            d.text((x, y + (1 - a) * 22), p, font=fn, fill=cor + (int(255 * a),)); x += d.textlength(p + " ", font=fn); k += 1
        y += fn.size * 1.08
    return y

def legenda(d, s, u, dur):
    if not s: return
    ws = s.split(); fn = f800(38); tw = d.textlength(s, font=fn); x0 = (W - tw) / 2; y = 1560
    a = ease(u / 0.2) * (1 - ease((u - dur + 0.2) / 0.2))
    d.rounded_rectangle([x0 - 26, y - 14, x0 + tw + 26, y + 58], 16, fill=(255, 255, 255, int(235 * a)))
    k = int(min(len(ws) - 1, max(0, u / max(0.3, (dur - 0.4)) * len(ws)))); x = x0
    for i, w in enumerate(ws):
        cor = AMB if i == k else TINTA; d.text((x, y), w, font=fn, fill=cor + (int(255 * a),)); x += d.textlength(w + " ", font=fn)

def colar(im, c, cx, cy, u, ang=0):
    e = pop(u / 0.5); s = 0.82 + 0.18 * e; flut = 8 * math.sin(u * 2.2)
    cc = c.resize((int(c.width * s), int(c.height * s)), Image.LANCZOS)
    if ang: cc = cc.rotate(ang * (1 - 0.6 * ease(u / 0.6)), resample=Image.BICUBIC, expand=True)
    al = cc.getchannel("A").point(lambda v: int(v * ease(u / 0.3))); cc.putalpha(al)
    im.alpha_composite(cc, (int(cx - cc.width / 2), int(cy - cc.height / 2 + flut + (1 - ease(u / 0.5)) * 60)))

def etiqueta(d, cx, y, txt, u, fn=None, cor=AMB):
    fn = fn or f900(64); e = pop(u / 0.35)
    if e <= 0: return
    tw = d.textlength(txt, font=fn); w = tw + 70; h = fn.size + 40
    d.rounded_rectangle([cx - w / 2, y, cx + w / 2, y + h * e], 22, fill=cor + (255,)); d.text((cx - tw / 2, y + 14), txt, font=fn, fill=BR + (int(255 * min(1, e)),))

def chips(d, u, riscar=0.0, propag=False, solto=False):
    # 10 apps em 2 colunas, como etiquetas de código
    fn = mono(30); yb = 760
    for i, nome in enumerate(APPS10):
        col, lin = i % 2, i // 2; a = ease((u - i * 0.05) / 0.25)
        x = 200 + col * 360; y = yb + lin * 92
        if solto: x += 30 * math.sin(u * 7 + i); y += 18 * math.cos(u * 6 + i * 2)
        d.rounded_rectangle([x, y, x + 320, y + 66], 14, fill=(255, 255, 255, int(255 * a)), outline=(222, 214, 200, int(255 * a)), width=2)
        d.text((x + 22, y + 15), nome, font=fn, fill=(90, 84, 76, int(255 * a)))
        if propag and (i % 3 == 0):
            ea = pop((u - 0.3 - i * 0.06) / 0.3)
            if ea > 0: d.rounded_rectangle([x + 200, y - 20, x + 330, y + 18], 8, fill=(255, 196, 40, 255)); d.text((x + 210, y - 15), "ANÚNCIO", font=f800(22), fill=(20, 20, 20, 255))
    if riscar > 0:
        k = ease(riscar); d.line([170, yb + 470, 170 + (W - 340) * k, yb - 10 + 0], fill=(214, 60, 50, 255), width=10)

def check(d, u):
    itens = ["vídeo e fotos", "orçamento e PDF", "vendas e agenda", "contas e lucro"]
    for i, s in enumerate(itens):
        a = ease((u - 0.5 - i * 0.22) / 0.25); y = 880 + i * 100; x = 330
        if a <= 0: continue
        d.ellipse([x, y, x + 54, y + 54], fill=VERDE + (int(255 * a),)); d.line([(x + 14, y + 28), (x + 24, y + 38), (x + 42, y + 18)], fill=BR + (int(255 * a),), width=6)
        d.text((x + 78, y + 4), s, font=f800(44), fill=TINTA + (int(255 * a),))

def cena_cta(im, u):
    k = ease(u / 0.35); fundo = Image.new("RGBA", (W, H), NOITE + (int(255 * k),))
    g = Image.new("L", (W, H), 0); ImageDraw.Draw(g).ellipse([-300, 300, W + 300, H + 300], fill=110); fundo.alpha_composite(Image.new("RGBA", (W, H), (30, 48, 92, 0)).copy())
    im.alpha_composite(fundo); d = ImageDraw.Draw(im)
    def tc(y, s, fn, cor, a):
        tw = d.textlength(s, font=fn); d.text(((W - tw) / 2, y), s, font=fn, fill=cor + (int(255 * a),))
    a = ease((u - 0.2) / 0.3)
    tc(560, "CLICA NO", f900(110), BR, a); tc(690, "LINK DA BIO", f900(110), BR, ease((u - 0.35) / 0.3))
    e = pop((u - 0.6) / 0.4)
    if e > 0:
        s = "E CONHEÇA OS BW APPS"; fn = f900(64); tw = d.textlength(s, font=fn)
        d.rectangle([(W - tw) / 2 - 30, 850, (W + tw) / 2 + 30, 850 + 104 * e], fill=AMB + (255,)); d.text(((W - tw) / 2, 866), s, font=fn, fill=NOITE + (int(255 * min(1, e)),))
    tc(1000, "sem propaganda · PC, Android e iPhone", f600(38), (190, 200, 220), ease((u - 0.9) / 0.3))
    b = ease((u - 1.1) / 0.3)
    if b > 0:
        s = "Saiba mais  ›"; fn = f800(46); tw = d.textlength(s, font=fn)
        d.rounded_rectangle([(W - tw) / 2 - 60, 1110, (W + tw) / 2 + 60, 1210], 20, fill=BR + (int(255 * b),)); d.text(((W - tw) / 2, 1134), s, font=fn, fill=NOITE + (int(255 * b),))
        for i in range(3):
            yy = 1270 + i * 46 + 10 * math.sin(u * 6 - i); al = int(255 * b * (0.4 + 0.3 * i))
            d.line([(W / 2 - 34, yy), (W / 2, yy + 30), (W / 2 + 34, yy)], fill=AMB + (al,), width=9)
    tc(1660, "BRIGHTWAY", MI(54), BR, ease((u - 1.3) / 0.4))

def quadro(t):
    i = max(k for k in range(len(B)) if INI[k] <= t); u = t - INI[i]; dur, kick, tit, el, leg = B[i]
    im = BG.copy(); d = ImageDraw.Draw(im)
    if el == "cta": cena_cta(im, u); return im.convert("RGB")
    sai = 1 - ease((u - dur + 0.18) / 0.18)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    y = 330
    if kick:
        fn = f600(40); tw = dl.textlength(kick, font=fn); dl.text(((W - tw) / 2, y), kick, font=fn, fill=CINZ + (int(255 * ease(u / 0.25)),)); y += 66
    if tit: palavras_t(dl, y, tit, f900(92), u)
    # elemento do centro
    if el in ("grade", "anuncio", "risca", "solto"):
        chips(dl, u if el == "grade" else 9, riscar=(u / 0.5 if el == "risca" else 0), propag=el in ("anuncio", "risca", "solto"), solto=(el == "solto"))
    elif el == "tudo":
        etiqueta(dl, W / 2, 760, "tá tudo aqui!", u, f900(96));
        if u > 0.5:
            a = ease((u - 0.5) / 0.4); s = "BW APPS"; fn = MI(120); tw = dl.textlength(s, font=fn); dl.text(((W - tw) / 2, 980 + (1 - a) * 30), s, font=fn, fill=TINTA + (int(255 * a),))
    elif el == "check": check(dl, u)
    else:
        c = IM[el]; colar(lay, c, W / 2, 1060, u, ang=(-4 if el in ("foto", "orc") else 3))
        if el == "decupar" and u > 1.0: etiqueta(dl, W / 2 + 230, 1350, "8 takes bons", u - 1.0, f900(40), VERDE)
        if el == "foto" and u > 1.0: etiqueta(dl, W / 2 - 200, 1330, "nova versão", u - 1.0, f900(40), AMB)
        if el == "orc" and u > 1.1: etiqueta(dl, W / 2 + 220, 1400, "pronto pra enviar", u - 1.1, f900(40), VERDE)
        if el == "conta" and u > 1.0: etiqueta(dl, W / 2, 1330, "foi para Contas a pagar", u - 1.0, f900(40), VERDE)
        if el == "hub" and u > 1.0: etiqueta(dl, W / 2, 1410, "sem propaganda", u - 1.0, f900(44), AMB)
    legenda(dl, leg, u, dur)
    if sai < 1: lay.putalpha(lay.getchannel("A").point(lambda v: int(v * sai)))
    im.alpha_composite(lay); return im.convert("RGB")

def trilha(saida):
    # trilha limpa e moderna feita aqui: pluck com "tick" de relógio no problema, entra o groove em "tá tudo aqui", pop em cada cena
    SR = 44100; N = int((DUR + 0.3) * SR); L = np.zeros(N); rng = np.random.default_rng(5)
    def add(t0, s, v):
        i = int(t0 * SR); j = min(N, i + len(s))
        if j > i: L[i:j] += s[:j - i] * v
    tt = lambda dd: np.arange(int(dd * SR)) / SR
    nota = lambda m: 440 * 2 ** ((m - 69) / 12)
    def kick(): x = tt(0.3); return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-x * 32)) / SR) * np.exp(-x * 10)
    def snap(): n = rng.uniform(-1, 1, int(0.12 * SR)); return n * np.exp(-tt(0.12) * 45)
    def tick(): x = tt(0.03); return np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 160)
    def pluck(m, d=0.3): x = tt(d); return (np.sin(2 * np.pi * nota(m) * x) + 0.35 * np.sin(4 * np.pi * nota(m) * x) + 0.15 * np.sin(6 * np.pi * nota(m) * x)) * np.exp(-x * 9)
    def pop_s(): x = tt(0.12); return np.sin(2 * np.pi * np.cumsum(300 + 900 * x / 0.12) / SR) * np.exp(-x * 30)
    def pad(ms, d): x = sum(np.sin(2 * np.pi * nota(m) * tt(d)) for m in ms) / len(ms); e = np.minimum(1, np.minimum(tt(d) / 0.15, (d - tt(d)) / 0.3)); return x * e
    b = 60 / 112; t_tudo = INI[4]
    # problema: relógio + notas menores soltas
    t = 0; k = 0
    while t < t_tudo - 0.2: add(t, tick(), 0.25); t += b / 2
    for i, m in enumerate([57, 60, 62, 60, 57, 55, 57, 52]): add(i * b, pluck(m, 0.5), 0.3)
    add(t_tudo - 0.6, np.linspace(0, 1, int(0.6 * SR)) ** 2 * rng.uniform(-1, 1, int(0.6 * SR)) * 0.4, 1)
    # solução: groove 112 BPM até o fim
    prog = [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [67, 71, 74, 77]]   # Dó7M · Lá m7 · Fá7M · Sol
    mel = [72, 74, 76, 79, 76, 74, 72, 67]
    t = t_tudo; c = 0
    while t < DUR:
        ch = prog[c % 4]; add(t, pad(ch, 4 * b), 0.18)
        for q in range(4):
            tq = t + q * b; add(tq, kick(), 0.8)
            if q % 2: add(tq, snap(), 0.45)
            add(tq + b / 2, snap() * 0.3, 0.3)
            add(tq, np.sin(2 * np.pi * nota(ch[0] - 24) * tt(b * 0.9)) * np.exp(-tt(b * 0.9) * 3), 0.45)
        for q, m in enumerate(mel): add(t + q * b / 2, pluck(m), 0.16)
        t += 4 * b; c += 1
    for k in range(4, len(B)): add(INI[k], pop_s(), 0.35)
    L = np.tanh(L * 1.2); L = L / np.max(np.abs(L)) * 0.89; fd = int(1.2 * SR); L[-fd:] *= np.linspace(1, 0, fd)
    st = np.stack([L, L], 1); w = wave.open(saida, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes()); w.close()

if __name__ == "__main__":
    os.makedirs("/tmp/reel", exist_ok=True)
    if "q" in sys.argv[1:]:
        for k in range(len(B)): quadro(INI[k] + min(B[k][0] - 0.3, 1.6)).save("/tmp/reel/c3-q%02d.jpg" % k, quality=82)
        sys.exit()
    MUS = "/tmp/reel/trilha-c3.wav"; trilha(MUS); SAI = "/tmp/reel/comercial-bwapps-passo.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", MUS,
                          "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", SAI], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)): p.stdin.write(quadro(i / FPS).tobytes())
    p.stdin.close(); p.wait(); print(SAI, DUR)
