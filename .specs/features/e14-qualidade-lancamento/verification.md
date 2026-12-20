# E14 Qualidade e lançamento verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 1eade15
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `scripts/lighthouse-veredito.test.mjs` `pages are the seven pages of the spec with three runs each`; `tests/ci/ci.test.ts` `runs pnpm lighthouse after the build` | yes - 21 runs, the 7 exact pages, 1 to 3 each; job order holds. Mobile is the Lighthouse default (no config passed), not asserted |
| C2 | `scripts/lighthouse-veredito.test.mjs` `fails a page whose median score is below 90 and names it`, `passes a page whose median score is 90` | yes - exact message with page and score; 90 passes, median 88 fails |
| C3 | `scripts/lighthouse-veredito.test.mjs` `warns about a page whose median lcp is 2.5 s or more without failing and names it`, `passes a page whose median lcp is just under 2.5 s` | yes - 2500 warns, 2499 does not, `ok` stays true. The extra proof `home.spec.ts` `the hero photo does not move when the fonts load` holds only at 360 and 390 px (finding 1) |
| C4 | `scripts/lighthouse-veredito.test.mjs` `fails a page that did not answer 200 and names it` | yes - one 404 among three runs fails and names the page |
| C5 | `scripts/lighthouse-veredito.test.mjs` `keeps each report under the lighthouse folder`; `tests/ci/ci.test.ts` `uploads the lighthouse folder even when the job fails` | yes - 21 distinct paths under `lighthouse/`; upload after the run with `if: always()` |
| C6 | `src/lib/qualidade/sitemap.test.ts` `returns the path of every url`; `e2e/pages.spec.ts` `the scan covers every path of the sitemap` | yes - every active model and published post from the DB is in the list the term and axe tests iterate (the second half of the e2e is tautological, the first half carries it) |
| C7 | `e2e/pages.spec.ts` `the scan keeps the views outside the sitemap` | yes - all 14 off-sitemap views named and present, `/agendar` once |
| C8 | `e2e/pages.spec.ts` `a new published article enters the scan` | yes - inserted post appears in `vistasDaVarredura` and its text is read; it repeats the scan's text check inline rather than running the scan test itself |
| C9 | `src/lib/qualidade/sitemap.test.ts` `fails when the response is not 200`, `fails when the sitemap has no url` | yes - 500, 404, empty urlset and empty body all throw |
| C10 | `src/lib/qualidade/sitemap.test.ts` `fails on a url from another host and names it` | yes - names the URL; other port counts as other host. Own probe: `localhost:3100.evil.com` and a relative `<loc>` also throw |
| C11 | `src/lib/qualidade/sitemap.test.ts` `uses SMOKE_URL when set`, `uses the e2e address when SMOKE_URL is not set` | yes - empty and blank `SMOKE_URL` fall back |
| C12 | `e2e/lancamento.spec.ts` `home vitrine blog agendar contato and admin login answer 200 with a heading` | yes - status and visible h1 per page. Rerun with `SMOKE_URL=http://localhost:3100/` passes and with a dead port fails |
| C13 | `e2e/lancamento.spec.ts` `the first model and the first article of the sitemap answer 200 with a heading` | yes |
| C14 | `e2e/lancamento.spec.ts` `robots and sitemap answer 200` | yes |
| C15 | `e2e/lancamento.spec.ts` `admin login carries noindex` | yes - meta robots and `X-Robots-Tag` both asserted |
| C16 | `e2e/lancamento.spec.ts` `sends only get requests` | yes - every page request is GET and the page ends on the article; the `request` fixture only issues GET in code |
| C17 | `src/lib/qualidade/sitemap.test.ts` `names the page and the status` | yes |
| C18 | `tests/docs/checklist-cffa-lgpd.test.ts` `has an item for each compliance and lgpd rule` | yes - each CLAUDE.md compliance bullet is mapped, fixed IDs in fixed order, the five LGPD rules of the spec each have their item |
| C19 | `tests/docs/checklist-cffa-lgpd.test.ts` `every item cites a test file that exists` | yes - file exists and each quoted test name is found in a cited file |
| C20 | `tests/docs/checklist-cffa-lgpd.test.ts` `ends with blank name date and signature fields` | yes |
| C21 | `tests/docs/checklist-cffa-lgpd.test.ts` `has no forbidden term outside the forbidden list` | yes |
| C22 | `tests/docs/guia-do-painel.test.ts` `has a section for each panel page`, `speaks as nos and not in the first person singular` | yes - every `page.tsx` under `src/app/admin` maps to a section |
| C23 | `tests/docs/guia-do-painel.test.ts` `says how long the session lasts and what happens when it expires` | yes - ties 2 h and 12 h to the constants in `src/lib/admin/sessao.ts` |
| C24 | `tests/docs/guia-do-painel.test.ts` `says vitrine leads and blog are not in the panel and leads arrive by email` | yes |
| C25 | `tests/docs/guia-do-painel.test.ts` `every quoted label appears in the panel code` | partly - `includes` over all panel code, so a label that is only part of a longer string passes (finding 5); I checked every current label by hand and each is an exact UI string |
| C26 | `tests/docs/guia-do-painel.test.ts` `has no forbidden term` | yes |
| C27 | `tests/docs/lancamento.test.ts` `lists the steps in order` | yes |
| C28 | `tests/docs/lancamento.test.ts` `every env var exists in the code` | yes - also every `.env.example` var and deploy secret is named; I found no `process.env` read in `src` missing from the doc |
| C29 | `tests/docs/lancamento.test.ts` `repeats the ga4 and meta account settings of the plan` | yes - verbatim from PLAN.md E14-08 |
| C30 | `tests/docs/lancamento.test.ts` `lists the open clinic items including c-06` | yes - C-01 to C-13 verbatim from the plan |
| C31 | `tests/docs/lancamento.test.ts` `marks every remote step as needing authorization` | yes |
| C32 | `scripts/lighthouse-veredito.test.mjs` `fails a page lighthouse could not open and names it` | yes - thrown run and `runtimeError` both fail with the page |
| C33 | `src/lib/qualidade/sitemap.test.ts` `fails when the sitemap has no url` | yes |
| C34 | `src/lib/qualidade/sitemap.test.ts` `lists a repeated url once` | yes - own probe: `/a#x` and `/a` also collapse to one |
| C35 | `src/lib/qualidade/sitemap.test.ts` `says the model is missing`, `says the article is missing` | yes - apps-e-acessorios and blog search are not counted |
| C36 | `src/lib/qualidade/sitemap.test.ts` `joins a base ending in a slash without a double slash` | yes - own probe: `///` base and `//blog` path join cleanly |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| [Minor] The home hero photo still moves when the web fonts arrive at 375, 412, 414 and 520 px; the test only looks at 360, 390 and 1440 px | Throwaway e2e with the font requests held, at HEAD, photo top before and after: 375 px 492.97 to 461.47; 412 px (the Lighthouse mobile width) and 414 px 461.47 to 442.88; 520 px 442.88 to 411.38; 360, 390, 430, 600 to 767 px do not move. The `min-h` breakpoints in `src/components/home/hero.tsx` (409, 502, 704, 365, 367 px) leave gaps | Reserve the hero text height across every width below 768 px and make `home.spec.ts` sweep widths (at least 320, 375, 412, 414, 520, 767) | 930ec6f |
| [Minor] The panel guide says the patient gets the reminder "24 horas antes do horário"; the system sends it on the eve | `docs/guia-do-painel.md`, Lista de agendamentos; E6 Q42 and AD-034: cron daily at 10:00 Campo Grande for confirmed bookings of the next day (`src/lib/notifications/lembretes.ts`, `vercel.json` `0 14 * * *`) | Say "na véspera, às 10 h, para os agendamentos confirmados" | 4c7d3d6 |
| [Minor] The launch checklist asks for "A CI da `main` verde", but CI does not run on pushes to `main` | `docs/lancamento.md` step 4; `.github/workflows/ci.yml` `push: branches-ignore: [main]` (CI runs on pull requests and other branches; a push to `main` only runs `deploy.yml`, which has no Lighthouse) | Ask for the CI of the pull request (or the branch) being merged to be green | bed379d |
| [Cosmetic] The CI comment over the Lighthouse step still says the job fails on LCP of 2.5 s or more | `.github/workflows/ci.yml` lighthouse job: "falha com nota abaixo de 90 ou LCP de 2,5 s ou mais"; AD-050 made LCP a warning and `scripts/lighthouse-veredito.mjs` only warns | Say the score below 90 fails and the LCP only warns | 70deb07 |
| [Minor] C25's test accepts any label that is a substring of the panel code, looser than "igual ao do código" | `tests/docs/guia-do-painel.test.ts` `codigoDoPainel.includes(rotulo)`: a shortened label such as "Salvar" or "Data" would pass via "Salvar status" or "Data inicial" | Match the label as a whole string literal or JSX text (bounded by quotes or `>`/`<`) | 6281ab8 |
