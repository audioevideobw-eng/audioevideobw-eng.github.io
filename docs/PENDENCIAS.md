# Pendências abertas

Item resolvido: marcar [x] e mover para docs/diario/pendencias-resolvidas.md.

- [ ] (17/12) Android: fechar e abrir o app (versão 124), mesmo projeto, 🩺 ligado: parar em cima de um take do WhatsApp (ver se está em pé), EXPORTAR e mandar o relatório + o vídeo. (17/12 12:09, dono: o som fora do lugar e os takes sobrepostos foram movimento dele na linha do tempo — não é defeito.)
- [ ] (23/12) GRAVADOR DE TELA (Marketing → GRAVADOR DE TELA): dono gravar no PC pelo Chrome (tela inteira + "Compartilhar áudio" + microfone externo), conferir o som do computador e o do microfone no arquivo; no celular, gravar o áudio. FALTA: gravador de tela DENTRO do app Android (parte nativa + declaração no Google Play, precisa do "sim") e aparecer no BW Hub Pro como app.
- [ ] (23/12) APP DO PC 1.9.95 — dono instalar pelo BW-Setup.exe novo e testar: botão direito num PDF → Abrir com → BW (abre no leitor); Marketing → GRAVADOR DE TELA dentro do app (tela + som do computador + microfone). O "Abrir com" só aparece para quem instalar pelo BW-Setup novo (quem só tocar em ATUALIZAR ganha o resto, não o registro no Windows).
- [ ] (23/12 18:40) GOOGLE PLAY — 1.0.316 APROVADA (23/12 09:18, no ar para os testadores: leitor de PDF e "Abrir com"). 1.0.320 enviada para revisão no teste fechado Alpha (gravador com ícone no Marketing e Minhas Gravações, colagem Escola sem logo): conferir a aprovação. A versão da loja NÃO leva o gravador de tela nativo (só o BW Tela BETA, fora do Play). Dono testar no Android: num PDF do WhatsApp/Arquivos → Abrir com → BW.
- [ ] (23/12 19h) REC BW (era Gravador de tela; página gravador.html) — 1ª etapa NO AR: abas CÂMERA · TELA · ÁUDIO; câmera pela página com ajustes só do que o aparelho libera (obturador com AJUSTE FINO quebrado p/ painel de LED, ISO, Kelvin, foco, zoom, luz), AUTO/MANUAL/🔒 e TRAVAR TUDO, perfis, guias, zebra, histograma; áudio WAV 32 bits float / 24 bits, estéreo ou mono, sem os filtros do celular, com interface externa na lista. FALTA (2ª etapa, NATIVA no app REC BW BETA, depois do teste do dono): LOG de verdade (curva própria pelo tonemap do Camera2 ou 10 bits HLG, conforme o aparelho), abertura em aparelho de lente variável, H.265/taxa alta, som 24/32 bits REAL da interface USB (pela página o Chrome entrega 16 bits dentro do arquivo de 32). PRECISO DO DONO: abrir o REC BW (BETA) novo → CÂMERA → ligar → "O QUE ESTE APARELHO LIBERA" e colar o texto na conversa. iPhone: controles manuais só com app nativo (não temos).
- [ ] (23/12 noite) GRAVADOR: (1) app do PC 1.9.96 PUBLICADO (pacote + BW-Setup.exe) — dono instalar/atualizar e PROVAR no Windows dele que a borda vermelha não sai no vídeo (tela toda e área); (2) dono testar área, 4K/Full HD/HD e Minhas Gravações no Chrome; (3) BW Tela (BETA) nova no Android: qualidade e pasta Movies/Minhas Gravações; (4) área no Android ainda não existe (cortar depois no editor) e a borda também não (sairia no vídeo).
- [ ] (23/12 09:05) GRAVADOR DE TELA NO ANDROID — 1ª etapa PRONTA para o dono testar: baixar no celular downloads/BW-Android-tela.apk ("BW Tela (BETA)", instala ao lado do BW da loja), Marketing → GRAVADOR DE TELA → GRAVAR TELA (com e sem microfone), parar pelo botão e pelo aviso, conferir o vídeo em Movies/Brightway. Deu problema → 🩺. FALTA: (1) teste em aparelho real; (2) som interno do aparelho (AudioPlaybackCapture + mistura com o microfone); (3) só depois de aprovado: levar o serviço e as permissões para a versão da loja e fazer a DECLARAÇÃO de serviço em primeiro plano no Play Console com vídeo de demonstração (o Play só mostra o formulário quando chega um .aab com a permissão; a partir daí nenhuma versão passa sem a declaração). Apk de teste novo: commit com [tela] na mensagem. Desligar o PC do dono pelo Claude não deu (o menu Iniciar não aparece para o controle de tela).
- [ ] (23/12) teste-electron.mjs do pacote do PC falha 1 conferência desde antes da 1.9.95 (BW CENTRAL: --bw-app=fotos abre app-inicio.html?app=fotos e o teste espera fotos.html): atualizar o teste ou conferir o comportamento.
- [ ] (23/12) BW PDF → 📖 LER: dono abrir um PDF de verdade no celular e no PC (rolar, pinça, buscar uma palavra, tela cheia, PDF com senha) e dizer o que falta para virar o leitor do dia a dia.
- [ ] (23/12) 🩺 DIAGNÓSTICO GERAL: dono ligar no celular (☰ → Enviar feedback → 🩺 GRAVAR DIAGNÓSTICO DESTA TELA) no editor de fotos ou na colagem, usar, tocar em 📌 MARCAR e PARAR E ENVIAR; dizer se a pílula atrapalha algum botão e se quer a filmagem da tela no PC. Pedido ao projeto do editor de vídeo (conferir o quadro FINAL depois da cor no 🩺 dele) entregue ao dono para colar lá.
- [ ] (16/12 13:20) SÓ O TÍTULO: dono conferir no celular (Funil → agente de vendas, Tutoriais, Notícias, Redes, Gestão de pessoas → equipes, Lançamentos → fixos) e dizer
      quais outras listas quer no mesmo padrão (tabelas de colaboradores/clientes/contas/investimentos ficaram como estavam).
- [ ] (16/12 12:50) LANÇAMENTOS e SETAS LATERAIS: dono conferir no celular (itens fechados, dias, filtros) e no PC (seta › nas abas do BW PDF e no acesso rápido); dizer se os FIXOS
      também devem ficar só com o título.
- [ ] (16/12 12:20) MEU CNPJ: dono abrir Minha empresa → MEU CNPJ, tocar em 🏢 EMPRESA → 📄 LER O CARTÃO CNPJ (o PDF que mandou), pôr a chave Pix e a conta em 💳 PIX E CONTAS e mandar um teste
      pelo WHATSAPP; dizer o que falta (QR do Pix em imagem? mais campos? sócios?).
