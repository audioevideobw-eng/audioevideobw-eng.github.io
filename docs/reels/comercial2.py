# Comercial curto BW APPS (9:16, 16 s) — estilo "faixa de exemplos": fundo preto, frase no alto palavra por palavra,
# faixa de resultados reais rolando para o lado, destaques com ✓ embaixo. Técnica problema → solução.
# python3 docs/reels/comercial2.py [q]   → /tmp/reel/comercial-bwapps-curto.mp4 (q = só quadros de conferência)
import math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI)); T = RAIZ + "/assets/tutoriais/"
W, H, FPS, DUR = 1080, 1920, 30, 16.0
f800 = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", s)
f600 = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-SemiBold.otf", s)
MI = lambda s: ImageFont.truetype(AQUI + "/michroma.woff", s)
PRETO = (8, 8, 10); BR = (245, 245, 247); CINZ = (120, 122, 130); AMB = (240, 178, 50); CART = (26, 27, 31)
def ease(x): x = max(0, min(1, x)); return 1 - (1 - x) ** 3

# cartões da faixa: (tela do tutorial, de onde recortar 0–1, cor?)  — telas e resultados reais
CARDS = [("foto-ia-3-3", .36), ("decupar-3-1", .30), ("colagem-carrossel-8-7", .40), ("painel-5-3", .40), ("album3d-8-3", .35),
         ("flyer-6-5", .40), ("personagens-4-2", .40), ("crm-10-4", .30), ("logo3d-3-3", .35), ("presskit-5-4", .40), ("telas-4-2", .35), ("invest-4-1", .35)]
