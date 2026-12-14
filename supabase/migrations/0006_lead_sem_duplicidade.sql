-- Duplicidade de 24 h atômica (AP-04, AC 8). A checagem no código e o insert eram duas
-- idas ao banco: envios simultâneos do mesmo WhatsApp e modelo gravavam várias linhas.
-- Aqui a checagem e o insert rodam juntos, sob uma trava por WhatsApp e modelo.
-- Devolve true quando gravou e false quando já havia lead igual nas últimas 24 h.

create or replace function public.insert_lead_unless_recent(
  p_name text,
  p_whatsapp text,
  p_model_id uuid,
  p_source text,
  p_page_path text,
  p_utm jsonb,
  p_consent_at timestamptz,
  p_consent_version text
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(
    hashtextextended('lead:' || p_whatsapp || ':' || coalesce(p_model_id::text, '-'), 0)
  );
  if exists (
    select 1 from public.leads l
    where l.whatsapp = p_whatsapp
      and l.model_id is not distinct from p_model_id
      and l.created_at >= now() - interval '24 hours'
  ) then
    return false;
  end if;
  insert into public.leads
    (name, whatsapp, model_id, source, page_path, utm, consent_at, consent_version, status)
  values
    (p_name, p_whatsapp, p_model_id, p_source, p_page_path, coalesce(p_utm, '{}'::jsonb),
     p_consent_at, p_consent_version, 'novo');
  return true;
end;
$$;

revoke execute on function public.insert_lead_unless_recent(
  text, text, uuid, text, text, jsonb, timestamptz, text
) from public, anon, authenticated;
grant execute on function public.insert_lead_unless_recent(
  text, text, uuid, text, text, jsonb, timestamptz, text
) to service_role;
