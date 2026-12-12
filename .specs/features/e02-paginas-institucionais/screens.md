# E2 Páginas institucionais screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 2

Pictures: taken by this sub-agent on 2026-12-10 from `pnpm build` + `ENABLE_DESIGN_SYSTEM=1 pnpm start --port 3100`, Chromium via Playwright, full page, deviceScaleFactor 1, `reducedMotion: "reduce"`, after `document.fonts.ready`; 1440 × 900 for the desktop captures, 390 × 844 for home-mobile. The local database answered without the E4 tables (`PGRST205`), so settings, catalogue, testimonials and posts all took their fallbacks: no testimonial, no blog, the three placeholder models. That is the state the `**Walked:**` line describes.

Round 2: a fresh sub-agent retook the four pictures with a `differs` row on 2026-12-10 the same way (`pnpm build` + `ENABLE_DESIGN_SYSTEM=1 pnpm start --port 3100`, Chromium via Playwright, full page, deviceScaleFactor 1, `reducedMotion: "reduce"`, scrolled to the bottom and back before the shot) and opened only the `differs` rows; rows already `same` stay as round 1 left them. `a-clinica` was not retaken.

Retaken again in round 2, all five, in a window of the source capture's exact pixel size (1440 × 4185, 1440 × 9355, 390 × 6136, 1440 × 1877, 1440 × 3763), `fullPage: false`, deviceScaleFactor 1, `reducedMotion: "reduce"`, after scrolling to the bottom and back; each file has its capture's size, a page longer than its capture is cut by the window, and every marked row was checked again on these pictures.

