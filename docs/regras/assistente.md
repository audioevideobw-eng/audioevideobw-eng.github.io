# O assistente (antes Tio Cláudio) e comandos por voz

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

O assistente entende pedidos falados ou escritos, lança no formato das páginas, mexe no que existe, abre ferramentas e roda comandos; nada grava sem ✓; FREE/PRO; voz do aparelho com as armadilhas do iPhone.

**Arquivos principais:** assets/bw-agente.js, assets/bw-pede.js, meu-assistente.html

## Regras e erros já vividos nesta área (24)

34. AGENTE e IA: nada sai sozinho (MANDAR abre o WhatsApp; a pessoa envia); IA em LOTE numa chamada só (limite de 60/dia por conta);
    a IA recebe só o necessário (o ANALISTA IA recebe só totais, sem nomes de clientes).
63. AGENTE (assets/bw-agente.js, carregado pelo layout.js em todas as páginas menos as públicas): nada é gravado sem ✓ LANÇAR (a não ser
    "lançar sem perguntar" ligado pela pessoa); grava pelos formatos das páginas (casa_orcamento c0–c4, casa_contas c0–c3, neg_fluxo c0–c3,
    agenda_tarefas, neg_eventos[].gastos) com antesDeSalvar; a IA recebe só a frase + data + nomes de eventos; "quanto gastei" é calculado
    no aparelho. Fala com número de hora ("às 10") NÃO é valor; sem valor dito = cartão para completar, nunca grava 0 (auto: teste_agente_leitor.py).
66. TIO CLÁUDIO (o agente, nome dado pelo dono): conversa por voz (depois de responder continua ouvindo; silêncio ou "tchau" encerra), "como está
    meu dia" montado NO APARELHO (resumoDia: agenda + contas + atrasadas + próximo evento — nada vai para a IA), piadas/papo pela IA (tipo
    responder), "muda para as 15h" ajusta o último pedido (cartão ou item já salvo pelo idSalvo, sem duplicar). A IA recebe só as frases da
    conversa; respostas com dados viram "(respondi com os dados dele)" no histórico. Teste de voz simulado: fila window.__falas e, quando
    acaba, silêncio — senão o modo conversa fica num laço (auto: teste_agente_leitor.py).
67. VOZ DO NAVEGADOR (speechSynthesis): a primeira fala precisa nascer DENTRO de um toque (iPhone/Android) → fala muda no toque do robô
    (destravar); nunca speak() logo depois de cancel() (o Chrome engole) → só cancela se estiver falando e espera 120 ms; se a fala não
    começar em 3 s, tenta a voz padrão e avisa na tela (volume de mídia / silencioso). Sem regex com lookbehind (Safari antigo quebra o arquivo todo).
    "Eventos dispararam" no teste NÃO prova que o dono ouviu — perguntar em qual aparelho/navegador.
86. "A IA não entende nada" de repente = PRIMEIRO chamar a bw-ia direto, logado, e ler o status e o corpo (17/11: 502 {"erro":"groq",
    "detalhe":"Invalid API Key"} — a chave da Groq guardada no Supabase deixou de valer; derruba Tio Cláudio, roteiro do Reels, assistente,
    transcrição e CRM de uma vez). Quem usa IA mostra o MOTIVO quando ela cai (chave, limite, rede), nunca "não entendi".
99. Dado com SITUAÇÃO que vários lugares leem (cachê: neg_equipe_pagamentos → gasto pag_<id> do evento → linha cache_<id> do fluxo): quem muda a
    situação refaz os TRÊS na mesma ação (pagarCache → cacheNoEvento → espelharEventos) e a lista mostra o item UMA vez (a origem), nunca as
    cópias derivadas. Botão que abre o Tio Cláudio de outra página usa BWAgente.abrir(false): abrir já escutando derruba o navegador de teste.
