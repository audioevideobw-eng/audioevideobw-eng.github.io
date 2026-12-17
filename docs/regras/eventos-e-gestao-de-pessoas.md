# Eventos, equipe, cadastros e presença (BW EVENTOS)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Eventos de um ou vários dias, equipes, cadastro público de colaborador/cliente por link registrado, presença, dossiê em PDF com anexos, galeria do cliente por token.

**Arquivos principais:** eventos.html, equipe.html, cadastro.html, modules/equipe, assets/bw-anexos.js

## Regras e erros já vividos nesta área (6)

18. Galeria do cliente só por link secreto `cadastro.html?g=TOKEN` (tabela bw_galerias); nunca pelo número do evento (auto).
27. AVISOS (layout.js): o sino lê só dados do aparelho (já sincronizados) e nunca envia nada sozinho; link de presença do LEMBRAR EQUIPE
    passa por BWSync.registrarAgora (regra 26).
26. Link público (cadastro de colaborador/cliente, presença) só aparece DEPOIS de BWSync.registrarAgora confirmar no servidor;
    o banco recusa link/evento não registrado (LINK_INVALIDO). Nunca gerar link só no aparelho.
100. EVENTO DE VÁRIOS DIAS: `dataFim` (último dia; vazio = um dia; ignorado se não for depois de `data`). Quem lista eventos por dia (agenda do
     Início, agenda de EVENTOS, sino, Tio Cláudio) percorre de data a dataFim; na agenda a CHAVE é a mesma em todos os dias (ev|id|dia): concluir
     uma vez conclui o evento, e PENDENTES mostra uma linha só. "Hoje" em comparação de datas = data LOCAL (o cartão de EVENTOS usava toISOString).
146. TRATAMENTO DE ÁUDIO: cada take passa por corta-grave → corta-agudo → presença → compressor → volume → MESTRE (o mesmo MESTRE que vai
     para a gravação), então prévia e arquivo exportado têm o MESMO som. Prova = medir o ARQUIVO exportado com ffmpeg (lowpass/highpass +
     volumedetect): zumbido 50 Hz caiu, tom subiu com o NORMALIZAR e o pico não passou de 0 dBFS. Medir som (normalizar, forma de onda)
     decodifica o arquivo inteiro no aparelho: só até 200 MB (arquivo maior = aviso, nunca travar o celular).
387. NOTA FISCAL MANDA NA GUIA (11/12, retorno da contadora: DAS nov/2026 R$ 3.516,51 só com as 3 NF-e; o app estimava R$ 4.980,50 contando R$ 24.400
     recebidos sem nota): a contabilidade só declara o que tem nota. Evento e recebimento sem evento levam `semNota: true` (sem marca = com nota,
     dado antigo não muda) — fora da guia estimada, dentro do caixa e dos indicadores. Marca em 3 lugares: caixinha "Emiti nota fiscal" no RECEBI
     (padrão marcada), "Sem nota fiscal" no ✎ Editar do evento, e 🧾 COM NOTA ⇄ em cada linha da COMPETÊNCIA × CAIXA. CONFERIR COM A GUIA REAL
     (registro "das" em neg_fiscal, por mês) mostra a diferença e o que conferir. Teste recria o mês com os números reais e precisa bater ≤ R$ 1
     (docs/testes/teste_fiscal_nota.py). Quem escala alguém por CONEXÕES: a pessoa procura em EVENTOS — a página mostra um aviso levando a Conexões.

## Pendências abertas (2)

- [ ] (16/12 13:20) SÓ O TÍTULO: dono conferir no celular (Funil → agente de vendas, Tutoriais, Notícias, Redes, Gestão de pessoas → equipes, Lançamentos → fixos) e dizer
      quais outras listas quer no mesmo padrão (tabelas de colaboradores/clientes/contas/investimentos ficaram como estavam).
- [ ] (19/11) CACHÊ nos LANÇAMENTOS: dono conferir se os cachês antigos aparecem com PAGO / NÃO PAGO certo e marcar um como pago (ver no dossiê do evento).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 11/12/2026 16:55 · Claude (dono: "crie no menu a aba minhas conexões para fácil acesso"): botão MINHAS CONEXÕES no menu (layout.js, junto de Tutoriais/Downloads) → conexoes.html, em todas as páginas. Convite pendente ligado ao colaborador errado (Marcos) já tinha sido desfeito pelo dono; tabela de conexões vazia. layout.js v111, sw v433.
- 11/12/2026 17:35 · Claude (dono: "cadastro um evento e aparece uma notificação para autorizar a agenda ser preenchida… coloco PG no cachê e um sinal aparece para ele nas notificações e é lançado na área correta"): CONEXÕES — (1) trabalho novo chega no SINO de quem foi escalado com ✓ PÔR NA MINHA AGENDA / RECUSAR; até responder, a agenda mostra "A confirmar —" apagado; aceitar = presença confirmada para quem escalou. (2) cachê que vira PAGO depois da conexão (a 1ª leitura só guarda o estado, o histórico não avisa) → sino "Cachê pago" com LANÇAR NA MINHA EMPRESA (neg_fluxo, Entrada) ou NA MINHA CASA (casa_orcamento, Receita); a escolha fica lembrada por conexão (TROCAR LUGAR); valor escondido = a pessoa digita; id cx_<cartão> = nunca duas vezes; nada sem o toque. Desmarcou o PAGO depois de lançado → aviso "confira o lançamento" (o lançamento não é apagado). MEUS CACHÊS ganhou LANÇAR e "✓ Lançado". teste_conexoes (+11), agenda, layout, ambientes 0 falhas; vigia ✅. bw-conexoes v5 + bw-conexoes-lancar.js v1 (o lançamento ficou num arquivo só do aparelho para o módulo que compartilha não tocar em dado financeiro — vigia 7.8cx), conexoes.js v5, layout.js v113, sw v436.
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
- 11/12/2026 13:45 · Claude (dono: "sim" às duas coisas): EVENTOS → ✎ Editar ganhou DATA DA NOTA FISCAL (dataNota; competência usa ela) e
  "O cliente reteve o ISS nesta nota" (issRetido). Configuração fiscal ganhou VENDA DE PRODUTOS (anexoVenda, padrão I): a guia estimada separa
  serviço (anexo do serviço) e venda de produto (evento nat "p" ou a parte recProd, como nos Indicadores). Função bw_fiscal_link_enviar refeita
  com anexoVenda na lista branca. teste_fiscal (+4) 0 falhas. fiscal.js v2, fiscal-pagina v2, sw v421.
