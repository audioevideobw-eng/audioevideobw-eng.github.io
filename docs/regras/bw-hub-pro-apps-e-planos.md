# BW Hub Pro (apps), apps independentes, planos PRO e vouchers

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Catálogo único de apps em assets/bw-apps.js, instalar só mostra/esconde, app abrindo sozinho (?app=), página de abertura de cada app, plano FREE/PRO lido do servidor, vouchers e presente de 7 dias.

**Arquivos principais:** central.html, assets/bw-apps.js, bw-solo.js, app-inicio.js, bwapp.html, pro.html, assets/bw-plano.js

## Regras e erros já vividos nesta área (7)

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
266. APP INDEPENDENTE (dono, 29/11): página de ferramenta com ?app=ID (lista SOLO_PAG no layout.js) vira o app sozinho — bw-solo.js esconde a plataforma,
     exige a Conta BW (login.html?app=&volta= valida volta por regex) e o nome guardado em sessionStorage só vale em janela instalada/app do PC. Regra de
     visual com display:…!important em cartão de galeria precisa da exceção a[data-bwa-oculto]{display:none!important} (app desinstalado reaparecia).
270. APPS BW GESTÃO NEGÓCIO e BW GESTÃO CASA (dono, 29/11): independentes (?app=negocio|casa), com o assistente e os modos; Lançamentos e Painel
     abrem travados no ambiente do app (sem a aba do outro); links das páginas do app levam o ?app= (BWSolo.comApp) (auto: docs/testes/teste_apps_gestao.py).
272. INÍCIO DE CADA APP (app-inicio.html?app=ID + assets/app-inicio.js; dono, 29/11: "a página principal será reformulada para cada app… moderno e
     comercial, mantendo a pegada de assistente e scroll"): UM desenho para todos os apps, conteúdo por app numa entrada de C (h frase, f o que é,
     d cartões, p 3 passos, a atalhos, q 3 pedidos ao assistente) — app novo = linha no bw-apps.js + entrada em C (o teste percorre TODOS os ids do
     catálogo). Abre como app sozinho (layout SOLO_PAG "app-inicio": "*", assistente sempre à vista), com a caixa do assistente (bw-pede.js) e os pedidos
     prontos, cartões numa faixa que rola para o lado, apps do mesmo pacote e, nos de gestão, os números do mês (ambiente.js). O nome do app na barra
     (bw-solo HOME) e o ícone próprio (bwapp.html) levam a ela; ▶ ABRIR da Central também. Modo PRETO E BRANCO continua o padrão e os modos continuam
     valendo (cores da página = cor do app em --ai-cor) (auto: docs/testes/teste_app_inicio.py).
277. VARIÁVEL DE MODO QUE NÃO EXISTE = cor de reserva em TODOS os modos: o BWAviso usava --m-txt/--m-card (os nomes certos são --m-texto/--m-cartao/
     --m-linha) e no PRETO E BRANCO saía letra escura sobre caixa escura no ecossistema inteiro. Antes de usar uma --m-*, conferir o nome no modos.js;
     conferir com foto em pb, dark, suave e grafite (claro e escuro), não só no modo de sempre. Item ativo do menu lateral NUNCA com style="color:var(--gold)"
     (no pb o dourado é quase preto sobre o menu preto) → classe .ativo com a cor do modo. FOTOS E DOCUMENTOS → PDF (assets/pdf-fotos.js): cada mídia
     já aparece como PÁGINA (prévia e PDF saem do MESMO desenharPagina), a folha fotografada é achada e endireitada sozinha (Otsu + maior mancha +
     quatro cantos + perspectiva), MELHORAR O TEXTO (documento = dividir pelo fundo desfocado), várias mídias por página, NOVA PÁGINA com ADICIONAR MÍDIA;
     nada sai do aparelho (vigia 7.8w). <label> de seletor de arquivo com o input por cima precisa de position:relative (senão o input cobre os botões
     de baixo — o PRETO E BRANCO do editor "não clicava"). Id de <style> injetado por JS é ÚNICO entre arquivos (bw-apps.js e bw-assinar.js usavam
     "bwaCss" e a janela 🔏 ASSINAR abria sem estilo desde 29/11) (auto: teste_pdf_fotos.py, teste_assinatura.py, vigia 7.8x).
