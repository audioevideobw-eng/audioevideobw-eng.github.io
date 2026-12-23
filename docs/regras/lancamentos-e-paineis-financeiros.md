# Lançamentos PJ/PF e Painéis financeiros

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Uma lista única de lançamentos por ambiente (PJ ou PF), gravando no formato de cada tela dona; fixos que se renovam; cachês pago/não pago; painéis que leem a origem.

**Arquivos principais:** lancamentos.html, assets/lancamentos.js, financeiro-painel.html, assets/ambiente.js

## Regras e erros já vividos nesta área (22)

19. Itens só da BW (Config ADM) levam a classe `so-admin` — somem para quem não é admin (auto). O PAINEL FINANCEIRO é de TODAS as contas (desde 14/11).
21. PAINEL FINANCEIRO lê os lançamentos nativos (neg_fluxo + neg_eventos), conta só o realizado (data ≤ hoje, sem cachê "pendente");
    BAIXAR/ENVIAR PLANILHA (Excel) mostra resumo antes de gravar, ignora linhas automáticas (cache_/gasto_/receita_/fixo_/ev_) e grava com antesDeSalvar (auto).
    Tabelas fin_* têm coluna dono (RLS por auth.uid()); a planilha Google é SÓ DO ADM (decisão do dono, 14/11): fin_gerar_chave exige is_bw_admin()
    e o seletor PLATAFORMA/PLANILHA GOOGLE só aparece para o ADM. Usuários comuns usam só a plataforma + BAIXAR/ENVIAR PLANILHA.
22. Planilha só entra pelo PAINEL FINANCEIRO (ENVIAR PLANILHA). Nenhuma outra página tem envio de CSV/XLSX nem caixa de
    "planilha conectada" ou botão manual "Sincronizar com a conta" (a sincronia é automática) (auto). Exceção: PAINEL DE INVESTIMENTOS (mesmo sistema).
23. PAINEL DE INVESTIMENTOS (investimentos-painel.html): chave inv_lancamentos (em CHAVES do bw-sync); abas por tipo; moedas e milhas avaliadas ao vivo
    (open.er-api + milhas.json); BAIXAR/ENVIAR PLANILHA com resumo; exemplo só na tela. As Recomendações leem a carteira de moedas/milhas daqui.
36. Concluir na AGENDA: tarefa → feitos da tarefa; conta da casa → c3 "Sim"; retorno do CRM → prox.feito; evento/montagem/fixo/cachê →
    agenda_feitos (em CHAVES). Quem mostra avisos (sino, agente do CRM) ignora o que foi concluído.
62. Opções prontas de preenchimento ficam guardadas num BOTÃO por campo (☰ OPÇÕES PRONTAS + número → lista para tocar), nunca como chips
    soltos ocupando a tela; páginas de documento (orçamento) não mostram indicadores financeiros — eles ficam no PAINEL FINANCEIRO (decisão do dono).
97. Página que junta dados de várias telas (LANÇAMENTOS) NÃO cria chave nova: lê e grava no formato de cada dona, com um mapa único de destinos
    (o mesmo para criar, mostrar e mudar de lugar). Mudar de lugar = criar no destino e SÓ ENTÃO apagar a origem. Dado derivado (linhas gasto_/
    receita_ do fluxo) é refeito pela mesma regra de quem deriva — nunca editado direto; linha automática de outra tela só ganha atalho.
98. Tirar uma página: ANTES, listar tudo o que só ela fazia (Fluxo de caixa: lançar, FIXOS recorrentes, PDF do mês) e levar para a página nova
    no MESMO formato de dados (neg_fixos, ids fixo_<id>_<data>); o endereço antigo vira redirecionamento (e entra em SEM_MENU do vigia), e
    todo link, menu, sino, agenda, agente e manual que apontava para ela é trocado no mesmo commit.
99. Dado com SITUAÇÃO que vários lugares leem (cachê: neg_equipe_pagamentos → gasto pag_<id> do evento → linha cache_<id> do fluxo): quem muda a
    situação refaz os TRÊS na mesma ação (pagarCache → cacheNoEvento → espelharEventos) e a lista mostra o item UMA vez (a origem), nunca as
    cópias derivadas. Botão que abre o Tio Cláudio de outra página usa BWAgente.abrir(false): abrir já escutando derruba o navegador de teste.
101. (mudou em 20/11 — ver 116) negocio.html e casa.html são GERADOS por `python3 docs/automacoes/gerar-ambientes.py` (molde único + cartoes.json);
     nunca editar na mão. A lista da casa agora é a aba PF dos LANÇAMENTOS (o modo data-lc-modo="casa" acabou).
     Cortar bloco de HTML por texto: o fim "  </div>" também casa com "    </div>" (use "\n  </div>\n") e o teste confere que o conteúdo está VISÍVEL,
     não só que existe (a página saiu com os números escondidos e a contagem passava). `if (x) var a = …; b[a] = …` sem chaves só protege o var.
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
270. APPS BW GESTÃO NEGÓCIO e BW GESTÃO CASA (dono, 29/11): independentes (?app=negocio|casa), com o assistente e os modos; Lançamentos e Painel
     abrem travados no ambiente do app (sem a aba do outro); links das páginas do app levam o ?app= (BWSolo.comApp) (auto: docs/testes/teste_apps_gestao.py).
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
377. comparar cartão guardado em jsonb com o montado no aparelho SEM depender da ordem das chaves (o banco reordena) — mesmo(a, b) com as chaves ordenadas; senão todo cartão é regravado a cada rodada. Lista longa numa aba (histórico, cachês) mostra os primeiros + VER TODOS, e o TOTAL é somado da lista inteira, nunca do pedaço mostrado.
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