100. EVENTO DE VÁRIOS DIAS: `dataFim` (último dia; vazio = um dia; ignorado se não for depois de `data`). Quem lista eventos por dia (agenda do
     Início, agenda de EVENTOS, sino, Tio Cláudio) percorre de data a dataFim; na agenda a CHAVE é a mesma em todos os dias (ev|id|dia): concluir
     uma vez conclui o evento, e PENDENTES mostra uma linha só. "Hoje" em comparação de datas = data LOCAL (o cartão de EVENTOS usava toISOString).
117. Tirar um módulo do pacote de uma página (agenda saiu do Início → assets/agenda.js): quem usava a função global de lá (Tio Cláudio →
     window.BWAgendaItens) continua precisando dela — a página carrega o arquivo mesmo sem a caixa na tela. Endereço que ganha ?a= por
     history.replaceState: teste e código que comparavam o FIM do endereço (`endsWith("lancamentos.html")`) passam a olhar se CONTÉM.
161. BOTÃO FLUTUANTE QUE SE ARRASTA (Tio Cláudio, 22/11): pegar só depois de SEGURAR ~350 ms parado (mexer antes = rolagem normal), touchmove com
     preventDefault só enquanto arrasta, lugar em FRAÇÃO da tela no aparelho (ui_agente_pos) e sempre acima das barras de baixo; o clique logo depois
     de soltar é engolido UMA vez (flag consumida), senão o clique seguinte do mouse também era ignorado. Menu de caixa que fica no pé da tela do
     celular abre PARA CIMA (mede o espaço acima × abaixo, descontando as abas) (auto: teste_agente_arrastar.py).
169. MENU de caixa dentro de bloco com z-index baixo fica ATRÁS do que vem por cima (roda do robô, botão do Tio Cláudio): o menu vai para o
     <body>, position:fixed, z-index alto, reposicionado no scroll/resize (bw-pede.js). Fechar no scroll quebrava: o clique do teste rola a
     página antes. Teste: elementFromPoint em vários pontos do menu = o próprio menu (teste_pede.py).
232. CHAVE DE IA DA PRÓPRIA PESSOA (decisão do dono, 25/11: "pode usar o modelo com limites sem conectar ou usar com conexão"; chave "só no aparelho"):
     IA com limite (imagens bw-ia-imagem, decupagem bw-ia-video) funciona sem configurar nada; conectar é OPCIONAL (assets/minhas-ias.js, painel
     `<div data-mia="cf|gemini">` em Configurações e nos tutoriais). A chave fica SÓ em localStorage ui_minhas_ias com o `dono` (outra conta no mesmo
     aparelho não usa), nunca na conta/Storage/código; vai no CABEÇALHO do pedido e a função usa, não grava, não registra e pula o limite. Conectada,
     a pessoa escolhe USAR MINHA CONTA / USAR A DA PLATAFORMA (`usar`). A tela nunca mostra a chave de volta (só os 4 últimos). Tio Cláudio/textos ficam
     de fora (decisão do dono). Publicar função pelo painel: clicar no "Deploy updates" do diálogo achado por find (por coordenada errou e nada subiu)
     e conferir o SHA-256 depois de recarregar (auto: vigia 7.8m, docs/testes/teste_tutoriais.py).
235. O ROBÔ É O ASSISTENTE (dono, 25/11): nunca escrever "Tio Cláudio" numa página; texto fixo = "o assistente", fala do robô = BWAssistente.quem()
     (o nome que a pessoa deu em MEU ASSISTENTE). Preferência do assistente (nome, visual, cor, voz) é do APARELHO (ui_assistente), nunca da
     conta. Ferramenta ASSISTENTE DE TEXTO continua com o nome completo para não confundir (auto: vigia 7.8n).
