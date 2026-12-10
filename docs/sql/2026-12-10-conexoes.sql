-- 10/12/2026 · CONEXÕES (pedido do dono): ligar duas contas do ecossistema e compartilhar SÓ cartões enxutos.
-- Etapa 1: tipo "equipe" — quem escala manda o cartão do evento (nome, datas, local, montagem, horário); quem recebe só VÊ e confirma presença.
-- Nunca atravessa: valor do contrato, cliente, custos, lucro, cachê dos outros. Quem recebe NÃO ganha acesso a user_data de ninguém:
-- lê só as linhas destas duas tabelas em que é o convidado.
-- Segurança: RLS nas duas tabelas + permissão POR COLUNA (ninguém troca dono, convidado, situação nem a resposta do outro pelo site);
-- aceitar o convite e responder presença só pelas funções abaixo, que conferem quem está logado.

-- 1) CONEXÕES (o convite e a ligação)
create table if not exists public.bw_conexoes (
  id uuid primary key default gen_random_uuid(),
  token text not null unique check (token ~ '^[a-z0-9]{24,48}$'),
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  convidado uuid references auth.users(id) on delete cascade,
  tipo text not null default 'equipe' check (tipo in ('equipe')),
  nome_dono text not null check (char_length(nome_dono) between 1 and 80),
  nome_convidado text not null default '' check (char_length(nome_convidado) <= 80),
  colab_id text not null default '' check (char_length(colab_id) <= 60),
  mostra_valor boolean not null default true,
  email_dono text not null default '',
  email_convidado text not null default '',
  status text not null default 'pendente' check (status in ('pendente', 'ativa')),
  criado timestamptz not null default now(),
  aceito_em timestamptz
);
create index if not exists bw_conexoes_dono on public.bw_conexoes (dono);
create index if not exists bw_conexoes_convidado on public.bw_conexoes (convidado);
alter table public.bw_conexoes enable row level security;

drop policy if exists cx_ver on public.bw_conexoes;
drop policy if exists cx_criar on public.bw_conexoes;
drop policy if exists cx_mudar on public.bw_conexoes;
drop policy if exists cx_apagar on public.bw_conexoes;
create policy cx_ver on public.bw_conexoes for select to authenticated using (dono = auth.uid() or convidado = auth.uid());
create policy cx_criar on public.bw_conexoes for insert to authenticated with check (dono = auth.uid() and convidado is null and status = 'pendente');
create policy cx_mudar on public.bw_conexoes for update to authenticated using (dono = auth.uid()) with check (dono = auth.uid());
-- desconectar: qualquer um dos dois lados (os cartões saem juntos, por cascata)
create policy cx_apagar on public.bw_conexoes for delete to authenticated using (dono = auth.uid() or convidado = auth.uid());

revoke all on public.bw_conexoes from anon, authenticated;
grant select, delete on public.bw_conexoes to authenticated;
grant insert (token, tipo, nome_dono, nome_convidado, colab_id, mostra_valor) on public.bw_conexoes to authenticated;
grant update (nome_dono, nome_convidado, colab_id, mostra_valor) on public.bw_conexoes to authenticated;

-- quem convida vem sempre da sessão; guarda o e-mail de quem convida (aparece no convite); limite de 60 conexões por conta
create or replace function public.bw_conexoes_dono() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.dono := auth.uid();
  new.convidado := null; new.status := 'pendente'; new.aceito_em := null; new.email_convidado := '';
  new.email_dono := coalesce((select email from auth.users where id = auth.uid()), '');
  if (select count(*) from public.bw_conexoes where dono = auth.uid()) >= 60 then raise exception 'LIMITE_CONEXOES'; end if;
  return new;
end $$;
drop trigger if exists bw_conexoes_dono on public.bw_conexoes;
create trigger bw_conexoes_dono before insert on public.bw_conexoes for each row execute function public.bw_conexoes_dono();

-- ver UM convite pelo token (só logado; nunca a lista)
create or replace function public.bw_conexao_ver(p_token text) returns jsonb language sql security definer set search_path = public stable as $$
  select jsonb_build_object('nome_dono', nome_dono, 'email_dono', email_dono, 'tipo', tipo, 'status', status,
    'nome_convidado', nome_convidado, 'meu', dono = auth.uid(), 'vencido', criado < now() - interval '30 days')
  from public.bw_conexoes where token = p_token and auth.uid() is not null
$$;
revoke all on function public.bw_conexao_ver(text) from public, anon;
grant execute on function public.bw_conexao_ver(text) to authenticated;

-- aceitar o convite: só quem está logado, só convite pendente e com menos de 30 dias, nunca o próprio convite
create or replace function public.bw_conexao_aceitar(p_token text) returns uuid language plpgsql security definer set search_path = public as $$
declare c public.bw_conexoes; eu uuid := auth.uid();
begin
  if eu is null then raise exception 'SEM_LOGIN'; end if;
  select * into c from public.bw_conexoes where token = p_token for update;
  if c.id is null then raise exception 'CONVITE_INVALIDO'; end if;
  if c.dono = eu then raise exception 'PROPRIO_CONVITE'; end if;
  if c.status <> 'pendente' or c.criado < now() - interval '30 days' then raise exception 'CONVITE_USADO'; end if;
  if exists (select 1 from public.bw_conexoes where dono = c.dono and convidado = eu and tipo = c.tipo and status = 'ativa') then raise exception 'JA_CONECTADO'; end if;
  update public.bw_conexoes set convidado = eu, status = 'ativa', aceito_em = now(),
    email_convidado = coalesce((select email from auth.users where id = eu), '') where id = c.id;
  return c.id;
