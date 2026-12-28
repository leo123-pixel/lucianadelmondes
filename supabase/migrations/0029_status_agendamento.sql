-- E8: mudanças de status do agendamento pelo painel (AL-02).
-- O trigger recusa qualquer mudança fora da lista do spec e "realizado" ou "faltou" antes
-- do início, para toda sessão do painel. Ficam de fora o service role (o site, que cancela
-- pelo link) e a dona das tabelas (migrations e limpeza).

create function public.check_appointment_status_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.status = old.status or current_user in ('service_role', 'postgres') then
    return new;
  end if;

  if not (
    (old.status = 'pendente' and new.status in ('confirmado', 'cancelado'))
    or (old.status = 'confirmado' and new.status in ('realizado', 'faltou', 'cancelado'))
    or (old.status = 'realizado' and new.status = 'faltou')
    or (old.status = 'faltou' and new.status = 'realizado')
  ) then
    raise exception 'mudança de status inválida: % para %', old.status, new.status
      using errcode = 'check_violation';
  end if;

  if new.status in ('realizado', 'faltou') and new.starts_at > now() then
    raise exception 'o atendimento ainda não começou'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function public.check_appointment_status_change() from public, anon, authenticated;

create trigger appointments_check_status
  before update on public.appointments
  for each row execute function public.check_appointment_status_change();

-- O registro de um agendamento passa a guardar o status anterior e o novo (AL-02 AC 10).
-- O resto segue a Q35 (AD-031): em patients, appointments e leads, só os nomes dos campos.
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
    if tg_table_name = 'appointments' and tg_op = 'UPDATE'
       and (old_row -> 'status') is distinct from (new_row -> 'status') then
      detail := detail || jsonb_build_object('status', jsonb_build_object(
        'before', old_row -> 'status', 'after', new_row -> 'status'));
    end if;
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
