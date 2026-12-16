# E11 Blog público Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier, the screens sub-agent, the gate).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/e11-blog-publico/design.md`
**Status**: Approved
**Approved**: 2026-12-15 - user: "Aprovar design e tarefas" (resposta a "Aprova o design (abordagem A) e as 32 tarefas do E11?")
**Build**: `pnpm build; pnpm typecheck; pnpm lint`
**Run db**: `pnpm db:test`
**Run unit**: `pnpm exec vitest run --reporter=verbose`
**Run e2e**: `pnpm exec playwright test --reporter=list`

Depende do E4 (tabelas do blog) e do E3 (modelos). As migrations novas vão só ao banco local. Nada de deploy. Os nomes de `describe` e `it` de cada teste seguem a linha de prova do seu check em `## Checks`.

---

## Test Coverage Matrix

> Generated from project guidelines and spec - confirm before Execute. Guidelines found: `CLAUDE.md`, AD-009, `tasks.md` de E3 e E6, lições confirmadas L-012, L-013, L-017 e L-018.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Migrations e seed (`supabase/**`) | integration (pgTAP) | Cada coluna, configuração e função; a função com linhas que devem ser descartadas (rascunho, agendado, data futura, outra categoria); o seed contado | `supabase/tests/*.test.sql` | `pnpm db:test` |
| Tipos gerados (`src/lib/supabase/types.ts`) | none | Build gate only | - | `pnpm typecheck` |
| Regras e leituras (`src/lib/blog/**`) | unit | 1:1 com os critérios; caminho com dados, sem dados e com falha do banco; linhas a descartar (L-013) | `src/lib/blog/*.test.ts` | `pnpm test` |
| Componentes (`src/components/blog/**`) | unit (Testing Library) | Cada estado e controle que o critério cita | `src/components/blog/*.test.tsx` | `pnpm test` |
| Páginas (`src/app/(site)/blog/**`) | e2e, e unit para os estados que o banco local não produz (vazio, falha) | Cada critério na página real (L-012); sem JS onde o critério pede | `e2e/blog*.spec.ts`, `e2e/artigo.spec.ts`, `src/app/(site)/blog/*.test.tsx` | `pnpm test:e2e`, `pnpm test` |
| Telas com captura | browser | Foto numa janela do tamanho exato da captura desde o round 1 (L-017), julgada pelo sub-agente de telas | `captures/*.running.png` | - |
| Documentação | none | - | - | - |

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
T1 → T2 → T3
```

### Phase 2: Regras da listagem

```
T4
T5
T3 → T6
T4 → T7
T5 → T7
T6 → T7
```

### Phase 3: Regras do artigo

```
T8
T9
T10
T11
T6 → T12
T8 → T12
T9 → T12
T10 → T12
T11 → T12
T12 → T13
```

### Phase 4: Componentes da listagem

```
T14
T15
T16
T17
T18
T19
```

### Phase 5: Componentes do artigo

```
T20
T21
T22
T23
T24
T25
T26
T27
```

### Phase 6: Páginas e conformidade

```
T7 → T28
T14 → T28
T15 → T28
T16 → T28
T17 → T28
T18 → T28
T19 → T28
T28 → T29
T13 → T30
T20 → T30
T21 → T30
T22 → T30
T23 → T30
T24 → T30
T25 → T30
T26 → T30
T27 → T30
T29 → T30
T30 → T31
T31 → T32
```

---

## Task Breakdown

### T1: Busca sem acento e frase da capa

**What**: Migration com a extensão `unaccent`, a configuração de busca `public.pt_unaccent`, a coluna `posts.search` refeita com ela (mesmos pesos) e a coluna `posts.cover_title varchar(40)`.
**Where**: `supabase/migrations/0023_blog_busca.sql` (teste em `supabase/tests/0022_blog_busca.test.sql`)
**Depends on**: None
**Reuses**: coluna gerada e índice de `0009_blog.sql`
**Requirement**: BP-02, BP-03

**Done when**:

- [x] pgTAP: `cover_title` aceita até 40 caracteres e recusa 41 e texto em branco; `search` acha "audicao" num título com "audição" e "zumbidos" num texto com "zumbido"; o título pesa mais que o texto
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration (pgTAP)
**Gate**: DB
**Commit**: `feat(e11): busca sem acento e frase da capa no banco [E11-02/T1]`

---

### T2: Função de listagem

**What**: `public.list_published_posts(p_category, p_query, p_offset, p_limit)` como no design, `security invoker`, com o filtro de publicado também no `where`; só `anon` e `authenticated` executam.
**Where**: `supabase/migrations/0024_blog_listagem.sql` (teste em `supabase/tests/0023_blog_listagem.test.sql`)
**Depends on**: T1
**Reuses**: RLS de `posts` (0009)
**Requirement**: BP-01, BP-02, BP-03

**Done when**:

- [x] pgTAP com rascunho, agendado, publicado com data futura e outra categoria entre as linhas: só publicados com a hora chegada; ordem por data; filtro de categoria; busca sem acento, com outra flexão, por relevância (título antes do texto), dentro da categoria, com pontuação sem erro, só os 100 primeiros caracteres; `total` igual ao número de resultados em qualquer página
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration (pgTAP)
**Gate**: DB
**Commit**: `feat(e11): função de listagem dos artigos publicados [E11-01/T2]`

---

### T3: Artigos de exemplo no seed e tipos

**What**: O seed local ganha os 7 artigos da captura (Q50, design "Seed"), e os tipos do banco são gerados de novo.
**Where**: `supabase/seed.sql` (teste em `supabase/tests/0024_blog_seed.test.sql`; tipos em `src/lib/supabase/types.ts`)
**Depends on**: T2
**Reuses**: categorias do seed (AD-014)
**Requirement**: BP-01

**Done when**:

- [x] pgTAP: 7 artigos publicados com os títulos, categorias, minutos e `cover_title` da captura; o mais recente é "5 sinais de que você não está ouvindo bem"; nenhum na categoria "Tecnologia em aparelhos auditivos"
- [x] `pnpm db:types` rodado; `list_published_posts` e `cover_title` aparecem nos tipos
- [x] e2e da Home passa com a seção de blog visível (`pnpm exec playwright test e2e/home.spec.ts`)
- [x] Gate check passes: `pnpm db:reset && pnpm db:test && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: integration (pgTAP)
**Gate**: DB
**Commit**: `feat(e11): artigos de exemplo da captura no seed local [E11-01/T3]`

