# Estúdio 3D, logo 3D, palco/LED e Gerador 3D no PC (BW 3D)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Motor 3D próprio em canvas 2D (GLB/OBJ/STL, logo em relevo, maquete de palco com painéis LED e ficha de pixels), plano do projeto pela placa de vídeo, e o gerador foto→3D (Hunyuan3D-2mini) instalado no PC pelo app BW.

**Arquivos principais:** 3d.html, assets/bw3d.js, bw3d-motor.js, bw3d-plano.js, bw-reels-studio/motor/gerador3d.mjs, docs/gerador3d/

## Regras e erros já vividos nesta área (13)

124. 3D no site é MOTOR PRÓPRIO em canvas 2D (assets/bw3d-motor.js — sem biblioteca de fora, sem WebGL: funciona sem internet, no iPhone e
     dentro do BWReelsCelular.gerar com `desenhar(t,ctx)`): projeta, ordena por profundidade (pintor) e pinta cada face com luz; face virada
     para o outro lado some quando a malha é fechada (`fechado`), senão a normal é invertida para iluminar os dois lados. Limite do método:
     uma face grande pode passar à frente de faces pequenas — modelo fechado e bem exportado resolve. Leitores: GLB (sem Draco/meshopt — o
     JSON do GLB pode vir terminado em \0, tirar antes do JSON.parse; baseColorFactor é LINEAR → converter para sRGB), OBJ e STL (texto e binário).
127. Plano colado na frente de uma grade de faces (a arte em cima dos módulos de LED) entra na ordem pela profundidade do canto MAIS PERTO,
     nunca pela média — com a média, metade dos módulos fica na frente da arte.
128. Recurso que depende da MÁQUINA do usuário (placa de vídeo): ler pelo WebGL (WEBGL_debug_renderer_info) dá o NOME, nunca a VRAM —
     a memória sai de uma tabela de modelos e o usuário CONFIRMA num seletor (ui_3d_maquina), que passa a mandar; a leitura fica no módulo
     (BW3DPlano.maquina), nunca uma cópia na tela, senão recarregar volta ao valor estimado. Veredito honesto: os geradores 3D abertos rodam
     em CUDA, então placa AMD/Intel/Apple com 24 GB NÃO "aguenta" — cai em nuvem; número de VRAM de modelo de IA leva a data da conferência
     (auto: teste_3d_plano.py, vigia 7.8e).
130. IA PESADA NO PC DO USUÁRIO (app BW, motor/gerador3d.mjs): instalar é um CAMINHO de etapas gravadas em disco (estado.json), que
     RETOMA de onde parou e mostra o log real de cada comando — nunca um botão só que trava sem explicar. Tudo em ~/.bw-reels/3d (regra 104:
     a atualização do app não toca lá); nomes de repositório, modelo, subpasta e requisitos lidos na página oficial NO DIA (20/11: repo
     Tencent-Hunyuan/Hunyuan3D-2, modelo tencent/Hunyuan3D-2mini subpasta hunyuan3d-dit-v2-mini, mínimo 6 GB VRAM / 16 GB RAM / 20 GB disco,
     licença tencent-hunyuan-community que o autor NÃO libera na União Europeia — mostrar e pedir aceite ANTES de baixar). O julgamento da
     máquina é o MESMO no real e no simulado (uma função julgar()), senão o teste passa com aviso que o usuário nunca vê. Teste com os
     comandos SIMULADOS (BW3D_SIMULADO=1) conferindo o ROTEIRO gerado (modelo certo, cuda, sem rede) — o teste de verdade é no PC com placa.
132. PROGRAMA DE FORA QUE O NOSSO INSTALADOR PRECISA (Python, Git, FFmpeg): (a) a tela diz O QUE falta, (b) tem botão que instala sozinho
     pelo `winget` do Windows, e (c) o app ACHA o programa mesmo fora do PATH (procura em %LOCALAPPDATA%\Programs e Program Files, e usa o
     caminho inteiro) — a caixinha "Add python.exe to PATH" passa batido quase sempre. (d) VERSÃO TEM FAIXA, não só mínimo: o dono instalou
     o Python 3.15 e a receita ia quebrar na etapa do PyTorch (no Windows ainda não há roda de torch+torchvision com CUDA para ele) — faixa
     num lugar só (PY_FAIXA 3.10–3.13, indicado 3.12), a escolha pega a MAIS NOVA DENTRO da faixa (`py -3.13`, `py -3.12`…) e versão fora
     da faixa é recusada ANTES de baixar, dizendo que a nova pode ficar junto (ninguém precisa desinstalar). Conferir a faixa na página
     oficial do dia, nunca de memória (auto: teste-gerador3d.mjs, teste-app.mjs).
