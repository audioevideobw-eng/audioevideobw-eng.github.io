# Press kit (BW PRESS KIT)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Press kit pessoal em PDF (pdfMake) com 14 modelos, edição pela prévia, fotos na conta, idiomas, vídeo e link público.

**Arquivos principais:** presskit.html, assets/presskit.js, presskit-mais.js, presskit-nuvem.js, kit.html

## Regras e erros já vividos nesta área (12)

238. PDF com pdfMake: fontes próprias só em TTF (WOFF trava) e o addVirtualFileSystem SUBSTITUI o vfs (juntar com window.vfs); a CAPA inteira vai no
     background(página 1) com largura fixa em cada pilha (texto posicionado no conteúdo escapava para a página 2); título de seção + 1º bloco num stack
     unbreakable, e rótulo de grupo (ex.: "TV e publicidade") junto com o 1º item — senão fica órfão no pé da página. Teste que procura o nome no PDF
     olha content + background(1) (o nome da capa não está no content). Ditado: reconhecimento do navegador → texto → bw-ia corrige SEM acrescentar
     nada, com ↺ COMO ESTAVA; sem reconhecimento (iPhone instalado) grava e transcreve na bw-ia (?lang=pt) (auto: teste_presskit.py, vigia 7.8o).
239. ESTILO AO VIVO e ENQUADRAR (press kit): escolha visual da pessoa fica em kit.est (capa, fundo, tit, cart, nome, texto, esp, maiusc, deco) e é aplicada
     POR CIMA do modelo dentro de modelo() — nunca copiar o modelo. Foto: IMGS.enq[chave] = {x, y, z, aj} e a janela desenha a prévia com o MESMO recortar()
     do PDF, na proporção do lugar onde a foto vai (corteCapa/corteFoto); luz e cor por pixel (sem ctx.filter); mover/tirar foto leva/limpa o ajuste.
     ARMADILHA: CSS da página colado dentro do <style id="bwAntiMoldura"> SOME ao abrir (o bloco é apagado) — o press kit ficou sem parte do visual
     desde a publicação anterior e o teste não viu (auto: vigia 7.10e). Teste de "desenhou" não procura texto em MAIÚSCULAS: cada capa escreve o nome de um jeito. Classe nova: procurar antes (.pk-mini já era a miniatura da lista e quebrou os cartões).
241. FOTO POR CARTÃO e PDF INTERATIVO (press kit, 25/11): foto de item de lista guardada em IMGS.cards[lista][índice] (só no aparelho) e o
     enquadrar na chave "c:lista:i"; tirar o item tira a foto e SOBE as chaves dos de baixo (senão o item seguinte herda a foto do apagado).
     PDF interativo = link em TODO contato (botões WHATSAPP/E-MAIL/SITE/INSTAGRAM/TIKTOK/YOUTUBE, rodapé e cabeçalho de cada página, fotos
     com link); teste lê os /URI do arquivo e confere cada destino. ☰ OPÇÕES PRONTAS por campo (regra 62) num dicionário OPC por chave sem
     índice ("d.servicos.t"); "uma por linha" = põe/tira várias. Teste que tira uma parte escolhe uma VISÍVEL (o modelo já esconde algumas).
242. TUTORIAL DE FERRAMENTA COM EXEMPLO PRÓPRIO (press kit, 25/11): o exemplo do tutorial é montado por cima do modelo na captura (BWPressKit.atual() +
     um clique em trocarModelo para redesenhar), com pessoa INVENTADA criada pela IA da plataforma (docs/tutoriais/exemplos/) e TODA imagem de
     exemplo que sobraria do modelo (silhueta desenhada do retrato) tirada antes — no PDF final ela aparecia como um boneco amarelo. Passo que
     termina em arquivo de várias páginas mostra as PRIMEIRAS (quadro_arquivo com número negativo).
248. Variável LOCAL com o nome de uma função (`var rot = …` dentro do PDF, função `rot()` criada no mesmo dia) quebra a prévia inteira só
     quando aquele caminho roda (trabalho com link VER) — nome de função nova: procurar antes (regra 200). Módulo que mexe no item ABERTO
     (assets/presskit-mais.js) grava em BWPressKit.atual() e chama guardarAgora — gravar numa cópia de acharKit() some no próximo salvar.
     LINK PÚBLICO de algo do usuário (kit.html?k=TOKEN): tabela com RLS por auth.uid() + leitura por função security definer de UMA linha
     (nunca select público), arquivos num balde público SÓ dentro da pasta do token (regra de gravação pela tabela), versão nova numa
     subpasta nova e a antiga apagada depois de gravar; caixinha de autorização antes da 1ª publicação; página pública sem supabase-js,
     textos por textContent e links só http(s)/mailto (auto: docs/testes/teste_presskit_mais.py). Tradução por IA: só os campos de
     texto, chaves JSON iguais, conferência dos DÍGITOS (número mudou = fica o original) e numa CÓPIA (o original não muda).
