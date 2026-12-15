-- E11: busca do blog sem diferença de acento (Q47, AD-036) e frase da capa (Q46).
-- A configuração pt_unaccent é a portuguese com o unaccent antes dos radicais: "audicao"
-- acha "audição" e "zumbidos" acha "zumbido". A coluna gerada search é refeita com ela,
-- com os mesmos pesos de 0009 (A título, B resumo, C texto), e o índice GIN volta junto.

create extension if not exists unaccent with schema extensions;

create text search configuration public.pt_unaccent (copy = pg_catalog.portuguese);
alter text search configuration public.pt_unaccent
  alter mapping for hword, hword_part, word with extensions.unaccent, portuguese_stem;

drop index public.posts_search_idx;
alter table public.posts drop column search;
alter table public.posts add column search tsvector generated always as (
  setweight(to_tsvector('public.pt_unaccent'::regconfig, coalesce(title, '')), 'A')
  || setweight(to_tsvector('public.pt_unaccent'::regconfig, coalesce(excerpt, '')), 'B')
  || setweight(to_tsvector('public.pt_unaccent'::regconfig, coalesce(content_html, '')), 'C')
) stored;
create index posts_search_idx on public.posts using gin (search);

-- Frase curta da capa do cartão; sem ela, a capa usa o título.
alter table public.posts
  add column cover_title varchar(40)
    constraint posts_cover_title_check check (cover_title ~ '[^[:space:] ]');

comment on column public.posts.cover_title is
  'Frase da capa tipográfica do cartão (até 40 caracteres); nula usa o título.';
