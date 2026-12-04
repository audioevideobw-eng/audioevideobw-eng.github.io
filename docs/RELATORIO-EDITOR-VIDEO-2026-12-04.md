# App BW Edição de Vídeo — relatório completo (18/11 a 04/12/2026)

Relatório para quem for manter, copiar ou refazer o editor de vídeo da Brightway. Reúne como ele nasceu, como funciona por dentro
(motor, cópias leves, play, render), as ferramentas, as automações, a parte de arquivos pesados, e — o mais importante — cada
erro achado nos diagnósticos reais, a causa e a solução. Cada item numerado como "regra NNN" está no PENTE FINO do `AGENTS.md`.

Situação em 04/12/2026 10:15: **versão 96** (`assets/video-editor.js?v=96`, `sw.js` CACHE `bw-mesa-v389`).
- **PC (Chrome/Edge/app BW)**: play e render bons; render de 40 s Full HD em ~24 s.
- **Android (app .apk)**: testado pelo dono em 04/12 — "tudo funcionou bem" (emendas sem espera, render pelas cópias em ~0,4× o tempo do vídeo, vídeo pronto vai para a galeria).
- **iPhone (app instalado pela tela de início)**: render funcionando; emendas com o relógio certo, mas a página ainda parava ~0,6 s ao entrar um take 4K sem cópia leve. Versão 96 ataca isso (ver §9.4) — **hipótese, a confirmar no próximo 🩺**.

---

## 1. O que é e onde fica

| Peça | Arquivo | Para que serve |
|---|---|---|
| Página | `video.html` (`?layout=classico` só para testes antigos) | Editor de vídeo (Marketing → Editor de vídeo; app BW VÍDEO no BW Hub Pro) |
| Editor (núcleo) | `assets/video-editor.js` (~3.160 linhas) | Biblioteca, linha do tempo, prévia, play, efeitos, exportar, projetos |
| Cara de app no celular | `assets/ve-app.js` + `ve-app.css` | Topo fino, agulha parada no meio, faixa de ferramentas, folhas |
| Motor fora da tela | `assets/ve-motor.js` + `ve-motor-worker.js` | Decodifica pela placa num Worker e entrega quadros prontos |
| Cópia leve (proxy) | `assets/bw-proxy.js` | Faz cópia H.264 720p no aparelho; lê o som do MP4/MOV pelo índice |
| Codificador / MP4 | `assets/reels-celular.js` (`BWReelsCelular.gerar`) | Codifica (WebCodecs) e monta o MP4 no aparelho |
| AVCHD | `assets/bw-avchd.js` | Lê .MTS de filmadora no lugar (sem copiar), ou junta os pedaços |
| Vídeo do iPhone | `assets/bw-video-iphone.js` | HEVC/HDR/ProRes → H.264 (no aparelho ou pelo FFmpeg do app do PC) |
| Foto do iPhone | `assets/bw-heic.js` | HEIC → JPEG no aparelho |
| Diagnóstico 🩺 | `assets/ve-diag.js` | Grava travadas, emendas, render e envia o relatório |
| Cor | `bw-cor.js` (cor simples), `bw-cor-nos.js` (cor avançada em nós) | WebGL + plano B 2D |
| Chroma | `bw-chroma.js` | Fundo verde automático em níveis + manual |
| Pessoa e fundo | `bw-mascara.js` (MediaPipe) | Texto atrás da pessoa, fundo desfocado |
| Rastreio | `bw-rastreio.js` | Elemento seguindo mão/corpo/ponto |
| Decupagem com IA | `bw-decupar.js` → Edge Function `bw-ia-video` (Gemini) | Lista de trechos com nota |
| Modelos / motions | `ve-modelos.js`, `ve-motions.js` | Edições prontas, textos e gráficos animados |
| Controle pelo celular | `bw-controle.js` + `controle.html` | Linha do tempo no celular comandando o PC (Supabase Realtime) |
| App Android nativo | `docs/app-android/android/.../BwCopia.java`, `BwGaleria.java`, `BwFala.java`, `BwClient.java`, `MainActivity.java` | Cópia leve nativa (media3 Transformer 1.4.1), salvar na galeria, voz, sem internet |
| App do PC | Programa BW (Electron) — `motor/`, `electron/` no pacote `BW-Reels-Studio` | Abre o site; converte vídeo com FFmpeg; pede a placa forte |
| Testes | `docs/testes/teste_video_*.py` (51 arquivos) + `teste_motor`, `teste_avchd`, `teste_proxy_som`… | Playwright, um por vez |

