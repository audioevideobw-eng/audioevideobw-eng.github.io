-- 01/12/2026 · Excluir conta: apaga também os PEDIDOS DE ORÇAMENTO recebidos (bw_pedidos não tem ligação automática com a conta).
-- As outras tabelas novas (feedback, avisos, uso de IA, press kit público) já somem sozinhas com a conta (on delete cascade).
-- Os ARQUIVOS (fotos e PDFs) são apagados pela própria página antes desta função (login.html).
-- Exigência do Google Play: ao excluir a conta, os dados da pessoa precisam sumir junto.

create or replace function public.bw_excluir_minha_conta()
returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'sem login'; end if;
  delete from public.user_data        where user_id = uid;
  delete from public.equipe_cadastros where dono = uid;
  delete from public.equipe_presenca  where dono = uid;
  delete from public.bw_galerias      where dono = uid;
  delete from public.bw_links         where dono = uid;
  delete from public.bw_eventos       where dono = uid;
  delete from public.fin_lancamentos  where dono = uid;
  delete from public.fin_eventos      where dono = uid;
  delete from public.fin_sync_meta    where dono = uid;
  delete from public.fin_sync_chave   where dono = uid;
  delete from public.bw_pedidos       where dono = uid;
  delete from auth.users              where id = uid;   -- por último: a conta (o resto cai em cascata)
end $$;
revoke all on function public.bw_excluir_minha_conta() from public;
grant execute on function public.bw_excluir_minha_conta() to authenticated;

-- ---------- conferência ----------
select 'função atualizada (apaga pedidos)' as item,
       (position('bw_pedidos' in pg_get_functiondef('public.bw_excluir_minha_conta()'::regprocedure)) > 0)::text as ok
union all
select 'tabelas com dono SEM cascata (deve listar só bw_pedidos)',
       coalesce(string_agg(c.relname, ', '), 'nenhuma')
from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and a.attname = 'dono' and not a.attisdropped
  and not exists (select 1 from pg_constraint k where k.conrelid = c.oid and k.contype = 'f' and a.attnum = any(k.conkey) and k.confdeltype = 'c');
