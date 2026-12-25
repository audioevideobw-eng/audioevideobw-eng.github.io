# Telas em movimento (BW TELAS)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Fotos e takes encaixados em transições e divisões de tela desenhadas em canvas, cortes na batida da música, vídeo no aparelho.

**Arquivos principais:** telas.html, assets/telas.js, assets/telas-motor.js

## Regras e erros já vividos nesta área (11)

114. Desfazer com histórico que espera (debounce): o desfazer grava ANTES o passo pendente (Telas em 20/11, Motion de novo no mesmo dia —
     toda cópia desse padrão precisa do mesmo conserto). Laço de requestAnimationFrame: o 1º carimbo pode vir MENOR que performance.now() →
     tempo negativo; o motor aceita t < 0 sem quebrar.
165. DESFAZER QUE PRECISA DE DOIS TOQUES: a foto do histórico não pode conter carimbo que o SALVAR muda sozinho (P.atualizado = Date.now()
     700 ms depois): o desfazer via "mudou" e gravava um passo igual com outro carimbo. Foto do histórico = JSON sem o carimbo (foto() no
     motion.js e no telas.js). Teste do desfazer = UM toque, esperando o salvar passar (> 0,8 s).
170. LAYOUT DE APP QUE "PISCA" O LAYOUT ANTIGO ao abrir (dono, 22/11): a casca só montava depois que o editor carregava. A decisão "é app?"
     roda num <script> pequeno no <head> (classe html.app-cedo) e o CSS do app esconde a tela antiga (body>* visibility:hidden + ponto girando)
     até a casca montar; quem não é app tira a classe na hora. Teste: no DOMContentLoaded a .wrap já está hidden (teste_video_app/motion_app).
     Telas: sem menu ao segurar, cada cena e cada mídia ganharam um ⋯ discreto (data-mais) que abre as opções.
180. Todo <video>/<audio> criado só para LER (duração, miniatura) é SOLTO no fim — pause + removeAttribute("src") + load() — inclusive no erro e no
     prazo esgotado. O editor abria 2 por arquivo e nunca soltava: 36 takes = 74 players abertos, o limite do navegador; dali em diante tudo "não
     abria" e o aviso culpava HEVC (dono, 22/11: 26 takes da mesma câmera). Linha do tempo só mantém o <video> dos clipes perto da agulha (−3 s…+1 s;
     solta além de 8 s). "Não abre" só depois de 2 tentativas (15 s e 25 s, 4K pesado) e o motivo vem do ARQUIVO (hvc1/hev1 no começo/fim = HEVC).
     Arquivo grande fora do iPhone não é copiado para a memória (o File serve); IndexedDB sem espaço = fica só na sessão, sem quebrar. Capa e
     duração guardadas com a mídia (reabrir não abre 37 vídeos 4K de novo). Mesmo conserto em telas.js, album.js e bw-criacoes.js.
     Teste: contar os players vivos (gancho no setter de src) depois de importar 36 takes = 0 (docs/testes/teste_video_takes.py). Input dentro de
     flex precisa de min-width:0 (controle.html estourava 132 px no celular).
