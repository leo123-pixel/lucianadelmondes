begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

-- Executa um comando e devolve quantas linhas ele afetou ou leu, ou 'recusado'
-- quando o banco o rejeita (check, exclusão, not null, permissão ou política).
create function pg_temp.tenta(sql text) returns text
language plpgsql as $$
declare
  n bigint;
begin
  execute sql;
  get diagnostics n = row_count;
  return n::text;
exception
  when check_violation or exclusion_violation or not_null_violation
    or insufficient_privilege then
    return 'recusado';
end;
$$;
grant execute on function pg_temp.tenta(text) to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a9', 'admin9@teste.local'),
  ('00000000-0000-0000-0000-0000000000b9', 'recepcao9@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a9', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000b9', 'Recepção', 'recepcao');

insert into public.appointment_types
  (id, name, slug, duration_minutes, buffer_minutes, bookable_online, is_active) values
  ('40000000-0000-0000-0000-000000000001', 'Online ativo', 'online-ativo-t9', 60, 0, true, true),
  ('40000000-0000-0000-0000-000000000002', 'Só interno', 'so-interno-t9', 60, 0, false, true),
  ('40000000-0000-0000-0000-000000000003', 'Online inativo', 'online-inativo-t9', 60, 0, true, false);
insert into public.availability_rules (id, weekday, start_time, end_time) values
  ('41000000-0000-0000-0000-000000000001', 1, '08:00', '12:00');
insert into public.blocks (id, starts_at, ends_at) values
  ('42000000-0000-0000-0000-000000000001', '2027-03-01 08:00-04', '2027-03-01 09:00-04');
insert into public.external_busy (source, external_id, starts_at, ends_at) values
  ('google', 'evento-t9', '2027-03-02 08:00-04', '2027-03-02 09:00-04');
insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('43000000-0000-0000-0000-000000000001', 'Paciente Teste', '+5567999990000', now(), 'v1');
insert into public.appointments (id, patient_id, type_id, starts_at, ends_at) values
  ('44000000-0000-0000-0000-000000000001', '43000000-0000-0000-0000-000000000001',
   '40000000-0000-0000-0000-000000000001', '2027-03-03 09:00-04', '2027-03-03 10:00-04');
insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at) values
  ('44000000-0000-0000-0000-000000000001', 'cancel', 'hash-t9', now() + interval '1 day');

-- C26 (DB-05 AC1): as tabelas da agenda existem.
select ok(
  to_regclass('public.appointment_types') is not null
  and to_regclass('public.availability_rules') is not null
  and to_regclass('public.blocks') is not null
  and to_regclass('public.external_busy') is not null
  and to_regclass('public.patients') is not null
  and to_regclass('public.appointments') is not null
  and to_regclass('public.booking_tokens') is not null,
  'agenda tables exist'
);

-- C27 (DB-05 AC2): sobreposição entre não cancelados é recusada, inclusive
-- quando o segundo está contido no primeiro ou só toca parte dele.
select is(
  pg_temp.tenta($$ insert into public.appointments (patient_id, type_id, starts_at, ends_at)
    values ('43000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
            '2027-03-03 09:30-04', '2027-03-03 10:30-04') $$)
  || ',' || pg_temp.tenta($$ insert into public.appointments (patient_id, type_id, starts_at, ends_at)
    values ('43000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
            '2027-03-03 09:15-04', '2027-03-03 09:45-04') $$)
  || ',' || pg_temp.tenta($$ insert into public.appointments (patient_id, type_id, starts_at, ends_at, status)
    values ('43000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
            '2027-03-03 08:30-04', '2027-03-03 09:01-04', 'confirmado') $$),
  'recusado,recusado,recusado',
  'overlapping appointments are rejected'
);

-- C28 (DB-05 AC3): um termina quando o outro começa, nos dois lados.
select is(
  pg_temp.tenta($$ insert into public.appointments (patient_id, type_id, starts_at, ends_at)
    values ('43000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
            '2027-03-03 10:00-04', '2027-03-03 11:00-04') $$)
  || ',' || pg_temp.tenta($$ insert into public.appointments (patient_id, type_id, starts_at, ends_at)
    values ('43000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
            '2027-03-03 08:00-04', '2027-03-03 09:00-04') $$),
  '1,1',
  'back to back appointments are accepted'
);

