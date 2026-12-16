# e01b-logo-oficial proofs

**HEAD**: e801d64
**Tree**: clean
**Shell**: /bin/sh
**Result**: 13 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ logo shows the official logo image with its alt text and no text logotype` | pass |
| C1 | `run e2e / ✓ logo appears in the header the footer and the landing with no text logotype` | pass |
| C2 | `run e2e / ✓ logo is 56 px tall in the header and the landing from 1024 px` | pass |
| C3 | `run e2e / ✓ logo is 44 px tall in the header and the landing below 1024 px` | pass |
| C4 | `run unit / ✓ footer shows the footer variant of the logo` | pass |
| C4 | `run e2e / ✓ logo is 72 px tall in the footer` | pass |
| C5 | `run e2e / ✓ logo keeps the proportion of the file` | pass |
| C6 | `run unit / ✓ logo links home with the name Plenitude Centro Auditivo, início` | pass |
| C6 | `run e2e / ✓ logo links home with a 44 px target in the header and the footer` | pass |
| C7 | `run unit / ✓ logo shows no link on landings` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
 ✓ src/components/site/audiograma.test.tsx > audiograma > exposes a text description 34ms
 ✓ src/components/site/com-settings.test.ts > opening hours line > shows the hours from settings, or the marker while they are empty 2ms

 Test Files  18 passed (18)
      Tests  40 passed (40)
   Start at  13:39:40
   Duration  5.92s (environment 62%, setup 18%, tests 12%, import 5%, transform 2%)

Environment  jsdom was created 18 times · 9.54s total, 62% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
Not implemented: navigation to another Document
Not implemented: navigation to another Document
```

`Run e2e` - exit 0

```
  ✓  175 [chromium] › e2e/servicos.spec.ts:130:7 › tampoes › tampoes shows the four uses (308ms)
  ✓  176 [chromium] › e2e/servicos.spec.ts:139:7 › tampoes › tampoes ends with whatsapp naming custom earplugs and the cta (334ms)
  ✓  177 [chromium] › e2e/servicos.spec.ts:152:7 › servicos › servicos lists the four services with avaliacao featured (398ms)
  ✓  178 [chromium] › e2e/smoke.spec.ts:4:7 › smoke › home answers 200 on the production build (341ms)
  ✓  180 [chromium] › e2e/vitrine.spec.ts:124:7 › vitrine › vitrine ends with the scheduling button (422ms)
  ✓  179 [chromium] › e2e/vitrine.spec.ts:67:7 › vitrine › vitrine shows one card per active model linking to its page (554ms)
  ✓  181 [chromium] › e2e/vitrine.spec.ts:133:7 › vitrine › vitrine hero keeps the beltone seal on the button line (486ms)
  ✓  183 [chromium] › e2e/vitrine.spec.ts:151:7 › vitrine › vitrine apps section links to apps e acessorios (376ms)
  ✓  182 [chromium] › e2e/vitrine.spec.ts:84:7 › vitrine › vitrine each chip filters the grid and marks itself current (1.1s)
  ✓  185 [chromium] › e2e/vitrine.spec.ts:104:7 › vitrine › vitrine todos shows every active model (603ms)
  ✓  186 [chromium] › e2e/vitrine.spec.ts:113:7 › vitrine › vitrine shows the indication notice under the grid (484ms)
  ✓  184 [chromium] › e2e/vitrine.spec.ts:163:9 › vitrine › without javascript › vitrine filters work without javascript (1.4s)
  ✓  187 [settings] › e2e/settings.spec.ts:6:7 › settings › footer shows the clinic data read from public_settings (419ms)

  187 passed (2.4m)
```
