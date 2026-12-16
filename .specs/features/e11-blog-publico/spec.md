# E11 Blog público Specification

**Approved**: 2026-12-15 - user: "Aprovar o spec"

## Problem Statement

Os links "Blog" do menu e "Ver todos os artigos" da Home levam a `/blog`, que responde 404, e cada cartão de artigo da Home leva a um `/blog/<slug>` que também não existe. Quem procura "zumbido no ouvido" ou "perda auditiva sintomas" em Campo Grande não encontra os textos da clínica, e os artigos que a Luciana vai publicar pelo admin (E10) não teriam onde aparecer. Este épico monta a listagem com filtro, busca e paginação, a página do artigo com autora, fontes, barra de leitura e chamada para a avaliação, os relacionados, os links para os modelos citados e o schema BlogPosting.

## Goals

- [ ] `/blog` e a página de cada artigo publicado respondem 200; rascunho, agendado, publicado com data futura e slug inexistente respondem 404.
- [ ] A listagem e o artigo batem com as capturas, salvo o que `## Differences from the source` lista.
- [ ] A busca acha artigos por palavras em português, com ou sem acento, e combina com o filtro de categoria.
- [ ] Nenhuma página deste épico tem termo proibido, "Dra." ou rolagem lateral a 320 px, e todas passam no axe sem violação séria ou crítica.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Editor, mídia, categorias e tags no admin, agendamento e checklist ético | E10 |
| A virada de `scheduled` para `published` na hora marcada | E10 (E10-07); aqui só a regra de leitura |
| Revalidação ao publicar | E10 (E10-09); as páginas do blog leem o banco na requisição, como a vitrine |
| Sanitização do HTML ao gravar | E10; aqui o HTML é limpo de novo na exibição |
| Sitemap com os posts, Open Graph, imagem social e eventos de analytics | E13 |
| Textos reais dos artigos de lançamento | Pendência da cliente; o E14 entra com os 3 artigos e barra o lançamento enquanto houver marcador |
| Página por tag e exibição das tags | Nem o PRD nem as capturas pedem; as tags ficam para o admin e a busca |
| Comentários nos artigos | Fora do PRD |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Q45 · Destaque e paginação. A captura desenha um artigo "Destaque" grande e 6 cartões, com as páginas 1, 2 e 3; a tabela `posts` não tem campo de destaque | O destaque é o artigo publicado mais recente e aparece só na página 1 sem filtro e sem busca; a grade mostra 6 artigos por página, em ordem de publicação, do mais novo ao mais antigo; as páginas ficam no endereço (`?pagina=2`). Alternativa: um campo "destaque" que a Luciana marca no admin (E10) | Sem campo novo e sem trabalho extra no admin; o artigo novo ganha a vitrine da página | y (AD-036) |
| Q46 · Capa dos cartões. A captura desenha capas sem foto, com uma frase curta na capa ("O que o seu audiograma diz") diferente do título do cartão ("Como ler um audiograma sem precisar de tradução"), em branco, bronze e grafite | Um campo novo e opcional em `posts`, `cover_title` (até 40 caracteres), que o admin (E10) preenche; sem ele, a capa usa o título. Capas sem foto, alternando branco, bronze e grafite como na captura. Quando o artigo tiver imagem de capa (`cover_media_id`), o cartão mostra a foto no lugar da capa tipográfica. Alternativa: a capa repete o título e o cartão não repete o título embaixo, como na Home | Segue a captura e deixa a Luciana escolher a frase da capa; foto, quando houver, é a escolha dela no admin | y (AD-036) |
| Q47 · Busca. A captura desenha um campo "Buscar: zumbido, aparelho, audiograma" ao lado dos filtros | A busca procura no título, no resumo e no texto, em português (com radicais: "zumbidos" acha "zumbido"), sem diferença de acento ou de maiúscula ("audicao" acha "audição"); combina com a categoria escolhida; ordena pelos mais relevantes; fica no endereço (`?q=`) e funciona sem JavaScript. Para não diferenciar acento, uma migration nova refaz a coluna `search` com `unaccent` | "Busca em português testada" é o aceite do plano (E11-02); muita gente digita sem acento no celular | y (AD-036) |
| Q48 · Botões ao lado do artigo. A captura desenha dois botões redondos, um balão de conversa e um elo | Balão: "Compartilhar no WhatsApp", que abre o WhatsApp com o título e o endereço do artigo. Elo: "Copiar link", que copia o endereço e mostra "Link copiado". No celular os dois ficam logo abaixo do cabeçalho do artigo. Alternativa: tirar os dois botões | O WhatsApp é o canal da clínica e de quem lê; os dois botões estão na captura | y (AD-036) |
| Q49 · Modelos citados (E11-05). O PRD pede que artigos citem modelos Beltone com link; a captura não desenha onde | Um bloco "Aparelhos citados neste artigo" depois do texto e antes das fontes, com o nome de cada modelo ligado ao artigo (`post_models`) e link para a página dele; modelo inativo não aparece; sem modelo ativo, o bloco não aparece | Não interrompe a leitura e não leva a um 404 | y (AD-036) |
| Q50 · Artigos de exemplo no seed local. Sem artigos, o blog local fica vazio e as telas não podem ser comparadas com as capturas | O seed local ganha os 7 artigos das capturas, publicados, com título, resumo, categoria e tempo de leitura das capturas e o texto entre colchetes como na captura do artigo ("[Texto do artigo.]"); o artigo da captura "Exames" vai para "Perda auditiva", que é uma categoria real (AD-014). O seed só roda no ambiente local; o E14 troca pelos artigos reais | Regra de Q25 (AD-024): nada pendente é inventado, e o marcador barra o lançamento | y (AD-036) |
| Q51 · As capturas do blog e do artigo não desenham o WhatsApp flutuante; RF-01 (Must) o pede em todas as páginas | Manter o botão flutuante nas duas, com a mensagem padrão | Mesma decisão da vitrine (Q32, AD-027) e da landing (Q24, AD-024) | y (AD-036) |
| Leitura dos dados | Só artigos com `status = published` e `published_at` até o instante da requisição; o filtro roda no banco (RLS) e de novo no código; as páginas leem o banco na requisição | Rascunho e agendado nunca aparecem (aceite de E11-01); ler na requisição faz o agendado aparecer na hora marcada sem revalidação | y (padrão técnico) |
| Endereços da listagem | `?categoria=<slug>`, `?q=<texto>` e `?pagina=<n>` (ROUTES.md); categoria desconhecida mostra todas; página que não é número inteiro positivo vira a 1; página além da última responde 404; busca vazia ou só com espaços é ignorada; a busca usa no máximo 100 caracteres | Mesmo padrão dos filtros da vitrine; o 404 evita páginas vazias indexadas | y (padrão técnico) |
| Ordem dos chips de categoria | "Todos" e as categorias em `sort_order`, cada uma com link para `/blog?categoria=<slug>`; o chip atual fica marcado; ao trocar de categoria a busca é mantida e a página volta para a 1 | AD-014: 6 categorias | y (padrão técnico) |
| Relacionados ("Continue lendo") | Até 3 outros artigos publicados: primeiro os da mesma categoria, depois os mais recentes, nunca o próprio; sem outro artigo, a seção não aparece | Aceite de E11-04: mesma categoria primeiro | y (padrão técnico) |
| Autora e data | Nome do campo `author_name` com "Fonoaudióloga"; foto como marcador "[Foto Luciana Delmondes]" até o ensaio chegar; data de publicação por extenso no fuso de Campo Grande ("15 de dezembro de 2026"); tempo de leitura do campo `reading_minutes` ou, sem ele, o texto dividido por 200 palavras por minuto, no mínimo 1 | O número do CRFa só via flag (AD-006); o fuso segue AD-004 | y (padrão técnico) |
| Texto do artigo | `content_html` exibido depois de passar de novo por uma lista de tags e atributos permitidos (títulos, parágrafos, listas, links, ênfase, citações, figuras e imagens com texto alternativo); `script`, `style`, `iframe` e atributos `on*` saem | Defesa em profundidade: o E10 já limpa ao gravar | y (padrão técnico) |
| Fontes | `sources` é uma lista; cada item é um texto ou `{ "text", "url" }`; com URL, o texto vira link que abre na mesma aba; lista vazia esconde o bloco "Fontes" | O formato não estava definido no DATA-MODEL; o E10 grava nesse formato | y (padrão técnico) |
| Barra de leitura | Uma barra fina no topo da janela que acompanha quanto do texto do artigo já passou; decorativa (`aria-hidden`); com movimento reduzido, muda sem transição; sem JavaScript, não aparece | BL-07; não atrapalha leitor de tela | y (padrão técnico) |
| Chamada no fim do artigo | O bloco "Antes de tratar, entender." com "Agende uma avaliação e saia sabendo o que acontece." e o botão "Agendar avaliação" para `/agendar?tipo=avaliacao-auditiva` | Textos da captura; o link segue as chamadas das páginas (12 no código) | y (padrão técnico) |
| Título e descrição da página do artigo | `seo_title` e `seo_description` quando existem; senão "<título> | Plenitude Centro Auditivo" e o resumo; endereço canônico `/blog/<slug>` | BL-03; o resto da metadata fica no E13 | y (padrão técnico) |
| Schema BlogPosting | JSON-LD com `headline`, `description`, `datePublished`, `dateModified`, `author` (Person: Luciana Delmondes, Fonoaudióloga), `publisher` (Plenitude Centro Auditivo), `mainEntityOfPage`, `articleSection` (categoria), `inLanguage` pt-BR e `image` só quando houver capa; o teste confere as propriedades que o Google pede para Article; a conferência no Teste de pesquisa aprimorada fica para o E14 | BL-08, RT-06; o teste não depende de serviço externo | y (padrão técnico) |
| Estados sem captura: banco fora, blog vazio, busca sem resultado | Banco fora: "Não conseguimos carregar os artigos agora." com "Agende sua avaliação auditiva" e "Falar no WhatsApp", resposta 200. Blog vazio: "Ainda não há artigos publicados." Busca ou categoria sem resultado: "Nenhum artigo encontrado." com o link "Ver todos os artigos" para `/blog`. Textos para a Luciana revisar | Mesmo padrão da vitrine; voz institucional (regra de Q25) | y (regra de Q25) |
| Larguras sem captura (celular) | Tudo funciona de 320 a 1440 px; no celular a grade vira uma coluna e o destaque empilha a arte sobre o texto | Só há capturas de desktop | y (padrão técnico) |

