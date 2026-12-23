# App Android (Capacitor, Java nativo, APK, Google Play)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

O app Android é Capacitor e abre o site no ar (com cópia sem internet). Peças nativas em Java resolvem o que o WebView não faz (voltar, voz, sessão, cópia de vídeo, galeria). O .apk é montado pelo GitHub Actions (aqui não há SDK). Google Play: teste fechado com testadores antes da produção.

**Arquivos principais:** docs/app-android/, .github/workflows/android.yml, assets/bw-android.js, downloads/BW-Android.apk

## Regras e erros já vividos nesta área (13)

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
430. (EDITOR DE VÍDEO, 22/12, 🩺 Android: banco do editor apagado 2× depois de o app cair no render) no app Android o IndexedDB pode sumir INTEIRO depois de uma queda (o localStorage fica) e o armazenamento protegido é recusado: mídia importada no celular vai para o COFRE (OPFS, fora do banco) com uma ficha .json; ao abrir, ficha sem arquivo lê do cofre e banco vazio é refeito do cofre. Take cuja mídia falta NUNCA é tirado do projeto: vira marcador "sem arquivo" com 🔗 RELIGAR (pelo nome ou um por um). Render acima de Full HD no celular pergunta antes. O teste apaga o banco e confere (teste_video_queda).
432. (22/12/2026, auditoria de segurança) **LOGIN, ROTINAS E PRIVACIDADE.** (a) Edge Function chamada pelo pg_cron só roda com chave que NASCE e FICA no Vault do banco
  (conferida por função só do service_role): ninguém digita segredo; sem chave = 401 antes de ler qualquer dado, e a resposta nunca traz e-mail nem conta.
  (b) Ligar "Confirm email" no Supabase só DEPOIS de a tela de login saber mostrar "abra o e-mail" e reenviar. (c) App Android: sessão e chaves (Local Storage do
  WebView) fora do backup do Google; projetos (IndexedDB) continuam. (d) Empresa nova que recebe dado de usuário = entra na privacidade.html na MESMA entrega
  (a Anthropic ficou 11 dias sem aparecer). Susto: `docs/PLANO-INCIDENTE.md`.
440. (23/12/2026, dono no app Android: take do iPhone virava e desvirava na linha do tempo e saía de cabeça para baixo no arquivo, com o 🩺 dizendo "em pé") **WEBGL × ImageBitmap: O `UNPACK_FLIP_Y`
  É IGNORADO.** Quadro do motor (ImageBitmap) em `texImage2D` entra virado na vertical; `<video>`, foto e canvas entram certos — por isso o mesmo take vira parado e desvira tocando. (a) Todo
  `texImage2D` de fonte externa no editor passa por `semBitmap()` (bw-cor, bw-cor-nos, bw-chroma). (b) Imagem errada só num take: olhar primeiro o que ele TEM de diferente (cor, chroma, máscara),
  antes de culpar o arquivo, o codec ou o aparelho; o 🩺 agora escreve isso na linha do take. (c) Teste de cor, efeito ou máscara usa take SEM simetria e confere a posição parado, tocando e no
  ARQUIVO. A v139 (regra 434) mexeu na conferência do motor, que não era a causa. Teste: `teste_video_cor_virada.py`.

## Pendências abertas (16)

