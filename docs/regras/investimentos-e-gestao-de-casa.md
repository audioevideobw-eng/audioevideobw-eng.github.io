# Investimentos e gestão da casa

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Painel de investimentos (por unidade × quantidade, custo médio, moedas/milhas ao vivo), orçamento familiar, contas a pagar, reserva.

**Arquivos principais:** investimentos-painel.html, orcamento.html, contas.html, reserva.html, casa.html

## Regras e erros já vividos nesta área (8)

22. Planilha só entra pelo PAINEL FINANCEIRO (ENVIAR PLANILHA). Nenhuma outra página tem envio de CSV/XLSX nem caixa de
    "planilha conectada" ou botão manual "Sincronizar com a conta" (a sincronia é automática) (auto). Exceção: PAINEL DE INVESTIMENTOS (mesmo sistema).
23. PAINEL DE INVESTIMENTOS (investimentos-painel.html): chave inv_lancamentos (em CHAVES do bw-sync); abas por tipo; moedas e milhas avaliadas ao vivo
    (open.er-api + milhas.json); BAIXAR/ENVIAR PLANILHA com resumo; exemplo só na tela. As Recomendações leem a carteira de moedas/milhas daqui.
63. AGENTE (assets/bw-agente.js, carregado pelo layout.js em todas as páginas menos as públicas): nada é gravado sem ✓ LANÇAR (a não ser
    "lançar sem perguntar" ligado pela pessoa); grava pelos formatos das páginas (casa_orcamento c0–c4, casa_contas c0–c3, neg_fluxo c0–c3,
    agenda_tarefas, neg_eventos[].gastos) com antesDeSalvar; a IA recebe só a frase + data + nomes de eventos; "quanto gastei" é calculado
    no aparelho. Fala com número de hora ("às 10") NÃO é valor; sem valor dito = cartão para completar, nunca grava 0 (auto: teste_agente_leitor.py).
269. UMA LEITURA DE NÚMERO (dono, 29/11: "números dos lançamentos errados"): toda tela de dinheiro lê valor por window.__bwNum (modos.js, no <head> de
     todas): "1.500,00" e "1.500" = 1500, "129.9" = 129,9. As páginas antigas faziam parseFloat(x.replace(",", ".")) e liam "1.500,00" como 1,5 — o mesmo
     lançamento dava um número em cada tela. Código novo NUNCA usa parseFloat direto em valor digitado/gravado. INVESTIMENTOS: "O valor é" Total ou Por unidade
     (× quantidade, com a conta na tela); ✎ altera no lugar; resgate com quantidade tira o CUSTO MÉDIO (lucro vira realizado) e aplicação depois do último
     "Saldo atual" entra no valor de hoje. FIXO novo gera os 6 PRÓXIMOS (o mês que já passou não conta) (auto: docs/testes/teste_numeros.py).
275. TODA TELA QUE SOMA abre SOZINHA com os mesmos números: Minha empresa, Painel PJ e a agenda só viam recebido/gastos/cachês de evento DEPOIS de
     alguém abrir os LANÇAMENTOS (que gravam as cópias receita_/gasto_/cache_ no fluxo). Agora as três montam as cópias na hora pela ORIGEM com
     window.__bwFluxoPJ (modos.js, mesma regra de ids do espelharEventos) e ignoram cópia sem origem. Teste = abrir CADA tela com localStorage limpo
     + os dados semeados, nunca uma depois da outra (docs/testes/teste_conferencia_pj.py: conta feita à mão de TODOS os tipos de lançamento PJ).
     Sobras de parseFloat em valor gravado (o recebido "6.000" virava R$ 6,00 na lista; cachê "500" somado como texto no PDF/equipe; valor digitado na
     agenda) → __bwNum/num (regra 269). INDICADORES: custo fixo do período = linhas fixo_ que de fato venceram no período (antes "fixo × meses" contava
     6 aluguéis para um fixo criado no mês); o cartão do lucro diz o resultado NO CAIXA e de onde vem a diferença (a receber, cachês a pagar).
     INVESTIMENTOS (dono: "4 cotas e aparece um valor menor"): com quantidade, o padrão é POR UNIDADE (Milhas e Moedas continuam Total); lançamento grava
     modo + vu; coluna Preço médio; lançamento antigo sem modo e com quantidade > 1 → aviso com DOIS botões (por unidade / é o total) — nada muda sem o toque.
288. iPhone: play COM SOM só vale no player liberado por um TOQUE (play chamado durante o toque). Player criado DEPOIS do toque é recusado
     (NotAllowedError) — medido no diagnóstico real do dono: 330 recusas em 62 s, takes parados e puxados quadro a quadro. O editor de vídeo usa
     uma RESERVA de players criada antes e liberada a cada toque (o caminho de som WebAudio fica preso ao player e é reaproveitado), escolhe
     primeiro um player já liberado e, se ainda assim recusar, não insiste a cada quadro: toca mudo e pede "toque no ▶ de novo". Teste:
     docs/testes/teste_video_ios_play.py imita a regra (sem o conserto: 326 recusas). Player "de apoio" (mapa de quadros) nunca em 4K/telão
     sem proxy e um preenchimento por vez (no PC levava 1–5 s por quadro e brigava com o take). Folha do app (.va-sheet/.ma-sheet) esconde as
     alças do BWLivre (pegavam o toque da biblioteca). Grade de layout com 1 coluna = grid-template-columns:minmax(0,1fr) (o topo de 400 px
     alargava a tela do app e cortava 11 px à direita no iPhone).