**Open questions:** none - Q45 a Q51 respondidas em 2026-12-15 ("Aceitar as 7"), registradas em AD-036.

---

## User Stories

### P1: Leitura dos artigos publicados ⭐ MVP

**User Story**: Como visitante, quero ver só os artigos que a clínica publicou, para nunca ler um rascunho.

**Why P1**: Todas as páginas do blog leem por aqui (E11-01, BL-06).

**Acceptance Criteria**:

1. WHILE a visitor is anonymous the database SHALL return only posts with status `published` and `published_at` at or before now.
2. The blog reader SHALL drop any post whose status is not `published` or whose `published_at` is empty or later than now, even when the database returns it.
3. The blog reader SHALL return the published posts ordered by `published_at`, newest first.
4. The seed SHALL create, for the local environment, the 7 posts of `captures/blog.png` as published, with title, excerpt, category and reading time of the capture and the body as markers in brackets.

**Independent Test**: `supabase test db` e os testes do leitor com linhas de rascunho, agendado e data futura que devem ser descartadas.

---

### P1: Listagem do blog ⭐ MVP

**User Story**: Como quem quer entender a própria audição, quero ver os artigos da clínica e escolher um assunto.

**Why P1**: Destino do menu "Blog" e de "Ver todos os artigos" (BL-06).

