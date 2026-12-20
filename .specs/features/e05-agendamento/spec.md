# E5 Agendamento público Specification

**Approved**: 2026-12-14 - user: "Leonardo aceita as 5 recomendações do spec do E5 e aprova o spec. Pode seguir."

## Problem Statement

Todo "Agende sua avaliação auditiva" do site leva a `/agendar`, que hoje responde 404, e o cartão "Escolha um horário" da landing de avaliação só aponta para lá. O paciente não consegue ver os horários livres nem marcar sozinho, e quem desiste porque a data não serve não tem como remarcar sem ligar. Este épico monta o motor de horários sobre as tabelas do E4, o fluxo de 5 passos, o seletor embutido na landing, a gravação segura do agendamento e as páginas de reagendar e cancelar pelo link.

## Goals

- [ ] Um paciente escolhe o atendimento, a modalidade, o dia e o horário, informa os dados e vê a confirmação em `/agendar`, de 390 a 1440 px e só com o teclado.
- [ ] Os horários oferecidos respeitam as regras de disponibilidade, os bloqueios, os agendamentos não cancelados, o ocupado externo, a antecedência mínima e o intervalo de `settings`, sempre no fuso `America/Campo_Grande`.
- [ ] Nenhum par de agendamentos não cancelados ocupa o mesmo horário, mesmo com dois envios simultâneos, e quem perde a corrida vê novos horários sem perder o que digitou.
- [ ] Pelo link de reagendar ou cancelar, o paciente muda ou desmarca o horário até o prazo de `settings`; link alterado, vencido ou já usado é recusado.
- [ ] Nenhuma página do épico tem termo proibido, "Dra." ou rolagem lateral a 320 px, e todas passam no axe sem violação séria ou crítica.

## Out of Scope

