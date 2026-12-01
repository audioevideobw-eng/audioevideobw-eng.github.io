# Comercial da Brightway (9:16, ~46 s) — técnica PROBLEMA → AGITAÇÃO → SOLUÇÃO, com as telas reais dos tutoriais.
# python3 docs/reels/comercial.py        → /tmp/reel/comercial-brightway.mp4
# python3 docs/reels/comercial.py q      → só quadros de conferência em /tmp/reel/com-q*.jpg
import math, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI)); T = RAIZ + "/assets/tutoriais/"
W, H, FPS = 1080, 1920, 30
MI = lambda s: ImageFont.truetype(AQUI + "/michroma.woff", s)
f800 = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", s)
f500 = lambda s: ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", s)
MARF = (245, 241, 234); NOITE = (6, 8, 13); GRAF = (17, 20, 27); AMB = (201, 120, 15); AMBL = (255, 181, 71); CIA = (63, 208, 224); VERM = (226, 72, 72)
def ease(x): x = max(0, min(1, x)); return 1 - (1 - x) ** 3
def pop(x): x = max(0, min(1, x)); return 1 + 0.18 * math.sin(x * math.pi) * (1 - x) if x < 1 else 1

# fundos: escuro (problema) e claro com grade (solução)
ESC = Image.new("RGB", (W, H), NOITE); d0 = ImageDraw.Draw(ESC)
for y in range(0, H, 6): d0.line([(0, y), (W, y)], fill=(10, 12, 18))
CLA = Image.new("RGB", (W, H), (238, 238, 241)); d1 = ImageDraw.Draw(CLA)
for x in range(0, W, 54): d1.line([(x, 0), (x, H)], fill=(226, 226, 231), width=2)
for y in range(0, H, 54): d1.line([(0, y), (W, y)], fill=(226, 226, 231), width=2)
vin = Image.new("L", (W, H), 0); ImageDraw.Draw(vin).ellipse([-260, 260, W + 260, H - 260], fill=255); vin = vin.filter(ImageFilter.GaussianBlur(220))
CLA = Image.composite(CLA, Image.new("RGB", (W, H), (206, 205, 212)), vin)

SW, SH = 520, 1020; PY = 640
mask = Image.new("L", (SW, SH), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, SW - 1, SH - 1], 46, fill=255)
mold = Image.new("RGBA", (SW + 34, SH + 34), (0, 0, 0, 0)); ImageDraw.Draw(mold).rounded_rectangle([0, 0, SW + 33, SH + 33], 60, fill=NOITE + (255,), outline=(60, 64, 74, 255), width=3)
_cache = {}
def img(p):
    if p not in _cache: _cache[p] = Image.open(p if p.startswith("/") else T + p + ".webp").convert("RGB")
    return _cache[p]
