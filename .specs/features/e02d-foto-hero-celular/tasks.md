# E2d Foto da Luciana no herói do celular Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e02d-foto-hero-celular/spec.md` (sem design: mudança pequena)
**Status**: Approved
**Approved**: 2026-12-30 - user: "Aprovar e abrir o PR" (resposta a "Aprovar esta foto da Luciana no topo da Home no celular?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run e2e**: `pnpm exec playwright test e2e/home.spec.ts --grep "mobile hero" --reporter=list`

Nada de banco nem e-mail.

## Test Coverage Matrix

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Arco do herói na página real | e2e | Foto, recorte e carregamento por largura | `e2e/home.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Full | Tarefa com e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e` |

Os e2e que precisam do banco rodam no CI do pull request; nesta máquina não há Supabase local.

## Execution Plan

### Phase 1: Foto no arco

```
T1
```

---

## Task Breakdown

### T1: Foto no arco do herói

**What**: Gravar o arquivo `luciana-sorrindo` (WebP) em `public/img/fundadora/` e trocar o aviso do arco pela foto, sem baixá-la no desktop.
**Where**: `public/img/fundadora/`, `src/components/home/hero.tsx`, `e2e/home.spec.ts`
**Depends on**: None
**Requirement**: FH-01 (C1 a C3)

**Done when**:

- [x] Cobre C1 a C3 em `e2e/home.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e02d): foto da Luciana no herói do celular [E2d/T1]`

---

## Checks

**C1** - No celular, a foto `luciana-sorrindo` no arco, com o texto alternativo, sem o aviso (FH-01, AC 1)
Proof: run e2e | ✓ mobile hero shows the photo of Luciana

**C2** - A 320 e a 390 px, a foto cobre o arco, sem rolagem lateral (FH-01, AC 2)
Proof: run e2e | ✓ mobile hero photo fills the arch

**C3** - A partir de 768 px, arco escondido e foto não baixada (FH-01, AC 3)
Proof: run e2e | ✓ mobile hero photo is not downloaded on desktop
Proof: run e2e | ✓ mobile hero arch always has the photo with a larger browser font

---

## Handoff

**Dispatched:** 2026-12-30 - Verifier (sub-agente independente), faixa 1b8a45f..629f9f3; returned (FAIL: 3 achados fechados); sem sub-agente de telas (nenhum critério cita captura)
**Settled mid-build:** nada
**Walked:** 2026-12-30, servidor de produção local, movimento reduzido. `/` a 390 px: depois do título e do texto, o arco com a foto da Luciana de blazer branco, sorrindo, rosto inteiro, e em seguida os botões; a 320 e a 767 px, o mesmo arranjo, sem rolagem lateral. `/` a 1440 px: sem arco, página como antes, e a foto não é baixada.
