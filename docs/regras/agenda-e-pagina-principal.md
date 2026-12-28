# Agenda, página principal, atalhos e ambientes

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Página do robô com telas girando, caixa do assistente e 6 atalhos; Minha empresa e Minha casa geradas por script; agenda por ambiente com eventos de vários dias e concluir.

**Arquivos principais:** index.html, assets/portal.js, home-apps.js, home-agendas.js, assets/agenda.js, docs/automacoes/gerar-ambientes.py

## Regras e erros já vividos nesta área (19)

35. Classe CSS de estado/variante nunca repete o nome de um bloco que já existe (a aba AGENDA com class="ag" herdou a moldura do
    contêiner .ag da agenda inteira) → prefixo próprio (ab-pend / ab-ag).
36. Concluir na AGENDA: tarefa → feitos da tarefa; conta da casa → c3 "Sim"; retorno do CRM → prox.feito; evento/montagem/fixo/cachê →
    agenda_feitos (em CHAVES). Quem mostra avisos (sino, agente do CRM) ignora o que foi concluído.
58. Botão que muda a CONDIÇÃO de algo (finalizar, recebido, pago, aprovado…) usa a animação comum do layout.js (BWConcluir): o ouvinte
    reconhece data-fin/data-agd/data-pago/data-pg/__togglePago/data-a="st"; botão novo usa data-bw-status="ok|volta" + data-bw-msg + data-bw-id,
    e o cartão/linha leva data-bw-card="ID" (para acender em verde mesmo depois do redesenho/troca de aba). Voltar atrás = sem confete.
    Cores das condições em .tag: up verde (feito/recebido/pago), dn vermelho (não recebido/não pago), mid âmbar (andamento), azul
    (confirmado), cinza (orçamento). A AGENDA (.ag) faz a própria festa — o ouvinte ignora o que está dentro dela (auto: teste_concluir.py).
67. VOZ DO NAVEGADOR (speechSynthesis): a primeira fala precisa nascer DENTRO de um toque (iPhone/Android) → fala muda no toque do robô
    (destravar); nunca speak() logo depois de cancel() (o Chrome engole) → só cancela se estiver falando e espera 120 ms; se a fala não
    começar em 3 s, tenta a voz padrão e avisa na tela (volume de mídia / silencioso). Sem regex com lookbehind (Safari antigo quebra o arquivo todo).
    "Eventos dispararam" no teste NÃO prova que o dono ouviu — perguntar em qual aparelho/navegador.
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
119. Recortar desenho com fundo PRETO e brilho (robô): alfa = o maior entre a SILHUETA cheia (pixels claros → fechar → preencher buracos, para o
     visor escuro não ficar vazado) e o BRILHO (clareza do pixel); no halo, dividir a cor pela clareza para tirar o preto. Conferir sobre um fundo
     colorido. Imagem grande em WEBP (85 KB contra 447 KB em PNG), sempre binária. Padding/gap em % num item posicionado contam pela largura
     do PAI, não do item (as telas do Início ficaram com 84 px de respiro) → usar clamp() em px/vw. Elemento que não para de se mexer (roda que
     "respira") nunca fica estável para o Playwright: clicar com force e, se outro item cobre o centro, num canto visível (position).
154. APP BW = SOFTWARE, não site (dono, 22/11): a janela abre MAXIMIZADA (--start-maximized); a 1ª tela é a ABERTURA (app/index.html, núcleo em
     tela cheia + BRIGHTWAY · SEU SOFTWARE INTELIGENTE + ENTRAR no centro) e o ENTRAR leva à página do robô (index.html). As ferramentas do PC
     ficam em app/index.html#pc (link da abertura e botão ⌂ BW). Dentro do app as páginas da plataforma ganham html.bw-no-app (modos.js, quando
     window.BW_APP existe): menu lateral SEMPRE escondido (☰ abre por cima, toque fora fecha), sem abas de celular, largura total e tudo que tem a
     classe so-web some (APP DOWNLOAD, instalar no celular, BAIXAR O APP). Opção nova que só serve na web = classe so-web.
