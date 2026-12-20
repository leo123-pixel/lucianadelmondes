# e08-admin-agenda proofs

**HEAD**: 06cf6e7
**Tree**: clean
**Shell**: /bin/sh
**Result**: 101 pass, 1 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ intervaloDoPeriodo starts the default period at midnight in Campo Grande` | pass |
| C1 | `run e2e / ✓ admin agenda lists from today in start order and leaves yesterday out` | pass |
| C1 | `browser captures/admin-agenda.running.png` | **not judged** (screens.md) |
| C2 | `run unit / ✓ ListaAgendamentos shows day time name type modality status model and source` | pass |
| C2 | `run e2e / ✓ admin agenda each row shows the appointment details` | pass |
| C3 | `run unit / ✓ intervaloDoPeriodo gives today 7 days 30 days and past ranges` | pass |
| C3 | `run unit / ✓ intervaloDoPeriodo orders past from the most recent` | pass |
| C3 | `run e2e / ✓ admin agenda each period lists only its appointments` | pass |
| C4 | `run unit / ✓ lerFiltros ignores an unknown period status or page` | pass |
| C4 | `run e2e / ✓ admin agenda the status filter keeps only that status in the period` | pass |
| C5 | `run unit / ✓ paginacao shows 50 per page with anteriores and proximos` | pass |
| C5 | `run unit / ✓ ListaAgendamentos links anteriores and proximos with the same filters` | pass |
| C5 | `run e2e / ✓ admin agenda pages of 50 with anteriores and proximos` | pass |
| C6 | `run unit / ✓ ListaAgendamentos with no rows says nenhum agendamento neste periodo` | pass |
| C6 | `run e2e / ✓ admin agenda an empty period shows the empty message` | pass |
| C7 | `run unit / ✓ PainelAtendimento shows name type modality quando whatsapp status and the note` | pass |
| C7 | `run e2e / ✓ admin agenda choosing a row opens the selected appointment` | pass |
| C8 | `run unit / ✓ linkWhatsapp builds the wa.me link with the full number` | pass |
| C8 | `run e2e / ✓ admin agenda the whatsapp button opens wa.me in a new tab` | pass |
| C9 | `run unit / ✓ mascararWhatsapp shows only the area code and the first digit` | pass |
| C9 | `run e2e / ✓ admin agenda the page never shows the full whatsapp` | pass |
| C10 | `run e2e / ✓ admin agenda below 1024 px the panel replaces the list with voltar para a lista` | pass |
| C10 | `run e2e / ✓ admin agenda has no horizontal scroll from 360 to 1440 px` | pass |
| C11 | `run unit / ✓ mudancasValidas follows the allowed changes for each status` | pass |
| C11 | `run unit / ✓ FormStatus offers only the valid changes` | pass |
| C11 | `run e2e / ✓ admin agenda alterar status offers only the valid changes` | pass |
| C12 | `run unit / ✓ mudancasValidas leaves realizado and faltou out before the start` | pass |
| C13 | `run unit / ✓ alterarStatus saves a valid change and says status atualizado` | pass |
| C13 | `run e2e / ✓ admin agenda confirming a pending appointment updates the panel and the list` | pass |
| C14 | `run unit / ✓ FormStatus asks to confirm the cancellation with the name day and time` | pass |
| C14 | `run e2e / ✓ admin agenda cancelling asks for confirmation` | pass |
| C15 | `run unit / ✓ alterarStatus cancels and sends the patient the cancellation email` | pass |
| C15 | `run e2e / ✓ admin agenda cancelling sends the patient the cancellation email` | pass |
| C16 | `run e2e / ✓ admin agenda a cancelled time comes back on the site` | pass |
| C17 | `run db / ok change_appointment_status reports a status changed elsewhere` | pass |
| C17 | `run unit / ✓ alterarStatus shows the recorded status when it changed elsewhere` | pass |
| C17 | `run e2e / ✓ admin agenda a change made in another window is refused` | pass |
| C18 | `run unit / ✓ alterarStatus keeps the cancellation and logs a failed email` | pass |
| C18 | `run unit / ✓ alterarStatus counts a patient without email as a failed email` | pass |
| C19 | `run db / ok an authenticated update from cancelado is refused` | pass |
| C19 | `run db / ok an authenticated realizado before the start is refused` | pass |
| C19 | `run db / ok the service role is not limited by the transition rule` | pass |
| C20 | `run db / ok a status change logs the actor and the status before and after` | pass |
| C21 | `run unit / ✓ ResumoDisponibilidade summarizes days ranges lunch notice and deadline` | pass |
| C21 | `run unit / ✓ MenuAdmin shows the disponibilidade card only on agenda pages` | pass |
| C21 | `run e2e / ✓ admin agenda regras the menu card shows the saved rules and links to editar regras` | pass |
| C22 | `run unit / ✓ FormDisponibilidade shows monday to sunday with the saved ranges and fields` | pass |
| C22 | `run e2e / ✓ admin agenda regras the page shows the saved rules` | pass |
| C23 | `run unit / ✓ salvarDisponibilidade adicionar adds a range to the day without saving` | pass |
| C23 | `run e2e / ✓ admin agenda regras adicionar faixa and remover work without javascript` | pass |
| C24 | `run unit / ✓ salvarDisponibilidade remover takes the range out without saving` | pass |
| C25 | `run db / ok save_availability replaces the rules and the settings` | pass |
| C25 | `run db / ok save_availability changes nothing when a value is invalid` | pass |
| C25 | `run unit / ✓ salvarDisponibilidade saves valid rules and says disponibilidade salva` | pass |
| C26 | `run e2e / ✓ admin agenda regras the site offers only the new times` | pass |
| C27 | `run unit / ✓ foraDoHorario counts future appointments outside the new ranges` | pass |
| C27 | `run unit / ✓ foraDoHorario leaves out cancelled and past appointments` | pass |
| C27 | `run e2e / ✓ admin agenda regras says how many future appointments are outside and keeps them` | pass |
| C28 | `run unit / ✓ salvarDisponibilidade refuses a range that does not end after it starts` | pass |
| C28 | `run unit / ✓ FormDisponibilidade shows each error next to its range day or field` | pass |
| C29 | `run unit / ✓ salvarDisponibilidade refuses overlapping ranges on the same day` | pass |
| C29 | `run db / ok save_availability refuses overlapping ranges` | pass |
| C30 | `run unit / ✓ salvarDisponibilidade refuses notice and deadline outside 0 to 168` | pass |
| C31 | `run unit / ✓ FormDisponibilidade offers only 15 20 30 45 and 60 minutes` | pass |
| C31 | `run unit / ✓ salvarDisponibilidade refuses another interval` | pass |
| C32 | `run e2e / ✓ admin agenda regras a day without ranges has no times on the site` | pass |
| C33 | `run e2e / ✓ admin agenda bloqueios bloquear horario opens the blocks page` | pass |
| C34 | `run unit / ✓ salvarBloqueio stores whole days from midnight to midnight in Campo Grande` | pass |
| C35 | `run unit / ✓ salvarBloqueio stores an hours block in Campo Grande` | pass |
| C36 | `run e2e / ✓ admin agenda bloqueios a whole day block empties that day on the site` | pass |
| C36 | `run e2e / ✓ admin agenda bloqueios an hours block removes the times it touches` | pass |
| C37 | `run unit / ✓ salvarBloqueio saves and lists the appointments in the period` | pass |
| C37 | `run e2e / ✓ admin agenda bloqueios a block over an appointment lists it and keeps it` | pass |
| C38 | `run unit / ✓ ListaBloqueios shows period and reason in start order` | pass |
| C38 | `run e2e / ✓ admin agenda bloqueios lists only blocks that have not ended` | pass |
| C39 | `run unit / ✓ ListaBloqueios asks before apagar with the period` | pass |
| C40 | `run unit / ✓ apagarBloqueio deletes and says bloqueio apagado` | pass |
| C40 | `run e2e / ✓ admin agenda bloqueios apagar brings the times back` | pass |
| C41 | `run unit / ✓ salvarBloqueio refuses an end that is not after the start` | pass |
| C42 | `run unit / ✓ salvarBloqueio refuses a block that already ended` | pass |
| C43 | `run unit / ✓ salvarBloqueio refuses a reason over 200 characters` | pass |
| C43 | `run unit / ✓ FormBloqueio shows each error next to its field` | pass |
| C44 | `run e2e / ✓ admin agenda bloqueios the reason never reaches the public site` | pass |
| C45 | `run unit / ✓ alterarStatus says nao foi possivel salvar when the database fails` | pass |
| C45 | `run unit / ✓ salvarDisponibilidade says nao foi possivel salvar when the database fails` | pass |
| C45 | `run unit / ✓ salvarBloqueio says nao foi possivel salvar when the database fails` | pass |
| C46 | `run e2e / ✓ admin agenda an expired session saves nothing and goes to the login` | pass |
| C47 | `run unit / ✓ salvarBloqueio a several days block covers every day in Campo Grande` | pass |
| C48 | `run db / ok change_appointment_status twice records one change` | pass |
| C48 | `run unit / ✓ salvarBloqueio with the same form id saves once` | pass |
| C49 | `run unit / ✓ PainelAtendimento without an appointment says agendamento nao encontrado` | pass |
| C49 | `run e2e / ✓ admin agenda an unknown id shows agendamento nao encontrado and the list` | pass |
| C50 | `run e2e / ✓ admin agenda works without javascript` | pass |
| C50 | `run e2e / ✓ admin agenda regras saves without javascript` | pass |
| C50 | `run e2e / ✓ admin agenda bloqueios saves and deletes without javascript` | pass |
| C52 | `run unit / ✓ foraDoHorario message uses the singular for one appointment` | pass |
| C52 | `run unit / ✓ salvarBloqueio message uses the singular for one appointment` | pass |
| C51 | `run e2e / ✓ admin agenda the three pages have no axe violations` | pass |
| C51 | `run e2e / ✓ admin agenda the three pages have 44 px targets and 18 px text` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
    at startTransition (/home/user/lucianadelmondes/node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/cjs/react-dom-client.development.js:9270:27)
    at startHostTransition (/home/user/lucianadelmondes/node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/cjs/react-dom-client.development.js:9333:7)
    at listener (/home/user/lucianadelmondes/node_modules/.pnpm/react-dom@19.3.1_react@19.3.1/node_modules/react-dom/cjs/react-dom-client.development.js:20788:21)

stderr | src/lib/notifications/lembretes.test.ts > notifications lembretes > releases the claim when the send fails
[email] lembrete recusado falhou: validation_error

stderr | src/lib/notifications/lembretes.test.ts > notifications lembretes > releases the claim when the send fails
[email] lembrete rede falhou: TypeError

stderr | src/lib/notifications/lembretes.test.ts > notifications lembretes > releases the claim when the send fails
[email] lembrete recusado falhou: validation_error

stderr | src/lib/notifications/lembretes.test.ts > notifications lembretes > releases the claim when the send fails
[email] lembrete rede falhou: TypeError
```