def tela(nome, z=1.0, foco=0.0):
    s = img(nome); w = int(SW * z); s = s.resize((w, int(s.height * w / s.width)), Image.LANCZOS)
    off = max(0, min(s.height - SH, int(foco * s.height) - SH // 2)) if s.height > SH else 0
    c = Image.new("RGB", (SW, SH), (255, 255, 255)); c.paste(s.crop(((w - SW) // 2, off, (w - SW) // 2 + SW, off + SH)), (0, 0)); return c
def texto_c(d, y, s, fnt, cor, a=255, x=None):
    w = d.textlength(s, font=fnt); d.text(((W - w) / 2 if x is None else x, y), s, font=fnt, fill=cor + (int(a),))
    return w
def caber(d, s, fn_f, maxw, ini):
    t = ini
    while d.textlength(s, font=fn_f(t)) > maxw and t > 30: t -= 4
    return fn_f(t)

# ---------- roteiro ----------
DORES = [("PROPAGANDA", "a cada toque na tela"), ("CARO", "uma assinatura para cada app"), ("CONFUSO", "mil botões, nenhum resultado"), ("10 APPS", "para fazer o trabalho de um")]
# (palavra-chave, dor riscada, benefício, tela do app, foco da tela 0–1, resultado, largura do resultado)
APPS = [
    ("ORÇAMENTO EM PDF", "Word, copia, cola, salva…", "pronto em 2 minutos", "orcamento-3-3", 0.35, AQUI + "/res-orc.png", 560),
    ("EDITOR DE VÍDEO", "assistir 2 horas de takes", "a IA decupa por você", "decupar-1-2", 0.4, T + "decupar-3-1.webp", 600),
    ("FOTO COM IA", "fundo feio, foto perdida", "muda com uma frase", "foto-ia-2-2", 0.4, T + "foto-ia-3-3.webp", 600),
    ("CARROSSEL", "post sem padrão", "slides contínuos prontos", "colagem-carrossel-3-2", 0.3, T + "colagem-carrossel-8-7.webp", 600),
    ("FOTOS EM PDF", "recibo amassado na gaveta", "vira PDF na hora", "fotos-pdf-1-1", 0.3, AQUI + "/res-pdf.png", 560),
    ("CRM DE VENDAS", "cliente esquecido no WhatsApp", "a fila do dia te lembra", "crm-5-1", 0.4, T + "crm-10-4.webp", 600),
    ("PAINEL FINANCEIRO", "não sabe se lucrou", "o lucro numa tela", "painel-2-2", 0.3, T + "painel-5-3.webp", 600),
]
T_DOR, T_AG, T_SOL, T_HUB = 0.0, 4.0, 6.0, 8.0          # dores 0–4 · agitação 4–6 · virada 6–8 · hub 8–12
T_APP0, DA = 12.0, 4.4                                  # cada app 4,4 s
T_FIM = T_APP0 + DA * len(APPS); DUR = T_FIM + 4.8

def fundo_escuro(): return ESC.copy().convert("RGBA")
def fundo_claro(): return CLA.copy().convert("RGBA")

def cena_dor(t):
    im = fundo_escuro(); d = ImageDraw.Draw(im)
    i = min(3, int(t / 1.0)); u = t - i * 1.0
    # contador de dores no topo
    texto_c(d, 170, "O APP QUE VOCÊ USA HOJE:", f800(40), (140, 146, 160))
    for k in range(i + 1):  # dores anteriores ficam apagadas e empilhadas
        a = 255 if k == i else 70; s = pop(u / 0.35) if k == i else 1
        fn = MI(int(96 * s)); y = 420 + k * 260
        texto_c(d, y, DORES[k][0], fn, (255, 255, 255) if k == i else (120, 124, 136), a)
        texto_c(d, y + 120, DORES[k][1], f500(40), (170, 176, 190), a * (ease(u / 0.3) if k == i else 1))
    # piscada vermelha no corte
    if u < 0.08: im = Image.alpha_composite(im, Image.new("RGBA", (W, H), VERM + (60,)))
    return im

def cena_agita(t):
    u = t - T_AG; im = fundo_escuro(); d = ImageDraw.Draw(im)
    # anúncios genéricos (sem marca) pulando na tela, um por cima do outro
    for k in range(7):
        a0 = k * 0.2
        if u < a0: break
        e = pop((u - a0) / 0.3); x = 90 + (k * 173) % 560; y = 260 + (k * 211) % 760; w, h = int(420 * e), int(300 * e)
        d.rounded_rectangle([x, y, x + w, y + h], 22, fill=(30, 33, 42, 255), outline=(80, 84, 98, 255), width=3)
        d.rounded_rectangle([x + 22, y + 22, x + 150, y + 62], 10, fill=(255, 196, 40, 255)); d.text((x + 34, y + 26), "ANÚNCIO", font=f800(26), fill=(20, 20, 20, 255))
        d.rectangle([x + 22, y + 90, x + w - 22, y + 120], fill=(60, 64, 76, 255)); d.rectangle([x + 22, y + 140, x + w - 120, y + 166], fill=(60, 64, 76, 255))
        d.ellipse([x + w - 64, y + 14, x + w - 18, y + 60], fill=(70, 74, 88, 255)); d.text((x + w - 51, y + 18), "×", font=f800(34), fill=(220, 220, 230, 255))
    e = ease((u - 1.0) / 0.35)
    if u > 1.0:
        d.rectangle([0, 1180, W, 1660], fill=NOITE + (int(235 * e),))
        texto_c(d, 1230, "CANSADO", MI(96), (255, 255, 255), 255 * e)
        texto_c(d, 1370, "DISSO?", MI(96), AMBL, 255 * ease((u - 1.3) / 0.35))
    return im

def cena_virada(t):
    u = t - T_SOL
    if u < 0.25:  # clarão
        k = ease(u / 0.25); im = Image.blend(fundo_escuro().convert("RGB"), Image.new("RGB", (W, H), (255, 255, 255)), k).convert("RGBA"); return im
    im = fundo_claro(); d = ImageDraw.Draw(im); e = ease((u - 0.25) / 0.5)
    texto_c(d, 520, "CONHEÇA OS", f800(70), GRAF, 255 * e)
    texto_c(d, 620, "BW APPS", MI(110), NOITE, 255 * ease((u - 0.5) / 0.4))
    s = pop((u - 0.9) / 0.4) if u > 0.9 else 0
    if s: texto_c(d, 900, "SEM PROPAGANDA", f800(int(78 * s)), AMB, 255 * ease((u - 0.9) / 0.3))
    if u > 1.3: texto_c(d, 1010, "várias opções · muita qualidade · objetividade", f500(46), GRAF, 255 * ease((u - 1.3) / 0.4))
    return im

def telefone(im, t_loc, nome, foco, toque=None, dx=0, zoom=1.0):
    PX = (W - SW) // 2 + dx
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([PX - 10, PY + 30, PX + SW + 44, PY + SH + 66], 66, fill=(60, 40, 10, 110))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(38)))
    im.paste(mold, (PX - 17, PY - 17), mold)
    im.paste(tela(nome, zoom * (1 + 0.03 * min(1, t_loc / 3)), foco), (PX, PY), mask)
    if toque is not None and 0 < t_loc - toque < 1.0:
        k = t_loc - toque; d = ImageDraw.Draw(im); cx, cy = PX + SW // 2, PY + int(SH * 0.55); R = 26 + 70 * k
        d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=CIA + (int(255 * (1 - k)),), width=8)
    return im

def cena_hub(t):
    u = t - T_HUB; im = fundo_claro(); d = ImageDraw.Draw(im)
    nome = "central-2-1" if u < 2.0 else "central-4-0"
    texto_c(d, 210, "BW HUB PRO", MI(84), NOITE, 255 * ease(u / 0.4))
    texto_c(d, 330, "23 APPS · 1 CONTA", f800(62), AMB, 255 * ease((u - 0.3) / 0.4))
    texto_c(d, 430, "sem propaganda · direto ao ponto", f500(42), GRAF, 255 * ease((u - 0.6) / 0.4))
    im = telefone(im, u, nome, 0.25, toque=1.4)
    return im

def cena_app(t, i):
    u = t - (T_APP0 + i * DA); kw, dor, ben, nome, foco, res, larg = APPS[i]
    im = fundo_claro(); d = ImageDraw.Draw(im)
    # selo do número
    d.rounded_rectangle([W / 2 - 70, 96, W / 2 + 70, 146], 25, fill=NOITE + (255,)); texto_c(d, 102, "%d / %d" % (i + 1, len(APPS)), f800(34), AMBL)
    # 1) dor riscada (0–1,1 s)
    fd = f500(46); w = d.textlength(dor, font=fd); ad = 255 * ease(u / 0.2) * (1 - ease((u - 1.6) / 0.4))
    d.text(((W - w) / 2, 190), dor, font=fd, fill=(110, 114, 126, int(ad)))
    if u > 0.45:
        k = ease((u - 0.45) / 0.35); d.line([(W - w) / 2 - 10, 222, (W - w) / 2 - 10 + (w + 20) * k, 222], fill=VERM + (int(ad),), width=7)
    # 2) palavra-chave com pulo
    s = pop((u - 0.5) / 0.4) if u > 0.5 else 0
    if s:
        fn = caber(d, kw, MI, W - 120, int(82 * s)); texto_c(d, 280, kw, fn, NOITE, 255 * ease((u - 0.5) / 0.25))
        texto_c(d, 410, ben, f800(50), AMB, 255 * ease((u - 0.9) / 0.35))
    # 3) telefone com a tela real (entra, toque) → 4) resultado por cima
    entra = ease(u / 0.45); im = telefone(im, u, nome, foco, toque=1.2, dx=int((1 - entra) * 700))
    if u > 2.0:
        e = ease((u - 2.0) / 0.5); R = img(res); lw = int(larg * (0.85 + 0.15 * e)); r = R.resize((lw, int(R.height * lw / R.width)), Image.LANCZOS)
        mh = 1060
        if r.height > mh: r = r.crop((0, 0, r.width, mh))
        rm = Image.new("L", r.size, 0); ImageDraw.Draw(rm).rounded_rectangle([0, 0, r.width - 1, r.height - 1], 24, fill=int(255 * e))
        x = (W - r.width) // 2 + 60; y = PY + 60 + int((1 - e) * 140)
        sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([x, y + 26, x + r.width, y + r.height + 40], 30, fill=(40, 30, 10, int(140 * e)))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(26))); im.paste(r, (x, y), rm)
        if u > 2.6:  # selo PRONTO
            ee = pop((u - 2.6) / 0.35); dd = ImageDraw.Draw(im); fn = f800(int(44 * ee)); txt = "✓ PRONTO"; txt = "PRONTO"
            w2 = dd.textlength(txt, font=fn); bx = x + r.width - w2 - 40; by = y - 36
            dd.rounded_rectangle([bx - 26, by, bx + w2 + 26, by + 72 * ee], 36, fill=(47, 160, 96, 255)); dd.text((bx, by + 10), txt, font=fn, fill=(255, 255, 255, 255))
    # barra de progresso dos apps
    p = (i + min(1, u / DA)) / len(APPS); d = ImageDraw.Draw(im)
    d.rounded_rectangle([140, 1820, 940, 1828], 4, fill=(6, 8, 13, 40)); d.rounded_rectangle([140, 1820, 140 + 800 * p, 1828], 4, fill=AMB + (255,))
    return im

