-- E5: gravação do agendamento feito pelo site (BK-04, BK-07). Paciente, agendamento e os
-- dois tokens entram numa transação só; se o horário já foi tomado, nada fica gravado e a
-- função devolve {"status": "taken"}. A trava de exclusão de appointments (AD-005) decide
-- a corrida entre dois envios simultâneos: o segundo espera o primeiro e é recusado.
--
-- O servidor confere antes que o início está entre os horários livres do motor (BK-04
-- AC 6); aqui ficam as regras que nenhum código pode furar: tipo ativo e online,
-- modalidade aceita pelo tipo (trigger de 0018) e nenhum horário sobreposto.

create function public.book_appointment(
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

  -- Um WhatsApp por vez: dois envios da mesma pessoa não criam dois pacientes.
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
