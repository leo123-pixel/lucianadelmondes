begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000029a0', 'admin29@teste.local'),
  ('00000000-0000-0000-0000-0000000029b0', 'recepcao29@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000029a0', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000029b0', 'Recepção', 'recepcao');
insert into public.appointment_types (id, name, slug, duration_minutes) values
  ('29000000-0000-0000-0000-000000000001', 'Tipo', 'tipo-t29', 30);
insert into public.patients (id, name, whatsapp, consent_at, consent_version) values
  ('29000000-0000-0000-0000-000000000002', 'Paciente Sigilo', '67999990029', now(), 'v1');
-- Um no passado e um no futuro; o status de partida é posto fora de sessão.
insert into public.appointments (id, patient_id, type_id, starts_at, ends_at) values
  ('29000000-0000-0000-0000-00000000000a', '29000000-0000-0000-0000-000000000002',
   '29000000-0000-0000-0000-000000000001', '2020-06-01 09:00-04', '2020-06-01 09:30-04'),
  ('29000000-0000-0000-0000-00000000000f', '29000000-0000-0000-0000-000000000002',
   '29000000-0000-0000-0000-000000000001', '2099-06-01 09:00-04', '2099-06-01 09:30-04');

-- Tenta uma mudança com o papel dado, a partir do status dado, e devolve ok ou recusado.
create function pg_temp.muda(p_id uuid, p_de text, p_para text, p_papel text) returns text
language plpgsql as $$
declare
  r text;
begin
  update public.appointments set status = p_de::public.appointment_status where id = p_id;
  execute format('set local role %I', p_papel);
  begin
    update public.appointments set status = p_para::public.appointment_status where id = p_id;
    r := case when found then 'ok' else 'nada' end;
  exception when check_violation then
    r := 'recusado';
  end;
  reset role;
  return r;
end;
$$;

-- Todas as 20 mudanças entre status diferentes, num atendimento que já começou.
create function pg_temp.validas(p_id uuid, p_papel text) returns text
language sql as $$
  select string_agg(de || '>' || para, ' ' order by de, para)
    from (
      select d::text as de, p::text as para
        from unnest(enum_range(null::public.appointment_status)) d,
             unnest(enum_range(null::public.appointment_status)) p
       where d <> p
       offset 0
    ) pares
   where pg_temp.muda(p_id, de, para, p_papel) = 'ok';
$$;

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000029a0","role":"authenticated"}', true);
select is(
  pg_temp.validas('29000000-0000-0000-0000-00000000000a', 'authenticated'),
  'confirmado>cancelado confirmado>faltou confirmado>realizado faltou>realizado '
  || 'pendente>cancelado pendente>confirmado realizado>faltou',
  'every status change outside the list is refused for the team'
);

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000029b0","role":"authenticated"}', true);
select is(
  pg_temp.validas('29000000-0000-0000-0000-00000000000f', 'authenticated'),
  'confirmado>cancelado pendente>cancelado pendente>confirmado',
  'realizado and faltou are refused before the start'
);

select is(
  pg_temp.muda('29000000-0000-0000-0000-00000000000f', 'realizado', 'cancelado', 'service_role')
  || ',' || pg_temp.muda('29000000-0000-0000-0000-00000000000f', 'cancelado', 'faltou', 'service_role'),
  'ok,ok',
  'the service role is not held by the status rule'
);

-- O registro: quem, de qual status para qual, e nenhum outro valor.
update public.appointments set status = 'pendente' where id = '29000000-0000-0000-0000-00000000000f';
select set_config('teste.marco', (select max(id) from public.audit_log)::text, true);
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000029a0","role":"authenticated"}', true);
update public.appointments set status = 'confirmado' where id = '29000000-0000-0000-0000-00000000000f';
update public.appointments set source = 'origem-sigilo' where id = '29000000-0000-0000-0000-00000000000f';
reset role;

select is(
  (select actor_id::text || ' ' || entity_id || ' ' || diff::text from public.audit_log
    where id > current_setting('teste.marco')::bigint order by id limit 1),
  '00000000-0000-0000-0000-0000000029a0 29000000-0000-0000-0000-00000000000f '
  || '{"status": {"after": "confirmado", "before": "pendente"}, "columns": ["status"]}',
  'a status change records who the old and the new status'
);
select is(
  (select diff::text from public.audit_log
    where id > current_setting('teste.marco')::bigint order by id desc limit 1),
  '{"columns": ["source"]}',
  'a change of another field records no value'
);

select * from finish();
rollback;
