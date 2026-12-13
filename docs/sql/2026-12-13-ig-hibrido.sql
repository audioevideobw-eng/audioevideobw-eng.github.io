-- 2026-12-13 · Claude · Híbrido ManyChat × direct próprio (@bwhubpro)
-- Decisão do dono (13/12): posts turbinados com tráfego pago e posts em destaque ficam com o ManyChat (ou outra ferramenta);
-- carrossel, dicas e o resto ficam com o direct próprio (função bw-ig-direct). O time de marketing coordena pelo painel do ADM.
-- Post que NÃO está na lista = direct (com o código da regra). Post na lista com quem = 'manychat' = a função pula.
-- RODAR SÓ COM O "SIM" DO DONO. Depende de docs/sql/2026-12-13-ig-direct.sql (já rodado).

-- 1) Quem atende cada post. shortcode = o código do link (instagram.com/p/ESTE_CODIGO/ ou /reel/ESTE_CODIGO/).
create table if not exists public.bw_ig_posts (
  shortcode text primary key check (shortcode ~ '^[A-Za-z0-9_-]{5,40}$'),
  quem text not null default 'manychat' check (quem in ('manychat', 'direct')),
  motivo text not null default 'outro' check (motivo in ('pago', 'destaque', 'carrossel', 'dicas', 'outro')),
  codigo text check (codigo is null or codigo ~ '^[a-z0-9-]{2,40}$'),
  obs text check (obs is null or char_length(obs) <= 200),
  atualizado timestamptz not null default now()
);
alter table public.bw_ig_posts enable row level security;
revoke all on public.bw_ig_posts from anon;
grant select, insert, update, delete on public.bw_ig_posts to authenticated;
drop policy if exists bw_ig_posts_adm on public.bw_ig_posts;
create policy bw_ig_posts_adm on public.bw_ig_posts for all to authenticated
  using (public.is_bw_admin()) with check (public.is_bw_admin());

-- 2) Estado: marco zero (só responde comentários feitos depois de ligar) e a impressão digital do token colado no Secret
--    (token novo colado = outra impressão = passa a valer na hora).
alter table public.bw_ig_estado add column if not exists desde timestamptz;
alter table public.bw_ig_estado add column if not exists token_origem text;

-- Conferência
select (select relrowsecurity from pg_class where relname = 'bw_ig_posts') as rls_posts,
       (select count(*) from pg_policies where tablename = 'bw_ig_posts') as regras_posts,
       (select count(*) from information_schema.columns where table_name = 'bw_ig_estado' and column_name in ('desde', 'token_origem')) as colunas_novas;
