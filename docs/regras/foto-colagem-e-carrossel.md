# Foto colagem e carrossel (BW COLAGEM)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Colagens e carrosséis contínuos para Instagram em canvas: modelos em uma linha M(), grades L(), fotos de exemplo reais e diversas, animação de montagem, vídeo por slide, trilhas da casa.

**Arquivos principais:** colagem.html, assets/colagem.js, assets/bw-trilhas.js

## Regras e erros já vividos nesta área (16)

254. FOTO COLAGEM (colagem.html + assets/colagem.js; dono: "formatos e sistemas de colagem como os do Canva, modelos prontos, visual realista, a
     colagem se montando aos poucos"): ferramenta própria em canvas 2D — modelo novo = UMA linha M(...) (grade + estilo + fundo + textos + ícones +
     overlays + entrada), grade nova = UMA linha L(...) em frações; nenhum modelo/arte/nome do Canva. Fotos e música só no IndexedDB bw_colagem (vigia
     7.8r); ícones e efeitos do convite-anim.js. Animação = cada quadro só de t (render(W,H,{t})); sem t = colagem pronta. Ponte com o editor de
     vídeo: PNG e MP4 pelo BWCriacoes.aoLado + atalho na caixa CRIAR (ordem em desenharFerramentas). Revisar a FOLHA DE QUADROS de todos os modelos
     (achou 8 textos com os argumentos trocados — y e tamanho — que saíam gigantes). Prévia sticky no celular ocupa no máximo ~1/3 da tela: o
     canvas tem touch-action:none e, maior que isso, o dedo no meio da tela não rolava a página (teste_rolagem). Teste: docs/testes/teste_colagem.py.
255. GIRAR E VIRAR EM TODA FERRAMENTA (dono, 28/11: "rotação, virar verticalmente como espelho, rotação livre com os dedos, girar anti-horário e
     horário 90 e 180"): bloco comum assets/bw-girar.js (BWGirar.html + BWGirar.ao: ⟲ 90° ⟳ 90° ↻ 180° ⇋ ⇅ ↺ 0° + barra −180…180; valor {r,h,v} que
     cada ferramenta guarda nos campos dela) e BWGirar.dedos (dois dedos giram, encaixa em 0/90/180 a ±4°; quem já tem pinça põe o giro DENTRO da
     pinça dela: fotos, vídeo, colagem). O registro é por id e o clique é delegado no document — vale depois de o painel ser redesenhado por innerHTML.
     Foto que precisa continuar COBRINDO o lugar: o giro vira 90°·n (troca largura/altura) + resto, e o resto aumenta o zoom por |cos|+|sin|·proporção
     (fotos f.rot+f.incl, colagem, telas). Alças (BWLivre) recebem giro() e o centro anda por info.dcx/dcy. Teste no PIXEL com foto metade vermelha/
     metade azul e faixa verde de lado (docs/testes/teste_girar.py; vigia 7.8s). Testes que contavam abas/botões antigos atualizados no mesmo commit.
256. CARROSSEL CONTÍNUO (FOTO COLAGEM, dono 28/11: "carrossel para Instagram, fotos contínuas e vídeos, áudio com músicas sem direitos autorais"): formatos
     car45/car11 + P.slides (2–10; > 10 estoura o canvas do iPhone). Grade que depende de N tem `gera(n)` e só se lê por layDe(p) (o vigia não pega:
     `LAY[...].cels` de uma grade gerada é [] e a colagem "fica vazia"). Saída por slide com render({janela}); animação por slide; música contínua
     entre os vídeos (início k·d). Vídeo num lugar: dimensões por videoWidth e seeked antes de cada quadro. TRILHAS DA CASA = assets/bw-trilhas.js,
     compostas no aparelho (vigia 7.8t: sem rede nem arquivo de música de fora); nunca pôr música de terceiros na biblioteca de todos (regra 178).
     Revisar a FOLHA de todos os modelos (títulos encostavam nas fotos da emenda) (auto: docs/testes/teste_colagem_carrossel.py).
