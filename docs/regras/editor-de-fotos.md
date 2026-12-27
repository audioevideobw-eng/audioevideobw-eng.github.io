# Editor de fotos (BW FOTOS)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Editor de fotos em canvas: camadas como no Photoshop (pastas, cadeado, olho), máscaras, efeitos, cor avançada, camadas de ajuste, liquefazer, RAW (LibRaw local), PSD, retoque com IA no aparelho e IA criativa na nuvem, presets, gestos com o dedo.

**Arquivos principais:** fotos.html, assets/fotos.js, fotos-efeitos.js, fotos-cor.js, fotos-local.js, fotos-retoque.js, fotos-inicio.js, fotos-nuvem.js, bw-psd.js, bw-raw.js, bw-heic.js

## Regras e erros já vividos nesta área (27)

33. Dado novo do usuário (ex.: mkt_leads, mkt_modelos, mkt_redes, mkt_config) → entra em CHAVES do bw-sync E no vigia (7.8a).
    Editor de fotos (fotos.html) nunca envia fotos para a nuvem (vigia 7.8a).
40. Editor de fotos: kit MINHA MARCA só no IndexedDB do aparelho (exporta/importa .json); assets/fotos.js nunca usa fetch/upload/
    BWSync (vigia 7.8a confere fotos.html + assets/fotos.js).
50. IA CRIATIVA (decisão do dono, 16/11): a ÚNICA saída do editor de fotos para a internet é assets/fotos-nuvem.js → Edge Function
    bw-ia-imagem (Cloudflare FLUX.2), só depois de confirm() da pessoa, cópia pequena (≤ 504 px), nada guardado, resultado vira foto NOVA
    ao lado da original; nudez/sexual recusado na função; 15 imagens/dia por conta, somando editor e CRIADOR IA (auto: vigia 7.8a).
73. Safari do iPhone (fora do app instalado) põe um efeito de VIDRO fosco no alto da tela, por cima da página: barra de tela cheia
    encostada no topo fica "embaçada" (editor de fotos, 17/11). Tela cheia no Safari iOS → barra desce ~30 px abaixo da área segura
    (classe html.ed-safari) e o theme-color vira a cor da barra enquanto ela está aberta; no app instalado não muda nada.
78. Foto do avatar só sai do aparelho pela fotos-nuvem.js (confirmação + autorização, ≤ 504 px, limite diário); o que falhar volta para o
    recorte animado no aparelho, nunca trava o projeto.
85. QUADRO DE HISTÓRIA (assets/reels-quadro.js): blocos e setas ficam só no aparelho (ui_reels_quadro + imagens no IndexedDB, projeto "__quadro");
    foto só sai pela fotos-nuvem.js (autorização marcada + confirm com a quantidade e o limite do dia); a fala que a pessoa escreveu nunca é
    trocada pela IA; IA devolveu número de cenas diferente → usa o texto do aparelho. Bloco que cresce (imagem criada) não pode cobrir o de
    baixo: referências nascem bem abaixo das cenas. Arrastar = pixels da tela ÷ zoom. Id "quadro" já é o iframe da prévia (usar prefixo qd).
162. MÍDIA QUE NÃO ABRE (vídeo HEVC/H.265, foto HEIC do iPhone, codec raro) entrava calada com 5 s e tela preta: quem importa marca `m.ruim` (sem metadados /
     sem quadro / imagem que não carrega), mostra ⚠ NÃO ABRE AQUI na biblioteca e o aviso diz o que fazer (iPhone: Câmera → Formatos → Mais compatível).
     Vários arquivos: aviso "Trazendo N de M" e a biblioteca redesenhada a cada um. No celular, pôr um item (mídia ou som) FECHA a folha e avisa onde
     entrou — a folha aberta fazia parecer que nada tinha acontecido. AVISO por cima da prévia/linha do tempo = pointer-events:none (engolia toques).
