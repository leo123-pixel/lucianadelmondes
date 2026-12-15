begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

-- Q46: cover_title aceita até 40 caracteres e recusa 41 e texto em branco.
do $$
begin
  begin
    insert into public.posts (title, slug, cover_title)
    values ('Capa 40', 'capa-40', repeat('a', 40));
    perform set_config('teste.capa40', 'aceito', true);
  exception when others then
    perform set_config('teste.capa40', 'recusado', true);
  end;
  begin
    insert into public.posts (title, slug, cover_title)
    values ('Capa 41', 'capa-41', repeat('a', 41));
    perform set_config('teste.capa41', 'aceito', true);
  exception when string_data_right_truncation then
    perform set_config('teste.capa41', 'recusado', true);
  end;
  perform set_config('teste.capa_branca', '', true);
  for i in 1..4 loop
    begin
      insert into public.posts (title, slug, cover_title)
      values ('Capa branca', 'capa-branca-' || i, (array['', '   ', E'\t\n', chr(160)])[i]);
      perform set_config('teste.capa_branca',
        current_setting('teste.capa_branca') || 'aceito,', true);
    exception when check_violation then
      perform set_config('teste.capa_branca',
        current_setting('teste.capa_branca') || 'recusado,', true);
    end;
  end loop;
end;
$$;

select is(current_setting('teste.capa40'), 'aceito', 'cover_title accepts 40 characters');
select is(current_setting('teste.capa41'), 'recusado', 'cover_title rejects 41 characters');
select is(
  current_setting('teste.capa_branca'),
  'recusado,recusado,recusado,recusado,',
  'cover_title rejects blank text'
);

insert into public.posts (id, title, slug, excerpt, content_html, status, published_at) values
  ('40000000-0000-0000-0000-000000000001', 'Audição depois dos 60', 'busca-titulo', 'Resumo.',
   '<p>Um texto qualquer.</p>', 'published', now() - interval '1 day'),
  ('40000000-0000-0000-0000-000000000002', 'Rotina de cuidados', 'busca-texto', 'Resumo.',
   '<p>Quando o zumbido aparece à noite, a audição cansa.</p>', 'published',
   now() - interval '2 days');

-- Q47: sem diferença de acento ("audicao" acha "audição" no título).
select ok(
  (select search @@ websearch_to_tsquery('public.pt_unaccent', 'audicao')
     from public.posts where slug = 'busca-titulo'),
  'search finds a word without accents in a title with accents'
);

-- Q47: outra flexão ("zumbidos" acha "zumbido" no texto).
select ok(
  (select search @@ websearch_to_tsquery('public.pt_unaccent', 'zumbidos')
     from public.posts where slug = 'busca-texto'),
  'search finds another inflection of a word in the text'
);

-- BP-03 AC 5: a mesma palavra pesa mais no título (A) que no texto (C).
select ok(
  (select ts_rank(search, websearch_to_tsquery('public.pt_unaccent', 'audicao'))
     from public.posts where slug = 'busca-titulo')
  > (select ts_rank(search, websearch_to_tsquery('public.pt_unaccent', 'audicao'))
       from public.posts where slug = 'busca-texto'),
  'search weighs the title more than the text'
);

select * from finish();
rollback;