Regras de casa que valem para tudo abaixo: só o Claude publica; tudo do usuário fica **no aparelho** (IndexedDB `bw_video`, mídias, projetos,
cópias) — nada de vídeo vai para a nuvem; a única saída para a internet é a decupagem, e só depois de um `confirm()`.

---

## 2. Linha do tempo da criação (resumo)

- **18/11** — nasce o editor: biblioteca, prévia, 5 camadas, aparar/dividir, textos, sons sintetizados, exportar pelo MediaRecorder.
- **20/11** — ferramentas de uma tecla (V, C, H, Z, T), atalhos, menu do take, transições e efeitos por modos de mistura do canvas (valem no iPhone), **tela fixa** (a prévia sempre à vista).
- **21/11** — padrão "editor profissional": chroma em níveis, cor por take, som (normalizar, reduzir ruído, realçar voz), painéis livres, modo foco, pessoa e fundo (IA), modelos prontos, duas telas, controle pelo celular.
- **22/11** — **cara de app no celular** (inspirado no CapCut, nada copiado), camadas dinâmicas, arrastar sem decidir sozinho, vazamento de players (36 takes "não abriam"), **prévia leve**, **proxy** e janela de exportar.
- **23/11** — aviso único (BWAviso), laço de vários takes, Minha pasta, controle de efeitos com chaves, **cor avançada em nós**, LOG das câmeras, LUT, qualidade total parado, placa de vídeo, trecho I/O.
- **24/11** — toque duplo = botão direito, régua que estica, trava-borda do iPhone, app BW vira programa (Electron), **app Android (Capacitor)**, telas/motions do Criador e do Reels integrados, prévias vivas.
- **25/11** — decupagem com IA (Gemini).
- **28/11** — vídeos do iPhone em qualquer formato, play pelo take como relógio, importação rápida.
- **01/12** — **gravador de diagnóstico 🩺** (mudança de estratégia), reserva de players do iPhone, salvar no iPhone, exportar sem preto, **render sem tocar**, **motor fora da tela** (estudo do Filmora), importar por referência.
- **02/12** — render na velocidade do filme, AVCHD, play pelo motor (PC), celular com poucos decodificadores, render no iPhone pela cópia, pré-arranque, tela de render exclusiva.
- **03/12** — render que retoma quando o codificador cai, take dividido no mesmo player, som sem estalo, cópias de fato usadas no render, cópia nativa do Android.
- **04/12** — emendas coladas, pré-arranque em câmera lenta, cópia com som no iPhone, projetos separados, vídeo pronto na galeria (Android), iPhone sem leitura de pixel no play (v96).

---

## 3. Como o editor funciona por dentro

### 3.1 Dados

- **Projeto `P`**: `{clips:[…], lib:[ids], pilha, alt, mudas, …}`. Guardado no IndexedDB `bw_video` (loja `estado`, chave `atual`; cada projeto em `proj:<pid>`).
- **Take (clip)**: `{id, mid, tipo, ini, dur, corte, vel, cam(ada), efeitos, grade, efs, nos, selm, rastro, ex, ey, …}`.
  `ini` e `dur` em **centésimos** (regra 328 — grade diferente cria buraco/sobra em toda emenda).
- **Mídia `MID[id]`**: arquivo (Blob ou atalho do HD), duração, tamanho, codec, `ruim`, capa.
- **Cópia leve `PX[id]`**: `{blob, url, w, h, curto, comSom, semFaixa, sv}` (loja `proxies`). `sv` = carimbo de versão (cópias antigas com defeito são refeitas uma vez, regra 336).
- Cada projeto tem a **sua lista de mídia** (`P.lib`); biblioteca, preparo, cópia e decupagem só enxergam a mídia do projeto (regra 338).

### 3.2 Camadas

