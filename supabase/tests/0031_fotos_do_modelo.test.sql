begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000031a0', 'admin31@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000031a0', 'Admin', 'admin');
insert into public.hearing_aid_models (id, name, slug, summary) values
  ('31000000-0000-0000-0000-000000000001', 'Modelo 31', 'modelo-31', 'Resumo'),
  ('31000000-0000-0000-0000-000000000002', 'Outro 31', 'outro-31', 'Resumo');

create function pg_temp.tenta(p_sql text) returns text
language plpgsql as $$
declare
  n integer;
begin
  execute p_sql;
  get diagnostics n = row_count;
  return 'ok ' || n;
exception when check_violation then
  return 'recusado';
end;
$$;
create function pg_temp.foto(n integer) returns text
language sql as $$
  select pg_temp.tenta(format(
    'insert into public.hearing_aid_media (model_id, storage_path, alt)
     values (%L, %L, %L)', '31000000-0000-0000-0000-000000000001', 'media/' || n, 'Foto'));
$$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000031a0","role":"authenticated"}', true);

select is(
  pg_temp.tenta($$ update public.hearing_aid_models set is_active = true
                    where slug = 'modelo-31' $$)
  || ', ' || pg_temp.tenta($$ insert into public.hearing_aid_models (name, slug, summary, is_active)
                              values ('Novo 31', 'novo-31', 'Resumo', true) $$)
  || ', ' || pg_temp.foto(1)
  || ', ' || pg_temp.tenta($$ update public.hearing_aid_models set is_active = true
                              where slug = 'modelo-31' $$),
  'recusado, recusado, ok 1, ok 1',
  'fotos: modelo sem foto não ativa'
);

select is(
  pg_temp.tenta($$ delete from public.hearing_aid_media where storage_path = 'media/1' $$)
  || ', ' || pg_temp.foto(2)
  || ', ' || pg_temp.tenta($$ delete from public.hearing_aid_media
                              where model_id = '31000000-0000-0000-0000-000000000001' $$)
  || ', ' || pg_temp.tenta($$ delete from public.hearing_aid_media where storage_path = 'media/1' $$)
  || ', ' || pg_temp.tenta($$ update public.hearing_aid_models set is_active = false
                              where slug = 'modelo-31' $$)
  || ', ' || pg_temp.tenta($$ delete from public.hearing_aid_media where storage_path = 'media/2' $$),
  'recusado, ok 1, recusado, ok 1, ok 1, ok 1',
  'fotos: a última foto de um modelo ativo não sai'
);

select is(
  (select string_agg(pg_temp.foto(n), ', ' order by n) from generate_series(1, 9) n),
  'ok 1, ok 1, ok 1, ok 1, ok 1, ok 1, ok 1, ok 1, recusado',
  'fotos: a nona foto é recusada'
);

select is(
  pg_temp.tenta($$ update public.hearing_aid_media set alt = 'Nova' where storage_path = 'media/1' $$)
  || ', ' || pg_temp.tenta($$ update public.hearing_aid_media
                              set model_id = '31000000-0000-0000-0000-000000000002'
                              where storage_path = 'media/1' $$)
  || ', ' || pg_temp.tenta($$ delete from public.hearing_aid_models where slug = 'modelo-31' $$),
  'ok 1, recusado, ok 1',
  'fotos: a descrição muda, a foto não troca de modelo e a cascata não é barrada'
);

reset role;
select * from finish();
rollback;
