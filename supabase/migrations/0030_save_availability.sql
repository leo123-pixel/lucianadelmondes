-- E8: gravação da disponibilidade pelo painel (AL-03). As faixas e as três regras de
-- settings mudam juntas, numa transação: uma faixa inválida deixa tudo como estava.
-- p_rules é uma lista de {"weekday": 0 a 6, "start_time": "HH:MM", "end_time": "HH:MM"}.
-- As regras do painel valem sem prazo (valid_from e valid_to nulos).

create function public.save_availability(
  p_rules jsonb,
  p_min_notice integer,
  p_deadline integer,
  p_step integer
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'só o admin altera a disponibilidade'
      using errcode = 'insufficient_privilege';
  end if;

  -- A linha de settings é a trava: dois envios ao mesmo tempo gravam um depois do outro.
  update public.settings
     set booking_min_notice_hours = p_min_notice,
         reschedule_deadline_hours = p_deadline,
         slot_step_minutes = p_step
   where id = 1;

  delete from public.availability_rules where id is not null;
  insert into public.availability_rules (weekday, start_time, end_time)
  select r.weekday, r.start_time, r.end_time
    from jsonb_to_recordset(p_rules) as r (weekday smallint, start_time time, end_time time);
end;
$$;

revoke execute on function public.save_availability(jsonb, integer, integer, integer)
  from public, anon, service_role;
grant execute on function public.save_availability(jsonb, integer, integer, integer)
  to authenticated;