Vídeo/foto e texto numa pilha só (camada nova sempre acima), som embaixo. Id = família + número (`v1, v2, tx, a1…`), lista calculada (`trilhas()`), nunca fixa (regra 149).
Take solto em cima de outro: cobrindo ≥ 60% abre a ESCOLHA (trocar/substituir/por cima/cancelar); menos, ENCOSTA (regra 172). Arrastar acima/abaixo de tudo = camada nova (regra 198).

### 3.3 Prévia

- **Prévia leve**: o canvas é desenhado em até 1280 px enquanto se edita (960 px no celular tocando). Exportar e "salvar quadro" usam o tamanho real (`tamReal()`), nunca `cv.width` (regra 181).
- **Parado = qualidade total**: ~0,5 s depois de parar, a prévia vai ao tamanho real e o take da agulha é lido do original (regra 210).
- **Mapa de quadros**: cópias de 256 px a cada 0,2 s para o arraste em tempo real; só para arquivo leve e um preenchimento por vez (regras 285, 288).
- Onde não há quadro novo (folga entre takes, take que acabou de entrar), a tela **segura o último quadro bom** (`BKP`) — preto só com a linha do tempo vazia (regra 326).

### 3.4 O play (o ponto mais trabalhado)

Ordem de decisão a cada quadro (`passo()` → `desenhar()` → `sincronizar()`):

1. **Relógio**: o take que está tocando é o relógio (`MEST`) — o tempo segue o vídeo e o vídeo só é puxado se se afastar > 1,5 s (regra 247). A agulha nunca volta (regra 285).
2. **Próximo take preparado**: posto no ponto do corte 2–3 s antes da emenda; o preparo é **conferido** enquanto espera (não "uma vez só" com bandeira — regra 339).
3. **Pré-arranque** (celular): o próximo take começa a tocar **antes** do corte, sem som e em **câmera lenta** (Android 0,1×, iPhone 0,25×), a partir de um ponto recuado = antecedência × velocidade (regras 329, 334). Ao entrar, volta à velocidade normal já andando.
   Antecedência: Android ≥ 0,6 s; iPhone ≥ 0,4 s (+ demora medida do play, guardada em `ui_ve_ioslat`). Ela se regula pelos dois lados: relógio esperou → mais cedo; entrou adiantado → mais tarde.
4. **Mudo**: no iPhone o take adiantado usa `muted` de verdade (o iPhone só deixa um vídeo COM SOM andar por vez — regra 312) e o som sobe 90 ms depois; no Android usa só volume zero (tirar o `muted` no meio do play dava estalo — regra 322).
5. **Take dividido** (mesmo arquivo, colado): o mesmo player continua, sem troca (regra 315).
6. **Som sem estalo**: volume em rampa (12 ms) nas emendas; no arquivo exportado, 6 ms de subida e descida em cada pedaço (regra 317).
7. **iPhone, regras próprias**: play com som só em player liberado por um toque → **reserva de players** liberada a cada toque (regra 288); nunca desenhar um `<video>` que ainda procura o quadro (prende a página ~1 s — regra 316); a partir da v96, nunca ler o canvas de volta no play (regra 341).
8. **Play pelo motor** (só PC): a imagem vem do motor e o som de um `<audio>` à parte, que é o relógio (regra 306).

### 3.5 Motor fora da tela (estudo do Filmora — regra 298)

`ve-motor-worker.js` lê o índice do MP4/MOV (quadros-chave, ordem de apresentação, giro), decodifica pela placa (`VideoDecoder`) num **Worker** e devolve `ImageBitmap` no tamanho da prévia; `ve-motor.js` guarda a fila com orçamento de memória (26 M px celular, 70 M PC; sai primeiro o que está mais longe da agulha).
Usado: parado e arrastando (quadro exato em 8–13 ms), na emenda (1º quadro do próximo já pronto), no render (quadro exato, sem play).
Armadilhas: depois de `flush()` o decodificador exige quadro-chave (só dar flush no fim do arquivo); a placa segura os últimos quadros; "quadro certo" = `ts ≤ t < próximo`, nunca "o mais perto"; o Worker precisa **entregar** o que decodificou além do pedido (senão recomeça do quadro-chave a cada 0,3 s — regra 306).
**No celular** o motor só trabalha parado, com no máximo 2 mídias, e sai de cena se ficar > 1,5 s por quadro (regra 307) — o celular tem poucos decodificadores e o play perde a disputa.

