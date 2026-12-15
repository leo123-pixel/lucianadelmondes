# e06-notificacoes proofs

**HEAD**: fb5ee1d
**Tree**: clean
**Shell**: /bin/sh
**Result**: 81 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ email mailer sends through the Resend API when the key and the sender are set` | pass |
| C2 | `run unit / ✓ email mailer sends to the Mailpit send API without the Resend key` | pass |
| C2 | `run e2e / ✓ emails booking from agendar leaves the confirmation in Mailpit` | pass |
| C3 | `run unit / ✓ email moldura renders html with lang pt-BR and a plain text part` | pass |
| C3 | `run unit / ✓ email paciente confirmation text part has the same information as the html` | pass |
| C4 | `run unit / ✓ email moldura shows the logotype and the footer read from settings` | pass |
| C5 | `run unit / ✓ email mailer sends from EMAIL_FROM in both outputs` | pass |
| C5 | `run unit / ✓ notifications notify sends every e-mail with reply-to settings email` | pass |
| C6 | `run unit / ✓ email compliance no e-mail has a forbidden term or Dra` | pass |
| C7 | `run unit / ✓ email moldura uses 18 px reading text AA contrast and no ouro text` | pass |
| C8 | `run unit / ✓ email mailer returns a failure without throwing when the provider fails or is missing` | pass |
| C8 | `run unit / ✓ email log records kind id and result without personal data` | pass |
| C8 | `run unit / ✓ notifications notify logs each send with the kind and the id and without personal data` | pass |
| C9 | `run unit / ✓ email paciente escapes the patient name in the html` | pass |
| C9 | `run unit / ✓ email clinica escapes the typed name e-mail and utm in the html` | pass |
| C10 | `run unit / ✓ email ics writes start and end in UTC` | pass |
| C11 | `run unit / ✓ email ics has the uid summary and location for both modalities` | pass |
| C12 | `run unit / ✓ email ics keeps the uid with the given sequence` | pass |
| C12 | `run db / ok reschedule_appointment returns the sequence of reschedules` | pass |
| C12 | `run e2e / ✓ emails reschedule ics keeps the uid with sequence 1` | pass |
| C13 | `run unit / ✓ email ics uses CRLF folds at 75 octets and escapes text` | pass |
| C14 | `run unit / ✓ email paciente confirmation has the subject with type and long date` | pass |
| C14 | `run e2e / ✓ emails booking from agendar sends one confirmation with the subject` | pass |
| C15 | `run unit / ✓ email paciente confirmation greets by first name and shows type modality and long date` | pass |
| C16 | `run unit / ✓ email paciente presencial shows the address and the map link` | pass |
| C17 | `run unit / ✓ email paciente teleconsulta shows the call sentence and no address` | pass |
| C18 | `run unit / ✓ email paciente confirmation links reschedule and cancel with the tokens and the deadline` | pass |
| C18 | `run e2e / ✓ emails confirmation reagendar link opens the reschedule page` | pass |
| C19 | `run unit / ✓ notifications notify booked attaches agendamento ics` | pass |
| C19 | `run e2e / ✓ emails confirmation carries agendamento ics` | pass |
| C20 | `run unit / ✓ booking confirmacao keeps the sentence when the e-mail was sent` | pass |
| C20 | `run e2e / ✓ emails booking step 5 says the confirmation was sent` | pass |
| C21 | `run unit / ✓ booking book returns booked with emailSent false when the e-mail fails` | pass |
| C21 | `run unit / ✓ booking confirmacao shows the WhatsApp sentence when the e-mail was not sent` | pass |
| C22 | `run unit / ✓ email paciente reschedule shows old and new times the place and the new links` | pass |
| C22 | `run e2e / ✓ emails reschedule by link sends the new times links and ics` | pass |
| C23 | `run unit / ✓ email paciente cancel says it was cancelled and links to agendar` | pass |
| C23 | `run e2e / ✓ emails cancel by link sends the cancellation without attachment` | pass |
| C24 | `run unit / ✓ booking link calls no notice when the reschedule or cancel is refused` | pass |
| C25 | `run unit / ✓ booking link keeps the change with emailSent false when the e-mail fails` | pass |
| C25 | `run unit / ✓ booking reagendar shows the WhatsApp sentence when the e-mail was not sent` | pass |
| C25 | `run unit / ✓ booking cancelar shows the WhatsApp sentence when the e-mail was not sent` | pass |
| C26 | `run unit / ✓ email clinica booking notice has the patient data source utm and model` | pass |
| C26 | `run e2e / ✓ emails booking sends the clinic notice to the notification address` | pass |
| C27 | `run unit / ✓ email clinica reschedule notice has old and new times name and whatsapp` | pass |
| C27 | `run e2e / ✓ emails reschedule by link sends the clinic notice` | pass |
| C28 | `run unit / ✓ email clinica cancel notice has the time name and whatsapp` | pass |
| C28 | `run e2e / ✓ emails cancel by link sends the clinic notice` | pass |
| C29 | `run unit / ✓ email clinica lead notice has name whatsapp model page utm and time` | pass |
| C29 | `run unit / ✓ leads create lead names the model saved with the lead and never sem modelo for a chosen model` | pass |
| C29 | `run db / ok insert_lead returns the name of the chosen model` | pass |
| C29 | `run e2e / ✓ emails lead from the model page sends the clinic notice` | pass |
| C30 | `run unit / ✓ notifications notify adds the unsent line to the clinic notice when the patient e-mail fails` | pass |
| C31 | `run unit / ✓ notifications notify keeps emailSent true when only the clinic notice fails` | pass |
| C31 | `run unit / ✓ leads create lead returns the same success when the notice fails` | pass |
| C32 | `run unit / ✓ email clinica subjects carry no name e-mail or whatsapp` | pass |
| C33 | `run unit / ✓ notifications lembretes claims the next day in Campo Grande` | pass |
| C33 | `run unit / ✓ notifications lembretes sends one reminder per claimed appointment and counts them` | pass |
| C33 | `run db / ok claim_reminders returns confirmed appointments in the window without reminder` | pass |
| C33 | `run e2e / ✓ lembretes route sends reminders for tomorrow only` | pass |
| C34 | `run unit / ✓ email paciente reminder has the subject time place and the WhatsApp sentence` | pass |
| C35 | `run db / ok claim_reminders sets reminder_sent_at` | pass |
| C35 | `run e2e / ✓ lembretes route marks reminder_sent_at` | pass |
| C36 | `run db / ok claim_reminders returns nothing the second time` | pass |
| C36 | `run e2e / ✓ lembretes route sends one reminder per appointment across overlapping calls` | pass |
| C37 | `run unit / ✓ notifications lembretes releases the claim when the send fails` | pass |
| C37 | `run db / ok release_reminder clears only the claimed value` | pass |
| C38 | `run unit / ✓ cron lembretes answers 401 without the header a wrong secret or no secret` | pass |
| C38 | `run e2e / ✓ lembretes route answers 401 without the secret` | pass |
| C39 | `run db / ok reschedule_appointment clears reminder_sent_at` | pass |
| C40 | `run db / ok claim_reminders skips appointments that are not confirmed` | pass |
| C41 | `run unit / ✓ config vercel schedules the reminder cron at 14 UTC` | pass |
| C42 | `run unit / ✓ notifications notify returns emailSent false when the provider refuses the patient address` | pass |
| C43 | `run unit / ✓ notifications settings falls back to content site when settings fail` | pass |
| C44 | `run db / ok claim_reminders skips appointments that are not confirmed` | pass |
| C44 | `run e2e / ✓ lembretes route skips a cancelled appointment` | pass |
| C45 | `run unit / ✓ leads create lead sends no notice for a bot or a duplicate` | pass |
| C45 | `run e2e / ✓ emails lead sent twice leaves one clinic notice` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```