---

### T4: Parâmetros da listagem

**What**: `lerParametros` lê `categoria`, `q` e `pagina` como no design.
**Where**: `src/lib/blog/params.ts`
**Depends on**: None
**Requirement**: BP-02, BP-03

**Done when**:

- [x] `params.test.ts`: página não inteira, zero, negativa ou ausente vira 1; busca vazia ou só com espaços é ignorada; busca cortada em 100 caracteres; valor repetido usa o primeiro
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): leitura dos parâmetros do blog [E11-02/T4]`

---

### T5: Destaque e páginas

**What**: `planoDaPagina`, `totalDePaginas` e `foraDoAlcance` (Q45).
**Where**: `src/lib/blog/paginacao.ts`
**Depends on**: None
**Requirement**: BP-02

**Done when**:

- [x] `paginacao.test.ts`: sem filtro, a página 1 pede 7 e a 2 começa no oitavo; com filtro, 6 por página sem destaque; total de páginas com 0, 1, 7, 8 e 13 artigos; página além da última é fora do alcance
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): regras do destaque e das páginas do blog [E11-02/T5]`

---

### T6: Repositório do blog

**What**: `BlogRepository` com `listar` (RPC), `categorias`, `porSlug` e `candidatosRelacionados`, no cliente anônimo de `latest.ts`, e o mapeamento das linhas para `PostLinha` e `PostCompleto` (URL pública da capa no bucket `media`).
**Where**: `src/lib/blog/repository.ts`
**Depends on**: T3
**Reuses**: `src/lib/blog/latest.ts`
**Requirement**: BP-01, BP-06

**Done when**:

- [x] `repository.test.ts` com um cliente falso: parâmetros da RPC, mapeamento da capa e dos modelos ligados, erro do banco propagado
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): repositório de leitura do blog [E11-01/T6]`

---

### T7: Montagem da listagem

**What**: `listarBlog(params, repo, now)` devolve a listagem, `fora` ou `indisponivel`, como no design.
**Where**: `src/lib/blog/listar.ts`
**Depends on**: T4, T5, T6
**Requirement**: BP-01, BP-02

**Done when**:

- [x] `listar.test.ts` com um repositório em memória que também devolve rascunho, agendado e data futura (L-013): descarta esses; ordena do mais novo; destaque só na página 1 sem filtro nem busca e nunca repetido na grade; categoria desconhecida mostra todas; página além da última vira `fora`; falha do repositório vira `indisponivel`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): montagem da listagem do blog [E11-02/T7]`

---

### T8: Tempo de leitura e data

**What**: `minutosDeLeitura` e `dataPorExtenso`.
**Where**: `src/lib/blog/leitura.ts`
**Depends on**: None
**Reuses**: `CLINIC_TZ` de `src/lib/booking/timezone.ts`
**Requirement**: BP-04

**Done when**:

- [x] `leitura.test.ts`: campo preenchido vence; 0, 1, 200, 201 e 401 palavras (sem contar as tags) dão 1, 1, 1, 2 e 3; 2026-12-16T02:30Z é "15 de dezembro de 2026" em Campo Grande
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): tempo de leitura e data por extenso [E11-03/T8]`

---

### T9: Limpeza do HTML

**What**: `limparHtml` com `sanitize-html` e a lista de permitidos do design; dependência nova `sanitize-html` e `@types/sanitize-html`.
**Where**: `src/lib/blog/html.ts`
**Depends on**: None
**Requirement**: BP-04

**Done when**:

- [x] `html.test.ts`: `script`, `style`, `iframe`, `onclick`, `onerror` e `href="javascript:..."` saem; intertítulos, listas, links http, figuras com `alt` e legenda ficam; `null` vira texto vazio
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): limpeza do html dos artigos na exibição [E11-03/T9]`

---

### T10: Fontes do artigo

**What**: `lerFontes` como no design.
**Where**: `src/lib/blog/fontes.ts`
**Depends on**: None
**Requirement**: BP-04

**Done when**:

- [x] `fontes.test.ts`: texto, `{ text, url }` com http e https, URL `javascript:` vira texto sem link, itens vazios ou de outro formato saem, JSON que não é lista dá lista vazia
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): leitura das fontes dos artigos [E11-03/T10]`

---

### T11: Relacionados

**What**: `escolherRelacionados` como no design.
**Where**: `src/lib/blog/relacionados.ts`
**Depends on**: None
**Requirement**: BP-05

**Done when**:

- [x] `relacionados.test.ts`: mesma categoria primeiro, depois os mais recentes, sem o próprio e sem repetir, no máximo 3; sem categoria, só os mais recentes; sem candidatos, lista vazia
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): escolha dos artigos relacionados [E11-04/T11]`

---

### T12: Montagem do artigo

**What**: `buscarArtigo(slug, repo, now)` devolve `Artigo`, `null` ou `indisponivel`, como no design.
**Where**: `src/lib/blog/artigo.ts`
**Depends on**: T6, T8, T9, T10, T11
**Requirement**: BP-04, BP-05, BP-06

**Done when**:

- [x] `artigo.test.ts` com repositório em memória: `null` para rascunho, agendado, data futura e slug inexistente; só modelos ativos (com um inativo entre os ligados); HTML limpo; minutos e fontes; relacionados; falha vira `indisponivel`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): montagem da página do artigo [E11-03/T12]`

---

### T13: Schema BlogPosting

**What**: `blogPosting(artigo, siteUrl)` e `jsonLd(obj)` como no design.
**Where**: `src/lib/blog/schema.ts`
**Depends on**: T12
**Requirement**: BP-07

**Done when**:

- [x] `schema.test.ts`: todas as propriedades de BP-07 AC 1; `image` só com capa; título com `</script>` não fecha a tag e o JSON volta igual com `JSON.parse`; `headline` com 111 caracteres sai com 110
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): schema blogposting dos artigos [E11-06/T13]`

---

### T14: Cabeçalho do blog com busca

**What**: Eyebrow, título, texto e o form GET de busca da captura, com `categoria` num campo oculto.
**Where**: `src/components/blog/cabecalho-blog.tsx`
**Depends on**: None
**Reuses**: `Eyebrow`, `Field`
**Requirement**: BP-02, BP-03

**Done when**:

- [x] `cabecalho-blog.test.tsx`: textos da captura; campo com placeholder "Buscar: zumbido, aparelho, audiograma" e nome acessível "Buscar artigos"; form `method="get"` para `/blog` com a busca atual preenchida e a categoria atual oculta
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): cabeçalho do blog com a busca [E11-02/T14]`

---

### T15: Chips de categoria

**What**: "Todos" e uma pílula por categoria, como no design.
**Where**: `src/components/blog/chips-categorias.tsx`
**Depends on**: None
**Requirement**: BP-02

**Done when**:

- [x] `chips-categorias.test.tsx`: ordem das categorias; links com `categoria` e a busca mantida, sem `pagina`; "Todos" sem `categoria`; a atual com `aria-current="page"`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): chips de categoria do blog [E11-02/T15]`

---

### T16: Cartão "Destaque"

**What**: O cartão grande da captura, com a pílula "Destaque", a arte do audiograma, meta, título, resumo e "Ler artigo".
**Where**: `src/components/blog/destaque-artigo.tsx`
**Depends on**: None
**Reuses**: `Audiograma`, `Destaque` (`src/components/ui/destaque.tsx`)
**Requirement**: BP-02

**Done when**:

- [x] `destaque-artigo.test.tsx`: pílula, categoria e minutos ("5 min de leitura"), título, resumo e "Ler artigo" para `/blog/<slug>`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): cartão de destaque do blog [E11-02/T16]`

---

### T17: Cartão de artigo

**What**: Capa (foto, `cover_title` ou título; cor pela regra do design), meta, título e resumo, com link para o artigo.
**Where**: `src/components/blog/card-artigo.tsx`
**Depends on**: None
**Reuses**: classes de capa de `src/components/home/blog.tsx`
**Requirement**: BP-02

**Done when**:

- [x] `card-artigo.test.tsx`: conteúdo e link; `cover_title` na capa ou o título; foto com `alt` no lugar da capa tipográfica; cores dos 6 primeiros índices iguais às da captura; sem categoria nem resumo, sem essas linhas
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): cartão de artigo do blog [E11-02/T17]`

---

### T18: Paginação

**What**: Um link por página, mantendo `categoria` e `q`, a atual marcada; nada com uma página.
**Where**: `src/components/blog/paginacao-blog.tsx`
**Depends on**: None
**Requirement**: BP-02

**Done when**:

- [x] `paginacao-blog.test.tsx`: 3 páginas dão 3 links com `pagina`, `categoria` e `q`; a atual com `aria-current="page"`; uma página não renderiza nada; alvos de 44 px (classes)
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): paginação do blog [E11-02/T18]`

---

### T19: Estados da listagem

**What**: Vazio, sem resultado e indisponível, com os textos do spec.
**Where**: `src/components/blog/estados-blog.tsx`
**Depends on**: None
**Reuses**: `Button`, `whatsappHref`
**Requirement**: BP-02

**Done when**:

- [x] `estados-blog.test.tsx`: os três textos; "Ver todos os artigos" para `/blog`; "Agende sua avaliação auditiva" para `/agendar?tipo=avaliacao-auditiva` e "Falar no WhatsApp" com a mensagem padrão
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): estados vazio, sem resultado e indisponível do blog [E11-02/T19]`

---

### T20: Cabeçalho do artigo

