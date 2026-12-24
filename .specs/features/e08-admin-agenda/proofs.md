# e08-admin-agenda proofs

**HEAD**: be88bfe
**Tree**: clean
**Shell**: /bin/sh
**Result**: 104 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ admin agenda lists from today on in order of start` | pass |
| C1 | `browser captures/admin-agenda.running.png` | pass |
| C2 | `run unit / ✓ ListaAgendamentos shows every field of a row and leaves out a missing model and source` | pass |
| C2 | `run e2e / ✓ admin agenda a row shows the time in campo grande and every field` | pass |
| C3 | `run unit / ✓ intervalo gives each period in campo grande time and reverses the past` | pass |
| C3 | `run e2e / ✓ admin agenda each period lists only its appointments` | pass |
| C4 | `run unit / ✓ listarAgendamentos filters by status inside the period` | pass |
| C4 | `run e2e / ✓ admin agenda the status filter keeps the period` | pass |
| C5 | `run unit / ✓ ListaAgendamentos shows anteriores and proximos only when there is a page` | pass |
| C5 | `run unit / ✓ listarAgendamentos opens the last page there is when the total drops to exactly 50` | pass |
| C5 | `run unit / ✓ listarAgendamentos opens the last page of the ones outside the hours too` | pass |
| C5 | `run e2e / ✓ admin agenda 51 appointments take two pages` | pass |
| C6 | `run unit / ✓ ListaAgendamentos shows the empty message` | pass |
| C6 | `run e2e / ✓ admin agenda an empty period shows the empty message` | pass |
| C7 | `run unit / ✓ AtendimentoSelecionado shows the fields the actions and the closing sentence` | pass |
| C7 | `run e2e / ✓ admin agenda choosing a row opens the panel` | pass |
| C8 | `run unit / ✓ conversa opens the full number with the country code` | pass |
| C8 | `run e2e / ✓ admin agenda whatsapp opens the conversation in a new tab` | pass |
| C9 | `run unit / ✓ mascarar shows only the area code and the first digit` | pass |
| C9 | `run e2e / ✓ admin agenda the visible text never has the full number` | pass |
| C10 | `run e2e / ✓ admin agenda below 1024 px the panel sits under the list without side scroll` | pass |
| C11 | `run unit / ✓ mudancasValidas offers only the valid changes of each status` | pass |
| C11 | `run e2e / ✓ admin agenda the panel offers only the valid changes` | pass |
| C12 | `run unit / ✓ mudancasValidas leaves realizado and faltou out before the start` | pass |
| C12 | `run e2e / ✓ admin agenda a future appointment cannot be realizado or faltou` | pass |
| C13 | `run unit / ✓ mudarStatus saves a valid change and says status atualizado` | pass |
| C13 | `run e2e / ✓ admin agenda a saved status shows in the panel and in the list` | pass |
| C14 | `run unit / ✓ AtendimentoSelecionado asks before cancelling with name day and time` | pass |
| C14 | `run e2e / ✓ admin agenda voltar keeps the appointment` | pass |
| C15 | `run unit / ✓ mudarStatus cancels and emails only the patient` | pass |
| C15 | `run e2e / ✓ admin agenda cancelling sends the patient one email and the clinic none` | pass |
| C16 | `run e2e / ✓ admin agenda a cancelled time is offered again on the site` | pass |
| C17 | `run unit / ✓ mudarStatus refuses when the saved status is no longer the one on the screen` | pass |
| C17 | `run e2e / ✓ admin agenda a change made in another window is refused` | pass |
| C18 | `run unit / ✓ mudarStatus keeps the cancellation and logs when the email fails` | pass |
| C18 | `run unit / ✓ mudarStatus keeps the cancellation when the patient has no email` | pass |
| C18 | `run unit / ✓ Agenda says that the cancellation email did not go out` | pass |
| C19 | `run db / ok every status change outside the list is refused for the team` | pass |
| C19 | `run db / ok realizado and faltou are refused before the start` | pass |
| C19 | `run db / ok the service role is not held by the status rule` | pass |
| C20 | `run db / ok a status change records who the old and the new status` | pass |
| C20 | `run e2e / ✓ admin agenda the audit log has the person and both statuses` | pass |
| C21 | `run unit / ✓ resumo groups equal days and shows the break the notice and the deadline` | pass |
| C21 | `run unit / ✓ CartaoDisponibilidade shows the summary and editar regras` | pass |
| C21 | `run unit / ✓ CartaoDisponibilidade leaves no old line behind when two groups of days become one` | pass |
| C21 | `run e2e / ✓ admin regras the card in the menu shows the saved rules` | pass |
| C22 | `run unit / ✓ FormDisponibilidade shows monday to sunday with the saved values` | pass |
| C22 | `run e2e / ✓ admin regras the page opens with the saved rules` | pass |
| C23 | `run unit / ✓ FormDisponibilidade adds a range to the chosen day` | pass |
| C24 | `run unit / ✓ FormDisponibilidade removes only the chosen range` | pass |
| C25 | `run db / ok save_availability replaces rules and settings together` | pass |
| C25 | `run db / ok save_availability changes nothing when one range is invalid` | pass |
| C25 | `run db / ok save_availability is refused for the reception and the visitor` | pass |
| C25 | `run e2e / ✓ admin regras saving shows disponibilidade salva` | pass |
| C26 | `run e2e / ✓ admin regras the site offers only the new times` | pass |
| C27 | `run unit / ✓ foraDasFaixas finds appointments not fully inside a range` | pass |
| C27 | `run unit / ✓ avisoForaDoHorario says how many future appointments were left outside` | pass |
| C27 | `run e2e / ✓ admin regras appointments outside the new hours stay and are listed` | pass |
| C28 | `run unit / ✓ FormDisponibilidade shows the end before start error next to the range` | pass |
| C28 | `run e2e / ✓ admin regras an inverted range changes nothing in the database` | pass |
| C29 | `run unit / ✓ FormDisponibilidade shows the overlap error next to the day` | pass |
| C29 | `run unit / ✓ validar accepts ranges that only touch` | pass |
| C30 | `run unit / ✓ FormDisponibilidade refuses anything but whole numbers from 0 to 168` | pass |
| C31 | `run unit / ✓ FormDisponibilidade offers only the five steps` | pass |
| C31 | `run unit / ✓ validar refuses a step outside the list` | pass |
| C32 | `run e2e / ✓ admin regras a day without ranges has no times on the site` | pass |
| C33 | `run unit / ✓ a agenda leva a bloquear horario` | pass |
| C33 | `run e2e / ✓ admin regras bloquear horario opens the blocks page` | pass |
| C34 | `run unit / ✓ validarBloqueio covers whole days in campo grande time` | pass |
| C34 | `run unit / ✓ salvarBloqueio saves whole days and says bloqueio salvo` | pass |
| C35 | `run unit / ✓ validarBloqueio covers some hours of one day in campo grande time` | pass |
| C36 | `run e2e / ✓ admin regras a blocked day has no times on the site` | pass |
| C36 | `run e2e / ✓ admin regras blocked hours take only the times that touch them` | pass |
| C37 | `run unit / ✓ ListaBloqueios lists the appointments that stay in the period` | pass |
| C37 | `run e2e / ✓ admin regras a block over an appointment saves and lists it` | pass |
| C38 | `run unit / ✓ listarBloqueios leaves out the finished ones and orders by start` | pass |
| C39 | `run unit / ✓ ListaBloqueios asks before deleting with the period` | pass |
| C39 | `run e2e / ✓ admin regras voltar keeps the block` | pass |
| C40 | `run unit / ✓ apagarBloqueio deletes and says bloqueio apagado` | pass |
| C40 | `run e2e / ✓ admin regras deleting a block brings the times back` | pass |
| C41 | `run unit / ✓ FormBloqueio shows the end before start error` | pass |
| C42 | `run unit / ✓ FormBloqueio refuses a block that already ended` | pass |
| C43 | `run unit / ✓ FormBloqueio refuses 201 characters and accepts 200` | pass |
| C43 | `run e2e / ✓ admin regras the reason never reaches the site` | pass |
| C44 | `run unit / ✓ mudarStatus with the database down says it could not save` | pass |
| C44 | `run unit / ✓ Agenda says that the status was not saved even when the list did not load either` | pass |
| C44 | `run unit / ✓ salvarDisponibilidade with the database down says it could not save` | pass |
| C44 | `run unit / ✓ salvarBloqueio with the database down says it could not save` | pass |
| C45 | `run unit / ✓ acoes da agenda do nothing with an expired session` | pass |
| C45 | `run e2e / ✓ admin agenda an expired session saves nothing and goes to the login` | pass |
| C46 | `run unit / ✓ salvarBloqueio saves once when sent twice` | pass |
| C46 | `run unit / ✓ mudarStatus saves once when sent twice` | pass |
| C46 | `run e2e / ✓ admin regras sending the same block twice saves one` | pass |
| C47 | `run unit / ✓ validarBloqueio keeps both days of a period over midnight` | pass |
| C47 | `run e2e / ✓ admin regras a block over midnight takes times from both days` | pass |
| C48 | `run unit / ✓ Agenda shows not found and the list for a missing appointment` | pass |
| C48 | `run e2e / ✓ admin agenda a missing appointment shows not found and the list` | pass |
| C49 | `run e2e / ✓ admin agenda the list filters and status work without javascript` | pass |
| C49 | `run e2e / ✓ admin regras the rules and the blocks work without javascript` | pass |
| C50 | `run e2e / ✓ admin agenda has no axe violations 44 px targets and 18 px text` | pass |
| C50 | `run e2e / ✓ admin regras both pages have no axe violations 44 px targets and 18 px text` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run e2e` - exit 0

