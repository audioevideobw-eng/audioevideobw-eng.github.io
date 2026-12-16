"""Testes locais: tira o selo de integridade (integrity="sha384-…") das páginas servidas pelo servidor de TESTE.

Por quê (23/11/2026): as bibliotecas do CDN ganharam selo de integridade (SRI) nas páginas. Os testes trocam algumas delas
por versões de mentira (Supabase simulado, pdfMake que devolve um PDF pronto…) e o navegador RECUSA arquivo cujo conteúdo
não bate com o selo. Este módulo é importado no começo de cada teste e só mexe no que o servidor LOCAL (127.0.0.1) entrega;
o site no ar continua com o selo. Uso: `import _sem_sri  # noqa` antes de criar o servidor.
"""
import http.server
import io
import os
import re

_SELO = re.compile(rb'\s+integrity="sha(?:256|384|512)-[^"]+"')
_original = http.server.SimpleHTTPRequestHandler.send_head


def _send_head(self):
    caminho = self.translate_path(self.path)
    if os.path.isdir(caminho) and self.path.split("?")[0].endswith("/") and os.path.isfile(os.path.join(caminho, "index.html")):
        caminho = os.path.join(caminho, "index.html")
    if os.path.isdir(caminho) or not caminho.endswith(".html") or not os.path.isfile(caminho):
        return _original(self)
    with open(caminho, "rb") as f:
        corpo = _SELO.sub(b"", f.read())
    # 01/12: a janela de ACEITE (bw-aceite.js) travaria os testes que simulam conta logada; só o teste_aceite a liga
    if not os.environ.get("BW_TESTE_ACEITE"):
        corpo = corpo.replace(b"<head>", b"<head><script>window.__bwSemAceite=1</script>", 1)
    # 16/12: SÓ O TÍTULO (layout.js BWSoTitulo) fecha os itens de várias listas; os testes antigos mexem direto no que está dentro deles.
    # Só o teste_so_titulo liga o jeito de verdade (BW_TESTE_ST=1).
    if not os.environ.get("BW_TESTE_ST"):
        corpo = corpo.replace(b"<head>", b"<head><script>window.__bwSoTituloOff=1</script>", 1)
    # 16/12: nos LANÇAMENTOS cada item abre só no toque e os filtros ficam atrás de uma seta; os testes antigos mexem direto nos botões
    # e nos filtros, então aqui tudo começa ABERTO. Só o teste_lancamentos_setas liga o jeito de verdade (BW_TESTE_LC=1).
    if not os.environ.get("BW_TESTE_LC"):
        corpo = corpo.replace(b"<head>", b"<head><script>try{if(!localStorage.getItem('ui_lc_itens'))localStorage.setItem('ui_lc_itens','abertos');var __d=JSON.parse(localStorage.getItem('ui_dobras')||'{}');if(__d['lc-filtros']==null){__d['lc-filtros']=1;localStorage.setItem('ui_dobras',JSON.stringify(__d))}}catch(e){}</script>", 1)
    self.send_response(200)
    self.send_header("Content-type", "text/html; charset=utf-8")
    self.send_header("Content-Length", str(len(corpo)))
    self.end_headers()
    return io.BytesIO(corpo)


http.server.SimpleHTTPRequestHandler.send_head = _send_head
