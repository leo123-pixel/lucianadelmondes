begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a8', 'admin18@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a8', 'Admin', 'admin');

-- Chama book_appointment como o servidor (service role) e devolve o resultado.
create function pg_temp.agenda(
  p_slug text, p_modality text, p_starts_at timestamptz, p_name text, p_whatsapp text,
  p_email text, p_hash text, p_model uuid default null,
  p_consent_at timestamptz default '2027-05-01 10:00-04', p_consent_version text default 'v-teste'
) returns jsonb
language plpgsql as $$
begin
  return public.book_appointment(
    (select id from public.appointment_types where slug = p_slug),
    p_modality::public.appointment_modality, p_starts_at, p_name, p_whatsapp, p_email,
    p_consent_at, p_consent_version, p_model, 'agendar',
    '{"utm_source": "google", "utm_campaign": "avaliacao"}'::jsonb,
    'reagendar-' || p_hash, 'cancelar-' || p_hash);
end;
$$;
grant execute on function pg_temp.agenda(text, text, timestamptz, text, text, text, text, uuid,
  timestamptz, text)
  to anon, authenticated, service_role;

-- C28 (BK-04 AC 1): um agendamento válido grava paciente, agendamento e os 2 tokens.
set local role service_role;
select set_config('teste.primeiro',
  pg_temp.agenda('avaliacao-auditiva', 'teleconsulta', '2027-05-10 09:00-04',
                 'Maria Teste', '67999180001', 'maria@teste.local', 'a')::text, true);
reset role;

select ok(
  current_setting('teste.primeiro')::jsonb ->> 'status' = 'ok'
  and exists (
    select 1
      from public.appointments a
      join public.patients p on p.id = a.patient_id
      join public.appointment_types t on t.id = a.type_id
     where a.id = (current_setting('teste.primeiro')::jsonb ->> 'appointment_id')::uuid
       and t.slug = 'avaliacao-auditiva'
       and a.modality = 'teleconsulta'
       and a.starts_at = '2027-05-10 09:00-04'
       and a.ends_at = '2027-05-10 09:40-04'
       and a.status = 'confirmado'
       and a.source = 'agendar'
       and a.utm = '{"utm_source": "google", "utm_campaign": "avaliacao"}'::jsonb
       and a.interest_model_id is null
       and p.name = 'Maria Teste' and p.whatsapp = '67999180001'
       and p.email = 'maria@teste.local'
       and p.consent_at = '2027-05-01 10:00-04' and p.consent_version = 'v-teste'
  )
  and (
    select string_agg(b.purpose || ':' || b.token_hash || ':' || (b.expires_at = '2027-05-10 09:00-04')
                      || ':' || (b.used_at is null), ',' order by b.purpose)
      from public.booking_tokens b
     where b.appointment_id = (current_setting('teste.primeiro')::jsonb ->> 'appointment_id')::uuid
  ) = 'cancel:cancelar-a:true:true,reschedule:reagendar-a:true:true',
  'book_appointment saves patient appointment and two tokens'
);

-- C36 (BK-04 AC 9): o mesmo WhatsApp reaproveita o paciente e atualiza os dados,
-- o aceite incluído (outro instante e outra versão no segundo envio).
set local role service_role;
select set_config('teste.segundo',
  pg_temp.agenda('retorno-e-ajuste', 'presencial', '2027-05-11 14:00-04',
                 'Maria T. Souza', '67999180001', 'maria.souza@teste.local', 'b', null,
                 '2027-05-03 15:00-04', 'v-teste-2')::text, true);
reset role;

select ok(
  current_setting('teste.segundo')::jsonb ->> 'status' = 'ok'
  and (select count(*) from public.patients where whatsapp = '67999180001') = 1
  and (select count(distinct patient_id) from public.appointments a
         join public.patients p on p.id = a.patient_id where p.whatsapp = '67999180001') = 1
  and (select count(*) from public.appointments a
         join public.patients p on p.id = a.patient_id where p.whatsapp = '67999180001') = 2
  and exists (select 1 from public.patients where whatsapp = '67999180001'
                and name = 'Maria T. Souza' and email = 'maria.souza@teste.local'
                and consent_at = '2027-05-03 15:00-04' and consent_version = 'v-teste-2'),
  'book_appointment reuses the patient with the same whatsapp'
);