284. APP NOVO NO CATÁLOGO (bw-apps.js) entra instalado também para quem já salvou a lista de apps: campo `desde` (carimbo do lançamento) —
     instalados() acrescenta o app se a lista salva é mais antiga; desinstalar depois grava a lista nova e ele fica fora. Sem isso, a novidade
     só apareceria em DISPONÍVEIS no BW Hub Pro. BW ACADEMIA IA: aulas só como dados (assets/academia-aulas.js), progresso na conta
     (acad_progresso em CHAVES), certificado PNG feito no aparelho, nenhuma IA chamada (vigia 7.8y). Conteúdo novo de curso = conferido contra o que
     os apps fazem de verdade (o rascunho do MAESTRO dizia que mensagens "saem sozinhas", que o BW PROMPT melhora pedidos e que o assistente resume
     áudio — nada disso existe).

## Pendências abertas (10)

- [ ] (23/12) GRAVADOR DE TELA (Marketing → GRAVADOR DE TELA): dono gravar no PC pelo Chrome (tela inteira + "Compartilhar áudio" + microfone externo), conferir o som do computador e o do microfone no arquivo; no celular, gravar o áudio. FALTA: gravador de tela DENTRO do app Android (parte nativa + declaração no Google Play, precisa do "sim") e aparecer no BW Hub Pro como app.
- [ ] (23/12) teste-electron.mjs do pacote do PC falha 1 conferência desde antes da 1.9.95 (BW CENTRAL: --bw-app=fotos abre app-inicio.html?app=fotos e o teste espera fotos.html): atualizar o teste ou conferir o comportamento.
- [ ] (13/12) PRESENTE DE 7 DIAS: SQL rodado 17:15. Falta alguém com conta FREE abrir o presente (teste real da animação e da voz no celular). App do PC do fim do dia: incluir BW REDES (app/apps/lista.json, redes.ico, DESTINOS, PAGINAS).
- [ ] (11/12 16:30) GOOGLE PLAY — configuração do app 11/11 CONCLUÍDA (ficha com as 10 imagens e marcação de IA, login do revisor, Público-alvo 18+ com bloqueio de menores, Segurança dos dados enviada). Conta de revisor brightwayhubpro+revisor@gmail.com criada pelo dono e deixada PRO sem prazo (bw_planos, obs 'revisor Google Play'). Faixa Testes fechados - Alpha com Brasil e lista Testadores BW (22); versão 1.0.219 (.aab) ENVIADA PARA REVISÃO em 11/12 16:45 (até 7 dias). 18/12 21:30: APROVADO e no ar para testadores desde 11/12 17:12 (Alpha, 1.0.219, Brasil, lista Testadores BW 22), mas 0 testadores participando — o Google não avisa ninguém. Falta: dono mandar o link de adesão (play.google.com/apps/testing/com.bwaudiovisual.bw) aos 22; 12 aceitarem e instalarem; 14 dias com eles; 23/12 00:15: .aab 1.0.309 (run 309) ENVIADO PARA REVISÃO no Alpha; 22/12 19:31: 1.0.306 APROVADO e no ar; lista com 27; 19/12 10:55: .aab 1.0.289 (run 289) ENVIADO PARA REVISÃO no Alpha, notas pt-BR (dono: 'faça isso'); lista agora com 24; depois Candidatar-se à produção.
- [ ] (11/12) VOUCHERS no ar (SQL rodado 12:45): dono gerar um voucher em Configuração (ADM) → VOUCHERS DO PRO e pedir a alguém com conta FREE para ativar em Configurações → MEU PLANO (é o teste que falta).
- [ ] (11/12) PAGAMENTO → PRO AUTOMÁTICO (decisão do dono: Mercado Pago = mensalidade do app/assistente PRO; Hotmart = cursos PRO em pacotes mensal/anual que já levam o acesso à plataforma): falta o dono criar as contas de vendedor, definir preços/pacotes; Claude faz os 2 webhooks (Edge Functions) que gravam em bw_planos com a data de validade.
- [ ] (11/12) BW SMART · PRO no ar (SQL e função publicados 12:35): dono testar a caixa do assistente logado (deve aparecer BW SMART · PRO · Claude Sonnet). Limite mensal da Claude Console baixado para US$ 200 (11/12, pedido do dono).
- [ ] (30/11) Narração do tutorial do BW Hub Pro na voz do dono (o cartão do PC já virou BW HUB PRO na 1.9.77).
- [ ] (29/11) BW CENTRAL: dono atualizar o BW do PC para 1.9.67, abrir BW CENTRAL, desinstalar e instalar um app (ex.: BW PDF) e conferir o ícone
      "BW PDF" na Área de Trabalho abrindo direto no PDF; no celular, ↗ CRIAR ÍCONE de um app. Decidir: conta nova começa com o combo inteiro
      (hoje) ou só com alguns apps? BW-Setup.exe 1.9.67 depende do PC do dono (quem tem o BW atualiza sozinho).