132b. LINK DE DOWNLOAD de programa de fora é o ARQUIVO exato, nunca a página geral: a página do python.org baixa sempre a versão
     MAIS NOVA (que não serve) e a busca do Windows cai na MICROSOFT STORE — o dono caiu nas duas em 20/11. A versão da Store mora em
     WindowsApps (pasta protegida): o venv nasce mas `pip install -e .` falha, então o app a RECUSA pelo caminho real do interpretador
     (`sys.executable` casando WindowsApps|PythonSoftwareFoundation.Python) e manda desinstalar. Todo achado de interpretador guarda o
     caminho real e usa ELE, não o apelido do PATH (auto: teste-gerador3d.mjs).
134. RELEVO 3D (logo) tem DOIS LADOS: a face virada para a câmera quando se olha por trás não pode sair chapada — com `doisLados`
     (padrão) a arte volta, ESPELHADA no espaço do objeto (cantos 1,0,2 em vez de 0,1,3), o que a deixa LEGÍVEL na tela, como letreiro
     impresso dos dois lados; desligado, traseira lisa na cor do material (relevo de parede). Imagem derivada (sombrear/pintar/metal) usa
     canvas PRÓPRIO cacheado, nunca o TMP, que está montando a cena.
136. Contar "quantos tons tem na tela" NUNCA pelas N cores mais comuns de uma amostragem (regra 126): varrer TODOS os pixels e usar um
     conjunto. O medidor de 4 cores a cada 97 px dizia "4 tons" tanto para o relevo quanto para a face chapada.
137. MODELO DE IA BAIXADO DO HUGGING FACE: `allow_patterns` do snapshot_download é uma ARMADILHA — o pipeline carrega mais pastas do que a
     do checkpoint principal. No Hunyuan3D-2mini o repo tem 6 pastas e eu pedi só `hunyuan3d-dit-v2-mini/*`: a instalação ia até o fim e só
     quebrava no teste de prova, com "Missing key(s) … main_image_encoder…" (faltava o VAE). Conferir a ÁRVORE do repo na página oficial antes
     de restringir, trazer o config.yaml de cada pasta, e no carregamento ter plano B entre `safetensors` e `.ckpt`. Etapa cara que já passou
     não é refeita, mas a BARATA que o teste final depende (baixar modelo, escrever roteiro) é refeita quando o teste falha — o download é
     incremental, então não repete o que já está no disco (auto: teste-gerador3d.mjs).
138. ETAPA QUE FALHA MOSTRA O MOTIVO NA CARA: faixa em cima do log com a etapa que parou, o erro e o conserto conhecido, mais COPIAR O LOG.
     Erro no fim de uma caixa rolável é erro escondido — e `log.scrollTop = scrollHeight` antes de acrescentar a linha do erro nem rola até ele.
141. BIBLIOTECA DE FORA SEM VERSÃO FIXA é armadilha: o requirements.txt do Tencent não fixa nada, o pip trouxe transformers 5.x e o
     modelo não carregou (a 5 renomeou a atenção do DINOv2; o checkpoint guarda attention.attention.query/key/value) — 8 etapas passavam e
     só o teste final quebrava. Toda receita que instala código de terceiros tem uma lista PINOS (pacote + motivo + data) aplicada DEPOIS do
     `pip install -e .` (que também sobe versão), e a etapa onde os pinos moram entra na lista do que o TENTAR DE NOVO refaz (auto:
     teste-gerador3d.mjs confere que o pino roda e que roda depois do -e .). FIXAR UM PACOTE SÓ NÃO BASTA: rebaixar o transformers rebaixa o
     huggingface_hub e o diffusers novo para de importar (ImportError resolve_revision) — o grupo que depende um do outro vai NUM comando só
     (`transformers==4.46.3 diffusers==0.31.0`, a receita do Hunyuan3D), para o pip resolver o conjunto. E o DIAGNÓSTICO na tela não pode
     mentir: o regex de rede tinha a palavra solta `resolve` e anunciou um erro de versão como "a internet caiu" → regra própria para
     ImportError e padrões de rede específicos (ConnectionError, Max retries, Failed to resolve), com teste que prova a separação.
