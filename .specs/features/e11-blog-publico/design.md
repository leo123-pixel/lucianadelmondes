# E11 Blog público Design

**Spec**: `.specs/features/e11-blog-publico/spec.md`
**Status**: Draft (abordagem A recomendada, aguardando aprovação)

---

## Approaches

Todas entregam o mesmo escopo do spec. A diferença é onde rodam a busca, a ordem e a contagem.

| | A. Função SQL de listagem (recomendada) | B. Consultas do PostgREST | C. Ler tudo e filtrar no Next |
| --- | --- | --- | --- |
| Como | Uma função `list_published_posts` no Postgres faz filtro, busca, ordem por relevância, paginação e contagem numa chamada; o código repete o filtro de publicado e faz o destaque e as páginas | `supabase-js` com `.textSearch()`, `.range()` e `count: 'exact'` | Uma consulta traz todos os publicados; categoria, busca e páginas em TypeScript |
| Ordem por relevância (BP-03 AC 5) | `ts_rank` com os pesos do título, resumo e texto que a coluna `search` já tem | O PostgREST não ordena por `ts_rank`: falha o critério | Exigiria radicais do português em TypeScript |
| Sem acento (BP-03 AC 3) | Configuração de busca `pt_unaccent` no banco | A mesma configuração, mas sem a ordem | Normalização em TS, sem radicais |
| Testes | pgTAP na função e Vitest nas regras puras | Só e2e prova a consulta | Vitest; o índice GIN fica sem uso |
| Custo | 1 migration com função; uma ida ao banco por página | Duas idas (lista e contagem) | Cresce com o número de artigos |

**Recomendação: A.** É a única que cumpre a ordem por relevância. Mantém a busca no banco, onde a configuração em português e o índice já existem (0009), e deixa as regras que o visitante vê (destaque, páginas, relacionados, tempo de leitura) em funções puras testadas no Vitest (L-013).

---

## Architecture Overview

As páginas leem o banco na requisição (`await connection()`), como a vitrine (E3). O agendado aparece na hora marcada sem revalidação, e o 404 sai com o status certo.

```mermaid
sequenceDiagram
    participant V as Visitante
    participant P as /blog (page.tsx)
    participant L as lib/blog/listar
    participant R as lib/blog/repository
    participant DB as Postgres (RLS anon)
    V->>P: GET /blog?categoria=&q=&pagina=
    P->>L: lerParametros(searchParams)
    L->>L: planoDaPagina(filtro?, pagina)
    L->>R: listar({categoria, q, offset, limit})
    R->>DB: rpc list_published_posts
    DB-->>R: linhas + total (só publicados, por relevância ou data)
    R-->>L: PostResumo[] + total
    L->>L: descarta não publicados, separa destaque, conta páginas
    alt página além da última
        L-->>P: { estado: "fora" } → notFound()
    else banco falhou
        L-->>P: { estado: "indisponivel" }
    else
        L-->>P: { destaque, artigos, paginas, categorias }
    end
    P-->>V: HTML (chips, busca e páginas são links e um form GET)
```

```mermaid
sequenceDiagram
    participant V as Visitante
    participant A as /blog/[slug]
    participant B as lib/blog/artigo
    participant R as lib/blog/repository
    V->>A: GET /blog/<slug>
    A->>B: buscarArtigo(slug)
    B->>R: porSlug(slug), candidatosRelacionados(post)
    R-->>B: post, modelos ligados, candidatos
    B->>B: confere publicado, limpa HTML, fontes, minutos, modelos ativos, relacionados
    B-->>A: Artigo | null | "indisponivel"
    A-->>V: HTML + JSON-LD BlogPosting (null → 404)
```

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| Leitura dos últimos posts | `src/lib/blog/latest.ts` | Mesmo cliente anônimo com `AbortSignal.timeout(3000)` e o mesmo filtro de publicado no código |
| Padrão de página com banco e estado indisponível | `src/app/(site)/aparelhos-auditivos/[modelo]/page.tsx`, `catalogo-indisponivel.test.tsx` | `connection()`, `instant = false`, `notFound()`, teste do estado com o módulo de leitura falhando |
| Cartões e capas | `src/components/home/blog.tsx` | Cores das capas (grafite, branco, bronze) e o hover do cartão |
| Audiograma decorativo | `src/components/site/audiograma.tsx` | Arte do cartão "Destaque" |
| Breadcrumb, Button, Eyebrow, Section, Card | `src/components/ui/*` | Cabeçalho do artigo, chamada, chips, cartões |
| WhatsApp | `src/content/whatsapp.ts` (`whatsappHref`) | "Compartilhar no WhatsApp" sem número: `https://wa.me/?text=` |
| Fuso | `src/lib/booking/timezone.ts` (`CLINIC_TZ`) | Data de publicação por extenso |
| Termos proibidos | `src/lib/compliance/forbidden-terms.ts` | Varredura e2e das rotas novas |
| Listas de rotas da conformidade | `e2e/pages.spec.ts`, `e2e/rendered.spec.ts` | Acrescentar `/blog`, uma busca, uma categoria e um artigo |
| Acesso ao banco nos e2e | `e2e/db.ts` (`serviceClient`) | Inserir e apagar artigos de teste |

