# E14 Qualidade e lançamento Design

**Spec**: `.specs/features/e14-lancamento/spec.md`
**Status**: Approved (com as tarefas, 2026-12-23)

---

## Architecture Overview

Cinco frentes pequenas, sem tela nova e sem mudança no banco. As correções de velocidade foram medidas numa cópia descartável do site antes deste desenho.

```mermaid
graph TD
    TX[forbidden-terms.ts: espaço e caractere invisível] --> E2E[varredura e2e: texto, título, descrição e dados estruturados]
    DO[dominio.ts: domínio oficial] --> MR[robots de cada página]
    DO --> RT[/robots.txt]
    LG[logo de 39 KB] --> PG[páginas públicas]
    AV[aviso de cookies no HTML] --> PG
    FT[fontes pré-carregadas] --> PG
    PG --> VL[velocidade no CI: 7 páginas, 3 medições]
    PG --> CF[pnpm lancamento:conferir]
    TX --> CF
    DO --> CF
    CF --> DI[conferência diária no GitHub]
    DOC[guia e checklists em docs/]
```

### Medições que sustentam o desenho (2026-12-23, uma por página, ambiente local)

| Página | Antes | Depois, na cópia de teste | LCP antes | LCP depois |
| --- | --- | --- | --- | --- |
| Home | 72 | 94 | 3.656 ms | 1.153 ms |
| Vitrine | 88 | 97 | 3.448 ms | 913 ms |
| Modelo | 85 | 99 | 3.112 ms | 960 ms |
| Landing avaliação | 86 | 99 | 2.990 ms | 954 ms |
| Landing aparelhos | 90 | 99 | 3.073 ms | 969 ms |
| Blog | 91 | 94 | 3.048 ms | 899 ms |
| Artigo | 85 | 99 | 3.148 ms | 961 ms |

O deslocamento (CLS) da Home caiu de 0,308 para 0,016.

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| `findForbiddenTerms` | `src/lib/compliance/forbidden-terms.ts` | A lista única; a varredura, o painel e a conferência usam a mesma função |
| `VISTAS`, `SITE_PAGES`, `LANDING_PAGES` | `e2e/pages.spec.ts` | A varredura ganha a parte do `<head>` |
| `PAGINAS_FIXAS` | `src/lib/seo/indexacao.ts` | Compara o sitemap com a varredura; reserva da conferência |
| `robotsDoAmbiente`, `regrasDeRobots` | `src/lib/seo/` | Passam a perguntar pelo domínio oficial |
| `lerConsentimento` | `src/lib/consent/consentimento.ts` | Fonte da regra do aviso; o script inicial segue a mesma tabela de casos |
| `FontSizeScript` | `src/components/site/font-size-toggle.tsx` | Padrão do script que roda antes da primeira pintura |
| `gerar-imagens-marca.mjs` | `scripts/` | Passa a gerar também a logo leve |

---

## Components

### Domínio oficial (`src/lib/seo/dominio.ts`)

- **Purpose**: dizer se o site está no ar no endereço oficial.
- **Regra**: produção da Vercel e `NEXT_PUBLIC_SITE_URL` igual a `https://www.plenitudecentroauditivo.com.br`, com ou sem barra no fim.
- **Nos testes**: a variável `DOMINIO_OFICIAL_DE_TESTE` troca o domínio oficial, e só vale quando aponta para `localhost`. Assim os e2e de indexação que já existem continuam provando o comportamento do domínio oficial.

### Aviso de cookies no HTML

- **Purpose**: o texto do aviso já vem na página, sem esperar o JavaScript.
- **Como**: o servidor desenha o aviso escondido por CSS; um script curto no `<head>` marca `data-cookies="sem"` no `<html>` quando não há escolha válida, e o CSS o mostra. Quem já escolheu, ou está sem JavaScript, não vê nada, como hoje.
- **O que não muda**: texto, botões, posição, foco, reabertura pelo rodapé e nenhuma ferramenta antes do aceite.

### Velocidade no CI (`playwright.velocidade.config.ts`, `velocidade/`)

- **Purpose**: medir as 7 páginas com o Lighthouse, 3 vezes cada, uma página por vez, e comparar a mediana com os limites.
- **Build**: próprio, com o endereço provisório; o mesmo servidor prova o `noindex` do endereço provisório.
- **Dependência nova**: `lighthouse`, só de desenvolvimento.

### Conferência (`scripts/lancamento-conferir.mjs`, `scripts/conferir/`)

- **Purpose**: `pnpm lancamento:conferir <endereço>` lê o site publicado e lista o que passa e o que falta.
- **Partes**: regras puras sobre o HTML (testadas sem rede) e o percurso (pedidos `GET`, 15 segundos de limite, mais uma tentativa, 4 páginas por vez).
- **Só lê**: nenhum pedido além de `GET` e `HEAD`.

### Documentos (`docs/guia-da-clinica.md`, `docs/lancamento/`)

- **Purpose**: guia com imagens feitas no ambiente local com dados inventados, checklist do CFFa e da LGPD e checklist de lançamento.

---

## Data Models

Nenhuma tabela, coluna ou migration nova.

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Endereço ausente ou inválido na conferência | Nenhum pedido; mostra como usar; código 2 | "Uso: pnpm lancamento:conferir https://endereco" |
| Página fora do ar | Uma nova tentativa; depois, reprovada | Linha com a página e o motivo |
| Sitemap vazio ou fora | Item reprovado; confere as páginas fixas | Linha própria |
| Lighthouse não mede uma página | O CI falha com a página e o erro | Tabela com "sem medida" |
| Armazenamento do navegador bloqueado | O script marca "sem escolha" | O aviso aparece, como hoje |

---

## Risks & Concerns

| Concern | Location | Impact | Mitigation |
| --- | --- | --- | --- |
| A máquina do GitHub é mais lenta que a local | CI | Nota menor que a medida aqui, sobretudo na Home e no Blog, que ficaram em 94 | T7 só fecha com o CI verde; se faltar nota, corrige o site. Afrouxar o limite só com nova aprovação |
| Uma medição isolada varia | `velocidade/` | Falha sem motivo | Mediana de 3, uma página por vez |
| O script inicial e `lerConsentimento` podem divergir | `src/lib/consent/` | Aviso some ou pisca | A mesma tabela de casos testa os dois |
| `DOMINIO_OFICIAL_DE_TESTE` ligada em produção | `src/lib/seo/dominio.ts` | Site provisório indexado | Só aceita `localhost`; qualquer outro valor é ignorado, com teste |
| Um caractere invisível pode juntar ou separar palavras | `forbidden-terms.ts` | Termo passa | A busca roda duas vezes: sem o caractere e com espaço no lugar dele |
| O endereço provisório só sai do Google depois da `main` | Produção | Segue indexável até lá | O usuário decide quando publicar |

---

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Logo leve | WebP de 396 px, quase sem perda, 39 KB; o PNG original continua para os dados estruturados | Dobro da altura do rodapé e mais do triplo da do cabeçalho no celular; diferença média de 0,6 em 255 por canal; a compressão comum passou de 1,0 |
| Fontes | Pré-carregar também a Cormorant, a do texto | Era a troca de fonte que empurrava a Home |
| `robots.txt` fora do domínio oficial | Libera a leitura e não aponta sitemap; o `noindex` fica nas páginas | Bloqueado no `robots.txt`, o buscador não lê o `noindex`. Muda a regra do E13 para ambientes de teste (LN-02, AC 3) |
| Aviso diário | Falha da tarefa agendada no GitHub | Sem serviço novo |
