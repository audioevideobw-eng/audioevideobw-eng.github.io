-- MEDIÇÃO POR CÓDIGO DE ORIGEM (13/12/2026) — de onde vêm as visitas das redes (?o=codigo).
-- Só CONTAGEM: sem conta, sem e-mail, sem IP, sem identificador de aparelho. Uma linha por dia + código + evento + alvo.
-- Ninguém lê nem grava a tabela direto (RLS ligado, nenhuma regra): grava a função bw_origem_registrar e lê só o ADM (bw_origem_resumo).
create table if not exists public.bw_origens (
  dia    date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  codigo text not null,
  evento text not null check (evento in ('visita','play','pdf','conta')),
  alvo   text not null default '',
  n      integer not null default 0,
  primary key (dia, codigo, evento, alvo)
);
alter table public.bw_origens enable row level security;
revoke all on public.bw_origens from anon, authenticated;

create or replace function public.bw_origem_registrar(p_codigo text, p_evento text, p_alvo text default '')
returns void language plpgsql security definer set search_path = public as $$
declare v_dia date := (now() at time zone 'America/Sao_Paulo')::date; v_total bigint; v_cod integer;
begin
  if p_codigo is null or p_codigo !~ '^[a-z0-9-]{1,40}$' then return; end if;
  if p_evento is null or p_evento not in ('visita','play','pdf','conta') then return; end if;
  p_alvo := coalesce(p_alvo, '');
  if p_alvo !~ '^[a-z0-9-]{0,60}$' then p_alvo := ''; end if;
  -- trava contra abuso: no máximo 20 mil eventos e 60 códigos diferentes por dia
  select coalesce(sum(n), 0), count(distinct codigo) into v_total, v_cod from public.bw_origens where dia = v_dia;
  if v_total >= 20000 then return; end if;
  if v_cod >= 60 and not exists (select 1 from public.bw_origens where dia = v_dia and codigo = p_codigo) then return; end if;
  insert into public.bw_origens (dia, codigo, evento, alvo, n) values (v_dia, p_codigo, p_evento, p_alvo, 1)
  on conflict (dia, codigo, evento, alvo) do update set n = public.bw_origens.n + 1;
end $$;
revoke all on function public.bw_origem_registrar(text, text, text) from public;
grant execute on function public.bw_origem_registrar(text, text, text) to anon, authenticated;

create or replace function public.bw_origem_resumo(p_dias integer default 30)
returns table (dia date, codigo text, evento text, alvo text, n integer)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_bw_admin() then raise exception 'SO_ADM'; end if;
  return query select o.dia, o.codigo, o.evento, o.alvo, o.n from public.bw_origens o
    where o.dia >= (now() at time zone 'America/Sao_Paulo')::date - greatest(1, least(coalesce(p_dias, 30), 365))
    order by o.dia desc, o.codigo, o.evento, o.alvo;
end $$;
revoke all on function public.bw_origem_resumo(integer) from public, anon;
grant execute on function public.bw_origem_resumo(integer) to authenticated;

-- conferência
select (select relrowsecurity from pg_class where oid = 'public.bw_origens'::regclass) as rls,
       (select count(*) from pg_policies where tablename = 'bw_origens') as regras;
