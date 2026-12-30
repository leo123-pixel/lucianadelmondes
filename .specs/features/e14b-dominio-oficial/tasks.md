# E14b Domínio e e-mail corretos Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e14b-dominio-oficial/spec.md` (sem design)
**Status**: Approved
**Approved**: 2026-12-30 - user: "Aprovar, corrigir e publicar" (resposta a "Aprovar a especificação e as 2 tarefas da correção do domínio e do e-mail?", opção que inclui enviar ao GitHub, juntar na `main` e publicar, com a troca do e-mail no banco de produção)
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run db**: `pnpm db:reset && pnpm db:test`
**Run unit**: `pnpm exec vitest run src/lib/seo/dominio.test.ts src/lib/notifications/settings.test.ts tests/tooling/dominio-oficial.test.ts --reporter=verbose`
**Run e2e**: `pnpm exec playwright test e2e/privacidade.spec.ts --project chromium --reporter=list`

Só banco local e código. Push, entrada na `main` e migration no banco remoto só com autorização própria.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migration com dados | pgTAP | Valor antigo trocado, valor próprio mantido | `supabase/tests/0035_dominio_oficial.test.sql` | `pnpm db:test` |
| Regras de domínio e padrões | unit (Vitest) | Endereço oficial, antigo recusado, padrão do aviso, varredura do nome antigo | `src/lib/**/*.test.ts`, `tests/tooling/` | `pnpm test` |
| Páginas | e2e (Playwright) | E-mail literal em `/privacidade` | `e2e/privacidade.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Full | As duas tarefas | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Banco e código

```
T1 → T2
```

---

## Task Breakdown

### T1: Migration 0035 com o e-mail certo

**What**: Criar a migration que troca o padrão das colunas `email` e `notification_email` e, coluna por coluna, o valor antigo exato na linha existente; ajustar o teste 0007 ao valor novo. O e-mail de reserva em `site.ts` muda junto, porque o rodapé o mostra enquanto lê o banco.
**Where**: `supabase/migrations/0035_dominio_oficial.sql`, `src/content/site.ts`, `supabase/tests/0035_dominio_oficial.test.sql`, `supabase/tests/0007_settings.test.sql`, `e2e/privacidade.spec.ts` e `e2e/rendered.spec.ts` (leem o e-mail do banco)
**Depends on**: None
**Reuses**: o modo de reaplicar a migration de `supabase/tests/0034_tipos_de_atendimento.test.sql`
**Requirement**: DO-01, DO-02

**Done when**:

- [x] Cobre C1 e C2 em `supabase/tests/0035_dominio_oficial.test.sql`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: pgTAP
**Gate**: Full
**Commit**: `fix(e14b): e-mail da clínica no domínio certo [E14b/T1]`

---

### T2: Domínio certo no código e nos documentos

**What**: Trocar o domínio em `dominio.ts`, no padrão dos avisos e no identificador do calendário, com os testes, o CI, `.env.example`, `docs/` e uma AD nova que atualiza a AD-051; criar a varredura que impede a volta do nome antigo.
**Where**: `src/lib/seo/dominio.ts`, `src/lib/notifications/settings.ts`, `src/lib/email/ics.ts`, `tests/tooling/dominio-oficial.test.ts`, testes que citam o domínio, `.github/workflows/ci.yml`, `.env.example`, `docs/`, `.specs/STATE.md`
**Depends on**: T1
**Reuses**: os testes atuais de cada arquivo
**Requirement**: DO-03, DO-04, DO-05, DO-06, DO-07

**Done when**:

- [x] Cobre C3 em `e2e/privacidade.spec.ts`, C4 em `src/lib/notifications/settings.test.ts`, C5 e C6 em `src/lib/seo/dominio.test.ts` e C7 em `tests/tooling/dominio-oficial.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `fix(e14b): domínio oficial da clínica [E14b/T2]`

---

## Checks

**C1** - A migration troca o e-mail antigo nas duas colunas (DO-01, AC 1)
Proof: run db | ok 1 - migration replaces the old clinic address in both columns

**C2** - A migration mantém um e-mail ajustado à mão (DO-02, AC 2)
Proof: run db | ok 2 - migration keeps an address set by hand

**C3** - `/privacidade` mostra o e-mail certo (DO-03, AC 3)
Proof: run e2e | ✓ privacidade shows the clinic address on the official domain

**C4** - Sem e-mail em `settings`, o aviso vai ao endereço certo (DO-04, AC 4)
Proof: run unit | ✓ falls back to the clinic address on the official domain

**C5** - O domínio verdadeiro em produção conta como oficial (DO-05, AC 1)
Proof: run unit | ✓ the clinic domain in production is official

**C6** - O domínio com o nome trocado não conta como oficial (DO-06, AC 2)
Proof: run unit | ✓ the swapped domain is not official

**C7** - O nome antigo não aparece no código nem nos documentos vigentes (DO-07, AC 3)
Proof: run unit | ✓ no current file cites the swapped domain

---

## Handoff

**Dispatched:** 2026-12-30 - Verifier (sub-agente independente) sobre a faixa 0ff1241..T2; sem sub-agente de telas (nenhum critério cita captura)
**Settled mid-build:** 2026-12-30 - publicação autorizada na mesma aprovação: "Aprovar, corrigir e publicar"

