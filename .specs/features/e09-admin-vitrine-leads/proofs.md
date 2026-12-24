# e09-admin-vitrine-leads proofs

**HEAD**: fcf6532
**Tree**: clean
**Shell**: /bin/sh
**Result**: 129 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ admin vitrine shows the card and the new model button` | pass |
| C1 | `browser captures/admin-vitrine-e-leads.running.png` | pass |
| C2 | `run unit / ✓ ListaModelos shows every field of active and hidden models` | pass |
| C2 | `run unit / ✓ listarModelos keeps hidden models in catalogue order` | pass |
| C2 | `run e2e / ✓ admin vitrine lists the eight models of the catalogue` | pass |
| C3 | `run unit / ✓ ListaModelos names the empty frame of a model without photo` | pass |
| C4 | `run unit / ✓ EditarModelo fills the form with the saved model` | pass |
| C4 | `run e2e / ✓ admin vitrine editar opens the page of that model` | pass |
| C5 | `run unit / ✓ ListaModelos shows the empty message` | pass |
| C6 | `run unit / ✓ ListaModelos hides the buttons from the reception` | pass |
| C6 | `run e2e / ✓ admin vitrine the reception sees the list without buttons` | pass |
| C7 | `run e2e / ✓ admin vitrine fits 360 px without side scroll` | pass |
| C8 | `run unit / ✓ FormModelo has every field and none for price` | pass |
| C8 | `run e2e / ✓ admin vitrine the new model form has every field` | pass |
| C9 | `run db / ok save_model: cria oculto e no fim da ordem` | pass |
| C9 | `run unit / ✓ salvarModelo sends a new model to its page` | pass |
| C9 | `run e2e / ✓ admin vitrine a new model is saved hidden and opens its page` | pass |
| C10 | `run db / ok save_model: um app inválido deixa tudo como estava` | pass |
| C10 | `run unit / ✓ salvarModelo saves an edit` | pass |
| C10 | `run e2e / ✓ admin vitrine an edit saves fields and apps` | pass |
| C11 | `run e2e / ✓ admin vitrine an edit shows on the public pages` | pass |
| C12 | `run unit / ✓ validarModelo requires name and summary` | pass |
| C12 | `run unit / ✓ FormModelo shows the required message and keeps the text` | pass |
| C13 | `run unit / ✓ validarModelo refuses each field over its limit` | pass |
| C13 | `run unit / ✓ FormModelo shows the limit next to the field` | pass |
| C14 | `run unit / ✓ validarModelo refuses the reserved address` | pass |
| C14 | `run unit / ✓ salvarModelo shows the repeated name in the form` | pass |
| C14 | `run e2e / ✓ admin vitrine a repeated name is refused` | pass |
| C15 | `run unit / ✓ validarModelo refuses a forbidden term in every text field` | pass |
| C15 | `run unit / ✓ FormModelo highlights the forbidden term and keeps the text` | pass |
| C15 | `run e2e / ✓ admin vitrine teste gratis is refused with the term highlighted` | pass |
| C15 | `run e2e / ✓ admin vitrine a refused save takes the last success away` | pass |
| C16 | `run db / ok save_model: recusa a versão antiga` | pass |
| C16 | `run unit / ✓ salvarModelo refuses an old version` | pass |
| C16 | `run e2e / ✓ admin vitrine an edit made in another window is refused` | pass |
| C17 | `run db / ok save_model: a recepção não grava` | pass |
| C17 | `run unit / ✓ salvarModeloAction refuses the reception` | pass |
| C17 | `run unit / ✓ mostrarAction refuses the reception` | pass |
| C17 | `run unit / ✓ ocultarAction refuses the reception` | pass |
| C17 | `run unit / ✓ enviarFotoAction refuses the reception` | pass |
| C17 | `run unit / ✓ salvarDescricaoAction refuses the reception` | pass |
| C17 | `run unit / ✓ removerFotoAction refuses the reception` | pass |
| C17 | `run e2e / ✓ admin vitrine the reception cannot open the form` | pass |
| C18 | `run db / ok save_model: o registro guarda quem fez e a mudança` | pass |
| C18 | `run db / ok save_model: os apps marcados ficam no registro` | pass |
| C19 | `run unit / ✓ mostrarModelo activates a model with a photo` | pass |
| C19 | `run e2e / ✓ admin vitrine show puts the model on the public page` | pass |
| C20 | `run db / ok fotos: modelo sem foto não ativa` | pass |
| C20 | `run unit / ✓ mostrarModelo refuses a model without photo` | pass |
| C20 | `run e2e / ✓ admin vitrine a model without photo stays hidden` | pass |
| C21 | `run unit / ✓ ocultarModelo hides the model` | pass |
| C21 | `run e2e / ✓ admin vitrine hide removes the model and its page answers 404` | pass |
| C22 | `run e2e / ✓ admin vitrine a featured model returns to the home` | pass |
| C23 | `run db / ok save_model: a edição não muda endereço, ordem, destaque nem ativo` | pass |
| C23 | `run e2e / ✓ admin vitrine a new name keeps the address` | pass |
| C24 | `run unit / ✓ FotosDoModelo lists the photos in order with their controls` | pass |
| C24 | `run e2e / ✓ admin fotos the page lists the photos of the model` | pass |
| C25 | `run unit / ✓ enderecoDaFoto resolves storage public and full addresses` | pass |
| C25 | `run unit / ✓ enviarFoto saves the photo at the end` | pass |
| C25 | `run e2e / ✓ admin fotos a sent photo shows on the public page` | pass |
| C26 | `run unit / ✓ validarDescricao refuses an empty description` | pass |
| C26 | `run unit / ✓ FormFoto shows the missing description` | pass |
| C26 | `run e2e / ✓ admin fotos a photo without description is refused` | pass |
| C26 | `run e2e / ✓ admin fotos a refused photo takes the last success away` | pass |
| C27 | `run unit / ✓ validarDescricao refuses a long text and a forbidden term` | pass |
| C27 | `run unit / ✓ FormFoto highlights the forbidden term` | pass |
| C27 | `run unit / ✓ FotosDoModelo shows the refused description next to its photo` | pass |
| C28 | `run unit / ✓ prepararFoto refuses other content under a jpg name` | pass |
| C28 | `run unit / ✓ prepararFoto refuses more than 4 MB` | pass |
| C28 | `run unit / ✓ FormFoto refuses a big file before sending` | pass |
| C28 | `run e2e / ✓ admin fotos a text file and a big photo are refused` | pass |
| C29 | `run unit / ✓ enviarFoto saves nothing when the storage fails` | pass |
| C29 | `run unit / ✓ enviarFoto deletes the file when the row fails` | pass |
| C29 | `run unit / ✓ FormFoto shows the failed sending` | pass |
| C30 | `run unit / ✓ FotosDoModelo asks before removing` | pass |
| C30 | `run e2e / ✓ admin fotos removing asks first` | pass |
| C31 | `run unit / ✓ removerFoto deletes the row and then the sent file` | pass |
| C31 | `run unit / ✓ removerFoto keeps the files of the site` | pass |
| C31 | `run e2e / ✓ admin fotos a removed photo leaves the model and the storage` | pass |
| C32 | `run db / ok fotos: a última foto de um modelo ativo não sai` | pass |
| C32 | `run unit / ✓ removerFoto explains the only photo of an active model` | pass |
| C32 | `run e2e / ✓ admin fotos the only photo of an active model stays` | pass |
| C33 | `run unit / ✓ salvarDescricao saves the description` | pass |
| C33 | `run unit / ✓ salvarDescricao does not report a removed photo as saved` | pass |
| C33 | `run e2e / ✓ admin fotos the description of a photo removed elsewhere is not saved` | pass |
| C33 | `run e2e / ✓ admin fotos a new description is saved` | pass |
| C34 | `run db / ok fotos: a nona foto é recusada` | pass |
| C34 | `run unit / ✓ enviarFoto refuses the ninth photo` | pass |
| C35 | `run unit / ✓ prepararFoto drops location and camera` | pass |
| C36 | `run unit / ✓ listarLeads orders from the newest` | pass |
| C36 | `run e2e / ✓ admin leads lists from the newest to the oldest` | pass |
| C36 | `browser captures/admin-leads.running.png` | pass |
| C37 | `run unit / ✓ mascararComFinal shows the area code the first and the last four digits` | pass |
| C37 | `run unit / ✓ origemDoLead prefers the campaign and names each page` | pass |
| C37 | `run unit / ✓ ListaLeads shows every field and the five statuses` | pass |
| C37 | `run e2e / ✓ admin leads a lead sent from the site shows source model and time` | pass |
| C38 | `run unit / ✓ ListaLeads shows sem modelo` | pass |
| C39 | `run unit / ✓ inicioDaSemana starts on monday in campo grande` | pass |
| C39 | `run unit / ✓ ListaLeads writes one and many of the week` | pass |
| C39 | `run e2e / ✓ admin leads counts the leads of the week` | pass |
| C40 | `run unit / ✓ ListaLeads opens the conversation in another tab` | pass |
| C40 | `run e2e / ✓ admin leads whatsapp opens the conversation` | pass |
| C41 | `run unit / ✓ ListaLeads shows anteriores and proximos only when there is a page` | pass |
| C41 | `run e2e / ✓ admin leads 51 leads take two pages` | pass |
| C42 | `run unit / ✓ ListaLeads shows the empty message` | pass |
| C43 | `run db / ok leads: anon e conta sem perfil não leem nada` | pass |
| C43 | `run e2e / ✓ admin leads without an account goes to the login` | pass |
| C44 | `run e2e / ✓ admin leads fits 360 px without side scroll` | pass |
| C45 | `run unit / ✓ Vitrine shows the notice when the database is out` | pass |
| C45 | `run unit / ✓ Leads shows the notice when the database is out` | pass |
| C46 | `run unit / ✓ salvarModelo keeps the text when the database is out` | pass |
| C46 | `run unit / ✓ FormModelo shows the save failure and keeps the text` | pass |
| C47 | `run e2e / ✓ admin vitrine an expired session goes to the login and saves nothing` | pass |
| C48 | `run db / ok save_model: o mesmo envio duas vezes cria um modelo` | pass |
| C48 | `run unit / ✓ salvarModelo saves once when sent twice` | pass |
| C49 | `run unit / ✓ listarLeads opens the last page there is` | pass |
| C49 | `run unit / ✓ listarLeads opens the last page when the total is exactly 50` | pass |
| C50 | `run unit / ✓ EditarModelo shows not found and the way back` | pass |
| C50 | `run e2e / ✓ admin vitrine a missing model shows not found` | pass |
| C51 | `run e2e / ✓ admin vitrine the whole registration works without javascript` | pass |
| C51 | `run e2e / ✓ admin fotos a big photo without javascript comes back with the reason` | pass |
| C51 | `run e2e / ✓ admin fotos a refused photo takes the last success away without javascript` | pass |
| C51 | `run unit / ✓ adminProxy sends a photo over the server limit back to the model with the reason` | pass |
| C51 | `run e2e / ✓ admin leads the list works without javascript` | pass |
| C52 | `run e2e / ✓ admin vitrine every page has no axe violations 44 px targets and 18 px text` | pass |
| C52 | `run e2e / ✓ admin leads has no axe violations 44 px targets and 18 px text` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run e2e` - exit 0

