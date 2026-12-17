# Conexões entre contas e Mural

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Contas ligadas por convite de uso único; uma conta nunca lê a outra — vai só uma cópia enxuta (cartões de evento/cachê). Mural para avisar posts às conexões sem o app curtir/comentar por ninguém.

**Arquivos principais:** conexoes.html, assets/conexoes.js, bw-conexoes.js, bw-conexoes-lancar.js, bw-mural.js, docs/sql/2026-12-10-conexoes*.sql

## Regras e erros já vividos nesta área (2)

376. CONEXÕES ENTRE CONTAS (10/12, ideia do dono): uma conta NUNCA lê user_data de outra. O que atravessa é uma CÓPIA ENXUTA em tabela própria
     (bw_conexoes = convite/ligação, bw_compartilhados = cartões), montada num lugar só (cartaoDe() em assets/bw-conexoes.js, campo a campo — vigia 7.8cx
     recusa valor, cliente e custos). Convite por link de uso único + ACEITE na conta de quem recebe (mostra nome e e-mail de quem convidou); qualquer lado
     desfaz e os cartões saem por cascata. No banco: RLS + permissão POR COLUNA (dono, convidado, situação e resposta só mudam por função definer que confere
     auth.uid()) — por isso nada de upsert (o ON CONFLICT exigiria UPDATE nas colunas travadas): ler, comparar e mandar só a diferença. Quem recebe guarda
     no APARELHO (ui_conexoes_cache, com o dono da sessão) e a agenda mostra como CAMADA À PARTE (externo, desligável; só na agenda da empresa);
     nada vira evento/lançamento dele. Tudo o que vem de outra conta entra na tela por esc(). Script que o layout.js carrega e depende do bw-sync.js
     espera o DOMContentLoaded (o bw-sync vem DEPOIS do layout na página). Texto colado por replace() em arquivo: conferir quantas vezes o alvo aparece
     (regra 109 de novo: o trecho da agenda entrou em duas funções e a segunda quebrou com "PJ is not defined").
387. NOTA FISCAL MANDA NA GUIA (11/12, retorno da contadora: DAS nov/2026 R$ 3.516,51 só com as 3 NF-e; o app estimava R$ 4.980,50 contando R$ 24.400
     recebidos sem nota): a contabilidade só declara o que tem nota. Evento e recebimento sem evento levam `semNota: true` (sem marca = com nota,
     dado antigo não muda) — fora da guia estimada, dentro do caixa e dos indicadores. Marca em 3 lugares: caixinha "Emiti nota fiscal" no RECEBI
     (padrão marcada), "Sem nota fiscal" no ✎ Editar do evento, e 🧾 COM NOTA ⇄ em cada linha da COMPETÊNCIA × CAIXA. CONFERIR COM A GUIA REAL
     (registro "das" em neg_fiscal, por mês) mostra a diferença e o que conferir. Teste recria o mês com os números reais e precisa bater ≤ R$ 1
     (docs/testes/teste_fiscal_nota.py). Quem escala alguém por CONEXÕES: a pessoa procura em EVENTOS — a página mostra um aviso levando a Conexões.

## Pendências abertas (3)

