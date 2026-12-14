begin;
create extension if not exists pgtap with schema extensions;

select plan(6);

-- C5 (AP-01 AC5): os 8 modelos do PRD, ativos, com rótulo, resumo e "Indicado para" da
-- captura da vitrine, na ordem da captura; e os apps HearMax, Tinnitus Calmer e HearPlus.
select ok(
  (
    select array_agg(name || '|' || label || '|' || summary || '|' || indicated_for order by sort_order)
    from public.hearing_aid_models where is_active
  ) = array[
    'Beltone Envision|Lançamento|Tecnologia inteligente que transforma o barulho do dia em clareza.|Quem quer o que há de mais novo na linha',
    'Beltone Commence|Compacto|Design compacto, ajuste confortável e conectividade.|Quem busca discrição e praticidade',
    'Beltone Serene|Discreto|Aparelhos minúsculos para uma rotina barulhenta.|Quem tem receio de o aparelho aparecer',
    'Beltone Achieve|Ambientes ruidosos|Conversas mais claras mesmo em lugares cheios.|Vida social e reuniões em grupo',
    'Beltone Amaze|Ajuste remoto|Som claro, recarregável e ajuste à distância pelo app.|Quem valoriza praticidade no dia a dia',
    'Beltone Rely|Essencial|Recarregável, com streaming e várias cores.|Porta de entrada da linha',
    'Beltone Boost Ultra|Tecnologia avançada|Som potente com streaming para os dois ouvidos.|Perdas mais intensas com conectividade',
    'Beltone Boost Max S|Perdas profundas|Para perdas de moderadas a profundas.|Perdas moderadas a profundas'
  ]
  and (select count(*) from public.hearing_aid_models) = 8
  and (
    select array_agg(name order by sort_order) from public.apps_accessories
    where is_active and kind = 'app'
  ) = array['Beltone HearMax', 'Tinnitus Calmer', 'Beltone HearPlus'],
  'seed creates the eight PRD models and the three apps'
);

select is(
  (select array_agg(slug order by sort_order) from public.hearing_aid_models where is_featured),
  array['beltone-envision', 'beltone-serene', 'beltone-rely'],
  'seed features envision serene and rely'
);

select is(
  (select count(*) from public.apps_accessories where is_active and kind = 'accessory'),
  1::bigint,
  'seed has the wireless accessories item'
);

-- AP-01, AD-028: todo modelo tem ao menos uma foto oficial, com texto alternativo e a
-- Beltone como fonte.
select is(
  (
    select count(*) from public.hearing_aid_models m
    where not exists (
      select 1 from public.hearing_aid_media h
      where h.model_id = m.id and length(trim(h.alt)) > 0 and h.source = 'Beltone'
    )
  ),
  0::bigint,
  'every seed model has an official Beltone photo with alt text'
);

-- C45 (DB-08 AC1): categorias da AD-014, tipos de Q33 e regras locais de Q34.
select is(
  (select string_agg(slug, ',' order by sort_order) from public.categories)
  || ' | ' ||
  (select string_agg(slug || ':' || duration_minutes || ':'
                     || case when allows_presential then 'p' else '' end
                     || case when allows_teleconsult then 't' else '' end || ':'
                     || case when bookable_online then 'online' else 'interno' end,
                     ',' order by sort_order)
     from public.appointment_types where is_active)
  || ' | ' ||
  (select string_agg(weekday || ' ' || to_char(start_time, 'HH24:MI') || '-'
                     || to_char(end_time, 'HH24:MI'), ',' order by weekday, start_time)
     from public.availability_rules)
  || ' | ' || (select count(*) from public.hearing_aid_models)
  || ' ' || (select count(*) from public.apps_accessories where kind = 'app'),
  'perda-auditiva,aparelhos-auditivos,tecnologia-em-aparelhos-auditivos,zumbido,'
  || 'saude-auditiva-no-trabalho,prevencao-e-protecao'
  || ' | avaliacao-auditiva:40:pt:online,selecao-e-teste-de-aparelho:60:p:interno,'
  || 'adaptacao:60:p:online,retorno-e-ajuste:30:pt:online,manutencao-e-limpeza:30:p:interno,'
  || 'tampao:30:p:online'
  || ' | 1 08:00-12:00,1 13:30-18:00,2 08:00-12:00,2 13:30-18:00,3 08:00-12:00,3 13:30-18:00,'
  || '4 08:00-12:00,4 13:30-18:00,5 08:00-12:00,5 13:30-18:00'
  || ' | 8 3',
  'seed creates categories appointment types and local rules'
);

-- C57 (BK-07 AC 5, Q40): os tipos online levam os nomes e as descrições da captura de
-- /agendar; os 2 tipos internos mantêm o nome do PRD.
select is(
  (select string_agg(slug || '=' || name || '/' || coalesce(description, '-'), ' ; ' order by sort_order)
     from public.appointment_types where is_active),
  'avaliacao-auditiva=Avaliação auditiva/Conversa, exames e resultado explicado ; '
  || 'selecao-e-teste-de-aparelho=Seleção e teste de aparelho/- ; '
  || 'adaptacao=Adaptação de aparelho/Seleção, ajuste e orientação de uso ; '
  || 'retorno-e-ajuste=Retorno e acompanhamento/Para quem já é paciente ; '
  || 'manutencao-e-limpeza=Manutenção e limpeza/- ; '
  || 'tampao=Tampão sob medida/Natação, EPI ou pós-cirúrgico',
  'seed types carry the q40 names and descriptions'
);

select * from finish();
rollback;
