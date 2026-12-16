# E1b Logo oficial Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e01b-logo-oficial/spec.md` (sem design: mudança pequena, decisões em AD-038 e AD-039)
**Status**: Approved
**Approved**: 2026-12-16 - user: "Aprovar as tarefas" (resposta a "Aprova as 3 tarefas da troca da logo?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/components/site --reporter=verbose`
**Run e2e**: `pnpm exec playwright test --reporter=list`

Nada de banco, deploy nem e-mail. O arquivo `public/brand/logo-plenitude.png` já está no repositório (AD-038).

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E1 e do E11.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Componente `Logo` | unit (Testing Library) | Imagem e texto alternativo, link e nome, sem link nas landings, variante do rodapé | `src/components/site/logo.test.tsx` | `pnpm test` |
| Rodapé | unit (Testing Library) | O rodapé usa a variante de 72 px | `src/components/site/footer.test.tsx` | `pnpm test` |
| Alturas, proporção e alvo na página real | e2e | Medidas a 1440 e a 390 px em `/`, `/blog` e na landing | `e2e/logo.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Componente

```
T1
T1 → T2
```

### Phase 2: Página real

```
T2 → T3
```

---

## Task Breakdown

### T1: Componente Logo com a imagem oficial

**What**: `Logo` passa a mostrar `/brand/logo-plenitude.png` (`next/image`, sem otimização, largura e altura do arquivo) com o texto alternativo "Plenitude Centro Auditivo", em vez do texto; ganha a prop `variant` (`"cabecalho"`, padrão: 44 px de altura abaixo de 1024 px e 56 px a partir dele; `"rodape"`: 72 px), largura automática; o link continua para `/` com ", início" em `sr-only` e alvo mínimo de 44 px; com `link={false}`, sem link. Comentário de AD-019 atualizado para AD-038 e AD-039.
**Where**: `src/components/site/logo.tsx`
**Depends on**: None
**Reuses**: `src/components/blog/card-artigo.tsx` (`next/image` sem otimização)
**Requirement**: LG-01

**Done when**:

- [x] Cobre C1 (unit), C6 (unit) e C7 em `src/components/site/logo.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e01b): logo oficial no componente Logo [E1b/T1]`

---

### T2: Rodapé com a logo de 72 px

**What**: O rodapé do site usa `<Logo variant="rodape" />`; o cabeçalho e as landings ficam com a variante padrão.
**Where**: `src/components/site/footer.tsx`
**Depends on**: T1
**Reuses**: -
**Requirement**: LG-01

**Done when**:

- [x] Cobre C4 (unit) em `src/components/site/footer.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e01b): rodapé com a logo de 72 px [E1b/T2]`

---

### T3: Medidas da logo na página real

**What**: e2e que abre `/`, `/blog` e `/lp/avaliacao-auditiva` a 1440 e a 390 px e mede a logo: a imagem com o texto alternativo e nenhum logotipo textual nas três posições, as alturas de 56, 44 e 72 px, a proporção do arquivo, o link para `/` com alvo de 44 × 44 px no cabeçalho e no rodapé, e nenhum link na landing. Os testes de `e2e/landing.spec.ts` e `e2e/landing-aparelhos.spec.ts` que olham `[data-logo]` seguem passando.
**Where**: `e2e/logo.spec.ts`
**Depends on**: T2
**Reuses**: `e2e/pages.spec.ts` (medidas de alvo)
**Requirement**: LG-01

**Done when**:

- [x] Cobre C1 (e2e), C2, C3, C4 (e2e), C5 e C6 (e2e) em `e2e/logo.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e01b): medidas da logo na página real [E1b/T3]`

---

## Checks

**C1** - A imagem `/brand/logo-plenitude.png` com o texto alternativo "Plenitude Centro Auditivo" no cabeçalho, no rodapé e na landing, sem logotipo textual (LG-01, AC 1)
Proof: run unit | ✓ logo shows the official logo image with its alt text and no text logotype
Proof: run e2e | ✓ logo appears in the header the footer and the landing with no text logotype

**C2** - Logo de 56 px de altura no cabeçalho e na landing a 1440 px (LG-01, AC 2)
Proof: run e2e | ✓ logo is 56 px tall in the header and the landing from 1024 px
Proof: run e2e | ✓ logo keeps 44 and 56 px in the header with the larger font

**C3** - Logo de 44 px de altura no cabeçalho e na landing a 390 px (LG-01, AC 3)
Proof: run e2e | ✓ logo is 44 px tall in the header and the landing below 1024 px
Proof: run e2e | ✓ logo keeps 44 and 56 px in the header with the larger font

**C4** - Logo de 72 px de altura no rodapé (LG-01, AC 4)
Proof: run unit | ✓ footer shows the footer variant of the logo
Proof: run e2e | ✓ logo is 72 px tall in the footer

**C5** - Largura na proporção 946 : 345, com no máximo 1 px de diferença (LG-01, AC 5)
Proof: run e2e | ✓ logo keeps the proportion of the file

**C6** - Link para `/` com o nome "Plenitude Centro Auditivo, início" e alvo de pelo menos 44 × 44 px no cabeçalho e no rodapé (LG-01, AC 6)
Proof: run unit | ✓ logo links home with the name Plenitude Centro Auditivo, início
Proof: run e2e | ✓ logo links home with a 44 px target in the header and the footer

**C7** - Na landing, a logo sem link (LG-01, AC 7)
Proof: run unit | ✓ logo shows no link on landings
Proof: run unit | ✓ landing shell shows the logo without a link the phone and no menu
Proof: run e2e | ✓ logo shows no link in the landing header

**C8** - Se a imagem não carregar, o texto alternativo "Plenitude Centro Auditivo" cabe na caixa da logo no cabeçalho e no rodapé (LG-01, Edge Cases)
Proof: run e2e | ✓ logo fits the alt text in its box when the image does not load

---

## Handoff

**Dispatched:** 2026-12-16 - Verifier (sub-agente independente) sobre e801d64 mais os docs das provas, faixa 352f1f9..HEAD, com `check_proofs.py` 13 pass em e801d64; sem sub-agente de telas (nenhum critério cita captura); Verifier returned (FAIL, 4 achados: F1 Major, F2 a F4 Minor, fechados em e2951d7; C8 novo para o caso de borda); Verifier retomado em 2026-12-16 só para julgar C8 e conferir os consertos de F1 a F4: returned (F1 a F3 fechados; C8 "no" e F4 aberto em 43ba06c, porque o next/image deixava o texto alternativo transparente); F4 consertado de novo em 96038da, sem terceira rodada do Verifier; o usuário decidiu fechar em 2026-12-16: "Fechar e seguir"
**Settled mid-build:** 2026-12-16 - redação de LG-01 AC 1 e da linha "Arquivo da logo" da spec: o caminho do PNG virou "o arquivo `logo-plenitude`, servido em `/brand/`", sem mudar o que o critério pede, porque o `validate_verification.py` lia o caminho como captura de tela; informado ao usuário.
**Walked:** 2026-12-16, servidor de produção local (`pnpm build`, `next start --port 3100`). `/` a 1440 e a 390 px: a logo no cabeçalho com 56 e 44 px de altura, sem caixa de fundo visível sobre o grafite. `/blog` a 1440 px, rodapé: a logo de 72 px sobre o fundo mais escuro do rodapé, também sem caixa. `/lp/avaliacao-auditiva` a 1440 e a 390 px: a logo no topo, sem link, ao lado do telefone. Nenhum logotipo textual sobrou nas três posições.