169. MENU de caixa dentro de bloco com z-index baixo fica ATRÁS do que vem por cima (roda do robô, botão do Tio Cláudio): o menu vai para o
     <body>, position:fixed, z-index alto, reposicionado no scroll/resize (bw-pede.js). Fechar no scroll quebrava: o clique do teste rola a
     página antes. Teste: elementFromPoint em vários pontos do menu = o próprio menu (teste_pede.py).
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
235. O ROBÔ É O ASSISTENTE (dono, 25/11): nunca escrever "Tio Cláudio" numa página; texto fixo = "o assistente", fala do robô = BWAssistente.quem()
     (o nome que a pessoa deu em MEU ASSISTENTE). Preferência do assistente (nome, visual, cor, voz) é do APARELHO (ui_assistente), nunca da
     conta. Ferramenta ASSISTENTE DE TEXTO continua com o nome completo para não confundir (auto: vigia 7.8n).
272. INÍCIO DE CADA APP (app-inicio.html?app=ID + assets/app-inicio.js; dono, 29/11: "a página principal será reformulada para cada app… moderno e
     comercial, mantendo a pegada de assistente e scroll"): UM desenho para todos os apps, conteúdo por app numa entrada de C (h frase, f o que é,
     d cartões, p 3 passos, a atalhos, q 3 pedidos ao assistente) — app novo = linha no bw-apps.js + entrada em C (o teste percorre TODOS os ids do
     catálogo). Abre como app sozinho (layout SOLO_PAG "app-inicio": "*", assistente sempre à vista), com a caixa do assistente (bw-pede.js) e os pedidos
     prontos, cartões numa faixa que rola para o lado, apps do mesmo pacote e, nos de gestão, os números do mês (ambiente.js). O nome do app na barra
     (bw-solo HOME) e o ícone próprio (bwapp.html) levam a ela; ▶ ABRIR da Central também. Modo PRETO E BRANCO continua o padrão e os modos continuam
     valendo (cores da página = cor do app em --ai-cor) (auto: docs/testes/teste_app_inicio.py).
286. TUTORIAIS REFEITOS (01/12): os caminhos que passam por MINHA EMPRESA/MARKETING tocam ANTES no título do bloco (h3[data-seta=…], os blocos começam
     fechados desde 29–30/11) — o clique forçado num cartão escondido "funcionava" na captura e a foto mostrava o caminho errado. Roteiro com data fixa
     (evento 03/12) não pode tocar em "próximo mês" às cegas: só se o item não estiver na tela. Rever a FOLHA DE CONTATO pegou a ficha do CRM ilegível
     no modo claro (fundo escuro escrito na página) → regras .crm-caixa no modos.css. Lista com roleta no celular: o texto diz "passe o dedo para o lado".
373. Abas AGENDA EMPRESA / AGENDA CASA (assets/home-agendas.js, só a página principal): presas na tela, na borda do CONTEÚDO (fora do menu lateral do PC),
     folha com os próximos 7 dias por BWAgendaItens(ini, fim, amb) — só leitura. Cartões de evento começam FECHADOS (ev_<id> em ui_dobras; o recém-criado
     abre); teste que clica em botão do cartão abre a seta antes (auto: docs/testes/teste_atalhos.py).
388. PESO AO ABRIR (11/12, dono: "o app parece pesado e lento"): 20 páginas (inclusive a página principal) carregavam pdfmake + fontes + heic2any +
     tesseract (~3,5 MB) sem usar — quem precisa já carrega na hora (bw-leitor, bw-anexos). Biblioteca de fora só entra no <head> da página que A USA;
     o resto é carregado quando o botão é tocado. O sw.js baixava 42 arquivos (2,9 MB) a cada publicação: a instalação agora leva só o mínimo e cada
     página é guardada quando é visitada. Medir com performance.getEntriesByType("resource") na página no ar.