```
  ✓   6 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:271:7 › admin regras › an inverted range changes nothing in the database (1.0s)
  ✓   7 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:283:7 › admin regras › a day without ranges has no times on the site (1.2s)
  ✓   8 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:333:7 › admin regras › bloquear horario opens the blocks page (1.1s)
  ✓   9 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:347:7 › admin regras › a blocked day has no times on the site (1.1s)
  ✓  10 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:361:7 › admin regras › blocked hours take only the times that touch them (1.1s)
  ✓  11 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:377:7 › admin regras › a block over an appointment saves and lists it (1.1s)
  ✓  12 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:396:7 › admin regras › voltar keeps the block (1.3s)
  ✓  13 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:416:7 › admin regras › deleting a block brings the times back (1.4s)
  ✓  14 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:434:7 › admin regras › the reason never reaches the site (1.1s)
  ✓  15 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:446:7 › admin regras › sending the same block twice saves one (2.2s)
  ✓  16 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:469:7 › admin regras › a block over midnight takes times from both days (1.0s)
  ✓  17 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:483:7 › admin regras › the rules and the blocks work without javascript (2.3s)
  ✓  18 [agenda-regras] › e2e/admin-agenda-regras.spec.ts:512:7 › admin regras › both pages have no axe violations 44 px targets and 18 px text (7.2s)

  18 passed (31.3s)
```

