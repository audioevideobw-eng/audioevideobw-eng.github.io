# PENTE FINO — todas as regras (arquivo mestre)

Cada item é um bug que já aconteceu + a regra para não repetir. Regra NOVA entra AQUI, no fim, com o próximo número;
depois rode `python3 docs/automacoes/regras-por-area.py` para refazer os arquivos por área (docs/regras/*.md).

Toda criação, alteração ou teste de rotina passa por TODOS os itens abaixo. Cada um é um bug que já aconteceu.
Os marcados (auto) o vigia confere sozinho a cada publicação (`python3 docs/vigia/vigia.py`, seção 7);
os outros são conferidos no navegador, logado, em 1280 px E 390 px.

**Dados e sincronia**
1. Salvar → recarregar → o item continua lá E chegou na nuvem (`user_data`). Lista colapsável abre sozinha ao adicionar (auto).
2. Mensagem "✓ salvo" aparece DEPOIS do re-render, não antes (auto para fixos).
3. Apagar algo que gerou itens (fixo → contas/lançamentos) apaga também os futuros gerados (auto).
4. Nada de upsert da lista inteira; bw-sync.js carregado depois do supabase-js e antes do bundle (auto).
5. Chave nova de dados do usuário → entra em `CHAVES` do bw-sync.js.
5b. Sair e entrar de novo (e-mail ↔ Google, mesma conta) → os dados continuam na tela.

**Login e segurança**
6. Nenhum `localhost` no código; cadastro com `emailRedirectTo`; volta do Google com `?google=1`; PKCE ligado (auto).
7. Nenhum segredo no site: só `sb_publishable_…`; nunca service_role, `sb_secret_`, `GOCSPX-` (auto).
8. Conferir no Supabase → Logs → Auth depois de mexer em login (ex.: "invalid_client", "Unable to exchange").
9. Supabase → URL Configuration = site real; Google Cloud → Público = "Em produção".
10. Tabela nova no Supabase → RLS ligado com regra por `auth.uid()` antes de usar.

**Visual e celular**
11. Toda página nova carrega brightway.css + layout.js (menu lateral) — exceções: login, cadastro, baixar, privacidade, painel (auto).
12. Mesma versão `?v=` de CSS/JS em todas as páginas + `CACHE` do sw.js subido (auto).
13. Nenhum estouro horizontal em 390 px (grades com `min-width:0`) (auto parcial — conferir no navegador).
14. Nenhum id repetido no HTML (auto). Selo LOGADO aparece no topo e no menu (auto: layout copia #userBox).
15. Botões de acesso = galeria com ícone + PALAVRA-CHAVE, sem texto pequeno (auto).
16. Ícones do app quadrados e do tamanho declarado no manifest; imagens binárias (auto).

**Segurança para o público (14/11/2026)**
17. Contratos, NF-e e comprovantes vão para o bucket PRIVADO `eventos-docs` e abrem por link temporário (`BWSync.urlSegura`) (auto).
18. Galeria do cliente só por link secreto `cadastro.html?g=TOKEN` (tabela bw_galerias); nunca pelo número do evento (auto).
19. Itens só da BW (Config ADM) levam a classe `so-admin` — somem para quem não é admin (auto). O PAINEL FINANCEIRO é de TODAS as contas (desde 14/11).
21. PAINEL FINANCEIRO lê os lançamentos nativos (neg_fluxo + neg_eventos), conta só o realizado (data ≤ hoje, sem cachê "pendente");
    BAIXAR/ENVIAR PLANILHA (Excel) mostra resumo antes de gravar, ignora linhas automáticas (cache_/gasto_/receita_/fixo_/ev_) e grava com antesDeSalvar (auto).
    Tabelas fin_* têm coluna dono (RLS por auth.uid()); a planilha Google é SÓ DO ADM (decisão do dono, 14/11): fin_gerar_chave exige is_bw_admin()
    e o seletor PLATAFORMA/PLANILHA GOOGLE só aparece para o ADM. Usuários comuns usam só a plataforma + BAIXAR/ENVIAR PLANILHA.
22. Planilha só entra pelo PAINEL FINANCEIRO (ENVIAR PLANILHA). Nenhuma outra página tem envio de CSV/XLSX nem caixa de
    "planilha conectada" ou botão manual "Sincronizar com a conta" (a sincronia é automática) (auto). Exceção: PAINEL DE INVESTIMENTOS (mesmo sistema).
23. PAINEL DE INVESTIMENTOS (investimentos-painel.html): chave inv_lancamentos (em CHAVES do bw-sync); abas por tipo; moedas e milhas avaliadas ao vivo
    (open.er-api + milhas.json); BAIXAR/ENVIAR PLANILHA com resumo; exemplo só na tela. As Recomendações leem a carteira de moedas/milhas daqui.
20. login.html mantém "Baixar meus dados" e "Excluir minha conta" (LGPD) (auto). Nunca testar a exclusão na conta do dono.
24. Ferramentas de IA/PDF (assistente.html, transcricao.html, pdf.html; categoria MARKETING = marketing.html): a IA e os PDFs rodam NO APARELHO
    (Chrome Gemini Nano / Transformers.js / pdf-lib). Nunca colocar chave de API de IA no site; IA na nuvem só por Edge Function do Supabase
    com a chave guardada lá. Essas ferramentas não gravam nada na conta (só preferências ui_* locais).
28. E-MAIL AUTOMÁTICO (bw-avisos): só para quem ligou em bw_avisos_pref; nunca reenviar (bw_avisos_envio); teste nunca manda para a equipe.
27. AVISOS (layout.js): o sino lê só dados do aparelho (já sincronizados) e nunca envia nada sozinho; link de presença do LEMBRAR EQUIPE
    passa por BWSync.registrarAgora (regra 26).
26. Link público (cadastro de colaborador/cliente, presença) só aparece DEPOIS de BWSync.registrarAgora confirmar no servidor;
    o banco recusa link/evento não registrado (LINK_INVALIDO). Nunca gerar link só no aparelho.
25. FEEDBACK: botão ENVIAR FEEDBACK no menu e no topo (layout.js, todas as páginas) grava em public.bw_feedback (RLS: cada conta só o seu,
    não dá para enviar em nome de outro; ADM vê todos e muda status; gatilho põe o e-mail real da conta e limita 20/dia). Lista em configadm.html (so-admin).

**Aprendidos em 15/11 (FECHAMENTO, etapa 2)**
29. Data de "hoje" em código novo = data LOCAL (getFullYear/getMonth/getDate); `toISOString()` vira o dia seguinte depois das 21h.
30. Todo botão novo de gerar/exportar é CLICADO no teste (o "Exportar fluxo em PDF" ficou sem ligar porque o init não era chamado).
31. Módulo que existe em mais de uma página (ex.: modules/equipe) é copiado IGUAL em todas; nunca esconder um contêiner que tem
    dentro o que deve aparecer (esconder os irmãos); regex com palavra acentuada não usa `\b`.

**Aprendidos em 15/11 à noite (CRM e editor de fotos)**
32. Carimbo com hora (`new Date().toISOString()`, ex.: histórico de conversa) é UTC: para MOSTRAR ou comparar o dia use o dia LOCAL
    (`BWCRM.diaLocal`) — uma conversa às 21h45 aparecia como do dia seguinte e o agente achava que o contato tinha falado "amanhã".
33. Dado novo do usuário (ex.: mkt_leads, mkt_modelos, mkt_redes, mkt_config) → entra em CHAVES do bw-sync E no vigia (7.8a).
    Editor de fotos (fotos.html) nunca envia fotos para a nuvem (vigia 7.8a).
34. AGENTE e IA: nada sai sozinho (MANDAR abre o WhatsApp; a pessoa envia); IA em LOTE numa chamada só (limite de 60/dia por conta);
    a IA recebe só o necessário (o ANALISTA IA recebe só totais, sem nomes de clientes).

35. Classe CSS de estado/variante nunca repete o nome de um bloco que já existe (a aba AGENDA com class="ag" herdou a moldura do
    contêiner .ag da agenda inteira) → prefixo próprio (ab-pend / ab-ag).
36. Concluir na AGENDA: tarefa → feitos da tarefa; conta da casa → c3 "Sim"; retorno do CRM → prox.feito; evento/montagem/fixo/cachê →
    agenda_feitos (em CHAVES). Quem mostra avisos (sino, agente do CRM) ignora o que foi concluído.

37. Lista de "já importados" (pedidos do site → funil) fica na CONTA (mkt_config cfg_orc_vistos), não só no aparelho:
    apagar os testes no PC e abrir o celular trazia os 10 testes de volta.
38. Página pública que só envia (pedido.html) usa fetch cru no /rest/v1 com a chave publishable (sem supabase-js nem bw-sync);
    o dono e as regras vêm do gatilho no banco (bw_dono_pedido), nunca do navegador.

**Aprendidos em 16/11 (editor de fotos 2.0)**
39. Ferramenta visual: a prévia fica SEMPRE na tela (painel de controles com altura fixa no celular; nada de rolar a página para ver o
    efeito) e trocar de aba não muda o tamanho da prévia (auto: teste_fotos.py).
40. Editor de fotos: kit MINHA MARCA só no IndexedDB do aparelho (exporta/importa .json); assets/fotos.js nunca usa fetch/upload/
    BWSync (vigia 7.8a confere fotos.html + assets/fotos.js).

**Aprendidos em 16/11 (cadastros, PDF da equipe, Meus dados)**
41. Botões de ação de uma linha (✎ ALTERAR, ✕) ficam JUNTO DO NOME, nunca na última coluna de tabela larga (no celular ficavam escondidos
    à direita e "não dava para alterar"). Excluir sempre pede confirmação. Lista com muitos campos no celular = cartões (auto: vigia).
42. Toda função que redesenha uma lista colapsável chama ligarColapsaveis(box) no fim — senão, depois de salvar, a lista fecha e parece
    que não salvou. A sincronia ao abrir redesenha a página (~1 s): no teste, espere a página assentar antes de digitar.
43. Relatório que "tem anexos" junta os ARQUIVOS de verdade no fim (assets/bw-anexos.js: pdfMake → getBuffer → pdf-lib, link temporário
    do bucket privado); arquivo que não abre não trava o PDF — entra na lista "não entrou" mostrada ao usuário (auto: vigia).
44. Dados repetidos (mesma planilha importada 2x): avisar e oferecer JUNTAR (fica o mais recente + cópia ui_dd_backup); nunca apagar
    dado do usuário sem ele tocar no botão.

**Aprendidos em 16/11 (editor de fotos no iPhone)**
45. Tela cheia por cima da página (editor, folhas): no celular a página de trás precisa SUMIR e TRAVAR (html.ed-aberto: body fixo,
    .bw-shell/.bw-abas escondidos, touchmove e pinça bloqueados fora das áreas que rolam) — no iPhone o topo do editor ficava "travado".
    Campo de digitar com letra ≥ 16 px (menos que isso o iPhone amplia a tela sozinho ao tocar). Teste com toque: p.devices["iPhone 13"].
46. O topo LOGADO tem mais itens (selo + ATUALIZAR) que o topo do teste local sem login: a varredura (docs/testes/varredura.py) simula o
    selo e mede 1280/390/360 px. Excluir algo que outros itens apontam (equipe → eventos) limpa a referência na hora.
47. Arquivo escolhido no seletor (input file) é COPIADO para a memória na hora (Blob de arrayBuffer): o iPhone invalida o original depois
    e o salvar dava "decod". Se mesmo assim não abrir, salva com a prévia e avisa — nunca falha calado.
48. Arrastar na prévia mede em FRAÇÃO da tela (clientX/largura), não em pixels do canvas: durante o arraste a prévia é refeita em
    resolução menor e o item "pulava" de lugar (auto: teste_fotos.py, arrastar adesivo/texto/logo).

**Aprendidos em 16/11 (retoque com IA)**
49. IA de imagem no aparelho (MediaPipe): segmentador com delegate "CPU" (no iPhone a GPU troca as categorias); efeitos por máscara com
    desfoque que funciona em qualquer navegador (reduzir/ampliar, não ctx.filter); teste local com MÁSCARAS FALSAS conferindo pixel
    (docs/testes/teste_ia_retoque.py) e teste no ar com o modelo real.
51. Secret colado pelo dono: conferir pelo DIGEST (SHA-256) mostrado em Supabase → Edge Functions → Secrets antes de testar
    (`printf '%s' valor | sha256sum`); o botão "copiar" da Cloudflare não funciona no painel do app e colava outro conteúdo.
    O Claude nunca digita chave/token em campo — o dono cola (dica: linha NOME=valor no campo Name separa sozinho).
50. IA CRIATIVA (decisão do dono, 16/11): a ÚNICA saída do editor de fotos para a internet é assets/fotos-nuvem.js → Edge Function
    bw-ia-imagem (Cloudflare FLUX.2), só depois de confirm() da pessoa, cópia pequena (≤ 504 px), nada guardado, resultado vira foto NOVA
    ao lado da original; nudez/sexual recusado na função; 15 imagens/dia por conta, somando editor e CRIADOR IA (auto: vigia 7.8a).

**Aprendidos em 16/11 (CRIADOR IA)**
52. Prévia presa (sticky): só a prévia (+ miniaturas) fica presa — um bloco preso mais alto que a tela é empurrado para fora no fim da
    página; botões vão para outro cartão. No celular, prévia presa no topo pede `html{scroll-padding-top}` (senão o campo tocado fica
    escondido atrás dela) e regra do @media precisa ser MAIS específica que a regra base que vem depois (auto: teste_criador.py).
53. Teste com Playwright e recurso externo (CDN, Edge Function): `service_workers="block"` — o sw.js busca direto na rede e a rota
    simulada do Playwright não vale (o QR "não aparecia" só no teste).
54. Texto sobre arte de IA: a IA desenha SÓ a arte (prompt "sem letras"), o app escreve os textos com fontes de verdade; a IA de textos
    nunca troca o que a pessoa digitou (nome, data, valor, título do evento) e a resposta dela perde a marcação (`**`, `#`).

**Aprendidos em 16/11 (GERADOR DE ORÇAMENTO)**
55. Leitor de arquivo do usuário (.docx importado) é testado com os ARQUIVOS REAIS dele (sem gravar na conta): o primeiro leitor trocava dia
    e mês (25/09 → "2026-25-09") e colava o e-mail do rodapé com a palavra seguinte ("…gmail.comEmail").
56. Valor em R$ do toLocaleString vem com espaço INSEPARÁVEL ("R$\u00a01.950,00"): teste compara depois de trocar \xa0 por espaço.
57. Prévia, PDF e Word saem do MESMO modelo (assets/propostas.js modelo()) — mudança de conteúdo é feita ali, nunca em só uma das saídas.

**Aprendidos em 16/11 (CONCLUIR e cores das condições)**
58. Botão que muda a CONDIÇÃO de algo (finalizar, recebido, pago, aprovado…) usa a animação comum do layout.js (BWConcluir): o ouvinte
    reconhece data-fin/data-agd/data-pago/data-pg/__togglePago/data-a="st"; botão novo usa data-bw-status="ok|volta" + data-bw-msg + data-bw-id,
    e o cartão/linha leva data-bw-card="ID" (para acender em verde mesmo depois do redesenho/troca de aba). Voltar atrás = sem confete.
    Cores das condições em .tag: up verde (feito/recebido/pago), dn vermelho (não recebido/não pago), mid âmbar (andamento), azul
    (confirmado), cinza (orçamento). A AGENDA (.ag) faz a própria festa — o ouvinte ignora o que está dentro dela (auto: teste_concluir.py).

**Aprendidos em 16/11 (logo sem fundo no orçamento)**
59. Imagem que precisa de transparência (logo) é salva SEMPRE em PNG — reduzir o tamanho para caber, nunca trocar para JPEG (perde o
    transparente). Tirar fundo = fundo liso pelas bordas + des-mistura da borda das letras (cor da letra + alfa), senão fica halo branco
    no cabeçalho colorido; a original fica guardada para VOLTAR AO ORIGINAL (auto: teste_logo_fundo.py).

**Aprendidos em 16/11 (certificado digital e abas dos orçamentos)**
60. CERTIFICADO DIGITAL (assets/bw-assinar.js): o .pfx e a senha NUNCA saem do aparelho (sem fetch/upload/supabase/BWSync/localStorage no
    módulo — vigia); senha em type=password, limpa depois de cada tentativa e nunca guardada; "lembrar" guarda só o ARQUIVO no IndexedDB
    bw_cert (opt-in, ESQUECER apaga). Os A1 da ICP-Brasil vêm no formato ANTIGO (chave 3DES + certificados RC2-40): WebCrypto não abre,
    por isso node-forge. Teste SEMPRE com certificado de TESTE criado na hora (nunca o do dono) e valide com pdfsig ("Signature is Valid").
    O Claude não digita senha de certificado: o dono digita (auto: teste_assinatura.py).
61. Lista com situações (orçamentos, eventos): abas que abrem/fecham pela seta (ui_*_abas) e o item MUDA DE ABA SOZINHO quando a situação
    muda — a aba de destino abre e a tela rola até ele; sempre há botão de voltar (↺ REABRIR / Agendar) (auto: teste_abas_orcamentos.py).

62. Opções prontas de preenchimento ficam guardadas num BOTÃO por campo (☰ OPÇÕES PRONTAS + número → lista para tocar), nunca como chips
    soltos ocupando a tela; páginas de documento (orçamento) não mostram indicadores financeiros — eles ficam no PAINEL FINANCEIRO (decisão do dono).

**Aprendidos em 16/11 (Leitor de contas e Agente)**
63. AGENTE (assets/bw-agente.js, carregado pelo layout.js em todas as páginas menos as públicas): nada é gravado sem ✓ LANÇAR (a não ser
    "lançar sem perguntar" ligado pela pessoa); grava pelos formatos das páginas (casa_orcamento c0–c4, casa_contas c0–c3, neg_fluxo c0–c3,
    agenda_tarefas, neg_eventos[].gastos) com antesDeSalvar; a IA recebe só a frase + data + nomes de eventos; "quanto gastei" é calculado
    no aparelho. Fala com número de hora ("às 10") NÃO é valor; sem valor dito = cartão para completar, nunca grava 0 (auto: teste_agente_leitor.py).
64. LEITOR (assets/bw-leitor.js): PDF com texto → pdf.js (exato), foto → Tesseract + imagem tratada, códigos → ZXing; valor/vencimento do
    BOLETO saem do código (FEBRABAN, DVs conferidos; fator de vencimento com a nova base 22/02/2025, boleto antigo cai na base 1997) e vencem
    o texto; à IA vai só tapar(texto) (vigia). Código colado aceita pontos/traços/espaços. Campo `label` da página global é MAIÚSCULO:
    textos longos em label precisam de text-transform:none.

65. Resposta de IA em JSON é ACHATADA antes de usar (aceita {"tipo":…}, {"acao":…} e {"tarefa":{…}}) e o prompt traz um EXEMPLO com o campo
    "tipo": o gpt-oss devolvia {"tarefa":{…}} e TODA ação virava "não entendi", enquanto a "resposta" dizia "lembrete criado". Se a IA não
    trouxer ação válida, cai para o entendimento no aparelho; a "resposta" da IA nunca diz que algo foi lançado. Teste com a IA REAL no ar
    (BWAgente.entender, sem gravar) — o simulado só devolvia o formato certo (auto: teste_agente_leitor.py).

66. TIO CLÁUDIO (o agente, nome dado pelo dono): conversa por voz (depois de responder continua ouvindo; silêncio ou "tchau" encerra), "como está
    meu dia" montado NO APARELHO (resumoDia: agenda + contas + atrasadas + próximo evento — nada vai para a IA), piadas/papo pela IA (tipo
    responder), "muda para as 15h" ajusta o último pedido (cartão ou item já salvo pelo idSalvo, sem duplicar). A IA recebe só as frases da
    conversa; respostas com dados viram "(respondi com os dados dele)" no histórico. Teste de voz simulado: fila window.__falas e, quando
    acaba, silêncio — senão o modo conversa fica num laço (auto: teste_agente_leitor.py).

67. VOZ DO NAVEGADOR (speechSynthesis): a primeira fala precisa nascer DENTRO de um toque (iPhone/Android) → fala muda no toque do robô
    (destravar); nunca speak() logo depois de cancel() (o Chrome engole) → só cancela se estiver falando e espera 120 ms; se a fala não
    começar em 3 s, tenta a voz padrão e avisa na tela (volume de mídia / silencioso). Sem regex com lookbehind (Safari antigo quebra o arquivo todo).
    "Eventos dispararam" no teste NÃO prova que o dono ouviu — perguntar em qual aparelho/navegador.

68. iPhone: com o MICROFONE aberto (reconhecimento ou gravação) a fala do navegador sai MUDA, mesmo com onstart/onend normais → toda fala
    que não vem da escuta desliga o microfone antes (soltarMic) e a sessão volta para "playback". Android/Chrome não informa qual voz é
    masculina (só "português Brasil"): depende da voz padrão do sistema. Diagnóstico na tela (⚙ → 🔊 OUVIR A VOZ, linha vNN) antes de adivinhar.

69. iPhone "sem fala" com o diagnóstico dizendo que COMEÇOU a falar = MODO SILENCIOSO (a voz do navegador obedece à chave; o bip do
    AudioContext não) — perguntar isso PRIMEIRO, antes de mexer em código (16–17/11: 5 versões até descobrir).

**Aprendidos em 17/11 (BW REELS PRO)**
70. O site NUNCA fala com o PC do usuário por endereço local (vigia 7.2 recusa localhost/127.0.0.1): a ponte com programa instalado no
    computador é um ARQUIVO baixado (.bwreels.zip em Downloads) que o programa do PC vigia — nada de servidor local no código do site.
71. Prévia presa no topo do celular que ocupa boa parte da tela: a página reserva a altura dela na rolagem (scrollPaddingTop calculado
    no JS) — sem isso o botão tocado fica escondido atrás da prévia (teste: clicar em botões no fim do painel em 390 px).
72. Motor que existe no Studio e no site (assets/reels-motor.js) é GERADO do Studio (bw-reels-studio/motor/gerar-motor-web.py): mudança
    de animação/estilo é feita lá e o arquivo do site é gerado de novo — nunca editar só a cópia do site.

73. Safari do iPhone (fora do app instalado) põe um efeito de VIDRO fosco no alto da tela, por cima da página: barra de tela cheia
    encostada no topo fica "embaçada" (editor de fotos, 17/11). Tela cheia no Safari iOS → barra desce ~30 px abaixo da área segura
    (classe html.ed-safari) e o theme-color vira a cor da barra enquanto ela está aberta; no app instalado não muda nada.

74. IA de roteiro (BW REELS PRO): número que o PRÓPRIO usuário digitou entra com fonte "dados próprios" sozinho (antes bloqueava o vídeo
    por falta de fonte); citação vinda da IA vira texto comum e o prompt proíbe atribuir frases (no ar a IA inventou "— Especialista em eventos"). Visto só no teste com a IA REAL (regra 65).

**Aprendidos em 17/11 (galeria, personagens, som e gráficos do BW REELS PRO)**
75. Animação por código é DETERMINÍSTICA: cada quadro depende só de t (`__seek(t)`); conferir com `node motor/animar.mjs x.html --checar`
    (aquecer antes: a fonte de emoji carrega no 1º quadro) e revisar com `--folha`. Elemento que muda de opacidade leva will-change.
76. Vídeos de exemplo da galeria saem dos MESMOS roteiros dos modelos (assets/reels-modelos.js → motor/exemplos-web.mjs); teste confere
    que todo modelo tem .mp4 + .jpg. sw.js não guarda vídeo/áudio nem pedido com Range (o Safari não tocava o vídeo vindo do cache).
77. Balões e textos de personagem: medir na prévia em 390 px (dois personagens = balões em 40%/60% com 0,56 da largura); cenas seguidas
    no mesmo cenário cortam seco (fade entre elas "piscava").
78. Foto do avatar só sai do aparelho pela fotos-nuvem.js (confirmação + autorização, ≤ 504 px, limite diário); o que falhar volta para o
    recorte animado no aparelho, nunca trava o projeto.
79. Som do vídeo é sintetizado pelo motor (sons.mjs), IGUAL na prévia e no render; sem trilha de terceiros. Conferir sem ouvir: espectrograma
    (ffmpeg showspectrumpic) + nível RMS. "Eventos de som dispararam" não prova que o dono ouviu (regra 67).
80. Personagens novos (prontos ou montados) passam pelo MESMO `svgPersonagem/animarPersonagem` dos 3 motores; teste conta os prontos (19)
    e anima o montado na prévia. Lista de cartões no celular: texto dos botões quebra linha (estourava).
81. Cena com texto de tamanho livre (logo, título longo) calcula a fonte pela PALAVRA mais longa (min(150, 1300/(letras+2))) — "SUA MARCA"
    passava da tela; enfeite animado que divide espaço com texto (anel da contagem) some antes do texto entrar. Gráfico sem fonte ou com
    item sem número BLOQUEIA o vídeo (validar.mjs + teste). Trocar o tipo da cena já preenche um exemplo e mostra só os campos daquele tipo.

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

84. BW REELS PRO — projetos na CONTA (chave reels_projetos, em CHAVES + vigia): vai só o roteiro/textos; mídias, trilhas e personagens
    próprios continuam no IndexedDB do aparelho (avisar ao enviar para o PC). Junta por id com o `atualizado` mais novo; apagar em outro
    aparelho só apaga aqui o que tem `naConta` e nunca o reel aberto. Fila celular → PC = campo `paraPC` no próprio projeto (sem tabela nova).
    Função que depende de serviço ainda não aprovado (Google Drive/Dropbox) aparece DESLIGADA com "disponível em breve", nunca como botão que falha.

85. QUADRO DE HISTÓRIA (assets/reels-quadro.js): blocos e setas ficam só no aparelho (ui_reels_quadro + imagens no IndexedDB, projeto "__quadro");
    foto só sai pela fotos-nuvem.js (autorização marcada + confirm com a quantidade e o limite do dia); a fala que a pessoa escreveu nunca é
    trocada pela IA; IA devolveu número de cenas diferente → usa o texto do aparelho. Bloco que cresce (imagem criada) não pode cobrir o de
    baixo: referências nascem bem abaixo das cenas. Arrastar = pixels da tela ÷ zoom. Id "quadro" já é o iframe da prévia (usar prefixo qd).

86. "A IA não entende nada" de repente = PRIMEIRO chamar a bw-ia direto, logado, e ler o status e o corpo (17/11: 502 {"erro":"groq",
    "detalhe":"Invalid API Key"} — a chave da Groq guardada no Supabase deixou de valer; derruba Tio Cláudio, roteiro do Reels, assistente,
    transcrição e CRM de uma vez). Quem usa IA mostra o MOTIVO quando ela cai (chave, limite, rede), nunca "não entendi".

87. PLANO DE PRODUÇÃO do Quadro (reels-quadro.js planoVideo): preço de IA de vídeo é REFERÊNCIA com data (VIDEO_IA.conferido) e muda sempre —
    conferir nas páginas oficiais antes de atualizar e nunca prometer valor; o aviso ao usuário sempre diz "confira no site da IA antes de pagar".
    AUTOMÁTICO só manda para IA paga a cena com movimento de verdade; fala parada e detalhe ficam no app. Nenhuma IA de vídeo é chamada pelo site.

88. APLICATIVO BW REELS (Studio, motor/app.mjs): a janela abre também a plataforma, então a ponte com o PC (`bwNode`) confere QUEM chama —
    só as telas locais do app usam tudo; a plataforma só pode pedir `inicio`/`info`; qualquer outro site é recusado (teste com site "de fora").
    Login = a página de login da plataforma dentro da janela; o app guarda só id/e-mail/nome + validade de 7 dias, nunca senha nem token.
    Ação que navega a janela e mexe na conta (SAIR) desliga antes o vigia de "página carregou" — senão ele registrava a conta de novo.

89. IA DE VÍDEO CONECTADA (decisão do dono, 18/11: cada usuário conecta a própria IA): a chave fica SÓ no PC do usuário
    (~/.bw-reels/video-ias.json, aplicativo BW Reels) — nunca no site, nunca no Supabase, nunca de volta para a tela. O site só pede ao
    aplicativo `videoIA` (quais modelos) e `videoGerar`; antes de gerar, confirm() dizendo que a imagem da cena vai para a IA do usuário e o
    custo de referência. Fora do aplicativo o botão não existe (só o texto para copiar). Formato de API de terceiros é lido na página oficial
    no dia (Veo 3.1 preview saiu do ar em 22/10/2026 — a tabela de 17/11 já estava velha) e o teste com provedor simulado confere o corpo do pedido.
90. USO SEM INTERNET no aplicativo (motor/offline.mjs): rede primeiro, cópia do disco quando faltar; guarda só GET da plataforma e das CDNs
    da lista; nunca Supabase, nunca POST. `serviceWorkers: 'block'` na janela (o sw.js passaria por fora da troca). A cópia que vai no
    instalador (site-offline.zip) é gerada do repositório a cada pacote — página nova do site = gerar o pacote de novo.
91. Janela aberta com `--app=URL` (aplicativo BW Reels): a primeira página NASCE com o navegador, antes de exposeBinding/addInitScript —
    o teste sem janela não pega (lá a página é criada depois). Sempre `goto` de novo depois de registrar a ponte, e a página espera a ponte
    alguns segundos antes de dar erro. Teste da corrida: carregar a página, só depois expor a ponte (18/11: 1ª abertura do dono deu "Não consegui começar").

92. Editor de blocos ligados (Quadro): ligar por ARRASTE da porta + modo de toque que CONTINUA ligado até ✓ PRONTO (um toque = uma ligação fazia
    parecer que "só liga uma por vez"); a ordem não pode depender de "uma saída por bloco" (ordem topológica + posição). Painel que cobre a tela
    fecha primeiro no Esc. Resposta de IA em texto livre é limpa (marcação, "Prompt:", aspas em volta) antes de ir para o campo.

93. Editor com camadas: a ORDEM é uma lista só para todos os tipos (chaves "a:id", "t:id", "logo") — ordem por tipo ("adesivos, depois textos,
    depois logo") impede pôr um item acima do outro. Máscara pintada guarda os TRAÇOS em fração do alvo (não um bitmap): serve para a prévia
    reduzida, o arquivo final e o desfazer. Botão de 2 estados que os testes/usuários já conhecem (ANTES) não vira de 3 estados: o modo novo
    (LADO A LADO) é um seletor que aparece quando ele está ligado. "Segurar para ver" cancela se o dedo andar (senão briga com o arrastar).

94. Dado que várias ferramentas usam (personagens) tem UMA biblioteca num arquivo só (assets/bw-personagens.js), aberta com a MESMA versão e as
    mesmas lojas do IndexedDB de quem já usava (bw_reels v2) — versão diferente em outra página trava o banco. Tipo novo de registro ("ficha",
    sem imagem) é filtrado em quem não sabe desenhar (lista do Reels). Passar item entre páginas = link com ?id, aplicado e depois limpo do endereço.

95. Editor de vídeo no navegador: som de cada <video>/<audio> passa por createMediaElementSource → ganho → (alto-falante + MediaStreamDestination)
    para a gravação pegar o MESMO som da prévia; o AudioContext nasce no toque de TOCAR/EXPORTAR. Teste de exportação confere o ARQUIVO (ffprobe:
    trilhas, quadros, volume), não só "o botão respondeu". Canvas de prévia leva max-height em vh no próprio canvas (max-height:100% dentro de
    flex deixou a prévia maior que a tela). Prévia presa no celular: scroll-padding calculado no JS com a altura real dela + a das abas de baixo.

96. Painel de ferramenta com muitas seções: cada seção tem SETA (título com data-seta="chave" — layout.js BWDobras; antes de criar atributo/classe "comum", procurar se o nome já existe: data-dobra já era do Início e o seletor novo quebrou as seções de lá no teste) e as pouco usadas começam
    fechadas (data-seta-padrao="fechada"); a seção se abre sozinha quando a pessoa acabou de criar algo nela. No teste, clique na seta antes
    de mexer no que está dentro (elemento escondido não recebe clique).

97. Página que junta dados de várias telas (LANÇAMENTOS) NÃO cria chave nova: lê e grava no formato de cada dona, com um mapa único de destinos
    (o mesmo para criar, mostrar e mudar de lugar). Mudar de lugar = criar no destino e SÓ ENTÃO apagar a origem. Dado derivado (linhas gasto_/
    receita_ do fluxo) é refeito pela mesma regra de quem deriva — nunca editado direto; linha automática de outra tela só ganha atalho.

98. Tirar uma página: ANTES, listar tudo o que só ela fazia (Fluxo de caixa: lançar, FIXOS recorrentes, PDF do mês) e levar para a página nova
    no MESMO formato de dados (neg_fixos, ids fixo_<id>_<data>); o endereço antigo vira redirecionamento (e entra em SEM_MENU do vigia), e
    todo link, menu, sino, agenda, agente e manual que apontava para ela é trocado no mesmo commit.

99. Dado com SITUAÇÃO que vários lugares leem (cachê: neg_equipe_pagamentos → gasto pag_<id> do evento → linha cache_<id> do fluxo): quem muda a
    situação refaz os TRÊS na mesma ação (pagarCache → cacheNoEvento → espelharEventos) e a lista mostra o item UMA vez (a origem), nunca as
    cópias derivadas. Botão que abre o Tio Cláudio de outra página usa BWAgente.abrir(false): abrir já escutando derruba o navegador de teste.

100. EVENTO DE VÁRIOS DIAS: `dataFim` (último dia; vazio = um dia; ignorado se não for depois de `data`). Quem lista eventos por dia (agenda do
     Início, agenda de EVENTOS, sino, Tio Cláudio) percorre de data a dataFim; na agenda a CHAVE é a mesma em todos os dias (ev|id|dia): concluir
     uma vez conclui o evento, e PENDENTES mostra uma linha só. "Hoje" em comparação de datas = data LOCAL (o cartão de EVENTOS usava toISOString).

101. (mudou em 20/11 — ver 116) negocio.html e casa.html são GERADOS por `python3 docs/automacoes/gerar-ambientes.py` (molde único + cartoes.json);
     nunca editar na mão. A lista da casa agora é a aba PF dos LANÇAMENTOS (o modo data-lc-modo="casa" acabou).
     Cortar bloco de HTML por texto: o fim "  </div>" também casa com "    </div>" (use "\n  </div>\n") e o teste confere que o conteúdo está VISÍVEL,
     não só que existe (a página saiu com os números escondidos e a contagem passava). `if (x) var a = …; b[a] = …` sem chaves só protege o var.

103. IMAGEM DA IA RECUSADA ("filtro" / "flagged" da Cloudflare) acontece até com pedido inocente: em lote, se a imagem de FRENTE (a base) falhar, pare os
     ângulos desse personagem (sem a base eles saem como pessoas diferentes) e tente outra descrição. Upload no bucket "trends" com upsert:true dá
     "row-level security" (falta regra de update): use upsert:false.
104. ATUALIZAÇÃO DO APP BW (PC): o app só instala o que vem do PRÓPRIO site (downloads/app-versao.json + pacote do mesmo endereço) e confere o
     sha256 antes de copiar; nunca mexe em projetos/, node_modules/ nem ~/.bw-reels; só instala quando a pessoa toca em ATUALIZAR (DEPOIS adia 24 h,
     o menu Atualizações fica marcado) e a tela O QUE MUDOU aparece uma vez na 1ª abertura da versão nova. Lançar versão = subir VERSAO em
     motor/app.mjs + `python3 docs/automacoes/publicar-app.py --pacote … --novidades …` (gera o zip e o json juntos). Teste do atualizador NUNCA
     aponta para a pasta de trabalho (BWREELS_RAIZ_ATU_TESTE): a cópia por cima apagaria o código.
105. App instalado não pode depender de um passo opcional do instalador: quem abre (BW-REELS.bat) confere o que precisa (Node, node_modules) e
     prepara sozinho. Todo .bat sai com CRLF (`file *.bat`): LF quebra goto/rótulos no cmd.
106. BW SKILL (app BW, bw-skills/): skill que vai para usuários é uma VERSÃO PÚBLICA gerada da do dono — pastas, clientes, LUTs e presets dele viram
     {{CAMPOS}} preenchidos no instalador (o teste recusa VALE MINA/FIEMG/E:\\…/C:\\Users\\audio); o nome leva prefixo bw- (não colide com a skill
     do dono). As skills chegam DENTRO do pacote do app (atualizações) e a ponte só atende com login. Cartão que flutua (animação contínua) nunca fica
     "estável" para o Playwright: no teste, clique com force; para a pessoa, a animação pausa no hover.
107. Janela/painel com cabeçalho + conteúdo + rodapé fixo em GRADE ou FLEX: o item que rola precisa de min-height:0 (e a linha da grade minmax(0,1fr)),
     senão cresce com o conteúdo e empurra o rodapé (botões) para fora — no PC do dono, com zoom de 125%, o AVANÇAR sumia. Conteúdo longo: barra de
     rolagem visível + aviso "ROLE PARA VER MAIS". Testar com a tela do dono (1534×816 CSS = 1920×1020 a 125%) e conferir que o rodapé está na tela.
108. ANIMAÇÃO PARA RECORTE (motor/animar.mjs): `--alfa` (.mov ProRes 4444) e `--chroma verde|azul|magenta|#hex` (.mp4 H.264) escondem o fundo do HTML
     (body transparente + tudo com data-fundo some; classe html.bw-recorte para trocar sombra larga por contorno — sombra larga vira mancha no
     chroma key). O render confere se a animação usa a cor do fundo (lente azul do Bê some no fundo azul) e sugere outra. Teste de verdade =
     recortar com o chromakey do ffmpeg e conferir o pixel do fundo e do cartão (motor/teste-recorte.mjs), não só "o arquivo saiu".
109. Do site para o PC (app BW) vão só DADOS: o Estúdio de motion baixa `nome.<fundo>.bwmotion.json` e o app monta o HTML com a cópia LOCAL do motor
     (motor/motion-motor.js, IGUAL ao assets/motion-motor.js — teste-app confere); nunca rodar HTML baixado no Chromium com acesso a arquivos.
     Motor de motion = cada quadro só de t (montar + seek), textos sempre por textContent (marcação no texto vira texto). Teste com mouse:
     elemento fora da tela não recebe clique (scroll_into_view antes) e ◆ por cima da barra pega o toque (escolher barra sem ◆). Inserir trecho
     por texto num arquivo: contar antes quantas vezes o texto aparece (o bloco entrou duas vezes no teste-app).
110. Vídeo com FILMAGEM gerado no navegador: desenhar em CANVAS (BWReelsCelular.gerar com `desenhar(t, ctx)`), nunca foreignObject (ele não
     pega <video>). Antes de cada quadro, cada take é posto no ponto certo e espera o `seeked` (com prazo); a prévia tocando usa play() e só corrige
     quando o take se afasta > 0,3 s. Teste confere a COR de cada cena no MP4 no tempo certo (mídia certa na tela certa) + som com volumedetect
     sem `-v error` (ele esconde a medição). Desfazer grava antes o passo pendente (o histórico espera 0,3 s para juntar mudanças).
     Transição que traz a cena nova + painéis que deslizam = buracos pretos: com transição, a transição é a entrada.
102. PROMPT IA (promptia.html + assets/promptia.js): biblioteca em public.bw_trends (leitura pública, gravação só is_bw_admin, RLS —
     docs/sql/2026-11-19-prompt-ia.sql) + imagens no bucket público "trends" (só ADM envia); a análise manda a imagem para a bw-ia
     (campo "imagem", modelo com VISÃO da Groq) SÓ depois de confirm(), cópia ≤ 768 px JPEG, nada guardado; o promptia.js nunca grava na
     conta (vigia). Modelo de visão da Groq muda de nome: a função tenta uma LISTA (MODELOS_VISAO) e devolve {erro:"visao", detalhe}.
111. Arrastar-e-soltar próprio (pointer events, sem HTML5 drag): mouse começa depois de 5 px; toque só depois de segurar ~220 ms (senão é
     rolagem) e então touchmove com preventDefault (listener passive:false); rolagem na borda num laço de requestAnimationFrame (dedo PARADO
     na borda não gera pointermove); alvo por elementFromPoint com o fantasma em pointer-events:none; clique logo depois do soltar é engolido.
     Teste: mouse do Playwright e toque pelo CDP (Input.dispatchTouchEvent). Tamanho livre de vídeo: o nível do H.264 sobe com a área do quadro.
112. TELA FIXA (regra do dono, 20/11): em toda tela de edição a mídia editada fica SEMPRE à vista e os painéis/menus é que rolam —
     BWFerr.telaFixa (PC: editor na altura da janela, cada painel com rolagem própria; celular: prévia sticky como filha direta do contêiner
     alto — sticky dentro de uma grade solta quando a grade acaba). Editor novo = chamar telaFixa e medir a prévia pela altura do palco.
113. Ferramentas/atalhos comuns (assets/bw-ferramentas.js): tecla sozinha troca de ferramenta, nunca quando se digita num campo; atalho com
     Ctrl não rouba o Ctrl+Z do campo de texto; mensagem de aviso que troca a classe inteira (el.className = …) apaga classes postas por
     outro módulo → marcar com atributo data-*. Menu aberto por TOQUE ignora o clique dos primeiros 450 ms (o dedo que abriu não escolhe);
     Esc que fecha menu/ajuda usa stopImmediatePropagation (senão fechava também o editor).
114. Desfazer com histórico que espera (debounce): o desfazer grava ANTES o passo pendente (Telas em 20/11, Motion de novo no mesmo dia —
     toda cópia desse padrão precisa do mesmo conserto). Laço de requestAnimationFrame: o 1º carimbo pode vir MENOR que performance.now() →
     tempo negativo; o motor aceita t < 0 sem quebrar.
115. Efeito de cor em canvas que precisa valer no iPhone: modos de mistura (saturation, color, soft-light, overlay, multiply) numa camada
     fora da tela + destination-in com a própria mídia; desfoque por reduzir/ampliar. Transição entre clipes = o que sai fica no último
     quadro e o que entra é desenhado por cima com recorte/posição/opacidade; teste confere o PIXEL no meio da transição.

**Aprendidos em 20/11 (AMBIENTES: MINHA EMPRESA × MINHA CASA)**
116. PJ E PF NÃO SE MISTURAM (decisão do dono, 20/11): empresa = chaves neg_* (+ mkt_*), casa = casa_* e inv_*. Toda tela que LISTA, SOMA ou CRIA
     lançamento trabalha num ambiente só (<html data-amb="pj|pf">, ?a=pj|pf, último usado em ui_amb): LANÇAMENTOS (abas PJ | PF; criar() recusa
     destino do outro ambiente; "para onde foi" só dentro do ambiente), PAINEL FINANCEIRO (PAINEL PJ | PAINEL PF), AGENDA (data-amb na caixa;
     tarefa nova leva `amb`; tarefa antiga vai pela categoria: Pessoal/Casa/Saúde = casa). Nenhuma chave nova. Link para LANÇAMENTOS/PAINEL
     sempre com ?a= do ambiente de quem chama. Cor: empresa azul #4C8DFF, casa verde #2FD08A (variáveis --amb no brightway.css).
     Teste de independência = FOTO DO TEXTO das chaves do outro ambiente antes e depois de lançar (docs/testes/teste_ambientes.py) (auto: vigia 7.8c).
117. Tirar um módulo do pacote de uma página (agenda saiu do Início → assets/agenda.js): quem usava a função global de lá (Tio Cláudio →
     window.BWAgendaItens) continua precisando dela — a página carrega o arquivo mesmo sem a caixa na tela. Endereço que ganha ?a= por
     history.replaceState: teste e código que comparavam o FIM do endereço (`endsWith("lancamentos.html")`) passam a olhar se CONTÉM.
118. Página que desenha gráfico com biblioteca de fora (Chart.js) confere `window.Chart` antes: sem internet os números continuam e só o
     gráfico some (o PAINEL FINANCEIRO parava com "Chart is not defined"). inner_text no teste vem com o text-transform da tela (MAIÚSCULAS):
     comparar em minúsculas.

119. Recortar desenho com fundo PRETO e brilho (robô): alfa = o maior entre a SILHUETA cheia (pixels claros → fechar → preencher buracos, para o
     visor escuro não ficar vazado) e o BRILHO (clareza do pixel); no halo, dividir a cor pela clareza para tirar o preto. Conferir sobre um fundo
     colorido. Imagem grande em WEBP (85 KB contra 447 KB em PNG), sempre binária. Padding/gap em % num item posicionado contam pela largura
     do PAI, não do item (as telas do Início ficaram com 84 px de respiro) → usar clamp() em px/vw. Elemento que não para de se mexer (roda que
     "respira") nunca fica estável para o Playwright: clicar com force e, se outro item cobre o centro, num canto visível (position).

**Aprendidos em 20/11 (MODOS DE APARÊNCIA)**
120. MODOS (assets/modos.js + modos.css; decisão do dono, 20/11): modo novo = UM item na lista MODOS do modos.js (id, nome, grupo, base, cores, fx;
     modo de vidro em outra cor = uma linha vidro(...); a escolha é POR APARELHO, decisão do dono) —
     nunca regras de cor por modo espalhadas no CSS. As cores chegam às páginas pelas variáveis que elas já usam (--navy/--gold/--txt…,
     --bw-*) e pelas --m-*; cor nova em página nova = usar variável, não cor escrita. O modo DARK não põe data-modo (a página fica como sempre).
     Modo CLARO só clareia o miolo das páginas da lista CLARO_OK (ajustadas e conferidas no olho); nas outras e nos editores o miolo fica escuro.
     A escolha é só do aparelho (ui_modo, ui_modo_fx, ui_modos_meus) e a imagem da marca é lida no aparelho — nada vai para a conta (auto: vigia 7.8d).
     modos.js fica no <head> de TODA página (auto); página nova gerada por script → pôr no molde também.
121. Regra de modo com seletor mais forte que a regra do estado (.amb-aba no modo claro × .amb-aba.on) apaga o estado: escrever com :not(.on).
     Regra larga tipo ".wrap a{color}" pinta botões que são links (texto sumiu no botão principal). Animar background-position só no eixo X
     (keyframe com o Y explícito) — a linha de luz do topo subia para o meio do título. Efeito em tela = um canvas só, poucas partículas, parado
     com a aba escondida e com "reduzir movimento"; borda de luz por conic-gradient + @property (sem suporte, vira borda parada — aceitável).
122. Página SEM o menu (painéis: header + .hero + .card com cor escrita no próprio arquivo) não acompanha o modo só pelas variáveis: fundo de cartão
     em rgba/hex fixo fica escuro no modo claro. Regras do modo para essas páginas ficam num bloco só do modos.css (PAINÉIS) e o teste percorre
     TODOS os modos em cada painel (teste_modos.py). Gráfico em canvas lê a cor por window.__cv("--var", padrão), nunca cor escrita.
123. Tema "de jogo/filme/marca famosa": nunca usar nome, letreiro, personagem, mapa ou logo de terceiros (nem "parecido"). Fazer tema ORIGINAL de
     gênero (corrida, tático, arcade, fantasia…) com nome próprio; dizer isso ao dono numa frase. Cenário de modo no Início = fx de CSS no
     .hub-palco (::before livre) com seletor mais forte que o do vidro+neon.

**Aprendidos em 20/11 (ESTÚDIO 3D)**
124. 3D no site é MOTOR PRÓPRIO em canvas 2D (assets/bw3d-motor.js — sem biblioteca de fora, sem WebGL: funciona sem internet, no iPhone e
     dentro do BWReelsCelular.gerar com `desenhar(t,ctx)`): projeta, ordena por profundidade (pintor) e pinta cada face com luz; face virada
     para o outro lado some quando a malha é fechada (`fechado`), senão a normal é invertida para iluminar os dois lados. Limite do método:
     uma face grande pode passar à frente de faces pequenas — modelo fechado e bem exportado resolve. Leitores: GLB (sem Draco/meshopt — o
     JSON do GLB pode vir terminado em \0, tirar antes do JSON.parse; baseColorFactor é LINEAR → converter para sRGB), OBJ e STL (texto e binário).
125. Logo/arte em relevo não se desenha fatia por fatia (dezenas de desenhos por quadro): "esfrega" a silhueta na direção da espessura
     DOBRANDO o passo (1, 2, 4, 8… em ~7 desenhos) e pinta a parede com `source-in` — sem degrau e rápido. Imagem dentro de um quadro 3D
     (arte no painel de LED, face de um objeto) entra por transformação afim com 3 cantos (ctx.transform, nunca setTransform: apaga o
     que já está na tela).
126. Prova de PIXEL com animação ligada é loteria: no teste, PARAR o giro e desenhar em t=0 antes de medir (uma conferência pegava o quadro
     em que a câmera estava atrás do painel). Medir cor CONTANDO os pixels da tela inteira, não pelas "4 cores mais comuns" de uma amostragem.
     Teste que mede se algo anima tem de durar mais que a pausa da animação (a prévia das transições fica ~0,5 s parada a cada 1,8 s → 4 fotos em 1,2 s).
127. Plano colado na frente de uma grade de faces (a arte em cima dos módulos de LED) entra na ordem pela profundidade do canto MAIS PERTO,
     nunca pela média — com a média, metade dos módulos fica na frente da arte.

128. Recurso que depende da MÁQUINA do usuário (placa de vídeo): ler pelo WebGL (WEBGL_debug_renderer_info) dá o NOME, nunca a VRAM —
     a memória sai de uma tabela de modelos e o usuário CONFIRMA num seletor (ui_3d_maquina), que passa a mandar; a leitura fica no módulo
     (BW3DPlano.maquina), nunca uma cópia na tela, senão recarregar volta ao valor estimado. Veredito honesto: os geradores 3D abertos rodam
     em CUDA, então placa AMD/Intel/Apple com 24 GB NÃO "aguenta" — cai em nuvem; número de VRAM de modelo de IA leva a data da conferência
     (auto: teste_3d_plano.py, vigia 7.8e).

129. O navegador NÃO enxerga a placa dedicada de um notebook: o WebGL do Chrome no PC do dono (RTX 3050 6 GB Laptop) devolveu
     "Intel(R) UHD Graphics" — o Chrome roda no vídeo integrado para poupar bateria. Leitura de hardware pelo navegador é PALPITE:
     quando vier integrada (ou vazia), avisar que em notebook é normal e pedir MARCA + memória da placa de verdade (ui_3d_maquina
     guarda as duas); nunca cravar "esta máquina não tem placa". O número certo só vem do app BW (nvidia-smi/wmic no PC) (auto: teste_3d_plano.py).

130. IA PESADA NO PC DO USUÁRIO (app BW, motor/gerador3d.mjs): instalar é um CAMINHO de etapas gravadas em disco (estado.json), que
     RETOMA de onde parou e mostra o log real de cada comando — nunca um botão só que trava sem explicar. Tudo em ~/.bw-reels/3d (regra 104:
     a atualização do app não toca lá); nomes de repositório, modelo, subpasta e requisitos lidos na página oficial NO DIA (20/11: repo
     Tencent-Hunyuan/Hunyuan3D-2, modelo tencent/Hunyuan3D-2mini subpasta hunyuan3d-dit-v2-mini, mínimo 6 GB VRAM / 16 GB RAM / 20 GB disco,
     licença tencent-hunyuan-community que o autor NÃO libera na União Europeia — mostrar e pedir aceite ANTES de baixar). O julgamento da
     máquina é o MESMO no real e no simulado (uma função julgar()), senão o teste passa com aviso que o usuário nunca vê. Teste com os
     comandos SIMULADOS (BW3D_SIMULADO=1) conferindo o ROTEIRO gerado (modelo certo, cuda, sem rede) — o teste de verdade é no PC com placa.

131. Conteúdo que é a TELA PRINCIPAL de um modo não pode nascer dentro de uma seção dobrável compartilhada: o PLANO DO PROJETO era
     desenhado dentro da 1ª caixa do painel (data-seta="d3obj", título "O MODELO") e, para quem já tinha fechado essa seta em outro modo
     (ui_dobras), o modo abria com o painel VAZIO — o teste passava porque media só se o elemento EXISTIA. Teste de conteúdo principal
     usa is_visible(), e ainda com a seta do outro modo FECHADA de propósito antes de recarregar (auto: teste_3d_plano.py).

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
133. NÃO hospedar instalador de terceiros (python.exe, git.exe) no nosso site: envelhece, pesa e a licença é deles — instalar pelo winget.
     Pasta com arquivo baixado dentro da pasta do Studio entra no BW-Setup.exe pelo robocopy /E: o GERAR-INSTALADOR.bat ignora
     "IA ARQUIVOS EXE", downloads-externos e qualquer *.exe/*.msi solto.

134. RELEVO 3D (logo) tem DOIS LADOS: a face virada para a câmera quando se olha por trás não pode sair chapada — com `doisLados`
     (padrão) a arte volta, ESPELHADA no espaço do objeto (cantos 1,0,2 em vez de 0,1,3), o que a deixa LEGÍVEL na tela, como letreiro
     impresso dos dois lados; desligado, traseira lisa na cor do material (relevo de parede). Imagem derivada (sombrear/pintar/metal) usa
     canvas PRÓPRIO cacheado, nunca o TMP, que está montando a cena.
135. MOVIMENTO DE CÂMERA no vídeo não é só "girar 360°" (numa logo, metade do vídeo é a traseira): tabela MOVIMENTOS com `laco` —
     quem fecha em loop (vai e volta, giro, parado) anda por `t % seg`, quem é de UMA VEZ SÓ (chegando, revelar, meia volta) anda por
     `min(1, t/seg)`, senão o ÚLTIMO quadro do vídeo salta de volta para o primeiro (`8 % 8 === 0`). Cada movimento traz na tela para que
     serve. Teste mede a câmera em t=0, no meio e no fim (auto: teste_3d.py).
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

139. AMBIENTE ÚNICO (decisão do dono, 20/11): a LINHA DO TEMPO é o centro e as ferramentas criam para ela. Toda criação passa pela
     biblioteca ÚNICA (assets/bw-criacoes.js, IndexedDB bw_criacoes, nada sai do aparelho) e entra no editor de vídeo como a mídia
     "bc-<id da criação>", levando consigo a ferramenta de origem e o id do projeto: o ✎ reabre lá (?p=&voltar=video&criacao=) e o que
     voltar TROCA NO LUGAR — mesmo clipe, mesmos cortes, efeitos e volume (só encurta se o arquivo novo for mais curto). Botão novo numa
     ferramenta = `BWCriacoes.aoLado("<id do botão de baixar>", {…})`: nasce ao lado do que já existe, copiando a classe dele, sem mexer no
     HTML da página; a barra "⟵ linha do tempo" também se injeta sozinha (auto: vigia 7.8f, docs/testes/teste_criacoes.py).
140. Função que ENTREGA algo para uma lista tem de redesenhar a lista: trazerCriacao punha o clipe na linha do tempo mas não chamava
     desenharLib(), e a criação "não aparecia" na biblioteca (tudo() redesenha a linha do tempo e a prévia, não a biblioteca). Faixa
     injetada em página com menu NUNCA entra na `.bw-shell` (é flex: vira uma coluna ao lado do menu e estoura a tela) — vai no `.wrap`.
     Teste que muda o projeto por JS e recarrega a página espera o guardar() (400 ms) antes do reload, senão lê o estado velho.

141. BIBLIOTECA DE FORA SEM VERSÃO FIXA é armadilha: o requirements.txt do Tencent não fixa nada, o pip trouxe transformers 5.x e o
     modelo não carregou (a 5 renomeou a atenção do DINOv2; o checkpoint guarda attention.attention.query/key/value) — 8 etapas passavam e
     só o teste final quebrava. Toda receita que instala código de terceiros tem uma lista PINOS (pacote + motivo + data) aplicada DEPOIS do
     `pip install -e .` (que também sobe versão), e a etapa onde os pinos moram entra na lista do que o TENTAR DE NOVO refaz (auto:
     teste-gerador3d.mjs confere que o pino roda e que roda depois do -e .). FIXAR UM PACOTE SÓ NÃO BASTA: rebaixar o transformers rebaixa o
     huggingface_hub e o diffusers novo para de importar (ImportError resolve_revision) — o grupo que depende um do outro vai NUM comando só
     (`transformers==4.46.3 diffusers==0.31.0`, a receita do Hunyuan3D), para o pip resolver o conjunto. E o DIAGNÓSTICO na tela não pode
     mentir: o regex de rede tinha a palavra solta `resolve` e anunciou um erro de versão como "a internet caiu" → regra própria para
     ImportError e padrões de rede específicos (ConnectionError, Max retries, Failed to resolve), com teste que prova a separação.

**Aprendidos em 21/11 (EDITOR DE VÍDEO estilo CapCut: chroma, cor, som, painéis livres, modo foco)**
142. MODO FOCO (decisão do dono, 21/11): página de EDIÇÃO ou CRIAÇÃO não mostra menu lateral, topo nem abas de baixo — só a setinha ‹ de voltar
     e um ☰ discreto (layout.js, lista FOCO). Editor novo = entrar na lista FOCO e conferir com is_visible que o topo sumiu.
143. TUDO SE OMITE, ESTICA, DESCOLA E MOVE (dono, 21/11): editor com TELA FIXA ganha os PAINÉIS LIVRES do bw-ferramentas.js (barrinha ⠿ com
     ⇱ descolar e ✕ esconder; ＋ NOME traz de volta; a beirada da prévia estica a largura; a barrinha de baixo estica a altura). Esconder =
     NÃO ocupar lugar (o espaço vai para a prévia). bw-ferramentas.js não guarda nada: o editor passa painelLer/painelGravar (ui_<editor>_paineis).
     Painel redesenhado com innerHTML apaga a barrinha → o editor desenha num CORPO próprio dentro do painel (o 3D apagava a ⠿ ao trocar de modo).
     Mudou a altura/largura do palco por outro motivo (camada nova na linha do tempo, painel escondido) → ResizeObserver no palco refaz a medida
     da prévia (os botões de TOCAR ficavam cortados embaixo).
144. Painel posto em display:none é invisível para offsetParent, e o mesmo vale para position:fixed (offsetParent = null mesmo VISÍVEL):
     para saber se um elemento está na tela use getClientRects().length (a janela solta "sumia" para o ResizeObserver e para o teste).
145. COR POR TAKE (assets/bw-cor.js): a MESMA conta no WebGL e no plano B em 2D (celular sem WebGL); o teste compara os dois pixel a pixel
     (diferença ≤ 6/255). getImageData devolve cor SEM pré-multiplicar — não dividir pelo alfa de novo. Ordem: chroma → cor → efeito.
     O texto já usa c.cor (cor da letra): ajuste de cor do take mora em c.grade. Predefinições = preferência do aparelho (ui_ve_cor_predef).
146. TRATAMENTO DE ÁUDIO: cada take passa por corta-grave → corta-agudo → presença → compressor → volume → MESTRE (o mesmo MESTRE que vai
     para a gravação), então prévia e arquivo exportado têm o MESMO som. Prova = medir o ARQUIVO exportado com ffmpeg (lowpass/highpass +
     volumedetect): zumbido 50 Hz caiu, tom subiu com o NORMALIZAR e o pico não passou de 0 dBFS. Medir som (normalizar, forma de onda)
     decodifica o arquivo inteiro no aparelho: só até 200 MB (arquivo maior = aviso, nunca travar o celular).
147. Teste com prompt() (nome da predefinição): o Playwright aceita o prompt VAZIO se não passar o texto → `d.accept(d.default_value)`.
148. CHROMA não tem um padrão que sirva para todo projeto (dono, 21/11: luz, distância do fundo, roupa e pele mudam tudo): AUTOMÁTICO por
     NÍVEIS (cada nível sobe intensidade, suavidade da borda, limpeza e sombra juntos, e o app indica o nível pela variação do fundo nas
     bordas) + MANUAL com as 4 barras. Calibrar os níveis com filmagem REAL de verde, não só com fundo sintético.


**Aprendidos em 22/11 (editor de vídeo: arrastar, camadas e prévia)**
149. CAMADAS DINÂMICAS no editor de vídeo: id = família + número (v1, v2, v3… · tx, tx2… · a1, a2, a3…), lista calculada por trilhas() — nunca uma
     lista fixa de ids no código (desenhar, seleção na prévia, máscara e o seletor de camada usam fam()). Take solto em cima de outro da mesma
     camada → novaTrilha(); camada vazia some sozinha. Altura por camada em P.alt (Alt + rodinha, mínimo 22 px) — nome e faixa com a MESMA altura.
150. Arrastar da biblioteca com pointer events: a miniatura <img> começava o arrastar NATIVO do navegador e engolia os pointermove (o fantasma
     ficava parado) → dragstart com preventDefault na biblioteca; pointercancel sempre encerra o arraste. No celular a biblioteca fica LONGE
     da linha do tempo: dedo parado perto da borda rola a PÁGINA (não só a linha do tempo). Teste: CDP touch com o dedo parado na borda.
151. Marcador sobre a emenda (◆) pega o clique de quem mira a ponta de um take curto: o teste do menu mira o MEIO do take; a emenda tem o
     próprio botão direito (lista de transições). Tocar/clicar na prévia abre o MENU só quando não houve arraste (> 5 px).

**Aprendidos em 22/11 (editor de vídeo com cara de APP no celular)**
152. LAYOUT DE APP (assets/ve-app.js + ve-app.css, decisão do dono com prints do CapCut): no celular/tablet (≤ 900 px ou toque ≤ 1180 px) o editor
     vira app — topo fino, prévia grande, ▶ no meio, linha do tempo fina com a AGULHA PARADA NO MEIO (rolar = andar no vídeo; padding de meia
     largura no #veRolo, scrollLeft = T × PPS), FAIXA DE FERRAMENTAS que rola para o lado e muda com a seleção, FOLHA de baixo com UM grupo do
     AJUSTES (o grupo leva data-g; a folha esconde os outros). O ve-app.js NÃO desenha nada de novo: MOVE os pedaços que o video-editor.js já
     desenha (#veProp, #veMidia, #veCriar…) e clica nos MESMOS botões — mudança de função continua sendo feita no video-editor.js. Ele vem ANTES
     do video-editor.js (liga html.ve-app; vigia 7.8h). No app, dedo em take NÃO escolhido rola; toque (click) escolhe; segurar abre as opções.
     UM layout só no celular (dono, 22/11: "deixe um só") — ?layout=classico existe só para os testes de função antigos; o teste_video_app.py cobre o app.
153. Botão fixo por cima da linha do tempo (＋) pega o toque de quem mira o MEIO de uma camada comprida: no teste, tocar na parte visível do take.
     Faixa que rola para o lado: o ‹ VOLTAR fica preso à esquerda (position:sticky), senão some quando a pessoa rola até o fim. Toque no "vazio" antes
     do tempo zero cai no PADDING do #veRolo, não no #veFaixas: ouvir o toque no contêiner que rola. Folha que reusa a biblioteca volta a aba certa
     (a aba de transições ficava aberta e o "trocar pelo meu take" mostrava a biblioteca vazia). Peça que outro módulo põe no layout antigo
     (#vmFaixa dos modelos) precisa ser trazida para o app.

**Aprendidos em 22/11 (abertura do app BW com cara de software)**
154. APP BW = SOFTWARE, não site (dono, 22/11): a janela abre MAXIMIZADA (--start-maximized); a 1ª tela é a ABERTURA (app/index.html, núcleo em
     tela cheia + BRIGHTWAY · SEU SOFTWARE INTELIGENTE + ENTRAR no centro) e o ENTRAR leva à página do robô (index.html). As ferramentas do PC
     ficam em app/index.html#pc (link da abertura e botão ⌂ BW). Dentro do app as páginas da plataforma ganham html.bw-no-app (modos.js, quando
     window.BW_APP existe): menu lateral SEMPRE escondido (☰ abre por cima, toque fora fecha), sem abas de celular, largura total e tudo que tem a
     classe so-web some (APP DOWNLOAD, instalar no celular, BAIXAR O APP). Opção nova que só serve na web = classe so-web.
155. Camada em tela cheia por cima da página (abertura): toda folha/aviso que precisa aparecer na hora (atualização, O QUE MUDOU) fica com
     z-index MAIOR que ela; teste que precisa das ferramentas abre com #pc — e, como trocar só o #hash não recarrega, o goto leva ?r=<agora>#pc.
     Elemento que vira gaveta escondida por transform continua "visível" para o Playwright; antes de clicar num item dela, abrir a gaveta.
156. Animação de abertura é DESENHO PRÓPRIO em canvas (nada de vídeo de terceiros): o mapa do globo vem do world-atlas/Natural Earth
     (domínio público) gerado uma vez em índices de uma esfera de Fibonacci (base36, ~4 KB). Vídeo do dono só se for dele (app/abertura.mp4,
     toca 1 vez por sessão e passa para o canvas). Escala de elipse em canvas nunca pode ser negativa (Math.max/abs) — o arc com raio
     negativo derrubava o quadro. Espelho: no globo, X da tela = cx − x·R (senão os continentes saem invertidos).
157. MODO PADRÃO = PRETO E BRANCO (pb) para quem não escolheu (modos.js PADRAO); excluir o modo da marca volta para o padrão.

**Aprendidos em 22/11 (BW SMART e caixa única do Tio Cláudio)**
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
**Aprendidos em 22/11 (mídia, ⋯ da prévia e tela parada)**
162. MÍDIA QUE NÃO ABRE (vídeo HEVC/H.265, foto HEIC do iPhone, codec raro) entrava calada com 5 s e tela preta: quem importa marca `m.ruim` (sem metadados /
     sem quadro / imagem que não carrega), mostra ⚠ NÃO ABRE AQUI na biblioteca e o aviso diz o que fazer (iPhone: Câmera → Formatos → Mais compatível).
     Vários arquivos: aviso "Trazendo N de M" e a biblioteca redesenhada a cada um. No celular, pôr um item (mídia ou som) FECHA a folha e avisa onde
     entrou — a folha aberta fazia parecer que nada tinha acontecido. AVISO por cima da prévia/linha do tempo = pointer-events:none (engolia toques).
163. Opções da prévia ficam nos ⋯ discretos no canto de cima (editor de vídeo #veOpcP, Motion #moOpcP); CLICAR na prévia não abre menu (dono: "não ficou
     bom"); o botão direito continua. Botão posto por cima de algo que muda de tamanho/zoom: posição recalculada (ResizeObserver).
164. TELA PARADA (dono: "ao rolar as ferramentas a tela anda junto como bloco"): páginas de edição (bw-foco) com overscroll-behavior none no html/body e
     overscroll-behavior-x none em tudo; faixas que rolam com touch-action pan-x. NUNCA overflow-x:hidden no BODY: vira área de rolagem própria e a
     prévia sticky some (no teste ela foi parar a −942 px) — use overflow-x:hidden só no html e overflow-x:clip no body. Ações de botão/tecla
     (aparar, dividir, duplicar, apagar, colar, pôr take) gravam o passo do desfazer NA HORA (antes duas ações em < 0,3 s viravam um passo só);
     ligações diretas (onclick = dividir) viram funções que chamam pelo nome, para valer a versão embrulhada (auto: teste_video_midia.py).

**Aprendidos em 22/11 (Motion com cara de app no celular)**
165. DESFAZER QUE PRECISA DE DOIS TOQUES: a foto do histórico não pode conter carimbo que o SALVAR muda sozinho (P.atualizado = Date.now()
     700 ms depois): o desfazer via "mudou" e gravava um passo igual com outro carimbo. Foto do histórico = JSON sem o carimbo (foto() no
     motion.js e no telas.js). Teste do desfazer = UM toque, esperando o salvar passar (> 0,8 s).
166. LAYOUT DE APP no celular (assets/mo-app.js, mesmo jeito do ve-app.js): só EMPRESTA os pedaços do editor e devolve ao lugar ao fechar a folha;
     o editor expõe uma API (BWMotionEditor.sel/tocar/pxs/cortar…) e avisa a troca de item por evento (bw-mo-sel). Linha do tempo com folga de meia
     tela: toda conta de ponteiro usa o começo do tempo zero (bx() = borda + padding), nunca a borda. Grade da casca com grid-template-columns
     minmax(0,1fr): no 16:9 a prévia alargava a coluna e a faixa saía da tela. Filtro de seção pega só as seções de cima (:scope > .mo-g) — a
     biblioteca tem .mo-g dentro e sumia. Testes antigos de função a 390 px abrem com ?layout=classico.

**Aprendidos em 22/11 (faixas que "descolam", segurar e arrastar, menu atrás do robô)**
167. FAIXA QUE "DESCOLA PARA O LADO" no celular (dono, 22/11): é o ELÁSTICO da rolagem nativa do navegador nas pontas (iPhone principalmente) —
     overscroll-behavior só impede passar para a página, não tira o quique da própria faixa. Faixas e linha do tempo dos apps de edição usam
     BWFerr.faixaFirme (bw-ferramentas.js): overflow-x hidden + touch-action pan-y, o dedo move o scrollLeft preso entre 0 e o fim, com inércia;
     clique logo depois de arrastar é engolido; setinhas ‹ › discretas nas pontas (toque anda ~60%, segurar anda direto). Seta que some quando
     chega na ponta continua pegando o toque por 450 ms (.pressa) — senão o toque CAI no botão de baixo e abre outra ferramenta (achado no teste).
     Evento touchstart sintético (new Event) não tem touches: conferir antes de ler .length.
168. NO TOQUE, SEGURAR O DEDO NÃO ABRE MENU (dono, 22/11: "atrapalha o arraste"): BWFerr.contexto só abre com botão direito (contextmenu
     confiável vindo de mouse); as opções no celular ficam no ⋯ MAIS da faixa (contextmenu por código, isTrusted false). Segurar ~0,3 s PARADO
     num take/barra não escolhido PEGA e já arrasta (video-editor segurarPegar, motion SEGM); window.__bwSegurando faz a faixaFirme parar de rolar.
     Item redesenhado no meio do toque perde os eventos: setPointerCapture no contêiner ao pegar. Teste de arrastar: item com espaço para andar.
169. MENU de caixa dentro de bloco com z-index baixo fica ATRÁS do que vem por cima (roda do robô, botão do Tio Cláudio): o menu vai para o
     <body>, position:fixed, z-index alto, reposicionado no scroll/resize (bw-pede.js). Fechar no scroll quebrava: o clique do teste rola a
     página antes. Teste: elementFromPoint em vários pontos do menu = o próprio menu (teste_pede.py).
170. LAYOUT DE APP QUE "PISCA" O LAYOUT ANTIGO ao abrir (dono, 22/11): a casca só montava depois que o editor carregava. A decisão "é app?"
     roda num <script> pequeno no <head> (classe html.app-cedo) e o CSS do app esconde a tela antiga (body>* visibility:hidden + ponto girando)
     até a casca montar; quem não é app tira a classe na hora. Teste: no DOMContentLoaded a .wrap já está hidden (teste_video_app/motion_app).
     Telas: sem menu ao segurar, cada cena e cada mídia ganharam um ⋯ discreto (data-mais) que abre as opções.

**Aprendidos em 22/11 (ÁLBUM 3D E EFEITOS)**
171. ÁLBUM 3D (album3d.html + assets/album-motor.js + assets/album.js; dono: "modelos definidos, só substitui os arquivos; álbum; efeitos 3D com
     vídeo e imagem; celular e PC; biblioteca vasta"): modelo novo = UM mod({...}) com quadro(t) → peças + câmera (nunca código espalhado);
     fotos/vídeos/música só no IndexedDB bw_album (vigia). Projeção normalizada: dist muda só a perspectiva — aproximar/afastar é cam.zoom
     (A.fit). Sombra e transparência por CAMADA (source-atop + colar com a opacidade): triângulo a triângulo deixa listras nas emendas.
     Revisar TODO modelo numa folha de quadros antes de publicar (achou grade pequena, faixa bagunçada, filme sumindo). Entra também como
     botão-link nos modos do ESTÚDIO 3D (o laço de cliques dos modos só liga quem tem data-m) (auto: teste_album.py).

**Aprendidos em 22/11 (arrastar sem aplicar sozinho; transição na agulha)**
172. ARRASTAR NÃO DECIDE PELO USUÁRIO (dono, 22/11 10:05): aviso que mostra escolhas NUNCA aplica uma delas ao soltar. Editor de vídeo: take
     cobrindo ≥ 60% do outro (e o ponteiro em cima dele) → ao soltar abre a ESCOLHA (#veEscolha: TROCAR / SUBSTITUIR / PÔR POR CIMA / CANCELAR;
     Esc ou toque fora = cancelar, o take volta); menos que isso = ENCOSTAR no vizinho (sem trocar nem criar camada). Camada nova "na hora" durante
     o arraste acabou. Motion: barra levada a outra camada → escolha #moEscolha (trocar / por cima / por baixo / cancelar). TRANSIÇÃO vai na EMENDA
     da AGULHA (emendaNaAgulha, ◆ acende amarelo, tolerância 14 px); longe da emenda o toque só avisa — nunca aplica em take errado. Teste de
     arrastar usa take com espaço livre (encostar no vizinho agora não move) (auto: teste_video_arrastar.py, teste_motion_ferramentas.py).

**Aprendidos em 22/11 (fotos dos eventos privadas)**
173. FOTO DE EVENTO É PRIVADA (22/11): bucket eventos-midia NÃO é público (docs/sql/2026-11-22-fotos-privadas.sql). O dono abre por link
     temporário (BWSync.urlSegura entende o endereço público antigo dos dois buckets — dado antigo continua valendo como "nome"); o cliente só
     pela Edge Function bw-galeria (token de bw_galerias → links de 1 h, só a pasta do evento, Verify JWT desligado). Pasta sem registro em
     bw_eventos não assina nem para o dono (bw_evento_meu): teste registra o evento com BWSync.registrarAgora e apaga a linha no SQL depois.
     Script comum (bw-sync.js) sempre com ?v= em TODAS as páginas: sem ele o navegador ficou com a versão velha 10 min depois de publicar (auto: vigia 7.7b).

**Aprendidos em 22/11 (reels que ensinam e fotolivros)**
174. Número vindo de lista do usuário: só tratar ponto como milhar quando houver VÍRGULA ("3.500,00"); número que já é number fica como está —
     `String(v).replace(/\./g,'')` transformou 3.5 em 35 e o gráfico do painel ganhou um pico falso (visto na folha de quadros, não no teste).
     Campo novo no editor de cena entra TAMBÉM na lista de ouvintes de input/change (o teste pegou "trocar o comando" sem efeito).
175. Pintor (ordem por profundidade) com peças grandes no mesmo plano (capa, papel, fotos de um livro) falha quando a câmera inclina:
     o papel da esquerda passava para trás da capa. Peças coplanares usam `sobre` (índice da peça-base) + `nivel` (camada) no album-motor.
     Modelo inspirado em template pago (Motion Array etc.): gênero e ideia sim, cópia não (regra 123) — e dizer isso ao dono.

**Aprendidos em 22/11 (GERADOR 3D FUNCIONANDO no PC do dono — a história inteira, para não repetir)**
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

**Aprendidos em 22/11 (BIBLIOTECA DE CONVITES e CONVITE ANIMADO)**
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

**Aprendidos em 22/11 (BIBLIOTECA DO MOTION e biblioteca integrada)**
179. BIBLIOTECA INTEGRADA (assets/motion-biblio.js): o que existe nas outras ferramentas entra no motion como IMAGEM em data: (canvas no aparelho,
     crossOrigin "anonymous" para as do Supabase) — endereço https dentro do projeto não carrega no vídeo feito no aparelho (foreignObject, regra 82)
     nem no app do PC sem internet. O arquivo só LÊ (vigia 7.8k) e começa numa aba SEM rede (desenhos): abrir a página não pode buscar imagem de
     fora sozinha (o teste "nada sai do aparelho" pegou as 60 fotos dos personagens carregando no 1º desenho). Item novo do motor = DESENHO + VIVO
     (só de lt), conferido numa folha de quadros; motor do site e do app IGUAIS (copiar para motor/motion-motor.js na mesma entrega).

**Aprendidos em 22/11 (TAKES QUE "NÃO ABRIAM" — vazamento de players de vídeo)**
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

**Aprendidos em 22/11 (PROXY, JANELA DE EXPORTAR, Criador com setas e TELA É O ASSUNTO)**
182. PROXY e EXPORTAR (assets/bw-proxy.js + video-editor.js): o proxy é feito NO APARELHO (requestVideoFrameCallback → VideoEncoder H.264 → MP4 pelo
     mesmo mux do reels-celular; som AAC, e Opus quando o navegador não tem AAC) e mora no IndexedDB (bw_video v2 "proxies") ou na pasta de cache
     escolhida no ⚙ (File System Access). Editar usa o proxy; EXPORTAR usa SEMPRE o original (usarOriginais) no tamanho do preset (SAIDA) e volta
     para o proxy no fim. Preset de rede social = resolução + fps + Mbps + AAC conferidos na página oficial do dia (YouTube 4K 45 Mbps, Full HD 12,
     Instagram 1080 a 10). Biblioteca de terceiros que só um botão usa (JSZip da sequência de imagens) vem de CÓPIA LOCAL e só quando o botão é
     tocado — CDN no <script> da página fez o teste "nada saiu para a internet" falhar. Atributo novo na janela: procurar antes (data-aba já era
     das abas da mídia → data-exaba). Teste confere o tamanho pela conta do projeto (tamReal), não por um número fixo (o "16:9" daqui é 1280×720).
183. SETAS EM TODA FERRAMENTA (BWDobras.agrupar, layout.js): título + irmãos até o próximo título viram uma seção com seta; conteúdo redesenhado por
     innerHTML (ajustes do Criador) chama BWDobras.aplicar(caixa) no fim e marca a caixa com data-seta-livre para o agrupar de fora não mexer
     nela. Seção que tem os BOTÕES DE AÇÃO logo abaixo não começa fechada (o "Formato" fechado escondeu ✨ CRIAR e FUNDOS PRONTOS). ▸ FECHAR TUDO /
     ▾ ABRIR TUDO no topo; teste clica em ABRIR TUDO antes de mexer no que está dentro.
184. A TELA É O ASSUNTO (dono, 22/11): toda ferramenta de criação usa BWFerr.telaFixa + painéis livres (Criador entrou); a coluna de ajustes é
     estreita e a prévia é 1fr. Painel escondido vira BORDA fina no lugar dele (▸/◂/▴ + nome na vertical) — tocar na borda traz de volta; ⛶ SÓ A
     TELA (ou Tab) esconde todos de uma vez e lembra o que já estava escondido. Teste de "escondido" mede a LARGURA (≤ 20 px), não getClientRects.
185. BOTÃO DAS FERRAMENTAS = um só (brightway.css, html.bw-foco): grafite com relevo e sombra para .bw-btn e para ve-bt/mo-bt/tl-bt/d3-bt/al-bt/
     rl-bt/pg-bt; o principal (.pri) só ganha letra âmbar; estados (.on/.perigo) mantêm a cor. Botão novo de ferramenta usa uma dessas classes.
186. Segurar 0,5 s num objeto da prévia (Criador, objetos animados) abre as opções (maior, menor, virar, duplicar, frente/trás, apagar) pelo BWFerr.menu,
     o mesmo do botão direito; Delete apaga, Ctrl+D duplica, Esc solta. Menu aberto por toque ignora o clique dos primeiros 450 ms (teste espera).
187. EDITOR DE FOTOS — ENTRADA com BIBLIOTECA (assets/fotos-inicio.js): palco grande + BIBLIOTECA (RECENTES no IndexedDB bw_fotos_rec, até 40;
     CRIAÇÕES; ★ MARCA). Elemento que outro arquivo já ligou (input #arquivos, #solta) é MOVIDO, nunca recriado por innerHTML (perde o onchange).
     Foto reaberta da biblioteca não entra de novo nas recentes (flag durante o adicionar — o MutationObserver chega antes do fim). Safari do
     iPhone novo (vidro "Liquid Glass") desfoca uma faixa maior: barra do editor desce 48 px + bloco liso da mesma cor por trás.

**Aprendidos em 22/11 à noite (som do proxy e camadas no iPhone)**
188. SOM DE TAKE DE CÂMERA (dono: "o proxy avisou que não teria áudio"): nunca decodeAudioData no ARQUIVO INTEIRO de vídeo — take de 1–2,5 GB
     estoura a memória ou é pulado. bw-proxy.js lê o ÍNDICE do MP4/MOV (moov → stsd/stsz/stsc/stco|co64 + elst) e só os pedaços de SOM por blob.slice:
     PCM de câmera (Sony XAVC = "twos" 16 bits big-endian; "sowt", "in24/in32" com caixa enda, "fl32", "ipcm" com pcmC, QuickTime v0 com stsz=1 por
     QUADRO) vira número direto; AAC vai pelo AudioDecoder com o ASC do esds; elst manda pular o aquecimento do AAC (~1024 amostras = 21 ms). Leitura
     em blocos que só juntam pedaços a < 64 KB um do outro (ffmpeg intercala som a cada quadro: com 4 MB de folga lia o arquivo todo). O aviso diz o
     MOTIVO (formato, sem índice, sem faixa). Prova: take REAL do dono (CASSIO7460.MP4, 200 MB) → leu 1 MB, amostras iguais às do ffmpeg, proxy com som
     no mesmo volume (−30,6 dB) (auto: docs/testes/teste_proxy_som.py com Google Chrome).
189. iPhone: <input type=file> criado no JS e NÃO posto na página abre a galeria mas o change não dispara ("camadas não acrescenta a foto"). Todo
     seletor de arquivo vai DENTRO da página (escondido fora da tela) e sai depois do change. Teste clica no BOTÃO de verdade (expect_file_chooser),
     não só chama a função.

190. iPhone "TOPO EMBAÇADO" no app instalado (print do dono, 22/11): o meta apple-mobile-web-app-status-bar-style="black-translucent" põe a
     PÁGINA INTEIRA por baixo da barra de status, e o iOS novo embaça o que passa por baixo dela (‹ e título da página borrados ao rolar).
     Todas as páginas usam "black" (barra de status opaca, página começa abaixo dela) — o app lê isso da página de abertura, então o usuário
     precisa FECHAR e abrir o app de novo (ou tirar e pôr de novo na tela de início). Página com viewport-fit=cover desce env(safe-area-inset-top).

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

**Aprendidos em 22/11 à noite (linha do tempo, camadas e máscara por seleção)**
197. iPhone decide a rolagem nativa no PRIMEIRO touchmove: rolagem própria (faixaFirme) faz preventDefault desde o começo do gesto e, na vertical, rola
     por JS (opção `vertical`) — senão a tela inteira "quica" e o preventDefault depois já não vale (cancelable false). Página-app trava o resto
     (touchmove fora das folhas + gesturestart) para não ampliar com dois dedos. Segurar e arrastar take: touchmove com preventDefault enquanto pego,
     senão subir/descer vira rolagem e o navegador cancela o arraste (pointercancel).
198. Take levado ACIMA ou ABAIXO das camadas da família (vídeo/foto, texto, som) = camada nova ao SOLTAR (vertNova/camadaNova); "abaixo de tudo" renumera
     a família e P.alt. Arraste só vertical também conta como mover. Área que arrasta o tempo (#veRolo) ocupa a altura toda da linha do tempo.
199. Ação que precisa de "um take" (texto atrás da pessoa) usa takeAlvo(): escolhido → último escolhido → o da agulha → o primeiro — no celular abrir um submenu
     larga a seleção. Cópia do arquivo na memória no iPhone só até 300 MB e com try/catch (antes falhava calado como "não é vídeo").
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
204. SELEÇÃO DE VÁRIOS (editor de vídeo, PC): arrastar a partir do VAZIO da linha do tempo = LAÇO (GRUPO de ids; SEL segue sendo o take dos AJUSTES); Ctrl/Shift +
     clique põe/tira; Ctrl+A todos; arrastar um do grupo move todos (trava no zero pelo mais à esquerda); Delete, Ctrl+C/V e duplicar valem para o grupo; clique simples
     no vazio solta. Toda função que redesenha os takes repõe a classe .multi. AVISO de editor = pílula pequena e neutra no alto (2 linhas no máximo, pontinho verde/
     vermelho), nunca caixa colorida grande.

205. iPhone: <video> criado só para LER só entrega o 1º QUADRO depois de play() (mudo, playsinline) — sem isso loadeddata/seeked não chegam e o vídeo da
     própria câmera (.MOV) era marcado "não abre neste navegador". Regra: "não abre" = sem metadados/sem tamanho de imagem; faltar a MINIATURA não é "não abre".
     Opção que aceita função (nome da criação) é CHAMADA antes de virar texto (o take aparecia como "function () { return (E.campo…").
206. Rebote da página no iPhone (app instalado): corpo position:fixed + touch-action:none na casca do app (só as folhas que rolam ficam pan-y). Com a biblioteca
     vazia, o ＋ da linha do tempo é o próprio seletor de arquivos (input por cima; casca em <div role=button>, não <button>).

**Aprendidos em 23/11 (UM PADRÃO SÓ — regra do dono)**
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

**Aprendidos em 23/11 (ANÁLISE DE SEGURANÇA — CSP, selo de integridade e bibliotecas com falha)**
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

**Aprendidos em 23/11 à noite (biblioteca do editor e a pasta do usuário)**
209. PACOTE COMPRADO PELA PESSOA (dono, 23/11: "o pacote é meu, consegue pelo menos utilizar?"): entra pela aba ★ MINHA PASTA do editor de vídeo —
     showDirectoryPicker em modo "read", o atalho fica no IndexedDB do aparelho (cfg minhaPasta) e o navegador pede de novo a autorização a cada
     abertura (botão 🔓 ABRIR). Só lê, nunca copia para a plataforma nem envia (regra 178 continua: nada de terceiros na biblioteca de todos).
     Leve: lista só a pasta aberta (240 por vez), miniatura só da imagem que aparece (IntersectionObserver, ≤ 300 guardadas), vídeo sem prévia,
     arquivo de outro programa (.mogrt/.prproj/.aep/.cube) só contado. Fonte da pasta vira FontFace e fica guardada no aparelho (cfg fontes).
     Biblioteca da casa = só criação própria ou CC0; Pixabay NÃO (proíbe distribuir "standalone"). Teste com pasta de verdade do navegador (OPFS
     navigator.storage.getDirectory) no lugar do seletor (docs/testes/teste_video_pasta.py). Som sintetizado novo: medir o PICO de cada um (nenhum
     mudo, nenhum ≥ 1,0) antes de publicar.

**Aprendidos em 23/11 à noite (qualidade total parado, COR AVANÇADA, placa de vídeo, atalhos)**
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
212. PLACA DE VÍDEO no painel do projeto: o navegador diz qual placa ELE usa e se desenho, leitura (mediaCapabilities.powerEfficient) e gravação
     (VideoEncoder prefer-hardware) vão pela placa — verde/âmbar/vermelho; a % de uso o navegador não lê (a tela diz onde ver); placa de verdade só pelo app BW.
213. ATALHOS: lista de teclas do BWFerr.atalhos é separada por vírgula → a própria vírgula e o ponto se escrevem "virgula" e "ponto". Alt + arrastar
     duplica (a cópia fica no lugar; clique sem arrastar desfaz a cópia). Velocidade do play (L 2×/4×/8×, J para trás) nunca vale na gravação (GRAV).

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
217. RÉGUA QUE ESTICA (editor de vídeo no celular, dono 24/11): arrastar a régua na VERTICAL muda a altura da linha do tempo (a prévia encolhe/cresce) e as
     camadas ENCAIXAM (__video.escalaAlt: só no layout de app, não grava no projeto; base = altura das faixas na tela ÷ escala). Nunca crescem ao diminuir
     a linha do tempo; encolhem só se não couberem (mín. 22 px). Na horizontal a régua anda no tempo. Dois toques na régua = tamanho padrão;
     altura em ui_ve_tl_alt. ARMADILHA: a régua é redesenhada a cada mudança de altura, e eventos de TOQUE presos a um nó removido não chegam a
     ninguém (nem ao document) — o arraste parava no 1º movimento. Arraste que redesenha o próprio alvo = pointer events + setPointerCapture num
     contêiner que não é redesenhado. "Na régua" = a faixa dos números pela altura do toque (a folga antes do zero é o #veRolo, não a #veRegua).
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
221. CAMADAS COMO NO PHOTOSHOP (fotos.html #camPainel): lista de CIMA para BAIXO, arrastar pelo ⠿ (pointer events + setPointerCapture, fantasma com
     pointer-events:none, alvo por elementFromPoint: metade de cima/baixo = acima/abaixo; meio da pasta = dentro). PASTAS: f.grupos + f.grupoDe e o
     marcador "g:id" em f.ordem; arvore()/gravarArvore() são a ÚNICA conta (quem reescreve f.ordem sem marcador não perde a pasta: ela renasce no lugar
     do 1º filho). 👁/🔒 da pasta valem para os de dentro (ocultoK/trancada). No celular o painel é GAVETA que cobre só a foto (bottom = altura do
     painel de controles) e fecha ao escolher a camada — senão cobria a foto e o dedo não mexia em nada. Mudar o lugar de uma lista que testes usam:
     atualizar os seletores dos testes no mesmo commit e não rodar a bateria enquanto edita o arquivo (a rodada pega metade velha, metade nova).
222. EFEITOS DO EDITOR DE FOTOS (assets/fotos-efeitos.js, BWFotoFx): desenho próprio em canvas 2D, sem ctx.filter (desfoque por reduzir/ampliar,
     rastro/zoom/giro por cópias, cor por pixel); efeito novo = UMA linha em E (id: ícone, nome, grupo, fn(canvas, força, opções) → canvas do MESMO
     tamanho); combinação pronta = uma linha em AUTO. Camada de imagem leva folga de 25% (rastro e brilho passam da borda) e o resultado vai para o
     cache (chave = imagem + tamanho + efeitos + máscara). Teste roda TODOS os efeitos num canvas pequeno conferindo tamanho e que a imagem mudou
     (desfoque com raio < 1,6 px não mudava nada num canvas pequeno).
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
225. Tocar num item JÁ APLICADO abre o que se faz com ELE (ver, tempo, trocar, usar em todas, excluir) — nunca a lista de escolher de novo; a lista
     é só para quando ainda não há nada (emenda ◇). ⟲ REMOVER ATRIBUTOS existe no editor de fotos E no de vídeo (botão direito do take).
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

230. CONFERÊNCIA DO VÍDEO PRONTO (app BW, motor/conferir.mjs; ideia do "raea check", feita do nosso jeito — a raea tem licença FSL que proíbe
     produto concorrente): animar.mjs e render.mjs conferem no fim; texto é medido no HTML (Range do nó de texto: fora da tela, cortado por caixa
     com overflow, letra < 2,2% da largura, área dos botões em vídeo vertical) e o CONTRASTE por foto do quadro com as letras TRANSPARENTES
     (cor mediana atrás × cor da letra; texto com sombra/contorno fica de fora); o mesmo problema aparece UMA vez (chave = tipo + texto) e as letras
     pequenas viram uma linha só — senão o relatório vira ruído. Imagem parada e preto viram AVISO (cartela final é de propósito); só o vídeo
     inteiro parado/preto/mudo é ERRO. Teste com defeitos DE PROPÓSITO + um vídeo certo que tem de passar limpo (motor/teste-conferir.mjs).

231. DECUPAGEM COM IA (editor de vídeo; dono 25/11: "Gemini fazendo a decupagem"): a ÚNICA saída do editor para a internet é assets/bw-decupar.js →
     Edge Function bw-ia-video (Gemini, chave GEMINI_API_KEY só no Supabase, store:false, conta no bw_ia_contar 200/dia), e só depois do confirm()
     que diz para onde vai (vigia). Vai uma CÓPIA LEVE feita pelo BWProxy.fazer com op.qps=2 / op.kbps / op.somKbps (360p, ~12 KB/s; take longo
     baixa a imagem para caber em ~16 MB; > 40 min recusa) — o arquivo original nunca sai. Resultado no aparelho (ui_ve_decup por id da mídia);
     trecho vira clipe JÁ APARADO (corte = início). A API do Google muda: a função tenta uma LISTA de modelos e dois endereços (interactions →
     generateContent) e lê o texto da resposta nos dois formatos; ajudantes testados no Node 22 rodando o próprio .ts (--experimental-strip-types,
     sem tirar tipos na mão). Nota 0 da IA é nota 1, não "sem nota" (o teste pegou `+x || 3`). Variável que a biblioteca lê vai no TOPO (regra 210).

**Aprendidos em 25/11 (MINHAS IAS e TUTORIAIS)**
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

**Aprendidos em 25/11 (TUTORIAIS FIÉIS e o ASSISTENTE)**
234. TUTORIAL = TELAS DE VERDADE (dono, 25/11: "fiel às páginas, tudo como o real"): passo NA Brightway não é desenhado — é foto da página
     tirada por docs/tutoriais/capturar.py seguindo o caminho real (roteiro por passo, mesmo índice de assets/tutoriais.js); só site de
     terceiro é desenhado, com o selo TELA ILUSTRATIVA. Página que muda de botão/caminho = rodar o capturar de novo no mesmo commit e
     REVISAR a folha de contato (achou 3 bugs: botão invisível no PRETO E BRANCO, "tocar de novo para entrar" que não existe, COLAR sem
     permissão). A narração abre com "Olá, sou {quem}, e vou te ensinar a…" e só fala depois de um toque; o passo espera a fala acabar
     (auto: vigia 7.8n, teste_tutoriais.py).
235. O ROBÔ É O ASSISTENTE (dono, 25/11): nunca escrever "Tio Cláudio" numa página; texto fixo = "o assistente", fala do robô = BWAssistente.quem()
     (o nome que a pessoa deu em MEU ASSISTENTE). Preferência do assistente (nome, visual, cor, voz) é do APARELHO (ui_assistente), nunca da
     conta. Ferramenta ASSISTENTE DE TEXTO continua com o nome completo para não confundir (auto: vigia 7.8n).

236. TUTORIAL MOSTRA O EFEITO REAL (dono, 25/11: "o exemplo fala de mudar cabelo e a imagem não tem relação"): todo passo que pede um resultado
     mostra ESSE resultado na tela — o texto do exemplo, a mídia e a resposta da IA simulada têm de bater. Foto de exemplo com pessoa INVENTADA e
     resposta REAL da IA da plataforma para o pedido do exemplo (docs/tutoriais/exemplos/, gerada uma vez na conta ADM); resposta simulada descreve
     o que a mídia mostra de verdade (decupagem por take, pela duração); o último quadro do passo mostra o efeito (cartão do assistente, versão nova,
     clipe na linha do tempo com a agulha no começo). Ping das funções responde "pronto" na captura (senão aparece "IA sendo ativada"). Revisar a
     folha de contato com o ÚLTIMO quadro de cada passo antes de publicar.
237. VISUAL SEMPRE MODERNO E DA MARCA (dono, 25/11: "esse fundo marrom aí não tá legal, tem que ser sempre evidente"): todo material de exemplo, tela
     desenhada, quadro de resultado ou imagem que a plataforma mostra usa a paleta da Brightway — fundo azul-marinho escuro (#0B1222 → #142544), destaque
     âmbar (#E8B54A), texto claro — e o assunto bem NÍTIDO e contrastado no centro (sem desfoque, sem fundo "de mesa", sem brilho que suja a cor).
     Antes de publicar, olhar a folha de contato pensando "isso parece da nossa marca?". Exemplos dos tutoriais: docs/tutoriais/gerar_exemplos.py.

**Aprendidos em 25/11 (PRESS KIT pessoal)**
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

**Aprendidos em 25/11 (MODO DIRETOR do Quadro de História)**
240. MODO DIRETOR (assets/reels-diretor.js; ideia do dono depois de analisar o "vibe directing" do OpenArt Director — só a ideia, nada da interface deles):
     módulo novo de uma ferramenta que já existe fala com ela por uma API exposta (window.BWQuadroDir: estado, trocar, historia, ia, tirarImagem,
     criarImagens, abrirMontar) — nunca reimplementa o quadro nem chama a IA por conta própria (vigia: sem fetch/https/BWSync no arquivo). Aprovar por
     etapa: roteiro editável ANTES de virar blocos; trocar o quadro atual pede confirm(). PEDIR MUDANÇA = a IA devolve só as cenas que mudam ({n,…});
     só elas ganham `mudou` e perdem a imagem "-ia" (CRIAR IMAGENS já pula quem tem imagem, então refaz só essas); editar o bloco à mão ou criar a
     imagem nova tira o selo. Sem conta ou IA fora: roteiro base pelas batidas do tipo de vídeo + o motivo na tela (regra 86). Teste da grade: conta o
     tamanho pelo código (3 × 360 + 4 × 6 = 1104), não de cabeça (auto: docs/testes/teste_diretor.py).

241. FOTO POR CARTÃO e PDF INTERATIVO (press kit, 25/11): foto de item de lista guardada em IMGS.cards[lista][índice] (só no aparelho) e o
     enquadrar na chave "c:lista:i"; tirar o item tira a foto e SOBE as chaves dos de baixo (senão o item seguinte herda a foto do apagado).
     PDF interativo = link em TODO contato (botões WHATSAPP/E-MAIL/SITE/INSTAGRAM/TIKTOK/YOUTUBE, rodapé e cabeçalho de cada página, fotos
     com link); teste lê os /URI do arquivo e confere cada destino. ☰ OPÇÕES PRONTAS por campo (regra 62) num dicionário OPC por chave sem
     índice ("d.servicos.t"); "uma por linha" = põe/tira várias. Teste que tira uma parte escolhe uma VISÍVEL (o modelo já esconde algumas).

242. TUTORIAL DE FERRAMENTA COM EXEMPLO PRÓPRIO (press kit, 25/11): o exemplo do tutorial é montado por cima do modelo na captura (BWPressKit.atual() +
     um clique em trocarModelo para redesenhar), com pessoa INVENTADA criada pela IA da plataforma (docs/tutoriais/exemplos/) e TODA imagem de
     exemplo que sobraria do modelo (silhueta desenhada do retrato) tirada antes — no PDF final ela aparecia como um boneco amarelo. Passo que
     termina em arquivo de várias páginas mostra as PRIMEIRAS (quadro_arquivo com número negativo).

243. NARRAÇÃO GRAVADA (dono, 26/11: "troque todas as narrações pela minha voz"): os tutoriais tocam o MP3 da voz clonada do dono (ElevenLabs) quando o
     manifesto assets/tutoriais/narracao.js tem o passo com a MESMA conta (h8) do texto falado; senão, a voz do aparelho. Mudou passo de tutorial = gerar de novo
     o áudio daquele passo (node docs/tutoriais/narracao.mjs --falta) no mesmo commit. Texto para voz: sem palavras em MAIÚSCULAS (a voz soletra), "BW" = "bê dáblio".
     MODO DIRETOR no tutorial: respostas REAIS da IA gravadas no navegador do dono e repetidas na captura pela ordem (roteiro → textos → imagens → mudança); o aviso de
     CRIAR IMAGENS vai para #qdAviso (não #qdDirAviso) e o painel do diretor FECHA sozinho depois — reabrir com BWDiretor.abrir() (auto: teste_tutoriais.py).

**Aprendidos em 28/11 (app Android: foto HEIC e o assistente que fechava o app)**
244. FOTO HEIC DO IPHONE fora do Safari (Chrome, Edge, app Android/WebView): assets/bw-heic.js (BWHeic) converte para JPEG NO APARELHO — só quando o
     navegador não abre sozinho (testa com <img>), com a biblioteca heic-to 1.6.7 (libheif 1.23.7, LGPL, sem alteração) baixada SÓ na 1ª foto HEIC, versão
     fixa + selo de integridade; o arquivo fica guardado já convertido (reabrir não converte de novo). Ferramenta nova que recebe foto = carregar bw-heic.js
     e chamar BWHeic.converterSePreciso (vídeo, fotos, Telas e Álbum já chamam). Teste com HEIC DE VERDADE feito por pillow-heif (bytes aleatórios
     com nome .heic só provam o "não abre") (auto: teste_heic_android.py).
245. APP ANDROID (WebView): (a) o WebView MOSTRA webkitSpeechRecognition mas não tem o serviço — usar derrubava a página; modos.js apaga
     SpeechRecognition/webkitSpeechRecognition no app ANTES de qualquer ferramenta olhar (todas caem na gravação + transcrição, o caminho do iPhone
     instalado). (b) Página que cai (falta de memória, recurso que o WebView não tem) FECHAVA O APP: o Capacitor devolve false em onRenderProcessGone →
     BwClient devolve true e recria a Activity. (c) O WebView não tem window.speechSynthesis: a voz do Android entra por BWFalaNativa (BwFala.java,
     TextToSpeech, com <queries> TTS_SERVICE no manifesto) e bw-android.js monta por cima um speechSynthesis igual ao do navegador (vozes com o nome do
     Android: x-ptd = masculina). addJavascriptInterface só vale na página carregada DEPOIS → a 1ª página é aberta de novo no load(). Mudança em Java só
     chega com o .apk novo — conferir o build do GitHub Actions (aqui não há SDK). Teste: navegador com speechSynthesis apagado + BWFalaNativa simulada.

**Aprendidos em 28/11 (takes de vídeo do iPhone em todos os formatos)**
246. TAKE DO IPHONE QUE NÃO ABRE (HEVC, HDR/Dolby Vision, espacial, câmera lenta, ProRes): assets/bw-video-iphone.js (BWVideoIphone) lê o índice do MOV
     (stsd/stts/ctts/stss/stsz/stsc/stco, giro pela matriz do tkhd, HDR pelo colr — no MOV o tipo é "nclc", não só "nclx") e converte para MP4 H.264:
     NO APARELHO (VideoDecoder com o hvcC → canvas girado → VideoEncoder; som pelo BWProxy._lerSom/_somAac) quando o aparelho decodifica, senão no APP BW
     (ações videoConv* em DO_SITE → motor/converter-video.mjs: FFmpeg com NVENC testado de verdade antes de usar, senão libx264; HLG/PQ → BT.709 por
     zscale+tonemap; o FFmpeg já gira o vertical; temporário em tmp/bw-conversao apagado no fim; id só hex). O arquivo convertido fica guardado NO LUGAR
     (reabrir não converte). Ferramenta nova que importa vídeo = carregar bw-proxy.js + bw-video-iphone.js e chamar converterSePreciso. Teste do giro =
     comparar com o quadro do FFmpeg (o quadradinho verde no mesmo canto), nos DOIS sentidos (±90). Chrome de teste abre HEVC no <video> mas não no
     WebCodecs: para testar o caminho "não abre", init script que faz o <video> falhar com blob video/quicktime (auto: teste_video_iphone.py, motor/teste-converter.mjs).

**Aprendidos em 28/11 (play engasgando e importação lenta no iPhone)**
247. PLAY DO EDITOR = o take que está tocando é o RELÓGIO (MEST): o tempo segue o vídeo, suavemente, e o vídeo só é puxado (seek) se se afastar
     mais de 1,5 s — puxar o vídeo para o relógio a cada pequena diferença era o engasgo. O próximo take é PREPARADO 2 s antes da emenda (fica no
     ponto do corte; no iPhone, play mudo + pausa para carregar o quadro) e, quando entra, só dá play (sem pular de novo). Arquivo que acaba um
     tiquinho antes do take segura o último quadro (antes reiniciava o take). No celular o play desenha a ~30 q/s numa prévia de até 960 px, as
     prévias vivas da biblioteca, as miniaturas e o proxy automático PARAM enquanto toca. IMPORTAR: o take entra pela duração/tamanho (metadados) e a
     miniatura vem depois numa fila (__veCapas); no iPhone o arquivo vai direto para o IndexedDB (sem ler 300 MB para a memória) e a meta fica em
     cfg "meta:<id>". O "Preparando…" do iPhone é o seletor de fotos convertendo (Formato: Automático) — a página não controla: dica "Opções →
     Formato: Atual" (#veDicaIos). Medir com CPU 4× mais lenta e contar os seek feitos DURANTE o play (docs/testes/teste_video_play.py).

**Aprendidos em 28/11 (PRESS KIT: idioma, vídeo, link e efeitos)**
248. Variável LOCAL com o nome de uma função (`var rot = …` dentro do PDF, função `rot()` criada no mesmo dia) quebra a prévia inteira só
     quando aquele caminho roda (trabalho com link VER) — nome de função nova: procurar antes (regra 200). Módulo que mexe no item ABERTO
     (assets/presskit-mais.js) grava em BWPressKit.atual() e chama guardarAgora — gravar numa cópia de acharKit() some no próximo salvar.
     LINK PÚBLICO de algo do usuário (kit.html?k=TOKEN): tabela com RLS por auth.uid() + leitura por função security definer de UMA linha
     (nunca select público), arquivos num balde público SÓ dentro da pasta do token (regra de gravação pela tabela), versão nova numa
     subpasta nova e a antiga apagada depois de gravar; caixinha de autorização antes da 1ª publicação; página pública sem supabase-js,
     textos por textContent e links só http(s)/mailto (auto: docs/testes/teste_presskit_mais.py). Tradução por IA: só os campos de
     texto, chaves JSON iguais, conferência dos DÍGITOS (número mudou = fica o original) e numa CÓPIA (o original não muda).
249. Arquivo que a ferramenta produz (foto da IA) tem botão de BAIXAR SEMPRE À VISTA junto da própria foto — botão que só aparece depois de uma
     ação ou dentro de uma folha o dono "não achou". IA de imagem da plataforma (FLUX.2 klein 4B, cópia ≤ 504 px) muda o rosto: dar SEMPRE a saída
     ↗ EM OUTRA IA (baixar foto → copiar pedido com a trava → abrir Gemini/ChatGPT → ＋ TRAZER A FOTO PRONTA no mesmo lugar, com ↺ ORIGINAL).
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

**Aprendidos em 28/11 (JEITO LIVRE em todas as ferramentas — regra do dono)**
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

**Aprendidos em 28/11 (FOTO COLAGEM)**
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

259. DIVERSIDADE NAS PESSOAS DOS EXEMPLOS (regra do dono, 28/11: "inclua nos exemplos e deixe isso como regra: negros, pardos etc., não só pessoas
     brancas; vamos valorizar todos"): toda imagem com pessoas criada pela IA da plataforma para exemplo, tutorial, modelo, personagem ou press kit pede
     DIVERSIDADE no próprio texto do pedido — pessoas negras, pardas, brancas, asiáticas e indígenas, vários tons de pele, idades e tipos de corpo — e o
     conjunto de um nicho mistura (nunca um nicho só com pessoas brancas). A IA tende a fazer todo mundo branco se o pedido não diz: dizer SEMPRE
     (ex.: "Brazilian Black woman", "mixed-race Brazilian man", "group of diverse Brazilian friends of different skin tones"). Revisar a folha antes de
     publicar perguntando "aqui aparecem pessoas de vários tons de pele?". Pessoa protagonista de tutorial (exemplo da Produtora Exemplo) alterna entre
     os perfis de um tutorial para o outro.

**Aprendidos em 28/11 à noite (MAESTRO como assistente de criação e fotos sem defeito)**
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
261. FOTO DE IA COM DEFEITO (dono, 28/11: "cuidado com fotos com anomalias, verifique dedos das mãos e outras partes e contextos"): TODA imagem de
     IA (da plataforma, do MAESTRO ou de outro lugar) é conferida AMPLIADA antes de publicar: dedos (5 por mão, sem fundir), cada mão ligada a um
     braço e a uma pessoa, rostos, olhos, dentes, pés, objetos segurados (nada flutuando, duplicado ou derretido — a casamento-5 tinha taças sem
     mão), roupa e fundo com sentido, nenhuma letra falsa. Defeito = refazer; até a nova chegar, fica a anterior. O MAESTRO tem a mesma regra.

262. ECONOMIA (regra do dono, 28/11: "diminuir seu trabalho e seus gastos de crédito; trabalhe sempre otimizado e direto ao ponto, usando o MAESTRO
     como auxiliar"): criação vai para o MAESTRO; ele entrega em LOTE, com FOLHA DE CONFERÊNCIA (um JPG com o lote e os nomes), tabela curta do que
     conferiu, arquivos no nome final e textos no formato final, terminando com "✅ PRONTO PARA O CLAUDE" ou "❓ DÚVIDA PARA O CLAUDE". O Claude verifica
     a cada 30 min lendo só o fim da conversa (send_later), olha a folha uma vez e amplia só o suspeito; respostas ao dono curtas.
     TEMPO (dono, 29/11): o MAESTRO responde cada tarefa com "⏱ PREVISÃO: N min" (média da tabela TEMPOS dele) e entrega com "⏱ LEVOU: N min";
     o Claude marca a volta (send_later) para a previsão + 2 min, em vez de 30 min fixos. A previsão = MÉDIA das 3 últimas entregas
     do mesmo tipo (ele recalcula a cada ⏱ LEVOU) — em 29/11 ele previa 15 min e entregava em 6–10 (dono: "ele está bem mais rápido").
     ESPERA ATIVA (dono, 29/11: "ele está ocioso" / "vamos acertar este tempo"): depois de mandar a tarefa, CONFERIR que ela chegou (se aparecer
     "O assistente está reiniciando", mandar de novo na hora) e ficar lendo o fim da conversa a cada 30 s no MESMO turno até "✅ PRONTO PARA O CLAUDE"
     (cada leitura da aba tem limite de 45 s: ler, esperar ~40 s com sleep no Bash e ler de novo, até ~previsão + 3 min) — nunca deixar o dono avisar que ele terminou nem que ficou parado.

**Aprendidos em 29/11 (BW CENTRAL e BW APP)**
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

265. BLOCOS DE GALERIA COMPACTOS (dono, 29/11: "cada bloco resumido e um ao lado do outro… tire a redundância… uma cor por tipo, só no ícone"
     + "elimine o quadrado e deixe só o ícone"): Marketing e Ferramentas = grade de blocos neutros (.ferr-lista em grid), a cor do tipo só no
     desenho SVG do ícone (stroke var(--c)), começam fechados (data-seta-padrao="fechada", chaves novas mkt2_/ferr2_) e o bloco aberto ocupa a
     largura toda; abrir um fecha o outro. Saíram a fileira de atalhos e o ABRIR/FECHAR TUDO; cartão repetido (mesma página duas vezes, modos do
     assistente) vira UM cartão. Ícone de app nos cartões coloridos = só o desenho branco (BWApps glifo), sem o quadrado. Teste que mexe num cartão
     dentro de bloco abre o bloco antes (h3.fechada → click).

266. APP INDEPENDENTE (dono, 29/11): página de ferramenta com ?app=ID (lista SOLO_PAG no layout.js) vira o app sozinho — bw-solo.js esconde a plataforma,
     exige a Conta BW (login.html?app=&volta= valida volta por regex) e o nome guardado em sessionStorage só vale em janela instalada/app do PC. Regra de
     visual com display:…!important em cartão de galeria precisa da exceção a[data-bwa-oculto]{display:none!important} (app desinstalado reaparecia).

**Aprendidos em 29/11 à noite (ROLETA DE MODELOS e BOTÕES DE VIDRO — regras do dono)**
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

**Aprendidos em 29/11 à noite (contas revisadas e apps de gestão)**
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

273. ESPELHO VELHO NO FLUXO (29/11, conferência com os dados do dono): COOP MIX e Bernoulli estavam com 3.600 e 2.500 no EVENTO, mas o espelho
     receita_ do fluxo continuava com 36.000 e 12.000 (valor digitado errado e corrigido depois no EDITAR do evento, que salvava sem refazer o espelho)
     → o Painel PJ mostrava R$ 75.100 em vez de R$ 29.150. Agora: salvarEventos sempre refaz o espelho, LANÇAMENTOS refaz ao abrir e o Painel usa o
     recebido do EVENTO para as linhas receita_. Quem soma receita de evento lê o EVENTO, nunca a cópia no fluxo. INDICADORES: saída manual de
     combustível/alimentação/hospedagem/frete/imposto é custo VARIÁVEL (RE_VAR); cachê de evento excluído continua custo; evento realizado sem
     valor contratado vira aviso e serviço "SEM VALOR" (não "prejuízo").

274. UM PADRÃO SÓ POR MODO (regra do dono, 29/11: "cada página do modelo escolhido segue o padrão — botões, paleta, estilo gráfico"): o modo claro
     vale em TODAS as páginas (modos.js FORA_CLARO = só os EDITORES, área de trabalho escura como todo editor, e as páginas PÚBLICAS de visitante).
     Página nova não escreve cor: usa --m-texto/--m-texto2/--m-texto3/--m-cartao/--m-linha/--m-dest/--m-tinta (com o valor do DARK de reserva:
     var(--m-texto,#E6ECF7)) e --up/--dn/--warn para situação. Botão/aba LIGADA = fundo --m-dest e letra --m-tinta (no PRETO E BRANCO o destaque é
     preto: "#1a1205" fixo sumia). Camada PADRÃO ÚNICO no fim do modos.css cobre abas, campos, notas, cartões e etiquetas das páginas antigas.
     Conferir com docs/testes/auditoria_contraste.py (lista letra com contraste < 3) e olhar a folha de fotos. Modos novos dos PAINÉIS MODERNOS
     (estilo "suave" nos claros, "grafite" nos escuros) vieram das referências do dono — paleta e jeito, nada copiado.

**Aprendidos em 30/11 (CONFERÊNCIA GERAL das contas — pedido do dono antes de dormir)**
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

**Aprendidos em 30/11 (APP PDF: harmonia de cores e fotos → PDF com páginas)**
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

279. TUTORIAIS SÓ NO FIM (regra do dono, 30/11: "os tutoriais devem ser feitos só ao final do projeto com tudo revisado e aprovado; focar no
     desenvolvimento e ajustes"): mudar uma ferramenta NÃO puxa mais recaptura de telas nem narração nova no mesmo commit — o tutorial fica como está
     (a narração gravada que não bate mais o texto cai sozinha na voz do aparelho) e entra numa lista "tutoriais a refazer" nas Pendências; os tutoriais
     são refeitos de uma vez quando o dono aprovar a ferramenta. Visor das páginas (PDF): a prévia usa a MESMA conta de lugar do arquivo (mLugares
     para miniatura e pdf-lib); BWHeic.converterSePreciso devolve null quando não precisa converter (guardar o original nesse caso).
     REFORÇADA em 08/12 (dono: "deixe como regra os tutoriais quando eu testar e aprovar tudo"): nenhum tutorial (texto, captura de telas ou narração) é feito
     ou refeito por iniciativa do Claude, nem "no fim da leva" — só depois de o dono TESTAR e dizer que APROVOU a ferramenta. Até lá, o que muda vai para o
     manual do usuário e para a lista "tutoriais a refazer" das Pendências.
     MANUAIS TAMBÉM (dono, 10/12: "deixe os manuais de fora. Vamos fazer os manuais quando eu validar todo o app no futuro"): o MANUAL DO USUÁRIO
     (docs/manual, Brightway-Guia-do-usuario.pdf) e o tutorial em PDF do app BW não são mexidos a cada entrega — só quando o dono validar o app inteiro.
     Isso SUSPENDE a etapa 4 do FECHAMENTO e o item "manual" da etapa 5f até lá; o que muda vai para a lista "manual a refazer" das Pendências.

280. Classe de estado genérica (.on) é repintada pela camada PADRÃO ÚNICO do modo: cartão escolhido dentro de uma ferramenta usa classe própria (.sel).
     Subtítulo dentro de cartão que já tem seta não usa a classe de título agrupada pelo BWDobras (.pr-tit) — vira seção nova com seta (usar .pr-cab-t).

281. ALÇAS POR CIMA DE JANELA (30/11, achado na captura do tutorial das Telas: as 8 alças da tela escolhida ficavam por cima do GERAR VÍDEO): BWLivre.alcas
     esconde a caixa enquanto qualquer janela da lista FUNDOS está aberta (folhaAberta, conferida a cada 200 ms) — vale para todas as ferramentas.
     ITEM QUE MUDA DE TEXTO (Número contando do Motion): o motor mede a caixa UMA vez ao montar; texto que cresce depois ("+0" → "+1.000 eventos")
     saía da tela pela direita. Quem muda de conteúdo nasce já com o MAIOR texto (contador: o número final) — motor do site e do app iguais.
     CAPTURA DE TUTORIAL: botão cujo clique de mouse abre e fecha a folha na mesma hora (CRIAR COM O AGENTE) usa a ação "toquejs" (foto + clique por JS).

**Aprendidos em 30/11 à noite (BW REELS PRO: modelo de referência e RECICLAGEM — regras do dono)**
282. MODELO DE REFERÊNCIA DOS REELS (dono, 30/11: "estes são os modelos que mais me agradaram, salve como referência"): propaganda dos apps =
     docs/reels/vitrine.py — estúdio escuro com luz no chão, telas REAIS dos tutoriais flutuando em perspectiva com sombra e reflexo, o dedo tocando
     onde o tutorial toca, ícone do app ao lado, legenda palavra por palavra (palavra-chave em itálico com caixa), voz Marcio (ElevenLabs, eleven_v4,
     plASsyS7JE6GCAvx9uIc), trilha BAIXA (−14 dB sob a voz: a voz e os apps são o foco) e "LINK NA BIO" no fim. Um vídeo POR NICHO (gestão, criação,
     documentos), a fala mostrando o app dela, e a CONDUÇÃO muda entre os nichos para não repetir: gestão abre na máquina de apps e corta com soco
     de zoom; criação abre com as telas em leque e corta em chicote; documentos abre com a pilha de telas e corta subindo; o ecossistema é a cidade
     (gestão) ou o trio de telas (criação/documentos). Nada de logo de rede social ou de terceiros (desenho próprio).
283. RECICLAGEM (dono, 30/11: "reutilizar as criações e locuções para economizar — deixe como regra, vamos chamar de reciclagem"): toda locução
     gerada é cortada nas pausas e entra no BANCO (docs/reels/banco/<id>.ogg + falas.json com texto, cena e palavras-chave; docs/reels/reciclagem.py
     cortar/lista). Vídeo novo = ROTEIRO de ids (reciclagem.ROTEIROS, ex.: gestao60) montado pela voz do banco com respiros iguais até a duração
     pedida (vitrine.py gestao60 | criacao60 | documentos60); SÓ a fala que falta é gerada, curta, e entra no banco. 30/11: os 3 vídeos de 60 s
     saíram com ~600 créditos (3 falas extras) em vez de ~2.700 (3 locuções novas inteiras). Fala com número de ordem ("O segundo é…") só entra no
     mesmo lugar da ordem. Fronteiras das frases conferidas no arquivo .cortes (a "maior pausa" sozinha errou a 1ª frase). Saídas com o nome do
     roteiro (trilha e mixagem por vídeo): renderizar em paralelo com o mesmo arquivo de mixagem trocava o som de um vídeo pelo do outro.

**Aprendidos em 01/12 (BW ACADEMIA IA)**
284. APP NOVO NO CATÁLOGO (bw-apps.js) entra instalado também para quem já salvou a lista de apps: campo `desde` (carimbo do lançamento) —
     instalados() acrescenta o app se a lista salva é mais antiga; desinstalar depois grava a lista nova e ele fica fora. Sem isso, a novidade
     só apareceria em DISPONÍVEIS no BW Hub Pro. BW ACADEMIA IA: aulas só como dados (assets/academia-aulas.js), progresso na conta
     (acad_progresso em CHAVES), certificado PNG feito no aparelho, nenhuma IA chamada (vigia 7.8y). Conteúdo novo de curso = conferido contra o que
     os apps fazem de verdade (o rascunho do MAESTRO dizia que mensagens "saem sozinhas", que o BW PROMPT melhora pedidos e que o assistente resume
     áudio — nada disso existe).

**Aprendidos em 01/12 (EMENDAS NO IPHONE e arrastar em tempo real)**
285. PLAY COM VÁRIOS TAKES no celular: (a) o "preparar o próximo take" (play mudo + pausa no iPhone) termina DEPOIS, porque a promessa do play() do iPhone chega
     tarde — se o take já entrou na tela (o.ativo), o fim do preparo NÃO pausa nem volta ao corte (era o "áudio para e volta" de cada emenda); (b) logo depois
     do play o iPhone segura o currentTime parado: enquanto o take não ANDA de verdade (o.vivo), o relógio espera e ninguém puxa o take nem o faz mestre;
     (c) a agulha do play nunca anda para trás (corrigir o relógio só segurando, nunca voltando). ARRASTAR: vídeo procurando quadro não tem imagem —
     mostra o quadro guardado mais perto (MAPA DE QUADROS: 256 px a cada 0,2 s do arquivo, até 140, preenchido em volta da agulha com o editor parado
     por UM vídeo à parte que é solto depois) e, sem ele, o último quadro bom (BKP); Safari usa fastSeek ao arrastar. Teste: docs/testes/teste_video_emendas.py
     simula o celular no Chrome (play() lento, currentTime parado 0,7 s, procura de quadro 160 ms sem imagem) e mede agulha para trás, take puxado,
     tela preta e quadro certo logo no pulo — confere que o teste FALHA sem o conserto antes de confiar nele.
286. TUTORIAIS REFEITOS (01/12): os caminhos que passam por MINHA EMPRESA/MARKETING tocam ANTES no título do bloco (h3[data-seta=…], os blocos começam
     fechados desde 29–30/11) — o clique forçado num cartão escondido "funcionava" na captura e a foto mostrava o caminho errado. Roteiro com data fixa
     (evento 03/12) não pode tocar em "próximo mês" às cegas: só se o item não estiver na tela. Rever a FOLHA DE CONTATO pegou a ficha do CRM ilegível
     no modo claro (fundo escuro escrito na página) → regras .crm-caixa no modos.css. Lista com roleta no celular: o texto diz "passe o dedo para o lado".

**Aprendidos em 01/12 (GRAVADOR DE DIAGNÓSTICO — estratégia nova do dono para o iPhone)**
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

295. ESPELHAR UMA FERRAMENTA EM OUTRO APARELHO (controle pelo celular, 01/12): não reescrever os ajustes — o editor LÊ o próprio painel (grupos .ve-g, campos e
     botões, com nome/faixa/valor) e manda só texto e número; o celular desenha por textContent e devolve {grupo, índice, valor}; o editor põe o valor no campo de
     verdade e dispara input/change (botão = click). O menu do take tem NOME (MENU_CLIP) para ser listado e chamado de fora; item que abre janela/seletor no editor
     ("…") não vai. Enquanto o dedo segura uma barra, o celular não redesenha a folha. RELATÓRIO DE DIAGNÓSTICO sem a ordem dos takes não distingue "espaço vazio"
     de "take que não carregou": todo relatório lista os takes e os buracos; e o editor avisa buraco ao exportar.

296. iPhone: readyState ≥ 2 e "seeked" NÃO garantem que o canvas recebe o quadro (2º relatório do dono, 01/12: vídeo com 1,27 s de preto no começo e
     imagem repetida 0,4 s; bugs conhecidos do WebKit 194986/236604/236755). No render, cada take ativo só vale quando (a) um drawImage num canvas de 8×8
     pinta algum pixel e (b) requestVideoFrameCallback avisou um quadro novo depois do pulo (ou o tempo do quadro bate com o pedido); sem aviso em 0,45 s
     segue, e 3 vezes seguidas desliga a conferência naquele take. Sem pixel = novo play mudo (até 3 por take); os primeiros quadros insistem antes de
     gravar preto. Folga < 0,12 s entre dois takes segura o quadro anterior. O render anota no 🩺 (quadros, sem carregar e onde, plays de aquecer).
     Teste que imita o Safari "cego": docs/testes/teste_video_render_cego.py (falha sem o conserto).
297. CONTROLE PELO CELULAR (dono, 01/12 19:44: "pensado no celular deitado e a imitação exata dos controles do dispositivo principal, só que sem a tela"):
     controle.html = topo fino (desfazer, refazer, tempo, ▶), ícones de corte AO LADO, linha do tempo no meio e a FAIXA DE FERRAMENTAS do editor embaixo
     (mesmos ícones e nomes do ve-app.js; muda com o take escolhido; grupos vêm do próprio painel do editor pelo "aj"); deitado, os ajustes abrem AO LADO e a
     linha do tempo continua à vista. Ferramenta nova na faixa do editor = pôr também em GRP/ORD do controle.html. Botões do editor por nome: cmd "bt" → __video.botao
     (lista fechada: marcaE, marcaS, duplicar).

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
304. RENDER EXCLUSIVO (dono, 02/12: "que não haja nada rodando junto"): durante o render a fila de proxy pausa, os motores da prévia e o player de
     qualidade total fecham, a tela não dorme (wake lock) e o motor trabalha em LOTE (sem pressa de latência, 24 quadros à frente, pula quadro que a
     saída não usa e que ninguém referencia). No PC, DOIS codificadores se revezam por grupo de quadros (só se os dois derem o mesmo cabeçalho).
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

317. SOM SECO NA EMENDA (dono, Android, 03/12: "som de microfone desligando ao passar de um take para o outro"): cortar o som de um take de uma vez dá estalo.
     No play o volume do take anda em rampa curta (ganhoSuave: setTargetAtTime 12 ms; entra do zero e desce nos últimos 60 ms, menos quando o pedaço
     seguinte é a continuação do mesmo arquivo); no arquivo exportado (somOffline) cada pedaço de som leva 6 ms de subida e de descida. Quem usa rampa e
     depois escreve .value cancela a rampa antes (cancelScheduledValues).
318. ALÇAS × MENU (print do dono, Android): as alças do BWLivre ficavam por cima do menu de opções (.bwf-menu) — menu aberto entra na lista do folhaAberta.
     TRANSIÇÃO SÓ PELA BIBLIOTECA (decisão do dono, 03/12): tocar na emenda SEM transição não abre mais a lista e, no dedo, arrastar a emenda vazia não cria
     Dissolver; emenda COM transição continua abrindo as opções dela (regra 225). No PC, arrastar o ◆ vazio com o mouse continua criando.
319. MESMO PADRÃO EM TODOS OS APARELHOS (regra do dono, 03/12: "sempre faça o mesmo padrão para os dispositivos, adequando a situação de cada ambiente"):
     conserto, função ou fluxo feito para um aparelho (iPhone, Android, PC, app BW) é levado na MESMA entrega aos outros, ajustado ao que cada ambiente
     pede — nunca fica "só no iPhone". Ex.: a cópia leve antes do render (iPhone: todo take; Android: só o take PESADO — HEVC, > Full HD, > 12 Mbps ou que
     já tem proxy; PC: não precisa, o motor lê o original pela placa); emenda vazia não cria transição ao arrastar em nenhum aparelho (nem com o mouse).
     Ao fechar a entrega, dizer numa linha o que valeu para cada aparelho e o que ficou diferente e por quê (auto: teste_video_render_android.py).

320. CÓPIA FEITA TEM DE SER USADA (relatórios reais v78 do Android e do iPhone, 03/12 noite): o preparo fazia as cópias H.264 e o render dizia "SEM cópias / pelos
     originais" — a conferência final exigia a opção "Editar com os proxies" LIGADA (PXCFG.usar), que é preferência de EDIÇÃO e não tem nada a ver com o render.
     Android: 150 s para 30 s de vídeo (120 s esperando quadro, 272 quadros sem carregar); iPhone: o codificador caiu 7× ("Encoding task failed") com o 4K HEVC
     abrindo junto. No render a cópia vale sempre (motorDe/urlDe: PXCFG.usar OU render com cópia) e o registro diz POR QUE uma cópia não foi usada. Preferência
     de edição nunca decide caminho de render. Pré-arranque do próximo take (mudo) vale também no Android (o "mute rápido" na emenda era o relógio esperando
     31–68 ms + rampa de som); a descida do som no fim do take caiu de 60 para 30 ms. Espera entre as quedas do codificador cresce (350 ms + 450 por queda).

342. LEGENDA = CLIPE DE TEXTO COM PALAVRAS (05/12): legenda automática do editor de vídeo é um clipe de texto com c.leg (palavras com tempo desde o começo do clipe),
     não um tipo novo — herda arrastar, aparar, camadas, dividir, desfazer e render. Tudo que corta/move um clipe de texto precisa levar as palavras junto
     (dividirEm reparte pelo MEIO de cada palavra; aparar à esquerda desloca). Saída para a IA só pelo assets/bw-legendas.js → bw-ia, só o SOM, depois do confirm() (vigia).
     Fonte nova no canvas: pedir pelo document.fonts.load e redesenhar quando chegar; peso real da fonte em PESO (auto: teste_video_legendas.py).

343. SOM NOVO DA CASA = CONTA PURA EM JS (assets/ve-sons.js, 05/12): risadas, plateia e ambiências são geradas amostra por amostra (voz = pulso + 3 formantes; palmas =
     estalos de ruído; burburinho = sílabas sem palavra ouvidas de longe), sem WebAudio — por isso dá para medir no Node (pico e RMS de cada um) antes de publicar.
     Semente pelo NOME (o mesmo som sai igual ao reabrir o projeto); som novo = uma linha em LISTA + uma função em F; o ve-sons.js vem ANTES do video-editor.js.
     Botão posto numa barra flex com nowrap ENCOLHE e quebra o texto (a barra da linha do tempo foi a 256 px): fileira própria com flex:0 0 auto e white-space:nowrap.
     Folha do app aberta por um nome novo ("aba:elem") precisa responder "midia" no VEApp.aberta(), senão não fecha depois de pôr o item.

344. VOZ HUMANA NÃO SE SINTETIZA (dono, 05/12: "as risadas, todas bugadas… tudo que tem fala humana"): risada, plateia, burburinho e lugares com gente feitos por
     conta (pulso + formantes) soam robóticos e não há ajuste que salve. Esses sons são criados no ElevenLabs (conta paga da BW = uso comercial; nada de pacote de
     terceiros — a pasta E:\ADOBE ARQUIVOS do dono só deu as CATEGORIAS) e ficam em trends/sons/<id>-v1.mp3; assets/ve-sons-arquivos.js lista e baixa na 1ª vez
     (BWSonsArq.baixar, o único fetch do arquivo; vigia), o editor guarda no aparelho. ve-sons.js fica só com o que não tem voz (vigia recusa risada/plateia lá).
     Trazer arquivo do ElevenLabs: aqui a rede recusa elevenlabsusercontent e a CSP do site também → navegar a aba do navegador do dono para a URL do próprio
     arquivo com o token da sessão no #hash (location.href, sem passar pelo chat), baixar lá (mesma origem) e PUT no link assinado do Supabase. O bucket trends
     recusa arquivo grande (413, ~2 MB): música de 3 min é cortada em ~78 s numa fronteira de quadro do MP3 (0xFF Ex). Música do ElevenLabs sai com "Instrumental
     Off" por padrão — conferir se não veio cantada.

345. ESCOLHER ANTES DE PÔR (dono, 06/12): item de biblioteca que tem prévia (som) separa as ações — 🔊/toque no cartão = OUVIR (não mexe na linha do tempo),
     ＋ = PÔR; arrastar continua pondo. A prévia para ao dar play, ao pôr o item e ao tocar em outro; o arquivo da prévia fica guardado e o ＋ não refaz.
     Teste que clicava no cartão para pôr passa a clicar no ＋ (data-somadd).
346. RECORTE LIVRE DO PDF (dono, 06/12): marcar os 4 cantos como a caneta da Adobe — o ponto entra ao SOLTAR (o dedo ajusta antes), a LUPA fica num canto
     da prévia com zoom 4× no ponto e foge para o outro lado quando o dedo está embaixo dela; o contorno é desenhado já ordenado (nunca cruza) e, no 4º ponto,
     os cantos viram TL·TR·BR·BL (ordenarCantos), a perspectiva endireita a página e giro/cortes/lugar zeram. Elemento com atributo hidden dentro de um
     contêiner cuja regra põe display:block precisa de regra própria [hidden]{display:none} (a lupa nunca sumia) (auto: teste_pdf_recorte.py).

**Aprendidos em 08/12 (estudo ArtCraft aplicado: som e MEUS PADRÕES)**
347. ABAIXAR NA FALA (c.duck = {pct, s, tr}): as regiões NÃO são gravadas — são calculadas pelo volume (RMS de 10 ms que a forma de onda já mede) dos
     outros takes com som, com cache por chave (posição/corte/volume dos takes); mexeu nos takes, refaz sozinho. A MESMA função (duckG) vale no play e no
     arquivo (curva de ganho no OfflineAudioContext). Teste mede o ARQUIVO por faixa de frequência — filtro frouxo deixava a "fala" de 1 kHz vazar na medida.
348. VOLUME PADRÃO NO EXPORT: medir pela norma BS.1770 (filtros K + portas −70/−10) e conferir com o caso conhecido (seno 1 kHz estéreo 0,1 = −20 LUFS);
     ganho limitado a +10 dB, som abaixo de −50 LUFS não é mexido; limitador por blocos de 10 ms usando o MENOR ganho entre o bloco e os vizinhos (pico ≤ −1 dBFS).
     Nos testes automáticos a normalização fica desligada (navigator.webdriver) salvo window.__veNormTeste, para as medidas antigas valerem.
349. MEUS PADRÕES (regra do dono, 08/12: "sempre que haja algo automático, ele respeita as configurações do usuário desta aba" + "ao iniciar um projeto,
     pergunta se quer o padrão do usuário ou começar do zero"): padrões do APARELHO em ui_ve_padroes (PAD; fábrica = PAD0). Todo automático lê pad() —
     nunca um número fixo: fonte/cor do texto novo, tempo da foto, volume da música ao entrar e na fala, alvo do NORMALIZAR, LUFS do export, cor/LUT do take
     novo, formato de exportação, formato do projeto. Projeto começado DO ZERO tem P.padrao = 0 (pad() devolve a fábrica). Vinhetas e logo são mídias da
     biblioteca (PAD.vinIni/vinFim/logo = {mid}); no projeto viram takes com c.pad e o padAjustar() (dentro do tudo()) mantém a vinheta do fim no fim e a
     logo cobrindo só o conteúdo; ao pôr take novo a vinheta do fim sai da frente. Automático novo em qualquer ferramenta = entra na aba de padrões dela.

351. CORTE PELO TEXTO: a transcrição é guardada em tempo de MÍDIA (por mídia + faixas já ouvidas), nunca em tempo do clipe — dividir/aparar não perde nem desalinha; o corte de uma
     palavra vai do fim da anterior (ou 0,04 s antes dela) até 0,04 s depois (ou o começo da seguinte), e palavras riscadas vizinhas viram UM corte. Só o som do take vai para a IA, depois do confirm().
352. TARJA EM PDF nunca é retângulo por cima: a página tarjada é refeita como IMAGEM (o texto de baixo deixa de existir) e o arquivo pronto é RELIDO (página tarjada sem nenhuma letra; termo
     procurado ausente em todas as páginas) — só baixa se a conferência passar; o teste confere que a conferência ACUSA um PDF sem tarja. Compressão por imagem diz o que se perde
     (assinatura digital, formulário, links) e não oferece o arquivo quando ele não fica menor. Camada de texto invisível = drawText com opacity 0 na fonte padrão (só Latin-1: filtrar antes).

353. COR AVANÇADA DAS FOTOS mora em f.aj._cor (objeto) para viajar com tudo o que já copia f.aj (desfazer, duplicar, presets, usar em todas); quem TROCA f.aj inteiro (✦ AUTO)
     guarda e devolve o _cor. LUT importada fica só no aparelho (IndexedDB bw_fotos_luts) e a foto guarda só o id; cor seletiva usa faixa de matiz com TOPO CHATO
     (a cor perto do centro leva o ajuste inteiro — com triângulo puro o azul 233° só perdia 84% da saturação).
354. ABRIR PSD: só o que o formato público garante (RGB/cinza 8 bits, camadas com pixels, nome, lugar, opacidade, visível). Dizer na tela o que NÃO entra (ajustes, efeitos, modos de
     mistura, máscaras, texto editável, 16 bits, PSB) com o caminho para resolver. Teste com PSD de verdade (psd-tools) comparando o pixel com a imagem pronta do arquivo.
355. LOTTIE: exportar só o que o formato desenha igual (forma, imagem) e ASSAR o movimento lendo o próprio motor quadro a quadro; texto vira imagem (camada de texto não toca no
     modo canvas do lottie-web); item que muda por dentro fica DE FORA e é listado antes de baixar. Conferir tocando no lottie-web de verdade, não só lendo o JSON.
356. COMANDOS DO ASSISTENTE (BWComandos): só AÇÃO DE TELA com desfazer (tocar, dividir, abrir janela) — nunca gravar na conta, enviar ou apagar sem volta; o assistente consulta a lista
     ANTES da IA e só casa frase curta que contém a frase inteira do comando (frase de dinheiro/agenda segue para a IA). Comando que precisa de seleção responde o que falta.
357. TETO DE DECODIFICADORES no motor: fechar mídia parada avisa quem usa (VEMotor.aoFechar) para o editor não achar que ela continua aberta; nunca fechar a pedida nos últimos 4 s
     nem a que está abrindo. TEMPO EM INTEIROS: começo/duração/corte arredondados a milésimos num lugar só (colarEmendas, a cada edição e ao abrir).

358. AVISO DE UMA FERRAMENTA DE CLICAR NA IMAGEM nunca fica POR CIMA da imagem (PDF, recorte livre: a barra "Toque no 4º canto" cobria os cantos de baixo da página) —
     vai para a barra de título/fora da área de toque; o teste confere com elementFromPoint que os 4 cantos da imagem recebem o toque.

**Aprendidos em 08/12 à noite (comparativo FilmCraft/PhotoCraft aplicado e redutor de ruído)**
359. CADEIA DE SOM NUM LUGAR SÓ: somCfg(c) decide os filtros (ruído, zumbido 50/60 Hz + 2 harmônicos, sibilância, EQ de voz, realce) e vale IGUAL no play
     (filtrosSom) e no arquivo (somOffline); filtro novo de som = entra em somCfg/somExtras, nunca só num dos dois. Prova = medir o ARQUIVO por faixa (60 Hz,
     1 kHz, > 5 kHz). A sibilância é um corte FIXO em 6,5 kHz (não é de-esser dinâmico) — dizer isso. Medidor LUFS ao vivo: caso conhecido 1 kHz estéreo 0,1 = −20 LUFS.
360. MOVIMENTO (keyframes) no take: c.kf = {x|y|esc|giro|op: [{t, v}]} com t desde o começo do take; comKf(c, t) devolve o take daquele instante
     (Object.create, como o comRastro) e só o DESENHO usa; barra mexida num ajuste que já tem pontos grava ponto na agulha (o valor fixo não muda);
     DIVIDIR reparte os pontos e cria um ponto igual dos dois lados da emenda (sem pulo); copiar/remover atributos levam "kf".
361. NÓ DE COR QUE PRECISA DE VÁRIOS PASSES (ruído: fino, médio, largo) é expandido na lista de passes dentro do aplicar() (Object.create(n) com `passo`),
     não vira três nós na tela. Nível de ruído medido numa largura (w0) é reescalado pela largura de trabalho (w / w0) — prévia e render têm tamanhos diferentes.
     Nó que tem de vir ANTES da cor entra por porNo(g, tipo, p, true) (logo depois da entrada).
362. RETOQUE NA FOTO DE ORIGEM (manchas e ruído): feito antes do corte/zoom/cor e guardado em cache pela imagem + ajustes (WeakMap) — mexer em outra barra
     não refaz a conta; mancha em FRAÇÃO da foto (vale na prévia reduzida e no arquivo cheio); putImageData de um pedaço volta no MESMO lugar (x0, y0) —
     com (0, 0) o retoque "não acontecia". Campos novos da foto (man, ruido) entram no foto2() (desfazer) e nunca são mudados no lugar (objeto novo a cada mudança:
     a foto duplicada divide a referência). Ruído em foto grande = ladrilhos de 640 px com sobra (memória não cresce com a foto).

363. FILTRO DE RUÍDO ENTRE QUADROS (vídeo): o nó "ruido" guarda UM quadro de histórico por take (op.chave = id do take, op.tempo = tempo da mídia) e só mistura
     quando o quadro é o seguinte de verdade (0 < dt ≤ 0,25 s) — pulo da agulha, outro take ou prévia de miniatura recomeçam o histórico (senão vira fantasma).
     Onde a imagem mudou (movimento) o histórico não entra. Reverberação = resposta sintetizada no aparelho (ruído que decai), a MESMA no play e no arquivo (regra 359).
     IGUALAR protege o tom de pele (peso menor na faixa de matiz da pele). Busca da linha do tempo só escolhe e leva a agulha, nunca muda nada.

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

**Aprendidos em 08/12 à noite (curvas por matiz, eco pelo espectro, revelar RAW)**
367. CURVA QUE DÁ A VOLTA (matiz): os pontos são cíclicos (o fim liga no começo) e 0,5 = não mexe; nasce com 6 pontos no arco-íris (com 1 ponto só a
     linha inteira sobe). O efeito é pesado pela quantidade de cor do pixel (cinza fica de fora). Painel que serve a dois tipos de nó com "canal" (curvas
     y/r/g/b × matiz h/s/l) confere o canal ao desenhar (canalDe), senão o nó novo abre com o canal do outro e quebra.
368. SOM POR JANELAS (FFT) no AudioWorklet: tabelas e funções dentro de uma função (IIFE), nunca `var` solto no arquivo — avaliado em outro escopo
     ficou 25× mais lento; estado que decai recebe um piso minúsculo (denormal trava o fio de áudio); fila por blocos (copiar uma vez por salto, não por
     amostra). O atraso é FIXO e medido no teste (1024 amostras) e só existe com o ajuste ligado. Prova = conta no Node + o ARQUIVO exportado.
369. BIBLIOTECA PESADA E OPCIONAL (LibRaw, 1,5 MB): cópia LOCAL sem alteração numa pasta própria com LICENCA.txt, carregada por import() só quando a
     pessoa toca no botão, selo SHA-256 de cada arquivo no vigia e crédito em docs/CREDITOS.md. A foto pronta continua abrindo na hora; revelar é escolha
     (no celular já vem em METADE). Teste com arquivo FEITO NA HORA (docs/testes/_dng.py: DNG Bayer sem compressão) — com e sem a foto pronta dentro e um
     arquivo que a biblioteca recusa. Variável `var` criada dentro de laço com await vale para a próxima volta: zerar no começo de cada volta.
370. Ajuste que vale "por cima de tudo" é aplicado no canvas FINAL, só dentro da área da foto e com o mesmo recorte da borda (cantos, papel rasgado) —
     fora dela é a moldura, que não se mexe.

**Aprendidos em 10/12 (acesso rápido, abas de agenda e setas)**
371. ATRIBUTO COMUM QUE COLIDE: `data-seta` era usado DESDE 14/11 pela setinha das listas colapsáveis (span.colap-seta) e o BWDobras (18/11) pegou o mesmo
     nome — toda lista colapsável mostrava duas setas (▼ e um ▾ pequeno, print do dono 10/12) e o clique na seta também marcava ui_dobras. O BWDobras e o CSS
     agora ignoram `.colap-seta` ([data-seta]:not(.colap-seta)). Regra 96 de novo: antes de criar atributo comum, procurar o nome no site inteiro.
372. ACESSO RÁPIDO (layout.js BWRel, dono 10/12): faixa de atalhos no alto das páginas de gestão, só para páginas do MESMO nicho (PJ e PF não se misturam:
     lançamentos/painel levam ?a=); depois de salvar (equipe, evento) a página põe BWRel.html("PRÓXIMO PASSO") junto do "✓". Página nova de gestão = uma linha
     em VIZ. Faixa injetada dentro de grade precisa de min-width:0 + overflow:hidden (no celular estourou 447–655 px). Campo com fundo escrito (#0b1220) e
     letra do modo some no modo claro: fundo/linha/letra sempre pelas --m-* (Observações dos eventos).
373. Abas AGENDA EMPRESA / AGENDA CASA (assets/home-agendas.js, só a página principal): presas na tela, na borda do CONTEÚDO (fora do menu lateral do PC),
     folha com os próximos 7 dias por BWAgendaItens(ini, fim, amb) — só leitura. Cartões de evento começam FECHADOS (ev_<id> em ui_dobras; o recém-criado
     abre); teste que clica em botão do cartão abre a seta antes (auto: docs/testes/teste_atalhos.py).

376. CONEXÕES ENTRE CONTAS (10/12, ideia do dono): uma conta NUNCA lê user_data de outra. O que atravessa é uma CÓPIA ENXUTA em tabela própria
     (bw_conexoes = convite/ligação, bw_compartilhados = cartões), montada num lugar só (cartaoDe() em assets/bw-conexoes.js, campo a campo — vigia 7.8cx
     recusa valor, cliente e custos). Convite por link de uso único + ACEITE na conta de quem recebe (mostra nome e e-mail de quem convidou); qualquer lado
     desfaz e os cartões saem por cascata. No banco: RLS + permissão POR COLUNA (dono, convidado, situação e resposta só mudam por função definer que confere
     auth.uid()) — por isso nada de upsert (o ON CONFLICT exigiria UPDATE nas colunas travadas): ler, comparar e mandar só a diferença. Quem recebe guarda
     no APARELHO (ui_conexoes_cache, com o dono da sessão) e a agenda mostra como CAMADA À PARTE (externo, desligável; só na agenda da empresa);
     nada vira evento/lançamento dele. Tudo o que vem de outra conta entra na tela por esc(). Script que o layout.js carrega e depende do bw-sync.js
     espera o DOMContentLoaded (o bw-sync vem DEPOIS do layout na página). Texto colado por replace() em arquivo: conferir quantas vezes o alvo aparece
     (regra 109 de novo: o trecho da agenda entrou em duas funções e a segunda quebrou com "PJ is not defined").

386. APP ANDROID PEDIA LOGIN A CADA ATUALIZAÇÃO (dono, 11/12): o localStorage do WebView grava no disco com atraso e a atualização encerra o processo —
     a última chave de sessão (o Supabase troca o refresh token e recusa o velho) se perdia. Sessão do login no app vai também para o cofre nativo
     (BwCofre.java, SharedPreferences com commit(), só chaves "sb-", só com a janela no próprio site) pelo storage do createClient único (bw-sync.js
     cofreSessao: lê o cofre primeiro, grava nos dois, signOut apaga dos dois). Dado que não pode se perder num app que mata o processo não confia só no localStorage do WebView.

387. NOTA FISCAL MANDA NA GUIA (11/12, retorno da contadora: DAS nov/2026 R$ 3.516,51 só com as 3 NF-e; o app estimava R$ 4.980,50 contando R$ 24.400
     recebidos sem nota): a contabilidade só declara o que tem nota. Evento e recebimento sem evento levam `semNota: true` (sem marca = com nota,
     dado antigo não muda) — fora da guia estimada, dentro do caixa e dos indicadores. Marca em 3 lugares: caixinha "Emiti nota fiscal" no RECEBI
     (padrão marcada), "Sem nota fiscal" no ✎ Editar do evento, e 🧾 COM NOTA ⇄ em cada linha da COMPETÊNCIA × CAIXA. CONFERIR COM A GUIA REAL
     (registro "das" em neg_fiscal, por mês) mostra a diferença e o que conferir. Teste recria o mês com os números reais e precisa bater ≤ R$ 1
     (docs/testes/teste_fiscal_nota.py). Quem escala alguém por CONEXÕES: a pessoa procura em EVENTOS — a página mostra um aviso levando a Conexões.

388. PESO AO ABRIR (11/12, dono: "o app parece pesado e lento"): 20 páginas (inclusive a página principal) carregavam pdfmake + fontes + heic2any +
     tesseract (~3,5 MB) sem usar — quem precisa já carrega na hora (bw-leitor, bw-anexos). Biblioteca de fora só entra no <head> da página que A USA;
     o resto é carregado quando o botão é tocado. O sw.js baixava 42 arquivos (2,9 MB) a cada publicação: a instalação agora leva só o mínimo e cada
     página é guardada quando é visitada. Medir com performance.getEntriesByType("resource") na página no ar.
389. TOQUE TREMIDO NO IPHONE (11/12, "no Motion os botões de ajuste e inserir mídia ficam travados"): o dedo "parado" manda touchmove de 1–5 px; quem
     cancela o começo do gesto (faixaFirme, trava de quique) também cancela o CLIQUE no Safari. Toque curto que não andou 6 px vira clique por código no
     mesmo alvo (UM só: o clique de verdade, se vier, ganha) e botão fora das faixas não tem o movimento cancelado. Setinha ‹ não pode nascer por cima do
     1º botão (faixa começa em 0). Seletor de arquivo no iPhone = o dedo direto no <input type=file> (regra 203): o ESCOLHER IMAGEM do Motion virou o
     próprio seletor e o item de foto abre a folha EDITAR com ele à mão. Teste: docs/testes/teste_toque_tremido.py (tremor de 2–4 px pelo CDP).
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

395. QUEM DECODIFICA DIFERENTE DA PRÉVIA TEM DE SER CONFERIDO (feedback 13/12: vídeo salvo de cabeça para baixo, prévia certa): toda imagem que chega por um
     caminho diferente do <video> da prévia (motor/WebCodecs, cópia nativa, conversão) é comparada uma vez com o quadro do ORIGINAL desenhado pelo navegador
     (32 px, cinza, giros 0/90/180/270 com a proporção certa; só corrige se o girado for bem melhor e a imagem não for lisa) — corrige sozinho e anota no 🩺.
     Recurso que carrega da internet só quando aparece (foto de objeto realista) precisa de "pronto" ANTES do vídeo final: o render não espera nada que não
     peça. Teste do defeito = simular o aparelho errado (quadro virado no VEMotor) e conferir o ARQUIVO (auto: teste_video_giro.py).

397. DUAS FERRAMENTAS QUE RESPONDEM O MESMO PÚBLICO (ManyChat × direct próprio, 13/12): cada item (post) tem UM dono numa lista que as duas
     respeitam (bw_ig_posts; fora da lista = o padrão), e a ferramenta nova nasce com MARCO ZERO (só age no que acontecer depois de ligada) —
     senão, no dia da troca, quem já foi atendido pela antiga recebe tudo de novo. Credencial colada num Secret e copiada para o banco
     (token renovado) guarda a impressão digital da colada: colou outra = vale a nova na hora. Renovação que pode falhar (Meta exige 24 h)
     nunca derruba a rodada: anota e tenta no dia seguinte. Parou = aviso vermelho no painel do ADM com o que fazer.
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
402. 🔒 CADEADO do take (c.trava) e 👁 OLHO da camada (P.ocultas): trancado não move, não corta, não apaga, não muda (ajustes mostram só DESTRANCAR; menu só Destrancar/Esconder; grupo() ignora os
     trancados); camada escondida = fora(c) em TODO lugar que antes olhava c.off (desenho, som, motor, render, buracos) — condição nova de "não conta" entra em fora(), nunca num lugar só.
403. PESO DO EDITOR (medido com CDP, 14/12): abrir é leve (~1 s; 0,9% de script parado); o peso estava em coisas ANIMANDO sem ninguém olhar — prévias vivas da biblioteca (17% de script na aba Efeitos),
     janela MODELOS a 60 q/s, alças do BWLivre a 60 q/s, quadros de reserva das prévias recriados a cada chamada. Regra: animação de vitrine só roda enquanto o ponteiro anda por ela (PC: para 6 s
     depois), no máximo 20 q/s; nada de `return {novo canvas}` em função chamada por quadro. MOTION LEVE: tocando, cada elemento é desenhado em meia resolução a 15 q/s numa tela à parte (elemLeve);
     ⚡ RENDER DO ITEM guarda os quadros prontos na memória (ImageBitmap com transparência, teto 480 MB PC / 160 MB celular, chave = o item sem ini/trilha: mexeu, o render sai sozinho); o vídeo
     exportado desenha sempre de verdade (GRAV/RENDER). Medir antes de otimizar: Performance.getMetrics em janelas de 4 s por aba.
404. RENDER DO ITEM COMO NO PREMIERE (14/12): (a) BARRA na régua (.ve-rb: vermelho = sem render e motions leves desligado, amarelo = sem render tocando leve, verde = renderizado ou substituído); (b) o render
     fica GUARDADO NO APARELHO num banco PRÓPRIO (bw_video_render, quadros WebP; nunca subir a versão do bw_video — regra 94), lido sozinho ao reabrir, apagado quando o item muda ou sai do projeto, e fica FORA
     do backup no aparelho (refaz-se); (c) exportar só usa o render se a pessoa marcar (sai na qualidade do render: ≤ 720 px, 24 q/s); (d) RENDERIZAR E SUBSTITUIR (PC): item vira vídeo no lugar, com o original em
     c.orig para RESTAURAR — opaco = MP4 quadro a quadro; com transparência = WebM gravado em tempo real e CONFERIDO no pixel (perdeu a transparência = não troca). Mídia "rsa-" (com transparência) nunca vira
     proxy nem vai pelo motor; "rs-" não entra na fila de cópia. Entrada/saída suave do item já conta como transparência (por isso quase todo motion sai em WebM). Enter (PC) renderiza o que falta.
405. Filtro que tira clipes "sem mídia" precisa listar TODO tipo que não tem mídia (texto E elemento): ao reabrir o editor, motions e elementos SUMIAM do projeto (filtro só com "texto" desde 23/11; abrir pela lista
     de projetos não tinha o defeito). Achado só porque o teste novo recarregou a página — teste de coisa que fica guardada sempre recarrega e confere.
406. ÁREAS DE MÍDIA DOS MOTIONS (14/12, dono: "trocar as áreas por vídeos e fotos, como no Álbum 3D"): toda caixa grande de um motion de tela (≥ 10% da largura e 12% da altura, desenhada por caixa()/cartao() do
     bw-motions-lib.js) é uma ÁREA que recebe a mídia da pessoa (c.mo.midias = ids da biblioteca, em rodízio; c.mo.azoom; c.mo.aqtd nos motions de BWMotionsVitrine.qtd). O editor passa as fontes por window.__bwMoM
     e a biblioteca por window.__bwMoA — nunca guardar elemento/imagem dentro de c.mo (vai para o projeto e para a chave do render). Motion em que a caixa ANDA ou é desenhada em CÓPIAS (carrossel, grade, rastro,
     eco) fixa o número da área (A.fix / lista `uma`) — senão a foto troca de cartão a cada quadro. Motion novo com caixas: conferir na FOLHA com mídias numeradas (/tmp/folha/gera.py: 6 cores com número, 2 tempos).
     Vídeo numa área = player mudo próprio (MAV), solto 8 s sem uso, no máximo 8; render e exportação esperam por ele (mavPend dentro do pendRender; elemSoloOk no render do item).
     Toque na biblioteca chama addClip(m, null, T): modo que desvia a mídia (áreas, "atrás do motion") é tratado NO CLIQUE — a condição `em == null` dentro do addClip nunca valia no toque.
407. APP DA META PARA O DIRECT (14/12, docs/instagram-direct/RELATORIO-2026-12-14.md): app novo da Meta (2026) só tem o LOGIN UNIFICADO — exige portfólio
     empresarial (grátis, verificar depois), uma CONFIGURAÇÃO do Login do Facebook para Empresas (modelo da Meta: token de usuário do sistema, nunca expira) e a conta
     como Testador do Instagram ESCOLHIDA NA LISTA (digitar dá "Invalid id"; o convite se aceita em instagram.com/accounts/manage_access/). O token sai EAA… (Facebook,
     graph.facebook.com), não IGAA… (Instagram) — a mesma chamada em graph.instagram.com dá "Cannot parse access token". Função que recebe token colado: limpa espaços e
     detecta o tipo pelo prefixo (o dono diz só as 4 primeiras letras; nunca o token). Painel do app Claude não abre janelinha de login sozinho e corta tabela larga:
     passo com login/popup = no Chrome do dono.
408. MOVIMENTO E KEYFRAMES EM TODO ITEM (dono, 14/12: "aba de key frames para cada elemento inserido na time line… modelos prontos e o livre… pesquise como a Adobe faz e faça melhor"):
     os pontos c.kf valem para vídeo, foto, TEXTO e ELEMENTO/MOTION (texto: tamanho c.esc e giro em volta do centro; elemento: giro). Cada ponto pode ter `e` (como CHEGA nele: KFE suave,
     constante, acelera, freia, passa e volta, quica, salto) e `g` (veio de um pronto: e/m/s). Os PRONTOS são uma RECEITA em c.kfm {e, m, s, de, ds, vel, d}: kfRefazer troca só os pontos com g
     e nunca os livres; tudo() refaz quando a duração muda (a saída acompanha o fim); DIVIDIR vira tudo ponto livre. Pronto novo = UMA linha em KFIN/KFPRE/KFOUT (tempo 0…1). Ponto mexido
     pela pessoa (barra, arraste do ◆, velocidade) perde o g. Arrastar/pinçar na prévia com pontos naquele ajuste grava ponto na agulha (posPor). Da Adobe ficou a ideia (ponto por
     propriedade, interpolação por ponto, linha de pontos ao lado dos ajustes); nosso a mais: 3 passos prontos que se combinam, velocidade em palavras com a curva desenhada, sem menu
     escondido no botão direito. Faixa do celular e controle.html ganharam "Movimento" (regra 297) (auto: teste_video_movimento.py, teste_video_keyframes.py).
415. DADOS DE RECEBIMENTO (MEU CNPJ, 16/12): chave Pix e conta bancária ficam NA CONTA (neg_cnpj, em CHAVES), nunca no código nem em exemplo com dado real — teste e
     captura usam a "Produtora Exemplo" (CNPJ fictício 11.222.333/0001-81). Nada sai sozinho: a mensagem é montada no aparelho e vai pelo toque (wa.me / compartilhar / copiar).
     Documento digitado (CNPJ/CPF) é conferido pelos dígitos antes de virar chave Pix. Pix copia e cola = BR Code com CRC16 (caso conhecido "123456789" → 29B1).
     LEITOR DE DOCUMENTO EM GRADE (cartão CNPJ): rótulo em cima e valor embaixo NA MESMA COLUNA — parar só em rótulo da mesma coluna (|x| < 12), porque há rótulos soltos
     no meio da linha seguinte (o "COMPROVANTE…" ficava entre o rótulo e o número); normalizar o rótulo ANTES de tirar parênteses e barra; valor "********" = vazio.
416. LISTA COMPRIDA NO CELULAR (lançamentos, 16/12): item mostra só TÍTULO + VALOR e abre no toque; grupo (dia) abre/fecha; filtros atrás de uma seta que avisa "filtro ligado".
     O estado de aberto/fechado fica FORA do HTML (mapa por id) para sobreviver ao redesenho; a seta do item é ::after no CSS (não muda o texto que os testes leem).
     Mudou o padrão de uma tela que 15 testes usam: o servidor de teste (_sem_sri.py) liga o jeito antigo e UM teste novo (BW_TESTE_LC=1) cobre o jeito de verdade.
417. FILEIRA DE BOTÕES QUE ROLA PARA O LADO com a barra escondida não tem como rolar com o mouse: no PC ganha SETAS LATERAIS (layout.js BWSetasLado) — <span> sticky de
     largura zero DENTRO da fileira (não muda layout nem entra em `button`), só do lado em que sobra; fileira nova = classe com "-abas"/"-chips"/"-tabs" ou data-setas-lado
     (data-sem-setas tira). Conferir também a janela ESTREITA do PC (601–1100 px com o menu ao lado): o topo passava 25 px da tela.
418. SÓ O TÍTULO (regra do dono, 16/12: "faça isso em tudo, varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem"): toda LISTA DE REGISTROS
     mostra só o título de cada item; a seta ▸ (ou o toque no título) abre o resto e ▾ ABRIR TODOS fica no aparelho (ui_so_titulo). Mecanismo ÚNICO no layout.js
     (BWSoTitulo): lista nova = UMA linha em LISTAS (página, item, título, o que fica à vista, seta = 1 quando o item é link ou campo de digitar) — nunca CSS/JS de
     colapso próprio na página. O helper só ESCONDE (classe bw-st-x) e redesenha sozinho depois de innerHTML (MutationObserver); o estado aberto/fechado fica FORA do
     HTML, por chave do item. Os testes antigos rodam com ele desligado (_sem_sri.py põe window.__bwSoTituloOff; só o teste_so_titulo liga com BW_TESTE_ST=1).
     Conteúdo dentro de <details> fechado tem getClientRects mas não recebe clique: no teste, abrir os details antes (auto: docs/testes/teste_so_titulo.py).
419. TABELA EM "SÓ O TÍTULO": linha de tabela (tr) na lista LISTAS vira cartão sozinha — a tabela ganha .bw-st-tab (cabeçalho some, cada campo leva o nome
     da coluna em data-l quando abre); `fica` com td:nth-child(n) deixa o valor ao lado do título fechado. O mecanismo mora em assets/bw-so-titulo.js
     (o layout.js o carrega; página sem o layout — PAINEL DE INVESTIMENTOS — põe a tag direto). Achado no caminho: contas/orçamento/reserva tinham um
     <td> a mais no começo de cada linha (`<tr><td>${cel}`) e as colunas ficavam uma casa para a direita do cabeçalho.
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
422. EDITOR DE FOTOS no celular (21/12, dono): sobra SÓ A FOTO E OS ÍCONES. Painel só existe com uma ferramenta escolhida; tocar de novo no ícone fecha
     (fechar é do TOQUE, nunca de irAba(): SALVAR e atalhos chamam irAba na ferramenta já aberta e fechariam o painel). Cada .c-tit vira um grupo que rola para
     o LADO (agrupar()), um por vez, nada para baixo. Teste que clica em botão de grupo fechado importa docs/testes/_grupos.py. Faixa do topo vazia em TODO iPhone.
423. EDITOR DE FOTOS SEM AMARELO (21/12, dono): destaque branco em qualquer modo. Causas de amarelo que sobra: --bw-ambar vem do modo, e a pele global dos botões
     (brightway.css, html.bw-foco) pinta por NOME de classe (.pr-bt, .ed-b, .pg-bt…) com !important: classe nova pode herdar moldura sem querer. Fundo branco pede
     letra ESCURA (branco no branco sumiu em PRONTO). CSS novo vai no ÚLTIMO <style> da página: o primeiro (bwAntiMoldura) é apagado ao abrir. teste_fotos_compacto mede.
424. LOGIN E SENHA (21/12): link de "esqueci a senha" NÃO pode usar PKCE — o e-mail abre em outro navegador (app do iPhone → Safari) e lá não existe o código
     guardado: a senha não salvava. O pedido vai direto em /auth/v1/recover (sem code_challenge), volta em login.html?recuperar=1 com a sessão no #, que é tirada do endereço
     antes de carregar as bibliotecas. PKCE continua ligado para Google e login. usuarioAtual() precisa devolver app_metadata/user_metadata (sem isso CRIAR SENHA do Google nunca
     aparecia). Supabase SEM SMTP próprio só manda e-mail para quem é da equipe do projeto. Teste: teste_login_senha (biblioteca real + servidor falso).
425. EDITOR DE FOTOS (22/12): BARRA DESLIZANTE nunca dentro de rolagem lateral — no Android o dedo muda o valor em vez de rolar. No celular os nomes dos ajustes
     ficam numa fila (.sl-fila) e aparece UMA barra por vez fora da rolagem (fatiar()); as escondidas continuam no painel (teste/atalho: __fotos.mostrarBarra(k)).
     A FOTO só anda/estica/gira com o dedo na ferramenta CORTE (fotoSolta()); texto, adesivo e logo arrastam em qualquer uma. Miniaturas dos filtros em lotes de 12 ms.
426. EDITOR DE VÍDEO — MÁSCARA NOVA (22/12, substitui a regra 200): c.selm é um OBJETO {forma, cx, cy, w, h (% do take), rot, raio, borda, inv, modo, pts só na mão livre}.
     Usar selTem(c) para saber se há máscara (converte projeto antigo com pts) — nunca testar c.selm.pts. Nasce pronta; na prévia move/estica/gira (selGeo dá a matriz);
     TOQUE CURTO NUNCA APAGA (o bug antigo era delete c.selm.pts no pointerup). Borda suave = desfoque com MARGEM (sem margem a borda vaza na beirada do take na Linha/Faixa);
     aparelho sem ctx.filter cai em reduzir/ampliar. Pontos ◆ da máscara = c.kf["m:<ajuste>"]. Testes: teste_video_selecao (pixel) e teste_video_mascara_export (ARQUIVO).
**Regras que estavam só no diário (recuperadas em 17/12)**
321. retomada que repete a MESMA receita 6× não é plano — cada tentativa muda uma coisa (ritmo, modo, placa, taxa) e anota qual.
322. "muted" no pré-arranque só onde o aparelho exige (iPhone); onde dois vídeos com som andam juntos (Android), volume zero — tirar o mudo no meio do play estala. Receita que passou no relatório real vira a 1ª tentativa.
323. preparo e pré-arranque do próximo take usam o MESMO ponto do arquivo — duas procuras seguidas no celular custam 0,2–0,4 s na emenda.
324. tarefa de fundo (cópia, miniatura, análise) = UMA por vez, cede a vez a qualquer gesto da pessoa e à página escondida, ordena pelo que está na tela e confere espaço/bateria antes; preferência antiga que desliga um conserto novo é reposta UMA vez com um carimbo (r), nunca a cada abertura.
325. tarefa de fundo que usa o decodificador de vídeo NÃO roda sozinha no celular (o aparelho tem poucos e o play perde) — só por escolha da pessoa; andamento de tarefa de fundo = ícone pequeno no canto, nunca aviso que aparece e some.
326. no play, onde não há quadro novo (folga entre takes, take que acabou de entrar) a tela segura o último quadro — preto só quando a linha do tempo está vazia de verdade.
327. trabalho pesado de mídia no app Android vai para o lado NATIVO (interface JS simples: novo/pedaco/fazer/estado/ler/limpar, ids criados no app, arquivos no cache) e a página sempre tem o plano B; no navegador do celular, trabalho pesado só em tela de espera com PULAR, nunca junto com a edição.
328. posição e duração de take na MESMA precisão (centésimos) — grade diferente para o começo cria buraco/sobra em toda emenda; relatório 🩺 cortado em 23 mil letras só cobre o começo da gravação: conferir a que momento os eventos pertencem (play × render) antes de concluir.
329. para o próximo take entrar "já rodando" sem pular o começo, adiantar o play em câmera lenta (playbackRate baixo, volume zero) e voltar ao normal na entrada — antecedência curta demais deixa o take sem quadro na entrada; antecedência longa em velocidade normal come o começo do take. Limiar de "andou" proporcional à velocidade.
330. "o codificador falhou" sem motivo não ajuda — toda recusa de codificador (isConfigSupported, erro, saída vazia) registra QUAL configuração foi tentada; e tenta-se mais de uma receita antes de desistir. Aviso de tarefa de fundo que se repete por item vai para o registro, não para a tela (regras 207/325).
331. recurso "só do PC" se decide por !CEL, nunca por "a função existe no navegador" (o Chrome do Android passou a ter showOpenFilePicker e o atalho não sobrevive lá).
332. registro gravado depois (IndexedDB assíncrono) é montado NA HORA da chamada — montar dentro da transação pegava o projeto seguinte (projeto vazio salvo com o id do outro).
333. relógio certo na emenda não prova imagem certa — "tem quadro" se confere no PIXEL e o resultado vai para o 🩺.
334. recuo do pré-arranque = antecedência × velocidade da câmera lenta (um número só; recuo fixo deixa o take adiantado quando a antecedência muda).
335. o mesmo formato de saída de codificador (ADTS, esds inteiro, sem descrição) é tratado IGUAL em todo arquivo que monta MP4 (reels-celular e bw-proxy) — conserto num só fica faltando no outro.
336. cópia leve/proxy só substitui o original no PLAY se tiver tudo o que o original tem (som) — cópia incompleta fica para o que ela serve (imagem do render) e é refeita; todo registro de cópia leva um carimbo de versão (sv) para as antigas com defeito serem refeitas UMA vez, sem laço.
337. "sem faixa de som" se prova lendo o ARQUIVO original, nunca pelo resultado de quem fez a cópia (nativa ou do navegador) — cópia que perdeu o som não pode se declarar "take sem som".
338. lista compartilhada entre projetos (mídia) é filtrada pelo projeto em TODO lugar que lista ou trabalha em cima dela (biblioteca, preparo, cópia, decupagem) — filtrar só a tela deixa o trabalho de fundo rodando na mídia dos outros. Trocar de projeto redesenha a biblioteca (regra 140).
339. preparo do próximo take é CONFERIDO enquanto ele espera (idempotente, com intervalo mínimo), nunca "uma vez só" com bandeira — a bandeira fica ligada mesmo quando o pulo foi pulado (player ocupado) e o take entra no ponto velho; ao ler o 🩺, separar as emendas do play corrido das de "voltar e tocar de novo".
340. arquivo pronto vai para onde a pessoa procura (galeria) SEM tirar a tela de salvar/compartilhar; no app Android isso é peça nativa (MediaStore com IS_PENDING, temporário no cache apagado no fim), no navegador é download automático UMA vez, e app antigo sem a peça não faz nada sozinho (o link de baixar abriria o compartilhar).
341. no iPhone, nada de ler o canvas de volta (getImageData) no meio do play — com vídeo 4K HEVC prende a página por mais de meio segundo; a mesma checagem que é grátis no Android custa caro no iPhone. Antes de copiar um conserto de um aparelho para o outro, conferir no 🩺 se a CAUSA é a mesma (Android: player entregando preto; iPhone: página parada).
350. corte automático nunca acontece sem prévia do resultado (quantos, quanto tempo) e toque de confirmação; o limiar de silêncio é relativo ao volume do próprio take.
374. ferramenta que mostra IMPOSTO tem as tabelas num objeto só (TAB) com ano e data da conferência, base legal na tela, aviso de estimativa e botão para mandar o resumo à contabilidade; nunca afirma a alíquota do Simples (a pessoa informa). WhatsApp do PC: o conteúdo é do msedgewebview2.exe (precisa estar liberado junto) e só rola com a tela (controle total).
375. toda função nova é pensada para VÁRIOS USUÁRIOS com realidades diferentes de negócio (serviço, comércio, os dois; com e sem eventos; um dono ou sócios) — o caso do dono vira o PADRÃO, nunca a única opção: escolha em botões, editável depois, e dado antigo sem a marca cai no padrão sem quebrar.
377. comparar cartão guardado em jsonb com o montado no aparelho SEM depender da ordem das chaves (o banco reordena) — mesmo(a, b) com as chaves ordenadas; senão todo cartão é regravado a cada rodada. Lista longa numa aba (histórico, cachês) mostra os primeiros + VER TODOS, e o TOTAL é somado da lista inteira, nunca do pedaço mostrado.
378. ao acrescentar `:not()`/classe a um seletor COMUM (ex.: [data-seta]) a força dele sobe e passa por cima de regras das páginas — usar `:where(...)` para não mudar a especificidade, e conferir no celular as páginas que usam o atributo (blocos de galeria) antes de publicar.
379. parâmetro de API de modelo novo se confere no 1º pedido real — a resposta da função leva o `motivo` da queda para a reserva, senão o erro fica escondido atrás de uma resposta que "funciona".
380. antes de tirar um jeito de entrar, CONTAR no banco quem só entra por ele (auth.users → providers + senha vazia) e dar a ponte (entrar uma vez → criar senha).
381. trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
382. lançamento RECORRENTE é renovado por janela que anda com a data de hoje ("os N próximos"), nunca "N a partir do mês inicial"; a regra mora num arquivo só, carregado em toda página logada, e as telas delegam a ela. Função que grava dado da conta NÃO vai no modos.js (o vigia 7.8d recusa): vai no bw-sync.js. Laço que anda mês a mês desde o início precisa pular direto para o mês de hoje (fixo antigo estourava o limite do laço e parava calado).
383. recurso pago aparece para o FREE (apagado, com explicação do que dá e toque que leva aos planos), nunca escondido; o plano vem do servidor.
384. arquivo grande que o navegador do app precisa enviar a um site (Play) pode ir sem passar pelo PC do dono — busca na própria página e arraste simulado; zip do artefato do GitHub abre no navegador sem biblioteca.
385. dado que existe nos DOIS lados (empresa paga, pessoa lança) nunca é sincronizado por cima: cada lado é dono do seu registro e a ligação é só um aviso + uma ação de um toque (atualizar, manter, tirar, ligar); o lado de quem paga só recebe a CONFIRMAÇÃO (recebi / não recebi), nunca o controle pessoal de quem recebe.
396. medição de visitante é SÓ contador agregado (upsert n+1 por dia/código/evento), por função definer com lista fechada de eventos, regex no código e teto diário — nunca linha por visita nem identificador; o arquivo que mede é separado do que desenha a página (materiais.js continua sem rede).
400. engajamento entre contas NUNCA é feito pelo app (curtir, comentar, seguir): o app avisa, sugere o texto e abre o post; o último toque é da pessoa dentro da rede, sem placar nem obrigação. Link vindo de outra conta só vira href depois de validado (https + domínio da rede) e sempre com rel=noopener; a IA recebe a legenda, nunca o nome de quem postou.
409. no celular, player de vídeo aberto = decodificador ocupado — toda peça que abre <video> (janela de "perto", apoio, qualidade total, miniatura) entra num TETO único; projeto curto com muitos takes põe TODOS dentro da janela de segundos. No 🩺, olhar primeiro "players com endereço" e os erros de decodificação antes das emendas.
410. relatório de diagnóstico traz os AGREGADOS prontos no alto (máximos, medianas, contagem por origem) — contar à mão no texto cortado em partes esconde a causa; "tela parada" separa em uso × app ocioso sem toque.
411. no play, UM relógio só — o som (AudioContext.currentTime de um buffer já misturado); vídeo é escravo e mudo. Toda mistura pronta tem CHAVE do projeto (clipes, mudas, ocultas): mudou a chave no meio do play = volta ao modo antigo na hora, nunca toca som velho. Caminho novo de play sempre com interruptor (ui_*) e teste lado a lado novo × antigo medindo o que SAI (frequência e RMS no mestre), não só "tocou".
412. no celular, ajuste de um número só (volume, exposição, opacidade…) NÃO abre folha: abre uma barra de UMA régua colada na faixa, com a prévia à vista; a faixa é um índice em níveis (raiz → grupo → ajuste) e a folha fica para o que tem vários campos. Ajuste novo do take entra na API única (rapInfo/rapSet/rapKf do video-editor) — a casca do app não escreve no take.
413. criar algo que tem NOME (projeto) sempre passa por uma tela de configuração curta com o nome já preenchido e selecionado; o item é gravado na hora (mesmo vazio), senão a lista fica vazia. Mudou o fluxo de um botão: procurar todos os testes que clicam nele (regra 193 — aqui projetos e padroes).
414. preferência que pode ser do COMPUTADOR ou do PROJETO tem três peças — a global, a do projeto e a que VALE (projeto || global), recalculada num lugar só (pastasAplicar) a cada troca de projeto e no abrir do editor; quem lê usa só a que vale. Atalho de pasta (handle) nunca entra no JSON do projeto: fica num registro à parte com o id do projeto. Neste Chrome de teste, ler de volta do IndexedDB uma pasta do OPFS derruba o navegador — teste de "guardar pasta" usa pasta de mentira (só o nome).
415. (EDITOR DE VÍDEO, 17/12, auditoria) toda ação que MUDA A DURAÇÃO de um take (velocidade, congelar, cortar) mexe nos takes seguintes do mesmo jeito — sem sobrepor e sem buraco (antes 0,5× ficava por baixo do take seguinte e 2× deixava preto). O teste mede a PRÉVIA no meio do trecho E o ARQUIVO exportado (teste_video_auditoria).
416. (EDITOR DE VÍDEO, 17/12) no celular cada ação de edição aparece num lugar só e com um nome só em todo o editor (barra ao lado da prévia: Dividir, Cortar o começo, Cortar o fim, Apagar, Trancar; faixa e menu Mais não repetem). Mudou um nome: procurar nos testes quem clica pelo texto antigo. Elemento que nasce com 'entra suave' não pode nascer invisível na agulha: escolhido e parado, aparece inteiro.
417. (EDITOR DE VÍDEO, 18/12, 🩺 Android: app fechou no render e o projeto não voltou) projeto guardado no aparelho só se grava DEPOIS de terminar de abrir o que estava guardado (um guardar() no começo grava o projeto vazio por cima). Gravação importante vai "strict" e na hora em visibilitychange/pagehide e antes do render; erro de gravação nunca fica calado (aviso + 🩺). Tudo que tira takes ao abrir (mídia sumida) guarda antes uma cópia de segurança. No celular, nenhum player da prévia fica aberto durante o render (teste_video_queda).
430. (EDITOR DE VÍDEO, 22/12, 🩺 Android: banco do editor apagado 2× depois de o app cair no render) no app Android o IndexedDB pode sumir INTEIRO depois de uma queda (o localStorage fica) e o armazenamento protegido é recusado: mídia importada no celular vai para o COFRE (OPFS, fora do banco) com uma ficha .json; ao abrir, ficha sem arquivo lê do cofre e banco vazio é refeito do cofre. Take cuja mídia falta NUNCA é tirado do projeto: vira marcador "sem arquivo" com 🔗 RELIGAR (pelo nome ou um por um). Render acima de Full HD no celular pergunta antes. O teste apaga o banco e confere (teste_video_queda).

**Como testar no navegador (rotina)**
- Abrir as páginas com captura de erros (iframe sandbox + window.onerror) → 0 erros de JS.
- Medir `scrollWidth - clientWidth` em 390 px → 0.
- Teste de VISITANTE (sem login): use fetch cru só com a chave publishable, numa página SEM bw-sync (ex.: termos.html).
  Um createClient "anônimo" dentro de uma página logada herda o login e dá falso alarme (aconteceu em 14/11).
- Arquivo de teste no Storage só sai pela API (o SQL é bloqueado): registre o evento de teste, apague pela API, depois apague o registro no SQL.
- Criar um item de TESTE, recarregar, conferir na nuvem, apagar o item de teste. Nunca mexer em dados reais do dono sem pedir.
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
432. (22/12/2026, auditoria de segurança) **LOGIN, ROTINAS E PRIVACIDADE.** (a) Edge Function chamada pelo pg_cron só roda com chave que NASCE e FICA no Vault do banco
  (conferida por função só do service_role): ninguém digita segredo; sem chave = 401 antes de ler qualquer dado, e a resposta nunca traz e-mail nem conta.
  (b) Ligar "Confirm email" no Supabase só DEPOIS de a tela de login saber mostrar "abra o e-mail" e reenviar. (c) App Android: sessão e chaves (Local Storage do
  WebView) fora do backup do Google; projetos (IndexedDB) continuam. (d) Empresa nova que recebe dado de usuário = entra na privacidade.html na MESMA entrega
  (a Anthropic ficou 11 dias sem aparecer). Susto: `docs/PLANO-INCIDENTE.md`.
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

443. REC BW AO VIVO / CONTROLE / MESA (23/12/2026, caça a erros pedida pelo dono: "faça seu próprio relatório e testes profissionais atrás de erros"; rec-ao-vivo.js, rec-ver.html, rec-mesa.js):
  (a) O que chega de OUTRO aparelho (estado da câmera pelo canal de dados, código digitado, nome de fonte) é texto de fora: NUNCA vira HTML. Só entram chaves de uma lista
  fixa daqui (`NOMES`, `GRUPOS`), o rótulo é o daqui, valor vai por `textContent`, número é preso na faixa. Achado: o painel de controle montava `data-k` e o rótulo com o que o
  celular mandava — quem soubesse o código injetava HTML na página de quem controla. (b) Comando remoto = lista curta e conferida no aparelho que obedece (chave existe em
  `lista()`, número finito, faixa), com a chave "Deixar o PC controlar"; comando desconhecido é ignorado em silêncio. (c) Quem recebe repete o "oi" até ligar: quem transmite não
  pode derrubar uma ligação que ainda está se formando (trava de 9 s por receptor) — sem isso, em rede lenta a ligação nunca fecha. (d) Teste com duas páginas: página em
  segundo plano não anda o vídeo nem aceita toque → `bring_to_front()` antes de medir; o canal de avisos é imitado (`__BWAoVivoCliente`), a ligação de vídeo é de verdade.
  (e) Mesa: tirar fonte acerta PGM/PIP/prévia; gravando, não tira a que está no ar nem fecha.

444. ANDROID, gravador de tela com SOM INTERNO (23/12/2026 22h, dono no Xiaomi: "falhando na pausa para gerar o arquivo… Não dá para gravar neste aparelho"; BwTelaServico.java):
  `MediaProjection.stop()` faz o Android chamar o `onStop` do retorno registrado — que chamava `terminar()` de novo. Enquanto o fim era imediato, a segunda chamada não achava nada;
  quando o fim virou DEMORADO (juntar imagem + som numa thread), ela apagava o vídeo no meio. Regra: todo encerramento que passa a ser assíncrono ganha uma trava (`fechando`) no
  começo de quem encerra, e o que já foi gravado nunca é jogado fora por falha de um passo extra (não juntou → salva só a imagem). O erro mostrado ao dono leva o MOTIVO entre parênteses.
  Só a montagem não prova serviço Android: o que roda em aparelho só fica "feito" depois do teste no aparelho.

445. ABERTURA DAS FERRAMENTAS (23/12/2026 22h45, dono com vídeo do Xiaomi: "carrega bugado versões antigas e depois abre a versão nova"; assets/modos.js):
  o HTML de base de cada ferramenta aparecia cru por 2–3 s no celular (sem menu, com textos antigos) até o código da página reescrevê-lo — parecia "versão velha".
  (a) Cortina no `modos.js` (que toda página carrega no <head>): `html.bw-abrindo body{visibility:hidden}` até o DOMContentLoaded + 1 quadro, trava de 7 s, volta do
  histórico abre na hora. `opacity:0` + `pointer-events:none`, nunca `display` nem `visibility` (com `visibility:hidden` o navegador não baixa a fonte do texto escondido: ela chegava depois de a
  cortina abrir, a página redesenhava atrasada e um teste de toque passou a falhar 1 em 4 — achado na mesma noite). (b) HTML de base de página nova = só o que continua valendo depois do
  código; texto provisório não. (c) Régua: `docs/testes/medir_desempenho.py` (peso, tarefas longas e o que roda com a página parada/escondida) e `teste_abertura.py`.
  (d) Relógio ou laço de desenho só existe enquanto há o que mostrar: liga quando começa, desliga quando acaba e com a tela escondida (achados: roda da página principal a
  60 q/s parada; estado do ao vivo 4×/s sem transmitir).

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
455. **Duas etapas valem no SERVIDOR, não só na tela (Supabase, 27/12).** Conta com aparelho cadastrado só passa com a sessão completa (aal2). (a) Tabela nova com dado da conta: além das regras de dono, `create policy "duas etapas" on public.X as restrictive for all to authenticated using ((select public.bw_sessao_forte())) with check ((select public.bw_sessao_forte()))`. (b) Função `security definer` que age pela conta: usar `public.bw_uid()`, nunca `auth.uid()`; sem o código ela devolve vazio e a função tem de recusar quando vier vazio. (c) Balde novo com arquivo privado: incluir na regra "duas etapas" de `storage.objects`. (d) SQL que mexe em permissão leva a prova dentro da mesma transação (contar antes, contar depois, `raise exception` se mudou): falhou, desfaz sozinho. Excluir conta e restaurar backup nunca são chamadas na prova. Vigia 7.12. SQL: `2026-12-27-duas-etapas.sql` e `-parte2.sql`.
456. **Direct por palavra: o prazo de 7 dias é do COMENTÁRIO, não do post (27/12/2026, dono: a palavra parou de responder).** A `bw-ig-direct` só lia os 12 posts mais novos e com menos de 7 dias: a regra seguia "ativa" e ninguém era respondido. Post com regra própria ativa continua sendo lido (só a regra dele), com páginas de posts e de comentários; e quem a conta já respondeu em público (Muse ou dono) não recebe direct de novo. Teste sem enviar nada: `node docs/testes/teste_ig_rodada.mjs`. Área: Instagram e direct.
457. **Teste que cria arquivo na pasta pública limpa com `atexit`, não na última linha (27/12/2026, aula Escudo).** O `teste_materiais.py` caiu no meio e deixou `materiais/co-1.pdf` e `materiais/guia-pedidos.pdf` falsos, que
  entraram no commit pelo `git add -A`; foram vistos no `git status` antes do push. Agora o teste apaga mesmo se cair, e o vigia recusa PDF/ZIP com menos de 2 KB e item da lista sem arquivo. Material com
  mais de um arquivo = campo `kit` (ZIP) na lista; o PDF solto continua em `pdf`. Área: Academia e materiais; testes.

458. **Galeria da Academia usa a capa REAL do post, nunca uma nova (27/12/2026, dono: "as capas devem corresponder às do Instagram", "não é para gerar novas capas").** Antes de desenhar qualquer imagem para algo que já foi publicado,
  procurar a arte usada: Drive da equipe e o perfil @bwhubpro. A capa que vale é a que está NO AR (a do JSON no Drive era outra). Arquivo em `materiais/capas/<id>.webp`, 720 x 1280; nada escrito por cima da capa (selo e ⬇ ficam embaixo). Na tela ela é um BOTÃO QUADRADO com cantos redondos e sombra (dono, 21h47), e `foco` diz a altura do recorte para o título não ser cortado.
  Prefixo das classes: `bwcp-` (`bwg-` já é do robô). Teste: `teste_materiais.py` confere capa de todo item. Área: Academia e materiais.
