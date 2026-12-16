# e11-blog-publico proofs

**HEAD**: 7a46085
**Tree**: clean
**Shell**: /bin/sh
**Result**: 87 pass, 1 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run db / ok anon reads only published posts whose time has come` | pass |
| C1 | `run db / ok list_published_posts returns only published posts whose time has come` | pass |
| C2 | `run unit / ✓ blog listar drops posts not published or with a future date` | pass |
| C3 | `run unit / ✓ blog listar orders the posts newest first` | pass |
| C3 | `run db / ok list_published_posts orders by published_at newest first` | pass |
| C4 | `run db / ok seed creates the seven posts of the capture as published` | pass |
| C5 | `browser captures/blog.running.png` | pass |
| C5 | `run e2e / ✓ blog shows the title the text and the search of the capture` | pass |
| C6 | `run unit / ✓ blog listar shows the newest post as destaque only on page 1 without filter or search` | pass |
| C6 | `run e2e / ✓ blog shows the newest post as destaque with ler artigo` | pass |
| C7 | `run unit / ✓ blog paginacao plans six posts per page after the destaque` | pass |
| C7 | `run e2e / ✓ blog dados page 2 shows the next six posts without the destaque` | pass |
| C8 | `run unit / ✓ blog card artigo shows cover category minutes title and excerpt and links to the post` | pass |
| C9 | `run unit / ✓ blog card artigo shows the cover title or else the title` | pass |
| C10 | `run unit / ✓ blog card artigo shows the cover image with its alt in place of the typographic cover` | pass |
| C11 | `run unit / ✓ blog chips shows todos and one chip per category in order` | pass |
| C12 | `run e2e / ✓ blog a category chip shows only its posts marks itself and keeps the search` | pass |
| C13 | `run e2e / ✓ blog todos shows the posts of every category` | pass |
| C14 | `run unit / ✓ blog paginacao links one page each marks the current and keeps category and search` | pass |
| C14 | `run e2e / ✓ blog dados page links keep the category and the search` | pass |
| C15 | `run e2e / ✓ blog dados a page beyond the last answers 404` | pass |
| C16 | `run unit / ✓ blog params reads a page that is not a positive integer as 1` | pass |
| C16 | `run unit / ✓ blog listar shows every category for an unknown category` | pass |
| C17 | `run unit / ✓ blog estados shows nenhum artigo encontrado with the link to all posts` | pass |
| C17 | `run e2e / ✓ blog a search with no match shows nenhum artigo encontrado` | pass |
| C18 | `run unit / ✓ blog page shows the empty state when no post is published` | pass |
| C19 | `run unit / ✓ blog page shows the unavailable state with both exits when the database fails` | pass |
| C19 | `run unit / ✓ blog existe answers desconhecido when the database fails, so the page decides` | pass |
| C20 | `run e2e / ✓ blog chips pages and search work without javascript` | pass |
| C21 | `run unit / ✓ blog cabecalho shows the search field with its placeholder and accessible name` | pass |
| C22 | `run e2e / ✓ blog dados search shows only the posts with the words searched` | pass |
| C23 | `run db / ok list_published_posts finds a word without accents` | pass |
| C23 | `run e2e / ✓ blog dados search ignores accents and case` | pass |
| C24 | `run db / ok list_published_posts finds another inflection` | pass |
| C24 | `run e2e / ✓ blog dados search finds another inflection` | pass |
| C25 | `run db / ok list_published_posts ranks a title match before a text match` | pass |
| C26 | `run db / ok list_published_posts searches only inside the chosen category` | pass |
| C26 | `run e2e / ✓ blog dados search stays inside the chosen category` | pass |
| C27 | `run unit / ✓ blog params ignores an empty or blank search` | pass |
| C28 | `run unit / ✓ blog params cuts the search at 100 characters` | pass |
| C28 | `run db / ok list_published_posts treats punctuation as plain text` | pass |
| C28 | `run db / ok list_published_posts uses only the first 100 characters` | pass |
| C29 | `run e2e / ✓ blog dados never shows a draft a scheduled or a future post in the list or the search` | pass |
| C30 | `run e2e / ✓ blog chips pages and search work without javascript` | pass |
| C31 | `browser captures/artigo.running.png` | **diverges** (screens.md) |
| C31 | `run e2e / ✓ artigo shows the header the text the call and the sources of the capture` | pass |
| C32 | `run unit / ✓ blog artigo returns null for a post not published or with a future date` | pass |
| C32 | `run e2e / ✓ artigo answers 404 for a draft a scheduled a future and an unknown slug` | pass |
| C33 | `run unit / ✓ blog cabecalho artigo links blog and the category in the breadcrumb` | pass |
| C34 | `run unit / ✓ blog cabecalho artigo shows title excerpt author fonoaudiologa date and minutes` | pass |
| C34 | `run unit / ✓ blog leitura writes the date out in the campo grande time zone` | pass |
| C35 | `run unit / ✓ blog leitura counts words over 200 rounded up and at least 1` | pass |
| C36 | `run unit / ✓ blog html removes script style iframe event attributes and javascript links` | pass |
| C37 | `run unit / ✓ blog chamada artigo links agendar avaliacao to the evaluation booking` | pass |
| C38 | `run unit / ✓ blog fontes artigo links a source with url and hides the block without sources` | pass |
| C38 | `run unit / ✓ blog fontes keeps only text and http or https links` | pass |
| C39 | `run unit / ✓ blog barra leitura fills in proportion to the text passed` | pass |
| C39 | `run unit / ✓ blog barra leitura sits on the base of the site header` | pass |
| C40 | `run unit / ✓ blog barra leitura changes with no transition under reduced motion` | pass |
| C41 | `run unit / ✓ blog compartilhar opens wa.me with the title and the address` | pass |
| C41 | `run e2e / ✓ artigo shares on whatsapp and copies the link` | pass |
| C42 | `run unit / ✓ blog compartilhar copies the address and announces link copiado` | pass |
| C43 | `run e2e / ✓ artigo has the title description and canonical of the post` | pass |
| C44 | `run unit / ✓ blog artigo page shows the unavailable state when the database fails` | pass |
| C44 | `run unit / ✓ blog existe artigo answers desconhecido when the database fails, so the page decides` | pass |
| C45 | `run unit / ✓ blog relacionados puts the same category first then the newest never the post itself` | pass |
| C45 | `run e2e / ✓ artigo continue lendo shows other posts with the same category first` | pass |
| C46 | `run unit / ✓ blog continue lendo shows category and title linking to the post` | pass |
| C47 | `run unit / ✓ blog continue lendo renders nothing without other posts` | pass |
| C48 | `run unit / ✓ blog aparelhos citados links each model to its page` | pass |
| C48 | `run e2e / ✓ artigo lists only the active models cited with links to their pages` | pass |
| C49 | `run unit / ✓ blog artigo keeps only active models` | pass |
| C50 | `run unit / ✓ blog aparelhos citados renders nothing without models` | pass |
| C51 | `run unit / ✓ blog schema builds a blogposting with every property` | pass |
| C51 | `run e2e / ✓ artigo has one blogposting json-ld` | pass |
| C52 | `run unit / ✓ blog schema adds image only with a cover` | pass |
| C53 | `run unit / ✓ blog schema escapes a title with script so the tag does not close` | pass |
| C54 | `run unit / ✓ blog schema cuts the headline at 110 characters` | pass |
| C55 | `run e2e / ✓ pages no page contains a forbidden term or Dra` | pass |
| C56 | `run e2e / ✓ pages every page shows the identification line` | pass |
| C57 | `run e2e / ✓ pages site pages render header footer and whatsapp` | pass |
| C58 | `run e2e / ✓ pages no horizontal overflow at 320px at both font scales` | pass |
| C59 | `run e2e / ✓ pages every page passes axe` | pass |
| C60 | `run e2e / ✓ blog marks blog as the current page in the menu` | pass |
| C60 | `run e2e / ✓ artigo marks blog as the current page in the menu` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run db` - exit 0

