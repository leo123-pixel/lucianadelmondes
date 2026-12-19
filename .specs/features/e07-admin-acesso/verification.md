# E7 Admin: acesso verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 34d43cc in the tree (stale); at 1d1f495 the result was 66 pass, 1 fail (C27 picture, left to `screens.md`). Code at HEAD 2651819 is identical to 1d1f495.
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `acesso.test.ts` `entrar with the right password goes to voltar or to the agenda`; `admin-acesso.spec.ts` `the right password opens the page in voltar` | yes |
| C2 | `acesso.test.ts` `entrar with a wrong email or password shows one message and keeps the email`; `admin-acesso.spec.ts` `a wrong password shows one message and keeps the email` | yes |
| C3 | `0026_rate_limit_leitura.test.sql` `rate_limit_count reads the count without adding to it`; `acesso.test.ts` `entrar refuses the email after five wrong passwords even with the right one`; `admin-acesso.spec.ts` `six wrong passwords block the email even with the right one` | no - proves the sixth attempt is refused at once, never that the refusal lasts 15 minutes; the code unblocks when the oldest error leaves the window (see F1) |
| C4 | `acesso.test.ts` `entrar signs out an account without a profile`; `admin-acesso.spec.ts` `an account without a profile cannot enter` | yes |
| C5 | `acesso.test.ts` `sair ends the session and goes to the login with the message`; `admin-acesso.spec.ts` `sair ends the session` | yes |
| C6 | `acesso.test.ts` `entrar ignores a voltar outside admin`; `admin-acesso.spec.ts` `an outside voltar goes to the agenda` | yes |
| C7 | `acesso.test.ts` `pedirLink answers the same sentence with or without an account`; `admin-senha.spec.ts` `the reset request answers the same with or without an account` | yes |
| C8 | `admin-senha.spec.ts` `the reset email is in portuguese and links to the reset page` | no - "válido por 1 hora" is asserted only as the sentence in the e-mail, not as a link refused after 1 hour (see F2) |
| C9 | `acesso.test.ts` `trocarSenha changes the password signs out other sessions and goes to the agenda`; `admin-senha.spec.ts` `a new password works and the old one no longer does` | yes |
| C10 | `acesso.test.ts` `trocarSenha with an invalid link shows that it no longer works`; `admin-senha.spec.ts` `a used link no longer works` | yes - the used link at the real Auth; the expired link only simulated (covered by F2) |
| C11 | `acesso.test.ts` `trocarSenha refuses different or short passwords next to the field`; `admin-senha.spec.ts` `different or short passwords are refused` | yes |
| C12 | `acesso.test.ts` `pedirLink sends no fourth email in 15 minutes`; `admin-senha.spec.ts` `a fourth request in 15 minutes sends no email` | yes |
| C13 | `admin-senha.spec.ts` `admin criar creates the user the admin profile and sends the invite` | yes |
| C14 | `scripts/admin-criar.test.mjs` `admin criar refuses an email that already has an account`; `admin-senha.spec.ts` `admin criar refuses an existing email` | yes |
| C15 | `scripts/admin-criar.test.mjs` `admin criar fails without a name or a valid email and creates nothing` | yes |
| C16 | `admin-senha.spec.ts` `public sign up is refused` | yes |
| C17 | `proxy.test.ts` `decidirAdmin sends a visitor without a session to the login with voltar`; `admin-acesso.spec.ts` `without a session the admin goes to the login with voltar` | yes |
| C18 | `proxy.test.ts` `adminProxy sets the noindex header on every admin response`; `admin-acesso.spec.ts` `every admin page has the noindex header and meta` | yes |
| C19 | `ferramentas` unit `loads no tool on the admin`; `AvisoCookies does not show on the admin`; `admin-acesso.spec.ts` `the admin loads no tool and shows no cookie notice` | yes |
| C20 | `proxy.test.ts` `decidirAdmin sends a signed in person from admin to the agenda`; `admin-acesso.spec.ts` `admin goes to the agenda` | yes |
| C21 | `proxy.test.ts` `decidirAdmin sends a signed in person from the login to the agenda`; `admin-acesso.spec.ts` `the login goes to the agenda when signed in` | yes |
| C22 | `indexacao` unit `regrasDeRobots blocks admin in production`; `admin-acesso.spec.ts` `robots blocks admin and the sitemap leaves it out` | yes |
| C23 | `sessao.test.ts` `sessao expires after two hours without activity`; `admin-acesso.spec.ts` `an inactive session goes to the login with the expired message` | yes |
| C24 | `sessao.test.ts` `sessao expires twelve hours after the login even with activity`; `admin-acesso.spec.ts` `a session older than twelve hours goes to the login` | yes |
| C25 | `sessao.test.ts` `sessao renews the two hours on activity and keeps the start` | yes - with `proxy.test.ts` `renews the activity of a session in time` showing the proxy writes the renewed cookie |
| C26 | `equipe.test.ts` `exigirEquipe refuses an action with an expired session` | yes - the guard refuses; no painel action calls it yet (only "Sair"), and the proxy refuses any POST with an expired cookie |
| C27 | `admin-moldura.spec.ts` `the side menu at 1440 px matches the capture`; picture `captures/admin-painel.running.png` | yes for the non-visual parts (geometry, colours, items, logo, "PAINEL" in Cinzel caps); the picture is judged in `screens.md` |
| C28 | `menu-admin.test.tsx` `MenuAdmin shows only agenda vitrine and leads and marks the current one`; `admin-moldura.spec.ts` `each section marks its item` | yes |
| C29 | `menu-admin.test.tsx` `MenuAdmin shows the initial the name and sair`; `admin-moldura.spec.ts` `the menu shows the name of the person and sair` | yes |
| C30 | `menu-admin.test.tsx` `MenuAdmin below 1024 px opens and closes the menu and returns the focus`; `admin-moldura.spec.ts` `at 390 px the menu opens closes with escape and returns the focus` | yes |
| C31 | `admin-moldura.spec.ts` `works by keyboard with the skip link and no axe violations`; `has 44 px targets and 18 px text`; `has no horizontal scroll from 320 to 1440 px` | yes |
| C32 | `menu-admin.test.tsx` `secoes admin each section has its h1`; `admin-moldura.spec.ts` `each section has its h1` | yes |
| C33 | `acesso.test.ts` `entrar with the auth down shows the unavailable message and counts nothing` | yes |
| C34 | `equipe.test.ts` `exigirEquipe signs out a session whose profile was removed` | yes - also confirmed end to end (profile deleted with the session open: next page goes to the login with "Esta conta não tem acesso ao painel.", the one after asks to log in) |
| C35 | `admin-acesso.spec.ts` `the login and sair work without javascript` | no - covers login and "Sair"; the recovery, named by the same edge case, is never run without JavaScript (see F3) |
| C36 | `admin-moldura.spec.ts` `panel pages log no server error` | yes - its own `next start` on 3107 collects stdout and stderr; signed in, it opens Agenda, Vitrine and Leads and waits for each `<h1>`, then asserts the log has none of `unstable value`, `Error:` or `⨯`. The error seen before the fix (`Error: Route ... unstable value Date.now()`) hits both patterns. Judged by reading the code and 6eb7e24, not by running it. Small risk: the last page's log line could arrive after the assertion. |

