# Gera um Reel de propaganda por app a partir das telas dos tutoriais (assets/tutoriais) — só o visual.
# python3 docs/reels/gerar.py [app ...]   → /tmp/reel/reel-<app>.mp4   (· "q" no fim = só quadros de conferência)
import json, os, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(AQUI)); T = RAIZ + "/assets/tutoriais/"
s = open(T + "quadros.js").read(); Q = json.loads(s[s.index("=") + 1:].strip().rstrip(";"))
def tela(tid, p):
    fs = Q[tid][str(p)]; tq = [f for f in fs if f.get("acao") == "toque" and f.get("r")]
    f = tq[-1] if tq else [f for f in fs if f.get("acao") == "fim"][-1]
    return f["img"][:-5], (f.get("r") if tq else None)
def fim(tid, p): return T + [f for f in Q[tid][str(p)] if f.get("acao") == "fim"][-1]["img"]
APPS = json.load(open(AQUI + "/apps.json"))
def montar(app):
    a = APPS[app]
    if a.get("cfg"): return AQUI + "/" + a["cfg"]
    passos = []
    for tid, p, txt in a["passos"]:
        img, r = tela(tid, p); passos.append([img, txt, r])
    n = len(passos); f = round(3 + n * (3.4 if n <= 4 else 3.0), 1)
    cfg = {"fim": f, "saida": "/tmp/reel/reel-%s.mp4" % app, "resultado": fim(*a["resultado"]) if isinstance(a["resultado"], list) else AQUI + "/" + a["resultado"],
           "larg": a.get("larg", 470), "passos": passos, "gancho": a["gancho"], "final": a["final"], "trilha": a.get("trilha", "corporativa")}
    if a.get("antes"): cfg["antes"] = RAIZ + "/" + a["antes"]
    caminho = "/tmp/reel/cfg-%s.json" % app; os.makedirs("/tmp/reel", exist_ok=True); json.dump(cfg, open(caminho, "w"), ensure_ascii=False); return caminho
if __name__ == "__main__":
    args = [x for x in sys.argv[1:] if x != "q"]; so_q = "q" in sys.argv[1:]
    for app in (args or list(APPS)):
        c = montar(app); print(">", app)
        subprocess.run(["python3", AQUI + "/reel.py", c] + (["q"] if so_q else []), check=True)
