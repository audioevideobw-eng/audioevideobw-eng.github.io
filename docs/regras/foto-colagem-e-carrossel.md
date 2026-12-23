# Foto colagem e carrossel (BW COLAGEM)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Colagens e carrosséis contínuos para Instagram em canvas: modelos em uma linha M(), grades L(), fotos de exemplo reais e diversas, animação de montagem, vídeo por slide, trilhas da casa.

**Arquivos principais:** colagem.html, assets/colagem.js, assets/bw-trilhas.js

## Regras e erros já vividos nesta área (12)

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

## Pendências abertas (6)

- [ ] (23/12) 🩺 DIAGNÓSTICO GERAL: dono ligar no celular (☰ → Enviar feedback → 🩺 GRAVAR DIAGNÓSTICO DESTA TELA) no editor de fotos ou na colagem, usar, tocar em 📌 MARCAR e PARAR E ENVIAR; dizer se a pílula atrapalha algum botão e se quer a filmagem da tela no PC. Pedido ao projeto do editor de vídeo (conferir o quadro FINAL depois da cor no 🩺 dele) entregue ao dono para colar lá.
- [ ] (30/11) Gravar na voz do dono os 4 passos novos da Foto colagem (colagem-carrossel 0 e 2, colagem-post 1 e 3) quando houver crédito no ElevenLabs.
- [ ] (29/11) Decidir sobre BW VÍDEO CREATOR (Reels, Criador IA, Telas, Motion, 3D + linha do tempo, mídia única) e BW FOTO CREATOR (fotos, colagem, álbum 3D, criador).
- [~] (29/11) DIVERSIDADE (regra 259): Foto colagem COMPLETA (todos os nichos com pessoas) e os 2 tutoriais dela refeitos. Personagens prontos: 6 de 12 refeitos (faltam futebol, pirata, palhaço, astronauta, surfista, bailarina); faltam os exemplos dos tutoriais diretor e foto com IA.
- [ ] (28/11) CARROSSEL: dono montar um carrossel contínuo com fotos reais, baixar os SLIDES e postar no Instagram; testar um vídeo num lugar e as TRILHAS DA CASA no celular.
- [ ] (28/11) Testar a FOTO COLAGEM
      no celular e no PC (modelos, arrastar para trocar, vídeo e ➜ linha do tempo).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 14/12/2026 08:40 · Claude (dono: "FAÇA TODA A PUBLICAÇÃO"; pedidos de 13–14/12 sobre a análise do G3 Studio "365 Motions"): EDITOR DE VÍDEO — 11 MODELOS DE ANÚNCIO prontos ("clique, troque pela sua mídia e pronto": clean, pílulas, UI, tech, gota, painéis, efeitos, logo, mascote, celular, pessoa), cada um com vídeo de exemplo (assets/modelos-exemplos/), fundos bege/escuro/tech/neon, espaços livres e elementos; 15 motions novos de anúncio em ve-motions.js e a aba EFEITOS DE TELA com os 107 motions da vitrine azul-neon (assets/bw-motions-lib.js). Página nova MOTIONS COM PROMPT (motions.html + assets/motions-prompt.js, botão no Estúdio de motion, app BW MOTION): carrossel com cada motion rodando, COPIAR PROMPT, USAR NO EDITOR e ONDE E COMO FAZER. CONTRASTE virou regra (399): texto sobre cor escolhe preto/branco pela luz, destaque só fica na cor escolhida com ≥ 4,5:1, fundo neon mais escuro; teste novo teste_contraste_modelos. Nada copiado do G3 Studio (estilos refeitos com código e textos próprios). video_motions, video, layout, contraste 0 falhas; vigia ✅. layout.js v125, bw-apps v12, video-editor v113, ve-modelos v4, sw v469. App do PC: no pacote do fim do dia.
