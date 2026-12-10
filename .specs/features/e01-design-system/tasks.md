# E1 Design system Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier and the screens sub-agent).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/e01-design-system/design.md`
**Status**: Approved
**Approved**: 2026-12-09 - user: "aprovado, pode executar aqui mesmo"
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run --reporter=verbose`
**Run e2e**: `pnpm exec playwright test --reporter=list`

Depende de E0 Fases 1 e 2 concluídas (app, Vitest, Playwright, `src/env.ts`).

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, AD-009, `tasks.md` de E0.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Tokens e CSS | unit | Cada critério de token e de movimento lido do CSS | `tests/design/*.test.ts` | `pnpm test` |
| Lib (`settings`, `track`, `forbidden-terms`, `design-system`) | unit | Todos os ramos; 1:1 com os critérios; um caso por termo proibido | `src/lib/**/*.test.ts` | `pnpm test` |
| Componentes | unit (Testing Library) | Cada controle exercido pelo gesto do critério; variantes e flags | `src/components/**/*.test.tsx` | `pnpm test` |
| Regras que só a renderização mostra | e2e | Cada critério renderizado, em 1440 e 390 px | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Telas com captura | browser | Foto na largura da captura, julgada pelo sub-agente de telas | `captures/*.running.png` | - |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm test` |
| Full | Tarefas com e2e | `pnpm test && pnpm test:e2e` |
| Build | Fim de fase | `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test` |

---

## Execution Plan

Phases are ordered and run sequentially - each phase completes before the next begins, and tasks within a phase execute in order.

### Phase 1: Fundamentos

```
T1 → T2 → T4
T1 → T3
T5
```

### Phase 2: Primitivos

```
T7 → T8
T7 → T9
T6
T10
```

### Phase 3: Estrutura do site

```
T11 → T12 → T19
T18 → T19
T14 → T17
T15 → T17
T16 → T17
T12 → T20
T13 → T20
```

### Phase 4: Componentes de conteúdo

```
T21
T22
T23
```

### Phase 5: Montagem e verificação

```
T24 → T25
T24 → T26
```

### Phase 6: Ajustes da verificação

```
T29 → T30 → T33
T29 → T33
T31 → T33
T27
T28
T32
```

### Phase 7: Telas do celular, round 2

```
T34
```

---

## Task Breakdown

### Phase 1: Fundamentos · tarefas

### T1: Tokens da marca

**What**: As 7 cores do Manual, superfícies `data-surface` com o token semântico `--color-accent-text`, espaços, raios, sombras e escala tipográfica em `@theme`.
**Where**: `src/app/globals.css`
**Depends on**: None
**Reuses**: CSS gerado em E0-T1
**Requirement**: DS-01

**Done when**:

- [x] `tests/design/tokens.test.ts` cobre C1
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): tokens da marca [E1-01/T1]`

---

### T2: Fontes da marca

**What**: Cinzel, Cormorant Garamond, Jost e Italianno via `next/font/google`, só nos pesos de `design.md`, aplicadas no layout raiz.
**Where**: `src/app/fonts.ts`
**Depends on**: T1
**Reuses**: -
**Requirement**: DS-01

**Done when**:

- [x] `src/app/fonts.test.ts` cobre C2
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): fontes da marca [E1-02/T2]`

---

### T3: Utilitários de movimento

**What**: `.reveal` com `animation-timeline: view()` só dentro de `@supports` e `prefers-reduced-motion: no-preference`; keyframes `ondas`, `orelha-flutua`, `faixa`, `desenha-curva`; regra global que zera animação e transição com movimento reduzido.
**Where**: `src/styles/motion.css`
**Depends on**: T1
**Reuses**: -
**Requirement**: DS-04

**Done when**:

- [x] `tests/design/motion.test.ts` cobre C30 e C32 lendo o CSS com postcss
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): utilitários de movimento [E1-03/T3]`

---

### T4: Página /design-system atrás de flag

**What**: `isDesignSystemEnabled(env)` e a página com a paleta e a escala tipográfica; responde 404 sem `ENABLE_DESIGN_SYSTEM=1`. O Playwright liga a flag.
**Where**: `src/app/design-system/page.tsx`
**Depends on**: T2
**Reuses**: `src/env.ts`
**Requirement**: DS-01

**Done when**:

- [x] `src/lib/design-system.test.ts` cobre a flag; `e2e/design-system.spec.ts` abre a página com 200
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e01): página design-system [E1-16/T4]`

---

### T5: Lista única de termos proibidos

**What**: `FORBIDDEN_TERMS`, `ALLOWED_PHRASES` e `findForbiddenTerms(text)` com posição, normalizando caixa e acento (AD-003).
**Where**: `src/lib/compliance/forbidden-terms.ts`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-06

**Done when**:

- [x] `src/lib/compliance/forbidden-terms.test.ts` cobre C36 a C39 com um caso por termo
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): termos proibidos [E1-15/T5]`

---

### Phase 2: Primitivos · tarefas

### T6: Botão

**What**: `Button` com variantes primary, outline e link com seta; `<a>` quando há `href`; altura mínima 44 px; foco visível.
**Where**: `src/components/ui/button.tsx`
**Depends on**: None
**Reuses**: tokens de T1
**Requirement**: DS-02

**Done when**:

- [x] `button.test.tsx` cobre C10
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): botão [E1-04/T6]`

---

### T7: Section

**What**: `Section` com `surface` dark ou light, que define `data-surface` e o fundo.
**Where**: `src/components/ui/section.tsx`
**Depends on**: None
**Reuses**: tokens de T1
**Requirement**: DS-02

**Done when**:

- [x] `section.test.tsx` confere o `data-surface` de cada superfície
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): section [E1-05/T7]`

---

### T8: Eyebrow e FioDourado

**What**: `Eyebrow` (Jost, caixa alta, espaçado) e `FioDourado` (linha ouro).
**Where**: `src/components/ui/eyebrow.tsx`
**Depends on**: T7
**Reuses**: `Section`
**Requirement**: DS-02

**Done when**:

- [x] `eyebrow.test.tsx` confere texto e papel decorativo do fio (`aria-hidden`)
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): eyebrow e fio dourado [E1-05/T8]`

---

### T9: Card

**What**: `Card` nos tons light, dark e featured, como nas capturas.
**Where**: `src/components/ui/card.tsx`
**Depends on**: T7
**Reuses**: `Section`
**Requirement**: DS-02

**Done when**:

- [x] `card.test.tsx` confere as três variantes
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): card [E1-09/T9]`

---

### T10: Assinatura

**What**: `Assinatura` em Italianno com `data-assinatura`.
**Where**: `src/components/ui/assinatura.tsx`
**Depends on**: None
**Reuses**: fontes de T2
**Requirement**: DS-01

**Done when**:

- [x] `assinatura.test.tsx` cobre C6
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): assinatura [E1-02/T10]`

---

### Phase 3: Estrutura do site · tarefas

### T11: Dados da clínica

**What**: `content/site.ts` com nome, CNPJ, responsável, telefones, WhatsApp, e-mail, endereço, Instagram, assinatura e as flags `show_crfa` e `show_specialist_title` desligadas.
**Where**: `src/content/site.ts`
**Depends on**: None
**Reuses**: `docs/PRD.md`
**Requirement**: DS-02

**Done when**:

- [x] `site.test.ts` confere CNPJ, telefones e flags desligadas
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): dados da clínica [E2-01/T11]`

---

### T12: Leitura de settings com fallback

**What**: `getPublicSettings(fetcher?)` tenta o banco e devolve `content/site.ts` em qualquer erro.
**Where**: `src/lib/settings.ts`
**Depends on**: T11
**Reuses**: `src/lib/supabase/server.ts`
**Requirement**: DS-02

**Done when**:

- [x] `settings.test.ts` cobre C40
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): settings com fallback [E2-01/T12]`

---

### T13: Evento de analytics

**What**: `track(event, params)` que grava em `window.dataLayer`.
**Where**: `src/lib/analytics/track.ts`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-02

**Done when**:

- [x] `track.test.ts` confere o objeto gravado
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): track de analytics [E1-08/T13]`

---

### T14: Logo provisória

**What**: `Logo` textual "PLENITUDE · CENTRO AUDITIVO" em Cinzel, link para `/` (AD-019).
**Where**: `src/components/site/logo.tsx`
**Depends on**: None
**Reuses**: fontes de T2
**Requirement**: DS-02

**Done when**:

- [x] `logo.test.tsx` confere texto e link
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): logo provisória [E1-06/T14]`

---

### T15: Controle de tamanho de fonte

**What**: `FontSizeToggle` (client) alterna `data-font-scale` no `<html>` e grava em `localStorage`; `FontSizeScript` aplica a escolha antes da primeira pintura (AD-018).
**Where**: `src/components/site/font-size-toggle.tsx`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-05

**Done when**:

- [x] `font-size-toggle.test.tsx` cobre C33 e C34
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): controle de fonte [E1-14/T15]`

---

### T16: Menu mobile

**What**: `MobileMenu` (client): diálogo com foco preso, Esc fecha e o foco volta ao botão; sem JS, vira `<details>`.
**Where**: `src/components/site/mobile-menu.tsx`
**Depends on**: None
**Reuses**: `Button`
**Requirement**: DS-02

**Done when**:

- [x] `mobile-menu.test.tsx` cobre C14
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): menu mobile [E1-06/T16]`

---

### T17: Header

**What**: `Header` com Logo, links na ordem da captura, `FontSizeToggle`, CTA "Agendar avaliação" para `/agendar` e `MobileMenu` abaixo de 1024 px.
**Where**: `src/components/site/header.tsx`
**Depends on**: T14, T15, T16
**Reuses**: `Button`
**Requirement**: DS-02

**Done when**:

- [x] `header.test.tsx` cobre C13
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): header [E1-06/T17]`

---

### T18: Selo Beltone

**What**: `SeloBeltone` com o placeholder "[SELO OFICIAL BELTONE]" até a arte oficial.
**Where**: `src/components/site/selo-beltone.tsx`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-03

**Done when**:

- [x] `selo-beltone.test.tsx` cobre C26
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): selo beltone [E1-11/T18]`

---

### T19: Footer

**What**: `Footer` com navegação, atendimento, redes, bloco Beltone separado e a linha de identificação CFFa com as flags.
**Where**: `src/components/site/footer.tsx`
**Depends on**: T12, T18
**Reuses**: `Eyebrow`, `getPublicSettings`
**Requirement**: DS-02

**Done when**:

- [x] `footer.test.tsx` cobre C15 a C18
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): footer [E1-07/T19]`

---

### T20: WhatsApp flutuante

**What**: `WhatsAppButton` (client) com link `wa.me` e mensagem da página, e `track("whatsapp_click", { path })` no clique.
**Where**: `src/components/site/whatsapp-button.tsx`
**Depends on**: T12, T13
**Reuses**: `track`
**Requirement**: DS-02

**Done when**:

- [x] `whatsapp-button.test.tsx` cobre C20 e C21
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): whatsapp flutuante [E1-08/T20]`

---

### Phase 4: Componentes de conteúdo · tarefas

### T21: Audiograma

**What**: `Audiograma` em SVG com as frequências 250 a 8k Hz, legenda, `role="img"`, descrição em texto e a classe de desenho da curva.
**Where**: `src/components/site/audiograma.tsx`
**Depends on**: None
**Reuses**: keyframes de T3
**Requirement**: DS-03

**Done when**:

- [x] `audiograma.test.tsx` cobre C22 e C23
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): audiograma [E1-10/T21]`

---

### T22: CardModelo

**What**: `CardModelo` com imagem, rótulo, nome, resumo e link para `/aparelhos-auditivos/<slug>`; o tipo das props não tem preço.
**Where**: `src/components/site/card-modelo.tsx`
**Depends on**: None
**Reuses**: `Card`
**Requirement**: DS-03

**Done when**:

- [x] `card-modelo.test.tsx` cobre C24 (com `expectTypeOf`) e C25
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): card modelo [E1-12/T22]`

---

### T23: Faixa de queixas

**What**: `FaixaQueixas` (client) em loop CSS, cópia duplicada com `aria-hidden`, pausa em hover e foco.
**Where**: `src/components/site/faixa-queixas.tsx`
**Depends on**: None
**Reuses**: keyframes de T3
**Requirement**: DS-03

**Done when**:

- [x] `faixa-queixas.test.tsx` cobre C27
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e01): faixa de queixas [E1-13/T23]`

---

### Phase 5: Montagem e verificação · tarefas

### T24: Montagem do /design-system

**What**: A página mostra Header, Footer, botões, cards, Eyebrow, Assinatura, Audiograma, CardModelo, SeloBeltone, FaixaQueixas e WhatsApp, em superfícies escura e clara, com `.reveal`.
**Where**: `src/app/design-system/page.tsx`
**Depends on**: None
**Reuses**: todos os componentes de E1
**Requirement**: DS-02

**Done when**:

- [x] `e2e/design-system.spec.ts` confere a presença de cada componente; fotos de C8 e C9 tiradas
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e01): monta design-system [E1-16/T24]`

---

### T25: Acessibilidade com axe

**What**: Teste axe em 1440 px e 390 px da página `/design-system`.
**Where**: `e2e/design-system-a11y.spec.ts`
**Depends on**: T24
**Reuses**: `@axe-core/playwright`
**Requirement**: DS-02

**Done when**:

- [x] Zero violação séria ou crítica
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e01): axe no design-system [E1-04/T25]`

---

### T26: Regras renderizadas

**What**: Testes e2e das regras que só a página renderizada mostra: Cinzel, 18 px, ouro sobre claro, Assinatura única, alvos de 44 px, foco, "Dra.", movimento reduzido, `view()`, pausa da faixa, fonte antes da pintura, sem JS e 320 px.
**Where**: `e2e/rendered.spec.ts`
**Depends on**: T24
**Reuses**: -
**Requirement**: DS-01

**Done when**:

- [x] Cobre C3, C4, C5, C7, C11, C12, C19, C28, C29, C31, C35, C41 e C42
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: build
**Commit**: `feat(e01): regras renderizadas [E1-01/T26]`

---

### Phase 6: Ajustes da verificação · tarefas

**Approved**: 2026-12-10 - user: "ok, siga as recomendações e corrija tudo"

### T27: Pontos do audiograma

**What**: Os pontos usam `var(--color-surface-raised)`; teste renderizado do preenchimento.
**Where**: `src/components/site/audiograma.tsx`, `e2e/rendered.spec.ts`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-07

**Done when**:

- [x] Cobre C43
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `fix(e01): pontos do audiograma [E1-17/T27]`

---

### T28: Termos proibidos: emoji e Drª

**What**: Mapa de origem por unidade de código e normalização NFKD; varredura de página pega "Drª".
**Where**: `src/lib/compliance/forbidden-terms.ts`, `e2e/rendered.spec.ts`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-07

**Done when**:

- [x] Cobre C44 e C45; C19 passa a pegar "Drª"
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: full
**Commit**: `fix(e01): termos proibidos com emoji e Drª [E1-18/T28]`

---

### T29: Seta no botão e pílula Em destaque

**What**: `Button` aceita `arrow`; componente `Destaque`; teste de C10 confere a aparência de cada variante.
**Where**: `src/components/ui/button.tsx`, `src/components/ui/destaque.tsx`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-07

**Done when**:

- [x] Cobre C49 e C50; C10 reforçado
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: full
**Commit**: `feat(e01): seta no botão e pílula em destaque [E1-19/T29]`

---

### T30: Cartões de queixa e de serviço

**What**: `CardQueixa` (claro e escuro, número na linha no celular) e `CardServico` (normal, destaque e compacto), como a captura.
**Where**: `src/components/site/card-queixa.tsx`, `src/components/site/card-servico.tsx`
**Depends on**: T29
**Reuses**: `Card`, `Destaque`
**Requirement**: DS-07

**Done when**:

- [x] Cobre C52, C53 e C54
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: full
**Commit**: `feat(e01): cartões de queixa e de serviço [E1-20/T30]`

---

### T31: Rodapé como a captura e lendo settings

**What**: Colunas e linha legal da captura no desktop e no celular, linha de teleconsulta e `SiteFooter` que lê `getPublicSettings`.
**Where**: `src/components/site/footer.tsx`, `src/components/site/site-footer.tsx`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-07

**Done when**:

- [x] Cobre C47, C48 e C51
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: full
**Commit**: `feat(e01): rodapé da captura com settings [E1-21/T31]`

---

### T32: Ouro só pela superfície

**What**: Troca `text-ouro` por `text-accent` nos componentes; teste estático que barra a cor ouro direta.
**Where**: `src/components/**`, `tests/design/accent.test.ts`
**Depends on**: None
**Reuses**: -
**Requirement**: DS-07

**Done when**:

- [x] Cobre C55
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `fix(e01): ouro só pela superfície [E1-22/T32]`

---

### T33: Remontagem do /design-system

**What**: Rótulo curto no celular, novos cartões, link bronze na superfície clara, sem estouro a 320 px com A+, teste de foco que percorre todos os elementos.
**Where**: `src/app/design-system/page.tsx`, `e2e/rendered.spec.ts`
**Depends on**: T29, T30, T31
**Reuses**: componentes de E1
**Requirement**: DS-07

**Done when**:

- [x] Cobre C46 e C56; C12 percorre todos os focáveis
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: build
**Commit**: `feat(e01): remonta design-system após a verificação [E1-23/T33]`

---

### Phase 7: Telas do celular, round 2 · tarefas

**Approved**: 2026-12-10 - user: "ok, corrija os 4 pontos do celular"

### T34: Celular como a captura

**What**: Abaixo de 640 px o botão do herói sem seta; abaixo de 768 px o cartão escuro de queixa sem link, o cartão de serviço em destaque com o texto curto e o audiograma só com a curva.
**Where**: `src/components/ui/button.tsx`, `src/components/site/card-queixa.tsx`, `src/components/site/card-servico.tsx`, `src/components/site/audiograma.tsx`, `src/app/design-system/page.tsx`, `e2e/rendered.spec.ts`
**Depends on**: None
**Reuses**: componentes de E1
**Requirement**: DS-08

**Done when**:

- [ ] Cobre C57, C58, C59 e C60
- [ ] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e`
- [ ] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: build
**Commit**: `fix(e01): celular como a captura [E1-24/T34]`

---

## Checks

**C1** - O tema define exatamente as 7 cores do Manual com os hex do spec (DS-01, AC 1)
Proof: run unit | ✓ tokens theme defines exactly the seven brand colors

**C2** - As fontes carregam só os pesos listados em `design.md` (DS-01, AC 2)
Proof: run unit | ✓ fonts loads only the listed weights

**C3** - Títulos renderizam em Cinzel, caixa alta, peso 400 (DS-01, AC 3)
Proof: run e2e | ✓ rendered headings use Cinzel uppercase weight 400

**C4** - Texto de leitura renderiza com 18 px ou mais (DS-01, AC 4)
Proof: run e2e | ✓ rendered body text is at least 18px

**C5** - Nenhum texto renderizado em ouro `#D6A94C` sobre fundo off-white (DS-01, AC 5)
Proof: run e2e | ✓ rendered no ouro text on a light surface

**C6** - `Assinatura` renderiza Italianno com `data-assinatura` (DS-01, AC 6)
Proof: run unit | ✓ assinatura renders Italianno with data-assinatura

**C7** - Cada página tem no máximo uma `Assinatura` (DS-01, AC 6)
Proof: run e2e | ✓ rendered assinatura appears at most once per page

**C8** - Em 1440 px, Header, botões, cards e Footer seguem `captures/home-desktop.png` (DS-02, AC 1)
Proof: browser captures/home-desktop.running.png

**C9** - Em 390 px, Header, botões, cards e Footer seguem `captures/home-mobile.png` (DS-02, AC 2)
Proof: browser captures/home-mobile.running.png

**C10** - `Button` tem as variantes primary, outline e link (DS-02, AC 3)
Proof: run unit | ✓ button renders primary outline and link variants

**C11** - Todo botão e link interativo mede ao menos 44 × 44 px (DS-02, AC 3)
Proof: run e2e | ✓ rendered every button and link is at least 44px

**C12** - Foco por teclado mostra anel com contraste ≥ 3:1 (DS-02, AC 4)
Proof: run e2e | ✓ rendered focus ring is visible with 3 to 1 contrast

**C13** - Header lista Logo, A clínica, Serviços, Aparelhos auditivos, Dúvidas, Blog, Contato e Agendar avaliação, nessa ordem (DS-02, AC 5)
Proof: run unit | ✓ header lists the menu in the capture order

**C14** - Menu mobile prende o foco e fecha com Esc (DS-02, AC 6)
Proof: run unit | ✓ mobile menu traps focus and closes on Escape

**C15** - Footer mostra "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga" (DS-02, AC 7)
Proof: run unit | ✓ footer shows the CFFa identification line

**C16** - CRFa só aparece com `show_crfa` ligado (DS-02, AC 8)
Proof: run unit | ✓ footer appends the CRFa only when show_crfa is on

**C17** - "Especialista em Audiologia" só aparece com a flag ligada (DS-02, AC 9)
Proof: run unit | ✓ footer appends Especialista em Audiologia only when the flag is on

**C18** - "Representante oficial Beltone" fica num bloco separado da logo Plenitude (DS-02, AC 10)
Proof: run unit | ✓ footer renders the Beltone block apart from the logo

**C19** - Nenhuma página renderizada contém "Dra." (DS-02, AC 11)
Proof: run e2e | ✓ rendered no page contains Dra

**C20** - O WhatsApp abre `https://wa.me/5567991272015` com a mensagem da página (DS-02, AC 12)
Proof: run unit | ✓ whatsapp button opens wa.me with the page message

**C21** - O clique no WhatsApp grava `whatsapp_click` com o caminho (DS-02, AC 13)
Proof: run unit | ✓ whatsapp button tracks whatsapp_click with the path

**C22** - Audiograma mostra 250, 500, 1k, 2k, 4k, 6k e 8k Hz e a legenda do spec (DS-03, AC 1)
Proof: run unit | ✓ audiograma renders the seven frequencies and the caption

**C23** - Audiograma tem descrição em texto para leitor de tela (DS-03, AC 2)
Proof: run unit | ✓ audiograma exposes a text description

**C24** - O tipo das props de `CardModelo` não aceita preço (DS-03, AC 3)
Proof: run unit | ✓ card modelo props have no price field

**C25** - "Quero conhecer" leva a `/aparelhos-auditivos/<slug>` (DS-03, AC 4)
Proof: run unit | ✓ card modelo links to the model page

**C26** - `SeloBeltone` mostra "[SELO OFICIAL BELTONE]" sem a arte (DS-03, AC 5)
Proof: run unit | ✓ selo beltone renders the placeholder while the artwork is missing

**C27** - A faixa mostra as seis queixas da captura (DS-03, AC 6)
Proof: run unit | ✓ faixa de queixas shows the six complaints

**C28** - A faixa pausa em hover e em foco (DS-03, AC 7)
Proof: run e2e | ✓ rendered faixa pauses on hover and focus

**C29** - Com movimento reduzido, nenhuma animação roda (DS-04, AC 1)
Proof: run e2e | ✓ rendered reduced motion runs no animation

**C30** - Estilos de `.reveal` só existem dentro do bloco `@supports (animation-timeline: view())` (DS-04, AC 2)
Proof: run unit | ✓ motion reveal styles only inside the supports block

**C31** - Em navegador com suporte, `.reveal` usa `animation-timeline: view()` (DS-04, AC 3)
Proof: run e2e | ✓ rendered reveal uses the view timeline

**C32** - Os quatro keyframes existem (DS-04, AC 4)
Proof: run unit | ✓ motion defines the four keyframes

**C33** - "A+" põe a fonte raiz em 112,5% (DS-05, AC 1)
Proof: run unit | ✓ font size toggle sets 112.5 percent

**C34** - Um segundo clique volta a 100% (DS-05, AC 2)
Proof: run unit | ✓ font size toggle returns to 100 percent

**C35** - Depois de recarregar, a escala escolhida vale antes da primeira pintura (DS-05, AC 3)
Proof: run e2e | ✓ rendered font scale is applied before first paint after reload

**C36** - `findForbiddenTerms` acha cada termo da lista com a posição (DS-06, AC 1)
Proof: run unit | ✓ forbidden terms finds every listed term

**C37** - A busca ignora caixa e acento (DS-06, AC 2)
Proof: run unit | ✓ forbidden terms ignores case and accents

**C38** - Frases da lista de exceções não são reportadas (DS-06, AC 3)
Proof: run unit | ✓ forbidden terms skips allowed phrases

**C39** - Texto limpo devolve lista vazia (DS-06, AC 4)
Proof: run unit | ✓ forbidden terms returns empty for clean text

**C40** - Com o banco fora, o Footer usa `content/site.ts` (DS-02, edge case 1)
Proof: run unit | ✓ settings falls back to site content when the database fails

**C41** - Sem JavaScript, links do Header e WhatsApp funcionam (DS-02, edge case 2)
Proof: run e2e | ✓ rendered header and whatsapp work without javascript

**C42** - Em 320 px nenhum componente estoura na horizontal (DS-02, edge case 3)
Proof: run e2e | ✓ rendered no horizontal overflow at 320px


**C43** - Os pontos do audiograma são preenchidos com a cor da superfície elevada, nunca preto (DS-07, AC 1)
Proof: run e2e | ✓ rendered audiograma points are filled with the raised surface

**C44** - Depois de um emoji, `findForbiddenTerms` devolve a posição e o trecho exatos (DS-07, AC 2)
Proof: run unit | ✓ forbidden terms keeps positions after an emoji

**C45** - "Drª" é reportado como "Dra." (DS-07, AC 3)
Proof: run unit | ✓ forbidden terms finds Dra with the ordinal indicator

**C46** - Com a fonte em 112,5%, nada estoura a 320 px (DS-07, AC 4)
Proof: run e2e | ✓ rendered no horizontal overflow at 320px with the larger font

**C47** - O Footer mostra "Teleconsulta para todo o MS" (DS-07, AC 5)
Proof: run unit | ✓ footer shows the teleconsulta line

**C48** - O Footer público mostra os valores lidos de settings e cai em content/site.ts sem banco (DS-07, AC 6)
Proof: run unit | ✓ site footer renders the settings it reads

**C49** - Primary e outline aceitam a seta; link sempre a mostra (DS-07, AC 7)
Proof: run unit | ✓ button shows the arrow on primary and outline when asked

**C50** - "Em destaque" é uma pílula ouro preenchida com texto grafite (DS-07, AC 8)
Proof: run e2e | ✓ rendered destaque is a filled ouro pill

**C51** - Footer segue a captura no desktop e no celular (DS-07, AC 9)
Proof: run e2e | ✓ rendered footer follows the capture on desktop and mobile

**C52** - `CardQueixa` mostra número e frase nos tons claro e escuro, com link opcional (DS-07, AC 10)
Proof: run unit | ✓ card queixa renders number and sentence in both tones

**C53** - No celular, o número do `CardQueixa` fica na linha da frase (DS-07, AC 10)
Proof: run e2e | ✓ rendered card queixa keeps the number on the sentence line on mobile

**C54** - `CardServico` normal, destaque e compacto como a captura (DS-07, AC 11)
Proof: run unit | ✓ card servico renders the full featured and compact forms

**C55** - Nenhum componente põe a cor ouro direto no texto (DS-07, AC 12)
Proof: run unit | ✓ accent no component sets the ouro text colour directly

**C56** - No celular, o botão do herói diz "Agende sua avaliação" em uma linha centralizada (DS-07, AC 13)
Proof: run e2e | ✓ rendered hero button reads the short label on one centred line on mobile

**C57** - Abaixo de 640 px o botão do herói não tem seta; a partir de 640 px tem (DS-08, AC 1)
Proof: run e2e | ✓ rendered hero arrow shows only from 640px

**C58** - Abaixo de 768 px o cartão escuro de queixa não mostra o link (DS-08, AC 2)
Proof: run e2e | ✓ rendered dark card queixa shows its link only from 768px

**C59** - Abaixo de 768 px o cartão de serviço em destaque mostra só o texto curto (DS-08, AC 3)
Proof: run e2e | ✓ rendered featured card servico shows the short text on mobile

**C60** - Abaixo de 768 px o audiograma desenha só a curva (DS-08, AC 4)
Proof: run e2e | ✓ rendered audiograma draws the points only from 768px

---

## Handoff

The feature's live state, written as it happens - a compaction gives no warning.

**Settled mid-build:**

- Superfícies elevadas e afundadas são misturas da paleta com branco e preto (`color-mix`), não cores novas: `raised` claro = off-white 35% + branco; `raised` escuro = grafite 78% + grafite médio; `sunken` = grafite 80% + preto.
- Texto de destaque na superfície clara = bronze 90% + grafite. Bronze puro sobre off-white mede 4,48:1 (axe, T25), abaixo do AA 4,5:1. A diferença não se percebe. Confirmado em 2026-12-10, user: "ok para o bronze".
- Regras de superfície (`[data-surface]`) ficam em `@layer base`, para utilitários vencerem; `:root` recebe os tokens da superfície escura.
- Cormorant Garamond carrega 400 e 500, normal e itálico (itálico da faixa de queixas).
- ESLint: `no-unused-vars` como erro, `lint` com `--max-warnings=0`.
- `Card` ganhou `flush` (sem padding, imagem de borda a borda) e `goldBorder` (vitrine de modelos). Classes de mesma propriedade nunca vão no `className` de um componente que já as define: o CTA do Header no mobile estava visível por `hidden` contra `inline-flex` (achado na foto de T24).
- `Section` põe a margem lateral por fora do container de 1320 px, como a captura. Margem (20 a 32 px) e respiro (64 a 130 px) são fluidos com `clamp`.
- Nome acessível começa pelo texto visível: a logo usa o próprio texto + ", início"; o botão se chama "A+, aumentar o tamanho do texto" (axe `label-content-name-mismatch`).
- A faixa de queixas é componente de servidor: o laço e a pausa são só CSS. A moldura é focável (`tabIndex=0`, `role=region`) e `.faixa-pausa` pausa a trilha em hover e foco.
- Fotos `*.running.png`: build com `ENABLE_DESIGN_SYSTEM=1` (a flag vale no build), página inteira com `reducedMotion: "reduce"`, porque numa foto de página inteira os `.reveal` abaixo da janela ficam com opacidade 0.
- Títulos: a captura escreve em caixa mista e a Cinzel mostra versalete; o spec (DS-01 AC 3) pede `uppercase`. Mantido o spec, 2026-12-10, user: "manter o spec". As duas diferenças entraram em `## Differences from the source` do spec.
**Dispatched:** 2026-12-10 - Verifier e sub-agente de telas, round 1, sobre 409ac45+ (diff e8160ba^..HEAD) - ambos returned; sub-agente de telas, round 2, sobre c331235 (só as linhas `differs`) - returned
**Walked:** `ENABLE_DESIGN_SYSTEM=1 pnpm build && ENABLE_DESIGN_SYSTEM=1 pnpm start --port 3101`; abrir `http://localhost:3101/design-system` numa janela de 1440 × 900 (home-desktop) e de 390 × 844 (home-mobile), com `reducedMotion: "reduce"` (sem isso, os `.reveal` abaixo da janela ficam com opacidade 0 numa foto de página inteira), esperar `document.fonts.ready` e fotografar a página inteira a 1x. A página reúne os componentes da Home; C8 e C9 julgam Header, botões, cards e Footer.

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7

Phase 1:  T1, T2, T3, T4, T5
Phase 2:  T6, T7, T8, T9, T10
Phase 3:  T11, T12, T13, T14, T15, T16, T17, T18, T19, T20
Phase 4:  T21, T22, T23
Phase 5:  T24, T25, T26
Phase 6:  T27, T28, T29, T30, T31, T32, T33
Phase 7:  T34
```

Execution is strictly sequential - there is no intra-phase parallelism.
