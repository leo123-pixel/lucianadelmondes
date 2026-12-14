-- Depoimentos só com autorização registrada (CLAUDE.md, CFFa). DATA-MODEL.md,
-- "Depoimentos". Só primeiro nome e cidade vão ao ar (AD-011).

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (length(btrim(first_name)) > 0),
  city text not null,
  text text not null check (length(btrim(text)) > 0),
  authorization_on_file boolean not null check (authorization_on_file = true),
  authorization_date date not null,
  authorization_ref text,
  is_visible boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger testimonials_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

alter table public.testimonials enable row level security;

revoke insert, update, delete, truncate on public.testimonials from anon;
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;

-- Matriz RLS: visitante lê só os visíveis; equipe lê todos; só o admin escreve.
create policy "visitante lê depoimentos visíveis" on public.testimonials
  for select to anon
  using (is_visible);
create policy "equipe lê depoimentos" on public.testimonials
  for select to authenticated
  using ((select public.is_staff()));
create policy "admin escreve depoimentos" on public.testimonials
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
