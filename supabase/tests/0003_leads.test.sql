begin;
create extension if not exists pgtap with schema extensions;

select plan(7);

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
  -- As políticas da equipe chegam no E4 (AD-027); nenhuma alcança o anônimo.
  and (select count(*) from pg_policies where schemaname = 'public' and tablename = 'leads'
        and (roles && array['anon', 'public']::name[])) = 0,
  'anon can neither read nor insert leads'
);

select is(
  (select status::text from public.leads where name = 'Maria'),
  'novo',
  'a new lead starts with status novo'
);

-- AP-04 AC 8: o mesmo WhatsApp com o mesmo modelo em 24 h grava uma linha só.
select ok(
  public.insert_lead_unless_recent('Ana', '67981112222', null, 'vitrine', '/aparelhos-auditivos',
    '{}'::jsonb, now(), 'v1')
  and not public.insert_lead_unless_recent('Ana', '67981112222', null, 'vitrine',
    '/aparelhos-auditivos', '{}'::jsonb, now(), 'v1'),
  'insert_lead_unless_recent keeps one lead for the same whatsapp and model within a day'
);
select is(
  (select count(*)::int from public.leads where whatsapp = '67981112222'),
  1,
  'only one row was written'
);
select ok(
  not has_function_privilege('anon',
    'public.insert_lead_unless_recent(text, text, uuid, text, text, jsonb, timestamptz, text)',
    'EXECUTE'),
  'anon cannot run insert_lead_unless_recent'
);

select * from finish();
rollback;
