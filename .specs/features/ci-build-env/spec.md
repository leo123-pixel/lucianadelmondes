# CI build env Specification

**Approved**: 2026-12-21 - user: "corrige o build do CI num PR separado"

## Problem Statement

O job `build` de `.github/workflows/ci.yml` roda `pnpm build` sem as variáveis que `src/env.ts` exige. O build pré-renderiza `/api/cron/lembretes`, que valida o ambiente, e para com "Variáveis de ambiente inválidas". O job falha em todo branch desde então, sem relação com o código de cada PR.

## Scope

Pequeno: um arquivo (`.github/workflows/ci.yml`). Sem design e sem `tasks.md`.

## Acceptance Criteria

1. WHEN o job `build` do CI roda THEN o system SHALL escrever um `.env.local` com valores locais de demonstração (sem segredo real e sem banco) antes de `pnpm build`, e o build SHALL terminar com sucesso.
2. The system SHALL manter o build de produção (`deploy.yml`) e o job `e2e` como estão.

## Checks

**C1** - O job `build` passa no CI deste PR (FF: AC 1). Proof: o check `build` do GitHub Actions neste PR, verde.
**C2** - `deploy.yml` e o job `e2e` sem mudança (AC 2). Proof: `git diff origin/main -- .github/workflows/deploy.yml` vazio e o diff de `ci.yml` só no job `build`.