`Run e2e` - exit 0

```
  ✓  289 [settings] › e2e/admin-agenda-regras.spec.ts:283:7 › admin agenda regras › adicionar faixa and remover work without javascript (1.3s)
  ✓  290 [settings] › e2e/admin-agenda-bloqueios.spec.ts:188:7 › admin agenda bloqueios › an hours block removes the times it touches (1.3s)
  ✓  291 [settings] › e2e/admin-agenda-regras.spec.ts:312:7 › admin agenda regras › the site offers only the new times (1.2s)
  ✓  292 [settings] › e2e/admin-agenda-bloqueios.spec.ts:210:7 › admin agenda bloqueios › a block over an appointment lists it and keeps it (1.3s)
  ✓  294 [settings] › e2e/admin-agenda-bloqueios.spec.ts:284:7 › admin agenda bloqueios › lists only blocks that have not ended (1.1s)
  ✓  293 [settings] › e2e/admin-agenda-regras.spec.ts:353:7 › admin agenda regras › says how many future appointments are outside and keeps them (1.3s)
  ✓  295 [settings] › e2e/admin-agenda-bloqueios.spec.ts:339:7 › admin agenda bloqueios › apagar brings the times back (1.2s)
  ✓  296 [settings] › e2e/admin-agenda-regras.spec.ts:397:7 › admin agenda regras › a day without ranges has no times on the site (1.5s)
  ✓  298 [settings] › e2e/admin-agenda-regras.spec.ts:419:7 › admin agenda regras › saves without javascript (1.6s)
  ✓  297 [settings] › e2e/admin-agenda-bloqueios.spec.ts:365:7 › admin agenda bloqueios › the reason never reaches the public site (2.1s)
  ✓  299 [settings] › e2e/admin-agenda-bloqueios.spec.ts:389:7 › admin agenda bloqueios › saves and deletes without javascript (1.6s)
  ✓  300 [settings] › e2e/admin-agenda-bloqueios.spec.ts:436:7 › admin agenda bloqueios › a block across midnight removes the times of both days (1.3s)
  ✓  301 [settings] › e2e/admin-agenda-bloqueios.spec.ts:464:7 › admin agenda bloqueios › the same form sent twice saves one block (873ms)

  301 passed (4.9m)
```

`Run db` - exit 0

```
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
psql:/home/user/lucianadelmondes/supabase/tests/0028_admin_status.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0029_admin_disponibilidade.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0030_admin_status_inicio.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```
