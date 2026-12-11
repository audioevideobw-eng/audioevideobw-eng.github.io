-- BW SMART · PRO (11/12/2026, Claude, pedido do dono): planos FREE e PRO da IA de texto.
-- FREE = Claude Haiku (barato) até 30 pedidos/dia; PRO = Claude Haiku no rápido e Sonnet no inteligente, até 300/dia.
-- Passou do limite ou o Claude falhou → a resposta vem da Groq, como sempre (ninguém fica sem resposta).
-- O PLANO é decidido no servidor: só o ADM (is_bw_admin) muda o plano de alguém; a função bw-ia lê o plano daqui, nunca do navegador.
-- A conta paga dos créditos (US$ 200/mês do plano Ultra) tem trava própria: a função para de usar o Claude quando o custo do mês
-- passa do TETO (bw_ia_claude_contar), além do limite de gasto configurado na Claude Console.

-- 1) planos
create table if not exists public.bw_planos (
  dono uuid primary key references auth.users(id) on delete cascade,
  plano text not null default 'free' check (plano in ('free', 'pro')),
  ate date,                                   -- vazio = sem prazo
  obs text,
  atualizado timestamptz not null default now()
);
alter table public.bw_planos enable row level security;
drop policy if exists "plano le o proprio ou adm" on public.bw_planos;
create policy "plano le o proprio ou adm" on public.bw_planos for select to authenticated using (dono = auth.uid() or public.is_bw_admin());
-- sem regra de insert/update/delete: só pelas funções abaixo
revoke insert, update, delete on public.bw_planos from anon, authenticated;

-- 2) uso do Claude por conta e por dia (pedidos + custo em milionésimos de dólar)
create table if not exists public.bw_ia_claude_uso (
  dono uuid not null references auth.users(id) on delete cascade,
  dia date not null,
  n integer not null default 0,
  custo bigint not null default 0,            -- micro-dólares (US$ 1 = 1.000.000)
  primary key (dono, dia)
);
alter table public.bw_ia_claude_uso enable row level security;
revoke all on public.bw_ia_claude_uso from anon, authenticated;

-- conta UM pedido do Claude; devolve false se passou do limite do dia da conta OU se o custo do mês de TODAS as contas passou do teto
create or replace function public.bw_ia_claude_contar(p_dono uuid, p_limite integer, p_teto bigint)
returns boolean language plpgsql security definer set search_path = public as $$
declare v integer; hoje date := (now() at time zone 'America/Sao_Paulo')::date; mes bigint;
begin
  select coalesce(sum(custo), 0) into mes from public.bw_ia_claude_uso where dia >= date_trunc('month', hoje)::date;
  if mes >= p_teto then return false; end if;
  insert into public.bw_ia_claude_uso (dono, dia, n) values (p_dono, hoje, 1)
  on conflict (dono, dia) do update set n = bw_ia_claude_uso.n + 1
  returning n into v;
  return v <= p_limite;
end $$;
revoke all on function public.bw_ia_claude_contar(uuid, integer, bigint) from public, anon, authenticated;
grant execute on function public.bw_ia_claude_contar(uuid, integer, bigint) to service_role;

-- anota o custo do pedido que respondeu
create or replace function public.bw_ia_claude_gasto(p_dono uuid, p_custo bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.bw_ia_claude_uso set custo = custo + greatest(p_custo, 0)
  where dono = p_dono and dia = (now() at time zone 'America/Sao_Paulo')::date;
end $$;
revoke all on function public.bw_ia_claude_gasto(uuid, bigint) from public, anon, authenticated;
grant execute on function public.bw_ia_claude_gasto(uuid, bigint) to service_role;

-- 3) o que a própria conta vê: plano + uso de hoje
create or replace function public.bw_plano_meu()
returns json language sql security definer set search_path = public stable as $$
  select json_build_object(
    'plano', case when p.plano = 'pro' and (p.ate is null or p.ate >= (now() at time zone 'America/Sao_Paulo')::date) then 'pro' else 'free' end,
    'ate', p.ate,
    'hoje', coalesce((select n from public.bw_ia_claude_uso u where u.dono = auth.uid() and u.dia = (now() at time zone 'America/Sao_Paulo')::date), 0))
  from (select auth.uid() as id) me left join public.bw_planos p on p.dono = me.id
$$;
revoke all on function public.bw_plano_meu() from public, anon;
grant execute on function public.bw_plano_meu() to authenticated;

-- 4) ADM: dar/tirar o PRO pelo e-mail da conta
create or replace function public.bw_plano_definir(p_email text, p_plano text, p_ate date default null, p_obs text default null)
returns json language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.is_bw_admin() then raise exception 'SO_ADM'; end if;
  if p_plano not in ('free', 'pro') then raise exception 'PLANO_INVALIDO'; end if;
  select id into v_id from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if v_id is null then raise exception 'CONTA_NAO_ACHADA'; end if;
  insert into public.bw_planos (dono, plano, ate, obs, atualizado) values (v_id, p_plano, p_ate, left(p_obs, 200), now())
  on conflict (dono) do update set plano = excluded.plano, ate = excluded.ate, obs = excluded.obs, atualizado = now();
  return json_build_object('ok', true, 'plano', p_plano);
end $$;
revoke all on function public.bw_plano_definir(text, text, date, text) from public, anon;
grant execute on function public.bw_plano_definir(text, text, date, text) to authenticated;

-- 5) ADM: lista dos planos PRO + uso do Claude no mês (custo total)
create or replace function public.bw_planos_lista()
returns json language plpgsql security definer set search_path = public as $$
declare hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if not public.is_bw_admin() then raise exception 'SO_ADM'; end if;
  return json_build_object(
    'planos', coalesce((select json_agg(json_build_object('email', u.email, 'plano', p.plano, 'ate', p.ate, 'obs', p.obs,
        'mes', coalesce((select sum(c.n) from public.bw_ia_claude_uso c where c.dono = p.dono and c.dia >= date_trunc('month', hoje)::date), 0))
        order by u.email) from public.bw_planos p join auth.users u on u.id = p.dono), '[]'::json),
    'pedidos_mes', coalesce((select sum(n) from public.bw_ia_claude_uso where dia >= date_trunc('month', hoje)::date), 0),
    'custo_mes', coalesce((select sum(custo) from public.bw_ia_claude_uso where dia >= date_trunc('month', hoje)::date), 0));
end $$;
revoke all on function public.bw_planos_lista() from public, anon;
grant execute on function public.bw_planos_lista() to authenticated;

-- 6) o dono já começa como PRO
insert into public.bw_planos (dono, plano, obs)
select id, 'pro', 'dono' from auth.users where lower(email) = 'audioevideobw@gmail.com'
on conflict (dono) do update set plano = 'pro';

-- conferência: rls true/true, 1 regra em bw_planos, 0 em bw_ia_claude_uso, 1 conta PRO
select (select relrowsecurity from pg_class where relname = 'bw_planos') as rls_planos,
       (select relrowsecurity from pg_class where relname = 'bw_ia_claude_uso') as rls_uso,
       (select count(*) from pg_policies where tablename = 'bw_planos') as regras_planos,
       (select count(*) from pg_policies where tablename = 'bw_ia_claude_uso') as regras_uso,
       (select count(*) from public.bw_planos where plano = 'pro') as contas_pro;
