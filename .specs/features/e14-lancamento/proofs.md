# e14-lancamento proofs

**HEAD**: 6e346fb
**Tree**: clean
**Shell**: /bin/sh
**Result**: 50 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run velocidade / ✓ velocidade every page scores 90 or more` | pass |
| C1 | `walk - o job de velocidade do CI fica verde no GitHub` | pass (Walked) |
| C2 | `run velocidade / ✓ velocidade every page paints the main content under 2500 ms` | pass |
| C3 | `run velocidade / ✓ velocidade every page shifts at most 0.1` | pass |
| C3 | `run e2e / ✓ the home hero stays in place when the fonts arrive` | pass |
| C4 | `run unit / ✓ limites names the page the measure and the value over the limit` | pass |
| C4 | `run unit / ✓ limites uses the median of three runs` | pass |
| C5 | `run unit / ✓ logo leve has at most 40 KB the proportion and the colours of the original` | pass |
| C5 | `run e2e / ✓ logo appears in the header the footer and the landing with no text logotype` | pass |
| C6 | `run unit / ✓ script de cookies agrees with lerConsentimento in every case` | pass |
| C6 | `run e2e / ✓ the notice is painted before the page scripts run` | pass |
| C6 | `run e2e / ✓ the notice never flashes for who already chose` | pass |
| C6 | `run painel / ✓ no request to the tools before the choice or with only the necessary` | pass |
| C7 | `run unit / ✓ dominio oficial is only the www address over https in production` | pass |
| C7 | `run velocidade / ✓ provisorio every public page is noindex nofollow` | pass |
| C8 | `run unit / ✓ robotsDoAmbiente indexes on the official domain` | pass |
| C8 | `run e2e / ✓ every public page is open to google on the official domain` | pass |
| C8 | `run painel / ✓ every admin page has the noindex header and meta` | pass |
| C8 | `run e2e / ✓ landings booking links the design system and the not found page are noindex` | pass |
| C9 | `run unit / ✓ regrasDeRobots off the official domain allows reading and has no sitemap` | pass |
| C9 | `run velocidade / ✓ provisorio robots has no sitemap and blocks no public page` | pass |
| C10 | `run unit / ✓ conferir lists every item of the launch` | pass |
| C10 | `run unit / ✓ regras finds a visible placeholder a forbidden term and a missing identification` | pass |
| C11 | `run unit / ✓ conferir refuses a missing or invalid address without any request` | pass |
| C12 | `run unit / ✓ conferir finishes the other items and exits 1` | pass |
| C13 | `run unit / ✓ conferir tries a silent page once more and fails it` | pass |
| C14 | `run unit / ✓ varredura finds a term in the title the description the share texts and the structured data` | pass |
| C14 | `run e2e / ✓ no page tells google or the networks a forbidden term` | pass |
| C15 | `run unit / ✓ varredura names a sitemap route it does not visit` | pass |
| C15 | `run e2e / ✓ the sweep visits every fixed route of the sitemap` | pass |
| C16 | `run unit / ✓ findForbiddenTerms finds R $ with any space` | pass |
| C17 | `run unit / ✓ findForbiddenTerms finds a term with an invisible character` | pass |
| C18 | `run unit / ✓ findForbiddenTerms still accepts the allowed phrases and words` | pass |
| C19 | `run unit / ✓ conferir only sends GET and HEAD` | pass |
| C20 | `run unit / ✓ conferencia diaria runs once a day only with SITE_URL` | pass |
| C21 | `run unit / ✓ conferir says tudo certo and exits 0` | pass |
| C22 | `run unit / ✓ guia da clinica has the seven steps with their images` | pass |
| C22 | `walk - no painel local, bloquear um dia seguindo só o texto do guia` | pass (Walked) |
| C23 | `run unit / ✓ checklist de lancamento has every item in order with who does it` | pass |
| C24 | `run unit / ✓ checklist de lancamento puts migration 0028 first and tells how to go back` | pass |
| C25 | `run unit / ✓ checklist de lancamento keeps the two locks unsigned` | pass |
| C26 | `run unit / ✓ checklist cffa has every rule of the prd and an empty signature` | pass |
| C27 | `run unit / ✓ documentos carry no Dra no secret and no personal data` | pass |
| C28 | `run unit / ✓ conferir falls back to the fixed pages without a sitemap` | pass |
| C29 | `run unit / ✓ dominio oficial accepts the final slash and refuses the address without www` | pass |
| C30 | `run unit / ✓ dominio oficial ignores a test domain that is not localhost` | pass |
| C31 | `run e2e / ✓ without javascript the page shows and the notice stays hidden` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run velocidade` - exit 0

