# Álbum 3D e efeitos (BW ÁLBUM 3D)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Modelos 3D de fotos/vídeos (anel, livro, cascata, fotolivro…) num motor próprio; cada modelo é um mod({}) com quadro(t).

**Arquivos principais:** album3d.html, assets/album.js, assets/album-motor.js

## Regras e erros já vividos nesta área (7)

171. ÁLBUM 3D (album3d.html + assets/album-motor.js + assets/album.js; dono: "modelos definidos, só substitui os arquivos; álbum; efeitos 3D com
     vídeo e imagem; celular e PC; biblioteca vasta"): modelo novo = UM mod({...}) com quadro(t) → peças + câmera (nunca código espalhado);
     fotos/vídeos/música só no IndexedDB bw_album (vigia). Projeção normalizada: dist muda só a perspectiva — aproximar/afastar é cam.zoom
     (A.fit). Sombra e transparência por CAMADA (source-atop + colar com a opacidade): triângulo a triângulo deixa listras nas emendas.
     Revisar TODO modelo numa folha de quadros antes de publicar (achou grade pequena, faixa bagunçada, filme sumindo). Entra também como
     botão-link nos modos do ESTÚDIO 3D (o laço de cliques dos modos só liga quem tem data-m) (auto: teste_album.py).
175. Pintor (ordem por profundidade) com peças grandes no mesmo plano (capa, papel, fotos de um livro) falha quando a câmera inclina:
     o papel da esquerda passava para trás da capa. Peças coplanares usam `sobre` (índice da peça-base) + `nivel` (camada) no album-motor.
     Modelo inspirado em template pago (Motion Array etc.): gênero e ideia sim, cópia não (regra 123) — e dizer isso ao dono.
180. Todo <video>/<audio> criado só para LER (duração, miniatura) é SOLTO no fim — pause + removeAttribute("src") + load() — inclusive no erro e no
     prazo esgotado. O editor abria 2 por arquivo e nunca soltava: 36 takes = 74 players abertos, o limite do navegador; dali em diante tudo "não
     abria" e o aviso culpava HEVC (dono, 22/11: 26 takes da mesma câmera). Linha do tempo só mantém o <video> dos clipes perto da agulha (−3 s…+1 s;
     solta além de 8 s). "Não abre" só depois de 2 tentativas (15 s e 25 s, 4K pesado) e o motivo vem do ARQUIVO (hvc1/hev1 no começo/fim = HEVC).
     Arquivo grande fora do iPhone não é copiado para a memória (o File serve); IndexedDB sem espaço = fica só na sessão, sem quebrar. Capa e
     duração guardadas com a mídia (reabrir não abre 37 vídeos 4K de novo). Mesmo conserto em telas.js, album.js e bw-criacoes.js.
     Teste: contar os players vivos (gancho no setter de src) depois de importar 36 takes = 0 (docs/testes/teste_video_takes.py). Input dentro de
     flex precisa de min-width:0 (controle.html estourava 132 px no celular).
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
406. ÁREAS DE MÍDIA DOS MOTIONS (14/12, dono: "trocar as áreas por vídeos e fotos, como no Álbum 3D"): toda caixa grande de um motion de tela (≥ 10% da largura e 12% da altura, desenhada por caixa()/cartao() do
     bw-motions-lib.js) é uma ÁREA que recebe a mídia da pessoa (c.mo.midias = ids da biblioteca, em rodízio; c.mo.azoom; c.mo.aqtd nos motions de BWMotionsVitrine.qtd). O editor passa as fontes por window.__bwMoM
     e a biblioteca por window.__bwMoA — nunca guardar elemento/imagem dentro de c.mo (vai para o projeto e para a chave do render). Motion em que a caixa ANDA ou é desenhada em CÓPIAS (carrossel, grade, rastro,
     eco) fixa o número da área (A.fix / lista `uma`) — senão a foto troca de cartão a cada quadro. Motion novo com caixas: conferir na FOLHA com mídias numeradas (/tmp/folha/gera.py: 6 cores com número, 2 tempos).
     Vídeo numa área = player mudo próprio (MAV), solto 8 s sem uso, no máximo 8; render e exportação esperam por ele (mavPend dentro do pendRender; elemSoloOk no render do item).
     Toque na biblioteca chama addClip(m, null, T): modo que desvia a mídia (áreas, "atrás do motion") é tratado NO CLIQUE — a condição `em == null` dentro do addClip nunca valia no toque.