```
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0018_book_appointment.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0019_link_agendamento.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0020_notificacoes.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0021_lead_aviso.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0022_blog_busca.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0024_blog_seed.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```

`Run unit` - exit 0

```

Not implemented: navigation to another Document
Not implemented: navigation to another Document
stderr | src/lib/booking/link-exists.test.ts > link exists > a database failure leaves the decision to the page
proxy: não deu para conferir o link Error: fora do ar
    at /home/user/plenitude-centro-auditivo/src/lib/booking/link-exists.test.ts:30:13
    at Mock (file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/spy.BO0hTE3G.js:377:25)
    at linkTokenStatus (/home/user/plenitude-centro-auditivo/src/lib/booking/link-exists.ts:23:19)
    at /home/user/plenitude-centro-auditivo/src/lib/booking/link-exists.test.ts:32:18
    at file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:1695:35
    at file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:2864:26
    at file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3402:20
    at new Promise (<anonymous>)
    at runWithCancel (file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3397:10)
    at file:///home/user/plenitude-centro-auditivo/node_modules/.pnpm/vitest@5.1.2_@types+node@24.19.4_jsdom@31.0.1_@noble+hashes@1.8.2__vite@8.4.2_@types+node@24.19.4_jiti@2.7.0_/node_modules/vitest/dist/chunks/run.zBhXlcZQ.js:3381:20
```

`Run e2e` - exit 0

```
  ✓  168 [chromium] › e2e/servicos.spec.ts:113:7 › manutencao › manutencao ends with the cta and whatsapp (353ms)
  ✓  170 [chromium] › e2e/servicos.spec.ts:139:7 › tampoes › tampoes ends with whatsapp naming custom earplugs and the cta (381ms)
  ✓  171 [chromium] › e2e/servicos.spec.ts:152:7 › servicos › servicos lists the four services with avaliacao featured (413ms)
  ✓  172 [chromium] › e2e/smoke.spec.ts:4:7 › smoke › home answers 200 on the production build (334ms)
  ✓  173 [chromium] › e2e/vitrine.spec.ts:67:7 › vitrine › vitrine shows one card per active model linking to its page (591ms)
  ✓  174 [chromium] › e2e/vitrine.spec.ts:124:7 › vitrine › vitrine ends with the scheduling button (430ms)
  ✓  176 [chromium] › e2e/vitrine.spec.ts:133:7 › vitrine › vitrine hero keeps the beltone seal on the button line (588ms)
  ✓  177 [chromium] › e2e/vitrine.spec.ts:151:7 › vitrine › vitrine apps section links to apps e acessorios (381ms)
  ✓  175 [chromium] › e2e/vitrine.spec.ts:84:7 › vitrine › vitrine each chip filters the grid and marks itself current (1.1s)
  ✓  179 [chromium] › e2e/vitrine.spec.ts:104:7 › vitrine › vitrine todos shows every active model (629ms)
  ✓  180 [chromium] › e2e/vitrine.spec.ts:113:7 › vitrine › vitrine shows the indication notice under the grid (407ms)
  ✓  178 [chromium] › e2e/vitrine.spec.ts:163:9 › vitrine › without javascript › vitrine filters work without javascript (1.4s)
  ✓  181 [settings] › e2e/settings.spec.ts:6:7 › settings › footer shows the clinic data read from public_settings (540ms)

  181 passed (2.4m)
```
