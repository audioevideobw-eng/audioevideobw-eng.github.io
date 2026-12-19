# App Android (Capacitor, Java nativo, APK, Google Play)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

O app Android é Capacitor e abre o site no ar (com cópia sem internet). Peças nativas em Java resolvem o que o WebView não faz (voltar, voz, sessão, cópia de vídeo, galeria). O .apk é montado pelo GitHub Actions (aqui não há SDK). Google Play: teste fechado com testadores antes da produção.

**Arquivos principais:** docs/app-android/, .github/workflows/android.yml, assets/bw-android.js, downloads/BW-Android.apk

## Regras e erros já vividos nesta área (10)

219. APP ANDROID (Capacitor, docs/app-android; decisão do dono 24/11 — iPhone fica como PWA): o app só ABRE o site no ar (server.url), nada do site é
     copiado para dentro dele; o .apk é montado pelo GitHub Actions (.github/workflows/android.yml → downloads/BW-Android.apk + android-versao.json),
     porque aqui a rede recusa o SDK do Android e o Gradle. Dentro do app (user agent "BW-Android") o modos.js carrega assets/bw-android.js:
     some .so-web e o login Google (o Google recusa login em WebView — no app é e-mail e senha) e <a download> com blob:/data: vira arquivo gravado
     em pedaços no cache + COMPARTILHAR do Android (o WebView não baixa blob sozinho). Sem os segredos BW_KEYSTORE_B64/BW_KEYSTORE_SENHA o .apk sai
     com a chave de teste de cada máquina: para atualizar é preciso desinstalar antes (auto: docs/testes/teste_android.py, Capacitor simulado).
     SEM INTERNET (24/11): o build roda docs/app-android/montar-offline.py (site + 18 bibliotecas de CDN em assets/offline, mapa cdn.json) e a
     BwClient.java entrega essa cópia SÓ quando o celular está sem rede (mesmo endereço → mesmos dados do aparelho; página recebe o código do
     Capacitor por reflexão do jsInjector; sw.js = 404). O app é refeito a cada mudança do site (*.html, assets/**, icons/**).
227. APP ANDROID — VOLTAR E ROLAGEM (dono, 24/11: "rolagem e navegação muito bugadas"): o Capacitor SEM o plugin App não trata o botão/gesto
     voltar — ele FECHAVA o app. MainActivity tem OnBackPressedCallback: 1) BWAndroid.voltar() (bw-android.js) manda Esc para a página e diz se algo
     aberto por cima (camada fixa ≥ 12% da tela, dialog, classe do <html>) mudou; 2) senão webView.goBack(); 3) na 1ª página, moveTaskToBack (não mata o
     app). WebView com setOverScrollMode(NEVER) (sem o "esticar" das pontas no Android 12+) e setTextZoom(100) (a letra grande do sistema estourava a
     largura). Mudança nativa só chega com o .apk novo (o workflow monta sozinho); a do bw-android.js chega pelo site (subir ?v= no modos.js).
     Teste: docs/testes/teste_android.py (menu e folha do editor fecham no voltar; sem nada aberto passa a vez).
244. FOTO HEIC DO IPHONE fora do Safari (Chrome, Edge, app Android/WebView): assets/bw-heic.js (BWHeic) converte para JPEG NO APARELHO — só quando o
     navegador não abre sozinho (testa com <img>), com a biblioteca heic-to 1.6.7 (libheif 1.23.7, LGPL, sem alteração) baixada SÓ na 1ª foto HEIC, versão
     fixa + selo de integridade; o arquivo fica guardado já convertido (reabrir não converte de novo). Ferramenta nova que recebe foto = carregar bw-heic.js
     e chamar BWHeic.converterSePreciso (vídeo, fotos, Telas e Álbum já chamam). Teste com HEIC DE VERDADE feito por pillow-heif (bytes aleatórios
     com nome .heic só provam o "não abre") (auto: teste_heic_android.py).
245. APP ANDROID (WebView): (a) o WebView MOSTRA webkitSpeechRecognition mas não tem o serviço — usar derrubava a página; modos.js apaga
     SpeechRecognition/webkitSpeechRecognition no app ANTES de qualquer ferramenta olhar (todas caem na gravação + transcrição, o caminho do iPhone
     instalado). (b) Página que cai (falta de memória, recurso que o WebView não tem) FECHAVA O APP: o Capacitor devolve false em onRenderProcessGone →
     BwClient devolve true e recria a Activity. (c) O WebView não tem window.speechSynthesis: a voz do Android entra por BWFalaNativa (BwFala.java,
     TextToSpeech, com <queries> TTS_SERVICE no manifesto) e bw-android.js monta por cima um speechSynthesis igual ao do navegador (vozes com o nome do
     Android: x-ptd = masculina). addJavascriptInterface só vale na página carregada DEPOIS → a 1ª página é aberta de novo no load(). Mudança em Java só
     chega com o .apk novo — conferir o build do GitHub Actions (aqui não há SDK). Teste: navegador com speechSynthesis apagado + BWFalaNativa simulada.
386. APP ANDROID PEDIA LOGIN A CADA ATUALIZAÇÃO (dono, 11/12): o localStorage do WebView grava no disco com atraso e a atualização encerra o processo —
     a última chave de sessão (o Supabase troca o refresh token e recusa o velho) se perdia. Sessão do login no app vai também para o cofre nativo
     (BwCofre.java, SharedPreferences com commit(), só chaves "sb-", só com a janela no próprio site) pelo storage do createClient único (bw-sync.js
     cofreSessao: lê o cofre primeiro, grava nos dois, signOut apaga dos dois). Dado que não pode se perder num app que mata o processo não confia só no localStorage do WebView.
420. IMAGEM VIRADA PELO APARELHO (17/12, dono no app Android, com o vídeo exportado: takes do WhatsApp e da câmera saíam de CABEÇA PARA BAIXO e espelhados no render, e "viravam" parados
     na prévia): em alguns Android o quadro do decodificador da placa sai VIRADO NA VERTICAL ao ser convertido (createImageBitmap com redução / drawImage). Virada na vertical NÃO é giro de 180° —
     a conferência de 13/12 (regra 395) só testava giros e não via. Duas redes: (a) no motor (ve-motor-worker.js conferirVirado), o 1º quadro com imagem de cada mídia é comparado com os PIXELS
     LIDOS direto (VideoFrame.copyTo, plano Y) e cada jeito de converter que sair virado passa a ser desvirado (e o quadro deixa de ir inteiro para a página); (b) onde o aparelho não deixa ler os
     pixels, a conferência da página (quadro do motor × <video>) testa as 8 posições (4 giros × virado) e o girarQ desvira. Só age com prova; anota no 🩺. Quem compara imagem para achar
     orientação testa SEMPRE giro E espelho; imagem de teste sem simetria e com LUMA diferente em cada parte (vermelho e verde têm a mesma luma: o teste não via nada)
     (auto: docs/testes/teste_video_virado.py, com o defeito imitado dentro do Worker).
327. trabalho pesado de mídia no app Android vai para o lado NATIVO (interface JS simples: novo/pedaco/fazer/estado/ler/limpar, ids criados no app, arquivos no cache) e a página sempre tem o plano B; no navegador do celular, trabalho pesado só em tela de espera com PULAR, nunca junto com a edição.
340. arquivo pronto vai para onde a pessoa procura (galeria) SEM tirar a tela de salvar/compartilhar; no app Android isso é peça nativa (MediaStore com IS_PENDING, temporário no cache apagado no fim), no navegador é download automático UMA vez, e app antigo sem a peça não faz nada sozinho (o link de baixar abriria o compartilhar).
381. trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
384. arquivo grande que o navegador do app precisa enviar a um site (Play) pode ir sem passar pelo PC do dono — busca na própria página e arraste simulado; zip do artefato do GitHub abre no navegador sem biblioteca.

## Pendências abertas (13)

- [ ] (16/12 09:30) SOM COMO RELÓGIO: dono fechar e abrir o app Android (versão 121), dar PLAY pelas emendas com 🩺 e mandar o relatório (linha "Som como relógio"); dizer se o som nas emendas ficou liso. Se piorar: ⋯ não tem botão ainda — avisar o Claude (desliga por ui_ve_somrel).
- [ ] (16/12) EDITOR NO CELULAR: dono escolher por onde seguir no plano do ESTUDO-EDITORES-ABERTOS (B player por arquivo · C som agendado · D prévia pelo motor na cópia leve · E prévia nativa no app Android); antes, mandar o 🩺 da v120 (agora com PLACAR).
- [ ] (11/12) APP ANDROID: instalar o .apk novo (pode pedir login 1 vez) e, na próxima atualização, conferir que continua logado.
- [ ] (11/12 16:30) GOOGLE PLAY — configuração do app 11/11 CONCLUÍDA (ficha com as 10 imagens e marcação de IA, login do revisor, Público-alvo 18+ com bloqueio de menores, Segurança dos dados enviada). Conta de revisor brightwayhubpro+revisor@gmail.com criada pelo dono e deixada PRO sem prazo (bw_planos, obs 'revisor Google Play'). Faixa Testes fechados - Alpha com Brasil e lista Testadores BW (22); versão 1.0.219 (.aab) ENVIADA PARA REVISÃO em 11/12 16:45 (até 7 dias). Falta: quando aprovar, avisar os testadores a aceitar o convite e instalar (12 no mínimo por 14 dias) e depois pedir acesso à produção.
- [ ] (04/12 12:10) GALERIA: instalar o .apk novo (Downloads) e exportar um vídeo — conferir "✓ salvo na galeria" e o arquivo em Galeria → Brightway (pasta Movies/Brightway). iPhone continua pelo Salvar vídeo.
- [ ] (04/12 00:05, dono: "deixe anotado, amanhã continuamos") RETOMAR: (1) ler os 🩺 do app Android novo (cópia nativa: tempo por take, se o play engasga enquanto ela roda → se sim, fazer a cópia esperar o play) e do Safari/Chrome na v86 (tela PREPARANDO OS TAKES); (2) conferir se o apagão na emenda sumiu (v85); (3) iPhone: quadros de 60–100 ms o tempo todo no play (custo de desenho, ainda não investigado); (4) atrasados: manual, pacote do app do PC e .exe com as mudanças de 03–04/12.
- [ ] (04/12) APP ANDROID: instalar o .apk novo (Downloads), importar takes 4K/HEVC no editor de vídeo e ver o ícone ⚡ % no canto; dar play e mandar o 🩺 (as notas da cópia dizem "feita pelo Android em N s" ou o motivo). Safari/Chrome do celular (versão 86): importar e ver a tela PREPARANDO OS TAKES.
- [ ] (28/11) APP ANDROID: instalar o .apk novo (Downloads → App BW para Android), abrir o editor de vídeo com as fotos .HEIC e tocar no robô do
      assistente (deve pedir o microfone, gravar e responder FALANDO); dizer se ainda fecha.
- [ ] (01/12) GOOGLE PLAY: conta PESSOAL "BW Hub Pro" CRIADA e paga (ID 8207743777271864892, brightwayhubpro@gmail.com). Feitos (01/12 10:21): NÃO COMERCIANTE (público vê só nome,
      e-mail e país; mudar quando houver assinatura) e documento enviado (Google validando, dias). Falta o dono: entrar no app Play Console num Android de verdade e, depois, validar o telefone. Aí o Claude cria o app
      (com.bwaudiovisual.bw, chave do BW), ficha da loja e o teste fechado (12 testadores, 14 dias). 01/12 10:27: dono já tem as 12 pessoas — falta mandar os e-mails Gmail delas (só na conversa, NUNCA no repositório).
- [ ] (24/11) APP ANDROID: dono abrir audioevideobw-eng.github.io/baixar no Android, tocar em BAIXAR O APP ANDROID (.APK), permitir a instalação, entrar
      com e-mail e senha e testar: editor de vídeo (importar, exportar → compartilhar), câmera/microfone (Tio Cláudio), editor de fotos. Para as
      atualizações instalarem por cima sem desinstalar: cadastrar a chave de assinatura (Claude gera e explica — 2 segredos no GitHub).
- [ ] (17/11) MOBILE: conferir se o Instagram aceita o vídeo feito no celular; decidir sobre app de loja (App Store/Google Play).
- [ ] (17/12, Claude · EDITOR) NARRAÇÃO da v125: conferir o microfone no app Android (.apk: RECORD_AUDIO + liberar na WebView) e no app do PC (permissão de mídia do Electron) — é da PLATAFORMA. No navegador funciona.
- [ ] (18/12, Claude · EDITOR) APP ANDROID (.apk), da PLATAFORMA: quando a WebView cai por falta de memória (onRenderProcessGone) o app fecha inteiro. Tratar onRenderProcessGone → retornar true e recarregar a página (o editor reabre o projeto guardado e avisa a queda). Pedido vindo do 🩺 de 18/12 (render no Android).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 11/12/2026 14:05 · Claude (dono: "temos que providenciar um domínio e o app android" → "faça o necessário"): DOMÍNIO bwhubpro.com.br registrado pelo dono no Registro.br (CNPJ da BW, até 11/12/2028).
  FASE 1 (sem mudar nada para o usuário): zona DNS em modo avançado com 4 A (185.199.108–111.153), 4 AAAA (2606:50c0:8000–8003::153) e CNAME www → audioevideobw-eng.github.io;
  funções bw-ia, bw-ia-imagem, bw-ia-video e bw-avisos republicadas aceitando os dois endereços (ORIGENS_OK; SHA conferido antes/depois: 6d400735, a584f215, 0b0a4902, 626377a8; ping no ar ok);
  Supabase → URL Configuration ganhou https://bwhubpro.com.br/**; app Android aceita os dois endereços (allowNavigation + BwClient; .apk montado pelo GitHub). O arquivo CNAME do
  repositório NÃO foi criado: a virada (fase 2) só depois de o app do PC (motor/app.mjs SITE único → aceitar os dois) e o Android novo estarem nos aparelhos.
  Regra 381: trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do
  Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
- 11/12/2026 16:10 · Claude (dono: "começar pelo google play" / "faça"): Play Console — app BW Hub Pro criado (pacote com.bwaudiovisual.bw); política de privacidade, sem anúncios, apps governo/financeiras/saúde = não, classificação IARC concluída, categoria Atividade Comercial e contato, nome e descrições da ficha e segurança dos dados (nome, e-mail, IDs, financeiro, fotos/vídeos opcionais, voz temporária, calendário, arquivos, conteúdo do usuário; nada compartilhado; HTTPS; exclusão em privacidade.html#excluir, que já cita BW Hub Pro). Nenhum arquivo do site mudou.
- 11/12/2026 16:30 · Claude (dono: "ajude"): Play Console — imagens da ficha enviadas pelo navegador (arraste simulado com os PNGs do site), marcação de IA (ícone, destaque, tela-01/05/07), detalhes de login do revisor (dono pôs a senha), Público-alvo 18+ com bloqueio de menores e Segurança dos dados refeita e enviada (as respostas de antes não tinham ficado salvas). Configuração do app concluída. Nenhum arquivo do site mudou.
- 11/12/2026 16:45 · Claude (dono: "pode sim" / "sim"): Play — .aab 1.0.219 levado do artefato do GitHub direto para o Play Console (link assinado pedido pela API do GitHub → fetch na página do Play → descompactado com DecompressionStream deflate-raw → arraste simulado), notas da versão pt-BR, declaração de ID de publicidade = Não (travava o envio), 13 alterações enviadas para revisão. Regra 384: arquivo grande que o navegador do app precisa enviar a um site (Play) pode ir sem passar pelo PC do dono — busca na própria página e arraste simulado; zip do artefato do GitHub abre no navegador sem biblioteca.
- 16/12/2026 00:10 · Claude (dono: "melhore o sistema de diagnóstico e faça um comparativo profundo e técnico… tem app com código livre para nos basearmos"): (1) 🩺 com PLACAR no alto (players máx/média/de vídeo, erros por origem, mediana e 95% de achar quadro por tipo de player, tela parada em uso × app parado sem toque, tarefas longas, memória, LEITURA AUTOMÁTICA) e reconhece o app .apk. (2) Código lido do OpenCut classic, WebAV, Omniclip e Mediabunny + docs do Media3 CompositionPlayer → docs/ESTUDO-EDITORES-ABERTOS-2026-12-15.md: quem funciona bem usa 1 decodificador por ARQUIVO (ou por camada), som agendado no WebAudio separado do vídeo, pedido de pulo velho descartado e fila curta. Plano B–E no estudo (nada de B–E feito ainda). teste_video_diag 0 falhas. ve-diag v13, sw v482.
  PENTE FINO 410: relatório de diagnóstico traz os AGREGADOS prontos no alto (máximos, medianas, contagem por origem) — contar à mão no texto cortado em partes esconde a causa; "tela parada" separa em uso × app ocioso sem toque.
- 16/12/2026 01:00 · Claude (dono, teste no app Android: "áudio selecionado sem opções de ajuste… faltam os ajustes mais comuns no menu abaixo da linha do tempo, nem keyframes para áudio, opacidade… take selecionado → índice de ajustes → exposição, nitidez, cor, e cada clique abre a ferramenta" + "novo projeto vai direto ao editor; quero uma aba de configurações: nome, formato e, no PC, onde salvar o cache e o render; Meus projetos fica vazio"): EDITOR DE VÍDEO no celular — (1) FAIXA EM NÍVEIS: take de vídeo/foto → Dividir · Volume · AJUSTAR (exposição, contraste, realces, sombras, brancos, pretos, brilho, temperatura, matiz, saturação, vibração, nitidez, desbotar, vinheta) · Opacidade · Tamanho e posição (tamanho, giro, ↔, ↕) · …; take de ÁUDIO → Volume, Entrada suave, Saída suave, Mudo, Velocidade, Limpar e tratar. Tocar num ajuste abre a BARRA DE UM AJUSTE logo acima da faixa (prévia e linha do tempo à vista): régua, valor, ↺ e ✓; ◆ grava ponto na agulha para VOLUME (novo: c.kf.vol, vale no play, no som como relógio e no arquivo), opacidade, tamanho, giro e posição. (2) ＋ NOVO PROJETO abre a CONFIGURAÇÃO: nome, formato e, no PC, pasta do cache e dos vídeos prontos; ✓ CRIAR PROJETO; projeto vazio já fica guardado e aparece em PROJETOS com o nome escolhido; MÍDIA também passa pela configuração. Testes: teste_video_rapido (novo), projetos, padroes, app (ajustados), video, mudo_excluir, keyframes, somrel, controle, layout 0 falhas; vigia ✅. NÃO feito: keyframe nos ajustes de cor; pastas são do computador (não por projeto); controle.html sem a faixa nova; nada provado em aparelho real. video-editor v122, ve-app v29 (css v18), sw v484.
  PENTE FINO 412: no celular, ajuste de um número só (volume, exposição, opacidade…) NÃO abre folha: abre uma barra de UMA régua colada na faixa, com a prévia à vista; a faixa é um índice em níveis (raiz → grupo → ajuste) e a folha fica para o que tem vários campos. Ajuste novo do take entra na API única (rapInfo/rapSet/rapKf do video-editor) — a casca do app não escreve no take. 413: criar algo que tem NOME (projeto) sempre passa por uma tela de configuração curta com o nome já preenchido e selecionado; o item é gravado na hora (mesmo vazio), senão a lista fica vazia. Mudou o fluxo de um botão: procurar todos os testes que clicam nele (regra 193 — aqui projetos e padroes).
- 17/12/2026 11:30 · Claude (dono testou o app Android v123 e mandou 2 diagnósticos 🩺 + o vídeo exportado: "arquivos invertidos — às vezes vai virando no play e volta; no render sai invertido"):
  (1) IMAGEM VIRADA: no vídeo, os takes do WhatsApp (480×864) e da câmera do Android saíram virados na vertical; o take de 784×1024 e os do iPhone, certos. O motor agora confere o 1º quadro de
  cada mídia contra os pixels lidos direto e desvira; a conferência da página passou a testar também as posições viradas. (2) RENDER LENTO: o decodificador recomeçava 153× por render (quadros já
  prontos jogados fora) — corrigido (no teste: 15 → 2 recomeços, 2677 → 985 quadros decodificados para 720). (3) 🩺 enviado com o resumo inteiro; (4) emenda para take 4K sem a conferência de pixel
  (488 ms); (5) takes da mesma camada sobrepostos por menos de 1 s encostam. Testes novos teste_video_virado e teste_video_render_wa. NÃO provado no aparelho: a causa da imagem virada é a hipótese
  que bate com o vídeo (só os takes decodificados pela placa e sem giro viraram); o 🩺 da v124 mostra "motor: … saía virado" se for isso. NÃO achado: por que o som separado (a1) ficou 0,45 s
  fora do take dele e como os takes se sobrepuseram (o dono precisa dizer o que fez antes). video-editor v124, ve-motor v10 (worker v8), ve-diag v15, sw v491. PENTE FINO 420–421.
- 13/12/2026 09:35 · Claude (dono: o usuário do vídeo de cabeça para baixo usa o APP ANDROID): no app o render lê a CÓPIA LEVE NATIVA (BwCopia.java, Media3 Transformer, que grava o
  giro do jeito dele) pelo motor — é o caminho coberto pela conferência de giro de hoje (quadro do motor × original na prévia). Reforço: quando o Android não abre o ORIGINAL
  (.MOV HEVC), a conferência usa a cópia leve tocada pelo navegador (o que a prévia mostra). Conserto é do site (não precisa de .apk novo). NÃO provado no aparelho: o 🩺 do
  usuário diria "motor: … saía girado N°". video-editor v112, sw v451.
