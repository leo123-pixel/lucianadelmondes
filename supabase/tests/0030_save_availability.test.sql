begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000030a0', 'admin30@teste.local'),
  ('00000000-0000-0000-0000-0000000030b0', 'recepcao30@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000030a0', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000030b0', 'Recepção', 'recepcao');

-- Tudo o que a gravação muda, numa linha só.
create function pg_temp.estado() returns text
language sql security definer as $$
  select coalesce((select string_agg(weekday || ' ' || start_time || '-' || end_time, ', '
                                     order by weekday, start_time)
                     from public.availability_rules), 'sem faixas')
         || ' | ' || booking_min_notice_hours || ' ' || reschedule_deadline_hours
         || ' ' || slot_step_minutes
    from public.settings where id = 1;
$$;
create function pg_temp.salva(p_rules jsonb, a integer, b integer, c integer) returns text
language plpgsql as $$
begin
  perform public.save_availability(p_rules, a, b, c);
  return 'ok';
exception
  when insufficient_privilege then return 'sem permissão';
  when check_violation then return 'inválida';
end;
$$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000030a0","role":"authenticated"}', true);
select is(
  pg_temp.salva('[{"weekday":2,"start_time":"13:00","end_time":"17:30"},
                  {"weekday":2,"start_time":"09:00","end_time":"12:00"},
                  {"weekday":0,"start_time":"08:00","end_time":"10:00"}]', 6, 48, 45)
  || ' ' || pg_temp.estado(),
  'ok 0 08:00:00-10:00:00, 2 09:00:00-12:00:00, 2 13:00:00-17:30:00 | 6 48 45',
  'save_availability replaces rules and settings together'
);

select is(
  pg_temp.salva('[{"weekday":1,"start_time":"08:00","end_time":"12:00"},
                  {"weekday":3,"start_time":"12:00","end_time":"08:00"}]', 1, 1, 15)
  || ' ' || pg_temp.estado(),
  'inválida 0 08:00:00-10:00:00, 2 09:00:00-12:00:00, 2 13:00:00-17:30:00 | 6 48 45',
  'save_availability changes nothing when one range is invalid'
);

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000030b0","role":"authenticated"}', true);
select set_config('teste.recepcao', pg_temp.salva('[]', 1, 1, 15), true);
reset role;
select is(
  current_setting('teste.recepcao')
  || ' ' || has_function_privilege('anon',
       'public.save_availability(jsonb, integer, integer, integer)', 'EXECUTE')
  || ' ' || pg_temp.estado(),
  'sem permissão false 0 08:00:00-10:00:00, 2 09:00:00-12:00:00, 2 13:00:00-17:30:00 | 6 48 45',
  'save_availability is refused for the reception and the visitor'
);

select * from finish();
rollback;
