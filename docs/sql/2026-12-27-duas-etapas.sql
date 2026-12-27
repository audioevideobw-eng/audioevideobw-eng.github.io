-- DUAS ETAPAS NO SERVIDOR (27/12/2026) — rodado com o "sim" do dono (11h12), depois da tela publicada e dos 2 aparelhos testados.
-- Conta com aparelho cadastrado só lê e grava com a sessão completa (aal2). Conta sem duas etapas segue igual.
begin;
create or replace function public.bw_sessao_forte() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->>'aal','') = 'aal2'
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
$$;
revoke all on function public.bw_sessao_forte() from public, anon;
grant execute on function public.bw_sessao_forte() to authenticated, service_role;

create or replace function public.is_bw_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.bw_admins where lower(email) = lower(coalesce(auth.jwt()->>'email','')))
     and public.bw_sessao_forte()
$$;

drop policy if exists "duas etapas" on public.user_data;
create policy "duas etapas" on public.user_data as restrictive for all to authenticated
  using ((select public.bw_sessao_forte())) with check ((select public.bw_sessao_forte()));
-- PROVA na mesma transação: qualquer falha desfaz tudo.
do $prova$
declare a uuid; b uuid; total int; n int; m int; adm boolean; ea text; eb text;
begin
  select u.id, u.email into a, ea from public.bw_admins x join auth.users u on lower(u.email) = lower(x.email) join auth.mfa_factors f on f.user_id = u.id and f.status = 'verified' limit 1;
  if a is null then raise exception 'adm sem aparelho confirmado'; end if;
  select count(*) into total from public.user_data where user_id = a;
  select d.user_id, u.email into b, eb from public.user_data d join auth.users u on u.id = d.user_id where not exists (select 1 from auth.mfa_factors f where f.user_id = d.user_id and f.status = 'verified') limit 1;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'email', ea, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform set_config('role', 'authenticated', true);
  select count(*) into n from public.user_data; adm := public.is_bw_admin();
  if n <> 0 or adm then raise exception 'so com a senha ainda passa: % linhas, adm %', n, adm; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'email', ea, 'role', 'authenticated', 'aal', 'aal2')::text, true);
  select count(*) into n from public.user_data; adm := public.is_bw_admin();
  if n <> total or total = 0 or not adm then raise exception 'com o codigo nao abriu: % de %, adm %', n, total, adm; end if;
  if b is not null then
    perform set_config('request.jwt.claims', json_build_object('sub', b, 'email', eb, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    select count(*) into m from public.user_data; if m = 0 then raise exception 'conta sem duas etapas perdeu acesso'; end if;
  end if;
  perform set_config('role', 'postgres', true);
end $prova$;
commit;
select 'trava ligada e provada' as resultado, (select count(*) from pg_policies where schemaname='public' and tablename='user_data') as regras;
-- DESFAZER: drop policy "duas etapas" on public.user_data; e recriar is_bw_admin() sem a linha "and public.bw_sessao_forte()".
-- PERDEU O CELULAR (dono do projeto): painel do Supabase, Authentication, Users, abrir a conta e remover o fator.
