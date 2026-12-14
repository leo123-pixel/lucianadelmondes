-- Limpeza diária de dados temporários (DB-09; DB-03 AC6; Q35 na AD-031).
-- Apaga contadores de rate limit com mais de 1 dia, tokens de autoatendimento vencidos
-- há mais de 30 dias e linhas do registro de alterações com mais de 12 meses.
-- Roda como dona das tabelas, pelo pg_cron; nenhuma sessão do site a chama.

create extension if not exists pg_cron with schema pg_catalog;

create or replace function public.cleanup_expired_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits where window_start < now() - interval '1 day';
  delete from public.booking_tokens where expires_at < now() - interval '30 days';
  delete from public.audit_log where created_at < now() - interval '12 months';
end;
$$;

revoke execute on function public.cleanup_expired_data() from public, anon, authenticated, service_role;

-- 07:17 UTC é 03:17 em Campo Grande, fora do horário da clínica.
select cron.schedule('limpeza-diaria', '17 7 * * *', 'select public.cleanup_expired_data()');
