# Relatório — Comentário → direct próprio do @bwhubpro (app da Meta) · 14/12/2026

Quem fez: Claude (sessão da plataforma), com o dono (Marcos) fazendo os passos que só ele pode fazer: senhas, login e copiar o token.
Situação ao fim: app criado, conta ligada e token salvo no Supabase. **Falta** publicar a função adaptada ao token do Facebook (pede o "sim" do dono) e fazer o teste com um comentário de verdade.

---

## 1. O que é e por que fizemos

**O que é.** Alguém comenta uma palavra (AULA, MUSE…) num post do @bwhubpro e recebe no direct, sozinho, o link de *Todos os materiais*, com o código de origem (`o=dm-aula`…). Antes isso era feito só pelo ManyChat.

**Por que fizemos.** A automação de comentário → direct do ManyChat é paga (ManyChat Pro). Feita do nosso jeito, custa zero:
- **Meta:** conta de desenvolvedor, app, portfólio e API do Instagram são grátis.
- **Supabase:** a função roda a cada 2 minutos, uns 22 mil por mês. O plano grátis dá 500 mil.

**Modelo híbrido (decisão de 13/12).** Posts **turbinados ou em destaque** continuam no ManyChat (plano grátis); **carrossel e dicas** ficam com o nosso direct. Quem atende cada post fica no painel do ADM (Configuração → INSTAGRAM · COMENTÁRIO → DIRECT). A função tem **marco zero**: só responde comentários feitos depois de ligada, para ninguém receber duas vezes.

**O que já estava pronto antes de hoje (13/12):**
- **Supabase:** as tabelas `bw_ig_estado`, `bw_ig_regras`, `bw_ig_respostas` e `bw_ig_posts`, a função `bw-ig-direct` e o cron de 2 em 2 minutos.
- **Painel do ADM:** pronto.
- **Faltava** só o Secret `IG_TOKEN`, e isso depende de um app na Meta.

---

## 2. Passo a passo com as telas reais

### 2.1 Conta de desenvolvedor da Meta
1. developers.facebook.com → **Começar** → login com o Facebook pessoal do dono, o perfil "Brightway BW" (a senha foi digitada por ele).
2. A Meta confirma o telefone e depois pede o e-mail de contato. Usamos `brightwayhubpro@gmail.com` e deixamos o marketing **desmarcado**. A confirmação chega por código no e-mail.
3. Por último ela pergunta o tipo de conta: **Desenvolvedor**.

![e-mail de contato](img-2026-12-14/01-conta-desenvolvedor-email.jpg)
![meus apps](img-2026-12-14/02-meus-apps.jpg)

### 2.2 Criar o app "BW Direct"
1. **Criar aplicativo** → nome `BW Direct`, e-mail `brightwayhubpro@gmail.com`.
2. Caso de uso: filtro **Business Messaging** → **Gerenciar mensagens e conteúdo no Instagram**.
3. Portfólio: **Ainda não quero me conectar** (foi preciso depois, veja o erro 1).
4. Requisitos: nenhum.
5. Em **Criar aplicativo** a Meta pede a senha do Facebook de novo, e quem digita é o dono.
6. App ID: **939478109154279**. O app fica em **modo de desenvolvimento**, sem análise da Meta, porque só a própria conta (testadora) usa.

![nome](img-2026-12-14/03-nome-do-app.jpg)
![caso de uso](img-2026-12-14/04-caso-de-uso-instagram.jpg)
![sem portfólio](img-2026-12-14/05-sem-portfolio.jpg)
![visão geral](img-2026-12-14/06-visao-geral-criar.jpg)

### 2.3 Portfólio empresarial "Brightway" (erro 1)
1. Casos de uso → personalizar → **Configuração da API com login unificado**. A Meta avisa: *"A seleção de portfólio empresarial é obrigatória"*.
2. **＋ Portfólio** → **Criar nova conta** → nome `Brightway`, administrador Marcos Bonfá, e-mail `brightwayhubpro@gmail.com` → **Criar portfólio**.
3. **Verificar mais tarde.** A verificação não é necessária no modo de desenvolvimento.
4. Business ID: 27753592531005200.

