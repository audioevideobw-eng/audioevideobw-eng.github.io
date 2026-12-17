#!/usr/bin/env python3
"""FECHAMENTO de uma entrega num comando só.

    python3 docs/automacoes/fechar.py --diario "o que mudou (1-2 linhas)" [--testes teste_video.py teste_layout.py]

Faz, nesta ordem:
  1. acha os arquivos de assets/ (.js/.css) mudados no git e sobe o ?v= deles em TODAS as páginas *.html
     (número → +1; data tipo 20261216 → 20261216b, c…). Avisa se o arquivo também está em gerar-ambientes.py.
  2. se mudou algo do site (html/js/css), sobe o CACHE do sw.js (bw-mesa-vN → N+1).
  3. roda o vigia (docs/vigia/vigia.py) — para no primeiro erro.
  4. roda os testes pedidos em docs/testes/ (um por vez).
  5. com --diario: acrescenta a linha em docs/diario/AAAA-MM.md e refaz as "10 últimas" do AGENTS.md.
Opções: --sem-versao (pula 1 e 2, quando já subiu à mão) · --so-diario.
Não faz commit: confira o `git diff` e faça o commit/push com as linhas Co-Authored-By e Claude-Session.
"""
import argparse, datetime, glob, os, re, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.chdir(RAIZ)


def git_mudados():
    out = subprocess.run(['git', 'status', '--porcelain'], capture_output=True, text=True).stdout
    arqs = []
    for ln in out.splitlines():
        p = ln[3:].strip().strip('"')
        if ' -> ' in p:
            p = p.split(' -> ')[1]
        arqs.append(p)
    return arqs


def proxima(v):
    if re.fullmatch(r'\d{8}[a-z]?', v):
        base, letra = v[:8], v[8:]
        return base + (chr(ord(letra) + 1) if letra else 'b')
    if v.isdigit():
        return str(int(v) + 1)
    return v + 'b'


def subir_versoes(assets):
    paginas = glob.glob('*.html')
    gerado = open('docs/automacoes/gerar-ambientes.py', encoding='utf-8').read()
    for a in assets:
        nome = re.escape(a)
        rx = re.compile(r'(' + nome + r')\?v=([0-9a-z]+)')
        novas, n = {}, 0
        for p in paginas:
            t = open(p, encoding='utf-8').read()
            if a not in t:
                continue

            def troca(m):
                novas[m.group(2)] = proxima(m.group(2))
                return m.group(1) + '?v=' + novas[m.group(2)]
            t2 = rx.sub(troca, t)
            if t2 != t:
                open(p, 'w', encoding='utf-8').write(t2); n += 1
            elif a + '"' in t or a + "'" in t:
                print(f"  ⚠ {p} carrega {a} SEM ?v=")
        if n:
            print(f"  {a}: ?v= {', '.join(f'{k}→{v}' for k, v in novas.items())} em {n} página(s)")
        if os.path.basename(a) in gerado:
            print(f"  ⚠ {a} também está em docs/automacoes/gerar-ambientes.py — acerte a versão lá e rode o gerador")


def subir_cache():
    t = open('sw.js', encoding='utf-8').read()
    m = re.search(r'(CACHE\s*=\s*["\']bw-mesa-v)(\d+)', t)
    if not m:
        print('  ⚠ CACHE do sw.js não encontrado'); return
    novo = int(m.group(2)) + 1
    open('sw.js', 'w', encoding='utf-8').write(t[:m.start(2)] + str(novo) + t[m.end(2):])
    print(f"  sw.js: CACHE v{m.group(2)} → v{novo}")


def diario(texto):
    agora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3)))
    linha = f"- {agora:%d/%m/%Y %H:%M} · Claude: {texto.strip()}"
    p = f"docs/diario/{agora:%Y-%m}.md"
    if not os.path.exists(p):
        open(p, 'w', encoding='utf-8').write(f"# Diário de mudanças — {agora:%m/%Y}\n\n")
    with open(p, 'a', encoding='utf-8') as f:
        f.write(linha + '\n')
    # refaz as 10 últimas no AGENTS.md
    entradas = []
    for arq in sorted(glob.glob('docs/diario/20*.md')):
        t = open(arq, encoding='utf-8').read()
        entradas += re.split(r'\n(?=- \d\d/\d\d/20\d\d)', t.split('\n- ', 1)[-1] if '\n- ' in t else '')
    entradas = ['- ' + e.lstrip('- ').rstrip() if not e.startswith('- ') else e.rstrip() for e in entradas if e.strip()]
    ult = '\n'.join(entradas[-10:])
    a = open('AGENTS.md', encoding='utf-8').read()
    a = re.sub(r'(<!-- ULTIMAS -->\n).*?(\n<!-- /ULTIMAS -->)', lambda m: m.group(1) + ult + m.group(2), a, flags=re.S)
    open('AGENTS.md', 'w', encoding='utf-8').write(a)
    print(f"  diário: {p} + AGENTS.md (10 últimas)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--diario', default='')
    ap.add_argument('--testes', nargs='*', default=[])
    ap.add_argument('--sem-versao', action='store_true')
    ap.add_argument('--so-diario', action='store_true')
    o = ap.parse_args()
    if not o.so_diario:
        mud = git_mudados()
        assets = [m for m in mud if re.match(r'assets/[^/]+\.(js|css)$', m)]
        web = [m for m in mud if re.search(r'\.(html|js|css)$', m) and not m.startswith('docs/')]
        print('1-2. versões')
        if o.sem_versao:
            print('  (pulado)')
        else:
            if assets:
                subir_versoes(assets)
            if web:
                subir_cache()
            if not assets and not web:
                print('  nada do site mudou')
        print('3. vigia')
        r = subprocess.run([sys.executable, 'docs/vigia/vigia.py'], capture_output=True, text=True)
        fim = (r.stdout + r.stderr).strip().splitlines()[-6:]
        print('  ' + '\n  '.join(fim))
        if r.returncode != 0:
            print('✗ vigia reprovou — corrija antes de seguir'); return 1
        for t in o.testes:
            nome = t if t.endswith('.py') else t + '.py'
            print(f'4. teste {nome}')
            r = subprocess.run([sys.executable, os.path.join('docs', 'testes', nome)], capture_output=True, text=True)
            fim = (r.stdout + r.stderr).strip().splitlines()[-4:]
            print('  ' + '\n  '.join(fim))
            if r.returncode != 0:
                print(f'✗ {nome} falhou'); return 1
    if o.diario:
        print('5. diário'); diario(o.diario)
    print('✓ pronto — confira o git diff, depois commit e push')
    return 0


if __name__ == '__main__':
    sys.exit(main())
