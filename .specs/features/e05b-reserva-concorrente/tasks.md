# E5b Reserva concorrente sem erro genérico Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e05b-reserva-concorrente/spec.md` (sem design: mudança pequena, decisão em AD-046)
**Status**: Approved
**Approved**: 2026-12-20 - user: "Aprovar spec e tarefas" (resposta a "Aprova a spec e as 3 tarefas com as recomendações?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run db**: `pnpm db:test`
**Run unit**: `pnpm exec vitest run src/lib/booking --reporter=verbose`
**Run e2e**: `pnpm exec playwright test e2e/agenda-db.spec.ts --project chromium --repeat-each=50 --workers=4 --reporter=list`
**Run trava**: `pnpm exec playwright test e2e/agenda-trava.spec.ts --project agenda-trava --no-deps --repeat-each=50 --workers=4 --reporter=list`

Só banco local e código. Nada de push, deploy nem migration no banco remoto sem autorização própria.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E5.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Funções SQL (`book_appointment`, `reschedule_appointment`) | pgTAP | A trava é tomada pelas duas; comportamento anterior intacto | `supabase/tests/0028_reserva_concorrente.test.sql` | `pnpm db:test` |
| Nova tentativa no servidor | unit (Vitest) | `40P01` e `40001` uma vez, duas vezes, outro código, sucesso de primeira | `src/lib/booking/retry.test.ts`, `src/lib/booking/book.test.ts` | `pnpm test` |
| Concorrência real | e2e (Playwright, banco local) | Lote simultâneo de agendar e reagendar, 50 repetições em paralelo | `e2e/agenda-db.spec.ts` | `pnpm test:e2e` |
| Ordem e espera na trava | e2e (Playwright, banco local, `psql` segurando a trava) | Chamadas param na trava antes de tocar tabela; soltando, um `ok` e três `taken` (achado F1) | `e2e/agenda-trava.spec.ts`, projeto `agenda-trava` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa que toca o banco ou o e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Banco e servidor

```
T1
T2
T1 → T3
T2 → T3
```

---

## Task Breakdown

### T1: Migration 0028 com a trava da agenda

**What**: `supabase/migrations/0028_reserva_concorrente.sql` recria (`create or replace`, mesma assinatura e mesmas permissões) `book_appointment` e `reschedule_appointment` com `perform pg_advisory_xact_lock(hashtextextended('agenda:horarios', 0))` como primeira instrução; o resto do corpo fica igual ao de 0019 e 0021. Comentário no topo explica o `40P01` da restrição de exclusão e a ordem das travas. pgTAP novo prova, numa transação, que depois de cada função a trava aparece em `pg_locks` para o próprio processo.
**Where**: `supabase/migrations/0028_reserva_concorrente.sql`, `supabase/tests/0028_reserva_concorrente.test.sql`
**Depends on**: None
**Reuses**: corpos de 0019 e 0021; `pg_temp.agenda` de `0018_book_appointment.test.sql`
**Requirement**: RC-01, RC-02

**Done when**:

- [x] Cobre C2 e C4 em `supabase/tests/0028_reserva_concorrente.test.sql`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: pgTAP
**Gate**: Full
**Commit**: `fix(e05b): trava da agenda em book e reschedule [E5b/T1]`

---

### T2: Nova tentativa em 40P01 e 40001

**What**: `retryOnConflict(fn)` em `src/lib/booking/retry.ts`: chama `fn`; se o erro tem `code` `40P01` ou `40001`, chama de novo uma vez; se falhar de novo com um desses, devolve `{ status: "taken" }`; outro erro sobe como hoje. `serviceBookingRepository().book` e a chamada a `reschedule_appointment` em `repository.ts` passam por ele.
**Where**: `src/lib/booking/retry.ts`, `src/lib/booking/repository.ts`
**Depends on**: None
**Reuses**: tipo de resultado `taken` de `book.ts` e `LinkDbStatus` de `link.ts`
**Requirement**: RC-03

**Done when**:

- [x] Cobre C5, C6, C7 e C8 em `src/lib/booking/retry.test.ts` e C6 (tela) em `src/lib/booking/book.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `fix(e05b): nova tentativa e taken em conflito de concorrência [E5b/T2]`

---

### T3: Lote concorrente no e2e

**What**: Em `e2e/agenda-db.spec.ts`, dois testes novos: oito `book_appointment` simultâneos para inícios que se sobrepõem dois a dois (13:00, 13:05, … 13:35; a avaliação dura 40 minutos) gravam exatamente um, os outros sete recebem `taken`, nenhum devolve erro; e um `reschedule_appointment` disputando com três `book_appointment` o mesmo intervalo grava exatamente um. O dia de cada teste vem de `testInfo.repeatEachIndex` (ano 2032 em diante), para as repetições em paralelo não pedirem o mesmo dia; o teste existente passa a usar a mesma regra em 2031, sem mudar o que confere. Registrar no Handoff uma execução com a 0028 revertida localmente mostrando o `40P01`.
**Where**: `e2e/agenda-db.spec.ts`
**Depends on**: T1, T2
**Reuses**: `serviceClient`, `testWhatsapp` de `e2e/db.ts`
**Requirement**: RC-01, RC-02

**Done when**:

- [x] Cobre C1, C3 e C9 em `e2e/agenda-db.spec.ts`, com `--repeat-each=50 --workers=4`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e05b): lote concorrente de agendar e reagendar [E5b/T3]`

---

## Checks

**C1** - Oito agendamentos simultâneos sobrepostos gravam um, sete `taken`, nenhum `40P01` (RC-01, AC 1)
Proof: run e2e | ✓ eight overlapping bookings at once save exactly one without deadlock
Proof: run trava | ✓ bookings and a reschedule wait for the agenda lock before any row and then exactly one saves

**C2** - `book_appointment` toma a trava `agenda:horarios` (RC-01, AC 2)
Proof: run db | ok 1 - book_appointment holds the agenda lock
Proof: run db | ok 3 - book_appointment takes the agenda lock before any read or write
Proof: run trava | ✓ bookings and a reschedule wait for the agenda lock before any row and then exactly one saves

**C3** - Reagendar e agendar ao mesmo tempo gravam um, os outros `taken`, sem `40P01` (RC-02, AC 3)
Proof: run e2e | ✓ a reschedule racing three bookings saves exactly one without deadlock
Proof: run trava | ✓ bookings and a reschedule wait for the agenda lock before any row and then exactly one saves

**C4** - `reschedule_appointment` toma a mesma trava (RC-02, AC 4)
Proof: run db | ok 2 - reschedule_appointment holds the agenda lock
Proof: run db | ok 4 - reschedule_appointment takes the agenda lock before reading the token
Proof: run trava | ✓ bookings and a reschedule wait for the agenda lock before any row and then exactly one saves

**C5** - `40P01` ou `40001` uma vez: nova chamada única, e o resultado dela vale (RC-03, AC 5)
Proof: run unit | ✓ retries once on 40P01 and returns the second result
Proof: run unit | ✓ retries once on 40001 and returns the second result

**C6** - Duas falhas de concorrência seguidas viram `taken` e a mensagem de horário reservado (RC-03, AC 6)
Proof: run unit | ✓ returns taken after two concurrency failures
Proof: run unit | ✓ book shows the taken message when the repository reports taken after a deadlock

**C7** - Outro código de erro sobe sem nova tentativa (RC-03, AC 7)
Proof: run unit | ✓ does not retry other errors

**C8** - Reagendamento com duas falhas de concorrência vira `taken` (RC-03, AC 8)
Proof: run unit | ✓ reschedule returns taken after two concurrency failures

**C9** - O e2e existente segue verde (RC-01, AC 9)
Proof: run e2e | ✓ two simultaneous bookings save exactly one

---

## Handoff

**Dispatched:** 2026-12-20 - Verifier (sub-agente independente) sobre a faixa 4835d4a..HEAD, com `check_proofs.py` 13 pass em 5ef7609; sem sub-agente de telas (nenhum critério cita captura)
**Settled mid-build:** 2026-12-20 - T3: os inícios do lote de oito passaram de 15 em 15 para 5 em 5 minutos, porque com 40 minutos de avaliação 13:00 e 14:45 não se sobrepõem e o critério (só um fica) seria falso; não muda o que RC-01 pede.
**Fixed after Verifier:** 2026-12-20 - F1: prova determinística em `e2e/agenda-trava.spec.ts` (projeto `agenda-trava`, depois dos outros; `psql` segura a trava, como `admin-senha.spec.ts` já usa o `psql`); `pg` como dependência foi tentado e desfeito, e `dblink` exige superusuário no Supabase local. F2: ordem conferida no pgTAP (`ok 3`, `ok 4`) e no mesmo e2e (quem espera a trava não tem trava em `patients`, `appointments` nem `booking_tokens`). F3: segunda prova em C5. Contraprova no banco local: com a trava no fim de `book_appointment`, o e2e da trava falha 5 de 5 e o pgTAP dá `not ok 3`; sem trava, o e2e da trava falha 5 de 5; depois `pnpm db:reset`.
**Reproduced:** 2026-12-20, banco local com as funções de 0019 e 0021 (sem a trava) recriadas à mão: `--repeat-each=50 --workers=4` deu 149 passed e 1 failed, "eight overlapping bookings…" com `{"code": "40P01", "message": "deadlock detected"}` ("Process 795 waits for ShareLock on transaction 6010; blocked by process 801" e vice-versa); `pnpm db:test` deu `not ok 1` e `not ok 2` em 0028. Depois de `pnpm db:reset` com a 0028: 150 passed e pgTAP PASS.