### 3.6 Exportar / render

Janela de exportar com prontos (YouTube 4K/Full HD, Instagram, WhatsApp, telão), só áudio, sequência de imagens, personalizado; trecho I/O.

**Render sem tocar** (regra 291): quadro a quadro — cada take é posto no ponto exato e esperado; codifica com `BWReelsCelular.gerar` (WebCodecs H.264 → MP4 montado no aparelho); o som é misturado à parte num `OfflineAudioContext` (corte, velocidade, volume, fades, ruído iguais aos do play). Não depende de `play()` — no iPhone, play fora de toque era a causa do preto.

Por aparelho (regra 319):
- **PC**: motor lê o original pela placa; dois codificadores se revezam; o decodificador só converte o quadro que a saída usa (60p → 30p = metade) e pede 24 à frente (regra 300). 40,7 s Full HD: 2 min 15 s → 24 s.
- **iPhone**: antes do render, faz a **cópia H.264 no tamanho da saída** de cada take (procurar quadro no HEVC 4K custa 1–2 s) e o motor lê a cópia (regra 309). Um quadro por vez para o codificador; 1ª receita "realtime" (a que passou no relatório real).
- **Android**: cópia leve antes só do take pesado (HEVC, > Full HD, > 12 Mbps); a cópia é **usada** no render mesmo com a opção de edição desligada (regra 320).
- **Tela de render exclusiva**: o play para, o editor some (visibility, nunca display:none), só o render roda, na mesma página (regra 313).
- **Retomar**: codificador que cai (Safari: "VideoEncoder is not configured", "Encoding task failed") é reaberto a partir do último grupo inteiro; cada nova tentativa **muda uma coisa** (ritmo, realtime, sem placa, taxa ≤ 4 Mbps) e anota (regras 314, 321).
- **Conferir o quadro no iPhone**: `readyState ≥ 2` e `seeked` não garantem quadro — no render confere pixel 8×8 + `requestVideoFrameCallback` (regra 296). (No PLAY isso saiu na v96: ver §9.4.)
- **Vídeo pronto**: iPhone → folha de compartilhar com tipo LIMPO `video/mp4` (aparece "Salvar vídeo" — regra 289); Android app → **galeria** pela peça nativa `BWGaleriaNativa` (MediaStore, Movies/Brightway); Chrome Android → download automático; PC → baixar (regra 340).

---

## 4. Arquivos pesados (a parte que mais custou)

| Situação | Solução | Regra |
|---|---|---|
| Take 4K/HEVC pesado para editar | **Cópia leve (proxy) 720p H.264** — editar usa a cópia; exportar usa o original | 182 |
| Cópia no PC | fila automática ao importar (uma por vez, cede a vez a qualquer gesto, mais perto da agulha primeiro, confere espaço e bateria) | 324 |
| Cópia no app Android | **nativa** (`BwCopia.java`, media3 Transformer, fora da página; 0,6–5 s por take) — automática em silêncio, ícone ⚡ % | 327 |
| Cópia no navegador do celular (iPhone) | NUNCA sozinha durante a edição (o decodificador é pouco); tela **PREPARANDO OS TAKES** ao importar, com PULAR; v96: pergunta ao dar o 1º play | 325, 327 |
| Som da câmera (PCM Sony `twos`, `sowt`, `in24`, AAC) | lido pelo ÍNDICE do MOV (só os pedaços de som, `blob.slice`) — take de 2 GB não cabe na memória | 188 |
| Cópia sem som no iPhone | o Safari devolve o descritor `esds` inteiro → tirar a configuração de dentro; várias receitas de codificador antes de desistir; motivo no 🩺 | 330, 335 |
| Cópia muda tocando no lugar do original | cópia só substitui o original no play se tiver o que o original tem (som); "sem faixa" se prova lendo o ARQUIVO | 336, 337 |
| 36 takes "não abrem" | vazamento: cada `<video>` só de leitura tem de ser solto (`pause` + `removeAttribute("src")` + `load()`); linha do tempo só mantém players perto da agulha | 180 |
| Importar no PC sem copiar 1,7 GB | **por referência**: guarda só o atalho do HD (`FileSystemFileHandle`); 🔓 LIBERAR quando o navegador pede | 299 |
| Mesmo atalho no celular | o Chrome do Android tem o seletor mas o atalho se perde → referência só no PC (`!CEL`) | 331 |
| Filmadora AVCHD (.MTS em pedaços de 2 GB) | lidos no lugar por MediaSource (vídeo como está, som → FLAC) ou juntados sem recodificar (md5 quadro a quadro igual) | 301, 302 |
| Vídeo do iPhone (HEVC, HDR, Dolby Vision, ProRes, câmera lenta) | `BWVideoIphone`: no aparelho (VideoDecoder) ou no app do PC (FFmpeg NVENC; HDR → SDR) | 246 |
| Foto HEIC | `BWHeic` (heic-to 1.6.7, só na 1ª foto) | 244 |
| Foto de 12 MP no celular | cópia ≤ 1440 px para a prévia | 307 |

