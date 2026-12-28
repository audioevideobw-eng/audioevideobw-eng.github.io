# Métodos que funcionaram (Brightway)

Receitas reaproveitáveis, anotadas no fechamento de cada entrega (regra do dono, 15/11/2026 — ver AGENTS.md, "FECHAMENTO").
Cada item: **quando usar → como fazer → armadilha**.

---

## Testes

### T1. Testar as páginas localmente sem internet (Supabase e CDNs bloqueados)
- **Quando:** antes de publicar qualquer mudança de tela.
- **Como:** `python3 -m http.server 8765` na raiz + Playwright (`/usr/bin/google-chrome`). Interceptar as requisições:
  `supabase-js` → devolver um *stub* (`window.supabase = { createClient(){…} }` com `auth.getSession`, `from().select().eq().in().neq()…`,
  `rpc`, `storage.from().upload/remove/createSignedUrl`); `pdfmake.min.js` → stub que guarda o `docDefinition` em `window.__docs`;
  o resto → `abort()`. Semear os dados com `localStorage.setItem("bw_<chave>_v1", JSON.stringify(...))` e recarregar.
- **Armadilha:** abrir o contexto com `service_workers="block"` — o SW do site intercepta as requisições e o stub não entra
  (erro falso "createClient de undefined").
- **Conferir sempre:** `pageerror` = 0 e `scrollWidth - clientWidth` = 0 em 1280 e 390 px.

### T2. Testar no site no ar com a conta do dono (navegador embutido)
- `javascript_tool` na página logada. Para criar/apagar item de teste use o próprio `MOD['core/store'].save(...)` (passa pelo
  `antesDeSalvar`) e confira na nuvem com `BWSync.cliente().from("user_data").select("*").eq("chave", "...")`.
- **Armadilha:** a página pode recarregar sozinha depois do login/sincronia → espere ~3 s e rode de novo se o script for cortado.
- **Armadilha:** se você trocar uma função global (ex.: `pdfMake.createPdf`) e o script falhar no meio, ela fica trocada →
  recarregue a página antes de testar de novo.

### T3. Testar PDF de verdade sem baixar arquivo
```js
const orig = pdfMake.createPdf, res = [];
pdfMake.createPdf = d => { const p = orig(d); return { download: n => p.getBuffer(b => res.push([n, b.length])) }; };
// … chamar o gerador …   depois: pdfMake.createPdf = orig;
```
Tamanho > 0 e sem erro = o pdfmake montou o arquivo. Localmente (T1) confira o `docDefinition` sem "undefined"/"NaN".

### T4. Arquivo no Storage privado (eventos-docs)
- A pasta (1º nível do caminho) precisa estar registrada como DA CONTA antes do envio: `await BWSync.registrarAgora({ eventos: [pasta] })`.
  Serve para qualquer pasta nova (ex.: `equipe_<id>`), não só evento.
- Teste: enviar um PDF mínimo (`new Blob(["%PDF-1.4…"])`), abrir com `BWSync.urlSegura(...)`, apagar com `storage.remove`.
- A exclusão de conta (login.html) só apaga subpastas conhecidas (`""`, `/comprovantes`, `/contratos`, `/nfe`) → arquivo novo
  deve ficar na raiz da pasta ou numa dessas.

### T5. Teste automático de uma área inteira (modelo: docs/testes/teste_crm.py)
- **Quando:** página nova com muitos botões (CRM, editor de fotos).
- **Como:** T1 + `ok(cond, msg)` acumulando falhas; usar o próprio botão da tela (`pg.click`) e conferir o `localStorage` (`bw_<chave>_v1`).
  Arquivo baixado: `with pg.expect_download() as d: pg.click(...)` → `zipfile.ZipFile(...).testzip()`; imagem de teste gerada no canvas e
  passada como `File` (sem depender de arquivos no disco); `input[type=file]` recebe arquivos por `DataTransfer` + `dispatchEvent("change")`.
- **Armadilha:** `<details>` fechado esconde o campo → abrir com `el.open = true` antes de `fill`. Capturas do manual com `--lang=pt-BR`
  (senão o campo de data sai como 12/03/2026 no formato americano).

- Modelo menor: `docs/testes/teste_agenda.py` semeia o localStorage com `ctx.add_init_script` (só na 1ª carga, marcado em sessionStorage)
  e clica nos botões por texto (`.ag-item:has-text('Luz') [data-ok]`).

