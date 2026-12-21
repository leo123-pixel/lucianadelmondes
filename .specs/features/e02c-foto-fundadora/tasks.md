# E2c Foto da fundadora na Home Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e02c-foto-fundadora/spec.md` (sem design: mudança pequena)
**Status**: Approved
**Approved**: 2026-12-21 - user: "Aprovar spec e tarefas" (resposta a "Aprova o spec e as 2 tarefas da foto da fundadora?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/components/home --reporter=verbose`
**Run e2e**: `pnpm exec playwright test e2e/home.spec.ts --grep "founder" --reporter=list`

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

## Execution Plan

### Phase 1: Foto e página

```
T1
T1 → T2
```

---

## Task Breakdown

### T1: Arquivo da foto e componente

**What**: Gravar a foto enviada como o arquivo `luciana-aparelho` (WebP), servido em `/img/fundadora/` (800 × 1199, só redimensionada e convertida). `HomeFundadora` ganha a foto na coluna da esquerda, em arco 4 : 5 com `next/image` sem otimização (como `card-artigo.tsx`), acima do "24" reduzido a 6 rem; no celular, foto antes do "24".
**Where**: `public/img/fundadora/`, `src/components/home/fundadora.tsx`, `src/components/home/fundadora.test.tsx`
**Depends on**: None
**Reuses**: `src/components/blog/card-artigo.tsx` (`next/image` sem otimização), arco de `src/components/home/hero.tsx`
**Requirement**: FF-01 (C1, C4, C5)

**Done when**:

- [x] Cobre C1, C4 e C5 em `src/components/home/fundadora.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e02c): foto da fundadora na Home [E2c/T1]`

### T2: Arranjo na página real

**What**: Teste e2e da posição da foto a 1440 px (coluna da esquerda, acima do "24") e a 390 px (antes da citação, sem rolagem lateral); foto da seção nas duas larguras para conferência.
**Where**: `e2e/home.spec.ts`
**Depends on**: T1
**Requirement**: FF-01 (C2, C3)

**Done when**:

- [x] Cobre C1, C2 e C3 em `e2e/home.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e02c): arranjo da foto da fundadora [E2c/T2]`

---

## Checks

**C1** - A imagem do arquivo `luciana-aparelho`, servido em `/img/fundadora/`, com o texto alternativo "Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal" na seção da fundadora (FF-01, AC 1)
Proof: run unit | ✓ founder shows the photo of Luciana with its alt text
Proof: run e2e | ✓ founder photo loads in the founder section

**C6** - A foto sem moldura, borda nem cantos arredondados, com as bordas dissolvidas no fundo (FF-01, AC 1, mudança do usuário em 2026-12-21)
Proof: run e2e | ✓ founder photo has no frame border or rounded corners and fades into the background

**C2** - A 1440 px, a foto na coluna da esquerda, acima do "24", com recorte 4 : 5, e a citação na coluna da direita (FF-01, AC 2; linha "Recorte" da spec)
Proof: run e2e | ✓ founder photo sits in the left column above the 24 on desktop

**C3** - A 390 px, a foto antes do "24" e da citação, com recorte 4 : 5 e até 22 rem de largura, sem rolagem lateral (FF-01, AC 3; linhas "Recorte" e "Arranjo no celular" da spec)
Proof: run e2e | ✓ founder photo comes before the 24 and the quote on mobile

**C4** - O "24", "Anos de experiência da fundadora", a citação, a assinatura, a biografia e o botão "Conheça a clínica" continuam (FF-01, AC 4)
Proof: run unit | ✓ founder keeps the 24 the quote the signature the bio and the button

**C5** - Foto com largura e altura declaradas e `loading="lazy"` (FF-01, AC 5)
Proof: run unit | ✓ founder photo declares its size and loads lazily

---

## Handoff

**Dispatched:** 2026-12-21 - Verifier (sub-agente independente) sobre e11aa95, faixa 4835d4a..e11aa95, com `check_proofs.py` 10 pass em ac993ad; sem sub-agente de telas (nenhum critério cita captura); Verifier returned (FAIL, 1 Major e 3 Minor, fechados em 0997360; provas de novo em f844ef4, árvore limpa, 10 pass)
**Settled mid-build:** 2026-12-21 - redação: o caminho do WebP virou "o arquivo `luciana-aparelho`, servido em `/img/fundadora/`", sem mudar o critério, porque o `validate_verification.py` lia o caminho como captura de tela (mesmo caso do E1b). 2026-12-21 - user: "remove essa moldura arredondada, deixa mais natural, a foto precisa incorporar o projeto nao pode ficar deslocado do projeto". A moldura em arco sai; a foto fica sem borda nem cantos, com as bordas em degradê para o fundo grafite. FF-01 AC 1 ganhou "sem moldura, borda nem cantos arredondados" (C6). 2026-12-21 - user: "estou mandando outra foto sem fundo": o arquivo da foto passou a ser essa versão, com transparência, no mesmo caminho e tamanho.
**Walked:** 2026-12-21, servidor de produção local (`pnpm build`, `next start --port 3100`, `.env.local` com valores locais, sem Supabase), movimento reduzido. `/` a 1440 px: rolando até a fundadora, a foto da Luciana com o aparelho na coluna da esquerda, sem moldura, as bordas se apagando no grafite, o "24" e "Anos de experiência da fundadora" abaixo, a citação, a assinatura, a biografia e "Conheça a clínica" à direita. `/` a 390 px: foto, depois o "24", depois a citação e o resto, sem rolagem lateral.