419. TABELA EM "SÓ O TÍTULO": linha de tabela (tr) na lista LISTAS vira cartão sozinha — a tabela ganha .bw-st-tab (cabeçalho some, cada campo leva o nome
     da coluna em data-l quando abre); `fica` com td:nth-child(n) deixa o valor ao lado do título fechado. O mecanismo mora em assets/bw-so-titulo.js
     (o layout.js o carrega; página sem o layout — PAINEL DE INVESTIMENTOS — põe a tag direto). Achado no caminho: contas/orçamento/reserva tinham um
     <td> a mais no começo de cada linha (`<tr><td>${cel}`) e as colunas ficavam uma casa para a direita do cabeçalho.
437. **LANÇAMENTOS: COMPRA NO CARTÃO (22/12, dono: "tipo de lançamento de compra com data, valor, divisão em parcelas").** (a) Cada parcela é um lançamento comum
     (casa_orcamento, neg_fluxo ou gasto do evento) na data em que a FATURA vence; a compra mora no campo `cc` {id,n,de,total,compra,desc,cartao,fecha,vence,ini}. Nenhuma chave nova:
     os cartões saem das próprias compras, separados por ambiente. (b) Centavos: as primeiras parcelas levam a sobra e a soma dá o total. Dia 31 em mês curto = último dia.
     (c) Alterar refaz a compra inteira, mas não traz de volta parcela excluída; se falhar no meio, volta como estava. (d) Nunca guardar número de cartão (o apelido descarta).
     (e) Não lançar também o pagamento da fatura (conta duas vezes). (f) Teste com data fixa: função em add_init_script precisa ser CHAMADA ("(" + f + ")()"); sem isso o
     teste_conferencia_pj só passava em novembro. `label{display:block}` vence o hidden: precisa de `label[hidden]{display:none}`. Teste: teste_lancamentos_cartao.py.

## Pendências abertas (2)

