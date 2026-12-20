# e14-qualidade-lancamento proofs

**HEAD**: 1eade15
**Tree**: clean
**Shell**: /bin/sh
**Result**: 55 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ lighthouse pages are the seven pages of the spec with three runs each` | pass |
| C1 | `run unit / ✓ ci runs pnpm lighthouse after the build` | pass |
| C1 | `pnpm lighthouse` | pass |
| C2 | `run unit / ✓ veredito fails a page whose median score is below 90 and names it` | pass |
| C2 | `run unit / ✓ veredito passes a page whose median score is 90` | pass |
| C2 | `run e2e / ✓ cookies the notice is in the first html without a saved choice` | pass |
| C2 | `run e2e / ✓ cookies with a saved choice the notice never paints` | pass |
| C2 | `run e2e / ✓ cookies without javascript the notice stays hidden` | pass |
| C2 | `pnpm lighthouse` | pass |
| C3 | `run unit / ✓ veredito warns about a page whose median lcp is 2.5 s or more without failing and names it` | pass |
| C3 | `run unit / ✓ veredito passes a page whose median lcp is just under 2.5 s` | pass |
| C3 | `run e2e / ✓ home the hero photo does not move when the fonts load` | pass |
| C3 | `pnpm lighthouse` | pass |
| C4 | `run unit / ✓ veredito fails a page that did not answer 200 and names it` | pass |
| C5 | `run unit / ✓ lighthouse keeps each report under the lighthouse folder` | pass |
| C5 | `run unit / ✓ ci uploads the lighthouse folder even when the job fails` | pass |
| C6 | `run unit / ✓ lerSitemap returns the path of every url` | pass |
| C6 | `run e2e / ✓ pages the scan covers every path of the sitemap` | pass |
| C7 | `run e2e / ✓ pages the scan keeps the views outside the sitemap` | pass |
| C8 | `run e2e / ✓ pages a new published article enters the scan` | pass |
| C9 | `run unit / ✓ lerSitemap fails when the response is not 200` | pass |
| C9 | `run unit / ✓ lerSitemap fails when the sitemap has no url` | pass |
| C10 | `run unit / ✓ lerSitemap fails on a url from another host and names it` | pass |
| C11 | `run unit / ✓ baseDoSmoke uses SMOKE_URL when set` | pass |
| C11 | `run unit / ✓ baseDoSmoke uses the e2e address when SMOKE_URL is not set` | pass |
| C12 | `run e2e / ✓ lancamento home vitrine blog agendar contato and admin login answer 200 with a heading` | pass |
| C13 | `run e2e / ✓ lancamento the first model and the first article of the sitemap answer 200 with a heading` | pass |
| C14 | `run e2e / ✓ lancamento robots and sitemap answer 200` | pass |
| C15 | `run e2e / ✓ lancamento admin login carries noindex` | pass |
| C16 | `run e2e / ✓ lancamento sends only get requests` | pass |
| C17 | `run unit / ✓ falhaDoSmoke names the page and the status` | pass |
| C18 | `run unit / ✓ checklist has an item for each compliance and lgpd rule` | pass |
| C19 | `run unit / ✓ checklist every item cites a test file that exists` | pass |
| C20 | `run unit / ✓ checklist ends with blank name date and signature fields` | pass |
| C21 | `run unit / ✓ checklist has no forbidden term outside the forbidden list` | pass |
| C22 | `run unit / ✓ guia has a section for each panel page` | pass |
| C22 | `run unit / ✓ guia speaks as nos and not in the first person singular` | pass |
| C23 | `run unit / ✓ guia says how long the session lasts and what happens when it expires` | pass |
| C24 | `run unit / ✓ guia says vitrine leads and blog are not in the panel and leads arrive by email` | pass |
| C25 | `run unit / ✓ guia every quoted label appears in the panel code` | pass |
| C26 | `run unit / ✓ guia has no forbidden term` | pass |
| C27 | `run unit / ✓ lancamento doc lists the steps in order` | pass |
| C28 | `run unit / ✓ lancamento doc every env var exists in the code` | pass |
| C29 | `run unit / ✓ lancamento doc repeats the ga4 and meta account settings of the plan` | pass |
| C30 | `run unit / ✓ lancamento doc lists the open clinic items including c-06` | pass |
| C31 | `run unit / ✓ lancamento doc marks every remote step as needing authorization` | pass |
| C32 | `run unit / ✓ veredito fails a page lighthouse could not open and names it` | pass |
| C33 | `run unit / ✓ lerSitemap fails when the sitemap has no url` | pass |
| C34 | `run unit / ✓ lerSitemap lists a repeated url once` | pass |
| C35 | `run unit / ✓ primeiroModeloEArtigo says the model is missing` | pass |
| C35 | `run unit / ✓ primeiroModeloEArtigo says the article is missing` | pass |
| C36 | `run unit / ✓ juntarUrl joins a base ending in a slash without a double slash` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
 ✓ scripts/lighthouse-veredito.test.mjs > lighthouse > pages are the seven pages of the spec with three runs each 4ms
 ✓ scripts/lighthouse-veredito.test.mjs > lighthouse > keeps each report under the lighthouse folder 1ms
 ✓ scripts/lighthouse-veredito.test.mjs > veredito > fails a page whose median score is below 90 and names it 1ms
 ✓ scripts/lighthouse-veredito.test.mjs > veredito > passes a page whose median score is 90 1ms
 ✓ scripts/lighthouse-veredito.test.mjs > veredito > warns about a page whose median lcp is 2.5 s or more without failing and names it 1ms
 ✓ scripts/lighthouse-veredito.test.mjs > veredito > passes a page whose median lcp is just under 2.5 s 0ms
 ✓ scripts/lighthouse-veredito.test.mjs > veredito > fails a page that did not answer 200 and names it 0ms
 ✓ scripts/lighthouse-veredito.test.mjs > veredito > fails a page lighthouse could not open and names it 0ms

 Test Files  6 passed (6)
      Tests  39 passed (39)
   Start at  21:10:04
   Duration  769ms (setup 79%, transform 9%, import 6%, tests 5%, worker 2%)

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
```

