-- 13/12/2026 (dono: "unir as redes sociais de quem faz parte do ecossistema… cada um curte e comenta o que o outro postou" +
-- "o local onde a pessoa adiciona perfis a se conectar ou monitorar")
-- MURAL DAS CONEXÕES: cada conta AVISA um post seu (link + legenda) e cadastra os SEUS perfis; só quem tem conexão ATIVA com ela enxerga.
-- Nada é curtido nem comentado pelo app: quem lê abre o post no Instagram e faz com a própria mão.
-- Segurança: RLS; o autor vem do servidor (auth.uid()); só links https das 4 redes; sem alterar (só criar e apagar o que é seu);
-- 10 avisos por dia e 8 perfis por conta; avisos com mais de 30 dias são apagados quando a conta avisa de novo.

-- conexão só de redes sociais (dono: "tem uma amiga de fora e ela quer montar uma conexão"): tipo novo, sem evento nem cachê
alter table public.bw_conexoes drop constraint if exists bw_conexoes_tipo_check;
alter table public.bw_conexoes add constraint bw_conexoes_tipo_check check (tipo in ('equipe', 'parceiro', 'cliente', 'social'));

create table if not exists public.bw_mural (
  id uuid primary key default gen_random_uuid(),
  autor uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tipo text not null default 'post' check (tipo in ('post', 'perfil')),
  rede text not null check (rede in ('instagram', 'youtube', 'tiktok', 'facebook')),
  link text not null check (char_length(link) <= 300 and link ~ '^https://([a-z0-9-]+\.)?(instagram\.com|youtube\.com|youtu\.be|tiktok\.com|facebook\.com|fb\.watch)/[^\s<>"]*$'),
  legenda text not null default '' check (char_length(legenda) <= 600),
  criado timestamptz not null default now()
);
create index if not exists bw_mural_autor on public.bw_mural (autor, criado desc);
alter table public.bw_mural enable row level security;

drop policy if exists mu_ver on public.bw_mural;
create policy mu_ver on public.bw_mural for select to authenticated using (
  autor = auth.uid() or exists (select 1 from public.bw_conexoes c where c.status = 'ativa'
    and ((c.dono = auth.uid() and c.convidado = bw_mural.autor) or (c.convidado = auth.uid() and c.dono = bw_mural.autor))));
drop policy if exists mu_criar on public.bw_mural;
create policy mu_criar on public.bw_mural for insert to authenticated with check (autor = auth.uid());
drop policy if exists mu_apagar on public.bw_mural;
create policy mu_apagar on public.bw_mural for delete to authenticated using (autor = auth.uid());

revoke all on public.bw_mural from anon, authenticated;
grant select, delete on public.bw_mural to authenticated;
grant insert (tipo, rede, link, legenda) on public.bw_mural to authenticated;

create or replace function public.bw_mural_antes() returns trigger language plpgsql security definer set search_path = public as $$
declare eu uuid := auth.uid();
begin
  if eu is null then raise exception 'SEM_LOGIN'; end if;
  new.autor := eu; new.criado := now(); new.id := gen_random_uuid();
  if new.tipo = 'perfil' then
    if (select count(*) from public.bw_mural where autor = eu and tipo = 'perfil') >= 8 then raise exception 'LIMITE_PERFIS'; end if;
  else
    delete from public.bw_mural where autor = eu and tipo = 'post' and criado < now() - interval '30 days';
    if (select count(*) from public.bw_mural where autor = eu and tipo = 'post' and criado > now() - interval '1 day') >= 10 then raise exception 'LIMITE_MURAL'; end if;
  end if;
  return new;
end $$;
drop trigger if exists bw_mural_antes on public.bw_mural;
create trigger bw_mural_antes before insert on public.bw_mural for each row execute function public.bw_mural_antes();

-- CONFERÊNCIA (só leitura)
select (select relrowsecurity from pg_class where relname = 'bw_mural') as rls,
       (select count(*) from pg_policies where tablename = 'bw_mural') as regras,
       has_table_privilege('anon', 'public.bw_mural', 'select') as visitante_le,
       has_table_privilege('authenticated', 'public.bw_mural', 'update') as logado_altera,
       (select pg_get_constraintdef(oid) from pg_constraint where conname = 'bw_conexoes_tipo_check') like '%social%' as tipo_redes,
       (select count(*) from public.bw_mural) as linhas;
