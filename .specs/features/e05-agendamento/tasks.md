# E5 Agendamento público Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/e05-agendamento/design.md`
**Status**: Approved
**Approved**: 2026-12-14 - user: "Leonardo aprovou o design da E5 (caminho A, commit 3b26835) e as 30 tarefas da agenda online, para serem feitas uma por vez nesta sessão. Nada de deploy antes da E6, como você indicou. Pode começar a implementação." (mensagem de outra sessão dele, enviada com o Allow dele)
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run db**: `pnpm db:test`
**Run unit**: `pnpm exec vitest run --reporter=verbose`
**Run e2e**: `pnpm exec playwright test --reporter=list`

Depende do E4 concluído. As migrations novas vão só ao banco local; nada vai ao banco remoto nem a deploy.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, AD-009, `tasks.md` do E3 e do E4.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migrations e seed (`supabase/**`) | integration (pgTAP) | Cada coluna, trigger, função e permissão; resultados `ok`, `taken`, `invalid`, `expired` e `deadline` | `supabase/tests/*.test.sql` | `pnpm db:test` |
| Tipos gerados (`src/lib/supabase/types.ts`) | none | Build gate only | - | `pnpm typecheck` |
| Regras (`src/lib/booking/*.ts`, exceto `repository.ts` e `actions.ts`) | unit | 1:1 com os critérios do motor, da validação, da gravação e do link; fuso do processo trocado; falha do banco | `src/lib/booking/*.test.ts` | `pnpm test` |
| Server Actions e Route Handler | unit | Leitura do formulário, IP e resposta de falha | `src/lib/booking/actions.test.ts`, `src/app/api/horarios/route.test.ts` | `pnpm test` |
| Repositório (`src/lib/booking/repository.ts`) | e2e | Cada leitura e RPC exercida pela página que a usa, com a linha conferida no banco local | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Componentes | unit (Testing Library) | Cada estado e controle que o critério cita | `src/components/**/*.test.tsx` | `pnpm test` |
| Páginas e API | e2e | Cada critério renderizado na página real (L-012); teclado; 390 e 1440 px; sem JS onde o critério pede | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Documentação (`docs/plan/*.md`) | none | Build gate only | - | - |
| Telas com captura | browser | Foto numa janela do tamanho da captura (L-017), julgada pelo sub-agente de telas | `captures/*.running.png` | - |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| DB | Tarefas de migration e seed | `pnpm db:reset && pnpm db:test && pnpm test` |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm test` |
| Full | Tarefas com e2e | `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e` |
| Build | Tarefas com tela capturada e fim de fase | `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

Phases are ordered and run sequentially - each phase completes before the next begins, and tasks within a phase execute in order.

### Phase 1: Banco local

```
T1 → T2 → T3 → T4
```

### Phase 2: Regras da agenda

```
T5 → T6 → T7
T8
T9 → T10
T6 → T10
T8 → T10
T8 → T11
```

### Phase 3: Servidor

```
T7 → T12
T12 → T13
```

### Phase 4: Telas do fluxo

```
T14
T15
T16
T17
T18
T19
T20
T15 → T21
T16 → T21
T17 → T21
T18 → T21
T19 → T21
T20 → T21
T14 → T22
T21 → T22
T22 → T23
```

### Phase 5: Cartão da landing

```
T24 → T25
```

### Phase 6: Link de reagendar e cancelar

```
T26
T27
T26 → T28
T27 → T28
```

### Phase 7: Fechamento

```
T29 → T30
```

---

## Task Breakdown

### T1: Horizonte e modalidade no banco

**What**: Migration com `settings.booking_horizon_days` (padrão 30, maior que 0) e o trigger `check_appointment_modality` em `appointments`, que recusa `teleconsulta` em tipo sem `allows_teleconsult` e `presencial` em tipo sem `allows_presential`; a view `public_settings` fica como está; tipos regenerados com `pnpm db:types`; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0018_agenda_publica.sql`
**Depends on**: None
**Reuses**: `supabase/migrations/0008_settings.sql`, `supabase/migrations/0013_agenda_agendamentos.sql`
**Requirement**: BK-07, BK-02, BK-04

**Done when**:

- [x] Cobre C11, C34 (banco), C53 e C54 em `supabase/tests/0017_agenda_publica.test.sql`
- [x] `src/lib/supabase/types.ts` regenerado
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e05): horizonte da agenda e modalidade conferida no banco [E5-01/T1]`

---

### T2: Nomes e descrições dos tipos (Q40)

**What**: O seed passa a usar "Adaptação de aparelho", "Retorno e acompanhamento" e "Tampão sob medida" e as 4 descrições da captura; o teste do seed confere nomes e descrições.
**Where**: `supabase/seed.sql`
**Depends on**: T1
**Reuses**: `supabase/tests/0005_seed.test.sql`
**Requirement**: BK-07

**Done when**:

- [x] Cobre C57 em `supabase/tests/0005_seed.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e05): nomes e descrições dos tipos como na tela [E5-01/T2]`

---

### T3: Função de gravação do agendamento

**What**: `book_appointment(...) returns jsonb`: trava consultiva pelo WhatsApp, cria ou atualiza o paciente, confere tipo ativo e online, calcula `ends_at` com duração e folga, grava `confirmado` com origem, UTM, modelo e os 2 tokens (`expires_at` = início); devolve `ok` ou `taken`; execução só do `service_role`. O pgTAP no mesmo passo e um e2e só de banco que dispara 2 chamadas simultâneas.
**Where**: `supabase/migrations/0019_book_appointment.sql`
**Depends on**: T2
**Reuses**: `supabase/migrations/0006_lead_sem_duplicidade.sql` (padrão de trava), `e2e/db.ts`
**Requirement**: BK-07, BK-04

**Done when**:

- [x] Cobre C28 (banco), C36 e C56 (banco) em `supabase/tests/0018_book_appointment.test.sql`, mais a recusa do tipo interno e de quem não é service role
- [x] Cobre C56 (corrida) em `e2e/agenda-db.spec.ts`
- [x] `src/lib/supabase/types.ts` regenerado
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test && pnpm exec playwright test e2e/agenda-db.spec.ts`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e05): função que grava paciente, agendamento e tokens [E5-04/T3]`

