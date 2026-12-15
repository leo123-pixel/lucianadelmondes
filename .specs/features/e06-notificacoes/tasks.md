# E6 Notificações Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/e06-notificacoes/design.md`
**Status**: Approved
**Approved**: 2026-12-14 - user: "Aprovar design e tarefas" (resposta a "Aprova o design (abordagem A), as 20 tarefas e as 2 mudanças de texto do spec?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run db**: `pnpm db:test`
**Run unit**: `pnpm exec vitest run --reporter=verbose`
**Run e2e**: `pnpm exec playwright test --reporter=list`

Depende do E5 concluído. A migration nova vai só ao banco local. Nenhum e-mail sai pela Resend: sem `RESEND_API_KEY` no ambiente local, tudo vai ao Mailpit do Supabase local. Nada de deploy.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, AD-009, `tasks.md` do E3, do E4 e do E5.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migrations (`supabase/migrations/**`) | integration (pgTAP) | Cada função e mudança: zerar o lembrete, `sequence`, marcar uma vez, devolver a marca, status e janela, permissões | `supabase/tests/*.test.sql` | `pnpm db:test` |
| Tipos gerados (`src/lib/supabase/types.ts`) | none | Build gate only | - | `pnpm typecheck` |
| Envio, `.ics` e e-mails (`src/lib/email/**`) | unit | 1:1 com os critérios de NT-01 a NT-06 que falam do conteúdo; snapshot do texto puro da confirmação (E6-01); termos proibidos em todos os e-mails | `src/lib/email/*.test.ts(x)` | `pnpm test` |
| Avisos e lembrete (`src/lib/notifications/*.ts`, exceto `repository.ts`) | unit | Ordem paciente e clínica, `emailSent`, falhas, janela de amanhã, devolução da marca | `src/lib/notifications/*.test.ts` | `pnpm test` |
| Regras do E5 e do E3 alteradas (`book.ts`, `link.ts`, `create-lead.ts`) | unit | Hooks chamados só quando o critério manda, `emailSent` no estado | testes existentes ao lado | `pnpm test` |
| Server Actions e Route Handler | unit | Hooks montados com o envio do ambiente; 401 e 200 da rota | `src/lib/**/actions.test.ts`, `src/app/api/cron/lembretes/route.test.ts` | `pnpm test` |
| Repositórios (`repository.ts`) | e2e | Cada leitura e RPC exercida pelo fluxo real com o e-mail lido no Mailpit | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Componentes | unit (Testing Library) | A frase de cada estado de envio | `src/components/booking/*.test.tsx` | `pnpm test` |
| Fluxos e rota do cron | e2e | E-mails e avisos lidos no Mailpit; links abrem as páginas do E5; lembrete uma vez por agendamento | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Configuração (`vercel.json`, `.env.example`, `ci.yml`) | unit | O cron do `vercel.json` | `src/lib/notifications/vercel.test.ts` | `pnpm test` |
| Documentação (`docs/plan/*.md`) | none | Build gate only | - | - |

Nenhuma tela do E6 tem captura: o spec fixa o conteúdo dos e-mails, não o layout.

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| DB | Tarefa da migration | `pnpm db:reset && pnpm db:test && pnpm test` |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Quick + build | Tarefas que trazem dependência nova ou rota | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm build` |
| Full | Tarefas com e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

Phases are ordered and run sequentially - each phase completes before the next begins, and tasks within a phase execute in order.

### Phase 1: Banco local

```
T1
```

### Phase 2: Envio e moldura

```
T2
T3
T4
```

### Phase 3: Conteúdo dos e-mails

```
T4 → T5
T5 → T6
T5 → T7
T4 → T8
```

### Phase 4: Avisos ligados ao agendamento e ao lead

```
T2 → T9
T3 → T9
T6 → T9
T7 → T9
T8 → T9
T9 → T10
T1 → T11
T9 → T11
T9 → T12
T10 → T13
T11 → T13
T12 → T13
T10 → T14
T11 → T14
```

### Phase 5: Provas na página real

```
T13 → T15
T14 → T15
T15 → T16
T15 → T17
```

### Phase 6: Lembrete

```
T1 → T18
T7 → T18
T9 → T18
T18 → T19
```

### Phase 7: Fechamento

```
T19 → T20
```

---

## Task Breakdown

### T1: Funções do lembrete e reagendamento que zera o lembrete

**What**: Migration que recria `reschedule_appointment` (mesma assinatura) para zerar `reminder_sent_at` e devolver `sequence`, e cria `claim_reminders(p_from, p_to)` e `release_reminder(p_id, p_claimed_at)`, execução só do `service_role`; tipos regenerados; o pgTAP no mesmo passo.
**Where**: `supabase/migrations/0021_notificacoes.sql`
**Depends on**: None
**Reuses**: `supabase/migrations/0020_link_agendamento.sql`, `supabase/tests/0019_link_agendamento.test.sql` (montagem do agendamento)
**Requirement**: NT-06, NT-02

**Done when**:

- [x] Cobre C12 (banco), C33 (banco), C35 (banco), C36 (banco), C37 (banco), C39, C40 e C44 em `supabase/tests/0020_notificacoes.test.sql`, mais a recusa de quem não é service role
- [x] Os testes de `supabase/tests/0019_link_agendamento.test.sql` seguem passando
- [x] `src/lib/supabase/types.ts` regenerado
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e06): funções do lembrete e reagendamento que zera o lembrete [E6-08/T1]`

---

### T2: Módulo de envio

**What**: `MAILPIT_URL` opcional em `src/env.ts` e no `.env.example`; `createMailer(env, fetch?)` com a saída Resend (SDK `resend`) e a saída Mailpit (`POST /api/v1/send`), falha sem lançar e `{ ok: false, reason: "not_configured" }` sem nenhuma; `logEmail` sem dado pessoal; a CI grava `MAILPIT_URL`, `EMAIL_FROM` e `CRON_SECRET` no `.env.local` do e2e; o `.env.local` local ganha as três (segredo gerado, nunca impresso).
**Where**: `src/lib/email/mailer.ts`
**Depends on**: None
**Reuses**: `src/env.ts`
**Requirement**: NT-01

**Done when**:

- [x] Cobre C1, C2 (unidade), C5 (remetente) e C8 em `src/lib/email/mailer.test.ts` e `src/lib/email/log.test.ts`, com o `fetch` global trocado (nenhuma chamada de rede)
- [x] `src/env.test.ts` cobre `MAILPIT_URL` opcional e inválido
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm build`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick + build
**Commit**: `feat(e06): envio pela Resend ou pelo Mailpit local [E6-01/T2]`

---

### T3: Arquivo `.ics`

**What**: `buildIcs({ id, startsAt, endsAt, typeName, location, sequence, now })` em RFC 5545: `UID`, `DTSTAMP`, `DTSTART` e `DTEND` em UTC, `SEQUENCE`, `SUMMARY`, `LOCATION`, CRLF, dobra em 75 octetos e escape.
**Where**: `src/lib/email/ics.ts`
**Depends on**: None
**Reuses**: nada
**Requirement**: NT-02

**Done when**:

- [x] Cobre C10, C11, C12 (unidade) e C13 em `src/lib/email/ics.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): gerador do arquivo de calendário [E6-02/T3]`

---

### T4: Moldura dos e-mails

**What**: `Moldura` com o React Email (logotipo textual, rodapé de `settings`, cores do Manual, texto de 18 px, `lang="pt-BR"`) e `renderEmail(element)` que devolve `{ html, text }`; o build confirma que o `render` roda no servidor do Next.
**Where**: `src/lib/email/moldura.tsx`
**Depends on**: None
**Reuses**: `src/content/site.ts` (`PublicSettings`, `phoneHref`), formato do `wa.me` de `src/components/site/whatsapp-link.tsx`
**Requirement**: NT-01

**Done when**:

- [x] Cobre C3 (moldura), C4 e C7 em `src/lib/email/moldura.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm build`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick + build
**Commit**: `feat(e06): moldura dos e-mails com a marca [E6-01/T4]`

---

### T5: E-mail de confirmação ao paciente

**What**: `confirmacaoEmail(data, settings)` com assunto, "Olá, <primeiro nome>.", tipo, modalidade, data por extenso, o bloco `Local` (endereço e "Ver no mapa", ou a frase da teleconsulta), os links "Reagendar" e "Cancelar" e a frase do prazo; o teste de termos proibidos de todos os e-mails nasce aqui com a confirmação; snapshot do texto puro.
**Where**: `src/lib/email/paciente.tsx`
**Depends on**: T4
**Reuses**: T4, `src/lib/booking/timezone.ts`, `src/lib/compliance/forbidden-terms.ts`
**Requirement**: NT-03, NT-01

**Done when**:

- [x] Cobre C3 (confirmação), C6, C9, C14 (unidade), C15, C16, C17 e C18 (unidade) em `src/lib/email/paciente.test.tsx` e `src/lib/email/compliance.test.tsx`
- [x] Snapshot do texto puro da confirmação (E6-01)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): e-mail de confirmação ao paciente [E6-03/T5]`

