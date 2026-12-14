# e04-modelo-de-dados proofs

**HEAD**: 78b9191
**Tree**: clean
**Shell**: /bin/sh
**Result**: 55 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run db / ok app_role has exactly admin and recepcao and profiles exists` | pass |
| C2 | `run db / ok anon is neither staff nor admin` | pass |
| C3 | `run db / ok recepcao is staff and not admin` | pass |
| C4 | `run db / ok admin is staff and admin` | pass |
| C5 | `run db / ok a user without profile is neither staff nor admin` | pass |
| C6 | `run db / ok recepcao reads only its own profile and cannot change profiles` | pass |
| C7 | `run db / ok a second settings row is rejected` | pass |
| C8 | `run db / ok settings row has the site data and the agenda defaults` | pass |
| C9 | `run db / ok anon reads public_settings with crfa only when show_crfa` | pass |
| C10 | `run db / ok anon cannot read settings` | pass |
| C11 | `run db / ok recepcao reads settings and cannot update it` | pass |
| C12 | `run e2e / ✓ footer shows the clinic data read from public_settings` | pass |
| C13 | `run db / ok every audited table writes one audit row with actor action table and id` | pass |
| C14 | `run db / ok audit rows of personal data tables hold only the changed column names` | pass |
| C15 | `run db / ok audit rows of other tables hold the values before and after` | pass |
| C16 | `run db / ok no session can update or delete audit rows` | pass |
| C17 | `run db / ok only admin reads audit_log` | pass |
| C18 | `run db / ok cleanup deletes audit rows older than 12 months` | pass |
| C19 | `run db / ok blog tables exist` | pass |
| C20 | `run db / ok anon reads only published posts whose time has come` | pass |
| C21 | `run db / ok anon reads post links only of readable posts` | pass |
| C22 | `run db / ok published or scheduled post without published_at is rejected` | pass |
| C23 | `run db / ok media with empty alt is rejected` | pass |
| C24 | `run db / ok the public media bucket exists and only admin uploads to it` | pass |
| C25 | `run db / ok search finds a post by a word of its title` | pass |
| C26 | `run db / ok agenda tables exist` | pass |
| C27 | `run db / ok overlapping appointments are rejected` | pass |
| C28 | `run db / ok back to back appointments are accepted` | pass |
| C29 | `run db / ok a cancelled appointment frees its range` | pass |
| C30 | `run db / ok appointment ending at or before its start is rejected` | pass |
| C31 | `run db / ok block or rule ending at or before its start is rejected` | pass |
| C32 | `run db / ok availability rule with weekday outside 0 to 6 is rejected` | pass |
| C33 | `run db / ok patients has no clinical column and requires consent_at` | pass |
| C34 | `run db / ok anon reads only active online appointment types and nothing else of the agenda` | pass |
| C35 | `run db / ok recepcao manages patients appointments and blocks and only reads rules and types` | pass |
| C36 | `run db / ok booking_tokens is closed to every session but service role` | pass |
| C37 | `run db / ok testimonial without authorization is rejected` | pass |
| C38 | `run db / ok anon reads only visible testimonials` | pass |
| C39 | `run db / ok recepcao reads testimonials and cannot change them` | pass |
| C40 | `run db / ok every public table has row level security` | pass |
| C41 | `run db / ok the rls matrix holds for every table and role` | pass |
| C42 | `run db / ok recepcao reads the catalog and cannot change it` | pass |
| C43 | `run db / ok recepcao reads and updates leads but cannot insert or delete` | pass |
| C44 | `run db / ok anon has no write policy on any table` | pass |
| C45 | `run db / ok seed creates categories appointment types and local rules` | pass |
| C46 | `run e2e / ✓ site pages render header footer and whatsapp` | pass |
| C47 | `run db / ok a daily cleanup job is scheduled` | pass |
| C48 | `run db / ok cleanup deletes old rate limits and long expired tokens` | pass |
| C49 | `run db / ok cleanup keeps recent rate limits and valid tokens` | pass |
| C50 | `run db / ok staff cannot mark a fourth featured model` | pass |
| C51 | `run db / ok a deleted profile is no longer staff` | pass |
| C52 | `run db / ok anon reads a post published exactly now` | pass |
| Build | `pnpm build` | pass |
| Build | `pnpm typecheck` | pass |
| Build | `pnpm lint` | pass |

## Output

`Run db` - exit 0

```
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0002_catalogo.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0003_leads.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0004_rate_limits.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0005_seed.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0006_papeis.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0007_settings.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0008_blog.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0009_storage_media.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0010_depoimentos.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0011_agenda_regras.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0012_agenda_agendamentos.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0013_catalogo_equipe.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0014_audit_log.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0015_limpeza.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
psql:/home/user/plenitude-centro-auditivo/supabase/tests/0016_matriz_rls.test.sql:2: NOTICE:  extension "pgtap" already exists, skipping
```

`Run e2e` - exit 0

```
  ✓   94 [chromium] › e2e/servicos.spec.ts:130:7 › tampoes › tampoes shows the four uses (252ms)
  ✓   95 [chromium] › e2e/servicos.spec.ts:139:7 › tampoes › tampoes ends with whatsapp naming custom earplugs and the cta (291ms)
  ✓   96 [chromium] › e2e/servicos.spec.ts:152:7 › servicos › servicos lists the four services with avaliacao featured (367ms)
  ✓   97 [chromium] › e2e/smoke.spec.ts:4:7 › smoke › home answers 200 on the production build (339ms)
  ✓   99 [chromium] › e2e/vitrine.spec.ts:124:7 › vitrine › vitrine ends with the scheduling button (280ms)
  ✓   98 [chromium] › e2e/vitrine.spec.ts:67:7 › vitrine › vitrine shows one card per active model linking to its page (519ms)
  ✓  100 [chromium] › e2e/vitrine.spec.ts:133:7 › vitrine › vitrine hero keeps the beltone seal on the button line (425ms)
  ✓  102 [chromium] › e2e/vitrine.spec.ts:151:7 › vitrine › vitrine apps section links to apps e acessorios (365ms)
  ✓  101 [chromium] › e2e/vitrine.spec.ts:84:7 › vitrine › vitrine each chip filters the grid and marks itself current (962ms)
  ✓  104 [chromium] › e2e/vitrine.spec.ts:104:7 › vitrine › vitrine todos shows every active model (537ms)
  ✓  105 [chromium] › e2e/vitrine.spec.ts:113:7 › vitrine › vitrine shows the indication notice under the grid (398ms)
  ✓  103 [chromium] › e2e/vitrine.spec.ts:163:9 › vitrine › without javascript › vitrine filters work without javascript (1.3s)
  ✓  106 [settings] › e2e/settings.spec.ts:6:7 › settings › footer shows the clinic data read from public_settings (525ms)

  106 passed (1.3m)
```
