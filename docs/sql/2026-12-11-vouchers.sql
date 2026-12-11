-- VOUCHERS DO PRO (11/12/2026, Claude, pedido do dono: "o usuário pode alimentar com voucher o período de utilização PRO").
-- Um voucher = um código de uso único que vale N dias de PRO. Quem cria é só o ADM (ou, depois, o aviso de compra da Hotmart /
-- Mercado Pago pelo servidor). Quem usa é a conta logada, na tela MEU PLANO. Os dias SOMAM no fim do período que a conta já tem.
-- Segurança: ninguém lê a tabela pelo navegador (RLS sem regra); usar é atômico (um código nunca vale duas vezes);
-- no máximo 8 tentativas por hora por conta (contra chute de código); o código tem 60 bits de sorteio.

create table if not exists public.bw_vouchers (
  codigo text primary key,
  dias integer not null check (dias between 1 and 1100),
  origem text,                                  -- ex.: "manual", "hotmart anual", "mercado pago"
  obs text,
  criado timestamptz not null default now(),
  criado_por uuid references auth.users(id) on delete set null,
  vale_ate date,                                -- último dia para ATIVAR (vazio = não vence)
  usado_por uuid references auth.users(id) on delete set null,
  usado_em timestamptz
);
alter table public.bw_vouchers enable row level security;
revoke all on public.bw_vouchers from anon, authenticated;

create table if not exists public.bw_voucher_tentativas (
  dono uuid not null references auth.users(id) on delete cascade,
  em timestamptz not null default now()
);
create index if not exists bw_voucher_tent_i on public.bw_voucher_tentativas (dono, em);
alter table public.bw_voucher_tentativas enable row level security;
revoke all on public.bw_voucher_tentativas from anon, authenticated;

-- código legível: BW-XXXX-XXXX-XXXX (sem 0/O/1/I/L), 12 letras sorteadas = 60 bits
create or replace function public.bw_voucher_codigo()
returns text language plpgsql security definer set search_path = public, extensions as $$
declare abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea := gen_random_bytes(12); r text := 'BW'; i integer;
begin
  for i in 0..11 loop
    if i % 4 = 0 then r := r || '-'; end if;
    r := r || substr(abc, (get_byte(b, i) % 31) + 1, 1);
  end loop;
  return r;
end $$;
revoke all on function public.bw_voucher_codigo() from public, anon, authenticated;

-- ADM: cria vouchers
create or replace function public.bw_voucher_criar(p_qtd integer, p_dias integer, p_origem text default 'manual', p_obs text default null, p_vale_ate date default null)
returns json language plpgsql security definer set search_path = public as $$
declare v text; lista text[] := '{}'; i integer;
begin
  if not public.is_bw_admin() then raise exception 'SO_ADM'; end if;
  if p_qtd is null or p_qtd < 1 or p_qtd > 200 then raise exception 'QTD_INVALIDA'; end if;
  if p_dias is null or p_dias < 1 or p_dias > 1100 then raise exception 'DIAS_INVALIDOS'; end if;
  for i in 1..p_qtd loop
    loop
      v := public.bw_voucher_codigo();
      begin
        insert into public.bw_vouchers (codigo, dias, origem, obs, criado_por, vale_ate)
        values (v, p_dias, left(coalesce(p_origem, 'manual'), 60), left(p_obs, 200), auth.uid(), p_vale_ate);
        exit;
      exception when unique_violation then null; end;
    end loop;
    lista := lista || v;
  end loop;
  return json_build_object('ok', true, 'codigos', to_json(lista), 'dias', p_dias);
end $$;
revoke all on function public.bw_voucher_criar(integer, integer, text, text, date) from public, anon;
grant execute on function public.bw_voucher_criar(integer, integer, text, text, date) to authenticated;

-- ADM: lista (os 300 mais recentes) e cancelar um voucher ainda não usado
create or replace function public.bw_vouchers_lista()
returns json language plpgsql security definer set search_path = public as $$
begin
  if not public.is_bw_admin() then raise exception 'SO_ADM'; end if;
  return coalesce((select json_agg(x) from (
    select v.codigo, v.dias, v.origem, v.obs, v.criado, v.vale_ate, v.usado_em, u.email as usado_por
    from public.bw_vouchers v left join auth.users u on u.id = v.usado_por
    order by v.criado desc limit 300) x), '[]'::json);
