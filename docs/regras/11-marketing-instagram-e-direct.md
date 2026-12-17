# Marketing, Instagram, direct automático e medição

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Comentário → direct próprio (bw-ig-direct) em modo híbrido com o ManyChat, regras de palavra por post (o time de marketing cadastra), contagem de visitas por código de origem e o que nunca fazer (postar pelo dono, prometer resultado).

**Arquivos principais:** docs/supabase/functions/bw-ig-direct, docs/instagram-direct/, assets/bw-origem.js

## Regras e erros já vividos nesta área (8)

6. Nenhum `localhost` no código; cadastro com `emailRedirectTo`; volta do Google com `?google=1`; PKCE ligado (auto).
83. Prévia de animação no celular: nada de camada maior que a tela com blur ou mix-blend-mode, nem will-change em cada palavra — o
    iPhone (pior ainda no navegador de dentro do Instagram/WhatsApp) derruba a página por memória ("Um problema ocorreu repetidamente").
    A prévia do celular tira esses enfeites; o vídeo final continua com eles. "N blocos de som" no diagnóstico NÃO prova que há som:
    mostrar também o tamanho médio do bloco e os primeiros bytes.
182. PROXY e EXPORTAR (assets/bw-proxy.js + video-editor.js): o proxy é feito NO APARELHO (requestVideoFrameCallback → VideoEncoder H.264 → MP4 pelo
     mesmo mux do reels-celular; som AAC, e Opus quando o navegador não tem AAC) e mora no IndexedDB (bw_video v2 "proxies") ou na pasta de cache
     escolhida no ⚙ (File System Access). Editar usa o proxy; EXPORTAR usa SEMPRE o original (usarOriginais) no tamanho do preset (SAIDA) e volta
     para o proxy no fim. Preset de rede social = resolução + fps + Mbps + AAC conferidos na página oficial do dia (YouTube 4K 45 Mbps, Full HD 12,
     Instagram 1080 a 10). Biblioteca de terceiros que só um botão usa (JSZip da sequência de imagens) vem de CÓPIA LOCAL e só quando o botão é
     tocado — CDN no <script> da página fez o teste "nada saiu para a internet" falhar. Atributo novo na janela: procurar antes (data-aba já era
     das abas da mídia → data-exaba). Teste confere o tamanho pela conta do projeto (tamReal), não por um número fixo (o "16:9" daqui é 1280×720).
240. MODO DIRETOR (assets/reels-diretor.js; ideia do dono depois de analisar o "vibe directing" do OpenArt Director — só a ideia, nada da interface deles):
     módulo novo de uma ferramenta que já existe fala com ela por uma API exposta (window.BWQuadroDir: estado, trocar, historia, ia, tirarImagem,
     criarImagens, abrirMontar) — nunca reimplementa o quadro nem chama a IA por conta própria (vigia: sem fetch/https/BWSync no arquivo). Aprovar por
     etapa: roteiro editável ANTES de virar blocos; trocar o quadro atual pede confirm(). PEDIR MUDANÇA = a IA devolve só as cenas que mudam ({n,…});
     só elas ganham `mudou` e perdem a imagem "-ia" (CRIAR IMAGENS já pula quem tem imagem, então refaz só essas); editar o bloco à mão ou criar a
     imagem nova tira o selo. Sem conta ou IA fora: roteiro base pelas batidas do tipo de vídeo + o motivo na tela (regra 86). Teste da grade: conta o
     tamanho pelo código (3 × 360 + 4 × 6 = 1104), não de cabeça (auto: docs/testes/teste_diretor.py).
256. CARROSSEL CONTÍNUO (FOTO COLAGEM, dono 28/11: "carrossel para Instagram, fotos contínuas e vídeos, áudio com músicas sem direitos autorais"): formatos
     car45/car11 + P.slides (2–10; > 10 estoura o canvas do iPhone). Grade que depende de N tem `gera(n)` e só se lê por layDe(p) (o vigia não pega:
     `LAY[...].cels` de uma grade gerada é [] e a colagem "fica vazia"). Saída por slide com render({janela}); animação por slide; música contínua
     entre os vídeos (início k·d). Vídeo num lugar: dimensões por videoWidth e seeked antes de cada quadro. TRILHAS DA CASA = assets/bw-trilhas.js,
     compostas no aparelho (vigia 7.8t: sem rede nem arquivo de música de fora); nunca pôr música de terceiros na biblioteca de todos (regra 178).
     Revisar a FOLHA de todos os modelos (títulos encostavam nas fotos da emenda) (auto: docs/testes/teste_colagem_carrossel.py).
397. DUAS FERRAMENTAS QUE RESPONDEM O MESMO PÚBLICO (ManyChat × direct próprio, 13/12): cada item (post) tem UM dono numa lista que as duas
     respeitam (bw_ig_posts; fora da lista = o padrão), e a ferramenta nova nasce com MARCO ZERO (só age no que acontecer depois de ligada) —
     senão, no dia da troca, quem já foi atendido pela antiga recebe tudo de novo. Credencial colada num Secret e copiada para o banco
     (token renovado) guarda a impressão digital da colada: colou outra = vale a nova na hora. Renovação que pode falhar (Meta exige 24 h)
     nunca derruba a rodada: anota e tenta no dia seguinte. Parou = aviso vermelho no painel do ADM com o que fazer.
