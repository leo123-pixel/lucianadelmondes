begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a6', 'admin19@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a6', 'Admin', 'admin');

-- Horários relativos a agora (as funções comparam com now()), na hora cheia.
create function pg_temp.dia(dias integer, horas integer) returns timestamptz
language sql as $$ select date_trunc('hour', now()) + make_interval(days => dias, hours => horas) $$;
grant execute on function pg_temp.dia(integer, integer) to anon, authenticated, service_role;

-- Grava um agendamento de retorno (30 min) com os tokens 'r-<sufixo>' e 'c-<sufixo>'.
create function pg_temp.agenda(p_starts_at timestamptz, p_whatsapp text, p_sufixo text)
returns uuid language plpgsql as $$
begin
  return (public.book_appointment(
    (select id from public.appointment_types where slug = 'retorno-e-ajuste'), 'presencial',
    p_starts_at, 'Paciente Link', p_whatsapp, 'link@teste.local', now(), 'v-teste', null,
    'agendar', '{}'::jsonb, 'r-' || p_sufixo, 'c-' || p_sufixo) ->> 'appointment_id')::uuid;
end;
$$;

create function pg_temp.status(r jsonb) returns text language sql as $$ select r ->> 'status' $$;

select set_config('teste.a', pg_temp.agenda(pg_temp.dia(5, 0), '67999190001', 'a')::text, true);
select set_config('teste.b', pg_temp.agenda(pg_temp.dia(6, 0), '67999190002', 'b')::text, true);
select set_config('teste.perto', pg_temp.agenda(pg_temp.dia(0, 10), '67999190003', 'perto')::text, true);
select set_config('teste.cancelar', pg_temp.agenda(pg_temp.dia(8, 0), '67999190004', 'x')::text, true);

-- C45 (BK-06 AC 2): reagendar muda o horário, invalida os 2 tokens antigos e grava 2 novos.
set local role service_role;
select set_config('teste.reagenda',
  public.reschedule_appointment('r-a', pg_temp.dia(5, 2), 'r-a2', 'c-a2')::text, true);
reset role;

select ok(
  pg_temp.status(current_setting('teste.reagenda')::jsonb) = 'ok'
  and exists (select 1 from public.appointments
               where id = current_setting('teste.a')::uuid
                 and starts_at = pg_temp.dia(5, 2)
                 and ends_at = pg_temp.dia(5, 2) + interval '30 minutes'
                 and status = 'confirmado')
  and (select string_agg(token_hash || ':' || (used_at is not null) || ':'
                         || (expires_at = pg_temp.dia(5, 2)), ',' order by token_hash)
         from public.booking_tokens where appointment_id = current_setting('teste.a')::uuid)
      = 'c-a:true:false,c-a2:false:true,r-a:true:false,r-a2:false:true',
  'reschedule moves the appointment and swaps both tokens'
);

-- C45 (BK-06 AC 2), o fim: o novo ends_at inclui a folga do tipo (30 min + 15 de folga).
insert into public.appointment_types
  (name, slug, duration_minutes, buffer_minutes, allows_presential, bookable_online, sort_order)
values ('Tipo com folga', 'teste-folga', 30, 15, true, true, 99);
select set_config('teste.folga', (public.book_appointment(
  (select id from public.appointment_types where slug = 'teste-folga'), 'presencial',
  pg_temp.dia(12, 0), 'Paciente Folga', '67999190009', 'folga@teste.local', now(), 'v-teste',
  null, 'agendar', '{}'::jsonb, 'r-folga', 'c-folga') ->> 'appointment_id'), true);

set local role service_role;
select set_config('teste.reagenda_folga',
  public.reschedule_appointment('r-folga', pg_temp.dia(12, 3), 'r-folga2', 'c-folga2')::text, true);
reset role;

select ok(
  pg_temp.status(current_setting('teste.reagenda_folga')::jsonb) = 'ok'
  and exists (select 1 from public.appointments
               where id = current_setting('teste.folga')::uuid
                 and starts_at = pg_temp.dia(12, 3)
                 and ends_at = pg_temp.dia(12, 3) + interval '45 minutes'),
  'reschedule ends at start plus duration plus buffer'
);

-- C61 (edge case de duas abas): o token antigo, já usado, não reagenda de novo.
set local role service_role;
select set_config('teste.de_novo',
  public.reschedule_appointment('r-a', pg_temp.dia(5, 4), 'r-a3', 'c-a3')::text, true);
reset role;

select ok(
  pg_temp.status(current_setting('teste.de_novo')::jsonb) = 'expired'
  and exists (select 1 from public.appointments
               where id = current_setting('teste.a')::uuid and starts_at = pg_temp.dia(5, 2))
  and not exists (select 1 from public.booking_tokens where token_hash in ('r-a3', 'c-a3')),
  'a reschedule token works only once'
);

-- C51 (BK-06 AC 8): o novo horário tomado mantém o antigo e os tokens atuais.
set local role service_role;
select set_config('teste.tomado',
  public.reschedule_appointment('r-a2', pg_temp.dia(6, 0), 'r-a4', 'c-a4')::text, true);
reset role;

select ok(
  pg_temp.status(current_setting('teste.tomado')::jsonb) = 'taken'
  and exists (select 1 from public.appointments
               where id = current_setting('teste.a')::uuid and starts_at = pg_temp.dia(5, 2))
  and (select count(*) from public.booking_tokens
        where token_hash in ('r-a2', 'c-a2') and used_at is null) = 2
  and not exists (select 1 from public.booking_tokens where token_hash in ('r-a4', 'c-a4')),
  'reschedule to a taken time keeps the old time'
);