398. REDES SOCIAIS (redes.html + assets/redes.js núcleo + assets/redes-pagina.js tela; 13/12, dono: "PRO tem o assistente como base de gestão, o FREE acessa a página e alimenta
     manualmente"): dois dados na conta — mkt_redes (números do MÊS por rede, a mesma lista dos Indicadores do CRM; id rd_AAAA-MM_rede) e mkt_posts (um registro por post; em CHAVES
     + vigia). Rede nova = uma linha em REDES do redes.js. COLAR RELATÓRIO: a IA (bw-ia, nível inteligente) recebe SÓ o texto colado e devolve JSON; o aparelho confere cada número
     contra o texto (12500 ↔ "12.500", "12,5 mil", "12.5K" — o que não bate vem SUBLINHADO), mostra a prévia com NOVO/ATUALIZA e caixinha por item, e só grava no ✓ LANÇAR;
     relançar o mesmo relatório atualiza, nunca duplica (post = rede + link, ou rede + título + data). No assistente, relatório colado (texto longo + 3 palavras de redes + números)
     não passa pelo entendimento comum: PRO vai para a página com a prévia; FREE vê o cartão do PRO. A trava é UMA chave em cada arquivo (COLAR_SO_PRO no redes.js, REDES_SO_PRO no
     bw-agente.js). Caixa de pedido da página principal aceita 12 mil letras (era 1.500 e cortava o relatório calada). Conta pura testada no Node (/docs/testes/teste_redes.py + conta à mão).
445. ABERTURA DAS FERRAMENTAS (23/12/2026 22h45, dono com vídeo do Xiaomi: "carrega bugado versões antigas e depois abre a versão nova"; assets/modos.js):
  o HTML de base de cada ferramenta aparecia cru por 2–3 s no celular (sem menu, com textos antigos) até o código da página reescrevê-lo — parecia "versão velha".
  (a) Cortina no `modos.js` (que toda página carrega no <head>): `html.bw-abrindo body{visibility:hidden}` até o DOMContentLoaded + 1 quadro, trava de 7 s, volta do
  histórico abre na hora. `opacity:0` + `pointer-events:none`, nunca `display` nem `visibility` (com `visibility:hidden` o navegador não baixa a fonte do texto escondido: ela chegava depois de a
  cortina abrir, a página redesenhava atrasada e um teste de toque passou a falhar 1 em 4 — achado na mesma noite). (b) HTML de base de página nova = só o que continua valendo depois do
  código; texto provisório não. (c) Régua: `docs/testes/medir_desempenho.py` (peso, tarefas longas e o que roda com a página parada/escondida) e `teste_abertura.py`.
  (d) Relógio ou laço de desenho só existe enquanto há o que mostrar: liga quando começa, desliga quando acaba e com a tela escondida (achados: roda da página principal a
  60 q/s parada; estado do ao vivo 4×/s sem transmitir).
458. **Galeria da Academia usa a capa REAL do post, nunca uma nova (27/12/2026, dono: "as capas devem corresponder às do Instagram", "não é para gerar novas capas").** Antes de desenhar qualquer imagem para algo que já foi publicado,
  procurar a arte usada: Drive da equipe e o perfil @bwhubpro. A capa que vale é a que está NO AR (a do JSON no Drive era outra). Arquivo em `materiais/capas/<id>.webp`, 720 x 1280; nada escrito por cima da capa (selo e ⬇ ficam embaixo). Na tela ela é um BOTÃO QUADRADO com cantos redondos e sombra (dono, 21h47), e `foco` diz a altura do recorte para o título não ser cortado.
  Prefixo das classes: `bwcp-` (`bwg-` já é do robô). Teste: `teste_materiais.py` confere capa de todo item. Área: Academia e materiais.

## Pendências abertas (7)

- [ ] (10/12) APP BW 1.9.86: dono instalar o BW-Setup.exe novo (ou ATUALIZAR no app) e testar Pró-labore, Serviço × Produto e os atalhos da página principal no PC.
- [ ] (10/12) Testar no celular e no PC os 4 LUGARES DE APP da página principal (escolher, abrir, trocar pelo lápis) e as setas na posição nova.
- [ ] (10/12) Testar no celular e no PC: ACESSO RÁPIDO (eventos ↔ gestão de pessoas), abas AGENDA na página principal, seta dos indicadores e dos eventos.
- [ ] MANUAL A REFAZER (só quando o dono validar o app inteiro, regra de 10/12): acesso rápido, agendas na página principal, setas dos indicadores e eventos, e tudo desde 08/12.
- [ ] (28/11) APP ANDROID: instalar o .apk novo (Downloads → App BW para Android), abrir o editor de vídeo com as fotos .HEIC e tocar no robô do
      assistente (deve pedir o microfone, gravar e responder FALANDO); dizer se ainda fecha.
