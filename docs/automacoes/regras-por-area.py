#!/usr/bin/env python3
"""Refaz docs/regras/<area>.md a partir do arquivo mestre docs/regras/PENTE-FINO.md.

Cada área (docs/regras/areas.json) junta: para que serve, arquivos principais, as regras do PENTE FINO que
citam as palavras da área, as pendências abertas dela e as últimas entradas do diário. Rodar depois de
acrescentar uma regra nova no mestre:  python3 docs/automacoes/regras-por-area.py
"""
import glob, json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REG = os.path.join(RAIZ, 'docs', 'regras')


def blocos(txt, inicio):
    out, cur = [], None
    for ln in txt.split('\n'):
        if re.match(inicio, ln):
            if cur: out.append(cur)
            cur = ln
        elif cur is not None and ln.startswith(' ') and ln.strip():
            cur += '\n' + ln
        else:
            if cur: out.append(cur); cur = None
    if cur: out.append(cur)
    return out


def ler(p):
    return open(p, encoding='utf-8').read()


def main():
    pente = blocos(ler(os.path.join(REG, 'PENTE-FINO.md')), r'^\d+b?\. ')
    pend = blocos(ler(os.path.join(RAIZ, 'docs', 'PENDENCIAS.md')), r'^- \[')
    diario = []
    for p in sorted(glob.glob(os.path.join(RAIZ, 'docs', 'diario', '20*.md'))):
        diario += blocos(ler(p), r'^- \d\d/\d\d/20\d\d')
    areas = json.load(open(os.path.join(REG, 'areas.json'), encoding='utf-8'))
    linhas = []
    usados = set()
    for a in areas:
        rx = re.compile(a['rx'])
        pf = [b for b in pente if rx.search(b)]
        usados.update(pf)
        pe = [b for b in pend if rx.search(b)]
        di = [b for b in diario if rx.search(b[:700])][-8:]
        s = f"# {a['titulo']}\n\n_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._\n\n"
        s += a['intro'] + "\n\n"
        if a.get('arquivos'):
            s += "**Arquivos principais:** " + a['arquivos'] + "\n\n"
        s += f"## Regras e erros já vividos nesta área ({len(pf)})\n\n" + '\n'.join(pf) + "\n\n"
        if pe:
            s += f"## Pendências abertas ({len(pe)})\n\n" + '\n'.join(pe) + "\n\n"
        if di:
            s += "## Últimas mudanças nesta área (histórico completo em docs/diario/)\n\n" + '\n'.join(di) + "\n"
        open(os.path.join(REG, a['arq'] + '.md'), 'w', encoding='utf-8').write(s)
        linhas.append((a['arq'], a['titulo'], len(pf), len(s) // 1024))
    sem = [b.split('\n')[0][:90] for b in pente if b not in usados]
    with open(os.path.join(REG, 'INDICE.md'), 'w', encoding='utf-8') as f:
        f.write("# Regras por área\n\nAntes de mexer numa área, leia o arquivo dela (só ele). Gerado por docs/automacoes/regras-por-area.py.\n\n| Arquivo | Área | Regras | Tamanho |\n|---|---|---|---|\n")
        for l in linhas:
            f.write(f"| docs/regras/{l[0]}.md | {l[1]} | {l[2]} | {l[3]} KB |\n")
        if sem:
            f.write("\n## Regras sem área (acrescentar palavra em areas.json)\n\n" + '\n'.join('- ' + x for x in sem) + '\n')
    print(f"{len(areas)} áreas, {len(pente)} regras, {len(sem)} sem área")
    return 0


if __name__ == '__main__':
    sys.exit(main())
