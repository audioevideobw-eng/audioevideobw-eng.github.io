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
