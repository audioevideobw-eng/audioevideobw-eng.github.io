# Sincronia, dados do usuário e contas (bw-sync, user_data, números, datas)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Todos os dados das ferramentas de gestão vivem em user_data (uma linha por chave por conta) e passam pelo assets/bw-sync.js, que junta listas por id entre aparelhos. Aqui estão as regras para gravar sem apagar o que outro aparelho fez, ler números e datas do jeito certo e não deixar cópias derivadas divergirem da origem.

**Arquivos principais:** assets/bw-sync.js, assets/modos.js (__bwNum, __bwFluxoPJ), tabela user_data

## Regras e erros já vividos nesta área (56)

1. Salvar → recarregar → o item continua lá E chegou na nuvem (`user_data`). Lista colapsável abre sozinha ao adicionar (auto).
3. Apagar algo que gerou itens (fixo → contas/lançamentos) apaga também os futuros gerados (auto).
4. Nada de upsert da lista inteira; bw-sync.js carregado depois do supabase-js e antes do bundle (auto).
5. Chave nova de dados do usuário → entra em `CHAVES` do bw-sync.js.
5b. Sair e entrar de novo (e-mail ↔ Google, mesma conta) → os dados continuam na tela.
17. Contratos, NF-e e comprovantes vão para o bucket PRIVADO `eventos-docs` e abrem por link temporário (`BWSync.urlSegura`) (auto).
21. PAINEL FINANCEIRO lê os lançamentos nativos (neg_fluxo + neg_eventos), conta só o realizado (data ≤ hoje, sem cachê "pendente");
    BAIXAR/ENVIAR PLANILHA (Excel) mostra resumo antes de gravar, ignora linhas automáticas (cache_/gasto_/receita_/fixo_/ev_) e grava com antesDeSalvar (auto).
    Tabelas fin_* têm coluna dono (RLS por auth.uid()); a planilha Google é SÓ DO ADM (decisão do dono, 14/11): fin_gerar_chave exige is_bw_admin()
    e o seletor PLATAFORMA/PLANILHA GOOGLE só aparece para o ADM. Usuários comuns usam só a plataforma + BAIXAR/ENVIAR PLANILHA.
22. Planilha só entra pelo PAINEL FINANCEIRO (ENVIAR PLANILHA). Nenhuma outra página tem envio de CSV/XLSX nem caixa de
    "planilha conectada" ou botão manual "Sincronizar com a conta" (a sincronia é automática) (auto). Exceção: PAINEL DE INVESTIMENTOS (mesmo sistema).
23. PAINEL DE INVESTIMENTOS (investimentos-painel.html): chave inv_lancamentos (em CHAVES do bw-sync); abas por tipo; moedas e milhas avaliadas ao vivo
    (open.er-api + milhas.json); BAIXAR/ENVIAR PLANILHA com resumo; exemplo só na tela. As Recomendações leem a carteira de moedas/milhas daqui.
27. AVISOS (layout.js): o sino lê só dados do aparelho (já sincronizados) e nunca envia nada sozinho; link de presença do LEMBRAR EQUIPE
    passa por BWSync.registrarAgora (regra 26).
26. Link público (cadastro de colaborador/cliente, presença) só aparece DEPOIS de BWSync.registrarAgora confirmar no servidor;
    o banco recusa link/evento não registrado (LINK_INVALIDO). Nunca gerar link só no aparelho.
29. Data de "hoje" em código novo = data LOCAL (getFullYear/getMonth/getDate); `toISOString()` vira o dia seguinte depois das 21h.
31. Módulo que existe em mais de uma página (ex.: modules/equipe) é copiado IGUAL em todas; nunca esconder um contêiner que tem
    dentro o que deve aparecer (esconder os irmãos); regex com palavra acentuada não usa `\b`.
32. Carimbo com hora (`new Date().toISOString()`, ex.: histórico de conversa) é UTC: para MOSTRAR ou comparar o dia use o dia LOCAL
    (`BWCRM.diaLocal`) — uma conversa às 21h45 aparecia como do dia seguinte e o agente achava que o contato tinha falado "amanhã".
