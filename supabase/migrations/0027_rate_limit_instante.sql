-- Erros do login e bloqueio no instante exato (E7, AU-01, AC 3).
-- `hit_rate_limit` (0004) guarda o toque na fatia de `p_window_seconds` em que ele caiu,
-- então a leitura de `rate_limit_count` sobre a última janela pode perder um erro de poucos
-- segundos antes, ou guardá-lo por quase o dobro. O login grava cada erro, e a marca do
-- bloqueio, com `window_start = now()`: a contagem dos últimos 900 s é exata, e o bloqueio
-- dura 15 minutos contados da sexta tentativa.

create or replace function public.rate_limit_mark(p_key text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, clock_timestamp(), 1)
  on conflict (key, window_start) do update set count = r.count + 1;
end;
$$;

revoke execute on function public.rate_limit_mark(text) from public, anon, authenticated;
grant execute on function public.rate_limit_mark(text) to service_role;
