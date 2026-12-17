# BRIGHTWAY — DOCUMENTO DE PASSAGEM (backup completo do trabalho)

**Data:** 17/12/2026 · **Último commit do site:** `178d3ed` · **Editor de vídeo:** v124 · **App do PC:** 1.9.92 · **App Android:** 1.0.278

Este arquivo foi feito para um chat NOVO entender e continuar todo o trabalho sem ter visto nada antes.
Ele é o resumo guiado. O detalhe completo (cada erro, cada solução, cada dia) está nos arquivos do pacote
`Brightway-backup-2026-12-17.zip` (lista no fim) e no próprio repositório no GitHub.

> **Para o novo Claude:** leia este arquivo inteiro primeiro. Depois, antes de mexer numa área, leia em
> `PENTE-FINO.md` (ou `AGENTS.md` do repositório) as regras dessa área. Responda SEMPRE em português,
> curto, direto e descontraído — o dono quase sempre está no celular.

---

## 0. COMO RETOMAR EM 5 PASSOS

1. Clonar o repositório do site: `audioevideobw-eng/audioevideobw-eng.github.io` (branch `main`).
   Se o chat tiver a ferramenta `add_repo`, chamar com owner `audioevideobw-eng`, repo `audioevideobw-eng.github.io`.
2. Ler `CLAUDE.md` → ele manda ler `AGENTS.md` (regras combinadas, PENTE FINO, diário e pendências).
3. Ler `docs/METODOS.md` (receitas que funcionaram: como testar, armadilhas, trechos de código).
4. Ver a seção **13 (Estado atual e pendências)** deste arquivo e perguntar ao dono por onde seguir.
5. Toda mudança termina no **FECHAMENTO** (seção 8): versão `?v=`, `sw.js`, vigia, teste, diário, commit, push.

---

## 1. O DONO E COMO TRABALHAR COM ELE

- **Marcos Bonfá**, mineiro, ~34 anos, audiovisual desde os 14. Empresa **BW Audiovisual / BW Produções**
  (sigla BW se fala "bê dáblio"). Foco: transmissão de eventos corporativos; também ensaios e eventos.
  Faz 25–30 eventos por ano. Clientes principais: Arte Eventos, Golden Digital Eventos, Escolinha na TV.
- Redes: Instagram @marcosbonfa.fotografia, TikTok @marcosvbonfa; perfil da plataforma **@bwhubpro**.
  E-mail de contato da plataforma: brightwayhubpro@gmail.com.
- **Jeito de falar com ele:** português sempre (até as mensagens de andamento), curto, sem jargão,
  descontraído. Pergunta de aprovação vai no FIM, num parágrafo só, em palavras simples, sem links.
- Ele testa no **Android (app APK)**, no **iPhone (PWA)** e no **PC (app BW)**, e manda relatórios pelo
  botão de feedback / 🩺 diagnóstico. Fala "faça tudo" quando quer que o Claude toque sozinho.
- Gosta de: modelo híbrido com IA (IA ajuda, mas ele grava e edita), visual moderno da marca, botões
  que acendem, tudo testado de verdade antes de dizer "pronto".

---

## 2. O QUE É A BRIGHTWAY (produto)

Plataforma web (PWA) + app de PC + app Android para pequenos negócios e criadores, nascida das
necessidades da BW. Endereço: **https://audioevideobw-eng.github.io** (domínio próprio
**bwhubpro.com.br** registrado em 11/12/2026, virada marcada para sábado 19/12 — ver seção 5).

