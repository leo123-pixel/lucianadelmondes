# E14 Qualidade e lançamento Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e14-lancamento/spec.md`
**Design**: `.specs/features/e14-lancamento/design.md`
**Status**: Approved
**Approved**: 2026-12-23 - user: "Aprovar as 13 tarefas" (resposta a "Você aprova o desenho técnico e as 13 tarefas do E14, para eu executar aqui, uma por vez?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run src/lib src/components/site src/app scripts e2e velocidade --reporter=verbose`
**Run e2e**: `pnpm exec playwright test e2e/pages.spec.ts e2e/seo.spec.ts e2e/logo.spec.ts e2e/cookies.spec.ts e2e/home.spec.ts --project=chromium --reporter=list`
**Run painel**: `pnpm exec playwright test e2e/medicao.spec.ts e2e/admin-acesso.spec.ts -g "no request to the tools before the choice|every admin page has the noindex" --project=chromium --reporter=list`
**Run velocidade**: `pnpm exec playwright test --config playwright.velocidade.config.ts --reporter=list`

Nada de deploy, `main`, DNS, conta nem banco remoto. Nenhuma migration nova.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `tasks.md` do E8 e do E9.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Regras puras (termos, domínio, limites, conferência) | unit | Todos os ramos, um teste por critério, casos de borda | `src/lib/**/*.test.ts`, `scripts/**/*.test.mjs`, `velocidade/*.test.ts` | `pnpm test` |
| Componentes e script do aviso | unit | A mesma tabela de casos nos dois lados | `src/components/site/*.test.tsx`, `src/lib/consent/*.test.ts` | `pnpm test` |
| Páginas públicas | e2e | Toda rota, com e sem JavaScript | `e2e/*.spec.ts` | `pnpm test:e2e` |
| Velocidade e endereço provisório | e2e | As 7 páginas e os três limites; `noindex` em toda página pública | `velocidade/*.spec.ts` | `pnpm test:velocidade` |
| Documentos | unit | Partes obrigatórias, imagens e o que não pode aparecer | `src/lib/compliance/documentos.test.ts` | `pnpm test` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com e2e | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Conformidade e Google

```
T1
T1 → T2
T3
```

### Phase 2: Velocidade

```
T4
T5
T6
T3 → T7
T4 → T7
T5 → T7
T6 → T7
```

### Phase 3: Conferência do site

```
T1 → T8
T3 → T8
T8 → T9
T9 → T10
```

### Phase 4: Documentos

```
T4 → T11
T11 → T12
T9 → T13
T12 → T13
```

---

## Task Breakdown

### T1: Termos com espaço e caractere invisível

**What**: A lista única pega "R $ 10" e termos com caractere invisível entre as letras ou entre as palavras; as frases permitidas seguem permitidas.
**Where**: `src/lib/compliance/forbidden-terms.ts`, `src/lib/compliance/forbidden-terms.test.ts`
**Depends on**: None
**Reuses**: `normalize` e o mapa de posições
**Requirement**: LN-04

**Done when**:

- [x] Cobre C16, C17 e C18
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `fix(e14): termos com espaço e caractere invisível [E14/T1]`

---

### T2: Varredura do que o Google lê

**What**: A varredura lê título, descrição, textos de compartilhamento e dados estruturados de cada rota, e compara as rotas fixas do sitemap com as que ela percorre.
**Where**: `e2e/pages.spec.ts`, `e2e/varredura.ts`, `e2e/varredura.test.ts`, `vitest.config.mts`
**Depends on**: T1
**Reuses**: `VISTAS` de `e2e/pages.spec.ts`; `PAGINAS_FIXAS`
**Requirement**: LN-04

**Done when**:

- [x] Cobre C14 e C15
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `test(e14): varredura do título, da descrição e dos dados estruturados [E14/T2]`

---

### T3: Google só no domínio oficial

**What**: A regra do domínio oficial, usada no `robots` das páginas e no `/robots.txt`, com a troca de domínio só para `localhost` nos testes.
**Where**: `src/lib/seo/dominio.ts`, `src/lib/seo/metadados.ts`, `src/lib/seo/indexacao.ts`, `src/app/robots.ts`, `playwright.config.ts`, `src/env.ts`, `.env.example`
**Depends on**: None
**Reuses**: `ehProducao`, `urlDoSite`
**Requirement**: LN-02

**Done when**:

- [x] Cobre C7, C8, C9, C29 e C30
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `feat(e14): indexação só no domínio oficial [E14/T3]`

---

### T4: Logo leve

**What**: Gerar a logo de 396 px e usá-la no cabeçalho, no rodapé e nas landings; o PNG continua nos dados estruturados. Os testes da logo passam a citar o arquivo novo.
**Where**: `scripts/gerar-imagens-marca.mjs`, `public/brand/logo-plenitude-396.webp`, `src/components/site/logo.tsx`, `src/components/site/logo.test.tsx`, `e2e/logo.spec.ts`, `e2e/admin-moldura.spec.ts`
**Depends on**: None
**Reuses**: `sharp`
**Requirement**: LN-01

**Done when**:

- [x] Cobre C5
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `perf(e14): logo leve [E14/T4]`

---

### T5: Aviso de cookies no HTML

**What**: O aviso já vem no HTML, escondido, e um script no `<head>` o mostra a quem não escolheu, antes da primeira pintura.
**Where**: `src/components/site/aviso-cookies.tsx`, `src/lib/consent/script.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `e2e/cookies.spec.ts`
**Depends on**: None
**Reuses**: `FontSizeScript`, `lerConsentimento`
**Requirement**: LN-01

**Done when**:

- [x] Cobre C6 e C31
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `perf(e14): aviso de cookies no HTML [E14/T5]`

---

### T6: Fontes sem empurrar a página

**What**: Pré-carregar a Cormorant e conferir o deslocamento da Home no celular.
**Where**: `src/app/fonts.ts`, `src/app/fonts.test.ts`, `e2e/home.spec.ts`
**Depends on**: None
**Reuses**: teste que lê as chamadas de `next/font`
**Requirement**: LN-01

**Done when**:

- [x] Cobre C3
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `perf(e14): fontes do texto pré-carregadas [E14/T6]`

---

### T7: Velocidade no CI

**What**: Medir as 7 páginas com o Lighthouse no build de produção, com a mediana de 3, os três limites e a mensagem de falha; o mesmo servidor, no endereço provisório, prova o `noindex`. Job próprio no CI. Fecha só com o job verde no GitHub.
**Where**: `playwright.velocidade.config.ts`, `velocidade/velocidade.spec.ts`, `velocidade/provisorio.spec.ts`, `velocidade/limites.ts`, `velocidade/limites.test.ts`, `.github/workflows/ci.yml`, `package.json`, `vitest.config.mts`
**Depends on**: T3, T4, T5, T6
**Reuses**: job `e2e` do CI
**Requirement**: LN-01, LN-02

**Done when**:

- [x] Cobre C1, C2, C3, C4, C7 e C9
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, e2e
**Gate**: Full
**Commit**: `ci(e14): velocidade das páginas no CI [E14/T7]`

---

### T8: Regras da conferência

**What**: Funções puras que leem o HTML e a resposta: identificação, termo proibido, marcador visível, `noindex`, sitemap e status.
**Where**: `scripts/conferir/regras.mjs`, `scripts/conferir/regras.test.mjs`
**Depends on**: T1, T3
**Reuses**: `findForbiddenTerms`
**Requirement**: LN-03

**Done when**:

- [x] Cobre C10
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e14): regras da conferência do site [E14/T8]`

---

### T9: Comando da conferência

**What**: `pnpm lancamento:conferir <endereço>`: percurso, limite de 15 segundos, segunda tentativa, lista por linha e código de saída, testado contra um servidor local de mentira.
**Where**: `scripts/lancamento-conferir.mjs`, `scripts/conferir/percurso.mjs`, `scripts/conferir/percurso.test.mjs`, `package.json`
**Depends on**: T8
**Reuses**: padrão de `scripts/admin-criar.mjs`
**Requirement**: LN-03

**Done when**:

- [x] Cobre C10, C11, C12, C13, C19, C21 e C28
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e14): comando de conferência do site [E14/T9]`

---

### T10: Conferência diária

**What**: Tarefa agendada do GitHub, uma vez por dia, que só roda com `SITE_URL` configurada.
**Where**: `.github/workflows/conferencia.yml`, `scripts/conferir/workflow.test.mjs`
**Depends on**: T9
**Reuses**: `.github/actions/setup`
**Requirement**: LN-03

**Done when**:

- [x] Cobre C20
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `ci(e14): conferência diária do site [E14/T10]`

---

### T11: Guia da clínica

**What**: O guia com os 7 passos do spec e uma imagem por passo, feita no ambiente local com dados inventados.
**Where**: `docs/guia-da-clinica.md`, `docs/guia-da-clinica/*.png`, `src/lib/compliance/documentos.test.ts`
**Depends on**: T4
**Reuses**: telas do E7, do E8 e do E9
**Requirement**: LN-05

**Done when**:

- [x] Cobre C22 e C27
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit, walk
**Gate**: Quick
**Commit**: `docs(e14): guia da clínica [E14/T11]`

---

### T12: Checklist do CFFa e da LGPD

**What**: As 9 regras da tabela do PRD e os itens da LGPD, com como o site cumpre, onde conferir e o espaço de data e assinatura.
**Where**: `docs/lancamento/checklist-cffa-lgpd.md`, `src/lib/compliance/documentos.test.ts`
**Depends on**: T11
**Reuses**: tabela de conformidade do PRD
**Requirement**: LN-05

**Done when**:

- [x] Cobre C26 e C27
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `docs(e14): checklist do CFFa e da LGPD [E14/T12]`

---

### T13: Checklist de lançamento

**What**: Os itens do spec em ordem, com quem faz cada um, a ordem das migrations, como voltar à versão anterior e as duas travas.
**Where**: `docs/lancamento/checklist-lancamento.md`, `src/lib/compliance/documentos.test.ts`, `README.md`
**Depends on**: T9, T12
**Reuses**: `docs/plan/PLAN.md` E14-08
**Requirement**: LN-05

**Done when**:

- [x] Cobre C23, C24, C25 e C27
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `docs(e14): checklist de lançamento [E14/T13]`

---

## Checks

**C1** - As 7 páginas têm nota 90 ou mais, pela mediana de 3 (LN-01, AC 1)
Proof: run velocidade | ✓ velocidade every page scores 90 or more
Proof: walk - o job de velocidade do CI fica verde no GitHub

**C2** - As 7 páginas têm LCP abaixo de 2.500 ms (LN-01, AC 2)
Proof: run velocidade | ✓ velocidade every page paints the main content under 2500 ms

**C3** - As 7 páginas têm deslocamento de no máximo 0,1 (LN-01, AC 3)
Proof: run velocidade | ✓ velocidade every page shifts at most 0.1
Proof: run e2e | ✓ the home hero stays in place when the fonts arrive

**C4** - Um limite estourado falha com a página, a medida e o valor (LN-01, AC 4)
Proof: run unit | ✓ limites names the page the measure and the value over the limit
Proof: run unit | ✓ limites uses the median of three runs

**C5** - A logo tem no máximo 40 KB, a mesma proporção e a mesma cor do original (LN-01, AC 5)
Proof: run unit | ✓ logo leve has at most 40 KB the proportion and the colours of the original
Proof: run e2e | ✓ logo appears in the header the footer and the landing with no text logotype

**C6** - O aviso aparece antes do JavaScript a quem não escolheu, não aparece a quem escolheu e nada carrega antes do aceite (LN-01, AC 6)
Proof: run unit | ✓ script de cookies agrees with lerConsentimento in every case
Proof: run e2e | ✓ the notice is painted before the page scripts run
Proof: run e2e | ✓ the notice never flashes for who already chose
Proof: run painel | ✓ no request to the tools before the choice or with only the necessary

**C7** - Fora do domínio oficial, toda página sai com `noindex, nofollow` (LN-02, AC 1)
Proof: run unit | ✓ dominio oficial is only the www address over https in production
Proof: run velocidade | ✓ provisorio every public page is noindex nofollow

**C8** - No domínio oficial, as páginas do E13 se indexam e landings, link de agendamento e painel não (LN-02, AC 2)
Proof: run unit | ✓ robotsDoAmbiente indexes on the official domain
Proof: run e2e | ✓ every public page is open to google on the official domain
Proof: run painel | ✓ every admin page has the noindex header and meta
Proof: run e2e | ✓ landings booking links the design system and the not found page are noindex

**C9** - Fora do domínio oficial, `/robots.txt` libera as páginas públicas e não aponta sitemap (LN-02, AC 3)
Proof: run unit | ✓ regrasDeRobots off the official domain allows reading and has no sitemap
Proof: run velocidade | ✓ provisorio robots has no sitemap and blocks no public page

**C10** - A conferência percorre os 10 itens do spec, um por linha (LN-03, AC 1)
Proof: run unit | ✓ conferir lists every item of the launch
Proof: run unit | ✓ regras finds a visible placeholder a forbidden term and a missing identification

**C11** - Endereço ausente ou inválido: erro, modo de usar e nenhum pedido (LN-03, AC 2)
Proof: run unit | ✓ conferir refuses a missing or invalid address without any request

**C12** - Um item reprovado não interrompe os outros, e o código de saída é 1 (LN-03, AC 3)
Proof: run unit | ✓ conferir finishes the other items and exits 1

**C13** - Página sem resposta em 15 segundos é tentada mais uma vez e depois reprovada (LN-03, AC 4)
Proof: run unit | ✓ conferir tries a silent page once more and fails it

**C14** - Termo proibido no título, na descrição, no compartilhamento ou nos dados estruturados falha com a rota e o termo (LN-04, AC 1)
Proof: run unit | ✓ varredura finds a term in the title the description the share texts and the structured data
Proof: run e2e | ✓ no page tells google or the networks a forbidden term

**C15** - Rota fixa do sitemap fora da varredura falha com a rota (LN-04, AC 2)
Proof: run unit | ✓ varredura names a sitemap route it does not visit
Proof: run e2e | ✓ the sweep visits every fixed route of the sitemap

**C16** - "R $ 10" é termo proibido, com qualquer espaço (LN-04, AC 3)
Proof: run unit | ✓ findForbiddenTerms finds R $ with any space

**C17** - Termo com caractere invisível é achado, dentro da palavra e entre palavras (LN-04, AC 4)
Proof: run unit | ✓ findForbiddenTerms finds a term with an invisible character

**C18** - As frases e palavras permitidas continuam aceitas (LN-04, AC 5)
Proof: run unit | ✓ findForbiddenTerms still accepts the allowed phrases and words

**C19** - A conferência só faz pedidos de leitura (LN-03, AC 5)
Proof: run unit | ✓ conferir only sends GET and HEAD

**C20** - Com `SITE_URL`, a conferência roda uma vez por dia; sem ela, não roda (LN-03, AC 6)
Proof: run unit | ✓ conferencia diaria runs once a day only with SITE_URL

**C21** - Tudo certo: "Tudo certo." e código 0 (LN-03, AC 7)
Proof: run unit | ✓ conferir says tudo certo and exits 0

**C22** - O guia tem os 7 passos, cada um com imagem que existe (LN-05, AC 1)
Proof: run unit | ✓ guia da clinica has the seven steps with their images
Proof: walk - no painel local, bloquear um dia seguindo só o texto do guia

**C23** - O checklist de lançamento tem todos os itens do spec, em ordem e com responsável (LN-05, AC 2)
Proof: run unit | ✓ checklist de lancamento has every item in order with who does it

**C24** - A 0028 entra antes da 0029 a 0033, e há como voltar à versão anterior (LN-05, AC 3)
Proof: run unit | ✓ checklist de lancamento puts migration 0028 first and tells how to go back

**C25** - CRFa e aprovação da Luciana são travas, com data e assinatura em branco (LN-05, AC 4)
Proof: run unit | ✓ checklist de lancamento keeps the two locks unsigned

**C26** - O checklist do CFFa tem cada regra do PRD, com assinatura em branco (LN-05, AC 5)
Proof: run unit | ✓ checklist cffa has every rule of the prd and an empty signature

**C27** - Os 3 documentos não trazem "Dra.", senha, chave, e-mail pessoal nem dado de paciente (LN-05, AC 6)
Proof: run unit | ✓ documentos carry no Dra no secret and no personal data

**C28** - Sitemap vazio ou fora: item reprovado e páginas fixas conferidas (Edge Cases)
Proof: run unit | ✓ conferir falls back to the fixed pages without a sitemap

**C29** - Endereço oficial com barra no fim é o mesmo; sem `www`, segue `noindex` (Edge Cases)
Proof: run unit | ✓ dominio oficial accepts the final slash and refuses the address without www

**C30** - A troca de domínio dos testes só vale para `localhost` (design)
Proof: run unit | ✓ dominio oficial ignores a test domain that is not localhost

**C31** - Sem JavaScript, as páginas públicas seguem como hoje, sem o aviso (Edge Cases)
Proof: run e2e | ✓ without javascript the page shows and the notice stays hidden

---

## Handoff

**Settled mid-build:** 2026-12-23 - T4: a logo leve tem 395 x 144 e nasce em `scripts/gerar-logo-leve.mjs`, à parte de `gerar-imagens-marca.mjs`, que precisa de rede. T4, T5 e T6 mudam só a página inicial: a suíte de navegador inteira rodou uma vez sobre as três juntas. T5: o aviso visível desde a primeira pintura fez dois testes antigos do botão de WhatsApp medirem cedo demais; `e2e/cookies.spec.ts` recebeu a mesma espera do PR 3, com as mesmas asserções. T7: `PAGINAS_FIXAS` passou para `src/lib/seo/paginas.ts`, com `LANDINGS`, para a conferência ler sem dependências. A escrita dos arquivos de T7 a T13 andou enquanto as suítes anteriores rodavam; cada tarefa tem o seu commit
**Dispatched:** 2026-12-23 - Verifier (validate.md) sobre e2e2270: returned (FAIL, 9 achados, nenhum grave); sem sub-agente das telas: nenhum critério cita captura
**Walked:** 2026-12-23 - no navegador (build de produção, porta 3100, 1280 x 900): a Home mostra o aviso a quem não escolheu; "Só os necessários" o fecha, ele não volta ao recarregar e reabre por "Preferências de cookies"; no painel, com uma conta de equipe e seguindo só o passo 4 do guia, um dia inteiro bloqueado tirou os 15 horários dele do site, e "Apagar" os devolveu; `pnpm lancamento:conferir https://lucianadelmondes.vercel.app` leu 25 páginas e apontou os marcadores e a indexação aberta da versão no ar; o job "velocidade" do CI ficou verde no GitHub sobre df0c4a6. Nada fora do spec
