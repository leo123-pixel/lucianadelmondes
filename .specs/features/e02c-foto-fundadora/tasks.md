# E2c Foto da fundadora na Home Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e02c-foto-fundadora/spec.md` (sem design: mudança pequena)
**Status**: Draft
**Approved**: (aguardando)
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/components/home --reporter=verbose`
**Run e2e**: `pnpm exec playwright test e2e/home.spec.ts --reporter=list`

Nada de banco, deploy nem e-mail.

---

## Test Coverage Matrix

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Componente `HomeFundadora` | unit (Testing Library) | Imagem, texto alternativo, `loading`, textos de hoje | `src/components/home/fundadora.test.tsx` | `pnpm test` |
| Arranjo na página real | e2e | Posição da foto a 1440 e a 390 px, sem rolagem lateral | `e2e/home.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefa só com teste unitário | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e` |

---

## Task Breakdown

### T1: Arquivo da foto e componente

**What**: Gravar a foto enviada em `public/img/fundadora/luciana-aparelho.webp` (800 × 1199, só redimensionada e convertida). `HomeFundadora` ganha a foto na coluna da esquerda, em arco 4 : 5 com `next/image` sem otimização (como `card-artigo.tsx`), acima do "24" reduzido a 6 rem; no celular, foto antes do "24".
**Where**: `public/img/fundadora/`, `src/components/home/fundadora.tsx`, `src/components/home/fundadora.test.tsx`
**Requirement**: FF-01 (C1, C4, C5)
**Gate**: Quick
**Commit**: `feat(e02c): foto da fundadora na Home [E2c/T1]`

### T2: Arranjo na página real

**What**: Teste e2e da posição da foto a 1440 px (coluna da esquerda, acima do "24") e a 390 px (antes da citação, sem rolagem lateral); foto da seção nas duas larguras para conferência.
**Where**: `e2e/home.spec.ts`
**Depends on**: T1
**Requirement**: FF-01 (C2, C3)
**Gate**: Full
**Commit**: `test(e02c): arranjo da foto da fundadora [E2c/T2]`
