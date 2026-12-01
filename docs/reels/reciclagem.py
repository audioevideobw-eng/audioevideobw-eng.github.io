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
    b = carregar(); falta = [r for r in roteiro if r not in b]
    if falta: raise SystemExit("faltam no banco: " + ", ".join(falta))
    soma = sum(b[r]["dur"] for r in roteiro); gap = max(0.3, min(1.3, (alvo - cauda - soma) / max(1, len(roteiro) - 1)))
    os.makedirs(saida, exist_ok=True); lst = saida + "/lista.txt"; sil = saida + "/sil.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "%.3f" % gap, sil], check=True)
    with open(lst, "w") as f:
        for i, r in enumerate(roteiro):
            w = saida + "/%02d.wav" % i
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", BANCO + "/" + r + ".ogg", "-ar", "44100", "-ac", "1", w], check=True)
            f.write("file '%s'\n" % w)
            if i < len(roteiro) - 1: f.write("file '%s'\n" % sil)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", saida + "/voz.wav"], check=True)
    t = 0.0; cortes = []
    for i, r in enumerate(roteiro):
        d = dur(saida + "/%02d.wav" % i); t += d
        if i < len(roteiro) - 1: cortes.append("%.3f %.3f" % (t, t + gap)); t += gap
    open(saida + "/voz.wav.cortes", "w").write("\n".join(cortes) + "\n")
    tup = lambda c: tuple(c) if isinstance(c, list) else c
    return [(b[r]["texto"], tup(b[r]["cena"]), b[r]["chaves"]) for r in roteiro]

# roteiros de 60 s (ids do banco). g = gestão, c = criação, d = documentos, a = geral (BW APPS), e* = falas extras.
ROTEIROS = {
 "gestao60": ["g1", "g2", "a3", "g5", "g6", "a9", "g7", "a8", "eg1", "eg2", "a10", "a11", "g8", "a12"],
 "criacao60": ["c1", "c2", "c3", "c4", "c5", "c6", "ec1", "ec2", "ec3", "ec4", "ec5", "c7", "a12"],
 "documentos60": ["d1", "d2", "d3", "d4", "d5", "d6", "ed1", "ed2", "ed3", "ed4", "d7", "a12"],
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["lista"]:
        for k, v in carregar().items(): print("%-5s %5.2fs  %s" % (k, v["dur"], v["texto"]))
