-- E8: salvar a disponibilidade do painel numa só operação (AL-03 AC 5).
-- p_faixas: [{"weekday": 0..6 (0 = domingo), "start_time": "08:00", "end_time": "12:00"}, ...]
-- Valida tudo antes de gravar e recusa com check_violation: antecedência e prazo de 0 a 168 h,
-- intervalo de 15, 20, 30, 45 ou 60 min, fim depois do início e faixas do mesmo dia sem
-- sobreposição. Troca as regras (sem valid_from e valid_to) e atualiza settings; como é uma
-- função, tudo muda junto ou nada muda. security invoker: valem as políticas de admin.

create function public.save_availability(
  p_faixas jsonb,
  p_antecedencia integer,
  p_reagendar integer,
  p_intervalo integer
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'só o admin salva a disponibilidade' using errcode = 'insufficient_privilege';
  end if;

  if p_antecedencia is null or p_antecedencia not between 0 and 168
     or p_reagendar is null or p_reagendar not between 0 and 168 then
    raise exception 'antecedência e prazo vão de 0 a 168 horas' using errcode = 'check_violation';
  end if;

  if p_intervalo is null or p_intervalo not in (15, 20, 30, 45, 60) then
    raise exception 'intervalo fora de 15, 20, 30, 45 e 60 minutos' using errcode = 'check_violation';
  end if;

  if jsonb_typeof(coalesce(p_faixas, 'null'::jsonb)) <> 'array' then
    raise exception 'faixas precisam ser uma lista' using errcode = 'check_violation';
  end if;

  if exists (
    select 1
      from jsonb_array_elements(p_faixas) f
     where (f ->> 'weekday') is null or (f ->> 'weekday')::smallint not between 0 and 6
        or (f ->> 'start_time') is null or (f ->> 'end_time') is null
        or (f ->> 'end_time')::time <= (f ->> 'start_time')::time
  ) then
    raise exception 'faixa inválida' using errcode = 'check_violation';
  end if;

  if exists (
    with faixas as (
      select (f ->> 'weekday')::smallint as weekday, (f ->> 'start_time')::time as inicio,
             (f ->> 'end_time')::time as fim, n
        from jsonb_array_elements(p_faixas) with ordinality as x (f, n)
    )
    select 1
      from faixas a
      join faixas b on a.weekday = b.weekday and a.n < b.n
       and a.inicio < b.fim and b.inicio < a.fim
  ) then
    raise exception 'faixas do mesmo dia se sobrepõem' using errcode = 'check_violation';
  end if;

  delete from public.availability_rules where true;
  insert into public.availability_rules (weekday, start_time, end_time)
  select (f ->> 'weekday')::smallint, (f ->> 'start_time')::time, (f ->> 'end_time')::time
    from jsonb_array_elements(p_faixas) f;

  update public.settings
     set booking_min_notice_hours = p_antecedencia,
         reschedule_deadline_hours = p_reagendar,
         slot_step_minutes = p_intervalo
   where id = 1;
end;
$$;

revoke execute on function public.save_availability(jsonb, integer, integer, integer)
  from public, anon;
grant execute on function public.save_availability(jsonb, integer, integer, integer)
  to authenticated;