- [ ] (16/12 10:50) E-MAILS AUTOMÁTICOS SUSPENSOS (bw-avisos-diario pausada): dono dizer quando religar, ou se quer mudar o que é enviado antes. O botão de ligar/desligar no sino continua na tela, mas não manda nada enquanto estiver pausado.
- [ ] (16/12 08:40) PC: dono testar o ◆ do volume no painel SOM e criar um projeto escolhendo a pasta dos vídeos prontos (exportar e conferir que caiu nela; abrir outro projeto e ver que não herdou). Entra no pacote do app do PC de hoje.
- [ ] (16/12 01:00) FAIXA NOVA e NOVO PROJETO: dono fechar e abrir o app (versão 122), tocar num take e num áudio — AJUSTAR, Volume com ◆, Opacidade — e criar um projeto pelo ＋ NOVO PROJETO; dizer o que falta no índice (e se quer ◆ também na cor).
- [ ] (16/12 09:30) SOM COMO RELÓGIO: dono fechar e abrir o app Android (versão 121), dar PLAY pelas emendas com 🩺 e mandar o relatório (linha "Som como relógio"); dizer se o som nas emendas ficou liso. Se piorar: ⋯ não tem botão ainda — avisar o Claude (desliga por ui_ve_somrel).
- [ ] (16/12) EDITOR NO CELULAR: dono escolher por onde seguir no plano do ESTUDO-EDITORES-ABERTOS (B player por arquivo · C som agendado · D prévia pelo motor na cópia leve · E prévia nativa no app Android); antes, mandar o 🩺 da v120 (agora com PLACAR).
- [ ] (15/12 23:55) Android: ↻ ATUALIZAR (versão 120), mesmo projeto, 🩺 ligado uns 3–5 min (play, parar, arrastar), PARAR E ENVIAR; dizer o que mais deu problema fora do editor de vídeo. As 5 paradas de 8–28 s do relatório: dizer o que estava fazendo (seletor de arquivos? outro app?).
- [ ] (15/12) VÍDEO no Reels "5 comandos" LIGADO (Dg-CptTl_lR) e PDF no ar: falta o teste com outra conta nos DOIS Reels e conferir o contador reels-comandos-video.
- [ ] (15/12) Próxima postagem com palavra: a equipe de marketing cadastra sozinha (guia COMO-LIGAR-PALAVRA-NUM-POST.md) e o Claude confere se está apta; depois volta à construção do app.
- [ ] (14/12 17:40) MOVIMENTO E KEYFRAMES: dono testar no PC e no celular (texto, motion, foto): entrada + durante + saída, velocidade, pontos livres; dizer quais prontos faltam.
- [ ] (14/12 15:50) DIRECT: "sim" para publicar a bw-ig-direct adaptada; depois comentar AULA de outra conta num post do direct e conferir o painel; equipe desliga o ManyChat nos posts que ficam com o direct.
- [ ] (14/12 15:10) iPhone: fechar e abrir o app (versão 117), 🩺 ligado, PLAY pelas emendas até ouvir o som errado, PARAR E ENVIAR (linhas "som na emenda…"); se der, mandar também uma gravação de tela COM SOM.
- [ ] (14/12) iPhone: fechar e abrir o app, testar Motion (Itens, Efeitos, Biblioteca, Motions prontos, Projeto). TRANSIÇÕES: dono dizer o que acontece (trava, pisca, som) e em qual transição; mandar novo 🩺 (agora lista a transição).
- [ ] (14/12) ÁREAS DOS MOTIONS: dono testar ＋ PÔR FOTOS E VÍDEOS NAS ÁREAS (roleta, anel 3D, grades) e dizer quais motions precisam de ajuste e se quer escolher a área tocando na prévia.
- [ ] (14/12) RENDER COMO NO PREMIERE: dono testar no PC — barra na régua, Enter, fechar e abrir (render continua), ⇄ RENDERIZAR E SUBSTITUIR e ↺ restaurar; dizer se o vídeo com transparência toca liso.
- [ ] (14/12) EDITOR: dono testar no PC — cadeado, olho, USAR NO EDITOR de um motion, ⚡ RENDERIZAR e se ficou mais leve. Decidir: item renderizado virar MP4 no projeto; letra/cor por campo do motion. Entra no app do PC de hoje.
- [ ] (13/12) MURAL DAS CONEXÕES no ar (SQL rodado 18:25): dono testar com uma conexão de verdade (avisar um post, apoiar, convite REDES). Falta: decidir se o aviso pode ir só para algumas conexões (hoje vai para todas as ativas; pede SQL novo) e o app do PC do fim do dia.
- [ ] (13/12) PRESENTE DE 7 DIAS: SQL rodado 17:15. Falta alguém com conta FREE abrir o presente (teste real da animação e da voz no celular). App do PC do fim do dia: incluir BW REDES (app/apps/lista.json, redes.ico, DESTINOS, PAGINAS).
- [ ] (13/12) REDES SOCIAIS: dono (PRO) colar um relatório real da Muse em Marketing → Redes sociais → COLAR RELATÓRIO (ou na caixa do assistente) e dizer o que a IA errou. DECIDIDO 13/12 16:44 (dono: "pode ser só para os PRO"): o colar fica só no PRO. Etapas seguintes: YouTube e Instagram automáticos; depois Meta/TikTok (aprovação). Entra no app do PC do fim do dia.
- [ ] (12/12) ASSISTENTE PRO: dono testar logado PRO — "cria o evento X dia 20 no Y", "lança 300 de cachê pro Anderson no evento X", "anota a Juliana da Cooperativa", "quanto lucrei este mês", "ponto de equilíbrio", "desfaz"; e numa conta FREE ver o cartão do PRO.
- [ ] (11/12) Dono: testar o assistente mexendo no que já existe ("apaga…", "já paguei…", "passa … para …") e no iPhone fechar e abrir o app e testar Motion (botões, ESCOLHER IMAGEM) e um lançamento pelo assistente com evento.
- [ ] (11/12) NOTA FISCAL: dono abrir Configuração fiscal → COMPETÊNCIA × CAIXA → NOV 2026, marcar SEM NOTA nos recebimentos informais e digitar 3.516,51 em CONFERIR (deve dar ✓).
- [ ] (11/12) APP ANDROID: instalar o .apk novo (pode pedir login 1 vez) e, na próxima atualização, conferir que continua logado.
- [ ] (11/12) FIXOS RENOVADOS SOZINHOS: dono (ou a gestão da casa) abrir Contas a pagar e conferir que os fixos têm os 6 próximos meses; conferir teste_conferencia_pj (6 falhas antigas).
- [ ] (11/12) DOMÍNIO bwhubpro.com.br — FASE 2 (virada): (a) Claude: app do PC 1.9.87 aceitando os dois endereços (pacote de hoje) e esperar 2–3 dias os apps se atualizarem; (b) criar o
      arquivo CNAME + ligar HTTPS no GitHub Pages (Settings → Pages; precisa do dono logado), trocar Site URL do Supabase, origem do Google OAuth, server.url do Android, SITE das funções
      (links de e-mail), security.txt, textos do site e manifestos; avisar os usuários (entrar de novo; o que é só do aparelho não acompanha → Backup no aparelho). Dono: ativar o token de
      2 etapas no Registro.br. BW Produções passa a bwhubpro.com.br/bw-producoes até ter domínio próprio.
- [ ] (11/12 16:30) GOOGLE PLAY — configuração do app 11/11 CONCLUÍDA (ficha com as 10 imagens e marcação de IA, login do revisor, Público-alvo 18+ com bloqueio de menores, Segurança dos dados enviada). Conta de revisor brightwayhubpro+revisor@gmail.com criada pelo dono e deixada PRO sem prazo (bw_planos, obs 'revisor Google Play'). Faixa Testes fechados - Alpha com Brasil e lista Testadores BW (22); versão 1.0.219 (.aab) ENVIADA PARA REVISÃO em 11/12 16:45 (até 7 dias). 18/12 21:30: APROVADO e no ar para testadores desde 11/12 17:12 (Alpha, 1.0.219, Brasil, lista Testadores BW 22), mas 0 testadores participando — o Google não avisa ninguém. Falta: dono mandar o link de adesão (play.google.com/apps/testing/com.bwaudiovisual.bw) aos 22; 12 aceitarem e instalarem; 14 dias com eles; 23/12 00:15: .aab 1.0.309 (run 309) ENVIADO PARA REVISÃO no Alpha; 22/12 19:31: 1.0.306 APROVADO e no ar; lista com 27; 19/12 10:55: .aab 1.0.289 (run 289) ENVIADO PARA REVISÃO no Alpha, notas pt-BR (dono: 'faça isso'); lista agora com 24; depois Candidatar-se à produção.
- [ ] (11/12) VOUCHERS no ar (SQL rodado 12:45): dono gerar um voucher em Configuração (ADM) → VOUCHERS DO PRO e pedir a alguém com conta FREE para ativar em Configurações → MEU PLANO (é o teste que falta).
- [ ] (11/12) LOGIN: 12 contas ainda entram só pelo Google — avisar esses usuários para entrar pelo link "Minha conta foi criada com o Google" e CRIAR SENHA; quando zerar, desligar o provedor Google no Supabase e tirar o link. (A conta de e-mail sem confirmar foi liberada por SQL em 11/12 12:22, com o "pode liberar" do dono.)
- [ ] (11/12) PAGAMENTO → PRO AUTOMÁTICO (decisão do dono: Mercado Pago = mensalidade do app/assistente PRO; Hotmart = cursos PRO em pacotes mensal/anual que já levam o acesso à plataforma): falta o dono criar as contas de vendedor, definir preços/pacotes; Claude faz os 2 webhooks (Edge Functions) que gravam em bw_planos com a data de validade.
- [ ] (11/12) BW SMART · PRO no ar (SQL e função publicados 12:35): dono testar a caixa do assistente logado (deve aparecer BW SMART · PRO · Claude Sonnet). Limite mensal da Claude Console baixado para US$ 200 (11/12, pedido do dono).
- [ ] (10/12) CONEXÕES: mandar o convite ao Anderson. Para o Anderson: Conexões → ＋ CONVIDAR → EQUIPE → Anderson → mandar o link; conferir em O QUE EU COMPARTILHO os eventos e cachês que ele vai ver ANTES de mandar.
- [ ] (10/12) CONEXÕES NO AR (SQL rodado 19:58): dono abrir Minha empresa → Conexões → ＋ CONVIDAR, mandar o link ao Anderson (ele precisa estar numa EQUIPE e o evento usar essa equipe) e dizer o que ajustar. Etapa 2 = cachês (a receber / recebido, com a chave "mostrar valor"). Depois: tipos Parceiro e Cliente. Entra no app do PC de hoje.
- [ ] (10/12) SERVIÇO × PRODUTO: dono lançar um RECEBI como PRODUTO, tocar no selo ⇄ de um fixo e de um evento, e conferir o ⇩ PUXAR do Pró-labore. Entra no app do PC de hoje.
- [ ] (10/12) PRÓ-LABORE E LUCRO: dono abrir Minha empresa → Indicadores → ◔ PRÓ-LABORE, pôr os números reais, salvar e mandar o resumo (⧉ COPIAR) para a contabilidade conferir; dizer o que ajustar. Entra no app do PC de hoje.
- [ ] (10/12) TOUR DE PRIMEIRO ACESSO + NOVIDADES no ar: dono ver no celular e no PC e dizer o que ajustar nos textos/passos.
- [ ] (10/12) APP BW 1.9.86: dono instalar o BW-Setup.exe novo (ou ATUALIZAR no app) e testar Pró-labore, Serviço × Produto e os atalhos da página principal no PC.
- [ ] (10/12) Testar no celular e no PC os 4 LUGARES DE APP da página principal (escolher, abrir, trocar pelo lápis) e as setas na posição nova.
- [ ] (10/12) Testar no celular e no PC: ACESSO RÁPIDO (eventos ↔ gestão de pessoas), abas AGENDA na página principal, seta dos indicadores e dos eventos.
- [ ] MANUAL A REFAZER (só quando o dono validar o app inteiro, regra de 10/12): acesso rápido, agendas na página principal, setas dos indicadores e eventos, e tudo desde 08/12.
- [ ] (08/12 23:00) LISTA ÚNICA DOS TESTES DO DONO: docs/TESTES-DO-DONO.md (cor, som, controle de ajustes, fotos, PDF, motion, celular). Tutoriais só depois de tudo aprovado.
- [ ] (08/12 20:20) TESTAR: nó CURVAS POR MATIZ (baixar só o verde, virar o azul do céu); ECO DA SALA num depoimento de sala vazia (ouvir se a voz
      ficou natural e se o atraso de 21 ms aparece na boca); REVELAR um RAW real (.ARW/.CR2) no PC e no celular; camada POR CIMA DE TUDO.