| Feature | Reason |
| --- | --- |
| E-mails de confirmação, reagendamento, cancelamento e lembrete, e o aviso para a clínica | E6 (E6-01 a E6-08); o E5 cria os links assinados que esses e-mails levam |
| Arquivo `.ics` e a rota `/agendamento/[token]/ics` | E6 (E6-02) |
| Agenda no admin: calendário, agendamento manual, status, cadastro de regras e bloqueios | E8 |
| Sincronização com o Google Agenda | Etapa 2 (AD-017); o motor já desconta `external_busy` |
| Eventos de conversão (agendamento concluído com UTM e modelo) | E13 |
| Lembrete por WhatsApp | Fase 2 (AG-11) |
| Rate limit do login | E7 (E7-01); o módulo compartilhado de rate limit e honeypot já existe desde o E3 (AD-027) |
| Área logada do paciente, histórico de consultas | Fora desta versão (PRD) |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Q36 · Status do agendamento feito pelo site: o fluxo termina em "Confirmação", e a tabela tem `pendente` e `confirmado` | Nasce `confirmado`. Alternativa: nascer `pendente` e a clínica confirmar no admin (E8) | Os horários saem da agenda da própria clínica, e a tela promete confirmação na hora; `pendente` deixaria o paciente sem saber se vai | y (AD-033) |
| Q37 · Dados no cartão da landing: a captura pede só nome e WhatsApp e diz "Ao confirmar, você concorda com a Política de privacidade"; o PRD pede nome, WhatsApp, e-mail e aceite da política, e os links de reagendar e cancelar vão por e-mail | O cartão da landing pede também o e-mail e tem a caixa de aceite, como o passo 4 de `/agendar` e o formulário de lead do E3. Alternativa: seguir a captura, sem e-mail (sem confirmação nem link de reagendar para quem marca pela landing) e com aceite só pelo texto | A própria landing promete "Reagende sozinho, pelo link do e-mail", e a LGPD pede aceite explícito (RF-10) | y (AD-033) |
| Q38 · Até quando o paciente agenda: nada define quantos dias à frente a agenda abre; o cartão da landing desenha 4 dias | A agenda online abre os próximos 30 dias, num campo novo de `settings` (`booking_horizon_days`, padrão 30) que o admin muda no E8. O cartão da landing mostra os 4 próximos dias com horário livre e ganha o link "Ver outros dias", que leva a `/agendar` com a avaliação escolhida | 30 dias cobre a maioria das marcações sem prender a agenda; sem o link, quem não pode nesses 4 dias sai da landing sem saída | y (AD-033) |
| Q39 · Teleconsulta: nenhuma fonte diz como o paciente recebe o acesso à chamada | A confirmação de teleconsulta diz "Antes do horário, a clínica envia pelo WhatsApp o link da chamada." | É o canal que a clínica já usa; o texto vai para a revisão da Luciana com os demais | y (AD-033) |
| Q40 · Nomes e descrições dos tipos: a captura escreve "Adaptação de aparelho", "Retorno e acompanhamento" e "Tampão sob medida", com uma linha de descrição em cada um; o seed do E4 usa os nomes do PRD ("Adaptação", "Retorno e ajuste", "Tampão") e não tem descrição | Seguir a captura: o seed passa a usar os 3 nomes e as 4 descrições da captura ("Conversa, exames e resultado explicado", "Seleção, ajuste e orientação de uso", "Para quem já é paciente", "Natação, EPI ou pós-cirúrgico") | A captura é a tela aprovada; os nomes do PRD continuam valendo no admin para os 2 tipos internos | y (AD-033) |
| Fuso e virada de dia | Toda conta de dia, semana e hora usa `America/Campo_Grande`, que não tem horário de verão desde 2019 (UTC-4); "hoje" é a data local de Campo Grande, mesmo quando em UTC já é o dia seguinte | AD-004 | y (AD-004) |
| Grade de horários | Os horários começam no início de cada faixa da regra e andam de `slot_step_minutes` (30) em 30; um horário só entra se o atendimento inteiro, com a folga do tipo (`duration_minutes + buffer_minutes`), cabe na faixa | Q34 (AD-031) | y (AD-031) |
| Ocupação de um agendamento | `ends_at` grava o início mais a duração mais a folga do tipo, de modo que a trava do banco (AD-005) já cobre a folga | Uma regra só, no banco e no motor | y (padrão técnico) |
| Antecedência mínima e prazo de reagendar ou cancelar | 12 h e 24 h, lidos de `settings` (`booking_min_notice_hours`, `reschedule_deadline_hours`) | Q34 (AD-031) | y (AD-031) |
| Tipos oferecidos | Só os ativos e com `bookable_online`, em `sort_order`; teleconsulta só nos tipos com `allows_teleconsult` (hoje avaliação auditiva e retorno) | AD-013, Q33 (AD-031) | y (AD-031) |
| Teleconsulta no banco | Um trigger em `appointments` recusa `modality = 'teleconsulta'` em tipo sem `allows_teleconsult` (e `presencial` em tipo sem `allows_presential`) | Observação do Verificador do E4: hoje a regra só existe no cadastro do tipo | y (padrão técnico) |
| Parâmetros de entrada | `?tipo=<slug do tipo>` deixa o tipo escolhido no passo 1; `?modelo=<slug>` de modelo ativo vai para `interest_model_id`; slug desconhecido é ignorado. Os links do site que hoje usam `tipo=avaliacao` passam a `tipo=avaliacao-auditiva` | O slug do seed é `avaliacao-auditiva`; um nome só evita apelido | y (padrão técnico) |
| Validação dos dados | Nome com 2 a 80 caracteres e WhatsApp com DDD (as regras do lead do E3); e-mail obrigatório, até 254 caracteres, com formato de e-mail; caixa de aceite obrigatória | Reuso do E3; o e-mail leva a confirmação e os links (E6) | y (padrão técnico) |
| Paciente repetido | O mesmo WhatsApp reaproveita o cadastro em `patients`, atualizando nome, e-mail e aceite com o último envio | Cadastro mínimo (AG-08) sem duplicar a pessoa; nada do cadastro aparece no site | y (padrão técnico) |
| Gravação | Uma função do banco, só para o service role, grava paciente, agendamento e os dois tokens na mesma transação, como `insert_lead_unless_recent` (AD-029) | Nada fica pela metade se algo falhar | y (padrão técnico) |
| Limite de envios e robôs | Honeypot e no máximo 5 envios por IP em 1 hora, como o lead; robô recebe a mesma tela de sucesso e nada é gravado | Módulo compartilhado do E3 (AD-027, AD-029) | y (padrão técnico) |
| Links de reagendar e cancelar | Um token por finalidade, aleatório e assinado (HMAC com segredo do servidor); o banco guarda só o hash; vence no início do agendamento; reagendar troca os dois tokens e invalida os antigos; cancelar marca o token como usado | DATA-MODEL.md (`booking_tokens`), E5-06 | y (padrão técnico) |
| Landing de avaliação | O cartão agenda avaliação auditiva presencial (o atendimento em cabine que a landing descreve); a teleconsulta fica no fluxo completo | A captura não tem escolha de modalidade | y (padrão técnico) |
| Página de `/agendar` | Usa o layout das landings: no topo a logo e "Prefere conversar? (67) 99127-2015" (link de telefone), sem menu; rodapé com a linha de identificação e "Política de privacidade"; WhatsApp flutuante | Captura `agendar.png`; layout das landings do E2 (AD-024) | y (captura) |
| Larguras sem captura (celular) | Tudo funciona de 320 a 1440 px; no celular o título e os passos vêm antes do cartão, numa coluna | Só há capturas de desktop | y (padrão técnico) |
| Textos sem captura (passos 2 a 5, mensagens de erro, páginas do link) | Os textos dos critérios abaixo, redigidos para a Luciana revisar | Regra de Q25 (AD-024) | y (AD-024) |
| Durações e horário da clínica | Seed local como no E4; em produção a agenda começa sem regra e `/agendar` mostra a mensagem de agenda sem horários até a Luciana cadastrar o horário dela | Q34 (AD-031) | y (AD-031) |

