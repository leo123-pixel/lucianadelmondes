begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

-- Executa um comando e devolve quantas linhas ele afetou ou leu, ou 'recusado'
-- quando o banco o rejeita (permissão, política ou trigger).
create function pg_temp.tenta(sql text) returns text
language plpgsql as $$
declare
  n bigint;
begin
  execute sql;
  get diagnostics n = row_count;
  return n::text;
exception
  when insufficient_privilege then
    return 'recusado';
end;
$$;
grant execute on function pg_temp.tenta(text) to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000ab', 'admin11@teste.local'),
  ('00000000-0000-0000-0000-0000000000bb', 'recepcao11@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000ab', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000bb', 'Recepção', 'recepcao');

-- Linhas de partida, gravadas fora de sessão.
insert into public.posts (id, title, slug) values
  ('60000000-0000-0000-0000-000000000001', 'Post', 'post-t11');
insert into public.hearing_aid_models (id, name, slug, summary) values
  ('60000000-0000-0000-0000-000000000002', 'Modelo', 'modelo-t11', 'antes');
insert into public.testimonials (id, first_name, city, text, authorization_on_file, authorization_date)
  values ('60000000-0000-0000-0000-000000000003', 'Ana', 'Campo Grande', 'Texto', true, '2026-12-01');
insert into public.availability_rules (id, weekday, start_time, end_time) values
  ('60000000-0000-0000-0000-000000000004', 3, '08:00', '12:00');
insert into public.appointment_types (id, name, slug, duration_minutes) values
  ('60000000-0000-0000-0000-000000000005', 'Tipo', 'tipo-t11', 30);
insert into public.patients (id, name, whatsapp, email, consent_at, consent_version) values
  ('60000000-0000-0000-0000-000000000006', 'Paciente Sigilo', '+5567999990000',
   'antigo@sigilo.local', now(), 'v1');
insert into public.appointments (id, patient_id, type_id, starts_at, ends_at) values
  ('60000000-0000-0000-0000-000000000007', '60000000-0000-0000-0000-000000000006',
   '60000000-0000-0000-0000-000000000005', '2027-06-01 09:00-04', '2027-06-01 09:30-04');
insert into public.leads (id, name, whatsapp, source, consent_at, consent_version, notes) values
  ('60000000-0000-0000-0000-000000000008', 'Lead Sigilo', '67999990000', 'vitrine', now(), 'v1',
   'nota antiga sigilosa');

select set_config('teste.marco', (select coalesce(max(id), 0) from public.audit_log)::text, true);

-- O admin altera nove tabelas; a recepção cria e apaga um bloqueio.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000ab","role":"authenticated"}', true);
update public.settings set instagram = 'depois_t11' where id = 1;
update public.posts set title = 'Post novo' where id = '60000000-0000-0000-0000-000000000001';
update public.hearing_aid_models set summary = 'depois' where id = '60000000-0000-0000-0000-000000000002';
update public.testimonials set city = 'Dourados' where id = '60000000-0000-0000-0000-000000000003';
update public.availability_rules set end_time = '11:00' where id = '60000000-0000-0000-0000-000000000004';
update public.appointment_types set name = 'Tipo novo' where id = '60000000-0000-0000-0000-000000000005';
update public.patients set email = 'novo@sigilo.local' where id = '60000000-0000-0000-0000-000000000006';
update public.appointments set status = 'confirmado' where id = '60000000-0000-0000-0000-000000000007';
update public.leads set notes = 'nota nova sigilosa', status = 'em_contato'
  where id = '60000000-0000-0000-0000-000000000008';
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000bb","role":"authenticated"}', true);
insert into public.blocks (id, starts_at, ends_at) values
  ('60000000-0000-0000-0000-000000000009', '2027-06-02 08:00-04', '2027-06-02 09:00-04');
delete from public.blocks where id = '60000000-0000-0000-0000-000000000009';
reset role;

create temp table novas as
  select * from public.audit_log where id > current_setting('teste.marco')::bigint;

-- C13 (DB-03 AC1): uma linha por alteração, com ator, ação, tabela e id.
select is(
  (select string_agg(entity || ':' || action || ':' || right(actor_id::text, 2) || ':'
                     || right(entity_id, 2), ' ' order by id) from novas),
  'settings:update:ab:1 posts:update:ab:01 hearing_aid_models:update:ab:02 '
  || 'testimonials:update:ab:03 availability_rules:update:ab:04 appointment_types:update:ab:05 '
  || 'patients:update:ab:06 appointments:update:ab:07 leads:update:ab:08 '
  || 'blocks:insert:bb:09 blocks:delete:bb:09',
  'every audited table writes one audit row with actor action table and id'
);

-- C14 (DB-03 AC2): dado pessoal fica só como nome de campo, sem valor algum,
-- no update, no insert (os campos preenchidos) e no delete (nenhum campo). A exceção é o
-- status do agendamento, anterior e novo (E8, AL-02 AC 10).
select set_config('teste.marco2', (select max(id) from public.audit_log)::text, true);
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000bb","role":"authenticated"}', true);
insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('60000000-0000-0000-0000-000000000010', 'Nova Sigilo', '+5567999991111', now(), 'v1');
insert into public.appointments (id, patient_id, type_id, starts_at, ends_at) values
  ('60000000-0000-0000-0000-000000000011', '60000000-0000-0000-0000-000000000010',
   '60000000-0000-0000-0000-000000000005', '2027-06-03 09:00-04', '2027-06-03 09:30-04');
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000ab","role":"authenticated"}', true);
insert into public.leads (id, name, whatsapp, source, consent_at, consent_version) values
  ('60000000-0000-0000-0000-000000000012', 'Lead Nova Sigilo', '67999991111', 'admin', now(), 'v1');
delete from public.appointments where id = '60000000-0000-0000-0000-000000000011';
delete from public.patients where id = '60000000-0000-0000-0000-000000000010';
delete from public.leads where id = '60000000-0000-0000-0000-000000000012';
reset role;

select ok(
  (select diff from novas where entity = 'patients') = '{"columns": ["email"]}'::jsonb
  and (select diff from novas where entity = 'appointments')
      = '{"columns": ["status"], "status": {"before": "pendente", "after": "confirmado"}}'::jsonb
  and (select diff from novas where entity = 'leads') = '{"columns": ["notes", "status"]}'::jsonb
  and (select string_agg(entity || ':' || action || ':' || diff::text, ' ' order by id)
         from public.audit_log where id > current_setting('teste.marco2')::bigint)
      = 'patients:insert:{"columns": ["consent_at", "consent_version", "created_at", "id", "name", "whatsapp"]} '
        || 'appointments:insert:{"columns": ["created_at", "ends_at", "id", "modality", "patient_id", "starts_at", "status", "type_id", "utm"]} '
        || 'leads:insert:{"columns": ["consent_at", "consent_version", "created_at", "id", "name", "source", "status", "utm", "whatsapp"]} '
        || 'appointments:delete:{"columns": []} '
        || 'patients:delete:{"columns": []} '
        || 'leads:delete:{"columns": []}'
  and (select bool_and((case when entity = 'appointments' then diff - 'status' else diff end)::text !~ '(sigilo|Sigilo|9999|confirmado|em_contato)')
         from public.audit_log
        where id > current_setting('teste.marco')::bigint
          and entity in ('patients', 'appointments', 'leads')),
  'audit rows of personal data tables hold only the changed column names'
);

-- C15 (DB-03 AC3): nas demais, o antes e o depois.
select ok(
  (select diff -> 'before' ->> 'summary' = 'antes' and diff -> 'after' ->> 'summary' = 'depois'
     from novas where entity = 'hearing_aid_models')
  and (select diff -> 'after' ->> 'instagram' = 'depois_t11'
              and diff -> 'before' ->> 'instagram' <> 'depois_t11'
         from novas where entity = 'settings')
  and (select diff -> 'before' ->> 'city' = 'Campo Grande' and diff -> 'after' ->> 'city' = 'Dourados'
         from novas where entity = 'testimonials')
  and (select diff -> 'before' is not null and diff -> 'after' = 'null'::jsonb
         from novas where entity = 'blocks' and action = 'delete')
  and (select diff -> 'before' = 'null'::jsonb and diff -> 'after' ->> 'id' = '60000000-0000-0000-0000-000000000009'
         from novas where entity = 'blocks' and action = 'insert'),
  'audit rows of other tables hold the values before and after'
);

-- C16 (DB-03 AC4): nenhuma sessão altera ou apaga linhas do registro.
set local role anon;
select set_config('teste.anon_muda',
  pg_temp.tenta('update public.audit_log set entity = ''x''') || ','
  || pg_temp.tenta('delete from public.audit_log'), true);
reset role;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000ab","role":"authenticated"}', true);
select set_config('teste.admin_muda',
  pg_temp.tenta('update public.audit_log set entity = ''x''') || ','
  || pg_temp.tenta('delete from public.audit_log') || ','
  || pg_temp.tenta($$ insert into public.audit_log (action, entity, entity_id, diff)
                      values ('update', 'x', 'x', '{}') $$), true);
reset role;
set local role service_role;
select set_config('teste.service_muda',
  pg_temp.tenta('update public.audit_log set entity = ''x''') || ','
  || pg_temp.tenta('delete from public.audit_log'), true);
reset role;
select set_config('teste.dono_muda',
  pg_temp.tenta('update public.audit_log set entity = ''x''
                 where id = (select max(id) from public.audit_log)'), true);

select is(
  current_setting('teste.anon_muda') || ' | ' || current_setting('teste.admin_muda')
  || ' | ' || current_setting('teste.service_muda') || ' | ' || current_setting('teste.dono_muda')
  || ' | ' || (select count(*) from public.audit_log where id > current_setting('teste.marco')::bigint
                 and entity <> 'x'),
  'recusado,recusado | recusado,recusado,recusado | recusado,recusado | recusado | 17',
  'no session can update or delete audit rows'
);

-- C17 (DB-03 AC5): só o admin lê.
select set_config('teste.total', (select count(*) from public.audit_log)::text, true);
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000ab","role":"authenticated"}', true);
select set_config('teste.le_admin', pg_temp.tenta('select * from public.audit_log'), true);
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000bb","role":"authenticated"}', true);
select set_config('teste.le_rec', pg_temp.tenta('select * from public.audit_log'), true);
reset role;
set local role anon;
select set_config('teste.le_anon', pg_temp.tenta('select * from public.audit_log'), true);
reset role;

select is(
  current_setting('teste.le_admin') || ',' || current_setting('teste.le_rec')
  || ',' || current_setting('teste.le_anon'),
  current_setting('teste.total') || ',0,recusado',
  'only admin reads audit_log'
);

select * from finish();
rollback;
