begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000032a0', 'admin32@teste.local'),
  ('00000000-0000-0000-0000-0000000032b0', 'recepcao32@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000032a0', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000032b0', 'Recepção', 'recepcao');
insert into public.apps_accessories (id, kind, name, slug, description) values
  ('32000000-0000-0000-0000-0000000000a1', 'app', 'App 1', 'app-32-1', 'd'),
  ('32000000-0000-0000-0000-0000000000a2', 'app', 'App 2', 'app-32-2', 'd');
update public.hearing_aid_models set sort_order = 90
 where id = (select id from public.hearing_aid_models order by sort_order desc limit 1);

create function pg_temp.dados(p_nome text, p_slug text) returns jsonb
language sql as $$
  select jsonb_build_object(
    'slug', p_slug, 'name', p_nome, 'label', 'Novo', 'summary', 'Resumo de ' || p_nome,
    'description', null, 'indicated_for', null, 'technology_level', null,
    'hearing_loss_degrees', '["leve"]'::jsonb, 'styles', '["retroauricular"]'::jsonb,
    'features', '["Um", "Dois"]'::jsonb, 'colors', '[]'::jsonb, 'rechargeable', true,
    'connectivity', '["app"]'::jsonb, 'is_discreet', false);
$$;
create function pg_temp.salva(p_versao timestamptz, p_nome text, p_slug text, p_apps text[])
returns text
language plpgsql as $$
begin
  return public.save_model('32000000-0000-0000-0000-000000000001', p_versao,
                           pg_temp.dados(p_nome, p_slug), p_apps::uuid[]);
exception
  when insufficient_privilege then return 'sem permissão';
  when unique_violation then return 'endereço repetido';
  when foreign_key_violation then return 'app inválido';
end;
$$;
-- O modelo do teste e os apps dele, numa linha só.
create function pg_temp.estado() returns text
language sql security definer as $$
  select concat_ws(' | ', name, slug, is_active, is_featured, sort_order,
                   array_to_string(features, '+'),
                   (select string_agg(right(app_accessory_id::text, 2), ' ' order by app_accessory_id)
                      from public.model_apps where model_id = m.id))
    from public.hearing_aid_models m where id = '32000000-0000-0000-0000-000000000001';
$$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000032b0","role":"authenticated"}', true);
select is(
  pg_temp.salva(null, 'Modelo 32', 'modelo-32', '{}') || ', ' || coalesce(pg_temp.estado(), 'nada'),
  'sem permissão, nada',
  'save_model: a recepção não grava'
);

select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000032a0","role":"authenticated"}', true);
select is(
  pg_temp.salva(null, 'Modelo 32', 'modelo-32', '{32000000-0000-0000-0000-0000000000a1}')
  || ', ' || pg_temp.estado(),
  'criado, Modelo 32 | modelo-32 | f | f | 91 | Um+Dois | a1',
  'save_model: cria oculto e no fim da ordem'
);
select is(
  pg_temp.salva(null, 'Modelo 32', 'modelo-32', '{}')
  || ', ' || (select count(*) from public.hearing_aid_models where slug = 'modelo-32')
  || ', ' || pg_temp.estado(),
  'repetido, 1, Modelo 32 | modelo-32 | f | f | 91 | Um+Dois | a1',
  'save_model: o mesmo envio duas vezes cria um modelo'
);

reset role;
insert into public.hearing_aid_media (model_id, storage_path, alt)
values ('32000000-0000-0000-0000-000000000001', 'm32/1.webp', 'Foto');
update public.hearing_aid_models set is_featured = false;
update public.hearing_aid_models set is_active = true, is_featured = true where slug = 'modelo-32';
set local role authenticated;

select is(
  pg_temp.salva(now(), 'Outro nome', 'outro-nome', '{32000000-0000-0000-0000-0000000000a2}')
  || ', ' || pg_temp.estado(),
  'salvo, Outro nome | modelo-32 | t | t | 91 | Um+Dois | a2',
  'save_model: a edição não muda endereço, ordem, destaque nem ativo'
);
select is(
  pg_temp.salva(now() - interval '1 microsecond', 'Velho', 'x', '{}') || ', ' || pg_temp.estado(),
  'mudou, Outro nome | modelo-32 | t | t | 91 | Um+Dois | a2',
  'save_model: recusa a versão antiga'
);
select is(
  pg_temp.salva(now(), 'Com app falso', 'x', '{32000000-0000-0000-0000-0000000000ff}')
  || ', ' || pg_temp.estado(),
  'app inválido, Outro nome | modelo-32 | t | t | 91 | Um+Dois | a2',
  'save_model: um app inválido deixa tudo como estava'
);
select is(
  (select string_agg(concat_ws(' ', action, right(actor_id::text, 2),
                               diff #>> '{before,name}', '>', diff #>> '{after,name}'), ', ' order by id)
     from public.audit_log
    where entity = 'hearing_aid_models'
      and entity_id = '32000000-0000-0000-0000-000000000001' and actor_id is not null
      and (action = 'insert' or diff #>> '{before,name}' <> diff #>> '{after,name}')),
  'insert a0 > Modelo 32, update a0 Modelo 32 > Outro nome',
  'save_model: o registro guarda quem fez e a mudança'
);
-- O a1 veio na criação e deu lugar ao a2 na edição; as gravações recusadas não deixam nada.
select is(
  (select string_agg(concat_ws(' ', action, right(actor_id::text, 2),
                               right(diff #>> '{before,app_accessory_id}', 2), '>',
                               right(diff #>> '{after,app_accessory_id}', 2)), ', ' order by id)
     from public.audit_log
    where entity = 'model_apps' and entity_id = '32000000-0000-0000-0000-000000000001'),
  'insert a0 > a1, delete a0 a1 >, insert a0 > a2',
  'save_model: os apps marcados ficam no registro'
);

reset role;
select * from finish();
rollback;