def cena_fim(t):
    u = t - T_FIM; im = fundo_claro(); d = ImageDraw.Draw(im)
    # mosaico dos resultados ao fundo
    if u < 4.8:
        for k, a in enumerate(APPS):
            R = img(a[5]); ww = 300; r = R.resize((ww, int(R.height * ww / R.width)), Image.LANCZOS).crop((0, 0, ww, 380))
            col, lin = k % 4, k // 4; x = 30 + col * 262; y = 1180 + lin * 300 + int(30 * math.sin(u * 2 + k))
            m = Image.new("L", r.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, ww - 1, 379], 22, fill=int(120 * ease(u / 0.6)))
            im.paste(r.rotate(-6 + k * 2, expand=False, fillcolor=(238, 238, 241)), (x, y), m)
    d = ImageDraw.Draw(im); e = ease(u / 0.4)
    texto_c(d, 210, "SEM PROPAGANDA.", f800(70), GRAF, 255 * e)
    texto_c(d, 300, "COM QUALIDADE.", f800(70), GRAF, 255 * ease((u - 0.2) / 0.4))
    texto_c(d, 390, "DIRETO AO PONTO.", f800(70), AMB, 255 * ease((u - 0.4) / 0.4))
    s = pop((u - 0.6) / 0.45) if u > 0.6 else 0
    if s: texto_c(d, 520, "BW APPS", MI(int(116 * s)), NOITE, 255 * ease((u - 0.6) / 0.3))
    texto_c(d, 690, "BRIGHTWAY · SEU SOFTWARE INTELIGENTE", f800(44), AMB, 255 * ease((u - 1.0) / 0.4))
    if u > 1.5:
        ee = ease((u - 1.5) / 0.4); txt = "LINK NA BIO"; fn = f800(56); w = d.textlength(txt, font=fn); bx = (W - w) / 2 - 44
        d.rounded_rectangle([bx, 860, bx + w + 88, 970], 55, fill=NOITE + (int(255 * ee),)); d.text((bx + 44, 880), txt, font=fn, fill=AMBL + (int(255 * ee),))
        texto_c(d, 1010, "PC · Android · iPhone · navegador", f500(40), GRAF, 255 * ee)
    return im