450. **Foto grande guardada entra REDUZIDA e preparada fora da tela — `createImageBitmap(blob, {resizeWidth|resizeHeight})`, nunca do `<img>` (24/12/2026, medição pedida pelo dono depois da
  regra 449: Álbum 3D com 18 fotos de 12 MP abria em ~12 s; Telas em movimento só +0,6 s).** Desenhar a foto inteira no canvas faz o aparelho abri-la em tamanho cheio NO MEIO do desenho
  (aparecia como `restore` no medidor); `createImageBitmap(<img>, …)` abre do mesmo jeito, travando a tela — só a partir do ARQUIVO (blob) o trabalho sai da frente. Pedir UM lado só (a
  proporção vem da foto) e, se a imagem voltar deitada ao contrário do `<img>` (orientação da câmera ignorada), ficar com o `<img>`. Uma por vez (fila), `m.el` vazio até chegar, redesenho
  agrupado, e o GERAR VÍDEO espera a fila. Medidor: `docs/testes/medir_abertura_midia.py`; teste: `teste_album_abertura.py` (12 fotos de 12 MP: 2,4 s). NÃO medido: ferramentas que só leem a
  lista de projetos na abertura (motion, 3D, reels, criador, press kit, gravador). Área: álbum 3D.

## Pendências abertas (2)

- [ ] (22/11) REELS QUE ENSINAM e FOTOLIVROS: dono abrir no celular e no PC, usar um modelo com fotos/textos reais e dizer o que ajustar.
- [ ] (22/11) ÁLBUM 3D: dono abrir Marketing → Álbum 3D e efeitos no celular e no PC, pôr fotos de um evento real, trocar de modelos e gerar um vídeo; dizer quais modelos quer a mais (e o BW-Setup.exe 1.9.25: dois cliques em "5 - GERAR INSTALADOR EXE").

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 28/11/2026 10:50 · Claude (dono: "faça para takes de vídeo realizados de iPhone, todos os formatos"): novo assets/bw-video-iphone.js — take que não abre
  (HEVC, HDR/Dolby Vision, 4K 60p, câmera lenta, modo Cinema, espacial, ProRes/ProRes Log) vira MP4 H.264 + som ao importar no editor de vídeo, nas Telas e no
  Álbum 3D: no próprio aparelho (peça de vídeo do celular/placa) quando ele decodifica, senão no app BW do PC pelo FFmpeg (NVIDIA quando há; HDR → SDR;
  vertical continua em pé); ↻ do take converte de novo; guardado já convertido. App BW 1.9.58 (motor/converter-video.mjs + 6 ações videoConv*, cópia sem
  internet, tutorial, novidades). Testes novos teste_video_iphone.py e motor/teste-converter.mjs 0 falhas; video_midia, takes, heic_android, telas, album,
  proxy, proxy_som e teste-app 0 falhas; vigia ✅. Manual 78 p. bw-proxy v5, video-editor v42, telas v14, album v8, sw v252. PENTE FINO 246.
  NÃO testado com take real do iPhone nem num Android/Windows de verdade (aqui o Chrome não decodifica HEVC pelo WebCodecs).
- 28/11/2026 16:50 · Claude (dono: "faça em tudo" + "setas de omissão padronizadas nos orçamentos e a opção de cadastro em O que você vai fazer?, com
  os botões de opções prontas"): ALÇAS LIVRES também no Estúdio de motion (↔/↕ novos no painel, motor do site e do app iguais), Criador IA (objetos
  animados), Telas (mídia de cada tela) e Álbum 3D (modelo inteiro, vídeo parado). ORÇAMENTOS: cada cartão do editor com seta (BWDobras) + ▸ FECHAR TUDO /
  ▾ ABRIR TUDO; card ＋ CADASTRAR SERVIÇO no fim de O que você vai fazer? → janela com nome, descrição, valor e cada lista/campo com ☰ OPÇÕES PRONTAS que
  abre na própria janela; salva como botão (mesmo formato de ★ SALVAR COMO BOTÃO). bw-livre: modal que troca a classe da caixa reaplica o lugar.
  teste_livre (+16) e teste_propostas (+9) 0 falhas; motion, criador, convites, telas, álbum, vídeo 0 falhas; vigia ✅. Manual 80 p. sw v266.
- 28/11/2026 18:40 · Claude (dono: "no ajuste de imagens em todas as ferramentas, rotação e virar verticalmente como espelho, rotação livre com os dedos no
  celular e girar anti-horário e horário 90 e 180"): novo assets/bw-girar.js — bloco GIRAR E VIRAR (⟲ 90°, ⟳ 90°, ↻ 180°, ⇋ ESPELHAR, ⇅ VIRAR, barra
  GIRAR LIVRE, ↺ 0°) no Editor de fotos (foto e camadas), Editor de vídeo (take de vídeo/foto, + menu do take), Motion (item; motor do site e do app com
  fh/fv), Telas (cada tela), Criador IA (foto e objetos), Foto colagem (cada lugar, + menu) e Press kit (aba ⟳ GIRAR no ENQUADRAR); Álbum 3D com ⟳ em
  cada foto. Dois dedos giram no celular (fotos, vídeo, colagem, motion, telas, criador, press kit). teste_girar.py (novo, pixel, 0 falhas × 1280/390);
  colagem, livre, fotos, video, telas, album, criador, presskit, presskit_mais, convites 0 falhas (motion: as 2 falhas antigas, iguais sem a mudança).
  Vigia 7.8s. Manual 80 p. (Mexer livre + Girar e virar). sw v268. PENTE FINO 255.
