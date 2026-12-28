-- Tipos de atendimento (Q33, AD-031; nomes e descrições de Q40, AD-033). Teleconsulta é
-- modalidade (AD-013), não tipo. Os 4 com duração aprovada são agendáveis online. Seleção e
-- teste e manutenção e limpeza ficam só na agenda interna, com duração provisória, até a
-- Luciana confirmar. Um tipo que já exista fica como está. Os horários de atendimento não
-- entram aqui: a Luciana cadastra os dela no painel.
insert into public.appointment_types
  (name, slug, description, duration_minutes, allows_presential, allows_teleconsult, bookable_online, sort_order) values
  ('Avaliação auditiva', 'avaliacao-auditiva', 'Conversa, exames e resultado explicado', 40, true, true, true, 1),
  ('Seleção e teste de aparelho', 'selecao-e-teste-de-aparelho', null, 60, true, false, false, 2),
  ('Adaptação de aparelho', 'adaptacao', 'Seleção, ajuste e orientação de uso', 60, true, false, true, 3),
  ('Retorno e acompanhamento', 'retorno-e-ajuste', 'Para quem já é paciente', 30, true, true, true, 4),
  ('Manutenção e limpeza', 'manutencao-e-limpeza', null, 30, true, false, false, 5),
  ('Tampão sob medida', 'tampao', 'Natação, EPI ou pós-cirúrgico', 30, true, false, true, 6)
on conflict (slug) do nothing;
