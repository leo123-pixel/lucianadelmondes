# e01-design-system proofs

**HEAD**: e5b45d4
**Tree**: clean
**Shell**: /bin/sh
**Result**: 43 pass, 2 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ tokens theme defines exactly the seven brand colors` | pass |
| C2 | `run unit / ✓ fonts loads only the listed weights` | pass |
| C3 | `run e2e / ✓ rendered headings use Cinzel uppercase weight 400` | pass |
| C4 | `run e2e / ✓ rendered body text is at least 18px` | pass |
| C5 | `run e2e / ✓ rendered no ouro text on a light surface` | pass |
| C6 | `run unit / ✓ assinatura renders Italianno with data-assinatura` | pass |
| C7 | `run e2e / ✓ rendered assinatura appears at most once per page` | pass |
| C8 | `browser captures/home-desktop.running.png` | **not judged** (screens.md) |
| C9 | `browser captures/home-mobile.running.png` | **not judged** (screens.md) |
| C10 | `run unit / ✓ button renders primary outline and link variants` | pass |
| C11 | `run e2e / ✓ rendered every button and link is at least 44px` | pass |
| C12 | `run e2e / ✓ rendered focus ring is visible with 3 to 1 contrast` | pass |
| C13 | `run unit / ✓ header lists the menu in the capture order` | pass |
| C14 | `run unit / ✓ mobile menu traps focus and closes on Escape` | pass |
| C15 | `run unit / ✓ footer shows the CFFa identification line` | pass |
| C16 | `run unit / ✓ footer appends the CRFa only when show_crfa is on` | pass |
| C17 | `run unit / ✓ footer appends Especialista em Audiologia only when the flag is on` | pass |
| C18 | `run unit / ✓ footer renders the Beltone block apart from the logo` | pass |
| C19 | `run e2e / ✓ rendered no page contains Dra` | pass |
| C20 | `run unit / ✓ whatsapp button opens wa.me with the page message` | pass |
| C21 | `run unit / ✓ whatsapp button tracks whatsapp_click with the path` | pass |
| C22 | `run unit / ✓ audiograma renders the seven frequencies and the caption` | pass |
| C23 | `run unit / ✓ audiograma exposes a text description` | pass |
| C24 | `run unit / ✓ card modelo props have no price field` | pass |
| C25 | `run unit / ✓ card modelo links to the model page` | pass |
| C26 | `run unit / ✓ selo beltone renders the placeholder while the artwork is missing` | pass |
| C27 | `run unit / ✓ faixa de queixas shows the six complaints` | pass |
| C28 | `run e2e / ✓ rendered faixa pauses on hover and focus` | pass |
| C29 | `run e2e / ✓ rendered reduced motion runs no animation` | pass |
| C30 | `run unit / ✓ motion reveal styles only inside the supports block` | pass |
| C31 | `run e2e / ✓ rendered reveal uses the view timeline` | pass |
| C32 | `run unit / ✓ motion defines the four keyframes` | pass |
| C33 | `run unit / ✓ font size toggle sets 112.5 percent` | pass |
| C34 | `run unit / ✓ font size toggle returns to 100 percent` | pass |
| C35 | `run e2e / ✓ rendered font scale is applied before first paint after reload` | pass |
| C36 | `run unit / ✓ forbidden terms finds every listed term` | pass |
| C37 | `run unit / ✓ forbidden terms ignores case and accents` | pass |
| C38 | `run unit / ✓ forbidden terms skips allowed phrases` | pass |
| C39 | `run unit / ✓ forbidden terms returns empty for clean text` | pass |
| C40 | `run unit / ✓ settings falls back to site content when the database fails` | pass |
| C41 | `run e2e / ✓ rendered header and whatsapp work without javascript` | pass |
| C42 | `run e2e / ✓ rendered no horizontal overflow at 320px` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
 ✓ src/content/site.test.ts > site content > holds the PRD data with the CFFa flags off 3ms
 ✓ src/lib/design-system.test.ts > design-system flag > is off in production unless the flag is set 1ms
 ✓ src/lib/design-system.test.ts > design-system flag > is on in development unless the flag turns it off 0ms
 ✓ src/lib/analytics/track.test.ts > track > pushes the event and its params to the dataLayer 2ms

 Test Files  28 passed (28)
      Tests  44 passed (44)
   Start at  21:01:07
   Duration  7.57s (environment 41%, tests 35%, setup 16%, import 6%, transform 1%)

Environment  jsdom was created 28 times · 8.02s total, 41% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
```

`Run e2e` - exit 0

```
  ✓   6 [chromium] › e2e/rendered.spec.ts:59:7 › rendered › headings use Cinzel uppercase weight 400 (510ms)
  ✓   8 [chromium] › e2e/rendered.spec.ts:105:7 › rendered › no ouro text on a light surface (388ms)
  ✓   9 [chromium] › e2e/rendered.spec.ts:126:7 › rendered › assinatura appears at most once per page (467ms)
  ✓  10 [chromium] › e2e/rendered.spec.ts:143:7 › rendered › every button and link is at least 44px (500ms)
  ✓  11 [chromium] › e2e/rendered.spec.ts:164:7 › rendered › focus ring is visible with 3 to 1 contrast (527ms)
  ✓  12 [chromium] › e2e/rendered.spec.ts:197:7 › rendered › no page contains Dra (389ms)
  ✓  13 [chromium] › e2e/rendered.spec.ts:207:7 › rendered › faixa pauses on hover and focus (502ms)
  ✓  14 [chromium] › e2e/rendered.spec.ts:232:7 › rendered › reduced motion runs no animation (576ms)
  ✓  15 [chromium] › e2e/rendered.spec.ts:258:7 › rendered › reveal uses the view timeline (405ms)
  ✓  16 [chromium] › e2e/rendered.spec.ts:279:7 › rendered › font scale is applied before first paint after reload (507ms)
  ✓  17 [chromium] › e2e/rendered.spec.ts:309:7 › rendered › header and whatsapp work without javascript (567ms)
  ✓  18 [chromium] › e2e/rendered.spec.ts:337:7 › rendered › no horizontal overflow at 320px (275ms)
  ✓  19 [chromium] › e2e/smoke.spec.ts:4:7 › smoke › home answers 200 on the production build (155ms)

  19 passed (8.8s)
```