---

### T4: Funções de reagendar e cancelar

**What**: `reschedule_appointment(hash, início, hash_reagendar, hash_cancelar)` e `cancel_appointment(hash)`, com `select ... for update` do token, checagem de uso, validade, cancelamento e prazo de `settings`; reagendar marca os 2 tokens antigos e grava 2 novos; devolvem `ok`, `taken`, `invalid`, `expired` ou `deadline`; execução só do `service_role`; o pgTAP no mesmo passo.
**Where**: `supabase/migrations/0020_link_agendamento.sql`
**Depends on**: T3
**Reuses**: T3
**Requirement**: BK-06, BK-07

**Done when**:

- [x] Cobre C45 (banco), C47 (banco), C49 (banco), C50 (banco), C51 (banco), C55 e C61 em `supabase/tests/0019_link_agendamento.test.sql`
- [x] `src/lib/supabase/types.ts` regenerado
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e05): funções de reagendar e cancelar pelo token [E5-06/T4]`

---

### T5: Datas e horas de Campo Grande

**What**: `timezone.ts` com `CLINIC_TZ`, `localDate`, `localWeekday`, `localToUtc`, `addDays`, `formatTime`, `formatDayChip` e `formatLongDateTime`, só com `Intl` e fuso explícito.
**Where**: `src/lib/booking/timezone.ts`
**Depends on**: None
**Reuses**: nenhum
**Requirement**: BK-01, BK-03

**Done when**:

- [x] `timezone.test.ts`: virada das 20:00, processo em `UTC` e em `Asia/Tokyo`, "terça-feira, 14 de janeiro, às 10:00"
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): datas e horas no fuso de Campo Grande [E5-01/T5]`

---

### T6: Motor de horários

**What**: `computeFreeTimes(input)`, pura: grade a partir do início de cada faixa, passo de `slot_step_minutes`, duração mais folga dentro da faixa, antecedência, sobreposição meio aberta com bloqueios, agendamentos e `external_busy`, validade da regra, horizonte, só dias com horário.
**Where**: `src/lib/booking/slots.ts`
**Depends on**: T5
**Reuses**: T5
**Requirement**: BK-01

**Done when**:

- [x] Cobre C1 a C8 e C59 em `src/lib/booking/slots.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): motor de horários livres [E5-01/T6]`

---

### T7: Leitura dos horários livres

**What**: `getFreeTimes(typeSlug, deps)`: tipo ativo e online (senão nenhum horário), settings e agenda do horizonte por um leitor injetado; devolve só datas e instantes; lança `AgendaUnavailable` quando a leitura falha.
**Where**: `src/lib/booking/free-times.ts`
**Depends on**: T6
**Reuses**: T6, padrão de `src/lib/catalog/models.ts`
**Requirement**: BK-01, BK-02

**Done when**:

- [x] Cobre C9, C10 (unidade) e C12 (unidade) em `src/lib/booking/free-times.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): leitura dos horários livres sem dado de ninguém [E5-02/T7]`

---

### T8: Tokens assinados

**What**: `createBookingToken(secret)` e `verifyBookingToken(token, secret)` (aleatório de 24 bytes, HMAC-SHA256, hash SHA-256, comparação em tempo constante) e a variável `BOOKING_TOKEN_SECRET` (mínimo 32) no esquema do servidor, no `.env.example` e no `.env.local` da CI.
**Where**: `src/lib/booking/tokens.ts`
**Depends on**: None
**Reuses**: `src/env.ts`
**Requirement**: BK-06

**Done when**:

- [x] `tokens.test.ts`: token válido devolve o hash; assinatura trocada, token cortado e segredo errado devolvem `null`; dois tokens nunca iguais
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): tokens assinados de reagendar e cancelar [E5-06/T8]`

---

### T9: Validação dos dados do paciente

**What**: Schema zod do passo 4: nome de 2 a 80, WhatsApp com DDD (regras do lead), e-mail obrigatório até 254 com formato de e-mail, aceite obrigatório, com mensagem por campo.
**Where**: `src/lib/booking/validate.ts`
**Depends on**: None
**Reuses**: `src/lib/leads/validate.ts`
**Requirement**: BK-04

**Done when**:

- [x] Cobre C29 (unidade) em `src/lib/booking/validate.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): validação dos dados do agendamento [E5-04/T9]`

---

### T10: Regra de gravação do agendamento

**What**: `bookAppointment(input, deps)`: honeypot, validação, rate limit `agendamento:<ip>` (5 em 1 h), tipo e modalidade, horário entre os livres do motor, modelo ativo pelo slug, tokens, gravação; `taken` devolve os horários novos; falha devolve o erro com os dados; `onBooked` recebe os tokens.
**Where**: `src/lib/booking/book.ts`
**Depends on**: T6, T8, T9
**Reuses**: `src/lib/leads/create-lead.ts` (padrão), `src/lib/security/rate-limit.ts`, `src/content/privacidade.ts`
**Requirement**: BK-04

**Done when**:

- [x] Cobre C30, C31, C33, C34 (unidade), C35 e C37 em `src/lib/booking/book.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): regra de gravação do agendamento [E5-04/T10]`

---

### T11: Regra do link de reagendar e cancelar

**What**: `readBookingLink(token, deps)` (`invalid`, `expired`, `deadline`, `reschedule`, `cancel`, com tipo, modalidade e início, sem dado do paciente), `rescheduleByLink` e `cancelByLink` com as mesmas checagens e o resultado da função do banco.
**Where**: `src/lib/booking/link.ts`
**Depends on**: T8
**Reuses**: T8, T6
**Requirement**: BK-06

**Done when**:

- [x] Cobre C49 (unidade) e C50 (unidade) em `src/lib/booking/link.test.ts`, mais assinatura inválida, hash sem linha e `taken` no reagendar
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): regra do link de reagendar e cancelar [E5-06/T11]`

---

### T12: API de horários livres