-- C29 (DB-05 AC4): cancelado libera o intervalo; reativar o cancelado volta a ser recusado.
select is(
  pg_temp.tenta($$ update public.appointments set status = 'cancelado'
    where id = '44000000-0000-0000-0000-000000000001' $$)
  || ',' || pg_temp.tenta($$ insert into public.appointments (patient_id, type_id, starts_at, ends_at)
    values ('43000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
            '2027-03-03 09:00-04', '2027-03-03 10:00-04') $$)
  || ',' || pg_temp.tenta($$ update public.appointments set status = 'pendente'
    where id = '44000000-0000-0000-0000-000000000001' $$),
  '1,1,recusado',
  'a cancelled appointment frees its range'
);

-- C30 (DB-05 AC5): fim igual ou antes do início é recusado.
select is(
  pg_temp.tenta($$ insert into public.appointments (patient_id, type_id, starts_at, ends_at)
    values ('43000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
            '2027-04-01 09:00-04', '2027-04-01 09:00-04') $$)
  || ',' || pg_temp.tenta($$ insert into public.appointments (patient_id, type_id, starts_at, ends_at)
    values ('43000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001',
            '2027-04-01 09:00-04', '2027-04-01 08:00-04') $$),
  'recusado,recusado',
  'appointment ending at or before its start is rejected'
);

-- C33 (DB-05 AC7): só colunas de cadastro, e consent_at é obrigatório.
select ok(
  (select array_agg(column_name::text order by column_name)
     from information_schema.columns
    where table_schema = 'public' and table_name = 'patients')
  = array['anonymized_at', 'consent_at', 'consent_version', 'created_at', 'email', 'id',
          'name', 'updated_at', 'whatsapp']
  and pg_temp.tenta($$ insert into public.patients (name, whatsapp, consent_version)
        values ('Sem consentimento', '+5567999990001', 'v1') $$) = 'recusado',
  'patients has no clinical column and requires consent_at'
);

-- C34 (DB-05 AC8): o anônimo vê só o tipo ativo e agendável online.
set local role anon;
select set_config('teste.anon_tipos',
  (select coalesce(string_agg(slug, ',' order by slug), '') from public.appointment_types
    where slug like '%-t9'), true);
select set_config('teste.anon_resto',
  pg_temp.tenta('select * from public.availability_rules')
  || ',' || pg_temp.tenta('select * from public.blocks')
  || ',' || pg_temp.tenta('select * from public.external_busy')
  || ',' || pg_temp.tenta('select * from public.patients')
  || ',' || pg_temp.tenta('select * from public.appointments')
  || ',' || pg_temp.tenta('select * from public.booking_tokens'), true);
select set_config('teste.anon_escrita',
  pg_temp.tenta($$ insert into public.patients (name, whatsapp, consent_at, consent_version)
    values ('Anônimo', '+5567999990002', now(), 'v1') $$)
  || ',' || pg_temp.tenta($$ update public.appointment_types set name = 'x' $$), true);
reset role;

select is(
  current_setting('teste.anon_tipos') || ' | ' || current_setting('teste.anon_resto')
  || ' | ' || current_setting('teste.anon_escrita'),
  'online-ativo-t9 | recusado,recusado,recusado,recusado,recusado,recusado | recusado,recusado',
  'anon reads only active online appointment types and nothing else of the agenda'
);

-- C35 (DB-05 AC9): a recepção mexe em pacientes, agendamentos e bloqueios; regras e tipos só lê.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b9","role":"authenticated"}', true);
select set_config('teste.rec_pacientes',
  pg_temp.tenta('select * from public.patients where id = ''43000000-0000-0000-0000-000000000001''')
  || ',' || pg_temp.tenta($$ insert into public.patients (id, name, whatsapp, consent_at, consent_version)
    values ('43000000-0000-0000-0000-000000000002', 'Pela recepção', '+5567999990003', now(), 'v1') $$)
  || ',' || pg_temp.tenta($$ update public.patients set email = 'p@teste.local'
    where id = '43000000-0000-0000-0000-000000000002' $$)
  || ',' || pg_temp.tenta($$ delete from public.patients
    where id = '43000000-0000-0000-0000-000000000002' $$), true);