33. Dado novo do usuário (ex.: mkt_leads, mkt_modelos, mkt_redes, mkt_config) → entra em CHAVES do bw-sync E no vigia (7.8a).
    Editor de fotos (fotos.html) nunca envia fotos para a nuvem (vigia 7.8a).
36. Concluir na AGENDA: tarefa → feitos da tarefa; conta da casa → c3 "Sim"; retorno do CRM → prox.feito; evento/montagem/fixo/cachê →
    agenda_feitos (em CHAVES). Quem mostra avisos (sino, agente do CRM) ignora o que foi concluído.
38. Página pública que só envia (pedido.html) usa fetch cru no /rest/v1 com a chave publishable (sem supabase-js nem bw-sync);
    o dono e as regras vêm do gatilho no banco (bw_dono_pedido), nunca do navegador.
40. Editor de fotos: kit MINHA MARCA só no IndexedDB do aparelho (exporta/importa .json); assets/fotos.js nunca usa fetch/upload/
    BWSync (vigia 7.8a confere fotos.html + assets/fotos.js).
42. Toda função que redesenha uma lista colapsável chama ligarColapsaveis(box) no fim — senão, depois de salvar, a lista fecha e parece
    que não salvou. A sincronia ao abrir redesenha a página (~1 s): no teste, espere a página assentar antes de digitar.
56. Valor em R$ do toLocaleString vem com espaço INSEPARÁVEL ("R$\u00a01.950,00"): teste compara depois de trocar \xa0 por espaço.
60. CERTIFICADO DIGITAL (assets/bw-assinar.js): o .pfx e a senha NUNCA saem do aparelho (sem fetch/upload/supabase/BWSync/localStorage no
    módulo — vigia); senha em type=password, limpa depois de cada tentativa e nunca guardada; "lembrar" guarda só o ARQUIVO no IndexedDB
    bw_cert (opt-in, ESQUECER apaga). Os A1 da ICP-Brasil vêm no formato ANTIGO (chave 3DES + certificados RC2-40): WebCrypto não abre,
    por isso node-forge. Teste SEMPRE com certificado de TESTE criado na hora (nunca o do dono) e valide com pdfsig ("Signature is Valid").
    O Claude não digita senha de certificado: o dono digita (auto: teste_assinatura.py).
63. AGENTE (assets/bw-agente.js, carregado pelo layout.js em todas as páginas menos as públicas): nada é gravado sem ✓ LANÇAR (a não ser
    "lançar sem perguntar" ligado pela pessoa); grava pelos formatos das páginas (casa_orcamento c0–c4, casa_contas c0–c3, neg_fluxo c0–c3,
    agenda_tarefas, neg_eventos[].gastos) com antesDeSalvar; a IA recebe só a frase + data + nomes de eventos; "quanto gastei" é calculado
    no aparelho. Fala com número de hora ("às 10") NÃO é valor; sem valor dito = cartão para completar, nunca grava 0 (auto: teste_agente_leitor.py).
84. BW REELS PRO — projetos na CONTA (chave reels_projetos, em CHAVES + vigia): vai só o roteiro/textos; mídias, trilhas e personagens
    próprios continuam no IndexedDB do aparelho (avisar ao enviar para o PC). Junta por id com o `atualizado` mais novo; apagar em outro
    aparelho só apaga aqui o que tem `naConta` e nunca o reel aberto. Fila celular → PC = campo `paraPC` no próprio projeto (sem tabela nova).
    Função que depende de serviço ainda não aprovado (Google Drive/Dropbox) aparece DESLIGADA com "disponível em breve", nunca como botão que falha.
99. Dado com SITUAÇÃO que vários lugares leem (cachê: neg_equipe_pagamentos → gasto pag_<id> do evento → linha cache_<id> do fluxo): quem muda a
    situação refaz os TRÊS na mesma ação (pagarCache → cacheNoEvento → espelharEventos) e a lista mostra o item UMA vez (a origem), nunca as
    cópias derivadas. Botão que abre o Tio Cláudio de outra página usa BWAgente.abrir(false): abrir já escutando derruba o navegador de teste.