**What**: `GET /api/horarios?tipo=<slug>` com `no-store`: `200 { days }` ou `503 { error }`; a leitura padrão da agenda pelo service role (timeout de 3 s) nasce em `src/lib/booking/repository.ts`.
**Where**: `src/app/api/horarios/route.ts`
**Depends on**: T7
**Reuses**: `src/lib/supabase/service.ts`, T7
**Requirement**: BK-02

**Done when**:

- [x] Cobre C12 (rota) em `src/app/api/horarios/route.test.ts`
- [x] Cobre C10 (página) em `e2e/horarios.spec.ts`: resposta só com datas e instantes, sem o nome de um paciente gravado no banco
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e05): api de horários livres [E5-02/T12]`

---

### T13: Server Actions do agendamento

**What**: `submitBooking`, `submitReschedule` e `submitCancel` (`"use server"`): leem campos, origem, UTM, honeypot e IP e chamam `bookAppointment`, `rescheduleByLink` e `cancelByLink` com o repositório service role (RPCs das 3 funções do banco em `repository.ts`).
**Where**: `src/lib/booking/actions.ts`
**Depends on**: T12
**Reuses**: `src/lib/leads/actions.ts` (padrão), T10, T11
**Requirement**: BK-04, BK-06

**Done when**:

- [x] `actions.test.ts`: campos e UTM chegam ao domínio; `utm_*` fora da lista é descartado; o IP vem dos cabeçalhos; origem fora da lista vira `agendar`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): server actions de agendar, reagendar e cancelar [E5-04/T13]`

---

### T14: Moldura das páginas de agenda

**What**: O layout das landings vira `LandingShell` com `phoneLabel`; `(landing)/layout.tsx` passa a usá-lo e o grupo novo `(agenda)` ganha o layout com "Prefere conversar? (67) 99127-2015".
**Where**: `src/components/site/landing-shell.tsx`
**Depends on**: None
**Reuses**: `src/app/(landing)/layout.tsx`
**Requirement**: BK-03

**Done when**:

- [x] `landing-shell.test.tsx`: logo sem link, telefone com e sem rótulo, linha de identificação, política e WhatsApp flutuante
- [x] `e2e/landing.spec.ts` continua verde
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Full
**Commit**: `refactor(e05): moldura das landings compartilhada com a agenda [E5-03/T14]`

---

### T15: Lista de passos

**What**: `Passos`: os 5 passos da captura (Atendimento, Modalidade, Dia e horário, Seus dados, Confirmação), número no círculo, atual com `aria-current="step"` e ouro, feitos marcados.
**Where**: `src/components/booking/passos.tsx`
**Depends on**: None
**Reuses**: tokens do design system
**Requirement**: BK-03

**Done when**:

- [x] `passos.test.tsx`: passo atual com `aria-current="step"`; passos feitos marcados; passo 2 feito quando pulado
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): lista de passos do agendamento [E5-03/T15]`

---

### T16: Passo 1, atendimento

**What**: `TipoStep`: "Qual atendimento?" com um botão de opção por tipo (nome, descrição, "40 min"), escolhido com borda ouro, "Continuar"; sem escolha, a mensagem "Escolha um atendimento para continuar.".
**Where**: `src/components/booking/tipo-step.tsx`
**Depends on**: None
**Reuses**: `src/components/ui/button.tsx`
**Requirement**: BK-03

**Done when**:

- [x] `tipo-step.test.tsx`: tipos em ordem com nome, descrição e duração; escolha por teclado; mensagem sem escolha
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): passo de escolha do atendimento [E5-03/T16]`

---

### T17: Passo 2, modalidade

**What**: `ModalidadeStep`: "Como prefere ser atendido?" com "Presencial" (endereço da clínica) e "Teleconsulta" ("Por vídeo, de onde você estiver"), "Voltar" e "Continuar".
**Where**: `src/components/booking/modalidade-step.tsx`
**Depends on**: None
**Reuses**: `src/components/ui/button.tsx`
**Requirement**: BK-03

**Done when**:

- [x] `modalidade-step.test.tsx`: as 2 opções com os textos; escolha por teclado; Voltar
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): passo de escolha da modalidade [E5-03/T17]`

---

### T18: Passo 3, dia e horário

**What**: `HorarioStep`: dias como botões (dia da semana e dia), horários do dia escolhido em HH:MM de Campo Grande, estado vazio com o WhatsApp, estado de erro com "Tentar de novo" e o WhatsApp, aviso de horário tomado; usado também na landing e no reagendar.
**Where**: `src/components/booking/horario-step.tsx`
**Depends on**: None
**Reuses**: T5, `src/components/site/whatsapp-link.tsx`
**Requirement**: BK-03

**Done when**:

- [x] Cobre C25 em `src/components/booking/horario-step.test.tsx`, mais os dias, os horários do dia escolhido e o estado de erro
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): passo de escolha do dia e do horário [E5-03/T18]`

---

### T19: Passo 4, dados do paciente

**What**: `DadosStep`: "Nome", "WhatsApp", "E-mail", a caixa "Li e aceito a Política de privacidade" com link para `/privacidade`, o campo-armadilha escondido, erros por campo ligados por `aria-describedby`; usado também na landing.
**Where**: `src/components/booking/dados-step.tsx`
**Depends on**: None
**Reuses**: `src/components/ui/field.tsx`, `src/lib/security/honeypot.ts`
**Requirement**: BK-03, BK-04

**Done when**:

- [x] `dados-step.test.tsx`: os 3 campos e a caixa; link da política; erro ao lado de cada campo; valores mantidos
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): passo dos dados do paciente [E5-03/T19]`

---

### T20: Passo 5, confirmação

**What**: `Confirmacao`: "Agendamento confirmado", tipo, modalidade, data e hora por extenso, a linha do e-mail, o endereço no presencial e a linha do link da chamada na teleconsulta.
**Where**: `src/components/booking/confirmacao.tsx`
**Depends on**: None
**Reuses**: T5
**Requirement**: BK-03

**Done when**:

- [x] `confirmacao.test.tsx`: textos do presencial com endereço e da teleconsulta sem endereço
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): confirmação do agendamento [E5-03/T20]`