---

## 5. Ferramentas criadas no editor

- **Corte**: dividir, aparar começo/fim (Q/W), cortar até a agulha, duplicar (Alt+arrastar), apagar, fechar espaço, congelar quadro, velocidade 0,25–3×, duração exata sem mudar a velocidade, extrair áudio, laço de vários takes (PC), Ctrl+A, copiar/colar ajustes.
- **Transições** (18 + 16 de tela), aplicadas pela biblioteca na emenda da agulha (tocar na emenda vazia não cria transição — regra 318). Tocar numa transição aplicada abre ver/tempo/trocar/usar em todas/excluir (regra 225).
- **Efeitos** (18) com controle de efeitos: várias camadas, força, movimento (entra, sai, pulsa, chaves ◆), 14 modelos dinâmicos.
- **Cor**: correção automática, realce em 4 níveis, estilos, ajuste fino; **cor avançada em nós** (LOG das marcas → Rec.709, balanço de branco com conta-gotas, rodas, curvas, LUT .cube, criar LUT, escopos).
- **Chroma**: automático em 5 níveis + manual.
- **Som**: dB, mudo por camada (🔊 na lateral), normalizar −16 dBFS, reduzir ruído, realçar voz, forma de onda, 29 sons sintetizados no aparelho.
- **Texto**: 9 textos prontos, movimentos (subir, máquina, letreiro, anel em volta da pessoa), atrás da pessoa.
- **Pessoa e fundo (IA)**, **máscara por seleção** (retângulo/elipse/mão livre), **rastreio** (mão, corpo, ponto), **elementos animados** (fogo, faíscas…).
- **Motions** (27) e **telas** do Reels/Telas refeitos em canvas (0,5–0,8 ms por quadro), desenhos do Criador, overlays, emojis.
- **Modelos** (12 edições prontas: aftermovie, corporativo, reels…) com ⚡ preencher sozinho.
- **Prévias vivas**: cada cartão da biblioteca rodando o efeito (fotos de amostra com pessoas inventadas e diversas).
- **Projetos**: janela de entrada — Continuar, Novo projeto (zerado), Projetos (abrir/renomear/excluir), Mídia.
- **Duas telas / controle pelo celular** (linha do tempo inteira no celular deitado, arrastar takes, ajustes espelhados).
- **Decupagem com IA** (cópia 360p/2 q/s; Gemini; nota ★ por trecho; montar com os melhores).
- **Minha pasta** (pacote comprado pela pessoa, só leitura) — nada de terceiros na biblioteca de todos (regra 178).
- **Placa de vídeo** no painel do projeto (diz QUAL placa trabalha; ⚡ USAR A NVIDIA no app do PC — regra 214).
- **Gestos no celular**: agulha parada no meio, toque duplo = botão direito, segurar 0,3 s = pegar e arrastar, régua que estica, trava-borda do Safari (regras 152, 197, 215–217).

---

## 6. Automações e apoio