- [ ] TUTORIAIS A REFAZER (só depois de o dono testar e aprovar — regra 279): editor de vídeo (som, controle de ajustes, cor avançada), editor de fotos
      (ajustes, camadas de ajuste, RAW), PDF (recorte livre, comprimir, tarja, comparar).
- [ ] (08/12 19:40) TESTAR: CONTROLE DE AJUSTES num take com cor + som tratados (ligar/desligar, dosar, grupo, ★ e arrastar o preset para outro take); ECO DA SALA e
      sibilância num depoimento real; fotos: ＋ CÉU, ＋ UMA COR, LIQUEFAZER e abrir um RAW da câmera (mandar um .ARW/.CR2 se não abrir).
- [ ] (08/12 22:10) TESTAR COM MATERIAL REAL: take escuro de evento → COR → REDUZIR RUÍDO DA IMAGEM (comparar com o Neat Video); depoimento com zumbido/"sss" → SOM;
      foto com ISO alto → AJUSTES → REDUZIR RUÍDO e ✚ REMOVER MANCHA; MOVIMENTO (zoom lento numa foto); ⚖ IGUALAR dois takes de câmeras diferentes. Dizer o que ajustar.
      Depois: filtro temporal do ruído, manual, tutoriais, pacote do app e .exe.
- [ ] (08/12) REDUZIR RUÍDO (estudo Neat Video): dono dizer se começa pela fase 1 (fotos) ou direto no vídeo, e separar 2–3 takes/fotos com ruído de evento para o teste.
- [ ] (08/12) Testar a aba COMPARAR do PDF com duas versões de um contrato/orçamento real.
- [ ] (08/12) LEVA "ESTUDO ARTCRAFT" PRONTA PARA TESTE DO DONO — vídeo: 🎚 ABAIXAR NA FALA, ⭐ MEUS PADRÕES, ✂ TIRAR PAUSAS, ✍ CORTAR PELO TEXTO (logado), comandos pelo assistente; PDF: Comprimir, PDF pesquisável (1ª vez baixa o leitor), ▮ Tarja; fotos: CURVAS/NÍVEIS/COR POR COR/LUT e abrir um .psd real; motion: ⬇ LOTTIE. Depois do OK: manual, tutoriais, pacote do app do PC e .exe.
- [ ] (08/12) TIRAR PAUSAS: dono testar num depoimento real e dizer se o respiro padrão ficou natural. Faltam do estudo ArtCraft: cortar pelo texto, tempo em inteiros, fila/teto de memória do motor, som como relógio, PDF (comprimir, pesquisável, tarja), fotos (curvas/níveis, PSD), Lottie, comandos do assistente.
- [ ] (08/12) MEUS PADRÕES e ABAIXAR NA FALA: dono testar no PC e no celular (⋯ → ⭐ Meus padrões; pôr vinhetas e logo; música + depoimento → 🎚 ABAIXAR NA FALA) e dizer o que mais quer na aba.
- [ ] (08/12) ESTUDO ARTCRAFT: dono dizer por onde começar a aplicar (sugestão: 1 abaixar a música na fala + normalizar o som no export; 2 tirar pausas pelo texto; 3 tempo em inteiros).
- [ ] (06/12) Testar no celular e no PC: 🔊/＋ dos sons do editor de vídeo e o ✎ RECORTE LIVRE do PDF (foto torta de um documento); depois refazer o tutorial do PDF.
- [ ] (05/12 23:50) SONS DO ELEVENLABS: dono ouvir no editor (aba Áudio) as risadas, a plateia, os lugares e as 12 trilhas; dizer quais refazer (e se alguma trilha veio cantada). Fade no fim FEITO; app 1.9.80 e .exe FEITOS (06/12).
- [ ] (05/12 18:40) SONS NOVOS: dono OUVIR as risadas e ambiências (PC e celular) e dizer quais ficaram boas, quais refazer e quais lugares faltam. Se quiser som de GRAVAÇÃO real (risada de gente, floresta de verdade), só com arquivo CC0 ou gravado por ele — decidir. App do PC/.exe: pendente.
- [ ] (05/12 17:45) LEGENDA AUTOMÁTICA: função bw-ia com ?palavras=1 PUBLICADA e testada no ar. Falta o dono testar com um vídeo real com fala (PC e celular) e dizer quais estilos/fontes faltam. Tutorial só no fim (regra 279). Pacote do app do PC/.exe: pendente.
- [ ] (04/12 10:15) iPhone: fechar e abrir o app (versão 96), abrir o projeto, tocar em ▶ — aceitar "Preparar agora" (deixar a tela aberta até terminar), depois PLAY pelas emendas com 🩺 e mandar o relatório (linhas "depois da emenda…").
- [ ] (04/12 12:10) GALERIA: instalar o .apk novo (Downloads) e exportar um vídeo — conferir "✓ salvo na galeria" e o arquivo em Galeria → Brightway (pasta Movies/Brightway). iPhone continua pelo Salvar vídeo.
- [ ] (04/12 11:30) iPhone: fechar e abrir o app (versão 94), 🩺 ligado, tocar pelas emendas, VOLTAR a agulha e tocar a mesma emenda de novo 2–3 vezes; mandar o relatório.
- [ ] (04/12 11:00) Android e iPhone: ↻ ATUALIZAR (versão 93). NOVO PROJETO deve abrir com a mídia zerada e sem preparo dos takes antigos; dar play parado bem perto de uma emenda e dizer se entrou liso. Decidir: quer um jeito de puxar mídia de outro projeto para o novo?
- [ ] (04/12 10:40) Android: dizer se os 2 takes curtos do fim (IMG_3688 e IMG_3690) têm som no original — no vídeo exportado o último saiu mudo. Claude: pré-arranque quando o play começa a menos de 0,6 s da emenda; manual, tutorial e pacote do app do PC (03–04/12).
- [ ] (04/12 10:10) iPhone: fechar e abrir o app (versão 92) — os .MOV voltam a tocar com som; aparece PREPARANDO OS TAKES para refazer as cópias com som (pode PULAR). Depois PLAY pelas emendas com 🩺 para conferir o blackout.
- [ ] (04/12 09:40) Android: ↻ ATUALIZAR (versão 91), PLAY pelas emendas com 🩺 e mandar o relatório DO ANDROID (o último anexo era do iPhone). iPhone: fechar e abrir o app (versão 91), ⚡ refazer a cópia de 1–2 takes e conferir se saiu COM som.
- [ ] (04/12 09:10) Android e iPhone: ↻ ATUALIZAR (versão 90). Android: importar de novo os takes "não achados"; PLAY pelas emendas com 🩺 e mandar o relatório (procurar "quadro(s) PRETO(S)"). Testar a janela de entrada (Novo projeto, Projetos, Mídia). Claude: manual, tutorial e pacote do app do PC com a janela de projetos.
- [ ] (04/12 08:40) iPhone: fechar e abrir o app (versão 89), ⚡ refazer a cópia de 1–2 takes, PLAY pelas emendas com 🩺 e mandar o relatório (traz "cópia de …: SEM SOM — motivo" se ainda faltar som). Android: versão 89, conferir que as emendas seguem boas.
- [ ] (04/12 08:10) Android e iPhone: ↻ ATUALIZAR (versão 88), PLAY pelas emendas com 🩺 e dizer se o "blackout" rápido sumiu (linhas "emenda em…" devem dizer "já andando ao entrar sim").
- [ ] (04/12 07:40) Android e iPhone: ↻ ATUALIZAR (versão 87), abrir o MESMO projeto (as emendas se colam sozinhas), PLAY pelas emendas com 🩺 e dizer se o atraso e o som forte diminuíram. iPhone: o trecho preto em 1:32–1:36 do vídeo exportado é do arquivo de origem?
- [ ] (04/12 00:05, dono: "deixe anotado, amanhã continuamos") RETOMAR: (1) ler os 🩺 do app Android novo (cópia nativa: tempo por take, se o play engasga enquanto ela roda → se sim, fazer a cópia esperar o play) e do Safari/Chrome na v86 (tela PREPARANDO OS TAKES); (2) conferir se o apagão na emenda sumiu (v85); (3) iPhone: quadros de 60–100 ms o tempo todo no play (custo de desenho, ainda não investigado); (4) atrasados: manual, pacote do app do PC e .exe com as mudanças de 03–04/12.
- [ ] (04/12) APP ANDROID: instalar o .apk novo (Downloads), importar takes 4K/HEVC no editor de vídeo e ver o ícone ⚡ % no canto; dar play e mandar o 🩺 (as notas da cópia dizem "feita pelo Android em N s" ou o motivo). Safari/Chrome do celular (versão 86): importar e ver a tela PREPARANDO OS TAKES.
- [ ] (03/12 23:55) Android e iPhone: ↻ ATUALIZAR (versão 85), PLAY pelas emendas com 🩺 e dizer se o apagão sumiu. Cópia leve: só manual (⚡) no celular.
- [ ] (03/12 23:30) Android e iPhone: ↻ ATUALIZAR (versão 84), importar/abrir o projeto e continuar editando — o selo ⚡ da cópia aparece e os takes viram "COM proxy" sozinhos; depois PLAY pelas emendas com 🩺 e mandar o relatório.
- [ ] (03/12 23:05) Android e iPhone: ↻ ATUALIZAR (versão 83), 🩺 ligado, PLAY pelas emendas e mandar o relatório. Decidir: cópia leve automática dos takes pesados no celular ao importar (tira as travadas que sobram).
- [ ] (03/12 22:45) Android: ↻ ATUALIZAR (versão 82) e ouvir as emendas no play. iPhone: versão 82, exportar de novo (deve passar sem "codificador caiu") e mandar o 🩺.
- [ ] (03/12 22:35) iPhone: fechar e abrir o app (versão 81), EXPORTAR com 🩺 ligado e só depois PARAR E ENVIAR — o registro mostra "um quadro por vez" e em qual receita passou ou caiu.
- [ ] (03/12 22:15) Android e iPhone: ↻ ATUALIZAR (versão 80), play pelas emendas 2–3 vezes (a antecedência se ajusta a cada passagem) e mandar o 🩺; iPhone: EXPORTAR e só depois PARAR E ENVIAR.
- [ ] (03/12 22:00) iPhone e Android: ↻ ATUALIZAR (versão 79), 🩺 ligado, PLAY pelas emendas, EXPORTAR e só depois ■ PARAR E ENVIAR. Conferir no registro "pelas cópias (motor)".
- [ ] (03/12 09:10) Android: ↻ ATUALIZAR (versão 78), exportar o mesmo projeto com os .MOV do iPhone e dizer quanto levou (preparo + render); mandar o 🩺 depois do render.
- [ ] (03/12 08:10) iPhone: ↻ ATUALIZAR (versão 76), 🩺 ligado, PLAY pelas emendas, aplicar uma transição e tocar, EXPORTAR e SÓ DEPOIS do render tocar em ■ PARAR E ENVIAR (o relatório precisa trazer o "ÚLTIMO RENDER" com as linhas "codificador caiu…", se houver).
- [ ] (03/12 00:20) iPhone: ↻ ATUALIZAR (versão 75), 🩺 ligado, PLAY pelas emendas e mandar o relatório (linhas "emenda em…"); EXPORTAR e dizer se a tela de render ficou como queria.
- [ ] (02/12 23:40) iPhone: ↻ ATUALIZAR (versão 74), 🩺 ligado, dar PLAY pelas emendas e EXPORTAR; mandar o relatório (agora traz "Emendas (iPhone)" e "ÚLTIMO RENDER"). Dizer se o engasgo é no play do editor ou no vídeo pronto.
- [ ] (02/12 23:05) iPhone: ↻ ATUALIZAR (versão 73), exportar o mesmo projeto de 1 min e dizer quanto levou (cópia + render); depois dar play nas emendas (os takes já terão a cópia).
- [ ] (02/12) PDF: dono testar o GIRAR LIVRE (círculo) e o corte que não redimensiona no celular e no PC. Tutorial "Transformar fotos em PDF" a refazer (passos de girar e cortar mudaram) — só no fim (regra 279).
- [ ] (02/12 16:58, dono: "depois testamos") DEPURAÇÃO USB DO XIAOMI MI 11T PRO: o PC enxerga o aparelho em chrome://inspect mas fica "Offline — Pending authentication" (o celular não mostra a janela "Permitir depuração USB?", mesmo revogando autorizações e reconectando). Tentar depois: ligar "Depuração USB (Configurações de segurança)" com conta Mi logada e chip, modo USB "Só carregar". NÃO é necessário para o editor: o caminho é o 🩺 da versão 72. O Claude só OLHA o Chrome do PC (não clica) e chrome://inspect não abre pelas ferramentas de navegador — os cliques são do dono.
- [ ] (02/12 16:50) CELULAR: dono fazer ↻ ATUALIZAR no Android e no iPhone (versão 72), usar o MESMO projeto com 🩺 ligado e mandar os relatórios (linha "Celular: …"); dizer se o ⚡ proxy automático aparece nos takes .MOV.
- [ ] (02/12 16:00) PLAY PELO MOTOR: dono fazer ↻ ATUALIZAR no app BW (versão 71), tocar um projeto real com 🩺 ligado e mandar o relatório (linha "Play pelo motor"). Claude: take coberto não decodificar, 60p→30 no play, render de prévia, motor para AVCHD, manual + pacote do app + .exe.
- [ ] (02/12 15:20) AVCHD NO LUGAR + RENDER: dono fazer ↻ ATUALIZAR no app BW, abrir o take "00001 (16 pedaços).MTS" (já está na biblioteca), conferir o SOM e pular para
      1 h e 2 h 30; exportar um projeto real e dizer o tempo. Claude: motor para MPEG-TS (exportar AVCHD rápido), som de projeto longo no render, tocar pelo motor
      (etapa B), marca de cor Rec. 709, manual + pacote do app + .exe.
