begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

-- Executa um comando e devolve quantas linhas ele afetou ou leu, ou 'recusado'
-- quando o banco o rejeita (check, permissão ou política).
create function pg_temp.tenta(sql text) returns text
language plpgsql as $$
declare
  n bigint;
begin
  execute sql;
  get diagnostics n = row_count;
  return n::text;
exception
  when check_violation or insufficient_privilege then
    return 'recusado';
end;
$$;
grant execute on function pg_temp.tenta(text) to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000aa', 'admin10@teste.local'),
  ('00000000-0000-0000-0000-0000000000ba', 'recepcao10@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000aa', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000ba', 'Recepção', 'recepcao');

-- Um modelo e um app inativos, com foto e compatibilidade: a equipe deve vê-los.
insert into public.hearing_aid_models (id, name, slug, summary, is_active) values
  ('50000000-0000-0000-0000-000000000001', 'Inativo', 'inativo-t10', 'r', false);
insert into public.apps_accessories (id, name, slug, kind, description, is_active)
select '51000000-0000-0000-0000-000000000001', 'App inativo', 'app-inativo-t10', kind, 'd', false
from public.apps_accessories limit 1;
insert into public.hearing_aid_media (model_id, storage_path, alt)
values ('50000000-0000-0000-0000-000000000001', 'teste/t10.jpg', 'Foto de teste');
insert into public.model_apps (model_id, app_accessory_id) values
  ('50000000-0000-0000-0000-000000000001', '51000000-0000-0000-0000-000000000001');
insert into public.leads (id, name, whatsapp, source, consent_at, consent_version) values
  ('52000000-0000-0000-0000-000000000001', 'Lead Teste', '67999990000', 'vitrine', now(), 'v1');

select set_config('teste.total',
  (select count(*) from public.hearing_aid_models) || ','
  || (select count(*) from public.hearing_aid_media) || ','
  || (select count(*) from public.apps_accessories) || ','
  || (select count(*) from public.model_apps), true);

-- C42 (DB-07 AC3): a recepção lê o catálogo inteiro e não muda nada nele.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000ba","role":"authenticated"}', true);
select set_config('teste.rec_leitura',
  pg_temp.tenta('select * from public.hearing_aid_models') || ','
  || pg_temp.tenta('select * from public.hearing_aid_media') || ','
  || pg_temp.tenta('select * from public.apps_accessories') || ','
  || pg_temp.tenta('select * from public.model_apps'), true);
select set_config('teste.rec_escrita',
  pg_temp.tenta($$ insert into public.hearing_aid_models (name, slug, summary)
    values ('Novo', 'novo-t10', 'r') $$)
  || ',' || pg_temp.tenta($$ update public.hearing_aid_models set summary = 'x' $$)
  || ',' || pg_temp.tenta($$ delete from public.hearing_aid_models
    where id = '50000000-0000-0000-0000-000000000001' $$)
  || ',' || pg_temp.tenta($$ insert into public.hearing_aid_media (model_id, storage_path, alt)
    values ('50000000-0000-0000-0000-000000000001', 'teste/t10b.jpg', 'Outra') $$)
  || ',' || pg_temp.tenta($$ update public.hearing_aid_media set alt = 'x' $$)
  || ',' || pg_temp.tenta($$ delete from public.hearing_aid_media $$)
  || ',' || pg_temp.tenta($$ insert into public.apps_accessories (name, slug, kind, description)
    select 'Novo app', 'novo-app-t10', kind, 'd' from public.apps_accessories limit 1 $$)
  || ',' || pg_temp.tenta($$ update public.apps_accessories set name = 'x' $$)
  || ',' || pg_temp.tenta($$ delete from public.apps_accessories $$)
  || ',' || pg_temp.tenta($$ insert into public.model_apps (model_id, app_accessory_id)
    select '50000000-0000-0000-0000-000000000001', id from public.apps_accessories
    where id <> '51000000-0000-0000-0000-000000000001' limit 1 $$)
  || ',' || pg_temp.tenta($$ delete from public.model_apps $$), true);
reset role;

select is(
  current_setting('teste.rec_leitura') || ' | ' || current_setting('teste.rec_escrita'),
  current_setting('teste.total')
  || ' | recusado,0,0,recusado,0,0,recusado,0,0,recusado,0',
  'recepcao reads the catalog and cannot change it'
);

-- C43 (DB-07 AC4): a recepção lê e altera leads, mas não insere nem apaga;
-- o admin insere e apaga.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000ba","role":"authenticated"}', true);
select set_config('teste.rec_leads',
  pg_temp.tenta($$ select * from public.leads where id = '52000000-0000-0000-0000-000000000001' $$)
  || ',' || pg_temp.tenta($$ update public.leads set status = 'em_contato'
    where id = '52000000-0000-0000-0000-000000000001' $$)
  || ',' || pg_temp.tenta($$ insert into public.leads (name, whatsapp, source, consent_at, consent_version)
    values ('Pela recepção', '67999990001', 'admin', now(), 'v1') $$)
  || ',' || pg_temp.tenta($$ delete from public.leads
    where id = '52000000-0000-0000-0000-000000000001' $$), true);
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000aa","role":"authenticated"}', true);
select set_config('teste.admin_leads',
  pg_temp.tenta($$ insert into public.leads (name, whatsapp, source, consent_at, consent_version)
    values ('Pelo admin', '67999990002', 'admin', now(), 'v1') $$)
  || ',' || pg_temp.tenta($$ delete from public.leads
    where id = '52000000-0000-0000-0000-000000000001' $$), true);
reset role;

select is(
  'recepcao ' || current_setting('teste.rec_leads')
  || ' | admin ' || current_setting('teste.admin_leads'),
  'recepcao 1,1,recusado,0 | admin 1,1',
  'recepcao reads and updates leads but cannot insert or delete'
);

-- C50 (Edge case 1): com 3 destaques, o admin não marca um quarto; desmarcando um, marca.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000aa","role":"authenticated"}', true);
select set_config('teste.destaque',
  (pg_temp.tenta($$ update public.hearing_aid_models set is_featured = false $$) <> 'recusado')::text
  || ',' || pg_temp.tenta($$ update public.hearing_aid_models set is_featured = true
    where id in (select id from public.hearing_aid_models
                 where id <> '50000000-0000-0000-0000-000000000001'
                 order by slug limit 3) $$)
  || ',' || pg_temp.tenta($$ update public.hearing_aid_models set is_featured = true
    where id = '50000000-0000-0000-0000-000000000001' $$)
  || ',' || (select count(*) from public.hearing_aid_models where is_featured)
  || ',' || pg_temp.tenta($$ update public.hearing_aid_models set is_featured = false
    where id = (select id from public.hearing_aid_models where is_featured order by slug limit 1) $$)
  || ',' || pg_temp.tenta($$ update public.hearing_aid_models set is_featured = true
    where id = '50000000-0000-0000-0000-000000000001' $$), true);
reset role;

select is(
  current_setting('teste.destaque'),
  'true,3,recusado,3,1,1',
  'staff cannot mark a fourth featured model'
);

select * from finish();
rollback;
