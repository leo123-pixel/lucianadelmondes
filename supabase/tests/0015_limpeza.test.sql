begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('70000000-0000-0000-0000-000000000001', 'Paciente', '+5567999990000', now(), 'v1');
insert into public.appointment_types (id, name, slug, duration_minutes) values
  ('70000000-0000-0000-0000-000000000002', 'Tipo', 'tipo-t12', 30);
insert into public.appointments (id, patient_id, type_id, starts_at, ends_at) values
  ('70000000-0000-0000-0000-000000000003', '70000000-0000-0000-0000-000000000001',
   '70000000-0000-0000-0000-000000000002', '2027-07-01 09:00-04', '2027-07-01 09:30-04');

insert into public.rate_limits (key, window_start, count) values
  ('t12:velho', now() - interval '2 days', 3),
  ('t12:ontem', now() - interval '25 hours', 1),
  ('t12:hora', now() - interval '30 minutes', 2),
  ('t12:agora', now(), 1);
insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at, used_at) values
  ('70000000-0000-0000-0000-000000000003', 'cancel', 't12-vencido-40d', now() - interval '40 days', null),
  ('70000000-0000-0000-0000-000000000003', 'cancel', 't12-usado-31d', now() - interval '31 days', now() - interval '35 days'),
  ('70000000-0000-0000-0000-000000000003', 'reschedule', 't12-vencido-10d', now() - interval '10 days', null),
  ('70000000-0000-0000-0000-000000000003', 'reschedule', 't12-valido', now() + interval '2 days', null);
insert into public.audit_log (action, entity, entity_id, diff, created_at) values
  ('update', 't12', 'velho', '{}', now() - interval '13 months'),
  ('update', 't12', 'quase', '{}', now() - interval '11 months'),
  ('update', 't12', 'novo', '{}', now());

select public.cleanup_expired_data();

-- C47 (DB-09 AC1): um job diário chama a limpeza.
select ok(
  (select count(*) from cron.job
    where command like '%public.cleanup_expired_data()%'
      and schedule ~ '^[0-9]{1,2} [0-9]{1,2} \* \* \*$'
      and active) = 1,
  'a daily cleanup job is scheduled'
);

-- C18 (DB-03 AC6): sai o que tem mais de 12 meses; fica o resto.
select is(
  (select string_agg(entity_id, ',' order by entity_id) from public.audit_log where entity = 't12'),
  'novo,quase',
  'cleanup deletes audit rows older than 12 months'
);

-- C48 (DB-09 AC2): rate limits com mais de 1 dia e tokens vencidos há mais de 30 dias saem.
select ok(
  not exists (select 1 from public.rate_limits where key in ('t12:velho', 't12:ontem'))
  and not exists (select 1 from public.booking_tokens
                   where token_hash in ('t12-vencido-40d', 't12-usado-31d')),
  'cleanup deletes old rate limits and long expired tokens'
);

-- C49 (DB-09 AC3): rate limits da última hora e tokens válidos ficam.
select is(
  (select string_agg(key, ',' order by key) from public.rate_limits where key like 't12:%')
  || ' | ' ||
  (select string_agg(token_hash, ',' order by token_hash) from public.booking_tokens
    where token_hash like 't12-%'),
  't12:agora,t12:hora | t12-valido,t12-vencido-10d',
  'cleanup keeps recent rate limits and valid tokens'
);

select * from finish();
rollback;
