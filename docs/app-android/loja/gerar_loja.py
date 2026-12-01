"""Gera as imagens da ficha do Google Play (BW Hub Pro) a partir das telas REAIS dos tutoriais.

Saída em docs/app-android/loja/saida/:
  icone-512.png            ícone 512×512 (PNG 32 bits)
  destaque-1024x500.png    imagem de destaque
  tela-01..08.png          capturas de celular 1080×1920 com legenda
Rodar: python3 docs/app-android/loja/gerar_loja.py
"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SAI = os.path.join(os.path.dirname(__file__), "saida")
os.makedirs(SAI, exist_ok=True)
F = "/usr/share/fonts/opentype/inter/"
NAVY1, NAVY2, AMBAR, CLARO = (11, 18, 34), (20, 37, 68), (232, 181, 74), (236, 241, 250)


def fonte(peso, tam):
    return ImageFont.truetype(F + "Inter-" + peso + ".otf", tam)


def fundo(w, h):
    im = Image.new("RGB", (w, h), NAVY1)
    d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / h
        d.line([(0, y), (w, y)], fill=tuple(int(NAVY1[i] + (NAVY2[i] - NAVY1[i]) * t) for i in range(3)))
    # luz âmbar suave atrás do celular
    luz = Image.new("L", (w, h), 0)
    ImageDraw.Draw(luz).ellipse([w * 0.1, h * 0.35, w * 0.9, h * 1.05], fill=90)
    luz = luz.filter(ImageFilter.GaussianBlur(160))
    cor = Image.new("RGB", (w, h), AMBAR)
    return Image.composite(cor, im, luz.point(lambda v: int(v * 0.35)))


def texto_centro(d, y, txt, f, cor, w, esp=12):
    linhas = txt.split("\n")
    for ln in linhas:
        lw = d.textlength(ln, font=f)
        d.text(((w - lw) / 2, y), ln, font=f, fill=cor)
        y += f.size + esp
    return y


def celular(tela, alt):
    """Moldura de celular simples (desenho próprio) com a tela real dentro."""
    tw = int(alt * tela.width / tela.height)
    tela = tela.resize((tw, alt), Image.LANCZOS)
    b = 22
    W, H = tw + 2 * b, alt + 2 * b
    m = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, W - 1, H - 1], radius=70, fill=(18, 20, 26, 255), outline=(70, 76, 90, 255), width=3)
    mask = Image.new("L", (tw, alt), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, tw - 1, alt - 1], radius=50, fill=255)
    m.paste(tela, (b, b), mask)
    # ilha da câmera
    d.rounded_rectangle([W / 2 - 70, b + 14, W / 2 + 70, b + 46], radius=16, fill=(8, 8, 10, 255))
    return m


TELAS = [
    ("tela-inicial-0-0", "Seu negócio inteiro\nnum app só", "Gestão, criação e documentos com um assistente"),
    ("central-2-1", "Todos os apps\nnum só lugar", "Instale só o que usa, sem propaganda"),
    ("painel-2-0", "Seus números\nsempre claros", "Painel financeiro da empresa e da casa"),
    ("crm-9-0", "Clientes e vendas\norganizados", "Funil, retorno e mensagens prontas"),
    ("colagem-carrossel-5-3", "Carrossel e colagens\nprontos para postar", "Modelos prontos, fotos e trilhas da casa"),
    ("decupar-1-3", "Vídeo com\nIA de verdade", "Decupagem automática dos seus takes"),
    ("foto-ia-2-2", "Fotos melhores\nem um toque", "Editor de fotos com IA no celular"),
    ("fotos-pdf-4-2", "Foto vira PDF\nna hora", "Recibos e documentos em página A4"),
]


def capturas():
    W, H = 1080, 1920
    for i, (q, tit, sub) in enumerate(TELAS, 1):
        im = fundo(W, H)
        d = ImageDraw.Draw(im)
        y = texto_centro(d, 110, tit, fonte("ExtraBold", 74), CLARO, W, 8)
        tam = 36
        while d.textlength(sub, font=fonte("Medium", tam)) > W - 80:
            tam -= 2
        texto_centro(d, y + 18, sub, fonte("Medium", tam), AMBAR, W)
        tela = Image.open(os.path.join(RAIZ, "assets/tutoriais", q + ".webp")).convert("RGB")
        cel = celular(tela, 1330)
        sombra = Image.new("L", (W, H), 0)
        x0, y0 = (W - cel.width) // 2, H - cel.height - 60
        ImageDraw.Draw(sombra).rounded_rectangle([x0 + 10, y0 + 30, x0 + cel.width - 10, y0 + cel.height + 20], radius=70, fill=160)
        sombra = sombra.filter(ImageFilter.GaussianBlur(40))
        im = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), im, sombra)
        im.paste(cel, (x0, y0), cel)
        im.save(os.path.join(SAI, "tela-%02d.png" % i), optimize=True)


def icone():
    ic = Image.open(os.path.join(RAIZ, "icons/app-512.png")).convert("RGBA")
    ic.save(os.path.join(SAI, "icone-512.png"))


def destaque():
    W, H = 1024, 500
    im = fundo(W, H)
    robo = Image.open(os.path.join(RAIZ, "icons/robo-bw.webp")).convert("RGBA")
    robo.thumbnail((440, 440), Image.LANCZOS)
    im.paste(robo, (W - robo.width - 40, (H - robo.height) // 2 + 10), robo)
    d = ImageDraw.Draw(im)
    d.text((64, 120), "BW HUB PRO", font=fonte("Black", 78), fill=CLARO)
    d.text((66, 220), "Gestão, criação e documentos", font=fonte("SemiBold", 34), fill=AMBAR)
    d.text((66, 266), "num app só, sem propaganda.", font=fonte("SemiBold", 34), fill=AMBAR)
    d.text((66, 340), "Brightway · seu software inteligente", font=fonte("Medium", 24), fill=(170, 182, 205))
    im.save(os.path.join(SAI, "destaque-1024x500.png"), optimize=True)


if __name__ == "__main__":
    icone()
    destaque()
    capturas()
    print("ok:", sorted(os.listdir(SAI)))
