# E6 Notificações Specification

**Approved**: 2026-12-14 - user: "Aceitar e aprovar"

## Problem Statement

Desde o E5, o paciente agenda, reagenda e cancela pelo site, mas nenhum e-mail sai. A tela de confirmação diz "Enviamos a confirmação para ..." e a landing promete "Reagende sozinho, pelo link do e-mail". Os links assinados de reagendar e cancelar só existem no momento da gravação, porque o banco guarda apenas o hash. A clínica também não fica sabendo de um agendamento, de uma mudança ou de um novo interessado num aparelho, a não ser que abra o banco.

## Goals

- [ ] Todo agendamento, reagendamento e cancelamento feito pelo site gera um e-mail ao paciente com a marca da clínica, a data e a hora de Campo Grande e, quando o horário vale, o arquivo `.ics`.
- [ ] O e-mail de confirmação e o de reagendamento levam os dois links assinados que abrem as páginas de reagendar e cancelar do E5.
- [ ] A clínica recebe no `settings.notification_email` um aviso de cada agendamento feito pelo site e de cada novo lead.
- [ ] Um lembrete sai uma única vez por agendamento confirmado, mesmo com o cron rodando duas vezes ou em paralelo.
- [ ] Nenhum e-mail ao paciente tem termo proibido ou "Dra." e todos têm a linha de identificação do rodapé.

## Out of Scope

