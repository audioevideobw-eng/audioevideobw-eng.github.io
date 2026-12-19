# Relatório de área — 2026-12-18 — BW Editor de vídeo — projeto à prova de queda (v133)

**Pedido do dono:** "Estava editando e no render ele simplesmente fechou e não guardou a memória de projeto… corrija o problema de projeto não salvar em caso de fechamento repentino, estude uma forma de backup de segurança automático." (app Android .apk)
**Commit:** (ver git log desta entrega) · **Versões:** video-editor v133, ve-diag v16, sw v501

## O que o 🩺 de 18/12 19:20 (Android 14, app .apk) mostrou
- A página caiu e recarregou sozinha (4098 s) com a tela travada (paradas de até 2,1 s seguidas) logo antes.
- Até **15 players abertos** ao mesmo tempo (5 de vídeo, 6 motores) e **11 erros de decodificação** nos players de apoio: o Android ficou sem decodificador/memória e a WebView morreu junto com o app.
- No 🩺 mandado 16 s depois de reabrir, a linha do tempo estava com **0 takes**.
- O registro do render (`__veEnc`) não vai para o 🩺, então não dá para saber em que etapa caiu — agora vai (ver abaixo).

## O que mudou
- `assets/video-editor.js`
  - **Nada é gravado antes de o projeto guardado terminar de abrir** (`PRONTO`). Antes, qualquer `guardar()` durante a abertura (que no Android leva vários segundos) gravava o projeto VAZIO por cima do "atual" — o caminho mais provável do projeto "sumido".
  - Gravação **numa transação só** ("atual" + "proj:<pid>" + cópia) com `durability: "strict"` (o aparelho confirma no disco).
  - **Salva na hora** antes do render e quando o app sai da frente (`visibilitychange` hidden, `pagehide`, `freeze`).
  - **Erro ao gravar não fica mais calado:** aviso (ex.: "Armazenamento cheio…") + nota `salvar` no 🩺.
  - **Cópias de segurança automáticas** (`bk:<pid>:<hora>` na loja "estado"): a cada 2 min de edição (só se mudou), antes de cada render, e antes de abrir um projeto que perderia takes por mídia sumida; ficam as 8 mais novas de cada projeto. Janela **PROJETOS › 🛟 CÓPIAS DE SEGURANÇA** lista e abre a cópia como projeto NOVO ("Nome (cópia dd/mm hh:mm)") — nunca por cima.
  - **Queda no render detectada:** marca `ui_ve_render_vivo` (localStorage, grava na hora) com a etapa do render; se o app reabrir com ela, aviso "O app fechou no render…" + nota `RENDER_CAIU` no 🩺 com etapa, takes e players abertos.
  - **Android fecha os players da prévia antes do render** (antes só o iPhone fazia).
  - `__video.salvo()`, `guardarAgora()`, `bkLista()`, `bkReg()` para testes e 🩺.
  - **2ª cópia FORA do banco** (depois de o dono contar que a lista de Projetos e a biblioteca de Mídia voltaram VAZIAS — o Android apagou/perdeu o IndexedDB do editor inteiro): a cada gravação o projeto aberto vai também para o localStorage (`ui_ve_seguro`, até 2,5 MB, só o projeto + nome/tamanho de cada mídia usada). Ao abrir, se o banco não tem esse projeto, ele volta para a lista e para as 🛟 cópias ("recuperado da 2ª cópia") e o 🩺 anota `BANCO_APAGADO`. Sem mídia nenhuma o projeto não abre pela metade: fica inteiro na lista e o aviso pede para importar os vídeos de novo — o MESMO arquivo (nome + tamanho) volta para o id antigo e os takes abrem no lugar. Excluir o projeto apaga também a 2ª cópia.
  - **Armazenamento protegido:** o editor agora pede `navigator.storage.persist()` (nunca pedia; sem isso o Chrome/Android pode apagar o banco inteiro quando falta espaço). O 🩺 mostra "Armazenamento protegido: sim/NÃO".
- `assets/ve-diag.js` — linhas novas "Armazenamento protegido…" e "Guardar o projeto: último há X s · N gravações · ⚠ ERRO…".
- `docs/testes/teste_video_queda.py` (novo).
- `docs/regras/PENTE-FINO.md` regra 417; `docs/PENDENCIAS.md` pedido à plataforma (abaixo).

## Testes
- teste_video_queda (novo, PC e Android): 0 falhas — banco apagado inteiro → projeto recuperado da 2ª cópia, importa o mesmo vídeo e os takes voltam; grava atual+projeto, grava na hora ao sair da frente, cópia "antes do render", marca some no fim do render, queda no render detectada e projeto volta com a última edição, mídia sumida deixa cópia, 🛟 abre a cópia como projeto novo.
- teste_video, teste_video_salvar, teste_video_movel, teste_video_render_android, teste_video_render_cai, teste_video_galeria: 0 falhas. Vigia ✅ (82 páginas).

## O que NÃO foi provado
- Não deu para reproduzir a queda real do app Android aqui (falta de memória da WebView). O conserto cobre os caminhos de perda; a causa exata da queda (etapa do render) aparece no próximo 🩺 pela nota RENDER_CAIU.
- O dono confirmou (19/12): depois da queda a lista de Projetos e a biblioteca de Mídia voltaram vazias — o banco inteiro sumiu. Não sei se foi corrupção do banco na queda ou limpeza de espaço do Android; o próximo 🩺 diz (BANCO_APAGADO + armazenamento protegido sim/não).
- As mídias em si continuam só no IndexedDB: se o banco sumir de novo, o projeto volta, mas os vídeos precisam ser importados outra vez (da galeria).
- Não testado em iPhone real nem no app Android real.

## Riscos / pontos para a plataforma olhar
- **Pedido para a plataforma (app Android):** tratar `onRenderProcessGone` na WebView (retornar true e recarregar a página) para o app não fechar inteiro quando a página cai por memória — o editor já reabre o projeto e avisa.
- Cópias ficam na mesma loja "estado" do IndexedDB `bw_video` (sem mudar a versão do banco); `projLista` só lê `proj:`, então a lista de projetos não muda. O backup local (`bw-backup-local.js`) já leva essa loja inteira.
- Players da prévia fechados no render do Android: render_android e render_cai passaram; se algum aparelho ficar mais lento para achar quadro no render, olhar aqui.
- sw.js: só o CACHE (v501), pelo fechar.py.

## Regras novas no PENTE FINO
- 417 — gravar só depois de abrir o guardado; gravação strict e na hora (sair da frente/antes do render); erro nunca calado; cópia antes de tirar takes ao abrir; nenhum player da prévia aberto no render do celular.

---
CONFERIDO PELA PLATAFORMA:
