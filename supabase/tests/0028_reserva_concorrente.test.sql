begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

-- A corrida em si só se prova com duas conexões (e2e/agenda-db.spec.ts). Aqui, numa
-- transação só, prova-se que cada função toma a trava da agenda (AD-046, RC-01, RC-02).

-- A trava da agenda está com este processo? A chave de 64 bits aparece em pg_locks partida
-- em classid (32 bits altos) e objid (32 bits baixos), com objsubid 1.
create function pg_temp.com_trava() returns boolean language sql as $$
  select exists (
    select 1 from pg_locks l, (select hashtextextended('agenda:horarios', 0) as k) c
     where l.locktype = 'advisory'
       and l.pid = pg_backend_pid()
       and l.granted
       and l.objsubid = 1
       and l.classid = ((c.k >> 32) & 4294967295)::oid
       and l.objid = (c.k & 4294967295)::oid
  )
$$;

-- Executa p_sql, diz se a trava ficou com este processo e desfaz tudo (a trava inclusive),
-- para a próxima chamada começar sem ela.
create function pg_temp.trava_depois(p_sql text) returns boolean language plpgsql as $$
declare
  v_com_trava boolean;
begin
  begin
    execute p_sql;
    v_com_trava := pg_temp.com_trava();
    raise exception using errcode = 'P0099', message = 'desfaz';
  exception
    when sqlstate 'P0099' then null;
  end;
  return v_com_trava;
end;
$$;

-- C2 (RC-01, AC 2)
select ok(
  not pg_temp.com_trava()
  and pg_temp.trava_depois($sql$
    select public.book_appointment(
      (select id from public.appointment_types where slug = 'avaliacao-auditiva'),
      'presencial', '2031-06-02 13:00Z', 'Paciente Trava', '67999280001',
      'trava@teste.local', now(), 'v-teste', null, 'agendar', '{}'::jsonb,
      'r-trava-28', 'c-trava-28')
  $sql$)
  and not pg_temp.com_trava(),
  'book_appointment holds the agenda lock'
);

-- C4 (RC-02, AC 4): com um token que não existe a função só lê o token e devolve
-- 'invalid'; a trava já estar com o processo prova que vem antes dessa leitura.
select ok(
  pg_temp.trava_depois($sql$
    select public.reschedule_appointment('token-inexistente-28', '2031-06-03 13:00Z',
      'r-trava-28b', 'c-trava-28b')
  $sql$),
  'reschedule_appointment holds the agenda lock'
);

-- C2 e C4, a ordem (achado F2 do Verifier): no código das funções, a trava vem antes da
-- trava por WhatsApp, de gravar paciente ou agendamento e de ler o token.
create function pg_temp.antes(p_funcao text, p_primeiro text, p_depois text[]) returns boolean
language sql as $$
  select position(p_primeiro in p.prosrc) > 0
     and bool_and(position(d in p.prosrc) > position(p_primeiro in p.prosrc))
    from pg_proc p, unnest(p_depois) d
   where p.oid = ('public.' || p_funcao)::regproc
   group by p.prosrc
$$;

select ok(
  pg_temp.antes('book_appointment', 'agenda:horarios',
    array['patient:', 'from public.appointment_types', 'insert into public.patients',
          'update public.patients', 'insert into public.appointments']),
  'book_appointment takes the agenda lock before any read or write'
);

select ok(
  pg_temp.antes('reschedule_appointment', 'agenda:horarios',
    array['from public.booking_tokens', 'from public.appointments', 'update public.appointments']),
  'reschedule_appointment takes the agenda lock before reading the token'
);

-- A trava não muda o resultado: um horário livre grava, o mesmo horário de novo é 'taken'.
select is(
  public.book_appointment(
    (select id from public.appointment_types where slug = 'avaliacao-auditiva'),
    'presencial', '2031-06-04 13:00Z', 'Paciente Trava', '67999280002',
    'trava2@teste.local', now(), 'v-teste', null, 'agendar', '{}'::jsonb,
    'r-trava-28c', 'c-trava-28c') ->> 'status',
  'ok',
  'book_appointment still saves a free time under the lock'
);

select is(
  public.book_appointment(
    (select id from public.appointment_types where slug = 'avaliacao-auditiva'),
    'presencial', '2031-06-04 13:30Z', 'Paciente Trava', '67999280003',
    'trava3@teste.local', now(), 'v-teste', null, 'agendar', '{}'::jsonb,
    'r-trava-28d', 'c-trava-28d') ->> 'status',
  'taken',
  'book_appointment still answers taken for an overlapping time under the lock'
);

select * from finish();
rollback;
