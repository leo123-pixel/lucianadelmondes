-- Agenda, parte 2: pacientes, agendamentos e tokens de autoatendimento.
-- DATA-MODEL.md, seção "Agenda". AG-08: cadastro mínimo, sem dado clínico. AD-005: dois
-- agendamentos não cancelados nunca ocupam o mesmo intervalo, garantido pelo banco.

create type public.appointment_status as enum (
  'pendente', 'confirmado', 'realizado', 'faltou', 'cancelado'
);
create type public.appointment_modality as enum ('presencial', 'teleconsulta');

create table public.patients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text not null,
  email text,
  consent_at timestamptz not null,
  consent_version text not null,
  anonymized_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id) on delete restrict,
  type_id uuid not null references public.appointment_types (id) on delete restrict,
  modality public.appointment_modality not null default 'presencial',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.appointment_status not null default 'pendente',
  interest_model_id uuid references public.hearing_aid_models (id) on delete set null,
  source text,
  utm jsonb not null default '{}'::jsonb,
  reminder_sent_at timestamptz,
  google_event_id text,
  created_by uuid references public.profiles (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_end_after_start check (ends_at > starts_at),
  -- Intervalo meio aberto: um termina às 09:00 e o outro começa às 09:00 sem conflito.
  constraint appointments_no_overlap exclude using gist (
    tstzrange(starts_at, ends_at, '[)') with &&
  ) where (status <> 'cancelado')
);

create index appointments_patient_idx on public.appointments (patient_id);
create index appointments_starts_at_idx on public.appointments (starts_at);

-- Só o hash do token fica no banco; o token assinado (HMAC) vai no e-mail (E5).
create table public.booking_tokens (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments (id) on delete cascade,
  purpose text not null check (purpose in ('reschedule', 'cancel')),
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create trigger patients_updated_at before update on public.patients
  for each row execute function public.set_updated_at();
create trigger appointments_updated_at before update on public.appointments
  for each row execute function public.set_updated_at();

alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.booking_tokens enable row level security;

revoke all on public.patients, public.appointments, public.booking_tokens from anon;
revoke all on public.booking_tokens from authenticated;
grant select, insert, update, delete on public.patients, public.appointments to authenticated;

-- Matriz RLS: recepção lê, insere e altera; só o admin apaga.
create policy "equipe lê pacientes" on public.patients
  for select to authenticated using ((select public.is_staff()));
create policy "equipe cadastra pacientes" on public.patients
  for insert to authenticated with check ((select public.is_staff()));
create policy "equipe altera pacientes" on public.patients
  for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "admin apaga pacientes" on public.patients
  for delete to authenticated using ((select public.is_admin()));

create policy "equipe lê agendamentos" on public.appointments
  for select to authenticated using ((select public.is_staff()));
create policy "equipe cria agendamentos" on public.appointments
  for insert to authenticated with check ((select public.is_staff()));
create policy "equipe altera agendamentos" on public.appointments
  for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "admin apaga agendamentos" on public.appointments
  for delete to authenticated using ((select public.is_admin()));

-- booking_tokens: nenhuma política; só o service role (que ignora RLS) lê e escreve.
