begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

-- Executa um comando e devolve quantas linhas ele afetou, ou 'recusado' quando o banco o
-- rejeita (check, permissão ou política).
create function pg_temp.tenta(sql text) returns text
language plpgsql as $$
declare
  n bigint;
begin
  execute sql;
  get diagnostics n = row_count;
  return n::text;
exception
  when check_violation or insufficient_privilege then
    return 'recusado';
end;
$$;
grant execute on function pg_temp.tenta(text) to authenticated;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a3', 'admin30@teste.local'),
  ('00000000-0000-0000-0000-0000000000b3', 'recepcao30@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a3', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000b3', 'Recepção', 'recepcao');

insert into public.appointment_types (id, name, slug, duration_minutes) values
  ('30000000-0000-0000-0000-000000000001', 'Tipo', 'tipo-t30', 30);
insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('30100000-0000-0000-0000-000000000001', 'Paciente Início', '+5567999993000', now(), 'v1');

create function pg_temp.ag(sufixo text, p_status public.appointment_status, inicio timestamptz)
returns void language sql as $$
  insert into public.appointments (id, patient_id, type_id, starts_at, ends_at, status)
  values (('30200000-0000-0000-0000-0000000000' || sufixo)::uuid,
          '30100000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001',
          inicio, inicio + interval '30 minutes', p_status);
$$;

-- 01 e 02: confirmados 9 dias à frente; 03: confirmado no passado.
select pg_temp.ag('01', 'confirmado', date_trunc('hour', now()) + interval '9 days');
select pg_temp.ag('02', 'confirmado', date_trunc('hour', now()) + interval '9 days 1 hour');
select pg_temp.ag('03', 'confirmado', date_trunc('hour', now()) - interval '9 days');

create function pg_temp.st(sufixo text) returns text language sql as $$
  select status::text || '@' || case when starts_at > now() then 'futuro' else 'passado' end
    from public.appointments
   where id = ('30200000-0000-0000-0000-0000000000' || sufixo)::uuid;
$$;

set local role authenticated;

-- A recepção tenta marcar realizado e faltou trazendo o início para o passado no mesmo UPDATE.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b3","role":"authenticated"}', true);
select set_config('teste.recepcao',
  pg_temp.tenta($$ update public.appointments
     set status = 'realizado', starts_at = now() - interval '2 hours',
         ends_at = now() - interval '90 minutes'
   where id = '30200000-0000-0000-0000-000000000001' $$) || ','
  || pg_temp.tenta($$ update public.appointments
     set status = 'faltou', starts_at = now() - interval '4 hours',
         ends_at = now() - interval '210 minutes'
   where id = '30200000-0000-0000-0000-000000000002' $$), true);

-- O admin também, e o caminho inverso (início do passado para o futuro).
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a3","role":"authenticated"}', true);
select set_config('teste.admin',
  pg_temp.tenta($$ update public.appointments
     set status = 'faltou', starts_at = now() - interval '6 hours',
         ends_at = now() - interval '330 minutes'
   where id = '30200000-0000-0000-0000-000000000001' $$) || ','
  || pg_temp.tenta($$ update public.appointments
     set status = 'realizado', starts_at = now() + interval '10 days',
         ends_at = now() + interval '10 days 30 minutes'
   where id = '30200000-0000-0000-0000-000000000003' $$), true);

-- Um agendamento que já começou e segue no passado continua podendo virar realizado.
select set_config('teste.passado',
  pg_temp.tenta($$ update public.appointments set status = 'realizado'
   where id = '30200000-0000-0000-0000-000000000003' $$), true);
reset role;

-- C12 (AL-02 AC 2): mover o início para o passado no mesmo UPDATE não libera realizado/faltou.
select is(
  current_setting('teste.recepcao') || ' | ' || pg_temp.st('01') || ',' || pg_temp.st('02'),
  'recusado,recusado | confirmado@futuro,confirmado@futuro',
  'realizado or faltou with the start moved into the past in the same update is refused'
);

select is(
  current_setting('teste.admin') || ' | ' || pg_temp.st('01') || ',' || pg_temp.st('03'),
  'recusado,recusado | confirmado@futuro,realizado@passado',
  'realizado or faltou is refused when either the old or the new start is in the future'
);

select is(
  current_setting('teste.passado'),
  '1',
  'realizado after the start still saves'
);

select * from finish();
rollback;
