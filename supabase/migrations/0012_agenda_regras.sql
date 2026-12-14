-- Agenda, parte 1: tipos de atendimento, disponibilidade, bloqueios e ocupado externo.
-- DATA-MODEL.md, seção "Agenda", e matriz RLS. AD-013: teleconsulta é modalidade, não tipo.
-- AD-016: a recepção lê regras e tipos e mexe em bloqueios. AD-017: external_busy nasce
-- vazia; a sincronização com o Google é da Etapa 2.

create table public.appointment_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  duration_minutes integer not null check (duration_minutes > 0),
  buffer_minutes integer not null default 0 check (buffer_minutes >= 0),
  allows_presential boolean not null default true,
  allows_teleconsult boolean not null default false,
  bookable_online boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointment_types_some_modality check (allows_presential or allows_teleconsult)
);

-- Horários de atendimento por dia da semana (0 = domingo), no fuso America/Campo_Grande
-- (AD-004). O intervalo de almoço é a ausência de regra.
create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  valid_from date,
  valid_to date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint availability_rules_end_after_start check (end_time > start_time),
  constraint availability_rules_valid_range check (valid_to is null or valid_from is null or valid_to >= valid_from)
);

create table public.blocks (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text,
  created_by uuid references public.profiles (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blocks_end_after_start check (ends_at > starts_at)
);

create table public.external_busy (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('google')),
  external_id text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  synced_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint external_busy_end_after_start check (ends_at > starts_at),
  unique (source, external_id)
);

create index blocks_range_idx on public.blocks (starts_at, ends_at);
create index external_busy_range_idx on public.external_busy (starts_at, ends_at);

create trigger appointment_types_updated_at before update on public.appointment_types
  for each row execute function public.set_updated_at();
create trigger availability_rules_updated_at before update on public.availability_rules
  for each row execute function public.set_updated_at();
create trigger blocks_updated_at before update on public.blocks
  for each row execute function public.set_updated_at();
create trigger external_busy_updated_at before update on public.external_busy
  for each row execute function public.set_updated_at();

alter table public.appointment_types enable row level security;
alter table public.availability_rules enable row level security;
alter table public.blocks enable row level security;
alter table public.external_busy enable row level security;

revoke all on public.availability_rules, public.blocks, public.external_busy from anon;
revoke insert, update, delete, truncate on public.appointment_types from anon;
grant select on public.appointment_types to anon;
grant select, insert, update, delete on
  public.appointment_types, public.availability_rules, public.blocks
  to authenticated;
revoke insert, update, delete, truncate on public.external_busy from authenticated;
grant select on public.external_busy to authenticated;

-- Tipos: o visitante vê só os ativos e agendáveis online; a equipe lê todos; o admin escreve.
create policy "visitante lê tipos agendáveis online" on public.appointment_types
  for select to anon
  using (is_active and bookable_online);
create policy "equipe lê tipos de atendimento" on public.appointment_types
  for select to authenticated
  using ((select public.is_staff()));
create policy "admin escreve tipos de atendimento" on public.appointment_types
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Regras: a equipe lê; só o admin escreve.
create policy "equipe lê regras de disponibilidade" on public.availability_rules
  for select to authenticated
  using ((select public.is_staff()));
create policy "admin escreve regras de disponibilidade" on public.availability_rules
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Bloqueios: recepção e admin leem e escrevem.
create policy "equipe gerencia bloqueios" on public.blocks
  for all to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

-- Ocupado externo: a equipe só lê; quem escreve é a sincronização (service role).
create policy "equipe lê ocupado externo" on public.external_busy
  for select to authenticated
  using ((select public.is_staff()));
