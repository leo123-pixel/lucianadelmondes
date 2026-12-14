begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

-- Executa um comando e devolve quantas linhas ele afetou ou leu, ou 'recusado'
-- quando o banco o rejeita (check, permissão).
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
  ('00000000-0000-0000-0000-0000000000a7', 'admin17@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a7', 'Admin', 'admin');

insert into public.appointment_types
  (id, name, slug, duration_minutes, allows_presential, allows_teleconsult, bookable_online) values
  ('47000000-0000-0000-0000-000000000001', 'Só presencial', 'so-presencial-t1', 30, true, false, true),
  ('47000000-0000-0000-0000-000000000002', 'Só teleconsulta', 'so-tele-t1', 30, false, true, true),
  ('47000000-0000-0000-0000-000000000003', 'Os dois', 'os-dois-t1', 30, true, true, true);
insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('47100000-0000-0000-0000-000000000001', 'Paciente T1', '+5567999991701', now(), 'v1');
insert into public.blocks (starts_at, ends_at) values
  ('2027-04-01 08:00-04', '2027-04-01 09:00-04');
insert into public.external_busy (source, external_id, starts_at, ends_at) values
  ('google', 'evento-t1', '2027-04-02 08:00-04', '2027-04-02 09:00-04');
insert into public.appointments (id, patient_id, type_id, modality, starts_at, ends_at) values
  ('47200000-0000-0000-0000-000000000001', '47100000-0000-0000-0000-000000000001',
   '47000000-0000-0000-0000-000000000003', 'presencial', '2027-04-05 09:00-04', '2027-04-05 09:30-04');
insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at) values
  ('47200000-0000-0000-0000-000000000001', 'cancel', 'hash-t1', '2027-04-05 09:00-04');

-- C53 (BK-07 AC 1): o horizonte existe, vale 30 por padrão e recusa 0.
select ok(
  (select booking_horizon_days from public.settings where id = 1) = 30
  and pg_temp.tenta('update public.settings set booking_horizon_days = 0 where id = 1') = 'recusado'
  and pg_temp.tenta('update public.settings set booking_horizon_days = -3 where id = 1') = 'recusado'
  and pg_temp.tenta('update public.settings set booking_horizon_days = 45 where id = 1') = '1',
  'settings booking_horizon_days defaults to 30 and must be positive'
);

-- C54 e C34 (BK-07 AC 2, BK-04 AC 7): o banco recusa a modalidade que o tipo não aceita,
-- no insert e no update, para o service role e para o admin.
select set_config('teste.insert_tele_errado', pg_temp.tenta($sql$
  insert into public.appointments (patient_id, type_id, modality, starts_at, ends_at) values
  ('47100000-0000-0000-0000-000000000001', '47000000-0000-0000-0000-000000000001',
   'teleconsulta', '2027-04-06 09:00-04', '2027-04-06 09:30-04') $sql$), true);
select set_config('teste.insert_presencial_errado', pg_temp.tenta($sql$
  insert into public.appointments (patient_id, type_id, modality, starts_at, ends_at) values
  ('47100000-0000-0000-0000-000000000001', '47000000-0000-0000-0000-000000000002',
   'presencial', '2027-04-06 10:00-04', '2027-04-06 10:30-04') $sql$), true);
select set_config('teste.insert_tele_certo', pg_temp.tenta($sql$
  insert into public.appointments (patient_id, type_id, modality, starts_at, ends_at) values
  ('47100000-0000-0000-0000-000000000001', '47000000-0000-0000-0000-000000000002',
   'teleconsulta', '2027-04-06 11:00-04', '2027-04-06 11:30-04') $sql$), true);
-- Update: o agendamento presencial "Os dois" passa a um tipo só de teleconsulta.
select set_config('teste.update_tipo_errado', pg_temp.tenta($sql$
  update public.appointments set type_id = '47000000-0000-0000-0000-000000000002'
  where id = '47200000-0000-0000-0000-000000000001' $sql$), true);
select set_config('teste.update_modalidade_certa', pg_temp.tenta($sql$
  update public.appointments set modality = 'teleconsulta'
  where id = '47200000-0000-0000-0000-000000000001' $sql$), true);

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-0000-0000-0000000000a7", "role": "authenticated"}', true);
select set_config('teste.admin_tele_errado', pg_temp.tenta($sql$
  insert into public.appointments (patient_id, type_id, modality, starts_at, ends_at) values
  ('47100000-0000-0000-0000-000000000001', '47000000-0000-0000-0000-000000000001',
   'teleconsulta', '2027-04-07 09:00-04', '2027-04-07 09:30-04') $sql$), true);
reset role;

select ok(
  current_setting('teste.insert_tele_errado') = 'recusado'
  and current_setting('teste.insert_presencial_errado') = 'recusado'
  and current_setting('teste.insert_tele_certo') = '1'
  and current_setting('teste.update_tipo_errado') = 'recusado'
  and current_setting('teste.update_modalidade_certa') = '1'
  and current_setting('teste.admin_tele_errado') = 'recusado',
  'appointment with a modality the type does not allow is rejected'
);

-- C11 (BK-02 AC 2): com dados em todas as tabelas da agenda, o anon só lê
-- appointment_types; nas outras, ou não tem permissão ou não vê linha nenhuma.
set local role anon;
select set_config('teste.anon_tipos', pg_temp.tenta('select * from public.appointment_types where slug like ''%-t1'''), true);
select set_config('teste.anon_regras', pg_temp.tenta('select * from public.availability_rules'), true);
select set_config('teste.anon_bloqueios', pg_temp.tenta('select * from public.blocks'), true);
select set_config('teste.anon_externo', pg_temp.tenta('select * from public.external_busy'), true);
select set_config('teste.anon_pacientes', pg_temp.tenta('select * from public.patients'), true);
select set_config('teste.anon_agendamentos', pg_temp.tenta('select * from public.appointments'), true);
select set_config('teste.anon_tokens', pg_temp.tenta('select * from public.booking_tokens'), true);
select set_config('teste.anon_settings', pg_temp.tenta('select * from public.settings'), true);
reset role;

select ok(
  current_setting('teste.anon_tipos') = '3'
  and (select count(*) from public.availability_rules) > 0
  and current_setting('teste.anon_regras') in ('recusado', '0')
  and current_setting('teste.anon_bloqueios') in ('recusado', '0')
  and current_setting('teste.anon_externo') in ('recusado', '0')
  and current_setting('teste.anon_pacientes') in ('recusado', '0')
  and current_setting('teste.anon_agendamentos') in ('recusado', '0')
  and current_setting('teste.anon_tokens') in ('recusado', '0')
  and current_setting('teste.anon_settings') in ('recusado', '0'),
  'anon reads no agenda table but appointment types'
);

-- O horizonte é interno: a view pública não o mostra.
select ok(
  not exists (
    select 1 from information_schema.columns
     where table_schema = 'public' and table_name = 'public_settings'
       and column_name = 'booking_horizon_days'
  ),
  'public settings view does not expose booking_horizon_days'
);

select * from finish();
rollback;
