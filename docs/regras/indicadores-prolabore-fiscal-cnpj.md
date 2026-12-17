# Indicadores, Pró-labore, Configuração fiscal e Meu CNPJ

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Contas da empresa feitas no aparelho com funções puras testadas contra conta à mão: indicadores (lucro, ponto de equilíbrio, ABC), pró-labore com tabelas de 2026, configuração fiscal com link para a contadora, guia só do que tem nota, MEU CNPJ com envio de dados de recebimento.

**Arquivos principais:** indicadores.html, assets/indicadores.js, prolabore.html, assets/prolabore.js, fiscal.html, assets/fiscal*.js, contador.html, cnpj.html, assets/cnpj.js

## Regras e erros já vividos nesta área (15)

19. Itens só da BW (Config ADM) levam a classe `so-admin` — somem para quem não é admin (auto). O PAINEL FINANCEIRO é de TODAS as contas (desde 14/11).
149. CAMADAS DINÂMICAS no editor de vídeo: id = família + número (v1, v2, v3… · tx, tx2… · a1, a2, a3…), lista calculada por trilhas() — nunca uma
     lista fixa de ids no código (desenhar, seleção na prévia, máscara e o seletor de camada usam fam()). Take solto em cima de outro da mesma
     camada → novaTrilha(); camada vazia some sozinha. Altura por camada em P.alt (Alt + rodinha, mínimo 22 px) — nome e faixa com a MESMA altura.
173. FOTO DE EVENTO É PRIVADA (22/11): bucket eventos-midia NÃO é público (docs/sql/2026-11-22-fotos-privadas.sql). O dono abre por link
     temporário (BWSync.urlSegura entende o endereço público antigo dos dois buckets — dado antigo continua valendo como "nome"); o cliente só
     pela Edge Function bw-galeria (token de bw_galerias → links de 1 h, só a pasta do evento, Verify JWT desligado). Pasta sem registro em
     bw_eventos não assina nem para o dono (bw_evento_meu): teste registra o evento com BWSync.registrarAgora e apaga a linha no SQL depois.
     Script comum (bw-sync.js) sempre com ?v= em TODAS as páginas: sem ele o navegador ficou com a versão velha 10 min depois de publicar (auto: vigia 7.7b).
185. BOTÃO DAS FERRAMENTAS = um só (brightway.css, html.bw-foco): grafite com relevo e sombra para .bw-btn e para ve-bt/mo-bt/tl-bt/d3-bt/al-bt/
     rl-bt/pg-bt; o principal (.pri) só ganha letra âmbar; estados (.on/.perigo) mantêm a cor. Botão novo de ferramenta usa uma dessas classes.
194. LAYOUT DE APP QUE DEPENDE DO "PRONTO" DO EDITOR (dono, print do iPhone 22/11: o editor de vídeo abria no layout ANTIGO e travado; no Android
     abria certo): o ve-app.js esperava window.__veProntoOk por 10 s e depois DESISTIA mostrando o layout do PC — e o "pronto" só chegava depois
     de reabrir TODAS as mídias/pastas/proxies guardadas (lento no iPhone; e um erro no caminho deixava o "pronto" sem vir nunca). Casca de app
     monta assim que o editor EXISTE (máx. 3 s esperando o pronto) e nunca cai no layout antigo no celular; o começo do editor fica em try/catch
     e o "pronto" chega sempre (auto: teste_video_app.py simula um editor que nunca avisa pronto). Print com a tela "errada" → comparar com o
     Android antes de culpar o cache.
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
221. CAMADAS COMO NO PHOTOSHOP (fotos.html #camPainel): lista de CIMA para BAIXO, arrastar pelo ⠿ (pointer events + setPointerCapture, fantasma com
     pointer-events:none, alvo por elementFromPoint: metade de cima/baixo = acima/abaixo; meio da pasta = dentro). PASTAS: f.grupos + f.grupoDe e o
     marcador "g:id" em f.ordem; arvore()/gravarArvore() são a ÚNICA conta (quem reescreve f.ordem sem marcador não perde a pasta: ela renasce no lugar
     do 1º filho). 👁/🔒 da pasta valem para os de dentro (ocultoK/trancada). No celular o painel é GAVETA que cobre só a foto (bottom = altura do
     painel de controles) e fecha ao escolher a camada — senão cobria a foto e o dedo não mexia em nada. Mudar o lugar de uma lista que testes usam:
     atualizar os seletores dos testes no mesmo commit e não rodar a bateria enquanto edita o arquivo (a rodada pega metade velha, metade nova).