---

### T6: E-mails de reagendamento e cancelamento ao paciente

**What**: `reagendamentoEmail` (horário antigo e novo, local, links novos) e `cancelamentoEmail` ("Seu agendamento foi cancelado.", "Agendar outro horário"), incluídos no teste de termos proibidos.
**Where**: `src/lib/email/paciente.tsx`
**Depends on**: T5
**Reuses**: T5 (bloco `Local`, links)
**Requirement**: NT-04

**Done when**:

- [x] Cobre C22 (unidade) e C23 (unidade) em `src/lib/email/paciente.test.tsx`; C6 estendido aos dois
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): e-mails de reagendamento e cancelamento [E6-04/T6]`

---

### T7: E-mail de lembrete

**What**: `lembreteEmail` com assunto "Lembrete: <tipo> amanhã, às <HH:MM>", data por extenso, local e "Para mudar ou cancelar, fale com a clínica pelo WhatsApp." com o link; incluído no teste de termos proibidos.
**Where**: `src/lib/email/paciente.tsx`
**Depends on**: T5
**Reuses**: T5
**Requirement**: NT-06

**Done when**:

- [x] Cobre C34 em `src/lib/email/paciente.test.tsx`; C6 estendido ao lembrete
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): e-mail de lembrete na véspera [E6-08/T7]`

---

### T8: Avisos para a clínica

**What**: `avisoAgendamento`, `avisoReagendamento`, `avisoCancelamento` e `avisoLead`, com os dados de cada critério, a linha "O e-mail ao paciente não foi enviado." quando pedida e assuntos sem dado pessoal; lead sem modelo com o assunto "Novo interesse: sem modelo escolhido" (design, risco 2); incluídos no teste de termos proibidos.
**Where**: `src/lib/email/clinica.tsx`
**Depends on**: T4
**Reuses**: T4, `src/lib/booking/timezone.ts`
**Requirement**: NT-05