The source captures draw several images that did not load (an empty frame with a broken-image icon). Where `## Differences from the source` covers them (the logo, AD-019) or the product draws the labelled photo placeholder in the same frame, the row is `same`. Where the picture draws nothing in that place, the row is `differs`, with that caveat.

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/home-desktop.running.png` | `captures/home-desktop.png` | matches | 0 rows differ (round 2: 4 rows reopened, all same) |
| `captures/home-mobile.running.png` | `captures/home-mobile.png` | diverges | 4 rows differ: founder, FAQ, final call and footer fall below the capture-size window (round 2 had reopened 10 rows, all same on the full-page shot) |
| `captures/a-clinica.running.png` | `captures/a-clinica.png` | diverges | 1 row differs: the footer is cut by the capture-size window |
| `captures/servico-avaliacao-auditiva.running.png` | `captures/servico-avaliacao-auditiva.png` | diverges | 2 rows differ: final call and footer cut by the capture-size window (round 2 had reopened 1 row, same) |
| `captures/landing-avaliacao.running.png` | `captures/landing-avaliacao.png` | matches | 0 rows differ (round 2: 1 row reopened, same) |

### `captures/home-desktop.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: logo left, nav A clínica, Serviços, Aparelhos auditivos, Dúvidas, Blog, Contato centred, gold pill "Agendar avaliação" right, hairline under it | same | text logo (AD-019) and the "A+" button before the pill (AD-018) |
| hero (dark): rule + eyebrow "Centro auditivo · Campo Grande, MS", H1 "Ouvir bem é voltar ao que / importa" with "importa" in gold, lead with "A sua história" in gold italic, gold pill "Agende sua avaliação auditiva →" and outline "Conversar no WhatsApp", hairline under the buttons | same | titles in full caps (AD-020). Note: the source's two faint 1 px guide lines (vertical at x 600 from the header to y 999, horizontal at y 994) are not drawn; they cross section borders and stop at the first viewport, so they read as a capture guide, not a page element |
| marquee band of italic complaint quotes separated by dots, under a hairline | same | |
| complaint section header: eyebrow "Você se identifica?", H1 "Pedir para repetir não é falta de atenção. Costuma ser audição." left, side paragraph "A perda auditiva é gradual e silenciosa..." right, aligned to the title's bottom | same | |
| complaint cards: 4 per row then 2, white cards with gold number and sentence right under the number | same | round 2: the sentence sits right under the number in all six cards; the two-line cards 02, 03 and 04 leave their spare height below the text |
| sixth complaint card dark, "Preciso olhar os lábios para entender.", gold link "Vamos entender juntos →" | same | |
| services section (dark): eyebrow "Como cuidamos da sua audição", H1 in three lines, short gold rule | same | |
| featured card "Avaliação auditiva": gold border, badge "Em destaque", "01" top right, title, text, gold link "Saiba como funciona →", an image frame over the right part of the card (from the badge row down to the card's bottom edge) | same | round 2: a framed image area from the badge row down to the card's bottom edge over the right part of the card (from x 289, as in the capture), holding the labelled placeholder "[Foto do ensaio: cabine de audiometria]" at its lower right where the capture's image did not load |
| cards 02 "Aparelho auditivo" and 03 "Tampões sob medida": number, title, text, gold arrow | same | |
| "Como funciona a avaliação": eyebrow, bronze H1 "Cerca de 40 minutos para sair sabendo o que está acontecendo", four steps I to IV between hairlines with label and text, step I "Começamos pela sua história" | same | "Começamos" (AD-011) |
| audiogram card right: "Audiograma" / "Via aérea", grid with shaded top band, curve with six hollow dots, axis 250 to 8k Hz, caption "Ilustrativo · cada audiograma é lido junto com a sua história" | same | |
| Beltone section (dark): eyebrow "Representante oficial Beltone", H1 left with rule, chip "[Selo oficial Beltone]" and paragraph right | same | |
| three model cards Envision, Serene, Rely: photo placeholder with caption, gold tag, name, text, "Quero conhecer →" | same | |
| buttons "Ver todos os aparelhos" (gold) and "Agende sua avaliação auditiva" (outline) | same | |
| founder section: "24" large in gold, lining figures, label "Anos de experiência da fundadora" under it; vertical divider; italic quote, "Luciana" in Italianno, bio, outline "Conheça a clínica" | same | round 2: "24" in lining figures, clear of the label under it. Bio without "palestrante em empresas" is AD-024. Note: the figures are about a tenth shorter than the capture's (about 157 px against 175 px), and the source's faint top border on the left half is not drawn |
| testimonials section "Quem já passou por aqui" | same | absent: no authorized testimonial (approved difference, PG-02 AC9) |
| blog section "Para entender a sua audição" | same | absent: no published post (approved difference, PG-02 AC11) |
| FAQ (dark): eyebrow "Dúvidas frequentes", H1 "Antes de agendar", five questions, the first open with "×" and its answer, the rest with "+" | same | |
| final call: an emblem image centred above the title, "Escuta precisa.", subtitle, gold "Agende sua avaliação auditiva", outline "(67) 99127-2015", gold arc on the right | same | round 2: a framed placeholder labelled "[Emblema]" centred above "Escuta precisa.", where the capture's emblem did not load. Note: the frame is 60 px square, the capture's 120 px |
| footer: logo and tagline, Navegação, Atendimento, Redes columns, gold hairline, identification line left, "Política de privacidade · © 2026" right | same | text logo (AD-019) |
| floating WhatsApp button bottom right | same | |

### `captures/home-mobile.running.png`

Applied: AD-024 (same content as desktop at every width: six complaints, desktop texts, testimonials and blog when there is data, in the mobile arrangement), AD-018, AD-019, AD-020.

| Element | Result | Picture draws |
| --- | --- | --- |
| header: logo left, round menu button right | same | text logo (AD-019), "A+" before the menu button (AD-018) |
| hero: eyebrow, H1 "Ouvir bem é / voltar ao que / importa", lead with "A sua história" gold italic | same | desktop eyebrow "Centro auditivo · Campo Grande, MS" (AD-024), "MS" wraps to a second line |
| arch-topped photo panel with gold arc and caption "[Foto do ensaio: fachada ou recepção da Plenitude]" | same | Note: the capture also draws an unloaded image frame inside the arch; the picture shows the labelled placeholder only, which is the pending photo |
| full-width gold "Agende sua avaliação" and outline "Conversar no WhatsApp", stacked | same | |
| stats row under a hairline: "24 / Anos de atuação", "Beltone / Representante oficial", "MS / Campo Grande" | same | |
| marquee band | same | |
| complaint header: eyebrow, H1 | same | plus the desktop side paragraph (AD-024) |
| complaint cards stacked full width, number left and sentence right | same | six cards (AD-024) |
| last complaint card dark | same | round 2: the dark sixth card carries the gold "Vamos entender juntos →" link (AD-024) |
| services header: eyebrow, H1, no rule under it | same | round 2: no rule; the H1 runs straight into the featured card. Desktop title text is AD-024 |
| featured card "Avaliação auditiva": badge, title, text, link, image frame over its right part | same | round 2: a framed image area over the right part of the card, from the badge row to the bottom edge, as the capture's unloaded frame; no caption shows in it at this width, as in the capture. Desktop text is AD-024 |
| "Aparelho auditivo →" and "Tampões sob medida →" as compact one-line rows | same | |
| "Como funciona" order: eyebrow and H1 first, then the audiogram card, then steps I to IV | same | round 2: eyebrow and H1 first, then the audiogram card, then steps I to IV. The card's labels, axis and caption are desktop content (AD-024) |
| steps I to IV between hairlines | same | desktop texts (AD-024) |
| Beltone header: eyebrow, H1, no rule, no chip | same | round 2: no rule under the H1. The chip "[Selo oficial Beltone]" is desktop content (AD-024) |
| model cards in a row with horizontal scroll, next card peeking | same | full desktop card content (AD-024) |
| disclaimer paragraph after the model row | same | round 2: the paragraph comes after the model row, above the buttons |
| one outline full-width button "Ver todos os aparelhos" | same | round 2: "Ver todos os aparelhos" is an outline full-width button, followed by an outline "Agende sua avaliação" (that second button is desktop content, AD-024) |
| founder: "24" large in lining figures, label under it, quote, "Luciana" in Italianno, outline "Conheça a clínica" | differs | not in the picture: the founder section starts at 6105 px and the capture-size window ends at 6136 px, so only its empty top 31 px are drawn (window ends at 6136 px, the page at 8899 px (the longer mobile page is AD-024 content)). On the round 2 full-page shot it drew "24" large in lining figures, clear of the label |
| FAQ: H1 "Antes de agendar", questions between hairlines, first open with a "−" mark, others "+" | differs | not in the picture: the FAQ (6923 to 7816 px) is below the capture-size window (window ends at 6136 px, the page at 8899 px (the longer mobile page is AD-024 content)). On the round 2 full-page shot the open question was marked "−" |
| final call: emblem image above the title, "Escuta precisa.", gold "Agende sua avaliação", gold arc | differs | not in the picture: the final call (7816 to 8370 px) is below the capture-size window (window ends at 6136 px, the page at 8899 px (the longer mobile page is AD-024 content)). On the round 2 full-page shot it drew the "[Emblema]" placeholder and the gold arc |
| footer: logo, WhatsApp, e-mail, Instagram, hairline, identification line with "Política de privacidade" | differs | not in the picture: the footer (8370 to 8899 px) is below the capture-size window (window ends at 6136 px, the page at 8899 px (the longer mobile page is AD-024 content)). Round 1 had it same: text logo (AD-019), plus "Representante oficial Beltone" (AD-024) |
| testimonials and blog | same | absent in both: no data (AD-024) |
| floating WhatsApp button | same | fixed, so the full-page picture shows it over the hero caption |

### `captures/a-clinica.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header with "A clínica" active (gold, underlined) | same | text logo, "A+" (AD-019, AD-018) |
| hero left: photo panel with round lower right corner, inner frame, caption "[Foto: recepção da Plenitude ou Luciana em atendimento...]" cut by the curve | same | the caption is cut by the curve in both |
| hero right: eyebrow "A clínica", H1 "Ouça a vida em plenitude", paragraph, "Luciana Delmondes" in Italianno, "Fundadora · Fonoaudióloga" | same | |
| structure header: eyebrow "Estrutura e tecnologia", H1 "Do exame ao ajuste fino, tudo no mesmo lugar" | same | |
| four cards: Cabine de audiometria (placeholder text), Sala de adaptação, Representante oficial Beltone with gold border and "Ver aparelhos →", Onde estamos with address and "(67) 3301-9858" in gold | same | |
| quote band (darker): large serif quote in four lines | same | |
| founder section light: eyebrow "A fundadora · Por que audição", bronze H1, two paragraphs, hairline, italic quote | same | |
| timeline right: vertical line, hollow markers 2001 and SENAC, filled marker Hoje | same | without "Empresas" and the Audibel note (AD-024) |
| "Três palavras" band: three columns Acolhimento, Experiência, Dedicação between hairlines, centred gold pill "Agende sua avaliação auditiva" | same | |
| footer | differs | cut off by the window: the full footer (AD-024) runs from 3877 to 4392 px and the capture-size window ends at 4185 px, so the logo, tagline and the three columns are drawn but the hairline, the identification line and "Política de privacidade" (at 4312 px) are not |
| floating WhatsApp button | same | |

### `captures/servico-avaliacao-auditiva.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header with "Serviços" active | same | text logo, "A+" |
| breadcrumb "Início / Serviços / Avaliação auditiva" with gold slashes | same | |
| hero left: H1 "Avaliação auditiva", short gold rule, lead with "Antes de tratar, entender." gold italic, gold "Agende sua avaliação auditiva", outline "Tirar dúvidas no WhatsApp" | same | |
| hero right: square image frame, gold arc crossing its lower right and running off the page | same | the frame holds the labelled placeholder "[Foto do ensaio: Luciana em atendimento na cabine de audiometria]" where the capture's image did not load |
| "Para quem é": eyebrow, bronze H1, paragraph left; six white chips in a 2 × 3 grid right, text at the top of each chip | same | round 2: the text sits at the top of every chip, one-line chips included |
| "Passo a passo" (dark): eyebrow, H1 "O que acontece na avaliação", timeline I to IV with circled numerals, IV filled gold, titles and texts, three outline chips under step II | same | Note: the vertical line is gold and stops at the IV marker; the capture's is lighter and runs to the end of step IV's text |
| three info cards: "~40 min", "Presencial" with address and "[horários a confirmar]", dark "Teleconsulta" | same | "para todo o MS." (AD-023) |
| FAQ "Antes da avaliação" with four questions | same | added before the final call (AD-024) |
| final call: "Vamos entender juntos o que está acontecendo", gold "Escolher dia e horário", gold arc | differs | cut off by the window: the section runs from 3556 to 4022 px and the window ends at 3763 px, so only the first line of the title "Vamos entender juntos" and the top of the second are drawn; the gold "Escolher dia e horário" button and most of the arc are not (the page is 4536 px long; the FAQ added by AD-024 and the full footer make it longer than the capture) |
| footer | differs | not in the picture: the footer (4022 to 4536 px) is below the capture-size window ending at 3763 px |
| floating WhatsApp button | same | |

### `captures/landing-avaliacao.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| top bar: logo left, "(67) 99127-2015" right, no menu, hairline under it | same | text logo (AD-019). Note: the hairline is grey; the capture's is a warm gold tint |
| hero left: eyebrow "Plenitude Centro Auditivo · Campo Grande, MS", H1 "Escuta, mas / não entende?" with the second line in gold, lead, four items with short dashes | same | |
| hero right: scheduling card | same | "Escolha um horário", "Avaliação · 40 min", text, gold "Escolher dia e horário", data note and "Política de privacidade" link in place of the day and time selector (AD-024) |
| gold arc on the right edge of the hero | same | Note: the card is shorter than the capture's form, so more of the arc shows below the card |
| four step cards I to IV, the fourth dark | same | |
| testimonial block | same | absent: no authorized testimonial (PG-11 AC4) |
| centred gold button "Agendar minha avaliação" | same | |
| identification line under a hairline | same | |
| floating WhatsApp button | same | round 2: the gold round WhatsApp button floats at the right edge (AD-024, RF-01) |

## User decision

Added by the orchestrator after round 2; the verdicts above are the screens sub-agent's and stay as written. On 2026-12-12 the user accepted the rows still marked `differs` (the bottom of home-mobile, a-clinica and servico-avaliacao-auditiva falls outside a window at the capture's size, because the pages carry approved content the captures lack): "sim, aceito, pode fechar a E2" (AD-026).
