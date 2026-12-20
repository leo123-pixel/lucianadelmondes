# E8 Admin: agenda (mínimo da Etapa 1) Specification

**Approved**: 2026-12-19 - user: "Aprovo o plano da etapa 8 (agenda no painel), pode seguir." (resposta a "Aprova o spec do E8?")

## Problem Statement

Pacientes já agendam pelo site (E5), mas a clínica não tem onde ver os agendamentos, mudar o status, definir os horários de atendimento nem bloquear um período. Hoje os horários e as regras só mudam direto no banco. O painel do E7 tem a moldura e a página da Agenda vazia.

## Goals

- [ ] A Luciana vê os agendamentos de hoje em diante, abre um deles e muda o status seguindo só as mudanças válidas.
- [ ] A Luciana define os horários por dia da semana e as regras de antecedência, reagendamento e intervalo, e o site passa a oferecer só esses horários.
- [ ] A Luciana bloqueia um dia, vários dias ou algumas horas, e esses horários somem do site.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Calendário dia, semana e mês da captura 12 (E8-05) | Etapa 2 (AD-045, 1) |
| Agendamento manual e "+ Agendamento" (E8-06) | Etapa 2 (AD-045, 1) |
| Reagendar pela clínica | Etapa 2 (AD-045, 1); o paciente já reagenda pelo link do e-mail (E5) |
| Tipos de atendimento no painel (E8-04) | Etapa 2; os tipos seguem no banco |
| Pacientes e exclusão a pedido (E8-07) | Etapa 2 |
| Exportação CSV (E8-08) | Etapa 2 |
| Sincronização com o Google Agenda (E8-09) e o cartão "Sincronizado com Google Agenda" | Etapa 2 (AD-017, AD-045, 1) |
| Regras com data de início e fim (`valid_from`, `valid_to`) | Etapa 2; as regras do painel valem sem prazo |
| Conta da recepção | Etapa 2 (AD-043, 1) |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Forma da Agenda | Lista com o painel "Atendimento selecionado" ao lado, em 1024 px ou mais; abaixo disso, o painel abre abaixo da lista, no lugar dela | AD-045, 1 | y - AD-045 |
| Lista | De hoje (00:00 em Campo Grande) em diante, em ordem de início; filtros "Hoje", "Próximos 7 dias", "Próximos 30 dias", "Passados" (do mais recente ao mais antigo) e status; 50 por página | AD-045, 2 | y - AD-045 |
| Mudanças de status | pendente → confirmado, cancelado; confirmado → realizado, faltou, cancelado; realizado ↔ faltou; cancelado é final; realizado e faltou só depois do início | AD-045, 3 | y - AD-045 |
| E-mails | Cancelar pela clínica manda o e-mail de cancelamento do E6 ao paciente; nenhuma outra mudança manda e-mail | AD-045, 4 | y - AD-045 |
| Disponibilidade | Faixas por dia da semana, antecedência mínima (0 a 168 h), prazo de reagendamento (0 a 168 h), intervalo de 15, 20, 30, 45 ou 60 minutos | AD-045, 5; colunas de `settings` e `availability_rules` | y - AD-045 |
| Bloqueios | Dia inteiro (00:00 a 24:00 em Campo Grande), vários dias, ou horas de um dia; motivo opcional de até 200 caracteres | AD-045, 6 | y - AD-045 |
| WhatsApp | Mascarado como "(67) 9 ····-····" (DDD e primeiro dígito à mostra); o botão abre `https://wa.me/<número>` | AD-045, 8; captura 12 | y - AD-045 |
| Quem usa | Admin; as políticas RLS já deixam a equipe ler e o admin escrever regras, e a equipe mexer em bloqueios | AD-016, AD-043 | y - AD-043 |
| Textos novos | As frases entre aspas deste spec que a captura não traz são propostas para a Luciana revisar | Padrão dos E5 e E6 (AD-024) | y - aprovação da spec |

**Open questions:** none.

---

## User Stories

### P1: Lista de agendamentos ⭐ MVP

**User Story**: Como fonoaudióloga, quero ver os agendamentos em ordem e abrir cada um para saber quem vem, quando e para quê.

**Why P1**: Sem a lista, a clínica não sabe quem agendou pelo site (E8-03).

**Acceptance Criteria**:

1. WHEN a equipe abre `/admin/agenda` THEN the system SHALL listar os agendamentos que começam de hoje (00:00 em America/Campo_Grande) em diante, em ordem de início, com a página em `.specs/features/e08-admin-agenda/captures/admin-agenda.png` no topo, no painel e no cartão "Disponibilidade", e a lista no lugar da grade (AD-045, 1).
2. The system SHALL mostrar em cada linha o dia e a hora em America/Campo_Grande, o nome, o tipo de atendimento, "Presencial" ou "Teleconsulta", o status, o modelo de interesse quando houver e a origem quando houver.
3. WHEN a equipe escolhe o período "Hoje", "Próximos 7 dias", "Próximos 30 dias" ou "Passados" THEN the system SHALL listar só os agendamentos desse período, os passados do mais recente ao mais antigo.
4. WHEN a equipe escolhe um status no filtro THEN the system SHALL listar só os agendamentos com esse status dentro do período escolhido.
5. WHEN o período e o filtro têm mais de 50 agendamentos THEN the system SHALL mostrar 50 por página com "Anteriores" e "Próximos".
6. WHEN nenhum agendamento cabe no período e no filtro THEN the system SHALL mostrar "Nenhum agendamento neste período."
7. WHEN a equipe escolhe uma linha THEN the system SHALL abrir o painel "Atendimento selecionado" com o nome, o tipo e a modalidade, "Quando", "WhatsApp" mascarado, "Status", "Alterar status", os botões "WhatsApp" e a frase "Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes."
8. WHEN a equipe usa o botão "WhatsApp" do painel THEN the system SHALL abrir `https://wa.me/<número do paciente>` em outra aba.
9. The system SHALL mostrar o WhatsApp do paciente na página só mascarado, com o DDD e o primeiro dígito à mostra.
10. WHILE a janela tem menos de 1024 px the system SHALL mostrar o painel abaixo da lista, com "Voltar para a lista", sem rolagem lateral a partir de 360 px.

**Independent Test**: Com agendamentos de teste em dias diferentes, abrir `/admin/agenda`, filtrar por período e status, abrir um agendamento e ver o painel.

---

### P1: Mudar o status ⭐ MVP

**User Story**: Como fonoaudióloga, quero confirmar, cancelar e marcar como realizado ou falta, para a agenda refletir o que aconteceu.

**Why P1**: O status libera ou ocupa o horário no site e guarda o histórico (AG-05).

**Acceptance Criteria**:

1. WHEN a equipe abre "Alterar status" THEN the system SHALL oferecer só as mudanças válidas a partir do status atual (pendente: confirmado, cancelado; confirmado: realizado, faltou, cancelado; realizado: faltou; faltou: realizado; cancelado: nenhuma).
2. WHILE o agendamento ainda não começou the system SHALL deixar "Realizado" e "Faltou" fora das opções.
3. WHEN a equipe salva uma mudança válida que não é cancelar THEN the system SHALL gravar o novo status, mostrar "Status atualizado." e mostrar o novo status no painel e na lista.
4. WHEN a equipe escolhe "Cancelado" THEN the system SHALL pedir confirmação com "Cancelar o atendimento de <nome> em <dia> às <hora>? O paciente recebe um e-mail avisando." e os botões "Cancelar atendimento" e "Voltar".
5. WHEN a equipe confirma o cancelamento THEN the system SHALL gravar "cancelado", mandar ao paciente o e-mail de cancelamento do E6 e mostrar "Atendimento cancelado. Avisamos o paciente por e-mail."
6. WHEN um agendamento é cancelado THEN the system SHALL oferecer o horário dele de novo no site, se as regras e os bloqueios permitirem.
7. IF a mudança enviada não é válida a partir do status gravado (inclusive porque o status mudou em outra janela) THEN the system SHALL não gravar nada e mostrar "Este agendamento mudou enquanto você olhava. Confira o status atual." com o status gravado.
8. IF o e-mail de cancelamento não pode ser enviado THEN the system SHALL manter o cancelamento, registrar a falha no log de e-mails do E6 e mostrar "Atendimento cancelado. Não conseguimos mandar o e-mail ao paciente agora."
9. The system SHALL recusar no banco uma mudança de status fora da lista do AC 1, para qualquer cliente que não seja o service role.
10. WHEN a equipe muda um status THEN the system SHALL registrar no `audit_log` quem mudou, o status anterior e o novo.

**Independent Test**: Com um agendamento pendente de teste, confirmar; com um confirmado no passado, marcar realizado e depois faltou; cancelar um e ver o e-mail no Mailpit e o horário de volta no site.

---

### P1: Disponibilidade ⭐ MVP

**User Story**: Como fonoaudióloga, quero dizer em que dias e horários atendo e com que antecedência aceito agendamentos, sem mexer no banco.

**Why P1**: Os horários do site saem dessas regras (E8-01).

**Acceptance Criteria**:

1. WHEN a equipe abre `/admin/agenda` THEN the system SHALL mostrar no menu lateral o cartão "Disponibilidade" da captura com o resumo das regras gravadas (dias e faixas, intervalo de almoço quando houver, "Antecedência mínima <n> h", "Reagendar até <n> h antes") e o link "Editar regras" para `/admin/agenda/disponibilidade`.
2. WHEN a equipe abre `/admin/agenda/disponibilidade` THEN the system SHALL mostrar cada dia da semana, de segunda a domingo, com as faixas gravadas, e os campos "Antecedência mínima (horas)", "Reagendar até (horas antes)" e "Intervalo entre horários" com os valores gravados.
3. WHEN a equipe usa "Adicionar faixa" num dia THEN the system SHALL acrescentar uma faixa com início e fim nesse dia.
4. WHEN a equipe usa "Remover" numa faixa THEN the system SHALL tirar essa faixa do formulário.
5. WHEN a equipe salva regras válidas THEN the system SHALL trocar as faixas e as regras gravadas pelas do formulário, numa só operação, e mostrar "Disponibilidade salva."
6. WHEN a disponibilidade é salva THEN the system SHALL oferecer no site só horários dentro das novas faixas, com a nova antecedência e o novo intervalo, na próxima consulta de horários.
7. WHEN a disponibilidade salva deixa agendamentos futuros não cancelados fora das novas faixas THEN the system SHALL manter esses agendamentos e mostrar "<n> agendamentos futuros ficaram fora do novo horário. Eles continuam marcados." com o link "Ver na lista".
8. IF uma faixa termina antes ou no mesmo horário do início THEN the system SHALL não salvar nada e mostrar "O fim precisa ser depois do início." junto da faixa.
9. IF duas faixas do mesmo dia se sobrepõem THEN the system SHALL não salvar nada e mostrar "As faixas de <dia> se sobrepõem." junto do dia.
10. IF a antecedência ou o prazo de reagendamento não é um número inteiro de 0 a 168 THEN the system SHALL não salvar nada e mostrar "Use um número de 0 a 168." junto do campo.
11. The system SHALL oferecer no campo "Intervalo entre horários" só 15, 20, 30, 45 e 60 minutos.
12. WHEN um dia fica sem faixas THEN the system SHALL tratar o dia como fechado, sem horários no site.

**Independent Test**: Mudar as faixas de terça e o intervalo, salvar, e ver no `/agendar` só os horários novos; salvar uma faixa invertida e ver a mensagem sem mudança no banco.

---

### P1: Bloqueios ⭐ MVP

**User Story**: Como fonoaudióloga, quero bloquear um feriado, uma viagem ou algumas horas, para ninguém agendar nesse período.

**Why P1**: Sem bloqueio, o site oferece horários em que a clínica não atende (E8-02).

**Acceptance Criteria**:

1. WHEN a equipe usa "Bloquear horário" em `/admin/agenda` THEN the system SHALL abrir `/admin/agenda/bloqueios` com o formulário de novo bloqueio e a lista dos bloqueios que ainda não terminaram.
2. WHEN a equipe salva um bloqueio de dia inteiro com data inicial e final THEN the system SHALL gravar o período de 00:00 da data inicial às 24:00 da data final em America/Campo_Grande e mostrar "Bloqueio salvo."
3. WHEN a equipe salva um bloqueio de horas com uma data, um início e um fim THEN the system SHALL gravar esse período em America/Campo_Grande e mostrar "Bloqueio salvo."
4. WHEN um bloqueio é salvo THEN the system SHALL deixar de oferecer no site os horários que tocam o período bloqueado.
5. WHEN o período bloqueado tem agendamentos não cancelados THEN the system SHALL salvar o bloqueio, manter os agendamentos e mostrar "Este período tem <n> agendamentos. Eles continuam marcados:" com o dia, a hora e o nome de cada um.
6. The system SHALL listar os bloqueios que ainda não terminaram em ordem de início, com o período e o motivo, e deixar de listar os que já terminaram.
7. WHEN a equipe usa "Apagar" num bloqueio THEN the system SHALL pedir confirmação com "Apagar o bloqueio de <período>? Os horários voltam a aparecer no site." e os botões "Apagar bloqueio" e "Voltar".
8. WHEN a equipe confirma "Apagar bloqueio" THEN the system SHALL apagar o bloqueio, mostrar "Bloqueio apagado." e voltar a oferecer no site os horários que as regras permitirem.
9. IF o fim do bloqueio é antes ou igual ao início THEN the system SHALL não salvar e mostrar "O fim precisa ser depois do início."
10. IF o bloqueio termina antes de agora THEN the system SHALL não salvar e mostrar "O bloqueio precisa terminar no futuro."
11. IF o motivo passa de 200 caracteres THEN the system SHALL não salvar e mostrar "Use até 200 caracteres."
12. The system SHALL mostrar o motivo do bloqueio só no painel, nunca no site público.

**Independent Test**: Bloquear amanhã inteiro, ver o dia sem horários no `/agendar`; bloquear 14:00 a 15:00 de um dia com um agendamento às 14:00 e ver o aviso; apagar e ver os horários de volta.

---

## Edge Cases

