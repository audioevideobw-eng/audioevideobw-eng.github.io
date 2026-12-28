# Testes automáticos, diagnóstico 🩺 e conferência

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Como provar que funciona: testes Playwright em docs/testes (um por vez, 1280 e 390 px, toque real pelo CDP), conferência do arquivo final (ffprobe, blackdetect, volume), simular o defeito do aparelho e ver o teste falhar sem o conserto, e ler os relatórios 🩺 do dono em bw_feedback (coluna criado_em).

**Arquivos principais:** docs/testes/*.py, docs/testes/_sem_sri.py, assets/ve-diag.js, teste.html, assets/testes.js

## Regras e erros já vividos nesta área (188)

30. Todo botão novo de gerar/exportar é CLICADO no teste (o "Exportar fluxo em PDF" ficou sem ligar porque o init não era chamado).
39. Ferramenta visual: a prévia fica SEMPRE na tela (painel de controles com altura fixa no celular; nada de rolar a página para ver o
    efeito) e trocar de aba não muda o tamanho da prévia (auto: teste_fotos.py).
46. O topo LOGADO tem mais itens (selo + ATUALIZAR) que o topo do teste local sem login: a varredura (docs/testes/varredura.py) simula o
    selo e mede 1280/390/360 px. Excluir algo que outros itens apontam (equipe → eventos) limpa a referência na hora.
48. Arrastar na prévia mede em FRAÇÃO da tela (clientX/largura), não em pixels do canvas: durante o arraste a prévia é refeita em
    resolução menor e o item "pulava" de lugar (auto: teste_fotos.py, arrastar adesivo/texto/logo).
49. IA de imagem no aparelho (MediaPipe): segmentador com delegate "CPU" (no iPhone a GPU troca as categorias); efeitos por máscara com
    desfoque que funciona em qualquer navegador (reduzir/ampliar, não ctx.filter); teste local com MÁSCARAS FALSAS conferindo pixel
    (docs/testes/teste_ia_retoque.py) e teste no ar com o modelo real.
52. Prévia presa (sticky): só a prévia (+ miniaturas) fica presa — um bloco preso mais alto que a tela é empurrado para fora no fim da
    página; botões vão para outro cartão. No celular, prévia presa no topo pede `html{scroll-padding-top}` (senão o campo tocado fica
    escondido atrás dela) e regra do @media precisa ser MAIS específica que a regra base que vem depois (auto: teste_criador.py).
53. Teste com Playwright e recurso externo (CDN, Edge Function): `service_workers="block"` — o sw.js busca direto na rede e a rota
    simulada do Playwright não vale (o QR "não aparecia" só no teste).
55. Leitor de arquivo do usuário (.docx importado) é testado com os ARQUIVOS REAIS dele (sem gravar na conta): o primeiro leitor trocava dia
    e mês (25/09 → "2026-25-09") e colava o e-mail do rodapé com a palavra seguinte ("…gmail.comEmail").
58. Botão que muda a CONDIÇÃO de algo (finalizar, recebido, pago, aprovado…) usa a animação comum do layout.js (BWConcluir): o ouvinte
    reconhece data-fin/data-agd/data-pago/data-pg/__togglePago/data-a="st"; botão novo usa data-bw-status="ok|volta" + data-bw-msg + data-bw-id,
    e o cartão/linha leva data-bw-card="ID" (para acender em verde mesmo depois do redesenho/troca de aba). Voltar atrás = sem confete.
    Cores das condições em .tag: up verde (feito/recebido/pago), dn vermelho (não recebido/não pago), mid âmbar (andamento), azul
    (confirmado), cinza (orçamento). A AGENDA (.ag) faz a própria festa — o ouvinte ignora o que está dentro dela (auto: teste_concluir.py).
59. Imagem que precisa de transparência (logo) é salva SEMPRE em PNG — reduzir o tamanho para caber, nunca trocar para JPEG (perde o
    transparente). Tirar fundo = fundo liso pelas bordas + des-mistura da borda das letras (cor da letra + alfa), senão fica halo branco
    no cabeçalho colorido; a original fica guardada para VOLTAR AO ORIGINAL (auto: teste_logo_fundo.py).
60. CERTIFICADO DIGITAL (assets/bw-assinar.js): o .pfx e a senha NUNCA saem do aparelho (sem fetch/upload/supabase/BWSync/localStorage no
    módulo — vigia); senha em type=password, limpa depois de cada tentativa e nunca guardada; "lembrar" guarda só o ARQUIVO no IndexedDB
    bw_cert (opt-in, ESQUECER apaga). Os A1 da ICP-Brasil vêm no formato ANTIGO (chave 3DES + certificados RC2-40): WebCrypto não abre,
    por isso node-forge. Teste SEMPRE com certificado de TESTE criado na hora (nunca o do dono) e valide com pdfsig ("Signature is Valid").
    O Claude não digita senha de certificado: o dono digita (auto: teste_assinatura.py).
61. Lista com situações (orçamentos, eventos): abas que abrem/fecham pela seta (ui_*_abas) e o item MUDA DE ABA SOZINHO quando a situação
    muda — a aba de destino abre e a tela rola até ele; sempre há botão de voltar (↺ REABRIR / Agendar) (auto: teste_abas_orcamentos.py).
63. AGENTE (assets/bw-agente.js, carregado pelo layout.js em todas as páginas menos as públicas): nada é gravado sem ✓ LANÇAR (a não ser
    "lançar sem perguntar" ligado pela pessoa); grava pelos formatos das páginas (casa_orcamento c0–c4, casa_contas c0–c3, neg_fluxo c0–c3,
    agenda_tarefas, neg_eventos[].gastos) com antesDeSalvar; a IA recebe só a frase + data + nomes de eventos; "quanto gastei" é calculado
    no aparelho. Fala com número de hora ("às 10") NÃO é valor; sem valor dito = cartão para completar, nunca grava 0 (auto: teste_agente_leitor.py).
65. Resposta de IA em JSON é ACHATADA antes de usar (aceita {"tipo":…}, {"acao":…} e {"tarefa":{…}}) e o prompt traz um EXEMPLO com o campo
    "tipo": o gpt-oss devolvia {"tarefa":{…}} e TODA ação virava "não entendi", enquanto a "resposta" dizia "lembrete criado". Se a IA não
    trouxer ação válida, cai para o entendimento no aparelho; a "resposta" da IA nunca diz que algo foi lançado. Teste com a IA REAL no ar
    (BWAgente.entender, sem gravar) — o simulado só devolvia o formato certo (auto: teste_agente_leitor.py).
66. TIO CLÁUDIO (o agente, nome dado pelo dono): conversa por voz (depois de responder continua ouvindo; silêncio ou "tchau" encerra), "como está
    meu dia" montado NO APARELHO (resumoDia: agenda + contas + atrasadas + próximo evento — nada vai para a IA), piadas/papo pela IA (tipo
    responder), "muda para as 15h" ajusta o último pedido (cartão ou item já salvo pelo idSalvo, sem duplicar). A IA recebe só as frases da
    conversa; respostas com dados viram "(respondi com os dados dele)" no histórico. Teste de voz simulado: fila window.__falas e, quando
    acaba, silêncio — senão o modo conversa fica num laço (auto: teste_agente_leitor.py).
69. iPhone "sem fala" com o diagnóstico dizendo que COMEÇOU a falar = MODO SILENCIOSO (a voz do navegador obedece à chave; o bip do
    AudioContext não) — perguntar isso PRIMEIRO, antes de mexer em código (16–17/11: 5 versões até descobrir).
82. Vídeo feito no navegador (assets/reels-celular.js): quadro = SVG foreignObject do HTML do motor → canvas → WebCodecs H.264 → MP4 montado
    no aparelho. Dentro do foreignObject NADA de fora carrega: fontes do Google embutidas em base64 (só latin, só as usadas), imagens blob
    viram data:, <script>/<link> removidos; imagem do quadro por data: (blob: "suja" o canvas). WebCodecs só existe em página segura
    (https ou localhost do teste; about:blank não tem). Som: AAC do codificador (sem description → 0x11 0x90) → AAC pelo MediaRecorder
    (iPhone; AudioContext nasce no toque) → Opus (avisar) → mudo (avisar); o aviso verde mostra qual caminho foi usado.
    Filmagem (<video>) não entra → mensagem mandando para o PC. Teste confere o MP4 com ffprobe + decodificação inteira + volume.
83. Prévia de animação no celular: nada de camada maior que a tela com blur ou mix-blend-mode, nem will-change em cada palavra — o
    iPhone (pior ainda no navegador de dentro do Instagram/WhatsApp) derruba a página por memória ("Um problema ocorreu repetidamente").
    A prévia do celular tira esses enfeites; o vídeo final continua com eles. "N blocos de som" no diagnóstico NÃO prova que há som:
    mostrar também o tamanho médio do bloco e os primeiros bytes.
95. Editor de vídeo no navegador: som de cada <video>/<audio> passa por createMediaElementSource → ganho → (alto-falante + MediaStreamDestination)
    para a gravação pegar o MESMO som da prévia; o AudioContext nasce no toque de TOCAR/EXPORTAR. Teste de exportação confere o ARQUIVO (ffprobe:
    trilhas, quadros, volume), não só "o botão respondeu". Canvas de prévia leva max-height em vh no próprio canvas (max-height:100% dentro de
    flex deixou a prévia maior que a tela). Prévia presa no celular: scroll-padding calculado no JS com a altura real dela + a das abas de baixo.
106. BW SKILL (app BW, bw-skills/): skill que vai para usuários é uma VERSÃO PÚBLICA gerada da do dono — pastas, clientes, LUTs e presets dele viram
     {{CAMPOS}} preenchidos no instalador (o teste recusa VALE MINA/FIEMG/E:\\…/C:\\Users\\audio); o nome leva prefixo bw- (não colide com a skill
     do dono). As skills chegam DENTRO do pacote do app (atualizações) e a ponte só atende com login. Cartão que flutua (animação contínua) nunca fica
     "estável" para o Playwright: no teste, clique com force; para a pessoa, a animação pausa no hover.
111. Arrastar-e-soltar próprio (pointer events, sem HTML5 drag): mouse começa depois de 5 px; toque só depois de segurar ~220 ms (senão é
     rolagem) e então touchmove com preventDefault (listener passive:false); rolagem na borda num laço de requestAnimationFrame (dedo PARADO
     na borda não gera pointermove); alvo por elementFromPoint com o fantasma em pointer-events:none; clique logo depois do soltar é engolido.
     Teste: mouse do Playwright e toque pelo CDP (Input.dispatchTouchEvent). Tamanho livre de vídeo: o nível do H.264 sobe com a área do quadro.
116. PJ E PF NÃO SE MISTURAM (decisão do dono, 20/11): empresa = chaves neg_* (+ mkt_*), casa = casa_* e inv_*. Toda tela que LISTA, SOMA ou CRIA
     lançamento trabalha num ambiente só (<html data-amb="pj|pf">, ?a=pj|pf, último usado em ui_amb): LANÇAMENTOS (abas PJ | PF; criar() recusa
     destino do outro ambiente; "para onde foi" só dentro do ambiente), PAINEL FINANCEIRO (PAINEL PJ | PAINEL PF), AGENDA (data-amb na caixa;
     tarefa nova leva `amb`; tarefa antiga vai pela categoria: Pessoal/Casa/Saúde = casa). Nenhuma chave nova. Link para LANÇAMENTOS/PAINEL
     sempre com ?a= do ambiente de quem chama. Cor: empresa azul #4C8DFF, casa verde #2FD08A (variáveis --amb no brightway.css).
     Teste de independência = FOTO DO TEXTO das chaves do outro ambiente antes e depois de lançar (docs/testes/teste_ambientes.py) (auto: vigia 7.8c).
119. Recortar desenho com fundo PRETO e brilho (robô): alfa = o maior entre a SILHUETA cheia (pixels claros → fechar → preencher buracos, para o
     visor escuro não ficar vazado) e o BRILHO (clareza do pixel); no halo, dividir a cor pela clareza para tirar o preto. Conferir sobre um fundo
     colorido. Imagem grande em WEBP (85 KB contra 447 KB em PNG), sempre binária. Padding/gap em % num item posicionado contam pela largura
     do PAI, não do item (as telas do Início ficaram com 84 px de respiro) → usar clamp() em px/vw. Elemento que não para de se mexer (roda que
     "respira") nunca fica estável para o Playwright: clicar com force e, se outro item cobre o centro, num canto visível (position).
122. Página SEM o menu (painéis: header + .hero + .card com cor escrita no próprio arquivo) não acompanha o modo só pelas variáveis: fundo de cartão
     em rgba/hex fixo fica escuro no modo claro. Regras do modo para essas páginas ficam num bloco só do modos.css (PAINÉIS) e o teste percorre
     TODOS os modos em cada painel (teste_modos.py). Gráfico em canvas lê a cor por window.__cv("--var", padrão), nunca cor escrita.
128. Recurso que depende da MÁQUINA do usuário (placa de vídeo): ler pelo WebGL (WEBGL_debug_renderer_info) dá o NOME, nunca a VRAM —
     a memória sai de uma tabela de modelos e o usuário CONFIRMA num seletor (ui_3d_maquina), que passa a mandar; a leitura fica no módulo
     (BW3DPlano.maquina), nunca uma cópia na tela, senão recarregar volta ao valor estimado. Veredito honesto: os geradores 3D abertos rodam
     em CUDA, então placa AMD/Intel/Apple com 24 GB NÃO "aguenta" — cai em nuvem; número de VRAM de modelo de IA leva a data da conferência
     (auto: teste_3d_plano.py, vigia 7.8e).
129. O navegador NÃO enxerga a placa dedicada de um notebook: o WebGL do Chrome no PC do dono (RTX 3050 6 GB Laptop) devolveu
     "Intel(R) UHD Graphics" — o Chrome roda no vídeo integrado para poupar bateria. Leitura de hardware pelo navegador é PALPITE:
     quando vier integrada (ou vazia), avisar que em notebook é normal e pedir MARCA + memória da placa de verdade (ui_3d_maquina
     guarda as duas); nunca cravar "esta máquina não tem placa". O número certo só vem do app BW (nvidia-smi/wmic no PC) (auto: teste_3d_plano.py).
131. Conteúdo que é a TELA PRINCIPAL de um modo não pode nascer dentro de uma seção dobrável compartilhada: o PLANO DO PROJETO era
     desenhado dentro da 1ª caixa do painel (data-seta="d3obj", título "O MODELO") e, para quem já tinha fechado essa seta em outro modo
     (ui_dobras), o modo abria com o painel VAZIO — o teste passava porque media só se o elemento EXISTIA. Teste de conteúdo principal
     usa is_visible(), e ainda com a seta do outro modo FECHADA de propósito antes de recarregar (auto: teste_3d_plano.py).
135. MOVIMENTO DE CÂMERA no vídeo não é só "girar 360°" (numa logo, metade do vídeo é a traseira): tabela MOVIMENTOS com `laco` —
     quem fecha em loop (vai e volta, giro, parado) anda por `t % seg`, quem é de UMA VEZ SÓ (chegando, revelar, meia volta) anda por
     `min(1, t/seg)`, senão o ÚLTIMO quadro do vídeo salta de volta para o primeiro (`8 % 8 === 0`). Cada movimento traz na tela para que
     serve. Teste mede a câmera em t=0, no meio e no fim (auto: teste_3d.py).
139. AMBIENTE ÚNICO (decisão do dono, 20/11): a LINHA DO TEMPO é o centro e as ferramentas criam para ela. Toda criação passa pela
     biblioteca ÚNICA (assets/bw-criacoes.js, IndexedDB bw_criacoes, nada sai do aparelho) e entra no editor de vídeo como a mídia
     "bc-<id da criação>", levando consigo a ferramenta de origem e o id do projeto: o ✎ reabre lá (?p=&voltar=video&criacao=) e o que
     voltar TROCA NO LUGAR — mesmo clipe, mesmos cortes, efeitos e volume (só encurta se o arquivo novo for mais curto). Botão novo numa
     ferramenta = `BWCriacoes.aoLado("<id do botão de baixar>", {…})`: nasce ao lado do que já existe, copiando a classe dele, sem mexer no
     HTML da página; a barra "⟵ linha do tempo" também se injeta sozinha (auto: vigia 7.8f, docs/testes/teste_criacoes.py).
147. Teste com prompt() (nome da predefinição): o Playwright aceita o prompt VAZIO se não passar o texto → `d.accept(d.default_value)`.
150. Arrastar da biblioteca com pointer events: a miniatura <img> começava o arrastar NATIVO do navegador e engolia os pointermove (o fantasma
     ficava parado) → dragstart com preventDefault na biblioteca; pointercancel sempre encerra o arraste. No celular a biblioteca fica LONGE
     da linha do tempo: dedo parado perto da borda rola a PÁGINA (não só a linha do tempo). Teste: CDP touch com o dedo parado na borda.
152. LAYOUT DE APP (assets/ve-app.js + ve-app.css, decisão do dono com prints do CapCut): no celular/tablet (≤ 900 px ou toque ≤ 1180 px) o editor
     vira app — topo fino, prévia grande, ▶ no meio, linha do tempo fina com a AGULHA PARADA NO MEIO (rolar = andar no vídeo; padding de meia
     largura no #veRolo, scrollLeft = T × PPS), FAIXA DE FERRAMENTAS que rola para o lado e muda com a seleção, FOLHA de baixo com UM grupo do
     AJUSTES (o grupo leva data-g; a folha esconde os outros). O ve-app.js NÃO desenha nada de novo: MOVE os pedaços que o video-editor.js já
     desenha (#veProp, #veMidia, #veCriar…) e clica nos MESMOS botões — mudança de função continua sendo feita no video-editor.js. Ele vem ANTES
     do video-editor.js (liga html.ve-app; vigia 7.8h). No app, dedo em take NÃO escolhido rola; toque (click) escolhe; segurar abre as opções.
     UM layout só no celular (dono, 22/11: "deixe um só") — ?layout=classico existe só para os testes de função antigos; o teste_video_app.py cobre o app.
155. Camada em tela cheia por cima da página (abertura): toda folha/aviso que precisa aparecer na hora (atualização, O QUE MUDOU) fica com
     z-index MAIOR que ela; teste que precisa das ferramentas abre com #pc — e, como trocar só o #hash não recarrega, o goto leva ?r=<agora>#pc.
     Elemento que vira gaveta escondida por transform continua "visível" para o Playwright; antes de clicar num item dela, abrir a gaveta.
158. IA DE TEXTO EM NÍVEIS (bw-ia): o pedido leva `nivel` (rapido | inteligente) e o servidor tem uma CADEIA por nível (rápido: gpt-oss-20b → llama-3.1-8b-instant;
     inteligente: gpt-oss-120b → llama-3.3-70b-versatile), passa para a reserva sozinho e devolve {modelo, nivel, reserva}; chave inválida (401) não tenta a reserva.
     Modelo Llama não recebe campos de raciocínio. BW Smart (padrão, ui_agente_nivel) decide no aparelho pelo pedido. A tela diz QUEM respondeu. A VARINHA reescreve
     o pedido sem inventar dado (falta algo = pergunta entre colchetes), tira a marcação e sempre tem ↺ voltar. Teste: `pg.evaluate("a=1;f=function(){}")` EXECUTA a
     função devolvida — envolver em `() => { … }` (a "chamada fantasma" com undefined parecia bug da caixa). Script de teste fora de docs/testes/ chdir para o lugar
     errado (usa __file__) e o servidor responde "Error response" (auto: teste_pede.py).
159. ARRASTAR TAKE EM CIMA DE OUTRO (dono, 22/11): aviso flutuante com as DUAS escolhas pela altura — metade de cima da camada = ⬆ PARA CIMA (camada nova criada NA
     HORA, ainda arrastando), resto = ⇄ TROCAR DE LUGAR (ao soltar; quem não couber sobe de camada). Depois de criar a camada, trava de 26 px na troca de faixa pelo
     ponteiro: sem ela a faixa de baixo puxava o take de volta e nascia uma camada a cada movimento (auto: teste_video_arrastar.py).
160. ESTÚDIO DE MOTION COM AS FERRAMENTAS DO EDITOR DE VÍDEO (dono, 22/11): cada item é uma camada — barra em cima de outra = ⬆ PARA CIMA na hora /
     ⇄ TROCAR (ao soltar); Alt + rodinha = altura (ui_motion_alt, --mo-alt no nome E na faixa); rodinha na prévia = zoom SÓ da vista (VZ; quem mede ponteiro
     divide por sc() = SC × zoom, a moldura divide pelo zoom); clique no vazio = opções; galeria EFEITOS arrastada (metade esquerda da barra = entrada,
     direita = saída); COR por item = filtro CSS no motor (corFiltro — motor do site e do app IGUAIS, regra 109); janela do 2º monitor desenhada pelo motor
     DESTA página dentro da janela (mesma origem) — script escrito por document.write na janela não carregou no teste; controle pelo celular = BWControle
     com a API do motion. AVISO de rodapé por cima da linha do tempo engolia o clique na barra: aviso com pointer-events:none. Teste de desfazer: passos
     a menos de 0,35 s se juntam num só (espere antes do próximo passo) (auto: teste_motion_ferramentas.py).
161. BOTÃO FLUTUANTE QUE SE ARRASTA (Tio Cláudio, 22/11): pegar só depois de SEGURAR ~350 ms parado (mexer antes = rolagem normal), touchmove com
     preventDefault só enquanto arrasta, lugar em FRAÇÃO da tela no aparelho (ui_agente_pos) e sempre acima das barras de baixo; o clique logo depois
     de soltar é engolido UMA vez (flag consumida), senão o clique seguinte do mouse também era ignorado. Menu de caixa que fica no pé da tela do
     celular abre PARA CIMA (mede o espaço acima × abaixo, descontando as abas) (auto: teste_agente_arrastar.py).
164. TELA PARADA (dono: "ao rolar as ferramentas a tela anda junto como bloco"): páginas de edição (bw-foco) com overscroll-behavior none no html/body e
     overscroll-behavior-x none em tudo; faixas que rolam com touch-action pan-x. NUNCA overflow-x:hidden no BODY: vira área de rolagem própria e a
     prévia sticky some (no teste ela foi parar a −942 px) — use overflow-x:hidden só no html e overflow-x:clip no body. Ações de botão/tecla
     (aparar, dividir, duplicar, apagar, colar, pôr take) gravam o passo do desfazer NA HORA (antes duas ações em < 0,3 s viravam um passo só);
     ligações diretas (onclick = dividir) viram funções que chamam pelo nome, para valer a versão embrulhada (auto: teste_video_midia.py).
169. MENU de caixa dentro de bloco com z-index baixo fica ATRÁS do que vem por cima (roda do robô, botão do Tio Cláudio): o menu vai para o
     <body>, position:fixed, z-index alto, reposicionado no scroll/resize (bw-pede.js). Fechar no scroll quebrava: o clique do teste rola a
     página antes. Teste: elementFromPoint em vários pontos do menu = o próprio menu (teste_pede.py).
170. LAYOUT DE APP QUE "PISCA" O LAYOUT ANTIGO ao abrir (dono, 22/11): a casca só montava depois que o editor carregava. A decisão "é app?"
     roda num <script> pequeno no <head> (classe html.app-cedo) e o CSS do app esconde a tela antiga (body>* visibility:hidden + ponto girando)
     até a casca montar; quem não é app tira a classe na hora. Teste: no DOMContentLoaded a .wrap já está hidden (teste_video_app/motion_app).
     Telas: sem menu ao segurar, cada cena e cada mídia ganharam um ⋯ discreto (data-mais) que abre as opções.
171. ÁLBUM 3D (album3d.html + assets/album-motor.js + assets/album.js; dono: "modelos definidos, só substitui os arquivos; álbum; efeitos 3D com
     vídeo e imagem; celular e PC; biblioteca vasta"): modelo novo = UM mod({...}) com quadro(t) → peças + câmera (nunca código espalhado);
     fotos/vídeos/música só no IndexedDB bw_album (vigia). Projeção normalizada: dist muda só a perspectiva — aproximar/afastar é cam.zoom
     (A.fit). Sombra e transparência por CAMADA (source-atop + colar com a opacidade): triângulo a triângulo deixa listras nas emendas.
     Revisar TODO modelo numa folha de quadros antes de publicar (achou grade pequena, faixa bagunçada, filme sumindo). Entra também como
     botão-link nos modos do ESTÚDIO 3D (o laço de cliques dos modos só liga quem tem data-m) (auto: teste_album.py).
172. ARRASTAR NÃO DECIDE PELO USUÁRIO (dono, 22/11 10:05): aviso que mostra escolhas NUNCA aplica uma delas ao soltar. Editor de vídeo: take
     cobrindo ≥ 60% do outro (e o ponteiro em cima dele) → ao soltar abre a ESCOLHA (#veEscolha: TROCAR / SUBSTITUIR / PÔR POR CIMA / CANCELAR;
     Esc ou toque fora = cancelar, o take volta); menos que isso = ENCOSTAR no vizinho (sem trocar nem criar camada). Camada nova "na hora" durante
     o arraste acabou. Motion: barra levada a outra camada → escolha #moEscolha (trocar / por cima / por baixo / cancelar). TRANSIÇÃO vai na EMENDA
     da AGULHA (emendaNaAgulha, ◆ acende amarelo, tolerância 14 px); longe da emenda o toque só avisa — nunca aplica em take errado. Teste de
     arrastar usa take com espaço livre (encostar no vizinho agora não move) (auto: teste_video_arrastar.py, teste_motion_ferramentas.py).
177. Biblioteca de modelos = LISTA de combinações (modelo + estilo + cores + fontes + animação), nunca arte pronta: as miniaturas são desenhadas
     pelo MESMO render() com dados de exemplo (troca E por um instante e devolve no finally). Animação em canvas = cada quadro só de t
     (bichinhos e efeitos em assets/convite-anim.js, desenho próprio); o laço da prévia NÃO chama gravar() por quadro (o debounce nunca
     terminava) — gravar fica no agendar(). Fundo pronto vai para um cache por tamanho+estilo+cores (redesenhar a cada quadro travava).
     Modelo de fundo claro não usa o degradê escuro padrão (rodapé ficava "sujo"): tabela CAIXA_ESTILO (nenhum/vidro). Arrastar item na
     prévia só tira o toque da página (touch-action:none) quando há item para arrastar. Vídeo = BWReelsCelular.gerar com desenhar(t)
     (auto: teste_convites.py confere o MP4 no ffprobe e quadros diferentes; vigia 7.8j).
180. Todo <video>/<audio> criado só para LER (duração, miniatura) é SOLTO no fim — pause + removeAttribute("src") + load() — inclusive no erro e no
     prazo esgotado. O editor abria 2 por arquivo e nunca soltava: 36 takes = 74 players abertos, o limite do navegador; dali em diante tudo "não
     abria" e o aviso culpava HEVC (dono, 22/11: 26 takes da mesma câmera). Linha do tempo só mantém o <video> dos clipes perto da agulha (−3 s…+1 s;
     solta além de 8 s). "Não abre" só depois de 2 tentativas (15 s e 25 s, 4K pesado) e o motivo vem do ARQUIVO (hvc1/hev1 no começo/fim = HEVC).
     Arquivo grande fora do iPhone não é copiado para a memória (o File serve); IndexedDB sem espaço = fica só na sessão, sem quebrar. Capa e
     duração guardadas com a mídia (reabrir não abre 37 vídeos 4K de novo). Mesmo conserto em telas.js, album.js e bw-criacoes.js.
     Teste: contar os players vivos (gancho no setter de src) depois de importar 36 takes = 0 (docs/testes/teste_video_takes.py). Input dentro de
     flex precisa de min-width:0 (controle.html estourava 132 px no celular).
181. AVISO QUE OCUPA LUGAR NA PÁGINA empurra/tampa a linha do tempo: aviso de editor é FLUTUANTE (position:fixed, pointer-events:none) e SOME
     SOZINHO em todo aparelho (só o "⏳ andamento" fica até o próximo aviso). PRÉVIA LEVE (preview scaling): o canvas da prévia é desenhado em
     ≤ 1280 px no lado maior enquanto se edita; EXPORTAR e SALVAR QUADRO chamam tamanhoReal(true) antes e (false) depois. Quem precisa do tamanho
     do PROJETO usa tamReal(), nunca cv.width (o teste do telão 1450×2000 pegou isso) (auto: teste_video.py, teste_video_midia.py).
188. SOM DE TAKE DE CÂMERA (dono: "o proxy avisou que não teria áudio"): nunca decodeAudioData no ARQUIVO INTEIRO de vídeo — take de 1–2,5 GB
     estoura a memória ou é pulado. bw-proxy.js lê o ÍNDICE do MP4/MOV (moov → stsd/stsz/stsc/stco|co64 + elst) e só os pedaços de SOM por blob.slice:
     PCM de câmera (Sony XAVC = "twos" 16 bits big-endian; "sowt", "in24/in32" com caixa enda, "fl32", "ipcm" com pcmC, QuickTime v0 com stsz=1 por
     QUADRO) vira número direto; AAC vai pelo AudioDecoder com o ASC do esds; elst manda pular o aquecimento do AAC (~1024 amostras = 21 ms). Leitura
     em blocos que só juntam pedaços a < 64 KB um do outro (ffmpeg intercala som a cada quadro: com 4 MB de folga lia o arquivo todo). O aviso diz o
     MOTIVO (formato, sem índice, sem faixa). Prova: take REAL do dono (CASSIO7460.MP4, 200 MB) → leu 1 MB, amostras iguais às do ffmpeg, proxy com som
     no mesmo volume (−30,6 dB) (auto: docs/testes/teste_proxy_som.py com Google Chrome).
191. EDITOR DE FOTOS NO DEDO (dono, 22/11: "a foto está estática"): o toque mexe em TUDO em qualquer aba — um dedo arrasta o item que está POR CIMA
     (itensDe ao contrário, pulando os escondidos), dois dedos esticam (e giram, nas camadas) o item que o 1º dedo pegou ou dão zoom na foto, segurar
     0,5 s parado abre as OPÇÕES (frente, subir, descer, trás, maior, menor, espelhar, duplicar, esconder, editar, excluir; na foto: corte, antes e
     depois, substituir, desfazer). Ouvir o PALCO inteiro, não só o canvas: o 2º dedo cai fora da foto. O "segurar para ver o antes" saiu (fica no
     botão ANTES). Teste: toque pelo CDP com 1 e 2 dedos (teste_fotos.py, seção iPhone).
192. ROLAGEM DENTRO DE ROLAGEM (dono, 22/11: "entro no editor de vídeo e a tela fica travada, não rola"): lista com overflow:auto + overscroll-behavior:
     contain DENTRO de outra que rola prende o dedo/rodinha — a de dentro não tem para onde ir e a de fora não anda (biblioteca de efeitos/transições na
     folha do celular; corpo da linha do tempo do Motion na tela fixa, que escondia as últimas camadas). Dentro de folha/painel que rola, só UM rola:
     o de dentro fica overflow:visible (ou o de fora vira flex com overflow:hidden e o de dentro flex:1/min-height:0). Teste geral:
     docs/testes/teste_rolagem.py (todas as páginas × 1280 rodinha / 390 dedo: erro ao abrir, conteúdo fora da tela sem rolagem, rolagem aninhada com
     contain, caixa que não rola). Folha que só aparece depois de um toque não entra na varredura → teste da própria ferramenta (teste_video_app).
193. Mudou o FLUXO de um botão (EXPORTAR passou a abrir a janela de exportação): procurar em TODOS os testes quem clica nele (grep do id) e atualizar no
     mesmo commit — teste_cor, teste_mascara e teste_som ficaram esperando o vídeo que não vinha (só o teste_video tinha sido atualizado).
194. LAYOUT DE APP QUE DEPENDE DO "PRONTO" DO EDITOR (dono, print do iPhone 22/11: o editor de vídeo abria no layout ANTIGO e travado; no Android
     abria certo): o ve-app.js esperava window.__veProntoOk por 10 s e depois DESISTIA mostrando o layout do PC — e o "pronto" só chegava depois
     de reabrir TODAS as mídias/pastas/proxies guardadas (lento no iPhone; e um erro no caminho deixava o "pronto" sem vir nunca). Casca de app
     monta assim que o editor EXISTE (máx. 3 s esperando o pronto) e nunca cai no layout antigo no celular; o começo do editor fica em try/catch
     e o "pronto" chega sempre (auto: teste_video_app.py simula um editor que nunca avisa pronto). Print com a tela "errada" → comparar com o
     Android antes de culpar o cache.
195. EDITOR DE FOTOS — camadas (dono, 22/11): dois dedos ESTICAM LIVRE (largura e altura separadas, no eixo do item; `alt` = % da altura natural,
     100 = proporção original; dedos girando = modo girar), arrastar passa da foto até sumir (cx/cy −1…2), 🔒 CADEADO por camada e na foto
     (f.travados: o toque passa direto, controles somem), a camada ESCOLHIDA na lista é a que o dedo mexe (aba CAMADAS), segurar a foto ou a linha
     da lista abre o menu completo (filtro, ajustes, IA, duplicar, substituir, trancar, excluir…). Texto e logo continuam proporcionais (auto: teste_fotos.py).
196. TESTES E SOLUÇÕES (teste.html + assets/testes.js): roda NO APARELHO da pessoa (o Chrome de Linux daqui não vê o iPhone; o WebKit da
     Playwright é bloqueado pela rede daqui): aparelho, gravação de vídeo/som, HEVC, espaço, versão guardada × no ar, cada ferramenta aberta num
     iframe escondido (erros chegam pelo gancho do modos.js → window.parent.__bwDiag; mede vazia, estouro, cortado à direita, fora da tela,
     rolagem presa, app que não montou) + testes com a pessoa (dedo, segurar, bip, voz, topo). Cada problema traz a SOLUÇÃO; ↻ ATUALIZAR apaga só
     os caches de ARQUIVOS. Relatório → ENVIAR (bw_feedback, tipo Problema) ou COPIAR. Bug conhecido novo = SOLUÇÃO nova na tabela SOL (auto: teste_testes.py).
200. MÁSCARA POR SELEÇÃO (c.selm {forma ret|elipse|livre, pts em fração do take, modo frente|so|esconder, borda, inv}): desenhada na prévia; "frente" redesenha a área
     por cima dos textos; borda suave por reduzir/ampliar (vale no iPhone). Teste confere o PIXEL (docs/testes/teste_video_selecao.py). Nome de função
     novo: procurar antes (uma `var visual` local escondia a função visual() e derrubou o editor).
201. RASTREIO (assets/bw-rastreio.js; dono: "fogo seguindo a mão; automático com modelos"): MÃO = MediaPipe Hand Landmarker, CORPO = Pose Landmarker lite (CPU,
     modo VIDEO com carimbo sempre crescente), PONTO ESCOLHIDO = correlação normalizada em cinza com busca em volta e modelo que se atualiza devagar (para frente
     e para trás do quadro escolhido). Quadro perdido = reta entre vizinhos; suavização na hora de desenhar. c.rastro guarda o caminho em FRAÇÃO da imagem do
     take seguido; o item = ponto + c.x/c.y (arrastar ajusta o deslocamento); comRastro() embrulha o clipe com Object.create (desenharMidia, desenharTexto,
     elemento). Teste com vídeo sintético (quadradinho andando) + detector FALSO para a mão e o rastreador DE VERDADE no ponto escolhido
     (docs/testes/teste_video_rastreio.py); o modelo real só no aparelho (aqui não baixa). ELEMENTOS ANIMADOS (tipo "elemento": fogo, faíscas, brilho,
     fumaça, corações, raio, bolhas, estrelas) = desenho próprio, cada quadro só de t; grupos de take com c.mid não aparecem para eles.
202. FOLHA DO APP QUE "ABRE VAZIA" (dono, iPhone, 23/11: "não abre a área de importação de mídia"): seção com seta (data-seta) FECHADA no aparelho (ui_dobras) +
     título escondido dentro da folha = conteúdo some sem ter como abrir. Dentro da folha do app toda seta fica forçada aberta (data-seta-forcar). Seletor de arquivo
     nunca com `hidden`/display:none (iPhone): fora da tela com opacity 0. Casca de app espera o editor no máximo ~0,4 s; o TESTES E SOLUÇÕES espera a casca até 8 s
     antes de dizer "não montou" (o iPhone reabre as mídias guardadas devagar dentro do iframe).
203. iPhone: SELETOR DE ARQUIVOS só abre com o dedo DIRETO num <input type=file> (ou no <label> dele) — click() por código a partir de outro botão "não abre nada"
     (dono, 23/11, app instalado). Botão de importar = <label for> com o input transparente POR CIMA, do tamanho do botão (video.html .ve-imp); o teste confere com
     elementFromPoint que o toque cai no INPUT e abre o seletor com toque de verdade (docs/testes/teste_video_laco.py). Atalho que levava ao seletor por código
     (Importar som) abre a folha com o botão em vez de clicar por ele.
207. UM AVISO SÓ NO ECOSSISTEMA (dono, 23/11, com print do editor de vídeo: "esta notificação enorme que aparece como um tutorial…
     um escrito simples no meio da tela e some em seguida. Padronizar a partir de agora como regra. Cada elemento, aviso, botão novo
     segue o mesmo padrão… o ecossistema deve ser um só, assim o usuário tem familiaridade"): todo AVISO DE AÇÃO (salvou, não deu,
     andamento, onde entrou) passa pelo **BWAviso** do layout.js — `BWAviso(texto)`, `BWAviso.erro(t)`, `BWAviso(t, "", 0)` para ficar
     até trocar (o "⏳" também fica), `BWAviso.fechar()`. Ele desenha UMA caixa (#bwAviso + .bw-av no brightway.css) no MEIO da tela,
     com pointer-events:none, e some sozinho (1,9 s; erro 3,6 s). Ferramenta NUNCA desenha o seu próprio toast num canto: antes de hoje
     havia 8 (ve-aviso no topo; ag-toast/cr-toast/pr-toast/crm-toast/toast/d3-aviso/al-aviso embaixo à esquerda; mo-aviso no topo do app)
     e cada ferramenta parecia outro aplicativo. A função local `aviso()`/`toast()` da ferramenta continua existindo, mas só delega.
     O aviso é FRASE CURTA (até 85 letras): explicação vai na própria tela e no manual — texto comprido sai cortado na tela.
     MENSAGEM DE FORMULÁRIO (a que fica ao lado do campo e não some) é outro elemento: classe **.bw-msg** (brightway.css); campo novo usa
     ela, nunca uma classe nova. Botão de ferramenta: regra 185 (.bw-btn e as variantes). Elemento novo de qualquer tipo = procurar o
     padrão que já existe ANTES de criar classe/componente (auto: vigia 7.8g recusa toast próprio e aviso comprido;
     docs/testes/teste_aviso.py mede que fica no centro, não bloqueia o toque e some).
208. SEGURANÇA DAS PÁGINAS (docs/automacoes/seguranca-paginas.py, vigia 7.10): toda página tem a CSP em <meta> logo depois do charset (connect-src
     só com os serviços da lista ORIGENS_DADOS; script-src só self + jsDelivr + SheetJS; object-src none; base-uri self). Endereço NOVO que o site
     passe a buscar (API, CDN, modelo de IA) → entra em ORIGENS_DADOS e roda o script — senão a ferramenta para de buscar CALADA (só aparece
     "Refused to connect" no console). Biblioteca do CDN: versão EXATA (nunca @2/@latest — o vigia recusa) + integrity sha384 do arquivo do npm
     + crossorigin="anonymous"; conferir no navegador que o CDN entrega os MESMOS bytes (o jsDelivr GERA arquivos .min.js que não existem no
     pacote — o chart.umd.min.js do Chart.js 4.4.1 era gerado na hora e o selo nunca bateria: usar o arquivo que existe no pacote). Molde de
     página gerada (gerar-ambientes.py) recebe a CSP e o selo também. Teste local troca bibliotecas por simuladas: todo teste importa
     docs/testes/_sem_sri.py (tira o selo SÓ no servidor 127.0.0.1). Bibliotecas com falha conhecida (vigia): pdf.js < 4.2.67 (CVE-2024-4367: PDF
     malicioso roda código — e getDocument com isEvalSupported:false), node-forge < 1.3.2, xlsx 0.18 (o npm parou no 0.18.5; a versão boa vem
     de cdn.sheetjs.com). O gerar-ambientes.py tinha as versões ?v= VELHAS (36/75/1): conferir V_* com o index.html antes de gerar.
209. PACOTE COMPRADO PELA PESSOA (dono, 23/11: "o pacote é meu, consegue pelo menos utilizar?"): entra pela aba ★ MINHA PASTA do editor de vídeo —
     showDirectoryPicker em modo "read", o atalho fica no IndexedDB do aparelho (cfg minhaPasta) e o navegador pede de novo a autorização a cada
     abertura (botão 🔓 ABRIR). Só lê, nunca copia para a plataforma nem envia (regra 178 continua: nada de terceiros na biblioteca de todos).
     Leve: lista só a pasta aberta (240 por vez), miniatura só da imagem que aparece (IntersectionObserver, ≤ 300 guardadas), vídeo sem prévia,
     arquivo de outro programa (.mogrt/.prproj/.aep/.cube) só contado. Fonte da pasta vira FontFace e fica guardada no aparelho (cfg fontes).
     Biblioteca da casa = só criação própria ou CC0; Pixabay NÃO (proíbe distribuir "standalone"). Teste com pasta de verdade do navegador (OPFS
     navigator.storage.getDirectory) no lugar do seletor (docs/testes/teste_video_pasta.py). Som sintetizado novo: medir o PICO de cada um (nenhum
     mudo, nenhum ≥ 1,0) antes de publicar.
210. PARADO = QUALIDADE TOTAL (dono: "vi na Adobe"): ~0,5 s depois de parar, a prévia vai para o tamanho real (celular: até Full HD) e o take da agulha é
     lido do ORIGINAL por um player à parte (NIT.els, solto ao sair — regra 180); play, arraste da agulha, barra de ajuste ou toque na prévia voltam na hora
     para prévia leve + proxy. Teste com proxy FALSO de outra cor (docs/testes/teste_video_nitido.py). Variável usada dentro do desenhar() é declarada no
     TOPO do arquivo (var lá embaixo ainda é undefined no 1º desenho).
211. COR AVANÇADA (assets/bw-cor-nos.js): c.nos = {nos, lig}; a imagem segue as ligações de "in" até "out" (uma entrada e uma saída por nó; nó fora do
     fluxo ou fluxo aberto NÃO entra). Um passe de WebGL por nó, textura de 16 bits quando a placa deixa (senão 8); sem WebGL a cor avançada não é
     aplicada e a tela avisa. Ordem no take: chroma → NÓS → cor simples → efeitos. LOG = fórmula publicada de cada fabricante + mapa de tons; a COR da gama
     é aproximada e a tela diz isso (cor exata = LUT oficial da marca). LUT .cube: só 3D, faixa N·N × N, fica no IndexedDB bw_luts do aparelho (regra 178:
     LUT comprada/da marca nunca vai para a biblioteca de todos). CRIAR LUT = passar a tabela neutra pelos mesmos nós (sem a nitidez) e ler de volta —
     readPixels vem de baixo para cima. Conta-gotas do branco lê a imagem ANTES do nó de balanço (op.ate). Teste confere a CONTA no pixel por nó
     (docs/testes/teste_cor_nos.py). Tecla Esc de tela cheia não rouba o Esc do menu aberto (.bwf-menu).
214. PAINEL QUE DIZ "PELA PLACA" PRECISA DIZER QUAL PLACA: com a Intel integrada trabalhando o painel ficava verde ("pela placa") e o dono
     achava que estava tudo certo. Cada linha diz o NOME de quem faz (ex.: "pela Intel UHD (integrada)") e, se o PC tem dedicada parada, nada
     fica verde. Ajuste que depende do sistema operacional: o app BW faz com 1 toque (registro do usuário, sem administrador, confirm antes) e o
     site manda direto para a tela certa (ms-settings:); depois de mudar a placa, o navegador precisa ser REABERTO (auto: teste_video_placa.py).
215. "CLICANDO MAIS FORTE A TELA VAI PARA O LADO" no iPhone (dono, 24/11) = gesto de VOLTAR/AVANÇAR do Safari, que nasce na BORDA da tela e leva a
     página inteira junto (o overscroll-behavior e o corpo fixo NÃO pegam esse gesto). BWFerr.travarBorda({so:"ve-app"|"mo-app"}) cancela o touchstart que
     começa a até 24 px da borda (capture, passive:false) e devolve o toque curto como clique COM a posição do dedo (MouseEvent com clientX/Y — quem confere
     "não andou" lia 0,0 do .click() vazio e o "tocar no vazio larga o take" quebrou no teste); campo de digitar e input de arquivo ficam de fora (regra 203);
     arrastar a partir da borda não vira clique; -webkit-touch-callout none (toque firme não abre lupa/menu de copiar). A barra de baixo do iPhone (tela de
     início) é do SISTEMA: página nenhuma trava — só o Acesso Guiado (Ajustes → Acessibilidade). Teste: docs/testes/teste_borda.py (toque CDP na borda).
216. TOQUE DUPLO = BOTÃO DIREITO no celular (dono, 24/11): BWFerr.toqueDuplo({so, pular}) — dois toques curtos (≤ 12 px, ≤ 350 ms) no mesmo lugar (≤ 30 px)
     em até 320 ms disparam contextmenu no ponto do 2º toque (30 ms depois do clique dele), o MESMO evento sintético do ⋯ MAIS: o menu ignora o clique
     dos primeiros 450 ms, então o dedo não escolhe item. O 1º toque continua sendo clique (escolhe o take). Fora: campos, menus, faixa de ferramentas
     e quem estiver segurando/arrastando. Ligado no layout de app do editor de vídeo e do Motion (teste_toque_duplo.py).
218. APP BW COMO PROGRAMA (Electron, decisão do dono 24/11: "o app aparece como Edge, como se fosse extensão do navegador"): o núcleo do app saiu do
     Playwright — motor/app.mjs criarNucleo({pastaCopia, rede, canal, fechar, paginas, relancar}) tem as ações da ponte, downloads, avisos e
     atualização, e as DUAS janelas usam o mesmo (Playwright: abrirApp; Electron: electron/main.mjs). Ponte no Electron = preload isolado
     (contextIsolation + sandbox) com bwNode → ipcMain.handle, conferindo ev.senderFrame (só o quadro principal, mesmo filtro DO_SITE/LIVRES);
     naPagina roda no mundo da página por webFrame.executeJavaScript e BW_APP sai por contextBridge ANTES dos scripts (modos.js lê no <head>).
     Download: o Electron exige o caminho NA HORA → vai para o temp e o saveAs() do adaptador copia quando o núcleo decidir. Sem internet:
     O.ligarElectron (protocol.handle https; sw.js = 404; corpo já descompactado → tirar content-encoding). Script do motor chamado com
     process.execPath dentro do BW.exe precisa de ELECTRON_RUN_AS_NODE=1 (motor/node-exe.mjs envNode) — senão abre OUTRA janela do programa.
     User agent sem "Electron" (o Google recusa login em navegador embutido). Programa = motor/preparar-bw.mjs (node_modules/electron/dist →
     programa/, electron.exe → BW.exe, rcedit com ícone e nome BW, resources/app/package.json apontando para electron/main.mjs, atalho
     "BW (novo)"); electron e rcedit são optionalDependencies (se o download falhar, o BW antigo continua). Perfil do programa é OUTRO
     (~/.bw-reels/app-electron): login de novo e o que é só do aparelho (IndexedDB) começa vazio. Teste: motor/teste-electron.mjs
     (Xvfb + Playwright _electron; BW_EXE=programa/bw testa o programa montado) + teste-app.mjs para a janela antiga.
219. APP ANDROID (Capacitor, docs/app-android; decisão do dono 24/11 — iPhone fica como PWA): o app só ABRE o site no ar (server.url), nada do site é
     copiado para dentro dele; o .apk é montado pelo GitHub Actions (.github/workflows/android.yml → downloads/BW-Android.apk + android-versao.json),
     porque aqui a rede recusa o SDK do Android e o Gradle. Dentro do app (user agent "BW-Android") o modos.js carrega assets/bw-android.js:
     some .so-web e o login Google (o Google recusa login em WebView — no app é e-mail e senha) e <a download> com blob:/data: vira arquivo gravado
     em pedaços no cache + COMPARTILHAR do Android (o WebView não baixa blob sozinho). Sem os segredos BW_KEYSTORE_B64/BW_KEYSTORE_SENHA o .apk sai
     com a chave de teste de cada máquina: para atualizar é preciso desinstalar antes (auto: docs/testes/teste_android.py, Capacitor simulado).
     SEM INTERNET (24/11): o build roda docs/app-android/montar-offline.py (site + 18 bibliotecas de CDN em assets/offline, mapa cdn.json) e a
     BwClient.java entrega essa cópia SÓ quando o celular está sem rede (mesmo endereço → mesmos dados do aparelho; página recebe o código do
     Capacitor por reflexão do jsInjector; sw.js = 404). O app é refeito a cada mudança do site (*.html, assets/**, icons/**).
220. EDITOR DE FOTOS SEM MEMÓRIA SOZINHA (dono, 24/11): o visual (borda, overlay, filtro, textos…) NÃO é gravado no aparelho a cada mudança — só
     ui_fotos_ultimo = {saida} (escolhas de SALVAR). Guardar visual = PRESET que a pessoa salva (★ MEUS PRESETS no alto de TODA aba; KIT.padroes,
     com o visual geral G + o da foto: aj, filtro, fundo, adesivos, ordem, ocultos, máscara, pastas, efeitos). ⟲ REMOVER ATRIBUTOS (botão direito /
     segurar a foto) zera G e a foto atual, mantém as escolhas de salvar e entra no desfazer. Medida LIVRE (formato e tamanho) em px/cm/mm/pol com DPI:
     uma conta só (emPx/livreDe) para a prévia e o arquivo (auto: teste_fotos_camadas.py).
223. INTEGRAR NO EDITOR DE VÍDEO (dono, 24/11: "integrar tudo… leve, render rápido"): o que vem de outra ferramenta entra como DESENHO EM CANVAS no mesmo
     passo do quadro (tipo "elemento" + prefixo em `el`; transição = chave em TRANS) — nunca HTML/foreignObject por quadro. Motions do Reels refeitos em
     assets/ve-motions.js (um item em M = um motion; vigia: sem rede/conta). Número digitado: "1.500" (grupos de 3 após o ponto) é milhar mesmo sem vírgula —
     "1.500" virava "2" (a regra 174 só valia com vírgula). Teste mede o tempo por quadro e confere que todo motion desenha (teste_video_motions.py).
224. PRÉVIAS VIVAS (editor de vídeo, dono 24/11: "telas verdes rodando o efeito… em todas… mais realista e moderno"): cada cartão (biblioteca e
     ajustes) é um canvas desenhado pelo MESMO código do vídeo — vvMini troca cv/cx (e os buffers EF/EF2/TLB, senão o quadro principal realoca
     a cada frame) por um instante. Um laço só, só o que está na tela (IntersectionObserver), 24 q/s, 8 tocando, 0 exportando/aba escondida, parado
     com "reduzir movimento". Fotos de AMOSTRA da IA da plataforma (pessoas inventadas) em trends/amostras/<nome>-v1.webp (só leitura, crossOrigin);
     sem internet, desenhos de reserva. Prévia "estática" (texto parado) precisa mexer algo honesto (fundo andando), senão o teste "anima?" falha.
     Spec = data-vivo="tipo:chave"; tipo novo = um ramo em vvPintar (auto: teste_video_vivo.py).
226. ARRASTAR NÃO SELECIONA TEXTO (dono 24/11, regra para todas as ferramentas): layout.js põe html.bw-arrastando quando o arrasto começa num item
     arrastável (data-arr/mid/clip, botão, canvas, img…) e passa de 3 px — user-select none na página toda + selectstart barrado + seleção limpa;
     campo de digitar e texto comum continuam selecionáveis (auto: teste_arrasto_selecao.py).
227. APP ANDROID — VOLTAR E ROLAGEM (dono, 24/11: "rolagem e navegação muito bugadas"): o Capacitor SEM o plugin App não trata o botão/gesto
     voltar — ele FECHAVA o app. MainActivity tem OnBackPressedCallback: 1) BWAndroid.voltar() (bw-android.js) manda Esc para a página e diz se algo
     aberto por cima (camada fixa ≥ 12% da tela, dialog, classe do <html>) mudou; 2) senão webView.goBack(); 3) na 1ª página, moveTaskToBack (não mata o
     app). WebView com setOverScrollMode(NEVER) (sem o "esticar" das pontas no Android 12+) e setTextZoom(100) (a letra grande do sistema estourava a
     largura). Mudança nativa só chega com o .apk novo (o workflow monta sozinho); a do bw-android.js chega pelo site (subir ?v= no modos.js).
     Teste: docs/testes/teste_android.py (menu e folha do editor fecham no voltar; sem nada aberto passa a vez).
228. PAINEL QUE NÃO ROLA NÃO PODE PRENDER O DEDO (dono, 24/11: "no álbum 3D difícil rolar para cima, só pelas laterais" + "difícil subir e descer pelo
     meio da tela no editor de vídeo"): no celular (telaFixa → .bwf-cel) os painéis viram parte da página, mas ficavam com overflow:auto + overscroll
     contain — mesmo SEM nada para rolar por dentro, o Chrome entregava o gesto ao painel e a página não andava (só pelas beiradas). Regra comum no
     bw-ferramentas.js: .bwf-cel .bwf-painel{overflow:visible; max-height:none; overscroll-behavior:auto} (Álbum, Telas, Motion, 3D, Criador). Rolagem
     vertical feita pelo JS (faixaFirme com o.vertical) precisa de EMBALO ao soltar, senão "trava"; a coluna dos nomes das camadas (#veRot) também rola.
     Teste com toque CDP para BAIXO e para CIMA (só para baixo passava): docs/testes/teste_rolagem_paineis.py e teste_video_rolagem.py.
229. MESMO ENDEREÇO, SITES DIFERENTES (25/11/2026, guia "100 pontos de segurança"): GitHub Pages não deixa mandar CABEÇALHOS (X-Frame-Options, HSTS,
     frame-ancestors) e o navegador IGNORA o frame-ancestors no <meta>. Contra clickjacking vale o bloco #bwAntiMoldura (seguranca-paginas.py, no <head>
     de TODA página e no molde dos ambientes — chaves dobradas porque o molde usa .format): a página nasce escondida e só aparece sozinha na aba ou num
     quadro do PRÓPRIO endereço (TESTES E SOLUÇÕES e prévias continuam); num site de fora ou quadro com sandbox fica em branco. Junto: <meta name=
     "referrer" content="strict-origin-when-cross-origin"> (link para fora não leva ?g=TOKEN/?t=). security.txt em .well-known (o Jekyll ignora pasta
     com ponto → _config.yml com include) com Expires de até 1 ano — o vigia avisa 30 dias antes de vencer. Brightway e BW Produções (/bw-producoes/)
     são a MESMA ORIGEM: dividem o armazenamento do navegador onde fica a sessão do login; script de fora numa delas roda com o mesmo acesso —
     por isso o Google Analytics da BW Produções SAIU (25/11, decisão do dono) e nenhuma das duas recebe script de terceiros (analytics, pixel, chat) (auto: vigia 7.10e,
     docs/testes/teste_moldura.py; BW Produções: scripts/seguranca_paginas.py).
232. CHAVE DE IA DA PRÓPRIA PESSOA (decisão do dono, 25/11: "pode usar o modelo com limites sem conectar ou usar com conexão"; chave "só no aparelho"):
     IA com limite (imagens bw-ia-imagem, decupagem bw-ia-video) funciona sem configurar nada; conectar é OPCIONAL (assets/minhas-ias.js, painel
     `<div data-mia="cf|gemini">` em Configurações e nos tutoriais). A chave fica SÓ em localStorage ui_minhas_ias com o `dono` (outra conta no mesmo
     aparelho não usa), nunca na conta/Storage/código; vai no CABEÇALHO do pedido e a função usa, não grava, não registra e pula o limite. Conectada,
     a pessoa escolhe USAR MINHA CONTA / USAR A DA PLATAFORMA (`usar`). A tela nunca mostra a chave de volta (só os 4 últimos). Tio Cláudio/textos ficam
     de fora (decisão do dono). Publicar função pelo painel: clicar no "Deploy updates" do diálogo achado por find (por coordenada errou e nada subiu)
     e conferir o SHA-256 depois de recarregar (auto: vigia 7.8m, docs/testes/teste_tutoriais.py).
233. TUTORIAIS (tutoriais.html + assets/tutoriais.js; dono: "aba só com tutoriais, passo a passo, vídeos de demonstração, simples e organizado"):
     funcionalidade nova ou que muda passos = atualizar o item no catálogo TUT no mesmo commit (passos com o texto EXATO do botão). Demonstração
     animada é desenho genérico (site de terceiros sem logo/cópia da interface); passos de serviço de fora conferidos na documentação oficial do dia.
     A demonstração é num CELULAR desenhado (dono 25/11: "como se fosse o usuário no seu celular") — o passo descreve o CAMINHO no celular
     (aba MAIS / ⋯ → folha → arrastar → opção) com o texto exato; campo tocado ganha borda (foco), não a cor de botão tocado (auto: teste_tutoriais.py).
234. TUTORIAL = TELAS DE VERDADE (dono, 25/11: "fiel às páginas, tudo como o real"): passo NA Brightway não é desenhado — é foto da página
     tirada por docs/tutoriais/capturar.py seguindo o caminho real (roteiro por passo, mesmo índice de assets/tutoriais.js); só site de
     terceiro é desenhado, com o selo TELA ILUSTRATIVA. Página que muda de botão/caminho = rodar o capturar de novo no mesmo commit e
     REVISAR a folha de contato (achou 3 bugs: botão invisível no PRETO E BRANCO, "tocar de novo para entrar" que não existe, COLAR sem
     permissão). A narração abre com "Olá, sou {quem}, e vou te ensinar a…" e só fala depois de um toque; o passo espera a fala acabar
     (auto: vigia 7.8n, teste_tutoriais.py).
238. PDF com pdfMake: fontes próprias só em TTF (WOFF trava) e o addVirtualFileSystem SUBSTITUI o vfs (juntar com window.vfs); a CAPA inteira vai no
     background(página 1) com largura fixa em cada pilha (texto posicionado no conteúdo escapava para a página 2); título de seção + 1º bloco num stack
     unbreakable, e rótulo de grupo (ex.: "TV e publicidade") junto com o 1º item — senão fica órfão no pé da página. Teste que procura o nome no PDF
     olha content + background(1) (o nome da capa não está no content). Ditado: reconhecimento do navegador → texto → bw-ia corrige SEM acrescentar
     nada, com ↺ COMO ESTAVA; sem reconhecimento (iPhone instalado) grava e transcreve na bw-ia (?lang=pt) (auto: teste_presskit.py, vigia 7.8o).
240. MODO DIRETOR (assets/reels-diretor.js; ideia do dono depois de analisar o "vibe directing" do OpenArt Director — só a ideia, nada da interface deles):
     módulo novo de uma ferramenta que já existe fala com ela por uma API exposta (window.BWQuadroDir: estado, trocar, historia, ia, tirarImagem,
     criarImagens, abrirMontar) — nunca reimplementa o quadro nem chama a IA por conta própria (vigia: sem fetch/https/BWSync no arquivo). Aprovar por
     etapa: roteiro editável ANTES de virar blocos; trocar o quadro atual pede confirm(). PEDIR MUDANÇA = a IA devolve só as cenas que mudam ({n,…});
     só elas ganham `mudou` e perdem a imagem "-ia" (CRIAR IMAGENS já pula quem tem imagem, então refaz só essas); editar o bloco à mão ou criar a
     imagem nova tira o selo. Sem conta ou IA fora: roteiro base pelas batidas do tipo de vídeo + o motivo na tela (regra 86). Teste da grade: conta o
     tamanho pelo código (3 × 360 + 4 × 6 = 1104), não de cabeça (auto: docs/testes/teste_diretor.py).
243. NARRAÇÃO GRAVADA (dono, 26/11: "troque todas as narrações pela minha voz"): os tutoriais tocam o MP3 da voz clonada do dono (ElevenLabs) quando o
     manifesto assets/tutoriais/narracao.js tem o passo com a MESMA conta (h8) do texto falado; senão, a voz do aparelho. Mudou passo de tutorial = gerar de novo
     o áudio daquele passo (node docs/tutoriais/narracao.mjs --falta) no mesmo commit. Texto para voz: sem palavras em MAIÚSCULAS (a voz soletra), "BW" = "bê dáblio".
     MODO DIRETOR no tutorial: respostas REAIS da IA gravadas no navegador do dono e repetidas na captura pela ordem (roteiro → textos → imagens → mudança); o aviso de
     CRIAR IMAGENS vai para #qdAviso (não #qdDirAviso) e o painel do diretor FECHA sozinho depois — reabrir com BWDiretor.abrir() (auto: teste_tutoriais.py).
244. FOTO HEIC DO IPHONE fora do Safari (Chrome, Edge, app Android/WebView): assets/bw-heic.js (BWHeic) converte para JPEG NO APARELHO — só quando o
     navegador não abre sozinho (testa com <img>), com a biblioteca heic-to 1.6.7 (libheif 1.23.7, LGPL, sem alteração) baixada SÓ na 1ª foto HEIC, versão
     fixa + selo de integridade; o arquivo fica guardado já convertido (reabrir não converte de novo). Ferramenta nova que recebe foto = carregar bw-heic.js
     e chamar BWHeic.converterSePreciso (vídeo, fotos, Telas e Álbum já chamam). Teste com HEIC DE VERDADE feito por pillow-heif (bytes aleatórios
     com nome .heic só provam o "não abre") (auto: teste_heic_android.py).
246. TAKE DO IPHONE QUE NÃO ABRE (HEVC, HDR/Dolby Vision, espacial, câmera lenta, ProRes): assets/bw-video-iphone.js (BWVideoIphone) lê o índice do MOV
     (stsd/stts/ctts/stss/stsz/stsc/stco, giro pela matriz do tkhd, HDR pelo colr — no MOV o tipo é "nclc", não só "nclx") e converte para MP4 H.264:
     NO APARELHO (VideoDecoder com o hvcC → canvas girado → VideoEncoder; som pelo BWProxy._lerSom/_somAac) quando o aparelho decodifica, senão no APP BW
     (ações videoConv* em DO_SITE → motor/converter-video.mjs: FFmpeg com NVENC testado de verdade antes de usar, senão libx264; HLG/PQ → BT.709 por
     zscale+tonemap; o FFmpeg já gira o vertical; temporário em tmp/bw-conversao apagado no fim; id só hex). O arquivo convertido fica guardado NO LUGAR
     (reabrir não converte). Ferramenta nova que importa vídeo = carregar bw-proxy.js + bw-video-iphone.js e chamar converterSePreciso. Teste do giro =
     comparar com o quadro do FFmpeg (o quadradinho verde no mesmo canto), nos DOIS sentidos (±90). Chrome de teste abre HEVC no <video> mas não no
     WebCodecs: para testar o caminho "não abre", init script que faz o <video> falhar com blob video/quicktime (auto: teste_video_iphone.py, motor/teste-converter.mjs).
247. PLAY DO EDITOR = o take que está tocando é o RELÓGIO (MEST): o tempo segue o vídeo, suavemente, e o vídeo só é puxado (seek) se se afastar
     mais de 1,5 s — puxar o vídeo para o relógio a cada pequena diferença era o engasgo. O próximo take é PREPARADO 2 s antes da emenda (fica no
     ponto do corte; no iPhone, play mudo + pausa para carregar o quadro) e, quando entra, só dá play (sem pular de novo). Arquivo que acaba um
     tiquinho antes do take segura o último quadro (antes reiniciava o take). No celular o play desenha a ~30 q/s numa prévia de até 960 px, as
     prévias vivas da biblioteca, as miniaturas e o proxy automático PARAM enquanto toca. IMPORTAR: o take entra pela duração/tamanho (metadados) e a
     miniatura vem depois numa fila (__veCapas); no iPhone o arquivo vai direto para o IndexedDB (sem ler 300 MB para a memória) e a meta fica em
     cfg "meta:<id>". O "Preparando…" do iPhone é o seletor de fotos convertendo (Formato: Automático) — a página não controla: dica "Opções →
     Formato: Atual" (#veDicaIos). Medir com CPU 4× mais lenta e contar os seek feitos DURANTE o play (docs/testes/teste_video_play.py).
248. Variável LOCAL com o nome de uma função (`var rot = …` dentro do PDF, função `rot()` criada no mesmo dia) quebra a prévia inteira só
     quando aquele caminho roda (trabalho com link VER) — nome de função nova: procurar antes (regra 200). Módulo que mexe no item ABERTO
     (assets/presskit-mais.js) grava em BWPressKit.atual() e chama guardarAgora — gravar numa cópia de acharKit() some no próximo salvar.
     LINK PÚBLICO de algo do usuário (kit.html?k=TOKEN): tabela com RLS por auth.uid() + leitura por função security definer de UMA linha
     (nunca select público), arquivos num balde público SÓ dentro da pasta do token (regra de gravação pela tabela), versão nova numa
     subpasta nova e a antiga apagada depois de gravar; caixinha de autorização antes da 1ª publicação; página pública sem supabase-js,
     textos por textContent e links só http(s)/mailto (auto: docs/testes/teste_presskit_mais.py). Tradução por IA: só os campos de
     texto, chaves JSON iguais, conferência dos DÍGITOS (número mudou = fica o original) e numa CÓPIA (o original não muda).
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
263. BW CENTRAL (decisão do dono, 29/11: "como a Creative Cloud"): o BW APP é o COMBO com tudo e cada ferramenta é um app separado. Catálogo
     ÚNICO em assets/bw-apps.js (app novo = UMA linha em APPS: id, nome, o que faz, cor, páginas, ícone; ícones e manifestos por
     docs/automacoes/icones-apps.py). Instalar/desinstalar só mostra/esconde (menu, galerias, página com "＋ INSTALAR" na hora) — nada é baixado e
     NENHUM dado é apagado; a lista vai NA CONTA (apps_inst em CHAVES); sem lista salva = combo completo (ninguém perde ferramenta). Ícone próprio:
     no PC, atalho .lnk na Área de Trabalho e no menu Iniciar (pasta BW) pela ponte appAtalho (o site manda só o id; nome, ícone e página vêm da
     lista LOCAL app/apps/lista.json; valores ao PowerShell por variável de ambiente) abrindo BW.exe --bw-app=ID numa janela com o ícone do app;
     no navegador/celular, bwapp.html?a=ID com manifesto próprio (id e start_url próprios) — aberto pelo ícone vai direto ao app. Ponte do PC
     devolve {ok, valor}: o resultado da ação está em valor (a Central lia r.erro e perdia a mensagem). Janela com fundo próprio (folha da Central,
     portão) fixa a cor dos botões: no modo PRETO E BRANCO o .bw-btn.pri sumia sobre o fundo escuro (auto: vigia 7.8v, docs/testes/teste_central.py).
264. ÍCONES DOS APPS E TROCAR DE LUGAR (dono, 29/11: "troque o designer atual pelos ícones criados agora" + "que eles possam trocar de lugar igual
     o Tio Cláudio"): os cartões de galeria que abrem um app (1ª página de cada app em BWApps) recebem o ícone do app pelo próprio bw-apps.js
     (trocarIcones, sem mexer no HTML); no app do PC, app/apps/ID.png (192 px). Segurar ~0,35 s e arrastar troca o cartão de lugar
     (assets/bw-arrumar.js, cópia igual em app/bw-arrumar.js): ordem no APARELHO (ui_apps_ordem, chave página:nº da galeria); o cartão pego
     leva animation:none (o .fer do PC tem animação com fill "both", que apagava o transform do arraste); clique depois de soltar é engolido uma vez
     (auto: docs/testes/teste_arrumar.py, motor/teste-app.mjs).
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
268. BOTÃO DAS FERRAMENTAS = VIDRO EM RELEVO, SEM FUNDO COLORIDO (dono, 29/11: "ao clicar ou passar o mouse ele ILUMINA… o botão de SALVAR fica VERDE ao salvar…
     estilo meio de vidro em relevo, elegante, sem o fundo de cor"): brightway.css (bloco 29/11, classes .bw-btn,.ve-bt,.mo-bt,.tl-bt,.d3-bt,.al-bt,.rl-bt,.pg-bt,
     .fc-bt,.pi-bt,.pr-bt,.ps-bt,.ed-b — botão novo de ferramenta usa uma delas): vidro claro com luz em cima e sombra embaixo; principal = letra âmbar,
     ligado = borda/letra âmbar com brilho, perigo = letra vermelha — nunca fundo colorido. Hover = luz âmbar em volta; toque/clique = luz mais forte
     (.bw-luz, posta pelo layout.js no pointerdown — no dedo o :active some rápido). SALVAR: botão com SALVAR/GUARDAR/LANÇAR/APLICAR/CONFIRMAR/PRONTO
     (ou data-bw-salvar) tocado + aviso de SUCESSO em até 6 s = .bw-salvo (verde 1,8 s); erro não fica verde; BWSalvo(botão) direto também vale.
     O verde tem especificidade maior que a luz do toque (senão ficava âmbar) (auto: docs/testes/teste_botoes.py).
269. UMA LEITURA DE NÚMERO (dono, 29/11: "números dos lançamentos errados"): toda tela de dinheiro lê valor por window.__bwNum (modos.js, no <head> de
     todas): "1.500,00" e "1.500" = 1500, "129.9" = 129,9. As páginas antigas faziam parseFloat(x.replace(",", ".")) e liam "1.500,00" como 1,5 — o mesmo
     lançamento dava um número em cada tela. Código novo NUNCA usa parseFloat direto em valor digitado/gravado. INVESTIMENTOS: "O valor é" Total ou Por unidade
     (× quantidade, com a conta na tela); ✎ altera no lugar; resgate com quantidade tira o CUSTO MÉDIO (lucro vira realizado) e aplicação depois do último
     "Saldo atual" entra no valor de hoje. FIXO novo gera os 6 PRÓXIMOS (o mês que já passou não conta) (auto: docs/testes/teste_numeros.py).
270. APPS BW GESTÃO NEGÓCIO e BW GESTÃO CASA (dono, 29/11): independentes (?app=negocio|casa), com o assistente e os modos; Lançamentos e Painel
     abrem travados no ambiente do app (sem a aba do outro); links das páginas do app levam o ?app= (BWSolo.comApp) (auto: docs/testes/teste_apps_gestao.py).
271. INDICADORES DA EMPRESA (indicadores.html + assets/indicadores.js; dono, 29/11: "ponto de equilíbrio, lucro, custo fixo e variável… cruzar serviços,
     margens e importância… deixar claro no que apostar ou melhorar… marketing e cursos como investimento"): só LÊ o que já existe (nenhuma chave nova);
     as contas ficam em calcular(dados, período, hoje), PURA e testada contra conta feita à mão. Evento = serviço vendido (faturamento = contratado, ou o
     recebido se não houver); custo variável = gastos do evento + cachê ainda não pago; custo fixo = neg_fixos (anual ÷ 12) × meses + saídas manuais do fluxo;
     espelhos (receita_/gasto_/cache_/ev_) nunca contam duas vezes; marketing e conhecimento saem das saídas pela palavra da descrição (RE_MKT/RE_SABER).
     Importância = curva ABC; a MESMA régua (A) decide o veredito e a divisória da matriz (o gráfico e a tabela não podem discordar — achado na folha).
     Sem eventos = EXEMPLO só na tela. Texto de recomendação diz o número e a ação ("subir uns 21% ≈ R$ 6.675") (auto: docs/testes/teste_indicadores.py).
272. INÍCIO DE CADA APP (app-inicio.html?app=ID + assets/app-inicio.js; dono, 29/11: "a página principal será reformulada para cada app… moderno e
     comercial, mantendo a pegada de assistente e scroll"): UM desenho para todos os apps, conteúdo por app numa entrada de C (h frase, f o que é,
     d cartões, p 3 passos, a atalhos, q 3 pedidos ao assistente) — app novo = linha no bw-apps.js + entrada em C (o teste percorre TODOS os ids do
     catálogo). Abre como app sozinho (layout SOLO_PAG "app-inicio": "*", assistente sempre à vista), com a caixa do assistente (bw-pede.js) e os pedidos
     prontos, cartões numa faixa que rola para o lado, apps do mesmo pacote e, nos de gestão, os números do mês (ambiente.js). O nome do app na barra
     (bw-solo HOME) e o ícone próprio (bwapp.html) levam a ela; ▶ ABRIR da Central também. Modo PRETO E BRANCO continua o padrão e os modos continuam
     valendo (cores da página = cor do app em --ai-cor) (auto: docs/testes/teste_app_inicio.py).
275. TODA TELA QUE SOMA abre SOZINHA com os mesmos números: Minha empresa, Painel PJ e a agenda só viam recebido/gastos/cachês de evento DEPOIS de
     alguém abrir os LANÇAMENTOS (que gravam as cópias receita_/gasto_/cache_ no fluxo). Agora as três montam as cópias na hora pela ORIGEM com
     window.__bwFluxoPJ (modos.js, mesma regra de ids do espelharEventos) e ignoram cópia sem origem. Teste = abrir CADA tela com localStorage limpo
     + os dados semeados, nunca uma depois da outra (docs/testes/teste_conferencia_pj.py: conta feita à mão de TODOS os tipos de lançamento PJ).
     Sobras de parseFloat em valor gravado (o recebido "6.000" virava R$ 6,00 na lista; cachê "500" somado como texto no PDF/equipe; valor digitado na
     agenda) → __bwNum/num (regra 269). INDICADORES: custo fixo do período = linhas fixo_ que de fato venceram no período (antes "fixo × meses" contava
     6 aluguéis para um fixo criado no mês); o cartão do lucro diz o resultado NO CAIXA e de onde vem a diferença (a receber, cachês a pagar).
     INVESTIMENTOS (dono: "4 cotas e aparece um valor menor"): com quantidade, o padrão é POR UNIDADE (Milhas e Moedas continuam Total); lançamento grava
     modo + vu; coluna Preço médio; lançamento antigo sem modo e com quantidade > 1 → aviso com DOIS botões (por unidade / é o total) — nada muda sem o toque.
276. OLHO DE PRIVACIDADE (dono, 30/11: "como os apps de banco, para omitir quando não quiser mostrar"): botão 👁 no topo (layout.js bwOlho), escolha do
     APARELHO (ui_ocultar). Ligado = html.bw-oculto e os textos "R$ 1.234" viram "R$ •••••" (span .bw-din com -webkit-text-fill-color transparente + ::after);
     texto dentro de SVG ganha desfoque (.bw-din-svg); gráficos em canvas das telas de dinheiro (html.bw-fin) desfocam. Desligado não mexe em nada.
     Valor novo em tela nova não precisa de nada: o observador marca sozinho. Blocos de galeria dos ambientes (negocio/casa) = .amb-secs lado a lado
     (regra 265; chaves de seta novas com "2" para começarem fechados) (auto: teste_layout.py).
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
285. PLAY COM VÁRIOS TAKES no celular: (a) o "preparar o próximo take" (play mudo + pausa no iPhone) termina DEPOIS, porque a promessa do play() do iPhone chega
     tarde — se o take já entrou na tela (o.ativo), o fim do preparo NÃO pausa nem volta ao corte (era o "áudio para e volta" de cada emenda); (b) logo depois
     do play o iPhone segura o currentTime parado: enquanto o take não ANDA de verdade (o.vivo), o relógio espera e ninguém puxa o take nem o faz mestre;
     (c) a agulha do play nunca anda para trás (corrigir o relógio só segurando, nunca voltando). ARRASTAR: vídeo procurando quadro não tem imagem —
     mostra o quadro guardado mais perto (MAPA DE QUADROS: 256 px a cada 0,2 s do arquivo, até 140, preenchido em volta da agulha com o editor parado
     por UM vídeo à parte que é solto depois) e, sem ele, o último quadro bom (BKP); Safari usa fastSeek ao arrastar. Teste: docs/testes/teste_video_emendas.py
     simula o celular no Chrome (play() lento, currentTime parado 0,7 s, procura de quadro 160 ms sem imagem) e mede agulha para trás, take puxado,
     tela preta e quadro certo logo no pulo — confere que o teste FALHA sem o conserto antes de confiar nele.
287. BUG QUE SÓ ACONTECE NO APARELHO DO DONO (dono, 01/12: "ainda há travamentos e bugs no iPhone, vamos mudar de estratégia"): os testes daqui só
     IMITAM o Safari e passam — antes de mais um conserto às cegas, MEDIR no aparelho dele. assets/ve-diag.js (carregado ANTES do video-editor.js)
     grava, quando a pessoa liga (⋯ → 🩺 Gravar diagnóstico, ou ?diag=1): aparelho/navegador/app instalado, cada mídia do projeto (formato, MB,
     resolução, proxy), eventos dos players (esperando, procura lenta, erro, play recusado — gancho no setter de src e no play do protótipo), tela
     parada > 150 ms (laço de rAF), agulha voltando, AudioContext "interrupted", erros de JS e a PÁGINA QUE CAIU (log em localStorage a cada 2 s;
     reabrir sem pagehide limpo = "recarregou sozinha", no iPhone = falta de memória) — continua gravando depois do recarregamento. ■ PARAR E ENVIAR
     manda o resumo + linha do tempo em partes para bw_feedback (tipo Problema, "[DIAGNÓSTICO EDITOR]"); COMPARTILHAR leva o .txt inteiro.
     Nada sai sem o toque. Conserto novo do iPhone = só depois de ler um relatório real (auto: docs/testes/teste_video_diag.py).
288. iPhone: play COM SOM só vale no player liberado por um TOQUE (play chamado durante o toque). Player criado DEPOIS do toque é recusado
     (NotAllowedError) — medido no diagnóstico real do dono: 330 recusas em 62 s, takes parados e puxados quadro a quadro. O editor de vídeo usa
     uma RESERVA de players criada antes e liberada a cada toque (o caminho de som WebAudio fica preso ao player e é reaproveitado), escolhe
     primeiro um player já liberado e, se ainda assim recusar, não insiste a cada quadro: toca mudo e pede "toque no ▶ de novo". Teste:
     docs/testes/teste_video_ios_play.py imita a regra (sem o conserto: 326 recusas). Player "de apoio" (mapa de quadros) nunca em 4K/telão
     sem proxy e um preenchimento por vez (no PC levava 1–5 s por quadro e brigava com o take). Folha do app (.va-sheet/.ma-sheet) esconde as
     alças do BWLivre (pegavam o toque da biblioteca). Grade de layout com 1 coluna = grid-template-columns:minmax(0,1fr) (o topo de 400 px
     alargava a tela do app e cortava 11 px à direita no iPhone).
289. SALVAR VÍDEO NO IPHONE (dono, 01/12: "não dá opção de salvar o vídeo, só o texto"): a folha de compartilhar do iPhone só oferece "Salvar vídeo"
     quando o File tem tipo LIMPO ("video/mp4", nunca "video/mp4;codecs=…" que o MediaRecorder devolve) e extensão que bate com o tipo; e no app
     instalado o <a download> com blob não leva à galeria. No iPhone, SALVAR VÍDEO e COMPARTILHAR abrem a folha do sistema com o ARQUIVO
     (arquivoSaida/compartilharSaida); no PC o SALVAR continua baixando (auto: docs/testes/teste_video_salvar.py).
290. EXPORTAR NÃO GRAVA TELA PRETA (dono, 01/12, 3 vídeos exportados no PC e no iPhone com 4 s de imagem e o resto preto e mudo): a gravação é em tempo
     real e NÃO esperava o take carregar (original 4K/HEVC demora para dar o 1º quadro; na exportação valem os ORIGINAIS, não o proxy). Gravando, take sem
     quadro (readyState < 2 ou procurando) = relógio e MediaRecorder PAUSADOS (esperaGrav: mr.pause/resume; o gravador só começa no 1º quadro de verdade;
     até 12 s por trecho, depois segue e avisa "N trechos não carregaram"). Durante a espera quem já tem quadro fica pausado no lugar e o take que carrega
     espera PARADO no ponto (no iPhone toca mudo até o quadro chegar) — tocando ele corria 2,5 s na frente e o pulo de volta esfriava de novo (laço).
     Dentro da gravação só readyState/seeking marcam ESPERA (o "acabou de dar play" marcava em todo quadro e o gravador pausava/voltava sem parar). O próximo
     take é preparado 3 s antes da emenda também gravando. Prova = o ARQUIVO (blackdetect + cor de cada take na ordem + duração igual à da linha do
     tempo) com take lento simulado: docs/testes/teste_video_exportar_lento.py (sem o conserto: 3 trechos pretos).
291. RENDER SEM TOCAR (dono, 01/12: "no render ele fica tocando a mídia; tem como fazer o render sem a mídia tocar?" + iPhone ainda gravando 51 s de preto):
     exportar vídeo MP4 (e WAV) não grava mais a tela em tempo real — renderSemTocar() desenha quadro a quadro (T = quadro; cada take é posto no ponto exato,
     pulo com tolerância 0,004 s pela flag RENDER, e ESPERADO: até 8 s; 3 faltas seguidas = espera curta + aviso no fim) e codifica com o BWReelsCelular.gerar
     (desenhar(t,ctx)); o SOM é misturado à parte num OfflineAudioContext (somOffline: BWProxy._lerSom de cada mídia, corte/velocidade/volume/fades/ruído/voz iguais
     aos do play), sem alto-falante. Não depende de play() — no iPhone, play fora do toque é recusado/atrasado e era a causa do preto. No iPhone o 1º quadro de um
     take frio vem de um play MUDO (o.kick), que não precisa de toque. Sem VideoEncoder/H.264 ou formato WebM → cai na gravação em tempo real de antes
     (op.tempoReal; ui_ve_render = "tempo" força a antiga, "sem-tocar" força a nova nos testes). Velocidade ≠ 1 muda o tom no render (o play preserva) — conhecido.
     Prova = o ARQUIVO: cores na ordem, 0 preto, nº de quadros = duração × fps, som em cada take e ZERO play durante o render (docs/testes/teste_video_render.py).
292. VARREDURA DE SEGURANÇA (01/12, dono com 2 vídeos: "14 testes de invasão" e "20 requisitos mínimos" + CSS injection + backup): relatório em
     docs/SEGURANCA-AUDITORIA-2026-12-01.md. Teste permanente docs/testes/teste_seguranca_xss.py — texto malicioso (script, svg onload, <style>, atributo)
     em todo campo de texto dos dados × todas as páginas × 1280/390: nada pode executar nem virar estilo; rodar quando uma lista nova desenhar dado do
     usuário ou de visitante (cadastro, pedido, planilha). Texto de quem digita NUNCA entra por innerHTML sem escape, nem na própria tela dele.
     Consulta de auditoria do banco (só leitura; tabelas sem RLS, regras "true", baldes sem limite, funções definer sem search_path) em docs/METODOS.md.
     Achados do banco: eventos-docs/eventos-midia sem limite de tipo/tamanho; senha mínima 6; e-mail de confirmação 2/hora (SMTP padrão); sem backup no
     plano grátis. Teste de GRAVAÇÃO como invasor (PATCH/DELETE na conta de outro) é barrado pela trava da sessão do Claude: só com autorização expressa do dono.
293. BACKUP E RESTAURAÇÃO (01/12, dono: "backup automático"): tabela public.bw_backup (RLS sem regra; só funções definer) + cron bw-backup-diario
     (06:30 UTC; 30 dias + dia 1 de cada mês por 12 meses) + bw_backup_lista/bw_backup_restaurar (só os dados de auth.uid(); guarda a cópia "antes").
     ARMADILHA: a sincronia MESCLA listas por id e reaplica lápides — restaurar só a nuvem não adianta, os aparelhos juntam de volta. Por isso
     BWSync.restaurarBackup grava o carimbo `__restauro` (linha em user_data, fora de CHAVES) e todo aparelho que ainda não viu o carimbo
     (bwsync_restauro_v1 por conta) LARGA a cópia local das CHAVES + a meta antes de sincronizar. Backup só vale depois de RESTAURAR de verdade:
     teste no banco real num bloco `do $$ … raise exception 'TESTE_DESFEITO …' $$` (estraga, restaura, compara com jsonb e desfaz tudo sozinho).
     O editor SQL do Supabase pede confirmação ("destructive operations") → botão Run query. Limite de tipo nas pastas: teste de envio como
     visitante precisa mandar um tipo ACEITO (PNG), senão o "recusado" é só o filtro de tipo e não prova a RLS (auto: docs/testes/teste_backups.py).
294. BACKUP NO APARELHO (01/12, dono: "backup de vídeos, imagens e dados no dispositivo"): assets/bw-backup-local.js junta TODO banco IndexedDB das
     ferramentas (indexedDB.databases(); lista de reserva CONHECIDOS) + as preferências ui_* num arquivo .bwbackup (BWBK + cabeçalho JSON + manifesto + os
     Blobs por referência — vídeo de GB não é copiado para a memória sem senha). Fica FORA sempre: sessão do login (sb-*), bwsync_*, ui_minhas_ias e o banco
     bw_cert; dados da conta (bw_*_v1) não vão porque já têm o backup diário do servidor. Senha opcional = PBKDF2-SHA256 310 mil voltas → AES-GCM 256 em
     pedaços de 4 MB (IV = prefixo + nº do pedaço, nº também como dado autenticado; tamanho final conferido → arquivo cortado é recusado). Loja que fica de fora
     (proxies) vai VAZIA no manifesto — sem ela o banco nascia sem a loja e o editor quebrava na versão 2 (achado no teste). Restaurar cria o banco na MESMA
     versão; banco mais novo no aparelho = escreve nas lojas que existem (nunca sobe a versão: travaria a ferramenta, regra 94); sem "trocar" só entra o que falta.
     PC: showDirectoryPicker com o atalho no banco bw_backup_local (fica fora do backup); celular: compartilhar o arquivo. Restaurar = <label> com input por cima
     (regra 203). Vigia 7.8z; teste com vídeo de 5 MB, File/Blob/ArrayBuffer/Float32Array/Date/Map, senha errada, cortado, nada de rede (docs/testes/teste_backup_local.py).
296. iPhone: readyState ≥ 2 e "seeked" NÃO garantem que o canvas recebe o quadro (2º relatório do dono, 01/12: vídeo com 1,27 s de preto no começo e
     imagem repetida 0,4 s; bugs conhecidos do WebKit 194986/236604/236755). No render, cada take ativo só vale quando (a) um drawImage num canvas de 8×8
     pinta algum pixel e (b) requestVideoFrameCallback avisou um quadro novo depois do pulo (ou o tempo do quadro bate com o pedido); sem aviso em 0,45 s
     segue, e 3 vezes seguidas desliga a conferência naquele take. Sem pixel = novo play mudo (até 3 por take); os primeiros quadros insistem antes de
     gravar preto. Folga < 0,12 s entre dois takes segura o quadro anterior. O render anota no 🩺 (quadros, sem carregar e onde, plays de aquecer).
     Teste que imita o Safari "cego": docs/testes/teste_video_render_cego.py (falha sem o conserto).
298. MOTOR FORA DA TELA (01/12, dono: "analise um software e aprenda como ele faz para não travar" — estudo do Filmora em docs/ESTUDO-FILMORA-2026-12-01.md;
     nada do programa copiado, só o jeito): assets/ve-motor-worker.js lê o índice do MP4/MOV (quadros-chave, ordem de apresentação, giro), decodifica
     pela placa (WebCodecs VideoDecoder) num WORKER e manda quadros prontos (ImageBitmap no tamanho da prévia); assets/ve-motor.js guarda a FILA com
     orçamento de memória (26 M px no celular, 70 M no PC; os mais longe da agulha saem primeiro) — o pedido mais novo sempre ganha. No editor
     (motorDe/fonteDe): PARADO e ARRASTANDO a imagem vem do motor (o <video> só é posto no ponto quando o arraste acaba, sem fila de pulos);
     na EMENDA o 1º quadro do próximo take já está pronto; no RENDER cada quadro é o exato do motor (MOTFALTA → VEMotor.exato → desenha de novo),
     sem play e sem procurar no <video>. Onde o motor não abre (codec que o aparelho não decodifica, sem WebCodecs) vale o caminho de antes
     (?motor=0 ou ui_ve_motor=0 desliga). Armadilhas: depois de flush() o decodificador exige quadro-chave → só dar flush no fim do arquivo; a placa
     segura os últimos quadros → vigiar e dar mais alguns; "quadro certo" = ts ≤ t < início do próximo (o Worker manda o `ate`), nunca "o mais perto".
     Teste com vídeo em que cada quadro leva o NÚMERO em faixas claras/escuras (cor muda com a compressão): docs/testes/teste_motor.py e
     teste_video_motor.py (Google Chrome). FALTA (etapa B): tocar pelo motor com o som no WebAudio, miniaturas/forma de onda/proxy em fila no Worker.
299. IMPORTAR POR REFERÊNCIA (01/12, teste real no app BW com 4 takes Sony 4K: 1,69 GB foram COPIADOS para dentro do navegador): no PC (Chrome, Edge,
     app BW) o vídeo fica ONDE ESTÁ no HD — o editor guarda só o atalho (FileSystemFileHandle no registro "midias": {ref, bytes}, sem blob) e lê de lá
     (showOpenFilePicker no ＋ IMPORTAR; arrastar = getAsFileSystemHandle chamado DENTRO do evento drop). Foto e áudio < 80 MB continuam copiados.
     Reabrir: queryPermission → requestPermission; sem acesso ou arquivo não achado = mídia de reserva (falta:true, Blob vazio — o CLIPE NUNCA sai do
     projeto), botão 🔓 LIBERAR na biblioteca (pede e recarrega) e exportar barrado. iPhone/Android: como antes. Proxy e convertido continuam guardados
     no aparelho. O backup no aparelho NÃO leva vídeo por referência (o arquivo está no HD). ui_ve_ref = "0" desliga. Teste com arquivo do OPFS e
     window.__veRefTeste = 1 (com navigator.webdriver o modo fica desligado para os testes que usam o seletor): docs/testes/teste_video_ref.py.
300. RENDER NA VELOCIDADE DO FILME (02/12, teste real no app BW com 12 takes Sony 4K 60p, saída Full HD 30p de 40,7 s: 2 min 15 s → 48 s): (a) o motor só
     CONVERTE o quadro que a saída usa — o pedido leva a GRADE (passo = velocidade ÷ fps da saída, origem = o tempo pedido) e o Worker descarta os outros
     depois de decodificar (60p → 30p = metade das conversões); o quadro entregue vale até o próximo quadro da grade (`ate`), senão a fila "tem buraco";
     (b) quadro achado = já pede os 24 seguintes (a decodificação anda enquanto o quadro é gravado) — antes pedia 6 e parava a cada 0,1 s;
     (c) codificador pede a placa primeiro (hardwareAcceleration prefer-hardware, com volta para o padrão); (d) com o motor aberto NÃO existe "player de
     apoio" (mapa de quadros): ele dava procuras de 1,7–2,9 s. Medir sempre no app BW de verdade com o 🩺 — o teste daqui não tem placa.
301. AVCHD (filmadora; 02/12): o take partido em pedaços de ~2 GB é o MESMO fluxo de bytes cortado. A playlist (BDMV/PLAYLIST/*.MPL) diz quem continua
     quem pela condição de ligação (6 = continuação); sem ela, o relógio do vídeo (1º quadro de um arquivo logo depois do último do anterior; os
     primeiros quadros vêm fora de ordem por causa dos quadros B → usar o MENOR relógio dos primeiros). assets/bw-avchd.js junta sem recodificar
     (MPEG-TS → MP4, H.264 igual bit a bit; PCM → AAC/Opus) e grava em fluxo (mdat de 64 bits, índice no fim) — nunca montar 30 GB na memória.
     Prova = md5 quadro a quadro contra o original (docs/testes/teste_avchd.py, Google Chrome). Abrir outra VERSÃO de um programa do dono
     (Premiere 2027 em vez do 2026 aberto) dispara migração de perfil: conferir qual está aberta antes de pedir para abrir.
302. AVCHD NO LUGAR (02/12, dono: "faça igual" ao Premiere): os pedaços .MTS NÃO são copiados nem juntados — assets/bw-avchd.js lê o MPEG-TS direto do
     cartão/HD e entrega ao <video> por MediaSource (vídeo H.264 como está; som PCM → FLAC sem compressão), com endereço próprio "bwavchd:<id>"
     (gancho no src). Sem índice no arquivo: o pulo é por estimativa de bytes + correção pelo relógio, guardando os quadros-chave achados. A mídia
     guarda só os atalhos ({refs, avchd:1}); JUNTAR EM UM TAKE continua como opção (ui_ve_avchd = "juntar"). Quem lê o ARQUIVO (motor, proxy, decupagem,
     análise) pula a mídia avchd — exportar um take AVCHD ainda vai pelo <video> (caminho lento). Prova = quadro exato contra o ffmpeg + play com som
     (docs/testes/teste_avchd.py). No PC do dono: 16 pedaços (33,9 GB) abertos em ~20 s.
303. RENDER SE MEDE POR ETAPA, NUNCA NO PALPITE (02/12): o 🩺 anota quanto tempo foi em som, esperando quadro, desenhando, codificando, fila do
     codificador e fechando, mais o que o motor fez (decodificou, pulou, entregou, recomeçou e por quê). Cada conserto do dia veio de uma linha
     dessas: decodificador recomeçando por arredondamento da grade (folga de 2% do passo), quadro "em trânsito" pedido de novo, fim do arquivo,
     quadro decodificado além do pedido jogado fora, e 59,94 → 30 (motor e página discordando do quadro: o tempo vai ENCOSTADO no ponto da grade).
     Teste local não mede velocidade (aqui não há placa nem AAC): o número vale só no app do dono.
305. PUBLICOU ≠ ESTÁ NO AR: o GitHub Pages leva ~4 min e a automação do Android gera um 2º build (que pode falhar ou cancelar o 1º); o HTML fica até
     10 min no cache. Antes de medir no app: Ctrl+Shift+R e conferir "versão NN" no cabeçalho do 🩺 (em 02/12 medi duas vezes a versão velha).
306. PLAY PELO MOTOR (02/12, estudo do CapCut em docs/ESTUDO-CAPCUT-2026-12-02.md — só o jeito, nada copiado): tocando, a IMAGEM vem do motor e o SOM de um
     player só de som (`<audio>` do mesmo arquivo; funciona também sem faixa de som), que é o relógio (playMotor/o.soSom). Fora: iPhone, gravação em tempo
     real, mídia que o motor não abre (3 s sem quadro = o take volta ao player comum); `?mplay=0` / ui_ve_mplay=0 desliga. Os takes dos próximos 12 s são
     abertos no motor antes (motorAquecer). Armadilhas medidas: (a) pedido de vários quadros fora do render — o Worker tem de ENTREGAR o que decodificou
     além do pedido (m.corre), senão fica um buraco e ele recomeça do quadro-chave a cada 0,3 s; (b) a fila nunca tira os quadros À FRENTE do take que
     toca por causa de outro take que chegou: sai primeiro o que ficou para trás da agulha e a mídia que ninguém pede há > 4 s. Medir sempre
     "recomeçou N×" e "decodificou × entregou" no teste (docs/testes/teste_video_mplay.py) e no 🩺 (linha "Play pelo motor").
307. CELULAR TEM POUCOS DECODIFICADORES (02/12, relatórios 🩺 reais do Android e do iPhone, versão 71: Android com 10 mídias abertas no motor + 5 players e 10
     "PIPELINE_ERROR_DECODE" em .MOV do iPhone, 44% do play sem quadro; motor levando 7–11 s por quadro no 4K HEVC nos dois; iPhone parando 0,8–0,9 s em cima
     das fotos .heic de 12 MP): no celular (CEL) o motor só trabalha PARADO/arrastando, com no máximo 2 mídias abertas, fecha tudo ao tocar (os decodificadores
     ficam para os players) e sai de cena para o original se ficar > 1,5 s por quadro ou der 3 erros (MOTLENTO; com proxy continua). O play pelo motor é só do PC.
     Erro de decodificação num player: solta os motores, abre o player de novo (3×) e depois converte o take no lugar. Foto grande: a prévia do celular usa cópia
     ≤ 1440 px (m.imgL); exportar usa a inteira. Novidade do motor testada só no PC NÃO vai para o celular sem relatório real (auto: teste_video_movel.py).
308. CORTE É MÁSCARA, GIRO É LIVRE (app PDF, dono 02/12: "girar livre e não só em 90, com círculo que você segura e gira; o corte precisa cortar e não
     redimensionar; a mídia fica parada e o corte vem; mexer num eixo não altera o outro"): o tamanho e o lugar da mídia saem do arquivo SEM o corte (dims,
     recortado) e o corte é só um recorte (clip) no espaço da mídia — antes a parte recortada era reencaixada e crescia. Giro livre = it.ang aplicado na hora
     de desenhar (rotate em volta do centro), além dos ±90° (it.rot, que mexe nos cantos). Na prévia: círculo de giro acima da área visível (embaixo se sair da
     folha), encaixe em 0/90/180/270 a ±4°, Shift de 15 em 15, dois dedos também giram; pílula no meio de cada lado puxa só aquela borda. Alças medidas em px
     da TELA (ED.px = px do desenho por px da tela), não do desenho. Teste: pixel antes/depois do corte só muda na faixa cortada (teste_pdf_fotos.py).
309. RENDER NO IPHONE (dono, 02/12: "render de 1 min dando quase uma hora"): procurar cada quadro do original HEVC 4K no <video> do iPhone leva ~1–2 s.
     O export no iPhone faz ANTES a cópia H.264 no tamanho da saída (BWProxy.fazer tocando o take, fica como o proxy do take) e o render lê a cópia pelo
     motor, sem esperar o <video> (RSERV: take servido pelo motor não conta em pendRender). O som continua do original. Teste: teste_video_render_ios.py
     (aparelho como iPhone, takes "lentos": antes 7,5 s de espera em 12 s; agora 0).
310. CÓPIA/RENDER NO IPHONE — CADA ETAPA COM PRAZO, MOTIVO E REGISTRO (02/12 23h, 2º relatório do iPhone v73: takes continuavam "sem proxy"): (a) <video> criado só
     para ler, no iPhone, NÃO avisa loadeddata/canplay antes de um play (regra 205 de novo) e fora da página pode não avisar os quadros — a cópia (BWProxy.fazer)
     abre pelos METADADOS, fica NA PÁGINA (2 px), toca mudo a 1×, tem relógio de 33 ms de reserva para ler os quadros, retoma se o aparelho pausar e cada etapa
     (abrir 20 s, som 25 s, codificador 20 s) tem prazo e diz onde parou; (b) antes da cópia e do render, TODOS os players e motores da prévia são fechados;
     (c) cópia que não dá NUNCA cai calada no caminho lento: confirm() com o motivo de cada take; (d) REGISTRO DO RENDER (encNota → window.__veEnc → 🩺
     "ÚLTIMO RENDER"): etapas 1 takes · 2 som · 3 imagem · 4 arquivo na tela, cada troca de take, quadro lento, fim/erro. Pesquisa do dia: Safari 16.4–18.7 só tem
     a parte de VÍDEO do WebCodecs e a decodificação HEVC por ele falha em vários casos — por isso no iPhone o caminho é cópia H.264 pelo <video> + motor lendo a cópia.
     O 🩺 marcava "espera longa" de player criado parado e tocado depois (não era travada): a espera só conta enquanto o player QUER tocar.
311. EMENDA NO IPHONE = PRÉ-ARRANQUE: o play() do iPhone leva ~0,3–0,6 s para o vídeo andar e o relógio esperava isso em toda emenda (relatório: ~0,5 s por emenda).
     O próximo take começa a tocar SEM SOM um pouco antes do corte (IOSLAT, medido a cada emenda, 0,12–0,8 s) e entra já andando; só iPhone, só play
     (auto: teste_video_emendas.py). No teste o "play lento" é só o tempo informado parado (o vídeo anda de verdade), então lá o relógio adianta — o número real é o do aparelho.
312. iPhone só deixa UM vídeo COM SOM andar por vez (relatório real v74, 02/12: 4 pré-arranques e o relógio ainda parou ~0,4 s por emenda, demora medida no teto):
     o take adiantado com som (ganho 0 no WebAudio NÃO conta como mudo) só começava quando o anterior parava. Pré-arranque = player com `muted` de verdade,
     som de volta quando o take entra; a demora do play fica guardada no aparelho (ui_ve_ioslat, até 1,5 s; entrou antes de andar = vale a medida na hora).
     Cada emenda vai para o 🩺 ("emenda em X s · pré-arranque · já andando ao entrar · adiantado · relógio esperou N ms") — o próximo conserto sai dessa linha.
     Teste imita a regra (play de vídeo não-mudo fica preso enquanto outro com som toca) e FALHA sem o conserto (teste_video_emendas.py).
313. TELA DE RENDER (dono, 02/12: "quando for executar o render, tudo para… só ele em execução"): ocup(1/0) é o ÚNICO jeito de mostrar/esconder o #veOcup — para o
     play, leva a tela para o <body>, opaca, e html.ve-render deixa o resto invisível (visibility, NUNCA display:none: o ResizeObserver do palco zeraria a prévia;
     <video>/<audio> soltos no body ficam de fora porque a cópia do iPhone precisa do vídeo "na página"). Fica na MESMA página: numa página nova o iPhone
     perderia os players liberados pelo toque e reabriria todas as mídias (auto: teste_video_render.py).
314. CODIFICADOR QUE CAI NO MEIO (03/12, print do iPhone: "O render parou: VideoEncoder is not configured"): no Safari essa frase quer dizer só "o codificador
     não está mais aberto" — ele caiu ANTES (o iPhone tira a peça de vídeo do app que sai da frente, falta de memória, erro da peça) e o motivo real ficava
     escondido. BWReelsCelular.gerar agora RETOMA: fecha o que caiu, abre outro e refaz a partir do último grupo de quadros inteiro (grupo = começa em
     quadro-chave; descarta o grupo em aberto); espera a página voltar para a frente; na 4ª queda troca para o codificador padrão e recomeça do zero
     (o cabeçalho pode mudar); 6 quedas = para e diz o motivo REAL. Cada queda vai para o registro do render (o.nota → encNota → 🩺). Saída de codificador
     velho nunca entra no arquivo (confere encs.indexOf). Teste derruba o codificador 2× de propósito e confere o ARQUIVO (teste_video_render_cai.py).
315. TAKE DIVIDIDO = MESMO PLAYER (relatório do iPhone v75): pedaços colados do MESMO arquivo (mesmo ponto, mesma velocidade, sem transição) não trocam de
     player no play — o que já toca passa para o pedaço seguinte (passar/contDe/sucDe em sincronizar); o take que acabou é visto ANTES do seguinte no laço,
     então a passagem acontece no lado de quem acabou (senão ele era pausado primeiro). 0 play, 0 pausa, 0 pulo na emenda (teste_video_continua.py).
316. iPhone: desenhar no canvas um <video> que ainda PROCURA o quadro (seeking) prende a página até ~1 s (relatório v75: toda "tela parada" de ~1,0 s vinha
     colada numa "procura lenta", parado numa emenda/aplicando transição). No iPhone, enquanto procura vale o quadro guardado mais perto ou o último quadro
     bom; o "seeked" redesenha. O relatório v75 também mostrou o pré-arranque funcionando (relógio esperou 0 ms em todas as emendas) com o take entrando
     ~0,08 s adiantado → o pré-arranque começa 0,08 s antes do corte. O 🩺 passou a contar "soluços no play" (quadro de 60–150 ms) para medir o que sobrar.
319. MESMO PADRÃO EM TODOS OS APARELHOS (regra do dono, 03/12: "sempre faça o mesmo padrão para os dispositivos, adequando a situação de cada ambiente"):
     conserto, função ou fluxo feito para um aparelho (iPhone, Android, PC, app BW) é levado na MESMA entrega aos outros, ajustado ao que cada ambiente
     pede — nunca fica "só no iPhone". Ex.: a cópia leve antes do render (iPhone: todo take; Android: só o take PESADO — HEVC, > Full HD, > 12 Mbps ou que
     já tem proxy; PC: não precisa, o motor lê o original pela placa); emenda vazia não cria transição ao arrastar em nenhum aparelho (nem com o mouse).
     Ao fechar a entrega, dizer numa linha o que valeu para cada aparelho e o que ficou diferente e por quê (auto: teste_video_render_android.py).
342. LEGENDA = CLIPE DE TEXTO COM PALAVRAS (05/12): legenda automática do editor de vídeo é um clipe de texto com c.leg (palavras com tempo desde o começo do clipe),
     não um tipo novo — herda arrastar, aparar, camadas, dividir, desfazer e render. Tudo que corta/move um clipe de texto precisa levar as palavras junto
     (dividirEm reparte pelo MEIO de cada palavra; aparar à esquerda desloca). Saída para a IA só pelo assets/bw-legendas.js → bw-ia, só o SOM, depois do confirm() (vigia).
     Fonte nova no canvas: pedir pelo document.fonts.load e redesenhar quando chegar; peso real da fonte em PESO (auto: teste_video_legendas.py).
346. RECORTE LIVRE DO PDF (dono, 06/12): marcar os 4 cantos como a caneta da Adobe — o ponto entra ao SOLTAR (o dedo ajusta antes), a LUPA fica num canto
     da prévia com zoom 4× no ponto e foge para o outro lado quando o dedo está embaixo dela; o contorno é desenhado já ordenado (nunca cruza) e, no 4º ponto,
     os cantos viram TL·TR·BR·BL (ordenarCantos), a perspectiva endireita a página e giro/cortes/lugar zeram. Elemento com atributo hidden dentro de um
     contêiner cuja regra põe display:block precisa de regra própria [hidden]{display:none} (a lupa nunca sumia) (auto: teste_pdf_recorte.py).
364. CONTROLE DE AJUSTES (dono, 08/12: "uma aba com todas as alterações… ajustar a intensidade de cada ajuste… grupos… desligar e ligar para comparação"): ajuste NOVO de
     imagem ou som no editor de vídeo entra na lista CTLS (chave, família v/a, campos que ele usa, tem(), zera() e, se tiver dose, esc()) — é ela que alimenta o painel,
     os grupos e os PRESETS DE AJUSTES (ui_ve_ajpresets, do aparelho; cartão data-arr="j:id" na aba Ajustes; arrastar = ajpAplicar). Desligar/dosar NUNCA muda o valor
     guardado: o desenho e o som leem comCtl(c) (Object.create, cache por WeakMap); os painéis leem o take de verdade. Som: a dose entra em somCfg (contínuo), a mesma
     conta do play e do arquivo. Teste confere o PIXEL (desligado = original; 50% = meio) (auto: teste_video_controle_ajustes.py).
365. SOM QUE PRECISA "OUVIR" O SINAL (sibilância dinâmica, eco da sala) = AudioWorklet (assets/bw-som-worklet.js), carregado no AudioContext do play e no
     OfflineAudioContext do render (wkCarregar); sem ele vale o corte fixo. A conta é amostra a amostra, sem atraso, e é testada no Node com sinais feitos na hora
     (docs/testes/teste_som_worklet.py): o "sss" cai, a voz não muda, o rabo depois da palavra cai. O worklet entra DEPOIS de tirar o zumbido (senão o ronco domina
     e o detector não vê o sss) e antes da reverberação.
366. FOTOS — camada de ajuste (f.locais) e liquefazer (f.liq) guardam só NÚMEROS em fração da foto; a máscara (cor tocada, céu, degradê) é refeita no tamanho de
     cada saída. "Ver onde vale" nunca sai no arquivo salvo (limparVer fora da prévia). Céu = claro/azulado e LISO ligado ao alto da foto (cópia pequena + ampliar
     suave). Cache do liquefazer leva junto a chave das manchas/ruído (o canvas de origem é o mesmo objeto). RAW: abre a foto pronta (JPEG) de dentro do arquivo —
     dizer na tela e no manual que NÃO é revelação; teste com RAW de mentira (TIFF + miniatura + foto grande) e, quando houver, com RAW real do dono.
     Em teste Playwright (Python) `d.default_value` é PROPRIEDADE: chamar como função derruba o tratador e o diálogo trava o teste.
373. Abas AGENDA EMPRESA / AGENDA CASA (assets/home-agendas.js, só a página principal): presas na tela, na borda do CONTEÚDO (fora do menu lateral do PC),
     folha com os próximos 7 dias por BWAgendaItens(ini, fim, amb) — só leitura. Cartões de evento começam FECHADOS (ev_<id> em ui_dobras; o recém-criado
     abre); teste que clica em botão do cartão abre a seta antes (auto: docs/testes/teste_atalhos.py).
387. NOTA FISCAL MANDA NA GUIA (11/12, retorno da contadora: DAS nov/2026 R$ 3.516,51 só com as 3 NF-e; o app estimava R$ 4.980,50 contando R$ 24.400
     recebidos sem nota): a contabilidade só declara o que tem nota. Evento e recebimento sem evento levam `semNota: true` (sem marca = com nota,
     dado antigo não muda) — fora da guia estimada, dentro do caixa e dos indicadores. Marca em 3 lugares: caixinha "Emiti nota fiscal" no RECEBI
     (padrão marcada), "Sem nota fiscal" no ✎ Editar do evento, e 🧾 COM NOTA ⇄ em cada linha da COMPETÊNCIA × CAIXA. CONFERIR COM A GUIA REAL
     (registro "das" em neg_fiscal, por mês) mostra a diferença e o que conferir. Teste recria o mês com os números reais e precisa bater ≤ R$ 1
     (docs/testes/teste_fiscal_nota.py). Quem escala alguém por CONEXÕES: a pessoa procura em EVENTOS — a página mostra um aviso levando a Conexões.
389. TOQUE TREMIDO NO IPHONE (11/12, "no Motion os botões de ajuste e inserir mídia ficam travados"): o dedo "parado" manda touchmove de 1–5 px; quem
     cancela o começo do gesto (faixaFirme, trava de quique) também cancela o CLIQUE no Safari. Toque curto que não andou 6 px vira clique por código no
     mesmo alvo (UM só: o clique de verdade, se vier, ganha) e botão fora das faixas não tem o movimento cancelado. Setinha ‹ não pode nascer por cima do
     1º botão (faixa começa em 0). Seletor de arquivo no iPhone = o dedo direto no <input type=file> (regra 203): o ESCOLHER IMAGEM do Motion virou o
     próprio seletor e o item de foto abre a folha EDITAR com ele à mão. Teste: docs/testes/teste_toque_tremido.py (tremor de 2–4 px pelo CDP).
391. ASSISTENTE COM AUTONOMIA (11/12, dono: "esperto e com muita autonomia — disse que não conseguiria tirar algo agendado… abrir e executar tarefas no
     máximo possível"): tipo "mexer" (apagar | concluir | alterar o que JÁ EXISTE: tarefas, contas, gastos da casa, lançamentos do negócio, eventos). A IA só diz
     QUAL (palavras + dia); o item é achado no APARELHO (candidatos(): pontua palavras, dia, tipo, perto de hoje; linha automática fixo_/cache_/… nunca entra),
     o cartão mostra o achado e os parecidos para trocar, e nada muda sem ✓ FAZER — apagar espera o ✓ mesmo com "lançar sem perguntar"; evento não é apagado
     pelo assistente (leva cachês, documentos e espelhos). "abrir … e fazer …" guarda o pedido (sessionStorage bw_cmd_pend, 90 s) e roda o BWComandos ao chegar.
     O texto da IA diz que ele CONSEGUE e nunca deve negar; o papo também. Ação nova do assistente = tipo em TIPOS_OK + SISTEMA + normalizar + cartão +
     executar + regex de pendente + teste (docs/testes/teste_agente_mexer.py). Regex local de "concluir" com número = lançamento ("paguei 120 de uber").
392. ASSISTENTE PRO × FREE (11/12/2026, dono: "o modo PRO faz tudo, o FREE é limitado — agrega valor aos assinantes"): a IA conhece TODOS os tipos e o corte é feito
     no aparelho, em normalizar(), por window.__bwPlano (layout.js, bw_plano_meu): FREE = gasto/receita/entrada/conta/tarefa/custo de evento, agenda, contas, abrir página,
     desfazer; PRO = também mexer, evento, cachê, contato no CRM, abrir JÁ fazendo, perguntas de lucro/cachês/clientes/indicadores. Pedido PRO na conta FREE vira o cartão
     "🔒 RECURSO PRO" com ASSINAR (nunca some calado). Tipo novo do PRO = entra em PRO_TIPOS + NOME_PRO. DESFAZER: foto das listas antes de cada ação (CH_DESF, 15 passos);
     o que volta ganha _ed novo para vencer a sincronia. Teste PRO e FREE com window.__bwPlano fixo por defineProperty (teste_agente_mexer.py).
394. MATERIAL PARA QUEM CHEGA DAS REDES (dono, 13/12: "sem enrolação"): o arquivo vem PRIMEIRO, com BAIXAR na 1ª tela e sem pedir conta/e-mail;
     propaganda e convite vêm DEPOIS. O link mandado nas redes (materiais.html?m=<id da aula>) já funciona antes do PDF existir (abre a aula aberta e avisa)
     e nunca precisa mudar. Página pública sem login segue o modo pelas variáveis --m-* (sem cor escrita: no PRETO E BRANCO as bordas brancas sumiam);
     CSS novo nunca dentro do <style id="bwAntiMoldura"> (regra 239 de novo — o primeiro "</style>" da página é o dele). Teste de download: PDF de
     verdade na pasta durante o teste (route.fulfill deixa o download do Playwright "canceled") (auto: teste_materiais.py, vigia).
395. QUEM DECODIFICA DIFERENTE DA PRÉVIA TEM DE SER CONFERIDO (feedback 13/12: vídeo salvo de cabeça para baixo, prévia certa): toda imagem que chega por um
     caminho diferente do <video> da prévia (motor/WebCodecs, cópia nativa, conversão) é comparada uma vez com o quadro do ORIGINAL desenhado pelo navegador
     (32 px, cinza, giros 0/90/180/270 com a proporção certa; só corrige se o girado for bem melhor e a imagem não for lisa) — corrige sozinho e anota no 🩺.
     Recurso que carrega da internet só quando aparece (foto de objeto realista) precisa de "pronto" ANTES do vídeo final: o render não espera nada que não
     peça. Teste do defeito = simular o aparelho errado (quadro virado no VEMotor) e conferir o ARQUIVO (auto: teste_video_giro.py).
398. REDES SOCIAIS (redes.html + assets/redes.js núcleo + assets/redes-pagina.js tela; 13/12, dono: "PRO tem o assistente como base de gestão, o FREE acessa a página e alimenta
     manualmente"): dois dados na conta — mkt_redes (números do MÊS por rede, a mesma lista dos Indicadores do CRM; id rd_AAAA-MM_rede) e mkt_posts (um registro por post; em CHAVES
     + vigia). Rede nova = uma linha em REDES do redes.js. COLAR RELATÓRIO: a IA (bw-ia, nível inteligente) recebe SÓ o texto colado e devolve JSON; o aparelho confere cada número
     contra o texto (12500 ↔ "12.500", "12,5 mil", "12.5K" — o que não bate vem SUBLINHADO), mostra a prévia com NOVO/ATUALIZA e caixinha por item, e só grava no ✓ LANÇAR;
     relançar o mesmo relatório atualiza, nunca duplica (post = rede + link, ou rede + título + data). No assistente, relatório colado (texto longo + 3 palavras de redes + números)
     não passa pelo entendimento comum: PRO vai para a página com a prévia; FREE vê o cartão do PRO. A trava é UMA chave em cada arquivo (COLAR_SO_PRO no redes.js, REDES_SO_PRO no
     bw-agente.js). Caixa de pedido da página principal aceita 12 mil letras (era 1.500 e cortava o relatório calada). Conta pura testada no Node (/docs/testes/teste_redes.py + conta à mão).
399. CONTRASTE (regra do dono, 14/12/2026: "o fundo tá azul e o letreiro azul também, isso atrapalha ao ver" + "cores claras para fundo escuro e vice-versa"): todo
     texto, ícone ou número em cima de uma cor escolhe a cor da letra pela LUZ dessa cor (ve-motions tinta(): preto ou branco) — nunca a cor escrita no código;
     palavra de destaque sobre o fundo só usa a cor escolhida se tiver ≥ 4,5:1 com o fundo (3:1 ainda deixou azul sobre azul), senão vai a cor de contraste (contraste(); o modelo passa a cor
     média do fundo em D.fundo — FUNDO_COR do ve-modelos). Fundo "neon" ficou azul ESCURO (letra clara passa); título solto pede ≥ 4,5:1.
     Modelo novo com fundo próprio = docs/testes/teste_contraste_modelos.py (sem navegador) + olhar os quadros antes de mandar ao dono.
401. RELATÓRIO DO DONO DE 14/12 (editor de vídeo no PC): (a) aviso de biblioteca (arquivos não achados) conta só a mídia DO PROJETO (noProj) — projeto novo não herda aviso; (b) item que vem de
     outra página por link (motions.html → video.html?motion=ID) já entra na linha do tempo, escolhido, com os ajustes abertos, e o endereço é limpo; (c) painel de CONTROLE mostra só o que está
     APLICADO no take (força, tempo, chaves) — a BIBLIOTECA mora na aba dela (efeitos que mudam no tempo = cartões "f:" na aba Efeitos); (d) motion de TELA CHEIA recebia W/s e a escala não fazia
     nada — motion com `tela` desenha no tamanho cheio e a escala encolhe o quadro; cor de destaque e fundo (cor ou SEM FUNDO) trocáveis (BWMotionsVitrine.pintar), letra do motion (_fonte) e
     🖼 PÔR MINHA MÍDIA ATRÁS (MOALVO); (e) pessoa de exemplo das prévias = o ASSISTENTE (icons/robo-bw.webp), animado, nunca pessoa nem boneco (auto: teste_video_trava_olho.py).
403. PESO DO EDITOR (medido com CDP, 14/12): abrir é leve (~1 s; 0,9% de script parado); o peso estava em coisas ANIMANDO sem ninguém olhar — prévias vivas da biblioteca (17% de script na aba Efeitos),
     janela MODELOS a 60 q/s, alças do BWLivre a 60 q/s, quadros de reserva das prévias recriados a cada chamada. Regra: animação de vitrine só roda enquanto o ponteiro anda por ela (PC: para 6 s
     depois), no máximo 20 q/s; nada de `return {novo canvas}` em função chamada por quadro. MOTION LEVE: tocando, cada elemento é desenhado em meia resolução a 15 q/s numa tela à parte (elemLeve);
     ⚡ RENDER DO ITEM guarda os quadros prontos na memória (ImageBitmap com transparência, teto 480 MB PC / 160 MB celular, chave = o item sem ini/trilha: mexeu, o render sai sozinho); o vídeo
     exportado desenha sempre de verdade (GRAV/RENDER). Medir antes de otimizar: Performance.getMetrics em janelas de 4 s por aba.
408. MOVIMENTO E KEYFRAMES EM TODO ITEM (dono, 14/12: "aba de key frames para cada elemento inserido na time line… modelos prontos e o livre… pesquise como a Adobe faz e faça melhor"):
     os pontos c.kf valem para vídeo, foto, TEXTO e ELEMENTO/MOTION (texto: tamanho c.esc e giro em volta do centro; elemento: giro). Cada ponto pode ter `e` (como CHEGA nele: KFE suave,
     constante, acelera, freia, passa e volta, quica, salto) e `g` (veio de um pronto: e/m/s). Os PRONTOS são uma RECEITA em c.kfm {e, m, s, de, ds, vel, d}: kfRefazer troca só os pontos com g
     e nunca os livres; tudo() refaz quando a duração muda (a saída acompanha o fim); DIVIDIR vira tudo ponto livre. Pronto novo = UMA linha em KFIN/KFPRE/KFOUT (tempo 0…1). Ponto mexido
     pela pessoa (barra, arraste do ◆, velocidade) perde o g. Arrastar/pinçar na prévia com pontos naquele ajuste grava ponto na agulha (posPor). Da Adobe ficou a ideia (ponto por
     propriedade, interpolação por ponto, linha de pontos ao lado dos ajustes); nosso a mais: 3 passos prontos que se combinam, velocidade em palavras com a curva desenhada, sem menu
     escondido no botão direito. Faixa do celular e controle.html ganharam "Movimento" (regra 297) (auto: teste_video_movimento.py, teste_video_keyframes.py).
416. LISTA COMPRIDA NO CELULAR (lançamentos, 16/12): item mostra só TÍTULO + VALOR e abre no toque; grupo (dia) abre/fecha; filtros atrás de uma seta que avisa "filtro ligado".
     O estado de aberto/fechado fica FORA do HTML (mapa por id) para sobreviver ao redesenho; a seta do item é ::after no CSS (não muda o texto que os testes leem).
     Mudou o padrão de uma tela que 15 testes usam: o servidor de teste (_sem_sri.py) liga o jeito antigo e UM teste novo (BW_TESTE_LC=1) cobre o jeito de verdade.
418. SÓ O TÍTULO (regra do dono, 16/12: "faça isso em tudo, varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem"): toda LISTA DE REGISTROS
     mostra só o título de cada item; a seta ▸ (ou o toque no título) abre o resto e ▾ ABRIR TODOS fica no aparelho (ui_so_titulo). Mecanismo ÚNICO no layout.js
     (BWSoTitulo): lista nova = UMA linha em LISTAS (página, item, título, o que fica à vista, seta = 1 quando o item é link ou campo de digitar) — nunca CSS/JS de
     colapso próprio na página. O helper só ESCONDE (classe bw-st-x) e redesenha sozinho depois de innerHTML (MutationObserver); o estado aberto/fechado fica FORA do
     HTML, por chave do item. Os testes antigos rodam com ele desligado (_sem_sri.py põe window.__bwSoTituloOff; só o teste_so_titulo liga com BW_TESTE_ST=1).
     Conteúdo dentro de <details> fechado tem getClientRects mas não recebe clique: no teste, abrir os details antes (auto: docs/testes/teste_so_titulo.py).
420. IMAGEM VIRADA PELO APARELHO (17/12, dono no app Android, com o vídeo exportado: takes do WhatsApp e da câmera saíam de CABEÇA PARA BAIXO e espelhados no render, e "viravam" parados
     na prévia): em alguns Android o quadro do decodificador da placa sai VIRADO NA VERTICAL ao ser convertido (createImageBitmap com redução / drawImage). Virada na vertical NÃO é giro de 180° —
     a conferência de 13/12 (regra 395) só testava giros e não via. Duas redes: (a) no motor (ve-motor-worker.js conferirVirado), o 1º quadro com imagem de cada mídia é comparado com os PIXELS
     LIDOS direto (VideoFrame.copyTo, plano Y) e cada jeito de converter que sair virado passa a ser desvirado (e o quadro deixa de ir inteiro para a página); (b) onde o aparelho não deixa ler os
     pixels, a conferência da página (quadro do motor × <video>) testa as 8 posições (4 giros × virado) e o girarQ desvira. Só age com prova; anota no 🩺. Quem compara imagem para achar
     orientação testa SEMPRE giro E espelho; imagem de teste sem simetria e com LUMA diferente em cada parte (vermelho e verde têm a mesma luma: o teste não via nada)
     (auto: docs/testes/teste_video_virado.py, com o defeito imitado dentro do Worker).
421. QUADRO DECODIFICADO NÃO SE JOGA FORA (17/12, 🩺 real: render de vídeo do WhatsApp "decodificou 30974, entregou 7696, recomeçou 153×", 54 s esperando quadro): o limite de entrega usava a
     folga de AGORA, que volta a 6 a cada pedido; quadros dados ao decodificador com a folga em 12–24 (aparelho lento) eram descartados, ficava um buraco e o decodificador recomeçava do
     quadro-chave — caro em vídeo de quadro-chave raro (WhatsApp). No render e tocando, o que foi DADO ao decodificador (ts ≤ fedUs) é entregue. Limite que decide "descartar" nunca depende de um
     valor que é reposto a cada pedido. Medir "recomeçou N×" e "decodificou × quadros do take" (auto: docs/testes/teste_video_render_wa.py: 15 → 2 recomeços, 2677 → 985 quadros).
     Junto: relatório 🩺 enviado vai com o RESUMO INTEIRO (antes o fim do resumo era cortado na 1ª parte); take maior que Full HD não passa pela conferência de pixel na emenda em nenhum
     aparelho (488 ms no Android com .MOV 4K, mesma causa da regra 341); takes da MESMA camada com pequena sobra (< 1 s) encostam (o render desenhava os dois).
423. EDITOR DE FOTOS SEM AMARELO (21/12, dono): destaque branco em qualquer modo. Causas de amarelo que sobra: --bw-ambar vem do modo, e a pele global dos botões
     (brightway.css, html.bw-foco) pinta por NOME de classe (.pr-bt, .ed-b, .pg-bt…) com !important: classe nova pode herdar moldura sem querer. Fundo branco pede
     letra ESCURA (branco no branco sumiu em PRONTO). CSS novo vai no ÚLTIMO <style> da página: o primeiro (bwAntiMoldura) é apagado ao abrir. teste_fotos_compacto mede.
424. LOGIN E SENHA (21/12): link de "esqueci a senha" NÃO pode usar PKCE — o e-mail abre em outro navegador (app do iPhone → Safari) e lá não existe o código
     guardado: a senha não salvava. O pedido vai direto em /auth/v1/recover (sem code_challenge), volta em login.html?recuperar=1 com a sessão no #, que é tirada do endereço
     antes de carregar as bibliotecas. PKCE continua ligado para Google e login. usuarioAtual() precisa devolver app_metadata/user_metadata (sem isso CRIAR SENHA do Google nunca
     aparecia). Supabase SEM SMTP próprio só manda e-mail para quem é da equipe do projeto. Teste: teste_login_senha (biblioteca real + servidor falso).
426. EDITOR DE VÍDEO — MÁSCARA NOVA (22/12, substitui a regra 200): c.selm é um OBJETO {forma, cx, cy, w, h (% do take), rot, raio, borda, inv, modo, pts só na mão livre}.
     Usar selTem(c) para saber se há máscara (converte projeto antigo com pts) — nunca testar c.selm.pts. Nasce pronta; na prévia move/estica/gira (selGeo dá a matriz);
     TOQUE CURTO NUNCA APAGA (o bug antigo era delete c.selm.pts no pointerup). Borda suave = desfoque com MARGEM (sem margem a borda vaza na beirada do take na Linha/Faixa);
     aparelho sem ctx.filter cai em reduzir/ampliar. Pontos ◆ da máscara = c.kf["m:<ajuste>"]. Testes: teste_video_selecao (pixel) e teste_video_mascara_export (ARQUIVO).
321. retomada que repete a MESMA receita 6× não é plano — cada tentativa muda uma coisa (ritmo, modo, placa, taxa) e anota qual.
328. posição e duração de take na MESMA precisão (centésimos) — grade diferente para o começo cria buraco/sobra em toda emenda; relatório 🩺 cortado em 23 mil letras só cobre o começo da gravação: conferir a que momento os eventos pertencem (play × render) antes de concluir.
333. relógio certo na emenda não prova imagem certa — "tem quadro" se confere no PIXEL e o resultado vai para o 🩺.
339. preparo do próximo take é CONFERIDO enquanto ele espera (idempotente, com intervalo mínimo), nunca "uma vez só" com bandeira — a bandeira fica ligada mesmo quando o pulo foi pulado (player ocupado) e o take entra no ponto velho; ao ler o 🩺, separar as emendas do play corrido das de "voltar e tocar de novo".
341. no iPhone, nada de ler o canvas de volta (getImageData) no meio do play — com vídeo 4K HEVC prende a página por mais de meio segundo; a mesma checagem que é grátis no Android custa caro no iPhone. Antes de copiar um conserto de um aparelho para o outro, conferir no 🩺 se a CAUSA é a mesma (Android: player entregando preto; iPhone: página parada).
409. no celular, player de vídeo aberto = decodificador ocupado — toda peça que abre <video> (janela de "perto", apoio, qualidade total, miniatura) entra num TETO único; projeto curto com muitos takes põe TODOS dentro da janela de segundos. No 🩺, olhar primeiro "players com endereço" e os erros de decodificação antes das emendas.
410. relatório de diagnóstico traz os AGREGADOS prontos no alto (máximos, medianas, contagem por origem) — contar à mão no texto cortado em partes esconde a causa; "tela parada" separa em uso × app ocioso sem toque.
415. (EDITOR DE VÍDEO, 17/12, auditoria) toda ação que MUDA A DURAÇÃO de um take (velocidade, congelar, cortar) mexe nos takes seguintes do mesmo jeito — sem sobrepor e sem buraco (antes 0,5× ficava por baixo do take seguinte e 2× deixava preto). O teste mede a PRÉVIA no meio do trecho E o ARQUIVO exportado (teste_video_auditoria).
417. (EDITOR DE VÍDEO, 18/12, 🩺 Android: app fechou no render e o projeto não voltou) projeto guardado no aparelho só se grava DEPOIS de terminar de abrir o que estava guardado (um guardar() no começo grava o projeto vazio por cima). Gravação importante vai "strict" e na hora em visibilitychange/pagehide e antes do render; erro de gravação nunca fica calado (aviso + 🩺). Tudo que tira takes ao abrir (mídia sumida) guarda antes uma cópia de segurança. No celular, nenhum player da prévia fica aberto durante o render (teste_video_queda).
430. (EDITOR DE VÍDEO, 22/12, 🩺 Android: banco do editor apagado 2× depois de o app cair no render) no app Android o IndexedDB pode sumir INTEIRO depois de uma queda (o localStorage fica) e o armazenamento protegido é recusado: mídia importada no celular vai para o COFRE (OPFS, fora do banco) com uma ficha .json; ao abrir, ficha sem arquivo lê do cofre e banco vazio é refeito do cofre. Take cuja mídia falta NUNCA é tirado do projeto: vira marcador "sem arquivo" com 🔗 RELIGAR (pelo nome ou um por um). Render acima de Full HD no celular pergunta antes. O teste apaga o banco e confere (teste_video_queda).
427. EDITOR DE VÍDEO — MÁSCARA QUE SEGUE O OBJETO (22/12): o rastreio da máscara é de ÁREA (`BWRastreio.analisar(m, {modo: "area", inicio: {t, x, y, w, h}})`:
  Lucas–Kanade em pirâmide + Median Flow + retrato 16×16), não o de ponto. Lições: (a) Median Flow puro GRUDA no que entra na frente (os pontos do
  obstáculo parado viram maioria e a mediana vai a zero) — sempre conferir a caixa contra o retrato do objeto e declarar PERDIDO; (b) perdido não é
  "fica parado": segue na velocidade mediana dos últimos quadros bons e procura o retrato em volta; (c) quadro perdido vai como `null` e o `preencher`
  liga os vizinhos — nunca gravar posição inventada com `ok = 1`; (d) com o rastreio ligado, todo gesto na prévia começa por `selRebase(c)` (senão o
  tamanho/giro do rastreio entra duas vezes e a máscara salta); (e) `pts` tem 5 valores só no modo área ([x, y, tamanho, achou, giro]); o de ponto
  continua com 4 — quem lê usa `BWRastreio.em()`; (f) teste de rastreio usa VÍDEO DE VERDADE com valor conhecido (posição, tamanho, giro) e clica no
  ÚLTIMO item da biblioteca (o primeiro é o vídeo do cenário anterior). Teste: `teste_video_mascara_rastreio.py`.
428. EDITOR DE VÍDEO — ROSTO E MÃO NO RASTREIO (22/12): (a) o Hand Landmarker do MediaPipe devolve `visibility = 0` em TODOS os pontos (só o de corpo
  preenche) — filtrar a mão por visibilidade fazia ela NUNCA ser achada, e o teste não via porque o detector falso respondia 1; (b) detector falso de
  teste imita o FORMATO REAL da biblioteca (mesmos campos e valores) e traz sempre DUAS pessoas, a errada primeiro; (c) a máscara passa `inicio` e segue
  a pessoa/mão mais perto dela, da agulha para a frente e para trás; longe demais do último lugar = perdeu, não pula para outra pessoa; (d) tamanho do
  rosto não se mede pelos ombros (somem atrás de púlpito, livro ou fora do quadro): orelhas e olhos-boca; (e) distância entre pontos em fração da
  imagem sempre corrige largura/altura. Modelo novo de IA só é "provado" rodando o modelo de verdade. Teste: `teste_video_mascara_rosto_mao.py`.
429. EDITOR DE VÍDEO — PEÇA DE IA QUE RODA NO APARELHO (22/12): (a) o arquivo da peça (.wasm) é lido SÓ pelo módulo dela (`ve-voz-worklet.js` →
  `BWVoz.baixar()`), com um pedido de leitura ao próprio site; `video-editor.js` continua sem `fetch` (vigia); (b) efeito com ATRASO próprio (a limpeza de
  voz atrasa 34,5 ms) adianta a fonte na mesma conta no arquivo exportado, e o teste mede o atraso no ARQUIVO; (c) nível novo não muda o número dos
  antigos: ruído 1–3 = filtro simples de sempre, 4–6 = IA, para projeto antigo soar igual; (d) recorte de pessoa usa a CONFIANÇA do modelo, não a
  categoria (categoria = borda dura e auréola); na placa, o 1º quadro é comparado com o processador e, se discordar, vale o processador; (e) formato novo
  guardado no aparelho sempre continua lendo o antigo. Testes: `teste_video_voz_ia.py`, `teste_video_recorte_placa.py`.
430. (22/12/2026, prints do dono) **EDITOR DE FOTOS: opção cortada ou empurrada para fora da tela no celular.** (a) A classe que quebra a linha do texto
  longo (`longa`) era posta DEPOIS de o painel ser fatiado em grupos: o texto ficava numa linha só e levava os botões embora. Marcar ANTES de fatiar; dica
  longa vai para o ⓘ e aviso de estado ("Revelado do sensor") fica curto e à vista. (b) CANVAS, TEXTAREA e o bloco de giro nunca dentro da fila que rola:
  vão embaixo, na largura toda. (c) Botão principal vem primeiro. (d) RECORTE POR COR: na borda a foto mistura fundo e pessoa e a mistura fica longe da cor
  escolhida (ouro com verde = fio amarelo-limão); limpar pela VIZINHANÇA do que saiu, não só pela distância da cor. (e) Conta por pixel ao arrastar barra:
  calcular pequeno e refazer inteiro ao soltar. Teste: `teste_fotos_recorte.py` (varre todos os grupos, 390 px).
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
434. (22/12/2026, 🩺 Android v138: IMG_3694.MOV do iPhone saiu virado na vertical só no arquivo, sem nada no registro) **CONFERÊNCIA NÃO PODE DESISTIR CALADA.** (a) Toda rede de
  segurança que compara imagens tem TRÊS respostas: certo, errado e "não sei"; "não sei" tenta outra prova e vai para o 🩺 (antes "não sei" virava "está certo"). (b) Comparar sem depender do
  brilho (tirar a média e dividir pela variação): HDR do iPhone × cópia comum e cena escura enganavam a régua fixa. (c) Conferir o quadro pelo MESMO caminho do render (canvas do tamanho real),
  não só pelo canvas pequeno de leitura. (d) O resultado vale por ARQUIVO: cópia nova do take confere de novo. (e) Provas do render: original em 3 instantes → capa da importação → a própria
  cópia. Pergunta de tamanho no 4K do celular foi TIRADA pelo dono: o tamanho escolhido é o que sai. Teste: `teste_video_virado_iphone.py`.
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
437. **LANÇAMENTOS: COMPRA NO CARTÃO (22/12, dono: "tipo de lançamento de compra com data, valor, divisão em parcelas").** (a) Cada parcela é um lançamento comum
     (casa_orcamento, neg_fluxo ou gasto do evento) na data em que a FATURA vence; a compra mora no campo `cc` {id,n,de,total,compra,desc,cartao,fecha,vence,ini}. Nenhuma chave nova:
     os cartões saem das próprias compras, separados por ambiente. (b) Centavos: as primeiras parcelas levam a sobra e a soma dá o total. Dia 31 em mês curto = último dia.
     (c) Alterar refaz a compra inteira, mas não traz de volta parcela excluída; se falhar no meio, volta como estava. (d) Nunca guardar número de cartão (o apelido descarta).
     (e) Não lançar também o pagamento da fatura (conta duas vezes). (f) Teste com data fixa: função em add_init_script precisa ser CHAMADA ("(" + f + ")()"); sem isso o
     teste_conferencia_pj só passava em novembro. `label{display:block}` vence o hidden: precisa de `label[hidden]{display:none}`. Teste: teste_lancamentos_cartao.py.
438. **ASSISTENTE QUE PESQUISA E LANÇA COMPRA NO CARTÃO (22/12, dono: "pesquisas científicas", "aumente a capacidade dele de obter informações", "libere tudo").** (a) Pesquisa = Edge Function
     `bw-pesquisa` (ciencia: Europe PMC + OpenAlex + Crossref; web: web_search do Claude, reserva Wikipédia). As FONTES vêm sempre da busca, nunca do texto da IA; marca [n] que não existe e link
     escrito pela IA são tirados; estudo retratado fica fora. Só a PERGUNTA sai do aparelho. (b) FREE e PRO; cada pesquisa conta 3 pedidos no limite do dia e entra no teto do mês da bw-ia.
     (c) Bases externas só pelo servidor: o connect-src das páginas bloqueia, e é para continuar assim. (d) Compra: as contas moram em `assets/bw-cartao.js`, usadas pelos Lançamentos E pelo
     assistente; nunca copiar. (e) `extenso()` troca "uma" por 1: tirar o artigo antes de procurar valor ("comprei UMA TV de 2 mil" virava R$ 1). Testes: teste_agente_pesquisa_cartao.py e teste_bw_pesquisa.mjs.
439. **RESPOSTA DO ASSISTENTE EM PDF e OLHO × PREÇO PÚBLICO (22/12, dono: "faça uma pesquisa e gere um arquivo de texto pdf").** (a) `assets/bw-resposta-pdf.js` (pdfMake, carregado só na hora, tudo no
     aparelho): botão 📄 PDF, "… e gera um PDF" e "transforma em PDF" (a última resposta, sem pesquisar de novo). A palavra PDF sai do pedido antes da busca; "me lembra de mandar o pdf" continua tarefa.
     (b) iPhone: navigator.share depois de uma espera longa dá NotAllowedError → o arquivo fica guardado e o próximo toque compartilha na hora. (c) O olho de privacidade tapava os R$ da PESQUISA:
     conteúdo público leva a classe `bwg-pub` (layout.js não mexe). (d) O fechar.py NÃO sobe o ?v= de script carregado por outro .js (bw-agente no layout.js): conferir à mão. Teste: teste_agente_pesquisa_cartao.py.
440. (23/12/2026, dono no app Android: take do iPhone virava e desvirava na linha do tempo e saía de cabeça para baixo no arquivo, com o 🩺 dizendo "em pé") **WEBGL × ImageBitmap: O `UNPACK_FLIP_Y`
  É IGNORADO.** Quadro do motor (ImageBitmap) em `texImage2D` entra virado na vertical; `<video>`, foto e canvas entram certos — por isso o mesmo take vira parado e desvira tocando. (a) Todo
  `texImage2D` de fonte externa no editor passa por `semBitmap()` (bw-cor, bw-cor-nos, bw-chroma). (b) Imagem errada só num take: olhar primeiro o que ele TEM de diferente (cor, chroma, máscara),
  antes de culpar o arquivo, o codec ou o aparelho; o 🩺 agora escreve isso na linha do take. (c) Teste de cor, efeito ou máscara usa take SEM simetria e confere a posição parado, tocando e no
  ARQUIVO. A v139 (regra 434) mexeu na conferência do motor, que não era a causa. Teste: `teste_video_cor_virada.py`.
441. LEITOR DE PDF (23/12, dono: "o nosso sistema consegue servir de leitor padrão?"; assets/pdf-ler.js, aba 📖 LER): (a) barra GRUDADA no topo cobre o que o
     scrollIntoView acabou de mostrar (a ocorrência da busca ficava escondida embaixo dela) — depois de rolar, descontar a altura da barra e, na busca,
     centralizar a MARCA, não a página; (b) pdf.js 4 não tem mais `convertToViewportRectangle` (usar `convertToViewportPoint` nos dois cantos) — o erro
     só aparecia ao buscar; (c) no celular o cartão da página deixa a folha com 70% da tela: leitor abre em TELA CHEIA quando a tela tem menos de 700 px;
     (d) PDF grande: desenhar só as páginas perto da tela e SOLTAR as distantes (canvas.width = 0), senão o celular derruba a página; (e) folha deitada no
     meio do documento: a largura da tela vale para a 1ª página e o quadro rola para o lado (com centro por flex a parte esquerda ficava inalcançável);
     (f) a senha do PDF é usada na hora e o campo é limpo — nunca guardar. PDF de fora entra por `__pdfLer.abrir(arquivo)` (auto: teste_pdf_ler.py, vigia 7.8y2).
442. (23/12/2026, dono: "crie uma regra de testes com aplicações de efeitos, cor e etc nos takes e áudio para tentar identificar anomalias deste tipo") **EDITOR DE VÍDEO — MATRIZ DE FERRAMENTAS ×
  TAKES × ÁUDIO.** `docs/testes/teste_video_matriz.py` liga cada ferramenta num take sem simetria e compara o mesmo instante TOCANDO, PARADO e no ARQUIVO; no som, compara o play com o arquivo.
  (a) Toda entrega do editor que mexe em imagem ou som roda `--rapido`; mudou motor, cor, transição, som ou render = matriz inteira. Entra no fechamento junto com `teste_video.py`. (b) Ferramenta
  nova (efeito, cor, forma, transição, som) = caso novo na matriz NO MESMO DIA, sozinha e combinada com cor. (c) Vermelho não se resolve afrouxando a régua: primeiro ver o quadro dos três lugares; só
  é falso alarme com a causa escrita ao lado do ajuste. (d) Teste novo para um bug só vale depois de REPROVAR no código velho (`git worktree` da versão anterior + `RAIZ_TESTE=<pasta>`). (e) Ela não
  substitui celular de verdade nem cobre iPhone, HEVC, foto como take, tela dividida, transição entre camadas, recorte por IA, textos e motions: dizer isso no relatório. (f) Primeiro achado (v141): take que SAI na transição
  tem player só de som no PC e ficava PRETO com a agulha parada — quem desenha take fora da vez pede o quadro ao motor (`quadroSaida`), nunca só ao player.
445. ABERTURA DAS FERRAMENTAS (23/12/2026 22h45, dono com vídeo do Xiaomi: "carrega bugado versões antigas e depois abre a versão nova"; assets/modos.js):
  o HTML de base de cada ferramenta aparecia cru por 2–3 s no celular (sem menu, com textos antigos) até o código da página reescrevê-lo — parecia "versão velha".
  (a) Cortina no `modos.js` (que toda página carrega no <head>): `html.bw-abrindo body{visibility:hidden}` até o DOMContentLoaded + 1 quadro, trava de 7 s, volta do
  histórico abre na hora. `opacity:0` + `pointer-events:none`, nunca `display` nem `visibility` (com `visibility:hidden` o navegador não baixa a fonte do texto escondido: ela chegava depois de a
  cortina abrir, a página redesenhava atrasada e um teste de toque passou a falhar 1 em 4 — achado na mesma noite). (b) HTML de base de página nova = só o que continua valendo depois do
  código; texto provisório não. (c) Régua: `docs/testes/medir_desempenho.py` (peso, tarefas longas e o que roda com a página parada/escondida) e `teste_abertura.py`.
  (d) Relógio ou laço de desenho só existe enquanto há o que mostrar: liga quando começa, desliga quando acaba e com a tela escondida (achados: roda da página principal a
  60 q/s parada; estado do ao vivo 4×/s sem transmitir).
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
450. **Foto grande guardada entra REDUZIDA e preparada fora da tela — `createImageBitmap(blob, {resizeWidth|resizeHeight})`, nunca do `<img>` (24/12/2026, medição pedida pelo dono depois da
  regra 449: Álbum 3D com 18 fotos de 12 MP abria em ~12 s; Telas em movimento só +0,6 s).** Desenhar a foto inteira no canvas faz o aparelho abri-la em tamanho cheio NO MEIO do desenho
  (aparecia como `restore` no medidor); `createImageBitmap(<img>, …)` abre do mesmo jeito, travando a tela — só a partir do ARQUIVO (blob) o trabalho sai da frente. Pedir UM lado só (a
  proporção vem da foto) e, se a imagem voltar deitada ao contrário do `<img>` (orientação da câmera ignorada), ficar com o `<img>`. Uma por vez (fila), `m.el` vazio até chegar, redesenho
  agrupado, e o GERAR VÍDEO espera a fila. Medidor: `docs/testes/medir_abertura_midia.py`; teste: `teste_album_abertura.py` (12 fotos de 12 MP: 2,4 s). NÃO medido: ferramentas que só leem a
  lista de projetos na abertura (motion, 3D, reels, criador, press kit, gravador). Área: álbum 3D.
451. **Botão na cor de destaque: fundo `--m-dest` SEMPRE com letra `--m-tinta`; letra NA cor de destaque usa `--m-dest-txt` (25/12/2026, dono no iPhone: "texto não aparece" na página de conteúdos, modo
  PRETO E BRANCO).** O botão novo usava o destaque no fundo e `#111` fixo na letra: preto sobre preto. Medindo os 37 modos em 5 páginas apareceram 49 casos ilegíveis: o próprio modo escolhia letra
  branca sobre verde/laranja/rosa claros (agora `tintaDe` em modos.js exige 3:1), rótulo colorido pequeno sobre branco (usar `--ct`, que escurece no fundo claro), letra na cor do destaque sobre fundo
  claro (`--m-dest-txt`, 4,6:1), texto do menu na cor da 2ª marca (`--m-menu-dest`). Página fora dos painéis NÃO usa a classe `.hero` (os modos de vidro põem moldura nela). Página de visitante nova
  entra em `PAGS` do `docs/testes/teste_contraste_paginas_publicas.py`, que mede contraste, corte e quebra em todos os modos, 390 e 1280 px. Área: visual e modos.
452. EXPORTAR DO EDITOR DE FOTOS (26/12, dono: "faça uma janela igual a do vídeo"; "salvar dá a entender que vai salvar o projeto"): botão que gera ARQUIVO se chama EXPORTAR; SALVAR fica para projeto e preset. A janela, a barra e a tela FOTO PRONTA moram em assets/fotos-exportar.js (BWFotoExp), que só recebe o que precisa do editor e não envia nada. GALERIA: app Android só com BWGaleriaNativa.versao() >= 2 (a 1 gravaria foto com tipo de vídeo); no celular cada foto vai SOLTA, nunca em ZIP; iPhone não deixa gravar em Fotos sem toque: a folha do sistema abre sozinha logo depois do EXPORTAR e o botão SALVAR FOTO fica de reserva. "Sem perda" = tamanho ORIGINAL da foto (o antigo MÁXIMA parava em 4096 px), com o teto do aparelho escrito na janela. PNG FUNDO TRANSPARENTE vale só para o arquivo: troca o fundo na hora de gerar e devolve no finally. 👁 do celular fica embaixo, à direita, preso ao topo dos controles abertos (olhoEmbaixo) (auto: teste_fotos_exportar.py).
453. **Erro num `<link>` do nosso CSS nem sempre é defeito nosso; e "revoke … from public" não tira do visitante (27/12/2026, revisão de segurança pedida pelo dono: "corrija e sane tudo").** (a) O
  `brightway.css` tem `@import` de fonte do Google: com a fonte bloqueada (bloqueador de anúncio, rede de empresa) o Chrome dispara `error` no `<link>` inteiro, o `bwSocorro` (regra 448) recarregava a
  página 2 vezes e o link de ESQUECI A SENHA, que vive só na memória, se perdia ("o link venceu"). Agora o socorro ignora CSS que carregou (`a.sheet.cssRules.length`) e nunca recarrega com `__bwRec`.
  Quem achou foi o `teste_login_senha.py`: ele não estava na lista de testes da entrega que criou o socorro. Mudou algo que entra em TODA página → rodar também o teste de login. (b) No Supabase a
  permissão das funções é dada DIRETO ao `anon`: para fechar, escrever `from public, anon`. Vigia 7.11. Área: login e segurança; Supabase.
454. **Verificação em duas etapas (login, 27/12).** (a) O QR que o Supabase devolve é um SVG cru: um "#" de cor corta a imagem no `src`. Sempre recodificar com `encodeURIComponent` a partir do `<svg`. (b) Senha certa NÃO é login completo: todo caminho que entra (senha, volta do Google, link de nova senha, volta do app) passa por `auth.faltaCodigo()` antes de seguir, e o `bw-sync.js` não conta como logada a sessão que ainda espera o código. Caminho novo de entrada = mesma checagem. (c) Desistir na tela do código sai só deste aparelho (`scope: local`). Teste: `teste_duas_etapas.py`.
456. **Direct por palavra: o prazo de 7 dias é do COMENTÁRIO, não do post (27/12/2026, dono: a palavra parou de responder).** A `bw-ig-direct` só lia os 12 posts mais novos e com menos de 7 dias: a regra seguia "ativa" e ninguém era respondido. Post com regra própria ativa continua sendo lido (só a regra dele), com páginas de posts e de comentários; e quem a conta já respondeu em público (Muse ou dono) não recebe direct de novo. Teste sem enviar nada: `node docs/testes/teste_ig_rodada.mjs`. Área: Instagram e direct.
457. **Teste que cria arquivo na pasta pública limpa com `atexit`, não na última linha (27/12/2026, aula Escudo).** O `teste_materiais.py` caiu no meio e deixou `materiais/co-1.pdf` e `materiais/guia-pedidos.pdf` falsos, que
  entraram no commit pelo `git add -A`; foram vistos no `git status` antes do push. Agora o teste apaga mesmo se cair, e o vigia recusa PDF/ZIP com menos de 2 KB e item da lista sem arquivo. Material com
  mais de um arquivo = campo `kit` (ZIP) na lista; o PDF solto continua em `pdf`. Área: Academia e materiais; testes.
458. **Galeria da Academia usa a capa REAL do post, nunca uma nova (27/12/2026, dono: "as capas devem corresponder às do Instagram", "não é para gerar novas capas").** Antes de desenhar qualquer imagem para algo que já foi publicado,
  procurar a arte usada: Drive da equipe e o perfil @bwhubpro. A capa que vale é a que está NO AR (a do JSON no Drive era outra). Arquivo em `materiais/capas/<id>.webp`, 720 x 1280; nada escrito por cima da capa (selo e ⬇ ficam embaixo). Na tela ela é um BOTÃO QUADRADO com cantos redondos e sombra (dono, 21h47), e `foco` diz a altura do recorte para o título não ser cortado.
  Prefixo das classes: `bwcp-` (`bwg-` já é do robô). Teste: `teste_materiais.py` confere capa de todo item. Área: Academia e materiais.

## Pendências abertas (42)

- [ ] (17/12) Android: fechar e abrir o app (versão 124), mesmo projeto, 🩺 ligado: parar em cima de um take do WhatsApp (ver se está em pé), EXPORTAR e mandar o relatório + o vídeo. (17/12 12:09, dono: o som fora do lugar e os takes sobrepostos foram movimento dele na linha do tempo — não é defeito.)
- [ ] (23/12 09:05) GRAVADOR DE TELA NO ANDROID — 1ª etapa PRONTA para o dono testar: baixar no celular downloads/BW-Android-tela.apk ("BW Tela (BETA)", instala ao lado do BW da loja), Marketing → GRAVADOR DE TELA → GRAVAR TELA (com e sem microfone), parar pelo botão e pelo aviso, conferir o vídeo em Movies/Brightway. Deu problema → 🩺. FALTA: (1) teste em aparelho real; (2) som interno do aparelho (AudioPlaybackCapture + mistura com o microfone); (3) só depois de aprovado: levar o serviço e as permissões para a versão da loja e fazer a DECLARAÇÃO de serviço em primeiro plano no Play Console com vídeo de demonstração (o Play só mostra o formulário quando chega um .aab com a permissão; a partir daí nenhuma versão passa sem a declaração). Apk de teste novo: commit com [tela] na mensagem. Desligar o PC do dono pelo Claude não deu (o menu Iniciar não aparece para o controle de tela).
- [ ] (23/12) 🩺 DIAGNÓSTICO GERAL: dono ligar no celular (☰ → Enviar feedback → 🩺 GRAVAR DIAGNÓSTICO DESTA TELA) no editor de fotos ou na colagem, usar, tocar em 📌 MARCAR e PARAR E ENVIAR; dizer se a pílula atrapalha algum botão e se quer a filmagem da tela no PC. Pedido ao projeto do editor de vídeo (conferir o quadro FINAL depois da cor no 🩺 dele) entregue ao dono para colar lá.
- [ ] (16/12 09:30) SOM COMO RELÓGIO: dono fechar e abrir o app Android (versão 121), dar PLAY pelas emendas com 🩺 e mandar o relatório (linha "Som como relógio"); dizer se o som nas emendas ficou liso. Se piorar: ⋯ não tem botão ainda — avisar o Claude (desliga por ui_ve_somrel).
- [ ] (16/12) EDITOR NO CELULAR: dono escolher por onde seguir no plano do ESTUDO-EDITORES-ABERTOS (B player por arquivo · C som agendado · D prévia pelo motor na cópia leve · E prévia nativa no app Android); antes, mandar o 🩺 da v120 (agora com PLACAR).
- [ ] (15/12 23:55) Android: ↻ ATUALIZAR (versão 120), mesmo projeto, 🩺 ligado uns 3–5 min (play, parar, arrastar), PARAR E ENVIAR; dizer o que mais deu problema fora do editor de vídeo. As 5 paradas de 8–28 s do relatório: dizer o que estava fazendo (seletor de arquivos? outro app?).
- [ ] (14/12 15:10) iPhone: fechar e abrir o app (versão 117), 🩺 ligado, PLAY pelas emendas até ouvir o som errado, PARAR E ENVIAR (linhas "som na emenda…"); se der, mandar também uma gravação de tela COM SOM.
- [ ] (14/12) iPhone: fechar e abrir o app, testar Motion (Itens, Efeitos, Biblioteca, Motions prontos, Projeto). TRANSIÇÕES: dono dizer o que acontece (trava, pisca, som) e em qual transição; mandar novo 🩺 (agora lista a transição).
- [ ] (11/12) FIXOS RENOVADOS SOZINHOS: dono (ou a gestão da casa) abrir Contas a pagar e conferir que os fixos têm os 6 próximos meses; conferir teste_conferencia_pj (6 falhas antigas).
- [ ] (04/12 10:15) iPhone: fechar e abrir o app (versão 96), abrir o projeto, tocar em ▶ — aceitar "Preparar agora" (deixar a tela aberta até terminar), depois PLAY pelas emendas com 🩺 e mandar o relatório (linhas "depois da emenda…").
- [ ] (04/12 11:30) iPhone: fechar e abrir o app (versão 94), 🩺 ligado, tocar pelas emendas, VOLTAR a agulha e tocar a mesma emenda de novo 2–3 vezes; mandar o relatório.
- [ ] (04/12 10:10) iPhone: fechar e abrir o app (versão 92) — os .MOV voltam a tocar com som; aparece PREPARANDO OS TAKES para refazer as cópias com som (pode PULAR). Depois PLAY pelas emendas com 🩺 para conferir o blackout.
- [ ] (04/12 09:40) Android: ↻ ATUALIZAR (versão 91), PLAY pelas emendas com 🩺 e mandar o relatório DO ANDROID (o último anexo era do iPhone). iPhone: fechar e abrir o app (versão 91), ⚡ refazer a cópia de 1–2 takes e conferir se saiu COM som.
- [ ] (04/12 09:10) Android e iPhone: ↻ ATUALIZAR (versão 90). Android: importar de novo os takes "não achados"; PLAY pelas emendas com 🩺 e mandar o relatório (procurar "quadro(s) PRETO(S)"). Testar a janela de entrada (Novo projeto, Projetos, Mídia). Claude: manual, tutorial e pacote do app do PC com a janela de projetos.
- [ ] (04/12 08:40) iPhone: fechar e abrir o app (versão 89), ⚡ refazer a cópia de 1–2 takes, PLAY pelas emendas com 🩺 e mandar o relatório (traz "cópia de …: SEM SOM — motivo" se ainda faltar som). Android: versão 89, conferir que as emendas seguem boas.
- [ ] (04/12 08:10) Android e iPhone: ↻ ATUALIZAR (versão 88), PLAY pelas emendas com 🩺 e dizer se o "blackout" rápido sumiu (linhas "emenda em…" devem dizer "já andando ao entrar sim").
- [ ] (04/12 07:40) Android e iPhone: ↻ ATUALIZAR (versão 87), abrir o MESMO projeto (as emendas se colam sozinhas), PLAY pelas emendas com 🩺 e dizer se o atraso e o som forte diminuíram. iPhone: o trecho preto em 1:32–1:36 do vídeo exportado é do arquivo de origem?
- [ ] (04/12 00:05, dono: "deixe anotado, amanhã continuamos") RETOMAR: (1) ler os 🩺 do app Android novo (cópia nativa: tempo por take, se o play engasga enquanto ela roda → se sim, fazer a cópia esperar o play) e do Safari/Chrome na v86 (tela PREPARANDO OS TAKES); (2) conferir se o apagão na emenda sumiu (v85); (3) iPhone: quadros de 60–100 ms o tempo todo no play (custo de desenho, ainda não investigado); (4) atrasados: manual, pacote do app do PC e .exe com as mudanças de 03–04/12.
- [ ] (04/12) APP ANDROID: instalar o .apk novo (Downloads), importar takes 4K/HEVC no editor de vídeo e ver o ícone ⚡ % no canto; dar play e mandar o 🩺 (as notas da cópia dizem "feita pelo Android em N s" ou o motivo). Safari/Chrome do celular (versão 86): importar e ver a tela PREPARANDO OS TAKES.
- [ ] (03/12 23:55) Android e iPhone: ↻ ATUALIZAR (versão 85), PLAY pelas emendas com 🩺 e dizer se o apagão sumiu. Cópia leve: só manual (⚡) no celular.
- [ ] (03/12 23:30) Android e iPhone: ↻ ATUALIZAR (versão 84), importar/abrir o projeto e continuar editando — o selo ⚡ da cópia aparece e os takes viram "COM proxy" sozinhos; depois PLAY pelas emendas com 🩺 e mandar o relatório.
- [ ] (03/12 23:05) Android e iPhone: ↻ ATUALIZAR (versão 83), 🩺 ligado, PLAY pelas emendas e mandar o relatório. Decidir: cópia leve automática dos takes pesados no celular ao importar (tira as travadas que sobram).
- [ ] (03/12 22:45) Android: ↻ ATUALIZAR (versão 82) e ouvir as emendas no play. iPhone: versão 82, exportar de novo (deve passar sem "codificador caiu") e mandar o 🩺.
- [ ] (03/12 22:35) iPhone: fechar e abrir o app (versão 81), EXPORTAR com 🩺 ligado e só depois PARAR E ENVIAR — o registro mostra "um quadro por vez" e em qual receita passou ou caiu.
- [ ] (03/12 22:15) Android e iPhone: ↻ ATUALIZAR (versão 80), play pelas emendas 2–3 vezes (a antecedência se ajusta a cada passagem) e mandar o 🩺; iPhone: EXPORTAR e só depois PARAR E ENVIAR.
- [ ] (03/12 22:00) iPhone e Android: ↻ ATUALIZAR (versão 79), 🩺 ligado, PLAY pelas emendas, EXPORTAR e só depois ■ PARAR E ENVIAR. Conferir no registro "pelas cópias (motor)".
- [ ] (03/12 09:10) Android: ↻ ATUALIZAR (versão 78), exportar o mesmo projeto com os .MOV do iPhone e dizer quanto levou (preparo + render); mandar o 🩺 depois do render.
- [ ] (03/12 08:10) iPhone: ↻ ATUALIZAR (versão 76), 🩺 ligado, PLAY pelas emendas, aplicar uma transição e tocar, EXPORTAR e SÓ DEPOIS do render tocar em ■ PARAR E ENVIAR (o relatório precisa trazer o "ÚLTIMO RENDER" com as linhas "codificador caiu…", se houver).
- [ ] (03/12 00:20) iPhone: ↻ ATUALIZAR (versão 75), 🩺 ligado, PLAY pelas emendas e mandar o relatório (linhas "emenda em…"); EXPORTAR e dizer se a tela de render ficou como queria.
- [ ] (02/12 23:40) iPhone: ↻ ATUALIZAR (versão 74), 🩺 ligado, dar PLAY pelas emendas e EXPORTAR; mandar o relatório (agora traz "Emendas (iPhone)" e "ÚLTIMO RENDER"). Dizer se o engasgo é no play do editor ou no vídeo pronto.
- [ ] (02/12 16:58, dono: "depois testamos") DEPURAÇÃO USB DO XIAOMI MI 11T PRO: o PC enxerga o aparelho em chrome://inspect mas fica "Offline — Pending authentication" (o celular não mostra a janela "Permitir depuração USB?", mesmo revogando autorizações e reconectando). Tentar depois: ligar "Depuração USB (Configurações de segurança)" com conta Mi logada e chip, modo USB "Só carregar". NÃO é necessário para o editor: o caminho é o 🩺 da versão 72. O Claude só OLHA o Chrome do PC (não clica) e chrome://inspect não abre pelas ferramentas de navegador — os cliques são do dono.
- [ ] (02/12 16:50) CELULAR: dono fazer ↻ ATUALIZAR no Android e no iPhone (versão 72), usar o MESMO projeto com 🩺 ligado e mandar os relatórios (linha "Celular: …"); dizer se o ⚡ proxy automático aparece nos takes .MOV.
- [ ] (02/12 16:00) PLAY PELO MOTOR: dono fazer ↻ ATUALIZAR no app BW (versão 71), tocar um projeto real com 🩺 ligado e mandar o relatório (linha "Play pelo motor"). Claude: take coberto não decodificar, 60p→30 no play, render de prévia, motor para AVCHD, manual + pacote do app + .exe.
- [ ] (01/12 22:50) MOTOR: dono fazer ↻ ATUALIZAR e testar no PC e no iPhone — arrastar a agulha, parar em vários pontos, emendas e EXPORTAR; mandar o 🩺 (traz a linha "Motor fora da tela"). Claude: etapa B (tocar pelo motor com som no WebAudio; miniaturas, forma de onda e proxy em fila no Worker; medidor de quadros perdidos), manual, pacote do app e .exe.
- [ ] (01/12 20:30) iPhone: ↻ ATUALIZAR, 🩺 ligado, exportar o MESMO projeto e mandar o vídeo + relatório (agora traz a linha "render: …"). Controle: abrir com o celular DEITADO e dizer o que falta.
- [ ] (01/12) VÍDEO COM TRECHO PRETO (3,9–5,4 s): dono dizer se havia um espaço vazio ali na linha do tempo; se não, ↻ ATUALIZAR, exportar de novo com 🩺 ligado e mandar o relatório (agora lista os takes).
- [ ] (01/12) iPhone: abrir o editor de vídeo, ⋯ → 🩺 Gravar diagnóstico, usar até travar (play com vários takes, arrastar, importar), ■ PARAR E ENVIAR. Claude lê o relatório em Configuração → FEEDBACK e corrige pela causa medida.
- [ ] (23/11 00:37, dono: "depois terminamos, grave o que falta") FALTA: (a) dono testar no iPhone — ＋ IMPORTAR/＋ abrindo a galeria, .MOV da câmera sem ⚠
      (importar de novo), rebote (dizer em qual parte ainda quica), folha MÍDIA vazia, pinça na prévia, layout de app, rastreio com mão/corpo reais;
      (b) dono testar no PC — laço de vários takes e avisos pequenos; (c) Claude — manual do usuário (Testes e soluções, editor de fotos no dedo, máscara por
      seleção, rastreio/elementos, laço), METODOS.md, pacote do app BW (VERSAO, cópia sem internet, novidades, tutorial) e, depois, o dono gera o .exe;
      (d) rodar docs/testes/teste_testes.py e teste_video_app.py inteiros (não terminaram na última rodada).
- [ ] (18/12, Claude · EDITOR) APP ANDROID (.apk), da PLATAFORMA: quando a WebView cai por falta de memória (onRenderProcessGone) o app fecha inteiro. Tratar onRenderProcessGone → retornar true e recarregar a página (o editor reabre o projeto guardado e avisa a queda). Pedido vindo do 🩺 de 18/12 (render no Android).
- [ ] (22/12) EDITOR: `teste_video_rastreio.py` (rastreio de elementos) falha em "o fogo aparece na prévia" desde antes da máscara que segue — atualizar o teste ao painel atual (projeto do Editor).
- [ ] (22/12, Claude · EDITOR) TESTES: no Windows falham `teste_video_virado`, `_vivo`, `_takes` (selo HEVC) e, às vezes, `teste_mascara` (espaços do modelo não voltam ao recarregar) — já falhavam na v136; ver se é o teste ou o editor.
- [ ] (22/12, Claude · EDITOR) APP ANDROID (.apk), da PLATAFORMA: no onRenderProcessGone (BwClient.java), antes do recreate(), guardar o motivo da queda (detail.didCrash() e detail.rendererPriorityAtExit(); falta de memória = didCrash false) e entregar à página (ex.: localStorage via evaluateJavascript na volta, chave ui_ve_queda_nativa) para o 🩺 do editor dizer se foi memória ou falha. Pedido vindo do 🩺 de 22/12 (render 4K no Android, banco do editor apagado de novo).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 23/12/2026 22:57 · Claude: Claude (dono, com vídeo do Xiaomi: 'carrega bugado versões antigas e depois abre a versão nova… teste de otimização do app'): ABERTURA — cortina no modos.js: o HTML de base das ferramentas não aparece mais cru (era a 'versão antiga' de 2–3 s); fica um sinal de carregando até o código da página rodar, com trava de 7 s. DESEMPENHO medido nas 84 páginas (medir_desempenho.py novo): roda da página principal parada deixa de desenhar a 60 q/s (20/s, zero escondida); relógio do ao vivo do REC BW só transmitindo. teste_abertura.py novo (10 páginas em rede lenta, 0 quadro cru). Regra 445. Relatório com achados e 3 propostas que esperam o 'sim' (sw.js cache primeiro para arquivo com ?v=, modelos da colagem sob demanda, assistente depois da abertura): docs/relatorios-area/2026-12-23-plataforma-desempenho-abertura.md. NÃO provado: aparelho do dono.
- 24/12/2026 00:43 · Claude: Claude (dono no iPhone, com 4 telas: 'tá quebrando a parte de exportar no app foto colagem… revise e corrija'): FOTO COLAGEM — a janela BAIXAR A COLAGEM rolava de lado e cortava os botões (PNG/JPG/PDF/COMPARTILHAR, MANDAR PARA A LINHA DO TEMPO, ARQUIVO INTERATIVO) no celular: a regra que tira a quebra de linha das faixas de ferramentas pegava também a janela. Agora, dentro da janela, as linhas quebram e nada rola para o lado. Teste novo no teste_colagem_celular (reprova no código antigo). NÃO provado: iPhone de verdade (aqui não há Safari; só Chrome com tela de iPhone).
- 24/12/2026 07:34 · Claude: Claude (dono no iPhone: 'no app ainda fica tela preta, ele abre no link como site'): SOCORRO dentro de toda página — o app instalado guarda service worker próprio e, com ele estragado, o código que pediria a versão nova nunca chegava. Agora a própria página pede o sw.js novo a cada abertura e, se um .js/.css com versão falhar com internet, tira o service worker e o guarda-volumes de código e recarrega sozinha (máx. 2). Posto pelo seguranca-paginas.py em todas as páginas. teste_sw.py: service worker estragado de propósito → a página abre sozinha (reprova sem o trecho). Regra 448. NÃO provado: Safari/iPhone de verdade (aqui não há WebKit).
- 24/12/2026 08:21 · Claude: Claude (dono: 'sim' a medir as outras ferramentas com mídia guardada): medidor novo (medir_abertura_midia.py — 18 fotos de 12 MP, processador 4× mais lento). Foto colagem +0,2 s (já corrigida); Telas em movimento +0,6 s; ÁLBUM 3D +10 s → corrigido: cada foto guardada entra reduzida (maior lado 1600) e preparada fora da tela, uma por vez, o cartão fica vazio até ela chegar e o GERAR VÍDEO espera; abertura medida em 2,4–3,4 s. teste_album_abertura.py novo. Regra 450. NÃO medido: ferramentas que só leem listas na abertura e o editor de vídeo (é do projeto do Editor). NÃO provado: aparelhos do dono.
- 25/12/2026 19:39 · Claude: BW ACADEMIA: em materiais.html e academia.html (e aulas) a ordem agora é vídeo de boas-vindas, bloco do app e só então materiais/aulas (assets/bw-boasvindas.js/css). Pedido e ok do dono. teste_materiais ajustado, não rodado (sem Playwright no PC). sw v556.
- 25/12/2026 20:35 · Claude: Claude (dono no iPhone, com tela: página de conteúdos com botão preto sem letra, 'conserte a parte preta', 'texto não aparece', 'revise os modelos e veja se os textos estão sem quebra e com o fundo correto'): BOTÕES 'Tocar com som' e 'CRIAR MINHA CONTA' com a letra na cor certa do modo. Revisão medida nos 37 modos × 5 páginas públicas (Academia, Materiais, Todos os materiais, Downloads, Baixar), 390 e 1280 px: 49 casos ilegíveis → 0; sem texto cortado nem botão quebrado. Correção na raiz (modos.js: letra sobre o destaque e letra na cor do destaque sempre legíveis), rótulos coloridos no fundo claro, menu do ÍNDIGO, moldura sobrando em Downloads. teste_contraste_paginas_publicas.py novo; teste_materiais.py estava velho e foi atualizado. Regra 451. NÃO provado: aparelho do dono; as outras páginas do app não foram medidas com o teste novo.
- 26/12/2026 16:09 · Claude: Claude (dono: 'faça uma janela igual a do vídeo', foto direto na galeria, 'altere para Exportar', olho embaixo à direita, PNG fundo transparente sem perda; 'Sim' às 16h08): EDITOR DE FOTOS com janela EXPORTAR (opções, barra, FOTO PRONTA; assets/fotos-exportar.js novo), tamanho ORIGINAL, PNG FUNDO TRANSPARENTE com corte da parte vazia, 👁 no canto de baixo no celular. App Android: BwGaleria versão 2 grava foto em Pictures/Brightway (vale a partir do próximo app). Regra 452, teste_fotos_exportar.py. NÃO provado: aparelho do dono e a peça Java num Android de verdade.
- 27/12/2026 10:38 · Claude: Claude (dono viu as telas e disse 'sim', 10h35): VERIFICAÇÃO EM DUAS ETAPAS na conta. Minha conta: ligar com QR ou chave, aparelho de reserva e desligar com código. Entrar por senha, Google ou link de nova senha pede os 6 números de quem ligou; quem não ligou entra como antes. Regra 454, teste_duas_etapas.py. NÃO provado: autenticador e conta de verdade.
