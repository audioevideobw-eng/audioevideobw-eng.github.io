# Criador IA — convites, posts, flyers (BW IMAGEM)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Convites/posts/flyers/cartões com arte por IA (sem letras) e textos escritos pelo app, biblioteca de modelos, convite animado com bichinhos/objetos realistas, vídeo MP4 no aparelho.

**Arquivos principais:** criador.html, assets/criador.js, assets/convite-anim.js

## Regras e erros já vividos nesta área (15)

50. IA CRIATIVA (decisão do dono, 16/11): a ÚNICA saída do editor de fotos para a internet é assets/fotos-nuvem.js → Edge Function
    bw-ia-imagem (Cloudflare FLUX.2), só depois de confirm() da pessoa, cópia pequena (≤ 504 px), nada guardado, resultado vira foto NOVA
    ao lado da original; nudez/sexual recusado na função; 15 imagens/dia por conta, somando editor e CRIADOR IA (auto: vigia 7.8a).
52. Prévia presa (sticky): só a prévia (+ miniaturas) fica presa — um bloco preso mais alto que a tela é empurrado para fora no fim da
    página; botões vão para outro cartão. No celular, prévia presa no topo pede `html{scroll-padding-top}` (senão o campo tocado fica
    escondido atrás dela) e regra do @media precisa ser MAIS específica que a regra base que vem depois (auto: teste_criador.py).
177. Biblioteca de modelos = LISTA de combinações (modelo + estilo + cores + fontes + animação), nunca arte pronta: as miniaturas são desenhadas
     pelo MESMO render() com dados de exemplo (troca E por um instante e devolve no finally). Animação em canvas = cada quadro só de t
     (bichinhos e efeitos em assets/convite-anim.js, desenho próprio); o laço da prévia NÃO chama gravar() por quadro (o debounce nunca
     terminava) — gravar fica no agendar(). Fundo pronto vai para um cache por tamanho+estilo+cores (redesenhar a cada quadro travava).
     Modelo de fundo claro não usa o degradê escuro padrão (rodapé ficava "sujo"): tabela CAIXA_ESTILO (nenhum/vidro). Arrastar item na
     prévia só tira o toque da página (touch-action:none) quando há item para arrastar. Vídeo = BWReelsCelular.gerar com desenhar(t)
     (auto: teste_convites.py confere o MP4 no ffprobe e quadros diferentes; vigia 7.8j).
178. OBJETOS REALISTAS (convite): desenho em código sempre fica "ilustração" — realismo = foto de estúdio criada pela IA da plataforma (conta ADM, modo
     pers, "isolated on plain pure white/black background", sem marca), fundo tirado NO NAVEGADOR (cor da borda + flood fill + borda des-misturada) e
     uma 2ª passada para sombra clara de chão e miolos fechados (alianças); fundo BRANCO para objeto escuro, PRETO para objeto branco/cromado (bolo,
     globo). Fica em trends/objetos/ (upsert:false, regra 103: versão nova = pasta nova). Imagem de fora no canvas = crossOrigin "anonymous" (senão o
     vídeo "suja"); antes de gerar o vídeo, esperar BWConviteAnim.pronto(); a prévia e as miniaturas se refazem no evento bw-conv-img. Vigia 7.8j: o
     arquivo só pode LER dessa pasta. Pacotes de terceiros no Drive do dono (templates de After Effects, fontes de outros autores, programas .rar)
     NÃO entram na plataforma: licença é de quem comprou, não para redistribuir a todos os usuários — fazer o equivalente próprio.