CW, CH, GAP, YF = 440, 560, 26, 640
def card(nome, foco):
    im = Image.open(T + nome + ".webp").convert("RGB"); w, h = im.size; ch = int(w * CH / CW); y = max(0, min(h - ch, int(foco * h) - ch // 2))
    c = im.crop((0, y, w, y + ch)).resize((CW, CH), Image.LANCZOS)
    m = Image.new("L", (CW, CH), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, CW - 1, CH - 1], 26, fill=255); return c, m
FAIXA = [card(*c) for c in CARDS]; PASSO = CW + GAP; LARG = PASSO * len(FAIXA)

# frases (início, título, subtítulo âmbar) — problema → solução
FR = [(0.0, "Cansado de app cheio de propaganda?", "E de pagar um app para cada coisa."),
      (4.0, "Conheça os BW APPS.", "Sem propaganda. Direto ao ponto."),
      (8.0, "Vídeo, fotos, orçamento, PDF e gestão.", "Com IA, no celular e no PC."),
      (12.0, "Um lugar. Vários apps.", "BW HUB PRO · link na bio")]
CHIPS = [(4.4, "BW HUB PRO · 23 apps", True), (4.8, "Sem propaganda", False), (5.2, "IA que faz por você", False), (5.6, "PC · Android · iPhone", False)]

def quebra(d, s, fn, maxw):
    ls, cur = [], ""
    for p in s.split():
        t = (cur + " " + p).strip()
        if d.textlength(t, font=fn) > maxw and cur: ls.append(cur); cur = p
        else: cur = t
    return ls + [cur]
def palavras(d, y, s, fn, cor, t_loc, cadencia=0.09):
    # aparece palavra por palavra, centralizado, quebrando linha
    k = 0
    for ln in quebra(d, s, fn, W - 140):
        ws = ln.split(); tw = d.textlength(ln, font=fn); x = (W - tw) / 2
        for p in ws:
            a = ease((t_loc - k * cadencia) / 0.25); yy = y + (1 - a) * 18
            d.text((x, yy), p, font=fn, fill=cor + (int(255 * a),)); x += d.textlength(p + " ", font=fn); k += 1
        y += fn.size * 1.18
    return y

def quadro(t):
    im = Image.new("RGBA", (W, H), PRETO + (255,)); d = ImageDraw.Draw(im)
    # frase atual (sai com fade antes da próxima)
    i = max(k for k, f in enumerate(FR) if f[0] <= t); t0, tit, sub = FR[i]; u = t - t0
    fim = FR[i + 1][0] if i + 1 < len(FR) else DUR + 1; sai = 1 - ease((t - (fim - 0.3)) / 0.3)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    if i == 1: # selo
        a = ease(u / 0.3); dl.rounded_rectangle([W / 2 - 110, 250, W / 2 + 110, 296], 10, fill=AMB + (int(255 * a),)); tw = dl.textlength("NOVO", font=f800(28)); dl.text((W / 2 - tw / 2, 256), "NOVO", font=f800(28), fill=(20, 16, 6, int(255 * a)))
    y = palavras(dl, 330, tit, f800(66), BR, u)
    palavras(dl, y + 14, sub, f600(42), AMB, u - 0.5, 0.06)
    if sai < 1: lay.putalpha(lay.getchannel("A").point(lambda v: int(v * sai)))
    im = Image.alpha_composite(im, lay); d = ImageDraw.Draw(im)
    # faixa rolando (contínua, sem emenda); entra deslizando no começo
    entra = ease(t / 0.8); vel = 150 + 90 * (1 if 4.0 < t < 4.6 else 0)
    off = (t * 150) % LARG; x0 = -off + int((1 - entra) * 900)
    for r in range(3):
        for k, (c, m) in enumerate(FAIXA):
            x = int(x0 + r * LARG + k * PASSO)
            if -CW < x < W: im.paste(c, (x, YF), m)
    # escurece as pontas da faixa (degradê)
    g = Image.new("RGBA", (W, CH), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    for x in range(140):
        a = int(255 * (1 - x / 140)); gd.line([(x, 0), (x, CH)], fill=PRETO + (a,)); gd.line([(W - 1 - x, 0), (W - 1 - x, CH)], fill=PRETO + (a,))
    im.alpha_composite(g, (0, YF)); d = ImageDraw.Draw(im)
    # destaques com ✓ (aparecem a partir dos 4 s e ficam)
    pos = [(70, 1290), (560, 1290), (70, 1400), (560, 1400)]
    for (tc, txt, pri), (x, y) in zip(CHIPS, pos):
        a = ease((t - tc) / 0.35)
        if a <= 0: continue
        yy = y + (1 - a) * 20; fn = f800(34) if pri else f600(34); tw = d.textlength(txt, font=fn)
        if pri: d.rounded_rectangle([x, yy, x + tw + 96, yy + 76], 14, fill=AMB + (int(255 * a),))
        else: d.rounded_rectangle([x, yy, x + 450, yy + 76], 14, fill=CART + (int(255 * a),), outline=(50, 52, 58, int(255 * a)), width=2)
        d.ellipse([x + 20, yy + 22, x + 52, yy + 54], fill=((20, 16, 6) if pri else AMB) + (int(255 * a),))
        d.line([(x + 28, yy + 39), (x + 35, yy + 46), (x + 46, yy + 31)], fill=(AMB if pri else (20, 16, 6)) + (int(255 * a),), width=4)
        d.text((x + 66, yy + 18), txt, font=fn, fill=((20, 16, 6) if pri else BR) + (int(255 * a),))
    # final: marca
    if t > 12.3:
        a = ease((t - 12.3) / 0.5); tw = d.textlength("BRIGHTWAY", font=MI(54)); d.text(((W - tw) / 2, 1600), "BRIGHTWAY", font=MI(54), fill=BR + (int(255 * a),))
    return im.convert("RGB")

# trilha: impacto no começo, batida 124 BPM, whoosh em cada frase nova, acorde no fim (feita aqui, sem terceiros)
def trilha(saida):
    SR = 44100; N = int((DUR + 0.3) * SR); L = np.zeros(N); rng = np.random.default_rng(3)
    def add(t0, s, v):
        i = int(t0 * SR); j = min(N, i + len(s))
        if j > i: L[i:j] += s[:j - i] * v
    tt = lambda d: np.arange(int(d * SR)) / SR
    def kick(): x = tt(0.3); return np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-x * 30)) / SR) * np.exp(-x * 9)
    def hat(): n = rng.uniform(-1, 1, int(0.05 * SR)); n = n - np.convolve(n, np.ones(4) / 4, "same"); return n * np.exp(-tt(0.05) * 70)
    def whoosh(d=0.5): n = rng.uniform(-1, 1, int(d * SR)); n = np.convolve(n, np.ones(40) / 40, "same"); return n * np.sin(np.linspace(0, np.pi, len(n))) ** 2 * 3
    def nota(m): return 440 * 2 ** ((m - 69) / 12)
    def pad(ms, d): x = sum(np.sin(2 * np.pi * nota(m) * tt(d)) + 0.3 * np.sin(4 * np.pi * nota(m) * tt(d)) for m in ms) / len(ms); e = np.minimum(1, np.minimum(tt(d) / 0.2, (d - tt(d)) / 0.2)); return x * e
    def pluck(m): x = tt(0.25); return (np.sin(2 * np.pi * nota(m) * x) + 0.4 * np.sin(4 * np.pi * nota(m) * x)) * np.exp(-x * 14)
    b = 60 / 124; prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; gancho = [76, 72, 74, 79, 76, 74, 72, 74]
    x = tt(1.4); add(0, np.sin(2 * np.pi * np.cumsum(40 + 80 * np.exp(-x * 6)) / SR) * np.exp(-x * 2.5), 0.9)
    t = 0.0; c = 0
    while t < DUR:
        ch = prog[c % 4]; add(t, pad(ch, 4 * b), 0.22)
        for k in range(4):
            tb = t + k * b
            if t >= 4.0 or k % 2 == 0: add(tb, kick(), 0.85)
            add(tb + b / 2, hat(), 0.3)
            if t >= 4.0: add(tb + b / 2, np.sign(np.sin(2 * np.pi * nota(ch[0] - 24) * tt(b / 2))) * np.exp(-tt(b / 2) * 8), 0.18)
        if t >= 4.0:
            for k, m in enumerate(gancho): add(t + k * b / 2, pluck(m), 0.2)
        t += 4 * b; c += 1
    for f in FR[1:]: add(f[0] - 0.3, whoosh(), 0.45)
    add(12.3, pad([57, 64, 69, 73], 3.6), 0.5)
    L = np.tanh(L * 1.3); L = L / np.max(np.abs(L)) * 0.89; fd = int(1.0 * SR); L[-fd:] *= np.linspace(1, 0, fd)
    st = np.stack([L, L], 1); w = wave.open(saida, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes()); w.close()

if __name__ == "__main__":
    os.makedirs("/tmp/reel", exist_ok=True)
    if "q" in sys.argv[1:]:
        for t in [0.4, 1.5, 3.6, 5.2, 7.0, 9.5, 12.0, 15.0]: quadro(t).save("/tmp/reel/c2-q%04.1f.jpg" % t, quality=82)
        sys.exit()
    MUS = "/tmp/reel/trilha-c2.wav"; trilha(MUS); SAI = "/tmp/reel/comercial-bwapps-curto.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", MUS,
                          "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", SAI], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)): p.stdin.write(quadro(i / FPS).tobytes())
    p.stdin.close(); p.wait(); print(SAI)