100. EVENTO DE VÁRIOS DIAS: `dataFim` (último dia; vazio = um dia; ignorado se não for depois de `data`). Quem lista eventos por dia (agenda do
     Início, agenda de EVENTOS, sino, Tio Cláudio) percorre de data a dataFim; na agenda a CHAVE é a mesma em todos os dias (ev|id|dia): concluir
     uma vez conclui o evento, e PENDENTES mostra uma linha só. "Hoje" em comparação de datas = data LOCAL (o cartão de EVENTOS usava toISOString).
103. IMAGEM DA IA RECUSADA ("filtro" / "flagged" da Cloudflare) acontece até com pedido inocente: em lote, se a imagem de FRENTE (a base) falhar, pare os
     ângulos desse personagem (sem a base eles saem como pessoas diferentes) e tente outra descrição. Upload no bucket "trends" com upsert:true dá
     "row-level security" (falta regra de update): use upsert:false.
114. Desfazer com histórico que espera (debounce): o desfazer grava ANTES o passo pendente (Telas em 20/11, Motion de novo no mesmo dia —
     toda cópia desse padrão precisa do mesmo conserto). Laço de requestAnimationFrame: o 1º carimbo pode vir MENOR que performance.now() →
     tempo negativo; o motor aceita t < 0 sem quebrar.
173. FOTO DE EVENTO É PRIVADA (22/11): bucket eventos-midia NÃO é público (docs/sql/2026-11-22-fotos-privadas.sql). O dono abre por link
     temporário (BWSync.urlSegura entende o endereço público antigo dos dois buckets — dado antigo continua valendo como "nome"); o cliente só
     pela Edge Function bw-galeria (token de bw_galerias → links de 1 h, só a pasta do evento, Verify JWT desligado). Pasta sem registro em
     bw_eventos não assina nem para o dono (bw_evento_meu): teste registra o evento com BWSync.registrarAgora e apaga a linha no SQL depois.
     Script comum (bw-sync.js) sempre com ?v= em TODAS as páginas: sem ele o navegador ficou com a versão velha 10 min depois de publicar (auto: vigia 7.7b).
174. Número vindo de lista do usuário: só tratar ponto como milhar quando houver VÍRGULA ("3.500,00"); número que já é number fica como está —
     `String(v).replace(/\./g,'')` transformou 3.5 em 35 e o gráfico do painel ganhou um pico falso (visto na folha de quadros, não no teste).
     Campo novo no editor de cena entra TAMBÉM na lista de ouvintes de input/change (o teste pegou "trocar o comando" sem efeito).
178. OBJETOS REALISTAS (convite): desenho em código sempre fica "ilustração" — realismo = foto de estúdio criada pela IA da plataforma (conta ADM, modo
     pers, "isolated on plain pure white/black background", sem marca), fundo tirado NO NAVEGADOR (cor da borda + flood fill + borda des-misturada) e
     uma 2ª passada para sombra clara de chão e miolos fechados (alianças); fundo BRANCO para objeto escuro, PRETO para objeto branco/cromado (bolo,
     globo). Fica em trends/objetos/ (upsert:false, regra 103: versão nova = pasta nova). Imagem de fora no canvas = crossOrigin "anonymous" (senão o
     vídeo "suja"); antes de gerar o vídeo, esperar BWConviteAnim.pronto(); a prévia e as miniaturas se refazem no evento bw-conv-img. Vigia 7.8j: o
     arquivo só pode LER dessa pasta. Pacotes de terceiros no Drive do dono (templates de After Effects, fontes de outros autores, programas .rar)
     NÃO entram na plataforma: licença é de quem comprou, não para redistribuir a todos os usuários — fazer o equivalente próprio.
191. EDITOR DE FOTOS NO DEDO (dono, 22/11: "a foto está estática"): o toque mexe em TUDO em qualquer aba — um dedo arrasta o item que está POR CIMA
     (itensDe ao contrário, pulando os escondidos), dois dedos esticam (e giram, nas camadas) o item que o 1º dedo pegou ou dão zoom na foto, segurar
     0,5 s parado abre as OPÇÕES (frente, subir, descer, trás, maior, menor, espelhar, duplicar, esconder, editar, excluir; na foto: corte, antes e
     depois, substituir, desfazer). Ouvir o PALCO inteiro, não só o canvas: o 2º dedo cai fora da foto. O "segurar para ver o antes" saiu (fica no
     botão ANTES). Teste: toque pelo CDP com 1 e 2 dedos (teste_fotos.py, seção iPhone).