173. FOTO DE EVENTO É PRIVADA (22/11): bucket eventos-midia NÃO é público (docs/sql/2026-11-22-fotos-privadas.sql). O dono abre por link
     temporário (BWSync.urlSegura entende o endereço público antigo dos dois buckets — dado antigo continua valendo como "nome"); o cliente só
     pela Edge Function bw-galeria (token de bw_galerias → links de 1 h, só a pasta do evento, Verify JWT desligado). Pasta sem registro em
     bw_eventos não assina nem para o dono (bw_evento_meu): teste registra o evento com BWSync.registrarAgora e apaga a linha no SQL depois.
     Script comum (bw-sync.js) sempre com ?v= em TODAS as páginas: sem ele o navegador ficou com a versão velha 10 min depois de publicar (auto: vigia 7.7b).
187. EDITOR DE FOTOS — ENTRADA com BIBLIOTECA (assets/fotos-inicio.js): palco grande + BIBLIOTECA (RECENTES no IndexedDB bw_fotos_rec, até 40;
     CRIAÇÕES; ★ MARCA). Elemento que outro arquivo já ligou (input #arquivos, #solta) é MOVIDO, nunca recriado por innerHTML (perde o onchange).
     Foto reaberta da biblioteca não entra de novo nas recentes (flag durante o adicionar — o MutationObserver chega antes do fim). Safari do
     iPhone novo (vidro "Liquid Glass") desfoca uma faixa maior: barra do editor desce 48 px + bloco liso da mesma cor por trás.
191. EDITOR DE FOTOS NO DEDO (dono, 22/11: "a foto está estática"): o toque mexe em TUDO em qualquer aba — um dedo arrasta o item que está POR CIMA
     (itensDe ao contrário, pulando os escondidos), dois dedos esticam (e giram, nas camadas) o item que o 1º dedo pegou ou dão zoom na foto, segurar
     0,5 s parado abre as OPÇÕES (frente, subir, descer, trás, maior, menor, espelhar, duplicar, esconder, editar, excluir; na foto: corte, antes e
     depois, substituir, desfazer). Ouvir o PALCO inteiro, não só o canvas: o 2º dedo cai fora da foto. O "segurar para ver o antes" saiu (fica no
     botão ANTES). Teste: toque pelo CDP com 1 e 2 dedos (teste_fotos.py, seção iPhone).
195. EDITOR DE FOTOS — camadas (dono, 22/11): dois dedos ESTICAM LIVRE (largura e altura separadas, no eixo do item; `alt` = % da altura natural,
     100 = proporção original; dedos girando = modo girar), arrastar passa da foto até sumir (cx/cy −1…2), 🔒 CADEADO por camada e na foto
     (f.travados: o toque passa direto, controles somem), a camada ESCOLHIDA na lista é a que o dedo mexe (aba CAMADAS), segurar a foto ou a linha
     da lista abre o menu completo (filtro, ajustes, IA, duplicar, substituir, trancar, excluir…). Texto e logo continuam proporcionais (auto: teste_fotos.py).
220. EDITOR DE FOTOS SEM MEMÓRIA SOZINHA (dono, 24/11): o visual (borda, overlay, filtro, textos…) NÃO é gravado no aparelho a cada mudança — só
     ui_fotos_ultimo = {saida} (escolhas de SALVAR). Guardar visual = PRESET que a pessoa salva (★ MEUS PRESETS no alto de TODA aba; KIT.padroes,
     com o visual geral G + o da foto: aj, filtro, fundo, adesivos, ordem, ocultos, máscara, pastas, efeitos). ⟲ REMOVER ATRIBUTOS (botão direito /
     segurar a foto) zera G e a foto atual, mantém as escolhas de salvar e entra no desfazer. Medida LIVRE (formato e tamanho) em px/cm/mm/pol com DPI:
     uma conta só (emPx/livreDe) para a prévia e o arquivo (auto: teste_fotos_camadas.py).
221. CAMADAS COMO NO PHOTOSHOP (fotos.html #camPainel): lista de CIMA para BAIXO, arrastar pelo ⠿ (pointer events + setPointerCapture, fantasma com
     pointer-events:none, alvo por elementFromPoint: metade de cima/baixo = acima/abaixo; meio da pasta = dentro). PASTAS: f.grupos + f.grupoDe e o
     marcador "g:id" em f.ordem; arvore()/gravarArvore() são a ÚNICA conta (quem reescreve f.ordem sem marcador não perde a pasta: ela renasce no lugar
     do 1º filho). 👁/🔒 da pasta valem para os de dentro (ocultoK/trancada). No celular o painel é GAVETA que cobre só a foto (bottom = altura do
     painel de controles) e fecha ao escolher a camada — senão cobria a foto e o dedo não mexia em nada. Mudar o lugar de uma lista que testes usam:
     atualizar os seletores dos testes no mesmo commit e não rodar a bateria enquanto edita o arquivo (a rodada pega metade velha, metade nova).
222. EFEITOS DO EDITOR DE FOTOS (assets/fotos-efeitos.js, BWFotoFx): desenho próprio em canvas 2D, sem ctx.filter (desfoque por reduzir/ampliar,
     rastro/zoom/giro por cópias, cor por pixel); efeito novo = UMA linha em E (id: ícone, nome, grupo, fn(canvas, força, opções) → canvas do MESMO
     tamanho); combinação pronta = uma linha em AUTO. Camada de imagem leva folga de 25% (rastro e brilho passam da borda) e o resultado vai para o
     cache (chave = imagem + tamanho + efeitos + máscara). Teste roda TODOS os efeitos num canvas pequeno conferindo tamanho e que a imagem mudou
     (desfoque com raio < 1,6 px não mudava nada num canvas pequeno).
225. Tocar num item JÁ APLICADO abre o que se faz com ELE (ver, tempo, trocar, usar em todas, excluir) — nunca a lista de escolher de novo; a lista
     é só para quando ainda não há nada (emenda ◇). ⟲ REMOVER ATRIBUTOS existe no editor de fotos E no de vídeo (botão direito do take).
244. FOTO HEIC DO IPHONE fora do Safari (Chrome, Edge, app Android/WebView): assets/bw-heic.js (BWHeic) converte para JPEG NO APARELHO — só quando o
     navegador não abre sozinho (testa com <img>), com a biblioteca heic-to 1.6.7 (libheif 1.23.7, LGPL, sem alteração) baixada SÓ na 1ª foto HEIC, versão
     fixa + selo de integridade; o arquivo fica guardado já convertido (reabrir não converte de novo). Ferramenta nova que recebe foto = carregar bw-heic.js
     e chamar BWHeic.converterSePreciso (vídeo, fotos, Telas e Álbum já chamam). Teste com HEIC DE VERDADE feito por pillow-heif (bytes aleatórios
     com nome .heic só provam o "não abre") (auto: teste_heic_android.py).
277. VARIÁVEL DE MODO QUE NÃO EXISTE = cor de reserva em TODOS os modos: o BWAviso usava --m-txt/--m-card (os nomes certos são --m-texto/--m-cartao/
     --m-linha) e no PRETO E BRANCO saía letra escura sobre caixa escura no ecossistema inteiro. Antes de usar uma --m-*, conferir o nome no modos.js;
     conferir com foto em pb, dark, suave e grafite (claro e escuro), não só no modo de sempre. Item ativo do menu lateral NUNCA com style="color:var(--gold)"
     (no pb o dourado é quase preto sobre o menu preto) → classe .ativo com a cor do modo. FOTOS E DOCUMENTOS → PDF (assets/pdf-fotos.js): cada mídia
     já aparece como PÁGINA (prévia e PDF saem do MESMO desenharPagina), a folha fotografada é achada e endireitada sozinha (Otsu + maior mancha +
     quatro cantos + perspectiva), MELHORAR O TEXTO (documento = dividir pelo fundo desfocado), várias mídias por página, NOVA PÁGINA com ADICIONAR MÍDIA;
     nada sai do aparelho (vigia 7.8w). <label> de seletor de arquivo com o input por cima precisa de position:relative (senão o input cobre os botões
     de baixo — o PRETO E BRANCO do editor "não clicava"). Id de <style> injetado por JS é ÚNICO entre arquivos (bw-apps.js e bw-assinar.js usavam
     "bwaCss" e a janela 🔏 ASSINAR abria sem estilo desde 29/11) (auto: teste_pdf_fotos.py, teste_assinatura.py, vigia 7.8x).
278. FOLHA FIXA, MÍDIA LIVRE (dono, 30/11, app PDF: "o formato escolhido, ex. A4, deve permanecer intacto e a mídia ser enquadrada no modelo, livre dentro
     do quadro, como o editor de fotos"): a página NUNCA muda de tamanho/orientação sozinha por causa da mídia (a escolha é da pessoa: A4/Carta em pé ou
     deitada); a mídia mora DENTRO da folha com it.lay {x, y, z} (deslocamento em fração da célula, zoom sobre o encaixe), presa à célula por clip —
     prévia e PDF usam a MESMA conta (lugares()). Corte "entre os eixos" = alça no meio de cada lado que move os 2 cantos daquele lado pela normal.
     Vista de recorte com folga em volta (alça na borda ficava cortada) e toda conta de ponteiro desconta a folga. Imagem de teste lisa é achada como
     "folha" e o modo DOCUMENTO a deixa branca — no teste de pixel, MÍDIA INTEIRA + ORIGINAL antes (auto: teste_pdf_fotos.py).
354. ABRIR PSD: só o que o formato público garante (RGB/cinza 8 bits, camadas com pixels, nome, lugar, opacidade, visível). Dizer na tela o que NÃO entra (ajustes, efeitos, modos de
     mistura, máscaras, texto editável, 16 bits, PSB) com o caminho para resolver. Teste com PSD de verdade (psd-tools) comparando o pixel com a imagem pronta do arquivo.
366. FOTOS — camada de ajuste (f.locais) e liquefazer (f.liq) guardam só NÚMEROS em fração da foto; a máscara (cor tocada, céu, degradê) é refeita no tamanho de
     cada saída. "Ver onde vale" nunca sai no arquivo salvo (limparVer fora da prévia). Céu = claro/azulado e LISO ligado ao alto da foto (cópia pequena + ampliar
     suave). Cache do liquefazer leva junto a chave das manchas/ruído (o canvas de origem é o mesmo objeto). RAW: abre a foto pronta (JPEG) de dentro do arquivo —
     dizer na tela e no manual que NÃO é revelação; teste com RAW de mentira (TIFF + miniatura + foto grande) e, quando houver, com RAW real do dono.
     Em teste Playwright (Python) `d.default_value` é PROPRIEDADE: chamar como função derruba o tratador e o diálogo trava o teste.
422. EDITOR DE FOTOS no celular (21/12, dono): sobra SÓ A FOTO E OS ÍCONES. Painel só existe com uma ferramenta escolhida; tocar de novo no ícone fecha
     (fechar é do TOQUE, nunca de irAba(): SALVAR e atalhos chamam irAba na ferramenta já aberta e fechariam o painel). Cada .c-tit vira um grupo que rola para
     o LADO (agrupar()), um por vez, nada para baixo. Teste que clica em botão de grupo fechado importa docs/testes/_grupos.py. Faixa do topo vazia em TODO iPhone.
423. EDITOR DE FOTOS SEM AMARELO (21/12, dono): destaque branco em qualquer modo. Causas de amarelo que sobra: --bw-ambar vem do modo, e a pele global dos botões
     (brightway.css, html.bw-foco) pinta por NOME de classe (.pr-bt, .ed-b, .pg-bt…) com !important: classe nova pode herdar moldura sem querer. Fundo branco pede
     letra ESCURA (branco no branco sumiu em PRONTO). CSS novo vai no ÚLTIMO <style> da página: o primeiro (bwAntiMoldura) é apagado ao abrir. teste_fotos_compacto mede.
425. EDITOR DE FOTOS (22/12): BARRA DESLIZANTE nunca dentro de rolagem lateral — no Android o dedo muda o valor em vez de rolar. No celular os nomes dos ajustes
     ficam numa fila (.sl-fila) e aparece UMA barra por vez fora da rolagem (fatiar()); as escondidas continuam no painel (teste/atalho: __fotos.mostrarBarra(k)).
     A FOTO só anda/estica/gira com o dedo na ferramenta CORTE (fotoSolta()); texto, adesivo e logo arrastam em qualquer uma. Miniaturas dos filtros em lotes de 12 ms.
430. (22/12/2026, prints do dono) **EDITOR DE FOTOS: opção cortada ou empurrada para fora da tela no celular.** (a) A classe que quebra a linha do texto
  longo (`longa`) era posta DEPOIS de o painel ser fatiado em grupos: o texto ficava numa linha só e levava os botões embora. Marcar ANTES de fatiar; dica
  longa vai para o ⓘ e aviso de estado ("Revelado do sensor") fica curto e à vista. (b) CANVAS, TEXTAREA e o bloco de giro nunca dentro da fila que rola:
  vão embaixo, na largura toda. (c) Botão principal vem primeiro. (d) RECORTE POR COR: na borda a foto mistura fundo e pessoa e a mistura fica longe da cor
  escolhida (ouro com verde = fio amarelo-limão); limpar pela VIZINHANÇA do que saiu, não só pela distância da cor. (e) Conta por pixel ao arrastar barra:
  calcular pequeno e refazer inteiro ao soltar. Teste: `teste_fotos_recorte.py` (varre todos os grupos, 390 px).
433. (22/12/2026, prints do dono) **FOTO COLAGEM NO CELULAR = molde do editor de fotos** (assets/colagem-cel.js, classe html.fc-cel até 1100 px). Tela fixa: barra fina,
  colagem no espaço que sobra (medir() lê o palco de verdade, nunca uma % da altura), UM painel baixo, ícones embaixo; painel redesenhado por innerHTML chama
  BWColCel.grupos(caixa) no fim. (a) O ＋ da foto é um input de arquivo de verdade por cima do desenho, REAPROVEITADO entre os redesenhos (apagar o input com a galeria
  aberta perde a foto). (b) Trocar foto: esvaziar o lugar ANTES de importar, senão a nova entra também no 1º vazio. (c) Medir ao redimensionar usa o desenho ANTERIOR
  (GEO) com a grade nova: conferir se a célula ainda é polígono. (d) Sem texto de explicação nos painéis (dono: "tire os textos"). Teste: teste_colagem_celular.py.
435. **EDITOR DE FOTOS no celular: gesto com folga, camada atrás da foto e faixa que muda (22/12, dono: "um toque leve e ela gira e ainda dá um zoom", "scroll travado", "use o mesmo
  princípio do editor de vídeo").** (a) Dois dedos passam por `BWFotoGesto` (assets/fotos-gesto.js, antes do fotos.js e do colagem-cel.js): arrastar, zoom e giro só começam depois da folga e contam
  dali; a FOTO não gira com os dedos (só em CORTE) e o giro nunca troca o formato. (b) Dedo que o iPhone não avisou que saiu vira "segundo dedo": limpar a lista de dedos quando chega um toque
  `isPrimary`. (c) A foto tem lugar na ordem das camadas ("foto" em `f.ordem`): dá para mandar atrás dela. (d) Todo menu que rola entra na lista que deixa o touchmove passar (`.bwf-menu`).
  (e) Dois dedos na camada aumentam sem deformar; deformar é só pelas alças (muda a 195). (f) A faixa de baixo muda com o item escolhido (`desenharAbas`), as abas fora da vez ficam `hidden`, não somem.
  (g) Nunca `padding` inteiro no `.ed-top`: apaga a área do relógio do iPhone; mexer só nos lados. (h) Um clique da faixa = UM ouvinte: conferir DUPLICAR fazendo uma cópia só.
  (i) Trocar de ferramenta avisa "resize", que fecha o menu: abrir o menu ~90 ms depois. Teste: teste_fotos_dedo.py.
452. EXPORTAR DO EDITOR DE FOTOS (26/12, dono: "faça uma janela igual a do vídeo"; "salvar dá a entender que vai salvar o projeto"): botão que gera ARQUIVO se chama EXPORTAR; SALVAR fica para projeto e preset. A janela, a barra e a tela FOTO PRONTA moram em assets/fotos-exportar.js (BWFotoExp), que só recebe o que precisa do editor e não envia nada. GALERIA: app Android só com BWGaleriaNativa.versao() >= 2 (a 1 gravaria foto com tipo de vídeo); no celular cada foto vai SOLTA, nunca em ZIP; iPhone não deixa gravar em Fotos sem toque: a folha do sistema abre sozinha logo depois do EXPORTAR e o botão SALVAR FOTO fica de reserva. "Sem perda" = tamanho ORIGINAL da foto (o antigo MÁXIMA parava em 4096 px), com o teto do aparelho escrito na janela. PNG FUNDO TRANSPARENTE vale só para o arquivo: troca o fundo na hora de gerar e devolve no finally. 👁 do celular fica embaixo, à direita, preso ao topo dos controles abertos (olhoEmbaixo) (auto: teste_fotos_exportar.py).

## Pendências abertas (14)

- [ ] (23/12) teste-electron.mjs do pacote do PC falha 1 conferência desde antes da 1.9.95 (BW CENTRAL: --bw-app=fotos abre app-inicio.html?app=fotos e o teste espera fotos.html): atualizar o teste ou conferir o comportamento.
- [ ] (23/12) 🩺 DIAGNÓSTICO GERAL: dono ligar no celular (☰ → Enviar feedback → 🩺 GRAVAR DIAGNÓSTICO DESTA TELA) no editor de fotos ou na colagem, usar, tocar em 📌 MARCAR e PARAR E ENVIAR; dizer se a pílula atrapalha algum botão e se quer a filmagem da tela no PC. Pedido ao projeto do editor de vídeo (conferir o quadro FINAL depois da cor no 🩺 dele) entregue ao dono para colar lá.
- [ ] (08/12 20:20) TESTAR: nó CURVAS POR MATIZ (baixar só o verde, virar o azul do céu); ECO DA SALA num depoimento de sala vazia (ouvir se a voz
      ficou natural e se o atraso de 21 ms aparece na boca); REVELAR um RAW real (.ARW/.CR2) no PC e no celular; camada POR CIMA DE TUDO.
- [ ] TUTORIAIS A REFAZER (só depois de o dono testar e aprovar — regra 279): editor de vídeo (som, controle de ajustes, cor avançada), editor de fotos
      (ajustes, camadas de ajuste, RAW), PDF (recorte livre, comprimir, tarja, comparar).
- [ ] (08/12 19:40) TESTAR: CONTROLE DE AJUSTES num take com cor + som tratados (ligar/desligar, dosar, grupo, ★ e arrastar o preset para outro take); ECO DA SALA e
      sibilância num depoimento real; fotos: ＋ CÉU, ＋ UMA COR, LIQUEFAZER e abrir um RAW da câmera (mandar um .ARW/.CR2 se não abrir).
- [ ] (08/12) TIRAR PAUSAS: dono testar num depoimento real e dizer se o respiro padrão ficou natural. Faltam do estudo ArtCraft: cortar pelo texto, tempo em inteiros, fila/teto de memória do motor, som como relógio, PDF (comprimir, pesquisável, tarja), fotos (curvas/níveis, PSD), Lottie, comandos do assistente.
- [ ] (28/11) APP ANDROID: instalar o .apk novo (Downloads → App BW para Android), abrir o editor de vídeo com as fotos .HEIC e tocar no robô do
      assistente (deve pedir o microfone, gravar e responder FALANDO); dizer se ainda fecha.
- [ ] (24/11) APP ANDROID: dono abrir audioevideobw-eng.github.io/baixar no Android, tocar em BAIXAR O APP ANDROID (.APK), permitir a instalação, entrar
      com e-mail e senha e testar: editor de vídeo (importar, exportar → compartilhar), câmera/microfone (Tio Cláudio), editor de fotos. Para as
      atualizações instalarem por cima sem desinstalar: cadastrar a chave de assinatura (Claude gera e explica — 2 segredos no GitHub).
- [ ] (23/11 00:37, dono: "depois terminamos, grave o que falta") FALTA: (a) dono testar no iPhone — ＋ IMPORTAR/＋ abrindo a galeria, .MOV da câmera sem ⚠
      (importar de novo), rebote (dizer em qual parte ainda quica), folha MÍDIA vazia, pinça na prévia, layout de app, rastreio com mão/corpo reais;
      (b) dono testar no PC — laço de vários takes e avisos pequenos; (c) Claude — manual do usuário (Testes e soluções, editor de fotos no dedo, máscara por
      seleção, rastreio/elementos, laço), METODOS.md, pacote do app BW (VERSAO, cópia sem internet, novidades, tutorial) e, depois, o dono gera o .exe;
      (d) rodar docs/testes/teste_testes.py e teste_video_app.py inteiros (não terminaram na última rodada).
- [ ] (22/11) iPhone: abrir o EDITOR DE FOTOS no Safari e dizer se o desfoque de cima sumiu; testar ⚡ FAZER PROXY e a JANELA DE EXPORTAR no PC com takes reais.
- [ ] (20/11) MODOS: dono testar no PC e no celular (engrenagem → APARÊNCIA), dizer quais modos ficam, o que ajustar em cada um e mandar a logo/manual
      da marca para o teste do MINHA MARCA. (Decidido 20/11: a escolha fica por aparelho, não vai para a conta.) Claude: clarear as demais
      ferramentas página por página, ler manual em PDF, pôr a logo da marca no menu.
- [ ] (18/11 09:02–09:07, pedidos do dono na fila) EDITOR DE FOTOS: FEITO 10:10 (dono testar no celular: pintar máscara com o dedo e segurar para
      ver o antes) · ÁREA DE PERSONAGENS: FEITA 10:50 (dono testar logado com a IA real) · EDITOR DE VÍDEO: FEITO 11:30 (dono testar com vídeos reais do celular e exportar) · CARA NOVA: FEITA 12:10 nas galerias e no aplicativo (dono dizer se quer a cor também em menus/topo).
- [ ] (18/11) SEM INTERNET: dono tocar em PREPARAR PARA USAR SEM INTERNET, desligar o Wi-Fi e abrir EDITOR DE FOTOS, PDF e ORÇAMENTOS.
- [ ] (26/12 16h24) .aab 1.0.349 ENVIADO ao teste fechado Alpha (lançamento 10, 100%, SHA-256 71a7a041…), "Alterações em revisão". APROVADA 26/12 16h49, no ar para os testadores. Falta, num Android de verdade: EXPORTAR no editor de fotos deve gravar em Pictures/Brightway. PC: pacote + BW-Setup.exe no fechamento do dia (editor de fotos com EXPORTAR).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 21/12/2026 21:43 · Claude: Claude (dono: 'Sim'): EDITOR DE FOTOS novo — no celular só a foto e os ícones, ferramenta abre e fecha no toque, opções em grupos que rolam para o lado; topo vazio no iPhone; áreas FOTO e PRESET (presets em ícone com miniatura da própria foto, padrões ao criar e ao salvar); CORTE LIVRE com 8 alças e MÁSCARAS (bola, retângulo…) que se movem e esticam; formatos em ícone; tudo branco, sem amarelo. teste_fotos_compacto e _grupos novos. NÃO provado: iPhone real.
- 22/12/2026 00:23 · Claude: Claude (dono: 'Sim'): EDITOR DE FOTOS — no celular os ajustes viram fila de nomes com UMA barra por vez (rolagem não muda mais valor); filtros rolam sem trocar; a foto só anda/estica/gira na ferramenta CORTE; botão 👁 ORIGINAL (segurar mostra a foto original) ao lado do ANTES; miniaturas dos filtros aos poucos. Estudo e pedido da MÁSCARA DO VÍDEO (CapCut, Kdenlive, Shotcut) em docs/ESTUDO-MASCARA-VIDEO-2026-12-22.md para o projeto do Editor. NÃO provado: aparelho real.
- 22/12/2026 15:26 · Claude: Claude (dono: 'sim'): EDITOR DE FOTOS — MÁSCARA no modelo da do vídeo (9 formas, meia tela, arrastar/esticar/girar na foto, só a área/esconder/desfocar, borda suave; na foto e nas camadas); RECORTE POR COR (tocar na cor ou AUTOMÁTICO, até 6 cores, PNG NA EDIÇÃO vira camada, baixar PNG, outra foto no fundo; fotos-recorte.js novo, tudo no aparelho); opções que apareciam cortadas no celular consertadas (texto longo no ⓘ, CURVAS inteira, botão principal primeiro); alças da camada brancas. teste_fotos_recorte novo. NÃO provado: iPhone real.
- 22/12/2026 16:51 · Claude: Claude (dono: 'Publique'): FOTO COLAGEM no celular refeita no molde do editor de fotos — colagem ocupa a tela, ferramentas só como ícone, tipos e estilos rolam para o lado, uma barra por vez, formato em ícone, sem textos de explicação; ▶ PREVIEW em tela cheia com barra da animação e VOLTAR (celular e PC); ＋ da foto abre a galeria daquele lugar e ⇄ troca a mídia; destaque branco; trocar foto não repete mais em outro lugar. colagem-cel.js e teste_colagem_celular novos. NÃO provado: iPhone real.
- 22/12/2026 18:37 · Claude: Claude (dono: 'após as modificações publica para os testadores no play store… e site, pc'): EDITOR DE FOTOS no celular no mesmo princípio do editor de vídeo — a faixa de baixo muda com o que está escolhido (foto × camada, texto, logo), botões rápidos ao lado, ajustes transparentes por cima da foto; dois dedos com folga (toque leve não gira nem dá zoom), a foto só gira em CORTE; camadas sobem, descem, vão para trás da foto e são arrastadas na lista; cadeado; menu rola até o fim; ajuste por camada. FOTO COLAGEM: assunto ESCOLINHA com 32 modelos (18 normais, 8 de Natal, 6 de Ano Novo) no visual das capas e com a logo original, sem pessoas; logo trocável pela da pessoa (fica no aparelho). fotos-gesto.js, colagem-escolinha.js, teste_fotos_dedo e teste_colagem_escolinha novos. NÃO provado: iPhone real.
- 22/12/2026 18:52 · Claude: Claude (dono: 'e site, pc'): APP BW 1.9.93 a partir do pacote PUBLICADO 1.9.92 — cópia sem internet com o site de hoje (editor de fotos novo, colagem com Natal, Ano Novo e Escolinha, editor de vídeo v139, Meu CNPJ), novidades; teste-app ✓; pacote 87,6 MB. BW-Setup.exe 1.9.93 gerado pelo Claude no PC do dono (Explorador em segundo plano, nova guia, sem tomar a tela) e publicado (51,9 MB, versão conferida dentro do .exe).
- 26/12/2026 16:09 · Claude: Claude (dono: 'faça uma janela igual a do vídeo', foto direto na galeria, 'altere para Exportar', olho embaixo à direita, PNG fundo transparente sem perda; 'Sim' às 16h08): EDITOR DE FOTOS com janela EXPORTAR (opções, barra, FOTO PRONTA; assets/fotos-exportar.js novo), tamanho ORIGINAL, PNG FUNDO TRANSPARENTE com corte da parte vazia, 👁 no canto de baixo no celular. App Android: BwGaleria versão 2 grava foto em Pictures/Brightway (vale a partir do próximo app). Regra 452, teste_fotos_exportar.py. NÃO provado: aparelho do dono e a peça Java num Android de verdade.
- 26/12/2026 22:34 · Claude: Claude: FECHAMENTO DO DIA (regra do dono: site, Android e PC juntos). PC 2.0.0: pacote + BW-Setup.exe com o editor de fotos novo (janela EXPORTAR, PNG fundo transparente, olho embaixo); instalador aberto por dentro: site e motor idênticos ao pacote, nenhuma chave dentro. Android 1.0.349 já no ar para os testadores. NÃO provado: instalação num PC limpo e aparelho do dono.
