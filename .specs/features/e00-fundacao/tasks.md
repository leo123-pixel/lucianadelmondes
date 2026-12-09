# E0 Fundação Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier and the screens sub-agent).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: inline (sem `design.md`: estrutura em `docs/plan/ROUTES.md`, decisões AD-001, AD-008, AD-009, AD-010)
**Status**: Approved
**Approved**: 2026-12-09 - user: "aprovado, pode executar aqui mesmo"
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run --reporter=verbose`
**Run e2e**: `pnpm exec playwright test --reporter=list`
**Run db**: `pnpm db:test`

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `docs/prompt-claude-code.md` (seção 6), AD-009. Repositório sem testes: padrões fortes aplicados.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Tooling (lint, format, test runner) | unit | Um teste por critério: o comando falha no fixture ruim e passa no bom | `tests/tooling/*.test.ts` | `pnpm test` |
| Lib (`src/env.ts`, guardas) | unit | Todos os ramos; 1:1 com os critérios; casos de borda do spec | `src/**/*.test.ts` | `pnpm test` |
| Rotas e config do Next (redirects) | e2e | Caminho feliz e status exato | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Migrations | db (pgTAP) | Cada objeto criado tem uma asserção | `supabase/tests/*.test.sql` | `pnpm db:test` |
| Clientes Supabase (wiring) | none | - (build gate only) | - | build gate only |
| Workflows de CI e infraestrutura remota | none | Prova por walk ou comando contra o ambiente real | `.github/workflows/` | - |

## Gate Check Commands

> Generated from the stack chosen in AD-009 - confirm before Execute.

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm test` |
| Full | Tarefas com e2e ou pgTAP | `pnpm test && pnpm db:test && pnpm test:e2e` |
| Build | Fim de fase, tarefas sem teste | `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test` |

---

## Execution Plan

Phases are ordered and run sequentially - each phase completes before the next begins, and tasks within a phase execute in order.

### Phase 1: Projeto base

```
T1 → T2 → T3 → T4
```

### Phase 2: Ambiente e banco local

```
T5 → T6
T5 → T8
T5 → T9
T7 → T8
T7 → T9
T7 → T10
T7 → T12
T7 → T13
T5 → T13
T11
```

### Phase 3: CI

```
T14 → T15
```

### Phase 4: Infraestrutura remota

Só roda com o repositório no GitHub (Q1), as contas da Onbind (AD-010) e sua autorização explícita para cada ação remota.

```
T16 → T17 → T18
T19
```

---

## Task Breakdown

### Phase 1: Projeto base · tarefas

### T1: Criar o app Next.js

**What**: Gerar o app com `create-next-app` (TypeScript, App Router, `src/`, Tailwind, ESLint, pnpm, alias `@/*`) e trocar a linha `**Build**` deste arquivo pelos comandos reais.
**Where**: `package.json`
**Depends on**: None
**Reuses**: -
**Requirement**: FND-01

**Done when**:

- [x] `pnpm build` sai com 0
- [x] `tsconfig.json` com `strict: true`
- [x] Página inicial provisória em pt-BR (`<html lang="pt-BR">`)
- [x] Gate check passes: `pnpm build && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `chore(e00): cria app Next.js [E0-01/T1]`

---

### T2: Prettier e scripts de qualidade

**What**: Prettier com config do projeto e os scripts `typecheck`, `format`, `format:check`.
**Where**: `.prettierrc.json`
**Depends on**: T1
**Reuses**: config ESLint gerada em T1
**Requirement**: FND-01

**Done when**:

- [x] `pnpm typecheck`, `pnpm lint` e `pnpm format:check` saem com 0 no repositório
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check`

**Tests**: none
**Gate**: build
**Commit**: `chore(e00): prettier e scripts de qualidade [E0-02/T2]`

---

### T3: Vitest e testes de tooling

**What**: Vitest com Testing Library e jsdom, script `test`, um teste sentinela em `src/` e os testes que provam que lint e format falham em fixtures ruins e que `tsconfig` é estrito.
**Where**: `vitest.config.ts`
**Depends on**: T2
**Reuses**: -
**Requirement**: FND-01

**Done when**:

- [x] `tests/tooling/quality.test.ts` cobre C2, C4 e C5
- [x] `src/__sentinel__/sentinel.test.tsx` cobre C6
- [x] Gate check passes: `pnpm test`
- [x] Test count: 4 tests pass

**Tests**: unit
**Gate**: quick
**Commit**: `test(e00): vitest e testes de tooling [E0-03/T3]`

---

### T4: Playwright contra o build de produção

**What**: Playwright com Chromium já instalado, `webServer` rodando `pnpm build && pnpm start`, script `test:e2e` e um smoke test da página inicial.
**Where**: `playwright.config.ts`
**Depends on**: T3
**Reuses**: -
**Requirement**: FND-01

**Done when**:

- [x] `e2e/smoke.spec.ts` cobre C7
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: 4 unit, 1 e2e

**Tests**: e2e
**Gate**: full
**Commit**: `test(e00): playwright e smoke test [E0-03/T4]`

---

### Phase 2: Ambiente e banco local · tarefas

### T5: Validação de variáveis de ambiente

**What**: `src/env.ts` com zod, separando variáveis de servidor e públicas, falhando no boot com o nome da variável ausente, e `.env.example` com todas as variáveis.
**Where**: `src/env.ts`
**Depends on**: T3
**Reuses**: -
**Requirement**: FND-02

**Done when**:

- [x] `src/env.test.ts` cobre C8 e C10
- [x] `.env.example` sem nenhum valor real
- [x] Gate check passes: `pnpm test`
- [x] Test count: 6 tests pass

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e00): validação de variáveis de ambiente [E0-04/T5]`

---

### T6: Cliente Supabase com service role só no servidor

**What**: `src/lib/supabase/service.ts` com `import "server-only"`, lendo `SUPABASE_SERVICE_ROLE_KEY` de `src/env.ts`.
**Where**: `src/lib/supabase/service.ts`
**Depends on**: T5
**Reuses**: `src/env.ts`
**Requirement**: FND-02

**Done when**:

- [x] `src/lib/supabase/service.test.ts` cobre C9: importar fora do servidor lança o erro do `server-only`
- [x] Gate check passes: `pnpm test`
- [x] Test count: 7 tests pass

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e00): cliente service role restrito ao servidor [E0-06/T6]`

---

### T7: Supabase local, primeira migration e pgTAP

**What**: `supabase init`, primeira migration habilitando `btree_gist` e `pgtap`, teste pgTAP de exemplo e scripts `db:start`, `db:reset`, `db:test`.
**Where**: `supabase/migrations/0001_extensions.sql`
**Depends on**: T1
**Reuses**: -
**Requirement**: FND-03

**Done when**:

- [x] `supabase/tests/0001_extensions.test.sql` cobre C11
- [x] `pnpm db:start` e `pnpm db:test` passam neste ambiente (Docker)
- [x] Gate check passes: `pnpm test && pnpm db:test`

**Nota de execução**: `pgtap` é criado pelo próprio arquivo de teste (`create extension if not exists pgtap`), não pela migration, para não instalar extensão de teste em produção. `db:test` usa `supabase test db --debug` porque só assim o pg_prove imprime cada asserção, que é a linha da prova C11.

**Tests**: integration
**Gate**: full
**Commit**: `feat(e00): supabase local e pgtap [E0-05/T7]`

---

### T8: Cliente Supabase de servidor

**What**: `src/lib/supabase/server.ts` com `@supabase/ssr` e cookies do Next.
**Where**: `src/lib/supabase/server.ts`
**Depends on**: T5, T7
**Reuses**: `src/env.ts`
**Requirement**: FND-03

**Done when**:

- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `feat(e00): cliente supabase de servidor [E0-06/T8]`

---

### T9: Cliente Supabase de navegador

**What**: `src/lib/supabase/client.ts` com `@supabase/ssr` e só as variáveis públicas.
**Where**: `src/lib/supabase/client.ts`
**Depends on**: T5, T7
**Reuses**: `src/env.ts`
**Requirement**: FND-03

**Done when**:

- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `feat(e00): cliente supabase de navegador [E0-06/T9]`

---

### T10: Tipos gerados do banco

**What**: Script `db:types` gerando `src/lib/supabase/types.ts` a partir do banco local, com o arquivo versionado.
**Where**: `src/lib/supabase/types.ts`
**Depends on**: T7
**Reuses**: -
**Requirement**: FND-03

**Done when**:

- [x] C13: rodar `pnpm db:types` não altera o arquivo versionado
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `feat(e00): tipos gerados do banco [E0-06/T10]`

---

### T11: Redirect do link antigo da avaliação

**What**: Redirect permanente (301) de `/avaliacao-auditiva` para `/lp/avaliacao-auditiva` em `next.config.ts`.
**Where**: `next.config.ts`
**Depends on**: T4
**Reuses**: -
**Requirement**: FND-05

**Done when**:

- [x] `e2e/redirects.spec.ts` cobre C21 com o status 301 exato
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: 1 e2e a mais

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e00): redirect de /avaliacao-auditiva [E0-11/T11]`

---

### T12: Guarda para a CLI do Supabase ausente

**What**: `scripts/require-supabase.mjs`, chamado pelos scripts `db:*`, que sai com código 1 e imprime o comando de instalação quando a CLI não existe.
**Where**: `scripts/require-supabase.mjs`
**Depends on**: T7
**Reuses**: -
**Requirement**: FND-03

**Done when**:

- [x] `tests/tooling/require-supabase.test.ts` cobre C23
- [x] Gate check passes: `pnpm test`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e00): guarda para supabase cli ausente [E0-05/T12]`

---

### T13: README de ambiente local

**What**: Seção "Rodar localmente" no README: requisitos, `.env.local`, `pnpm db:start`, `pnpm dev`, testes.
**Where**: `README.md`
**Depends on**: T5, T7
**Reuses**: `.env.example`
**Requirement**: FND-03

**Done when**:

- [x] Seguir o README num clone limpo sobe o site e o banco
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test`

**Tests**: none
**Gate**: build
**Commit**: `docs(e00): como rodar localmente [E0-05/T13]`

---

### Phase 3: CI · tarefas

### T14: Workflow de CI

**What**: `.github/workflows/ci.yml` em pull requests: lint, typecheck, unit, pgTAP com Supabase CLI, build e e2e, como jobs obrigatórios.
**Where**: `.github/workflows/ci.yml`
**Depends on**: T4, T7
**Reuses**: scripts de T2 a T7
**Requirement**: FND-04

**Done when**:

- [x] `actionlint` sem erro no arquivo
- [ ] C14 e C15 comprovados no repositório remoto assim que ele existir (Q1) · pendente: o repositório remoto ainda não existe; os jobs `db` e o passo de `.env.local` do `e2e` foram simulados localmente
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `ci(e00): workflow de pull request [E0-07/T14]`

---

### Phase 4: Infraestrutura remota

Só roda com o repositório no GitHub (Q1), as contas da Onbind (AD-010) e sua autorização explícita para cada ação remota.

```
T16 → T17 → T18
T19
```

---

## Task Breakdown

### Phase 1: Projeto base · tarefas

### T1: Criar o app Next.js

**What**: Gerar o app com `create-next-app` (TypeScript, App Router, `src/`, Tailwind, ESLint, pnpm, alias `@/*`) e trocar a linha `**Build**` deste arquivo pelos comandos reais.
**Where**: `package.json`
**Depends on**: None
**Reuses**: -
**Requirement**: FND-01

**Done when**:

- [x] `pnpm build` sai com 0
- [x] `tsconfig.json` com `strict: true`
- [x] Página inicial provisória em pt-BR (`<html lang="pt-BR">`)
- [x] Gate check passes: `pnpm build && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `chore(e00): cria app Next.js [E0-01/T1]`

---

### T2: Prettier e scripts de qualidade

**What**: Prettier com config do projeto e os scripts `typecheck`, `format`, `format:check`.
**Where**: `.prettierrc.json`
**Depends on**: T1
**Reuses**: config ESLint gerada em T1
**Requirement**: FND-01

**Done when**:

- [x] `pnpm typecheck`, `pnpm lint` e `pnpm format:check` saem com 0 no repositório
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check`

**Tests**: none
**Gate**: build
**Commit**: `chore(e00): prettier e scripts de qualidade [E0-02/T2]`

---

### T3: Vitest e testes de tooling

**What**: Vitest com Testing Library e jsdom, script `test`, um teste sentinela em `src/` e os testes que provam que lint e format falham em fixtures ruins e que `tsconfig` é estrito.
**Where**: `vitest.config.ts`
**Depends on**: T2
**Reuses**: -
**Requirement**: FND-01

**Done when**:

- [x] `tests/tooling/quality.test.ts` cobre C2, C4 e C5
- [x] `src/__sentinel__/sentinel.test.tsx` cobre C6
- [x] Gate check passes: `pnpm test`
- [x] Test count: 4 tests pass

**Tests**: unit
**Gate**: quick
**Commit**: `test(e00): vitest e testes de tooling [E0-03/T3]`

---

### T4: Playwright contra o build de produção

**What**: Playwright com Chromium já instalado, `webServer` rodando `pnpm build && pnpm start`, script `test:e2e` e um smoke test da página inicial.
**Where**: `playwright.config.ts`
**Depends on**: T3
**Reuses**: -
**Requirement**: FND-01

**Done when**:

- [x] `e2e/smoke.spec.ts` cobre C7
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: 4 unit, 1 e2e

**Tests**: e2e
**Gate**: full
**Commit**: `test(e00): playwright e smoke test [E0-03/T4]`

---

### Phase 2: Ambiente e banco local · tarefas

### T5: Validação de variáveis de ambiente

**What**: `src/env.ts` com zod, separando variáveis de servidor e públicas, falhando no boot com o nome da variável ausente, e `.env.example` com todas as variáveis.
**Where**: `src/env.ts`
**Depends on**: T3
**Reuses**: -
**Requirement**: FND-02

**Done when**:

- [x] `src/env.test.ts` cobre C8 e C10
- [x] `.env.example` sem nenhum valor real
- [x] Gate check passes: `pnpm test`
- [x] Test count: 6 tests pass

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e00): validação de variáveis de ambiente [E0-04/T5]`

---

### T6: Cliente Supabase com service role só no servidor

**What**: `src/lib/supabase/service.ts` com `import "server-only"`, lendo `SUPABASE_SERVICE_ROLE_KEY` de `src/env.ts`.
**Where**: `src/lib/supabase/service.ts`
**Depends on**: T5
**Reuses**: `src/env.ts`
**Requirement**: FND-02

**Done when**:

- [x] `src/lib/supabase/service.test.ts` cobre C9: importar fora do servidor lança o erro do `server-only`
- [x] Gate check passes: `pnpm test`
- [x] Test count: 7 tests pass

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e00): cliente service role restrito ao servidor [E0-06/T6]`

---

### T7: Supabase local, primeira migration e pgTAP

**What**: `supabase init`, primeira migration habilitando `btree_gist` e `pgtap`, teste pgTAP de exemplo e scripts `db:start`, `db:reset`, `db:test`.
**Where**: `supabase/migrations/0001_extensions.sql`
**Depends on**: T1
**Reuses**: -
**Requirement**: FND-03

**Done when**:

- [x] `supabase/tests/0001_extensions.test.sql` cobre C11
- [x] `pnpm db:start` e `pnpm db:test` passam neste ambiente (Docker)
- [x] Gate check passes: `pnpm test && pnpm db:test`

**Nota de execução**: `pgtap` é criado pelo próprio arquivo de teste (`create extension if not exists pgtap`), não pela migration, para não instalar extensão de teste em produção. `db:test` usa `supabase test db --debug` porque só assim o pg_prove imprime cada asserção, que é a linha da prova C11.

**Tests**: integration
**Gate**: full
**Commit**: `feat(e00): supabase local e pgtap [E0-05/T7]`

---

### T8: Cliente Supabase de servidor

**What**: `src/lib/supabase/server.ts` com `@supabase/ssr` e cookies do Next.
**Where**: `src/lib/supabase/server.ts`
**Depends on**: T5, T7
**Reuses**: `src/env.ts`
**Requirement**: FND-03

**Done when**:

- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `feat(e00): cliente supabase de servidor [E0-06/T8]`

---

### T9: Cliente Supabase de navegador

**What**: `src/lib/supabase/client.ts` com `@supabase/ssr` e só as variáveis públicas.
**Where**: `src/lib/supabase/client.ts`
**Depends on**: T5, T7
**Reuses**: `src/env.ts`
**Requirement**: FND-03

**Done when**:

- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `feat(e00): cliente supabase de navegador [E0-06/T9]`

---

### T10: Tipos gerados do banco

**What**: Script `db:types` gerando `src/lib/supabase/types.ts` a partir do banco local, com o arquivo versionado.
**Where**: `src/lib/supabase/types.ts`
**Depends on**: T7
**Reuses**: -
**Requirement**: FND-03

**Done when**:

- [x] C13: rodar `pnpm db:types` não altera o arquivo versionado
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `feat(e00): tipos gerados do banco [E0-06/T10]`

---

### T11: Redirect do link antigo da avaliação

**What**: Redirect permanente (301) de `/avaliacao-auditiva` para `/lp/avaliacao-auditiva` em `next.config.ts`.
**Where**: `next.config.ts`
**Depends on**: T4
**Reuses**: -
**Requirement**: FND-05

**Done when**:

- [x] `e2e/redirects.spec.ts` cobre C21 com o status 301 exato
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: 1 e2e a mais

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e00): redirect de /avaliacao-auditiva [E0-11/T11]`

---

### T12: Guarda para a CLI do Supabase ausente

**What**: `scripts/require-supabase.mjs`, chamado pelos scripts `db:*`, que sai com código 1 e imprime o comando de instalação quando a CLI não existe.
**Where**: `scripts/require-supabase.mjs`
**Depends on**: T7
**Reuses**: -
**Requirement**: FND-03

**Done when**:

- [x] `tests/tooling/require-supabase.test.ts` cobre C23
- [x] Gate check passes: `pnpm test`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e00): guarda para supabase cli ausente [E0-05/T12]`

---

### T13: README de ambiente local

**What**: Seção "Rodar localmente" no README: requisitos, `.env.local`, `pnpm db:start`, `pnpm dev`, testes.
**Where**: `README.md`
**Depends on**: T5, T7
**Reuses**: `.env.example`
**Requirement**: FND-03

**Done when**:

- [x] Seguir o README num clone limpo sobe o site e o banco
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test`

**Tests**: none
**Gate**: build
**Commit**: `docs(e00): como rodar localmente [E0-05/T13]`

---

### Phase 3: CI · tarefas

### T14: Workflow de CI

**What**: `.github/workflows/ci.yml` em pull requests: lint, typecheck, unit, pgTAP com Supabase CLI, build e e2e, como jobs obrigatórios.
**Where**: `.github/workflows/ci.yml`
**Depends on**: T4, T7
**Reuses**: scripts de T2 a T7
**Requirement**: FND-04

**Done when**:

- [x] `actionlint` sem erro no arquivo
- [ ] C14 e C15 comprovados no repositório remoto assim que ele existir (Q1) · pendente: o repositório remoto ainda não existe; os jobs `db` e o passo de `.env.local` do `e2e` foram simulados localmente
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `ci(e00): workflow de pull request [E0-07/T14]`

---

### T15: Workflow de produção

**What**: `.github/workflows/deploy.yml` em push para `main`: aplica migrations no Supabase remoto e, só se der certo, publica na Vercel em produção.
**Where**: `.github/workflows/deploy.yml`
**Depends on**: T14
**Reuses**: -
**Requirement**: FND-04

**Done when**:

- [ ] `actionlint` sem erro no arquivo
- [ ] O job de deploy da Vercel declara `needs` do job de migrations
- [ ] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `ci(e00): workflow de produção [E0-08/T15]`

---

### Phase 4: Infraestrutura remota · tarefas

### T16: Projeto Supabase remoto

**What**: Criar o projeto na organização da Onbind (região São Paulo), vincular, aplicar migrations, ligar backups diários e registrar no README.
**Where**: `README.md`
**Depends on**: T15
**Reuses**: -
**Requirement**: FND-05

**Done when**:

- [ ] C16 e C22 comprovados
- [ ] Segredos do GitHub configurados pela Onbind, nunca no repositório
- [ ] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `docs(e00): supabase remoto e backups [E0-08/T16]`

---

### T17: Projeto Vercel e previews

**What**: Projeto Vercel ligado ao repositório, variáveis por ambiente, preview por PR e produção só pelo workflow de T15.
**Where**: `vercel.json`
**Depends on**: T16
**Reuses**: -
**Requirement**: FND-05

**Done when**:

- [ ] C17 comprovado num PR
- [ ] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `chore(e00): projeto vercel [E0-09/T17]`

---

### T18: Domínio www e redirect do apex

**What**: Domínio `www.plenitudecentroauditivo.com.br` na Vercel com HTTPS, apex redirecionando com 308 para www, e `scripts/check-domain.sh` com as duas verificações.
**Where**: `scripts/check-domain.sh`
**Depends on**: T17
**Reuses**: -
**Requirement**: FND-05

**Done when**:

- [ ] C18 e C19 passam
- [ ] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `chore(e00): domínio e redirect do apex [E0-10/T18]`

---

### T19: E-mail do domínio na Resend

**What**: Domínio verificado na Resend com SPF, DKIM e DMARC, e `scripts/check-email-dns.sh` conferindo os três registros.
**Where**: `scripts/check-email-dns.sh`
**Depends on**: None
**Reuses**: -
**Requirement**: FND-05

**Done when**:

- [ ] C20 passa
- [ ] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint`

**Tests**: none
**Gate**: build
**Commit**: `chore(e00): spf, dkim e dmarc na resend [E0-13/T19]`

---

## Checks

**C1** - `pnpm build` sai com 0 num clone limpo (FND-01, AC 1)
Proof: `pnpm build`

**C2** - `tsconfig.json` tem `strict: true` (FND-01, AC 2)
Proof: run unit | ✓ tooling tsconfig is strict

**C3** - `pnpm typecheck` sai com 0 (FND-01, AC 2)
Proof: `pnpm typecheck`

**C4** - `pnpm lint` sai com código diferente de 0 num arquivo com erro de lint (FND-01, AC 3)
Proof: run unit | ✓ tooling lint fails on a file with a lint error

**C5** - `pnpm format:check` sai com código diferente de 0 num arquivo fora do formato (FND-01, AC 4)
Proof: run unit | ✓ tooling format check fails on an unformatted file

**C6** - Vitest executa um `*.test.tsx` dentro de `src/` (FND-01, AC 5)
Proof: run unit | ✓ sentinel tsx test under src runs

**C7** - Playwright roda `e2e/` contra o build de produção e a página inicial responde 200 (FND-01, AC 6)
Proof: run e2e | ✓ smoke home answers 200 on the production build

**C8** - Sem uma variável obrigatória, a validação falha com o nome dela na mensagem (FND-02, AC 1)
Proof: run unit | ✓ env fails naming the missing variable

**C9** - O cliente service role não carrega fora do servidor (FND-02, AC 2)
Proof: run unit | ✓ supabase service refuses to load outside the server

**C10** - `.env.example` lista toda variável do schema, sem valor (FND-02, AC 3)
Proof: run unit | ✓ env example lists every schema variable without values

**C11** - A primeira migration instala `btree_gist` no banco local (FND-03, AC 1)
Proof: run db | ok btree_gist is installed

**C12** - Uma asserção pgTAP falsa faz `pnpm db:test` sair com código diferente de 0 (FND-03, AC 2)
Proof: walk - com um teste pgTAP falso temporário, `pnpm db:test` sai com 1; removido o teste, volta a 0

**C13** - `pnpm db:types` regenera `src/lib/supabase/types.ts` sem diferença do versionado (FND-03, AC 3)
Proof: `pnpm db:types && git diff --exit-code src/lib/supabase/types.ts`

**C14** - Um PR roda lint, typecheck, unit, db, build e e2e (FND-04, AC 1)
Proof: walk - a aba Checks do PR mostra os seis jobs

**C15** - Um PR com teste quebrado mostra check obrigatório vermelho (FND-04, AC 2)
Proof: walk - PR de teste com uma asserção falsa fica bloqueado para merge

**C16** - Um commit em `main` aplica as migrations pendentes no Supabase remoto (FND-04, AC 3)
Proof: walk - o workflow de produção fica verde e `supabase migration list --linked` mostra remoto igual ao local

**C17** - Um PR ganha URL de preview da Vercel (FND-05, AC 1)
Proof: walk - o PR mostra o comentário da Vercel com a URL de preview

**C18** - O apex responde 308 para `https://www.` com o mesmo caminho (FND-05, AC 2)
Proof: `bash scripts/check-domain.sh apex`

**C19** - HTTP responde 308 para HTTPS (FND-05, AC 3)
Proof: `bash scripts/check-domain.sh https`

**C20** - SPF, DKIM e DMARC do domínio estão publicados (FND-05, AC 4)
Proof: `bash scripts/check-email-dns.sh`

**C21** - `/avaliacao-auditiva` responde 301 para `/lp/avaliacao-auditiva` (FND-05, AC 5)
Proof: run e2e | ✓ redirects avaliacao-auditiva answers 301 to the landing

**C22** - Backups diários ligados no Supabase de produção (FND-05, AC 6)
Proof: walk - o painel Database, Backups do projeto de produção mostra backup diário

**C23** - Sem a CLI do Supabase, os scripts `db:*` imprimem o comando de instalação e saem com 1 (FND-03, edge case 1)
Proof: run unit | ✓ require-supabase prints the install command when the CLI is missing

**C24** - Migration com erro deixa o workflow de produção vermelho e a Vercel não publica (FND-04, edge case 2)
Proof: walk - numa branch de teste, uma migration inválida faz o job de migrations falhar e o job da Vercel não roda

---

## Handoff

The feature's live state, written as it happens - a compaction gives no warning.

**Settled mid-build:**
- `pnpm lint` roda com `--max-warnings=0` (T3): a config do Next deixa `no-unused-vars` como aviso.
- `pgtap` é criado pelos arquivos de teste, não pela migration (T7); `db:test` usa `--debug` para o pg_prove imprimir cada asserção.
- Validação de ambiente no `register()` de `src/instrumentation.ts` (T5): sem variável obrigatória o servidor não sobe; o build não depende delas.
- Redirect com `statusCode: 301` porque `permanent: true` responde 308 (T11).
- Produção só pelo `deploy.yml`; `vercel.json` desliga o deploy de produção da integração Git (T15).
- Fases 1 a 3 concluídas. `check_proofs.py` em 52b2d2a: 24 passam; C18, C19 e C20 falham porque domínio e scripts de DNS são da fase 4. Verifier fica para depois da fase 4, quando a feature fecha.
**Dispatched:** none
**Walked:**
- C12 (T7): teste pgTAP falso temporário faz `pnpm db:test` sair com 1; removido, volta a 0.
- C9, AC 2 (T6): página temporária com `"use client"` importando `service.ts` faz `pnpm build` falhar com o erro do `server-only`.
- T13: clone limpo seguindo o README (install, db:start, .env.local, pnpm dev) serve a página inicial com 200.

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4

Phase 1:  T1, T2, T3, T4
Phase 2:  T5, T6, T7, T8, T9, T10, T11, T12, T13
Phase 3:  T14, T15
Phase 4:  T16, T17, T18, T19   (bloqueada até Q1, contas e autorização)
```

Execution is strictly sequential - there is no intra-phase parallelism.
