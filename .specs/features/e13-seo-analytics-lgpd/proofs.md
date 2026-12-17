# e13-seo-analytics-lgpd proofs

**HEAD**: 92407cd
**Tree**: clean
**Shell**: /bin/sh
**Result**: 79 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ seo every public page has a unique title and description` | pass |
| C1 | `run e2e / ✓ seo pages without metadata before use the titles and descriptions of the spec` | pass |
| C2 | `run unit / ✓ metadadosDaPagina builds an absolute canonical without the query` | pass |
| C2 | `run e2e / ✓ seo every public page has an absolute canonical without the query` | pass |
| C3 | `run unit / ✓ metadadosDaPagina sets the open graph and twitter tags` | pass |
| C3 | `run e2e / ✓ seo every public page has the open graph and twitter tags` | pass |
| C4 | `run unit / ✓ metadadosDaPagina uses the default share image when the page has none` | pass |
| C4 | `run e2e / ✓ seo the default share image is a 1200 by 630 png` | pass |
| C5 | `run e2e / ✓ seo an article with a cover shares the cover and one without shares the default image` | pass |
| C6 | `run e2e / ✓ seo the tab icon is 32 px and the apple icon is 180 px` | pass |
| C7 | `run e2e / ✓ seo every public page has a single h1` | pass |
| C8 | `run unit / ✓ entradasDoSitemap lists the fixed pages the active models and the published posts` | pass |
| C8 | `run e2e / ✓ indexacao the sitemap lists the public pages the active models and the published posts` | pass |
| C9 | `run unit / ✓ entradasDoSitemap leaves out landings booking links and the design system` | pass |
| C9 | `run e2e / ✓ indexacao the sitemap leaves out inactive models unpublished posts and private pages` | pass |
| C10 | `run unit / ✓ regrasDeRobots in production allows all blocks api and points to the sitemap` | pass |
| C10 | `run e2e / ✓ indexacao robots in production allows all blocks api and points to the sitemap` | pass |
| C11 | `run unit / ✓ regrasDeRobots outside production blocks everything` | pass |
| C11 | `run unit / ✓ metadadosDaPagina marks every page noindex outside production` | pass |
| C12 | `run unit / ✓ metadadosDaPagina marks a page noindex when it is not to be indexed` | pass |
| C12 | `run e2e / ✓ seo landings booking links the design system and the not found page are noindex` | pass |
| C13 | `run unit / ✓ clinicaSchema builds the medical business from settings with the founder` | pass |
| C13 | `run e2e / ✓ schema home and a clinica carry the medical business with the settings data` | pass |
| C14 | `run unit / ✓ fundadoraSchema builds the person Luciana Delmondes Fonoaudiologa` | pass |
| C14 | `run e2e / ✓ schema a clinica carries the founder person` | pass |
| C15 | `run unit / ✓ clinicaSchema leaves out opening hours while settings has none and never sets geo` | pass |
| C16 | `run unit / ✓ duvidasSchema lists every question and answer of the faq` | pass |
| C16 | `run e2e / ✓ schema duvidas carries every question and answer shown on the page` | pass |
| C17 | `run unit / ✓ schema carries no price offer Dra or forbidden term` | pass |
| C18 | `run unit / ✓ AvisoCookies shows the text the privacy link and the three buttons with the same style` | pass |
| C18 | `run e2e / ✓ cookies the notice shows on the site a landing and the booking page with three equal buttons` | pass |
| C19 | `run unit / ✓ AvisoCookies choose shows statistics and marketing unchecked and the save button` | pass |
| C19 | `run e2e / ✓ cookies choose shows the two categories unchecked` | pass |
| C20 | `run unit / ✓ consentimento saves the choice with the date` | pass |
| C20 | `run unit / ✓ AvisoCookies each button saves the choice closes the notice and moves focus to the content` | pass |
| C20 | `run e2e / ✓ cookies each button saves the choice and closes the notice` | pass |
| C21 | `run unit / ✓ consentimento reads a choice younger than 12 months` | pass |
| C21 | `run e2e / ✓ cookies the notice stays closed after a reload` | pass |
| C22 | `run unit / ✓ consentimento treats a choice of 12 months or more as no choice` | pass |
| C22 | `run e2e / ✓ cookies the notice comes back when the choice is 12 months old` | pass |
| C23 | `run unit / ✓ PreferenciasCookies opens the notice on choose with the saved choice` | pass |
| C23 | `run e2e / ✓ cookies preferences in the footer reopen the notice with the saved choice` | pass |
| C24 | `run e2e / ✓ cookies the notice works by keyboard and has no axe violations` | pass |
| C24 | `run e2e / ✓ cookies the notice has 44 px targets and 18 px text` | pass |
| C24 | `run e2e / ✓ cookies the notice has no animation with reduced motion` | pass |
| C25 | `run e2e / ✓ cookies the notice leaves the whatsapp button visible and clickable` | pass |
| C26 | `run unit / ✓ ferramentas loads no script of a refused category` | pass |
| C26 | `run e2e / ✓ medicao no request to the tools before the choice or with only the necessary` | pass |
| C27 | `run unit / ✓ ferramentas loads the scripts of an accepted category and sends the page view` | pass |
| C27 | `run e2e / ✓ medicao accepting loads the tools without a reload and sends the page view` | pass |
| C28 | `run unit / ✓ ferramentas stops sending when the category is withdrawn` | pass |
| C28 | `run e2e / ✓ medicao withdrawing the choice stops the requests` | pass |
| C29 | `run unit / ✓ ferramentas loads no tool without its id` | pass |
| C30 | `run unit / ✓ ferramentas sends a page view on each route` | pass |
| C30 | `run e2e / ✓ medicao a new page sends a new page view` | pass |
| C31 | `run unit / ✓ cliques a click on a clinic whatsapp link tracks whatsapp_click with the path` | pass |
| C31 | `run unit / ✓ cliques the share on whatsapp link is not a contact` | pass |
| C31 | `run e2e / ✓ medicao whatsapp and phone clicks reach the tools` | pass |
| C32 | `run unit / ✓ cliques a click on a phone link tracks phone_click with the path and the line` | pass |
| C32 | `run e2e / ✓ medicao whatsapp and phone clicks reach the tools` | pass |
| C33 | `run unit / ✓ fluxo a booking tracks booking_completed and form_submitted with the path type model and utms` | pass |
| C33 | `run unit / ✓ cartao landing a booking tracks booking_completed and form_submitted` | pass |
| C33 | `run e2e / ✓ medicao a booking with utm source sends the conversion with its parameters` | pass |
| C34 | `run unit / ✓ lead form a lead tracks hearing_aid_lead and form_submitted with the path model and utms` | pass |
| C34 | `run e2e / ✓ medicao a lead sends the conversion with its parameters` | pass |
| C35 | `run unit / ✓ track sends the event to ga4 with the same name and parameters when statistics is accepted` | pass |
| C36 | `run unit / ✓ track maps the events to meta contact schedule lead and formsubmitted` | pass |
| C36 | `run unit / ✓ track sends a google ads conversion only when the event has a label` | pass |
| C37 | `run unit / ✓ fluxo a failed booking tracks nothing` | pass |
| C37 | `run unit / ✓ lead form a failed lead tracks nothing` | pass |
| C38 | `run unit / ✓ track strips name phone email and whatsapp from the parameters` | pass |
| C38 | `run e2e / ✓ medicao no request carries the name phone or email typed in the forms` | pass |
| C39 | `run unit / ✓ consentimento with storage blocked there is no choice and no error` | pass |
| C40 | `run unit / ✓ ferramentas ignores a script that fails to load` | pass |
| C40 | `run e2e / ✓ medicao a blocked tool script leaves the page working` | pass |
| C41 | `run unit / ✓ sitemap lists only the fixed pages when the database fails` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run e2e` - exit 0