### Integration Points

| System | Integration Method |
| --- | --- |
| Banco local | Migrations `0023_blog_busca.sql` (busca sem acento e `cover_title`) e `0024_blog_listagem.sql` (função); seed com os 7 artigos |
| Header | `header-nav.tsx` já marca "Blog" com `aria-current` em `/blog` e em `/blog/<slug>`; só o e2e prova |
| WhatsApp flutuante | O do layout `(site)` já aparece nas duas rotas; só o e2e prova |
| Home | `HomeBlog` passa a mostrar os artigos do seed localmente; os cartões já levam a `/blog/<slug>` |

---

## Components

### Migration de busca (`0023_blog_busca.sql`)

- **Purpose**: Busca sem diferença de acento e a frase da capa.
- **Location**: `supabase/migrations/0023_blog_busca.sql`
- **Interfaces**:
  - `create extension unaccent with schema extensions`
  - configuração `public.pt_unaccent` (cópia de `portuguese` com `extensions.unaccent` antes de `portuguese_stem`)
  - coluna `posts.search` refeita com `to_tsvector('public.pt_unaccent', ...)`, mesmos pesos A, B e C; índice GIN refeito
  - coluna `posts.cover_title varchar(40)`, nula ou com texto não vazio
- **Reuses**: a coluna gerada e o índice de `0009_blog.sql`

### Função de listagem (`0024_blog_listagem.sql`)

- **Purpose**: Lista paginada de publicados com filtro, busca, relevância e total.
- **Location**: `supabase/migrations/0024_blog_listagem.sql`
- **Interfaces**:
  - `public.list_published_posts(p_category text, p_query text, p_offset int, p_limit int) returns table (id, slug, title, cover_title, excerpt, category_name, category_slug, reading_minutes, published_at, cover_path, cover_alt, total bigint)`: `security invoker` (a RLS do `anon` vale), com `status = 'published' and published_at <= now()` também no `where`; busca com `websearch_to_tsquery('public.pt_unaccent', left(p_query, 100))`, que não falha com pontuação; ordem `ts_rank` e depois `published_at desc` com busca, `published_at desc` sem ela; `total` por `count(*) over ()`; `p_limit` entre 1 e 24
- **Dependencies**: `pt_unaccent`

### `src/lib/blog/params.ts`

- **Purpose**: Lê `categoria`, `q` e `pagina` do endereço.
- **Interfaces**: `lerParametros(sp: Record<string, string | string[] | undefined>): { categoria: string | null; q: string | null; pagina: number }`. Busca aparada, só espaços vira `null`, corta em 100; `pagina` que não é inteiro positivo vira 1; valores repetidos usam o primeiro.

### `src/lib/blog/paginacao.ts`

- **Purpose**: Regras do destaque e das páginas (Q45).
- **Interfaces**:
  - `POR_PAGINA = 6`
  - `planoDaPagina({ filtrado, pagina }): { offset: number; limit: number; comDestaque: boolean }`: sem filtro nem busca, a página 1 pede 7 (destaque + 6) e a página n pede 6 a partir de `1 + (n-1)*6`; com filtro, 6 a partir de `(n-1)*6`
  - `totalDePaginas({ filtrado, total }): number`: sem filtro, `ceil((total - 1) / 6)`, no mínimo 1; com filtro, `ceil(total / 6)`, no mínimo 1
  - `foraDoAlcance(pagina, totalDePaginas): boolean`

