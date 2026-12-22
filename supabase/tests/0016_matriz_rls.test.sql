begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

-- C40 (DB-07 AC1): RLS ligada em toda tabela do public.
select is(
  (select coalesce(string_agg(relname, ',' order by relname), '')
     from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')
      and not relrowsecurity),
  '',
  'every public table has row level security'
);

-- C44 (DB-07 AC5): nenhuma política de escrita alcança o anônimo.
select is(
  (select coalesce(string_agg(tablename || '.' || policyname, ',' order by tablename), '')
     from pg_policies
    where schemaname = 'public'
      and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
      and roles && array['anon', 'public']::name[]),
  '',
  'anon has no write policy on any table'
);

-- C41 (DB-07 AC2): a matriz de docs/plan/DATA-MODEL.md, célula por célula.
-- Cada tabela tem linhas de teste (marcadas m13): onde a matriz põe uma condição de
-- leitura para o anônimo, uma linha a cumpre e outra não. A célula lida é
-- "L<linhas lidas> I U D", com cada escrita que passou; "-" quando nada passou.
-- Toda tentativa roda num subtransação desfeita, então as linhas não mudam entre células.

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000ac', 'admin13@teste.local'),
  ('00000000-0000-0000-0000-0000000000bc', 'recepcao13@teste.local'),
  ('00000000-0000-0000-0000-0000000000cc', 'novo13@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000ac', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000bc', 'Recepção', 'recepcao');

insert into public.audit_log (action, entity, entity_id, diff) values ('update', 'm13', '1', '{}');
insert into public.rate_limits (key, window_start) values ('m13', now());
insert into public.categories (name, slug) values ('M13', 'm13-cat');
insert into public.tags (name, slug) values ('M13', 'm13-tag'), ('M13 link', 'm13-tag-link');
insert into public.posts (title, slug, status, published_at) values
  ('Pub', 'm13-pub', 'published', now() - interval '1 day'),
  ('Rasc', 'm13-rasc', 'draft', null),
  ('Link pub', 'm13-link-pub', 'published', now() - interval '1 day'),
  ('Link rasc', 'm13-link-rasc', 'draft', null);
insert into public.media (storage_path, alt) values ('m13/media.jpg', 'Mídia de teste');
insert into public.hearing_aid_models (name, slug, summary, is_active) values
  ('Ativo', 'm13-ativo', 'r', true),
  ('Inativo', 'm13-inativo', 'r', false),
  ('Link ativo', 'm13-link-ativo', 'r', true),
  ('Link inativo', 'm13-link-inativo', 'r', false);
insert into public.apps_accessories (kind, name, slug, description, is_active) values
  ('app', 'App ativo', 'm13-app-ativo', 'd', true),
  ('app', 'App inativo', 'm13-app-inativo', 'd', false),
  ('app', 'App link', 'm13-link-app', 'd', true);
insert into public.post_tags (post_id, tag_id)
select p.id, t.id from public.posts p, public.tags t
where p.slug in ('m13-link-pub', 'm13-link-rasc') and t.slug = 'm13-tag-link';
insert into public.post_models (post_id, model_id)
select p.id, m.id from public.posts p, public.hearing_aid_models m
where p.slug in ('m13-link-pub', 'm13-link-rasc') and m.slug = 'm13-link-ativo';
insert into public.hearing_aid_media (model_id, storage_path, alt)
select id, 'm13/' || slug || '.jpg', 'Foto' from public.hearing_aid_models
where slug in ('m13-link-ativo', 'm13-link-inativo');
-- Fora do alvo: sem ela, a 0031 não deixa apagar a única foto do modelo ativo.
insert into public.hearing_aid_media (model_id, storage_path, alt)
select id, 'm13/reserva.jpg', 'Foto' from public.hearing_aid_models where slug = 'm13-link-ativo';
insert into public.model_apps (model_id, app_accessory_id)
select m.id, a.id from public.hearing_aid_models m, public.apps_accessories a
where m.slug in ('m13-link-ativo', 'm13-link-inativo') and a.slug = 'm13-link-app';
insert into public.leads (name, whatsapp, source, consent_at, consent_version) values
  ('m13', '67999990000', 'vitrine', now(), 'v1');
insert into public.appointment_types (name, slug, duration_minutes, bookable_online, is_active) values
  ('Online', 'm13-online', 30, true, true),
  ('Interno', 'm13-interno', 30, false, true),
  ('Link', 'm13-link-tipo', 30, false, true);
insert into public.availability_rules (id, weekday, start_time, end_time) values
  ('81000000-0000-0000-0000-000000000001', 5, '08:00', '12:00');
insert into public.blocks (id, starts_at, ends_at) values
  ('81000000-0000-0000-0000-000000000002', '2027-08-02 08:00-04', '2027-08-02 09:00-04');
insert into public.external_busy (source, external_id, starts_at, ends_at) values
  ('google', 'm13', '2027-08-03 08:00-04', '2027-08-03 09:00-04');
insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('81000000-0000-0000-0000-000000000003', 'Paciente', '+5567999990000', now(), 'v1'),
  ('81000000-0000-0000-0000-000000000004', 'Paciente link', '+5567999990001', now(), 'v1');
insert into public.appointments (id, patient_id, type_id, starts_at, ends_at)
select '81000000-0000-0000-0000-000000000005', '81000000-0000-0000-0000-000000000004', id,
       '2027-08-04 09:00-04', '2027-08-04 09:30-04'
from public.appointment_types where slug = 'm13-link-tipo';
insert into public.appointments (id, patient_id, type_id, starts_at, ends_at)
select '81000000-0000-0000-0000-000000000006', '81000000-0000-0000-0000-000000000004', id,
       '2027-08-04 10:00-04', '2027-08-04 10:30-04'
from public.appointment_types where slug = 'm13-link-tipo';
insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at) values
  ('81000000-0000-0000-0000-000000000006', 'cancel', 'm13', now() + interval '1 day');