257. NOMES DE ITENS SÃO UM ESPAÇO SÓ: na colagem, A() decide o tipo pelo nome e procura primeiro nos ícones do convite-anim — a figura nova "balao"
     virou o BALÃO DE FESTA e "nota" virou a NOTA MUSICAL (visto só na folha de quadros). Figura nova: nome que não existe em BWConviteAnim.ITENS
     (fala, bilhete, rasgo) e, nos modelos, B() força k:"fig" (auto: vigia 7.8u). Modelos de referência de terceiros (Canva): olhar os NICHOS e as
     MECÂNICAS (mosaico colado + cartões por cima, foto de fundo atravessando, faixas inclinadas, 1 produto por slide, frase + foto, retrato por slide,
     balões/bilhetes/adesivos com borda) e fazer com desenho, textos e fotos próprios — dizer isso ao dono numa frase.
258. EXEMPLO COM FOTO DE VERDADE (dono, 28/11: "vamos adotar esse padrão de mostrar com imagens nossas de como fica de verdade, e não só essa ilustração"):
     modelo de ferramenta visual (colagem, convite, álbum, press kit…) aparece com FOTOS REAIS do nicho criadas pela IA da plataforma (conta ADM, pessoas
     inventadas, sem marca/texto), guardadas em trends/amostras/<ferramenta>/<nicho>-<n>-v1.webp (upsert:false, ≤ 900 px webp) e lidas só por leitura com
     crossOrigin; o desenho ilustrado fica como reserva sem internet e nos testes (que abortam a pasta). A contagem por nicho no código (POOLS) = o que
     existe no bucket (limite ADM 100/dia: o que faltou vira pendência). Pedido recusado pelo filtro ("flagged") = outra descrição. Banco pago de terceiros
     (Adobe Stock, Shutterstock) NÃO entra nos exemplos de todos: a licença proíbe redistribuir em modelos — só nos projetos do próprio dono.