def quadro(t):
    if t < T_AG: im = cena_dor(t)
    elif t < T_SOL: im = cena_agita(t)
    elif t < T_HUB: im = cena_virada(t)
    elif t < T_APP0: im = cena_hub(t)
    elif t < T_FIM: im = cena_app(t, int((t - T_APP0) / DA))
    else: im = cena_fim(t)
    return im.convert("RGB")

if __name__ == "__main__":
    os.makedirs("/tmp/reel", exist_ok=True)
    if "q" in sys.argv[1:]:
        ts = [0.5, 1.5, 3.5, 5.5, 7.6, 10.5] + [T_APP0 + i * DA + 3.6 for i in range(len(APPS))] + [T_APP0 + 0.9, T_FIM + 3.0]
        for t in ts: quadro(t).save("/tmp/reel/com-q%05.1f.jpg" % t, quality=82)
        print("quadros:", len(ts)); sys.exit()
    MUS = "/tmp/reel/trilha-com.wav"
    if not os.path.exists(MUS): subprocess.run(["python3", AQUI + "/trilha_comercial.py", MUS], check=True)
    SAI = "/tmp/reel/comercial-brightway.mp4"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", MUS,
                          "-af", "afade=t=out:st=%.1f:d=1.5" % (DUR - 1.5), "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
                          "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", SAI], stdin=subprocess.PIPE)
    for i in range(int(DUR * FPS)): p.stdin.write(quadro(i / FPS).tobytes())
    p.stdin.close(); p.wait(); print(SAI, DUR)
