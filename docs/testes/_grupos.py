"""Editor de fotos no celular (21/12): as opções ficam em GRUPOS e só um aparece. Este ajudante faz o que o dedo faria antes de tocar ou
procurar um botão: abre o grupo onde ele está. Importar nos testes do editor de fotos."""
import re as _re
from playwright.sync_api import Page
JS = """s=>{let e;try{e=[...document.querySelectorAll(s)]}catch(x){return}if(!e.length)return;if(e.some(x=>x.getClientRects().length))return;const sl=e.map(x=>x.matches&&x.matches('input[type=range][data-k]')&&x.closest('.grp-sl')?x:null).find(Boolean);if(sl&&window.__fotos&&__fotos.mostrarBarra){__fotos.mostrarBarra(sl.dataset.k);return}
const g=e.map(x=>x.closest('.grp')).find(Boolean);if(!g)return;const n=(g.querySelector('.grp-tit')||{}).textContent;const b=[...document.querySelectorAll('.grp-b')].find(x=>x.dataset.grp===(n||'').trim());if(b)b.click()}"""
def _com(nome):
    orig = getattr(Page, nome)
    def f(self, sel, *a, **k):
        try: self.evaluate(JS, sel)
        except Exception: pass
        # a lista de camadas do celular ocupa o lugar dos controles (22/12): fecha para mexer no painel, abre para mexer na lista
        try: self.evaluate("s=>{const e=document.getElementById('ed');if(!e||innerWidth>=900)return;const a=e.classList.contains('cam-aberto');if((a&&s.startsWith('#ctrl'))||(!a&&/^#cam(Corpo|Lista)/.test(s)))document.getElementById('edCam').click()}", sel)
        except Exception: pass
        # tocar no ícone da ferramenta que JÁ está aberta fecha o painel: aqui a intenção é "ir para a ferramenta"
        if nome in ("click", "tap") and "#abas [data-aba=" in sel and self.evaluate("s=>{const b=document.querySelector(s);return !!(b&&b.classList.contains('on'))}", sel): return None
        # 22/12: no celular o AUTO, o ANTES, SALVAR, FOTO e CAMADA saíram da barra (AUTO está em AJUSTES, o ANTES no 👁, FOTO no CORTE): aciona a mesma função
        if nome in ("click", "tap") and _re.match(r"^#(edAuto|edComparar|abas \[data-aba=.?\w+.?\])$", sel) and self.evaluate("s=>{const b=document.querySelector(s);if(b&&!b.getClientRects().length){b.click();return true}return false}", sel): return None
        m = _re.search(r'data-k="escopo"\]\[data-v="(\w+)"', sel)
        if m and nome in ("click", "tap") and self.evaluate("v=>{if(document.querySelector('#ctrl [data-k=escopo]'))return false;__fotos.acao('escopo',v);return true}", m.group(1)): return None   # no celular é um botão só, que alterna
        return orig(self, sel, *a, **k)
    setattr(Page, nome, f)
for _n in ("click", "tap", "fill", "is_visible", "wait_for_selector", "hover", "set_input_files", "dispatch_event", "select_option"): _com(_n)
