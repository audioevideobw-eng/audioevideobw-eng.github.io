"""CONTRASTE DOS MODELOS (regra do dono, 14/12/2026 — destaque ≥ 4,5:1: cor clara em fundo escuro e cor escura em fundo claro).
Confere, sem navegador, todos os modelos de anúncio com fundo próprio: texto solto (tema escuro = letra clara) só em fundo escuro,
tema claro (cartão branco) em qualquer fundo, e a cor de destaque escolhida pelo motion com pelo menos 3:1 contra o fundo."""
import subprocess, json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
js = r"""
global.window = {}; global.document = {createElement: () => ({getContext: () => null})};
eval(require('fs').readFileSync('assets/ve-motions.js','utf8'));
const src = require('fs').readFileSync('assets/ve-modelos.js','utf8');
global.document.addEventListener = () => {}; global.window.addEventListener = () => {}; global.localStorage = {getItem: () => null, setItem: () => {}}; eval(src); const ED = window.VEModelos.EDICOES;
const FC = eval('(' + src.match(/var FUNDO_COR = (\{[^}]*\})/)[1] + ')');
const luz = c => { c = c.replace('#',''); const n = parseInt(c,16), f = v => { v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4); }; return 0.2126*f(n>>16&255)+0.7152*f(n>>8&255)+0.0722*f(n&255); };
const raz = (a,b) => { const x=luz(a), y=luz(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); };
const r = [];
ED.filter(t => t.fundo).forEach(t => { const bg = FC[t.fundo]; if (!bg) { r.push([t.id, 'fundo sem cor média', 0]); return; }
  (t.elementos || []).forEach(q => { const m = window.BWMotionsVE.POR[q.mo]; if (!m) { r.push([t.id, 'motion não existe: ' + q.mo, 0]); return; }
    const tema = (q.D && q.D.tema) || (m.campos.find(c => c[0]==='tema')||[])[2] || '';
    if (q.mo === 'titulo') { const letra = String(tema).indexOf('cla')===0 ? '#12151C' : '#FFFFFF'; const k = raz(letra, bg); if (k < 4.5) r.push([t.id, 'título com letra '+letra+' no fundo '+bg, +k.toFixed(2)]);
      const cor = q.cor || t.cor || '#1FB6FF'; const dest = raz(cor, bg) >= 4.5 ? cor : (luz(bg) > 0.3 ? '#0A1A33' : '#FFD23F'); const kd = raz(dest, bg); if (kd < 4.5) r.push([t.id, 'destaque '+dest+' no fundo '+bg, +kd.toFixed(2)]); } }); });
console.log(JSON.stringify({n: ED.filter(t=>t.fundo).length, falhas: r})); process.exit(0);
"""
out = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=60)
if out.returncode: print(out.stderr); sys.exit(1)
d = json.loads(out.stdout.strip().splitlines()[-1])
print(f"{d['n']} modelos com fundo próprio conferidos")
for f in d["falhas"]: print("  ✗", f)
print("✅ 0 falhas" if not d["falhas"] else f"❌ {len(d['falhas'])} falha(s)"); sys.exit(1 if d["falhas"] else 0)
