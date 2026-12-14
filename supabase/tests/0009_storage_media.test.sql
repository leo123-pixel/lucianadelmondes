begin;
create extension if not exists pgtap with schema extensions;

select plan(2);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a4', 'admin4@teste.local'),
  ('00000000-0000-0000-0000-0000000000b4', 'recepcao4@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a4', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000b4', 'Recepção', 'recepcao');

-- Tenta enviar um arquivo ao bucket media com o papel e a sessão dados; devolve o resultado.
create function pg_temp.tenta_enviar(papel text, sub text, nome text) returns text
language plpgsql as $$
begin
  execute format('set local role %I', papel);
  perform set_config(
    'request.jwt.claims',
    coalesce(json_build_object('sub', sub, 'role', papel)::text, '{"role":"anon"}'),
    true
  );
  insert into storage.objects (bucket_id, name) values ('media', nome);
  reset role;
  return 'aceito';
exception when insufficient_privilege then
  reset role;
  return 'recusado';
end;
$$;

select is(
  pg_temp.tenta_enviar('anon', null, 'anon.webp')
  || ',' || pg_temp.tenta_enviar('authenticated', '00000000-0000-0000-0000-0000000000b4', 'recepcao.webp')
  || ',' || pg_temp.tenta_enviar('authenticated', '00000000-0000-0000-0000-0000000000a4', 'admin.webp'),
  'recusado,recusado,aceito',
  'anon recepcao and admin upload results'
);

-- C24 (DB-04 AC1 e AC6): o bucket existe, é público, e só o envio do admin ficou.
select ok(
  exists (select 1 from storage.buckets where id = 'media' and public)
  and (select array_agg(name order by name) from storage.objects where bucket_id = 'media')
    = array['admin.webp'],
  'the public media bucket exists and only admin uploads to it'
);

select * from finish();
rollback;
