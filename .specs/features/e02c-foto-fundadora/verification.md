# E2c Foto da fundadora na Home verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at ac993ad
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `fundadora.test.tsx` `founder shows the photo of Luciana with its alt text`; `home.spec.ts` `founder photo loads in the founder section` | yes - finds the image by its exact alt inside the section, asserts the `src` and that the file loaded with `naturalWidth` 800 |
| C6 | `home.spec.ts` `founder photo has no frame border or rounded corners and fades into the background` | no - looks only at the `img` and `[data-founder-foto]`, and the mask assertion is `toMatch(/gradient/)`; a rounded gold border on a wrapper and a flat `linear-gradient(black,black)` mask pass (tried at HEAD) |
| C2 | `home.spec.ts` `founder photo sits in the left column above the 24 on desktop` | yes - at 1440 px the photo ends left of the quote, above the "24", and starts in the left half |
| C3 | `home.spec.ts` `founder photo comes before the 24 and the quote on mobile` | yes - at 390 px the photo ends above the "24", the "24" is above the quote, and `scrollWidth` stays within 390 |
| C4 | `fundadora.test.tsx` `founder keeps the 24 the quote the signature the bio and the button` | yes - exact text for the "24", the label, the whole quote and the bio, the signature, and the button's `href` |
| C5 | `fundadora.test.tsx` `founder photo declares its size and loads lazily` | yes - asserts `width` 800, `height` 1199 and `loading="lazy"` |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Major: C6 passes with a visible frame around the photo and with no fade at all | Throwaway mutation at HEAD: wrapped `[data-founder-foto]` in `<div className="rounded-3xl border-2 border-accent p-3">` and replaced the mask with `[mask-image:linear-gradient(black,black)]`; the C6 test passed. The loop checks two elements only and ignores `outline`, `box-shadow` (Tailwind `ring`) and `clip-path`; `/gradient/` matches any gradient | Check every ancestor up to the left column (the column's own `border-right` excepted) for border, radius, outline, box-shadow and `clip-path`; assert the mask has a `transparent` stop on each edge, or sample the rendered pixels at the photo's edges against the section's background | 0997360 |
| Minor: the 4 : 5 crop with `object-position: 50% 40%` does not apply at most widths | Own example: the image box measures 201.9 x 302.6 at 768 px, 325.8 x 488.3 at 1024 px and 280 x 419.6 at 320 px (2 : 3, the file's ratio); only at 767 px, where `max-w-[26rem]` caps it, is it 416 x 520 (4 : 5). The spec's confirmed "Recorte" row fixes 4 : 5; no check covers it | Make the box hold 4 : 5 (for example `min-h-0` or an explicit height on the flex item) and assert the ratio in the C2 and C3 tests, or record the change in the spec | 0997360 |
| Minor: on the phone the photo can grow to 26 rem, not the 22 rem the spec fixes | `fundadora.tsx` `max-w-[26rem]`; the spec's "Arranjo no celular" row says "até 22 rem"; at 767 px the photo is 416 px wide | Use `max-w-[22rem] md:max-w-[26rem]`, or record 26 rem in the spec | 0997360 |
| Minor: `proofs.md` was written on a dirty tree at ac993ad, not at HEAD | `proofs.md` header: `HEAD: ac993ad`, `Tree: dirty - ...lean_config.cpython-313.pyc`; HEAD is 20ce46d | Rerun `check_proofs.py` on a clean tree at the fixing commit | `check_proofs.py` rerun at the closing commit, clean tree |

Own examples that held: desktop arrangement at 768 and 1024 px (photo left of the quote and above the "24"), phone arrangement at 320 and 767 px (photo, then "24", then quote; `scrollWidth` equal to the viewport). The founder unit and e2e tests passed at HEAD.