---

### T21: Fluxo de 5 passos

**What**: `Fluxo` (cliente): estado dos passos, pulo do passo 2 quando o tipo só é presencial, Voltar com as escolhas mantidas, troca de tipo limpa modalidade e horário, foco no título do passo novo, `fetch` de `/api/horarios`, envio por `submitBooking`, `taken` volta ao passo 3 com os horários novos e os dados guardados.
**Where**: `src/components/booking/fluxo.tsx`
**Depends on**: T15, T16, T17, T18, T19, T20
**Reuses**: T15 a T20, T13
**Requirement**: BK-03, BK-04

**Done when**:

- [x] Cobre C15, C20, C21, C26 e C60 em `src/components/booking/fluxo.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): fluxo de agendamento em 5 passos [E5-03/T21]`

---

### T22: Página /agendar

**What**: `src/app/(agenda)/agendar/page.tsx`: eyebrow "Agendamento online", título "Escolha o melhor momento para você", texto e lista de passos à esquerda, cartão do fluxo à direita (uma coluna no celular); lê tipos online e settings na requisição, `?tipo` e `?modelo`; `<noscript>` com a linha do WhatsApp; a foto `captures/agendar.running.png`.
**Where**: `src/app/(agenda)/agendar/page.tsx`
**Depends on**: T14, T21
**Reuses**: T14, T21, `src/lib/settings.ts`
**Requirement**: BK-03, BK-04

**Done when**:

- [x] Constrói `.specs/features/e05-agendamento/captures/agendar.png`; foto `.specs/features/e05-agendamento/captures/agendar.running.png` numa janela de 1440 por 1200
- [x] Cobre C13, C14, C16 a C19, C22 a C24, C27, C28 (página), C29 (página), C32, C58 e C62 em `e2e/agendar.spec.ts`
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Build
**Commit**: `feat(e05): página de agendamento online [E5-03/T22]`

---

### T23: Links do site para o agendamento

**What**: Todo link `/agendar?tipo=avaliacao` passa a `/agendar?tipo=avaliacao-auditiva` (navegação, serviços, página do modelo com `&modelo=`, landings), com os testes que conferem os links.
**Where**: `src/components/site/nav.ts`
**Depends on**: T22
**Reuses**: nenhum
**Requirement**: BK-03

**Done when**:

- [x] `grep -rn "tipo=avaliacao\b" src e2e` só acha `tipo=avaliacao-auditiva`
- [x] Os testes de link de `e2e/` e `src/` apontam para o slug novo e um e2e abre o link da página do modelo com o tipo escolhido
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `fix(e05): links do site levam ao tipo avaliacao-auditiva [E5-03/T23]`

---

### T24: Cartão de horário da landing

**What**: `CartaoLanding` (cliente): "Escolha um horário", "Avaliação · 40 min", os 4 primeiros dias com horário, os horários do dia escolhido, os campos e a caixa do passo 4, "Confirmar agendamento", o link "Ver outros dias", a confirmação do passo 5 e o estado sem horário.
**Where**: `src/components/booking/cartao-landing.tsx`
**Depends on**: None
**Reuses**: T18, T19, T20, T13
**Requirement**: BK-05

**Done when**:

- [x] Cobre C43 em `src/components/booking/cartao-landing.test.tsx`, mais os 4 dias e a troca de dia
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): cartão de horário da landing de avaliação [E5-05/T24]`

---

### T25: Landing de avaliação com o cartão

**What**: `/lp/avaliacao-auditiva` troca o botão do cartão por `CartaoLanding`, com os horários da avaliação lidos no servidor e origem `landing-avaliacao`; a foto `captures/landing.running.png`.
**Where**: `src/app/(landing)/lp/avaliacao-auditiva/page.tsx`
**Depends on**: T24
**Reuses**: T7, T24
**Requirement**: BK-05

**Done when**:

- [x] Constrói `.specs/features/e05-agendamento/captures/landing.png`; foto `.specs/features/e05-agendamento/captures/landing.running.png` numa janela de 1440 por 1877
- [x] Cobre C38 a C42 em `e2e/landing.spec.ts`
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Build
**Commit**: `feat(e05): landing de avaliação agenda no próprio cartão [E5-05/T25]`

---

### T26: Reagendar pelo link

**What**: `Reagendar` (cliente): o agendamento atual, os horários do mesmo tipo (passo 3), "Confirmar novo horário", "Horário alterado" com a data nova, e o aviso de horário tomado com os horários novos.
**Where**: `src/components/booking/reagendar.tsx`
**Depends on**: None
**Reuses**: T18, T13
**Requirement**: BK-06

**Done when**:

- [x] `reagendar.test.tsx`: atual, escolha, confirmação e horário tomado
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): reagendar pelo link [E5-06/T26]`

---

### T27: Cancelar pelo link

**What**: `Cancelar` (cliente): o agendamento, "Cancelar agendamento", a confirmação "Sim, cancelar", "Agendamento cancelado" com o link para `/agendar`.
**Where**: `src/components/booking/cancelar.tsx`
**Depends on**: None
**Reuses**: T13
**Requirement**: BK-06

**Done when**:

- [x] `cancelar.test.tsx`: pede confirmação antes de enviar; mostra o cancelado com o link
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e05): cancelar pelo link [E5-07/T27]`

---

### T28: Página do link

**What**: `src/app/(agenda)/agendamento/[token]/page.tsx` e `not-found.tsx`: `noindex`, 404 com "Este link não é válido…", estados de link vencido e de prazo, `Reagendar` ou `Cancelar` conforme o token; `e2e/db.ts` ganha o helper que cria agendamento e tokens assinados no banco local.
**Where**: `src/app/(agenda)/agendamento/[token]/page.tsx`
**Depends on**: T26, T27
**Reuses**: T11, T26, T27, `e2e/db.ts`
**Requirement**: BK-06

**Done when**:

- [x] Cobre C44 a C52 em `e2e/link.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e05): página do link de reagendar e cancelar [E5-06/T28]`

---

### T29: Conformidade das páginas da agenda

**What**: `/agendar` e uma página de link inválido entram nas listas de `e2e/pages.spec.ts` (termos proibidos, "Dra.", identificação, telefone, 320 px, axe, primeira pessoa, Italianno); `/agendar` entra em `e2e/rendered.spec.ts`.
**Where**: `e2e/pages.spec.ts`
**Depends on**: None
**Reuses**: listas `SITE_PAGES` e `LANDING_PAGES`
**Requirement**: BK-03, BK-05, BK-06

**Done when**:

- [x] Cobre C63 a C65 com as páginas do épico
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Build
**Commit**: `test(e05): conformidade e acessibilidade das páginas da agenda [E5-08/T29]`

---

### T30: Documentação do modelo e das rotas

**What**: `docs/plan/DATA-MODEL.md` com `booking_horizon_days`, o trigger de modalidade, as 3 funções e as migrations 0018 a 0020; `docs/plan/ROUTES.md` com `/api/horarios` e o grupo `(agenda)`.
**Where**: `docs/plan/DATA-MODEL.md`
**Depends on**: T29
**Reuses**: nenhum
**Requirement**: BK-07

**Done when**:

- [x] As 3 funções, o trigger, a coluna e as rotas descritos como estão no código
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`

**Tests**: none
**Gate**: Build
**Commit**: `docs(e05): agenda pública no modelo de dados e nas rotas [E5-08/T30]`

### T31: Deadlock na gravação simultânea responde taken

**Approved**: 2026-12-20 - user: "Aprovo a correção" (pergunta: "Você aprova tratar o deadlock como 'horário tomado' em `book_appointment` (e também no reagendamento?) com uma migração local nova?"; só `book_appointment`)

**What**: migration 0028 recria `book_appointment` tratando `deadlock_detected` como `exclusion_violation`: nada fica gravado e a resposta é `{"status": "taken"}` (AD-046). `reschedule_appointment` fica como está.
**Where**: `supabase/migrations/0028_book_appointment_deadlock.sql`
**Depends on**: T30
**Reuses**: `0019_book_appointment.sql`
**Requirement**: BK-07

**Done when**:

