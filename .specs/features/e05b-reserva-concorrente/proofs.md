# e05b-reserva-concorrente proofs

**HEAD**: 52d24dd
**Tree**: clean
**Shell**: /bin/sh
**Result**: 20 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ eight overlapping bookings at once save exactly one without deadlock` | pass |
| C1 | `run trava / ✓ bookings and a reschedule wait for the agenda lock before any row and then exactly one saves` | pass |
| C2 | `run db / ok 1 - book_appointment holds the agenda lock` | pass |
| C2 | `run db / ok 3 - book_appointment takes the agenda lock before any read or write` | pass |
| C2 | `run trava / ✓ bookings and a reschedule wait for the agenda lock before any row and then exactly one saves` | pass |
| C3 | `run e2e / ✓ a reschedule racing three bookings saves exactly one without deadlock` | pass |
| C3 | `run trava / ✓ bookings and a reschedule wait for the agenda lock before any row and then exactly one saves` | pass |
| C4 | `run db / ok 2 - reschedule_appointment holds the agenda lock` | pass |
| C4 | `run db / ok 4 - reschedule_appointment takes the agenda lock before reading the token` | pass |
| C4 | `run trava / ✓ bookings and a reschedule wait for the agenda lock before any row and then exactly one saves` | pass |
| C5 | `run unit / ✓ retries once on 40P01 and returns the second result` | pass |
| C5 | `run unit / ✓ retries once on 40001 and returns the second result` | pass |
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
  ✓  138 [chromium] › e2e/agenda-db.spec.ts:21:7 › agenda db › two simultaneous bookings save exactly one (108ms)
  ✓  137 [chromium] › e2e/agenda-db.spec.ts:56:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (127ms)
  ✓  140 [chromium] › e2e/agenda-db.spec.ts:56:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (143ms)
  ✓  141 [chromium] › e2e/agenda-db.spec.ts:21:7 › agenda db › two simultaneous bookings save exactly one (95ms)
  ✓  144 [chromium] › e2e/agenda-db.spec.ts:86:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (103ms)
  ✓  142 [chromium] › e2e/agenda-db.spec.ts:56:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (135ms)
  ✓  143 [chromium] › e2e/agenda-db.spec.ts:86:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (136ms)
  ✓  145 [chromium] › e2e/agenda-db.spec.ts:21:7 › agenda db › two simultaneous bookings save exactly one (104ms)
  ✓  146 [chromium] › e2e/agenda-db.spec.ts:56:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (122ms)
  ✓  148 [chromium] › e2e/agenda-db.spec.ts:21:7 › agenda db › two simultaneous bookings save exactly one (113ms)
  ✓  147 [chromium] › e2e/agenda-db.spec.ts:86:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (131ms)
  ✓  149 [chromium] › e2e/agenda-db.spec.ts:56:7 › agenda db › eight overlapping bookings at once save exactly one without deadlock (78ms)
  ✓  150 [chromium] › e2e/agenda-db.spec.ts:86:7 › agenda db › a reschedule racing three bookings saves exactly one without deadlock (85ms)

  150 passed (30.3s)
```

`Run trava` - exit 0

```
  ✓  38 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (571ms)
  ✓  39 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (744ms)
  ✓  40 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (571ms)
  ✓  42 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (618ms)
  ✓  41 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (852ms)
  ✓  44 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (581ms)
  ✓  43 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (617ms)
  ✓  46 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (629ms)
  ✓  45 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (663ms)
  ✓  47 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (403ms)
  ✓  48 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (575ms)
  ✓  49 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (558ms)
  ✓  50 [agenda-trava] › e2e/agenda-trava.spec.ts:74:7 › agenda trava › bookings and a reschedule wait for the agenda lock before any row and then exactly one saves (505ms)

  50 passed (20.3s)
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
             at least ~635ms faster with isolate: false — reuses workers across files instead of one per file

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
