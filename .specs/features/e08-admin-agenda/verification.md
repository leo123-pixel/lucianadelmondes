# E8 Admin: agenda verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at a3c3f6e
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `periodo.test.ts` `starts the default period at midnight in Campo Grande`; `admin-agenda.spec.ts` `lists from today in start order and leaves yesterday out` | yes - 23:30 local with UTC already the next day; whole list ordered and >= local midnight (picture row is for screens.md) |
| C2 | `lista-agendamentos.test.tsx` `shows day time name type modality status model and source`; `admin-agenda.spec.ts` `each row shows the appointment details` | yes |
| C3 | `periodo.test.ts` `gives today 7 days 30 days and past ranges`, `orders past from the most recent`; `admin-agenda.spec.ts` `each period lists only its appointments` | yes - exact UTC bounds and exact id lists per period, past in descending order |
| C4 | `admin-agenda.spec.ts` `the status filter keeps only that status in the period` (`lerFiltros ignores...` only parses the URL) | yes - every row of the list has the chosen status and the row out of the period is absent |
| C5 | `periodo.test.ts` `paginacao shows 50 per page...`; `lista-agendamentos.test.tsx` `links anteriores and proximos...`; `admin-agenda.spec.ts` `pages of 50 with anteriores and proximos` | yes - 50 and 51 boundary, ids of page 1 and 2 against the database |
| C6 | `lista-agendamentos.test.tsx` `with no rows says...`; `admin-agenda.spec.ts` `an empty period shows the empty message` | yes |
| C7 | `painel-atendimento.test.tsx` `shows name type modality quando whatsapp status and the note`; `admin-agenda.spec.ts` `choosing a row opens the selected appointment` | yes |
| C8 | `whatsapp.test.ts` `builds the wa.me link with the full number`; `admin-agenda.spec.ts` `the whatsapp button opens wa.me in a new tab` | yes - popup URL equals `https://wa.me/55<number>` |
| C9 | `whatsapp.test.ts` `shows only the area code and the first digit`; `admin-agenda.spec.ts` `the page never shows the full whatsapp` | yes |
| C10 | `admin-agenda.spec.ts` `below 1024 px the panel replaces the list...`, `has no horizontal scroll from 360 to 1440 px` | yes - 1024 vs 1023, 390 and 360, all three pages and the panel |
| C11 | `status.test.ts` `follows the allowed changes for each status`; `painel-atendimento.test.tsx` `offers only the valid changes`; `admin-agenda.spec.ts` `alterar status offers only the valid changes` | yes |
| C12 | `status.test.ts` `leaves realizado and faltou out before the start` | yes - exact start instant and one minute before |
| C13 | `alterar-status.test.ts` `saves a valid change and says status atualizado`; `admin-agenda.spec.ts` `confirming a pending appointment updates the panel and the list` | yes |
| C14 | `painel-atendimento.test.tsx` `asks to confirm the cancellation with the name day and time`; `admin-agenda.spec.ts` `cancelling asks for confirmation` | yes - full sentence, nothing written, "Voltar" closes |
| C15 | `alterar-status.test.ts` `cancels and sends the patient the cancellation email`; `admin-agenda.spec.ts` `cancelling sends the patient the cancellation email` | yes - one mail only, to the patient, E6 subject; Mailpit |
| C16 | `admin-agenda.spec.ts` `a cancelled time comes back on the site` | yes |
| C17 | `0028_admin_status.test.sql` `change_appointment_status reports a status changed elsewhere`; `alterar-status.test.ts` `shows the recorded status when it changed elsewhere`; `admin-agenda.spec.ts` `a change made in another window is refused` | yes |
| C18 | `alterar-status.test.ts` `keeps the cancellation and logs a failed email`, `counts a patient without email as a failed email` | yes - asserts the E6 `logEmail` line and the AC 8 sentence |
| C19 | `0028_admin_status.test.sql` `an authenticated update from cancelado is refused`, `an authenticated realizado before the start is refused`, `the service role is not limited...` | yes for the cases named; a bypass of the "after the start" rule is open (finding 1) |
| C20 | `0028_admin_status.test.sql` `a status change logs the actor and the status before and after` | yes |
| C21 | `resumo-disponibilidade.test.tsx` `summarizes days ranges lunch notice and deadline`; `menu-admin.test.tsx` `shows the disponibilidade card only on agenda pages`; `admin-agenda-regras.spec.ts` `the menu card shows the saved rules...` | yes |
| C22 | `form-disponibilidade.test.tsx` `shows monday to sunday with the saved ranges and fields`; `admin-agenda-regras.spec.ts` `the page shows the saved rules` | yes |
| C23 | `disponibilidade.test.ts` `adicionar adds a range to the day without saving`; `admin-agenda-regras.spec.ts` `adicionar faixa and remover work without javascript` | yes |
| C24 | `disponibilidade.test.ts` `remover takes the range out without saving` | yes |
| C25 | `0029_admin_disponibilidade.test.sql` `save_availability replaces the rules and the settings`, `changes nothing when a value is invalid`; `disponibilidade.test.ts` `saves valid rules and says disponibilidade salva` | yes - all-or-nothing against the starting rows |
| C26 | `admin-agenda-regras.spec.ts` `the site offers only the new times` | yes - every offered time is on the new 20 min grid, on the one open weekday, past the 48 h notice |
| C27 | `disponibilidade.test.ts` `foraDoHorario counts future appointments outside the new ranges`, `leaves out cancelled and past appointments`; `admin-agenda-regras.spec.ts` `says how many future appointments are outside and keeps them` | yes through the unit tests; the e2e count is computed with the function under test (finding 4) |
| C28 | `disponibilidade.test.ts` `refuses a range that does not end after it starts`; `form-disponibilidade.test.tsx` `shows each error next to its range day or field` | yes - equal and inverted, error keyed to the range |
| C29 | `disponibilidade.test.ts` `refuses overlapping ranges on the same day`; `0029_admin_disponibilidade.test.sql` `save_availability refuses overlapping ranges` | yes - touching ranges pass |
| C30 | `disponibilidade.test.ts` `refuses notice and deadline outside 0 to 168` | yes - 169, -1, 200, 1.5, empty, text; 0 and 168 pass |
| C31 | `form-disponibilidade.test.tsx` `offers only 15 20 30 45 and 60 minutes`; `disponibilidade.test.ts` `refuses another interval` | yes |
| C32 | `admin-agenda-regras.spec.ts` `a day without ranges has no times on the site` | yes |
| C33 | `admin-agenda-bloqueios.spec.ts` `bloquear horario opens the blocks page` | yes |
| C34 | `bloqueios.test.ts` `stores whole days from midnight to midnight in Campo Grande` | yes - exact UTC bounds (04:00Z) and the message |
| C35 | `bloqueios.test.ts` `stores an hours block in Campo Grande` | yes |
| C36 | `admin-agenda-bloqueios.spec.ts` `a whole day block empties that day on the site`, `an hours block removes the times it touches` | yes - the time is offered first, then no time touching the block remains |
| C37 | `bloqueios.test.ts` `saves and lists the appointments in the period`; `admin-agenda-bloqueios.spec.ts` `a block over an appointment lists it and keeps it` | yes - cancelled and merely touching rows left out |
| C38 | `lista-bloqueios.test.tsx` `shows period and reason in start order`; `admin-agenda-bloqueios.spec.ts` `lists only blocks that have not ended` | yes |
| C39 | `lista-bloqueios.test.tsx` `asks before apagar with the period` | yes |
| C40 | `bloqueios.test.ts` `apagarBloqueio deletes and says bloqueio apagado`; `admin-agenda-bloqueios.spec.ts` `apagar brings the times back` | yes |
| C41 | `bloqueios.test.ts` `refuses an end that is not after the start` | yes |
| C42 | `bloqueios.test.ts` `refuses a block that already ended` | yes - today's whole day still passes |
| C43 | `bloqueios.test.ts` `refuses a reason over 200 characters`; `form-bloqueio.test.tsx` `shows each error next to its field` | yes - 200 and 201 code points |
| C44 | `admin-agenda-bloqueios.spec.ts` `the reason never reaches the public site` | yes |
| C45 | `alterar-status.test.ts`, `disponibilidade.test.ts`, `bloqueios.test.ts` `says nao foi possivel salvar when the database fails` | yes |
| C46 | `admin-agenda.spec.ts` `an expired session saves nothing and goes to the login` | yes - `voltar` and `motivo`, status unchanged; also probed by hand below |
| C47 | `bloqueios.test.ts` `a several days block covers every day in Campo Grande` | partly - asserts the stored bounds with its own `dentro` helper, never that the site loses the times of both days (finding 2) |
| C48 | `0028_admin_status.test.sql` `change_appointment_status twice records one change`; `bloqueios.test.ts` `with the same form id saves once` | partly - the block half runs against a fake that detects the duplicate itself; the real `23505` mapping is untested (finding 3) |
| C49 | `painel-atendimento.test.tsx` `without an appointment says agendamento nao encontrado`; `admin-agenda.spec.ts` `an unknown id shows agendamento nao encontrado and the list` | yes |
| C50 | `admin-agenda.spec.ts` `works without javascript`; `admin-agenda-regras.spec.ts` `saves without javascript`; `admin-agenda-bloqueios.spec.ts` `saves and deletes without javascript` | yes |
| C51 | `admin-agenda.spec.ts` `the three pages have no axe violations`, `the three pages have 44 px targets and 18 px text` | yes - both widths and the message states |
| C52 | `disponibilidade.test.ts` `foraDoHorario message uses the singular for one appointment`; `bloqueios.test.ts` `salvarBloqueio message uses the singular for one appointment` | yes - each asserts the whole singular sentence ("1 agendamento futuro ficou fora do novo horário. Ele continua marcado.", "Este período tem 1 agendamento. Ele continua marcado:"); check added in the fix pass (finding 7, AD-047), after this Verifier round, and judged by the orchestrator |