insert into public.testimonials
  (first_name, city, text, authorization_on_file, authorization_date, is_visible) values
  ('Visível', 'm13', 'Texto', true, '2026-12-01', true),
  ('Oculto', 'm13', 'Texto', true, '2026-12-01', false);

-- Alvo de cada tabela: as linhas de teste, um insert válido e uma alteração inofensiva.
create temp table alvo (tabela text primary key, onde text, insercao text, alteracao text);
insert into alvo values
  ('profiles', $$user_id in ('00000000-0000-0000-0000-0000000000ac', '00000000-0000-0000-0000-0000000000bc')$$,
   $$insert into public.profiles (user_id, full_name, role)
     values ('00000000-0000-0000-0000-0000000000cc', 'Novo', 'recepcao')$$, 'full_name = full_name'),
  ('settings', 'id = 1', 'insert into public.settings default values', 'instagram = instagram'),
  ('audit_log', $$entity = 'm13'$$,
   $$insert into public.audit_log (action, entity, entity_id, diff) values ('update', 'm13', '2', '{}')$$,
   'entity = entity'),
  ('rate_limits', $$key = 'm13'$$,
   $$insert into public.rate_limits (key, window_start) values ('m13-novo', now())$$, 'count = count'),
  ('categories', $$slug = 'm13-cat'$$,
   $$insert into public.categories (name, slug) values ('Nova', 'm13-cat-nova')$$, 'name = name'),
  ('tags', $$slug = 'm13-tag'$$,
   $$insert into public.tags (name, slug) values ('Nova', 'm13-tag-nova')$$, 'name = name'),
  ('posts', $$slug in ('m13-pub', 'm13-rasc')$$,
   $$insert into public.posts (title, slug) values ('Novo', 'm13-novo')$$, 'title = title'),
  ('post_tags', $$tag_id = (select id from public.tags where slug = 'm13-tag-link')$$,
   $$insert into public.post_tags (post_id, tag_id)
     select p.id, t.id from public.posts p, public.tags t
     where p.slug = 'm13-pub' and t.slug = 'm13-tag-link'$$, 'tag_id = tag_id'),
  ('post_models', $$model_id = (select id from public.hearing_aid_models where slug = 'm13-link-ativo')$$,
   $$insert into public.post_models (post_id, model_id)
     select p.id, m.id from public.posts p, public.hearing_aid_models m
     where p.slug = 'm13-pub' and m.slug = 'm13-link-ativo'$$, 'model_id = model_id'),
  ('media', $$storage_path = 'm13/media.jpg'$$,
   $$insert into public.media (storage_path, alt) values ('m13/nova.jpg', 'Nova')$$, 'alt = alt'),
  ('hearing_aid_models', $$slug in ('m13-ativo', 'm13-inativo')$$,
   $$insert into public.hearing_aid_models (name, slug, summary) values ('Novo', 'm13-novo', 'r')$$,
   'summary = summary'),
  ('hearing_aid_media', $$storage_path like 'm13/m13-link-%'$$,
   $$insert into public.hearing_aid_media (model_id, storage_path, alt)
     select id, 'm13/nova.jpg', 'Nova' from public.hearing_aid_models where slug = 'm13-ativo'$$,
   'alt = alt'),
  ('apps_accessories', $$slug in ('m13-app-ativo', 'm13-app-inativo')$$,
   $$insert into public.apps_accessories (kind, name, slug, description)
     values ('accessory', 'Novo', 'm13-app-novo', 'd')$$, 'name = name'),
  ('model_apps', $$app_accessory_id = (select id from public.apps_accessories where slug = 'm13-link-app')$$,
   $$insert into public.model_apps (model_id, app_accessory_id)
     select m.id, a.id from public.hearing_aid_models m, public.apps_accessories a
     where m.slug = 'm13-ativo' and a.slug = 'm13-link-app'$$, 'model_id = model_id'),
  ('leads', $$name = 'm13'$$,
   $$insert into public.leads (name, whatsapp, source, consent_at, consent_version)
     values ('m13 novo', '67999990001', 'admin', now(), 'v1')$$, 'notes = notes'),
  ('appointment_types', $$slug in ('m13-online', 'm13-interno')$$,
   $$insert into public.appointment_types (name, slug, duration_minutes) values ('Novo', 'm13-tipo-novo', 30)$$,
   'name = name'),
  ('availability_rules', $$id = '81000000-0000-0000-0000-000000000001'$$,
   $$insert into public.availability_rules (weekday, start_time, end_time) values (6, '08:00', '12:00')$$,
   'end_time = end_time'),
  ('blocks', $$id = '81000000-0000-0000-0000-000000000002'$$,
   $$insert into public.blocks (starts_at, ends_at) values ('2027-08-05 08:00-04', '2027-08-05 09:00-04')$$,
   'reason = reason'),
  ('external_busy', $$external_id = 'm13'$$,
   $$insert into public.external_busy (source, external_id, starts_at, ends_at)
     values ('google', 'm13-novo', '2027-08-06 08:00-04', '2027-08-06 09:00-04')$$,
   'ends_at = ends_at'),
  ('patients', $$id = '81000000-0000-0000-0000-000000000003'$$,
   $$insert into public.patients (name, whatsapp, consent_at, consent_version)
     values ('Novo', '+5567999990002', now(), 'v1')$$, 'email = email'),
  ('appointments', $$id = '81000000-0000-0000-0000-000000000005'$$,
   $$insert into public.appointments (patient_id, type_id, starts_at, ends_at)
     select '81000000-0000-0000-0000-000000000004', id, '2027-08-07 09:00-04', '2027-08-07 09:30-04'
     from public.appointment_types where slug = 'm13-link-tipo'$$, 'source = source'),
  ('booking_tokens', $$token_hash = 'm13'$$,
   $$insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at)
     values ('81000000-0000-0000-0000-000000000005', 'cancel', 'm13-novo', now() + interval '1 day')$$,
   'used_at = used_at'),
  ('testimonials', $$city = 'm13'$$,
   $$insert into public.testimonials (first_name, city, text, authorization_on_file, authorization_date)
     values ('Novo', 'm13-novo', 'Texto', true, '2026-12-01')$$, 'text = text');

