# e14b-dominio-oficial proofs

**HEAD**: 6f4e295
**Tree**: dirty - .claude/skills/tlc-spec-driven/scripts/__pycache__/lean_config.cpython-313.pyc
**Shell**: /bin/sh
**Result**: 10 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run db / ok 1 - migration replaces the old clinic address in both columns` | pass |
| C2 | `run db / ok 2 - migration keeps an address set by hand` | pass |
| C3 | `run e2e / ✓ privacidade shows the clinic address on the official domain` | pass |
| C4 | `run unit / ✓ falls back to the clinic address on the official domain` | pass |
| C5 | `run unit / ✓ the clinic domain in production is official` | pass |
| C6 | `run unit / ✓ the swapped domain is not official` | pass |
| C7 | `run unit / ✓ no current file cites the swapped domain` | pass |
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
psql:/home/user/lucianadelmondes/supabase/tests/0035_dominio_oficial.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```

`Run e2e` - exit 0

```
Running 5 tests using 2 workers

  ✓  1 [chromium] › e2e/privacidade.spec.ts:32:7 › privacidade › privacidade explains access correction and deletion by email (591ms)
  ✓  2 [chromium] › e2e/privacidade.spec.ts:10:7 › privacidade › privacidade names controller data purposes providers retention and cookies (655ms)
  ✓  4 [chromium] › e2e/privacidade.spec.ts:51:7 › privacidade › privacidade states that the site collects no health data (322ms)
  ✓  3 [chromium] › e2e/privacidade.spec.ts:43:7 › privacidade › privacidade shows the clinic address on the official domain (397ms)
  ✓  5 [chromium] › e2e/privacidade.spec.ts:57:7 › privacidade › privacidade shows the last update date (294ms)

  5 passed (9.0s)
```

`Run unit` - exit 0

```
 ✓ src/lib/seo/dominio.test.ts > dominio oficial > is only the www address over https in production 2ms
 ✓ src/lib/seo/dominio.test.ts > dominio oficial > accepts the final slash and refuses the address without www 0ms
 ✓ src/lib/seo/dominio.test.ts > dominio oficial > the clinic domain in production is official 0ms
 ✓ src/lib/seo/dominio.test.ts > dominio oficial > the swapped domain is not official 1ms
 ✓ src/lib/seo/dominio.test.ts > dominio oficial > ignores a test domain that is not localhost 0ms
 ✓ src/lib/notifications/settings.test.ts > notifications settings > falls back to content site when settings fail 3ms
 ✓ src/lib/notifications/settings.test.ts > notifications settings > falls back to the clinic address on the official domain 1ms
 ✓ src/lib/notifications/settings.test.ts > notifications settings > reads the notification address the deadline and the public data from settings 0ms

 Test Files  3 passed (3)
      Tests  9 passed (9)
   Start at  01:32:11
   Duration  717ms (environment 60%, setup 24%, tests 7%, import 5%, transform 3%, worker 1%)

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
```