236. TUTORIAL MOSTRA O EFEITO REAL (dono, 25/11: "o exemplo fala de mudar cabelo e a imagem não tem relação"): todo passo que pede um resultado
     mostra ESSE resultado na tela — o texto do exemplo, a mídia e a resposta da IA simulada têm de bater. Foto de exemplo com pessoa INVENTADA e
     resposta REAL da IA da plataforma para o pedido do exemplo (docs/tutoriais/exemplos/, gerada uma vez na conta ADM); resposta simulada descreve
     o que a mídia mostra de verdade (decupagem por take, pela duração); o último quadro do passo mostra o efeito (cartão do assistente, versão nova,
     clipe na linha do tempo com a agulha no começo). Ping das funções responde "pronto" na captura (senão aparece "IA sendo ativada"). Revisar a
     folha de contato com o ÚLTIMO quadro de cada passo antes de publicar.
245. APP ANDROID (WebView): (a) o WebView MOSTRA webkitSpeechRecognition mas não tem o serviço — usar derrubava a página; modos.js apaga
     SpeechRecognition/webkitSpeechRecognition no app ANTES de qualquer ferramenta olhar (todas caem na gravação + transcrição, o caminho do iPhone
     instalado). (b) Página que cai (falta de memória, recurso que o WebView não tem) FECHAVA O APP: o Capacitor devolve false em onRenderProcessGone →
     BwClient devolve true e recria a Activity. (c) O WebView não tem window.speechSynthesis: a voz do Android entra por BWFalaNativa (BwFala.java,
     TextToSpeech, com <queries> TTS_SERVICE no manifesto) e bw-android.js monta por cima um speechSynthesis igual ao do navegador (vozes com o nome do
     Android: x-ptd = masculina). addJavascriptInterface só vale na página carregada DEPOIS → a 1ª página é aberta de novo no load(). Mudança em Java só
     chega com o .apk novo — conferir o build do GitHub Actions (aqui não há SDK). Teste: navegador com speechSynthesis apagado + BWFalaNativa simulada.