240. MODO DIRETOR (assets/reels-diretor.js; ideia do dono depois de analisar o "vibe directing" do OpenArt Director — só a ideia, nada da interface deles):
     módulo novo de uma ferramenta que já existe fala com ela por uma API exposta (window.BWQuadroDir: estado, trocar, historia, ia, tirarImagem,
     criarImagens, abrirMontar) — nunca reimplementa o quadro nem chama a IA por conta própria (vigia: sem fetch/https/BWSync no arquivo). Aprovar por
     etapa: roteiro editável ANTES de virar blocos; trocar o quadro atual pede confirm(). PEDIR MUDANÇA = a IA devolve só as cenas que mudam ({n,…});
     só elas ganham `mudou` e perdem a imagem "-ia" (CRIAR IMAGENS já pula quem tem imagem, então refaz só essas); editar o bloco à mão ou criar a
     imagem nova tira o selo. Sem conta ou IA fora: roteiro base pelas batidas do tipo de vídeo + o motivo na tela (regra 86). Teste da grade: conta o
     tamanho pelo código (3 × 360 + 4 × 6 = 1104), não de cabeça (auto: docs/testes/teste_diretor.py).
255. GIRAR E VIRAR EM TODA FERRAMENTA (dono, 28/11: "rotação, virar verticalmente como espelho, rotação livre com os dedos, girar anti-horário e
     horário 90 e 180"): bloco comum assets/bw-girar.js (BWGirar.html + BWGirar.ao: ⟲ 90° ⟳ 90° ↻ 180° ⇋ ⇅ ↺ 0° + barra −180…180; valor {r,h,v} que
     cada ferramenta guarda nos campos dela) e BWGirar.dedos (dois dedos giram, encaixa em 0/90/180 a ±4°; quem já tem pinça põe o giro DENTRO da
     pinça dela: fotos, vídeo, colagem). O registro é por id e o clique é delegado no document — vale depois de o painel ser redesenhado por innerHTML.
     Foto que precisa continuar COBRINDO o lugar: o giro vira 90°·n (troca largura/altura) + resto, e o resto aumenta o zoom por |cos|+|sin|·proporção
     (fotos f.rot+f.incl, colagem, telas). Alças (BWLivre) recebem giro() e o centro anda por info.dcx/dcy. Teste no PIXEL com foto metade vermelha/
     metade azul e faixa verde de lado (docs/testes/teste_girar.py; vigia 7.8s). Testes que contavam abas/botões antigos atualizados no mesmo commit.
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
263. BW CENTRAL (decisão do dono, 29/11: "como a Creative Cloud"): o BW APP é o COMBO com tudo e cada ferramenta é um app separado. Catálogo
     ÚNICO em assets/bw-apps.js (app novo = UMA linha em APPS: id, nome, o que faz, cor, páginas, ícone; ícones e manifestos por
     docs/automacoes/icones-apps.py). Instalar/desinstalar só mostra/esconde (menu, galerias, página com "＋ INSTALAR" na hora) — nada é baixado e
     NENHUM dado é apagado; a lista vai NA CONTA (apps_inst em CHAVES); sem lista salva = combo completo (ninguém perde ferramenta). Ícone próprio:
     no PC, atalho .lnk na Área de Trabalho e no menu Iniciar (pasta BW) pela ponte appAtalho (o site manda só o id; nome, ícone e página vêm da
     lista LOCAL app/apps/lista.json; valores ao PowerShell por variável de ambiente) abrindo BW.exe --bw-app=ID numa janela com o ícone do app;
     no navegador/celular, bwapp.html?a=ID com manifesto próprio (id e start_url próprios) — aberto pelo ícone vai direto ao app. Ponte do PC
     devolve {ok, valor}: o resultado da ação está em valor (a Central lia r.erro e perdia a mensagem). Janela com fundo próprio (folha da Central,
     portão) fixa a cor dos botões: no modo PRETO E BRANCO o .bw-btn.pri sumia sobre o fundo escuro (auto: vigia 7.8v, docs/testes/teste_central.py).
