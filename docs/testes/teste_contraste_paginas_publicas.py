#!/usr/bin/env python3
"""CONTRASTE E QUEBRA nas páginas de conteúdo, em TODOS os modos de aparência (25/12/2026; dono no iPhone: "texto não aparece",
botão preto com letra preta no PRETO E BRANCO). Mede a letra contra o fundo atrás dela e procura texto cortado ou botão quebrado
em 2 linhas. Uso: python3 docs/testes/teste_contraste_paginas_publicas.py [--fotos PASTA]"""
import http.server, os, socketserver, sys, threading
from playwright.sync_api import sync_playwright
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import _sem_sri  # noqa
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); PORTA = 8931
FOTOS = sys.argv[sys.argv.index("--fotos") + 1] if "--fotos" in sys.argv else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
os.chdir(RAIZ); socketserver.ThreadingTCPServer.allow_reuse_address = True
srv = socketserver.ThreadingTCPServer(("127.0.0.1", PORTA), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORTA}/"
PAGS = ["academia.html", "materiais.html", "materiais.html?m=todos", "materiais.html?m=escudo", "downloads.html", "baixar.html"]
SB = "window.supabase={createClient:function(){return {auth:{getSession:async()=>({data:{session:null}}),getUser:async()=>({data:{user:null}}),onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}}},from(){var q={select(){return q},eq(){return q},order(){return q},limit(){return q},then:r=>r({data:[]})};return q},rpc:async()=>({data:null})}}};"
MEDIR = r"""() => {
  const cv = document.createElement('canvas').getContext('2d', {willReadFrequently: true}); cv.canvas.width = cv.canvas.height = 1;
  const cor = s => { cv.clearRect(0,0,1,1); cv.fillStyle = 'rgba(0,0,0,0)'; cv.fillStyle = s; cv.fillRect(0,0,1,1); const d = cv.getImageData(0,0,1,1).data; return [d[0],d[1],d[2],d[3]/255]; };
  const sobre = (a, b) => [0,1,2].map(i => a[i]*a[3] + b[i]*(1-a[3])).concat(1);
  const lum = c => { const f = c.slice(0,3).map(v => { v/=255; return v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055,2.4); }); return .2126*f[0]+.7152*f[1]+.0722*f[2]; };
  const razao = (a,b) => { const x=lum(a), y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
  const fundo = el => { const cam = []; let foto = false; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (/url\(/.test(s.backgroundImage)) foto = true;
      /* borda de luz (várias camadas com border-box) e risco de 1,5px não são fundo de texto */ const g = s.backgroundImage.match(/gradient/) && !/border-box/.test(s.backgroundOrigin + s.backgroundClip.replace(/^(border-box(, )?)+$/, '')) && !/ [\d.]+px/.test(s.backgroundSize) ? (s.backgroundImage.match(/(rgba?\([^)]+\)|color\([^)]+\)|#[0-9a-f]{3,8})/gi) || []) : [];
      cam.push([cor(s.backgroundColor), g.map(cor)]); if (cor(s.backgroundColor)[3] > .99) break; }
    let ops = [[255,255,255,1]]; for (const [c, g] of cam.reverse()) { ops = ops.map(o => sobre(c, o)); if (g.length) { const n = []; for (const o of ops) for (const x of g) n.push(sobre(x, o)); ops = n.slice(0, 24); } }
    return [ops, foto]; };
  const mal = [];
  document.querySelectorAll('body *').forEach(el => {
    const t = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim(); if (!t || !/[\p{L}\p{N}]/u.test(t)) return;
    const s = getComputedStyle(el), r = el.getBoundingClientRect(); if (!r.width || !r.height || s.visibility === 'hidden' || +s.opacity === 0 || /^(SCRIPT|STYLE|OPTION|NOSCRIPT)$/.test(el.tagName)) return;
    if (el.checkVisibility && !el.checkVisibility()) return;
    if (/text/.test(s.webkitBackgroundClip)) return;
    const [ops, foto] = fundo(el); if (!foto) { const l = cor(s.webkitTextFillColor || s.color); const pior = Math.min(...ops.map(o => razao(sobre(l, o), o)));
      const px = parseFloat(s.fontSize), grande = px >= 24 || (px >= 18.6 && +s.fontWeight >= 700); if (pior < (grande ? 3 : 4.5)) mal.push({tipo: pior < 3 ? 'ILEGIVEL' : 'fraco', v: +pior.toFixed(2), el: el.tagName + '.' + el.className, t: t.slice(0, 40)}); }
    if (/^(A|BUTTON)$/.test(el.tagName) && s.display.includes('flex') && t.length < 32) { const g = document.createRange(); g.selectNodeContents(el); const ls = new Set([...g.getClientRects()].map(x => Math.round(x.top / 12))); if (r.height > 74 && ls.size > 1) mal.push({tipo: 'QUEBRA', v: r.height, el: el.className, t}); }
    if (el.scrollWidth > el.clientWidth + 2 && s.overflowX === 'hidden' && s.textOverflow !== 'ellipsis') mal.push({tipo: 'CORTADO', v: el.scrollWidth - el.clientWidth, el: el.className, t: t.slice(0, 40)});
    if (r.right > innerWidth + 1) { let p = el.parentElement, rola = false; while (p) { if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) { rola = true; break; } p = p.parentElement; } if (!rola) mal.push({tipo: 'PASSA', v: r.right, el: el.className, t: t.slice(0, 40)}); }
  });
  return mal; }"""