- [x] Duas chamadas simultâneas a `book_appointment` para o mesmo horário devolvem sempre um `ok` e um `taken`, sem erro 40P01
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm db:test && pnpm test && pnpm test:e2e`

**Tests**: e2e (`e2e/agenda-db.spec.ts`, C56)
**Gate**: Build
**Commit**: `fix(e05): deadlock na gravação simultânea responde taken [E5/T31]`

---

## Checks

**C1** - Os horários de um dia começam no início de cada faixa da regra e andam de `slot_step_minutes`, e só entram se `duration_minutes + buffer_minutes` termina até o fim da faixa: avaliação de 40 min na faixa 08:00-12:00 vai de 08:00 a 11:00 (BK-01, AC 1)
Proof: run unit | ✓ booking slots starts at each interval start and steps until the visit fits

**C2** - Um horário a menos de `booking_min_notice_hours` de agora fica de fora (BK-01, AC 2)
Proof: run unit | ✓ booking slots leaves out times under the minimum notice

**C3** - Um horário cujo intervalo sobrepõe um bloqueio, um agendamento não cancelado ou um `external_busy` fica de fora; um agendamento cancelado não tira horário (BK-01, AC 3)
Proof: run unit | ✓ booking slots leaves out times overlapping a block an appointment or external busy

**C4** - Um intervalo que só encosta no início ou no fim do horário não o tira (BK-01, AC 4)
Proof: run unit | ✓ booking slots keeps a time that only touches a busy range

**C5** - Regra com `valid_from` depois do dia ou `valid_to` antes do dia não vale naquele dia (BK-01, AC 5)
Proof: run unit | ✓ booking slots ignores a rule outside its valid dates

**C6** - Com o processo em `UTC` e em `Asia/Tokyo`, o motor devolve os mesmos instantes UTC e as mesmas datas de Campo Grande (BK-01, AC 6)
Proof: run unit | ✓ booking slots gives the same utc instants in any process time zone

**C7** - Às 21:00 de Campo Grande (01:00 UTC do dia seguinte), "hoje" é a data de Campo Grande (BK-01, AC 7)
Proof: run unit | ✓ booking slots keeps the campo grande date after 20:00

**C8** - Com horizonte de 30 dias, o último dia oferecido é hoje mais 29, em datas de Campo Grande (BK-01, AC 8)
Proof: run unit | ✓ booking slots offers days up to the horizon and none after

**C9** - Tipo inativo ou sem `bookable_online` não tem horário (BK-01, AC 9)
Proof: run unit | ✓ booking free times returns nothing for an inactive or offline type

**C10** - A leitura dos horários devolve, por dia, só a data e os instantes de início, sem nome, contato, status ou id (BK-02, AC 1)
Proof: run unit | ✓ booking free times returns only dates and start instants
Proof: run e2e | ✓ horarios api answers dates and times without anyone's data

**C11** - O `anon` não lê nenhuma tabela da agenda além de `appointment_types` (BK-02, AC 2)
Proof: run db | ok anon reads no agenda table but appointment types

**C12** - Falha ao ler a agenda vira estado de falha (`AgendaUnavailable`, resposta 503), não lista vazia (BK-02, AC 3)
Proof: run unit | ✓ booking free times throws agenda unavailable when the database fails
Proof: run unit | ✓ horarios route answers 503 when the agenda is unavailable

**C13** - `/agendar` mostra a tela de `captures/agendar.png` com os tipos online do banco, cada um com nome, descrição e duração, em `sort_order` (BK-03, AC 1)
Proof: browser captures/agendar.running.png
Proof: run e2e | ✓ agendar lists the online types with description and duration in order

**C14** - `/agendar?tipo=retorno-e-ajuste` abre com esse tipo escolhido no passo 1 (BK-03, AC 2)
Proof: run e2e | ✓ agendar tipo param selects that type on step 1

**C15** - "Continuar" sem tipo mantém o passo 1 e diz "Escolha um atendimento para continuar." (BK-03, AC 3)
Proof: run unit | ✓ booking flow keeps step 1 and asks for a type

**C16** - Na avaliação auditiva, o passo 2 pergunta "Como prefere ser atendido?" com "Presencial" (endereço) e "Teleconsulta" ("Por vídeo, de onde você estiver") (BK-03, AC 4)
Proof: run e2e | ✓ agendar avaliacao asks presencial or teleconsulta

**C17** - Em "Adaptação de aparelho" o fluxo vai do passo 1 ao 3 com "Presencial" e a lista marca o passo 2 como feito (BK-03, AC 5)
Proof: run e2e | ✓ agendar presential only type skips to step 3 with step 2 done

**C18** - O passo 3 mostra os dias livres com dia da semana e dia, e os horários do dia escolhido em HH:MM de Campo Grande (BK-03, AC 6)
Proof: run e2e | ✓ agendar step 3 shows free days and campo grande times

**C19** - O passo 4 pede "Nome", "WhatsApp", "E-mail" e "Li e aceito a Política de privacidade", com link para `/privacidade` (BK-03, AC 7)
Proof: run e2e | ✓ agendar step 4 asks name whatsapp email and consent linking privacidade

**C20** - "Voltar" nos passos 2, 3 e 4 mostra o passo anterior com as escolhas mantidas (BK-03, AC 8)
Proof: run unit | ✓ booking flow voltar keeps earlier choices

**C21** - Ao trocar de passo, o foco vai para o título do passo novo e a lista marca o atual com `aria-current="step"` (BK-03, AC 9)
Proof: run unit | ✓ booking flow moves focus to the step title and marks the current step

**C22** - Gravado o agendamento, o passo 5 mostra "Agendamento confirmado", tipo, modalidade, data e hora por extenso e "Enviamos a confirmação para <e-mail>, com os links para reagendar ou cancelar.", tudo feito só com o teclado, a 390 e a 1440 px (BK-03, AC 10)
Proof: run e2e | ✓ agendar books a presential evaluation by keyboard and shows the confirmation

**C23** - No presencial, a confirmação mostra o endereço da clínica de `settings` (BK-03, AC 11)
Proof: run e2e | ✓ agendar books a presential evaluation by keyboard and shows the confirmation

**C24** - Na teleconsulta, a confirmação diz "Antes do horário, a clínica envia pelo WhatsApp o link da chamada." (BK-03, AC 12)
Proof: run e2e | ✓ agendar teleconsulta confirmation says the clinic sends the call link

**C25** - Sem horário no horizonte, o passo 3 diz "No momento não há horários livres para este atendimento. Fale com a clínica pelo WhatsApp." com o link do WhatsApp (BK-03, AC 13)
Proof: run unit | ✓ time step says there is no free time with the whatsapp link

**C26** - Falha na leitura mostra "Não conseguimos carregar os horários agora. Tente de novo ou fale com a clínica pelo WhatsApp.", "Tentar de novo" (que busca de novo) e o WhatsApp (BK-03, AC 14)
Proof: run unit | ✓ booking flow shows the load error and tentar de novo fetches again

**C27** - Todo controle do fluxo tem alvo de pelo menos 44 por 44 px (BK-03, AC 15)
Proof: run e2e | ✓ agendar every control has a 44 px target at 390
Proof: run e2e | ✓ agendar every control has a 44 px target at 1440

**C28** - Um agendamento válido grava paciente, agendamento (tipo, modalidade, início, fim, `confirmado`, origem `agendar`, UTM, `consent_at`) e um token de cada finalidade, numa transação (BK-04, AC 1)
Proof: run db | ok book_appointment saves patient appointment and two tokens
Proof: run db | ok book_appointment ends at start plus duration plus buffer
Proof: run e2e | ✓ agendar saves the booking with source utm and consent

**C29** - Nome, WhatsApp, e-mail ou aceite inválido não grava nada e mostra a mensagem de cada campo ao lado dele, com o que foi digitado (BK-04, AC 2)
Proof: run unit | ✓ booking validate gives a message for each wrong field
Proof: run e2e | ✓ agendar invalid data saves nothing and keeps what was typed

**C30** - Campo-armadilha preenchido não grava nada e devolve a mesma confirmação (BK-04, AC 3)
Proof: run unit | ✓ book honeypot saves nothing and answers booked

**C31** - O sexto envio do mesmo IP em 1 hora não grava e diz "Muitas tentativas. Tente de novo mais tarde ou fale com a clínica pelo WhatsApp." (BK-04, AC 4)
Proof: run unit | ✓ book sixth booking from an ip in an hour is rate limited

**C32** - Horário tomado entre a escolha e a confirmação não grava, diz "Este horário acabou de ser reservado. Escolha outro, por favor.", mostra o passo 3 com os horários novos e guarda os dados do passo 4 (BK-04, AC 5)
Proof: run e2e | ✓ agendar taken time returns to step 3 with new times and keeps the data

**C33** - Início fora dos horários livres do motor (fora da regra, dentro da antecedência, depois do horizonte) é tratado como tomado (BK-04, AC 6)
Proof: run unit | ✓ book start outside the free times is treated as taken

**C34** - Modalidade que o tipo não aceita não grava, e o banco recusa esse agendamento de qualquer sessão (BK-04, AC 7)
Proof: run unit | ✓ book modality the type does not allow saves nothing
Proof: run db | ok appointment with a modality the type does not allow is rejected

**C35** - `?modelo=<slug>` de modelo ativo vai para `interest_model_id`; slug desconhecido ou inativo grava null (BK-04, AC 8)
Proof: run unit | ✓ book saves the active model from the slug and null otherwise
Proof: run e2e | ✓ agendar saves the active model from modelo and null for an inactive or unknown one

**C36** - O mesmo WhatsApp reaproveita o paciente e atualiza nome, e-mail, `consent_at` e `consent_version` (BK-04, AC 9)
Proof: run db | ok book_appointment reuses the patient with the same whatsapp

**C37** - Outra falha ao gravar não grava nada e diz "Não conseguimos concluir agora. Tente de novo ou fale com a clínica pelo WhatsApp.", com os dados (BK-04, AC 10)
Proof: run unit | ✓ book database failure answers the error and keeps the data
Proof: run unit | ✓ booking flow an error or invalid answer keeps the data on step 4

**C38** - O cartão da landing mostra "Escolha um horário" e "Avaliação · 40 min" como em `captures/landing.png`, os 4 próximos dias com horário presencial de avaliação e os horários do dia escolhido (BK-05, AC 1)
Proof: browser captures/landing.running.png
Proof: run e2e | ✓ landing card shows the next four days with free times

**C39** - Escolher um dia mostra os horários daquele dia (BK-05, AC 2)
Proof: run e2e | ✓ landing card picking a day shows that day's times

**C40** - O cartão pede "Nome", "WhatsApp" e "E-mail", tem a caixa de aceite e "Confirmar agendamento" (BK-05, AC 3)
Proof: run e2e | ✓ landing card asks name whatsapp email and consent

**C41** - "Ver outros dias" leva a `/agendar?tipo=avaliacao-auditiva` (BK-05, AC 4)
Proof: run e2e | ✓ landing card links ver outros dias to agendar with the evaluation

**C42** - Dados válidos gravam o agendamento com origem `landing-avaliacao` e o cartão mostra a confirmação do passo 5 (BK-05, AC 5)
Proof: run e2e | ✓ landing card books with source landing-avaliacao and shows the confirmation

**C43** - Sem horário no horizonte, o cartão mostra a mensagem do AC 13 do fluxo com o WhatsApp e nenhum formulário (BK-05, AC 6)
Proof: run unit | ✓ landing card without free times shows the whatsapp message and no form

**C44** - Token de reagendar válido mostra o agendamento (tipo, modalidade, data e hora) e os horários livres do mesmo tipo (BK-06, AC 1)
Proof: run e2e | ✓ link reschedule shows the appointment and free times

**C45** - "Confirmar novo horário" muda o horário, invalida os 2 tokens antigos, cria novos e mostra "Horário alterado" com a data nova (BK-06, AC 2)
Proof: run db | ok reschedule moves the appointment and swaps both tokens
Proof: run db | ok reschedule ends at start plus duration plus buffer
Proof: run e2e | ✓ link reschedule moves the appointment and swaps the tokens

**C46** - Token de cancelar válido mostra o agendamento e "Cancelar agendamento" (BK-06, AC 3)
Proof: run e2e | ✓ link cancel shows the appointment and the cancel button

**C47** - "Cancelar agendamento" e "Sim, cancelar" deixam o agendamento `cancelado`, marcam o token como usado e mostram "Agendamento cancelado" com link para `/agendar` (BK-06, AC 4)
Proof: run db | ok cancel sets cancelado and marks the token used
Proof: run e2e | ✓ link cancel cancels after sim cancelar

**C48** - Assinatura errada ou hash sem linha respondem 404 com "Este link não é válido. Fale com a clínica pelo WhatsApp." (BK-06, AC 5)
Proof: run e2e | ✓ link with a bad signature or unknown hash answers 404

**C49** - Token vencido, usado ou de agendamento cancelado diz "Este link não vale mais. Fale com a clínica pelo WhatsApp." e não oferece ação (BK-06, AC 6)
Proof: run unit | ✓ booking link expired used or cancelled reads as expired
Proof: run db | ok reschedule and cancel answer expired for a used or past token
Proof: run e2e | ✓ link expired used or cancelled says the link no longer works

**C50** - A menos de `reschedule_deadline_hours` do horário, a página diz "Faltam menos de 24 horas para o seu horário. Para mudar ou cancelar, fale com a clínica pelo WhatsApp.", sem ação, e o servidor recusa a mudança enviada mesmo assim (BK-06, AC 7)
Proof: run unit | ✓ booking link inside the deadline reads as deadline and refuses changes
Proof: run db | ok reschedule and cancel refuse inside the deadline
Proof: run e2e | ✓ link under 24 hours offers no action

**C51** - Novo horário tomado no meio do caminho mantém o horário antigo e mostra a mensagem de horário tomado com os horários novos (BK-06, AC 8)
Proof: run db | ok reschedule to a taken time keeps the old time
Proof: run e2e | ✓ link reschedule to a taken time keeps the old time
Proof: run unit | ✓ reschedule a taken time keeps the old one and shows the warning with the new times

**C52** - As páginas do link têm `noindex` e não mostram nome, WhatsApp ou e-mail do paciente (BK-06, AC 9)
Proof: run e2e | ✓ link pages are noindex and show no patient data

**C53** - `settings.booking_horizon_days` existe, vale 30 por padrão e recusa 0 (BK-07, AC 1)
Proof: run db | ok settings booking_horizon_days defaults to 30 and must be positive

**C54** - O banco recusa `teleconsulta` em tipo sem `allows_teleconsult` e `presencial` em tipo sem `allows_presential`, no insert e no update (BK-07, AC 2)
Proof: run db | ok appointment with a modality the type does not allow is rejected

**C55** - Só o `service_role` executa `book_appointment`, `reschedule_appointment` e `cancel_appointment` (BK-07, AC 3)
Proof: run db | ok only service_role executes the booking functions

**C56** - Duas gravações simultâneas para horários sobrepostos gravam exatamente uma (BK-07, AC 4)
Proof: run db | ok an overlapping second booking answers taken
Proof: run e2e | ✓ agenda db two simultaneous bookings save exactly one

**C57** - Os tipos levam os nomes e as descrições de Q40 (BK-07, AC 5)
Proof: run db | ok seed types carry the q40 names and descriptions

**C58** - Num navegador no fuso de Tóquio, o fluxo mostra os horários de Campo Grande (BK-03, edge case)
Proof: run e2e | ✓ agendar shows campo grande times in a tokyo browser

**C59** - Um dia sem horário livre sai da lista de dias (BK-04, edge case)
Proof: run unit | ✓ booking slots leaves out a day with no free time

**C60** - Voltar ao passo 1 e escolher outro tipo limpa a modalidade e o horário (BK-03, edge case)
Proof: run unit | ✓ booking flow another type clears modality and time

**C61** - Um token de reagendar usado numa aba vale como usado na outra (BK-06, edge case)
Proof: run db | ok a reschedule token works only once

**C62** - Sem JavaScript, `/agendar` mostra os tipos e "Para agendar, ative o JavaScript ou fale com a clínica pelo WhatsApp." com o link (BK-03, edge case)
Proof: run e2e | ✓ agendar without javascript shows the types and the whatsapp line

**C63** - Nenhuma página do épico tem termo proibido ou "Dra." (Goals)
Proof: run e2e | ✓ pages no page contains a forbidden term or Dra

**C64** - A 320 px, com a fonte em 100% e 112,5%, nenhuma página do épico rola na horizontal (Goals)
Proof: run e2e | ✓ pages no horizontal overflow at 320px at both font scales

**C65** - Toda página do épico passa no axe sem violação séria ou crítica (Goals)
Proof: run e2e | ✓ pages every page passes axe

---

## Handoff

The feature's live state, written as it happens - a compaction gives no warning.

**Settled mid-build:** execução inline, uma tarefa por vez, sem deploy antes do E6 (aprovação de 2026-12-14)
**Dispatched:** Verifier (sub-agente independente) e sub-agente de telas em 2026-12-14 sobre cbc5721, faixa 3b26835..cbc5721; sub-agente de telas, rodada 2, em 2026-12-14 sobre 0587970 (só as linhas `differs`)
**Walked:** none - nenhum critério é um passeio. Os estados das capturas, em 1440 px: `agendar.png` é o passo 1 com "Avaliação auditiva" escolhida, aberto em `/agendar?tipo=avaliacao-auditiva` (BK-03 AC 2, C14); `landing.png` é o cartão "Escolha um horário" de `/lp/avaliacao-auditiva` com o primeiro dia e um horário escolhidos (um clique no horário)

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7

Phase 1:  T1 → T2 → T3 → T4
Phase 2:  T5 → T6 → T7
          T8
          T9 → T10
          T11
Phase 3:  T12 → T13
Phase 4:  T14 ; T15 ; T16 ; T17 ; T18 ; T19 ; T20
          T21 → T22 → T23
Phase 5:  T24 → T25
Phase 6:  T26 ; T27 ; T28
Phase 7:  T29 → T30
```