![exige portfólio](img-2026-12-14/07-erro-exige-portfolio.jpg)
![criar portfólio](img-2026-12-14/08-criar-portfolio.jpg)
![criado](img-2026-12-14/09-portfolio-criado.jpg)

### 2.4 Ligar o @bwhubpro como Testador do Instagram (erro 2)
1. **2. Gerar tokens de acesso** → **Adicionar conta** → **Continuar**. Abre "Adicionar pessoas" → função **Testador do Instagram**.
2. Digitar `bwhubpro` e **escolher na lista que aparece**, com a foto. Só digitar deu *"Invalid id"*.
3. Aceitar o convite: instagram.com/accounts/manage_access/ → aba **Convites do testador** → **Aceitar**. Isso foi feito no Chrome do dono, logado no @bwhubpro, e aceitar também concorda com os termos da Meta.

![adicionar conta](img-2026-12-14/10-adicionar-conta-instagram.jpg)
![invalid id](img-2026-12-14/11-erro-invalid-id.jpg)
![escolher da lista](img-2026-12-14/12-escolher-da-lista.jpg)
![convite](img-2026-12-14/13-convite-testador.jpg)
![aceito](img-2026-12-14/14-convite-aceito.jpg)

### 2.5 Configuração de login e o token (erros 3, 4 e 5)
1. O primeiro **Gerar token** respondeu *"Selecione uma configuração na Etapa 1 antes de gerar um token"*.
2. Etapa 1 → **Criar nova configuração**, aceitando o modelo da Meta. O modelo tem:
   - token de acesso do **usuário do sistema**, que nunca expira;
   - acesso à conta do Instagram;
   - as permissões instagram_basic, instagram_manage_messages, instagram_manage_comments e instagram_content_publish.
   - A configuração ficou "compatível com o Login do Instagram", com id 1447091414080336.
3. **Gerar token** de novo. Desta vez o painel do app Claude bloqueou a janelinha de login, porque ela só abre com clique da própria pessoa. Além disso, no painel estreito, a coluna *Token* fica escondida e só aparece rolando a tabela para o lado.
4. A solução foi abrir a mesma página no **Chrome do dono**, que tem a tela larga. Lá ele clicou em Gerar token → entrou com o Instagram → **Copiar**.
5. O token veio começando com **EAAN**, ou seja, é token do **Facebook** e não do Instagram.

![falta configuração](img-2026-12-14/15-erro-falta-configuracao.jpg)
![modelo SUAT](img-2026-12-14/16-configuracao-suat.jpg)
![configuração criada](img-2026-12-14/17-configuracao-criada.jpg)
![gerar token escondido](img-2026-12-14/18-gerar-token-escondido.jpg)

### 2.6 Supabase
1. Supabase → Edge Functions → **Secrets** → `IG_TOKEN` → colar → **Save**. O dono colou; o Claude nunca vê nem digita o token.
2. Digest SHA-256 do que foi salvo: `6b052815…41a5f8` (14/12 18:39 UTC). A função copiou o token na hora (`token_renovado` 18:39:41).
3. A primeira rodada deu erro, explicado abaixo (erro 6).

---

## 3. Erros encontrados e a solução de cada um

