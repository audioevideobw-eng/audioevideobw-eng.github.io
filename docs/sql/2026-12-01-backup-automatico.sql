-- BACKUP AUTOMÁTICO DOS DADOS DOS USUÁRIOS (01/12/2026 — pedido do dono; NÃO RODADO: aguarda o "sim")
-- Todo dia às 03:30 (Brasília) guarda uma cópia dos dados de cada conta (tabela user_data) numa tabela à parte, que o site NÃO alcança
-- (RLS ligado e nenhuma regra: só o servidor lê e grava). Guarda 30 dias + o dia 1º de cada mês por 12 meses.
-- Cada pessoa pode ver os dias que tem e RESTAURAR os PRÓPRIOS dados (antes de restaurar, o estado atual também é guardado).
-- Excluir a conta apaga os backups dela junto (LGPD).
-- Limite: a cópia fica no MESMO projeto do Supabase — protege contra erro, apagão de dados da conta e ataque a uma conta;
-- contra a perda do projeto inteiro o caminho é a cópia de fora (plano Pro do Supabase ou a rotina docs/automacoes/backup-externo.md).

create table if not exists public.bw_backup (
  dia date not null,
  tipo text not null default 'diario',            -- 'diario' | 'antes' (estado guardado logo antes de uma restauração)
  user_id uuid not null references auth.users(id) on delete cascade,
  dados jsonb not null,                           -- as linhas de user_data dessa conta nesse dia
  itens int not null default 0,
  criado_em timestamptz not null default now(),
  primary key (dia, tipo, user_id)
);
alter table public.bw_backup enable row level security;      -- sem regra nenhuma: o site não lê nem grava
revoke all on public.bw_backup from anon, authenticated;

create or replace function public.bw_backup_diario() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into public.bw_backup (dia, tipo, user_id, dados, itens)
    select current_date, 'diario', u.user_id, jsonb_agg(to_jsonb(u)), count(*)
    from public.user_data u group by u.user_id
  on conflict (dia, tipo, user_id) do update set dados = excluded.dados, itens = excluded.itens, criado_em = now();
  get diagnostics n = row_count;
  delete from public.bw_backup
    where dia < current_date - 30
      and not (extract(day from dia) = 1 and dia >= current_date - 365);
  return n;
end $$;
revoke all on function public.bw_backup_diario() from public, anon, authenticated;

-- a pessoa vê os próprios dias
create or replace function public.bw_backup_lista() returns table (dia date, tipo text, itens int, criado_em timestamptz)
language sql security definer set search_path = public stable as $$
  select b.dia, b.tipo, b.itens, b.criado_em from public.bw_backup b where b.user_id = auth.uid() order by b.dia desc, b.tipo;
$$;
revoke all on function public.bw_backup_lista() from public, anon;
grant execute on function public.bw_backup_lista() to authenticated;

-- a pessoa restaura os PRÓPRIOS dados de um dia (o estado de agora fica guardado como 'antes')
create or replace function public.bw_backup_restaurar(p_dia date, p_tipo text default 'diario') returns int
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); d jsonb; n int;
begin
  if uid is null then raise exception 'SEM_LOGIN'; end if;
  select b.dados into d from public.bw_backup b where b.dia = p_dia and b.tipo = p_tipo and b.user_id = uid;
  if d is null then raise exception 'SEM_BACKUP'; end if;
  insert into public.bw_backup (dia, tipo, user_id, dados, itens)
    select current_date, 'antes', uid, coalesce(jsonb_agg(to_jsonb(u)), '[]'::jsonb), count(*) from public.user_data u where u.user_id = uid
  on conflict (dia, tipo, user_id) do update set dados = excluded.dados, itens = excluded.itens, criado_em = now();
  delete from public.user_data where user_id = uid;
  insert into public.user_data
    select (jsonb_populate_record(null::public.user_data, x)).* from jsonb_array_elements(d) x
    where (x->>'user_id')::uuid = uid;                       -- nunca grava linha de outra conta
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.bw_backup_restaurar(date, text) from public, anon;
grant execute on function public.bw_backup_restaurar(date, text) to authenticated;

-- todo dia às 06:30 UTC (03:30 de Brasília)
select cron.unschedule('bw-backup-diario') where exists (select 1 from cron.job where jobname = 'bw-backup-diario');
select cron.schedule('bw-backup-diario', '30 6 * * *', $$select public.bw_backup_diario()$$);
select public.bw_backup_diario();   -- primeiro backup agora

-- ARQUIVOS: pastas dos eventos passam a recusar arquivo gigante e tipos fora da lista (hoje aceitam qualquer coisa)
update storage.buckets set file_size_limit = 52428800,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic','image/heif','application/pdf','video/mp4','video/quicktime','video/webm']
  where id in ('eventos-docs','eventos-midia');

-- conferência
select (select count(*) from public.bw_backup) as backups_guardados,
       (select count(*) from cron.job where jobname = 'bw-backup-diario') as rotina_ligada,
       (select count(*) from pg_policies where tablename = 'bw_backup') as regras_na_tabela_0_e_o_certo,
       (select count(*) from storage.buckets where id in ('eventos-docs','eventos-midia') and file_size_limit is not null) as pastas_com_limite;
