-- Rate limit de janela fixa no Postgres (AD-008): login, agendamento e lead.
-- Só o servidor (service role) chama hit_rate_limit; ninguém lê a tabela direto.

create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (key, window_start)
);

create trigger rate_limits_updated_at before update on public.rate_limits
  for each row execute function public.set_updated_at();

alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;

-- Soma um toque na janela atual de `window_seconds` e devolve true quando a contagem
-- passou de `max_hits` (o toque que passa do limite já é recusado).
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
  v_window timestamptz;
  v_count integer;
begin
  if p_window_seconds <= 0 or p_max_hits <= 0 then
    raise exception 'janela e limite precisam ser positivos';
  end if;
  v_window := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );
  insert into public.rate_limits as r (key, window_start, count)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set count = r.count + 1
  returning r.count into v_count;
  return v_count > p_max_hits;
end;
$$;

revoke execute on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;