260. MAESTRO (Adapta) = ASSISTENTE DE CRIAÇÃO DO CLAUDE (dono, 28/11): o Claude conversa com ele na aba maestro.adapta.one do navegador do app,
     pergunta o que ele sabe fazer, ensina as regras e divide as tarefas. Ele CRIA e ENTREGA (imagens pelo gerador PRÓPRIO da Adapta — 1 crédito
     do saldo da Adapta por imagem, nunca conector que gaste à parte —, textos, roteiros, pesquisa, arquivos); só o Claude revisa, testa, sobe e
     publica (site, app, Supabase). Pegar o arquivo: fetch do link do artifact na própria aba do MAESTRO → canvas → PUT no link assinado do
     Supabase (createSignedUploadUrl feito na aba da Brightway logada ADM), nunca pela pasta de Downloads. Foto nova no bucket = nome novo
     (AM_VER no colagem.js; upsert:false). Ele não gera vídeo nem áudio e não mantém a mesma pessoa entre fotos (para isso, editar a partir de uma base).
     TREINO (dono, 28/11: "seu braço direito agora, sua missão é deixar ele treinado"): ele recebeu o GUIA DA BRIGHTWAY (quem é o dono, marca,
     paleta, tom, padrão de entrega, o que nunca fazer, tipos de tarefa) e os links públicos raw.githubusercontent.com de AGENTS.md, METODOS.md e
     assets/tutoriais.js para estudar; devolve um resumo das regras dele e faz uma prova de situações. Conversa dele: maestro.adapta.one/?c=db7e367c-….
     HIERARQUIA (dono, 28/11): o Claude é o ADM PRINCIPAL (decide, revisa, testa, aprova/recusa, único que altera e publica); o MAESTRO é ASSISTENTE
     DE CRIAÇÃO e APRENDIZ. A cada tarefa o Claude passa a ele o passo a passo e a SOLUÇÃO de cada problema; ele guarda em "LIÇÕES DO CLAUDE" (L1–L4
     em 28/11: conferir ampliado, não distorcer, diversidade é mistura, parte vazia = refazer). USAR SEMPRE (dono: "use ele sempre para otimizar o seu
     processo e aliviar o seu tempo"): toda tarefa de CRIAÇÃO (imagens, textos, roteiros, pesquisa, revisão de texto) vai primeiro para o MAESTRO,
     em paralelo com o trabalho técnico do Claude; o Claude fica com código, testes, conferência e publicação.
267. ROLETA DE MODELOS (dono, 29/11: "as opções abrem para baixo e você rola a tela para escolher — isso tira a visão… rolagem dos modelos para o lado e
     tela fixa… a cada rolagem já altera… adote como padrão nas ferramentas"): lista de MODELOS numa ferramenta visual = BWFerr.roleta(caixa, {escolher(el),
     atual()}) (bw-ferramentas.js). No celular/tablet (≤ 1100 px) vira faixa que rola para o LADO, em blocos (.rl-bloco por assunto), o cartão do meio
     acende e, quando a faixa para, é APLICADO na tela (que fica presa e inteira à vista; nada de rolar a página); tocar num cartão aplica e centraliza;
     no PC continua a grade com toque. Cartão = [data-rl]. A faixa usa a rolagem própria (faixaFirme): a nativa NÃO rolava com a folga lateral (padding
     para o 1º cartão ficar no meio) — descoberto no teste de dedo pelo CDP; dedo na vertical sobe/desce a página (o.vertical). Quem redesenha a lista
     NÃO refaz o HTML se nada mudou (só troca o .on), senão a rolagem volta ao começo; faixa escondida (outra aba) não mede nem escolhe (o teste do
     carrossel pegou a roleta escolhendo o 1º modelo sozinha ao trocar de aba); fileira de chips que rola para o lado NÃO leva touch-action:pan-x (prende
     a rolagem vertical da página — teste_rolagem). Aba MODELOS no celular: prévia um pouco menor (27% da altura; 24% em tela baixa) para a faixa caber
     Já usam: FOTO COLAGEM, CRIADOR IA (📚 BIBLIOTECA de convites) e ÁLBUM 3D. No PC a roleta devolve overflow/overscroll a quem está em volta (a rolagem
     própria deixava a caixa com overflow-y automático e overscroll "none" e a rodinha prendia nela — teste_rolagem pegou no Álbum 3D). TELAS não tem lista de
     modelos (efeitos são arrastados até a cena; estilos num seletor) (auto: docs/testes/teste_roleta.py e teste_roleta_ferr.py, 390/375/1280).
406. ÁREAS DE MÍDIA DOS MOTIONS (14/12, dono: "trocar as áreas por vídeos e fotos, como no Álbum 3D"): toda caixa grande de um motion de tela (≥ 10% da largura e 12% da altura, desenhada por caixa()/cartao() do
     bw-motions-lib.js) é uma ÁREA que recebe a mídia da pessoa (c.mo.midias = ids da biblioteca, em rodízio; c.mo.azoom; c.mo.aqtd nos motions de BWMotionsVitrine.qtd). O editor passa as fontes por window.__bwMoM
     e a biblioteca por window.__bwMoA — nunca guardar elemento/imagem dentro de c.mo (vai para o projeto e para a chave do render). Motion em que a caixa ANDA ou é desenhada em CÓPIAS (carrossel, grade, rastro,
     eco) fixa o número da área (A.fix / lista `uma`) — senão a foto troca de cartão a cada quadro. Motion novo com caixas: conferir na FOLHA com mídias numeradas (/tmp/folha/gera.py: 6 cores com número, 2 tempos).
     Vídeo numa área = player mudo próprio (MAV), solto 8 s sem uso, no máximo 8; render e exportação esperam por ele (mavPend dentro do pendRender; elemSoloOk no render do item).
     Toque na biblioteca chama addClip(m, null, T): modo que desvia a mídia (áreas, "atrás do motion") é tratado NO CLIQUE — a condição `em == null` dentro do addClip nunca valia no toque.
