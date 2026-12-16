-- Seed local do catálogo Beltone (AP-01 AC5). Só para o banco local: nunca roda no remoto.
-- Textos de rótulo, resumo e "Indicado para" de captures/vitrine.png e docs/PRD.md.
-- Quais modelos a clínica trabalha ainda depende da cliente e do distribuidor: o E14
-- barra o lançamento enquanto houver marcador entre colchetes (AD-024).
-- Estilos, bateria, conexão e recursos: das fichas técnicas do kit Beltone (AD-028, T33).
-- "Recarregável" quer dizer que a linha tem versão recarregável. As fichas não trazem a
-- faixa de adaptação em texto, só em gráfico: o grau de perda fica só onde o PRD o afirma.
-- Cores: as fichas dão só a quantidade; os nomes ficam para a cliente.
-- Destaques: Envision, Serene e Rely, os da captura da Home (aprovação de 2026-12-13).

insert into public.hearing_aid_models
  (name, slug, label, summary, description, indicated_for, features, colors,
   hearing_loss_degrees, styles, connectivity, rechargeable, is_discreet, is_active, is_featured, sort_order)
values
  ('Beltone Envision', 'beltone-envision', 'Lançamento',
   'Tecnologia inteligente que transforma o barulho do dia em clareza.',
   'Tecnologia inteligente que transforma o barulho do dia em clareza. [Complemento conforme ficha Beltone]',
   'Quem quer o que há de mais novo na linha',
   array['Versão recarregável de íon-lítio e versões com pilha 312 ou 13',
         'Bluetooth Auracast e transmissão direta de áudio de iPhone e Android',
         'Proteção contra água e poeira IP68',
         'Ajuste fino remoto pelo app Beltone HearMax'],
   '{}', '{}', array['receptor_no_canal'],
   array['bluetooth', 'streaming', 'app'], true, false, true, true, 1),
  ('Beltone Commence', 'beltone-commence', 'Compacto',
   'Design compacto, ajuste confortável e conectividade.',
   'Design compacto, ajuste confortável e conectividade. [Complemento conforme ficha Beltone]',
   'Quem busca discrição e praticidade',
   array['Modelos receptor no canal, intra-auricular e intracanal (CIC)',
         'Versão recarregável de íon-lítio e versões com pilha',
         'Bluetooth Auracast e transmissão direta de áudio de iPhone e Android',
         'Compatível com o app Beltone HearMax'],
   '{}', '{}', array['receptor_no_canal', 'intra_auricular'],
   array['bluetooth', 'streaming', 'app'], true, true, true, false, 2),
  ('Beltone Serene', 'beltone-serene', 'Discreto',
   'Aparelhos minúsculos para uma rotina barulhenta.',
   'Aparelhos minúsculos para uma rotina barulhenta. Para quem quer ouvir as histórias da família sem que o aparelho chame atenção.',
   'Quem tem receio de o aparelho aparecer',
   array['Do intracanal (CIC) ao retroauricular, com versões recarregáveis',
         'Bluetooth Auracast e transmissão direta de áudio de iPhone e Android',
         'Proteção contra água e poeira IP68',
         'Compatível com o app Beltone HearMax'],
   '{}', '{}', array['receptor_no_canal', 'intra_auricular', 'retroauricular'],
   array['bluetooth', 'streaming', 'app'], true, true, true, true, 3),
  ('Beltone Achieve', 'beltone-achieve', 'Ambientes ruidosos',
   'Conversas mais claras mesmo em lugares cheios.',
   'Conversas mais claras mesmo em lugares cheios. [Complemento conforme ficha Beltone]',
   'Vida social e reuniões em grupo',
   array['Modelos receptor no canal, retroauricular e intracanal (CIC)',
         'Versão recarregável de íon-lítio e versões com pilha 312 ou 13',
         'Transmissão direta de áudio',
         'Compatível com o app Beltone HearMax'],
   '{}', '{}', array['receptor_no_canal', 'intra_auricular', 'retroauricular'],
   array['streaming', 'app'], true, false, true, false, 4),
  ('Beltone Amaze', 'beltone-amaze', 'Ajuste remoto',
   'Som claro, recarregável e ajuste à distância pelo app.',
   'Som claro, recarregável e ajuste à distância pelo app. [Complemento conforme ficha Beltone]',
   'Quem valoriza praticidade no dia a dia',
   array['Modelos receptor no canal, retroauricular, intra-auricular e intracanal (CIC)',
         'Versão recarregável com estojo carregador',
         'Bluetooth e transmissão direta de áudio',
         'Compatível com o app Beltone HearMax'],
   '{}', '{}', array['receptor_no_canal', 'intra_auricular', 'retroauricular'],
   array['bluetooth', 'streaming', 'app'], true, false, true, false, 5),
  ('Beltone Rely', 'beltone-rely', 'Essencial',
   'Recarregável, com streaming e várias cores.',
   'Recarregável, com streaming e várias cores. [Complemento conforme ficha Beltone]',
   'Porta de entrada da linha',
   array['Modelos receptor no canal, retroauricular, intra-auricular e intracanal (CIC)',
         'Versão recarregável e versão com pilha 312',
         'Transmissão direta de áudio de iPhone e Android',
         'Compatível com o app Beltone HearMax'],
   '{}', '{}', array['receptor_no_canal', 'intra_auricular', 'retroauricular'],
   array['bluetooth', 'streaming', 'app'], true, false, true, true, 6),
  ('Beltone Boost Ultra', 'beltone-boost-ultra', 'Tecnologia avançada',
   'Som potente com streaming para os dois ouvidos.',
   'Som potente com streaming para os dois ouvidos. [Complemento conforme ficha Beltone]',
   'Perdas mais intensas com conectividade',
   array['Retroauricular Super Power com pilha 675',
         'Bluetooth e transmissão direta de áudio',
         'Revestimento HPF80 NanoBlock e proteção IP68',
         'Compatível com o app Beltone HearPlus [confirmar: a ficha Beltone cita o app HearMax]'],
   '{}', '{}', array['retroauricular'],
   array['bluetooth', 'streaming', 'app'], false, false, true, false, 7),
  ('Beltone Boost Max S', 'beltone-boost-max-s', 'Perdas profundas',
   'Para perdas de moderadas a profundas.',
   'Para perdas de moderadas a profundas. [Complemento conforme ficha Beltone]',
   'Perdas moderadas a profundas',
   array['Retroauricular Super Power recarregável de íon-lítio',
         'Bluetooth Auracast e transmissão direta de áudio',
         'Proteção contra água e poeira IP68',
         'Compatível com o app Beltone HearPlus [confirmar: a ficha Beltone cita o app HearMax]'],
   '{}', array['moderada', 'severa', 'profunda'], array['retroauricular'],
   array['bluetooth', 'streaming', 'app'], true, false, true, false, 8);