-- C50 (BK-06 AC 7): a menos de 24 h do horário, as duas funções recusam e nada muda.
set local role service_role;
select set_config('teste.prazo_r',
  public.reschedule_appointment('r-perto', pg_temp.dia(9, 0), 'r-p2', 'c-p2')::text, true);
select set_config('teste.prazo_c', public.cancel_appointment('c-perto')::text, true);
reset role;

select ok(
  pg_temp.status(current_setting('teste.prazo_r')::jsonb) = 'deadline'
  and pg_temp.status(current_setting('teste.prazo_c')::jsonb) = 'deadline'
  and exists (select 1 from public.appointments
               where id = current_setting('teste.perto')::uuid
                 and starts_at = pg_temp.dia(0, 10) and status = 'confirmado')
  and (select count(*) from public.booking_tokens
        where token_hash in ('r-perto', 'c-perto') and used_at is null) = 2,
  'reschedule and cancel refuse inside the deadline'
);

-- C47 (BK-06 AC 4): cancelar deixa o agendamento cancelado e o token usado.
set local role service_role;
select set_config('teste.cancela', public.cancel_appointment('c-x')::text, true);
reset role;

select ok(
  pg_temp.status(current_setting('teste.cancela')::jsonb) = 'ok'
  and exists (select 1 from public.appointments
               where id = current_setting('teste.cancelar')::uuid and status = 'cancelado')
  and exists (select 1 from public.booking_tokens where token_hash = 'c-x' and used_at is not null),
  'cancel sets cancelado and marks the token used'
);

-- C49 (BK-06 AC 6): token usado, vencido ou de agendamento cancelado vale como vencido.
-- O agendamento de ontem tem tokens que venceram no início dele.
insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('49100000-0000-0000-0000-000000000001', 'Paciente Antigo', '67999190009', now(), 'v1');
insert into public.appointments (id, patient_id, type_id, modality, starts_at, ends_at, status)
select '49200000-0000-0000-0000-000000000001', '49100000-0000-0000-0000-000000000001', id,
       'presencial', pg_temp.dia(-1, 0), pg_temp.dia(-1, 0) + interval '30 minutes', 'confirmado'
  from public.appointment_types where slug = 'retorno-e-ajuste';
insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at) values
  ('49200000-0000-0000-0000-000000000001', 'reschedule', 'r-velho', pg_temp.dia(-1, 0)),
  ('49200000-0000-0000-0000-000000000001', 'cancel', 'c-velho', pg_temp.dia(-1, 0));

set local role service_role;
select set_config('teste.vencido_r',
  public.reschedule_appointment('r-velho', pg_temp.dia(9, 2), 'r-v2', 'c-v2')::text, true);
select set_config('teste.vencido_c', public.cancel_appointment('c-velho')::text, true);
-- Token do agendamento já cancelado (o reagendar dele não foi usado diretamente).
select set_config('teste.de_cancelado',
  public.reschedule_appointment('r-x', pg_temp.dia(9, 4), 'r-x2', 'c-x2')::text, true);
select set_config('teste.usado', public.cancel_appointment('c-x')::text, true);
reset role;

select ok(
  pg_temp.status(current_setting('teste.vencido_r')::jsonb) = 'expired'
  and pg_temp.status(current_setting('teste.vencido_c')::jsonb) = 'expired'
  and pg_temp.status(current_setting('teste.de_cancelado')::jsonb) = 'expired'
  and pg_temp.status(current_setting('teste.usado')::jsonb) = 'expired'
  and exists (select 1 from public.appointments
               where id = '49200000-0000-0000-0000-000000000001' and status = 'confirmado'),
  'reschedule and cancel answer expired for a used or past token'
);

-- Hash desconhecido, ou de outra finalidade, é inválido.
set local role service_role;
select set_config('teste.inv_r',
  public.reschedule_appointment('nao-existe', pg_temp.dia(9, 6), 'r-i', 'c-i')::text, true);
select set_config('teste.inv_c', public.cancel_appointment('r-b')::text, true);
reset role;

select ok(
  pg_temp.status(current_setting('teste.inv_r')::jsonb) = 'invalid'
  and pg_temp.status(current_setting('teste.inv_c')::jsonb) = 'invalid'
  and exists (select 1 from public.appointments
               where id = current_setting('teste.b')::uuid and status = 'confirmado'),
  'an unknown hash or one of the other purpose is invalid'
);

-- C55 (BK-07 AC 3): só o service role executa as 3 funções.
select ok(
  (select bool_and(not has_function_privilege(papel, f, 'execute'))
     from unnest(array['anon', 'authenticated']) papel,
          unnest(array[
            'public.book_appointment(uuid, public.appointment_modality, timestamptz, text, text, text, timestamptz, text, uuid, text, jsonb, text, text)',
            'public.reschedule_appointment(text, timestamptz, text, text)',
            'public.cancel_appointment(text)']) f)
  and (select bool_and(has_function_privilege('service_role', f, 'execute'))
         from unnest(array[
            'public.book_appointment(uuid, public.appointment_modality, timestamptz, text, text, text, timestamptz, text, uuid, text, jsonb, text, text)',
            'public.reschedule_appointment(text, timestamptz, text, text)',
            'public.cancel_appointment(text)']) f),
  'only service_role executes the booking functions'
);

-- E, numa sessão do admin, a chamada é recusada de fato.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-0000-0000-0000000000a6", "role": "authenticated"}', true);
select throws_ok(
  $$ select public.cancel_appointment('c-b') $$,
  '42501', null,
  'admin session cannot call cancel_appointment'
);
reset role;

select * from finish();
rollback;
