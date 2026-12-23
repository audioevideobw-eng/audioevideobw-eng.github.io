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
- `sw.js`: Supabase e APIs externas NÃO passam pelo cache; páginas, JS e CSS rede primeiro.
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
- 23/12/2026 01:39 · Claude: Claude · EDITOR: v140 (dono, 🩺 Android 23/12: take do iPhone vira e desvira na linha do tempo e sai de cabeça para baixo): CAUSA ACHADA — take com Cor, Cor avançada ou Chroma key era virado na vertical quando o quadro vinha do motor (o WebGL ignora o giro nesse tipo de quadro); consertado na prévia e no arquivo, no PC e no celular; o 🩺 diz quais takes têm cor, chroma ou máscara. teste_video_cor_virada novo. NÃO provado: Android do dono com o arquivo real. Relatório docs/relatorios-area/2026-12-23-editor-v140-cor-virava.md
- 23/12/2026 02:10 · Claude: Claude (dono: 'a tela não é gravada na edição de fotos… Sim'): 🩺 DIAGNÓSTICO GERAL em qualquer ferramenta (bw-diag.js novo) — liga pelo ENVIAR FEEDBACK ou ?diag=1; grava em texto cada toque com o nome do botão, a resposta da tela, tela parada, erros, avisos do app, página que caiu, memória e tamanho das imagens abertas; 📌 MARCAR o momento; continua ao trocar de página; nunca grava foto, nome de arquivo nem o que foi digitado; no editor de vídeo vale o 🩺 dele. teste_diag_geral novo. NÃO provado: aparelho real; filmar a tela em vídeo ficou de fora (celular não deixa pela página).
- 23/12/2026 02:25 · Claude: Claude (dono: 'passei raiva tentando abrir um PDF… faça tudo'): BW PDF ganhou a aba 📖 LER — leitor no aparelho: rolar, zoom (botões e pinça), ir para a página, buscar no texto com a ocorrência marcada, tela cheia (no celular já abre assim), compartilhar, PDF com senha e volta à página onde parou; PDF grande não pesa (só desenha as páginas de perto). App instalado no computador passa a aparecer no 'Abrir com' de PDF (manifest file_handlers). pdf-ler.js e teste_pdf_ler novos. NÃO provado: aparelho real; pinça só no dedo de verdade.
- 23/12/2026 02:27 · Claude: Claude (dono: 'faça tudo'): APP ANDROID — o BW passa a aparecer no 'Abrir com' e no 'Compartilhar' de PDF e abre o arquivo direto no leitor (BwAbrir.java novo, filtros no manifesto; a página busca o arquivo em pedaços e a cópia temporária é apagada). Só chega aos aparelhos com a versão nova do app. NÃO provado: aparelho real (aqui só a montagem e a ponte imitada).
- 23/12/2026 02:31 · Claude: Claude (dono: 'gravar a tela e seu áudio interno ou externo… faça tudo'): GRAVADOR DE TELA novo (Marketing → GRAVADOR DE TELA; gravador.html, gravador.js) — no computador grava a tela + som do computador + microfone (do aparelho ou externo, à escolha) num arquivo só, com pausar, prévia, baixar e compartilhar; no celular a página não consegue filmar a tela (o navegador não deixa): grava o áudio do microfone e ensina o gravador do aparelho. Tudo no aparelho. teste_gravador novo (arquivo conferido com ffprobe). NÃO provado: Chrome de verdade com o som do computador; app do PC; gravador de tela dentro do app Android ficou de fora (precisa de parte nativa e de declaração no Google Play).
- 23/12/2026 08:24 · Claude: Claude: GRAVADOR DE TELA — dentro do app BW do PC a dica explica que a gravação pega a tela inteira onde a janela está, com o som do computador (o app 1.9.95 entrega a tela sem a janela de escolha do navegador).
- 23/12/2026 08:27 · Claude: Claude · EDITOR: v141 (dono: 'faça um relatório com tudo que já fizemos… crie uma regra de testes'): RELATÓRIO GERAL do editor (18/11 a 23/12), MATRIZ DE TESTES nova (teste_video_matriz: cada ferramenta tocando × parada × arquivo, e som; regra 442) e conserto do que ela achou — no PC, parado no meio de uma transição, o take que sai ficava preto. 888 conferências, 0 falhas. NÃO provado: aparelhos reais. Relatório docs/relatorios-area/2026-12-23-editor-v141-matriz-de-testes.md
- 23/12/2026 08:36 · Claude: Claude (regra do dono: site, Android e PC juntos): APP BW 1.9.95 a partir do pacote PUBLICADO 1.9.94 — PDF pelo 'Abrir com' do Windows abre direto no leitor (ponte BWAbrirNativo no programa, igual à do Android; o instalador registra o BW no 'Abrir com' de .pdf sem virar padrão), GRAVADOR DE TELA funciona dentro do app (tela onde a janela está + som do computador), cópia sem internet com o site de hoje; teste-abrir-pdf novo (sha256 do arquivo igual na página) e teste-app ✓; BW-Setup.exe 1.9.95 gerado no PC do dono e publicado (52,3 MB, versão conferida dentro do .exe). NÃO provado: Windows de verdade ('Abrir com' e som do computador no app). teste-electron do pacote já falhava 1 conferência antes desta versão (BW CENTRAL abre app-inicio).
- 23/12/2026 08:41 · Claude: Claude (regra do dono: site, Android e PC juntos): Google Play — .aab 1.0.316 (artefato do run 316, com o 'Abrir com/Compartilhar' de PDF) levado do GitHub para o Play Console pelo navegador do app, notas pt-BR, enviado para revisão no teste fechado Alpha, 100% dos testadores (só o aviso normal do arquivo de desocultação). O 1.0.309 foi aprovado às 00:46 e continua no ar até a nova aprovação. Receita completa no METODOS. Gravador de tela DENTRO do app Android NÃO foi feito: lista do que falta nas pendências (parte nativa + declaração no Play com o 'sim' do dono + aparelho real).
- 23/12/2026 08:49 · Claude: Claude (dono: 'pode fazer'): GRAVADOR DE TELA NO ANDROID, 1ª etapa — apk de TESTE separado (montagem 'tela', instala ao lado do BW da loja como 'BW Tela (teste)', downloads/BW-Android-tela.apk): o Android grava a tela (e o microfone, se marcado) direto num MP4 da galeria (Movies/Brightway), com aviso e botão PARAR (BwTela.java, BwTelaServico.java em src/tela); a página do gravador usa a ponte quando ela existe. A versão da LOJA não leva o serviço nem as permissões (Play segue liberado). Som interno do aparelho fica para a 2ª etapa. NÃO provado: aparelho real (aqui só a montagem e a ponte imitada).
<!-- /ULTIMAS -->
