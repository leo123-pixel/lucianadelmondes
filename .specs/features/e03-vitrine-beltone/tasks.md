# E3 Vitrine Beltone pública Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/e03-vitrine-beltone/design.md`
**Status**: Approved
**Approved**: 2026-12-13 - user: "Está aprovado pode seguir" (resposta à pergunta "Você aprova as tarefas da E3, com Envision, Serene e Rely em destaque e a execução aqui mesmo?", enviada por outra sessão dele com o Allow dele)
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run db**: `pnpm db:test`
**Run unit**: `pnpm exec vitest run --reporter=verbose`
**Run e2e**: `pnpm exec playwright test --reporter=list`

Depende de E2 concluído. As tabelas do catálogo, de leads e de rate limit nascem aqui só no banco local (AD-027, Q26); nada vai ao banco remoto.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, AD-009, `tasks.md` de E0 e E2.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migrations e seed (`supabase/**`) | integration (pgTAP) | Cada coluna proibida, trigger, política do `anon` e função; o seed contado | `supabase/tests/*.test.sql` | `pnpm db:test` |
| Tipos gerados (`src/lib/supabase/types.ts`) | none | Build gate only | - | `pnpm typecheck` |
| Leituras e regras (`src/lib/**`) | unit | 1:1 com os critérios; caminho com dados, sem dados e com falha do banco | `src/lib/**/*.test.ts` | `pnpm test` |
| Server Action (`src/lib/leads/actions.ts`) | unit | Leitura do formulário, campos ocultos e IP | `src/lib/leads/*.test.ts` | `pnpm test` |
| Componentes | unit (Testing Library) | Cada estado e controle que o critério cita | `src/components/**/*.test.tsx` | `pnpm test` |
| Páginas | e2e | Cada critério renderizado; sem JS onde o critério pede | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Telas com captura | browser | Foto numa janela do tamanho da captura, julgada pelo sub-agente de telas | `captures/*.running.png` | - |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| DB | Tarefas de migration e seed | `pnpm db:reset && pnpm db:test && pnpm test` |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm test` |
| Full | Tarefas com e2e | `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e` |
| Build | Tarefas com tela capturada e fim de fase | `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e` |

---

## Execution Plan

Phases are ordered and run sequentially - each phase completes before the next begins, and tasks within a phase execute in order.

### Phase 1: Banco local

```
T1 → T2 → T3 → T4 → T32 → T33 → T5
```

### Phase 2: Leituras e regras do lead

```
T6 → T7
T6 → T8
T6 → T9
T10 → T13
T11 → T13
T12 → T13
T13 → T14
```

### Phase 3: Componentes da vitrine

```
T15
T16 → T18
T17
T19
T20
```

### Phase 4: Componentes da página do modelo

```
T21
T22
T23
T24
T25
```

### Phase 5: Páginas

```
T26 → T27 → T28
T26 → T29
T26 → T30
```

### Phase 6: Conformidade

```
T31
```

---

## Task Breakdown

### Phase 1: Banco local · tarefas

### T1: Tabelas do catálogo

**What**: Migration com `set_updated_at()`, `hearing_aid_models`, `hearing_aid_media`, `apps_accessories` e `model_apps` (DATA-MODEL), o trigger de no máximo 3 destaques e as políticas de leitura do `anon` só do que está ativo; o teste pgTAP no mesmo passo.
**Where**: `supabase/migrations/0002_catalogo.sql`
**Depends on**: None
**Reuses**: `supabase/migrations/0001_extensions.sql`, `supabase/tests/0001_extensions.test.sql`
**Requirement**: AP-01

**Done when**:

- [x] Cobre C1, C2, C3 em `supabase/tests/0002_catalogo.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e03): tabelas do catálogo com RLS e limite de destaques [E3-01/T1]`

---

### T2: Tabela de leads

**What**: Migration com o enum `lead_status` e `leads` (DATA-MODEL), RLS ligada e nenhuma política.
**Where**: `supabase/migrations/0003_leads.sql`
**Depends on**: T1
**Reuses**: `set_updated_at()` de T1
**Requirement**: AP-01

**Done when**:

- [x] Cobre C4 em `supabase/tests/0003_leads.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e03): tabela de leads sem acesso do visitante [E3-05/T2]`

---

### T3: Rate limit no banco

**What**: Migration com `rate_limits` (sem política) e `hit_rate_limit(key, window_seconds, max)` `security definer`, executável só por `service_role`, que conta na janela fixa e devolve se o limite passou (AD-008).
**Where**: `supabase/migrations/0004_rate_limits.sql`
**Depends on**: T2
**Reuses**: AD-008
**Requirement**: AP-04

**Done when**:

- [x] `supabase/tests/0004_rate_limits.test.sql`: o sexto toque na janela passa do limite, uma janela nova recomeça, e `anon` não executa a função
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e03): rate limit de janela fixa no Postgres [E3-05/T3]`

