begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

-- Roda de novo o SQL aplicado da migration. Tudo é desfeito no fim.
create function pg_temp.reaplica() returns void
language plpgsql as $$
declare
  comando text;
begin
  for comando in
    select unnest(statements) from supabase_migrations.schema_migrations where version = '0035'
  loop
    execute comando;
  end loop;
end;
$$;

create function pg_temp.enderecos() returns text
language sql as $$ select email || ' | ' || notification_email from public.settings $$;

-- C1 (DO-01): a linha com o domínio trocado recebe o certo nas duas colunas.
update public.settings
   set email = 'contato@plenitudecentroauditivo.com.br',
       notification_email = 'contato@plenitudecentroauditivo.com.br';
select pg_temp.reaplica();

select is(
  pg_temp.enderecos(),
  'contato@centroauditivoplenitude.com.br | contato@centroauditivoplenitude.com.br',
  'migration replaces the old clinic address in both columns'
);

-- C2 (DO-02): cada coluna por si; um valor ajustado à mão fica como está.
update public.settings
   set email = 'recepcao@clinica.test',
       notification_email = 'contato@plenitudecentroauditivo.com.br';
select pg_temp.reaplica();
create temporary table primeira as select pg_temp.enderecos() as valor;

update public.settings
   set email = 'contato@plenitudecentroauditivo.com.br',
       notification_email = 'avisos@clinica.test';
select pg_temp.reaplica();

select is(
  (select valor from primeira) || ' / ' || pg_temp.enderecos(),
  'recepcao@clinica.test | contato@centroauditivoplenitude.com.br'
  || ' / contato@centroauditivoplenitude.com.br | avisos@clinica.test',
  'migration keeps an address set by hand'
);

-- DO-01: uma linha nova nasce com o endereço certo.
delete from public.settings;
insert into public.settings (id) values (1);

select is(
  pg_temp.enderecos(),
  'contato@centroauditivoplenitude.com.br | contato@centroauditivoplenitude.com.br',
  'a new settings row starts with the clinic address'
);

select * from finish();
rollback;
