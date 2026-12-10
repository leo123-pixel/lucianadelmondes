# e02-paginas-institucionais proofs

**HEAD**: 5563244
**Tree**: clean
**Shell**: /bin/sh
**Result**: 66 pass, 4 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ pages site pages render header footer and whatsapp` | pass |
| C2 | `run e2e / ✓ landing has logo phone and identification without menu` | pass |
| C3 | `run e2e / ✓ pages unknown path answers 404 with home link and cta` | pass |
| C4 | `run unit / ✓ whatsapp messages uses the page message and the default elsewhere` | pass |
| C5 | `browser captures/home-desktop.running.png` | **diverges** (screens.md) |
| C6 | `browser captures/home-mobile.running.png` | **diverges** (screens.md) |
| C7 | `run e2e / ✓ home has the same sections and texts at 390 and 1440` | pass |
| C8 | `run e2e / ✓ home shows six complaint cards with the dark sixth linking to agendar` | pass |
| C9 | `run e2e / ✓ home service cards link to the three service pages` | pass |
| C10 | `run e2e / ✓ home how it works opens with começamos pela sua história` | pass |
| C11 | `run unit / ✓ home models shows up to three featured models linking to their pages` | pass |
| C12 | `run unit / ✓ featured models falls back to the three placeholders` | pass |
| C13 | `run unit / ✓ testimonials returns only authorized ones with first name and city` | pass |
| C14 | `run unit / ✓ home testimonials renders nothing without testimonials` | pass |
| C15 | `run unit / ✓ latest posts returns the three most recent published` | pass |
| C16 | `run unit / ✓ home blog renders nothing without posts` | pass |
| C17 | `run e2e / ✓ home faq shows the five questions with the first open` | pass |
| C18 | `run e2e / ✓ home final call shows escuta precisa with agendar and phone` | pass |
| C19 | `run e2e / ✓ home founder shows the bio without corporate talks` | pass |
| C20 | `browser captures/a-clinica.running.png` | pass |
| C21 | `run e2e / ✓ a clinica uses the first person only in the founder section` | pass |
| C22 | `run e2e / ✓ a clinica timeline shows 2001 senac and hoje without audibel` | pass |
| C23 | `run e2e / ✓ a clinica links the beltone card and the landline` | pass |
| C24 | `run e2e / ✓ a clinica ends with the three words and the cta` | pass |
| C25 | `browser captures/servico-avaliacao-auditiva.running.png` | **diverges** (screens.md) |
| C26 | `run e2e / ✓ avaliacao breadcrumb links inicio and servicos` | pass |
| C27 | `run e2e / ✓ avaliacao whatsapp button names the evaluation` | pass |
| C28 | `run e2e / ✓ avaliacao shows four questions before the final call` | pass |
| C29 | `run e2e / ✓ avaliacao final button goes to agendar with tipo avaliacao` | pass |
| C30 | `run e2e / ✓ avaliacao teleconsulta reads para todo o MS` | pass |
| C31 | `run e2e / ✓ adaptacao explains the four stages in order` | pass |
| C32 | `run e2e / ✓ adaptacao links to the vitrine` | pass |
| C33 | `run e2e / ✓ adaptacao shows the indication notice` | pass |
| C34 | `run e2e / ✓ adaptacao ends with the evaluation cta` | pass |
| C35 | `run e2e / ✓ manutencao covers the five topics` | pass |
| C36 | `run e2e / ✓ manutencao ends with the cta and whatsapp` | pass |
| C37 | `run e2e / ✓ tampoes shows the four uses` | pass |
| C38 | `run e2e / ✓ tampoes ends with whatsapp naming custom earplugs and the cta` | pass |
| C39 | `run e2e / ✓ servicos lists the four services with avaliacao featured` | pass |
| C40 | `run unit / ✓ faq has between 10 and 14 questions covering complaints and hearing aids` | pass |
| C41 | `run e2e / ✓ duvidas accordion toggles with click enter and space` | pass |
| C42 | `run unit / ✓ faq warranty answer has no value and points to the clinic` | pass |
| C43 | `run e2e / ✓ duvidas ends with the cta and whatsapp` | pass |
| C44 | `run e2e / ✓ contato shows every channel from settings` | pass |
| C45 | `run e2e / ✓ contato makes no google request before the map is loaded` | pass |
| C46 | `run e2e / ✓ contato loads the map after carregar mapa` | pass |
| C47 | `run unit / ✓ mapa como chegar opens directions in a new tab` | pass |
| C48 | `run e2e / ✓ contato shows the evaluation cta` | pass |
| C49 | `run e2e / ✓ contato shows the hours placeholder when hours are empty` | pass |
| C50 | `browser captures/landing-avaliacao.running.png` | **diverges** (screens.md) |
| C51 | `run e2e / ✓ landing scheduling card goes to agendar` | pass |
| C52 | `run e2e / ✓ landing links only to scheduling phone and privacy` | pass |
| C53 | `run unit / ✓ landing testimonial renders one or nothing` | pass |
| C54 | `run e2e / ✓ landing last button reads agendar minha avaliação` | pass |
| C55 | `run e2e / ✓ privacidade names controller data purposes providers retention and cookies` | pass |
| C56 | `run e2e / ✓ privacidade explains access correction and deletion by email` | pass |
| C57 | `run e2e / ✓ privacidade states that the site collects no health data` | pass |
| C58 | `run e2e / ✓ privacidade shows the last update date` | pass |
| C59 | `run e2e / ✓ pages every phone is a tel link in international format` | pass |
| C60 | `run unit / ✓ phone link tracks phone_click with path and line` | pass |
| C61 | `run e2e / ✓ pages no page contains a forbidden term or Dra` | pass |
| C62 | `run e2e / ✓ pages every page shows the identification line` | pass |
| C63 | `run e2e / ✓ pages italianno appears at most once per page` | pass |
| C64 | `run e2e / ✓ pages no first person outside the founder section` | pass |
| C65 | `run e2e / ✓ pages no horizontal overflow at 320px at both font scales` | pass |
| C66 | `run e2e / ✓ pages every page passes axe` | pass |
| C67 | `run e2e / ✓ landing shows the floating whatsapp button` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run e2e` - exit 0

```
[WebServer]   hint: null,
[WebServer]   message: "Could not find the table 'public.public_settings' in the schema cache"
[WebServer] }
[WebServer] settings: usando content/site.ts porque o banco falhou {
[WebServer]   code: 'PGRST205',
[WebServer]   details: null,
[WebServer]   hint: null,
[WebServer]   message: "Could not find the table 'public.public_settings' in the schema cache"
[WebServer] }
[WebServer] catálogo: usando os modelos de exemplo porque o banco falhou {
[WebServer]   code: 'PGRST205',
[WebServer]   details: null,
[WebServer]   hint: null,
[WebServer]   message: "Could not find the table 'public.hearing_aid_models' in the schema cache"
[WebServer] }
```

`Run unit` - exit 0

```
 ✓ src/components/site/com-settings.test.ts > opening hours line > shows the hours from settings, or the marker while they are empty 2ms
 ✓ src/lib/analytics/track.test.ts > track > pushes the event and its params to the dataLayer 2ms

 Test Files  48 passed (48)
      Tests  122 passed (122)
   Start at  18:35:25
   Duration  15.40s (environment 48%, tests 28%, setup 16%, import 6%, transform 1%)

Environment  jsdom was created 48 times · 19.16s total, 48% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
Not implemented: navigation to another Document
Not implemented: navigation to another Document
```
