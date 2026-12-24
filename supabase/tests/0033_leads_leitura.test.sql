begin;
create extension if not exists pgtap with schema extensions;

select plan(2);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000033a0', 'recepcao33@teste.local'),
  ('00000000-0000-0000-0000-0000000033b0', 'semperfil33@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000033a0', 'Recepção', 'recepcao');
insert into public.leads (name, whatsapp, source, consent_at, consent_version) values
  ('Lead 33', '67990000033', 'vitrine', now(), 'teste');

-- Quantos leads a sessão atual lê, ou 'negado' sem o privilégio de leitura.
create function pg_temp.le() returns text
language plpgsql as $$
declare
  n integer;
begin
  select count(*) into n from public.leads;
  return n::text;
exception when insufficient_privilege then
  return 'negado';
end;
$$;

-- E9 C43 (VL-04 AC8): só a equipe lê os leads.
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select set_config('teste.anon', pg_temp.le(), true);

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000033b0","role":"authenticated"}', true);
select is(
  current_setting('teste.anon') || ', ' || pg_temp.le(),
  'negado, 0',
  'leads: anon e conta sem perfil não leem nada'
);

-- O mesmo lead existe e a equipe o lê: o zero acima não é uma tabela vazia.
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000033a0","role":"authenticated"}', true);
select is(
  (select count(*)::int from public.leads where whatsapp = '67990000033'),
  1,
  'leads: a equipe lê'
);

select * from finish();
rollback;
