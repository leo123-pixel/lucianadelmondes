begin;
create extension if not exists pgtap with schema extensions;

select plan(3);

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

select * from finish();
rollback;
