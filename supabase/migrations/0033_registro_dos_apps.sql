-- E9: marcar ou desmarcar um app de um modelo também fica no registro (VL-02 AC 11).
-- `model_apps` não tem `id`: o registro usa o do modelo, com a linha antes ou depois.

create function public.write_model_apps_audit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_log (actor_id, action, entity, entity_id, diff)
  values (
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    case when tg_op = 'DELETE' then old.model_id else new.model_id end,
    jsonb_build_object(
      'before', case when tg_op <> 'INSERT' then to_jsonb(old) end,
      'after', case when tg_op <> 'DELETE' then to_jsonb(new) end
    )
  );
  return null;
end;
$$;

revoke execute on function public.write_model_apps_audit() from public, anon, authenticated;

create trigger model_apps_audit after insert or update or delete on public.model_apps
  for each row execute function public.write_model_apps_audit();
