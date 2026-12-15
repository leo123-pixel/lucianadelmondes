-- E11: listagem pública do blog numa chamada só (AD-037, abordagem A). Filtra os
-- publicados com a hora chegada (também no where, além da RLS), a categoria pelo slug e a
-- busca em português sem acento (pt_unaccent, 0023); ordena por relevância com busca e
-- por data sem ela; pagina com offset e limit; total conta todos os resultados.
--
-- websearch_to_tsquery nunca lança erro com pontuação ou operadores; a busca usa só os
-- 100 primeiros caracteres. Security invoker: a RLS de quem chama vale.

-- SPEC_DEVIATION: a função devolve também category_id, que a lista de colunas do design
-- não traz.
-- Reason: o tipo PostLinha do design (Data Models) tem category_id, e as linhas da
-- listagem são PostLinha.
create function public.list_published_posts(
  p_category text,
  p_query text,
  p_offset integer,
  p_limit integer
)
returns table (
  id uuid,
  slug text,
  title text,
  cover_title varchar(40),
  excerpt text,
  category_id uuid,
  category_name text,
  category_slug text,
  reading_minutes integer,
  published_at timestamptz,
  cover_path text,
  cover_alt text,
  total bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with busca as (
    select case
      when nullif(btrim(coalesce(p_query, '')), '') is null then null
      else websearch_to_tsquery('public.pt_unaccent', left(p_query, 100))
    end as q
  )
  select
    p.id,
    p.slug,
    p.title,
    p.cover_title,
    p.excerpt,
    c.id,
    c.name,
    c.slug,
    p.reading_minutes,
    p.published_at,
    m.storage_path,
    m.alt,
    count(*) over ()
  from public.posts p
  cross join busca b
  left join public.categories c on c.id = p.category_id
  left join public.media m on m.id = p.cover_media_id
  where p.status = 'published'
    and p.published_at <= now()
    and (nullif(p_category, '') is null or c.slug = p_category)
    and (b.q is null or p.search @@ b.q)
  order by
    case when b.q is null then 0 else ts_rank(p.search, b.q) end desc,
    p.published_at desc,
    p.id
  offset greatest(coalesce(p_offset, 0), 0)
  limit least(greatest(coalesce(p_limit, 6), 1), 24);
$$;

revoke all on function public.list_published_posts(text, text, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.list_published_posts(text, text, integer, integer)
  to anon, authenticated;