**What**: Breadcrumb, título, resumo, foto marcador, autora com "Fonoaudióloga", data e minutos.
**Where**: `src/components/blog/cabecalho-artigo.tsx`
**Depends on**: None
**Reuses**: `Breadcrumb`
**Requirement**: BP-04

**Done when**:

- [x] `cabecalho-artigo.test.tsx`: breadcrumb "Blog / <categoria>" com os dois links; sem categoria, só "Blog"; título, resumo, "Luciana Delmondes", "Fonoaudióloga", data por extenso, "5 min de leitura"; nunca "Dra."
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): cabeçalho do artigo [E11-03/T20]`

---

### T21: Corpo do artigo

**What**: O HTML já limpo, com a tipografia da captura (intertítulos bronze, figura com legenda, linha de 60 a 75 caracteres, texto de 18 px ou mais).
**Where**: `src/components/blog/corpo-artigo.tsx`
**Depends on**: None
**Requirement**: BP-04

**Done when**:

- [x] `corpo-artigo.test.tsx`: renderiza o HTML recebido dentro de um `article` com o id que a barra de leitura usa
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): corpo do artigo [E11-03/T21]`

---

### T22: Chamada do artigo

**What**: "Antes de tratar, entender." com o texto e o botão da captura.
**Where**: `src/components/blog/chamada-artigo.tsx`
**Depends on**: None
**Reuses**: `Button`
**Requirement**: BP-04

**Done when**:

- [x] `chamada-artigo.test.tsx`: os dois textos e "Agendar avaliação" para `/agendar?tipo=avaliacao-auditiva`
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): chamada para a avaliação no fim do artigo [E11-03/T22]`

---

### T23: Fontes

**What**: Bloco "Fontes", com link quando a fonte tem URL.
**Where**: `src/components/blog/fontes-artigo.tsx`
**Depends on**: None
**Requirement**: BP-04

**Done when**:

- [x] `fontes-artigo.test.tsx`: fonte com URL vira link, sem URL fica texto; lista vazia não renderiza nada
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): fontes do artigo [E11-03/T23]`

---

### T24: Aparelhos citados

**What**: Bloco "Aparelhos citados neste artigo" com link para cada modelo recebido.
**Where**: `src/components/blog/aparelhos-citados.tsx`
**Depends on**: None
**Requirement**: BP-06

**Done when**:

- [x] `aparelhos-citados.test.tsx`: um link por modelo para `/aparelhos-auditivos/<slug>`; lista vazia não renderiza nada
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): aparelhos citados no artigo [E11-05/T24]`

---

### T25: Continue lendo

**What**: Seção "Continue lendo" com até 3 cartões de categoria e título.
**Where**: `src/components/blog/continue-lendo.tsx`
**Depends on**: None
**Requirement**: BP-05

**Done when**:

- [x] `continue-lendo.test.tsx`: categoria e título com link para `/blog/<slug>`; lista vazia não renderiza nada
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): continue lendo [E11-04/T25]`

---

### T26: Compartilhar

**What**: Link "Compartilhar no WhatsApp" e botão "Copiar link" (cliente), como no design.
**Where**: `src/components/blog/compartilhar-artigo.tsx`
**Depends on**: None
**Requirement**: BP-04

**Done when**:

- [x] `compartilhar-artigo.test.tsx`: link `https://wa.me/?text=` com título e endereço codificados; o botão copia o endereço para a área de transferência e anuncia "Link copiado" numa região `aria-live`; falha anuncia "Não foi possível copiar o link."; nomes acessíveis dos dois controles
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): compartilhar o artigo no whatsapp e copiar o link [E11-03/T26]`

---

### T27: Barra de leitura

**What**: `progressoDeLeitura` (pura) e a barra fixa no topo (cliente), como no design.
**Where**: `src/components/blog/barra-leitura.tsx`
**Depends on**: None
**Requirement**: BP-04

**Done when**:

- [x] `barra-leitura.test.tsx`: progresso 0 antes do texto, proporcional no meio, 1 no fim e preso entre 0 e 1; `aria-hidden`; sem transição com `prefers-reduced-motion: reduce` e com transição sem ele
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test`
- [x] Test count: nenhum teste anterior a menos

**Tests**: unit
**Gate**: Quick
**Commit**: `feat(e11): barra de leitura do artigo [E11-03/T27]`

---

### T28: Página `/blog`

**What**: A página que junta T7 e T14 a T19, lida na requisição, com `notFound()` para página fora do alcance; teste unitário dos estados vazio e indisponível; e2e com o seed.
**Where**: `src/app/(site)/blog/page.tsx` (testes em `src/app/(site)/blog/blog-estados.test.tsx` e `e2e/blog.spec.ts`)
**Depends on**: T7, T14, T15, T16, T17, T18, T19
**Reuses**: padrão de `src/app/(site)/aparelhos-auditivos/page.tsx`
**Requirement**: BP-02, BP-03, BP-08

**Done when**:

- [x] `blog-estados.test.tsx`: sem artigos, "Ainda não há artigos publicados."; repositório falhando, o estado indisponível com as duas saídas
- [x] `e2e/blog.spec.ts`: textos da captura; destaque com "Ler artigo"; 6 cartões; chip de categoria filtra, marca e mantém a busca; "Todos"; busca sem resultado; chips, busca e páginas sem JavaScript; "Blog" marcado no menu
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Builds `.specs/features/e11-blog-publico/captures/blog.png`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Build
**Commit**: `feat(e11): página do blog com filtro, busca e destaque [E11-02/T28]`

