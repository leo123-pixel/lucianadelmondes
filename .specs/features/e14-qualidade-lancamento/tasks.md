# E14 Qualidade e lançamento (enxugado) Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Spec**: `.specs/features/e14-qualidade-lancamento/spec.md`
**Design**: `.specs/features/e14-qualidade-lancamento/design.md`
**Status**: Done
**Approved**: 2026-12-20 - user: "Aprovar e seguir (Recomendado)" e "2 sub-agentes (Recomendado)" (respostas a "Aprova o design e as tarefas?" e "Como prefere executar?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run unit**: `pnpm exec vitest run scripts/lighthouse-veredito.test.mjs src/lib/qualidade tests/docs tests/ci --reporter=verbose`
**Run e2e**: `pnpm exec playwright test e2e/pages.spec.ts e2e/cookies.spec.ts e2e/home.spec.ts e2e/lancamento.spec.ts --project=chromium --reporter=list`

Nada de deploy, DNS, contas ou banco remoto. O smoke test roda só contra o build local; `SMOKE_URL` de produção fica para o lançamento autorizado.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, `vitest.config.ts`, `.github/workflows/ci.yml`, `tasks.md` do E8, lições confirmadas L-012, L-013, L-017, L-018.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Regras puras (veredito do Lighthouse, caminhos do sitemap, URL do smoke) | unit | 1:1 com os ACs e cada edge case, com casos que devem ser recusados (L-013) | `scripts/*.test.mjs`, `src/lib/qualidade/*.test.ts` | `pnpm exec vitest run ...` |
| Script do Lighthouse | lone | As 7 páginas medidas de verdade no build de produção | `scripts/lighthouse.mjs` | `pnpm lighthouse` |
| Páginas e aviso de cookies | e2e | Na página real (L-012): aviso no primeiro HTML, sem piscar, escondido sem JavaScript; foto da home parada | `e2e/*.spec.ts` | `pnpm exec playwright test ...` |
| Workflow da CI | unit | O job existe, roda o script e guarda o artefato | `tests/ci/*.test.ts` | `pnpm exec vitest run tests/ci` |
| Documentos | unit | Lê o arquivo e confere tudo o que ele cita contra o repositório | `tests/docs/*.test.ts` | `pnpm exec vitest run tests/docs` |

## Gate Check Commands

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Tarefas só com testes unitários | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test` |
| Full | Tarefa com e2e ou com o Lighthouse | `pnpm lint && pnpm typecheck && pnpm format:check && pnpm test && pnpm build && pnpm test:e2e` |

---

## Execution Plan

### Phase 1: Medição

```
T1 → T2 → T3
```

### Phase 2: Performance

```
T4 → T5 → T6
T2 → T6
```

### Phase 3: Varredura e smoke

```
T7 → T8
T7 → T9
```

### Phase 4: Documentos

```
T10 → T11 → T12
```

---

## Task Breakdown

### T1: Veredito do Lighthouse

**What**: Funções puras: a lista das 7 páginas com 3 execuções cada, o caminho de cada relatório em `lighthouse/`, e o veredito pela mediana (nota abaixo de 90, LCP de 2,5 s ou mais, status diferente de 200 ou página que não abriu), com mensagem que nomeia a página e o valor.
**Where**: `scripts/lighthouse-veredito.mjs` (teste em `scripts/lighthouse-veredito.test.mjs`)
**Depends on**: None
**Reuses**: nada
**Requirement**: QA-01

**Done when**:

- [x] Cobre C1, C2, C3, C4, C5 e C32 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T2: Script do Lighthouse

**What**: `pnpm lighthouse` sobe `next start` numa porta própria, roda o `lighthouse` com o Chromium do Playwright no perfil mobile, 3 vezes por página, grava os relatórios e sai com 1 e as mensagens do veredito quando alguma página falha. Para o servidor ao fim.
**Where**: `scripts/lighthouse.mjs` (dependência `lighthouse` e script em `package.json`; `lighthouse/` no `.gitignore`)
**Depends on**: T1
**Reuses**: `scripts/lighthouse-veredito.mjs`
**Requirement**: QA-01

**Done when**:

- [x] `pnpm lighthouse` roda as 7 páginas e grava 21 relatórios (o resultado pode ser vermelho até T6)
- [x] Gate quick passa

**Tests**: none
**Gate**: quick

---

### T3: Job do Lighthouse na CI

**What**: Job `lighthouse` no `ci.yml`: Supabase local, `.env.local` como no job `e2e`, build, `pnpm lighthouse`, artefato `lighthouse/` sempre guardado.
**Where**: `.github/workflows/ci.yml` (teste em `tests/ci/ci.test.ts`)
**Depends on**: T2
**Reuses**: passos do job `e2e`
**Requirement**: QA-01

**Done when**:

- [x] Cobre C5 (CI)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T4: Aviso de cookies no primeiro HTML

**What**: O aviso sai no HTML do servidor, escondido por CSS; um script inline no `<head>` marca `<html data-aviso-cookies="mostrar">` antes da primeira pintura quando não há escolha válida, com a mesma chave e versão do `consentimento.ts`. Comportamento do E13 igual depois da hidratação.
**Where**: `src/components/site/aviso-cookies.tsx` (script em `src/app/layout.tsx`, regra em `src/app/globals.css`)
**Depends on**: None
**Reuses**: `CHAVE_CONSENTIMENTO` e a validação de `src/lib/consent/consentimento.ts`
**Requirement**: QA-01

**Done when**:

- [x] e2e: o aviso está no primeiro HTML sem escolha; com escolha guardada nunca é pintado; sem JavaScript fica escondido
- [x] `e2e/cookies.spec.ts` inteiro segue verde
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

### T5: Topo da home sem pulo

**What**: O bloco de texto do topo da home reserva a altura que ocupa com as web fonts nas larguras em que a foto fica abaixo dele.
**Where**: `src/components/home/hero.tsx`
**Depends on**: T4
**Reuses**: fontes de `src/app/fonts.ts`
**Requirement**: QA-01

**Done when**:

- [x] e2e: com as fontes atrasadas, a foto do topo não muda de posição quando elas chegam, em 390 px e 1440 px
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

### T6: As 7 páginas no limite

**What**: Rodar `pnpm lighthouse` e corrigir o que ainda deixa alguma página abaixo de 90 ou com LCP de 2,5 s ou mais. Cada causa e correção vai para o `## Handoff`. Se uma causa pedir mudança visível ou de conteúdo, perguntar ao usuário antes.
**Where**: o que a medição apontar
**Depends on**: T2, T5
**Reuses**: relatórios em `lighthouse/`
**Requirement**: QA-01

**Done when**:

- [x] `pnpm lighthouse` sai com 0 (LCP como aviso, AD-050)
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

### T7: Caminhos do sitemap

**What**: Funções puras: `lerSitemap({ status, xml, host })` devolve os caminhos únicos ou falha (status diferente de 200, nenhuma URL, URL de outro host com o nome dela); `primeiroModeloEArtigo(caminhos)` devolve um modelo e um artigo ou diz qual falta; `juntarUrl(base, caminho)` sem barra dupla; `baseDoSmoke(env, baseURL)`.
**Where**: `src/lib/qualidade/sitemap.ts` (teste em `src/lib/qualidade/sitemap.test.ts`)
**Depends on**: None
**Reuses**: formato de `src/lib/seo/sitemap.ts`
**Requirement**: QA-02, QA-03

**Done when**:

- [x] Cobre C6, C9, C10, C11, C17, C33, C34, C35 e C36 (unit)
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T8: Varredura pelo sitemap

**What**: `e2e/pages.spec.ts` lê `/sitemap.xml` com `lerSitemap` e varre esses caminhos mais as vistas fora do sitemap nos testes de termo proibido e de axe. Um teste confere que todo caminho do sitemap está na varredura; outro, que um artigo publicado novo entra sem mudar o teste.
**Where**: `e2e/pages.spec.ts`
**Depends on**: T7
**Reuses**: `VISTAS_DA_AGENDA`, `e2e/db.ts`
**Requirement**: QA-02

**Done when**:

- [x] Cobre C6, C7 e C8 (e2e)
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

### T9: Smoke test de lançamento

**What**: `e2e/lancamento.spec.ts` só com `GET`, contra `SMOKE_URL` ou a `baseURL` local: páginas com 200 e título de nível 1, o primeiro modelo e o primeiro artigo do sitemap, `robots.txt`, `sitemap.xml`, `noindex` no login do painel e nenhum envio.
**Where**: `e2e/lancamento.spec.ts`
**Depends on**: T7
**Reuses**: `lerSitemap`, `primeiroModeloEArtigo`, `juntarUrl`, `baseDoSmoke`
**Requirement**: QA-03

**Done when**:

- [x] Cobre C12, C13, C14, C15 e C16 (e2e)
- [x] Gate full passa

**Tests**: e2e
**Gate**: full

---

### T10: Checklist CFFa e LGPD

**What**: O checklist em pt-BR com um item por regra, o teste que prova cada uma e os campos de assinatura em branco.
**Where**: `docs/checklist-cffa-lgpd.md` (teste em `tests/docs/checklist-cffa-lgpd.test.ts`)
**Depends on**: None
**Reuses**: `src/lib/compliance/forbidden-terms.ts`
**Requirement**: QA-04

**Done when**:

- [x] Cobre C18, C19, C20 e C21
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T11: Guia do painel

**What**: O guia em pt-BR, em "nós", uma seção por página do painel, com a sessão, o que ainda não está no painel e os rótulos como a tela mostra.
**Where**: `docs/guia-do-painel.md` (teste em `tests/docs/guia-do-painel.test.ts`)
**Depends on**: T10
**Reuses**: textos de `src/components/admin` e `src/app/admin`
**Requirement**: QA-05

**Done when**:

- [x] Cobre C22, C23, C24, C25 e C26
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

### T12: Checklist de lançamento

**What**: O checklist em pt-BR, em ordem, com as variáveis de produção, as configurações do GA4 e da Meta do plano, as pendências da clínica que bloqueiam o lançamento e a marca de autorização em cada passo remoto.
**Where**: `docs/lancamento.md` (teste em `tests/docs/lancamento.test.ts`)
**Depends on**: T11
**Reuses**: `docs/plan/PLAN.md` (E14-08 e C-01 a C-13)
**Requirement**: QA-06

**Done when**:

- [x] Cobre C27, C28, C29, C30 e C31
- [x] Gate quick passa

**Tests**: unit
**Gate**: quick

---

## Checks

**C1** - A CI mede as 7 páginas da spec com o Lighthouse mobile, 3 vezes cada, no build de produção local (QA-01, AC 1)
Proof: run unit | ✓ lighthouse pages are the seven pages of the spec with three runs each
Proof: run unit | ✓ ci runs pnpm lighthouse after the build
Proof: pnpm lighthouse

**C2** - Mediana da nota abaixo de 90 falha o job e nomeia a página e a nota (QA-01, AC 2)
Proof: run unit | ✓ veredito fails a page whose median score is below 90 and names it
Proof: run unit | ✓ veredito passes a page whose median score is 90
Proof: run e2e | ✓ cookies the notice is in the first html without a saved choice
Proof: run e2e | ✓ cookies with a saved choice the notice never paints
Proof: run e2e | ✓ cookies without javascript the notice stays hidden
Proof: pnpm lighthouse

**C3** - Mediana do LCP de 2,5 s ou mais gera um aviso que nomeia a página e o LCP, sem falhar o job (QA-01, AC 3, AD-050)
Proof: run unit | ✓ veredito warns about a page whose median lcp is 2.5 s or more without failing and names it
Proof: run unit | ✓ veredito passes a page whose median lcp is just under 2.5 s
Proof: run e2e | ✓ home the hero photo does not move when the fonts load
Proof: pnpm lighthouse

**C4** - Página que não responde 200 falha o job e é nomeada (QA-01, AC 4)
Proof: run unit | ✓ veredito fails a page that did not answer 200 and names it

**C5** - Os relatórios do Lighthouse ficam guardados como artefato (QA-01, AC 5)
Proof: run unit | ✓ lighthouse keeps each report under the lighthouse folder
Proof: run unit | ✓ ci uploads the lighthouse folder even when the job fails

**C6** - A varredura de termo proibido, "Dra." e axe cobre cada caminho do sitemap (QA-02, AC 1)
Proof: run unit | ✓ lerSitemap returns the path of every url
Proof: run e2e | ✓ pages the scan covers every path of the sitemap

**C7** - A varredura mantém as vistas fora do sitemap (QA-02, AC 2)
Proof: run e2e | ✓ pages the scan keeps the views outside the sitemap

**C8** - Um artigo publicado novo entra na varredura sem mudar o teste (QA-02, AC 3)
Proof: run e2e | ✓ pages a new published article enters the scan

**C9** - Sitemap sem 200 ou sem URL falha a varredura (QA-02, AC 4)
Proof: run unit | ✓ lerSitemap fails when the response is not 200
Proof: run unit | ✓ lerSitemap fails when the sitemap has no url

**C10** - URL de outro host no sitemap falha a varredura e é nomeada (QA-02, AC 5)
Proof: run unit | ✓ lerSitemap fails on a url from another host and names it

**C11** - O smoke usa `SMOKE_URL` quando definida e o endereço local dos e2e quando não (QA-03, AC 1)
Proof: run unit | ✓ baseDoSmoke uses SMOKE_URL when set
Proof: run unit | ✓ baseDoSmoke uses the e2e address when SMOKE_URL is not set

**C12** - Home, vitrine, blog, agendar, contato e login do painel respondem 200 com título de nível 1 (QA-03, AC 2)
Proof: run e2e | ✓ lancamento home vitrine blog agendar contato and admin login answer 200 with a heading

**C13** - O primeiro modelo e o primeiro artigo do sitemap respondem 200 com título de nível 1 (QA-03, AC 3)
Proof: run e2e | ✓ lancamento the first model and the first article of the sitemap answer 200 with a heading

**C14** - `robots.txt` e `sitemap.xml` respondem 200 (QA-03, AC 4)
Proof: run e2e | ✓ lancamento robots and sitemap answer 200

**C15** - O login do painel traz `noindex` (QA-03, AC 5)
Proof: run e2e | ✓ lancamento admin login carries noindex

**C16** - O smoke não envia formulário, não faz login e não agenda (QA-03, AC 6)
Proof: run e2e | ✓ lancamento sends only get requests

**C17** - Página do smoke sem 200 falha e nomeia a página e o status (QA-03, AC 7)
Proof: run unit | ✓ falhaDoSmoke names the page and the status

**C18** - O checklist tem um item por regra de conformidade do `CLAUDE.md` e por regra de LGPD do PRD (QA-04, AC 1)
Proof: run unit | ✓ checklist has an item for each compliance and lgpd rule

**C19** - Cada item cita um arquivo de teste que existe (QA-04, AC 2)
Proof: run unit | ✓ checklist every item cites a test file that exists

**C20** - O checklist termina com nome, data e assinatura em branco (QA-04, AC 3)
Proof: run unit | ✓ checklist ends with blank name date and signature fields

**C21** - O checklist não tem termo proibido nem "Dra." fora da lista que os nomeia (QA-04, AC 4)
Proof: run unit | ✓ checklist has no forbidden term outside the forbidden list

**C22** - O guia tem uma seção por página do painel, em "nós" (QA-05, AC 1)
Proof: run unit | ✓ guia has a section for each panel page
Proof: run unit | ✓ guia speaks as nos and not in the first person singular

**C23** - O guia diz quanto a sessão dura e o que acontece quando expira (QA-05, AC 2)
Proof: run unit | ✓ guia says how long the session lasts and what happens when it expires

**C24** - O guia diz que vitrine, leads e blog ainda não estão no painel e que os leads chegam por e-mail (QA-05, AC 3)
Proof: run unit | ✓ guia says vitrine leads and blog are not in the panel and leads arrive by email

**C25** - Cada rótulo citado no guia aparece no código do painel (QA-05, AC 4)
Proof: run unit | ✓ guia every quoted label appears in the panel code

**C26** - O guia não tem termo proibido nem "Dra." (QA-05, AC 5)
Proof: run unit | ✓ guia has no forbidden term

**C27** - O checklist de lançamento traz os passos na ordem da spec (QA-06, AC 1)
Proof: run unit | ✓ lancamento doc lists the steps in order

**C28** - Cada variável de produção citada existe no código (QA-06, AC 2)
Proof: run unit | ✓ lancamento doc every env var exists in the code

**C29** - As configurações do GA4 e da Meta do plano estão no checklist (QA-06, AC 3)
Proof: run unit | ✓ lancamento doc repeats the ga4 and meta account settings of the plan

**C30** - As pendências da clínica que bloqueiam o lançamento estão listadas, com a C-06 (QA-06, AC 4)
Proof: run unit | ✓ lancamento doc lists the open clinic items including c-06

**C31** - Cada passo remoto está marcado como dependente de autorização (QA-06, AC 5)
Proof: run unit | ✓ lancamento doc marks every remote step as needing authorization

**C32** - Página que o Lighthouse não consegue abrir falha o job e é nomeada (edge case)
Proof: run unit | ✓ veredito fails a page lighthouse could not open and names it

**C33** - Sitemap vazio falha a varredura (edge case)
Proof: run unit | ✓ lerSitemap fails when the sitemap has no url

**C34** - URL repetida no sitemap é varrida uma vez (edge case)
Proof: run unit | ✓ lerSitemap lists a repeated url once

**C35** - Sem modelo ou sem artigo no sitemap, o smoke falha e diz qual falta (edge case)
Proof: run unit | ✓ primeiroModeloEArtigo says the model is missing
Proof: run unit | ✓ primeiroModeloEArtigo says the article is missing

**C36** - `SMOKE_URL` com barra no fim monta os caminhos sem barra dupla (edge case)
Proof: run unit | ✓ juntarUrl joins a base ending in a slash without a double slash

---

## Handoff

**Settled mid-build:** T6 (medição no container, Supabase local, `pnpm lighthouse`, mediana de 3). Causas e correções: (1) T4 tirou o aviso de cookies do fim da carga: o LCP observado passou a ser a primeira pintura (cerca de 0,2 s), mas o LCP simulado do Lighthouse soma tudo o que é pedido antes dele. (2) CLS de 0,308 na home em 412 px: a fonte de reserva da Jost quebra o eyebrow em 2 linhas entre 409 e 421 px, e a web font em 1; a reserva de T5 não cobre esse caso. Correção sem mudança visível: Jost pré-carregada em `src/app/fonts.ts`; CLS caiu para 0,058 (resta o itálico da Cormorant no texto do topo). (3) LCP de 2,4 a 3,6 s: antes do LCP cada página baixa cerca de 155 KB de JavaScript, 77 a 141 KB de fontes e 270 a 390 KB de imagens, dos quais 270 KB são a logo `public/brand/logo-plenitude.png` (946 × 345, mostrada a 44 ou 56 px de altura). Recompressão sem perda não reduz a logo; reduzir a logo muda o arquivo oficial (AD-038) e o teste `src/components/site/logo.test.tsx`, e numa medição de experimento com a logo a 168 px (não versionada) as páginas continuaram oscilando entre 2,3 e 3,6 s. Decisão do usuário (AD-049): "Logo otimizada e mais ajustes (Recomendado)". (4) Logo pelo `next/image` otimizado no tamanho da tela (8edcb77): imagens antes do LCP caíram para 19 a 137 KB; notas de 91 a 97 em todas as páginas. (5) Cormorant pré-carregada, testada e descartada: piorou o LCP (2,7 a 3,5 s), porque soma bytes antes da primeira pintura. Depois de 8edcb77, duas rodadas finais (mediana de 3): LCP de 2,27 a 3,24 s e de 2,45 a 3,29 s; passam só `/lp/avaliacao-auditiva` e `/aparelhos-auditivos/beltone-envision` numa rodada e `/lp/avaliacao-auditiva` e `/blog` na outra. O que resta antes do LCP é cerca de 155 KB de JavaScript do Next, 77 a 116 KB de fontes e o documento; o artigo fica em 3,2 a 3,3 s nas duas. T6 segue aberta; a decisão volta ao usuário. Nada foi afrouxado. 2026-12-20, usuário: "Logo otimizada e mais ajustes (Recomendado)" (AD-049): logo pelo `next/image` otimizado, mesma arte; meta do RT-04 mantida. Depois da logo otimizada, a CI do GitHub mediu notas de 90 a 99 e LCP de 2,2 a 3,4 s (só `/blog` abaixo de 2,5 s); usuário em 2026-12-20: "Nota barra, LCP vira aviso (Recomendado)" (AD-050). O teste do veredito do LCP passou de "fails" para "warns ... without failing", por essa decisão.
**Dispatched:** lote 1 (T1 a T6) em 889ab4b, returned (T1 61a2a4e a T5 597bad7, T6 parcial 9dae5f8; unit 657, e2e 306; T6 parado no LCP); T6 retomado em 9dae5f8 com o AD-049, returned (8edcb77, 6a6bcf9; LCP acima de 2,5 s); T6 fechado pelo orquestrador com o AD-050 em 8a84d32; lote 2 (T7 a T12) em 8a84d32, returned (T7 693cbaa a T12 c5734bc; unit 686, e2e 314); check_proofs rodada 1 em 1eade15: 55 pass, 0 fail; Verifier em 1eade15, returned (verification.md a3f65fa: FAIL, 5 achados menores); correções em a3f65fa, returned (930ec6f, 4c7d3d6, bed379d, 70deb07, 6281ab8; Closed em 5b079b0; unit 688); check_proofs rodada 2 em 9b15327: 55 pass, 0 fail; `validate_verification.py` 0; lições L-060 a L-064 (sem screens: nenhum critério cita captura)
**Walked:** 2026-12-20, sem tela nova com captura. Smoke test com `SMOKE_URL=http://localhost:3100/` (barra no fim) passou; contra `http://localhost:3999`, sem site, os 5 testes falharam. Um artigo publicado com "grátis" no corpo, gravado à mão no banco local, fez a varredura falhar em `/blog/e2e-manual-proibido` nomeando o termo; o artigo foi apagado. A CI do GitHub em 8a84d32 rodou o job do Lighthouse verde (notas de 90 a 99, LCP como aviso).

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4

Phase 1:  T1 → T2 → T3
Phase 2:  T4 → T5 → T6
Phase 3:  T7, T8, T9
Phase 4:  T10 → T11 → T12
```

Lotes para sub-agentes (~6 tarefas, fases inteiras): Lote 1 = fases 1 e 2 (T1 a T6); Lote 2 = fases 3 e 4 (T7 a T12).
