# RECICLAGEM (regra do dono, 30/11/2026): locução e criações já feitas viram um BANCO de falas reaproveitáveis.
# Cada fala é um trecho de voz cortado nas pausas (docs/reels/banco/<id>.ogg) com o texto, a cena e as palavras-chave.
# Um vídeo novo = um ROTEIRO de ids; só a fala que NÃO existe no banco é gerada (e entra no banco).
#   python3 docs/reels/reciclagem.py cortar <fonte.wav> <prefixo> <arquivo-de-cortes>   → corta e grava no banco (ids prefixo1, prefixo2…)
#   python3 docs/reels/reciclagem.py lista                                              → mostra o banco (id, duração, texto)
#   python3 docs/reels/vitrine.py gestao60 | criacao60 | documentos60                   → monta a voz pelo roteiro e renderiza
import json, os, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); BANCO = AQUI + "/banco"; IDX = BANCO + "/falas.json"
def carregar(): return json.load(open(IDX)) if os.path.exists(IDX) else {}
def gravar(b): os.makedirs(BANCO, exist_ok=True); json.dump(b, open(IDX, "w"), ensure_ascii=False, indent=1)
def dur(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)

def cortar(fonte, prefixo, cortes, frases):
    """frases = [(texto, cena, chaves)]; cortes = [(fim_da_fala, começo_da_próxima)] (um a menos que as frases)."""
    os.makedirs(BANCO, exist_ok=True); b = carregar(); D = dur(fonte); ini = [0.0] + [c[1] for c in cortes]; fim = [c[0] for c in cortes] + [D]
    for i, (txt, cena, ch) in enumerate(frases):
        fid = "%s%d" % (prefixo, i + 1); a = max(0, ini[i] - 0.04); z = min(D, fim[i] + 0.06)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "%.3f" % a, "-to", "%.3f" % z, "-i", fonte, "-ac", "1", "-ar", "48000",
                        "-c:a", "libopus", "-b:a", "40k", BANCO + "/" + fid + ".ogg"], check=True)
        b[fid] = {"texto": txt, "cena": cena, "chaves": ch, "dur": round(z - a, 3)}
    gravar(b); return b

def montar(roteiro, saida, alvo=60.0, cauda=1.6):
    """junta as falas do roteiro com respiros iguais para fechar ~alvo segundos; grava saida/voz.wav e voz.wav.cortes.
    devolve FRASES no formato do vitrine.py."""
    b = carregar(); troca = {}
    roteiro = [(troca.__setitem__(i, r[1]) or r[0]) if isinstance(r, (list, tuple)) else r for i, r in enumerate(roteiro)]
    falta = [r for r in roteiro if r not in b]
    if falta: raise SystemExit("faltam no banco: " + ", ".join(falta))
    soma = sum(b[r]["dur"] for r in roteiro)
    # respiro depois de cada fala: as que mostram uma FERRAMENTA ficam mais tempo na tela (regra do dono: mostrar mais antes de passar)
    cen = [troca.get(i, b[r]["cena"]) for i, r in enumerate(roteiro)]
    peso = [2.2 if (isinstance(c, list) and c and c[0] in ("telas",)) or c == "monitor" else 0.7 for c in cen[:-1]]
    unid = max(0.15, (alvo - cauda - soma) / max(0.1, sum(peso)))
    gaps = [min(3.2, max(0.25, unid * w)) for w in peso]
    os.makedirs(saida, exist_ok=True); lst = saida + "/lista.txt"
    for i, g in enumerate(gaps):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "%.3f" % g, saida + "/sil%02d.wav" % i], check=True)
    with open(lst, "w") as f:
        for i, r in enumerate(roteiro):
            w = saida + "/%02d.wav" % i
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", BANCO + "/" + r + ".ogg", "-ar", "44100", "-ac", "1", w], check=True)
            f.write("file '%s'\n" % w)
            if i < len(roteiro) - 1: f.write("file '%s'\n" % (saida + "/sil%02d.wav" % i))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", saida + "/voz.wav"], check=True)
    t = 0.0; cortes = []
    for i, r in enumerate(roteiro):
        d = dur(saida + "/%02d.wav" % i); t += d
        if i < len(roteiro) - 1: cortes.append("%.3f %.3f" % (t, t + gaps[i])); t += gaps[i]
    open(saida + "/voz.wav.cortes", "w").write("\n".join(cortes) + "\n")
    tup = lambda c: tuple(c) if isinstance(c, list) else c
    return [(b[r]["texto"], tup(cen[i]), b[r]["chaves"]) for i, r in enumerate(roteiro)]

# roteiros de 60 s (ids do banco). g = gestão, c = criação, d = documentos, a = geral (BW APPS), e* = falas extras.
HUB = ["telas", ["central-1-1", "central-2-1", "central-3-1", "central-5-1"], "central", 1]
ROTEIROS = {
 "gestao60": ["g1", "g2", "a3", "g5", ["g6", ["telas", ["lancamento-2-3", "lancamento-3-1", "indicadores-2-1", "indicadores-5-1", "indicadores-8-1", "indicadores-9-3"], "lancamento", 1]], "a9", "g7", "a8", "eg1", "eg2", "a10b", "a11", "g8", "a12"],
 # 01/12 (dono): nada de "inteligente" repetido — c7/d7 ("ecossistema inteligente") saem; entram a2 (conta só) e a10 (ecossistema + assistente)
 "criacao60": ["c1", ["a2", HUB], "c2", "c3", "c4", "c5", "c6", "ec1", "ec2", "ec3", "ec4", "ec5", ["a10b", ["trio", ["exportar-redes-2-4", "foto-ia-3-3", "colagem-carrossel-5-2", "motion-3-2", "flyer-7-2", "album3d-3-2"]]], "a12"],
 "documentos60": ["d1", ["a2", HUB], "d2", "d3", "d4", "d5", "d6", "ed1", "ed2", "ed3", "ed4", ["a10b", ["trio", ["fotos-pdf-5-7", "orcamento-7-3", "ler-conta-2-2", "marca-pdf-3-3", "presskit-5-4", "juntar-pdf-1-3"]]], "a12"],
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["lista"]:
        for k, v in carregar().items(): print("%-5s %5.2fs  %s" % (k, v["dur"], v["texto"]))