- [ ] (02/12) AVCHD: dono fazer ↻ ATUALIZAR, ＋ IMPORTAR os 16 .MTS (00001–00016) do cartão, tocar em 📼 JUNTAR EM UM TAKE, escolher um HD com 34 GB livres e dizer o tempo e se o take de 3 h abriu com som. Claude: manual, pacote do app e .exe; ler AVCHD no lugar (sem cópia); declarar Rec. 709 na saída; export profissional pelo app BW.
- [ ] (02/12) EXPORTAR MAIS RÁPIDO: dono fazer ↻ ATUALIZAR e exportar um projeto real; dizer o tempo. Para comparar o export com o Filmora, entrar na conta do Filmora (ele pede login para exportar) e exportar os mesmos 40 s em 1080p.
- [ ] (01/12 23:35) IMPORTAR POR REFERÊNCIA: dono fechar e abrir o app BW e (conferido pelo Claude no app em 01/12 23:50: voltam sozinhos); takes já importados antes continuam como cópia (tirar e importar de novo para liberar o espaço).
- [ ] (01/12 22:50) MOTOR: dono fazer ↻ ATUALIZAR e testar no PC e no iPhone — arrastar a agulha, parar em vários pontos, emendas e EXPORTAR; mandar o 🩺 (traz a linha "Motor fora da tela"). Claude: etapa B (tocar pelo motor com som no WebAudio; miniaturas, forma de onda e proxy em fila no Worker; medidor de quadros perdidos), manual, pacote do app e .exe.
- [ ] (01/12 20:30) iPhone: ↻ ATUALIZAR, 🩺 ligado, exportar o MESMO projeto e mandar o vídeo + relatório (agora traz a linha "render: …"). Controle: abrir com o celular DEITADO e dizer o que falta.
- [ ] (01/12) CONTROLE NOVO: dono testar com dois aparelhos — arrastar o take (segurar e arrastar), ⚙ AJUSTES e ⋯ OPÇÕES; dizer o que falta.
- [ ] (01/12) VÍDEO COM TRECHO PRETO (3,9–5,4 s): dono dizer se havia um espaço vazio ali na linha do tempo; se não, ↻ ATUALIZAR, exportar de novo com 🩺 ligado e mandar o relatório (agora lista os takes).
- [ ] (01/12) BACKUP NO APARELHO: dono fazer um backup com senha no PC (pasta num HD/pen drive) e outro no iPhone; restaurar num navegador limpo para conferir.
- [ ] (01/12) GOOGLE DRIVE/DROPBOX para o backup: só depois do domínio próprio (o Google pede página inicial e política no domínio verificado) + aprovação do app.
- [~] (01/12) PLANO DE RECUPERAÇÃO DO SISTEMA (docs/PLANO-RECUPERACAO.md): chave Android no Drive FEITO; dono pôr a senha dela no gerenciador de senhas e um pen drive, ligar 2 fatores nas contas e decidir a cópia do banco fora do Supabase.
- [ ] (01/12) SEGURANÇA — decidir: cópia do backup FORA do Supabase (repositório privado + 2 segredos, ou plano Pro), SMTP próprio (✓ FEITO 21/12: Gmail da BW, 30/hora, testado pelo dono; antes 2 e-mails de
      cadastro por hora), 2 fatores (MFA), plano Pro antes de vender. Dono: abrir Minha conta → Meus backups e conferir que a cópia de hoje aparece.
