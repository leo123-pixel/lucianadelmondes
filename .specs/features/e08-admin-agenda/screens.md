# E8 Admin: agenda screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 2

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/admin-agenda.running.png` | `captures/admin-agenda.png` | matches | the 1 row that differed in round 1, the "Salvar status" button, is now an approved difference (AD-047) |

Picture retaken by the verifier: production build on port 3100, Chromium window 1440 × 1000 at 1x,
staff account and three appointments made for the picture (deleted after), `/admin/agenda` opened and
the row of a "confirmado" appointment clicked in the list "A partir de hoje". Page scroll width 1440,
scroll height 1000. Names, dates and hours follow the test data. Round 2 retook the picture the same way
and judged only the row marked `differs`; the hours quoted in the other rows are from the round 1 picture.

### `captures/admin-agenda.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| page arrangement: graphite side menu 249 px wide on the left; top row; below it the main region with the dark panel on its right, tops aligned | same | list in place of the grid (approved difference), panel 343 px wide beside it, as in the capture. Note: content edges are 3 px further in |
| side menu head: image beside "Painel" | same | official logo beside "PAINEL", the E7 drawing (approved difference) |
| side menu items: icon and label, Agenda current in gold on a dark-gold rounded fill | same | Agenda, Vitrine, Leads only (approved difference); Agenda current, same fill, 54 px pitch. Note: labels at 18 px |
| side menu, account block at the bottom | same | not drawn in this capture; divider, avatar, name and "Sair" come with the E7 menu drawing (approved difference) |
| card "Disponibilidade": rounded, lighter fill, under the menu items, 213 px wide | same | same place in the order, directly under the last item. Note: fill slightly darker than the capture's |
| card heading "DISPONIBILIDADE" in gold spaced caps | same | |
| card lines: "Seg a sex · 08:00 às 18:00", "Intervalo 12:00 às 13:30", "Antecedência mínima 12 h", "Reagendar até 24 h antes" | same | same four sentences in the same order. Note: at 18 px (required by the spec) each wraps to a second line, where the capture keeps one line each; nothing is cut off |
| card link "Editar regras →" in gold, last in the card | same | Note: aligned with the lines above, where the capture indents it 16 px; arrow drawn as an icon |
| card "Sincronizado com Google Agenda" | same | absent (approved difference) |
| top row, left: page title in Cinzel, between "‹" and "›" | same | "AGENDA" in Cinzel caps, without arrows. The capture's title is the week range of the grid and its arrows, both part of the approved exchange of the grid for the list |
| top row: "Dia / Semana / Mês" | same | absent (approved difference) |
| top row, right: button "BLOQUEAR HORÁRIO", white pill with a thin border | same | same pill, now the last on the right because "+ Agendamento" is out. Note: letters slightly heavier and wider spaced |
| top row: button "+ Agendamento" | same | absent (approved difference) |
| week grid: day heads, hours, appointments, lunch hatch, current-time line | same | two filter pills (period, status) and the list of appointments (approved difference); chosen row marked by a gold bar on its left |
| legend and "Dados de exemplo." | same | absent (approved difference) |
| panel: graphite, rounded corners, on the right | same | Note: taller than the capture's, from the 18 px text and the extra button |
| panel heading "ATENDIMENTO SELECIONADO" in gold spaced caps | same | |
| panel name in large white serif | same | "Maria Alves". Note: heavier weight than the capture's; full name, as the spec asks for the name |
| panel line "Avaliação auditiva · Presencial" under the name | same | |
| panel lines: one divider above and one below the three data rows | same | |
| row "Quando": label left, "Ter 14/10 · 10:00" right | same | "Qua 23/12 · 02:54", same format |
| row "WhatsApp": label left, "(67) 9 ····-····" right | same | same mask. Note: dots and hyphen sit closer together, so the hyphen is hard to tell at 1x |
| row "Status": label left, "Confirmado" in gold right | same | |
| label "ALTERAR STATUS" in spaced caps above the field | same | Note: brighter white than the capture's |
| status select, full width, rounded, "Confirmado", arrow on the right | same | Note: fill darker than the panel, where the capture's is lighter than it; 52 px tall against 46 px |
| controls between the select and the "WhatsApp" button: none | same | an outlined pill button "SALVAR STATUS" on its own row under the select (approved difference, AD-047); "WhatsApp" sits one row lower because of it |
| button "WHATSAPP", gold pill on the left | same | Note: 150 × 54 px against 135 × 46 px |
| button "Reagendar" | same | absent (approved difference) |
| closing sentence "Sem dados clínicos no sistema. Lembrete por e-mail enviado 24 h antes." | same | same copy, last in the panel. Note: three lines at 18 px against two smaller ones |
