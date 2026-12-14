begin;
create extension if not exists pgtap with schema extensions;

select plan(2);

-- Tenta um insert e devolve 'aceito' ou 'recusado' (violação de check).
create function pg_temp.tenta(sql text) returns text
language plpgsql as $$
begin
  execute sql;
  return 'aceito';
exception when check_violation then
  return 'recusado';
end;
$$;

-- C31 (DB-05 AC5): bloqueio e regra que terminam antes ou no início são recusados.
select is(
  pg_temp.tenta($$ insert into public.blocks (starts_at, ends_at)
                   values ('2027-01-04 12:00-04', '2027-01-04 12:00-04') $$)
  || ',' || pg_temp.tenta($$ insert into public.blocks (starts_at, ends_at)
                   values ('2027-01-04 12:00-04', '2027-01-04 11:00-04') $$)
  || ',' || pg_temp.tenta($$ insert into public.availability_rules (weekday, start_time, end_time)
                   values (1, '08:00', '08:00') $$)
  || ',' || pg_temp.tenta($$ insert into public.availability_rules (weekday, start_time, end_time)
                   values (1, '12:00', '08:00') $$)
  || ',' || pg_temp.tenta($$ insert into public.blocks (starts_at, ends_at)
                   values ('2027-01-04 12:00-04', '2027-01-04 13:00-04') $$)
  || ',' || pg_temp.tenta($$ insert into public.availability_rules (weekday, start_time, end_time)
                   values (1, '08:00', '12:00') $$),
  'recusado,recusado,recusado,recusado,aceito,aceito',
  'block or rule ending at or before its start is rejected'
);

-- C32 (DB-05 AC6): dia da semana fora de 0 a 6 é recusado; 0 e 6 passam.
select is(
  pg_temp.tenta($$ insert into public.availability_rules (weekday, start_time, end_time)
                   values (7, '08:00', '12:00') $$)
  || ',' || pg_temp.tenta($$ insert into public.availability_rules (weekday, start_time, end_time)
                   values (-1, '08:00', '12:00') $$)
  || ',' || pg_temp.tenta($$ insert into public.availability_rules (weekday, start_time, end_time)
                   values (0, '08:00', '12:00') $$)
  || ',' || pg_temp.tenta($$ insert into public.availability_rules (weekday, start_time, end_time)
                   values (6, '08:00', '12:00') $$),
  'recusado,recusado,aceito,aceito',
  'availability rule with weekday outside 0 to 6 is rejected'
);

select * from finish();
rollback;
