begin;
create extension if not exists pgtap with schema extensions;

select plan(7);

select ok(
  (select bool_and(not public.hit_rate_limit('lead:teste', 3600, 5)) from generate_series(1, 5)),
  'five hits in the window are allowed'
);
select ok(
  public.hit_rate_limit('lead:teste', 3600, 5),
  'hit_rate_limit blocks the sixth hit in the window'
);
select ok(
  not public.hit_rate_limit('lead:outro-ip', 3600, 5),
  'another key has its own count'
);

-- Janela deslizante: 5 toques há 30 minutos, mesmo antes da virada da hora, ainda contam.
insert into public.rate_limits (key, window_start, count)
values ('lead:virada', now() - interval '30 minutes', 5);
select ok(
  public.hit_rate_limit('lead:virada', 3600, 5),
  'hits from the last hour count across the turn of the hour'
);
-- Toques de mais de uma hora atrás não contam.
insert into public.rate_limits (key, window_start, count)
values ('lead:antigo', now() - interval '61 minutes', 5);
select ok(
  not public.hit_rate_limit('lead:antigo', 3600, 5),
  'hits older than the window do not count'
);

-- Passada uma hora, a contagem recomeça: os toques de antes não valem.
update public.rate_limits set window_start = window_start - interval '1 hour' where key = 'lead:teste';
select ok(
  not public.hit_rate_limit('lead:teste', 3600, 5),
  'a new window starts the count again'
);

select ok(
  not has_function_privilege('anon', 'public.hit_rate_limit(text, integer, integer)', 'EXECUTE')
  and not has_function_privilege('authenticated', 'public.hit_rate_limit(text, integer, integer)', 'EXECUTE')
  and has_function_privilege('service_role', 'public.hit_rate_limit(text, integer, integer)', 'EXECUTE')
  and not has_table_privilege('anon', 'public.rate_limits', 'SELECT'),
  'only the service role runs hit_rate_limit'
);

select * from finish();
rollback;
