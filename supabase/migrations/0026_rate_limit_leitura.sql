-- Leitura da contagem do limite de envios, sem contar (E7, AU-01, AC 3).
-- O login conta só as senhas erradas (`hit_rate_limit` depois do erro) e, antes de tentar,
-- lê quantas houve na janela: a sexta tentativa é recusada mesmo com a senha certa, e um
-- acerto não entra na contagem. A janela é a mesma da 0005: as fatias que começaram dentro
-- da última janela.

create or replace function public.rate_limit_count(
  p_key text,
  p_window_seconds integer
)
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if p_window_seconds <= 0 then
    raise exception 'janela precisa ser positiva';
  end if;
  select coalesce(sum(r.count), 0)::integer into v_count
  from public.rate_limits r
  where r.key = p_key
    and r.window_start > now() - make_interval(secs => p_window_seconds);
  return v_count;
end;
$$;

revoke execute on function public.rate_limit_count(text, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_count(text, integer) to service_role;
