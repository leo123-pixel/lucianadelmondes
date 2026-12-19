# E7 Admin: acesso screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 1

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/admin-painel.running.png` | `captures/admin-painel.png` | matches | 0 rows differ; only the side menu binds (spec AU-06 AC1); type size, logo height and icon drawing noted on `same` rows |

Picture retaken by the verifier: production build on port 3100, Chromium window 1440 × 1182 at 1x,
account made with `pnpm admin:criar`, invite opened from Mailpit, password saved, landed on
`/admin/agenda` (as in the `**Walked:**` line). Page scroll width 1440, no horizontal scroll.

### `captures/admin-painel.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| side menu region: full-height graphite column on the left, 249 px wide, main area to its right | same | aside 0,0 → 249 × 1182, graphite `rgb(29,29,28)` |
| menu head: image at left (x 28, y 28) beside "PAINEL" in Cinzel | same | official Plenitude logo (approved difference) beside "PAINEL" in Cinzel caps. Note: logo 121 × 44 px versus the capture's 38 px broken-image box; the official logo's wide shape and 6 px extra height keep the head on one row with the same top edge and the same gap to the first item (y 100), so the arrangement holds. "PAINEL" is 18 px uniform caps where the capture draws ~15 px small caps; the approved difference names Cinzel caixa alta |
| menu items: only Agenda, Vitrine, Leads (approved difference), stacked from y 100 at a 54 px pitch, each 213 × 48 px, icon at x 35, label at x 68 | same | same positions, sizes and pitch as the capture's first three slots. Note: labels are 18 px where the capture draws ~15 px; spec AU-06 AC5 requires reading text ≥ 18 px, so this is a type-size note, not a change of drawing |
| current item: gold icon and label on a dark-gold rounded fill | same | Agenda in gold `rgb(214,169,76)` on a rounded dark-gold fill, `aria-current="page"` |
| other items: light grey icon and label, no fill | same | Vitrine and Leads light grey, no fill |
| icons: line icons, calendar for Agenda, ear for Vitrine, two people for Leads | same | same three motifs in the same outline style and 18 px box. Note: hand-drawn approximations; the Vitrine ear adds an inner whorl the capture's plain ear outline lacks, and the strokes differ by a pixel here and there |
| divider line above the bottom block, inset 18 px each side, at y ~1069 | same | thin line at the same place and inset |
| bottom block: round avatar with gold initial "L" at left (x 30, 40 px), name to its right at x 82, "Sair" below the name and indented to x ~98 | same | avatar 30,1102, 40 × 40 with gold "L"; name "Luciana Moldura" at x 82; "Sair" text at x ~98 (button box at x 82, 44 px tall, with its own padding), avatar centred between the two lines as in the capture. Note: name and "Sair" are 18 px against ~13–14 px in the capture (AU-06 AC5), and the indent of "Sair" under the name is the capture's own |
| main area: greeting, number cards, lists, chart, articles | same | only the `<h1>` "AGENDA" (approved difference; not binding) |