-- Ordem: os três primeiros são os da seção "Apps e acessórios" da captura da vitrine.
insert into public.apps_accessories (kind, name, slug, description, is_active, sort_order) values
  ('app', 'Beltone HearMax', 'beltone-hearmax',
   'Controle discreto pelo celular e ajuste remoto com a fonoaudióloga.', true, 1),
  ('app', 'Tinnitus Calmer', 'tinnitus-calmer',
   'Sons e exercícios de relaxamento para conviver melhor com o zumbido.', true, 2),
  ('app', 'Beltone HearPlus', 'beltone-hearplus',
   'Controle pelo celular para os aparelhos das linhas Legend, First e Boost.', true, 4),
  ('accessory', 'Acessórios sem fio', 'acessorios-sem-fio',
   'Transmissor de TV, microfone remoto e controle.', true, 3);

-- Compatibilidade: o HearMax em todos, como dizem as fichas técnicas; o HearPlus no Boost
-- Ultra e no Boost Max S, como diz o PRD (as fichas citam o HearMax: confirmar com a Beltone).
insert into public.model_apps (model_id, app_accessory_id)
select m.id, a.id
from public.hearing_aid_models m
join public.apps_accessories a on a.slug = 'beltone-hearmax'
union all
select m.id, a.id
from public.hearing_aid_models m
join public.apps_accessories a on (m.slug, a.slug) in (
  ('beltone-boost-ultra', 'beltone-hearplus'),
  ('beltone-boost-max-s', 'beltone-hearplus')
);