select set_config('teste.rec_agendamentos',
  pg_temp.tenta('select * from public.appointments where starts_at >= ''2027-03-03 00:00-04'' and starts_at < ''2027-03-04 00:00-04''')
  || ',' || pg_temp.tenta($$ insert into public.appointments (id, patient_id, type_id, starts_at, ends_at)
    values ('44000000-0000-0000-0000-000000000009', '43000000-0000-0000-0000-000000000002',
            '40000000-0000-0000-0000-000000000002', '2027-05-03 09:00-04', '2027-05-03 10:00-04') $$)
  || ',' || pg_temp.tenta($$ update public.appointments set status = 'confirmado'
    where id = '44000000-0000-0000-0000-000000000009' $$)
  || ',' || pg_temp.tenta($$ delete from public.appointments
    where id = '44000000-0000-0000-0000-000000000009' $$), true);
select set_config('teste.rec_bloqueios',
  pg_temp.tenta('select * from public.blocks where id = ''42000000-0000-0000-0000-000000000001''')
  || ',' || pg_temp.tenta($$ insert into public.blocks (id, starts_at, ends_at)
    values ('42000000-0000-0000-0000-000000000002', '2027-05-04 08:00-04', '2027-05-04 09:00-04') $$)
  || ',' || pg_temp.tenta($$ update public.blocks set reason = 'Congresso'
    where id = '42000000-0000-0000-0000-000000000002' $$)
  || ',' || pg_temp.tenta($$ delete from public.blocks
    where id = '42000000-0000-0000-0000-000000000002' $$), true);
select set_config('teste.rec_regras',
  pg_temp.tenta('select * from public.availability_rules where id = ''41000000-0000-0000-0000-000000000001''')
  || ',' || pg_temp.tenta($$ insert into public.availability_rules (weekday, start_time, end_time)
    values (2, '08:00', '12:00') $$)
  || ',' || pg_temp.tenta($$ update public.availability_rules set end_time = '13:00'
    where id = '41000000-0000-0000-0000-000000000001' $$)
  || ',' || pg_temp.tenta($$ delete from public.availability_rules
    where id = '41000000-0000-0000-0000-000000000001' $$), true);
select set_config('teste.rec_tipos',
  pg_temp.tenta('select * from public.appointment_types where slug like ''%-t9''')
  || ',' || pg_temp.tenta($$ insert into public.appointment_types (name, slug, duration_minutes)
    values ('Novo', 'novo-t9', 30) $$)
  || ',' || pg_temp.tenta($$ update public.appointment_types set name = 'x'
    where slug = 'online-ativo-t9' $$)
  || ',' || pg_temp.tenta($$ delete from public.appointment_types
    where slug = 'so-interno-t9' $$), true);
reset role;

select is(
  'pacientes ' || current_setting('teste.rec_pacientes')
  || ' | agendamentos ' || current_setting('teste.rec_agendamentos')
  || ' | bloqueios ' || current_setting('teste.rec_bloqueios')
  || ' | regras ' || current_setting('teste.rec_regras')
  || ' | tipos ' || current_setting('teste.rec_tipos'),
  'pacientes 1,1,1,0 | agendamentos 4,1,1,0 | bloqueios 1,1,1,1 '
  || '| regras 1,recusado,0,0 | tipos 3,recusado,0,0',
  'recepcao manages patients appointments and blocks and only reads rules and types'
);

-- C36 (DB-05 AC10): só o service role vê tokens.
set local role anon;
select set_config('teste.tok_anon', pg_temp.tenta('select * from public.booking_tokens'), true);
reset role;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a9","role":"authenticated"}', true);
select set_config('teste.tok_admin', pg_temp.tenta('select * from public.booking_tokens'), true);
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b9","role":"authenticated"}', true);
select set_config('teste.tok_rec', pg_temp.tenta('select * from public.booking_tokens'), true);
reset role;
set local role service_role;
select set_config('teste.tok_service',
  pg_temp.tenta('select * from public.booking_tokens where token_hash = ''hash-t9'''), true);
reset role;

select is(
  current_setting('teste.tok_anon') || ',' || current_setting('teste.tok_admin')
  || ',' || current_setting('teste.tok_rec') || ',' || current_setting('teste.tok_service'),
  'recusado,recusado,recusado,1',
  'booking_tokens is closed to every session but service role'
);

select * from finish();
rollback;