```
  ✓  23 [vitrine-admin] › e2e/admin-vitrine.spec.ts:398:7 › admin vitrine › every page has no axe violations 44 px targets and 18 px text (6.3s)
  ✓  24 [vitrine-admin] › e2e/admin-vitrine.spec.ts:443:7 › admin fotos › the page lists the photos of the model (867ms)
  ✓  25 [vitrine-admin] › e2e/admin-vitrine.spec.ts:456:7 › admin fotos › a sent photo shows on the public page (1.7s)
  ✓  26 [vitrine-admin] › e2e/admin-vitrine.spec.ts:487:7 › admin fotos › a photo without description is refused (996ms)
  ✓  27 [vitrine-admin] › e2e/admin-vitrine.spec.ts:496:7 › admin fotos › a text file and a big photo are refused (2.8s)
  ✓  28 [vitrine-admin] › e2e/admin-vitrine.spec.ts:516:7 › admin fotos › a big photo without javascript comes back with the reason (1.9s)
  ✓  29 [vitrine-admin] › e2e/admin-vitrine.spec.ts:530:9 › admin fotos › a refused photo takes the last success away (1.6s)
  ✓  30 [vitrine-admin] › e2e/admin-vitrine.spec.ts:530:9 › admin fotos › a refused photo takes the last success away without javascript (1.3s)
  ✓  31 [vitrine-admin] › e2e/admin-vitrine.spec.ts:546:7 › admin fotos › the description of a photo removed elsewhere is not saved (1.1s)
  ✓  32 [vitrine-admin] › e2e/admin-vitrine.spec.ts:561:7 › admin fotos › removing asks first (1.1s)
  ✓  33 [vitrine-admin] › e2e/admin-vitrine.spec.ts:575:7 › admin fotos › a removed photo leaves the model and the storage (1.5s)
  ✓  34 [vitrine-admin] › e2e/admin-vitrine.spec.ts:592:7 › admin fotos › the only photo of an active model stays (1.1s)
  ✓  35 [vitrine-admin] › e2e/admin-vitrine.spec.ts:608:7 › admin fotos › a new description is saved (1.1s)

  35 passed (52.8s)
```