268. BOTÃO DAS FERRAMENTAS = VIDRO EM RELEVO, SEM FUNDO COLORIDO (dono, 29/11: "ao clicar ou passar o mouse ele ILUMINA… o botão de SALVAR fica VERDE ao salvar…
     estilo meio de vidro em relevo, elegante, sem o fundo de cor"): brightway.css (bloco 29/11, classes .bw-btn,.ve-bt,.mo-bt,.tl-bt,.d3-bt,.al-bt,.rl-bt,.pg-bt,
     .fc-bt,.pi-bt,.pr-bt,.ps-bt,.ed-b — botão novo de ferramenta usa uma delas): vidro claro com luz em cima e sombra embaixo; principal = letra âmbar,
     ligado = borda/letra âmbar com brilho, perigo = letra vermelha — nunca fundo colorido. Hover = luz âmbar em volta; toque/clique = luz mais forte
     (.bw-luz, posta pelo layout.js no pointerdown — no dedo o :active some rápido). SALVAR: botão com SALVAR/GUARDAR/LANÇAR/APLICAR/CONFIRMAR/PRONTO
     (ou data-bw-salvar) tocado + aviso de SUCESSO em até 6 s = .bw-salvo (verde 1,8 s); erro não fica verde; BWSalvo(botão) direto também vale.
     O verde tem especificidade maior que a luz do toque (senão ficava âmbar) (auto: docs/testes/teste_botoes.py).
