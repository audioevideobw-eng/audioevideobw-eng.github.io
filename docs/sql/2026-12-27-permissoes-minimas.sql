-- 27/12/2026 · PERMISSÕES MÍNIMAS (dono: "Corrija e sane tudo") · Security Advisor: 71 avisos, nenhum erro.
-- O RLS já barrava tudo isto; aqui sai a permissão que sobrava (segunda porta). Não muda dado nenhum. Roda inteiro ou não roda (transação).
-- 1) função de GATILHO não precisa ser chamável por ninguém (o gatilho continua disparando);
-- 2) função que exige login sai do visitante. ERRO ANTIGO NOSSO: "revoke ... from public" NÃO tira do anon (o Supabase dá direto ao papel);
-- 3) visitante só GRAVA nas 4 tabelas de formulário público; ninguém da API tem TRUNCATE (o RLS não segura TRUNCATE).
-- A LEITURA do visitante não muda (o RLS devolve vazio, e telas abertas sem login contam com isso).
-- DESFAZER: grant execute on function public.<nome> to anon, authenticated; grant insert, update, delete, truncate on public.<tabela> to anon;
begin;

do $$
declare f record;
begin
  for f in select p.oid::regprocedure as fn from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.prosecdef and p.prorettype in ('trigger'::regtype, 'event_trigger'::regtype) loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.fn);
  end loop;
  for f in select p.oid::regprocedure as fn from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('bw_excluir_minha_conta','bw_fiscal_resposta_decidir','fin_gerar_chave','fin_minha_conexao','fin_minha_plataforma') loop
    execute format('revoke execute on function %s from public, anon', f.fn);
    execute format('grant execute on function %s to authenticated', f.fn);
  end loop;
end $$;

revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
revoke insert, update, delete on all tables in schema public from anon;
grant insert on public.equipe_cadastros, public.equipe_presenca, public.bw_pedidos, public.orcamentos to anon;

-- conferência: qualquer uma que falhe desfaz tudo
do $$
declare t text; msg text; n int;
begin
  foreach t in array array['equipe_cadastros','equipe_presenca','bw_pedidos','orcamentos'] loop
    if not has_table_privilege('anon', 'public.' || t, 'insert') then raise exception 'visitante perdeu o envio em %', t; end if;
  end loop;
  -- o formulário público continua chegando ao gatilho: link falso tem de dar LINK_INVALIDO, e não "permission denied"
  foreach t in array array['insert into public.equipe_cadastros (token) values (''teste-escudo-falso'')',
                           'insert into public.bw_pedidos (token) values (''teste-escudo-falso'')',
                           'insert into public.equipe_presenca (evento_id) values (''999999999'')'] loop
    msg := 'gravou';
    begin
      perform set_config('role', 'anon', true);
      execute t;
    exception when others then msg := sqlerrm;
    end;
    if msg not like 'LINK_INVALIDO%' then raise exception 'conferencia falhou: % -> %', t, msg; end if;
  end loop;
  foreach t in array array['bw_fiscal_link_ler','bw_fiscal_link_enviar','bw_galeria_fotos','bw_origem_registrar','bw_presskit_ver','fin_plataforma','fin_sync'] loop
    select count(*) into n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = t and has_function_privilege('anon', p.oid, 'execute');
    if n = 0 then raise exception 'visitante perdeu a funcao publica %', t; end if;
  end loop;
  select count(*) into n from information_schema.role_table_grants where table_schema = 'public' and grantee = 'authenticated'
    and table_name = 'user_data' and privilege_type in ('SELECT','INSERT','UPDATE','DELETE');
  if n <> 4 then raise exception 'conta logada perdeu permissao em user_data (%)', n; end if;
end $$;

commit;

select 'funcoes que o visitante chama' as item, string_agg(p.proname, ', ' order by p.proname) as valor
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef and has_function_privilege('anon', p.oid, 'execute')
union all select 'tabelas onde o visitante grava', string_agg(distinct table_name, ', ') from information_schema.role_table_grants
  where table_schema = 'public' and grantee = 'anon' and privilege_type in ('INSERT','UPDATE','DELETE','TRUNCATE')
union all select 'TRUNCATE para visitante ou logado', count(*)::text from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon','authenticated') and privilege_type = 'TRUNCATE';
