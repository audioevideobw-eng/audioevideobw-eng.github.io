-- 11/12/2026 · CONFIGURAÇÃO FISCAL + LINK DO CONTADOR (pedido do dono)
-- A configuração fiscal de cada conta mora em user_data (chave neg_fiscal, sincronizada pelo bw-sync, RLS de sempre).
-- Estas duas tabelas servem só ao LINK DE AJUSTES: o dono gera um link (fiscal.html → contador.html?t=TOKEN) e manda à
-- contabilidade; o contador, SEM conta e SEM login, preenche o formulário e a resposta fica PENDENTE até o dono aprovar.
-- Segurança:
--   * quem visita o link NÃO lista nada e NÃO lê user_data: só a função bw_fiscal_link_ler(token) devolve o nome da empresa e a
--     foto da configuração fiscal que o PRÓPRIO dono escolheu pôr no link (campos fiscais; nada de clientes, eventos ou valores);
--   * enviar só pela função bw_fiscal_link_enviar(token, …): confere o token, a validade, se não foi revogado e o limite de envios;
--     guarda só os campos da LISTA BRANCA, com tamanho limitado; nunca escreve na conta do dono — a resposta espera a aprovação;
--   * tabelas com RLS por auth.uid(); anon não tem nenhum acesso direto; o dono vem sempre da sessão (gatilho).

-- 1) LINKS
create table if not exists public.bw_fiscal_links (
  token text primary key check (token ~ '^[a-z0-9]{24,48}$'),
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  empresa text not null default '' check (char_length(empresa) <= 160),
  atual jsonb not null default '{}'::jsonb check (jsonb_typeof(atual) = 'object' and pg_column_size(atual) < 20000),
  criado timestamptz not null default now(),
  expira timestamptz not null default now() + interval '30 days',
  revogado boolean not null default false,
  envios int not null default 0
);
create index if not exists bw_fiscal_links_dono on public.bw_fiscal_links (dono);
alter table public.bw_fiscal_links enable row level security;

drop policy if exists fl_ver on public.bw_fiscal_links;
drop policy if exists fl_criar on public.bw_fiscal_links;
drop policy if exists fl_mudar on public.bw_fiscal_links;
drop policy if exists fl_apagar on public.bw_fiscal_links;
create policy fl_ver on public.bw_fiscal_links for select to authenticated using (dono = auth.uid());
create policy fl_criar on public.bw_fiscal_links for insert to authenticated with check (dono = auth.uid());
create policy fl_mudar on public.bw_fiscal_links for update to authenticated using (dono = auth.uid()) with check (dono = auth.uid());
create policy fl_apagar on public.bw_fiscal_links for delete to authenticated using (dono = auth.uid());
revoke all on public.bw_fiscal_links from anon, authenticated;
grant select, delete on public.bw_fiscal_links to authenticated;
grant insert (token, empresa, atual) on public.bw_fiscal_links to authenticated;
grant update (revogado) on public.bw_fiscal_links to authenticated;

-- dono = sessão; validade de 30 dias fixada no servidor; limite de 10 links por conta
create or replace function public.bw_fiscal_links_dono() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.dono := auth.uid();
  new.criado := now(); new.expira := now() + interval '30 days'; new.revogado := false; new.envios := 0;
  if new.dono is null then raise exception 'SEM_LOGIN'; end if;
  if (select count(*) from public.bw_fiscal_links where dono = new.dono) >= 10 then raise exception 'LIMITE_LINKS'; end if;
  return new;
end $$;
drop trigger if exists bw_fiscal_links_dono on public.bw_fiscal_links;
create trigger bw_fiscal_links_dono before insert on public.bw_fiscal_links for each row execute function public.bw_fiscal_links_dono();

-- 2) RESPOSTAS DO CONTADOR (pendentes até o dono decidir)
create table if not exists public.bw_fiscal_respostas (
  id uuid primary key default gen_random_uuid(),
  token text not null references public.bw_fiscal_links(token) on delete cascade,
  dono uuid not null references auth.users(id) on delete cascade,
  quem text not null default '' check (char_length(quem) <= 120),
  dados jsonb not null check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) < 20000),
  status text not null default 'pendente' check (status in ('pendente', 'aprovado', 'recusado')),
  criado timestamptz not null default now(),
  decidido timestamptz
);
create index if not exists bw_fiscal_respostas_dono on public.bw_fiscal_respostas (dono);
alter table public.bw_fiscal_respostas enable row level security;