**Done when**:

- [x] Cobre C26 (unidade), C27 (unidade), C28 (unidade), C29 (unidade) e C32 em `src/lib/email/clinica.test.tsx`; C6 estendido aos avisos
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): avisos de agendamento, mudança, cancelamento e lead [E6-06/T8]`

---

### T9: Orquestração dos avisos

**What**: `emailSettings()` (service role, reserva em `SITE` e no endereço padrão de aviso) e `notifyBooked`, `notifyRescheduled`, `notifyCancelled`, `notifyLead`: e-mail ao paciente com `replyTo` de `settings.email` e o `.ics` anexado como `agendamento.ics` quando cabe, depois o aviso à clínica com o resultado; devolvem `{ emailSent }`, nunca lançam, registram cada envio sem dado pessoal.
**Where**: `src/lib/notifications/notify.ts`
**Depends on**: T2, T3, T6, T7, T8
**Reuses**: T2 a T8
**Requirement**: NT-03, NT-04, NT-05, NT-01

**Done when**:

- [x] Cobre C5 (resposta), C19 (unidade), C30, C31 (agenda), C42 e C43 em `src/lib/notifications/notify.test.ts` e `src/lib/notifications/settings.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): avisos ao paciente e à clínica depois de gravar [E6-03/T9]`

---

### T10: Agendamento com o resultado do e-mail

**What**: `BookedEvent` com fim, WhatsApp, origem, UTM e nome do modelo; `onBooked` devolve `{ emailSent }`; `BookingSummary.emailSent` (honeypot `true`); o repositório devolve `endsAt` e o modelo ativo com nome.
**Where**: `src/lib/booking/book.ts`
**Depends on**: T9
**Reuses**: `src/lib/booking/repository.ts`
**Requirement**: NT-03

**Done when**:

- [x] Cobre C21 (domínio) em `src/lib/booking/book.test.ts`; os testes existentes ajustados ao `emailSent`, sem perder nenhum
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): agendamento sabe se o e-mail saiu [E6-03/T10]`

---

### T11: Link de reagendar e cancelar com o resultado do e-mail

**What**: `TokenRow` com id, fim e contato do paciente (fora de `LinkView`); `onRescheduled` com o horário antigo, o novo, `endsAt`, `sequence` e os tokens; `onCancelled` com o contato; ambos devolvem `{ emailSent }`; `LinkActionState` com `emailSent`; nenhum hook chamado em `taken`, `expired`, `deadline` ou `invalid`; repositório lê o paciente e o `sequence`.
**Where**: `src/lib/booking/link.ts`
**Depends on**: T1, T9
**Reuses**: `src/lib/booking/repository.ts`
**Requirement**: NT-04

**Done when**:

- [x] Cobre C24 e C25 (domínio) em `src/lib/booking/link.test.ts`; o teste de que `LinkView` não leva nome, WhatsApp nem e-mail segue passando
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): reagendar e cancelar sabem se o e-mail saiu [E6-04/T11]`

---

### T12: Lead com aviso à clínica

**What**: `createLead` ganha `onCreated` chamado só depois do `insert` (nunca no honeypot nem no duplicado), com nome, WhatsApp, nome do modelo, origem, página, UTM e hora; falha do aviso não muda o estado; o repositório lê o nome do modelo.
**Where**: `src/lib/leads/create-lead.ts`
**Depends on**: T9
**Reuses**: `src/lib/leads/repository.ts`
**Requirement**: NT-05

**Done when**:

- [x] Cobre C31 (lead) e C45 em `src/lib/leads/create-lead.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): aviso de novo lead [E6-07/T12]`

---

### T13: Server Actions com os avisos

**What**: `submitBooking`, `submitReschedule`, `submitCancel` e `submitLead` montam `createMailer(getServerEnv())`, `emailSettings`, `NEXT_PUBLIC_SITE_URL` e os hooks de `notify.ts`.
**Where**: `src/lib/booking/actions.ts`
**Depends on**: T10, T11, T12
**Reuses**: `src/lib/leads/actions.ts`
**Requirement**: NT-03, NT-04, NT-05

**Done when**:

- [x] `src/lib/booking/actions.test.ts` e `src/lib/leads/actions.test.ts` conferem que cada action passa o hook de aviso
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm build`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick + build
**Commit**: `feat(e06): actions ligadas ao envio [E6-03/T13]`

---

### T14: Telas com a frase do envio

**What**: A confirmação troca a frase pelo `emailSent` (Q41); "Horário alterado" e "Agendamento cancelado" ganham "Não conseguimos enviar o e-mail agora. A clínica confirma pelo WhatsApp." quando o e-mail não saiu.
**Where**: `src/components/booking/confirmacao.tsx`
**Depends on**: T10, T11
**Reuses**: `src/components/booking/reagendar.tsx`, `src/components/booking/cancelar.tsx`, `src/components/booking/fluxo.tsx`, `src/components/booking/cartao-landing.tsx`
**Requirement**: NT-03, NT-04

**Done when**:

- [x] Cobre C20 (componente), C21 (componente) e C25 (componentes) em `confirmacao.test.tsx`, `reagendar.test.tsx` e `cancelar.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): telas dizem se o e-mail saiu [E6-03/T14]`

