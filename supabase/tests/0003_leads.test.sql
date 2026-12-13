begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

insert into public.leads (name, whatsapp, source, consent_at, consent_version)
values ('Maria', '67991234567', 'form_modelo', now(), 'v1');

-- C4 (AP-01 AC4): o anon não lê nem insere leads.
set local role anon;
select throws_ok(
  $$ select count(*) from public.leads $$,
  '42501',
  null,
  'anon cannot read leads'
);
select throws_ok(
  $$ insert into public.leads (name, whatsapp, source, consent_at, consent_version)
     values ('Robô', '67990000000', 'form_modelo', now(), 'v1') $$,
  '42501',
  null,
  'anon cannot insert leads'
);
reset role;

select ok(
  not has_table_privilege('anon', 'public.leads', 'SELECT')
  and not has_table_privilege('anon', 'public.leads', 'INSERT')
  and (select relrowsecurity from pg_class where oid = 'public.leads'::regclass)
  and (select count(*) from pg_policies where schemaname = 'public' and tablename = 'leads') = 0,
  'anon can neither read nor insert leads'
);

select is(
  (select status::text from public.leads where name = 'Maria'),
  'novo',
  'a new lead starts with status novo'
);

select * from finish();
rollback;