-- Fotos oficiais do kit Beltone (AD-028), na ordem e com o texto alternativo de
-- public/beltone/FONTES.md. O caminho é relativo a public/.
insert into public.hearing_aid_media (model_id, storage_path, alt, sort_order, source)
select m.id, v.storage_path, v.alt, v.sort_order, 'Beltone'
from (values
  ('beltone-envision', 'beltone/modelos/beltone-envision/01.webp', 'Beltone Envision microRIE na cor azul-marinho', 1),
  ('beltone-envision', 'beltone/modelos/beltone-envision/02.webp', 'Beltone Envision microRIE na cor areia', 2),
  ('beltone-commence', 'beltone/modelos/beltone-commence/01.webp', 'Beltone Commence RIE na cor cinza-prata', 1),
  ('beltone-commence', 'beltone/modelos/beltone-commence/02.webp', 'Família Beltone Commence em três cores', 2),
  ('beltone-commence', 'beltone/modelos/beltone-commence/03.webp', 'Beltone Commence miniRIE no carregador de mesa', 3),
  ('beltone-serene', 'beltone/modelos/beltone-serene/01.webp', 'Beltone Serene microRIE na cor champanhe', 1),
  ('beltone-serene', 'beltone/modelos/beltone-serene/02.webp', 'Portfólio completo Beltone Serene, dos intra-auriculares aos retroauriculares', 2),
  ('beltone-serene', 'beltone/modelos/beltone-serene/03.webp', 'Família Beltone Serene lado a lado', 3),
  ('beltone-serene', 'beltone/modelos/beltone-serene/04.webp', 'Beltone Serene CIC, intracanal, em seis tons de pele', 4),
  ('beltone-achieve', 'beltone/modelos/beltone-achieve/01.webp', 'Beltone Achieve miniRIE na cor preta', 1),
  ('beltone-achieve', 'beltone/modelos/beltone-achieve/02.webp', 'Beltone Achieve retroauricular na cor bronze', 2),
  ('beltone-achieve', 'beltone/modelos/beltone-achieve/03.webp', 'Beltone Achieve CIC, intracanal, em seis tons de pele', 3),
  ('beltone-amaze', 'beltone/modelos/beltone-amaze/01.webp', 'Beltone Amaze RIE na cor grafite', 1),
  ('beltone-amaze', 'beltone/modelos/beltone-amaze/02.webp', 'Beltone Amaze RIE nas cores disponíveis', 2),
  ('beltone-amaze', 'beltone/modelos/beltone-amaze/03.webp', 'Estojo carregador do Beltone Amaze aberto', 3),
  ('beltone-rely', 'beltone/modelos/beltone-rely/01.webp', 'Beltone Rely RIE na cor grafite', 1),
  ('beltone-rely', 'beltone/modelos/beltone-rely/02.webp', 'Beltone Rely RIE nas cores disponíveis', 2),
  ('beltone-rely', 'beltone/modelos/beltone-rely/03.webp', 'Beltone Rely retroauricular na cor grafite', 3),
  ('beltone-rely', 'beltone/modelos/beltone-rely/04.webp', 'Carregador de mesa do Beltone Rely', 4),
  ('beltone-boost-ultra', 'beltone/modelos/beltone-boost-ultra/01.webp', 'Beltone Boost Ultra retroauricular preto fosco', 1),
  ('beltone-boost-ultra', 'beltone/modelos/beltone-boost-ultra/02.webp', 'Par de Beltone Boost Ultra', 2),
  ('beltone-boost-ultra', 'beltone/modelos/beltone-boost-ultra/03.webp', 'Beltone Boost Ultra nas cores disponíveis', 3),
  ('beltone-boost-max-s', 'beltone/modelos/beltone-boost-max-s/01.webp', 'Beltone Boost Max S na cor preta', 1),
  ('beltone-boost-max-s', 'beltone/modelos/beltone-boost-max-s/02.webp', 'Beltone Boost Max S na cor grafite', 2),
  ('beltone-boost-max-s', 'beltone/modelos/beltone-boost-max-s/03.webp', 'Beltone Boost Max S na cor areia', 3)
) as v (slug, storage_path, alt, sort_order)
join public.hearing_aid_models m on m.slug = v.slug;

