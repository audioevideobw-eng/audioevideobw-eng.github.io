-- 10/12/2026 · CONEXÕES, etapa 2 (dono: "faça tudo primeiro e depois envio para ele"): libera os tipos PARCEIRO e CLIENTE.
-- Os cachês (tipo 'cache' nos cartões) e a coluna mostra_valor já existiam desde a etapa 1. Nada de permissão muda aqui.
alter table public.bw_conexoes drop constraint if exists bw_conexoes_tipo_check;
alter table public.bw_conexoes add constraint bw_conexoes_tipo_check check (tipo in ('equipe', 'parceiro', 'cliente'));

-- conferência (deve dar: tipos = true · rls1 = true · rls2 = true · 4 regras em cada tabela)
select (select pg_get_constraintdef(oid) from pg_constraint where conname = 'bw_conexoes_tipo_check') like '%parceiro%cliente%' as tipos,
  (select relrowsecurity from pg_class where oid = 'public.bw_conexoes'::regclass) as rls1,
  (select relrowsecurity from pg_class where oid = 'public.bw_compartilhados'::regclass) as rls2,
  (select count(*) from pg_policies where tablename = 'bw_conexoes') as regras_conexoes,
  (select count(*) from pg_policies where tablename = 'bw_compartilhados') as regras_cartoes;