Criteria no check names, judged: the login screen has no site menu nor floating WhatsApp (the `(acesso)` layout sits outside `(site)`) - holds; `/admin` (no slash) is not matched by `Disallow: /admin/` but answers 303 with `X-Robots-Tag` - holds; a signed-in unknown `/admin/...` answers 404 with the header - holds; the new password at exactly 10 characters is accepted - holds (own example).

Own examples run at HEAD (throwaway e2e, not committed): recovery link with `recovery_sent_at` 61 min ago is refused with "Este link não vale mais. Peça um novo." and at 59 min works with a 10-character password (rule holds); the login block measured after 12 seconds (breaks, F1); the recovery flow without JavaScript (works, test missing, F3); profile removed with the session open (holds).

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| F1 - The block does not last 15 minutes: it ends when the oldest of the 5 errors leaves the 900 s window, which can be seconds after the sixth attempt (AU-01, AC 3; Assumption "bloqueia por 15 minutos") | Own example: 5 errors for `login:<e-mail>` in `rate_limits` (1 at now - 890 s, 4 now); sixth attempt shows "Muitas tentativas..."; 12 s later the right password opens `/admin/agenda`. `acesso.ts` `entrar` only compares `rate_limit_count(900 s) >= 5`; blocked attempts add nothing. C3's three tests all retry within the same second | Make the block start at the sixth attempt and hold 15 minutes (for example, on reaching the limit record a block key such as `login-bloqueio:<e-mail>` and refuse while it is inside 900 s), and add a test that back-dates the errors so the oldest is about to leave the window and asserts the right password is still refused |  6eb7e24 - `rate_limit_mark` (0027) e a marca `bloqueio:login:<e-mail>`; C3: unit `keeps the block for 15 minutes from the sixth attempt after the errors leave the window`, db `a mark 901 seconds old is outside the 15 minute window`, e2e `six wrong passwords block the email even with the right one` (erros envelhecidos 16 min seguem bloqueados; marca com 901 s entra) |
| F2 - C8 asserts the "1 hora" sentence of the e-mail, not that the link stops working after 1 hour | `admin-senha.spec.ts` `the reset email is in portuguese...` checks the text "O link vale por 1 hora..." only; `otp_expiry: 3600` in `supabase/config.jsonc` is untested. The rule holds today (own example with `recovery_sent_at` 61 vs 59 min) | Add an e2e that back-dates `auth.users.recovery_sent_at` by 61 minutes and asserts "Este link não vale mais. Peça um novo.", and by 59 minutes and asserts the change goes to `/admin/agenda` |  6eb7e24 - C8: e2e `the reset email is in portuguese and links to the reset page` envelhece o envio: 61 min recusado, 59 min aceito com senha de 10 caracteres |
| F3 - C35 proves two of the three flows the edge case names: recovery without JavaScript is never run | `admin-acesso.spec.ts` `the login and sair work without javascript` has no `/admin/recuperar-senha` nor `/admin/redefinir-senha` step. Own example: with `javaScriptEnabled: false` the request, the short-password refusal and the change to `/admin/agenda` all work | Extend the no-JavaScript test with the request of the link, the e-mail from Mailpit and the new password |  6eb7e24 - C35: e2e `the password reset works without javascript` |
| F4 - Every painel page logs a server error: `Route "/admin/agenda": Next.js encountered the unstable value Date.now() while prerendering` | Seen in the `pnpm start` output for `/admin/agenda` and `/admin/vitrine` on each signed-in request, stack in supabase-js `_emitInitialSession` from the client created by `exigirEquipe()` in `src/app/admin/(painel)/layout.tsx`; the login page avoids it with `await connection()` | Call `await connection()` at the top of `PainelLayout` before `exigirEquipe()` (or otherwise mark the read dynamic), and assert in an e2e that the server output for a painel page has no such error |  6eb7e24 - `connection()` em `exigirEquipe()`; C36: e2e `panel pages log no server error` (vermelho sem a correção, verde com ela) |