### `src/lib/blog/repository.ts`

- **Purpose**: Acesso ao banco do blog, trocável nos testes.
- **Interfaces** (`BlogRepository`):
  - `listar({ categoria, q, offset, limit }): Promise<{ linhas: PostLinha[]; total: number }>` (RPC)
  - `categorias(): Promise<Categoria[]>` (por `sort_order`)
  - `porSlug(slug): Promise<PostCompleto | null>` (post, categoria, capa, `post_models` com `hearing_aid_models(slug, name, is_active)`)
  - `candidatosRelacionados(post): Promise<PostLinha[]>` (até 3 da mesma categoria e 4 mais recentes, sem o próprio)
- **Reuses**: o cliente anônimo de `latest.ts`

### `src/lib/blog/listar.ts`

- **Purpose**: Monta a listagem que a página mostra.
- **Interfaces**: `listarBlog(params, repo?, now?): Promise<Listagem>`, com `Listagem = { estado: "ok"; destaque: PostResumo | null; artigos: PostResumo[]; pagina: number; paginas: number; categorias: Categoria[]; categoriaAtual: Categoria | null; q: string | null } | { estado: "fora" } | { estado: "indisponivel" }`. Categoria desconhecida vira "todas"; descarta o que não está publicado ou tem data futura; separa o destaque; uma falha do repositório vira `indisponivel`.

### `src/lib/blog/artigo.ts`

- **Purpose**: Monta a página do artigo.
- **Interfaces**: `buscarArtigo(slug, repo?, now?): Promise<Artigo | null | "indisponivel">`. Devolve `null` para rascunho, agendado, data futura ou slug inexistente; limpa o HTML, lê as fontes, calcula os minutos, filtra os modelos ativos e escolhe os relacionados.

### `src/lib/blog/relacionados.ts`

- **Interfaces**: `escolherRelacionados(atual: { id; categoriaId }, candidatos: PostLinha[], limite = 3): PostLinha[]`: mesma categoria primeiro (mais novos antes), depois os mais recentes, sem repetir e sem o próprio.

### `src/lib/blog/leitura.ts`

- **Interfaces**: `minutosDeLeitura(reading: number | null, html: string): number` (`ceil(palavras / 200)`, mínimo 1) e `dataPorExtenso(instante: string): string` ("15 de dezembro de 2026" no fuso de Campo Grande).

### `src/lib/blog/html.ts`

- **Purpose**: Limpa o HTML na exibição.
- **Interfaces**: `limparHtml(html: string | null): string`, com `sanitize-html` e uma lista de permitidos: `h2`, `h3`, `h4`, `p`, `ul`, `ol`, `li`, `a[href]` (http, https, mailto, tel), `strong`, `em`, `blockquote`, `figure`, `figcaption`, `img[src, alt, width, height]`, `br`, `hr`. Todo o resto sai, inclusive `on*` e `javascript:`.
- **Dependencies**: `sanitize-html` (dependência nova; tipos `@types/sanitize-html`)

### `src/lib/blog/fontes.ts`

- **Interfaces**: `lerFontes(json: unknown): { texto: string; url: string | null }[]`: aceita texto ou `{ text, url }`; URL só `http` e `https`; itens vazios ou de outro formato saem.

### `src/lib/blog/schema.ts`

- **Interfaces**: `blogPosting(artigo, siteUrl): object` e `jsonLd(obj): string` (troca `<` por `<`, `>` por `>` e `&` por `&`). `headline` corta em 110 caracteres; `image` só com capa.

### Componentes da listagem (`src/components/blog/`)

