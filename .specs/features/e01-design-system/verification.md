# E1 Design system verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at d493be1
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `tests/design/tokens.test.ts` `tokens > theme defines exactly the seven brand colors` | sim - compara os 7 hex do `@theme`, exige `--color-*: initial` e compila o Tailwind para provar que a paleta padrão sumiu |
| C2 | `src/app/fonts.test.ts` `fonts > loads only the listed weights` | não - compara `fonts.ts` com a lista de `design.md`, não com o que os componentes usam; Cormorant 500 é carregada e nenhum componente a usa; corrigido em 5de0af4: CardQueixa usa Cormorant 500 |
| C3 | `e2e/rendered.spec.ts` `rendered > headings use Cinzel uppercase weight 400` | sim - h1 a h6 em 2 páginas e 2 larguras; minha varredura de todo texto em Cinzel (logo, menu, `dd`) também deu caixa alta e 400 |
| C4 | `e2e/rendered.spec.ts` `rendered > body text is at least 18px` | sim - todo texto visível em Cormorant medido, e exige que exista texto de leitura |
| C5 | `e2e/rendered.spec.ts` `rendered > no ouro text on a light surface` | parcial - varre só o que as 2 páginas põem em superfície clara; o critério pede um teste de lint que falhe para qualquer componente; corrigido em 3e96fc2: C55 é o teste estático |
| C6 | `src/components/ui/assinatura.test.tsx` `assinatura > renders Italianno with data-assinatura` | sim |
| C7 | `e2e/rendered.spec.ts` `rendered > assinatura appears at most once per page` | sim - conta `[data-assinatura]` e proíbe Italianno fora dela |
| C8 | `captures/home-desktop.running.png` | judged in screens.md |
| C9 | `captures/home-mobile.running.png` | judged in screens.md |
| C10 | `src/components/ui/button.test.tsx` `button > renders primary outline and link variants` | não - só lê `data-variant`, que o próprio prop escreve; não verifica preenchimento ouro nem contorno; e afirma que o primary não tem seta, contra a captura; corrigido em 8335965: o teste confere as classes |
| C11 | `e2e/rendered.spec.ts` `rendered > every button and link is at least 44px` | sim |
| C12 | `e2e/rendered.spec.ts` `rendered > focus ring is visible with 3 to 1 contrast` | não - o laço para no primeiro rótulo repetido: em 1440 px mede 15 de 30 elementos focáveis, em 390 px 9 de 24; Footer e WhatsApp nunca são medidos; corrigido em f4960f4: o laço identifica pela referência e exige todos os focáveis |
| C13 | `src/components/site/header.test.tsx` `header > lists the menu in the capture order` | sim |
| C14 | `src/components/site/mobile-menu.test.tsx` `mobile menu > traps focus and closes on Escape` | sim - Tab e Shift+Tab nas duas pontas, Esc fecha e devolve o foco |
| C15 | `src/components/site/footer.test.tsx` `footer > shows the CFFa identification line` | sim - string exata |
| C16 | `src/components/site/footer.test.tsx` `footer > appends the CRFa only when show_crfa is on` | sim - desligado, ligado e ligado sem número |
| C17 | `src/components/site/footer.test.tsx` `footer > appends Especialista em Audiologia only when the flag is on` | sim |
| C18 | `src/components/site/footer.test.tsx` `footer > renders the Beltone block apart from the logo` | sim |
| C19 | `e2e/rendered.spec.ts` `rendered > no page contains Dra` | sim - nos casos com "Dra"; "Drª" passa (ver achados); corrigido em 0529e3c: usa `findForbiddenTerms` |
| C20 | `src/components/site/whatsapp-button.test.tsx` `whatsapp button > opens wa.me with the page message` | sim - origem, caminho e `text` decodificado |
| C21 | `src/components/site/whatsapp-button.test.tsx` `whatsapp button > tracks whatsapp_click with the path` | sim - nada antes do clique, evento e caminho depois |
| C22 | `src/components/site/audiograma.test.tsx` `audiograma > renders the seven frequencies and the caption` | sim |
| C23 | `src/components/site/audiograma.test.tsx` `audiograma > exposes a text description` | sim |
| C24 | `src/components/site/card-modelo.test.tsx` `card modelo > props have no price field` | sim - os `expectTypeOf` e o `@ts-expect-error` não rodam no vitest; quem segura é o `pnpm typecheck` do Build (o tsconfig inclui os testes) |
| C25 | `src/components/site/card-modelo.test.tsx` `card modelo > links to the model page` | sim |
| C26 | `src/components/site/selo-beltone.test.tsx` `selo beltone > renders the placeholder while the artwork is missing` | sim |
| C27 | `src/components/site/faixa-queixas.test.tsx` `faixa de queixas > shows the six complaints` | sim - as seis, em ordem, e a cópia fora da árvore de acessibilidade |
| C28 | `e2e/rendered.spec.ts` `rendered > faixa pauses on hover and focus` | sim - `playState` real, com mouse e com Tab |
| C29 | `e2e/rendered.spec.ts` `rendered > reduced motion runs no animation` | sim - `getAnimations()` vazio e nenhuma duração de transição acima de 0 |
| C30 | `tests/design/motion.test.ts` `motion > reveal styles only inside the supports block` | sim |
| C31 | `e2e/rendered.spec.ts` `rendered > reveal uses the view timeline` | sim - `view()` computado e opacidade antes e depois de rolar |
| C32 | `tests/design/motion.test.ts` `motion > defines the four keyframes` | sim |
| C33 | `src/components/site/font-size-toggle.test.tsx` `font size toggle > sets 112.5 percent` | sim - aplica a regra real do `globals.css` |
| C34 | `src/components/site/font-size-toggle.test.tsx` `font size toggle > returns to 100 percent` | sim |
| C35 | `e2e/rendered.spec.ts` `rendered > font scale is applied before first paint after reload` | sim - mede no primeiro `requestAnimationFrame`, nos dois sentidos |
| C36 | `src/lib/compliance/forbidden-terms.test.ts` `forbidden terms > finds every listed term` | sim nos casos do teste; a posição quebra depois de um emoji (ver achados); corrigido em 0529e3c |
| C37 | `src/lib/compliance/forbidden-terms.test.ts` `forbidden terms > ignores case and accents` | sim nos casos do teste; "Drª" não é achado (ver achados); corrigido em 0529e3c |
| C38 | `src/lib/compliance/forbidden-terms.test.ts` `forbidden terms > skips allowed phrases` | sim |
| C39 | `src/lib/compliance/forbidden-terms.test.ts` `forbidden terms > returns empty for clean text` | sim |
| C40 | `src/lib/settings.test.ts` `settings > falls back to site content when the database fails` | sim na camada lib; nenhum componente ou página chama `getPublicSettings` (ver achados); corrigido em 8a5d862: o Footer lê settings (C48) |
| C41 | `e2e/rendered.spec.ts` `rendered > header and whatsapp work without javascript` | sim |
| C42 | `e2e/rendered.spec.ts` `rendered > no horizontal overflow at 320px` | sim com a fonte em 100%; com "A+" a página estoura (ver achados); coberto com A+ em C46 |
| C43 | `e2e/rendered.spec.ts` `rendered > audiograma points are filled with the raised surface` | autor da correção, sem segundo Verifier: o `fill` computado dos 6 pontos é o fundo do painel (superfície elevada), não preto |
| C44 | `src/lib/compliance/forbidden-terms.test.ts` `forbidden terms > keeps positions after an emoji` | autor da correção, sem segundo Verifier: índice e trecho exatos depois de um emoji |
| C45 | `src/lib/compliance/forbidden-terms.test.ts` `forbidden terms > finds Dra with the ordinal indicator` | autor da correção, sem segundo Verifier: "Drª" vira "Dra."; "Drº", "drama" e "Sandra" não |
| C46 | `e2e/rendered.spec.ts` `rendered > no horizontal overflow at 320px with the larger font` | autor da correção, sem segundo Verifier: liga A+ pelo `localStorage`, confere raiz em 18 px e `scrollWidth` ≤ largura nas 2 páginas |
| C47 | `src/components/site/footer.test.tsx` `footer > shows the teleconsulta line` | autor da correção, sem segundo Verifier: texto exato |
| C48 | `src/components/site/site-footer.test.tsx` `site footer > renders the settings it reads` | autor da correção, sem segundo Verifier: WhatsApp e CRFa vindos do fetcher aparecem; outro teste cobre o fallback |
| C49 | `src/components/ui/button.test.tsx` `button > shows the arrow on primary and outline when asked` | autor da correção, sem segundo Verifier: seta só com `arrow` no primary e no outline; sempre no link |
| C50 | `e2e/rendered.spec.ts` `rendered > destaque is a filled ouro pill` | autor da correção, sem segundo Verifier: fundo ouro, texto grafite e raio de pílula computados |
| C51 | `e2e/rendered.spec.ts` `rendered > footer follows the capture on desktop and mobile` | autor da correção, sem segundo Verifier: lista exata do texto visível do rodapé a 1440 e a 390 px |
| C52 | `src/components/site/card-queixa.test.tsx` `card queixa > renders number and sentence in both tones` | autor da correção, sem segundo Verifier: número, frase, tom e link opcional |
| C53 | `e2e/rendered.spec.ts` `rendered > card queixa keeps the number on the sentence line on mobile` | autor da correção, sem segundo Verifier: a 390 px o número fica na linha da frase; a 1440 px, acima |
| C54 | `src/components/site/card-servico.test.tsx` `card servico > renders the full featured and compact forms` | autor da correção, sem segundo Verifier: pílula, número, título, texto e convite no destaque; forma comum e compacta |
| C55 | `tests/design/accent.test.ts` `accent > no component sets the ouro text colour directly` | autor da correção, sem segundo Verifier: varre `src/components` e `src/app`; um segundo teste prova que o padrão pega as formas barradas |
| C56 | `e2e/rendered.spec.ts` `rendered > hero button reads the short label on one centred line on mobile` | autor da correção, sem segundo Verifier: a 390 px nome exato, uma linha, rótulo e seta centrados; a 1440 px o rótulo inteiro |
| C57 | `e2e/rendered.spec.ts` `rendered > hero arrow shows only from 640px` | autor da correção, sem segundo Verifier: seta oculta a 390 e 639 px, visível a 640 e 1440 px |
| C58 | `e2e/rendered.spec.ts` `rendered > dark card queixa shows its link only from 768px` | autor da correção, sem segundo Verifier: link oculto a 390 e 767 px, visível a 768 e 1440 px; o cartão segue visível |
| C59 | `e2e/rendered.spec.ts` `rendered > featured card servico shows the short text on mobile` | autor da correção, sem segundo Verifier: textos visíveis exatos a 390 e a 1440 px |
| C60 | `e2e/rendered.spec.ts` `rendered > audiograma draws the points only from 768px` | autor da correção, sem segundo Verifier: 0 pontos a 390 e 767 px, 6 a 768 px; a curva sempre desenhada |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| `findForbiddenTerms` devolve posição e trecho errados depois de qualquer caractere fora do BMP (emoji) | Exemplo próprio em d493be1: `findForbiddenTerms("👂 grátis")` devolve `index: 4, match: "rátis"` (esperado 3, "grátis"). Em `normalize`, `for (const unit of plain)` percorre pontos de código e grava uma origem só, mas `normalized` cresce duas unidades | percorrer `plain` por unidade de código (`for (let k = 0; k < plain.length; k++)`) ao montar `origin`; somar em C36 um caso com emoji antes do termo | 0529e3c, C44 |
| "Drª" (indicador ordinal) escapa da lista e da varredura de "Dra." | Exemplo próprio: `findForbiddenTerms("Drª Luciana")` devolve `[]`; NFD não decompõe "ª". C19 usa `/\bDra\b/i`, que também não pega "Drª" | normalizar com NFKD (ou mapear "ª"/"º") antes do casamento; somar "Drª" aos casos de C37 e ao regex de C19 | 0529e3c, C45 e C19 |
| Com "A+" ligado, a 320 px a página estoura na horizontal | Exemplo próprio: `/design-system` a 320 px com `data-font-scale="lg"` dá `scrollWidth` 336 contra `clientWidth` 320; estouram o `Card` escuro e os `CardModelo` (right = 336). Sem "A+" dá 320. C42 só mede a 100% | deixar os cartões encolherem (padding em função da largura, `min-w-0`, quebra de palavra nos títulos); repetir C42 com a escala 112,5% | 5de0af4 (os cartões novos encolhem) e f4960f4, C46 |
| C12 mede só metade dos elementos focáveis | `e2e/rendered.spec.ts:186` sai do laço no primeiro `id` repetido, e o `id` é tag + 30 caracteres de texto: os 3 `CardModelo` começam com "[Foto oficial Beltone: Beltone", então o laço para no segundo cartão (15 de 30 em 1440 px, 9 de 24 em 390 px). Footer, logo do Footer, privacidade e WhatsApp flutuante nunca são medidos; `seen.size > 5` passa mesmo assim. A página não tem nenhum focável em superfície clara, então o anel bronze nunca é medido | identificar o elemento (índice ou referência) e parar ao voltar ao primeiro; pôr na página um botão e um link em `Section surface="light"` | f4960f4, C12 (identifica pela referência, exige todos os focáveis, rodapé e superfície clara) |
| C10 não prova o visual das variantes | `button.test.tsx` só confere `data-variant`, que vem do próprio prop; trocar as classes de `primary` e `outline` não faz o teste falhar | conferir `bg-ouro` no primary, a borda no outline e a seta no link (classe ou estilo computado) | 8335965, C10 e C49 |
| O Button primary não pode ter seta, e a captura desenha uma | `home-desktop.png`, herói: "AGENDE SUA AVALIAÇÃO AUDITIVA →" é o primary com seta; `button.tsx` só põe a seta no `link`, e C10 afirma `primary.querySelector('[aria-hidden="true"]')` nulo. Não está em `## Differences from the source` | permitir a seta no primary (prop) como na captura, ou registrar a diferença para confirmação | 8335965, C49 |
| Os pontos do Audiograma saem pretos; a captura os desenha vazados e claros | `audiograma.tsx` usa `fill="var(--surface-raised)"`, variável que não existe (o token é `--color-surface-raised`); no navegador, `getComputedStyle(circle).fill` = `rgb(0, 0, 0)` nos 6 pontos. `home-desktop.png` mostra círculos claros com contorno bronze. Nenhum check cobre | usar `var(--color-surface-raised)`; afirmar a cor de preenchimento dos pontos num teste | 7cbfb7b, C43 |
| Footer diverge das capturas sem estar em `## Differences from the source`, e a linha de teleconsulta não existe | Spec, suposição Q12 confirmada: "Teleconsulta para todo o MS" no rodapé; `footer.tsx` não a renderiza e nenhum check a cobre. `home-desktop.png` mostra Navegação com 4 links (A clínica, Serviços, Blog, Dúvidas) e "Fixo" e o texto Beltone na coluna Redes; o Footer tem 6 links, "Fixo" em Atendimento e uma coluna "Beltone" a mais. `home-mobile.png` desenha um rodapé reduzido (WhatsApp, e-mail, Instagram, identificação), sem o bloco Beltone que DS-02 AC 10 exige | renderizar "Teleconsulta para todo o MS" com critério e check novos; alinhar as colunas à captura ou listar cada diferença para confirmação do usuário | 8a5d862, C47 e C51; bloco Beltone no rodapé móvel registrado em AD-022 |
| O selo "Em destaque" da captura não é construído por nenhum critério | `home-desktop.png`, cartão de destaque: "EM DESTAQUE" é uma pílula preenchida em ouro; na página o cartão `featured` usa `Eyebrow`, texto solto | construir a pílula (variante de `Eyebrow` ou do `Card`) com critério, ou listar a diferença | 8335965, C50 |
| Cormorant 500 é carregada sem uso | `fonts.ts` declara Cormorant `["400", "500"]`; os únicos `font-medium` (`button.tsx`, `font-size-toggle.tsx`, `mobile-menu.tsx`, `page.tsx:170`) estão em `font-ui` (Jost). DS-01 AC 2 pede só os pesos que os componentes usam; C2 compara com `design.md`, não com o uso | tirar 500 da Cormorant (e de `design.md`) ou fazer o teste derivar os pesos do uso | 5de0af4, C52 (CardQueixa usa Cormorant 500, como a captura) |
| C5 não é o teste de lint que o critério pede | DS-01 AC 5: o teste de lint SHALL falhar quando um componente põe ouro como texto sobre off-white. C5 é um e2e que só vê as 2 páginas; `text-ouro` fixo em `footer.tsx` (`ColumnTitle`), `header-nav.tsx`, `mobile-menu.tsx` e `faixa-queixas.tsx` só seria pego se a página os pusesse numa superfície clara. A matriz põe critério de token em unit lendo o CSS | um teste estático sobre `src/components` que recuse `text-ouro` fora de um elemento que fixa a própria superfície escura, ou renderizar cada componente numa `Section surface="light"` na página | 3e96fc2, C55 |
| Nenhum componente lê `settings`; o Footer recebe `SITE` direto | DS-02 AC 7 diz "from `settings`" e o caso de borda 1 fala do Footer; `getPublicSettings` não tem chamador (`grep` em `src`) e `design-system/page.tsx` faz `<Footer settings={SITE} />`. C40 prova a função, não o Footer | ligar o Footer a `getPublicSettings()` (layout ou página) e afirmar num teste que um valor vindo do fetcher aparece no rodapé | 8a5d862, C48 |
