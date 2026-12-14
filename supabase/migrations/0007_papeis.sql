-- Papéis do admin: profiles, is_staff() e is_admin().
-- docs/plan/DATA-MODEL.md, seção "Papéis" e "Acesso e configuração". AD-016: a recepção
-- só lê a vitrine e edita agenda, pacientes e leads. Sem cadastro público: o primeiro
-- admin é criado no E7.

create type public.app_role as enum ('admin', 'recepcao');

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role public.app_role not null,
  mfa_required boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- security definer: as políticas de outras tabelas chamam estas funções sem que o
-- chamador precise ler profiles. search_path vazio evita sequestro por objetos homônimos.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p where p.user_id = (select auth.uid())
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = (select auth.uid()) and p.role = 'admin'
  );
$$;

revoke execute on function public.is_staff() from public;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_staff() to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;

alter table public.profiles enable row level security;

revoke all on public.profiles from anon;
grant select, insert, update, delete on public.profiles to authenticated;

-- Matriz RLS: recepção lê a própria linha; admin lê e altera todas.
create policy "equipe lê o próprio perfil e admin lê todos" on public.profiles
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "admin cria perfis" on public.profiles
  for insert to authenticated
  with check ((select public.is_admin()));

create policy "admin altera perfis" on public.profiles
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "admin apaga perfis" on public.profiles
  for delete to authenticated
  using ((select public.is_admin()));