- [ ] (20/11) APP BW 1.9: dono abrir o BW no PC, tocar em ATUALIZAR quando o aviso aparecer e conferir MINHA EMPRESA, MINHA CASA e APARÊNCIA; fechar as
      janelas pretas do gerador do instalador que ficaram abertas ("Pressione qualquer tecla").
- [ ] (20/11) AMBIENTES: dono conferir na conta dele se cada lançamento antigo caiu no lugar certo (LANÇAMENTOS PJ × PF) e se as tarefas antigas da
      agenda foram para a agenda certa (Pessoal/Casa/Saúde = casa; o resto = empresa). Decidir: INVESTIMENTOS fica em MINHA CASA? o sino de AVISOS
      deve separar empresa e casa? (Manual e pacote 1.9 do app BW: FEITOS 20/11 14:20.)

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 10/12/2026 14:25 · Claude (dono: "ok"): TOUR DE PRIMEIRO ACESSO e NOVIDADES LIGADOS na página principal (assets/bw-tour.js): 9 passos com o lugar aceso e balão (PULAR / VOLTAR / CONTINUAR), mostra na prática (gira a tela, abre a lista de atalhos) sem escolher nada pela pessoa; depois de atualização, O QUE HÁ DE NOVO no 1º acesso; Configurações → ▶ REVER O TOUR / ✨ NOVIDADES. Fica só no aparelho (ui_tour). Passo novo = linha em PASSOS; a cada entrega com novidade para o usuário, um item NO COMEÇO de NOVIDADES com v maior. Teste automático não recebe o tour sozinho (navigator.webdriver, salvo window.__bwTourTeste). docs/testes/teste_tour.py 0 falhas (1280/390). sw v412.
- 10/12/2026 17:40 · Claude (dono: "vamos gerar o instalador pc e eu vou testar"): APP BW 1.9.86 a partir do pacote PUBLICADO 1.9.85 — destino prolabore e prolabore.html na cópia sem internet (refeita com o site de hoje: pró-labore, serviço × produto, atalhos e tour da página principal), novidades; teste-app ✓; pacote publicado (86,3 MB). BW-Setup.exe 1.9.86 gerado pelo Claude no PC e publicado (48,5 MB, versão conferida dentro do .exe). Manual e tutorial do app não mexidos (regra de 10/12).
- 11/12/2026 17:35 · Claude (dono: "cadastro um evento e aparece uma notificação para autorizar a agenda ser preenchida… coloco PG no cachê e um sinal aparece para ele nas notificações e é lançado na área correta"): CONEXÕES — (1) trabalho novo chega no SINO de quem foi escalado com ✓ PÔR NA MINHA AGENDA / RECUSAR; até responder, a agenda mostra "A confirmar —" apagado; aceitar = presença confirmada para quem escalou. (2) cachê que vira PAGO depois da conexão (a 1ª leitura só guarda o estado, o histórico não avisa) → sino "Cachê pago" com LANÇAR NA MINHA EMPRESA (neg_fluxo, Entrada) ou NA MINHA CASA (casa_orcamento, Receita); a escolha fica lembrada por conexão (TROCAR LUGAR); valor escondido = a pessoa digita; id cx_<cartão> = nunca duas vezes; nada sem o toque. Desmarcou o PAGO depois de lançado → aviso "confira o lançamento" (o lançamento não é apagado). MEUS CACHÊS ganhou LANÇAR e "✓ Lançado". teste_conexoes (+11), agenda, layout, ambientes 0 falhas; vigia ✅. bw-conexoes v5 + bw-conexoes-lancar.js v1 (o lançamento ficou num arquivo só do aparelho para o módulo que compartilha não tocar em dado financeiro — vigia 7.8cx), conexoes.js v5, layout.js v113, sw v436.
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
- 16/12/2026 12:20 · Claude (dono: "crie na gestão de negócio a aba MEU CNPJ… dados mais comuns da empresa… automação para enviar dados de recebimento, chaves pix e conta bancária, com botão
  enviar para o wpp ou compartilhamento"; mandou o cartão CNPJ e o formato da mensagem da conta como exemplo): página MEU CNPJ (cnpj.html + assets/cnpj.js) em Minha empresa (botão ao lado de
  Configuração fiscal, menu, acesso rápido, atalho da página principal, "abre meu CNPJ" no assistente, app BW GESTÃO NEGÓCIO). 📤 ENVIAR: DADOS PARA RECEBER / DADOS DA EMPRESA / TUDO JUNTO,
  caixinhas do que vai, valor e "referente a" opcionais, Pix copia e cola, mensagem editável, WHATSAPP (com ou sem número), ↗ COMPARTILHAR e ⧉ COPIAR; 🏢 EMPRESA: identificação, inscrições,
  atividades, endereço e contato, com 📄 LER O CARTÃO CNPJ (PDF lido no aparelho, prévia com caixinhas) e ⇩ PUXAR O QUE JÁ TENHO (orçamento e fiscal); 💳 PIX E CONTAS: incluir, alterar, excluir;
  tocar em qualquer linha copia. Chave nova neg_cnpj (CHAVES + vigia). O leitor foi conferido com o cartão real do dono (todos os campos) e o teste usa dados fictícios. Os dados reais do dono
  NÃO foram gravados por mim (ele digita/lê o PDF na página). docs/testes/teste_cnpj.py 0 falhas × 1280/390; layout, tour 0 falhas; vigia ✅. NÃO testado no ar nem em celular real; QR do Pix em
  imagem não feito. layout.js v126, bw-sync 20261216, bw-apps v13, bw-agente v35, home-apps v5, bw-tour v11, sw v486. PENTE FINO 415. Entra no app do PC de hoje (DESTINOS, PAGINAS).
