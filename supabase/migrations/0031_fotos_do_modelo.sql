-- E9: as regras das fotos valem no banco, não só na tela (VL-02 AC 13; VL-03 AC 9 e 11).
-- Modelo sem foto não aparece no site, cada modelo tem até 8 fotos e a última foto de um
-- modelo ativo não sai. Como na 0029, ficam de fora o service role e a dona das tabelas
-- (seed, migrations, limpeza e a cascata ao apagar um modelo).

create function public.check_model_has_photo()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user in ('service_role', 'postgres') then
    return new;
  end if;
  if new.is_active and (tg_op = 'INSERT' or not old.is_active)
     and not exists (select 1 from public.hearing_aid_media where model_id = new.id) then
    raise exception 'modelo sem foto não aparece no site'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create function public.check_model_photos()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_active boolean;
  v_count integer;
begin
  if current_user in ('service_role', 'postgres') then
    return coalesce(new, old);
  end if;
  if tg_op = 'UPDATE' then
    if new.model_id <> old.model_id then
      raise exception 'a foto não muda de modelo' using errcode = 'check_violation';
    end if;
    return new;
  end if;

  -- A linha do modelo é a trava: duas gravações ao mesmo tempo contam uma depois da outra.
  select is_active into v_active
    from public.hearing_aid_models
   where id = coalesce(new.model_id, old.model_id)
     for update;
  select count(*) into v_count
    from public.hearing_aid_media
   where model_id = coalesce(new.model_id, old.model_id);

  if tg_op = 'INSERT' then
    if v_count >= 8 then
      raise exception 'no máximo 8 fotos por modelo' using errcode = 'check_violation';
    end if;
    return new;
  end if;
  if v_active and v_count <= 1 then
    raise exception 'a única foto de um modelo ativo não sai' using errcode = 'check_violation';
  end if;
  return old;
end;
$$;

revoke all on function public.check_model_has_photo() from public, anon, authenticated;
revoke all on function public.check_model_photos() from public, anon, authenticated;

create trigger hearing_aid_models_has_photo
  before insert or update on public.hearing_aid_models
  for each row execute function public.check_model_has_photo();

create trigger hearing_aid_media_photos
  before insert or update or delete on public.hearing_aid_media
  for each row execute function public.check_model_photos();
