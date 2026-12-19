-- E8: mudança de status pelo painel (AL-02). Quatro peças:
--   1. trigger que recusa, para sessões (authenticated e anon), mudanças fora da lista:
--      pendente → confirmado, cancelado; confirmado → realizado, faltou, cancelado;
--      realizado ↔ faltou; cancelado é final; realizado e faltou só depois do início.
--      O service role e as funções do E5 (que rodam como service role) não passam por ela.
--   2. change_appointment_status(p_id, p_de, p_para): grava só se o status gravado ainda é
--      p_de e devolve ok, same (envio duplo), changed (mudou em outra janela) ou not_found.
--   3. ao virar cancelado, os links do paciente deixam de valer (como cancel_appointment).
--   4. audit_log de appointments guarda o status antes e depois (status não é dado pessoal).

create function public.appointments_status_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('authenticated', 'anon') or new.status = old.status then
    return new;
  end if;

  if not (
    (old.status = 'pendente' and new.status in ('confirmado', 'cancelado'))
    or (old.status = 'confirmado' and new.status in ('realizado', 'faltou', 'cancelado'))
    or (old.status = 'realizado' and new.status = 'faltou')
    or (old.status = 'faltou' and new.status = 'realizado')
  ) then
    raise exception 'mudança de status não permitida: % → %', old.status, new.status
      using errcode = 'check_violation';
  end if;

  if new.status in ('realizado', 'faltou') and new.starts_at > now() then
    raise exception 'realizado e faltou só depois do início'
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

create trigger appointments_status_transition
  before update of status on public.appointments
  for each row execute function public.appointments_status_transition();

create function public.change_appointment_status(
  p_id uuid,
  p_de public.appointment_status,
  p_para public.appointment_status
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_atual public.appointment_status;
begin
  select a.status into v_atual
    from public.appointments a
   where a.id = p_id
   for update;
  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  if v_atual = p_para then
    return jsonb_build_object('status', 'same');
  end if;

  if v_atual <> p_de then
    return jsonb_build_object('status', 'changed', 'atual', v_atual);
  end if;

  begin
    update public.appointments set status = p_para where id = p_id;
  exception
    when check_violation then
      return jsonb_build_object('status', 'changed', 'atual', v_atual);
  end;

  return jsonb_build_object('status', 'ok');
end;
$$;

revoke execute on function public.change_appointment_status(uuid, public.appointment_status,
  public.appointment_status) from public, anon;
grant execute on function public.change_appointment_status(uuid, public.appointment_status,
  public.appointment_status) to authenticated;

-- security definer: booking_tokens não tem política para a equipe.
create function public.expire_tokens_on_cancel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'cancelado' and old.status <> 'cancelado' then
    update public.booking_tokens
       set used_at = now()
     where appointment_id = new.id and used_at is null;
  end if;
  return null;
end;
$$;

revoke execute on function public.expire_tokens_on_cancel() from public, anon, authenticated;

create trigger appointments_expire_tokens_on_cancel
  after update of status on public.appointments
  for each row execute function public.expire_tokens_on_cancel();

-- Igual à 0015, com o status antes e depois em appointments quando ele muda.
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
