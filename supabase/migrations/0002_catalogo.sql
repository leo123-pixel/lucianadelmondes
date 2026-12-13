-- Catálogo Beltone: modelos, fotos, apps e acessórios, compatibilidade.
-- docs/plan/DATA-MODEL.md, seção "Vitrine Beltone". Sem coluna de preço nem de condição
-- comercial (AD-002, CFFa). Adiantado do E4 para o E3 (AD-027, Q26).
-- As políticas de recepcao e admin chegam no E4, com profiles, is_staff() e is_admin().

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.hearing_aid_models (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text,
  summary text not null,
  description text,
  indicated_for text,
  technology_level text,
  hearing_loss_degrees text[] not null default '{}'
    check (hearing_loss_degrees <@ array['leve', 'moderada', 'severa', 'profunda']),
  styles text[] not null default '{}'
    check (styles <@ array['retroauricular', 'intra_auricular', 'receptor_no_canal']),
  features text[] not null default '{}',
  colors text[] not null default '{}',
  rechargeable boolean not null default false,
  connectivity text[] not null default '{}'
    check (connectivity <@ array['bluetooth', 'streaming', 'app']),
  is_discreet boolean not null default false,
  is_active boolean not null default false,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.hearing_aid_media (
  id uuid primary key default gen_random_uuid(),
  model_id uuid not null references public.hearing_aid_models (id) on delete cascade,
  storage_path text not null,
  alt text not null check (length(trim(alt)) > 0),
  sort_order integer not null default 0,
  source text not null default 'Beltone',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index hearing_aid_media_model_idx on public.hearing_aid_media (model_id, sort_order);

create table public.apps_accessories (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('app', 'accessory')),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text not null,
  image_path text,
  image_alt text,
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (image_path is null or length(trim(coalesce(image_alt, ''))) > 0)
);

create table public.model_apps (
  model_id uuid not null references public.hearing_aid_models (id) on delete cascade,
  app_accessory_id uuid not null references public.apps_accessories (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (model_id, app_accessory_id)
);

create index model_apps_app_idx on public.model_apps (app_accessory_id);

create trigger hearing_aid_models_updated_at before update on public.hearing_aid_models
  for each row execute function public.set_updated_at();
create trigger hearing_aid_media_updated_at before update on public.hearing_aid_media
  for each row execute function public.set_updated_at();
create trigger apps_accessories_updated_at before update on public.apps_accessories
  for each row execute function public.set_updated_at();
create trigger model_apps_updated_at before update on public.model_apps
  for each row execute function public.set_updated_at();

-- No máximo 3 modelos em destaque (VT-02). O lock serializa as escritas concorrentes.
create or replace function public.limit_featured_models()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_featured then
    perform pg_advisory_xact_lock(hashtext('hearing_aid_models.is_featured'));
    if (
      select count(*) from public.hearing_aid_models
      where is_featured and id <> new.id
    ) >= 3 then
      raise exception 'no máximo 3 modelos em destaque'
        using errcode = 'check_violation';
    end if;
  end if;
  return new;
end;
$$;

create trigger hearing_aid_models_limit_featured
  before insert or update of is_featured on public.hearing_aid_models
  for each row execute function public.limit_featured_models();

-- RLS em todas as tabelas. O visitante (anon) só lê o que está ativo.
alter table public.hearing_aid_models enable row level security;
alter table public.hearing_aid_media enable row level security;
alter table public.apps_accessories enable row level security;
alter table public.model_apps enable row level security;

create policy "anon lê modelos ativos" on public.hearing_aid_models
  for select to anon using (is_active);

create policy "anon lê fotos de modelos ativos" on public.hearing_aid_media
  for select to anon using (
    exists (
      select 1 from public.hearing_aid_models m
      where m.id = model_id and m.is_active
    )
  );

create policy "anon lê apps ativos" on public.apps_accessories
  for select to anon using (is_active);

create policy "anon lê compatibilidade de modelo e app ativos" on public.model_apps
  for select to anon using (
    exists (
      select 1 from public.hearing_aid_models m
      where m.id = model_id and m.is_active
    )
    and exists (
      select 1 from public.apps_accessories a
      where a.id = app_accessory_id and a.is_active
    )
  );

revoke insert, update, delete, truncate on
  public.hearing_aid_models, public.hearing_aid_media, public.apps_accessories, public.model_apps
  from anon, authenticated;
