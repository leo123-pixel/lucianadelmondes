-- Blog: categorias, tags, artigos, ligações e mídia.
-- docs/plan/DATA-MODEL.md, seção "Blog", e matriz RLS. O editor, a sanitização do HTML e a
-- conversão para WebP chegam no E10; aqui ficam as tabelas e as regras.

create type public.post_status as enum ('draft', 'scheduled', 'published');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique,
  alt text not null check (length(btrim(alt)) > 0),
  width integer check (width > 0),
  height integer check (height > 0),
  mime text,
  bytes integer check (bytes >= 0),
  uploaded_by uuid references public.profiles (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  excerpt text,
  content_json jsonb,
  -- Sanitizado no servidor antes de gravar (E10).
  content_html text,
  cover_media_id uuid references public.media (id) on delete set null,
  category_id uuid references public.categories (id) on delete set null,
  author_name text not null default 'Luciana Delmondes',
  sources jsonb not null default '[]'::jsonb,
  status public.post_status not null default 'draft',
  published_at timestamptz,
  seo_title varchar(60),
  seo_description varchar(155),
  ethics_checklist jsonb not null default '{}'::jsonb,
  reading_minutes integer check (reading_minutes > 0),
  search tsvector generated always as (
    setweight(to_tsvector('portuguese'::regconfig, coalesce(title, '')), 'A')
    || setweight(to_tsvector('portuguese'::regconfig, coalesce(excerpt, '')), 'B')
    || setweight(to_tsvector('portuguese'::regconfig, coalesce(content_html, '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Publicado e agendado precisam da data (DB-04 AC4).
  constraint posts_published_at_required check (status = 'draft' or published_at is not null)
);

create index posts_search_idx on public.posts using gin (search);
create index posts_status_published_at_idx on public.posts (status, published_at desc);

create table public.post_tags (
  post_id uuid not null references public.posts (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (post_id, tag_id)
);

create table public.post_models (
  post_id uuid not null references public.posts (id) on delete cascade,
  model_id uuid not null references public.hearing_aid_models (id) on delete cascade,
  primary key (post_id, model_id)
);

create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
create trigger tags_updated_at before update on public.tags
  for each row execute function public.set_updated_at();
create trigger media_updated_at before update on public.media
  for each row execute function public.set_updated_at();
create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.media enable row level security;
alter table public.posts enable row level security;
alter table public.post_tags enable row level security;
alter table public.post_models enable row level security;

-- O visitante só lê; a equipe lê; só o admin escreve (as políticas de escrita exigem admin).
revoke insert, update, delete, truncate on
  public.categories, public.tags, public.media, public.posts, public.post_tags, public.post_models
  from anon;
grant select on
  public.categories, public.tags, public.media, public.posts, public.post_tags, public.post_models
  to anon, authenticated;
grant insert, update, delete on
  public.categories, public.tags, public.media, public.posts, public.post_tags, public.post_models
  to authenticated;

create policy "todos leem categorias" on public.categories
  for select to anon, authenticated using (true);
create policy "todos leem tags" on public.tags
  for select to anon, authenticated using (true);
create policy "todos leem mídia" on public.media
  for select to anon, authenticated using (true);

-- Publicado e com a hora chegada; vale para o visitante e para a recepção (matriz).
create policy "todos leem posts publicados" on public.posts
  for select to anon, authenticated
  using (status = 'published' and published_at <= now());
create policy "admin lê todos os posts" on public.posts
  for select to authenticated
  using ((select public.is_admin()));

-- A subconsulta respeita a RLS de posts de quem lê: só ligações de post legível.
create policy "todos leem tags de post legível" on public.post_tags
  for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy "todos leem modelos de post legível" on public.post_models
  for select to anon, authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));

create policy "admin escreve categorias" on public.categories
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin escreve tags" on public.tags
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin escreve mídia" on public.media
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin escreve posts" on public.posts
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin escreve tags dos posts" on public.post_tags
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin escreve modelos dos posts" on public.post_models
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