---

### T4: Seed do catálogo

**What**: Os 8 modelos do PRD na ordem da captura da vitrine, ativos, com rótulo, resumo e "Indicado para" da captura; ficha, cores e perfil como marcadores; destaques Envision, Serene e Rely; HearMax, Tinnitus Calmer, HearPlus e "Acessórios sem fio". Os campos dos filtros só têm o que a captura diz; o resto fica `false` ou vazio, com comentário de pendência.
**Where**: `supabase/seed.sql`
**Depends on**: T3
**Reuses**: textos de `captures/vitrine.png`
**Requirement**: AP-01

**Done when**:

- [x] Cobre C5 em `supabase/tests/0005_seed.test.sql`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e03): seed com os 8 modelos e os apps do PRD [E3-01/T4]`

---

### T32: Fotos oficiais Beltone

**What**: Baixar do kit da GN ReSound (AD-028) de 1 a 4 fotos de produto por modelo, converter em WebP sem recolorir e listar a origem de cada uma no manifesto; o teste confere que cada foto do manifesto existe e que cada modelo do seed tem ao menos uma.
**Where**: `public/beltone/FONTES.md`
**Depends on**: T4
**Reuses**: AD-028
**Requirement**: AP-03

**Done when**:

- [x] `src/content/beltone-media.test.ts`: cada linha do manifesto aponta para um arquivo existente em `public/beltone/modelos/`, e os 8 slugs têm foto
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): fotos oficiais Beltone do kit do fabricante [E3-10/T32]`

---

### T33: Ficha e fotos no seed

**What**: O seed ganha as linhas de `hearing_aid_media` do manifesto e, das fichas técnicas, estilos, bateria, conexão, grau de perda e os campos dos filtros; o que a ficha não disser fica como marcador.
**Where**: `supabase/seed.sql`
**Depends on**: T32
**Reuses**: fichas técnicas do kit
**Requirement**: AP-01

**Done when**:

- [x] `supabase/tests/0005_seed.test.sql`: todo modelo tem ao menos uma foto com `alt` e `source = 'Beltone'`
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration
**Gate**: DB
**Commit**: `feat(e03): ficha técnica e fotos oficiais no seed [E3-01/T33]`

---

### T5: Tipos do banco

**What**: `pnpm db:types` gera os tipos das tabelas novas.
**Where**: `src/lib/supabase/types.ts`
**Depends on**: T33
**Reuses**: script `db:types`
**Requirement**: AP-01

**Done when**:

- [x] `Database["public"]["Tables"]` tem as 6 tabelas novas e nenhuma coluna de preço
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: none
**Gate**: Build
**Commit**: `chore(e03): tipos do banco com o catálogo e os leads [E3-01/T5]`

---

### Phase 2: Leituras e regras do lead · tarefas

### T6: Leitor de modelos

**What**: `listActiveModels()` e `getActiveModel(slug)` com fetcher injetável, ordem `sort_order` e depois nome, filtro de ativo no código, e `CatalogUnavailable` na falha do banco.
**Where**: `src/lib/catalog/models.ts`
**Depends on**: T5
**Reuses**: `src/lib/catalog/featured.ts` (padrão do fetcher)
**Requirement**: AP-01

**Done when**:

- [x] Cobre C6
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): leitor dos modelos ativos [E3-01/T6]`

---

### T7: Filtros da vitrine

**What**: `parseFiltro` e `applyFiltro` para `discretos`, `recarregaveis`, `conectam-ao-celular` e `perdas-profundas`; valor desconhecido mostra todos.
**Where**: `src/lib/catalog/filters.ts`
**Depends on**: T6
**Reuses**: tipos de T6
**Requirement**: AP-02

**Done when**:

- [x] `filters.test.ts`: cada filtro com um modelo que entra e um que fica de fora; valor desconhecido e ausente mostram todos
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): filtros da vitrine no servidor [E3-02/T7]`

