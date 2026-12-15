begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a7', 'admin20@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a7', 'Admin', 'admin');

-- Horários relativos a agora (as funções comparam com now()), na hora cheia.
create function pg_temp.dia(dias integer, horas integer) returns timestamptz
language sql as $$ select date_trunc('hour', now()) + make_interval(days => dias, hours => horas) $$;
grant execute on function pg_temp.dia(integer, integer) to anon, authenticated, service_role;

-- Reagendamento: um agendamento pelo site com os tokens 'r-n' e 'c-n'.
select set_config('teste.reag', (public.book_appointment(
  (select id from public.appointment_types where slug = 'retorno-e-ajuste'), 'presencial',
  pg_temp.dia(5, 0), 'Paciente Lembrete', '67999200001', 'lembrete@teste.local', now(), 'v-teste',
  null, 'agendar', '{}'::jsonb, 'r-n', 'c-n') ->> 'appointment_id'), true);
update public.appointments set reminder_sent_at = now()
 where id = current_setting('teste.reag')::uuid;

set local role service_role;
select set_config('teste.reag1',
  public.reschedule_appointment('r-n', pg_temp.dia(5, 2), 'r-n2', 'c-n2')::text, true);
reset role;

-- C39 (NT-06 AC 7): o horário novo ganha lembrete de novo.
select ok(
  current_setting('teste.reag1')::jsonb ->> 'status' = 'ok'
  and exists (select 1 from public.appointments
               where id = current_setting('teste.reag')::uuid
                 and starts_at = pg_temp.dia(5, 2) and reminder_sent_at is null),
  'reschedule_appointment clears reminder_sent_at'
);

set local role service_role;
select set_config('teste.reag2',
  public.reschedule_appointment('r-n2', pg_temp.dia(5, 4), 'r-n3', 'c-n3')::text, true);
reset role;

-- C12 (NT-02 AC 3): 1 no primeiro reagendamento, 2 no segundo.
select ok(
  (current_setting('teste.reag1')::jsonb ->> 'sequence')::integer = 1
  and current_setting('teste.reag2')::jsonb ->> 'status' = 'ok'
  and (current_setting('teste.reag2')::jsonb ->> 'sequence')::integer = 2,
  'reschedule_appointment returns the sequence of reschedules'
);

-- Lembrete: a janela é [dia 300, dia 301), longe de qualquer outro agendamento.
insert into public.patients (id, name, whatsapp, email, consent_at, consent_version) values
  ('20100000-0000-0000-0000-000000000001', 'Maria da Silva', '67999200011', 'maria@teste.local', now(), 'v1'),
  ('20100000-0000-0000-0000-000000000002', 'Sem Email', '67999200012', null, now(), 'v1');

create function pg_temp.marca(p_id text, p_paciente text, p_modalidade text, p_inicio timestamptz,
  p_status text, p_lembrete timestamptz) returns void language sql as $$
  insert into public.appointments
    (id, patient_id, type_id, modality, starts_at, ends_at, status, reminder_sent_at)
  select ('20200000-0000-0000-0000-0000000000' || p_id)::uuid,
         ('20100000-0000-0000-0000-00000000000' || p_paciente)::uuid, t.id,
         p_modalidade::public.appointment_modality, p_inicio, p_inicio + interval '30 minutes',
         p_status::public.appointment_status, p_lembrete
    from public.appointment_types t where t.slug = 'retorno-e-ajuste'
$$;

select pg_temp.marca('01', '1', 'presencial', pg_temp.dia(300, 0), 'confirmado', null);
select pg_temp.marca('02', '1', 'teleconsulta', pg_temp.dia(300, 10), 'confirmado', null);
-- Linhas que a marcação deve deixar de fora.
select pg_temp.marca('03', '1', 'presencial', pg_temp.dia(301, 0), 'confirmado', null);
select pg_temp.marca('04', '1', 'presencial', pg_temp.dia(299, 23), 'confirmado', null);
select pg_temp.marca('05', '1', 'presencial', pg_temp.dia(300, 2), 'confirmado', pg_temp.dia(-1, 0));
select pg_temp.marca('06', '2', 'presencial', pg_temp.dia(300, 3), 'confirmado', null);
select pg_temp.marca('07', '1', 'presencial', pg_temp.dia(300, 4), 'pendente', null);
select pg_temp.marca('08', '1', 'presencial', pg_temp.dia(300, 5), 'cancelado', null);
select pg_temp.marca('09', '1', 'presencial', pg_temp.dia(300, 6), 'realizado', null);
select pg_temp.marca('10', '1', 'presencial', pg_temp.dia(300, 7), 'faltou', null);

set local role service_role;
select set_config('teste.claim1', (select coalesce(jsonb_agg(c order by c.starts_at), '[]'::jsonb)
  from public.claim_reminders(pg_temp.dia(300, 0), pg_temp.dia(301, 0)) c)::text, true);
reset role;