- [ ] (01/12) GOOGLE PLAY: conta PESSOAL "BW Hub Pro" CRIADA e paga (ID 8207743777271864892, brightwayhubpro@gmail.com). Feitos (01/12 10:21): NÃO COMERCIANTE (público vê só nome,
      e-mail e país; mudar quando houver assinatura) e documento enviado (Google validando, dias). Falta o dono: entrar no app Play Console num Android de verdade e, depois, validar o telefone. Aí o Claude cria o app
      (com.bwaudiovisual.bw, chave do BW), ficha da loja e o teste fechado (12 testadores, 14 dias). 01/12 10:27: dono já tem as 12 pessoas — falta mandar os e-mails Gmail delas (só na conversa, NUNCA no repositório).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 11/12/2026 12:30 · Claude (dono: "crie o tutorial de quem quiser virar PRO" + "voucher promocional: pessoas que considero, Black Friday, estreia, teste de 7 dias"): página pro.html
  COMO VIRAR PRO (FREE × PRO, 5 passos pelo voucher em Configurações → MEU PLANO, compra "disponível em breve", dúvidas) com link no cartão MEU PLANO; VOUCHERS DO PRO (ADM)
  ganharam CAMPANHA (presente, teste grátis, estreia, Black Friday, promoção, brinde de curso), 15 dias e "Outro" (dias livres). Conta sem confirmar liberada; limite da Claude
  Console US$ 200. O SQL docs/sql/2026-12-11-vouchers.sql AINDA NÃO FOI RODADO (conferido no banco) — aguarda o "sim". Vigia ✅. Atenção: outra sessão está mexendo no mesmo
  repositório ao mesmo tempo (login e vouchers saíram dela) — sempre git pull antes de editar.
