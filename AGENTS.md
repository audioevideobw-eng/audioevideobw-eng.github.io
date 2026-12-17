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
- 13/12/2026 16:55 · Claude (dono: "pode ser só para os PRO" no colar relatório; "aparece um presentinho, ele clica, o presente se abre com uma luz e efeitos, o assistente aparece e
  diz: agora você é PRO por 7 dias, aproveite… melhor que voucher… gera automaticamente e começa a correr o tempo"): PRESENTE DE 7 DIAS DE PRO para toda conta (nova ou antiga),
  uma vez por conta, aberto quando a pessoa quiser. Botão do presente ao lado do selo PRO (topo e menu; no celular ocupa o lugar do selo) e em Configurações → Meu plano; tocar
  mostra a caixa, tocar na caixa chama bw_presente_abrir e roda a animação (tampa voa, raios de luz, faíscas, o assistente sobe e fala a frase; diz até quando vai o PRO);
  o plano vira PRO na hora e o botão some. pro.html conta do presente. SQL docs/sql/2026-12-13-presente.sql (tabela bw_presentes sem regra, função bw_presente_abrir atômica,
  bw_plano_meu devolve presente novo/aberto/nao; PRO sem prazo não tem presente; PRO com prazo soma 7 dias) ESCRITO, NÃO RODADO: sem ele nada aparece. Teste novo
  docs/testes/teste_presente.py (1280/390/360, banco simulado) e teste_layout 0 falhas; vigia ✅. NÃO testado no ar nem com a voz em aparelho real. layout.js v121,
  brightway.css v58, bw-plano.js v2, sw v462. PENTE FINO 399: benefício dado uma vez por conta = tabela com a conta como chave + função definer que grava de forma atômica
  (insert … on conflict do nothing + row_count) e só então muda o plano; mostrar a caixa não ativa nada — ativa o toque de abrir; a animação só roda depois do "ok" do servidor.
- 13/12/2026 17:05 · Claude (dono, print do celular: "ícone de redes sociais não existe"): em Marketing o atalho era um botão de texto solto no título; virou o bloco REDES SOCIAIS (1º da lista, verde) com o ícone de app dentro, igual aos outros. teste_redes 0 falhas; vigia ✅. sw v463.
- 13/12/2026 17:15 · Claude (dono: "Sim"): PRESENTE DE 7 DIAS NO AR. SQL docs/sql/2026-12-13-presente.sql rodado no Supabase (SHA-256 bd38bd98… conferido no editor; 1 linha de conferência). Teste no ar — visitante: abrir o presente, ler a tabela e ler o plano = 401; logado (dono): tabela bw_presentes = permission denied e bw_plano_meu devolve presente "nao" (PRO sem prazo, como previsto). NÃO testado: abrir o presente de verdade (precisa de uma conta FREE; o Claude não cria contas). Proteções contra várias contas (código por e-mail, um por aparelho) NÃO feitas por decisão do dono ("o uso da API só ocorre quando o sistema é utilizado"); fica o teto de US$ 180/mês.
- 13/12/2026 17:20 · Claude (dono: "crie o ícone de app e disponibilize no BW Hub Pro para app separado"): app BW REDES (id redes, roxo, Pacote Gestão) no catálogo (bw-apps.js, com `desde`), ícones e manifesto (icons/apps/redes), abertura própria (app-inicio), abre sozinho (?app=redes, com o assistente) e o cartão de Marketing ganhou o ícone do app. central, app_inicio (24 apps), redes, layout, apps_gestao 0 falhas; vigia ✅. App do PC (lista.json, .ico, DESTINOS): no pacote do fim do dia. layout.js v122, bw-apps v11, bw-solo v7, app-inicio v7, sw v464.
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
- 13/12/2026 18:25 · Claude (dono: "sim"): MURAL NO AR. SQL docs/sql/2026-12-13-mural.sql rodado no Supabase (SHA-256 f8875451… conferido no editor; aviso "destructive operations" = troca da regra de tipos e das políticas do próprio mural). Teste no ar — visitante: ler bw_mural = 401; logado (dono): ler ok, link de fora das 4 redes recusado (23514), aviso de TESTE criado, alterar = permission denied, apagado (0 linhas sobrando). NÃO testado com duas contas reais nem o convite do tipo REDES.
- 13/12/2026 18:50 · Claude (dono: "faça o seu que eu vou fazer testes"): MURAL — fechamento do meu lado. Redes sociais: botão 📣 em cada post com link avisa as conexões pelo mural (confirm antes; mesmo BWMural.criar). Privacidade (item 5) e Segurança e seus dados (tabela de compartilhamentos) ganharam a linha do mural. Tour: novidades MURAL DAS CONEXÕES e PRESENTE DE 7 DIAS DE PRO. Texto das mudanças do dia entregue ao dono para a equipe de marketing. teste_redes (+3), tour, mural 0 falhas; vigia ✅. redes-pagina v2, bw-tour v9, sw v466. NÃO feito: escolher para quem vai o aviso (aguarda decisão do dono; pede SQL).
- 13/12/2026 23:45 · Claude (pedido do marketing + dono: "um local fora aula, mas de fácil visualização para quem acessar o app atrás de conhecimento"): GUIAS E PROMPTS —
  material de post que não é aula (formato Guia/Prompts/Checklist, "Do post: …", capa opcional, sem aula) ganha seção própria: faixa 📚 GUIAS E PROMPTS no alto da BW Academia
  (antes dos cursos, com e sem conta), seção no topo de Todos os materiais (separada de "Materiais das aulas") e na página Comece por aqui. Link próprio materiais.html?m=<id>
  (o painel de origem já conta pelo id); pdf vazio = página "chega em breve" — o link já vale antes do arquivo. 1º: like-nao-paga-boleto (PDF ainda não entregue).
  teste_materiais (+8) e teste_academia 0 falhas; vigia ✅. academia-materiais v5, materiais v5, academia v11, sw v467.
- 17/12/2026 13:17 · Claude: AGENTS.md otimizado (dono: "otimizar como planejado"): de 793 KB para ~18 KB (regras gerais, fechamento, índice e 10 últimas). PENTE FINO no arquivo mestre docs/regras/PENTE-FINO.md (423 regras; 41 que estavam só no diário recuperadas) + 37 arquivos por área em docs/regras/ gerados por docs/automacoes/regras-por-area.py; diário em docs/diario/; pendências em docs/PENDENCIAS.md; script de fechamento docs/automacoes/fechar.py; skill bw-plataforma em docs/skill/.
- 17/12/2026 15:14 · Claude: Divisão de tarefas (dono: "autonomia para mexer só na parte referente ao editor de vídeo"): a sessão do projeto BW Editor de vídeo passa a alterar e publicar sozinha os arquivos do editor (lista no AGENTS.md); arquivos comuns, SQL, apps e outras páginas continuam com a plataforma; regras para conflito no sw.js e no diário.
<!-- /ULTIMAS -->
