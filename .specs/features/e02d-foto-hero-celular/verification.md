# E2d Foto da Luciana no herói do celular verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 1f34b9d
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `e2e/home.spec.ts` `mobile hero shows the photo of Luciana` | yes - fails when the arch serves another file |
| C2 | `e2e/home.spec.ts` `mobile hero photo fills the arch` | yes - fails when the photo covers half of the arch |
| C3 | `e2e/home.spec.ts` `mobile hero photo is not downloaded on desktop` | yes - fails when the desktop source stops matching; runs only at the default font size (first finding) |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| With the browser's default font enlarged, the arch shows empty, with no photo, on windows of 768 px or more | `src/components/home/hero.tsx`: the `source` switches at `768px`, but `md:hidden` switches at `48rem`, which follows the browser's font size. Probe at HEAD: font 20 px, window 768 and 900 px, arch 711 x 772 and 839 x 911 visible with the 1 px GIF; font 24 px, 900 and 1100 px, the same. AC 3 asks for a hidden arch from 768 px | use `media="(min-width: 48rem)"` so both switch together, and test with an enlarged default font that a visible arch always has the photo | 62cd327 |
| The image declares a height that is not the file's | `hero.tsx` has `height={1199}`; the file and the approved spec are 800 x 1198. No visible effect, since CSS sets the size | `height={1198}` | 62cd327 |
| The approved immediate, high-priority loading and the clipping to the arch shape have no assertion | with `loading="lazy"` in place of `fetchPriority="high"` and `overflow-visible` in place of `overflow-hidden`, no test failed for either: C2 and C3 stayed green, and C1 failed only on the swapped file | assert `fetchPriority` is `high`, `loading` is not `lazy`, and the arch's `overflow` is `hidden` | 62cd327 |