- 13/12/2026 15:30 · Claude (dono: "vamos fazer isso… posts turbinados com tráfego pago e os em destaque passam a usar o ManyChat; carrossel e dicas ficam com o direct;
  a equipe de marketing coordena"): HÍBRIDO MANYCHAT × DIRECT. SQL docs/sql/2026-12-13-ig-hibrido.sql (bw_ig_posts: quem atende cada post, motivo e código opcional;
  colunas desde e token_origem) ESCRITO, NÃO RODADO; função bw-ig-direct atualizada no repositório (pula post do ManyChat, código por post, MARCO ZERO na 1ª rodada,
  token novo colado vale na hora, renovação que falha não para a rodada) NÃO PUBLICADA — aguardam o "sim". Painel do ADM: cartão INSTAGRAM · COMENTÁRIO → DIRECT
  (aviso verde/âmbar/vermelho, 12 posts com DIRECT | MANYCHAT, marcar pelo link, marcados com ✕ TIRAR, palavras e respostas). Instruções: PASSO-A-PASSO.md (seção
  Híbrido) e no projeto claude/instagram-direct-hibrido.md (para o time). Testes: teste_ig_hibrido.py 0 falhas × 1280/390; funções novas testadas no Node; vigia ✅. sw v460. PENTE FINO 397.
- 17/12/2026 21:04 · Claude: Aula nova bonus-5-prompts-muse (5 prompts para organizar seu Instagram com a Muse, carrossel do @bwhubpro, dono: 'vamos postar') na trilha Primeiros passos na prática, aberta sem login, + material prompts-muse (PDF 6 pág.) com BAIXAR. Link do direct: academia.html#a=bonus-5-prompts-muse, código carrossel-5-prompts.
- 22/12/2026 16:03 · Claude: Claude (dono: 'Sim'): FOTO COLAGEM — 52 modelos novos de NATAL (35) e ANO NOVO (17), feitos a partir do formato das referências do dono, com desenho e textos próprios; 34 grades, fundos (pinheiro, luzes, noite de neve, xadrez, tricô…), 8 estilos de moldura e dezenas de peças; de novembro a janeiro abrem a lista e o ano se atualiza sozinho. PERSONAGENS VIVOS: Papai e Mamãe Noel, boneco de neve, rena, biscoito e trenó reagem ao toque e acenam no vídeo; tocar no fundo solta neve ou fogos. CARTÃO INTERATIVO em tela cheia e em arquivo .html sem internet, com música de domínio público. Item ATRÁS DAS FOTOS. colagem-natal.js novo, teste_colagem_natal novo. NÃO provado: iPhone real; no iPhone o .html aberto pelo WhatsApp pode ficar parado.
- 22/12/2026 16:51 · Claude: Claude (dono: 'Publique'): FOTO COLAGEM no celular refeita no molde do editor de fotos — colagem ocupa a tela, ferramentas só como ícone, tipos e estilos rolam para o lado, uma barra por vez, formato em ícone, sem textos de explicação; ▶ PREVIEW em tela cheia com barra da animação e VOLTAR (celular e PC); ＋ da foto abre a galeria daquele lugar e ⇄ troca a mídia; destaque branco; trocar foto não repete mais em outro lugar. colagem-cel.js e teste_colagem_celular novos. NÃO provado: iPhone real.
- 22/12/2026 16:54 · Claude: Claude: FOTO COLAGEM — no app instalado do iPhone a barra de ícones não fica mais cortada embaixo (a tela era esticada para uma faixa que o iPhone não mostra).
- 22/12/2026 18:37 · Claude: Claude (dono: 'após as modificações publica para os testadores no play store… e site, pc'): EDITOR DE FOTOS no celular no mesmo princípio do editor de vídeo — a faixa de baixo muda com o que está escolhido (foto × camada, texto, logo), botões rápidos ao lado, ajustes transparentes por cima da foto; dois dedos com folga (toque leve não gira nem dá zoom), a foto só gira em CORTE; camadas sobem, descem, vão para trás da foto e são arrastadas na lista; cadeado; menu rola até o fim; ajuste por camada. FOTO COLAGEM: assunto ESCOLINHA com 32 modelos (18 normais, 8 de Natal, 6 de Ano Novo) no visual das capas e com a logo original, sem pessoas; logo trocável pela da pessoa (fica no aparelho). fotos-gesto.js, colagem-escolinha.js, teste_fotos_dedo e teste_colagem_escolinha novos. NÃO provado: iPhone real.
- 22/12/2026 18:52 · Claude: Claude (dono: 'e site, pc'): APP BW 1.9.93 a partir do pacote PUBLICADO 1.9.92 — cópia sem internet com o site de hoje (editor de fotos novo, colagem com Natal, Ano Novo e Escolinha, editor de vídeo v139, Meu CNPJ), novidades; teste-app ✓; pacote 87,6 MB. BW-Setup.exe 1.9.93 gerado pelo Claude no PC do dono (Explorador em segundo plano, nova guia, sem tomar a tela) e publicado (51,9 MB, versão conferida dentro do .exe).
