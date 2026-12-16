# e01b-logo-oficial proofs

**HEAD**: 3da803c
**Tree**: clean
**Shell**: /bin/sh
**Result**: 17 pass, 2 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ logo shows the official logo image with its alt text and no text logotype` | pass |
| C1 | `run e2e / ✓ logo appears in the header the footer and the landing with no text logotype` | pass |
| C2 | `run e2e / ✓ logo is 56 px tall in the header and the landing from 1024 px` | pass |
| C2 | `run e2e / ✓ logo keeps 44 and 56 px in the header with the larger font` | pass |
| C3 | `run e2e / ✓ logo is 44 px tall in the header and the landing below 1024 px` | pass |
| C3 | `run e2e / ✓ logo keeps 44 and 56 px in the header with the larger font` | pass |
| C4 | `run unit / ✓ footer shows the footer variant of the logo` | pass |
| C4 | `run e2e / ✓ logo is 72 px tall in the footer` | **fail** |
| C5 | `run e2e / ✓ logo keeps the proportion of the file` | pass |
| C6 | `run unit / ✓ logo links home with the name Plenitude Centro Auditivo, início` | pass |
| C6 | `run e2e / ✓ logo links home with a 44 px target in the header and the footer` | pass |
| C7 | `run unit / ✓ logo shows no link on landings` | pass |
| C7 | `run unit / ✓ landing shell shows the logo without a link the phone and no menu` | pass |
| C7 | `run e2e / ✓ logo shows no link in the landing header` | pass |
| C8 | `run e2e / ✓ logo fits the alt text in its box when the image does not load` | pass |
| Run e2e | `pnpm exec playwright test --reporter=list` | **fail** - exit 1 |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
 ✓ src/components/site/phone-link.test.tsx > phone link > tracks phone_click with path and line 82ms
 ✓ src/components/site/com-settings.test.ts > opening hours line > shows the hours from settings, or the marker while they are empty 2ms

 Test Files  18 passed (18)
      Tests  40 passed (40)
   Start at  13:55:10
   Duration  6.24s (environment 61%, setup 18%, tests 14%, import 5%, transform 1%)

Environment  jsdom was created 18 times · 9.90s total, 61% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
Not implemented: navigation to another Document
Not implemented: navigation to another Document
```

`Run e2e` - exit 1

```
      82 |         await page.goto(path);
      83 |         const logo = rodape(page);
    > 84 |         await logo.scrollIntoViewIfNeeded();
         |                    ^
      85 |         expect((await caixa(logo)).height, `${path} ${largura}`).toBeCloseTo(72, 0);
      86 |       }
      87 |     }
        at /home/user/plenitude-centro-auditivo/e2e/logo.spec.ts:84:20

    Error Context: test-results/logo-logo-is-72-px-tall-in-the-footer-chromium/error-context.md

  1 failed
    [chromium] › e2e/logo.spec.ts:78:7 › logo › is 72 px tall in the footer ────────────────────────
  1 did not run
  188 passed (2.6m)
```