---

### T8: Seleção de outros modelos e da landing

**What**: `otherModels(models, slug)` (até 3, destaques primeiro, sem o da página) e `landingModels(models)` (os destaques, até 3, ou os 3 primeiros).
**Where**: `src/lib/catalog/selection.ts`
**Depends on**: T6
**Reuses**: tipos de T6
**Requirement**: AP-03, AP-06

**Done when**:

- [x] Cobre C23, C39
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): seleção de outros modelos e da landing [E3-03/T8]`

---

### T9: Leitor de apps e acessórios

**What**: `listActiveAppsWithModels()`: itens ativos em `sort_order`, cada um com os modelos ativos compatíveis.
**Where**: `src/lib/catalog/apps.ts`
**Depends on**: T6
**Reuses**: padrão do fetcher de T6
**Requirement**: AP-05

**Done when**:

- [x] `apps.test.ts`: item inativo e modelo inativo ficam de fora; falha do banco lança `CatalogUnavailable`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): leitor de apps e acessórios [E3-06/T9]`

---

### T10: Validação do lead

**What**: Schema zod: nome com 2 a 80 caracteres, WhatsApp com 10 ou 11 dígitos e DDD válido, aceite obrigatório; erros por campo.
**Where**: `src/lib/leads/validate.ts`
**Depends on**: None
**Reuses**: `zod`
**Requirement**: AP-04

**Done when**:

- [x] Cobre C29
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): validação do formulário de lead [E3-05/T10]`

---

### T11: Honeypot

**What**: O nome do campo-armadilha e `isBot(formData)`, para o lead agora e para o agendamento e o login depois.
**Where**: `src/lib/security/honeypot.ts`
**Depends on**: None
**Reuses**: -
**Requirement**: AP-04

**Done when**:

- [x] `honeypot.test.ts`: campo vazio passa, campo preenchido é robô
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): honeypot compartilhado [E3-05/T11]`

---

### T12: Rate limit no servidor

**What**: `checkRateLimit(key, { windowSeconds, max })` chama `hit_rate_limit` com o cliente service role; `clientIp(headers)` lê `x-forwarded-for` e `x-real-ip`.
**Where**: `src/lib/security/rate-limit.ts`
**Depends on**: None
**Reuses**: `src/lib/supabase/service.ts`
**Requirement**: AP-04

**Done when**:

- [x] `rate-limit.test.ts`: a resposta da função vira permitido ou bloqueado; o primeiro IP de `x-forwarded-for` é usado; a falha do banco bloqueia nada e registra um aviso
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): rate limit chamado pelo servidor [E3-05/T12]`

---

### T13: Criação do lead

**What**: `createLead(input, deps)`: honeypot, validação, aceite, rate limit `lead:<ip>` (5 por hora), duplicidade de 24 h e insert com origem, caminho, `utm_*`, aceite e status `novo`; cada caminho devolve o estado da tela.
**Where**: `src/lib/leads/create-lead.ts`
**Depends on**: T10, T11, T12
**Reuses**: T10, T11, T12
**Requirement**: AP-04

**Done when**:

- [x] Cobre C27, C28, C30, C32, C33
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): criação do lead com aceite, limite e duplicidade [E3-05/T13]`

---

### T14: Server Action do lead

**What**: `submitLead(prevState, formData)` lê os campos, a origem, o caminho, os `utm_*` e o IP, e chama `createLead` com o repositório service role.
**Where**: `src/lib/leads/actions.ts`
**Depends on**: T13
**Reuses**: `createServiceClient`, T13
**Requirement**: AP-04

**Done when**:

- [x] `actions.test.ts`: os campos ocultos chegam a `createLead`; `utm_*` fora da lista é descartado
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): server action do formulário de lead [E3-05/T14]`

---

### Phase 3: Componentes da vitrine · tarefas

### T15: Campos de formulário

**What**: `TextField` e `CheckboxField` com rótulo, erro ligado por `aria-describedby`, alvo ≥ 44 px e texto ≥ 18 px.
**Where**: `src/components/ui/field.tsx`
**Depends on**: None
**Reuses**: tokens do E1
**Requirement**: AP-04

**Done when**:

- [x] `field.test.tsx`: rótulo associado, erro anunciado e ligado ao campo, `aria-invalid` com erro
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): campos de formulário acessíveis [E3-05/T15]`

