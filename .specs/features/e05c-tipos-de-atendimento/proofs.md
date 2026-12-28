# e05c-tipos-de-atendimento proofs

**HEAD**: 21fbcad
**Tree**: clean
**Shell**: /bin/sh
**Result**: 8 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run db / ok 1 - migration creates the six approved appointment types` | pass |
| C2 | `run db / ok 2 - migration keeps an existing type and adds only the missing one` | pass |
| C3 | `run db / ok 3 - migration creates no availability rule` | pass |
| C4 | `run e2e / ✓ agendar offers exactly the four approved types in order` | pass |
| C5 | `run unit / ✓ says there is no free time with the whatsapp link` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run db` - exit 0

```
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0024_blog_seed.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0026_rate_limit_leitura.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0027_rate_limit_instante.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0028_reserva_concorrente.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0029_status_agendamento.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0030_save_availability.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0031_fotos_do_modelo.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0032_save_model.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0033_leads_leitura.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0034_tipos_de_atendimento.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```

`Run e2e` - exit 0

```
  ✓   1 [chromium] › e2e/agendar.spec.ts:118:7 › agendar modelo › agendar saves the active model from modelo and null for an inactive or unknown one (2.6s)
  ✓   7 [chromium] › e2e/agendar.spec.ts:231:7 › agendar › agendar step 3 shows free days and campo grande times (516ms)
  ✓   8 [chromium] › e2e/agendar.spec.ts:251:7 › agendar › agendar step 4 asks name whatsapp email and consent linking privacidade (697ms)
  ✓   9 [chromium] › e2e/agendar.spec.ts:271:9 › agendar › agendar books a presential evaluation by keyboard and shows the confirmation at 390 (1.2s)
  ✓  10 [chromium] › e2e/agendar.spec.ts:271:9 › agendar › agendar books a presential evaluation by keyboard and shows the confirmation at 1440 (1.2s)
  ✓  11 [chromium] › e2e/agendar.spec.ts:338:7 › agendar › agendar teleconsulta confirmation says the clinic sends the call link (1.0s)
  ✓  12 [chromium] › e2e/agendar.spec.ts:363:9 › agendar › agendar every control has a 44 px target at 390 (1.5s)
  ✓  13 [chromium] › e2e/agendar.spec.ts:363:9 › agendar › agendar every control has a 44 px target at 1440 (1.5s)
  ✓  14 [chromium] › e2e/agendar.spec.ts:425:7 › agendar › agendar saves the booking with source utm and consent (893ms)
  ✓  15 [chromium] › e2e/agendar.spec.ts:481:7 › agendar › agendar invalid data saves nothing and keeps what was typed (753ms)
  ✓  17 [chromium] › e2e/agendar.spec.ts:578:9 › agendar › in tokyo › agendar shows campo grande times in a tokyo browser (465ms)
  ✓  18 [chromium] › e2e/agendar.spec.ts:600:9 › agendar › without javascript › agendar without javascript shows the types and the whatsapp line (269ms)
  ✓  16 [chromium] › e2e/agendar.spec.ts:507:7 › agendar › agendar taken time returns to step 3 with new times and keeps the data (1.1s)

  18 passed (14.9s)
```

`Run unit` - exit 0

```
RUN  v5.1.2 /home/user/lucianadelmondes

 ✓ src/components/booking/horario-step.test.tsx > time step > shows the free days with weekday and day and the first day's times in campo grande 75ms
 ✓ src/components/booking/horario-step.test.tsx > time step > picking a day shows its times and picking a time selects that instant 39ms
 ✓ src/components/booking/horario-step.test.tsx > time step > says there is no free time with the whatsapp link 7ms
 ✓ src/components/booking/horario-step.test.tsx > time step > shows the load error with tentar de novo and the whatsapp link 13ms
 ✓ src/components/booking/horario-step.test.tsx > time step > shows only the first days when asked 5ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  12:59:30
   Duration  801ms (environment 52%, tests 20%, setup 15%, import 8%, transform 5%, worker 1%)

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
```