-- Categorias do blog (AD-014): as 5 da tela mais "Tecnologia em aparelhos auditivos".
insert into public.categories (name, slug, sort_order) values
  ('Perda auditiva', 'perda-auditiva', 1),
  ('Aparelhos auditivos', 'aparelhos-auditivos', 2),
  ('Tecnologia em aparelhos auditivos', 'tecnologia-em-aparelhos-auditivos', 3),
  ('Zumbido', 'zumbido', 4),
  ('Saúde auditiva no trabalho', 'saude-auditiva-no-trabalho', 5),
  ('Prevenção e proteção', 'prevencao-e-protecao', 6);

-- Tipos de atendimento (Q33, AD-031). Teleconsulta é modalidade (AD-013), não tipo.
-- Os 4 com duração aprovada são agendáveis online. Seleção e teste e manutenção e
-- limpeza ficam só na agenda interna, com duração provisória, até a Luciana confirmar.
insert into public.appointment_types
  (name, slug, description, duration_minutes, allows_presential, allows_teleconsult, bookable_online, sort_order) values
  ('Avaliação auditiva', 'avaliacao-auditiva', 'Conversa, exames e resultado explicado', 40, true, true, true, 1),
  ('Seleção e teste de aparelho', 'selecao-e-teste-de-aparelho', null, 60, true, false, false, 2),
  ('Adaptação de aparelho', 'adaptacao', 'Seleção, ajuste e orientação de uso', 60, true, false, true, 3),
  ('Retorno e acompanhamento', 'retorno-e-ajuste', 'Para quem já é paciente', 30, true, true, true, 4),
  ('Manutenção e limpeza', 'manutencao-e-limpeza', null, 30, true, false, false, 5),
  ('Tampão sob medida', 'tampao', 'Natação, EPI ou pós-cirúrgico', 30, true, false, true, 6);

-- Disponibilidade local (Q34, AD-031): segunda a sexta, 08:00 a 12:00 e 13:30 a 18:00,
-- no fuso America/Campo_Grande. Só para o E5 ter com o que testar: produção começa sem
-- regra até a Luciana cadastrar o horário dela.
insert into public.availability_rules (weekday, start_time, end_time)
select d, t.inicio, t.fim
from generate_series(1, 5) d,
  (values ('08:00'::time, '12:00'::time), ('13:30'::time, '18:00'::time)) t (inicio, fim);

-- Artigos de exemplo do blog (Q50, AD-036): os 7 de captures/blog.png, publicados, do mais
-- novo (o destaque) ao mais antigo, com título, resumo, categoria, minutos e frase da capa
-- da captura. O cartão "Exames" da captura vai para "Perda auditiva" (AD-014). O texto de
-- "5 sinais" é o de captures/artigo.png, com a figura do audiograma ilustrativo (desenho
-- próprio, public/img/blog/audiograma-ilustrativo.svg); os outros são marcadores. O E14 troca
-- pelos reais.
insert into public.posts
  (title, slug, excerpt, cover_title, content_html, category_id, sources, status, published_at, reading_minutes)
select v.title, v.slug, v.excerpt, v.cover_title, v.content_html, c.id,
  '["[Referências científicas citadas no artigo, conforme o Código de Ética da Fonoaudiologia]"]'::jsonb,
  'published', v.published_at::timestamptz, v.reading_minutes
