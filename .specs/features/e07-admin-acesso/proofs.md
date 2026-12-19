# e07-admin-acesso proofs

**HEAD**: 34d43cc
**Tree**: clean
**Shell**: /bin/sh
**Result**: 64 pass, 3 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ entrar with the right password goes to voltar or to the agenda` | pass |
| C1 | `run e2e / ✓ admin acesso the right password opens the page in voltar` | pass |
| C2 | `run unit / ✓ entrar with a wrong email or password shows one message and keeps the email` | pass |
| C2 | `run e2e / ✓ admin acesso a wrong password shows one message and keeps the email` | pass |
| C3 | `run db / ok rate_limit_count reads the count without adding to it` | pass |
| C3 | `run unit / ✓ entrar refuses the email after five wrong passwords even with the right one` | pass |
| C3 | `run e2e / ✓ admin acesso six wrong passwords block the email even with the right one` | pass |
| C4 | `run unit / ✓ entrar signs out an account without a profile` | pass |
| C4 | `run e2e / ✓ admin acesso an account without a profile cannot enter` | pass |
| C5 | `run unit / ✓ sair ends the session and goes to the login with the message` | pass |
| C5 | `run e2e / ✓ admin acesso sair ends the session` | pass |
| C6 | `run unit / ✓ entrar ignores a voltar outside admin` | pass |
| C6 | `run e2e / ✓ admin acesso an outside voltar goes to the agenda` | pass |
| C7 | `run unit / ✓ pedirLink answers the same sentence with or without an account` | pass |
| C7 | `run e2e / ✓ admin senha the reset request answers the same with or without an account` | pass |
| C8 | `run e2e / ✓ admin senha the reset email is in portuguese and links to the reset page` | pass |
| C9 | `run unit / ✓ trocarSenha changes the password signs out other sessions and goes to the agenda` | pass |
| C9 | `run e2e / ✓ admin senha a new password works and the old one no longer does` | pass |
| C10 | `run unit / ✓ trocarSenha with an invalid link shows that it no longer works` | pass |
| C10 | `run e2e / ✓ admin senha a used link no longer works` | pass |
| C11 | `run unit / ✓ trocarSenha refuses different or short passwords next to the field` | pass |
| C11 | `run e2e / ✓ admin senha different or short passwords are refused` | pass |
| C12 | `run unit / ✓ pedirLink sends no fourth email in 15 minutes` | pass |
| C12 | `run e2e / ✓ admin senha a fourth request in 15 minutes sends no email` | pass |
| C13 | `run e2e / ✓ admin senha admin criar creates the user the admin profile and sends the invite` | pass |
| C14 | `run unit / ✓ admin criar refuses an email that already has an account` | **no test ran** |
| C14 | `run e2e / ✓ admin senha admin criar refuses an existing email` | pass |
| C15 | `run unit / ✓ admin criar fails without a name or a valid email and creates nothing` | **no test ran** |
| C16 | `run e2e / ✓ admin senha public sign up is refused` | pass |
| C17 | `run unit / ✓ decidirAdmin sends a visitor without a session to the login with voltar` | pass |
| C17 | `run e2e / ✓ admin acesso without a session the admin goes to the login with voltar` | pass |
| C18 | `run unit / ✓ adminProxy sets the noindex header on every admin response` | pass |
| C18 | `run e2e / ✓ admin acesso every admin page has the noindex header and meta` | pass |
| C19 | `run unit / ✓ ferramentas loads no tool on the admin` | pass |
| C19 | `run unit / ✓ AvisoCookies does not show on the admin` | pass |
| C19 | `run e2e / ✓ admin acesso the admin loads no tool and shows no cookie notice` | pass |
| C20 | `run unit / ✓ decidirAdmin sends a signed in person from admin to the agenda` | pass |
| C20 | `run e2e / ✓ admin acesso admin goes to the agenda` | pass |
| C21 | `run unit / ✓ decidirAdmin sends a signed in person from the login to the agenda` | pass |
| C21 | `run e2e / ✓ admin acesso the login goes to the agenda when signed in` | pass |
| C22 | `run unit / ✓ regrasDeRobots blocks admin in production` | pass |
| C22 | `run e2e / ✓ admin acesso robots blocks admin and the sitemap leaves it out` | pass |
| C23 | `run unit / ✓ sessao expires after two hours without activity` | pass |
| C23 | `run e2e / ✓ admin acesso an inactive session goes to the login with the expired message` | pass |
| C24 | `run unit / ✓ sessao expires twelve hours after the login even with activity` | pass |
| C24 | `run e2e / ✓ admin acesso a session older than twelve hours goes to the login` | pass |
| C25 | `run unit / ✓ sessao renews the two hours on activity and keeps the start` | pass |
| C26 | `run unit / ✓ exigirEquipe refuses an action with an expired session` | pass |
| C27 | `run e2e / ✓ admin moldura the side menu at 1440 px matches the capture` | pass |
| C27 | `picture / captures/admin-painel.running.png / /admin/agenda logado numa janela de 1440 × 1182, menu lateral` | **fail** |
| C28 | `run unit / ✓ MenuAdmin shows only agenda vitrine and leads and marks the current one` | pass |
| C28 | `run e2e / ✓ admin moldura each section marks its item` | pass |
| C29 | `run unit / ✓ MenuAdmin shows the initial the name and sair` | pass |
| C29 | `run e2e / ✓ admin moldura the menu shows the name of the person and sair` | pass |
| C30 | `run unit / ✓ MenuAdmin below 1024 px opens and closes the menu and returns the focus` | pass |
| C30 | `run e2e / ✓ admin moldura at 390 px the menu opens closes with escape and returns the focus` | pass |
| C31 | `run e2e / ✓ admin moldura works by keyboard with the skip link and no axe violations` | pass |
| C31 | `run e2e / ✓ admin moldura has 44 px targets and 18 px text` | pass |
| C31 | `run e2e / ✓ admin moldura has no horizontal scroll from 320 to 1440 px` | pass |
| C32 | `run unit / ✓ secoes admin each section has its h1` | pass |
| C32 | `run e2e / ✓ admin moldura each section has its h1` | pass |
| C33 | `run unit / ✓ entrar with the auth down shows the unavailable message and counts nothing` | pass |
| C34 | `run unit / ✓ exigirEquipe signs out a session whose profile was removed` | pass |
| C35 | `run e2e / ✓ admin acesso the login and sair work without javascript` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
 ✓ src/lib/admin/sessao.test.ts > sessao > renews the two hours on activity and keeps the start 0ms
 ✓ src/lib/admin/sessao.test.ts > sessao > treats a wrong signature or an unreadable value as invalid 0ms
 ✓ src/components/site/com-settings.test.ts > opening hours line > shows the hours from settings, or the marker while they are empty 1ms

 Test Files  32 passed (32)
      Tests  116 passed (116)
   Start at  16:24:29
   Duration  8.39s (environment 62%, setup 19%, tests 11%, import 5%, transform 2%, worker 1%)

Environment  jsdom was created 32 times · 13.15s total, 62% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
Not implemented: navigation to another Document
```