**Acceptance Criteria**:

1. WHEN a visitor opens `/blog` in a 1440 px window THEN the system SHALL show the page in `.specs/features/e11-blog-publico/captures/blog.png`.
2. WHILE no category and no search is chosen, on page 1, the system SHALL show the newest published post as "Destaque", with category, reading time, title, excerpt and the link "Ler artigo" to its page.
3. The grid SHALL show 6 published posts per page, newest first, never repeating the post shown as "Destaque".
4. Each card SHALL show the cover, the category and reading time, the title and the excerpt, and link to `/blog/<slug>`.
5. WHERE a post has `cover_title` its card cover SHALL show it; WHERE it has none the cover SHALL show the title.
6. WHERE a post has a cover image its card SHALL show that image with its alternative text in place of the typographic cover.
7. The page SHALL show the chips "Todos" and one per category in `sort_order`.
8. WHEN a visitor uses a category chip THEN the system SHALL show only the published posts of that category, mark that chip as current and keep the search text.
9. WHEN a visitor uses "Todos" THEN the system SHALL show the published posts of every category.
10. WHILE there are more than 6 posts to show the system SHALL show one numbered link per page, mark the current one, and keep the category and the search in each link.
11. IF `pagina` is beyond the last page THEN the system SHALL answer 404.
12. IF `pagina` is not a positive integer or `categoria` names no category THEN the system SHALL show page 1 of every category.
13. IF the category or the search matches no post THEN the system SHALL show "Nenhum artigo encontrado." and a link "Ver todos os artigos" to `/blog`.
14. IF no post is published THEN the system SHALL show "Ainda não há artigos publicados."
15. IF the posts cannot be read THEN the system SHALL show "Não conseguimos carregar os artigos agora." with the buttons "Agende sua avaliação auditiva" and "Falar no WhatsApp", and answer 200.
16. The category chips and the pages SHALL work without JavaScript.

