# Google Play — declaração do gravador de tela (RASCUNHO, 23/12/2026) — NÃO ENVIADO

Só vale depois de: (1) o dono mandar o LINK do vídeo de demonstração (YouTube "não listado"); (2) o gravador entrar na versão da loja
(hoje ele só existe no REC BW (BETA), fora do Play); (3) o "sim" do dono para enviar para revisão.

## O que muda na versão da loja (ainda NÃO feito)
- Levar `BwTela.java`, `BwTelaServico.java` de `app/src/tela/` para `app/src/main/` e, no manifesto principal: `FOREGROUND_SERVICE`,
  `FOREGROUND_SERVICE_MEDIA_PROJECTION`, `FOREGROUND_SERVICE_MICROPHONE`, `RECORD_AUDIO`, `POST_NOTIFICATIONS` e o serviço `.BwTelaServico`
  com `android:foregroundServiceType="mediaProjection|microphone"`.
- O primeiro .aab com essas permissões faz o Play Console abrir o formulário "Serviços em primeiro plano". Sem preencher, a revisão recusa.

## Texto para o formulário (tipo: Media projection / Projeção de mídia)
**Tarefa:** Gravação de tela iniciada pelo usuário.
**Descrição (pt):** O usuário abre REC BW › TELA e toca em GRAVAR TELA. O Android mostra a pergunta dele de captura de tela; com o sim, o app
grava a tela (e, se o usuário marcar, o microfone ou o som que o aparelho está tocando) num vídeo MP4 salvo na galeria do próprio aparelho
(Movies/Minhas Gravações). Enquanto grava, fica o aviso permanente "BW está gravando a tela" com o botão PARAR. A gravação precisa continuar
com o app em segundo plano porque o objetivo é justamente gravar o usuário usando outras telas. Nada é enviado para servidor.
**Description (en):** User-initiated screen recording. The user taps "Record screen", accepts Android's screen-capture prompt, and the app records
the screen (optionally the microphone or device playback audio) to an MP4 saved in the device gallery. An ongoing notification with a STOP action
is shown the whole time. The service must keep running in the background because the user records while using other screens. No data leaves the device.
**Tipo microphone:** usado só quando o usuário marca o microfone ou o som do aparelho (o Android exige a permissão de áudio para as duas coisas).

## O vídeo de demonstração precisa mostrar
1. Abrir o app e ir em REC BW › TELA. 2. Tocar em GRAVAR TELA e aceitar a pergunta do Android. 3. O aviso "BW está gravando a tela" na barra.
4. Sair da página, usar outra tela. 5. Tocar em PARAR (no aviso ou na página). 6. O vídeo aparecendo na galeria.
O arquivo que o dono mandou em 23/12 (63 s) mostra 2, 4 e 5; conferir se o aviso e a galeria aparecem — se não, regravar curto com os 6 passos.

## Declaração de permissões / Segurança dos dados
- Áudio e tela: processados só no aparelho, não coletados nem compartilhados. Conferir a ficha "Segurança dos dados" antes de enviar.

## Link do vídeo de demonstração (dono, 23/12 23h31, YouTube não listado)
https://youtube.com/shorts/W2kJ1PjESJQ
(É o corte de 70 s da gravação de 22h28. Conferir se abre sem login antes de colar no formulário.)