**Open questions:** none - Q36 a Q40 respondidas em 2026-12-14 ("Leonardo aceita as 5 recomendações do spec do E5 e aprova o spec. Pode seguir."), registradas em AD-033.

---

## User Stories

### P1: Motor de horários ⭐ MVP

**User Story**: Como paciente, quero ver só horários em que a clínica de fato pode me atender.

**Why P1**: Base de todo o fluxo (E5-01, AG-02, AG-03).

**Acceptance Criteria**:

1. WHEN the free times of an appointment type are computed for a day THEN the engine SHALL return the instants that start at the start of each availability rule interval of that weekday and every `slot_step_minutes` after it, for which `duration_minutes + buffer_minutes` ends at or before the end of that interval.
2. IF a candidate time starts less than `booking_min_notice_hours` after now THEN the engine SHALL leave it out.
3. IF the range from a candidate time to its end overlaps a block, a non-cancelled appointment or an `external_busy` range THEN the engine SHALL leave it out.
4. WHEN a range only touches a candidate range at its start or end THEN the engine SHALL keep the candidate.
5. IF a rule has `valid_from` after the day or `valid_to` before the day THEN the engine SHALL not use that rule for that day.
6. The engine SHALL compute weekdays, dates and times in `America/Campo_Grande` whatever the server time zone, and SHALL return instants in UTC.
7. WHEN now is past 20:00 in Campo Grande and already the next day in UTC THEN the engine SHALL still treat the Campo Grande date as today.
8. The engine SHALL offer days from today to today plus `booking_horizon_days` minus 1, in Campo Grande dates, and none after.
9. IF the type is inactive or not `bookable_online` THEN the public engine SHALL return no time.

**Independent Test**: testes unitários do motor com fuso fixado em UTC, regras, bloqueios e agendamentos de exemplo.

---

### P1: Horários livres sem dado de ninguém ⭐ MVP

**User Story**: Como clínica, quero que o site mostre horários livres sem revelar quem já marcou.

**Why P1**: E5-02; LGPD.

**Acceptance Criteria**:

1. WHEN the server reads the free times for a type THEN it SHALL return, for each day, only the start instants and the day's Campo Grande date, and no name, contact, status or appointment id.
2. The public pages SHALL read the agenda tables only through the server, with no agenda table opened to the anonymous role beyond `appointment_types` (matriz do E4).
3. IF reading the agenda fails THEN the server SHALL return a failure state, not an empty list.

**Independent Test**: teste de integração da leitura com o banco local.

---

### P1: Fluxo de 5 passos em /agendar ⭐ MVP

**User Story**: Como paciente, quero marcar a avaliação sozinho, em poucos passos, a qualquer hora.

**Why P1**: RF-02 (Must); E5-03.

**Acceptance Criteria**:

1. WHEN a visitor opens `/agendar` THEN the system SHALL show the page in `.specs/features/e05-agendamento/captures/agendar.png`, with the online types from the database, each with its name, description and duration in minutes, in `sort_order`.
2. WHEN a visitor opens `/agendar?tipo=<slug>` with the slug of an online type THEN the system SHALL show that type selected on step 1.
3. IF a visitor uses "Continuar" on step 1 with no type selected THEN the system SHALL keep step 1 and say "Escolha um atendimento para continuar."
4. WHERE the chosen type allows teleconsultation the system SHALL show step 2 "Como prefere ser atendido?" with the options "Presencial" (with the clinic's address) and "Teleconsulta" (with "Por vídeo, de onde você estiver").
5. WHERE the chosen type allows only presential care the system SHALL go from step 1 to step 3 with "Presencial" chosen, and the step list SHALL mark step 2 as done.
6. WHEN a visitor reaches step 3 THEN the system SHALL show the days with free times as buttons with weekday and day, and the free times of the selected day as buttons with the Campo Grande time (HH:MM).
7. WHEN a visitor picks a time and uses "Continuar" THEN the system SHALL show step 4 with the fields "Nome", "WhatsApp" and "E-mail" and the checkbox "Li e aceito a Política de privacidade", whose link opens `/privacidade`.
8. WHEN a visitor uses "Voltar" on steps 2, 3 or 4 THEN the system SHALL show the previous step with the earlier choices kept.
9. WHEN the step changes THEN the system SHALL move focus to the new step's title and mark the current step in the step list with `aria-current="step"`.
10. WHEN a booking is saved THEN the system SHALL show step 5 with "Agendamento confirmado", the type, the modality, the date and time in Campo Grande written out (ex.: "terça-feira, 14 de janeiro, às 10:00"), and the line "Enviamos a confirmação para <e-mail>, com os links para reagendar ou cancelar."
11. WHERE the booking is presential the confirmation SHALL show the clinic's address from `settings`.
12. WHERE the booking is a teleconsultation the confirmation SHALL show "Antes do horário, a clínica envia pelo WhatsApp o link da chamada." (Q39).
13. IF the type has no free time in the whole horizon THEN step 3 SHALL say "No momento não há horários livres para este atendimento. Fale com a clínica pelo WhatsApp." with the WhatsApp link.
14. IF reading the free times fails THEN step 3 SHALL say "Não conseguimos carregar os horários agora. Tente de novo ou fale com a clínica pelo WhatsApp." with a "Tentar de novo" button and the WhatsApp link.
15. Every control of the flow SHALL be usable with the keyboard alone and SHALL have a target of at least 44 by 44 px.

**Independent Test**: e2e de ponta a ponta no banco local, com teclado, a 390 e a 1440 px.

---

### P1: Gravação segura do agendamento ⭐ MVP

**User Story**: Como clínica, quero que cada agendamento feito pelo site chegue certo, sem horário duplo nem robô.

**Why P1**: E5-04, E5-05, AD-005; LGPD (RF-10).

**Acceptance Criteria**:

1. WHEN a visitor confirms valid data for a free time THEN the system SHALL save the patient, the appointment with the type, modality, start, end, status (Q36), `source` ("agendar" or "landing-avaliacao"), the page's UTM parameters and `consent_at`, and one reschedule token and one cancel token, in one transaction.
2. IF the name, WhatsApp, e-mail or consent is invalid THEN the system SHALL save nothing and show the message of each wrong field next to it, keeping what was typed.
3. IF the honeypot field arrives filled THEN the system SHALL save nothing and show the same confirmation as a real booking.
4. IF the same IP sends more than 5 bookings within 1 hour THEN the system SHALL save nothing and say "Muitas tentativas. Tente de novo mais tarde ou fale com a clínica pelo WhatsApp."
5. IF the chosen time was taken between the choice and the confirmation THEN the system SHALL save nothing, say "Este horário acabou de ser reservado. Escolha outro, por favor.", show step 3 with the updated free times and keep the data of step 4.
6. IF the submitted start is not among the free times the engine returns for that type and modality (outside the rules, under the minimum notice, past the horizon) THEN the system SHALL save nothing and treat it as a taken time (AC 5).
7. IF the submitted modality is not allowed by the type THEN the system SHALL save nothing, and the database SHALL reject such an appointment from any session.
8. WHEN the booking starts from `/agendar?modelo=<slug>` of an active model THEN the system SHALL save that model in `interest_model_id`; IF the slug is unknown or inactive THEN it SHALL save null.
9. WHEN the WhatsApp already belongs to a patient THEN the system SHALL reuse that patient and update its name, e-mail, `consent_at` and `consent_version`.
10. IF saving fails for any other reason THEN the system SHALL save nothing and say "Não conseguimos concluir agora. Tente de novo ou fale com a clínica pelo WhatsApp.", keeping what was typed.

**Independent Test**: testes de integração da Server Action e pgTAP da função de gravação, incluindo dois envios simultâneos para o mesmo horário.

---

### P1: Horário direto na landing de avaliação ⭐ MVP

**User Story**: Como paciente que chega por anúncio, quero marcar a avaliação sem sair da página.

**Why P1**: E2-12 (agendamento embutido), Q18 (AD-024).

**Acceptance Criteria**:

1. WHEN a visitor opens `/lp/avaliacao-auditiva` THEN the hero card SHALL show "Escolha um horário" and "Avaliação · 40 min" as in `.specs/features/e05-agendamento/captures/landing.png`, the next 4 days with free times for a presential hearing evaluation, and the free times of the selected day.
2. WHEN a visitor picks a day THEN the card SHALL show that day's free times.
3. The card SHALL ask "Nome", "WhatsApp" and "E-mail" and have the consent checkbox of the flow (Q37), with "Confirmar agendamento".
4. The card SHALL have the link "Ver outros dias" to `/agendar?tipo=avaliacao-auditiva` (Q38).
5. WHEN a visitor confirms valid data THEN the system SHALL save the booking as the flow does (story above), with `source` "landing-avaliacao", and the card SHALL show the confirmation of step 5.
6. IF there is no free time in the horizon THEN the card SHALL show the message of the flow's AC 13 with the WhatsApp link, and no form.

**Independent Test**: e2e na landing com o banco local.

---

### P1: Reagendar e cancelar pelo link ⭐ MVP

**User Story**: Como paciente, quero mudar ou desmarcar meu horário sozinho, sem ligar.

**Why P1**: AG-07; E5-06, E5-07; objeção "a data não serve" do PRD.

**Acceptance Criteria**:

1. WHEN a visitor opens `/agendamento/<token>` with a valid reschedule token THEN the system SHALL show the current appointment (type, modality, date and time) and the free times of the same type and modality, as in step 3.
2. WHEN the visitor picks a new time and uses "Confirmar novo horário" THEN the system SHALL move the appointment to that time, invalidate both old tokens, create new ones, and show "Horário alterado" with the new date and time.
3. WHEN a visitor opens `/agendamento/<token>` with a valid cancel token THEN the system SHALL show the appointment and the button "Cancelar agendamento".
4. WHEN the visitor uses "Cancelar agendamento" and confirms "Sim, cancelar" THEN the system SHALL set the appointment to `cancelado`, mark the token as used, and show "Agendamento cancelado" with a link to `/agendar`.
5. IF the token's signature does not check or no token has its hash THEN the page SHALL answer 404 and say "Este link não é válido. Fale com a clínica pelo WhatsApp."
6. IF the token is past `expires_at`, already used, or its appointment is cancelled THEN the page SHALL say "Este link não vale mais. Fale com a clínica pelo WhatsApp." and offer no action.
7. WHILE the appointment starts in less than `reschedule_deadline_hours` THEN the page SHALL say "Faltam menos de 24 horas para o seu horário. Para mudar ou cancelar, fale com a clínica pelo WhatsApp." and offer no action, and the server SHALL refuse a change sent anyway.
8. IF the new time was taken meanwhile THEN the system SHALL keep the old time and show the message of the flow's AC 5 with the updated times.
9. The token pages SHALL carry `noindex` and SHALL show no patient name, WhatsApp or e-mail.

**Independent Test**: e2e com tokens criados no banco local e testes unitários da assinatura.

---

### P1: Agenda no banco para o site ⭐ MVP

**User Story**: Como clínica, quero que o banco segure as regras da agenda mesmo se o código errar.

**Why P1**: AD-005; observação do Verificador do E4.

**Acceptance Criteria**:

1. The table `settings` SHALL have `booking_horizon_days` (Q38), default 30, greater than 0.
2. IF an appointment has `modality = 'teleconsulta'` and its type has `allows_teleconsult = false`, or `presencial` and `allows_presential = false` THEN the database SHALL reject it.
3. The booking function SHALL be executable only by the service role.
4. IF two booking calls ask for overlapping times at the same moment THEN the database SHALL save exactly one.
5. The appointment types SHALL carry the names and descriptions of Q40.

**Independent Test**: pgTAP.

---

## Edge Cases

- IF the visitor's browser runs in another time zone THEN the flow SHALL still show the Campo Grande times.
- WHEN the last free time of a day is taken while the visitor is on step 4 THEN the system SHALL answer as AC 5 of the booking story, and the day SHALL leave the list if it has no time left.
- IF the visitor goes back from step 4 to step 1 and picks another type THEN the system SHALL clear the chosen modality and time.
- IF a reschedule token is used twice in two tabs THEN the second change SHALL find the token invalid (AC 6 of the link story).
- WHEN JavaScript is off THEN `/agendar` SHALL show the types and the line "Para agendar, ative o JavaScript ou fale com a clínica pelo WhatsApp." with the WhatsApp link.
- WHEN two simultaneous saves for overlapping times end in a database deadlock (40P01) instead of a refusal THEN the save that lost SHALL be answered as a taken time (AC 5 of the booking story), not as the generic failure of AC 10 (AD-046, adicionado em 2026-12-20).

**Approved**: 2026-12-20 - user: "Aprovo a correção" (pergunta: "Você aprova tratar o deadlock como 'horário tomado' em `book_appointment` (e também no reagendamento?) com uma migração local nova?"; só `book_appointment`, o reagendamento fica como está)

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| BK-01 | P1: Motor de horários | Tasks (T5, T6, T7) | Pending |
| BK-02 | P1: Horários livres sem dado de ninguém | Tasks (T1, T7, T12) | Pending |
| BK-03 | P1: Fluxo de 5 passos em /agendar | Tasks (T14 a T23, T29) | Pending |
| BK-04 | P1: Gravação segura do agendamento | Tasks (T3, T9, T10, T13, T22) | Pending |
| BK-05 | P1: Horário direto na landing de avaliação | Tasks (T24, T25) | Pending |
| BK-06 | P1: Reagendar e cancelar pelo link | Tasks (T4, T8, T11, T26 a T28) | Pending |
| BK-07 | P1: Agenda no banco para o site | Tasks (T1 a T4) | Pending |

**Coverage:** 7 total, 7 mapped to tasks, 0 unmapped

---

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| Logo como imagem | Logotipo textual até a logo oficial chegar | y - AD-019 |
| Títulos em caixa mista (versalete) | Títulos em maiúsculas cheias | y - AD-020 |
| Landing sem botão flutuante de WhatsApp | Botão flutuante de WhatsApp em `/agendar` e na landing | y - AD-024 |
| Cartão da landing só com Nome e WhatsApp e a frase "Ao confirmar, você concorda com a Política de privacidade. Seus dados são usados apenas para o agendamento." | Cartão com Nome, WhatsApp, E-mail e a caixa "Li e aceito a Política de privacidade", sem a frase (Q37) | y - AD-033 |
| Cartão da landing sem link para outros dias | Link "Ver outros dias" para `/agendar?tipo=avaliacao-auditiva` (Q38) | y - AD-033 |
| Fechamento escuro da landing com o depoimento "[Depoimento autorizado por escrito de paciente]" e "[PRIMEIRO NOME] · [CIDADE]" | O depoimento só aparece quando há um autorizado no banco; sem ele, o fechamento mostra só o botão | y - AD-024 |

## Sources

- ![agendar](captures/agendar.png) - binding - `/agendar`, passo 1 (Atendimento), em 1440 px
- ![landing](captures/landing.png) - binding - `/lp/avaliacao-auditiva` com o cartão "Escolha um horário", em 1440 px
- `docs/PRD.md`: RF-02, Módulo Agenda (AG-01 a AG-08), fluxo de agendamento do paciente, LGPD.
- `docs/plan/PLAN.md` (E5-01 a E5-08), `docs/plan/ROUTES.md` (`/agendar`, `/agendamento/[token]`) e `docs/plan/DATA-MODEL.md` (agenda, `booking_tokens`, matriz RLS).
- `.specs/STATE.md`: AD-004, AD-005, AD-008, AD-013, AD-017, AD-019, AD-020, AD-024, AD-027, AD-029, AD-031.

---

## Success Criteria

- [ ] Um paciente marca a avaliação em `/agendar` em menos de 2 minutos.
- [ ] Zero agendamento duplo no mesmo horário, inclusive com envios simultâneos.
- [ ] Zero termo proibido ou dado de outro paciente nas páginas do épico.