271. INDICADORES DA EMPRESA (indicadores.html + assets/indicadores.js; dono, 29/11: "ponto de equilíbrio, lucro, custo fixo e variável… cruzar serviços,
     margens e importância… deixar claro no que apostar ou melhorar… marketing e cursos como investimento"): só LÊ o que já existe (nenhuma chave nova);
     as contas ficam em calcular(dados, período, hoje), PURA e testada contra conta feita à mão. Evento = serviço vendido (faturamento = contratado, ou o
     recebido se não houver); custo variável = gastos do evento + cachê ainda não pago; custo fixo = neg_fixos (anual ÷ 12) × meses + saídas manuais do fluxo;
     espelhos (receita_/gasto_/cache_/ev_) nunca contam duas vezes; marketing e conhecimento saem das saídas pela palavra da descrição (RE_MKT/RE_SABER).
     Importância = curva ABC; a MESMA régua (A) decide o veredito e a divisória da matriz (o gráfico e a tabela não podem discordar — achado na folha).
     Sem eventos = EXEMPLO só na tela. Texto de recomendação diz o número e a ação ("subir uns 21% ≈ R$ 6.675") (auto: docs/testes/teste_indicadores.py).
274. UM PADRÃO SÓ POR MODO (regra do dono, 29/11: "cada página do modelo escolhido segue o padrão — botões, paleta, estilo gráfico"): o modo claro
     vale em TODAS as páginas (modos.js FORA_CLARO = só os EDITORES, área de trabalho escura como todo editor, e as páginas PÚBLICAS de visitante).
     Página nova não escreve cor: usa --m-texto/--m-texto2/--m-texto3/--m-cartao/--m-linha/--m-dest/--m-tinta (com o valor do DARK de reserva:
     var(--m-texto,#E6ECF7)) e --up/--dn/--warn para situação. Botão/aba LIGADA = fundo --m-dest e letra --m-tinta (no PRETO E BRANCO o destaque é
     preto: "#1a1205" fixo sumia). Camada PADRÃO ÚNICO no fim do modos.css cobre abas, campos, notas, cartões e etiquetas das páginas antigas.
     Conferir com docs/testes/auditoria_contraste.py (lista letra com contraste < 3) e olhar a folha de fotos. Modos novos dos PAINÉIS MODERNOS
     (estilo "suave" nos claros, "grafite" nos escuros) vieram das referências do dono — paleta e jeito, nada copiado.
353. COR AVANÇADA DAS FOTOS mora em f.aj._cor (objeto) para viajar com tudo o que já copia f.aj (desfazer, duplicar, presets, usar em todas); quem TROCA f.aj inteiro (✦ AUTO)
     guarda e devolve o _cor. LUT importada fica só no aparelho (IndexedDB bw_fotos_luts) e a foto guarda só o id; cor seletiva usa faixa de matiz com TOPO CHATO
     (a cor perto do centro leva o ajuste inteiro — com triângulo puro o azul 233° só perdia 84% da saturação).
387. NOTA FISCAL MANDA NA GUIA (11/12, retorno da contadora: DAS nov/2026 R$ 3.516,51 só com as 3 NF-e; o app estimava R$ 4.980,50 contando R$ 24.400
     recebidos sem nota): a contabilidade só declara o que tem nota. Evento e recebimento sem evento levam `semNota: true` (sem marca = com nota,
     dado antigo não muda) — fora da guia estimada, dentro do caixa e dos indicadores. Marca em 3 lugares: caixinha "Emiti nota fiscal" no RECEBI
     (padrão marcada), "Sem nota fiscal" no ✎ Editar do evento, e 🧾 COM NOTA ⇄ em cada linha da COMPETÊNCIA × CAIXA. CONFERIR COM A GUIA REAL
     (registro "das" em neg_fiscal, por mês) mostra a diferença e o que conferir. Teste recria o mês com os números reais e precisa bater ≤ R$ 1
     (docs/testes/teste_fiscal_nota.py). Quem escala alguém por CONEXÕES: a pessoa procura em EVENTOS — a página mostra um aviso levando a Conexões.
394. MATERIAL PARA QUEM CHEGA DAS REDES (dono, 13/12: "sem enrolação"): o arquivo vem PRIMEIRO, com BAIXAR na 1ª tela e sem pedir conta/e-mail;
     propaganda e convite vêm DEPOIS. O link mandado nas redes (materiais.html?m=<id da aula>) já funciona antes do PDF existir (abre a aula aberta e avisa)
     e nunca precisa mudar. Página pública sem login segue o modo pelas variáveis --m-* (sem cor escrita: no PRETO E BRANCO as bordas brancas sumiam);
     CSS novo nunca dentro do <style id="bwAntiMoldura"> (regra 239 de novo — o primeiro "</style>" da página é o dele). Teste de download: PDF de
     verdade na pasta durante o teste (route.fulfill deixa o download do Playwright "canceled") (auto: teste_materiais.py, vigia).
415. DADOS DE RECEBIMENTO (MEU CNPJ, 16/12): chave Pix e conta bancária ficam NA CONTA (neg_cnpj, em CHAVES), nunca no código nem em exemplo com dado real — teste e
     captura usam a "Produtora Exemplo" (CNPJ fictício 11.222.333/0001-81). Nada sai sozinho: a mensagem é montada no aparelho e vai pelo toque (wa.me / compartilhar / copiar).
     Documento digitado (CNPJ/CPF) é conferido pelos dígitos antes de virar chave Pix. Pix copia e cola = BR Code com CRC16 (caso conhecido "123456789" → 29B1).
     LEITOR DE DOCUMENTO EM GRADE (cartão CNPJ): rótulo em cima e valor embaixo NA MESMA COLUNA — parar só em rótulo da mesma coluna (|x| < 12), porque há rótulos soltos
     no meio da linha seguinte (o "COMPROVANTE…" ficava entre o rótulo e o número); normalizar o rótulo ANTES de tirar parênteses e barra; valor "********" = vazio.
374. ferramenta que mostra IMPOSTO tem as tabelas num objeto só (TAB) com ano e data da conferência, base legal na tela, aviso de estimativa e botão para mandar o resumo à contabilidade; nunca afirma a alíquota do Simples (a pessoa informa). WhatsApp do PC: o conteúdo é do msedgewebview2.exe (precisa estar liberado junto) e só rola com a tela (controle total).

## Pendências abertas (8)

- [ ] (16/12 12:20) MEU CNPJ: dono abrir Minha empresa → MEU CNPJ, tocar em 🏢 EMPRESA → 📄 LER O CARTÃO CNPJ (o PDF que mandou), pôr a chave Pix e a conta em 💳 PIX E CONTAS e mandar um teste
      pelo WHATSAPP; dizer o que falta (QR do Pix em imagem? mais campos? sócios?).
- [ ] (13/12) MURAL DAS CONEXÕES no ar (SQL rodado 18:25): dono testar com uma conexão de verdade (avisar um post, apoiar, convite REDES). Falta: decidir se o aviso pode ir só para algumas conexões (hoje vai para todas as ativas; pede SQL novo) e o app do PC do fim do dia.
- [ ] (11/12) NOTA FISCAL: dono abrir Configuração fiscal → COMPETÊNCIA × CAIXA → NOV 2026, marcar SEM NOTA nos recebimentos informais e digitar 3.516,51 em CONFERIR (deve dar ✓).
- [ ] (10/12) SERVIÇO × PRODUTO: dono lançar um RECEBI como PRODUTO, tocar no selo ⇄ de um fixo e de um evento, e conferir o ⇩ PUXAR do Pró-labore. Entra no app do PC de hoje.
- [ ] (10/12) PRÓ-LABORE E LUCRO: dono abrir Minha empresa → Indicadores → ◔ PRÓ-LABORE, pôr os números reais, salvar e mandar o resumo (⧉ COPIAR) para a contabilidade conferir; dizer o que ajustar. Entra no app do PC de hoje.
- [ ] (10/12) APP BW 1.9.86: dono instalar o BW-Setup.exe novo (ou ATUALIZAR no app) e testar Pró-labore, Serviço × Produto e os atalhos da página principal no PC.
- [ ] (01/12) REELS 60 s: refazer os 3 com a fala a10b e acrescentar DECUPAGEM POR IA (criação) e INDICADORES DA EMPRESA (gestão) — quando o dono retomar a criação.
- [ ] (17/11) BW IA: dono criar as chaves grátis (Groq, Gemini, OpenRouter) e colar em ⚙ Minhas IAs; testar INSTALAR IAS RECOMENDADAS no PC.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 16/12/2026 12:20 · Claude (dono: "crie na gestão de negócio a aba MEU CNPJ… dados mais comuns da empresa… automação para enviar dados de recebimento, chaves pix e conta bancária, com botão
  enviar para o wpp ou compartilhamento"; mandou o cartão CNPJ e o formato da mensagem da conta como exemplo): página MEU CNPJ (cnpj.html + assets/cnpj.js) em Minha empresa (botão ao lado de
  Configuração fiscal, menu, acesso rápido, atalho da página principal, "abre meu CNPJ" no assistente, app BW GESTÃO NEGÓCIO). 📤 ENVIAR: DADOS PARA RECEBER / DADOS DA EMPRESA / TUDO JUNTO,
  caixinhas do que vai, valor e "referente a" opcionais, Pix copia e cola, mensagem editável, WHATSAPP (com ou sem número), ↗ COMPARTILHAR e ⧉ COPIAR; 🏢 EMPRESA: identificação, inscrições,
  atividades, endereço e contato, com 📄 LER O CARTÃO CNPJ (PDF lido no aparelho, prévia com caixinhas) e ⇩ PUXAR O QUE JÁ TENHO (orçamento e fiscal); 💳 PIX E CONTAS: incluir, alterar, excluir;
  tocar em qualquer linha copia. Chave nova neg_cnpj (CHAVES + vigia). O leitor foi conferido com o cartão real do dono (todos os campos) e o teste usa dados fictícios. Os dados reais do dono
  NÃO foram gravados por mim (ele digita/lê o PDF na página). docs/testes/teste_cnpj.py 0 falhas × 1280/390; layout, tour 0 falhas; vigia ✅. NÃO testado no ar nem em celular real; QR do Pix em
  imagem não feito. layout.js v126, bw-sync 20261216, bw-apps v13, bw-agente v35, home-apps v5, bw-tour v11, sw v486. PENTE FINO 415. Entra no app do PC de hoje (DESTINOS, PAGINAS).
- 11/12/2026 · Claude (dono: "cadastro correto e configurações fiscais para todos os usuários + link de ajustes para a contabilidade preencher"):
  CONFIGURAÇÃO FISCAL (fiscal.html + assets/fiscal.js núcleo + assets/fiscal-pagina.js): regime, anexo, Fator R, CNAEs, alíquota (tabela do Simples
  pela receita de 12 meses ou a efetiva da contabilidade), pró-labore + INSS, apuração COMPETÊNCIA × CAIXA, ISS retido saindo da guia (parte do ISS
  por faixa), contabilidade e honorários; chave neg_fiscal (CHAVES). Visão COMPETÊNCIA × CAIXA do mês (notas do mês, o que caiu, a receber).
  LINK DO CONTADOR: contador.html?t=TOKEN, público, fetch cru (regra 38) em bw_fiscal_link_ler/enviar (docs/sql/2026-12-11-config-fiscal.sql:
  RLS por auth.uid(), anon sem acesso direto, lista branca no servidor, 30 dias, 10 envios, revogável); a resposta fica PENDENTE e só vale com
  ✓ APROVAR E APLICAR do dono. PRÓ-LABORE começa pela configuração fiscal. layout v107, modos v19, bw-sync 20261211, bw-apps v10, sw +1.
  Teste novo docs/testes/teste_fiscal.py 0 falhas; vigia ✓.
- 11/12/2026 13:45 · Claude (dono: "sim" às duas coisas): EVENTOS → ✎ Editar ganhou DATA DA NOTA FISCAL (dataNota; competência usa ela) e
  "O cliente reteve o ISS nesta nota" (issRetido). Configuração fiscal ganhou VENDA DE PRODUTOS (anexoVenda, padrão I): a guia estimada separa
  serviço (anexo do serviço) e venda de produto (evento nat "p" ou a parte recProd, como nos Indicadores). Função bw_fiscal_link_enviar refeita
  com anexoVenda na lista branca. teste_fiscal (+4) 0 falhas. fiscal.js v2, fiscal-pagina v2, sw v421.
- 11/12/2026 13:55 · Claude: COMPETÊNCIA × CAIXA contava só eventos; recebimento lançado sem evento (Escolinha R$ 1.200/semana + R$ 500, Melody R$ 600) ficava de
  fora — nov/2026 dava R$ 5.900 a menos que o relatório da contabilidade. Agora entra na data do lançamento (cópias receita_/ev_ não). fiscal.js v3, sw v422.
- 11/12/2026 14:20 · Claude (dono: "confira se está no ar toda a contabilidade"): conferido no site publicado (sw v422): Configuração fiscal, link do contador (contador.html), competência com Escolinha/Melody e os campos novos do evento estavam no ar. Contratado da instalação Sicoob 4.899,50 → 5.000 (ok do Marcos; recebido igual) → novembro bate com o relatório: notas R$ 111.350, serviço R$ 31.350, guia R$ 4.980,50. Faltava a porta de entrada: MINHA EMPRESA não tinha botão para a Configuração fiscal (só o menu) → botão CONFIGURAÇÃO FISCAL ao lado de Indicadores (gerar-ambientes.py). sw v423.
- 13/12/2026 12:55 · Claude (dono: "sim" + "faça tudo o que for necessário"): MEDIÇÃO POR CÓDIGO DE ORIGEM no ar. SQL docs/sql/2026-12-13-origens.sql rodado (SHA-256 conferido no
  editor; rls true, 0 regras): tabela bw_origens só com CONTAGEM (dia + código + evento + alvo; sem conta, e-mail, IP nem aparelho), gravada pela função bw_origem_registrar
  (teto de 20 mil eventos e 60 códigos por dia) e lida só pelo ADM (bw_origem_resumo). Novo assets/bw-origem.js em materiais.html, academia.html e login.html: com ?o=código conta
  a VISITA, o PLAY do vídeo, o PDF baixado e a CONTA criada (o código fica 7 dias no aparelho); sem código nada é enviado. Configuração (ADM) ganhou ORIGEM DAS VISITAS (REDES)
  (hoje / 7 / 30 / 90 dias por código) e LINKS PRONTOS para copiar. Privacidade ganhou a linha da contagem. Teste no ar como visitante: ler e gravar a tabela = 401, resumo = 401,
  código inválido não grava, código válido grava; linha de teste apagada (0 linhas). Vigia: bw-origem.js só chama bw_origem_registrar. materiais, academia, aceite, xss, layout
  0 falhas. sw v454. PENTE FINO 396: medição de visitante é SÓ contador agregado (upsert n+1 por dia/código/evento), por função definer com lista fechada de eventos, regex no
  código e teto diário — nunca linha por visita nem identificador; o arquivo que mede é separado do que desenha a página (materiais.js continua sem rede).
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
- 13/12/2026 18:50 · Claude (dono: "faça o seu que eu vou fazer testes"): MURAL — fechamento do meu lado. Redes sociais: botão 📣 em cada post com link avisa as conexões pelo mural (confirm antes; mesmo BWMural.criar). Privacidade (item 5) e Segurança e seus dados (tabela de compartilhamentos) ganharam a linha do mural. Tour: novidades MURAL DAS CONEXÕES e PRESENTE DE 7 DIAS DE PRO. Texto das mudanças do dia entregue ao dono para a equipe de marketing. teste_redes (+3), tour, mural 0 falhas; vigia ✅. redes-pagina v2, bw-tour v9, sw v466. NÃO feito: escolher para quem vai o aviso (aguarda decisão do dono; pede SQL).
