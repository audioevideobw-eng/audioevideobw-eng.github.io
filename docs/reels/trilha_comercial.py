# Trilha do comercial, composta aqui (sem música de terceiros), sincronizada com os cortes do comercial.py.
# Receita de anúncio curto: tensão escura no problema → efeitos de "anúncio" → silêncio de 0,15 s (quebra de padrão)
# → IMPACTO + DROP a 124 BPM no "BW APPS" → batida pra cima com melodia-gancho → whoosh + pop em cada app, "ding" no PRONTO → acorde final.
# python3 docs/reels/trilha_comercial.py saida.wav
import sys, numpy as np
sys.path.insert(0, __import__("os").path.dirname(__file__))
from comercial import T_AG, T_SOL, T_HUB, T_APP0, DA, T_FIM, DUR, APPS
SR = 44100; N = int((DUR + 0.5) * SR); L = np.zeros(N); R = np.zeros(N)
t_all = np.arange(N) / SR
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=0.005, r=0.2):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); e *= np.exp(-np.arange(n) / (r * SR)); return e
def add(t0, sig, vol=1.0, pan=0.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i >= N or j <= i: return
    L[i:j] += sig[:j - i] * vol * (1 - pan) ; R[i:j] += sig[:j - i] * vol * (1 + pan)
def seno(f, d): return np.sin(2 * np.pi * f * np.arange(int(d * SR)) / SR)
def serra(f, d): x = (np.arange(int(d * SR)) * f / SR) % 1; return 2 * x - 1
rng = np.random.default_rng(7)
def ruido(d): return rng.uniform(-1, 1, int(d * SR))
def kick(d=0.35):
    n = int(d * SR); tt = np.arange(n) / SR; f = 50 + 120 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
def clap(): return ruido(0.18) * env(int(0.18 * SR), 0.001, 0.05)
def hat(): x = ruido(0.05); x = x - np.convolve(x, np.ones(4) / 4, "same"); return x * env(len(x), 0.001, 0.015)
def impacto():
    n = int(1.6 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(40 + 80 * np.exp(-tt * 6)) / SR) * np.exp(-tt * 2.2) + 0.4 * ruido(1.6) * np.exp(-tt * 8))
def whoosh(d=0.5):
    x = ruido(d); k = np.linspace(2, 40, len(x)).astype(int); y = np.array([x[max(0, i - k[i]):i + 1].mean() for i in range(0, len(x))])
    e = np.sin(np.linspace(0, np.pi, len(y))) ** 2; return y * e * 3
def blip(f): return (np.sign(seno(f, 0.09)) * 0.5 + seno(f * 1.5, 0.09)) * env(int(0.09 * SR), 0.001, 0.03)
def ding(): return (seno(1568, 1.2) + 0.5 * seno(2349, 1.2) + 0.3 * seno(3136, 1.2)) * env(int(1.2 * SR), 0.002, 0.35)
def pluck(m, d=0.22):
    x = serra(nota(m), d) * 0.6 + seno(nota(m + 12), d) * 0.4; return x * env(len(x), 0.002, 0.09)
def pad(ms, d):
    x = sum(serra(nota(m) * (1 + dt), d) for m in ms for dt in (-0.004, 0.004)) / (len(ms) * 2)
    x = np.convolve(x, np.ones(30) / 30, "same"); e = np.ones(len(x)); a = int(0.3 * SR); e[:a] = np.linspace(0, 1, a); e[-a:] = np.linspace(1, 0, a); return x * e

# 1) PROBLEMA (0–4 s): drone grave + batida de coração em cada dor
add(0, pad([33, 40], T_AG + 0.3), 0.55)
for k in range(4):
    add(k * 1.0, kick(0.5), 0.9); add(k * 1.0 + 0.25, kick(0.4), 0.45)
    add(k * 1.0, seno(nota(57 - k), 0.15) * env(int(0.15 * SR), 0.002, 0.06), 0.25)
# 2) AGITAÇÃO (4–6 s): blip de anúncio a cada pop-up + subida (riser) até o silêncio
for k in range(7): add(T_AG + k * 0.2, blip(900 + 140 * k), 0.35, pan=(-0.5 if k % 2 else 0.5))
rd = T_SOL - 0.15 - (T_AG + 1.0); n = int(rd * SR); tt = np.arange(n) / SR
riser = (ruido(rd) * 0.5 + np.sin(2 * np.pi * np.cumsum(200 + 1400 * (tt / rd) ** 2) / SR)) * (tt / rd) ** 2
add(T_AG + 1.0, riser, 0.45)
# 3) VIRADA (6 s): impacto + DROP 124 BPM até o fim
add(T_SOL, impacto(), 1.0)
BPM = 124; b = 60 / BPM
prog = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [36, 43, 48, 52, 55], [43, 50, 55, 59, 62]]   # Lá m · Fá · Dó · Sol
gancho = [76, 74, 72, 74, 76, 79, 76, 72]   # melodia-gancho curta que se repete
t = T_SOL; c = 0
while t < T_FIM + 2.2:
    ch = prog[c % 4]; add(t, pad(ch[1:], 4 * b), 0.28)
    for k in range(4):
        tb = t + k * b; add(tb, kick(), 0.95); add(tb + b / 2, hat(), 0.35, pan=0.3)
        if k % 2: add(tb, clap(), 0.5)
        add(tb + b / 2, serra(nota(ch[0] - 12), b / 2) * env(int(b / 2 * SR), 0.003, 0.12), 0.5)   # baixo no contratempo
    if t >= T_HUB:
        for k, m in enumerate(gancho): add(t + k * b / 2, pluck(m), 0.22, pan=(-0.25 if k % 2 else 0.25))
    t += 4 * b; c += 1
# 4) acentos de cada app: whoosh na entrada, pop na palavra-chave, ding no PRONTO
add(T_HUB - 0.3, whoosh(0.5), 0.5)
for i in range(len(APPS)):
    t0 = T_APP0 + i * DA; add(t0 - 0.25, whoosh(0.45), 0.45); add(t0 + 0.5, blip(660) * 1.0, 0.3); add(t0 + 2.6, ding(), 0.28)
# 5) FINAL: impacto + acorde maior aberto
add(T_FIM, whoosh(0.6), 0.5); add(T_FIM + 0.6, impacto(), 0.8); add(T_FIM + 0.6, pad([57, 64, 69, 73, 76], DUR - T_FIM - 0.4), 0.45)

# mix: corta graves embolados, normaliza ~ -1 dBFS, fade no fim
def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9) * 0.89
st = np.stack([L, R], 1); st = np.tanh(st * 1.4) ; st = norm(st)
f = int(1.2 * SR); st[-f:] *= np.linspace(1, 0, f)[:, None]
import wave
w = wave.open(sys.argv[1], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype("<i2").tobytes()); w.close()
print("trilha", sys.argv[1], round(len(st) / SR, 1), "s")
