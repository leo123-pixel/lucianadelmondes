begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

-- O aviso de lead (E6) recebe o id e o nome do modelo da mesma chamada que grava.
create temporary table r on commit drop as
select public.insert_lead(
  'Ana', '67981113333', (select id from public.hearing_aid_models order by name limit 1),
  'vitrine_modelo', '/aparelhos-auditivos', '{}'::jsonb, now(), 'v1'
) as res;

select is(
  (select (res ->> 'lead_id')::uuid from r),
  (select id from public.leads where whatsapp = '67981113333'),
  'insert_lead returns the id of the lead it saved'
);
select is(
  (select res ->> 'model_name' from r),
  (select name from public.hearing_aid_models order by name limit 1),
  'insert_lead returns the name of the chosen model'
);
select is(
  public.insert_lead('Bia', '67981114444', null, 'lp_aparelhos', null, '{}'::jsonb, now(), 'v1')
    -> 'model_name',
  'null'::jsonb,
  'insert_lead returns no model name when no model was chosen'
);
select is(
  public.insert_lead(
    'Ana', '67981113333', (select id from public.hearing_aid_models order by name limit 1),
    'vitrine_modelo', '/aparelhos-auditivos', '{}'::jsonb, now(), 'v1'
  ),
  '{"inserted": false}'::jsonb,
  'insert_lead saves nothing and returns no id for a lead within a day'
);
select ok(
  not has_function_privilege('anon',
    'public.insert_lead(text, text, uuid, text, text, jsonb, timestamptz, text)', 'EXECUTE')
  and not has_function_privilege('authenticated',
    'public.insert_lead(text, text, uuid, text, text, jsonb, timestamptz, text)', 'EXECUTE'),
  'only the service role runs insert_lead'
);

select * from finish();
rollback;