- [ ] (23/12) GRAVADOR DE TELA (Marketing → GRAVADOR DE TELA): dono gravar no PC pelo Chrome (tela inteira + "Compartilhar áudio" + microfone externo), conferir o som do computador e o do microfone no arquivo; no celular, gravar o áudio. FALTA: gravador de tela DENTRO do app Android (parte nativa + declaração no Google Play, precisa do "sim") e aparecer no BW Hub Pro como app.
- [ ] (23/12) FECHAMENTO DO DIA: levar a v140 do editor (e o que mais for aprovado hoje) no .aab dos testadores do Play e no pacote + BW-Setup.exe do PC.
- [ ] (16/12 09:30) SOM COMO RELÓGIO: dono fechar e abrir o app Android (versão 121), dar PLAY pelas emendas com 🩺 e mandar o relatório (linha "Som como relógio"); dizer se o som nas emendas ficou liso. Se piorar: ⋯ não tem botão ainda — avisar o Claude (desliga por ui_ve_somrel).
- [ ] (16/12) EDITOR NO CELULAR: dono escolher por onde seguir no plano do ESTUDO-EDITORES-ABERTOS (B player por arquivo · C som agendado · D prévia pelo motor na cópia leve · E prévia nativa no app Android); antes, mandar o 🩺 da v120 (agora com PLACAR).
- [ ] (11/12) APP ANDROID: instalar o .apk novo (pode pedir login 1 vez) e, na próxima atualização, conferir que continua logado.
- [ ] (11/12 16:30) GOOGLE PLAY — configuração do app 11/11 CONCLUÍDA (ficha com as 10 imagens e marcação de IA, login do revisor, Público-alvo 18+ com bloqueio de menores, Segurança dos dados enviada). Conta de revisor brightwayhubpro+revisor@gmail.com criada pelo dono e deixada PRO sem prazo (bw_planos, obs 'revisor Google Play'). Faixa Testes fechados - Alpha com Brasil e lista Testadores BW (22); versão 1.0.219 (.aab) ENVIADA PARA REVISÃO em 11/12 16:45 (até 7 dias). 18/12 21:30: APROVADO e no ar para testadores desde 11/12 17:12 (Alpha, 1.0.219, Brasil, lista Testadores BW 22), mas 0 testadores participando — o Google não avisa ninguém. Falta: dono mandar o link de adesão (play.google.com/apps/testing/com.bwaudiovisual.bw) aos 22; 12 aceitarem e instalarem; 14 dias com eles; 23/12 00:15: .aab 1.0.309 (run 309) ENVIADO PARA REVISÃO no Alpha; 22/12 19:31: 1.0.306 APROVADO e no ar; lista com 27; 19/12 10:55: .aab 1.0.289 (run 289) ENVIADO PARA REVISÃO no Alpha, notas pt-BR (dono: 'faça isso'); lista agora com 24; depois Candidatar-se à produção.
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
- [ ] (22/12, Claude · EDITOR) APP ANDROID (.apk), da PLATAFORMA: no onRenderProcessGone (BwClient.java), antes do recreate(), guardar o motivo da queda (detail.didCrash() e detail.rendererPriorityAtExit(); falta de memória = didCrash false) e entregar à página (ex.: localStorage via evaluateJavascript na volta, chave ui_ve_queda_nativa) para o 🩺 do editor dizer se foi memória ou falha. Pedido vindo do 🩺 de 22/12 (render 4K no Android, banco do editor apagado de novo).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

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
- 19/12/2026 10:51 · Claude: Claude (dono: 'é possível enviar a versão atualizada… faça isso'): Google Play — .aab 1.0.289 (artefato do run 289) levado direto do GitHub para o Play Console pelo navegador (link assinado → fetch na página → deflate-raw → input do .aab), notas pt-BR, enviado para revisão no teste fechado Alpha (aviso só de arquivo de desocultação, normal). Lista Testadores BW: +2 (24); 3 e-mails recusados pelo Google (sem conta Google).
- 22/12/2026 16:13 · Claude: Claude (dono: 'Sim'): SEGURANÇA (auditoria do relatório da Muse) — rotina dos avisos por e-mail só roda com chave guardada no Vault do banco, resposta sem dado de ninguém e teste limitado a 3 por dia; CONFIRMAÇÃO DE E-MAIL na conta nova, com MANDAR DE NOVO na tela de login; app Android sem a sessão e as chaves de IA no backup do Google; privacidade com todas as empresas que recebem dados (Anthropic faltava) e aviso de incidente; docs/PLANO-INCIDENTE.md. NÃO provado: backup do Android no aparelho.
- 22/12/2026 18:54 · Claude: Claude (dono: 'publica para os testadores no play store'): Google Play — .aab 1.0.306 (artefato do run 306) levado direto do GitHub para o Play Console pelo navegador do app, notas pt-BR, enviado para revisão no teste fechado Alpha, 100% dos testadores (só o aviso normal do arquivo de desocultação). O 1.0.289 continua no ar até a aprovação.
- 23/12/2026 00:15 · Claude: Claude (regra do dono: site, Android e PC juntos): Google Play — .aab 1.0.309 (artefato do run 309) levado do GitHub para o Play Console pelo navegador do app, notas pt-BR, enviado para revisão no teste fechado Alpha, 100% dos testadores (só o aviso normal do arquivo de desocultação). O 1.0.306 continua no ar até a aprovação.
- 23/12/2026 02:27 · Claude: Claude (dono: 'faça tudo'): APP ANDROID — o BW passa a aparecer no 'Abrir com' e no 'Compartilhar' de PDF e abre o arquivo direto no leitor (BwAbrir.java novo, filtros no manifesto; a página busca o arquivo em pedaços e a cópia temporária é apagada). Só chega aos aparelhos com a versão nova do app. NÃO provado: aparelho real (aqui só a montagem e a ponte imitada).
- 23/12/2026 02:31 · Claude: Claude (dono: 'gravar a tela e seu áudio interno ou externo… faça tudo'): GRAVADOR DE TELA novo (Marketing → GRAVADOR DE TELA; gravador.html, gravador.js) — no computador grava a tela + som do computador + microfone (do aparelho ou externo, à escolha) num arquivo só, com pausar, prévia, baixar e compartilhar; no celular a página não consegue filmar a tela (o navegador não deixa): grava o áudio do microfone e ensina o gravador do aparelho. Tudo no aparelho. teste_gravador novo (arquivo conferido com ffprobe). NÃO provado: Chrome de verdade com o som do computador; app do PC; gravador de tela dentro do app Android ficou de fora (precisa de parte nativa e de declaração no Google Play).
