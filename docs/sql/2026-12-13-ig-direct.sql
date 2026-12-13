-- 2026-12-13 · Claude · Comentário → direct do @bwhubpro (substitui o ManyChat)
-- A função bw-ig-direct lê os comentários dos posts dos últimos 7 dias e, quando acha a palavra (AULA, MUSE…),
-- manda UMA resposta privada (direct) com o link de Todos os materiais e o código de origem.
-- Nada aqui guarda dado de quem comenta além do id do comentário (para não responder duas vezes).
-- RODAR SÓ COM O "SIM" DO DONO. Depois: publicar a função bw-ig-direct (Verify JWT desligado) e colar o token em IG_TOKEN.

-- 1) Estado (token renovado, conta, última rodada). Só a função (service_role) lê e grava.
create table if not exists public.bw_ig_estado (
  id int primary key default 1 check (id = 1),
  token text,
  token_renovado timestamptz,
  ig_id text,
  usuario text,
  ultima timestamptz,
  ultimo_erro text
);
alter table public.bw_ig_estado enable row level security;
revoke all on public.bw_ig_estado from anon, authenticated;

-- 2) Regras: palavra → código do link e nome do material. media_id vazio = vale em qualquer post.
create table if not exists public.bw_ig_regras (
  id bigserial primary key,
  palavra text not null check (palavra ~ '^[a-z0-9]{2,20}$'),
  media_id text,
  codigo text not null check (codigo ~ '^[a-z0-9-]{2,40}$'),
  material text not null check (length(material) between 2 and 80),
  ativa boolean not null default true,
  criado timestamptz not null default now()
);
alter table public.bw_ig_regras enable row level security;
drop policy if exists bw_ig_regras_adm on public.bw_ig_regras;
create policy bw_ig_regras_adm on public.bw_ig_regras for all to authenticated
  using (public.is_bw_admin()) with check (public.is_bw_admin());

-- 3) Respostas já mandadas (uma por comentário, como o Instagram exige).
create table if not exists public.bw_ig_respostas (
  comment_id text primary key,
  media_id text,
  palavra text,
  codigo text,
  ok boolean not null default false,
  erro text,
  quando timestamptz not null default now()
);
alter table public.bw_ig_respostas enable row level security;
drop policy if exists bw_ig_respostas_adm on public.bw_ig_respostas;
create policy bw_ig_respostas_adm on public.bw_ig_respostas for select to authenticated using (public.is_bw_admin());

-- Regras iniciais (valem em qualquer post). Código por post: acrescentar linhas com media_id.
insert into public.bw_ig_regras (palavra, codigo, material) values
  ('aula', 'dm-aula', 'da aula'),
  ('muse', 'dm-muse', 'da Muse')
on conflict do nothing;

-- 4) Rodar a cada 2 minutos. A função ignora chamadas a menos de 50 s da anterior.
select cron.unschedule('bw-ig-direct') where exists (select 1 from cron.job where jobname = 'bw-ig-direct');
select cron.schedule('bw-ig-direct', '*/2 * * * *', $job$
  select net.http_post(
    url := 'https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-ig-direct',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := '{"modo":"cron"}'::jsonb,
    timeout_milliseconds := 60000);
$job$);

-- Conferência
select (select relrowsecurity from pg_class where relname = 'bw_ig_estado') as rls_estado,
       (select relrowsecurity from pg_class where relname = 'bw_ig_regras') as rls_regras,
       (select relrowsecurity from pg_class where relname = 'bw_ig_respostas') as rls_respostas,
       (select count(*) from public.bw_ig_regras) as regras,
       (select count(*) from cron.job where jobname = 'bw-ig-direct') as cron;
