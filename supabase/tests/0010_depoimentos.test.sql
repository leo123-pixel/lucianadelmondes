begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000b5', 'recepcao5@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000b5', 'Recepção', 'recepcao');

-- C37 (DB-06 AC1): sem autorização marcada, com autorização falsa ou sem data, recusa.
do $$
declare
  resultados text := '';
begin
  begin
    insert into public.testimonials (first_name, city, text, authorization_date)
    values ('Ana', 'Campo Grande', 'Texto.', current_date);
    resultados := resultados || 'aceito,';
  exception when not_null_violation or check_violation then
    resultados := resultados || 'recusado,';
  end;
  begin
    insert into public.testimonials (first_name, city, text, authorization_on_file, authorization_date)
    values ('Ana', 'Campo Grande', 'Texto.', false, current_date);
    resultados := resultados || 'aceito,';
  exception when not_null_violation or check_violation then
    resultados := resultados || 'recusado,';
  end;
  begin
    insert into public.testimonials (first_name, city, text, authorization_on_file)
    values ('Ana', 'Campo Grande', 'Texto.', true);
    resultados := resultados || 'aceito';
  exception when not_null_violation or check_violation then
    resultados := resultados || 'recusado';
  end;
  perform set_config('teste.autorizacao', resultados, true);
end;
$$;
select is(
  current_setting('teste.autorizacao'),
  'recusado,recusado,recusado',
  'testimonial without authorization is rejected'
);

insert into public.testimonials (first_name, city, text, authorization_on_file, authorization_date, is_visible)
values
  ('Maria', 'Campo Grande', 'Visível.', true, current_date, true),
  ('José', 'Dourados', 'Oculto.', true, current_date, false);

-- C38 (DB-06 AC2): o anônimo lê só o visível.
set local role anon;
select is(
  (select string_agg(first_name, ',') from public.testimonials),
  'Maria',
  'anon reads only visible testimonials'
);
reset role;

-- C39 (DB-06 AC3): recepção lê todos e não altera.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b5","role":"authenticated"}',
  true
);
select set_config('teste.recepcao_le', (select count(*) from public.testimonials)::text, true);
update public.testimonials set is_visible = true where first_name = 'José';
delete from public.testimonials where first_name = 'Maria';
reset role;
select ok(
  current_setting('teste.recepcao_le') = '2'
  and (select is_visible from public.testimonials where first_name = 'José') = false
  and exists (select 1 from public.testimonials where first_name = 'Maria'),
  'recepcao reads testimonials and cannot change them'
);

select * from finish();
rollback;