**Independent Test**: abrir `/blog` a 1440 px com o seed, usar cada chip e cada página e comparar com a captura.

---

### P1: Busca em português ⭐ MVP

**User Story**: Como quem procura um assunto, quero digitar uma palavra e achar o artigo, mesmo sem acento.

**Why P1**: Aceite do plano: "busca em português testada" (E11-02).

**Acceptance Criteria**:

1. The page SHALL show the search field with the placeholder "Buscar: zumbido, aparelho, audiograma" and the accessible name "Buscar artigos".
2. WHEN a visitor sends a search THEN the system SHALL show only the published posts whose title, excerpt or text contain the words searched, in the address `?q=`.
3. WHEN the search differs from the text only by accents or case THEN the system SHALL find the post ("audicao" finds "audição", "ZUMBIDO" finds "zumbido").
4. WHEN the search uses another inflection of a word THEN the system SHALL find the post ("zumbidos" finds "zumbido").
5. WHILE a search is active the system SHALL order the posts by relevance, with a title match before a match only in the text.
6. WHILE a category is chosen the search SHALL return only posts of that category.
7. IF the search is empty or only spaces THEN the system SHALL ignore it and show the listing.
8. The search SHALL use at most the first 100 characters typed and SHALL treat any punctuation as plain text, never as an error.
9. The search SHALL never return a draft, a scheduled post or a post with a future date.
10. The search SHALL work without JavaScript.

**Independent Test**: testes do banco e da página com buscas com acento, sem acento, no plural, com categoria e com texto que só um rascunho contém.

---

### P1: Página do artigo ⭐ MVP

**User Story**: Como leitor, quero ler o artigo com a autora, as fontes e um caminho para a avaliação.

**Why P1**: BL-07; o artigo é a porta de entrada da busca orgânica.

**Acceptance Criteria**:

1. WHEN a visitor opens the page of a published post in a 1440 px window THEN the system SHALL show the page in `.specs/features/e11-blog-publico/captures/artigo.png`.
2. IF the slug belongs to no published post with `published_at` at or before now THEN the system SHALL answer 404.
3. The page SHALL show the breadcrumb "Blog / <categoria>", with "Blog" linking to `/blog` and the category linking to `/blog?categoria=<slug>`.
4. The page SHALL show the title, the excerpt, the author's name with "Fonoaudióloga", the publication date written out in the Campo Grande time zone and the reading time as "<n> min de leitura".
5. IF the post has no `reading_minutes` THEN the system SHALL show the words of the text divided by 200, rounded up, and at least 1.
6. The page SHALL show the text of the post with `script`, `style`, `iframe`, event attributes and links with `javascript:` removed.
7. The page SHALL show, after the text, the block "Antes de tratar, entender." with "Agende uma avaliação e saia sabendo o que acontece." and the button "Agendar avaliação" to `/agendar?tipo=avaliacao-auditiva`.
8. WHERE the post has sources the page SHALL show them under "Fontes", each with a link when it has a URL; WHERE it has none the block SHALL not render.
9. WHILE a visitor scrolls the text the reading bar SHALL fill in proportion to how much of the text has passed, from empty at the start of the text to full at its end.
10. WHILE the visitor prefers reduced motion the reading bar SHALL change with no transition.
11. WHEN a visitor uses "Compartilhar no WhatsApp" THEN the system SHALL open `wa.me` with the title and the address of the post.
12. WHEN a visitor uses "Copiar link" THEN the system SHALL copy the address of the post and announce "Link copiado".
13. The page title and description SHALL be `seo_title` and `seo_description` when present, else "<título> | Plenitude Centro Auditivo" and the excerpt, with the canonical address `/blog/<slug>`.
14. IF the post cannot be read because the database failed THEN the system SHALL show "Não conseguimos carregar este artigo agora." with the links "Ver todos os artigos" and "Falar no WhatsApp", and answer 200.

**Independent Test**: abrir um artigo do seed a 1440 px, comparar com a captura, usar os dois botões e conferir o 404 de um rascunho.

---

### P2: Continue lendo

**User Story**: Como leitor, quero ver outros artigos do mesmo assunto ao terminar.

**Why P2**: E11-04, Should.

**Acceptance Criteria**:

1. The section "Continue lendo" SHALL show up to 3 other published posts, those of the same category first, then the newest, never the post of the page.
2. Each related card SHALL show category and title and link to `/blog/<slug>`.
3. IF no other post is published THEN the section SHALL not render.

**Independent Test**: com o seed, abrir um artigo de categoria com e sem outros artigos e conferir a ordem.

---

### P2: Aparelhos citados

**User Story**: Como leitor de um artigo que fala de um modelo, quero ir direto à página dele.

**Why P2**: E11-05, Should; ajuste do PRD no módulo Blog.

**Acceptance Criteria**:

1. WHERE the post is linked to active models (`post_models`) the page SHALL show "Aparelhos citados neste artigo" with each model's name linking to `/aparelhos-auditivos/<slug>`.
2. The page SHALL never link to an inactive model.
3. IF the post has no linked active model THEN the block SHALL not render.

**Independent Test**: ligar um artigo a um modelo ativo e a um inativo e conferir os links.

---

### P1: Schema BlogPosting ⭐ MVP

**User Story**: Como clínica, quero que o Google entenda cada artigo, a autora e a data.

**Why P1**: BL-08, RT-06 (Must).

**Acceptance Criteria**:

1. The page of each post SHALL contain one JSON-LD `BlogPosting` with `headline`, `description`, `datePublished`, `dateModified`, `author` (Person "Luciana Delmondes", `jobTitle` "Fonoaudióloga"), `publisher` (Organization "Plenitude Centro Auditivo"), `mainEntityOfPage` (the canonical address), `articleSection` and `inLanguage` "pt-BR".
2. WHERE the post has a cover image the JSON-LD SHALL contain `image` with its absolute address; WHERE it has none the JSON-LD SHALL have no `image`.
3. The JSON-LD SHALL be valid JSON with every value escaped, so that a title with `</script>` does not close the tag.
4. The `headline` SHALL have at most 110 characters.

**Independent Test**: ler o JSON-LD da página de um artigo e conferir as propriedades.

---

### P1: Conformidade das páginas do épico ⭐ MVP

**User Story**: Como clínica, quero que nenhuma página do blog fira o Código de Ética.

**Why P1**: CFFa é inegociável (CLAUDE.md).

**Acceptance Criteria**:

