# e05b-reserva-concorrente proofs

**HEAD**: 5ef7609
**Tree**: clean
**Shell**: /bin/sh
**Result**: 13 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ eight overlapping bookings at once save exactly one without deadlock` | pass |
| C2 | `run db / ok 1 - book_appointment holds the agenda lock` | pass |
| C3 | `run e2e / ✓ a reschedule racing three bookings saves exactly one without deadlock` | pass |
| C4 | `run db / ok 2 - reschedule_appointment holds the agenda lock` | pass |
| C5 | `run unit / ✓ retries once on 40P01 and returns the second result` | pass |
| C6 | `run unit / ✓ returns taken after two concurrency failures` | pass |
| C6 | `run unit / ✓ book shows the taken message when the repository reports taken after a deadlock` | pass |
| C7 | `run unit / ✓ does not retry other errors` | pass |
| C8 | `run unit / ✓ reschedule returns taken after two concurrency failures` | pass |
| C9 | `run e2e / ✓ two simultaneous bookings save exactly one` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run e2e` - exit 0

```
  ✓  138 [chromium] › e2e/agenda-db.spec.ts:82:7 › agenda db › two simultaneous bookings save exactly one (111ms)
  ✓  139 [chromium] › e2e/agenda-db.spec.ts:147:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (133ms)
  ✓  140 [chromium] › e2e/agenda-db.spec.ts:117:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (104ms)
  ✓  141 [chromium] › e2e/agenda-db.spec.ts:82:7 › agenda db › two simultaneous bookings save exactly one (96ms)
  ✓  142 [chromium] › e2e/agenda-db.spec.ts:147:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (116ms)
  ✓  143 [chromium] › e2e/agenda-db.spec.ts:117:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (115ms)
  ✓  144 [chromium] › e2e/agenda-db.spec.ts:147:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (126ms)
  ✓  145 [chromium] › e2e/agenda-db.spec.ts:82:7 › agenda db › two simultaneous bookings save exactly one (93ms)
  ✓  146 [chromium] › e2e/agenda-db.spec.ts:117:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (89ms)
  ✓  147 [chromium] › e2e/agenda-db.spec.ts:147:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (111ms)
  ✓  148 [chromium] › e2e/agenda-db.spec.ts:82:7 › agenda db › two simultaneous bookings save exactly one (63ms)
  ✓  149 [chromium] › e2e/agenda-db.spec.ts:117:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (84ms)
  ✓  150 [chromium] › e2e/agenda-db.spec.ts:147:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (76ms)

  150 passed (30.5s)
```

`Run db` - exit 0

```
psql:/home/user/lucianadelmondes/supabase/tests/0021_lead_aviso.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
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
psql:/home/user/lucianadelmondes/supabase/tests/0028_reserva_concorrente.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```

`Run unit` - exit 0

```
             at least ~640ms faster with isolate: false — reuses workers across files instead of one per file

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
stderr | src/lib/booking/link-exists.test.ts > link exists > a database failure leaves the decision to the page
proxy: não deu para conferir o link Error: fora do ar
    at /home/user/lucianadelmondes/src/lib/booking/link-exists.test.ts:30:13
    at Mock (file:///home/user/lucianadelmondes/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/spy.BO0hTE3G.js:377:25)
    at linkTokenStatus (/home/user/lucianadelmondes/src/lib/booking/link-exists.ts:23:19)
    at /home/user/lucianadelmondes/src/lib/booking/link-exists.test.ts:32:18
    at file:///home/user/lucianadelmondes/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:1695:35
    at file:///home/user/lucianadelmondes/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:2864:26
    at file:///home/user/lucianadelmondes/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3402:20
    at new Promise (<anonymous>)
    at runWithCancel (file:///home/user/lucianadelmondes/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3397:10)
    at file:///home/user/lucianadelmondes/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3381:20
```
