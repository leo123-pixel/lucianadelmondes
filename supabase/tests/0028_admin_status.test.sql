begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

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
grant execute on function pg_temp.tenta(text) to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a8', 'admin28@teste.local'),
  ('00000000-0000-0000-0000-0000000000b8', 'recepcao28@teste.local'),
  ('00000000-0000-0000-0000-0000000000c8', 'semperfil28@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a8', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000b8', 'Recepção', 'recepcao');

insert into public.appointment_types (id, name, slug, duration_minutes) values
  ('28000000-0000-0000-0000-000000000001', 'Tipo', 'tipo-t28', 30);
insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('28100000-0000-0000-0000-000000000001', 'Paciente Status', '+5567999992800', now(), 'v1');

-- Grava um agendamento de 30 min (fora de sessão) com o status e o início pedidos.
create function pg_temp.ag(sufixo text, p_status public.appointment_status, inicio timestamptz)
returns void language sql as $$
  insert into public.appointments (id, patient_id, type_id, starts_at, ends_at, status)
  values (('28200000-0000-0000-0000-0000000000' || sufixo)::uuid,
          '28100000-0000-0000-0000-000000000001', '28000000-0000-0000-0000-000000000001',
          inicio, inicio + interval '30 minutes', p_status);
$$;

-- Futuros: dias à frente; passados: dias atrás. Horários diferentes para não se sobreporem.
select pg_temp.ag('01', 'pendente', date_trunc('hour', now()) + interval '3 days');
select pg_temp.ag('02', 'pendente', date_trunc('hour', now()) + interval '3 days 1 hour');
select pg_temp.ag('03', 'confirmado', date_trunc('hour', now()) - interval '3 days');
select pg_temp.ag('04', 'realizado', date_trunc('hour', now()) - interval '3 days 1 hour');
select pg_temp.ag('05', 'faltou', date_trunc('hour', now()) - interval '3 days 2 hours');
select pg_temp.ag('06', 'cancelado', date_trunc('hour', now()) + interval '4 days');
select pg_temp.ag('07', 'confirmado', date_trunc('hour', now()) + interval '4 days 1 hour');
select pg_temp.ag('08', 'pendente', date_trunc('hour', now()) + interval '4 days 2 hours');
select pg_temp.ag('09', 'confirmado', date_trunc('hour', now()) - interval '5 days');
select pg_temp.ag('10', 'pendente', date_trunc('hour', now()) + interval '5 days');
select pg_temp.ag('11', 'confirmado', date_trunc('hour', now()) + interval '5 days 1 hour');
select pg_temp.ag('12', 'pendente', date_trunc('hour', now()) + interval '6 days');
select pg_temp.ag('13', 'pendente', date_trunc('hour', now()) + interval '7 days');
insert into public.booking_tokens (appointment_id, purpose, token_hash, expires_at) values
  ('28200000-0000-0000-0000-000000000012', 'cancel', 'c-t28', now() + interval '6 days'),
  ('28200000-0000-0000-0000-000000000012', 'reschedule', 'r-t28', now() + interval '6 days');

select set_config('teste.marco', (select coalesce(max(id), 0) from public.audit_log)::text, true);

create function pg_temp.rpc(sufixo text, de text, para text) returns text language sql as $$
  select public.change_appointment_status(('28200000-0000-0000-0000-0000000000' || sufixo)::uuid,
    de::public.appointment_status, para::public.appointment_status)::text;
$$;
grant execute on function pg_temp.rpc(text, text, text) to authenticated;

create function pg_temp.st(sufixo text) returns text language sql as $$
  select status::text from public.appointments
   where id = ('28200000-0000-0000-0000-0000000000' || sufixo)::uuid;
$$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a8","role":"authenticated"}', true);

-- As mudanças válidas passam pela RPC.
select set_config('teste.validas',
  pg_temp.rpc('01', 'pendente', 'confirmado') || ' '
  || pg_temp.rpc('02', 'pendente', 'cancelado') || ' '
  || pg_temp.rpc('03', 'confirmado', 'realizado') || ' '
  || pg_temp.rpc('04', 'realizado', 'faltou') || ' '
  || pg_temp.rpc('05', 'faltou', 'realizado') || ' '
  || pg_temp.rpc('09', 'confirmado', 'faltou') || ' '
  || pg_temp.rpc('07', 'confirmado', 'cancelado'), true);

-- Mudanças fora da lista, por update direto.
select set_config('teste.de_cancelado',
  pg_temp.tenta($$ update public.appointments set status = 'pendente'
    where id = '28200000-0000-0000-0000-000000000006' $$) || ','
  || pg_temp.tenta($$ update public.appointments set status = 'confirmado'
    where id = '28200000-0000-0000-0000-000000000006' $$) || ','
  || pg_temp.tenta($$ update public.appointments set status = 'pendente'
    where id = '28200000-0000-0000-0000-000000000003' $$) || ','
  || pg_temp.tenta($$ update public.appointments set status = 'realizado'
    where id = '28200000-0000-0000-0000-000000000008' $$), true);
select set_config('teste.antes_do_inicio',
  pg_temp.tenta($$ update public.appointments set status = 'realizado'
    where id = '28200000-0000-0000-0000-000000000011' $$) || ','
  || pg_temp.tenta($$ update public.appointments set status = 'faltou'
    where id = '28200000-0000-0000-0000-000000000011' $$), true);

-- Outra janela: o gravado já não é o esperado.
select set_config('teste.outra_janela', pg_temp.rpc('01', 'pendente', 'cancelado'), true);
-- Mudança inválida a partir do gravado, enviada como se fosse válida.
select set_config('teste.invalida', pg_temp.rpc('11', 'confirmado', 'realizado'), true);
select set_config('teste.inexistente', public.change_appointment_status(
  '28200000-0000-0000-0000-0000000000ff', 'pendente', 'confirmado')::text, true);

-- Envio duplo.
select set_config('teste.duplo',
  pg_temp.rpc('10', 'pendente', 'confirmado') || ' ' || pg_temp.rpc('10', 'pendente', 'confirmado'),
  true);

-- A recepção também muda status (equipe), e o cancelamento vence os links.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b8","role":"authenticated"}', true);
select set_config('teste.cancela', pg_temp.rpc('12', 'pendente', 'cancelado'), true);

-- Quem não é da equipe não vê nem muda.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000c8","role":"authenticated"}', true);
select set_config('teste.fora', pg_temp.rpc('08', 'pendente', 'confirmado'), true);
reset role;

set local role anon;
select set_config('teste.anon', pg_temp.tenta($$
  select public.change_appointment_status('28200000-0000-0000-0000-000000000008',
    'pendente', 'confirmado') $$), true);
reset role;

-- Service role: fora da regra.
set local role service_role;
select set_config('teste.service',
  pg_temp.tenta($$ update public.appointments set status = 'pendente'
    where id = '28200000-0000-0000-0000-000000000006' $$) || ','
  || pg_temp.tenta($$ update public.appointments set status = 'realizado'
    where id = '28200000-0000-0000-0000-000000000013' $$), true);
reset role;

-- C11/C13 (AL-02 AC 1 e 3): as mudanças válidas gravam.
select is(
  current_setting('teste.validas') || ' | ' || pg_temp.st('01') || ',' || pg_temp.st('02') || ','
  || pg_temp.st('03') || ',' || pg_temp.st('04') || ',' || pg_temp.st('05') || ','
  || pg_temp.st('09') || ',' || pg_temp.st('07'),
  '{"status": "ok"} {"status": "ok"} {"status": "ok"} {"status": "ok"} {"status": "ok"} '
  || '{"status": "ok"} {"status": "ok"} | confirmado,cancelado,realizado,faltou,realizado,faltou,cancelado',
  'change_appointment_status saves every valid change'
);

-- C19 (AL-02 AC 9).
select is(
  current_setting('teste.de_cancelado') || ' | ' || pg_temp.st('03') || ',' || pg_temp.st('08'),
  'recusado,recusado,recusado,recusado | realizado,pendente',
  'an authenticated update from cancelado is refused'
);

select is(
  current_setting('teste.antes_do_inicio') || ' | ' || pg_temp.st('11'),
  'recusado,recusado | confirmado',
  'an authenticated realizado before the start is refused'
);

select is(
  current_setting('teste.service') || ' | ' || pg_temp.st('06') || ',' || pg_temp.st('13'),
  '1,1 | pendente,realizado',
  'the service role is not limited by the transition rule'
);

-- C17 (AL-02 AC 7).
select is(
  current_setting('teste.outra_janela') || ' ' || current_setting('teste.invalida')
  || ' | ' || pg_temp.st('01') || ',' || pg_temp.st('11'),
  '{"atual": "confirmado", "status": "changed"} {"atual": "confirmado", "status": "changed"}'
  || ' | confirmado,confirmado',
  'change_appointment_status reports a status changed elsewhere'
);

select is(
  current_setting('teste.inexistente') || ' ' || current_setting('teste.fora')
  || ' ' || current_setting('teste.anon') || ' | ' || pg_temp.st('08'),
  '{"status": "not_found"} {"status": "not_found"} recusado | pendente',
  'change_appointment_status reports not_found outside the staff'
);

-- C48 (edge case do envio duplo).
select is(
  current_setting('teste.duplo') || ' | ' || pg_temp.st('10') || ' | '
  || (select count(*) from public.audit_log
       where id > current_setting('teste.marco')::bigint
         and entity = 'appointments' and entity_id = '28200000-0000-0000-0000-000000000010')::text,
  '{"status": "ok"} {"status": "same"} | confirmado | 1',
  'change_appointment_status twice records one change'
);

-- C20 (AL-02 AC 10).
select is(
  (select right(actor_id::text, 2) || ' ' || action || ' ' || diff::text
     from public.audit_log
    where id > current_setting('teste.marco')::bigint
      and entity = 'appointments' and entity_id = '28200000-0000-0000-0000-000000000001')
  || ' / '
  || (select right(actor_id::text, 2) || ' ' || (diff -> 'status')::text
        from public.audit_log
       where id > current_setting('teste.marco')::bigint
         and entity = 'appointments' and entity_id = '28200000-0000-0000-0000-000000000012'),
  'a8 update {"status": {"after": "confirmado", "before": "pendente"}, "columns": ["status"]}'
  || ' / b8 {"after": "cancelado", "before": "pendente"}',
  'a status change logs the actor and the status before and after'
);

-- Mudança que não é de status segue só com os nomes das colunas.
update public.appointments set source = 'teste-t28'
 where id = '28200000-0000-0000-0000-000000000007';
select is(
  (select diff::text from public.audit_log
    where id > current_setting('teste.marco')::bigint
      and entity = 'appointments' and entity_id = '28200000-0000-0000-0000-000000000007'
    order by id desc limit 1),
  '{"columns": ["source"]}',
  'a change without status keeps only the column names'
);

-- AL-02 AC 6: cancelado pela clínica, os links do paciente deixam de valer.
select is(
  current_setting('teste.cancela') || ' | '
  || (select count(*) from public.booking_tokens
       where appointment_id = '28200000-0000-0000-0000-000000000012' and used_at is not null)::text,
  '{"status": "ok"} | 2',
  'cancelling through change_appointment_status expires the patient links'
);

select * from finish();
rollback;
