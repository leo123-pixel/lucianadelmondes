# e03-vitrine-beltone proofs

**HEAD**: 6dbdd04
**Tree**: clean
**Shell**: /bin/sh
**Result**: 61 pass, 2 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run db / ok hearing_aid_models has no price or commercial column` | pass |
| C2 | `run db / ok a fourth featured model is rejected` | pass |
| C3 | `run db / ok anon reads only active models media and apps` | pass |
| C4 | `run db / ok anon can neither read nor insert leads` | pass |
| C5 | `run db / ok seed creates the eight PRD models and the three apps` | pass |
| C6 | `run unit / ✓ catalog models lists active models by sort order then name` | pass |
| C7 | `browser captures/vitrine.running.png` | **diverges** (screens.md) |
| C7 | `run e2e / ✓ vitrine hero keeps the beltone seal on the button line` | pass |
| C8 | `run e2e / ✓ vitrine shows one card per active model linking to its page` | pass |
| C9 | `run e2e / ✓ vitrine each chip filters the grid and marks itself current` | pass |
| C10 | `run e2e / ✓ vitrine todos shows every active model` | pass |
| C11 | `run unit / ✓ vitrine grid shows the empty filter message with the link to all models` | pass |
| C12 | `run e2e / ✓ vitrine shows the indication notice under the grid` | pass |
| C13 | `run e2e / ✓ vitrine ends with the scheduling button` | pass |
| C14 | `run unit / ✓ vitrine grid shows the unavailable message with scheduling and whatsapp buttons` | pass |
| C14 | `run unit / ✓ catalog unavailable vitrine page shows the unavailable message with scheduling and whatsapp` | pass |
| C15 | `browser captures/modelo.running.png` | **diverges** (screens.md) |
| C16 | `run e2e / ✓ model page answers 404 for an inactive or unknown slug` | pass |
| C17 | `run e2e / ✓ model page shows the indication notice on every active model` | pass |
| C18 | `run e2e / ✓ model page scheduling button carries the model slug` | pass |
| C19 | `run e2e / ✓ model page quero conhecer opens whatsapp with the model name` | pass |
| C20 | `run e2e / ✓ model page floating whatsapp message names the model` | pass |
| C21 | `run e2e / ✓ model page breadcrumb links inicio and aparelhos` | pass |
| C22 | `run unit / ✓ ficha shows each field or a bracket marker` | pass |
| C23 | `run unit / ✓ catalog selection other models puts featured first and leaves out the page model` | pass |
| C24 | `run unit / ✓ galeria shows each image with its alt or the labelled placeholder` | pass |
| C25 | `run unit / ✓ lead form asks only for name whatsapp model and consent` | pass |
| C26 | `run unit / ✓ lead form comes filled with the page model` | pass |
| C27 | `run unit / ✓ create lead saves every field with status novo and confirms` | pass |
| C28 | `run unit / ✓ create lead without consent saves nothing and asks for it` | pass |
| C28 | `run unit / ✓ lead form shows the field errors and keeps what was typed` | pass |
| C29 | `run unit / ✓ lead validation rejects bad names and whatsapp numbers by field` | pass |
| C29 | `run unit / ✓ lead form shows the name and whatsapp errors next to each field and keeps what was typed` | pass |
| C30 | `run unit / ✓ create lead with the honeypot filled saves nothing and confirms` | pass |
| C31 | `run e2e / ✓ lead form refuses the sixth send within an hour` | pass |
| C31 | `run db / ok hits from the last hour count across the turn of the hour` | pass |
| C32 | `run unit / ✓ create lead keeps one lead for the same whatsapp and model within a day` | pass |
| C32 | `run db / ok insert_lead_unless_recent keeps one lead for the same whatsapp and model within a day` | pass |
| C32 | `run e2e / ✓ lead form keeps one lead when the same whatsapp sends at the same time` | pass |
| C33 | `run unit / ✓ create lead keeps the typed values when saving fails` | pass |
| C33 | `run unit / ✓ lead form shows the send error and keeps what was typed` | pass |
| C34 | `run e2e / ✓ lead form saves a lead without javascript` | pass |
| C35 | `run e2e / ✓ vitrine apps section links to apps e acessorios` | pass |
| C36 | `run e2e / ✓ apps page lists every active item with its compatible models` | pass |
| C37 | `run e2e / ✓ apps page ends with the scheduling button` | pass |
| C38 | `run e2e / ✓ landing aparelhos uses the landing layout` | pass |
| C39 | `run unit / ✓ catalog selection landing models are the featured or the first three` | pass |
| C40 | `run e2e / ✓ landing aparelhos saves leads with source lp_aparelhos` | pass |
| C41 | `run e2e / ✓ landing aparelhos links only to scheduling privacy phone and whatsapp` | pass |
| C42 | `run e2e / ✓ landing aparelhos last button goes to agendar` | pass |
| C43 | `run e2e / ✓ pages no page contains a forbidden term or Dra` | pass |
| C43 | `run unit / ✓ forbidden terms finds every listed term` | pass |
| C44 | `run e2e / ✓ pages every page shows the identification line` | pass |
| C45 | `run e2e / ✓ pages every phone is a tel link in international format` | pass |
| C46 | `run e2e / ✓ pages no first person outside the founder section` | pass |
| C47 | `run e2e / ✓ pages no horizontal overflow at 320px at both font scales` | pass |
| C48 | `run e2e / ✓ pages every page passes axe` | pass |
| C49 | `run unit / ✓ vitrine grid with no active model hides the link to all models` | pass |
| C50 | `run unit / ✓ outros modelos renders nothing without other models` | pass |
| C51 | `run e2e / ✓ vitrine filters work without javascript` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run db` - exit 0

```
ok 1 - seed creates the eight PRD models and the three apps
ok 2 - seed features envision serene and rely
ok 3 - seed has the wireless accessories item
ok 4 - every seed model has an official Beltone photo with alt text
ok
All tests successful.
Files=5, Tests=27,  0 wallclock secs ( 0.03 usr  0.01 sys +  0.04 cusr  0.01 csys =  0.09 CPU)
Result: PASS
No profile file at /root/.supabase/profile; using the default profile.
Target: local stack (127.0.0.1:54322)
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0001_extensions.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0002_catalogo.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0003_leads.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0004_rate_limits.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0005_seed.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```

`Run unit` - exit 0

```
 ✓ src/lib/analytics/track.test.ts > track > pushes the event and its params to the dataLayer 3ms
 ✓ src/components/site/com-settings.test.ts > opening hours line > shows the hours from settings, or the marker while they are empty 2ms

 Test Files  69 passed (69)
      Tests  196 passed (196)
   Start at  10:43:48
   Duration  24.28s (environment 51%, tests 25%, setup 17%, import 6%, transform 1%)

Environment  jsdom was created 69 times · 32.57s total, 51% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
Not implemented: navigation to another Document
Not implemented: navigation to another Document
```

`Run e2e` - exit 0

```
[WebServer]   hint: null,
[WebServer]   message: "Could not find the table 'public.public_settings' in the schema cache"
[WebServer] }
[WebServer] settings: usando content/site.ts porque o banco falhou {
[WebServer]   code: 'PGRST205',
[WebServer]   details: null,
[WebServer]   hint: null,
[WebServer]   message: "Could not find the table 'public.public_settings' in the schema cache"
[WebServer] }
[WebServer] settings: usando content/site.ts porque o banco falhou {
[WebServer]   code: 'PGRST205',
[WebServer]   details: null,
[WebServer]   hint: null,
[WebServer]   message: "Could not find the table 'public.public_settings' in the schema cache"
[WebServer] }
```
