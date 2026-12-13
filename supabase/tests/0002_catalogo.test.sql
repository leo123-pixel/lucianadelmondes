begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

-- C1 (AP-01 AC1): nenhuma coluna de preço ou condição comercial.
select is_empty(
  $$
    select column_name from information_schema.columns
    where table_schema = 'public' and table_name = 'hearing_aid_models'
      and column_name ~* '(price|preco|preço|valor|value|cost|custo|parcel|install|desconto|discount|promo|oferta|offer|frete|pagamento|payment)'
  $$,
  'hearing_aid_models has no price or commercial column'
);

-- Dados próprios do teste, isolados do seed.
delete from public.model_apps;
delete from public.hearing_aid_media;
delete from public.apps_accessories;
delete from public.hearing_aid_models;

insert into public.hearing_aid_models (id, name, slug, summary, is_active, is_featured, sort_order) values
  ('00000000-0000-0000-0000-000000000001', 'Teste A', 'teste-a', 'a', true, true, 1),
  ('00000000-0000-0000-0000-000000000002', 'Teste B', 'teste-b', 'b', true, true, 2),
  ('00000000-0000-0000-0000-000000000003', 'Teste C', 'teste-c', 'c', true, true, 3),
  ('00000000-0000-0000-0000-000000000004', 'Teste D', 'teste-d', 'd', true, false, 4),
  ('00000000-0000-0000-0000-000000000005', 'Teste E', 'teste-e', 'e', false, false, 5);

-- C2 (AP-01 AC2): o quarto destaque é recusado, no update e no insert.
select throws_ok(
  $$ update public.hearing_aid_models set is_featured = true where slug = 'teste-d' $$,
  '23514',
  'no máximo 3 modelos em destaque',
  'a fourth featured model is rejected'
);
select throws_ok(
  $$ insert into public.hearing_aid_models (name, slug, summary, is_featured) values ('F', 'teste-f', 'f', true) $$,
  '23514',
  'no máximo 3 modelos em destaque',
  'a fourth featured model is rejected on insert too'
);
select lives_ok(
  $$ update public.hearing_aid_models set is_featured = true where slug = 'teste-a' $$,
  'saving one of the three featured models again is accepted'
);

insert into public.hearing_aid_media (model_id, storage_path, alt) values
  ('00000000-0000-0000-0000-000000000001', 'beltone/a.webp', 'Foto A'),
  ('00000000-0000-0000-0000-000000000005', 'beltone/e.webp', 'Foto E');
insert into public.apps_accessories (id, kind, name, slug, description, is_active) values
  ('00000000-0000-0000-0000-0000000000a1', 'app', 'App ativo', 'app-ativo', 'x', true),
  ('00000000-0000-0000-0000-0000000000a2', 'app', 'App inativo', 'app-inativo', 'x', false);
insert into public.model_apps (model_id, app_accessory_id) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1'),
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a2'),
  ('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-0000000000a1');

-- C3 (AP-01 AC3): o anon lê só o que está ativo.
set local role anon;
select ok(
  (select array_agg(slug order by slug) from public.hearing_aid_models)
    = array['teste-a', 'teste-b', 'teste-c', 'teste-d']
  and (select array_agg(storage_path) from public.hearing_aid_media) = array['beltone/a.webp']
  and (select array_agg(slug) from public.apps_accessories) = array['app-ativo']
  and (select count(*) from public.model_apps) = 1,
  'anon reads only active models media and apps'
);
select throws_ok(
  $$ insert into public.hearing_aid_models (name, slug, summary) values ('X', 'teste-x', 'x') $$,
  '42501',
  null,
  'anon cannot insert models'
);
select throws_ok(
  $$ update public.hearing_aid_models set name = 'mudou' $$,
  '42501',
  null,
  'anon cannot update models'
);
reset role;

select ok(
  (select bool_and(c.relrowsecurity) from pg_class c
   join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public'
     and c.relname in ('hearing_aid_models', 'hearing_aid_media', 'apps_accessories', 'model_apps')),
  'catalog tables have row level security on'
);

select * from finish();
rollback;