- 28/11/2026 21:00 · Claude (dono: "faça do álbum 3D e flyer convite, bem passo a passo, como combinamos"): TUTORIAIS → Fotos e artes ganhou ÁLBUM 3D DE
  CASAMENTO EM VÍDEO (10 passos: abrir, formato, modelo Livro de fotos, fotos, música — trilha de exemplo composta aqui —, tempo/na batida, cartão/
  moldura/fundo, título, tocar e alças, gerar vídeo) e FLYER DE CURSO PARA IMPRIMIR E POSTAR (8 passos no Criador IA: FLYER › Curso, dados do
  workshop, foto da palestrante em moldura, estilo Corporativo + A4, fundos prontos, texto em vidro + QR do WhatsApp, PDF de verdade), telas reais e
  narração na voz do dono (18 MP3). Fala: "R$ 149" → "149 reais", "3D" → "3 dê". (dono, 20:15) MAESTRO da Adapta virou o assistente de criação do
  Claude (regra 260): sabe o que ele faz, aprendeu as regras (só o Claude publica; imagens pelo gerador próprio; pessoas inventadas e diversas;
  conferir defeitos) e já entregou as fotos de casamento 1/3/4 e formatura-4 com diversidade (no ar como -v2/-v1; POOLS.formatura = 4). A casamento-5
  dele tinha taças flutuando → recusada (regra 261), está sendo refeita. colagem.js v8, tutoriais.js v10, sw v273. 24 tutoriais.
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
- 29/11/2026 22:05 · Claude (dono: "faça todas as etapas e peça as permissões"): ROLETA DE MODELOS também no CRIADOR IA (📚 BIBLIOTECA de convites) e no
  ÁLBUM 3D (com blocos por grupo); no PC continua a grade com toque. Bug achado: no PC a roleta prendia a rodinha na coluna de modelos do Álbum →
  corrigido no bw-ferramentas v13. Teste novo teste_roleta_ferr; roleta, colagem_carrossel, criador, convites, album, album_tamanho, telas, livre,
  painéis, video_app, motion_app, rolagem 0 falhas; vigia ✅. Manual 84 p. APP BW 1.9.71 publicado (cópia sem internet de hoje, tutorial, novidades;
  teste-app ✓). criador.js v17, album.js v11, bw-ferramentas v13, sw v301.
- 24/11/2026 23:40 · Claude (dono: "álbum 3D difícil rolar para cima, só pelas laterais" + "difícil subir e descer pelo meio da tela no editor de vídeo"):
  Álbum 3D/Telas/Motion/3D/Criador no celular — o painel de modelos e ajustes prendia o dedo (caixa que rolava "sozinha" sem ter o que rolar) → agora a
  página rola de qualquer ponto, para cima e para baixo. Editor de vídeo: subir/descer as camadas pelo meio da linha do tempo ganhou embalo ao soltar e a
  coluna dos nomes também rola. bw-ferramentas v11, ve-app v17, sw v234. Testes novos teste_rolagem_paineis e teste_video_rolagem 0 falhas; rolagem,
  video_app, regua, borda, toque_duplo, paineis, album, telas, motion_app, criador, 3d 0 falhas. PENTE FINO 228.
- 14/12/2026 12:40 · Claude (dono, print do editor: "ainda não consigo trocar as áreas por vídeos e fotos… como no Álbum 3D, inserir a mídia nas áreas, alterar quantidade, posição"): MOTIONS DE TELA com ÁREAS DE MÍDIA —
  nos ajustes do motion, ＋ PÔR FOTOS E VÍDEOS NAS ÁREAS (toca nas mídias da biblioteca; ✓ PRONTO), lista com ↑ ↓ ✕, zoom da mídia e QUANTIDADE DE ÁREAS (anel 3D e grades); a foto entra recortada no cartão, acompanha
  o cartão que anda e o vídeo da área anda com o tempo; vale na prévia, no render do item e no arquivo exportado. 90 dos 107 motions têm áreas (folha com mídias numeradas conferida). Corrigido junto: 🖼 PÔR MINHA
  MÍDIA ATRÁS não pegava a mídia tocada na biblioteca (ia para a agulha). Teste novo teste_video_areas.py (1280/390) + trava_olho, video, motions, efeitos, app, contraste 0 falhas; vigia ✅.
  NÃO feito: escolher a área tocando nela na prévia, enquadrar cada mídia separada, quantidade nos outros motions, áreas nos 27 motions do Reels e nos MODELOS de anúncio. Alguns motions tratam barras/botões grandes
  como área (degraus, faixas, carregando) e no "pilha 3D" sobra um enfeite por cima da foto. video-editor v116, ve-motions v5, bw-motions-lib v3, sw v472. PENTE FINO 406.
