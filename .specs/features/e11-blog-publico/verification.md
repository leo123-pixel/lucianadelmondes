# E11 Blog público verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 0413cf2 (código igual em 9f94ce8; faixa da feature `cb7c522..9f94ce8`)
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `0008_blog.test.sql` `anon reads only published posts whose time has come`; `0023_blog_listagem.test.sql` `list_published_posts returns only published posts whose time has come` | yes - rascunho, agendado com hora passada e publicado com data futura ficam fora, como anon e como admin |
| C2 | `listar.test.ts` `blog listar drops posts not published or with a future date` | yes - rascunho, agendado, futuro com e sem status e data nula entregues pelo repositório e descartados |
| C3 | `listar.test.ts` `blog listar orders the posts newest first`; `0023_blog_listagem.test.sql` `list_published_posts orders by published_at newest first` | yes - entrada embaralhada, ordem exata conferida |
| C4 | `0024_blog_seed.test.sql` `seed creates the seven posts of the capture as published` | yes - título, categoria, minutos e frase da capa dos 7, em ordem |
| C5 | `blog.spec.ts` `blog shows the title the text and the search of the capture` | foto `captures/blog.running.png` fora do meu julgamento (screens.md); o e2e confere título, texto, busca, chips, destaque e 6 cartões |
| C6 | `listar.test.ts` `blog listar shows the newest post as destaque only on page 1 without filter or search`; `blog.spec.ts` `blog shows the newest post as destaque with ler artigo` | yes |
| C7 | `paginacao.test.ts` `blog paginacao plans six posts per page after the destaque`; `blog-dados.spec.ts` `blog dados page 2 shows the next six posts without the destaque` | yes - offsets 0/7/13 e a página 2 real sem o destaque |
| C8 | `card-artigo.test.tsx` `blog card artigo shows cover category minutes title and excerpt and links to the post` | yes |
| C9 | `card-artigo.test.tsx` `blog card artigo shows the cover title or else the title` | yes |
| C10 | `card-artigo.test.tsx` `blog card artigo shows the cover image with its alt in place of the typographic cover` | yes |
| C11 | `chips-categorias.test.tsx` `blog chips shows todos and one chip per category in order` | yes - a ordem de `sort_order` é conferida contra o banco no e2e de C5 |
| C12 | `blog.spec.ts` `blog a category chip shows only its posts marks itself and keeps the search` | yes - o esperado vem da própria função do banco, mas cada meta é conferida como "Perda auditiva" |
| C13 | `blog.spec.ts` `blog todos shows the posts of every category` | yes |
| C14 | `paginacao-blog.test.tsx` `blog paginacao links one page each marks the current and keeps category and search`; `blog-dados.spec.ts` `blog dados page links keep the category and the search` | yes |
| C15 | `blog-dados.spec.ts` `blog dados a page beyond the last answers 404` | yes - status 404 real, com e sem categoria, e a última página 200 |
| C16 | `params.test.ts` `blog params reads a page that is not a positive integer as 1`; `listar.test.ts` `blog listar shows every category for an unknown category` | yes |
| C17 | `estados-blog.test.tsx` `blog estados shows nenhum artigo encontrado with the link to all posts`; `blog.spec.ts` `blog a search with no match shows nenhum artigo encontrado` | yes |
| C18 | `blog-estados.test.tsx` `blog page shows the empty state when no post is published` | yes |
| C19 | `blog-estados.test.tsx` `blog page shows the unavailable state with both exits when the database fails` | no - mensagem e saídas conferidas, o status 200 não |
| C20 | `blog-dados.spec.ts` `blog chips pages and search work without javascript` | yes |
| C21 | `cabecalho-blog.test.tsx` `blog cabecalho shows the search field with its placeholder and accessible name` | yes |
| C22 | `blog-dados.spec.ts` `blog dados search shows only the posts with the words searched` | yes - conjunto exato dos 8 nas duas páginas e duas palavras com AND |
| C23 | `0023_blog_listagem.test.sql` `list_published_posts finds a word without accents`; `blog-dados.spec.ts` `blog dados search ignores accents and case` | yes |
| C24 | `0023_blog_listagem.test.sql` `list_published_posts finds another inflection`; `blog-dados.spec.ts` `blog dados search finds another inflection` | yes |
| C25 | `0023_blog_listagem.test.sql` `list_published_posts ranks a title match before a text match` | yes - o título casado é o mais antigo, então só a relevância o põe antes |
| C26 | `0023_blog_listagem.test.sql` `list_published_posts searches only inside the chosen category`; `blog-dados.spec.ts` `blog dados search stays inside the chosen category` | yes |
| C27 | `params.test.ts` `blog params ignores an empty or blank search` | yes |
| C28 | `params.test.ts` `blog params cuts the search at 100 characters`; `0023_blog_listagem.test.sql` `list_published_posts treats punctuation as plain text`; `list_published_posts uses only the first 100 characters` | no - a prova de pontuação não tenta o hífen; "-zumbido" vira negação (achado 2) |
| C29 | `blog-dados.spec.ts` `blog dados never shows a draft a scheduled or a future post in the list or the search` | yes |
| C30 | `blog-dados.spec.ts` `blog chips pages and search work without javascript` | yes |
| C31 | `artigo.spec.ts` `artigo shows the header the text the call and the sources of the capture` | foto `captures/artigo.running.png` fora do meu julgamento (screens.md); o e2e confere trilha, título, resumo, autoria, texto, figura, chamada e fontes |
| C32 | `artigo.test.ts` `blog artigo returns null for a post not published or with a future date`; `artigo.spec.ts` `artigo answers 404 for a draft a scheduled a future and an unknown slug` | no - só slugs bem formados; um slug com ponto responde 200 (achado 1) |
| C33 | `cabecalho-artigo.test.tsx` `blog cabecalho artigo links blog and the category in the breadcrumb` | yes |
| C34 | `cabecalho-artigo.test.tsx` `blog cabecalho artigo shows title excerpt author fonoaudiologa date and minutes`; `leitura.test.ts` `blog leitura writes the date out in the campo grande time zone` | yes - instante que muda de dia entre UTC e Campo Grande |
| C35 | `leitura.test.ts` `blog leitura counts words over 200 rounded up and at least 1` | yes - 0, 1, 200, 201 e 401 palavras |
| C36 | `html.test.ts` `blog html removes script style iframe event attributes and javascript links` | yes - também testei entidades, tabulação e espaço antes de `javascript:`, svg e noscript: todos limpos |
| C37 | `chamada-artigo.test.tsx` `blog chamada artigo links agendar avaliacao to the evaluation booking` | yes |
| C38 | `fontes-artigo.test.tsx` `blog fontes artigo links a source with url and hides the block without sources`; `fontes.test.ts` `blog fontes keeps only text and http or https links` | yes |
| C39 | `barra-leitura.test.tsx` `blog barra leitura fills in proportion to the text passed` | yes - 0, 0,25, 0,5 e 1 com os limites |
| C40 | `barra-leitura.test.tsx` `blog barra leitura changes with no transition under reduced motion` | yes |
| C41 | `compartilhar-artigo.test.tsx` `blog compartilhar opens wa.me with the title and the address`; `artigo.spec.ts` `artigo shares on whatsapp and copies the link` | yes |
| C42 | `compartilhar-artigo.test.tsx` `blog compartilhar copies the address and announces link copiado` | yes |
| C43 | `artigo.spec.ts` `artigo has the title description and canonical of the post` | yes - com e sem `seo_title`/`seo_description` |
| C44 | `artigo-indisponivel.test.tsx` `blog artigo page shows the unavailable state when the database fails` | no - mensagem e saídas conferidas, o status 200 não |
| C45 | `relacionados.test.ts` `blog relacionados puts the same category first then the newest never the post itself`; `artigo.spec.ts` `artigo continue lendo shows other posts with the same category first` | yes |
| C46 | `continue-lendo.test.tsx` `blog continue lendo shows category and title linking to the post` | yes |
| C47 | `continue-lendo.test.tsx` `blog continue lendo renders nothing without other posts` | yes |
| C48 | `aparelhos-citados.test.tsx` `blog aparelhos citados links each model to its page`; `artigo.spec.ts` `artigo lists only the active models cited with links to their pages` | yes |
| C49 | `artigo.test.ts` `blog artigo keeps only active models` | yes |
| C50 | `aparelhos-citados.test.tsx` `blog aparelhos citados renders nothing without models` | yes |
| C51 | `schema.test.ts` `blog schema builds a blogposting with every property`; `artigo.spec.ts` `artigo has one blogposting json-ld` | yes |
| C52 | `schema.test.ts` `blog schema adds image only with a cover` | yes |
| C53 | `schema.test.ts` `blog schema escapes a title with script so the tag does not close` | yes |
| C54 | `schema.test.ts` `blog schema cuts the headline at 110 characters` | yes - 110 e 111 |
| C55 | `pages.spec.ts` `pages no page contains a forbidden term or Dra` | yes - `/blog`, busca, categoria e artigo entram na varredura |
| C56 | `pages.spec.ts` `pages every page shows the identification line` | yes |
| C57 | `pages.spec.ts` `pages site pages render header footer and whatsapp` | no - confere só o número do `wa.me`, não a mensagem padrão |
| C58 | `pages.spec.ts` `pages no horizontal overflow at 320px at both font scales` | yes |
| C59 | `pages.spec.ts` `pages every page passes axe` | yes - 1440 e 390 px |
| C60 | `blog.spec.ts` `blog marks blog as the current page in the menu`; `artigo.spec.ts` `artigo marks blog as the current page in the menu` | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| 1. Slug inexistente com ponto responde 200 (404 "soft"), contra BP-04 AC 2 | `curl -o /dev/null -w '%{http_code}' localhost:3100/blog/x.y` dá 200 com "Página não encontrada" no corpo; o mesmo em `/blog/robots.txt` e `/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem.html`. `src/proxy.ts` `blogProxy` deixa passar qualquer segmento com `.` (para as figuras de `public/blog`) e o `notFound()` da página sai depois do 200 | Tirar a exceção do ponto: mover as figuras dos artigos para fora de `/blog` (por exemplo `/img/blog/`) ou deixar passar só arquivos que existem; e acrescentar `/blog/x.y` aos slugs do e2e de C32 | 82417aa |
| 2. Hífen e aspas viram operadores da busca, contra BP-03 AC 8 ("pontuação como texto") | `localhost:3100/blog?q=-zumbido` lista os 5 artigos que NÃO têm "zumbido"; `?q=zumbido -ouvido` dá "Nenhum artigo encontrado."; `?q=zumbido or audiograma` vira OU. `0024_blog_listagem.sql` usa `websearch_to_tsquery`, e a prova de C28 não tenta o hífen | Usar `plainto_tsquery('public.pt_unaccent', left(p_query, 100))` (sem operadores) ou trocar `-` e `"` por espaço antes; acrescentar ao pgTAP de C28 que "-zumbido" acha os artigos com "zumbido" | 82417aa |
| 3. Alvo menor que 44 px na trilha do artigo, contra CLAUDE.md (alvos ≥ 44 px) | Na página do artigo, a 1440 e a 390 px, o link "Blog" da trilha mede 40 × 44 px (medido com Playwright em `main a`). `breadcrumb.tsx` não dá largura mínima aos links, e "Blog" é o primeiro nível curto que a trilha recebe | `min-w-11` (ou `px`) nos links de `Breadcrumb`; conferir a largura no e2e do artigo | 82417aa |
| 4. C57 não segura a mensagem padrão do WhatsApp flutuante | `e2e/pages.spec.ts` confere só `href` com `/^https:\/\/wa\.me\/5567991272015\?text=/`; qualquer mensagem passa. Hoje a mensagem está certa (`DEFAULT_WHATSAPP_MESSAGE`) | Conferir `searchParams.get("text")` igual a `DEFAULT_WHATSAPP_MESSAGE` no botão flutuante das páginas do épico | 82417aa |
| 5. C19 e C44 não provam o status 200 com o banco fora | `blog-estados.test.tsx` e `artigo-indisponivel.test.tsx` renderizam a página e conferem texto e links, sem status. O 200 depende do proxy devolver `desconhecido`, que `existe.test.ts` cobre (`answers desconhecido when the database fails, so the page decides`) mas nenhum dos dois checks cita | Citar `existe.test.ts` `answers desconhecido when the database fails, so the page decides` como segunda prova de C19 e C44, ou testar que `proxy` devolve `NextResponse.next()` com o repositório falhando | 82417aa |