| # | Erro | Causa | Solução |
|---|------|-------|---------|
| 1 | "A seleção de portfólio empresarial é obrigatória" | Apps novos só oferecem o **login unificado**, e ele exige um portfólio. O "login do Instagram" da documentação de 13/12 *"não está disponível para apps mais recentes"*. | Criar o portfólio **Brightway** (grátis) e deixar a verificação para depois. |
| 2 | "O formulário não pode ser salvo — Invalid id" | O nome foi digitado e não escolhido na lista. | Digitar, **esperar a lista** e clicar na conta, que aparece com a foto. |
| 3 | "Selecione uma configuração na Etapa 1" | O login unificado exige uma configuração do Login do Facebook para Empresas. | **Criar nova configuração** com o modelo padrão da Meta. |
| 4 | A janela de login do Gerar token não abriu | O painel do app Claude só abre janelinhas com o clique da própria pessoa. | O dono clica, ou abre a página no Chrome dele. |
| 5 | O dono não achava o Gerar token | Painel estreito: a tabela corta a coluna *Token*. | Rolar a tabela para o lado, ou usar o Chrome com a tela larga. |
| 6 | Rodada: *"Invalid OAuth access token - Cannot parse access token"* | O token é do Facebook (`EAA…`, usuário do sistema) e a função falava com `graph.instagram.com`, que só aceita token do Instagram (`IGAA…`). | Função adaptada aos **dois tipos** (veja abaixo). Para descobrir o tipo, pedimos ao dono **só as 4 primeiras letras** do token. |

---

## 4. O que muda e por que muda

**Na função `bw-ig-direct`:**
- `tipoToken()`: começa com `EAA` = Facebook → `graph.facebook.com/v25.0`; o resto = Instagram → `graph.instagram.com/v25.0`.
- `limpaToken()`: tira espaços e quebras de linha que vêm ao colar. É a outra causa comum do mesmo erro.
- **Token do Facebook não vence**, então a renovação de 20 em 20 dias só roda para o token do Instagram. O de usuário do sistema não precisa nem aceita renovação.
- **Conta do Instagram no token do Facebook:** o `/me` devolve o usuário do sistema e não a conta. A função procura em `/me/accounts` (Página ligada → `instagram_business_account`). Se não achar, usa o id do @bwhubpro que aparece no painel da Meta (**17841440106852356**). O nome vem de `/{id}?fields=username`.
- O resto não muda: posts dos últimos 7 dias, comentários, resposta privada em `/{id}/messages`, regras, híbrido e marco zero.
- **A conferir no 1º teste real:** se a resposta privada aceita `/{ig_id}/messages` com o token do Facebook. Se recusar, o erro fica gravado em `bw_ig_respostas.erro` e no painel, e o ajuste é trocar para o id da Página.

**Para o dono e a equipe:**
- O token **não vence mais**. Antes era preciso renovar a cada 60 dias (a função fazia sozinha, mas podia falhar).
- Para trocar o token: gerar outro no app BW Direct e colar no Secret `IG_TOKEN`. A função passa a usar na hora, porque compara o SHA-256.
- O app BW Direct fica em **modo de desenvolvimento**. Só funciona para o @bwhubpro, que é testador, e é exatamente o que precisamos. Para outras contas usarem, seria preciso análise da Meta.

---

## 5. Configurações finais (para consulta)

| Item | Valor |
|------|-------|
| App da Meta | BW Direct · App ID 939478109154279 · modo desenvolvimento |
| Caso de uso | Gerenciar mensagens e conteúdo no Instagram (login unificado) |
| Portfólio | Brightway · 27753592531005200 · não verificado |
| Configuração de login | API do Instagram (login unificado) · 1447091414080336 · token de usuário do sistema, nunca expira |
| Conta | @bwhubpro · IG id 17841440106852356 · Testador do Instagram (aceito 14/12) |
| Assinatura do webhook | ligada no painel (não usada: a função lê por cron, não por webhook) |
| Secret | `IG_TOKEN` no Supabase (digest 6b052815…41a5f8) |
| Contato do app/portfólio | brightwayhubpro@gmail.com |

---

## 6. Próximos passos
1. "Sim" do dono → publicar a função adaptada pelo painel do Supabase, conferindo o SHA-256 antes e depois.
2. A 1ª rodada só marca o **marco zero**. Depois, comentar **AULA** de outra conta num post que esteja com o direct → o direct deve chegar em até 2 minutos.
3. Conferir no painel do ADM: aviso verde, posts listados e a resposta "ok".
4. Equipe de marketing: desligar o ManyChat nos posts que ficam com o nosso direct. O ManyChat continua nos turbinados.