### T6. Gráficos (SVG à mão)
- Paleta validada com o validador da skill dataviz (modo escuro, fundo #0d1017): ciano #1C97A6, âmbar #C98322, lilás #9F78E6, rosa #D05D72.
  As cores claras da marca (#3FD0E0, #FFB547) ficam claras demais para barras/linhas no fundo escuro (falham a faixa de luminosidade).
- Um eixo só; legenda quando há 2+ séries; dica (`data-dica`) ao passar o mouse/tocar; barras com ponta arredondada de 4px.

## IA e agentes (CRM)
- IA na nuvem = Edge Function `bw-ia` ({sistema, pedido, max} → {texto}); pedir **JSON** e ler com `BWCRM.jsonDe` (aceita texto em volta).
- Limite de 60 pedidos/dia por conta: o agente manda a fila inteira (até 8 ações) numa chamada só e guarda o resultado do dia em `ui_crm_agente_msgs`.
- Sempre ter plano B sem IA: captura por regras (`lerTextoRegras`: telefone, e-mail, data "12/12" ou "12 de dezembro", serviço, local),
  análise por regras no ANALISTA, mensagens prontas no agente.

## Armadilhas de código já pagas

- **Carimbo com hora:** `toISOString()` em histórico é UTC → para mostrar o dia use `BWCRM.diaLocal(iso)` (pente fino 32).

- **Datas:** `new Date().toISOString().slice(0,10)` é UTC → no Brasil, depois das 21h vira o dia seguinte. Para "hoje" use
  data local (`getFullYear()/getMonth()/getDate()`), como no `modules/agenda`.
- **Regex com acento:** `\b` do JavaScript não reconhece letras acentuadas (`amanhã`, `terça`, `reunião`). Use limite por
  espaço/pontuação: `new RegExp("(\\s)(?:" + palavra + ")(?=[\\s.,!?;:])", "i")` com o texto cercado de espaços.
- **Campos de `casa_contas`:** c0 nome · c1 valor · c2 vencimento · c3 pago ("Sim"/"Não"). `neg_fluxo`: c0 data · c1 "Entrada"/"Saída"
  · c2 valor · c3 descrição/categoria; ids automáticos `fixo_`, `cache_` (fonte "pendente"/"pago"), `gasto_`, `receita_`.
- **Botão que não faz nada:** conferir se o `init…()` do módulo é chamado no boot da página (ex.: `initExportar` do fluxo nunca era).
- **Mesmo módulo em várias páginas:** o bundle é copiado em cada HTML. Ao mudar um módulo compartilhado (ex.: `modules/equipe`
  em equipe.html e eventos.html), copie o MESMO texto para todas as páginas que o têm.
- **Lista que existe em dois lugares:** antes de criar dado novo, procurar se já existe chave parecida (`neg_eventos` ×
  `neg_equipe_eventos`). Unificar com migração única: casar por (data + equipe), guardar o id antigo (`idsAntigos`) e esvaziar a lista velha.
- **Esconder parte da página:** nunca `display:none` num contêiner que tem dentro o que deve aparecer (o `?ev=` escondia o `.wrap`
  com o dossiê dentro) — esconda os irmãos.
- **Painel de opções que redesenha:** desenhe uma vez o cabeçalho (atalhos, ano/mês) e redesenhe só a lista; senão as escolhas
  dos campos se perdem a cada clique.

- **Editor em tela cheia (fotos.html):** o painel de controles no celular tem ALTURA FIXA (`height:31vh`), não `max-height` —
  com max-height a área da foto mudava de tamanho a cada aba e a foto "pulava". Teste: medir `#cv.getBoundingClientRect().top`
  antes e depois de trocar de aba (`docs/testes/teste_fotos.py`).
- **IA no aparelho para imagem:** transformers.js `pipeline("background-removal","Xenova/modnet")` num Worker module criado de Blob
  (igual ao assistente); entrada = `new RawImage(rgba, w, h, 4)` reduzida a 1024 px; a saída RGBA traz a máscara no alfa. Use
  device "wasm": no WebGPU o MODNet devolveu máscara com buracos (testado no ar 16/11, 37% × 53% de pixels sólidos). No teste local a CDN é bloqueada → conferir que o erro vira aviso e o editor não trava.
- **Logo sem fundo sem IA:** amostrar a cor das bordas, preencher (flood) a partir das bordas com tolerância; opção "buracos" = chave
  de cor global (miolo de O, A, B).
- **Downloads no teste:** `with pg.expect_download() as dl:` + abrir com PIL/zipfile para conferir tamanho, alfa e nomes.

- **Juntar anexos num relatório pdfMake:** `BWAnexos.baixar(def, [{nome,url}], arquivo)` (assets/bw-anexos.js). No teste local o pdfMake
  é simulado com pdf-lib (`/opt/npm-tools/node_modules/pdf-lib`) e os anexos vêm de rota falsa (`anexos.test`) — confere-se o nº de
  páginas em `window.__ultimoPDF` (relatório 1 + anexo 3 = 4) e o anexo 404 aparece em `falhas`. Ver docs/testes/teste_cadastros.py.
- **Campo novo sem mudar o banco:** cadastro público grava extras (CNH) em JSON na coluna `observacao` de equipe_cadastros; quem aprova lê com `extraCad()`.

- **Teste de toque (iPhone) sem WebKit:** `dev = dict(p.devices["iPhone 13"]); dev.pop("default_browser_type")` → `b.new_context(**dev)` no Chrome;
  `pg.tap()` em cada botão, `elementFromPoint` no centro de cada botão (nada cobrindo) e `window.scrollY` = 0 depois de tentar rolar.

- **Rosto na foto (sem nuvem):** `import(MP + "/vision_bundle.mjs")` (@mediapipe/tasks-vision@0.10.14), `FaceDetector` em modo IMAGE
  com blaze_face_short_range (storage.googleapis.com/mediapipe-models/...). boundingBox em pixels da imagem passada, keypoints
  normalizados (os 2 primeiros = olhos; ordene por x). Passe a camada da foto JÁ cortada (camadaFoto) para as frações valerem direto na
  área da foto.

## Padrões de interface que o dono aprovou
- Toque num anexo (foto, logo, moldura) abre uma FOLHA de opções embaixo (estilo app): ações + Cancelar; destrutivo em vermelho no fim.
- Ação da linha (✎ ALTERAR / ✕) junto do nome; editar abre o formulário com os dados e borda dourada "✎ ALTERANDO: nome".
- Ferramenta visual (editor): o resultado fica SEMPRE visível — controles embaixo (celular) ou ao lado (PC), nunca rolar a página
  para ver o efeito (pedido do dono 16/11, modelo Lightroom/Snapseed/VSCO).
- Títulos de acesso = palavra-chave em MAIÚSCULAS; galeria com ícone; sem texto pequeno.
- "Toque e abre": tocar no item (ex.: dia da agenda) abre uma folha com o que já existe + blocos grandes do que dá para lançar.
- Relatório com escolha: atalhos prontos (EVENTO + EQUIPE, FINANCEIRO, COMPLETO) + itens marcáveis; lembrar a escolha (`ui_*`).
- Organização: dinheiro fica no FLUXO DE CAIXA (aba Cachês e custos); pessoas na GESTÃO DE PESSOAS; eventos e clientes em EVENTOS.

## Manual do usuário
- Gerador: `python3 docs/manual/gerar.py` (precisa de Playwright + Chrome e pypdf). Monta o PDF a partir de `docs/manual/base.pdf`
  (páginas antigas que não mudaram) + páginas HTML de `docs/manual/paginas/` e renumera os rodapés.
- Telas: `python3 docs/manual/telas.py` sobe o site local, semeia a "Produtora Exemplo" e salva as capturas em `docs/manual/telas/`.


## Retoque com IA no aparelho (MediaPipe ImageSegmenter) — 16/11/2026
- Modelo: `selfie_multiclass_256x256` (0 fundo, 1 cabelo, 2 pele do corpo, 3 pele do rosto, 4 roupa, 5 acessórios), `outputCategoryMask: true`,
  `delegate: "CPU"` (iPhone + GPU embaralha as categorias). Carregador único `mpVision()` compartilhado com o detector de rostos.
- Guardar por foto 4 máscaras pequenas (≤768 px, borda suavizada) + a luminância média de cada região; desenhar a máscara com a MESMA
  geometria da foto (desenharFonte) na hora de montar.
- Trocar cor sem perder textura: HSL da cor alvo, luminância nova = L_alvo + (L_pixel − L_média) — cabelo preto vira loiro com fios.
- Desfoque portátil: reduzir a imagem e ampliar de volta (ctx.filter não é garantido no Safari).
- Teste local sem internet: injetar `f.seg` com máscaras falsas em faixas e conferir pixels (docs/testes/teste_ia_retoque.py);
  no ar: foto de selfie pública do Hugging Face (datasets/Xenova/transformers.js-docs/…/selfie_segmentation_landscape.png).

## IA criativa (imagem) na nuvem grátis — 16/11/2026
- Cloudflare Workers AI `@cf/black-forest-labs/flux-2-klein-4b`: REST multipart (`prompt`, `input_image_0` < 512×512, `width`/`height` 256–1920),
  resposta `{result:{image: base64}}`. Custo ≈ 5 neurônios por imagem de entrada + 26 por bloco 512×512 de saída (1024×1280 ≈ 160).
- Sempre por Edge Function (chave em Secrets); a função confere login (getUser) e conta o uso (bw_ia_img_contar) ANTES de chamar a Cloudflare.
- Prompt em inglês envolvendo o pedido: "Change ONLY this: … Keep the same person, pose, framing, lighting" (mantém o rosto).
- Teste local: rota do Playwright responde o ping e devolve um JPEG falso em base64; conferir confirm(), o corpo enviado e a foto nova na posição i+1.
- Publicar função pelo painel: functions/new → monaco.editor.getModels()[0].setValue(código) + nome → Deploy; SQL: sql/new → setValue → Run.

## CRIADOR IA — arte por IA + texto de verdade — 16/11/2026
- Arte: `BWFotosNuvem.arte(blobOuNull, prompt, w, h, espaco, seed)` → Edge Function bw-ia-imagem (modo=arte) acrescenta "ABSOLUTELY NO text…"
  e "keep {espaço} calm" ao prompt. 3 opções = 3 chamadas em paralelo com seeds diferentes (cada uma conta 1 no limite diário).
- Tamanho da arte: proporção do formato com o lado maior 1440 e múltiplos de 16 (story → 816×1440); o desenho final cobre a área (capa).
- Texto: blocos com papel (pre/script/nome/destaque/info/peq/cta/contato) × tamanho relativo a uma base (min(W, H×0,62)); encolhe 8% por
  volta até caber na área; cor automática pela luminância da área; fundo do texto degradê/vidro (desfoque por reduzir-ampliar)/faixa.
- Data por extenso sem fuso: `new Date(ano, mês-1, dia)` a partir de "aaaa-mm-dd" (nunca `new Date("aaaa-mm-dd")`, que é UTC).
- QR: biblioteca qrcode-generator (CDN, carregada só quando o QR é ligado) → `qrcode(0,"M")`, `isDark(l,c)` desenhado no canvas.
- PDF de impressão: pdf-lib, página A5/A4/cartão em pontos e a imagem JPEG cobrindo a página.
- Entre páginas sem nuvem: IndexedDB `bw_ponte` (put no criador → fotos.html#criador lê, apaga e abre).
- Teste: rotas simulando bw-ia-imagem (JPEG falso), bw-ia (JSON) e o QR; `service_workers="block"`; conferir corpo do pedido
  (sem `name="imagem"` quando a foto não deve sair), PNG decodificado no tamanho certo, PDF relido com PDFLib.


## Gerador de orçamento — um modelo, três saídas (16/11)
- `modelo(doc)` monta seções neutras (lista, check, duas colunas, chave-valor, investimento); `folhaHTML` (prévia), `defPdf` (pdfMake) e
  `gerarWord` (docx 9 IIFE, global `docx`, `Packer.toBlob`) só desenham. Prévia: folha de 794 px com `transform:scale` no contêiner.
- Pix com valor: campos EMV id+tamanho+valor; 26 = GUI `br.gov.bcb.pix` + chave (CNPJ/CPF só dígitos, telefone +55…); 54 valor com ponto;
  59 nome ≤25 sem acento; 60 cidade ≤15; 62/05 txid; termina "6304" + CRC16-CCITT (0x1021, início 0xFFFF). O teste confere o CRC em Python.
- Ler .docx no navegador: JSZip → `word/document.xml` → DOMParser com namespace w → um texto por `w:p` (juntar os `w:t`). Logo = maior
  imagem de `word/media/`. Rodapé em `word/footer*.xml`.
- Teste sem rede: pdfMake simulado guardando a definição (`window.__defs`), docx e JSZip das cópias locais em /opt/npm-tools/node_modules,
  `expect_download` para pegar o .docx e abrir o XML com zipfile.


## Animação de CONCLUIR em botões de condição (16/11)
- Comum a todas as páginas: `assets/layout.js` → `BWConcluir` (ouvinte de clique em fase de CAPTURA + `setTimeout(0)` para agir depois
  do handler do botão; confete `.ag-confete`, aviso `.ag-toast`, cartão `.bw-vira-verde`). Cartão marcado com `data-bw-card="ID"`.
- Fluxo com janela (ex.: FECHAR NEGÓCIO): chamar `BWConcluir.festa(elemento, "mensagem")` no fim.
- Teste: espiar com MutationObserver em `document` (no init script ainda não existe documentElement) — docs/testes/teste_concluir.py.


## Tirar o fundo de uma logo no navegador (16/11)
- Cor do fundo = média das bordas opacas (amostra ~64 pontos por lado); só age se ≥ 85% das amostras estão perto dessa cor (fundo liso).
- Fundo: busca em largura a partir das bordas com distância RGB < 40 (TIRAR FUNDO) ou todo pixel perto da cor (+ DENTRO DAS LETRAS).
- Borda sem halo: em até 2 px do que saiu, pega o vizinho (raio 3) mais longe da cor do fundo = cor da letra; alfa = dist(pixel)/dist(letra)
  e a cor vira a da letra. Depois corta as sobras transparentes (margem 4 px) e salva PNG (encolhe 20% por volta até ≤ 450 KB).
- Teste: desenhar a logo num canvas e exportar como JPEG (fundo "sujo" de verdade); conferir alfa dos cantos, miolo do "O", pixels
  semitransparentes claros (halo) e que logo transparente/sobre foto não é mexida — docs/testes/teste_logo_fundo.py.


## Assinar PDF com certificado A1 no navegador (16/11)
- Abrir o .pfx: `forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(binString), false, senha)`; chave em pkcs8ShroudedKeyBag, certificado
  = o certBag cuja chave pública tem o mesmo `n`; CN da ICP-Brasil = "NOME:CNPJ/CPF". Senha errada → erro com "MAC"/"password".
- PDF: pdf-lib cria o dicionário /Sig (Filter Adobe.PPKLite, SubFilter adbe.pkcs7.detached, ByteRange [0 /********** ×3],
  Contents <0…0> com 24 576 bytes), o widget /FT /Sig na última página e o /AcroForm /SigFlags 3; salvar com useObjectStreams:false.
  Depois: achar o texto do ByteRange e o "/Contents <", calcular [0, início, fim, resto], escrever com espaços até o mesmo tamanho,
  assinar os bytes FORA do Contents (forge.pkcs7 detached, SHA-256, atributos contentType/messageDigest/signingTime) e escrever o hex.
- Teste: certificados criados na hora (python cryptography + `openssl pkcs12 -export -legacy -keypbe PBE-SHA1-3DES -certpbe PBE-SHA1-RC2-40`
  para imitar os A1 reais); validar com `pdfsig` (poppler) — "Signature is Valid", "Total document signed"; alterar 1 byte → inválido.
- Sem internet nos testes: `git clone --depth 1 https://github.com/digitalbazaar/forge` + `python3 docs/testes/empacotar_forge.py forge/lib /tmp/forge.js`
  e rodar com `FORGE=/tmp/forge.js`.


## Leitor de contas e Agente (16/11)
- Boleto: 47 dígitos (bancário) → barras = l[0:4]+l[32]+l[33:47]+l[4:9]+l[10:20]+l[21:31]; DV geral mod 11 (0/10/11→1); valor = barras[9:19]/100;
  fator = barras[5:9] → 22/02/2025 + (fator−1000) dias (se der > hoje+3 anos, base antiga 07/10/1997 + fator). 48 dígitos (arrecadação, começa
  com 8) → tira o 12º de cada bloco; id 6/7 = mod 10, 8/9 = mod 11; valor = barras[4:15]/100; segmento 2 água, 3 energia, 4 telecom.
- PDF: pdf.js getTextContent agrupando por y (Math.round(y/3)) e ordenando por x reconstrói as linhas; texto < 40 letras = escaneado → OCR.
- Teste offline: pdf.js 6 local em /opt/npm-tools (rota do CDN → pdf.min.mjs com Access-Control-Allow-Origin), ZXing e Tesseract simulados,
  voz simulada (window.SpeechRecognition falso com __fala/__falaErro; speechSynthesis via Object.defineProperty — atribuir não funciona).
- Agente: testar frases com hora ("às 10"), número por extenso ("trinta e cinco"), evento pelo nome parcial ("mina vale"), sem valor.
- IA de ações (16/11 noite): SEMPRE conferir a saída REAL da bw-ia no ar antes de dar como pronto — no console logado:
  `await BWAgente.entender("me lembra de ligar pro cliente amanhã às 10")` (não grava nada). O teste simulado devolvia o formato ideal e
  escondeu que o gpt-oss respondia {"acoes":[{"tarefa":{…}}]}.


## BW Reels Pro (17/11) — editor de vídeo no site + motor no PC
- Motor do site = gerado do Studio: `python3 <bw-reels-studio>/motor/gerar-motor-web.py assets/reels-motor.js` (inclui o validador).
- Teste local: `python3 docs/testes/teste_reels.py` — IA simulada (resposta em ```json``` para testar o extrair), vídeo de teste gerado no
  próprio navegador (canvas + MediaRecorder → webm), JSZip servido do /opt/npm-tools, pacote baixado e aberto com zipfile.
- Ponte site → PC sem localhost: o site baixa `<nome>.bwreels.zip` (roteiro.json + bwreels.json + midia/ + post.md); no PC
  `node motor/vigia-downloads.mjs` olha Downloads (pasta real lida do registro do Windows), espera o tamanho parar de mudar, descompacta
  (tar → python zipfile → unzip), renderiza e abre o MP4. Teste do vigia: `--pasta /tmp/dl --uma-vez --rascunho` com BWREELS_NAO_ABRIR=1.
- Prévia: iframe com srcdoc do motor + `window.__PREVIEW=true` (vídeo toca e só corrige se desviar > 0,35 s); parado mostra 1,5 s.

## Personagens animados e galeria de modelos (17/11)
- Personagem por código = SVG com partes marcadas (`data-p`: tudo, cabeca, bracoE/bracoD com ponto de giro, pupila, palpebra, boca)
  e UMA função `animarPersonagem(raiz, rig, t)` usada nos 3 motores (nativo, HyperFrames, Remotion) e na prévia do site
  (bw-reels-studio/motor/personagens.mjs → gerar-motor-web.py). Boca = path refeito por tempo; piscar em tempos fixos pela semente.
- Testar determinismo de qualquer animação HTML: `node motor/animar.mjs arquivo.html --checar` (mesmo t em ordens diferentes
  = mesma imagem) e `--folha` (12 quadros numa imagem para revisar sem assistir). A composição do motor já define __DUR/__seek.
- Vídeos de exemplo da galeria: `node motor/exemplos-web.mjs <site>` (escala 1/3, 24 qps, crf 31 ≈ 100–200 KB cada; ~3–5 min cada
  numa máquina de 2 núcleos — rode em segundo plano). Capa .jpg tirada aos 2,2 s.
- Teste: docs/testes/teste_reels.py cobre galeria (abre na 1ª vez, 3 categorias, vídeo toca, todo modelo tem mp4+jpg), USAR modelo,
  editor de personagem (trocar, falas, ação, cenário, tirar o 2º), normalização da resposta da IA e os prompts de IA externa.

## Animar o personagem do usuário (17/11)
- Recorte no aparelho: `BWReelsAvatar.jaRecortado` (bordas transparentes) → `recortarLiso` (bordas parecidas entre si = fundo liso;
  flood pelas bordas, borda suave, `aparar`) → senão `recortarIA` (MODNet em worker, mesmo modelo do editor de fotos).
- Motor: `{"personagem":"foto","imagem":"midia/avatar-x.png"}` vira `.ator.foto` com `img` animada por `animarRecorte` (só transform).
  Cena só com imagem: `elenco: []` + `midia`. Prévia do site troca `elenco[].imagem` pela URL blob; o pacote leva as imagens do elenco.
- Teste: docs/testes/teste_reels.py simula bw-ia (história) e bw-ia-imagem (devolve JPG) — confere confirmação, tamanho do envio,
  1 imagem por cena, prompts de vídeo, editor ("Só imagem", VIRAR).

## Som automático e personagens montados (17/11)
- motor/sons.mjs: `sintetizarSons(plano,{sr})` → {trilha, efeitos} (Float32 L/R); `misturar` + `wavDe` → WAV. Eventos em plano.sfx
  (pop, fala, boing, confete, susto, clique, contador, brilho, whoosh, impacto) só quando efeitos.sfx; trilha em plano.trilha.
  Conferir sem ouvir: `ffmpeg -i video.mp4 -lavfi showspectrumpic=s=1200x400 espectro.png` (trilha embaixo, blips/efeitos como riscos).
- Personagem montado: `svgPersonagem({cabelo, barba, oculos, roupa, acessorio, bone, bicho, cores})`; prévia ao vivo no montador com
  `animarPersonagem(div, rig, t)` num requestAnimationFrame. Para mandar à IA de imagem: SVG → Image → canvas (rasterLook).

## Motions e gráficos por código (17/11)
- Tipo de cena novo = 4 lugares no Studio: plano.mjs (o `case` com os nós e tweens; prop `p` → CSS `--p` para barras/anéis/riscos),
  html.mjs (CSS da classe), validar.mjs (TIPOS + regras do tipo) e schema/roteiro.schema.json; depois `gerar-motor-web.py` para o site
  e, no site, reels.js (GRUPOS de campos, ROTULOS, PADRAO_TIPO, lerCena) + reels.html (opção no select).
- Revisar sem assistir: `node motor/animar.mjs t.html --folha` com um roteiro de teste que tenha uma cena de cada tipo (projetos/teste-motions,
  apagar antes de empacotar). Texto grande: medir a palavra mais longa; enfeite que divide espaço com texto sai antes do texto.

## Vídeo MP4 feito no navegador (17/11)
- assets/reels-celular.js: `BWReelsCelular.suporta()` e `gerar({html, largura, altura, fps, duracao, som, alturaSaida, aoProgredir, cancelar})`.
  Iframe escondido com o HTML do motor → `__seek(t)` → XMLSerializer → SVG foreignObject (data:) → canvas → VideoEncoder (avc1.420028,
  sem quadros B) → MP4 próprio (ftyp + moov + mdat, um "chunk" por amostra; avcC vem de meta.decoderConfig.description).
- Som: sintetizarSons(plano, {sr: 48000}) → AudioEncoder (mp4a.40.2 → esds; ou opus → dOps com o pre-skip do OpusHead).
- Conferir: `ffprobe -show_streams`, `ffmpeg -i x.mp4 -f null -` (0 erros), `-af volumedetect`, folha com `fps=1/2.4,tile=6x1`.

## Dados de uma ferramenta "só do aparelho" passando a acompanhar a conta (BW REELS PRO, 17/11)
- O IndexedDB continua sendo a fonte da tela; a conta recebe um espelho leve (lista em `bw_<chave>_v1` com `antesDeSalvar`), sem arquivos.
- Ao abrir e a cada `bw-sync-recebido` com a chave: juntar por id, vence o `atualizado` maior; exclusão remota só vale para itens marcados `naConta`.
- Fila entre aparelhos = um campo com hora no próprio item (`paraPC`), mostrado só no outro tipo de aparelho.
- Teste: escrever a lista no localStorage como se viesse de outro aparelho e chamar `BWReels.puxarDaConta()`.

## Quadro de nós (blocos + setas) sem biblioteca (QUADRO DE HISTÓRIA, 17/11)
- Área com overflow escondido e touch-action:none; "mundo" com transform translate+scale; SVG grande por baixo para as setas (curvas C) e
  um segundo path transparente e largo (stroke 22) só para o toque. Blocos são divs absolutas; arrasta pelo cabeçalho (pointer capture na área).
- Ligar no celular: botão ➜ no bloco de origem → próximo toque num bloco é o destino (sem arrastar linha). A ordem da história segue as setas.
- Teste: IA de texto e de imagem simuladas pela rota; confere envio pequeno da foto, confirmação, persistência depois de recarregar e o reel montado.

## Rodar SQL no painel do Supabase sem errar o texto (19/11)
- SQL Editor → nova consulta → `monaco.editor.getModels()[n].setValue(sql)` com o texto do arquivo do repositório em JSON; conferir o SHA-256 do
  editor (crypto.subtle) contra `sha256sum` do arquivo ANTES de rodar. O aviso "destructive operations" aparece por causa de `drop policy if exists`.
- O SQL termina com uma consulta de CONFERÊNCIA (rls, nº de regras, bucket) — ler o resultado antes de seguir.

## Cartão que flutua (animação infinita) no teste
- Playwright espera o elemento "parar" para clicar: com `animation: … infinite` o clique dá timeout. No teste use `locator.click(force=True)`
  (o usuário real clica normal). Conferir a galeria pelo `style.transform` dos cartões e pela classe do cartão do meio.

## Publicar uma Edge Function pelo painel do Supabase sem errar o texto (17/11)
- Abrir .../functions/<nome>/code no navegador do app (logado). O editor é Monaco: `monaco.editor.getModels()[0].getValue()`.
- Conferir que o publicado é igual à versão anterior do repositório por SHA-256 (crypto.subtle) — se não for, parar e comparar.
- A página do Supabase não deixa buscar arquivos de fora (CSP): aplicar a mudança como TROCAS de trechos (cada âncora tem de aparecer 1 vez)
  e conferir o SHA-256 do resultado contra o arquivo novo do repositório (`sha256sum`). Só então `executeEdits` + "Deploy updates" + confirmar.
  27/12: depois do `executeEdits` ESPERAR ~3 s e ver a marca "M" ao lado do index.ts antes do "Deploy updates". Sem isso o painel publica o texto ANTIGO e diz que deu certo. Sempre recarregar e conferir o SHA-256 depois.
- Recarregar a página e conferir o SHA-256 de novo; depois testar a função no ar com dados de TESTE.

## Aplicativo de janela (Studio) que abre o site e fala com o PC — 18/11/2026
- Playwright `launchPersistentContext` com `--app=URL` (canal msedge → chrome → Chromium do motor; `ignoreDefaultArgs: ['--enable-automation']`).
- Ponte: `context.exposeBinding(nome, (origem, ...))` e NÃO `exposeFunction` — o binding recebe `origem.frame.url()`; libere por origem
  (telas locais = tudo; plataforma = lista curta; resto = recusa) e só o quadro principal. Botão/aviso nas páginas por `addInitScript`
  que confere `location` antes de fazer qualquer coisa.
- Conta: quem confere é a página da plataforma (`BWSync.cliente().auth.getUser()` dentro do `page.evaluate`); para o programa volta só
  id/e-mail/nome. O token nunca sai da página.
- Render sem mexer no site: `page.on('download')` pega o `*.bwreels.zip`, `saveAs` em projetos/, descompacta e chama o render; outros
  downloads vão para a pasta Downloads com aviso.
- Teste: plataforma simulada por um servidor só do teste (env BWREELS_SITE_TESTE) + um segundo servidor "de fora" para provar a recusa.

## Aplicativo: uso sem internet e conectores de IA do usuário — 18/11/2026
- Offline sem servidor local: `context.route('**/*')` → `route.fetch()` (rede primeiro, grava no disco) e, se falhar, `route.fulfill` com a
  cópia (`~/.bw-reels/offline` ou a cópia do pacote). Só GET; só a plataforma + lista de CDNs; pedidos com Range passam direto.
  Chave do arquivo: plataforma = caminho (o ?v= novo substitui o velho); CDN = hash da URL inteira. Janela com `serviceWorkers:'block'`.
  Teste: visitar online, `server.close()` + `closeAllConnections()`, abrir de novo; e uma página que só existe na cópia do pacote.
- Conector com chave do usuário: arquivo local só de chaves; `status()` devolve final da chave, nunca a chave; provedor simulado por env
  (BWREELS_VIDEO_TESTE) guarda o corpo do pedido para conferir o formato; resultado grande volta pela ponte em base64.
- Instalador: Inno Setup em pasta de usuário (`{localappdata}`, `PrivilegesRequired=lowest`) porque o app grava projetos e node_modules
  na própria pasta; `robocopy /XD node_modules` monta a pasta limpa antes de compilar.

## Atualização automática do app BW (19/11/2026)
- Site publica `downloads/app-versao.json` {versao, data, pacote, sha256, bytes, novidades[{titulo, texto, abrir}]} com
  `python3 docs/automacoes/publicar-app.py --pacote <pasta limpa> --novidades <json>` (zip e json saem juntos — sha sempre bate).
- App: `checar` (fetch no-store, 9 s) → aviso; `atualizar` recusa pacote fora do site e sha diferente, extrai, acha a pasta com motor/app.mjs,
  copia sem projetos/node_modules/instalador/site-offline, roda npm install se o package.json mudou, grava novidades-pendentes.json e reabre.
- Teste: servidor simulado servindo json + zip; pasta "instalada" falsa por BWREELS_RAIZ_ATU_TESTE e HOME de teste; conferir projeto do usuário intacto,
  pacote adulterado recusado, tutorial uma vez só.

## BW SKILL — publicar uma skill para os usuários (19/11/2026)
1. Copie a skill validada para `bw-reels-studio/bw-skills/bw-<nome>/SKILL.md` com `name: bw-<nome>`.
2. Troque por {{CAMPOS}} tudo o que é do dono (pastas, clientes, câmeras, LUTs, presets, marca) e ponha no topo a seção "Configuração deste usuário".
   Script de substituição + `grep` dos nomes do dono; o teste recusa os conhecidos.
3. Escreva `TUTORIAL.md` (o que pedir, como ela trabalha, limites) e a entrada em `bw-skills/catalogo.json` (campos por etapa: pastas | trabalho | marca;
   tipos pasta, texto, cor, escolha; `obrigatorio`, `padrao`, `vazio`, `padraoPC`).
4. `node motor/teste-app.mjs` → copiar para o pacote → subir VERSAO → `publicar-app.py` (a skill chega pela atualização do app).


## Animação por código com fundo de recorte (20/11/2026)
- `node motor/animar.mjs x.html --chroma verde` → página com `html,body{background:transparent}` + `[data-fundo]{display:none}`, print PNG com
  omitBackground, e o ffmpeg põe sobre `color=c=0x00B140` (overlay format=auto → yuv420p). `--alfa` = mesmo PNG → prores_ks 4444 yuva444p10le.
- Verde de broadcast 00B140 (não 00FF00 puro: menos "vazamento" na pele). Azul 0047BB, magenta FF00FF para animações que usam verde.
- Sombra grande e desfoque semitransparente viram mancha esverdeada no recorte: no modo recorte use contorno fino (`html.bw-recorte .card{…}`).
- Conferir: recortar de verdade (`chromakey=0x00B140:0.13:0.06,despill=type=green` sobre cor escura) e medir o pixel do fundo (deve sumir) e do
  cartão (deve continuar branco). Colisão de cor: matiz a menos de 28° da cor do fundo em pixels opacos de 4 quadros (> 0,5% = aviso).


## Estúdio de motion (20/11/2026)
- Motor (assets/motion-motor.js): `montar(palco, projeto, {recorte})` cria um div por item uma vez; `seek(t)` só muda transform/opacity/filter
  (e as partes vivas: contador, chat digitando, gráfico, régua, lupa, piso). Valor = keyframes (curva do ponto de chegada) ∘ entrada (p 0→1) ∘
  saída (mesmo efeito invertido) ∘ loop. Efeito próprio = {chaves:{dx,dy,s,r,o,b,rx,ry:[[p,v,curva]]}}; em p=1 tudo neutro (o editor força).
- Mesma saída em 3 lugares: prévia (montar no editor), aparelho (BWMotion.html → BWReelsCelular.gerar) e PC (o app monta o HTML com o motor local).
- Teste de exportar no aparelho: buscar o blob do link de baixar com fetch dentro da página → base64 → ffprobe + pixel do canto (fundo de recorte).


## Telas em movimento (20/11/2026)
- Transição "com a mídia dentro": para cada peça, `ctx.save(); transformar(peça); clip(polígono no lugar final); desenharCenaNova(); ctx.restore()` —
  a imagem anda junto com a peça (cacos, mosaico, tiras). Clip sem transformação = a peça só "revela" (persiana, cata-vento, círculo).
- Aleatório das peças com semente pelo id da cena (mulberry32) → o mesmo quadro sempre igual.
- Batida: energia RMS em blocos de 10 ms → diferença positiva (início de nota) → autocorrelação entre 60/180 e 60/70 s; cenas = 1, 2 ou 4 batidas.
- Exportar com filmagem: BWReelsCelular.gerar({desenhar: async (t, ctx, w, h) => { await videosNoTempo(t); BWTelas.desenhar(ctx, P, t, w, h, fonte) }}).
- Teste: imagens de cor lisa por cena → pixel do MP4 no meio de cada cena e no meio da transição (duas cores); WebM no Chromium de teste.


## Ferramentas no estilo Adobe + tela fixa (20/11/2026)
- `assets/bw-ferramentas.js`: `BWFerr.barra({el, alvos, ferramentas:[{id,tecla,nome,icone,dica}], aoTrocar})`, `BWFerr.atalhos({"ctrl+k": fn, "delete": fn})`
  (a função devolve `false` quando não fez nada, para a tecla seguir), `BWFerr.contexto(raiz, seletor, el => ({titulo, itens}))`,
  `BWFerr.menu(x, y, itens, titulo, porToque)`, `BWFerr.ajuda(titulo, linhas)`, `BWFerr.telaFixa({wrap, grade, palco, rola, some, aviso, aoMedir})`.
- Num editor novo: (1) carregar o arquivo antes do JS do editor; (2) no pointerdown da área de trabalho, olhar `BWFerr.atual()` antes de tudo
  (h = arrastar a rolagem, z = zoom no ponto, c = cortar no ponto, t = criar texto no ponto); (3) tirar o keydown antigo do editor.
- Onde já existe arrastar por "segurar o dedo" (Telas), o menu do celular é "segurar e SOLTAR sem mexer" tratado pelo próprio arrastar.
- Teste: teclas com `pg.keyboard.press` depois de `document.activeElement.blur()`; botão direito = `pg.mouse.click(x, y, button="right")`;
  segurar o dedo = CDP `Input.dispatchTouchEvent` touchStart → esperar → touchEnd; item de menu por texto exato/regex (um rótulo continha o outro).
- Tela fixa no PC: conferir com a tela do dono (1534×816) que a prévia não fica minúscula — título da página some, aviso vira toast, nome da
  ferramenta some abaixo de 1700 px; painel de baixo com no máximo 36vh.

## Ambientes PJ × PF (20/11/2026)
- **Provar que dois ambientes não se misturam:** antes de lançar no ambiente A, guardar o TEXTO de todas as chaves do ambiente B
  (`ks.map(k => localStorage.getItem('bw_' + k + '_v1') || '').join('§')`); lançar; comparar o texto de novo. Igual = nada cruzou.
  Vale para tela, agenda e função chamada direto (`__lanc.criar('casa_gasto', …)` na aba PJ tem de RECUSAR).
- **Testar página que exige login sem conta de verdade:** rota do Playwright devolve um supabase-js falso COM sessão e troca o bw-sync.js por um
  arquivo vazio só nessa página (senão a sincronia mexe nos dados locais do teste). Chart.js também é simulado (`window.Chart = function(){…}`).
- **Tirar um módulo de dentro de uma página gerada (pacote MOD):** recortar o trecho por texto num script, com `assert s.count(a) == 1` em cada
  troca; trocar as dependências (`MOD['core/…']`) por funções pequenas iguais; rodar `node --check`; depois os testes antigos do módulo.
- **Teste antigo de um motor que mudou de página:** servir pela rota do teste a página nova com um atributo trocado (agenda em modo "tudo")
  em vez de reescrever 34 checagens.

## App BW junto com o site (regra de 20/11/2026)
1. `unzip downloads/BW-Reels-Studio.zip` numa pasta de trabalho → mexer em motor/app.mjs (VERSAO, DESTINOS), app/index.html (cartões),
   motor/offline.mjs (PAGINAS), instalador.iss (AppVersion, UTF-8 com BOM), TUTORIAL.md.
2. site-offline.zip = todos os .html da raiz + assets/ (sem .mp4) + icons/ + materiais/capas/ + manifest.json, milhas.json, noticias.json, vfs_fonts.js + versao.txt.
3. Teste: `ln -s /opt/npm-tools/node_modules/playwright-core node_modules/playwright-core` e `node motor/teste-app.mjs`; apagar node_modules e
   projetos/motion-* antes de empacotar. O teste conta as ferramentas (.fer) e usa a versão atual em 3 linhas.
4. `python3 docs/automacoes/publicar-app.py --pacote <pasta> --novidades docs/automacoes/novidades-app-X.json`.
5. PC do dono: device_request_folder_access em ~/Videos/bw-reels-studio; device_commit_files em 2 chamadas (≤ 50 arquivos; .claude é recusado, tudo bem);
   computer use no Explorador (modo clique): Vídeos → bw-reels-studio → dois cliques em "5 - GERAR INSTALADOR EXE"; ~60 s depois o
   instalador\BW-Setup.exe muda de data (device_list_dir); device_stage_files traz o arquivo; `strings -el` mostra a versão.
   PERMISSÃO (dono, 30/11): o Claude gera o .exe sozinho a cada versão, sem pedir. Antes de gerar, conferir que os arquivos da versão NOVA
   já estão no PC (senão sai o .exe da versão anterior — sha igual ao publicado = nada novo).
   Tamanho do .exe estranho (24/12: 2,5 MB a menos)? Abrir o LZMA2 depois de `zlb\x1a` (lzma FORMAT_RAW, FILTER_LZMA2) e comparar o tamanho
   DESCOMPRIMIDO dos dois instaladores e se o site-offline.zip e o app.mjs novos estão lá dentro; o comprimido varia sozinho.
   Arquivo maior que 25 MB (site-offline.zip) não vai por stagedPath: SendUserFile dele → fileUuid → device_commit_files com fileUuid.
6. Tutorial em PDF: markdown → HTML → Chromium (page.pdf A4).

## Editor de vídeo estilo CapCut (21/11/2026)
- **Estudar um app de referência sem copiar:** ler a pasta instalada (DLLs, pastas de efeitos, modelos) para entender a ARQUITETURA, navegar
  nele por computer use para ver o COMPORTAMENTO (painel que muda com a seleção, camadas que nascem com o conteúdo, níveis de chroma) e
  escrever tudo de novo do nosso jeito. Nada de arquivo, ícone ou texto deles no site.
- **Efeito de imagem que precisa valer no celular:** shader WebGL + plano B em 2D com a MESMA conta (getImageData já vem sem pré-multiplicar);
  o teste desenha uma imagem de faixas, roda os dois e compara pixel a pixel (`BWCor._2d`, `BWChroma._2d`). Medir na prévia com
  `getImageData` num ponto de cada faixa; ponto em fração da tela (fx, fy), nunca em pixel.
- **Provar o tratamento de som:** sinal de teste no ffmpeg (`aevalsrc=0.03*sin(2*PI*50*t)+0.03*sin(2*PI*1000*t)`) → exportar duas vezes
  (cru e tratado) → `ffmpeg -af lowpass=f=120,volumedetect` (zumbido) e `highpass=f=500,volumedetect` (tom) → comparar a diferença tom−zumbido
  e o `max_volume`. O que o WebAudio faz na prévia sai igual no arquivo porque a gravação lê o mesmo nó MESTRE.
- **Painéis livres num editor novo:** passar o editor para `BWFerr.telaFixa({…, painelLer, painelGravar})` (opcional: `soltos`, `nomeRola`,
  `alturaPropria`); dar `data-bwf-nome` a cada painel; nunca apagar o painel inteiro com innerHTML (desenhar num corpo dentro dele).
  Teste: docs/testes/teste_paineis.py (esconder, ＋, descolar, arrastar, recarregar, encaixar, esticar pela beirada, altura de baixo, celular).
- **Janela para o 2º monitor:** `window.open` + `<video>` com `canvas.captureStream(30)` e botão de tela cheia na própria janela; o Playwright
  pega a janela com `ctx.expect_page()` e confere `video.srcObject.getVideoTracks().length`.


## Editor de vídeo: arrastar, camadas dinâmicas e prévia (22/11/2026)
- Teste com mouse REAL (docs/testes/teste_video_arrastar.py): `mouse.move/down` + vários `move` com 15 ms + `up`; Alt/Ctrl + rodinha com
  `keyboard.down("Alt")` + `mouse.wheel`. Toque pelo CDP (`Input.dispatchTouchEvent`): segurar 320 ms antes de mexer; para chegar a um alvo fora
  da tela, deixar o dedo parado na borda (vários touchMove no mesmo ponto) até o alvo aparecer, tirar o dedo da borda e só então medir o alvo.
- Coordenadas: pegar a caixa do alvo DEPOIS de qualquer scroll_into_view de outro elemento (no celular a biblioteca e a linha do tempo não cabem juntas).
- Arraste próprio na biblioteca: bloquear `dragstart` (imagens), engolir o clique logo depois de soltar, fantasma com pointer-events:none e
  escondido durante o elementFromPoint.
- Zoom da prévia só por CSS (`transform` com origem 0 0 no canvas, `overflow:hidden` no pai): getBoundingClientRect já devolve o tamanho com zoom,
  então as contas de arrastar o take na prévia continuam certas; o vídeo exportado e o captureStream não mudam.


## Layout de app por cima de um editor que já existe (22/11/2026)
- Não reescrever o editor: um módulo à parte (assets/ve-app.js) liga uma classe no <html> ANTES do editor carregar, espera o editor ficar pronto
  (__veProntoOk) e MOVE os elementos que ele já desenha para a casca nova (os ouvintes continuam valendo, porque o elemento é o mesmo); os botões
  da casca só fazem `document.getElementById(id).click()` nos botões antigos. Painel de ajustes em grupos: cada grupo com data-g e a folha esconde
  os outros por classe; MutationObserver no corpo dos ajustes refaz o filtro e a faixa de ferramentas quando a seleção muda.
- Agulha parada no meio: `#veRolo{padding:0 var(--meio)}` (o padding da direita conta na rolagem), laço de rAF que põe scrollLeft = T × PPS quando
  ninguém está rolando, e o scroll do dedo chama irPara(scrollLeft / PPS) (marcar a rolagem feita pelo código para não virar "dedo").
- Teste com toque de verdade (CDP Input.dispatchTouchEvent): tocar em parte VISÍVEL do elemento (botões fixos por cima), segurar 0,9 s para o menu,
  e checar com getClientRects + visibility que a folha mostra SÓ o grupo pedido.


## App BW com cara de software (22/11)
- Detectar o app nas páginas do site: o app injeta `window.BW_APP` antes de tudo (addInitScript); `modos.js` (no <head> de toda página) põe
  `html.bw-no-app` e o CSS some com `.so-web`. Teste local: `pg.add_init_script("window.BW_APP={versao:'x'}")`.
- Abertura sobre a tela: `.nucleo.cheia{position:fixed;inset:0}`; tirar a classe mostra o conteúdo por baixo (mesmo canvas, ResizeObserver refaz a medida).
- Globo de pontos sem biblioteca: `npm i world-atlas topojson-client d3-geo` numa pasta temporária, `geoContains(land,[lon,lat])` para cada ponto
  de uma esfera de Fibonacci de 7000, guardar só os índices em base36 com diferença (~4 KB) e refazer os pontos no navegador.
- Testes do app com a abertura: `goto(URL + '?r=' + Date.now() + '#pc')`.


## IA em níveis com reserva (bw-ia, 22/11)
- Cliente manda `nivel`; servidor percorre `CADEIAS[nivel]`; 401 = para na hora (chave); outro erro = próximo modelo; junta os motivos de TODOS no `detalhe`.
- Resposta traz `{texto, modelo, nivel, reserva}` → a tela mostra quem respondeu (evento `bw-ia-modelo`, BWIA.ultimo()).
- Publicar pelo painel do Supabase: ler o texto do editor (Monaco), comparar SHA-256 com o repositório, executeEdits com o texto todo, conferir SHA, Deploy updates, confirmar
  o aviso (às vezes o primeiro clique não pega: recarregar e conferir o SHA de novo).
- Teste com Playwright: `evaluate` de uma expressão que termina em função EXECUTA a função — use sempre `() => { … }`.


## Sonda antes de consertar "bug sem descrição" (22/11)
- O dono disse só "bugs ao adicionar mídia": escrever uma SONDA (docs/testes/_sonda.py, apagar depois) que faz todos os caminhos — importar vários tipos
  (vídeo bom, imagem, som, arquivo quebrado, .heic falso), tocar em cada item, PC e celular — e imprime o estado (MID, clipes, folha aberta, erros).
  O que pareceu "funcionar" no código (o clipe entrava) era bug de uso (a folha continuava aberta) e silêncio (arquivo que não abre).
- Testar um arquivo que o navegador não abre: 20 KB de bytes aleatórios com extensão .mp4/.heic.

## Layout de app no celular para um editor que já existe (22/11 — Motion, mesmo jeito do editor de vídeo)
1. Um arquivo `assets/<x>-app.js` que vem ANTES do editor: liga `html.<x>-app` (≤ 900 px ou toque ≤ 1180 px; `?layout=app|classico` para testes).
2. O editor expõe uma API (seleção, tocar, tempo, px por segundo, cortar/duplicar/apagar…) e dispara um evento quando a seleção ou o painel mudam.
3. A casca (grade com `grid-template-columns:minmax(0,1fr)`) EMPRESTA a prévia e a linha do tempo; as folhas emprestam o painel e filtram UMA seção
   (só as de cima: `:scope > .grupo`), devolvendo tudo ao lugar ao fechar.
4. Agulha parada no meio: `padding: 0 50%` na pista, `scrollLeft = T × pps` num rAF quando ninguém está rolando, e rolar = `ver(scrollLeft/pps)`;
   no editor, toda conta de ponteiro usa o início do tempo zero (borda + padding).
5. Toque: dedo em barra não escolhida ROLA (o editor sai cedo do pointerdown para toque); click escolhe; segurar = menu (BWFerr.contexto).
6. Teste com toque real (CDP Input.dispatchTouchEvent) a 390 e 820 px + PC; os testes de função antigos abrem com `?layout=classico`.

## Álbum 3D: cartões com foto/vídeo em 3D no canvas 2D (22/11)
- Motor = `assets/album-motor.js`. Cada MODELO é só `quadro(t, n, D, A, o)` → `{cam, pecas}`; modelo novo = um `mod({...})` na lista.
  Peça: `m` (índice da mídia; −1 = peça lisa com `cor`), posição/giro, `w/h` em unidades (lado MENOR da tela = 2), `curva`/`curvaY`
  (dobra), `tras` + `trasEixo` (verso com outra mídia), `uv` (pedaço da imagem — base dos efeitos em peças), `uvZoom`, `op`, `sombra`, `escuro`.
- Projeção normalizada: em z = 0 a escala é sempre 1, então `dist` só muda a FORÇA da perspectiva — para afastar/aproximar use `cam.zoom`
  (helper `A.fit(raio, o, k)`). Erro de 22/11: a colagem "abria" mudando dist e não mudava nada.
- Textura afim em células (2×2 plano, 10 colunas com curva) por TRIÂNGULOS; para não aparecer risco na diagonal, o recorte de cada triângulo
  é ALARGADO pela distância centro→lado (não raio do vértice). Sombra/luz NÃO vai triângulo por triângulo (dobra nas emendas = listras):
  cada peça é montada numa CAMADA do tamanho da tela, escurecida com `source-atop` célula a célula e colada com a opacidade dela.
- Conferir no olho: folha com 7 quadros por modelo (página com o motor + Playwright → JPG). 45 modelos revisados assim antes do teste.
- Teste `docs/testes/teste_album.py`: pixel da 1ª foto no centro do efeito de tela cheia, take de vídeo no 4º, todos os modelos desenhando com
  mídia, fundo de chroma no canto, MP4 gerado com a cor certa no tempo certo (ffprobe/ffmpeg).

## Arrastar com escolha (22/11 — editor de vídeo e Motion)
- Durante o arraste só MOSTRE (aviso com pointer-events:none). Ao soltar, guarde o estado do arraste (`a.ini`, `a.trOrig`, `a.keys`) e abra um
  painel com botões; só o clique aplica. Cancelar (Esc, toque fora depois de 250 ms) restaura o estado guardado.
- "Em cima" = sobreposição ≥ 60% do MENOR dos dois takes E o ponteiro dentro do outro take; abaixo disso, encostar (fim do vizinho ou antes dele, o mais perto que estiver livre).
- Ação escolhida → `tudo()` + `gravarHist()` na hora (um passo do desfazer).
- Transição pela agulha: procurar o take com `anteriorDe(c)` cujo `c.ini` está a ≤ max(0,12 s, 14 px) de T; marcar o ◆ no relógio (`marcarEmenda` só parado).
- Teste: `pg.mouse.down` + passos + `pg.mouse.up`, ler `#veDicaArr` ANTES do up, conferir que nada mudou, clicar `[data-esc=…]`, desfazer.

## Arquivos do usuário em bucket privado + página pública sem login (22/11)
- Bucket privado; o dono assina pelo SDK (`createSignedUrl`) — a regra de leitura dele precisa casar (bw_evento_meu).
- Visitante com link secreto: Edge Function com `SUPABASE_SERVICE_ROLE_KEY` (o próprio Supabase põe na função) confere o token na tabela,
  lista SÓ a pasta certa e devolve `createSignedUrls` de 1 h. Verify JWT desligado (a chave publishable não é JWT) — quem vale é o token.
- Criar função nova pelo painel: Edge Functions → Deploy a new function → Via Editor → `monaco.editor.getModels()[0].setValue(texto)` +
  conferir SHA-256 → nome → Deploy → Settings: desligar "Verify JWT" e Save.
- Endereços públicos antigos guardados nos dados: não migrar; o leitor (`urlSegura`) reconhece o formato e troca por link temporário.
- Teste no ar: subir arquivo de TESTE numa pasta registrada, conferir público=400, assinado=200, função com token=200 e token falso=404, e apagar tudo.


## Modelos de Reels a partir de referências (22/11)
- Assistir as referências em FOLHAS DE QUADROS (`ffmpeg -vf "fps=20/D,scale=144:-1,tile=10x2"`) e listar os FORMATOS que se repetem
  (terminal digitando, passo com ícone, painel, catálogo, Comenta PALAVRA) — o modelo é o formato, não o vídeo.
- Tipo novo de cena = um `case` no plano.mjs (Studio) + CSS no html.mjs + regra no validar.mjs + campos na aba CENA (reels.js/reels.html,
  inclusive na lista de ouvintes) → `python3 motor/gerar-motor-web.py assets/reels-motor.js` → `node motor/exemplos-web.mjs <site> ids…`.
- Digitação determinística: span monoespaçado com `max-width: calc(var(--p) * var(--n) * 1ch)` e tween de `p` (nada de setInterval).
- Revisar cada exemplo numa folha de quadros ANTES de publicar (pegou o feixe por cima do título e o pico falso do gráfico).
- Álbum com peças coplanares (livro): `sobre`/`nivel` na peça para a ordem de pintura não depender da média de profundidade.


## Instalar IA de terceiros no PC do usuário (receita que funcionou — gerador 3D, 22/11)
1. Etapas gravadas em disco (estado.json) que RETOMAM; log real de cada comando na tela; faixa vermelha com o motivo + COPIAR O LOG.
2. Achar programas fora do PATH (pastas padrão) e usar o caminho real; FAIXA de versão (não só mínimo); recusar a versão da loja (WindowsApps).
3. Ler a ÁRVORE do repositório do modelo antes de restringir o download (o pipeline carrega mais pastas que o checkpoint principal).
4. Biblioteca que o projeto não fixa = PINOS em GRUPO num comando só, aplicados depois do `pip install -e .`; o TENTAR DE NOVO refaz a etapa dos pinos.
5. Diagnóstico separa erro de VERSÃO (ImportError/cannot import name) de erro de REDE (ConnectionError, Max retries, Failed to resolve).
6. Aviso de dependência do pip não é falha: o teste de prova no fim é quem decide.


## Biblioteca de modelos + animação em canvas (convites, 22/11)
- Modelo pronto = combinação de opções da própria ferramenta (sub, estilo, paleta, par de fontes, caixa, animação). Miniatura: trocar o estado global
  por um instante, chamar o MESMO render com dados de exemplo e devolver no `finally`; pintar as miniaturas aos poucos (setTimeout entre uma e outra).
- Animação: tudo depende só de t (pseudoaleatório por índice `h(i)`, nunca Math.random); camadas "fundo" (atrás do texto) e "frente".
- Laço da prévia em requestAnimationFrame, pausado com a aba escondida e durante a geração do vídeo; nada de gravar() por quadro.
- Vídeo: `BWReelsCelular.gerar({desenhar(t, ctx, w, h){ ctx.drawImage(render(w,h,t),0,0) }})`; teste confere ffprobe + 2 quadros diferentes.
- Revisão no olho: folha com TODOS os itens/efeitos e TODAS as miniaturas antes de publicar (achou a lua com contorno de círculo inteiro e o rodapé escuro nos modelos claros).


## Biblioteca integrada entre ferramentas (22/11)
- Uma ferramenta que reaproveita o acervo das outras (personagens, objetos, desenhos) lê pelas APIs já existentes (BWPersonagensProntos,
  BWConviteAnim, BWPersonagens, BWCriacoes) e copia a imagem para data: no aparelho (canvas; crossOrigin "anonymous" nas do Supabase).
  Assim o projeto não depende de endereço de fora (vídeo no aparelho e app do PC sem internet).
- A aba inicial não pode carregar nada de fora; teste com as imagens do Supabase SIMULADAS (PNG local com Access-Control-Allow-Origin).
- Item animado novo: teste que monta, vai a t=0,05 e t=1,6 e compara o innerHTML (parado = erro) + folha de quadros para conferir o desenho.


## Mídia pesada no navegador sem travar (22/11)
- Elemento de mídia só para ler (duração/capa): criar → ler → `pause(); removeAttribute("src"); load()` SEMPRE (sucesso, erro e prazo).
- Contar players vivos no teste: gancho no setter `HTMLMediaElement.prototype.src` + `removeAttribute` (init script do Playwright).
- Linha do tempo: criar o <video> do clipe só perto da agulha e soltar quando fica longe; exportação anda no tempo e o pool acompanha.
- Codec pelo arquivo: ler 4 MB do começo e do fim (Blob.slice) e procurar hvc1/hev1/avc1/av01/apcn.
- Próximo nível (para arquivos de qualquer câmera): PROXY 720p H.264 gerado pelo ffmpeg no app BW do PC (NVENC), edição com o proxy e
  exportação com o original.

## Prévia leve no editor de vídeo (22/11/2026)
- Canvas da prévia em tamanho reduzido (≤ 1280 px no lado maior) enquanto se edita; tudo desenhado em % de W/H, então só a nitidez muda.
- Antes de exportar/salvar quadro: `tamanhoReal(true)` (redimensiona e redesenha na hora); no fim (e em todo retorno de erro) `tamanhoReal(false)`.
- Tamanho do projeto = `tamReal()`; `cv.width` é o da prévia. Teste: projeto 1450×2000 → prévia ≤ 1280 e tamanhoReal(true) = 1450×2000.
- Mais leve ainda = PROXY (cópia 720p feita fora do navegador, ex.: `ffmpeg -hwaccel cuda -i in.mp4 -vf scale=-2:720 -c:v h264_nvenc -preset p1 -c:a copy proxy.mp4`).

## Proxy, exportação profissional e "a tela é o assunto" (22/11/2026)
- PROXY no navegador: `<video>` escondido tocando a 1,5–2× + `requestVideoFrameCallback` → canvas → `VideoFrame` → `VideoEncoder` (H.264, quadro-chave a cada 0,5 s,
  esperar `encodeQueueSize` baixar) → mux MP4 do reels-celular; som por `decodeAudioData` (≤ 1,5 GB) → `AudioEncoder` AAC, com Opus de reserva. Editar = proxy;
  exportar = original (soltar os `<video>` e reabrir com o arquivo), no tamanho do preset, e voltar. Teste: ffprobe do proxy + do arquivo exportado.
- Janela de exportar: presets em tabela (resolução pelo lado curto, fps, Mbps, AAC); codecs pelo `MediaRecorder.isTypeSupported`; WAV pelo MESTRE (ScriptProcessor,
  RIFF 24 bits); sequência de imagens = andar T, esperar os `seeked`, `toBlob`, gravar na pasta (File System Access) ou num .zip com JSZip de CÓPIA LOCAL carregado só ali.
- Seções com seta numa ferramenta nova: `BWDobras.agrupar(coluna, ".titulo", "prefixo_", ["seções_fechadas"])` + `BWDobras.todas(coluna, true|false)` nos botões
  ABRIR/FECHAR TUDO; caixa redesenhada por innerHTML → `data-seta-livre` e `BWDobras.aplicar(caixa)` depois de desenhar.
- Tela fixa + painéis: `BWFerr.telaFixa({wrap, grade, palco, rola:[], painelLer, painelGravar, aoMedir})`; dar `data-bwf-nome` ao painel; aoMedir ajusta o canvas pela
  altura do palco. O painel escondido já vira BORDA e há ⛶ SÓ A TELA (Tab).

## Ler o som de um vídeo grande sem carregar o arquivo (22/11/2026)
- MP4/MOV: achar o `moov` pulando caixas pelo cabeçalho (16 bytes por blob.slice), ler só o moov; na trak com hdlr "soun": stsd (formato, canais,
  bits, taxa; v1 +16 bytes, v2 com taxa float64 e flags), stsz/stsc/stco|co64 → lista de pedaços (início, bytes); elst → pular o aquecimento.
- PCM: DataView com a ordem certa (twos/in24/in32/fl32 = big-endian salvo caixa enda; sowt = little; ipcm = pcmC). QuickTime v0 com stsz=1 → bytes =
  quadros × bytes por quadro. AAC: AudioDecoder com description = ASC do esds (tag 5), um EncodedAudioChunk por amostra.
- Ler em blocos juntando só pedaços quase colados (< 64 KB); conferir contra `ffmpeg -f f32le` (mesmas amostras) e medir quanto do arquivo foi lido.


## Rolagem presa e conteúdo inalcançável (22/11)
- `python3 docs/testes/teste_rolagem.py [paginas...]` — todas as páginas em 1280 (rodinha) e 390 (dedo pelo CDP). Acusa: erro ao abrir, elemento visível
  abaixo da tela sem rolagem que chegue nele, lista com overscroll 'contain' dentro de outra que rola, caixa que não anda com o gesto no MEIO dela.
- Conta se o gesto funcionou somando o scrollTop de TODOS os elementos + scrollY (uma folha/modal por cima da página também conta como "rolou").
- Validar o detector: rodar com o arquivo ANTIGO (`git show HEAD:arquivo > zz_antigo.html`) e ver a falha aparecer; apagar o zz_ depois.
- Folhas/menus que só abrem com toque não aparecem na varredura: o teste da ferramenta abre a folha e arrasta o dedo EM CIMA das miniaturas.
- Bateria inteira: um teste por vez (vários usam a mesma PORTA); o app BW precisa de `ln -s /opt/npm-tools/node_modules/playwright-core node_modules/`
  no pacote (teste_motion usa o motor do pacote) e, no fim, apagar node_modules e projetos/motion-*.

## Testar no aparelho de verdade (22/11)
- Mandar o dono abrir **Configurações → 🩺 TESTES E SOLUÇÕES** e tocar em ▶ TESTAR TUDO; ele copia o relatório (ou ENVIAR → aparece em bw_feedback, tipo
  Problema, texto começando com "[TESTES E SOLUÇÕES]"). Para checar uma página nova lá dentro: entrar na lista FERR do assets/testes.js.
- Gancho de erro: modos.js (1º script de toda página) avisa window.parent.__bwDiag quando a página está num iframe da teste.html.
- Validar a própria página: docs/testes/teste_testes.py cria uma página com defeito de propósito (zz_diag_ruim.html) e confere que tudo é acusado.

## Um componente só para o ecossistema (23/11/2026)

Quando o dono diz "padroniza isto em tudo", a receita que funcionou:

1. **Contar quantos existem hoje.** `grep -oh "\.[a-z0-9-]*aviso[a-z0-9-]*\|\.[a-z0-9-]*toast[a-z0-9-]*" *.html assets/*.css | sort -u`
   achou 18 classes; depois, um script que lê o CSS e marca quais são `position:fixed` separou os 8 **flutuantes**
   (aviso de ação) das 10 **mensagens de formulário** (ficam ao lado do campo). São coisas diferentes: só os flutuantes
   viram componente único; as mensagens ganham uma classe padrão (`.bw-msg`) para quem for escrever campo novo.
2. **Escrever o componente num arquivo que TODA página já carrega** (layout.js + brightway.css), com API curta
   (`BWAviso(t)`, `.erro(t)`, `.fechar()`, `ms = 0` para ficar). Cores pelas variáveis dos modos (`--m-card`, `--m-txt`,
   `--m-ok`, `--m-erro`) — senão o componente não acompanha os 28 modos de aparência.
3. **Não apagar a função local da ferramenta: fazê-la delegar.** `function aviso(t, erro) { BWAviso(t, erro ? "erro" : ""); }`
   em uma linha. Nenhuma chamada muda de lugar, o risco é mínimo e o teste confere que o corpo chama o BWAviso.
4. **Caçar o conteúdo ruim junto com a forma.** O print do dono mostrava o texto cortado: 21 avisos passavam de 85 letras
   (um tinha 150). `re.finditer(r'(?:aviso|toast)\("([^"]{86,})"', s)` acha todos; cada um virou frase curta.
5. **Travar com o vigia E com teste.** Vigia: recusa `function aviso/toast` que crie elemento ou se esconda por setTimeout
   sem passar pelo BWAviso, e recusa aviso com mais de 85 letras — e a prova de que o vigia pega: estragar o arquivo de
   propósito, rodar, conferir a reclamação e restaurar. Teste (`docs/testes/teste_aviso.py`): mede no navegador que a caixa
   fica a menos de 40 px do centro, que `elementFromPoint` no meio dela NÃO devolve o aviso (não bloqueia o toque),
   que some sozinho, que o `⏳` fica, e que nenhuma ferramenta mostra o aviso antigo.
6. **Consertar os testes que liam o elemento antigo**: `grep -l "ve-aviso\|ag-toast\|…" docs/testes/*.py` — quatro testes
   apontavam para o id/classe velhos; trocar por `#bwAviso` no mesmo commit (regra 193).

Armadilha: classe de ESTADO não serve para destacar botão. `＋ IMPORTAR` usava `.on` (verde de "ligado") e `NOVO` usava
`.perigo` (vermelho) só para chamar atenção — no meio dos botões grafite pareciam outro aplicativo. O destaque é `.pri`.

## Análise de segurança — CSP, selo de integridade e bibliotecas (23/11/2026)
1. **Achar bibliotecas com falha**: listar todo `cdn.jsdelivr.net/npm/<pacote>@<versão>` do site; para cada uma, procurar o CVE da versão (pdf.js,
   node-forge, xlsx eram os pontos fracos). `npm i` das versões novas numa pasta de trabalho + `npm audit` = 0.
2. **Selo (SRI)**: sha384 do arquivo do TARBALL do npm (`base64(sha384)`); no navegador do dono, `fetch` do endereço do CDN + `crypto.subtle.digest`
   para provar que é o MESMO arquivo e que vem com `access-control-allow-origin: *`. Arquivo `.min.js` que não existe no pacote é gerado pelo jsDelivr
   (bytes podem mudar) → usar o que existe. Fixar `@2` numa versão exata: comparar o hash de `@2` com o da versão exata (iguais = nada muda hoje).
3. **CSP**: levantar os hosts de fetch/import/worker/modelos (grep de `https://` em fetch/import/src + modelAssetPath/langPath + o que as bibliotecas
   buscam sozinhas: Transformers.js → huggingface.co e *.hf.co; Tesseract 5 → tessdata.projectnaptha.com; MediaPipe → storage.googleapis.com).
   Testar com `document.addEventListener('securitypolicyviolation', …)` no add_init_script em TODAS as páginas (o bloqueio acontece antes da rota
   do Playwright, então dá para ver mesmo com a rede abortada) + a varredura + os testes das ferramentas com mais recursos de fora.
4. **Banco ao vivo (dono logado no navegador do app)**: SQL Editor do Supabase → `setValue` no monaco + Run; conferência de RLS de todas as
   tabelas (pg_class.relrowsecurity + pg_policies). Teste de visitante: fetch cru só com a chave publishable em página SEM sessão.
5. Pacote do app: só os arquivos que mudaram + site-offline.zip; o teste do motor do PC precisa de BW_STUDIO apontando para a cópia com
   node_modules (symlink do playwright de /opt/npm-tools — o npm baixa uma versão cujo navegador não está instalado aqui).

## Editor de vídeo de mesa: efeitos, cor em nós, qualidade parado, placa, trecho (23/11/2026)
1. **Efeito com movimento**: guardar a força como função do tempo do take (fixo/entra/sai/pulsa/chaves) e desenhar a curva com a agulha em cima.
   Teste = PIXEL no começo e no fim do take (sem cor no começo, mais vivo no fim), não "o botão respondeu" (teste_video_efeitos.py).
2. **Cor em nós (WebGL)**: um passe por nó, alvo de 16 bits quando `EXT_color_buffer_float` existe; a cadeia vai de "in" até "out" seguindo as
   ligações (nó solto não entra). Testar a CONTA de cada nó no pixel (teste_cor_nos.py). CRIAR LUT = passar a tabela neutra (N·N × N) pelos
   mesmos nós e ler de volta — `readPixels` vem de baixo para cima. Conta-gotas lê a imagem ANTES do nó de balanço.
3. **Qualidade total parado**: ~0,5 s sem mexer → canvas no tamanho real + player à parte com o ORIGINAL (solto ao sair). Teste com um proxy FALSO
   de outra cor: parado mostra a cor do original, tocando mostra a do proxy (teste_video_nitido.py). Variável usada no 1º desenho vai no topo do arquivo.
4. **Placa de vídeo**: navegador = WebGL `WEBGL_debug_renderer_info` (nome), `mediaCapabilities.decodingInfo().powerEfficient` (leitura),
   `VideoEncoder.isConfigSupported({hardwareAcceleration:"prefer-hardware"})` (gravação); placa REAL = app BW (`nvidia-smi`). Se o navegador
   está na integrada e o PC tem dedicada: no app, gravar `HKCU\Software\Microsoft\DirectX\UserGpuPreferences` (valor = caminho do .exe do Edge/
   Chrome, dado `GpuPreference=2;`) — é a mesma chave da tela "Elementos gráficos", sem administrador; achar o .exe por `App Paths` no registro +
   pastas padrão. Fora do app: link `ms-settings:display-advancedgraphics`. A janela do app nasce com `--force_high_performance_gpu`.
   Conferido no PC do dono (RTX 3050 Laptop): depois do toque e de reabrir, o painel disse TUDO OK com a NVIDIA.
5. **Trecho I/O na exportação**: uma função só (`trecho()`) devolve [entrada, saída] ou null e TODA saída (vídeo, áudio, imagens) usa ela.
   Teste confere o ARQUIVO no ffprobe (duração do trecho, cor certa no 1º e no último quadro).
6. **Atalhos**: a lista do BWFerr.atalhos é separada por vírgula → vírgula e ponto se escrevem "virgula" e "ponto".

## iPhone: travar o gesto de voltar pela borda (24/11/2026)
- Sintoma: "clicando um pouco mais forte, a tela vai para o lado". É o gesto de voltar/avançar do Safari, que começa na borda. overscroll-behavior,
  corpo fixo e touch-action não pegam esse gesto.
- Receita: `BWFerr.travarBorda({so: "classe-do-html"})` na casca de app. touchstart em capture com passive:false; dedo a ≤ 24 px da borda →
  preventDefault. Toque curto (≤ 12 px, ≤ 700 ms) volta como `new MouseEvent("click", {clientX, clientY, bubbles})` no alvo original (não use .click():
  ele chega com 0,0 e quebra quem compara a posição). Deixe de fora input/textarea/select (o iPhone só abre o seletor de arquivo com o dedo direto).
- Teste: toque CDP (Input.dispatchTouchEvent) a 6 px da borda e espiar `defaultPrevented` num ouvinte de window em bolha; botão de teste na borda
  conta cliques (1 só); arrasto a partir da borda = 0 cliques; meio da tela e campo na borda = não cancelados (docs/testes/teste_borda.py).
- Limite: a barra de baixo (ir para a tela de início) é do sistema. Para travar tudo durante uma gravação: Acesso Guiado do iOS.

## Arrastar algo que redesenha o próprio alvo (24/11/2026)
- Sintoma: arraste de toque que para depois do 1º movimento (régua que estica a linha do tempo). Causa: o handler muda a altura das camadas, o editor
  redesenha a régua com innerHTML, e os touchmove seguintes ficam presos ao nó removido — não sobem nem para o document.
- Receita: pointer events no contêiner estável (#veRolo) com setPointerCapture assim que a direção é decidida; um touchmove em capture no mesmo contêiner
  só para impedir a rolagem própria (faixaFirme). Teste: toque CDP com 8 movimentos e conferir a altura FINAL, não só a primeira mudança (docs/testes/teste_regua.py).
- Toque duplo como botão direito: contextmenu sintético 30 ms depois do 2º toque (docs/testes/teste_toque_duplo.py confere que o menu abre e nada foi escolhido).

## App do PC como programa (Electron) sem jogar fora o app antigo (24/11/2026)
- Separe o NÚCLEO (ações, downloads, avisos, atualização) da janela: `criarNucleo(o)` recebe `paginas()`, `fechar()`, `relancar()` e trabalha com
  um "pg" que tem evaluate/goto/url/waitForSelector/waitForTimeout. A Page do Playwright já serve; no Electron, um adaptador do webContents
  (`executeJavaScript('(' + fn + ')(' + JSON.stringify(arg) + ')', true)`, `loadURL` engolindo ERR_ABORTED).
- Download no Electron: `item.setSavePath(temp)` na hora; o `saveAs(alvo)` espera o `done` e copia.
- Testar aqui: `npm i electron` (o postinstall baixa do GitHub; se não vier, `node node_modules/electron/install.js`), `xvfb-run -a node motor/teste-electron.mjs`
  com Playwright `_electron.launch`. Navegação dentro de `evaluate` derruba o contexto: dispare com `.catch(() => {})` e espere o `waitForURL`.
- Python que recorta texto com `s.index(a):s.index(b)`: confira que `b` vem DEPOIS de `a` (o "ligado = true" do topo veio antes e o replace de ''
  encheu o arquivo inteiro). Recorte sempre com `s.index(b, ia)`.

## App Android com Capacitor sem copiar o site (24/11/2026)
- Projeto em `docs/app-android` (Capacitor 8.6): `server.url` aponta para o site no ar; `appendUserAgent "BW-Android/1.0"` deixa o site saber que está no app
  (modos.js carrega `assets/bw-android.js`: some `.so-web` e o login Google; `<a download>` com blob:/data: vira arquivo no cache + COMPARTILHAR).
- O .apk é montado no GitHub Actions (`.github/workflows/android.yml`) — aqui a rede recusa SDK/Gradle/Maven. Push de workflow funciona; a API de Actions
  (segredos, execuções) é recusada pelo proxy: segredos são cadastrados pelo dono no navegador.
- Sem internet: `montar-offline.py` copia o site + bibliotecas de CDN (`cdn.json`, nomes por hash: URL sem extensão colidia com pasta) para `assets/offline`;
  `BwClient` (subclasse de BridgeWebViewClient) só entrega a cópia quando o ConnectivityManager diz "sem rede" e injeta o Capacitor por reflexão (`jsInjector`).
- Assinatura: sem `BW_KEYSTORE_B64`/`BW_KEYSTORE_SENHA` cada build usa a chave de teste da máquina → atualizar exige desinstalar. Chave gerada com keytool
  (RSA 4096, alias bw, 100 anos); a cópia do dono fica em `Vídeos\bw-reels-studio\CHAVE-ANDROID` (fora do instalador: /XD no GERAR-INSTALADOR e FORA no publicar-app).
- Teste: `docs/testes/teste_android.py` (Capacitor simulado: classe bw-android, Google escondido, blob de 7 MB gravado em 3 pedaços iguais, Share chamado).

## Programa BW (Electron) vira o principal (24/11/2026)
- O npm pode trazer `node_modules/electron` SEM `dist/` (download do postinstall falhou calado): rodar `node node_modules/electron/install.js` direto.
- Troca de principal sem quebrar ninguém: o atalho de sempre (BW-REELS.bat) abre `programa\BW.exe` quando existe; senão abre o antigo e monta o programa por trás.
  `--classico` abre o antigo. Ao conferir no PC do dono, procure o BW.exe pelo `computer_list_apps`/`resolve_access` (dá o caminho real) — ele estava em
  `Vídeos\bw-reels-studio\programa`, não na cópia instalada em AppData.


## Integrar ferramentas no editor de vídeo de forma LEVE (24/11)
- Regra: dentro da linha do tempo, tudo é DESENHO DIRETO NO CANVAS do editor, cada quadro só de t. Nunca montar HTML por quadro (foreignObject do
  BW Reels é pesado) — o motion foi refeito em canvas (assets/ve-motions.js, ~0,5–0,8 ms por quadro em 540×960, medido no teste).
- Item novo = tipo "elemento" com prefixo no `el` ("mo:", "cv:", "cvfx:", "emo:") → um ramo em desenharElemento + um cartão na biblioteca (data-arr "l:<el>").
  Transição de outra ferramenta = chave nova em TRANS ("tl:<id>") que renderiza A e B em buffers trocando o `cx` por um instante.
- Miniaturas: desenhadas UMA vez (cache em memória) — a biblioteca não anima à toa.
- Folha de quadros de todos os modelos antes de publicar (pegou "1.500" virando "2" e etiquetas cortadas nas bordas).
- Antes de criar id novo, grep no HTML da página (regra 96): alQtd já existia no Álbum 3D.

## Segurança de site estático no GitHub Pages (25/11/2026)
1. **Sem cabeçalhos**: GitHub Pages não deixa mandar X-Frame-Options, HSTS nem CSP por cabeçalho; no <meta> o navegador ignora frame-ancestors,
   sandbox e report-uri. Clickjacking = bloco anti-moldura no <head> (style que esconde o html + script que só mostra se `self===top` ou se
   `top.location.origin===location.origin`; senão tenta `top.location.href = location.href`). Vem logo depois da CSP, antes de tudo.
2. **Teste de verdade**: dois servidores (127.0.0.1 = o site, localhost = "o golpista" com um <iframe> do site) → a página fica `display:none` no quadro
   de fora e no quadro com sandbox; aparece sozinha e num quadro do mesmo site; o servidor de fora registra o Referer (deve ser só a origem). O Chrome
   bloqueia o pulo da aba de quadro de fora sem gesto do usuário — por isso o que protege é a página ficar EM BRANCO (docs/testes/teste_moldura.py).
3. **security.txt**: `.well-known/security.txt` com Contact, Expires (≤ 1 ano), Preferred-Languages, Canonical, Policy; o Jekyll do Pages pula pasta com
   ponto → `_config.yml` com `include: [.well-known]`. Vigia confere o Expires.
4. **Mesma origem**: tudo em `usuario.github.io/<repo>/` é o MESMO site para o navegador (localStorage e sessão juntos). Antes de pôr script de fora
   (analytics, chat) em qualquer repositório desse usuário, lembrar que ele lê a sessão da plataforma.
5. **App BW depois de outra sessão**: partir SEMPRE do pacote publicado (`unzip downloads/BW-Reels-Studio.zip`), nunca da cópia local — conferir
   `downloads/app-versao.json` antes de subir a versão.



## Conferência automática do vídeo pronto (25/11/2026)
- ffmpeg faz quase tudo: `freezedetect=n=0.001:d=1.5` (parado), `blackdetect=d=0.4:pix_th=0.08` (preto; pular em vídeo com alfa),
  `volumedetect` (mudo: mean < −60 dB), `ebur128=peak=true` (ler o bloco Summary: I em LUFS e Peak em dBFS do pico real), `silencedetect=n=-50dB:d=2`.
- Texto em HTML: `document.createRange().selectNodeContents(noDeTexto).getBoundingClientRect()` dá a caixa da LETRA (não do bloco).
- Contraste sem adivinhar o fundo: estilo temporário `*{color:transparent!important;text-shadow:none!important}`, foto do quadro, cor MEDIANA
  da área do texto × cor da letra pela fórmula do WCAG; tirar o estilo depois. Avisar abaixo de 3:1 (texto normal) ou 2:1 (texto grande).
- Teste = arquivos com defeito de propósito (ffmpeg lavfi: testsrc2, color=black, sine com volume, anullsrc, loudnorm=I=-14:TP=-2) + um certo que passa limpo.

## Decupagem com IA de vídeo (Gemini) sem mandar o arquivo original (25/11/2026)
- Cópia leve no navegador: `BWProxy.fazer(blob, {curto:360, kbps:220, somKbps:48, qps:2, velocidade:4})` — o vídeo toca a 4× e só 2 quadros por
  segundo são codificados (o Gemini amostra 1 q/s); 12 s de 1080p viraram 147 KB. Corpo cru `Content-Type: video/mp4` na Edge Function
  (sem base64 no aparelho); a função converte com `encodeBase64` do jsr:@std/encoding.
- API que muda de nome: lista de modelos + dois endereços, texto lido por `output_text` / `candidates[].content.parts[].text` / passo
  `model_output` (sem pegar o texto do PEDIDO, que vem em `input`); resposta sem JSON = próximo modelo; todos falharam = motivo de cada um.
- Testar ajudantes de Edge Function no Node 22: recortar o trecho entre marcadores do .ts e rodar com `node --experimental-strip-types`.
- Teste no navegador: rota simulada guarda o CORPO enviado → ffprobe confere tamanho, quadros por segundo e som da cópia; recusar o confirm = 0 envios.

## Chave de IA da própria pessoa, só no aparelho (MINHAS IAS, 25/11/2026)
- Guardar: `localStorage["ui_minhas_ias"] = {dono: <id da conta>, cf:{conta,token,usar}, gemini:{chave,usar}}` — `ui_` não entra no cofre por conta
  nem na sincronia (bw-sync só mexe em `bw_*`); o campo `dono` impede outra conta do mesmo aparelho de usar a chave.
- Usar: a ponte lê a chave (só `getItem`) e manda num CABEÇALHO (`x-bw-cf-conta/x-bw-cf-token`, `x-bw-gemini`); a Edge Function valida o formato,
  usa só naquele pedido, pula o contador do limite e devolve `sua:true`. Erros próprios: `chave_sua` (401/403 do provedor) e `cota_sua`.
  Cabeçalho novo precisa entrar no `Access-Control-Allow-Headers` (senão o preflight barra e parece "sem internet").
- Conferir a chave: `{ping:true, testar:true}` logado. Cloudflare: `GET /accounts/<id>/tokens/verify` (token de conta) e `/user/tokens/verify`;
  sem ID, `GET /accounts` — se o token enxerga UMA conta, o ID vem dali (a pessoa cola só o token). Google: `GET /v1beta/models?pageSize=1`.
- Formato aceito: ASCII visível 20–400 (as chaves novas do Google, de 28/05/2026, não começam necessariamente com AIza).
- Automação sem pedir permissão: colar no campo (`paste`) já conecta; `navigator.clipboard.readText()` só no toque do 📋 COLAR; ao voltar da aba
  do provedor (`focus`) o botão COLAR acende.
- Publicar Edge Function pelo painel: push do index.ts primeiro, depois no editor `fetch(raw.githubusercontent…/<commit>/…)` → `executeEdits`
  (não colar base64 gigante). O botão de confirmar do diálogo vem do `find("Deploy updates")` (o 2º) — clicar por coordenada de screenshot
  reduzida errou o botão e NADA foi publicado; sempre recarregar e conferir o SHA-256 do código no ar.

## Tutoriais com demonstração animada (25/11/2026)
- Catálogo em `assets/tutoriais.js` (TUT): cada passo tem `tela {app: bw|site|sistema, titulo, topo, aba, itens, alvo, campo, abre: aba|topo|item, folha}`;
  o player desenha um CELULAR (iPhone com ilha e barrinha / Android com furo e ◁ ○ ▢; escolha em ui_tut_aparelho) e roda a sequência:
  tocar o campo → teclado sobe → digita; tocar MAIS/⋯/item → folha sobe → dedo ARRASTA a lista (translateY no .tf-rolo, dedo junto) → toca o alvo.
  Posição do dedo = getBoundingClientRect do alvo relativo à .tf-tela; cada animação tem um `run` e para se outro passo começar.
  Tutorial novo = um item; `conectar:"cf"|"gemini"` embute o painel de verdade (`<div data-mia>`); `video` aceita gravação MP4 nossa.
- Tela de site de terceiros = desenho GENÉRICO com o texto do botão (sem logo nem cópia da interface); passos conferidos na documentação oficial do dia.
- Teste: `docs/testes/teste_tutoriais.py` (funções simuladas; sessão simulada por `ctx.add_init_script` — a ÚLTIMA adicionada vale; limpar
  localStorage só uma vez com flag em sessionStorage, senão cada navegação apaga a chave).

## Tutoriais com as TELAS DE VERDADE + narração (25/11/2026)
- Dono: "faça o tutorial fiel às páginas, tudo tem que ser como o real" + "narração dinâmica com fundo musical baixo" + "sempre dizer: Olá, sou seu assistente virtual, vou te ensinar a…".
- **Fotos**: `python3 docs/tutoriais/capturar.py [id …]` abre cada página em 390 × 766 (UA iPhone, toque), logada numa conta de EXEMPLO (stub do supabase com sessão;
  dados = SEED da Produtora Exemplo do manual; `_sem_sri` tira o selo de integridade só no servidor local) e segue o ROTEIRO de cada passo
  (`ROTEIROS[id][índice do passo]`): `toque`/`rolar`/`digita` fotografam ANTES da ação e guardam o retângulo do alvo (`r` em px de 390);
  `abrir`/`clique`/`arquivo`/`js`/`espera`/`esperasel`/`clipboard`/`tecla`/`talvez` não fotografam. Sai WEBP em assets/tutoriais + quadros.js
  (gravado depois de CADA tutorial — se um quebrar, os outros ficam). IAs SIMULADAS na rota (bw-ia-video devolve trechos, bw-ia-imagem uma
  foto tingida, "testar" conecta); diálogos aceitos sozinhos; takes = assets/reels-exemplos/*.mp4 (nossos).
- **Revisar** sempre numa folha de contato (todas as fotos de um tutorial com o alvo em vermelho): achou 3 bugs de verdade (botão principal
  invisível no PRETO E BRANCO em MINHAS IAS; "toque de novo para entrar" não existe no celular — um toque já entra; COLAR sem permissão de
  área de transferência mostra erro).
- **Exemplo = resultado real** (regra 236): o texto do passo, a mídia e a resposta da IA simulada contam a MESMA história. Para IA de
  imagem: gerar uma vez, na conta ADM, a pessoa inventada (`BWFotosNuvem.editar(null, prompt, w, h, {modo:"pers"})`) e o resultado real
  do pedido do exemplo; trazer do navegador para cá em base64 pequeno (WEBP 320×400) conferindo o SHA-256 em pedaços de 1000 letras
  (faltou um "=" na 1ª cópia). A rota da captura devolve esse resultado; decupagem simulada por take escolhida pela duração (`?dur=`);
  `ping` responde `{pronto:true}`. Folha final: o ÚLTIMO quadro de cada passo de todos os tutoriais lado a lado.
- **Armadilhas**: input com selo SRI + stub = supabase não carrega (página "não logada"); `post_data` de upload binário dá UnicodeDecodeError →
  `post_data_buffer`; botão só com ícone (Voltar da faixa do editor) tem innerText vazio — usar posição/JS; clique em `<label for=file>` abre
  o seletor: `expect_file_chooser` e depois `set_input_files`.
- **Player**: passo sem `tela` usa as fotos (o dedo vai ao centro do retângulo × largura/390; rolar = arraste + a foto sobe 12% e troca com fade;
  digita = teclado + caixa branca no lugar do campo digitando); passo com `tela` = site de terceiro desenhado + selo TELA ILUSTRATIVA.
- **Narração**: speechSynthesis com a voz do assistente (`BWAgente.voz()`), texto por frases, emoji/símbolo tirado e PALAVRA EM MAIÚSCULAS
  escrita normal (algumas vozes soletram); abre com "Olá, sou {BWAssistente.quem()}, e vou te ensinar a {ensina}", conectores entre passos,
  fecha com "E pronto!". O passo só avança quando a animação E a fala terminam (prazo por frase para voz travada não prender). Só fala depois
  de um toque (`navigator.userActivation.hasBeenActive`); aberto pelo endereço, o botão 🔈 OUVIR NARRAÇÃO pisca.
- **Música**: WebAudio na hora (Dó–Sol–Lá m–Fá, 100 BPM: acorde em triângulo, baixo em seno, arpejo e chimbal de ruído), volume 0,055 e 0,022
  durante a fala; para ao pausar, sair ou terminar. Nada de arquivo de terceiros.
- Teste: docs/testes/teste_tutoriais.py (speechSynthesis falso grava o que falaria; confere a frase de abertura, o dedo no retângulo real ±3 px,
  todo passo da Brightway com fotos e as fotos existindo; MEU ASSISTENTE muda o nome no botão do canto e na narração).

## Assistente com nome próprio (25/11/2026)
- "Tio Cláudio" virou **Assistente**; o nome vem de `BWAssistente` (layout.js: nome(), quem(), avatar(), cor(), visual(), gravar(); ui_assistente
  no aparelho; evento `bw-assistente` redesenha o botão do canto). Textos fixos dizem "o assistente"; falas do robô usam `quem()`.
  Visuais ELA/ELE/ROBÔ REDONDO são SVG próprios; o ROBÔ BW (imagem) muda de cor por hue-rotate a partir de 217°. Voz: "auto" segue o visual.
- Trocar texto em massa: substituir as formas com artigo primeiro ("com o Tio Cláudio" → "com o assistente", "do…", "ao…", "O…") e só no fim o
  nome solto; depois `grep` no site inteiro (o vigia 7.8n recusa "Tio Cláudio" nas páginas).

## Press kit / PDF com pdfMake (25/11/2026)
- Fontes: TTF em assets/fontes; `pdfMake.addVirtualFileSystem(Object.assign({}, window.vfs, minhas))`; famílias por apelido (MO, PF).
- Capa no `background(pg===1)`; tamanho de página livre `pageSize:{width,height}` (A4, 4:5 = 595×744, A5 = 420×595) e tudo escalado por k = W/595.
- Prévia = o próprio PDF desenhado pelo pdf.js em canvas; teste lê `window.__pkUltimoDef` (content + background(1)).
- Links: `link:` em texto/imagem vira /URI clicável; QR com qrcode-generator 1.4.4 desenhado em canvas → PNG.
- Ditado: SpeechRecognition pt-BR contínuo; teste injeta um SpeechRecognition falso por add_init_script e a bw-ia simulada distingue "revisa textos".


## Press kit — enquadrar foto e estilo ao vivo (25/11/2026)
- Ajuste de foto guardado como dado ({x, y, z, aj}), nunca como imagem nova: o PDF recorta na hora com `recortar(src, w, h, enqOp(enq, op))`.
- A janela de enquadrar usa a proporção do LUGAR (corteCapa/corteFoto) e o mesmo `recortar()` → o que se vê é o que sai. Arrastar: Δx/largura ÷ (sobra da foto).
- Luz/cor por pixel (getImageData) — vale no iPhone; PNG transparente continua transparente. Foto redonda/arco: clip no canvas e saída PNG (o pdfMake não recorta).
- Estilo da pessoa em `kit.est` aplicado por cima do tema em `modelo()`; troca de modelo zera `est`. Chips com data-a="est" data-c="campo" data-v="valor".
- Conferir capas novas numa folha de contato (pdftoppm -r 40 + PIL) antes de publicar.


## Modo diretor por cima de uma ferramenta que já existe (25/11/2026)
- A ferramenta-base expõe uma API pequena (`window.BWQuadroDir`) e o módulo novo só usa ela: estado, trocar(q), historia(), ia(sistema, pedido),
  tirarImagem(id, "-ia"), criarImagens(), abrirMontar(). O vigia recusa fetch/https/BWSync no módulo novo.
- Fluxo com aprovação: ideia → roteiro (JSON da IA normalizado e limitado) → o usuário edita → só então vira blocos (confirm se o quadro tem conteúdo).
- Mudança cirúrgica: a IA recebe o roteiro numerado e devolve só `{cenas:[{n,texto,fala}]}`; aplicar marca `mudou` e apaga só a imagem daquela cena.
- Sem login/IA: roteiro base pelas batidas do tipo de vídeo e o motivo na tela.
- Teste: IA simulada pela frase do prompt do sistema; storyboard conferido pelo tamanho calculado no código e pelo pixel (selo âmbar, fundo marinho).

## Foto por item de lista e PDF interativo (press kit, 25/11/2026)
- Foto de item: `IMGS.cards[lista][i]`; ao tirar o item, `splice` na foto e renumerar as chaves `c:lista:j` do enquadrar (j > i → j−1).
- Upload no item = `<label><input type=file data-up="card:lista:i"></label>` (toque direto, iPhone); escolher da galeria = folha com as fotos.
- pdfMake: `link` em texto, imagem e célula; rodapé/cabeçalho como array de pedaços `{text, link}`.
- Conferir: `re.findall(rb"/URI\s*\(([^)]*)\)", pdf)` → cada destino esperado (wa.me/55, mailto:, instagram.com/, youtube.com/@, tiktok.com/@, site).
- ☰ OPÇÕES PRONTAS: dicionário por chave sem índice (`k.replace(/\.\d+\./g, ".")`), grupos `[nome, [itens]]`; preencher = `value` + evento `input`.

## Tutorial com exemplo próprio por cima de um modelo (25/11/2026, press kit)
- No capturar.py: abrir a ferramenta com o modelo (`presskit.html?modelo=ator`), trocar os dados pelo exemplo com `Object.assign(BWPressKit.atual().d, {...})`,
  limpar imagens de exemplo que sobrariam (`BWPressKit.imgsAtual().retrato=''`) e clicar no botão que redesenha (`[data-a=trocarModelo]`).
- Foto de pessoa inventada: no navegador logado como ADM, `BWFotosNuvem.editar(null, pedido, 768, 960, {modo:"pers"})`, reduzir para webp 480×600
  num canvas e copiar o base64 (≈15 KB) para docs/tutoriais/exemplos/.
- `("baixa", sel, -2)` = o último quadro mostra as 2 PRIMEIRAS páginas do PDF baixado (positivo = as últimas).
- Bibliotecas do press kit na captura: pdfMake/vfs_fonts/qrcode de PK_LIBS (/tmp/pm, `npm i pdfmake@0.2.20 qrcode-generator@1.4.4`).

## Narração dos tutoriais com a voz do dono (ElevenLabs) — 26/11/2026
- Voz clonada "MARCOS BONFÁ" (voice_id KXchXT7VheK0cTOGs2nK, plano Starter: 40 mil caracteres/mês; os 72 passos gastaram ~12 mil). Modelo eleven_multilingual_v2, 1 take por passo.
- Texto falado = `textoGravado()` em assets/tutoriais.js (bloco /*NARRA-INI*/…/*NARRA-FIM*/): abre com "Olá, eu sou o Marcos, da Brightway…", tira palavras em MAIÚSCULAS
  (a voz leria como sigla) menos as SIGLAS de verdade, "BW" vira "bê dáblio", "3×3" vira "3 por 3". `node docs/tutoriais/narracao.mjs [--falta]` lista o texto e o nome
  de cada MP3 (`<tutorial>-<passo>-<h8 do texto>.mp3`) usando o MESMO código do site (lê o bloco do arquivo).
- Gerar: MCP ElevenLabs creative_generate_speech (flow "Narração dos tutoriais Brightway"), depois creative_get_generations (4 por chamada) para os endereços assinados.
- Guardar: bucket público trends/narracao/ (aceita audio/mpeg desde docs/sql/2026-11-26-narracao-audio.sql). O contêiner não alcança ElevenLabs nem Supabase: o envio é no
  navegador do app — numa aba em elevenlabsusercontent.com (mesma origem do MP3) baixa e faz PUT na URL de envio assinada do Supabase. As assinaturas saem de uma aba
  da Brightway SEM CSP (manifest.json) com a sessão do dono (`/object/upload/sign/...`, válidas 2 h, uma por arquivo); para não copiar tokens inteiros, passar só
  `iat` + assinatura e remontar o JWT (cabeçalho fixo + payload {owner,url,upsert:false,scope:"upload",iat,exp:iat+7200}). window.open numa aba do app NÃO abre
  outra aba (navega a mesma) — não dá para usar postMessage entre abas.
- Manifesto assets/tutoriais/narracao.js (`window.BW_TUT_NARRA`): passo → h8. Texto mudou e o áudio não foi refeito = toca a voz do aparelho (nunca um áudio que diz outra coisa).
  Passo novo = gerar só os de `--falta`, subir e regravar o manifesto.

## Foto HEIC e o app Android sem fechar (28/11/2026)
- HEIC: `BWHeic.converterSePreciso(blob, nome, aoComecar)` → `null` se o navegador já abre (Safari) ou Blob JPEG novo. Biblioteca heic-to baixada só na 1ª
  vez (`<script integrity>` criado pelo próprio bw-heic.js). No teste, servir a cópia do npm pela rota do Playwright (mesmos bytes = mesmo selo) e gerar
  a foto com pillow-heif: `Image.new(...).save('x.HEIC', format='HEIF')`.
- WebView do Android: (1) apagar `webkitSpeechRecognition` cedo (modos.js no <head>); (2) `onRenderProcessGone` → `return true` + `activity.recreate()`
  (o padrão do Capacitor fecha o app); (3) voz: `addJavascriptInterface(new BwFala(...), "BWFalaNativa")` + polyfill de speechSynthesis em bw-android.js;
  testar no Chromium com `Object.defineProperty(window,"speechSynthesis",{value:undefined,configurable:true,writable:true})` + interface simulada.

## Converter take de vídeo do iPhone (28/11/2026)
- Navegador: `BWVideoIphone.info(blob)` (índice do MOV) → `converter(blob, {nome, aoProgredir})` tenta NO APARELHO (VideoDecoder.isConfigSupported com o
  codec string tirado do hvcC + description = conteúdo do hvcC) e cai no app BW (`window.BW_APP` + `bwNode('videoConvPode')`). Pedaços de 6 MB em base64
  pela ponte (o Playwright da janela antiga só passa JSON). `converterSePreciso` só converte se o `<video>` não abrir em 8 s.
- PC: `motor/converter-video.mjs` — pode() testa o NVENC com 0,1 s de vídeo (o FFmpeg lista o NVENC mesmo sem NVIDIA); -map 0:v:0 -map 0:a:0? (o iPhone
  grava trilhas de metadados), -fps_mode passthrough, -g = q/s (1 quadro-chave por s), aac 192k, +faststart.
- Arquivos de teste com o FFmpeg: `-display_rotation ±90 -i x.mov -c copy` grava a matriz de giro (o `-metadata rotate` não grava no 6.1);
  HEVC HLG = libx265 yuv420p10le + `-color_trc arib-std-b67 -tag:v hvc1`.


## Play suave e importação rápida no editor de vídeo (28/11)
- Relógio do play = o take que está tocando (`MEST` em sincronizar/passo): o tempo é corrigido aos poucos (35% da diferença por quadro) para ficar
  junto do `currentTime` do vídeo; seek só se passar de 1,5 s. Nunca puxar o vídeo para um relógio de parede a cada 0,3–0,6 s.
- Próximo take: 2 s antes da emenda vai para o ponto do corte (iPhone: play mudo → pausa, porque lá o quadro só carrega depois de um play); ao
  entrar, `play()` sem novo seek se já está no lugar. `e.ended` = segurar o último quadro.
- Celular no play: desenhar a ~30 q/s, prévia ≤ 960 px (`escalaPrev` olha `TOCANDO`), e parar prévias vivas, fila de miniaturas e proxy
  (`BWProxy.fazer(..., {pausar})`).
- Importar: metadados primeiro, miniatura numa fila (`__veCapas()`), meta em cfg `meta:<id>`; no iPhone o File vai direto para o IndexedDB e o blob
  lido de volta é o que o editor usa.
- Teste: `docs/testes/teste_video_play.py` com `Emulation.setCPUThrottlingRate` 4 e gancho no setter de `currentTime` contando seeks durante o play.
  O Chrome daqui não reproduz o iPhone (lá o preload é ignorado e o decodificador é disputado) — a prova final é no aparelho do dono.

## Press kit: link público, vídeo e tradução (28/11/2026)
- **Link público de dado do usuário**: tabela `bw_presskit_pub` (RLS por `auth.uid()`, gatilho põe o dono e limita 20) + função
  `bw_presskit_ver(token)` security definer (devolve UMA linha, só com `dados.v >= 1`) + balde público `presskit` com gravação só na pasta
  de um token que é da conta. Publicar = inserir a linha com `v:0` → subir os arquivos em `token/<versão>/` → gravar `dados` com `v:1` →
  apagar as versões antigas. A página pública (kit.html) faz um `fetch` cru no `/rest/v1/rpc/...` com a chave publishable.
- **Teste sem servidor**: Supabase simulado que GUARDA o que a página gravou (`window.__sb.linhas/arq`, arquivos em dataURL); depois o
  Python serve esses mesmos dados na rota do RPC e do balde para abrir o kit.html — o teste prova o caminho inteiro.
- **Vídeo de algo pronto**: `BWReelsCelular.gerar({desenhar})` com cenas de duração fixa e troca suave de 0,45 s; fontes por FontFace
  (assets/fontes) antes do 1º quadro; conferir com ffprobe (codec, tamanho, duração) e 3 quadros diferentes pelo ffmpeg.
- **Tradução por IA**: coletar só strings (pular nome, contato, links, anos), lotes de ~2,6 mil letras, JSON com as mesmas chaves,
  aceitar a tradução só se os dígitos forem os mesmos, gravar numa cópia (`duplicarKit(id, nome, mexer)`).

## Ponte "EM OUTRA IA" (press kit, 28/11/2026)
Quando a IA da plataforma não basta: modal com preset → ⬇ baixar a foto → ⧉ pedido pronto (inglês, trava de rosto/corpo, sem limite de 700) →
links das IAs (target _blank) → `<input type=file data-up="ia:<alvo>">` que troca no lugar guardando IMGS.origs (mesmo ↺ ORIGINAL da IA da casa).
Nada é enviado pelo site. Teste: set_input_files no input do modal e conferir origs + troca.

## Jeito livre: janelas e alças (28/11/2026)
- Ferramenta nova: `<script src="assets/bw-livre.js?v=1">` logo depois do layout.js. Janela nova: classe de folha da lista FUNDOS ou `data-janela-livre`
  no fundo escuro; a caixa é o 1º filho (ou `.jan` / `.ve-jan-c` / `[role=dialog]`). Nada mais a fazer.
- Alças: `BWLivre.alcas({ caixa: () => ({x,y,w,h} na tela) | null, comecar(), mudar(n, info), fim() })`. Em `mudar` use `n.w / info.ini.w` e o
  deslocamento do centro em px de TELA ÷ tamanho de referência em px de tela guardado no `comecar` — nunca px do canvas (ele muda com a prévia rápida).
- Teste: `docs/testes/teste_livre.py` (arrastar pela barra, pela área livre, a partir de botão = não move, ◢, lugar guardado e reaplicado; alças com e
  sem Shift). Janela que é folha de baixo (3D) fica perto do fim da tela: no teste, arraste a barra para CIMA.


## Foto colagem (28/11/2026)
- Ferramenta de modelos = dados: `M(id, nome, cat, layout, estilo, fundo, {textos, ades, over, anim})` e grades `L(id, nome, cels)` em frações
  (R(x,y,w,h,giro) e Pg([[x,y]…]) para diagonais). Um único `render(W, H, {t})` serve prévia, miniatura (`pc`), PNG, PDF, partes e vídeo.
- Revisão visual obrigatória: folha de quadros com TODOS os modelos parados e no meio da animação (script em /tmp a partir de `__colagem.render`).
- Teste de pixel: centro de cada lugar via `geo().cels[i].cx/cy` numa renderização parada; troca por arraste com o mouse do Playwright;
  MP4 com ffprobe + cor do 1º lugar no começo (vazio) e no fim (foto).
- Undo com debounce: no teste, espere > 0,3 s entre um passo e o desfazer (senão desfaz o passo errado).

## Carrossel contínuo, vídeo no lugar e trilhas da casa (28/11/2026)
- Carrossel = UM projeto largo (W = N × 1080) partido na saída. Grade de carrossel = `L(..., { gera: function (n) { … } })` e TODA leitura de grade passa por
  `layDe(p)` (cache por id|n) — nunca `LAY[p.layout].cels` direto. Mudar N: x de textos/ícones × N_velho/N_novo (ficam no slide deles).
- Um slide só: `render(W, H, { janela: { x, w } })` = canvas do tamanho do slide + translate(-x) (desenhar fora do canvas é barato).
  Vídeo por slide: `BWReelsCelular.gerar` N vezes; a animação se monta POR SLIDE (rank dentro do slide) e o som do slide k começa em k·d (`somDoVideo(d, ini)` com loop).
- Vídeo dentro de um lugar: `<video>` mudo/loop; `drawImage` usa `videoWidth` (o `.width` do <video> é 0); antes de cada quadro do MP4 cada take vai ao ponto e espera `seeked`.
- Trilhas próprias (assets/bw-trilhas.js): OfflineAudioContext com acordes/baixo/bateria/melodia por estilo; o projeto guarda só "casa:<id>" e a trilha é refeita
  ao abrir. Teste mede pico (< 1) e RMS (> 0) de TODAS e a continuidade entre slides (amostras do slide 2 = buffer a partir de 3 s).
- Teste: docs/testes/teste_colagem_carrossel.py (JPG partidos: a foto da emenda tem a mesma cor no fim do slide 1 e no começo do 2; emendas tracejadas só na prévia).

## Girar e virar comum (28/11/2026)
- Bloco: `BWGirar.html(id, {r,h,v}, {titulo})` dentro do painel + `BWGirar.ao(id, {ler, mudar(v, passo), fim})` uma vez (o clique é delegado; vale depois de innerHTML).
- Dedos: `BWGirar.dedos(alvo, {pode, inicio, girar, fim})`; se a ferramenta já tem pinça, calcular o ângulo (atan2) dentro dela e só girar depois de 8°.
- Cobrir o lugar com giro livre: orientação por 90° (troca w/h) + resto com zoom extra |cos|+|sin|·max(W/H,H/W).
- Teste no pixel: imagem metade de cima vermelha / de baixo azul + faixa verde à esquerda → virar = azul em cima; espelhar = verde à direita.

## Tutorial novo com telas de verdade (28/11, Álbum 3D e Flyer)
1. Texto em assets/tutoriais.js (TUT): um passo por toque/escolha, com o texto EXATO dos botões; exemplo coerente do começo ao fim.
2. Roteiro em docs/tutoriais/capturar.py (ROTEIROS[id][índice do passo]): uma lista-base acumulada por passo (AL_BASE → AL_MOD → AL_FOT…)
   e, no passo, só as ações que ele mostra (toque/rolar/digita fotografam). Seção que começa fechada (data-seta-padrao) → tocar no título antes.
   Ferramenta que toca sozinha (álbum) → parar e ir a um quadro bonito antes de fotografar (AL_PARA). Rodar UM tutorial por vez (todos gravam quadros.js).
3. Revisar a folha com o ÚLTIMO quadro de cada passo (efeito real aparece? botão certo?).
4. Narração: `node docs/tutoriais/narracao.mjs --falta` → ElevenLabs (voz do dono, eleven_multilingual_v2, 1 take) → links por creative_get_generations
   → createSignedUploadUrl('narracao/<nome>') na aba Brightway ADM → na aba elevenlabsusercontent: fetch do MP3 + PUT no link assinado → h8 no
   assets/tutoriais/narracao.js. Texto falado: "R$ 149" vira "149 reais", "3D" vira "3 dê" (limpaGravado).
5. teste_tutoriais.py + vigia; ?v= de tutoriais.js/quadros.js/narracao.js no tutoriais.html.

## Imagens pelo MAESTRO (28/11)
Pedido com nome do arquivo, formato (4:5, JPG 1024 px), descrição com a DIVERSIDADE escrita e "sem texto/marca/logo". Ele entrega em
maestro.adapta.one/api/assistants/<id>/artifacts/<nome>.jpg. Trazer para cá: fetch na aba dele → canvas 900 px → toDataURL (o resultado grande
cai num arquivo de ferramenta; ler com json raw_decode). Conferir AMPLIADO (regra 261). Subir: canvas → webp → PUT no link assinado do bucket trends.

## BW CENTRAL — apps instaláveis como a Creative Cloud (29/11/2026)
- **Catálogo único** (assets/bw-apps.js): cada app = id, nome, o que faz, cor, páginas, desenho do ícone. Esconder = marcar `data-bwa-oculto` em
  a.bw-sub/.menu-card/.bw-tool-card/.bw-acao cujo href é página de app não instalado (sem mexer no HTML das páginas); a página do app mostra o
  portão "＋ INSTALAR" por cima. O layout.js carrega o catálogo em todas as páginas.
- **Ícones:** `python3 docs/automacoes/icones-apps.py` desenha cada ícone no Chromium pelo mesmo `BWApps.icone()` (screenshot com fundo transparente)
  → 512/192/180 PNG + .ico (Pillow, 7 tamanhos) + manifesto próprio. O combo usa o ícone da marca com cantos arredondados.
- **Ícone separado no navegador/celular:** uma página só (bwapp.html?a=ID) põe no `<head>` (document.write antes de carregar) o manifesto, o
  apple-touch-icon e o título do app; manifesto com `id` e `start_url` próprios (`bwapp.html?a=ID&abrir=1`), escopo a raiz. Chrome/Edge:
  beforeinstallprompt → CRIAR ÍCONE; sem ele (iPhone, já instalado), os passos de cada aparelho.
- **Ícone no PC:** ponte appAtalho → PowerShell com WScript.Shell (Desktop + Programs\BW), valores por variável de ambiente; alvo = process.execPath
  (BW.exe) com `--bw-app=ID`; main.mjs abre a janela do app (ícone do app na janela) na 1ª abertura e no second-instance.
- **Teste:** teste_central.py (instalar/desinstalar sem mexer em nenhum outro dado do localStorage, galerias, portão, manifesto, ponte simulada) e
  teste-electron.mjs (ponte recusa id de fora; `--bw-app=fotos` abre o fotos.html).

## App independente e ícones de app (29/11/2026)
- **App sozinho:** página com `?app=ID` (lista SOLO_PAG no layout.js — hoje pdf, propostas/preco → orcamento, colagem) liga html.bw-solo e carrega
  assets/bw-solo.js: esconde menu/topo/abas, põe a barra do app (ícone, nome, Conta BW) e confere a sessão (sem sessão → login.html?app=&volta=).
  O nome fica em sessionStorage só quando a janela é instalada (display-mode standalone) ou o app do PC — no navegador comum, sem ?app volta ao normal.
  login.html valida `volta` por regex (só `pagina.html?...` do próprio site) e, com app, esconde "Voltar ao painel" e a frase da plataforma.
  App novo sozinho = uma linha em SOLO_PAG + nome em APPS do bw-solo.js + SOLO no bwapp.html + `?app=` no abrir do app/apps/lista.json do PC.
- **Ícone de app nas galerias:** bloco no fim do brightway.css (quadrado arredondado 76 px / 56 px no celular, nome embaixo, grade 4 colunas no
  celular); a cor vem do app (BWApps.trocarIcones põe --g1/--g2/--gs no cartão). Toda regra com `display:…!important` em cartão de galeria precisa
  da exceção `a[data-bwa-oculto]{display:none!important}` — senão o app desinstalado volta a aparecer (teste_central pegou).
- **Pacotes da Central:** GRUPOS em bw-apps.js (criar/docs/gestao); a Central agrupa por eles sozinha.

## Roleta de modelos e botão de vidro (29/11/2026)
- Roleta: `ROL = BWFerr.roleta(caixa, { escolher: el => aplicar(el.dataset.x), atual: () => caixa.querySelector('[data-x="'+atual+'"]') })`, cartões com
  `data-rl`, separadores `.rl-bloco`. Depois de refazer a lista: `ROL.atualizar()`. Ao trocar o modelo por outro caminho (sorteio, desfazer): não refazer o HTML,
  só o `.on` e `ROL.centrar(el, true)`.
- Teste de dedo numa faixa lateral: CDP `Input.dispatchTouchEvent` start → 12 moves → end, e conferir `scrollLeft` + o modelo aplicado. `synthesizeScrollGesture` e a
  rodinha não serviram de prova (nem a rolagem nativa andava com padding lateral — por isso a roleta usa a faixaFirme).
- Botão: só a classe da ferramenta (lista do bloco 29/11 no brightway.css); "salvar" fica verde sozinho se o texto tiver SALVAR/GUARDAR/LANÇAR/APLICAR e o
  aviso de sucesso vier pelo BWAviso; para outro texto, `data-bw-salvar` ou `BWSalvo(botão)`. Conferir cor com espera > 0,2 s (transição de 0,18 s).


## Padrão único por modo e auditoria de contraste (29/11/2026)
- O modo claro vale em todas as páginas (modos.js `FORA_CLARO` lista só editores e páginas públicas). Página nova: cores só por variável
  (`var(--m-texto,#E6ECF7)` com o valor do DARK de reserva), situação por `--up/--dn/--warn`, botão ligado = fundo `--m-dest` + letra `--m-tinta`.
- Conferir: `python3 docs/testes/auditoria_contraste.py pag1,pag2` (modo PRETO E BRANCO) → lista textos com contraste < 3 e salva fotos em /tmp/aud.
  Armadilha: página com vários `<style>` (o 1º é o anti-moldura) — trocar cores no bloco que tem a regra, não no primeiro.

## Fotos e documentos → PDF com páginas, recorte e texto melhorado (30/11/2026)
- assets/pdf-fotos.js (montado dentro de `section[data-painel="fotos"]` do pdf.html; usa window.__pdfFerr = lib, pdfjs, baixar, aviso, hoje).
- Modelo: páginas `{id, itens[]}`; item `{src canvas ≤ 2600 px, rot, quad (4 cantos em fração: TL TR BR BL), modo, bri, con, nit}`. A PRÉVIA e o PDF saem do mesmo
  `desenharPagina(pg, ladoMaior)` (prévia ~420 px, PDF 2339 px JPEG 0,9, uma imagem por página).
- Achar a folha: reduzir a 320 px → desfoque 3×3 → limiar de Otsu → maior mancha clara (depois escura) ligada → cantos por mín/máx de x+y e x−y → aceitar só se a área
  for 12–97%, ângulos 55–125° e não for a foto inteira. Endireitar: homografia quadrado → quadrilátero (Heckbert) com amostragem bilinear; retângulo reto = drawImage direto.
- Melhorar o texto: "documento" = dividir pelo fundo desfocado (reduzir e ampliar, sem ctx.filter → vale no iPhone) e elevar ao quadrado; "automático" = esticar 1%–99%;
  "preto e branco" = limiar suave; nitidez = máscara de desfoque. Girar remapeia os cantos ([3,0,1,2] horário).
- Teste: docs/testes/teste_pdf_fotos.py gera uma folha torta sobre "madeira" e confere o erro dos cantos (< 0,02), madeira sumida, PB com poucos tons, o PDF (pypdf).
- Cuidado: <label> com input de arquivo por cima precisa de position:relative; e conferir --m-* pelo nome no modos.js (--m-txt não existe).


## Mídia livre dentro de uma folha fixa (PDF, 30/11/2026)
- A folha é escolha da pessoa e não muda com a mídia. Cada mídia guarda `lay {x, y, z}`: x/y em fração da célula, z sobre o encaixe "caber".
- Uma função só calcula onde cada mídia cai (`lugares(pg, W, H, k)` → área, x, y, w, h); a prévia, o toque (em pontos do papel) e o PDF usam ela.
- Arrastar: guardar o ponto inicial em pontos do papel e somar (P − P0) / largura da célula. Encaixe no centro com tolerância de 1,5%.
- Zoom: rodinha `z *= exp(−deltaY·0.0015)`; dois dedos = distância atual / distância inicial × z inicial; barra 20–400%.
- PREENCHER = z tal que base·z = max(célula/largura, célula/altura). Desenho preso à célula com clip.
- Corte de um lado: alça no meio de cada lado; o arraste é projetado na normal do lado e move os 2 cantos dele.
- Teste: toque de dois dedos por CDP (Input.dispatchTouchEvent com 2 pontos) e conferir `lay.z`; PDF com pypdf conferindo mediabox em pé.

## Reels por nicho com RECICLAGEM (30/11/2026)
- Locução nova: ElevenLabs creative_generate_speech (eleven_v4, voz Marcio plASsyS7JE6GCAvx9uIc, generations_count 1, nunca repetir para "tentar de novo").
- Trazer o áudio: o curl daqui não alcança elevenlabsusercontent → navegador do app: fetch → decodeAudioData → MediaRecorder Opus 24 kbps → base64 em
  window.__x; ler em pedaços de ~62 mil letras (vão para /tmp/claude-tool-results/*.json) e juntar; ffmpeg → wav 44,1 kHz mono.
- Frases: `ffmpeg -af silencedetect=noise=-34dB:d=0.07` e escrever as fronteiras (fim da fala, começo da próxima) conferindo o texto; depois
  `reciclagem.cortar(wav, prefixo, cortes, frases)` grava no banco.
- Montar: ROTEIROS em reciclagem.py → `python3 docs/reels/vitrine.py gestao60` (q = folha de quadros para revisar antes).

## Simular o celular para testar play e arrastar (01/12)
`docs/testes/teste_video_emendas.py` troca, só no teste, `HTMLMediaElement.play` (promessa 0,9 s depois, currentTime parado 0,7 s) e o setter de `currentTime`
(procura de 160 ms com readyState 1). Mede a agulha (T) a cada quadro, pulos para trás no take que toca, pixels pretos e "quadro certo logo no pulo" (pular 1 s,
comparar o quadro de 15 ms depois com o de 450 ms depois). Antes de confiar: desligue o conserto e veja o teste falhar.

## Bug que só aparece no aparelho do dono → GRAVADOR antes de consertar (01/12)
- Liga: editor de vídeo → ⋯ → 🩺 Gravar diagnóstico (ou video.html?diag=1). PARAR E ENVIAR → bw_feedback "[DIAGNÓSTICO EDITOR]" (várias partes de ≤ 3.990 letras).
- Ler: Configuração ADM → FEEDBACK DOS USUÁRIOS (ou SQL em bw_feedback where texto like '[DIAGNÓSTICO EDITOR]%' order by criado).
- O que olhar primeiro: "página recarregou sozinha" (memória → menos players/prévia menor), "players abertos no máximo", procuras lentas por mídia
  (formato/tamanho → proxy), "som interrompido" (AudioContext), telas paradas com T e ▶/⏸ (onde trava), erros de JS (linha).
- Teste local: docs/testes/teste_video_diag.py (simula queda: grava limpo=0 e recarrega).


## Auditoria de segurança do banco (01/12/2026) — consulta só de leitura
No editor SQL do Supabase (pôr o texto pelo `monaco.editor.getModels()[0].setValue(sql)`, focar o editor e Ctrl+Enter; ler o resultado pelo texto da página):
`select json_build_object('sem_rls', …pg_class sem relrowsecurity…, 'rls_sem_regra', …, 'politicas_true', …pg_policies com qual/with_check = 'true'…,
'baldes', …storage.buckets (public, file_size_limit, allowed_mime_types)…, 'definer_sem_path', …pg_proc prosecdef sem search_path…, 'cron', …cron.job…)`.
Visitante no ar: fetch cru em termos.html com a chave publishable → GET em cada tabela (esperado 0 linhas ou 401) e `storage/v1/object/list/<balde>` (0 itens).
RENDER SEM TOCAR: ver PENTE FINO 291; teste `teste_video_render.py` (força com localStorage ui_ve_render = "sem-tocar").


## Backup diário e restauração (01/12/2026)
- SQL: `docs/sql/2026-12-01-backup-automatico.sql`. Conferir: `select count(*) from bw_backup`, `select * from cron.job where jobname='bw-backup-diario'`.
- Provar a restauração sem deixar rastro (SQL Editor): bloco `do $$ … $$` que escolhe uma conta, `set_config('request.jwt.claims', json_build_object('sub',u,'role','authenticated')::text, true)`,
  estraga os dados, chama `bw_backup_restaurar(current_date,'diario')`, compara `jsonb_agg(to_jsonb(d) order by chave)` com o backup e termina em
  `raise exception 'TESTE_DESFEITO …'` — o erro mostra o resultado e desfaz tudo.
- No site: `BWSync.backups()` e `BWSync.restaurarBackup(dia, tipo)` (grava o carimbo `__restauro`; aparelhos largam a cópia local). Teste: `docs/testes/teste_backups.py`.
- Teste de invasor: fetch cru em termos.html (visitante) e `BWSync.cliente()` numa página logada, sempre com UUID/token FALSO; arquivo de teste = PNG de 1 px.

## Backup no aparelho (01/12/2026 — assets/bw-backup-local.js)
- Ler todo IndexedDB: `indexedDB.databases()` (Chrome, Safari 14+, Firefox 126+) e lista de reserva com os nomes conhecidos. Por loja: keyPath,
  autoIncrement, índices, `getAllKeys` + `getAll`. Valor com Blob/File/ArrayBuffer/TypedArray/Date/Map/Set vira marcador JSON (`__bwb`, `__bwab`, `__bwta`,
  `__bwd`, `__bwmap`, `__bwset`) e o binário vai para a lista de partes — `new Blob([cab, manifesto, ...blobs])` NÃO copia os arquivos para a memória.
- Senha: PBKDF2-SHA256 (310 mil) → AES-GCM 256, pedaços de 4 MB, IV = 8 bytes aleatórios + nº do pedaço, nº do pedaço como additionalData; conferir que o
  arquivo acaba exatamente onde o último pedaço acaba. No PC escrever direto no `createWritable()` da pasta (sem juntar tudo na memória).
- Restaurar: abrir o banco na versão do backup e criar as lojas no upgrade; VersionError = abrir na versão do aparelho e escrever só nas lojas que existem.
  Loja que não vai (proxies) entra VAZIA no manifesto para o banco nascer completo. Uma transação por item (o await de ler o Blob entre itens mataria a transação).
- Teste: docs/testes/teste_backup_local.py (vídeo de 5 MB conferido byte a byte, senha errada, cortado, sem rede, e o fluxo pela tela com download + set_input_files).

## Medir o render no app BW do dono e achar o gargalo (02/12/2026)
- No editor (app BW): ⋯ da prévia → 🩺 Gravar diagnóstico → EXPORTAR o mesmo trecho → ■ PARAR E ENVIAR abre o relatório na tela (FECHAR sem enviar).
  A linha `[render]` traz os segundos por etapa: som · esperando quadro (motor + `<video>`) · desenhando (N×) · codificando + fila (N codificadores) ·
  fechando · som e arquivo [qual codificador de som] · motor (decodificou, pulou, entregou, recomeçou N×; lendo, convertendo).
  A etapa com mais segundos é o gargalo — consertar só ela e medir de novo.
- ANTES de medir, conferir no topo do relatório a "versão NN" (o `?v=` do video-editor.js): cada push demora ~4 min para entrar no ar (a automação
  do app Android faz outro commit e CANCELA o 1º "pages build"; conferir com `gh run list --limit 4` que o último "pages build and deployment"
  terminou) e a página fica até 10 min no cache do GitHub Pages. Medir com a versão velha = conclusão errada.
- Aqui (sem placa e sem AAC) o render local é preso pelo som gravado em tempo real ("som e arquivo") — os tempos daqui não valem para o PC do dono.
- Motor: `window.__veMotMot` = [por que o decodificador recomeçou {novo, atras, longe, fim}, exemplos]. "atras" com 0 a caminho = a página pediu de
  novo um quadro que não devia faltar (procurar arredondamento no "vale até"). Teste: docs/testes/teste_video_render_60p.py (cada quadro da saída
  comparado com o FFmpeg; conta decodificados × pulados).

## AVCHD lido no lugar (02/12/2026 — assets/bw-avchd.js)
- `BWAvchd.abrirNoLugar(arquivos)` → fonte F (`F.url` = "bwavchd:<id>", `F.dur`, `F.w/h`, `F.achar(t)`, `F.lerSom(a, b)`); pôr `F.url` no `src` de um
  `<video>`: o gancho no `src` de HTMLMediaElement liga um MediaSource e alimenta só o trecho perto da agulha. Soltar: `removeAttribute("src"); load()`.
- Sem índice: chute pelo tamanho + correção pelo relógio lido (2–3 leituras de 2 MB); quadro-chave = pacote com SPS/IDR ou random_access_indicator.
- MP4 em pedaços: tfdt = dts − t0 + 1 s e `timestampOffset = −1` (o dts dos primeiros quadros é menor que o pts); depois de um pulo, descartar os
  quadros com pts menor que o do quadro-chave; som PCM → FLAC sem compressão (cabeçalho FF F8 CA 18 + nº do quadro + CRC-8; 0x02 + amostras por
  canal; CRC-16), caixa `fLaC`/`dfLa`; se o som do trecho começa depois do quadro-chave, completar com silêncio (senão o pulo não termina).
- No editor: `m.avchd` = F; sem motor, sem proxy, sem forma de onda; som da exportação por `F.lerSom` do trecho usado; guardado como `refs` (atalhos
  de todos os pedaços). `localStorage ui_ve_avchd = "juntar"` volta ao modo de juntar num MP4.
- Teste: docs/testes/teste_avchd.py (Google Chrome): quadro exato por pulo comparado com o FFmpeg, tocar com som, exportar pelo editor.
- No PC do dono (seletor de arquivos): digitar a PASTA na caixa Nome → Abrir; depois os nomes entre aspas ("00001.MTS" "00002.MTS" …) → Abrir.

## Corte como máscara e giro livre (app PDF, 02/12/2026)
- Tamanho/lugar da mídia sempre do arquivo inteiro; corte = `ctx.translate(centro); ctx.rotate(ang); ctx.rect(área visível); ctx.clip()` e desenha a mídia inteira.
- Alça de giro: ângulo = ângulo inicial + (atan2(ponteiro − centro) agora − no começo); encaixe ±4° em múltiplos de 90.
- Arrastar a borda: ponteiro → espaço da mídia (desfaz o giro) → % daquele lado só.
- Prova: duas renderizações (com e sem corte) e conferir que só a faixa cortada mudou.

## Legenda automática no editor de vídeo (05/12/2026)
- Som: `somOffline(de, ate)` (o MESMO som que sai no vídeo, respeita mudo/volume) → `BWLegendas.para16k` → pedaços de 150 s em WAV 16 kHz mono → `bw-ia?palavras=1&lang=pt`.
- A função devolve `palavras:[{i,f,w}]` (Whisper com `timestamp_granularities[]=word`). Função antiga (sem palavras): `espalhar()` reparte o tempo da frase pelo tamanho de cada palavra — o editor funciona com as duas.
- Clipe de legenda = clipe de TEXTO com `c.leg = {g (grupo), est, modo, cor2, contorno, linha, maius, brilho, porLeg, pal:[{w,i,f}]}`; tempos das palavras CONTADOS DO COMEÇO DO CLIPE. Dividir reparte as palavras pelo MEIO de cada uma (pelo começo/fim, a palavra que passa no corte ficava nas duas partes); aparar a ponta esquerda desloca as palavras.
- Estilo novo = UMA linha em `LEG_EST`. O desenho (`desenharLegenda(c, t, g, W, H)`) recebe o canvas de quem chama: a prévia, o render e as miniaturas da galeria usam o mesmo código.
- Fontes do Google: um link CSS só quando precisa + `document.fonts.load` por fonte e redesenho quando chega (o canvas NÃO espera a fonte). `PESO` = peso real da fonte (fonte de um peso só com 800 sai com negrito falso).
- Teste: `docs/testes/teste_video_legendas.py` (IA simulada; confere o WAV que sai, as legendas, o pixel do karaokê, o painel, o .SRT, dividir, a função antiga e os erros).

## Sons sintetizados em JS puro (05/12/2026 — assets/ve-sons.js)
- Gerar amostra por amostra (Float32Array) em vez de montar grafo de WebAudio: roda igual no navegador e no Node.
- Conferir sem ouvir: `node -e "const S=require('./assets/ve-sons.js'); for(const x of S.LISTA){const a=S.gerar(x[1],x[2]); …pico, rms…}"` — pico entre 0,3 e 1, RMS > 0,01, sem NaN.
- Voz/risada: dente de serra + sopro → 3 passa-faixas (formantes da vogal) → passa-baixa; risada = vários "ha" com o tom caindo e um sopro antes de cada um.
- Multidão: somar 14–20 vozes com sementes diferentes e passar um passa-baixa (fica "de longe").
- Semente pelo nome do som; pico acertado no fim (0,85 efeito, 0,7 ambiência) e 6–12 ms de subida/descida nas pontas.


## 08/12/2026 — Leva "estudo ArtCraft": receitas

**Cortar pelo texto (editor de vídeo).** Transcrição guardada por MÍDIA em tempo de mídia (`TXC[mid] = {pal, faixas}`); `txFica(c, pal, fora)` devolve os
pedaços que ficam em tempo do clipe e o corte usa o MESMO `pausasCortar`. Teste: trocar `BWLegendas.transcrever` por uma função que devolve palavras com
tempo (embrulhar em `() => { … }` no `pg.evaluate`, regra 158) e conferir os cortes pelo `corte` de cada pedaço.

**PDF — comprimir / pesquisável / tarja (`assets/pdf-mais.js`).** Página → canvas pelo pdf.js → JPEG → `embedJpg`; texto invisível = `drawText` com
`opacity: 0` (fonte padrão: só Latin-1, filtrar com `latin()`); posição do texto: `Util.transform(viewport.transform, item.transform)` dá x e a linha de base
em pontos com y para baixo. OCR: `Tesseract.createWorker("por")` → `data.words[].bbox` (px do canvas) × (largura da página ÷ largura do canvas);
`viewport.convertToPdfPoint` leva para o espaço da página original. Tarja: página refeita como imagem + `conferir()` relê o arquivo. Teste: PDFs feitos com
pdf-lib no Node, Tesseract simulado (`window.Tesseract = {createWorker…}`), resultado conferido com `pypdf` (`extract_text`, `page.images[0].data` no PIL).

**Fotos — cor avançada (`assets/fotos-cor.js`).** A cor mora em `f.aj._cor` (viaja com tudo o que clona `f.aj`). Teste no pixel com foto cinza 128 + faixa
vermelha + faixa azul; LUT de teste 2×2×2 escrita à mão (.cube: r anda primeiro; .3dl: b anda primeiro, 0–1023).

**PSD (`assets/bw-psd.js`).** Testar com PSD de verdade do `psd-tools` (`PSDImage.new` + `create_pixel_layer`, `layer.opacity`, `layer.visible`) e comparar
o pixel com `psd.composite(force=True)`.

**Lottie (`assets/motion-lottie.js`).** O motor roda escondido e o exportador lê `style.transform/opacity` de cada caixa por quadro (keyframes "segura",
`h: 1`). Texto como camada de texto NÃO toca no modo canvas do lottie-web → texto vira imagem. Teste: `npm i lottie-web` em /tmp/lot, servir pelo
`route`, `loadAnimation({renderer: "canvas"})`, esperar `DOMLoaded`, `goToAndStop(f, true)` e ler o pixel.

**Comandos (`BWComandos`, layout.js).** Ferramenta registra `{id, nome, frases, fn}` (via `window.__bwCmds` se o layout ainda não carregou); o assistente
consulta `BWComandos.achar(frase)` ANTES da IA. Frase com mais de 9 palavras ou sem frase inteira de comando não casa (dinheiro/agenda seguem para a IA).

### Comparar dois PDFs (08/12/2026)
- `assets/pdf-mais.js` `comparar(fa, fb)`: página i × página i. Texto = palavras do pdf.js + LCS (Uint16Array (n+1)(m+1); acima de 9 M células cai para
  "palavras que só existem de um lado"); imagem = as duas páginas a 720 px no MESMO canvas (o maior dos dois), diferença de cinza > 48 vira vermelho,
  o resto fica esmaecido. "Mudou" = texto diferente OU > 0,04% dos pixels. Ids da aba com prefixo `kp` (os `c…` são da aba Certificado).
- Teste: `docs/testes/teste_pdf_comparar.py` (dois PDFs feitos com pdf-lib: valor trocado, página igual, retângulo novo, página a mais; pixel conferido).

## Redes sociais: relatório colado → IA → prévia → lançar (13/12/2026)
- Núcleo em `assets/redes.js` (BWRedes), sem tela: `calcular(dados, {rede, per})` é pura — testar no Node com `global.window = global` + localStorage falso.
- A IA devolve JSON; `_normalizar(o, texto)` joga fora rede desconhecida, item sem número e repetido, e marca em `conf` o número que `_noTexto` não acha no texto
  (aceita 12.500 / 12,500 / 12,5 mil / 12.5K / 1,2 mi; não aceita pedaço de número maior). Prévia = `previa(res)` (não grava); gravar = `aplicar(res)` com `fora:true` nos desmarcados.
- Teste com a função simulada por rota do Playwright (`functions/v1/bw-ia`) devolvendo o JSON dentro de ```json; conferir o corpo do pedido (sistema < 6000 letras).
- Plano no teste: `Object.defineProperty(window,'__bwPlano',{get(){return window.__planoTeste}})` no init script; sessão falsa trocando `BWSync.cliente`.
- Liberar o COLAR para todos: `COLAR_SO_PRO = false` (redes.js) e `REDES_SO_PRO = false` (bw-agente.js) + subir os ?v=.


## App da Meta para o direct do Instagram (14/12/2026)
Receita completa com telas: `docs/instagram-direct/RELATORIO-2026-12-14.md`. Em resumo:
- developers.facebook.com → conta de desenvolvedor → **Criar aplicativo** → caso de uso **Gerenciar mensagens e conteúdo no Instagram** (filtro Business Messaging).
- **Login unificado** (o único em apps novos): portfólio empresarial (grátis) → Etapa 1 **Criar nova configuração** (modelo: token de usuário do sistema, nunca expira)
  → Etapa 2 Adicionar conta → **Testador do Instagram** escolhido NA LISTA → aceitar em instagram.com/accounts/manage_access/ → **Gerar token** (clique do dono, com o login do Instagram).
- O token sai **EAA…** → `graph.facebook.com`. A função detecta o tipo pelo prefixo (`tipoToken`) e limpa espaços (`limpaToken`). Para saber o tipo, perguntar ao dono só as 4 primeiras letras.
- Conferir depois de colar: `BWSync.cliente().functions.invoke('bw-ig-direct',{body:{modo:'status'}})` na aba logada como ADM → `ultimo_erro`, `usuario`, `posts`.
- No painel do app Claude: janelinha de login não abre por clique do Claude e a tabela larga esconde a coluna Token → fazer esses passos no Chrome do dono.

## Movimento e keyframes em todo item do editor de vídeo (14/12/2026)
- Motor: c.kf {esc|x|y|giro|op: [{t, v, e?, g?}]}; kfVal usa KFE[p.e] na CHEGADA ao ponto; comKf(c, T) devolve o item daquele instante e é chamado em desenharMidia, desenharTexto (wrapper com scale/rotate em volta do centro) e desenharElemento.
- Prontos = receita c.kfm; kfRefazer gera os pontos com g e junta com os livres (livre ganha no mesmo tempo); entrada termina no valor em que o DURANTE começa, saída parte de onde ele termina (sem pulo).
- Painel: kfHtml (grupo data-g="kf"); a agulha e os ◆ acesos da linha são atualizados por kfAgulha() dentro do desenhar() (sem redesenhar o painel); arraste do ◆ por pointer events no document.
- Teste no PIXEL com texto branco: contagem de pontos claros (opacidade), centro de massa (posição) e área (tamanho): docs/testes/teste_video_movimento.py.

## Editor de vídeo: som como relógio, faixa em níveis e novo projeto (16/12/2026)
Relatório completo: `docs/RELATORIO-EDITOR-VIDEO-2026-12-16.md`. Estudo: `docs/ESTUDO-EDITORES-ABERTOS-2026-12-15.md`.
- SOM COMO RELÓGIO (SREL): parado, mistura a linha do tempo num buffer (mesma conta do somOffline); no play o buffer é o relógio e os vídeos tocam mudos. Chave do projeto (clipes, mudas, ocultas) — mudou no play = modo antigo. Desliga: `ui_ve_somrel = "nao"` ou `?somrel=0`.
- Teste lado a lado: `teste_video_somrel.py` mede ritmo, frequência e RMS no mestre, novo × antigo, em PC/Android/iPhone simulados. Teste que conta player "com som" precisa saber que no modo novo o vídeo mudo é de propósito.
- AJUSTE RÁPIDO: `__video.rap(k)` / `rapSet(k, v)` / `rapKf(k)` / `rapZera(k)`; chaves = campos do BWCor (−100..100, sem ponto) + vol, fin, fout, op, esc, giro, x, y. Ajuste novo entra aqui; a casca (ve-app.js) só desenha.
- Faixa do celular: `ferramentas()` em níveis (CSUB "", "ajustar", "som", "pos"); barra `#vaRap`; classe `va-rapon` dá folga na linha do tempo para a barra não cobrir o take.
- Volume por pontos: `c.kf.vol` → `volK(c, t)` multiplicado no ganho do play e no somOffline.
- NOVO PROJETO: `entrada("form")` → `projNovo({nome, fmt})` marca `P.cfgOk` e grava na hora; com `cfgOk` o formato dos MEUS PADRÕES não passa por cima. Arquivos escolhidos por MÍDIA esperam em ENTPEND.
- No teste (webdriver) a janela de entrada só aparece com `window.__veEntradaTeste = 1`; `window.__veEntrada('form'|'lista')` abre direto.

## Imagem virada pelo aparelho e decodificador que recomeça (17/12/2026)
- Sintoma: vídeo exportado no app Android com alguns takes de cabeça para baixo E espelhados (virada na vertical); parado na prévia o take "vira" e no play volta.
  Só os takes decodificados pela placa e sem giro (WhatsApp, câmera do Android) viraram. Conferir sempre numa folha de quadros do arquivo exportado (ffmpeg fps=1/6,tile).
- Conserto em duas redes: ve-motor-worker.js `conferirVirado` (quadro convertido × pixels lidos por VideoFrame.copyTo) e video-editor.js `melhorGiro` (4 giros × virado, contra o <video>).
- Teste: docs/testes/teste_video_virado.py imita o defeito prefixando um trecho no Worker (rota do Playwright para ve-motor-worker.js) e compara com o quadro do FFmpeg.
  Imagem de teste: partes com LUMA diferente (vermelho e verde têm a mesma luma).
- Render lento com vídeo do WhatsApp: olhar no 🩺 "decodificou × entregou × recomeçou". docs/testes/teste_video_render_wa.py (quadro-chave raro, tempos irregulares, 25 q/s).
  Para achar o motivo de um recomeço: registrar no Worker cada quadro descartado (antes / além / grade) e imprimir os últimos quando o motivo for "atras".

## Organização do trabalho (17/12/2026)
- `AGENTS.md` é curto (~18 KB): regras gerais, fechamento, índice por área e 10 últimas mudanças. Não volte a crescer: diário vai
  para `docs/diario/AAAA-MM.md` (o `fechar.py --diario` faz), regra nova vai no fim de `docs/regras/PENTE-FINO.md`, pendência em
  `docs/PENDENCIAS.md`.
- Regras por área: `docs/regras/<area>.md`, gerados por `python3 docs/automacoes/regras-por-area.py` a partir do mestre e de
  `docs/regras/areas.json` (palavras de cada área). Se o script listar "regras sem área", acrescente a palavra no areas.json.
- Fechamento mecânico: `python3 docs/automacoes/fechar.py --diario "..." --testes teste_x.py` (versões ?v=, CACHE do sw.js, vigia,
  testes, diário). Opções `--sem-versao` e `--so-diario`. Não faz commit.
- Skill do roteiro: `docs/skill/bw-plataforma/SKILL.md`. Cópia completa antiga do AGENTS.md: no histórico do git (commit 715dfe7).

## Direct parado por bloqueio da Meta (17/12/2026)
- Sinal: "Confirmação de conta necessária" em developers.facebook.com/apps (atividade incomum) → TODAS as palavras param.
- Conserto: o dono entra e clica Confirmar conta → Continuar → código por e-mail (o Claude abre e pede o código; quem digita é o dono).
- Depois: configadm.html → INSTAGRAM · COMENTÁRIO → DIRECT. A chave de usuário do sistema SOBREVIVEU (não precisou trocar o IG_TOKEN);
  a fila de comentários de até 7 dias saiu sozinha na rodada seguinte. Falha "#-1 O comentário…" = comentário apagado ou já respondido.

## E-mail de login do Supabase pelo Gmail da BW (21/12/2026)
Authentication → Emails → SMTP Settings: smtp.gmail.com, porta 465, usuário = Gmail da BW, nome Brightway; senha = SENHA DE APP própria ("Supabase login"), criada e colada pelo dono.
Sem isso o Supabase só manda e-mail a quem é da equipe do projeto (2/hora); com isso, qualquer conta (30/hora). Trocar a senha da conta Google cancela as senhas de app: criar outra e colar de novo.
Prova: ESQUECI A SENHA no app Android, link aberto no Chrome, senha nova criada (dono: "deu certo").

## 🩺 Diagnóstico geral em qualquer ferramenta (23/12/2026)
- `assets/bw-diag.js` (plataforma) grava um filme EM TEXTO da sessão em qualquer página: toque com o nome do botão, resposta da tela, tela parada, tarefa longa, erro, aviso do app, página que caiu, memória e tamanho dos canvas. Nunca imagem, nome de arquivo nem valor digitado.
- É baixado pelo `layout.js` só quando precisa (botão no ENVIAR FEEDBACK → `bwDiagLigar()`, gravação em andamento em `ui_bw_diag`, ou `?diag=1`). A versão `?v=` dele fica no layout.js e sobe À MÃO.
- No `video.html` não entra: lá vale o `ve-diag.js`. Cuidado: o layout.js roda ANTES da tag do ve-diag, então "tem a tag?" não serve; decide pelo nome da página.
- Ferramenta que quiser contar o próprio estado: `BWDiag.estado(function () { return "texto curto sem dado da pessoa"; })`. Fotos e colagem já saem prontas (lê `__fotos` / `__colagem`).
- Ler os relatórios: `bw_feedback`, texto começando em `[DIAGNÓSTICO GERAL]`. Teste: `docs/testes/teste_diag_geral.py`.

## Gravar a tela com som pela página (23/12/2026)
- `gravador.html` + `assets/gravador.js`: `getDisplayMedia` (tela + som do computador) e `getUserMedia` (microfone, com escolha do aparelho) misturados num `AudioContext` → `MediaRecorder` (MP4 quando o navegador tem, senão WebM). Só existe no computador: Chrome/Edge do Android e iPhone NÃO têm `getDisplayMedia`; lá a página grava só o áudio e ensina o gravador do aparelho.
- Som do computador só vem se a pessoa escolher Tela inteira ou uma guia E marcar "Compartilhar áudio"; sem isso a trilha de áudio da tela chega vazia (a página avisa).
- Teste sem tela de verdade: Chromium com `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream --auto-select-desktop-capture-source="Entire screen"`; conferir o ARQUIVO com ffprobe (vídeo + áudio, pacotes de áudio > 0). O Chromium do teste não tem MP4 (sai WebM); o Chrome de verdade escolhe MP4.

## Levar o .aab do GitHub para o Play Console sem baixar no PC (receita completa, 23/12/2026)
1. `gh run list --workflow android.yml` → run com sucesso; `gh api repos/<dono>/<repo>/actions/runs/<id>/artifacts` → id do `BW-Android-aab`.
2. Link assinado (vale ~10 min): `curl -s -o /dev/null -w '%{redirect_url}' -H "Authorization: Bearer $(gh auth token)" https://api.github.com/repos/<dono>/<repo>/actions/artifacts/<id>/zip`.
3. Navegador do app (aba do Play Console já logada): faixa → Criar novo lançamento (`…/releases/N/prepare`). Pelo javascript da página: `fetch(link)` → ler o
   diretório central do .zip → pedaço do `app-release.aab` → `DecompressionStream('deflate-raw')` → `new File` → `DataTransfer` (as páginas ficam em `base/assets/offline/site/`: conferir ali a mudança do dia antes de enviar) → `input[type=file][accept=".aab"]`
   + evento `change`. Conferir o tamanho descompactado e esperar aparecer "NNN (1.0.NNN)".
4. Notas: clicar no campo "Notas de lançamento", Ctrl+A, digitar `<pt-BR>…</pt-BR>` com CADA etiqueta em linha própria (tudo numa linha só dá "etiqueta não fechada") → Seguinte → conferir que o único aviso é o do arquivo de desocultação e a
   implementação está em 100 → Guardar → Aceder à vista geral → Enviar 1 alteração para revisão → confirmar. O texto final diz "Alterações em revisão".

## "Abrir com o BW" no Windows e tela para a página no app do PC (23/12/2026)
- PDF: o instalador registra `BW.PDF` em HKCU\Software\Classes (OpenWithProgids de .pdf; não vira padrão). O `main.mjs` acha o .pdf no argv (primeira abertura e
  `second-instance`), abre `pdf.html#ler` e o `preload.cjs` expõe `BWAbrirNativo` (nome, tamanho, pedaco, limpar por `sendSync`) — a MESMA ponte do app Android,
  então a página não muda. Só a janela que recebeu o arquivo, só o quadro principal de uma tela do BW; `limpar` só esquece (nunca apaga o arquivo da pessoa).
- Tela: `session.setDisplayMediaRequestHandler` + `desktopCapturer` (tela onde a janela está; `audio: 'loopback'` no Windows). Teste: `motor/teste-abrir-pdf.mjs`.
- Para testar o programa aqui: `npm install` no pacote, `node node_modules/electron/install.js`, trocar `node_modules/playwright-core` pelo link de
  `/opt/npm-tools/node_modules/playwright-core`, `xvfb-run -a node motor/teste-….mjs`; apagar `node_modules` e `projetos/m*` antes de publicar.

## Gravar só uma área e avisar REC sem sair no vídeo (23/12/2026)
- Área: `MediaStreamTrackProcessor` → `new VideoFrame(f, {visibleRect})` → `MediaStreamTrackGenerator`. Não usa canvas nem relógio, então não para com a página escondida. Tela parada quase não manda quadros: repetir o último (clone com timestamp novo). Largura, altura, x e y sempre pares.
- Borda/REC: na página só quando `displaySurface` não é `monitor`. No app do PC é uma janela transparente com `setContentProtection(true)` (fora da captura no Windows 10 2004+), desenhada do lado de fora da área; a página compara a imagem capturada antes e depois e tira a borda se ela aparecer.
- Minhas Gravações: pedaços do MediaRecorder gravados no IndexedDB enquanto grava; página fechada no meio = recupera ao abrir (item "gravando" sem sinal há 15 s).

## REC BW: câmera com ajustes manuais e WAV 32 bits pela página (23/12/2026)
- Câmera: `track.getCapabilities()` diz o que o aparelho libera; ajustes por `applyConstraints({advanced:[{exposureMode:"manual", exposureTime, iso…}]})`. `exposureTime` vem em unidades de 100 µs (1/60 = 166,67). Obturador quebrado (1/60,3) = casar com a frequência do painel de LED. Só o Chrome do Android libera; iPhone não.
- Som sem compressão: `getUserMedia` com eco/ruído/ganho automático DESLIGADOS → AudioWorklet manda blocos Float32 → guardados crus no IndexedDB → o cabeçalho WAV (formato 3 = float, 1 = PCM 24) é montado na hora de baixar (gravação interrompida também abre). Limite de 4 GB por WAV.
- Teste: Chromium com câmera e microfone de mentira; para os ajustes manuais, imitar `getCapabilities/getSettings/applyConstraints` no `add_init_script`. Conferir o arquivo com ffprobe (`pcm_f32le`, `pcm_s24le`).

## REC BW — AO VIVO, celular como câmera Wi-Fi (23/12)
- `assets/rec-ao-vivo.js`: WebRTC ponto a ponto SEM servidor de fora (iceServers vazio → só mesma rede); os apertos de mão vão pelo canal de avisos `bwr-<código>` (mesmo mecanismo do controle do editor, `bwc-`). Até 4 recebendo. Trocar de câmera = `replaceTrack`.
- Receber: `rec-ver.html#CODIGO` (sem menu; parado 3 s some tudo). No OBS: Fonte de navegador com o link de "COPIAR O LINK PARA O OBS" (`?som=1#CODIGO`).
- Teste: o canal é imitado com BroadcastChannel (`window.__BWAoVivoCliente`), a ligação de vídeo entre as duas páginas é de verdade. Página em segundo plano não anda o vídeo: `bring_to_front()` antes de medir.

## Conferir o BW-Setup.exe por dentro (25/12)
O innoextract instalado não abre a versão atual do Inno. Em Python: achar cada `zlb\x1a` no arquivo, pular 5 bytes e abrir com
`lzma.LZMADecompressor(FORMAT_RAW, filters=[{"id":FILTER_LZMA2,"dict_size":1<<28}])`; juntar os blocos e procurar neles o `site-offline.zip` e o
`motor/app.mjs` do pacote, byte a byte. Procurar também `PRIVATE KEY`, `sb_secret_`, `service_role` e o cabeçalho `.jks` (tem que dar zero).
O tamanho do .exe varia alguns MB só pela compressão (1.9.98 = 49,7 MB; 1.9.99 = 52,3 MB com 39 KB a mais por dentro): comparar o tamanho ABERTO.