228. PAINEL QUE NÃO ROLA NÃO PODE PRENDER O DEDO (dono, 24/11: "no álbum 3D difícil rolar para cima, só pelas laterais" + "difícil subir e descer pelo
     meio da tela no editor de vídeo"): no celular (telaFixa → .bwf-cel) os painéis viram parte da página, mas ficavam com overflow:auto + overscroll
     contain — mesmo SEM nada para rolar por dentro, o Chrome entregava o gesto ao painel e a página não andava (só pelas beiradas). Regra comum no
     bw-ferramentas.js: .bwf-cel .bwf-painel{overflow:visible; max-height:none; overscroll-behavior:auto} (Álbum, Telas, Motion, 3D, Criador). Rolagem
     vertical feita pelo JS (faixaFirme com o.vertical) precisa de EMBALO ao soltar, senão "trava"; a coluna dos nomes das camadas (#veRot) também rola.
     Teste com toque CDP para BAIXO e para CIMA (só para baixo passava): docs/testes/teste_rolagem_paineis.py e teste_video_rolagem.py.
234. TUTORIAL = TELAS DE VERDADE (dono, 25/11: "fiel às páginas, tudo como o real"): passo NA Brightway não é desenhado — é foto da página
     tirada por docs/tutoriais/capturar.py seguindo o caminho real (roteiro por passo, mesmo índice de assets/tutoriais.js); só site de
     terceiro é desenhado, com o selo TELA ILUSTRATIVA. Página que muda de botão/caminho = rodar o capturar de novo no mesmo commit e
     REVISAR a folha de contato (achou 3 bugs: botão invisível no PRETO E BRANCO, "tocar de novo para entrar" que não existe, COLAR sem
     permissão). A narração abre com "Olá, sou {quem}, e vou te ensinar a…" e só fala depois de um toque; o passo espera a fala acabar
     (auto: vigia 7.8n, teste_tutoriais.py).
244. FOTO HEIC DO IPHONE fora do Safari (Chrome, Edge, app Android/WebView): assets/bw-heic.js (BWHeic) converte para JPEG NO APARELHO — só quando o
     navegador não abre sozinho (testa com <img>), com a biblioteca heic-to 1.6.7 (libheif 1.23.7, LGPL, sem alteração) baixada SÓ na 1ª foto HEIC, versão
     fixa + selo de integridade; o arquivo fica guardado já convertido (reabrir não converte de novo). Ferramenta nova que recebe foto = carregar bw-heic.js
     e chamar BWHeic.converterSePreciso (vídeo, fotos, Telas e Álbum já chamam). Teste com HEIC DE VERDADE feito por pillow-heif (bytes aleatórios
     com nome .heic só provam o "não abre") (auto: teste_heic_android.py).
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
281. ALÇAS POR CIMA DE JANELA (30/11, achado na captura do tutorial das Telas: as 8 alças da tela escolhida ficavam por cima do GERAR VÍDEO): BWLivre.alcas
     esconde a caixa enquanto qualquer janela da lista FUNDOS está aberta (folhaAberta, conferida a cada 200 ms) — vale para todas as ferramentas.
     ITEM QUE MUDA DE TEXTO (Número contando do Motion): o motor mede a caixa UMA vez ao montar; texto que cresce depois ("+0" → "+1.000 eventos")
     saía da tela pela direita. Quem muda de conteúdo nasce já com o MAIOR texto (contador: o número final) — motor do site e do app iguais.
     CAPTURA DE TUTORIAL: botão cujo clique de mouse abre e fecha a folha na mesma hora (CRIAR COM O AGENTE) usa a ação "toquejs" (foto + clique por JS).
450. **Foto grande guardada entra REDUZIDA e preparada fora da tela — `createImageBitmap(blob, {resizeWidth|resizeHeight})`, nunca do `<img>` (24/12/2026, medição pedida pelo dono depois da
  regra 449: Álbum 3D com 18 fotos de 12 MP abria em ~12 s; Telas em movimento só +0,6 s).** Desenhar a foto inteira no canvas faz o aparelho abri-la em tamanho cheio NO MEIO do desenho
  (aparecia como `restore` no medidor); `createImageBitmap(<img>, …)` abre do mesmo jeito, travando a tela — só a partir do ARQUIVO (blob) o trabalho sai da frente. Pedir UM lado só (a
  proporção vem da foto) e, se a imagem voltar deitada ao contrário do `<img>` (orientação da câmera ignorada), ficar com o `<img>`. Uma por vez (fila), `m.el` vazio até chegar, redesenho
  agrupado, e o GERAR VÍDEO espera a fila. Medidor: `docs/testes/medir_abertura_midia.py`; teste: `teste_album_abertura.py` (12 fotos de 12 MP: 2,4 s). NÃO medido: ferramentas que só leem a
  lista de projetos na abertura (motion, 3D, reels, criador, press kit, gravador). Área: álbum 3D.

## Pendências abertas (6)

- [ ] (29/11) Decidir sobre BW VÍDEO CREATOR (Reels, Criador IA, Telas, Motion, 3D + linha do tempo, mídia única) e BW FOTO CREATOR (fotos, colagem, álbum 3D, criador).
- [ ] (22/11) CONVITES: dono abrir Criador IA → CONVITE no celular e no PC, escolher um modelo da 📚 BIBLIOTECA, ligar ✨ ANIMADO, arrastar um bichinho e GERAR VÍDEO; dizer quais bichinhos/temas faltam. Próximas bibliotecas: posts, flyers, Reels, Motion, Telas ("todas as ferramentas").
- [ ] (22/11) MOTION NO CELULAR + ⋯ NAS TELAS E NO 3D: dono testar o Motion no celular (tocar num item, folhas, segurar) e os ⋯ das Telas/3D no PC (2º monitor).
- [ ] (21/11) MÁSCARA E MODELOS: dono abrir o editor de vídeo no PC, pôr um take com uma pessoa, 🧠 ANALISAR e testar o texto atrás dela e o ANEL; abrir
      🎬 MODELOS, escolher um aftermovie e trocar os espaços pelos takes dele. DUAS TELAS: testar o 🖥 com o segundo monitor e o 📱 com o celular.
- [ ] (20/11) TELAS: dono testar o arrastar no PC e no celular e gerar um vídeo 1450×2000 para o telão.
- [ ] (20/11) TELAS EM MOVIMENTO: dono abrir no ar com fotos e takes REAIS do celular + uma música, MONTAR SOZINHO e GERAR VÍDEO (no PC e no celular); dizer se os vídeos do iPhone abriram e quanto tempo levou.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 29/11/2026 10:15 · Claude: tutorial USAR A AGENDA: CRIAR TAREFA, LEMBRETE E CONCLUIR (gestão, 11 passos) — rascunho do MAESTRO (⏱ 8 min) conferido no
  código e na tela: a barra de baixo diz "Minha empresa" (não EMPRESA), o que é de hoje fica em PENDENTES (não na AGENDA), voz sem "09:00"/"✓"/"15h";
  cachê a pagar do Bruno só na captura (dado que ele mesmo apontou, L12). Telas reais e narração na voz do dono (11 MP3). sw v284. Achado no caminho: a barra mágica não entendia "15 horas" (só "15h"/"15:00") → agenda.js v4 entende "N horas" e "N horas e M". teste_agenda: as 2 falhas "só futuros" já existiam antes (iguais sem a mudança).
- 29/11/2026 10:45 · Claude: tutorial CADASTRAR UM CONTATO NO FUNIL E FECHAR O NEGÓCIO (gestão, 11 passos) — rascunho do MAESTRO (⏱ 7 min) conferido no código:
  no celular, tocar em CRM abre o painel e o cartão de lá se chama FUNIL; "Em próximo passo" virou "Mais abaixo" (voz). Telas reais (Juliana Rocha, Cooperativa
  Exemplo, R$ 8.500, 300 convidados) com a resposta REAL da IA do CRM (BWCRM.proximaAcaoIA no navegador do dono; assinatura trocada pela da conta de exemplo) e
  narração na voz do dono (11 MP3). A voz fala CRM como "cê erre eme" (SIGLAS + troca no limpaGravado). Dono: "ele está ocioso" → regra 262 ganhou a ESPERA ATIVA
  (conferir que a tarefa chegou e ler o fim da conversa no mesmo turno até o PRONTO). sw v285.
- 29/11/2026 11:05 · Claude: tutorial INDICADORES DO CRM E REDES SOCIAIS (gestão, 11 passos) — rascunho do MAESTRO (⏱ 7 min); os 2 dados que ele apontou
  (mais um fechamento e um mês a mais de redes) entram só na captura; ANALISTA IA com a resposta REAL da IA para os totais exatos da tela (pedido tirado
  da própria página por /tmp/pedido.py e mandado à bw-ia no navegador do dono). Telas reais e narração na voz do dono (11 MP3; tokens passados de uma aba
  para a outra por window.name). sw v286.
- 29/11/2026 15:45 · Claude (dono: "um tipo de Creative Cloud… App BW instalados, disponíveis… o que construímos se chama BW APP, com tudo dentro… BW CENTRAL
  disponibiliza as ferramentas separadas e também o BW APP, o combo com tudo"): BW CENTRAL (central.html + assets/bw-apps.js + assets/central.js), item no
  menu. 20 apps separados (BW VÍDEO, REELS, FOTOS, COLAGEM, IMAGEM, MOTION, TELAS, 3D, ÁLBUM 3D, PERSONAGENS, PROMPT, PRESS KIT, TEXTO, LEGENDAS, ORÇAMENTO,
  EVENTOS, CRM, LEITOR, PDF, INVESTIMENTOS) + o BW APP (combo): MEUS APPS / DISPONÍVEIS / TODOS, folha de cada app com o que faz e como funciona,
  ＋ INSTALAR, ▶ ABRIR, ↗ CRIAR ÍCONE, DESINSTALAR; ＋ INSTALAR O COMBO BW APP. Desinstalado some do menu e das galerias; abrir a página dele oferece
  instalar na hora. Lista na conta (apps_inst); sem lista = tudo instalado. Ícones próprios (21, desenho da marca): PC = atalho na Área de Trabalho e no
  menu Iniciar abrindo o BW direto no app (BW.exe --bw-app=ID); navegador/celular = bwapp.html com manifesto próprio. APP BW 1.9.67 (ponte appAtalho/
  appAtalhoTirar, cartão BW CENTRAL, --bw-app, cópia sem internet, tutorial, novidades). Testes: teste_central (novo, 0 falhas × 1280/390), teste-electron
  (+3: ícone pedido pela plataforma, id recusado, --bw-app abre o app), teste-app, layout, rolagem, ambientes 0 falhas; vigia ✅ (7.8v). Manual 82 → 83 p.
  layout.js v86, bw-sync.js ?v=20261129, sw v291. PENTE FINO 263. NÃO testado no Windows de verdade (o atalho .lnk) nem o ícone separado num celular.
- 30/11/2026 15:00 · Claude (dono: "FERRAMENTA PDF APROVADA. FAZER O TUTORIAL MOSTRANDO AS FUNÇÕES"): TUTORIAIS → Ferramentas: TRANSFORMAR FOTOS EM PDF
  refeito com 8 passos (folha A4 fixa, mexer a foto dentro da folha com zoom/caber/preencher/centralizar, cortar as bordas, deixar o texto nítido, montar
  páginas, gerar), JUNTAR com as páginas à vista, e 2 tutoriais novos — SEPARAR PÁGINAS DE UM PDF e MARCA D'ÁGUA NO PDF (marca pronta repetida e a logo da
  Produtora Exemplo embaixo à direita, PDF de verdade no fim). Telas reais, narração na voz do dono (14 MP3). Botão da marca virou "LOGO OU IMAGEM" (a voz
  lia a barra). Captura: toque num <select> que o scroll deixa atrás da barra de abas do celular cai na aba e troca de página → "rolar" antes de tocar.
  teste_tutoriais, pdf_visor, pdf_fotos 0 falhas; vigia ✅. Manual 87 p. sw v321.
- 30/11/2026 22:30 · Claude (dono: "faça para cada ferramenta e um geral sobre os app e ferramentas" → "os dois", só o visual): TUTORIAIS novos nas telas de
  verdade (sem narração, a voz do aparelho fala): BW CENTRAL (7 passos: abrir, meus apps, disponíveis, instalar, abrir, criar ícone, combo), Legendas
  (com a transcrição REAL da bw-ia de um áudio gravado do dono), Prompt IA, Personagens (o mascote Bitinho: ficha e imagem REAIS da IA da plataforma),
  Investimentos (4 cotas × R$ 98,50 = R$ 394), Minha casa, Telas em movimento, Logo 3D e Estúdio de motion — 32 tutoriais. REELS de divulgação
  (visual, 9:16, trilhas da casa) para 23 apps + BW CENTRAL em docs/reels (gerar.py lê quadros.js + apps.json). Achados no caminho: alças de tamanho
  por cima da folha GERAR VÍDEO (bw-livre v4) e número do modelo TÍTULO DE IMPACTO saindo da tela (motion-motor v7). App BW 1.9.76 (motor igual,
  cópia sem internet de hoje, tutorial, novidades; pacote 84,9 MB — perto do limite de 100 MB do GitHub). PENTE FINO 281.
- 24/11/2026 23:40 · Claude (dono: "álbum 3D difícil rolar para cima, só pelas laterais" + "difícil subir e descer pelo meio da tela no editor de vídeo"):
  Álbum 3D/Telas/Motion/3D/Criador no celular — o painel de modelos e ajustes prendia o dedo (caixa que rolava "sozinha" sem ter o que rolar) → agora a
  página rola de qualquer ponto, para cima e para baixo. Editor de vídeo: subir/descer as camadas pelo meio da linha do tempo ganhou embalo ao soltar e a
  coluna dos nomes também rola. bw-ferramentas v11, ve-app v17, sw v234. Testes novos teste_rolagem_paineis e teste_video_rolagem 0 falhas; rolagem,
  video_app, regua, borda, toque_duplo, paineis, album, telas, motion_app, criador, 3d 0 falhas. PENTE FINO 228.
- 24/12/2026 08:21 · Claude: Claude (dono: 'sim' a medir as outras ferramentas com mídia guardada): medidor novo (medir_abertura_midia.py — 18 fotos de 12 MP, processador 4× mais lento). Foto colagem +0,2 s (já corrigida); Telas em movimento +0,6 s; ÁLBUM 3D +10 s → corrigido: cada foto guardada entra reduzida (maior lado 1600) e preparada fora da tela, uma por vez, o cartão fica vazio até ela chegar e o GERAR VÍDEO espera; abertura medida em 2,4–3,4 s. teste_album_abertura.py novo. Regra 450. NÃO medido: ferramentas que só leem listas na abertura e o editor de vídeo (é do projeto do Editor). NÃO provado: aparelhos do dono.
