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
- 22/12/2026 08:32 · Claude: Claude · PLATAFORMA no EDITOR (liberação do dono: 'faça você a parte de bug e construção da máscara'; publicar: 'sim'): v134 MÁSCARA NOVA no modelo CapCut — a forma nasce pronta no meio; na prévia arrasta, estica pelas bolinhas e gira (pinça e dois dedos no celular); 9 formas (retângulo com cantos, círculo, faixa, linha, coração, estrela, triângulo, losango, mão livre) + 4 atalhos de MEIA TELA; borda suave de verdade; ◆ keyframes na máscara; modo DESFOCAR A ÁREA; toque curto não apaga mais. Projeto antigo abre igual. teste_video_selecao reescrito, teste_video_mascara_export novo. Relatório docs/relatorios-area/2026-12-22-editor-mascara.md; estudo de usabilidade docs/ESTUDO-MASCARA-USABILIDADE-2026-12-22.md. NÃO provado: aparelho real.
- 22/12/2026 09:21 · Claude: Claude · PLATAFORMA no EDITOR (dono: 'faça o rastreio' · 'deve funcionar profissionalmente, use projetos validados como base'; publicar: 'sim'): MÁSCARA SEGUE O OBJETO — em Máscara › SEGUIR O OBJETO: o que está dentro da máscara, rosto ou mão; segue posição, tamanho e giro (escolha); rastreia o take inteiro para a frente e para trás, avisa quanto perdeu quando algo passa na frente e retoma sozinho; arrastar na prévia continua valendo; vale no arquivo exportado. Rastreio de ÁREA novo no bw-rastreio.js (Lucas–Kanade em pirâmide + Median Flow + retrato 16×16, métodos do OpenCV/TLD reescritos em JS). teste_video_mascara_rastreio novo. Relatório docs/relatorios-area/2026-12-22-editor-mascara-rastreio.md. NÃO provado: aparelho real e vídeo real de evento.
- 22/12/2026 10:09 · Claude: Claude · EDITOR: v136 conferência da máscara que segue com a IA de verdade — MÃO nunca era achada (agora acha, na máscara e nos elementos); ROSTO segue a pessoa em que a máscara foi posta quando há duas na cena e não encolhe quando os ombros somem. teste_video_rastreio consertado (o erro era do teste), teste_video_mascara_rosto_mao novo. Relatório docs/relatorios-area/2026-12-22-editor-rosto-e-mao.md. NÃO provado: aparelho real e vídeo real de evento.
- 22/12/2026 13:01 · Claude: Claude · EDITOR: v137 (dono: 'sim'): LIMPAR A VOZ COM IA (Leve, Médio, Forte, no aparelho, igual no arquivo; o filtro simples continua), RECORTE DE PESSOA SEM AURÉOLA (borda suave, até 30 quadros/s na placa; análise antiga continua, ANALISAR DE NOVO para melhorar) e AVISO DE PLACA FRACA ao exportar (só Windows). teste_video_voz_ia e teste_video_recorte_placa novos. Relatório docs/relatorios-area/2026-12-22-editor-voz-recorte-placa.md
- 22/12/2026 14:33 · Claude: Claude · EDITOR: v138 (🩺 Android 22/12: render em 4K derrubou o app e, de novo, o banco do editor voltou vazio — sobrou só a música): TAKE SEM ARQUIVO NÃO SOME MAIS (fica marcado e o 🔗 RELIGAR da biblioteca põe o vídeo de volta, pelo nome ou um por um; P.mi guarda nome/tamanho/duração); COFRE no Android: vídeos importados e cópias leves vão para os arquivos do site (OPFS), fora do banco — se o banco sumir, biblioteca e takes voltam sozinhos; render acima de Full HD no celular pergunta antes (OK = Full HD); 🩺 com espaço do site, cofre, mídias sem arquivo e a queda no render (notas do começo não se perdem mais); o religar da v133 agora grava a mídia. teste_video_queda ampliado. Relatório docs/relatorios-area/2026-12-22-editor-v138-cofre-religar.md
- 22/12/2026 15:26 · Claude: Claude (dono: 'sim'): EDITOR DE FOTOS — MÁSCARA no modelo da do vídeo (9 formas, meia tela, arrastar/esticar/girar na foto, só a área/esconder/desfocar, borda suave; na foto e nas camadas); RECORTE POR COR (tocar na cor ou AUTOMÁTICO, até 6 cores, PNG NA EDIÇÃO vira camada, baixar PNG, outra foto no fundo; fotos-recorte.js novo, tudo no aparelho); opções que apareciam cortadas no celular consertadas (texto longo no ⓘ, CURVAS inteira, botão principal primeiro); alças da camada brancas. teste_fotos_recorte novo. NÃO provado: iPhone real.
- 22/12/2026 16:03 · Claude: Claude (dono: 'Sim'): FOTO COLAGEM — 52 modelos novos de NATAL (35) e ANO NOVO (17), feitos a partir do formato das referências do dono, com desenho e textos próprios; 34 grades, fundos (pinheiro, luzes, noite de neve, xadrez, tricô…), 8 estilos de moldura e dezenas de peças; de novembro a janeiro abrem a lista e o ano se atualiza sozinho. PERSONAGENS VIVOS: Papai e Mamãe Noel, boneco de neve, rena, biscoito e trenó reagem ao toque e acenam no vídeo; tocar no fundo solta neve ou fogos. CARTÃO INTERATIVO em tela cheia e em arquivo .html sem internet, com música de domínio público. Item ATRÁS DAS FOTOS. colagem-natal.js novo, teste_colagem_natal novo. NÃO provado: iPhone real; no iPhone o .html aberto pelo WhatsApp pode ficar parado.
- 22/12/2026 16:13 · Claude: Claude (dono: 'Sim'): SEGURANÇA (auditoria do relatório da Muse) — rotina dos avisos por e-mail só roda com chave guardada no Vault do banco, resposta sem dado de ninguém e teste limitado a 3 por dia; CONFIRMAÇÃO DE E-MAIL na conta nova, com MANDAR DE NOVO na tela de login; app Android sem a sessão e as chaves de IA no backup do Google; privacidade com todas as empresas que recebem dados (Anthropic faltava) e aviso de incidente; docs/PLANO-INCIDENTE.md. NÃO provado: backup do Android no aparelho.
- 22/12/2026 16:18 · Claude: Claude (dono: 'Sim'): e-mails de login do Supabase em português (Confirme o seu e-mail na Brightway / Crie uma senha nova na Brightway), cópia em docs/supabase/emails. NÃO provado: recebimento em caixa de entrada real com o texto novo.
- 22/12/2026 16:51 · Claude: Claude (dono: 'Publique'): FOTO COLAGEM no celular refeita no molde do editor de fotos — colagem ocupa a tela, ferramentas só como ícone, tipos e estilos rolam para o lado, uma barra por vez, formato em ícone, sem textos de explicação; ▶ PREVIEW em tela cheia com barra da animação e VOLTAR (celular e PC); ＋ da foto abre a galeria daquele lugar e ⇄ troca a mídia; destaque branco; trocar foto não repete mais em outro lugar. colagem-cel.js e teste_colagem_celular novos. NÃO provado: iPhone real.
<!-- /ULTIMAS -->
