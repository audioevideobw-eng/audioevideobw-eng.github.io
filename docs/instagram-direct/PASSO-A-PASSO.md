> **Atualizado em 14/12/2026:** a Meta mudou as telas. Apps novos só têm o **login unificado** (exige portfólio empresarial e uma configuração de login) e o token sai
> começando com **EAA** (Facebook, não vence). O caminho que funcionou, com as telas reais, está em **RELATORIO-2026-12-14.md**. Os passos abaixo são os de 13/12.

# Comentário → direct do @bwhubpro (sem ManyChat)

Feito em 13/12/2026 pelo Claude. Peças:
- `docs/sql/2026-12-13-ig-direct.sql` — 3 tabelas (estado, regras, respostas) + a rodada a cada 2 min.
- `docs/supabase/functions/bw-ig-direct/index.ts` — a função que lê os comentários e manda o direct.

## Parte do Marcos (uma vez só)

1. **Conta do Instagram:** o @bwhubpro precisa ser conta Profissional (Criador ou Empresa).
   No app: Configurações → Mensagens e respostas a stories → Ferramentas conectadas → ligar **Permitir acesso às mensagens**.
2. **Conta de desenvolvedor na Meta:** developers.facebook.com → Começar → entrar com o seu Facebook → confirmar telefone/e-mail.
3. **Criar o app:** Meus apps → Criar app → nome "BW Direct" → caso de uso **Gerenciar mensagens e conteúdo no Instagram** → tipo Empresa → Criar.
4. **Ligar o @bwhubpro:** no app, "Configuração da API com login do Instagram" → **Gerar tokens de acesso** → Adicionar conta → entrar com o @bwhubpro e permitir.
   As permissões pedidas são: `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages`.
5. **Copiar o token** que aparece ao lado da conta e colar no Supabase → Edge Functions → Secrets → nome `IG_TOKEN`.
   (O Claude nunca digita o token: só confere pelo DIGEST que o Supabase mostra.)

O app fica em **modo de desenvolvimento**: como a conta é do próprio dono do app, não precisa de revisão da Meta.

## Parte do Claude (com o "sim")

1. Rodar o SQL no Supabase.
2. Publicar a função `bw-ig-direct` (Verify JWT desligado) e conferir pelo SHA-256.
3. Teste: comentar AULA num post com outra conta → o direct chega em até 2 minutos → link abre Todos os materiais → o painel de origem conta.
4. Avisar o time para **desligar as automações do ManyChat** (senão a pessoa recebe dois directs).

## Como funciona

- A cada 2 minutos: posts dos últimos 7 dias → comentários novos → palavra da regra (inteira, sem acento, maiúscula ou minúscula) → 1 direct.
- Texto: "Oi! Aqui está o material <nome>. É só tocar e baixar, não precisa de cadastro:" + link `materiais.html?m=todos&o=<código>`.
- Regras em `bw_ig_regras`: palavra, código, nome do material e, se quiser código por post, o `media_id` do post (regra do post vence a geral).
- Cada comentário respondido fica em `bw_ig_respostas` (só o id do comentário, palavra e código) — nunca responde duas vezes.
- Token renovado sozinho a cada 20 dias (vale 60).
- Limites do Instagram: 1 resposta por comentário, até 7 dias depois; quem não segue o perfil recebe em "Solicitações".

## Híbrido ManyChat × direct (13/12/2026)

Decisão do dono: **posts turbinados com tráfego pago e posts em destaque → ManyChat** (ou outra ferramenta); **carrossel, dicas e o resto → o nosso direct**. O time de marketing coordena.

- SQL: `docs/sql/2026-12-13-ig-hibrido.sql` — tabela `bw_ig_posts` (shortcode do post, quem atende, motivo, código opcional) + colunas `desde` e `token_origem` em `bw_ig_estado`.
- Post fora da lista = nosso direct, com o código da regra (dm-aula, dm-muse). Post marcado `manychat` = a função pula. Post marcado `direct` com código = o link usa esse código (para medir o post).
- **Marco zero:** a 1ª rodada com token só marca a hora (`desde`); dali em diante responde só comentários feitos depois. Os antigos o ManyChat já respondeu — sem isso, a pessoa receberia dois directs no dia da troca.
- **Token trocado:** se o Marcos colar um token novo no Secret `IG_TOKEN`, a função percebe (impressão digital diferente de `token_origem`) e passa a usar o novo na hora.
- **Renovação:** a Meta só renova token com mais de 24 h; se falhar, a função tenta de novo no dia seguinte, sem parar as respostas.
- **Painel do ADM** (configadm.html → INSTAGRAM · COMENTÁRIO → DIRECT): aviso verde/âmbar/vermelho (não ligado, funcionando, parou por token, rotina parada), os 12 posts recentes com DIRECT | MANYCHAT, marcar post pelo link (com motivo e código), lista dos marcados com ✕ TIRAR, palavras e últimas respostas.
- Teste: `docs/testes/teste_ig_hibrido.py` (Supabase simulado, 1280 e 390 px).

### Regras para o time
1. **Um post, uma ferramenta.** Antes de ligar uma automação no ManyChat para um post, marque esse post como MANYCHAT no painel. Antes de desligar, marque como DIRECT (ou tire da lista).
2. Post novo nasce com o nosso direct. Só precisa mexer quando ele for para o ManyChat.
3. A palavra continua a mesma nos dois (AULA, MUSE). Palavra nova: pedir ao Claude.
4. Código próprio para medir um post: marcar como DIRECT com o código (ex.: `dm-carrossel5`) e avisar o Claude para pôr o código nos LINKS PRONTOS.
5. Aviso vermelho no painel = o direct parou. Token: o Marcos gera outro na Meta e cola no `IG_TOKEN`. Outro motivo: avisar o Claude.