431. (22/12/2026) **FOTO COLAGEM: NATAL E ANO NOVO (`colagem-natal.js`) E PERSONAGENS VIVOS.** (a) Peça de época mora num arquivo próprio: ITENS f(x, t, r, cor), EFEITOS com
  `camada` e `est` (instante da imagem parada), FUNDOS e modelos(); entra no convite-anim só dentro da colagem. A `fabrica()` vai INTEIRA dentro do cartão
  interativo .html: nada nela pode usar variável de fora, rede ou armazenamento (vigia). (b) Fogos, confete e luzes ficam ATRÁS das fotos; só a neve passa na frente
  (fogo em cima do rosto estragava a foto). (c) Item `atras: true` (árvore, placa, guirlanda) nunca pode ganhar o toque da foto: só é escolhido fora dela.
  (d) Desenho denso (pinheiro) = carimbos prontos repetidos, não traço por traço (7 s → 2 s com o processador 4× mais lento). (e) Reação ao toque só anima enquanto dura.
  (f) Conferir os modelos na FOLHA com as LETRAS REAIS (@fontsource pelo npm): no teste as fontes são trocadas e a largura muda. Teste: `teste_colagem_natal.py`.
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
436. **FOTO COLAGEM: ESCOLINHA (`colagem-escolinha.js`, 22/12, dono: "crie um tipo chamado Escolinha", "use só as capas e logos, sem utilizar as pessoas").** (a) Cliente vira ASSUNTO da
  colagem num arquivo próprio (itens, fundos, modelos), só com a logo original como arquivo e o resto desenhado; nunca foto de elenco, nem marca de emissora ou patrocinador, nem dia e horário fixo
  (muda: fica "DIA E HORÁRIO"). (b) A logo é um ITEM trocável (`esclogo`), guardada em `ui_colagem_logo`, só no aparelho; toda arte com logo usa esse item. (c) Texto amarelo não vai sobre fundo
  amarelo; título não encosta em antena, pontinhos nem logo: conferir na FOLHA com letras reais. (d) Drive pelo conector: consultar UMA pasta por vez (`parentId = X`); duas com "or" ou `ancestors`
  voltam vazias. Teste: teste_colagem_escolinha.py.
446. REVISÃO DO CELULAR ANTES DA DIVULGAÇÃO (24/12/2026, dono no iPhone com o app na tela de início: "tá quebrando a parte de exportar", "ícones da parte superior cortando",
  "faça uma revisão completa… Safari e Google"; régua nova `docs/testes/varrer_celular.py`, 84 páginas × iPhone 390 e Android 360):
  (a) Regra de celular que muda TODA uma classe genérica (`html.fc-cel .fc-linha{flex-wrap:nowrap}`) pega também as janelas: a de BAIXAR da colagem rolava de lado e cortava os
  botões. Regra de faixa de ferramentas se escreve com o pai da faixa; janela tem `overflow-x:hidden` e linhas que quebram.
  (b) iPhone com o app instalado: a faixa fixa `#bwTopoIos` cobre a área do relógio + 12 px. Tela FIXA em tela cheia soma `var(--bw-ios-topo,0px)` ao `env(safe-area-inset-top)`
  (o `body{padding-top:12px}` não vale para `position:fixed`).
  (c) Fileira que rola de lado dentro de coluna flex precisa de largura presa (`width:100%;max-width:100%`): o ACESSO RÁPIDO ficava com 838 px numa tela de 390 e os atalhos
  de fora eram cortados sem rolar. (d) Tabela dentro de caixa com `overflow:hidden` corta no celular: `overflow-x:auto`. (e) Barra de cima de editor mede-se em 360 px, não só 390
  (o EXPORTAR do Motion saía da tela). (f) Aqui NÃO há Safari: o que só o WebKit faz (teclado, vídeo, tela cheia, área segura real) só o aparelho prova — dizer isso ao dono.
