begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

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

-- Uma janela nova recomeça: a contagem da janela anterior não vale.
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