253. MEXER LIVRE É O PADRÃO (dono, 28/11: "salve e implemente esse modelo de mexer nas imagens e eixos de forma livre, assim como as janelas, em
     todas as ferramentas — fluido e livre"): assets/bw-livre.js (BWLivre) em TODA ferramenta de criação, logo depois do layout.js.
     (a) JANELAS: toda folha/caixa de diálogo de ferramenta (lista FUNDOS: .ve-jan, .mo-folha, .tl-folha, .d3-folha, .al-folha, .rl-folha, .pg-folha,
     .pi-folha, .ed-folha, .pr-folha, .pr-modal, [data-janela-livre]) ganha sozinha a barra ⠿ e o canto ◢; arrasta pela barra (ou pela barra de título
     .ve-jan-t) e por QUALQUER área livre — nunca a partir de botão, campo, régua, canvas, [data-*] de ação; no dedo, área livre só arrasta onde nada
     rola por baixo. Lugar e tamanho em ui_janelas (por página + janela, "-cel" no celular), aplicados UMA vez por abertura (o observador roda até
     durante o arraste e desfazia o movimento); dois toques/clique duplo na barra = lugar de sempre; o clique que nasce do fim do arraste é engolido
     (muita janela fecha com toque no fundo). O ◢ é sticky no pé (como absoluto ele rolava junto com o conteúdo e sumia). Janela NOVA = usar uma
     dessas classes ou data-janela-livre; o press kit tem a versão própria (.pk-modal, regra 252).
     (b) ALÇAS: BWLivre.alcas({caixa, comecar, mudar(n, info), fim}) — 8 alças por cima do item escolhido; sem tecla LIVRE (X e Y soltos), Shift
     proporcional, Alt do centro, rótulo com % × %. A ferramenta guarda as medidas EM PROPORÇÃO da caixa da tela (info.ini), nunca em pixels do canvas
     (a prévia rápida muda o tamanho do canvas no meio do arraste — regra 48). Editor de fotos: camada de imagem/adesivo (tam + alt); Editor de vídeo:
     take de vídeo/foto na prévia (c.ex/c.ey novos, ↔/↕ no painel, Remover atributos zera); Motion: it.ex/it.ey no motor (scale(S·ex, S·ey) — motor do site e
     do app IGUAIS, regra 109) + ↔/↕ no painel, alças giram com o item (info.dcx/dcy = centro já de volta na direção da tela); Criador: it.ex/it.ey no
     convite-anim; Telas: c.enq[i] = {ex, ey, dx, dy} por tela, o motor guarda onde desenhou (BWTelas.REG) e tocar numa tela escolhe qual; Álbum 3D:
     o motor guarda a caixa projetada (canvas.__bwCaixa) e as alças mexem P.esc (sem tecla x/y soltos, Shift = tamanho t) — só com o vídeo PARADO
     (o álbum toca sozinho ao abrir). Item novo com tamanho = eixos X e Y separados desde o começo.
     Teste: docs/testes/teste_livre.py (janelas em 5 ferramentas × 1280/390 + alças nas fotos e no vídeo). Rodar a bateria UM POR VEZ: em paralelo os
     testes trombam de porta e de tempo e dão falha falsa.
254. FOTO COLAGEM (colagem.html + assets/colagem.js; dono: "formatos e sistemas de colagem como os do Canva, modelos prontos, visual realista, a
     colagem se montando aos poucos"): ferramenta própria em canvas 2D — modelo novo = UMA linha M(...) (grade + estilo + fundo + textos + ícones +
     overlays + entrada), grade nova = UMA linha L(...) em frações; nenhum modelo/arte/nome do Canva. Fotos e música só no IndexedDB bw_colagem (vigia
     7.8r); ícones e efeitos do convite-anim.js. Animação = cada quadro só de t (render(W,H,{t})); sem t = colagem pronta. Ponte com o editor de
     vídeo: PNG e MP4 pelo BWCriacoes.aoLado + atalho na caixa CRIAR (ordem em desenharFerramentas). Revisar a FOLHA DE QUADROS de todos os modelos
     (achou 8 textos com os argumentos trocados — y e tamanho — que saíam gigantes). Prévia sticky no celular ocupa no máximo ~1/3 da tela: o
     canvas tem touch-action:none e, maior que isso, o dedo no meio da tela não rolava a página (teste_rolagem). Teste: docs/testes/teste_colagem.py.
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
376. CONEXÕES ENTRE CONTAS (10/12, ideia do dono): uma conta NUNCA lê user_data de outra. O que atravessa é uma CÓPIA ENXUTA em tabela própria
     (bw_conexoes = convite/ligação, bw_compartilhados = cartões), montada num lugar só (cartaoDe() em assets/bw-conexoes.js, campo a campo — vigia 7.8cx
     recusa valor, cliente e custos). Convite por link de uso único + ACEITE na conta de quem recebe (mostra nome e e-mail de quem convidou); qualquer lado
     desfaz e os cartões saem por cascata. No banco: RLS + permissão POR COLUNA (dono, convidado, situação e resposta só mudam por função definer que confere
     auth.uid()) — por isso nada de upsert (o ON CONFLICT exigiria UPDATE nas colunas travadas): ler, comparar e mandar só a diferença. Quem recebe guarda
     no APARELHO (ui_conexoes_cache, com o dono da sessão) e a agenda mostra como CAMADA À PARTE (externo, desligável; só na agenda da empresa);
     nada vira evento/lançamento dele. Tudo o que vem de outra conta entra na tela por esc(). Script que o layout.js carrega e depende do bw-sync.js
     espera o DOMContentLoaded (o bw-sync vem DEPOIS do layout na página). Texto colado por replace() em arquivo: conferir quantas vezes o alvo aparece
     (regra 109 de novo: o trecho da agenda entrou em duas funções e a segunda quebrou com "PJ is not defined").
393. ACADEMIA COMO PLATAFORMA DE ENSINO (13/12/2026, pedido do dono + relatório do time de marketing): TODO o material é aberto sem conta (decisão do dono:
     "sem enrolação, fica a cargo do usuário prosseguir no login") — a conta é OPCIONAL e o convite diz claramente o que ela acrescenta (plano, tarefas marcadas,
     certificado, pergunta à IA). Logado: perfil (foto ≤ 36 KB em JPEG, objetivo, tempo, cursos), plano com %, sequência de dias e medalhas, tudo em acad_progresso.
     Tarefa = a experiência da aula; com k a tarefa é conferida na conta (1 item basta) e concluir a aula exige a tarefa. Dúvidas comuns com solução, link e pedido
     pronto (assets/academia-aulas.js, só dados); a pergunta à IA só por assets/academia-ajuda.js → bw-ia (vigia). CERTIFICADO de curso livre emitido pela
     BRIGHTWAY (sem CNPJ, decisão do dono), fundo branco, preto e dourado, logo da marca em evidência; base legal Lei 9.394/96 + Decreto 5.154/04, nunca "MEC"
     nem "diploma"; carga horária = 2× o tempo das aulas; só com todas as aulas e testes do curso.
394. MATERIAL PARA QUEM CHEGA DAS REDES (dono, 13/12: "sem enrolação"): o arquivo vem PRIMEIRO, com BAIXAR na 1ª tela e sem pedir conta/e-mail;
     propaganda e convite vêm DEPOIS. O link mandado nas redes (materiais.html?m=<id da aula>) já funciona antes do PDF existir (abre a aula aberta e avisa)
     e nunca precisa mudar. Página pública sem login segue o modo pelas variáveis --m-* (sem cor escrita: no PRETO E BRANCO as bordas brancas sumiam);
     CSS novo nunca dentro do <style id="bwAntiMoldura"> (regra 239 de novo — o primeiro "</style>" da página é o dele). Teste de download: PDF de
     verdade na pasta durante o teste (route.fulfill deixa o download do Playwright "canceled") (auto: teste_materiais.py, vigia).
407. APP DA META PARA O DIRECT (14/12, docs/instagram-direct/RELATORIO-2026-12-14.md): app novo da Meta (2026) só tem o LOGIN UNIFICADO — exige portfólio
     empresarial (grátis, verificar depois), uma CONFIGURAÇÃO do Login do Facebook para Empresas (modelo da Meta: token de usuário do sistema, nunca expira) e a conta
     como Testador do Instagram ESCOLHIDA NA LISTA (digitar dá "Invalid id"; o convite se aceita em instagram.com/accounts/manage_access/). O token sai EAA… (Facebook,
     graph.facebook.com), não IGAA… (Instagram) — a mesma chamada em graph.instagram.com dá "Cannot parse access token". Função que recebe token colado: limpa espaços e
     detecta o tipo pelo prefixo (o dono diz só as 4 primeiras letras; nunca o token). Painel do app Claude não abre janelinha de login sozinho e corta tabela larga:
     passo com login/popup = no Chrome do dono.
431. (22/12/2026) **FOTO COLAGEM: NATAL E ANO NOVO (`colagem-natal.js`) E PERSONAGENS VIVOS.** (a) Peça de época mora num arquivo próprio: ITENS f(x, t, r, cor), EFEITOS com
  `camada` e `est` (instante da imagem parada), FUNDOS e modelos(); entra no convite-anim só dentro da colagem. A `fabrica()` vai INTEIRA dentro do cartão
  interativo .html: nada nela pode usar variável de fora, rede ou armazenamento (vigia). (b) Fogos, confete e luzes ficam ATRÁS das fotos; só a neve passa na frente
  (fogo em cima do rosto estragava a foto). (c) Item `atras: true` (árvore, placa, guirlanda) nunca pode ganhar o toque da foto: só é escolhido fora dela.
  (d) Desenho denso (pinheiro) = carimbos prontos repetidos, não traço por traço (7 s → 2 s com o processador 4× mais lento). (e) Reação ao toque só anima enquanto dura.
  (f) Conferir os modelos na FOLHA com as LETRAS REAIS (@fontsource pelo npm): no teste as fontes são trocadas e a largura muda. Teste: `teste_colagem_natal.py`.
450. **Foto grande guardada entra REDUZIDA e preparada fora da tela — `createImageBitmap(blob, {resizeWidth|resizeHeight})`, nunca do `<img>` (24/12/2026, medição pedida pelo dono depois da
  regra 449: Álbum 3D com 18 fotos de 12 MP abria em ~12 s; Telas em movimento só +0,6 s).** Desenhar a foto inteira no canvas faz o aparelho abri-la em tamanho cheio NO MEIO do desenho
  (aparecia como `restore` no medidor); `createImageBitmap(<img>, …)` abre do mesmo jeito, travando a tela — só a partir do ARQUIVO (blob) o trabalho sai da frente. Pedir UM lado só (a
  proporção vem da foto) e, se a imagem voltar deitada ao contrário do `<img>` (orientação da câmera ignorada), ficar com o `<img>`. Uma por vez (fila), `m.el` vazio até chegar, redesenho
  agrupado, e o GERAR VÍDEO espera a fila. Medidor: `docs/testes/medir_abertura_midia.py`; teste: `teste_album_abertura.py` (12 fotos de 12 MP: 2,4 s). NÃO medido: ferramentas que só leem a
  lista de projetos na abertura (motion, 3D, reels, criador, press kit, gravador). Área: álbum 3D.

## Pendências abertas (4)

- [ ] (13/12) MURAL DAS CONEXÕES no ar (SQL rodado 18:25): dono testar com uma conexão de verdade (avisar um post, apoiar, convite REDES). Falta: decidir se o aviso pode ir só para algumas conexões (hoje vai para todas as ativas; pede SQL novo) e o app do PC do fim do dia.
- [ ] (10/12) CONEXÕES: mandar o convite ao Anderson. Para o Anderson: Conexões → ＋ CONVIDAR → EQUIPE → Anderson → mandar o link; conferir em O QUE EU COMPARTILHO os eventos e cachês que ele vai ver ANTES de mandar.
- [ ] (29/11) Decidir sobre BW VÍDEO CREATOR (Reels, Criador IA, Telas, Motion, 3D + linha do tempo, mídia única) e BW FOTO CREATOR (fotos, colagem, álbum 3D, criador).
- [ ] (22/11) CONVITES: dono abrir Criador IA → CONVITE no celular e no PC, escolher um modelo da 📚 BIBLIOTECA, ligar ✨ ANIMADO, arrastar um bichinho e GERAR VÍDEO; dizer quais bichinhos/temas faltam. Próximas bibliotecas: posts, flyers, Reels, Motion, Telas ("todas as ferramentas").

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 29/11/2026 23:55 · Claude (dono, com 9 referências de painéis: "regra de layout — cada página do modelo escolhido segue o padrão; tá uma mistura;
  crie os modelos que enviei e some com os já criados"): (1) o modo escolhido agora vale em TODAS as páginas (antes o claro só clareava 11 e as outras
  ficavam escuras com o menu claro — a "mistura"); ficam escuros só os editores (vídeo, motion, telas, 3D, álbum, colagem, criador, reels, fotos, press kit,
  personagens, Prompt IA) e as páginas públicas. (2) Camada PADRÃO ÚNICO: abas, botões ligados, campos, notas, cartões, etiquetas e cores de situação
  iguais em todas; INDICADORES passou a usar as variáveis do modo. Auditoria de contraste: de ~600 textos ruins em 40 páginas para poucos (rótulos coloridos).
  (3) Grupo novo PAINÉIS MODERNOS com 9 modos: SUAVE, NUVEM, PETRÓLEO, ÍNDIGO, PETRÓLEO E MOSTARDA (claros, cartões macios) e NOITE ÍNDIGO, GRAFITE,
  GRAFITE E LIMA, OURO ESCURO (escuros, cartões grafite). modos.js v14 (modos.css v6), sw v307. PENTE FINO 274. Manual e pacote do app: pendentes.
- 24/11/2026 23:40 · Claude (dono: "álbum 3D difícil rolar para cima, só pelas laterais" + "difícil subir e descer pelo meio da tela no editor de vídeo"):
  Álbum 3D/Telas/Motion/3D/Criador no celular — o painel de modelos e ajustes prendia o dedo (caixa que rolava "sozinha" sem ter o que rolar) → agora a
  página rola de qualquer ponto, para cima e para baixo. Editor de vídeo: subir/descer as camadas pelo meio da linha do tempo ganhou embalo ao soltar e a
  coluna dos nomes também rola. bw-ferramentas v11, ve-app v17, sw v234. Testes novos teste_rolagem_paineis e teste_video_rolagem 0 falhas; rolagem,
  video_app, regua, borda, toque_duplo, paineis, album, telas, motion_app, criador, 3d 0 falhas. PENTE FINO 228.
- 10/12/2026 19:58 · Claude (dono: "vamos fazer"): CONEXÕES NO AR. SQL docs/sql/2026-12-10-conexoes.sql rodado no Supabase (texto conferido por SHA-256 no editor;
  conferência: rls true/true, 4 + 4 regras) e site publicado. Teste no ar — visitante: ler, gravar e chamar as funções = 401 nas duas tabelas; logado: convite de TESTE
  criado, "este convite é seu" (PROPRIO_CONVITE), forjar status = permission denied, cartão em conexão pendente = recusado pela RLS; teste apagado (0 linhas).
  Novidade CONEXÕES no tour. bw-tour v5, sw v417. NÃO testado com duas contas reais (só no simulado): o convite do Anderson é o teste.
- 10/12/2026 21:10 · Claude (dono: "sim"): SQL docs/sql/2026-12-10-conexoes-tipos.sql rodado no Supabase (texto conferido por SHA-256 no editor; conferência: tipos true, rls true/true, 4 + 4 regras). Teste no ar, logado: convites de TESTE dos tipos cliente e parceiro aceitos (pendente) e apagados; tipo inválido recusado pelo banco; 0 linhas de teste sobrando. NÃO testado com duas contas reais.
- 11/12/2026 17:05 · Claude (dono, print do Anderson: "aparece isso pra ele no convite" — o formulário CONVIDAR em vez do cartão de aceitar; "seria mais fácil quem convida já estar preenchido e a pessoa só apertar confirmar"): o código do convite agora fica guardado no aparelho por 30 dias (vale mesmo se o link perder o ?c= no login, no WhatsApp ou no app) e, com convite aberto, a página mostra SÓ o cartão "<empresa> quer conectar você" com ✓ CONFIRMAR — some o ＋ CONVIDAR e o formulário. teste_conexoes 0 falhas. conexoes.js v3, sw v434.
- 14/12/2026 15:50 · Claude (dono: "vamos acertar as pendências: direct", "guie-me", "pode fazer"): COMENTÁRIO → DIRECT — app da Meta BW Direct (939478109154279, modo
  desenvolvimento) criado, portfólio empresarial Brightway, configuração de login unificado (token de usuário do sistema), @bwhubpro testador (convite aceito) e token colado
  pelo dono no Secret IG_TOKEN (digest 6b052815…). 1ª rodada: "Cannot parse access token" — o token é EAA… (Facebook) e a função só falava com graph.instagram.com. Função
  adaptada aos dois tipos (tipoToken/limpaToken; EAA = graph.facebook.com, sem renovação; conta pela Página ou pelo id do @bwhubpro) — NÃO PUBLICADA (aguarda o "sim").
  Relatório com 18 telas reais, configurações e soluções: docs/instagram-direct/RELATORIO-2026-12-14.md. PENTE FINO 407.
- 13/12/2026 09:10 · Claude (dono: "os PDFs ficam a cargo da equipe de produção do marketing; construa o ambiente de acesso junto à plataforma de ensino e a página de
  visitantes das redes; material sem enrolação, depois a propaganda do app e o convite para novos conteúdos"): página pública materiais.html?m=ID (assets/materiais.js) —
  1º o material (BAIXAR O PDF em um toque, sem conta nem e-mail; ABRIR AQUI; VER A AULA), depois mais materiais, o app (8 telas reais, CRIAR MINHA CONTA, BAIXAR O APP) e o
  convite (Instagram @bwhubpro, YouTube, BW Academia, "comente AULA"); PDF ainda não entregue = abre a aula e avisa "chega em breve" (o link da DM já vale). Lista
  assets/academia-materiais.js (começa vazia; PDFs em materiais/<id>.pdf); aula mostra MATERIAL DESTA AULA e o índice ganha 📄 MATERIAIS EM PDF quando houver.
  Guia de entrega para o time: docs/academia/materiais-pdf.md (também no projeto). Teste novo teste_materiais (0 falhas × 1280/390); academia, rolagem 0; vigia ✅.
  academia.js v9, sw v449. PENTE FINO 394.
- 13/12/2026 18:25 · Claude (dono: "sim"): MURAL NO AR. SQL docs/sql/2026-12-13-mural.sql rodado no Supabase (SHA-256 f8875451… conferido no editor; aviso "destructive operations" = troca da regra de tipos e das políticas do próprio mural). Teste no ar — visitante: ler bw_mural = 401; logado (dono): ler ok, link de fora das 4 redes recusado (23514), aviso de TESTE criado, alterar = permission denied, apagado (0 linhas sobrando). NÃO testado com duas contas reais nem o convite do tipo REDES.
