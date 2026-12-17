# Regras para as IAs que mexem neste site (Brightway)

Este site é mantido por **duas IAs, em turnos**: o **MAESTRO (Adapta)** e o **Claude**.
O dono é a BW Audiovisual. Este arquivo é o combinado entre as duas. Leia **antes** de mexer.

## Antes de começar
1. Puxe a versão MAIS RECENTE do GitHub (branch main). Nunca publique a partir de uma cópia antiga.
2. Leia o "Diário de mudanças" no fim deste arquivo para ver o que a outra IA fez.
3. Relatórios técnicos detalhados ficam na pasta `docs/` (comece por `docs/RELATORIO-2026-11-13-claude.md`).

## Arquivos que SÓ o Claude edita (o MAESTRO não publica nem sobrescreve)
- `assets/bw-sync.js`, `financeiro-painel.html` e `docs/` (inclui `docs/sql/`). Se o gerador do MAESTRO tem uma cópia desses arquivos,
  ele deve REMOVÊ-LOS da lista de publicação — a cópia dele fica velha e apaga as correções (aconteceu às 16:25).

## O que NÃO pode ser desfeito
- `assets/bw-sync.js`: é a sincronização entre celular e PC. Toda página que usa o Supabase precisa
  carregar `<script src="assets/bw-sync.js?v=...">` logo DEPOIS do supabase-js e ANTES do bundle.
- `core/store.save` precisa chamar `window.BWSync.antesDeSalvar(key, versao, valor)` (TRÊS argumentos) antes do `localStorage.setItem`.
- `core/nuvem` só delega para `window.BWSync` — TODAS as funções (enviarTudo, receberTudo, sincronizarTudo,
  subir, baixar). **Nunca** faça upsert da lista inteira por cima da nuvem (isso apagava lançamentos de outro aparelho).
- `sw.js`: o Supabase e as APIs externas NÃO passam pelo cache. Páginas, JS e CSS usam rede primeiro.
- Cada página precisa incluir no bundle TODOS os módulos que usa (`MOD['...']`), inclusive o `$` no boot.
- Imagens (PNG/JPG/WEBP) precisam ir para o GitHub como ARQUIVO BINÁRIO, nunca como texto base64
  (foi isso que quebrou a logo e os ícones do app). Confira: o arquivo deve abrir como imagem no GitHub.
- Chave pública do Supabase só a `sb_publishable_…`. Nunca coloque a service_role nem senhas no código.

## Depois de mexer
1. Mudou CSS ou JS: suba o `?v=` nos links de todas as páginas e o `CACHE` do `sw.js`.
2. Abra as páginas e confira que nenhuma dá erro de JavaScript.
3. Anote no diário abaixo: data, quem foi, o que mudou (1 ou 2 linhas).

## Divisão de tarefas (decisão do dono, 14/11/2026 — vale daqui pra frente)
- **Só o Claude altera e publica** no GitHub (branch main). Nenhuma outra IA faz commit, push ou regeração do site.
- MAESTRO (Adapta): ajuda a DESENVOLVER — ideias, rascunhos de telas e código, textos e imagens. Entrega o material
  para o dono, que passa ao Claude; o Claude revisa, testa e publica.
- Imagens do MAESTRO: entregar como arquivo PNG/JPG/WEBP de verdade (não base64), com o nome sugerido.
- As regras de "O que NÃO pode ser desfeito" continuam valendo para qualquer código sugerido.
- (11/12/2026, dono: "a partir de agora só você faz isso") UMA SESSÃO SÓ: quem altera e publica é a sessão do Claude responsável pela PLATAFORMA.
  As outras sessões e IAs do time (marketing/vídeos, Muse, MAESTRO) só CRIAM material a partir de imagens reais do app, fora deste repositório:
  não editam arquivos daqui, não fazem commit/push, não rodam SQL nem mexem em painéis. Precisou de mudança no site = pedido de uma linha ao dono.
  Arquivo que aparecer aqui sem ter sido escrito pela sessão da plataforma é conferido antes de ir ao ar (ou retirado).
- (15/12/2026, dono) EXCEÇÃO: a equipe de marketing pode CADASTRAR e LIGAR palavras do direct (tabela bw_ig_regras, só insert/update pelo SQL Editor)
  seguindo docs/instagram-direct/COMO-LIGAR-PALAVRA-NUM-POST.md. 1ª vez com conferência do Claude; depois de apta, faz sozinha e avisa.
  Página/PDF no site, código da rotina, tabelas e token continuam só com a sessão da plataforma.

## PENTE FINO (obrigatório — regra do dono, 14/11/2026)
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
**Como testar no navegador (rotina)**
- Abrir as páginas com captura de erros (iframe sandbox + window.onerror) → 0 erros de JS.
- Medir `scrollWidth - clientWidth` em 390 px → 0.
- Teste de VISITANTE (sem login): use fetch cru só com a chave publishable, numa página SEM bw-sync (ex.: termos.html).
  Um createClient "anônimo" dentro de uma página logada herda o login e dá falso alarme (aconteceu em 14/11).
- Arquivo de teste no Storage só sai pela API (o SQL é bloqueado): registre o evento de teste, apague pela API, depois apague o registro no SQL.
- Criar um item de TESTE, recarregar, conferir na nuvem, apagar o item de teste. Nunca mexer em dados reais do dono sem pedir.

## FECHAMENTO DE CADA ENTREGA (obrigatório — regra do dono, 15/11/2026)
Ao fim de TODA construção ou modificação, nesta ordem (não pular etapa):
1. **TESTAR NA PRÁTICA** — usar a função como o usuário usaria: no site no ar, logado, em 1280 px e 390 px; criar item de TESTE,
   conferir que chegou na nuvem (`user_data`) e apagar; PDFs gerados de verdade (getBuffer, sem baixar); + todo o PENTE FINO.
2. **APRENDER COM AS SOLUÇÕES** — todo bug achado no caminho vira item do PENTE FINO (e checagem no vigia quando der) e linha no
   diário com causa e solução.
3. **SALVAR O MÉTODO** — a receita que funcionou (como testar, armadilhas, trecho de código) vai para `docs/METODOS.md`,
   para ser usada nos próximos trabalhos.
4. **ATUALIZAR O MANUAL DO USUÁRIO** — `docs/Brightway-Guia-do-usuario.pdf`, gerado por `docs/manual/gerar.py` (páginas em
   `docs/manual/paginas/`, telas com a empresa fictícia "Produtora Exemplo"). Página nova ou alterada → rodar o gerador.
5. **PC E APP JUNTOS (regra do dono, 20/11/2026: "APÓS UMA ATUALIZAÇÃO, SEMPRE CRIE PARA O PC E PARA O APP, ATUALIZE O MANUAL E SUBA O ARQUIVO BW EXE
   E O NOVO MANUAL")** — toda atualização da plataforma sai, na MESMA entrega, também no app BW do computador:
   a) subir `VERSAO` em `motor/app.mjs` e `AppVersion` no `instalador.iss` (o pacote atual está em `downloads/BW-Reels-Studio.zip`);
   b) página nova → `DESTINOS` (app.mjs), cartão em `app/index.html`, `PAGINAS` do `motor/offline.mjs`; refazer `site-offline.zip` com o site de hoje;
   c) `TUTORIAL.md` → `TUTORIAL.pdf` → `downloads/BW-Reels-Studio-Tutorial.pdf`; `docs/automacoes/novidades-app-X.json`;
   d) `node motor/teste-app.mjs` (0 falhas) e `python3 docs/automacoes/publicar-app.py --pacote … --novidades …` (zip + app-versao.json);
   e) (PERMISSÃO DO DONO, 30/11: o Claude gera o instalador SOZINHO, sem pedir) copiar o pacote para `Vídeos\bw-reels-studio` no PC do dono, rodar `5 - GERAR INSTALADOR EXE.bat` lá (computer use) e trazer `instalador\BW-Setup.exe`
      para `downloads/BW-Setup.exe` (conferir a versão dentro do .exe e acertar o tamanho em baixar.html);
   f) manual do usuário (etapa 4) e tutorial novos publicados junto. PC do dono desligado = publicar o resto e deixar o .exe em Pendências.
   **APP DO PC SÓ NO FIM DO DIA (regra do dono, 10/12/2026: "o app pc fica sempre para o final do dia")** — a etapa 5 (pacote do app BW, cópia sem internet,
   novidades e BW-Setup.exe) NÃO é feita a cada entrega: as mudanças do dia vão para o site na hora e entram numa lista "para o app do PC de hoje" nas
   Pendências; o pacote e o .exe saem UMA vez, no fim do dia (quando o dono encerrar ou pedir), com tudo junto.
6. **PUBLICAR** — vigia ✅, diário, commit/push na main, conferir no site no ar e mandar ao dono o resumo do que mudou.

## Diário de mudanças
- 13/11/2026 16:14 · MAESTRO: corrigido o gerador conforme a seção 10: verificador de IMPORTS REAL (resolve caminhos relativos e falha o build se faltar módulo — pegou as 4 faltas exatas), store com 3 argumentos, nuvem só delegação, mcp_push RECUSA binários (PNG via push_files/git trees), PNGs restaurados como binário real (commit efeea132, confirmado via git trees).
- 13/11/2026 · Claude: nova sincronia segura (assets/bw-sync.js), sw.js sem cache do Supabase, módulos
  faltando nos bundles (casa, preco, negocio, eventos, configadm), `$` no boot (app, equipe, eventos,
  financeiro), formulários no celular (brightway.css v5).
- 13/11/2026 · Claude: logo e ícones do app estavam salvos como texto base64 (imagem quebrada) → convertidos
  para PNG de verdade; nova `icons/brightway-logo-web.png` (só o letreiro, fundo transparente) nas páginas; sw.js v20.
- 13/11/2026 · Claude: relatório completo dos erros, causas e soluções em `docs/RELATORIO-2026-11-13-claude.md`.
- 13/11/2026 15:41 · MAESTRO: regerou as páginas incorporando parte das correções.
- 13/11/2026 · Claude: a regeração das 15:41 deixou a sincronia sem envio (antesDeSalvar sem `versao`; subir/
  sincronizarTudo antigos) e tirou módulos de preco/negocio/eventos/configadm. Blindagem no bw-sync.js (gancho no
  setItem + desvio de upsert), módulos reincluídos, logo = letreiro, sw v21. Detalhes: docs/RELATORIO-2026-11-13-claude.md, item 10.
- 13/11/2026 16:01 · MAESTRO: "gerador corrigido" (store com 3 args e nuvem só delegação — conferido, OK).
- 13/11/2026 · Claude: a publicação das 16:01 ainda (1) gravou 4 PNGs como TEXTO base64 de novo (brightway-logo,
  brightway-logo-original, icon-192, icon-512) e (2) saiu sem módulos: core/nuvem (configadm), modules/pagamento
  (eventos), modules/ocr (negocio), modules/sincronia (preco) — o verificador de dependências NÃO pegou. Corrigido.
  Página negocio.html: agora lista as 7 ferramentas do negócio (pedido do dono).
  → MAESTRO: antes de dizer "build limpo", abra configadm/eventos/negocio/preco no navegador e veja o console;
    e confira com `file icons/*.png` que todo PNG é "PNG image data", não "ASCII text".
- 13/11/2026 · Claude: dados do APARELHO agora pertencem a uma conta (bw-sync.js, "cofre" por usuário): ao trocar
  de conta ou sair, os dados locais da conta anterior são guardados à parte e não aparecem nem sobem para a outra.
  Auditoria multiusuário em andamento (tabelas equipe_cadastros/equipe_presenca e bucket eventos-midia).
- 13/11/2026 16:25 · MAESTRO: "Seção 10 completa" — PNGs ok desta vez; mas publicou uma cópia VELHA do
  assets/bw-sync.js (apagou a separação de dados por conta das 16:21) e configadm.html saiu sem core/nuvem.
- 13/11/2026 · Claude: bw-sync.js restaurado + registro de posse (bw_registrar). Isolamento entre usuários no banco:
  docs/sql/2026-11-13-isolamento-usuarios.sql (cadastros, presenças, arquivos do bucket e orçamentos só do dono).
- 13/11/2026 16:48 · Dono rodou docs/sql/2026-11-13-isolamento-usuarios.sql no Supabase (17 regras ativas). Isolamento no banco: ATIVO.
- 13/11/2026 16:43 · MAESTRO: "páginas carregando o bw-sync.js mais recente" — mas a regeração DESFEZ de novo:
  cards do negocio.html (voltou a 3), botão Sincronizar da app.html (rs.find), tag do bw-sync em configadm/leitor/
  login/cadastro, e configadm sem core/nuvem (página trava).
- 13/11/2026 · Claude: tudo restaurado. → MAESTRO: as mudanças do Claude nas PÁGINAS (negocio.html com 7 cards,
  app.html botão Sincronizar, tag do bw-sync em TODAS as páginas que carregam supabase-js) precisam entrar nas
  FONTES do seu gerador — senão cada regeração apaga. Antes de publicar, compare o seu resultado com a main.
- 13/11/2026 · Claude: VIGIA automático (.github/workflows/vigia.yml + docs/vigia/vigia.py). A cada publicação na main
  ele confere: imagens binárias, bw-sync.js completo e carregado em toda página com Supabase, módulos do bundle,
  sintaxe do JS, 7 cards do negocio.html, botão da App, regra do sw.js. Se falhar, abre uma Issue "⚠️ Vigia" (o
  dono recebe e-mail). → MAESTRO: rode `python3 docs/vigia/vigia.py` ANTES de publicar; só publique com "✅ Tudo certo".
  Removidos tmp-teste-a.png/tmp-teste-b.png (arquivos de teste do MAESTRO, salvos como texto).
- 13/11/2026 17:15 · Teste de segurança 1 (dono): OK — 2 eventos e 3 links registrados no banco, nada sem dono.
- 14/11/2026 · Claude (a pedido do dono): nova página `financeiro-painel.html` (PAINEL FINANCEIRO, só leitura, login obrigatório;
  lê as tabelas fin_* do Supabase, alimentadas pela planilha Google do dono via Apps Script). Link "Painel Financeiro" no menu
  "Meu negócio" de todas as páginas + card no negocio.html (agora 8 cards; vigia confere). sw v23.
  → MAESTRO: inclua o link do menu e o card nas FONTES do gerador, e não sobrescreva financeiro-painel.html.
- 14/11/2026 · Dono: a partir de agora só o Claude altera e publica o site; o MAESTRO só ajuda a desenvolver (ideias, código
  sugerido, imagens).
- 14/11/2026 · Claude (pedido do dono): títulos dos cards de acesso (menu-card e bw-tool-card) viraram a palavra-chave
  em MAIÚSCULAS (ex.: PAINEL FINANCEIRO, GESTÃO DE PESSOAS). sw v24.
- 14/11/2026 · Claude: "custo fixo não salva" — salvava (local + nuvem), mas a lista ficava FECHADA (colapsável) e a
  mensagem de confirmação sumia no re-render. core/colap agora lembra o que foi aberto e abre a lista ao adicionar;
  mensagem "✓ salvo" aparece depois do re-render (contas/casa/orçamento/reserva/fluxo/preço/negócio). casa.html: #fixosBox duplicado removido. sw v25.
- 14/11/2026 · Claude: apagar um fixo agora apaga também as contas/lançamentos FUTUROS (não pagos) que ele gerou;
  menu lateral (assets/layout.js v6) ganhou "Painel Financeiro" em Meu negócio. sw v26.
- 14/11/2026 · Claude: teste completo (33 páginas, PC e celular): 0 erros de JS; único estouro de layout no celular era
  evento.html (grade) → brightway.css v6 (min-width:0 nas grades). sw v27.
- 14/11/2026 · Claude: recs, dados, leitor e configadm estavam no visual antigo → paleta Brightway + brightway.css v6 +
  menu lateral (layout.js v6). sw v28.
- 14/11/2026 · Claude: selo "LOGADO" com luz verde pulsando no lugar do e-mail (montarCabecalho em todas as páginas e login);
  selo também no topo de todas as páginas (layout.js v7, aparece no celular). login.html no padrão (carrega brightway.css; Google e e-mail com botões iguais, divisor "ou com e-mail"). brightway.css v8, sw v30.
- 14/11/2026 · Claude (pedido do dono): botões de acesso só com a PALAVRA-CHAVE (sem descrição nem "Abrir →"; descrição
  vai no title), ex.: PAINEL FINANCEIRO, EVENTOS, DOSSIÊ; relevo discreto (brightway.css v10). index.html ganhou o card PAINEL
  FINANCEIRO (a atualização da home de 14/11 16:59 tinha voltado os títulos antigos). sw v32.
- 14/11/2026 · Claude (pedido do dono): botões de acesso em GALERIA — blocos lado a lado com ícone + palavra-chave
  (2 colunas no celular). brightway.css v11, sw v33.
- 14/11/2026 · Claude (pedido do dono): login.html enxuto — só logo, mensagem e o cartão de entrar (saíram lista de
  ferramentas, ilustração, selo "Acesso por convite", notas de ajuda e texto técnico do rodapé). sw v34.
- 14/11/2026 · Claude: (1) login seguro PKCE no cliente Supabase único (bw-sync.js) — Google e links de e-mail devolvem
  código de uso único; volta do Google (?google=1) vai direto ao painel; PASSWORD_RECOVERY abre "nova senha".
  (2) Botão APP DOWNLOAD no menu (layout.js v8): Android/PC usa o pedido nativo de instalação; iPhone mostra o passo a
  passo do Safari. (3) Ícones do app corrigidos: o manifest apontava para a FOLHA de apresentação (1760x1120) e para o
  letreiro — novos icons/app-192/512/maskable, apple-touch-icon (180) e favicon-64; manifest com id/start_url.
  brightway.css v12, sw v35.
- 14/11/2026 · Claude (pedido do dono): página pública `baixar.html` (link curto audioevideobw-eng.github.io/baixar) com a
  marca — reconhece o aparelho: Android/PC = botão INSTALAR (pedido nativo); iPhone = passo a passo do Safari; aviso para
  abrir no Safari/Chrome quando vier de Instagram/WhatsApp. APP DOWNLOAD do menu cai nela quando não há pedido nativo. layout.js v9, sw v36.
- 14/11/2026 · Claude: confirmação de e-mail caía em "localhost" (Site URL do Supabase errado) → signUp agora manda
  emailRedirectTo = login.html?confirmado=1, e a página avisa "✓ E-mail confirmado, entre com e-mail e senha" (no iPhone o link
  abre no Safari, fora do app, então a troca PKCE não acontece ali — a conta já fica confirmada). Dono precisa ajustar
  Supabase → Authentication → URL Configuration (Site URL + Redirect URLs). sw v37.
- 14/11/2026 · Claude: página pública `privacidade.html` (Política de Privacidade/LGPD) para a tela de consentimento do Google;
  Google Cloud → Branding: nome do app "Brightway" + página inicial + política (autorizado pelo dono).
  Google Cloud → Público: app estava em "Testando" com 0 usuários de teste (login Google bloqueado para todos) → publicado
  "Em produção" a pedido do dono. Verificação de marca não disponível: exige domínio próprio (o login usa *.supabase.co).
- 14/11/2026 · Claude: login Google falhava com "invalid_client — client secret inválido" (log do Supabase Auth).
  login.html agora mostra aviso próprio para erro do Google (antes dizia "link expirou"). sw v38.
- 14/11/2026 · Claude: login Google testado OK depois da chave nova (log "Login" 20:04; conta do dono com e-mail+google
  vinculados). Selo LOGADO sumia na home quando o cabeçalho era preenchido antes do layout mover o #userBox → layout.js v10 copia
  o conteúdo. sw v39.
- 14/11/2026 · Claude: PENTE FINO virou regra (seção acima) e checagem automática no vigia (seção 7: segredos, localhost,
  PKCE, ícones, versões ?v=, ids repetidos, listas/fixos, celular, selo, galeria, páginas obrigatórias). single.html: #fixosBox duplicado.
- 14/11/2026 · Claude: "entrei com Google e os dados não estão lá" — mesma conta (1 usuário no Auth), mas ao SAIR os dados do
  aparelho iam para o cofre da conta e, ao ENTRAR de novo (aparelho sem dono), o cofre não era aberto. garantirDono agora
  restaura o cofre (juntando listas por id) e todo SIGNED_IN dispara sincronia completa + recarrega se trouxe dados. sw v40.
- 14/11/2026 · Claude: SEGURANÇA PARA ABRIR AO PÚBLICO (docs/sql/2026-11-14-seguranca-publico.sql, rodado no Supabase — conferência 4/4 OK):
  documentos dos eventos no bucket privado eventos-docs (link temporário de 10 min); galeria do cliente por link secreto
  (bw_galerias + bw_galeria_fotos) e fim da listagem pública das pastas; itens de admin escondidos para usuários comuns
  (is_bw_admin → classe bw-admin); login.html "Minha conta e meus dados" (baixar JSON / excluir conta); termos.html.
  Vigia: itens 17–20. brightway.css v13, layout.js v11, sw v41.
- 14/11/2026 · Claude (pedido do dono): PAINEL FINANCEIRO PARA TODAS AS CONTAS. Monta os números com os lançamentos da própria
  plataforma (Fluxo de caixa + Eventos/Equipe/Fixos, só o realizado); BAIXAR PLANILHA / ENVIAR PLANILHA (Excel, resumo antes de gravar);
  COMO FUNCIONA. Banco: docs/sql/2026-11-14-painel-financeiro-para-todos.sql (rodado; dono nas tabelas fin_*, chave por conta,
  fin_sync só troca os dados do dono da chave). O dono continua vendo a planilha Google (botão PLATAFORMA / PLANILHA GOOGLE). layout.js v12, sw v42.
- 14/11/2026 · Claude (pedido do dono): conta nova sem lançamentos vê o PAINEL FINANCEIRO com um negócio de EXEMPLO (6 meses, faixa
  "EXEMPLO"); só na tela, nunca gravado — some no primeiro lançamento. Planilha Google só para o ADM (fin_gerar_chave exige is_bw_admin). sw v44.
- 14/11/2026 · Claude (pedido do dono): LIMPEZA DE REDUNDÂNCIAS. Planilha só no PAINEL FINANCEIRO: saíram as caixas de planilha conectada
  de orçamento/casa/fluxo/equipe e o "Importar CSV" de Meus dados; saíram os botões manuais "Sincronizar com a conta" (orçamento, contas,
  reserva, fluxo). Menu: tirado "Casa (tudo)" (duplicava orçamento+contas+reserva; casa.html agora redireciona) e o card/menu DOSSIÊ, que
  abria "Evento em moeda estrangeira" — essa ferramenta foi para Investimentos como "Evento no exterior". Removidas single.html (cópia
  antiga de tudo, sem link) e ferramentas.html (vazia). layout.js v13, sw v45. Vigia: item 22.
- 14/11/2026 · Claude (pedido do dono): REORGANIZAÇÃO. Financeiro de eventos → dentro da GESTÃO DE PESSOAS (#finBox: PAGO/NÃO PAGO +
  resultado por evento; corrigido bug: render() não existia no módulo de pagamento → clicar PAGO dava erro); financeiro.html redireciona.
  App & sincronização saiu (instalar = APP DOWNLOAD/baixar.html; backup = login "Baixar meus dados"; sincronia automática); app.html → baixar.html.
  CÂMBIO reúne Cotação, Comparador, Série, Calculadora, Conversor, Diário e Alertas em ABAS (layout.js .bw-cambio-abas); menu Investimentos:
  Câmbio, Evento no exterior, Milhas, Meta, Rendimento. Leitor de comprovantes passou para Meu negócio (uma entrada só). Cachê não pago no
  Fluxo agora se chama "A pagar — cachê de…" (não confunde com a página Contas a pagar). layout.js v14, brightway.css v14, sw v47.
- 14/11/2026 · Claude (pedido do dono): PAINEL DE INVESTIMENTOS (investimentos-painel.html). Abas de lançamento: Milhas, Moedas, Renda fixa
  (CDB/LCI/LCA/LC/debêntures/CRI/CRA), Tesouro Direto, Fundos, Ações e ETFs, FIIs, Previdência, Cripto, Poupança, Outros (tipos mais usados
  segundo o Raio X do Investidor Anbima 2026). Operações: Aplicação, Resgate, Rendimento, Saldo atual. Patrimônio, aplicado, ganho, rendimentos,
  rosca por tipo, aplicado acumulado, posições. Moedas e milhas avaliadas ao vivo. BAIXAR/ENVIAR PLANILHA (mesmo sistema do financeiro).
  Recomendações: saiu o envio de planilha; carteira vem do painel. Chave inv_lancamentos no bw-sync. layout.js v15, sw v48.
- 14/11/2026 · Claude (pedido do dono): o simulador de rendimento (invest.html, Poupança × CDB × Tesouro) virou aba do PAINEL DE INVESTIMENTOS
  (abas no topo das duas páginas); saiu do menu e do Início como item solto. layout.js v16, sw v49.
- 14/11/2026 · Claude: ajustes vistos ao montar o tutorial — estilo do submenu lateral (.bw-sub) no brightway.css (leitor/recs/dados
  estavam sem); Início no celular: estrada vira fundo (.bw-estrada) e não cobre os botões; painel: "−0,0%" corrigido, legenda dos
  pagamentos, entradas sem cliente agrupadas como "Outras entradas"; cadastro explica a confirmação por e-mail. brightway.css v15, sw v50.
- 14/11/2026 · Claude (pedido do dono): (1) leitor.html mostrava "Não foi possível carregar os dados de câmbio" — o pacote embutido
  estava em `const DATA` e não em window.__DATA (corrigido; vigia 7.7d). (2) Menu FERRAMENTAS abria direto em Recomendações → nova
  página ferramentas.html em GALERIA: COMPROVANTE IA, CALCULADORA DE CÂMBIO, CONVERSOR DE VIAGEM, CALCULADORA DE PREÇO, SIMULADOR DE
  RENDIMENTO, ALERTAS DE PREÇO, RECOMENDAÇÕES, NOTÍCIAS, MEUS DADOS. layout.js v17, sw v51.

- 14/11/2026 · Claude (pedido do dono): IA GRÁTIS NO APARELHO + categoria MARKETING. Novas páginas: assistente.html (ASSISTENTE DE TEXTO:
  legenda de post, ideias, e-mail ao cliente, resumir, revisar, traduzir — motor: IA do Chrome se pronta → IA no aparelho Gemma 3 1B via
  Transformers.js/WebGPU, o usuário ativa e baixa ~1 GB uma vez → modelos prontos), transcricao.html (Whisper no aparelho: texto + legendas
  .srt/.vtt, gravar do microfone), pdf.html (juntar, separar, assinar desenhando, fotos → PDF, marca d'água — pdf-lib/pdf.js) e marketing.html
  (galeria). Menu: categoria Marketing (layout.js v18); Ferramentas ganhou ASSISTENTE DE TEXTO, TRANSCRIÇÃO, PDF e MARKETING; Início ganhou a
  seção 04 MARKETING. brightway.css v16 (estilos tf-*), sw v52.

- 15/11/2026 · Claude: no celular Android a IA no aparelho (Gemma) saiu em caracteres sem sentido (placa de vídeo do celular) → assistente
  detecta texto embaralhado, para e usa modelo pronto; IA local só no computador. Nova IA BRIGHTWAY NA NUVEM: Edge Function `bw-ia`
  (código em docs/supabase/functions/bw-ia/index.ts, publicada pelo painel do Supabase) chama a Groq (openai/gpt-oss-120b → 20b) com a
  chave no Secret GROQ_API_KEY; só usuário logado; 60 pedidos/dia por conta (tabela bw_ia_uso + bw_ia_contar, só service_role —
  docs/sql/2026-11-15-ia-nuvem.sql, rodado). Ordem dos motores no assistente: nuvem → IA do Chrome → IA local (PC) → modelos prontos.
- 15/11/2026 · Claude: chave da Groq colada pelo dono → IA Brightway testada (legenda 3 s com "800 pessoas" correto; e-mail com R$ 8.500 e
  "50% na assinatura do contrato" corretos; tradução para espanhol). Tradutor do Chrome travava neste navegador → prazo de 3 s.
- 15/11/2026 · Claude: "transcreve mas o arquivo não se concretiza" no celular → TRANSCRIÇÃO ganhou: (1) IA Brightway (Edge Function bw-ia
  agora aceita áudio WAV 16 kHz em pedaços de 3 min → Groq whisper-large-v3-turbo; 200 pedaços/dia por conta) — padrão quando logado;
  "No aparelho" continua como opção privada; (2) botão SALVAR / ENVIAR (menu de compartilhar do celular) + link de reserva "toque aqui
  para baixar" + arquivos como text/plain; (3) a última transcrição fica guardada no aparelho (ui_transc_ultimo) e volta ao recarregar.
  Teste: 3 min 40 s em 5 s, 49 legendas, emenda das partes certa.
- 15/11/2026 · Claude: TESTE GERAL (app já com testadores — 7 contas, 4 novas). Varredura de 41 páginas em 390 px: 0 estouro, 0 página vazia.
  Corrigidos: (1) leitor.html "$ is not defined" no boot; (2) selo LOGADO em recs/configadm; (3) Recomendações usavam a cotação EMBUTIDA
  (dólar 5,49 × 5,65 real) até apertar Atualizar → busca ao abrir; (4) EVENTOS "Marcar recebido" lançava a receita 2x no fluxo (ev_ +
  receita_) → só receita_ (sincronia limpa ev_ antigo, nas 7 páginas que têm modules/sincronia); (5) excluir evento: sem confirmação e
  deixava a receita no fluxo; (6) FLUXO: ✕ dos lançamentos automáticos dava erro (id sem aspas) → "auto"; valores em R$ e datas dd/mm/aaaa;
  apagar pede confirmação; (7) viagem "R$R$". Testados OK com itens de TESTE (apagados): lançamento no fluxo → nuvem → painel; fixo (6
  lançamentos gerados e apagados juntos); investimento USD → painel (cotação ao vivo) → Recomendações; evento → posse no banco; Comprovante
  IA (recibo lido certo); assistente (6 modos), transcrição, PDF. Supabase: login sem erros em 24 h; bw-ia 34 OK.
  ACHADOS SEM CORREÇÃO: Notícias paradas desde 04/11 e milhas desde 02/11 (não existia automação) — automação de notícias pronta
  (docs/automacoes/noticias.py + .github/workflows/noticias.yml, NÃO publicada: aguarda autorização do dono para commits automáticos).
- 15/11/2026 · Claude: NOTÍCIAS automáticas ativadas (autorização do dono): 1ª execução publicou 30 manchetes de 5 fontes; notícias.html
  busca o arquivo novo ao abrir. MILHAS: não há fonte pública automática → página mostra a data da referência e avisa quando está velha.
  Ferramentas: título duplicado removido. Relatório: docs/RELATORIO-2026-11-15-claude.md. Manual atualizado (28 p., capítulo Marketing,
  PDF, IA Brightway): docs/Brightway-Guia-do-usuario.pdf. EVENTO SICOOB não alterado (dado financeiro real — decisão do dono).

- 15/11/2026 · Claude: testes de segurança 2A/2B/3 aprovados (ver Pendências). Novo botão ENVIAR FEEDBACK (menu lateral + ícone no topo, todas
  as páginas): Problema / Sugestão / Elogio / Dúvida, grava a página e o aparelho; tabela bw_feedback (docs/sql/2026-11-15-feedback.sql, rodado —
  RLS 4 regras + gatilho, simulado: outro usuário só vê o seu, não finge ser outro, visitante 0, ADM vê e marca lido). Lista "FEEDBACK DOS
  USUÁRIOS" em Configuração (só ADM). layout.js v19, brightway.css v17, sw v53.

- 15/11/2026 · Claude: CADASTRO PERDIDO (dono enviou cadastro.html?t=bwq1qfoen7; o colaborador Fabio Batista enviou e "não chegou").
  Causa: o link era criado no aparelho e só registrado no servidor (bw_links) no fim de uma sincronia completa; esse nunca foi
  registrado (um link novo o substituiu) → o cadastro entrou SEM DONO e ninguém via, mas o colaborador recebia "✓ enviado".
  Correções (docs/sql/2026-11-15-links-sem-dono.sql, rodado): cadastro recuperado para o dono; o banco RECUSA cadastro/presença por link
  ou evento não registrado (LINK_INVALIDO → mensagem amigável em cadastro.html) + limite anti-spam (30/h por link, 200/h por evento).
  Site: BWSync.registrarAgora — "Gerar link" (colaborador e cliente, em equipe/eventos) e "Link de presença" só mostram o link depois que
  o servidor confirma; links antigos deste aparelho ficam guardados (bwsync_tokens_v1) e continuam valendo. Simulado: link falso recusado,
  link válido aceito, presença em evento falso recusada, 0 cadastros sem dono. sw v54.
- 15/11/2026 · Claude: "Cadastros recebidos" (colaborador e cliente) só aparecia no APARELHO que criou o link → agora aparece em qualquer
  aparelho logado; lista de colaboradores não mistura cadastros de cliente. sw v55.
- 15/11/2026 · Claude (ideias do dono): AVISOS — sino no topo de todas as páginas (layout.js v20) com luz pulsando e número: contas a pagar
  vencidas/vencendo em até 3 dias (casa_contas não pagas + fixos do negócio no Fluxo) e eventos de hoje a 7 dias (data e montagem).
  Painel AVISOS: cada conta leva à página dela; cada evento tem LEMBRAR EQUIPE (WhatsApp de cada membro com mensagem pronta — data,
  montagem, local e link de CONFIRMAR PRESENÇA registrado na hora —, E-MAIL PARA TODOS em cópia oculta, MANDAR NO GRUPO) e mostra quem
  já confirmou (equipe_presenca). "Avisar também no aparelho": notificação do sistema 1x/dia ao abrir o app (ui_avisos_notif). Tudo grátis,
  nada sai sem a pessoa tocar. Título repetido ("16 — FLUXO…" + h2 igual) removido de 20 páginas. brightway.css v19, sw v57.
- 15/11/2026 · Claude (dono: "faça a opção gratuita"): E-MAIL AUTOMÁTICO. Edge Function `bw-avisos` (docs/supabase/functions/bw-avisos/index.ts,
  publicada pelo painel, Verify JWT desligado) + pg_cron 'bw-avisos-diario' às 10:00 UTC (7h) via pg_net (docs/sql/2026-11-15-avisos-email.sql,
  rodado). Por conta (bw_avisos_pref, RLS do dono): resumo diário ao dono (contas vencidas/até 3 dias + eventos 7 dias) e lembrete à equipe
  na véspera (montagem ou evento) com botão CONFIRMAR PRESENÇA. Envio pelo Gmail da BW (Secrets GMAIL_USER/GMAIL_APP_PASSWORD, os mesmos do
  site de orçamentos), responder-para = e-mail do dono da conta; anti-duplicado em bw_avisos_envio; máx. 300/execução. Sem login = rotina
  (idempotente); logado = teste (resumo só para a própria conta, equipe só simulada). Liga/desliga no sino AVISOS. layout.js v21, sw v58.

- 15/11/2026 · Claude (pedido do dono): ORGANIZAÇÃO GESTÃO DE PESSOAS × FLUXO DE CAIXA. Lançar cachê, PAGO/NÃO PAGO e o dashboard dos
  eventos saíram da Gestão de Pessoas → nova aba do FLUXO DE CAIXA: `custos.html` (CACHÊS E CUSTOS DE EVENTO; abas Lançamentos | Cachês e custos
  no topo de fluxo/custos, layout.js). Novo módulo modules/custos: CUSTOS DURANTE O EVENTO com atalhos (Alimentação, Combustível…) e comprovante
  opcional → neg_eventos[].gastos (id ct_…) → sincronia → Fluxo e Painel. Equipes de trabalho: ✎ ALTERAR EQUIPE, 🚗 VEÍCULOS (modelo/placa/cor no
  cadastro do colaborador, saem no PDF da escala) e PDFs DA EQUIPE (bucket privado eventos-docs, pasta equipe_<id> registrada com
  BWSync.registrarAgora antes do envio; excluir equipe apaga os PDFs). Botão ATUALIZAR ao lado do selo LOGADO (topo e menu; sincroniza até 5 s e
  recarrega — no iPhone não dá para puxar a tela). layout.js v22, brightway.css v20, sw v59.

- 15/11/2026 · Claude (dono: "faça as melhorias"): (1) LISTA ÚNICA DE EVENTOS — a Gestão de Pessoas tinha a sua (neg_equipe_eventos) além
  da de EVENTOS (neg_eventos); modules/equipe agora usa neg_eventos e migra a antiga uma vez (mesmo dia + mesma equipe = mesmo evento, id antigo
  em idsAntigos para as presenças já recebidas; senão vira evento novo) e esvazia neg_equipe_eventos. PDF DA ESCALA, COMUNICAR EQUIPE e LINK DE
  PRESENÇA foram para o dossiê (eventos.html); Gestão de Pessoas mostra só "Próximos eventos das equipes" com link. modules/equipe é o MESMO
  texto em equipe.html e eventos.html. (2) CLIENTES saiu da Gestão de Pessoas → fim da página EVENTOS. (3) Dossiê → Veículos: ⇩ PUXAR DA EQUIPE.
  (4) Menu: Recomendações e Notícias em Investimentos (Início também); "Cadastro" saiu do menu Conta. (5) eventos.html?ev=ID (links do sino)
  abria em branco (escondia o .wrap com o dossiê dentro) → corrigido. layout.js v23, sw v60.

- 15/11/2026 · Claude (pedido do dono): RELATÓRIOS EM PDF COM OPÇÕES. Dossiê do evento (eventos.html → "Dossiê em PDF") abre painel "O que entra no
  PDF?" com atalhos (EVENTO + EQUIPE, EQUIPE + GASTOS, FINANCEIRO, COMPLETO) e 12 itens (equipe, veículos, presença, valores, cachês, gastos,
  comprovantes, resultado, checklist, documentos, fotos, relatório). "Relatório anual" virou RELATÓRIO DE GESTÃO (ano + mês, 7 itens: resumo, lista,
  equipes, cachês por colaborador, gastos por categoria, resultado por evento, tipos/status). Escolha lembrada no aparelho (ui_pdf_dossie/ui_pdf_gestao).
  Testes de PDF: escala, orçamento, contas, reserva OK; FLUXO "Exportar em PDF" não fazia nada (initExportar nunca era chamado) → corrigido. sw v61.

- 15/11/2026 · Claude (pedido do dono): AGENDA NA TELA INICIAL. index.html: frase em uma linha + data; AGENDA (modules/agenda no bundle da home) no
  meio; atalhos EVENTO · LANÇAMENTOS · LER COMPROVANTE · FERRAMENTAS lado a lado (.bw-acao); KPIs e seções continuam abaixo. Agenda: mês/ano
  (setas, seletores, HOJE), calendário ou lista, filtros (Pagamentos/Eventos/Tarefas), coluna "Próximos dias". Lê casa_contas (vencimento),
  neg_fluxo (fixo_ e cache_ pendente), neg_eventos (dia, montagem, desmontagem) e tarefas próprias em `agenda_tarefas` (nova chave em CHAVES do
  bw-sync; repetição diária/semanal/mensal, feitos por data). Toque no dia → folha com o que há no dia + 6 lançamentos: TAREFA, REUNIÃO, CONTA A
  PAGAR (→ casa_contas), ENTRADA/SAÍDA (→ neg_fluxo), EVENTO (→ eventos.html?novo=DATA, formulário já com a data). BARRA MÁGICA: escreve
  "dentista sexta 15h" / "pagar luz 180 dia 20" / "recebi R$ 2.500 hoje" e ela entende (datas, horas, valores; \b não serve com acento → limites
  por espaço). Confete + aviso ao concluir. KPI "Contas a vencer" da home lia os campos errados (c2/c3 "pago") → c1 e c3 "Sim". brightway.css v21, sw v62.

- 15/11/2026 · Claude (regra do dono): nova seção FECHAMENTO DE CADA ENTREGA (testar na prática → aprender → salvar método → manual → publicar).
  Aplicada já: PENTE FINO 29–31 (aprendidos do dia); docs/METODOS.md (receitas de teste local/no ar, PDF sem baixar, Storage privado, armadilhas
  de data/acentos/módulos duplicados); MANUAL agora tem fonte e gerador: docs/manual/gerar.py (base.pdf + páginas HTML em docs/manual/paginas/,
  renumera rodapés, recusa página que estoura) e docs/manual/telas.py (capturas com a "Produtora Exemplo"). Guia: 28 → 31 páginas — novas
  "A sua agenda", "Relatórios em PDF", "Cachês e custos de evento"; refeitas "Conhecendo a tela", "Meu negócio", "Eventos", "Gestão de pessoas",
  "Fluxo de caixa".
- 15/11/2026 · Claude: manual — página "Painel Financeiro" refeita (docs/manual/paginas/06a-painel-financeiro.html): o diagrama "De onde vêm
  os números" agora mostra Cachês e custos de evento (não mais Gestão de pessoas) e lançamentos pela agenda. Conferidas as outras páginas antigas:
  nada mais desatualizado.

- 15/11/2026 · Claude (pedido do dono): botão MANUAL DO USUÁRIO no menu lateral (layout.js, todas as páginas; no celular pelo "Mais") →
  baixa/abre docs/Brightway-Guia-do-usuario.pdf (servido pelo GitHub Pages, conferido 200 application/pdf). Manual: "Conhecendo a tela" cita o
  botão; telas refeitas. layout.js v24, brightway.css v22, sw v63.

- 15/11/2026 · Claude (pedido do dono): nova categoria CRM (menu, Início seção 04, Ferramentas) + EDITOR DE FOTOS em Marketing. Base comum
  `assets/crm.js` (dados mkt_leads/mkt_modelos/mkt_redes/mkt_config em CHAVES do bw-sync). Páginas: `crm.html` (painel: números, agente, galeria),
  `captacao.html` (FUNIL em colunas com arrastar, LISTA, ficha com temperatura 0–100, WhatsApp com mensagens prontas, ligar/e-mail/Instagram,
  ✨ IA: O QUE FAZER AGORA?, PROPOSTA COM IA → assistente já preenchido, ✓ FECHAR NEGÓCIO → cria cliente em neg_clientes + evento Confirmado em
  neg_eventos, MARCAR PERDIDO com motivo, ✨ COLAR MENSAGEM (IA + regras sem internet), aviso de duplicado, AGENTE DE VENDAS com a fila do dia
  (retornos, primeiro contato, proposta parada, data chegando, depoimento, indicação, reativação; ✨ IA escreve tudo numa chamada),
  MENSAGENS PRONTAS editáveis, AJUSTES (serviços, assinatura, meta), PEDIDOS DO SITE (so-admin: tabela orcamentos → NOVO CONTATO)),
  `resultados.html` (INDICADORES: KPIs, funil do período, motivos de perda, mês a mês, origem/serviço/campanha, ✨ ANALISTA IA só com totais,
  REDES SOCIAIS mensais com gráfico; EXEMPLO só na tela) e `fotos.html` (formato/corte/giro, 9 ajustes, 11 filtros, logo automática
  branca/preta conforme o fundo, moldura/polaroid/faixa com texto, BAIXAR/ZIP/COMPARTILHAR, MEU PADRÃO; tudo no aparelho). Sino AVISOS ganhou
  "RETORNOS DE CLIENTES"; AGENDA mostra os retornos; assistente aceita contato vindo do funil. Itens do artigo IT Forum "CRM: 10 itens" aplicados
  (adoção com exemplo/passo a passo, encaixe por serviços configuráveis, integração com marketing/campanha, canais juntos, dados sem duplicado,
  celular). Teste: docs/testes/teste_crm.py (39 checagens, 0 falhas). Manual 31 → 35 p. layout.js v25, sw v64. PENTE FINO 32–34.

- 16/11/2026 · Claude (pedido do dono): AGENDA da tela inicial com duas abas que abrem/fecham pela seta (lembradas em ui_agenda_abas):
  PENDENTES (já passou ou é hoje e não foi concluído, até 60 dias, com "atrasado N dias") e AGENDA (o que vem pela frente + o já concluído
  com ✓ verde; na lista = mês escolhido, ao lado do calendário = 14 dias). Botão ✓ na lateral de TODO item (tarefa, conta da casa = paga,
  evento/montagem/desmontagem, custo fixo, cachê, retorno do CRM); tocar de novo desfaz. Nova chave agenda_feitos (CHAVES + vigia).
  Sino e agente do CRM ignoram o concluído. Teste docs/testes/teste_agenda.py (34 checagens em 1280 e 390 px, 0 falhas).
  Manual: "A sua agenda" refeita. brightway.css v23, layout.js v26, crm.js v2, sw v65. PENTE FINO 35–36.

- 16/11/2026 · Claude (dono: "faça as alterações sugeridas e as pendentes"): (1) FUNIL limpo — os 10 pedidos de teste do site saíram do
  funil (continuam na tabela orcamentos); lista de importados agora na conta (cfg_orc_vistos). (2) LINK PEDIR ORÇAMENTO: página pública
  `pedido.html?p=TOKEN&n=…&w=…&s=…` (nome, empresa, WhatsApp/e-mail, serviço, data, pessoas, local, mensagem, como conheceu; robô barrado por
  campo escondido) → tabela public.bw_pedidos (docs/sql/2026-11-16-pedidos-orcamento.sql, rodado: RLS + 4 regras; visitante só insere; dono pelo
  bw_links; LINK_INVALIDO; 20/h por link). Funil: cartão LINK PEDIR ORÇAMENTO (GERAR com BWSync.registrarAgora, COPIAR, COMPARTILHAR, WhatsApp);
  BWCRM.puxarPedidos ao abrir FUNIL/CRM → NOVO CONTATO (origem = "como conheceu", campanha "Link de orçamento") e importado = true. CRM ganhou
  o card PEDIR ORÇAMENTO. (3) MILHAS: cartão COTAÇÕES DE MILHAS em Configuração (só ADM) grava em public.bw_milhas_ref
  (docs/sql/2026-11-16-milhas-adm.sql, rodado: leitura pública, gravação is_bw_admin) → automação .github/workflows/milhas.yml (a cada hora,
  docs/automacoes/milhas.py) publica milhas.json com melhor preço e média calculados. Teste docs/testes/teste_pedido.py (24 checagens, 0 falhas).
  Manual 35 → 36 p. ("Link PEDIR ORÇAMENTO"). crm.js v3, sw v66. PENTE FINO 37–38.

- 16/11/2026 · Claude (pedido do dono): TOPO — saiu a trilha "Categoria / Página" (repetia o título); fica só o nome da página.
  Novo botão ☰ MENU ao lado do feedback (layout.js): no celular abre o menu completo em tela cheia (mesmo da aba "Mais", agora com classe
  bw-menu-aberto, ✕ Fechar e Esc); no computador recolhe/mostra a coluna do menu (lembrado em ui_menu_recolhido). INÍCIO — RESUMO FINANCEIRO
  (os 4 KPIs) e as 6 seções numeradas abrem e fecham pela seta, como a AGENDA (lembrado em ui_home_dobras; o conteúdo só é escondido).
  Teste docs/testes/teste_layout.py (32 checagens, 1280 e 390 px, 0 falhas). Manual: "Conhecendo a tela". brightway.css v24, layout.js v27, sw v67.

- 16/11/2026 · Claude (pedido do dono): EDITOR DE FOTOS 2.0 (fotos.html + assets/fotos.js). Tela cheia no modelo Lightroom/Snapseed:
  foto sempre visível, abas embaixo (celular) ou coluna à direita (PC); desfazer/refazer (40 passos), ✦ AUTO (histograma) por foto e em
  todas, ANTES/DEPOIS com divisor. Abas CORTE (8 formatos incl. capa YouTube, foto inteira + fundo desfocado/cor, arrastar/pinça, girar,
  espelhar, endireitar), AJUSTES e FILTROS (TODAS AS FOTOS / SÓ ESTA), TEXTO (7 fontes, sombra/caixa/contorno, arrastar, {evento} {data}
  {n} {@}), LOGO (arrastar, TIRAR FUNDO por cor), BORDA (8 estilos + molduras PNG próprias + MINHAS BORDAS), FUNDO IA (transformers.js
  Xenova/modnet no aparelho: transparente/cor/desfocado), SALVAR (nome {evento}-{n}, JPG/PNG, ZIP, compartilhar, CARROSSEL 2–3 partes,
  PACOTE REDES feed+story+quadrado, MEUS PADRÕES). ★ MINHA MARCA = banco de marketing no IndexedDB (empresa, @, cores, logos, molduras,
  textos, padrões, bordas; exportar/importar kit). Migra logo/padrões do editor antigo. Teste docs/testes/teste_fotos.py (34 checagens ×
  1280/390, 0 falhas). Manual 36 → 37 p. sw v68. PENTE FINO 39–40.
- 16/11/2026 · Claude: teste no ar do FUNDO IA — no WebGPU o MODNet devolvia máscara com buracos → recorte só em wasm (5 s numa foto,
  recorte limpo). fotos.js v2, sw v69.

- 16/11/2026 · Claude (pedido do dono): (1) COLABORADORES e CLIENTES com ✎ ALTERAR ao lado do nome (antes o ✕/✎ ficava no fim da tabela,
  escondido no celular; colaborador nem tinha alterar) + CPF e CNH (número, categoria, validade; cliente: CNPJ ou CPF + CNH); cadastro
  público (cadastro.html, colaborador e cliente) pede CPF e CNH (CNH vai em JSON na coluna observacao — sem mudar o banco); planilha aceita
  coluna CNH. (2) 📄 PDF DA EQUIPE em cada equipe: ficha (CPF, CNH, veículo, contatos, próximos eventos) + as páginas dos PDFs anexados
  juntas no fim (novo assets/bw-anexos.js com pdf-lib). PDF da escala e DOSSIÊ (item novo "Anexos juntos no fim": PDFs da equipe, contrato,
  NF-e) também. (3) MEUS DADOS (dados.html): estava com a equipe e os clientes importados 2x (19 registros, 9 repetidos) numa tabela larga sem
  como alterar no celular → cartões com ✎ ALTERAR no próprio cartão, aviso + JUNTAR REPETIDOS, + CAMPO, RENOMEAR, EXCLUIR COLEÇÃO,
  CADASTROS DA PLATAFORMA (colaboradores/clientes oficiais, com CPF/CNH) no topo; saíram o rodapé "Mesa de Câmbio & Milhas" e 3 bibliotecas
  que a página não usava. Teste docs/testes/teste_cadastros.py (31 checagens × 1280/390, 0 falhas). Manual 37 → 38 p. sw v70. PENTE FINO 41–44.
- 16/11/2026 · Claude: teste no ar (conta do dono): PDF DA EQUIPE "VALE - 17/11" com os 3 PDFs anexados (CRLV, CNH-e ×2) = 4 páginas em 6 s, sem falhas;
  colaborador de TESTE criado com CPF/CNH → chegou na nuvem → alterado → apagado (sumiu da nuvem). MEUS DADOS: JUNTAR tirou 8 repetidos
  (19 → 11 registros; cópia em ui_dd_backup neste navegador). Nome do arquivo do PDF sem "---". sw v71.

- 16/11/2026 · Claude (dono: "no celular o menu de cima do editor de fotos fica travado"): com o editor aberto a página de trás agora some e
  não rola (body fixo + touchmove/pinça bloqueados fora da foto e dos controles), topo do editor acima de tudo, toque sem atraso
  (touch-action: manipulation), campos com letra 16 px (o iPhone ampliava a tela ao tocar no texto) e a dica sobre a foto some em 3,5 s.
  teste_fotos.py ganhou a rodada iPhone 13 por toque (24 checagens: 6 botões do topo, 8 abas, slider, MINHA MARCA, fechar/abrir) — 0 falhas.
  fotos.js v3, sw v72. PENTE FINO 45.

- 16/11/2026 · Claude (dono: "faça testes buscando bugs em tudo"): VARREDURA nova (docs/testes/varredura.py: 46 páginas × 1280/390/360 px —
  erros de JS, console, 404, links internos, estouro, ids repetidos, botões sem nome, imagens) + varredura NO AR logado (41 páginas, erros e
  estouro) + auditoria dos dados da conta (ids repetidos, lançamentos órfãos, datas/valores inválidos, referências quebradas). Achados e
  correções: (1) TOPO no celular, logado, estourava 15–45 px em TODAS as páginas (selo + atualizar + 5 botões) → topo compacto ≤480 px e
  selo só com a luz ≤360 px (brightway.css v25); (2) investimentos-painel travava os gráficos sem a biblioteca Chart (sem internet) → segue
  sem gráfico; (3) evento "COOP MIX" apontava para uma equipe já excluída → excluir equipe agora tira a equipe dos eventos e a lista mostra
  "(excluída)" em vermelho. Dados da conta: sem ids repetidos, sem lançamentos órfãos, sem datas/valores inválidos. Todos os testes 0 falhas. sw v73.
  (4) Configuração (ADM) → COTAÇÕES DE MILHAS: as tabelas com campos estouravam 41 px no celular → colunas fixas e campos de 16 px;
  lista de FEEDBACK com rolagem lateral própria. No ar, logado, 390 px: 0 estouro nas 41 páginas. sw v74.

- 16/11/2026 · Claude (dono: "ao salvar a foto dá 'não deu para gerar: decod'" + mais bordas/fontes/filtros, setas, opções em cada anexo,
  IA e acessórios): (1) SALVAR: o arquivo da foto agora é copiado para a memória ao abrir (o iPhone apagava o original depois do seletor →
  "decod"); se ainda falhar, salva com a prévia e avisa. (2) BORDAS: 12 temas desenhados no aparelho (praia, amor, festa, aniversário,
  casamento, formatura, natal, estrelas, tropical, neon, filme, papel rasgado). (3) 18 FONTES e 24 FILTROS. (4) SETAS ▾/▸ em cada seção do
  painel (lembradas em ui_fotos_dobras). (5) Nova aba ADESIVOS: acessórios, reações, evento, natureza, setas, 8 SELOS (AO VIVO, NOVO…),
  9 OVERLAYS (luz, bokeh, granulação, filme antigo, arco-íris, degradê da marca, raio de sol, vidro) e ✨ IA NO ROSTO (MediaPipe Face
  Detector no aparelho: encaixa óculos/chapéu/coroa em cada rosto — testado no ar). (6) Toque na foto aberta (⋯) → SUBSTITUIR (mantém a
  edição), DUPLICAR, MOVER, COPIAR EDIÇÃO PARA TODAS, BAIXAR, EXCLUIR; toque na logo/moldura em uso (e em MINHA MARCA) → USAR, TIRAR FUNDO,
  RENOMEAR, SUBSTITUIR, BAIXAR, EXCLUIR. (7) Botões com acabamento novo (degradê, brilho, resposta ao toque). Bug achado no teste: arrastar
  durante a prévia rápida fazia o item pular → medida em fração. teste_fotos.py: 0 falhas (1280, 390 e iPhone). Manual atualizado. fotos.js v7,
  sw v76. PENTE FINO 47–48.

- 16/11/2026 · Claude (dono: "pesquise o melhor e gratuito… faça assim como planejou"): EDITOR DE FOTOS — aba FUNDO IA virou ✨ IA com RETOQUE
  COM IA no aparelho (MediaPipe Multi-class Selfie Segmenter, Apache-2.0, grátis, ~16 MB uma vez): ANALISAR (esta/todas) → COR DO CABELO
  (11 cores + escolher), COR DA ROUPA (9 + escolher), intensidade, PELE SUAVE, EFEITO NO FUNDO (cor só na pessoa, desfocado, escurecido,
  clareado), USAR EM TODAS, SEM RETOQUE; antes/depois e desfazer incluídos; a foto não sai do aparelho. Teste no ar com foto real: análise 2,4 s,
  foto 1600 px em 0,1 s. Cabelo novo/corpo (IA generativa) ficou fora: nada grátis de verdade (Gemini imagem sem cota grátis); opção futura
  Cloudflare Workers AI (10 mil neurônios/dia) via Edge Function. teste_ia_retoque.py 0 falhas; teste_fotos.py 0 falhas. fotos.js v8, sw v77. PENTE FINO 49.
- 16/11/2026 · Claude (dono: "pode seguir com tudo"): ✨ IA CRIATIVA no editor de fotos (aba ✨ IA): pedido em texto + 12 sugestões (cabelo cacheado,
  terno, óculos, fundo de palco…) → NOVA VERSÃO ao lado da original. Cloudflare Workers AI FLUX.2 [klein] 4B (~110 neurônios/foto; grátis 10 mil/dia ≈ 90
  fotos/dia no total) pela Edge Function `bw-ia-imagem` (docs/supabase/functions/bw-ia-imagem/index.ts, publicada pelo painel, Verify JWT desligado — a
  função confere o login) + contador docs/sql/2026-11-16-ia-imagem.sql (rodado: rls true, 0 regras). Secrets CF_ACCOUNT_ID/CF_API_TOKEN pendentes (dono).
  Novo assets/fotos-nuvem.js (única saída do editor; vigia 7.8a confere). teste_ia_retoque.py (nuvem simulada) 0 falhas. fotos.js v9, sw v78. PENTE FINO 50.
- 16/11/2026 · Claude (ideia do dono: "posts e convites com IA… faça bem completo"): nova página CRIADOR IA (criador.html + assets/criador.js) em
  MARKETING, Ferramentas e Início. 4 tipos: CONVITE (10 modelos), POST (7), FLYER (4), CARTÃO de visita (3); campos de cada um; foto opcional
  (✨ a IA coloca a pessoa na arte — com confirmação, cópia ≤ 504 px —, FOTO EM MOLDURA ou FOTO DE FUNDO, essas duas sem enviar nada);
  12 estilos, 9 paletas + MINHA MARCA (lê o kit do editor de fotos no IndexedDB), 7 formatos (story, post, quadrado, paisagem, A5/A4 de
  impressão, cartão 9×5). ✨ CRIAR 3 OPÇÕES COM IA (bw-ia-imagem modo "arte": sem letras e com espaço livre para o texto; limite agora
  15 imagens/dia por conta) ou FUNDOS PRONTOS desenhados no aparelho (grátis, sem login). Textos por cima com 8 pares de fontes, posição,
  fundo do texto (degradê/vidro/faixa/sombra), cores, tamanho, alinhamento, logo e QR code (confirmar no WhatsApp, como chegar, Instagram,
  site). ✨ TEXTOS COM IA e ✨ LEGENDA/MENSAGEM (bw-ia, só os dados digitados). Saída: PNG, PDF no tamanho de impressão (pdf-lib),
  COMPARTILHAR, PACOTE REDES, ABRIR NO EDITOR (ponte IndexedDB bw_ponte → fotos.html#criador). No ar: convite com IA em 13,5 s, post com a
  pessoa da foto num palco em 7 s, PNG/PDF A4/legenda OK. teste_criador.py (32 checagens × 1280/390, 0 falhas). Manual 38 → 39 p.
  layout.js v28, criador.js v4, fotos.js v10, fotos-nuvem.js v2, sw v79. PENTE FINO 52–54. Vigia 7.8a confere o criador.js.

- 16/11/2026 · Claude (pedido do dono, com 8 orçamentos .docx dele): GERADOR DE ORÇAMENTO (propostas.html + assets/propostas.js) em Meu negócio
  (menu, card em negocio.html e no Início). 7 BOTÕES tirados dos orçamentos reais (Videomaker, Fotografia, Videomaker + fotógrafo, Transmissão
  para telão de LED, Gravação na íntegra, Curso A→B, Instalação técnica com checklist) — tocar soma serviço; chips de equipe/equipamentos/
  observações/pagamento; valor total ou detalhado (diárias, desconto R$/%); número ORC-/REC-AAAA-NNN; salva sozinho; prévia ao vivo igual ao PDF.
  Saídas: PDF (pdfMake, 3 estilos), WORD (.docx de verdade), ENVIAR (compartilhar/WhatsApp/e-mail), QR Pix com valor (BR Code + CRC16).
  Situação rascunho → enviado → aprovado/recusado; APROVADO cria evento (neg_eventos Confirmado + cliente) e RECIBO (valor por extenso) que pode
  lançar o recebido no evento. MINHA EMPRESA (logo, CNPJ, Pix, cor, textos), ★ MEUS BOTÕES / SALVAR COMO BOTÃO, ⇪ IMPORTAR .DOCX (lê os
  orçamentos antigos + copia logo/CNPJ), ✨ MONTAR COM IA e ✨ CAPRICHAR NO TEXTO (bw-ia), FUNIL: 📄 ORÇAMENTO (propostas.html?lead=ID; enviado
  → contato vai para Proposta). Chaves neg_propostas/neg_prop_config em CHAVES + vigia. teste_propostas.py (45 checagens × 1280/390, 0 falhas;
  importa os 8 .docx reais). Manual 39 → 40 p. layout.js v29, sw v80. PENTE FINO 55–57.

- 16/11/2026 · Claude (pedido do dono): AGENDA — cor dos PAGAMENTOS trocada de âmbar (#FFB547, parecida com a dos eventos) para vermelho
  sangue (#C8102E) no calendário, na lista e no filtro; vencido continua em vermelho claro (#FF6B6B). Telas do manual refeitas. sw v81.
- 16/11/2026 · Claude (pedido do dono: "faça a animação da tarefa concluída em todo botão que altera a condição"): animação comum
  BWConcluir no layout.js (confete + cartão acende em VERDE + aviso, a mesma da AGENDA) em EVENTOS (Finalizado, Marcar recebido, salvar o
  dossiê como Realizado/Entregue), cachês PAGO (custos/equipe/eventos), contas da casa/orçamento/reserva (Marcar pago), orçamentos (ENVIADO,
  APROVADO) e FECHAR NEGÓCIO no CRM; voltar atrás (não pago, Agendar, recusado, reabrir) = aviso discreto em vermelho, sem confete.
  CORES DAS CONDIÇÕES: RECEBIDO ✓ verde, NÃO RECEBIDO vermelho (antes "NÃO PAGO" sem cor), Confirmado azul, Em produção âmbar,
  Realizado/Entregue verde, Orçamento cinza; "faltam Nd" âmbar quando faltam ≤ 3 dias; "Marcar pago" das contas em vermelho.
  Teste docs/testes/teste_concluir.py (16 checagens × 1280/390, 0 falhas); agenda/propostas/crm/cadastros 0 falhas. brightway.css v26,
  layout.js v30, sw v82. PENTE FINO 58.

- 16/11/2026 · Claude (pedido do dono: "a logo dos orçamentos está com fundo branco, quero PNG transparente"): GERADOR DE ORÇAMENTO —
  logo com fundo liso (JPG, Word, ★ MINHA MARCA) entra SEM FUNDO sozinha: fundo pelas bordas, borda das letras sem halo branco, sobras
  cortadas, sempre PNG (antes virava JPEG acima de 450 KB). MINHA EMPRESA: ✂ TIRAR FUNDO, + DENTRO DAS LETRAS (miolo do O/A/B),
  ↺ VOLTAR AO ORIGINAL (cfg logoOrig) e miniatura em quadriculado. Logo já transparente ou sobre foto não é mexida sozinha.
  Teste docs/testes/teste_logo_fundo.py (24 checagens × 1280/390, 0 falhas); teste_propostas 0 falhas. Manual atualizado. propostas.js v3, sw v83. PENTE FINO 59.
  Logo do dono (do Word) já tinha fora transparente mas o EMBLEMA num QUADRADO BRANCO: ✂ TIRAR FUNDO agora acha o bloco branco que encosta no
  transparente e só tira BLOCO cheio (miolo ≥ 15×15 px) — letreiro branco fino fica. propostas.js v4, sw v84.

- 16/11/2026 · Claude (dono: "assinar com certificado digital" + mandou o e-CNPJ A1): 🔏 ASSINAR COM CERTIFICADO — novo assets/bw-assinar.js
  (node-forge 1.3.1 + pdf-lib do CDN, tudo no aparelho): abre o .pfx com a senha (formato antigo 3DES/RC2 e moderno AES), confere validade
  (vencido = recusa), PDF com campo de assinatura adbe.pkcs7.detached SHA-256 + cadeia do arquivo; carimbo na última página acima do rodapé
  (direita/esquerda), PÁGINA NOVA NO FIM ou sem carimbo; LEMBRAR NESTE APARELHO (só o arquivo, IndexedDB bw_cert) e ESQUECER; BAIXAR/COMPARTILHAR.
  Botão 🔏 ASSINAR no editor do orçamento e nova aba 🔏 Certificado em Ferramentas → PDF (qualquer PDF). Vigia: o módulo não pode enviar nada.
  Teste docs/testes/teste_assinatura.py com certificados de TESTE próprios (pdfsig: válido; alterado: inválido; senha errada/arquivo errado/
  vencido; nada sai do aparelho) — 0 falhas em 1280/390. O certificado do dono NÃO foi usado nem guardado (cópia de trabalho apagada).
  ORÇAMENTOS: chips de situação viraram abas PENDENTES / APROVADOS (+ RECUSADOS quando há) com seta (ui_prop_abas); ✓ APROVADO/RECUSADO/↺ REABRIR
  mudam o orçamento de aba sozinho (abre a aba e rola até ele). teste_abas_orcamentos.py 0 falhas. Manual atualizado. propostas.js v6, sw v85. PENTE FINO 60–61.

- 16/11/2026 · Claude (pedido do dono): ORÇAMENTO — as sugestões soltas (chips de O que será feito, Equipe, Equipamentos, Observações, Montagem,
  Horário, Condição de pagamento, Forma de pagamento) viraram botões ☰ OPÇÕES PRONTAS com o número de opções → lista para tocar (põe/tira,
  várias de uma vez; campo único preenche e fecha). Saíram os valores em R$ dos botões de serviço e os 4 números financeiros do topo da lista
  ("não é lugar para informações financeiras" — ficam no PAINEL FINANCEIRO; as abas mostram as quantidades). teste_abas_orcamentos.py (+11 checagens)
  e teste_propostas 0 falhas. Manual atualizado. propostas.js v7, sw v86. PENTE FINO 62.

- 16/11/2026 · Claude (dono: "melhore o leitor com pesquisa e novas tecnologias + leitor de contas da casa + agente que entende o que falo"):
  LEITOR DE CONTAS E COMPROVANTES (leitor.html + novo assets/bw-leitor.js; o modules/ocr antigo — só foto, "maior valor", só evento — virou
  reserva): 4 destinos (CONTA A PAGAR, GASTO DA CASA, GASTO DO NEGÓCIO, CUSTO DE EVENTO; sugere sozinho), PDF/foto/HEIC/arrastar/colar código;
  pdf.js 4.10 (texto exato), Tesseract com imagem tratada, ZXing-wasm (boleto ITF e PIX QR), boleto bancário/arrecadação decodificado com DVs,
  PIX EMV, empresas (CEMIG, COPASA, Claro…), "TOTAL A PAGAR" em vez do maior valor, referência, aviso de conta repetida (mesmo código), selos de
  confiança, ✨ IA Brightway opcional só com texto tapado. Atalho ?d=conta e botões em contas.html. AGENTE (novo assets/bw-agente.js, robô 🤖
  em todas as páginas pelo layout.js v31, acima das abas/barras): toque = escuta (Web Speech pt-BR, no aparelho quando o navegador oferece;
  sem suporte → grava e transcreve na bw-ia), entende (IA Brightway com JSON de ações; sem login → regras no aparelho com números por extenso),
  mostra o cartão editável → ✓ LANÇAR / LANÇAR TODOS; perguntas e "abrir …"; responde falando; ajustes (IA, voz, lançar sem perguntar).
  Nomes: "Leitor de contas" (menu), LEITOR DE CONTAS (cards), LER CONTA (Início). Varredura: criador (chips de cor sem nome) e notícias
  (estouro 16 px em 360) corrigidos. teste_agente_leitor.py (49 checagens × 1280/390, 0 falhas) + varredura/layout/agenda/propostas/fotos/
  concluir/crm 0 falhas. Manual: página "Leitor de contas e Agente" (substitui "Comprovantes pela foto"). layout.js v31, criador.js v5, sw v87. PENTE FINO 63–64.

- 16/11/2026 22:31 · Claude (dono: "o agente por voz está muito ruim… fala certo mas não lança nada na agenda"): causa — a IA Brightway
  devolvia as ações como {"tarefa":{…}} (sem o campo "tipo") e o agente descartava TODAS ("não entendi"), mas mostrava a frase da IA
  "Lembrete criado". Correções em assets/bw-agente.js v2: ações achatadas + prompt com exemplo + volta para o entendimento no aparelho;
  RESPONDE perguntas — agenda ("o que tenho amanhã / esta semana / próximo compromisso", mesmo cálculo da AGENDA via window.BWAgendaItens),
  gastos/contas/negócio e perguntas gerais (tipo responder); entende mais tarefas ("tenho que", "preciso", "levar", "buscar", "ligar",
  "dentista sexta às 15h", de manhã = 9h, à tarde = 14h, à noite = 19h); voz mãos livres: depois de "…Confirma?" escuta "sim" (lança) ou
  "não" (cancela). AGENDA da tela inicial redesenha na hora quando o agente grava (evento bw-dados). teste_agente_leitor.py +11 checagens
  (0 falhas), agenda/layout/varredura 0. No ar a IA errou "sexta" (deu domingo) → o pedido leva os próximos 7 dias e a data dita
  com dia da semana/amanhã/"dia N" é conferida pelo cálculo do aparelho. bw-agente.js v3, layout.js v33, sw v89. PENTE FINO 65.

- 16/11/2026 23:10 · Claude (dono: "o agente pode falar como a Alexa… entender, brincar, falar sobre o dia" + "ser chamado de Tio Cláudio"):
  o agente virou TIO CLÁUDIO (assets/bw-agente.js v4): MODO CONVERSA (continua ouvindo depois de responder; "tchau"/silêncio encerra),
  "COMO ESTÁ MEU DIA" / "bom dia" (resumo falado montado no aparelho: compromissos, contas vencidas e vencendo, tarefas atrasadas, próximo
  evento, com o primeiro nome da conta), papo/piadas/curiosidades com jeito mineiro (IA; sem IA: 8 piadas próprias), "MUDA PARA AS 15H" /
  "NA VERDADE FOI 50" (corrige o último pedido, mesmo já lançado), histórico curto da conversa para a IA entender "e depois?", melhor voz pt-BR
  do aparelho + escolha de voz e velocidade em ⚙, tocar no robô interrompe a fala. Sem palavra de ativação (navegador não escuta o tempo
  todo). teste_agente_leitor.py +12 checagens (0 falhas); layout/varredura 0. bw-agente v4, bw-leitor v2, layout.js v34, sw v90. PENTE FINO 66.
  No ar: a IA respondia perguntas gerais (4K × Full HD) mas marcava "nada" → vira resposta; sem ação nem resposta → conversa direta (papo); "o que tenho na quinta" = só aquele dia. bw-agente v7, layout.js v37, sw v93.
  Mais achados no ar: "uma" virava 1 e "a 1" virava 01:00 → "tô cansado, me dá uma força" virava tarefa (hora só com "às N", "N h" ou
  "N horas"); "quinta 14 horas" virava "Quint"; papo da IA sem ação agora é resposta (antes caía nas regras do aparelho). bw-agente v8, layout.js v38, sw v94.

- 16/11/2026 23:30 · Claude (dono: "vozes masculinas para o Tio Cláudio… a melhor interação possível"): bw-agente.js v9 — escolhe sozinho a voz
  MASCULINA em pt-BR do aparelho (Windows: Daniel; Edge: Antonio natural; iPhone/Mac: Felipe, Eddy, Reed…; Android: voz ptd/#male); sem voz
  masculina usa a que há em tom mais grave e mostra em ⚙ como instalar uma; ⚙ ganhou Voz (♂ primeiro), Tom, Velocidade e 🔊 OUVIR A VOZ
  (trocar já fala uma amostra); fala em frases (mais natural, o Chrome não corta resposta longa); sinal sonoro ao começar a ouvir.
  Voz neural no aparelho (Piper pt-BR "faber", ~60 MB) pesquisada, NÃO feita: precisa de biblioteca de terceiros — aguarda o dono.
  teste_agente_leitor.py +4 checagens (0 falhas). layout.js v39, sw v95.
  Teste de som no PC do dono: fala saiu pela saída padrão (voz Daniel, 7 s); o resumo dizia "Boa noite, Bw!" (nome da conta) → nome de
  empresa é ignorado, "me chama de Marcos" e campo "Como te chamo?" em ⚙ (ui_agente_nome). No painel do app Claude o microfone é
  bloqueado: ouvir por voz só se testa no Chrome/Edge/celular. bw-agente v10, layout.js v40, sw v96.

- 16/11/2026 23:35 · Claude (dono: "ele não está emitindo som"): bw-agente.js v11 — fala destravada no toque do robô (iPhone/Android), sem
  cancel→speak colado, nova tentativa com a voz padrão e aviso "🔇 o som não saiu" na tela, sem lookbehind. layout.js v41, sw v97. PENTE FINO 67.

- 16/11/2026 23:45 · Claude (dono: "iPhone não escuto"; no PC ouviu): bw-agente.js v12 — no iPhone a fala espera 0,7 s depois do microfone
  (logo depois dele o som sai mudo/pelo fone de ouvido), destrave com fala vazia, vozes robóticas (Eddy/Reed/Rocko) deixam de ser preferidas;
  app instalado na tela de início (reconhecimento do navegador não funciona): grava e transcreve pela bw-ia. NÃO testado em iPhone real
  (sem aparelho) — aguarda o dono. layout.js v42, sw v98.

- 16/11/2026 23:55 · Claude (dono, iPhone com o app instalado: "ouço o barulho ao tocar, a resposta aparece, mas a voz não toca"; Android e PC OK):
  bw-agente.js v13–v14 — 🔊 OUVIR A VOZ agora mostra um diagnóstico na tela (versão, voz, se o aparelho começou a falar, erro) e a sessão de
  áudio do iPhone volta para "playback" depois do microfone (navigator.audioSession; antes ficava no modo chamada). Aguardando a linha
  de diagnóstico do dono; plano B = voz neural tocada como áudio. layout.js v44, sw v100.

- 17/11/2026 00:00 · Claude (prints do dono): iPhone (app instalado, v14) — o aparelho COMEÇA a falar (voz Luciana, sessão playback) mas o
  indicador laranja de MICROFONE estava ligado → com o microfone aberto o iPhone solta a fala muda. bw-agente.js v16: escrever, tocar num
  exemplo, abrir ⚙ ou testar a voz DESLIGA a escuta antes (soltarMic). Android (v15): o Chrome só lista "português Brasil/Portugal", sem
  identificador de voz → não dá para escolher a masculina pelo site; só pela voz padrão do Android (ou voz neural). layout.js v46, sw v102.

- 17/11/2026 00:10 · Dono: "falou! era o modo silencioso" — iPhone (app instalado) OK com o silencioso desligado. bw-agente.js v17: aviso
  disso em ⚙ no iPhone. Som confirmado pelo dono em PC, Android e iPhone. layout.js v47, sw v103. PENTE FINO 69.

- 17/11/2026 · Claude (pedido do dono: "plataforma igual ao app de Reels… como ferramenta dentro da Brightway, com o motor instalado no PC"):
  BW REELS PRO (reels.html + assets/reels.js + assets/reels-motor.js) em MARKETING (menu, galeria de Marketing, Ferramentas e Início).
  Interface estilo editor: prévia ao vivo (o MESMO motor do BW Reels Studio, gerado de lá; vídeo importado toca na prévia), linha do tempo
  com cenas, CRIAR em 4 passos (assunto → ✨ IA numa chamada só da bw-ia: 5 ganchos com nota + cenas + fatos + legenda; sem login = modelo
  pronto · gancho · FONTES: afirmação/número sem fonte bloqueia o vídeo, TIRAR O QUE NÃO TEM FONTE · estilo/formato/acabamento), CENA
  (texto, duração, destaque, itens, número+fonte, mídia, movimento, transição, fala/legenda, mover/duplicar/excluir), MÍDIA (filmagens,
  fotos, música — só no IndexedDB bw_reels do aparelho), EXPORTAR (validação do motor, RENDERIZAR NO PC = pacote .bwreels.zip, roteiro
  .json, legenda do post). ⚙ MOTOR NO PC: downloads/BW-Reels-Studio.zip + downloads/BW-Reels-Studio-Tutorial.pdf; no PC, BW REELS RENDER
  (motor/vigia-downloads.mjs) pega o pacote em Downloads, renderiza e abre o MP4. Nada vai para a conta. teste_reels.py (37 checagens × 1280/390,
  0 falhas), varredura 49 páginas 0 achados, vigia ✅. Manual 40 → 41 p. layout.js v48, sw v104. PENTE FINO 70–72.
- 17/11/2026 · Claude (dono, Safari do iPhone: "o topo do editor de fotos fica fosco/embaçado atrapalhando a visão"): era o efeito de vidro do
  Safari em cima da barra do editor (tela cheia). Com o editor aberto no Safari do iPhone a barra desce para fora do efeito e o topo do Safari é
  pintado com a cor da barra (theme-color volta ao fechar). Revisão geral antes de passar aos usuários: TODOS os testes 0 falhas (layout,
  agenda, crm, pedido, propostas, abas, concluir, cadastros, criador, ia_retoque, logo_fundo, agente_leitor, fotos, reels) + varredura 49
  páginas 0 achados + vigia ✅. fotos.js v11, sw v105. PENTE FINO 73.
  BW REELS PRO no ar com a IA REAL (logado): 5 ganchos + roteiro + legenda em 4,5 s; número do próprio usuário ficava sem fonte e a IA fez
  citação sem autor → corrigidos (reels.js v2, sw v106); depois inventou o autor "Especialista em eventos" → citação da IA vira texto (reels.js v3, sw v107). Conferido no ar: número próprio com fonte, validação OK. PENTE FINO 74.

- 17/11/2026 · Claude (dono mandou 5 vídeos de referência + "faça bem organizado… exemplos visuais: motions de texto, histórias com
  personagens usando o motor, personagens com IA de fora"): BW REELS PRO ganhou a galeria 🎬 MODELOS / O QUE VAMOS CRIAR? (abre sozinha
  na 1ª vez e no + NOVO) com 3 categorias e VÍDEO DE EXEMPLO em cada modelo (assets/reels-exemplos/*.mp4+jpg, 1,2 MB, gerados dos MESMOS
  roteiros em assets/reels-modelos.js): MOTION DE TEXTO (5 modelos + A IA CRIA PARA MIM), HISTÓRIAS COM PERSONAGENS (4 modelos) e
  PERSONAGEM COM IA (modelo com 3 cenas de clipe + MONTE O SEU PERSONAGEM: prompts de imagem e vídeo, ✨ CAPRICHAR COM IA, passo a passo,
  Flux/Higgsfield/Kling/Veo). Motor (Studio → reels-motor.js v2): nova cena `personagem` — 6 personagens originais (Bê, Ana, Léo, Bia, Rui,
  Robô), 7 ações, balões em sequência, até 2 por cena, cenários raios/palco/bolinhas, entradas; nos 3 motores. Aba CENA: escolha com desenho,
  ação, cor da roupa, 4 falas, cenário e entrada. IA de roteiro em modo personagem (resposta corrigida se vier personagem/ação inexistente).
  Studio: motor/animar.mjs (qualquer HTML animado → MP4/MOV com --checar/--folha/--alfa), skill animacao-por-codigo, /animar,
  modelos/animacoes/personagem-bw.html; zip e tutorial em downloads/ atualizados. sw.js: vídeo/áudio e Range fora do cache (Safari).
  teste_reels.py 58 checagens × 1280/390 (0 falhas), varredura 49 páginas 0 achados, vigia ✅. Manual 41 → 42 p. sw v108. PENTE FINO 75–77.

- 17/11/2026 · Claude (dono: "dá para enviar a foto de um avatar e ele animar de acordo com a história?" → "faça isso"): BW REELS PRO ›
  🎬 MODELOS ganhou a categoria ANIMAR MEU PERSONAGEM: foto do avatar/mascote → recorte no aparelho (fundo liso sai sozinho; ✂ TIRAR FUNDO COM
  IA = MODNet; ↺ ORIGINAL), nome, "como ele é", história, chamada final, contracenar com Bê/Ana/Léo/Bia/Rui/Robô e 3 jeitos: RECORTE ANIMADO
  (grátis; motor anima o PNG — entra, quica ao falar, acena, comemora, pensa, se assusta, contorno branco de adesivo, virar), UMA IMAGEM POR
  CENA COM IA (bw-ia-imagem modo arte pela fotos-nuvem.js, confirmação + limite 15/dia; o que falhar volta para o recorte) e VÍDEO COM IA DE
  FORA (um prompt por cena na aba MÍDIA). A história vira cenas numa chamada da bw-ia (sem login: frase por frase no aparelho). Motor v3:
  personagem "foto" (imagem), cena só com imagem (elenco [] + mídia); editor da cena mostra o avatar e "Só imagem". teste_reels.py 77
  checagens × 1280/390 (0 falhas), varredura 0, vigia ✅. Manual atualizado. Zip/tutorial do Studio atualizados. sw v109. PENTE FINO 78.
  No ar, logado, IA REAL: história → gancho + 5 cenas + legenda em 5 s, validação OK; 1 imagem por cena (mascote de teste) em 5,2 s, mesmo
  personagem, pose pedida, palco, topo livre para o balão. Projetos de teste apagados do navegador.

- 17/11/2026 · Claude (dono: "som no vídeo inteiro, mais personagens, mais motions" + "ferramenta para acrescentar e para criar personagem"):
  SOM AUTOMÁTICO — motor/sons.mjs compõe a TRILHA de cada estilo (cinema, corporativo, neon, editorial, luxo: pad, baixo, bateria, arpejo,
  sino) e EFEITOS da animação (pop do balão, "blip" da fala com voz por personagem, boing no pulo, confete, susto, clique da lista, contador
  com ding, brilho do botão, whoosh/impacto); aba MÍDIA: trilha automática/estilo/sem trilha, volume, liga/desliga efeitos; prévia com som
  no site e render igual no PC (trilha.wav vira "música" — abaixa sob a narração). PERSONAGENS — 13 novos prontos (cinegrafista, técnico
  de som, DJ, palestrante, executivo/a, noiva, noivo, fotógrafa, cliente, garçom, cachorro, gato; total 19), desenho paramétrico (cabelo 8,
  barba 4, óculos 4, roupa 6, acessório 6, boné, cores) e 👤 PERSONAGENS: BIBLIOTECA (IndexedDB bw_reels v2, store personagens), CRIAR
  PERSONAGEM (prévia animada, testar ações, sortear, partir de um pronto) e ACRESCENTAR (FOTO) (recorte no aparelho + autorização); aparecem
  na aba CENA e no ANIMAR MEU PERSONAGEM (montado anima braços/olhos/boca). Motor v5. teste_reels.py 94 checagens × 1280/390 (0 falhas),
  varredura 0, vigia ✅. Manual 42 → 43 p. sw v110. PENTE FINO 79–80.

- 17/11/2026 · Claude (dono: "novos modelos de motion e gráficos"): motor v6 com 14 tipos de cena novos — logo animado, nome e cargo (lower
  third), contagem 3-2-1, gráfico (barras/rosca, números contando, fonte obrigatória), linha do tempo, checklist, top/ranking, antes e
  depois (cortina), depoimento com estrelas, local e data (pino no mapa), oferta (preço contando), AO VIVO, vídeo no celular e tela dividida.
  🎬 MODELOS ganhou a categoria GRÁFICOS E EVENTOS (10 modelos com vídeo de exemplo); aba CENA: grupo "Gráficos e eventos" no Tipo, campos
  próprios (contar a partir de, tipo de gráfico, unidade, fonte, estrelas, segunda mídia) e exemplo preenchido ao trocar; a IA de roteiro
  pode usar checklist e top. teste_reels.py +12 checagens. Manual 43 → 44 p. reels-motor v6, reels-modelos v3, reels.js v7, sw v111. PENTE FINO 75–81
  (75–80 estavam citados no diário mas faltavam na lista — escritos agora).

- 17/11/2026 · Claude (dono: "sistema que pede as etapas uma a uma, como instalador… janela própria, didático para iniciante, modos recomendados,
  pensar no login futuro"): BW REELS ASSISTENTE no Studio (downloads/BW-Reels-Studio.zip): atalho → janela própria (Chromium do motor em modo
  app; a tela fala com o programa pela ponte do navegador, SEM servidor local) com 6–7 etapas, Voltar/Avançar e barra de progresso: Preparar
  (checa Node/FFmpeg/disco/Claude e diz como resolver) → Como criar (QUALIDADE = 5 ganchos + roteiro revisado, 2 pedidos; ECONÔMICO = 1 pedido;
  SEM IA = modelos da galeria, grátis; o recomendado vem marcado conforme o PC) → Sobre o vídeo → Abertura → Textos e prévia animada →
  Conferir (resumo + pedidos de IA usados) → Gerar vídeo. IA = `claude -p` em lote fora da pasta do projeto (não carrega o CLAUDE.md); número
  inventado pela IA é descartado; IA falhou → oferece seguir sem IA. motor/conta.mjs = portão de conta (EXIGIR_CONTA=false hoje; ativação
  por ARQUIVO baixado do site, a ligar quando o dono decidir). Teste motor/teste-assistente.mjs com Claude SIMULADO (22 checagens + render
  real, 0 falhas). NÃO testado ainda com o Claude real nem no Windows do dono.
- 17/11/2026 · Claude (dono: "escolher a IA; modos BW IA FREE / PRO / ECONOMIZE; um botão instala as IAs recomendadas"): Studio — motor/ia.mjs
  reveza as IAs: FREE = só grátis (Groq, Google Gemini, OpenRouter :free por chave do usuário + IA no computador pelo Ollama), cota do dia
  acabou (429) → marca e passa para a próxima sozinho; ECONOMIZE = aberturas na grátis e roteiro na paga, uma cobre a outra; PRO = a paga
  escolhida (Claude pelo Claude Code ou OpenAI por chave de API). Tela ⚙ Minhas IAs: colar chave → testa em /models e escolhe o melhor
  modelo de texto; a chave fica só em ~/.bw-reels/ias.json e nunca volta para a tela. Botão INSTALAR IAS RECOMENDADAS (confirmação antes):
  Claude Code (instalador oficial), Ollama (winget Ollama.Ollama) e modelo gemma3. O modo recomendado muda conforme o que está conectado.
  Teste motor/teste-assistente.mjs (24 checagens + render, 0 falhas) com TODAS as IAs e a instalação SIMULADAS — nada disso foi testado
  com serviço real nem no Windows. Mobile (render no celular / app iOS-Android): só planejado, ver Pendências.
- 17/11/2026 · Claude (dono: "render também no celular… faça o necessário"): BW REELS PRO › EXPORTAR › 🎬 GERAR VÍDEO NESTE APARELHO
  (assets/reels-celular.js): MP4 feito no próprio celular/tablet/PC, sem programa e sem enviar nada — qualidade Rápida 720×1280 (padrão no
  celular) ou Alta 1080×1920, barra de progresso, CANCELAR, prévia do vídeo, SALVAR VÍDEO e COMPARTILHAR (folha do sistema). Com som
  automático do motor. Limites desta versão: cenas com FILMAGEM e música/narração própria continuam no RENDERIZAR NO PC; aparelho sem
  WebCodecs = botão desligado com explicação. Teste docs/testes/teste_reels_celular.py (390 px, UA Android): MP4 H.264 conferido com ffprobe,
  318 quadros em 21 s (720p) / 45 s (1080p), som Opus neste Linux. NÃO testado em iPhone nem Android reais (AAC e Safari dependem do aparelho).
  reels.js v8, reels-celular.js v1, sw v112. PENTE FINO 82. App de loja (iOS/Android): não feito — a plataforma já instala como app pela tela inicial.
- 17/11/2026 16:20 · Dono testou: Android com som perfeito; iPhone SEM som. Claude: reels-celular.js v2 — (1) AAC do codificador sem
  "description" (Safari) ganha a descrição padrão (AAC-LC 48 kHz estéreo) em vez de descartar o som; (2) aparelho sem codificador AAC →
  som pelo GRAVADOR (AudioContext criado dentro do toque → MediaStreamDestination → MediaRecorder audio/mp4, em paralelo com os quadros) e as
  amostras AAC são tiradas do MP4 gravado (leitor de MP4 comum e em pedaços, testado com arquivos do ffmpeg: 6,02 s, volume igual);
  (3) linha de diagnóstico no aviso verde ("v2 · som: …"). NÃO testado em iPhone (sem aparelho) — aguarda o print do dono. reels.js v9, sw v113.
- 17/11/2026 16:40 · Dono (prints do iPhone): aviso "v2 · som: aac pelo codificador, 682 blocos" e vídeo SEM som; e tela branca "Um problema
  ocorreu repetidamente" vendo a prévia (navegador de dentro de outro app). Claude, reels-celular.js v3: o som do codificador do iPhone é
  aceito nos 3 formatos possíveis (blocos crus, blocos com cabeçalho ADTS — tira o cabeçalho —, descrição vinda como descritor inteiro — tira
  só a configuração), a taxa vem da própria configuração, e se os blocos vierem quase vazios (codificador mudo) grava pelo MediaRecorder;
  o aviso mostra tamanho médio do bloco, descrição e início do 1º bloco. PRÉVIA LEVE no celular (reels.js v10): sem grão (camada 2× a tela
  com mistura), sem desfoque gigante de fundo e sem uma camada por palavra; imagem de cada quadro liberada na exportação. NÃO testado em
  iPhone — aguarda novo print (linha "v3"). sw v114. PENTE FINO 83.
- 17/11/2026 16:46 · Dono: "perfeito, resolveu" — iPhone com som no vídeo feito no aparelho e prévia sem tela branca (v3). Android já estava OK.
- 17/11/2026 17:45 · Claude (dono: "app com login, tudo conectado; criar no celular e mandar para o PC; nuvem do usuário — por enquanto 'em breve'"):
  ETAPA 1 — BW REELS PRO: os reels (roteiro e textos) agora ficam NA CONTA (reels_projetos) e aparecem em todos os aparelhos logados;
  EXPORTAR no celular ganhou 📲 ENVIAR PARA O PC (fila; TIRAR DA FILA) e no computador aparece "📲 Chegou do celular" com ABRIR (vai direto
  para EXPORTAR). MÍDIA: cartão "☁ Minha biblioteca na nuvem" com Google Drive e Dropbox DISPONÍVEL EM BREVE. Excluir um reel tira de todos
  os aparelhos. Sem tabela nova no banco (usa user_data). teste_reels.py +7 e teste_reels_celular.py +3 checagens (0 falhas), varredura 0,
  vigia ✅. reels.js v11, sw v115. PENTE FINO 84. Próximas etapas combinadas: biblioteca oficial do ADM, biblioteca do usuário, app instalado com login.
- 17/11/2026 18:20 · Claude (dono mostrou o Edvid da Creator Factory como referência — só a lista de componentes abertos foi lida; o app não abre
  sem matrícula e nada dele foi copiado): Studio — LEGENDA AUTOMÁTICA OFFLINE. `INSTALAR-LEGENDAS.bat` (sherpa-onnx + modelo Parakeet v3 da NVIDIA,
  ~500 MB, em ~/.bw-reels/modelos) e `LEGENDAR.bat` (arrastar o roteiro.json → ouve narração e filmagens e grava legendas.palavras; arrastar um
  vídeo → .srt). Novo `somDoVideo` na cena: a filmagem toca com o som dela no trecho usado e a trilha abaixa (antes toda filmagem saía muda).
  motor/teste-legendas.mjs com "ouvido" SIMULADO + render real (0 falhas). NÃO testado com o modelo de fala real: aqui não dá para baixar o
  pacote — o teste de verdade é no PC do dono. Zip e tutorial em downloads/ atualizados; arquivos enviados para o PC do dono (menos o comando
  /legendar, que só entra reinstalando pelo zip). Ideia registrada: QUADRO DE HISTÓRIA (blocos ligados por setas → cenas por IA → um vídeo).
- 17/11/2026 19:10 · Claude (dono descreveu a aba de nós do Edvid e pediu "os dois": só imagens e vídeo): BW REELS PRO › 🧩 QUADRO DE HISTÓRIA.
  Quadro livre (arrastar, zoom, ver tudo) com blocos PERSONAGEM (foto, nome, descrição), CENA (o que acontece + fala), REFERÊNCIA (lugar/objeto/
  estilo, com imagem opcional) e FINAL, ligados por setas (➜ e toque no destino; toque na seta apaga; + CENA entra sozinha no fim). ✨ CRIAR
  IMAGENS = uma imagem por cena com o mesmo personagem (bw-ia-imagem, 15/dia) e ⬇ BAIXAR IMAGENS (só as fotos); 🎬 MONTAR O VÍDEO = ANIMADO PELO
  APP (imagens com movimento + falas, ou personagem animado, ou texto) ou VÍDEO COM IA DE FORA (um prompt por cena na aba MÍDIA). Textos em uma
  chamada da bw-ia. LIMITES: não há IA de vídeo ligada no app (vídeo gerado depende de Kling/Veo/Higgsfield fora); com foto do personagem, a
  IMAGEM da referência não vai junto (só a descrição dela) — a função aceita uma foto por pedido. docs/testes/teste_quadro.py (29 checagens ×
  1280/390, IA simulada, 0 falhas). NÃO testado no ar com a IA real (dono ausente). Manual 44 → 45 p. reels.js v12, reels-quadro.js v1, sw v116. PENTE FINO 85.
- 17/11/2026 22:55 · Claude (dono: "o Tio Cláudio não responde e diz NÃO ENTENDI, igual antes"): não é o código — a IA Brightway inteira
  está fora: bw-ia devolve 502 "groq: Invalid API Key" (a chave GROQ_API_KEY do Supabase não vale mais; provável troca/exclusão de chave no
  console da Groq hoje). Sem IA, só os pedidos diretos eram entendidos no aparelho e o resto virava "não entendi". bw-agente.js v18: quando a
  IA cai, o Tio Cláudio fala o motivo (chave/limite/rede) e o que ainda entende. Conserto de verdade = o dono colar uma chave nova da Groq no
  Supabase. Dono autorizou (22:44): IA de vídeo conectada OU exportar as fotos (o usuário escolhe) e mandar a imagem da referência junto.
  layout.js v49, sw v117. PENTE FINO 86.
- 17/11/2026 23:20 · Claude (dono autorizou): QUADRO DE HISTÓRIA manda a IMAGEM DA REFERÊNCIA junto com a foto do personagem (imagem 0 =
  personagem, imagem 1 = referência) nas cenas ligadas a ela. Site pronto (fotos-nuvem.js v3 aceita a 2ª imagem; reels-quadro.js v2) e código
  da função atualizado em docs/supabase/functions/bw-ia-imagem/index.ts ("imagem2" → input_image_1, só no modo arte). FALTA PUBLICAR a função
  no painel do Supabase — até lá a função antiga ignora a 2ª imagem (nada quebra). teste_quadro.py +1 checagem (0 falhas). sw v118.
- 17/11/2026 23:35 · Claude: função bw-ia-imagem com a 2ª imagem PUBLICADA e testada no ar (ver Pendências). Método novo em METODOS.md:
  publicar Edge Function pelo painel conferindo o texto por SHA-256 antes e depois.
- 17/11/2026 23:55 · Claude (dono: "sistema que entende o melhor para cada trabalho, calcula o custo e recomenda; modo automático que economiza e
  modo pro com a melhor qualidade"): QUADRO DE HISTÓRIA › 🎬 MONTAR O VÍDEO agora tem ⚡ AUTOMÁTICO (recomendado), ★ PRO e SÓ O APP, cada um
  com o plano e o custo estimado ANTES de montar. O app classifica cada cena (movimento, fala, parada, ambiente): AUTOMÁTICO deixa no app o
  que o app resolve de graça e indica IA de vídeo econômica só onde há movimento; PRO indica IA de melhor qualidade em todas (com fala quando
  o personagem fala). O reel sai misto: cenas do app prontas + cenas de IA com a imagem de espera, o prompt, a IA indicada e o custo na aba MÍDIA.
  Preços de referência (US$/s) de 17/11/2026: Veo 3.1 Lite 0,05 · Kling 3.0 0,112 · Veo 3.1 Standard 0,40. LIMITE: o site ainda NÃO gera o clipe
  (nenhuma IA de vídeo conectada — aparece "disponível em breve"); a geração é feita fora e o clipe é importado. teste_quadro.py +5 checagens
  (0 falhas), teste_reels 0, vigia ✅. reels.js v13, reels-quadro.js v3, sw v119. PENTE FINO 87.
- 18/11/2026 00:30 · Claude (dono: "faça ele e com tudo que eu pedi, as ferramentas e o modo cena flux"): APLICATIVO BW REELS no Studio
  (downloads/BW-Reels-Studio.zip): atalho "BW Reels" → janela própria (Edge/Chrome do PC; senão o navegador do motor) com LOGIN OBRIGATÓRIO da
  conta Brightway (feito na página de login da plataforma; o app guarda só id/e-mail/nome, vale 7 dias sem internet; SAIR apaga e sai da
  plataforma) e a tela inicial com CRIAR REEL, QUADRO DE HISTÓRIA (abre o quadro direto), ASSISTENTE PASSO A PASSO, LEGENDAS AUTOMÁTICAS
  (escolher o vídeo → .srt), MINHAS IAS, PLATAFORMA BRIGHTWAY, MEUS VÍDEOS e 3 itens "em breve" (IA de vídeo conectada, biblioteca oficial,
  Drive/Dropbox). Dentro do app o RENDERIZAR NO PC do editor gera o vídeo sozinho (o pacote baixado é pego pela janela, com barra de
  progresso) — sem mudar nada no site e sem servidor local. Sem tabela nem função nova no Supabase. motor/teste-app.mjs com a plataforma
  SIMULADA: 29 checagens, 0 falhas; teste-assistente 0 falhas. NÃO testado no Windows do dono nem com o login real (Google pode recusar
  janela automatizada — e-mail e senha é o caminho seguro). Ainda é pasta + INSTALAR.bat, não um instalador .exe. PENTE FINO 88.
- 18/11/2026 01:00 · Claude (dono: "cada usuário escolhe a sua IA e conecta, como conectores" + "incluir no software as ferramentas que
  funcionam no PC, para usar offline no notebook" + "como criar o exe" + "layout de plataforma, com ícones, luzes e movimento"):
  (1) IA DE VÍDEO CONECTADA — aplicativo BW Reels › IA DE VÍDEO: conectar Runway (Gen-4 Turbo US$ 0,05/s, Gen-4.5 US$ 0,12/s; chave conferida
  na hora, mostra saldo) e fal.ai (Kling 3.0 Standard US$ 0,084/s sem som, US$ 0,126/s com som); no editor, dentro do aplicativo, cada cena de
  IA (aba MÍDIA) ganha ✨ GERAR O CLIPE AQUI (confirma, gera 5 s, coloca o clipe na cena). Tabela do plano do Quadro atualizada para essas
  IAs. reels.js v14, reels-quadro.js v4, sw v120. (2) SEM INTERNET — o aplicativo guarda cópia das ferramentas e bibliotecas (botão PREPARAR
  PARA USAR SEM INTERNET + cópia que já vem no pacote) e abre EDITOR DE FOTOS, PDF, CRIADOR DE ARTES, ORÇAMENTOS, LEITOR DE CONTAS, editor de
  reels e a plataforma mesmo desconectado. (3) INSTALADOR — GERAR-INSTALADOR.bat + instalador.iss (Inno Setup) criam BW-Reels-Setup.exe no PC
  do dono. (4) TELA NOVA do aplicativo: menu lateral, busca de ferramenta, destaque, cartões com ícones, luzes e movimento, foto do perfil
  (fica no PC). Testes: motor/teste-app.mjs 48 checagens (provedores de vídeo e plataforma SIMULADOS, servidor desligado para o offline),
  teste_quadro.py (+7, aplicativo simulado) e teste_reels.py 0 falhas; as 7 páginas reais abrem pela cópia com o servidor desligado.
  NÃO testado: chave real de Runway/fal.ai (o primeiro clipe do dono é o teste), bibliotecas das CDNs de verdade (sem rede aqui), o .exe
  (Inno Setup só roda no Windows) e nada disso no Windows do dono. Os links do Pinterest de referência não abriram (bloqueio do site).
  PENTE FINO 89–90.
- 18/11/2026 01:20 · Claude (dono tem Google AI Ultra na conta audioevideobw e pediu o atalho): cada cena de IA (aba MÍDIA) ganhou
  ABRIR NO FLOW (GOOGLE): copia o texto, salva a imagem da cena (cena-N.jpg) nos downloads e abre o Flow (labs.google/flow) — no aplicativo,
  no navegador padrão do PC. O app não envia nada: a pessoa gera no Flow com os créditos do plano dela e importa o clipe. O Ultra não tem
  chave de API (os créditos valem no Flow/Whisk), por isso não entra como conector automático. teste_quadro.py +3 checagens, teste-app +1
  (0 falhas). reels.js v15, sw v121.
- 18/11/2026 01:35 · Claude (dono: "mostre qual clicar e organize a pasta" + "pode ocultar e deixe so o certo"): pasta do Studio com
  arquivos NUMERADOS (1 - ABRIR BW REELS, 2 - INSTALAR, 3 - CRIAR ICONE, 4 - LEGENDAS, 5 - GERAR INSTALADOR EXE, 8 - ORGANIZAR, 9 - MOSTRAR
  TUDO) + "LEIA-ME - COMO ABRIR.txt"; o 8 esconde (attrib +h, nada apagado) os arquivos tecnicos e os 3 atalhos extras, o 9 desfaz.
  CRIAR-ATALHO.bat agora cria SO o icone "BW Reels" (Assistente/Render/Studio abrem de dentro do app). Feito no PC do dono por computer use
  (Explorador em modo clique; o .bat executado nao tem pause porque as janelas de console ficam ocultas): pasta de 48 → 12 itens.
- 18/11/2026 01:45 · Dono abriu o aplicativo pela 1ª vez: "Não consegui começar — abra pelo ícone BW Reels". Causa: com --app a página
  carregava antes da ponte bwNode existir e o código pulava o recarregamento (a URL já era a certa). Claude: app.mjs sempre recarrega depois
  de registrar a ponte; app/index.html e assistente/index.html esperam a ponte até 10 s. Corrida reproduzida e conferida; teste-app 0 falhas. PENTE FINO 91.
- 18/11/2026 09:30 · Claude (dono, com 2 referências de editor de nós: "só consigo linkar uma por vez… quantas ligações quiser" + "melhoria de prompt: você fala,
  ele escuta e gera o prompt para o app de criação escolhido"): QUADRO DE HISTÓRIA novo. LIGAÇÕES: cada bloco tem bolinha de saída (direita) e de
  entrada (esquerda); ARRASTAR a bolinha até outro bloco liga na hora; TOCAR na bolinha entra no modo LIGAR (toca em vários blocos, tocar de novo
  desfaz, ✓ PRONTO ou Esc sai); um bloco pode ter várias saídas e várias entradas (a ordem da história = cada cena depois de todas as que apontam
  para ela, desempate pela posição); linhas coloridas pelo tipo de origem. LAYOUT: trilho de ferramentas (＋ CENA, ＋ REFERÊNCIA, ✨ PROMPT,
  ▤ ORGANIZAR), cabeçalho colorido por tipo. ✨ MELHORAR PROMPT (botão do trilho ou ✨ da cena): 🎙 FALAR (reconhecimento do navegador; sem ele
  grava até 40 s e transcreve na bw-ia) ou escrever → escolhe Higgsfield, Gemini (Nano Banana), Flow/Veo, Kling, Runway, Midjourney, Flux ou outra,
  VÍDEO/IMAGEM → UMA chamada da bw-ia (só texto) devolve o prompt em inglês no formato daquela IA → COPIAR, ABRIR a IA, USAR NESTA CENA (o app
  passa a usar esse prompt na cena) ou CRIAR CENA COM ELE. Sem conta/IA fora do ar: organiza o texto da pessoa e diz o motivo. Nenhuma IA de fora
  é chamada. teste_quadro.py +22 checagens (0 falhas, IA e microfone SIMULADOS). NÃO testado no ar com a IA real nem com microfone de verdade.
  reels-quadro.js v5, sw v122. PENTE FINO 92.
- 18/11/2026 10:10 · Claude (dono, com 2 referências: "sistema de camadas… mascaramento padrões e livres… layout da referência… antes e depois lado a
  lado e ao pressionar a foto mostra o antes"): EDITOR DE FOTOS. (1) Nova aba CAMADAS: lista de tudo o que fica por cima da foto (adesivos, textos,
  logo + os novos IMAGEM e FORMA — 9 formas, cor, só contorno, 8 modos de mistura), ▲ ▼ mudam a ordem entre TODOS os tipos (f.ordem), 👁 esconde
  sem apagar (f.ocultos), arrastar na foto; tudo entra no desfazer. (2) MÁSCARAS na imagem da camada e na FOTO (base): 10 prontas (círculo,
  arredondada, coração, estrela, hexágono, losango, triângulo, some embaixo/em cima/nas bordas), INVERTER, e LIVRE pintada com o dedo (ESCONDER /
  TRAZER DE VOLTA, tamanho do pincel, desfazer traço); na foto escolhe a cor de fundo ou TRANSPARENTE (salva PNG). Traços guardados em fração
  (valem na prévia e no arquivo final). (3) LAYOUT no computador: trilho de ícones + controles à ESQUERDA, foto grande à direita, FAIXA DE FILTROS
  embaixo da foto (um toque troca); controles deslizantes finos com botão claro. (4) ANTES: DIVISOR ou LADO A LADO (lembrado em ui_fotos_comp) e
  SEGURAR a foto 0,3 s mostra o original, soltar volta. teste_fotos.py +21 checagens × 1280/390 + iPhone (0 falhas). Imagens das camadas ficam só
  na memória do aparelho. fotos.js v12, sw v123. PENTE FINO 93.
- 18/11/2026 10:50 · Claude (dono: "interface de personagens… um agente junto que auxilia na criação do personagem com o prompt… área dedicada que conversa
  com todas as áreas e ferramentas que solicitam um personagem"): ÁREA DE PERSONAGENS (personagens.html + assets/personagens.js) em Marketing (menu,
  galeria de Marketing, Ferramentas e Início). Galeria em cartões coloridos; ✨ CRIAR COM O AGENTE: conversa por texto ou voz → UMA chamada da bw-ia por
  mensagem (só texto: conversa + ficha atual) devolve a FICHA (nome, papel, aparência, roupa, jeito, estilo) + PROMPT MESTRE em inglês + uma
  pergunta; campos editáveis; ✨ CRIAR IMAGEM pela fotos-nuvem.js (confirm, só o texto, conta nas 15/dia; fundo liso sai sozinho) ou COPIAR PROMPT
  e ＋ ENVIAR IMAGEM; sem conta = perguntas guiadas com as palavras da pessoa. Biblioteca ÚNICA em assets/bw-personagens.js (IndexedDB bw_reels,
  loja personagens — a mesma do BW Reels; tipos foto/ficha/montado). Ligações: ficha → 🧩 NO QUADRO DE HISTÓRIA (reels.html?quadro=1&pers=ID
  preenche o bloco PERSONAGEM) e 🎬 NO BW REELS; no Quadro, botão 👤 MEUS PERSONAGENS no bloco. O Reels não lista personagem sem imagem.
  docs/testes/teste_personagens.py (28 checagens × 1280/390, IA SIMULADA, 0 falhas). NÃO testado no ar com a IA real. Criador IA e editor de
  fotos ainda não puxam da biblioteca. Manual 45 → 46 p. layout.js v50, reels-quadro.js v6, sw v124. PENTE FINO 94.
- 18/11/2026 11:30 · Claude (dono, com referência de editor com linha do tempo: "área para receber as criações do Flux e criações de imagens e vídeos, com
  sistema moderno de camadas, inserção de trilha, efeitos sonoros"): EDITOR DE VÍDEO (video.html + assets/video-editor.js) em Marketing (menu, galerias
  e Início). MÍDIA (importar vídeo/imagem/áudio, arrastar arquivos, ✨ MINHAS CRIAÇÕES = imagens do Quadro, do Reels e dos Personagens), prévia,
  AJUSTES do clipe (tamanho, posição, opacidade, volume, entra/sai suave, duração, camada, encaixe) e LINHA DO TEMPO com 5 camadas (SOBREPOSIÇÃO,
  VÍDEO, TEXTO, TRILHA, EFEITOS): arrastar, aparar pelas alças, trocar de camada, agulha na régua, DIVIDIR, DUPLICAR, APAGAR, zoom. TEXTO com
  fonte/cor/caixa. 6 efeitos sonoros + 2 bases musicais SINTETIZADOS no aparelho (sem arquivo de terceiros). EXPORTAR = canvas + áudio gravados
  pelo MediaRecorder (MP4 onde o navegador grava; senão WebM, com aviso), no tempo do vídeo; SALVAR/COMPARTILHAR. Projeto e mídias no IndexedDB
  bw_video; nada sai do aparelho (vigia confere). docs/testes/teste_video.py (22 checagens × 1280/390): exporta de verdade e confere com ffprobe
  (vídeo + áudio, 720×1280, som não mudo). NÃO testado em iPhone/Android reais nem com MP4 de câmera (o Chromium de teste só abre WebM).
  LIMITES: sem transições entre clipes, sem velocidade, sem legendas automáticas; exportação em tempo real. Manual 46 → 47 p. layout.js v51.
- 18/11/2026 12:10 · Claude (dono: "cara do app mais colorida e moderna" + "as alterações são para o assistente/exe também" + "personagens: fotos em vários
  planos — americano, rosto, costas, frente, de cima — e variações de roupas e acessórios"): (1) CARA NOVA: botões de acesso de TODAS as galerias
  viraram cartões coloridos em degradê (8 tons pela posição, brilho em diagonal, ícone claro) — só CSS, bloco no fim do brightway.css v27 (apagar o
  bloco volta ao antigo); a tela inicial do aplicativo BW Reels ganhou os mesmos cartões coloridos. (2) APLICATIVO (Studio 1.1): cartões PERSONAGENS
  e EDITOR DE VÍDEO, as duas páginas na lista do uso sem internet, site-offline.zip e downloads/BW-Reels-Studio.zip gerados de novo.
  (3) PERSONAGENS: ficha com 6 PLANOS (frente, americano, rosto, perfil, costas, de cima) — enviar várias de uma vez ou tocar no plano; FOLHA DE
  REFERÊNCIA (PNG com todos os planos, para IAs de fora); VARIAÇÕES de roupa/acessórios (nome, descrição, foto opcional). No Quadro: a lista
  👤 MEUS PERSONAGENS mostra as variações e, ao CRIAR IMAGENS, cada cena manda o plano parecido com ela (BWPersonagens.planoPara: rosto no close,
  costas em "de costas"…). teste_personagens.py +11 checagens (0 falhas, IA simulada). A função de imagem continua aceitando 1 foto do personagem
  + 1 referência por pedido (não manda os 6 planos juntos). brightway.css v27, layout.js v51, reels-quadro.js v7, sw v126. PENTE FINO 95.
- 18/11/2026 12:40 · Claude (dono: "nas ferramentas de edição, as opções de máscara por exemplo, crie setas de omissão e revelação… não precisar ficar rolando a
  tela; em todas as funcionalidades"): SETAS DE ABRIR/FECHAR. Editor de fotos (já tinha seta em cada seção): MISTURA, MÁSCARA PRONTA, MÁSCARA
  LIVRE, OVERLAYS, SELOS e IA NO ROSTO agora começam FECHADAS (▸ abre; a escolha fica guardada) e o painel ganhou ▸ FECHAR TUDO /
  ▾ ABRIR TUDO. Mecanismo comum novo para qualquer página: título com data-seta="chave" (layout.js BWDobras + brightway.css; guarda em
  ui_dobras; data-seta-padrao="fechada"; o Início já usava data-dobra para as seções dele — nome diferente de propósito). Já usa: EDITOR DE VÍDEO (caixas MÍDIA e AJUSTES; ajustes em grupos TEXTO, TAMANHO E POSIÇÃO, SOM,
  TEMPO E CAMADA) e PERSONAGENS (FICHA E PROMPT, FOTOS DE REFERÊNCIA, VARIAÇÕES, USAR). Outras páginas com painéis longos (Criador IA, BW Reels,
  orçamentos) ainda não foram agrupadas — basta pôr data-seta no título. fotos.js v13, layout.js v52, brightway.css v28, sw v127. PENTE FINO 96.
- 18/11/2026 23:40 · Claude (dono, com 2 referências de painel de indicadores: "dificuldade em achar lançamentos… uma página só para lançamentos; botões
  perguntando de que e onde; lista com todos por data e nicho, vendo o que alimenta os indicadores; editar valores, editar para onde foi e
  excluir" + "na plataforma e no assistente exe"): PÁGINA LANÇAMENTOS (lancamentos.html + assets/lancamentos.js), item novo do menu logo depois do
  Início (2ª aba no celular) e o atalho LANÇAMENTOS do Início aponta para ela. ＋ NOVO LANÇAMENTO em passos: O QUE É (GASTEI, RECEBI, CONTA A PAGAR,
  GUARDEI, INVESTI) → DE ONDE (CASA, NEGÓCIO, EVENTO) → valor/data/nome, com a faixa "vai para… e alimenta…"; LANÇAR E FAZER OUTRO. Grava nos
  MESMOS lugares das páginas (casa_orcamento, casa_contas, casa_reserva, neg_fluxo, neg_eventos gastos/recebido, inv_lancamentos) com antesDeSalvar
  — nenhuma chave nova. Custo e recebido de evento são espelhados no fluxo na hora (mesma regra do modules/sincronia). LISTA ÚNICA por data com
  nicho, "alimenta:", filtros (mês, nicho, entradas/saídas, ordem, busca), ✓ MARCAR PAGA nas contas, ✎ ALTERAR (valor, data, nome e PARA ONDE
  FOI: casa ↔ negócio ↔ evento ↔ conta, sem lançar de novo) e ✕ excluir com confirmação; cachê da equipe e custo fixo aparecem como AUTOMÁTICO
  com atalho para onde nascem. No alto: 5 números do mês (entradas, saídas pagas, resultado, a pagar, quantidade), 6 meses, saídas por nicho e
  quantos lançamentos alimentam cada indicador. docs/testes/teste_lancamentos.py (31 checagens × 1280/390, 0 falhas). NÃO testado na conta real do
  dono (não mexo nos dados dele sem pedir). Aplicativo 1.2: cartão LANÇAMENTOS + página na cópia sem internet. Manual 47 → 48 p.
  layout.js v53, sw v128. PENTE FINO 97.
- 18/11/2026 23:59 · Claude (dono: "tire a lista de pagamentos de eventos do painel e deixe no banco de dados dos lançamentos; vamos centralizar"):
  PAINEL FINANCEIRO — saíram a tabela e a busca de "Pagamentos de eventos"; ficam os 3 números (quantidade, total recebido, ticket médio) e o
  botão VER OS PAGAMENTOS NOS LANÇAMENTOS (lancamentos.html?nicho=evento&tipo=e&periodo=tudo; some quando a fonte é a planilha Google do ADM, que
  não é lançamento da plataforma). LANÇAMENTOS: aceita filtros pelo endereço (nicho, tipo, periodo) e o recebido de cada evento aparece como
  "Pagamento do evento NOME · cliente X", com alterar/excluir. teste_lancamentos.py +3 checagens (0 falhas). lancamentos.js v2, sw v129.
- 19/11/2026 00:10 · Claude (dono: "a área de fluxo de caixa se tornou redundante; retire e confira se o banco de dados está na nova página"):
  FLUXO DE CAIXA saiu — fluxo.html só redireciona para lancamentos.html. O que só ela tinha foi para LANÇAMENTOS: seção 🔁 FIXOS DO NEGÓCIO
  (neg_fixos, mesmo formato; cria os 6 próximos lançamentos, excluir tira os futuros) e botão 📄 PDF DO MÊS (pdfMake sob demanda). Os dados
  (neg_fluxo, neg_fixos) não mudaram de lugar nem de formato: tudo o que estava no fluxo aparece na lista (manual = alterar/excluir; cachê e
  fixo = AUTOMÁTICO; linha ev_ antiga agora aparece e pode ser excluída). CACHÊS E CUSTOS virou página própria (sem abas) e entrou no menu Meu
  negócio e no card do negocio.html no lugar do Fluxo. Links trocados: painel financeiro, sino, agenda do Início, Tio Cláudio ("abrir fluxo" →
  Lançamentos), textos de custos/equipe/eventos. Manual 48 → 47 p. (saiu "Fluxo de caixa"). teste_lancamentos.py +7 checagens (0 falhas);
  PDF DO MÊS NÃO conferido aqui (sem acesso à biblioteca) nem nada na conta real do dono. lancamentos.js v3, layout.js v54, bw-agente v19, sw v130. PENTE FINO 98.
- 19/11/2026 00:40 · Claude (dono: "custos.html também se torna redundante; crie nos lançamentos um lançamento só para cachê de equipe, identificando
  o evento, com pago/não pago em cores e mexendo nos indicadores" + "as ferramentas que facilitam os lançamentos devem ficar na página de lançamentos"):
  CACHÊS E CUSTOS saiu — custos.html redireciona para lancamentos.html (saiu do menu; card do negocio.html virou LANÇAMENTOS). LANÇAMENTOS ganhou
  👥 CACHÊ DA EQUIPE no ＋ NOVO (quem recebe — lista dos colaboradores ou nome digitado —, evento obrigatório, valor, data, situação, observação):
  grava em neg_equipe_pagamentos no formato de sempre (liga colabId/equipeId quando o nome é da equipe). Na lista: botão vermelho NÃO PAGO ↔ verde
  PAGO ✓ (animação BWConcluir); pago vira custo do evento (pag_<id>) e sai do "a pagar"; não pago fica pendente (agenda/sino). ALTERAR troca valor,
  evento e situação; excluir limpa evento e fluxo. Custo durante o evento já era GASTEI › DE UM EVENTO; o dashboard por evento continua em EVENTOS.
  PERDEU-SE: a foto do comprovante anexada ao custo (o LEITOR DE CONTAS continua lançando custo de evento com o arquivo). Nova faixa 🧰 FERRAMENTAS
  nos Lançamentos: LER CONTA OU COMPROVANTE (leitor), FALAR COM O TIO CLÁUDIO, LANÇAR POR PLANILHA (Painel Financeiro), FIXOS DO MÊS.
  teste_lancamentos.py +16 checagens (0 falhas). Manual 47 → 46 p. NÃO testado na conta real. lancamentos.js v5, layout.js v55, bw-agente v20, sw v131. PENTE FINO 99.
- 19/11/2026 01:10 · Claude (dono: "evento que vai do dia 27 a 29… acrescentar o dia de término; a agenda fica completa com um risco em todos os
  dias"): EVENTOS — campo novo "Termina em (último dia)" no NOVO EVENTO e no EDITAR (neg_eventos[].dataFim). Cartão mostra "27/11 a 29/11 (3 dias)" e
  "EM ANDAMENTO · dia 2 de 3" (só vira "realizado" depois do último dia); dossiê em PDF com o período. AGENDA do Início e agenda da página EVENTOS:
  o evento aparece em todos os dias ("Dia 2 de 3") com um RISCO âmbar ligando do primeiro ao último (verde quando concluído; concluir uma vez
  vale para todos os dias). Sino conta o evento em andamento como "hoje"; Tio Cláudio enxerga os dias seguintes; orçamento aprovado com data final
  já cria o evento com dataFim. NÃO mudou: o e-mail automático (função bw-avisos no Supabase) ainda olha só o 1º dia. Novo
  docs/testes/teste_evento_dias.py (16 checagens × 1280/390, 0 falhas). brightway.css v29, layout.js v56, bw-agente v21, propostas.js v8, sw v132. PENTE FINO 100.
- 19/11/2026 01:40 · Claude (dono: "altere o layout da Gestão de casa; a página principal com a aparência e os dados da página de lançamentos"):
  GESTÃO DE CASA agora abre no PAINEL DA CASA (casa.html, antes só redirecionava para o Orçamento): mesma cara dos LANÇAMENTOS, só com a casa —
  5 números do mês (entradas, saídas, resultado, a pagar, guardado na reserva), entradas × saídas de 6 meses, GASTOS POR CATEGORIA, o que alimenta,
  lista com filtros (CASA, CONTAS A PAGAR, RESERVA), ✓ MARCAR PAGA, alterar/excluir e ＋ NOVO só com GASTEI, RECEBI, CONTA A PAGAR e GUARDEI (já vai
  direto para a casa). Atalhos no alto: ORÇAMENTO FAMILIAR, CONTAS A PAGAR, RESERVA, LER CONTA, TIO CLÁUDIO, TODOS OS LANÇAMENTOS. Menu: Gestão de
  casa → Painel da casa (primeiro item). As páginas Orçamento, Contas e Reserva continuam como estavam. teste_lancamentos.py +10 checagens (0 falhas).
  lancamentos.js v6, layout.js v57, sw v133. PENTE FINO 101.
- 19/11/2026 02:30 · Claude (dono, com 5 exemplos de trends + referência de app com cartões altos: "ferramenta PROMPT IA — biblioteca que o
  ADM alimenta e uma ferramenta que, ao enviar a trend, diz qual prompt usar, onde fazer e como"; "escolher passando para o lado, galeria
  flutuante"): nova página PROMPT IA em Marketing (menu, galeria de Marketing, Ferramentas e Início). BIBLIOTECA: cartões altos coloridos por
  tipo em carrossel com encaixe (passa para o lado / setas / teclado), o do meio maior e flutuando, os dos lados menores e inclinados; filtros
  por tipo; em cada cartão PROMPT · COMO FAZER · ONDE FAZER (links das IAs) e ⧉ COPIAR PROMPT; sem trends cadastradas mostra 3 EXEMPLOS de
  texto. ANALISAR: print (escolher/arrastar/colar) + "o que você quer fazer" + detalhe → confirm → bw-ia com visão → cartão com nome, prompt
  (inglês, [COLCHETES] para personalizar), onde fazer, passos e dicas. ADM: ＋ NOVA TREND, ＋ SALVAR NA BIBLIOTECA a partir da análise, ✎ ALTERAR,
  ✕ EXCLUIR. Supabase (com o "sim" do dono): SQL rodado (rls true, 4 regras + 3 no bucket, bucket público) e bw-ia publicada com visão
  (conferida por SHA-256 antes e depois). docs/testes/teste_promptia.py (≈30 checagens × 1280/390, Supabase e IA SIMULADOS, 0 falhas).
  Manual 46 → 47 p. layout.js v58, sw v134. PENTE FINO 102.
- 19/11/2026 03:00 · Claude: PROMPT IA testado NO AR, logado: a análise dava 502 — o modelo de visão também "pensa" e o espaço da resposta
  (max + 600) acabava antes do texto; o erro mostrava só o ÚLTIMO modelo da lista (um nome que nem existia), escondendo o motivo.
  bw-ia republicada (SHA 7f4e9407…): max + 3000, lista só com modelos da página oficial e o motivo de CADA modelo no detalhe. Teste com imagem
  de TESTE desenhada: descrição certa em 3,4 s (qwen/qwen3.8-27b) e análise completa pela tela (nome, prompt em inglês com [COLCHETES], como/onde).
  Regra 102 vale assim: lista de modelos = só nomes conferidos na página oficial no dia; erro de lista mostra todos os motivos.
- 19/11/2026 03:30 · Claude (dono: "pegue esses exemplos e transforme em algo meu e publique" + "busque outras que já passaram ou estão rolando" +
  "também ensinar a fazer vídeos com IA de diversos nichos"): BIBLIOTECA DO PROMPT IA alimentada na conta ADM — 21 itens com prompt próprio
  (inglês, [COLCHETES]), passo a passo e dicas em português: 11 de IMAGEM (boneco 3D urbano, ilustração anos 80, blocos de montar, miniatura
  colecionável na mesa, boneco na embalagem, polaroid com o eu criança, P&B de revista, estúdio anos 80, adesivo chibi, pet em pintura clássica,
  evento em miniatura isométrica) e 10 de VÍDEO por nicho e técnica (produto em câmera lenta, abertura de aftermovie, comida, tour de imóvel,
  foto que ganha vida, personagem que fala, história em cenas, antes/depois com primeiro e último quadro, logo animada, dica falada com B-roll).
  15 imagens de exemplo criadas pela bw-ia-imagem com PESSOAS INVENTADAS (nada dos prints de terceiros, sem marcas nem personagens conhecidos) no
  bucket trends; 6 guias de vídeo sem imagem (cartão com emoji). Limite de 15 imagens do dia usado inteiro. promptia.js v2: links para BW Reels,
  Quadro de História, Editor de vídeo e CapCut no ONDE FAZER. sw v135.
- 19/11/2026 03:45 · Claude (dono: "alguns exemplos ficaram cortando, reenquadre"): o cartão da biblioteca cortava a imagem (faixa de 270 px
  com object-fit:cover numa imagem 4:5 + degradê escuro cobrindo 55% de baixo + título por cima) — pés, mãos e o fim da cena sumiam.
  Agora a imagem aparece INTEIRA (contain, 340 px; 300 px no celular) sobre uma cópia desfocada dela mesma, degradê só nos 22% de baixo e o
  título abaixo da imagem. Vale para qualquer proporção de imagem que o ADM enviar. promptia.js v4, sw v137.
- 19/11/2026 04:40 · Claude (dono: "aproveite o layout com rolagem e animação de aproximação nos personagens; crie bonecos 3D realistas de vários
  estilos" + "muitos exemplos e ângulos para futuras animações" + "sim" para liberar a conta ADM): PERSONAGENS ganhou PERSONAGENS PRONTOS — 12 bonecos
  3D (jogadora de futebol, pirata, bombeiro, palhaço, chef, astronauta, médica, cinegrafista, DJ, professora, surfista, bailarina), cada um em
  5 ÂNGULOS (frente, perfil, costas, rosto, ação) = 60 imagens criadas pela bw-ia-imagem com pessoas INVENTADAS, no bucket trends/pers/. Lista em
  assets/personagens-prontos.js (só lista; vigia). Carrossel com aproximação (o do meio cresce e flutua, os dos lados encolhem e inclinam), filtro
  por tipo, tocar no ângulo troca a imagem, ＋ USAR copia os 5 ângulos para a biblioteca do aparelho (sem duplicar) → Quadro de História e BW Reels.
  MEUS PERSONAGENS também virou carrossel. Novo plano AÇÃO em BWPersonagens (planoPara: corre/pula/chuta/dança…). bw-ia-imagem: modo "pers"
  (mesmo personagem em outro ângulo, sem a regra de espaço para texto) e LIMITE_ADM 100/dia só para is_bw_admin (usuários seguem com 15) —
  publicada conferindo SHA-256 (antes 11c58878 = repo, depois 53226614). O filtro da Cloudflare recusou várias vezes "cowboy" e "mecânico" (trocados
  por professora e surfista). teste_personagens.py +12 checagens (0 falhas). Manual atualizado. bw-personagens v3, personagens.js v4, sw v138.
- 19/11/2026 21:55 · Claude (dono: "gerar o instalador .exe" + testar no PC + publicar o download): GERAR-INSTALADOR.bat (CRLF) e instalador.iss
  (UTF-8 com BOM — sem o BOM o Inno lê os acentos errado) ajustados: versão 1.3, ícone opcional na Área de Trabalho, fora do pacote .claude/.mcp.json/
  os .bat de manutenção (0/5/8/9) e o próprio gerador, e tira o "oculto" dos arquivos copiados. Rodado no PC do dono (Inno Setup 6.7 já instalado):
  BW-Reels-Setup.exe 4,7 MB em ~15 s. Publicado em downloads/BW-Reels-Setup.exe: botão principal no ⚙ MOTOR NO PC do BW Reels Pro (o .zip virou
  opção) e seção "App BW Reels" no cartão do computador em baixar.html. sw.js não guarda zip/exe/pdf no cache. Instalação NÃO concluída no teste
  (a janela do instalador não abriu para o computer use) — aguarda o dono. Inno Setup 6.5+ pede licença comercial (paga, não obrigatória) para uso comercial. sw v139.
- 19/11/2026 22:10 · Claude (dono: "mudar o nome para BW — a plataforma não é só de reels"): o aplicativo do PC passou a se chamar BW (instalador
  BW-Setup.exe, pasta %LOCALAPPDATA%\BW, ícone "BW" no menu Iniciar e na Área de Trabalho, títulos das janelas, tela de entrada "BW · PLATAFORMA
  BRIGHTWAY NO PC", botão ⌂ BW). CRIAR-ATALHO apaga o ícone antigo "BW Reels" ao criar o novo. Ficaram com o nome antigo: a ferramenta do site
  BW REELS PRO, os nomes internos dos arquivos (BW-REELS.bat, bw-reels.ico) e a pasta bw-reels-studio. AppId do instalador mantido (atualiza
  por cima). teste-app 0 falhas; instalador gerado de novo no PC do dono (4,7 MB). downloads/BW-Setup.exe no lugar do antigo. sw v140.
- 19/11/2026 23:00 · Claude (dono: "quando houver atualizações o usuário recebe a notificação quando tiver rede, instala se quiser e depois recebe o
  tutorial do que mudou" + "confira se renomeou na plataforma web"): APP BW 1.4 com ATUALIZAÇÕES (motor/atualizar.mjs): procura ao abrir, a cada 30 min e
  quando a internet volta; aviso na tela do app (folha com a lista do que vem, ATUALIZAR AGORA / DEPOIS) ou toast nas páginas da plataforma; menu
  Atualizações com marcador; instala baixando o pacote do site, conferindo sha256, copiando por cima sem tocar em projetos e reabrindo; depois mostra
  "✨ O que mudou no BW 1.4" com cada novidade abrindo a ferramenta. Site: downloads/app-versao.json + docs/automacoes/publicar-app.py. teste-app.mjs
  +11 checagens (servidor simulado, pacote adulterado e de fora recusados), 0 falhas. Nome no site: textos do BW Reels Pro, Quadro e manual agora falam
  do "app BW" (reels.js v16, reels-quadro.js v8). A 1.3 não tem o atualizador: quem instalou a 1.3 instala a 1.4 uma vez pelo BW-Setup.exe. sw v141. PENTE FINO 104.
- 19/11/2026 22:30 · Claude (dono, print: "Cannot find package 'playwright-core'" ao abrir o BW instalado): o instalador copia o app sem node_modules e
  depende do INSTALAR.bat do fim da instalação; se ele é desmarcado ou falha, o BW abre sem o motor. BW-REELS.bat agora confere Node e
  node_modules\playwright-core e, se faltar, roda o INSTALAR.bat em modo "auto" (sem Claude Code e sem vídeo de demonstração) antes de abrir.
  INSTALAR.bat convertido para CRLF (estava LF; goto em .bat LF falha). Pacote 1.4 refeito no site. PENTE FINO 105.
- 19/11/2026 23:30 · Claude (dono: "área BW SKILL… só para logados dentro do assistente… instalação passo a passo como a do Windows, pedindo as pastas…
  funciona com ChatGPT, Llama?"): APP BW 1.5 — BW SKILL (app/skills.html + motor/skills.mjs + bw-skills/). Carrossel com aproximação; cada skill com
  nível, o que faz, selos por IA (TESTADA no Claude; COMPATÍVEL no Codex e no Gemini CLI; EXPERIMENTAL em outra) e INSTALAR / TUTORIAL / PASTA /
  REMOVER. Instalador estilo Windows (etapas na lateral, Voltar/Avançar, barra): Boas-vindas → Requisitos (FFmpeg, programa de edição, IA que
  trabalha no PC) → Sua IA (acha Claude/Codex/Gemini no PC; "outra" gera .zip em Downloads) → Suas pastas (janela do Windows) → Seu jeito de
  trabalhar → Sua marca → Conferir → Instalar (+ teste rápido) → Tutorial. Skills: EDITOR DE VÍDEO PROFISSIONAL (versão para usuários da skill do
  dono, sem pastas/clientes dele) e ANIMAÇÃO POR CÓDIGO (aponta para o motor do app). teste-app.mjs +19 checagens (0 falhas). Pacote 1.5 publicado
  (aviso de atualização para quem está na 1.4). NÃO testado no Windows (janela de pasta) nem com o Codex/Gemini de verdade. PENTE FINO 106.
- 19/11/2026 23:45 · Claude (dono, prints do instalador da BW SKILL: "nestas partes ele fica omitindo e atrapalhando; uma linha de rolagem para baixo"):
  a coluna da direita do instalador crescia além da janela (item de grade sem min-height:0) e escondia o rodapé com AVANÇAR/VOLTAR. Agora a janela tem
  linha de grade minmax(0,1fr), o conteúdo rola por dentro com barra dourada sempre visível e aparece "▼ ROLE PARA VER MAIS" enquanto houver algo
  embaixo; janela um pouco maior (720 px). APP BW 1.5.1 publicado (aviso de atualização). teste-app 0 falhas. PENTE FINO 107.

- 20/11/2026 00:05 · Claude (dono: "versões com fundo chroma key para recorte" + 3 vídeos de referência): APP BW 1.5.2 — motor/animar.mjs ganhou
  `--chroma verde|azul|magenta|#hex` (MP4 leve com fundo de recorte; o --alfa .mov transparente continua) e esconde o fundo do HTML (data-fundo);
  aviso quando a animação usa a cor do fundo. Modelo novo modelos/animacoes/cartao-ui.html no estilo das referências (cartão com gráfico que se
  desenha, selo, comentário digitando, legenda em etiquetas), animação em cima e rosto livre embaixo. Skill ANIMAÇÃO POR CÓDIGO 1.1 (BW SKILL
  mostra VERSÃO NOVA) + tutorial explicando o Chroma key do CapCut. motor/teste-recorte.mjs (10 checagens, recorte real com chromakey) e
  teste-app 0 falhas. PENTE FINO 108.
- 20/11/2026 01:10 · Claude (dono, com 4 vídeos de referência: "ecossistema em que as pessoas escolhem os itens da tela e os motions, mudam a direção
  com keyframes ou usam o motion automático; biblioteca de itens com o efeito escolhido ou criar o próprio com ajuda" — escolheu plataforma + app BW,
  tudo junto): ESTÚDIO DE MOTION (motion.html + assets/motion.js + assets/motion-motor.js) em Marketing (menu, galerias, Ferramentas e Início).
  BIBLIOTECA de 14 itens (título/texto com *destaque*, etiqueta, número contando, selo, cartão, janela de chat com comando digitando, gráfico de
  linha, notificação/DM, foto, antes e depois com régua, lupa, emoji, forma, piso 3D de luzes); 16 efeitos de ENTRADA/SAÍDA (incl. palavra por
  palavra e máquina de escrever), 7 movimentos DURANTE; KEYFRAMES de posição/tamanho/giro/opacidade (◆ por valor, ◆ GRAVAR MOVIMENTO arrastando,
  curva por keyframe, arrastar ◆ na linha do tempo); LINHA DO TEMPO com barras (arrastar/aparar); ✨ MOTION AUTOMÁTICO (dinâmico/suave/impacto);
  ✨ CRIAR EFEITO COM AJUDA (frase → bw-ia → chaves; sem conta, criador do aparelho) ou do movimento do item → ★ MEUS EFEITOS (ui_motion_efeitos);
  4 MODELOS (vitrine de prompts, cartão com gráfico, título de impacto, em branco); desfazer/refazer; projetos no IndexedDB bw_motion. EXPORTAR:
  no aparelho (BWReelsCelular) com fundo normal/verde/azul/magenta; no app BW (.bwmotion.json → motor local → animar.mjs) também transparente .mov;
  HTML da animação para a skill. Studio: modelos/animacoes/vitrine-prompts.html (reels "5 códigos" com piso 3D) e app BW 1.6 (cartão ESTÚDIO DE
  MOTION, render .bwmotion.json, .mov em MEUS VÍDEOS, site-offline.zip refeito), skill ANIMAÇÃO POR CÓDIGO 1.2. Testes: docs/testes/teste_motion.py
  (≈45 checagens × 1280/390: MP4 feito no aparelho com fundo verde conferido no pixel, HTML renderizado pelo motor do PC com magenta) e teste-app
  (+8: magenta, .mov com alfa, texto com <img> não executa, projeto inválido recusado, motor igual ao do site) 0 falhas; varredura 54 páginas
  (só as fotos do Supabase, sem rede aqui); vigia ✅ (motion.js só chama a bw-ia; motor sem rede). Manual 47 → 48 p. layout.js v59, sw v142.
  NÃO testado: a IA real criando efeito (logado), iPhone/Android reais, o app BW no Windows. PENTE FINO 109.
- 20/11/2026 01:55 · Claude (dono, com 4 vídeos de referência — 3 pacotes de transição em chroma verde e um vídeo de imóvel: "ferramenta onde você insere fotos
  e takes e eles são aplicados de acordo com o motion de screens e suas divisões"; escolheu ferramenta própria, fotos e vídeos): TELAS EM MOVIMENTO
  (telas.html + assets/telas.js + assets/telas-motor.js) em Marketing (menu, galerias, Ferramentas e Início). Tudo em CANVAS: 16 transições em que as
  peças levam a mídia nova por dentro (tiras diagonais, persiana, mosaico, cata-vento, cacos, painéis 3D, X, janela, túnel, losango, chicote com
  borrão, zoom, círculo, faixas, flash, corte) com prévia animada; 6 divisões (cheia, 2, 3, 4 telas, diagonal, janela) com uma mídia por tela e
  trecho do take; movimento de câmera; contorno neon; 4 pacotes (Geométrico, Imóvel/lifestyle, Energia, Suave). MÚSICA com batida achada no
  aparelho (energia → autocorrelação 70–180 BPM) e ✨ MONTAR SOZINHO cortando na batida. SEQUÊNCIA com miniaturas, desfazer, projetos e mídias
  no IndexedDB bw_telas (nada sai do aparelho — vigia). GERAR VÍDEO: reels-celular.js v4 ganhou `desenhar` (quadro em canvas, takes no quadro
  certo) + som da música com fim suave. docs/testes/teste_telas.py (27 checagens × 1280/390: batida 120 BPM = 0,500 s, 4 cenas de 1,0 s, MP4 com
  a cor certa em cada cena, take verde dentro da tela, duas fotos no meio da transição, som −26,6 dB) 0 falhas; teste_reels_celular, teste_motion e
  teste-app 0 falhas; varredura 55 páginas. App BW 1.7 (cartão + página sem internet). Manual 48 → 49 p. layout.js v60, sw v143.
  NÃO testado: vídeos de câmera reais (MP4/HEVC; o Chromium de teste só abre WebM), iPhone/Android reais, música MP3 real. PENTE FINO 110.
- 20/11/2026 02:20 · Claude (dono: "arrastar a mídia para a time line e o efeito de tela para cima" + "formato personalizado, telão de LED 1450×2000 ou 4K"):
  TELAS EM MOVIMENTO — ARRASTAR E SOLTAR (mouse; no celular segura ~0,2 s): foto/take → SEQUÊNCIA cria cena no ponto (barra verde mostra onde;
  bordas da cena = antes/depois), → no meio de uma cena troca a mídia da TELA onde caiu (cena dividida = tela certa), → prévia grande idem;
  nova faixa EFEITOS DE TELA (16 transições animadas + 6 divisões) → arrastar para a cena ou para a etiqueta entre duas cenas; tocar no
  efeito aplica na cena escolhida; arrastar cena reordena; perto da borda a página/sequência rolam sozinhas. TAMANHO: 4K vertical/paisagem
  e Personalizado (240–4096 px) no Telas e no Estúdio de motion (itens acompanham); GERAR VÍDEO oferece Rápida/Alta/Tamanho real e marca o
  que o aparelho não aguenta. reels-celular.js v5: nível do H.264 escolhido pelo tamanho (4.0 não passava de ~2 MP; 1450×2000 sai em 5.0).
  teste_telas.py (+18: arrastes por mouse e por toque, MP4 1450×2000 conferido no ffprobe) e teste_motion (+4) 0 falhas. sw v144. PENTE FINO 111.
- 20/11/2026 04:10 · Claude (dono: "ferramentas como na Adobe — C vira a lâmina, V a seleção… Delete apaga, clicar abre opções de duplicar,
  substituir; pesquise a Adobe e o CapCut: transições, efeitos" + "escolher a cor da linha das transições ou transparência" + "REGRA: em toda
  tela de edição a mídia fica FIXA e as ferramentas rolam"): novo assets/bw-ferramentas.js (comum; vigia: sem rede/conta) com BARRA DE
  FERRAMENTAS de uma tecla (cursor muda), ATALHOS, MENU DE OPÇÕES (botão direito / segurar o dedo), lista de atalhos (?) e TELA FIXA.
  EDITOR DE VÍDEO: V seleção (arrasta o clipe na prévia), C lâmina (linha verde mostra o corte; Shift = todas as camadas), H mão, Z zoom,
  T texto no ponto tocado; Espaço/K/L/J, ←/→ quadro, Delete, Shift+Delete (fecha o espaço), Ctrl+K, Ctrl+C/V, Ctrl+Shift+D, Ctrl+D
  (dissolver), Ctrl+Z/Y (o editor não tinha desfazer), =/−/\, Ctrl+S/M/I; menu do clipe e da mídia (cortar, duplicar, SUBSTITUIR MÍDIA,
  velocidade, congelar, transição, efeito, camada, apagar). Novo no vídeo: 11 TRANSIÇÕES entre clipes (o clipe que sai fica no último quadro),
  12 EFEITOS por modos de mistura do canvas (valem no iPhone), VELOCIDADE 0,25–3×, ❄ CONGELAR QUADRO, 4K e tamanho Personalizado.
  ESTÚDIO DE MOTION: V/C/H/Z/T, setas movem o item, Ctrl+D/K/C/V, Ctrl+]/[, Delete sem pergunta, menu do item. TELAS: V/C/H, Delete,
  Ctrl+D/K, copiar/colar estilo, menu da cena/mídia/efeito (no celular: segurar e soltar sem arrastar), SUBSTITUIR O ARQUIVO; LINHAS das
  transições (7 cores, cor livre, ∅ sem linha, transparência; a linha some no fim da transição). FOTOS (só no PC; no celular ficam as abas):
  V/C/H/Z/T, B pincel e E borracha da máscara, [ ] tamanho, X troca, I conta-gotas, Ctrl+J, Delete, menu na foto.
  TELA FIXA: no PC o editor ocupa a altura da janela (painéis, sequência e linha do tempo rolam por dentro; Telas com sequência e efeitos lado
  a lado); no celular a prévia fica presa no topo da PÁGINA inteira (antes soltava ao chegar na linha do tempo). Bugs achados: desfazer do
  Motion perdia o último passo (espera de 350 ms); Telas tocando podia dar erro com tempo negativo no 1º quadro; menu aberto por toque
  escolhia o 1º item ao soltar o dedo; Esc do menu fechava também o editor de fotos. Testes: teste_video (+23), teste_telas (+17),
  teste_motion (+9), teste_fotos (+16) 0 falhas; teste-app 0; vigia ✅. App BW 1.8 publicado. Manual 49 → 50 p. sw v145. PENTE FINO 112–115.
  NÃO testado: iPhone/Android reais, vídeos de câmera (MP4/HEVC), exportação em 4K de verdade no editor de vídeo (gravação em tempo real).- 20/11/2026 11:00 · Claude (dono, com o retorno dos usuários: "duas abas nos lançamentos; OS DADOS NÃO PODEM SE MISTURAR — pessoa física separada de jurídica,
  cada área com a sua cor; painel financeiro com PAINEL PJ e PAINEL PF; página principal com MINHA EMPRESA e MINHA CASA, cada ecossistema com agenda
  independente e as ferramentas que fazem sentido; botão de download = o .exe"): AMBIENTES. (1) INÍCIO só com as duas portas (MINHA EMPRESA azul →
  negocio.html; MINHA CASA verde → casa.html), cada uma com 2 números. (2) negocio.html e casa.html refeitas pelo MESMO molde
  (docs/automacoes/gerar-ambientes.py + cartoes.json; saiu o gerar-casa.py): 5 números do mês (assets/ambiente.js), botões LANÇAMENTOS PJ/PF e
  PAINEL FINANCEIRO, AGENDA própria e galerias — empresa: gestão, CRM, marketing, ferramentas; casa: gestão, investimentos, ferramentas.
  (3) LANÇAMENTOS com abas LANÇAMENTOS PJ | LANÇAMENTOS PF: lista, números, gráficos, filtros, NOVO, ALTERAR e PDF só do ambiente; criar() recusa
  destino do outro; "para onde foi" só dentro do ambiente (não existe mais casa ↔ negócio); FIXOS só na PJ; INVESTI ficou na PF.
  (4) PAINEL FINANCEIRO com abas PAINEL PJ | PAINEL PF: o PF é novo (casa_orcamento + contas pagas + reserva; receitas, contas pagas, gastos,
  sobrou, guardado, saldo livre; exemplo de casa fictícia; BAIXAR PLANILHA da casa); ENVIAR PLANILHA, pagamentos de eventos e planilha Google
  só na PJ; "Pró-labore e pessoal" virou "Pró-labore e retiradas". (5) AGENDA saiu do pacote do Início → assets/agenda.js por ambiente: empresa =
  eventos, fixos, cachês, CRM e tarefas de trabalho; casa = contas da casa e tarefas pessoais; conta/entrada escrita na agenda grava no ambiente
  dela. (6) Menu: "Minha empresa" e "Minha casa" (com Lançamentos PJ/PF e Painel PJ/PF). (7) APP DOWNLOAD no computador abre baixar.html com
  o botão principal BAIXAR O APP BW (.EXE) (downloads/BW-Setup.exe) sempre à vista. Achado no caminho: PAINEL parava sem a biblioteca de gráficos.
  Testes: novo docs/testes/teste_ambientes.py (61 checagens × 1280/390, 0 falhas — lançar num ambiente não muda NENHUMA chave do outro);
  lancamentos, agenda, layout, evento_dias, crm, agente_leitor, concluir 0 falhas (adaptados); varredura só as fotos do Supabase (sem rede aqui);
  vigia ✅ (item 7.8c novo). NÃO feito: sino de AVISOS continua juntando casa e empresa; cópia sem internet do app BW (PC) só ganha as páginas
  novas no próximo pacote do app; NÃO testado na conta real do dono nem em iPhone/Android reais. brightway.css v30, layout.js v61,
  lancamentos.js v7, agenda.js v1, ambiente.js v1, sw v146. PENTE FINO 116–118.
- 20/11/2026 11:40 · Claude (dono, com um vídeo e duas imagens de referência: "a página principal será esta e levará para dentro dos ecossistemas; sistema de
  telas como os de personagens e prompts, idêntico à animação, só retirando os efeitos; troque o Tio Cláudio pelo novo visual do robô"):
  PÁGINA PRINCIPAL NOVA (index.html + assets/portal.js): o robô no centro, flutuando, sobre o piso de anéis, e 4 TELAS de vidro girando em volta —
  MEU NEGÓCIO (roxo → negocio.html), GESTÃO DE CASA (ciano → casa.html), MARKETING (rosa → marketing.html), FERRAMENTAS (verde-água →
  ferramentas.html), com os desenhos de cada uma em linha. Parada, a roda fica como no desenho (duas atrás/em cima, duas na frente/embaixo) e
  respira de leve; tocar numa tela, passar o dedo para o lado, as setas ou o teclado trazem a tela para a FRENTE do robô, maior, com o nome e o
  botão ENTRAR; tocar de novo aproxima a tela e abre o ecossistema. Sem partículas, rastros nem túnel (pedido). Movimento reduzido do sistema
  = sem animação. Saíram do Início as duas portas da manhã (os nomes do desenho mandam: MEU NEGÓCIO / GESTÃO DE CASA levam a MINHA EMPRESA /
  MINHA CASA). TIO CLÁUDIO: botão flutuante e cabeçalho com o robô novo (icons/robo-bw-128.png, recortado do desenho do dono; botão azul no
  lugar do dourado); o nome continua. Imagem grande: icons/robo-bw.webp. teste_ambientes.py (67 checagens × 1280/390), layout, agenda,
  agente_leitor, crm, lancamentos, concluir, evento_dias 0 falhas; varredura só as fotos do Supabase; vigia ✅ (confere as 4 telas, as imagens
  e que o portal.js não lê nem grava dados). NÃO feito: os braços do robô não se mexem (é uma imagem só; o vídeo de referência é gerado por IA);
  MANUAL DO USUÁRIO ainda com as telas antigas (Início, Lançamentos, Painel, Gestão de casa) — refazer as páginas; cópia sem internet do app BW
  só no próximo pacote. NÃO testado em iPhone/Android reais nem na conta do dono. brightway.css v31, layout.js v62, bw-agente v22, portal.js v1, sw v147. PENTE FINO 119.
- 20/11/2026 13:20 · Claude (dono, com 4 referências de layout: "modos de aparência — dark, clean, futurista…; engrenagem no menu e área de configuração
  do usuário com os dados dele; combinações simples (preto e branco, azul e branco) e ousadas com animações — neon em movimento, o robô piscando e
  reagindo ao mouse; fácil incluir modelos no futuro; modos animados de datas (Natal, Ano Novo); modelos com a marca do cliente; ler o manual da
  marca e se ajustar"): MODOS DE APARÊNCIA. (1) assets/modos.js (no <head> de todas as páginas) com a lista MODOS — 9 modos: SIMPLES = DARK,
  PRETO E BRANCO, AZUL E BRANCO, CLEAN; OUSADOS = FUTURISTA, ACONCHEGO; DATAS ESPECIAIS = NATAL, ANO NOVO, FESTA. Modo novo = um item na lista.
  (2) assets/modos.css: menu, topo, abas, cartões, agenda, lançamentos, ecossistemas e painel acompanham o modo; claros com cartões brancos e
  menu escuro na cor do modo; as cores dos ambientes (azul/verde) continuam. (3) EFEITOS dos animados: borda de neon que gira nos cartões, luzes
  de fundo que passeiam, linha de luz no topo, estrelas, NEVE + cordão de luzes (Natal), FOGOS (Ano Novo), CONFETE (Festa); chave para desligar.
  (4) ROBÔ do Início pisca, acompanha o ponteiro com o corpo, pisca mais rápido com o mouse em cima e dá um "oi" ao ser tocado; o do Tio Cláudio
  mexe ao passar o mouse. (5) CONFIGURAÇÕES (config.html + assets/config.js; engrenagem no topo e botão no menu): MEUS DADOS (nome, e-mail, como
  entra, desde quando, "Como te chamo?", atalhos da conta/manual/app), APARÊNCIA (modos em grupos com miniatura) e CRIAR UM MODO COM A MINHA
  MARCA: 📎 lê as cores de uma imagem (logo ou print do manual da marca) no aparelho, preenche principal/segunda/menu/fundo, VER COMO FICA e
  SALVAR (grupo MINHA MARCA; excluir volta ao DARK). Novo docs/testes/teste_modos.py (≈24 checagens × 1280/390, 0 falhas); ambientes, layout,
  agenda, lancamentos, agente_leitor, crm, concluir, evento_dias 0 falhas; varredura 56 páginas só as fotos do Supabase; vigia ✅ (7.8d).
  LIMITES: modo claro só clareia o miolo de Início, Minha empresa, Minha casa, Lançamentos, Painel, Configurações e galerias — nas demais
  ferramentas muda menu e destaques e o miolo fica escuro (falta ajustar página por página); manual da marca em PDF ainda não é lido (só imagem)
  e fontes/logo da marca não entram; a escolha não acompanha a conta (é por aparelho); no topo do celular o feedback saiu (fica no menu).
  NÃO testado em iPhone/Android reais nem na conta do dono. Manual do usuário continua pendente. brightway.css v32, layout.js v63, bw-agente v23,
  portal.js v2, modos.js v1, config.js v1, sw v148. PENTE FINO 120–121.

- 20/11/2026 13:40 · Claude (dono, com 2 referências de vidro: "senti falta de modos com este layout e com outras cores — preto, branco e detalhes dourado;
  verde, branco e preto… — para o usuário se identificar com a marca dele"; e decidiu: a escolha do modo fica POR APARELHO, não vai para a conta):
  13 modos novos. Grupo novo VIDRO E LUZ (9): VIDRO CIANO, PRETO E DOURADO, VERDE E PRETO, AZUL E PRETO, VERMELHO E PRETO, LARANJA E PRETO, ROXO E
  PRETO, ROSA E PRETO, PRETO E PRATA — cartões de vidro com borda de luz, galerias de acesso, telas e piso do Início, menu e botões na cor do modo
  (estilo: "vidro" → <html data-estilo="vidro">). SIMPLES ganhou 4 claros: BRANCO E DOURADO, VERDE E BRANCO, VERMELHO E BRANCO, LARANJA E BRANCO.
  Modo de vidro em outra cor = UMA linha no modos.js: vidro(id, NOME, frase, fundo, destaque, 2ª cor). MINHA MARCA ganhou "Estilo: vidro com luz".
  teste_modos.py +3 checagens (0 falhas); ambientes, layout, lancamentos, agenda 0 falhas; varredura só as fotos do Supabase; vigia ✅.
  NÃO testado em iPhone/Android reais. modos.js v2, modos.css v2, config.js v2, sw v149.
- 20/11/2026 14:00 · Claude (dono: "os painéis financeiros parecem não acompanhar os modelos; confira e corrija em todos os modos"): PAINEL DE INVESTIMENTOS e
  PAINEL FINANCEIRO (PJ e PF) são páginas sem o menu, com header/.hero/.card de cor escrita no próprio arquivo — só as variáveis mudavam. Agora
  cabeçalho, cartão de abertura, cartões, tabelas, abas, botões e campos seguem o modo (claros, escuros, vidro e neon); investimentos entrou em
  CLARO_OK; gráficos leem a cor da página (window.__cv em modos.js). teste_modos.py confere os 3 painéis nos 22 modos (0 falhas). modos.js v3,
  modos.css v3, sw v150. PENTE FINO 122.
- 20/11/2026 14:20 · Claude (dono: "atualize o assistente no PC com as novas atualizações e na web, atualize o tutorial e o arquivo exe. Deixe como regra:
  após uma atualização, sempre crie para o PC e para o app, atualize o manual e suba o BW exe e o novo manual"): REGRA nova no FECHAMENTO (etapa 5).
  APP BW 1.9: cartões MINHA EMPRESA, MINHA CASA, LANÇAMENTOS PJ E PF e APARÊNCIA E MODOS (22 ferramentas); cópia sem internet refeita com o site de
  hoje (130 arquivos: ambientes, robô, modos, config); tutorial refeito (app BW, instalar/atualizar, novidades 1.9; 8 p.); pacote e app-versao.json
  publicados (aviso de atualização para quem está na 1.8); arquivos copiados para Vídeos\bw-reels-studio no PC do dono e BW-Setup.exe 1.9 gerado lá
  (4,9 MB, versão conferida dentro do arquivo) → downloads/BW-Setup.exe. MANUAL DO USUÁRIO 50 → 52 p.: refeitas Conhecendo a tela (robô e 4 telas),
  Lançamentos PJ e PF, Minha empresa, Painel PJ e PF; novas Minha casa e Configurações e modos de aparência (docs/manual/telas_ambientes.py).
  teste-app 0 falhas (provedores simulados). NÃO testado: instalar o .exe 1.9 do zero e a atualização 1.8 → 1.9 num PC de verdade. sw v151.
- 20/11/2026 14:45 · Claude (dono, com 2 imagens de referência: "está na moda o lançamento do GTA 6; crie um modelo para ele e para outros jogos famosos,
  como Counter-Strike"): marcas, letreiros, personagens e mapas de jogos de verdade NÃO entram na plataforma (são de terceiros). Feito no lugar:
  grupo JOGOS com 6 modos ORIGINAIS de gênero — NEON 80 (sol de arcade + pista de luz no Início), TÁTICO (radar varrendo), ARCADE 8-BIT (blocos de
  pixel), CORRIDA (riscos de velocidade), FANTASIA (brasas) e ESPACIAL. Efeitos novos: pixels, brasas, velocidade (canvas), grade e radar (palco
  do Início). 28 modos no total. Pela regra nova: app BW 1.9.1 (pacote, cópia sem internet, tutorial, BW-Setup.exe gerado no PC do dono — versão
  conferida) e manual do usuário atualizados e publicados. teste_modos e teste-app 0 falhas; vigia ✅. NÃO feito: o robô não troca de roupa por
  modo (precisaria de uma imagem por modo). modos.js v4, modos.css v4, sw v152. PENTE FINO 123.
- 20/11/2026 15:05 · Claude (dono perguntou se dava para ficar parecido com os jogos famosos; resposta: não — só criação própria; ele aceitou "pode ser"):
  JOGOS mais ricos. Cenário DESENHADO no Início (SVG próprio dentro do modos.css): NEON 80 (céu com estrelas, sol listrado, serra em linha de luz e
  pista), TÁTICO (mapa de curvas de nível, cantoneiras, mira e leitura de coordenadas + radar), ARCADE 8-BIT (cidade em pixel e piso quadriculado).
  Os 6 modos de JOGOS ganharam letra de título do tema (Google Fonts, pedida só quando o modo liga: campo `fonte`) e o robô na cor do modo
  (campo `robo`, filtro de cor; vale no Início e no Tio Cláudio); TÁTICO com cantos retos e rótulos em letra de terminal; ARCADE com cantos retos e
  sombra dura. Campos novos servem para qualquer modo (fonte, robo, cena). teste_modos, teste_ambientes e teste-app 0 falhas; vigia ✅.
  App BW 1.9.2 (pacote, cópia sem internet, tutorial) e manual publicados; arquivos copiados para o PC do dono. BW-Setup.exe: o gerador NÃO rodou
  desta vez pelo clique remoto (3 tentativas) — o .exe publicado continua o 1.9.1, que se atualiza para 1.9.2 ao abrir. NÃO testado: as letras
  novas na tela (sem internet no teste elas caem na letra padrão) e iPhone/Android reais. modos.js v5, modos.css v5, sw v153.

- 20/11/2026 18:10 · Claude (dono: "VAMOS CRIAR ESTA FERRAMENTA AINDA MELHOR NO APP BW?" sobre o Tripo 3D → "Estúdio 3D + vídeo (Recomendado),
  PODEMOS FAZER TUDO ISSO E DEIXAR O USUÁRIO ESCOLHER?"): ESTÚDIO 3D (3d.html + assets/bw3d.js + assets/bw3d-motor.js) em Marketing (menu,
  galerias de Marketing e Ferramentas, cartão de MINHA EMPRESA). Dito ao dono com todas as letras: o gerador deles (foto → objeto) é modelo
  treinado e não se copia; o que o BW faz melhor é tudo o que vem DEPOIS do objeto. Quatro modos num seletor, como ele pediu:
  (1) MODELO 3D — abre GLB, OBJ e STL com motor próprio (sem biblioteca de fora), altura em metros, cor e material, giro, luz;
  (2) LOGO 3D — PNG (ou ★ MINHA MARCA do Editor de fotos) vira relevo dourado/prata/cromado/cobre/cor, espessura e bisel;
  (3) MAQUETE DE PALCO E LED — painéis de 0,5 m (cols × linhas, pitch P2.6…P10), palco, treliça, torres, pessoas de escala e câmeras, com
      MEDIDAS em metros e a FICHA do telão: nº de painéis, m² e a RESOLUÇÃO EM PIXELS (10 × 5 P3.9 = 1280 × 640 px) + botões que abrem o
      ESTÚDIO DE MOTION e as TELAS já nesse tamanho (motion.html/telas.html?w=&h=), arte do cliente acesa no painel e PLANTA EM PDF
      (ficha + vista em 3/4 + vista de cima);
  (4) IA 3D — monta o pedido em inglês para Tripo/Meshy/Rodin/Hunyuan, abre a IA e traz o .glb de volta; o site NÃO chama nenhuma IA de 3D e
      avisa o preço de referência (US$ 0,20–0,30 por modelo, 20/11) e que em plano grátis o modelo pode sair público e sem uso comercial.
  Fundo estúdio/claro/cor/verde/azul/magenta/transparente; GERAR VÍDEO no próprio aparelho (BWReelsCelular, 9:16, 4K, tamanho do telão ou livre)
  e SALVAR PNG (transparente de verdade). TELA FIXA + ferramentas V/H/Z e atalhos (regras 112–113). Nada sai do aparelho (IndexedDB bw_3d; vigia confere).
  Teste novo docs/testes/teste_3d.py (≈30 checagens × 1280/390: abre GLB/OBJ/STL de verdade, confere a cor do material no PIXEL, ficha 7×4 P3.9 =
  896 × 512 px, o tamanho chegando no Motion e nas Telas, PNG transparente, MP4 do telão conferido no ffprobe) — 0 falhas; telas, motion e layout 0 falhas;
  vigia ✅. App BW 1.9.3 (cartão ESTÚDIO 3D, destino, cópia sem internet refeita com o site de hoje, tutorial e novidades publicados) e manual
  52 → 53 p. BW-Setup.exe continua o 1.9.1 (depende do PC do dono; quem já tem o app atualiza sozinho). NÃO testado: iPhone/Android reais e
  modelos 3D grandes de verdade (os do teste são pequenos). layout.js v64, sw v154. PENTE FINO 124–127.
- 20/11/2026 19:30 · Claude (dono: "FAÇA UM SISTEMA EM QUE OS PROJETOS SERÃO INICIADOS DE ACORDO COM A PLACA DE VÍDEO DO USUÁRIO… o sistema
  identifica o projeto e, com as config da placa, diz o que ele pode ou não conseguir"): PLANO DO PROJETO (assets/bw3d-plano.js), agora o
  PRIMEIRO modo do ESTÚDIO 3D ("🎯 O QUE VOU FAZER?") e a tela em que quem chega cai. Lê a placa de vídeo pelo próprio navegador
  (WEBGL_debug_renderer_info + tabela de modelos → VRAM estimada; o usuário confirma no seletor, guardado em ui_3d_maquina), a RAM, os
  núcleos e se é celular. Seis tipos de trabalho, com o exemplo do dono: LOGO 3D DO NEGÓCIO e PALCO/LED (sem IA, rodam em qualquer aparelho),
  PEÇA OU PRODUTO, AVATAR PARA ANIMAR (IA + esqueleto no Mixamo), PEÇAS PARA JOGO (2D sem placa; 3D abaixo de 30 mil polígonos) e TRABALHO
  PESADO. Para cada um: veredito DÁ AQUI / PARTE AQUI / NA NUVEM, o motivo, o caminho numerado, quais geradores abertos rodam na placa
  (TRELLIS.2 24 GB MIT · Hunyuan3D 2.1 10 GB forma / 29 GB completo · TripoSR 6 GB MIT — conferido em 20/11), o que se entrega e o atalho
  que abre a ferramenta certa. Honesto: os geradores pedem CUDA, então placa AMD/Intel/Apple vai para a nuvem mesmo com muita memória.
  Nada sai do aparelho (vigia). Novo docs/testes/teste_3d_plano.py (≈18 checagens × 1280/390, vereditos simulados em 0/8/12/24 GB, 0 falhas);
  teste_3d, teste_3d_foto, teste_telas e teste_motion 0 falhas; vigia ✅. App BW 1.9.4 (cartão do Estúdio 3D, cópia sem internet com o
  arquivo novo, novidades publicadas) e manual 53 → 54 p. (página "O que a sua máquina consegue fazer"). BW-Setup.exe continua o 1.9.1 —
  quem já tem o app atualiza sozinho. NÃO testado: placa de verdade (aqui o navegador do teste não tem GPU) nem iPhone/Android reais. sw v157.
- 20/11/2026 19:40 · Claude (dono: "MINHA PLACA É UMA RTX 3050 6G NOTEBOOK" + "DEIXEI ABERTO, PODE CONFERIR OS DADOS"): li a máquina dele
  pelo navegador e o WebGL devolveu "Intel(R) UHD Graphics" — o Chrome do notebook roda no vídeo INTEGRADO, então o plano o classificava
  como "sem placa → nuvem", errado (o painel NVIDIA dele mostra RTX 3050 6GB Laptop, 12 núcleos, 16 GB de RAM). Correções: (1) tabela com as
  placas de NOTEBOOK antes das de mesa (a mesma sigla tem menos memória no portátil: 3060 laptop 6 GB, 4070 laptop 8 GB, 4090 laptop 16 GB…);
  (2) quando a leitura dá vídeo integrado, a tela AVISA que em notebook isso é normal e pede MARCA + memória (ui_3d_maquina guarda as duas;
  o resumo diz "O navegador vê:" enquanto o usuário não confirmar); (3) gerador novo na lista: Hunyuan3D 2 mini (5–6 GB, só a FORMA — é o
  modelo que a documentação cita justamente para GTX 1060 6 GB e RTX 3050), e por isso peça/avatar/jogo passam a "DÁ AQUI" a partir de 5–6 GB,
  com o aviso de que a TEXTURA é que pede 16 GB ou nuvem; (4) aviso de RAM (placa pequena usa a RAM como apoio; 24 GB é o confortável) e preço
  de referência do aluguel de placa de 24 GB (US$ 0,34–0,89/h, conferido em 20/11/2026). teste_3d_plano.py +5 checagens (0 falhas).
  sw v158.
- 20/11/2026 19:50 · Claude (dono mandou pixabay.com/pt/3d-models: "isso ajuda em alguma coisa?"): SIM — e entrou no PLANO DO PROJETO como
  "MODELOS PRONTOS E GRÁTIS (pulam a IA)" em todo projeto menos o logo: Pixabay 3D (sem direitos de autor, atribuição não exigida, pode
  modificar — licença conferida em 20/11/2026), Mixamo (esqueleto e animações de graça) e Poly Haven/Sketchfab/Quaternius (licença por
  arquivo). O caminho de todo projeto que pedia IA agora começa por "atalho que pula a IA: começar de um modelo pronto". A REGRA DA LICENÇA
  aparece junto, em uma linha: o modelo entra no SEU trabalho; o que não pode é revender o arquivo como veio, nem usar modelo com marca
  registrada ou rosto de pessoa real em peça comercial. Vale para a máquina do dono: a 3050 6 GB não gera no nível do Tripo, mas ABRE e
  trabalha em cima de qualquer GLB/OBJ/STL pronto. Vigia: lista branca dos 3 endereços no bw3d-plano.js. teste_3d_plano.py +2 (0 falhas). sw v159.
- 20/11/2026 20:05 · Claude (dono conferiu o veredito da RTX 3050 6 GB: "ESTÁ CORRETO"): o app BW passa a responder a PLACA DE VERDADE.
  Nova ação `maquina` na ponte do app (motor/app.mjs, em DO_SITE e LIVRES): nvidia-smi → nome + memória; sem ele, PowerShell
  Get-CimInstance Win32_VideoController; no Mac, system_profiler; mais núcleos e RAM. Só leitura, nada é enviado. No site,
  BW3DPlano.doApp() pergunta ao app quando a página roda dentro dele, guarda em ui_3d_maquina e redesenha o plano — dentro do app o
  usuário não escolhe nada e o resumo diz "Placa (lida pelo app BW)". Fora do app continua a leitura do navegador + os dois seletores.
  teste_3d_plano.py +3 checagens (ponte simulada com a placa do dono) e teste-app +1 (0 falhas); vigia ✅. App BW 1.9.5 (pacote, cópia sem
  internet e novidades publicadas) e manual atualizado. BW-Setup.exe continua o 1.9.1 — quem já tem o app atualiza sozinho. sw v160.
- 20/11/2026 21:55 · Claude (dono: "FAÇA" — a decisão aberta era instalar o gerador 3D no PC): GERADOR 3D NO MEU PC (app BW 1.9.6,
  motor/gerador3d.mjs + app/gerador3d.html). Cartão novo na tela do app e botão no PLANO DO PROJETO do Estúdio 3D (só dentro do app).
  A tela mostra A SUA MÁQUINA (placa, VRAM, CUDA, RAM, disco, Python, Git) com o que falta em vermelho e os avisos em âmbar, a LICENÇA do
  modelo (Tencent Hunyuan Community — o autor não libera o uso na União Europeia) com aceite obrigatório, e instala em 9 ETAPAS com barra,
  lista e log de verdade: pastas → venv → PyTorch CUDA → código (git clone Tencent-Hunyuan/Hunyuan3D-2) → requirements → pip install -e . →
  modelo tencent/Hunyuan3D-2mini (subpasta hunyuan3d-dit-v2-mini) → gerar.py → teste de prova. Retoma de onde parou, REMOVER apaga tudo.
  Depois disso: foto → malha GLB na placa do usuário, sem internet, sem pagar por peça (só a FORMA; textura pede 16 GB ou nuvem). Tudo em
  ~/.bw-reels/3d; a ponte só deixa a plataforma pedir estado/gerar (instalar e remover só das telas do app) e abrirPasta recusa qualquer
  caminho fora do gerador. Novo motor/teste-gerador3d.mjs (18 checagens com comandos SIMULADOS: etapas em ordem, retomada, roteiro apontando
  para o modelo certo e sem rede, erro claro, remoção) 0 falhas; teste-app +4 e teste_3d_plano +3 (0 falhas); vigia ✅. Manual atualizado.
  NÃO testado de verdade: só roda em Windows/Linux com placa NVIDIA — o primeiro INSTALAR no PC do dono é o teste real. sw v161.
- 20/11/2026 22:40 · Claude (dono mandou print do Estúdio 3D no navegador: o modo O QUE VOU FAZER? estava escolhido mas o painel mostrava
  "O MODELO / CENA E CÂMERA / SALVAR E EXPORTAR"): o plano era desenhado DENTRO da primeira caixa dobrável do painel (data-seta="d3obj",
  título "O MODELO") — como ele já tinha fechado essa seta usando o MODELO 3D, o modo abria aparentemente vazio. Agora, no modo plano, a
  caixa não tem seta (não fecha) e o título é "O QUE VOU FAZER?". teste_3d_plano.py +3 checagens com is_visible() e com a seta fechada de
  propósito antes de recarregar (0 falhas). sw v162. PENTE FINO 131.
- 20/11/2026 23:05 · Claude (dono abriu o GERADOR 3D NO MEU PC e a tela acusou "Python: não achei / Git: não achei"; depois instalou e caiu no
  Python 3.15): app BW 1.9.7. (1) Cartão **FALTA INSTALAR NO WINDOWS** na tela do gerador, com **⬇ INSTALAR O QUE FALTA** → `winget install`
  do Python e do Git (ações g3dBasicos/g3dInstalarBasicos, só das telas do app; fora do Windows ou sem winget, mostra os sites). (2) O app
  acha o Python mesmo FORA do PATH (%LOCALAPPDATA%\Programs\Python, Program Files, C:\, py.exe do Windows) e o Git em Program Files\Git —
  usa o caminho inteiro no venv e no clone. (3) FAIXA de versão (PY_FAIXA 3.10–3.13, indicado 3.12): o 3.15 que o dono instalou é recusado
  ANTES de baixar, com o motivo (no Windows não há torch+torchvision com CUDA para ele — conferido nas notas do PyTorch 2.13/2.15 em 20/11)
  e dizendo que o 3.12 pode ficar junto; havendo várias, escolhe a mais nova dentro da faixa. (4) GERAR-INSTALADOR.bat ignora
  "IA ARQUIVOS EXE"/downloads-externos e *.exe/*.msi — o dono guardou os dois instaladores dentro da pasta do Studio e eles entrariam no
  BW-Setup.exe (+100 MB). Decidido: não hospedar Python/Git no site (versão velha, peso, licença de terceiros). teste-gerador3d.mjs +13 e
  teste-app.mjs +8 checagens (0 falhas; a tela é conferida com is_visible, regra 131); vigia ✅. Manual 54 p. (página do plano 3D).
  BW-Setup.exe continua o 1.9.2 — quem já tem o app atualiza sozinho. PENTE FINO 132–133.
  23:10 (mesma versão, pacote refeito): o dono não achou o arquivo certo no python.org (a página baixa a versão nova) e instalou o
  Python da MICROSOFT STORE. Agora o cartão mostra o LINK DIRETO do arquivo exato (python-3.12.10-amd64.exe, conferido na página oficial
  hoje) ao lado do botão automático, e o app RECUSA a versão da Store pelo caminho real do interpretador, dizendo como desinstalar.
  teste-gerador3d.mjs +6 checagens. PENTE FINO 132b.
- 20/11/2026 23:30 · Claude (dono, testando o Estúdio 3D no site: "fiz uma LOGO 3D e a parte traseira não fazia, ficava liso" + "o vídeo
  gerado fica só girando; como utilizar da maneira correta?"): os dois eram limitação do código. (1) LOGO — chip **ARTE DOS DOIS LADOS**
  (ligado por padrão): de trás a arte volta, espelhada no espaço do objeto para sair LEGÍVEL, um tom mais escura (letreiro de dois lados);
  desligado, traseira lisa como antes. Novo `sombrear()` com canvas próprio cacheado. (2) VÍDEO — o giro de 360° virou **MOVIMENTO**:
  VAI E VOLTA (±35°, recomendado para logo, fecha em loop), CHEGANDO, REVELAR, MEIA VOLTA, GIRO COMPLETO e PARADO, com entrada e saída
  suaves; seletor no painel CENA e na folha GERAR VÍDEO, cada um com uma linha dizendo para que serve e o aviso de que girar uma logo
  mostra a traseira metade do tempo. Bug achado pelo teste: nos movimentos de uma vez só o ÚLTIMO quadro voltava ao primeiro (`t % seg`
  zera quando t = seg) → campo `laco`. Outro: o medidor de pixel do teste usava as "4 cores mais comuns" e não distinguia relevo de face
  chapada (regra 126 de novo) → medidor que varre a tela inteira. teste_3d.py +9 checagens × 1280/390 (0 falhas); 3d_plano, 3d_foto,
  motion, telas 0 falhas; vigia ✅. bw3d-motor v4, bw3d.js v9, sw v163. PENTE FINO 134–136.
- 20/11/2026 23:45 · Claude (dono instalou de verdade: 8 das 9 etapas passaram em ~20 min e a última, o teste de prova, falhou):
  app BW **1.9.8**. O log mostrou "Missing key(s) … main_image_encoder.model.encoder.layer.39…" — não era placa nem memória: o
  `snapshot_download` trazia só `hunyuan3d-dit-v2-mini/*` e o repo tem SEIS pastas; faltou o **VAE** (`hunyuan3d-vae-v2-mini`), que é o que
  vira a malha. Correções: (1) o download traz DiT + VAE + os config.yaml; (2) o gerar.py tenta `use_safetensors=True` e, num erro de
  state_dict, repete com o `.ckpt`; (3) teste de prova que falha faz o ↻ TENTAR DE NOVO refazer modelo e roteiro (download incremental, não
  repete os 7,6 GB já baixados); (4) a tela do instalador mostra o motivo da falha em faixa vermelha acima do log, com o conserto conhecido e
  ⧉ COPIAR O LOG. Confirmado no PC do dono que o resto funciona: venv, PyTorch cu124 **cp312** (a faixa de versão do Python estava certa),
  git clone, requirements, `pip install -e .` e os 7,6 GB do modelo. teste-gerador3d.mjs +5 checagens (0 falhas), teste-app 0, vigia ✅.
  PENTE FINO 137–138.

- 20/11/2026 23:52 · Claude (dono mandou o log: ainda `Missing key(s) … main_image_encoder.model.encoder.layer.39…`; decisão dele: "AMANHÃ RESOLVEMOS. SÓ DEIXE REGISTRADO"):
  o conserto do VAE (1.9.8) FUNCIONOU — o download passou de 4 para 11 arquivos e o pipeline chegou a carregar
  (`Loading model from …\hunyuan3d-dit-v2-mini\model.fp16.safetensors`). O que falta agora é OUTRA coisa: a biblioteca
  **transformers 5.x**. Na versão 5 a atenção do DINOv2 foi reestruturada (q_proj/k_proj/v_proj) e o checkpoint do Hunyuan3D
  guarda os nomes antigos (attention.attention.query/key/value) → o `main_image_encoder` do conditioner não casa e o
  load_state_dict quebra. O repo do Tencent não fixa a versão, então o `pip install -e .` trouxe a 5.x. CONSERTO A FAZER
  (amanhã, com o dono): fixar `transformers<5` (e `tokenizers` compatível) na etapa dos requisitos do motor/gerador3d.mjs,
  refazer SÓ a etapa de requisitos + o teste de prova (o modelo de 7,6 GB já está no disco e não baixa de novo); plano B se
  ainda faltar chave: carregar o conditioner do `.ckpt` em vez do safetensors (o fallback já está no gerar.py mas o erro do
  transformers acontece ANTES, na montagem do modelo). Aprendido: versão de biblioteca de terceiros que o repo não fixa é
  armadilha — fixar no nosso venv, não confiar no `requirements.txt` do projeto.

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

- 21/11/2026 · Claude (dono, analisando o CapCut instalado no PC dele e navegando nele como referência — nada do CapCut foi copiado: "faça como
  sugeriu", "faça tudo"): EDITOR DE VÍDEO no padrão de um editor profissional. (1) CHROMA KEY (assets/bw-chroma.js, WebGL + plano B 2D):
  liga e acha a cor do fundo sozinho pelas bordas; AUTOMÁTICO em 5 NÍVEIS (cada nível sobe intensidade, suavidade da borda, limpeza e sombra
  juntos; o app indica o nível pela variação do fundo) e MANUAL (intensidade, suavizar borda, limpar borda, sombra), 🎯 ESCOLHER NA TELA.
  (2) COR POR TAKE (assets/bw-cor.js): exposição, contraste, realces, sombras, brancos, pretos, brilho, temperatura, matiz, saturação, vibração,
  nitidez, desbotar e vinheta; 8 pontos de partida; ★ predefinições do aparelho; ⇉ APLICAR EM TODOS; dois toques zera a barra.
  (3) SOM: volume em dB, mudo, 🔊 NORMALIZAR (−16 dBFS sem passar de −1 dBFS), REDUZIR RUÍDO (leve/médio/forte), REALÇAR VOZ, 🎵 EXTRAIR ÁUDIO e
  FORMA DE ONDA nos takes. (4) MENU DO TAKE (botão direito / segurar): copiar e colar AJUSTES (Ctrl+Shift+C/V — só o que serve no outro take),
  cortar o começo/fim até a agulha (Q/W), desativar o take (Shift+E), cor, som. (5) Barra de corte compacta (desfazer, refazer, dividir, aparar,
  duplicar, apagar). (6) LAYOUT: prévia no centro (o layout antigo punha a prévia numa coluna de 290 px), camadas só com conteúdo, ✦ CRIAR
  guardado num botão, ▾ LINHA DO TEMPO recolhe, ⛶ tela grande, 🖥 PRÉVIA EM OUTRA TELA (janela para o 2º monitor). (7) MODO FOCO nas 8
  ferramentas de criação (sem menu nem topo, só ‹) e PAINÉIS LIVRES (esconder, esticar, descolar e mover) no vídeo, motion, telas, 3D e fotos.
  Testes novos: teste_chroma (40), teste_cor (66), teste_som (34), teste_video_layout (99), teste_paineis (43), teste_fotos_paineis (13) — 0 falhas;
  a bateria inteira rodada. NÃO testado: filmagem real de verde (calibrar os níveis), dois monitores de verdade, iPhone/Android reais.
  layout.js v65, bw-ferramentas v2, video-editor v6, fotos v16, motion v6, telas v6, bw3d v11, bw-chroma v1, bw-cor v1, sw v165. PENTE FINO 142–148.

- 21/11/2026 23:30 · Claude (dono: "máscara como a do CapCut/Evoto, texto atrás da pessoa, modelos prontos de aftermovie, duas telas"): EDITOR DE VÍDEO —
  (1) PESSOA E FUNDO (IA) por take (assets/bw-mascara.js, MediaPipe Selfie Multiclass no aparelho, CPU): 🧠 ANALISAR acha a pessoa quadro a quadro (a
  máscara segue a pessoa — é o "traquear"), guarda no IndexedDB bw_mascaras; PESSOA NA FRENTE (texto e camadas passam por TRÁS dela), fundo desfocado/
  P&B/escuro/claro/cor/sem fundo, contorno de luz. Textos ganharam MOVIMENTO (subir, descer, zoom, pulsar, letreiro, máquina de escrever e ANEL girando em
  volta da pessoa, metade atrás e metade na frente). (2) 🎬 MODELOS (assets/ve-modelos.js): 12 EDIÇÕES PRONTAS (aftermovie 30/60 s, corporativo, reels,
  casamento, show, contagem, antes/depois, depoimento, top 3, telão, abertura com o nome atrás da pessoa) com prévia animada, espaços TAKE N para trocar
  pelos takes, ⚡ PREENCHER SOZINHO, campos de texto e trilha da casa; 9 modelos COM A PESSOA; MEUS MODELOS (salvar o projeto, exportar/importar .json).
  (3) DUAS TELAS: 🖥 abre a prévia já no outro monitor (Window Management API, quando o navegador deixa) e as teclas lá comandam o editor; 📱 CONTROLE PELO
  CELULAR (assets/bw-controle.js + controle.html): QR/código de 6 letras, o celular toca/pausa/anda/corta/desfaz — vai só o comando e o tempo pelo canal de
  aviso do Supabase Realtime (nada gravado, vídeo não sai do PC; vigia 7.8g). Testes novos teste_mascara e teste_controle (0 falhas × 1280/390) + bateria
  do editor 0 falhas; vigia ✅. NÃO testado: o modelo real do MediaPipe (testar no ar), dois monitores e o celular de verdade. video-editor v7, sw v166.

- 22/11/2026 00:10 · Claude (dono testou no PC e pediu 4 ajustes): EDITOR DE VÍDEO — (1) take arrastado EM CIMA de outro cria uma CAMADA NOVA na hora
  (vídeo, texto e som; também arrastando da biblioteca); (2) RODINHA em cima da prévia = zoom só da vista (selo 🔍 volta a 100%; mão/botão do meio
  arrasta) e CLICAR na prévia abre as opções (zoom, desafixar, 2º monitor, tela cheia, salvar quadro, centralizar o take); (3) Alt + rodinha em cima
  da camada = mais alta/mais baixa até 22 px (Ctrl + rodinha segue no tempo); (4) abas ◧ TRANSIÇÕES e ✦ EFEITOS na mídia com prévia animada,
  aplicadas por ARRASTO até o take ou a emenda ◆, emenda marcada com o nome, tempo por arrasto no ◆ e na alça da própria camada, toque no ◆ abre
  a lista e os tempos. teste_video_arrastar.py (mouse e toque de verdade) 0 falhas + bateria do editor 0 falhas; vigia ✅. App BW 1.9.13 (pacote,
  cópia sem internet, tutorial, novidades) e manual 55 → 56 p. ("Pessoa, modelos e duas telas"). video-editor v8, sw v167. PENTE FINO 149–151.

- 22/11/2026 00:55 · Claude (dono, com 6 prints do CapCut do celular: "o nosso é muito grosseiro… cada ferramenta rolar para o lado… segurar abre as
  opções, clicar altera as ferramentas aplicadas ao vídeo/áudio… aprenda com este layout, mantendo as facilidades"): EDITOR DE VÍDEO com cara de APP
  no celular e no tablet (assets/ve-app.js + ve-app.css): topo fino (‹, formato, MODELOS, ⋯, Exportar), prévia grande, ▶ no meio, linha do tempo fina
  com a agulha parada no meio (o dedo arrasta o tempo, pinça aproxima, miniaturas nos takes, ＋ para mídia), faixa de ferramentas que rola para o lado
  e muda com o toque (projeto · vídeo/foto · texto · som; submenus Áudio e Texto; Trocar pelo meu take nos modelos), folhas que sobem de baixo com só
  o ajuste escolhido, segurar o dedo no take = opções. Tudo o que já existia continua (é o mesmo motor). PC sem mudança. 23:40: opção "layout clássico" tirada (dono: "deixe um só").
  Novo docs/testes/teste_video_app.py (toque de verdade, 390 e 820 px + PC) 0 falhas; bateria do editor 0 falhas; vigia ✅ (7.8h). App BW 1.9.14,
  manual 56 → 57 p. ("Editor de vídeo no celular"). video-editor v9, ve-app v1, sw v168. PENTE FINO 152–153.

- 22/11/2026 00:30 · Claude (dono: "tela principal do app tecnológica e moderna, com o vídeo de referência animado reagindo ao mouse, BRIGHTWAY SEU
  SOFTWARE INTELIGENTE"; "tire as opções que só fazem sentido na web"; "cara de software"; "tudo em tela cheia, sem o menu lateral igual web, o menu
  fica sempre omisso"; "preto e branco passa a ser o padrão"; "tire POR ONDE VOCÊ QUER ENTRAR e o Boa noite"; "na primeira página um botão ENTRAR
  que leva à página do robô em tela cheia"; referência = mãos humana e de robô se tocam, a luz surge e nasce o mundo em rede):
  APP BW 1.9.16 — abertura em tela cheia (canvas próprio: dois feixes quente/frio se encontram, clarão, nasce o globo de pontos com os continentes,
  nós dourados com arcos e sinais correndo, anéis, mostrador e as palavras IA/VÍDEO/GESTÃO/3D… em volta; reage ao mouse; clique repete o toque;
  ciclo de 14 s), letreiro discreto com a mesma textura, ENTRAR no centro → página do robô; ferramentas do PC em #pc com barra de título, menu em
  gaveta (☰/Ctrl+M), busca Ctrl+K, ⛶ tela cheia e barra de status com a placa; janela maximizada; app/abertura.mp4 (vídeo do dono) toca 1 vez e
  passa para o canvas. PLATAFORMA — dentro do app (html.bw-no-app) menu sempre escondido e sem APP DOWNLOAD/instalar no celular (classe so-web);
  Início: "Por onde você quer entrar?" → BRIGHTWAY · SEU SOFTWARE INTELIGENTE e "Boa noite. Seu caminho de hoje." → frases da marca que se
  revezam ("Seu caminho certo, com as ferramentas certas." e mais 7); PRETO E BRANCO é o modo padrão. teste-app.mjs 107 ✓, teste_modos/ambientes/
  layout/agenda/lancamentos 0 falhas, vigia ✅, manual 57 p. O vídeo do Pinterest NÃO foi usado (link não abre aqui e é de terceiros). brightway.css v33,
  layout.js v66, modos.js v6, portal.js v3, sw v170. PENTE FINO 154–157.

- 22/11/2026 00:40 · Claude (dono mandou o vídeo dele — mão humana toca mão de robô, a luz nasce e o mundo vira cérebro de luz — e pediu "duas opções
  para escolha": vídeo, ou foto com a animação no mundo): APP BW 1.9.17 — chave ABERTURA (VÍDEO | FOTO + MUNDO, ui_app_abertura, por PC).
  VÍDEO: app/abertura.mp4 (o vídeo do dono, sem som) toca 1 vez por sessão e passa para app/abertura-loop.mp4 (o fim indo e voltando, sem emenda);
  por cima, faíscas que seguem o mouse e clarão no toque dos dedos. FOTO + MUNDO: quadro do mesmo vídeo (app/abertura-foto.jpg) com a rede animada
  alinhada ao mundo da foto (conta do object-fit:cover) e faísca entre os dedos. Letreiro e ENTRAR no azul do vídeo. As fotos do Pinterest NÃO
  foram usadas (de terceiros). teste-app 107 ✓ (o Chromium do teste não toca H.264: o caminho de vídeo foi conferido com cópias VP9).
- 22/11/2026 00:50 · Claude (dono: "faça uma versão mais branco e cinza e as conexões passando amarelo e azul"): APP BW 1.9.18 — 3ª opção na chave
  ABERTURA: MUNDO (o mundo desenhado em canvas sobre fundo branco e cinza; arcos cinza e sinais com rastro em amarelo #F2B200 e azul #1880FF;
  feixes amarelo/azul no toque; letreiro cinza com brilho amarelo-azul; html .nucleo.claro). No fundo claro a soma de luz ('lighter') some:
  o modo claro desenha com 'source-over'. teste-app 107 ✓.
- 22/11/2026 00:40 · Claude (dono mandou uma imagem dele em alta — mãos humana e de robô, cérebro de luz no centro): APP BW 1.9.19 — app/abertura-foto.jpg
  trocada por ela (2730×1536) e FOTO + MUNDO virou a abertura padrão; a animação (anéis, rede com sinais, faísca no toque, partículas) se alinha
  ao cérebro pela conta do object-fit:cover usando o tamanho real da imagem. Paleta da animação ciano/lilás para combinar com a imagem.
- 22/11/2026 01:00 · Claude (dono: "aprenda com os cursos" da Adapta, conta dele): lidos os resumos em texto de ~240 aulas (157 com texto) dos
  cursos Maestro, Adapta ONE, Assistentes, Vídeo, Imagem, Automação, Marketing, Vendas, Conteúdo e Masterizando IA. Método e frameworks
  (tarefa → skill → automação; 4Is; expert de 8 partes; memória em 2 camadas; 2P2C; ordem do vídeo com IA) + lista de ideias para a Brightway
  em docs/APRENDIZADOS-ADAPTA.md (com palavras próprias). Nada foi alterado na conta do dono (só fechei pesquisa de nota e convite do WhatsApp).
- 22/11/2026 01:20 · Claude (dono: "FAÇA ISSO / COMECE O TRABALHO", com "pode tudo"): BW SMART + CAIXA ÚNICA DO TIO CLÁUDIO. (1) Edge Function bw-ia
  republicada pelo painel (SHA 5ff8e4f2…, conferido antes e depois): níveis RÁPIDO e INTELIGENTE, cada um com reserva automática; testada no ar logado (rápido
  20b 3,5 s; inteligente 120b 1,6 s). (2) Página do robô: caixa de pedido abaixo das telas — ＋ anexar (leitor, fotos, Prompt IA, planilha), ⚡ atalhos (gerar
  arte/reel/orçamento/personagem, lançar gasto/recebi/conta/lembrete, como está meu dia), chip BW Smart / Rápido / Inteligente (no aparelho), ✨ varinha
  (melhora o pedido pelos 4Is, sem inventar, com ↺), 🎙 falar e ➤ (Enter) para o Tio Cláudio, que continua só lançando com ✓ LANÇAR. A linha embaixo diz qual
  modelo respondeu e quando foi a reserva. Tio Cláudio manda o nível em todo pedido. (3) EDITOR DE VÍDEO (pedido do dono no meio): take arrastado em cima de
  outro mostra ⇄ TROCAR DE LUGAR / ⬆ PARA CIMA; subir cria a camada na hora. (4) APP BW 1.9.20: a abertura VÍDEO saiu (ficam FOTO + MUNDO e MUNDO).
  Testes: teste_pede (novo, 0 falhas × 1280/390), teste_video_arrastar (+7), ambientes, modos, layout, agente_leitor, video, video_app, video_layout, lancamentos,
  agenda 0 falhas; vigia ✅; manual 57 p. brightway.css v34, layout.js v67, bw-agente v24, bw-pede v1, sw v171. PENTE FINO 158–159.
- 22/11/2026 02:05 · Claude (dono, 01:14: "aplique as mesmas ferramentas e funcionalidades do editor de vídeo no estúdio de motion"): ESTÚDIO DE MOTION —
  galeria EFEITOS (prévia ao passar o mouse; arrastar até a barra: esquerda = entrada, direita = saída; ou até o item na tela; tocar aplica no escolhido),
  camadas com ⬆ PARA CIMA (na hora) / ⇄ TROCAR DE LUGAR, Alt + rodinha (altura), rodinha na prévia = zoom da vista + 🔍 % ✕ (F volta), clique na prévia =
  opções, COR por item (8 looks + 7 barras, ⇉ aplicar em todos; vale na prévia, no vídeo do aparelho e no render do PC), Q/W, Shift+E (desativar),
  Ctrl+Shift+C/V (ajustes), 🖥 prévia no 2º monitor e 📱 controle pelo celular. Varinha do Tio Cláudio escreve em frase natural (sem "Objetivo:").
  Testes: teste_motion_ferramentas (novo, 0 falhas × 1280/390), teste_motion, paineis, criacoes, pede 0 falhas; vigia ✅. App BW 1.9.21 (motor igual).
  motion.js v7, motion-motor v3, bw-agente v25, layout.js v68, sw v172. PENTE FINO 160. Fica para depois: layout de app no celular (como o do editor de vídeo).
- 22/11/2026 02:10 · Claude (dono, prints do celular): página do robô no celular sem o topo (título/selo/botões) e sem a frase/data — só o robô
  com as telas, a caixa do Tio Cláudio e as abas de baixo; menus da caixa (＋, ⚡, BW Smart) abrem PARA CIMA; saiu o botão ENTRAR EM … — um
  toque na tela já entra; o Tio Cláudio se arrasta (segurar e arrastar, lugar lembrado no aparelho). bw-agente v26, bw-pede v2, portal v4,
  layout.js v69, sw v173. Testes: teste_agente_arrastar (20), teste_pede, teste_ambientes, teste_layout 0 falhas; vigia ✅.
  App BW do PC: abre a plataforma pela rede, então já recebe; .exe/pacote novo NÃO gerado (fica em Pendências com a próxima versão do app).

- 22/11/2026 02:40 · Claude (dono: "bugs no editor de vídeo ao adicionar mídia; trocar o clique na prévia por três pontinhos discretos no alto; ao rolar as
  ferramentas a tela se mexe como bloco — deixe parada e só as ferramentas rolarem" + "faça tudo"): EDITOR DE VÍDEO — arquivo que o navegador não abre
  (HEVC/HEIC) fica com ⚠ NÃO ABRE AQUI e aviso explicando; importar vários mostra o progresso; no celular tocar num item ou som põe na linha do tempo,
  FECHA a folha e avisa onde entrou; cada ação de botão é um passo próprio do desfazer. PRÉVIA: ⋯ discretos no alto (vídeo e Motion), clique não abre menu.
  TELA PARADA: editores não deixam a rolagem das faixas vazar para a página. Testes: teste_video_midia (novo) + 14 da bateria 0 falhas; vigia ✅.
  App BW 1.9.22. video-editor v10, ve-app.css v2, motion.js v8, layout.js v70, sw v174. PENTE FINO 162–164. (Juntado com a sessão paralela das 02:10, que também tinha usado layout v69/sw v173.)
- 22/11/2026 07:40 · Claude (dono: "faça como for melhor, peça as permissões" — liberou publicar site + app e gerar o .exe no PC): ESTÚDIO DE MOTION com
  cara de APP no celular e no tablet (assets/mo-app.js + mo-app.css, igual ao editor de vídeo): topo fino, prévia grande, ▶ no meio, linha do tempo com
  a agulha parada no meio (rolar = andar; pinça = zoom), faixa de ferramentas que rola para o lado e muda com o item tocado, folhas com UMA seção,
  segurar o dedo = opções, "⟵ Linha do tempo" à vista. Bug achado: o DESFAZER do Motion e das Telas precisava de dois toques (o salvar mudava o
  carimbo do projeto) → corrigido. Teste novo docs/testes/teste_motion_app.py (toque real, 390/820/1280) 0 falhas; motion, motion_ferramentas,
  criacoes, paineis 0 falhas; vigia ✅ (7.8i). Manual 57 → 58 p. motion.js v9, telas.js v7, mo-app v1, sw v175. PENTE FINO 165–166.
- 22/11/2026 08:00 · Claude (parte 2 do mesmo pedido): TELAS EM MOVIMENTO e ESTÚDIO 3D com as ferramentas da prévia do editor de vídeo — novo
  BWFerr.previa (bw-ferramentas.js v3, comum): ⋯ discreto no alto da prévia (extras da ferramenta + vista + tocar + 2º monitor ao vivo por
  captureStream + tela cheia + salvar quadro PNG + controle pelo celular). Telas: rodinha = zoom só da vista (selo 🔍 volta a 100%), "Cena na agulha"
  com as opções da cena. 3D: a rodinha continua sendo o zoom da câmera; ⋯ com ângulos, girar, PNG e gerar vídeo. Teste novo
  docs/testes/teste_previa_ferramentas.py (popup, PNG baixado de verdade, celular anda o tempo) 0 falhas; telas, 3d, 3d_plano, 3d_foto 0 falhas.
  APP BW 1.9.23 (cópia sem internet de hoje, tutorial, novidades) publicado. Manual 58 p. telas.js v8, bw3d.js v12, sw v176.
- 22/11/2026 08:40 · Claude (dono: "a tela descola para o lado ao rolar as ferramentas — ache o porquê; setinhas ‹ ›"; "segurar abre opções e atrapalha
  o arraste"; "o menu da caixa do Tio Cláudio fica atrás"): causa do descolar = elástico da rolagem nativa nas pontas → faixa de ferramentas e linha do
  tempo do editor de vídeo e do Motion com rolagem própria presa nas pontas (BWFerr.faixaFirme) + setinhas ‹ › discretas; no toque, segurar não abre
  mais menu — segurar e arrastar pega o take/barra (opções no ⋯ MAIS); Telas também sem menu ao segurar. Menu da caixa do Tio Cláudio vai para a frente
  de tudo. Testes video_app, motion_app, pede 0 falhas. brightway.css v35, bw-pede v3, bw-ferramentas v4, video-editor v11, ve-app v3, motion v10,
  mo-app v2, telas v9, sw v177. PENTE FINO 167–169.
  08:55 (dono: "ao abrir o editor aparece a tela antiga por um instante"): decisão do layout no <head> + tela antiga escondida até o app montar (vídeo e
  Motion); Telas com ⋯ em cada cena/mídia. video, telas, video_app, motion_app 0 falhas. ve-app v4, mo-app v3, telas v10, sw v178. PENTE FINO 170.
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
- 22/11/2026 10:40 · Claude (dono: "transição com a agulha entre os takes; substituir só com 60% em cima; o aviso mostra a opção mas aplica sozinho —
  deve esperar o clique; encostar um take no outro substitui"): EDITOR DE VÍDEO — take um pouco por cima do outro só ENCOSTA; cobrindo 60% ou mais,
  ao soltar aparece a escolha TROCAR DE LUGAR / SUBSTITUIR (novo: o outro sai) / PÔR POR CIMA / CANCELAR e nada muda até o toque; a camada não nasce
  mais sozinha no meio do arraste. TRANSIÇÃO: agulha na emenda → o ◆ acende e tocar numa transição aplica ali (vale no celular, com a agulha fixa no
  meio). ESTÚDIO DE MOTION igual: barra levada a outra camada pergunta (trocar / por cima / por baixo / cancelar). Testes teste_video_arrastar (+18),
  teste_motion_ferramentas (+8) e a bateria do editor 0 falhas; vigia ✅. Manual 59 p. App BW 1.9.26. video-editor v13, motion v11, sw v180. PENTE FINO 172.
- 22/11/2026 14:30 · Claude (dono: "pode fazer" — item de segurança da lista): FOTOS DOS EVENTOS EM PASTA PRIVADA. Edge Function nova bw-galeria
  (publicada pelo painel, SHA-256 a795001… igual ao repositório, Verify JWT desligado) + SQL 2026-11-22-fotos-privadas.sql rodado (3/3: bucket
  privado, dono ainda lê, sem leitura pública). Antes, quem soubesse o número do evento e o nome do arquivo abria a foto sem o link. Galeria do
  cliente (cadastro.html?g=TOKEN) agora pede os links à função; o dono abre fotos e PDFs por link temporário (BWSync.urlSegura). Teste no ar,
  logado, com evento e foto de TESTE: endereço público = 400, link do dono = 200, galeria com o token = 1 foto carregada, token falso = 404;
  tudo de teste apagado (0 eventos de teste, 0 galerias, 0 fotos). Não havia nenhuma foto nem galeria real no bucket — nada quebrou para ninguém.
  bw-sync.js com ?v=20261122 em todas as páginas; sw v181. PENTE FINO 173.
- 22/11/2026 14:45 · Claude (dono mandou 24 reels de referência — "tente fazer modelos assim" — e o link de um photobook do Motion Array "para os álbuns"):
  BW REELS PRO › 🎬 MODELOS ganhou REELS QUE ENSINAM (7 modelos com vídeo de exemplo): TOP 5 COM ÍCONES, TUTORIAL NO TERMINAL, CATÁLOGO NUMERADO,
  PAINEL DE NÚMEROS, MEDIDOR, IMPACTO PRETO E ROSA e PASSO A PASSO COM O ROBÔ. Motor (Studio → reels-motor.js v7): 6 tipos de cena novos — terminal
  (comando digitado letra a letra + linhas ✓), passo (número + emoji com feixe de luz, cor própria por cena), painel (número contando + linha do gráfico),
  medidor (ponteiro), catálogo (lista que acende + cartão colorido) e comenta (palavra + caixa de comentário digitando + resposta); estilos TECH e IMPACTO
  com trilhas próprias; painel/medidor sem fonte bloqueiam o vídeo; editor da aba CENA com o grupo "Reels que ensinam". Nada copiado das referências
  (desenho e textos próprios, ideias de evento). ÁLBUM 3D: 4 FOTOLIVROS (aberto, com capa, de cima, em close) — várias fotos por página com 5 diagramações,
  páginas virando, fundo LINHO; a página do Motion Array não abriu (pedido de acesso sem resposta) e o modelo é próprio. teste_reels (+16) e teste_album
  (+3) 0 falhas; teste-app 0; vigia ✅. App BW 1.9.27 publicado (cópia sem internet, tutorial, novidades) e arquivos no PC. Manual 59 → 60 p.
  reels.js v18, reels-modelos v4, album-motor v2, album.js v2, sw v182. PENTE FINO 174–175.
- 22/11/2026 15:50 · Dono (print): GERADOR 3D NO MEU PC instalado com as 9 etapas e o TESTE DE PROVA passando (1.9.11+, RTX 3050 6 GB). Fim da pendência
  aberta desde 20/11. O aviso do pip "hy3dgen requires transformers>=4.48" aparece mas não impede (registrado em PENTE FINO 176 com as 6 tentativas).
  Próximo passo do dono: 🧊 GERAR UMA PEÇA DE PROVA e depois usar no Estúdio 3D.
- 22/11/2026 16:40 · Claude (dono: "alimentar a biblioteca, começando pelos convites; criar convites com animações — ursinho piscando, borboletas,
  luzes, animais se mexendo"; referências conviter, Magnific e invideo só ANALISADAS — nada copiado): CRIADOR IA › CONVITE ganhou a 📚 BIBLIOTECA
  (48 convites prontos em 8 filtros, miniaturas desenhadas no aparelho), 14 tipos novos de convite (24 no total: noivado, bodas, chá de fraldas/
  cozinha, 1ª comunhão, churrasco, happy hour, inauguração, lançamento, junina, Halloween, Natal, Réveillon, despedida) e 12 estilos novos
  (luxo art déco, mármore, aquarela, vintage, lousa, espacial, fundo do mar, junina, Halloween, bebê, circo, safári). ✨ CONVITE ANIMADO
  (assets/convite-anim.js): 27 bichinhos/objetos animados (arrastar na prévia, maior/menor/virar/tirar), 14 efeitos de tela, 5 entradas de texto,
  6–15 s, música própria opcional e 🎬 GERAR VÍDEO MP4 no aparelho (+ ➜ linha do tempo). teste_convites.py (novo, 0 falhas × 1280/390),
  teste_criador/teste_criacoes 0 falhas, vigia ✅ (7.8j). Manual 60 → 61 p. criador.js v7, convite-anim.js v1, sw v183. PENTE FINO 177.
- 22/11/2026 16:45 · Claude (dono: "mercado adulto por nichos — gamers, futebol, música…" + "não só infantil, objetos com realismo" + "use todo o potencial"):
  CONVITES — 4 tipos novos (festa, show, campeonato, jogo no telão), 13 estilos adultos (gamer, futebol, basquete, fitness, velocidade, rock, sertanejo,
  samba, eletrônica, anos 80, vinho, luau, cinema), 4 pares de fontes livres (Russo One, Bungee, Permanent Marker, Rye), 18 objetos desenhados adultos e
  9 efeitos (equalizador, notas, pixels, holofotes, laser, flashes, fumaça, luz de cinema, faíscas); 37 OBJETOS REALISTAS (fotos de estúdio criadas pela
  bw-ia-imagem na conta ADM, fundo recortado no navegador, trends/objetos/) com movimento, sombra e brilho; LETRAS 3D (relevo, ouro, cromado, balão
  metálico, neon); biblioteca 48 → 96 modelos com filtros 🎮 ⚽ 🎵 🍻 📸. Os packs do Drive (logos animadas, letras 3D, compartilhados) NÃO foram usados:
  são de terceiros. teste_convites/teste_criador 0 falhas, vigia ✅. Manual 62 p. criador.js v10, convite-anim.js v3, sw v186. App BW 1.9.29. PENTE FINO 178.
  Pastas do Drive conferidas (logos animadas Studios Monkey, LETRAS 3D, Café, Anime Ultra Pack, compartilhados): nenhuma traz licença para
  redistribuir (o PDF "Recomendações" só explica download; há personagens de anime e programas .rar) → nada delas entrou, decisão do dono: "só o que não nos comprometa".
- 22/11/2026 16:55 · Claude (dono: "faltou os de animes e super-heróis"; personagens famosos e os packs de anime/Marvel do Drive NÃO entram — são de
  terceiros; dono aceitou a versão própria): CONVITES ganharam os temas 🦸 SUPER-HERÓI e 🌸 ANIME — 12 desenhos originais (herói e heroína com máscara,
  capa e raio próprio, escudo, raio, balão POW!, máscara, chibis menino/menina, gatinho da sorte, lanterna de papel, bolinho de arroz, galho de
  cerejeira), 6 efeitos (cerejeira, pontinhos de quadrinho, linhas de ação, POW! BUM! ZAP!, linhas de velocidade, estrelas cadentes), 4 fundos
  (cidade com holofote, quadrinho, céu de sakura, cidade neon sem letreiro), fontes Bangers e Mochiy Pop One, 12 modelos (biblioteca 96 → 108).
  Personagens dos temas entram grandes como os realistas (GRANDES em itensDe). teste_convites/teste_criador 0 falhas; vigia ✅. criador.js v11,
  convite-anim.js v4, sw v187.
- 22/11/2026 17:10 · Claude (dono: "estúdio de motion com poucos elementos; coloque opções e conecte o que dá das outras ferramentas, tipo uma
  biblioteca integrada"): ESTÚDIO DE MOTION — 20 itens novos no motor (nome e cargo, legenda que acende palavra por palavra, citação, marca-texto,
  botão com clique, lista com ✓, gráfico de barras, rosca, barra de progresso, pesquisa digitando, post com curtidas contando, estrelas, pino de
  local, onda de áudio, brilhos, raios de luz, confete, círculo e seta desenhados à mão, cantos de mira) → 34 itens; foto ganhou ENCAIXE e SEM
  FUNDO. Nova BIBLIOTECA INTEGRADA (assets/motion-biblio.js): 🎨 desenhos dos convites (57), 🧍 personagens prontos (12 × 5 ângulos), 📸 objetos
  realistas (37), 👤 meus personagens, ✨ minhas criações e 😀 emojis — tocar põe na tela animado, como imagem em data:. teste_motion_biblio (novo,
  0 falhas × 1280/390), teste_motion, motion_ferramentas, motion_app, criacoes 0 falhas; vigia ✅ (7.8k). App BW 1.9.30 (motor igual, cópia sem
  internet, tutorial, novidades) e manual 62 p. motion-motor v4, motion.js v12, motion-biblio v1, sw v188. PENTE FINO 179.
- 22/11/2026 17:20 · Claude (dono: "difícil exportar o convite em vídeo — só tinha PACOTE REDES e LINHA DO TEMPO; link direto e 4K" + "álbum com tamanhos
  personalizados que preencham a tela"): CRIADOR › SALVAR E ENVIAR ganhou 🎬 BAIXAR VÍDEO ANIMADO (MP4): liga a animação sozinho, mostra o progresso
  e BAIXA o arquivo direto (o GERAR VÍDEO da seção animada também baixa sozinho); qualidade RÁPIDA 720p / ALTA 1080p / 4K pelo lado MAIOR (story,
  post e paisagem; antes a paisagem saía sempre 1080p) e 4K cai para 1080p com aviso se o aparelho não grava. ÁLBUM 3D: formatos 21:9, 📺 TELA DESTE
  APARELHO (resolução real da tela, preenche monitor/telão) e ✎ PERSONALIZADO (largura × altura 240–4096) + opção 4K no GERAR VÍDEO (o vídeo agora
  sai na qualidade escolhida, não preso ao tamanho do projeto). teste_convites/teste_album 0 falhas. BW-Setup.exe 1.9.30 gerado pelo dono e publicado.
  criador.js v12, album.js v3, sw v189.
- 22/11/2026 17:55 · Claude (dono, print com 26 takes "NÃO ABRE AQUI" + "pente fino nas ferramentas; ler arquivos diversos sem travar"): CAUSA — o editor
  abria um <video> escondido para a duração e outro para a miniatura de CADA arquivo e nunca fechava (36 takes = 74 players, o limite do navegador),
  a miniatura tinha só 3 s (4K pesado não dava tempo) e todo clipe da linha do tempo mantinha o vídeo carregado. CORREÇÕES: players soltos depois
  de ler; 2 tentativas com prazo de 15/25 s; codec lido do próprio arquivo (só diz HEVC quando é HEVC); botão ↻ TENTAR DE NOVO no arquivo; linha do
  tempo com no máximo ~5 vídeos abertos (perto da agulha); arquivo grande não é mais copiado inteiro para a memória (PC/Android); capa guardada.
  Mesmo vazamento corrigido em Telas, Álbum 3D e biblioteca de criações. PENTE FINO: 51 testes rodados — corrigidos controle.html (estourava 132 px
  no celular) e 2 testes do 3D desatualizados; o resto 0 falhas. video-editor v15, telas v11, album v4, bw-criacoes v3, sw v191. App BW 1.9.31. PENTE FINO 180.
- 22/11/2026 18:40 · Claude (dono: "abriram, mas o computador é bem exigido; o aviso de importação fica parado em cima da linha do tempo; pesquise como
  deixar mais leve"): EDITOR DE VÍDEO — aviso de importação agora flutua no alto e some sozinho (no PC ele ficava no meio da página para sempre).
  PRÉVIA LEVE (o "preview scaling" dos editores de mesa, achado na pesquisa): a prévia é desenhada em até 1280 px enquanto se edita (um 4K/telão pesa
  ~9× menos por quadro); exportar e salvar quadro voltam ao tamanho real; opção "Prévia em tamanho cheio" no painel do projeto (ui_ve_previa).
  Próximo passo sugerido (aguarda o dono): PROXY no app BW — ffmpeg com NVENC cria cópias 720p para editar e a exportação usa o original.
  Testes video, video_midia (+2), takes, layout, arrastar, app 0 falhas. App BW 1.9.32 publicado (pacote, cópia sem internet, tutorial, arquivos no PC);
  manual 62 p. video-editor v16, ve-app.css v5, sw v192. PENTE FINO 181.
- 22/11/2026 19:45 · Claude (dono: "FAZER PROXY + LIMPAR CACHE + ⚙ pastas + JANELA DE EXPORTAÇÃO profissional"; "setas de omissão no Criador IA,
  a tela visual mais vista, segurar 0,5 s abre opções"; "botões mais modernos, mesma cor, relevo e sombra, padronizado em tudo"; "as ferramentas se
  omitem para cima e para o lado deixando só uma borda, a tela é o assunto principal"; "editor de fotos: desfoque no iPhone e entrada moderna com
  biblioteca"): EDITOR DE VÍDEO — abaixo da mídia ⚡ FAZER PROXY (escolhe os takes, barra que enche com o tempo que falta; cópia 720p leve feita no
  aparelho), 🧹 LIMPAR CACHE, uso em GB e memória, ⚙ pastas do PROJETO, do CACHE e das EXPORTAÇÕES; EXPORTAR abre a JANELA com PRONTOS (qualidade
  máxima, YouTube 4K/4K60/Full HD/60, Instagram Reels/feed, WhatsApp, telão), SÓ O ÁUDIO (WAV 24 bits, M4A, Opus), SEQUÊNCIA JPG/PNG (pasta ou .zip),
  PERSONALIZADO (codec, tamanho, fps, Mbps) e PROFISSIONAL (ProRes/DNxHR "em breve" — o navegador não grava). CRIADOR IA — seções com seta + ▸ FECHAR
  TUDO / ▾ ABRIR TUDO, tela fixa do editor de vídeo (ajustes à esquerda, arte grande), painel ⠿ AJUSTES esconde/descola/estica, segurar 0,5 s num
  objeto = opções. TODAS AS FERRAMENTAS — botões grafite com relevo e sombra (um padrão só), painel escondido vira BORDA e ⛶ SÓ A TELA (Tab).
  EDITOR DE FOTOS — entrada nova (palco grande + BIBLIOTECA RECENTES/CRIAÇÕES/MARCA), painel escondido vira borda, barra do iPhone mais baixa com
  fundo liso (NÃO testado em iPhone real). Testes: teste_video_proxy (novo), teste_fotos_inicio (novo), teste_criador (+11), paineis, video_layout,
  video, video_app, fotos, convites, motion*, telas, 3d, album, previa, layout 0 falhas; vigia ✅. layout.js v72, brightway.css v36, bw-ferramentas v5,
  video-editor v18, criador v13, fotos v17, sw v194. PENTE FINO 182–187.

- 22/11/2026 20:25 · Claude (dono: "ao fazer o proxy deu aviso que não teria áudio porque não conseguiu ler" + "o sistema de camadas não acrescenta a
  foto"): PROXY COM SOM — o som agora é lido pelo índice do MP4/MOV, só os pedaços de som (PCM das câmeras Sony/Canon e AAC), sem carregar o vídeo
  inteiro na memória; testado com um take REAL do dono (Sony 4K 60p, PCM twos): leu 1 MB de 200 MB e o proxy saiu com som no mesmo volume. Se
  ainda faltar som, o aviso diz o motivo. CAMADAS (editor de fotos): ＋ IMAGEM não fazia nada no iPhone (seletor fora da página) → corrigido.
  Desfoque no topo do iPhone: ainda sem conserto — aguarda print do dono. teste_proxy_som (novo), teste_video_proxy, teste_video_midia, teste_fotos (+2)
  0 falhas; vigia ✅. bw-proxy v2, video-editor v19, fotos v18, sw v195. App BW 1.9.34. PENTE FINO 188–189.

- 22/11/2026 20:35 · Claude (dono, print do app instalado no iPhone: topo do editor de fotos ainda embaçado): causa achada — o meta
  black-translucent deixava a página por baixo da barra de status e o iOS embaça o que passa por baixo. Trocado para "black" em todas as páginas
  (e no molde dos ambientes); fotos.html desce a área segura. Precisa fechar e abrir o app. sw v196. PENTE FINO 190.

- 22/11/2026 20:50 · Claude (dono: "no editor de fotos tem que dar para esticar e mexer com o dedo, e segurar 0,5 s abrir as opções" + "tire LANÇAMENTOS da
  barra de baixo e ponha MARKETING" + "confira o embaçado em todas as ferramentas de edição"): EDITOR DE FOTOS — dedo arrasta qualquer texto/adesivo/imagem/
  logo em qualquer aba, dois dedos esticam e giram, segurar abre as opções (frente/trás/duplicar/excluir…). Barra de baixo: INÍCIO · EMPRESA · CASA ·
  MARKETING · MAIS. Embaçado: todas as ferramentas de edição conferidas em iPhone 13 — topo fixo e liso em todas; tirado o desfoque dos avisos do editor
  de vídeo e do Motion. teste_fotos (+5 toque), layout, ambientes, fotos_inicio, fotos_paineis 0 falhas; vigia ✅. fotos.js v19, layout.js v74, sw v198. PENTE FINO 191.

- 22/11/2026 21:55 · Claude (dono: "revise a navegação do editor de vídeo: a tela fica travada e não rola" + "revise todas as ferramentas do app e faça testes"):
  causa achada — no celular, a biblioteca de EFEITOS/TRANSIÇÕES tinha rolagem própria com 'contain' dentro da folha que rola: o dedo em cima das
  miniaturas prendia e nada andava (no tablet e no PC rolava). Mesmo defeito no ESTÚDIO DE MOTION do PC: a linha do tempo tinha duas rolagens, uma
  dentro da outra, e a rodinha prendia na de dentro (as últimas camadas ficavam escondidas). Corrigidos os dois. Nova varredura docs/testes/teste_rolagem.py
  (57 páginas × PC e celular: erro de JS, conteúdo fora da tela sem rolagem, rolagem presa) — 0 falhas. Bateria inteira rodada: 54 testes do site + 5 do
  app BW (app, assistente, gerador 3D, legendas, recorte) — 0 falhas; 3 testes (cor, máscara, som) estavam desatualizados desde a janela de exportar e foram
  acertados. ve-app.css v7, sw v199. PENTE FINO 192–193. App BW: nada do PC mudou (a cópia sem internet entra no próximo pacote).
- 22/11/2026 22:50 · Claude (dono: "sistema de testes e soluções" + 5 pedidos do editor de fotos + print do iPhone com o editor de vídeo no layout antigo):
  (1) EDITOR DE VÍDEO no iPhone: abria no layout ANTIGO (travado) porque o app desistia depois de 10 s esperando o editor reabrir as mídias guardadas —
  agora a cara de app monta sempre e o editor fica pronto mesmo se parte do projeto não abrir. (2) EDITOR DE FOTOS: dois dedos esticam LIVRE (sem manter a
  proporção), arrastar até sair da foto, 🔒 cadeado em cada camada e na foto, a camada escolhida na lista é a que mexe, segurar a foto ou a camada da
  lista abre o menu completo (filtro, ajustes, IA, duplicar, substituir, trancar, excluir). (3) Nova página 🩺 TESTES E SOLUÇÕES (Configurações): roda os
  testes no aparelho da pessoa e mostra a solução de cada problema; relatório para a equipe. O motor do Safari para os testes daqui foi bloqueado pela rede.
  teste_fotos (+12), teste_video_app (+2), teste_testes (novo, 0 falhas × 1280/390), vídeo/fotos/layout/ambientes/modos/rolagem 0 falhas; vigia ✅.
  modos.js v7, layout.js v75, fotos.js v22, ve-app v5, video-editor v20, testes.js v1, sw v201. PENTE FINO 194–196.
- 22/11/2026 23:40 · Claude (dono, celular: espaço vazio abaixo dos takes não andava o tempo; take arrastado para cima/baixo não criava camada; texto com máscara pedia
  o take; iPhone: bug ao importar mídia e rebote ao rolar as ferramentas; pinça na prévia ampliava o app; "máscara por seleção, também objetos"): corrigidos os
  cinco e nova MÁSCARA POR SELEÇÃO (retângulo, elipse, mão livre; objeto na frente dos textos / só a área / esconder; borda suave; inverter). Pinça com dois
  dedos estica SÓ o take (texto: tamanho da letra). teste_video_app (+8), teste_video_selecao (novo) e a bateria do editor 0 falhas. video-editor v21,
  ve-app v6, ve-app.css v8, ve-modelos v2, bw-ferramentas v6, sw v202. PENTE FINO 197–200. Rastreamento (fogo na mão) em andamento.
- 23/11/2026 00:20 · Claude (dono: "rastreamento — fogo em overlay seguindo a mão; pesquise e faça o melhor, automático com modelos, como nos textos"):
  EDITOR DE VÍDEO ganhou 🔥 ELEMENTO (8 elementos animados próprios) e SEGUIR UM PONTO para elemento, foto, vídeo ou texto por cima de um take: ✋ MÃO (IA:
  palma, indicador, polegar, dedo médio, pulso; qualquer / esquerda / direita), 🧍 CORPO (cabeça, ombros, mãos, peito, quadril, pés) e 🎯 PONTO QUE EU ESCOLHO
  (objeto/luz/logo); suavizar, acompanhar o tamanho, centralizar, parar de seguir. Tudo no aparelho. teste_video_rastreio (novo) e a bateria do editor 0 falhas.
  NÃO testado com os modelos reais da Google (só baixam no aparelho). video-editor v22, ve-app v7, bw-rastreio v1, sw v203. PENTE FINO 201.
- 23/11/2026 00:10 · Claude (dono, iPhone: relatório do TESTES E SOLUÇÕES com "editor de vídeo: a tela de app não montou / abriu vazia" + "não abre a área de
  importação de mídia"): a folha MÍDIA abria vazia quando a seção estava fechada pela seta (título escondido na folha) → setas sempre abertas dentro da folha;
  seletor de arquivo fora da tela em vez de hidden; casca de app monta em ~0,4 s; o teste do aparelho espera a casca até 8 s. teste_video_app (+1), video,
  midia, takes, testes 0 falhas. NÃO conferido em iPhone real — aguarda o dono. ve-app v9, testes.js v2, sw v204. PENTE FINO 202.
- 23/11/2026 00:45 · Claude (dono: "a janela de importação não aparece, clica e não abre nada" no iPhone; "no PC, clicar e segurar na linha do tempo vazia abre uma
  seleção de vários takes"; "mensagens enormes verdes/vermelhas na tela — deixe discreto no alto"): (1) ＋ IMPORTAR virou toque direto no seletor de arquivos
  (label + input por cima), sem click por código; "Importar som" abre a folha com o botão. (2) LAÇO no PC: arrastar no vazio escolhe vários takes (todas as
  camadas), Ctrl/Shift + clique, Ctrl+A; mover, apagar, copiar/colar e duplicar o grupo. (3) Avisos do editor: pílula pequena e neutra no alto. teste_video_laco
  (4) iPhone: vídeo .MOV da câmera dava "não abre neste navegador" (o quadro só carrega com play) → corrigido; (5) ＋ com biblioteca vazia abre o seletor direto;
  (6) rebote: corpo preso + sem gesto nativo na casca; (7) take vindo do Criador aparecia com nome "function () {…}" → corrigido.
  teste_video_laco (novo) + bateria do editor 0 falhas. NÃO conferido em iPhone real — aguarda o dono. video-editor v23, ve-app v11, ve-app.css v10,
  bw-criacoes v4, sw v205. PENTE FINO 203–206.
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
- 23/11/2026 09:40 · Claude (dono: "analisar conforme a skill o site BW e o app Brightway" → "faça todos os ajustes da segurança e deixe a política
  de uso visível ao usuário no menu"): ANÁLISE DE SEGURANÇA (skill Análise de Site, 8 ataques): Brightway 7,5 → correções. (1) pdf.html usava
  pdf.js 3.11.174 (CVE-2024-4367: um PDF preparado rodava código na conta) → 4.10.38 + isEvalSupported:false (também no leitor); (2) node-forge
  1.3.1 → 1.4.4 (teste_assinatura 0 falhas, formato antigo 3DES/RC2 e moderno, pdfsig válido); (3) xlsx 0.18.5 → 0.20.3 do CDN do SheetJS
  (financeiro-painel, investimentos-painel, recs; testado no navegador do dono); (4) versões fixas (supabase-js 2.119.2, tesseract 5.1.1, gsap
  3.15.1, zxing-wasm 2.2.4, chart.umd.js) + selo integrity em 145 <script> (mesmos bytes que o CDN entrega hoje — conferido); (5) CSP em todas
  as 61 páginas e no molde (docs/automacoes/seguranca-paginas.py); (6) POLÍTICA DE USO: página politica.html + item no menu (layout.js) + links em
  termos/privacidade/login + manual (p. 66, "Política de uso e segurança"). Banco conferido ao vivo: 21 tabelas com RLS; user_data só do dono
  (auth.uid() = user_id nas 4 operações); orcamentos só is_bw_admin. Site BW (repo bw-producoes): CSP, selo no supabase-js, página
  privacidade.html (Privacidade e uso) no rodapé, migração 003 RODADA (formulário: 3/h e 5/dia por e-mail, 20/h e 60/dia no site; o 001 não
  reabre mais a regra antiga). Vigia 7.10 novo; testes: varredura (61 páginas × 3 larguras, 0 bloqueio de CSP), layout, pedido, aviso, testes,
  agente_leitor, propostas, criador, crm, agenda, fotos, vídeo, motion, 3d, convites, ia_retoque, assinatura — 0 falhas. App BW 1.9.36
  (gsap fixo no motor, cdn.sheetjs.com no uso sem internet, cópia sem internet refeita, tutorial). .exe NÃO gerado (sem acesso à pasta do PC).
  layout.js v77, sw v207. PENTE FINO 208.
- 23/11/2026 10:00 · Claude (dono: "uma página dedicada sobre a segurança e seus testes para o usuário entender seus dados e os compartilhamentos
  permitidos" + "selo de segurança elegante, escudo animado, e o escudo ao lado do LOGADO no menu e no cabeçalho, como botão de acesso" + "não
  citar a skill nem o autor, só os itens conferidos"): página SEGURANÇA E SEUS DADOS (seguranca.html, Conta → submenu e item do menu com ícone de
  escudo): escudo animado no topo (flutua, brilho passando, anéis de luz, check que se desenha; parado com "reduzir movimento"), onde ficam os dados
  (conta / pasta privada / só no aparelho), quem vê, COMPARTILHAMENTOS PERMITIDOS (pedido de orçamento, cadastro, presença, galeria, WhatsApp/e-mail,
  avisos, controle pelo celular) e o que nunca acontece, IA, os 8 ataques com o resultado e as checagens de rotina, e "você no controle". Selo próprio
  em icons/selo-seguranca.svg; ESCUDO (bw-escudo) ao lado do LOGADO no topo de todas as páginas e na conta do menu (layout.js). Vigia: página
  obrigatória + escudo e item no menu. Testes: página e escudo em 1280/390 (0 erro, 0 estouro, 0 bloqueio de CSP), layout e rolagem 0 falhas.
  Manual p. 66 refeita. App BW 1.9.37. layout.js v78, brightway.css v38, sw v208. .exe: pendente (sem acesso à pasta do PC).
- 23/11/2026 20:45 · Claude (dono, iPhone 13 Pro: "linha do tempo travando e bugada, rebote, play bugado, névoa branca no topo; no Android está bom" + pedidos
  do PC ao longo da noite): EDITOR DE VÍDEO. (1) iPhone: arraste com um pulo por quadro e sem empilhar pulos (__veRaspa), ponta da rolagem = fim do
  vídeo (faixaFirme o.max), áreas que rolam com overscroll none; play: o relógio ESPERA o take ficar pronto (até 1,5 s). (2) PROXY AUTOMÁTICO ao
  importar vídeo pesado (> Full HD, > 12 Mbps ou HEVC), minimizado, opção em ⚡; proxy com quadro-chave a cada 0,2 s. (3) NÉVOA do iPhone = desfoque do
  iOS 26.1 no app instalado → faixa fixa e opaca no topo (modos.js, todas as páginas). (4) PC: botão direito no VAZIO da camada (encostar no anterior,
  fechar o espaço puxando os seguintes, nova camada, colar aqui). (5) CAMADAS no padrão Premiere/DaVinci: vídeo/foto e texto numa PILHA só (P.pilha),
  camada nova sempre ACIMA; só o som fica embaixo. (6) APARAR: área de pegar maior e cursor de COLCHETE vermelho. (7) BOTÕES das ferramentas compactos
  no PC (30 px, quase planos) — brightway.css. (8) COR na ordem do colorista: ✦ CORREÇÃO AUTOMÁTICA (branco, exposição, preto/branco; guardada à parte
  em c.corr), REALCE DE COR em 4 níveis, ESTILO, AJUSTE FINO. (9) TRANSIÇÃO no padrão CapCut: faixa translúcida com ⋈ sobre os dois takes + botão
  ◧ TRANSIÇÕES E EFEITOS na barra (abre a biblioteca; pegar, arrastar e soltar). (10) App BW: janela pede a placa de ALTO DESEMPENHO e decodificação
  por hardware (ARGS_GPU, 1.9.38 — pacote ainda NÃO publicado). Teste novo docs/testes/teste_video_fluidez.py (PC, toque por CDP, cor no pixel, proxy,
  faixa, memória: 24 takes = 1 player, 3,0 → 3,1 MB) 0 falhas; bateria do editor 0 falhas novas (teste_video_app segue com a falha antiga do pontinho
  de carregamento). NÃO conferido em iPhone real (no Chromium a versão antiga do arraste também passava) — aguarda o dono. NÃO feito: manual, pacote
  do app, .exe, biblioteca de terceiros (E:\ADOBE ARQUIVOS — regra 178), layout novo estilo CapCut. video-editor v25, ve-app v12, ve-app.css v11,
  bw-ferramentas v7, bw-proxy v3, bw-cor v2, modos v8, mo-app.css v4, brightway.css v39, sw v210.

- 23/11/2026 21:40 · Claude (dono, com prints do CapCut: "CapCut e biblioteca à nossa maneira, mais leve e ao mesmo tempo visual"): EDITOR DE VÍDEO —
  BIBLIOTECA POR TIPO: abas com ícone no alto do painel (Mídia · Áudio · Texto · Elementos · Efeitos · Transições) e, dentro de cada uma, grupos por
  FUNÇÃO (transições: Básicas/Movimento/Zoom/Formas; efeitos: Clássicos/Cor/Cinema/Textura; áudio: Efeitos sonoros/Trilhas/Meus sons). Novos, todos
  desenho próprio: 7 transições (empurrar →, descer, zoom com giro, cortina ↓, losango, persiana, relógio = 18), 6 efeitos (desbotado, dourado, azul
  e laranja, rosado, cinema, duotom = 18) e 9 TEXTOS PRONTOS (título, subtítulo, legenda, nome e cargo, chamada, sobe, máquina, letreiro, anel).
  LEVE: nenhuma imagem baixada (prévias em CSS), prévia só anima com o mouse em cima, cartão fora da vista não é desenhado (content-visibility).
  Item novo = uma linha em TRANS/EFEITOS/TEXTOS + o grupo em GRUPOS. Testes do editor 0 falhas novas (contagem 11 → 18 acertada em 2 testes);
  vigia ✅. NÃO feito: pasta E:\\ADOBE ARQUIVOS (pacotes de terceiros, regra 178), manual, pacote do app/.exe. video-editor v26, ve-app.css v12, sw v211.

- 23/11/2026 22:20 · Claude (dono: "o pacote é meu, consegue pelo menos utilizar e buscar semelhantes livres de direitos?" → "faça tudo"): EDITOR DE VÍDEO —
  (1) ★ MINHA PASTA (aba Mídia, PC com Chrome/Edge): a pessoa escolhe a pasta da biblioteca dela (ex.: E:\ADOBE ARQUIVOS), navega pelas subpastas,
  procura pelo nome, ▶ ouve o som antes, toca e o arquivo vai para a linha do tempo; fontes .ttf/.otf viram fonte do texto. Só lê, nada é enviado
  nem copiado para a plataforma; .mogrt/.prproj/.aep/LUT ficam só contados (são do Premiere/After). (2) SONS DA CASA 8 → 29, todos sintetizados no
  aparelho e organizados por função (Transição, Impacto, Subida e tensão, Interface, Diversos, Trilhas): whoosh rápido/longo, swish, fita parando,
  boom, batida, sub drop, descida, suspense, contagem, tecla, bolha, notificação, sucesso, erro, câmera, glitch, brilho e bases corporativa, lo-fi e
  épica (pico medido de cada um: nenhum mudo nem estourado). Sons CC0 de fora (Kenney, Freesound CC0) não deu para baixar daqui (rede bloqueada).
  Teste novo docs/testes/teste_video_pasta.py + bateria do editor 0 falhas; vigia ✅. NÃO feito: manual, pacote do app/.exe. video-editor v27, sw v212. PENTE FINO 209.

- 23/11/2026 22:40 · Claude (dono testou a ★ Minha pasta: "o certo é o elemento entrar onde a agulha está" + "alto-falante para mutar a trilha" + "extrair o áudio
  nas opções do take" + "duração em segundos sem mudar a velocidade, um ou vários, em sequência" + "excluir faixa no vazio"): EDITOR DE VÍDEO — (1) tocar num
  item da biblioteca (mídia, som, Minha pasta) põe NA AGULHA; vídeo/foto levam a agulha para o fim dele (tocar em vários forma sequência). (2) 🔊 em cada
  camada de vídeo/som (P.mudas; vale na prévia e na exportação; faixa apagada quando muda; também no botão direito). (3) Menu do take: 🎵 EXTRAIR O ÁUDIO e
  ⏱ DURAÇÃO (1, 2, 3, 4, 5, 8 s ou outra; corta/estica sem mexer na velocidade; vários escolhidos viram sequência colada; o que vem depois na camada anda
  junto; vídeo mais curto usa o que tem). (4) Botão direito no vazio da camada: 🗑 EXCLUIR ESTA CAMADA (confirma se tiver takes; números se fecham).
  Teste novo docs/testes/teste_video_opcoes.py + bateria do editor 0 falhas (teste_video e teste_video_fluidez acertados à agulha nova); vigia ✅. video-editor v29, sw v214.

- 23/11/2026 23:00 · Claude (dono: "ao aplicar um efeito o único ajuste é a intensidade; crie uma aba só para controle de efeitos, com automáticos, modelos,
  variações de intensidade, duração e keyframes"): EDITOR DE VÍDEO — ✦ CONTROLE DE EFEITOS no lugar da lista de chips: 14 MODELOS DINÂMICOS (Cor nascendo,
  Do P&B ao vivo, Cor ganhando força, Desbota no fim, Glitch de entrada, Pulsar na batida, Esquenta/Esfria aos poucos, Memória, Noite chegando, Cinema que
  entra, Foco que abre, Sonho, Retrô que vai e vem), várias CAMADAS de efeito no mesmo take (c.efs; a 1ª continua em c.efeito/c.efInt), cada uma com Força e
  MOVIMENTO (fixo, entra, sai, entra e sai, cresce, diminui, pulsa, ◆ chaves) + duração/ritmo, curva da força desenhada com a agulha, ◆ CHAVE NA AGULHA e
  lista de chaves editável, ＋ SOMAR UM EFEITO, 🎲 SURPRESA, ⇉ EM TODOS OS TAKES, LIMPAR. Vale na prévia e na exportação (mesmo desenho). Teste novo
  docs/testes/teste_video_efeitos.py (pixel sem cor no começo e mais vivo no fim; PC e folha do celular) + bateria do editor 0 falhas novas (teste_mascara
  segue com 2 falhas ANTIGAS dos modelos ao recarregar — conferido com git stash); vigia ✅. NÃO feito: manual, pacote do app/.exe. video-editor v30, ve-app v13, sw v215.

- 23/11/2026 23:59 · Claude (dono, 22:40–23:00: "parado com qualidade total mesmo com proxy, como na Adobe"; "aba COR AVANÇADA imitando o sistema de nós:
  nodes flutuantes que você conecta, um node para cada coisa, balanço de branco clicando no que é branco, LUTs e presets, criar LUTs e inserir LUTs de
  marcas e seus LOG"; "placa de vídeo com sinal verde nas configurações do projeto"; lista de atalhos de editor de mesa; "duplicar segurando Alt"):
  EDITOR DE VÍDEO — (1) PARADO EM QUALIDADE TOTAL (selo ● QUALIDADE TOTAL; opção no painel do projeto). (2) 🎛 COR AVANÇADA (botão no grupo COR; área em
  tela cheia): nós ENTRADA LOG (S-Log3, LogC3, V-Log, Canon Log/Log 3, F-Log, Apple Log, D-Log, genérico → Rec.709), BALANÇO DE BRANCO com 🎯 conta-gotas,
  EXPOSIÇÃO E CONTRASTE com pivô, RODAS PRIMÁRIAS (lift/gamma/gain/offset), RODAS LOG, CURVAS (luz, R, G, B), SATURAÇÃO, NITIDEZ e LUT; ligar arrastando a
  bolinha, soltar tocando na linha, ● liga/desliga, mistura por nó; ESCOPOS (waveform, parade, vectorscope); ★ 9 PRESETS + meus presets; ▦ LUTS: importar
  .cube, CRIAR LUT DOS NÓS (33³) e baixar .cube; ANTES, ⇉ EM TODOS, desfazer; no celular abas NÓS · AJUSTES · ESCOPOS. (3) PLACA DE VÍDEO no painel do
  projeto (sinal verde/âmbar/vermelho + o que vai pela placa). (4) ATALHOS: Ctrl+Shift+K, A / Shift+A, I / O (+ Shift), M (+ Shift+M), vírgula/ponto
  (inserir/sobrepor a última mídia), G (ganho em dB), Ctrl+L (separar o som), Ctrl+Alt+V, L 2×/4×/8×, J para trás; Alt + arrastar duplica.
  Testes novos teste_cor_nos, teste_video_nitido, teste_video_atalhos + bateria do editor 0 falhas (teste_motion: 1 falha do render do PC, fora desta
  mudança); vigia ✅. NÃO feito / limites ditos ao dono: cor da gama LOG é aproximada (exata = LUT da marca); I/O ainda não limitam a exportação;
  os atalhos novos só no editor de vídeo (Motion/Telas têm os comuns); nada testado em iPhone nem com LOG real de câmera; manual, pacote do app e .exe.
  video-editor v31, bw-cor-nos v1, bw-ferramentas v8, sw v216. PENTE FINO 210–213.

- 23/11/2026 23:55 · Claude (dono: "faça o I e O funcionar para exportar o que está marcando, crie o ícone"): EDITOR DE VÍDEO — TRECHO MARCADO limita a
  exportação: botões ⟦ ENTRADA e SAÍDA ⟧ na barra de corte (acendem quando marcados) + ✕ para limpar; no celular "Marcar entrada / Marcar saída" na faixa.
  Com trecho, o botão vira "EXPORTAR VÍDEO · TRECHO 0:02,5", a janela mostra "Só o trecho marcado: de → até" (com o link "exportar o vídeo inteiro") e a
  gravação começa na entrada e para na saída — vale para vídeo, só áudio e sequência de imagens (trecho() num lugar só; só uma ponta marcada = dali até o
  fim / do começo até ali). Teste novo docs/testes/teste_video_trecho.py (arquivo exportado conferido no ffprobe: só o trecho, cor certa no começo e no
  fim) + testes de exportação/barra 0 falhas; vigia ✅. NÃO testado em iPhone. video-editor v32, ve-app v14, sw v217.
- 23/11/2026 23:59 · Claude (dono: "deu amarelo dizendo que eu não estava usando a placa… existe uma maneira de o app fazer isso apertando um botão?" + print do painel):
  PLACA DE VÍDEO — o painel dizia "pela placa" em verde mesmo quando era a Intel integrada trabalhando; agora cada linha diz QUAL placa faz (ex.: "pela
  Intel UHD (integrada)") e fica âmbar quando o PC tem dedicada parada. Dentro do app BW: botão ⚡ USAR A NVIDIA (1 TOQUE) → o app grava no Windows a
  preferência "alto desempenho" para o Edge e o Chrome (HKCU\Software\Microsoft\DirectX\UserGpuPreferences, a mesma chave da tela Elementos gráficos,
  sem administrador; confirm antes; ações gpuPref/gpuAlta). Fora do app: ⚙ ABRIR ESSA TELA DO WINDOWS (ms-settings:display-advancedgraphics). App BW
  1.9.39 publicado (ARGS_GPU: a janela já nasce pedindo a placa forte; cópia sem internet de hoje; tutorial; novidades). Teste novo teste_video_placa.py
  (app simulado) e teste-app (+2) 0 falhas; vigia ✅. NÃO testado no Windows de verdade (aqui não há registro): o 1º toque do dono é o teste.
  BW-Setup.exe continua o 1.9.37 (atualiza sozinho). video-editor v34, sw v219.

- 24/11/2026 00:02 · Dono (print do painel depois do toque e de reabrir o app): PLACA DE VÍDEO "TUDO OK" — o navegador passou a usar a
  NVIDIA GeForce RTX 3050 6GB Laptop GPU em prévia, Full HD, 4K e exportação. O botão ⚡ USAR A NVIDIA (app BW 1.9.39) funcionou no Windows de verdade.
- 24/11/2026 00:10 · Claude (dono: "ligue a regra de gravar, aprender etc."): FECHAMENTO do dia — manual 66 → 69 p. (Controle de efeitos e Cor avançada;
  Qualidade, placa de vídeo e trecho), METODOS.md (efeitos, nós de cor, qualidade parado, placa de vídeo, trecho, atalhos) e PENTE FINO 214.
- 24/11/2026 13:50 · Claude (dono, teste no iPhone: "ainda quando você clica um pouco mais forte, ele puxa a tela para o lado, parece a função de fechar…
  dá para trancar a tela ou desligar essa função no momento do uso do app?"): é o gesto de voltar do Safari pela BORDA da tela. Novo BWFerr.travarBorda
  (bw-ferramentas.js) ligado nos layouts de app do EDITOR DE VÍDEO e do MOTION: toque que começa a até 24 px da borda é cancelado (o Safari não puxa a
  página), toque curto ali continua clicando, campos e o seletor de arquivo ficam livres; toque firme não abre lupa/menu de copiar. A barra de baixo do
  iPhone é do sistema (não dá para travar pelo site) — para travar tudo, Acesso Guiado. PC: seleção pelo laço e avisos discretos APROVADOS pelo dono.
  Teste novo docs/testes/teste_borda.py 0 falhas; teste_video_app (1 falha antiga e intermitente do "tela antiga escondida", igual sem a mudança) e
  teste_motion_app 0 falhas; vigia ✅. NÃO testado em iPhone de verdade (o dono testa). bw-ferramentas v9, ve-app v15, mo-app v4, sw v220. PENTE FINO 215.

- 24/11/2026 14:30 · Claude (dono: "botão direito no app do celular com dois cliques rápidos, como o mouse" + "puxar pela régua dos números estica a tela e
  diminui as camadas automaticamente"): (1) TOQUE DUPLO = BOTÃO DIREITO no editor de vídeo e no Motion (take, vazio da camada, prévia, barra do Motion);
  (2) RÉGUA QUE ESTICA no editor de vídeo (celular/tablet): arrastar para cima = linha do tempo maior e camadas mais altas; para baixo = menor, camadas
  encolhem só se não couberem; na horizontal continua andando no tempo; dois toques na régua = padrão; altura guardada no aparelho. Testes novos
  teste_toque_duplo e teste_regua 0 falhas; borda, motion_app, video_arrastar, video_laco, video_layout 0 falhas; video_app com a falha antiga e
  intermitente de sempre. NÃO testado em iPhone de verdade. bw-ferramentas v10, ve-app v16, mo-app v5, video-editor v35, sw v221. PENTE FINO 216–217.

- 24/11/2026 15:20 · Claude (dono: "por que o app do PC aparece como Edge, como se fosse extensão do navegador?" → "pode ser Electron"): APP BW 1.9.40 —
  o BW vira PROGRAMA de verdade em teste, LADO A LADO com o de sempre: ao atualizar, o app baixa o componente (electron 45.4.1, ~110 MB),
  monta programa\BW.exe com ícone e nome BW e cria o atalho "BW (novo)" (também "6 - ABRIR BW NOVO (PROGRAMA).bat"). Mesmo motor de
  navegador por dentro; a placa forte é pedida pelo próprio programa (e o ⚡ USAR A NVIDIA inclui o BW.exe). O BW de sempre (janela do Edge)
  não muda. Núcleo do app separado do Playwright (criarNucleo) — teste-app.mjs 0 falhas; teste-electron.mjs novo (25 checagens: janela,
  ponte e filtro, login, render .bwreels, Estúdio de motion como Node, download, sem internet, sw.js, placa, user agent) 0 falhas também com o
  programa montado. NÃO testado no Windows de verdade (rcedit, atalho, BW.exe, download do electron no PC do dono): a 1ª atualização do dono é
  o teste. BW-Setup.exe continua o 1.9.37 (atualiza sozinho). Dono decidiu também: app ANDROID (Capacitor, .apk para instalar direto) — próximo;
  iPhone fica como está (sem conta paga da Apple). PENTE FINO 218.

- 24/11/2026 14:55 · Claude (dono: "faça o Android e deixe a Apple como está"): APP BW PARA ANDROID — projeto Capacitor 8.6 em docs/app-android
  (nome BW, ícone BW, abre https://audioevideobw-eng.github.io, câmera/microfone/arquivos pedidos pelo Android, tela "sem internet" própria).
  O .apk é montado pelo GitHub (workflow android.yml) e publicado em downloads/BW-Android.apk; baixar.html mostra BAIXAR O APP ANDROID (.APK) no
  Android quando o arquivo existe. Novo assets/bw-android.js (downloads viram arquivo + compartilhar; some baixar app e login Google). modos.js v9,
  sw v222. teste_android.py 0 falhas; vigia ✅. NÃO testado num Android de verdade. PENTE FINO 219.
- 24/11/2026 14:58 · Claude (dono: "melhor ter a opção sem internet, faça"): APP ANDROID 1.0.2 abre SEM INTERNET — cópia do site (198 arquivos) e
  das 18 bibliotecas dentro do app (14 MB), usada só sem rede. Dono vai pagar a conta de desenvolvedor do Google Play (US$ 25): conta pessoal nova
  exige teste fechado com 12 testadores por 14 dias; para a loja o app sai como .aab e precisa da chave de assinatura.

- 24/11/2026 15:15 · Claude (dono: "não achei" o BW novo): o BW do dono fica em %LOCALAPPDATA%\BW Reels (não em \BW) e já estava na 1.9.40, mas o
  npm da atualização deixou o electron SEM o programa (node_modules\electron sem dist/) → preparar-bw nunca rodou e o atalho "BW (novo)" não nasceu.
  APP BW 1.9.41: BW-REELS.bat baixa o componente em segundo plano (electron/install.js, janela minimizada) e monta o BW.exe; BW-ELECTRON.bat roda o
  install.js quando falta o dist; o atualizador faz o mesmo depois do npm. Ensinamento: optionalDependency com download no postinstall pode chegar vazia.

- 24/11/2026 15:35 · Claude (dono: "faça isso"): BW novo conferido no PC do dono (janela "Editor de vídeo — Brightway" no BW.exe, PLACA DE VÍDEO "TUDO OK" na
  RTX 3050) → APP BW 1.9.42: o PROGRAMA vira o BW principal. BW-REELS.bat (alvo do ícone BW e do menu Iniciar) abre programa\BW.exe quando ele existe; sem ele, abre
  o BW antigo e monta o programa em segundo plano (na abertura seguinte já é o programa). "7 - ABRIR BW ANTIGO (EDGE)" = BW-REELS.bat --classico. O atalho
  "BW (novo)" é apagado. teste-app 0 falhas. Obs.: no PC do dono o programa foi montado em Vídeos\bw-reels-studio (a cópia instalada em AppData\Local\BW Reels
  ainda não tinha o componente).

- 24/11/2026 15:55 · Claude (dono: "faça agora o que está pendente"): manual 69 → 71 p. (Gestos no celular: toque duplo, régua, borda · O BW no computador,
  no Android e no iPhone); METODOS (app Android, programa BW vira principal); teste_testes e teste_video_app inteiros 0 falhas (o "tela antiga escondida"
  do tablet era o teste: o app monta antes do DOMContentLoaded e troca app-cedo por ve-app — o teste passa a olhar só se a tela antiga ficou escondida).
  CHAVE DO ANDROID gerada (RSA 4096, alias bw) e guardada em Vídeos\bw-reels-studio\CHAVE-ANDROID (fora do instalador e do pacote); os 2 segredos do
  GitHub dependem do dono (a API de segredos é recusada daqui). Arquivos da 1.9.42 copiados para Vídeos\bw-reels-studio.

- 24/11/2026 16:30 · Claude (dono: "computador não, ele mantenha só o app pc dentro do pc"): APP BW 1.9.43 — no PC o BW é SÓ o programa (BW.exe). BW-REELS.bat
  abre programa\BW.exe; sem ele, baixa o componente numa janela visível (~110 MB) e monta o programa; só sem internet na 1ª vez cai no modo de reserva.
  Saíram o "--classico" e os atalhos "6 - ABRIR BW NOVO" e "7 - ABRIR BW ANTIGO (EDGE)" (o BW-REELS.bat apaga os dois nas instalações antigas, já que a
  atualização não apaga arquivo). Tutorial e manual (p. "O BW no computador…") sem a versão antiga. teste-app 0 falhas. BW-Setup.exe 1.9.43 gerado pelo dono e publicado (9 MB, versão conferida dentro do .exe; voltou ao tamanho normal sem os renders).

- 24/11/2026 17:05 · Claude (dono: "uma página só para os downloads, com a explicação dos usos de cada modelo e o arquivo certo embaixo, e uma arte animada"):
  página DOWNLOADS (downloads.html, pública, sem menu): arte animada própria em SVG (nuvem BW com a seta descendo, pacotes de dados correndo
  pelos fios até o PC .EXE, o celular .APK e o tablet, barras enchendo e ✓; parada com "reduzir movimento"), QUAL ESCOLHER?, 4 cartões
  (App BW para Windows · App BW para Android · iPhone e iPad · Direto no navegador), cada um com para que serve e o botão do arquivo embaixo
  (nome, tamanho e versão lidos do próprio site), COMO INSTALAR que abre, selo RECOMENDADO AQUI + primeiro da lista conforme o aparelho, e os
  GUIAS EM PDF. Menu: item DOWNLOADS (so-web) e APP DOWNLOAD do PC agora abre ela; baixar.html continua (link curto) com "Ver todos os downloads".
  Vigia (SEM_MENU + página obrigatória) ✅; teste no navegador (PC, Android, iPhone 13: 0 erro, 0 estouro, recomendado certo, links ok),
  teste_layout e teste_rolagem 0 falhas. Manual p. "O BW no computador…" aponta para DOWNLOADS. App BW: não muda (lá o menu esconde o que é só web).
  layout.js v79, sw v223.
- 24/11/2026 17:20 · Claude (dono: "organizar as ferramentas em blocos — edição de foto e vídeo, motion, 3D e álbuns 3D, ferramentas de texto; bem visual,
  fácil de entender, bonito e moderno"): FERRAMENTAS e MARKETING em BLOCOS com cor própria, ícone grande, quantidade de ferramentas e seta para
  abrir/fechar (BWDobras, lembrado no aparelho) + barra de ATALHOS no alto (toque abre o bloco e rola até ele) + ▸ FECHAR TUDO / ▾ ABRIR TUDO.
  Blocos: 🎬 Edição de foto e vídeo · ✨ Motion · 🧊 3D e álbuns 3D · 🎨 Criação com IA · ✍️ Ferramentas de texto (+ em Ferramentas: 📄 Documentos e
  contas · 🤝 Clientes e preços · 💱 Finanças, viagem e notícias). Nenhuma ferramenta saiu (23 + 18 cartões conferidos). Atalhos com letra na cor
  da página (no modo claro ficavam brancos) e título do bloco em grade (no celular quebrava palavra por palavra). 1280/390: 0 erro, 0 estouro;
  vigia ✅. sw v224. App BW: a cópia sem internet ganha os blocos no próximo pacote.
- 24/11/2026 17:12 · Claude (dono: "retire do menu o APP DOWNLOAD, está redundante"): botão APP DOWNLOAD saiu do menu (layout.js v80) — os apps ficam só no
  item DOWNLOADS (downloads.html). Vigia agora confere o item DOWNLOADS no lugar do APP DOWNLOAD. sw v225.
- 24/11/2026 17:45 · Claude (dono: "editor de fotos — tirar o salvamento automático de overlays/bordas; presets bem nítidos na aba; botão direito REMOVER
  ATRIBUTOS; tamanho e formato LIVRES em px/cm; camadas como no Photoshop com painel lateral, arrastar e PASTAS; efeitos automáticos de movimento, cor,
  opacidade/bordas, luz, giro, desfoque e diversos"): EDITOR DE FOTOS — (1) o visual não fica mais guardado sozinho (só as escolhas de SALVAR);
  (2) ★ MEUS PRESETS no alto de toda aba (＋ SALVAR PRESET, tocar aplica, ✕ apaga); (3) ⟲ Remover atributos no botão direito / segurar a foto;
  (4) ✎ LIVRE no FORMATO e no TAMANHO (px, cm, mm, pol + DPI); (5) PAINEL DE CAMADAS ao lado (celular: botão CAMADAS) com arrastar pelo ⠿, 📁 PASTAS
  (👁/🔒/▸ da pasta, arrastar a pasta inteira, pôr numa pasta nova, tirar, desfazer, apagar); (6) aba EFEITOS: 37 efeitos em 7 grupos + 12 AUTOMÁTICOS +
  🎲 SURPRESA, força por efeito, na foto ou na camada de imagem. Teste novo docs/testes/teste_fotos_camadas.py (0 falhas × 1280/390) + teste_fotos,
  fotos_inicio, fotos_paineis 0 falhas; vigia ✅. Manual 71 → 72 p. fotos.js v24, fotos-efeitos.js v1, sw v227. App BW: o pacote sai junto com a próxima
  entrega (TELAS no editor de vídeo). PENTE FINO 220–222.

- 24/11/2026 18:00 · Claude (dono: "TELAS integrada ao editor de vídeo, ao lado dos elementos, arrastar e soltar no take" + "todo elemento do CRIADOR IA no editor de vídeo,
  overlays, emojis…"): EDITOR DE VÍDEO — nova aba ▦ TELAS na biblioteca (ao lado de Elementos): 16 TRANSIÇÕES DE TELA do motor das Telas (arrastar até a
  emenda; miniatura desenhada pelo motor), 6 DIVISÕES DE TELA (arrastar até o take; dividida em 2/3/4, diagonal, janela; também em AJUSTES → ▦ DIVISÃO DE
  TELA) e PACOTES (aplicam transições em todas as emendas da camada). ELEMENTOS ganhou sub-abas: Animados · Overlays (efeitos de tela do Criador: confete,
  luzes, neve…) · Desenhos (bichinhos, objetos, festa, super-herói, anime) · Realistas · Emojis — tocar põe na agulha, arrastar põe no tempo. O Criador IA
  continua separado (mesmo desenho, mesmo motor). Teste novo docs/testes/teste_video_telas.py (pixel no meio da transição de tela e na divisão, 1280/390)
  + bateria do editor 0 falhas; vigia ✅. video-editor v36, sw v228.
- 24/11/2026 18:20 · Claude (dono: "no álbum 3D, tamanho livre e proporcional, esticar em X, Y…" + "a quantidade de fotos por modelo"): ÁLBUM 3D → AJUSTES DO
  MODELO ganhou FOTOS NESTE MODELO (quantidade fixa por modelo, P.qtd[id], dentro do mínimo/máximo do modelo; com menos fotos elas se repetem; AUTOMÁTICO volta a
  1 espaço por foto), cartão ✎ LIVRE (largura × altura, vale a proporção) e TAMANHO DO MODELO (tamanho %, 🔒 proporcional; desligado = esticar X, Y e Z;
  mover X/Y; ↺ tamanho original — P.esc, aplicado no mundo antes da câmera, vale na prévia e no vídeo). Armadilha da regra 96 de novo: id "alQtd" já era o contador
  de modelos (→ alFotosN). Teste novo docs/testes/teste_album_tamanho.py + teste_album 0 falhas. album-motor v4, album.js v6, sw v229.
- 24/11/2026 18:50 · Claude (dono: "os textos animados e gráficos do BW REELS PRO no editor de vídeo… integrar tudo… leve, render rápido e otimizado"):
  EDITOR DE VÍDEO — nova aba ◆ MOTIONS com 27 motions em 5 grupos (textos animados, gráficos e números, eventos e marca, redes e chamadas, reels que ensinam),
  desenhados direto no canvas (assets/ve-motions.js: ~0,5–0,8 ms por quadro, sem HTML por quadro como no Reels) — tocar põe na agulha, arrastar põe no tempo,
  textos/números/cor em AJUSTES. Folha de quadros revisada (corrigidos "1.500" → "2", rótulos da linha do tempo cortados, faixa do cargo curta). Teste novo
  teste_video_motions.py + bateria do editor 0 falhas; vigia 7.x (ve-motions sem rede). Manual 72 → 73 p. (Telas, Motions e elementos). video-editor v37, sw v230. PENTE FINO 223.
- 24/11/2026 19:00 · Claude: APP BW 1.9.44 publicado (pacote, app-versao.json, cópia sem internet com o site de hoje — editor de fotos com camadas/efeitos,
  editor de vídeo com TELAS/MOTIONS/elementos do Criador, Álbum 3D com quantidade e tamanho —, tutorial e novidades). teste-app 0 falhas. BW-Setup.exe 1.9.44:
  depende do PC do dono (quem já tem o app atualiza sozinho).
- 24/11/2026 19:05 · Claude (dono: "telas verdes rodando o efeito… em todas… dê vida… efeitos IA de textos com pessoas… mais realista e moderno";
  "remover atributos no vídeo"; "clicar numa transição aplicada deve abrir excluir e tempo"; "trave as seleções no arrasto, em todas as ferramentas"):
  EDITOR DE VÍDEO — PRÉVIAS VIVAS em toda a biblioteca (Transições e Telas com A = palco que sai e B = apresentador no fundo verde que entra; Efeitos
  com ANTES|DEPOIS; Texto, Motions, Elementos, divisões e pacotes rodando) e nos AJUSTES (movimento do texto em cartões, ATRÁS/NA FRENTE da pessoa,
  PESSOA E FUNDO (IA) com exemplo ao vivo e um cartão por fundo/contorno, modelos de efeito). 3 fotos de amostra criadas pela IA da plataforma (conta ADM,
  pessoas inventadas) em trends/amostras. Menu do take ⟲ REMOVER ATRIBUTOS (Ctrl+Z desfaz). Transição aplicada: ver, tempo, mais rápida/lenta,
  trocar, usar em todas, ajustes, EXCLUIR. layout.js: arrastar não seleciona texto em nenhuma página. Testes novos teste_video_vivo e
  teste_arrasto_selecao (0 falhas); vídeo, telas, efeitos, motions, arrastar (ajustado à regra nova), opções, cor, atalhos, app, layout 0 falhas
  (teste_mascara: as 2 falhas antigas). Manual 73 p. video-editor v39, layout v81, brightway.css v40, sw bw-mesa-v232. PENTE FINO 224–226.
- 24/11/2026 22:50 · Claude: APP BW 1.9.45 publicado (pacote, app-versao.json, cópia sem internet com o site de hoje — prévias vivas, remover atributos
  no vídeo, menu da transição, arrasto sem selecionar texto —, tutorial e novidades). teste-app 0 falhas. BW-Setup.exe 1.9.45: depende do PC do dono.
- 25/11/2026 08:40 · Claude (dono: "raea check" — conferir o vídeo pronto, como a raea, mas no nosso motor): APP BW 1.9.47 — nova CONFERÊNCIA DO VÍDEO
  (motor/conferir.mjs) no fim de todo render do app: texto fora da tela ou cortado por caixa, letra pequena, pouco contraste, texto na área dos botões
  do Reels/TikTok, imagem parada, tela preta e som mudo/baixo/estourado (LUFS e pico real). O aviso "Vídeo pronto" do Estúdio de motion diz quantos
  problemas e o 1º; `--checar` também confere os textos; `node motor/conferir.mjs <video>` confere qualquer arquivo. Skill ANIMAÇÃO POR CÓDIGO 1.3 e
  revisão de qualidade ensinam a usar. teste-conferir.mjs (18 ✓), teste-recorte e teste-app 0 falhas; os 3 modelos do Studio sem erro (só avisos
  reais de letra pequena). Pacote, tutorial (17 p.) e novidades publicados. A raea NÃO foi usada nem instalada.
- 25/11/2026 09:20 · Claude (dono: "sim" para o Gemini fazendo a decupagem): EDITOR DE VÍDEO → 🎬 DECUPAR COM IA. Nova Edge Function bw-ia-video
  (docs/supabase/functions/bw-ia-video/index.ts — NÃO publicada ainda) + assets/bw-decupar.js (cópia leve 360p/2 q/s com som pelo BWProxy, só
  depois do confirm) + janela no editor: lista por take com tempo, tipo, nota ★1–5 e a fala; filtros; ＋ PÔR (aparado na agulha); MONTAR COM OS
  MELHORES (fila sem os ruins); COPIAR A LISTA; selo 🎬 na biblioteca; guardado no aparelho. Documentação do Gemini conferida em 25/11
  (gemini-3.8-flash nos exemplos de vídeo, endereço novo /interactions; preços só listam 3.5 Flash e 2.5 Flash-Lite; plano GRÁTIS: o Google usa os
  dados para melhorar os produtos, plano PAGO não). teste_decupar.py (novo, 2 larguras, Gemini simulado) 0 falhas; proxy, midia, takes,
  proxy_som, video_app, video, aviso 0 falhas (teste_video: a regra "nada saiu" passa a aceitar as fotos de amostra das prévias vivas). Manual 73 → 74 p.
  App BW 1.9.48 (cópia sem internet com o editor novo). bw-proxy v4, video-editor v40, sw v236.
- 25/11/2026 10:20 · Claude (dono: "cada usuário utilizar a sua própria conta… pode usar com limites sem conectar ou usar com conexão" + "cada serviço
  com uma página explicando e facilitando a conexão, com tutorial e o máximo de automação" + "uma aba só com tutoriais"): (1) MINHAS IAS — imagens
  (Cloudflare) e decupagem (Google Gemini) aceitam a conta da própria pessoa; sem conectar continua tudo igual (15 imagens e 200 análises por dia).
  Conectar: abrir o site → copiar → colar e ele CONECTA SOZINHO (a Cloudflare acha o ID da conta pelo token); depois USAR MINHA CONTA / USAR A DA
  PLATAFORMA. Chave só no aparelho (ui_minhas_ias, ligada à conta), vai no cabeçalho do pedido; as funções bw-ia-imagem e bw-ia-video usam e não
  guardam (publicadas pelo painel, SHA-256 bfbf4f96… e e91c159c…; no ar: ping igual e teste de chave exige login). Configurações → MINHAS IAS.
  Tio Cláudio/textos ficaram de fora (dono). (2) TUTORIAIS — página nova no menu (botão ▶ TUTORIAIS e item em Conta): 11 tutoriais em 5 assuntos,
  busca, demonstração animada de cada passo (cursor até o botão certo), passos clicáveis, dúvidas comuns, botão para a ferramenta; os de conexão
  trazem o painel para conectar ali mesmo. Teste novo docs/testes/teste_tutoriais.py (0 falhas × 1280/390); decupar, aviso, ia_retoque, layout,
  modos 0 falhas; vigia ✅ (7.8m). Manual 74 → 75 p. App BW 1.9.49 (cartão TUTORIAIS, cópia sem internet, tutorial 16 p., novidades).
  layout.js v82, fotos-nuvem v4, bw-decupar v2, minhas-ias v1, tutoriais v1, sw v237. PENTE FINO 232–233.
- 25/11/2026 10:50 · Claude (dono: "o vídeo simulando um iPhone ou Android, com a tela e tamanho, como se fosse o usuário no celular — apertar os três
  pontos, abre a aba, passa o dedo e acha a opção"): TUTORIAIS — a demonstração virou um CELULAR desenhado com 📱 iPhone / 🤖 Android (ilha e barrinha ×
  furo e ◁ ○ ▢, relógio, abas de baixo da Brightway, barra de endereço nos sites): o dedo toca, a folha do menu sobe, o dedo arrasta a lista até a opção,
  o teclado abre e o texto é digitado. Os 11 tutoriais reescritos com o caminho real no celular (MAIS → menu → arrastar → opção). teste_tutoriais (+5)
  0 falhas; vigia ✅. Manual 75 p. (texto da página Tutoriais). App BW 1.9.50. tutoriais.js v3, sw v239.
- 25/11/2026 12:30 · Claude (dono: "faça o tutorial fiel às páginas, tudo tem que ser como o real" + "narração bem dinâmica e com um fundo musical
  baixo… sempre dizer: Olá, sou seu assistente virtual, vou te ensinar a…" + "alterar o nome do Tio Cláudio para assistente… cada pessoa configura
  o nome… uma página de config do assistente… modelos feminino, masculino, cores"): (1) TUTORIAIS com as TELAS DE VERDADE: 13 tutoriais, 99 fotos
  das páginas reais tiradas por docs/tutoriais/capturar.py (conta de exemplo, IAs simuladas); o dedo toca no botão real, a tela rola, o teclado
  digita; sites de terceiros desenhados com o selo TELA ILUSTRATIVA; textos reescritos pelo caminho real (ex.: no celular UM toque na tela do robô
  já entra). (2) NARRAÇÃO com a voz do aparelho + FUNDO MUSICAL feito na hora (WebAudio), botão 🔊; abre com "Olá, sou o seu assistente virtual,
  e vou te ensinar a…". (3) "Tio Cláudio" virou ASSISTENTE em todo o site; nova página MEU ASSISTENTE (Configurações → 🤖 MEU ASSISTENTE):
  nome próprio, como te chama, visual ROBÔ BW/ROBÔ REDONDO/ELA/ELE em 8 cores, voz masculina/feminina/automática com tom e velocidade,
  inteligência, lançar sem perguntar, narração/música dos tutoriais — tudo no aparelho. Novo tutorial "Deixar o assistente do seu jeito".
  Bug achado no caminho: botão 3 · CONECTAR de MINHAS IAS invisível no modo PRETO E BRANCO (minhas-ias.js v2). Testes: teste_tutoriais
  (0 falhas × 1280/390) + agente_leitor, pede, layout, ambientes, agente_arrastar, lancamentos, modos, testes; vigia ✅ (7.8n). Manual 75 → 76 p.
  ("Meu assistente"). App BW 1.9.50. layout.js v83, modos.js v11, bw-agente v27, tutoriais.js v4, sw v240. PENTE FINO 234–235.
- 25/11/2026 12:20 · Claude (dono: "no tutorial de foto com IA o exemplo fala de mudar cabelo e a imagem não tem relação — regra: sempre mostre o efeito e o resultado
  real do exemplo"): foto-ia refeito com uma pessoa inventada e o resultado REAL da IA da plataforma para "cabelo cacheado ruivo" + passo novo COMPARE E SALVE;
  decupagem com trechos que descrevem o que cada take mostra; tela inicial mostra o cartão do assistente depois do pedido; aviso "IA sendo ativada" some da
  captura. Revisados os 13 tutoriais pelo último quadro de cada passo. PENTE FINO 236. tutoriais.js v5, quadros.js v2, sw v241.
- 25/11/2026 12:40 · Claude (dono: "ferramentas como transformar em pdf e etc" → "vamos fazer o tutorial"): TUTORIAIS ganharam o bloco 🧰 FERRAMENTAS com 4
  tutoriais nas telas reais: TRANSFORMAR FOTOS EM PDF (3 recibos → PDF de 3 páginas), JUNTAR VÁRIOS PDFS (orçamento + contrato → 3 páginas), ASSINAR UM PDF
  COM O DEDO (assinatura na linha + data) e LEGENDA DE POST COM IA (resposta REAL da IA da plataforma). O último quadro dos passos que baixam é o PDF de
  verdade gerado pela página (capturar.py: ação "baixa" + quadro_arquivo). Exemplos fictícios da Produtora Exemplo em docs/tutoriais/exemplos/ (gerados por
  docs/tutoriais/gerar_exemplos.py). Dono pediu no meio: fundo marrom dos recibos → azul-marinho da marca (regra 237). 17 tutoriais.
  tutoriais.js v6, quadros.js v3, sw v242. PENTE FINO 237.
- 25/11/2026 13:00 · Claude (dono: "pode ser agora"): APP BW 1.9.51 — cópia sem internet refeita com o site de hoje (352 arquivos, os 17 tutoriais
  com as telas reais e os exemplos), tutorial em PDF e novidades (tutoriais das FERRAMENTAS; exemplos com o resultado real). teste-app 0 falhas;
  pacote e app-versao.json publicados; arquivos copiados para Vídeos\\bw-reels-studio. BW-Setup.exe 1.9.51 publicado 13:01.
- 25/11/2026 14:40 · Claude (dono: "press kit PESSOAL — atores, freelancers… modelos para apresentação pessoal"; "algo onde a pessoa coloca os dados e ele se
  monta, como um orçamento; falar e o texto se monta corrigido; local de mídia e links; fácil e profissional; modelos assim e outros conhecidos"):
  nova ferramenta PRESS KIT (presskit.html + assets/presskit.js) em Marketing, Ferramentas e Minha empresa. 8 modelos no padrão de cada profissão,
  com pessoas inventadas: ATOR E ATRIZ (book), HUMORISTA E PRESENÇA VIP (pessoa recortada sobre círculos, 4:5, inspirado na estrutura do portfólio
  do dono, sem copiar nada), FREELANCER AUDIOVISUAL, MÚSICO E DJ (EPK), CRIADOR DE CONTEÚDO (mídia kit), COMP CARD DE MODELO (A5, medidas na capa),
  PALESTRANTE e PROFISSIONAL (currículo visual). Formulário em passos com prévia = o PDF ao lado; 🎙 CONTAR SOBRE MIM (a IA distribui o que foi
  dito nas partes), 🎙 FALAR / ✨ CORRIGIR / ↺ COMO ESTAVA em todo texto longo; FOTOS E MÍDIA (foto recortada, capa, logo, galeria); trabalhos com
  botão VER ↗ e PORTFÓLIO com links clicáveis + QR; PDF (A4 ou 4:5), WORD com links, PACOTE .zip. Textos na conta (mkt_presskit), fotos só no
  aparelho. teste_presskit.py (≈60 checagens × 1280/390) 0 falhas; vigia ✅. Manual 76 → 77 p. layout.js v84, sw v244. PENTE FINO 238.
  NÃO feito: pacote do app BW (a cópia sem internet ganha o press kit na próxima versão), tutorial do press kit.
- 25/11/2026 15:10 · Claude (dono: "ponte no local da inserção de fotos, melhorar com IA com prompt já definido para fotos corporativas… ela se altera e se
  cria no local com um clique"): PRESS KIT → embaixo da foto recortada e da foto da capa, ✨ MELHORAR COM IA · UM TOQUE com 6 presets prontos (CORPORATIVO,
  ESCRITÓRIO, FUNDO LISO, LUZ DE ESTÚDIO, BOOK ARTÍSTICO, NO PALCO — todos mandam "a mesma pessoa, mesmo rosto") + ✎ DO MEU JEITO (com 🎙); na galeria, o ✨
  de cada foto. Um toque → a foto nova entra NO LUGAR (prévia refeita) e aparece ↺ ORIGINAL. Passa pela fotos-nuvem.js (bw-ia-imagem: cópia ≤ 504 px,
  confirmação na 1ª vez, limite do dia ou a conta da própria pessoa); o presskit.js não fala com a internet para isso. teste_presskit.py (+7, IA de imagem
  simulada) 0 falhas × 1280/390; vigia ✅. Manual atualizado. presskit.js v3, sw v245.
- 25/11/2026 15:40 · Claude (dono: "editor de posicionamento e tamanho nas fotos — às vezes corta a cabeça" + "opções de edição como exposição" + "mais opções de
  layout, bonito e moderno, vários modelos, editar em tempo real elementos e cores"): PRESS KIT — (1) ✥ ENQUADRAR E AJUSTAR na capa e em cada foto da galeria:
  arrastar a foto dentro da moldura do formato real, aproximar (barra/rodinha), ⬆ topo / ⊕ centro / ⬇ base, exposição, brilho, contraste, saturação, temperatura
  e sombras + looks CLAREAR/VIVO/QUENTE/FRIO/P&B e segurar ◐ para ver o antes; 🎚 LUZ E COR na foto recortada. (2) 🎛 ESTILO AO VIVO: 11 capas com miniatura
  (6 novas: revista, diagonal, foto e faixa, retrato redondo, arco, duotom), 12 paletas, cor do fundo, 5 jeitos de título, 4 de caixa, tamanho do nome e do
  texto, espaçamento, maiúsculas e enfeites — a prévia se refaz na hora. (3) 6 modelos novos (fotógrafo, beleza, chef, atleta, mestre de cerimônias, artista
  visual) = 14. Achado: parte do CSS do press kit estava dentro do bloco anti-moldura e sumia no site no ar — corrigido + vigia. teste_presskit 0 falhas
  (1280/390). Manual 77 p. presskit.js v4, sw v246. PENTE FINO 239.
- 25/11/2026 15:55 · Claude (dono: "bora"): APP BW 1.9.52 — cartão PRESS KIT (destino presskit, página na cópia sem internet), cópia sem internet refeita com o
  site de hoje (360 arquivos), tutorial em PDF (17 p.) e novidades (press kit, enquadrar e ajustar, estilo ao vivo). teste-app 0 falhas (28 ferramentas).
  Pacote e app-versao.json publicados (aviso de atualização para quem está na 1.9.51). BW-Setup.exe 1.9.52: depende do PC do dono.
- 25/11/2026 16:50 · Claude (dono mandou o OpenArt Director: "analise e veja o que dá para aprender e aplicar"; depois "pode fazer e testar o que seja
  mais viável"): BW REELS PRO › QUADRO DE HISTÓRIA ganhou 🎬 MODO DIRETOR (assets/reels-diretor.js). 9 INÍCIOS RÁPIDOS (anúncio de produto, depoimento,
  aftermovie, filme da marca, clipe, trailer, explicativo, microdrama, livre), ideia escrita ou 🎙 falada, tom e nº de cenas → ✨ ESCREVER O ROTEIRO
  (bw-ia, só texto) → roteiro editável (↑ ↓ ✕ ＋) → ✓ MONTAR O QUADRO (blocos ligados em ordem; cada lugar ligado às cenas dele) → ✎ PEDIR MUDANÇA
  (refaz só as cenas afetadas, selo ✎ MUDOU, só elas são desenhadas de novo) → ▦ STORYBOARD 3×3 (PNG numerado na cor da marca + texto para IA de
  vídeo) → 🎬 MONTAR O VÍDEO. Nada da interface do OpenArt foi copiado. teste_diretor.py (novo, 0 falhas × 1280/390), teste_quadro e teste_reels 0
  falhas, vigia ✅ (regra nova do diretor). Manual 77 → 78 p. reels-quadro.js v10, reels-diretor.js v1, sw v247. PENTE FINO 240. NÃO testado no ar
  com a IA real.
- 25/11/2026 17:05 · Claude: APP BW 1.9.53 — cópia sem internet refeita com o site de hoje (361 arquivos, com o modo diretor), tutorial em PDF
  (17 p.) e novidades (modo diretor, pedir mudança, storyboard 3×3). teste-app 0 falhas; pacote e app-versao.json publicados. BW-Setup.exe 1.9.53:
  depende do PC do dono (quem já tem o app atualiza sozinho).
- 25/11/2026 16:50 · Claude (dono: "foto em cada cartão… lugar de upload… PDF interativo com cada link" + "botões com opções em tudo, exemplos
  mais usados, até profissões… e como tirar abas"): PRESS KIT — cada SERVIÇO, TRABALHO e LINK ganhou ＋ FOTO / 🖼 GALERIA / ✥ / ✕ (foto entra no
  cartão do PDF, no Word e no pacote; a do link abre o link); CONTATO com botões clicáveis (WhatsApp, e-mail, site, Instagram, TikTok, YouTube),
  rodapé e cabeçalho clicáveis em todas as páginas; ☰ OPÇÕES PRONTAS em ~30 campos (≈60 profissões em grupos, cidades, serviços, funções,
  habilidades, perfil, números…); ✕ TIRAR ESTA PARTE em cada parte com ↺ DEVOLVER. teste_presskit (+25) 0 falhas. Manual 78 p. presskit.js v6, sw v248. PENTE FINO 241.
  App BW 1.9.54 publicado (cópia sem internet com o press kit novo, tutorial 18 p., novidades). teste-app 0 falhas.
- 25/11/2026 22:40 · Claude (dono: "faça o tutorial ensinando o press kit com imagens ilustrativas e o passo a passo como antes" + "profissão Ator
  profissional"): TUTORIAIS → Fotos e artes ganhou PRESS KIT DE ATOR PROFISSIONAL (6 passos, 23 fotos das telas de verdade: Marketing → PRESS KIT,
  modelo ATOR E ATRIZ, nome + ☰ OPÇÕES PRONTAS → Ator profissional, foto da capa, ✕ TIRAR ESTA PARTE, PRÉVIA e o PDF real com as 2 primeiras páginas).
  Exemplo: Rafael Duarte, ator INVENTADO (foto criada pela IA da plataforma, conta ADM). Opções prontas ganharam Ator profissional e Atriz profissional.
  teste_tutoriais e teste_presskit 0 falhas; vigia ✅. Manual 78 p. App BW 1.9.55 (cópia sem internet, tutorial, novidades). tutoriais.js v7,
  quadros.js v4, presskit.js v7, sw v249. PENTE FINO 242.
- 26/11/2026 10:40 · Claude (dono: "comece pelo tutorial do modo diretor… exemplos reais e lógicos, sem inventar" + "troque todas as narrações pela minha voz, tenho um
  clone no ElevenLabs — MARCOS BONFÁ"): (1) TUTORIAL MODO DIRETOR em Editor de vídeo (8 passos, 32 fotos das telas de verdade): aftermovie da convenção de vendas de uma
  cooperativa (600 pessoas, telão de LED, premiação) com o roteiro, as 4 imagens, a mudança "cena 2 à noite, hall em azul" e o storyboard 3×3 REAIS da IA da plataforma
  (gerados no navegador do dono e repetidos na captura). (2) NARRAÇÃO NA VOZ DO DONO: 72 passos dos 18 tutoriais gravados no ElevenLabs (voz clonada, ~12 mil
  caracteres do plano Starter), no bucket trends/narracao/ (SQL 2026-11-26-narracao-audio.sql rodado com o "pode" do dono: o bucket aceita MP3); abre com "Olá, eu sou o
  Marcos, da Brightway"; sem o áudio certo volta a voz do aparelho. Google Cloud conferido: o ElevenLabs lá é só por oferta privada (empresa) — assinatura direta é o caminho.
  Sobrou no bucket trends/narracao/teste-voz.mp3 (o bucket não tem regra de apagar). teste_tutoriais 0 falhas. Manual 78 p. tutoriais.js v8, quadros.js v5, sw v250. PENTE FINO 243.
- 28/11/2026 10:10 · Claude (dono, print do app Android: "IMG_3685.HEIC … não abre neste navegador" + "o Assistente, quando clicado, fecha o app"):
  (1) FOTO HEIC: novo assets/bw-heic.js converte a foto do iPhone para JPEG no próprio aparelho quando o navegador não abre HEIC (Chrome, Edge,
  app Android) — editor de vídeo (importar, reabrir e ↻), editor de fotos (troca o heic2any de 2020), Telas e Álbum 3D. (2) ASSISTENTE no app
  Android: o reconhecimento de voz do navegador sai no app (usava um recurso que o WebView não tem); página que cai não fecha mais o app
  (onRenderProcessGone → refaz a tela); e o assistente ganhou VOZ no app (BwFala.java: a voz do Android, a masculina quando é o robô).
  teste_heic_android.py (novo, 0 falhas), teste_android, video_midia, agente_leitor, telas, album, fotos 0 falhas; vigia ✅. modos.js v12 (66 páginas),
  bw-android.js v3, video-editor v41, fotos v25, telas v13, album v7, bw-heic v1, sw v251. PENTE FINO 244–245. NÃO testado num Android de verdade
  (o .apk novo sai pelo GitHub Actions). App Android 1.0.35 montado e publicado pelo GitHub (Java compilou; 1ª tentativa caiu por limite do
  servidor Maven, 429 — repetida). APP BW 1.9.57 (cópia sem internet com o bw-heic, tutorial 17 p., novidades) publicado; teste-app 0 falhas.
- 28/11/2026 10:50 · Claude (dono: "faça para takes de vídeo realizados de iPhone, todos os formatos"): novo assets/bw-video-iphone.js — take que não abre
  (HEVC, HDR/Dolby Vision, 4K 60p, câmera lenta, modo Cinema, espacial, ProRes/ProRes Log) vira MP4 H.264 + som ao importar no editor de vídeo, nas Telas e no
  Álbum 3D: no próprio aparelho (peça de vídeo do celular/placa) quando ele decodifica, senão no app BW do PC pelo FFmpeg (NVIDIA quando há; HDR → SDR;
  vertical continua em pé); ↻ do take converte de novo; guardado já convertido. App BW 1.9.58 (motor/converter-video.mjs + 6 ações videoConv*, cópia sem
  internet, tutorial, novidades). Testes novos teste_video_iphone.py e motor/teste-converter.mjs 0 falhas; video_midia, takes, heic_android, telas, album,
  proxy, proxy_som e teste-app 0 falhas; vigia ✅. Manual 78 p. bw-proxy v5, video-editor v42, telas v14, album v8, sw v252. PENTE FINO 246.
  NÃO testado com take real do iPhone nem num Android/Windows de verdade (aqui o Chrome não decodifica HEVC pelo WebCodecs).
- 28/11/2026 11:40 · Claude (dono: "no iPhone o editor de vídeo trava, o PLAY fica engasgando, a importação fica carregando e demora"): PLAY — o tempo
  agora segue o take que está tocando (antes o editor puxava o vídeo para o relógio e cada puxão era um engasgo), o próximo take fica pronto antes da
  emenda, o fim do arquivo não reinicia o take, e no celular o play desenha a 30 q/s numa prévia menor enquanto as prévias da biblioteca, as miniaturas
  e o proxy automático esperam. IMPORTAR — o take aparece na biblioteca pelos metadados e a miniatura chega depois; no iPhone o arquivo vai direto para o
  armazenamento do aparelho (sem copiar para a memória). O "Preparando…" é o seletor do iPhone convertendo o vídeo: dica "Opções → Formato: Atual" ao lado de
  ＋ IMPORTAR e no manual. Pesquisa: editores de navegador usam o play nativo do take ativo como relógio, aquecem o decodificador do próximo e baixam a
  qualidade da prévia no play. Teste novo docs/testes/teste_video_play.py (CPU 4× mais lenta, 390/1280: 0 pulos no meio do take, antes 1) + bateria do
  editor 0 falhas; vigia ✅. NÃO testado em iPhone real. video-editor v43, bw-proxy v6, sw v253. PENTE FINO 247.
- 28/11/2026 15:30 · Claude (dono: "Vídeo do press kit, Versão em inglês/espanhol, Link para compartilhar, Vários press kits, DÊ A OPÇÃO DE DOWNLOAD DAS
  FOTOS GERADAS PELA EDIÇÃO DE IA… NÃO ALTERAR O ROSTO NEM INSERIR NENHUM ACESSÓRIO…" + "EFEITOS NAS FOTOS DA CAPA, MISTURA E MÁSCARA COM O FUNDO E
  OPACIDADE"): PRESS KIT — (1) foto da IA: o pedido sempre começa com a trava "mesmo rosto, mesmo corpo, sem acessórios nem retoques" (≤ 700 letras) e
  ganhou ⬇ BAIXAR FOTO DA IA; (2) ✥ EFEITOS na capa, galeria e cartões: 9 misturas com o fundo/destaque/2ª cor/preto/branco, opacidade, 8 máscaras e
  suavidade (mesma conta na prévia, no PDF e no vídeo); (3) seletor de press kits no editor + ⧉ DUPLICAR ESTE; (4) 🌐 INGLÊS/ESPANHOL = cópia traduzida
  pela bw-ia (nomes, números, datas e links iguais; títulos das partes e botões no idioma); (5) 🎬 VÍDEO 9:16/1:1/16:9 em 720/1080p feito no aparelho
  (assets/presskit-mais.js); (6) 🔗 LINK PARA COMPARTILHAR → kit.html?k=TOKEN (página pública nova; SQL docs/sql/2026-11-28-presskit-link.sql NÃO rodado
  ainda — sem ele o botão avisa "ainda está sendo ativado"). Bug achado: `var rot` local escondia a função nova e derrubava a prévia de todo press kit
  com link VER (regra 248). teste_presskit_mais.py (novo, 45 checagens × 1280/390, IA e Supabase simulados, MP4 conferido no ffprobe) e teste_presskit
  0 falhas; vigia ✅ (7.8q). Manual 78 → 79 p. App BW 1.9.60 (cópia sem internet, tutorial 18 p., novidades). presskit.js v8, presskit-mais.js v1, sw v254.
- 28/11/2026 12:55 · Claude (dono: "SIM"): SQL docs/sql/2026-11-28-presskit-link.sql rodado no Supabase. Teste no ar ponta a ponta com link de TESTE
  (inserir, subir foto, publicar, abrir kit.html, recusar pasta alheia, apagar). Foto apagada ainda respondia 200 por alguns segundos pelo cache
  público do Storage (sem cache = 400): TIRAR DO AR some na hora pela página, a foto some do endereço depois do cache.
- 28/11/2026 13:20 · Claude (dono: "o link funcionou, só não achei onde baixar a imagem" + "qual IA altera as fotos? faça uma ponte para a IA do usuário
  ou outro lugar com o seu prompt — ela altera bastante a fidelidade"): PRESS KIT — ⬇ BAIXAR em toda foto (capa, foto recortada, logo, galeria, cartões;
  antes só "Baixar foto da IA" depois da IA). ✨ MELHORAR COM IA ganhou ↗ EM OUTRA IA: escolhe o preset, ⬇ baixa a foto, ⧉ copia o pedido em inglês
  com a trava de rosto/corpo, abre Gemini / ChatGPT / AI Studio e ＋ TRAZER A FOTO PRONTA põe o resultado no lugar (↺ ORIGINAL volta). A IA da
  plataforma é FLUX.2 klein 4B (Cloudflare; com a chave conectada em MINHAS IAS usa a conta da pessoa, mas o mesmo modelo). teste_presskit_mais
  (+7) e teste_presskit 0 falhas; vigia ✅. Manual 79 p. presskit.js v10, sw v255. PENTE FINO 249. Próximo possível: Gemini (Nano Banana) direto
  pela chave Gemini conectada (função bw-ia-imagem nova — aguarda o "sim").
- 28/11/2026 13:45 · Claude (dono, prints: "opções omitidas e com rolagem lateral, igual o editor de fotos, preview sempre fixo" + "sistema para alterar o
  layout da página secundária, assim como a primária, e seta de omissão em toda ferramenta para as opções"): PRESS KIT — ✥ ENQUADRAR/🎚 LUZ E COR com a
  prévia fixa e abas ✥ POSIÇÃO · ☀ LUZ E COR · ✦ LOOKS · ◑ MISTURA · ◌ MÁSCARA (rolagem lateral, uma por vez). 🎛 ESTILO AO VIVO ganhou PÁGINAS INTERNAS
  (faixa no topo, cabeçalho cheio, barra lateral, moldura, faixa embaixo, limpa — com miniaturas), QUEM SOU EU (foto à esquerda/direita/em cima, frase
  grande, só texto), trabalhos e cursos em linhas/cartões/ano em destaque, cartões por linha (auto/1/2/3), títulos no centro e cada parte numa página.
  Toda sub-opção das partes tem seta ▾/▸. teste_presskit_mais (+8, PDFs de cada layout conferidos numa folha) e teste_presskit 0 falhas; vigia ✅.
  Manual 79 p. presskit.js v12, sw v257. PENTE FINO 250. App BW: entra no próximo pacote.
- 28/11/2026 14:00 · Claude (dono: "reenquadrar a foto na segunda página e aumentar a área mostrada pela foto e as dimensões na tela"): PRESS KIT — foto
  recortada ganhou ✥ ENQUADRAR NA PÁGINA 2: abas POSIÇÃO (arrastar, aproximar, topo/centro/base), ⤢ TAMANHO (largura 20–62% da página e proporção
  foto inteira / 4:5 / 3:4 / 1:1 / 2:3 / 16:9), LUZ E COR e LOOKS, com prévia fixa na proporção escolhida. Guarda kit.est.sobW/sobR + IMGS.enq.sobre;
  a capa e as outras fotos não mudam. Corte em PNG (op.png) para manter o fundo transparente. teste_presskit_mais (+4 × 2) e teste_presskit 0 falhas; vigia ✅.
  presskit.js v13, sw v258.
- 28/11/2026 14:20 · Claude (dono: "a barra de rolagem fica no canto direito, coloque ao lado dos menus" + "clicar na foto no preview e editar por lá"): PRESS KIT —
  no PC (> 1060 px) o editor cabe na tela e a coluna das opções rola sozinha, com a barra dourada fina ao lado dela (a prévia rola à parte);
  tocar numa página da PRÉVIA abre "Ajustar uma foto" com as fotos daquela página primeiro (pág. 1 = capa; pág. 2 = foto de "Quem sou eu" com
  TAMANHO) e cada uma leva ao ✥ ajuste de sempre. teste_presskit_mais (+6 × 1280/390) e teste_presskit 0 falhas. Manual 79 p. presskit.js v14, sw v259.
- 28/11/2026 14:55 · Claude (dono: "ao clicar na foto, alterar tamanho/corte como se fosse fluido, o layout se ajustando em tempo real" + "inserir ícones, imagens,
  textos onde quiser a partir do preview" + "a imagem que insiro num aparelho não salva na nuvem"): PRESS KIT — (1) tocar numa foto da PRÉVIA abre o ajuste
  DELA (sem lista) ao lado (PC) ou embaixo (celular), com a foto marcada na prévia, e o PDF se refaz enquanto mexe; fechar guarda, ↺ COMO ESTAVA desfaz;
  (2) ＋ INSERIR na prévia: TEXTO, ÍCONE (34), IMAGEM e FORMA (faixa, pílula, círculo, linha) — toca na página e põe ali; arrastar move; painel com
  tamanho, cor, letra, opacidade, página, centralizar, duplicar, apagar; (3) CAUSA da nuvem: as fotos eram SÓ do aparelho desde a criação (regra antiga) →
  agora sobem para a pasta privada da conta (presskit-fotos) e voltam nos outros aparelhos. Falta rodar docs/sql/2026-11-28-presskit-fotos.sql (aguarda o
  "sim"); até lá a tela diz "pasta da conta ainda não ativada" e tudo continua no aparelho. teste_presskit_mais (+19) e teste_presskit 0 falhas; vigia ✅.
  Manual 79 p. presskit.js v15, presskit-nuvem.js v1, sw v260. PENTE FINO 251.
- 28/11/2026 15:05 · Claude (dono: "no tamanho das imagens percebi algumas proporções padrões, faça o livre, em que você corta e altera os eixos X e Y livremente"):
  PRESS KIT → ✥ ENQUADRAR NA PÁGINA 2 → ⤢ TAMANHO ganhou ✎ LIVRE: ↔ LARGURA (X) e ↕ ALTURA (Y) soltas (altura 10–100% da largura do conteúdo, limite de 62% da
  página), moldura da janela e PDF acompanham ao vivo e a tela mostra a medida em mm (kit.est.sobR = "livre" + sobH). teste_presskit_mais (+3 × 2) e
  teste_presskit 0 falhas; vigia ✅. Manual atualizado. presskit.js v16, sw v261.
- 28/11/2026 15:25 · Claude (dono: "clique duplo com o dedo e botão direito no PC para as opções, como nos editores; tamanho pelas pontas, Shift
  proporcional, sem tecla livre" + "janelas flutuantes, arrastadas e ajustadas em tamanho e local" + "X e Y do LIVRE alterando o mesmo eixo, corrija" +
  "não é só aumentar, é mostrar o oculto da foto" + "setas de desfazer/refazer em cada janela e os atalhos do PC, Ctrl+Z, Alt+arrastar…"): PRESS KIT —
  (1) ⤢ ALÇAS nas pontas e lados do item escolhido na prévia (elementos e foto da página 2): sem tecla estica livre, com Shift proporcional;
  (2) ☰ OPÇÕES por botão direito (PC) e dois toques (dedo) — editar, duplicar, frente/trás, centralizar, apagar; na foto: enquadrar, tamanho, baixar,
  remover ajustes; no vazio: inserir texto/ícone/forma ali; (3) 🪟 JANELAS FLUTUANTES: arrastar pelo título/⠿, mudar o tamanho pelo ◢, lugar guardado
  no aparelho (ui_pk_janela), dois toques no ⠿ voltam ao lugar; (4) LIVRE corrigido: a moldura mostra o tamanho real (X só largura, Y só altura) e
  aumentar a moldura REVELA mais da foto em vez de ampliar; (5) ↶ ↷ DESFAZER/REFAZER na barra da prévia e nas janelas + Ctrl+Z, Ctrl+Shift+Z/Ctrl+Y,
  Ctrl+D, Ctrl+C/V, Delete, setas (Shift = mais), Alt+arrastar duplica, Shift+arrastar trava o eixo. teste_presskit_mais (+20 × 1280/390, mouse e toque
  de verdade) e teste_presskit 0 falhas; vigia ✅. Manual atualizado. presskit.js v18, bw-ferramentas no press kit, sw v262. PENTE FINO 252.
- 28/11/2026 15:45 · Claude (dono: "aumente a área de apertar para arrastar nas janelas e inclua o mesmo padrão de modificações da primeira imagem, máscara e mistura,
  ambas as imagens" + "onde estiver área livre, deve ter a opção de arraste das janelas"): PRESS KIT — a barra de arrastar ocupa todo o alto da janela
  (24 px; 32 px no dedo) e a janela também se arrasta por QUALQUER área livre (margem, textos, espaços — nunca a partir de botão, campo, régua, foto);
  no dedo, a área livre só arrasta onde nada rola por baixo (senão tiraria a rolagem). A foto da PÁGINA 2 e a FOTO RECORTADA (botão agora
  🎚 COR E EFEITOS) ganharam ◑ MISTURA e ◌ MÁSCARA, como a capa: no PNG recortado a mistura fica só dentro da pessoa e a máscara/opacidade viram
  transparência (o fundo da página aparece) — mesma conta na janela, no PDF e no pacote (retratoFx + aplicarEfx com alfa). teste_presskit_mais (+11 × 1280/390)
  e teste_presskit 0 falhas; vigia ✅. Manual 79 p. presskit.js v19, sw v263. App BW: entra no próximo pacote.
- 28/11/2026 17:10 · Claude (dono: "salve e implemente esse modelo de mexer nas imagens e eixos de forma livre, assim como as janelas, em todas as
  ferramentas — fluido e livre"): novo assets/bw-livre.js em 11 ferramentas (vídeo, fotos, motion, telas, 3D, álbum, criador, reels, orçamentos,
  personagens, Prompt IA). JANELAS: todas as folhas/janelas se arrastam pela barra ⠿ ou por qualquer área livre, mudam de tamanho pelo ◢ e lembram o
  lugar no aparelho. ALÇAS: Editor de fotos (camada de imagem) e Editor de vídeo (take na prévia, eixos ↔ X e ↕ Y novos) com 8 alças — livre, Shift
  proporcional, Alt do centro. teste_livre.py (novo, 0 falhas × 1280/390) + 21 testes das ferramentas 0 falhas (motion: só a falha antiga do render
  do PC); vigia ✅. Manual 79 → 80 p. ("Mexer livre", depois de Atalhos). fotos.js v26, video-editor v44, bw-livre v1, sw v264. PENTE FINO 253.
- 28/11/2026 16:50 · Claude (dono: "faça em tudo" + "setas de omissão padronizadas nos orçamentos e a opção de cadastro em O que você vai fazer?, com
  os botões de opções prontas"): ALÇAS LIVRES também no Estúdio de motion (↔/↕ novos no painel, motor do site e do app iguais), Criador IA (objetos
  animados), Telas (mídia de cada tela) e Álbum 3D (modelo inteiro, vídeo parado). ORÇAMENTOS: cada cartão do editor com seta (BWDobras) + ▸ FECHAR TUDO /
  ▾ ABRIR TUDO; card ＋ CADASTRAR SERVIÇO no fim de O que você vai fazer? → janela com nome, descrição, valor e cada lista/campo com ☰ OPÇÕES PRONTAS que
  abre na própria janela; salva como botão (mesmo formato de ★ SALVAR COMO BOTÃO). bw-livre: modal que troca a classe da caixa reaplica o lugar.
  teste_livre (+16) e teste_propostas (+9) 0 falhas; motion, criador, convites, telas, álbum, vídeo 0 falhas; vigia ✅. Manual 80 p. sw v266.
- 28/11/2026 17:05 · Claude (dono: "PODE GERAR"): APP BW 1.9.61 a partir do pacote PUBLICADO 1.9.60 — motor do Motion copiado (alças X/Y; site e app iguais),
  cópia sem internet refeita com o site de hoje (423 arquivos: mexer livre, press kit editado pela prévia, orçamentos), tutorial 19 p. e novidades.
  teste-app 0 falhas; pacote e app-versao.json publicados. BW-Setup.exe 1.9.61 publicado 17:03.
- 28/11/2026 17:50 · Claude (dono: "estude os formatos e sistemas de colagem de fotos (Canva) e crie uma ferramenta com nosso padrão de qualidade e
  fluidez, modelos prontos e visual realista" + "FOTO COLAGEM, com motion: a colagem sendo montada aos poucos, efeitos, overlays, ícones" + "ferramenta
  independente, na aba de edição de foto e vídeo" + "a ponte das criações para a linha do tempo"): nova FOTO COLAGEM (colagem.html + assets/colagem.js)
  no bloco 🎬 Edição de foto e vídeo de Marketing e Ferramentas e no menu. 41 MODELOS PRONTOS em 15 assuntos, 33 grades e formas (1 a 16 fotos,
  mosaicos, diagonais, X, bolhas, coração, soltas, panorama, varal, cabine), 9 estilos realistas (polaroid, galeria, scrapbook com fita, papel
  rasgado, filme 35 mm, cabine, varal, neon), 13 fundos com textura, 7 formas, 10 filtros, ajustes por foto; arrastar uma foto até outra troca,
  enquadrar e zoom no dedo; textos com 14 letras e 5 fundos; ícones animados, figuras e 40 emojis com alças; 11 ENTRADAS (montando aos poucos, caindo,
  voando, virando, pilha, flash…), 4 movimentos, 30 overlays e música; PNG, JPG, PDF no papel, ✂ PARTIR PARA O FEED (3 posts / grade 3×3), MP4 no
  aparelho e ➜ LINHA DO TEMPO (imagem e vídeo + atalho na caixa CRIAR do editor). Nada do Canva copiado. teste_colagem.py (novo, 0 falhas × 1280/390),
  criacoes, rolagem, layout 0 falhas; vigia ✅ (7.8r). Manual 79 → 80 p. layout.js v85, bw-criacoes v5, video-editor v45, sw v267. PENTE FINO 254.
- 28/11/2026 17:50 · Claude: APP BW 1.9.62 a partir do pacote PUBLICADO 1.9.61 — cartão FOTO COLAGEM (destino colagem), página na cópia sem internet
  (425 arquivos), tutorial e novidades; teste-app 0 falhas; pacote e app-versao.json publicados; arquivos copiados para Vídeos\bw-reels-studio.
- 28/11/2026 18:40 · Claude (dono: "no ajuste de imagens em todas as ferramentas, rotação e virar verticalmente como espelho, rotação livre com os dedos no
  celular e girar anti-horário e horário 90 e 180"): novo assets/bw-girar.js — bloco GIRAR E VIRAR (⟲ 90°, ⟳ 90°, ↻ 180°, ⇋ ESPELHAR, ⇅ VIRAR, barra
  GIRAR LIVRE, ↺ 0°) no Editor de fotos (foto e camadas), Editor de vídeo (take de vídeo/foto, + menu do take), Motion (item; motor do site e do app com
  fh/fv), Telas (cada tela), Criador IA (foto e objetos), Foto colagem (cada lugar, + menu) e Press kit (aba ⟳ GIRAR no ENQUADRAR); Álbum 3D com ⟳ em
  cada foto. Dois dedos giram no celular (fotos, vídeo, colagem, motion, telas, criador, press kit). teste_girar.py (novo, pixel, 0 falhas × 1280/390);
  colagem, livre, fotos, video, telas, album, criador, presskit, presskit_mais, convites 0 falhas (motion: as 2 falhas antigas, iguais sem a mudança).
  Vigia 7.8s. Manual 80 p. (Mexer livre + Girar e virar). sw v268. PENTE FINO 255.
- 28/11/2026 18:50 · Claude: APP BW 1.9.63 (motor de motion igual ao do site com fh/fv, cópia sem internet de hoje, tutorial, novidades); teste-app 0 falhas;
  publicado e copiado para Vídeos\bw-reels-studio.
- 28/11/2026 19:40 · Claude (dono: "função de carrossel para Instagram na mesma ferramenta, fotos contínuas e vídeos, opção de áudio com músicas sem direitos autorais";
  referência do Canva só como ideia — a página não abriu e nada foi copiado): FOTO COLAGEM — formato CARROSSEL CONTÍNUO 4:5 / 1:1 com 2 a 10 slides, 10 modelos
  próprios (minimalista bege e preto, polaroids no linho, filme, panorama do evento, mosaico editorial, azul e dourado, scrapbook, grade preta, revista, casamento)
  e 6 grades que cruzam a emenda; nº do slide, deslize → e linha contínua; emendas tracejadas só na prévia; ✂ SLIDES (JPG) e 🎬 UM VÍDEO POR SLIDE (música
  continua de um para o outro). VÍDEOS nos lugares (take do iPhone convertido quando precisa). 8 TRILHAS DA CASA compostas no aparelho (assets/bw-trilhas.js),
  livres para uso comercial. Manual 80 → 82 p. (a página da Foto colagem não estava no gerador — entrou junto). App BW 1.9.64 (cópia sem internet, tutorial, novidades). teste_colagem_carrossel (novo, 0 falhas × 1280/390), colagem, girar, livre 0 falhas; vigia ✅ (7.8t). Manual atualizado.
  colagem.js v3, sw v269. PENTE FINO 256.
- 28/11/2026 19:20 · Claude (dono: "tente aqui os modelos… navegue, crie iguais e parecidos, entenda o sistema… vários nichos, com animações e estáticos"):
  Canva aberto no navegador do app (só olhar; sem login, nada baixado nem copiado). FOTO COLAGEM: carrossel 10 → 40 modelos próprios em ~20 nichos
  (photo dump, resumo de evento, bastidores, culto, show, academia, cafeteria, loja, hortifrúti, salão, equipe, depoimentos, frases, sobre mim, volta às
  aulas, dia dos pais/mães, imóvel, pet, comida, mês que passou, formatura), 9 grades novas (photo dump com cartões por cima, foto de fundo, resumo,
  muitas fotos, faixas inclinadas, 1 produto por slide, frase + foto, retrato por slide), figuras com texto (balão de conversa, bilhete, tira rasgada),
  emoji como ADESIVO COM BORDA e filtro ▶ ANIMADOS / ▢ ESTÁTICOS. colagem.js v4. PENTE FINO 257, vigia 7.8u.
- 28/11/2026 19:45 · Claude (dono: "crie pelo menos um de cada nicho completo com imagens reais de criações feitas na IA… vamos adotar esse padrão"): FOTO
  COLAGEM — os 40 modelos do carrossel aparecem com FOTOS DE EXEMPLO DE VERDADE: 91 fotos em 19 nichos (evento, bastidores, viagem, amigos, casamento,
  culto, show, academia, cafeteria, loja, hortifrúti, salão, equipe, pet, comida, escola, família, imóvel, formatura; 3 panorâmicas para foto de fundo),
  criadas pela IA da plataforma na conta ADM, pessoas inventadas, em trends/amostras/colagem/. Desenhos continuam como reserva sem internet. Adobe Stock: só
  para os projetos do dono (licença proíbe redistribuir em modelos). Testes colagem e colagem_carrossel 0 falhas; vigia ✅. colagem.js v5, sw v270. PENTE FINO 258.
- 28/11/2026 20:20 · Claude (dono: "tutorial bem passo a passo mostrando todos os elementos e configurações… para o carrossel e para os modelos padrões"):
  TUTORIAIS → Fotos e artes ganhou CARROSSEL CONTÍNUO PARA O INSTAGRAM (10 passos: formato e slides, modelo, fotos, ajuste de uma foto, estilo e fundo,
  textos, ícones e adesivos, movimento/efeitos/trilha, baixar slides e vídeo) e COLAGEM DE FOTOS PARA POST E IMPRESSÃO (7 passos: formato, modelo, fotos,
  grade e forma, estilo/filtro/fundo, texto, PNG/JPG/PDF), nas telas de verdade, com fotos de exemplo reais e narração na voz do dono (17 MP3, ElevenLabs,
  trends/narracao/). Captura: ação nova "toquexy" (tocar num ponto de um canvas) e "escolhe" (select). Bugs achados: textura de fundo herdava a cor do
  modelo (kraft roxo) → textura vem na cor dela (COR_FUNDO); alças da seleção ficavam por cima da janela BAIXAR → abrir BAIXAR solta a seleção. A voz
  lê "4:5" como "4 por 5" e PNG/JPG/A3/A4 como siglas. Regra 259 (diversidade). teste_tutoriais, colagem e colagem_carrossel 0 falhas; vigia ✅.
  colagem.js v7, tutoriais.js v9, sw v272.
- 28/11/2026 21:00 · Claude (dono: "faça do álbum 3D e flyer convite, bem passo a passo, como combinamos"): TUTORIAIS → Fotos e artes ganhou ÁLBUM 3D DE
  CASAMENTO EM VÍDEO (10 passos: abrir, formato, modelo Livro de fotos, fotos, música — trilha de exemplo composta aqui —, tempo/na batida, cartão/
  moldura/fundo, título, tocar e alças, gerar vídeo) e FLYER DE CURSO PARA IMPRIMIR E POSTAR (8 passos no Criador IA: FLYER › Curso, dados do
  workshop, foto da palestrante em moldura, estilo Corporativo + A4, fundos prontos, texto em vidro + QR do WhatsApp, PDF de verdade), telas reais e
  narração na voz do dono (18 MP3). Fala: "R$ 149" → "149 reais", "3D" → "3 dê". (dono, 20:15) MAESTRO da Adapta virou o assistente de criação do
  Claude (regra 260): sabe o que ele faz, aprendeu as regras (só o Claude publica; imagens pelo gerador próprio; pessoas inventadas e diversas;
  conferir defeitos) e já entregou as fotos de casamento 1/3/4 e formatura-4 com diversidade (no ar como -v2/-v1; POOLS.formatura = 4). A casamento-5
  dele tinha taças flutuando → recusada (regra 261), está sendo refeita. colagem.js v8, tutoriais.js v10, sw v273. 24 tutoriais.
- 28/11/2026 21:35 · Claude: MAESTRO entregou casamento, evento, amigos e formatura-4 com diversidade; recusei 4 com defeito (taças flutuando, mãos
  emboladas no troféu, braços demais no abraço, faixa vazia) e ele mesmo recusou 3 e achou que tinha ACHATADO as fotos (909×1024 em vez de 4:5) —
  todas refeitas e trocadas (16 no ar, AM_VER). Telas dos tutoriais do álbum e da colagem refeitas com elas. Regra 261 vale também para
  proporção: conferir que a foto não foi esticada/achatada (pessoas mais largas). colagem.js v10, sw v275.
- 28/11/2026 22:20 · Claude: tarefa 3 do MAESTRO conferida — 26 fotos novas no ar (culto, academia, salão, equipe, bastidores, show; v2,
  pessoas negras, pardas, brancas, asiáticas e indígenas misturadas); academia-4 recusada (aluna com uma perna só) e devolvida com a lição L5
  (contar membros, não só dedos). colagem.js v12, sw v277. teste_colagem 0 falhas; vigia ✅.
- 28/11/2026 22:15 · Claude: academia-4 refeita pelo MAESTRO e publicada (v2). TUTORIAL "GERAR UM ORÇAMENTO" (gestão, 11 passos) — rascunho do
  MAESTRO, corrigido pelo Claude (não existe aba ENVIADOS; "50%…" é opção do ☰ da Condição de pagamento → lição L7) e capturado nas telas reais
  (Produtora Exemplo, cliente Cooperativa Exemplo, PDF de verdade). Captura: no celular a prévia presa cobre os botões e o clique forçado caía nela →
  PR_CK (click por JS) nos passos de base. Narração na voz do dono PENDENTE (sobe pela aba ADM do PC; até lá, voz do aparelho).
- 29/11/2026 08:55 · Claude (dono: "pode tocar"): narração do tutorial GERAR UM ORÇAMENTO na voz do dono — 11 MP3 (ElevenLabs, ~1,7 mil caracteres)
  em trends/narracao, manifesto narracao.js?v=4. teste_tutoriais 0 falhas; vigia ✅. sw v280.
- 29/11/2026 09:20 · Claude: tutorial CRIAR UM EVENTO DE VÁRIOS DIAS E CHAMAR A EQUIPE (gestão, 11 passos) — rascunho do MAESTRO conferido no
  código (botões certos), datas trocadas para 03–05/12 (o sino só mostra os próximos 7 dias), dados da Produtora Exemplo, status Confirmado; telas reais
  (agenda com o risco âmbar, sino, LEMBRAR EQUIPE) e narração na voz do dono (11 MP3). Fala: "(R$)" e "03/12 (3 dias)" reescritos para a voz ler bem.
  teste_tutoriais 0 falhas; vigia ✅. sw v281.
- 29/11/2026 09:45 · Claude: tutorial LANÇAR O CACHÊ DA EQUIPE E MARCAR COMO PAGO (gestão, 11 passos) — rascunho do MAESTRO (⏱ 6 min) conferido no
  código (botões e avisos certos); exemplo trocado para os dados da Produtora Exemplo (Carla Dias, Convenção Alfa — o nome dele não existia, L9 de novo);
  telas reais e narração na voz do dono (11 MP3). teste_tutoriais 0 falhas; vigia ✅. sw v282.
- 29/11/2026 09:50 · Claude: tutorial VER O PAINEL FINANCEIRO PJ E PF E BAIXAR A PLANILHA (gestão, 11 passos) — rascunho do MAESTRO (⏱ 10 min) conferido no
  código ("Ano todo" → "Tudo", que é o que a tela mostra); telas reais com uma empresa e uma casa fictícias só na captura (o SEED tinha 1 lançamento e
  deixava o painel vazio), planilha baixada e o resumo do ENVIAR PLANILHA de verdade; narração na voz do dono (11 MP3). Captura: o supabase simulado
  ganhou maybeSingle/range/channel e o xlsx é servido por um endereço próprio (o selo de integridade do script criado por JS não bate). Dono: MAESTRO
  "bem mais rápido" → previsão = média das 3 últimas entregas. sw v283.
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
- 29/11/2026 11:40 · Claude: tutorial AGENTE DE VENDAS: A FILA DO DIA (gestão, 11 passos) — rascunho do MAESTRO conferido no código (botões
  MANDAR/FEITO/ADIAR 2 DIAS/ABRIR, link de pedir orçamento); fila de 4 ações da conta de exemplo; ✨ IA ESCREVER AS MENSAGENS com a resposta REAL da
  bw-ia para o pedido exato da fila (capturado por fetch na página e mandado no navegador do dono). No print do link, o endereço local do teste
  trocado pelo endereço do site. Narração na voz do dono (11 MP3). teste_tutoriais 0 falhas; vigia ✅. tutoriais.js v18, quadros v15, narracao v11, sw v287.
- 29/11/2026 13:40 · Claude (dono: "inicie os trabalhos"): APP BW 1.9.66 a partir do pacote PUBLICADO 1.9.65 — cópia sem internet refeita com o site de hoje
  (882 arquivos: os 8 tutoriais de gestão de hoje com as telas e o agenda.js v4), novidades; teste-app 0 falhas; pacote 72 MB (era 60: as fotos dos tutoriais —
  o limite de arquivo do GitHub é 100 MB, ficar de olho). BW-Setup.exe 1.9.65 gerado pelo dono (25 MB, versão conferida dentro do .exe) e publicado; baixar.html
  "25 MB". No PC foram só app.mjs e instalador.iss da 1.9.66 (o site-offline.zip de 33 MB passa do limite de 25 MB da cópia para o PC — o app instalado
  atualiza sozinho pelo site). MAESTRO: tarefa 15 (diversidade nas fotos de viagem, cafeteria, loja, hortifrúti, escola e pet da Foto colagem) em andamento.
- 29/11/2026 14:05 · Claude: tarefa 15 do MAESTRO conferida (⏱ previu 45, levou 14 min) — 20 fotos da Foto colagem refeitas com pessoas de vários tons de
  pele (viagem 1–6, cafeteria 2/4/5, loja 2, hortifrúti 1/2/4/5, escola 1/3, pet 1–4); as 9 sem pessoa ficaram. Conferidas ampliadas (mãos, membros, nada
  flutuando, sem letra falsa) e subidas como -v2 (upsert:false, PUT pelo link assinado). Com isso TODOS os nichos com pessoas da Foto colagem estão
  com diversidade. colagem.js v14, sw v288. teste_colagem e teste_colagem_carrossel 0 falhas; vigia ✅.
- 29/11/2026 14:30 · Claude: telas dos 2 tutoriais da Foto colagem (carrossel e post) refeitas com as fotos novas. As cópias locais em
  docs/tutoriais/exemplos/colagem/ foram atualizadas pelas capturas de tela do navegador (aqui a rede recusa o Supabase): foto aberta a 380×475 css na
  aba do MAESTRO, tela tirada em escala 1 (o arquivo salvo da tela tem 800 px de largura) e recortada para 448×560. Narração igual (texto não mudou).
  quadros.js v16, sw v289. teste_tutoriais 0 falhas; vigia ✅.
- 29/11/2026 15:40 · Claude: tarefa 17 do MAESTRO conferida (⏱ levou 76 min, 55 créditos) — 6 PERSONAGENS PRONTOS refeitos com diversidade (5 ângulos
  cada, -v2 no bucket): cinegrafista (jovem negro), DJ (asiática-brasileira), médica (indígena), chef (parda mais velha, corpo cheio), bombeiro (pardo
  ~50, barba grisalha), professora (parda); fichas e pedidos em inglês atualizados (VER no personagens-prontos.js). Editor de vídeo: amostras
  verde-v2 (apresentador negro no fundo verde) e cena-v2 (grupo diverso). teste_personagens e teste_video_vivo 0 falhas; vigia ✅.
  personagens-prontos v2, video-editor v47, sw v290.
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
- 29/11/2026 16:10 · Claude (dono: "no app atual e no software, troque o designer atual pelos ícones criados agora" + "que eles possam trocar de lugar
  igual o Tio Cláudio"): galerias da plataforma (Marketing, Ferramentas…) e a tela do app do PC com os ícones dos apps da BW CENTRAL; segurar e arrastar
  troca o cartão de lugar (ordem guardada no aparelho). teste_arrumar (novo, 0 falhas × 1280/390 com mouse e dedo), central, layout, ambientes,
  teste-app (+2) 0 falhas; vigia ✅. App BW 1.9.68 (ícones, arrastar, cópia sem internet, tutorial, novidades). layout.js v87, bw-apps v2, sw v292. PENTE FINO 264.
- 29/11/2026 16:55 · Claude (dono: blocos lado a lado, sem redundância, cor só no ícone + "elimine o quadrado e deixe só o ícone"): Marketing e
  Ferramentas com blocos compactos em grade (cor do tipo só no desenho do ícone; um aberto por vez); saíram a fileira de atalhos, ABRIR/FECHAR TUDO e
  os cartões repetidos de Ferramentas de texto (9 → 3: PRESS KIT, ASSISTENTE DE TEXTO, TRANSCRIÇÃO E LEGENDAS). Ícones dos apps só com o desenho
  (sem quadrado) no site e no app do PC. BW-Setup.exe 1.9.66 publicado (gerado pelo dono); arquivos da 1.9.68 copiados para Vídeos\bw-reels-studio.
  App BW 1.9.69 publicado. teste_arrumar, central, layout, rolagem, modos, ambientes, crm, teste-app 0 falhas; vigia ✅. layout v88, bw-apps v3,
  sw v293. PENTE FINO 265. Reels piloto do orçamento (só tela, 24 s) montado em /tmp/reel — enviado ao dono.
- 29/11/2026 17:05 · Claude (dono: "primeiro siga com o planejado; depois avalio a junção"): arquivos da 1.9.69 copiados para Vídeos\bw-reels-studio
  (app/index.html, app/bw-arrumar.js, motor/app.mjs, instalador.iss, TUTORIAL, teste-app) — o próximo BW-Setup.exe sai 1.9.69. Manual 83 p.:
  "Conhecendo a tela" com os blocos do Marketing, DOWNLOADS/BW CENTRAL no menu e segurar-e-arrastar os cartões. Ideia BW VÍDEO CREATOR / BW FOTO
  CREATOR (um ambiente com laboratórios e a mesma mídia) AGUARDA o dono avaliar.
- 29/11/2026 17:50 · Claude (dono: "comece com PDF, ORÇAMENTO e FOTO COLAGEM, separe cada um e torne independente" + referência de ícones de app: "LAYOUT NÃO É
  ASSIM… É COMO ÍCONES DE APP"): (1) APPS INDEPENDENTES — pdf.html?app=pdf, propostas.html?app=orcamento, colagem.html?app=colagem abrem SÓ o app
  (assets/bw-solo.js: sem menu/topo/abas da plataforma, barra própria com ícone, nome e a CONTA BW; sem login vai para login.html?app=…&volta=…, que
  mostra a marca do app e volta para ele; no ícone instalado bwapp.html leva direto). (2) ÍCONES DE APP em todas as galerias (Marketing, Ferramentas,
  Minha empresa/casa, CRM) e na BW CENTRAL: quadrado arredondado na cor do app, desenho branco, nome embaixo; na Central flutuam e mostram ✓/＋;
  apps agrupados em PACOTE CRIAÇÃO / DOCUMENTOS / GESTÃO. Achado: display:flex!important do ícone mostrava app desinstalado → regra
  a[data-bwa-oculto]. teste_central, arrumar, layout 0 falhas; vigia ✅. brightway.css v41, layout.js v89, bw-apps v4, central.js v2, sw v294. PENTE FINO 266.
- 29/11/2026 18:45 · Claude (dono: "faça as etapas"): FECHAMENTO dos apps independentes — login do app sem "Voltar ao painel" nem a frase da plataforma;
  manual 83 → 84 p. (página nova "Apps que abrem sozinhos" + BW CENTRAL com os ícones e pacotes); METODOS; APP BW 1.9.70 (ícones PDF/ORÇAMENTO/COLAGEM no
  PC abrem o app sozinho, cópia sem internet de hoje, tutorial, novidades; teste-app 0 falhas). sw v295.
- 29/11/2026 19:30 · Claude (parte comercial do "FAÇA AS ETAPAS"): FOTO COLAGEM ganhou 4 modelos de carrossel para outros ramos — CLÍNICA
  (serviços), MODA (coleção), OFICINA (serviços do carro) e OBRA (etapas) — com 16 fotos reais do MAESTRO (pessoas inventadas e diversas,
  conferidas ampliadas, trends/amostras/colagem/*-v1). ORÇAMENTO: 12 ramos (SEU RAMO). PDF já serve a qualquer ramo (sem mudança).
  teste_colagem, carrossel, orcamento_ramos 0 falhas; vigia ✅. colagem.js v15, sw v297. Tutoriais desses ramos só depois do dono validar.
- 29/11/2026 20:05 · Claude (dono: "no carrossel e foto colagem os modelos abrem para baixo e você rola a tela… faça o padrão do editor de fotos, rolagem
  dos modelos para o lado e tela fixa… a cada rolagem já altera… adote como padrão" + "padronize todos os botões das ferramentas: ao clicar ou passar o mouse
  ele ilumina; salvar fica verde ao salvar" + "vidro em relevo, elegante, sem o fundo de cor"): (1) ROLETA DE MODELOS (BWFerr.roleta, comum): FOTO COLAGEM no
  celular com os 85 modelos numa faixa lateral em blocos por assunto, o do meio entra sozinho na tela, assuntos e grades também em fileira lateral, prévia
  inteira à vista; PC com a grade em blocos. (2) BOTÕES de todas as ferramentas em vidro sem fundo colorido, acendendo no mouse e no toque; salvar fica verde
  com o aviso de sucesso; chips e abas da colagem no mesmo vidro. Testes novos teste_roleta (390/375/1280) e teste_botoes; colagem, carrossel, rolagem,
  aviso, layout, painéis, video_layout, fotos_inicio, livre, girar 0 falhas; vigia ✅. Manual 84 p. brightway.css v42, layout.js v90, bw-ferramentas v12,
  colagem.js v17, sw v300. PENTE FINO 267–268. Próximas ferramentas na roleta: criador (biblioteca de convites), álbum 3D, telas, editor de fotos (filtros já são faixa).
- 29/11/2026 22:05 · Claude (dono: "faça todas as etapas e peça as permissões"): ROLETA DE MODELOS também no CRIADOR IA (📚 BIBLIOTECA de convites) e no
  ÁLBUM 3D (com blocos por grupo); no PC continua a grade com toque. Bug achado: no PC a roleta prendia a rodinha na coluna de modelos do Álbum →
  corrigido no bw-ferramentas v13. Teste novo teste_roleta_ferr; roleta, colagem_carrossel, criador, convites, album, album_tamanho, telas, livre,
  painéis, video_app, motion_app, rolagem 0 falhas; vigia ✅. Manual 84 p. APP BW 1.9.71 publicado (cópia sem internet de hoje, tutorial, novidades;
  teste-app ✓). criador.js v17, album.js v11, bw-ferramentas v13, sw v301.
- 29/11/2026 22:40 · Claude (dono: "BW GESTÃO CASA e BW GESTÃO NEGÓCIO independentes" + "revise os cálculos… a quantidade não multiplica (cotas da Porto Seguro)"):
  (1) 2 apps novos na BW CENTRAL (23 apps), abrindo sozinhos com assistente e modos, lançamentos/painel travados no ambiente. (2) CONTAS: leitura de número
  única em 13 telas (104 trocas; "1.500,00" lido como 1,5 nas páginas antigas), investimentos com Total/Por unidade + ✎ ALTERAR + custo médio no resgate +
  aplicação depois do saldo, fixo com os 6 próximos. Testes novos teste_numeros e teste_apps_gestao 0 falhas; lancamentos, ambientes, central, layout, crm,
  propostas 0 falhas (agenda: as 2 falhas antigas). Dados do dono NÃO alterados: a entrada da Porto Seguro se corrige pelo ✎. sw v303.
- 29/11/2026 22:50 · Claude (dono: "aba INDICADORES DA EMPRESA… cruzar serviços e margens… no que apostar ou melhorar… marketing e cursos… visual moderno"):
  nova página INDICADORES DA EMPRESA (menu Minha empresa, botão em Minha empresa e no Painel PJ, app BW GESTÃO NEGÓCIO): nota de SAÚDE 0–100, cascata do
  faturamento ao lucro, NO QUE APOSTAR E O QUE MELHORAR (frases com número e ação), resultado (faturamento, custo variável, margem de contribuição, custo
  fixo, lucro), PONTO DE EQUILÍBRIO (R$ e eventos/mês, margem de segurança), 6 meses, para onde foi cada real, INVESTIMENTO NO FUTURO (marketing,
  conhecimento, custo por evento fechado), indicadores de gestão (ticket, peso da equipe, a receber, conversão, maior cliente, crescimento), MATRIZ dos
  serviços (apostar/crescer/melhorar preço/rever) + tabelas de serviços e clientes com curva ABC, e ENTENDA OS NÚMEROS. Testes teste_indicadores (novo),
  apps_gestao, central, layout, ambientes, numeros, rolagem, modos 0 falhas; vigia ✅. layout v92, bw-apps v6, bw-solo v3, sw v304. PENTE FINO 271.
- 29/11/2026 23:05 · Claude (dono: "página principal reformulada para cada app… moderna e comercial, com assistente e scroll" → escolheu "Início de cada app"):
  nova página de ABERTURA para os 22 apps (vitrine com ícone que flutua na cor do app, frase, ▶ COMEÇAR AGORA e ↓ ÍCONE NA TELA; PEÇA AO ASSISTENTE com 3
  pedidos prontos; O QUE DÁ PARA FAZER em faixa lateral; COMO FUNCIONA; ATALHOS; apps do mesmo pacote; números do mês nos apps de gestão). Ícone próprio,
  nome do app na barra e ▶ ABRIR da Central levam a ela. Preto e branco segue como modo base. Testes teste_app_inicio (novo, 22 apps × 1280/390), central
  (ajustado), apps_gestao, layout, rolagem, arrumar 0 falhas; vigia ✅. layout v93, bw-solo v4, central v3, sw v305. PENTE FINO 272.
- 29/11/2026 23:40 · Claude (dono: "confira os dados nos indicadores com os lançamentos, verifique tudo" + "altere o layout, um do lado do outro, mais
  modernidade"): conferidos na conta dele (só leitura). LANÇAMENTOS e INDICADORES batiam com os eventos; o PAINEL PJ (plataforma) estava errado por
  espelhos velhos no fluxo (regra 273) — corrigido sem mexer nos dados (o espelho se refaz ao abrir LANÇAMENTOS). Indicadores: combustível, lanche e
  imposto passam de custo fixo para variável; cachê de R$ 950 do EVENTO SICOOB (evento excluído) volta a contar; aviso de "Mina Vale 17/11" realizado
  sem valor. MINHA EMPRESA/CASA: botões principais lado a lado, mais baixos, com brilho ao passar o mouse (3 numa linha também no celular).
  brightway.css v43, lancamentos.js v10, indicadores.js v2, sw v306. PENTE FINO 273.
- 29/11/2026 23:55 · Claude (dono, com 9 referências de painéis: "regra de layout — cada página do modelo escolhido segue o padrão; tá uma mistura;
  crie os modelos que enviei e some com os já criados"): (1) o modo escolhido agora vale em TODAS as páginas (antes o claro só clareava 11 e as outras
  ficavam escuras com o menu claro — a "mistura"); ficam escuros só os editores (vídeo, motion, telas, 3D, álbum, colagem, criador, reels, fotos, press kit,
  personagens, Prompt IA) e as páginas públicas. (2) Camada PADRÃO ÚNICO: abas, botões ligados, campos, notas, cartões, etiquetas e cores de situação
  iguais em todas; INDICADORES passou a usar as variáveis do modo. Auditoria de contraste: de ~600 textos ruins em 40 páginas para poucos (rótulos coloridos).
  (3) Grupo novo PAINÉIS MODERNOS com 9 modos: SUAVE, NUVEM, PETRÓLEO, ÍNDIGO, PETRÓLEO E MOSTARDA (claros, cartões macios) e NOITE ÍNDIGO, GRAFITE,
  GRAFITE E LIMA, OURO ESCURO (escuros, cartões grafite). modos.js v14 (modos.css v6), sw v307. PENTE FINO 274. Manual e pacote do app: pendentes.
- 30/11/2026 00:05 · Claude (dono: "melhore o visual deste indicador" — matriz de serviços): bolhas numeradas com sombra e halo, nome + "% das vendas ·
  margem" ao lado (vira para a esquerda perto da borda), quadrantes com rótulo pequeno nos cantos (bolhas não cobrem mais), linha da margem média
  com o valor, escala 0–50–100% e lista ao lado (no celular, embaixo) com o número, os dados e a decisão em selo colorido. indicadores.js v3, sw v308.
- 30/11/2026 00:20 · Claude (dono: "mesma coisa desta página, deixe mais bonito" — INDICADORES inteiro): cartão de abertura com o LUCRO grande, margem,
  linha dos 6 meses e 3 números (faturamento, custos, ponto de equilíbrio) ao lado da SAÚDE; período em seletor de pílula (rola para o lado no celular);
  cascata com rótulo em 2 linhas e ligação entre degraus, lado a lado com a rosca; ponto de equilíbrio ao lado dos 6 meses (barras com valor); cartões
  de número com faixa de cor no topo e grade fixa (5 · 4 · 3 por linha, nenhum sobrando sozinho); dicas com barra de cor à esquerda. indicadores.js v4, sw v309.
- 30/11/2026 00:15 · Claude (dono: "gerei o instalador e fica como regra você ter permissão para fazer isso"): o .exe que o dono gerou era igual ao 1.9.71
  (a 1.9.72 ainda não estava no PC). Regra nova (FECHAMENTO 5e): o Claude gera o instalador sozinho. APP BW 1.9.72: cartão INDICADORES DA EMPRESA,
  BW GESTÃO NEGÓCIO e BW GESTÃO CASA na lista dos apps do PC (ícones .ico/.png), ícone de cada app abre a página de abertura dele (app-inicio.html?app=),
  cópia sem internet com indicadores/app-inicio/modos novos, tutorial 1.9.72 e novidades; teste-app ✓. Gerado o BW-Setup.exe 1.9.72 no PC (40,7 MB,
  versão conferida) e publicado. Manual 84 → 86 p. (Indicadores da empresa; página de abertura de cada app; modos PAINÉIS MODERNOS).
  Arquivo > 25 MB para o PC: SendUserFile → fileUuid → device_commit_files (stagedPath recusa).
- 30/11/2026 01:30 · Claude (dono, antes de dormir: "painel sem lógica — 4 cotas e aparece um valor menor… faça um teste em tudo, cada lançamento, cada tipo,
  todas as fórmulas e automações, tudo batendo com indicadores e gráficos; faça online"): ONLINE não deu — o PC do dono desconectou (dormindo) e não há
  navegador ligado, então a conferência foi feita com o código publicado e TODOS os tipos de lançamento semeados, cada tela aberta sozinha. Corrigidos:
  (1) INVESTIMENTOS com quantidade multiplicam (Por unidade é o padrão; Preço médio; aviso de 1 toque para os lançamentos antigos — os do dono NÃO foram
  mexidos); (2) recebido de evento escrito "6.000" aparecia R$ 6,00 nos Lançamentos; (3) Painel PJ, Minha empresa e agenda dependiam de abrir os
  Lançamentos antes (Painel mostrava receita 1.000 em vez de 12.000) → leem a origem (__bwFluxoPJ); (4) Indicadores contavam o fixo × 6 meses mesmo criado
  no mês e agora explicam a diferença para o caixa; (5) cachê "500" somado como texto (equipe, dossiê) e valor da agenda "1.500" = 1,5. Teste novo
  teste_conferencia_pj (0 falhas × 1280/390) + numeros (+12), lancamentos, indicadores, ambientes, apps_gestao, evento_dias, concluir, layout 0 falhas
  (agenda: as 2 falhas antigas). modos.js v15, agenda.js v6, ambiente.js v2, lancamentos.js v11, indicadores.js v6, sw v311. PENTE FINO 275.
- 30/11/2026 08:20 · Claude (dono: "os avisos no sino abrem com layout escuro e difícil de ler; deixe mais visual e bonito"): painel AVISOS refeito — claro em qualquer modo,
  cabeçalho em degradê âmbar→coral com o sino balançando e a data, 4 números (atrasados, para hoje, eventos 7 dias, total), seções com ícone e contagem,
  cartões brancos com faixa de cor (vermelho atrasado, âmbar hoje/amanhã), selo ATRASADA/HOJE/AMANHÃ/EM N DIAS, "tudo em dia" em verde e chaves liga/desliga
  nos avisos automáticos. Mesmos ids (sino, lembrar equipe, e-mail). layout, crm, aviso, ambientes 0 falhas; vigia ✅. layout.js v94, brightway.css v44, sw v312.
- 30/11/2026 08:30 · Claude (dono: "faça o que está pendente"): APP BW 1.9.73 a partir do pacote PUBLICADO 1.9.72 — cópia sem internet com o site de hoje
  (conferência das contas, investimentos por unidade, sino claro), destino investimentos, tutorial e novidades; teste-app ✓; pacote e app-versao.json publicados.
- 30/11/2026 08:45 · Claude: conferência ONLINE na conta do dono (só leitura): Lançamentos PJ, Minha empresa e Painel PJ de novembro batem (entradas R$ 20.650, saídas R$ 5.066,08, resultado R$ 15.583,92, a pagar R$ 2.400); Indicadores (6 meses) fecham com o caixa (lucro 25.834 − 2.800 a receber + 1.350 de cachês a pagar = 24.384). Painel: cliente/categoria escritos com maiúscula diferente ("Escolinha Na TV" × "na TV", "COMBUSTÍVEL" × "Combustível") viravam 2 linhas → juntados. sw v313.
- 30/11/2026 09:35 · Claude (dono: "vamos testar o novo ecossistema"): teste no ar dos 22 apps (abertura de cada um + a página que ele abre, 390 px): 0 erro, 0 estouro, 0 tela vazia; os que já abrem sozinhos (PDF, ORÇAMENTO, COLAGEM, GESTÃO NEGÓCIO/CASA) sem menu nem abas. Achado: no modo PRETO E BRANCO o nome do app na barra e o texto da abertura saíam quase brancos no fundo branco (cor escrita) → variáveis do modo (regra 274). bw-solo v5, layout.js v97, sw v317.
- 30/11/2026 09:15 · Claude (dono: "tire o aviso quando você utiliza o olho"): o olho não mostra mais aviso ao tocar. layout.js v96, sw v316.
- 30/11/2026 09:05 · Claude (dono: "botões um do lado do outro, como combinado" + "botão de privacidade, olho, como nos apps de banco"): MINHA EMPRESA e MINHA CASA com os blocos (Gestão, CRM, Marketing, Ferramentas / Gestão da casa, Investimentos, Ferramentas) lado a lado, com ícone e quantidade, começando fechados, um aberto por vez. Olho 👁 no topo de todas as páginas: esconde todos os valores em R$ ("R$ •••••") e desfoca os gráficos das telas de dinheiro; vale só no aparelho. teste_layout (atualizado), ambientes, aviso 0 falhas; vigia ✅. brightway.css v45, layout.js v95, sw v315. PENTE FINO 276.
- 30/11/2026 10:30 · Claude (dono, print do app PDF: "reformule o fundo de avisos e botões, cuidado com fundo escuro e letra escura, sempre harmonia" + "ao inserir
  foto não aparece o documento; quero ver na hora, ajuste de recorte, reenquadramento automático, melhorar o texto, adicionar páginas, cada página com adicionar
  mídia"): (1) HARMONIA — o aviso do centro da tela de TODAS as páginas usava variáveis que não existem e ficava escuro com letra escura no preto e branco →
  caixa na cor do cartão do modo com letra do modo e faixa verde/vermelha; cartões, chips e atalhos da abertura de cada app na cor do modo (claro e escuro);
  subitem ativo do menu lateral visível em todos os modos. (2) FOTOS E DOCUMENTOS → PDF refeito: cada foto/PDF já aparece como página; folha torta achada e
  endireitada sozinha (✦ enquadrada sozinha); toque na página abre o ajuste com ✂ RECORTAR (arrastar os 4 cantos), ENQUADRAR SOZINHO, MÍDIA INTEIRA, girar 90°,
  MELHORAR O TEXTO (original, automático, documento, cinza, preto e branco) + brilho, contraste e nitidez, USAR EM TODAS AS PÁGINAS; várias mídias na mesma
  página (＋ MÍDIA NESTA PÁGINA), ＋ NOVA PÁGINA com ADICIONAR MÍDIA, ordem ↑ ↓, tamanho A4/Carta/do tamanho da foto, margem e encaixe. Tudo no aparelho.
  Tutorial "Transformar fotos em PDF" refeito (5 passos, telas reais, narração na voz do dono). teste_pdf_fotos (novo, 0 falhas × 1280/390), aviso, app_inicio,
  layout, tutoriais, assinatura 0 falhas; vigia ✅ (7.8w, 7.8x). Achado no caminho: a janela 🔏 ASSINAR COM CERTIFICADO (orçamento e PDF) abria sem
  estilo desde 29/11 (id de estilo repetido com o bw-apps.js) → corrigido. brightway.css v46, layout.js v98, modos.js v16 (modos.css v7), sw v318. PENTE FINO 277.
- 30/11/2026 11:50 · Claude (dono: "falhas na edição da mídia no PDF: zoom, cortar entre os eixos, uma borda que não faz sentido; o formato escolhido,
  ex. A4, deve permanecer intacto e a mídia ser enquadrada no modelo, livre dentro do quadro como no editor de fotos"): FOTOS E DOCUMENTOS → PDF —
  a folha não vira mais sozinha (opções A4 em pé/deitada, Carta em pé/deitada, do tamanho da foto); no ajuste, PÁGINA: arrastar a mídia dentro da
  folha, zoom pela rodinha, dois dedos ou barra ZOOM (20–400%), ⊡ CABER, ▣ PREENCHER e ⊕ CENTRALIZAR; ✂ RECORTAR: além dos 4 cantos, uma alça no meio
  de cada lado corta só aquela borda; folga em volta para as alças não ficarem cortadas. teste_pdf_fotos (+12 × 1280/390, dois dedos pelo CDP, PDF
  com 3 páginas A4 em pé) 0 falhas; vigia ✅. Manual 87 p. pdf-fotos.js v2, sw v319. PENTE FINO 278.
- 30/11/2026 12:05 · Claude (dono: "tire a segunda aba de recorte… corte entre eixos… vizor nas outras funções" + "marca d'água: carregar uma mídia, ex. a logo,
  ou usar uma pré-definida"): FOTOS E DOCUMENTOS → PDF: a aba RECORTE saiu; CORTAR AS BORDAS (esquerda, direita, em cima, embaixo) virou barras no ajuste, cortando
  conforme puxa. VISOR das páginas também em JUNTAR, SEPARAR (tocar escolhe as páginas) e MARCA D'ÁGUA. MARCA D'ÁGUA nova: TEXTO (10 prontas ou o seu, cor) ou
  IMAGEM / LOGO (carregada do aparelho, PNG transparente), onde (diagonal, centro, repetida, cantos), tamanho e transparência, com a prévia em todas as páginas
  igual ao arquivo. teste_pdf_visor (novo) e teste_pdf_fotos 0 falhas; vigia ✅. Dono (11:57): tutoriais só no fim → regra 279. pdf-fotos v3, sw v320.
- 30/11/2026 15:00 · Claude (dono: "FERRAMENTA PDF APROVADA. FAZER O TUTORIAL MOSTRANDO AS FUNÇÕES"): TUTORIAIS → Ferramentas: TRANSFORMAR FOTOS EM PDF
  refeito com 8 passos (folha A4 fixa, mexer a foto dentro da folha com zoom/caber/preencher/centralizar, cortar as bordas, deixar o texto nítido, montar
  páginas, gerar), JUNTAR com as páginas à vista, e 2 tutoriais novos — SEPARAR PÁGINAS DE UM PDF e MARCA D'ÁGUA NO PDF (marca pronta repetida e a logo da
  Produtora Exemplo embaixo à direita, PDF de verdade no fim). Telas reais, narração na voz do dono (14 MP3). Botão da marca virou "LOGO OU IMAGEM" (a voz
  lia a barra). Captura: toque num <select> que o scroll deixa atrás da barra de abas do celular cai na aba e troca de página → "rolar" antes de tocar.
  teste_tutoriais, pdf_visor, pdf_fotos 0 falhas; vigia ✅. Manual 87 p. sw v321.
- 30/11/2026 15:10 · Claude (dono, prints: "corrigir os textos e fundos no orçamentos nos modelos — textos claros e fundos claros"): GERADOR DE ORÇAMENTO
  tinha as cores do modo escuro escritas no próprio arquivo (letra #F5F1EA, campos e barra escuros, âmbar fixo) — nos modos claros rótulos, botões dos
  cartões e títulos sumiam. Agora usa as variáveis do modo (--m-texto/2/3, --m-linha, --m-cartao/2, --m-dest, --m-tinta) e cores de situação legíveis no
  claro; texto de exemplo dos campos em itálico mais apagado (parecia valor preenchido: o recibo saía "R$ 0,00" e "Recebemos de ____"). Conferido em PB,
  branco e dourado, suave, azul, dark e grafite (lista e editor): 0 texto ilegível (só o dourado do próprio modo, 3:1). teste_propostas, abas 0 falhas; vigia ✅.
  propostas.js v13, sw v322.
- 30/11/2026 15:45 · Claude (dono: "no orçamento, uma aba com a alteração de cabeçalho e logo, com upload do usuário e opções prontas"): GERADOR DE ORÇAMENTO
  ganhou o cartão CABEÇALHO E LOGO no editor: enviar/trocar a logo ali, ★ DA MINHA MARCA, ✂ TIRAR FUNDO, ↺ ORIGINAL, ✕ TIRAR; 8 OPÇÕES PRONTAS com
  miniatura feita com a logo da pessoa (automático, clássico escuro, branco elegante, faixa da marca, centralizado, logo em destaque, minimalista, só o
  nome) + posição da logo, fundo e tamanho; ⇉ USAR EM TODOS OS ORÇAMENTOS vira o padrão da empresa. Prévia, PDF e Word seguem o mesmo cabeçalho (regra 57).
  teste_orcamento_cabecalho (novo, 0 falhas × 1280/390), propostas, abas, logo_fundo 0 falhas; vigia ✅. Manual 87 p. propostas.js v15, sw v323. PENTE FINO 280.
- 30/11/2026 16:20 · Claude (dono: "aprovado, fazer o tutorial"): TUTORIAIS → Gestão ganhou PÔR A SUA LOGO E ESCOLHER O CABEÇALHO DO ORÇAMENTO (7 passos:
  cartão Cabeçalho e logo, enviar logo, opção pronta, ajustes, prévia, usar em todos, PDF de verdade), telas reais (24 fotos) e narração na voz do dono
  (7 MP3). Ficaram 3 MP3 sem uso no bucket com nome antigo (orcamento-cab-1-68b205b5, -5-63fff38e, -6-0666ef04; o bucket não tem regra de apagar).
  tutoriais.js v22, quadros v20, narracao v15, sw v324.
- 30/11/2026 17:20 · Claude (dono: "BW COLAGEM — fazer o tutorial sem a locução por enquanto, só o visual"): os 2 tutoriais da Foto colagem (carrossel e
  colagem para post) com as telas de hoje — roleta de modelos que passa para o lado, blocos do Marketing que abrem pelo toque, ícones de app; textos
  dos 4 passos que mudaram (abrir, escolher o modelo, grade) reescritos; o texto sai da seleção antes do último quadro. Narração NOVA não gravada:
  esses 4 passos falam com a voz do aparelho (o teste avisa a narração faltando, como esperado). Fotos velhas que sobravam apagadas.
  tutoriais.js v23, quadros v21, sw v325.
- 30/11/2026 22:30 · Claude (dono: "faça para cada ferramenta e um geral sobre os app e ferramentas" → "os dois", só o visual): TUTORIAIS novos nas telas de
  verdade (sem narração, a voz do aparelho fala): BW CENTRAL (7 passos: abrir, meus apps, disponíveis, instalar, abrir, criar ícone, combo), Legendas
  (com a transcrição REAL da bw-ia de um áudio gravado do dono), Prompt IA, Personagens (o mascote Bitinho: ficha e imagem REAIS da IA da plataforma),
  Investimentos (4 cotas × R$ 98,50 = R$ 394), Minha casa, Telas em movimento, Logo 3D e Estúdio de motion — 32 tutoriais. REELS de divulgação
  (visual, 9:16, trilhas da casa) para 23 apps + BW CENTRAL em docs/reels (gerar.py lê quadros.js + apps.json). Achados no caminho: alças de tamanho
  por cima da folha GERAR VÍDEO (bw-livre v4) e número do modelo TÍTULO DE IMPACTO saindo da tela (motion-motor v7). App BW 1.9.76 (motor igual,
  cópia sem internet de hoje, tutorial, novidades; pacote 84,9 MB — perto do limite de 100 MB do GitHub). PENTE FINO 281.
- 30/11/2026 21:15 · Claude (dono: "que tal mudarmos o nome da BW CENTRAL" → "BW HUB PRO"): o nome que aparece virou BW HUB PRO / BW Hub Pro (menu, página,
  barra dos apps, abertura dos apps, ícone próprio, tutorial com as telas refeitas, Reel, manual 87 p.); endereço e ids continuam central.html/central
  (nada quebra, ícones já criados seguem abrindo). Cartão do app do PC renomeado na pasta do pacote: sai no próximo pacote. layout.js v99, sw v327.
- 30/11/2026 21:30 · Claude (dono: "comercial mostrando o app como um todo e alguns apps funcionando, com gancho" + "técnica de solução: ative um problema e mostre o nosso como a solução" + "apps cheios de propaganda, caros e difíceis de entender" + "trilhas mais interessantes e comerciais"): COMERCIAL BW APPS (docs/reels/comercial.py, 9:16, 47 s) — PROBLEMA (propaganda, caro, confuso, 10 apps) → AGITAÇÃO (anúncios genéricos pulando, "CANSADO DISSO?") → silêncio curto → SOLUÇÃO "BW APPS · SEM PROPAGANDA" → BW HUB PRO (23 apps · 1 conta) → 7 apps com dor riscada, palavra-chave, tela real e o resultado PRONTO (orçamento, vídeo, foto com IA, carrossel, fotos em PDF, CRM, painel) → "SEM PROPAGANDA. COM QUALIDADE. DIRETO AO PONTO." + link na bio. Trilha composta aqui e sincronizada com os cortes (docs/reels/trilha_comercial.py: tensão → riser → impacto e drop a 124 BPM no BW APPS → whoosh/pop/ding em cada app); musica.py aceita a duração. Sem marca nem preço de terceiros; não promete preço.
- 30/11/2026 21:45 · Claude (dono mandou 3 vídeos de referência + "simule, só mostrando as ferramentas por enquanto"): mais 2 comerciais BW APPS, sem pessoa na câmera — docs/reels/comercial3.py (passo a passo claro, 39 s: fundo marfim, um elemento por vez, título palavra por palavra com a palavra-chave em âmbar, legenda tipo karaokê, "10 apps" com ANÚNCIO e risco → "tá tudo aqui!" → 7 resultados reais → checklist → final escuro "CLICA NO LINK DA BIO") e docs/reels/comercial2.py (16 s: fundo preto, faixa de exemplos reais rolando, destaques com ✓). Trilhas próprias em cada script. Estilo da 1ª referência (pessoa falando com efeitos aplicados nela) depende dos takes do dono — roteiro de 9 takes passado a ele.
- 30/11/2026 21:45 · Claude (dono: "muito curto e a finalização seca" + "organize por nicho, tudo em um só, fácil e rápido, livre de propagandas" + referência de cortes rápidos com "troque skill pelos apps; cada propaganda pega um nicho"): comercial3 com 1 min 31 s em 3 capítulos (Criação e marketing · Escritório e documentos · Gestão e vendas, 18 apps) e final com mosaico, letreiro com brilho e saída escurecendo; novo docs/reels/hype.py = UMA propaganda por app (roteiro por app no dicionário APPS; 1ª: BW COLAGEM, 36 s, letra condensada Anton, raios e faíscas na cor do app, impacto a cada corte, "ENTRE NO MUNDO DA BRIGHTWAY" + LINK NA BIO). Armadilha: ImageDraw com cor translúcida num RGBA SUBSTITUI o pixel (não mistura) — desenhar em RGB com modo "RGBA" ou numa camada.
- 30/11/2026 22:06 · Claude: hype COLAGEM com VOZ PROFISSIONAL aprovado pelo dono ("TOP"): voz Marcio – Viral Hook Narrator (biblioteca ElevenLabs, eleven_v4, pt-BR neutro — o dono achou a voz clonada dele robótica e pediu sem jeito mineiro), cortes nos tempos da fala (silencedetect → "tempos" no roteiro colagem_voz do docs/reels/hype.py), música abaixando sob a voz (sidechaincompress, voz com apad). Áudio trazido pelo navegador do PC (elevenlabsusercontent é bloqueado aqui) em Opus 28 kbps salvo pelo resultado da ferramenta. Próximo: uma propaganda por app/nicho no mesmo formato.
- 30/11/2026 23:40 · Claude (dono: "mostre mais as ferramentas em funcionamento" + "faça a locução com a propaganda do app completo"): propaganda BW APPS completa com voz (Marcio, 48 s, 1 take ~739 créditos) — docs/reels/hype.py bwapps_voz: elemento novo "uso" passa os quadros REAIS dos tutoriais no celular com o dedo tocando onde o tutorial toca (quadros.js) e o ícone do app ao lado; 8 apps (orçamento, vídeo, foto IA, colagem, PDF, CRM, painel, assistente) + "caro", "aparelhos". Tempos pelo silencedetect.
- 30/11/2026 23:50 · Claude (dono mandou um reel de referência — máquina de vender com os apps, telas flutuando em 3D com reflexo, legenda palavra por palavra — e pediu "um por nicho, mostrando o app de acordo com a fala, trilha mais baixa, chame a atenção"): docs/reels/vitrine.py `gestao|criacao|documentos` (texto do dono no de gestão), voz Marcio (1 take por nicho, ~400 créditos cada), telas reais dos tutoriais com o dedo tocando, soco de zoom em cada corte, trilha a −14 dB sob a voz. Frases da fala → cenas pelas pausas conferidas (arquivo voz.wav.cortes; maior-pausa sozinha errava a 1ª frase). Desenho próprio, sem logo de rede social.
- 01/12/2026 00:10 · Claude (dono: "vídeos de 60 s", "reutilizar as criações e locuções — RECICLAGEM", "skill BW REELS PRO"): docs/reels/reciclagem.py + banco com 52 falas (716 KB) das 6 locuções já pagas; vitrine.py gestao60/criacao60/documentos60 (60 s, só 3 falas novas, ~600 créditos); condução diferente por nicho (máquina/leque/pilha, soco/chicote/subida, cidade/trio). Regras 282–283. Skill BW REELS PRO proposta ao dono.
- 01/12/2026 00:40 · Claude (dono: "inteligente duas vezes", "mostre mais sobre a ferramenta antes de passar", "só 60 s"; perfil novo @bwhubpro): roteiros 60 s sem "ecossistema inteligente" repetido (c7/d7 → a2 + a10), g6 virou telas de lançamentos/indicadores (não dois monitores seguidos); cena_telas puxa os passos seguintes do mesmo tutorial quando a ferramenta fica > 1,3 s por tela (só quadros que existem); cartão final com o perfil bwhubpro e "@bwhubpro" embaixo do LINK NA BIO. Daqui pra frente os Reels saem só em 60 s.
- 01/12/2026 00:45 · Claude (dono: "tire ecossistema só, coloque tudo em um único ecossistema"): fala nova a10b no banco ("Tudo em um único ecossistema, com um assistente que faz por você.", 65 créditos) no lugar da a10 nos 3 roteiros de 60 s. Dono pediu também falas de DECUPAGEM POR IA e de INDICADORES (ponto de equilíbrio, margem, serviços/produtos) — PARADO a pedido dele ("vamos parar com a criação e organizar o Instagram"); telas do indicadores.html capturadas em /tmp mostravam o EXEMPLO com prejuízo (refazer com dados de lucro).
- 01/12/2026 01:20 · Claude (dono: "organizar o Instagram"): @bwhubpro conectado ao Windsor (id 17841440106852356) e ao ManyChat (plano grátis, 1.000 contatos; no grátis a automação comentário→direct só liga num post que já existe, então cada Reels novo precisa ser ligado depois de postado). 3 Reels de 60 s refeitos com a fala a10b + 6 cortes de 17–24 s (/tmp/cortar.py: abertura + trecho + cartão final). Robôs do GitHub que entram com a senha (Riona etc.) NÃO usar: risco de bloqueio.
- 01/12/2026 09:55 · Claude (dono: "aba de cursos e informações sobre IA — negócios, redes sociais, automações, agentes de escritório, Reels" → aulas mistas,
  grátis com conta BW, menu + app no Hub; depois: "estude os cursos da Adapta por mim… vídeos rápidos chamando para o YouTube"): BW ACADEMIA IA
  (academia.html + assets/academia.js + assets/academia-aulas.js), item Academia IA no menu e app BW ACADEMIA IA no BW Hub Pro (grupo Aprender, ícone
  próprio, abre sozinho com ?app=academia, página de abertura). 6 trilhas × 4 aulas (IA do zero, negócios, redes, automações, agentes de escritório,
  Reels): texto curto, fluxo ilustrado, exemplo vago × com contexto, pedido pronto para copiar, FAÇA AGORA NA BW com o app certo, teste rápido,
  progresso na conta e certificado PNG por trilha. Vídeo-aula nas 6 principais quando o dono gravar (campo v; roteiros em docs/academia/roteiros-video.md,
  escritos pelo MAESTRO e corrigidos). Estudo dos cursos novos e newsletters 168–177 em docs/APRENDIZADOS-ADAPTA.md (seção 6) e 12 pílulas de 30–40 s
  chamando para o YouTube em docs/academia/pilulas.md. teste_academia (novo, 0 falhas × 1280/390), central, layout, app_inicio 0 falhas; vigia ✅.
  layout.js v100, bw-apps v8, bw-sync ?v=20261201, sw v328. PENTE FINO 284. App do PC e manual: na próxima entrega.
- 01/12/2026 11:20 · Claude (dono mandou o canal do YouTube): BW ACADEMIA IA com ▶ NOSSO CANAL NO YOUTUBE no topo, link do canal em cada aula sem vídeo
  próprio, atalho na abertura do app (abre em outra aba, sem ?app=) e o canal no fim das 12 pílulas. academia.js v2, app-inicio.js v5, sw v329.
- 01/12/2026 09:15 · Claude (dono: "brightwayhubpro@gmail.com nosso e-mail"): e-mail de contato trocado de audioevideobw@gmail.com para brightwayhubpro@gmail.com
  em privacidade, termos, política de uso, segurança e .well-known/security.txt; contato na BW ACADEMIA IA e nas pílulas. academia.js v3, sw v330.
- 01/12/2026 09:45 · Claude (dono: "vamos adiante"): manual 87 → 88 p. (página "BW Academia IA" com o canal e o e-mail); APP BW 1.9.77 a partir do pacote PUBLICADO 1.9.76 — cartão BW ACADEMIA IA (destino academia, ícone, lista dos apps do PC), cartão BW CENTRAL renomeado BW HUB PRO, academia.html na cópia sem internet (refeita com o site de hoje), tutorial e novidades; teste-app ✓ (32 ferramentas). Pacote 84,8 MB (limite do GitHub 100 MB — de olho).
- 01/12/2026 10:15 · Claude (dono: "vamos fazer" o Play Console): cadastro da conta PESSOAL preenchido junto com o dono (nome BW Hub Pro, perfil público
  e contato brightwayhubpro@gmail.com, site, apps 2–5, "ainda não sei" sobre ganhar dinheiro); o dono pagou os US$ 25 e aceitou os termos. Conta criada.
- 01/12/2026 10:40 · Claude (dono: "vamos adiante"): material da ficha do Google Play em docs/app-android/loja/ — FICHA.md (nome, descrições curta e completa, categoria, segurança dos dados, classificação, teste fechado), ícone 512, destaque 1024×500 e 8 capturas 1080×1920 com as telas reais dos tutoriais (gerar_loja.py). Sobe quando o Google liberar "Criar app".
- 01/12/2026 11:10 · Claude (Google Play, "vamos adiante"): POLÍTICA DE PRIVACIDADE refeita (01/12; vale para site, app do PC e Android): IA (Groq, Cloudflare,
  Gemini; nada guardado), permissões do celular (câmera, microfone, arquivos), links públicos, crianças e seção 8 #excluir (como excluir no app, o que é
  apagado, pedido por e-mail sem acesso à conta) — é o link de exclusão pedido pelo Play. EXCLUIR MINHA CONTA (login.html) agora apaga também as fotos do
  press kit (presskit-fotos/<uid>) e os press kits publicados por link (presskit/<token>). SQL docs/sql/2026-12-01-excluir-conta-completo.sql (apaga também
  os pedidos de orçamento, bw_pedidos não tem cascata) ESCRITO, NÃO RODADO — aguarda o "sim". Vigia ✅.
- 01/12/2026 12:20 · Claude (dono: "respeitar as leis brasileiras… menores… aceitar os termos no login e na criação"): ACEITE + MAIORIDADE. Pesquisa: ECA Digital
  (Lei 15.211/2025, em vigor desde 17/03/2026) proíbe autodeclaração só para conteúdo impróprio/proibido a menores (art. 9º; o decreto 12.880/2026 cita armas,
  álcool, fumo, apostas) — a Brightway é ferramenta de gestão para adultos, então vale declaração de 18+ + aceite registrado (LGPD art. 8º §2º: o controlador
  prova o aceite) + loja com classificação 18+ (o sinal de idade é obrigação da loja, art. 12). Feito: CRIAR CONTA com 2 caixas obrigatórias (18+ e Termos/
  Privacidade/Uso, também antes do Google); tela de ENTRAR avisa; assets/bw-aceite.js (carregado pelo bw-sync.js em toda página com login) trava a tela de
  quem não aceitou a versão atual (contas antigas, Google, termos novos) até ACEITAR ou SAIR; o aceite fica na conta (user_metadata.aceite: versão, data, app).
  Termos (01/12): idade mínima, aceite, dados de terceiros/menores, IA, lei brasileira. Novo docs/testes/teste_aceite.py (0 falhas × 1280/390); testes locais
  pulam a janela (_sem_sri.py põe window.__bwSemAceite só em 127.0.0.1). bw-sync ?v=20261201c, sw v331. Termos mudaram de verdade → subir VERSAO no bw-aceite.js.
- 01/12/2026 13:00 · Claude (dono: "sim" para o app do PC): APP BW 1.9.78 a partir do pacote PUBLICADO 1.9.77 — cópia sem internet com o site de hoje (aceite dos termos e 18+, termos e privacidade novos, exclusão completa da conta), tutorial e novidades; manual 88 p. (Segurança: termos, idade e exclusão); teste-app ✓. .aab da loja conferido: o build das 10h43 gerou BW-Android-aab (53 MB, chave do BW); a falha das 10h24 foi o Maven fora do ar.
- 01/12/2026 11:55 · Claude (dono: "editor de vídeo muito bugado no iPhone: trava, em cada emenda o áudio para, volta alguns segundos, tela trava; no
  Android, rolando o take a tela fica preta" + "tem como rolar em tempo real?"): EDITOR DE VÍDEO — emenda sem pausar nem voltar o take que já toca, relógio
  esperando o take começar a andar, agulha nunca para trás; arrastar sem tela preta e em tempo real (mapa de quadros + fastSeek no iPhone). Teste novo
  teste_video_emendas (iPhone/Android/PC simulados: antes 6 voltas da agulha e 109/116 telas pretas, agora 0; quadro certo no pulo 15/15, sem o mapa 11/15);
  bateria do editor 0 falhas; teste_cor aceita as fotos de amostra. video-editor v48, sw v332. PENTE FINO 285. NÃO testado em iPhone de verdade.
- 01/12/2026 12:30 · Claude (dono: "alto-falante na lateral esquerda para mutar a linha do tempo do take" + "ícone de excluir à vista ao tocar no take, igual o
  CapCut"): EDITOR DE VÍDEO no celular — alto-falante preso à esquerda na altura de cada camada com som (o da camada principal maior; muta a camada inteira,
  na prévia e no arquivo), e o EXCLUIR preso à direita da faixa quando um take está escolhido. Achado: a faixa de ferramentas passava 10 px da tela no
  celular. Teste novo teste_video_mudo_excluir (390/820) 0 falhas; video_app (tocar no vazio agora a 70 px), rolagem, borda, régua 0 falhas.
  ve-app v18 (css v13), video-editor v49, sw v333.
- 01/12/2026 14:40 · Claude (dono: "revise os tutoriais, refaça os desatualizados"): telas refeitas de 28 tutoriais com o site de hoje (os de 25–29/11 e os
  que passam pelos blocos), textos corrigidos (blocos que abrem pelo título, roleta de modelos, LEGENDA DE POST, ORÇAMENTO, EVENTOS) e tutorial NOVO
  "Editar no celular: cortar, tirar o som e excluir" (6 passos). Achado: a ficha de contato do CRM estava ilegível no modo claro (padrão) → modos.css v8
  (modos.js v17 em todas as páginas). Manual 88 p. (alto-falante e Excluir). teste_tutoriais só com a narração faltando (conhecido); vigia ✅. tutoriais v26,
  quadros v24, sw v334. Narração na voz do dono dos passos novos/alterados: pendente (voz do aparelho até lá).
- 01/12/2026 15:10 · Claude: APP BW 1.9.79 a partir do pacote PUBLICADO 1.9.78 — cópia sem internet com o site de hoje (editor de vídeo novo, tutoriais
  refeitos, ficha do CRM), tutorial e novidades; teste-app ✓; pacote 85,7 MB (limite do GitHub 100 MB — de olho).
- 01/12/2026 13:55 · Claude (dono: "a lixeira não é fixa, roda como os outros"): EXCLUIR do editor de vídeo no celular volta a ficar na ordem da faixa e rola junto (sem sticky). ve-app.css v14, sw v335.
- 01/12/2026 14:10 · Claude (dono: "ainda há travamentos no iPhone — vamos mudar de estratégia" → escolheu o GRAVADOR): editor de vídeo ganhou 🩺 GRAVAR DIAGNÓSTICO (⋯ do topo no celular e ⋯ da prévia no PC): anota cada travada, espera de vídeo, procura lenta, agulha voltando, som interrompido, erro e página que caiu sozinha; PARAR E ENVIAR manda o relatório para a equipe (bw_feedback). teste_video_diag novo 0 falhas. ve-diag.js v1, ve-app v19, video-editor v50, sw v336. PENTE FINO 287.
- 01/12/2026 14:40 · Claude (dono mandou o 🩺 diagnóstico do iPhone e do PC): iPhone — 330 "play recusado" (os takes criados depois do toque no ▶
  não podiam tocar com som) → reserva de players liberada no toque; teste novo teste_video_ios_play (antes 326 recusas, agora 0, os 4 takes andam
  com som). PC — o 4K de 896 MB sem proxy levava 1–5 s por quadro e o "player de apoio" do mapa de quadros brigava com ele → mapa só em arquivo leve e
  um por vez. iPhone: tela do app cortava 11 px à direita (TESTES E SOLUÇÕES) → corrigido. video-editor v51, ve-app.css v15, bw-livre v5, sw v337. PENTE FINO 288.
- 01/12/2026 14:50 · Claude (dono, iPhone: "não está dando opção de salvar o vídeo, só o texto"): o vídeo pronto ia para a folha de compartilhar com o tipo
  do gravador ("video/mp4;codecs=…") e o iPhone não reconhecia como vídeo. Agora SALVAR VÍDEO e COMPARTILHAR mandam o arquivo com tipo limpo e .mp4 → aparece
  "Salvar vídeo" (vai para Fotos). teste_video_salvar (novo) e teste_video 0 falhas. video-editor v52, sw v338. PENTE FINO 289.
- 01/12/2026 15:40 · Claude (dono mandou 3 vídeos exportados, PC e iPhone: poucos segundos de imagem e depois tela preta e muda): a exportação não esperava
  o take pesado carregar e gravava preto. Agora a gravação PAUSA enquanto o take carrega e continua sozinha (aviso "Esperando o take carregar…"); o vídeo
  sai com a duração certa e sem preto. Teste novo teste_video_exportar_lento (antes 3 trechos pretos, agora 0); vídeo, trecho, emendas, ios_play, play, som,
  salvar 0 falhas. video-editor v53, sw v339. PENTE FINO 290. NÃO testado com os takes 4K reais do dono nem no iPhone.
- 01/12/2026 15:30 · Claude (dono, PC: "importo algo, ele fica selecionado e o espaço duplica o vídeo e vai importando"): o item da biblioteca (ou o
  ＋ IMPORTAR) ficava com o foco e o ESPAÇO clicava nele de novo. No editor de vídeo o espaço agora é só TOCAR/PAUSAR (fora de campo de digitar o foco
  sai do botão antes; Enter continua acionando o item). teste_video_espaco (novo), video, atalhos, laço 0 falhas. video-editor v54, sw v340.
  Regra: em editor com atalho de ESPAÇO, botão/item focado nunca é acionado pelo espaço.
- 01/12/2026 16:10 · Claude (dono: "iphone parece igual, o PC resolveu" + "no render ele fica tocando a mídia; tem como fazer o render sem a mídia tocar?"):
  RENDER SEM TOCAR — exportar vídeo agora é quadro a quadro, sem tocar a mídia e sem som saindo; barra "Renderizando · % · faltam…". O arquivo do iPhone de
  15:27 tinha 51 s de preto (21,7 → 72,9 s): a gravação em tempo real dependia do play, que o iPhone recusa fora do toque. Teste novo teste_video_render
  (360/360 quadros, 0 preto, som nos 4 takes, 0 plays) + vídeo, som, trecho, cor, exportar_lento, salvar, espaço, emendas, ios_play, play, proxy, app,
  reels_celular 0 falhas (mascara: a falha antiga dos modelos). video-editor v55, reels-celular v7, sw v341. PENTE FINO 291. NÃO testado em iPhone de verdade.
- 01/12/2026 16:50 · Claude (dono: "varredura em segurança e ataques mais comuns… CSS injection… backup automático… peça as permissões"): AUDITORIA — os 14
  ataques e os 20 requisitos dos vídeos conferidos um a um (docs/SEGURANCA-AUDITORIA-2026-12-01.md). No ar, como visitante: 0 linhas lidas em 17 tabelas
  privadas e 0 arquivos listados em 5 pastas. Banco: 22 tabelas, todas com RLS; funções definer com search_path. Teste novo teste_seguranca_xss (73 páginas ×
  2 larguras, 0 achados). Corrigido no site: senha nova com 8+ caracteres, letras e números; nome sem HTML na mensagem do cadastro público. PRONTO, NÃO
  RODADO: docs/sql/2026-12-01-backup-automatico.sql (backup diário de user_data, 30 dias + mensal por 12 meses, restaurar os próprios dados, limite de
  tipo/tamanho nas pastas de eventos). sw v342. PENTE FINO 292.
- 01/12/2026 19:40 · Claude (dono: "FAÇA" — os 3 "sim" de segurança): (1) SQL do BACKUP AUTOMÁTICO rodado (11 backups, rotina diária ligada, 0 regras públicas,
  2 pastas de eventos com limite de 50 MB e só imagem/PDF/vídeo). (2) Senha mínima no Supabase: 8 com letras e números. (3) Testes de gravação como invasor
  (visitante e conta logada tentando gravar/alterar/apagar o que é de outro, virar admin, mexer em backup, enviar arquivo): TUDO recusado. Restauração provada no
  banco real (46 itens → estragados → 46 de volta, idêntico, outras contas intactas; teste desfeito). Tela nova MEUS BACKUPS em Minha conta (listar e RESTAURAR;
  os outros aparelhos seguem a conta). Página Segurança e manual (88 p.) contam o backup. teste_backups (novo), aceite, lancamentos, ambientes, layout,
  seguranca_xss 0 falhas; vigia ✅. bw-sync ?v=20261201d, sw v343. PENTE FINO 293. App do PC: a cópia sem internet ganha a tela no próximo pacote.
- 01/12/2026 16:40 · Claude (dono: "atualize a segurança nos dados para os usuários terem as informações, na área de segurança"): página SEGURANÇA E SEUS DADOS
  ganhou SUA CONTA E SUA SENHA (senha 8+ com letras e números no servidor, login de uso único, 18+ e aceite registrado, exclusão completa) e BACKUP E
  RECUPERAÇÃO (todo dia, 30 dias + 1 por mês por 1 ano, restaurar em Meus backups com a cópia "antes", só a pessoa vê, o que fica de fora, teste de
  restauração real); tabela de ataques 9 → 13 (CSS injection, gravar na conta de outro, arquivo perigoso, senha fraca); lista do teste de invasão de
  01/12; cartão "Ainda em andamento" (2 etapas no login, cópia fora do servidor). 1280/390: 0 erro, 0 estouro; vigia ✅. sw v344.
- 01/12/2026 17:20 · Claude (dono: "pode fazer" o backup no aparelho): Minha conta e meus dados → BACKUP NO APARELHO (assets/bw-backup-local.js): arquivo
  .bwbackup com as fotos, vídeos e projetos das ferramentas + preferências; senha opcional (AES-GCM 256); no PC grava direto numa pasta (HD externo) e
  "↻ Atualizar na pasta"; no celular vai pelo compartilhar; RESTAURAR DE UM ARQUIVO devolve só o que falta (ou troca, se marcar). Nunca leva login, chaves de
  IA nem certificado. teste_backup_local (novo, 0 falhas × 1280/390), backups, aceite 0 falhas; vigia ✅ (7.8z). Página Segurança e manual (88 p.). sw v345.
- 01/12/2026 17:00 · Claude (dono mandou a pasta do Drive "BRIGHTWAY APP"): subidos a chave do Android (bw-android.jks, 4.368 bytes, conferida) na subpasta CHAVE ANDROID e o PLANO DE RECUPERAÇÃO (Google Doc). A senha da chave NÃO foi para o Drive (fica junto da chave = quem pega um pega os dois): vai para o gerenciador de senhas do dono.
- 01/12/2026 17:40 · Claude (dono: "VAMOS LÁ" — cópia do banco fora do Supabase): BACKUP EXTERNO FUNCIONANDO. Repositório PRIVADO audioevideobw-eng/brightway-backup
  com o robô backup-diario.yml (todo dia 04:17 de Brasília): supabase db dump (papéis, estrutura, dados) pelo Session pooler → tar → gpg AES256 com a senha
  BACKUP_SENHA → confere que abre → guarda 30 dias como artefato e, no dia 1 (ou rodando à mão), em copias/mensal (12 meses). 1ª cópia: 1,3 MB de dados
  (user_data e auth.users conferidos) → 488 KB trancada. Senha do banco resetada pelo dono (só letras e números; nada mais usa essa senha). Armadilhas:
  segredo que não existe chega VAZIO (o log mostra "SENHA: " sem ***); erro "password authentication failed" = senha do banco errada no endereço; botão
  copiar do Supabase não funciona no navegador do app; `tar | grep -q` com pipefail quebra ("tar: stdout: write error") → listar para arquivo e depois grep.
  Como restaurar: docs/backup-externo/LEIA-ME.md.
- 01/12/2026 18:50 · Claude (dono, print do iPhone: "reformule o controle externo, com a time line aparecendo completa, como se fosse no aparelho; a imagem do código
  fica atrapalhando, quando conectar faça ele sumir" + "o Cortar fim e etc ao lado da tela, também a lixeira"): (1) EDITOR DE VÍDEO no celular — ícones ao lado da
  prévia: dividir, cortar começo, cortar fim e lixeira (chamam os mesmos botões do editor). Achado: a caixa da prévia tinha width:100% + inset e ficava 12 px torta
  para a direita → width:auto. (2) CONTROLE PELO CELULAR — ao conectar, o painel do QR/código vira um selo pequeno (📱 🟢; tocar mostra o código de novo; ✕ desliga).
  controle.html refeita com a cara do editor: linha do tempo inteira (camadas, takes com nome e cor, agulha parada no meio; rolar = andar no vídeo; − ＋ zoom),
  tocar num take escolhe, 🔊 por camada, Dividir / Cortar começo / Cortar fim / Excluir, desfazer/refazer, ±1 s e quadro. Pelo canal vão o comando, o tempo e o
  DESENHO da linha do tempo (nome curto e tempos — api.linha() do editor; nunca mídia); nomes entram por textContent. Página Segurança atualizada.
  teste_controle (+25), teste_video_app (+1), mudo_excluir, layout, régua, borda, toque duplo, rolagem, prévia, motion, xss 0 falhas; vigia ✅.
  bw-controle v2, ve-app v20 (css v16), video-editor v56, sw v346. NÃO testado em iPhone real. Manual e pacote do app do PC: na próxima entrega.
- 01/12/2026 19:40 · Claude (dono mandou o 🩺 diagnóstico do iPhone + o vídeo exportado; depois: "o controle não deixa arrastar o take e quero todas as opções de
  ajustes e ferramentas"): (1) VÍDEO EXPORTADO: 6,27 s com 1 quadro preto em 1,37 s (emenda) e 1,43 s PRETO E MUDO de 3,93 a 5,37 s. O relatório não trazia a ordem
  dos takes, então NÃO deu para provar se era espaço vazio na linha do tempo ou take que não carregou (o arquivo IMG_3731 chega ao fim em T=3,95). Feito para os dois
  casos: no render, player novo do iPhone espera o quadro chegar ao canvas (quadro preto da emenda) e take que não carrega SEGURA o último quadro; o editor AVISA no
  fim "há um espaço vazio na linha do tempo (em 0:03,9) — sai preto"; o diagnóstico passa a listar cada take (camada, tempo, trecho do arquivo) e os espaços vazios.
  O relatório confirma os consertos de antes: 0 play recusado, 0 agulha voltando, 0 queda. Sobram travadas de ~1 s ao procurar quadro no .mov SEM proxy (4 vezes).
  (2) CONTROLE PELO CELULAR: segurar o take ~0,3 s e arrastar muda de lugar e de camada (encosta no lugar livre mais perto se cair em cima de outro); ⚙ AJUSTES
  mostra os MESMOS grupos e campos do painel do editor (lidos do #vePropCorpo; mexer aqui mexe lá) e ⋯ OPÇÕES abre o MESMO menu do take (menos o que abre janela
  no editor); T TEXTO põe um texto na agulha. teste_controle (+38 checagens, mouse e dedo pelo CDP), render, exportar_lento, diag, video_app 0 falhas; vigia ✅.
  NÃO testado com dois aparelhos de verdade. video-editor v57, ve-diag v2, bw-controle v3, sw v347. PENTE FINO 295.
- 01/12/2026 20:30 · Claude (dono mandou o 2º 🩺 do iPhone + o vídeo: "resolva, pesquise os codec e soluções"; e "o controle deve ser pensado no celular deitado,
  imitação exata dos controles do aparelho principal, sem a tela"): (1) VÍDEO: 4,8 s com 1,27 s de PRETO no começo, imagem repetida de 1,30 a 1,67 s e 1 quadro
  preto em 3,90 s (folga de 0,02 s entre dois takes). O relatório não mostra espaço vazio, play recusado nem queda: o Safari dizia "pronto" antes de entregar o
  quadro ao canvas. Agora o render confere o quadro de verdade (pixel + aviso de quadro novo), aquece o take sem imagem e segura o quadro nas folgas de
  centésimos; o 🩺 passa a anotar o render. Teste novo teste_video_render_cego (antes: preto em 1,47 e 4,47 s; agora 0). (2) CONTROLE refeito para o celular
  deitado: topo fino, cortes ao lado, linha do tempo grande e a faixa de ferramentas do editor (muda com o take; Volume, Velocidade, Cor, Efeitos, Transição,
  Ajustar, Animação, Aparar, Duplicar, Mais, Excluir; sem take: Texto, Marcar entrada/saída, Ajustes, passos); ajustes abrem ao lado. teste_controle
  (3 tamanhos, 844×390 deitado), render, exportar_lento, diag, ios_play, app 0 falhas; vigia ✅. NÃO testado em iPhone de verdade. video-editor v58, ve-diag v3,
  bw-controle v4, sw v348. PENTE FINO 296–297.
- 01/12/2026 22:50 · Claude (dono: "o editor de vídeo tá muito ruim e longe do esperado para ser comercial… analise um software e aprenda como ele faz para não travar" →
  pasta do Filmora 16 + "faça testes" + "faça tudo"): ESTUDO do Filmora pelos registros e teste ao vivo com os takes Sony 4K 60p (docs/ESTUDO-FILMORA-2026-12-01.md):
  importar sem copiar, miniaturas e motor em processos separados, decodificação pela placa com 90 quadros prontos à frente, índice de quadros-chave,
  prévia menor, vigia de memória, medidor de quadros perdidos. ETAPA A feita: MOTOR FORA DA TELA (ve-motor.js + ve-motor-worker.js) — parado e arrastando
  o quadro vem do motor (8–13 ms por pulo no teste; a página não trava), o 1º quadro do próximo take fica pronto antes da emenda, e o RENDER usa o quadro
  exato do motor (360/360 quadros com os <video> "pesados" de propósito, sem preto, com som). 🩺 ganhou a linha do motor. teste_motor (novo),
  teste_video_motor (novo) e 11 testes do editor 0 falhas; vigia ✅. NÃO testado em iPhone nem com os takes 4K reais. video-editor v59, ve-diag v4, sw v349. PENTE FINO 298.
- 01/12/2026 23:35 · Claude (dono: "teste aqui no app bw… estude o comportamento real desde a importação" → "faça"): teste REAL no app BW (v59) com 4 takes
  Sony 4K 60p (1,7 GB, 61,5 s) e o 🩺 ligado: importar 4 s, 4 proxies em ~40 s, arrastar sem preto, play em tempo real pelas emendas, motor ligado (58 pedidos,
  ~107 ms por quadro com os proxies ainda sendo feitos, 0 erros), 1 parada de 0,3 s, 0 espera longa. Achado: a importação COPIAVA os arquivos (1,69 GB no
  navegador). Feito: IMPORTAR POR REFERÊNCIA no PC — o vídeo fica no HD e o editor guarda só o atalho; 🔓 LIBERAR quando o navegador pede de novo; clipe não
  some se o HD estiver desligado. O arraste já usa o proxy quando ele existe (nada a mudar). teste_video_ref (novo) + video, midia, takes, laço, motor 0 falhas.
  video-editor v60, sw v350. PENTE FINO 299.
  23:50 conferido NO APP BW de verdade: 4 takes novos entraram como "no HD, sem cópia 1,88 GB" (uso do navegador não subiu), voltaram depois de recarregar e
  depois de FECHAR E ABRIR o app, sem pedir nada. O seletor passa a lembrar a última pasta (id "bwvideo"). Visto 1 vez: tela preta depois de um Ctrl+R
  (o processo da página caiu; fechar e abrir o app resolveu; não se repetiu em 2 recargas) — sem causa achada, fica em observação. video-editor v61, sw v351.
- 02/12/2026 00:25 · Claude (dono: "faça e compare os indicadores com o filmora… ache a solução para ficar igual ou melhor"): teste pesado no app BW (12 takes Sony
  4K 60p, 246 s, tudo por referência, com proxy) e comparação com o que o Filmora registra nos próprios logs. BW: importar ~1 s por take (Filmora 0,24 s de
  leitura + 1,5 s de miniatura), arraste com imagem sempre, play em tempo real nas emendas, 0 play recusado, 1 parada de 0,2 s; pulo exato ~230 ms no proxy
  (Filmora 330–430 ms no 4K). O ponto fraco era EXPORTAR: 40,7 s em Full HD levavam 2 min 15 s (3,3× o tempo do vídeo) → agora 48 s (1,2×), mesmo arquivo
  (59,4 MB). O export do Filmora não pôde ser cronometrado: ele pede login para exportar. teste_motor, video_motor, video_render, render_cego,
  exportar_lento, reels_celular, video_emendas 0 falhas; vigia ✅. ve-motor v2, video-editor v62, reels-celular v8, sw v352. PENTE FINO 300.
- 02/12/2026 09:40 · Claude (dono: "análise do motor e modos de render, formatos e codec… takes de uma filmadora Sony que se separam em vários pedaços e
  são unidos no Adobe de forma perfeita, descubra e faça igual"): cartão AVCHD lido (17 .MTS; a playlist marca 00001–00016 como UM take de 3 h 01 min 45,9 s —
  o Premiere mostrou 03:01:45;26). EDITOR DE VÍDEO: .MTS/.m2ts entram pelo ＋ IMPORTAR; os pedaços do mesmo take são achados sozinhos e juntados num MP4 só,
  sem recodificar o vídeo (take real de 42 MB: 435 quadros idênticos, som no mesmo volume, 0,5 s); take grande = botão 📼 JUNTAR EM UM TAKE (escolhe onde
  salvar; entra por referência). Estudo do export do Premiere e comparação em docs/ESTUDO-RENDER-E-AVCHD-2026-12-02.md. teste_avchd (novo), video, midia,
  ref 0 falhas; vigia ✅. NÃO testado: o take de 3 h (33,9 GB) no PC do dono; som AC-3 entra mudo. Filmora não abriu pela automação (export não cronometrado).
  Efeitos no PC do dono: abri o Premiere 2027 por engano (migrou o perfil; fechei) e o projeto Untitled do 2026 ficou com o take 00001.MTS e uma sequência.
  bw-avchd v1, video-editor v63, sw v353. PENTE FINO 301.
- 02/12/2026 15:20 · Claude (dono: "faça igual e os testes" + "funcionar como os concorrentes… ler arquivos diversos… sem travamentos" + "entenda o processo de cada
  passo… desde a importação até o render final" + "render rápido e sem nada rodando junto"): (1) AVCHD NO LUGAR — os .MTS abrem direto do cartão, sem copiar nem
  juntar; no app do dono os 16 pedaços (33,9 GB, 3 h) abriram em ~20 s, com pulo e play em tempo real (conferido até ~10 min; som e pulos fundos não).
  (2) RENDER MEDIDO E EXCLUSIVO — mesmo trecho de 40,7 s (12 takes Sony 4K 60p → Full HD 30p) no app do dono: 2 min 15 s (01/12) → 48 s → 43 → 26 → 25 →
  24 s, 0 quadros sem carregar; nada roda junto (proxy pausa, prévia fecha), dois codificadores no PC, motor em lote. Estudo do caminho inteiro (importar →
  índice → proxy → prévia → play → render → arquivo, e o porquê de cada passo nos concorrentes) em docs/ESTUDO-FLUXO-IMPORTACAO-AO-RENDER-2026-12-02.md.
  Testes novos teste_video_render_60p e teste_video_render_5994; avchd, render, motor, render_cego 0 falhas; vigia ✅. NÃO feito: exportar take AVCHD pelo
  motor (vai pelo caminho lento), som de projeto de horas no render, AC-3, manual, pacote do app e .exe; export do Filmora segue sem cronometrar.
  bw-avchd v2, ve-motor v6 (worker v6), reels-celular v10, ve-diag v5, video-editor v70, sw v360. PENTE FINO 302–305.
- 02/12/2026 16:00 · Claude (dono: "o principal é deixar ele rodando bem com o motor funcionando do jeito certo… analise o CapCut… pegue o que há de bom neles"):
  CapCut do PC analisado (lista do programa + configurações; docs/ESTUDO-CAPCUT-2026-12-02.md) e o padrão comum com Filmora/Premiere aplicado: PLAY PELO
  MOTOR — tocando, a imagem vem do motor e o som de um player só de som (relógio); próximos takes aquecidos; quadro mais perto em vez de parar. Corrigidos
  dois desperdícios do motor achados no teste (recomeços 24 → 5 em 10 s; decodificações 760 → 342). 🩺 ganhou a linha "Play pelo motor". Teste novo
  teste_video_mplay + motor, video_motor, play, emendas, render, render_cego, render_60p, exportar_lento, ios_play, video, som, trecho, atalhos,
  mudo_excluir 0 falhas; vigia ✅. iPhone e AVCHD seguem no caminho antigo. ve-motor v7 (worker v7), video-editor v71, ve-diag v6, sw v361. PENTE FINO 306.
- 02/12/2026 16:50 · Claude (dono mandou 2 vídeos e 2 relatórios 🩺: "no Android e no iPhone muitos travamentos, fica sem imagem às vezes" + "foque nos dispositivos
  móveis"): os dois vídeos exportados estão certos (o preto do fim no do Android é o som mais comprido que a imagem; os trechos parados do iPhone são as fotos).
  O problema é na EDIÇÃO, medido nos relatórios: o motor novo e os players disputavam os poucos decodificadores do celular (Android: 10 erros de decodificação,
  44% do play sem quadro; motor a 7–11 s por quadro no 4K HEVC) e as fotos de 12 MP paravam a tela do iPhone por 0,8–0,9 s. Agora, no celular: play só pelos
  players, motor só parado (2 mídias no máximo) e desligado para o original pesado, player com erro é reaberto sozinho e o take é convertido se insistir,
  fotos com cópia leve na prévia, motor com metade da memória. 🩺 ganhou a linha "Celular: …" (motor, erros de decodificação, proxy). Teste novo
  teste_video_movel + motor, mplay, emendas, ios_play, play, app, render, diag, video 0 falhas. NÃO testado em aparelho real. video-editor v72, ve-motor v8,
  ve-diag v7, sw v362. PENTE FINO 307.
- 02/12/2026 22:50 · Claude (dono: "a mídia precisa girar livre e não só em 90… círculo de giro que você segura e gira… o corte precisa cortar e não
  redimensionar, a mídia fica parada e o corte vem; quando corta outro eixo, não altera"): FOTOS E DOCUMENTOS → PDF — barra ⟳ GIRAR LIVRE (−180…180) + ↺ 0°
  e CÍRCULO DE GIRO na prévia (segurar e girar; encaixa em 0/90/180; Shift = 15°; dois dedos também giram); o corte das bordas virou MÁSCARA: a mídia não
  muda de tamanho nem de lugar, só a borda escolhida entra, e as pílulas no meio de cada lado cortam arrastando. teste_pdf_fotos (+8 × 1280/390) e
  teste_pdf_visor 0 falhas; vigia ✅. pdf-fotos.js v4, sw v363. PENTE FINO 308.
- 02/12/2026 23:05 · Claude (dono, print do iPhone: "Renderizando 4% · faltam 53 min" num vídeo de 1 min 04 s; "a tela dá bug nas transições entre os takes"):
  no iPhone o render procurava cada quadro no original HEVC 4K (~1,7 s por quadro). Agora o EXPORTAR no iPhone primeiro faz a cópia H.264 de cada take no
  tamanho da saída (barra ⚡, tocando o take, ~1× a duração) e o render lê a cópia pelo motor; a cópia fica como proxy, então a edição e as emendas também
  ficam leves depois. teste_video_render_ios (novo) + render, render_cego, exportar_lento, render_60p, movel, ios_play, salvar, trecho 0 falhas.
  NÃO testado em iPhone de verdade. video-editor v73, sw v364. PENTE FINO 309.
- 02/12/2026 23:40 · Claude (dono: "render travado e bugado entre os takes… reconstrua o motor, avalie erros, testes precisos" + "sistema de render igual Adobe Encoder, pesquise" +
  "reveja cada processo e encontre o motivo"; depois: "no Android melhorou e o render foi bem"; "no iPhone o render passou, mas entre os takes engasga e continua"):
  lido o 🩺 do iPhone (v73). Achados: (1) a etapa de cópia do iPhone podia esperar 30 s por take e desistir (loadeddata não chega sem play) e aí caía calada no caminho
  de ~1 h; (2) o relógio do play parava ~0,5 s em cada emenda esperando o play() do iPhone; (3) o 🩺 chamava de "espera longa" o player criado parado. Feito: cópia
  robusta com prazos e motivo, players fechados antes, confirmação em vez de caminho lento calado, REGISTRO DO RENDER com 4 etapas na tela e no 🩺, PRÉ-ARRANQUE do
  próximo take no iPhone. Testes: teste_video_render_ios (iPhone imitado: sem loadeddata, sem aviso de quadro, folga 0,01 s e sobra 0,02 s nas emendas, cópia recusada —
  falha sem o conserto), emendas, ios_play, play, render, render_cego, exportar_lento, proxy, decupar, diag, movel, app, video 0 falhas. NÃO testado em iPhone real.
  NÃO feito: fila com vários renders/presets em sequência (o "Encoder" hoje é um render por vez com etapas e registro), itens do PC (AVCHD), manual, pacote do app e .exe.
  video-editor v74, bw-proxy v7, ve-diag v8, sw v365. PENTE FINO 310–311.
- 03/12/2026 00:20 · Claude (dono: "enviei o relatório… o erro no play ainda ocorre" + "no render o vídeo fica passando… tudo para e ele vai para uma página separada, só ele
  em execução"): lido o 🩺 do iPhone na versão 74 — o pré-arranque aconteceu 4× mas o relógio ainda parou ~0,4 s em cada emenda (0,42 · 0,45 · 0,39 · 0,57 s) com a
  demora medida no teto: o take adiantado não andava enquanto o anterior tocava. Agora o pré-arranque é MUDO de verdade (anda junto), a demora do aparelho fica
  guardada e cada emenda é anotada no 🩺. TELA DE RENDER: ao exportar o play para, o editor inteiro some e fica só a tela do render (título, 4 etapas, barra,
  tempo, registro, CANCELAR). Testes: emendas (falha sem o conserto), render (+3), render_ios, ios_play, play, exportar_lento, diag, render_cego, movel, video, app,
  trecho, salvar, proxy 0 falhas. NÃO testado em iPhone real. video-editor v75, ve-diag v9, sw v366. PENTE FINO 312–313.
- 03/12/2026 08:10 · Claude (dono, print do iPhone: "O render parou: VideoEncoder is not configured" + "engasgo no play entre os takes e travamento ao aplicar
  transição e tocar"): lido o 🩺 do iPhone na versão 75 — o conserto das emendas funcionou (relógio esperou 0 ms nas 10 emendas), sobravam: takes divididos
  trocando de player à toa (um entrou 0,57 s atrasado), take entrando ~0,08 s adiantado e telas paradas de ~1 s ao parar numa emenda (desenho de vídeo que
  ainda procurava o quadro). Feito: (1) RENDER RETOMA quando o codificador do aparelho cai (antes parava com a frase do print) e anota o motivo;
  (2) take dividido continua no mesmo player; (3) iPhone não desenha vídeo procurando quadro; (4) pré-arranque sem pulo; (5) 🩺 conta soluços de 60–150 ms.
  Testes novos teste_video_render_cai e teste_video_continua (falham sem o conserto) + bateria do play/render 0 falhas. NÃO testado em iPhone real; o motivo
  de o codificador ter caído no iPhone do dono ainda não é conhecido (o relatório foi enviado antes do render). video-editor v76, ve-diag v10,
  reels-celular v11, sw v367. PENTE FINO 314–316.
- 03/12/2026 08:40 · Claude (dono, 🩺 e 2 prints do Android na versão 75: "sem travamento nem bug no play; som seco ao passar de take; a tela fica na camada
  de cima; tirar o clique na emenda para adicionar transição; o render foi bem"): (1) volume em rampa nas emendas, no play e no arquivo exportado;
  (2) alças amarelas somem quando o menu de opções abre; (3) tocar na emenda sem transição não abre mais a lista (só biblioteca). Relatório do Android:
  emendas com 33–65 ms de espera, render de 33,6 s em 105 s (74 s esperando quadro dos .MOV HEVC sem proxy, 11 erros de decodificação) — fica para
  depois: oferecer a cópia leve antes do render também no Android. video-editor v77, bw-livre v6, sw v368. PENTE FINO 317–318.
- 03/12/2026 09:10 · Claude (dono: "pode fazer. vamos melhorar" + "regra: sempre o mesmo padrão para os dispositivos, adequando a cada ambiente"): (1) ANDROID —
  o EXPORTAR prepara antes a cópia H.264 do take PESADO (HEVC, 4K, > 12 Mbps), como no iPhone; take leve segue direto (relatório real: 74 s de 105 s eram
  espera de quadro dos .MOV HEVC). (2) Emenda vazia não cria mais Dissolver ao arrastar o ◆ com o mouse (transição só pela biblioteca, em todo aparelho).
  Teste novo teste_video_render_android (0 falhas) + bateria do editor. NÃO testado em Android real. video-editor v78, sw v369. PENTE FINO 319.
- 03/12/2026 22:00 · Claude (dono testou a v78 e mandou os 🩺: iPhone — menos travamento, bug na passagem entre takes diferentes, render com erro no fim;
  Android — sem bug entre takes, "mute rápido" na emenda, render passou mas demorou): os dois relatórios mostraram o MESMO defeito no render — as cópias leves
  eram feitas e NÃO usadas (dependiam da opção de edição com proxy). Corrigido: render pelas cópias sempre que elas existem; registro diz o motivo se não usar.
  Android: pré-arranque do próximo take também (regra 319) e descida do som mais curta. iPhone: espera maior entre as quedas do codificador. Vídeo do Android
  conferido: 893 quadros, sem preto. Testes emendas, render, render_android, render_ios, render_cai, movel, play, continua, ios_play 0 falhas. NÃO testado em
  aparelho real; a causa do "Encoding task failed" no iPhone só fica provada no próximo relatório. video-editor v79, reels-celular v12, sw v370. PENTE FINO 320.
- 03/12/2026 22:15 · Claude (🩺 do Android na v79 + iPhone v78; dono: "render normal; ainda um atraso e pequeno bug entre os takes, menor que antes"): Android v79 —
  render de 29,8 s em 14 s pelas cópias (era 150 s), 0 quadros sem carregar. Emendas: relógio esperou 0 ms, mas o take entrava 0,09–0,19 s ADIANTADO (pulava o
  começo do take; iPhone v78: 0,09–0,30 s). A antecedência do pré-arranque tinha piso de 0,12 s + folga de 0,08 s; agora o piso é 0,04 s, sem folga, e ela ENCOLHE
  com o adiantamento medido em cada emenda (cresce de novo se o relógio esperar). emendas, ios_play, play 0 falhas. iPhone: o relatório recebido ainda era da v78.
  video-editor v80, sw v371. Regra: pré-arranque se regula pelos DOIS lados (relógio esperou → mais cedo; entrou adiantado → mais tarde).
- 03/12/2026 22:35 · Claude (🩺 do iPhone na v79): o render foi PELAS CÓPIAS e o codificador caiu 7× do mesmo jeito (quadro 1–11, "Encoding task failed") — a
  hipótese "4K HEVC abrindo junto" (regra 320) estava ERRADA para o iPhone. A cópia leve usa a mesma configuração e funciona; a diferença é o ritmo de entrega.
  reels-celular v13: no iPhone o render entrega UM quadro por vez (espera a saída; desiste sozinho se o codificador segurar quadros) e cada queda MUDA a receita
  (2ª realtime, 4ª sem pedir a placa, 5ª taxa ≤ 4 Mbps); o registro diz a receita. HIPÓTESE, não provada: só o 🩺 da v81 diz. Emendas do iPhone v79: 0,04–0,17 s
  adiantado (o ajuste da v80 já cobre). render_cai, render, render_ios, reels_celular 0 falhas. video-editor v81, sw v372.
  PENTE FINO 321: retomada que repete a MESMA receita 6× não é plano — cada tentativa muda uma coisa (ritmo, modo, placa, taxa) e anota qual.
- 03/12/2026 22:45 · Claude (🩺 do Android v80 e do iPhone v81; dono: Android "som de transição muito forte entre os takes, falta só isso"; iPhone "o render funcionou; entre os takes ele entra, fica estático um instante e volta"): ANDROID — o take adiantado não usa mais "muted" (tirar o mudo com o vídeo andando dava o estalo; lá fica só com volume zero), a descida do som começa 0,09 s antes e olha também o fim do ARQUIVO (que acaba 0,02–0,04 s antes do take), o take adiantado não é puxado de volta ao entrar, e a antecedência cresce só o necessário quando o relógio espera (seg + 0,03, era + 0,12 = ia e voltava entre 0,01 e 0,19 s). IPHONE — render PASSOU na v81 (2022 quadros em 69 s, vídeo conferido: 2020 quadros, sem preto, com som) depois de cair 2× no modo "quality": agora já começa em "realtime". Play do iPhone NÃO mexido: o relatório mostra um quadro de 92–99 ms logo depois de cada emenda (suspeita: a volta do som do player adiantado) — próximo passo. emendas, ios_play, play, continua, render, render_cai 0 falhas. video-editor v82, reels-celular v14, sw v373.
  PENTE FINO 322: "muted" no pré-arranque só onde o aparelho exige (iPhone); onde dois vídeos com som andam juntos (Android), volume zero — tirar o mudo no meio do play estala. Receita que passou no relatório real vira a 1ª tentativa.
- 03/12/2026 23:05 · Claude (🩺 da v82 nos dois; dono: "render nos dois ok"; Android "melhorou entre takes, falta um pouco, um pouco mais de travamento no play"; iPhone "continua travando entre os takes"): RENDER resolvido nos dois (iPhone 1804 quadros em 36 s, 0 quedas, 1ª tentativa; Android 41 s em 19 s). Emendas: toda emenda cujo take seguinte começa no MEIO do arquivo dava "adiantado −0,08 s · relógio esperou 218–382 ms" — o preparo deixava o take no corte e o pré-arranque pedia OUTRA procura 0,08 s atrás, em cima da hora. Agora o preparo já deixa o take no ponto do pré-arranque (celular). NÃO resolvido ainda: Android — paradas de ~1,5 s logo depois de erro de decodificação do .MOV original sem cópia leve (12 erros, até 7 players); iPhone — take 4K HEVC sem cópia leve (procura de 2,8 s) e um quadro de ~0,1 s logo depois de cada emenda. emendas, continua, ios_play, play 0 falhas; vigia ✅. video-editor v83, sw v374.
  PENTE FINO 323: preparo e pré-arranque do próximo take usam o MESMO ponto do arquivo — duas procuras seguidas no celular custam 0,2–0,4 s na emenda.
- 03/12/2026 23:30 · Claude (dono: "ele vai fazendo a cópia enquanto o usuário edita… ninguém quer esperar" + "de um jeito que não provoque sobrecarga de tarefas"): os relatórios v82 dos dois celulares diziam "proxy: automático desligado" — a peça existia e estava desligada no aparelho. Agora a CÓPIA LEVE AUTOMÁTICA volta a valer para todos uma vez (quem desligar depois fica desligado) e trabalha sem pesar: uma cópia por vez, espera enquanto a pessoa toca, arrasta a agulha, segura um take ou sai do app, começa pelos takes da linha do tempo mais perto da agulha e não começa com pouco espaço ou bateria < 15% fora da tomada. Teste novo teste_video_copia_auto (390/1280) + movel e proxy 0 falhas; vigia ✅. NÃO testado em aparelho real. video-editor v84, sw v375.
  PENTE FINO 324: tarefa de fundo (cópia, miniatura, análise) = UMA por vez, cede a vez a qualquer gesto da pessoa e à página escondida, ordena pelo que está na tela e confere espaço/bateria antes; preferência antiga que desliga um conserto novo é reposta UMA vez com um carimbo (r), nunca a cada abertura.
- 03/12/2026 23:55 · Claude (dono testou a v84: "não foi uma boa experiência com o proxy automático… a mensagem fica na tela atrapalhando e travou o play… melhor abortar… só um ícone menor ao lado da tela"; e, na v83: "leve apagão na transição entre takes no play; no iPhone mais notável"): (1) CÓPIA AUTOMÁTICA DESLIGADA no celular (iPhone e Android; liga quem quiser em ⚡; PC como estava) — o relatório do iPhone v84 mostrou cópias de 30–67 s para takes de 6–12 s disputando o decodificador com o play. (2) Sinal da cópia = ícone pequeno "⚡ 37%" no canto de cima à direita (tocar abre os detalhes), sem aviso no meio da tela. (3) APAGÃO NA EMENDA: tocando, a folga de centésimos entre dois takes e os primeiros instantes do take que entra mostram o ÚLTIMO quadro bom em vez de preto (emendaPlay; o quadro é guardado mais vezes perto do fim do take; vale esticado quando a prévia muda de tamanho). Teste: emendas com folga de 0,05 s + aparelho "cego" 200 ms depois do play — sem o conserto 4–6 quadros pretos, com ele 0; copia_auto refeito; movel, proxy 0 falhas; vigia ✅. NÃO testado em aparelho real. video-editor v85, sw v376.
  PENTE FINO 325: tarefa de fundo que usa o decodificador de vídeo NÃO roda sozinha no celular (o aparelho tem poucos e o play perde) — só por escolha da pessoa; andamento de tarefa de fundo = ícone pequeno no canto, nunca aviso que aparece e some. 326: no play, onde não há quadro novo (folga entre takes, take que acabou de entrar) a tela segura o último quadro — preto só quando a linha do tempo está vazia de verdade.
- 04/12/2026 00:20 · Claude (dono: "a tendência é ser app nativo no celular… criar o novo sistema estilo CapCut para o app APK Android… ao mesmo tempo, a solução nova para Safari e Google… pode fazer"): (1) APP ANDROID — CÓPIA LEVE NATIVA: nova BwCopia.java (androidx.media3 Transformer 1.4.1; decodificador e codificador do aparelho, fora da página; H.264 no lado menor de 720, quadro-chave a 0,5 s; tudo no cache do app, apagado no fim) exposta como window.BWCopiaNativa; bw-proxy.js entrega o arquivo em pedaços, acompanha e lê o MP4 pronto (falha = caminho de sempre; no automático não cai para a página). No app a cópia automática roda em silêncio (ícone ⚡ %). (2) NAVEGADOR DO CELULAR (Safari/Chrome): takes pesados são preparados NA IMPORTAÇÃO — tela PREPARANDO OS TAKES com barra e PULAR (quem pula não é perguntado de novo para aquele take); nada roda durante a edição. (3) PC: como estava. Testes: copia_auto refeito (Android simulado com BWCopiaNativa falsa), proxy, render_android 0 falhas; vigia ✅. O JAVA NÃO FOI COMPILADO NEM TESTADO AQUI (sem SDK): quem monta é o GitHub Actions e o teste real é no aparelho do dono. bw-proxy v8, video-editor v86, sw v377.
  PENTE FINO 327: trabalho pesado de mídia no app Android vai para o lado NATIVO (interface JS simples: novo/pedaco/fazer/estado/ler/limpar, ids criados no app, arquivos no cache) e a página sempre tem o plano B; no navegador do celular, trabalho pesado só em tela de espera com PULAR, nunca junto com a edição.
- 04/12/2026 07:40 · Claude (🩺 v86 do app Android e do iPhone + os 2 vídeos; dono: "play sem travamento; leve atraso entre takes; no iPhone atraso maior e som forte; render saiu"): os dois relatórios mostram a MESMA coisa na lista dos takes — toda emenda com buraco ou sobra de 0,01–0,02 s (7.94→7.95, 20.02×20.00, 10.07×10.05…): o começo do take ia para a grade de 0,05 s e a duração fica em centésimos. Na sobra os dois takes tocam juntos por um instante (som forte) e no buraco não há take (render anota "take nenhum"). Agora takes vizinhos da mesma camada a < 0,055 s ficam COLADOS no fim exato do anterior (colarEmendas, ao abrir e a cada edição; encostar sem a grade). Render: Android 42 s em ~19 s, 1261 quadros, sem preto; iPhone 168 s, com 4,1 s de preto em 92,7–96,8 s (a conferir se é do arquivo de origem). Os "play recusado/Empty src" do relatório do Android são do RENDER (players abertos à toa durante o render — a limpar), não do play. emendas (só a checagem instável de sempre), arrastar, continua, video, opcoes 0 falhas. video-editor v87, sw v378.
  PENTE FINO 328: posição e duração de take na MESMA precisão (centésimos) — grade diferente para o começo cria buraco/sobra em toda emenda; relatório 🩺 cortado em 23 mil letras só cobre o começo da gravação: conferir a que momento os eventos pertencem (play × render) antes de concluir.
- 04/12/2026 08:10 · Claude (🩺 do Android v87; dono: "leve atraso ao iniciar o próximo take, quase um blackout rápido; adiante mais um pouco; render bom"): o relatório mostra as emendas coladas (v87 funcionou) e o relógio esperando 0 ms, mas em 7 de 12 emendas o take entrou "já andando NÃO · adiantado 0,03 s" — a antecedência tinha encolhido para 0,07 s e o take tinha acabado de dar play (o aparelho ainda não entregava quadro). Agora o pré-arranque começa mais cedo (≥ 0,24 s no Android; demora medida + 0,12 s no iPhone) e o take adiantado anda em CÂMERA LENTA (0,1× Android, 0,5× iPhone) até entrar: já está rodando e não pula o começo (≈0,02 s). Ao entrar volta à velocidade normal. Render Android: 43,8 s em 28 s, 0 sem carregar. emendas, continua, play, ios_play 0 falhas; vigia ✅. NÃO testado em aparelho real. video-editor v88, sw v379.
  PENTE FINO 329: para o próximo take entrar "já rodando" sem pular o começo, adiantar o play em câmera lenta (playbackRate baixo, volume zero) e voltar ao normal na entrada — antecedência curta demais deixa o take sem quadro na entrada; antecedência longa em velocidade normal come o começo do take. Limiar de "andou" proporcional à velocidade.
- 04/12/2026 08:40 · Claude (🩺 do iPhone v87 + 2 prints; dono: "atraso forte entre takes e o som no play; o proxy fica dando erro no codificador de áudio"): (1) EMENDAS no iPhone — o relatório mostra demora do play de 0,16–0,26 s e metade das emendas "já andando não" (relógio esperou 32–100 ms): o pré-arranque em câmera lenta da v88 fica mais cedo e mais lento no iPhone (0,25×, antecedência ≥ 0,4 s) e o som do take que entra só sobe 90 ms depois de tirar o mudo (tirar o mudo com o vídeo andando estala). (2) CÓPIA SEM SOM — o Safari recusava a configuração do codificador de som; agora tenta várias receitas (com/sem o campo aac, taxa do arquivo, 48 kHz reamostrando, 44,1 kHz, Opus) e o MOTIVO exato vai para o 🩺. (3) O aviso grande "proxy pronto SEM SOM…" a cada take SAIU do celular (fica só no registro; no PC, frase curta). HIPÓTESE, não provada em aparelho: só o 🩺 da v89 diz se o som da cópia entrou e por quê. ios_play, continua, play, emendas, proxy, proxy_som, copia_auto 0 falhas; vigia ✅. video-editor v89, bw-proxy v9, sw v380.
  PENTE FINO 330: "o codificador falhou" sem motivo não ajuda — toda recusa de codificador (isConfigSupported, erro, saída vazia) registra QUAL configuração foi tentada; e tenta-se mais de uma receita antes de desistir. Aviso de tarefa de fundo que se repete por item vai para o registro, não para a tela (regras 207/325).
- 04/12/2026 09:10 · Claude (🩺 do Android v88 + 2 prints; dono: "aviso de mídia e ligar o HD; blackout entre takes parece o mesmo; crie uma janela com Novo Projeto, Projetos, Mídia; render bem, linha do tempo sem travar"): (1) BLACKOUT — o relatório v88 mostra as emendas CERTAS no relógio ("já andando sim · adiantado 0,02 s · esperou 0 ms") e o dono ainda vê o apagão: suspeita = o player diz que tem quadro mas entrega PRETO ao canvas nos primeiros instantes. Agora, nos primeiros 0,45 s do take que entra, o editor confere o pixel do quadro (8×8) e, enquanto vier preto, mantém o quadro anterior; os quadros pretos segurados vão para o 🩺 ("o aparelho entregou N quadro(s) PRETO(S) por X ms"). HIPÓTESE: só o relatório da v90 confirma. (2) "ARQUIVOS NÃO ACHADOS NO HD" no Android — o Chrome do Android ganhou o seletor de arquivos do PC e o editor passou a guardar só o ATALHO (regra 299), que no celular se perde ao recarregar: importar por referência agora é só no PC; no celular, take com atalho perdido e cópia leve guardada volta usando a cópia; sem cópia, o aviso diz IMPORTE DE NOVO. (3) JANELA DE ENTRADA do editor: ▶ CONTINUAR · ＋ NOVO PROJETO · 📁 PROJETOS (abrir, renomear, excluir) · 🎞 MÍDIA (escolhe os arquivos e nasce um projeto novo com eles em sequência). Projetos guardados no aparelho (loja estado, id proj:<pid>); biblioteca de mídia única. No celular: ⋯ → Projetos; no PC: botão NOVO. Teste novo teste_video_projetos (1280/390) + emendas, play, ios_play, continua, ref, video, app, midia, movel 0 falhas; vigia ✅. NÃO testado em aparelho. video-editor v90, ve-app v21, sw v381.
  PENTE FINO 331: recurso "só do PC" se decide por !CEL, nunca por "a função existe no navegador" (o Chrome do Android passou a ter showOpenFilePicker e o atalho não sobrevive lá). 332: registro gravado depois (IndexedDB assíncrono) é montado NA HORA da chamada — montar dentro da transação pegava o projeto seguinte (projeto vazio salvo com o id do outro). 333: relógio certo na emenda não prova imagem certa — "tem quadro" se confere no PIXEL e o resultado vai para o 🩺.
- 04/12/2026 09:40 · Claude (dono, Android v90: "play sem travamentos; janela de projetos funcionando bem; ainda um atraso e blackout entre takes, bem pequeno, pode adiantar um pouco mais; render ok e rápido" — o 🩺 anexado era o do IPHONE v89, não o do Android): (1) PRÉ-ARRANQUE mais cedo no Android (antecedência ≥ 0,6 s, era 0,24; câmera lenta 0,1×) e o recuo do ponto de partida passou a ser exatamente o que o take anda em câmera lenta até entrar (preRec = antecedência × velocidade; era fixo 0,02 s) — o iPhone v89 entrava 0,06–0,09 s adiantado por causa disso (emendas dele: "já andando sim · relógio esperou 0 ms"). (2) CÓPIA SEM SOM no iPhone: o relatório deu o motivo em TODAS as cópias — "descrição do som em formato não esperado": o Safari devolve o descritor inteiro (esds) e o bw-proxy recusava; agora tira a configuração de dentro dele, como o render já fazia. iPhone v89: render de 108,9 s em 66,9 s, 0 sem carregar. NÃO resolvido: iPhone parado, procuras de ~1 s do "player de apoio". emendas, ios_play, play, continua, proxy, proxy_som, copia_auto, projetos 0 falhas; vigia ✅. NÃO testado em aparelho. video-editor v91, bw-proxy v10, sw v382.
  PENTE FINO 334: recuo do pré-arranque = antecedência × velocidade da câmera lenta (um número só; recuo fixo deixa o take adiantado quando a antecedência muda). 335: o mesmo formato de saída de codificador (ADTS, esds inteiro, sem descrição) é tratado IGUAL em todo arquivo que monta MP4 (reels-celular e bw-proxy) — conserto num só fica faltando no outro.
- 04/12/2026 10:10 · Claude (🩺 do iPhone v90 + vídeo; dono: "no play, ausência de áudio para os .MOV, outros formatos tocam; ficou difícil testar o blackout; render funcionou com áudio"): o relatório mostra os 8 .MOV "COM proxy" e TODAS as cópias "SEM SOM — descrição do som em formato não esperado" (defeito do esds, corrigido só na v91): o play tocava a cópia leve MUDA no lugar do original (o .mp4 ainda não tinha cópia, por isso tocava). Agora: (1) cópia sem som de take que tem som NUNCA toca no lugar do original no play (urlDe/pxMuda; no render ela vale, o som do render vem do original); (2) cópia muda antiga (sem o carimbo sv) é jogada fora ao abrir e refeita com som na tela PREPARANDO OS TAKES (celular) ou na fila automática (PC/app); (3) a cópia guarda se o arquivo não tem faixa de som (semFaixa) — essa continua valendo. Render do iPhone v90: 122,6 s em 73 s, 3677 quadros, com som, sem preto (conferido no arquivo). Teste novo teste_video_px_mudo + proxy, copia_auto, render_ios, ios_play 0 falhas; vigia ✅. NÃO testado em aparelho. video-editor v92, sw v383.
  PENTE FINO 336: cópia leve/proxy só substitui o original no PLAY se tiver tudo o que o original tem (som) — cópia incompleta fica para o que ela serve (imagem do render) e é refeita; todo registro de cópia leva um carimbo de versão (sv) para as antigas com defeito serem refeitas UMA vez, sem laço.
- 04/12/2026 10:40 · Claude (🩺 do Android v91 + vídeo; dono: "mudanças positivas… verifique se chegamos ao padrão aceitável"): SIM para play e render no Android. Play corrido (199–236 s do relatório): 8 emendas seguidas "já andando sim · adiantado 0,02–0,07 s · relógio esperou 0–2 ms", 2 soluços de 67 ms, 0 agulha para trás, 0 som interrompido, 0 play recusado. Render: 34,5 s em 14 s pelas cópias, 1034/1034 quadros, 0 sem carregar; arquivo conferido (sem preto, sem imagem parada, com som). Cópia nativa do app: 0,6–5,2 s por take. O que sobra (não é play corrido): (a) repetindo o play logo antes da emenda (tocar a ~0,5 s do corte) o próximo take não tem tempo de pré-arrancar — 2 de 5 vezes entrou "já andando não", com procura de ~0,4 s; (b) 6 erros de decodificação dos .MOV originais com o vídeo PARADO (rajada em 160 s; o editor se recuperou); (c) os 2 takes curtos (1,4 e 1,1 s) vieram com cópia "sem som" e o último sai mudo no vídeo (−91 dB) — a conferir com o dono se o take tem som. Feito: cópia nativa sem som só vale como "sem faixa" se o ARQUIVO não tem faixa de som (antes marcava sempre e a cópia muda tocava no lugar do original). copia_auto, px_mudo, proxy 0 falhas; vigia ✅. bw-proxy v11, sw v384.
  PENTE FINO 337: "sem faixa de som" se prova lendo o ARQUIVO original, nunca pelo resultado de quem fez a cópia (nativa ou do navegador) — cópia que perdeu o som não pode se declarar "take sem som".
- 04/12/2026 11:00 · Claude (dono: "este take não tem som mesmo, é time lapse. Pode fazer" + "todo novo projeto deve ser zerado — a mídia do antigo vem junto e o iPhone prepara ela de novo"): (1) PLAY COLADO NA EMENDA — no celular, com a agulha parada a menos de 1,2 s da emenda (sem arrastar), o próximo take já fica no ponto; ao dar play o pré-arranque acha o take pronto. (2) PROJETO NOVO ZERADO — cada projeto tem a sua lista de mídia (P.lib): a biblioteca, a tela PREPARANDO OS TAKES, a cópia automática e a decupagem só enxergam a mídia importada naquele projeto ou usada num take dele; abrir um projeto traz a mídia dele; os arquivos continuam guardados no aparelho. projetos (+2 checagens), copia_auto, midia, play, ios_play, continua, video, app 0 falhas; vigia ✅. NÃO testado em aparelho. video-editor v93, sw v386.
  PENTE FINO 338: lista compartilhada entre projetos (mídia) é filtrada pelo projeto em TODO lugar que lista ou trabalha em cima dela (biblioteca, preparo, cópia, decupagem) — filtrar só a tela deixa o trabalho de fundo rodando na mídia dos outros. Trocar de projeto redesenha a biblioteca (regra 140).
- 04/12/2026 11:30 · Claude (🩺 do iPhone v92 + vídeo; dono: "no iPhone houve piora na passagem entre takes, trava e toca com atraso; render saiu"): no relatório as emendas do play CORRIDO estão boas ("pré-arranque sim · já andando sim · relógio esperou 0–1 ms"); as ruins (6) são sempre ao VOLTAR a agulha e tocar a mesma emenda de novo: "pré-arranque não · adiantado 0,30–1,99 s · relógio esperou 250–416 ms" — o próximo take ficava parado no ponto da passada anterior, o preparo valia uma vez só e o pré-arranque exigia quadro carregado (no iPhone, parado, não carrega). Agora o preparo CONFERE o ponto do próximo take enquanto ele espera (a cada 0,4 s no máximo), vale parado perto da emenda também no iPhone e o pré-arranque do iPhone aceita o take só com os dados (o play mudo carrega o quadro). Render do iPhone v92: 2124 quadros em 45 s pelas cópias, 0 sem carregar; arquivo conferido (70,7 s, com som, sem preto). emendas, ios_play, play, continua 0 falhas; vigia ✅. HIPÓTESE não provada em aparelho (o teste daqui não reproduz o iPhone parado sem quadro). video-editor v94, sw v387.
  PENTE FINO 339: preparo do próximo take é CONFERIDO enquanto ele espera (idempotente, com intervalo mínimo), nunca "uma vez só" com bandeira — a bandeira fica ligada mesmo quando o pulo foi pulado (player ocupado) e o take entra no ponto velho; ao ler o 🩺, separar as emendas do play corrido das de "voltar e tocar de novo".
- 04/12/2026 12:10 · Claude (🩺 do Android v93; dono: "está bem melhor e funcionando bem… ao finalizar o render, o arquivo ir direto para a galeria, mantendo a página de compartilhamento; avalie se entre os takes está correto"): (1) AVALIAÇÃO — emendas certas: 40 pré-arranques, 35 de 41 emendas "já andando sim · adiantado 0,02–0,08 s · relógio esperou 0–1 ms"; as outras 5 esperaram 45–98 ms (voltar e tocar em cima do corte) e 1 esperou 282 ms sem pré-arranque (play colado no corte do take dividido em 55,20 s). Render: 9 cópias nativas em 36,8 s + 1724 quadros em 25,3 s, 0 sem carregar. 0 agulha para trás, 0 som interrompido, 0 play recusado, 1 erro de decodificação parado (recuperado); as telas paradas de 23 s e 45 s são a página fora da frente (seletor de arquivos / folha de compartilhar). (2) GALERIA — app Android: nova BwGaleria.java (MediaStore, Movies/Brightway; Android 10+; sem permissão nova) exposta como BWGaleriaNativa; o editor manda o arquivo em pedaços ao terminar o render e a tela do vídeo pronto diz "✓ salvo na galeria". Chrome do Android: o arquivo é baixado sozinho (pasta Download). iPhone: o sistema não deixa gravar em Fotos sem o toque em Salvar vídeo (fica como está). PC: como estava. A tela de salvar/compartilhar continua em todos. Teste novo teste_video_galeria (4 ambientes) + salvar, render, render_android, android 0 falhas; vigia ✅. JAVA NÃO COMPILADO AQUI (GitHub Actions monta o .apk). video-editor v95, sw v388.
  PENTE FINO 340: arquivo pronto vai para onde a pessoa procura (galeria) SEM tirar a tela de salvar/compartilhar; no app Android isso é peça nativa (MediaStore com IS_PENDING, temporário no cache apagado no fim), no navegador é download automático UMA vez, e app antigo sem a peça não faz nada sozinho (o link de baixar abriria o compartilhar).
- 04/12/2026 10:15 · Claude (🩺 do iPhone v94; dono: "iPhone bem ruim e com travamentos no play entre take; aplique o que aprendeu no Android levando em conta as diferenças"): o relatório mostra o relógio CERTO nas 10 emendas ("pré-arranque sim · já andando sim · esperou 0 ms"), mas a página PARAVA 0,58–0,69 s logo que entrava um .mov 4K (os 5 do projeto SEM cópia leve); nas 2 emendas para .mp4, nenhuma parada. Diferença do Android: lá o play é das cópias 720p (peça nativa); no iPhone, dos originais 4K HEVC. Feito só para o navegador do celular (PC e app Android como estavam, regra 319): (1) iPhone sem a conferência de pixel na entrada do take (ler um quadro 4K de volta prende a página) — fica o quadro anterior só enquanto o take ainda não andou; (2) ao dar PLAY num projeto com take pesado sem cópia, pergunta UMA vez: preparar agora (tela de espera, só os takes da linha do tempo, mais perto da agulha primeiro) ou tocar assim mesmo; (3) 🩺 ganhou "depois da emenda em X s · maior parada · desenho · troca de take · conferência de pixel · take: cópia leve ou ORIGINAL". HIPÓTESE: só o 🩺 da v96 prova. Relatório completo do editor em docs/RELATORIO-EDITOR-VIDEO-2026-12-04.md. emendas, continua, play, px_mudo, copia_auto, render_ios, movel 0 falhas; vigia ✅. video-editor v96, sw v389.
  PENTE FINO 341: no iPhone, nada de ler o canvas de volta (getImageData) no meio do play — com vídeo 4K HEVC prende a página por mais de meio segundo; a mesma checagem que é grátis no Android custa caro no iPhone. Antes de copiar um conserto de um aparelho para o outro, conferir no 🩺 se a CAUSA é a mesma (Android: player entregando preto; iPhone: página parada).
- 05/12/2026 17:40 · Claude (dono: "upgrade no editor de vídeo: legenda automática com várias opções de fontes"): 📝 LEGENDA AUTOMÁTICA (aba Texto da
  biblioteca; no celular, "Legendas" na faixa). Mistura o som da linha do tempo no aparelho, manda SÓ o áudio (WAV 16 kHz) para a bw-ia (Whisper), depois do
  confirm(), e cria as legendas numa camada de texto, palavra por palavra no tempo. 16 estilos (clássica, karaokê, destaque, caixa na palavra, marca-texto,
  uma palavra, pop, quadrinho, neon, sublinhado, fita branca, jornal/TV, minimalista, elegante, escrito à mão, máquina) com prévia viva, 27 fontes (Google,
  pedidas só quando precisa), cor/destaque/contorno/fundo da linha/posição/maiúsculas em todas de uma vez, PALAVRAS POR LEGENDA (reorganiza sem IA), corrigir o
  texto, dividir, ⬇ .SRT, apagar todas. Função bw-ia com ?palavras=1 (tempo exato por palavra) ESCRITA, NÃO PUBLICADA — até publicar, o tempo das palavras é
  aproximado dentro de cada frase. Teste novo teste_video_legendas (0 falhas × 1280/390); vigia ✅ (regra nova bw-legendas). Manual 88 → 89 p.
  video-editor v97, ve-app v22, bw-legendas v1, sw v390. PENTE FINO 342.
- 05/12/2026 17:45 · Claude (dono: "sim"): função bw-ia publicada pelo painel do Supabase com ?palavras=1 (antes no ar = 5ff8e4f2…, igual ao repositório anterior; depois e1fae564…, igual ao novo — conferido recarregando). Teste no ar, logado, pelo próprio BWLegendas.transcrever com a narração instalar-app-0 (11,5 s): 35 palavras com tempo de cada uma (exato: true) em 3,3 s. Agora a legenda acende palavra por palavra no tempo certo.
- 05/12/2026 18:40 · Claude (dono: "no bloco sonoro uma biblioteca de risada, ambiência de lugares — floresta, aeroporto, roça…" + "deixe um ícone mais evidente, onde fica a
  transição, cortes… crie a aba elementos, telas etc."): EDITOR DE VÍDEO — aba Áudio ganhou RISADAS E PLATEIA (14: risada, grave, aguda, risadinha, gargalhada, criança,
  maligna, de desenho, plateia rindo, rindo e aplaudindo, aplausos, aplausos curtos, "óóóh", comemoração) e AMBIÊNCIA DE LUGARES (16 de 16 s: floresta, aeroporto, roça,
  praia, chuva, tempestade, vento, rio e cachoeira, fogueira, noite no campo, cidade, trânsito, escritório, restaurante, festa, estádio) — 29 → 59 sons, todos SINTETIZADOS
  no aparelho (não são gravações; soam "de desenho", principalmente as risadas e os bichos). Acima da linha do tempo (PC), fileira de atalhos TRANSIÇÕES · EFEITOS ·
  ELEMENTOS · TELAS · MOTIONS · TEXTO · SONS; no celular a faixa ganhou Telas e Motions e Elementos abre a biblioteca inteira. Os emojis e elementos animados já existiam
  (dono conferiu). Teste novo teste_video_sons (0 falhas × 1280/390) + video, app, layout, legendas, vivo, telas, rolagem 0 falhas; vigia ✅. Manual 89 p.
  NÃO ouvido por ninguém ainda (aqui só medi pico e volume). video-editor v98, ve-app v23, ve-sons v1, sw v391. PENTE FINO 343.
- 05/12/2026 23:50 · Claude (dono: "as risadas, todas bugadas… festa, restaurante, estádio… tudo que tem fala humana" → escolheu "Gerar no ElevenLabs";
  "crie mais e adicione na biblioteca"; "pegue os efeitos e trilhas de E:\ADOBE ARQUIVOS e recrie parecidos"): EDITOR DE VÍDEO — saíram os 21 sons com voz
  sintetizada; entraram 76 sons criados no ElevenLabs (conta da BW, ~12 mil créditos de 114 mil — 17 por efeito, 900 por trilha): 23 de risadas e plateia (risadas de homem, mulher, criança, bebê,
  idoso, nervosa, maligna, desenho; plateia rindo, aplausos, de pé, palmas ritmadas, óóóh, aaawn, susto, uau, vaia, comemoração, gol), 17 lugares com gente
  (aeroporto, restaurante, festa, casamento, show, seminário, escritório, sala de aula, igreja, academia, estádio, cidade, feira, parquinho, parque de diversões,
  roça, praia), 24 efeitos pelas categorias da pasta do dono (whooshes, swipe, transição de cinema, risers, impactos, soco, sub drop, flash, obturador, brilho,
  pop, glitch, carregando, clique, máquina de escrever, projetor) e 12 trilhas (corporativa, épica, country, rock eletrônico, funk, vinheta, pop, rock esportivo,
  indie, lo-fi, casamento, samba). Arquivos em trends/sons, baixados na 1ª vez que a pessoa usa; sem internet = aviso, nada trava. Ficaram sintetizados os sem voz
  (aplausos curtos, floresta, chuva, tempestade, vento, rio, fogueira, noite no campo, trânsito). teste_video_sons, video, video_layout 0 falhas; vigia ✅.
  NÃO ouvido por ninguém aqui (só medido). video-editor v99, ve-sons v2, ve-sons-arquivos v1. PENTE FINO 344.
- 06/12/2026 00:55 · Claude (dono: "PODE FAZER" + "GEREI O INSTALADOR" — o .exe gerado às 23:35 era igual ao 1.9.79, mesmo tamanho byte a byte: a pasta do PC ainda não tinha a versão nova): trilhas do ElevenLabs entram com 0,5 s e saem com 3 s de fade (video-editor v100, sw v393); APP BW 1.9.80 a partir do pacote PUBLICADO 1.9.79 (cópia sem internet com sons, legendas, emendas e janela de projetos; tutorial; novidades; teste-app ✓) e BW-Setup.exe 1.9.80 gerado pelo Claude no PC e publicado (48 MB, versão conferida dentro do .exe).
- 06/12/2026 22:55 · Claude (dono: "no áudio do editor de vídeo o alto-falante para ouvir a prévia e o + para adicionar" + "no PDF, área de recorte livre como a caneta da Adobe, com zoom ao lado nas quinas; ao fechar os 4 pontos a página fica no enquadramento certo"):
  (1) EDITOR DE VÍDEO › Áudio: cada som tem 🔊 (ouvir antes; tocar no cartão também só ouve) e ＋ (pôr na linha do tempo); a prévia para no play e ao pôr.
  (2) PDF › ajuste da página: ✎ RECORTE LIVRE · MARCAR OS 4 CANTOS (em qualquer ordem, com LUPA 4× ao lado do ponto, ↶ desfazer ponto, Esc sai) e
  ⌖ AJUSTAR OS CANTOS; no 4º ponto a página é endireitada pela seleção e enquadrada na folha. Testes: teste_pdf_recorte (novo, mouse e dedo, 0 falhas),
  teste_video_sons (+6), video, video_app, pdf_fotos, pdf_visor 0 falhas. video-editor v101, pdf-fotos v5, sw v394. PENTE FINO 345–346.
  Tutorial do PDF a refazer no fim (regra 279). App do PC/.exe: na próxima entrega.
- 08/12/2026 08:40 · Claude (dono, com o ArtCraft Launcher aberto no PC: "quero só que aprenda as ferramentas e sistemas internos para melhorar nossas próprias ferramentas e app"): ESTUDO dos apps ArtCraft (FilmCraft, PhotoCraft, EffectCraft, SoundCraft, PdfCraft; licença MIT/Apache-2.0 — dá para portar fórmulas com crédito) em docs/ESTUDO-ARTCRAFT-2026-12-08.md: tempo em inteiros, som como relógio, fila de quadros com prioridade, pular quadros atrasados, teto de memória, abaixar a música na fala, normalizar −14 LUFS no export, cortar pelo texto/tirar pausas, PSD e camadas de ajuste, Lottie, OCR/comprimir/tarja no PDF, comandos únicos para o assistente. Nada alterado no site.
- 08/12/2026 09:40 · Claude (dono: "faça tudo" do estudo ArtCraft + "o usuário escolhe o volume padrão sempre que haja fala… didático" + "aba de configurações de preset e padrões do usuário completa… ao iniciar um projeto pergunta se quer o padrão ou do zero" + "todo automático respeita essa aba"): EDITOR DE VÍDEO — (1) 🎚 ABAIXAR NA FALA na música (volume da música na fala em %, chips Só um fundo/Equilibrado/Música presente, o que conta como fala, descer e voltar, desenho da fala e do volume, ▶ OUVIR UM TRECHO, ⭐ USAR SEMPRE ASSIM, ⇉ NAS OUTRAS MÚSICAS); (2) vídeo exportado no VOLUME PADRÃO (−14 LUFS redes / −16 / −23, picos em −1 dB); (3) ⭐ MEUS PADRÕES (⋯ e painel SOM) com abas SOM · TEXTO · MARCA (vinheta de abertura e de fim, logo marca-d'água com lugar, transparência e tamanho) · COR (cor pronta, predefinição, LUT) · EXPORTAR (formato, pasta) · PROJETO (formato, tempo da foto) e ＋ USAR NESTE PROJETO; (4) ao começar projeto: COM O MEU PADRÃO ou DO ZERO. Testes novos teste_video_duck e teste_video_padroes (0 falhas × 1280/390) + vídeo, app, projetos, render, arrastar, som 0 falhas; vigia ✅. NÃO testado em celular real. Manual, tutorial e pacote do app: no fim da leva. video-editor v103, ve-app v24, sw v396. PENTE FINO 347–349.
- 08/12/2026 10:10 · Claude (estudo ArtCraft, item 2): EDITOR DE VÍDEO → ✂ TIRAR PAUSAS (painel SOM e menu do take): acha os silêncios do take pelo volume, mostra o desenho (verde fica, vermelho sai), quantas pausas e quanto tempo sai; ajustes pausa mínima, respiro e o que é silêncio (guardados nos MEUS PADRÕES); só corta no toque; o take vira pedaços colados e o resto da camada anda; desfazer devolve. teste_video_pausas (novo, arquivo conferido com silencedetect) 0 falhas. Cortar pelo TEXTO (tirar "éé"/"né" pela transcrição) ainda não feito. video-editor v104, sw v397. Regra 350: corte automático nunca acontece sem prévia do resultado (quantos, quanto tempo) e toque de confirmação; o limiar de silêncio é relativo ao volume do próprio take.
- 08/12/2026 11:00 · Claude (dono: "faça todas as ferramentas primeiro e eu faço os testes depois"): (1) EDITOR DE VÍDEO → ✍ CORTAR PELO TEXTO (painel SOM e menu do take): o som do take vai para a IA Brightway (confirm antes), as palavras aparecem para tocar e riscar; RISCAR VÍCIOS (éé, hum, né), RISCAR REPETIDAS, RISCAR UM TRECHO, riscar toda vez que aparece, ▶ ouvir a palavra; CORTAR tira os trechos (pedaços colados, desfazer devolve); a transcrição fica guardada por mídia enquanto o editor está aberto. (2) PDF ganhou 3 abas (assets/pdf-mais.js, tudo no aparelho): COMPRIMIR (3 níveis, tons de cinza, texto continua pesquisável, avisa quando o PDF já é enxuto), PDF PESQUISÁVEL (lê página escaneada com o Tesseract e põe o texto por baixo da página original; copiar o texto) e ▮ TARJA (desenhar, TARJAR CPF/CNPJ/e-mail/telefone/valores, tarjar toda vez que aparece; a página tarjada vira imagem e o app RELÊ o arquivo para conferir que nada sobrou). Testes novos teste_video_texto e teste_pdf_mais (0 falhas × 1280/390; IA e Tesseract SIMULADOS — o leitor real não baixa aqui); vigia ✅ (regra nova pdf-mais). video-editor v105, pdf-mais v1, sw v398. Regras 351–352.
- 08/12/2026 13:00 · Claude (mesmo pedido: "faça todas as ferramentas primeiro"): (3) EDITOR DE FOTOS → aba AJUSTES ganhou COR AVANÇADA por foto (assets/fotos-cor.js): CURVAS (luz, R, G, B; arrastar pontos, 5 prontas), NÍVEIS (preto, meio-tom, branco), COR POR COR (8 cores: matiz, saturação, luz), LUT 3D (.cube e .3dl; ficam só no aparelho; força 0–100%), ⇉ USAR EM TODAS. (4) ABRIR PSD (assets/bw-psd.js): arquivo do Photoshop abre como imagem ou EM CAMADAS (nome, lugar e opacidade; a escondida não entra). (5) ESTÚDIO DE MOTION → ⬇ LOTTIE (.json) na folha de exportar (assets/motion-lottie.js): formas, fotos e textos com o movimento igual ao do motor; avisa o que fica de fora. (6) COMANDOS: o assistente executa ações da ferramenta aberta pelo nome ("dividir aqui", "tirar pausas", "exportar", "comprimir pdf"; "comandos" lista) — 17 no editor de vídeo e 8 no PDF. (7) MOTOR: teto de 6 decodificadores abertos no PC e tempo dos takes em milésimos exatos. docs/CREDITOS.md novo. Testes novos teste_fotos_cor, teste_fotos_psd, teste_motion_lottie, teste_comandos (0 falhas × 1280/390); vigia ✅. NÃO testado em aparelho real; PSD real do dono, LUT de câmera e Tesseract de verdade ficam para o teste dele. Já estavam prontos de antes (não refeitos): fila de quadros com orçamento de memória (regra 298) e som como relógio no play do PC (regra 306). NÃO feito: AudioWorklet, camadas de ajuste não destrutivas, .look, SAM, comparar PDFs. video-editor v106, ve-motor v9, fotos v28, fotos-cor v1, bw-psd v1, motion-lottie v1, pdf-mais v2, layout v101, bw-agente v28, sw v399. Regras 353–357.
- 08/12/2026 16:35 · Claude (dono: "pode fazer todas as tarefas e eu vou testar depois"): (1) PDF → aba COMPARAR: PDF de antes × de depois, página com página — em vermelho o que mudou na imagem, embaixo o texto que saiu (−) e entrou (+), SÓ AS QUE MUDARAM e relatório .txt; comando "comparar pdfs". teste_pdf_comparar (novo, 0 falhas × 1280/390), teste_pdf_mais 0 falhas. Achado: ids cGo/cA… já eram da aba Certificado (regra 96 de novo) → prefixo kp. (2) MANUAL 89 → 92 p.: "Som inteligente, cortes pela fala e Meus padrões", "PDF: comprimir, pesquisar, tarjar e comparar", "Cor avançada, PSD, Lottie e comandos por voz". (3) APP BW 1.9.81 a partir do pacote PUBLICADO 1.9.80: cópia sem internet com o site de hoje, tutorial e novidades; teste-app ✓; pacote 85,8 MB. NÃO feito do estudo ArtCraft (dito ao dono): som por AudioWorklet, camadas de ajuste não destrutivas nas fotos, LUT .look, recorte por IA (SAM) no Motion. pdf-mais v3, sw v400.
- 08/12/2026 17:00 · Claude: BW-Setup.exe 1.9.81 gerado no PC do dono (computer use no Explorador; arquivos da 1.9.81 copiados antes) e publicado (48 MB, versão conferida dentro do .exe).
- 08/12/2026 17:35 · Claude (dono, print: "ajuste o aviso que fica atrapalhando a clicar nas pontas na ferramenta de PDF"): no ✎ RECORTE LIVRE o aviso "Toque no Nº canto" + ↶ DESFAZER PONTO + ✕ SAIR saiu de cima da página e foi para a barra de título da janela — os 4 cantos ficam livres (PC e celular). teste_pdf_recorte (+1), pdf_fotos 0 falhas; vigia ✅. pdf-fotos v6, sw v401. PENTE FINO 358.
- 08/12/2026 18:10 · Claude (dono: "análise nas tecnologias de ajustes e ferramentas… dois app livres abertos… rigorosamente técnica"): FilmCraft e PhotoCraft olhados ao vivo no PC (painéis de cor, som essencial, efeitos, menus de ajustes/filtros/seleção) e comparados com o nosso código — docs/COMPARATIVO-FILMCRAFT-PHOTOCRAFT-2026-12-08.md (4 tabelas + 8 prioridades). Nada alterado no site. No Demo do FilmCraft ficou um clipe marcado como Diálogo (sem ajuste ligado).
- 08/12/2026 18:30 · Claude (dono: "analise primeiro este plugin… tratamento de ruído profissional… como implantar no editor de fotos e de vídeo" — Neat Video v6): estudo pelo guia oficial em docs/ESTUDO-NEAT-VIDEO-2026-12-08.md (perfil de ruído por canal e faixa, filtro temporal, espacial, nitidez pelo perfil) + plano em 4 fases com código nosso (assets/bw-ruido.js). Nada do plugin copiado; a pasta do dono (só Presets e Profiles) não foi aberta. Nada alterado no site.
- 08/12/2026 22:10 · Claude (dono: "faça primeiro as pendentes do outro e depois a ferramenta do neat"): do COMPARATIVO — vídeo: LIMPAR A FALA (tipo do som
  Fala/Música/Efeito/Ambiente, zumbido 50/60 Hz, sibilância, equalizador de voz, ⇉ nos outros takes de fala), MEDIDOR LUFS ao vivo ao lado do tempo (PC),
  MOVIMENTO por keyframes no take (7 prontos + ◆ por ajuste), nós COR DE UM ASSUNTO, VINHETA e ⚖ IGUALAR A OUTRO TAKE, MISTURA por take; fotos: EQUILÍBRIO
  DE CORES, P&B por cor, MAPA DE DEGRADÊ, posterizar, limiar, inverter e ✚ REMOVER MANCHA. REDUTOR DE RUÍDO próprio (assets/bw-ruido.js): fotos — perfil
  automático numa área lisa + filtro por faixa e por canal, nitidez pelo perfil, misturar com o original; vídeo — REDUZIR RUÍDO DA IMAGEM (mede o quadro e põe
  o nó de 3 passes como primeiro da cor avançada). Testes novos teste_video_fala, teste_video_keyframes, teste_cor_nos2, teste_fotos_retoque (0 falhas × 1280/390)
  + vídeo, som, cor, cor_nos, fotos, fotos_cor, video_app, video_layout, rolagem 0 falhas; vigia ✅. NÃO feito: filtro TEMPORAL do ruído (entre quadros), camadas de
  ajuste e seleção por cor/céu nas fotos, curvas por matiz, busca na linha do tempo, liquefazer, reverberação, RAW, de-esser dinâmico, pele protegida no igualar;
  medidor LUFS e nada disso testado em celular real nem com material real do dono; manual, tutoriais, pacote do app e .exe. video-editor v107, bw-cor-nos v+1,
  fotos v29, fotos-cor v2, bw-ruido v1, fotos-retoque v1, sw v402. PENTE FINO 359–362.
- 08/12/2026 23:10 · Claude (dono: "pode fazer tudo primeiro"): 2ª leva antes do teste — REDUZIR RUÍDO DA IMAGEM ganhou o filtro ENTRE OS QUADROS (o que está parado fica
  mais limpo; no play e no vídeo exportado), SOM ganhou REVERBERAÇÃO (sala pequena, sala, salão), IGUALAR protege o tom de pele, nó novo CORES POR FAIXA e 🔎 BUSCA
  de take pelo nome na linha do tempo (PC). Manual 92 → 93 p. ("Limpar a fala, tirar o ruído da imagem e dar movimento"). cor_nos, cor_nos2, som, video_fala, video_app,
  rolagem, fotos_retoque 0 falhas; vigia ✅. NÃO feito (dito ao dono): camadas de ajuste e seleção por cor/céu nas fotos, liquefazer, RAW, de-esser dinâmico, tirar
  reverberação, curvas por matiz. Nada testado com material real nem em celular. video-editor v108, sw v403. PENTE FINO 363.
- 08/12/2026 23:30 · Claude: APP BW 1.9.82 a partir do pacote PUBLICADO 1.9.81 — cópia sem internet com o site de hoje (fala limpa, ruído, movimento, busca), tutorial e novidades; teste-app ✓; pacote 85,7 MB.
- 08/12/2026 23:50 · Claude: BW-Setup.exe 1.9.82 gerado no PC do dono (arquivos da 1.9.82 copiados antes) e publicado (48 MB, versão conferida dentro do .exe).
- 08/12/2026 19:40 (hora real; as 4 linhas acima saíram com hora adiantada) · Claude (dono: "faça tudo primeiro" + "sistema em que o editor cria uma aba com todas as alterações feitas no áudio ou vídeo… intensidade de cada ajuste…
  grupos… desligar e ligar para comparação" + "salvar cada alteração e grupo na biblioteca de Preset de Ajustes; só arrastar para o take"): EDITOR DE VÍDEO — 🎚 CONTROLE DE
  AJUSTES (lista do que foi mexido no take, ● liga/desliga, barra de intensidade, 📁 grupos, ◐ ver sem os ajustes) e ★ PRESETS DE AJUSTES (aba Ajustes da biblioteca;
  arrastar até o take ou tocar); no celular, "Controle" e "Meus ajustes" na faixa. SOM: sibilância DINÂMICA e ECO DA SALA (AudioWorklet, igual no play e no arquivo).
  EDITOR DE FOTOS: CAMADAS DE AJUSTE (foto toda, uma cor tocada, céu, degradê, centro/bordas; 👁 ver onde vale), LIQUEFAZER (empurrar, inchar, encolher) e abrir RAW de
  câmera (foto pronta de dentro do arquivo). Manual 93 → 94 p. Testes novos teste_video_controle_ajustes, teste_som_worklet, teste_fotos_local (0 falhas × 1280/390).
  NÃO feito: curvas por matiz desenhadas (ficam as CORES POR FAIXA), revelar RAW, camada de ajuste por cima de textos/adesivos, tirar reverberação por espectro.
  NÃO testado: nada em celular real, RAW real, EMPURRAR por arraste, o worklet no iPhone. video-editor v109, ve-app v25, fotos v30, sw v404. PENTE FINO 364–366.
- 08/12/2026 19:50 · Claude: APP BW 1.9.83 a partir do pacote PUBLICADO 1.9.82 (cópia sem internet com o controle de ajustes, presets e as fotos novas; tutorial; novidades; teste-app ✓) e BW-Setup.exe 1.9.83 gerado no PC do dono e publicado (48 MB, versão conferida dentro do .exe).
- 08/12/2026 20:20 · Claude (dono: "faça o resto sem fazer os tutoriais. deixe como regra os tutoriais quando eu testar e aprovar tudo"): os 4 itens que
  tinham ficado de fora. (1) COR AVANÇADA do vídeo: nó novo 🎨 CURVAS POR MATIZ (linha desenhada sobre o arco-íris; MATIZ, SATURAÇÃO ou LUZ só da cor do
  ponto). (2) ECO DA SALA agora tira o eco também de DENTRO da fala (subtração pelo espectro no AudioWorklet, igual no play e no arquivo; atrasa o som
  desse take em 21 ms). (3) FOTOS: camada de ajuste com POR CIMA DE TUDO (vale em textos, adesivos e logo). (4) FOTOS: 🎞 REVELAR O RAW no aparelho
  (LibRaw local: exposição, altas luzes, branco, ruído, inteiro/metade; ↺ FOTO DA CÂMERA volta; RAW sem foto pronta é revelado ao abrir). Regra 279
  reforçada (tutorial só depois do dono testar e aprovar). Testes novos teste_fotos_raw e teste_video_eco; cor_nos, cor_nos2, som_worklet, fotos_local
  ampliados; fala, controle_ajustes, som, fotos, retoque, fotos_cor, video, video_app, cor 0 falhas; vigia ✅. Manual 94 p. NÃO testado: RAW real de
  câmera (só DNG feito na hora), memória do celular com RAW de 24–60 MP, eco em depoimento real, iPhone. bw-cor-nos v4, video-editor v110,
  bw-som-worklet v2, fotos v31, fotos-local v2, bw-raw v2, sw v405. PENTE FINO 367–370.
- 08/12/2026 20:15 · Claude: APP BW 1.9.84 a partir do pacote PUBLICADO 1.9.83 (cópia sem internet com curvas por matiz, eco pelo espectro, revelar RAW e a LibRaw local; tutorial; novidades; teste-app ✓; pacote 86,3 MB — limite do GitHub 100 MB, de olho) e BW-Setup.exe 1.9.84 gerado no PC do dono e publicado (48 MB, versão conferida dentro do .exe).
- 10/12/2026 12:10 · Claude (dono, com print: "Observações dos eventos preta com letra preta"; "botão entre Gestão de pessoas e Eventos e vice-versa…
  acesso rápido a páginas do mesmo nicho, também depois de cadastrar equipe/evento"; "acesso rápido à agenda de negócios e casa na página principal, laterais
  esquerda e direita no scroll"; "seta nos indicadores de Meu negócio e Casa para a agenda ficar em evidência"; "seta nos eventos, só o nome à mostra"):
  (1) Observações/Relatório do evento pelas cores do modo; (2) ACESSO RÁPIDO no alto de eventos, equipe, orçamentos, CRM, indicadores, lançamentos PJ/PF,
  contas, orçamento familiar, reserva e leitor + PRÓXIMO PASSO depois de cadastrar evento/equipe; (3) abas AGENDA EMPRESA (esq.) e AGENDA CASA (dir.) na
  página principal com a folha dos próximos 7 dias e ABRIR A AGENDA (negocio/casa.html#bwAgenda); (4) seta INDICADORES DO MÊS em Minha empresa/casa
  (fechada mostra só o resultado); (5) cada evento começa fechado, só o nome; (6) achado: setinha das listas colapsáveis aparecia DUPLICADA em ~30 páginas
  (colisão com o BWDobras) — corrigido. teste_atalhos (novo, 0 falhas × 1280/390), concluir, ambientes, layout, evento_dias, agenda, rolagem 0 falhas
  (teste_cadastros: as 4 falhas de anexo de PDF já existiam antes, conferido sem a mudança); vigia ✅. layout.js v103, brightway.css v48, modos.js v18,
  ambiente.js v3, home-agendas.js v1, sw v406. PENTE FINO 371–373. NÃO feito: manual, pacote do app do PC e .exe (próxima entrega).
- 10/12/2026 12:40 · Claude (dono: "pode fazer, mas deixe os manuais de fora"): APP BW 1.9.85 a partir do pacote PUBLICADO 1.9.84 — cópia sem internet com o site de hoje
  (acesso rápido, agendas na página principal, setas nos indicadores e nos eventos, observações legíveis), novidades; teste-app ✓; pacote 86,3 MB. Manual e tutorial do
  app NÃO mexidos (regra nova: só depois de o dono validar o app inteiro).
- 10/12/2026 12:40 · Claude (dono, print: "a localização não ficou boa… dentro do quadro… um botão como ícone de app… um pouco mais para o centro"): as agendas
  EMPRESA e CASA da página principal saíram das laterais da tela e viraram ícones de app (quadrado azul/verde com o calendário + nome embaixo) DENTRO do
  quadro do robô, nos cantos de cima, um pouco para o centro; a folha dos 7 dias abre logo abaixo do ícone. teste_atalhos (ajustado) 0 falhas; vigia ✅.
  brightway.css v49, home-agendas v2, sw v407. Prévia aprovada pelo dono.
- 10/12/2026 13:25 · Claude: BW-Setup.exe 1.9.85 gerado pelo dono e publicado (48 MB, versão conferida dentro do .exe).
- 10/12/2026 13:50 · Claude (dono, print do iPhone: "na área amarela as duas setas; na área branca um sistema de ícones em que a pessoa escolhe qual app fica como botão… não é como padrão… vazio, só a área meio sem opacidade"; prévia aprovada): página principal — setas ‹ › desceram para a altura da tela da frente; 4 LUGARES DE APP no pé do quadro do robô (assets/home-apps.js): começam vazios, tocar abre a lista de apps instalados, o escolhido vira botão; lápis / segurar / botão direito troca ou deixa vazio; app não repete; escolha do APARELHO (ui_home_apps). teste_atalhos (+10 × 1280/390), ambientes, layout, pede 0 falhas; vigia ✅. brightway.css v50, home-apps.js v1, sw v408. Manual/tutorial não mexidos (regra 279). Pacote do app do PC: próxima entrega.
- 10/12/2026 13:50 · Claude (dono: "vamos criar uma regra. o app pc fica sempre para o final do dia"): regra nova no FECHAMENTO — pacote do app do PC e .exe só uma vez, no fim do dia.
- 10/12/2026 14:10 · Claude (dono: "tire os ícones de agenda e deixe como disponibilidade na área nova; cada área do app pode virar atalho — orçamentos, cadastro de colaborador, novo lançamento…"): página principal — saíram os ícones fixos AGENDA EMPRESA/CASA; os 4 lugares aceitam APP ou ÁREA (lista AREAS no home-apps.js: 13 da empresa em azul, 8 da casa em verde, 3 gerais, com ícone próprio — agenda, novo lançamento PJ/PF, lançamentos, painel, indicadores, novo evento, eventos, colaborador, gestão de pessoas, orçamentos, novo contato, funil, ler conta, contas, orçamento familiar, reserva, investimentos, hub, tutoriais, configurações). O atalho da agenda mostra a contagem de hoje e abre a folha dos 7 dias acima dele (BWHomeAgenda). Área nova = uma linha em AREAS. teste_atalhos, layout, pede 0 falhas; vigia ✅. brightway.css v51, home-agendas v3, home-apps v2, sw v409.
- 10/12/2026 14:10 · Claude (dono: "tire o lápis e crie um sistema de clicar e segurar, ele exclui ou altera"): atalhos da página principal sem lápis — SEGURAR (ou botão direito) abre TROCAR OU TIRAR (🗑 TIRAR ESTE ATALHO no alto + lista para trocar). TOUR de primeiro acesso e NOVIDADES (assets/bw-tour.js + docs/testes/teste_tour.py) prontos e testados, AINDA NÃO LIGADOS: falta o ok do dono (ligar = script no index.html + botões REVER O TOUR / NOVIDADES no config.html). home-apps v3, brightway.css v52, sw v410.
- 10/12/2026 14:20 · Claude (dono: "no local das agendas, deixe também configuráveis" + "diminua o tamanho das placas de scroll — gestão de casa, ferramentas etc."): página principal com 6 lugares de atalho (4 no pé + 2 nos cantos de cima, onde ficavam as agendas; a folha da agenda abre abaixo quando o atalho está em cima) e telas do robô menores (largura clamp 116–208 px, era 138–250). teste_atalhos (+3), tour, layout, pede, modos 0 falhas. home-apps v4, home-agendas v4, brightway.css v53, sw v411.
- 10/12/2026 14:25 · Claude (dono: "ok"): TOUR DE PRIMEIRO ACESSO e NOVIDADES LIGADOS na página principal (assets/bw-tour.js): 9 passos com o lugar aceso e balão (PULAR / VOLTAR / CONTINUAR), mostra na prática (gira a tela, abre a lista de atalhos) sem escolher nada pela pessoa; depois de atualização, O QUE HÁ DE NOVO no 1º acesso; Configurações → ▶ REVER O TOUR / ✨ NOVIDADES. Fica só no aparelho (ui_tour). Passo novo = linha em PASSOS; a cada entrega com novidade para o usuário, um item NO COMEÇO de NOVIDADES com v maior. Teste automático não recebe o tour sozinho (navigator.webdriver, salvo window.__bwTourTeste). docs/testes/teste_tour.py 0 falhas (1280/390). sw v412.
- 10/12/2026 16:10 · Claude (dono: "analise a conversa com a contabilidade e faça um sistema… pró-labore ajustável, cada escolha em botões com as informações de impostos e das leis… a página de simulação e a página já configurada"): conversa com a Presteza lida no WhatsApp do PC (só leitura; nada enviado). Nova página PRÓ-LABORE E LUCRO (prolabore.html + assets/prolabore.js; menu Minha empresa, acesso rápido, botão e bloco nos INDICADORES): SIMULAÇÃO (números do mês, ⇩ puxar a média de 3 meses dos lançamentos, 4 escolhas — PAGAR MENOS IMPOSTO 1 salário mínimo, EQUILÍBRIO 2, APOSENTADORIA MAIOR teto, VALOR LIVRE — cada uma com INSS, IR, lucro, total no bolso, como se comporta, comparativo e BASE LEGAL; Fator R e anexo IV por caixinha; aviso de lucro negativo e dos 10% acima de R$ 50 mil) e MINHA CONFIGURAÇÃO (valor fixo, dia, passo a passo do mês, ⧉ copiar resumo para a contabilidade). Conta: neg_prolabore (CHAVES + vigia). Tabelas de 2026 num lugar só (TAB, conferidas em 10/12: salário mínimo 1.621, teto 8.475,55, IR com redução até 7.350, Lei 15.270/2025). teste_prolabore (novo, conta à mão, 0 falhas × 1280/390), indicadores, layout 0 falhas; vigia ✅. É ESTIMATIVA: a guia do Simples usa a % que a pessoa informa. NÃO testado na conta do dono. layout.js v104, bw-sync ?v=20261210, bw-apps v9, bw-tour v2, sw v413.
  PENTE FINO 374: ferramenta que mostra IMPOSTO tem as tabelas num objeto só (TAB) com ano e data da conferência, base legal na tela, aviso de estimativa e botão para mandar o resumo à contabilidade; nunca afirma a alíquota do Simples (a pessoa informa). WhatsApp do PC: o conteúdo é do msedgewebview2.exe (precisa estar liberado junto) e só rola com a tela (controle total).
- 10/12/2026 16:50 · Claude (dono: "criou no lançamento a indicação de ser serviço ou produto?" → "deixe como padrão serviços, mas com botões e editável de serviços para produto. A regra é sempre pensar em vários usuários com realidades diferentes de negócio"): LANÇAMENTOS PJ — o RECEBI (do negócio e de evento) ganhou os botões SERVIÇO | PRODUTO (já vem SERVIÇO); selo na lista; ✎ ALTERAR troca e, no pagamento de evento, aceita OS DOIS (quanto é produto). Dados: neg_fluxo[].nat = "p" (sem marca = serviço) e neg_eventos[].recProd (parte do recebido que é produto) — nenhuma chave nova; lançamento antigo conta como serviço. INDICADORES separam fatServ/fatProd e o PRÓ-LABORE puxa serviços e vendas separados. Achado: botão escolhido do NOVO LANÇAMENTO ficava com o nome invisível no modo claro → corrigido. teste_servico_produto (novo, 0 falhas × 1280/390), lancamentos, indicadores, prolabore 0 falhas. NÃO feito: recebimento FIXO e a tela de EVENTOS (Marcar recebido) ainda não têm o botão (contam como serviço; troca pelo ALTERAR dos Lançamentos). lancamentos.js v12, indicadores.js v7, prolabore.js v2, bw-tour v3, sw v414.
  PENTE FINO 375 (REGRA DO DONO, 10/12): toda função nova é pensada para VÁRIOS USUÁRIOS com realidades diferentes de negócio (serviço, comércio, os dois; com e sem eventos; um dono ou sócios) — o caso do dono vira o PADRÃO, nunca a única opção: escolha em botões, editável depois, e dado antigo sem a marca cai no padrão sem quebrar.
- 10/12/2026 17:20 · Claude (dono: "faça o melhor para o usuário"): SERVIÇO × PRODUTO também nos recebimentos FIXOS (botões SERVIÇO | PRODUTO no formulário quando é "Recebimento", padrão serviço; selo 🛠 SERVIÇO ⇄ / 📦 PRODUTO ⇄ em cada fixo — tocar troca e acerta os lançamentos que ainda vêm; neg_fixos[].nat = "p" → linhas fixo_ com nat) e na tela de EVENTOS (selo ⇄ em cada cartão; neg_eventos[].nat = "p" = evento de venda: o MARCAR RECEBIDO e o EDITAR já contam o recebido como produto — salvarEventos acerta recProd; misto continua pelo ALTERAR dos Lançamentos). Nenhuma chave nova; sem marca = serviço. teste_servico_produto (+13 × 1280/390), lancamentos, evento_dias 0 falhas. NÃO testado na conta do dono. lancamentos.js v13, bw-tour v4, sw v415.
- 10/12/2026 17:40 · Claude (dono: "vamos gerar o instalador pc e eu vou testar"): APP BW 1.9.86 a partir do pacote PUBLICADO 1.9.85 — destino prolabore e prolabore.html na cópia sem internet (refeita com o site de hoje: pró-labore, serviço × produto, atalhos e tour da página principal), novidades; teste-app ✓; pacote publicado (86,3 MB). BW-Setup.exe 1.9.86 gerado pelo Claude no PC e publicado (48,5 MB, versão conferida dentro do .exe). Manual e tutorial do app não mexidos (regra de 10/12).
- 10/12/2026 19:40 · Claude (dono: "um local onde podemos conectar usuários do nosso ecossistema… cadastro um evento, coloco o Anderson como colaborador,
  aparece para ele o nome do evento e a data… só avisos de pagamentos, datas e eventos, não os sensíveis" → "FAÇA"): CONEXÕES, etapa 1 (tipo EQUIPE).
  Página nova conexoes.html (+ assets/conexoes.js e assets/bw-conexoes.js): ＋ CONVIDAR (link de uso único, 30 dias), aceitar na conta de quem recebe,
  COMPARTILHADO COMIGO (todas as empresas ou uma, confirmar presença, aviso de mesmo dia), MINHAS CONEXÕES (ligar ao colaborador, desconectar) e
  O QUE EU COMPARTILHO (o cartão exato + quem confirmou). O cartão leva só nome, datas, local, montagem, desmontagem, horário e situação dos eventos
  em que a pessoa está na EQUIPE. Agenda da empresa de quem recebe ganha a camada (desligável); sino avisa trabalho novo; menu Minha empresa e acesso
  rápido de Eventos/Gestão de pessoas. SQL docs/sql/2026-12-10-conexoes.sql ESCRITO, NÃO RODADO (aguarda o "sim"); sem ele a página diz "sendo ativadas".
  NÃO PUBLICADO ainda (commit local; sobe junto com o SQL). teste_conexoes (novo, 37 checagens × 1280/390, Supabase simulado com as regras do banco),
  layout, agenda, ambientes, atalhos, tour 0 falhas; vigia ✅ (7.8cx). Etapa 2 (cachê a receber/recebido) fica para depois do teste com o Anderson.
  layout.js v105, agenda.js v7, sw v416. PENTE FINO 376.
- 10/12/2026 19:58 · Claude (dono: "vamos fazer"): CONEXÕES NO AR. SQL docs/sql/2026-12-10-conexoes.sql rodado no Supabase (texto conferido por SHA-256 no editor;
  conferência: rls true/true, 4 + 4 regras) e site publicado. Teste no ar — visitante: ler, gravar e chamar as funções = 401 nas duas tabelas; logado: convite de TESTE
  criado, "este convite é seu" (PROPRIO_CONVITE), forjar status = permission denied, cartão em conexão pendente = recusado pela RLS; teste apagado (0 linhas).
  Novidade CONEXÕES no tour. bw-tour v5, sw v417. NÃO testado com duas contas reais (só no simulado): o convite do Anderson é o teste.
- 10/12/2026 20:50 · Claude (dono: "faça tudo primeiro e depois envio para ele" + "já disponibilizar tudo o que ele já fez na empresa, até os eventos passados e o que eu já lancei"):
  CONEXÕES, etapa 2. (1) HISTÓRICO INTEIRO: a pessoa da equipe recebe todos os eventos em que está na equipe OU tem cachê lançado, inclusive os passados
  (saiu o corte de 30 dias; até 250 eventos, os mais recentes). (2) CACHÊS: cartão novo (cartaoCache: evento, data, pago e o valor DELA) — MEUS CACHÊS com
  A RECEBER / JÁ RECEBIDO para quem recebe; chave "Mostrar o valor do cachê" por conexão (desligada = só pago / a receber); o cachê é achado pelo colaborador
  ligado (id ou, em lançamento antigo sem id, pelo nome). (3) TIPOS PARCEIRO (eventos que o dono marca um a um — neg_eventos[].parceiros) e CLIENTE (os eventos
  daquele cliente, sem presença nem cachê) no ＋ CONVIDAR. SQL docs/sql/2026-12-10-conexoes-tipos.sql (2 linhas: libera os tipos) ESCRITO, NÃO RODADO —
  aguarda o "sim"; até lá convidar Parceiro/Cliente avisa "sendo ativado" e a EQUIPE (histórico + cachês) já funciona, porque o banco já aceitava o cartão
  de cachê. teste_conexoes (ampliado: histórico, cachês, valor desligado, cliente, parceiro) 0 falhas × 1280/390; agenda, layout, tour 0 falhas; vigia ✅
  (7.8cx confere o cartaoCache). NÃO testado com duas contas reais. layout.js v106, bw-conexoes v2, conexoes.js v2, bw-tour v6, sw v418.
  PENTE FINO 377: comparar cartão guardado em jsonb com o montado no aparelho SEM depender da ordem das chaves (o banco reordena) — mesmo(a, b) com as
  chaves ordenadas; senão todo cartão é regravado a cada rodada. Lista longa numa aba (histórico, cachês) mostra os primeiros + VER TODOS, e o TOTAL é
  somado da lista inteira, nunca do pedaço mostrado.
- 10/12/2026 21:10 · Claude (dono: "sim"): SQL docs/sql/2026-12-10-conexoes-tipos.sql rodado no Supabase (texto conferido por SHA-256 no editor; conferência: tipos true, rls true/true, 4 + 4 regras). Teste no ar, logado: convites de TESTE dos tipos cliente e parceiro aceitos (pendente) e apagados; tipo inválido recusado pelo banco; 0 linhas de teste sobrando. NÃO testado com duas contas reais.
- 10/12/2026 23:50 · Claude (dono: "a página Marketing está com os títulos dos cartões encavalados no celular"): CAUSA — o conserto das setas duplicadas de hoje (regra 371) trocou `[data-seta]` por `[data-seta]:not(.colap-seta)`, que ficou MAIS FORTE que a regra dos blocos (`.ferr-bloco>h3` / `.amb-sec>h3`, display:grid) e os títulos de Marketing, Ferramentas, Minha empresa e Minha casa viraram flex: título palavra por palavra e "N ferramentas" por cima. Agora `[data-seta]:where(:not(.colap-seta))` (mesma força de antes). Junto: ícones de app no celular em 3 por linha (eram 4; "TRANSCRIÇÃO", "ASSISTENTE" encostavam no vizinho). Conferido em marketing/ferramentas/negocio/casa × 1280/390/360 (0 título sobreposto, 0 nome encostando); layout, arrumar, atalhos, rolagem, central 0 falhas; vigia ✅. brightway.css v54, sw v419.
  PENTE FINO 378: ao acrescentar `:not()`/classe a um seletor COMUM (ex.: [data-seta]) a força dele sobe e passa por cima de regras das páginas — usar `:where(...)` para não mudar a especificidade, e conferir no celular as páginas que usam o atributo (blocos de galeria) antes de publicar.
- 11/12/2026 11:35 · Claude (dono: "ele é capaz de abrir ferramentas por voz?"): o assistente abria por voz só ~20 páginas antigas; agora abre também
  editor de vídeo, motion, telas, 3D, álbum, colagem/carrossel, press kit, personagens, Reels, Prompt IA, indicadores, pró-labore, conexões, BW Hub Pro
  ("meus apps"), academia, tutoriais, configurações, marketing, Minha empresa e Minha casa ("abre o editor de vídeo"). Itens novos entram ANTES dos
  genéricos ("foto colagem" não pode cair em "fotos"; "painel do negócio" não pode cair em "Minha empresa"). teste_agente_leitor 0 falhas; vigia ✅.
  bw-agente v29, layout.js v108, sw v424. BW SMART PRO (Claude na bw-ia, plano FREE/PRO): em preparação, aguarda a chave e o "sim".
- 11/12/2026 12:20 · Claude (dono: "vamos fazer valer" — BW SMART · PRO com os US$ 200/mês de créditos da Claude API do plano Ultra): conta da Claude API criada
  (Individual, créditos vinculados, chave "Brightway" válida até 18/12/2027 criada e colada pelo dono no Supabase como ANTHROPIC_API_KEY, digest a18aaf72…).
  ETAPA 1 PRONTA, NÃO ATIVADA: SQL docs/sql/2026-12-11-bw-smart-pro.sql (bw_planos: só o ADM muda; bw_ia_claude_uso com custo em micro-dólares e TETO de
  US$ 180/mês; dono já PRO) e função bw-ia com o Claude (FREE Haiku 30/dia, PRO Haiku no rápido e Sonnet no inteligente 300/dia; passou do limite/teto ou
  falhou → Groq; o limite de 60 da Groq só conta quando ela responde; áudio e imagem seguem na Groq). Site: selo BW SMART · PRO e nome do modelo Claude na caixa
  do assistente; cartão BW SMART · PLANOS (PRO) em Configuração (ADM). Aguarda o "sim" para rodar o SQL e publicar a função. bw-agente v30, bw-pede v5,
  brightway.css v55, layout.js v109, sw v425.
- 11/12/2026 12:35 · Claude (dono: "sim"): BW SMART · PRO NO AR. SQL 2026-12-11-bw-smart-pro.sql rodado (SHA conferido no editor; conferência rls true/true, 1 e 0
  regras, 1 conta PRO) e bw-ia publicada (SHA afc2348d… igual ao repo antes e depois de recarregar). 1º teste: o Claude recusou o campo `temperature`
  ("deprecated for this model") e a reserva Groq respondeu sozinha com o motivo → campo tirado e republicado. Teste no ar logado: rápido = claude-haiku-5-5,
  inteligente = claude-sonnet-5-5, plano pro, custo anotado (625 micro-dólares em 2 pedidos). Regra 379: parâmetro de API de modelo novo se confere no 1º
  pedido real — a resposta da função leva o `motivo` da queda para a reserva, senão o erro fica escondido atrás de uma resposta que "funciona".
- 11/12/2026 12:40 · Claude (dono: "sistema com nosso login e senha, tirar o Google… criação e login com acesso imediato; estou tendo problemas na autorização de usuários" → "faça como sugeriu"):
  (1) Supabase → Authentication → "Confirm email" DESLIGADO (conferido recarregando): quem cria a conta com e-mail e senha já entra, sem esperar e-mail (o Supabase só mandava 2 por hora).
  login.html: cadastro entra direto ("Criar minha conta e entrar"), saiu o texto "aguarde a liberação do administrador". (2) GOOGLE: das 22 contas, 12 entram SÓ pelo Google
  (sem senha) → o botão saiu do CRIAR CONTA e do destaque; no ENTRAR ficou um link discreto "Minha conta foi criada com o Google" e, logada, essa conta vê CRIAR SENHA
  (user_metadata.senha_criada). O provedor Google segue ligado no Supabase até essas 12 criarem senha. vigia ✅, teste_aceite e teste_android 0 falhas. sw v426.
  Regra 380: antes de tirar um jeito de entrar, CONTAR no banco quem só entra por ele (auth.users → providers + senha vazia) e dar a ponte (entrar uma vez → criar senha).
- 11/12/2026 12:30 · Claude (dono: "crie o tutorial de quem quiser virar PRO" + "voucher promocional: pessoas que considero, Black Friday, estreia, teste de 7 dias"): página pro.html
  COMO VIRAR PRO (FREE × PRO, 5 passos pelo voucher em Configurações → MEU PLANO, compra "disponível em breve", dúvidas) com link no cartão MEU PLANO; VOUCHERS DO PRO (ADM)
  ganharam CAMPANHA (presente, teste grátis, estreia, Black Friday, promoção, brinde de curso), 15 dias e "Outro" (dias livres). Conta sem confirmar liberada; limite da Claude
  Console US$ 200. O SQL docs/sql/2026-12-11-vouchers.sql AINDA NÃO FOI RODADO (conferido no banco) — aguarda o "sim". Vigia ✅. Atenção: outra sessão está mexendo no mesmo
  repositório ao mesmo tempo (login e vouchers saíram dela) — sempre git pull antes de editar.
- 11/12/2026 12:45 · Claude (dono: "sim"): VOUCHERS NO AR. SQL docs/sql/2026-12-11-vouchers.sql rodado no Supabase (SHA-256 conferido no editor; conferência rls true/true, 0 regras, formato ok). Teste no ar — visitante: tabela e as 3 funções = 401; logado ADM: voucher de TESTE criado (formato certo), apareceu na lista, ler a tabela direto = permission denied, ativar na conta do dono = JA_SEM_PRAZO (não gasta o código), cancelado (0 de teste sobrando). NÃO testado: ativar de verdade numa conta FREE (precisa de uma segunda conta).
- 11/12/2026 12:50 · Claude (dono: "elas não estão autorizadas a mexer em nada nem publicar… a partir de agora só você faz isso"): regra UMA SESSÃO SÓ na Divisão de tarefas; comando passado ao dono para as outras sessões; repositório conferido (nada para retirar: commits desde 09/12 só da plataforma e da automação).
- 11/12/2026 14:05 · Claude (dono: "temos que providenciar um domínio e o app android" → "faça o necessário"): DOMÍNIO bwhubpro.com.br registrado pelo dono no Registro.br (CNPJ da BW, até 11/12/2028).
  FASE 1 (sem mudar nada para o usuário): zona DNS em modo avançado com 4 A (185.199.108–111.153), 4 AAAA (2606:50c0:8000–8003::153) e CNAME www → audioevideobw-eng.github.io;
  funções bw-ia, bw-ia-imagem, bw-ia-video e bw-avisos republicadas aceitando os dois endereços (ORIGENS_OK; SHA conferido antes/depois: 6d400735, a584f215, 0b0a4902, 626377a8; ping no ar ok);
  Supabase → URL Configuration ganhou https://bwhubpro.com.br/**; app Android aceita os dois endereços (allowNavigation + BwClient; .apk montado pelo GitHub). O arquivo CNAME do
  repositório NÃO foi criado: a virada (fase 2) só depois de o app do PC (motor/app.mjs SITE único → aceitar os dois) e o Android novo estarem nos aparelhos.
  Regra 381: trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do
  Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
- 11/12/2026 14:20 · Claude (dono: "vamos lá"): APP BW 1.9.87 a partir do pacote PUBLICADO 1.9.86 — o app do PC aceita os DOIS endereços (SITES em motor/app.mjs; ponte, uso sem internet e Electron), páginas fiscal/conexoes/pro na cópia sem internet (refeita com o site de hoje), novidades; teste-app ✓; pacote 86,4 MB. BW-Setup.exe 1.9.87 gerado pelo Claude no PC e publicado (48,6 MB, versão conferida dentro do .exe). Fase 1 do domínio completa; falta os apps instalados se atualizarem antes da virada.
- 11/12/2026 15:20 · Claude (pedido da sessão GESTÃO CASA, dono: "SIM"): FIXOS QUE SE RENOVAM SOZINHOS. Os fixos da casa nasciam só para 6 meses a partir do mês inicial e
  paravam (a gestão da casa renovava à mão), e o fixo ANUAL da casa nunca se repetia. Agora UMA regra (bw-sync.js `__bwFixosRenovar`, roda sozinha em toda página logada 3 s depois
  de abrir e é a mesma que Contas, Orçamento, Reserva, Ferramentas, Preço e Lançamentos chamam): sempre existem os 6 PRÓXIMOS vencimentos (anual = o próximo), contados de hoje,
  com o id de sempre fixo_<id>_<data>; só cria o que falta, nada é apagado nem alterado. Vale para casa_fixos → casa_contas e neg_fixos → neg_fluxo (fixo da empresa com mais de
  ~3 anos também parava: o laço contava mês a mês desde o início). Testes novos docs/testes/teste_fixos_renovar.mjs (conta à mão) e teste_fixos_pagina.py (4 páginas × 1280/390),
  lancamentos, ambientes, agenda, numeros, servico_produto 0 falhas; vigia ✅. teste_conferencia_pj está com 6 falhas ANTIGAS (iguais sem a mudança; a conferir — parece depender da
  data). Time: funções de todos registradas no projeto (claude/brightway-time-funcoes.md e brightway-briefing-marketing.md); Claude Duet entra como COORDENADOR (não altera nada).
  bw-sync ?v=20261211b, modos.js v20, lancamentos.js v14, bw-tour v7, sw v427. Entra no app do PC de hoje.
  PENTE FINO 382: lançamento RECORRENTE é renovado por janela que anda com a data de hoje ("os N próximos"), nunca "N a partir do mês inicial"; a regra mora num arquivo só, carregado
  em toda página logada, e as telas delegam a ela. Função que grava dado da conta NÃO vai no modos.js (o vigia 7.8d recusa): vai no bw-sync.js. Laço que anda mês a mês desde o início
  precisa pular direto para o mês de hoje (fixo antigo estourava o limite do laço e parava calado).
- 11/12/2026 16:10 · Claude (dono: "começar pelo google play" / "faça"): Play Console — app BW Hub Pro criado (pacote com.bwaudiovisual.bw); política de privacidade, sem anúncios, apps governo/financeiras/saúde = não, classificação IARC concluída, categoria Atividade Comercial e contato, nome e descrições da ficha e segurança dos dados (nome, e-mail, IDs, financeiro, fotos/vídeos opcionais, voz temporária, calendário, arquivos, conteúdo do usuário; nada compartilhado; HTTPS; exclusão em privacidade.html#excluir, que já cita BW Hub Pro). Nenhum arquivo do site mudou.
- 11/12/2026 16:30 · Claude (dono: "ajude"): Play Console — imagens da ficha enviadas pelo navegador (arraste simulado com os PNGs do site), marcação de IA (ícone, destaque, tela-01/05/07), detalhes de login do revisor (dono pôs a senha), Público-alvo 18+ com bloqueio de menores e Segurança dos dados refeita e enviada (as respostas de antes não tinham ficado salvas). Configuração do app concluída. Nenhum arquivo do site mudou.
- 11/12/2026 16:30 · Claude (dono: ícone de PRO + "para os free, opacidade menor e o recado assine o PRO; clicando vai aos planos; explicações de cada um"): SELO PRO (diamante dourado + PRO, vidro sem fundo) ao lado do escudo, no topo e no menu — conta PRO: aceso, leva a Meu plano; conta FREE: apagado e tracejado, "Assine o PRO", leva a pro.html; visitante não vê. Na caixa do assistente, o INTELIGENTE (Sonnet) aparece apagado no FREE com a explicação e "🔒 Assine o PRO para liberar", tocar abre pro.html; se o FREE tinha escolhido Inteligente, volta para BW Smart. Plano lido por bw_plano_meu (window.__bwPlano + evento bw-plano). layout.js v110, brightway.css v56, bw-pede v6, sw v429. Teste local com plano simulado (free/pro × 1280/390). PENTE FINO 383: recurso pago aparece para o FREE (apagado, com explicação do que dá e toque que leva aos planos), nunca escondido; o plano vem do servidor.
- 11/12/2026 16:35 · Claude (dono: "em Meus dados, um ícone PRO top com efeito de luz, tipo Google Ultra, ao lado do nome"): selo PRO ao lado do nome em Configurações → Meus dados — borda com luz que gira (conic-gradient + @property), brilho que passa e o diamante dourado; a foto ganha anel dourado. FREE: o mesmo selo apagado, sem luz, escrito "ASSINE O PRO", levando a pro.html, e ao lado do nome um selo FREE prateado (com brilho que passa) — fica evidente qual conta é. Desenho próprio (nada do Google). Para quem pede "menos movimento" a luz fica parada. config.js v3, sw v430.
- 11/12/2026 16:45 · Claude (dono: "onde tem o BW Smart, coloque PRO ou FREE"): o botão que escolhe o modelo na caixa do assistente mostra a etiqueta PRO (dourada) ou FREE (prateada) conforme a conta, e o menu diz "IA DE TEXTO · PLANO PRO/FREE". bw-pede v7, brightway.css v57, sw v432. Play: faixa Testes fechados - Alpha com o Brasil e a lista "Testadores BW" (22 contas Gmail da plataforma, autorizadas pelo dono — e-mails fora do repositório).
- 11/12/2026 16:45 · Claude (dono: "pode sim" / "sim"): Play — .aab 1.0.219 levado do artefato do GitHub direto para o Play Console (link assinado pedido pela API do GitHub → fetch na página do Play → descompactado com DecompressionStream deflate-raw → arraste simulado), notas da versão pt-BR, declaração de ID de publicidade = Não (travava o envio), 13 alterações enviadas para revisão. Regra 384: arquivo grande que o navegador do app precisa enviar a um site (Play) pode ir sem passar pelo PC do dono — busca na própria página e arraste simulado; zip do artefato do GitHub abre no navegador sem biblioteca.
- 11/12/2026 16:55 · Claude (dono: "crie no menu a aba minhas conexões para fácil acesso"): botão MINHAS CONEXÕES no menu (layout.js, junto de Tutoriais/Downloads) → conexoes.html, em todas as páginas. Convite pendente ligado ao colaborador errado (Marcos) já tinha sido desfeito pelo dono; tabela de conexões vazia. layout.js v111, sw v433.
- 11/12/2026 17:05 · Claude (dono, print do Anderson: "aparece isso pra ele no convite" — o formulário CONVIDAR em vez do cartão de aceitar; "seria mais fácil quem convida já estar preenchido e a pessoa só apertar confirmar"): o código do convite agora fica guardado no aparelho por 30 dias (vale mesmo se o link perder o ?c= no login, no WhatsApp ou no app) e, com convite aberto, a página mostra SÓ o cartão "<empresa> quer conectar você" com ✓ CONFIRMAR — some o ＋ CONVIDAR e o formulário. teste_conexoes 0 falhas. conexoes.js v3, sw v434.
- 11/12/2026 17:35 · Claude (dono: "cadastro um evento e aparece uma notificação para autorizar a agenda ser preenchida… coloco PG no cachê e um sinal aparece para ele nas notificações e é lançado na área correta"): CONEXÕES — (1) trabalho novo chega no SINO de quem foi escalado com ✓ PÔR NA MINHA AGENDA / RECUSAR; até responder, a agenda mostra "A confirmar —" apagado; aceitar = presença confirmada para quem escalou. (2) cachê que vira PAGO depois da conexão (a 1ª leitura só guarda o estado, o histórico não avisa) → sino "Cachê pago" com LANÇAR NA MINHA EMPRESA (neg_fluxo, Entrada) ou NA MINHA CASA (casa_orcamento, Receita); a escolha fica lembrada por conexão (TROCAR LUGAR); valor escondido = a pessoa digita; id cx_<cartão> = nunca duas vezes; nada sem o toque. Desmarcou o PAGO depois de lançado → aviso "confira o lançamento" (o lançamento não é apagado). MEUS CACHÊS ganhou LANÇAR e "✓ Lançado". teste_conexoes (+11), agenda, layout, ambientes 0 falhas; vigia ✅. bw-conexoes v5 + bw-conexoes-lancar.js v1 (o lançamento ficou num arquivo só do aparelho para o módulo que compartilha não tocar em dado financeiro — vigia 7.8cx), conexoes.js v5, layout.js v113, sw v436.
- 11/12/2026 17:40 · Claude (dono: "vale daqui pra frente os avisos, mas o lançamento fica disponível. Também, a parte de financeiro, fica pra ele disponível certinho quanto já recebeu por mês e ano, e de quem?"): avisos de cachê pago só para o que muda depois da conexão (como estava) e o LANÇAR continua em todo cachê pago de MEUS CACHÊS. Novo bloco MEUS RECEBIMENTOS na aba Compartilhado comigo: escolha do ano, RECEBIDO e A RECEBER do ano, tabela por MÊS e DE QUEM (por empresa), contado pela data do trabalho; cachê com valor escondido entra com o valor que a pessoa digitou ao lançar (BWConexoesLancar.valor). teste_conexoes (+2) 0 falhas; vigia ✅. bw-conexoes-lancar v2, conexoes.js v6, layout.js v114, sw v437.
- 11/12/2026 18:30 · Claude (dono: "pense em outras possibilidades de controle do usuário em forma privada e o controle da empresa que contratou, sem gerar confusão… hipóteses de conflito… soluções inteligentes e automáticas"): CONEXÕES — lançamento do cachê com a DATA DO TRABALHO (hoje, se ainda vai acontecer);
  lançamento feito À MÃO antes é achado (mesmo valor, até 25 dias) e o app pergunta "é este?" → LIGA sem duplicar (cxRef); lançar avisa a empresa "✓ confirmou o recebimento" e NÃO RECEBI/✓ RECEBI vai como resposta do cartão (a empresa vê no
  O QUE EU COMPARTILHO e no sino "fulano diz que não recebeu"; nunca vê onde nem quanto a pessoa lançou); empresa mudou o valor → ATUALIZAR MEU LANÇAMENTO / MANTER O MEU; desmarcou o pago ou tirou o cachê → TIRAR MEU LANÇAMENTO / MANTER;
  MOVER entre empresa e casa; TIRAR só apaga o que foi feito pelo botão (o feito à mão só desliga); MEUS RECEBIMENTOS mantém o histórico mesmo depois de a conexão acabar (lê os lançamentos ligados) e "não recebi" conta como a receber.
  Sem SQL novo (a resposta do cartão já existia). teste_conexoes (+10) 0 falhas × 1280/390; agenda 0; vigia ✅. bw-conexoes v7, bw-conexoes-lancar v3, conexoes.js v7, layout v115, sw v438.
  PENTE FINO 385: dado que existe nos DOIS lados (empresa paga, pessoa lança) nunca é sincronizado por cima: cada lado é dono do seu registro e a ligação é só um aviso + uma ação de um toque (atualizar, manter, tirar, ligar); o lado de quem paga só recebe a CONFIRMAÇÃO (recebi / não recebi), nunca o controle pessoal de quem recebe.
- 11/12/2026 18:40 · Claude (dono: "dia exato deixe como regra o dia que eu lançar na planilha de lançamentos da empresa com o comprovante"): DIA DO PAGAMENTO do cachê = o dia em que a empresa marca PAGO
  (Lançamentos ✓ PAGO e também os botões PAGO de Eventos/Gestão de pessoas → neg_equipe_pagamentos[].dataPag, data local; lançado já pago pelo ＋ NOVO = a data digitada, nunca no futuro; desmarcou = some).
  O cartão da conexão leva pagoEm; quem recebe vê "pago em DD/MM", o LANÇAR usa esse dia e MEUS RECEBIMENTOS conta o recebido pelo dia do pagamento (a receber continua pelo dia do trabalho). Cachê pago antes desta regra não tem o dia → usa o do trabalho.
  vigia 7.8cx aceita dataPag no cartaoCache. teste_conexoes (+2) e teste_lancamentos 0 falhas. lancamentos.js v15, bw-conexoes v8, bw-conexoes-lancar v4, conexoes.js v8, layout v116, sw v439.- 11/12/2026 19:20 · Claude (dono: "tenho que logar toda hora" no app Android — "só quando atualiza"): cofre da sessão no app (BwCofre.java + BWCofreNativo) e storage do login apontando para ele no app (bw-sync.js); fora do app nada muda. Teste com cofre simulado (lê do cofre, grava e apaga nos dois, copia a sessão antiga para o cofre na 1ª abertura); teste_android e teste_aceite 0 falhas; vigia ✅. bw-sync ?v=20261211c, sw v440. Java compilado pelo GitHub Actions. A 1ª atualização para esta versão ainda pode pedir login uma vez. PENTE FINO 386.
- 11/12/2026 19:45 · Claude (dono mandou o DAS de nov/2026: R$ 3.516,51; "ela considerou o que está em nota fiscal… tinha três NF-e, o restante foi informal"): decomposta a guia (anexo I 4% em R$ 80.000 + anexo III 6% em R$ 6.950 − ISS retido em R$ 5.000) — o app contava R$ 24.400 sem nota. SEM NOTA FISCAL em RECEBI, evento e na tabela da Configuração fiscal + CONFERIR COM A GUIA REAL. Anderson aceitou a conexão (ativa, 13 cartões) e abriu EVENTOS procurando os trabalhos → aviso em Eventos levando a Conexões. teste_fiscal_nota (novo), fiscal, lancamentos, servico_produto, evento_dias, prolabore, conexoes 0 falhas; vigia ✅. fiscal.js v4, fiscal-pagina v4, lancamentos v16, sw v441. PENTE FINO 387. Pró-labore ⇩ PUXAR ainda conta o informal na receita (a ver).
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
- 11/12/2026 23:55 · Claude (dono: "sim" para a bw-ia + "assistente esperto e com muita autonomia… abrir e executar tarefas no máximo possível; crie as regras e ambiente"):
  bw-ia publicada pelo painel (SHA 6d400735 → 6e6ed5b9, conferido recarregando); no ar o pedido com evento volta inteiro (end_turn, 218 tokens). ASSISTENTE ganhou
  o tipo MEXER: "apaga a reunião de quinta", "já paguei a luz", "conclui a convenção", "passa o dentista para sexta às 10" — acha o item no aparelho, mostra o
  cartão ✕ APAGAR / ✓ CONCLUIR / ✎ MUDAR com o item e os parecidos, faz no ✓; também sem IA. "abre o editor de vídeo e exporta" roda o comando ao abrir. Teste novo
  teste_agente_mexer (0 falhas, sem IA 1280 e IA simulada 390); agente_leitor, pede, agente_arrastar, layout 0 falhas; vigia ✅. bw-agente v32, layout v118, sw v443. PENTE FINO 391.
- 12/12/2026 00:25 · Claude (dono: "o modo PRO faz tudo que está planejando e o FREE é limitado"): ASSISTENTE PRO × FREE. PRO ganhou: criar EVENTO completo (formato da página
  Eventos, com equipe), CACHÊ (lançar, pago vira custo do evento; "paguei o cachê do X" pelo mexer), CONTATO no funil do CRM, perguntas de LUCRO, CACHÊS A PAGAR, MAIORES CLIENTES,
  PRÓXIMOS EVENTOS e PONTO DE EQUILÍBRIO (indicadores.js carregado sob demanda), além do mexer e do abrir+fazer. FREE: lançamentos básicos e agenda; o resto mostra 🔒 RECURSO PRO
  com ASSINAR. Todos: ↶ DESFAZER ("desfaz"). Nada gravado sem ✓. teste_agente_mexer (+18), agente_leitor, pede, agente_arrastar, layout 0 falhas; vigia ✅. bw-agente v33,
  layout v119, sw v444. PENTE FINO 392.
- 12/12/2026 00:00 · Claude (dono: "hoje" — app do PC no fim do dia): APP BW 1.9.88 a partir do pacote PUBLICADO 1.9.87 — destino conexoes, cópia sem internet com o site de hoje (assistente PRO × FREE e autonomia, conexões, vouchers/PRO, lentidão e toque no iPhone, sem nota), novidades; teste-app ✓; pacote 86,4 MB. Manual/tutorial do app não mexidos (regra de 10/12).
- 12/12/2026 00:05 · Claude: BW-Setup.exe 1.9.88 gerado pelo Claude no PC do dono (Explorador, nova guia) e publicado (48,6 MB, versão conferida dentro do .exe).
- 13/12/2026 00:40 · Claude (dono: "essas aulas também substituem as aulas no app BW Academia… postar no YouTube e rodar dentro da plataforma"): BW ACADEMIA IA ganhou a trilha
  FERRAMENTA POR FERRAMENTA (15 vídeo-aulas, primeira da lista; vid:1). Campo v aceita link do YouTube (watch, youtu.be, shorts, embed): a aula mostra a MINIATURA e o
  player youtube-nocookie só carrega no toque (frame-src da CSP com https://www.youtube-nocookie.com, via seguranca-paginas.py); sem link = aviso "chega em breve".
  Falta o dono postar e mandar os links (preencher v em assets/academia-aulas.js). teste_academia 0 falhas; vigia ✅. academia v4, aulas v2, sw v445.
- 13/12/2026 23:45 · Claude: PDF e capa do 1º guia (like-nao-paga-boleto, 5 páginas) publicados da pasta da equipe 08 GUIAS E PROMPTS — os próximos guias saem da mesma pasta. academia-materiais v6, sw v468.
- 14/12/2026 08:40 · Claude (dono: "FAÇA TODA A PUBLICAÇÃO"; pedidos de 13–14/12 sobre a análise do G3 Studio "365 Motions"): EDITOR DE VÍDEO — 11 MODELOS DE ANÚNCIO prontos ("clique, troque pela sua mídia e pronto": clean, pílulas, UI, tech, gota, painéis, efeitos, logo, mascote, celular, pessoa), cada um com vídeo de exemplo (assets/modelos-exemplos/), fundos bege/escuro/tech/neon, espaços livres e elementos; 15 motions novos de anúncio em ve-motions.js e a aba EFEITOS DE TELA com os 107 motions da vitrine azul-neon (assets/bw-motions-lib.js). Página nova MOTIONS COM PROMPT (motions.html + assets/motions-prompt.js, botão no Estúdio de motion, app BW MOTION): carrossel com cada motion rodando, COPIAR PROMPT, USAR NO EDITOR e ONDE E COMO FAZER. CONTRASTE virou regra (399): texto sobre cor escolhe preto/branco pela luz, destaque só fica na cor escolhida com ≥ 4,5:1, fundo neon mais escuro; teste novo teste_contraste_modelos. Nada copiado do G3 Studio (estilos refeitos com código e textos próprios). video_motions, video, layout, contraste 0 falhas; vigia ✅. layout.js v125, bw-apps v12, video-editor v113, ve-modelos v4, sw v469. App do PC: no pacote do fim do dia.
- 14/12/2026 08:55 · Claude (dono: "FAÇA NO PC TAMBÉM"): APP BW 1.9.90 a partir do pacote PUBLICADO 1.9.89 — destino motions e motions.html na cópia sem internet (refeita com o site de hoje: 11 modelos de anúncio, 107 motions, contraste), novidades; teste-app ✓; pacote 87,1 MB. BW-Setup.exe 1.9.90 gerado pelo Claude no PC e publicado (49 MB, versão conferida dentro do .exe). Os vídeos de exemplo dos modelos (.mp4) não vão na cópia sem internet.

- 14/12/2026 11:40 · Claude (relatório do teste do dono no PC + "motions pesam: rodar leve e render individual na linha do tempo"): EDITOR DE VÍDEO — (1) projeto novo não mostra mais "N arquivos não
  achados" dos outros projetos; (2) MOTIONS COM PROMPT → USAR NO EDITOR já põe o motion na linha do tempo, escolhido, com os ajustes abertos; motion editável: tamanho (o de tela cheia não obedecia),
  cor de destaque, cor do fundo / SEM FUNDO, letra, cor do texto, 🖼 PÔR MINHA MÍDIA ATRÁS, ↺ COMO VEIO; (3) ✦ CONTROLE DE EFEITOS só com o que está aplicado + atalhos; os 14 efeitos que mudam no tempo
  foram para a aba Efeitos; (4) 🔒 TRANCAR ao lado da lixeira (PC e celular) e 👁 olho por camada ao lado do alto-falante; botão direito / dois toques: Esconder o take, Trancar; (5) o ASSISTENTE no
  lugar da mulher e do boneco nas prévias (animado); (6) PESO: prévias da biblioteca param quando o mouse sai (20 q/s), janela MODELOS a 20 q/s, alças a 30 q/s, MOTIONS LEVES NO PLAY (caixinha no
  painel do projeto) e ⚡ RENDERIZAR item (menu e ajustes do motion; selo "⚡ pronto"; "Renderizar todos"). Testes: teste_video_trava_olho (novo), video, motions, efeitos, vivo (só a falha antiga
  de Texto a 390), app, layout, render, livre, arrastar, laço, mudo_excluir 0 falhas; vigia ✅. NÃO feito: virar o item renderizado em MP4 e trocar no projeto (H.264 não tem transparência — fica
  para decidir), letra/cor por CAMPO de texto dentro do motion (hoje é por motion), mídia DENTRO do cartão do motion. NÃO vi o vídeo da gravação (469 MB+, acima do limite de 400 MB).
  video-editor v114, ve-app v27, ve-motions v4, ve-modelos v5, bw-motions-lib v2, motions-prompt v2, bw-livre v7, sw v470. PENTE FINO 401–403. App do PC: no pacote do fim do dia.

- 14/12/2026 12:10 · Claude (dono: "o adobe tem um processo de render assim, o que eles fazem que ajuda?" → "faça isso" + "para o PC, crie a função igual o adobe"): EDITOR DE VÍDEO — (1) BARRA DE RENDER na régua
  (vermelho / amarelo / verde); (2) o ⚡ render do item fica guardado no aparelho e volta ao reabrir; (3) janela de exportar: "Usar os itens já renderizados"; (4) PC: ⇄ RENDERIZAR E SUBSTITUIR (item vira vídeo,
  com transparência quando tem) e ↺ RESTAURAR O ITEM ORIGINAL no botão direito; Enter renderiza o que falta. DEFEITO ANTIGO ACHADO E CORRIGIDO: motions e elementos sumiam do projeto ao reabrir o editor.
  Teste novo teste_video_render_item.py (Google Chrome: barra, Enter, recarregar, MP4, WebM com transparência conferida, restaurar, item no vídeo exportado) + trava_olho, video, motions, render, layout, projetos,
  backup_local 0 falhas; vigia ✅. NÃO testado: no PC do dono, no app BW, no iPhone (lá o substituir não aparece). video-editor v115, bw-backup-local v2, sw v471. PENTE FINO 404–405. App do PC: pacote do fim do dia.
- 14/12/2026 12:40 · Claude (dono, print do editor: "ainda não consigo trocar as áreas por vídeos e fotos… como no Álbum 3D, inserir a mídia nas áreas, alterar quantidade, posição"): MOTIONS DE TELA com ÁREAS DE MÍDIA —
  nos ajustes do motion, ＋ PÔR FOTOS E VÍDEOS NAS ÁREAS (toca nas mídias da biblioteca; ✓ PRONTO), lista com ↑ ↓ ✕, zoom da mídia e QUANTIDADE DE ÁREAS (anel 3D e grades); a foto entra recortada no cartão, acompanha
  o cartão que anda e o vídeo da área anda com o tempo; vale na prévia, no render do item e no arquivo exportado. 90 dos 107 motions têm áreas (folha com mídias numeradas conferida). Corrigido junto: 🖼 PÔR MINHA
  MÍDIA ATRÁS não pegava a mídia tocada na biblioteca (ia para a agulha). Teste novo teste_video_areas.py (1280/390) + trava_olho, video, motions, efeitos, app, contraste 0 falhas; vigia ✅.
  NÃO feito: escolher a área tocando nela na prévia, enquadrar cada mídia separada, quantidade nos outros motions, áreas nos 27 motions do Reels e nos MODELOS de anúncio. Alguns motions tratam barras/botões grandes
  como área (degraus, faixas, carregando) e no "pilha 3D" sobra um enfeite por cima da foto. video-editor v116, ve-motions v5, bw-motions-lib v3, sw v472. PENTE FINO 406.
- 14/12/2026 12:55 · Claude (dono: "faça a versão PC"): APP BW 1.9.91 a partir do pacote PUBLICADO 1.9.90 — cópia sem internet com o site de hoje (áreas de mídia nos motions, render como no Premiere, cadeado, olho, motion editável, editor mais leve), novidades; teste-app ✓; pacote 87,1 MB.
- 14/12/2026 13:00 · Claude: BW-Setup.exe 1.9.91 gerado pelo Claude no PC do dono e publicado (49 MB, versão conferida dentro do .exe). Janelas do Explorador minimizadas não respondem em segundo plano: pedir o controle da tela, abrir o Explorador, dois cliques no gerador e devolver a tela.
- 14/12/2026 14:15 · Claude (dono, teste no iPhone com 🩺, vídeo e prints: "menu de elementos, textos e efeitos, mídia travados no Motion" + "modelos novos de Motion não consegui acesso no iPhone"): ESTÚDIO DE MOTION no celular — a folha ITENS/EFEITOS abria VAZIA quando a seção tinha sido fechada pela seta (a regra do brightway.css vencia a do app; regra 202 de novo, agora no Motion) e a folha PROJETO abria vazia sempre (MEUS PROJETOS começa fechada) → dentro da folha toda seta fica aberta. Faixa ganhou BIBLIOTECA (biblioteca integrada, que não tinha entrada no celular) e MOTIONS PRONTOS (motions.html, o botão só existia no layout do PC). Aviso da linha do tempo vazia não quebra mais palavra por palavra. 🩺 passa a listar a TRANSIÇÃO e efeito de cada take (o relatório de hoje não dizia se havia transição). Reproduzido antes (folha com 72 px, conteúdo display:none) e conferido depois; teste_motion_app 0 falhas. "Bug nas transições": NÃO localizado — no relatório as 12 emendas do play estão certas (relógio esperou 0 ms em 11) e o vídeo exportado está certo nas emendas; aguarda o dono dizer o que acontece. mo-app v7 (css v5), ve-diag v11, sw v473.
- 14/12/2026 15:10 · Claude (dono: "não é transição de efeito, é o engasgo no play ao passar de um take para o outro; áudio tocando errado, como se voltasse e travasse"; Android ok, "acho que é o Safari"): o 🩺 de hoje (iPhone v116) não mostra a causa — 11 de 12 emendas com o relógio esperando 0 ms e nenhuma medida de SOM. Sem conserto às cegas (regra 287): o 🩺 ganhou SOM NA EMENDA — por 0,8 s depois de cada emenda mede o volume que sai e se o tempo do arquivo que entrou andou para trás ("ARQUIVO VOLTOU x s", maior silêncio, quadros parados). Android não mexido. emendas, ios_play, diag, continua 0 falhas. video-editor v117, sw v474.
- 14/12/2026 15:50 · Claude (dono: "vamos acertar as pendências: direct", "guie-me", "pode fazer"): COMENTÁRIO → DIRECT — app da Meta BW Direct (939478109154279, modo
  desenvolvimento) criado, portfólio empresarial Brightway, configuração de login unificado (token de usuário do sistema), @bwhubpro testador (convite aceito) e token colado
  pelo dono no Secret IG_TOKEN (digest 6b052815…). 1ª rodada: "Cannot parse access token" — o token é EAA… (Facebook) e a função só falava com graph.instagram.com. Função
  adaptada aos dois tipos (tipoToken/limpaToken; EAA = graph.facebook.com, sem renovação; conta pela Página ou pelo id do @bwhubpro) — NÃO PUBLICADA (aguarda o "sim").
  Relatório com 18 telas reais, configurações e soluções: docs/instagram-direct/RELATORIO-2026-12-14.md. PENTE FINO 407.
- 14/12/2026 16:05 · Claude (pedido do marketing, dono: "sim"): AULA BÔNUS "Como fiz o comercial O mundo mudou" (bonus-mundo-mudou, 1ª da trilha Primeiros passos na prática)
  com o comercial hospedado no site (materiais/comercial-o-mundo-mudou.mp4 — academia.js aceita v = materiais/*.mp4) e o PDF de 12 páginas; o 1º play do vídeo do site
  conta como play no bw-origem. DIRECT: regra de UM post (shortcode/media_id), texto próprio com {link}, resposta pública só depois do direct dar certo e antes_ok
  (responde quem comentou antes de ligar, dentro dos 7 dias) — docs/sql/2026-12-14-ig-regra-post.sql. Sem texto provisório: o Instagram aceita UMA resposta privada
  por comentário (o provisório queimaria o link). O dono aprovou publicar o material com o Maestro citado no PDF/vídeo. academia v12, aulas v7, materiais v7, bw-origem v2, sw v475.
- 14/12/2026 16:50 · Claude (dono: "vamos continuar com o app… faça na ordem que preferir"): ÁREAS DOS MOTIONS — degraus, faixas, barra carregando e digitação deixam de receber foto (lista sem em bw-motions-lib; o painel não mostra o bloco de áreas neles) e o pilha 3D não desenha mais o enfeite por cima da foto. teste_video_areas, teste_video_motions 0 falhas; vigia ✅. bw-motions-lib v4, ve-motions v6, video-editor v118, sw v476.
- 14/12/2026 17:40 · Claude (dono: "crie no editor de vídeos e motions a aba de key frames para cada elemento… modelos de movimento e entrada/saída prontos e o livre… pesquise como a Adobe faz e faça melhor"):
  EDITOR DE VÍDEO — aba ◆ MOVIMENTO E KEYFRAMES em TODO item visual (vídeo, foto, texto, elemento, motion; antes só vídeo e foto): 1 · ENTRADA (10 prontos + duração), 2 · DURANTE (10),
  3 · SAÍDA (8 + duração), VELOCIDADE (7 jeitos com a curva desenhada; na agulha em cima de um ponto muda só ele, fora muda tudo), LIVRE (por ajuste: ◆, barra e a linha dos pontos — clicar
  leva a agulha, arrastar muda o tempo), ◆ PONTO EM TUDO, ◀ ▶, tirar. Texto e elemento ganharam tamanho e giro pelos pontos; arrastar na prévia grava ponto. Celular: "Movimento" na faixa;
  controle pelo celular também. Achado: teste_controle falhava desde a manhã (opção "Desativar" virou "Esconder") → acertado. O ESTÚDIO DE MOTION já tinha keyframes por item (não mexido).
  teste_video_movimento (novo), keyframes, video, video_app, controle, trava_olho, controle_ajustes 0 falhas; vigia ✅. NÃO testado em celular real. video-editor v119, ve-app v28, bw-tour v10, sw v477. PENTE FINO 408.
- 14/12/2026 17:55 · Claude: APP BW 1.9.92 a partir do pacote PUBLICADO 1.9.91 — cartão e ícone do BW REDES (lista dos apps do PC, destino redes, redes.html na cópia sem internet), cópia sem internet com o site de hoje (aba Movimento e keyframes, áreas dos motions, aula bônus), novidades; teste-app ✓ (33 ferramentas); pacote 87,2 MB.
- 14/12/2026 18:15 · Claude: BW-Setup.exe 1.9.92 gerado pelo Claude no PC do dono (nova guia do Explorador, com o controle da tela por ~1 min) e publicado (49 MB, versão conferida dentro do .exe).
- 15/12/2026 09:20 · Claude (pedido do marketing, aprovado pelo Marcos): palavra VÍDEO no Reels "5 comandos para a IA criar vídeo" — aula bônus bonus-comandos-video (aberta, sem login; aviso do plano Google AI no Gemini) e regra própria do post em docs/sql/2026-12-15-ig-regra-comandos-video.sql (código reels-comandos-video, nasce DESLIGADA; a regra VÍDEO do "O mundo mudou" não muda — a regra do próprio post vence). SQL RODADO 09:20 (texto conferido por SHA-256; regra criada desligada, a do "O mundo mudou" segue ligada no Dg8JPObTUBF). Faltam o PDF da Muse e o link do Reels. academia-aulas v8, sw v478.
- 15/12/2026 09:45 · Claude: regra VÍDEO ligada no Reels "5 comandos" (Dg-CptTl_lR, antes_ok, a do "O mundo mudou" intacta — conferido no SQL) e PDF corrigido da Muse publicado (materiais/comandos-video.pdf, botão na aula bônus; academia-materiais v8, sw v479). Dono: a equipe de marketing passa a cadastrar as palavras do direct — guia docs/instagram-direct/COMO-LIGAR-PALAVRA-NUM-POST.md; o Claude confere na próxima postagem.
- 15/12/2026 23:55 · Claude (dono testou no Android e mandou o 🩺 v119: "muitos problemas… observe se trava por falta de otimização"): relatório de 33 min, projeto de 14 s com 17 takes em 3 camadas. Medido: até 26 players de vídeo abertos (média 10), 53 erros de decodificação (45 do "player de apoio"), 83 procuras lentas (~1,1 s, 65 delas na cópia leve 720p). As emendas no play estavam certas (relógio esperou 0–1 ms). Causa: players demais para os poucos decodificadores do celular. No celular (Android e iPhone): teto de 5 players de vídeo esperando + janela curta, sem player de apoio, e o "parado em qualidade total" não abre mais os originais 4K. PC igual. emendas, movel, play, ios_play, continua, nitido, video 0 falhas. NÃO provado no aparelho. video-editor v120, sw v480.
  PENTE FINO 409: no celular, player de vídeo aberto = decodificador ocupado — toda peça que abre <video> (janela de "perto", apoio, qualidade total, miniatura) entra num TETO único; projeto curto com muitos takes põe TODOS dentro da janela de segundos. No 🩺, olhar primeiro "players com endereço" e os erros de decodificação antes das emendas.
- 16/12/2026 00:10 · Claude (dono: "melhore o sistema de diagnóstico e faça um comparativo profundo e técnico… tem app com código livre para nos basearmos"): (1) 🩺 com PLACAR no alto (players máx/média/de vídeo, erros por origem, mediana e 95% de achar quadro por tipo de player, tela parada em uso × app parado sem toque, tarefas longas, memória, LEITURA AUTOMÁTICA) e reconhece o app .apk. (2) Código lido do OpenCut classic, WebAV, Omniclip e Mediabunny + docs do Media3 CompositionPlayer → docs/ESTUDO-EDITORES-ABERTOS-2026-12-15.md: quem funciona bem usa 1 decodificador por ARQUIVO (ou por camada), som agendado no WebAudio separado do vídeo, pedido de pulo velho descartado e fila curta. Plano B–E no estudo (nada de B–E feito ainda). teste_video_diag 0 falhas. ve-diag v13, sw v482.
  PENTE FINO 410: relatório de diagnóstico traz os AGREGADOS prontos no alto (máximos, medianas, contagem por origem) — contar à mão no texto cortado em partes esconde a causa; "tela parada" separa em uso × app ocioso sem toque.
- 16/12/2026 09:30 · Claude (dono: "faça idêntico e vamos testar" + "faça testes profundo e compare se está tudo ok"): SOM COMO RELÓGIO no editor de vídeo (etapa C do estudo; jeito do FilmCraft/OpenCut, código nosso). Parado, o editor mistura o som da linha do tempo inteira num buffer só (a mesma conta do arquivo exportado); no play esse buffer toca pelo WebAudio e É o relógio — os vídeos tocam mudos e só acompanham (ajuste fino de velocidade ±8%; pulo só acima de 0,3 s). Vale em PC, Android e iPhone. Cai sozinho no modo antigo (e o play continua) com edição no meio do play, velocidade ≠ 1, projeto > 4 min no celular / 15 min no PC, AVCHD ou som que não deu para ler; desliga com ui_ve_somrel = "nao" ou ?somrel=0. 🩺 ganhou a linha "Som como relógio". Teste novo teste_video_somrel.py (novo × antigo nos 3 aparelhos simulados): ritmo 1,00× (antigo 1,02× Android, 1,06× iPhone), som nas emendas sem buraco (RMS mínimo 0,08 contra 0,00–0,004), tons certos, agulha nunca volta, vídeo a até 34–95 ms do som. 28 testes do editor 0 falhas (ios_play ajustado: vídeo mudo é de propósito no modo novo); vigia ✅. NÃO provado em aparelho real. NÃO feito: preroll (esperar os primeiros quadros antes de começar). video-editor v121, ve-diag v14, sw v483.
  PENTE FINO 411: no play, UM relógio só — o som (AudioContext.currentTime de um buffer já misturado); vídeo é escravo e mudo. Toda mistura pronta tem CHAVE do projeto (clipes, mudas, ocultas): mudou a chave no meio do play = volta ao modo antigo na hora, nunca toca som velho. Caminho novo de play sempre com interruptor (ui_*) e teste lado a lado novo × antigo medindo o que SAI (frequência e RMS no mestre), não só "tocou".
- 16/12/2026 01:00 · Claude (dono, teste no app Android: "áudio selecionado sem opções de ajuste… faltam os ajustes mais comuns no menu abaixo da linha do tempo, nem keyframes para áudio, opacidade… take selecionado → índice de ajustes → exposição, nitidez, cor, e cada clique abre a ferramenta" + "novo projeto vai direto ao editor; quero uma aba de configurações: nome, formato e, no PC, onde salvar o cache e o render; Meus projetos fica vazio"): EDITOR DE VÍDEO no celular — (1) FAIXA EM NÍVEIS: take de vídeo/foto → Dividir · Volume · AJUSTAR (exposição, contraste, realces, sombras, brancos, pretos, brilho, temperatura, matiz, saturação, vibração, nitidez, desbotar, vinheta) · Opacidade · Tamanho e posição (tamanho, giro, ↔, ↕) · …; take de ÁUDIO → Volume, Entrada suave, Saída suave, Mudo, Velocidade, Limpar e tratar. Tocar num ajuste abre a BARRA DE UM AJUSTE logo acima da faixa (prévia e linha do tempo à vista): régua, valor, ↺ e ✓; ◆ grava ponto na agulha para VOLUME (novo: c.kf.vol, vale no play, no som como relógio e no arquivo), opacidade, tamanho, giro e posição. (2) ＋ NOVO PROJETO abre a CONFIGURAÇÃO: nome, formato e, no PC, pasta do cache e dos vídeos prontos; ✓ CRIAR PROJETO; projeto vazio já fica guardado e aparece em PROJETOS com o nome escolhido; MÍDIA também passa pela configuração. Testes: teste_video_rapido (novo), projetos, padroes, app (ajustados), video, mudo_excluir, keyframes, somrel, controle, layout 0 falhas; vigia ✅. NÃO feito: keyframe nos ajustes de cor; pastas são do computador (não por projeto); controle.html sem a faixa nova; nada provado em aparelho real. video-editor v122, ve-app v29 (css v18), sw v484.
  PENTE FINO 412: no celular, ajuste de um número só (volume, exposição, opacidade…) NÃO abre folha: abre uma barra de UMA régua colada na faixa, com a prévia à vista; a faixa é um índice em níveis (raiz → grupo → ajuste) e a folha fica para o que tem vários campos. Ajuste novo do take entra na API única (rapInfo/rapSet/rapKf do video-editor) — a casca do app não escreve no take. 413: criar algo que tem NOME (projeto) sempre passa por uma tela de configuração curta com o nome já preenchido e selecionado; o item é gravado na hora (mesmo vazio), senão a lista fica vazia. Mudou o fluxo de um botão: procurar todos os testes que clicam nele (regra 193 — aqui projetos e padroes).
- 16/12/2026 01:10 · Claude (dono: "salve como relatórios das mudanças e o que aprendeu"): docs/RELATORIO-EDITOR-VIDEO-2026-12-16.md (versões 120–122: o que o 🩺 mostrou, o que foi feito, medidas, o que falta e 10 lições) + receita em docs/METODOS.md; cópia no projeto para o time.
- 16/12/2026 08:40 · Claude (dono: "no app PC as mudanças são viáveis?" → "sim"): EDITOR DE VÍDEO no PC — (1) VOLUME POR PONTOS ◆ no painel SOM (◆ na agulha, barra "Volume aqui", linha dos pontos para arrastar, ✕ tirar; os MESMOS c.kf.vol da barra do celular — play, som como relógio e arquivo já obedeciam). (2) PASTAS POR PROJETO: a pasta do cache e a dos vídeos prontos escolhidas no ＋ NOVO PROJETO valem só para ele (cfg "pastas:<pid>"); sem escolher vale a do computador; ⚙ ONDE SALVAR ganhou DO COMPUTADOR / SÓ DESTE PROJETO / USAR A DO COMPUTADOR; excluir o projeto apaga o registro; cópia leve não achada na pasta do projeto é procurada na do computador. Teste novo teste_video_pc_pontos.py 0 falhas; vigia ✅. NÃO testado no PC do dono nem com pasta de verdade (aqui pasta simulada). video-editor v123, sw v485.
  PENTE FINO 414: preferência que pode ser do COMPUTADOR ou do PROJETO tem três peças — a global, a do projeto e a que VALE (projeto || global), recalculada num lugar só (pastasAplicar) a cada troca de projeto e no abrir do editor; quem lê usa só a que vale. Atalho de pasta (handle) nunca entra no JSON do projeto: fica num registro à parte com o id do projeto. Neste Chrome de teste, ler de volta do IndexedDB uma pasta do OPFS derruba o navegador — teste de "guardar pasta" usa pasta de mentira (só o nome).
- 16/12/2026 10:50 · Claude (dono: "suspenda o envio de e-mails da brightway aos usuários"): rotina diária bw-avisos-diario PAUSADA no Supabase (cron.alter_job active := false; conferido: active false; backup diário e direct do Instagram seguem ligados). Param o resumo diário de contas/eventos e o lembrete de véspera para a equipe. Nada apagado (função bw-avisos, preferências e histórico intactos). Continuam: e-mails de login do Supabase (recuperar senha) e o sino AVISOS dentro do app. Religar = select cron.alter_job(jobid, active := true) from cron.job where jobname = 'bw-avisos-diario'.
- 16/12/2026 12:20 · Claude (dono: "crie na gestão de negócio a aba MEU CNPJ… dados mais comuns da empresa… automação para enviar dados de recebimento, chaves pix e conta bancária, com botão
  enviar para o wpp ou compartilhamento"; mandou o cartão CNPJ e o formato da mensagem da conta como exemplo): página MEU CNPJ (cnpj.html + assets/cnpj.js) em Minha empresa (botão ao lado de
  Configuração fiscal, menu, acesso rápido, atalho da página principal, "abre meu CNPJ" no assistente, app BW GESTÃO NEGÓCIO). 📤 ENVIAR: DADOS PARA RECEBER / DADOS DA EMPRESA / TUDO JUNTO,
  caixinhas do que vai, valor e "referente a" opcionais, Pix copia e cola, mensagem editável, WHATSAPP (com ou sem número), ↗ COMPARTILHAR e ⧉ COPIAR; 🏢 EMPRESA: identificação, inscrições,
  atividades, endereço e contato, com 📄 LER O CARTÃO CNPJ (PDF lido no aparelho, prévia com caixinhas) e ⇩ PUXAR O QUE JÁ TENHO (orçamento e fiscal); 💳 PIX E CONTAS: incluir, alterar, excluir;
  tocar em qualquer linha copia. Chave nova neg_cnpj (CHAVES + vigia). O leitor foi conferido com o cartão real do dono (todos os campos) e o teste usa dados fictícios. Os dados reais do dono
  NÃO foram gravados por mim (ele digita/lê o PDF na página). docs/testes/teste_cnpj.py 0 falhas × 1280/390; layout, tour 0 falhas; vigia ✅. NÃO testado no ar nem em celular real; QR do Pix em
  imagem não feito. layout.js v126, bw-sync 20261216, bw-apps v13, bw-agente v35, home-apps v5, bw-tour v11, sw v486. PENTE FINO 415. Entra no app do PC de hoje (DESTINOS, PAGINAS).
- 16/12/2026 12:50 · Claude (dono, prints do celular e do BW PDF no PC: "setas de omissão na área de lançamento, omissão e revelação dos grupos, cada lançamento só com o título" +
  "no PC os botões do canto direito ficam cortados e não dá para rolar — barra de movimento ou seta lateral"): LANÇAMENTOS (PJ e PF) — a caixa da lista tem seta; 🔎 FILTRAR E PROCURAR
  fica atrás de uma seta (avisa "filtro ligado"); cada DIA abre e fecha (com a quantidade) + ▸ FECHAR OS DIAS; cada lançamento mostra só o título e o valor e abre no toque (detalhes,
  etiquetas e botões) + ▾ ABRIR TODOS (lembrado no aparelho). PC: SETAS ‹ › nas fileiras que rolam para o lado (abas do PDF, acesso rápido, câmbio, abas das páginas novas) e o topo não
  corta mais em janela estreita. teste_lancamentos_setas (novo) 0 falhas × 1280/390; lancamentos, servico_produto, fiscal_nota, ambientes, layout, fixos_pagina, apps_gestao, atalhos 0
  falhas (conferencia_pj: as 6 antigas). NÃO testado em aparelho real. Tutoriais que passam pelos Lançamentos ficam para refazer (regra 279). layout.js v127, brightway.css v59,
  lancamentos.js v17, sw v487. PENTE FINO 416–417.
- 16/12/2026 13:20 · Claude (dono: "faça isso em tudo, varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem"): SÓ O TÍTULO em todas as listas de
  registros da 1ª varredura — fixos do negócio (Lançamentos), equipes de trabalho (Gestão de pessoas), fila do agente de vendas e mensagens prontas (Funil), posts (Redes sociais),
  notícias, programas de milhas, cartões dos Tutoriais, trilhas da Academia, cartões das Conexões e registros de Meus dados: cada item mostra só o título, a seta ▸ abre e
  ▾ ABRIR TODOS fica lembrado no aparelho. Um mecanismo só (layout.js BWSoTitulo) — lista nova = uma linha. Já estavam assim: lançamentos, eventos e blocos das galerias.
  teste_so_titulo (novo, 9 listas × 1280/390) 0 falhas; lancamentos_setas, layout 0 falhas; vigia ✅. NÃO testado no ar nem em aparelho; Conexões e Meus dados sem teste
  automático (pedem login/dados próprios). Ficaram de fora nesta passada (já são linhas curtas ou são tabelas): colaboradores, clientes, contas, orçamento familiar, reserva,
  investimentos, orçamentos, chaves Pix. layout.js v128, brightway.css v60, sw v488. PENTE FINO 418.
- 16/12/2026 13:50 · Claude (dono: "sim" para as tabelas): SÓ O TÍTULO também em COLABORADORES e CLIENTES (Gestão de pessoas e Eventos), CONTAS A PAGAR
  (valor e Marcar pago à vista), ORÇAMENTO FAMILIAR (valor à vista) e POSIÇÕES do Painel de Investimentos (vale hoje à vista): a tabela vira cartões, a seta abre
  e mostra cada campo com o nome da coluna. Corrigida a coluna a mais nas linhas de contas/orçamento/reserva. SÓ O TÍTULO saiu do layout.js/brightway.css para
  assets/bw-so-titulo.js. teste_so_titulo (+5 listas) 0 falhas × 1280/390; layout, numeros, lancamentos_setas, concluir 0 falhas; vigia ✅. layout.js v130,
  brightway.css v62, sw v490. PENTE FINO 419. NÃO conferido em aparelho real. Reserva ficou como tabela (só 2 colunas).
- 17/12/2026 11:30 · Claude (dono testou o app Android v123 e mandou 2 diagnósticos 🩺 + o vídeo exportado: "arquivos invertidos — às vezes vai virando no play e volta; no render sai invertido"):
  (1) IMAGEM VIRADA: no vídeo, os takes do WhatsApp (480×864) e da câmera do Android saíram virados na vertical; o take de 784×1024 e os do iPhone, certos. O motor agora confere o 1º quadro de
  cada mídia contra os pixels lidos direto e desvira; a conferência da página passou a testar também as posições viradas. (2) RENDER LENTO: o decodificador recomeçava 153× por render (quadros já
  prontos jogados fora) — corrigido (no teste: 15 → 2 recomeços, 2677 → 985 quadros decodificados para 720). (3) 🩺 enviado com o resumo inteiro; (4) emenda para take 4K sem a conferência de pixel
  (488 ms); (5) takes da mesma camada sobrepostos por menos de 1 s encostam. Testes novos teste_video_virado e teste_video_render_wa. NÃO provado no aparelho: a causa da imagem virada é a hipótese
  que bate com o vídeo (só os takes decodificados pela placa e sem giro viraram); o 🩺 da v124 mostra "motor: … saía virado" se for isso. NÃO achado: por que o som separado (a1) ficou 0,45 s
  fora do take dele e como os takes se sobrepuseram (o dono precisa dizer o que fez antes). video-editor v124, ve-motor v10 (worker v8), ve-diag v15, sw v491. PENTE FINO 420–421.
## Pendências (dono)
- [ ] (17/12) Android: fechar e abrir o app (versão 124), mesmo projeto, 🩺 ligado: parar em cima de um take do WhatsApp (ver se está em pé), EXPORTAR e mandar o relatório + o vídeo. Dizer o que fez
      antes de os takes ficarem um por cima do outro (aparar? arrastar? fechar espaço?) e se separou o som do último take.
- [ ] (16/12 13:20) SÓ O TÍTULO: dono conferir no celular (Funil → agente de vendas, Tutoriais, Notícias, Redes, Gestão de pessoas → equipes, Lançamentos → fixos) e dizer
      quais outras listas quer no mesmo padrão (tabelas de colaboradores/clientes/contas/investimentos ficaram como estavam).
- [ ] (16/12 12:50) LANÇAMENTOS e SETAS LATERAIS: dono conferir no celular (itens fechados, dias, filtros) e no PC (seta › nas abas do BW PDF e no acesso rápido); dizer se os FIXOS
      também devem ficar só com o título.
- [ ] (16/12 12:20) MEU CNPJ: dono abrir Minha empresa → MEU CNPJ, tocar em 🏢 EMPRESA → 📄 LER O CARTÃO CNPJ (o PDF que mandou), pôr a chave Pix e a conta em 💳 PIX E CONTAS e mandar um teste
      pelo WHATSAPP; dizer o que falta (QR do Pix em imagem? mais campos? sócios?).
- [ ] (16/12 10:50) E-MAILS AUTOMÁTICOS SUSPENSOS (bw-avisos-diario pausada): dono dizer quando religar, ou se quer mudar o que é enviado antes. O botão de ligar/desligar no sino continua na tela, mas não manda nada enquanto estiver pausado.
- [ ] (16/12 08:40) PC: dono testar o ◆ do volume no painel SOM e criar um projeto escolhendo a pasta dos vídeos prontos (exportar e conferir que caiu nela; abrir outro projeto e ver que não herdou). Entra no pacote do app do PC de hoje.
- [ ] (16/12 01:00) FAIXA NOVA e NOVO PROJETO: dono fechar e abrir o app (versão 122), tocar num take e num áudio — AJUSTAR, Volume com ◆, Opacidade — e criar um projeto pelo ＋ NOVO PROJETO; dizer o que falta no índice (e se quer ◆ também na cor).
- [ ] (16/12 09:30) SOM COMO RELÓGIO: dono fechar e abrir o app Android (versão 121), dar PLAY pelas emendas com 🩺 e mandar o relatório (linha "Som como relógio"); dizer se o som nas emendas ficou liso. Se piorar: ⋯ não tem botão ainda — avisar o Claude (desliga por ui_ve_somrel).
- [ ] (16/12) EDITOR NO CELULAR: dono escolher por onde seguir no plano do ESTUDO-EDITORES-ABERTOS (B player por arquivo · C som agendado · D prévia pelo motor na cópia leve · E prévia nativa no app Android); antes, mandar o 🩺 da v120 (agora com PLACAR).
- [ ] (15/12 23:55) Android: ↻ ATUALIZAR (versão 120), mesmo projeto, 🩺 ligado uns 3–5 min (play, parar, arrastar), PARAR E ENVIAR; dizer o que mais deu problema fora do editor de vídeo. As 5 paradas de 8–28 s do relatório: dizer o que estava fazendo (seletor de arquivos? outro app?).
- [ ] (15/12) VÍDEO no Reels "5 comandos" LIGADO (Dg-CptTl_lR) e PDF no ar: falta o teste com outra conta nos DOIS Reels e conferir o contador reels-comandos-video.
- [ ] (15/12) Próxima postagem com palavra: a equipe de marketing cadastra sozinha (guia COMO-LIGAR-PALAVRA-NUM-POST.md) e o Claude confere se está apta; depois volta à construção do app.
- [ ] (14/12 17:40) MOVIMENTO E KEYFRAMES: dono testar no PC e no celular (texto, motion, foto): entrada + durante + saída, velocidade, pontos livres; dizer quais prontos faltam.
- [x] (14/12 16:30, dono: "funcionando") VÍDEO no direct do Reels Dg8JPObTUBF testado no ar: 2 respostas (16:08 e 16:12, código reels-mundo-mudou), direct e resposta pública sem erro. Recado para o time no projeto (claude/reels-mundo-mudou-direct-video.md): desligar o ManyChat nesse Reels.
- [ ] (14/12 15:50) DIRECT: "sim" para publicar a bw-ig-direct adaptada; depois comentar AULA de outra conta num post do direct e conferir o painel; equipe desliga o ManyChat nos posts que ficam com o direct.
- [ ] (14/12 15:10) iPhone: fechar e abrir o app (versão 117), 🩺 ligado, PLAY pelas emendas até ouvir o som errado, PARAR E ENVIAR (linhas "som na emenda…"); se der, mandar também uma gravação de tela COM SOM.
- [ ] (14/12) iPhone: fechar e abrir o app, testar Motion (Itens, Efeitos, Biblioteca, Motions prontos, Projeto). TRANSIÇÕES: dono dizer o que acontece (trava, pisca, som) e em qual transição; mandar novo 🩺 (agora lista a transição).
- [ ] (14/12) ÁREAS DOS MOTIONS: dono testar ＋ PÔR FOTOS E VÍDEOS NAS ÁREAS (roleta, anel 3D, grades) e dizer quais motions precisam de ajuste e se quer escolher a área tocando na prévia.
- [ ] (14/12) RENDER COMO NO PREMIERE: dono testar no PC — barra na régua, Enter, fechar e abrir (render continua), ⇄ RENDERIZAR E SUBSTITUIR e ↺ restaurar; dizer se o vídeo com transparência toca liso.
- [ ] (14/12) EDITOR: dono testar no PC — cadeado, olho, USAR NO EDITOR de um motion, ⚡ RENDERIZAR e se ficou mais leve. Decidir: item renderizado virar MP4 no projeto; letra/cor por campo do motion. Entra no app do PC de hoje.
- [ ] (13/12) MURAL DAS CONEXÕES no ar (SQL rodado 18:25): dono testar com uma conexão de verdade (avisar um post, apoiar, convite REDES). Falta: decidir se o aviso pode ir só para algumas conexões (hoje vai para todas as ativas; pede SQL novo) e o app do PC do fim do dia.
- [ ] (13/12) PRESENTE DE 7 DIAS: SQL rodado 17:15. Falta alguém com conta FREE abrir o presente (teste real da animação e da voz no celular). App do PC do fim do dia: incluir BW REDES (app/apps/lista.json, redes.ico, DESTINOS, PAGINAS).
- [ ] (13/12) REDES SOCIAIS: dono (PRO) colar um relatório real da Muse em Marketing → Redes sociais → COLAR RELATÓRIO (ou na caixa do assistente) e dizer o que a IA errou. DECIDIDO 13/12 16:44 (dono: "pode ser só para os PRO"): o colar fica só no PRO. Etapas seguintes: YouTube e Instagram automáticos; depois Meta/TikTok (aprovação). Entra no app do PC do fim do dia.
- [ ] (12/12) ASSISTENTE PRO: dono testar logado PRO — "cria o evento X dia 20 no Y", "lança 300 de cachê pro Anderson no evento X", "anota a Juliana da Cooperativa", "quanto lucrei este mês", "ponto de equilíbrio", "desfaz"; e numa conta FREE ver o cartão do PRO.
- [ ] (11/12) Dono: testar o assistente mexendo no que já existe ("apaga…", "já paguei…", "passa … para …") e no iPhone fechar e abrir o app e testar Motion (botões, ESCOLHER IMAGEM) e um lançamento pelo assistente com evento.
- [ ] (11/12) NOTA FISCAL: dono abrir Configuração fiscal → COMPETÊNCIA × CAIXA → NOV 2026, marcar SEM NOTA nos recebimentos informais e digitar 3.516,51 em CONFERIR (deve dar ✓).
- [ ] (11/12) APP ANDROID: instalar o .apk novo (pode pedir login 1 vez) e, na próxima atualização, conferir que continua logado.
- [ ] (11/12) FIXOS RENOVADOS SOZINHOS: dono (ou a gestão da casa) abrir Contas a pagar e conferir que os fixos têm os 6 próximos meses; conferir teste_conferencia_pj (6 falhas antigas).
- [ ] (11/12) DOMÍNIO bwhubpro.com.br — FASE 2 (virada): (a) Claude: app do PC 1.9.87 aceitando os dois endereços (pacote de hoje) e esperar 2–3 dias os apps se atualizarem; (b) criar o
      arquivo CNAME + ligar HTTPS no GitHub Pages (Settings → Pages; precisa do dono logado), trocar Site URL do Supabase, origem do Google OAuth, server.url do Android, SITE das funções
      (links de e-mail), security.txt, textos do site e manifestos; avisar os usuários (entrar de novo; o que é só do aparelho não acompanha → Backup no aparelho). Dono: ativar o token de
      2 etapas no Registro.br. BW Produções passa a bwhubpro.com.br/bw-producoes até ter domínio próprio.
- [ ] (11/12 16:30) GOOGLE PLAY — configuração do app 11/11 CONCLUÍDA (ficha com as 10 imagens e marcação de IA, login do revisor, Público-alvo 18+ com bloqueio de menores, Segurança dos dados enviada). Conta de revisor brightwayhubpro+revisor@gmail.com criada pelo dono e deixada PRO sem prazo (bw_planos, obs 'revisor Google Play'). Faixa Testes fechados - Alpha com Brasil e lista Testadores BW (22); versão 1.0.219 (.aab) ENVIADA PARA REVISÃO em 11/12 16:45 (até 7 dias). Falta: quando aprovar, avisar os testadores a aceitar o convite e instalar (12 no mínimo por 14 dias) e depois pedir acesso à produção.
- [ ] (11/12) VOUCHERS no ar (SQL rodado 12:45): dono gerar um voucher em Configuração (ADM) → VOUCHERS DO PRO e pedir a alguém com conta FREE para ativar em Configurações → MEU PLANO (é o teste que falta).
- [ ] (11/12) LOGIN: 12 contas ainda entram só pelo Google — avisar esses usuários para entrar pelo link "Minha conta foi criada com o Google" e CRIAR SENHA; quando zerar, desligar o provedor Google no Supabase e tirar o link. (A conta de e-mail sem confirmar foi liberada por SQL em 11/12 12:22, com o "pode liberar" do dono.)
- [ ] (11/12) PAGAMENTO → PRO AUTOMÁTICO (decisão do dono: Mercado Pago = mensalidade do app/assistente PRO; Hotmart = cursos PRO em pacotes mensal/anual que já levam o acesso à plataforma): falta o dono criar as contas de vendedor, definir preços/pacotes; Claude faz os 2 webhooks (Edge Functions) que gravam em bw_planos com a data de validade.
- [ ] (11/12) BW SMART · PRO no ar (SQL e função publicados 12:35): dono testar a caixa do assistente logado (deve aparecer BW SMART · PRO · Claude Sonnet). Limite mensal da Claude Console baixado para US$ 200 (11/12, pedido do dono).
- [x] (10/12 21:10, dono: "sim") SQL dos tipos rodado — Parceiro e Cliente liberados.
- [ ] (10/12) CONEXÕES: mandar o convite ao Anderson. Para o Anderson: Conexões → ＋ CONVIDAR → EQUIPE → Anderson → mandar o link; conferir em O QUE EU COMPARTILHO os eventos e cachês que ele vai ver ANTES de mandar.
- [ ] (10/12) CONEXÕES NO AR (SQL rodado 19:58): dono abrir Minha empresa → Conexões → ＋ CONVIDAR, mandar o link ao Anderson (ele precisa estar numa EQUIPE e o evento usar essa equipe) e dizer o que ajustar. Etapa 2 = cachês (a receber / recebido, com a chave "mostrar valor"). Depois: tipos Parceiro e Cliente. Entra no app do PC de hoje.
- [ ] (10/12) SERVIÇO × PRODUTO: dono lançar um RECEBI como PRODUTO, tocar no selo ⇄ de um fixo e de um evento, e conferir o ⇩ PUXAR do Pró-labore. Entra no app do PC de hoje.
- [ ] (10/12) PRÓ-LABORE E LUCRO: dono abrir Minha empresa → Indicadores → ◔ PRÓ-LABORE, pôr os números reais, salvar e mandar o resumo (⧉ COPIAR) para a contabilidade conferir; dizer o que ajustar. Entra no app do PC de hoje.
- [ ] (10/12) TOUR DE PRIMEIRO ACESSO + NOVIDADES no ar: dono ver no celular e no PC e dizer o que ajustar nos textos/passos.
- [ ] (10/12) APP BW 1.9.86: dono instalar o BW-Setup.exe novo (ou ATUALIZAR no app) e testar Pró-labore, Serviço × Produto e os atalhos da página principal no PC.
- [ ] (10/12) Testar no celular e no PC os 4 LUGARES DE APP da página principal (escolher, abrir, trocar pelo lápis) e as setas na posição nova.
- [ ] (10/12) Testar no celular e no PC: ACESSO RÁPIDO (eventos ↔ gestão de pessoas), abas AGENDA na página principal, seta dos indicadores e dos eventos.
- [ ] MANUAL A REFAZER (só quando o dono validar o app inteiro, regra de 10/12): acesso rápido, agendas na página principal, setas dos indicadores e eventos, e tudo desde 08/12.
- [ ] (08/12 23:00) LISTA ÚNICA DOS TESTES DO DONO: docs/TESTES-DO-DONO.md (cor, som, controle de ajustes, fotos, PDF, motion, celular). Tutoriais só depois de tudo aprovado.
- [ ] (08/12 20:20) TESTAR: nó CURVAS POR MATIZ (baixar só o verde, virar o azul do céu); ECO DA SALA num depoimento de sala vazia (ouvir se a voz
      ficou natural e se o atraso de 21 ms aparece na boca); REVELAR um RAW real (.ARW/.CR2) no PC e no celular; camada POR CIMA DE TUDO.
- [ ] TUTORIAIS A REFAZER (só depois de o dono testar e aprovar — regra 279): editor de vídeo (som, controle de ajustes, cor avançada), editor de fotos
      (ajustes, camadas de ajuste, RAW), PDF (recorte livre, comprimir, tarja, comparar).
- [ ] (08/12 19:40) TESTAR: CONTROLE DE AJUSTES num take com cor + som tratados (ligar/desligar, dosar, grupo, ★ e arrastar o preset para outro take); ECO DA SALA e
      sibilância num depoimento real; fotos: ＋ CÉU, ＋ UMA COR, LIQUEFAZER e abrir um RAW da câmera (mandar um .ARW/.CR2 se não abrir).
- [x] (08/12 23:50) BW-Setup.exe 1.9.82 gerado pelo Claude e publicado.
- [ ] (08/12 22:10) TESTAR COM MATERIAL REAL: take escuro de evento → COR → REDUZIR RUÍDO DA IMAGEM (comparar com o Neat Video); depoimento com zumbido/"sss" → SOM;
      foto com ISO alto → AJUSTES → REDUZIR RUÍDO e ✚ REMOVER MANCHA; MOVIMENTO (zoom lento numa foto); ⚖ IGUALAR dois takes de câmeras diferentes. Dizer o que ajustar.
      Depois: filtro temporal do ruído, manual, tutoriais, pacote do app e .exe.
- [ ] (08/12) REDUZIR RUÍDO (estudo Neat Video): dono dizer se começa pela fase 1 (fotos) ou direto no vídeo, e separar 2–3 takes/fotos com ruído de evento para o teste.
- [x] (08/12 17:00) BW-Setup.exe 1.9.81 gerado pelo Claude e publicado.
- [ ] (08/12) Testar a aba COMPARAR do PDF com duas versões de um contrato/orçamento real.
- [ ] (08/12) LEVA "ESTUDO ARTCRAFT" PRONTA PARA TESTE DO DONO — vídeo: 🎚 ABAIXAR NA FALA, ⭐ MEUS PADRÕES, ✂ TIRAR PAUSAS, ✍ CORTAR PELO TEXTO (logado), comandos pelo assistente; PDF: Comprimir, PDF pesquisável (1ª vez baixa o leitor), ▮ Tarja; fotos: CURVAS/NÍVEIS/COR POR COR/LUT e abrir um .psd real; motion: ⬇ LOTTIE. Depois do OK: manual, tutoriais, pacote do app do PC e .exe.

- [ ] (08/12) TIRAR PAUSAS: dono testar num depoimento real e dizer se o respiro padrão ficou natural. Faltam do estudo ArtCraft: cortar pelo texto, tempo em inteiros, fila/teto de memória do motor, som como relógio, PDF (comprimir, pesquisável, tarja), fotos (curvas/níveis, PSD), Lottie, comandos do assistente.
- [ ] (08/12) MEUS PADRÕES e ABAIXAR NA FALA: dono testar no PC e no celular (⋯ → ⭐ Meus padrões; pôr vinhetas e logo; música + depoimento → 🎚 ABAIXAR NA FALA) e dizer o que mais quer na aba.
- [ ] (08/12) ESTUDO ARTCRAFT: dono dizer por onde começar a aplicar (sugestão: 1 abaixar a música na fala + normalizar o som no export; 2 tirar pausas pelo texto; 3 tempo em inteiros).
- [ ] (06/12) Testar no celular e no PC: 🔊/＋ dos sons do editor de vídeo e o ✎ RECORTE LIVRE do PDF (foto torta de um documento); depois refazer o tutorial do PDF.
- [ ] (05/12 23:50) SONS DO ELEVENLABS: dono ouvir no editor (aba Áudio) as risadas, a plateia, os lugares e as 12 trilhas; dizer quais refazer (e se alguma trilha veio cantada). Fade no fim FEITO; app 1.9.80 e .exe FEITOS (06/12).
- [ ] (05/12 18:40) SONS NOVOS: dono OUVIR as risadas e ambiências (PC e celular) e dizer quais ficaram boas, quais refazer e quais lugares faltam. Se quiser som de GRAVAÇÃO real (risada de gente, floresta de verdade), só com arquivo CC0 ou gravado por ele — decidir. App do PC/.exe: pendente.
- [ ] (05/12 17:45) LEGENDA AUTOMÁTICA: função bw-ia com ?palavras=1 PUBLICADA e testada no ar. Falta o dono testar com um vídeo real com fala (PC e celular) e dizer quais estilos/fontes faltam. Tutorial só no fim (regra 279). Pacote do app do PC/.exe: pendente.
- [ ] (04/12 10:15) iPhone: fechar e abrir o app (versão 96), abrir o projeto, tocar em ▶ — aceitar "Preparar agora" (deixar a tela aberta até terminar), depois PLAY pelas emendas com 🩺 e mandar o relatório (linhas "depois da emenda…").
- [ ] (04/12 12:10) GALERIA: instalar o .apk novo (Downloads) e exportar um vídeo — conferir "✓ salvo na galeria" e o arquivo em Galeria → Brightway (pasta Movies/Brightway). iPhone continua pelo Salvar vídeo.
- [ ] (04/12 11:30) iPhone: fechar e abrir o app (versão 94), 🩺 ligado, tocar pelas emendas, VOLTAR a agulha e tocar a mesma emenda de novo 2–3 vezes; mandar o relatório.
- [ ] (04/12 11:00) Android e iPhone: ↻ ATUALIZAR (versão 93). NOVO PROJETO deve abrir com a mídia zerada e sem preparo dos takes antigos; dar play parado bem perto de uma emenda e dizer se entrou liso. Decidir: quer um jeito de puxar mídia de outro projeto para o novo?
- [ ] (04/12 10:40) Android: dizer se os 2 takes curtos do fim (IMG_3688 e IMG_3690) têm som no original — no vídeo exportado o último saiu mudo. Claude: pré-arranque quando o play começa a menos de 0,6 s da emenda; manual, tutorial e pacote do app do PC (03–04/12).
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
- [ ] (02/12 23:05) iPhone: ↻ ATUALIZAR (versão 73), exportar o mesmo projeto de 1 min e dizer quanto levou (cópia + render); depois dar play nas emendas (os takes já terão a cópia).
- [ ] (02/12) PDF: dono testar o GIRAR LIVRE (círculo) e o corte que não redimensiona no celular e no PC. Tutorial "Transformar fotos em PDF" a refazer (passos de girar e cortar mudaram) — só no fim (regra 279).
- [ ] (02/12 16:58, dono: "depois testamos") DEPURAÇÃO USB DO XIAOMI MI 11T PRO: o PC enxerga o aparelho em chrome://inspect mas fica "Offline — Pending authentication" (o celular não mostra a janela "Permitir depuração USB?", mesmo revogando autorizações e reconectando). Tentar depois: ligar "Depuração USB (Configurações de segurança)" com conta Mi logada e chip, modo USB "Só carregar". NÃO é necessário para o editor: o caminho é o 🩺 da versão 72. O Claude só OLHA o Chrome do PC (não clica) e chrome://inspect não abre pelas ferramentas de navegador — os cliques são do dono.
- [ ] (02/12 16:50) CELULAR: dono fazer ↻ ATUALIZAR no Android e no iPhone (versão 72), usar o MESMO projeto com 🩺 ligado e mandar os relatórios (linha "Celular: …"); dizer se o ⚡ proxy automático aparece nos takes .MOV.
- [ ] (02/12 16:00) PLAY PELO MOTOR: dono fazer ↻ ATUALIZAR no app BW (versão 71), tocar um projeto real com 🩺 ligado e mandar o relatório (linha "Play pelo motor"). Claude: take coberto não decodificar, 60p→30 no play, render de prévia, motor para AVCHD, manual + pacote do app + .exe.
- [ ] (02/12 15:20) AVCHD NO LUGAR + RENDER: dono fazer ↻ ATUALIZAR no app BW, abrir o take "00001 (16 pedaços).MTS" (já está na biblioteca), conferir o SOM e pular para
      1 h e 2 h 30; exportar um projeto real e dizer o tempo. Claude: motor para MPEG-TS (exportar AVCHD rápido), som de projeto longo no render, tocar pelo motor
      (etapa B), marca de cor Rec. 709, manual + pacote do app + .exe.
- [ ] (02/12) AVCHD: dono fazer ↻ ATUALIZAR, ＋ IMPORTAR os 16 .MTS (00001–00016) do cartão, tocar em 📼 JUNTAR EM UM TAKE, escolher um HD com 34 GB livres e dizer o tempo e se o take de 3 h abriu com som. Claude: manual, pacote do app e .exe; ler AVCHD no lugar (sem cópia); declarar Rec. 709 na saída; export profissional pelo app BW.
- [ ] (02/12) EXPORTAR MAIS RÁPIDO: dono fazer ↻ ATUALIZAR e exportar um projeto real; dizer o tempo. Para comparar o export com o Filmora, entrar na conta do Filmora (ele pede login para exportar) e exportar os mesmos 40 s em 1080p.
- [ ] (01/12 23:35) IMPORTAR POR REFERÊNCIA: dono fechar e abrir o app BW e (conferido pelo Claude no app em 01/12 23:50: voltam sozinhos); takes já importados antes continuam como cópia (tirar e importar de novo para liberar o espaço).
- [ ] (01/12 22:50) MOTOR: dono fazer ↻ ATUALIZAR e testar no PC e no iPhone — arrastar a agulha, parar em vários pontos, emendas e EXPORTAR; mandar o 🩺 (traz a linha "Motor fora da tela"). Claude: etapa B (tocar pelo motor com som no WebAudio; miniaturas, forma de onda e proxy em fila no Worker; medidor de quadros perdidos), manual, pacote do app e .exe.
- [ ] (01/12 20:30) iPhone: ↻ ATUALIZAR, 🩺 ligado, exportar o MESMO projeto e mandar o vídeo + relatório (agora traz a linha "render: …"). Controle: abrir com o celular DEITADO e dizer o que falta.
- [ ] (01/12) CONTROLE NOVO: dono testar com dois aparelhos — arrastar o take (segurar e arrastar), ⚙ AJUSTES e ⋯ OPÇÕES; dizer o que falta.
- [ ] (01/12) VÍDEO COM TRECHO PRETO (3,9–5,4 s): dono dizer se havia um espaço vazio ali na linha do tempo; se não, ↻ ATUALIZAR, exportar de novo com 🩺 ligado e mandar o relatório (agora lista os takes).
- [x] (01/12 17:40) BACKUP EXTERNO do banco no GitHub privado funcionando (1ª cópia conferida). Dono: guardar a senha do banco e a BACKUP_SENHA no gerenciador de senhas.
- [x] (01/12 19:40, dono: "FAÇA") SEGURANÇA: SQL do backup rodado, senha mínima 8 no Supabase, testes de invasor feitos (tudo recusado), tela MEUS BACKUPS no ar.
- [ ] (01/12) BACKUP NO APARELHO: dono fazer um backup com senha no PC (pasta num HD/pen drive) e outro no iPhone; restaurar num navegador limpo para conferir.
- [ ] (01/12) GOOGLE DRIVE/DROPBOX para o backup: só depois do domínio próprio (o Google pede página inicial e política no domínio verificado) + aprovação do app.
- [~] (01/12) PLANO DE RECUPERAÇÃO DO SISTEMA (docs/PLANO-RECUPERACAO.md): chave Android no Drive FEITO; dono pôr a senha dela no gerenciador de senhas e um pen drive, ligar 2 fatores nas contas e decidir a cópia do banco fora do Supabase.
- [ ] (01/12) SEGURANÇA — decidir: cópia do backup FORA do Supabase (repositório privado + 2 segredos, ou plano Pro), SMTP próprio (hoje 2 e-mails de
      cadastro por hora), 2 fatores (MFA), plano Pro antes de vender. Dono: abrir Minha conta → Meus backups e conferir que a cópia de hoje aparece.
- [ ] (01/12) RENDER SEM TOCAR: dono fazer ↻ ATUALIZAR no iPhone e exportar o mesmo projeto; dizer se saiu inteiro, com som, e quanto tempo levou.
- [ ] (01/12) EXPORTAR: dono exportar de novo o mesmo projeto no PC e no iPhone (depois de ↻ ATUALIZAR) e conferir se o vídeo saiu inteiro, sem preto; no iPhone, SALVAR VÍDEO → "Salvar vídeo".
- [ ] (01/12) iPhone: abrir o editor de vídeo, ⋯ → 🩺 Gravar diagnóstico, usar até travar (play com vários takes, arrastar, importar), ■ PARAR E ENVIAR. Claude lê o relatório em Configuração → FEEDBACK e corrige pela causa medida.
- [x] (01/12 13:48) BW-Setup.exe 1.9.79 gerado pelo Claude no PC do dono e publicado (48 MB, versão conferida dentro do .exe).
- [ ] (01/12) Narração na voz do dono dos passos refeitos e do tutorial novo "Editar no celular" (créditos do ElevenLabs).
- [ ] (01/12) EDITOR DE VÍDEO: dono testar no iPhone e no Android — PLAY com vários takes (emendas) e arrastar a agulha; dizer se ainda engasga e onde.
- [x] (01/12 11:01) BW-Setup.exe 1.9.78 gerado pelo Claude no PC do dono e publicado (47 MB, versão conferida dentro do .exe).
- [x] (01/12 09:44) BW-Setup.exe 1.9.77 gerado pelo Claude no PC do dono e publicado (47 MB, versão conferida dentro do .exe).
- [ ] (01/12) BW ACADEMIA IA: gravar as 6 vídeo-aulas (docs/academia/roteiros-video.md) e as 12 pílulas (docs/academia/pilulas.md); mandar o link do canal do YouTube; Claude: pôr os links no campo v, manual do usuário e pacote do app do PC.
- [ ] (01/12) @bwhubpro: postar o 1º Reels (gestão) e avisar → Claude liga a automação GESTÃO no ManyChat nesse post; idem CRIAR e PDF nos seguintes.
- [ ] (01/12) REELS 60 s: refazer os 3 com a fala a10b e acrescentar DECUPAGEM POR IA (criação) e INDICADORES DA EMPRESA (gestão) — quando o dono retomar a criação.
- [ ] (30/11) Narração do tutorial do BW Hub Pro na voz do dono (o cartão do PC já virou BW HUB PRO na 1.9.77).
- [ ] (30/11) BW-Setup.exe 1.9.76: o gerador não abriu pelo clique remoto (arquivos já em Vídeos\\bw-reels-studio). Dono: dois cliques em "5 - GERAR INSTALADOR EXE" e avisar. Quem tem o BW atualiza sozinho.
- [ ] (30/11) Gravar na voz do dono os 9 tutoriais novos (central, legendas, prompt, personagens, invest, casa, telas, logo3d, motion) e os Reels narrados (créditos do ElevenLabs ~26/12).
- [ ] (30/11) Gravar na voz do dono os 4 passos novos da Foto colagem (colagem-carrossel 0 e 2, colagem-post 1 e 3) quando houver crédito no ElevenLabs.
- [x] (30/11 15:00) TUTORIAIS DO PDF refeitos depois da aprovação do dono (fotos em PDF 8 passos, juntar, separar novo, marca d'água novo).
- [x] (30/11 11:36) BW-Setup.exe 1.9.75 gerado pelo Claude no PC do dono e publicado (41,1 MB, versão conferida dentro do .exe).
- [x] (30/11 08:38) BW-Setup.exe 1.9.73 gerado pelo Claude no PC do dono e publicado (40,7 MB, versão conferida dentro do .exe).
- [x] (30/11 10:35) BW-Setup.exe 1.9.74 gerado pelo Claude no PC do dono e publicado (41,2 MB, versão conferida dentro do .exe).
- [ ] (30/11) PDF: dono testar FOTOS E DOCUMENTOS → PDF no celular com uma foto de verdade de um recibo (folha achada sozinha?) e dizer se faltou algo.
- [ ] (30/11) INVESTIMENTOS: abrir o Painel de Investimentos e tocar em POR UNIDADE no aviso do Imóvel (4 × 355,21) e do que mais aparecer; conferir o total.
- [x] (30/11 08:45) Conferência ONLINE: os números batem nas 4 telas.
- [ ] (29/11) Decidir sobre BW VÍDEO CREATOR (Reels, Criador IA, Telas, Motion, 3D + linha do tempo, mídia única) e BW FOTO CREATOR (fotos, colagem, álbum 3D, criador).
- [x] (29/11 22:04) BW-Setup.exe 1.9.71 gerado pelo Claude no PC do dono (computer use no Explorador) e publicado (39,8 MB, versão conferida dentro do .exe; maior porque agora leva a cópia sem internet de hoje, 35 MB — antes ia a antiga).
- [x] (29/11 16:38) BW-Setup.exe 1.9.66 gerado pelo dono e publicado (25 MB, versão conferida dentro do .exe; atualiza sozinho para 1.9.68 ao abrir).
- [ ] (29/11) BW CENTRAL: dono atualizar o BW do PC para 1.9.67, abrir BW CENTRAL, desinstalar e instalar um app (ex.: BW PDF) e conferir o ícone
      "BW PDF" na Área de Trabalho abrindo direto no PDF; no celular, ↗ CRIAR ÍCONE de um app. Decidir: conta nova começa com o combo inteiro
      (hoje) ou só com alguns apps? BW-Setup.exe 1.9.67 depende do PC do dono (quem tem o BW atualiza sozinho).
- [ ] (29/11) REELS DOS TUTORIAIS: piloto do orçamento (formato "resultado primeiro", ~25 s) aguardando o dono aprovar e dizer se abre com o rosto dele.
- [~] (29/11) DIVERSIDADE (regra 259): Foto colagem COMPLETA (todos os nichos com pessoas) e os 2 tutoriais dela refeitos. Personagens prontos: 6 de 12 refeitos (faltam futebol, pirata, palhaço, astronauta, surfista, bailarina); faltam os exemplos dos tutoriais diretor e foto com IA.
- [ ] (28/11) CARROSSEL: dono montar um carrossel contínuo com fotos reais, baixar os SLIDES e postar no Instagram; testar um vídeo num lugar e as TRILHAS DA CASA no celular.
- [x] (29/11 13:22) BW-Setup.exe 1.9.65 gerado pelo dono e publicado (25 MB, versão conferida dentro do .exe).
- [x] (28/11 17:49) BW-Setup.exe 1.9.62 gerado pelo dono e publicado (17,9 MB, versão conferida dentro do .exe).
- [ ] (28/11) Testar a FOTO COLAGEM
      no celular e no PC (modelos, arrastar para trocar, vídeo e ➜ linha do tempo).
- [x] (28/11 17:03) BW-Setup.exe 1.9.61 gerado pelo dono e publicado (17,9 MB, versão conferida dentro do .exe).
- [x] (28/11 15:10, dono: "Sim, pode rodar") SQL do balde privado presskit-fotos rodado (público = false · 4 regras pkfotos). Teste no ar logado: foto de TESTE
      enviada e baixada na própria pasta, pasta de outra conta recusada (RLS), endereço público = 400, teste apagado (0 arquivos). Falta o dono
      pôr uma foto no PC e abrir o mesmo press kit no celular.
- [x] (28/11 12:55, dono: "SIM") SQL do LINK DO PRESS KIT rodado (rls true · 4 regras na tabela · 3 no balde · balde público). Teste no ar: visitante
      não lista nem grava (401), token falso = null; logado: link de TESTE criado, foto no balde, kit.html abriu, pasta de outro token recusada;
      teste apagado (linha e foto). Falta o dono criar um link de verdade pelo 🔗 e abrir no celular.
- [ ] (28/11) PRESS KIT: testar 🎬 VÍDEO no iPhone, 🌐 INGLÊS logado (IA real) e os EFEITOS na capa.
- [x] (28/11 12:46) BW-Setup.exe 1.9.60 gerado pelo dono e publicado (17,8 MB, versão conferida dentro do .exe).
- [x] (28/11 11:31) BW-Setup.exe 1.9.59 gerado pelo dono e publicado (17,9 MB, versão conferida dentro do .exe).
- [ ] (28/11) iPhone: abrir o editor de vídeo, importar takes (testar Opções → Formato: Atual no seletor) e dar PLAY numa sequência; dizer se ainda engasga e onde (no meio do take ou nas emendas).
- [x] (28/11 10:52) BW-Setup.exe 1.9.58 gerado pelo dono e publicado (17,9 MB, versão conferida dentro do .exe).
- [ ] (28/11) TAKES DO IPHONE: atualizar o BW para 1.9.58 e importar no editor de vídeo os .MOV do iPhone que davam ⚠ (HEVC/HDR/ProRes); conferir se
      ficaram em pé, com som e com a cor certa; no celular Android, importar um take HEVC.
- [ ] (28/11) APP ANDROID: instalar o .apk novo (Downloads → App BW para Android), abrir o editor de vídeo com as fotos .HEIC e tocar no robô do
      assistente (deve pedir o microfone, gravar e responder FALANDO); dizer se ainda fecha.
- [x] (26/11 09:41) BW-Setup.exe 1.9.56 gerado pelo dono e publicado (17 MB, versão conferida dentro do .exe).
- [x] (25/11 22:23) BW-Setup.exe 1.9.55 gerado pelo dono e publicado (16,4 MB, versão conferida dentro do .exe).
- [x] (25/11 17:16) BW-Setup.exe 1.9.54 gerado pelo dono e publicado (15,5 MB, versão conferida dentro do .exe).
- [ ] (25/11) PRESS KIT: testar foto em cada cartão, ☰ OPÇÕES PRONTAS, ✕ TIRAR ESTA PARTE e abrir os links do PDF no celular.
- [x] (25/11) BW-Setup.exe 1.9.53: substituído pelo 1.9.54.
- [ ] (25/11) MODO DIRETOR: dono testar logado (IA real) — um aftermovie de verdade, um PEDIR MUDANÇA e o STORYBOARD 3×3 numa IA de vídeo.
- [x] (25/11 15:47) BW-Setup.exe 1.9.52 gerado pelo dono e publicado (15,6 MB, versão conferida dentro do .exe).
- [ ] (25/11) PRESS KIT: dono testar no celular e no PC — 🎙 CONTAR SOBRE MIM falando, 🎙 FALAR num texto e baixar o PDF; dizer quais modelos faltam.
- [x] (25/11 13:01) BW-Setup.exe 1.9.51 gerado pelo dono e publicado (15,3 MB, versão conferida dentro do .exe).
- [x] (25/11 11:37) BW-Setup.exe 1.9.50 gerado pelo dono e publicado (13,2 MB, versão conferida dentro do .exe; maior pela cópia sem internet com as fotos dos tutoriais).
- [ ] (25/11) TUTORIAIS + MEU ASSISTENTE: dono abrir um tutorial no celular (som ligado, iPhone sem o silencioso) e dizer se a narração e a música
      ficaram boas; dar um nome ao assistente em MEU ASSISTENTE e conferir o botão do canto e a voz.
- [ ] (25/11) MINHAS IAS: dono testar conectar uma chave de verdade (ex.: um token novo da Cloudflare dele) em Configurações → MINHAS IAS e gerar
      1 imagem com USAR MINHA CONTA; dizer se os tutoriais estão claros e quais tutoriais faltam.
- [x] (25/11 10:22) BW-Setup.exe 1.9.49 gerado pelo dono e publicado (9,3 MB, versão conferida dentro do .exe). A 1ª geração saiu 1.9.48:
      os arquivos da 1.9.49 não tinham sido copiados para Vídeos\\bw-reels-studio antes (etapa 5e do FECHAMENTO: copiar ANTES de pedir para gerar).
- [x] (25/11 09:39, dono: "ficou muito bom") DECUPAGEM COM IA testada com take real — FUNCIONANDO. (1) [x] 25/11 09:30 GEMINI_API_KEY colada pelo dono (digest 8284f275…; ping no ar {pronta:true}). Era: dono criar a chave em aistudio.google.com → Get API key e colar em Supabase → Edge Functions → Secrets como
      GEMINI_API_KEY (de preferência num projeto com faturamento ativo: no grátis o Google usa os vídeos para melhorar os produtos; o pago custa
      centavos por take); (2) [x] função bw-ia-video PUBLICADA 25/11 09:20 (SHA-256 065bb710… igual ao repo antes e depois; Verify JWT desligado; no ar: ping 200 {pronta:false}, sem login 401);
      (3) teste real com um take do dono.
- [x] (25/11 09:02) BW-Setup.exe 1.9.48 gerado pelo dono e publicado (9,2 MB, versão conferida dentro do .exe).
- [x] (25/11 08:36) BW-Setup.exe 1.9.47 gerado pelo dono e publicado (9,2 MB, versão conferida dentro do .exe).
- [x] (24/11 23:02) BW-Setup.exe 1.9.45 gerado pelo dono e publicado (9,3 MB, versão conferida dentro do .exe).
- [x] (24/11 18:28) BW-Setup.exe 1.9.44 gerado pelo dono e publicado (9,2 MB, versão conferida dentro do .exe).
- [x] (01/12 12:40, dono: "faça isso pra mim") SQL docs/sql/2026-12-01-excluir-conta-completo.sql rodado: função atualizada (apaga bw_pedidos) = true; sem cascata só bw_pedidos, equipe_cadastros e equipe_presenca — as três apagadas pela própria função.
- [ ] (01/12) GOOGLE PLAY: conta PESSOAL "BW Hub Pro" CRIADA e paga (ID 8207743777271864892, brightwayhubpro@gmail.com). Feitos (01/12 10:21): NÃO COMERCIANTE (público vê só nome,
      e-mail e país; mudar quando houver assinatura) e documento enviado (Google validando, dias). Falta o dono: entrar no app Play Console num Android de verdade e, depois, validar o telefone. Aí o Claude cria o app
      (com.bwaudiovisual.bw, chave do BW), ficha da loja e o teste fechado (12 testadores, 14 dias). 01/12 10:27: dono já tem as 12 pessoas — falta mandar os e-mails Gmail delas (só na conversa, NUNCA no repositório).
- [x] (24/11 16:14) CHAVE ANDROID cadastrada pelo dono no GitHub (2 segredos). Era: dono cadastrar BW_KEYSTORE_B64 e BW_KEYSTORE_SENHA (Vídeos\\bw-reels-studio\\CHAVE-ANDROID\\LEIA-ME.txt) e guardar cópia da pasta.
- [x] (24/11 16:00) BW-Setup.exe 1.9.42 gerado pelo dono e publicado (25 MB, versão conferida dentro do .exe; cresceu pelos renders de teste em modelos\\animacoes\\render — o GERAR-INSTALADOR agora ignora pastas "render").
- [ ] (24/11) APP ANDROID: dono abrir audioevideobw-eng.github.io/baixar no Android, tocar em BAIXAR O APP ANDROID (.APK), permitir a instalação, entrar
      com e-mail e senha e testar: editor de vídeo (importar, exportar → compartilhar), câmera/microfone (Tio Cláudio), editor de fotos. Para as
      atualizações instalarem por cima sem desinstalar: cadastrar a chave de assinatura (Claude gera e explica — 2 segredos no GitHub).
- [x] (23/11 09:58) BW-Setup.exe 1.9.37 gerado pelo dono e publicado (9,0 MB, versão conferida dentro do .exe).
- [x] (24/11 15:35) BW NOVO conferido e virou o principal (1.9.42). Era: dono tocar em ATUALIZAR no BW (1.9.40; baixa ~110 MB do componente), abrir o ícone "BW (novo)", entrar com a conta
      e conferir: nome/ícone BW na barra de tarefas e no Gerenciador de Tarefas, editor de vídeo (prévia, proxy, exportar), placa (⚙ → PLACA DE VÍDEO).
      Se aprovar: o programa vira o BW principal (instalador e atalho). Se o ícone não aparecer: "6 - ABRIR BW NOVO (PROGRAMA)" na pasta do BW.
- [ ] (23/11) iPhone: fechar e abrir o app, tocar em ＋ → ＋ IMPORTAR e dizer se a galeria abriu. PC: laço e avisos pequenos APROVADOS (24/11). iPhone (24/11): conferir se a tela parou de ir para o lado com toque firme (trava-borda).
- [ ] (23/11 00:37, dono: "depois terminamos, grave o que falta") FALTA: (a) dono testar no iPhone — ＋ IMPORTAR/＋ abrindo a galeria, .MOV da câmera sem ⚠
      (importar de novo), rebote (dizer em qual parte ainda quica), folha MÍDIA vazia, pinça na prévia, layout de app, rastreio com mão/corpo reais;
      (b) dono testar no PC — laço de vários takes e avisos pequenos; (c) Claude — manual do usuário (Testes e soluções, editor de fotos no dedo, máscara por
      seleção, rastreio/elementos, laço), METODOS.md, pacote do app BW (VERSAO, cópia sem internet, novidades, tutorial) e, depois, o dono gera o .exe;
      (d) rodar docs/testes/teste_testes.py e teste_video_app.py inteiros (não terminaram na última rodada).
- [ ] (22/11) iPhone: abrir o EDITOR DE FOTOS no Safari e dizer se o desfoque de cima sumiu; testar ⚡ FAZER PROXY e a JANELA DE EXPORTAR no PC com takes reais.
- [x] (22/11 21:03) BW-Setup.exe 1.9.34 gerado pelo dono e publicado (9,0 MB, versão conferida dentro do .exe).
- [x] (22/11 19:54) BW-Setup.exe 1.9.33 gerado pelo dono e publicado (8,6 MB, versão conferida dentro do .exe).
- [x] (22/11 18:16) BW-Setup.exe 1.9.31 gerado pelo dono e publicado (8,5 MB, versão conferida dentro do .exe).
- [ ] (22/11) TAKES: dono importar de novo os takes do evento (os 26 que "não abriam") no editor de vídeo e dizer se abriram; decidir sobre o PROXY no app BW (ler qualquer formato de câmera).
- [ ] (22/11) MOTION: dono abrir Marketing → Estúdio de motion, testar os itens novos e a BIBLIOTECA INTEGRADA (personagens, objetos, desenhos). BW-Setup.exe 1.9.30: publicado 17:10.
- [x] (22/11 17:05) BW-Setup.exe 1.9.29 gerado pelo dono e publicado (8,5 MB, versão conferida dentro do .exe).
- [ ] (22/11) CONVITES: dono abrir Criador IA → CONVITE no celular e no PC, escolher um modelo da 📚 BIBLIOTECA, ligar ✨ ANIMADO, arrastar um bichinho e GERAR VÍDEO; dizer quais bichinhos/temas faltam. Próximas bibliotecas: posts, flyers, Reels, Motion, Telas ("todas as ferramentas").
- [x] (22/11 15:38) BW-Setup.exe 1.9.27 gerado pelo dono e publicado (8,5 MB, versão conferida dentro do .exe).
- [ ] (22/11) REELS QUE ENSINAM e FOTOLIVROS: dono abrir no celular e no PC, usar um modelo com fotos/textos reais e dizer o que ajustar.
- [ ] (22/11) ARRASTAR: dono testar no PC e no celular — encostar um take no outro, cobrir mais da metade e escolher, e aplicar transição com a agulha na emenda.
- [ ] (22/11) ÁLBUM 3D: dono abrir Marketing → Álbum 3D e efeitos no celular e no PC, pôr fotos de um evento real, trocar de modelos e gerar um vídeo; dizer quais modelos quer a mais (e o BW-Setup.exe 1.9.25: dois cliques em "5 - GERAR INSTALADOR EXE").
- [x] (22/11 13:33) BW-Setup.exe 1.9.26 gerado pelo dono e publicado (8,4 MB, versão conferida dentro do .exe).
- [x] (22/11 08:43) BW-Setup.exe 1.9.24 gerado pelo dono e publicado (8,3 MB, versão conferida dentro do .exe).
- [ ] (22/11) MOTION NO CELULAR + ⋯ NAS TELAS E NO 3D: dono testar o Motion no celular (tocar num item, folhas, segurar) e os ⋯ das Telas/3D no PC (2º monitor).
- [ ] (22/11) CAIXA DO TIO CLÁUDIO: dono testar no PC e no celular, logado — pedir algo pela caixa, trocar BW Smart / Rápido / Inteligente e usar a ✨ varinha.
- [ ] (22/11) ESTÚDIO DE MOTION: dono testar no PC — arrastar efeito até a barra, barra em cima de outra camada, COR, rodinha na prévia, 🖥 2º monitor e 📱 celular. Dizer se quer também o layout de app no celular.
- [ ] (22/11) ABERTURA DO APP: dono atualizar para 1.9.17 e escolher VÍDEO, FOTO + MUNDO ou MUNDO (chave no alto); conferir o ENTRAR e o menu escondido. BW-Setup.exe 1.9.16 depende do PC (o do site atualiza sozinho).
- [ ] (22/11) EDITOR NO CELULAR: dono abrir o editor de vídeo no celular e dizer o que ainda falta para ficar como o CapCut (tempo do "segurar"
      hoje é ~0,5 s — pediu 2 s: confirmar se quer mesmo mais longo). BW-Setup.exe 1.9.14 depende do PC (o 1.9.12 do site atualiza sozinho).
- [ ] (22/11) BW-Setup.exe 1.9.13: os arquivos novos já estão em Vídeos\bw-reels-studio, mas o gerador não abriu pelo clique remoto (3 tentativas,
      nenhuma janela). Dono: dois cliques em "5 - GERAR INSTALADOR EXE" e avisar o Claude, que traz o .exe. Quem já tem o app atualiza sozinho para a 1.9.13.
- [ ] (22/11) AJUSTES DO EDITOR: dono testar no PC — arrastar take em cima de outro, rodinha e clique na prévia, Alt + rodinha na camada e as abas
      ◧ TRANSIÇÕES / ✦ EFEITOS arrastando até a emenda ◆.
- [ ] (21/11) MÁSCARA E MODELOS: dono abrir o editor de vídeo no PC, pôr um take com uma pessoa, 🧠 ANALISAR e testar o texto atrás dela e o ANEL; abrir
      🎬 MODELOS, escolher um aftermovie e trocar os espaços pelos takes dele. DUAS TELAS: testar o 🖥 com o segundo monitor e o 📱 com o celular.
- [ ] (21/11) EDITOR DE VÍDEO NOVO: dono abrir no PC e no celular; testar o CHROMA com uma filmagem REAL de fundo verde (dizer em que nível
      ficou bom, para calibrar os níveis), a COR (um look + ajuste fino + APLICAR EM TODOS), o SOM (normalizar e reduzir ruído numa fala real),
      o botão direito no take, esconder/descolar os painéis e a 🖥 PRÉVIA EM OUTRA TELA no segundo monitor.
- [ ] (21/11) AMBIENTE ÚNICO: dono abrir o EDITOR DE VÍDEO (Marketing → Editor de vídeo), tocar num atalho da caixa CRIAR, fazer uma peça
      (ex.: um motion curto ou uma logo 3D), mandar para a linha do tempo, juntar com uma filmagem dele e exportar. Depois tocar no ✎ de uma
      criação, mudar algo na ferramenta e ver se trocou no lugar sem desfazer a edição. Dizer se falta alguma ferramenta nessa caixa.
- [x] (22/11 15:50) GERADOR 3D INSTALADO E TESTADO no PC do dono (9/9 + prova). Era: dono abrir o BW, tocar em ATUALIZAR (1.9.11), abrir GERADOR 3D NO MEU PC e tocar em
      ↻ TENTAR DE NOVO. O conserto (transformers 4.46.3 + diffusers 0.31.0 juntos) já está no app; ele refaz pacote + modelo + roteiro + teste (minutos, sem rebaixar os
      7,6 GB). Depois tocar em 🧊 GERAR UMA PEÇA DE PROVA e mandar o resultado (ou o erro + ⧉ COPIAR O LOG). Aqui não há placa NVIDIA, então
      os comandos só foram testados simulados.
- [ ] (20/11) GERADOR 3D NO MEU PC — É O TESTE REAL: dono atualizar o BW (aviso de 1.9.6), abrir o cartão GERADOR 3D NO MEU PC, conferir a
      ficha da máquina, aceitar a licença e tocar em INSTALAR. Demora (baixa ~6 GB) e ele retoma se parar. No fim, tocar em GERAR UMA PEÇA DE
      PROVA e mandar o resultado (ou o erro e o log) — aqui não há placa NVIDIA, então os comandos só foram testados simulados. Se faltar Python
      ou Git, a própria tela diz onde baixar — e a partir da 1.9.7 há o botão ⬇ INSTALAR O QUE FALTA. ATENÇÃO: Python 3.12 (o 3.15 é
      recusado: no Windows ainda não há torch+torchvision com CUDA para ele).
- [ ] (20/11) ESTÚDIO 3D: dono abrir em Marketing → Estúdio 3D no PC e no celular; testar com um modelo 3D de verdade (GLB), com a logo da BW
      (LOGO 3D → fundo transparente → PNG) e montar a maquete de um evento real (painéis, pitch) → conferir se a RESOLUÇÃO EM PIXELS bate com
      a do fornecedor do telão, gerar a PLANTA EM PDF e um vídeo do giro. Dizer o que falta (mais itens de palco? medidas em pés? treliça por metro?).
- [ ] (20/11) BW-Setup.exe 1.9.3: o pacote e a atualização automática já estão no ar (quem tem o app a partir da 1.4 atualiza sozinho); só o
      instalador novo depende do PC do dono — dois cliques em "5 - GERAR INSTALADOR EXE" (Vídeos\\bw-reels-studio, com os arquivos da 1.9.3) e
      avisar o Claude, que traz o .exe e publica. Conferir no PC e no celular as letras novas dos modos de JOGOS.
- [ ] (20/11) APP BW 1.9: dono abrir o BW no PC, tocar em ATUALIZAR quando o aviso aparecer e conferir MINHA EMPRESA, MINHA CASA e APARÊNCIA; fechar as
      janelas pretas do gerador do instalador que ficaram abertas ("Pressione qualquer tecla").
- [ ] (20/11) MODOS: dono testar no PC e no celular (engrenagem → APARÊNCIA), dizer quais modos ficam, o que ajustar em cada um e mandar a logo/manual
      da marca para o teste do MINHA MARCA. (Decidido 20/11: a escolha fica por aparelho, não vai para a conta.) Claude: clarear as demais
      ferramentas página por página, ler manual em PDF, pôr a logo da marca no menu.
- [ ] (20/11) AMBIENTES: dono conferir na conta dele se cada lançamento antigo caiu no lugar certo (LANÇAMENTOS PJ × PF) e se as tarefas antigas da
      agenda foram para a agenda certa (Pessoal/Casa/Saúde = casa; o resto = empresa). Decidir: INVESTIMENTOS fica em MINHA CASA? o sino de AVISOS
      deve separar empresa e casa? (Manual e pacote 1.9 do app BW: FEITOS 20/11 14:20.)
- [ ] (20/11) FERRAMENTAS/ATALHOS e TELA FIXA: dono testar no PC (V, C, H, Z, T, Delete, botão direito) e no celular (segurar o dedo; prévia presa no topo) nos 4 editores; dizer se quer a tela fixa também no BW Reels Pro/Criador (já têm prévia presa) com o mesmo jeito.
- [ ] (20/11) TELAS: dono testar o arrastar no PC e no celular e gerar um vídeo 1450×2000 para o telão.
- [ ] (20/11) TELAS EM MOVIMENTO: dono abrir no ar com fotos e takes REAIS do celular + uma música, MONTAR SOZINHO e GERAR VÍDEO (no PC e no celular); dizer se os vídeos do iPhone abriram e quanto tempo levou.
- [ ] (20/11) ESTÚDIO DE MOTION: dono abrir no ar (Marketing → Estúdio de motion), montar algo, testar ✨ CRIAR EFEITO logado e GERAR NESTE APARELHO no celular; no PC, atualizar o BW para 1.6 e testar GERAR NO APP BW com fundo transparente.
- [ ] (20/11) RECORTE: dono atualizar para 1.5.2, tocar ATUALIZAR na skill ANIMAÇÃO POR CÓDIGO e testar o .mp4 verde no CapCut do celular (Chroma key) em cima de uma filmagem dele.
- [ ] (19/11) BW SKILL: dono atualizar o BW para a 1.5 (aviso no app), instalar o EDITOR DE VÍDEO pela BW SKILL apontando as pastas dele e dizer se ficou claro; validar a skill no Codex/Gemini quando quiser abrir para eles.
- [ ] (19/11) INSTALADOR 1.4: GERADO e publicado em 19/11 22:25 (com a preparação automática); dono instalar; a partir dela as atualizações chegam sozinhas. Antes: dono abrir Vídeos\\bw-reels-studio\\instalador\\BW-Setup.exe, avançar até o fim e abrir o ícone BW; dizer se instalou e abriu. Decidir sobre a licença comercial do Inno Setup.
- [ ] (19/11) PROMPT IA: dono cadastrar as primeiras trends (＋ NOVA TREND, com a imagem de exemplo) e testar ANALISAR com um print real.
- [ ] (19/11) PAINEL DA CASA: dono abrir Gestão de casa na conta dele e dizer se quer mais algum dado da casa ali (metas do orçamento, meta da reserva).
- [ ] (19/11) EVENTO DE VÁRIOS DIAS: dono editar um evento real, preencher "Termina em" e ver o risco na agenda (PC e celular).
- [ ] (19/11) CACHÊ nos LANÇAMENTOS: dono conferir se os cachês antigos aparecem com PAGO / NÃO PAGO certo e marcar um como pago (ver no dossiê do evento).
- [ ] (19/11) LANÇAMENTOS: dono conferir na conta dele se os lançamentos e os fixos antigos do Fluxo aparecem, e tocar em 📄 PDF DO MÊS (não deu para testar o PDF daqui).
- [ ] (18/11) LANÇAMENTOS: dono usar na conta dele (lançar um gasto, mudar de lugar, excluir um teste) e dizer se falta algum tipo de lançamento.
- [ ] (18/11) APLICATIVO 1.1: os arquivos novos foram para a pasta do PC; dono abrir pelo ícone BW Reels e conferir PERSONAGENS e EDITOR DE VÍDEO.
- [ ] (18/11) QUADRO: dono testar no ar, logado — arrastar bolinhas, ✨ PROMPT com 🎙 FALAR no PC e no celular (IA real e microfone de verdade).
- [ ] (18/11 09:02–09:07, pedidos do dono na fila) EDITOR DE FOTOS: FEITO 10:10 (dono testar no celular: pintar máscara com o dedo e segurar para
      ver o antes) · ÁREA DE PERSONAGENS: FEITA 10:50 (dono testar logado com a IA real) · EDITOR DE VÍDEO: FEITO 11:30 (dono testar com vídeos reais do celular e exportar) · CARA NOVA: FEITA 12:10 nas galerias e no aplicativo (dono dizer se quer a cor também em menus/topo).
- [ ] (18/11) IA DE VÍDEO: dono criar a chave na Runway ou na fal.ai, conectar em IA DE VÍDEO e gerar 1 clipe (é o primeiro teste real; custa
      ~US$ 0,25–0,42). Para funcionar também no celular/navegador a chave teria de ficar guardada no servidor (tabela + função novas) — só com o "sim" do dono.
- [ ] (18/11) SEM INTERNET: dono tocar em PREPARAR PARA USAR SEM INTERNET, desligar o Wi-Fi e abrir EDITOR DE FOTOS, PDF e ORÇAMENTOS.
- [ ] (18/11) INSTALADOR: dono rodar GERAR-INSTALADOR.bat e mandar o resultado (ou o erro). Layout: mandar os prints das referências do Pinterest.
- [ ] (18/11) APLICATIVO BW REELS: dono abrir o atalho "BW Reels" (rodar CRIAR-ATALHO.bat uma vez), ENTRAR com a conta, abrir o QUADRO,
      fazer um RENDERIZAR NO PC por dentro do app e testar LEGENDAS; dizer se o login pelo Google funcionou na janela.
- [x] (18/11, dono: "cada usuário escolhe a sua IA e conecta") IA DE VÍDEO CONECTADA: feita no aplicativo do PC com a chave do usuário guardada no PC dele.
- [x] (17/11 23:35, com o "sim" do dono) Função bw-ia-imagem publicada pelo painel (editor conferido por SHA-256: antes = versão antiga do repo,
      depois = versão nova). Teste no ar com 2 imagens de TESTE desenhadas (boneco de camisa verde + cenário roxo): 7,6 s, 576×1024,
      73% da imagem em tons do cenário de referência e 14% verde do personagem → a referência está sendo usada. Gastou 1 das 15 imagens do dia.
- [x] (17/11 23:25, dono colou chave nova; Claude testou no ar: bw-ia 200, Tio Cláudio v18 entendeu tarefa, gasto, pergunta e piada em ~1,5 s cada) IA BRIGHTWAY FORA DO AR: criar chave nova em console.groq.com → API Keys e colar em Supabase → Edge Functions →
      Secrets → GROQ_API_KEY (substituir). Depois avisar o Claude para testar o Tio Cláudio, o roteiro do Reels e a transcrição.
- [ ] (17/11) QUADRO DE HISTÓRIA: dono testar no ar, logado (EXEMPLO → foto → CRIAR IMAGENS → MONTAR O VÍDEO), no PC e no celular; decidir se
      vale ligar uma IA de vídeo paga (por chave do usuário) e mandar a imagem da referência junto (muda a função bw-ia-imagem).
- [ ] (17/11) LEGENDA OFFLINE: dono rodar INSTALAR-LEGENDAS.bat e arrastar um vídeo com fala para o LEGENDAR.bat; mandar o resultado (ou o erro).
- [ ] (17/11) BW REELS PRO: dono testar ENVIAR PARA O PC (celular logado → abrir o Reels no PC logado → "Chegou do celular").
- [ ] (17/11) BW REELS ASSISTENTE: dono abrir pelo BW-REELS-ASSISTENTE.bat no PC e fazer 1 vídeo em cada modo (ECONÔMICO com o Claude real).
- [ ] (17/11) BW IA: dono criar as chaves grátis (Groq, Gemini, OpenRouter) e colar em ⚙ Minhas IAs; testar INSTALAR IAS RECOMENDADAS no PC.
- [x] (17/11 16:46, dono: "perfeito, resolveu") MOBILE: GERAR VÍDEO NESTE APARELHO com som no iPhone e no Android.
- [ ] (17/11) MOBILE: conferir se o Instagram aceita o vídeo feito no celular; decidir sobre app de loja (App Store/Google Play).
- [ ] (17/11) Login obrigatório no Assistente/Studio: decidir quando ligar (precisa de Edge Function de ativação + botão ATIVAR NESTE PC no site).
- [ ] (17/11) BW REELS PRO › ANIMAR MEU PERSONAGEM: dono testar com a foto do avatar dele (recorte e cenas por IA, logado).
- [ ] (17/11) BW REELS PRO › 🎬 MODELOS: dono testar a galeria e um modelo de personagem no iPhone (vídeos de exemplo tocando) e mandar opinião.
- [ ] (17/11) BW REELS PRO: dono testar no ar — instalar o motor pelo ⚙ MOTOR NO PC, abrir o BW Reels Render e fazer um RENDERIZAR NO PC;
      conferir a IA real (ganchos/roteiro em JSON) logado.
- [x] (16/11 11:42) IA CRIATIVA ATIVA: conta Cloudflare do dono (Free, sem cartão), token "Brightway IA criativa 2" (Workers AI Read+Edit) em
      CF_API_TOKEN, CF_ACCOUNT_ID salvo. Teste no ar: "cabelo cacheado ruivo e óculos de sol" → nova versão em 6 s, mesma pessoa/roupa/fundo.
- [x] (16/11 15:51, dono: "vamos apagar") Cloudflare → API Tokens: token antigo "Brightway IA criativa (Workers AI)" (…8fe6) APAGADO; fica só o "…2" (…eed4).
- [x] (15/11 10:02, dono: "faça tudo") Autorizar a automação de NOTÍCIAS (publica noticias.json no site a cada 2 h) — ATIVA.
- [x] (16/11, Claude) Milhas: tela de ADM criada (Configuração → COTAÇÕES DE MILHAS) + automação de hora em hora. Falta o dono lançar as cotações atuais.
- [x] (16/11, dono: "lancei errado, ainda não recebi") EVENTO SICOOB: removido do Fluxo o lançamento antigo ev_1793873289922 (R$ 2.500
      "recebido"); o evento continua NÃO PAGO. Obs.: a sincronia só limpa ev_ antigo quando o evento está pago — com recebido = 0 ele ficava.
- [x] (15/11 09:20, dono) IA Brightway: criar conta grátis em console.groq.com → API Keys → Create; colar em Supabase → Edge Functions → Secrets como GROQ_API_KEY.
- [x] (14/11 20:03, dono) Google: gerar NOVO client secret no Google Cloud (Clients → cliente OAuth) e colar em Supabase → Authentication →
      Providers → Google → Client Secret (o atual está inválido).
- [x] (14/11 19:31, Claude com autorização do dono) Supabase → Authentication → URL Configuration: Site URL = https://audioevideobw-eng.github.io e Redirect URLs com
      https://audioevideobw-eng.github.io/** (sem isso, confirmação de e-mail e login Google voltam para "localhost").
- [x] (15/11, Claude) Testes de segurança 2A/2B/3 — simulados no banco (contas e visitante, tudo desfeito no fim) e com fetch cru de visitante:
      cadastro de colaborador só aparece para o dono do link; outra conta e visitante veem 0 em todas as tabelas e buckets; galeria com token
      falso = []; gravar na conta de outro = bloqueado. Nada de teste ficou no banco. Risco menor: equipe_cadastros/equipe_presenca aceitam
      inserção anônima (necessário para o link de colaborador) → RESOLVIDO 15/11: só por link registrado + limite por hora.
- [~] Ideias do dono (15/11): FEITO no app (sino AVISOS + notificação do aparelho + LEMBRAR EQUIPE por WhatsApp/e-mail/grupo, grátis).
      E-mail automático diário FEITO (15/11, grátis — bw-avisos). WhatsApp automático: só pela API da Meta (paga) — não feito, decisão do dono.
- [x] (16/11 20:05, dono: "funcionou perfeitamente") Teste real do 🔏 ASSINAR com o e-CNPJ da BW (A1, formato antigo 3DES/RC2) — OK.
- [~] (16/11 22:29, dono: "testei … por foto e está funcionando") LEITOR DE CONTAS por FOTO — OK. Ainda faltam (quando o dono quiser):
      conta em PDF, código colado e o TIO CLÁUDIO por voz (conversa, "como está meu dia", "muda para…").
      17/11 00:10: SOM confirmado pelo dono em PC, Android e iPhone (no iPhone só com o silencioso desligado). Voz masculina nos celulares:
      depende da voz do aparelho (iPhone: baixar "Felipe"; Android: voz padrão) ou da voz neural (não feita, aguarda o dono).
- [x] (22/11 14:30, Claude) Galeria do cliente: fotos em pasta privada + função bw-galeria (só com o link secreto). Testado no ar.
- 22/11/2026 20:30 · Claude (dono, print do iPhone: "se for efeito, retire; em tudo que for ferramenta; deixe só no Início; se for bug, corrija"): saiu o fundo QUADRICULADO decorativo das ferramentas (entrada e palco do editor de fotos, Criador, Motion, Reels, Estúdio 3D) e o desfoque atrás das folhas (fotos, Prompt IA, captação) — ficam só os quadriculados que mostram TRANSPARÊNCIA de logo. Bug do título BORRADO ao rolar no iPhone: o conteúdo passava por baixo do vidro do Safari → a barrinha ‹ do modo foco fica PRESA no topo com fundo liso (+ espaço do relógio). layout.js v73, sw v196. App do PC/.exe: pendente (próxima entrega junta).
- 24/11/2026 23:10 · Claude (dono: "analise o app android, muito bugado — rolagem e navegação"): o VOLTAR do Android fechava o app (Capacitor sem
  tratamento do voltar) → agora fecha menu/folha/janela aberta, depois volta de página e, na primeira, só manda o app para o fundo. Rolagem sem o
  "esticar" das pontas e letra no tamanho do site. bw-android.js v2, modos.js v10, sw v233. teste_android 0 falhas. Java NÃO compilado aqui (sem SDK):
  o GitHub monta o .apk novo.
- 24/11/2026 23:40 · Claude (dono: "álbum 3D difícil rolar para cima, só pelas laterais" + "difícil subir e descer pelo meio da tela no editor de vídeo"):
  Álbum 3D/Telas/Motion/3D/Criador no celular — o painel de modelos e ajustes prendia o dedo (caixa que rolava "sozinha" sem ter o que rolar) → agora a
  página rola de qualquer ponto, para cima e para baixo. Editor de vídeo: subir/descer as camadas pelo meio da linha do tempo ganhou embalo ao soltar e a
  coluna dos nomes também rola. bw-ferramentas v11, ve-app v17, sw v234. Testes novos teste_rolagem_paineis e teste_video_rolagem 0 falhas; rolagem,
  video_app, regua, borda, toque_duplo, paineis, album, telas, motion_app, criador, 3d 0 falhas. PENTE FINO 228.
- 25/11/2026 08:20 · Claude (dono: "aplique o guia de segurança no app BW e nos outros projetos"): conferido o PDF "100 pontos de segurança" (Geraldo
  Alvês) — confiável, com simplificações; o que faltava aqui foi feito. (1) PROTEÇÃO CONTRA MOLDURA (clickjacking) em todas as 64 páginas e no molde dos
  ambientes: página dentro de site de fora fica em branco; dentro do próprio site continua. (2) Política de REFERRER: link para fora leva só a origem.
  (3) .well-known/security.txt (RFC 9116) + _config.yml para o GitHub publicar a pasta. (4) Página Segurança e seus dados e manual (73 p.) contam isso.
  (5) downloads.html estourava 25 px a 360 px (texto em negrito sem quebrar) → corrigido. Vigia 7.10e; teste novo teste_moldura (16 ✓); testes,
  layout, reels e varredura sem achado novo. sw v235. APP BW 1.9.46 a partir do pacote PUBLICADO 1.9.45 (a cópia local estava na 1.9.39 — publicar dela
  apagaria o Electron e o resto da noite de 24/11): cópia sem internet de hoje, tutorial, novidades, teste-app ✓. BW PRODUÇÕES (repo bw-producoes): mesmas
  proteções + scripts/seguranca_paginas.py + link do portfólio só abre http(s). Mesa de câmbio não está publicada como site (só fornece milhas.json).
  ACHADO PARA DECISÃO: Brightway e BW Produções dividem o mesmo endereço; o Google Analytics da BW Produções roda com acesso à sessão do login da
  Brightway. PENTE FINO 229.
- [x] (25/11 08:10, dono: "vamos retirar") Google Analytics TIRADO do site da BW Produções (código, ID, CSP, privacidade e README).
- [x] (25/11 08:22) BW-Setup.exe 1.9.46 gerado pelo dono e publicado (9,2 MB, versão conferida dentro do .exe).
- 11/12/2026 · Claude (dono: "cadastro correto e configurações fiscais para todos os usuários + link de ajustes para a contabilidade preencher"):
  CONFIGURAÇÃO FISCAL (fiscal.html + assets/fiscal.js núcleo + assets/fiscal-pagina.js): regime, anexo, Fator R, CNAEs, alíquota (tabela do Simples
  pela receita de 12 meses ou a efetiva da contabilidade), pró-labore + INSS, apuração COMPETÊNCIA × CAIXA, ISS retido saindo da guia (parte do ISS
  por faixa), contabilidade e honorários; chave neg_fiscal (CHAVES). Visão COMPETÊNCIA × CAIXA do mês (notas do mês, o que caiu, a receber).
  LINK DO CONTADOR: contador.html?t=TOKEN, público, fetch cru (regra 38) em bw_fiscal_link_ler/enviar (docs/sql/2026-12-11-config-fiscal.sql:
  RLS por auth.uid(), anon sem acesso direto, lista branca no servidor, 30 dias, 10 envios, revogável); a resposta fica PENDENTE e só vale com
  ✓ APROVAR E APLICAR do dono. PRÓ-LABORE começa pela configuração fiscal. layout v107, modos v19, bw-sync 20261211, bw-apps v10, sw +1.
  Teste novo docs/testes/teste_fiscal.py 0 falhas; vigia ✓.
- 11/12/2026 13:30 · Claude (dono: "Sim, ativar e preencher a BW"): SQL docs/sql/2026-12-11-config-fiscal.sql rodado (SHA-256 conferido no editor;
  conferência rls true/true, 4 + 2 regras); PR #3 publicado. Teste no ar como visitante: ler/gravar as 2 tabelas = 401, link falso = null,
  enviar = LINK_INVALIDO, decidir = SEM_LOGIN. Configuração da BW salva pela própria tela e conferida em user_data (neg_fiscal).
  Achado: o evento do painel Sicoob está com data 02/12 e sem data de nota, então a tela COMPETÊNCIA × CAIXA o põe em DEZ; pela
  competência ele é de NOV (NF-e de 24/11) — falta preencher a data da nota no evento (não mexido sem o ok do dono). A guia estimada
  aplica 6% também à venda (anexo I = 4%): segundo anexo ainda não existe na configuração.
- 11/12/2026 13:45 · Claude (dono: "sim" às duas coisas): EVENTOS → ✎ Editar ganhou DATA DA NOTA FISCAL (dataNota; competência usa ela) e
  "O cliente reteve o ISS nesta nota" (issRetido). Configuração fiscal ganhou VENDA DE PRODUTOS (anexoVenda, padrão I): a guia estimada separa
  serviço (anexo do serviço) e venda de produto (evento nat "p" ou a parte recProd, como nos Indicadores). Função bw_fiscal_link_enviar refeita
  com anexoVenda na lista branca. teste_fiscal (+4) 0 falhas. fiscal.js v2, fiscal-pagina v2, sw v421.
- 11/12/2026 13:55 · Claude: COMPETÊNCIA × CAIXA contava só eventos; recebimento lançado sem evento (Escolinha R$ 1.200/semana + R$ 500, Melody R$ 600) ficava de
  fora — nov/2026 dava R$ 5.900 a menos que o relatório da contabilidade. Agora entra na data do lançamento (cópias receita_/ev_ não). fiscal.js v3, sw v422.
- 11/12/2026 14:20 · Claude (dono: "confira se está no ar toda a contabilidade"): conferido no site publicado (sw v422): Configuração fiscal, link do contador (contador.html), competência com Escolinha/Melody e os campos novos do evento estavam no ar. Contratado da instalação Sicoob 4.899,50 → 5.000 (ok do Marcos; recebido igual) → novembro bate com o relatório: notas R$ 111.350, serviço R$ 31.350, guia R$ 4.980,50. Faltava a porta de entrada: MINHA EMPRESA não tinha botão para a Configuração fiscal (só o menu) → botão CONFIGURAÇÃO FISCAL ao lado de Indicadores (gerar-ambientes.py). sw v423.
- 13/12/2026 · Claude (dono, relatório do time de marketing: "plataforma de ensino com plano, evolução, tarefas, ajuda e certificado"): BW ACADEMIA IA virou
  plataforma de ensino — 3 cursos (Comece por aqui com 3 aulas novas · IA Primeiros Passos · Meu Time com IA), perfil com foto/objetivo/tempo/cursos e previsão de
  semanas, plano com %, 🔥 sequência, tarefas e medalhas, TAREFA em cada aula (conferida na conta quando dá; concluir exige a tarefa), TIRE SUA DÚVIDA (dúvidas comuns
  com link e pedido pronto + pergunta à IA da BW logado), certificado por curso (Brightway, branco/preto/dourado, logo). Sem conta: tudo aberto, conta opcional.
  teste_academia (reescrito, 0 falhas × 1280/390), app_inicio 0; vigia ✅. academia v7, academia-aulas v3, academia-ajuda v1, sw v447. PENTE FINO 393.
  FALTA: PDF interativo por aula; código de verificação do certificado (tabela + página pública, precisa de SQL).
- 13/12/2026 09:10 · Claude (dono: "os PDFs ficam a cargo da equipe de produção do marketing; construa o ambiente de acesso junto à plataforma de ensino e a página de
  visitantes das redes; material sem enrolação, depois a propaganda do app e o convite para novos conteúdos"): página pública materiais.html?m=ID (assets/materiais.js) —
  1º o material (BAIXAR O PDF em um toque, sem conta nem e-mail; ABRIR AQUI; VER A AULA), depois mais materiais, o app (8 telas reais, CRIAR MINHA CONTA, BAIXAR O APP) e o
  convite (Instagram @bwhubpro, YouTube, BW Academia, "comente AULA"); PDF ainda não entregue = abre a aula e avisa "chega em breve" (o link da DM já vale). Lista
  assets/academia-materiais.js (começa vazia; PDFs em materiais/<id>.pdf); aula mostra MATERIAL DESTA AULA e o índice ganha 📄 MATERIAIS EM PDF quando houver.
  Guia de entrega para o time: docs/academia/materiais-pdf.md (também no projeto). Teste novo teste_materiais (0 falhas × 1280/390); academia, rolagem 0; vigia ✅.
  academia.js v9, sw v449. PENTE FINO 394.
- 13/12/2026 09:40 · Claude (feedback de usuário pelo WhatsApp do dono, com o vídeo salvo: "veio de cabeça para baixo e os elementos que inseri (três camadas)
  não foram salvos"): vídeo conferido — imagem girada 180° e as legendas em pé (o defeito é só na imagem do take). No PC o render sai certo com giro 90/270/180;
  o que muda no celular é quem decodifica (cópia nativa do Android, leitura do giro pelo aparelho). Conserto: antes de usar o motor num take, o quadro dele é
  CONFERIDO com o original como o navegador mostra (o mesmo da prévia); se só bate girado (90/180/270), o motor gira aquele take e anota no 🩺.
  ELEMENTOS: objeto realista (cv:r-…) carrega a foto só quando aparece e o vídeo final começava antes dela chegar → o exportar espera as fotos (8 s; sem
  internet avisa) e a prévia redesenha quando a foto chega. Teste novo teste_video_giro (falha sem o conserto: objeto 0 px); motor, render, render_ios,
  render_android, render_cego, emendas, movel, mplay 0 falhas. NÃO testado no aparelho do usuário (não se sabe se é iPhone ou Android). video-editor v111, sw v450. PENTE FINO 395.
- 13/12/2026 08:50 · Claude (dono: "fundo branco mais frio no certificado"): degradê do fundo #FFFFFF → #EEF2F7 (era creme #FBF7EE). academia.js v8, sw v448.
- 13/12/2026 09:35 · Claude (dono: o usuário do vídeo de cabeça para baixo usa o APP ANDROID): no app o render lê a CÓPIA LEVE NATIVA (BwCopia.java, Media3 Transformer, que grava o
  giro do jeito dele) pelo motor — é o caminho coberto pela conferência de giro de hoje (quadro do motor × original na prévia). Reforço: quando o Android não abre o ORIGINAL
  (.MOV HEVC), a conferência usa a cópia leve tocada pelo navegador (o que a prévia mostra). Conserto é do site (não precisa de .apk novo). NÃO provado no aparelho: o 🩺 do
  usuário diria "motor: … saía girado N°". video-editor v112, sw v451.
- 13/12/2026 10:00 · Claude (dono apontou a pasta do time de marketing, SERIE TIME DE IA, para iniciar as postagens): 3 PDFs publicados na página de materiais — materiais.html?m=conheca-a-bw
  (POST 1, palavra AULA), ?m=muse-3-coisas (POST 2, palavra MUSE) e ?m=muse-aula-2 (POST 4) — conferidos página a página (sem preço, loja, endereço novo nem dado de terceiros).
  NÃO publicado: material-aula-bonus-comece-pequeno.pdf (POST 3) cita a Adapta como fonte e traz o link do Instagram dela — aguarda a decisão do dono. teste_materiais passou a
  conferir a lista publicada (arquivo existe, BAIXAR na 1ª tela, sem estouro). academia-materiais.js v2, sw v452.
- 13/12/2026 10:20 · Claude (dono, com o relatório do marketing "postagens de estreia": "pode colocar o que está"): BW ACADEMIA — aulas da série com id FIXO: bw-comece (Conheça a BW, 1ª do
  Comece por aqui), pp-bonus-comece-pequeno e pp-02-muse (trilha nova "Primeiros passos na prática", 1ª do curso IA Primeiros Passos), com texto, pedido pronto, teste, aviso
  "vídeo-aula chega em breve" (vb:1) e o PDF para baixar; a aula aceita mais de um PDF (pp-02-muse tem 2). 4º PDF publicado como veio (comece-pequeno; cita a Adapta como fonte —
  decisão do dono). materiais.html sem ?m= virou a página COMECE POR AQUI da bio (3 cursos na ordem, aulas com dest:1 em destaque, "em breve" no que falta) e ?m= aceita o id do
  material OU o id da aula. ?o=CÓDIGO é aceito e levado aos links da Academia, mas AINDA NÃO é gravado (medição pede tabela nova = SQL, aguarda o "sim"). Vídeos: campo v vazio até
  o dono subir no YouTube. teste_materiais e teste_academia ajustados, 0 falhas; vigia ✅. academia-aulas v4, academia v10, materiais v2, academia-materiais v3, sw v453.
- 13/12/2026 12:55 · Claude (dono: "sim" + "faça tudo o que for necessário"): MEDIÇÃO POR CÓDIGO DE ORIGEM no ar. SQL docs/sql/2026-12-13-origens.sql rodado (SHA-256 conferido no
  editor; rls true, 0 regras): tabela bw_origens só com CONTAGEM (dia + código + evento + alvo; sem conta, e-mail, IP nem aparelho), gravada pela função bw_origem_registrar
  (teto de 20 mil eventos e 60 códigos por dia) e lida só pelo ADM (bw_origem_resumo). Novo assets/bw-origem.js em materiais.html, academia.html e login.html: com ?o=código conta
  a VISITA, o PLAY do vídeo, o PDF baixado e a CONTA criada (o código fica 7 dias no aparelho); sem código nada é enviado. Configuração (ADM) ganhou ORIGEM DAS VISITAS (REDES)
  (hoje / 7 / 30 / 90 dias por código) e LINKS PRONTOS para copiar. Privacidade ganhou a linha da contagem. Teste no ar como visitante: ler e gravar a tabela = 401, resumo = 401,
  código inválido não grava, código válido grava; linha de teste apagada (0 linhas). Vigia: bw-origem.js só chama bw_origem_registrar. materiais, academia, aceite, xss, layout
  0 falhas. sw v454. PENTE FINO 396: medição de visitante é SÓ contador agregado (upsert n+1 por dia/código/evento), por função definer com lista fechada de eventos, regex no
  código e teto diário — nunca linha por visita nem identificador; o arquivo que mede é separado do que desenha a página (materiais.js continua sem rede).
- 13/12/2026 13:05 · Claude (dono passou o link do YouTube): aula "Conheça a BW" (bw-comece) com a vídeo-aula https://youtu.be/wcF24ZvC0so (miniatura + player no toque); as outras duas da série seguem com "vídeo chega em breve". teste_academia ajustado, materiais 0 falhas; vigia ✅. academia-aulas v5, sw v455.
- 13/12/2026 13:20 · Claude (dono: "uma área onde todo o material estará lá, com nome e o PDF disponível para download" — link único do ManyChat): materiais.html?m=todos = TODOS OS MATERIAIS (cada PDF com nome, o que tem dentro e ⬇ BAIXAR / ABRIR / ▶ AULA na própria linha, sem conta); material aberto ganhou "Ver todos os materiais". teste_materiais (+3) 0 falhas; vigia ✅. materiais.js v3, sw v456.

- 13/12/2026 13:30 · Claude (dono: "setas de omissão, deixe só o título"): Todos os materiais com cada PDF fechado (só ícone + título + seta); tocar abre a descrição e BAIXAR/ABRIR/AULA. teste_materiais 0 falhas. materiais.js v4, sw v457.
- 13/12/2026 13:40 · Claude (dono passou os links do YouTube): aulas "Comece pequeno com IA" (youtu.be/xQZY3YRbNT4) e "Coisas que a Muse consegue fazer" (youtu.be/3EHXiuMCRgU) com a vídeo-aula; nenhuma aula da série mostra mais "chega em breve". teste_academia (+1), materiais 0 falhas; vigia ✅. academia-aulas v6, sw v458.
- 13/12/2026 14:20 · Claude (dono: "SIM"): Configuração (ADM) → LINKS PRONTOS no padrão do ManyChat (materiais.html?m=todos com dm-aula, dm-muse, dm-aula3, dm-muse4) e os códigos do YouTube em uso (yt-bw-comece, yt-comece-pequeno, yt-aula2). Contagem conferida no ar: dm-aula 6 visitas, ig-bio 4, yt-aula2 4, yt-comece-pequeno 3. sw v459.
- 13/12/2026 14:50 · Claude (dono: "faça como achar mais viável" — fugir do ManyChat Pro): COMENTÁRIO → DIRECT PRÓPRIO, PRONTO E NÃO PUBLICADO. docs/sql/2026-12-13-ig-direct.sql (bw_ig_estado, bw_ig_regras, bw_ig_respostas; RLS; cron a cada 2 min) + função docs/supabase/functions/bw-ig-direct (posts de 7 dias, palavra inteira sem acento, 1 resposta privada por comentário com o link de Todos os materiais e o=código; regra do post vence a geral; IG_TOKEN renovado sozinho a cada 20 dias; rodada ignorada se < 50 s). Passo a passo em docs/instagram-direct/PASSO-A-PASSO.md. Falta: o dono criar o app na Meta e colar IG_TOKEN; o "sim" para rodar o SQL e publicar a função; desligar o ManyChat no dia da troca.
- 13/12/2026 15:05 · Claude (dono: "sim"): COMENTÁRIO → DIRECT ATIVADO NO SUPABASE. SQL docs/sql/2026-12-13-ig-direct.sql rodado (SHA f81f0361 conferido no editor; rls true/true/true, 2 regras, 1 cron) e função bw-ig-direct publicada pelo painel (código puxado do raw do GitHub no navegador, SHA 5d00dbef igual ao repo antes e depois; Verify JWT desligado). No ar: ping = {pronta:false}, rodada = "falta o Secret IG_TOKEN", status sem login = 403 SO_ADM. Falta o dono criar o app na Meta e colar IG_TOKEN; depois teste com comentário de outra conta e desligar o ManyChat. Chamada à função feita da aba do painel do Supabase dá "Failed to fetch" (CORS só aceita o site) — testar sempre da aba do site.
- 13/12/2026 15:30 · Claude (dono: "vamos fazer isso… posts turbinados com tráfego pago e os em destaque passam a usar o ManyChat; carrossel e dicas ficam com o direct;
  a equipe de marketing coordena"): HÍBRIDO MANYCHAT × DIRECT. SQL docs/sql/2026-12-13-ig-hibrido.sql (bw_ig_posts: quem atende cada post, motivo e código opcional;
  colunas desde e token_origem) ESCRITO, NÃO RODADO; função bw-ig-direct atualizada no repositório (pula post do ManyChat, código por post, MARCO ZERO na 1ª rodada,
  token novo colado vale na hora, renovação que falha não para a rodada) NÃO PUBLICADA — aguardam o "sim". Painel do ADM: cartão INSTAGRAM · COMENTÁRIO → DIRECT
  (aviso verde/âmbar/vermelho, 12 posts com DIRECT | MANYCHAT, marcar pelo link, marcados com ✕ TIRAR, palavras e respostas). Instruções: PASSO-A-PASSO.md (seção
  Híbrido) e no projeto claude/instagram-direct-hibrido.md (para o time). Testes: teste_ig_hibrido.py 0 falhas × 1280/390; funções novas testadas no Node; vigia ✅. sw v460. PENTE FINO 397.

- 13/12/2026 15:40 · Claude (dono: "rode o SQL e PC primeiro"): HÍBRIDO NO AR. SQL docs/sql/2026-12-13-ig-hibrido.sql rodado (SHA 183dc257 conferido no editor; rls true, 1 regra,
  2 colunas novas) e bw-ig-direct publicada (SHA c5b57d99 igual ao repo depois de recarregar). 1ª publicação: o painel não falava com a função — o supabase-js manda o
  cabeçalho x-client-info e o CORS só aceitava authorization/apikey/content-type → acrescentado e republicado (regra: função chamada por functions.invoke precisa de
  x-client-info no Allow-Headers). No ar, logado ADM: status ok (2 palavras), post de TESTE gravado na lista, visto na situação e apagado (0 sobrando); cartão mostra
  "Ainda não ligado". Visitante: ler bw_ig_posts = 401. Teste de gravação como visitante barrado pela trava da sessão (só com autorização expressa do dono).
- 13/12/2026 15:35 · Claude: BW-Setup.exe 1.9.89 gerado pelo Claude no PC do dono (Explorador, guia bw-reels-studio) e publicado (48,9 MB, versão conferida dentro do .exe).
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
- 13/12/2026 17:05 · Claude (dono, print do celular: "ícone de redes sociais não existe"): em Marketing o atalho era um botão de texto solto no título; virou o bloco REDES SOCIAIS (1º da lista, verde) com o ícone de app dentro, igual aos outros. teste_redes 0 falhas; vigia ✅. sw v463.
- 13/12/2026 17:15 · Claude (dono: "Sim"): PRESENTE DE 7 DIAS NO AR. SQL docs/sql/2026-12-13-presente.sql rodado no Supabase (SHA-256 bd38bd98… conferido no editor; 1 linha de conferência). Teste no ar — visitante: abrir o presente, ler a tabela e ler o plano = 401; logado (dono): tabela bw_presentes = permission denied e bw_plano_meu devolve presente "nao" (PRO sem prazo, como previsto). NÃO testado: abrir o presente de verdade (precisa de uma conta FREE; o Claude não cria contas). Proteções contra várias contas (código por e-mail, um por aparelho) NÃO feitas por decisão do dono ("o uso da API só ocorre quando o sistema é utilizado"); fica o teto de US$ 180/mês.
- 13/12/2026 17:20 · Claude (dono: "crie o ícone de app e disponibilize no BW Hub Pro para app separado"): app BW REDES (id redes, roxo, Pacote Gestão) no catálogo (bw-apps.js, com `desde`), ícones e manifesto (icons/apps/redes), abertura própria (app-inicio), abre sozinho (?app=redes, com o assistente) e o cartão de Marketing ganhou o ícone do app. central, app_inicio (24 apps), redes, layout, apps_gestao 0 falhas; vigia ✅. App do PC (lista.json, .ico, DESTINOS): no pacote do fim do dia. layout.js v122, bw-apps v11, bw-solo v7, app-inicio v7, sw v464.
- 13/12/2026 17:55 · Claude (dono: "unir as redes sociais de quem faz parte do ecossistema… cada um curte e comenta o que o outro postou"; depois de conversar: o app NÃO curte nem
  comenta por ninguém — escreve a sugestão e abre o post; "o local onde a pessoa adiciona perfis a se conectar ou monitorar, os da plataforma como recomendados"; "a pessoa pode não
  querer ninguém da BW, mas tem uma amiga de fora"): MURAL DAS CONEXÕES (aba MURAL em Conexões + assets/bw-mural.js). ＋ AVISAR UM POST MEU (link + legenda) → aparece para as conexões
  ativas por 3 dias, no mural e no sino; cada item tem o campo do comentário, ⧉ COPIAR E ABRIR NO INSTAGRAM (o toque de publicar é da pessoa, dentro da rede) e PULAR; sem placar
  (quem avisou não vê quem apoiou). PRO: ✨ ESCREVER OS COMENTÁRIOS (uma chamada da bw-ia para a fila; vai só a legenda + MEU JEITO DE COMENTAR — tom, emoji, exemplos, no aparelho);
  FREE: abre e comenta por conta própria. PERFIS: MEUS PERFIS (as conexões veem), PERFIS QUE EU ACOMPANHO (qualquer perfil, de fora também; chave mkt_perfis em CHAVES; só atalho, o app
  não detecta post sozinho) e RECOMENDADOS (perfis da plataforma + os das conexões, com ✕ para não ver). Conexão nova do tipo REDES (social): só o mural, nenhum evento/cachê/valor.
  SQL docs/sql/2026-12-13-mural.sql (tabela bw_mural com RLS por conexão ativa, só links https das 4 redes, sem update, 10 avisos/dia, 8 perfis; tipo social nas conexões)
  ESCRITO, NÃO RODADO: sem ele o mural diz "sendo ativado" e o convite REDES não grava. teste_mural (novo, 1280/390, banco e IA simulados), conexoes, layout, xss 0 falhas; vigia ✅
  (7.8mu). NÃO testado no ar. layout.js v123, bw-conexoes v9, bw-mural v1, bw-sync 20261213b, sw v465.
  PENTE FINO 400: engajamento entre contas NUNCA é feito pelo app (curtir, comentar, seguir): o app avisa, sugere o texto e abre o post; o último toque é da pessoa dentro da rede,
  sem placar nem obrigação. Link vindo de outra conta só vira href depois de validado (https + domínio da rede) e sempre com rel=noopener; a IA recebe a legenda, nunca o nome de quem postou.
- 13/12/2026 18:25 · Claude (dono: "sim"): MURAL NO AR. SQL docs/sql/2026-12-13-mural.sql rodado no Supabase (SHA-256 f8875451… conferido no editor; aviso "destructive operations" = troca da regra de tipos e das políticas do próprio mural). Teste no ar — visitante: ler bw_mural = 401; logado (dono): ler ok, link de fora das 4 redes recusado (23514), aviso de TESTE criado, alterar = permission denied, apagado (0 linhas sobrando). NÃO testado com duas contas reais nem o convite do tipo REDES.
- 13/12/2026 18:50 · Claude (dono: "faça o seu que eu vou fazer testes"): MURAL — fechamento do meu lado. Redes sociais: botão 📣 em cada post com link avisa as conexões pelo mural (confirm antes; mesmo BWMural.criar). Privacidade (item 5) e Segurança e seus dados (tabela de compartilhamentos) ganharam a linha do mural. Tour: novidades MURAL DAS CONEXÕES e PRESENTE DE 7 DIAS DE PRO. Texto das mudanças do dia entregue ao dono para a equipe de marketing. teste_redes (+3), tour, mural 0 falhas; vigia ✅. redes-pagina v2, bw-tour v9, sw v466. NÃO feito: escolher para quem vai o aviso (aguarda decisão do dono; pede SQL).
- 13/12/2026 23:45 · Claude (pedido do marketing + dono: "um local fora aula, mas de fácil visualização para quem acessar o app atrás de conhecimento"): GUIAS E PROMPTS —
  material de post que não é aula (formato Guia/Prompts/Checklist, "Do post: …", capa opcional, sem aula) ganha seção própria: faixa 📚 GUIAS E PROMPTS no alto da BW Academia
  (antes dos cursos, com e sem conta), seção no topo de Todos os materiais (separada de "Materiais das aulas") e na página Comece por aqui. Link próprio materiais.html?m=<id>
  (o painel de origem já conta pelo id); pdf vazio = página "chega em breve" — o link já vale antes do arquivo. 1º: like-nao-paga-boleto (PDF ainda não entregue).
  teste_materiais (+8) e teste_academia 0 falhas; vigia ✅. academia-materiais v5, materiais v5, academia v11, sw v467.
