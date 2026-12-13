-- Leads da vitrine (RF-10, VT-05). docs/plan/DATA-MODEL.md, seção "Vitrine Beltone".
-- O visitante nunca lê nem grava aqui: o formulário grava pela Server Action com o
-- cliente service role, depois de validação, honeypot e rate limit. Sem política para
-- anon; as de recepcao e admin chegam no E4 (AD-027).

create type public.lead_status as enum (
  'novo', 'em_contato', 'avaliacao_agendada', 'adaptado', 'perdido'
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  whatsapp text not null check (whatsapp ~ '^[0-9]{10,11}$'),
  model_id uuid references public.hearing_aid_models (id) on delete set null,
  source text not null,
  utm jsonb not null default '{}'::jsonb,
  page_path text,
  consent_at timestamptz not null,
  consent_version text not null,
  status public.lead_status not null default 'novo',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Duplicidade de 24 h (AP-04 AC8): busca por WhatsApp, modelo e data.
create index leads_whatsapp_model_created_idx on public.leads (whatsapp, model_id, created_at desc);

create trigger leads_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

alter table public.leads enable row level security;

revoke all on public.leads from anon, authenticated;
