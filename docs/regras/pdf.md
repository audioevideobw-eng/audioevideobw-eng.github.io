# PDF (BW PDF)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Tudo no aparelho: fotos e documentos → PDF com folha fixa e mídia livre, juntar, separar, assinar (dedo e certificado A1), marca d'água, comprimir, pesquisável, tarja conferida, comparar.

**Arquivos principais:** pdf.html, assets/pdf-fotos.js, assets/pdf-mais.js, assets/bw-assinar.js

## Regras e erros já vividos nesta área (8)

24. Ferramentas de IA/PDF (assistente.html, transcricao.html, pdf.html; categoria MARKETING = marketing.html): a IA e os PDFs rodam NO APARELHO
    (Chrome Gemini Nano / Transformers.js / pdf-lib). Nunca colocar chave de API de IA no site; IA na nuvem só por Edge Function do Supabase
    com a chave guardada lá. Essas ferramentas não gravam nada na conta (só preferências ui_* locais).
60. CERTIFICADO DIGITAL (assets/bw-assinar.js): o .pfx e a senha NUNCA saem do aparelho (sem fetch/upload/supabase/BWSync/localStorage no
    módulo — vigia); senha em type=password, limpa depois de cada tentativa e nunca guardada; "lembrar" guarda só o ARQUIVO no IndexedDB
    bw_cert (opt-in, ESQUECER apaga). Os A1 da ICP-Brasil vêm no formato ANTIGO (chave 3DES + certificados RC2-40): WebCrypto não abre,
    por isso node-forge. Teste SEMPRE com certificado de TESTE criado na hora (nunca o do dono) e valide com pdfsig ("Signature is Valid").
    O Claude não digita senha de certificado: o dono digita (auto: teste_assinatura.py).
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
308. CORTE É MÁSCARA, GIRO É LIVRE (app PDF, dono 02/12: "girar livre e não só em 90, com círculo que você segura e gira; o corte precisa cortar e não
     redimensionar; a mídia fica parada e o corte vem; mexer num eixo não altera o outro"): o tamanho e o lugar da mídia saem do arquivo SEM o corte (dims,
     recortado) e o corte é só um recorte (clip) no espaço da mídia — antes a parte recortada era reencaixada e crescia. Giro livre = it.ang aplicado na hora
     de desenhar (rotate em volta do centro), além dos ±90° (it.rot, que mexe nos cantos). Na prévia: círculo de giro acima da área visível (embaixo se sair da
     folha), encaixe em 0/90/180/270 a ±4°, Shift de 15 em 15, dois dedos também giram; pílula no meio de cada lado puxa só aquela borda. Alças medidas em px
     da TELA (ED.px = px do desenho por px da tela), não do desenho. Teste: pixel antes/depois do corte só muda na faixa cortada (teste_pdf_fotos.py).
346. RECORTE LIVRE DO PDF (dono, 06/12): marcar os 4 cantos como a caneta da Adobe — o ponto entra ao SOLTAR (o dedo ajusta antes), a LUPA fica num canto
     da prévia com zoom 4× no ponto e foge para o outro lado quando o dedo está embaixo dela; o contorno é desenhado já ordenado (nunca cruza) e, no 4º ponto,
     os cantos viram TL·TR·BR·BL (ordenarCantos), a perspectiva endireita a página e giro/cortes/lugar zeram. Elemento com atributo hidden dentro de um
     contêiner cuja regra põe display:block precisa de regra própria [hidden]{display:none} (a lupa nunca sumia) (auto: teste_pdf_recorte.py).
352. TARJA EM PDF nunca é retângulo por cima: a página tarjada é refeita como IMAGEM (o texto de baixo deixa de existir) e o arquivo pronto é RELIDO (página tarjada sem nenhuma letra; termo
     procurado ausente em todas as páginas) — só baixa se a conferência passar; o teste confere que a conferência ACUSA um PDF sem tarja. Compressão por imagem diz o que se perde
     (assinatura digital, formulário, links) e não oferece o arquivo quando ele não fica menor. Camada de texto invisível = drawText com opacity 0 na fonte padrão (só Latin-1: filtrar antes).
358. AVISO DE UMA FERRAMENTA DE CLICAR NA IMAGEM nunca fica POR CIMA da imagem (PDF, recorte livre: a barra "Toque no 4º canto" cobria os cantos de baixo da página) —
     vai para a barra de título/fora da área de toque; o teste confere com elementFromPoint que os 4 cantos da imagem recebem o toque.

## Pendências abertas (8)

- [ ] (23/12) APP DO PC 1.9.95 — dono instalar pelo BW-Setup.exe novo e testar: botão direito num PDF → Abrir com → BW (abre no leitor); Marketing → GRAVADOR DE TELA dentro do app (tela + som do computador + microfone). O "Abrir com" só aparece para quem instalar pelo BW-Setup novo (quem só tocar em ATUALIZAR ganha o resto, não o registro no Windows).
- [ ] (23/12) BW PDF → 📖 LER: dono abrir um PDF de verdade no celular e no PC (rolar, pinça, buscar uma palavra, tela cheia, PDF com senha) e dizer o que falta para virar o leitor do dia a dia.
- [ ] (16/12 12:50) LANÇAMENTOS e SETAS LATERAIS: dono conferir no celular (itens fechados, dias, filtros) e no PC (seta › nas abas do BW PDF e no acesso rápido); dizer se os FIXOS
      também devem ficar só com o título.