graves, fracos = {}, {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    for larg in (390, 1280):
        ctx = b.new_context(viewport={"width": larg, "height": 844}, service_workers="block", is_mobile=larg < 500, has_touch=larg < 500)
        def rota(r):
            u = r.request.url
            if u.endswith(".mp4"): return r.abort()
            if "127.0.0.1" in u or u.startswith(("data:", "blob:")): return r.continue_()
            if "supabase-js" in u: return r.fulfill(body=SB, content_type="application/javascript")
            return r.abort()
        ctx.route("**/*", rota); pg = ctx.new_page()
        pg.goto(BASE + "academia.html"); pg.wait_for_timeout(600)
        modos = pg.evaluate("BWModos.lista().map(m => m.id)")
        print(f"{larg}px: {len(modos)} modos x {len(PAGS)} páginas")
        for modo in modos:
            pg.evaluate("m => localStorage.setItem('ui_modo', JSON.stringify(m))", modo)
            for pag in PAGS:
                pg.goto(BASE + pag); pg.wait_for_timeout(250)
                if pg.evaluate("document.documentElement.getAttribute('data-modo')") is None and modo != 'dark' and pag.startswith(("academia", "materiais")): graves.setdefault((pag, "MODO NÃO APLICOU", ""), []).append(modo)
                for m in pg.evaluate(MEDIR):
                    d = fracos if m["tipo"] == "fraco" else graves
                    d.setdefault((pag, m["tipo"], m["el"][:50], m["t"]), []).append(f"{modo}@{larg}:{m['v']}")
                if FOTOS and larg == 390 and pag in ("academia.html",): pg.screenshot(path=f"{FOTOS}/{modo}.png", clip={"x": 0, "y": 0, "width": 390, "height": 1150}, full_page=True)
        ctx.close()
    b.close()
for nome, d in (("GRAVES", graves), ("FRACOS (menos de 4,5; ainda se lê)", fracos)):
    print(f"\n{nome}: {len(d)}")
    for k, v in sorted(d.items(), key=lambda x: -len(x[1]))[:40]: print("  ", k, len(v), v[:4])
print("\n✅ 0 falhas" if not graves else f"\n❌ {len(graves)} falhas"); srv.shutdown(); sys.exit(bool(graves))