`Run unit` - exit 0

```

stderr | src/lib/admin/agenda/leitura.test.ts > listarAgendamentos > goes back to the first page when the page asked is past the end
GoTrueClient@sb-banco-auth-token:2 (2.120.0) 2026-12-22T18:22:27.024Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/lib/admin/agenda/leitura.test.ts > listarAgendamentos > opens the last page there is when the total drops to exactly 50
GoTrueClient@sb-banco-auth-token:3 (2.120.0) 2026-12-22T18:22:27.026Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/lib/admin/agenda/leitura.test.ts > listarAgendamentos > opens the last page of the ones outside the hours too
GoTrueClient@sb-banco-auth-token:4 (2.120.0) 2026-12-22T18:22:27.028Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/lib/admin/agenda/leitura.test.ts > listarAgendamentos > lists only the future ones outside the hours
GoTrueClient@sb-banco-auth-token:5 (2.120.0) 2026-12-22T18:22:27.031Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/lib/admin/agenda/leitura.test.ts > lerAgendamento > answers null to an id that is not one without asking the database
GoTrueClient@sb-banco-auth-token:6 (2.120.0) 2026-12-22T18:22:27.033Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.
```

`Run db` - exit 0

```
psql:/home/user/lucianadelmondes/supabase/tests/0022_blog_busca.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0024_blog_seed.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0026_rate_limit_leitura.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0027_rate_limit_instante.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0029_status_agendamento.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0030_save_availability.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```