| Feature | Reason |
| --- | --- |
| E-mails de agendamentos criados ou alterados pela clínica no admin | E8 decide quando avisar o paciente de uma mudança feita pela recepção |
| Lembrete por WhatsApp | Fase 2 (AG-11) |
| Conta da Resend, domínio verificado (SPF, DKIM, DMARC) e variáveis de produção | E0-13, fase 4 do E0, que espera as contas da Onbind (Q4) e autorização; sem deploy antes do fim do E6 |
| Rota `/agendamento/[token]/ics` | O `.ics` vai anexado (Q44 abaixo); a rota do ROUTES.md sai do plano |
| Imagem de mapa no e-mail | Precisa de chave de API de mapas; o e-mail leva o link "Ver no mapa" (Q44) |
| Registro dos e-mails enviados no banco, reenvio pelo admin | Fora da Etapa 1; o log do servidor guarda o resultado sem dado pessoal |
| Descadastro e preferências de e-mail | São e-mails transacionais do próprio agendamento, sem marketing |
| Eventos de conversão | E13 |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Q41 · E-mail ao paciente que não sai (Resend fora do ar, recusa ou envio ainda não configurado): o E5 diz "Enviamos a confirmação para ..." em todo caso | O agendamento continua valendo e a tela troca a frase por "Não conseguimos enviar o e-mail agora. A clínica confirma o seu horário pelo WhatsApp."; o aviso para a clínica ganha a linha "O e-mail ao paciente não foi enviado." Vale para agendar, reagendar e cancelar. Alternativa: manter a frase do E5 e só registrar a falha no log | Dizer que enviou quando não enviou deixa o paciente sem os links e sem saber; a clínica, avisada, chama pelo WhatsApp | y (AD-034) |
| Q42 · Quando o lembrete sai: o PRD diz "24 h antes"; o cron da Vercel no plano gratuito roda no máximo uma vez por dia, e as contas ainda não existem (Q4) | Lembrete na véspera: o cron roda todo dia às 10:00 de Campo Grande e manda o lembrete de todo agendamento confirmado do dia seguinte (data de Campo Grande). Funciona em qualquer plano. Alternativa: cron de hora em hora (plano Pro) mandando o lembrete entre 24 e 25 horas antes | Uma regra que o paciente entende ("na véspera") e que não depende do plano; quem agenda depois das 10:00 para o dia seguinte acabou de receber a confirmação | y (AD-034) |
| Q43 · Aviso à clínica: o plano (E6-06) pede aviso de novo agendamento; reagendar e cancelar pelo link acontecem sem a clínica saber | A clínica recebe aviso dos três: novo agendamento, reagendamento (com o horário antigo e o novo) e cancelamento. Alternativa: só o novo agendamento | A recepção precisa saber que um horário vagou ou mudou para não esperar o paciente na hora antiga | y (AD-034) |
| Q44 · "Endereço e mapa" e "adicionar à agenda" (PRD, fluxo do paciente, passo 5) | O e-mail presencial traz o endereço e o link "Ver no mapa" (Google Maps pelo endereço, sem chave de API); o `.ics` vai anexado à confirmação e ao reagendamento. Alternativas: imagem de mapa (exige conta e chave de API de mapas) e uma rota de download do `.ics` | Funciona em todo cliente de e-mail sem conta nova; o anexo abre no calendário do celular e do computador | y (AD-034) |
| Textos dos e-mails (sem captura) | Os assuntos e frases dos critérios abaixo, redigidos para a Luciana revisar | Regra de Q25 (AD-024) | y (AD-024) |
| Envio | Um módulo de envio com duas saídas: a API da Resend quando `RESEND_API_KEY` e `EMAIL_FROM` existem; localmente e nos testes, a API HTTP de envio do Mailpit do Supabase local (era SMTP; mudado no design, AD-035), de onde o e2e lê o e-mail. Sem nenhuma das duas configurada, o envio conta como falha (Q41) | A Resend é a escolha do projeto (AD-001); o Mailpit já roda no Supabase local e deixa o teste ler o e-mail de verdade | y (padrão técnico) |
| Remetente e resposta | De `EMAIL_FROM` (em produção, um endereço do domínio da clínica); resposta para `settings.email` | O paciente que responde fala com a clínica | y (padrão técnico) |
| Quando cada e-mail sai | Na mesma ação do servidor que gravou, depois de o banco confirmar, porque só ela tem os tokens em texto; a falha do envio não desfaz a gravação | O banco guarda só o hash dos tokens (E5) | y (padrão técnico) |
| Formato | Cada e-mail tem uma versão HTML e uma em texto puro, `lang="pt-BR"`, texto de leitura com 18 px, contraste AA, ouro nunca como texto sobre fundo claro; títulos em serifada caixa alta com fonte de reserva, porque Cinzel não carrega em todo cliente | Regras da marca e de acessibilidade do projeto, levadas ao e-mail | y (padrão técnico) |
| Marca no e-mail | Logotipo textual "PLENITUDE / CENTRO AUDITIVO" até a logo oficial chegar | AD-019 | y (AD-019) |
| Horários | Todo horário escrito no e-mail é o de Campo Grande, por extenso como na confirmação do E5 ("terça-feira, 15 de dezembro, às 10:00"); o `.ics` usa UTC | Mesma regra do E5; o calendário converte para o fuso do aparelho | y (padrão técnico) |
| `.ics` | Um `VEVENT` com `UID` fixo por agendamento (`<id>@plenitudecentroauditivo.com.br`), `DTSTART` e `DTEND` em UTC, `SUMMARY` "<tipo> · Plenitude Centro Auditivo", `LOCATION` com o endereço (presencial) ou "Teleconsulta"; o reagendamento repete o `UID` com `SEQUENCE` maior | O mesmo `UID` faz o calendário trocar o evento em vez de criar outro | y (padrão técnico) |
| Lembrete idempotente | O cron marca `reminder_sent_at` numa atualização atômica antes de enviar (só quem marcou envia); se o envio falha, desmarca para a próxima rodada; reagendar zera `reminder_sent_at` | Duas rodadas ou duas instâncias não mandam dois lembretes, e o horário novo ganha lembrete | y (padrão técnico) |
| Rota do cron | `GET /api/cron/lembretes`, só com `Authorization: Bearer <CRON_SECRET>` (como a Vercel chama); sem o segredo, 401 sem efeito; agendada no `vercel.json` | Padrão da Vercel; o segredo já está no `env.ts` | y (padrão técnico) |
| Dados pessoais | E-mail ao paciente só com nome, atendimento, modalidade, data e endereço; aviso à clínica com nome, WhatsApp, e-mail, atendimento, origem, UTM e modelo; nenhum dado clínico; o log do servidor guarda tipo de e-mail, id e resultado, nunca nome, e-mail ou WhatsApp | LGPD e AG-08 | y (padrão técnico) |
| Lead repetido | O aviso de lead sai só quando o lead é gravado; o envio repetido que o E3 trata como duplicado não gera aviso | Mesma regra de duplicidade do E3 | y (padrão técnico) |

