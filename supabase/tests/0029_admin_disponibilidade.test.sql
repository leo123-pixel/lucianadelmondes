begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

-- Executa um comando e devolve 'salvo', ou 'recusado' quando o banco o rejeita.
create function pg_temp.tenta(sql text) returns text
language plpgsql as $$
begin
  execute sql;
  return 'salvo';
exception
  when check_violation or insufficient_privilege then
    return 'recusado';
end;
$$;
grant execute on function pg_temp.tenta(text) to anon, authenticated, service_role;

-- Regras e settings gravados, em texto, para comparar antes e depois.
create function pg_temp.regras() returns text language sql as $$
  select coalesce(string_agg(weekday || ' ' || to_char(start_time, 'HH24:MI') || '-'
                             || to_char(end_time, 'HH24:MI')
                             || case when valid_from is null and valid_to is null then '' else ' prazo' end,
                             ', ' order by weekday, start_time), '-')
    from public.availability_rules;
$$;
create function pg_temp.regras_settings() returns text language sql as $$
  select pg_temp.regras() || ' | ' || booking_min_notice_hours || ',' || reschedule_deadline_hours
         || ',' || slot_step_minutes
    from public.settings where id = 1;
$$;
grant execute on function pg_temp.regras() to authenticated;
grant execute on function pg_temp.regras_settings() to authenticated;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a7', 'admin29@teste.local'),
  ('00000000-0000-0000-0000-0000000000b7', 'recepcao29@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a7', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000b7', 'Recepção', 'recepcao');

-- Ponto de partida conhecido: o seed (seg a sex, 08:00-12:00 e 13:30-18:00) e uma regra com
-- prazo, que também precisa sumir.
insert into public.availability_rules (weekday, start_time, end_time, valid_from, valid_to)
  values (6, '09:00', '11:00', '2027-01-01', '2027-02-01');
update public.settings set booking_min_notice_hours = 12, reschedule_deadline_hours = 24,
  slot_step_minutes = 30 where id = 1;
select set_config('teste.antes', pg_temp.regras_settings(), true);

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a7","role":"authenticated"}', true);

-- Valores inválidos, um de cada vez, com faixas válidas junto.
select set_config('teste.invalidos',
  pg_temp.tenta($$ select public.save_availability('[{"weekday": 2, "start_time": "08:00", "end_time": "12:00"}]', 169, 24, 30) $$)
  || ',' || pg_temp.tenta($$ select public.save_availability('[{"weekday": 2, "start_time": "08:00", "end_time": "12:00"}]', -1, 24, 30) $$)
  || ',' || pg_temp.tenta($$ select public.save_availability('[{"weekday": 2, "start_time": "08:00", "end_time": "12:00"}]', 12, 169, 30) $$)
  || ',' || pg_temp.tenta($$ select public.save_availability('[{"weekday": 2, "start_time": "08:00", "end_time": "12:00"}]', 12, 24, 25) $$)
  || ',' || pg_temp.tenta($$ select public.save_availability('[{"weekday": 2, "start_time": "12:00", "end_time": "12:00"}]', 12, 24, 30) $$)
  || ',' || pg_temp.tenta($$ select public.save_availability('[{"weekday": 2, "start_time": "12:00", "end_time": "08:00"}]', 12, 24, 30) $$)
  || ',' || pg_temp.tenta($$ select public.save_availability('[{"weekday": 7, "start_time": "08:00", "end_time": "12:00"}]', 12, 24, 30) $$),
  true);
select set_config('teste.depois_invalidos', pg_temp.regras_settings(), true);

select set_config('teste.sobrepostas',
  pg_temp.tenta($$ select public.save_availability('[
    {"weekday": 2, "start_time": "08:00", "end_time": "12:00"},
    {"weekday": 2, "start_time": "11:30", "end_time": "14:00"}]', 12, 24, 30) $$)
  || ',' || pg_temp.tenta($$ select public.save_availability('[
    {"weekday": 3, "start_time": "08:00", "end_time": "18:00"},
    {"weekday": 3, "start_time": "09:00", "end_time": "10:00"}]', 12, 24, 30) $$), true);
select set_config('teste.depois_sobrepostas', pg_temp.regras_settings(), true);

-- A recepção não salva.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b7","role":"authenticated"}', true);
select set_config('teste.recepcao', pg_temp.tenta($$ select public.save_availability(
  '[{"weekday": 2, "start_time": "08:00", "end_time": "12:00"}]', 1, 2, 15) $$), true);
select set_config('teste.depois_recepcao', pg_temp.regras_settings(), true);

-- O admin salva: terça com duas faixas encostadas (sem sobreposição), sábado, e o domingo
-- da semana (0) com uma faixa; segunda a sexta somem.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a7","role":"authenticated"}', true);
select set_config('teste.salva', pg_temp.tenta($$ select public.save_availability('[
  {"weekday": 2, "start_time": "13:00", "end_time": "17:00"},
  {"weekday": 2, "start_time": "08:00", "end_time": "13:00"},
  {"weekday": 6, "start_time": "08:00", "end_time": "12:00"},
  {"weekday": 0, "start_time": "09:00", "end_time": "10:00"}]', 0, 168, 45) $$), true);
select set_config('teste.depois_salva', pg_temp.regras_settings(), true);
select set_config('teste.vazio', pg_temp.tenta($$ select public.save_availability('[]', 6, 6, 60) $$), true);
select set_config('teste.depois_vazio', pg_temp.regras_settings(), true);
reset role;

set local role anon;
select set_config('teste.anon', pg_temp.tenta($$ select public.save_availability('[]', 6, 6, 60) $$), true);
reset role;

-- C25 (AL-03 AC 5) e AC 12.
select is(
  current_setting('teste.salva') || ' | ' || current_setting('teste.depois_salva')
  || ' || ' || current_setting('teste.vazio') || ' | ' || current_setting('teste.depois_vazio'),
  'salvo | 0 09:00-10:00, 2 08:00-13:00, 2 13:00-17:00, 6 08:00-12:00 | 0,168,45'
  || ' || salvo | - | 6,6,60',
  'save_availability replaces the rules and the settings'
);

-- C25 (tudo ou nada).
select is(
  current_setting('teste.invalidos') || ' | ' || current_setting('teste.depois_invalidos'),
  'recusado,recusado,recusado,recusado,recusado,recusado,recusado | '
  || current_setting('teste.antes'),
  'save_availability changes nothing when a value is invalid'
);

-- C29 (AL-03 AC 9).
select is(
  current_setting('teste.sobrepostas') || ' | ' || current_setting('teste.depois_sobrepostas'),
  'recusado,recusado | ' || current_setting('teste.antes'),
  'save_availability refuses overlapping ranges'
);

select is(
  current_setting('teste.recepcao') || ' | ' || current_setting('teste.depois_recepcao')
  || ' | ' || current_setting('teste.anon'),
  'recusado | ' || current_setting('teste.antes') || ' | recusado',
  'save_availability is only for the admin'
);

-- O ponto de partida tinha as faixas do seed e a regra com prazo.
select ok(
  current_setting('teste.antes') like '1 08:00-12:00, 1 13:30-18:00, %6 09:00-11:00 prazo | 12,24,30',
  'the starting rules include the seed and a rule with dates'
);

select * from finish();
rollback;