- 11/12/2026 14:20 · Claude (dono: "confira se está no ar toda a contabilidade"): conferido no site publicado (sw v422): Configuração fiscal, link do contador (contador.html), competência com Escolinha/Melody e os campos novos do evento estavam no ar. Contratado da instalação Sicoob 4.899,50 → 5.000 (ok do Marcos; recebido igual) → novembro bate com o relatório: notas R$ 111.350, serviço R$ 31.350, guia R$ 4.980,50. Faltava a porta de entrada: MINHA EMPRESA não tinha botão para a Configuração fiscal (só o menu) → botão CONFIGURAÇÃO FISCAL ao lado de Indicadores (gerar-ambientes.py). sw v423.
- 23/12/2026 22:57 · Claude: Claude (dono, com vídeo do Xiaomi: 'carrega bugado versões antigas e depois abre a versão nova… teste de otimização do app'): ABERTURA — cortina no modos.js: o HTML de base das ferramentas não aparece mais cru (era a 'versão antiga' de 2–3 s); fica um sinal de carregando até o código da página rodar, com trava de 7 s. DESEMPENHO medido nas 84 páginas (medir_desempenho.py novo): roda da página principal parada deixa de desenhar a 60 q/s (20/s, zero escondida); relógio do ao vivo do REC BW só transmitindo. teste_abertura.py novo (10 páginas em rede lenta, 0 quadro cru). Regra 445. Relatório com achados e 3 propostas que esperam o 'sim' (sw.js cache primeiro para arquivo com ?v=, modelos da colagem sob demanda, assistente depois da abertura): docs/relatorios-area/2026-12-23-plataforma-desempenho-abertura.md. NÃO provado: aparelho do dono.
- 24/12/2026 00:07 · Claude: Claude (dono: 'sim' às 3 propostas de desempenho): (1) sw.js — código com versão (.js/.css com ?v=) sai do aparelho na hora e é conferido na rede por trás; páginas continuam rede primeiro; guarda-volumes próprio que não é apagado a cada publicação e joga fora as versões antigas do mesmo arquivo. No teste, com a rede a 0,6 s por arquivo a página principal monta em 0,1 s na 2ª abertura; arquivo mudado sem subir o ?v= aparece na abertura seguinte. (2) Foto colagem — a maior travada ao abrir era o 'grão' das 8 fotos de exemplo (um seno por ponto): virou conta de inteiros e cada foto só é desenhada quando usada (860 → 116 ms de código no celular imitado). (3) O assistente entra depois que a página abriu e o aparelho ficou livre. CORTINA corrigida: esconde com opacidade em vez de visibility (com visibility a fonte só baixava depois e a página redesenhava atrasada; um teste de toque falhava 1 em 4). teste_sw.py novo. NÃO provado: aparelho do dono.