- **Cópia leve automática** (PC e app Android), com pausa durante o play/arraste e ordem pela agulha.
- **Emendas coladas sozinhas** (`colarEmendas`): vizinhos a < 0,055 s ficam colados no fim exato do anterior.
- **Cópias antigas com defeito** (sem som) jogadas fora ao abrir e refeitas uma vez.
- **Galeria automática** no Android; download automático no Chrome Android.
- **Placa forte** pedida pelo programa BW e pelo botão do registro do Windows.
- **Diagnóstico 🩺** (detalhes em §7).
- **Testes** automáticos (51 do editor) + **vigia** a cada publicação.

---

## 7. A estratégia do diagnóstico (a virada do projeto)

Em 01/12 o dono disse "ainda há travamentos no iPhone, vamos mudar de estratégia". Até ali, cada conserto era feito "às cegas" e os testes
daqui só **imitam** o Safari — passavam e o aparelho continuava travando (regra 287). Criamos o **🩺 Gravar diagnóstico** (`ve-diag.js`, ⋯ do topo):

- grava: aparelho e versão, cada mídia (formato, MB, resolução, **com/sem cópia**), cada take e os buracos entre eles, eventos dos players
  (esperando, procura lenta, erro, play recusado), **tela parada** (> 150 ms, laço de rAF), soluços (60–150 ms), agulha voltando, som interrompido,
  erros de JS, página que caiu (continua depois do recarregamento), cada **emenda** ("pré-arranque · já andando · adiantado · relógio esperou"),
  o **registro do render** (etapas, quedas do codificador, receita), as cópias (tempo, motivo de não ter som), quadros PRETOS segurados,
  e (v96) "depois da emenda: maior parada · desenho · troca de take · take cópia ou ORIGINAL".
- ■ PARAR E ENVIAR → `bw_feedback` ("[DIAGNÓSTICO EDITOR]"); COMPARTILHAR → .txt.

Como ler um relatório (aprendido na prática):
1. Conferir a **versão** no cabeçalho (medimos versão velha duas vezes — regra 305).
2. Separar o **play corrido** de "voltar a agulha e tocar de novo" (regra 339) e do **render** (os erros de "play recusado" de um relatório eram do render — regra 328).
3. Relatório cortado em ~23 mil letras cobre só o começo da gravação.
4. Relógio certo **não prova** imagem certa (regra 333); "evento disparou" não prova que o dono viu/ouviu.
5. Conserto de um aparelho só vai para o outro se a **causa** medida for a mesma (regra 341).
6. Conserto não provado vai marcado como **HIPÓTESE** e a próxima versão traz a medida que prova.
7. Teste daqui precisa **falhar sem o conserto** antes de valer.

---

## 8. Diagnósticos, erros e soluções — em ordem

