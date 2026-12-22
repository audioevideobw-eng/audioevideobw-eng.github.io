"""Editor de fotos no celular (21/12): as opções ficam em GRUPOS e só um aparece. Este ajudante faz o que o dedo faria antes de tocar ou
procurar um botão: abre o grupo onde ele está. Importar nos testes do editor de fotos."""
from playwright.sync_api import Page
JS = """s=>{let e;try{e=[...document.querySelectorAll(s)]}catch(x){return}if(!e.length)return;if(e.some(x=>x.getClientRects().length))return;const sl=e.map(x=>x.matches&&x.matches('input[type=range][data-k]')&&x.closest('.grp-sl')?x:null).find(Boolean);if(sl&&window.__fotos&&__fotos.mostrarBarra){__fotos.mostrarBarra(sl.dataset.k);return}
const g=e.map(x=>x.closest('.grp')).find(Boolean);if(!g)return;const n=(g.querySelector('.grp-tit')||{}).textContent;const b=[...document.querySelectorAll('.grp-b')].find(x=>x.dataset.grp===(n||'').trim());if(b)b.click()}"""
def _com(nome):
    orig = getattr(Page, nome)
    def f(self, sel, *a, **k):
        try: self.evaluate(JS, sel)
        except Exception: pass
        # tocar no ícone da ferramenta que JÁ está aberta fecha o painel: aqui a intenção é "ir para a ferramenta"
        if nome in ("click", "tap") and "#abas [data-aba=" in sel and self.evaluate("s=>{const b=document.querySelector(s);return !!(b&&b.classList.contains('on'))}", sel): return None
        return orig(self, sel, *a, **k)
    setattr(Page, nome, f)
for _n in ("click", "tap", "fill", "is_visible", "wait_for_selector", "hover", "set_input_files", "dispatch_event", "select_option"): _com(_n)