- `cabecalho-blog.tsx`: eyebrow "Blog", título "Para entender a sua audição", texto "Artigos curtos, com fontes, para você e para a sua família." e o form GET de busca (`name="q"`, rótulo acessível "Buscar artigos", placeholder "Buscar: zumbido, aparelho, audiograma", com `categoria` num campo oculto).
- `chips-categorias.tsx`: "Todos" e uma pílula por categoria, links que mantêm `q` e voltam à página 1; a atual com `aria-current="page"`.
- `destaque-artigo.tsx`: o cartão grande, com a pílula "Destaque", a arte do audiograma, categoria, minutos, título, resumo e "Ler artigo".
- `card-artigo.tsx`: capa (foto, `cover_title` ou título), meta, título e resumo. A cor da capa sem foto segue a captura: no cartão de índice `i` da grade, `[branco, bronze, grafite][(i % 3 - floor(i / 3)) mod 3]`, que dá branco, bronze, grafite na primeira linha e grafite, branco, bronze na segunda.
- `paginacao-blog.tsx`: um link por página, mantendo `categoria` e `q`, a atual com `aria-current="page"`; não aparece com uma página.
- `estados-blog.tsx`: "Ainda não há artigos publicados.", "Nenhum artigo encontrado." com "Ver todos os artigos", e o indisponível com "Agende sua avaliação auditiva" e "Falar no WhatsApp".

### Componentes do artigo (`src/components/blog/`)

- `cabecalho-artigo.tsx`: breadcrumb, título, resumo, foto marcador "[Foto Luciana Delmondes]", autora com "Fonoaudióloga", data e minutos.
- `corpo-artigo.tsx`: o HTML limpo, com a tipografia da captura (intertítulos bronze, figuras com legenda).
- `chamada-artigo.tsx`: "Antes de tratar, entender." e o botão.
- `aparelhos-citados.tsx`, `fontes-artigo.tsx`, `continue-lendo.tsx`.
- `compartilhar-artigo.tsx` (cliente): link "Compartilhar no WhatsApp" (funciona sem JS) e botão "Copiar link", que só aparece depois de montar e anuncia "Link copiado" numa região `aria-live`.
- `barra-leitura.tsx` (cliente): barra fixa no topo, `aria-hidden`, largura de `progressoDeLeitura(rect, alturaJanela)` (função pura, de 0 a 1), sem transição com `prefers-reduced-motion`; só aparece depois de montar.

### Páginas

- `src/app/(site)/blog/page.tsx`: lê os parâmetros, chama `listarBlog`, `notFound()` em `fora`, título "Blog | Plenitude Centro Auditivo".
- `src/app/(site)/blog/[slug]/page.tsx` e `not-found.tsx`: chama `buscarArtigo`, `generateMetadata` com `seo_title`, `seo_description` e canônico, JSON-LD num `<script type="application/ld+json">`.

---

## Data Models

```typescript
/** Linha da função list_published_posts. */
type PostLinha = {
  id: string;
  slug: string;
  title: string;
  cover_title: string | null;
  excerpt: string | null;
  category_id: string | null;
  category_name: string | null;
  category_slug: string | null;
  reading_minutes: number | null;
  status?: string;            // presente quando a leitura traz (porSlug), para o filtro no código
  published_at: string;
  cover_path: string | null;  // caminho no bucket `media`
  cover_alt: string | null;
};

type PostResumo = {
  slug: string; titulo: string; tituloCapa: string; resumo: string | null;
  categoria: { nome: string; slug: string } | null; minutos: number | null;
  publicadoEm: string; capa: { src: string; alt: string } | null;
};

type Artigo = PostResumo & {
  id: string; html: string; autora: string; minutos: number;
  fontes: { texto: string; url: string | null }[];
  modelos: { slug: string; nome: string }[];
  relacionados: PostResumo[];
  seoTitle: string | null; seoDescription: string | null; atualizadoEm: string;
};
```

**Relationships**: `posts.category_id → categories`, `posts.cover_media_id → media` (URL pública do bucket `media`), `post_models → hearing_aid_models` (a RLS do `anon` só devolve modelos ativos; o código filtra de novo).