264. ÍCONES DOS APPS E TROCAR DE LUGAR (dono, 29/11: "troque o designer atual pelos ícones criados agora" + "que eles possam trocar de lugar igual
     o Tio Cláudio"): os cartões de galeria que abrem um app (1ª página de cada app em BWApps) recebem o ícone do app pelo próprio bw-apps.js
     (trocarIcones, sem mexer no HTML); no app do PC, app/apps/ID.png (192 px). Segurar ~0,35 s e arrastar troca o cartão de lugar
     (assets/bw-arrumar.js, cópia igual em app/bw-arrumar.js): ordem no APARELHO (ui_apps_ordem, chave página:nº da galeria); o cartão pego
     leva animation:none (o .fer do PC tem animação com fill "both", que apagava o transform do arraste); clique depois de soltar é engolido uma vez
     (auto: docs/testes/teste_arrumar.py, motor/teste-app.mjs).
270. APPS BW GESTÃO NEGÓCIO e BW GESTÃO CASA (dono, 29/11): independentes (?app=negocio|casa), com o assistente e os modos; Lançamentos e Painel
     abrem travados no ambiente do app (sem a aba do outro); links das páginas do app levam o ?app= (BWSolo.comApp) (auto: docs/testes/teste_apps_gestao.py).
272. INÍCIO DE CADA APP (app-inicio.html?app=ID + assets/app-inicio.js; dono, 29/11: "a página principal será reformulada para cada app… moderno e
     comercial, mantendo a pegada de assistente e scroll"): UM desenho para todos os apps, conteúdo por app numa entrada de C (h frase, f o que é,
     d cartões, p 3 passos, a atalhos, q 3 pedidos ao assistente) — app novo = linha no bw-apps.js + entrada em C (o teste percorre TODOS os ids do
     catálogo). Abre como app sozinho (layout SOLO_PAG "app-inicio": "*", assistente sempre à vista), com a caixa do assistente (bw-pede.js) e os pedidos
     prontos, cartões numa faixa que rola para o lado, apps do mesmo pacote e, nos de gestão, os números do mês (ambiente.js). O nome do app na barra
     (bw-solo HOME) e o ícone próprio (bwapp.html) levam a ela; ▶ ABRIR da Central também. Modo PRETO E BRANCO continua o padrão e os modos continuam
     valendo (cores da página = cor do app em --ai-cor) (auto: docs/testes/teste_app_inicio.py).
284. APP NOVO NO CATÁLOGO (bw-apps.js) entra instalado também para quem já salvou a lista de apps: campo `desde` (carimbo do lançamento) —
     instalados() acrescenta o app se a lista salva é mais antiga; desinstalar depois grava a lista nova e ele fica fora. Sem isso, a novidade
     só apareceria em DISPONÍVEIS no BW Hub Pro. BW ACADEMIA IA: aulas só como dados (assets/academia-aulas.js), progresso na conta
     (acad_progresso em CHAVES), certificado PNG feito no aparelho, nenhuma IA chamada (vigia 7.8y). Conteúdo novo de curso = conferido contra o que
     os apps fazem de verdade (o rascunho do MAESTRO dizia que mensagens "saem sozinhas", que o BW PROMPT melhora pedidos e que o assistente resume
     áudio — nada disso existe).
356. COMANDOS DO ASSISTENTE (BWComandos): só AÇÃO DE TELA com desfazer (tocar, dividir, abrir janela) — nunca gravar na conta, enviar ou apagar sem volta; o assistente consulta a lista
     ANTES da IA e só casa frase curta que contém a frase inteira do comando (frase de dinheiro/agenda segue para a IA). Comando que precisa de seleção responde o que falta.
390. RESPOSTA DE IA CORTADA (11/12, "dificuldade em lançar pelo assistente"): medido no ar, a resposta do Claude parava no meio do JSON e o pedido caía no
     entendimento simples do aparelho; e o texto do assistente passou de 2000 letras, o limite da função, cortando as REGRAS do fim. jsonDe fecha JSON
     cortado (aspas, chaves, colchetes) e descarta o campo pela metade; a lista de páginas vai por ÚLTIMO no texto; a função ganha folga de saída
     (max + 2000) e sistema até 6000. Ao mudar um texto de sistema, medir o tamanho que CHEGA na função (fetch interceptado), não o do arquivo.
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
398. REDES SOCIAIS (redes.html + assets/redes.js núcleo + assets/redes-pagina.js tela; 13/12, dono: "PRO tem o assistente como base de gestão, o FREE acessa a página e alimenta
     manualmente"): dois dados na conta — mkt_redes (números do MÊS por rede, a mesma lista dos Indicadores do CRM; id rd_AAAA-MM_rede) e mkt_posts (um registro por post; em CHAVES
     + vigia). Rede nova = uma linha em REDES do redes.js. COLAR RELATÓRIO: a IA (bw-ia, nível inteligente) recebe SÓ o texto colado e devolve JSON; o aparelho confere cada número
     contra o texto (12500 ↔ "12.500", "12,5 mil", "12.5K" — o que não bate vem SUBLINHADO), mostra a prévia com NOVO/ATUALIZA e caixinha por item, e só grava no ✓ LANÇAR;
     relançar o mesmo relatório atualiza, nunca duplica (post = rede + link, ou rede + título + data). No assistente, relatório colado (texto longo + 3 palavras de redes + números)
     não passa pelo entendimento comum: PRO vai para a página com a prévia; FREE vê o cartão do PRO. A trava é UMA chave em cada arquivo (COLAR_SO_PRO no redes.js, REDES_SO_PRO no
     bw-agente.js). Caixa de pedido da página principal aceita 12 mil letras (era 1.500 e cortava o relatório calada). Conta pura testada no Node (/docs/testes/teste_redes.py + conta à mão).
439. **RESPOSTA DO ASSISTENTE EM PDF e OLHO × PREÇO PÚBLICO (22/12, dono: "faça uma pesquisa e gere um arquivo de texto pdf").** (a) `assets/bw-resposta-pdf.js` (pdfMake, carregado só na hora, tudo no
     aparelho): botão 📄 PDF, "… e gera um PDF" e "transforma em PDF" (a última resposta, sem pesquisar de novo). A palavra PDF sai do pedido antes da busca; "me lembra de mandar o pdf" continua tarefa.
     (b) iPhone: navigator.share depois de uma espera longa dá NotAllowedError → o arquivo fica guardado e o próximo toque compartilha na hora. (c) O olho de privacidade tapava os R$ da PESQUISA:
     conteúdo público leva a classe `bwg-pub` (layout.js não mexe). (d) O fechar.py NÃO sobe o ?v= de script carregado por outro .js (bw-agente no layout.js): conferir à mão. Teste: teste_agente_pesquisa_cartao.py.

## Pendências abertas (10)

- [ ] (13/12) REDES SOCIAIS: dono (PRO) colar um relatório real da Muse em Marketing → Redes sociais → COLAR RELATÓRIO (ou na caixa do assistente) e dizer o que a IA errou. DECIDIDO 13/12 16:44 (dono: "pode ser só para os PRO"): o colar fica só no PRO. Etapas seguintes: YouTube e Instagram automáticos; depois Meta/TikTok (aprovação). Entra no app do PC do fim do dia.
- [ ] (12/12) ASSISTENTE PRO: dono testar logado PRO — "cria o evento X dia 20 no Y", "lança 300 de cachê pro Anderson no evento X", "anota a Juliana da Cooperativa", "quanto lucrei este mês", "ponto de equilíbrio", "desfaz"; e numa conta FREE ver o cartão do PRO.
- [ ] (11/12) Dono: testar o assistente mexendo no que já existe ("apaga…", "já paguei…", "passa … para …") e no iPhone fechar e abrir o app e testar Motion (botões, ESCOLHER IMAGEM) e um lançamento pelo assistente com evento.
- [ ] (11/12) BW SMART · PRO no ar (SQL e função publicados 12:35): dono testar a caixa do assistente logado (deve aparecer BW SMART · PRO · Claude Sonnet). Limite mensal da Claude Console baixado para US$ 200 (11/12, pedido do dono).
- [ ] (08/12) LEVA "ESTUDO ARTCRAFT" PRONTA PARA TESTE DO DONO — vídeo: 🎚 ABAIXAR NA FALA, ⭐ MEUS PADRÕES, ✂ TIRAR PAUSAS, ✍ CORTAR PELO TEXTO (logado), comandos pelo assistente; PDF: Comprimir, PDF pesquisável (1ª vez baixa o leitor), ▮ Tarja; fotos: CURVAS/NÍVEIS/COR POR COR/LUT e abrir um .psd real; motion: ⬇ LOTTIE. Depois do OK: manual, tutoriais, pacote do app do PC e .exe.
- [ ] (08/12) TIRAR PAUSAS: dono testar num depoimento real e dizer se o respiro padrão ficou natural. Faltam do estudo ArtCraft: cortar pelo texto, tempo em inteiros, fila/teto de memória do motor, som como relógio, PDF (comprimir, pesquisável, tarja), fotos (curvas/níveis, PSD), Lottie, comandos do assistente.
- [ ] (25/11) TUTORIAIS + MEU ASSISTENTE: dono abrir um tutorial no celular (som ligado, iPhone sem o silencioso) e dizer se a narração e a música
      ficaram boas; dar um nome ao assistente em MEU ASSISTENTE e conferir o botão do canto e a voz.
- [ ] (24/11) APP ANDROID: dono abrir audioevideobw-eng.github.io/baixar no Android, tocar em BAIXAR O APP ANDROID (.APK), permitir a instalação, entrar
      com e-mail e senha e testar: editor de vídeo (importar, exportar → compartilhar), câmera/microfone (Tio Cláudio), editor de fotos. Para as
      atualizações instalarem por cima sem desinstalar: cadastrar a chave de assinatura (Claude gera e explica — 2 segredos no GitHub).
- [ ] (22/11) CAIXA DO TIO CLÁUDIO: dono testar no PC e no celular, logado — pedir algo pela caixa, trocar BW Smart / Rápido / Inteligente e usar a ✨ varinha.
- [~] (16/11 22:29, dono: "testei … por foto e está funcionando") LEITOR DE CONTAS por FOTO — OK. Ainda faltam (quando o dono quiser):
      conta em PDF, código colado e o TIO CLÁUDIO por voz (conversa, "como está meu dia", "muda para…").
      17/11 00:10: SOM confirmado pelo dono em PC, Android e iPhone (no iPhone só com o silencioso desligado). Voz masculina nos celulares:
      depende da voz do aparelho (iPhone: baixar "Felipe"; Android: voz padrão) ou da voz neural (não feita, aguarda o dono).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 11/12/2026 16:30 · Claude (dono: ícone de PRO + "para os free, opacidade menor e o recado assine o PRO; clicando vai aos planos; explicações de cada um"): SELO PRO (diamante dourado + PRO, vidro sem fundo) ao lado do escudo, no topo e no menu — conta PRO: aceso, leva a Meu plano; conta FREE: apagado e tracejado, "Assine o PRO", leva a pro.html; visitante não vê. Na caixa do assistente, o INTELIGENTE (Sonnet) aparece apagado no FREE com a explicação e "🔒 Assine o PRO para liberar", tocar abre pro.html; se o FREE tinha escolhido Inteligente, volta para BW Smart. Plano lido por bw_plano_meu (window.__bwPlano + evento bw-plano). layout.js v110, brightway.css v56, bw-pede v6, sw v429. Teste local com plano simulado (free/pro × 1280/390). PENTE FINO 383: recurso pago aparece para o FREE (apagado, com explicação do que dá e toque que leva aos planos), nunca escondido; o plano vem do servidor.
- 11/12/2026 16:45 · Claude (dono: "onde tem o BW Smart, coloque PRO ou FREE"): o botão que escolhe o modelo na caixa do assistente mostra a etiqueta PRO (dourada) ou FREE (prateada) conforme a conta, e o menu diz "IA DE TEXTO · PLANO PRO/FREE". bw-pede v7, brightway.css v57, sw v432. Play: faixa Testes fechados - Alpha com o Brasil e a lista "Testadores BW" (22 contas Gmail da plataforma, autorizadas pelo dono — e-mails fora do repositório).
- 11/12/2026 23:40 · Claude (dono: "teste completo no assistente e no app, inclusive no iPhone… lançar pelo assistente difícil, app pesado ao abrir, no Motion os botões de ajuste e inserir mídia travados"):
  (1) ASSISTENTE: 12 pedidos reais no ar (sem gravar) — 11 entendidos pela IA em ~3 s; o de evento ("gasolina pro evento da Arte Eventos") voltava
  CORTADO no meio do JSON e caía no entendimento do aparelho. jsonDe fecha JSON cortado; regras do texto vão antes da lista de páginas (eram cortadas aos
  2000 caracteres). bw-ia com folga de saída e sistema até 6000 — ESCRITA, NÃO PUBLICADA (aguarda o "sim"). (2) ABERTURA: a página principal baixava
  4,2 MB, sendo 3,5 MB de bibliotecas que ela não usa (pdfmake, fontes, heic2any, tesseract) — tiradas de 20 páginas (65 tags); sw.js deixa de baixar
  2,9 MB a cada publicação. (3) iPhone/Motion: toque com tremor perdia o clique (faixaFirme cancelava o movimento), setinha ‹ por cima do 1º botão,
  ESCOLHER IMAGEM por click() que o iPhone ignora, dois toques em ＋ abrindo menu — corrigidos no Motion e no editor de vídeo. Teste novo
  teste_toque_tremido (0 falhas); motion_app, video_app, borda, toque_duplo, regua, motion_ferramentas, rolagem, layout, video_arrastar, roleta,
  agente_leitor, pede 0 falhas (teste_motion: as 2 antigas; tutoriais: narração faltando, conhecido). WebKit (Safari) não instala aqui (rede):
  conferido com Chromium simulando iPhone. bw-ferramentas v14, mo-app v6, ve-app v26, motion v16, bw-agente v31, layout v117, sw v442. PENTE FINO 388–390.
- 12/12/2026 00:25 · Claude (dono: "o modo PRO faz tudo que está planejando e o FREE é limitado"): ASSISTENTE PRO × FREE. PRO ganhou: criar EVENTO completo (formato da página
  Eventos, com equipe), CACHÊ (lançar, pago vira custo do evento; "paguei o cachê do X" pelo mexer), CONTATO no funil do CRM, perguntas de LUCRO, CACHÊS A PAGAR, MAIORES CLIENTES,
  PRÓXIMOS EVENTOS e PONTO DE EQUILÍBRIO (indicadores.js carregado sob demanda), além do mexer e do abrir+fazer. FREE: lançamentos básicos e agenda; o resto mostra 🔒 RECURSO PRO
  com ASSINAR. Todos: ↶ DESFAZER ("desfaz"). Nada gravado sem ✓. teste_agente_mexer (+18), agente_leitor, pede, agente_arrastar, layout 0 falhas; vigia ✅. bw-agente v33,
  layout v119, sw v444. PENTE FINO 392.
- 16/12/2026 12:20 · Claude (dono: "crie na gestão de negócio a aba MEU CNPJ… dados mais comuns da empresa… automação para enviar dados de recebimento, chaves pix e conta bancária, com botão
  enviar para o wpp ou compartilhamento"; mandou o cartão CNPJ e o formato da mensagem da conta como exemplo): página MEU CNPJ (cnpj.html + assets/cnpj.js) em Minha empresa (botão ao lado de
  Configuração fiscal, menu, acesso rápido, atalho da página principal, "abre meu CNPJ" no assistente, app BW GESTÃO NEGÓCIO). 📤 ENVIAR: DADOS PARA RECEBER / DADOS DA EMPRESA / TUDO JUNTO,
  caixinhas do que vai, valor e "referente a" opcionais, Pix copia e cola, mensagem editável, WHATSAPP (com ou sem número), ↗ COMPARTILHAR e ⧉ COPIAR; 🏢 EMPRESA: identificação, inscrições,
  atividades, endereço e contato, com 📄 LER O CARTÃO CNPJ (PDF lido no aparelho, prévia com caixinhas) e ⇩ PUXAR O QUE JÁ TENHO (orçamento e fiscal); 💳 PIX E CONTAS: incluir, alterar, excluir;
  tocar em qualquer linha copia. Chave nova neg_cnpj (CHAVES + vigia). O leitor foi conferido com o cartão real do dono (todos os campos) e o teste usa dados fictícios. Os dados reais do dono
  NÃO foram gravados por mim (ele digita/lê o PDF na página). docs/testes/teste_cnpj.py 0 falhas × 1280/390; layout, tour 0 falhas; vigia ✅. NÃO testado no ar nem em celular real; QR do Pix em
  imagem não feito. layout.js v126, bw-sync 20261216, bw-apps v13, bw-agente v35, home-apps v5, bw-tour v11, sw v486. PENTE FINO 415. Entra no app do PC de hoje (DESTINOS, PAGINAS).
- 13/12/2026 16:05 · Claude (dono: "vamos iniciar a construção da página de Redes Sociais, comece como recomendou" + "o PRO tem o assistente como base de gestão, o Free acessa a
  página e alimenta manualmente"): página REDES SOCIAIS (redes.html) em Marketing e no CRM (menu, botão em Marketing, cartão do CRM, acesso rápido, "abre redes sociais" no
  assistente). Indicadores de Instagram, YouTube, TikTok e Facebook: seguidores e crescimento, alcance, visualizações, interações, engajamento médio, posts no período; O QUE ESTÁ
  FUNCIONANDO (formato que mais engaja, melhor dia, post campeão, rede que mais cresceu); cada rede; linha mês a mês; média por formato; lista de posts com ordenar, ✎ e ✕;
  ＋ POST e ＋ NÚMEROS DO MÊS (FREE e PRO); 📋 COLAR RELATÓRIO (PRO: a IA lê, prévia, ✓ LANÇAR; FREE: explicação + caminho do PRO); relatório colado no assistente leva para a
  prévia (PRO). Conta vazia vê EXEMPLO só na tela. Chave nova mkt_posts (CHAVES + vigia). Testes: docs/testes/teste_redes.py (1280/390 × FREE/PRO, IA simulada) 0 falhas;
  layout, agente_mexer, pede, crm 0 falhas; vigia ✅. NÃO testado no ar com a IA real nem com um relatório real da Muse. A equipe de marketing sugeriu liberar o colar para
  todos nesta fase — aguardando o dono confirmar (hoje vale a decisão dele: PRO). layout.js v120, bw-sync ?v=20261213, bw-agente v34, bw-pede v8, bw-tour v8, sw v461. PENTE FINO 398.
- 13/12/2026 16:55 · Claude (dono: "pode ser só para os PRO" no colar relatório; "aparece um presentinho, ele clica, o presente se abre com uma luz e efeitos, o assistente aparece e
  diz: agora você é PRO por 7 dias, aproveite… melhor que voucher… gera automaticamente e começa a correr o tempo"): PRESENTE DE 7 DIAS DE PRO para toda conta (nova ou antiga),
  uma vez por conta, aberto quando a pessoa quiser. Botão do presente ao lado do selo PRO (topo e menu; no celular ocupa o lugar do selo) e em Configurações → Meu plano; tocar
  mostra a caixa, tocar na caixa chama bw_presente_abrir e roda a animação (tampa voa, raios de luz, faíscas, o assistente sobe e fala a frase; diz até quando vai o PRO);
  o plano vira PRO na hora e o botão some. pro.html conta do presente. SQL docs/sql/2026-12-13-presente.sql (tabela bw_presentes sem regra, função bw_presente_abrir atômica,
  bw_plano_meu devolve presente novo/aberto/nao; PRO sem prazo não tem presente; PRO com prazo soma 7 dias) ESCRITO, NÃO RODADO: sem ele nada aparece. Teste novo
  docs/testes/teste_presente.py (1280/390/360, banco simulado) e teste_layout 0 falhas; vigia ✅. NÃO testado no ar nem com a voz em aparelho real. layout.js v121,
  brightway.css v58, bw-plano.js v2, sw v462. PENTE FINO 399: benefício dado uma vez por conta = tabela com a conta como chave + função definer que grava de forma atômica
  (insert … on conflict do nothing + row_count) e só então muda o plano; mostrar a caixa não ativa nada — ativa o toque de abrir; a animação só roda depois do "ok" do servidor.
- 13/12/2026 17:20 · Claude (dono: "crie o ícone de app e disponibilize no BW Hub Pro para app separado"): app BW REDES (id redes, roxo, Pacote Gestão) no catálogo (bw-apps.js, com `desde`), ícones e manifesto (icons/apps/redes), abertura própria (app-inicio), abre sozinho (?app=redes, com o assistente) e o cartão de Marketing ganhou o ícone do app. central, app_inicio (24 apps), redes, layout, apps_gestao 0 falhas; vigia ✅. App do PC (lista.json, .ico, DESTINOS): no pacote do fim do dia. layout.js v122, bw-apps v11, bw-solo v7, app-inicio v7, sw v464.