**Open questions:** none - Q41 a Q44 respondidas em 2026-12-14 ("Aceitar e aprovar", à pergunta "Aceita as 4 recomendações (Q41 a Q44) e aprova o spec do E6?"), registradas na AD-034. Duas mudanças de texto vindas do design (NT-01 AC 2 e o assunto do lead sem modelo em NT-05 AC 4) aprovadas em 2026-12-14 ("Aprovar design e tarefas"), registradas na AD-035.

---

## User Stories

### P1: Envio e moldura com a marca ⭐ MVP

**User Story**: Como clínica, quero que todo e-mail saia com a nossa marca e a nossa identificação, para o paciente reconhecer quem escreve.

**Why P1**: Todos os outros e-mails usam este envio e esta moldura.

**Acceptance Criteria**:

1. WHEN `RESEND_API_KEY` and `EMAIL_FROM` are set THEN the sending module SHALL send through the Resend API.
2. WHILE running in development or tests without `RESEND_API_KEY` the sending module SHALL send through the local Mailpit send API (`MAILPIT_URL`).
3. Every e-mail SHALL have an HTML part with `lang="pt-BR"` and a plain-text part with the same information.
4. Every e-mail to a patient SHALL show the text logotype "PLENITUDE" and "CENTRO AUDITIVO", and end with the clinic address, the WhatsApp (67) 99127-2015 as a link, the landline as a link and the line "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga", all read from `settings`.
5. Every e-mail SHALL be sent from `EMAIL_FROM` with reply-to `settings.email`.
6. No e-mail to a patient SHALL contain a forbidden term of `src/lib/compliance/forbidden-terms.ts` or "Dra.", in its subject, HTML or text.
7. The HTML part SHALL use reading text of at least 18 px, AA contrast, and no ouro text on a light background.
8. IF the provider refuses or fails, or no provider is configured, THEN the sending module SHALL return a failure without throwing, and the server log SHALL record the e-mail kind, the record id and the failure, with no name, e-mail or WhatsApp.
9. Every value typed by a visitor (name, e-mail) SHALL be escaped in the HTML part.

**Independent Test**: Renderizar cada e-mail com dados de teste e conferir HTML e texto; enviar um pelo Mailpit e lê-lo pela API do Mailpit.

---

### P1: Arquivo `.ics` ⭐ MVP

**User Story**: Como paciente, quero pôr o horário no meu calendário com um toque.

**Why P1**: É a "opção de adicionar à agenda" do PRD.

**Acceptance Criteria**:

1. The system SHALL generate an iCalendar file (RFC 5545) with one `VEVENT` whose `DTSTART` and `DTEND` are the appointment's `starts_at` and `ends_at` in UTC (`...Z`).
2. The `VEVENT` SHALL have `UID` `<appointment id>@plenitudecentroauditivo.com.br`, `SUMMARY` "<type name> · Plenitude Centro Auditivo" and `LOCATION` with the clinic address for presencial or "Teleconsulta" for teleconsulta.
3. WHEN the appointment was rescheduled THEN the file SHALL keep the same `UID` with a greater `SEQUENCE`.
4. The file SHALL use CRLF line endings, fold lines longer than 75 octets and escape commas, semicolons and backslashes in text values.

**Independent Test**: Gerar o arquivo de um agendamento às 10:00 de Campo Grande e ler `DTSTART:...T140000Z`.

---

### P1: Confirmação ao paciente ⭐ MVP

**User Story**: Como paciente, quero receber no e-mail o meu horário e os links para mudar ou cancelar.

**Why P1**: A tela do E5 promete este e-mail.

**Acceptance Criteria**:

