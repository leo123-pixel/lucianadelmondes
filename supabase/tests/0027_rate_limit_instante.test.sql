begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

-- Cada marca entra no instante exato e é lida na janela.
select public.rate_limit_mark('login:instante@teste.local') from generate_series(1, 3);
select is(
  public.rate_limit_count('login:instante@teste.local', 900),
  3,
  'rate_limit_mark counts each mark at the moment it happened'
);

-- Uma marca de 899 s atrás ainda conta; uma de 901 s atrás não.
insert into public.rate_limits (key, window_start, count) values
  ('bloqueio:login:borda@teste.local', now() - interval '899 seconds', 1),
  ('bloqueio:login:passou@teste.local', now() - interval '901 seconds', 1);
select is(
  public.rate_limit_count('bloqueio:login:borda@teste.local', 900),
  1,
  'a mark 899 seconds old is still inside the 15 minute window'
);
select is(
  public.rate_limit_count('bloqueio:login:passou@teste.local', 900),
  0,
  'a mark 901 seconds old is outside the 15 minute window'
);

select ok(
  not has_function_privilege('anon', 'public.rate_limit_mark(text)', 'EXECUTE')
  and not has_function_privilege('authenticated', 'public.rate_limit_mark(text)', 'EXECUTE')
  and has_function_privilege('service_role', 'public.rate_limit_mark(text)', 'EXECUTE'),
  'only the service role runs rate_limit_mark'
);

select * from finish();
rollback;
