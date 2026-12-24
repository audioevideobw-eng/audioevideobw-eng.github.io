# Regras para as IAs que mexem neste site (Brightway)

O dono é a BW Audiovisual (Marcos Bonfá). **Só a sessão do Claude da PLATAFORMA altera e publica** este repositório (exceção: o editor de vídeo — ver Divisão de tarefas).
Este arquivo é CURTO de propósito (17/12/2026): as regras detalhadas ficam por área em `docs/regras/` e só são lidas
quando a tarefa é daquela área. Visão geral do projeto inteiro: `docs/BACKUP-PASSAGEM.md`.

## Antes de começar
1. `git pull` (versão MAIS RECENTE da main). Nunca publicar a partir de cópia velha.
2. Ler as **10 últimas mudanças** (fim deste arquivo) e, se a tarefa for de uma área, o arquivo dela em `docs/regras/` (tabela abaixo).
3. Receitas que funcionaram: `docs/METODOS.md`. Pendências: `docs/PENDENCIAS.md`. Histórico completo: `docs/diario/`.
4. Responder ao dono sempre em português, curto, direto e descontraído; pergunta de aprovação no fim, num parágrafo só, sem links.

## O que NÃO pode ser desfeito
- `assets/bw-sync.js` é a sincronização celular ↔ PC. Toda página que usa Supabase carrega `<script src="assets/bw-sync.js?v=...">`
  logo DEPOIS do supabase-js e ANTES do bundle. `core/store.save` chama `window.BWSync.antesDeSalvar(key, versao, valor)` (TRÊS argumentos).
  `core/nuvem` só delega para `window.BWSync`. **Nunca** upsert da lista inteira por cima da nuvem.
- `sw.js`: Supabase e APIs externas NÃO passam pelo cache; PÁGINAS rede primeiro. Código com versão (`.js`/`.css` com `?v=`) sai do aparelho na hora e é
  conferido na rede por trás (23/12, dono: "sim") — por isso todo arquivo mudado PRECISA do `?v=` novo (o `fechar.py` sobe nas páginas; referência dentro de `.js` é à mão).
- Cada página inclui no bundle TODOS os módulos que usa (`MOD['...']`), inclusive o `$` no boot.
- Imagens (PNG/JPG/WEBP) vão como ARQUIVO BINÁRIO, nunca texto base64.
- Chave pública do Supabase só a `sb_publishable_…`. Nunca service_role, `sb_secret_`, senhas ou tokens no código.
- `negocio.html` e `casa.html` são GERADAS por `python3 docs/automacoes/gerar-ambientes.py` — nunca editar à mão.

## Regras gerais (valem para qualquer tarefa)
- **Segurança:** segredos só em Supabase → Secrets. O Claude nunca digita senha/token/documento/cartão (o dono cola; conferir pelo SHA-256;
  pedir no máximo as 4 primeiras letras de um token). Nunca pagar. Nunca deslogar o dono nem testar exclusão de conta na conta dele.
  Não mexer em dado real do dono sem pedir. Dados reais (CNPJ, conta, e-mails de testadores) nunca no repositório — usar a
  "Produtora Exemplo" (CNPJ fictício 11.222.333/0001-81). **"Sim" explícito** antes de rodar SQL, publicar Edge Function, mudar console,
  aceitar termos, enviar mensagem, publicar ou mandar para revisão.
- **Dados:** chave nova do usuário entra em `CHAVES` do bw-sync.js E no vigia. Dinheiro se lê com `window.__bwNum`. "Hoje" = data LOCAL.
  Empresa (`neg_*`, `mkt_*`) e casa (`casa_*`, `inv_*`) nunca se misturam. Tabela nova = RLS por `auth.uid()` antes de usar.
- **Interface:** antes de criar id/classe/atributo comum, procurar se o nome já existe. Aviso só pelo `BWAviso` (frase ≤ 85 letras).
  Cor só por variável do modo (`--m-*`). Nunca escrever "Tio Cláudio" (é "o assistente").
- **Aparelhos:** bug que só acontece no aparelho do dono → medir com o 🩺 / relatório antes de consertar. O que vale para um aparelho
  vai para todos (PC, Android, iPhone), adaptado a cada um. Toda função nova pensa em vários tipos de negócio (o caso do dono = padrão).
