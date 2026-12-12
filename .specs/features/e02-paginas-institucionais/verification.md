# E2 Páginas institucionais verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 37bde58
**Verifier**: independent sub-agent (author != verifier)

Read: `validate.md`, `CLAUDE.md`, `spec.md`, `tasks.md` (`## Checks`, Test Coverage Matrix), `proofs.md`, and the diff `e9aeeb8..37bde58` (code unchanged at HEAD; ae20042 and dd52ca1 touch docs only). Own probes ran against the build of 37bde58 (`next start`, Supabase answering but without the E4 tables, so every read took the fallback): first-person sentences against both voice regexes, every visible phone number at 390 px, Italianno at 390 and 1440 px, console and hydration errors on all 12 routes, and the pages with JavaScript off. No console or hydration error on any route; with JavaScript off the FAQ answers are in the DOM and "Como chegar" stays; Italianno appears at most once at both widths.

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `e2e/pages.spec.ts` `site pages render header footer and whatsapp` | yes at 1280 px (Playwright default); at 390 px the footer drops Navegação, address, Teleconsulta and the landline, see F9 |
| C2 | `e2e/landing.spec.ts` `landing has logo phone and identification without menu` | yes |
| C3 | `e2e/pages.spec.ts` `unknown path answers 404 with home link and cta` | yes |
| C4 | `src/content/whatsapp.test.tsx` `uses the page message and the default elsewhere` | yes |
| C5 | browser `captures/home-desktop.running.png` | not judged here (screens sub-agent) |
| C6 | browser `captures/home-mobile.running.png` | not judged here (screens sub-agent) |
| C7 | `e2e/home.spec.ts` `has the same sections and texts at 390 and 1440` | yes - compares sections, headings, complaints, questions, quote and bio; paragraphs and button labels are not compared (the short mobile button label comes from the binding capture) |
| C8 | `e2e/home.spec.ts` `shows six complaint cards with the dark sixth linking to agendar` | yes |
| C9 | `e2e/home.spec.ts` `service cards link to the three service pages` | yes |
| C10 | `e2e/home.spec.ts` `how it works opens with começamos pela sua história` | yes |
| C11 | `src/components/home/modelos.test.tsx` `shows up to three featured models linking to their pages` | no - the fetcher is injected; the "featured" and "active" conditions live only in the Supabase query, so dropping `.eq("is_featured", true)` fails no test (F6) |
| C12 | `src/lib/catalog/featured.test.ts` `falls back to the three placeholders` | yes |
| C13 | `src/lib/testimonials.test.ts` `returns only authorized ones with first name and city` | yes - the filter is repeated in JS and the test feeds unauthorized and hidden rows |
| C14 | `src/components/home/depoimentos.test.tsx` `renders nothing without testimonials` | yes |
| C15 | `src/lib/blog/latest.test.ts` `returns the three most recent published` | yes - draft, scheduled and future rows included |
| C16 | `src/components/home/blog.test.tsx` `renders nothing without posts` | yes |
| C17 | `e2e/home.spec.ts` `faq shows the five questions with the first open` | yes |
| C18 | `e2e/home.spec.ts` `final call shows escuta precisa with agendar and phone` | yes |
| C19 | `e2e/home.spec.ts` `founder shows the bio without corporate talks` | yes |
| C20 | browser `captures/a-clinica.running.png` | not judged here (screens sub-agent) |
| C21 | `e2e/clinica.spec.ts` `a clinica uses the first person only in the founder section` | no - the regex over `eu, meu, minha, meus, minhas, escolhi, comigo` misses "me", "mim" and every first-person verb: "Atendo cada paciente com calma." or "Sou fonoaudióloga há 24 anos." outside `[data-founder]` pass (F3) |
| C22 | `e2e/clinica.spec.ts` `a clinica timeline shows 2001 senac and hoje without audibel` | yes |
| C23 | `e2e/clinica.spec.ts` `a clinica links the beltone card and the landline` | yes |
| C24 | `e2e/clinica.spec.ts` `a clinica ends with the three words and the cta` | yes |
| C25 | browser `captures/servico-avaliacao-auditiva.running.png` | not judged here (screens sub-agent) |
| C26 | `src/components/ui/breadcrumb.test.tsx` `links every earlier level` | no - proves the component with levels the test supplies; nothing asserts that `/servicos/avaliacao-auditiva` renders Início / Serviços / Avaliação auditiva (PG-04 AC2 is a page criterion; Matrix: pages are e2e) (F5) |
| C27 | `e2e/servicos.spec.ts` `avaliacao whatsapp button names the evaluation` | yes |
| C28 | `e2e/servicos.spec.ts` `avaliacao shows four questions before the final call` | yes |
| C29 | `e2e/servicos.spec.ts` `avaliacao final button goes to agendar with tipo avaliacao` | yes |
| C30 | `e2e/servicos.spec.ts` `avaliacao teleconsulta reads para todo o MS` | yes |
| C31 | `e2e/servicos.spec.ts` `adaptacao explains the four stages in order` | yes |
| C32 | `e2e/servicos.spec.ts` `adaptacao links to the vitrine` | yes |
| C33 | `e2e/servicos.spec.ts` `adaptacao shows the indication notice` | yes |
| C34 | `e2e/servicos.spec.ts` `adaptacao ends with the evaluation cta` | yes |
| C35 | `e2e/servicos.spec.ts` `manutencao covers the five topics` | yes |
| C36 | `e2e/servicos.spec.ts` `manutencao ends with the cta and whatsapp` | yes |
| C37 | `e2e/servicos.spec.ts` `tampoes shows the four uses` | yes |
| C38 | `e2e/servicos.spec.ts` `tampoes ends with whatsapp naming custom earplugs and the cta` | yes |
| C39 | `e2e/servicos.spec.ts` `servicos lists the four services with avaliacao featured` | yes |
| C40 | `src/content/faq.test.ts` `has between 10 and 14 questions covering complaints and hearing aids` | yes - 14 items, at the upper bound; C41 also counts them on the page |
| C41 | `e2e/duvidas.spec.ts` `duvidas accordion toggles with click enter and space` | yes - reads `expanded` from the Chromium accessibility tree after each gesture |
| C42 | `src/content/faq.test.ts` `warranty answer has no value and points to the clinic` | yes |
| C43 | `e2e/duvidas.spec.ts` `duvidas ends with the cta and whatsapp` | yes |
| C44 | `e2e/contato.spec.ts` `contato shows every channel from settings` | yes - on the fallback path; the parking note is a Q25 marker, not a settings field |
| C45 | `e2e/contato.spec.ts` `contato makes no google request before the map is loaded` | yes |
| C46 | `e2e/contato.spec.ts` `contato loads the map after carregar mapa` | yes |
| C47 | `src/components/site/mapa.test.tsx` `como chegar opens directions in a new tab` | yes |
| C48 | `e2e/contato.spec.ts` `contato shows the evaluation cta` | yes |
| C49 | `e2e/contato.spec.ts` `contato shows the hours placeholder when hours are empty` | yes - guarded by `expect(SITE.opening_hours).toEqual([])`, so it fails rather than passes falsely if data changes |
| C50 | browser `captures/landing-avaliacao.running.png` | not judged here (screens sub-agent) |
| C51 | `e2e/landing.spec.ts` `landing scheduling card goes to agendar` | yes |
| C52 | `e2e/landing.spec.ts` `landing links only to scheduling phone and privacy` | yes for AC3 as written, but stricter than AC3: it also rejects `wa.me`, which is not a page of the site, and so locks out the floating button Q24 requires (F1) |
| C53 | `src/components/landing/depoimento.test.tsx` `renders one or nothing` | yes |
| C54 | `e2e/landing.spec.ts` `landing last button reads agendar minha avaliação` | yes |
| C55 | `e2e/privacidade.spec.ts` `privacidade names controller data purposes providers retention and cookies` | yes - retention is a Q25 marker |
| C56 | `e2e/privacidade.spec.ts` `privacidade explains access correction and deletion by email` | yes |
| C57 | `e2e/privacidade.spec.ts` `privacidade states that the site collects no health data` | yes |
| C58 | `e2e/privacidade.spec.ts` `privacidade shows the last update date` | yes |
| C59 | `e2e/pages.spec.ts` `every phone is a tel link in international format` | no - allows the footer "WhatsApp (67) 99127-2015" to point to `wa.me`, an exception PG-13 AC1 does not have and the spec does not record; at 390 px it is the only visible number on 9 of the 12 routes (F2) |
| C60 | `src/components/site/phone-link.test.tsx` `tracks phone_click with path and line` | yes - every `tel:` link of the epic (landing top bar, Home final call, A clínica, Contato, footer landline) goes through `PhoneLink` |
| C61 | `e2e/pages.spec.ts` `no page contains a forbidden term or Dra` | yes |
| C62 | `e2e/pages.spec.ts` `every page shows the identification line` | yes |
| C63 | `e2e/pages.spec.ts` `italianno appears at most once per page` | yes - runs at 1280 px only; probe at 390 and 1440 px also finds at most one |
| C64 | `e2e/pages.spec.ts` `no first person outside the founder section` | no - the regex catches pronouns only; "Começo pela sua história" (the very sentence AD-011 replaced), "Atendo...", "Sou..." pass on any page; it also does not see "Quero conhecer" on the Home model cards (F3, F4) |
| C65 | `e2e/pages.spec.ts` `no horizontal overflow at 320px at both font scales` | yes |
| C66 | `e2e/pages.spec.ts` `every page passes axe` | yes - 1440 and 390 px, serious and critical, WCAG 2.0/2.1 A and AA tags |
| C67 | `e2e/landing.spec.ts` `landing shows the floating whatsapp button` | yes - row added by the author with the fix of F1 (30c94c4), not judged by the Verifier: the test fails without the button (count 1, visible, accessible name, `wa.me` with the settings number) |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| F1 - The landing has no floating WhatsApp button, against an approved decision, and no check covers it | Spec Q24 and `## Differences from the source` ("Landing sem o botão flutuante do WhatsApp" becomes "Botão flutuante presente (RF-01)", Confirmed y - AD-024); `src/app/(landing)/layout.tsx` renders no `WhatsAppButton`; probe: `[data-whatsapp]` count 0 on `/lp/avaliacao-auditiva`; `e2e/pages.spec.ts` comment says landings have "sem menu nem botão flutuante"; C52's filter would reject `https://wa.me/` | Render `WhatsAppButton` (number from settings) in the landing layout; append a criterion and check for it (new ID, per validate.md); let C52 accept `https://wa.me/`; fix the comment | 30c94c4 (code, C52 accepts `https://wa.me/`), dd73011 (PG-15) - C67 `e2e/landing.spec.ts` "landing shows the floating whatsapp button" |
| F2 - C59 accepts a phone number that is not a `tel:` link | `e2e/pages.spec.ts` `footerWhatsapp` branch expects `https://wa.me/55...` for the footer number; PG-13 AC1 says every number shown is `tel:`; no row in the spec approves the exception; probe at 390 px: on `/servicos`, the four service pages, `/duvidas`, `/privacidade` and the 404 the only visible number is "WhatsApp (67) 99127-2015" to `wa.me`, so the visitor who taps it cannot call (story of PG-13) | Either show the footer number as a `PhoneLink` (`tel:`, line "mobile") with WhatsApp as its own labelled link, or have the user approve the exception and record it in the spec as a new criterion; then drop or keep the branch accordingly | 30c94c4 - footer splits "WhatsApp" (`wa.me`) from the number (`PhoneLink`, mobile); C59 `pages every phone is a tel link in international format` without the exception; unit `site footer renders the settings it reads` |
| F3 - The first-person scans see pronouns, not verbs | C64 regex over the words `eu, me, mim, meu, meus, minha, minhas, comigo` and C21 regex over `eu, meu, minha, meus, minhas, escolhi, comigo` (alternation written as a list so the table keeps its columns); throwaway run: "Começo pela sua história...", "Atendo cada paciente com calma.", "Sou fonoaudióloga há 24 anos." return null for both; C21 also misses "me" and "mim" ("Formei-me em 2001." passes C21) | Add first-person singular verb forms the copy can use (começo, sou, estou, tenho, atendo, avalio, acredito, faço, posso, quero, escolhi, comecei, formei, dediquei...) and "me", "mim" to both scans, with a fixture sentence per form that must fail; keep the `Começo` assertion of C10 | 30c94c4 - `src/lib/compliance/first-person.ts` with pronouns and verb forms, used by C21 and C64; unit `first person scan` (one fixture per form must fail, capitals included) |
| F4 - The visitor-voice exclusion is a faithful reading but is unrecorded and incomplete | Reading of PG-14 AC4: CLAUDE.md limits Luciana's first person to the founder section, and PG-02 AC3, PG-09 and PG-11 AC5 themselves require visitor-voice sentences ("Escuto, mas não entendo...", "Como me preparar...", "Agendar minha avaliação"), so excluding them is right. But the exclusion is not written in the spec; testimonials (`figure blockquote`, first person by nature: "Voltei a conversar...") are not excluded and never render in e2e (no E4 data), so the first authorized "minha família" will fail C64; "Quero conhecer" on `CardModelo` is visitor voice too and passes only because of F3 | Record the reading in the spec (voice rule applies to the clinic and Luciana; visitor-voice elements listed); add testimonial figures and the model-card CTA (a data attribute) to `VISITOR_VOICE` | 30c94c4, dd73011 - reading recorded in spec `## Readings from verification`; `VISITOR_VOICE` adds `[data-depoimento]` and `[data-cta-modelo]`; C64 |
| F5 - The breadcrumb of the evaluation page is not tested on the page | C26's only test renders `Breadcrumb` with levels it supplies; no e2e opens `/servicos/avaliacao-auditiva` and checks Início (`/`), Serviços (`/servicos`) and the current "Avaliação auditiva" | Add an e2e assertion on the page: two links with those hrefs and `aria-current="page"` on "Avaliação auditiva" | 30c94c4 - C26 now proved by `e2e/servicos.spec.ts` "avaliacao breadcrumb links inicio and servicos" |
| F6 - "Featured" is only enforced by the query | `src/lib/catalog/featured.ts` selects `slug, name, label, summary` and relies on `.eq("is_active", true).eq("is_featured", true)`; tests inject the fetcher, so removing either filter fails nothing; `testimonials.ts` re-filters in JS for exactly this reason | Select `is_featured` and `is_active`, re-filter in `getFeaturedModels`, and add a non-featured or inactive row to the C11/C12 tests | 30c94c4 - `getFeaturedModels` re-filters `is_active` and `is_featured`; C11 unit `home models shows up to three featured models` and C12 `featured models falls back to the three placeholders` include inactive and non-featured rows |
| F7 - In-page WhatsApp links ignore `settings` (no check) | `whatsappHref(SITE.whatsapp, ...)` in `home/hero.tsx`, `servico-hero.tsx`, `servicos/page.tsx`, `duvidas/page.tsx`, `manutencao`, `tampoes`; the floating button and `/contato` read `settings.whatsapp`; once E4 lets the clinic change the number, those buttons keep the old one | Read the number through `ComSettings` or `getPublicSettings` as the floating button does | 30c94c4 - `WhatsAppLink` reads `settings.whatsapp` through `ComSettings`; unit `whatsapp links read the number from settings, never from site content` (fails on 0674857) |
| F8 - The evaluation page hard-codes the hours marker (no check) | `servicos/avaliacao-auditiva/page.tsx` "Presencial" card prints `{enderecoLinha(s)} · [horários a confirmar]` regardless of `s.opening_hours`, while `/contato` shows the hours when present (PG-10 AC6); the marker would stay after the clinic fills the hours and keep E14 blocking launch | Render `s.opening_hours` with the same placeholder rule as `/contato` | 30c94c4 - `horariosLinha(s)` on the Presencial card and `HORARIOS_PENDENTES` on /contato; unit `opening hours line shows the hours from settings, or the marker while they are empty` |
| F9 - The mobile footer drops content that Q19 and Q20 keep | `footer.tsx` hides Navegação, the address, Teleconsulta and "Fixo" below 768 px; C1 runs only at 1280 px; Q19 ("mesmo conteúdo em todas as larguras") and Q20 (address on every page for NAP) against the binding `home-mobile.png`, which draws the short footer | Ask the user which wins, record it in the spec, and test C1 at 390 px accordingly | 7c8d47a - the user answered (AD-025, 2026-12-12): the phone footer shows the same information as the desktop, in one column; spec reading and `## Differences from the source` updated; C1 `pages site pages render header footer and whatsapp` checks the columns, address, teleconsulta and landline at 390 px |