- [ ] TUTORIAIS A REFAZER (só depois de o dono testar e aprovar — regra 279): editor de vídeo (som, controle de ajustes, cor avançada), editor de fotos
      (ajustes, camadas de ajuste, RAW), PDF (recorte livre, comprimir, tarja, comparar).
- [ ] (08/12) TIRAR PAUSAS: dono testar num depoimento real e dizer se o respiro padrão ficou natural. Faltam do estudo ArtCraft: cortar pelo texto, tempo em inteiros, fila/teto de memória do motor, som como relógio, PDF (comprimir, pesquisável, tarja), fotos (curvas/níveis, PSD), Lottie, comandos do assistente.
- [ ] (06/12) Testar no celular e no PC: 🔊/＋ dos sons do editor de vídeo e o ✎ RECORTE LIVRE do PDF (foto torta de um documento); depois refazer o tutorial do PDF.
- [ ] (30/11) PDF: dono testar FOTOS E DOCUMENTOS → PDF no celular com uma foto de verdade de um recibo (folha achada sozinha?) e dizer se faltou algo.
- [ ] (29/11) BW CENTRAL: dono atualizar o BW do PC para 1.9.67, abrir BW CENTRAL, desinstalar e instalar um app (ex.: BW PDF) e conferir o ícone
      "BW PDF" na Área de Trabalho abrindo direto no PDF; no celular, ↗ CRIAR ÍCONE de um app. Decidir: conta nova começa com o combo inteiro
      (hoje) ou só com alguns apps? BW-Setup.exe 1.9.67 depende do PC do dono (quem tem o BW atualiza sozinho).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 02/12/2026 22:50 · Claude (dono: "a mídia precisa girar livre e não só em 90… círculo de giro que você segura e gira… o corte precisa cortar e não
  redimensionar, a mídia fica parada e o corte vem; quando corta outro eixo, não altera"): FOTOS E DOCUMENTOS → PDF — barra ⟳ GIRAR LIVRE (−180…180) + ↺ 0°
  e CÍRCULO DE GIRO na prévia (segurar e girar; encaixa em 0/90/180; Shift = 15°; dois dedos também giram); o corte das bordas virou MÁSCARA: a mídia não
  muda de tamanho nem de lugar, só a borda escolhida entra, e as pílulas no meio de cada lado cortam arrastando. teste_pdf_fotos (+8 × 1280/390) e
  teste_pdf_visor 0 falhas; vigia ✅. pdf-fotos.js v4, sw v363. PENTE FINO 308.
- 06/12/2026 22:55 · Claude (dono: "no áudio do editor de vídeo o alto-falante para ouvir a prévia e o + para adicionar" + "no PDF, área de recorte livre como a caneta da Adobe, com zoom ao lado nas quinas; ao fechar os 4 pontos a página fica no enquadramento certo"):
  (1) EDITOR DE VÍDEO › Áudio: cada som tem 🔊 (ouvir antes; tocar no cartão também só ouve) e ＋ (pôr na linha do tempo); a prévia para no play e ao pôr.
  (2) PDF › ajuste da página: ✎ RECORTE LIVRE · MARCAR OS 4 CANTOS (em qualquer ordem, com LUPA 4× ao lado do ponto, ↶ desfazer ponto, Esc sai) e
  ⌖ AJUSTAR OS CANTOS; no 4º ponto a página é endireitada pela seleção e enquadrada na folha. Testes: teste_pdf_recorte (novo, mouse e dedo, 0 falhas),
  teste_video_sons (+6), video, video_app, pdf_fotos, pdf_visor 0 falhas. video-editor v101, pdf-fotos v5, sw v394. PENTE FINO 345–346.
  Tutorial do PDF a refazer no fim (regra 279). App do PC/.exe: na próxima entrega.
- 08/12/2026 08:40 · Claude (dono, com o ArtCraft Launcher aberto no PC: "quero só que aprenda as ferramentas e sistemas internos para melhorar nossas próprias ferramentas e app"): ESTUDO dos apps ArtCraft (FilmCraft, PhotoCraft, EffectCraft, SoundCraft, PdfCraft; licença MIT/Apache-2.0 — dá para portar fórmulas com crédito) em docs/ESTUDO-ARTCRAFT-2026-12-08.md: tempo em inteiros, som como relógio, fila de quadros com prioridade, pular quadros atrasados, teto de memória, abaixar a música na fala, normalizar −14 LUFS no export, cortar pelo texto/tirar pausas, PSD e camadas de ajuste, Lottie, OCR/comprimir/tarja no PDF, comandos únicos para o assistente. Nada alterado no site.
- 08/12/2026 11:00 · Claude (dono: "faça todas as ferramentas primeiro e eu faço os testes depois"): (1) EDITOR DE VÍDEO → ✍ CORTAR PELO TEXTO (painel SOM e menu do take): o som do take vai para a IA Brightway (confirm antes), as palavras aparecem para tocar e riscar; RISCAR VÍCIOS (éé, hum, né), RISCAR REPETIDAS, RISCAR UM TRECHO, riscar toda vez que aparece, ▶ ouvir a palavra; CORTAR tira os trechos (pedaços colados, desfazer devolve); a transcrição fica guardada por mídia enquanto o editor está aberto. (2) PDF ganhou 3 abas (assets/pdf-mais.js, tudo no aparelho): COMPRIMIR (3 níveis, tons de cinza, texto continua pesquisável, avisa quando o PDF já é enxuto), PDF PESQUISÁVEL (lê página escaneada com o Tesseract e põe o texto por baixo da página original; copiar o texto) e ▮ TARJA (desenhar, TARJAR CPF/CNPJ/e-mail/telefone/valores, tarjar toda vez que aparece; a página tarjada vira imagem e o app RELÊ o arquivo para conferir que nada sobrou). Testes novos teste_video_texto e teste_pdf_mais (0 falhas × 1280/390; IA e Tesseract SIMULADOS — o leitor real não baixa aqui); vigia ✅ (regra nova pdf-mais). video-editor v105, pdf-mais v1, sw v398. Regras 351–352.
- 08/12/2026 16:35 · Claude (dono: "pode fazer todas as tarefas e eu vou testar depois"): (1) PDF → aba COMPARAR: PDF de antes × de depois, página com página — em vermelho o que mudou na imagem, embaixo o texto que saiu (−) e entrou (+), SÓ AS QUE MUDARAM e relatório .txt; comando "comparar pdfs". teste_pdf_comparar (novo, 0 falhas × 1280/390), teste_pdf_mais 0 falhas. Achado: ids cGo/cA… já eram da aba Certificado (regra 96 de novo) → prefixo kp. (2) MANUAL 89 → 92 p.: "Som inteligente, cortes pela fala e Meus padrões", "PDF: comprimir, pesquisar, tarjar e comparar", "Cor avançada, PSD, Lottie e comandos por voz". (3) APP BW 1.9.81 a partir do pacote PUBLICADO 1.9.80: cópia sem internet com o site de hoje, tutorial e novidades; teste-app ✓; pacote 85,8 MB. NÃO feito do estudo ArtCraft (dito ao dono): som por AudioWorklet, camadas de ajuste não destrutivas nas fotos, LUT .look, recorte por IA (SAM) no Motion. pdf-mais v3, sw v400.
- 08/12/2026 17:35 · Claude (dono, print: "ajuste o aviso que fica atrapalhando a clicar nas pontas na ferramenta de PDF"): no ✎ RECORTE LIVRE o aviso "Toque no Nº canto" + ↶ DESFAZER PONTO + ✕ SAIR saiu de cima da página e foi para a barra de título da janela — os 4 cantos ficam livres (PC e celular). teste_pdf_recorte (+1), pdf_fotos 0 falhas; vigia ✅. pdf-fotos v6, sw v401. PENTE FINO 358.
- 16/12/2026 12:50 · Claude (dono, prints do celular e do BW PDF no PC: "setas de omissão na área de lançamento, omissão e revelação dos grupos, cada lançamento só com o título" +
  "no PC os botões do canto direito ficam cortados e não dá para rolar — barra de movimento ou seta lateral"): LANÇAMENTOS (PJ e PF) — a caixa da lista tem seta; 🔎 FILTRAR E PROCURAR
  fica atrás de uma seta (avisa "filtro ligado"); cada DIA abre e fecha (com a quantidade) + ▸ FECHAR OS DIAS; cada lançamento mostra só o título e o valor e abre no toque (detalhes,
  etiquetas e botões) + ▾ ABRIR TODOS (lembrado no aparelho). PC: SETAS ‹ › nas fileiras que rolam para o lado (abas do PDF, acesso rápido, câmbio, abas das páginas novas) e o topo não
  corta mais em janela estreita. teste_lancamentos_setas (novo) 0 falhas × 1280/390; lancamentos, servico_produto, fiscal_nota, ambientes, layout, fixos_pagina, apps_gestao, atalhos 0
  falhas (conferencia_pj: as 6 antigas). NÃO testado em aparelho real. Tutoriais que passam pelos Lançamentos ficam para refazer (regra 279). layout.js v127, brightway.css v59,
  lancamentos.js v17, sw v487. PENTE FINO 416–417.
- 23/12/2026 02:25 · Claude: Claude (dono: 'passei raiva tentando abrir um PDF… faça tudo'): BW PDF ganhou a aba 📖 LER — leitor no aparelho: rolar, zoom (botões e pinça), ir para a página, buscar no texto com a ocorrência marcada, tela cheia (no celular já abre assim), compartilhar, PDF com senha e volta à página onde parou; PDF grande não pesa (só desenha as páginas de perto). App instalado no computador passa a aparecer no 'Abrir com' de PDF (manifest file_handlers). pdf-ler.js e teste_pdf_ler novos. NÃO provado: aparelho real; pinça só no dedo de verdade.