250. Janela de ajuste de imagem = PRÉVIA FIXA em cima + ABAS com rolagem lateral (uma opção por vez, o corpo rola por dentro), nunca uma coluna comprida
     que leva a foto para fora da tela. Opção nova de layout do press kit = campo em kit.est aplicado dentro de modelo()/defPdf (t.pg, t.sob, t.lst,
     t.col, t.centro, t.quebra) com miniatura CSS; sub-opções das partes ganham seta pelo BWDobras.agrupar(".pk-grupo .pk-sub-t"). Teste que conta
     .pk-capa precisa filtrar data-c="capa" (as miniaturas novas usam a mesma classe).
251. EDITAR PELA PRÉVIA (press kit, 28/11): a prévia é o PDF desenhado pelo pdf.js — para saber o que está debaixo do dedo, cada foto vai com um
     LINK invisível só na prévia (m.previa → link "https://bw.foto/?k=<alvo>", lido por page.getAnnotations()); o mapa url→alvo nasce em modelo()
     (tg()) e o nó que repete a mesma imagem com outro papel leva _bw (tirado antes de ir ao pdfMake). Elementos livres (KIT.livres) entram no
     background da página (pdfMake não tem "na frente" com absolutePosition; o footer desloca) e a caixa de toque deles é calculada pelas medidas
     (elAlt). Ajuste aberto ao lado (.pk-modal.lado) com o PDF se refazendo ao vivo; fechar GUARDA (↺ COMO ESTAVA desfaz). Texto do pdf.js vem com
     espaços entre letras: teste compara sem espaços. FOTOS NA CONTA: assets/presskit-nuvem.js → balde privado presskit-fotos (<uid>/<kit>/<sha>),
     o press kit guarda o mapa das vagas + ajustes (kit.nuvem); quem mexeu por último ganha (_t); cópia de press kit não leva o mapa (vigia 7.8o).