407. APP DA META PARA O DIRECT (14/12, docs/instagram-direct/RELATORIO-2026-12-14.md): app novo da Meta (2026) só tem o LOGIN UNIFICADO — exige portfólio
     empresarial (grátis, verificar depois), uma CONFIGURAÇÃO do Login do Facebook para Empresas (modelo da Meta: token de usuário do sistema, nunca expira) e a conta
     como Testador do Instagram ESCOLHIDA NA LISTA (digitar dá "Invalid id"; o convite se aceita em instagram.com/accounts/manage_access/). O token sai EAA… (Facebook,
     graph.facebook.com), não IGAA… (Instagram) — a mesma chamada em graph.instagram.com dá "Cannot parse access token". Função que recebe token colado: limpa espaços e
     detecta o tipo pelo prefixo (o dono diz só as 4 primeiras letras; nunca o token). Painel do app Claude não abre janelinha de login sozinho e corta tabela larga:
     passo com login/popup = no Chrome do dono.
381. trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.

## Pendências abertas (5)

- [ ] (14/12 15:50) DIRECT: "sim" para publicar a bw-ig-direct adaptada; depois comentar AULA de outra conta num post do direct e conferir o painel; equipe desliga o ManyChat nos posts que ficam com o direct.
- [ ] (13/12) REDES SOCIAIS: dono (PRO) colar um relatório real da Muse em Marketing → Redes sociais → COLAR RELATÓRIO (ou na caixa do assistente) e dizer o que a IA errou. DECIDIDO 13/12 16:44 (dono: "pode ser só para os PRO"): o colar fica só no PRO. Etapas seguintes: YouTube e Instagram automáticos; depois Meta/TikTok (aprovação). Entra no app do PC do fim do dia.
- [ ] (01/12) @bwhubpro: postar o 1º Reels (gestão) e avisar → Claude liga a automação GESTÃO no ManyChat nesse post; idem CRIAR e PDF nos seguintes.
- [ ] (28/11) CARROSSEL: dono montar um carrossel contínuo com fotos reais, baixar os SLIDES e postar no Instagram; testar um vídeo num lugar e as TRILHAS DA CASA no celular.
- [ ] (17/11) MOBILE: conferir se o Instagram aceita o vídeo feito no celular; decidir sobre app de loja (App Store/Google Play).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 13/12/2026 12:55 · Claude (dono: "sim" + "faça tudo o que for necessário"): MEDIÇÃO POR CÓDIGO DE ORIGEM no ar. SQL docs/sql/2026-12-13-origens.sql rodado (SHA-256 conferido no
  editor; rls true, 0 regras): tabela bw_origens só com CONTAGEM (dia + código + evento + alvo; sem conta, e-mail, IP nem aparelho), gravada pela função bw_origem_registrar
  (teto de 20 mil eventos e 60 códigos por dia) e lida só pelo ADM (bw_origem_resumo). Novo assets/bw-origem.js em materiais.html, academia.html e login.html: com ?o=código conta
  a VISITA, o PLAY do vídeo, o PDF baixado e a CONTA criada (o código fica 7 dias no aparelho); sem código nada é enviado. Configuração (ADM) ganhou ORIGEM DAS VISITAS (REDES)
  (hoje / 7 / 30 / 90 dias por código) e LINKS PRONTOS para copiar. Privacidade ganhou a linha da contagem. Teste no ar como visitante: ler e gravar a tabela = 401, resumo = 401,
  código inválido não grava, código válido grava; linha de teste apagada (0 linhas). Vigia: bw-origem.js só chama bw_origem_registrar. materiais, academia, aceite, xss, layout
  0 falhas. sw v454. PENTE FINO 396: medição de visitante é SÓ contador agregado (upsert n+1 por dia/código/evento), por função definer com lista fechada de eventos, regex no
  código e teto diário — nunca linha por visita nem identificador; o arquivo que mede é separado do que desenha a página (materiais.js continua sem rede).
- 13/12/2026 13:20 · Claude (dono: "uma área onde todo o material estará lá, com nome e o PDF disponível para download" — link único do ManyChat): materiais.html?m=todos = TODOS OS MATERIAIS (cada PDF com nome, o que tem dentro e ⬇ BAIXAR / ABRIR / ▶ AULA na própria linha, sem conta); material aberto ganhou "Ver todos os materiais". teste_materiais (+3) 0 falhas; vigia ✅. materiais.js v3, sw v456.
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
- 13/12/2026 16:05 · Claude (dono: "vamos iniciar a construção da página de Redes Sociais, comece como recomendou" + "o PRO tem o assistente como base de gestão, o Free acessa a
  página e alimenta manualmente"): página REDES SOCIAIS (redes.html) em Marketing e no CRM (menu, botão em Marketing, cartão do CRM, acesso rápido, "abre redes sociais" no
  assistente). Indicadores de Instagram, YouTube, TikTok e Facebook: seguidores e crescimento, alcance, visualizações, interações, engajamento médio, posts no período; O QUE ESTÁ
  FUNCIONANDO (formato que mais engaja, melhor dia, post campeão, rede que mais cresceu); cada rede; linha mês a mês; média por formato; lista de posts com ordenar, ✎ e ✕;
  ＋ POST e ＋ NÚMEROS DO MÊS (FREE e PRO); 📋 COLAR RELATÓRIO (PRO: a IA lê, prévia, ✓ LANÇAR; FREE: explicação + caminho do PRO); relatório colado no assistente leva para a
  prévia (PRO). Conta vazia vê EXEMPLO só na tela. Chave nova mkt_posts (CHAVES + vigia). Testes: docs/testes/teste_redes.py (1280/390 × FREE/PRO, IA simulada) 0 falhas;
  layout, agente_mexer, pede, crm 0 falhas; vigia ✅. NÃO testado no ar com a IA real nem com um relatório real da Muse. A equipe de marketing sugeriu liberar o colar para
  todos nesta fase — aguardando o dono confirmar (hoje vale a decisão dele: PRO). layout.js v120, bw-sync ?v=20261213, bw-agente v34, bw-pede v8, bw-tour v8, sw v461. PENTE FINO 398.
