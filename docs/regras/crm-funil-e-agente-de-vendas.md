# CRM, funil, agente de vendas e redes sociais

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Funil de contatos, ficha, fechar negócio vira cliente+evento, pedidos do site, agente de vendas com fila do dia, indicadores do CRM e página de redes sociais com colar relatório (PRO).

**Arquivos principais:** crm.html, captacao.html, resultados.html, assets/crm.js, redes.html, assets/redes*.js, pedido.html

## Regras e erros já vividos nesta área (7)

32. Carimbo com hora (`new Date().toISOString()`, ex.: histórico de conversa) é UTC: para MOSTRAR ou comparar o dia use o dia LOCAL
    (`BWCRM.diaLocal`) — uma conversa às 21h45 aparecia como do dia seguinte e o agente achava que o contato tinha falado "amanhã".
36. Concluir na AGENDA: tarefa → feitos da tarefa; conta da casa → c3 "Sim"; retorno do CRM → prox.feito; evento/montagem/fixo/cachê →
    agenda_feitos (em CHAVES). Quem mostra avisos (sino, agente do CRM) ignora o que foi concluído.
37. Lista de "já importados" (pedidos do site → funil) fica na CONTA (mkt_config cfg_orc_vistos), não só no aparelho:
    apagar os testes no PC e abrir o celular trazia os 10 testes de volta.
86. "A IA não entende nada" de repente = PRIMEIRO chamar a bw-ia direto, logado, e ler o status e o corpo (17/11: 502 {"erro":"groq",
    "detalhe":"Invalid API Key"} — a chave da Groq guardada no Supabase deixou de valer; derruba Tio Cláudio, roteiro do Reels, assistente,
    transcrição e CRM de uma vez). Quem usa IA mostra o MOTIVO quando ela cai (chave, limite, rede), nunca "não entendi".
286. TUTORIAIS REFEITOS (01/12): os caminhos que passam por MINHA EMPRESA/MARKETING tocam ANTES no título do bloco (h3[data-seta=…], os blocos começam
     fechados desde 29–30/11) — o clique forçado num cartão escondido "funcionava" na captura e a foto mostrava o caminho errado. Roteiro com data fixa
     (evento 03/12) não pode tocar em "próximo mês" às cegas: só se o item não estiver na tela. Rever a FOLHA DE CONTATO pegou a ficha do CRM ilegível
     no modo claro (fundo escuro escrito na página) → regras .crm-caixa no modos.css. Lista com roleta no celular: o texto diz "passe o dedo para o lado".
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

## Pendências abertas (2)

- [ ] (16/12 13:20) SÓ O TÍTULO: dono conferir no celular (Funil → agente de vendas, Tutoriais, Notícias, Redes, Gestão de pessoas → equipes, Lançamentos → fixos) e dizer
      quais outras listas quer no mesmo padrão (tabelas de colaboradores/clientes/contas/investimentos ficaram como estavam).
- [ ] (13/12) REDES SOCIAIS: dono (PRO) colar um relatório real da Muse em Marketing → Redes sociais → COLAR RELATÓRIO (ou na caixa do assistente) e dizer o que a IA errou. DECIDIDO 13/12 16:44 (dono: "pode ser só para os PRO"): o colar fica só no PRO. Etapas seguintes: YouTube e Instagram automáticos; depois Meta/TikTok (aprovação). Entra no app do PC do fim do dia.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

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
- 12/12/2026 00:25 · Claude (dono: "o modo PRO faz tudo que está planejando e o FREE é limitado"): ASSISTENTE PRO × FREE. PRO ganhou: criar EVENTO completo (formato da página
  Eventos, com equipe), CACHÊ (lançar, pago vira custo do evento; "paguei o cachê do X" pelo mexer), CONTATO no funil do CRM, perguntas de LUCRO, CACHÊS A PAGAR, MAIORES CLIENTES,
  PRÓXIMOS EVENTOS e PONTO DE EQUILÍBRIO (indicadores.js carregado sob demanda), além do mexer e do abrir+fazer. FREE: lançamentos básicos e agenda; o resto mostra 🔒 RECURSO PRO
  com ASSINAR. Todos: ↶ DESFAZER ("desfaz"). Nada gravado sem ✓. teste_agente_mexer (+18), agente_leitor, pede, agente_arrastar, layout 0 falhas; vigia ✅. bw-agente v33,
  layout v119, sw v444. PENTE FINO 392.
