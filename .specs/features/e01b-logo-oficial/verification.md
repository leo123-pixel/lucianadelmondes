# E1b Logo oficial verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at e801d64 (HEAD 7faea78 só muda docs)
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `src/components/site/logo.test.tsx` `shows the official logo image with its alt text and no text logotype` | yes - src, alt, 946 × 345 e `textContent` vazio no `[data-logo]` |
| C1 | `e2e/logo.spec.ts` `appears in the header the footer and the landing with no text logotype` | yes - src e `toHaveText("")` no cabeçalho e no rodapé de `/` e `/blog` e no topo da landing |
| C2 | `e2e/logo.spec.ts` `is 56 px tall in the header and the landing from 1024 px` | yes - 1024 e 1440 px, `/`, `/blog` e landing, `toBeCloseTo(56, 0)` com a imagem carregada (`naturalWidth` 946) |
| C3 | `e2e/logo.spec.ts` `is 44 px tall in the header and the landing below 1024 px` | yes - 390 e 1023 px, mesmas páginas, `toBeCloseTo(44, 0)` |
| C4 | `src/components/site/footer.test.tsx` `shows the footer variant of the logo` | yes - variante `rodape` e classe `h-[72px]` no rodapé real |
| C4 | `e2e/logo.spec.ts` `is 72 px tall in the footer` | yes no valor, mas instável: falha por "Element is not attached to the DOM" (achado F1) |
| C5 | `e2e/logo.spec.ts` `keeps the proportion of the file` | yes no valor (diferença ≤ 1 px no cabeçalho, rodapé e landing a 390 e 1440 px), mas instável pelo mesmo motivo (F1) |
| C6 | `src/components/site/logo.test.tsx` `links home with the name Plenitude Centro Auditivo, início` | yes - href `/`, nome exato e `min-h-11 min-w-11`; a medida real fica no e2e |
| C6 | `e2e/logo.spec.ts` `links home with a 44 px target in the header and the footer` | yes - href, nome acessível e caixa ≥ 44 × 44 a 390 e 1440 px em `/blog` |
| C7 | `src/components/site/logo.test.tsx` `shows no link on landings` | no - testa só o componente com `link={false}`; passaria se `LandingShell` usasse `<Logo />` (achado F2) |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| F1 (Major) As provas e2e de C4 e C5 são instáveis: o rodapé sai primeiro com o fallback do `Suspense` (`SiteFooter`, `Footer settings={SITE}`) e é trocado pelo rodapé do banco por streaming; o `<img>` medido sai do DOM no meio da medida | `pnpm exec playwright test e2e/logo.spec.ts -g "72 px" --repeat-each=8` com o servidor de produção: 3 de 8 falham em `logo.spec.ts:73` (`scrollIntoViewIfNeeded: Element is not attached to the DOM`); a spec inteira com `--repeat-each=6`: 5 de 36 falham (3 em `is 72 px tall in the footer`, 2 em `keeps the proportion of the file`); a primeira execução da spec nesta verificação também falhou | Antes de medir o rodapé, esperar o rodapé final (por exemplo `page.waitForLoadState("networkidle")` ou um marcador que só o rodapé do banco tem) ou fazer a medida dentro de `expect(async () => { ... }).toPass()`; rodar com `--repeat-each` para confirmar | e2951d7 |
| F2 (Minor) A prova de C7 fica na camada errada: o teste citado não olha a landing | `logo.test.tsx` `shows no link on landings` renderiza `<Logo link={false} />` direto; trocar `landing-shell.tsx:25` para `<Logo />` não o faz falhar. A asserção na página real existe, mas no fim do teste de C6 (`logo.spec.ts:108`), e `landing-shell.test.tsx` `shows the logo without a link the phone and no menu` também a cobre, sem ser citado | Apontar C7 para `landing-shell.test.tsx` `shows the logo without a link the phone and no menu` ou separar a última asserção de C6 num e2e próprio ("logo shows no link on the landing") e citá-lo | e2951d7 |
| F3 (Minor) Com o "A+" ligado (fonte raiz 112,5%, AD-018), a logo do cabeçalho e das landings passa de 44 para 49,5 px e de 56 para 63 px, porque `h-11 lg:h-14` é em rem; a do rodapé fica em 72 px (`h-[72px]`). AC 2 e AC 3 fixam 56 e 44 px sem exceção, e nenhum teste liga o A+ | Servidor de produção, `localStorage["plenitude:font-scale"]="lg"`: `/`, `/blog`, `/servicos`, `/nao-existe`, `/lp/avaliacao-auditiva` e `/agendar` dão 49,5 px a 320, 390 e 1023 px e 63 px a 1024 e 1440 px; rodapé 72 px em todas. Sem rolagem horizontal mesmo a 320 px | Decidir com o usuário: alturas fixas em px (`h-[44px] lg:h-[56px]`), como no rodapé, ou registrar que a logo do topo cresce com o A+; num caso ou no outro, um e2e com a escala `lg` | e2951d7 |
| F4 (Minor) O caso de borda "se o arquivo não carregar, mostrar o texto alternativo" não vale no cabeçalho nem no topo das landings: a caixa fixa (120,6 × 44 ou 153,6 × 56 px) não cabe o texto, e o Chromium mostra só o ícone de imagem quebrada. No rodapé (197 × 72) o texto aparece. O spec diz que o AC 1 cobre o caso, mas nenhum teste o exercita | Servidor de produção com `page.route("**/brand/logo-plenitude.png", r => r.abort())`: a 390 e a 1440 px o cabeçalho de `/` mostra só o ícone quebrado; o leitor de tela ainda recebe "Plenitude Centro Auditivo" | Dar à imagem uma fonte pequena para o texto alternativo caber (por exemplo `text-[0.6875rem] leading-tight` no `<img>`) e um e2e que bloqueia o PNG e espera o texto visível, ou ajustar o caso de borda com o usuário | e2951d7 |

Sondado sem achado: o PNG recomposto sobre #191816 difere do JPEG original no máximo 8 de 255 por canal (média 0,13), com deslocamento (119, 0) e só fundo chapado fora do recorte; cantos com alfa 0. Alturas 44/56/72 e proporção corretas também em `/servicos`, `/nao-existe` e `/agendar` (que usa `LandingShell`) e a 320 px, sem rolagem horizontal. O primeiro Tab da home foca a logo com contorno sólido de 2 px rgb(214, 169, 76) e nome "Plenitude Centro Auditivo, início"; a árvore de acessibilidade mostra o link com a imagem "Plenitude Centro Auditivo" dentro. axe em `/`, `/blog`, `/lp/avaliacao-auditiva` e `/agendar` a 390 e 1440 px: nenhuma violação na logo (só `region` no `.anim-pulso` e, na home a 1440 px, contraste de elementos de `#home-queixas` ainda no meio da animação de entrada, sem relação com esta mudança). `pnpm exec vitest run src/components/site`: 40 passaram.
