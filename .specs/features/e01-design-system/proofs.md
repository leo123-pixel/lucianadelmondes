# e01-design-system proofs

**HEAD**: 9ade9fc
**Tree**: clean
**Shell**: /bin/sh
**Result**: 62 pass, 1 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ tokens theme defines exactly the seven brand colors` | pass |
| C2 | `run unit / ✓ fonts loads only the listed weights` | pass |
| C3 | `run e2e / ✓ rendered headings use Cinzel uppercase weight 400` | pass |
| C4 | `run e2e / ✓ rendered body text is at least 18px` | pass |
| C5 | `run e2e / ✓ rendered no ouro text on a light surface` | pass |
| C6 | `run unit / ✓ assinatura renders Italianno with data-assinatura` | pass |
| C7 | `run e2e / ✓ rendered assinatura appears at most once per page` | pass |
| C8 | `browser captures/home-desktop.running.png` | pass |
| C9 | `browser captures/home-mobile.running.png` | **diverges** (screens.md) |
| C10 | `run unit / ✓ button renders primary outline and link variants` | pass |
| C11 | `run e2e / ✓ rendered every button and link is at least 44px` | pass |
| C12 | `run e2e / ✓ rendered focus ring is visible with 3 to 1 contrast` | pass |
| C13 | `run unit / ✓ header lists the menu in the capture order` | pass |
| C14 | `run unit / ✓ mobile menu traps focus and closes on Escape` | pass |
| C15 | `run unit / ✓ footer shows the CFFa identification line` | pass |
| C16 | `run unit / ✓ footer appends the CRFa only when show_crfa is on` | pass |
| C17 | `run unit / ✓ footer appends Especialista em Audiologia only when the flag is on` | pass |
| C18 | `run unit / ✓ footer renders the Beltone block apart from the logo` | pass |
| C19 | `run e2e / ✓ rendered no page contains Dra` | pass |
| C20 | `run unit / ✓ whatsapp button opens wa.me with the page message` | pass |
| C21 | `run unit / ✓ whatsapp button tracks whatsapp_click with the path` | pass |
| C22 | `run unit / ✓ audiograma renders the seven frequencies and the caption` | pass |
| C23 | `run unit / ✓ audiograma exposes a text description` | pass |
| C24 | `run unit / ✓ card modelo props have no price field` | pass |
| C25 | `run unit / ✓ card modelo links to the model page` | pass |
| C26 | `run unit / ✓ selo beltone renders the placeholder while the artwork is missing` | pass |
| C27 | `run unit / ✓ faixa de queixas shows the six complaints` | pass |
| C28 | `run e2e / ✓ rendered faixa pauses on hover and focus` | pass |
| C29 | `run e2e / ✓ rendered reduced motion runs no animation` | pass |
| C30 | `run unit / ✓ motion reveal styles only inside the supports block` | pass |
| C31 | `run e2e / ✓ rendered reveal uses the view timeline` | pass |
| C32 | `run unit / ✓ motion defines the four keyframes` | pass |
| C33 | `run unit / ✓ font size toggle sets 112.5 percent` | pass |
| C34 | `run unit / ✓ font size toggle returns to 100 percent` | pass |
| C35 | `run e2e / ✓ rendered font scale is applied before first paint after reload` | pass |
| C36 | `run unit / ✓ forbidden terms finds every listed term` | pass |
| C37 | `run unit / ✓ forbidden terms ignores case and accents` | pass |
| C38 | `run unit / ✓ forbidden terms skips allowed phrases` | pass |
| C39 | `run unit / ✓ forbidden terms returns empty for clean text` | pass |
| C40 | `run unit / ✓ settings falls back to site content when the database fails` | pass |
| C41 | `run e2e / ✓ rendered header and whatsapp work without javascript` | pass |
| C42 | `run e2e / ✓ rendered no horizontal overflow at 320px` | pass |
| C43 | `run e2e / ✓ rendered audiograma points are filled with the raised surface` | pass |
| C44 | `run unit / ✓ forbidden terms keeps positions after an emoji` | pass |
| C45 | `run unit / ✓ forbidden terms finds Dra with the ordinal indicator` | pass |
| C46 | `run e2e / ✓ rendered no horizontal overflow at 320px with the larger font` | pass |
| C47 | `run unit / ✓ footer shows the teleconsulta line` | pass |
| C48 | `run unit / ✓ site footer renders the settings it reads` | pass |
| C49 | `run unit / ✓ button shows the arrow on primary and outline when asked` | pass |
| C50 | `run e2e / ✓ rendered destaque is a filled ouro pill` | pass |
| C51 | `run e2e / ✓ rendered footer follows the capture on desktop and mobile` | pass |
| C52 | `run unit / ✓ card queixa renders number and sentence in both tones` | pass |
| C53 | `run e2e / ✓ rendered card queixa keeps the number on the sentence line on mobile` | pass |
| C54 | `run unit / ✓ card servico renders the full featured and compact forms` | pass |
| C55 | `run unit / ✓ accent no component sets the ouro text colour directly` | pass |
| C56 | `run e2e / ✓ rendered hero button reads the short label on one centred line on mobile` | pass |
| C57 | `run e2e / ✓ rendered hero arrow shows only from 640px` | pass |
| C58 | `run e2e / ✓ rendered dark card queixa shows its link only from 768px` | pass |
| C59 | `run e2e / ✓ rendered featured card servico shows the short text on mobile` | pass |
| C60 | `run e2e / ✓ rendered audiograma draws the points only from 768px` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run unit` - exit 0

```
 ✓ src/lib/settings.test.ts > settings > falls back to site content when the database fails 7ms
 ✓ src/lib/analytics/track.test.ts > track > pushes the event and its params to the dataLayer 2ms
 ✓ src/lib/design-system.test.ts > design-system flag > is off in production unless the flag is set 2ms
 ✓ src/lib/design-system.test.ts > design-system flag > is on in development unless the flag turns it off 0ms

 Test Files  32 passed (32)
      Tests  54 passed (54)
   Start at  04:39:05
   Duration  10.74s (environment 43%, tests 33%, setup 16%, import 6%, transform 1%)

Environment  jsdom was created 32 times · 12.18s total, 43% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

The plugin "vite-tsconfig-paths" is detected. Vite now supports tsconfig paths resolution natively via the resolve.tsconfigPaths option. You can remove the plugin and set resolve.tsconfigPaths: true in your Vite config instead.
```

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
[WebServer] settings: usando content/site.ts porque o banco falhou {
[WebServer]   code: 'PGRST205',
[WebServer]   details: null,
[WebServer]   hint: null,
[WebServer]   message: "Could not find the table 'public.public_settings' in the schema cache"
[WebServer] }
```
