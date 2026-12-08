# Créditos e fontes técnicas

A Brightway é escrita do zero. Este arquivo registra de onde vieram IDEIAS e FÓRMULAS públicas usadas no código, para dar o crédito certo.

## Estudo ArtCraft (08/12/2026)
Os apps ArtCraft (FilmCraft, PhotoCraft, EffectCraft, SoundCraft, PdfCraft — licenças MIT/Apache-2.0) foram ESTUDADOS para aprender o jeito de
resolver alguns problemas (ver `docs/ESTUDO-ARTCRAFT-2026-12-08.md`). Nenhum arquivo, ícone, nome, tela ou trecho de código deles foi copiado;
o serviço `artcraft-services` não é usado. Ideias que viraram ferramenta aqui, com código próprio:
abaixar a música na fala, volume padrão no export, tirar pausas, cortar pelo texto, tempo em inteiros na fronteira, teto de decodificadores,
curvas/níveis/cor por cor, LUT 3D, leitor de PSD, exportar Lottie, comprimir/pesquisável/tarja no PDF e a lista única de comandos.

## Normas e formatos públicos
- **ITU-R BS.1770-4** — medição de volume (LUFS) usada no volume padrão do export (`assets/video-editor.js`, `lufsDe`).
- **Fritsch–Carlson (1980)** — curva monotônica usada nas CURVAS do editor de fotos (`assets/fotos-cor.js`).
- **Formato .cube (LUT 3D)** e **.3dl** — especificações públicas de tabela de cor (`assets/fotos-cor.js`, `assets/bw-cor-nos.js`).
- **Formato de arquivo .psd** — especificação pública do formato; compactação PackBits (`assets/bw-psd.js`). "Photoshop" é marca da Adobe,
  citada só para dizer com qual arquivo a ferramenta é compatível.
- **Lottie** — formato aberto de animação em JSON (`assets/motion-lottie.js`).
- **FEBRABAN** (boletos), **BR Code/EMV** (Pix) — ver `assets/bw-leitor.js` e `assets/propostas.js`.

## Bibliotecas de terceiros carregadas pelo site (sem alteração)
pdf-lib (MIT), pdf.js (Apache-2.0), Tesseract.js (Apache-2.0), node-forge (BSD-3/GPL-2), SheetJS (Apache-2.0), heic-to/libheif (LGPL),
MediaPipe (Apache-2.0), Transformers.js (Apache-2.0), Chart.js (MIT), pdfMake (MIT), ZXing-wasm (Apache-2.0), JSZip (MIT), supabase-js (MIT).

**LibRaw** (revelação de RAW de câmera, 08/12/2026) — cópia local sem alteração em `assets/libraw/` do pacote npm **libraw-wasm 1.6.0**
(ybouane/LibRaw-Wasm, licença ISC), que traz a **LibRaw** (LibRaw LLC; licença dupla LGPL 2.1 / CDDL 1.0 — usada aqui pela LGPL 2.1) e a
**Little CMS** (MIT). Código-fonte: https://github.com/LibRaw/LibRaw e https://github.com/ybouane/LibRaw-Wasm. A biblioteca roda num Worker,
no aparelho; nenhuma foto é enviada. Nomes de câmeras e formatos (CR2, NEF, ARW, DNG…) são marcas dos fabricantes, citadas só por compatibilidade.