---

### T16: Cartão do modelo com "Indicado para"

**What**: `CardModelo` ganha `indicadoPara` e o marcador "[Foto oficial <nome>]"; a Home continua igual.
**Where**: `src/components/site/card-modelo.tsx`
**Depends on**: None
**Reuses**: `CardModelo`
**Requirement**: AP-02

**Done when**:

- [x] `card-modelo.test.tsx`: "Indicado para: ..." quando houver, nada quando não houver; o marcador com o nome
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): cartão do modelo com indicado para [E3-02/T16]`

---

### T17: Chips de filtro

**What**: Os chips Todos, Discretos, Recarregáveis, Conectam ao celular e Perdas profundas, como links `?filtro=` com `aria-current` no atual.
**Where**: `src/components/vitrine/filtros.tsx`
**Depends on**: None
**Reuses**: `parseFiltro` de T7
**Requirement**: AP-02

**Done when**:

- [x] `filtros.test.tsx`: cada chip aponta para o seu filtro e só o atual tem `aria-current`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): chips de filtro da vitrine [E3-02/T17]`

---

### T18: Grade de modelos

**What**: A grade de cartões com os estados sem resultado do filtro, sem modelo ativo e banco indisponível.
**Where**: `src/components/vitrine/grade-modelos.tsx`
**Depends on**: T16
**Reuses**: `CardModelo`, `WhatsAppLink`, `Button`
**Requirement**: AP-02

**Done when**:

- [x] Cobre C11, C14, C49
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): grade de modelos com estados vazios e de erro [E3-02/T18]`

---

### T19: Resumo de apps e acessórios

**What**: A seção clara "Apps e acessórios" da captura, com os 3 cartões e o link "Ver apps e acessórios".
**Where**: `src/components/vitrine/apps-resumo.tsx`
**Depends on**: None
**Reuses**: `Section`, `Card`, `Eyebrow`
**Requirement**: AP-05

**Done when**:

- [x] `apps-resumo.test.tsx`: os itens recebidos e o link para `/aparelhos-auditivos/apps-e-acessorios`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): seção de apps e acessórios da vitrine [E3-06/T19]`

---

### T20: Como é a escolha

**What**: As 4 etapas (Avaliação, Seleção, Adaptação, Acompanhamento) com numeração romana, usadas na vitrine e na landing.
**Where**: `src/components/vitrine/como-escolher.tsx`
**Depends on**: None
**Reuses**: `Section`, `Eyebrow`
**Requirement**: AP-02

**Done when**:

- [x] `como-escolher.test.tsx`: as 4 etapas em ordem, numa lista ordenada
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): etapas de como é a escolha [E3-02/T20]`

---

### Phase 4: Componentes da página do modelo · tarefas

### T21: Formulário de lead

**What**: Nome, WhatsApp, Aparelho de interesse e o aceite com link para `/privacidade`, o honeypot e os campos ocultos; `useActionState` sobre `submitLead`, `<form action>` sem JS; confirmação e erros.
**Where**: `src/components/vitrine/lead-form.tsx`
**Depends on**: None
**Reuses**: `TextField`, `CheckboxField`, `submitLead`
**Requirement**: AP-04

**Done when**:

- [x] Cobre C25, C26
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): formulário de lead [E3-05/T21]`

---

### T22: Ficha do modelo

**What**: A lista Estilos, Bateria, Conexão, Apps e Grau de perda, com o dado do modelo ou um marcador entre colchetes.
**Where**: `src/components/vitrine/ficha.tsx`
**Depends on**: None
**Reuses**: tipos de T6
**Requirement**: AP-03

**Done when**:

- [x] Cobre C22
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): ficha do modelo [E3-03/T22]`

---

### T23: Galeria do modelo

**What**: A foto grande e as miniaturas com o texto alternativo, ou o marcador "[Foto oficial <nome>]".
**Where**: `src/components/vitrine/galeria.tsx`
**Depends on**: None
**Reuses**: `next/image`
**Requirement**: AP-03

**Done when**:

- [x] Cobre C24
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): galeria do modelo [E3-03/T23]`

---

### T24: Outros aparelhos Beltone