---

### T15: E-mails do agendamento lidos no Mailpit

**What**: `e2e/mailpit.ts` (busca por destinatário e texto, leitura da mensagem, do anexo e apagamento só das mensagens achadas) e `e2e/emails-agendar.spec.ts`: agendar por `/agendar` e pela landing deixa no Mailpit uma confirmação com o assunto, o `.ics` e os links, e o aviso da clínica; o link "Reagendar" do e-mail abre a página de reagendar; a tela diz que o e-mail foi enviado.
**Where**: `e2e/emails-agendar.spec.ts`
**Depends on**: T13, T14
**Reuses**: `e2e/db.ts`, `e2e/agendar.spec.ts` (`irAoPasso`)
**Requirement**: NT-01, NT-03, NT-05

**Done when**:

- [x] Cobre C2 (envio real), C14 (página), C18 (página), C19 (página), C20 (página) e C26 (página) em `e2e/emails-agendar.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e06): confirmação e aviso do agendamento no Mailpit [E6-03/T15]`

---

### T16: E-mails do reagendamento e do cancelamento lidos no Mailpit

**What**: `e2e/emails-link.spec.ts`: reagendar pelo link deixa o e-mail com o horário antigo e o novo, os links novos e o `.ics` com o mesmo `UID` e `SEQUENCE:1`, e o aviso "Agendamento remarcado"; cancelar deixa "Agendamento cancelado" ao paciente sem anexo e o aviso "Agendamento cancelado pelo paciente".
**Where**: `e2e/emails-link.spec.ts`
**Depends on**: T15
**Reuses**: T15, `e2e/db.ts` (`bookWithLinks`)
**Requirement**: NT-04, NT-05, NT-02

**Done when**:

- [x] Cobre C12 (página), C22 (página), C23 (página), C27 (página) e C28 (página) em `e2e/emails-link.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e06): e-mails de reagendar e cancelar no Mailpit [E6-04/T16]`

---

### T17: Aviso de lead lido no Mailpit

**What**: `e2e/emails-lead.spec.ts`: o formulário da página do modelo deixa o aviso "Novo interesse: <modelo>" com nome, WhatsApp, página e UTM; o mesmo envio repetido não deixa segundo aviso.
**Where**: `e2e/emails-lead.spec.ts`
**Depends on**: T15
**Reuses**: T15, `e2e/modelo.spec.ts` (preenchimento do lead)
**Requirement**: NT-05

**Done when**:

- [x] Cobre C29 (página) e C45 (página) em `e2e/emails-lead.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e06): aviso de lead no Mailpit [E6-07/T17]`

---

### T18: Envio dos lembretes

**What**: `sendReminders(now, deps)`: janela do dia seguinte de Campo Grande, `claim_reminders`, um lembrete por linha, `release_reminder` na falha, `{ sent }`; repositório com as 2 RPCs.
**Where**: `src/lib/notifications/lembretes.ts`
**Depends on**: T1, T7, T9
**Reuses**: `src/lib/booking/timezone.ts`, T2, T7, T9
**Requirement**: NT-06

**Done when**:

- [x] Cobre C33 (unidade) e C37 (unidade) em `src/lib/notifications/lembretes.test.ts`, com o fuso do processo em `UTC` e em `Asia/Tokyo`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e06): envio dos lembretes da véspera [E6-08/T18]`

---

### T19: Rota do cron do lembrete

**What**: `GET /api/cron/lembretes` com `Authorization: Bearer <CRON_SECRET>` (comparação em tempo constante), `401` sem efeito, `200 { sent }`, `500` sem dado; `vercel.json` com o cron às 14:00 UTC; o e2e grava agendamentos de amanhã e de depois de amanhã, um cancelado, chama a rota duas vezes em paralelo e de novo, e confere os lembretes no Mailpit e o `reminder_sent_at`.
**Where**: `src/app/api/cron/lembretes/route.ts`
**Depends on**: T18
**Reuses**: T18, `src/lib/booking/tokens.ts` (`timingSafeEqual`), `e2e/db.ts`, `e2e/mailpit.ts`
**Requirement**: NT-06

**Done when**:

- [x] Cobre C38 (unidade) e C41 em `src/app/api/cron/lembretes/route.test.ts` e `src/lib/notifications/vercel.test.ts`
- [x] Cobre C33 (página), C35 (página), C36 (página), C38 (página) e C44 (página) em `e2e/lembretes.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e06): rota do cron do lembrete [E6-08/T19]`

---

### T20: Documentação das rotas, do banco e do ambiente

**What**: `docs/plan/ROUTES.md` sem `/agendamento/[token]/ics` e com `/api/cron/lembretes`; `docs/plan/DATA-MODEL.md` com `claim_reminders`, `release_reminder` e a mudança em `reschedule_appointment`; rastreabilidade do spec atualizada.
**Where**: `docs/plan/ROUTES.md`
**Depends on**: T19
**Reuses**: `docs/plan/DATA-MODEL.md`
**Requirement**: NT-02, NT-06

**Done when**:

- [x] As duas páginas batem com o código (rotas em `src/app`, funções em `supabase/migrations`)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: none
**Gate**: Quick
**Commit**: `docs(e06): rotas, funções do banco e ambiente dos e-mails [E6-08/T20]`

---

## Checks

**C1** - Com `RESEND_API_KEY` e `EMAIL_FROM`, o envio vai a `https://api.resend.com/emails` com `from` igual a `EMAIL_FROM`, `to`, `subject`, `html`, `text` e o anexo (NT-01, AC 1)
Proof: run unit | ✓ email mailer sends through the Resend API when the key and the sender are set