252. REENQUADRAR ≠ AMPLIAR (dono, 28/11: "aumentar a moldura é mostrar o oculto da foto"): quando a moldura de uma foto recortada muda de tamanho, a foto fica
     na MESMA escala na página (s = cover × z constante → z novo = s / cover novo) e a janela revela o que estava fora, presa no lado/canto puxado
     (reenquadrar()); só quando a foto acaba ela começa a crescer. A moldura da janela mostra o tamanho REAL na mesma escala (altura fixa fazia o Y "mexer
     só na largura"). Alças/menu/janelas/desfazer do press kit: alças só em item escolhido (pointer-events:auto dentro do contorno sem eventos); captura de
     ponteiro manda o clique para o pai — o "toque fora fecha" da janela precisa ignorar o fim de um arraste; no celular o 1º toque espera ~340 ms para o
     2º (dois toques = opções) senão a folha abre por cima e engole o 2º toque; DESFAZER só grava passos que vêm de toque/tecla/input da pessoa (o que a tela
     ajeita sozinha depois de redesenhar apagava o REFAZER); atalhos ignoram só campos de DIGITAR (o foco num range/arquivo travava o Ctrl+Z).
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
258. EXEMPLO COM FOTO DE VERDADE (dono, 28/11: "vamos adotar esse padrão de mostrar com imagens nossas de como fica de verdade, e não só essa ilustração"):
     modelo de ferramenta visual (colagem, convite, álbum, press kit…) aparece com FOTOS REAIS do nicho criadas pela IA da plataforma (conta ADM, pessoas
     inventadas, sem marca/texto), guardadas em trends/amostras/<ferramenta>/<nicho>-<n>-v1.webp (upsert:false, ≤ 900 px webp) e lidas só por leitura com
     crossOrigin; o desenho ilustrado fica como reserva sem internet e nos testes (que abortam a pasta). A contagem por nicho no código (POOLS) = o que
     existe no bucket (limite ADM 100/dia: o que faltou vira pendência). Pedido recusado pelo filtro ("flagged") = outra descrição. Banco pago de terceiros
     (Adobe Stock, Shutterstock) NÃO entra nos exemplos de todos: a licença proíbe redistribuir em modelos — só nos projetos do próprio dono.
259. DIVERSIDADE NAS PESSOAS DOS EXEMPLOS (regra do dono, 28/11: "inclua nos exemplos e deixe isso como regra: negros, pardos etc., não só pessoas
     brancas; vamos valorizar todos"): toda imagem com pessoas criada pela IA da plataforma para exemplo, tutorial, modelo, personagem ou press kit pede
     DIVERSIDADE no próprio texto do pedido — pessoas negras, pardas, brancas, asiáticas e indígenas, vários tons de pele, idades e tipos de corpo — e o
     conjunto de um nicho mistura (nunca um nicho só com pessoas brancas). A IA tende a fazer todo mundo branco se o pedido não diz: dizer SEMPRE
     (ex.: "Brazilian Black woman", "mixed-race Brazilian man", "group of diverse Brazilian friends of different skin tones"). Revisar a folha antes de
     publicar perguntando "aqui aparecem pessoas de vários tons de pele?". Pessoa protagonista de tutorial (exemplo da Produtora Exemplo) alterna entre
     os perfis de um tutorial para o outro.
450. **Foto grande guardada entra REDUZIDA e preparada fora da tela — `createImageBitmap(blob, {resizeWidth|resizeHeight})`, nunca do `<img>` (24/12/2026, medição pedida pelo dono depois da
  regra 449: Álbum 3D com 18 fotos de 12 MP abria em ~12 s; Telas em movimento só +0,6 s).** Desenhar a foto inteira no canvas faz o aparelho abri-la em tamanho cheio NO MEIO do desenho
  (aparecia como `restore` no medidor); `createImageBitmap(<img>, …)` abre do mesmo jeito, travando a tela — só a partir do ARQUIVO (blob) o trabalho sai da frente. Pedir UM lado só (a
  proporção vem da foto) e, se a imagem voltar deitada ao contrário do `<img>` (orientação da câmera ignorada), ficar com o `<img>`. Uma por vez (fila), `m.el` vazio até chegar, redesenho
  agrupado, e o GERAR VÍDEO espera a fila. Medidor: `docs/testes/medir_abertura_midia.py`; teste: `teste_album_abertura.py` (12 fotos de 12 MP: 2,4 s). NÃO medido: ferramentas que só leem a
  lista de projetos na abertura (motion, 3D, reels, criador, press kit, gravador). Área: álbum 3D.

## Pendências abertas (3)

- [ ] (28/11) PRESS KIT: testar 🎬 VÍDEO no iPhone, 🌐 INGLÊS logado (IA real) e os EFEITOS na capa.
- [ ] (25/11) PRESS KIT: testar foto em cada cartão, ☰ OPÇÕES PRONTAS, ✕ TIRAR ESTA PARTE e abrir os links do PDF no celular.
- [ ] (25/11) PRESS KIT: dono testar no celular e no PC — 🎙 CONTAR SOBRE MIM falando, 🎙 FALAR num texto e baixar o PDF; dizer quais modelos faltam.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 28/11/2026 15:45 · Claude (dono: "aumente a área de apertar para arrastar nas janelas e inclua o mesmo padrão de modificações da primeira imagem, máscara e mistura,
  ambas as imagens" + "onde estiver área livre, deve ter a opção de arraste das janelas"): PRESS KIT — a barra de arrastar ocupa todo o alto da janela
  (24 px; 32 px no dedo) e a janela também se arrasta por QUALQUER área livre (margem, textos, espaços — nunca a partir de botão, campo, régua, foto);
  no dedo, a área livre só arrasta onde nada rola por baixo (senão tiraria a rolagem). A foto da PÁGINA 2 e a FOTO RECORTADA (botão agora
  🎚 COR E EFEITOS) ganharam ◑ MISTURA e ◌ MÁSCARA, como a capa: no PNG recortado a mistura fica só dentro da pessoa e a máscara/opacidade viram
  transparência (o fundo da página aparece) — mesma conta na janela, no PDF e no pacote (retratoFx + aplicarEfx com alfa). teste_presskit_mais (+11 × 1280/390)
  e teste_presskit 0 falhas; vigia ✅. Manual 79 p. presskit.js v19, sw v263. App BW: entra no próximo pacote.
- 28/11/2026 17:05 · Claude (dono: "PODE GERAR"): APP BW 1.9.61 a partir do pacote PUBLICADO 1.9.60 — motor do Motion copiado (alças X/Y; site e app iguais),
  cópia sem internet refeita com o site de hoje (423 arquivos: mexer livre, press kit editado pela prévia, orçamentos), tutorial 19 p. e novidades.
  teste-app 0 falhas; pacote e app-versao.json publicados. BW-Setup.exe 1.9.61 publicado 17:03.
- 28/11/2026 18:40 · Claude (dono: "no ajuste de imagens em todas as ferramentas, rotação e virar verticalmente como espelho, rotação livre com os dedos no
  celular e girar anti-horário e horário 90 e 180"): novo assets/bw-girar.js — bloco GIRAR E VIRAR (⟲ 90°, ⟳ 90°, ↻ 180°, ⇋ ESPELHAR, ⇅ VIRAR, barra
  GIRAR LIVRE, ↺ 0°) no Editor de fotos (foto e camadas), Editor de vídeo (take de vídeo/foto, + menu do take), Motion (item; motor do site e do app com
  fh/fv), Telas (cada tela), Criador IA (foto e objetos), Foto colagem (cada lugar, + menu) e Press kit (aba ⟳ GIRAR no ENQUADRAR); Álbum 3D com ⟳ em
  cada foto. Dois dedos giram no celular (fotos, vídeo, colagem, motion, telas, criador, press kit). teste_girar.py (novo, pixel, 0 falhas × 1280/390);
  colagem, livre, fotos, video, telas, album, criador, presskit, presskit_mais, convites 0 falhas (motion: as 2 falhas antigas, iguais sem a mudança).
  Vigia 7.8s. Manual 80 p. (Mexer livre + Girar e virar). sw v268. PENTE FINO 255.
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
- 29/11/2026 16:55 · Claude (dono: blocos lado a lado, sem redundância, cor só no ícone + "elimine o quadrado e deixe só o ícone"): Marketing e
  Ferramentas com blocos compactos em grade (cor do tipo só no desenho do ícone; um aberto por vez); saíram a fileira de atalhos, ABRIR/FECHAR TUDO e
  os cartões repetidos de Ferramentas de texto (9 → 3: PRESS KIT, ASSISTENTE DE TEXTO, TRANSCRIÇÃO E LEGENDAS). Ícones dos apps só com o desenho
  (sem quadrado) no site e no app do PC. BW-Setup.exe 1.9.66 publicado (gerado pelo dono); arquivos da 1.9.68 copiados para Vídeos\bw-reels-studio.
  App BW 1.9.69 publicado. teste_arrumar, central, layout, rolagem, modos, ambientes, crm, teste-app 0 falhas; vigia ✅. layout v88, bw-apps v3,
  sw v293. PENTE FINO 265. Reels piloto do orçamento (só tela, 24 s) montado em /tmp/reel — enviado ao dono.
- 29/11/2026 23:55 · Claude (dono, com 9 referências de painéis: "regra de layout — cada página do modelo escolhido segue o padrão; tá uma mistura;
  crie os modelos que enviei e some com os já criados"): (1) o modo escolhido agora vale em TODAS as páginas (antes o claro só clareava 11 e as outras
  ficavam escuras com o menu claro — a "mistura"); ficam escuros só os editores (vídeo, motion, telas, 3D, álbum, colagem, criador, reels, fotos, press kit,
  personagens, Prompt IA) e as páginas públicas. (2) Camada PADRÃO ÚNICO: abas, botões ligados, campos, notas, cartões, etiquetas e cores de situação
  iguais em todas; INDICADORES passou a usar as variáveis do modo. Auditoria de contraste: de ~600 textos ruins em 40 páginas para poucos (rótulos coloridos).
  (3) Grupo novo PAINÉIS MODERNOS com 9 modos: SUAVE, NUVEM, PETRÓLEO, ÍNDIGO, PETRÓLEO E MOSTARDA (claros, cartões macios) e NOITE ÍNDIGO, GRAFITE,
  GRAFITE E LIMA, OURO ESCURO (escuros, cartões grafite). modos.js v14 (modos.css v6), sw v307. PENTE FINO 274. Manual e pacote do app: pendentes.
- 01/12/2026 11:10 · Claude (Google Play, "vamos adiante"): POLÍTICA DE PRIVACIDADE refeita (01/12; vale para site, app do PC e Android): IA (Groq, Cloudflare,
  Gemini; nada guardado), permissões do celular (câmera, microfone, arquivos), links públicos, crianças e seção 8 #excluir (como excluir no app, o que é
  apagado, pedido por e-mail sem acesso à conta) — é o link de exclusão pedido pelo Play. EXCLUIR MINHA CONTA (login.html) agora apaga também as fotos do
  press kit (presskit-fotos/<uid>) e os press kits publicados por link (presskit/<token>). SQL docs/sql/2026-12-01-excluir-conta-completo.sql (apaga também
  os pedidos de orçamento, bw_pedidos não tem cascata) ESCRITO, NÃO RODADO — aguarda o "sim". Vigia ✅.
- 11/12/2026 11:35 · Claude (dono: "ele é capaz de abrir ferramentas por voz?"): o assistente abria por voz só ~20 páginas antigas; agora abre também
  editor de vídeo, motion, telas, 3D, álbum, colagem/carrossel, press kit, personagens, Reels, Prompt IA, indicadores, pró-labore, conexões, BW Hub Pro
  ("meus apps"), academia, tutoriais, configurações, marketing, Minha empresa e Minha casa ("abre o editor de vídeo"). Itens novos entram ANTES dos
  genéricos ("foto colagem" não pode cair em "fotos"; "painel do negócio" não pode cair em "Minha empresa"). teste_agente_leitor 0 falhas; vigia ✅.
  bw-agente v29, layout.js v108, sw v424. BW SMART PRO (Claude na bw-ia, plano FREE/PRO): em preparação, aguarda a chave e o "sim".
