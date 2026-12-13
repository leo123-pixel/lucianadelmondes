-- Seed local do catálogo Beltone (AP-01 AC5). Só para o banco local: nunca roda no remoto.
-- Textos de rótulo, resumo e "Indicado para" de captures/vitrine.png e docs/PRD.md.
-- Quais modelos a clínica trabalha ainda depende da cliente e do distribuidor: o E14
-- barra o lançamento enquanto houver marcador entre colchetes (AD-024).
-- Campos dos filtros: só o que a captura e o PRD dizem; o resto fica false ou vazio
-- até as fichas técnicas do kit Beltone (AD-028, T33).
-- Destaques: Envision, Serene e Rely, os da captura da Home (aprovação de 2026-12-13).

insert into public.hearing_aid_models
  (name, slug, label, summary, description, indicated_for, features, colors,
   hearing_loss_degrees, connectivity, rechargeable, is_discreet, is_active, is_featured, sort_order)
values
  ('Beltone Envision', 'beltone-envision', 'Lançamento',
   'Tecnologia inteligente que transforma o barulho do dia em clareza.',
   'Tecnologia inteligente que transforma o barulho do dia em clareza. [Complemento conforme ficha Beltone]',
   'Quem quer o que há de mais novo na linha',
   array['[Recurso 1 conforme ficha Beltone]', '[Recurso 2 conforme ficha Beltone]'],
   '{}', '{}', '{}', false, false, true, true, 1),
  ('Beltone Commence', 'beltone-commence', 'Compacto',
   'Design compacto, ajuste confortável e conectividade.',
   'Design compacto, ajuste confortável e conectividade. [Complemento conforme ficha Beltone]',
   'Quem busca discrição e praticidade',
   array['[Recurso 1 conforme ficha Beltone]', '[Recurso 2 conforme ficha Beltone]'],
   '{}', '{}', '{}', false, true, true, false, 2),
  ('Beltone Serene', 'beltone-serene', 'Discreto',
   'Aparelhos minúsculos para uma rotina barulhenta.',
   'Aparelhos minúsculos para uma rotina barulhenta. Para quem quer ouvir as histórias da família sem que o aparelho chame atenção.',
   'Quem tem receio de o aparelho aparecer',
   array['[Recurso 1 conforme ficha Beltone]', '[Recurso 2 conforme ficha Beltone]', 'Compatível com o app Beltone HearMax [confirmar]'],
   '{}', '{}', '{}', false, true, true, true, 3),
  ('Beltone Achieve', 'beltone-achieve', 'Ambientes ruidosos',
   'Conversas mais claras mesmo em lugares cheios.',
   'Conversas mais claras mesmo em lugares cheios. [Complemento conforme ficha Beltone]',
   'Vida social e reuniões em grupo',
   array['[Recurso 1 conforme ficha Beltone]', '[Recurso 2 conforme ficha Beltone]'],
   '{}', '{}', '{}', false, false, true, false, 4),
  ('Beltone Amaze', 'beltone-amaze', 'Ajuste remoto',
   'Som claro, recarregável e ajuste à distância pelo app.',
   'Som claro, recarregável e ajuste à distância pelo app. [Complemento conforme ficha Beltone]',
   'Quem valoriza praticidade no dia a dia',
   array['[Recurso 1 conforme ficha Beltone]', 'Compatível com o app Beltone HearMax'],
   '{}', '{}', array['app'], true, false, true, false, 5),
  ('Beltone Rely', 'beltone-rely', 'Essencial',
   'Recarregável, com streaming e várias cores.',
   'Recarregável, com streaming e várias cores. [Complemento conforme ficha Beltone]',
   'Porta de entrada da linha',
   array['[Recurso 1 conforme ficha Beltone]', '[Recurso 2 conforme ficha Beltone]'],
   '{}', '{}', array['streaming'], true, false, true, true, 6),
  ('Beltone Boost Ultra', 'beltone-boost-ultra', 'Tecnologia avançada',
   'Som potente com streaming para os dois ouvidos.',
   'Som potente com streaming para os dois ouvidos. [Complemento conforme ficha Beltone]',
   'Perdas mais intensas com conectividade',
   array['[Recurso 1 conforme ficha Beltone]', 'Compatível com o app Beltone HearPlus'],
   '{}', '{}', array['streaming'], false, false, true, false, 7),
  ('Beltone Boost Max S', 'beltone-boost-max-s', 'Perdas profundas',
   'Para perdas de moderadas a profundas.',
   'Para perdas de moderadas a profundas. [Complemento conforme ficha Beltone]',
   'Perdas moderadas a profundas',
   array['[Recurso 1 conforme ficha Beltone]', 'Compatível com o app Beltone HearPlus'],
   '{}', array['moderada', 'severa', 'profunda'], '{}', false, false, true, false, 8);

insert into public.apps_accessories (kind, name, slug, description, is_active, sort_order) values
  ('app', 'Beltone HearMax', 'beltone-hearmax',
   'Controle discreto pelo celular e ajuste remoto com a fonoaudióloga.', true, 1),
  ('app', 'Tinnitus Calmer', 'tinnitus-calmer',
   'Sons e exercícios de relaxamento para conviver melhor com o zumbido.', true, 2),
  ('app', 'Beltone HearPlus', 'beltone-hearplus',
   'Controle pelo celular para os aparelhos das linhas Legend, First e Boost.', true, 3),
  ('accessory', 'Acessórios sem fio', 'acessorios-sem-fio',
   'Transmissor de TV, microfone remoto e controle.', true, 4);

-- Compatibilidade que o PRD afirma. O resto chega com as fichas técnicas (T33).
insert into public.model_apps (model_id, app_accessory_id)
select m.id, a.id
from public.hearing_aid_models m
join public.apps_accessories a on (m.slug, a.slug) in (
  ('beltone-amaze', 'beltone-hearmax'),
  ('beltone-boost-ultra', 'beltone-hearplus'),
  ('beltone-boost-max-s', 'beltone-hearplus')
);