Not implemented: navigation to another Document
Not implemented: navigation to another Document
stderr | src/lib/booking/link-exists.test.ts > link exists > a database failure leaves the decision to the page
proxy: não deu para conferir o link Error: fora do ar
    at /home/user/plenitude-centro-auditivo/src/lib/booking/link-exists.test.ts:30:13
    at Mock (file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/spy.BO0hTE3G.js:377:25)
    at linkTokenStatus (/home/user/plenitude-centro-auditivo/src/lib/booking/link-exists.ts:23:19)
    at /home/user/plenitude-centro-auditivo/src/lib/booking/link-exists.test.ts:32:18
    at file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:1695:35
    at file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:2864:26
    at file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3402:20
    at new Promise (<anonymous>)
    at runWithCancel (file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3397:10)
    at file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3381:20
```

`Run e2e` - exit 0

```
  ✓  146 [chromium] › e2e/servicos.spec.ts:130:7 › tampoes › tampoes shows the four uses (244ms)
  ✓  147 [chromium] › e2e/servicos.spec.ts:139:7 › tampoes › tampoes ends with whatsapp naming custom earplugs and the cta (244ms)
  ✓  149 [chromium] › e2e/smoke.spec.ts:4:7 › smoke › home answers 200 on the production build (266ms)
  ✓  148 [chromium] › e2e/servicos.spec.ts:152:7 › servicos › servicos lists the four services with avaliacao featured (325ms)
  ✓  151 [chromium] › e2e/vitrine.spec.ts:124:7 › vitrine › vitrine ends with the scheduling button (254ms)
  ✓  150 [chromium] › e2e/vitrine.spec.ts:67:7 › vitrine › vitrine shows one card per active model linking to its page (422ms)
  ✓  152 [chromium] › e2e/vitrine.spec.ts:133:7 › vitrine › vitrine hero keeps the beltone seal on the button line (423ms)
  ✓  154 [chromium] › e2e/vitrine.spec.ts:151:7 › vitrine › vitrine apps section links to apps e acessorios (331ms)
  ✓  153 [chromium] › e2e/vitrine.spec.ts:84:7 › vitrine › vitrine each chip filters the grid and marks itself current (814ms)
  ✓  156 [chromium] › e2e/vitrine.spec.ts:104:7 › vitrine › vitrine todos shows every active model (453ms)
  ✓  155 [chromium] › e2e/vitrine.spec.ts:163:9 › vitrine › without javascript › vitrine filters work without javascript (993ms)
  ✓  157 [chromium] › e2e/vitrine.spec.ts:113:7 › vitrine › vitrine shows the indication notice under the grid (356ms)
  ✓  158 [settings] › e2e/settings.spec.ts:6:7 › settings › footer shows the clinic data read from public_settings (289ms)

  158 passed (1.6m)
```

`Run db` - exit 0

```
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0007_settings.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0008_blog.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0009_storage_media.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0010_depoimentos.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0011_agenda_regras.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0012_agenda_agendamentos.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0013_catalogo_equipe.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0014_audit_log.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0015_limpeza.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0016_matriz_rls.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0017_agenda_publica.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0018_book_appointment.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0019_link_agendamento.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0020_notificacoes.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0021_lead_aviso.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```
