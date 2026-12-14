-- Dados da clínica numa linha única (AD-006) e a view pública que o site lê.
-- docs/plan/DATA-MODEL.md, "settings". Valores iniciais: src/content/site.ts (aprovados no
-- E2) e os padrões da agenda de Q34 (AD-031). O CRFa e o título de especialista são flags
-- desligadas por padrão.

create table public.settings (
  id smallint primary key default 1 check (id = 1),
  clinic_name text not null default 'Plenitude Centro Auditivo',
  cnpj text not null default '66.299.768/0001-16',
  responsible_name text not null default 'Luciana Delmondes',
  responsible_title text not null default 'Fonoaudióloga',
  crfa text,
  show_crfa boolean not null default false,
  show_specialist_title boolean not null default false,
  phone_mobile text not null default '(67) 99127-2015',
  phone_landline text not null default '(67) 3301-9858',
  whatsapp text not null default '5567991272015' check (whatsapp ~ '^[0-9]{12,13}$'),
  email text not null default 'contato@plenitudecentroauditivo.com.br',
  notification_email text not null default 'contato@plenitudecentroauditivo.com.br',
  address_street text not null default 'Rua da Paz',
  address_number text not null default '468',
  address_district text not null default 'Jardim dos Estados',
  address_city text not null default 'Campo Grande',
  address_state text not null default 'MS',
  address_zip text not null default '79020-250',
  geo_lat numeric,
  geo_lng numeric,
  opening_hours jsonb not null default '[]'::jsonb,
  instagram text not null default 'lucianacdelmondes',
  tagline text not null default 'Ouça a vida em plenitude.',
  booking_min_notice_hours integer not null default 12 check (booking_min_notice_hours >= 0),
  reschedule_deadline_hours integer not null default 24 check (reschedule_deadline_hours >= 0),
  slot_step_minutes integer not null default 30 check (slot_step_minutes between 5 and 240),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A linha existe desde a migration, também em produção.
insert into public.settings (id) values (1);

create trigger settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

alter table public.settings enable row level security;

revoke all on public.settings from anon;
revoke insert, delete, truncate on public.settings from authenticated;
grant select, update on public.settings to authenticated;

-- Matriz RLS: recepção lê; admin lê e altera.
create policy "equipe lê settings" on public.settings
  for select to authenticated
  using ((select public.is_staff()));

create policy "admin altera settings" on public.settings
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Campos públicos, os mesmos de PublicSettings em src/content/site.ts. A view roda com os
-- direitos do dono (security_invoker = false) para que o visitante leia sem acesso à tabela.
create view public.public_settings
with (security_invoker = false) as
select
  clinic_name,
  cnpj,
  responsible_name,
  responsible_title,
  case when show_crfa then crfa end as crfa,
  show_crfa,
  show_specialist_title,
  phone_mobile,
  phone_landline,
  whatsapp,
  email,
  address_street,
  address_number,
  address_district,
  address_city,
  address_state,
  address_zip,
  opening_hours,
  instagram,
  tagline
from public.settings;

revoke all on public.public_settings from anon, authenticated;
grant select on public.public_settings to anon, authenticated, service_role;
