# E13 SEO, analytics e LGPD Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e13-seo-analytics-lgpd/spec.md`
**Design**: `.specs/features/e13-seo-analytics-lgpd/design.md`
**Status**: Done
**Approved**: 2026-12-16 - user: "Aprovar e 2 sub-agentes" (resposta a "Aprova o design e as tarefas, e prefere 2 sub-agentes ou execução aqui?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/lib/seo src/lib/consent src/lib/analytics src/components/site src/components/booking src/components/vitrine --reporter=verbose`
**Run e2e**: `pnpm exec playwright test e2e/seo.spec.ts e2e/indexacao.spec.ts e2e/schema.spec.ts e2e/cookies.spec.ts e2e/medicao.spec.ts --reporter=list`

Nada de deploy, banco remoto nem conta real de ferramenta. O e2e usa códigos de teste e intercepta os scripts das ferramentas; nenhum pedido sai para o Google ou o Meta.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E11 e do E1b.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Funções de SEO (metadados, sitemap, robots, schema) | unit | Cada regra da spec, dentro e fora da produção | `src/lib/seo/*.test.ts` | `pnpm test` |
| Consentimento | unit (relógio falso) | Guardar, ler, 12 meses, armazenamento bloqueado | `src/lib/consent/*.test.ts` | `pnpm test` |
| Ferramentas e `track` | unit (janela simulada) | Carrega só o aceito, mapeia eventos, tira dados pessoais | `src/lib/analytics/*.test.ts` | `pnpm test` |
| Aviso, rodapé, formulários | unit (Testing Library) | Botões, escolha, foco, eventos no sucesso | `src/components/**/*.test.tsx` | `pnpm test` |
| Head, sitemap, robots e JSON-LD na página real | e2e | Todas as páginas públicas | `e2e/seo.spec.ts`, `e2e/indexacao.spec.ts`, `e2e/schema.spec.ts` | `pnpm test:e2e` |
| Aviso e ferramentas no navegador | e2e com axe | Pedidos de rede antes e depois do aceite | `e2e/cookies.spec.ts`, `e2e/medicao.spec.ts` | `pnpm test:e2e` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Metadados (SE-01)

```
T1 → T2 → T3
```

### Phase 2: Indexação e schema (SE-02, SE-03)

```
T1 → T4
T1 → T5
```

### Phase 3: Consentimento (CK-01)

```
T6 → T7 → T8
```

### Phase 4: Ferramentas e conversões (CK-02, CV-01)

```
T6 → T9 → T10
T9 → T11
T8 → T12
T10 → T12
T11 → T12
```

---

## Task Breakdown

### T1: Função de metadados e robots por ambiente

**What**: `metadadosDaPagina({ caminho, titulo, descricao, indexar, imagem })` monta título, descrição, canônico absoluto com `NEXT_PUBLIC_SITE_URL` (sem `?…`), Open Graph (`og:title`, `og:description`, `og:url`, `og:type` = `website`, `og:locale` = `pt_BR`, `og:site_name`, `og:image` padrão `/og/plenitude.png` 1200 × 630 ou a imagem dada) e `twitter:card` = `summary_large_image`; `ehProducao()` lê `VERCEL_ENV`; fora da produção, ou com `indexar: false`, `robots` = `noindex, nofollow`. O layout raiz ganha `metadataBase` e o `robots` do ambiente.
**Where**: `src/lib/seo/metadados.ts`, `src/app/layout.tsx`
**Depends on**: None
**Reuses**: -
**Requirement**: SE-01, SE-02

**Done when**:

- [x] Cobre C2, C3, C4 e C11 (unit) em `src/lib/seo/metadados.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e13): metadados e robots por ambiente [E13/T1]`

---

### T2: Metadados em todas as páginas

**What**: Cada página pública passa a usar `metadadosDaPagina` com o título e a descrição da tabela da spec (as que já têm mantêm os seus; `/blog` ganha a descrição); artigos usam a capa como imagem quando há; `/lp/*`, `/agendamento/*`, `/design-system` e a página de não encontrado com `indexar: false`. O servidor do e2e passa a rodar com `VERCEL_ENV=production`. e2e que lê o head de todas as páginas públicas.
**Where**: `src/app/**/page.tsx`, `src/app/not-found.tsx`, `playwright.config.ts`, `e2e/seo.spec.ts`
**Depends on**: T1
**Reuses**: `e2e/pages.spec.ts` (lista de páginas)
**Requirement**: SE-01, SE-02

**Done when**:

- [x] Cobre C1, C2, C3, C5, C7 e C12 (e2e) em `e2e/seo.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e13): títulos, descrições e Open Graph em todas as páginas [E13/T2]`

---

### T3: Imagem de compartilhamento e ícone da aba

**What**: Script que gera, com o navegador e as fontes da marca, `public/og/plenitude.png` (1200 × 630, logo sobre o grafite e "Ouça a vida em plenitude.") e recorta a orelha da logo oficial, sem mudar o desenho, em `src/app/icon.png` (32 × 32) e `src/app/apple-icon.png` (180 × 180), com fundo transparente; sai o `favicon.ico` padrão. e2e confere os arquivos servidos e as marcas `icon` e `apple-touch-icon`.
**Where**: `scripts/gerar-imagens-marca.mjs`, `public/og/`, `src/app/icon.png`, `src/app/apple-icon.png`, `e2e/seo.spec.ts`
**Depends on**: T2
**Reuses**: `public/brand/logo-plenitude.png`, `src/app/fonts.ts`
**Requirement**: SE-01

**Done when**:

- [x] Cobre C4 e C6 (e2e) em `e2e/seo.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e13): imagem de compartilhamento e ícone da aba [E13/T3]`

---

### T4: Sitemap e robots

**What**: `entradasDoSitemap` (páginas fixas da spec, modelos ativos, artigos publicados com a hora chegada; fora `/lp/*`, `/agendamento/*`, `/design-system`) e `regrasDeRobots` (produção: permite tudo, bloqueia `/api/`, aponta o sitemap; fora: bloqueia tudo), ligadas em `app/sitemap.ts` e `app/robots.ts`; com o banco fora do ar, só as páginas fixas. `docs` de rotas atualizado.
**Where**: `src/lib/seo/indexacao.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `e2e/indexacao.spec.ts`, `docs/plan/`
**Depends on**: T1
**Reuses**: `listActiveModels`, `listarBlog`
**Requirement**: SE-02

**Done when**:

- [x] Cobre C8, C9, C10 e C11 (unit) em `src/lib/seo/indexacao.test.ts`; C8, C9 e C10 (e2e) em `e2e/indexacao.spec.ts`; C41 (unit)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `feat(e13): sitemap e robots [E13/T4]`

---

### T5: Dados estruturados da clínica, da fundadora e das dúvidas

**What**: `clinicaSchema(settings, base)` (`MedicalBusiness` com nome, url, os dois telefones, e-mail, `PostalAddress`, a logo e o `founder`; sem horário enquanto `opening_hours` estiver vazio; sem `geo`), `fundadoraSchema(base)` (`Person`) e `duvidasSchema(FAQ)` (`FAQPage`), com um componente `JsonLd`; na home e em `/a-clinica` a clínica, em `/a-clinica` a fundadora, em `/duvidas` as dúvidas. Nenhum termo proibido.
**Where**: `src/lib/seo/schema.ts`, `src/components/site/json-ld.tsx`, `src/app/(site)/page.tsx`, `src/app/(site)/a-clinica/page.tsx`, `src/app/(site)/duvidas/page.tsx`, `e2e/schema.spec.ts`
**Depends on**: T1
**Reuses**: `src/lib/blog/schema.ts`, `getPublicSettings`, `src/content/faq.ts`, `src/lib/compliance/forbidden-terms.ts`
**Requirement**: SE-03

**Done when**:

- [x] Cobre C13 a C17 (unit) em `src/lib/seo/schema.test.ts`; C13, C14 e C16 (e2e) em `e2e/schema.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `feat(e13): dados estruturados da clínica e das dúvidas [E13/T5]`

---

### T6: Guarda da escolha de cookies

**What**: `lerConsentimento(agora)`, `salvarConsentimento(escolha, agora)`, `assinarConsentimento(fn)` e `abrirPreferencias()`: a escolha `{ estatistica, marketing, data }` no `localStorage` (`plenitude.cookies`); com 12 meses ou mais, ou ilegível, conta como sem escolha; armazenamento bloqueado = sem escolha, sem erro.
**Where**: `src/lib/consent/consentimento.ts`
**Depends on**: None
**Reuses**: -
**Requirement**: CK-01

**Done when**:

- [x] Cobre C20, C21, C22 e C39 (unit) em `src/lib/consent/consentimento.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e13): guarda da escolha de cookies [E13/T6]`

---

### T7: Aviso de cookies e "Preferências de cookies"

**What**: `AvisoCookies` no layout raiz (todas as páginas, landings e agenda): região "Aviso de cookies" com o texto curto, o link para `/privacidade` e "Aceitar todos", "Só os necessários" e "Escolher" com o mesmo estilo; "Escolher" mostra Estatística e Marketing (caixas desmarcadas, a frase da política) e "Salvar escolha"; ao salvar, fecha e o foco vai ao início do conteúdo. `PreferenciasCookies` no rodapé do site e da moldura das landings reabre em "Escolher" com a escolha guardada. Os e2e existentes passam a começar com uma escolha guardada (`storageState`), para o aviso não mudar o que já testam.
**Where**: `src/components/site/aviso-cookies.tsx`, `src/components/site/preferencias-cookies.tsx`, `src/app/layout.tsx`, `src/components/site/footer.tsx`, `src/components/site/landing-shell.tsx`, `playwright.config.ts`, `e2e/estado-consentido.json`
**Depends on**: T6
**Reuses**: `Button`, a frase das categorias de `src/app/(site)/privacidade/page.tsx`
**Requirement**: CK-01

**Done when**:

- [x] Cobre C18, C19, C20 e C23 (unit) em `src/components/site/aviso-cookies.test.tsx` e `src/components/site/preferencias-cookies.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Full
**Commit**: `feat(e13): aviso de cookies e preferências no rodapé [E13/T7]`

---

### T8: Aviso de cookies no navegador

**What**: e2e num navegador sem escolha: o aviso em `/`, numa landing e em `/agendar`; os três botões com o mesmo tamanho; a escolha sobrevive ao recarregar; com a data guardada há 12 meses, o aviso volta; "Preferências de cookies" reabre com as caixas da escolha; axe sem violações com o aviso aberto, alvos de 44 px, texto de 18 px, sem animação com `prefers-reduced-motion`; o botão do WhatsApp continua visível e clicável.
**Where**: `e2e/cookies.spec.ts`
**Depends on**: T7
**Reuses**: `e2e/pages.spec.ts` (axe e medidas de alvo)
**Requirement**: CK-01

**Done when**:

- [x] Cobre C18, C19, C20, C21, C22, C23, C24 e C25 (e2e) em `e2e/cookies.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e13): aviso de cookies no navegador [E13/T8]`

---

### T9: Ferramentas depois do aceite

**What**: `ferramentas.ts` carrega `gtag.js` (GA4 e Google Ads, cada um só com o seu código) e `fbevents.js` (Meta) conforme a categoria aceita, sem recarregar; retirar o aceite para os envios; sem código, a ferramenta não carrega; erro de carregamento ignorado. `track()` passa a repassar o evento às ferramentas aceitas (GA4 com o mesmo nome; Meta `Contact`, `Schedule`, `Lead` ou `FormSubmitted`; Ads só com rótulo configurado) e tira nome, telefone, e-mail e WhatsApp. `Medicao` no layout raiz manda a visita a cada rota. `.env.example` com as novas variáveis.
**Where**: `src/lib/analytics/ferramentas.ts`, `src/lib/analytics/track.ts`, `src/components/site/medicao.tsx`, `src/app/layout.tsx`, `.env.example`
**Depends on**: T6
**Reuses**: `assinarConsentimento`
**Requirement**: CK-02, CV-01

**Done when**:

- [x] Cobre C26, C27, C28, C29, C30, C35, C36, C38 e C40 (unit) em `src/lib/analytics/ferramentas.test.ts` e `src/lib/analytics/track.test.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e13): GA4, Meta Pixel e Google Ads só depois do aceite [E13/T9]`

---

### T10: Cliques em WhatsApp e telefone em todo o site

**What**: Um ouvinte delegado em `Medicao` registra `whatsapp_click` (links `wa.me` com o número da clínica; o "Compartilhar no WhatsApp" fica fora) e `phone_click` (links `tel:`, `line` pelo número: 11 dígitos = `mobile`, 10 = `landline`) com `path`; sai o `onClick` de `WhatsAppButton` e `PhoneLink`, para não contar duas vezes.
**Where**: `src/components/site/medicao.tsx`, `src/lib/analytics/cliques.ts`, `src/components/site/whatsapp-button.tsx`, `src/components/site/phone-link.tsx`
**Depends on**: T9
**Reuses**: `src/content/site.ts` (`phoneHref`)
**Requirement**: CV-01

**Done when**:

- [x] Cobre C31 e C32 (unit) em `src/lib/analytics/cliques.test.ts` e `src/components/site/medicao.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: os testes de `onClick` dos dois componentes passam para `medicao.test.tsx`, nenhum caso a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e13): cliques em WhatsApp e telefone em todo o site [E13/T10]`

---

### T11: Conversões de agendamento e de pedido de aparelho

**What**: No agendamento concluído (`fluxo.tsx` e `cartao-landing.tsx`): `booking_completed` e `form_submitted` (`form` = `agendamento`) com `path`, tipo, `model` (o `?modelo=`) e os `utm_*`. No pedido de aparelho com sucesso (`lead-form.tsx`): `hearing_aid_lead` e `form_submitted` (`form` = `aparelho`) com `path`, `model` e os `utm_*`. Nada nos envios que falham.
**Where**: `src/components/booking/fluxo.tsx`, `src/components/booking/cartao-landing.tsx`, `src/components/vitrine/lead-form.tsx`
**Depends on**: T9
**Reuses**: `UTM_KEYS`
**Requirement**: CV-01

**Done when**:

- [x] Cobre C33, C34 e C37 (unit) em `src/components/booking/fluxo.test.tsx`, `src/components/booking/cartao-landing.test.tsx` e `src/components/vitrine/lead-form.test.tsx`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Full
**Commit**: `feat(e13): conversões de agendamento e de pedido de aparelho [E13/T11]`

---

### T12: Ferramentas e conversões no navegador

**What**: e2e com códigos de teste no build e os scripts das ferramentas interceptados: nenhum pedido a `googletagmanager.com` nem a `connect.facebook.net` antes do aceite nem com "Só os necessários"; depois do aceite, os scripts carregam sem recarregar e a visita sai; ao trocar de página, nova visita; ao retirar o aceite, nada mais sai; um agendamento com `?utm_source=meta` e um pedido de aparelho mandam os eventos com os parâmetros e sem nome, telefone, e-mail ou WhatsApp; os cliques em WhatsApp e telefone chegam; com o script bloqueado, a página segue sem erro.
**Where**: `e2e/medicao.spec.ts`, `playwright.config.ts`
**Depends on**: T8, T10, T11
**Reuses**: `e2e/agendar.spec.ts`, `e2e/vitrine.spec.ts`, `e2e/db.ts`
**Requirement**: CK-02, CV-01

**Done when**:

- [x] Cobre C26 a C38 e C40 (e2e) em `e2e/medicao.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e13): ferramentas e conversões no navegador [E13/T12]`

---

## Checks

**C1** - Cada página pública com título e descrição únicos entre as páginas, os da tabela da spec para as que não tinham (SE-01, AC 1)
Proof: run e2e | ✓ seo every public page has a unique title and description
Proof: run e2e | ✓ seo pages without metadata before use the titles and descriptions of the spec

**C2** - Canônico absoluto com `NEXT_PUBLIC_SITE_URL`, sem a parte `?…` (SE-01, AC 2)
Proof: run unit | ✓ metadadosDaPagina builds an absolute canonical without the query
Proof: run e2e | ✓ seo every public page has an absolute canonical without the query

**C3** - Marcas Open Graph e `twitter:card` em cada página pública (SE-01, AC 3)
Proof: run unit | ✓ metadadosDaPagina sets the open graph and twitter tags
Proof: run e2e | ✓ seo every public page has the open graph and twitter tags

**C4** - Sem imagem própria, a imagem padrão de 1200 × 630 com a logo e "Ouça a vida em plenitude." (SE-01, AC 4)
Proof: run unit | ✓ metadadosDaPagina uses the default share image when the page has none
Proof: run e2e | ✓ seo the default share image is a 1200 by 630 png

**C5** - Artigo com capa usa a capa; sem capa, a imagem padrão (SE-01, AC 5)
Proof: run e2e | ✓ seo an article with a cover shares the cover and one without shares the default image

**C6** - Ícone da aba com a orelha da logo em 32 × 32 e o ícone Apple de 180 × 180 (SE-01, AC 6)
Proof: run e2e | ✓ seo the tab icon is 32 px and the apple icon is 180 px

**C7** - Um único `<h1>` em cada página pública (SE-01, AC 7)
Proof: run e2e | ✓ seo every public page has a single h1

**C8** - `/sitemap.xml` com as páginas públicas, os modelos ativos e os artigos publicados, em endereços absolutos (SE-02, AC 1)
Proof: run unit | ✓ entradasDoSitemap lists the fixed pages the active models and the published posts
Proof: run e2e | ✓ indexacao the sitemap lists the public pages the active models and the published posts

**C9** - Fora do sitemap: modelos inativos, artigos não publicados ou futuros, landings, agendamento e design-system (SE-02, AC 2)
Proof: run unit | ✓ entradasDoSitemap leaves out landings booking links and the design system
Proof: run e2e | ✓ indexacao the sitemap leaves out inactive models unpublished posts and private pages

**C10** - Em produção, `/robots.txt` permite tudo, bloqueia `/api/` e aponta o sitemap (SE-02, AC 3)
Proof: run unit | ✓ regrasDeRobots in production allows all blocks api and points to the sitemap
Proof: run e2e | ✓ indexacao robots in production allows all blocks api and points to the sitemap

**C11** - Fora da produção, robots bloqueia tudo e toda página tem `noindex` (SE-02, AC 4)
Proof: run unit | ✓ regrasDeRobots outside production blocks everything
Proof: run unit | ✓ metadadosDaPagina marks every page noindex outside production

**C12** - `noindex` nas landings, no agendamento, no design-system e na página de não encontrado (SE-02, AC 5)
Proof: run unit | ✓ metadadosDaPagina marks a page noindex when it is not to be indexed
Proof: run e2e | ✓ seo landings booking links the design system and the not found page are noindex

**C13** - `MedicalBusiness` em `/` e em `/a-clinica` com os dados de `settings` e o `founder` (SE-03, AC 1)
Proof: run unit | ✓ clinicaSchema builds the medical business from settings with the founder
Proof: run e2e | ✓ schema home and a clinica carry the medical business with the settings data

**C14** - `Person` da Luciana em `/a-clinica` (SE-03, AC 2)
Proof: run unit | ✓ fundadoraSchema builds the person Luciana Delmondes Fonoaudiologa
Proof: run e2e | ✓ schema a clinica carries the founder person

**C15** - Sem horário enquanto `opening_hours` estiver vazio, e sem `geo` (SE-03, AC 3)
Proof: run unit | ✓ clinicaSchema leaves out opening hours while settings has none and never sets geo

**C16** - `FAQPage` em `/duvidas` com as mesmas perguntas e respostas da página (SE-03, AC 4)
Proof: run unit | ✓ duvidasSchema lists every question and answer of the faq
Proof: run e2e | ✓ schema duvidas carries every question and answer shown on the page

**C17** - Nenhum preço, oferta, "Dra." nem termo proibido nos JSON-LD (SE-03, AC 5)
Proof: run unit | ✓ schema carries no price offer Dra or forbidden term

**C18** - Sem escolha guardada, o aviso com o texto, o link da privacidade e os três botões de mesmo destaque, no site, nas landings e na agenda (CK-01, AC 1)
Proof: run unit | ✓ AvisoCookies shows the text the privacy link and the three buttons with the same style
Proof: run e2e | ✓ cookies the notice shows on the site a landing and the booking page with three equal buttons

**C19** - "Escolher" mostra Estatística e Marketing desmarcadas, a frase de cada uma e "Salvar escolha" (CK-01, AC 2)
Proof: run unit | ✓ AvisoCookies choose shows statistics and marketing unchecked and the save button
Proof: run e2e | ✓ cookies choose shows the two categories unchecked

**C20** - Cada um dos três botões guarda a escolha com a data, fecha o aviso e leva o foco ao início do conteúdo (CK-01, AC 3)
Proof: run unit | ✓ consentimento saves the choice with the date
Proof: run unit | ✓ AvisoCookies each button saves the choice closes the notice and moves focus to the content
Proof: run e2e | ✓ cookies each button saves the choice and closes the notice

**C21** - Com escolha de menos de 12 meses, o aviso não aparece (CK-01, AC 4)
Proof: run unit | ✓ consentimento reads a choice younger than 12 months
Proof: run e2e | ✓ cookies the notice stays closed after a reload

**C22** - Com 12 meses ou mais, o aviso volta (CK-01, AC 5)
Proof: run unit | ✓ consentimento treats a choice of 12 months or more as no choice
Proof: run e2e | ✓ cookies the notice comes back when the choice is 12 months old

**C23** - "Preferências de cookies" no rodapé do site e das landings reabre em "Escolher" com a escolha guardada (CK-01, AC 6)
Proof: run unit | ✓ PreferenciasCookies opens the notice on choose with the saved choice
Proof: run e2e | ✓ cookies preferences in the footer reopen the notice with the saved choice

**C24** - Aviso acessível: só teclado, nome "Aviso de cookies", alvos de 44 px, contraste AA, texto de 18 px, sem animação com movimento reduzido (CK-01, AC 7)
Proof: run e2e | ✓ cookies the notice works by keyboard and has no axe violations
Proof: run e2e | ✓ cookies the notice has 44 px targets and 18 px text
Proof: run e2e | ✓ cookies the notice has no animation with reduced motion

**C25** - O aviso não cobre o botão do WhatsApp nem impede a leitura (CK-01, AC 8)
Proof: run e2e | ✓ cookies the notice leaves the whatsapp button visible and clickable

**C26** - Sem escolha, ou com a categoria recusada, nenhum script nem cookie dela (CK-02, AC 1)
Proof: run unit | ✓ ferramentas loads no script of a refused category
Proof: run e2e | ✓ medicao no request to the tools before the choice or with only the necessary

**C27** - Ao aceitar, os scripts da categoria carregam sem recarregar e a visita sai (CK-02, AC 2)
Proof: run unit | ✓ ferramentas loads the scripts of an accepted category and sends the page view
Proof: run e2e | ✓ medicao accepting loads the tools without a reload and sends the page view

**C28** - Ao retirar o aceite, nada mais sai daquela categoria (CK-02, AC 3)
Proof: run unit | ✓ ferramentas stops sending when the category is withdrawn
Proof: run e2e | ✓ medicao withdrawing the choice stops the requests

**C29** - Sem código configurado, a ferramenta não carrega, sem erro (CK-02, AC 4)
Proof: run unit | ✓ ferramentas loads no tool without its id

**C30** - Ao trocar de página com a categoria aceita, nova visita (CK-02, AC 5)
Proof: run unit | ✓ ferramentas sends a page view on each route
Proof: run e2e | ✓ medicao a new page sends a new page view

**C31** - Clique em link de WhatsApp da clínica registra `whatsapp_click` com `path` (CV-01, AC 1)
Proof: run unit | ✓ cliques a click on a clinic whatsapp link tracks whatsapp_click with the path
Proof: run unit | ✓ cliques the share on whatsapp link is not a contact
Proof: run e2e | ✓ medicao whatsapp and phone clicks reach the tools

**C32** - Clique em telefone registra `phone_click` com `path` e a linha (CV-01, AC 2)
Proof: run unit | ✓ cliques a click on a phone link tracks phone_click with the path and the line
Proof: run e2e | ✓ medicao whatsapp and phone clicks reach the tools

**C33** - Agendamento concluído registra `booking_completed` e `form_submitted` com `path`, tipo, `model` e `utm_*` (CV-01, AC 3)
Proof: run unit | ✓ fluxo a booking tracks booking_completed and form_submitted with the path type model and utms
Proof: run unit | ✓ cartao landing a booking tracks booking_completed and form_submitted
Proof: run e2e | ✓ medicao a booking with utm source sends the conversion with its parameters

**C34** - Pedido de aparelho enviado registra `hearing_aid_lead` e `form_submitted` com `path`, `model` e `utm_*` (CV-01, AC 4)
Proof: run unit | ✓ lead form a lead tracks hearing_aid_lead and form_submitted with the path model and utms
Proof: run e2e | ✓ medicao a lead sends the conversion with its parameters

**C35** - Com Estatística aceita, o evento vai ao GA4 com o mesmo nome e parâmetros (CV-01, AC 5)
Proof: run unit | ✓ track sends the event to ga4 with the same name and parameters when statistics is accepted

**C36** - Com Marketing aceito, o evento vai ao Meta mapeado e ao Google Ads quando há rótulo (CV-01, AC 6)
Proof: run unit | ✓ track maps the events to meta contact schedule lead and formsubmitted
Proof: run unit | ✓ track sends a google ads conversion only when the event has a label

**C37** - Envio que falha não registra conversão (CV-01, AC 7)
Proof: run unit | ✓ fluxo a failed booking tracks nothing
Proof: run unit | ✓ lead form a failed lead tracks nothing

**C38** - Nada de nome, telefone, e-mail, WhatsApp ou dado de saúde nas ferramentas (CV-01, AC 8)
Proof: run unit | ✓ track strips name phone email and whatsapp from the parameters
Proof: run e2e | ✓ medicao no request carries the name phone or email typed in the forms

**C39** - Com o armazenamento bloqueado, o aviso a cada página e nenhuma ferramenta (Edge Cases)
Proof: run unit | ✓ consentimento with storage blocked there is no choice and no error

**C40** - Script bloqueado não quebra a página (Edge Cases)
Proof: run unit | ✓ ferramentas ignores a script that fails to load
Proof: run e2e | ✓ medicao a blocked tool script leaves the page working

**C41** - Banco fora do ar: o sitemap só com as páginas fixas (Edge Cases)
Proof: run unit | ✓ sitemap lists only the fixed pages when the database fails

**C42** - Em `/agendamento/*`, nenhuma ferramenta carrega e nenhum pedido leva o token (Edge Cases)
Proof: run unit | ✓ ferramentas loads no tool on a personal booking link
Proof: run e2e | ✓ medicao a booking link loads no tool and no request carries its token

---

## Handoff

**Dispatched:** 2026-12-16 - lote 1 (fases 1 e 2, T1 a T5) para um sub-agente de execução: returned (T1 a T5 em 91473cb..a570310; unit 492, e2e 205, db 139; pendente do usuário: recorte da orelha mostra o início do "P" e do "C"); 2026-12-16 - lote 2 (fases 3 e 4, T6 a T12) para um sub-agente de execução: returned (T6 a T12 em df7ac6b..e82828f; unit 522, e2e 224, db 139); ícone aceito pelo usuário (AD-041); 2026-12-17 - Verifier (sub-agente independente) sobre 92407cd, faixa 1eb53fb..HEAD, com `check_proofs.py` 79 pass em 92407cd; sem sub-agente de telas (nenhum critério cita captura); Verifier returned (FAIL: F1 a F3 Major, F4 a F7 Minor); 2026-12-17 - conserto de F1 a F7 numa só passada para um sub-agente de execução: returned (7f73474; interrompido por limite de uso e retomado em 2026-12-19; unit 528, e2e 228, db 139); rodada 2: `check_proofs.py` 81 pass em 7f73474; Verifier retomado só para julgar C42: "yes", sem F8
**Settled mid-build:** 2026-12-17 - do achado F2 do Verifier: nenhuma ferramenta em `/agendamento/*`, porque o endereço leva o token pessoal de reagendar e cancelar; novo caso de borda na spec e C42. Do ponto 4 do Verifier: o Meta recebe só o evento (`Contact`, `Schedule`, `Lead`, `FormSubmitted`), sem `tipo`, `model` nem UTMs, porque tipo de atendimento ligado ao cookie do Meta pode ser dado de saúde (CV-01 AC 8); o GA4 segue com todos os parâmetros. De F7: `model` é sempre o slug do modelo. Informado ao usuário.
**Walked:** 2026-12-17, servidor de produção local com o ambiente do e2e (`VERCEL_ENV=production`, códigos de teste), pedidos ao Google, ao Meta e ao `wa.me` interceptados. `/` a 390 e a 1440 px num navegador limpo: o aviso aparece, nenhum pedido às ferramentas antes da escolha; "Escolher" mostra Estatística e Marketing desmarcadas e "Salvar escolha"; salvar sem marcar nada fecha o aviso e nenhum pedido sai. `/lp/avaliacao-auditiva`: "Preferências de cookies" no rodapé reabre em "Escolher". A 390 px, o botão flutuante do WhatsApp encobre o fim do link "Preferências de cookies" no rodapé da landing (passado ao Verifier). A 390 px o aviso ocupa cerca de 60% da tela, com a página rolando por trás.