1. WHEN a booking from `/agendar` or the landing card is saved THEN the system SHALL send one e-mail to the patient's e-mail with the subject "Agendamento confirmado: <type name>, <long date and time>".
2. The confirmation SHALL show the patient's first name in "Olá, <first name>.", the type name, the modality ("Presencial" or "Teleconsulta") and the long date and time in Campo Grande.
3. WHERE the modality is presencial the confirmation SHALL show the clinic address and a "Ver no mapa" link to Google Maps for that address.
4. WHERE the modality is teleconsulta the confirmation SHALL say "Antes do horário, a clínica envia pelo WhatsApp o link da chamada." and show no address.
5. The confirmation SHALL have the links "Reagendar" and "Cancelar" to `<NEXT_PUBLIC_SITE_URL>/agendamento/<token>` with the reschedule and cancel tokens saved with the booking, and the sentence "Você pode reagendar ou cancelar por estes links até <reschedule_deadline_hours> horas antes do horário."
6. The confirmation SHALL attach the `.ics` of the appointment as `agendamento.ics`.
7. WHEN the e-mail is sent THEN the confirmation step SHALL keep "Enviamos a confirmação para <e-mail>, com os links para reagendar ou cancelar."
8. IF the e-mail is not sent THEN the booking SHALL stay saved and the confirmation step SHALL show "Não conseguimos enviar o e-mail agora. A clínica confirma o seu horário pelo WhatsApp." in place of that sentence (Q41).

**Independent Test**: Agendar pelo `/agendar`, ler o e-mail no Mailpit e abrir o link "Reagendar".

---

### P1: Reagendamento e cancelamento ao paciente ⭐ MVP

**User Story**: Como paciente, quero o horário novo por e-mail quando reagendo, e a confirmação do cancelamento quando cancelo.

**Why P1**: O e-mail antigo passa a ter horário e links que não valem mais.

**Acceptance Criteria**:

1. WHEN a reschedule by link succeeds THEN the system SHALL send one e-mail with the subject "Horário alterado: <type name>, <new long date and time>", the old and the new date and time, the address or the teleconsulta sentence as in the confirmation, the new "Reagendar" and "Cancelar" links and the new `.ics` attached.
2. WHEN a cancel by link succeeds THEN the system SHALL send one e-mail with the subject "Agendamento cancelado: <type name>, <long date and time>", the sentence "Seu agendamento foi cancelado.", a link "Agendar outro horário" to `<NEXT_PUBLIC_SITE_URL>/agendar` and no `.ics`.
3. IF a reschedule or cancel answers taken, expired, deadline or invalid THEN the system SHALL send no e-mail.
4. IF the reschedule or cancel e-mail is not sent THEN the change SHALL stay saved and the page SHALL add "Não conseguimos enviar o e-mail agora. A clínica confirma pelo WhatsApp." under "Horário alterado" or "Agendamento cancelado" (Q41).

**Independent Test**: Reagendar e depois cancelar pelo link e ler os dois e-mails no Mailpit.

---

### P1: Avisos para a clínica ⭐ MVP

**User Story**: Como recepção, quero saber na hora que alguém agendou, mudou ou cancelou, ou se interessou por um aparelho.

**Why P1**: Sem o aviso, a clínica só descobre o agendamento abrindo o banco.

**Acceptance Criteria**:

1. WHEN a booking from the site is saved THEN the system SHALL send one e-mail to `settings.notification_email` with the subject "Novo agendamento: <type name>, <long date and time>" and the patient's name, WhatsApp and e-mail, the modality, the source, the UTM values and the interest model name when there is one.
2. WHEN a reschedule by link succeeds THEN the system SHALL send one e-mail to `settings.notification_email` with the subject "Agendamento remarcado: <type name>, <new long date and time>", the old and the new date and time, and the patient's name and WhatsApp (Q43).
3. WHEN a cancel by link succeeds THEN the system SHALL send one e-mail to `settings.notification_email` with the subject "Agendamento cancelado pelo paciente: <type name>, <long date and time>" and the patient's name and WhatsApp (Q43).
4. WHEN a lead is saved THEN the system SHALL send one e-mail to `settings.notification_email` with the subject "Novo interesse: <model name>" ("Novo interesse: sem modelo escolhido" when the lead has no model) and the name, the WhatsApp, the model, the page it came from, the UTM values and the date and time in Campo Grande.
5. IF the patient's e-mail of that event was not sent THEN the clinic notice SHALL say "O e-mail ao paciente não foi enviado." (Q41).
6. IF the clinic notice is not sent THEN the booking, change or lead SHALL stay saved and the visitor SHALL see the same screen as when it is sent.
7. The subject of a clinic notice SHALL contain no name, e-mail or WhatsApp.

**Independent Test**: Agendar, reagendar, cancelar e mandar um lead, e ler os quatro avisos no Mailpit no endereço de `settings.notification_email`.

---

### P2: Lembrete na véspera

**User Story**: Como paciente, quero um lembrete antes do horário, para não esquecer.