1. No page of this epic SHALL contain a term of `forbidden-terms.ts` or "Dra." in its template text.
2. Every page of this epic SHALL show the identification line in its footer.
3. Every page of this epic SHALL show the floating WhatsApp button with the default message.
4. WHILE the viewport is 320 px wide, with the font at 100% or at 112.5%, no page of this epic SHALL scroll horizontally.
5. Every page of this epic SHALL pass axe with no serious or critical violation.
6. The menu link "Blog" SHALL be marked as the current page on `/blog` and on every article.

**Independent Test**: a varredura e2e de `/blog`, de uma busca, de uma categoria e de um artigo.

---

## Edge Cases

- IF a post has no category THEN its card and its page SHALL show no category and the breadcrumb SHALL show only "Blog".
- IF a post has no excerpt THEN its card SHALL show no excerpt line and the page description SHALL use the first 155 characters of the text.
- IF a title is longer than the cover can hold THEN the cover SHALL wrap the text without cutting it.
- WHEN the root font is at 112.5% THEN no section SHALL overlap or cut its text.
- IF JavaScript is disabled THEN the filters, the search, the pages and "Compartilhar no WhatsApp" SHALL keep working, and the reading bar and "Copiar link" SHALL not render.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| BP-01 | P1: Leitura dos artigos publicados (BL-06, E11-01) | Fases 1 e 6 | Verified |
| BP-02 | P1: Listagem do blog (BL-06, E11-02) | Fases 1, 4 e 6 | Verified |
| BP-03 | P1: Busca em português (BL-06, E11-02) | Fases 1 e 6 | Verified |
| BP-04 | P1: Página do artigo (BL-07, E11-03) | Fases 2, 4, 5 e 6 | Verified |
| BP-05 | P2: Continue lendo (BL-07, E11-04) | Fases 2, 5 e 6 | Verified |
| BP-06 | P2: Aparelhos citados (PRD, E11-05) | Fases 2, 5 e 6 | Verified |
| BP-07 | P1: Schema BlogPosting (BL-08, RT-06, E11-06) | Fases 2 e 6 | Verified |
| BP-08 | P1: Conformidade das páginas do épico (CFFa) | Fase 6 | Verified |

**Coverage:** 8 total, 8 mapped to tasks (T1 a T32), 0 unmapped; verificados em 2026-12-16 (Verifier e telas, rodada 2).

---

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| Logo como imagem | Logotipo textual até a logo oficial chegar | y - AD-019 |
| Títulos em caixa mista (versalete), inclusive os intertítulos do artigo | Títulos em maiúsculas cheias | y - AD-020 |
| Header sem controle de fonte | Botão "A+" no Header | y - AD-018 |
| Rodapé compacto (logo e uma linha) | Rodapé completo, com as mesmas informações no celular | y - AD-024, AD-025 |
| 5 chips de categoria | 6 chips: as 5 da tela mais "Tecnologia em aparelhos auditivos" | y - AD-014 |
| Blog e artigo sem o botão flutuante do WhatsApp | Botão flutuante em ambos, com a mensagem padrão (RF-01) | y - AD-036 |

## Sources

- `docs/PRD.md` - módulo Blog (BL-06 a BL-08), categorias, artigos citando modelos, RT-06, conformidade CFFa
- `docs/plan/PLAN.md` - E11-01 a E11-06 e os aceites
- `docs/plan/ROUTES.md` - `/blog?categoria=&q=&pagina=` e `/blog/[slug]`
- `docs/plan/DATA-MODEL.md` e `supabase/migrations/0009_blog.sql` - `posts`, `categories`, `post_models`, a coluna `search` e a RLS
- ![blog](captures/blog.png) - binding - `/blog` em 1440 px
- ![artigo](captures/artigo.png) - binding - página do artigo em 1440 px

---

## Success Criteria

- [ ] Um visitante vai da Home a um artigo e do artigo ao agendamento sem passar por um 404.
- [ ] Nenhum rascunho ou artigo agendado aparece em lista, busca, relacionados ou página.
- [ ] Zero ocorrência de termo proibido nas páginas do épico.
