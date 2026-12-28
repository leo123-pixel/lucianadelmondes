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
    select unnest(statements) from supabase_migrations.schema_migrations where version = '0034'
  loop
    execute comando;
  end loop;
end;
$$;

-- C1 (TA-01, AD-031, AD-033): num banco sem tipos, a migration sozinha cria os 6 aprovados,
-- ativos, com folga 0. Sem apagar antes, um tipo criado só pelo seed passaria por ela.
delete from public.appointments;
delete from public.appointment_types;
select pg_temp.reaplica();

select is(
  (select string_agg(concat_ws('|', sort_order, name, slug, coalesce(description, '-'),
                               duration_minutes, buffer_minutes, allows_presential,
                               allows_teleconsult, bookable_online, is_active),
                     E'\n' order by sort_order)
     from public.appointment_types),
  '1|Avaliação auditiva|avaliacao-auditiva|Conversa, exames e resultado explicado|40|0|t|t|t|t'
  || E'\n2|Seleção e teste de aparelho|selecao-e-teste-de-aparelho|-|60|0|t|f|f|t'
  || E'\n3|Adaptação de aparelho|adaptacao|Seleção, ajuste e orientação de uso|60|0|t|f|t|t'
  || E'\n4|Retorno e acompanhamento|retorno-e-ajuste|Para quem já é paciente|30|0|t|t|t|t'
  || E'\n5|Manutenção e limpeza|manutencao-e-limpeza|-|30|0|t|f|f|t'
  || E'\n6|Tampão sob medida|tampao|Natação, EPI ou pós-cirúrgico|30|0|t|f|t|t',
  'migration creates the six approved appointment types'
);

-- C2 e C3: a migration de novo, com um tipo ajustado, um a menos e nenhuma regra de
-- disponibilidade.
delete from public.availability_rules;
delete from public.appointment_types where slug = 'tampao';
update public.appointment_types
   set name = 'Nome ajustado', description = 'Ajustada', duration_minutes = 55, buffer_minutes = 10,
       allows_teleconsult = false, bookable_online = false, is_active = false, sort_order = 9
 where slug = 'avaliacao-auditiva';

create temporary table antes as select * from public.appointment_types;

select pg_temp.reaplica();

select is(
  (select count(*) from antes a join public.appointment_types t on to_jsonb(t) = to_jsonb(a))
  || ' iguais, novos: '
  || coalesce((select string_agg(t.slug, ',') from public.appointment_types t
                where not exists (select 1 from antes a where a.id = t.id)), '-'),
  '5 iguais, novos: tampao',
  'migration keeps an existing type and adds only the missing one'
);

select is(
  (select count(*) from public.availability_rules)
  || ' regras, migration aplicada: '
  || (select count(*) from supabase_migrations.schema_migrations where version = '0034'),
  '0 regras, migration aplicada: 1',
  'migration creates no availability rule'
);

select * from finish();
rollback;
