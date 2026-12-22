-- E9: gravação de um modelo pelo painel (VL-02). Os campos e os apps mudam juntos, numa
-- transação. `p_data` traz os campos do formulário e, na criação, o endereço (`slug`).
-- Devolve 'criado', 'repetido' (o mesmo envio de novo), 'salvo' ou 'mudou' (outra janela
-- gravou depois que a tela abriu; nada muda).

create function public.save_model(p_id uuid, p_version timestamptz, p_data jsonb, p_apps uuid[])
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_result text;
  v_degrees text[] := array(select jsonb_array_elements_text(p_data -> 'hearing_loss_degrees'));
  v_styles text[] := array(select jsonb_array_elements_text(p_data -> 'styles'));
  v_features text[] := array(select jsonb_array_elements_text(p_data -> 'features'));
  v_colors text[] := array(select jsonb_array_elements_text(p_data -> 'colors'));
  v_connectivity text[] := array(select jsonb_array_elements_text(p_data -> 'connectivity'));
begin
  if not public.is_admin() then
    raise exception 'só o admin altera a vitrine'
      using errcode = 'insufficient_privilege';
  end if;

  if p_version is null then
    -- Dois modelos novos ao mesmo tempo não ficam com a mesma posição.
    perform pg_advisory_xact_lock(hashtext('hearing_aid_models.sort_order'));
    insert into public.hearing_aid_models
      (id, slug, name, label, summary, description, indicated_for, technology_level,
       hearing_loss_degrees, styles, features, colors, rechargeable, connectivity,
       is_discreet, sort_order)
    values
      (p_id, p_data ->> 'slug', p_data ->> 'name', p_data ->> 'label', p_data ->> 'summary',
       p_data ->> 'description', p_data ->> 'indicated_for', p_data ->> 'technology_level',
       v_degrees, v_styles, v_features, v_colors, (p_data ->> 'rechargeable')::boolean,
       v_connectivity, (p_data ->> 'is_discreet')::boolean,
       (select coalesce(max(sort_order), 0) + 1 from public.hearing_aid_models))
    on conflict (id) do nothing;
    if not found then
      return 'repetido';
    end if;
    v_result := 'criado';
  else
    update public.hearing_aid_models
       set name = p_data ->> 'name',
           label = p_data ->> 'label',
           summary = p_data ->> 'summary',
           description = p_data ->> 'description',
           indicated_for = p_data ->> 'indicated_for',
           technology_level = p_data ->> 'technology_level',
           hearing_loss_degrees = v_degrees,
           styles = v_styles,
           features = v_features,
           colors = v_colors,
           rechargeable = (p_data ->> 'rechargeable')::boolean,
           connectivity = v_connectivity,
           is_discreet = (p_data ->> 'is_discreet')::boolean
     where id = p_id and updated_at = p_version;
    if not found then
      return 'mudou';
    end if;
    v_result := 'salvo';
  end if;

  delete from public.model_apps
   where model_id = p_id and app_accessory_id <> all (p_apps);
  insert into public.model_apps (model_id, app_accessory_id)
  select p_id, a from unnest(p_apps) a
  on conflict do nothing;
  return v_result;
end;
$$;

revoke execute on function public.save_model(uuid, timestamptz, jsonb, uuid[])
  from public, anon, service_role;
grant execute on function public.save_model(uuid, timestamptz, jsonb, uuid[]) to authenticated;