end $$;
revoke all on function public.bw_conexao_aceitar(text) from public, anon;
grant execute on function public.bw_conexao_aceitar(text) to authenticated;

-- 2) CARTÕES COMPARTILHADOS (uma cópia enxuta; etapa 1 = evento; "cache" fica pronto para a etapa 2)
create table if not exists public.bw_compartilhados (
  id uuid primary key default gen_random_uuid(),
  conexao uuid not null references public.bw_conexoes(id) on delete cascade,
  dono uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tipo text not null default 'evento' check (tipo in ('evento', 'cache')),
  ref text not null check (char_length(ref) between 1 and 80),
  dados jsonb not null default '{}'::jsonb check (pg_column_size(dados) < 4000),
  resposta text not null default '' check (resposta in ('', 'sim', 'nao')),
  respondido_em timestamptz,
  atualizado timestamptz not null default now(),
  unique (conexao, tipo, ref)
);
create index if not exists bw_compartilhados_dono on public.bw_compartilhados (dono);
alter table public.bw_compartilhados enable row level security;

drop policy if exists cp_ver on public.bw_compartilhados;
drop policy if exists cp_criar on public.bw_compartilhados;
drop policy if exists cp_mudar on public.bw_compartilhados;
drop policy if exists cp_apagar on public.bw_compartilhados;
create policy cp_ver on public.bw_compartilhados for select to authenticated using (
  dono = auth.uid() or exists (select 1 from public.bw_conexoes c where c.id = conexao and c.convidado = auth.uid() and c.status = 'ativa'));
create policy cp_criar on public.bw_compartilhados for insert to authenticated with check (
  dono = auth.uid() and exists (select 1 from public.bw_conexoes c where c.id = conexao and c.dono = auth.uid() and c.status = 'ativa'));
create policy cp_mudar on public.bw_compartilhados for update to authenticated using (dono = auth.uid()) with check (dono = auth.uid());
create policy cp_apagar on public.bw_compartilhados for delete to authenticated using (dono = auth.uid());

revoke all on public.bw_compartilhados from anon, authenticated;
grant select, delete on public.bw_compartilhados to authenticated;
grant insert (conexao, tipo, ref, dados) on public.bw_compartilhados to authenticated;
grant update (dados) on public.bw_compartilhados to authenticated;

-- dono sempre da sessão; limite de 400 cartões por conexão; se a DATA do evento mudar, a presença confirmada é zerada (a pessoa confirma de novo)
create or replace function public.bw_compartilhados_dono() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.dono := auth.uid(); new.resposta := ''; new.respondido_em := null;
    if (select count(*) from public.bw_compartilhados where conexao = new.conexao) >= 400 then raise exception 'LIMITE_CARTOES'; end if;
  elsif coalesce(new.dados->>'data', '') is distinct from coalesce(old.dados->>'data', '')
     or coalesce(new.dados->>'dataFim', '') is distinct from coalesce(old.dados->>'dataFim', '') then
    new.resposta := ''; new.respondido_em := null;
  end if;
  new.atualizado := now();
  return new;
end $$;
drop trigger if exists bw_compartilhados_dono on public.bw_compartilhados;
create trigger bw_compartilhados_dono before insert or update on public.bw_compartilhados for each row execute function public.bw_compartilhados_dono();

-- responder presença: só o CONVIDADO daquela conexão
create or replace function public.bw_compartilhado_responder(p_id uuid, p_resposta text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'SEM_LOGIN'; end if;
  if p_resposta not in ('', 'sim', 'nao') then raise exception 'RESPOSTA_INVALIDA'; end if;
  update public.bw_compartilhados s set resposta = p_resposta, respondido_em = now()
   where s.id = p_id and exists (select 1 from public.bw_conexoes c where c.id = s.conexao and c.convidado = auth.uid() and c.status = 'ativa');
  return found;
end $$;
revoke all on function public.bw_compartilhado_responder(uuid, text) from public, anon;
grant execute on function public.bw_compartilhado_responder(uuid, text) to authenticated;

-- conferência (deve dar: rls1 = true · rls2 = true · 4 regras em cada tabela · 3 funções · visitante sem permissão nas duas)
select (select relrowsecurity from pg_class where oid = 'public.bw_conexoes'::regclass) as rls1,
  (select relrowsecurity from pg_class where oid = 'public.bw_compartilhados'::regclass) as rls2,
  (select count(*) from pg_policies where tablename = 'bw_conexoes') as regras_conexoes,
  (select count(*) from pg_policies where tablename = 'bw_compartilhados') as regras_cartoes,
  (select count(*) from pg_proc where proname in ('bw_conexao_ver', 'bw_conexao_aceitar', 'bw_compartilhado_responder')) as funcoes,
  not has_table_privilege('anon', 'public.bw_conexoes', 'select') and not has_table_privilege('anon', 'public.bw_compartilhados', 'select') as visitante_fora;