- [ ] (01/12) RENDER SEM TOCAR: dono fazer ↻ ATUALIZAR no iPhone e exportar o mesmo projeto; dizer se saiu inteiro, com som, e quanto tempo levou.
- [ ] (01/12) EXPORTAR: dono exportar de novo o mesmo projeto no PC e no iPhone (depois de ↻ ATUALIZAR) e conferir se o vídeo saiu inteiro, sem preto; no iPhone, SALVAR VÍDEO → "Salvar vídeo".
- [ ] (01/12) iPhone: abrir o editor de vídeo, ⋯ → 🩺 Gravar diagnóstico, usar até travar (play com vários takes, arrastar, importar), ■ PARAR E ENVIAR. Claude lê o relatório em Configuração → FEEDBACK e corrige pela causa medida.
- [ ] (01/12) Narração na voz do dono dos passos refeitos e do tutorial novo "Editar no celular" (créditos do ElevenLabs).
- [ ] (01/12) EDITOR DE VÍDEO: dono testar no iPhone e no Android — PLAY com vários takes (emendas) e arrastar a agulha; dizer se ainda engasga e onde.
- [ ] (01/12) BW ACADEMIA IA: gravar as 6 vídeo-aulas (docs/academia/roteiros-video.md) e as 12 pílulas (docs/academia/pilulas.md); mandar o link do canal do YouTube; Claude: pôr os links no campo v, manual do usuário e pacote do app do PC.
- [ ] (01/12) @bwhubpro: postar o 1º Reels (gestão) e avisar → Claude liga a automação GESTÃO no ManyChat nesse post; idem CRIAR e PDF nos seguintes.
- [ ] (01/12) REELS 60 s: refazer os 3 com a fala a10b e acrescentar DECUPAGEM POR IA (criação) e INDICADORES DA EMPRESA (gestão) — quando o dono retomar a criação.
- [ ] (30/11) Narração do tutorial do BW Hub Pro na voz do dono (o cartão do PC já virou BW HUB PRO na 1.9.77).
- [ ] (30/11) BW-Setup.exe 1.9.76: o gerador não abriu pelo clique remoto (arquivos já em Vídeos\\bw-reels-studio). Dono: dois cliques em "5 - GERAR INSTALADOR EXE" e avisar. Quem tem o BW atualiza sozinho.
- [ ] (30/11) Gravar na voz do dono os 9 tutoriais novos (central, legendas, prompt, personagens, invest, casa, telas, logo3d, motion) e os Reels narrados (créditos do ElevenLabs ~26/12).
- [ ] (30/11) Gravar na voz do dono os 4 passos novos da Foto colagem (colagem-carrossel 0 e 2, colagem-post 1 e 3) quando houver crédito no ElevenLabs.
- [ ] (30/11) PDF: dono testar FOTOS E DOCUMENTOS → PDF no celular com uma foto de verdade de um recibo (folha achada sozinha?) e dizer se faltou algo.
- [ ] (30/11) INVESTIMENTOS: abrir o Painel de Investimentos e tocar em POR UNIDADE no aviso do Imóvel (4 × 355,21) e do que mais aparecer; conferir o total.
- [ ] (29/11) Decidir sobre BW VÍDEO CREATOR (Reels, Criador IA, Telas, Motion, 3D + linha do tempo, mídia única) e BW FOTO CREATOR (fotos, colagem, álbum 3D, criador).
- [ ] (29/11) BW CENTRAL: dono atualizar o BW do PC para 1.9.67, abrir BW CENTRAL, desinstalar e instalar um app (ex.: BW PDF) e conferir o ícone
      "BW PDF" na Área de Trabalho abrindo direto no PDF; no celular, ↗ CRIAR ÍCONE de um app. Decidir: conta nova começa com o combo inteiro
      (hoje) ou só com alguns apps? BW-Setup.exe 1.9.67 depende do PC do dono (quem tem o BW atualiza sozinho).
- [ ] (29/11) REELS DOS TUTORIAIS: piloto do orçamento (formato "resultado primeiro", ~25 s) aguardando o dono aprovar e dizer se abre com o rosto dele.
- [~] (29/11) DIVERSIDADE (regra 259): Foto colagem COMPLETA (todos os nichos com pessoas) e os 2 tutoriais dela refeitos. Personagens prontos: 6 de 12 refeitos (faltam futebol, pirata, palhaço, astronauta, surfista, bailarina); faltam os exemplos dos tutoriais diretor e foto com IA.
- [ ] (28/11) CARROSSEL: dono montar um carrossel contínuo com fotos reais, baixar os SLIDES e postar no Instagram; testar um vídeo num lugar e as TRILHAS DA CASA no celular.
- [ ] (28/11) Testar a FOTO COLAGEM
      no celular e no PC (modelos, arrastar para trocar, vídeo e ➜ linha do tempo).
- [ ] (28/11) PRESS KIT: testar 🎬 VÍDEO no iPhone, 🌐 INGLÊS logado (IA real) e os EFEITOS na capa.
- [ ] (28/11) iPhone: abrir o editor de vídeo, importar takes (testar Opções → Formato: Atual no seletor) e dar PLAY numa sequência; dizer se ainda engasga e onde (no meio do take ou nas emendas).
- [ ] (28/11) TAKES DO IPHONE: atualizar o BW para 1.9.58 e importar no editor de vídeo os .MOV do iPhone que davam ⚠ (HEVC/HDR/ProRes); conferir se
      ficaram em pé, com som e com a cor certa; no celular Android, importar um take HEVC.
- [ ] (28/11) APP ANDROID: instalar o .apk novo (Downloads → App BW para Android), abrir o editor de vídeo com as fotos .HEIC e tocar no robô do
      assistente (deve pedir o microfone, gravar e responder FALANDO); dizer se ainda fecha.
- [ ] (25/11) PRESS KIT: testar foto em cada cartão, ☰ OPÇÕES PRONTAS, ✕ TIRAR ESTA PARTE e abrir os links do PDF no celular.
- [ ] (25/11) MODO DIRETOR: dono testar logado (IA real) — um aftermovie de verdade, um PEDIR MUDANÇA e o STORYBOARD 3×3 numa IA de vídeo.
- [ ] (25/11) PRESS KIT: dono testar no celular e no PC — 🎙 CONTAR SOBRE MIM falando, 🎙 FALAR num texto e baixar o PDF; dizer quais modelos faltam.
- [ ] (25/11) TUTORIAIS + MEU ASSISTENTE: dono abrir um tutorial no celular (som ligado, iPhone sem o silencioso) e dizer se a narração e a música
      ficaram boas; dar um nome ao assistente em MEU ASSISTENTE e conferir o botão do canto e a voz.
- [ ] (25/11) MINHAS IAS: dono testar conectar uma chave de verdade (ex.: um token novo da Cloudflare dele) em Configurações → MINHAS IAS e gerar
      1 imagem com USAR MINHA CONTA; dizer se os tutoriais estão claros e quais tutoriais faltam.
- [ ] (01/12) GOOGLE PLAY: conta PESSOAL "BW Hub Pro" CRIADA e paga (ID 8207743777271864892, brightwayhubpro@gmail.com). Feitos (01/12 10:21): NÃO COMERCIANTE (público vê só nome,
      e-mail e país; mudar quando houver assinatura) e documento enviado (Google validando, dias). Falta o dono: entrar no app Play Console num Android de verdade e, depois, validar o telefone. Aí o Claude cria o app
      (com.bwaudiovisual.bw, chave do BW), ficha da loja e o teste fechado (12 testadores, 14 dias). 01/12 10:27: dono já tem as 12 pessoas — falta mandar os e-mails Gmail delas (só na conversa, NUNCA no repositório).
- [ ] (24/11) APP ANDROID: dono abrir audioevideobw-eng.github.io/baixar no Android, tocar em BAIXAR O APP ANDROID (.APK), permitir a instalação, entrar
      com e-mail e senha e testar: editor de vídeo (importar, exportar → compartilhar), câmera/microfone (Tio Cláudio), editor de fotos. Para as
      atualizações instalarem por cima sem desinstalar: cadastrar a chave de assinatura (Claude gera e explica — 2 segredos no GitHub).
- [ ] (23/11) iPhone: fechar e abrir o app, tocar em ＋ → ＋ IMPORTAR e dizer se a galeria abriu. PC: laço e avisos pequenos APROVADOS (24/11). iPhone (24/11): conferir se a tela parou de ir para o lado com toque firme (trava-borda).
- [ ] (23/11 00:37, dono: "depois terminamos, grave o que falta") FALTA: (a) dono testar no iPhone — ＋ IMPORTAR/＋ abrindo a galeria, .MOV da câmera sem ⚠
      (importar de novo), rebote (dizer em qual parte ainda quica), folha MÍDIA vazia, pinça na prévia, layout de app, rastreio com mão/corpo reais;
      (b) dono testar no PC — laço de vários takes e avisos pequenos; (c) Claude — manual do usuário (Testes e soluções, editor de fotos no dedo, máscara por
      seleção, rastreio/elementos, laço), METODOS.md, pacote do app BW (VERSAO, cópia sem internet, novidades, tutorial) e, depois, o dono gera o .exe;
      (d) rodar docs/testes/teste_testes.py e teste_video_app.py inteiros (não terminaram na última rodada).