269. UMA LEITURA DE NÚMERO (dono, 29/11: "números dos lançamentos errados"): toda tela de dinheiro lê valor por window.__bwNum (modos.js, no <head> de
     todas): "1.500,00" e "1.500" = 1500, "129.9" = 129,9. As páginas antigas faziam parseFloat(x.replace(",", ".")) e liam "1.500,00" como 1,5 — o mesmo
     lançamento dava um número em cada tela. Código novo NUNCA usa parseFloat direto em valor digitado/gravado. INVESTIMENTOS: "O valor é" Total ou Por unidade
     (× quantidade, com a conta na tela); ✎ altera no lugar; resgate com quantidade tira o CUSTO MÉDIO (lucro vira realizado) e aplicação depois do último
     "Saldo atual" entra no valor de hoje. FIXO novo gera os 6 PRÓXIMOS (o mês que já passou não conta) (auto: docs/testes/teste_numeros.py).
271. INDICADORES DA EMPRESA (indicadores.html + assets/indicadores.js; dono, 29/11: "ponto de equilíbrio, lucro, custo fixo e variável… cruzar serviços,
     margens e importância… deixar claro no que apostar ou melhorar… marketing e cursos como investimento"): só LÊ o que já existe (nenhuma chave nova);
     as contas ficam em calcular(dados, período, hoje), PURA e testada contra conta feita à mão. Evento = serviço vendido (faturamento = contratado, ou o
     recebido se não houver); custo variável = gastos do evento + cachê ainda não pago; custo fixo = neg_fixos (anual ÷ 12) × meses + saídas manuais do fluxo;
     espelhos (receita_/gasto_/cache_/ev_) nunca contam duas vezes; marketing e conhecimento saem das saídas pela palavra da descrição (RE_MKT/RE_SABER).
     Importância = curva ABC; a MESMA régua (A) decide o veredito e a divisória da matriz (o gráfico e a tabela não podem discordar — achado na folha).
     Sem eventos = EXEMPLO só na tela. Texto de recomendação diz o número e a ação ("subir uns 21% ≈ R$ 6.675") (auto: docs/testes/teste_indicadores.py).
273. ESPELHO VELHO NO FLUXO (29/11, conferência com os dados do dono): COOP MIX e Bernoulli estavam com 3.600 e 2.500 no EVENTO, mas o espelho
     receita_ do fluxo continuava com 36.000 e 12.000 (valor digitado errado e corrigido depois no EDITAR do evento, que salvava sem refazer o espelho)
     → o Painel PJ mostrava R$ 75.100 em vez de R$ 29.150. Agora: salvarEventos sempre refaz o espelho, LANÇAMENTOS refaz ao abrir e o Painel usa o
     recebido do EVENTO para as linhas receita_. Quem soma receita de evento lê o EVENTO, nunca a cópia no fluxo. INDICADORES: saída manual de
     combustível/alimentação/hospedagem/frete/imposto é custo VARIÁVEL (RE_VAR); cachê de evento excluído continua custo; evento realizado sem
     valor contratado vira aviso e serviço "SEM VALOR" (não "prejuízo").
275. TODA TELA QUE SOMA abre SOZINHA com os mesmos números: Minha empresa, Painel PJ e a agenda só viam recebido/gastos/cachês de evento DEPOIS de
     alguém abrir os LANÇAMENTOS (que gravam as cópias receita_/gasto_/cache_ no fluxo). Agora as três montam as cópias na hora pela ORIGEM com
     window.__bwFluxoPJ (modos.js, mesma regra de ids do espelharEventos) e ignoram cópia sem origem. Teste = abrir CADA tela com localStorage limpo
     + os dados semeados, nunca uma depois da outra (docs/testes/teste_conferencia_pj.py: conta feita à mão de TODOS os tipos de lançamento PJ).
     Sobras de parseFloat em valor gravado (o recebido "6.000" virava R$ 6,00 na lista; cachê "500" somado como texto no PDF/equipe; valor digitado na
     agenda) → __bwNum/num (regra 269). INDICADORES: custo fixo do período = linhas fixo_ que de fato venceram no período (antes "fixo × meses" contava
     6 aluguéis para um fixo criado no mês); o cartão do lucro diz o resultado NO CAIXA e de onde vem a diferença (a receber, cachês a pagar).
     INVESTIMENTOS (dono: "4 cotas e aparece um valor menor"): com quantidade, o padrão é POR UNIDADE (Milhas e Moedas continuam Total); lançamento grava
     modo + vu; coluna Preço médio; lançamento antigo sem modo e com quantidade > 1 → aviso com DOIS botões (por unidade / é o total) — nada muda sem o toque.
284. APP NOVO NO CATÁLOGO (bw-apps.js) entra instalado também para quem já salvou a lista de apps: campo `desde` (carimbo do lançamento) —
     instalados() acrescenta o app se a lista salva é mais antiga; desinstalar depois grava a lista nova e ele fica fora. Sem isso, a novidade
     só apareceria em DISPONÍVEIS no BW Hub Pro. BW ACADEMIA IA: aulas só como dados (assets/academia-aulas.js), progresso na conta
     (acad_progresso em CHAVES), certificado PNG feito no aparelho, nenhuma IA chamada (vigia 7.8y). Conteúdo novo de curso = conferido contra o que
     os apps fazem de verdade (o rascunho do MAESTRO dizia que mensagens "saem sozinhas", que o BW PROMPT melhora pedidos e que o assistente resume
     áudio — nada disso existe).
293. BACKUP E RESTAURAÇÃO (01/12, dono: "backup automático"): tabela public.bw_backup (RLS sem regra; só funções definer) + cron bw-backup-diario
     (06:30 UTC; 30 dias + dia 1 de cada mês por 12 meses) + bw_backup_lista/bw_backup_restaurar (só os dados de auth.uid(); guarda a cópia "antes").
     ARMADILHA: a sincronia MESCLA listas por id e reaplica lápides — restaurar só a nuvem não adianta, os aparelhos juntam de volta. Por isso
     BWSync.restaurarBackup grava o carimbo `__restauro` (linha em user_data, fora de CHAVES) e todo aparelho que ainda não viu o carimbo
     (bwsync_restauro_v1 por conta) LARGA a cópia local das CHAVES + a meta antes de sincronizar. Backup só vale depois de RESTAURAR de verdade:
     teste no banco real num bloco `do $$ … raise exception 'TESTE_DESFEITO …' $$` (estraga, restaura, compara com jsonb e desfaz tudo sozinho).
     O editor SQL do Supabase pede confirmação ("destructive operations") → botão Run query. Limite de tipo nas pastas: teste de envio como
     visitante precisa mandar um tipo ACEITO (PNG), senão o "recusado" é só o filtro de tipo e não prova a RLS (auto: docs/testes/teste_backups.py).
315. TAKE DIVIDIDO = MESMO PLAYER (relatório do iPhone v75): pedaços colados do MESMO arquivo (mesmo ponto, mesma velocidade, sem transição) não trocam de
     player no play — o que já toca passa para o pedaço seguinte (passar/contDe/sucDe em sincronizar); o take que acabou é visto ANTES do seguinte no laço,
     então a passagem acontece no lado de quem acabou (senão ele era pausado primeiro). 0 play, 0 pausa, 0 pulo na emenda (teste_video_continua.py).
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
415. DADOS DE RECEBIMENTO (MEU CNPJ, 16/12): chave Pix e conta bancária ficam NA CONTA (neg_cnpj, em CHAVES), nunca no código nem em exemplo com dado real — teste e
     captura usam a "Produtora Exemplo" (CNPJ fictício 11.222.333/0001-81). Nada sai sozinho: a mensagem é montada no aparelho e vai pelo toque (wa.me / compartilhar / copiar).
     Documento digitado (CNPJ/CPF) é conferido pelos dígitos antes de virar chave Pix. Pix copia e cola = BR Code com CRC16 (caso conhecido "123456789" → 29B1).
     LEITOR DE DOCUMENTO EM GRADE (cartão CNPJ): rótulo em cima e valor embaixo NA MESMA COLUNA — parar só em rótulo da mesma coluna (|x| < 12), porque há rótulos soltos
     no meio da linha seguinte (o "COMPROVANTE…" ficava entre o rótulo e o número); normalizar o rótulo ANTES de tirar parênteses e barra; valor "********" = vazio.
420. IMAGEM VIRADA PELO APARELHO (17/12, dono no app Android, com o vídeo exportado: takes do WhatsApp e da câmera saíam de CABEÇA PARA BAIXO e espelhados no render, e "viravam" parados
     na prévia): em alguns Android o quadro do decodificador da placa sai VIRADO NA VERTICAL ao ser convertido (createImageBitmap com redução / drawImage). Virada na vertical NÃO é giro de 180° —
     a conferência de 13/12 (regra 395) só testava giros e não via. Duas redes: (a) no motor (ve-motor-worker.js conferirVirado), o 1º quadro com imagem de cada mídia é comparado com os PIXELS
     LIDOS direto (VideoFrame.copyTo, plano Y) e cada jeito de converter que sair virado passa a ser desvirado (e o quadro deixa de ir inteiro para a página); (b) onde o aparelho não deixa ler os
     pixels, a conferência da página (quadro do motor × <video>) testa as 8 posições (4 giros × virado) e o girarQ desvira. Só age com prova; anota no 🩺. Quem compara imagem para achar
     orientação testa SEMPRE giro E espelho; imagem de teste sem simetria e com LUMA diferente em cada parte (vermelho e verde têm a mesma luma: o teste não via nada)
     (auto: docs/testes/teste_video_virado.py, com o defeito imitado dentro do Worker).
382. lançamento RECORRENTE é renovado por janela que anda com a data de hoje ("os N próximos"), nunca "N a partir do mês inicial"; a regra mora num arquivo só, carregado em toda página logada, e as telas delegam a ela. Função que grava dado da conta NÃO vai no modos.js (o vigia 7.8d recusa): vai no bw-sync.js. Laço que anda mês a mês desde o início precisa pular direto para o mês de hoje (fixo antigo estourava o limite do laço e parava calado).
385. dado que existe nos DOIS lados (empresa paga, pessoa lança) nunca é sincronizado por cima: cada lado é dono do seu registro e a ligação é só um aviso + uma ação de um toque (atualizar, manter, tirar, ligar); o lado de quem paga só recebe a CONFIRMAÇÃO (recebi / não recebi), nunca o controle pessoal de quem recebe.
396. medição de visitante é SÓ contador agregado (upsert n+1 por dia/código/evento), por função definer com lista fechada de eventos, regex no código e teto diário — nunca linha por visita nem identificador; o arquivo que mede é separado do que desenha a página (materiais.js continua sem rede).
430. (EDITOR DE VÍDEO, 22/12, 🩺 Android: banco do editor apagado 2× depois de o app cair no render) no app Android o IndexedDB pode sumir INTEIRO depois de uma queda (o localStorage fica) e o armazenamento protegido é recusado: mídia importada no celular vai para o COFRE (OPFS, fora do banco) com uma ficha .json; ao abrir, ficha sem arquivo lê do cofre e banco vazio é refeito do cofre. Take cuja mídia falta NUNCA é tirado do projeto: vira marcador "sem arquivo" com 🔗 RELIGAR (pelo nome ou um por um). Render acima de Full HD no celular pergunta antes. O teste apaga o banco e confere (teste_video_queda).
454. **Verificação em duas etapas (login, 27/12).** (a) O QR que o Supabase devolve é um SVG cru: um "#" de cor corta a imagem no `src`. Sempre recodificar com `encodeURIComponent` a partir do `<svg`. (b) Senha certa NÃO é login completo: todo caminho que entra (senha, volta do Google, link de nova senha, volta do app) passa por `auth.faltaCodigo()` antes de seguir, e o `bw-sync.js` não conta como logada a sessão que ainda espera o código. Caminho novo de entrada = mesma checagem. (c) Desistir na tela do código sai só deste aparelho (`scope: local`). Teste: `teste_duas_etapas.py`.
455. **Duas etapas valem no SERVIDOR, não só na tela (Supabase, 27/12).** Conta com aparelho cadastrado só passa com a sessão completa (aal2). (a) Tabela nova com dado da conta: além das regras de dono, `create policy "duas etapas" on public.X as restrictive for all to authenticated using ((select public.bw_sessao_forte())) with check ((select public.bw_sessao_forte()))`. (b) Função `security definer` que age pela conta: usar `public.bw_uid()`, nunca `auth.uid()`; sem o código ela devolve vazio e a função tem de recusar quando vier vazio. (c) Balde novo com arquivo privado: incluir na regra "duas etapas" de `storage.objects`. (d) SQL que mexe em permissão leva a prova dentro da mesma transação (contar antes, contar depois, `raise exception` se mudou): falhou, desfaz sozinho. Excluir conta e restaurar backup nunca são chamadas na prova. Vigia 7.12. SQL: `2026-12-27-duas-etapas.sql` e `-parte2.sql`.

## Pendências abertas (2)

- [ ] (14/12) RENDER COMO NO PREMIERE: dono testar no PC — barra na régua, Enter, fechar e abrir (render continua), ⇄ RENDERIZAR E SUBSTITUIR e ↺ restaurar; dizer se o vídeo com transparência toca liso.
- [ ] (01/12) BACKUP NO APARELHO: dono fazer um backup com senha no PC (pasta num HD/pen drive) e outro no iPhone; restaurar num navegador limpo para conferir.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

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
- 22/12/2026 14:33 · Claude: Claude · EDITOR: v138 (🩺 Android 22/12: render em 4K derrubou o app e, de novo, o banco do editor voltou vazio — sobrou só a música): TAKE SEM ARQUIVO NÃO SOME MAIS (fica marcado e o 🔗 RELIGAR da biblioteca põe o vídeo de volta, pelo nome ou um por um; P.mi guarda nome/tamanho/duração); COFRE no Android: vídeos importados e cópias leves vão para os arquivos do site (OPFS), fora do banco — se o banco sumir, biblioteca e takes voltam sozinhos; render acima de Full HD no celular pergunta antes (OK = Full HD); 🩺 com espaço do site, cofre, mídias sem arquivo e a queda no render (notas do começo não se perdem mais); o religar da v133 agora grava a mídia. teste_video_queda ampliado. Relatório docs/relatorios-area/2026-12-22-editor-v138-cofre-religar.md
- 23/12/2026 20:05 · Claude: Claude (dono: 'ISO travado no automático… a tela deve tomar conta de todo o aparelho… ferramentas com leveza, letras finas'): REC BW, CÂMERA refeita em TELA CHEIA — imagem no aparelho todo, faixa fina de parâmetros no alto (lente, quadros, OBT, ISO, WB, foco, zoom, EV), régua que ajusta AO VIVO (mexeu, o ajuste passa para o manual sozinho; − e + afinam o obturador em 0,1 contra cintilação de LED), valores prontos sem cintilação em 60/50 Hz, A/M num toque, TRAVAR, histograma e medidor de som em caixas discretas, relógio HH:MM:SS, travar o branco ao gravar, SAÍDA LIMPA (só a imagem, para espelhar por cabo), configurações em folha por grupos. Desenho próprio da Brightway (nada copiado de app de terceiros). NÃO feito ainda: trocar de câmera no meio da gravação, duas câmeras em PIP, transmissão ao vivo e controle remoto. NÃO provado: aparelho real (se o ISO não responder no aparelho do dono, é limite do navegador e vai para a câmera nativa).
- 27/12/2026 11:15 · Claude: Claude (dono: 'sim', 11h12): SUPABASE — duas etapas também no servidor (docs/sql/2026-12-27-duas-etapas.sql). Conta com aparelho cadastrado só lê e grava os dados sincronizados, e só é administradora, com o código. Provado na mesma transação: só a senha = 0 linhas; com o código = tudo; conta sem duas etapas = igual. Dono ligou na conta dele, com aparelho de reserva, e entrou com os dois.