- 11/12/2026 12:45 · Claude (dono: "sim"): VOUCHERS NO AR. SQL docs/sql/2026-12-11-vouchers.sql rodado no Supabase (SHA-256 conferido no editor; conferência rls true/true, 0 regras, formato ok). Teste no ar — visitante: tabela e as 3 funções = 401; logado ADM: voucher de TESTE criado (formato certo), apareceu na lista, ler a tabela direto = permission denied, ativar na conta do dono = JA_SEM_PRAZO (não gasta o código), cancelado (0 de teste sobrando). NÃO testado: ativar de verdade numa conta FREE (precisa de uma segunda conta).
- 11/12/2026 16:10 · Claude (dono: "começar pelo google play" / "faça"): Play Console — app BW Hub Pro criado (pacote com.bwaudiovisual.bw); política de privacidade, sem anúncios, apps governo/financeiras/saúde = não, classificação IARC concluída, categoria Atividade Comercial e contato, nome e descrições da ficha e segurança dos dados (nome, e-mail, IDs, financeiro, fotos/vídeos opcionais, voz temporária, calendário, arquivos, conteúdo do usuário; nada compartilhado; HTTPS; exclusão em privacidade.html#excluir, que já cita BW Hub Pro). Nenhum arquivo do site mudou.
- 12/12/2026 00:00 · Claude (dono: "hoje" — app do PC no fim do dia): APP BW 1.9.88 a partir do pacote PUBLICADO 1.9.87 — destino conexoes, cópia sem internet com o site de hoje (assistente PRO × FREE e autonomia, conexões, vouchers/PRO, lentidão e toque no iPhone, sem nota), novidades; teste-app ✓; pacote 86,4 MB. Manual/tutorial do app não mexidos (regra de 10/12).
- 13/12/2026 16:55 · Claude (dono: "pode ser só para os PRO" no colar relatório; "aparece um presentinho, ele clica, o presente se abre com uma luz e efeitos, o assistente aparece e
  diz: agora você é PRO por 7 dias, aproveite… melhor que voucher… gera automaticamente e começa a correr o tempo"): PRESENTE DE 7 DIAS DE PRO para toda conta (nova ou antiga),
  uma vez por conta, aberto quando a pessoa quiser. Botão do presente ao lado do selo PRO (topo e menu; no celular ocupa o lugar do selo) e em Configurações → Meu plano; tocar
  mostra a caixa, tocar na caixa chama bw_presente_abrir e roda a animação (tampa voa, raios de luz, faíscas, o assistente sobe e fala a frase; diz até quando vai o PRO);
  o plano vira PRO na hora e o botão some. pro.html conta do presente. SQL docs/sql/2026-12-13-presente.sql (tabela bw_presentes sem regra, função bw_presente_abrir atômica,
  bw_plano_meu devolve presente novo/aberto/nao; PRO sem prazo não tem presente; PRO com prazo soma 7 dias) ESCRITO, NÃO RODADO: sem ele nada aparece. Teste novo
  docs/testes/teste_presente.py (1280/390/360, banco simulado) e teste_layout 0 falhas; vigia ✅. NÃO testado no ar nem com a voz em aparelho real. layout.js v121,
  brightway.css v58, bw-plano.js v2, sw v462. PENTE FINO 399: benefício dado uma vez por conta = tabela com a conta como chave + função definer que grava de forma atômica
  (insert … on conflict do nothing + row_count) e só então muda o plano; mostrar a caixa não ativa nada — ativa o toque de abrir; a animação só roda depois do "ok" do servidor.
- 13/12/2026 17:15 · Claude (dono: "Sim"): PRESENTE DE 7 DIAS NO AR. SQL docs/sql/2026-12-13-presente.sql rodado no Supabase (SHA-256 bd38bd98… conferido no editor; 1 linha de conferência). Teste no ar — visitante: abrir o presente, ler a tabela e ler o plano = 401; logado (dono): tabela bw_presentes = permission denied e bw_plano_meu devolve presente "nao" (PRO sem prazo, como previsto). NÃO testado: abrir o presente de verdade (precisa de uma conta FREE; o Claude não cria contas). Proteções contra várias contas (código por e-mail, um por aparelho) NÃO feitas por decisão do dono ("o uso da API só ocorre quando o sistema é utilizado"); fica o teto de US$ 180/mês.
- 13/12/2026 17:20 · Claude (dono: "crie o ícone de app e disponibilize no BW Hub Pro para app separado"): app BW REDES (id redes, roxo, Pacote Gestão) no catálogo (bw-apps.js, com `desde`), ícones e manifesto (icons/apps/redes), abertura própria (app-inicio), abre sozinho (?app=redes, com o assistente) e o cartão de Marketing ganhou o ícone do app. central, app_inicio (24 apps), redes, layout, apps_gestao 0 falhas; vigia ✅. App do PC (lista.json, .ico, DESTINOS): no pacote do fim do dia. layout.js v122, bw-apps v11, bw-solo v7, app-inicio v7, sw v464.
- 13/12/2026 18:50 · Claude (dono: "faça o seu que eu vou fazer testes"): MURAL — fechamento do meu lado. Redes sociais: botão 📣 em cada post com link avisa as conexões pelo mural (confirm antes; mesmo BWMural.criar). Privacidade (item 5) e Segurança e seus dados (tabela de compartilhamentos) ganharam a linha do mural. Tour: novidades MURAL DAS CONEXÕES e PRESENTE DE 7 DIAS DE PRO. Texto das mudanças do dia entregue ao dono para a equipe de marketing. teste_redes (+3), tour, mural 0 falhas; vigia ✅. redes-pagina v2, bw-tour v9, sw v466. NÃO feito: escolher para quem vai o aviso (aguarda decisão do dono; pede SQL).