**C2** - Sem `RESEND_API_KEY` e com `MAILPIT_URL`, o envio vai a `<MAILPIT_URL>/api/v1/send`, e o e2e lê o e-mail na caixa do Mailpit (NT-01, AC 2)
Proof: run unit | ✓ email mailer sends to the Mailpit send API without the Resend key
Proof: run e2e | ✓ emails booking from agendar leaves the confirmation in Mailpit

**C3** - Todo e-mail tem HTML com `lang="pt-BR"` e uma parte em texto puro com as mesmas informações: na confirmação, o texto traz tipo, modalidade, data, local, os 2 links e a frase do prazo (NT-01, AC 3)
Proof: run unit | ✓ email moldura renders html with lang pt-BR and a plain text part
Proof: run unit | ✓ email paciente confirmation text part has the same information as the html

**C4** - Todo e-mail mostra "PLENITUDE" e "CENTRO AUDITIVO" e termina com endereço, link do WhatsApp (67) 99127-2015, link do fixo e a linha "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga", lidos dos settings passados (outro endereço nos settings aparece no rodapé) (NT-01, AC 4)
Proof: run unit | ✓ email moldura shows the logotype and the footer read from settings

**C5** - Todo e-mail sai de `EMAIL_FROM` com resposta para `settings.email` (NT-01, AC 5)
Proof: run unit | ✓ email mailer sends from EMAIL_FROM in both outputs
Proof: run unit | ✓ notifications notify sends every e-mail with reply-to settings email

**C6** - Nenhum dos 8 e-mails (confirmação, reagendamento, cancelamento, lembrete e os 4 avisos), nas versões presencial e teleconsulta, tem termo de `forbidden-terms.ts` ou "Dra." no assunto, no HTML ou no texto (NT-01, AC 6)
Proof: run unit | ✓ email compliance no e-mail has a forbidden term or Dra

**C7** - O texto de leitura do HTML tem pelo menos 18 px, todo par de cor de texto e fundo tem contraste AA e nenhum texto usa o ouro `#d6a94c` sobre fundo claro (NT-01, AC 7)
Proof: run unit | ✓ email moldura uses 18 px reading text AA contrast and no ouro text

**C8** - Recusa do provedor, exceção de rede e nenhum provedor configurado devolvem `{ ok: false }` sem lançar; o log tem o tipo, o id e a falha, e não tem o nome, o e-mail nem o WhatsApp (NT-01, AC 8)
Proof: run unit | ✓ email mailer returns a failure without throwing when the provider fails or is missing
Proof: run unit | ✓ email log records kind id and result without personal data
Proof: run unit | ✓ notifications notify logs each send with the kind and the id and without personal data

**C9** - Um nome com `<b>`, `>` e `&` aparece escapado no HTML (`&lt;b&gt;`) e como texto no texto puro (NT-01, AC 9; edge case do nome)
Proof: run unit | ✓ email paciente escapes the patient name in the html
Proof: run unit | ✓ email clinica escapes the typed name e-mail and utm in the html

**C10** - Um agendamento às 10:00 de Campo Grande gera `DTSTART:...T140000Z` e `DTEND` com o fim em UTC (NT-02, AC 1)
Proof: run unit | ✓ email ics writes start and end in UTC

**C11** - O `VEVENT` tem `UID:<id>@plenitudecentroauditivo.com.br`, `SUMMARY:<tipo> · Plenitude Centro Auditivo` e `LOCATION` com o endereço (presencial) ou `Teleconsulta` (NT-02, AC 2)
Proof: run unit | ✓ email ics has the uid summary and location for both modalities

**C12** - O reagendamento repete o `UID` com `SEQUENCE` maior: a função do banco devolve 1 no primeiro reagendamento e 2 no segundo, e o `.ics` do e-mail de reagendamento tem o mesmo `UID` da confirmação e `SEQUENCE:1` (NT-02, AC 3)
Proof: run unit | ✓ email ics keeps the uid with the given sequence
Proof: run db | ok reschedule_appointment returns the sequence of reschedules
Proof: run e2e | ✓ emails reschedule ics keeps the uid with sequence 1

**C13** - O arquivo usa CRLF, nenhuma linha passa de 75 octetos (contando bytes UTF-8) e vírgula, ponto e vírgula e barra invertida saem escapados (NT-02, AC 4)
Proof: run unit | ✓ email ics uses CRLF folds at 75 octets and escapes text

**C14** - Agendar grava e deixa exatamente um e-mail para o paciente com o assunto "Agendamento confirmado: <tipo>, <data e hora por extenso>" (NT-03, AC 1)
Proof: run unit | ✓ email paciente confirmation has the subject with type and long date
Proof: run e2e | ✓ emails booking from agendar sends one confirmation with the subject

**C15** - A confirmação tem "Olá, Maria." para "Maria da Silva", o tipo, "Presencial" ou "Teleconsulta" e a data por extenso de Campo Grande (NT-03, AC 2; edge case do primeiro nome)
Proof: run unit | ✓ email paciente confirmation greets by first name and shows type modality and long date

**C16** - Presencial mostra o endereço da clínica e "Ver no mapa" com `https://www.google.com/maps/search/?api=1&query=` e o endereço codificado (NT-03, AC 3)
Proof: run unit | ✓ email paciente presencial shows the address and the map link

