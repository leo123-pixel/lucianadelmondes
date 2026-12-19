begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

-- Três erros contados na janela; a leitura devolve 3 e não acrescenta nada.
select public.hit_rate_limit('login:leitura@teste.local', 900, 5) from generate_series(1, 3);
select is(
  (select array[
    public.rate_limit_count('login:leitura@teste.local', 900),
    public.rate_limit_count('login:leitura@teste.local', 900)
  ]),
  array[3, 3],
  'rate_limit_count reads the count without adding to it'
);

select is(
  public.rate_limit_count('login:ninguem@teste.local', 900),
  0,
  'a key without hits counts zero'
);

-- Toques de antes da janela não contam.
insert into public.rate_limits (key, window_start, count)
values ('login:antigo@teste.local', now() - interval '16 minutes', 5);
select is(
  public.rate_limit_count('login:antigo@teste.local', 900),
  0,
  'hits older than the window are not read'
);

select ok(
  not has_function_privilege('anon', 'public.rate_limit_count(text, integer)', 'EXECUTE')
  and not has_function_privilege('authenticated', 'public.rate_limit_count(text, integer)', 'EXECUTE')
  and has_function_privilege('service_role', 'public.rate_limit_count(text, integer)', 'EXECUTE'),
  'only the service role runs rate_limit_count'
);

select * from finish();
rollback;
