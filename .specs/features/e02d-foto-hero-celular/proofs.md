# e02d-foto-hero-celular proofs

**HEAD**: 8bfc0e0
**Tree**: clean
**Shell**: /bin/sh
**Result**: 7 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ mobile hero shows the photo of Luciana` | pass |
| C2 | `run e2e / ✓ mobile hero photo fills the arch` | pass |
| C3 | `run e2e / ✓ mobile hero photo is not downloaded on desktop` | pass |
| C3 | `run e2e / ✓ mobile hero arch always has the photo with a larger browser font` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run e2e` - exit 0

```
Running 5 tests using 2 workers

  ✓  1 [chromium] › e2e/home.spec.ts:178:7 › home › mobile hero shows the photo of Luciana (517ms)
  ✓  2 [chromium] › e2e/home.spec.ts:163:7 › home › mobile hero shows the photo and the 24 beltone ms strip only below 768px (531ms)
  ✓  4 [chromium] › e2e/home.spec.ts:226:7 › home › mobile hero arch always has the photo with a larger browser font (379ms)
  ✓  3 [chromium] › e2e/home.spec.ts:194:7 › home › mobile hero photo fills the arch (650ms)
  ✓  5 [chromium] › e2e/home.spec.ts:241:7 › home › mobile hero photo is not downloaded on desktop (444ms)

  5 passed (8.2s)
```