**C17** - Teleconsulta mostra "Antes do horário, a clínica envia pelo WhatsApp o link da chamada." e nenhum endereço nem "Ver no mapa" (NT-03, AC 4)
Proof: run unit | ✓ email paciente teleconsulta shows the call sentence and no address

**C18** - "Reagendar" e "Cancelar" apontam para `<NEXT_PUBLIC_SITE_URL>/agendamento/<token>` com os tokens gravados, a frase do prazo usa `reschedule_deadline_hours`, e o link "Reagendar" do e-mail abre a página de reagendar (NT-03, AC 5)
Proof: run unit | ✓ email paciente confirmation links reschedule and cancel with the tokens and the deadline
Proof: run e2e | ✓ emails confirmation reagendar link opens the reschedule page

**C19** - A confirmação leva o anexo `agendamento.ics` com o `.ics` do agendamento (NT-03, AC 6)
Proof: run unit | ✓ notifications notify booked attaches agendamento ics
Proof: run e2e | ✓ emails confirmation carries agendamento ics

**C20** - Com o e-mail enviado, o passo 5 diz "Enviamos a confirmação para <e-mail>, com os links para reagendar ou cancelar." (NT-03, AC 7)
Proof: run unit | ✓ booking confirmacao keeps the sentence when the e-mail was sent
Proof: run e2e | ✓ emails booking step 5 says the confirmation was sent

**C21** - Sem o e-mail, o agendamento fica gravado (`booked` com `emailSent: false`) e o passo 5 diz "Não conseguimos enviar o e-mail agora. A clínica confirma o seu horário pelo WhatsApp." no lugar da frase do envio (NT-03, AC 8)
Proof: run unit | ✓ booking book returns booked with emailSent false when the e-mail fails
Proof: run unit | ✓ booking confirmacao shows the WhatsApp sentence when the e-mail was not sent

**C22** - Reagendar deixa um e-mail com o assunto "Horário alterado: <tipo>, <nova data e hora>", o horário antigo e o novo, o local, os links novos e o `.ics` novo (NT-04, AC 1)
Proof: run unit | ✓ email paciente reschedule shows old and new times the place and the new links
Proof: run e2e | ✓ emails reschedule by link sends the new times links and ics

**C23** - Cancelar deixa um e-mail com o assunto "Agendamento cancelado: <tipo>, <data e hora>", "Seu agendamento foi cancelado.", "Agendar outro horário" para `<NEXT_PUBLIC_SITE_URL>/agendar` e nenhum anexo (NT-04, AC 2)
Proof: run unit | ✓ email paciente cancel says it was cancelled and links to agendar
Proof: run e2e | ✓ emails cancel by link sends the cancellation without attachment

**C24** - Reagendar ou cancelar que responde `taken`, `expired`, `deadline` ou `invalid` não chama nenhum aviso (NT-04, AC 3)
Proof: run unit | ✓ booking link calls no notice when the reschedule or cancel is refused

**C25** - Sem o e-mail, a mudança fica gravada (`emailSent: false`) e as telas "Horário alterado" e "Agendamento cancelado" acrescentam "Não conseguimos enviar o e-mail agora. A clínica confirma pelo WhatsApp." (NT-04, AC 4)
Proof: run unit | ✓ booking link keeps the change with emailSent false when the e-mail fails
Proof: run unit | ✓ booking reagendar shows the WhatsApp sentence when the e-mail was not sent
Proof: run unit | ✓ booking cancelar shows the WhatsApp sentence when the e-mail was not sent

**C26** - Agendar deixa em `settings.notification_email` o aviso "Novo agendamento: <tipo>, <data e hora>" com nome, WhatsApp, e-mail, modalidade, origem, UTM e o modelo de interesse (NT-05, AC 1)
Proof: run unit | ✓ email clinica booking notice has the patient data source utm and model
Proof: run e2e | ✓ emails booking sends the clinic notice to the notification address

**C27** - Reagendar deixa o aviso "Agendamento remarcado: <tipo>, <nova data e hora>" com o horário antigo e o novo, o nome e o WhatsApp (NT-05, AC 2)
Proof: run unit | ✓ email clinica reschedule notice has old and new times name and whatsapp
Proof: run e2e | ✓ emails reschedule by link sends the clinic notice

**C28** - Cancelar deixa o aviso "Agendamento cancelado pelo paciente: <tipo>, <data e hora>" com o nome e o WhatsApp (NT-05, AC 3)
Proof: run unit | ✓ email clinica cancel notice has the time name and whatsapp
Proof: run e2e | ✓ emails cancel by link sends the clinic notice

**C29** - Um lead gravado deixa o aviso "Novo interesse: <modelo>" com nome, WhatsApp, modelo, página, UTM e data e hora de Campo Grande; sem modelo, "Novo interesse: sem modelo escolhido" (NT-05, AC 4)
Proof: run unit | ✓ email clinica lead notice has name whatsapp model page utm and time
Proof: run unit | ✓ leads create lead names the model saved with the lead and never sem modelo for a chosen model
Proof: run db | ok insert_lead returns the name of the chosen model
Proof: run e2e | ✓ emails lead from the model page sends the clinic notice

**C30** - Quando o e-mail ao paciente falha, o aviso da clínica tem "O e-mail ao paciente não foi enviado."; quando sai, não tem (NT-05, AC 5)
Proof: run unit | ✓ notifications notify adds the unsent line to the clinic notice when the patient e-mail fails

