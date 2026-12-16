begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

-- Só as linhas deste teste: o seed local também tem artigos.
delete from public.posts;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a4', 'admin4@teste.local');
insert into public.profiles (user_id, full_name, role) values
  ('00000000-0000-0000-0000-0000000000a4', 'Admin', 'admin');

insert into public.categories (id, name, slug) values
  ('11000000-0000-0000-0000-000000000001', 'Lista A', 'lista-a'),
  ('11000000-0000-0000-0000-000000000002', 'Lista B', 'lista-b');

-- O texto que fala de audição é mais novo que o título com "Audição": com busca, a
-- relevância vence a data.
insert into public.posts (title, slug, excerpt, content_html, category_id, status, published_at)
values
  ('Rotina de cuidados', 'lista-texto', 'Resumo.',
   '<p>A audição cansa quando o zumbido aparece.</p>',
   '11000000-0000-0000-0000-000000000001', 'published', now() - interval '1 day'),
  ('Audição depois dos 60', 'lista-titulo', 'Resumo.', '<p>Texto comum.</p>',
   '11000000-0000-0000-0000-000000000001', 'published', now() - interval '2 days'),
  ('Zumbido no ouvido', 'lista-zumbido', 'Resumo.', '<p>Texto comum.</p>',
   '11000000-0000-0000-0000-000000000002', 'published', now() - interval '3 days'),
  ('Notícias da clínica', 'lista-outro', 'Resumo.', '<p>Texto comum.</p>',
   '11000000-0000-0000-0000-000000000002', 'published', now() - interval '4 days'),
  -- Linhas que nunca saem: rascunho, agendado e publicado com data futura, todas com
  -- "audição" e "zumbido" no título.
  ('Audição e zumbido rascunho', 'lista-rascunho', 'Resumo.', '<p>Texto.</p>',
   '11000000-0000-0000-0000-000000000001', 'draft', null),
  ('Audição e zumbido agendado', 'lista-agendado', 'Resumo.', '<p>Texto.</p>',
   '11000000-0000-0000-0000-000000000001', 'scheduled', now() - interval '1 hour'),
  ('Audição e zumbido futuro', 'lista-futuro', 'Resumo.', '<p>Texto.</p>',
   '11000000-0000-0000-0000-000000000002', 'published', now() + interval '1 day');

-- Lê como visitante: a RLS vale dentro da função.
set local role anon;
select set_config('t.todos', (
  select string_agg(r.slug, ',' order by r.ordinality)
  from public.list_published_posts(null, null, 0, 24) with ordinality as r
), true);
select set_config('t.categoria', (
  select string_agg(r.slug, ',' order by r.ordinality)
  from public.list_published_posts('lista-b', null, 0, 24) with ordinality as r
), true);
select set_config('t.sem_acento', (
  select string_agg(r.slug, ',' order by r.ordinality)
  from public.list_published_posts(null, 'AUDICAO', 0, 24) with ordinality as r
), true);
select set_config('t.flexao', (
  select string_agg(r.slug, ',' order by r.slug)
  from public.list_published_posts(null, 'zumbidos', 0, 24) as r
), true);
select set_config('t.flexao_categoria', (
  select string_agg(r.slug, ',' order by r.slug)
  from public.list_published_posts('lista-b', 'zumbidos', 0, 24) as r
), true);
select set_config('t.pontuacao', (
  select coalesce(string_agg(r.slug, ',' order by r.slug), '')
  from public.list_published_posts(null, '"zumbido" & | ! :* ( ouvido?', 0, 24) as r
), true);
select set_config('t.hifen', (
  select coalesce(string_agg(r.slug, ',' order by r.slug), '')
  from public.list_published_posts(null, '-zumbido', 0, 24) as r
), true);
select set_config('t.hifen_meio', (
  select coalesce(string_agg(r.slug, ',' order by r.slug), '')
  from public.list_published_posts(null, 'zumbido -ouvido', 0, 24) as r
), true);
select set_config('t.so_pontuacao', (
  select count(*)::text from public.list_published_posts(null, '?!&|:*()', 0, 24)
), true);
select set_config('t.cem', (
  select coalesce(string_agg(r.slug, ',' order by r.slug), '')
  from public.list_published_posts(null, 'audicao' || repeat(' ', 93) || 'catarata', 0, 24) as r
), true);
select set_config('t.sem_corte', (
  select count(*)::text from public.list_published_posts(null, 'audicao catarata', 0, 24)
), true);
select set_config('t.paginas', (
  select string_agg(x, ';' order by o) from (
    select 1 as o, (select string_agg(r.slug || ':' || r.total, ',' order by r.ordinality)
      from public.list_published_posts(null, null, 0, 3) with ordinality as r) as x
    union all
    select 2, (select string_agg(r.slug || ':' || r.total, ',' order by r.ordinality)
      from public.list_published_posts(null, null, 3, 3) with ordinality as r)
    union all
    select 3, (select string_agg(r.slug || ':' || r.total, ',' order by r.ordinality)
      from public.list_published_posts(null, 'zumbidos', 1, 1) with ordinality as r)
  ) s
), true);
reset role;

