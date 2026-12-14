# E4 Modelo de dados verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 267142f
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `supabase/tests/0006_papeis.test.sql` `app_role has exactly admin and recepcao and profiles exists` | yes |
| C2 | `supabase/tests/0006_papeis.test.sql` `anon is neither staff nor admin` | yes |
| C3 | `supabase/tests/0006_papeis.test.sql` `recepcao is staff and not admin` | yes |
| C4 | `supabase/tests/0006_papeis.test.sql` `admin is staff and admin` | yes |
| C5 | `supabase/tests/0006_papeis.test.sql` `a user without profile is neither staff nor admin` | yes |
| C6 | `supabase/tests/0006_papeis.test.sql` `recepcao reads only its own profile and cannot change profiles` | yes |
| C7 | `supabase/tests/0007_settings.test.sql` `a second settings row is rejected` | yes |
| C8 | `supabase/tests/0007_settings.test.sql` `settings row has the site data and the agenda defaults` | yes |
| C9 | `supabase/tests/0007_settings.test.sql` `anon reads public_settings with crfa only when show_crfa` | no - dos campos públicos só confere `cnpj`, e dos privados só a ausência de 4 colunas; a lista de colunas da view não é fixada, e `getPublicSettings` completa campo ausente com `site.ts`, então uma coluna pública a menos (ou `geo_lat` a mais) passa em toda a suíte |
| C10 | `supabase/tests/0007_settings.test.sql` `anon cannot read settings` | yes |
| C11 | `supabase/tests/0007_settings.test.sql` `recepcao reads settings and cannot update it` | yes |
| C12 | `e2e/settings.spec.ts` `footer shows the clinic data read from public_settings` | yes |
| C13 | `supabase/tests/0014_audit_log.test.sql` `every audited table writes one audit row with actor action table and id` | yes |
| C14 | `supabase/tests/0014_audit_log.test.sql` `audit rows of personal data tables hold only the changed column names` | no - só exercita `update`; os ramos de `insert` e `delete` do trigger em `patients`, `appointments` e `leads` podem gravar valores sem que o teste falhe |
| C15 | `supabase/tests/0014_audit_log.test.sql` `audit rows of other tables hold the values before and after` | yes |
| C16 | `supabase/tests/0014_audit_log.test.sql` `no session can update or delete audit rows` | yes |
| C17 | `supabase/tests/0014_audit_log.test.sql` `only admin reads audit_log` | yes |
| C18 | `supabase/tests/0015_limpeza.test.sql` `cleanup deletes audit rows older than 12 months` | yes |
| C19 | `supabase/tests/0008_blog.test.sql` `blog tables exist` | yes |
| C20 | `supabase/tests/0008_blog.test.sql` `anon reads only published posts whose time has come` | yes |
| C21 | `supabase/tests/0008_blog.test.sql` `anon reads post links only of readable posts` | yes |
| C22 | `supabase/tests/0008_blog.test.sql` `published or scheduled post without published_at is rejected` | yes |
| C23 | `supabase/tests/0008_blog.test.sql` `media with empty alt is rejected` | yes |
| C24 | `supabase/tests/0009_storage_media.test.sql` `the public media bucket exists and only admin uploads to it` | yes |
| C25 | `supabase/tests/0008_blog.test.sql` `search finds a post by a word of its title` | yes |
| C26 | `supabase/tests/0012_agenda_agendamentos.test.sql` `agenda tables exist` | yes |
| C27 | `supabase/tests/0012_agenda_agendamentos.test.sql` `overlapping appointments are rejected` | yes |
| C28 | `supabase/tests/0012_agenda_agendamentos.test.sql` `back to back appointments are accepted` | yes |
| C29 | `supabase/tests/0012_agenda_agendamentos.test.sql` `a cancelled appointment frees its range` | yes |
| C30 | `supabase/tests/0012_agenda_agendamentos.test.sql` `appointment ending at or before its start is rejected` | yes |
| C31 | `supabase/tests/0011_agenda_regras.test.sql` `block or rule ending at or before its start is rejected` | yes |
| C32 | `supabase/tests/0011_agenda_regras.test.sql` `availability rule with weekday outside 0 to 6 is rejected` | yes |
| C33 | `supabase/tests/0012_agenda_agendamentos.test.sql` `patients has no clinical column and requires consent_at` | yes |
| C34 | `supabase/tests/0012_agenda_agendamentos.test.sql` `anon reads only active online appointment types and nothing else of the agenda` | yes |
| C35 | `supabase/tests/0012_agenda_agendamentos.test.sql` `recepcao manages patients appointments and blocks and only reads rules and types` | yes |
| C36 | `supabase/tests/0012_agenda_agendamentos.test.sql` `booking_tokens is closed to every session but service role` | yes |
| C37 | `supabase/tests/0010_depoimentos.test.sql` `testimonial without authorization is rejected` | yes |
| C38 | `supabase/tests/0010_depoimentos.test.sql` `anon reads only visible testimonials` | yes |
| C39 | `supabase/tests/0010_depoimentos.test.sql` `recepcao reads testimonials and cannot change them` | yes |
| C40 | `supabase/tests/0016_matriz_rls.test.sql` `every public table has row level security` | yes |
| C41 | `supabase/tests/0016_matriz_rls.test.sql` `the rls matrix holds for every table and role` | yes |
| C42 | `supabase/tests/0013_catalogo_equipe.test.sql` `recepcao reads the catalog and cannot change it` | yes |
| C43 | `supabase/tests/0013_catalogo_equipe.test.sql` `recepcao reads and updates leads but cannot insert or delete` | yes |
| C44 | `supabase/tests/0016_matriz_rls.test.sql` `anon has no write policy on any table` | yes |
| C45 | `supabase/tests/0005_seed.test.sql` `seed creates categories appointment types and local rules` | yes |
| C46 | `e2e/pages.spec.ts` `site pages render header footer and whatsapp` | no - não confere o status da resposta e não visita as landings (`LANDING_PAGES`); o 404 de `aparelhos-auditivos/[modelo]` é desenhado dentro do layout `(site)`, com cabeçalho, rodapé e WhatsApp, então um modelo do seed que sumisse daria 404 e o teste passaria |
| C47 | `supabase/tests/0015_limpeza.test.sql` `a daily cleanup job is scheduled` | yes |
| C48 | `supabase/tests/0015_limpeza.test.sql` `cleanup deletes old rate limits and long expired tokens` | yes |
| C49 | `supabase/tests/0015_limpeza.test.sql` `cleanup keeps recent rate limits and valid tokens` | yes |
| C50 | `supabase/tests/0013_catalogo_equipe.test.sql` `staff cannot mark a fourth featured model` | yes |
| C51 | `supabase/tests/0006_papeis.test.sql` `a deleted profile is no longer staff` | yes |
| C52 | `supabase/tests/0008_blog.test.sql` `anon reads a post published exactly now` | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| C46 não prova que as páginas públicas respondem 200 depois do `pnpm db:reset` (DB-08 AC2) | `e2e/pages.spec.ts:69` faz `page.goto(path)` sem ler a resposta e percorre só `SITE_PAGES`; `src/app/(site)/aparelhos-auditivos/[modelo]/not-found.tsx` desenha o 404 com o cabeçalho e o rodapé do layout `(site)` e o `FloatingWhatsApp`, que é o que o teste confere | guardar a resposta de cada `page.goto` e conferir `status()` 200 em `SITE_PAGES` e `LANDING_PAGES` (no teste do C46 ou num teste novo nomeado na prova) | ea5c7b5; C46 |
| C9 não fixa quais campos a view `public_settings` devolve (DB-02 AC3) | `0007_settings.test.sql:58-69` confere `cnpj`, `crfa` e a ausência de `notification_email` e de 3 colunas da agenda; nenhuma outra coluna é verificada. Em `src/lib/settings.ts` o valor ausente cai em `SITE`, então uma coluna pública retirada da view também não quebra o e2e. A view hoje está certa (exemplo próprio: 20 colunas, as de `PublicSettings`) | comparar a lista ordenada de colunas de `public_settings` com os 20 campos de `PublicSettings` e conferir o valor lido pelo anônimo contra a linha de `settings` | ea5c7b5; C9 |
| C14 só cobre `update`; o "nunca os valores" de DB-03 AC2 não é testado em `insert` e `delete` | `0014_audit_log.test.sql:89-96` lê só as linhas de `update` de `patients`, `appointments` e `leads`; o ramo `tg_op = 'INSERT'` de `write_audit_log` (`0015_audit_log.sql`) é outro caminho. Exemplo próprio a 267142f: insert de paciente pela recepção e delete pelo admin, insert e delete de lead, gravaram `{"columns": [...]}` e `{"columns": []}` sem valor (correto hoje, sem teste que o segure) | acrescentar ao C14 um insert e um delete por sessão da equipe em `patients` e `leads` (e um em `appointments`), conferindo o `diff` exato e que nenhum valor aparece | ea5c7b5; C14 |
| `media.alt` só com tab, quebra de linha ou espaço não separável é aceito (DB-04 AC5) | o check é `length(btrim(alt)) > 0` (`0009_blog.sql`), e `btrim` sem segundo argumento tira só o espaço comum. O próprio C23 trata `'   '` como vazio. Exemplo próprio a 267142f: `insert into public.media (storage_path, alt) values ('v/tab.webp', E'\t')` devolveu `INSERT 0 1`; o mesmo com `E'\n'` e `E' '` | trocar o check por um que recuse texto feito só de espaço em branco (por exemplo `alt ~ '[^[:space:] ]'`) e acrescentar `E'\t'` e `E'\n'` ao teste do C23 | ea5c7b5; C23 |
| A célula da recepção em `post_tags, post_models` foi trocada na matriz dentro do próprio diff, sem decisão registrada | `git diff ffd7785..267142f -- docs/plan/DATA-MODEL.md`: a linha passou de `L` para `L do post publicado` na coluna recepcao; o spec (DB-07 AC2) aponta para essa matriz, a AD-031 não trata disso, e o C41 confere a versão nova. A implementação (`0009_blog.sql`, política `todos leem tags de post legível`) segue a versão nova | registrar a mudança numa AD confirmada pelo usuário (a matriz antiga era incoerente com "L publicados" em `posts`), ou voltar a célula para `L` e dar à recepção a leitura de todas as ligações | 4369541 (AD-032); C41 |