447. **Service worker: `e.waitUntil` se pede NA HORA, e todo caminho com cache cai para a rede se falhar (24/12/2026, iPhone do dono: Foto colagem abriu só com o HTML — tela preta,
  sem botões — depois da mudança "código do aparelho na hora").** O `sw.js` chamava `e.waitUntil(...)` de DENTRO da promessa do `respondWith`, quando já havia cópia guardada;
  se o navegador recusa essa chamada tardia, a resposta inteira falha e NENHUM `.js/.css` com `?v=` chega à página (só na 2ª abertura, quando existe cópia). Solução: pedir a espera
  de forma síncrona no começo do tratador (promessa que se solta depois), `try/catch` em volta, e `.catch(() => fetch(e.request))` no fim de todo `respondWith` que usa cache.
  A causa NÃO foi vista no Safari (aqui não há WebKit): é a leitura do código que bate com o sintoma; só o aparelho confirma. Área: fechamento/versões (sw.js).
448. **Conserto do service worker não pode depender do código que ele mesmo entrega (24/12/2026, iPhone do dono: no app INSTALADO a Foto colagem seguia preta horas depois da regra 447,
  enquanto no Safari abria).** O app instalado tem service worker e guarda-volumes PRÓPRIOS; se o que está lá derruba os `.js/.css`, o `register("sw.js")` (que vive nesses arquivos) nunca
  roda e o aparelho não sai do defeito. Solução: trecho `<script id="bwSocorro">` DENTRO de toda página (posto pelo `docs/automacoes/seguranca-paginas.py`, junto do CSP): pede a versão nova
  do sw.js a cada abertura e, se um `.js/.css` com `?v=` do próprio site falhar COM internet, tira o service worker e o guarda-volumes de código (`bw-ativos*`) e recarrega (máx. 2 por sessão).
  Teste: `teste_sw.py` registra um service worker estragado e a página tem de abrir sozinha (reprova sem o trecho). Continua sem Safari aqui: só o aparelho confirma. Área: fechamento/versões.
