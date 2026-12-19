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
- **Entregas:** tutoriais e manual só depois de o dono testar e APROVAR. App do PC (pacote + BW-Setup.exe) só no fim do dia
  (o Claude tem permissão de gerar o .exe sozinho no PC do dono).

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
- 17/12/2026 17:25 · Claude: Claude · EDITOR: v127 (dono: 'sim'): CURVA DE VELOCIDADE — a velocidade muda dentro do take (Herói, Montagem, Bala, Acelerar, Frear + Sem curva) no painel VELOCIDADE (PC e celular). O take é refeito no aparelho com a curva (imagem e som; o som muda de tom junto), os takes seguintes andam junto sem buraco e Sem curva volta ao original; até 60 s por take. Reverso e curva agora usam a mesma base (refazer). teste_video_curva novo. Relatório docs/relatorios-area/2026-12-17-editor-v127-curva.md
- 17/12/2026 17:51 · Claude: Claude · EDITOR: v128 (dono: 'sim'): BATIDAS DA MÚSICA — na música (painel no PC, faixa › Batidas no celular): MARCAR AS BATIDAS ouve a música no aparelho e marca cada batida (pontinhos na linha do tempo, andam com o take); os takes grudam nas batidas ao arrastar e ao esticar; ENCAIXAR OS TAKES NAS BATIDAS corta os takes da camada principal para trocar a cada 1, 2 ou 4 batidas, sem buraco. teste_video_batidas novo. Relatório docs/relatorios-area/2026-12-17-editor-v128-batidas.md
- 17/12/2026 18:16 · Claude: Claude · EDITOR: v129 (dono: 'sim'): REENQUADRAR SOZINHO — take mais largo que o formato (ex.: deitado num Reels) ganha pontos de Movimento que mantêm o assunto no centro: 🙂 SEGUIR A PESSOA (cabeça, modelo de corpo do MediaPipe, no aparelho) ou ↔ SEGUIR O MOVIMENTO (o que mais se mexe, sem baixar nada); caminho suavizado, editável em Movimento; TIRAR volta como estava. Painel no PC, faixa › Reenquadrar no celular. teste_video_reenquadrar novo. Relatório docs/relatorios-area/2026-12-17-editor-v129-reenquadrar.md
- 17/12/2026 19:08 · Claude: Claude · EDITOR: v130 (dono: 'sim'): ESTABILIZAR — tira o tremido da câmera na mão (Leve 5%, Média 10%, Forte 16% de zoom para a borda não aparecer): mede o deslocamento entre quadros (30 qps, 160 px), suaviza o caminho e refaz o take; som igual; Sem estabilizar volta ao original; até 60 s; não corrige giro. Painel no PC, faixa › Estabilizar no celular. teste_video_estabilizar novo (tremido −70%). Relatório docs/relatorios-area/2026-12-17-editor-v130-estabilizar.md
- 17/12/2026 20:36 · Claude: Claude · EDITOR: v131 (dono: 'sim'): ◆ NA COR — cada ajuste fino da cor (exposição, temperatura, saturação…) ganha ◆ igual ao Movimento: a cor muda aos poucos entre os pontos ao longo do take (na prévia e no arquivo exportado). PC: ◆ ao lado de cada barra da cor + TIRAR OS PONTOS DE COR; celular: ◆ na barra Ajustar. Dividir mantém os pontos nos dois pedaços; Tirar o movimento não apaga a cor. teste_video_corkf novo; teste_video_rapido atualizado. Relatório docs/relatorios-area/2026-12-17-editor-v131-cor-pontos.md
- 17/12/2026 21:04 · Claude: Aula nova bonus-5-prompts-muse (5 prompts para organizar seu Instagram com a Muse, carrossel do @bwhubpro, dono: 'vamos postar') na trilha Primeiros passos na prática, aberta sem login, + material prompts-muse (PDF 6 pág.) com BAIXAR. Link do direct: academia.html#a=bonus-5-prompts-muse, código carrossel-5-prompts.
- 17/12/2026 22:42 · Claude: Claude (dono: 'faça isso aqui' / 'funcionou'): DIRECT DESTRAVADO. A Meta tinha bloqueado a conta de desenvolvedor (atividade incomum); o Claude abriu a confirmação e pediu o código por e-mail, o dono digitou. Painel do ADM verde, rodada 22:38, a chave (usuário do sistema) continuou valendo; a fila saiu às 22:34 (AULA, VÍDEO, MUSE). Teste com comentário real de AULA nos dois posts dos 5 prompts: ok (dono). Receita em docs/METODOS.md.
- 18/12/2026 20:45 · Claude: Claude · EDITOR: v132 (dono: separar e limpar): TRANSIÇÃO só com PRÉVIA — o painel TRANSIÇÃO DE ENTRADA do take (PC e folha do celular) virou cartões vivos com a prévia rodando (duração em cima), a lista só com nomes saiu do painel, do menu do take e do menu da emenda (agora abrem esse painel). MOVIMENTO e KEYFRAMES separados: ➚ MOVIMENTO = prontos (entrada, durante, saída + ✕ TIRAR O MOVIMENTO PRONTO, que mantém os pontos livres); ◆ KEYFRAMES = velocidade, pontos ◆ por ajuste e ✕ TIRAR TODOS OS PONTOS. Mesmos dados (c.kfm/c.kf). Faixa do celular e controle.html com Movimento e Keyframes. teste_video_transicao_previa novo; movimento e keyframes ajustados.
- 18/12/2026 21:12 · Claude: Claude · EDITOR: v133 (🩺 Android 18/12: app fechou no render e Projetos e Mídia voltaram vazios — o banco do editor sumiu; dono: 'SIM'): GUARDAR À PROVA DE QUEDA — grava só depois de abrir o guardado, strict, na hora antes do render e ao sair da frente, erro vira aviso + 🩺; CÓPIAS DE SEGURANÇA automáticas em Projetos › 🛟 (a cada 2 min, antes do render, antes de abrir sem mídia); 2ª cópia do projeto fora do banco (localStorage) que volta sozinha se o banco sumir, e o mesmo vídeo reimportado volta para os takes; pede armazenamento protegido (storage.persist); queda no render detectada ao reabrir (🩺 RENDER_CAIU/BANCO_APAGADO); Android fecha os players da prévia antes do render. teste_video_queda novo. Relatório docs/relatorios-area/2026-12-18-editor-v133-salvar.md
- 19/12/2026 10:51 · Claude: Claude (dono: 'é possível enviar a versão atualizada… faça isso'): Google Play — .aab 1.0.289 (artefato do run 289) levado direto do GitHub para o Play Console pelo navegador (link assinado → fetch na página → deflate-raw → input do .aab), notas pt-BR, enviado para revisão no teste fechado Alpha (aviso só de arquivo de desocultação, normal). Lista Testadores BW: +2 (24); 3 e-mails recusados pelo Google (sem conta Google).
<!-- /ULTIMAS -->
