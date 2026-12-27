-- DUAS ETAPAS NO SERVIDOR, PARTE 2 (27/12/2026): tabelas da conta, arquivos privados e funções que agem em nome da conta.
-- Mesma regra da parte 1: conta com aparelho cadastrado precisa do código (aal2); conta sem duas etapas segue igual.
begin;
set local lock_timeout = '5s';
-- quem é o usuário, só com a sessão completa (sem o código devolve vazio, e todas as funções já recusam ou não acham nada)
create or replace function public.bw_uid() returns uuid language sql stable security definer set search_path = '' as $$
  select case when public.bw_sessao_forte() then auth.uid() end
$$;
revoke all on function public.bw_uid() from public, anon, authenticated;

-- fotografia de antes: quantas linhas o administrador e uma conta comum enxergam em cada lugar
create temp table bw_prova (quem text, onde text, n bigint) on commit drop;
grant all on bw_prova to authenticated;
create temp table bw_quem (quem text, id uuid, email text) on commit drop;
insert into bw_quem select 'adm', u.id, u.email from public.bw_admins x join auth.users u on lower(u.email) = lower(x.email)
  where exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status = 'verified') limit 1;
insert into bw_quem select 'comum', u.id, u.email from auth.users u
  where exists (select 1 from public.user_data d where d.user_id = u.id) and not exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status = 'verified')
  order by (select count(*) from public.bw_eventos e where e.dono = u.id) desc limit 1;
grant select on bw_quem to authenticated;

create temp table bw_alvos (t text) on commit drop;
insert into bw_alvos select unnest(array['bw_avisos_pref','bw_compartilhados','bw_conexoes','bw_eventos','bw_feedback','bw_fiscal_links','bw_fiscal_respostas','bw_galerias','bw_links','bw_mural',
  'bw_pedidos','bw_planos','bw_presskit_pub','equipe_cadastros','equipe_presenca','fin_eventos','fin_lancamentos','fin_sync_meta']);
grant select on bw_alvos to authenticated;

create function pg_temp.contar(p_quem text, p_aal text, p_marca text) returns void language plpgsql as $$
declare q record; a record; k bigint;
begin
  select * into q from bw_quem where quem = p_quem; if q.id is null then return; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', q.id, 'email', q.email, 'role', 'authenticated', 'aal', p_aal)::text, true);
  perform set_config('role', 'authenticated', true);
  for a in select t from bw_alvos loop execute format('select count(*) from public.%I', a.t) into k; insert into bw_prova values (p_marca, a.t, k); end loop;
  select count(*) into k from storage.objects where bucket_id in ('eventos-docs','eventos-midia','presskit','presskit-fotos'); insert into bw_prova values (p_marca, 'arquivos', k);
  select count(*) into k from public.bw_backup_lista(); insert into bw_prova values (p_marca, 'backups', k);
  perform set_config('role', 'postgres', true);
end $$;
select pg_temp.contar('adm', 'aal2', 'adm antes'), pg_temp.contar('comum', 'aal1', 'comum antes');

-- 1) funções que agem em nome da conta
do $f$
declare n text; o oid; antes text; depois text;
begin
  foreach n in array array['bw_excluir_minha_conta','bw_backup_restaurar','bw_backup_lista','bw_compartilhado_responder','bw_conexao_aceitar','bw_conexao_ver','bw_evento_livre_ou_meu','bw_evento_meu',
    'bw_fiscal_resposta_decidir','bw_plano_meu','bw_presente_abrir','bw_registrar','bw_voucher_usar','fin_minha_conexao','fin_minha_plataforma'] loop
    select p.oid into strict o from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = n;
    antes := pg_get_functiondef(o); depois := replace(antes, 'auth.uid()', 'public.bw_uid()');
    if antes = depois then raise exception 'nada a trocar em %', n; end if;
    execute depois;
  end loop;
end $f$;

-- 2) tabelas da conta
do $t$ declare a record; begin
  for a in select t from bw_alvos loop
    execute format('drop policy if exists "duas etapas" on public.%I', a.t);
    execute format('create policy "duas etapas" on public.%I as restrictive for all to authenticated using ((select public.bw_sessao_forte())) with check ((select public.bw_sessao_forte()))', a.t);
  end loop;
end $t$;

-- 3) arquivos da conta (os baldes públicos de fotos do site e trends ficam de fora)
drop policy if exists "duas etapas" on storage.objects;
create policy "duas etapas" on storage.objects as restrictive for all to authenticated
  using (bucket_id not in ('eventos-docs','eventos-midia','presskit','presskit-fotos') or (select public.bw_sessao_forte()))
  with check (bucket_id not in ('eventos-docs','eventos-midia','presskit','presskit-fotos') or (select public.bw_sessao_forte()));

-- PROVA na mesma transação: qualquer diferença desfaz tudo. (Excluir conta e restaurar backup NÃO são chamadas aqui: só confere que o texto mudou.)
select pg_temp.contar('adm', 'aal1', 'adm so senha'), pg_temp.contar('adm', 'aal2', 'adm codigo'), pg_temp.contar('comum', 'aal1', 'comum depois');
do $p$
declare x text;
begin
  if not exists (select 1 from bw_quem where quem = 'adm') or not exists (select 1 from bw_quem where quem = 'comum') then raise exception 'faltou conta para a prova'; end if;
  select string_agg(onde || '=' || n, ', ') into x from bw_prova where quem = 'adm so senha' and n > 0; if x is not null then raise exception 'so com a senha ainda ve: %', x; end if;
  select string_agg(a.onde, ', ') into x from bw_prova a join bw_prova d on d.onde = a.onde and d.quem = 'adm codigo' where a.quem = 'adm antes' and a.n <> d.n; if x is not null then raise exception 'com o codigo mudou: %', x; end if;
  select string_agg(a.onde, ', ') into x from bw_prova a join bw_prova d on d.onde = a.onde and d.quem = 'comum depois' where a.quem = 'comum antes' and a.n <> d.n; if x is not null then raise exception 'conta comum mudou: %', x; end if;
  if (select sum(n) from bw_prova where quem = 'adm codigo') = 0 then raise exception 'prova vazia'; end if;
  select string_agg(p.proname, ', ') into x from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef and p.prosrc like '%auth.uid()%' and has_function_privilege('authenticated', p.oid, 'execute')
    and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype) and p.prosrc not like '%is_bw_admin%' and p.proname <> 'bw_sessao_forte';
  if x is not null then raise exception 'funcao sem a trava: %', x; end if;
end $p$;
create temp table bw_resumo as select onde, max(n) filter (where quem = 'adm so senha') so_senha, max(n) filter (where quem = 'adm codigo') com_codigo, max(n) filter (where quem = 'comum depois') conta_comum from bw_prova group by onde;
commit;
select * from bw_resumo order by com_codigo desc, onde;
-- RODADO em 27/12/2026 com o "sim" do dono (12h25). Resultado: só a senha = 0 linhas nos 20 lugares; com o código e conta comum = iguais a antes.
-- DESFAZER: drop policy "duas etapas" nas 18 tabelas e em storage.objects; nas 15 funções, trocar public.bw_uid() de volta por auth.uid().