- [ ] (30/11) INVESTIMENTOS: abrir o Painel de Investimentos e tocar em POR UNIDADE no aviso do Imóvel (4 × 355,21) e do que mais aparecer; conferir o total.
- [ ] (20/11) AMBIENTES: dono conferir na conta dele se cada lançamento antigo caiu no lugar certo (LANÇAMENTOS PJ × PF) e se as tarefas antigas da
      agenda foram para a agenda certa (Pessoal/Casa/Saúde = casa; o resto = empresa). Decidir: INVESTIMENTOS fica em MINHA CASA? o sino de AVISOS
      deve separar empresa e casa? (Manual e pacote 1.9 do app BW: FEITOS 20/11 14:20.)

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 30/11/2026 01:30 · Claude (dono, antes de dormir: "painel sem lógica — 4 cotas e aparece um valor menor… faça um teste em tudo, cada lançamento, cada tipo,
  todas as fórmulas e automações, tudo batendo com indicadores e gráficos; faça online"): ONLINE não deu — o PC do dono desconectou (dormindo) e não há
  navegador ligado, então a conferência foi feita com o código publicado e TODOS os tipos de lançamento semeados, cada tela aberta sozinha. Corrigidos:
  (1) INVESTIMENTOS com quantidade multiplicam (Por unidade é o padrão; Preço médio; aviso de 1 toque para os lançamentos antigos — os do dono NÃO foram
  mexidos); (2) recebido de evento escrito "6.000" aparecia R$ 6,00 nos Lançamentos; (3) Painel PJ, Minha empresa e agenda dependiam de abrir os
  Lançamentos antes (Painel mostrava receita 1.000 em vez de 12.000) → leem a origem (__bwFluxoPJ); (4) Indicadores contavam o fixo × 6 meses mesmo criado
  no mês e agora explicam a diferença para o caixa; (5) cachê "500" somado como texto (equipe, dossiê) e valor da agenda "1.500" = 1,5. Teste novo
  teste_conferencia_pj (0 falhas × 1280/390) + numeros (+12), lancamentos, indicadores, ambientes, apps_gestao, evento_dias, concluir, layout 0 falhas
  (agenda: as 2 falhas antigas). modos.js v15, agenda.js v6, ambiente.js v2, lancamentos.js v11, indicadores.js v6, sw v311. PENTE FINO 275.
- 30/11/2026 09:05 · Claude (dono: "botões um do lado do outro, como combinado" + "botão de privacidade, olho, como nos apps de banco"): MINHA EMPRESA e MINHA CASA com os blocos (Gestão, CRM, Marketing, Ferramentas / Gestão da casa, Investimentos, Ferramentas) lado a lado, com ícone e quantidade, começando fechados, um aberto por vez. Olho 👁 no topo de todas as páginas: esconde todos os valores em R$ ("R$ •••••") e desfoca os gráficos das telas de dinheiro; vale só no aparelho. teste_layout (atualizado), ambientes, aviso 0 falhas; vigia ✅. brightway.css v45, layout.js v95, sw v315. PENTE FINO 276.
- 30/11/2026 22:30 · Claude (dono: "faça para cada ferramenta e um geral sobre os app e ferramentas" → "os dois", só o visual): TUTORIAIS novos nas telas de
  verdade (sem narração, a voz do aparelho fala): BW CENTRAL (7 passos: abrir, meus apps, disponíveis, instalar, abrir, criar ícone, combo), Legendas
  (com a transcrição REAL da bw-ia de um áudio gravado do dono), Prompt IA, Personagens (o mascote Bitinho: ficha e imagem REAIS da IA da plataforma),
  Investimentos (4 cotas × R$ 98,50 = R$ 394), Minha casa, Telas em movimento, Logo 3D e Estúdio de motion — 32 tutoriais. REELS de divulgação
  (visual, 9:16, trilhas da casa) para 23 apps + BW CENTRAL em docs/reels (gerar.py lê quadros.js + apps.json). Achados no caminho: alças de tamanho
  por cima da folha GERAR VÍDEO (bw-livre v4) e número do modelo TÍTULO DE IMPACTO saindo da tela (motion-motor v7). App BW 1.9.76 (motor igual,
  cópia sem internet de hoje, tutorial, novidades; pacote 84,9 MB — perto do limite de 100 MB do GitHub). PENTE FINO 281.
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
- 10/12/2026 14:10 · Claude (dono: "tire os ícones de agenda e deixe como disponibilidade na área nova; cada área do app pode virar atalho — orçamentos, cadastro de colaborador, novo lançamento…"): página principal — saíram os ícones fixos AGENDA EMPRESA/CASA; os 4 lugares aceitam APP ou ÁREA (lista AREAS no home-apps.js: 13 da empresa em azul, 8 da casa em verde, 3 gerais, com ícone próprio — agenda, novo lançamento PJ/PF, lançamentos, painel, indicadores, novo evento, eventos, colaborador, gestão de pessoas, orçamentos, novo contato, funil, ler conta, contas, orçamento familiar, reserva, investimentos, hub, tutoriais, configurações). O atalho da agenda mostra a contagem de hoje e abre a folha dos 7 dias acima dele (BWHomeAgenda). Área nova = uma linha em AREAS. teste_atalhos, layout, pede 0 falhas; vigia ✅. brightway.css v51, home-agendas v3, home-apps v2, sw v409.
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
- 11/12/2026 17:35 · Claude (dono: "cadastro um evento e aparece uma notificação para autorizar a agenda ser preenchida… coloco PG no cachê e um sinal aparece para ele nas notificações e é lançado na área correta"): CONEXÕES — (1) trabalho novo chega no SINO de quem foi escalado com ✓ PÔR NA MINHA AGENDA / RECUSAR; até responder, a agenda mostra "A confirmar —" apagado; aceitar = presença confirmada para quem escalou. (2) cachê que vira PAGO depois da conexão (a 1ª leitura só guarda o estado, o histórico não avisa) → sino "Cachê pago" com LANÇAR NA MINHA EMPRESA (neg_fluxo, Entrada) ou NA MINHA CASA (casa_orcamento, Receita); a escolha fica lembrada por conexão (TROCAR LUGAR); valor escondido = a pessoa digita; id cx_<cartão> = nunca duas vezes; nada sem o toque. Desmarcou o PAGO depois de lançado → aviso "confira o lançamento" (o lançamento não é apagado). MEUS CACHÊS ganhou LANÇAR e "✓ Lançado". teste_conexoes (+11), agenda, layout, ambientes 0 falhas; vigia ✅. bw-conexoes v5 + bw-conexoes-lancar.js v1 (o lançamento ficou num arquivo só do aparelho para o módulo que compartilha não tocar em dado financeiro — vigia 7.8cx), conexoes.js v5, layout.js v113, sw v436.
- 16/12/2026 13:50 · Claude (dono: "sim" para as tabelas): SÓ O TÍTULO também em COLABORADORES e CLIENTES (Gestão de pessoas e Eventos), CONTAS A PAGAR
  (valor e Marcar pago à vista), ORÇAMENTO FAMILIAR (valor à vista) e POSIÇÕES do Painel de Investimentos (vale hoje à vista): a tabela vira cartões, a seta abre
  e mostra cada campo com o nome da coluna. Corrigida a coluna a mais nas linhas de contas/orçamento/reserva. SÓ O TÍTULO saiu do layout.js/brightway.css para
  assets/bw-so-titulo.js. teste_so_titulo (+5 listas) 0 falhas × 1280/390; layout, numeros, lancamentos_setas, concluir 0 falhas; vigia ✅. layout.js v130,
  brightway.css v62, sw v490. PENTE FINO 419. NÃO conferido em aparelho real. Reserva ficou como tabela (só 2 colunas).