- [ ] (22/11) iPhone: abrir o EDITOR DE FOTOS no Safari e dizer se o desfoque de cima sumiu; testar ⚡ FAZER PROXY e a JANELA DE EXPORTAR no PC com takes reais.
- [ ] (22/11) TAKES: dono importar de novo os takes do evento (os 26 que "não abriam") no editor de vídeo e dizer se abriram; decidir sobre o PROXY no app BW (ler qualquer formato de câmera).
- [ ] (22/11) MOTION: dono abrir Marketing → Estúdio de motion, testar os itens novos e a BIBLIOTECA INTEGRADA (personagens, objetos, desenhos). BW-Setup.exe 1.9.30: publicado 17:10.
- [ ] (22/11) CONVITES: dono abrir Criador IA → CONVITE no celular e no PC, escolher um modelo da 📚 BIBLIOTECA, ligar ✨ ANIMADO, arrastar um bichinho e GERAR VÍDEO; dizer quais bichinhos/temas faltam. Próximas bibliotecas: posts, flyers, Reels, Motion, Telas ("todas as ferramentas").
- [ ] (22/11) REELS QUE ENSINAM e FOTOLIVROS: dono abrir no celular e no PC, usar um modelo com fotos/textos reais e dizer o que ajustar.
- [ ] (22/11) ARRASTAR: dono testar no PC e no celular — encostar um take no outro, cobrir mais da metade e escolher, e aplicar transição com a agulha na emenda.
- [ ] (22/11) ÁLBUM 3D: dono abrir Marketing → Álbum 3D e efeitos no celular e no PC, pôr fotos de um evento real, trocar de modelos e gerar um vídeo; dizer quais modelos quer a mais (e o BW-Setup.exe 1.9.25: dois cliques em "5 - GERAR INSTALADOR EXE").
- [ ] (22/11) MOTION NO CELULAR + ⋯ NAS TELAS E NO 3D: dono testar o Motion no celular (tocar num item, folhas, segurar) e os ⋯ das Telas/3D no PC (2º monitor).
- [ ] (22/11) CAIXA DO TIO CLÁUDIO: dono testar no PC e no celular, logado — pedir algo pela caixa, trocar BW Smart / Rápido / Inteligente e usar a ✨ varinha.
- [ ] (22/11) ESTÚDIO DE MOTION: dono testar no PC — arrastar efeito até a barra, barra em cima de outra camada, COR, rodinha na prévia, 🖥 2º monitor e 📱 celular. Dizer se quer também o layout de app no celular.
- [ ] (22/11) ABERTURA DO APP: dono atualizar para 1.9.17 e escolher VÍDEO, FOTO + MUNDO ou MUNDO (chave no alto); conferir o ENTRAR e o menu escondido. BW-Setup.exe 1.9.16 depende do PC (o do site atualiza sozinho).
- [ ] (22/11) EDITOR NO CELULAR: dono abrir o editor de vídeo no celular e dizer o que ainda falta para ficar como o CapCut (tempo do "segurar"
      hoje é ~0,5 s — pediu 2 s: confirmar se quer mesmo mais longo). BW-Setup.exe 1.9.14 depende do PC (o 1.9.12 do site atualiza sozinho).
- [ ] (22/11) BW-Setup.exe 1.9.13: os arquivos novos já estão em Vídeos\bw-reels-studio, mas o gerador não abriu pelo clique remoto (3 tentativas,
      nenhuma janela). Dono: dois cliques em "5 - GERAR INSTALADOR EXE" e avisar o Claude, que traz o .exe. Quem já tem o app atualiza sozinho para a 1.9.13.
- [ ] (22/11) AJUSTES DO EDITOR: dono testar no PC — arrastar take em cima de outro, rodinha e clique na prévia, Alt + rodinha na camada e as abas
      ◧ TRANSIÇÕES / ✦ EFEITOS arrastando até a emenda ◆.
- [ ] (21/11) MÁSCARA E MODELOS: dono abrir o editor de vídeo no PC, pôr um take com uma pessoa, 🧠 ANALISAR e testar o texto atrás dela e o ANEL; abrir
      🎬 MODELOS, escolher um aftermovie e trocar os espaços pelos takes dele. DUAS TELAS: testar o 🖥 com o segundo monitor e o 📱 com o celular.
- [ ] (21/11) EDITOR DE VÍDEO NOVO: dono abrir no PC e no celular; testar o CHROMA com uma filmagem REAL de fundo verde (dizer em que nível
      ficou bom, para calibrar os níveis), a COR (um look + ajuste fino + APLICAR EM TODOS), o SOM (normalizar e reduzir ruído numa fala real),
      o botão direito no take, esconder/descolar os painéis e a 🖥 PRÉVIA EM OUTRA TELA no segundo monitor.
- [ ] (21/11) AMBIENTE ÚNICO: dono abrir o EDITOR DE VÍDEO (Marketing → Editor de vídeo), tocar num atalho da caixa CRIAR, fazer uma peça
      (ex.: um motion curto ou uma logo 3D), mandar para a linha do tempo, juntar com uma filmagem dele e exportar. Depois tocar no ✎ de uma
      criação, mudar algo na ferramenta e ver se trocou no lugar sem desfazer a edição. Dizer se falta alguma ferramenta nessa caixa.
- [ ] (20/11) GERADOR 3D NO MEU PC — É O TESTE REAL: dono atualizar o BW (aviso de 1.9.6), abrir o cartão GERADOR 3D NO MEU PC, conferir a
      ficha da máquina, aceitar a licença e tocar em INSTALAR. Demora (baixa ~6 GB) e ele retoma se parar. No fim, tocar em GERAR UMA PEÇA DE
      PROVA e mandar o resultado (ou o erro e o log) — aqui não há placa NVIDIA, então os comandos só foram testados simulados. Se faltar Python
      ou Git, a própria tela diz onde baixar — e a partir da 1.9.7 há o botão ⬇ INSTALAR O QUE FALTA. ATENÇÃO: Python 3.12 (o 3.15 é
      recusado: no Windows ainda não há torch+torchvision com CUDA para ele).
- [ ] (20/11) ESTÚDIO 3D: dono abrir em Marketing → Estúdio 3D no PC e no celular; testar com um modelo 3D de verdade (GLB), com a logo da BW
      (LOGO 3D → fundo transparente → PNG) e montar a maquete de um evento real (painéis, pitch) → conferir se a RESOLUÇÃO EM PIXELS bate com
      a do fornecedor do telão, gerar a PLANTA EM PDF e um vídeo do giro. Dizer o que falta (mais itens de palco? medidas em pés? treliça por metro?).
- [ ] (20/11) BW-Setup.exe 1.9.3: o pacote e a atualização automática já estão no ar (quem tem o app a partir da 1.4 atualiza sozinho); só o
      instalador novo depende do PC do dono — dois cliques em "5 - GERAR INSTALADOR EXE" (Vídeos\\bw-reels-studio, com os arquivos da 1.9.3) e
      avisar o Claude, que traz o .exe e publica. Conferir no PC e no celular as letras novas dos modos de JOGOS.
- [ ] (20/11) APP BW 1.9: dono abrir o BW no PC, tocar em ATUALIZAR quando o aviso aparecer e conferir MINHA EMPRESA, MINHA CASA e APARÊNCIA; fechar as
      janelas pretas do gerador do instalador que ficaram abertas ("Pressione qualquer tecla").
- [ ] (20/11) MODOS: dono testar no PC e no celular (engrenagem → APARÊNCIA), dizer quais modos ficam, o que ajustar em cada um e mandar a logo/manual
      da marca para o teste do MINHA MARCA. (Decidido 20/11: a escolha fica por aparelho, não vai para a conta.) Claude: clarear as demais
      ferramentas página por página, ler manual em PDF, pôr a logo da marca no menu.
- [ ] (20/11) AMBIENTES: dono conferir na conta dele se cada lançamento antigo caiu no lugar certo (LANÇAMENTOS PJ × PF) e se as tarefas antigas da
      agenda foram para a agenda certa (Pessoal/Casa/Saúde = casa; o resto = empresa). Decidir: INVESTIMENTOS fica em MINHA CASA? o sino de AVISOS
      deve separar empresa e casa? (Manual e pacote 1.9 do app BW: FEITOS 20/11 14:20.)
- [ ] (20/11) FERRAMENTAS/ATALHOS e TELA FIXA: dono testar no PC (V, C, H, Z, T, Delete, botão direito) e no celular (segurar o dedo; prévia presa no topo) nos 4 editores; dizer se quer a tela fixa também no BW Reels Pro/Criador (já têm prévia presa) com o mesmo jeito.
- [ ] (20/11) TELAS: dono testar o arrastar no PC e no celular e gerar um vídeo 1450×2000 para o telão.
- [ ] (20/11) TELAS EM MOVIMENTO: dono abrir no ar com fotos e takes REAIS do celular + uma música, MONTAR SOZINHO e GERAR VÍDEO (no PC e no celular); dizer se os vídeos do iPhone abriram e quanto tempo levou.
- [ ] (20/11) ESTÚDIO DE MOTION: dono abrir no ar (Marketing → Estúdio de motion), montar algo, testar ✨ CRIAR EFEITO logado e GERAR NESTE APARELHO no celular; no PC, atualizar o BW para 1.6 e testar GERAR NO APP BW com fundo transparente.
- [ ] (20/11) RECORTE: dono atualizar para 1.5.2, tocar ATUALIZAR na skill ANIMAÇÃO POR CÓDIGO e testar o .mp4 verde no CapCut do celular (Chroma key) em cima de uma filmagem dele.
- [ ] (19/11) BW SKILL: dono atualizar o BW para a 1.5 (aviso no app), instalar o EDITOR DE VÍDEO pela BW SKILL apontando as pastas dele e dizer se ficou claro; validar a skill no Codex/Gemini quando quiser abrir para eles.
- [ ] (19/11) INSTALADOR 1.4: GERADO e publicado em 19/11 22:25 (com a preparação automática); dono instalar; a partir dela as atualizações chegam sozinhas. Antes: dono abrir Vídeos\\bw-reels-studio\\instalador\\BW-Setup.exe, avançar até o fim e abrir o ícone BW; dizer se instalou e abriu. Decidir sobre a licença comercial do Inno Setup.
- [ ] (19/11) PROMPT IA: dono cadastrar as primeiras trends (＋ NOVA TREND, com a imagem de exemplo) e testar ANALISAR com um print real.
- [ ] (19/11) PAINEL DA CASA: dono abrir Gestão de casa na conta dele e dizer se quer mais algum dado da casa ali (metas do orçamento, meta da reserva).
- [ ] (19/11) EVENTO DE VÁRIOS DIAS: dono editar um evento real, preencher "Termina em" e ver o risco na agenda (PC e celular).
- [ ] (19/11) CACHÊ nos LANÇAMENTOS: dono conferir se os cachês antigos aparecem com PAGO / NÃO PAGO certo e marcar um como pago (ver no dossiê do evento).
- [ ] (19/11) LANÇAMENTOS: dono conferir na conta dele se os lançamentos e os fixos antigos do Fluxo aparecem, e tocar em 📄 PDF DO MÊS (não deu para testar o PDF daqui).
- [ ] (18/11) LANÇAMENTOS: dono usar na conta dele (lançar um gasto, mudar de lugar, excluir um teste) e dizer se falta algum tipo de lançamento.
- [ ] (18/11) APLICATIVO 1.1: os arquivos novos foram para a pasta do PC; dono abrir pelo ícone BW Reels e conferir PERSONAGENS e EDITOR DE VÍDEO.
- [ ] (18/11) QUADRO: dono testar no ar, logado — arrastar bolinhas, ✨ PROMPT com 🎙 FALAR no PC e no celular (IA real e microfone de verdade).
- [ ] (18/11 09:02–09:07, pedidos do dono na fila) EDITOR DE FOTOS: FEITO 10:10 (dono testar no celular: pintar máscara com o dedo e segurar para
      ver o antes) · ÁREA DE PERSONAGENS: FEITA 10:50 (dono testar logado com a IA real) · EDITOR DE VÍDEO: FEITO 11:30 (dono testar com vídeos reais do celular e exportar) · CARA NOVA: FEITA 12:10 nas galerias e no aplicativo (dono dizer se quer a cor também em menus/topo).