`Run unit` - exit 0

```

stderr | src/lib/admin/agenda/mudar-status.test.ts > mudarStatus > keeps the cancellation when the patient has no email
[email] cancelamento 11111111-1111-4111-8111-111111111111 falhou: sem-email

stderr | src/lib/admin/leads/leitura.test.ts > listarLeads > opens the last page there is
GoTrueClient@sb-banco-auth-token:1 (2.120.0) 2026-12-22T23:02:49.666Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/lib/admin/leads/leitura.test.ts > listarLeads > opens the last page when the total is exactly 50
GoTrueClient@sb-banco-auth-token:2 (2.120.0) 2026-12-22T23:02:49.670Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/lib/admin/leads/leitura.test.ts > listarLeads > throws when the database fails
GoTrueClient@sb-banco-auth-token:3 (2.120.0) 2026-12-22T23:02:49.672Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.

stderr | src/lib/admin/leads/leitura.test.ts > contarNovosDaSemana > counts every status since monday
GoTrueClient@sb-banco-auth-token:4 (2.120.0) 2026-12-22T23:02:49.675Z Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.
```

`Run db` - exit 0

```
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0023_blog_listagem.test.sql:76: NOTICE:  text-search query contains only stop words or doesn't contain lexemes, ignored
psql:/home/user/lucianadelmondes/supabase/tests/0024_blog_seed.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0026_rate_limit_leitura.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0027_rate_limit_instante.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0029_status_agendamento.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0030_save_availability.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0031_fotos_do_modelo.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0032_save_model.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/lucianadelmondes/supabase/tests/0033_leads_leitura.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```