-- O admin enxerga todos os posts pela RLS; a função filtra mesmo assim.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"00000000-0000-0000-0000-0000000000a4","role":"authenticated"}',
  true
);
select set_config('t.admin', (
  select string_agg(r.slug, ',' order by r.slug)
  from public.list_published_posts(null, null, 0, 24) as r
), true);
reset role;

-- C1 (BP-01 AC 1)
select ok(
  (select string_agg(s, ',' order by s) from unnest(string_to_array(current_setting('t.todos'), ',')) s)
    = 'lista-outro,lista-texto,lista-titulo,lista-zumbido'
  and current_setting('t.admin') = 'lista-outro,lista-texto,lista-titulo,lista-zumbido',
  'list_published_posts returns only published posts whose time has come'
);

-- C3 (BP-01 AC 3)
select is(
  current_setting('t.todos'),
  'lista-texto,lista-titulo,lista-zumbido,lista-outro',
  'list_published_posts orders by published_at newest first'
);

select is(
  current_setting('t.categoria'),
  'lista-zumbido,lista-outro',
  'list_published_posts returns only the posts of the chosen category'
);

-- C23 (BP-03 AC 3): sem acento e em maiúsculas; o rascunho, o agendado e o futuro com
-- "Audição" no título não saem.
select ok(
  string_to_array(current_setting('t.sem_acento'), ',') @> array['lista-titulo', 'lista-texto']
  and cardinality(string_to_array(current_setting('t.sem_acento'), ',')) = 2,
  'list_published_posts finds a word without accents'
);

-- C24 (BP-03 AC 4): "zumbidos" acha "Zumbido" no título e "zumbido" no texto.
select is(
  current_setting('t.flexao'),
  'lista-texto,lista-zumbido',
  'list_published_posts finds another inflection'
);

-- C25 (BP-03 AC 5): o título com "Audição" é mais antigo que o texto e sai antes.
select is(
  current_setting('t.sem_acento'),
  'lista-titulo,lista-texto',
  'list_published_posts ranks a title match before a text match'
);

-- C26 (BP-03 AC 6)
select is(
  current_setting('t.flexao_categoria'),
  'lista-zumbido',
  'list_published_posts searches only inside the chosen category'
);

-- C28 (BP-03 AC 8): aspas, operadores e parênteses não dão erro; só pontuação não acha nada;
-- o hífen não nega a palavra: "-zumbido" acha os mesmos artigos que "zumbido".
select ok(
  current_setting('t.pontuacao') = 'lista-zumbido'
  and current_setting('t.hifen') = 'lista-texto,lista-zumbido'
  and current_setting('t.hifen_meio') = 'lista-zumbido'
  and current_setting('t.so_pontuacao') = '0',
  'list_published_posts treats punctuation as plain text'
);

-- C28 (BP-03 AC 8): "catarata" começa no caractere 101 e fica de fora; sem o corte, nada
-- seria achado.
select ok(
  current_setting('t.cem') = 'lista-texto,lista-titulo'
  and current_setting('t.sem_corte') = '0',
  'list_published_posts uses only the first 100 characters'
);

select is(
  current_setting('t.paginas'),
  'lista-texto:4,lista-titulo:4,lista-zumbido:4;lista-outro:4;lista-texto:2',
  'list_published_posts returns the total of results on every page'
);

select is(
  (select count(*)::int from public.list_published_posts(null, null, 0, 0)),
  1,
  'list_published_posts returns at least one row when the limit is below 1'
);

select ok(
  has_function_privilege('anon', 'public.list_published_posts(text, text, integer, integer)', 'EXECUTE')
  and has_function_privilege('authenticated', 'public.list_published_posts(text, text, integer, integer)', 'EXECUTE')
  and not has_function_privilege('service_role', 'public.list_published_posts(text, text, integer, integer)', 'EXECUTE')
  and not exists (
    select 1 from information_schema.role_routine_grants
    where routine_name = 'list_published_posts' and grantee = 'PUBLIC'
  ),
  'only anon and authenticated run list_published_posts'
);

select * from finish();
rollback;
