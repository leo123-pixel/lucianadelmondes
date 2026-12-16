-- E11, achado 2 do Verifier: websearch_to_tsquery lia o hífen como negação ("-zumbido"
-- listava os artigos sem "zumbido") e "or" como OU. A busca do site trata o que a pessoa
-- digita como texto (BP-03, AC 8): plainto_tsquery junta as palavras com E e ignora
-- pontuação e operadores. O resto da função não muda; as permissões ficam (create or
-- replace mantém os grants de 0024).
create or replace function public.list_published_posts(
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
      else plainto_tsquery('public.pt_unaccent', left(p_query, 100))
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
