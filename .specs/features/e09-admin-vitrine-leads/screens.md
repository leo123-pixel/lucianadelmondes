# E9 Admin: vitrine e leads screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 1

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/admin-vitrine-e-leads.running.png` | `captures/admin-vitrine-e-leads.png` | diverges | 3 rows differ |
| `captures/admin-leads.running.png` | `captures/admin-vitrine-e-leads.png` | diverges | 1 row differs |

Pictures taken by the verifier: app on port 3100, Chromium window 1440 x 1000 at 1x, staff account and
three leads made for the pictures (deleted after). `/admin/vitrine` listed only the 8 seed models, all
active; `/admin/leads` listed only the three leads. The one capture is built as two pages (approved
difference, AD-048), so each inventory covers its own part of it. Names and dates follow the test data.

### `captures/admin-vitrine-e-leads.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| page arrangement: graphite side menu on the left, 249 px wide; top row; the models card below it at full content width | same | |
| side menu head: image beside "Painel" | same | official logo beside "PAINEL" in Cinzel caps, the E7 drawing (approved difference) |
| side menu items: icon and label, "Vitrine" current in gold on a dark-gold rounded fill | same | Agenda, Vitrine and Leads only (approved difference); Vitrine current. Note: labels at 18 px, ear icon as in E7 |
| account block at the bottom: divider, round avatar with "L", name, "Sair" below it | same | Note: larger text, as in E7 |
| eyebrow "VITRINE BELTONE" in bronze spaced caps | same | |
| page title in large serif: "Aparelhos e leads" | same | "Vitrine" (approved difference) |
| button "+ NOVO MODELO", gold pill in the top row | same | last on the right because the CSV button is out. Note: 182 px wide against 170 px, 5 px lower |
| button "Exportar leads (CSV)" | same | absent (approved difference) |
| models card: light, large rounded corners, thin border | same | Note: off-white fill against white, border slightly darker |
| card heading "MODELOS NA VITRINE" in Cinzel, left | same | Note: uniform caps where the capture has small caps (brand rule) |
| card notice: "Sem campo de preço. Termos como "grátis", "promoção" e "R$" são bloqueados ao salvar.", one line, ending at the right edge of the card's padding | differs | same copy, but on two lines, left-aligned from x 780 in a narrow block, with an empty strip on its right (first line ends at x 1306; the capture's ends at x 1372), and the card head grows to 90 px from 71 px. The approved difference is the 18 px size only; at that size the sentence is about 700 px and there are about 830 px free beside the heading |
| line under the card head, across the card | same | |
| column heads "MODELO", "RÓTULO", "STATUS", "HOME" and an unlabelled last column, in spaced caps | same | |
| rows separated by thin lines, 73 px each | same | 8 seed models in catalogue order, against 5 examples |
| model cell: 44 px rounded square, name on its right | same | the model's photo in the square, against the capture's dark placeholder (spec, VL-01 AC 2) |
| label cell: plain text ("Lançamento", "Discreto", "Essencial"...) | same | Note: 18 px |
| badge "Ativo": filled pill, no border | same | light gold fill (approved difference). Note: larger, 18 px text |
| badge "Oculto": grey filled pill | same | not in this state: every seed model is active. Not judged in this picture |
| badge "Destaque": filled pill in light cream, no border, bronze text | differs | outlined pill: thin bronze border, no fill, dark text. The approved difference changes the badge colours, not a filled badge into an outlined one |
| "Destaque" only on Envision, Serene and Rely; the cell empty on the others | same | |
| link "Editar": bronze text at the end of each row, no underline | differs | bronze text with a line under it |
| leads card under the models card | same | on its own page, `/admin/leads` (approved difference) |
| render: nothing overlapping, cut off or outside the window | same | the whole page fits in 1440 x 1000 |

### `captures/admin-leads.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| page arrangement: graphite side menu on the left, 249 px wide; top row; the leads card below it at full content width | same | |
| side menu head: image beside "Painel" | same | official logo beside "PAINEL" in Cinzel caps, the E7 drawing (approved difference) |
| side menu items: icon and label, current item in gold on a dark-gold rounded fill | same | Agenda, Vitrine and Leads only, with Leads current on its own page (approved differences) |
| account block at the bottom: divider, round avatar with "L", name, "Sair" below it | same | Note: larger text, as in E7 |
| eyebrow "VITRINE BELTONE" in bronze spaced caps | same | |
| page title in large serif: "Aparelhos e leads" | same | "Leads" (approved difference) |
| buttons "+ Novo modelo" and "Exportar leads (CSV)" in the top row | same | none: the first is on the Vitrine page, the second is out (approved differences) |
| models card | same | on its own page, `/admin/vitrine` (approved difference) |
| leads card: light, large rounded corners, thin border | same | Note: off-white fill against white, border slightly darker |
| card heading "LEADS DE APARELHO" in Cinzel, left | same | Note: uniform caps where the capture has small caps (brand rule) |
| "3 NOVOS ESTA SEMANA" in bronze spaced caps, right | same | |
| line under the card head, across the card | same | |
| column heads "NOME", "WHATSAPP", "MODELO", "ORIGEM", "STATUS" in spaced caps | same | "DATA" added between "ORIGEM" and "STATUS", and an unlabelled last column for the button (approved difference) |
| rows separated by thin lines | same | Note: 83 to 87 px high against 51 px, from the button and the date on two lines |
| name cell: "Maria S.", "João P.", "Ana R." | same | |
| WhatsApp cell: "(67) 9····-1234", "-5678", "-9012" | same | Note: dots and hyphen sit close together, so the hyphen is hard to tell at 1x |
| model cell: "Beltone Serene", "Beltone Envision", "Beltone Rely" | same | |
| origin cell: "Instagram", "Google", "Landing aparelhos" | same | Note: "Landing aparelhos" wraps to a second line in the column narrowed by the two approved additions; nothing is cut off |
| date cell | same | not in the capture; date with the hour under it (approved difference) |
| badge "Novo": filled pill on one line, no border | same | light gold fill (approved difference on colour) |
| badge "Em contato": filled pill on one line, no border | same | grey fill (approved difference on colour) |
| badge "Avaliação agendada": filled pill on one line, no border | differs | the text breaks after "Avaliação", and the badge becomes a two-line rounded block, 122 x 58 px, with the text left-aligned and empty space on its right, unlike the one-line pills above it |
| button "WHATSAPP" on each row | same | not in the capture; white pill with a thin border (approved difference), the same outlined button the capture draws in its top row |
| render: nothing overlapping, cut off or outside the window | same | |
