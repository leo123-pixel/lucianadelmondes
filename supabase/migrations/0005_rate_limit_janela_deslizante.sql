-- Janela deslizante para o limite de envios (AP-04, AC 7: "mais de 5 em 1 hora").
-- A janela fixa da 0004 deixava 5 toques às 10h59 e mais 5 às 11h00. Agora cada toque
-- cai numa fatia de 1/60 da janela (1 minuto numa janela de 1 hora), e a contagem soma
-- as fatias que começaram dentro da última janela. A fatia mais antiga, que só em parte
-- cabe na janela, fica de fora: o limite pode ceder até uma fatia (1 minuto), nunca mais.

create or replace function public.hit_rate_limit(
  p_key text,
  p_window_seconds integer,
  p_max_hits integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_slice integer;
  v_slice_start timestamptz;
  v_count integer;
begin
  if p_window_seconds <= 0 or p_max_hits <= 0 then
    raise exception 'janela e limite precisam ser positivos';
  end if;
  v_slice := greatest(1, p_window_seconds / 60);
  v_slice_start := to_timestamp(floor(extract(epoch from now()) / v_slice) * v_slice);

  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, v_slice_start, 1)
  on conflict (key, window_start) do update set count = r.count + 1;

  select coalesce(sum(r.count), 0) into v_count
  from public.rate_limits r
  where r.key = p_key
    and r.window_start > now() - make_interval(secs => p_window_seconds);

  return v_count > p_max_hits;
end;
$$;

revoke execute on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