from (values
  ('5 sinais de que você não está ouvindo bem', '5-sinais-de-que-voce-nao-esta-ouvindo-bem',
   'Quase ninguém percebe a própria perda auditiva. Ela é gradual e silenciosa, e quem nota primeiro costuma ser a família.',
   null,
   '<p>Pedir para repetir várias vezes ao dia não é falta de atenção. Costuma ser audição. Se você se reconhecer em dois ou mais destes sinais, vale investigar.</p>'
   || '<h2>1. Você pede para repetirem</h2>'
   || '<p>[Texto do artigo escrito ou aprovado pela Luciana. Parágrafos curtos, linha de 60 a 75 caracteres, sem jargão.]</p>'
   || '<h2>2. A TV está sempre mais alta</h2>'
   || '<p>Se as pessoas em casa reclamam do volume e, para você, está normal, pode ser sinal de que os sons agudos já estão comprometidos.</p>'
   || '<figure><img src="/img/blog/audiograma-ilustrativo.svg" alt="Audiograma ilustrativo com queda nas frequências agudas" width="600" height="220">'
   || '<figcaption>Fig. 01 · Audiograma ilustrativo · queda nas frequências agudas</figcaption></figure>'
   || '<h2>3. Ambientes cheios cansam</h2>'
   || '<p>[Texto do artigo.]</p>'
   || '<h2>4. O zumbido aparece com frequência</h2>'
   || '<p>[Texto do artigo.]</p>'
   || '<h2>5. Você fala mais alto sem perceber</h2>'
   || '<p>Não significa que você precisa de aparelho. Significa que vale entender o que está acontecendo, e isso começa com uma audiometria.</p>',
   'perda-auditiva', '2026-11-28 12:00:00+00', 5),
  ('Como ler um audiograma sem precisar de tradução', 'como-ler-um-audiograma-sem-precisar-de-traducao',
   'Frequências, decibéis e o que a curva diz sobre a sua rotina.', 'O que o seu audiograma diz',
   '<p>[Texto do artigo.]</p>', 'perda-auditiva', '2026-11-25 12:00:00+00', 6),
  ('PAIR: irreversível e totalmente evitável', 'pair-irreversivel-e-totalmente-evitavel',
   'O que a empresa ganha com um programa de conservação auditiva.', 'Ouvir bem é trabalhar seguro',
   '<p>[Texto do artigo.]</p>', 'saude-auditiva-no-trabalho', '2026-11-21 12:00:00+00', 7),
  ('Aparelho auditivo deixa a pessoa dependente?', 'aparelho-auditivo-deixa-a-pessoa-dependente',
   'O que acontece de verdade no cérebro durante a adaptação.', 'Mito ou verdade',
   '<p>[Texto do artigo.]</p>', 'aparelhos-auditivos', '2026-11-18 12:00:00+00', 4),
  ('Zumbido no ouvido: quando investigar', 'zumbido-no-ouvido-quando-investigar',
   'Situações em que vale procurar uma avaliação.', 'Zumbido',
   '<p>[Texto do artigo.]</p>', 'zumbido', '2026-11-14 12:00:00+00', 5),
  ('Por que ouvir não é o mesmo que entender', 'por-que-ouvir-nao-e-o-mesmo-que-entender',
   'A diferença entre volume e clareza da fala.', 'Escuto, mas não entendo',
   '<p>[Texto do artigo.]</p>', 'perda-auditiva', '2026-11-11 12:00:00+00', 5),
  ('Tampão sob medida: quando faz diferença', 'tampao-sob-medida-quando-faz-diferenca',
   'Natação, EPI e pós-cirúrgico.', 'Natação e ouvidos',
   '<p>[Texto do artigo.]</p>', 'prevencao-e-protecao', '2026-11-07 12:00:00+00', 3)
) as v (title, slug, excerpt, cover_title, content_html, category_slug, published_at, reading_minutes)
join public.categories c on c.slug = v.category_slug;