-- C33 (NT-06 AC 1): só os confirmados da janela, sem lembrete e com e-mail, com os dados do e-mail.
select ok(
  (select string_agg(right(c ->> 'id', 2) || ':' || (c ->> 'modality') || ':' || (c ->> 'type_name')
                     || ':' || (c ->> 'name') || ':' || (c ->> 'email'), ',')
     from jsonb_array_elements(current_setting('teste.claim1')::jsonb) c)
    = '01:presencial:Retorno e acompanhamento:Maria da Silva:maria@teste.local,'
      || '02:teleconsulta:Retorno e acompanhamento:Maria da Silva:maria@teste.local'
  and (current_setting('teste.claim1')::jsonb -> 0 ->> 'starts_at')::timestamptz = pg_temp.dia(300, 0)
  and (current_setting('teste.claim1')::jsonb -> 0 ->> 'ends_at')::timestamptz
      = pg_temp.dia(300, 0) + interval '30 minutes',
  'claim_reminders returns confirmed appointments in the window without reminder'
);

-- C35 (NT-06 AC 3): a marcação fica gravada com o valor devolvido; as outras linhas não mudam.
select ok(
  (select bool_and(a.reminder_sent_at = (c ->> 'claimed_at')::timestamptz)
     from jsonb_array_elements(current_setting('teste.claim1')::jsonb) c
     join public.appointments a on a.id = (c ->> 'id')::uuid)
  and (select reminder_sent_at from public.appointments
        where id = '20200000-0000-0000-0000-000000000005') = pg_temp.dia(-1, 0)
  and not exists (select 1 from public.appointments
                   where id in ('20200000-0000-0000-0000-000000000003',
                                '20200000-0000-0000-0000-000000000004',
                                '20200000-0000-0000-0000-000000000006')
                     and reminder_sent_at is not null),
  'claim_reminders sets reminder_sent_at'
);

-- C40 e C44 (NT-06 AC 8, edge case do cancelado): nenhum status além de confirmado é marcado.
select ok(
  not exists (select 1 from public.appointments
               where id in ('20200000-0000-0000-0000-000000000007',
                            '20200000-0000-0000-0000-000000000008',
                            '20200000-0000-0000-0000-000000000009',
                            '20200000-0000-0000-0000-000000000010')
                 and reminder_sent_at is not null)
  and jsonb_array_length(current_setting('teste.claim1')::jsonb) = 2,
  'claim_reminders skips appointments that are not confirmed'
);

-- C36 (NT-06 AC 4): a segunda marcação seguida não acha nada.
set local role service_role;
select set_config('teste.claim2', (select count(*)
  from public.claim_reminders(pg_temp.dia(300, 0), pg_temp.dia(301, 0)))::text, true);
reset role;

select ok(
  current_setting('teste.claim2')::integer = 0,
  'claim_reminders returns nothing the second time'
);

-- C37 (NT-06 AC 5): outra marca não muda nada; a marca da rodada volta a nulo e a próxima
-- rodada pega o agendamento de novo.
set local role service_role;
select set_config('teste.rel_outro', public.release_reminder(
  '20200000-0000-0000-0000-000000000001', pg_temp.dia(-2, 0))::text, true);
select set_config('teste.rel_outro_valor', (select coalesce(
  (select reminder_sent_at is not null from public.appointments
    where id = '20200000-0000-0000-0000-000000000001'), false))::text, true);
select set_config('teste.rel', public.release_reminder(
  '20200000-0000-0000-0000-000000000001',
  (current_setting('teste.claim1')::jsonb -> 0 ->> 'claimed_at')::timestamptz)::text, true);
select set_config('teste.rel_valor', (select coalesce(
  (select reminder_sent_at is null from public.appointments
    where id = '20200000-0000-0000-0000-000000000001'), false))::text, true);
select set_config('teste.claim3', (select string_agg(right(c.id::text, 2), ',')
  from public.claim_reminders(pg_temp.dia(300, 0), pg_temp.dia(301, 0)) c), true);
reset role;

select ok(
  current_setting('teste.rel_outro') = 'false'
  and current_setting('teste.rel_outro_valor') = 'true'
  and current_setting('teste.rel') = 'true'
  and current_setting('teste.rel_valor') = 'true'
  and current_setting('teste.claim3') = '01',
  'release_reminder clears only the claimed value'
);

-- Só o service role executa as funções do lembrete e o reagendamento recriado.
select ok(
  (select bool_and(not has_function_privilege(papel, f, 'execute'))
     from unnest(array['anon', 'authenticated']) papel,
          unnest(array[
            'public.reschedule_appointment(text, timestamptz, text, text)',
            'public.claim_reminders(timestamptz, timestamptz)',
            'public.release_reminder(uuid, timestamptz)']) f)
  and (select bool_and(has_function_privilege('service_role', f, 'execute'))
         from unnest(array[
            'public.reschedule_appointment(text, timestamptz, text, text)',
            'public.claim_reminders(timestamptz, timestamptz)',
            'public.release_reminder(uuid, timestamptz)']) f),
  'only service_role executes the reminder functions'
);

-- E, numa sessão do admin, a chamada é recusada de fato.
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-0000-0000-0000000000a7", "role": "authenticated"}', true);
select throws_ok(
  $$ select * from public.claim_reminders(now(), now() + interval '1 day') $$,
  '42501', null,
  'admin session cannot call claim_reminders'
);
reset role;

select * from finish();
rollback;