- [ ] (18/11) IA DE VÍDEO: dono criar a chave na Runway ou na fal.ai, conectar em IA DE VÍDEO e gerar 1 clipe (é o primeiro teste real; custa
      ~US$ 0,25–0,42). Para funcionar também no celular/navegador a chave teria de ficar guardada no servidor (tabela + função novas) — só com o "sim" do dono.
- [ ] (18/11) SEM INTERNET: dono tocar em PREPARAR PARA USAR SEM INTERNET, desligar o Wi-Fi e abrir EDITOR DE FOTOS, PDF e ORÇAMENTOS.
- [ ] (18/11) INSTALADOR: dono rodar GERAR-INSTALADOR.bat e mandar o resultado (ou o erro). Layout: mandar os prints das referências do Pinterest.
- [ ] (18/11) APLICATIVO BW REELS: dono abrir o atalho "BW Reels" (rodar CRIAR-ATALHO.bat uma vez), ENTRAR com a conta, abrir o QUADRO,
      fazer um RENDERIZAR NO PC por dentro do app e testar LEGENDAS; dizer se o login pelo Google funcionou na janela.
- [ ] (17/11) QUADRO DE HISTÓRIA: dono testar no ar, logado (EXEMPLO → foto → CRIAR IMAGENS → MONTAR O VÍDEO), no PC e no celular; decidir se
      vale ligar uma IA de vídeo paga (por chave do usuário) e mandar a imagem da referência junto (muda a função bw-ia-imagem).
- [ ] (17/11) LEGENDA OFFLINE: dono rodar INSTALAR-LEGENDAS.bat e arrastar um vídeo com fala para o LEGENDAR.bat; mandar o resultado (ou o erro).
- [ ] (17/11) BW REELS PRO: dono testar ENVIAR PARA O PC (celular logado → abrir o Reels no PC logado → "Chegou do celular").
- [ ] (17/11) BW REELS ASSISTENTE: dono abrir pelo BW-REELS-ASSISTENTE.bat no PC e fazer 1 vídeo em cada modo (ECONÔMICO com o Claude real).
- [ ] (17/11) BW IA: dono criar as chaves grátis (Groq, Gemini, OpenRouter) e colar em ⚙ Minhas IAs; testar INSTALAR IAS RECOMENDADAS no PC.
- [ ] (17/11) MOBILE: conferir se o Instagram aceita o vídeo feito no celular; decidir sobre app de loja (App Store/Google Play).
- [ ] (17/11) Login obrigatório no Assistente/Studio: decidir quando ligar (precisa de Edge Function de ativação + botão ATIVAR NESTE PC no site).
- [ ] (17/11) BW REELS PRO › ANIMAR MEU PERSONAGEM: dono testar com a foto do avatar dele (recorte e cenas por IA, logado).
- [ ] (17/11) BW REELS PRO › 🎬 MODELOS: dono testar a galeria e um modelo de personagem no iPhone (vídeos de exemplo tocando) e mandar opinião.
- [ ] (17/11) BW REELS PRO: dono testar no ar — instalar o motor pelo ⚙ MOTOR NO PC, abrir o BW Reels Render e fazer um RENDERIZAR NO PC;
      conferir a IA real (ganchos/roteiro em JSON) logado.
- [~] Ideias do dono (15/11): FEITO no app (sino AVISOS + notificação do aparelho + LEMBRAR EQUIPE por WhatsApp/e-mail/grupo, grátis).
      E-mail automático diário FEITO (15/11, grátis — bw-avisos). WhatsApp automático: só pela API da Meta (paga) — não feito, decisão do dono.
- [~] (16/11 22:29, dono: "testei … por foto e está funcionando") LEITOR DE CONTAS por FOTO — OK. Ainda faltam (quando o dono quiser):
      conta em PDF, código colado e o TIO CLÁUDIO por voz (conversa, "como está meu dia", "muda para…").
      17/11 00:10: SOM confirmado pelo dono em PC, Android e iPhone (no iPhone só com o silencioso desligado). Voz masculina nos celulares:
      depende da voz do aparelho (iPhone: baixar "Felipe"; Android: voz padrão) ou da voz neural (não feita, aguarda o dono).
- [ ] (17/12, Claude · EDITOR) NARRAÇÃO da v125: conferir o microfone no app Android (.apk: RECORD_AUDIO + liberar na WebView) e no app do PC (permissão de mídia do Electron) — é da PLATAFORMA. No navegador funciona.
- [ ] (18/12, Claude · EDITOR) APP ANDROID (.apk), da PLATAFORMA: quando a WebView cai por falta de memória (onRenderProcessGone) o app fecha inteiro. Tratar onRenderProcessGone → retornar true e recarregar a página (o editor reabre o projeto guardado e avisa a queda). Pedido vindo do 🩺 de 18/12 (render no Android).
- [x] (22/12) MÁSCARA DO VÍDEO no modelo CapCut: FEITA pela plataforma (liberação do dono); relatório docs/relatorios-area/2026-12-22-editor-mascara.md. Próximos passos em docs/ESTUDO-MASCARA-USABILIDADE-2026-12-22.md §5 (seguir objeto, alça da borda, opacidade, caneta). Estudo antigo: docs/ESTUDO-MASCARA-VIDEO-2026-12-22.md — o dono leva ao projeto BW Editor de Vídeo (bug: toque curto apaga a máscara).
- [ ] (22/12) EDITOR: `teste_video_rastreio.py` (rastreio de elementos) falha em "o fogo aparece na prévia" desde antes da máscara que segue — atualizar o teste ao painel atual (projeto do Editor).
- [ ] (22/12) MÁSCARA QUE SEGUE: Rosto e Mão conferidos com a IA de verdade no navegador (22/12); falta provar em aparelho de verdade e em vídeo real de evento; depois: rastreio em perspectiva (4 cantos), trechos perdidos na linha do tempo, rastrear só um trecho.
- [ ] (22/12, Claude · EDITOR) LIMPEZA DE VOZ COM IA e RECORTE SEM AURÉOLA: provar em Android e iPhone de verdade e com fala e vídeo reais de evento (até aqui: PC, voz sintética e retrato público).
- [ ] (22/12, Claude · EDITOR → PLATAFORMA) vigia: incluir a guarda de `assets/ve-voz-worklet.js` (só pode LER `assets/ve-voz-gtcrn.wasm` do próprio site; sem conta, envio ou endereço de fora).
- [ ] (22/12, Claude · EDITOR) TESTES: no Windows falham `teste_video_virado`, `_vivo`, `_takes` (selo HEVC) e, às vezes, `teste_mascara` (espaços do modelo não voltam ao recarregar) — já falhavam na v136; ver se é o teste ou o editor.
- [ ] (22/12, Claude · EDITOR) APP ANDROID (.apk), da PLATAFORMA: no onRenderProcessGone (BwClient.java), antes do recreate(), guardar o motivo da queda (detail.didCrash() e detail.rendererPriorityAtExit(); falta de memória = didCrash false) e entregar à página (ex.: localStorage via evaluateJavascript na volta, chave ui_ve_queda_nativa) para o 🩺 do editor dizer se foi memória ou falha. Pedido vindo do 🩺 de 22/12 (render 4K no Android, banco do editor apagado de novo).

## REC BW — pedidos do dono em 23/12 à noite (ainda NÃO feitos)
- Trocar câmera traseira ↔ frontal NO MEIO da gravação (gravar por um quadro de desenho, para o arquivo não parar).
- Duas câmeras juntas, uma em PIP da outra (como reunião on-line) — depende de o aparelho abrir as duas ao mesmo tempo; medir no aparelho do dono.
- Transmissão ao vivo pela rede (celular vira câmera Wi-Fi para o OBS): estudar WebRTC/WHIP, MediaMTX e VDO.Ninja (código aberto) e escolher; precisa de sinalização (Supabase Realtime = "sim" do dono se pedir mudança no painel).
- Controle remoto do REC (outro aparelho ajusta e dispara), no modelo do controle do editor de vídeo.
- Saída limpa por cabo de verdade (segunda tela só com a imagem) = parte nativa; no site só existe o modo "Saída limpa" que esconde as ferramentas.
- Câmera nativa (Camera2) no REC BW (BETA) se o ISO/obturador não responderem pela página no aparelho do dono; som 24/32 bits real de interface USB.