**Dois ambientes que nunca se misturam (regra 116):**
- **MINHA EMPRESA (PJ, azul #4C8DFF):** lançamentos PJ, painel financeiro PJ, indicadores, pró-labore,
  configuração fiscal, MEU CNPJ, eventos, gestão de pessoas (equipe, cachês), orçamentos, CRM/funil,
  agente de vendas, redes sociais, marketing.
- **MINHA CASA (PF, verde #2FD08A):** lançamentos PF, orçamento familiar, contas a pagar, reserva,
  investimentos, painel PF.

**Página principal:** o robô (o ASSISTENTE) no centro, telas de vidro girando (Meu negócio, Gestão de
casa, Marketing, Ferramentas), caixa de pedido do assistente, 6 lugares de atalho configuráveis.

**BW HUB PRO (central.html, antes "BW Central"):** como a Creative Cloud — o BW APP é o combo e cada
ferramenta é um app separado que se instala/desinstala (só mostra/esconde; nada é apagado). 24 apps:
BW VÍDEO, REELS, FOTOS, COLAGEM, IMAGEM (Criador IA), MOTION, TELAS, 3D, ÁLBUM 3D, PERSONAGENS, PROMPT,
PRESS KIT, TEXTO, LEGENDAS, ORÇAMENTO, GESTÃO NEGÓCIO, GESTÃO CASA, EVENTOS, CRM, LEITOR, PDF,
INVESTIMENTOS, REDES, ACADEMIA IA. Cada app pode abrir sozinho (`?app=ID`), tem página de abertura
(`app-inicio.html?app=ID`) e ícone próprio (bwapp.html / atalho .lnk no PC).

**Planos:** FREE e PRO (assistente com Claude Sonnet, ações avançadas). PRO por voucher (ADM gera) ou
presente de 7 dias (uma vez por conta). Pagamento automático ainda NÃO existe (Mercado Pago/Hotmart planejados).

**Principais ferramentas (páginas):**
| Área | Páginas |
|---|---|
| Criação | `video.html` (editor de vídeo, o mais trabalhado), `fotos.html` (editor de fotos com camadas, IA, RAW, PSD), `colagem.html` (foto colagem e carrossel), `criador.html` (convites/posts/flyers com IA), `motion.html` (estúdio de motion), `motions.html` (107 motions com prompt), `telas.html`, `3d.html` (estúdio 3D + gerador 3D no PC), `album3d.html`, `reels.html` (BW Reels Pro + Quadro de História + Modo Diretor), `personagens.html`, `promptia.html`, `presskit.html` + `kit.html` (link público) |
| Documentos | `pdf.html` (fotos→PDF, juntar, separar, assinar, marca d'água, comprimir, tarja, pesquisável, comparar), `leitor.html` (contas por foto/PDF/boleto), `propostas.html` (orçamentos), `assistente.html` (texto), `transcricao.html` |
| Gestão | `lancamentos.html`, `financeiro-painel.html`, `indicadores.html`, `prolabore.html`, `fiscal.html` + `contador.html`, `cnpj.html`, `eventos.html`, `equipe.html`, `contas.html`, `orcamento.html`, `reserva.html`, `investimentos-painel.html`, `crm.html`, `captacao.html` (funil), `resultados.html`, `redes.html`, `conexoes.html` |
| Conta/sistema | `index.html`, `negocio.html`, `casa.html` (GERADAS por script — não editar à mão), `config.html`, `configadm.html` (ADM), `login.html`, `pro.html`, `seguranca.html`, `privacidade.html`, `termos.html`, `politica.html`, `tutoriais.html`, `academia.html`, `materiais.html`, `downloads.html`, `baixar.html`, `teste.html` (Testes e soluções), `controle.html` (controle do editor pelo celular) |

---

## 3. ARQUITETURA TÉCNICA

**Hospedagem:** GitHub Pages, repositório `audioevideobw-eng/audioevideobw-eng.github.io`, branch `main`.
HTML + JS puro (sem framework), páginas com módulos embutidos (`MOD['...']`) e arquivos em `assets/`.

**Banco e login:** Supabase, projeto `zdtnetplvdonogmdvarx`. No código só a chave pública
`sb_publishable_…`. Segredos (Groq, Anthropic, Cloudflare, Gemini, Gmail, IG_TOKEN) ficam em
Supabase → Edge Functions → Secrets.

**Dados do usuário:** tabela `user_data` (uma linha por chave por conta, RLS `auth.uid()`).
- `assets/bw-sync.js` é o coração: sincroniza aparelho ↔ nuvem **por item** (junta listas por id, lápides
  para apagados), cofre por conta, `antesDeSalvar(key, versao, valor)` (3 argumentos), `registrarAgora`,
  `urlSegura`, restauração de backup. **Nunca** upsert da lista inteira por cima da nuvem.
- Chave nova de dado do usuário → entra em `CHAVES` do bw-sync.js E no vigia.
- Chaves principais: `neg_*` (empresa: neg_fluxo, neg_eventos, neg_fixos, neg_equipe_pagamentos,
  neg_clientes, neg_propostas, neg_fiscal, neg_prolabore, neg_cnpj…), `casa_*` (casa_orcamento,
  casa_contas, casa_reserva, casa_fixos), `inv_lancamentos`, `mkt_*` (leads, modelos, redes, posts,
  perfis, config, presskit), `agenda_tarefas`, `agenda_feitos`, `reels_projetos`, `apps_inst`,
  `acad_progresso`. Preferências só do aparelho começam com `ui_`.

**Tabelas próprias (todas com RLS):** user_data, orcamentos, equipe_cadastros, equipe_presenca, fin_*,
bw_links, bw_eventos, bw_galerias, bw_feedback, bw_avisos_pref/envio, bw_ia_uso, bw_ia_img_uso,
bw_ia_claude_uso, bw_planos, bw_vouchers, bw_presentes, bw_pedidos, bw_milhas_ref, bw_trends,
bw_presskit_pub, bw_backup, bw_conexoes, bw_compartilhados, bw_mural, bw_fiscal_links/respostas,
bw_origens, bw_ig_estado/regras/respostas/posts. SQL de cada uma em `docs/sql/` (com data).

**Baldes (Storage):** `eventos-docs` (privado), `eventos-midia` (privado), `presskit-fotos` (privado),
`presskit` (público por token), `trends` (público, só ADM grava: amostras, narrações, sons, objetos, personagens).

**Edge Functions** (código em `docs/supabase/functions/`, publicadas pelo painel do Supabase conferindo SHA-256):
- `bw-ia` — IA de texto, áudio (Whisper) e visão. Níveis rápido/inteligente; FREE = Claude Haiku 30/dia,
  PRO = Haiku/Sonnet 300/dia, teto US$ 180/mês; reserva Groq (gpt-oss, llama). `?palavras=1` = tempo por palavra.
- `bw-ia-imagem` — Cloudflare FLUX.2 klein 4B; 15/dia (ADM 100); aceita chave da própria pessoa.
- `bw-ia-video` — Gemini (decupagem de vídeo), 200/dia.
- `bw-galeria` — galeria do cliente por token (links de 1 h).
- `bw-avisos` — e-mail diário (cron **PAUSADO** desde 16/12 a pedido do dono).
- `bw-ig-direct` — comentário → direct no Instagram (cron a cada 2 min).

**Service worker (`sw.js`):** Supabase e APIs nunca passam pelo cache; páginas/JS/CSS rede primeiro.
A cada mudança de CSS/JS: subir `?v=` em todas as páginas e o `CACHE` do sw.js.

**Segurança das páginas:** CSP em `<meta>` (gerada por `docs/automacoes/seguranca-paginas.py`),
bloco anti-moldura `#bwAntiMoldura`, referrer policy, bibliotecas de CDN com versão fixa + `integrity`.

**Vigia:** `python3 docs/vigia/vigia.py` confere ~todas as regras automáticas (imagens binárias,
bw-sync carregado, módulos, segredos, versões, ids repetidos, CSP, rede proibida em módulos locais…).
Roda também no GitHub Actions a cada push (abre Issue se falhar).

**Testes:** ~196 scripts Playwright em `docs/testes/` (rodar UM POR VEZ; todos importam `_sem_sri.py`,
que tira o selo de integridade no servidor local e liga modos de teste).

**Páginas geradas:** `negocio.html` e `casa.html` saem de `python3 docs/automacoes/gerar-ambientes.py`
(molde + `cartoes.json`). Nunca editar à mão.

---

## 4. LAYOUT, VISUAL E PADRÕES DE INTERFACE

- Paleta da marca: azul-marinho escuro (#0B1222 → #142544), âmbar #E8B54A, texto claro.
- **Modos de aparência** (`assets/modos.js` + `modos.css`): ~40 modos (dark, preto e branco = PADRÃO,
  claros, vidro e luz, jogos originais, datas especiais, painéis modernos, minha marca). Cor nova = variável
  `--m-*`, nunca cor escrita. Editores ficam sempre escuros.
- **Um aviso só:** `BWAviso(texto)` (layout.js) — frase curta (≤ 85 letras), no meio da tela, some sozinho.
- **Botões de ferramenta:** vidro em relevo sem fundo colorido, acendem no hover/toque; SALVAR fica verde.
- **Só o título** nas listas (`assets/bw-so-titulo.js`, lista LISTAS): cada item mostra o título, seta abre.
- **Setas de abrir/fechar** comuns (`data-seta`, BWDobras). Atenção ao `:where()` para não mudar força do seletor.
- **Modo foco** nas páginas de edição (sem menu/topo). **Tela fixa** (a mídia sempre à vista; painéis rolam).
- **Jeito livre** (`assets/bw-livre.js`): janelas arrastáveis/redimensionáveis, 8 alças nos itens (Shift proporcional).
- **Girar e virar** comum (`assets/bw-girar.js`). **Roleta de modelos** no celular (BWFerr.roleta).
- **Olho de privacidade** (esconde valores R$). **Acesso rápido** entre páginas do mesmo nicho.
- **Tour de primeiro acesso + Novidades** (`assets/bw-tour.js`).

---

## 5. APPS INSTALADOS E DOMÍNIO

**App do PC (BW):** pasta `bw-reels-studio` (no PC do dono: `Vídeos\bw-reels-studio`; cópia de trabalho do
Claude: `/home/claude/pac190/bw-reels-studio`). Programa **Electron** (BW.exe, `electron/main.mjs`,
núcleo `motor/app.mjs` criarNucleo). Faz: abrir a plataforma com login, render de vídeo/motion pelo FFmpeg,
conversão de vídeo do iPhone (NVENC), gerador 3D local (Hunyuan3D-2mini na placa NVIDIA — instalado e
funcionando no PC do dono, RTX 3050 6 GB), legendas offline, BW SKILL, IA de vídeo com chave do usuário,
uso sem internet (`site-offline.zip`), atualização automática (`downloads/app-versao.json` + sha256).
- Lançar versão: subir `VERSAO` em `motor/app.mjs` e `AppVersion` no `instalador.iss`; refazer cópia sem internet;
  `node motor/teste-app.mjs`; `python3 docs/automacoes/publicar-app.py --pacote … --novidades …`.
- `BW-Setup.exe`: gerado no PC do dono rodando `5 - GERAR INSTALADOR EXE.bat` (Inno Setup) — o Claude
  tem permissão permanente de gerar sozinho por computer use. Publicado em `downloads/BW-Setup.exe`.
- **Regra:** pacote do app do PC e .exe só UMA vez, no fim do dia.

**App Android:** Capacitor em `docs/app-android/` (pacote `com.bwaudiovisual.bw`). O `.apk` é montado pelo
GitHub Actions (`.github/workflows/android.yml`) → `downloads/BW-Android.apk`. O app abre o site no ar e tem
cópia sem internet. Peças nativas Java: BwClient (sem internet / recria página que cai), BwCofre (sessão
de login), BwCopia (cópia leve de vídeo Media3), BwGaleria (salvar vídeo na galeria), BwFala (voz do Android),
voltar do Android. Chave de assinatura nos segredos do GitHub (BW_KEYSTORE_B64/SENHA); cópia em Drive.
**Google Play:** conta pessoal "BW Hub Pro" criada; app criado; teste fechado Alpha com 22 testadores,
versão 1.0.219 enviada para revisão em 11/12 (precisa 12 testadores por 14 dias antes da produção).

**iPhone:** PWA (sem app de loja, decisão do dono). Barra de status `black` (não `black-translucent`).

**Domínio bwhubpro.com.br** — FASE 1 feita (DNS para o GitHub Pages; funções, Supabase, Android e app do PC
aceitam os dois endereços). **FASE 2 (virada) pendente, sábado 19/12, só com o "sim" do dono:**
arquivo CNAME + HTTPS no GitHub Pages; Site URL do Supabase; origem do Google OAuth; server.url do Android;
SITE das funções (links de e-mail); security.txt; textos e manifestos; aviso aos usuários (entrar de novo;
o que é só do aparelho precisa do Backup no aparelho). Lembrete agendado (send_later) para 19/12 09:00.

---

## 6. IA, EQUIPE DE IAS E SERVIÇOS

- **Assistente** (nunca escrever "Tio Cláudio" nas páginas; dizer "o assistente"; nome configurável em MEU
  ASSISTENTE). `assets/bw-agente.js` + caixa `bw-pede.js`. Entende pedidos (lança gasto, conta, tarefa,
  evento, cachê, contato no CRM, apaga/conclui/muda o que existe, abre ferramentas e executa comandos).
  Nada grava sem ✓. FREE limitado; PRO faz tudo; ↶ DESFAZER.
- **Comandos de tela** (BWComandos): "dividir aqui", "exportar", "comprimir pdf"…
- **Voz:** narrações dos tutoriais na voz clonada do dono (ElevenLabs); propagandas com voz "Marcio".
- **Equipe de IAs:** o Claude (sessão da plataforma) é o ÚNICO que altera e publica. MAESTRO (Adapta) é
  assistente de criação (imagens, textos, roteiros) — entrega, o Claude confere e publica. Muse e time de
  marketing criam material fora do repositório. Exceção: marketing cadastra palavras do direct
  (`docs/instagram-direct/COMO-LIGAR-PALAVRA-NUM-POST.md`).
- **Instagram:** comentário → direct próprio (bw-ig-direct, app Meta "BW Direct", token EAA… de usuário do
  sistema) em modo híbrido com o ManyChat (lista `bw_ig_posts`). Medição por código de origem `?o=` (bw_origens).
- **Fotos de exemplo:** sempre com pessoas inventadas e DIVERSAS (negras, pardas, brancas, asiáticas,
  indígenas), conferidas ampliadas (dedos, membros, objetos flutuando). Nada de marca/personagem de terceiros.

---

## 7. REGRAS INVIOLÁVEIS (segurança e processo)

1. Só a chave `sb_publishable_` no código. Nunca service_role, `sb_secret_`, senhas, tokens.
2. O Claude **nunca digita** senha, chave, token, documento ou cartão — o dono cola. Conferir segredo pelo DIGEST
   (SHA-256). Pedir no máximo as 4 primeiras letras de um token.
3. Nunca pagar nada. Não mexer em dados reais do dono sem pedir. Nunca testar exclusão de conta na conta do dono.
   Nunca deslogar o dono. Não criar contas sem ok.
4. "Sim" explícito antes de: rodar SQL, publicar Edge Function, mudar console, aceitar termos, enviar mensagem,
   publicar, enviar para revisão.
5. Dados reais (CNPJ, conta bancária, e-mails de testadores) nunca no repositório, testes ou exemplos — usar a
   "Produtora Exemplo" (CNPJ fictício 11.222.333/0001-81).
6. Imagens sempre como ARQUIVO BINÁRIO no GitHub (nunca base64 em texto — já quebrou a logo).
7. Tabela nova → RLS com `auth.uid()` antes de usar. Link público só depois de `registrarAgora` confirmar.
8. Toda página que usa Supabase carrega `bw-sync.js?v=` DEPOIS do supabase-js e ANTES do bundle.
9. Antes de criar atributo/id/classe comum, procurar se o nome já existe (várias quebras vieram disso).
10. Tutoriais e manual do usuário só depois de o dono TESTAR e APROVAR (regra 279).
11. Bug que só acontece no aparelho do dono: MEDIR com o 🩺 antes de consertar (regra 287). Mesmo padrão em
    todos os aparelhos, adaptado a cada um (regra 319).
12. Sem "grátis", preço, PRO ou promessa de resultado nos textos de marketing. O Claude não posta nas redes.
13. Navegadores por computer use são só leitura; Explorador do Windows em modo "clique".
14. Uma sessão só publica: `git pull` antes de editar, `git pull --rebase` antes do push.

---

## 8. FLUXO DE CADA ENTREGA (FECHAMENTO)

```
git pull
# editar
# mudou CSS/JS → subir ?v= nas páginas que usam + CACHE do sw.js
python3 docs/vigia/vigia.py                 # tem que dar ✅
python3 docs/testes/teste_<area>.py          # um por vez, 1280 e 390 px
# AGENTS.md: linha no Diário (data, quem, o quê, versões), regra nova no PENTE FINO se achou bug, pendências
git add -A && git commit -m "..."  # termina com as linhas Co-Authored-By e Claude-Session
git pull --rebase && git push
# conferir no site no ar (GitHub Pages leva ~4 min) e mandar resumo curto ao dono
```
Etapas extras: métodos novos em `docs/METODOS.md`; fim do dia → pacote do app do PC + BW-Setup.exe.
Mudou o fluxo de um botão → procurar todos os testes que clicam nele (regra 193).

---

## 9. COMO TESTAR E DIAGNOSTICAR

- Teste local: servidor 127.0.0.1 + Playwright (Chromium; para codecs reais, Google Chrome). Toque real pelo CDP
  (`Input.dispatchTouchEvent`). `service_workers="block"` quando há rota simulada.
- Visitante: fetch cru com a chave publishable numa página sem bw-sync.
- **🩺 Gravar diagnóstico** (editor de vídeo, `assets/ve-diag.js`): o dono grava, envia; o relatório chega em
  `bw_feedback` (coluna de data **`criado_em`**). Ler pelo `configadm.html` no navegador logado como ADM.
  O relatório tem PLACAR no alto (players, erros por origem, paradas) e lista de takes/emendas.
- **TESTES E SOLUÇÕES** (`teste.html`): roda no aparelho da pessoa e diz a solução de cada problema.
- Áudio/vídeo: conferir o ARQUIVO (ffprobe, blackdetect, volumedetect, silencedetect, cor de cada take).
- Imitar defeito de aparelho: rota do Playwright trocando o worker (`**/ve-motor-worker.js*`), play() lento etc.
  Conferir que o teste FALHA sem o conserto.

---

## 10. ERROS E SOLUÇÕES — AS LIÇÕES POR ÁREA

> Lista completa (421 regras com causa e solução) em `PENTE-FINO.md`. Aqui, o essencial de cada área.

**Sincronia e dados**
- Upsert da lista inteira apagava lançamentos de outro aparelho → sincronia por item (bw-sync).
- Trocar de conta misturava dados → cofre por conta; restauração de backup com carimbo `__restauro`.
- "1.500,00" lido como 1,5 → uma leitura só de número: `window.__bwNum` (nunca parseFloat em valor digitado).
- Espelhos velhos no fluxo (receita_/gasto_/cache_) inflavam o painel → telas leem a ORIGEM (`__bwFluxoPJ`).
- Data com `toISOString()` virava o dia seguinte depois das 21h → sempre data LOCAL.
- Fixos paravam depois de 6 meses → `__bwFixosRenovar` (janela que anda com hoje).
- Lista colapsável fechava depois de salvar e "parecia que não salvou" → `ligarColapsaveis` no fim do redesenho.
- Imposto: guia estimada só conta o que tem NOTA FISCAL (`semNota`), conferida com o DAS real.

**Login e segurança**
- Confirmação de e-mail ia para localhost → `emailRedirectTo` + URL Configuration do Supabase.
- Google "invalid_client" → client secret novo. Login Google sai aos poucos (12 contas só Google → CRIAR SENHA).
- Clickjacking → bloco anti-moldura; GitHub Pages não deixa cabeçalhos.
- Bibliotecas com falha conhecida (pdf.js < 4.2.67, node-forge, xlsx 0.18) → versões novas + selo integrity.
- App Android pedia login a cada atualização → sessão também no cofre nativo (BwCofre).
- Backup: diário no Supabase (bw_backup) + externo criptografado no GitHub privado `brightway-backup` +
  Backup no aparelho (.bwbackup com senha opcional).

**Visual e celular**
- Topo estourava no celular, ids repetidos, seletor `:not()` mais forte que regra de página → `:where()`.
- iPhone: topo embaçado (vidro do Safari) → barra opaca/status `black`; seletor de arquivo só abre com o dedo
  DIRETO no `<input type=file>`; campos ≥ 16 px; gesto de voltar pela borda → travarBorda; modo silencioso
  deixa a voz muda (perguntar primeiro!); microfone aberto deixa a fala muda.
- Rolagem dentro de rolagem prende o dedo → só UM rola; painel sem nada para rolar não pode prender o gesto.
- Contraste: texto sobre cor escolhe preto/branco pela luz da cor (≥ 4,5:1).

**Editor de vídeo (a área mais difícil — ver relatórios `RELATORIO-EDITOR-VIDEO-*.md`)**
- Players de vídeo vazando (74 abertos) → todo `<video>` de leitura é solto; teto de players no celular.
- iPhone recusa play com som fora do toque → reserva de players liberada no toque.
- Emendas engasgando → o take tocando é o relógio; pré-arranque do próximo take em câmera lenta e mudo;
  takes colados no fim exato do anterior (`colarEmendas`); som em rampa nas emendas.
- Depois: **som como relógio** (mistura pronta no WebAudio; vídeo mudo segue).
- Render gravando tela preta → **render sem tocar** quadro a quadro (WebCodecs) + som num OfflineAudioContext;
  conferência de pixel; codificador que cai é retomado com receita diferente.
- iPhone: cópia leve H.264 antes do render; Android: só dos takes pesados; app Android: cópia NATIVA (Media3).
- Cópia leve muda tocando no lugar do original → cópia só substitui no play se tiver o que o original tem.
- **Motor fora da tela** (`ve-motor.js` + worker WebCodecs): parado/arrastando/render pelo motor.
- **17/12 (v124):** imagem virada na vertical em alguns Android (decodificador da placa) → o motor compara o
  1º quadro com os pixels lidos direto e desvira; conferência testa giro E espelho. Decodificador recomeçava
  153× por render (quadros jogados fora) → corrigido (15 → 2 recomeços). **Falta provar no aparelho do dono.**
- Importação por referência no PC (não copia GB para o navegador); AVCHD lido no lugar.
- Estudos feitos: Filmora, CapCut, Premiere/Encoder, editores abertos (OpenCut, WebAV, Omniclip, Mediabunny),
  ArtCraft/FilmCraft/PhotoCraft, Neat Video. Nada copiado; só o jeito.

**Ferramentas de IA e 3D**
- Resposta de IA em JSON vinha cortada/achatada → `jsonDe` fecha JSON cortado; achatar `{tarefa:{…}}`.
- "A IA não entende nada" de repente = chave da Groq inválida → chamar a função direto e ler o motivo.
- Parâmetro de API novo (ex.: temperature no Claude) → conferir no 1º pedido real; a função devolve o motivo.
- Gerador 3D: 6 tentativas até funcionar (Python fora do PATH, Python 3.15 sem torch, Python da Store, faltou o
  VAE, transformers 5.x, pinos em grupo `transformers==4.46.3 diffusers==0.31.0`). Log em `docs/gerador3d/`.

**Processo**
- Regeração pelo MAESTRO apagava correções (13/11) → só o Claude publica.
- Teste local passa e no aparelho falha → medir com 🩺; "eventos dispararam" não prova que o dono ouviu/viu.
- Publicou ≠ está no ar (Pages ~4 min, cache até 10 min) → conferir a versão no 🩺.

---

## 11. MARKETING, ACADEMIA E CONTEÚDO

- **BW Academia IA** (`academia.html`): cursos (Comece por aqui, IA Primeiros Passos, Meu Time com IA, Ferramenta
  por Ferramenta), aulas como dados em `assets/academia-aulas.js`, vídeo do YouTube por link (player no toque),
  progresso na conta, tarefas, certificado de curso livre Brightway.
- **Materiais** (`materiais.html?m=ID` / `?m=todos`): PDFs públicos sem login, guias e prompts; o time de
  marketing entrega PDFs (guia `docs/academia/materiais-pdf.md`).
- **Tutoriais** (`tutoriais.html`): ~33 tutoriais com telas reais (`docs/tutoriais/capturar.py`) e narração.
  Refazer só depois de aprovação.
- **Reels de propaganda:** `docs/reels/vitrine.py` (um por nicho, 60 s) + **RECICLAGEM** (banco de falas em
  `docs/reels/banco/`, só gera a fala que falta). Skill `bw-reels-pro`.
- Projeto claude.ai "BW Brightway" tem docs para o time (funções, briefing, identidade visual, direct, relatórios).

---

## 12. CONTAS E ACESSOS (onde ficam — nenhum segredo aqui)

- GitHub: conta `audioevideobw-eng` (site, `bw-producoes` site da BW Produções, `brightway-backup` privado).
- Supabase: projeto `zdtnetplvdonogmdvarx` (login do dono). Secrets lá.
- Google Cloud (OAuth, "Em produção"), Google Play Console (conta pessoal BW Hub Pro), Registro.br (domínio,
  CNPJ da BW, até 11/12/2028), Meta (app BW Direct, portfólio Brightway), Cloudflare (Workers AI),
  Claude Console (API, limite US$ 200/mês), ElevenLabs (conta paga), Groq, Google AI Studio (Gemini).
- Chave Android + plano de recuperação: Drive do dono, pasta "BRIGHTWAY APP" (`docs/PLANO-RECUPERACAO.md`).
- PC do dono: Windows, RTX 3050 6 GB notebook, app BW instalado; acesso pelo desktop app (computer use / bridge).

---

## 13. ESTADO ATUAL (17/12/2026) E PENDÊNCIAS ABERTAS

**Acabou de ser feito:** editor de vídeo v124 (imagem virada no Android, decodificador recomeçando, 🩺 com
resumo inteiro). Som fora do lugar e takes sobrepostos do relatório do dono eram movimentos dele — não é bug.

**Aguardando o dono:**
1. Android v124: fechar e abrir o app, parar num take do WhatsApp, exportar com o 🩺 e mandar relatório + vídeo
   (procurar a linha "motor: … saía virado").
2. **19/12 09:00 — virada do domínio** (fase 2, seção 5) — só com o "sim".
3. Erro ao abrir o APK (o dono não disse qual).
4. Conferir no aparelho: SÓ O TÍTULO, MEU CNPJ, Lançamentos com setas, setas laterais no PC.
5. E-mails automáticos suspensos até ele mandar religar.
6. Decidir: reorganizar o AGENTS.md (793 KB → ~15 KB + arquivos por área + skill `bw-plataforma` + script de
   fechamento) — proposta feita em 17/12, aguardando o "sim".

**Pendente do lado do Claude (fim do dia):** pacote do app do PC + BW-Setup.exe com editor v120–124, MEU CNPJ,
setas, SÓ O TÍTULO (`bw-so-titulo.js` na cópia sem internet).

**Lista longa de pendências:** seção "Pendências (dono)" do `AGENTS.md` (incluída no pacote como `PENDENCIAS.md`).

---

## 14. GLOSSÁRIO RÁPIDO

- **PENTE FINO:** lista numerada de bugs que já aconteceram + regra para não repetir.
- **Vigia:** script de conferência automática antes de publicar.
- **🩺:** gravador de diagnóstico do editor de vídeo.
- **Cópia leve / proxy:** versão 720p H.264 do take para editar leve.
- **Motor:** decodificador de vídeo fora da tela (WebCodecs num worker).
- **Som como relógio:** o play segue a mistura de som pronta, os vídeos acompanham.
- **Regra 279:** tutorial/manual só depois da aprovação do dono.
- **Produtora Exemplo:** empresa fictícia usada em testes, telas e tutoriais.
- **RECICLAGEM:** reaproveitar locuções já pagas.
- **Combo BW APP / BW HUB PRO:** todos os apps juntos / a central que instala cada um.

---

## 15. CONTEÚDO DO PACOTE `Brightway-backup-2026-12-17.zip`

| Arquivo | O que é |
|---|---|
| `LEIA-PRIMEIRO-BACKUP-PASSAGEM.md` | este documento |
| `AGENTS.md` | arquivo completo de regras (793 KB) |
| `PENTE-FINO.md` | só as regras/erros com solução (421) |
| `DIARIO.md` | diário completo de 13/11 a 17/12 |
| `PENDENCIAS.md` | todas as pendências (abertas e resolvidas) |
| `REGRAS-E-FECHAMENTO.md` | início do AGENTS.md (combinados, divisão de tarefas, fechamento) |
| `CLAUDE.md`, `METODOS.md` | entrada do Claude e receitas de trabalho |
| `docs/*.md` | relatórios, estudos (Filmora, CapCut, Premiere, editores abertos, ArtCraft, Neat Video), auditoria de segurança, plano de recuperação, créditos |
| `docs/sql/` | todos os SQL rodados no Supabase |
| `docs/supabase/functions/` | código das 6 Edge Functions |
| `docs/instagram-direct/`, `docs/academia/`, `docs/backup-externo/`, `docs/gerador3d/`, `docs/app-android/` (texto), `docs/automacoes/`, `docs/vigia/` | guias e scripts |
| `docs/testes/` | todos os testes automáticos |
| `arvore-do-site.txt` | lista de todos os arquivos do repositório |
| `app-pc/` | código do app BW do PC (motor, app, electron, bw-skills, instalador, tutoriais, .bat) sem node_modules nem mídia |
| `projeto-claude/` | os docs do projeto "BW Brightway" do claude.ai (time, identidade visual, direct, relatórios) |

O site inteiro (imagens, ícones, vídeos de exemplo, downloads) está no GitHub — clonar o repositório reproduz tudo.
