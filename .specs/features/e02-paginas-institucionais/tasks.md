# E2 Páginas institucionais Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/e02-paginas-institucionais/design.md`
**Status**: Approved
**Approved**: 2026-12-10 - user: "aprovado"
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run --reporter=verbose`
**Run e2e**: `pnpm exec playwright test --reporter=list`

Depende de E1 concluído. Lê o banco com fallback (AD-024); as tabelas nascem no E4.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, AD-009, `tasks.md` de E1.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Leituras com fallback (`src/lib/**`) | unit | Caminho com dados, sem dados e com falha do banco | `src/lib/**/*.test.ts` | `pnpm test` |
| Conteúdo (`src/content/**`) | unit | Contagem, termos proibidos, regras do critério | `src/content/*.test.ts` | `pnpm test` |
| Componentes | unit (Testing Library) | Cada controle exercido pelo gesto do critério | `src/components/**/*.test.tsx` | `pnpm test` |
| Páginas | e2e | Cada critério renderizado, nas larguras que ele cita | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Telas com captura | browser | Foto na largura da captura, julgada pelo sub-agente de telas | `captures/*.running.png` | - |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm test` |
| Full | Tarefas com e2e | `pnpm test && pnpm test:e2e` |
| Build | Tarefas com tela capturada e fim de fase | `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e` |

---

## Execution Plan

Phases are ordered and run sequentially - each phase completes before the next begins, and tasks within a phase execute in order.

### Phase 1: Base: leituras, conteúdo, componentes e layout

```
T5 → T10
T1
T2
T3
T4
T6
T7
T8
T9
```

### Phase 2: Home

```
T11 → T12
T11 → T13
T11 → T14
T11 → T15
T11 → T16
T11 → T17
T12 → T18
T13 → T18
T14 → T18
T15 → T18
T16 → T18
T17 → T18
```

### Phase 3: A clínica e serviços

```
T20 → T21
T20 → T22
T20 → T23
T21 → T24
T22 → T24
T23 → T24
T19
```

### Phase 4: Dúvidas, contato, landing e privacidade

```
T25
T26
T27
T28
```

### Phase 5: Conformidade

```
T29
```

---

## Task Breakdown

### Phase 1: Base: leituras, conteúdo, componentes e layout · tarefas

### T1: Modelos em destaque com fallback

**What**: `getFeaturedModels()` lê até 3 modelos ativos e em destaque; sem banco ou sem destaque, devolve os 3 placeholders.
**Where**: `src/lib/catalog/featured.ts`, `src/content/modelos-placeholder.ts`
**Depends on**: None
**Reuses**: `src/lib/settings.ts` (padrão do fetcher)
**Requirement**: PG-02

**Done when**:

- [x] Cobre C12
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): modelos em destaque com fallback [E2-01/T1]`

---

### T2: Depoimentos autorizados

**What**: `getAuthorizedTestimonials(limit)`: só autorizados, primeiro nome e cidade; sem banco, lista vazia.
**Where**: `src/lib/testimonials.ts`
**Depends on**: None
**Reuses**: `src/lib/settings.ts`
**Requirement**: PG-02

**Done when**:

- [x] Cobre C13
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): leitura de depoimentos autorizados [E2-02/T2]`

---

### T3: Posts recentes

**What**: `getLatestPosts(limit)`: publicados com `published_at <= now()`, mais recentes primeiro; sem banco, lista vazia.
**Where**: `src/lib/blog/latest.ts`
**Depends on**: None
**Reuses**: `src/lib/settings.ts`
**Requirement**: PG-02

**Done when**:

- [x] Cobre C15
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): leitura dos posts recentes [E2-03/T3]`

---

### T4: Conteúdo das dúvidas

**What**: 10 a 14 perguntas e respostas, com as 5 da Home e as 4 da avaliação marcadas; garantia em termos gerais.
**Where**: `src/content/faq.ts`
**Depends on**: None
**Reuses**: `forbidden-terms.ts`
**Requirement**: PG-09

**Done when**:

- [x] Cobre C40, C42
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): conteúdo das dúvidas frequentes [E2-04/T4]`

---

### T5: Mensagem do WhatsApp por página

**What**: Mapa caminho → mensagem; o botão flutuante usa a da página e a padrão nas outras.
**Where**: `src/content/whatsapp.ts`, `src/components/site/whatsapp-button.tsx`
**Depends on**: None
**Reuses**: `WhatsAppButton`
**Requirement**: PG-01

**Done when**:

- [x] Cobre C4
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): mensagem do WhatsApp por página [E2-05/T5]`

---

### T6: PhoneLink

**What**: Link `tel:` em formato internacional que chama `track("phone_click")` com caminho e linha.
**Where**: `src/components/site/phone-link.tsx`
**Depends on**: None
**Reuses**: `track()`
**Requirement**: PG-13

**Done when**:

- [x] Cobre C60
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): telefone clicável com evento [E2-06/T6]`

---

### T7: Acordeão

**What**: Perguntas em `details`/`summary`, legíveis sem JavaScript, no visual da captura (sinal + e ×).
**Where**: `src/components/ui/accordion.tsx`
**Depends on**: None
**Reuses**: tokens do E1
**Requirement**: PG-09

**Done when**:

- [x] Sem check próprio: o acordeão é provado pelo C17, C28 e C41
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): acordeão acessível [E2-07/T7]`

---

### T8: Breadcrumb

**What**: Trilha com link em cada nível anterior e `aria-current` no último.
**Where**: `src/components/ui/breadcrumb.tsx`
**Depends on**: None
**Reuses**: tokens do E1
**Requirement**: PG-04

**Done when**:

- [x] Cobre C26
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): breadcrumb [E2-08/T8]`

---

### T9: Mapa sob demanda

**What**: Painel estático com "Carregar mapa" e "Como chegar"; o iframe do Google só entra após o clique.
**Where**: `src/components/site/mapa.tsx`
**Depends on**: None
**Reuses**: `Button`
**Requirement**: PG-10

**Done when**:

- [x] Cobre C47
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): mapa sob demanda [E2-09/T9]`

---

### T10: Layout do site e 404

**What**: Grupo `(site)` com Header, Footer e WhatsApp; a Home provisória vai para o grupo; `not-found` com H1, link e CTA.
**Where**: `src/app/(site)/layout.tsx`, `src/app/(site)/page.tsx`, `src/app/not-found.tsx`, `e2e/pages.spec.ts`
**Depends on**: T5
**Reuses**: Header, SiteFooter, WhatsAppButton
**Requirement**: PG-01

**Done when**:

- [x] Cobre C1, C3
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): layout do site e página 404 [E2-10/T10]`

---

### Phase 2: Home · tarefas

### T11: Home: hero, queixas e serviços

**What**: Hero com os dois botões, faixa de queixas, seis cartões de queixa e três de serviço.
**Where**: `src/components/home/hero.tsx`, `src/components/home/queixas.tsx`, `src/components/home/servicos.tsx`, `src/app/(site)/page.tsx`, `e2e/home.spec.ts`
**Depends on**: None
**Reuses**: CardQueixa, CardServico, FaixaQueixas
**Requirement**: PG-02

**Done when**:

- [x] Cobre C8, C9
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): home, hero, queixas e serviços [E2-11/T11]`

---

### T12: Home: como funciona

**What**: Quatro passos com "Começamos pela sua história" e o audiograma.
**Where**: `src/components/home/como-funciona.tsx`
**Depends on**: T11
**Reuses**: Audiograma
**Requirement**: PG-02

**Done when**:

- [x] Cobre C10
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): home, como funciona [E2-12/T12]`

---

### T13: Home: modelos em destaque

**What**: Grade no desktop e fileira com rolagem lateral no celular, lendo `getFeaturedModels()`.
**Where**: `src/components/home/modelos.tsx`
**Depends on**: T11
**Reuses**: CardModelo, SeloBeltone
**Requirement**: PG-02

**Done when**:

- [x] Cobre C11
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): home, modelos em destaque [E2-13/T13]`

---

### T14: Home: fundadora

**What**: "24", citação, assinatura "Luciana", biografia sem palestras e "Conheça a clínica".
**Where**: `src/components/home/fundadora.tsx`
**Depends on**: T11
**Reuses**: Assinatura
**Requirement**: PG-02

**Done when**:

- [x] Cobre C19
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): home, fundadora [E2-14/T14]`

---

### T15: Home: depoimentos

**What**: Até 3 depoimentos autorizados; sem nenhum, a seção não aparece.
**Where**: `src/components/home/depoimentos.tsx`
**Depends on**: T11
**Reuses**: Card
**Requirement**: PG-02

**Done when**:

- [x] Cobre C14
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): home, depoimentos [E2-15/T15]`

---

### T16: Home: blog

**What**: Os 3 posts mais recentes e "Ver todos os artigos"; sem post, a seção não aparece.
**Where**: `src/components/home/blog.tsx`
**Depends on**: T11
**Reuses**: Card, Button
**Requirement**: PG-02

**Done when**:

- [x] Cobre C16
- [x] Gate check passes: `pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: quick
**Commit**: `feat(e02): home, blog [E2-16/T16]`

---

### T17: Home: FAQ e chamada final

**What**: As 5 perguntas no acordeão e a chamada "Escuta precisa." com agendar e telefone.
**Where**: `src/components/home/faq.tsx`, `src/components/home/chamada-final.tsx`
**Depends on**: T11
**Reuses**: Accordion, PhoneLink
**Requirement**: PG-02

**Done when**:

- [x] Cobre C17, C18
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): home, FAQ e chamada final [E2-17/T17]`

---

### T18: Home no celular e fotos

**What**: Arranjo do celular (foto no hero, faixa 24 · Beltone · MS, fileira de modelos), mesmo conteúdo nas duas larguras, fotos a 1440 e 390 px.
**Where**: `src/components/home/hero.tsx`, `e2e/home.spec.ts`
**Depends on**: T12, T13, T14, T15, T16, T17
**Reuses**: seções da Home
**Requirement**: PG-02

**Done when**:

- [x] Cobre C5, C6, C7
- [x] Foto `.specs/features/e02-paginas-institucionais/captures/home-desktop.running.png` na largura da captura
- [x] Foto `.specs/features/e02-paginas-institucionais/captures/home-mobile.running.png` na largura da captura
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: build
**Commit**: `feat(e02): home no celular como a captura [E2-18/T18]`

---

### Phase 3: A clínica e serviços · tarefas

### T19: A clínica

**What**: Página da captura, com a voz da fundadora só na seção dela e a linha do tempo sem palestras nem Audibel.
**Where**: `src/app/(site)/a-clinica/page.tsx`, `e2e/clinica.spec.ts`
**Depends on**: None
**Reuses**: Section, Card, Assinatura, PhoneLink
**Requirement**: PG-03

**Done when**:

- [x] Cobre C20, C21, C22, C23, C24
- [x] Foto `.specs/features/e02-paginas-institucionais/captures/a-clinica.running.png` na largura da captura
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: build
**Commit**: `feat(e02): página A clínica [E2-19/T19]`

---

### T20: Avaliação auditiva

**What**: Página da captura, com breadcrumb, 4 perguntas próprias e "Escolher dia e horário".
**Where**: `src/app/(site)/servicos/avaliacao-auditiva/page.tsx`, `e2e/servicos.spec.ts`
**Depends on**: None
**Reuses**: Breadcrumb, Accordion, faq.ts
**Requirement**: PG-04

**Done when**:

- [x] Cobre C25, C27, C28, C29, C30
- [x] Foto `.specs/features/e02-paginas-institucionais/captures/servico-avaliacao-auditiva.running.png` na largura da captura
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: build
**Commit**: `feat(e02): serviço avaliação auditiva [E2-20/T20]`

---

### T21: Adaptação de aparelho auditivo

**What**: Seleção, teste, ajuste fino e acompanhamento; link para a vitrine; aviso de indicação; CTA.
**Where**: `src/app/(site)/servicos/adaptacao-de-aparelho-auditivo/page.tsx`
**Depends on**: T20
**Reuses**: layout da página de serviço
**Requirement**: PG-05

**Done when**:

- [x] Cobre C31, C32, C33, C34
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): serviço adaptação de aparelho [E2-21/T21]`

---

### T22: Manutenção e acompanhamento

**What**: Revisões, limpeza, ajustes, ajuste remoto pelo app Beltone e quem já usa aparelho; CTA e WhatsApp.
**Where**: `src/app/(site)/servicos/manutencao-e-acompanhamento/page.tsx`
**Depends on**: T20
**Reuses**: layout da página de serviço
**Requirement**: PG-06

**Done when**:

- [x] Cobre C35, C36
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): serviço manutenção e acompanhamento [E2-22/T22]`

---

### T23: Tampões personalizados

**What**: Os quatro usos; WhatsApp com mensagem de tampões e CTA.
**Where**: `src/app/(site)/servicos/tampoes-personalizados/page.tsx`
**Depends on**: T20
**Reuses**: layout da página de serviço
**Requirement**: PG-07

**Done when**:

- [x] Cobre C37, C38
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): serviço tampões personalizados [E2-23/T23]`

---

### T24: Índice de serviços

**What**: Os quatro serviços, a avaliação em destaque.
**Where**: `src/app/(site)/servicos/page.tsx`
**Depends on**: T21, T22, T23
**Reuses**: CardServico
**Requirement**: PG-08

**Done when**:

- [x] Cobre C39
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): índice de serviços [E2-24/T24]`

---

### Phase 4: Dúvidas, contato, landing e privacidade · tarefas

### T25: Dúvidas

**What**: As perguntas de `faq.ts` no acordeão, CTA e WhatsApp.
**Where**: `src/app/(site)/duvidas/page.tsx`, `e2e/duvidas.spec.ts`
**Depends on**: None
**Reuses**: Accordion, faq.ts
**Requirement**: PG-09

**Done when**:

- [x] Cobre C41, C43
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): página de dúvidas [E2-25/T25]`

---

### T26: Contato

**What**: Canais de settings, horário com marcador, nota de estacionamento e acessibilidade, mapa sob demanda e CTA.
**Where**: `src/app/(site)/contato/page.tsx`, `e2e/contato.spec.ts`
**Depends on**: None
**Reuses**: MapaSobDemanda, PhoneLink
**Requirement**: PG-10

**Done when**:

- [x] Cobre C44, C45, C46, C48, C49
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): página de contato [E2-26/T26]`

---

### T27: Landing de avaliação

**What**: Layout das landings (logo, telefone, rodapé mínimo) e a página da captura, com o cartão "Escolha um horário" (AD-024).
**Where**: `src/app/(landing)/layout.tsx`, `src/app/(landing)/lp/avaliacao-auditiva/page.tsx`, `e2e/landing.spec.ts`
**Depends on**: None
**Reuses**: PhoneLink, getAuthorizedTestimonials
**Requirement**: PG-11, PG-01

**Done when**:

- [x] Cobre C2, C50, C51, C52, C53, C54
- [x] Foto `.specs/features/e02-paginas-institucionais/captures/landing-avaliacao.running.png` na largura da captura
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: build
**Commit**: `feat(e02): landing de avaliação [E2-27/T27]`

---

### T28: Política de privacidade

**What**: Rascunho para revisão jurídica: controlador, dados, finalidades, bases legais, operadores, retenção, cookies, direitos e data.
**Where**: `src/app/(site)/privacidade/page.tsx`, `e2e/privacidade.spec.ts`
**Depends on**: None
**Reuses**: Section
**Requirement**: PG-12

**Done when**:

- [x] Cobre C55, C56, C57, C58
- [x] Gate check passes: `pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: full
**Commit**: `feat(e02): política de privacidade [E2-28/T28]`

---

### Phase 5: Conformidade · tarefas

### T29: Varredura das rotas do épico

**What**: Todas as rotas do E2 na varredura: telefones, termos proibidos, identificação, Italianno, primeira pessoa, 320 px e axe; as rotas entram também em `e2e/rendered.spec.ts`.
**Where**: `e2e/pages.spec.ts`, `e2e/rendered.spec.ts`
**Depends on**: None
**Reuses**: findForbiddenTerms, axe
**Requirement**: PG-13, PG-14

**Done when**:

- [x] Cobre C59, C61, C62, C63, C64, C65, C66
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: build
**Commit**: `test(e02): varredura das rotas do épico [E2-29/T29]`

---

## Checks

**C1** - Toda página do site mostra Header, Footer completo e o WhatsApp flutuante (PG-01, AC 1)
Proof: run e2e | ✓ pages site pages render header footer and whatsapp

**C2** - A landing mostra logo, telefone como `tel:` e a linha de identificação, sem menu (PG-01, AC 2)
Proof: run e2e | ✓ landing has logo phone and identification without menu

**C3** - Caminho inexistente responde 404 com H1, link para a Home e o CTA (PG-01, AC 3)
Proof: run e2e | ✓ pages unknown path answers 404 with home link and cta

**C4** - O WhatsApp usa a mensagem da página e a padrão nas outras (PG-01, AC 4)
Proof: run unit | ✓ whatsapp messages uses the page message and the default elsewhere

**C5** - A Home a 1440 px como `captures/home-desktop.png` (PG-02, AC 1)
Proof: browser captures/home-desktop.running.png

**C6** - A Home a 390 px como `captures/home-mobile.png` (PG-02, AC 2)
Proof: browser captures/home-mobile.running.png

**C7** - A Home tem as mesmas seções e textos a 390 e a 1440 px (PG-02, AC 2)
Proof: run e2e | ✓ home has the same sections and texts at 390 and 1440

**C8** - Seis cartões de queixa, o sexto escuro com "Vamos entender juntos" para `/agendar` (PG-02, AC 3)
Proof: run e2e | ✓ home shows six complaint cards with the dark sixth linking to agendar

**C9** - Os três cartões de serviço levam às três páginas de serviço (PG-02, AC 4)
Proof: run e2e | ✓ home service cards link to the three service pages

**C10** - "Como funciona" abre com "Começamos pela sua história" (PG-02, AC 5)
Proof: run e2e | ✓ home how it works opens with começamos pela sua história

**C11** - Até 3 modelos em destaque, cada um com link para a sua página (PG-02, AC 6)
Proof: run unit | ✓ home models shows up to three featured models linking to their pages

**C12** - Sem catálogo, os 3 placeholders Envision, Serene e Rely (PG-02, AC 7)
Proof: run unit | ✓ featured models falls back to the three placeholders

**C13** - Só depoimentos autorizados, com primeiro nome e cidade (PG-02, AC 8)
Proof: run unit | ✓ testimonials returns only authorized ones with first name and city

**C14** - Sem depoimento autorizado, a seção não aparece (PG-02, AC 9)
Proof: run unit | ✓ home testimonials renders nothing without testimonials

**C15** - Os 3 posts publicados mais recentes (PG-02, AC 10)
Proof: run unit | ✓ latest posts returns the three most recent published

**C16** - Sem post publicado, a seção do blog não aparece (PG-02, AC 11)
Proof: run unit | ✓ home blog renders nothing without posts

**C17** - As 5 perguntas do FAQ da Home, a primeira aberta (PG-02, AC 12)
Proof: run e2e | ✓ home faq shows the five questions with the first open

**C18** - Chamada final com "Escuta precisa.", agendar e telefone (PG-02, AC 13)
Proof: run e2e | ✓ home final call shows escuta precisa with agendar and phone

**C19** - Seção da fundadora com a biografia sem palestras (PG-02, AC 14)
Proof: run e2e | ✓ home founder shows the bio without corporate talks

**C20** - A clínica a 1440 px como `captures/a-clinica.png` (PG-03, AC 1)
Proof: browser captures/a-clinica.running.png

**C21** - Primeira pessoa só na seção da fundadora (PG-03, AC 2)
Proof: run e2e | ✓ a clinica uses the first person only in the founder section

**C22** - Linha do tempo com 2001, SENAC e Hoje, sem Audibel nem palestras (PG-03, AC 3)
Proof: run e2e | ✓ a clinica timeline shows 2001 senac and hoje without audibel

**C23** - Cartão Beltone leva à vitrine; "Onde estamos" tem o fixo como `tel:` (PG-03, AC 4)
Proof: run e2e | ✓ a clinica links the beltone card and the landline

**C24** - Termina com as três palavras e o CTA (PG-03, AC 5)
Proof: run e2e | ✓ a clinica ends with the three words and the cta

**C25** - Avaliação auditiva a 1440 px como `captures/servico-avaliacao-auditiva.png` (PG-04, AC 1)
Proof: browser captures/servico-avaliacao-auditiva.running.png

**C26** - O breadcrumb tem link em cada nível anterior (PG-04, AC 2)
Proof: run e2e | ✓ avaliacao breadcrumb links inicio and servicos

**C27** - "Tirar dúvidas no WhatsApp" leva mensagem que cita a avaliação (PG-04, AC 3)
Proof: run e2e | ✓ avaliacao whatsapp button names the evaluation

**C28** - Quatro perguntas da avaliação antes da chamada final (PG-04, AC 4)
Proof: run e2e | ✓ avaliacao shows four questions before the final call

**C29** - "Escolher dia e horário" leva a `/agendar?tipo=avaliacao` (PG-04, AC 5)
Proof: run e2e | ✓ avaliacao final button goes to agendar with tipo avaliacao

**C30** - Teleconsulta "para todo o MS." (PG-04, AC 6)
Proof: run e2e | ✓ avaliacao teleconsulta reads para todo o MS

**C31** - Adaptação explica seleção, teste, ajuste fino e acompanhamento, nessa ordem (PG-05, AC 1)
Proof: run e2e | ✓ adaptacao explains the four stages in order

**C32** - Adaptação leva à vitrine com "Ver aparelhos Beltone" (PG-05, AC 2)
Proof: run e2e | ✓ adaptacao links to the vitrine

**C33** - Adaptação mostra o aviso de indicação (PG-05, AC 3)
Proof: run e2e | ✓ adaptacao shows the indication notice

**C34** - Adaptação termina no CTA da avaliação (PG-05, AC 4)
Proof: run e2e | ✓ adaptacao ends with the evaluation cta

**C35** - Manutenção cobre os cinco temas (PG-06, AC 1)
Proof: run e2e | ✓ manutencao covers the five topics

**C36** - Manutenção termina no CTA e no WhatsApp (PG-06, AC 2)
Proof: run e2e | ✓ manutencao ends with the cta and whatsapp

**C37** - Tampões mostra os quatro usos (PG-07, AC 1)
Proof: run e2e | ✓ tampoes shows the four uses

**C38** - Tampões termina no WhatsApp que cita tampões e no CTA (PG-07, AC 2)
Proof: run e2e | ✓ tampoes ends with whatsapp naming custom earplugs and the cta

**C39** - `/servicos` lista os quatro serviços com a avaliação em destaque (PG-08, AC 1)
Proof: run e2e | ✓ servicos lists the four services with avaliacao featured

**C40** - De 10 a 14 perguntas, com queixas e aparelhos (PG-09, AC 1)
Proof: run unit | ✓ faq has between 10 and 14 questions covering complaints and hearing aids

**C41** - O acordeão abre e fecha com clique, Enter e Espaço e expõe o estado (PG-09, AC 2)
Proof: run e2e | ✓ duvidas accordion toggles with click enter and space

**C42** - A resposta sobre garantia não tem valor e remete ao atendimento (PG-09, AC 3)
Proof: run unit | ✓ faq warranty answer has no value and points to the clinic

**C43** - Dúvidas termina no CTA e no WhatsApp (PG-09, AC 4)
Proof: run e2e | ✓ duvidas ends with the cta and whatsapp

**C44** - Contato mostra todos os canais vindos de settings (PG-10, AC 1)
Proof: run e2e | ✓ contato shows every channel from settings

**C45** - Nenhuma requisição ao Google antes de carregar o mapa (PG-10, AC 2)
Proof: run e2e | ✓ contato makes no google request before the map is loaded

**C46** - "Carregar mapa" troca o painel pelo mapa (PG-10, AC 3)
Proof: run e2e | ✓ contato loads the map after carregar mapa

**C47** - "Como chegar" abre a rota em nova aba (PG-10, AC 4)
Proof: run unit | ✓ mapa como chegar opens directions in a new tab

**C48** - Contato mostra o CTA da avaliação (PG-10, AC 5)
Proof: run e2e | ✓ contato shows the evaluation cta

**C49** - Sem horário, "[horários a confirmar]" (PG-10, AC 6)
Proof: run e2e | ✓ contato shows the hours placeholder when hours are empty

**C50** - A landing a 1440 px como `captures/landing-avaliacao.png` (PG-11, AC 1)
Proof: browser captures/landing-avaliacao.running.png

**C51** - Cartão "Escolha um horário" leva a `/agendar?tipo=avaliacao` (PG-11, AC 2)
Proof: run e2e | ✓ landing scheduling card goes to agendar

**C52** - A landing só tem links de agendamento, telefone e privacidade (PG-11, AC 3)
Proof: run e2e | ✓ landing links only to scheduling phone and privacy

**C53** - A landing mostra um depoimento autorizado ou nenhum bloco (PG-11, AC 4)
Proof: run unit | ✓ landing testimonial renders one or nothing

**C54** - O último botão diz "Agendar minha avaliação" (PG-11, AC 5)
Proof: run e2e | ✓ landing last button reads agendar minha avaliação

**C55** - Privacidade nomeia controlador, dados, finalidades, operadores, retenção e cookies (PG-12, AC 1)
Proof: run e2e | ✓ privacidade names controller data purposes providers retention and cookies

**C56** - Privacidade explica acesso, correção e exclusão pelo e-mail (PG-12, AC 2)
Proof: run e2e | ✓ privacidade explains access correction and deletion by email

**C57** - Privacidade diz que o site não coleta dado de saúde (PG-12, AC 3)
Proof: run e2e | ✓ privacidade states that the site collects no health data

**C58** - Privacidade mostra a data da última atualização (PG-12, AC 4)
Proof: run e2e | ✓ privacidade shows the last update date

**C59** - Todo telefone das páginas é `tel:` em formato internacional (PG-13, AC 1)
Proof: run e2e | ✓ pages every phone is a tel link in international format

**C60** - O clique no telefone chama `phone_click` com caminho e linha (PG-13, AC 2)
Proof: run unit | ✓ phone link tracks phone_click with path and line

**C61** - Nenhuma página tem termo proibido nem "Dra." (PG-14, AC 1)
Proof: run e2e | ✓ pages no page contains a forbidden term or Dra

**C62** - Toda página mostra a linha de identificação (PG-14, AC 2)
Proof: run e2e | ✓ pages every page shows the identification line

**C63** - Italianno no máximo uma vez por página (PG-14, AC 3)
Proof: run e2e | ✓ pages italianno appears at most once per page

**C64** - Sem primeira pessoa fora da seção da fundadora (PG-14, AC 4)
Proof: run e2e | ✓ pages no first person outside the founder section

**C65** - Sem rolagem lateral a 320 px, com a fonte em 100% e em 112,5% (PG-14, AC 5)
Proof: run e2e | ✓ pages no horizontal overflow at 320px at both font scales

**C66** - Toda página passa no axe sem violação séria ou crítica (PG-14, AC 6)
Proof: run e2e | ✓ pages every page passes axe

**C67** - A landing mostra o WhatsApp flutuante com o número de `settings` (PG-15, AC 1)
Proof: run e2e | ✓ landing shows the floating whatsapp button

---

## Handoff

**Settled mid-build:** none
**Dispatched:** 2026-12-10 - Verifier e sub-agente de telas, round 1, sobre 37bde58 (diff e9aeeb8..37bde58) - sub-agente de telas returned; Verifier returned (FAIL, F1-F9); correções em 30c94c4; sub-agente de telas round 2 enviado sobre 5563244 - returned (0105a07, sem diferenças)
**Walked:** `pnpm build && ENABLE_DESIGN_SYSTEM=1 pnpm start --port 3100` (Supabase local no ar com `pnpm db:start`; o banco local não tem post publicado nem depoimento autorizado, então Home e landing saem sem Blog e sem depoimento, como pedem PG-02 AC8 e PG-11 AC4). Fotos de página inteira a 1x, com `reducedMotion: "reduce"` e depois de `document.fonts.ready`: `/` numa janela de 1440 × 900 (home-desktop) e de 390 × 844 (home-mobile); `/a-clinica` a 1440 × 900 (a-clinica); `/servicos/avaliacao-auditiva` a 1440 × 900 (servico-avaliacao-auditiva); `/lp/avaliacao-auditiva` a 1440 × 900 (landing-avaliacao). Percorrido como visitante: na Home, os cartões de serviço levam às três páginas e o FAQ abre a primeira pergunta; em A clínica, Ver aparelhos leva a /aparelhos-auditivos e o fixo é tel:; na Avaliação, Tirar dúvidas no WhatsApp abre o wa.me com a mensagem da avaliação e Escolher dia e horário leva a /agendar?tipo=avaliacao; em /servicos os quatro cartões abrem as suas páginas; em /duvidas o acordeão abre e fecha com clique, Enter e Espaço; em /contato nenhuma requisição vai ao Google até Carregar mapa, que troca o painel pelo mapa; a landing só tem links de agendamento, telefone e privacidade; /privacidade mostra os blocos e a data; `/qualquer-caminho` responde 404 com o H1, o início e o CTA. /agendar e /aparelhos-auditivos ainda respondem 404 (E5 e E3).

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5

Phase 1:  T1, T2, T3, T4, T5, T6, T7, T8, T9, T10
Phase 2:  T11, T12, T13, T14, T15, T16, T17, T18
Phase 3:  T19, T20, T21, T22, T23, T24
Phase 4:  T25, T26, T27, T28
Phase 5:  T29
```

Execution is strictly sequential - there is no intra-phase parallelism.