| Data | Sintoma (dono / 🩺) | Causa medida | Solução | Regra |
|---|---|---|---|---|
| 22/11 | 26 takes "NÃO ABRE AQUI" | 74 players abertos (limite do navegador) | soltar todo `<video>` de leitura | 180 |
| 22/11 | PC exigido demais | prévia 4K inteira a cada quadro | prévia leve ≤ 1280 px | 181 |
| 22/11 | proxy "sem áudio" | lia o vídeo inteiro para o som | som pelo índice do MOV (PCM/AAC) | 188 |
| 23/11 | iPhone: rebote, arraste travado | rolagem nativa decide no 1º touchmove | faixaFirme com preventDefault desde o começo | 197 |
| 23/11 | importação não abre no iPhone | `click()` por código no input | `<label>` com o input por cima | 203 |
| 23/11 | .MOV da câmera "não abre" no iPhone | quadro só carrega depois de play | play mudo para ler | 205 |
| 24/11 | tela vai para o lado no iPhone | gesto de voltar do Safari pela borda | trava-borda (24 px) | 215 |
| 28/11 | play engasgando | editor puxava o vídeo para o relógio | take vira o relógio; próximo preparado | 247 |
| 01/12 | iPhone: 330 "play recusado" | player criado depois do toque | reserva de players liberada no toque | 288 |
| 01/12 | "não dá para salvar o vídeo" | tipo `video/mp4;codecs=…` | tipo limpo + .mp4 | 289 |
| 01/12 | exportado com tela preta e muda | gravação em tempo real não esperava o take | pausar gravador; depois **render sem tocar** | 290, 291 |
| 01/12 | 1,27 s preto no começo (iPhone) | readyState mente no Safari | pixel + rVFC no render | 296 |
| 01/12 | importação copiava 1,7 GB | Blob copiado para o navegador | referência ao HD (PC) | 299 |
| 02/12 | render 3,3× o tempo do vídeo | convertia todo quadro, pedia poucos à frente | grade da saída, 24 à frente, 2 codificadores | 300 |
| 02/12 | Android 44% do play sem quadro | motor e players disputando decodificadores | motor só parado no celular | 307 |
| 02/12 | iPhone: render "faltam 53 min" | procura de quadro HEVC 4K ~1,7 s | cópia antes do render | 309 |
| 02/12 | cópia "sem proxy" e caminho lento calado | sem loadeddata sem play; prazos de 30 s | cópia na página, prazos, confirm | 310 |
| 02/12 | iPhone: relógio parado 0,4 s por emenda | 1 vídeo com som por vez | pré-arranque com `muted` | 312 |
| 03/12 | "VideoEncoder is not configured" | codificador caiu antes | retomar do último grupo, mudar a receita | 314, 321 |
| 03/12 | take dividido trocava de player | — | mesmo player continua | 315 |
| 03/12 | parada de ~1 s parado na emenda | desenhar vídeo procurando quadro | quadro guardado enquanto procura | 316 |
| 03/12 | Android "som seco" na emenda | corte de volume em degrau | rampa de 12 ms / 6 ms | 317 |
| 03/12 | cópias feitas e não usadas no render | dependia da opção de EDIÇÃO | cópia vale sempre no render | 320 |
| 03/12 | Android estalo com o take adiantado | tirar `muted` andando | volume zero, sem `muted` | 322 |
| 03/12 | 0,2–0,4 s de espera em emenda no meio do arquivo | duas procuras seguidas | preparo já no ponto do pré-arranque | 323 |
| 03/12 | cópia automática atrapalhou o play no celular | decodificador disputado | cópia automática desligada no navegador do celular; ícone ⚡ | 325 |
| 03/12 | apagão na emenda | folga e entrada sem quadro | segurar o último quadro | 326 |
| 04/12 | atraso e som forte na emenda (Android/iPhone) | buraco/sobra de 0,01–0,02 s (grade 0,05 × centésimos) | emendas coladas | 328 |
| 04/12 | "blackout rápido" ao entrar o take | antecedência curta, take sem quadro | pré-arranque em câmera lenta | 329 |
| 04/12 | iPhone: proxy com erro no codificador de áudio | `esds` inteiro | receitas + motivo; aviso fora da tela | 330 |
| 04/12 | Android: "arquivos não achados no HD" | atalho do HD não sobrevive no celular | referência só no PC | 331 |
| 04/12 | .MOV mudos no play do iPhone | cópia muda tocava no lugar | cópia sem som não substitui; refeita | 336 |
| 04/12 | iPhone ruim ao voltar e tocar a emenda | preparo valia uma vez só | preparo conferido | 339 |
| 04/12 | iPhone trava ~0,6 s ao entrar take 4K sem cópia | leitura de pixel + original 4K HEVC | sem leitura de pixel no play; preparar ao dar play | 341 (hipótese) |

---

## 9. Estado por aparelho e o que difere

### 9.1 PC
Motor fora da tela pela placa, play pelo motor, importação por referência, cópia automática, render ~0,6× o tempo do vídeo. Programa BW (Electron) pede a placa forte.

### 9.2 Android (app .apk — Capacitor 8.6)
- Abre o site no ar (`server.url`); sem internet usa a cópia embutida.
- Peças nativas: `BwCopia` (cópia leve), `BwGaleria` (salvar), `BwFala` (voz), `BwClient` (página que cai não fecha o app), voltar do Android tratado.
- .apk montado pelo GitHub Actions (aqui não há SDK — **o Java nunca é compilado aqui**); assinado com a chave do BW (segredos no GitHub; cópia no Drive).
- Resultado (dono, 04/12): play sem travar, emendas boas, render rápido.

