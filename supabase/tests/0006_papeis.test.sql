begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

-- Usuários de teste: uma admin, uma recepção e um usuário logado sem perfil.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@teste.local'),
  ('00000000-0000-0000-0000-0000000000b1', 'recepcao@teste.local'),
  ('00000000-0000-0000-0000-0000000000c1', 'semperfil@teste.local');

insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a1', 'Admin Teste', 'admin'),
  ('00000000-0000-0000-0000-0000000000b1', 'Recepção Teste', 'recepcao');

-- C1 (DB-01 AC1): o enum tem só admin e recepcao, e profiles existe.
select ok(
  (select array_agg(e::text order by e) from unnest(enum_range(null::public.app_role)) e)
    = array['admin', 'recepcao']
  and to_regclass('public.profiles') is not null,
  'app_role has exactly admin and recepcao and profiles exists'
);

-- C2 (DB-01 AC2): sessão anônima.
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select ok(
  public.is_staff() = false and public.is_admin() = false,
  'anon is neither staff nor admin'
);
reset role;

-- C3 (DB-01 AC3): recepção.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}',
  true
);
select ok(
  public.is_staff() = true and public.is_admin() = false,
  'recepcao is staff and not admin'
);
reset role;

-- C4 (DB-01 AC4): admin.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',
  true
);
select ok(
  public.is_staff() = true and public.is_admin() = true,
  'admin is staff and admin'
);
reset role;

-- C5 (DB-01 AC5): usuário logado sem perfil.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}',
  true
);
select ok(
  public.is_staff() = false and public.is_admin() = false,
  'a user without profile is neither staff nor admin'
);
reset role;

-- C6 (DB-01 AC6): recepção lê só a própria linha e não altera profiles.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}',
  true
);
select set_config(
  'teste.perfis_vistos',
  (select string_agg(user_id::text, ',') from public.profiles),
  true
);
select throws_ok(
  $$ insert into public.profiles (user_id, full_name, role)
     values ('00000000-0000-0000-0000-0000000000c1', 'Intrusa', 'admin') $$,
  '42501',
  null,
  'recepcao cannot insert profiles'
);
update public.profiles set role = 'admin' where user_id = '00000000-0000-0000-0000-0000000000b1';
delete from public.profiles where user_id = '00000000-0000-0000-0000-0000000000a1';
reset role;

select ok(
  current_setting('teste.perfis_vistos') = '00000000-0000-0000-0000-0000000000b1'
  and (select role from public.profiles where user_id = '00000000-0000-0000-0000-0000000000b1') = 'recepcao'
  and exists (select 1 from public.profiles where user_id = '00000000-0000-0000-0000-0000000000a1')
  and not exists (select 1 from public.profiles where user_id = '00000000-0000-0000-0000-0000000000c1'),
  'recepcao reads only its own profile and cannot change profiles'
);

-- Admin lê todos os perfis (matriz: admin LIUD em profiles).
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}',
  true
);
select is((select count(*) from public.profiles)::int, 2, 'admin reads every profile');
reset role;

-- C51 (Edge case 2): perfil apagado deixa de ser equipe.
delete from public.profiles where user_id = '00000000-0000-0000-0000-0000000000b1';
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b1","role":"authenticated"}',
  true
);
select ok(public.is_staff() = false, 'a deleted profile is no longer staff');
reset role;

select * from finish();
rollback;