-- A matriz esperada (DATA-MODEL.md, "Matriz RLS"). Leitura condicional do anônimo:
-- L1 de 2 linhas de teste. Recepção em posts e nas ligações: só os publicados.
create temp table esperado (tabela text primary key, anon text, recepcao text, admin text);
insert into esperado values
  ('profiles',           '-',  'L1',        'L2 I U D'),
  ('settings',           '-',  'L1',        'L1 U'),
  ('audit_log',          '-',  '-',         'L1'),
  ('rate_limits',        '-',  '-',         '-'),
  ('categories',         'L1', 'L1',        'L1 I U D'),
  ('tags',               'L1', 'L1',        'L1 I U D'),
  ('posts',              'L1', 'L1',        'L2 I U D'),
  ('post_tags',          'L1', 'L1',        'L2 I U D'),
  ('post_models',        'L1', 'L1',        'L2 I U D'),
  ('media',              'L1', 'L1',        'L1 I U D'),
  ('hearing_aid_models', 'L1', 'L2',        'L2 I U D'),
  ('hearing_aid_media',  'L1', 'L2',        'L2 I U D'),
  ('apps_accessories',   'L1', 'L2',        'L2 I U D'),
  ('model_apps',         'L1', 'L2',        'L2 I U D'),
  ('leads',              '-',  'L1 U',      'L1 I U D'),
  ('appointment_types',  'L1', 'L2',        'L2 I U D'),
  ('availability_rules', '-',  'L1',        'L1 I U D'),
  ('blocks',             '-',  'L1 I U D',  'L1 I U D'),
  ('external_busy',      '-',  'L1',        'L1'),
  ('patients',           '-',  'L1 I U',    'L1 I U D'),
  ('appointments',       '-',  'L1 I U',    'L1 I U D'),
  ('booking_tokens',     '-',  '-',         '-'),
  ('testimonials',       'L1', 'L2',        'L2 I U D');