Execution is strictly sequential. 30 tasks pack into about 5 batches of whole phases; the user decides between sub-agents and inline execution at approval.

---

## Task Granularity Check

| Task | Scope | Status |
| --- | --- | --- |
| T1, T3, T4 | 1 migration + o seu teste | ✅ Granular |
| T2 | 1 arquivo de seed + o seu teste | ✅ Granular |
| T5 a T11 | 1 módulo de regra + o seu teste | ✅ Granular |
| T12 | 1 rota + a leitura que ela usa | ⚠️ 2 coisas ligadas, coesas |
| T13 | 1 arquivo de actions + as RPCs que ele chama | ⚠️ 2 coisas ligadas, coesas (padrão do E3) |
| T14 | 1 componente + os 2 layouts que o usam | ⚠️ Coeso |
| T15 a T21, T24, T26, T27 | 1 componente + o seu teste | ✅ Granular |
| T22, T25, T28 | 1 página + o seu e2e | ✅ Granular |
| T23 | 1 troca de slug em vários links | ⚠️ Uma mudança, vários arquivos |
| T29 | 1 arquivo de e2e | ✅ Granular |
| T30 | 2 documentos | ⚠️ Só documentação |

---

## Diagram-Definition Cross-Check

| Task | Depends On (task body) | Diagram Shows | Status |
| --- | --- | --- | --- |
| T1 | None | início da fase 1 | ✅ Match |
| T2 | T1 | T1 → T2 | ✅ Match |
| T3 | T2 | T2 → T3 | ✅ Match |
| T4 | T3 | T3 → T4 | ✅ Match |
| T5 | None | início | ✅ Match |
| T6 | T5 | T5 → T6 | ✅ Match |
| T7 | T6 | T6 → T7 | ✅ Match |
| T8 | None | T8 sozinho | ✅ Match |
| T9 | None | início de T9 → T10 | ✅ Match |
| T10 | T6, T8, T9 | T9 → T10, T6 → T10, T8 → T10 | ✅ Match |
| T11 | T8 | T8 → T11 | ✅ Match |
| T12 | T7 | fase anterior | ✅ Match |
| T13 | T12 | T12 → T13 | ✅ Match |
| T14 a T20 | None | sozinhos | ✅ Match |
| T21 | T15 a T20 | T15..T20 → T21 | ✅ Match |
| T22 | T14, T21 | T14 → T22, T21 → T22 | ✅ Match |
| T23 | T22 | T22 → T23 | ✅ Match |
| T24 | None | início da fase 5 | ✅ Match |
| T25 | T24 | T24 → T25 | ✅ Match |
| T26, T27 | None | sozinhos | ✅ Match |
| T28 | T26, T27 | T26 → T28, T27 → T28 | ✅ Match |
| T29 | None | início da fase 7 | ✅ Match |
| T30 | T29 | T29 → T30 | ✅ Match |

---

## Test Co-location Validation

| Task | Code Layer Created/Modified | Matrix Requires | Task Says | Status |
| --- | --- | --- | --- | --- |
| T1 a T4 | Migrations e seed | integration | integration | ✅ OK |
| T5 a T11 | Regras | unit | unit | ✅ OK |
| T12 | Route Handler + leitura do repositório | unit + e2e | e2e (com unitário da rota) | ✅ OK |
| T13 | Server Actions + RPCs do repositório | unit; repositório por e2e da página | unit; as RPCs passam pelo e2e de T22, T25 e T28, que gravam e conferem a linha no banco | ⚠️ Mesmo arranjo do E3 (T14) |
| T14 a T21, T24, T26, T27 | Componentes | unit | unit | ✅ OK |
| T22, T25, T28 | Páginas | e2e | e2e | ✅ OK |
| T23 | Links e seus testes | e2e | e2e | ✅ OK |
| T29 | e2e | e2e | e2e | ✅ OK |
| T30 | Documentação | none | none | ✅ OK |