**What**: A seção com até 3 cartões; sem outros modelos, nada.
**Where**: `src/components/vitrine/outros-modelos.tsx`
**Depends on**: None
**Reuses**: `CardModelo`
**Requirement**: AP-03

**Done when**:

- [x] Cobre C50
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): seção de outros aparelhos [E3-03/T24]`

---

### T25: WhatsApp flutuante fora das páginas de modelo

**What**: O `WhatsAppButton` do layout não aparece em `/aparelhos-auditivos/<slug>` (fora `apps-e-acessorios`), onde a página desenha o seu.
**Where**: `src/components/site/whatsapp-button.tsx`
**Depends on**: None
**Reuses**: `WhatsAppButton`
**Requirement**: AP-03

**Done when**:

- [x] `whatsapp-button.test.tsx`: some no caminho de um modelo, aparece na vitrine, em apps e acessórios e nas outras páginas, e aparece com `message` explícita
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e03): whatsapp flutuante cede lugar ao da página do modelo [E3-04/T25]`

---

### Phase 5: Páginas · tarefas

### T26: Página da vitrine

**What**: `/aparelhos-auditivos`: hero com breadcrumb, chips e grade, aviso, apps e acessórios, como é a escolha e chamada final; `?filtro=` no servidor; estado de banco indisponível.
**Where**: `src/app/(site)/aparelhos-auditivos/page.tsx`
**Depends on**: None
**Reuses**: T6, T7, T9, T15 a T20
**Requirement**: AP-02, AP-05

**Done when**:

- [x] Cobre C7, C8, C9, C10, C12, C13, C35, C51 em `e2e/vitrine.spec.ts`
- [x] Foto `.specs/features/e03-vitrine-beltone/captures/vitrine.running.png` numa janela de 1440 × 4269
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Build
**Commit**: `feat(e03): página da vitrine Beltone [E3-02/T26]`

---

### T27: Página do modelo

**What**: `/aparelhos-auditivos/[modelo]`: breadcrumb, galeria, rótulo, nome, resumo, recursos, cores, aviso, os dois botões, "Para quem costuma ser indicado" com a ficha, o formulário de lead e outros aparelhos; o WhatsApp flutuante com o modelo; `notFound()` para slug inativo ou desconhecido. O helper `e2e/db.ts` (cliente service role do `.env.local`, limpeza de `rate_limits`, troca de `is_active`) entra nesta tarefa.
**Where**: `src/app/(site)/aparelhos-auditivos/[modelo]/page.tsx`
**Depends on**: T26
**Reuses**: T6, T8, T14, T21 a T25
**Requirement**: AP-03, AP-04

**Done when**:

- [x] Cobre C15, C16, C17, C18, C19, C20, C21, C31, C34 em `e2e/modelo.spec.ts`
- [x] Foto `.specs/features/e03-vitrine-beltone/captures/modelo.running.png` numa janela de 1440 × 3485
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Build
**Commit**: `feat(e03): página do modelo com aviso e formulário de lead [E3-03/T27]`

---

### T28: 404 das páginas de modelo

**What**: O 404 do segmento `[modelo]` com o conteúdo do 404 do site e o WhatsApp flutuante com a mensagem padrão.
**Where**: `src/app/(site)/aparelhos-auditivos/[modelo]/not-found.tsx`
**Depends on**: T27
**Reuses**: `src/app/not-found.tsx`, `WhatsAppButton`
**Requirement**: AP-03

**Done when**:

- [x] `e2e/modelo.spec.ts`: o 404 de um slug desconhecido mostra o link para a Home e o WhatsApp flutuante
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e03): 404 das páginas de modelo com whatsapp [E3-03/T28]`

---

### T29: Página de apps e acessórios

**What**: `/aparelhos-auditivos/apps-e-acessorios`: cada item ativo com nome, descrição e os modelos compatíveis com link; botão final de avaliação.
**Where**: `src/app/(site)/aparelhos-auditivos/apps-e-acessorios/page.tsx`
**Depends on**: T26
**Reuses**: T9
**Requirement**: AP-05

**Done when**:

- [x] Cobre C36, C37 em `e2e/apps.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e03): página de apps e acessórios [E3-06/T29]`

---

### T30: Landing de aparelhos

**What**: `/lp/aparelhos-auditivos` no layout das landings: título e texto, os dois botões, os modelos da landing, como é a escolha, o formulário com o modelo a escolher (origem `lp_aparelhos`) e o botão final.
**Where**: `src/app/(landing)/lp/aparelhos-auditivos/page.tsx`
**Depends on**: T26
**Reuses**: T8, T20, T21, layout das landings
**Requirement**: AP-06

**Done when**:

- [x] Cobre C38, C40, C41, C42 em `e2e/landing-aparelhos.spec.ts`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `feat(e03): landing de aparelhos auditivos [E3-07/T30]`

---

### Phase 6: Conformidade · tarefas

### T31: Varredura de conformidade das páginas do épico

**What**: `SITE_PAGES` ganha a vitrine, as 8 páginas de modelo e apps e acessórios; `LANDING_PAGES` ganha `/lp/aparelhos-auditivos`.
**Where**: `e2e/pages.spec.ts`
**Depends on**: None
**Reuses**: a varredura do E2
**Requirement**: AP-07

**Done when**:

- [x] Cobre C43, C44, C45, C46, C47, C48
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Build
**Commit**: `test(e03): varredura de conformidade das páginas da vitrine [E3/T31]`

---

## Checks

**C1** - `hearing_aid_models` não tem coluna de preço nem de condição comercial (AP-01, AC 1)
Proof: run db | ok hearing_aid_models has no price or commercial column

**C2** - Marcar um quarto modelo como destaque é recusado pelo banco (AP-01, AC 2)
Proof: run db | ok a fourth featured model is rejected

**C3** - O `anon` lê só modelos, fotos e apps ativos (AP-01, AC 3)
Proof: run db | ok anon reads only active models media and apps

**C4** - O `anon` não lê nem insere em `leads` (AP-01, AC 4)
Proof: run db | ok anon can neither read nor insert leads

**C5** - O seed cria os 8 modelos do PRD ativos, com rótulo, resumo e "Indicado para", e os apps HearMax, Tinnitus Calmer e HearPlus (AP-01, AC 5)
Proof: run db | ok seed creates the eight PRD models and the three apps

**C6** - O leitor devolve só os ativos, por `sort_order` e depois por nome (AP-01, AC 6)
Proof: run unit | ✓ catalog models lists active models by sort order then name

**C7** - A vitrine a 1440 px como `captures/vitrine.png` (AP-02, AC 1)
Proof: browser captures/vitrine.running.png
Proof: run e2e | ✓ vitrine hero keeps the beltone seal on the button line

**C8** - Um cartão por modelo ativo, na ordem do catálogo, cada um com link para `/aparelhos-auditivos/<slug>` (AP-02, AC 2)
Proof: run e2e | ✓ vitrine shows one card per active model linking to its page

**C9** - Cada chip mostra só os modelos do filtro e fica marcado como atual (AP-02, AC 3)
Proof: run e2e | ✓ vitrine each chip filters the grid and marks itself current

**C10** - "Todos" mostra todos os modelos ativos (AP-02, AC 4)
Proof: run e2e | ✓ vitrine todos shows every active model

**C11** - Filtro sem resultado mostra "Nenhum aparelho com esse filtro." e o link "Ver todos os aparelhos" (AP-02, AC 5)
Proof: run unit | ✓ vitrine grid shows the empty filter message with the link to all models

**C12** - O aviso de indicação aparece sob a grade (AP-02, AC 6)
Proof: run e2e | ✓ vitrine shows the indication notice under the grid

**C13** - A vitrine termina com "Agende sua avaliação auditiva" para `/agendar?tipo=avaliacao` (AP-02, AC 7)
Proof: run e2e | ✓ vitrine ends with the scheduling button

**C14** - Banco indisponível: "Não conseguimos carregar os aparelhos agora." com os botões de avaliação e WhatsApp (AP-02, AC 8)
Proof: run unit | ✓ vitrine grid shows the unavailable message with scheduling and whatsapp buttons
Proof: run unit | ✓ catalog unavailable vitrine page shows the unavailable message with scheduling and whatsapp

**C15** - A página do modelo a 1440 px como `captures/modelo.png` (AP-03, AC 1)
Proof: browser captures/modelo.running.png

**C16** - Slug inativo ou desconhecido responde 404 (AP-03, AC 2)
Proof: run e2e | ✓ model page answers 404 for an inactive or unknown slug

**C17** - Toda página de modelo ativo mostra o aviso de indicação (AP-03, AC 3)
Proof: run e2e | ✓ model page shows the indication notice on every active model

**C18** - "Agende sua avaliação auditiva" leva a `/agendar?tipo=avaliacao&modelo=<slug>` (AP-03, AC 4)
Proof: run e2e | ✓ model page scheduling button carries the model slug

**C19** - "Quero conhecer este aparelho" abre `wa.me` com o nome do modelo na mensagem (AP-03, AC 5)
Proof: run e2e | ✓ model page quero conhecer opens whatsapp with the model name

**C20** - O WhatsApp flutuante da página do modelo cita o modelo (AP-03, AC 6)
Proof: run e2e | ✓ model page floating whatsapp message names the model

**C21** - Breadcrumb Início, Aparelhos auditivos e o nome, com link nos dois primeiros (AP-03, AC 7)
Proof: run e2e | ✓ model page breadcrumb links inicio and aparelhos

**C22** - A ficha mostra Estilos, Bateria, Conexão, Apps e Grau de perda, com o dado ou um marcador entre colchetes (AP-03, AC 8)
Proof: run unit | ✓ ficha shows each field or a bracket marker

**C23** - "Outros aparelhos" tem até 3 ativos, destaques primeiro, nunca o da página (AP-03, AC 9)
Proof: run unit | ✓ catalog selection other models puts featured first and leaves out the page model

**C24** - A galeria mostra cada foto com o texto alternativo, ou "[Foto oficial <nome>]" (AP-03, AC 10)
Proof: run unit | ✓ galeria shows each image with its alt or the labelled placeholder

**C25** - O formulário pede só Nome, WhatsApp, Aparelho de interesse e o aceite com link para `/privacidade` (AP-04, AC 1)
Proof: run unit | ✓ lead form asks only for name whatsapp model and consent

**C26** - Na página do modelo, "Aparelho de interesse" vem preenchido com o modelo (AP-04, AC 2)
Proof: run unit | ✓ lead form comes filled with the page model

**C27** - Envio válido salva nome, WhatsApp em dígitos, modelo, origem, caminho, `utm_*`, hora e versão do aceite e status `novo`, e mostra a confirmação (AP-04, AC 3)
Proof: run unit | ✓ create lead saves every field with status novo and confirms

**C28** - Sem aceite, nada é salvo e aparece "Para enviar, aceite a política de privacidade." (AP-04, AC 4)
Proof: run unit | ✓ create lead without consent saves nothing and asks for it
Proof: run unit | ✓ lead form shows the field errors and keeps what was typed

**C29** - Nome fora de 2 a 80 caracteres ou WhatsApp sem 10 ou 11 dígitos com DDD válido é recusado com o erro no campo (AP-04, AC 5)
Proof: run unit | ✓ lead validation rejects bad names and whatsapp numbers by field
Proof: run unit | ✓ lead form shows the name and whatsapp errors next to each field and keeps what was typed

**C30** - Honeypot preenchido: nada é salvo e a confirmação é a mesma (AP-04, AC 6)
Proof: run unit | ✓ create lead with the honeypot filled saves nothing and confirms

**C31** - O sexto envio do mesmo IP em 1 hora não salva e mostra "Muitas tentativas. Tente de novo mais tarde ou fale conosco pelo WhatsApp." (AP-04, AC 7)
Proof: run e2e | ✓ lead form refuses the sixth send within an hour
Proof: run db | ok hits from the last hour count across the turn of the hour

**C32** - O mesmo WhatsApp com o mesmo modelo em 24 h mantém um lead e mostra a confirmação (AP-04, AC 8)
Proof: run unit | ✓ create lead keeps one lead for the same whatsapp and model within a day
Proof: run db | ok insert_lead_unless_recent keeps one lead for the same whatsapp and model within a day
Proof: run e2e | ✓ lead form keeps one lead when the same whatsapp sends at the same time

**C33** - Falha ao salvar mantém o que foi digitado e mostra a mensagem de erro de envio (AP-04, AC 9)
Proof: run unit | ✓ create lead keeps the typed values when saving fails
Proof: run unit | ✓ lead form shows the send error and keeps what was typed

**C34** - O formulário salva o lead sem JavaScript (AP-04, AC 10)
Proof: run e2e | ✓ lead form saves a lead without javascript

**C35** - A vitrine mostra "Apps e acessórios" com o link "Ver apps e acessórios" (AP-05, AC 1)
Proof: run e2e | ✓ vitrine apps section links to apps e acessorios

**C36** - A página de apps lista cada item ativo com nome, descrição e os modelos ativos compatíveis, com link (AP-05, AC 2)
Proof: run e2e | ✓ apps page lists every active item with its compatible models

**C37** - A página de apps termina com o botão de avaliação (AP-05, AC 3)
Proof: run e2e | ✓ apps page ends with the scheduling button

**C38** - A landing usa o layout das landings: logo e telefone sem menu, rodapé mínimo com a identificação e WhatsApp flutuante (AP-06, AC 1)
Proof: run e2e | ✓ landing aparelhos uses the landing layout

**C39** - A landing mostra os destaques, até 3, ou os 3 primeiros ativos sem destaque (AP-06, AC 2)
Proof: run unit | ✓ catalog selection landing models are the featured or the first three

**C40** - O formulário da landing tem o modelo a escolher e salva com origem `lp_aparelhos` (AP-06, AC 3)
Proof: run e2e | ✓ landing aparelhos saves leads with source lp_aparelhos

**C41** - A landing não tem link para outra página além de `/agendar`, `/privacidade`, telefone e WhatsApp (AP-06, AC 4)
Proof: run e2e | ✓ landing aparelhos links only to scheduling privacy phone and whatsapp

**C42** - O último botão da landing é "Agende sua avaliação auditiva" para `/agendar?tipo=avaliacao` (AP-06, AC 5)
Proof: run e2e | ✓ landing aparelhos last button goes to agendar

**C43** - Nenhuma página do épico tem termo proibido, "Dra." ou preço (AP-07, AC 1)
Proof: run e2e | ✓ pages no page contains a forbidden term or Dra
Proof: run unit | ✓ forbidden terms finds every listed term

**C44** - Toda página do épico mostra a linha de identificação (AP-07, AC 2)
Proof: run e2e | ✓ pages every page shows the identification line

**C45** - Todo telefone das páginas do épico é `tel:` em formato internacional (AP-07, AC 3)
Proof: run e2e | ✓ pages every phone is a tel link in international format

**C46** - Nenhuma página do épico usa a primeira pessoa fora da seção da fundadora (AP-07, AC 4)
Proof: run e2e | ✓ pages no first person outside the founder section

**C47** - A 320 px, com a fonte em 100% e 112,5%, nenhuma página do épico rola na horizontal (AP-07, AC 5)
Proof: run e2e | ✓ pages no horizontal overflow at 320px at both font scales

**C48** - Toda página do épico passa no axe sem violação séria ou crítica (AP-07, AC 6)
Proof: run e2e | ✓ pages every page passes axe

**C49** - Sem modelo ativo, a grade mostra a mensagem de filtro vazio sem o link "Ver todos os aparelhos" e com os botões de avaliação e WhatsApp (AP-02, edge case)
Proof: run unit | ✓ vitrine grid with no active model hides the link to all models

**C50** - Sem outros modelos, a seção "Outros aparelhos Beltone" não aparece (AP-03, edge case)
Proof: run unit | ✓ outros modelos renders nothing without other models

**C51** - Os filtros funcionam sem JavaScript (AP-02, edge case)
Proof: run e2e | ✓ vitrine filters work without javascript

---

## Handoff

**Settled mid-build:** 2026-12-13, com a aprovação: destaques do seed Envision, Serene e Rely; execução inline, sem sub-agentes. Na mesma mensagem: "busca as fotos no site da beltone, e aqui abaixo tem dois drives que você pode usar como referência e pode baixar informações e fotos" (o PDF interativo do Beltone Envision e a pasta de marketing da GN ReSound com pastas por modelo); registrado em AD-028.
**Dispatched:** 2026-12-14 - Verifier e sub-agente de telas, round 1, sobre 7e11330 (diff d301b4a..7e11330); sub-agente de telas, round 2, sobre 0e90bf0 (2026-12-14)
**Walked:** none

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6

Phase 1:  T1, T2, T3, T4, T32, T33, T5
Phase 2:  T6, T7, T8, T9, T10, T11, T12, T13, T14
Phase 3:  T15, T16, T17, T18, T19, T20
Phase 4:  T21, T22, T23, T24, T25
Phase 5:  T26, T27, T28, T29, T30
Phase 6:  T31
```

Execution is strictly sequential: one task at a time, in order.