---

### T29: Paginação e busca com dados de teste

**What**: `e2e/blog-dados.spec.ts`, em modo serial, insere 8 artigos de teste antigos (prefixo `e2e-`, categoria "Tecnologia em aparelhos auditivos", datas de 2020) e um rascunho, um agendado e um publicado com data futura com uma palavra única, e apaga tudo no fim; ajudantes em `e2e/db.ts`.
**Where**: `e2e/blog-dados.spec.ts`
**Depends on**: T28
**Reuses**: `e2e/db.ts`
**Requirement**: BP-01, BP-02, BP-03

**Done when**:

- [x] Página 2 com os 6 seguintes e sem o destaque; links de página mantêm categoria e busca; página 999 responde 404; busca sem acento, em maiúsculas, com outra flexão e dentro da categoria; rascunho, agendado e futuro nunca aparecem na lista nem na busca
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e11): paginação e busca do blog com artigos de teste [E11-02/T29]`

---

### T30: Página do artigo

**What**: `/blog/[slug]` com T12, T13 e T20 a T27, `generateMetadata`, JSON-LD, `not-found.tsx` e o estado indisponível; teste unitário do indisponível; e2e com o seed e com um artigo de teste ligado a um modelo ativo e a um inativo.
**Where**: `src/app/(site)/blog/[slug]/page.tsx` (testes em `src/app/(site)/blog/[slug]/artigo-indisponivel.test.tsx` e `e2e/artigo.spec.ts`)
**Depends on**: T13, T20, T21, T22, T23, T24, T25, T26, T27, T29
**Reuses**: padrão de `src/app/(site)/aparelhos-auditivos/[modelo]/page.tsx`
**Requirement**: BP-04, BP-05, BP-06, BP-07, BP-08

**Done when**:

- [x] `artigo-indisponivel.test.tsx`: banco falhando mostra "Não conseguimos carregar este artigo agora." com as duas saídas
- [x] `e2e/artigo.spec.ts`: textos da captura; 404 para rascunho, agendado, futuro e slug inexistente; título, descrição e canônico; um JSON-LD BlogPosting; "Continue lendo" com a mesma categoria primeiro; só o modelo ativo citado; "Compartilhar no WhatsApp" e "Copiar link" funcionando; "Blog" marcado no menu
- [x] Gate check passes: `pnpm build && pnpm typecheck && pnpm lint && pnpm format:check && pnpm db:test && pnpm test && pnpm test:e2e`
- [x] Builds `.specs/features/e11-blog-publico/captures/artigo.png`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Build
**Commit**: `feat(e11): página do artigo com autora, fontes, barra de leitura e schema [E11-03/T30]`

---

### T31: Conformidade das rotas do blog

**What**: `/blog`, `/blog?q=zumbido`, `/blog?categoria=perda-auditiva` e um artigo do seed entram nas listas de páginas da varredura (termos proibidos, rodapé, WhatsApp, 320 px, axe).
**Where**: `e2e/pages.spec.ts`
**Depends on**: T30
**Requirement**: BP-08

**Done when**:

- [x] As 4 rotas na lista `PAGES`; os testes da varredura passam com elas
- [x] Gate check passes: `pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e`
- [x] Test count: nenhum teste anterior a menos

**Tests**: e2e
**Gate**: Full
**Commit**: `test(e11): blog e artigo na varredura de conformidade [E11/T31]`

---

### T32: Documentação

**What**: `docs/plan/DATA-MODEL.md` (`cover_title`, configuração `pt_unaccent`, `list_published_posts`, formato de `sources`, migrations 0023 e 0024) e `docs/plan/ROUTES.md` se algo mudou.
**Where**: `docs/plan/DATA-MODEL.md`
**Depends on**: T31
**Requirement**: BP-01

**Done when**:

- [x] DATA-MODEL descreve as colunas, a configuração, a função e as migrations novas
- [x] Gate check passes: `pnpm format:check`

**Tests**: none
**Gate**: Quick
**Commit**: `docs(e11): modelo de dados do blog público [E11/T32]`

---

## Checks

**C1** - O `anon` só lê artigos publicados com a hora chegada (BP-01, AC 1)
Proof: run db | ok anon reads only published posts whose time has come
Proof: run db | ok list_published_posts returns only published posts whose time has come

**C2** - O leitor descarta o que não está publicado ou tem data futura, mesmo que o banco devolva (BP-01, AC 2)
Proof: run unit | ✓ blog listar drops posts not published or with a future date

**C3** - O leitor ordena do mais novo ao mais antigo (BP-01, AC 3)
Proof: run unit | ✓ blog listar orders the posts newest first
Proof: run db | ok list_published_posts orders by published_at newest first

**C4** - O seed local cria os 7 artigos da captura publicados (BP-01, AC 4)
Proof: run db | ok seed creates the seven posts of the capture as published

**C5** - `/blog` a 1440 px como `captures/blog.png` (BP-02, AC 1)
Proof: browser captures/blog.running.png
Proof: run e2e | ✓ blog shows the title the text and the search of the capture

**C6** - Sem filtro e sem busca, na página 1, o mais recente aparece como "Destaque" com "Ler artigo" (BP-02, AC 2)
Proof: run unit | ✓ blog listar shows the newest post as destaque only on page 1 without filter or search
Proof: run e2e | ✓ blog shows the newest post as destaque with ler artigo

**C7** - 6 artigos por página, do mais novo, sem repetir o destaque (BP-02, AC 3)
Proof: run unit | ✓ blog paginacao plans six posts per page after the destaque
Proof: run e2e | ✓ blog dados page 2 shows the next six posts without the destaque

**C8** - O cartão mostra capa, categoria e minutos, título e resumo, com link para o artigo (BP-02, AC 4)
Proof: run unit | ✓ blog card artigo shows cover category minutes title and excerpt and links to the post

**C9** - A capa mostra `cover_title` ou, sem ele, o título (BP-02, AC 5)
Proof: run unit | ✓ blog card artigo shows the cover title or else the title

**C10** - Com imagem de capa, o cartão mostra a foto com o texto alternativo no lugar da capa tipográfica (BP-02, AC 6)
Proof: run unit | ✓ blog card artigo shows the cover image with its alt in place of the typographic cover

**C11** - Chips "Todos" e um por categoria em `sort_order` (BP-02, AC 7)
Proof: run unit | ✓ blog chips shows todos and one chip per category in order

**C12** - Um chip de categoria mostra só os artigos dela, fica marcado e mantém a busca (BP-02, AC 8)
Proof: run e2e | ✓ blog a category chip shows only its posts marks itself and keeps the search

**C13** - "Todos" mostra os artigos de todas as categorias (BP-02, AC 9)
Proof: run e2e | ✓ blog todos shows the posts of every category

**C14** - Com mais de 6 artigos, um link por página, a atual marcada, com categoria e busca mantidas (BP-02, AC 10)
Proof: run unit | ✓ blog paginacao links one page each marks the current and keeps category and search
Proof: run e2e | ✓ blog dados page links keep the category and the search

**C15** - Página além da última responde 404 (BP-02, AC 11)
Proof: run e2e | ✓ blog dados a page beyond the last answers 404

**C16** - Página inválida ou categoria desconhecida mostra a página 1 de todas (BP-02, AC 12)
Proof: run unit | ✓ blog params reads a page that is not a positive integer as 1
Proof: run unit | ✓ blog listar shows every category for an unknown category

**C17** - Categoria ou busca sem resultado mostra "Nenhum artigo encontrado." e "Ver todos os artigos" (BP-02, AC 13)
Proof: run unit | ✓ blog estados shows nenhum artigo encontrado with the link to all posts
Proof: run e2e | ✓ blog a search with no match shows nenhum artigo encontrado

**C18** - Sem artigo publicado, "Ainda não há artigos publicados." (BP-02, AC 14)
Proof: run unit | ✓ blog page shows the empty state when no post is published

**C19** - Banco fora: "Não conseguimos carregar os artigos agora." com as duas saídas e status 200 (BP-02, AC 15)
Proof: run unit | ✓ blog page shows the unavailable state with both exits when the database fails
Proof: run unit | ✓ blog existe answers desconhecido when the database fails, so the page decides

**C20** - Chips e páginas funcionam sem JavaScript (BP-02, AC 16)
Proof: run e2e | ✓ blog chips pages and search work without javascript

**C21** - Campo de busca com o placeholder da captura e o nome "Buscar artigos" (BP-03, AC 1)
Proof: run unit | ✓ blog cabecalho shows the search field with its placeholder and accessible name

**C22** - A busca mostra só os artigos com as palavras, em `?q=` (BP-03, AC 2)
Proof: run e2e | ✓ blog dados search shows only the posts with the words searched

**C23** - A busca ignora acento e maiúscula (BP-03, AC 3)
Proof: run db | ok list_published_posts finds a word without accents
Proof: run e2e | ✓ blog dados search ignores accents and case

**C24** - A busca acha outra flexão da palavra (BP-03, AC 4)
Proof: run db | ok list_published_posts finds another inflection
Proof: run e2e | ✓ blog dados search finds another inflection

**C25** - Com busca, a ordem é por relevância, título antes do texto (BP-03, AC 5)
Proof: run db | ok list_published_posts ranks a title match before a text match

**C26** - Com categoria escolhida, a busca fica dentro dela (BP-03, AC 6)
Proof: run db | ok list_published_posts searches only inside the chosen category
Proof: run e2e | ✓ blog dados search stays inside the chosen category

**C27** - Busca vazia ou só com espaços é ignorada (BP-03, AC 7)
Proof: run unit | ✓ blog params ignores an empty or blank search

**C28** - A busca usa só os 100 primeiros caracteres e trata pontuação como texto (BP-03, AC 8)
Proof: run unit | ✓ blog params cuts the search at 100 characters
Proof: run db | ok list_published_posts treats punctuation as plain text
Proof: run db | ok list_published_posts uses only the first 100 characters

**C29** - A busca nunca devolve rascunho, agendado ou data futura (BP-03, AC 9)
Proof: run e2e | ✓ blog dados never shows a draft a scheduled or a future post in the list or the search

**C30** - A busca funciona sem JavaScript (BP-03, AC 10)
Proof: run e2e | ✓ blog chips pages and search work without javascript

**C31** - O artigo a 1440 px como `captures/artigo.png` (BP-04, AC 1)
Proof: browser captures/artigo.running.png
Proof: run e2e | ✓ artigo shows the header the text the call and the sources of the capture

**C32** - Rascunho, agendado, data futura e slug inexistente respondem 404 (BP-04, AC 2)
Proof: run unit | ✓ blog artigo returns null for a post not published or with a future date
Proof: run e2e | ✓ artigo answers 404 for a draft a scheduled a future and an unknown slug

**C33** - Breadcrumb "Blog / <categoria>" com os dois links (BP-04, AC 3)
Proof: run unit | ✓ blog cabecalho artigo links blog and the category in the breadcrumb

**C34** - Título, resumo, autora com "Fonoaudióloga", data por extenso em Campo Grande e "<n> min de leitura" (BP-04, AC 4)
Proof: run unit | ✓ blog cabecalho artigo shows title excerpt author fonoaudiologa date and minutes
Proof: run unit | ✓ blog leitura writes the date out in the campo grande time zone

**C35** - Sem `reading_minutes`, palavras divididas por 200, para cima, no mínimo 1 (BP-04, AC 5)
Proof: run unit | ✓ blog leitura counts words over 200 rounded up and at least 1

**C36** - O texto sai sem `script`, `style`, `iframe`, eventos e links `javascript:` (BP-04, AC 6)
Proof: run unit | ✓ blog html removes script style iframe event attributes and javascript links

**C37** - Bloco "Antes de tratar, entender." com o botão para `/agendar?tipo=avaliacao-auditiva` (BP-04, AC 7)
Proof: run unit | ✓ blog chamada artigo links agendar avaliacao to the evaluation booking

**C38** - Fontes com link quando têm URL; sem fontes, sem o bloco (BP-04, AC 8)
Proof: run unit | ✓ blog fontes artigo links a source with url and hides the block without sources
Proof: run unit | ✓ blog fontes keeps only text and http or https links

**C39** - A barra de leitura enche na proporção do texto que passou (BP-04, AC 9)
Proof: run unit | ✓ blog barra leitura fills in proportion to the text passed
Proof: run unit | ✓ blog barra leitura sits on the base of the site header

**C40** - Com movimento reduzido, a barra muda sem transição (BP-04, AC 10)
Proof: run unit | ✓ blog barra leitura changes with no transition under reduced motion

**C41** - "Compartilhar no WhatsApp" abre `wa.me` com o título e o endereço (BP-04, AC 11)
Proof: run unit | ✓ blog compartilhar opens wa.me with the title and the address
Proof: run e2e | ✓ artigo shares on whatsapp and copies the link

**C42** - "Copiar link" copia o endereço e anuncia "Link copiado" (BP-04, AC 12)
Proof: run unit | ✓ blog compartilhar copies the address and announces link copiado

**C43** - Título, descrição e canônico da página do artigo (BP-04, AC 13)
Proof: run e2e | ✓ artigo has the title description and canonical of the post

**C44** - Banco fora no artigo: "Não conseguimos carregar este artigo agora." com as duas saídas e status 200 (BP-04, AC 14)
Proof: run unit | ✓ blog artigo page shows the unavailable state when the database fails
Proof: run unit | ✓ blog existe artigo answers desconhecido when the database fails, so the page decides

**C45** - "Continue lendo" com até 3 outros, mesma categoria primeiro, nunca o próprio (BP-05, AC 1)
Proof: run unit | ✓ blog relacionados puts the same category first then the newest never the post itself
Proof: run e2e | ✓ artigo continue lendo shows other posts with the same category first

**C46** - Cartão relacionado com categoria e título, com link (BP-05, AC 2)
Proof: run unit | ✓ blog continue lendo shows category and title linking to the post

**C47** - Sem outro artigo, sem a seção (BP-05, AC 3)
Proof: run unit | ✓ blog continue lendo renders nothing without other posts

**C48** - Modelos ativos citados com link para a página deles (BP-06, AC 1)
Proof: run unit | ✓ blog aparelhos citados links each model to its page
Proof: run e2e | ✓ artigo lists only the active models cited with links to their pages

**C49** - Nunca link para modelo inativo (BP-06, AC 2)
Proof: run unit | ✓ blog artigo keeps only active models

**C50** - Sem modelo ativo ligado, sem o bloco (BP-06, AC 3)
Proof: run unit | ✓ blog aparelhos citados renders nothing without models

**C51** - Um JSON-LD BlogPosting com todas as propriedades de AC 1 (BP-07, AC 1)
Proof: run unit | ✓ blog schema builds a blogposting with every property
Proof: run e2e | ✓ artigo has one blogposting json-ld

**C52** - `image` só quando há capa (BP-07, AC 2)
Proof: run unit | ✓ blog schema adds image only with a cover

**C53** - JSON válido e escapado: um título com `</script>` não fecha a tag (BP-07, AC 3)
Proof: run unit | ✓ blog schema escapes a title with script so the tag does not close

**C54** - `headline` com no máximo 110 caracteres (BP-07, AC 4)
Proof: run unit | ✓ blog schema cuts the headline at 110 characters

**C55** - Nenhuma página do épico tem termo proibido ou "Dra." (BP-08, AC 1)
Proof: run e2e | ✓ pages no page contains a forbidden term or Dra

**C56** - Linha de identificação no rodapé (BP-08, AC 2)
Proof: run e2e | ✓ pages every page shows the identification line

**C57** - WhatsApp flutuante com a mensagem padrão (BP-08, AC 3)
Proof: run e2e | ✓ pages site pages render header footer and whatsapp

**C58** - Sem rolagem lateral a 320 px, com a fonte a 100% e a 112,5% (BP-08, AC 4)
Proof: run e2e | ✓ pages no horizontal overflow at 320px at both font scales

**C59** - axe sem violação séria ou crítica (BP-08, AC 5)
Proof: run e2e | ✓ pages every page passes axe

**C60** - "Blog" marcado no menu em `/blog` e nos artigos (BP-08, AC 6)
Proof: run e2e | ✓ blog marks blog as the current page in the menu
Proof: run e2e | ✓ artigo marks blog as the current page in the menu

---

## Handoff

The feature's live state, written as it happens - a compaction gives no warning.

**Settled mid-build:** 2026-12-15, aprovação do design (abordagem A) e das 32 tarefas ("Aprovar design e tarefas"); registrada em AD-037.
**Dispatched:** 2026-12-15 - lote 1 (fases 1 e 2, T1 a T7), worker sub-agente, a partir de cb7c522: returned (T1 0ba5763 a T7 50b568c); lote 2 (fase 3, T8 a T13), worker sub-agente, a partir de 50b568c: returned (T8 ebeb707 a T13 60e161c); lote 3 (fase 4, T14 a T19), worker sub-agente, a partir de e09702c: returned (T14 4ced56d a T19 9e48478); lote 4 (fase 5, T20 a T27), worker sub-agente, a partir de 9e48478: returned (T20 d2b4560 a T27 4f79bc9); lote 5 (fase 6, T28 a T32), worker sub-agente, a partir de 4f79bc9: returned (T28 e6bd5da a T32 0b99b83); Verifier (sub-agente independente) e sub-agente de telas em 2026-12-15 sobre f0cbae6, faixa cb7c522..f0cbae6, com `check_proofs.py` 83 pass em 0413cf2 e 2 fotos por julgar (C5, C31); os dois pararam pelo limite de uso e foram retomados em 2026-12-16 depois de o contêiner reiniciar; returned: telas rodada 1 (blog matches, artigo diverges: barra de leitura no topo da janela) e Verifier FAIL com 5 achados menores, todos fechados em 82417aa; sub-agente de telas, rodada 2, só nas linhas `differs` do artigo, depois de `check_proofs.py` em 82417aa: returned (rodada 2, artigo matches)
**Walked:** 2026-12-15, servidor de produção local (`pnpm build && pnpm start --port 3100`), banco local com o seed. P1 Listagem: para a foto, inseri 8 artigos publicados de teste (`e2e-walk-1` a `e2e-walk-8`, categoria "Tecnologia em aparelhos auditivos", datas de 2020) e um rascunho com a palavra "xilofone", pelo `SUPABASE_SERVICE_ROLE_KEY` do `.env.local`, e apaguei os 9 no fim; com eles, `/blog` mostra o destaque "5 sinais", os 6 cartões do seed e as páginas 1, 2 e 3 (`captures/blog.running.png`, janela 1440 × 2566; a página tem 2855 px, o fim do rodapé fica fora). Sem eles, o seed tem uma página só e a paginação não aparece. O chip "Zumbido" leva a `/blog?categoria=zumbido&q=zumbido` a partir de `/blog?q=zumbido`, marca o chip e mostra só "Zumbido no ouvido: quando investigar". A busca "audicao" pelo campo acha "5 sinais de que você não está ouvindo bem"; "xilofone" (só no rascunho) mostra "Nenhum artigo encontrado."; a página 2 mostra 6 artigos; `?pagina=999` e `/blog/e2e-walk-rascunho` respondem 404. P1 Artigo: `/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem` (`captures/artigo.running.png`, janela 1440 × 3332; a página tem 3653 px). "Compartilhar no WhatsApp" aponta para `https://wa.me/?text=` com o título e o endereço; "Copiar link" copia o endereço e mostra "Link copiado"; "Continue lendo" mostra "Como ler um audiograma sem precisar de tradução", "Por que ouvir não é o mesmo que entender" e "PAIR: irreversível e totalmente evitável" (mesma categoria primeiro; a captura usa outros dados de exemplo); um JSON-LD BlogPosting. Aparelhos citados e estados vazio e indisponível não aparecem com o seed: provados nos testes (`e2e/artigo.spec.ts` liga um artigo de teste a um modelo ativo e a um inativo).

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6

Phase 1:  T1 → T2 → T3
Phase 2:  T4
          T5
          T3 → T6
          T4 → T7
          T5 → T7
          T6 → T7
Phase 3:  T8
          T9
          T10
          T11
          T6 → T12
          T8 → T12
          T9 → T12
          T10 → T12
          T11 → T12
          T12 → T13
Phase 4:  T14
          T15
          T16
          T17
          T18
          T19
Phase 5:  T20
          T21
          T22
          T23
          T24
          T25
          T26
          T27
Phase 6:  T7 → T28
          T14 → T28
          T15 → T28
          T16 → T28
          T17 → T28
          T18 → T28
          T19 → T28
          T28 → T29
          T13 → T30
          T20 → T30
          T21 → T30
          T22 → T30
          T23 → T30
          T24 → T30
          T25 → T30
          T26 → T30
          T27 → T30
          T29 → T30
          T30 → T31
          T31 → T32
```

Execution is strictly sequential. 32 tasks pack into 5 batches of whole phases (fases 1 e 2; 3; 4; 5; 6). Como no E6, a execução pode ser em lotes de sub-agentes ou inline, uma tarefa por vez.