**Seed (Q50)**: os 7 artigos da captura, publicados em dias diferentes antes de 2026-12-01, na ordem da captura (o destaque "5 sinais de que você não está ouvindo bem" é o mais recente). Categoria, tempo de leitura, título, resumo e `cover_title` da captura; o texto de "5 sinais" segue a captura do artigo (os 5 intertítulos e os parágrafos marcadores); os outros têm "[Texto do artigo.]"; `sources` com o marcador "[Referências científicas citadas no artigo, conforme o Código de Ética da Fonoaudiologia]".

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Banco fora ou lento (> 3 s) na listagem | `listarBlog` pega a falha e devolve `indisponivel` | "Não conseguimos carregar os artigos agora." com as duas saídas, 200 |
| Banco fora no artigo | `buscarArtigo` devolve `indisponivel` | "Não conseguimos carregar este artigo agora." com "Ver todos os artigos" e WhatsApp, 200 |
| Slug de rascunho, agendado, futuro ou inexistente | `null` → `notFound()` | 404 do site |
| `pagina` além da última | `fora` → `notFound()` | 404 |
| Busca com pontuação ou operadores | `websearch_to_tsquery` nunca lança erro | Resultado ou "Nenhum artigo encontrado." |
| HTML com script ou evento | `limparHtml` remove | Texto sem o trecho perigoso |
| Fontes em formato inesperado | `lerFontes` ignora o item | Bloco só com as fontes válidas, ou sem o bloco |
| Área de transferência negada | O botão anuncia "Não foi possível copiar o link." | O link de WhatsApp continua ali |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| Os testes e2e rodam em paralelo no mesmo banco; artigos inseridos por um teste mudam a contagem de outro | `playwright.config.ts` (`fullyParallel`) | Testes intermitentes | Os artigos de teste usam o prefixo `e2e-`, a categoria "Tecnologia em aparelhos auditivos" (que o seed não usa) e datas de 2020, então caem depois dos 7 do seed; ficam num só arquivo `e2e/blog-dados.spec.ts` em modo serial, com `beforeAll` e `afterAll`; os testes de página não contam cartões fora desse arquivo |
| Refazer a coluna gerada `search` apaga e recria o índice | `0009_blog.sql:56` | Migration mais lenta com muitos posts | Hoje são 0 posts em produção; nota no DATA-MODEL |
| `unaccent` precisa ficar no schema `extensions`, e a configuração de busca o referencia pelo nome qualificado | `0001_extensions.sql` | `supabase db reset` falha se o schema não bater | O pgTAP confere a configuração e a busca sem acento |
| O seed com artigos faz a seção de blog da Home aparecer no ambiente local | `src/components/home/blog.tsx:20` | O teste "mesmas seções a 390 e 1440" passa a ver o blog nas duas larguras | Igual nas duas larguras; o e2e da Home roda no gate do T3 |
| As páginas do blog ficam mais altas que as capturas (rodapé completo, AD-024 e AD-025; maiúsculas, AD-020) | `captures/blog.png`, `captures/artigo.png` | A foto no tamanho exato corta o fim (L-017) | A foto sai a 1440 × 2566 e 1440 × 3332 desde o round 1; o que sobrar vira linha em `## Differences from the source` antes da verificação |
| A captura do blog desenha 3 páginas; o seed tem 7 artigos (1 página) | `captures/blog.png` | A foto sem dados extras não mostra a paginação | O walk insere 8 artigos de teste antigos (como no e2e) antes da foto e os apaga depois; registrado no Walked |
| `sanitize-html` é dependência nova | `package.json` | Superfície de dependência | Só no servidor (componente de servidor), versão fixada no lockfile |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Busca sem acento | Configuração `pt_unaccent` (`unaccent` + `portuguese_stem`) | Mantém radicais e ignora acento no índice e na consulta; `to_tsvector(regconfig, text)` é imutável e serve na coluna gerada |
| Relevância | `ts_rank` sobre os pesos A (título), B (resumo), C (texto) | Título antes do texto (BP-03 AC 5) sem coluna nova |
| Paginação | `offset` e `limit` com `count(*) over ()` | Uma ida ao banco; o blog terá dezenas de artigos, não milhares |
| Limpeza do HTML | `sanitize-html` no servidor | Sem DOM no servidor; lista de permitidos explícita |
| Imagem da capa | URL pública do bucket `media` (`/storage/v1/object/public/media/<path>`) | O bucket é público para leitura (0010) |