- IF o banco não responde ao salvar status, disponibilidade ou bloqueio THEN the system SHALL não mudar nada e mostrar "Não foi possível salvar. Tente de novo."
- IF a sessão expira com um formulário aberto THEN the system SHALL não gravar e levar ao login com `?voltar=` (regra do E7).
- WHEN um bloqueio atravessa a troca de dia em Campo Grande THEN the system SHALL bloquear os horários dos dois dias.
- WHEN a equipe envia o mesmo formulário duas vezes (duplo clique ou recarregar) THEN the system SHALL gravar uma vez só o bloqueio e a mudança de status.
- IF o agendamento escolhido não existe mais THEN the system SHALL mostrar "Agendamento não encontrado." e a lista.
- The system SHALL funcionar sem JavaScript na lista, nos filtros, na mudança de status, na disponibilidade e nos bloqueios (formulários enviados ao servidor).
- WHEN o número de agendamentos dos avisos de AL-03 AC 7 e AL-04 AC 5 é 1 THEN the system SHALL usar o singular: "1 agendamento futuro ficou fora do novo horário. Ele continua marcado." e "Este período tem 1 agendamento. Ele continua marcado:" (AD-047)
- The system SHALL cumprir WCAG 2.1 AA nas três páginas, com texto de leitura de pelo menos 18 px e alvos de pelo menos 44 px.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| AL-01 | P1: Lista de agendamentos | - | Pending |
| AL-02 | P1: Mudar o status | - | Pending |
| AL-03 | P1: Disponibilidade | - | Pending |
| AL-04 | P1: Bloqueios | - | Pending |

**Coverage:** 4 total, 0 mapped to tasks, 4 unmapped (tarefas depois da aprovação).

---

## Differences from the source

| Source says | This spec does | Why | Approved? |
| --- | --- | --- | --- |
| Captura 12: grade da semana com "Dia", "Semana", "Mês", as setas e a legenda | Lista com filtros de período e status | E8-05 é da Etapa 2 | y (AD-045) |
| Captura 12: botão "+ Agendamento" | Sem o botão | Agendamento manual é da Etapa 2 | y (AD-045) |
| Captura 12: botão "Reagendar" no painel | Sem o botão | Reagendar pela clínica é da Etapa 2 | y (AD-045) |
| Captura 12: cartão "Sincronizado com Google Agenda" | Sem o cartão | E8-09 é da Etapa 2 | y (AD-045) |
| Captura 12: menu com Início, Blog, Pacientes e Configurações | Só Agenda, Vitrine e Leads, com o desenho do E7 | AD-043, 5; AD-044 | y (AD-043) |
| Captura 12: select "Alterar status" sem botão | Botão "Salvar status" ao lado do select | Sem JavaScript a escolha não chega ao servidor | y (AD-046) |
| Captura 12: painel "Atendimento selecionado" com uns 343 px | Painel de 25rem (400 px) a partir de 1280 px; abaixo disso o botão vai para a linha de baixo | O botão "Salvar status" cabe ao lado do select | y (AD-046, usuário em 2026-12-20: "Manter o painel mais largo (Recomendado)") |
| Captura 12: cartão "Disponibilidade" com 4 linhas em uns 13 px | 18 px, cada regra em duas linhas | Texto de leitura de pelo menos 18 px (CLAUDE.md) | y (AD-047) |
| Captura 12: só desktop | Abaixo de 1024 px, o painel abre abaixo da lista | Uso no celular (E7-04) | y (AD-045) |

## Sources

- `docs/PRD.md` Módulo Agenda (AG-02, AG-03, AG-05)
- `docs/plan/PLAN.md` E8-01, E8-02, E8-03
- `supabase/migrations/0008_settings.sql` (`booking_min_notice_hours`, `reschedule_deadline_hours`, `slot_step_minutes`), `0012_agenda_regras.sql` (`availability_rules`, `blocks`), `0013_agenda_agendamentos.sql` (status), `0015_audit_log.sql`
- `src/lib/email/paciente.tsx` (`cancelamentoEmail`, E6)
- `.specs/STATE.md` AD-004, AD-016, AD-017, AD-024, AD-043, AD-044, AD-045
- ![admin-agenda](captures/admin-agenda.png) - binding - em 1440 px: a linha do topo (título e "Bloquear horário"), o painel "Atendimento selecionado" e o cartão "Disponibilidade"; a grade é trocada pela lista (AD-045)

---

## Success Criteria

- [ ] A Luciana muda os horários e bloqueia um dia sem pedir ajuda, e o site oferece só os horários certos.
- [ ] Nenhum status sai das mudanças válidas, nem pelo painel nem por chamada direta ao banco.
- [ ] Todo cancelamento feito pela clínica chega ao paciente por e-mail, ou fica registrado que não chegou.