## Pendências abertas (10)

- [ ] (16/12 13:20) SÓ O TÍTULO: dono conferir no celular (Funil → agente de vendas, Tutoriais, Notícias, Redes, Gestão de pessoas → equipes, Lançamentos → fixos) e dizer
      quais outras listas quer no mesmo padrão (tabelas de colaboradores/clientes/contas/investimentos ficaram como estavam).
- [ ] (16/12 12:50) LANÇAMENTOS e SETAS LATERAIS: dono conferir no celular (itens fechados, dias, filtros) e no PC (seta › nas abas do BW PDF e no acesso rápido); dizer se os FIXOS
      também devem ficar só com o título.
- [ ] (12/12) ASSISTENTE PRO: dono testar logado PRO — "cria o evento X dia 20 no Y", "lança 300 de cachê pro Anderson no evento X", "anota a Juliana da Cooperativa", "quanto lucrei este mês", "ponto de equilíbrio", "desfaz"; e numa conta FREE ver o cartão do PRO.
- [ ] (11/12) FIXOS RENOVADOS SOZINHOS: dono (ou a gestão da casa) abrir Contas a pagar e conferir que os fixos têm os 6 próximos meses; conferir teste_conferencia_pj (6 falhas antigas).
- [ ] (10/12) CONEXÕES: mandar o convite ao Anderson. Para o Anderson: Conexões → ＋ CONVIDAR → EQUIPE → Anderson → mandar o link; conferir em O QUE EU COMPARTILHO os eventos e cachês que ele vai ver ANTES de mandar.
- [ ] (10/12) CONEXÕES NO AR (SQL rodado 19:58): dono abrir Minha empresa → Conexões → ＋ CONVIDAR, mandar o link ao Anderson (ele precisa estar numa EQUIPE e o evento usar essa equipe) e dizer o que ajustar. Etapa 2 = cachês (a receber / recebido, com a chave "mostrar valor"). Depois: tipos Parceiro e Cliente. Entra no app do PC de hoje.
- [ ] (20/11) AMBIENTES: dono conferir na conta dele se cada lançamento antigo caiu no lugar certo (LANÇAMENTOS PJ × PF) e se as tarefas antigas da
      agenda foram para a agenda certa (Pessoal/Casa/Saúde = casa; o resto = empresa). Decidir: INVESTIMENTOS fica em MINHA CASA? o sino de AVISOS
      deve separar empresa e casa? (Manual e pacote 1.9 do app BW: FEITOS 20/11 14:20.)
- [ ] (19/11) CACHÊ nos LANÇAMENTOS: dono conferir se os cachês antigos aparecem com PAGO / NÃO PAGO certo e marcar um como pago (ver no dossiê do evento).
- [ ] (19/11) LANÇAMENTOS: dono conferir na conta dele se os lançamentos e os fixos antigos do Fluxo aparecem, e tocar em 📄 PDF DO MÊS (não deu para testar o PDF daqui).
- [ ] (18/11) LANÇAMENTOS: dono usar na conta dele (lançar um gasto, mudar de lugar, excluir um teste) e dizer se falta algum tipo de lançamento.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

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
- 12/12/2026 00:25 · Claude (dono: "o modo PRO faz tudo que está planejando e o FREE é limitado"): ASSISTENTE PRO × FREE. PRO ganhou: criar EVENTO completo (formato da página
  Eventos, com equipe), CACHÊ (lançar, pago vira custo do evento; "paguei o cachê do X" pelo mexer), CONTATO no funil do CRM, perguntas de LUCRO, CACHÊS A PAGAR, MAIORES CLIENTES,
  PRÓXIMOS EVENTOS e PONTO DE EQUILÍBRIO (indicadores.js carregado sob demanda), além do mexer e do abrir+fazer. FREE: lançamentos básicos e agenda; o resto mostra 🔒 RECURSO PRO
  com ASSINAR. Todos: ↶ DESFAZER ("desfaz"). Nada gravado sem ✓. teste_agente_mexer (+18), agente_leitor, pede, agente_arrastar, layout 0 falhas; vigia ✅. bw-agente v33,
  layout v119, sw v444. PENTE FINO 392.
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
- 22/12/2026 20:55 · Claude: Claude (dono: 'Sim'): LANÇAMENTOS — novo tipo COMPREI NO CARTÃO (empresa, evento e casa): valor total ou da parcela, data da compra, parcelas, cartão com vencimento e fechamento lembrados, começar da parcela N; cada parcela entra no mês em que a fatura vence; alterar a compra inteira, excluir uma, as seguintes ou tudo; quadro FATURAS DO CARTÃO NO MÊS com os próximos meses. teste_lancamentos_cartao novo; teste_conferencia_pj voltou a fixar a data. NÃO provado: iPhone real.
