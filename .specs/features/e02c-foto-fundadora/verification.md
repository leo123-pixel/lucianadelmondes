# E2c Foto da fundadora verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 12dfed3
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `clinica.spec.ts` `a clinica shows the photo of Luciana in the frame of the capture` | yes - finds the image by its exact alt inside `[data-clinica-foto]`, asserts the `src` and that the file loaded with `naturalWidth` 800, and that no "[Foto:" is left (only inside `main`, where the placeholder was) |
| C2 | `clinica.spec.ts` `a clinica photo fills the frame and loads first` | no - compares the `img` element's box with the frame's, not the drawn picture; with `object-contain` the picture leaves bands on both sides and the test passes (tried at HEAD) |
| C3 | `clinica.spec.ts` `a clinica photo fills the frame and loads first` | yes - at 1440 and 390 px asserts no `loading="lazy"`, `width` 800 and `height` 1199 on the image |
| C4 | `fundadora.test.tsx` `founder on the home shows no photo`; `fundadora.test.tsx` `founder keeps the 24 the quote the signature the bio and the button`; `clinica.spec.ts` `home founder section shows no photo` | yes - the e2e counts every `img` in the Home founder section (0) and the unit asserts the exact "24", label, quote, signature, bio and the button's `href`; `fundadora.tsx` is byte-identical to its state before E2c (`760e7af~1`). The unit "no photo" test alone is looser (see findings) |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Major: C2 passes when the photo does not cover the frame | Throwaway mutation at HEAD: `object-cover` to `object-contain` in `src/app/(site)/a-clinica/page.tsx`; the three photo tests passed. The file is 800 x 1199 (0.667) and the frame 624 : 780 (0.8), so `contain` leaves side bands of the `bg-grafite` background. The test measures only the `img` box, which `inset-0 h-full w-full` makes equal to the frame whatever `object-fit` is | Assert the drawn picture covers the frame: `getComputedStyle(img).objectFit` is `cover` (and `objectPosition` `50% 40%`, the confirmed "Recorte" row), or sample rendered pixels at the frame's left and right edges against the frame background | 8459c8f |
| Minor: the unit "no photo" test passes with a decorative photo in the Home founder section | Throwaway mutation at HEAD: added `<img src="/img/fundadora/luciana-aparelho.webp" alt="" />` above the "24" in `fundadora.tsx`; `founder on the home shows no photo` passed, because `queryByRole("img")` skips `alt=""` (role presentation). The e2e `home founder section shows no photo` counts `img` elements and would catch it; neither catches a photo set as CSS `background-image` | Assert `container.querySelector("img, picture, svg image")` is null in the unit test, or rely on the e2e and drop the claim from the unit | 8459c8f |
| Minor: C1's "nenhum aviso [Foto:" is asserted only inside `main`, not on the page | `clinica.spec.ts` `await expect(page.locator("main")).not.toContainText("[Foto:")`; AC 1 says "nenhum aviso \"[Foto:\" na página". At HEAD the body holds none (checked with `document.body.innerText`) | Assert on `body`, or record that the criterion means `main` | 8459c8f |
| Pre-existing: `/a-clinica` scrolls sideways at 1024 px | Own example: `scrollWidth` 1047 at a 1024 px viewport, at HEAD and with the page at `ee6c40e`; the `lg:grid-cols-[39rem_1fr]` frame is 624 px from 1024 px. Not a 1440 or 390 width, so outside AC 2 | Record as a separate task (for example make the `lg` column `minmax(0,39rem)`), not in this feature | fora desta funcionalidade: proposta como tarefa separada ao usuário |

Own examples that held at HEAD: at 320, 767, 768, 1023, 1024 and 1920 px the frame keeps 624 : 780 (0.8000), the image box covers the frame to within the 1 px border, the file loads (`naturalWidth` 800) and computed `object-fit` is `cover` with `object-position` `50% 40%`; no horizontal scroll at any of these widths except 1024 (pre-existing, above). `clinica.spec.ts` (7 tests) and `fundadora.test.tsx` (2 tests) passed at HEAD. `proofs.md` in the tree is from fcdd04c with the old checks; it is to be rerun at HEAD.
