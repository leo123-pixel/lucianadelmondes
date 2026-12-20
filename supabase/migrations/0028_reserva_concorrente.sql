-- E5b: gravações concorrentes na agenda sem erro genérico (AD-046, RC-01, RC-02).
--
-- A trava de exclusão appointments_no_overlap (0013, AD-005) confere o conflito depois de
-- inserir a linha no índice. Duas transações que pedem horários sobrepostos ao mesmo tempo
-- podem, cada uma, achar a linha ainda não confirmada da outra e esperar por ela: o
-- Postgres desfaz uma com 40P01 (deadlock detected) e o paciente via o erro genérico.
--
-- Aqui book_appointment e reschedule_appointment tomam, como primeira instrução, uma trava
-- de transação única para a agenda inteira. A segunda gravação espera a primeira terminar
-- e então vê a linha já confirmada: a trava de exclusão recusa e a função devolve
-- {"status": "taken"}, como antes. Não é uma trava por instante de início porque o fim
-- inclui a folga do tipo: 13:00 e 13:30 se sobrepõem com inícios diferentes.
--
-- Ordem das travas: a da agenda vem sempre primeiro; a de WhatsApp (book_appointment) e as
-- de linha do token e do agendamento (reschedule_appointment) só depois, então nenhuma
-- ordem inversa forma ciclo. Corpos iguais aos de 0019 e 0021, fora a trava.

create or replace function public.book_appointment(
  p_type_id uuid,
  p_modality public.appointment_modality,
  p_starts_at timestamptz,
  p_name text,
  p_whatsapp text,
  p_email text,
  p_consent_at timestamptz,
  p_consent_version text,
  p_interest_model_id uuid,
  p_source text,
  p_utm jsonb,
  p_reschedule_hash text,
  p_cancel_hash text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_minutes integer;
  v_ends_at timestamptz;
  v_patient_id uuid;
  v_appointment_id uuid;
begin
  -- AD-046: a agenda inteira, uma gravação por vez, antes de qualquer outra trava.
  perform pg_advisory_xact_lock(hashtextextended('agenda:horarios', 0));

  select t.duration_minutes + t.buffer_minutes
    into v_minutes
    from public.appointment_types t
   where t.id = p_type_id and t.is_active and t.bookable_online;
  if v_minutes is null then
    raise exception 'tipo de atendimento indisponível para agendamento online'
      using errcode = 'check_violation';
  end if;
  -- O fim inclui a folga do tipo: a trava de exclusão já cobre o intervalo inteiro.
  v_ends_at := p_starts_at + make_interval(mins => v_minutes);

  -- Um WhatsApp por vez: dois envios da mesma pessoa não criam dois pacientes. Sob a
  -- trava da agenda esta já não disputa, mas continua sendo a regra de insert_lead.
  perform pg_advisory_xact_lock(hashtextextended('patient:' || p_whatsapp, 0));

  begin
    select p.id
      into v_patient_id
      from public.patients p
     where p.whatsapp = p_whatsapp and p.anonymized_at is null
     order by p.created_at
     limit 1;

    if v_patient_id is null then
      insert into public.patients (name, whatsapp, email, consent_at, consent_version)
      values (p_name, p_whatsapp, p_email, p_consent_at, p_consent_version)
      returning id into v_patient_id;
    else
      update public.patients
         set name = p_name,
             email = p_email,
             consent_at = p_consent_at,
             consent_version = p_consent_version
       where id = v_patient_id;
    end if;

    insert into public.appointments
      (patient_id, type_id, modality, starts_at, ends_at, status, interest_model_id, source, utm)
    values
      (v_patient_id, p_type_id, p_modality, p_starts_at, v_ends_at, 'confirmado',
       p_interest_model_id, p_source, coalesce(p_utm, '{}'::jsonb))
    returning id into v_appointment_id;
  exception
    -- O bloco desfaz também o paciente: com o horário tomado, nada fica gravado.
    when exclusion_violation then
      return jsonb_build_object('status', 'taken');
  end;

  -- Os links valem até o início do atendimento.
  insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at) values
    (v_appointment_id, 'reschedule', p_reschedule_hash, p_starts_at),
    (v_appointment_id, 'cancel', p_cancel_hash, p_starts_at);

  return jsonb_build_object(
    'status', 'ok',
    'appointment_id', v_appointment_id,
    'ends_at', v_ends_at
  );
end;
$$;

revoke execute on function public.book_appointment(
  uuid, public.appointment_modality, timestamptz, text, text, text, timestamptz, text,
  uuid, text, jsonb, text, text
) from public, anon, authenticated;
grant execute on function public.book_appointment(
  uuid, public.appointment_modality, timestamptz, text, text, text, timestamptz, text,
  uuid, text, jsonb, text, text
) to service_role;

create or replace function public.reschedule_appointment(
  p_token_hash text,
  p_starts_at timestamptz,
  p_reschedule_hash text,
  p_cancel_hash text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_token public.booking_tokens%rowtype;
  v_appointment public.appointments%rowtype;
  v_deadline_hours integer;
  v_minutes integer;
  v_sequence integer;
begin
  -- AD-046: a mesma trava de book_appointment, antes das travas de linha do token.
  perform pg_advisory_xact_lock(hashtextextended('agenda:horarios', 0));

  select * into v_token
    from public.booking_tokens
   where token_hash = p_token_hash and purpose = 'reschedule'
   for update;
  if not found then
    return jsonb_build_object('status', 'invalid');
  end if;

  select * into v_appointment
    from public.appointments
   where id = v_token.appointment_id
   for update;

  if v_token.used_at is not null or v_token.expires_at <= now()
     or v_appointment.status = 'cancelado' then
    return jsonb_build_object('status', 'expired');
  end if;

  select s.reschedule_deadline_hours into v_deadline_hours from public.settings s where s.id = 1;
  if v_appointment.starts_at - make_interval(hours => coalesce(v_deadline_hours, 24)) <= now() then
    return jsonb_build_object('status', 'deadline');
  end if;

  select t.duration_minutes + t.buffer_minutes into v_minutes
    from public.appointment_types t
   where t.id = v_appointment.type_id;

  begin
    update public.appointments
       set starts_at = p_starts_at,
           ends_at = p_starts_at + make_interval(mins => v_minutes),
           reminder_sent_at = null
     where id = v_appointment.id;
  exception
    when exclusion_violation then
      return jsonb_build_object('status', 'taken');
  end;

  -- Os dois links antigos deixam de valer; os novos valem até o novo início.
  update public.booking_tokens
     set used_at = now()
   where appointment_id = v_appointment.id and used_at is null;
  insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at) values
    (v_appointment.id, 'reschedule', p_reschedule_hash, p_starts_at),
    (v_appointment.id, 'cancel', p_cancel_hash, p_starts_at);

  -- Cada reagendamento grava um token de reagendar a mais que o do agendamento original.
  select count(*) - 1 into v_sequence
    from public.booking_tokens
   where appointment_id = v_appointment.id and purpose = 'reschedule';

  return jsonb_build_object('status', 'ok', 'starts_at', p_starts_at, 'sequence', v_sequence);
end;
$$;

revoke execute on function public.reschedule_appointment(text, timestamptz, text, text)
  from public, anon, authenticated;
grant execute on function public.reschedule_appointment(text, timestamptz, text, text)
  to service_role;
