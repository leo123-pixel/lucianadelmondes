# E5c Tipos de atendimento em produção Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e05c-tipos-de-atendimento/spec.md` (sem design: segue a AD-031 e a AD-033)
**Status**: Approved
**Approved**: 2026-12-28 - user: "Aprovar e enviar" (resposta a "Você aprova a especificação e as 2 tarefas do cadastro dos tipos de atendimento, e autoriza o envio dos commits deste trabalho para a branch `claude/intelligent-shannon-2skzx7` no GitHub?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run db**: `pnpm db:reset && pnpm db:test`
**Run unit**: `pnpm exec vitest run src/components/booking/horario-step.test.tsx --reporter=verbose`
**Run e2e**: `pnpm exec playwright test e2e/agendar.spec.ts --project chromium --reporter=list`

Só banco local e código. Nada de push, deploy nem migration no banco remoto sem autorização própria.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E5b.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migration com dados | pgTAP | As 6 linhas, a linha existente intacta, nenhuma regra nova | `supabase/tests/0034_tipos_de_atendimento.test.sql` | `pnpm db:test` |
| Página `/agendar` | e2e (Playwright, banco local) | Os 4 nomes literais, em ordem | `e2e/agendar.spec.ts` | `pnpm test:e2e` |
| Passo sem horário | unit (Vitest), já existe | Texto e link | `src/components/booking/horario-step.test.tsx` | `pnpm test` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Full | Tarefa que toca o banco ou o e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Banco e prova na página

```
T1 → T2
```

---

## Task Breakdown

### T1: Migration 0034 com os 6 tipos

**What**: Criar a migration com um `insert` das 6 linhas do AC 1 e `on conflict (slug) do nothing`, e tirar o mesmo `insert` do seed. O pgTAP novo confere as linhas e, numa transação desfeita no fim, executa de novo o SQL da migration guardado em `supabase_migrations.schema_migrations`, com um tipo alterado, um apagado e sem regras de disponibilidade. Atualizar a lista de migrations e a origem dos tipos em `DATA-MODEL.md`, e incluir a 0034 no checklist de lançamento.
**Where**: `supabase/migrations/0034_tipos_de_atendimento.sql`, `supabase/seed.sql`, `supabase/tests/0034_tipos_de_atendimento.test.sql`, `docs/plan/DATA-MODEL.md`, `docs/lancamento/checklist-lancamento.md`
**Depends on**: None
**Reuses**: linhas de `supabase/seed.sql`; `supabase/tests/0005_seed.test.sql` segue igual
**Requirement**: TA-01, TA-02, TA-03

**Done when**:

- [x] Cobre C1, C2 e C3 em `supabase/tests/0034_tipos_de_atendimento.test.sql`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: pgTAP
**Gate**: Full
**Commit**: `feat(e05c): tipos de atendimento por migration [E5c/T1]`

---

### T2: Os 4 atendimentos na página

**What**: Teste novo que abre `/agendar` e confere os 4 nomes escritos no próprio teste, em ordem. O teste atual compara a página com o banco e passaria mesmo com a tabela vazia.
**Where**: `e2e/agendar.spec.ts`
**Depends on**: T1
**Reuses**: o `radiogroup` "Qual atendimento?" do teste atual
**Requirement**: TA-04, TA-05

**Done when**:

- [x] Cobre C4 em `e2e/agendar.spec.ts`; C5 segue verde em `src/components/booking/horario-step.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e05c): os quatro atendimentos em agendar [E5c/T2]`

---

## Checks

**C1** - As migrations criam exatamente os 6 tipos do AC 1 (TA-01, AC 1)
Proof: run db | ok 1 - migration creates the six approved appointment types

**C2** - Tipo existente fica intacto e só o que falta é criado (TA-02, AC 2)
Proof: run db | ok 2 - migration keeps an existing type and adds only the missing one

**C3** - A migration não cria regra de disponibilidade (TA-03, AC 3)
Proof: run db | ok 3 - migration creates no availability rule

**C4** - `/agendar` oferece só os 4 atendimentos do site, em ordem (TA-04, AC 4)
Proof: run e2e | ✓ agendar offers exactly the four approved types in order

**C5** - Sem horário livre, a mensagem e o link do WhatsApp aparecem (TA-05, AC 5)
Proof: run unit | ✓ says there is no free time with the whatsapp link

---

## Handoff

**Dispatched:** 2026-12-28 - Verifier (sub-agente independente) sobre a faixa 7439c04..21fbcad, returned com 1 achado, fechado em 57bc7d7; sem sub-agente de telas (nenhum critério cita captura)
**Settled mid-build:** 2026-12-28 - envio e PR autorizados: "quando terminar, pode enviar e abrir o PR"
**Walked:** 2026-12-28 - banco local refeito do zero, `/agendar` a 1440 px: os 4 atendimentos com descrição e duração, em ordem. Com as regras de disponibilidade apagadas do banco local, "Tampão sob medida" leva à mensagem de falta de horário e ao link "Falar no WhatsApp".