- **Entregas:** tutoriais e manual só depois de o dono testar e APROVAR. App do PC (pacote + BW-Setup.exe) no fim do dia
  (o Claude tem permissão de gerar o .exe sozinho no PC do dono).
- **Site, Android e PC andam JUNTOS (23/12, dono: "deixe como regra fazer sempre isso"):** aprovada e publicada uma atualização no site, no fechamento do dia o
  Claude também envia o .aab novo aos testadores do Play (teste fechado Alpha) e faz o pacote + BW-Setup.exe do PC, sem perguntar de novo. Vale só para o que o
  dono já aprovou no site; produção no Play, preço, ficha e termos continuam com "sim" próprio.

## Divisão de tarefas
- Só o Claude da plataforma faz commit/push, roda SQL e mexe em painéis. MAESTRO (Adapta), Muse e as outras sessões só CRIAM material
  (fora deste repositório) e entregam ao dono. Arquivo que aparecer aqui sem ter sido escrito pela plataforma é conferido ou retirado.
- **Projetos do dono no Claude (17/12):** PLATAFORMA (este — publica tudo, menos o editor) · BW Editor de Vídeo (publica só o editor, com relatório) ·
  Gestão BW · Gestão Casa · Redes Sociais · Site BW (site da BW Produções, repositório próprio). Gestão BW, Gestão Casa e Redes Sociais NÃO alteram
  este repositório: criam material e entregam ao dono; pedido para o app vem pela plataforma. Exceção já existente: palavras do direct (abaixo).
- **Exceção EDITOR DE VÍDEO (17/12, decisão do dono):** a sessão do projeto "BW Editor de vídeo" altera e publica SOZINHA, mas só os
  arquivos do editor: `video.html`, `controle.html`, `assets/video-editor.js`, `assets/ve-*.js|css` (ve-app, ve-motor, ve-motor-worker,
  ve-diag, ve-motions, ve-modelos, ve-sons, ve-sons-arquivos), `assets/bw-proxy.js`, `bw-cor.js`, `bw-cor-nos.js`, `bw-chroma.js`,
  `bw-mascara.js`, `bw-rastreio.js`, `bw-legendas.js`, `bw-decupar.js`, `bw-avchd.js`, `bw-video-iphone.js`, `bw-controle.js`,
  `bw-som-worklet.js`, `docs/testes/teste_video*.py` (e testes novos do editor), relatórios/estudos do editor em `docs/`.
  Pode também: subir o `CACHE` do `sw.js` (só essa linha, pelo fechar.py), escrever no diário (`Claude · EDITOR`), acrescentar regra no
  fim de `docs/regras/PENTE-FINO.md` e pendência em `docs/PENDENCIAS.md`.
  NÃO pode: arquivos usados por várias ferramentas (`layout.js`, `brightway.css`, `modos.*`, `bw-ferramentas.js`, `bw-livre.js`,
  `bw-girar.js`, `bw-sync.js`, `bw-heic.js`, `reels-celular.js`, `bw-criacoes.js`…), SQL/Supabase, app do PC, app Android, outras páginas.
  Precisou deles → pedido de uma linha à sessão da plataforma (pelo dono). A plataforma, por sua vez, não mexe nos arquivos do editor.
  **Relatório obrigatório:** cada entrega da sessão do editor vai com um relatório em `docs/relatorios-area/AAAA-MM-DD-editor-<assunto>.md`
  (o que o dono pediu · o que mudou e em quais arquivos · versões · testes rodados e resultado · o que NÃO foi provado · riscos ·
  commit). A sessão da plataforma lê o relatório e o diff, roda vigia e testes do editor e escreve no fim do relatório
  `CONFERIDO PELA PLATAFORMA: ok` ou o que precisa corrigir. Mesmo modelo vale para outros projetos de área que o dono criar.
  Ambas: `git pull --rebase` antes do push; conflito no `CACHE` do sw.js = ficar com o MAIOR número + 1; conflito no diário/PENTE FINO =
  manter as duas entradas (regra nova pega o próximo número livre).