- [ ] (13/12) MURAL DAS CONEXÕES no ar (SQL rodado 18:25): dono testar com uma conexão de verdade (avisar um post, apoiar, convite REDES). Falta: decidir se o aviso pode ir só para algumas conexões (hoje vai para todas as ativas; pede SQL novo) e o app do PC do fim do dia.
- [ ] (10/12) CONEXÕES: mandar o convite ao Anderson. Para o Anderson: Conexões → ＋ CONVIDAR → EQUIPE → Anderson → mandar o link; conferir em O QUE EU COMPARTILHO os eventos e cachês que ele vai ver ANTES de mandar.
- [ ] (10/12) CONEXÕES NO AR (SQL rodado 19:58): dono abrir Minha empresa → Conexões → ＋ CONVIDAR, mandar o link ao Anderson (ele precisa estar numa EQUIPE e o evento usar essa equipe) e dizer o que ajustar. Etapa 2 = cachês (a receber / recebido, com a chave "mostrar valor"). Depois: tipos Parceiro e Cliente. Entra no app do PC de hoje.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 11/12/2026 17:40 · Claude (dono: "vale daqui pra frente os avisos, mas o lançamento fica disponível. Também, a parte de financeiro, fica pra ele disponível certinho quanto já recebeu por mês e ano, e de quem?"): avisos de cachê pago só para o que muda depois da conexão (como estava) e o LANÇAR continua em todo cachê pago de MEUS CACHÊS. Novo bloco MEUS RECEBIMENTOS na aba Compartilhado comigo: escolha do ano, RECEBIDO e A RECEBER do ano, tabela por MÊS e DE QUEM (por empresa), contado pela data do trabalho; cachê com valor escondido entra com o valor que a pessoa digitou ao lançar (BWConexoesLancar.valor). teste_conexoes (+2) 0 falhas; vigia ✅. bw-conexoes-lancar v2, conexoes.js v6, layout.js v114, sw v437.
- 11/12/2026 18:30 · Claude (dono: "pense em outras possibilidades de controle do usuário em forma privada e o controle da empresa que contratou, sem gerar confusão… hipóteses de conflito… soluções inteligentes e automáticas"): CONEXÕES — lançamento do cachê com a DATA DO TRABALHO (hoje, se ainda vai acontecer);
  lançamento feito À MÃO antes é achado (mesmo valor, até 25 dias) e o app pergunta "é este?" → LIGA sem duplicar (cxRef); lançar avisa a empresa "✓ confirmou o recebimento" e NÃO RECEBI/✓ RECEBI vai como resposta do cartão (a empresa vê no
  O QUE EU COMPARTILHO e no sino "fulano diz que não recebeu"; nunca vê onde nem quanto a pessoa lançou); empresa mudou o valor → ATUALIZAR MEU LANÇAMENTO / MANTER O MEU; desmarcou o pago ou tirou o cachê → TIRAR MEU LANÇAMENTO / MANTER;
  MOVER entre empresa e casa; TIRAR só apaga o que foi feito pelo botão (o feito à mão só desliga); MEUS RECEBIMENTOS mantém o histórico mesmo depois de a conexão acabar (lê os lançamentos ligados) e "não recebi" conta como a receber.
  Sem SQL novo (a resposta do cartão já existia). teste_conexoes (+10) 0 falhas × 1280/390; agenda 0; vigia ✅. bw-conexoes v7, bw-conexoes-lancar v3, conexoes.js v7, layout v115, sw v438.
  PENTE FINO 385: dado que existe nos DOIS lados (empresa paga, pessoa lança) nunca é sincronizado por cima: cada lado é dono do seu registro e a ligação é só um aviso + uma ação de um toque (atualizar, manter, tirar, ligar); o lado de quem paga só recebe a CONFIRMAÇÃO (recebi / não recebi), nunca o controle pessoal de quem recebe.
- 11/12/2026 19:45 · Claude (dono mandou o DAS de nov/2026: R$ 3.516,51; "ela considerou o que está em nota fiscal… tinha três NF-e, o restante foi informal"): decomposta a guia (anexo I 4% em R$ 80.000 + anexo III 6% em R$ 6.950 − ISS retido em R$ 5.000) — o app contava R$ 24.400 sem nota. SEM NOTA FISCAL em RECEBI, evento e na tabela da Configuração fiscal + CONFERIR COM A GUIA REAL. Anderson aceitou a conexão (ativa, 13 cartões) e abriu EVENTOS procurando os trabalhos → aviso em Eventos levando a Conexões. teste_fiscal_nota (novo), fiscal, lancamentos, servico_produto, evento_dias, prolabore, conexoes 0 falhas; vigia ✅. fiscal.js v4, fiscal-pagina v4, lancamentos v16, sw v441. PENTE FINO 387. Pró-labore ⇩ PUXAR ainda conta o informal na receita (a ver).
- 12/12/2026 00:00 · Claude (dono: "hoje" — app do PC no fim do dia): APP BW 1.9.88 a partir do pacote PUBLICADO 1.9.87 — destino conexoes, cópia sem internet com o site de hoje (assistente PRO × FREE e autonomia, conexões, vouchers/PRO, lentidão e toque no iPhone, sem nota), novidades; teste-app ✓; pacote 86,4 MB. Manual/tutorial do app não mexidos (regra de 10/12).
- 16/12/2026 13:20 · Claude (dono: "faça isso em tudo, varra as ferramentas e otimize os espaços, sempre mantendo só o título na mostragem"): SÓ O TÍTULO em todas as listas de
  registros da 1ª varredura — fixos do negócio (Lançamentos), equipes de trabalho (Gestão de pessoas), fila do agente de vendas e mensagens prontas (Funil), posts (Redes sociais),
  notícias, programas de milhas, cartões dos Tutoriais, trilhas da Academia, cartões das Conexões e registros de Meus dados: cada item mostra só o título, a seta ▸ abre e
  ▾ ABRIR TODOS fica lembrado no aparelho. Um mecanismo só (layout.js BWSoTitulo) — lista nova = uma linha. Já estavam assim: lançamentos, eventos e blocos das galerias.
  teste_so_titulo (novo, 9 listas × 1280/390) 0 falhas; lancamentos_setas, layout 0 falhas; vigia ✅. NÃO testado no ar nem em aparelho; Conexões e Meus dados sem teste
  automático (pedem login/dados próprios). Ficaram de fora nesta passada (já são linhas curtas ou são tabelas): colaboradores, clientes, contas, orçamento familiar, reserva,
  investimentos, orçamentos, chaves Pix. layout.js v128, brightway.css v60, sw v488. PENTE FINO 418.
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