**C31** - Falha só no aviso da clínica mantém `emailSent: true` no agendamento e na mudança, e o lead devolve o mesmo sucesso (NT-05, AC 6)
Proof: run unit | ✓ notifications notify keeps emailSent true when only the clinic notice fails
Proof: run unit | ✓ leads create lead returns the same success when the notice fails

**C32** - Nenhum assunto de aviso tem o nome, o e-mail ou o WhatsApp do paciente (NT-05, AC 7)
Proof: run unit | ✓ email clinica subjects carry no name e-mail or whatsapp

**C33** - A rota manda um lembrete a cada agendamento `confirmado` de amanhã (Campo Grande) com `reminder_sent_at` nulo e responde 200 com a contagem; o de depois de amanhã não recebe (NT-06, AC 1)
Proof: run unit | ✓ notifications lembretes claims the next day in Campo Grande
Proof: run unit | ✓ notifications lembretes sends one reminder per claimed appointment and counts them
Proof: run db | ok claim_reminders returns confirmed appointments in the window without reminder
Proof: run e2e | ✓ lembretes route sends reminders for tomorrow only

**C34** - O lembrete tem o assunto "Lembrete: <tipo> amanhã, às <HH:MM>", a data por extenso, o local ("Ver no mapa" ou a frase da teleconsulta) e "Para mudar ou cancelar, fale com a clínica pelo WhatsApp." com o link (NT-06, AC 2)
Proof: run unit | ✓ email paciente reminder has the subject time place and the WhatsApp sentence

**C35** - Enviado o lembrete, o agendamento tem `reminder_sent_at` preenchido (NT-06, AC 3)
Proof: run db | ok claim_reminders sets reminder_sent_at
Proof: run e2e | ✓ lembretes route marks reminder_sent_at

**C36** - Duas chamadas em paralelo e uma terceira depois deixam exatamente um lembrete por agendamento; a segunda marcação seguida no banco não devolve nada (NT-06, AC 4)
Proof: run db | ok claim_reminders returns nothing the second time
Proof: run e2e | ✓ lembretes route sends one reminder per appointment across overlapping calls

**C37** - Lembrete que falha devolve a marca (`reminder_sent_at` nulo de novo) e a próxima rodada o manda; `release_reminder` com outra marca não muda nada (NT-06, AC 5)
Proof: run unit | ✓ notifications lembretes releases the claim when the send fails
Proof: run db | ok release_reminder clears only the claimed value

**C38** - Sem cabeçalho, com segredo errado ou sem `CRON_SECRET`, a rota responde 401 e não lê o banco nem envia (NT-06, AC 6)
Proof: run unit | ✓ cron lembretes answers 401 without the header a wrong secret or no secret
Proof: run e2e | ✓ lembretes route answers 401 without the secret

**C39** - Reagendar zera `reminder_sent_at` (NT-06, AC 7)
Proof: run db | ok reschedule_appointment clears reminder_sent_at

**C40** - Agendamento `pendente`, `cancelado`, `realizado` ou `faltou` não é marcado nem recebe lembrete (NT-06, AC 8)
Proof: run db | ok claim_reminders skips appointments that are not confirmed

**C41** - O `vercel.json` agenda `/api/cron/lembretes` com `0 14 * * *` e mantém `git.deploymentEnabled.main` em `false` (NT-06, AC 9)
Proof: run unit | ✓ config vercel schedules the reminder cron at 14 UTC

**C42** - Endereço do paciente recusado pelo provedor: o agendamento fica gravado e o fluxo segue Q41 (`emailSent: false`) (edge case do e-mail recusado)
Proof: run unit | ✓ notifications notify returns emailSent false when the provider refuses the patient address

**C43** - Sem `settings`, o e-mail usa os dados de `content/site.ts` e o aviso vai ao endereço padrão (edge case dos settings)
Proof: run unit | ✓ notifications settings falls back to content site when settings fail

**C44** - Um agendamento de amanhã cancelado antes do cron não recebe lembrete (edge case do cancelado)
Proof: run db | ok claim_reminders skips appointments that are not confirmed
Proof: run e2e | ✓ lembretes route skips a cancelled appointment

**C45** - Honeypot e lead repetido em 24 h não geram aviso à clínica (spec, "Lead repetido")
Proof: run unit | ✓ leads create lead sends no notice for a bot or a duplicate
Proof: run e2e | ✓ emails lead sent twice leaves one clinic notice

---

## Handoff

The feature's live state, written as it happens - a compaction gives no warning.