drop policy if exists fr_ver on public.bw_fiscal_respostas;
drop policy if exists fr_apagar on public.bw_fiscal_respostas;
create policy fr_ver on public.bw_fiscal_respostas for select to authenticated using (dono = auth.uid());
create policy fr_apagar on public.bw_fiscal_respostas for delete to authenticated using (dono = auth.uid());
revoke all on public.bw_fiscal_respostas from anon, authenticated;
grant select, delete on public.bw_fiscal_respostas to authenticated;
-- (sem insert/update direto: entrar só pela função do link; decidir só pela função do dono)

-- 3) FUNÇÕES PÚBLICAS DO LINK (o contador não tem conta)
create or replace function public.bw_fiscal_link_ler(p_token text) returns jsonb language sql security definer set search_path = public stable as $$
  select jsonb_build_object('empresa', empresa, 'atual', atual, 'expira', expira)
  from public.bw_fiscal_links
  where token = p_token and not revogado and expira > now() and envios < 10
$$;

create or replace function public.bw_fiscal_link_enviar(p_token text, p_quem text, p_dados jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  l public.bw_fiscal_links;
  limpo jsonb;
  campos text[] := array['razao','cnpj','municipio','regime','anexo','anexoVenda','fatorR','cnaes','aliqModo','aliqFixa','rbt12','folha12',
    'issRetidoDeduz','issParcela','apuracao','prolabore','inss','prolaboreDia','restoDistribuicao',
    'escritorio','responsavel','email','telefone','honorarios','honorariosDia','obs'];
begin
  if p_token is null or p_token !~ '^[a-z0-9]{24,48}$' then raise exception 'LINK_INVALIDO'; end if;
  select * into l from public.bw_fiscal_links where token = p_token for update;
  if not found or l.revogado or l.expira <= now() then raise exception 'LINK_INVALIDO'; end if;
  if l.envios >= 10 then raise exception 'LIMITE_ENVIOS'; end if;
  if p_dados is null or jsonb_typeof(p_dados) <> 'object' then raise exception 'DADOS_INVALIDOS'; end if;
  -- só a lista branca; cada valor vira texto/número/sim-não curto (nada de objetos aninhados)
  select coalesce(jsonb_object_agg(k, case when jsonb_typeof(v) in ('number', 'boolean') then v else to_jsonb(left(v #>> '{}', 2000)) end), '{}'::jsonb)
    into limpo
    from jsonb_each(p_dados) as e(k, v)
    where k = any(campos) and jsonb_typeof(v) in ('string', 'number', 'boolean');
  if limpo = '{}'::jsonb then raise exception 'DADOS_INVALIDOS'; end if;
  insert into public.bw_fiscal_respostas (token, dono, quem, dados) values (l.token, l.dono, left(coalesce(p_quem, ''), 120), limpo);
  update public.bw_fiscal_links set envios = envios + 1 where token = l.token;
  return true;
end $$;

-- 4) DECIDIR (só o dono, logado)
create or replace function public.bw_fiscal_resposta_decidir(p_id uuid, p_status text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'SEM_LOGIN'; end if;
  if p_status not in ('aprovado', 'recusado') then raise exception 'STATUS_INVALIDO'; end if;
  update public.bw_fiscal_respostas set status = p_status, decidido = now()
    where id = p_id and dono = auth.uid() and status = 'pendente';
  return found;
end $$;

revoke all on function public.bw_fiscal_link_ler(text) from public;
revoke all on function public.bw_fiscal_link_enviar(text, text, jsonb) from public;
revoke all on function public.bw_fiscal_resposta_decidir(uuid, text) from public;
grant execute on function public.bw_fiscal_link_ler(text) to anon, authenticated;
grant execute on function public.bw_fiscal_link_enviar(text, text, jsonb) to anon, authenticated;
grant execute on function public.bw_fiscal_resposta_decidir(uuid, text) to authenticated;

-- conferência (deve dar: rls true/true · 4 regras nos links · 2 nas respostas)
select (select relrowsecurity from pg_class where oid = 'public.bw_fiscal_links'::regclass) as rls_links,
  (select relrowsecurity from pg_class where oid = 'public.bw_fiscal_respostas'::regclass) as rls_respostas,
  (select count(*) from pg_policies where tablename = 'bw_fiscal_links') as regras_links,
  (select count(*) from pg_policies where tablename = 'bw_fiscal_respostas') as regras_respostas;