`Run e2e` - exit 0

```
[WebServer]   - [cache] Prerender and cache the value with `"use cache"`
[WebServer]   - [client] Move the read into a Client Component and wrap it in a parent `<Suspense>` boundary
[WebServer]   - [measure] If the value is for telemetry, use a timing API such as `performance.now()`
[WebServer] 
[WebServer] Learn more: https://nextjs.org/docs/messages/blocking-prerender-current-time
[WebServer]     at createSyncIOErrorImpl (/home/user/plenitude-centro-auditivo/node_modules/.pnpm/next@16.5.1_@babel+core@7.29.17_@playwright+test@1.63.0_@types+node@24.19.4_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/server/app-render/sync-io-messages.js:46:12)
[WebServer]     at createSyncIOError (/home/user/plenitude-centro-auditivo/node_modules/.pnpm/next@16.5.1_@babel+core@7.29.17_@playwright+test@1.63.0_@types+node@24.19.4_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/server/app-render/sync-io-messages.js:49:12)
[WebServer]     at io (/home/user/plenitude-centro-auditivo/node_modules/.pnpm/next@16.5.1_@babel+core@7.29.17_@playwright+test@1.63.0_@types+node@24.19.4_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/server/node-environment-extensions/io-utils.js:33:190)
[WebServer]     at now (/home/user/plenitude-centro-auditivo/node_modules/.pnpm/next@16.5.1_@babel+core@7.29.17_@playwright+test@1.63.0_@types+node@24.19.4_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/next/dist/server/node-environment-extensions/date.js:19:29)
[WebServer]     at c3.__loadSession (/home/user/plenitude-centro-auditivo/.next/server/chunks/ssr/1j5p_@supabase_supabase-js_dist_index_mjs_1mj988f372zen._.js:24:13145)
[WebServer]     at runNextTicks (node:internal/process/task_queues:64:5)
[WebServer]     at listOnTimeout (node:internal/timers:547:9)
[WebServer]     at process.processTimers (node:internal/timers:521:7)
[WebServer]     at async c3._useSession (/home/user/plenitude-centro-auditivo/.next/server/chunks/ssr/1j5p_@supabase_supabase-js_dist_index_mjs_1mj988f372zen._.js:24:12543)
[WebServer]     at async c3._emitInitialSession (/home/user/plenitude-centro-auditivo/.next/server/chunks/ssr/1j5p_@supabase_supabase-js_dist_index_mjs_1mj988f372zen._.js:24:20375)
```

`Run db` - exit 0

```
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0019_link_agendamento.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0020_notificacoes.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0021_lead_aviso.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0022_blog_busca.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0024_blog_seed.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0026_rate_limit_leitura.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```

`picture / captures/admin-painel.running.png / /admin/agenda logado numa janela de 1440 × 1182, menu lateral` - exit 127

```
/bin/sh: 1: picture: not found
/bin/sh: 1: captures/admin-painel.running.png: not found
/bin/sh: 1: /admin/agenda: not found
/bin/sh: 1: logado: not found
```