- Exceção (15/12): o marketing pode cadastrar e ligar palavras do direct (tabela `bw_ig_regras`, só insert/update pelo SQL Editor)
  seguindo `docs/instagram-direct/COMO-LIGAR-PALAVRA-NUM-POST.md`.

## FECHAMENTO de cada entrega (obrigatório)
```
python3 docs/automacoes/fechar.py --diario "o que mudou" --testes teste_<area>.py
```
O script sobe o `?v=` dos assets mudados em todas as páginas e o `CACHE` do `sw.js`, roda o vigia, os testes e escreve o diário
(e as 10 últimas abaixo). Depois:
1. Testar na prática (no ar, 1280 e 390 px; criar item de TESTE, conferir na nuvem, apagar). Bug achado → **regra nova no fim de
   `docs/regras/PENTE-FINO.md`** (próximo número) + checagem no vigia quando der → `python3 docs/automacoes/regras-por-area.py`.
2. Receita nova → `docs/METODOS.md`. Pendência nova → `docs/PENDENCIAS.md`.
3. Commit (terminando com `Co-Authored-By: Claude …` e `Claude-Session: …`), `git pull --rebase`, push, conferir no ar (~4 min), resumo curto ao dono.

## Regras por área — leia SÓ a da tarefa
| Arquivo | Área | Regras | Tamanho |
|---|---|---|---|
| docs/regras/01-fechamento-publicar-e-versoes.md | Fechar uma entrega e publicar (versões, sw.js, vigia, diário) | 60 | 51 KB |
| docs/regras/02-sincronia-dados-e-contas.md | Sincronia, dados do usuário e contas (bw-sync, user_data, números, datas) | 53 | 40 KB |
| docs/regras/03-login-seguranca-e-privacidade.md | Login, segurança, privacidade e backup | 97 | 80 KB |
| docs/regras/04-supabase-sql-e-edge-functions.md | Supabase: SQL, tabelas, baldes e Edge Functions | 30 | 28 KB |
| docs/regras/05-visual-layout-modos-e-botoes.md | Visual, layout, modos de aparência, botões, avisos e listas | 66 | 53 KB |
| docs/regras/06-celular-iphone-android-toque.md | Celular: iPhone, Android, toque, rolagem e tela cheia | 120 | 106 KB |
| docs/regras/07-testes-e-diagnostico.md | Testes automáticos, diagnóstico 🩺 e conferência | 155 | 132 KB |
| docs/regras/08-ia-e-modelos.md | IA: textos, imagem, vídeo, voz e chaves (Groq, Claude, Cloudflare, Gemini, ElevenLabs) | 34 | 35 KB |
| docs/regras/09-app-pc-electron-e-instalador.md | App BW do PC (Electron, motor, atualização, BW-Setup.exe) | 31 | 37 KB |
| docs/regras/10-app-android-e-google-play.md | App Android (Capacitor, Java nativo, APK, Google Play) | 10 | 18 KB |
| docs/regras/11-marketing-instagram-e-direct.md | Marketing, Instagram, direct automático e medição | 8 | 13 KB |
| docs/regras/12-tutoriais-manual-e-academia.md | Tutoriais, manual do usuário, Academia e materiais | 18 | 27 KB |
| docs/regras/13-reels-de-propaganda-e-reciclagem.md | Reels de propaganda dos apps e RECICLAGEM de locuções | 5 | 11 KB |
| docs/regras/14-dominio-proprio.md | Domínio próprio bwhubpro.com.br (virada em duas fases) | 3 | 4 KB |
| docs/regras/editor-de-video.md | Editor de vídeo (BW VÍDEO) | 138 | 118 KB |
| docs/regras/editor-de-fotos.md | Editor de fotos (BW FOTOS) | 20 | 22 KB |
| docs/regras/foto-colagem-e-carrossel.md | Foto colagem e carrossel (BW COLAGEM) | 8 | 17 KB |
| docs/regras/criador-ia-convites.md | Criador IA — convites, posts, flyers (BW IMAGEM) | 13 | 21 KB |
| docs/regras/estudio-de-motion.md | Estúdio de motion e Motions com prompt (BW MOTION) | 9 | 16 KB |
| docs/regras/telas-em-movimento.md | Telas em movimento (BW TELAS) | 10 | 17 KB |
| docs/regras/estudio-3d-e-gerador-3d.md | Estúdio 3D, logo 3D, palco/LED e Gerador 3D no PC (BW 3D) | 13 | 20 KB |
| docs/regras/album-3d.md | Álbum 3D e efeitos (BW ÁLBUM 3D) | 6 | 16 KB |
| docs/regras/bw-reels-pro-e-quadro.md | BW Reels Pro, Quadro de História e Modo Diretor | 19 | 19 KB |
| docs/regras/personagens-e-prompt-ia.md | Personagens e Prompt IA (BW PERSONAGENS / BW PROMPT) | 3 | 10 KB |
| docs/regras/press-kit.md | Press kit (BW PRESS KIT) | 11 | 18 KB |
| docs/regras/pdf.md | PDF (BW PDF) | 8 | 14 KB |
| docs/regras/leitor-de-contas.md | Leitor de contas e comprovantes (BW LEITOR) | 2 | 6 KB |
| docs/regras/orcamentos.md | Gerador de orçamento (BW ORÇAMENTO) | 2 | 8 KB |
| docs/regras/lancamentos-e-paineis-financeiros.md | Lançamentos PJ/PF e Painéis financeiros | 20 | 21 KB |
| docs/regras/indicadores-prolabore-fiscal-cnpj.md | Indicadores, Pró-labore, Configuração fiscal e Meu CNPJ | 15 | 21 KB |
| docs/regras/eventos-e-gestao-de-pessoas.md | Eventos, equipe, cadastros e presença (BW EVENTOS) | 6 | 10 KB |
| docs/regras/crm-funil-e-agente-de-vendas.md | CRM, funil, agente de vendas e redes sociais | 7 | 11 KB |
| docs/regras/conexoes-e-mural.md | Conexões entre contas e Mural | 2 | 11 KB |
| docs/regras/agenda-e-pagina-principal.md | Agenda, página principal, atalhos e ambientes | 17 | 19 KB |
| docs/regras/assistente.md | O assistente (antes Tio Cláudio) e comandos por voz | 23 | 26 KB |
| docs/regras/bw-hub-pro-apps-e-planos.md | BW Hub Pro (apps), apps independentes, planos PRO e vouchers | 7 | 14 KB |
| docs/regras/investimentos-e-gestao-de-casa.md | Investimentos e gestão da casa | 7 | 14 KB |