Probed by hand at `HEAD` (throwaway, nothing committed or left in the database): a POST with an unknown `next-action` and no session gets 400 and no page; `salvarBloqueioAction` with no session answers `x-action-redirect: /admin/login` and writes no row; `sairAction` with no session returns only the login tree, no appointment data; anon gets `permission denied` on `appointments`; recepção gets 0 rows on `availability_rules`/`settings` writes and `save_availability` refuses it; period bounds at exactly 00:00 and 23:59:59 local; a whole-day block over the year end; 0/168, "0168", "+5", "1e2"; duplicate block insert returns `23505`. No forbidden CFFa term, price, "Dra." or urgency in the new UI text.

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| 1. Minor: staff can mark a future appointment "realizado"/"faltou" by moving `starts_at` into the past in the same UPDATE; the trigger only looks at `new.starts_at` (AL-02 AC 2 and AC 9, Success Criterion 2) | `supabase/migrations/0028_admin_status.sql:31`; as recepção, `update appointments set status='realizado', starts_at=now()-'2h' ...` on a confirmed appointment 9 days ahead returned `realizado` | check `old.starts_at` (or both) in `appointments_status_transition` and add the pgTAP case to `0028_admin_status.test.sql` | c34b2c6 |
| 2. Minor: C47 does not prove its criterion: the test checks the stored bounds with its own helper, never that the site stops offering the times of both days | `src/lib/admin/agenda/bloqueios.test.ts:80`; the matrix puts site behaviour in e2e | e2e in `admin-agenda-bloqueios.spec.ts`: a two-day whole block, `/api/horarios` has no times on either date | 1790ae1 |
| 3. Low: the block half of C48 is proven only against a fake that detects the duplicate itself; the real `23505` -> "duplicado" mapping has no test | `src/lib/admin/agenda/bloqueios.test.ts:187`, `src/lib/admin/agenda/acoes.ts:148` | post the same form id twice against the real database (e2e without JS, resubmit) and assert one row and "Bloqueio salvo." | 4006e85 |
| 4. Low: C27's e2e computes the expected count with `foraDoHorario`, the function under test, so a wrong count would agree with itself; only `>= 2` is independent | `e2e/admin-agenda-regras.spec.ts:337` | assert a count built from known rows (the two created plus a fixed query), not from `foraDoHorario` | 079cf1d |
| 5. Low: an hours block with an empty or invalid "Início" shows "O fim precisa ser depois do início." under "Fim"; there is also no way to type 24:00, so the message also answers "22:00 to 24:00" | `src/lib/admin/agenda/bloqueios.ts:106` | put a start-time error on "Início" (new text for Luciana's review) | d0f2465 |
| 6. Low: new batch 3 texts are not on the `Settled mid-build` list for Luciana's review ("Novo bloqueio", "Próximos bloqueios", "Nenhum bloqueio marcado.", "Dia inteiro", "Algumas horas", "Data inicial", "Data final", "Data", "Motivo (opcional)", "Salvar bloqueio", the "Atenção:" prefix, "Intervalo <h> às <h>") | `.specs/features/e08-admin-agenda/tasks.md:596`; `src/components/admin/agenda/lista-bloqueios.tsx:50`, `:64`, `form-bloqueio.tsx:143` | add them to the review list | 9b63612 |
| 7. Low: with one appointment the spec sentences read "Este período tem 1 agendamentos." and "1 agendamentos futuros ficaram fora..." | `src/lib/admin/agenda/bloqueios.ts:155`, `src/lib/admin/agenda/disponibilidade.ts:222` | ask Luciana for the singular form; if approved, append it to the spec as a new criterion | 668c958 (singular aprovado, AD-047) |
