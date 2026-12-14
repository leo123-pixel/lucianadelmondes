# E4 Modelo de dados Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: none - o desenho está em `docs/plan/DATA-MODEL.md`, que o spec cita
**Status**: Approved
**Approved**: 2026-12-14 - user: "Leonardo aprova as 15 tarefas do E4, com execução aqui mesmo, uma tarefa por vez, como você recomendou. Pode começar." (mensagem de outra sessão dele, enviada com o Allow dele)
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run db**: `pnpm db:test`
**Run e2e**: `pnpm exec playwright test --reporter=list`

Depende de E3 concluído (AD-030). Tudo roda no Supabase local; nada vai ao banco remoto. Nenhuma tela nova: não há captura nem sub-agente de telas neste épico.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md` (RLS em todas as tabelas, `supabase test db`), AD-009, `tasks.md` do E3, lições confirmadas L-012 e L-017.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migrations (`supabase/migrations/*.sql`) | integration (pgTAP) | Cada critério do spec com uma asserção; cada célula da matriz RLS com anônimo, usuário sem perfil, recepção e admin; casos que devem passar e que devem falhar | `supabase/tests/*.test.sql` | `pnpm db:test` |
| Seed (`supabase/seed.sql`) | integration (pgTAP) | Contagens e valores de Q33 e Q34 | `supabase/tests/*.test.sql` | `pnpm db:test` |
| Tipos gerados (`src/lib/supabase/types.ts`) | none | Build gate only | - | `pnpm typecheck` |
| Leitura de settings (`src/lib/settings.ts`) | e2e | Página real lendo a view (L-012) | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Documentação (`docs/plan/*.md`) | none | - | - | - |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| DB | Tarefas de migration e seed | `pnpm db:reset && pnpm db:test && pnpm test` |
| Full | Tarefas com e2e | `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e` |
| Build | Fim de fase e tarefas de tipos ou documentação | `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

Phases are ordered and run sequentially - each phase completes before the next begins, and tasks within a phase execute in order.

### Phase 1: Acesso e dados da clínica

```
T1 → T2 → T3 → T4
```

### Phase 2: Blog e depoimentos

```
T4 → T5 → T6 → T7
```

### Phase 3: Agenda

```
T7 → T8 → T9
```

### Phase 4: Permissões, registro e limpeza

```
T9 → T10 → T11 → T12 → T13
```

### Phase 5: Seed e documentação

```
T13 → T14 → T15
```

---

## Task Breakdown

### T1: Papéis e perfis

**What**: Migration com o enum `app_role` (`admin`, `recepcao`), a tabela `profiles` (DATA-MODEL), as funções `is_staff()` e `is_admin()` (`security definer`, `stable`, `search_path` fixo) e as políticas de `profiles`; o teste pgTAP no mesmo passo, com sessões simuladas por `request.jwt.claims`.
**Where**: `supabase/migrations/0007_papeis.sql`
**Depends on**: None
**Reuses**: `supabase/migrations/0002_catalogo.sql` (`set_updated_at`), `supabase/tests/0003_leads.test.sql`
**Requirement**: DB-01

**Done when**:

- [x] Cobre C1 a C6 e C51 em `supabase/tests/0006_papeis.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): papéis, perfis e funções de acesso [E4-01/T1]`

---

### T2: Configurações da clínica

**What**: Migration com `settings` (linha única por check), a linha criada com os dados de `src/content/site.ts` e os valores de Q34, as políticas de recepção e admin e a view `public_settings` com o `crfa` só quando `show_crfa`; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0008_settings.sql`
**Depends on**: T1
**Reuses**: `src/content/site.ts` (valores), `supabase/migrations/0007_papeis.sql`
**Requirement**: DB-02

**Done when**:

- [x] Cobre C7 a C11 em `supabase/tests/0007_settings.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): settings e view pública [E4-02/T2]`

---

### T3: Tipos gerados

**What**: Regenerar os tipos do Supabase com as tabelas e a view novas.
**Where**: `src/lib/supabase/types.ts`
**Depends on**: T2
**Reuses**: `pnpm db:types`

**Done when**:

- [x] `pnpm db:types` roda e o arquivo traz `profiles`, `settings` e `public_settings`
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: none
**Gate**: Build
**Commit**: `chore(e04): tipos do banco com settings e perfis [E4-02/T3]`

---

### T4: Rodapé lido do banco

**What**: Teste e2e que muda um campo público em `settings` pelo service role, confere que o rodapé mostra o valor novo e restaura o original; ajuste em `src/lib/settings.ts` só se a leitura da view falhar.
**Where**: `e2e/settings.spec.ts`
**Depends on**: T3
**Reuses**: `e2e/db.ts` (`serviceClient`), `src/lib/settings.ts`
**Requirement**: DB-02

**Done when**:

- [x] Cobre C12 em `e2e/settings.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e04): rodapé lê os dados da clínica do banco [E4-02/T4]`

---

### T5: Tabelas do blog

**What**: Migration com `categories`, `tags`, `posts` (enum `post_status`, coluna `search` gerada em `portuguese`, check de `published_at` para publicado e agendado), `post_tags`, `post_models` e `media` (`alt` não vazio), com as políticas da matriz; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0009_blog.sql`
**Depends on**: T4
**Reuses**: `supabase/migrations/0007_papeis.sql`
**Requirement**: DB-04

**Done when**:

- [x] Cobre C19 a C23, C25 e C52 em `supabase/tests/0008_blog.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): tabelas do blog com RLS [E4-03/T5]`

---

### T6: Bucket de mídia

**What**: Migration que cria o bucket público `media` e as políticas de `storage.objects`: leitura pública, envio, troca e exclusão só pelo admin; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0010_storage_media.sql`
**Depends on**: T5
**Reuses**: `supabase/migrations/0007_papeis.sql`
**Requirement**: DB-04

**Done when**:

- [x] Cobre C24 em `supabase/tests/0009_storage_media.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): bucket público de mídia [E4-03/T6]`

---

### T7: Depoimentos

**What**: Migration com `testimonials`, o check de autorização (`authorization_on_file = true` e `authorization_date` obrigatória) e as políticas da matriz; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0011_depoimentos.sql`
**Depends on**: T6
**Reuses**: `supabase/migrations/0007_papeis.sql`
**Requirement**: DB-06

**Done when**:

- [x] Cobre C37 a C39 em `supabase/tests/0010_depoimentos.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): depoimentos só com autorização [E4-08/T7]`

---

### T8: Regras da agenda

**What**: Migration com `appointment_types` (com `allows_presential` e `allows_teleconsult`), `availability_rules` (dia de 0 a 6, fim depois do início), `blocks` (fim depois do início) e `external_busy`, com as políticas da matriz; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0012_agenda_regras.sql`
**Depends on**: T7
**Reuses**: `supabase/migrations/0007_papeis.sql`
**Requirement**: DB-05

**Done when**:

- [x] Cobre C31 e C32 em `supabase/tests/0011_agenda_regras.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): tipos de atendimento, disponibilidade e bloqueios [E4-06/T8]`

---

### T9: Pacientes e agendamentos

**What**: Migration com `patients` (sem dado clínico, `consent_at` obrigatório), `appointments` (enum de status, modalidade, constraint de exclusão `btree_gist` sobre `tstzrange(starts_at, ends_at, '[)')` para status diferente de `cancelado`, fim depois do início) e `booking_tokens` (sem política para ninguém), com as políticas da matriz; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0013_agenda_agendamentos.sql`
**Depends on**: T8
**Reuses**: `supabase/migrations/0001_extensions.sql` (`btree_gist`), `supabase/migrations/0012_agenda_regras.sql`
**Requirement**: DB-05

**Done when**:

- [x] Cobre C26 a C30 e C33 a C36 em `supabase/tests/0012_agenda_agendamentos.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): pacientes, agendamentos sem sobreposição e tokens [E4-07/T9]`

---

### T10: Equipe no catálogo e nos leads

**What**: Migration com as políticas de recepção e admin nas tabelas do E3 (`hearing_aid_models`, `hearing_aid_media`, `apps_accessories`, `model_apps`, `leads`), conforme a matriz e a AD-016; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0014_catalogo_equipe.sql`
**Depends on**: T9
**Reuses**: `supabase/migrations/0002_catalogo.sql`, `supabase/migrations/0003_leads.sql`
**Requirement**: DB-07

**Done when**:

- [x] Cobre C42, C43 e C50 em `supabase/tests/0013_catalogo_equipe.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): recepção e admin no catálogo e nos leads [E4-04/T10]`

---

### T11: Registro de alterações

**What**: Migration com `audit_log` (append-only), a função de trigger que grava ator, ação, tabela e id, com os valores antes e depois ou só os nomes dos campos nas tabelas de dado pessoal (Q35), os triggers nas 10 tabelas auditadas e a política de leitura do admin; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0015_audit_log.sql`
**Depends on**: T10
**Reuses**: `supabase/migrations/0007_papeis.sql`
**Requirement**: DB-03

**Done when**:

- [x] Cobre C13 a C17 em `supabase/tests/0014_audit_log.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): registro de alterações sem copiar dado pessoal [E4-02/T11]`

---

### T12: Limpeza diária

**What**: Migration com a função de limpeza (`rate_limits` com mais de 1 dia, `booking_tokens` vencidos há mais de 30 dias, `audit_log` com mais de 12 meses) e o agendamento diário no `pg_cron`; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0016_limpeza.sql`
**Depends on**: T11
**Reuses**: `supabase/migrations/0004_rate_limits.sql`
**Requirement**: DB-09

**Done when**:

- [x] Cobre C18 e C47 a C49 em `supabase/tests/0015_limpeza.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e04): limpeza diária de dados temporários [E4-09/T12]`

---

### T13: Matriz RLS completa

**What**: Teste pgTAP que percorre a matriz de `docs/plan/DATA-MODEL.md` célula por célula (leitura, insert, update e delete para anônimo, recepção e admin em cada tabela), confere RLS ligada em toda tabela do `public` e nenhuma política de escrita para o `anon`.
**Where**: `supabase/tests/0016_matriz_rls.test.sql`
**Depends on**: T12
**Reuses**: os testes de T1 a T12

**Done when**:

- [x] Cobre C40, C41 e C44 em `supabase/tests/0016_matriz_rls.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `test(e04): matriz de permissões completa [E4-09/T13]`

---

### T14: Seed

**What**: Acrescentar ao seed as 6 categorias da AD-014, os 6 tipos de atendimento de Q33 e as regras de disponibilidade locais de Q34, mantendo os 8 modelos e os 3 apps; teste pgTAP das contagens e valores; tipos regenerados com as tabelas das fases 2 a 4.
**Where**: `supabase/seed.sql`
**Depends on**: T13
**Reuses**: `supabase/tests/0005_seed.test.sql`

**Done when**:

- [x] Cobre C45 em `supabase/tests/0005_seed.test.sql` e C46 na suíte e2e
- [x] `pnpm db:types` roda e o build passa
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: Build
**Commit**: `feat(e04): seed com categorias, tipos de atendimento e horários locais [E4-10/T14]`

---

### T15: Modelo de dados atualizado

**What**: Atualizar `docs/plan/DATA-MODEL.md`: janela deslizante do rate limit (AD-029), regras do `audit_log` (AD-031), tipos de atendimento e campos de agenda em `settings`, migrations que criaram cada tabela.
**Where**: `docs/plan/DATA-MODEL.md`
**Depends on**: T14
**Reuses**: `.specs/STATE.md` (AD-029, AD-031)

**Done when**:

- [x] O texto bate com as migrations 0002 a 0016
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`

**Tests**: none
**Gate**: Build
**Commit**: `docs(e04): modelo de dados atualizado com as decisões do E3 e do E4 [E4/T15]`

---

## Checks

**C1** - O enum de papéis tem só `admin` e `recepcao`, e `profiles` existe (DB-01, AC 1)
Proof: run db | ok app_role has exactly admin and recepcao and profiles exists

**C2** - Sessão anônima: `is_staff()` e `is_admin()` são `false` (DB-01, AC 2)
Proof: run db | ok anon is neither staff nor admin

**C3** - Recepção: `is_staff()` `true` e `is_admin()` `false` (DB-01, AC 3)
Proof: run db | ok recepcao is staff and not admin

**C4** - Admin: as duas funções `true` (DB-01, AC 4)
Proof: run db | ok admin is staff and admin

**C5** - Usuário logado sem perfil: as duas funções `false` (DB-01, AC 5)
Proof: run db | ok a user without profile is neither staff nor admin

**C6** - Recepção lê só o próprio perfil e não altera `profiles` (DB-01, AC 6)
Proof: run db | ok recepcao reads only its own profile and cannot change profiles

**C7** - Uma segunda linha em `settings` é recusada (DB-02, AC 1)
Proof: run db | ok a second settings row is rejected

**C8** - A linha de `settings` tem os dados de `site.ts`, 12 h, 24 h e 30 min (DB-02, AC 2)
Proof: run db | ok settings row has the site data and the agenda defaults

**C9** - `public_settings` devolve os campos públicos ao anônimo e `crfa` nulo com `show_crfa` desligado (DB-02, AC 3)
Proof: run db | ok anon reads public_settings with crfa only when show_crfa

**C10** - O anônimo não lê `settings` direto (DB-02, AC 4)
Proof: run db | ok anon cannot read settings

**C11** - Recepção lê `settings` e não altera (DB-02, AC 5)
Proof: run db | ok recepcao reads settings and cannot update it

**C12** - O rodapé mostra o valor lido de `public_settings` (DB-02, AC 6)
Proof: run e2e | ✓ footer shows the clinic data read from public_settings

**C13** - Alteração da equipe em cada uma das 10 tabelas auditadas grava uma linha com ator, ação, tabela e id (DB-03, AC 1)
Proof: run db | ok every audited table writes one audit row with actor action table and id

**C14** - Em `patients`, `appointments` e `leads` o log tem só os nomes dos campos (DB-03, AC 2)
Proof: run db | ok audit rows of personal data tables hold only the changed column names

**C15** - Nas demais tabelas auditadas o log tem o antes e o depois (DB-03, AC 3)
Proof: run db | ok audit rows of other tables hold the values before and after

**C16** - Nenhuma sessão altera ou apaga linha do `audit_log` (DB-03, AC 4)
Proof: run db | ok no session can update or delete audit rows

**C17** - Admin lê o `audit_log`; recepção e anônimo não (DB-03, AC 5)
Proof: run db | ok only admin reads audit_log

**C18** - A limpeza apaga linhas do `audit_log` com mais de 12 meses (DB-03, AC 6)
Proof: run db | ok cleanup deletes audit rows older than 12 months

**C19** - As tabelas do blog existem (DB-04, AC 1)
Proof: run db | ok blog tables exist

**C20** - O anônimo lê só post publicado com `published_at` não futuro (DB-04, AC 2)
Proof: run db | ok anon reads only published posts whose time has come

**C21** - O anônimo lê `post_tags` e `post_models` só de post que ele lê (DB-04, AC 3)
Proof: run db | ok anon reads post links only of readable posts

**C22** - Post publicado ou agendado sem `published_at` é recusado (DB-04, AC 4)
Proof: run db | ok published or scheduled post without published_at is rejected

**C23** - Mídia com `alt` vazio é recusada (DB-04, AC 5)
Proof: run db | ok media with empty alt is rejected

**C24** - O bucket público `media` existe e só o admin envia para ele (DB-04, AC 1 e AC 6)
Proof: run db | ok the public media bucket exists and only admin uploads to it

**C25** - A coluna `search` acha o post por uma palavra do título em português (DB-04, AC 7)
Proof: run db | ok search finds a post by a word of its title

**C26** - As tabelas da agenda existem (DB-05, AC 1)
Proof: run db | ok agenda tables exist

**C27** - Dois agendamentos não cancelados sobrepostos: o segundo é recusado (DB-05, AC 2)
Proof: run db | ok overlapping appointments are rejected

**C28** - Agendamentos encostados são aceitos (DB-05, AC 3)
Proof: run db | ok back to back appointments are accepted

**C29** - Depois de cancelar, o mesmo intervalo aceita outro agendamento (DB-05, AC 4)
Proof: run db | ok a cancelled appointment frees its range

**C30** - Agendamento com fim antes ou igual ao início é recusado (DB-05, AC 5)
Proof: run db | ok appointment ending at or before its start is rejected

**C31** - Bloqueio e regra com fim antes ou igual ao início são recusados (DB-05, AC 5)
Proof: run db | ok block or rule ending at or before its start is rejected

**C32** - Regra com dia fora de 0 a 6 é recusada (DB-05, AC 6)
Proof: run db | ok availability rule with weekday outside 0 to 6 is rejected

**C33** - `patients` não tem coluna clínica e exige `consent_at` (DB-05, AC 7)
Proof: run db | ok patients has no clinical column and requires consent_at

**C34** - O anônimo lê só tipos ativos e agendáveis online e nada mais da agenda (DB-05, AC 8)
Proof: run db | ok anon reads only active online appointment types and nothing else of the agenda

**C35** - Recepção lê, insere e altera pacientes e agendamentos, mexe em bloqueios e só lê regras e tipos (DB-05, AC 9)
Proof: run db | ok recepcao manages patients appointments and blocks and only reads rules and types

**C36** - `booking_tokens` não devolve linha a ninguém além do service role (DB-05, AC 10)
Proof: run db | ok booking_tokens is closed to every session but service role

**C37** - Depoimento sem autorização ou sem data é recusado (DB-06, AC 1)
Proof: run db | ok testimonial without authorization is rejected

**C38** - O anônimo lê só depoimento visível (DB-06, AC 2)
Proof: run db | ok anon reads only visible testimonials

**C39** - Recepção lê depoimentos e não altera (DB-06, AC 3)
Proof: run db | ok recepcao reads testimonials and cannot change them

**C40** - Toda tabela do `public` tem RLS ligada (DB-07, AC 1)
Proof: run db | ok every public table has row level security

**C41** - Cada célula da matriz RLS vale para anônimo, recepção e admin (DB-07, AC 2)
Proof: run db | ok the rls matrix holds for every table and role

**C42** - Recepção lê o catálogo e não altera (DB-07, AC 3)
Proof: run db | ok recepcao reads the catalog and cannot change it

**C43** - Recepção lê e altera leads, sem inserir nem apagar (DB-07, AC 4)
Proof: run db | ok recepcao reads and updates leads but cannot insert or delete

**C44** - O anônimo não tem política de insert, update ou delete em nenhuma tabela (DB-07, AC 5)
Proof: run db | ok anon has no write policy on any table

**C45** - O seed cria as 6 categorias, os 6 tipos com durações e modalidades de Q33, as regras locais de Q34, e mantém 8 modelos e 3 apps (DB-08, AC 1)
Proof: run db | ok seed creates categories appointment types and local rules

**C46** - Depois do `pnpm db:reset`, as páginas públicas respondem 200 (DB-08, AC 2)
Proof: run e2e | ✓ site pages render header footer and whatsapp

**C47** - Existe um job diário de limpeza no `pg_cron` (DB-09, AC 1)
Proof: run db | ok a daily cleanup job is scheduled

**C48** - A limpeza apaga `rate_limits` com mais de 1 dia e tokens vencidos há mais de 30 dias (DB-09, AC 2)
Proof: run db | ok cleanup deletes old rate limits and long expired tokens

**C49** - A limpeza mantém `rate_limits` da última hora e tokens válidos (DB-09, AC 3)
Proof: run db | ok cleanup keeps recent rate limits and valid tokens

**C50** - Um quarto destaque marcado pela equipe é recusado (Edge case 1)
Proof: run db | ok staff cannot mark a fourth featured model

**C51** - Perfil apagado: `is_staff()` volta a `false` (Edge case 2)
Proof: run db | ok a deleted profile is no longer staff

**C52** - Post com `published_at` igual ao instante atual é lido pelo anônimo (Edge case 3)
Proof: run db | ok anon reads a post published exactly now

---

## Handoff

**Settled mid-build:** execução inline, uma tarefa por vez (aprovação de 2026-12-14)
**Dispatched:** Verifier (sub-agente independente) em 2026-12-14 sobre 267142f, faixa ffd7785..267142f; sem sub-agente de telas (nenhum critério cita captura)
**Walked:** none - o épico não tem tela nova; a página que muda de fonte (rodapé) é provada pelo e2e de C12

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5

Phase 1:  T1 ------→ T2 ------→ T3 ------→ T4
Phase 2:  T5 ------→ T6 ------→ T7
Phase 3:  T8 ------→ T9
Phase 4:  T10 -----→ T11 -----→ T12 -----→ T13
Phase 5:  T14 -----→ T15
```

Execution is strictly sequential. 15 tasks pack into 2 batches; the user decides between sub-agents and inline execution at approval.

---

## Task Granularity Check

| Task | Scope | Status |
| --- | --- | --- |
| T1 a T2, T5 a T12 | 1 migration + o seu teste | ✅ Granular |
| T3 | 1 arquivo gerado | ✅ Granular |
| T4 | 1 teste e2e | ✅ Granular |
| T13 | 1 arquivo de teste | ✅ Granular |
| T14 | 1 seed + o seu teste e os tipos | ⚠️ Coeso |
| T15 | 1 documento | ✅ Granular |

## Diagram-Definition Cross-Check

| Task | Depends On (task body) | Diagram Shows | Status |
| --- | --- | --- | --- |
| T1 | None | início | ✅ |
| T2 | T1 | T1 → T2 | ✅ |
| T3 | T2 | T2 → T3 | ✅ |
| T4 | T3 | T3 → T4 | ✅ |
| T5 | T4 | Phase 1 → T5 | ✅ |
| T6 | T5 | T5 → T6 | ✅ |
| T7 | T6 | T6 → T7 | ✅ |
| T8 | T7 | Phase 2 → T8 | ✅ |
| T9 | T8 | T8 → T9 | ✅ |
| T10 | T9 | Phase 3 → T10 | ✅ |
| T11 | T10 | T10 → T11 | ✅ |
| T12 | T11 | T11 → T12 | ✅ |
| T13 | T12 | T12 → T13 | ✅ |
| T14 | T13 | Phase 4 → T14 | ✅ |
| T15 | T14 | T14 → T15 | ✅ |

## Test Co-location Validation

| Task | Code Layer Created/Modified | Matrix Requires | Task Says | Status |
| --- | --- | --- | --- | --- |
| T1, T2, T5 a T12 | Migrations | integration | integration | ✅ OK |
| T3 | Tipos gerados | none | none | ✅ OK |
| T4 | Leitura de settings | e2e | e2e | ✅ OK |
| T13 | Testes pgTAP | integration | integration | ✅ OK |
| T14 | Seed | integration | integration | ✅ OK |
| T15 | Documentação | none | none | ✅ OK |
