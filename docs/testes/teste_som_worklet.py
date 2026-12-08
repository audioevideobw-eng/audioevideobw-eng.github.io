#!/usr/bin/env python3
"""SIBILÂNCIA DINÂMICA e REDUZIR ECO DA SALA (08/12): a conta do AudioWorklet (assets/bw-som-worklet.js) medida no Node com sinais feitos na hora."""
import json, os, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
r = json.loads(subprocess.run(["node", "docs/testes/som_worklet.js", "assets/bw-som-worklet.js"], capture_output=True, text=True).stdout)
falhas = []
def ok(c, m):
    print(("  ✓ " if c else "  ✗ ") + m)
    if not c: falhas.append(m)
ok(r["neutro"] == 0, "tudo desligado = som idêntico, sem atraso")
ok(r["sibSss"] < -5 and abs(r["sibVoz"]) < 0.5, f'sibilância: o "sss" cai {r["sibSss"]:.1f} dB e a voz não muda ({r["sibVoz"]:.2f} dB)')
ok(abs(r["sibForaAgudo"]) < 0.5, "sibilância: agudo baixo fora do sss não é mexido (é dinâmica, não corte fixo)")
ok(r["ecoRabo"] < -8 and abs(r["ecoPalavra"]) < 0.5, f'eco: o rabo depois da palavra cai {r["ecoRabo"]:.1f} dB e a palavra não muda')
print("\n" + ("✅ 0 falhas" if not falhas else f"❌ {len(falhas)} falha(s)"))
