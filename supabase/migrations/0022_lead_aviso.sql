-- E6: o aviso de lead à clínica precisa do id do lead (log sem dado pessoal, NT-01 AC 8) e do
-- nome do modelo escolhido (NT-05 AC 4). Os dois saem da mesma chamada que grava, para que
-- um modelo escolhido nunca vire "sem modelo escolhido" por uma segunda leitura que falhou.
-- insert_lead faz a checagem de 24 h e o insert sob a mesma trava de 0006 e devolve
--   {"inserted": true, "lead_id": <uuid>, "model_name": <texto ou null>}
--   {"inserted": false}  quando já havia lead igual nas últimas 24 h.
-- insert_lead_unless_recent passa a chamar insert_lead e segue devolvendo boolean.

create function public.insert_lead(
  p_name text,
  p_whatsapp text,
  p_model_id uuid,
  p_source text,
  p_page_path text,
  p_utm jsonb,
  p_consent_at timestamptz,
  p_consent_version text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_model_name text;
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
    return jsonb_build_object('inserted', false);
  end if;
  insert into public.leads
    (name, whatsapp, model_id, source, page_path, utm, consent_at, consent_version, status)
  values
    (p_name, p_whatsapp, p_model_id, p_source, p_page_path, coalesce(p_utm, '{}'::jsonb),
     p_consent_at, p_consent_version, 'novo')
  returning id into v_id;
  select m.name into v_model_name from public.hearing_aid_models m where m.id = p_model_id;
  return jsonb_build_object('inserted', true, 'lead_id', v_id, 'model_name', v_model_name);
end;
$$;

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
language sql
security invoker
set search_path = ''
as $$
  select (public.insert_lead(
    p_name, p_whatsapp, p_model_id, p_source, p_page_path, p_utm, p_consent_at,
    p_consent_version
  ) ->> 'inserted')::boolean;
$$;

revoke execute on function public.insert_lead(
  text, text, uuid, text, text, jsonb, timestamptz, text
) from public, anon, authenticated;
grant execute on function public.insert_lead(
  text, text, uuid, text, text, jsonb, timestamptz, text
) to service_role;
