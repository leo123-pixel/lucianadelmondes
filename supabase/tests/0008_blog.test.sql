begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

-- Só as linhas deste teste: o seed local também tem artigos (E11, Q50).
delete from public.posts;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a3', 'admin3@teste.local'),
  ('00000000-0000-0000-0000-0000000000b3', 'recepcao3@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a3', 'Admin', 'admin'),
  ('00000000-0000-0000-0000-0000000000b3', 'Recepção', 'recepcao');

-- C19 (DB-04 AC1): as tabelas do blog existem.
select ok(
  to_regclass('public.categories') is not null
  and to_regclass('public.tags') is not null
  and to_regclass('public.posts') is not null
  and to_regclass('public.post_tags') is not null
  and to_regclass('public.post_models') is not null
  and to_regclass('public.media') is not null,
  'blog tables exist'
);

insert into public.categories (id, name, slug) values
  ('10000000-0000-0000-0000-000000000001', 'Zumbido', 'zumbido-teste');
insert into public.tags (id, name, slug) values
  ('20000000-0000-0000-0000-000000000001', 'Rotina', 'rotina-teste');

insert into public.posts (id, title, slug, excerpt, category_id, status, published_at) values
  ('30000000-0000-0000-0000-000000000001', 'Publicado ontem', 'publicado-ontem', 'r',
   '10000000-0000-0000-0000-000000000001', 'published', now() - interval '1 day'),
  ('30000000-0000-0000-0000-000000000002', 'Publicado amanhã', 'publicado-amanha', 'r',
   '10000000-0000-0000-0000-000000000001', 'published', now() + interval '1 day'),
  ('30000000-0000-0000-0000-000000000003', 'Agendado', 'agendado', 'r',
   '10000000-0000-0000-0000-000000000001', 'scheduled', now() - interval '1 hour'),
  ('30000000-0000-0000-0000-000000000004', 'Rascunho', 'rascunho', 'r',
   '10000000-0000-0000-0000-000000000001', 'draft', null),
  ('30000000-0000-0000-0000-000000000005', 'Publicado agora', 'publicado-agora', 'r',
   '10000000-0000-0000-0000-000000000001', 'published', now());

insert into public.post_tags (post_id, tag_id) values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001'),
  ('30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000001');
insert into public.post_models (post_id, model_id)
select p, (select id from public.hearing_aid_models where slug = 'beltone-serene')
from unnest(array[
  '30000000-0000-0000-0000-000000000001'::uuid,
  '30000000-0000-0000-0000-000000000003'::uuid
]) p;

-- C20 (DB-04 AC2): o anônimo lê só post publicado cuja hora chegou.
set local role anon;
select set_config(
  'teste.anon_posts',
  (select string_agg(slug, ',' order by slug) from public.posts),
  true
);
-- C21 (DB-04 AC3): ligações só de post legível.
select set_config(
  'teste.anon_links',
  (select count(*) from public.post_tags)::text || ',' || (select count(*) from public.post_models)::text,
  true
);
reset role;

select is(
  current_setting('teste.anon_posts'),
  'publicado-agora,publicado-ontem',
  'anon reads only published posts whose time has come'
);
select is(
  current_setting('teste.anon_links'),
  '1,1',
  'anon reads post links only of readable posts'
);

-- C52 (Edge case 3): published_at igual ao instante atual é lido.
select ok(
  position('publicado-agora' in current_setting('teste.anon_posts')) > 0,
  'anon reads a post published exactly now'
);

-- Matriz: a recepção lê só publicados; o admin lê todos.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000b3","role":"authenticated"}',
  true
);
select is((select count(*) from public.posts)::int, 2, 'recepcao reads only published posts');
reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a3","role":"authenticated"}',
  true
);
select is((select count(*) from public.posts)::int, 5, 'admin reads every post');
reset role;

-- C22 (DB-04 AC4): publicado ou agendado sem published_at é recusado.
do $$
begin
  begin
    insert into public.posts (title, slug, status) values ('Sem data', 'sem-data-pub', 'published');
    perform set_config('teste.pub', 'aceito', true);
  exception when check_violation then
    perform set_config('teste.pub', 'recusado', true);
  end;
  begin
    insert into public.posts (title, slug, status) values ('Sem data', 'sem-data-ag', 'scheduled');
    perform set_config('teste.ag', 'aceito', true);
  exception when check_violation then
    perform set_config('teste.ag', 'recusado', true);
  end;
end;
$$;
select ok(
  current_setting('teste.pub') = 'recusado' and current_setting('teste.ag') = 'recusado',
  'published or scheduled post without published_at is rejected'
);

-- C23 (DB-04 AC5): mídia sem texto alternativo é recusada.
do $$
begin
  begin
    insert into public.media (storage_path, alt) values ('teste/vazio.webp', '');
    perform set_config('teste.alt_vazio', 'aceito', true);
  exception when check_violation then
    perform set_config('teste.alt_vazio', 'recusado', true);
  end;
  -- Só espaço em branco também é vazio: espaço, tab, quebra de linha, não separável.
  perform set_config('teste.alt_espacos', '', true);
  for i in 1..4 loop
    begin
      insert into public.media (storage_path, alt)
      values ('teste/espacos-' || i || '.webp',
              (array['   ', E'\t', E'\n', chr(160) || ' '])[i]);
      perform set_config('teste.alt_espacos',
        current_setting('teste.alt_espacos') || 'aceito,', true);
    exception when check_violation then
      perform set_config('teste.alt_espacos',
        current_setting('teste.alt_espacos') || 'recusado,', true);
    end;
  end loop;
  begin
    insert into public.media (storage_path, alt) values ('teste/ok.webp', ' Aparelho ');
    perform set_config('teste.alt_ok', 'aceito', true);
  exception when check_violation then
    perform set_config('teste.alt_ok', 'recusado', true);
  end;
end;
$$;
select ok(
  current_setting('teste.alt_vazio') = 'recusado'
  and current_setting('teste.alt_espacos') = 'recusado,recusado,recusado,recusado,'
  and current_setting('teste.alt_ok') = 'aceito',
  'media with empty alt is rejected'
);

-- C25 (DB-04 AC7): busca em português por uma palavra do título (plural acha o singular).
insert into public.posts (title, slug, excerpt, status, published_at) values
  ('Zumbido no ouvido: quando procurar ajuda', 'zumbido-no-ouvido', 'Texto.', 'published', now());
select ok(
  exists (
    select 1 from public.posts
    where slug = 'zumbido-no-ouvido' and search @@ plainto_tsquery('portuguese', 'zumbidos')
  )
  and not exists (
    select 1 from public.posts
    where slug = 'zumbido-no-ouvido' and search @@ plainto_tsquery('portuguese', 'catarata')
  ),
  'search finds a post by a word of its title'
);

select * from finish();
rollback;
