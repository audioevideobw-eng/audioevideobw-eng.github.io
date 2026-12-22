-- CHAVE DA ROTINA DOS AVISOS POR E-MAIL — 22/12/2026, Claude (auditoria de segurança, item 2)
-- Antes: qualquer um que soubesse o endereço podia disparar a rotina das 7h. Agora ela só roda com uma chave que NASCE e FICA no Vault do banco:
-- ninguém vê, copia nem digita. Ordem: 1) rodar este SQL  2) publicar a função bw-avisos nova. (No intervalo a função antiga continua funcionando.)
-- Desfazer: publicar a função anterior (git) — o cabeçalho a mais não atrapalha.
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'bw_cron_avisos') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'bw_cron_avisos', 'Rotina diaria dos avisos por e-mail (bw-avisos)');
  end if;
end $$;

create or replace function public.bw_cron_confere(p_chave text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets s where s.name = 'bw_cron_avisos' and length(p_chave) = 64 and s.decrypted_secret = p_chave);
$$;
revoke all on function public.bw_cron_confere(text) from public, anon, authenticated;
grant execute on function public.bw_cron_confere(text) to service_role;

select cron.unschedule('bw-avisos-diario') where exists (select 1 from cron.job where jobname = 'bw-avisos-diario');
select cron.schedule('bw-avisos-diario', '0 10 * * *', $job$
  select net.http_post(
    url := 'https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-avisos',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-bw-cron', (select decrypted_secret from vault.decrypted_secrets where name = 'bw_cron_avisos')),
    body := '{"modo":"cron"}'::jsonb,
    timeout_milliseconds := 120000);
$job$);

-- CONFERÊNCIA (não mostra a chave): esperado 1 · 1 · false · false · true
select (select count(*) from vault.secrets where name = 'bw_cron_avisos') as chave,
       (select count(*) from cron.job where jobname = 'bw-avisos-diario' and command like '%x-bw-cron%') as rotina,
       has_function_privilege('anon', 'public.bw_cron_confere(text)', 'execute') as visitante,
       has_function_privilege('authenticated', 'public.bw_cron_confere(text)', 'execute') as logado,
       has_function_privilege('service_role', 'public.bw_cron_confere(text)', 'execute') as servidor;