```
/aparelhos-auditivos/beltone-envision: nota 98 (98, 98, 99), LCP 919 ms, CLS 0.000
/lp/avaliacao-auditiva: nota 97 (96, 97, 98), LCP 953 ms, CLS 0.000
/lp/aparelhos-auditivos: nota 97 (99, 97, 96), LCP 889 ms, CLS 0.000
/blog: nota 96 (92, 96, 97), LCP 769 ms, CLS 0.001
/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem: nota 98 (98, 98, 99), LCP 897 ms, CLS 0.006

Running 5 tests using 1 worker

  ✓  1 velocidade/provisorio.spec.ts:9:7 › provisorio › every public page is noindex nofollow (942ms)
  ✓  2 velocidade/provisorio.spec.ts:20:7 › provisorio › robots has no sitemap and blocks no public page (24ms)
  ✓  3 velocidade/velocidade.spec.ts:12:7 › velocidade › every page scores 90 or more (2ms)
  ✓  4 velocidade/velocidade.spec.ts:16:7 › velocidade › every page paints the main content under 2500 ms (2ms)
  ✓  5 velocidade/velocidade.spec.ts:20:7 › velocidade › every page shifts at most 0.1 (5ms)

  5 passed (3.0m)
```

`Run e2e` - exit 0

```
  ✓  44 [chromium] › e2e/pages.spec.ts:367:7 › pages › the sweep visits every fixed route of the sitemap (1ms)
  ✓  45 [chromium] › e2e/seo.spec.ts:114:7 › seo › every public page has a unique title and description (6.1s)
  ✓  46 [chromium] › e2e/seo.spec.ts:130:7 › seo › pages without metadata before use the titles and descriptions of the spec (2.9s)
  ✓  42 [chromium] › e2e/pages.spec.ts:403:7 › pages › no horizontal overflow at 320px at both font scales (16.7s)
  ✓  47 [chromium] › e2e/seo.spec.ts:140:7 › seo › every public page has an absolute canonical without the query (5.8s)
  ✓  49 [chromium] › e2e/seo.spec.ts:150:7 › seo › every public page has the open graph and twitter tags (6.4s)
  ✓  50 [chromium] › e2e/seo.spec.ts:169:7 › seo › an article with a cover shares the cover and one without shares the default image (752ms)
  ✓  51 [chromium] › e2e/seo.spec.ts:208:7 › seo › every public page has a single h1 (5.1s)
  ✓  52 [chromium] › e2e/seo.spec.ts:216:7 › seo › every public page is open to google on the official domain (1.5s)
  ✓  53 [chromium] › e2e/seo.spec.ts:224:7 › seo › landings booking links the design system and the not found page are noindex (1.1s)
  ✓  54 [chromium] › e2e/seo.spec.ts:244:7 › seo › the default share image is a 1200 by 630 png (491ms)
  ✓  55 [chromium] › e2e/seo.spec.ts:257:7 › seo › the tab icon is 32 px and the apple icon is 180 px (818ms)
  ✓  48 [chromium] › e2e/pages.spec.ts:426:7 › pages › every page passes axe (50.5s)

  55 passed (2.5m)
```

`Run unit` - exit 0

```
stderr | src/lib/admin/leads/leitura.test.ts > contarNovosDaSemana > counts every status since monday
GoTrueClient@sb-banco-auth-token:4 (2.120.0) 2026-12-23T13:07:49.826Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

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

`Run painel` - exit 0

```
Running 2 tests using 2 workers

  ✓  2 [chromium] › e2e/admin-acesso.spec.ts:200:7 › admin acesso › every admin page has the noindex header and meta (3.5s)
  ✓  1 [chromium] › e2e/medicao.spec.ts:61:7 › medicao › no request to the tools before the choice or with only the necessary (3.7s)

  2 passed (13.7s)
```
