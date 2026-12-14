# e05-agendamento proofs

**HEAD**: 84fc12a
**Tree**: clean
**Shell**: /bin/sh
**Result**: 89 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ booking slots starts at each interval start and steps until the visit fits` | pass |
| C2 | `run unit / ✓ booking slots leaves out times under the minimum notice` | pass |
| C3 | `run unit / ✓ booking slots leaves out times overlapping a block an appointment or external busy` | pass |
| C4 | `run unit / ✓ booking slots keeps a time that only touches a busy range` | pass |
| C5 | `run unit / ✓ booking slots ignores a rule outside its valid dates` | pass |
| C6 | `run unit / ✓ booking slots gives the same utc instants in any process time zone` | pass |
| C7 | `run unit / ✓ booking slots keeps the campo grande date after 20:00` | pass |
| C8 | `run unit / ✓ booking slots offers days up to the horizon and none after` | pass |
| C9 | `run unit / ✓ booking free times returns nothing for an inactive or offline type` | pass |
| C10 | `run unit / ✓ booking free times returns only dates and start instants` | pass |
| C10 | `run e2e / ✓ horarios api answers dates and times without anyone's data` | pass |
| C11 | `run db / ok anon reads no agenda table but appointment types` | pass |
| C12 | `run unit / ✓ booking free times throws agenda unavailable when the database fails` | pass |
| C12 | `run unit / ✓ horarios route answers 503 when the agenda is unavailable` | pass |
| C13 | `browser captures/agendar.running.png` | pass |
| C13 | `run e2e / ✓ agendar lists the online types with description and duration in order` | pass |
| C14 | `run e2e / ✓ agendar tipo param selects that type on step 1` | pass |
| C15 | `run unit / ✓ booking flow keeps step 1 and asks for a type` | pass |
| C16 | `run e2e / ✓ agendar avaliacao asks presencial or teleconsulta` | pass |
| C17 | `run e2e / ✓ agendar presential only type skips to step 3 with step 2 done` | pass |
| C18 | `run e2e / ✓ agendar step 3 shows free days and campo grande times` | pass |
| C19 | `run e2e / ✓ agendar step 4 asks name whatsapp email and consent linking privacidade` | pass |
| C20 | `run unit / ✓ booking flow voltar keeps earlier choices` | pass |
| C21 | `run unit / ✓ booking flow moves focus to the step title and marks the current step` | pass |
| C22 | `run e2e / ✓ agendar books a presential evaluation by keyboard and shows the confirmation` | pass |
| C23 | `run e2e / ✓ agendar books a presential evaluation by keyboard and shows the confirmation` | pass |
| C24 | `run e2e / ✓ agendar teleconsulta confirmation says the clinic sends the call link` | pass |
| C25 | `run unit / ✓ time step says there is no free time with the whatsapp link` | pass |
| C26 | `run unit / ✓ booking flow shows the load error and tentar de novo fetches again` | pass |
| C27 | `run e2e / ✓ agendar every control has a 44 px target at 390` | pass |
| C27 | `run e2e / ✓ agendar every control has a 44 px target at 1440` | pass |
| C28 | `run db / ok book_appointment saves patient appointment and two tokens` | pass |
| C28 | `run db / ok book_appointment ends at start plus duration plus buffer` | pass |
| C28 | `run e2e / ✓ agendar saves the booking with source utm and consent` | pass |
| C29 | `run unit / ✓ booking validate gives a message for each wrong field` | pass |
| C29 | `run e2e / ✓ agendar invalid data saves nothing and keeps what was typed` | pass |
| C30 | `run unit / ✓ book honeypot saves nothing and answers booked` | pass |
| C31 | `run unit / ✓ book sixth booking from an ip in an hour is rate limited` | pass |
| C32 | `run e2e / ✓ agendar taken time returns to step 3 with new times and keeps the data` | pass |
| C33 | `run unit / ✓ book start outside the free times is treated as taken` | pass |
| C34 | `run unit / ✓ book modality the type does not allow saves nothing` | pass |
| C34 | `run db / ok appointment with a modality the type does not allow is rejected` | pass |
| C35 | `run unit / ✓ book saves the active model from the slug and null otherwise` | pass |
| C35 | `run e2e / ✓ agendar saves the active model from modelo and null for an inactive or unknown one` | pass |
| C36 | `run db / ok book_appointment reuses the patient with the same whatsapp` | pass |
| C37 | `run unit / ✓ book database failure answers the error and keeps the data` | pass |
| C37 | `run unit / ✓ booking flow an error or invalid answer keeps the data on step 4` | pass |
| C38 | `browser captures/landing.running.png` | pass |
| C38 | `run e2e / ✓ landing card shows the next four days with free times` | pass |
| C39 | `run e2e / ✓ landing card picking a day shows that day's times` | pass |
| C40 | `run e2e / ✓ landing card asks name whatsapp email and consent` | pass |
| C41 | `run e2e / ✓ landing card links ver outros dias to agendar with the evaluation` | pass |
| C42 | `run e2e / ✓ landing card books with source landing-avaliacao and shows the confirmation` | pass |
| C43 | `run unit / ✓ landing card without free times shows the whatsapp message and no form` | pass |
| C44 | `run e2e / ✓ link reschedule shows the appointment and free times` | pass |
| C45 | `run db / ok reschedule moves the appointment and swaps both tokens` | pass |
| C45 | `run db / ok reschedule ends at start plus duration plus buffer` | pass |
| C45 | `run e2e / ✓ link reschedule moves the appointment and swaps the tokens` | pass |
| C46 | `run e2e / ✓ link cancel shows the appointment and the cancel button` | pass |
| C47 | `run db / ok cancel sets cancelado and marks the token used` | pass |
| C47 | `run e2e / ✓ link cancel cancels after sim cancelar` | pass |
| C48 | `run e2e / ✓ link with a bad signature or unknown hash answers 404` | pass |
| C49 | `run unit / ✓ booking link expired used or cancelled reads as expired` | pass |
| C49 | `run db / ok reschedule and cancel answer expired for a used or past token` | pass |
| C49 | `run e2e / ✓ link expired used or cancelled says the link no longer works` | pass |
| C50 | `run unit / ✓ booking link inside the deadline reads as deadline and refuses changes` | pass |
| C50 | `run db / ok reschedule and cancel refuse inside the deadline` | pass |
| C50 | `run e2e / ✓ link under 24 hours offers no action` | pass |
| C51 | `run db / ok reschedule to a taken time keeps the old time` | pass |
| C51 | `run e2e / ✓ link reschedule to a taken time keeps the old time` | pass |
| C51 | `run unit / ✓ reschedule a taken time keeps the old one and shows the warning with the new times` | pass |
| C52 | `run e2e / ✓ link pages are noindex and show no patient data` | pass |
| C53 | `run db / ok settings booking_horizon_days defaults to 30 and must be positive` | pass |
| C54 | `run db / ok appointment with a modality the type does not allow is rejected` | pass |
| C55 | `run db / ok only service_role executes the booking functions` | pass |
| C56 | `run db / ok an overlapping second booking answers taken` | pass |
| C56 | `run e2e / ✓ agenda db two simultaneous bookings save exactly one` | pass |
| C57 | `run db / ok seed types carry the q40 names and descriptions` | pass |
| C58 | `run e2e / ✓ agendar shows campo grande times in a tokyo browser` | pass |
| C59 | `run unit / ✓ booking slots leaves out a day with no free time` | pass |
| C60 | `run unit / ✓ booking flow another type clears modality and time` | pass |
| C61 | `run db / ok a reschedule token works only once` | pass |
| C62 | `run e2e / ✓ agendar without javascript shows the types and the whatsapp line` | pass |
| C63 | `run e2e / ✓ pages no page contains a forbidden term or Dra` | pass |
| C64 | `run e2e / ✓ pages no horizontal overflow at 320px at both font scales` | pass |
| C65 | `run e2e / ✓ pages every page passes axe` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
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
  ✓  128 [chromium] › e2e/servicos.spec.ts:130:7 › tampoes › tampoes shows the four uses (287ms)
  ✓  129 [chromium] › e2e/servicos.spec.ts:139:7 › tampoes › tampoes ends with whatsapp naming custom earplugs and the cta (283ms)
  ✓  130 [chromium] › e2e/servicos.spec.ts:152:7 › servicos › servicos lists the four services with avaliacao featured (322ms)
  ✓  131 [chromium] › e2e/smoke.spec.ts:4:7 › smoke › home answers 200 on the production build (278ms)
  ✓  132 [chromium] › e2e/vitrine.spec.ts:67:7 › vitrine › vitrine shows one card per active model linking to its page (412ms)
  ✓  133 [chromium] › e2e/vitrine.spec.ts:124:7 › vitrine › vitrine ends with the scheduling button (308ms)
  ✓  135 [chromium] › e2e/vitrine.spec.ts:133:7 › vitrine › vitrine hero keeps the beltone seal on the button line (394ms)
  ✓  136 [chromium] › e2e/vitrine.spec.ts:151:7 › vitrine › vitrine apps section links to apps e acessorios (262ms)
  ✓  134 [chromium] › e2e/vitrine.spec.ts:84:7 › vitrine › vitrine each chip filters the grid and marks itself current (821ms)
  ✓  138 [chromium] › e2e/vitrine.spec.ts:104:7 › vitrine › vitrine todos shows every active model (461ms)
  ✓  139 [chromium] › e2e/vitrine.spec.ts:113:7 › vitrine › vitrine shows the indication notice under the grid (408ms)
  ✓  137 [chromium] › e2e/vitrine.spec.ts:163:9 › vitrine › without javascript › vitrine filters work without javascript (1.1s)
  ✓  140 [settings] › e2e/settings.spec.ts:6:7 › settings › footer shows the clinic data read from public_settings (289ms)

  140 passed (1.5m)
```

`Run db` - exit 0

```
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0005_seed.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0006_papeis.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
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
```
