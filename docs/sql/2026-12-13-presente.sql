-- 13/12/2026 (dono: "aparece um presentinho… ele clica, o presente se abre… agora você é PRO por 7 dias" — sem voucher:
-- "gera automaticamente e começa a correr o tempo")
-- PRESENTE: cada conta (nova ou antiga) abre UMA vez o presente e ganha 7 dias de PRO, contados do dia em que abriu.
-- Segurança: um presente por conta (chave primária); a tabela não é lida nem gravada pelo navegador (RLS sem regra);
-- só a função definer grava, conferindo auth.uid(). Conta PRO sem prazo (dono, revisor) não tem presente.
-- Se a conta já é PRO com prazo, os 7 dias SOMAM no fim do prazo.

create table if not exists public.bw_presentes (
  dono uuid primary key references auth.users(id) on delete cascade,
  dias integer not null default 7,
  aberto_em timestamptz not null default now()
);
alter table public.bw_presentes enable row level security;
revoke all on public.bw_presentes from anon, authenticated;

create or replace function public.bw_presente_abrir()
returns json language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); hoje date := (now() at time zone 'America/Sao_Paulo')::date;
        p public.bw_planos%rowtype; base date; novo date; n integer;
begin
  if eu is null then raise exception 'SEM_LOGIN'; end if;
  select * into p from public.bw_planos where dono = eu;
  if found and p.plano = 'pro' and p.ate is null then return json_build_object('ok', false, 'erro', 'JA_SEM_PRAZO'); end if;
  -- atômico: só o primeiro pedido da conta consegue gravar
  insert into public.bw_presentes (dono) values (eu) on conflict (dono) do nothing;
  get diagnostics n = row_count;
  if n = 0 then return json_build_object('ok', false, 'erro', 'JA_ABERTO'); end if;
  base := case when p.plano = 'pro' and p.ate is not null and p.ate >= hoje then p.ate else hoje end;
  novo := base + 7;
  insert into public.bw_planos (dono, plano, ate, obs, atualizado) values (eu, 'pro', novo, 'presente 7 dias', now())
  on conflict (dono) do update set plano = 'pro', ate = excluded.ate, obs = excluded.obs, atualizado = now();
  return json_build_object('ok', true, 'dias', 7, 'ate', novo);
end $$;
revoke all on function public.bw_presente_abrir() from public, anon;
grant execute on function public.bw_presente_abrir() to authenticated;

-- Meu plano: as 3 informações de antes + presente: "novo" (ainda fechado) | "aberto" | "nao" (PRO sem prazo)
create or replace function public.bw_plano_meu()
returns json language sql security definer set search_path = public stable as $$
  select json_build_object(
    'plano', case when p.plano = 'pro' and (p.ate is null or p.ate >= (now() at time zone 'America/Sao_Paulo')::date) then 'pro' else 'free' end,
    'ate', p.ate,
    'hoje', coalesce((select n from public.bw_ia_claude_uso u where u.dono = auth.uid() and u.dia = (now() at time zone 'America/Sao_Paulo')::date), 0),
    'presente', case when p.plano = 'pro' and p.ate is null then 'nao' when g.dono is not null then 'aberto' else 'novo' end)
  from (select auth.uid() as id) me
  left join public.bw_planos p on p.dono = me.id
  left join public.bw_presentes g on g.dono = me.id
$$;
revoke all on function public.bw_plano_meu() from public, anon;
grant execute on function public.bw_plano_meu() to authenticated;

-- CONFERÊNCIA (só leitura): RLS ligado, sem regra, visitante não executa, nenhum presente aberto ainda
select (select relrowsecurity from pg_class where relname = 'bw_presentes') as rls,
       (select count(*) from pg_policies where tablename = 'bw_presentes') as regras,
       has_function_privilege('anon', 'public.bw_presente_abrir()', 'execute') as visitante_abre,
       has_function_privilege('authenticated', 'public.bw_presente_abrir()', 'execute') as logado_abre,
       (select count(*) from public.bw_presentes) as abertos;
