# e07-admin-acesso proofs

**HEAD**: 61df50d
**Tree**: clean
**Shell**: /bin/sh
**Result**: 71 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ entrar with the right password goes to voltar or to the agenda` | pass |
| C1 | `run e2e / ✓ admin acesso the right password opens the page in voltar` | pass |
| C2 | `run unit / ✓ entrar with a wrong email or password shows one message and keeps the email` | pass |
| C2 | `run e2e / ✓ admin acesso a wrong password shows one message and keeps the email` | pass |
| C3 | `run db / ok rate_limit_count reads the count without adding to it` | pass |
| C3 | `run unit / ✓ entrar refuses the email after five wrong passwords even with the right one` | pass |
| C3 | `run e2e / ✓ admin acesso six wrong passwords block the email even with the right one` | pass |
| C3 | `run unit / ✓ entrar keeps the block for 15 minutes from the sixth attempt after the errors leave the window` | pass |
| C3 | `run db / ok a mark 901 seconds old is outside the 15 minute window` | pass |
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
| C14 | `run unit / ✓ admin criar refuses an email that already has an account` | pass |
| C14 | `run e2e / ✓ admin senha admin criar refuses an existing email` | pass |
| C15 | `run unit / ✓ admin criar fails without a name or a valid email and creates nothing` | pass |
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
| C27 | `browser captures/admin-painel.running.png` | pass |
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
| C35 | `run e2e / ✓ admin senha the password reset works without javascript` | pass |
| C36 | `run e2e / ✓ admin moldura panel pages log no server error` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
 ✓ src/lib/admin/sessao.test.ts > sessao > renews the two hours on activity and keeps the start 0ms
 ✓ src/lib/admin/sessao.test.ts > sessao > treats a wrong signature or an unreadable value as invalid 1ms
 ✓ src/components/site/com-settings.test.ts > opening hours line > shows the hours from settings, or the marker while they are empty 1ms

 Test Files  33 passed (33)
      Tests  121 passed (121)
   Start at  16:49:33
   Duration  8.42s (environment 62%, setup 20%, tests 11%, import 5%, transform 2%)

Environment  jsdom was created 33 times · 13.11s total, 62% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
Not implemented: navigation to another Document
```

`Run e2e` - exit 0

```
  ✓  23 [chromium] › e2e/admin-moldura.spec.ts:336:7 › admin moldura › each section has its h1 (1.3s)
  ✓  22 [chromium] › e2e/admin-moldura.spec.ts:314:7 › admin moldura › has no horizontal scroll from 320 to 1440 px (2.3s)
  ✓  24 [chromium] › e2e/admin-moldura.spec.ts:375:5 › panel pages log no server error (1.8s)
  ✓  25 [chromium] › e2e/admin-senha.spec.ts:125:7 › admin senha › the reset request answers the same with or without an account (2.2s)
  ✓  26 [chromium] › e2e/admin-senha.spec.ts:139:7 › admin senha › the reset email is in portuguese and links to the reset page (1.5s)
  ✓  27 [chromium] › e2e/admin-senha.spec.ts:176:7 › admin senha › the password reset works without javascript (991ms)
  ✓  29 [chromium] › e2e/admin-senha.spec.ts:223:7 › admin senha › a used link no longer works (2.9s)
  ✓  28 [chromium] › e2e/admin-senha.spec.ts:197:7 › admin senha › a new password works and the old one no longer does (4.0s)
  ✓  30 [chromium] › e2e/admin-senha.spec.ts:251:7 › admin senha › different or short passwords are refused (1.9s)
  ✓  32 [chromium] › e2e/admin-senha.spec.ts:286:7 › admin senha › admin criar creates the user the admin profile and sends the invite (1.1s)
  ✓  33 [chromium] › e2e/admin-senha.spec.ts:320:7 › admin senha › admin criar refuses an existing email (2.0s)
  ✓  34 [chromium] › e2e/admin-senha.spec.ts:337:7 › admin senha › public sign up is refused (14ms)
  ✓  31 [chromium] › e2e/admin-senha.spec.ts:274:7 › admin senha › a fourth request in 15 minutes sends no email (7.7s)

  34 passed (38.1s)
```

`Run db` - exit 0

```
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
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0027_rate_limit_instante.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```
