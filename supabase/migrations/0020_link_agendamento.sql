-- E5: reagendar e cancelar pelo link do e-mail (BK-06). As funções travam o token e o
-- agendamento, repetem as checagens que a página já fez e devolvem um status:
--   ok       mudança feita
--   taken    o novo horário foi tomado (só reagendar); nada muda
--   invalid  nenhum token com esse hash e essa finalidade
--   expired  token usado, vencido ou de agendamento cancelado
--   deadline faltam menos de settings.reschedule_deadline_hours para o horário
-- Assim, uma mudança enviada fora do prazo ou com token já usado é recusada aqui mesmo
-- que o servidor erre (BK-06 AC 7, edge case de duas abas).

create function public.reschedule_appointment(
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
           ends_at = p_starts_at + make_interval(mins => v_minutes)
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

  return jsonb_build_object('status', 'ok', 'starts_at', p_starts_at);
end;
$$;

create function public.cancel_appointment(p_token_hash text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_token public.booking_tokens%rowtype;
  v_appointment public.appointments%rowtype;
  v_deadline_hours integer;
begin
  select * into v_token
    from public.booking_tokens
   where token_hash = p_token_hash and purpose = 'cancel'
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

  update public.appointments set status = 'cancelado' where id = v_appointment.id;
  -- Cancelado, nenhum link do agendamento vale mais.
  update public.booking_tokens
     set used_at = now()
   where appointment_id = v_appointment.id and used_at is null;

  return jsonb_build_object('status', 'ok');
end;
$$;

revoke execute on function public.reschedule_appointment(text, timestamptz, text, text)
  from public, anon, authenticated;
grant execute on function public.reschedule_appointment(text, timestamptz, text, text)
  to service_role;
revoke execute on function public.cancel_appointment(text) from public, anon, authenticated;
grant execute on function public.cancel_appointment(text) to service_role;
