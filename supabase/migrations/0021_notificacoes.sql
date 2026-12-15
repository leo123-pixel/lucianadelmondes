-- E6: lembrete na véspera e reagendamento que zera o lembrete (NT-06, NT-02).
--   reschedule_appointment  mesma assinatura do E5; agora zera reminder_sent_at (o horário
--                           novo ganha lembrete) e devolve sequence, o número de
--                           reagendamentos, para o SEQUENCE do .ics.
--   claim_reminders         marca reminder_sent_at numa só atualização e devolve as linhas
--                           marcadas; a trava de linha do update faz uma rodada concorrente
--                           não achar a mesma linha, então só quem marcou envia.
--   release_reminder        devolve a marca quando o envio falha, só se ela ainda for a
--                           desta rodada.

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

create function public.claim_reminders(p_from timestamptz, p_to timestamptz)
returns table (
  id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  claimed_at timestamptz,
  modality public.appointment_modality,
  type_name text,
  name text,
  email text
)
language sql
security invoker
set search_path = ''
as $$
  update public.appointments a
     set reminder_sent_at = now()
    from public.patients p, public.appointment_types t
   where p.id = a.patient_id
     and t.id = a.type_id
     and a.status = 'confirmado'
     and a.reminder_sent_at is null
     and a.starts_at >= p_from
     and a.starts_at < p_to
     and p.email is not null
     and p.email <> ''
  returning a.id, a.starts_at, a.ends_at, a.reminder_sent_at, a.modality, t.name, p.name, p.email;
$$;

create function public.release_reminder(p_id uuid, p_claimed_at timestamptz)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  with liberado as (
    update public.appointments
       set reminder_sent_at = null
     where id = p_id and reminder_sent_at = p_claimed_at
    returning 1
  )
  select exists (select 1 from liberado);
$$;

revoke execute on function public.reschedule_appointment(text, timestamptz, text, text)
  from public, anon, authenticated;
grant execute on function public.reschedule_appointment(text, timestamptz, text, text)
  to service_role;
revoke execute on function public.claim_reminders(timestamptz, timestamptz)
  from public, anon, authenticated;
grant execute on function public.claim_reminders(timestamptz, timestamptz) to service_role;
revoke execute on function public.release_reminder(uuid, timestamptz)
  from public, anon, authenticated;
grant execute on function public.release_reminder(uuid, timestamptz) to service_role;