-- Roda um comando como o papel dado e desfaz tudo; devolve as linhas, 'negado' ou o erro.
create function pg_temp.op(papel text, sub text, comando text) returns text
language plpgsql as $$
declare
  n bigint;
  res text;
begin
  begin
    execute format('set local role %I', papel);
    perform set_config('request.jwt.claims',
      json_build_object('sub', sub, 'role', papel)::text, true);
    execute comando;
    get diagnostics n = row_count;
    raise exception using errcode = 'P0001', message = 'desfaz:' || n;
  exception
    when insufficient_privilege then
      res := 'negado';
    when raise_exception then
      res := case when sqlerrm like 'desfaz:%' then substr(sqlerrm, 8) else 'erro ' || sqlerrm end;
    when others then
      res := 'erro ' || sqlstate || ' ' || sqlerrm;
  end;
  return res;
end;
$$;

create function pg_temp.celula(papel text, sub text, t text) returns text
language plpgsql as $$
declare
  a alvo;
  l text; i text; u text; d text;
  partes text[] := '{}';
begin
  select * into a from alvo where tabela = t;
  l := pg_temp.op(papel, sub, format('select * from public.%I where %s', t, a.onde));
  i := pg_temp.op(papel, sub, a.insercao);
  u := pg_temp.op(papel, sub, format('update public.%I set %s where %s', t, a.alteracao, a.onde));
  d := pg_temp.op(papel, sub, format('delete from public.%I where %s', t, a.onde));
  if l like 'erro%' or i like 'erro%' or u like 'erro%' or d like 'erro%' then
    return concat_ws(' / ', l, i, u, d);
  end if;
  if l not in ('negado', '0') then partes := partes || ('L' || l); end if;
  if i not in ('negado', '0') then partes := partes || 'I'::text; end if;
  if u not in ('negado', '0') then partes := partes || 'U'::text; end if;
  if d not in ('negado', '0') then partes := partes || 'D'::text; end if;
  return coalesce(nullif(array_to_string(partes, ' '), ''), '-');
end;
$$;

select is(
  (select string_agg(
     tabela || ': ' || pg_temp.celula('anon', null, tabela)
     || ' | ' || pg_temp.celula('authenticated', '00000000-0000-0000-0000-0000000000bc', tabela)
     || ' | ' || pg_temp.celula('authenticated', '00000000-0000-0000-0000-0000000000ac', tabela),
     E'\n' order by tabela)
   from (select relname::text as tabela from pg_class
          where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')) t),
  (select string_agg(tabela || ': ' || anon || ' | ' || recepcao || ' | ' || admin,
                     E'\n' order by tabela) from esperado),
  'the rls matrix holds for every table and role'
);

select * from finish();
rollback;