```
  ✓  23 [chromium] › e2e/schema.spec.ts:26:7 › schema › home and a clinica carry the medical business with the settings data (652ms)
  ✓  21 [chromium] › e2e/medicao.spec.ts:331:7 › medicao › no request carries the name phone or email typed in the forms (1.8s)
  ✓  24 [chromium] › e2e/schema.spec.ts:57:7 › schema › a clinica carries the founder person (437ms)
  ✓  25 [chromium] › e2e/schema.spec.ts:69:7 › schema › duvidas carries every question and answer shown on the page (502ms)
  ✓  27 [chromium] › e2e/seo.spec.ts:130:7 › seo › pages without metadata before use the titles and descriptions of the spec (2.5s)
  ✓  26 [chromium] › e2e/seo.spec.ts:114:7 › seo › every public page has a unique title and description (5.6s)
  ✓  28 [chromium] › e2e/seo.spec.ts:140:7 › seo › every public page has an absolute canonical without the query (5.3s)
  ✓  30 [chromium] › e2e/seo.spec.ts:169:7 › seo › an article with a cover shares the cover and one without shares the default image (690ms)
  ✓  29 [chromium] › e2e/seo.spec.ts:150:7 › seo › every public page has the open graph and twitter tags (6.1s)
  ✓  32 [chromium] › e2e/seo.spec.ts:215:7 › seo › landings booking links the design system and the not found page are noindex (1.4s)
  ✓  33 [chromium] › e2e/seo.spec.ts:235:7 › seo › the default share image is a 1200 by 630 png (478ms)
  ✓  31 [chromium] › e2e/seo.spec.ts:208:7 › seo › every public page has a single h1 (4.9s)
  ✓  34 [chromium] › e2e/seo.spec.ts:248:7 › seo › the tab icon is 32 px and the apple icon is 180 px (612ms)

  34 passed (40.9s)
```

`Run unit` - exit 0

```
 ✓ src/lib/consent/consentimento.test.ts > consentimento > reads a choice younger than 12 months 1ms
 ✓ src/lib/consent/consentimento.test.ts > consentimento > treats a choice of 12 months or more as no choice 1ms
 ✓ src/lib/consent/consentimento.test.ts > consentimento > with storage blocked there is no choice and no error 2ms
 ✓ src/components/site/com-settings.test.ts > opening hours line > shows the hours from settings, or the marker while they are empty 2ms

 Test Files  46 passed (46)
      Tests  166 passed (166)
   Start at  00:33:42
   Duration  15.48s (environment 53%, tests 24%, setup 16%, import 5%, transform 2%)

Environment  jsdom was created 46 times · 21.44s total, 53% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
```