-- C56 (BK-07 AC 4): uma segunda gravação sobreposta devolve taken e não grava nada,
-- nem o paciente novo; encostada no fim (09:40) é aceita.
set local role service_role;
select set_config('teste.sobreposto',
  pg_temp.agenda('retorno-e-ajuste', 'presencial', '2027-05-10 09:30-04',
                 'João Teste', '67999180002', 'joao@teste.local', 'c')::text, true);
select set_config('teste.encostado',
  pg_temp.agenda('retorno-e-ajuste', 'presencial', '2027-05-10 09:40-04',
                 'Ana Teste', '67999180003', 'ana@teste.local', 'd')::text, true);
reset role;

select ok(
  current_setting('teste.sobreposto')::jsonb = '{"status": "taken"}'::jsonb
  and not exists (select 1 from public.patients where whatsapp = '67999180002')
  and not exists (select 1 from public.booking_tokens where token_hash like '%-c')
  and current_setting('teste.encostado')::jsonb ->> 'status' = 'ok'
  and (select count(*) from public.appointments
        where starts_at < '2027-05-10 10:30-04' and ends_at > '2027-05-10 09:00-04'
          and status <> 'cancelado') = 2,
  'an overlapping second booking answers taken'
);

-- C28 (BK-04 AC 1), o fim: ends_at = início + duração + folga do tipo. Um tipo de teste
-- com 30 min e 15 de folga; outro início dentro da folga devolve taken, no fim dela é aceito.
insert into public.appointment_types
  (name, slug, duration_minutes, buffer_minutes, allows_presential, bookable_online, sort_order)
values ('Tipo com folga', 'teste-folga', 30, 15, true, true, 99);

set local role service_role;
select set_config('teste.folga',
  pg_temp.agenda('teste-folga', 'presencial', '2027-05-20 09:00-04',
                 'Bia Teste', '67999180006', 'bia@teste.local', 'g')::text, true);
select set_config('teste.na_folga',
  pg_temp.agenda('retorno-e-ajuste', 'presencial', '2027-05-20 09:35-04',
                 'Caio Teste', '67999180007', 'caio@teste.local', 'h')::text, true);
select set_config('teste.depois_da_folga',
  pg_temp.agenda('retorno-e-ajuste', 'presencial', '2027-05-20 09:45-04',
                 'Caio Teste', '67999180007', 'caio@teste.local', 'i')::text, true);
reset role;

select ok(
  current_setting('teste.folga')::jsonb ->> 'status' = 'ok'
  and (current_setting('teste.folga')::jsonb ->> 'ends_at')::timestamptz = '2027-05-20 09:45-04'
  and exists (select 1 from public.appointments
               where id = (current_setting('teste.folga')::jsonb ->> 'appointment_id')::uuid
                 and starts_at = '2027-05-20 09:00-04' and ends_at = '2027-05-20 09:45-04')
  and current_setting('teste.na_folga')::jsonb = '{"status": "taken"}'::jsonb
  and current_setting('teste.depois_da_folga')::jsonb ->> 'status' = 'ok',
  'book_appointment ends at start plus duration plus buffer'
);

-- Tipo interno ou modalidade que o tipo não aceita: o banco recusa e nada fica gravado.
set local role service_role;
select throws_ok(
  $$ select pg_temp.agenda('manutencao-e-limpeza', 'presencial', '2027-05-12 09:00-04',
                           'Rui Teste', '67999180004', 'rui@teste.local', 'e') $$,
  '23514', null,
  'book_appointment refuses a type that is not online'
);
reset role;

-- Só o service role chama a função.
create function pg_temp.recusa(sql text) returns boolean
language plpgsql as $$
begin
  execute sql;
  return false;
exception when insufficient_privilege then
  return true;
end;
$$;
grant execute on function pg_temp.recusa(text) to anon, authenticated, service_role;

set local role anon;
select set_config('teste.anon', pg_temp.recusa($$ select pg_temp.agenda('tampao', 'presencial',
  '2027-05-13 09:00-04', 'X', '67999180005', 'x@teste.local', 'f') $$)::text, true);
reset role;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-0000-0000-0000000000a8", "role": "authenticated"}', true);
select set_config('teste.admin', pg_temp.recusa($$ select pg_temp.agenda('tampao', 'presencial',
  '2027-05-13 09:00-04', 'X', '67999180005', 'x@teste.local', 'f') $$)::text, true);
reset role;

select ok(
  current_setting('teste.anon')::boolean and current_setting('teste.admin')::boolean
  and not exists (select 1 from public.patients where whatsapp in ('67999180004', '67999180005')),
  'only service_role executes book_appointment'
);

select * from finish();
rollback;
