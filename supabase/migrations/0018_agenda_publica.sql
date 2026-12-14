-- E5: agenda pública. Horizonte da agenda online (Q38, AD-033) e modalidade conferida
-- no banco (BK-07 AC 2): hoje a regra "teleconsulta só nos tipos que aceitam" vive só
-- no cadastro do tipo; o trigger a garante para qualquer sessão.

alter table public.settings
  add column booking_horizon_days integer not null default 30
    constraint settings_booking_horizon_days_check check (booking_horizon_days > 0);

comment on column public.settings.booking_horizon_days is
  'Quantos dias à frente a agenda online abre, contando hoje (fuso America/Campo_Grande).';

-- Security definer: o tipo é lido mesmo por uma sessão que não enxerga appointment_types.
create function public.check_appointment_modality()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  presencial boolean;
  teleconsulta boolean;
begin
  select t.allows_presential, t.allows_teleconsult
    into presencial, teleconsulta
    from public.appointment_types t
   where t.id = new.type_id;

  if new.modality = 'teleconsulta' and not coalesce(teleconsulta, false) then
    raise exception 'o tipo de atendimento não aceita teleconsulta'
      using errcode = 'check_violation';
  end if;
  if new.modality = 'presencial' and not coalesce(presencial, false) then
    raise exception 'o tipo de atendimento não aceita atendimento presencial'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function public.check_appointment_modality() from public, anon, authenticated;

create trigger appointments_check_modality
  before insert or update of type_id, modality on public.appointments
  for each row execute function public.check_appointment_modality();