**Why P2**: RF-03 é Should; a confirmação já tem o horário e o `.ics`.

**Acceptance Criteria**:

1. WHEN `GET /api/cron/lembretes` is called with `Authorization: Bearer <CRON_SECRET>` THEN the system SHALL send one reminder to each `confirmado` appointment whose `starts_at` falls on the next day in Campo Grande and whose `reminder_sent_at` is null, and answer 200 with the count sent (Q42).
2. The reminder SHALL have the subject "Lembrete: <type name> amanhã, às <HH:MM>", the long date and time, the address and "Ver no mapa" link for presencial or the teleconsulta sentence, and "Para mudar ou cancelar, fale com a clínica pelo WhatsApp." with the WhatsApp link.
3. WHEN a reminder is sent THEN the system SHALL set `reminder_sent_at` of that appointment.
4. WHEN the route runs twice, or two runs overlap, THEN each appointment SHALL get at most one reminder.
5. IF a reminder fails THEN the system SHALL leave `reminder_sent_at` null so that a later run on the same day sends it.
6. IF the request has no `Authorization` header or a wrong secret, or `CRON_SECRET` is not set, THEN the route SHALL answer 401 and send nothing.
7. WHEN an appointment is rescheduled THEN its `reminder_sent_at` SHALL be null again.
8. The system SHALL send no reminder to an appointment with status other than `confirmado`.
9. The `vercel.json` SHALL schedule the route every day at 14:00 UTC (10:00 in Campo Grande).

**Independent Test**: Gravar dois agendamentos para amanhã e um para depois de amanhã, chamar a rota duas vezes e ler dois lembretes no Mailpit.

---

## Edge Cases

- IF the patient's e-mail address is refused by the provider THEN the booking SHALL stay saved and the flow SHALL behave as in Q41.
- IF `settings` cannot be read when an e-mail is built THEN the system SHALL use the values of `content/site.ts`, as the footer does (AD-006).
- WHEN an appointment of tomorrow is cancelled before the cron runs THEN it SHALL get no reminder.
- WHEN the patient's name has more than one word THEN "Olá, <first name>." SHALL use only the first word.
- IF the patient's name contains `<`, `>` or `&` THEN the HTML part SHALL show them as text.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| NT-01 | P1: Envio e moldura com a marca | Execute (T2, T4, T5, T9, T15) | Implemented |
| NT-02 | P1: Arquivo `.ics` | Execute (T1, T3, T16, T20) | Implemented |
| NT-03 | P1: Confirmação ao paciente | Execute (T5, T9, T10, T13, T14, T15) | Implemented |
| NT-04 | P1: Reagendamento e cancelamento ao paciente | Execute (T6, T9, T11, T13, T14, T16) | Implemented |
| NT-05 | P1: Avisos para a clínica | Execute (T8, T9, T12, T13, T15, T16, T17) | Implemented |
| NT-06 | P2: Lembrete na véspera | Execute (T1, T7, T18, T19, T20) | Implemented |

**Coverage:** 6 total, 6 mapped to tasks, 0 unmapped

---

## Sources

- `docs/plan/PLAN.md` - E6-01 a E6-08 e seus critérios de aceite
- `docs/PRD.md` - AG-06, RF-03, RF-10, RT-01, RT-02, LGPD e o passo 5 do fluxo do paciente
- `docs/prompt-claude-code.md` - linha do E6 e o e-mail da clínica
- `docs/plan/QUESTIONS-AND-RISKS.md` - Q4 (contas) e o risco do cron diário no plano Hobby
- `.specs/features/e05-agendamento/spec.md` - tokens, links, prazo e textos da confirmação
- `.specs/features/e03-vitrine-beltone/spec.md` - lead e regra de duplicidade
- Não há captura de e-mail nas telas (`docs/design/captures`); o spec fixa o conteúdo, não o layout

---

## Success Criteria

- [ ] Agendar, reagendar e cancelar pelo site deixa no Mailpit o e-mail do paciente e o aviso da clínica de cada passo, com os links que abrem as páginas do E5.
- [ ] Chamar a rota do lembrete duas vezes no mesmo dia manda exatamente um lembrete por agendamento de amanhã.
- [ ] Um envio que falha nunca desfaz um agendamento, uma mudança ou um lead.