end $$;
revoke all on function public.bw_vouchers_lista() from public, anon;
grant execute on function public.bw_vouchers_lista() to authenticated;

create or replace function public.bw_voucher_cancelar(p_codigo text)
returns json language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not public.is_bw_admin() then raise exception 'SO_ADM'; end if;
  delete from public.bw_vouchers where codigo = upper(trim(p_codigo)) and usado_por is null;
  get diagnostics n = row_count;
  return json_build_object('ok', n > 0);
end $$;
revoke all on function public.bw_voucher_cancelar(text) from public, anon;
grant execute on function public.bw_voucher_cancelar(text) to authenticated;

-- A CONTA LOGADA usa um voucher: soma os dias no PRO dela
create or replace function public.bw_voucher_usar(p_codigo text)
returns json language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid(); hoje date := (now() at time zone 'America/Sao_Paulo')::date;
        c text := upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
        v public.bw_vouchers%rowtype; p public.bw_planos%rowtype; base date; novo date; n integer;
begin
  if eu is null then raise exception 'SEM_LOGIN'; end if;
  -- contra chute de código: 8 tentativas por hora
  delete from public.bw_voucher_tentativas where em < now() - interval '1 day';
  select count(*) into n from public.bw_voucher_tentativas where dono = eu and em > now() - interval '1 hour';
  if n >= 8 then return json_build_object('ok', false, 'erro', 'MUITAS_TENTATIVAS'); end if;
  insert into public.bw_voucher_tentativas (dono) values (eu);
  -- aceita com ou sem traços / minúsculas
  if length(c) <> 14 or left(c, 2) <> 'BW' then return json_build_object('ok', false, 'erro', 'CODIGO_INVALIDO'); end if;
  c := 'BW-' || substr(c, 3, 4) || '-' || substr(c, 7, 4) || '-' || substr(c, 11, 4);
  select * into p from public.bw_planos where dono = eu;
  if found and p.plano = 'pro' and p.ate is null then return json_build_object('ok', false, 'erro', 'JA_SEM_PRAZO'); end if;
  -- pega o voucher de forma atômica: só um pedido consegue marcar como usado
  update public.bw_vouchers set usado_por = eu, usado_em = now()
  where codigo = c and usado_por is null and (vale_ate is null or vale_ate >= hoje)
  returning * into v;
  if not found then
    if exists (select 1 from public.bw_vouchers where codigo = c and usado_por is not null) then return json_build_object('ok', false, 'erro', 'JA_USADO'); end if;
    if exists (select 1 from public.bw_vouchers where codigo = c) then return json_build_object('ok', false, 'erro', 'VENCIDO'); end if;
    return json_build_object('ok', false, 'erro', 'CODIGO_INVALIDO');
  end if;
  base := case when p.plano = 'pro' and p.ate is not null and p.ate >= hoje then p.ate else hoje end;
  novo := base + v.dias;
  insert into public.bw_planos (dono, plano, ate, obs, atualizado) values (eu, 'pro', novo, 'voucher ' || coalesce(v.origem, ''), now())
  on conflict (dono) do update set plano = 'pro', ate = excluded.ate, obs = excluded.obs, atualizado = now();
  -- acertou: zera as tentativas
  delete from public.bw_voucher_tentativas where dono = eu;
  return json_build_object('ok', true, 'dias', v.dias, 'ate', novo);
end $$;
revoke all on function public.bw_voucher_usar(text) from public, anon;
grant execute on function public.bw_voucher_usar(text) to authenticated;

-- conferência: rls true/true, 0 e 0 regras, um código de exemplo no formato (não é gravado)
select (select relrowsecurity from pg_class where relname = 'bw_vouchers') as rls_vouchers,
       (select relrowsecurity from pg_class where relname = 'bw_voucher_tentativas') as rls_tent,
       (select count(*) from pg_policies where tablename in ('bw_vouchers', 'bw_voucher_tentativas')) as regras,
       public.bw_voucher_codigo() ~ '^BW-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$' as formato_ok;
