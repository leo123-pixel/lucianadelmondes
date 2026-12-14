-- Registro de alterações (DATA-MODEL.md, "audit_log"; DB-03; Q35 na AD-031).
-- Append-only: só o trigger grava; nenhuma sessão altera ou apaga. A limpeza de
-- 12 meses (T12) roda como dona da tabela, fora das sessões.
-- entity_id é texto porque settings usa id smallint e as demais tabelas, uuid.

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null check (action in ('insert', 'update', 'delete')),
  entity text not null,
  entity_id text not null,
  diff jsonb not null,
  ip inet,
  created_at timestamptz not null default now()
);

create index audit_log_created_at_idx on public.audit_log (created_at);
create index audit_log_entity_idx on public.audit_log (entity, entity_id);

-- Em patients, appointments e leads o log guarda só os nomes dos campos (LGPD, Q35):
-- no insert, os preenchidos; no update, os que mudaram; no delete, nenhum.
-- Nas demais tabelas, a linha antes e depois.
create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  new_row jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
  personal boolean := tg_table_name in ('patients', 'appointments', 'leads');
  detail jsonb;
begin
  if personal then
    detail := jsonb_build_object('columns', coalesce((
      select jsonb_agg(k order by k)
      from jsonb_object_keys(coalesce(new_row, '{}'::jsonb)) k
      where k <> 'updated_at'
        and case
          when tg_op = 'INSERT' then new_row -> k <> 'null'::jsonb
          else (old_row -> k) is distinct from (new_row -> k)
        end
    ), '[]'::jsonb));
  else
    if tg_op = 'UPDATE' and old_row = new_row then
      return null;
    end if;
    detail := jsonb_build_object('before', old_row, 'after', new_row);
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, diff)
  values (
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    coalesce(new_row, old_row) ->> 'id',
    detail
  );
  return null;
end;
$$;

revoke execute on function public.write_audit_log() from public, anon, authenticated;

do $$
declare
  t text;
begin
  foreach t in array array[
    'settings', 'posts', 'hearing_aid_models', 'testimonials', 'availability_rules',
    'blocks', 'appointment_types', 'patients', 'appointments', 'leads'
  ] loop
    execute format(
      'create trigger %I after insert or update or delete on public.%I
         for each row execute function public.write_audit_log()',
      t || '_audit', t
    );
  end loop;
end;
$$;

-- Ninguém altera uma linha já gravada, nem a dona da tabela.
create or replace function public.reject_audit_log_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_log é somente de acréscimo'
    using errcode = 'insufficient_privilege';
end;
$$;

create trigger audit_log_no_update before update on public.audit_log
  for each row execute function public.reject_audit_log_update();

alter table public.audit_log enable row level security;

revoke all on public.audit_log from anon, authenticated, service_role;
grant select on public.audit_log to authenticated;

create policy "admin lê o registro" on public.audit_log
  for select to authenticated using ((select public.is_admin()));