## "Nosso OBS" (dono, 23/12: projeto grande, por etapas; por enquanto o motor é o OBS dele)
- Etapa 1 FEITA no site (celular → rec-ver.html → fonte de navegador do OBS). NÃO provado: celular e PC reais, canal de avisos de verdade, OBS de verdade, redes que isolam aparelhos (Wi-Fi de evento/hotel) — aí precisa de servidor de passagem (STUN/TURN), decisão do dono.
- Etapa 2 FEITA no site (controle pelo PC e por outro celular via QR code; NÃO provado em aparelhos reais). Falta nela: várias câmeras num painel só. Etapa 3: mesa BW (cenas, várias câmeras, corte, logo/GC). Etapa 4: saída ao vivo (RTMP precisa do app do PC).
- Ao vivo manda a câmera principal; o PIP montado ainda não vai na transmissão.
- Etapa 3 (MESA) 1ª versão FEITA no site (REC BW › MESA: até 6 fontes — celulares pelo código, câmera e tela daqui —, corte seco/fusão, PIP, logo, GC, som segue o corte, gravar o programa, saída limpa). Falta: prévia antes do corte (PVW), mais de um GC/logo guardados, mixer de som com volume por fonte, cenas salvas, aba em segundo plano para o programa (levar para o app do PC). NÃO provado: PC real com celulares reais.
- Etapa 4 (saída ao vivo RTMP para YouTube etc.) NÃO começada: precisa do app do PC (ffmpeg) — por enquanto o OBS do dono captura a SAÍDA LIMPA da mesa.
- Fechamento do dia 23/12 (regra site+Android+PC) ainda NÃO feito para o que entrou depois das 19h (REC BW câmera nova, ao vivo, controle, mesa): PC está em 1.9.96 e Play em 1.0.320.

## REC BW (BETA) — gravador de tela nativo (23/12 21h50)
- PROVADO NO APARELHO DO DONO (Xiaomi 11T Pro, Android 14): arquivo `gravacao-2026-12-23-191635.mp4`, 63 s, H.264 864×1920, AAC mono do microfone com som de verdade, gravou enquanto ele usava o app (editor de vídeo). É o teste que faltava para a declaração no Play; falta o link do vídeo (YouTube não listado) e o "sim".
- Em Full HD o lado maior fica em 1920 → 864 de largura numa tela 1080×2400; para a tela nativa, escolher 4K.
- SOM INTERNO (modo 2, sem microfone) escrito e montado, NÃO provado no aparelho: conferir se o YouTube sai com som, se o arquivo junta certo e quanto demora o "juntando" em gravação longa. Microfone + som interno juntos ainda não existe.

## Desempenho (23/12 noite) — ver docs/relatorios-area/2026-12-23-plataforma-desempenho-abertura.md
- Propostas A (sw.js cache primeiro para arquivo com ?v=), B (modelos da colagem/álbum sob demanda), C (assistente depois da abertura): esperam o "sim" do dono.
- Laços permanentes: 3d.html, telas.html, motion.html, motions.html; bw-livre.js (alças 30×/s). Editor de vídeo/controle: pedir ao projeto do EDITOR.
- 24/12 00h: propostas A (sw.js) e C (assistente depois da abertura) FEITAS; B feita pela causa real (o grão das 8 fotos de exemplo da colagem, não os modelos de Natal). Falta medir o Álbum 3D (2,8 s) do mesmo jeito.
- Referências com `?v=` DENTRO de arquivos .js (layout.js → bw-agente.js?v=38 etc.) não são subidas pelo fechar.py: com o sw novo ficam no máximo uma abertura atrasadas. Melhorar o fechar.py para subir também essas.
- Play: link do vídeo recebido (docs/app-android/PLAY-DECLARACAO-GRAVADOR-DE-TELA.md). Próximo passo: levar o gravador para a versão da loja e preencher o formulário — parar antes de enviar e pedir o "sim". Som interno ainda sem prova com mídia tocando.

## Google Play — gravador de tela na versão da loja (24/12 00h30) — PARADO ANTES DE ENVIAR
- .aab 1.0.333 (run 333, com o gravador e as permissões de serviço em primeiro plano) carregado no teste fechado Alpha como lançamento 7, 100%, notas pt-BR, GUARDADO.
- Declaração "Autorizações do serviço em primeiro plano" preenchida e GUARDADA: projeção de multimédia + microfone ("Entrada de áudio em segundo plano"), as duas com o link
  do vídeo do dono (youtube.com/shorts/W2kJ1PjESJQ). Risco: o vídeo não mostra o microfone em uso — o Google pode pedir outro para essa parte.
- FALTA: "Enviar para revisão" na Vista geral da publicação → só com o "sim" claro do dono (ele escreveu "publique a atualização para todos" logo depois de aprovar o desempenho; ficou ambíguo).
- A 1.0.320 foi publicada para os testadores em 23/12. App do PC continua em 1.9.96 (fechamento do dia pendente).
- Receita: as notas precisam de quebra de linha (`<pt-BR>` ENTER texto ENTER `</pt-BR>`), senão "etiqueta não fechada"; campo de link que não aceita o clique por ref → rolar até ele e clicar pela posição.

- 24/12 00h40 (dono: "sim"): 1.0.333 + declaração do gravador de tela ENVIADAS para revisão no teste fechado Alpha — "Alterações em revisão" (verificações rápidas passaram). Conferir a resposta do Google; se pedirem vídeo do microfone, gravar um curto com o microfone marcado.

## Revisão do celular (24/12 madrugada, dia da divulgação)
- PEDIDO AO PROJETO DO EDITOR: em tela de 360 px a barra de cima do editor de vídeo passa da largura e o EXPORTAR sai pela direita (mesmo defeito consertado no Motion em mo-app.css: `.va-topo{min-width:0}` + botão menor até 380 px). No iPhone instalado, conferir se o topo fixo do editor soma os 12 px da faixa (--bw-ios-topo).
- teste_colagem_celular: a espera pelo seletor de arquivos (linha do "＋ da foto", PC) falha de vez em quando (≈1 em 6) desde 23/12 à noite — o campo é refeito no instante do clique. Achar o redesenho atrasado.
- Fileiras de modelos (álbum 3D, criador, colagem) aparecem como "fora da tela" na varredura: são carrosséis; conferir no aparelho se arrastam bem.

- **Google Play — PRODUÇÃO travada pelo Google (24/12/2026, dono: "publique para todos até o Google Play"):** a faixa de produção diz "Ainda não tem acesso à produção". Exigência do Google:
  pelo menos 12 testadores PARTICIPANDO do teste fechado (hoje 10) durante pelo menos 14 dias seguidos, e só então "Candidatar-se à produção" (formulário + análise). Falta: o dono conseguir
  mais 2 testadores que aceitem o convite e instalem; depois dos 14 dias, a candidatura (com o "sim" dele). Até lá o público usa o site (instalável) e os testadores a 1.0.333 do teste fechado.
- **iPhone — conferir no aparelho (24/12):** a Foto colagem abriu sem código (tela preta) depois do sw.js novo; correção publicada (regra 447) sem Safari para provar. Se repetir, pedir o 🩺.

- **Abertura com mídia guardada (24/12):** Telas em movimento ainda abre cada mídia guardada antes de montar (+0,6 s com 18 fotos de 12 MP; pode pesar ao TOCAR cenas com foto inteira) — mesma receita da regra 450 se o dono sentir. Editor de fotos, Motion, 3D, Reels, Criador, Press kit e Gravador não foram medidos com mídia guardada (pela leitura só leem listas na abertura). Pedido ao projeto do Editor de vídeo: medir a abertura com projeto e mídias guardados.
- (24/12 18:45) GOOGLE PLAY — o painel marca CUMPRIDO "12 testadores a participar". Falta o Google contar 14 dias seguidos com pelo menos 12 (por volta de 07/01/2027 se ninguém sair); depois, a candidatura com o "sim" do dono. A lista tem 31 e-mails (25/12).
- [ ] (27/12 23h25) .aab 1.0.356 ENVIADO ao teste fechado Alpha (lançamento 11, 100%, SHA-256 17af24b6…): conferir a aprovação do Google. PC 2.0.1 publicado (pacote + BW-Setup.exe).
- [ ] (26/12 16h24) .aab 1.0.349 ENVIADO ao teste fechado Alpha (lançamento 10, 100%, SHA-256 71a7a041…), "Alterações em revisão". APROVADA 26/12 16h49, no ar para os testadores. Falta, num Android de verdade: EXPORTAR no editor de fotos deve gravar em Pictures/Brightway. PC: pacote + BW-Setup.exe no fechamento do dia (editor de fotos com EXPORTAR).
- [x] (25/12 23h40) .aab 1.0.348 ENVIADO ao teste fechado Alpha (100%), "Alterações em revisão", verificações rápidas ainda rodando no envio: conferir a aprovação do Google. 26/12: APROVADA pelo Google, no ar para os testadores.
- [ ] (25/12) APP DO PC 1.9.99 (pacote + BW-Setup.exe) publicado: dono atualizar e conferir a abertura.
- (24/12, dono: "atualize para eles a melhor versão do app") .aab 1.0.339 (run 339) ENVIADO ao teste fechado Alpha (lançamento 8, 100%): APROVADO pelo Google em 24/12, 19h21 (conferido em 25/12): "Disponível para testadores selecionados".