449. **Abertura de ferramenta: a TELA monta antes do que está guardado no aparelho; miniatura só da que aparece (24/12/2026, dono no iPhone e no Android: Foto colagem "fica na tela sem
  nada por pelo menos 10 segundos", "os modelos ficam pretos por um tempo considerável"; no Safari, sem fotos guardadas, abria na hora).** O `iniciar()` da colagem fazia `await abrirReg()`
  de CADA foto e vídeo do IndexedDB (decodificar + reduzir a 2400 px) e decodificava a música antes de montar abas e modelos; e as 169 miniaturas de modelo eram TODAS desenhadas, 3–4 vezes
  (fontes, escola, fotos). Solução: montar com o projeto e os ids; abrir as fotos depois (`abrirGuardadas`: primeiro as da colagem, cedendo a vez entre uma e outra; `window.__fcFotos` avisa o
  fim); lugar com foto por chegar NÃO conta como vago (`vaga()`); miniaturas por `IntersectionObserver`, uma por quadro, mantendo a anterior até a nova chegar. Medido: 18 fotos de 12 MP,
  processador 4× mais lento — a tela monta em 1,7 s (as fotos levavam 6,5 s na frente). Lição: lentidão só no app instalado e não no navegador = olhar o que o aparelho tem GUARDADO, antes de
  culpar o service worker (regras 447/448 foram palpite errado para este sintoma). Teste: `teste_colagem_abertura.py`. Área: foto colagem.

## Pendências abertas (7)

- [ ] (23/12 18:40) GOOGLE PLAY — 1.0.316 APROVADA (23/12 09:18, no ar para os testadores: leitor de PDF e "Abrir com"). 1.0.320 enviada para revisão no teste fechado Alpha (gravador com ícone no Marketing e Minhas Gravações, colagem Escola sem logo): conferir a aprovação. A versão da loja NÃO leva o gravador de tela nativo (só o BW Tela BETA, fora do Play). Dono testar no Android: num PDF do WhatsApp/Arquivos → Abrir com → BW.
- [ ] (23/12) 🩺 DIAGNÓSTICO GERAL: dono ligar no celular (☰ → Enviar feedback → 🩺 GRAVAR DIAGNÓSTICO DESTA TELA) no editor de fotos ou na colagem, usar, tocar em 📌 MARCAR e PARAR E ENVIAR; dizer se a pílula atrapalha algum botão e se quer a filmagem da tela no PC. Pedido ao projeto do editor de vídeo (conferir o quadro FINAL depois da cor no 🩺 dele) entregue ao dono para colar lá.
- [ ] (30/11) Gravar na voz do dono os 4 passos novos da Foto colagem (colagem-carrossel 0 e 2, colagem-post 1 e 3) quando houver crédito no ElevenLabs.
- [ ] (29/11) Decidir sobre BW VÍDEO CREATOR (Reels, Criador IA, Telas, Motion, 3D + linha do tempo, mídia única) e BW FOTO CREATOR (fotos, colagem, álbum 3D, criador).
- [~] (29/11) DIVERSIDADE (regra 259): Foto colagem COMPLETA (todos os nichos com pessoas) e os 2 tutoriais dela refeitos. Personagens prontos: 6 de 12 refeitos (faltam futebol, pirata, palhaço, astronauta, surfista, bailarina); faltam os exemplos dos tutoriais diretor e foto com IA.
- [ ] (28/11) CARROSSEL: dono montar um carrossel contínuo com fotos reais, baixar os SLIDES e postar no Instagram; testar um vídeo num lugar e as TRILHAS DA CASA no celular.
- [ ] (28/11) Testar a FOTO COLAGEM
      no celular e no PC (modelos, arrastar para trocar, vídeo e ➜ linha do tempo).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 22/12/2026 18:37 · Claude: Claude (dono: 'após as modificações publica para os testadores no play store… e site, pc'): EDITOR DE FOTOS no celular no mesmo princípio do editor de vídeo — a faixa de baixo muda com o que está escolhido (foto × camada, texto, logo), botões rápidos ao lado, ajustes transparentes por cima da foto; dois dedos com folga (toque leve não gira nem dá zoom), a foto só gira em CORTE; camadas sobem, descem, vão para trás da foto e são arrastadas na lista; cadeado; menu rola até o fim; ajuste por camada. FOTO COLAGEM: assunto ESCOLINHA com 32 modelos (18 normais, 8 de Natal, 6 de Ano Novo) no visual das capas e com a logo original, sem pessoas; logo trocável pela da pessoa (fica no aparelho). fotos-gesto.js, colagem-escolinha.js, teste_fotos_dedo e teste_colagem_escolinha novos. NÃO provado: iPhone real.
- 22/12/2026 18:52 · Claude: Claude (dono: 'e site, pc'): APP BW 1.9.93 a partir do pacote PUBLICADO 1.9.92 — cópia sem internet com o site de hoje (editor de fotos novo, colagem com Natal, Ano Novo e Escolinha, editor de vídeo v139, Meu CNPJ), novidades; teste-app ✓; pacote 87,6 MB. BW-Setup.exe 1.9.93 gerado pelo Claude no PC do dono (Explorador em segundo plano, nova guia, sem tomar a tela) e publicado (51,9 MB, versão conferida dentro do .exe).
- 23/12/2026 17:44 · Claude: Claude (dono, 23/12 tarde): GRAVADOR DE TELA — ícone próprio na frente do Marketing (estava escondido em Ferramentas de texto) e em Minha empresa; escolher a ÁREA (livre, 16:9, 9:16, 1:1), 4K/Full HD/HD, REC no título e borda vermelha fora do arquivo (no app do PC 1.9.96, ainda não publicado; no site só quando a tela inteira não está sendo filmada); MINHAS GRAVAÇÕES com projetos, guardadas no aparelho enquanto grava e recuperadas se a página fechar (gravador-projetos.js novo). BW Tela (BETA) ganhou qualidade e a pasta Movies/Minhas Gravações. FOTO COLAGEM: saiu a logo e o nome da Escolinha na TV; ficaram os 32 modelos como 🏫 Escola, com desenho no lugar da logo (a pessoa pode pôr a dela). NÃO provado: Windows, Chrome e Android reais.
- 23/12/2026 18:25 · Claude: Claude (dono: 'sim'): APP BW 1.9.96 a partir do 1.9.95 — GRAVADOR com borda vermelha + REC numa janela fora da captura (por fora da área; a página confere e tira se aparecer), janela do BW sai da frente na hora da foto da área, cópia sem internet com o site de hoje (área, 4K, Minhas Gravações, colagem sem logo de terceiros); teste-abrir-pdf (6 conferências novas do REC) e teste-app ✓; BW-Setup.exe 1.9.96 gerado no PC do dono e publicado (52,2 MB, versão conferida dentro do .exe). NÃO provado: Windows de verdade (a borda fora do vídeo).
- 24/12/2026 00:07 · Claude: Claude (dono: 'sim' às 3 propostas de desempenho): (1) sw.js — código com versão (.js/.css com ?v=) sai do aparelho na hora e é conferido na rede por trás; páginas continuam rede primeiro; guarda-volumes próprio que não é apagado a cada publicação e joga fora as versões antigas do mesmo arquivo. No teste, com a rede a 0,6 s por arquivo a página principal monta em 0,1 s na 2ª abertura; arquivo mudado sem subir o ?v= aparece na abertura seguinte. (2) Foto colagem — a maior travada ao abrir era o 'grão' das 8 fotos de exemplo (um seno por ponto): virou conta de inteiros e cada foto só é desenhada quando usada (860 → 116 ms de código no celular imitado). (3) O assistente entra depois que a página abriu e o aparelho ficou livre. CORTINA corrigida: esconde com opacidade em vez de visibility (com visibility a fonte só baixava depois e a página redesenhava atrasada; um teste de toque falhava 1 em 4). teste_sw.py novo. NÃO provado: aparelho do dono.
- 24/12/2026 00:43 · Claude: Claude (dono no iPhone, com 4 telas: 'tá quebrando a parte de exportar no app foto colagem… revise e corrija'): FOTO COLAGEM — a janela BAIXAR A COLAGEM rolava de lado e cortava os botões (PNG/JPG/PDF/COMPARTILHAR, MANDAR PARA A LINHA DO TEMPO, ARQUIVO INTERATIVO) no celular: a regra que tira a quebra de linha das faixas de ferramentas pegava também a janela. Agora, dentro da janela, as linhas quebram e nada rola para o lado. Teste novo no teste_colagem_celular (reprova no código antigo). NÃO provado: iPhone de verdade (aqui não há Safari; só Chrome com tela de iPhone).
- 24/12/2026 01:07 · Claude: Claude (dono no iPhone, com tela: Foto colagem preta e sem botões, 'confira se está atualizada'): o site ESTAVA atualizado; o defeito era do sw.js novo (código do aparelho na hora) — a espera era pedida tarde, de dentro da resposta, e no Safari isso pode derrubar todos os .js/.css com versão na 2ª abertura. Agora a espera é pedida na hora e qualquer falha do caminho com cache cai para a rede; guarda-volumes novo (bw-ativos-v2). Regra 447. App do PC 1.9.97 (pacote) publicado. NÃO provado: Safari de verdade (a causa veio da leitura do código).
- 24/12/2026 07:49 · Claude: Claude (dono no iPhone e no Android: Foto colagem 'fica na tela sem nada por pelo menos 10 segundos até carregar', 'os modelos ficam pretos', 'o problema está no carregamento inicial'): ACHADO — a colagem abria (decodificava e reduzia) TODAS as fotos e vídeos guardados no aparelho e a música ANTES de montar a tela, e desenhava as 169 miniaturas de modelo 3–4 vezes. Por isso no Safari (sem fotos guardadas) abria na hora e no app instalado não. Agora a tela monta primeiro, as fotos entram depois (as da colagem na frente) e só as miniaturas que aparecem são desenhadas. Medido com 18 fotos de 12 MP e processador 4× mais lento: tela em 1,7 s (antes as fotos seguravam 6,5 s a mais). teste_colagem_abertura.py novo. Regra 449 (e correção de rumo: o service worker das regras 447/448 não era a causa deste sintoma). NÃO provado: aparelhos do dono.