- 14/12/2026 17:55 · Claude: APP BW 1.9.92 a partir do pacote PUBLICADO 1.9.91 — cartão e ícone do BW REDES (lista dos apps do PC, destino redes, redes.html na cópia sem internet), cópia sem internet com o site de hoje (aba Movimento e keyframes, áreas dos motions, aula bônus), novidades; teste-app ✓ (33 ferramentas); pacote 87,2 MB.
- 16/12/2026 13:20 · Claude (dono: "faça isso em tudo, varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem"): SÓ O TÍTULO em todas as listas de
  registros da 1ª varredura — fixos do negócio (Lançamentos), equipes de trabalho (Gestão de pessoas), fila do agente de vendas e mensagens prontas (Funil), posts (Redes sociais),
  notícias, programas de milhas, cartões dos Tutoriais, trilhas da Academia, cartões das Conexões e registros de Meus dados: cada item mostra só o título, a seta ▸ abre e
  ▾ ABRIR TODOS fica lembrado no aparelho. Um mecanismo só (layout.js BWSoTitulo) — lista nova = uma linha. Já estavam assim: lançamentos, eventos e blocos das galerias.
  teste_so_titulo (novo, 9 listas × 1280/390) 0 falhas; lancamentos_setas, layout 0 falhas; vigia ✅. NÃO testado no ar nem em aparelho; Conexões e Meus dados sem teste
  automático (pedem login/dados próprios). Ficaram de fora nesta passada (já são linhas curtas ou são tabelas): colaboradores, clientes, contas, orçamento familiar, reserva,
  investimentos, orçamentos, chaves Pix. layout.js v128, brightway.css v60, sw v488. PENTE FINO 418.
- 13/12/2026 16:05 · Claude (dono: "vamos iniciar a construção da página de Redes Sociais, comece como recomendou" + "o PRO tem o assistente como base de gestão, o Free acessa a
  página e alimenta manualmente"): página REDES SOCIAIS (redes.html) em Marketing e no CRM (menu, botão em Marketing, cartão do CRM, acesso rápido, "abre redes sociais" no
  assistente). Indicadores de Instagram, YouTube, TikTok e Facebook: seguidores e crescimento, alcance, visualizações, interações, engajamento médio, posts no período; O QUE ESTÁ
  FUNCIONANDO (formato que mais engaja, melhor dia, post campeão, rede que mais cresceu); cada rede; linha mês a mês; média por formato; lista de posts com ordenar, ✎ e ✕;
  ＋ POST e ＋ NÚMEROS DO MÊS (FREE e PRO); 📋 COLAR RELATÓRIO (PRO: a IA lê, prévia, ✓ LANÇAR; FREE: explicação + caminho do PRO); relatório colado no assistente leva para a
  prévia (PRO). Conta vazia vê EXEMPLO só na tela. Chave nova mkt_posts (CHAVES + vigia). Testes: docs/testes/teste_redes.py (1280/390 × FREE/PRO, IA simulada) 0 falhas;
  layout, agente_mexer, pede, crm 0 falhas; vigia ✅. NÃO testado no ar com a IA real nem com um relatório real da Muse. A equipe de marketing sugeriu liberar o colar para
  todos nesta fase — aguardando o dono confirmar (hoje vale a decisão dele: PRO). layout.js v120, bw-sync ?v=20261213, bw-agente v34, bw-pede v8, bw-tour v8, sw v461. PENTE FINO 398.
- 13/12/2026 17:05 · Claude (dono, print do celular: "ícone de redes sociais não existe"): em Marketing o atalho era um botão de texto solto no título; virou o bloco REDES SOCIAIS (1º da lista, verde) com o ícone de app dentro, igual aos outros. teste_redes 0 falhas; vigia ✅. sw v463.
- 13/12/2026 18:50 · Claude (dono: "faça o seu que eu vou fazer testes"): MURAL — fechamento do meu lado. Redes sociais: botão 📣 em cada post com link avisa as conexões pelo mural (confirm antes; mesmo BWMural.criar). Privacidade (item 5) e Segurança e seus dados (tabela de compartilhamentos) ganharam a linha do mural. Tour: novidades MURAL DAS CONEXÕES e PRESENTE DE 7 DIAS DE PRO. Texto das mudanças do dia entregue ao dono para a equipe de marketing. teste_redes (+3), tour, mural 0 falhas; vigia ✅. redes-pagina v2, bw-tour v9, sw v466. NÃO feito: escolher para quem vai o aviso (aguarda decisão do dono; pede SQL).