`Run e2e` - exit 0

```
  ✓  30 [chromium] › e2e/lancamento.spec.ts:76:7 › lancamento › sends only get requests (6.3s)
  ✓  31 [chromium] › e2e/pages.spec.ts:270:7 › pages › site pages render header footer and whatsapp (6.4s)
  ✓  33 [chromium] › e2e/pages.spec.ts:333:7 › pages › unknown path answers 404 with home link and cta (483ms)
  ✓  32 [chromium] › e2e/pages.spec.ts:423:7 › pages › no first person outside the founder section (4.1s)
  ✓  34 [chromium] › e2e/pages.spec.ts:352:7 › pages › every phone is a tel link in international format (3.9s)
  ✓  36 [chromium] › e2e/pages.spec.ts:378:7 › pages › no page contains a forbidden term or Dra (8.9s)
  ✓  35 [chromium] › e2e/pages.spec.ts:431:7 › pages › no horizontal overflow at 320px at both font scales (13.0s)
  ✓  37 [chromium] › e2e/pages.spec.ts:399:7 › pages › every page shows the identification line (5.0s)
  ✓  39 [chromium] › e2e/pages.spec.ts:406:7 › pages › italianno appears at most once per page (4.0s)
  ✓  38 [chromium] › e2e/pages.spec.ts:454:7 › pages › every page passes axe (47.2s)
  ✓  40 [chromium] › e2e/pages.spec.ts:477:7 › pages › the scan covers every path of the sitemap (37ms)
  ✓  41 [chromium] › e2e/pages.spec.ts:516:7 › pages › the scan keeps the views outside the sitemap (23ms)
  ✓  42 [chromium] › e2e/pages.spec.ts:544:7 › pages › a new published article enters the scan (335ms)

  42 passed (1.7m)
```

`pnpm lighthouse` - exit 0

```
│ 4       │ '/lp/aparelhos-auditivos'                         │ 93   │ '3.20'  │
│ 5       │ '/blog'                                           │ 95   │ '2.94'  │
│ 6       │ '/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem' │ 91   │ '3.36'  │
└─────────┴───────────────────────────────────────────────────┴──────┴─────────┘

Todas as páginas com nota 90 ou mais.

Aviso (LCP, não reprova):
  - /: LCP 2,9 s (precisa ficar abaixo de 2,5 s)
  - /aparelhos-auditivos: LCP 2,8 s (precisa ficar abaixo de 2,5 s)
  - /aparelhos-auditivos/beltone-envision: LCP 2,6 s (precisa ficar abaixo de 2,5 s)
  - /lp/avaliacao-auditiva: LCP 3,0 s (precisa ficar abaixo de 2,5 s)
  - /lp/aparelhos-auditivos: LCP 3,2 s (precisa ficar abaixo de 2,5 s)
  - /blog: LCP 2,9 s (precisa ficar abaixo de 2,5 s)
  - /blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem: LCP 3,4 s (precisa ficar abaixo de 2,5 s)
```
