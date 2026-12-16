# E13 SEO, analytics e LGPD Design

**Spec**: `.specs/features/e13-seo-analytics-lgpd/spec.md`
**Status**: Approved (com as tarefas, 2026-12-16)

---

## Architecture Overview

Três partes que não dependem umas das outras: os metadados (servidor, sem JavaScript no navegador), o consentimento (cliente, guardado no `localStorage`) e as ferramentas (cliente, só depois do consentimento). Quem chama `track()` hoje não muda.

```mermaid
graph TD
    P[page.tsx de cada rota] -->|metadadosDaPagina| M[lib/seo/metadados.ts]
    M --> H[head: title, description, canonical, og, robots]
    S[app/sitemap.ts e app/robots.ts] --> E[lib/seo/indexacao.ts]
    E --> C[listActiveModels e listarBlog]
    J[JsonLd na home, a-clinica, duvidas] --> SC[lib/seo/schema.ts]
    SC --> ST[getPublicSettings e content/faq.ts]
    L[app/layout.tsx] --> A[AvisoCookies]
    L --> MD[Medicao]
    A --> CS[lib/consent/consentimento.ts]
    MD --> CS
    MD --> F[lib/analytics/ferramentas.ts: gtag e fbq]
    T[track] --> F
    MD -->|clique delegado em wa.me e tel:| T
    FL[fluxo, cartao-landing, lead-form] -->|sucesso| T
```

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| `track()` | `src/lib/analytics/track.ts` | Continua o ponto único; passa a repassar às ferramentas aceitas |
| `getPublicSettings` | `src/lib/settings.ts` | Telefones, e-mail e endereço do `MedicalBusiness` |
| `FAQ` | `src/content/faq.ts` | Perguntas e respostas do `FAQPage`, as mesmas da página |
| `listActiveModels`, `listarBlog` | `src/lib/catalog/models.ts`, `src/lib/blog/listar.ts` | Entradas do sitemap |
| `blogPostingSchema` | `src/lib/blog/schema.ts` | Modelo de JSON-LD já testado |
| `Footer`, `LandingShell` | `src/components/site/` | Recebem o botão "Preferências de cookies" |
| `Button` | `src/components/ui/button.tsx` | Os três botões do aviso, com o mesmo estilo |
| `UTM_KEYS` | `src/lib/leads/form.ts` | Parâmetros das conversões |

### Integration Points

| System | Integration Method |
| --- | --- |
| Metadata do Next | `metadata` e `generateMetadata` de cada página chamam `metadadosDaPagina`; `metadataBase` no layout raiz |
| Arquivos especiais do Next | `app/sitemap.ts`, `app/robots.ts`, `app/icon.png`, `app/apple-icon.png` |
| GA4 e Google Ads | `gtag.js` de `googletagmanager.com`, um só script para os dois códigos |
| Meta Pixel | `fbevents.js` de `connect.facebook.net` |

---

## Components

### `metadadosDaPagina`

- **Purpose**: Montar o `Metadata` de uma página: título, descrição, canônico, Open Graph, Twitter e robots.
- **Location**: `src/lib/seo/metadados.ts`
- **Interfaces**:
  - `metadadosDaPagina({ caminho, titulo, descricao, indexar = true, imagem? }): Metadata`
  - `ehProducao(env = process.env): boolean` - `VERCEL_ENV === "production"`
- **Dependencies**: `NEXT_PUBLIC_SITE_URL`
- **Reuses**: nada; função pura

### Sitemap e robots

- **Purpose**: `/sitemap.xml` e `/robots.txt`.
- **Location**: `src/lib/seo/indexacao.ts` (funções puras), `src/app/sitemap.ts`, `src/app/robots.ts`
- **Interfaces**: `entradasDoSitemap(base, modelos, artigos)`, `regrasDeRobots(base, producao)`
- **Dependencies**: `listActiveModels`, `listarBlog`; banco fora do ar = listas vazias

### Schema

- **Purpose**: JSON-LD `MedicalBusiness`, `Person` e `FAQPage`.
- **Location**: `src/lib/seo/schema.ts`, `src/components/site/json-ld.tsx`
- **Interfaces**: `clinicaSchema(settings, base)`, `fundadoraSchema(base)`, `duvidasSchema(faq)`

### Consentimento

- **Purpose**: Guardar e ler a escolha: `{ estatistica, marketing, data }` no `localStorage`, com validade de 12 meses, e avisar quem assina.
- **Location**: `src/lib/consent/consentimento.ts`
- **Interfaces**: `lerConsentimento(agora)`, `salvarConsentimento(escolha, agora)`, `assinarConsentimento(fn)`, `abrirPreferencias()`
- **Dependencies**: nenhuma; armazenamento bloqueado = sem escolha

### `AvisoCookies` e `PreferenciasCookies`

- **Purpose**: O aviso (região com nome "Aviso de cookies", fixa no rodapé da janela, sem cobrir o WhatsApp) e o botão do rodapé que o reabre em "Escolher".
- **Location**: `src/components/site/aviso-cookies.tsx`, `src/components/site/preferencias-cookies.tsx`
- **Reuses**: `Button`, tokens do E1

### `Medicao` e `ferramentas`

- **Purpose**: Carregar `gtag.js` e `fbevents.js` conforme a escolha, mandar a visita a cada rota e capturar os cliques em WhatsApp e telefone.
- **Location**: `src/components/site/medicao.tsx`, `src/lib/analytics/ferramentas.ts`
- **Interfaces**: `carregarFerramentas(escolha, ids)`, `enviarEvento(evento, params, escolha, ids)`, `parametrosSeguros(params)` (tira nome, telefone, e-mail e WhatsApp)
- **Dependencies**: `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_GOOGLE_ADS_LABEL_<EVENTO>`

---

## Data Models

```typescript
type Escolha = { estatistica: boolean; marketing: boolean; data: string /* ISO */ };
// localStorage "plenitude.cookies" = JSON.stringify({ versao: 1, ...Escolha })
```

Nada no banco.

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| `localStorage` bloqueado | Sem escolha; nenhuma ferramenta | O aviso aparece a cada página |
| Script bloqueado | `onerror` ignora; `track` segue no `dataLayer` | Nenhum |
| Banco fora do ar no sitemap | Listas vazias; só as páginas fixas | Nenhum |
| Código de ferramenta ausente | A ferramenta não carrega | Nenhum |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Captura de cliques | Um ouvinte delegado no `document` para `a[href^="https://wa.me/<número>"]` e `a[href^="tel:"]`; sai o `onClick` dos componentes | Cobre todo link de WhatsApp e telefone, inclusive os de componentes de servidor, sem evento duplicado. O "Compartilhar no WhatsApp" (sem número) fica fora |
| Linha do telefone | Pelo número: 11 dígitos nacionais = `mobile`, 10 = `landline` | Não depende de qual componente desenhou o link |
| Imagem padrão | Arquivo estático em `public/og/`, gerado por script com o navegador e as fontes da marca | Sem fonte remota nem `next/og` no build; o arquivo é revisável |
| Ícone | `app/icon.png` e `app/apple-icon.png`, recortados da logo por script; sai o `favicon.ico` padrão do Next | Convenção do Next; o desenho vem do arquivo oficial |
| Produção no e2e | O servidor do e2e roda com `VERCEL_ENV=production` e códigos de teste; os scripts das ferramentas são interceptados com `page.route` | O e2e vê o site como em produção, sem rede externa |