### 9.3 Android no Chrome (sem o app)
Sem a peça nativa: cópia só pela tela PREPARANDO OS TAKES; vídeo pronto baixado sozinho.

### 9.4 iPhone (app da tela de início — WebKit)
Diferenças que mandam em tudo: só um vídeo com som por vez; play com som só a partir de toque; `readyState` não garante quadro; seletor de arquivos só por toque direto; HEVC 4K pesado para procurar; não há peça nativa; não grava em Fotos sem o toque do usuário; modo silencioso calava a voz.
v96: sem leitura de pixel no play; ao dar o 1º play com take 4K sem cópia, pergunta "Preparar agora?"; 🩺 mede cada entrada de take. **A confirmar**: o próximo relatório deve mostrar "depois da emenda… maior parada" baixa e "take: cópia leve".

---

## 10. Testes (como reproduzir)

- Rodar **um por vez** (em paralelo trombam de porta e de tempo). Ex.: `python3 docs/testes/teste_video_emendas.py`.
- Celular imitado no Chrome: play() lento, `currentTime` parado 0,7 s, procura sem imagem, regra "um vídeo com som", aparelho "cego" (sem quadro 200 ms) — os testes `emendas`, `ios_play`, `render_cego`, `render_ios`, `render_cai`, `continua`, `movel` **falham sem o conserto**.
- Prova pelo ARQUIVO (ffprobe, blackdetect, cor de cada take, volumedetect), nunca "o botão respondeu".
- Vídeo de teste com o número do quadro em faixas claras/escuras (compressão muda cor) — `teste_motor`.
- Takes reais do dono (Sony 4K 60p, AVCHD 33,9 GB) só no app do PC dele, com o 🩺.
- `python3 docs/vigia/vigia.py` antes de publicar; subir `?v=` e o `CACHE` do `sw.js`.

---

## 11. Para quem for copiar este projeto — o que não pode faltar

1. **Diagnóstico no aparelho real desde o primeiro dia.** Sem ele foram ~10 versões às cegas.
2. **Cópia leve (proxy)** é o que separa um editor que trava de um que flui no celular — e no app nativo ela deve ser **nativa**.
3. **Render sem tocar** (quadro a quadro + som offline). Gravar a tela em tempo real falha no celular.
4. **Tempos em centésimos** em tudo; emendas coladas.
5. **Pré-arranque** do próximo take (mudo, câmera lenta, recuo = antecedência × velocidade) e **preparo conferido**.
6. Celular tem **poucos decodificadores**: nada de trabalho de fundo junto com o play; motor só parado.
7. **iPhone tem regras próprias** (§9.4) — tratar à parte, medir à parte.
8. Soltar todo `<video>` de leitura; um `<audio>`/`<video>` por mídia perto da agulha.
9. Arquivo pronto vai para onde a pessoa procura (galeria), sem tirar a tela de compartilhar.
10. Nunca decidir pelo usuário (arrastar mostra opções; nada roda sozinho que dispute o play no celular).
11. Um aviso só (`BWAviso`), curto, no meio, que some.
12. Nada de terceiros na biblioteca de todos; dados no aparelho; IA só com confirmação.

---

## 12. Pendências do editor (04/12)

- iPhone: testar a v96 (aceitar "Preparar agora", depois play pelas emendas com 🩺 e mandar o relatório).
- iPhone: quadros de 60–100 ms durante o play de 4K sem cópia (custo do desenho) — medir com a v96.
- Pré-arranque quando o play começa a menos de 0,6 s da emenda (parcialmente feito: preparo parado perto da emenda).
- Manual do usuário, tutoriais (só no fim — regra 279), pacote do app do PC e .exe com as mudanças de 03–04/12.
- Decidir: botão para trazer mídia de outro projeto para o novo.
- Estudos completos: `docs/ESTUDO-FILMORA-2026-12-01.md`, `docs/ESTUDO-CAPCUT-2026-12-02.md`, `docs/ESTUDO-RENDER-E-AVCHD-2026-12-02.md`, `docs/ESTUDO-FLUXO-IMPORTACAO-AO-RENDER-2026-12-02.md`; receitas em `docs/METODOS.md`; todas as regras no `AGENTS.md`.
