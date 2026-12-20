# E0b Build do CI com variáveis de teste Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e00b-ci-build/spec.md` (sem design: uma mudança de configuração)
**Status**: Approved
**Approved**: 2026-12-20 - user: "Aprovar spec e tarefa" (resposta a "Aprova a spec e a tarefa do build do CI?")
**Build**: `pnpm typecheck; pnpm lint`
**Run build**: `sh -c 'env -i PATH="$PATH" HOME="$HOME" sh scripts/ci-env-build.sh && pnpm build && echo "build ok sem variáveis do ambiente"'`
**Run nosecret**: `sh -c '! grep -n "secrets\." .github/workflows/ci.yml && echo "ci sem secrets"'`

Só o workflow do CI e um script. Nada de banco, deploy nem segredo.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `.github/workflows/ci.yml`.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Configuração do CI | build local num ambiente sem variáveis, e o check `build` do PR | O build passa só com o `.env.local` que o script escreve | `scripts/ci-env-build.sh` | `Run build` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | A tarefa | `pnpm lint && pnpm typecheck && pnpm format:check` e o `Run build` |

---

## Execution Plan

### Phase 1: CI

```
T1
```

---

## Task Breakdown

### T1: `.env.local` de teste no job build

**What**: `scripts/ci-env-build.sh` escreve `.env.local` com valores de teste (endereços locais `http://localhost:3100` e `http://127.0.0.1:54321`, chaves fictícias que não abrem nada, `EMAIL_FROM` de teste e `BOOKING_TOKEN_SECRET` e `CRON_SECRET` gerados com `openssl rand -hex 32`); o job `build` do `ci.yml` o roda antes de `pnpm build`. Sem `secrets.*`.
**Where**: `scripts/ci-env-build.sh`, `.github/workflows/ci.yml`
**Depends on**: None
**Reuses**: o passo ".env.local com as chaves locais" do job `e2e`
**Requirement**: CI-01

**Done when**:

- [x] Cobre C1, C2 e C3
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check` e o `Run build`
- [x] Test count: nenhum teste anterior a menos

**Tests**: build
**Gate**: Quick
**Commit**: `ci(e00b): build do CI com .env.local de teste [E0b/T1]`

---

## Checks

**C1** - O build passa num ambiente sem nenhuma variável do site, só com o `.env.local` do script (CI-01, AC 1)
Proof: run build | build ok sem variáveis do ambiente

**C2** - O job `build` não usa `secrets.*` (CI-01, AC 2)
Proof: run nosecret | ci sem secrets

**C3** - O check `build` do PR fica verde (CI-01, AC 3); localmente, o mesmo script e o mesmo build passam
Proof: run build | build ok sem variáveis do ambiente

---

## Handoff

**Dispatched:** 2026-12-20 - Verifier (sub-agente independente) sobre origin/main..bcc0fd8, `check_proofs.py` 5 pass; sem sub-agente de telas