**Settled mid-build:** design abordagem A, as 20 tarefas e as 2 mudanças de texto do spec aprovados em 2026-12-14 ("Aprovar design e tarefas", AD-035); execução em 3 sub-agentes de lote ("Usar 3 sub-agentes", 2026-12-15, à pergunta "Executo as 20 tarefas inline, uma por vez como no E5, ou em 3 sub-agentes?"): lote 1 fases 1 a 3 (T1 a T8), lote 2 fase 4 (T9 a T14), lote 3 fases 5 a 7 (T15 a T20)
**Dispatched:** lote 1 (T1 a T8) em 2026-12-15 sobre ae693a4, returned em 8d1edd4 (T1 a T8 commitados, 330 unitários, pgTAP verde; desvio: bronze #80622d nos títulos e links do e-mail, o `--color-accent-text` do site, porque #8c6a2e sobre off-white dá 4,49:1); lote 2 (T9 a T14) em 2026-12-15 sobre 8d1edd4, returned em 5f14d64 (T9 a T14 commitados, 360 unitários, 113 pgTAP, 140 e2e verdes); lote 3 (T15 a T20) em 2026-12-15 sobre 5f14d64, returned em 1004ec0 (T15 a T20 commitados; 367 unitários, 113 pgTAP, 158 e2e verdes); Verifier (sub-agente independente) em 2026-12-15 sobre 451f785, faixa ae693a4..451f785, com `check_proofs.py` 77 pass; sem sub-agente de telas (nenhum critério cita captura); Verifier returned (FAIL, 5 achados de baixa gravidade, fechados em fb5ee1d; `check_proofs.py` 81 pass em fb5ee1d)

**Walked:** none - nenhuma tela do E6 tem captura; os e-mails são lidos no Mailpit pelo e2e

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7

Phase 1:  T1
Phase 2:  T2 ; T3 ; T4
Phase 3:  T5 → T6
          T7 ; T8
Phase 4:  T9 → T10 ; T11 ; T12
          T13 ; T14
Phase 5:  T15 → T16 ; T17
Phase 6:  T18 → T19
Phase 7:  T20
```

Execution is strictly sequential. 20 tasks pack into 3 batches of whole phases (fases 1 a 3, 4, 5 a 7); como no E5, a execução pode ser inline, uma tarefa por vez.

---

## Task Granularity Check

| Task | Scope | Status |
| --- | --- | --- |
| T1 | 1 migration + o seu teste | ✅ Granular |
| T2 | 1 módulo de envio + o log + a variável nova | ⚠️ 3 coisas ligadas, coesas |
| T3 | 1 função + o seu teste | ✅ Granular |
| T4 | 1 componente + a função de render | ⚠️ 2 coisas ligadas, coesas |
| T5, T7 | 1 e-mail + o seu teste | ✅ Granular |
| T6 | 2 e-mails do mesmo link | ⚠️ 2 coisas ligadas, coesas |
| T8 | 4 avisos curtos no mesmo arquivo | ⚠️ Mesmo formato, coesos |
| T9 | 1 módulo de avisos + a leitura dos settings | ⚠️ 2 coisas ligadas, coesas |
| T10, T11, T12 | 1 módulo de regra + o repositório que ele usa | ⚠️ Padrão do E5 |
| T13 | 1 ligação nas actions | ✅ Granular |
| T14 | 1 frase em 3 telas | ⚠️ Uma mudança, 3 arquivos |
| T15, T16, T17 | 1 arquivo de e2e | ✅ Granular |
| T18 | 1 módulo + as 2 RPCs | ⚠️ Coeso |
| T19 | 1 rota + o `vercel.json` + o seu e2e | ⚠️ Coeso |
| T20 | 2 documentos | ⚠️ Só documentação |

---

## Diagram-Definition Cross-Check

| Task | Depends On (task body) | Diagram Shows | Status |
| --- | --- | --- | --- |
| T1 | None | início da fase 1 | ✅ Match |
| T2, T3, T4 | None | sozinhos | ✅ Match |
| T5 | T4 | fase anterior | ✅ Match |
| T6 | T5 | T5 → T6 | ✅ Match |
| T7 | T5 | T5 → T7 | ✅ Match |
| T8 | T4 | fase anterior | ✅ Match |
| T9 | T2, T3, T6, T7, T8 | fases anteriores | ✅ Match |
| T10 | T9 | T9 → T10 | ✅ Match |
| T11 | T1, T9 | T9 → T11 e fase 1 | ✅ Match |
| T12 | T9 | T9 → T12 | ✅ Match |
| T13 | T10, T11, T12 | T10 → T13, T11 → T13, T12 → T13 | ✅ Match |
| T14 | T10, T11 | T10 → T14, T11 → T14 | ✅ Match |
| T15 | T13, T14 | fase anterior | ✅ Match |
| T16 | T15 | T15 → T16 | ✅ Match |
| T17 | T15 | T15 → T17 | ✅ Match |
| T18 | T1, T7, T9 | fases anteriores | ✅ Match |
| T19 | T18 | T18 → T19 | ✅ Match |
| T20 | T19 | fase anterior | ✅ Match |

---

## Test Co-location Validation

| Task | Code Layer Created/Modified | Matrix Requires | Task Says | Status |
| --- | --- | --- | --- | --- |
| T1 | Migration | integration | integration | ✅ OK |
| T2 a T8 | Envio, `.ics` e e-mails | unit | unit | ✅ OK |
| T9 | Avisos | unit | unit | ✅ OK |
| T10, T11, T12 | Regras + repositório | unit; repositório por e2e | unit; as leituras novas do repositório passam pelo e2e de T15 a T17 | ⚠️ Mesmo arranjo do E5 (T13) |
| T13 | Server Actions | unit | unit | ✅ OK |
| T14 | Componentes | unit | unit | ✅ OK |
| T15, T16, T17 | e2e | e2e | e2e | ✅ OK |
| T18 | Lembrete + repositório | unit; repositório por e2e | unit; as RPCs passam pelo e2e de T19 | ⚠️ Mesmo arranjo |
| T19 | Route Handler + configuração | unit + e2e | e2e (com unitário da rota e do `vercel.json`) | ✅ OK |
| T20 | Documentação | none | none | ✅ OK |