Arquivo mestre com todas as regras (423 em 17/12): `docs/regras/PENTE-FINO.md`.

## Como testar (rotina curta)
- Testes em `docs/testes/` (Playwright; rodar UM POR VEZ; importam `_sem_sri.py`). Toque real pelo CDP. Conferir o ARQUIVO final (ffprobe etc.).
- Visitante: fetch cru com a chave publishable numa página sem bw-sync.
- Relatórios 🩺 e feedback do dono: tabela `bw_feedback` (coluna de data `criado_em`), lida no `configadm.html` logado como ADM.

## 10 últimas mudanças (histórico completo em docs/diario/)
<!-- ULTIMAS -->
- 23/12/2026 20:05 · Claude: Claude (dono: 'ISO travado no automático… a tela deve tomar conta de todo o aparelho… ferramentas com leveza, letras finas'): REC BW, CÂMERA refeita em TELA CHEIA — imagem no aparelho todo, faixa fina de parâmetros no alto (lente, quadros, OBT, ISO, WB, foco, zoom, EV), régua que ajusta AO VIVO (mexeu, o ajuste passa para o manual sozinho; − e + afinam o obturador em 0,1 contra cintilação de LED), valores prontos sem cintilação em 60/50 Hz, A/M num toque, TRAVAR, histograma e medidor de som em caixas discretas, relógio HH:MM:SS, travar o branco ao gravar, SAÍDA LIMPA (só a imagem, para espelhar por cabo), configurações em folha por grupos. Desenho próprio da Brightway (nada copiado de app de terceiros). NÃO feito ainda: trocar de câmera no meio da gravação, duas câmeras em PIP, transmissão ao vivo e controle remoto. NÃO provado: aparelho real (se o ISO não responder no aparelho do dono, é limite do navegador e vai para a câmera nativa).
- 23/12/2026 20:22 · Claude: Claude (dono: 'câmera traseira e frontal alternando no meio da gravação… as duas juntas, uma em pip da outra' → 'sim'): REC BW, CÂMERA — ⚙ › Câmeras: UMA (qualidade máxima, como antes), TROCAR GRAVANDO (toque em LENTE troca traseira/frontal e o arquivo continua, um só) e DUAS JUNTAS (PIP: a segunda câmera dentro da imagem, toque nela inverte, PIP na faixa muda o canto). Nesses dois modos o vídeo é gravado de um quadro de desenho, até Full HD e 30 quadros. Se o aparelho não abrir as duas câmeras juntas, avisa e fica no trocar gravando. NÃO provado: aparelho real (abrir duas câmeras ao mesmo tempo depende do celular).
- 23/12/2026 20:46 · Claude: Claude (dono: 'sistema de broadcast… como o OBS com drones e câmeras Wi-Fi' → 'Sim'; 'por enquanto vamos usar o motor do OBS'): REC BW AO VIVO, etapa 1 — o celular vira CÂMERA WI-FI: ⚙ › TRANSMITIR PARA O PC dá um código; no PC, REC BW › RECEBER UM CELULAR (rec-ver.html nova) mostra a imagem com som, e o link copiado entra no OBS como fonte de navegador (parado, some tudo e fica só a imagem). Vídeo direto de aparelho para aparelho na mesma rede (WebRTC, sem servidor de fora; só os apertos de mão passam pelo canal de avisos, como no controle do editor). Até 4 recebendo; trocar de câmera não derruba. rec-ao-vivo.js novo. NÃO provado: celular, PC e OBS reais; rede que isola aparelhos não funciona nesta etapa.
- 23/12/2026 21:12 · Claude: Claude (dono: 'Sim' → etapa 2; 'faça o controle também em dispositivos móveis, como o editor de vídeo pelo QRCode'): REC BW AO VIVO, etapa 2 — CONTROLE REMOTO. Quem recebe a câmera (rec-ver.html) ganha o painel 🎛 CONTROLE: os mesmos ajustes do celular (OBT, ISO, WB, foco, zoom, EV) com régua, − e + finos e A de automático, LENTE e GRAVAR/PARAR no celular com o tempo. No celular que filma aparece o QR CODE: outro celular ou tablet aponta, abre já ligado e com o painel embaixo da imagem. Os comandos vão direto entre os aparelhos (canal de dados da própria ligação), só uma lista curta é aceita, e o celular tem a chave 'Deixar o PC controlar'. NÃO provado: aparelhos reais.
- 23/12/2026 21:18 · Claude: Claude (dono: 'vamos criar nosso próprio sistema igual o OBS' → 'Pode fazer tudo'): REC BW, etapa 3 — MESA (🎬 MESA · VÁRIAS CÂMERAS): até 6 fontes (celulares pelo código do ao vivo, a câmera e a tela deste aparelho), miniaturas com número e borda vermelha no ar, corte por toque ou teclas 1–6, corte seco ou fusão, PIP com canto, logo (imagem do usuário, só na memória), GC de duas linhas com a faixa da marca, som que segue o corte ou chave por fonte, 🎛 abre o controle de cada celular, GRAVAR o programa em Full HD para Minhas Gravações e SAÍDA LIMPA em tela cheia (para o OBS capturar ou segundo monitor). rec-mesa.js novo. NÃO feito: saída ao vivo RTMP (etapa 4, precisa do app do PC), prévia antes do corte, mixer com volume. NÃO provado: aparelhos reais; aba escondida para o programa.
- 23/12/2026 21:38 · Claude: Claude (dono: 'termine esta parte… faça seu próprio relatório e testes profissionais atrás de erros… publiquem em seguida'): REC BW MESA fechada — PRÉVIA antes do corte (toque escolhe, CORTAR/Enter põe no ar), VOLUME por fonte, 4 CENAS (fonte, PIP, GC e logo). CAÇA A ERROS: (1) segurança — o painel de controle montava HTML com o que o outro aparelho mandava; agora só ajustes de lista fixa, por texto; (2) o celular derrubava a ligação que ainda se formava a cada 'oi' repetido (trava de 9 s); (3) comandos e identificadores conferidos por formato e faixa. teste_gravador: 115 conferências, 0 falhas (comandos tortos, estado malicioso, código repetido, 7ª fonte, tirar fonte no ar, religar celular). Regra 443. Relatório docs/relatorios-area/2026-12-23-plataforma-rec-bw-ao-vivo-controle-mesa.md. NÃO provado: aparelhos, OBS e canal de avisos reais.
- 23/12/2026 21:54 · Claude: Claude (dono: 'opção de gravação com áudio interno. Sem mic ligado mas com a mídia interna que tocar do próprio aparelho'): REC BW (BETA), gravador de tela do Android — SOM DO APARELHO (sem microfone): grava o que estiver tocando no celular (captura de reprodução do Android 10+). A imagem vai para um arquivo provisório, o som é codificado em AAC estéreo à parte e no PARAR os dois são juntados sem recomprimir no MP4 da galeria ('juntando…'). Na página, 'Som do aparelho' e microfone se excluem; ponte versão 3 (iniciarSom). Apps que proíbem a captura saem mudos. O vídeo que o dono mandou (63 s, 864×1920, microfone) prova o gravador nativo no Xiaomi dele. NÃO provado: o som interno no aparelho (aqui só a montagem e a ponte imitada).
- 23/12/2026 22:17 · Claude: Claude (dono no Xiaomi: 'a gravação de tela tá falhando na pausa para gerar o arquivo. Aviso: Não dá para gravar neste aparelho… revise e corrija'): REC BW (BETA) — ao PARAR com o som do aparelho, o Android chamava o encerramento uma SEGUNDA vez (aviso de que a projeção parou) enquanto a imagem e o som ainda eram juntados, e essa segunda chamada apagava o vídeo. Agora há trava enquanto junta; se juntar falhar, o vídeo é salvo só com a imagem em vez de se perder; o aviso de erro passa a mostrar o motivo. Regra 444. NÃO provado: aparelho (a correção veio da leitura do código; o defeito bate com o sintoma).
- 23/12/2026 22:57 · Claude: Claude (dono, com vídeo do Xiaomi: 'carrega bugado versões antigas e depois abre a versão nova… teste de otimização do app'): ABERTURA — cortina no modos.js: o HTML de base das ferramentas não aparece mais cru (era a 'versão antiga' de 2–3 s); fica um sinal de carregando até o código da página rodar, com trava de 7 s. DESEMPENHO medido nas 84 páginas (medir_desempenho.py novo): roda da página principal parada deixa de desenhar a 60 q/s (20/s, zero escondida); relógio do ao vivo do REC BW só transmitindo. teste_abertura.py novo (10 páginas em rede lenta, 0 quadro cru). Regra 445. Relatório com achados e 3 propostas que esperam o 'sim' (sw.js cache primeiro para arquivo com ?v=, modelos da colagem sob demanda, assistente depois da abertura): docs/relatorios-area/2026-12-23-plataforma-desempenho-abertura.md. NÃO provado: aparelho do dono.
- 24/12/2026 00:07 · Claude: Claude (dono: 'sim' às 3 propostas de desempenho): (1) sw.js — código com versão (.js/.css com ?v=) sai do aparelho na hora e é conferido na rede por trás; páginas continuam rede primeiro; guarda-volumes próprio que não é apagado a cada publicação e joga fora as versões antigas do mesmo arquivo. No teste, com a rede a 0,6 s por arquivo a página principal monta em 0,1 s na 2ª abertura; arquivo mudado sem subir o ?v= aparece na abertura seguinte. (2) Foto colagem — a maior travada ao abrir era o 'grão' das 8 fotos de exemplo (um seno por ponto): virou conta de inteiros e cada foto só é desenhada quando usada (860 → 116 ms de código no celular imitado). (3) O assistente entra depois que a página abriu e o aparelho ficou livre. CORTINA corrigida: esconde com opacidade em vez de visibility (com visibility a fonte só baixava depois e a página redesenhava atrasada; um teste de toque falhava 1 em 4). teste_sw.py novo. NÃO provado: aparelho do dono.
<!-- /ULTIMAS -->
