begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

-- C4 (BP-01 AC 4): os 7 artigos de captures/blog.png, publicados e com a hora chegada, do
-- mais novo ao mais antigo, com título, categoria, minutos e frase da capa da captura
-- (o cartão "Exames" vai para "Perda auditiva", Q50).
select is(
  (
    select array_agg(
      p.title || '|' || coalesce(c.name, '') || '|' || p.reading_minutes || '|'
        || coalesce(p.cover_title, '')
      order by p.published_at desc
    )
    from public.posts p
    left join public.categories c on c.id = p.category_id
    where p.status = 'published' and p.published_at <= now()
  ),
  array[
    '5 sinais de que você não está ouvindo bem|Perda auditiva|5|',
    'Como ler um audiograma sem precisar de tradução|Perda auditiva|6|O que o seu audiograma diz',
    'PAIR: irreversível e totalmente evitável|Saúde auditiva no trabalho|7|Ouvir bem é trabalhar seguro',
    'Aparelho auditivo deixa a pessoa dependente?|Aparelhos auditivos|4|Mito ou verdade',
    'Zumbido no ouvido: quando investigar|Zumbido|5|Zumbido',
    'Por que ouvir não é o mesmo que entender|Perda auditiva|5|Escuto, mas não entendo',
    'Tampão sob medida: quando faz diferença|Prevenção e proteção|3|Natação e ouvidos'
  ],
  'seed creates the seven posts of the capture as published'
);

select is(
  (select count(*)::int from public.posts),
  7,
  'seed has no post other than the seven of the capture'
);

-- Os e2e com dados próprios usam a categoria que o seed deixa vazia (design, Risks).
select is(
  (
    select count(*)::int from public.posts p
    join public.categories c on c.id = p.category_id
    where c.slug = 'tecnologia-em-aparelhos-auditivos'
  ),
  0,
  'seed puts no post in tecnologia em aparelhos auditivos'
);

select * from finish();
rollback;