171. ÁLBUM 3D (album3d.html + assets/album-motor.js + assets/album.js; dono: "modelos definidos, só substitui os arquivos; álbum; efeitos 3D com
     vídeo e imagem; celular e PC; biblioteca vasta"): modelo novo = UM mod({...}) com quadro(t) → peças + câmera (nunca código espalhado);
     fotos/vídeos/música só no IndexedDB bw_album (vigia). Projeção normalizada: dist muda só a perspectiva — aproximar/afastar é cam.zoom
     (A.fit). Sombra e transparência por CAMADA (source-atop + colar com a opacidade): triângulo a triângulo deixa listras nas emendas.
     Revisar TODO modelo numa folha de quadros antes de publicar (achou grade pequena, faixa bagunçada, filme sumindo). Entra também como
     botão-link nos modos do ESTÚDIO 3D (o laço de cliques dos modos só liga quem tem data-m) (auto: teste_album.py).
176. Receita que FUNCIONOU (RTX 3050 6 GB notebook, Windows, 22/11 15:49 — 9/9 etapas + teste de prova ✓): Python 3.12 do python.org (arquivo exato,
     nunca o da Microsoft Store nem o 3.15) → venv → PyTorch cu124 → git clone Tencent-Hunyuan/Hunyuan3D-2 → requirements → `pip install -e .` →
     PINOS num comando só `transformers==4.46.3 diffusers==0.31.0` → snapshot_download do tencent/Hunyuan3D-2mini com DiT + VAE + config.yaml →
     gerar.py → prova. As 6 tentativas até aqui, cada uma com a sua causa: (1) Python/Git "não achados" fora do PATH → procurar nas pastas
     padrão; (2) Python 3.15 sem roda do torch+CUDA → FAIXA 3.10–3.13; (3) Python da Store em WindowsApps → recusar pelo caminho real;
     (4) faltou o VAE (allow_patterns só do DiT) → baixar as pastas que o pipeline carrega; (5) transformers 5.x renomeou a atenção do DINOv2 →
     pino; (6) pino sozinho quebrou o diffusers (resolve_revision) e a tela disse "internet caiu" → pinar o GRUPO e separar erro de versão de
     erro de rede. O pip avisa "hy3dgen requires transformers>=4.48" e mesmo assim FUNCIONA (o aviso é do metadado; o código roda com 4.46.3) —
     não "consertar" esse aviso subindo a versão sem testar no PC. Lição geral: instalador de IA de terceiros = etapas que retomam, log real
     na tela, faixa de versão, pinos em grupo, e o teste de prova no fim é o que decide; testar só simulado aqui e o REAL no PC do dono.
     Log da instalação que deu certo: docs/gerador3d/log-acerto-2026-11-22.txt (pinos aplicados, 11 arquivos do modelo, prova OK).

## Pendências abertas (2)

- [ ] (20/11) GERADOR 3D NO MEU PC — É O TESTE REAL: dono atualizar o BW (aviso de 1.9.6), abrir o cartão GERADOR 3D NO MEU PC, conferir a
      ficha da máquina, aceitar a licença e tocar em INSTALAR. Demora (baixa ~6 GB) e ele retoma se parar. No fim, tocar em GERAR UMA PEÇA DE
      PROVA e mandar o resultado (ou o erro e o log) — aqui não há placa NVIDIA, então os comandos só foram testados simulados. Se faltar Python
      ou Git, a própria tela diz onde baixar — e a partir da 1.9.7 há o botão ⬇ INSTALAR O QUE FALTA. ATENÇÃO: Python 3.12 (o 3.15 é
      recusado: no Windows ainda não há torch+torchvision com CUDA para ele).
- [ ] (20/11) ESTÚDIO 3D: dono abrir em Marketing → Estúdio 3D no PC e no celular; testar com um modelo 3D de verdade (GLB), com a logo da BW
      (LOGO 3D → fundo transparente → PNG) e montar a maquete de um evento real (painéis, pitch) → conferir se a RESOLUÇÃO EM PIXELS bate com
      a do fornecedor do telão, gerar a PLANTA EM PDF e um vídeo do giro. Dizer o que falta (mais itens de palco? medidas em pés? treliça por metro?).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 21/11/2026 00:40 · Claude (dono: "TEM UM MONTE DE FERRAMENTAS DE MOTION, CRIAÇÕES 3D, LOGO, TELAS. SERIA POSSÍVEL UM AMBIENTE EM QUE PODEMOS TER
  TUDO ISSO NA MESMA FERRAMENTA E CADA CRIAÇÃO VOCE LEVA PARA A TIME LINE DE EDIÇÃO DE VÍDEO?" → escolheu TIMELINE NO CENTRO e TODAS AS
  FERRAMENTAS DE UMA VEZ): AMBIENTE ÚNICO. (1) Nova biblioteca `assets/bw-criacoes.js` (IndexedDB bw_criacoes): guarda a criação com capa
  feita no aparelho, a ferramenta de origem e o id do projeto; nada sai do aparelho (vigia 7.8f). (2) Botão ➜ MANDAR PARA A LINHA DO TEMPO
  ao lado de salvar no ESTÚDIO DE MOTION, TELAS EM MOVIMENTO, ESTÚDIO 3D (vídeo e PNG), CRIADOR IA, BW REELS PRO e ➜ LINHA DO TEMPO na aba
  SALVAR do EDITOR DE FOTOS — o botão é criado pelo próprio bw-criacoes.js ao lado do que já existia. (3) EDITOR DE VÍDEO virou o centro:
  caixa CRIAR PARA A LINHA DO TEMPO com os 7 atalhos (motion, telas, 3D, fotos, criador IA, reels, quadro), biblioteca mostrando de qual
  ferramenta cada criação veio e ✎ EDITAR que reabre o projeto na ferramenta de origem; o que volta TROCA NO LUGAR (clipe, cortes, efeitos e
  volume preservados). (4) As ferramentas abrem o projeto certo por ?p=ID e mostram sozinhas a barra "⟵ LINHA DO TEMPO". Bugs achados pelo
  teste: a criação entrava na linha do tempo mas não aparecia na biblioteca (faltava desenharLib); a barra de volta, injetada na .bw-shell
  (flex), virava coluna ao lado do menu e estourava a tela em 1280 px; o id "veFerr" que eu ia usar já era a barra de ferramentas do editor
  (regra 96 de novo) → veCriarLista. Teste novo docs/testes/teste_criacoes.py (24 checagens × 1280/390: guardar, entrar na linha do tempo,
  trocar no lugar sem perder efeito/volume, ✎ abrindo a ferramenta certa, barra de volta, nada para fora) 0 falhas; video, motion, telas, 3d,
  fotos e criador 0 falhas; vigia ✅. App BW 1.9.9 (cópia sem internet refeita com o site de hoje, novidades publicadas) e manual atualizado.
  NÃO testado: iPhone/Android reais e a conta do dono. BW-Setup.exe continua o 1.9.1 no site — quem já tem o app atualiza sozinho.
  bw-criacoes.js v1, video-editor.js v4, motion.js v5, telas.js v5, bw3d.js v10, fotos.js v15, criador.js v6, reels.js v17, sw v164. PENTE FINO 139-140.
- 21/11/2026 17:50 · Claude (dono: "vamos trabalhar no app?" — a pendência combinada era a última etapa do gerador 3D): APP BW 1.9.10.
  O teste de prova parava em `Missing key(s) … main_image_encoder…` por causa do **transformers 5.x** (a 5 reestruturou a atenção do DINOv2
  para q_proj/k_proj/v_proj e o checkpoint do Hunyuan3D guarda os nomes antigos). O repo do Tencent não fixa versão nenhuma, então o pip
  trouxe a mais nova. Correções em motor/gerador3d.mjs: (1) lista PINOS (hoje `transformers<5`, com o motivo escrito) aplicada no FIM da
  etapa `pacote`, depois do `pip install -e .`, que também pode subir a versão; (2) o TENTAR DE NOVO depois de um teste falho passa a refazer
  também o `pacote` (é onde os pinos moram) além de modelo e roteiro — sem rebaixar os 7,6 GB já no disco; (3) a tela do instalador reconhece
  esse erro na faixa vermelha e diz para tocar em ↻ TENTAR DE NOVO. teste-gerador3d.mjs +7 checagens (0 falhas; confere que o pino roda e que
  roda DEPOIS do -e .), teste-app 0 falhas, vigia ✅. Pacote e novidades publicados (aviso de atualização para quem está na 1.9.9); cópia sem
  internet refeita. NÃO testado de verdade: só roda em Windows com placa NVIDIA — o ↻ TENTAR DE NOVO no PC do dono é o teste. PENTE FINO 141.
- 21/11/2026 18:15 · Claude (dono tocou em TENTAR DE NOVO e o teste parou em `ImportError: cannot import name 'resolve_revision' from
  'huggingface_hub'`, com a faixa dizendo "a internet caiu"): APP BW 1.9.11. Dois erros meus. (1) Fixar só o transformers não basta:
  rebaixá-lo rebaixa o huggingface_hub, e o diffusers novo (que pede hub ≥ 1.23) deixa de importar — é o tropeço documentado para o
  Hunyuan3D, cuja receita é `transformers==4.46.3 diffusers==0.31.0`. PINOS agora é um GRUPO instalado NUM comando só (o pip resolve o
  conjunto), ainda no fim da etapa `pacote`. (2) A faixa vermelha anunciava erro de versão como falha de internet: o regex de rede tinha a
  palavra solta `resolve`, que casou com `resolve_revision`. Agora há regra própria para ImportError/cannot import name (diz que é versão e
  manda tocar em ↻ TENTAR DE NOVO) e a regra de rede só casa padrão de rede de verdade (ConnectionError, Max retries, Failed to resolve…).
  teste-gerador3d.mjs +6 checagens, inclusive uma que PEGA o regex da tela e prova que ele não classifica o erro de versão como internet
  (0 falhas); teste-app 0 falhas, vigia ✅. Pacote, novidades e cópia sem internet publicados. PENTE FINO 141 atualizada.
- 22/11/2026 08:00 · Claude (parte 2 do mesmo pedido): TELAS EM MOVIMENTO e ESTÚDIO 3D com as ferramentas da prévia do editor de vídeo — novo
  BWFerr.previa (bw-ferramentas.js v3, comum): ⋯ discreto no alto da prévia (extras da ferramenta + vista + tocar + 2º monitor ao vivo por
  captureStream + tela cheia + salvar quadro PNG + controle pelo celular). Telas: rodinha = zoom só da vista (selo 🔍 volta a 100%), "Cena na agulha"
  com as opções da cena. 3D: a rodinha continua sendo o zoom da câmera; ⋯ com ângulos, girar, PNG e gerar vídeo. Teste novo
  docs/testes/teste_previa_ferramentas.py (popup, PNG baixado de verdade, celular anda o tempo) 0 falhas; telas, 3d, 3d_plano, 3d_foto 0 falhas.
  APP BW 1.9.23 (cópia sem internet de hoje, tutorial, novidades) publicado. Manual 58 p. telas.js v8, bw3d.js v12, sw v176.
- 22/11/2026 09:55 · Claude (dono mandou um vídeo de pacote 3D para Premiere — cartões 01, 02, 03 em anel, faixa curva, cascata — "só substitui os arquivos;
  modo álbum com várias sequências; efeitos 3D com vídeo e imagem; inclua no Estúdio 3D; celular e PC; biblioteca vasta"): ÁLBUM 3D E EFEITOS (album3d.html +
  assets/album-motor.js + assets/album.js), motor próprio em canvas 2D (cartões com foto/vídeo, curva, frente e verso, peças), 45 MODELOS ORIGINAIS: 18 de
  3D EM MOVIMENTO (anel, carrossel, faixa curva, cascata, voo, espiral, leque, onda, vitrine, cubo, globo, chuva, pilha, mergulho, escada, museu, mosaico que se
  monta, caça-níquel), 14 de ÁLBUM DE FOTOS (polaroids, livro com páginas virando, varal, colagem, folheando, linha do tempo, moldura, scrapbook, grade, rolo de
  filme, estante de retratos, mesa de luz, coração, capa dura) e 13 EFEITOS 3D de tela cheia (cubo, persiana, mosaico, explosão, montar, cartão, página,
  portas, sanfona, mergulho, inclinação, carta). Galeria com miniaturas animadas que já mostram as fotos da pessoa, 🎲 SURPRESA, tempo por foto / na batida,
  cartão, moldura, fundo (inclui chroma), título, música, projetos, desfazer, ⋯ da prévia (2º monitor, celular), GERAR VÍDEO no aparelho e ➜ LINHA DO TEMPO.
  Entra em Marketing, Ferramentas, Minha empresa e como botão nos modos do ESTÚDIO 3D. Nada do pacote do vídeo foi copiado. teste_album.py 0 falhas ×
  1280/390 (pixel da foto certa no MP4), vigia ✅. Manual 58 → 59 p. layout.js v71, bw-criacoes v2, video-editor v12, bw3d v13, sw v179. PENTE FINO 171.
- 22/11/2026 15:50 · Dono (print): GERADOR 3D NO MEU PC instalado com as 9 etapas e o TESTE DE PROVA passando (1.9.11+, RTX 3050 6 GB). Fim da pendência
  aberta desde 20/11. O aviso do pip "hy3dgen requires transformers>=4.48" aparece mas não impede (registrado em PENTE FINO 176 com as 6 tentativas).
  Próximo passo do dono: 🧊 GERAR UMA PEÇA DE PROVA e depois usar no Estúdio 3D.
- 23/11/2026 08:40 · Claude (dono, print do editor de vídeo: "esta notificação enorme que aparece como um tutorial. Quero um escrito simples no
  meio da tela que some em seguida. Padronizar a partir de agora como regra — cada elemento, aviso e botão novo no mesmo padrão; o ecossistema
  deve ser um só"): UM AVISO SÓ. Havia OITO avisos diferentes, cada um num canto (editor de vídeo no topo; agenda, criador, orçamentos, CRM,
  editor de fotos, Estúdio 3D e Álbum embaixo à esquerda; Motion no topo do app) — agora todas as ferramentas usam o mesmo: um escrito simples
  no MEIO da tela, que não bloqueia o toque e some sozinho (erro fica mais tempo; o "⏳ andamento" fica até o próximo aviso). Os 21 avisos
  compridos viraram frase curta (o do print saía cortado: "▭ N takes escolhidos — arraste um deles… Ctrl+Shift+D duplica…" → "▭ N takes
  escolhidos"). Mensagem de formulário (a que fica ao lado do campo) ganhou o padrão .bw-msg. Regra 207 do PENTE FINO + vigia 7.8g (recusa
  toast próprio e aviso comprido) + docs/testes/teste_aviso.py (novo: mede centro, toque passando, sumir sozinho, 1280 e 390 px).
  layout.js v76, brightway.css v37, sw v206. Também: ＋ IMPORTAR usava a classe de ESTADO (.on, verde de "ligado") e NOVO usava
  .perigo (vermelho) só para destacar — agora .pri e botão comum. App BW 1.9.35 (cópia sem internet refeita com o site de hoje,
  novidades publicadas). Manual 63 → 66 p. (Editor de fotos no dedo · Máscara, elementos e seguir um ponto · Testes e soluções).
- 22/11/2026 20:30 · Claude (dono, print do iPhone: "se for efeito, retire; em tudo que for ferramenta; deixe só no Início; se for bug, corrija"): saiu o fundo QUADRICULADO decorativo das ferramentas (entrada e palco do editor de fotos, Criador, Motion, Reels, Estúdio 3D) e o desfoque atrás das folhas (fotos, Prompt IA, captação) — ficam só os quadriculados que mostram TRANSPARÊNCIA de logo. Bug do título BORRADO ao rolar no iPhone: o conteúdo passava por baixo do vidro do Safari → a barrinha ‹ do modo foco fica PRESA no topo com fundo liso (+ espaço do relógio). layout.js v73, sw v196. App do PC/.exe: pendente (próxima entrega junta).
